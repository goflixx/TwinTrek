// Map 3, task 3: tiled rooftop jumps, the seesaw, the box above the balcony, the long tall block. Loads after city-world.js
(()=>{
const L=LEVELS[2],H=5.8,TALL=H+2.3,END_Y=7.6,BAL=H+2.6,TOPR=H+4.4,BA=201.4,BB=205.4,STOMP=198.2,SEAT=200.6,FALL=3;
// [from, to, roof height, slope]; two sloped halves side by side make a gable
const ROOFS=[[164.2,166.2,H,.8],[166.2,168.2,H+.8,-.8],[171.2,176.2,5.6,.9],[179.2,181.1,6,.7],[181.1,183,6.7,-.7],
  [186,191,6.6,-.8],[193.7,212,H],[212,221.5,TALL],[224.5,226.75,7.2,.8],[226.75,229,8,-.8],[232.1,241,END_Y]];
L.p[L.p.length-1].b=161.5;
for(const[a,b,top,slant]of ROOFS)L.p.push({a,b,top,slant,t:'g'});   // the last one must stay last
L.end=242;L.door=237;L.doorY=END_Y;
L.checks.push({x:166.2,y:H+.8},{x:195,y:H},{x:214,y:TALL});
L.boxes.push({x:204,y:TOPR});
let V=null,vy=0,falling=false,told=0,was=false,fell=0,tip=1;
const M=(c,w,h,d,x,y,z=0)=>{const m=new THREE.Mesh(box(w,h,d),new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);world.add(m);return m};
// Mangalore tiles: rows of curved terracotta
const tiles=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#8f3520';g.fillRect(0,0,128,128);
  for(let r=0;r<4;r++)for(let k=0;k<8;k++){const x=k*16,y=r*32;g.fillStyle=['#c4532f','#b8482a','#cf6038','#ad4327'][(r*3+k)%4];g.fillRect(x+1,y,14,27);g.beginPath();g.arc(x+8,y+26,7,0,Math.PI);g.fill();
    g.fillStyle='#e07a4c';g.fillRect(x+6,y,3,28)}return c})();
function tiled(w,h,d,x,y,z){const t=new THREE.CanvasTexture(tiles);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/1.4,Math.max(d,h)/1.4);
  const m=new THREE.Mesh(box(w,h,d),new THREE.MeshLambertMaterial({map:t}));m.position.set(x,y,z);world.add(m);return m}
function block([a,b,top,s=0],i){const wall=['#f0e2c4','#e8c9a0','#d8a05a','#c9d6c0','#e3b9a0'][i%5];
  const sh=new THREE.Shape();sh.moveTo(a,0);sh.lineTo(b,0);sh.lineTo(b,top+s);sh.lineTo(a,top);sh.lineTo(a,0);
  const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:2.6,bevelEnabled:false}),new THREE.MeshLambertMaterial({color:wall}));m.position.z=-1.5;world.add(m);
  const len=Math.hypot(b-a,s),ang=Math.atan2(s,b-a),x=(a+b)/2,y=top+s/2;
  if(s){tiled(len+.12,.14,3,x,y-.06,-.15).rotation.z=ang;const eave=tiled(len+.1,.75,.1,x,y-.42,1.38);eave.rotation.set(-.45,0,ang);
    const ridge=M('#7c2d1c',len+.12,.1,.16,x,y-.08,1.2);ridge.rotation.z=ang}
  else M('#f3e6cc',b-a,.14,2.8,x,y-.07,-.2);
  for(let wx=a+.7;wx<b-.4;wx+=1.3)for(let wy=top-1.5;wy>.6;wy-=1.35){M('#6b4326',.72,.92,.05,wx,wy,1.11);M('#294257',.56,.76,.05,wx,wy,1.14);M('#6b4326',.05,.76,.06,wx,wy,1.15)}}
