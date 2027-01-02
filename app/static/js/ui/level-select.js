let pick=null,camX=2;
const art=[];
function paint(i){if(art[i])return art[i];const c=document.createElement('canvas'),W=480,H=300,g=(c.width=W,c.height=H,c.getContext('2d'));let n=i*97+13;const R=()=>(n=(n*16807)%2147483647)/2147483647;
  const P=[['#3f86c9','#cfeaf7','#8fb3c4','#4d7f6a','#1f4a2c','#2c7896'],['#4a2d6b','#ffb45e','#b4677a','#7c3f42','#2f1b1c','#8a5560'],['#050a24','#31467a','#2b3d68','#172744','#07101f','#14284c'],['#6d8299','#dfe8ef','#a9bccd','#6f859b','#33465a','#8aa2b5']][i===4?3:i%4];
  const grad=(y0,y1,a,b)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
  const dot=(x,y,r,col,a=1)=>{g.globalAlpha=a;g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1};
  const glow=(x,y,r,col)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
  g.fillStyle=grad(0,210,P[0],P[1]);g.fillRect(0,0,W,H);
  if(i===2){for(let k=0;k<120;k++)dot(R()*W,R()*150,R()*1.2,'#fff',R());glow(370,60,80,'#cfe0ff88');dot(370,60,22,'#f4f6ff')}
  else{glow(i===1?250:380,i===1?150:50,130,'#fff4c4cc');for(let k=0;k<50;k++)dot((k%5)*110+R()*80,25+(k%3)*22+R()*16,8+R()*20,'#fff',.09)}
  const ridge=(base,amp,col)=>{let y=base;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=6){y+=(R()-.5)*amp+(base-y)*.08;g.lineTo(x,y)}g.lineTo(W,H);g.fillStyle=grad(base-amp,H,col,P[4]);g.fill()};
  ridge(125,34,P[2]);g.fillStyle=grad(100,200,'#0000',P[1]+'99');g.fillRect(0,90,W,110);ridge(165,22,P[3]);
  const pine=(x,y,h)=>{g.fillStyle=P[4];for(let k=0;k<5;k++){const t=y-h+k*h*.17,w=h*(.08+k*.05);g.beginPath();g.moveTo(x,t);g.lineTo(x+w,t+h*.3);g.lineTo(x-w,t+h*.3);g.fill()}};
  for(let k=0;k<60;k++)pine(R()*W,188+R()*18,18+R()*26);
  g.fillStyle=grad(205,H,P[5],P[4]);g.fillRect(0,205,W,95);
  for(let k=0;k<220;k++){g.globalAlpha=.08+R()*.2;g.fillStyle=P[1];g.fillRect(R()*W,207+R()*90,6+R()*30,1.2)}g.globalAlpha=1;
  if(i===0){g.fillStyle='#4c5a4a';g.beginPath();g.moveTo(170,215);g.lineTo(195,95);g.lineTo(290,90);g.lineTo(320,215);g.fill();
    for(let k=0;k<260;k++){g.globalAlpha=.15+R()*.45;g.fillStyle='#fff';g.fillRect(220+R()*45,94+R()*100,1.5,8+R()*22)}for(let k=0;k<70;k++)dot(205+R()*75,205+R()*18,3+R()*9,'#fff',.2)}
  if(i===1){g.strokeStyle='#24120e';for(const d of[0,26]){g.lineWidth=3;g.beginPath();g.moveTo(40,150-d);g.quadraticCurveTo(240,215-d,440,150-d);g.stroke()}
    g.lineWidth=2;for(let t=0;t<=1;t+=.05){const x=40+400*t,y=150+130*t*(1-t);g.beginPath();g.moveTo(x,y);g.lineTo(x,y-26);g.stroke()}}
  if(i===2)for(let k=0;k<14;k++){const x=30+R()*420,y=110+R()*90;glow(x,y,20,'#ffab3caa');dot(x,y,4,'#ffd98a');for(let j=0;j<5;j++)dot(x+(R()-.5)*5,215+(215-y)*.3+j*7,2,'#ffab3c',.5-j*.08)}
  if(i===4){const ell=(x,y,w,h,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()};
    for(const[x,y,w]of[[110,268,70],[240,250,55],[360,232,42]]){ell(x,y+7,w,w*.22,'#5d97b8');ell(x,y,w,w*.22,'#e6f6fd')}
    ell(105,225,26,34,'#f4f7f9');ell(118,190,18,17,'#f4f7f9');ell(125,190,10,11,'#56697c');dot(128,187,2.5,'#ff3322');ell(92,258,9,12,'#f4f7f9');ell(122,258,9,12,'#f4f7f9');
    for(let k=0;k<90;k++)dot(R()*W,R()*H,.8+R()*2,'#fff',.4+R()*.5)}
  if(i===5){const ell=(x,y,w,h,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()};
    g.fillStyle=grad(0,H,'#3f7fc4','#ffd9a0');g.fillRect(0,0,W,H);for(let k=0;k<70;k++)ell(R()*W,185+R()*40,18+R()*30,14+R()*22,['#b57f55','#c28f63','#a06f4c'][k%3]);
    for(let k=0;k<7;k++){const w=150-k*15,y=190-k*22;g.fillStyle=k%2?'#d8b48a':'#c49a70';g.fillRect(240-w/2,y,w,22);g.fillStyle='#6a4428';for(let x=240-w/2+8;x<240+w/2-8;x+=16)g.fillRect(x,y+6,7,13)}
    ell(240,32,32,14,'#c99a6a');for(const x of[224,240,256])ell(x,16,4,8,'#e8b84a');g.fillStyle='#9a7050';g.fillRect(0,212,W,88);g.fillStyle='#c9a076';for(let x=10;x<W;x+=46){g.fillRect(x,222,14,66);g.fillRect(x-7,214,28,9)}}
  if(i!==5)for(const x of[14,42,70,424,455])pine(x,H-8-R()*30,110+R()*60);
  const v=g.createRadialGradient(240,150,120,240,150,320);v.addColorStop(0,'#0000');v.addColorStop(1,'#0009');g.fillStyle=v;g.fillRect(0,0,W,H);
  return art[i]=c.toDataURL('image/jpeg',.82)}
