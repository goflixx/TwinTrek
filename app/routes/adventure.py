"""TwinTrek rooms: two fixed seats that survive dropped connections."""
import asyncio, hashlib, hmac, os, secrets, time
from fastapi import APIRouter, HTTPException, Request, WebSocket, WebSocketDisconnect
from . import accounts as auth

router, rooms = APIRouter(), {}

# which Koyeb location this player reached. Friends can only meet on the same one
REGION = os.getenv("KOYEB_REGION", "")
# SERVER_NAME (set on your host) is the name players see
REGION = os.getenv("SERVER_NAME") or {"sin": "Singapore", "fra": "Germany", "was": "USA"}.get(REGION, REGION)

# STUN finds a direct path. An optional TURN server (set in Koyeb) carries movement when there is none
ICE = [{"urls": "stun:stun.l.google.com:19302"}]
if os.getenv("TURN_URL"):
    ICE.append({"urls": os.getenv("TURN_URL").split(","), "username": os.getenv("TURN_USER", ""),
                "credential": os.getenv("TURN_PASS", "")})


# Developer mode: the ID is set in Koyeb as DEV_ID and never sent to phones
DEV_ID = os.getenv("DEV_ID", "").strip()
DEV_TOKEN = hmac.new(DEV_ID.encode(), b"twintrek-developer", hashlib.sha256).hexdigest() if DEV_ID else ""


def developer(key):
    return bool(DEV_TOKEN) and hmac.compare_digest(str(key or "").encode(), DEV_TOKEN.encode())


@router.get("/api/dev")
def dev_state(request: Request):
    return {"ok": developer(request.headers.get("x-dev-key"))}


@router.post("/api/dev")
def dev_unlock(body: dict, request: Request):
    if not DEV_ID:
        raise HTTPException(503, "Developer mode is not set up.")
    ip = request.headers.get("x-forwarded-for", "").split(",")[0].strip() or str(request.client and request.client.host)
    auth.limit("dev:" + ip)
    if not hmac.compare_digest(str(body.get("id") or "").strip().encode(), DEV_ID.encode()):
        raise HTTPException(403, "Wrong developer ID.")
    return {"key": DEV_TOKEN}   # proof for this phone; changes when DEV_ID changes


def barred_pair(sid_a, sid_b):
    """True when one of these two signed-in players blocked the other."""
    if not auth.URI:
        return False
    a, b = (auth.db().users.find_one({"name": auth.user_name(x)}) for x in (sid_a, sid_b))
    return bool(a and b and auth.barred(a, b))


def is_banned(name):
    return bool(auth.URI and auth.db().users.find_one({"name": name, "banned": True}))


online = {}   # open game and waiting-room lines of signed-in players: socket -> name


async def kick(name):
    """Ends the games of a player who was just banned."""
    for ws, who in list(online.items()):
        if who == name:
            for code, r in list(rooms.items()):   # their friend is told, not left waiting
                if ws in r["seats"]:
                    rooms.pop(code, None)
                    post(r["seats"][1 - r["seats"].index(ws)], {"t": "left"})
            await send(ws, {"t": "error", "msg": auth.BANNED, "closed": True})
            try:
                await ws.close()
            except Exception:
                pass


async def send(ws, m):
    try:
        if ws:
            await ws.send_json(m)
    except Exception:
        pass


class Link:
    """Outgoing line to one phone, so a slow phone never holds up the other one.
    Only the newest position and world state wait in it; everything else is kept in order."""
    def __init__(self, ws):
        self.ws, self.box, self.n, self.more = ws, {}, 0, asyncio.Event()
        self.task = asyncio.create_task(self.run())

    def put(self, m):
        self.n += 1
        key = m["t"] if m.get("t") in ("pos", "st", "camel") else self.n
        self.box.pop(key, None)   # an old position is useless once there is a newer one
        self.box[key] = m
        self.more.set()

    async def run(self):
        while True:
            await self.more.wait()
            while self.box:
                await send(self.ws, self.box.pop(next(iter(self.box))))
            self.more.clear()


def post(ws, m):
    if ws:
        ws.state.link.put(m)


jobs = set()


async def introduce(seats, who):   # database lookups run on the side, so the game starts at once
    for i, p in enumerate(seats):
        other = await asyncio.to_thread(pal, who[i], who[1 - i])
        if other:
            post(p, {"t": "pal", "pal": other})


def mapno(v):   # the map a player selected; only players on the same map are put together
    return int(v) if str(v).isdigit() else 0


