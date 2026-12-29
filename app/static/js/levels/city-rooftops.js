// Map 3, task 3: tiled rooftop jumps, the seesaw, the box above the balcony, the long tall block. Loads after city-world.js
(()=>{
const L=LEVELS[2],H=5.8,TALL=H+2.3,END_Y=7.6,BAL=H+2.2,TOPR=H+3.6,BA=201.4,BB=205.4,STOMP=198.2,SEAT=200.4,MID=199.4,PIV=H+.5,FALL=3;
// [from, to, roof height, slope]; two sloped halves side by side make a gable
const ROOFS=[[164.2,166.2,H,.8],[166.2,168.2,H+.8,-.8],[171.2,176.2,5.6,.9],[179.2,181.1,6,.7],[181.1,183,6.7,-.7],
  [186,191,6.6,-.8],[193.7,212,H],[212,221.5,TALL],[224.5,226.75,7.2,.8],[226.75,229,8,-.8],[232.1,241,END_Y]];
L.p[L.p.length-1].b=161.5;
for(const[a,b,top,slant]of ROOFS)L.p.push({a,b,top,slant,t:'g'});   // the last one must stay last
L.end=242;L.door=237;L.doorY=END_Y;
L.checks.push({x:166.2,y:H+.8},{x:194,y:H},{x:214,y:TALL});
L.boxes.push({x:204,y:TOPR});
let V=null,vy=0,falling=false,told=0,was=false,fell=0,tip=-1,cur=-1,win=0,sat=0,plank=null,hit=9,planks=[],power=13.6;
const M=(c,w,h,d,x,y,z=0)=>{const m=new THREE.Mesh(box(w,h,d),new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);world.add(m);return m};
// Mangalore tiles: rows of curved terracotta
const tiles=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#8f3520';g.fillRect(0,0,128,128);
  for(let r=0;r<4;r++)for(let k=0;k<8;k++){const x=k*16,y=r*32;g.fillStyle=['#c4532f','#b8482a','#cf6038','#ad4327'][(r*3+k)%4];g.fillRect(x+1,y,14,27);g.beginPath();g.arc(x+8,y+26,7,0,Math.PI);g.fill();
    g.fillStyle='#e07a4c';g.fillRect(x+6,y,3,28)}return c})();
const tin=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');for(let x=0;x<64;x+=8){g.fillStyle='#7f909a';g.fillRect(x,0,8,64);g.fillStyle='#aebdc4';g.fillRect(x+2,0,3,64)}g.fillStyle='#9a5b34';g.fillRect(8,40,12,18);return c})();
function tiled(w,h,d,x,y,z,map=tiles){const t=new THREE.CanvasTexture(map);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/1.4,Math.max(d,h)/1.4);
  const m=new THREE.Mesh(box(w,h,d),new THREE.MeshLambertMaterial({map:t}));m.position.set(x,y,z);world.add(m);return m}
const STYLE=[0,0,1,2,2,3,4,1,3,3,0];
function facade(a,b,top,k){const low=.8,w=b-a;
  if(k===2){M('#3f6f8f',w-.3,top-1,.05,(a+b)/2,(top-1)/2+.2,1.12);for(let x=a+.15;x<=b-.1;x+=(w-.3)/Math.round(w))M('#dfe6ea',.06,top-1,.07,x,(top-1)/2+.2,1.15);for(let y=low;y<top-.8;y+=1.1)M('#dfe6ea',w-.3,.07,.07,(a+b)/2,y,1.15);return}
  if(k===0)for(let y=.4;y<top-.7;y+=.34)for(let x=a+.3+(Math.round(y*3)%2)*.3;x<b-.3;x+=.62)M('#9d4630',.5,.04,.02,x,y,1.11);
  for(let x=a+.7;x<b-.4;x+=k===3?1.1:1.35)for(let y=top-1.5;y>low;y-=1.35){
    if(k===3){M('#f6efdc',.62,.8,.05,x,y-.08,1.11);const arc=new THREE.Mesh(new THREE.CircleGeometry(.31,12,0,Math.PI),new THREE.MeshLambertMaterial({color:'#f6efdc'}));arc.position.set(x,y+.32,1.14);world.add(arc);M('#33485c',.44,.7,.05,x,y-.08,1.15)}
    else{M(k===4?'#e8e2d0':'#6b4326',.74,.9,.05,x,y,1.11);M('#294257',.58,.74,.05,x,y,1.14);
      if(k===4)for(const d of[-.48,.48])M('#2f7a6b',.2,.9,.07,x+d,y,1.15);
      if(k===0)M('#cfc8ba',.86,.1,.14,x,y+.52,1.16);
      if(k===1){M('#cfc8ba',1,.09,.4,x,y-.5,1.3);M('#33363b',1,.05,.05,x,y-.18,1.48);for(let q=-.45;q<.5;q+=.18)M('#33363b',.03,.32,.03,x+q,y-.34,1.48)}}}
  if(k===3)for(const y of[top-.55,top-2.2])M('#f6efdc',w,.14,.14,(a+b)/2,y,1.16);
  if(k===4){M('#59616c',.12,top,.12,b-.22,top/2,1.2);M('#d9d2c4',.6,.4,.25,a+.8,top-2.25,1.24)}}
