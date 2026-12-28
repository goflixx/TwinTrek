// Developer mode (solo only). Tap "Cleared x of 4 maps" or the in-game "Level" bar 5 times, then type the developer ID.
(()=>{
const DEV_ID='harshi-dev';                 // change this to your own ID
let on=false,fly=false,god=false,up=0,down=0,taps=0,timer=0;
try{on=sessionStorage.getItem('dev')==='1'}catch{}
const active=()=>on&&solo;

document.head.insertAdjacentHTML('beforeend',`<style>
#dev{position:fixed;top:calc(6px + env(safe-area-inset-top,0px));left:calc(50% + 32px);transform:translateX(-50%);z-index:9;display:none;align-items:center;gap:4px;padding:3px;border-radius:10px;background:rgba(14,18,28,.82);border:1px solid rgba(255,255,255,.14);font:600 11px system-ui,sans-serif;color:#fff;white-space:nowrap;touch-action:none;user-select:none;-webkit-user-select:none}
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

const flyBtn=button('Fly',()=>setFly(!fly));
const upBtn=button('▲'),downBtn=button('▼');hold(upBtn,v=>up=v);hold(downBtn,v=>down=v);
const setFly=v=>{fly=v;up=down=0;flyBtn.classList.toggle('lit',v);upBtn.hidden=downBtn.hidden=!v;P.vx=P.vy=0};
setFly(false);
button('Skip task',()=>{const c=LEVELS[level].checks;
  if(cpi+1>=c.length)return finish(level+1);       // no checkpoint left: finish the map
  reached(cpi+1);restart(false)});
button('Skip map',()=>finish(level+1));
button('God',b=>{god=!god;b.classList.toggle('lit',god)});
button('Restart',()=>restart(false));
const hideBtn=button('Hide'),showBtn=button('DEV ▾');showBtn.className='show';
// these work even between maps, so they do not wait for play
hideBtn.onclick=()=>{up=down=0;box.classList.add('min')};showBtn.onclick=()=>box.classList.remove('min');
button('Exit').onclick=()=>setMode(false);

// show the panel only while playing solo in developer mode
setInterval(()=>{const show=active()&&playing;box.style.display=show?'flex':'none';if(!show)up=down=0},200);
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
  Object.assign(F,{x:P.x,y:P.y,tx:P.x,ty:P.y,vy:0})};
const lastDie=die;die=function(){if((fly||god)&&active())return;lastDie()};

// every map can be picked; real progress is not changed
const lastCards=cards;cards=function(){lastCards();if(!on)return;
  $('levels').querySelectorAll('button[data-i]').forEach(b=>b.disabled=false)};
// a map finished in developer mode is not saved and gives no reward
const lastNext=next;next=function(n){if(!active())return lastNext(n);
  const to=n%LEVELS.length;playing=false;pick=to;cards();say('Developer mode: map finished (not saved)');
  $('menu').classList.add('won');$('nextBtn').onclick=()=>go(to)};

const setMode=v=>{on=v;if(!v){setFly(false);god=false;box.querySelector('.lit')?.classList.remove('lit')}box.classList.remove('min');
  try{sessionStorage.setItem('dev',v?'1':'0')}catch{}
  pick=null;cards()};
// blur first, so the phone keyboard goes away with the box
const shut=()=>{input.blur();input.value='';note.textContent='';dlg.close()};
const unlock=()=>{if(input.value.trim()!==DEV_ID){note.textContent='Wrong ID';return}shut();setMode(true)};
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
if(on)cards();
})();