@router.websocket("/adv")
async def adv(ws: WebSocket):
    await ws.accept()
    room = None
    try:
        first = await ws.receive_json()
        if auth.URI and not await asyncio.to_thread(auth.user_name, ws.cookies.get("sid")):
            return await send(ws, {"t": "error", "msg": "Sign in to play online."})
        if auth.URI:
            name = await asyncio.to_thread(auth.user_name, ws.cookies.get("sid"))
            if await asyncio.to_thread(is_banned, name):
                return await send(ws, {"t": "error", "msg": auth.BANNED, "closed": True})
            online[ws] = name
        for c, r in list(rooms.items()):   # drop rooms empty for 10 minutes
            if not any(r["seats"]) and time.time() - r["idle"] > 600:
                rooms.pop(c)
        code, me = str(first.get("code") or "").upper(), first.get("me")
        public = bool(first.get("public"))
        level = mapno(first.get("map"))
        sid, back = ws.cookies.get("sid"), me in (0, 1)   # "back" = reconnecting
        if public and not code:   # join someone who is already waiting
            code = next((c for c, r in rooms.items() if r["public"] and r["map"] == level and not r["started"]
                         and r["seats"][0] and not r["seats"][1]), "")
            me = 1 if code else None
        if not code:
            code, me = secrets.token_hex(2).upper(), 0
            rooms[code] = {"seats": [None, None], "started": False, "public": public,
                           "map": level, "who": [None, None], "idle": time.time()}
        elif code in rooms and me not in (0, 1):
            r = rooms[code]
            me = 1 if not r["started"] and not r["public"] and not r["seats"][1] else None
            if me and r["map"] != level:
                return await send(ws, {"t": "error", "msg": "That room is on another map.", "map": r["map"]})
        old = rooms[code]["seats"][me] if code in rooms and me in (0, 1) else None
        # a returning player takes their seat back from their own dead connection
        # closed: the host cancelled (room removed). A host who only switched apps to send the code
        # is still expected back, so their friend can join and wait
        if code not in rooms:
            return await send(ws, {"t": "error", "msg": "This room is closed. You can't join.", "closed": True})
        if me not in (0, 1) or (old and not (back and rooms[code]["who"][me] == sid)):
            return await send(ws, {"t": "error", "msg": "This room is full."})
        other_sid = rooms[code]["who"][1 - me]
        if other_sid and await asyncio.to_thread(barred_pair, sid, other_sid):
            return await send(ws, {"t": "error", "msg": "You can't join this room."})
        if code not in rooms or (rooms[code]["seats"][me] is not old):   # changed while we looked
            return await send(ws, {"t": "error", "msg": "Could not join. Try again."})
        room = rooms[code]
        ws.state.link = Link(ws)
        room["seats"][me], room["who"][me] = ws, sid
        if old:
            try:
                await asyncio.wait_for(old.close(), 2)
            except Exception:
                pass
        post(ws, {"t": "joined", "code": code, "me": me, "region": REGION, "ice": ICE,
                  "away": not room["seats"][1 - me]})
        if all(room["seats"]):
            kind = "back" if room["started"] else "start"
            room["started"] = True
            for p in room["seats"]:
                post(p, {"t": kind, "pal": None})
            job = asyncio.create_task(introduce(list(room["seats"]), list(room["who"])))
            jobs.add(job)
            job.add_done_callback(jobs.discard)
        warned = 0
        while True:
            m = await ws.receive_json()
            if room["seats"][me] is not ws:   # replaced by a newer connection
                break
            if m.get("t") == "hb":   # answered at once: this times one phone's own link
                post(ws, m)
                if isinstance(m.get("ms"), int) and m["ms"] > 1000 and time.time() - warned > 5:
                    warned = time.time()
                    print(f"slow link: room {code}, player {me + 1}, {m['ms']} ms to server", flush=True)
                continue
            other = room["seats"][1 - me]
            if m.get("t") == "dev" and not developer(m.pop("key", None)):
                continue   # only a phone that entered the developer ID may move both players
            if m.get("t") == "exit":
                rooms.pop(code, None)
                post(other, {"t": "left"})
                break
            post(other, m)
    except (WebSocketDisconnect, RuntimeError, ValueError, AttributeError):
        pass
    finally:
        online.pop(ws, None)
        if hasattr(ws.state, "link"):
            ws.state.link.task.cancel()
        if room and ws in room["seats"]:
            i = room["seats"].index(ws)
            room["seats"][i], room["idle"] = None, time.time()
            post(room["seats"][1 - i], {"t": "away"})


reports = []   # times of recent phone reports, so nobody can flood the log


@router.post("/api/report", status_code=204)
async def report(request: Request):
    """Errors and opened maps from phones, printed where the Koyeb log shows them."""
    now = time.time()
    reports[:] = [t for t in reports if now - t < 60]
    if len(reports) < 60:
        reports.append(now)
        text = b""
        async for chunk in request.stream():
            text += chunk
            if len(text) > 500:
                break
        clean = lambda s: "".join(c if c.isprintable() else " " for c in s)
        print(f"phone: {clean(text[:500].decode(errors='replace'))} | {clean(request.headers.get('user-agent', ''))[:160]}", flush=True)


talk = {}   # (room, seat) -> voice still waiting to be sent to that phone