function block([a,b,top,s=0],i){const k=STYLE[i],wall=['#b5573c','#f2c9a0','#cfd6da','#e3b45a','#9fc0b0'][k];
  const sh=new THREE.Shape();sh.moveTo(a,0);sh.lineTo(b,0);sh.lineTo(b,top+s);sh.lineTo(a,top);sh.lineTo(a,0);
  const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:2.6,bevelEnabled:false}),new THREE.MeshLambertMaterial({color:wall}));m.position.z=-1.5;world.add(m);
  const len=Math.hypot(b-a,s),ang=Math.atan2(s,b-a),x=(a+b)/2,y=top+s/2;
  if(s){const sheet=a>170&&a<190?tin:tiles;tiled(len+.12,.14,3,x,y-.06,-.15,sheet).rotation.z=ang;const eave=tiled(len+.1,.75,.1,x,y-.42,1.38,sheet);eave.rotation.set(-.45,0,ang);
    const ridge=M(sheet===tin?'#5d6b73':'#7c2d1c',len+.12,.1,.16,x,y-.08,1.2);ridge.rotation.z=ang}
  else{M('#cfc8ba',b-a,.14,2.8,x,y-.07,-.2);M('#a8605a',b-a,.3,.14,x,top+.15,-1.5);
    if(i%2){M('#2f3338',.8,.9,.8,a+.8,top+.75,-1.1);M('#565d66',.9,.1,.9,a+.8,top+1.25,-1.1);for(const d of[-.3,.3])M('#59616c',.08,.3,.08,a+.8+d,top+.15,-1.1)}
    else{for(let k=0;k<3;k++){const q=M('#26466b',.8,.06,.7,b-2.4+k*.9,top+.45,-1);q.rotation.x=.5;M('#8d877c',.06,.4,.06,b-2.4+k*.9,top+.2,-1.1)}}}
  facade(a,b,top,k)}
function below(){const col=['#c9775a','#e3c9a0','#8fa9b8','#9db08a','#d8a05a','#a8605a','#d9d2c4'];
  [[-4,3.4,2.9],[-.1,4.4,2.1],[4.2,4.2,2.4],[8.5,4.4,1.5],[13,4.6,1]].forEach(([z,d,h],row)=>{
    for(let x=161.6,k=row;x<246;x+=3,k++){const t=h+(k*7%3)*.22,i=(k*3+row)%7;M(col[i],3.02,t,d,x+1.5,t/2,z);
      if(k%3===0)tiled(3.02,.12,d,x+1.5,t+.05,z);else{M('#bcb4a4',3.02,.08,d,x+1.5,t+.03,z);if(k%3===1)M('#2f3338',.6,.5,.6,x+.9,t+.32,z)}
      for(const dx of[.8,2.1])M('#294257',.55,.6,.04,x+dx,t-.6,z+d/2+.01)}})}
const slab=(a,b,top)=>({a,b,top,off:0,d:0,dy:0,t:'k',solid:true,m:new THREE.Group()});
const oldBuild=build;build=function(n){oldBuild(n);V=null;vy=fell=0;tip=1;falling=was=false;if(n!==2)return;
  ROOFS.forEach(block);below();win=sat=0;tip=cur=-1;
  plats.push(slab(BA-.2,BB+.2,TOPR),slab(195.6,196.4,H+1.4),slab(196.4,197.4,H+2.8));
  plank=slab(197.8,201,PIV+.32);plank.slant=-.64;plats.push(plank);
  // the house behind: a balcony you can stand on, and its tiled roof where the box waits
  const c=(BA+BB)/2,w=BB-BA;
  M('#e3c9a0',w+1.2,TOPR-H,1.4,c,(TOPR+H)/2,-1.95);
  M('#6b4326',1.2,1.55,.08,c-.5,BAL+.78,-1.22);M('#9fd0e8',.8,.6,.04,c-.5,BAL+1.05,-1.17);
  for(const x of[c-1.7,c+1.2]){M('#f3e6cc',.9,.95,.06,x,BAL+.9,-1.23);M('#294257',.74,.8,.06,x,BAL+.9,-1.2)}
  M('#d9d2c4',w,.18,2,c,BAL-.09,-.25);
  for(const x of[BA+.35,c,BB-.35]){M('#8d877c',.18,.5,1,x,BAL-.42,-.75);M('#6b4326',.12,TOPR-BAL,.12,x,(TOPR+BAL)/2,-1.15)}
  for(let x=BA+.1;x<BB;x+=.34)M('#2b3036',.04,.42,.04,x,BAL+.21,.72);M('#2b3036',w,.06,.08,c,BAL+.44,.72);
  tiled(w+.4,.14,2.2,c,TOPR-.07,-.3);tiled(w+.4,.45,.1,c,TOPR-.3,.85).rotation.x=-.5;
  // stair-head with a step: the place to jump from
  M('#c9775a',.8,1.4,1.2,196,H+.7,-.1);M('#d9d2c4',.9,.1,1.3,196,H+1.36,-.1);
  M('#e3c9a0',1,2.8,1.2,196.9,H+1.4,-.1);M('#d9d2c4',1.1,.1,1.3,196.9,H+2.76,-.1);M('#6b4326',.55,1,.05,196.9,H+.5,.52);
  V=new THREE.Group();V.position.set(MID,PIV-.07,0);world.add(V);planks=[];hit=9;
  for(let k=0;k<20;k++){const x=-1.55+k*.163,q=M(k%2?'#b5783f':'#a96c36',.168,.11,.9,x,0);V.add(q);planks.push(q)}
  for(const x of[-1.3,1.3]){const q=M('#4b5054',.1,.14,.94,x,0);V.add(q);planks.push(q)}
  const log=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,1.15,14),new THREE.MeshLambertMaterial({color:'#7a5230'}));log.rotation.x=Math.PI/2;log.position.set(MID,H+.22,0);world.add(log);
  for(const z of[-.62,.62]){M('#59616c',.16,.55,.1,MID,H+.27,z);M('#59616c',.5,.07,.2,MID,H+.04,z)}
  // compound wall along the edge of the long tall roof
  for(let x=212.5;x<221.5;x+=1.5)M('#d8d4ca',.2,.75,.2,x,TALL+.37,-1.35);M('#c9775a',9.4,.45,.16,216.75,TALL+.22,-1.38);M('#f3e6cc',9.5,.08,.24,216.75,TALL+.48,-1.38)};
