// Map 3, task 3: tiled rooftop jumps, the seesaw, the box above the balcony, the long tall block. Loads after city-world.js
(()=>{
const L=LEVELS[2],H=5.8,TALL=H+2.3,END_Y=7.6,BAL=H+2.6,TOPR=H+4.4,BA=201.4,BB=205.4,STOMP=198.2,SEAT=200.4,MID=199.4,PIV=H+.5,FALL=3;
// [from, to, roof height, slope]; two sloped halves side by side make a gable
const ROOFS=[[164.2,166.2,H,.8],[166.2,168.2,H+.8,-.8],[171.2,176.2,5.6,.9],[179.2,181.1,6,.7],[181.1,183,6.7,-.7],
  [186,191,6.6,-.8],[193.7,212,H],[212,221.5,TALL],[224.5,226.75,7.2,.8],[226.75,229,8,-.8],[232.1,241,END_Y]];
L.p[L.p.length-1].b=161.5;
for(const[a,b,top,slant]of ROOFS)L.p.push({a,b,top,slant,t:'g'});   // the last one must stay last
L.end=242;L.door=237;L.doorY=END_Y;
L.checks.push({x:166.2,y:H+.8},{x:194,y:H},{x:214,y:TALL});
L.boxes.push({x:204,y:TOPR});
let V=null,vy=0,falling=false,told=0,was=false,fell=0,tip=-1,cur=-1,win=0,sat=0,plank=null;
const M=(c,w,h,d,x,y,z=0)=>{const m=new THREE.Mesh(box(w,h,d),new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);world.add(m);return m};
// Mangalore tiles: rows of curved terracotta
const tiles=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#8f3520';g.fillRect(0,0,128,128);
  for(let r=0;r<4;r++)for(let k=0;k<8;k++){const x=k*16,y=r*32;g.fillStyle=['#c4532f','#b8482a','#cf6038','#ad4327'][(r*3+k)%4];g.fillRect(x+1,y,14,27);g.beginPath();g.arc(x+8,y+26,7,0,Math.PI);g.fill();
    g.fillStyle='#e07a4c';g.fillRect(x+6,y,3,28)}return c})();
const tin=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');for(let x=0;x<64;x+=8){g.fillStyle='#7f909a';g.fillRect(x,0,8,64);g.fillStyle='#aebdc4';g.fillRect(x+2,0,3,64)}g.fillStyle='#9a5b34';g.fillRect(8,40,12,18);return c})();
function tiled(w,h,d,x,y,z,map=tiles){const t=new THREE.CanvasTexture(map);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/1.4,Math.max(d,h)/1.4);
  const m=new THREE.Mesh(box(w,h,d),new THREE.MeshLambertMaterial({map:t}));m.position.set(x,y,z);world.add(m);return m}
function block([a,b,top,s=0],i){const wall=['#f0e2c4','#e8c9a0','#d8a05a','#c9d6c0','#e3b9a0'][i%5];
  const sh=new THREE.Shape();sh.moveTo(a,0);sh.lineTo(b,0);sh.lineTo(b,top+s);sh.lineTo(a,top);sh.lineTo(a,0);
  const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:2.6,bevelEnabled:false}),new THREE.MeshLambertMaterial({color:wall}));m.position.z=-1.5;world.add(m);
  const len=Math.hypot(b-a,s),ang=Math.atan2(s,b-a),x=(a+b)/2,y=top+s/2;
  if(s){const sheet=a>170&&a<190?tin:tiles;tiled(len+.12,.14,3,x,y-.06,-.15,sheet).rotation.z=ang;const eave=tiled(len+.1,.75,.1,x,y-.42,1.38,sheet);eave.rotation.set(-.45,0,ang);
    const ridge=M(sheet===tin?'#5d6b73':'#7c2d1c',len+.12,.1,.16,x,y-.08,1.2);ridge.rotation.z=ang}
  else{M('#cfc8ba',b-a,.14,2.8,x,y-.07,-.2);M('#a8605a',b-a,.3,.14,x,top+.15,-1.5);
    if(i%2){M('#2f3338',.8,.9,.8,a+.8,top+.75,-1.1);M('#565d66',.9,.1,.9,a+.8,top+1.25,-1.1);for(const d of[-.3,.3])M('#59616c',.08,.3,.08,a+.8+d,top+.15,-1.1)}
    else{for(let k=0;k<3;k++){const q=M('#26466b',.8,.06,.7,b-2.4+k*.9,top+.45,-1);q.rotation.x=.5;M('#8d877c',.06,.4,.06,b-2.4+k*.9,top+.2,-1.1)}}}
  for(let wx=a+.7;wx<b-.4;wx+=1.3)for(let wy=top-1.5;wy>.6;wy-=1.35){M('#6b4326',.72,.92,.05,wx,wy,1.11);M('#294257',.56,.76,.05,wx,wy,1.14);M('#6b4326',.05,.76,.06,wx,wy,1.15)}}