@router.websocket("/voice")
async def voice(ws: WebSocket):
    """Passes voice through the server, for players whose phones cannot reach each other directly."""
    await ws.accept()
    code, seat = ws.query_params.get("code", ""), ws.query_params.get("me")
    room = rooms.get(code)
    if not room or seat not in ("0", "1") or room["who"][int(seat)] != ws.cookies.get("sid"):
        return await ws.close()
    me = int(seat)
    mine = talk[code, me] = asyncio.Queue(12)   # half a second of sound at most, so it never lags behind

    async def pump():
        while True:
            m = await mine.get()
            await (ws.send_bytes(m) if isinstance(m, bytes) else ws.send_text(m))

    job = asyncio.create_task(pump())
    try:
        while True:
            m = await ws.receive()
            if m["type"] == "websocket.disconnect":
                break
            data, other = m.get("bytes") or m.get("text"), talk.get((code, 1 - me))
            if other and data and len(data) <= 1000:
                if other.full():
                    other.get_nowait()   # a slow phone skips old sound instead of falling behind
                other.put_nowait(data)
    except (WebSocketDisconnect, RuntimeError):
        pass
    finally:
        job.cancel()
        if talk.get((code, me)) is mine:
            talk.pop((code, me))


def pal(mine, theirs):   # the other player, for the friend request
    if not auth.URI:
        return None
    a, b = (auth.db().users.find_one({"name": auth.user_name(x)}) for x in (mine, theirs))
    if not a or not b or a["_id"] == b["_id"]:
        return None
    auth.met(a, b)   # remembered in this player's Recently played
    state = auth.link(a, b)
    return {"id": str(b["_id"]), "name": b["name"], "friend": state == "friends", "state": state}


waiting = {}   # public waiting room: id -> player


def barred(a, b):
    return a.get("uid") in b.get("blocked", ()) or b.get("uid") in a.get("blocked", ())


def together(a, b):
    """Same map, and the same match region unless one of them chose Auto."""
    return not barred(a, b) and a["map"] == b["map"] and (not a["region"] or not b["region"] or a["region"] == b["region"])


async def roster():
    for k, p in list(waiting.items()):
        others = [(i, q) for i, q in list(waiting.items()) if i != k]
        await send(p["ws"], {"t": "players", "region": REGION,
                             "list": [{"id": i, "name": q["name"]} for i, q in others if together(p, q)],
                             # waiting players who cannot be paired yet, so the phone can say why
                             "others": [{"name": q["name"], "map": q["map"], "region": q["region"]}
                                        for i, q in list(waiting.items()) if i != k and not together(p, q) and not barred(p, q)][:4]})


@router.websocket("/lobby")
async def lobby(ws: WebSocket):
    await ws.accept()
    key, sid = secrets.token_hex(4), ws.cookies.get("sid")
    name = await asyncio.to_thread(auth.user_name, sid) if auth.URI else "Player " + key[:4]
    if not name:
        return await send(ws, {"t": "error", "msg": "Sign in to play online."})
    if await asyncio.to_thread(is_banned, name):
        return await send(ws, {"t": "error", "msg": auth.BANNED})
    online[ws] = name
    u = await asyncio.to_thread(lambda: auth.db().users.find_one({"name": name})) if auth.URI else None
    me = waiting[key] = {"ws": ws, "name": name, "uid": u and u["_id"], "blocked": set((u or {}).get("blocked", ())), "asked": set(), "map": mapno(ws.query_params.get("map")),
                         "region": ws.query_params.get("region", "")[:3]}
    print(f"lobby: joined, map {me['map'] + 1}, region {me['region'] if me['region'].isalpha() else 'auto'}, "
          f"{len(waiting)} waiting", flush=True)
    try:
        await roster()
        while True:
            m = await ws.receive_json()
            t, oid = m.get("t"), str(m.get("id"))
            other = waiting.get(oid)
            if not other or other is me or not together(me, other):
                if t in ("invite", "accept"):   # they left: never leave this phone on "Connecting…"
                    await send(ws, {"t": "gone", "id": oid})
                continue
            if t == "invite" and key in other["asked"]:
                t = "accept"   # both picked each other
            if t == "cancel":
                me["asked"].discard(str(m["id"]))
                await send(other["ws"], {"t": "cancelled", "id": key})
            elif t == "invite":
                me["asked"].add(str(m["id"]))
                await send(other["ws"], {"t": "invite", "id": key, "name": name})
            elif t == "decline" and key in other["asked"]:
                other["asked"].discard(key)
                await send(other["ws"], {"t": "declined", "name": name})
            elif t == "accept" and key in other["asked"]:
                waiting.pop(key, None)
                waiting.pop(str(m["id"]), None)
                code = secrets.token_hex(3).upper()
                rooms[code] = {"seats": [None, None], "started": False, "public": True,
                               "map": me["map"], "who": [None, None], "idle": time.time()}
                await send(other["ws"], {"t": "match", "code": code, "me": 0})   # both chose the same map
                await send(ws, {"t": "match", "code": code, "me": 1})
                await roster()
            elif t == "accept":   # they cancelled just before
                await send(ws, {"t": "gone", "id": oid})
    except (WebSocketDisconnect, RuntimeError, ValueError, AttributeError):
        pass
    finally:
        online.pop(ws, None)
        waiting.pop(key, None)
        await roster()