const onDeck=(p,x)=>Math.abs(p.x-x)<.55&&p.y>H-.1&&p.y<H+1.05;
const boost=()=>{P.vy=power;P.on=null;P.coy=P.buf=0;win=sat=0;sfx('box')};
// a rider who jumped just before the friend landed still flies; otherwise there is a moment left to press jump
function stomp(v){power=v;hit=0;tip=1;sfx('box');if(sat>0&&!P.on&&P.vy>0)boost();else win=solo?1.4:.6}
const oldPulled=window.leverPulled;window.leverPulled=m=>{if(!m.stomp)return oldPulled(m);if(m.level===level)stomp(m.v)};
const oldStep=step;step=function(dt,t){
  if(level!==2||!V)return oldStep(dt,t);
  const c=crates[0],dir=keys.r-keys.l;let moved=false;
  if(playing&&freeze<=0&&c.by<0){
    // walking into the box pushes it; off the roof edge it drops
    if(!falling&&dir&&P.on&&Math.abs(P.y-c.y)<.3&&(c.x-P.x)*dir>0&&Math.abs(c.x-P.x)<.8){
      c.x+=dir*1.1*dt;if(c.y<H+1)c.x=Math.max(194.1,Math.min(211.6,c.x));P.pushing=moved=true;
      if(c.y>H+1&&(c.x<BA-.35||c.x>BB+.35))falling=true}
    if(falling){vy-=22*dt;c.y+=vy*dt;moved=true;if(c.y<=H){c.y=H;vy=0;falling=false;sfx('box')}}
  }else{vy=0;falling=false}
  const now=performance.now();
  if((moved&&now-told>50)||(was&&!moved)){told=now;send({t:'box',level,i:0,x:c.x,y:c.y,by:c.by})}was=moved;
  // after the stomp, the rider must press jump in time, then steer forward onto the roof
  sat=P.on&&onDeck(P,SEAT)?.3:Math.max(0,sat-dt);
  if(win>0){win-=dt;if(P.buf>0&&onDeck(P,SEAT))boost()}
  const d=deaths;oldStep(dt,t);if(!playing||freeze>0||deaths!==d){fell=0;return}
  if(P.x>161.5&&(P.y<FALL||(solo&&F.x>161.5&&F.y<FALL)))return die();
  // jumping down on the low end throws whoever stands on the other end
  if(!P.on)fell=Math.max(fell,P.y);
  else{if(fell>H+1.3&&onDeck(P,STOMP)){const v=Math.min(13.6,Math.max(9,9+(fell-H-1.65)*4.5));send({t:'pull',level,stomp:1,v});stomp(v);if(solo&&onDeck(F,SEAT))wantSwap=1}fell=0}
  if(win<=0&&!onDeck(P,STOMP)&&!onDeck(F,STOMP))tip=-1;
  cur+=(tip-cur)*Math.min(1,dt*10);hit+=dt;const bend=.2*Math.exp(-hit*3)*Math.cos(hit*15);
  for(const q of planks){const u=q.position.x/1.6;q.position.y=-bend*u*u}
  plank.top=PIV-cur*.32-bend*.6;plank.slant=cur*.64||.001;V.rotation.z=Math.atan(cur*.2);
};
})();
