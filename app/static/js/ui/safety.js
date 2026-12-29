// Report and block players, and the About box with the privacy policy.
(()=>{
document.head.insertAdjacentHTML('beforeend',`<style>
#safety,#about{box-sizing:border-box;width:min(360px,92vw);max-height:92vh;overflow:auto;padding:16px;border:2px solid #ffd45a;border-radius:16px;background:#12372a;color:#fff;font:14px Outfit,sans-serif;text-align:center}
#about{width:min(520px,94vw)}
#safety::backdrop,#about::backdrop{background:rgba(0,0,0,.6)}
#safety h3,#about h3{margin:0 0 10px}
#safety button,#about button,#about a.btn{all:unset;box-sizing:border-box;display:inline-block;margin:4px;padding:9px 14px;border-radius:10px;background:rgba(255,255,255,.14);cursor:pointer}
#safety button[aria-pressed=true]{background:#ffd45a;color:#1d1408}
#safety button.red{background:#c0392b}
#safety button:disabled{opacity:.5}
#about .text{max-height:46vh;overflow:auto;text-align:left;margin:8px 0;padding:0 10px;border-radius:10px;background:rgba(0,0,0,.25);line-height:1.45;user-select:text;-webkit-user-select:text}
#about .text a{color:#ffd45a}
#about .text h1{font-size:18px}
#about .text h2{font-size:15px}
#cnote{display:block;text-align:center;font-size:11px;opacity:.6;margin:4px 0}
#flagGame{position:fixed;right:calc(182px + env(safe-area-inset-right,0px));top:calc(10px + env(safe-area-inset-top,0px));padding:0;z-index:6;width:36px;height:36px;border-radius:50%;border:1px solid #fff6;background:#0008;color:#fff;font-size:17px;box-shadow:none}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<dialog id="safety"><h3></h3><p>Why are you reporting?</p><div class="why"></div><p class="note" role="alert"></p><button type="button" class="send">Send report</button><button type="button" class="red">Block player</button><button type="button" class="no">Close</button></dialog>
<dialog id="about"><h3>TwinTrek</h3><p>Two friends, one forest. Reach the gate together.<br>All rights reserved by ByteCraftStudios.</p><button type="button" class="priv">Privacy policy</button><a class="btn" href="/delete-account" target="_blank" rel="noopener">Delete account page</a><button type="button" class="no">Close</button><div class="text" hidden></div></dialog>
<button type="button" id="flagGame" aria-label="Report or block your friend" hidden>⚑</button>`);

const dlg=$('safety'),title=dlg.querySelector('h3'),note=dlg.querySelector('.note'),why=dlg.querySelector('.why'),[rep,blk,no]=['.send','.red','.no'].map(c=>dlg.querySelector(c));
let who=null,reason='',sure=false;
for(const text of['Bad words','Bullying','Cheating','Bad name','Something else']){const b=document.createElement('button');b.type='button';b.textContent=text;
  b.onclick=()=>{reason=text;for(const x of why.children)x.setAttribute('aria-pressed',x===b)};why.append(b)}
window.openSafety=(id,name)=>{who={id,name};reason='';sure=false;title.textContent=name;note.textContent='';blk.textContent='Block player';rep.disabled=blk.disabled=false;
  for(const x of why.children)x.setAttribute('aria-pressed','false');dlg.showModal()};
no.onclick=()=>dlg.close();
rep.onclick=()=>{if(!reason){note.textContent='Choose a reason first.';return}rep.disabled=true;
  api('flag',{id:who.id,reason}).then(()=>note.textContent='Report sent. You can also block this player.').catch(e=>{rep.disabled=false;note.textContent=e.message})};
blk.onclick=()=>{if(!sure){sure=true;blk.textContent='Tap again: block and delete chat';return}blk.disabled=true;
  const id=who.id;api('block',{id}).then(()=>{
    dlg.close();socialNow=null;delete chatCache[id];
    // never stay in a game with someone who is now blocked
    if(mate&&mate.id===id&&room)return quit();
    if($('prof').open){showChat(null);($('prof').classList.contains('msgs')?loadChats():card()).catch(oops)}
  }).catch(e=>{blk.disabled=false;note.textContent=e.message})};

// the list of blocked players, with a way back
window.drawBlocked=list=>{$('blockbox').hidden=!list.length;
  $('blocked').replaceChildren(...list.map(f=>row(f.name,'',[['Unblock',b=>post('unblock',f.id,b),'quiet']])))};

$('cflag').onclick=()=>{if(chat)openSafety(chat,($('cname').firstChild||{}).textContent||'Player')};

// in an online game the server tells us who the friend is
let mate=null;
const link=connect;
connect=function(...a){mate=null;link(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.pal)mate=m.pal;else if(m.t==='left')mate=null})};
const flag=$('flagGame');
flag.onclick=()=>{if(mate)openSafety(mate.id,mate.name)};
setInterval(()=>{flag.hidden=!(mate&&!solo&&playing)},500);

// About box
const about=$('about'),text=about.querySelector('.text');
window.openAbout=()=>{text.hidden=true;about.showModal()};
about.querySelector('.no').onclick=()=>about.close();
about.querySelector('.priv').onclick=async()=>{text.hidden=false;text.textContent='Loading…';
  try{const r=await fetch('/privacy?v=1');if(!r.ok)throw 0;
    const page=new DOMParser().parseFromString(await r.text(),'text/html');text.innerHTML=page.querySelector('main').innerHTML}
  catch{text.textContent='Connect to the internet to read the privacy policy.'}};
})();
