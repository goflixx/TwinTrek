// Developer mode (solo only). Tap "Cleared x of 4 maps" or the in-game "Level" bar 5 times, then type the developer ID.
(()=>{
const DEV_ID='harshi-dev';                 // change this to your own ID
let on=false,fly=false,up=0,down=0,taps=0,timer=0;
try{on=sessionStorage.getItem('dev')==='1'}catch{}
const active=()=>on&&solo;

const box=document.createElement('div');
box.style.cssText='position:fixed;top:44px;left:50%;transform:translateX(-50%);z-index:50;display:none;gap:6px;touch-action:none';
document.body.append(box);
const button=(text,tap)=>{const b=document.createElement('button');b.textContent=text;
  b.style.cssText='padding:6px 10px;font-size:13px;border-radius:8px;border:0;background:#000b;color:#fff';
  if(tap)b.onclick=()=>{b.blur();if(active()&&playing)tap(b)};box.append(b);return b};
const hold=(b,set)=>{b.onpointerdown=e=>{e.preventDefault();set(1)};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>set(0)};

const flyBtn=button('Fly: off',()=>{fly=!fly;flyBtn.textContent='Fly: '+(fly?'on':'off');P.vx=P.vy=0});
hold(button('▲'),v=>up=v);
hold(button('▼'),v=>down=v);
button('Skip task',()=>{const c=LEVELS[level].checks;
  if(cpi+1>=c.length)return finish(level+1);       // no checkpoint left: finish the map
  reached(cpi+1);restart(false)});
button('Skip map',()=>finish(level+1));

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
const lastDie=die;die=function(){if(fly&&active())return;lastDie()};

// every map can be picked; real progress is not changed
const lastCards=cards;cards=function(){lastCards();if(!on)return;
  $('levels').querySelectorAll('button[data-i]').forEach(b=>b.disabled=false)};
// a map finished in developer mode is not saved and gives no reward
const lastNext=next;next=function(n){if(!active())return lastNext(n);
  const to=n%LEVELS.length;playing=false;pick=to;cards();say('Developer mode: map finished (not saved)');
  $('menu').classList.add('won');$('nextBtn').onclick=()=>go(to)};

const tap5=()=>{
  clearTimeout(timer);timer=setTimeout(()=>taps=0,2000);
  if(++taps<5)return;taps=0;
  if(on){on=fly=false;flyBtn.textContent='Fly: off';alert('Developer mode off')}
  else if(prompt('Developer ID')===DEV_ID){on=true;alert('Developer mode on')}
  else return;
  try{sessionStorage.setItem('dev',on?'1':'0')}catch{}
  pick=null;cards()};
// works on the maps screen text and on the "Level 1" bar inside a map
$('hud').style.cssText+=';pointer-events:auto;cursor:pointer';
for(const id of['done','hud'])$(id).addEventListener('click',tap5);
if(on)cards();
})();