const thumb=i=>`<img alt="" src="${paint(i)}">`;
const state=(i,done)=>i<done?'Cleared':i>done?'Locked':'Ready to play';
function cards(){const open=Math.min(saved(),LEVELS.length-1);$('done').textContent=`Level ${open+1}`;if(pick===null)pick=open;
  if($('playScr').hidden)return;
  // Six maps make one season. New maps added to LEVELS replace the "Coming soon" cards by themselves.
  const card=(L,i)=>`<button class="lv${i===pick?' sel':''}" data-i="${i}"${i>open?' disabled':''}>${thumb(i)}<b>${L.name}</b><small>${state(i,saved())}</small></button>`;
  const soon=`<button class="lv soon" disabled>${thumb(7)}<b>Next map</b><small>Coming soon</small></button>`;
  const seasons=Math.max(SEASONS_SHOWN,Math.ceil(LEVELS.length/PER_SEASON));
  const kept=[...$('levels').querySelectorAll('.maps')].map(m=>m.scrollLeft);   // redrawing must not jump back to the first card
  $('levels').innerHTML=Array.from({length:seasons},(_,n)=>{const from=n*PER_SEASON,maps=LEVELS.slice(from,from+PER_SEASON);
    return `<section class="season"><h3 aria-label="Season ${n+1}">S${String(n+1).padStart(2,'0')}</h3>${arrow(maps,-1)}<div class="maps">${maps.map((L,k)=>card(L,from+k)).join('')}${maps.length<PER_SEASON?soon:''}</div>${arrow(maps,1)}</section>`}).join('');
  $('levels').querySelectorAll('.maps').forEach((m,i)=>{const s=m.querySelector('.sel');m.scrollLeft=kept[i]??(s?s.offsetLeft-m.offsetLeft-s.offsetWidth:0)})}
const PER_SEASON=6,SEASONS_SHOWN=3;
// a row holds three cards; rows with more get an arrow on each side
const arrow=(maps,d)=>maps.length<3?'':`<button class="nav" data-d="${d}" aria-label="${d<0?'Previous':'More'} maps">${d<0?'‹':'›'}</button>`;
// a mouse wheel scrolls a row of cards sideways, until the row reaches its end
$('levels').addEventListener('wheel',e=>{const m=e.target.closest('.maps');if(!m||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  const x=m.scrollLeft;m.scrollBy({left:e.deltaY,behavior:'instant'});if(m.scrollLeft!==x)e.preventDefault()},{passive:false});
$('levels').onclick=e=>{const b=e.target.closest('button');if(b?.dataset.d){const m=b.parentNode.querySelector('.maps');m.scrollBy({left:b.dataset.d*(m.clientWidth+10),behavior:'smooth'})}
  else if(b&&!b.disabled){pick=+b.dataset.i;$('levels').querySelectorAll('.lv').forEach(el=>el.classList.toggle('sel',el===b))}};
// picture and name of the selected map, shown on the room screens
const mapTag=i=>{const e=el('div','','mtag');e.innerHTML=`${thumb(i)}<span><small>Map ${i+1}</small>${LEVELS[i].name}</span>`;return e};
const otherMap=i=>`That room is playing Map ${i+1}, ${LEVELS[i].name}. `+(i>saved()?'Clear the maps before it to unlock it.':'Select that map, then tap Join friend.');
