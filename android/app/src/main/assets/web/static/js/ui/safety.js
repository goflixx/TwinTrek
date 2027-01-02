// Report and block players, and the About box with the privacy policy.
(()=>{
document.head.insertAdjacentHTML('beforeend',`<style>
#safety{box-sizing:border-box;width:min(360px,92vw);max-height:92vh;overflow:auto;padding:16px;border:2px solid #ffd45a;border-radius:16px;background:#12372a;color:#fff;font:14px Outfit,sans-serif;text-align:center}
#safety::backdrop,#about::backdrop{background:rgba(0,0,0,.6)}
#safety h3{margin:0 0 10px}
#safety button{all:unset;box-sizing:border-box;display:inline-block;margin:4px;padding:9px 14px;border-radius:10px;background:rgba(255,255,255,.14);cursor:pointer}
#safety button[aria-pressed=true]{background:#ffd45a;color:#1d1408}
#safety button.red{background:#c0392b}
#safety button:disabled{opacity:.5}
#about{box-sizing:border-box;width:min(420px,94vw);max-height:92vh;padding:0;border:1px solid #ffffff1f;border-radius:22px;background:#0f2a21;color:#fff;font:14px Outfit,sans-serif;overflow:hidden;box-shadow:0 24px 60px #000a}
#about[open]{display:flex;flex-direction:column}
#about::backdrop{background:rgba(0,0,0,.65)}
#about [hidden]{display:none!important}
#about button,#about a{all:unset;box-sizing:border-box;cursor:pointer}
#about :focus-visible{outline:2px solid #ffd45a;outline-offset:-2px}
#about header{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid #ffffff14}
#about header b{flex:1;font-size:16px}
#about header button{width:32px;height:32px;border-radius:50%;background:#ffffff14;text-align:center;font-size:18px;line-height:32px}
#about .body{overflow:auto;padding:14px 16px 16px}
#about .id{display:flex;align-items:center;gap:14px}
#about .id img{width:68px;height:68px;border-radius:16px}
#about h3{margin:0;font-size:22px}
#about .id small{display:block;opacity:.65;margin-top:2px}
#about .lead{margin:12px 0;line-height:1.45;opacity:.85}
#about nav{border-radius:14px;background:#ffffff0f;overflow:hidden}
#about nav>*{display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px;border-bottom:1px solid #ffffff12}
#about nav>:last-child{border:0}
#about nav>:hover,#about nav>:active{background:#ffffff14}
#about nav span{flex:1;text-align:left}
#about nav i{font-style:normal;opacity:.45}
#about footer{text-align:center;font-size:12px;opacity:.55;margin-top:14px;line-height:1.5}
#about .text{line-height:1.5;user-select:text;-webkit-user-select:text}
#about .text a{color:#ffd45a;display:inline}
#about .text h1{font-size:18px}
#about .text h2{font-size:15px}
/* dark theme, gold accents */
#about{border:1px solid #e9b44c66;border-radius:22px;background:linear-gradient(#171a21,#0b0d11);box-shadow:0 26px 70px #000d,inset 0 1px 0 #ffffff14;color:#f2f2f4}
#about::backdrop{background:rgba(0,0,0,.78);backdrop-filter:blur(4px)}
#about header{justify-content:center;background:#ffffff08;border-bottom:1px solid #ffffff14}
#about header b{text-align:center;font-size:18px;color:#fff}
#about header button{background:#ffffff14;color:#fff;font-weight:700}
#about header .back[hidden]+b{padding-left:40px}
#about .id{flex-direction:column;text-align:center;gap:6px}
#about .id img{width:92px;height:92px;border-radius:22px;border:2px solid #e9b44c;box-shadow:0 8px 20px #0008}
#about h3{font-size:26px;font-weight:800;color:#ffd166}
#about .vers{display:inline-block;margin:4px 0;padding:2px 12px;border-radius:99px;background:#ffffff12;opacity:1;font-size:12px}
#about .lead{text-align:center}
#about nav{display:grid;gap:9px;background:none;border-radius:0;overflow:visible}
#about nav>*,#about nav>:last-child{border:1px solid #ffffff17;border-radius:14px;background:#1d212a;font-weight:600}
#about nav>:hover,#about nav>:active{background:#272c37;border-color:#e9b44c88}
#about nav i{opacity:1;color:#ffd878;font-size:20px}
#about .text a{color:#ffd878}
/* phones held sideways: two columns, so nothing needs scrolling */
@media (orientation:landscape) and (max-height:600px){#about{width:min(640px,94vw)}
#about .home{display:grid;grid-template-columns:1fr 1fr;column-gap:18px;align-items:center}
#about .id{grid-column:1;grid-row:1}#about .lead{grid-column:1;grid-row:2;margin-bottom:0}
#about nav{grid-column:2;grid-row:1/span 2}#about footer{grid-column:1/-1}}
#cnote{display:block;text-align:center;font-size:11px;opacity:.6;margin:4px 0}
#flagGame{position:fixed;right:calc(182px + env(safe-area-inset-right,0px));top:calc(10px + env(safe-area-inset-top,0px));padding:0;z-index:6;width:36px;height:36px;border-radius:50%;border:1px solid #fff6;background:#0008;color:#fff;font-size:17px;box-shadow:none}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<dialog id="safety"><h3></h3><p>Why are you reporting?</p><div class="why"></div><p class="note" role="alert"></p><button type="button" class="send">Send report</button><button type="button" class="red">Block player</button><button type="button" class="no">Close</button></dialog>
<dialog id="about"><header><button type="button" class="back" aria-label="Back" hidden>‹</button><b>About</b><button type="button" class="no" aria-label="Close">×</button></header>
<div class="body"><div class="home"><div class="id"><img src="/static/images/logo-192.png?v=3" alt=""><div><h3>TwinTrek</h3><small class="vers"></small><small>by ByteCraftStudios</small></div></div>
<p class="lead">A two-player co-op adventure. Explore, solve puzzles and reach the gate together.</p>
<nav><button type="button" class="rate">⭐<span>Rate TwinTrek</span><i>›</i></button><button type="button" class="priv">🔒<span>Privacy policy</span><i>›</i></button><a href="/delete-account" target="_blank" rel="noopener">🗑️<span>Delete account</span><i>›</i></a></nav>
<footer>© 2026 ByteCraftStudios<br>All rights reserved.</footer></div><div class="text" hidden></div></div></dialog>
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
setInterval(()=>{if(document.hidden)return;const hide=!(mate&&!solo&&playing);if(flag.hidden!==hide)flag.hidden=hide},500);

// About box
const about=$('about'),q=c=>about.querySelector(c),text=q('.text');
const page=sub=>{text.hidden=!sub;q('.home').hidden=sub;q('.back').hidden=!sub;q('header b').textContent=sub?'Privacy policy':'About';q('.body').scrollTop=0};
window.openAbout=()=>{page(false);q('.vers').textContent=(($('aVer')||{}).textContent||'').replace(/^[^V]*/,'');about.showModal()};
q('.no').onclick=()=>about.close();
q('.back').onclick=()=>page(false);
q('.rate').onclick=()=>{about.close();$('aRate').click()};
about.querySelector('.priv').onclick=async()=>{page(true);text.textContent='Loading…';
  try{const r=await fetch('/privacy?v=1');if(!r.ok)throw 0;
    const doc=new DOMParser().parseFromString(await r.text(),'text/html');text.innerHTML=doc.querySelector('main').innerHTML}
  catch{text.textContent='Connect to the internet to read the privacy policy.'}};
})();