const slab=(a,b,top)=>({a,b,top,off:0,d:0,dy:0,t:'k',solid:true,m:new THREE.Group()});
const oldBuild=build;build=function(n){oldBuild(n);V=null;vy=fell=0;tip=1;falling=was=false;if(n!==2)return;
  ROOFS.forEach(block);
  plats.push(slab(BA,BB,BAL),slab(BA-.2,BB+.2,TOPR),slab(196.2,197.4,H+1.4));
  // the house behind: a balcony you can stand on, and its tiled roof where the box waits
  const c=(BA+BB)/2,w=BB-BA;
  M('#e3c9a0',w+1.2,TOPR-H,1.4,c,(TOPR+H)/2,-1.95);
  M('#6b4326',1.2,1.55,.08,c-.5,BAL+.78,-1.22);M('#9fd0e8',.8,.6,.04,c-.5,BAL+1.05,-1.17);
  for(const x of[c-1.7,c+1.2]){M('#f3e6cc',.9,.95,.06,x,BAL+.9,-1.23);M('#294257',.74,.8,.06,x,BAL+.9,-1.2)}
  M('#d9d2c4',w,.18,2,c,BAL-.09,-.25);
  for(const x of[BA+.35,c,BB-.35]){M('#8d877c',.18,.5,1,x,BAL-.42,-.75);M('#6b4326',.12,TOPR-BAL,.12,x,(TOPR+BAL)/2,-1.15)}
  for(let x=BA+.1;x<BB;x+=.34)M('#2b3036',.04,.42,.04,x,BAL+.21,.72);M('#2b3036',w,.06,.08,c,BAL+.44,.72);
  tiled(w+.4,.14,2.2,c,TOPR-.07,-.3);tiled(w+.4,.45,.1,c,TOPR-.3,.85).rotation.x=-.5;
  // the block to jump from, and the seesaw
  M('#b9a58e',1.2,1.4,1,196.8,H+.7,-.1);for(const y of[.35,1.05])M('#8d7c66',1.22,.05,1.02,196.8,H+y,-.1);
  V=new THREE.Group();V.position.set((STOMP+SEAT)/2,H+.42,0);world.add(V);
  const part=(col,pw,ph,d,x,y)=>V.add(M(col,pw,ph,d,x,y));part('#b5783f',SEAT-STOMP+.8,.12,.8,0,0);for(const x of[-1.2,1.2])part('#d9483b',.5,.06,.82,x,.08);
  M('#59616c',.3,.36,.9,(STOMP+SEAT)/2,H+.18);
  // compound wall along the edge of the long tall roof
  for(let x=212.5;x<221.5;x+=1.5)M('#d8d4ca',.2,.75,.2,x,TALL+.37,-1.35);M('#c9775a',9.4,.45,.16,216.75,TALL+.22,-1.38);M('#f3e6cc',9.5,.08,.24,216.75,TALL+.48,-1.38)};
const onDeck=(p,x)=>Math.abs(p.x-x)<.55&&Math.abs(p.y-H)<.35;
function launch(){tip=1;sfx('box');if(onDeck(P,SEAT)){P.vy=15.6;P.on=null;P.coy=0}}
const oldPulled=window.leverPulled;window.leverPulled=m=>{if(!m.stomp)return oldPulled(m);if(m.level===level)launch()};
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
  const d=deaths;oldStep(dt,t);if(!playing||freeze>0||deaths!==d){fell=0;return}
  if(P.x>161.5&&(P.y<FALL||(solo&&F.x>161.5&&F.y<FALL)))return die();
  // jumping down on the low end throws whoever stands on the other end
  if(!P.on)fell=Math.max(fell,P.y);
  else{if(fell>H+1&&onDeck(P,STOMP)){send({t:'pull',level,stomp:1});launch();
        if(solo&&onDeck(F,SEAT))Object.assign(F,{x:202,y:TOPR,tx:202,ty:TOPR})}fell=0}
  // the weighted end goes down
  if(onDeck(P,STOMP)||onDeck(F,STOMP))tip=1;else if(onDeck(P,SEAT)||onDeck(F,SEAT))tip=-1;
  V.rotation.z+=(tip*.22-V.rotation.z)*Math.min(1,dt*12)};
})();
