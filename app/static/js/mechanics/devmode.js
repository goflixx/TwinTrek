// Developer mode (solo and online). Tap "Cleared x of 4 maps" or the in-game "Level" bar 5 times, then type the developer ID.
(()=>{
// the ID is kept on the server (DEV_ID in Koyeb), never in these files
let on=false,fly=false,god=false,up=0,down=0,taps=0,timer=0,used=false,matePower=false;
try{on=sessionStorage.getItem('dev')==='1'}catch{}
const active=()=>on;
// levels with their own dangers ask these, so a blocked death does not repeat its sound and shake
window.devFlying=()=>on&&fly;window.devSafe=()=>on&&(fly||god);
// the friend's phone is told, so both stay on the same checkpoint and map
let key='';try{key=sessionStorage.getItem('devkey')||''}catch{}
const tell=m=>{if(!solo&&key)send({t:'dev',level,key,...m})};
const power=()=>{if(fly||god)used=true;tell({power:fly||god})};

document.head.insertAdjacentHTML('beforeend',`<style>
#dev{width:max-content;position:fixed;top:calc(6px + env(safe-area-inset-top,0px));left:calc(50% + 32px);transform:translateX(-50%);z-index:9;display:none;align-items:center;gap:4px;padding:3px;border-radius:10px;background:rgba(14,18,28,.82);border:1px solid rgba(255,255,255,.14);font:600 11px system-ui,sans-serif;color:#fff;white-space:nowrap;touch-action:none;user-select:none;-webkit-user-select:none}
#dev span{padding:0 5px;color:#ffc43a;letter-spacing:.1em}
#dev button,#devDlg button{all:unset;box-sizing:border-box;min-width:28px;padding:6px 9px;border-radius:7px;background:rgba(255,255,255,.1);text-align:center;cursor:pointer}
#dev button:active,#devDlg button:active{transform:scale(.95)}
#dev button.lit,#devDlg button.ok{background:#ffc43a;color:#1d1408}
#dev button[hidden]{display:none}
#dev .show,#dev.min>*{display:none}
#dev.min .show{display:block;color:#ffc43a}
body.typing #devDlg{margin:4px auto auto;padding:10px}
body.typing #devDlg h3{display:none}
#devDlg{width:min(300px,86vw);padding:18px;border:1px solid rgba(255,255,255,.14);border-radius:16px;background:#121826;color:#fff;font:14px system-ui,sans-serif}
#devDlg::backdrop{background:rgba(0,0,0,.6)}
#devDlg h3{margin:0 0 12px;font-size:16px}
#devDlg input{box-sizing:border-box;width:100%;padding:10px;border-radius:9px;border:1px solid #3a4258;background:#0b0f19;color:#fff;font-size:16px}
#devDlg p{min-height:18px;margin:8px 0;color:#ff8a8a}
#devDlg>div:not(#kb){display:flex;justify-content:flex-end;gap:8px}
</style>`);
document.body.insertAdjacentHTML('beforeend','<div id="dev"><span>DEV</span></div><dialog id="devDlg"><h3>Developer mode</h3><input type="password" placeholder="Developer ID" maxlength="40" autocomplete="off" autocapitalize="off" enterkeyhint="done"><p></p><div><button type="button">Cancel</button><button type="button" class="ok">Unlock</button></div></dialog>');
const box=$('dev'),dlg=$('devDlg'),input=dlg.querySelector('input'),note=dlg.querySelector('p'),[no,ok]=dlg.querySelectorAll('button');
const button=(text,tap)=>{const b=document.createElement('button');b.type='button';b.textContent=text;
  if(tap)b.onclick=()=>{b.blur();if(active()&&playing)tap(b)};box.append(b);return b};
const hold=(b,set)=>{b.onpointerdown=e=>{e.preventDefault();set(1)};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>set(0)};

const flyBtn=button('Fly',()=>{setFly(!fly);power()});
const upBtn=button('▲'),downBtn=button('▼');hold(upBtn,v=>up=v);hold(downBtn,v=>down=v);
const setFly=v=>{fly=v;up=down=0;flyBtn.classList.toggle('lit',v);upBtn.hidden=downBtn.hidden=!v;P.vx=P.vy=0};
setFly(false);
const jump=i=>{used=true;reached(i);restart(false)};
const mapDone=to=>{playing=false;pick=to;cards();say('Developer mode: map finished (not saved)');
  $('menu').classList.add('won');$('nextBtn').onclick=()=>{if(!solo)send({t:'go',n:to});go(to)}};
const skipMap=()=>{const to=(level+1)%LEVELS.length;tell({map:to});mapDone(to)};
button('Skip task',()=>{if(cpi+1>=LEVELS[level].checks.length)return skipMap();   // no checkpoint left
  const i=cpi+1;tell({cp:i});jump(i)});
button('Skip map',skipMap);
button('God',b=>{god=!god;b.classList.toggle('lit',god);power()});
button('Restart',()=>{tell({again:1});restart(false)});
const hideBtn=button('Hide'),showBtn=button('DEV ▾');showBtn.className='show';
// these work even between maps, so they do not wait for play
hideBtn.onclick=()=>{up=down=0;box.classList.add('min')};showBtn.onclick=()=>box.classList.remove('min');
button('Exit').onclick=()=>setMode(false);

// show the panel only while playing in developer mode. It stays on the top row: online it fits itself
// between the level bar and the voice buttons, shrinking if it must
const place=()=>{box.style.left='';box.style.transform='';box.style.marginTop='';
  const vc=$('vc')?.getBoundingClientRect();if(solo||!vc?.width)return;
  const from=$('hud').getBoundingClientRect().right+6,room=vc.left-6-from,w=box.offsetWidth,k=Math.min(1,room/w);
  if(k<.6){box.style.marginTop='44px';return}   // too narrow a screen: just under the top row
  box.style.left=from+(room-w*k)/2+'px';box.style.transformOrigin='top left';box.style.transform=`scale(${k})`};
setInterval(()=>{const show=active()&&playing;box.style.display=show?'flex':'none';if(show)place();else up=down=0},200);
addEventListener('keydown',e=>{if(e.key==='ArrowUp')up=1;if(e.key==='ArrowDown')down=1});
addEventListener('keyup',e=>{if(e.key==='ArrowUp')up=0;if(e.key==='ArrowDown')down=0});

// flying: no gravity, no walls, and the friend comes with you
const lastStep=step;step=function(dt,t){
  if(!(fly&&active()&&playing))return lastStep(dt,t);
  const x=P.x,y=P.y;lastStep(dt,t);
  if(!playing)return;
  P.x=Math.max(-5.5,Math.min(LEVELS[level].end-.6,x+(keys.r-keys.l)*12*dt));
  P.y=Math.max(-3,Math.min(14,y+(up-down)*8*dt));
  P.vx=P.vy=0;P.on=null;
  if(solo)Object.assign(F,{x:P.x,y:P.y,tx:P.x,ty:P.y,vy:0})};   // online, the friend moves on their own phone
const lastDie=die;die=function(){if((fly||god)&&active())return;lastDie()};

// every map can be picked; real progress is not changed
const lastCards=cards;cards=function(){lastCards();if(!on)return;
  $('levels').querySelectorAll('button[data-i]').forEach(b=>b.disabled=false)};
// a map finished with developer powers is not saved and gives no reward, on either phone
const lastNext=next;next=function(n){if(!(used||(solo&&on)))return lastNext(n);mapDone(n%LEVELS.length)};
const lastBuild=build;build=function(n){used=fly||god||(!solo&&matePower);lastBuild(n)};
// what the friend's developer buttons did
const lastLink=connect;connect=function(...args){matePower=false;lastLink(...args);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(m.t!=='dev')return;
  if('power'in m){matePower=!!m.power;if(matePower)used=true;return}
  if(m.level!==level||!playing)return;
  if('map'in m)mapDone(m.map);else if('cp'in m)jump(m.cp);else if(m.again)restart(false)})};