function below(){const col=['#c9775a','#e3c9a0','#8fa9b8','#9db08a','#d8a05a','#a8605a','#d9d2c4'];
  [[-4,3.4,2.9],[-.1,4.4,2.1],[4.2,4.2,2.4],[8.5,4.4,1.5],[13,4.6,1]].forEach(([z,d,h],row)=>{
    for(let x=161.6,k=row;x<246;x+=3,k++){const t=h+(k*7%3)*.22,i=(k*3+row)%7;M(col[i],3.02,t,d,x+1.5,t/2,z);
      if(k%3===0)tiled(3.02,.12,d,x+1.5,t+.05,z);else{M('#bcb4a4',3.02,.08,d,x+1.5,t+.03,z);if(k%3===1)M('#2f3338',.6,.5,.6,x+.9,t+.32,z)}
      for(const dx of[.8,2.1])M('#294257',.55,.6,.04,x+dx,t-.6,z+d/2+.01)}})}
const slab=(a,b,top)=>({a,b,top,off:0,d:0,dy:0,t:'k',solid:true,m:new THREE.Group()});
const oldBuild=build;build=function(n){oldBuild(n);V=null;vy=fell=0;tip=1;falling=was=false;if(n!==2)return;
  ROOFS.forEach(block);below();win=sat=0;tip=cur=-1;
  plats.push(slab(BA,BB,BAL),slab(BA-.2,BB+.2,TOPR));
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
  // a plain wooden seesaw
  V=new THREE.Group();V.position.set(MID,PIV-.07,0);world.add(V);
  const part=(col,pw,ph,d,x,y,z=0)=>V.add(M(col,pw,ph,d,x,y,z));part('#b5783f',3.26,.14,.9,0,0);for(let x=-1.4;x<1.5;x+=.4)part('#8a5a30',.04,.15,.91,x,0);
  part('#59616c',.08,.5,.08,1.55,.3,-.4);part('#4b5054',.4,.4,.4,-1.55,-.3,-.3);
  const post=M('#59616c',.36,.5,1,MID,H+.2);for(const z of[-.55,.55])M('#4b5054',.14,.6,.1,MID,H+.3,z);
  // compound wall along the edge of the long tall roof
  for(let x=212.5;x<221.5;x+=1.5)M('#d8d4ca',.2,.75,.2,x,TALL+.37,-1.35);M('#c9775a',9.4,.45,.16,216.75,TALL+.22,-1.38);M('#f3e6cc',9.5,.08,.24,216.75,TALL+.48,-1.38)};
const onDeck=(p,x)=>Math.abs(p.x-x)<.55&&p.y>H-.1&&p.y<H+1.05;
const boost=()=>{P.vy=15.6;P.on=null;P.coy=P.buf=0;win=sat=0;sfx('box')};
// a rider who jumped just before the friend landed still flies; otherwise there is a moment left to press jump
function stomp(){tip=1;sfx('box');if(sat>0&&!P.on&&P.vy>0)boost();else win=solo?1.4:.6}
const oldPulled=window.leverPulled;window.leverPulled=m=>{if(!m.stomp)return oldPulled(m);if(m.level===level)stomp()};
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
  else{if(fell>H+1.3&&onDeck(P,STOMP)){send({t:'pull',level,stomp:1});stomp();if(solo&&onDeck(F,SEAT))wantSwap=1}fell=0}
  if(win<=0&&!onDeck(P,STOMP)&&!onDeck(F,STOMP))tip=-1;
  cur+=(tip-cur)*Math.min(1,dt*10);plank.top=PIV-cur*.32;plank.slant=cur*.64||.001;V.rotation.z=Math.atan(cur*.2);
};
})();
