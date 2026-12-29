"""Every player report is emailed to the owner (CONTACT_EMAIL) with a link to ban or unban that player."""
import hashlib, hmac, html, os, secrets, threading
from email.message import EmailMessage

from bson import ObjectId
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import HTMLResponse

from . import accounts as auth, adventure

router = APIRouter()
ADMIN_EMAIL = os.getenv("CONTACT_EMAIL", "").strip()


def secret():
    """A long random key, made once and kept in the database, so nobody can guess a ban link."""
    auth.db().settings.update_one({"_id": "moderation"}, {"$setOnInsert": {"key": secrets.token_hex(32)}}, upsert=True)
    return auth.db().settings.find_one({"_id": "moderation"})["key"]


def sign(player):
    return hmac.new(secret().encode(), player.encode(), hashlib.sha256).hexdigest()


def site():
    """The game's own address. Never taken from the request, which a stranger can fake."""
    host = os.getenv("KOYEB_PUBLIC_DOMAIN", "")
    return (os.getenv("SITE_URL") or (host and "https://" + host) or "http://localhost:8000").rstrip("/")


def send_mail(to, subject, text):
    if auth.BREVO_KEY:
        name, address = auth.sender()
        auth.brevo("smtp/email", {"sender": {"name": name or "TwinTrek", "email": address},
                                  "to": [{"email": to}], "subject": subject, "textContent": text})
    else:
        m = EmailMessage()
        m["From"], m["To"], m["Subject"] = os.getenv("SMTP_FROM") or auth.SMTP_USER, to, subject
        m.set_content(text)
        with auth.mail_server() as s:
            s.send_message(m)


def mail_report(by, about, reason, messages):
    """Sent on the side, so the player is not kept waiting and a mail fault never loses the report."""
    def work():
        try:
            if not ADMIN_EMAIL:
                return print("Report email not sent: CONTACT_EMAIL is not set", flush=True)
            player = str(about["_id"])
            count = auth.db().reports.count_documents({"about": about["_id"]})
            said = "\n".join("  > " + t for t in messages) or "  (no chat messages)"
            send_mail(ADMIN_EMAIL, f"TwinTrek report: {about['name']} ({reason})",
                      f"Reported player: {about['name']}\nReason: {reason}\nReported by: {by['name']}\n"
                      f"Total reports about this player: {count}\n\n"
                      f"BAN or UNBAN this player:\n{site()}/admin/player?id={player}&key={sign(player)}\n\n"
                      "Keep this email private: anyone with the link can ban or unban this player.\n\n"
                      f"Messages written by the reported player (do not open links in them):\n{said}\n")
        except Exception as e:
            print("Report email failed:", repr(e), flush=True)
    threading.Thread(target=work, daemon=True).start()


def target(player, key):
    if not (ObjectId.is_valid(player) and hmac.compare_digest(sign(player).encode(), key.encode())):
        raise HTTPException(403, "This link is not valid.")
    u = auth.db().users.find_one({"_id": ObjectId(player)})
    if not u:
        raise HTTPException(404, "This account was already deleted.")
    return u


def page(u, player, key, done=""):
    banned = bool(u.get("banned"))
    name = html.escape(u["name"])
    return HTMLResponse(f"""<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer"><title>TwinTrek admin</title>
<body style="background:#0b1430;color:#eef;font:18px system-ui,sans-serif;text-align:center;padding:30px">
<h2>{name}</h2><p>{done}</p><p>Status: <b>{"BANNED" if banned else "Not banned"}</b></p>
<form method="post" action="/admin/player?id={player}&amp;key={key}&amp;ban={0 if banned else 1}">
<button style="padding:14px 30px;border:0;border-radius:10px;font-size:18px;color:#fff;background:{"#2e7d32" if banned else "#c0392b"}">
{"Unban player" if banned else "Ban player"}</button></form>""",
                        headers={"Cache-Control": "no-store", "Referrer-Policy": "no-referrer"})


# Opening the link only shows the page: mail apps open links by themselves, so only the button changes anything
@router.get("/admin/player")
def show(id: str = "", key: str = ""):
    return page(target(id, key), id, key)


@router.post("/admin/player")
async def change(request: Request, id: str = "", key: str = "", ban: int = 1):
    u = target(id, key)
    auth.db().users.update_one({"_id": u["_id"]}, {"$set": {"banned": bool(ban)}})
    u["banned"] = bool(ban)
    print(f"ADMIN: {u['name']!r} {'banned' if ban else 'unbanned'}", flush=True)
    if ban:   # out of any game they are in right now
        await adventure.kick(u["name"])
    return page(u, id, key, "Done.")