const setMode=v=>{on=window.devOn=v;if(!v){setFly(false);god=false;power();box.querySelector('.lit')?.classList.remove('lit')}box.classList.remove('min');
  try{sessionStorage.setItem('dev',v?'1':'0');if(!v)sessionStorage.removeItem('devkey')}catch{}
  if(!v)key='';
  if(!playing)pick=null;cards()};
// blur first, so the phone keyboard goes away with the box
const shut=()=>{input.blur();input.value='';note.textContent='';dlg.close()};
const unlock=async()=>{note.textContent='Checking…';
  try{const r=await fetch('/api/dev',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:input.value})});
    if(!r.ok){note.textContent=(await r.json().catch(()=>({}))).detail||'Wrong ID';return}
    key=(await r.json()).key;try{sessionStorage.setItem('devkey',key)}catch{}
    shut();setMode(true)}
  catch{note.textContent='No internet. Try again.'}};
no.onclick=shut;ok.onclick=unlock;
dlg.oncancel=()=>{input.blur();input.value='';note.textContent=''};
input.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();unlock()}};
const tap5=()=>{
  clearTimeout(timer);timer=setTimeout(()=>taps=0,2000);
  if(++taps<5)return;taps=0;
  if(on)return setMode(false);
  keys.l=keys.r=0;dlg.showModal();input.focus()};
// the game's own keyboard here too
useKb(input,ok);
for(const b of[no,ok])b.addEventListener('pointerdown',e=>e.preventDefault());
// works on the maps screen text and on the "Level 1" bar inside a map
$('hud').style.cssText+=';pointer-events:auto;cursor:pointer';
for(const id of['done','hud'])$(id).addEventListener('click',tap5);
window.devOn=on;
if(on)cards();
// still allowed? The ID may have been changed on the server
if(on)fetch('/api/dev',{headers:{'X-Dev-Key':key}}).then(r=>r.json()).then(d=>{if(!d.ok)setMode(false)}).catch(()=>{});
})();
