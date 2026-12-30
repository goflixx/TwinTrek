// Map 3, task 3: tiled rooftop jumps, the seesaw, the box above the balcony, the long tall block. Loads after city-world.js
(()=>{
const L=LEVELS[2],H=5.8,TALL=H+2.3,END_Y=7.6,BAL=H+2.2,TOPR=H+4.2,BA=201.4,BB=205.4,STOMP=198.2,SEAT=200.4,MID=199.4,PIV=H+.5,FALL=3;
// [from, to, roof height, slope]; two sloped halves side by side make a gable
const ROOFS=[[164.2,166.2,H,.8],[166.2,168.2,H+.8,-.8],[171.2,176.2,6,0,1.3],[179.2,181.1,6,.7],[181.1,183,6.7,-.7],
  [186,187.5,6.2],[187.5,189.5,7.2],[189.5,191,6.2],[193.7,212,H],[212,215,TALL],[216.4,219.2,TALL,0,1.2],[220.3,221.5,TALL],[224.5,226.75,7.2,.8],[226.75,229,8,-.8],[232.1,234.4,END_Y],[235.6,238.2,END_Y,0,1],[239.4,241,END_Y],[242.4,262,END_Y],[263.6,281,END_Y]];
L.p[L.p.length-1].b=161.5;
for(const[a,b,top,slant,wave]of ROOFS)L.p.push({a,b,top,slant,wave,t:'g'});   // the last one must stay last
// each roof is a row of houses drawn by city-world like the ones behind
L.roofs=ROOFS.flatMap(([a,b,top,s=0],r)=>{const n=Math.ceil((b-a)/4.2),w=(b-a)/n;return Array.from({length:n},(_,k)=>[a+w*(k+.5),w,r*3+k+1,Math.min(top,top+s)])});
L.p.push({a:367,b:376,top:4,t:'g'});   // desert landing, must stay last
L.end=376;L.door=370;L.reach=2.5;L.doorY=4;
L.checks.push({x:166.2,y:H+.8},{x:194,y:H},{x:213.4,y:TALL},{x:233.4,y:END_Y},{x:263.8,y:END_Y});
L.boxes.push({x:204,y:TOPR});
let V=null,vy=0,falling=false,told=0,was=false,fell=0,tip=-1,cur=-1,win=0,sat=0,plank=null,hit=9,planks=[],power=13.6,cv=0,slip=0,ffell=0,hitAt=-1e9;
const M=(c,w,h,d,x,y,z=0)=>{const m=new THREE.Mesh(box(w,h,d),new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);world.add(m);return m};
// Mangalore tiles: rows of curved terracotta
const tiles=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#8f3520';g.fillRect(0,0,128,128);
  for(let r=0;r<4;r++)for(let k=0;k<8;k++){const x=k*16,y=r*32;g.fillStyle=['#c4532f','#b8482a','#cf6038','#ad4327'][(r*3+k)%4];g.fillRect(x+1,y,14,27);g.beginPath();g.arc(x+8,y+26,7,0,Math.PI);g.fill();
    g.fillStyle='#e07a4c';g.fillRect(x+6,y,3,28)}return c})();
const tin=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');for(let x=0;x<64;x+=8){g.fillStyle='#7f909a';g.fillRect(x,0,8,64);g.fillStyle='#aebdc4';g.fillRect(x+2,0,3,64)}g.fillStyle='#9a5b34';g.fillRect(8,40,12,18);return c})();
function tiled(w,h,d,x,y,z,map=tiles){const t=new THREE.CanvasTexture(map);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/1.4,Math.max(d,h)/1.4);
  const m=new THREE.Mesh(box(w,h,d),new THREE.MeshLambertMaterial({map:t}));m.position.set(x,y,z);world.add(m);return m}
function block([a,b,top,s=0,wave],i){
  if(wave){const sh=new THREE.Shape(),col=['#e8b04b','#3f8f8a','#c9604a'][i%3],at=k=>[a+(b-a)*k/24,top+wave*Math.sin(Math.PI*k/24)**2];
    sh.moveTo(a,top-.1);sh.lineTo(b,top-.1);for(let k=24;k>=0;k--)sh.lineTo(...at(k));
    const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:2.4,bevelEnabled:false}),new THREE.MeshLambertMaterial({color:col}));m.position.z=-1.3;world.add(m);
    for(let k=1;k<24;k++){const[x,y]=at(k);M('#f3e6cc',(b-a)/24+.04,.07,.08,x,y-.03,1.13)}
    M('#f3e6cc',b-a+.2,.18,2.6,(a+b)/2,top-.09,-.1);M('#d8b13a',.08,.8,.08,(a+b)/2,top+wave+.35,-1);M('#d8b13a',.24,.24,.24,(a+b)/2,top+wave+.8,-1);return}const low=Math.min(top,top+s),len=Math.hypot(b-a,s),ang=Math.atan2(s,b-a),x=(a+b)/2,y=top+s/2;
  if(s){const sh=new THREE.Shape();sh.moveTo(a,low-.1);sh.lineTo(b,low-.1);sh.lineTo(b,top+s);sh.lineTo(a,top);sh.lineTo(a,low-.1);
    const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:2.6,bevelEnabled:false}),new THREE.MeshLambertMaterial({color:'#e8c48a'}));m.position.z=-1.5;world.add(m);
    const sheet=a>170&&a<190?tin:tiles;tiled(len+.12,.14,3,x,y-.06,-.15,sheet).rotation.z=ang;tiled(len+.1,.55,.1,x,y-.32,1.38,sheet).rotation.set(-.45,0,ang)}
  else{M('#a8605a',b-a,.3,.14,x,top+.15,-1.5);
    if(i%2){M('#2f3338',.8,.9,.8,a+.8,top+.75,-1.1);M('#565d66',.9,.1,.9,a+.8,top+1.25,-1.1)}
    // flower boxes along the front edge
    for(let fx=a+.5;fx<b-.3;fx+=1.3){M('#8a4b30',.7,.16,.18,fx,top-.22,1.24);for(let k=0;k<4;k++){M('#4f8a38',.17,.14,.14,fx-.25+k*.17,top-.1,1.27);M(['#d9483b','#e86aa6','#f2b830'][(k+i)%3],.09,.09,.08,fx-.25+k*.17,top-.04,1.33)}}}}
function below(){const col=['#c9775a','#e3c9a0','#8fa9b8','#9db08a','#d8a05a','#a8605a','#d9d2c4'];
  [[-4,3.4,2.9],[-.1,4.4,2.1],[4.2,4.2,2.4],[8.5,4.4,1.5],[13,4.6,1]].forEach(([z,d,h],row)=>{
    for(let x=161.6,k=row;x<286;x+=3,k++){const t=h+(k*7%3)*.22,i=(k*3+row)%7;M(col[i],3.02,t,d,x+1.5,t/2,z);
      if(k%3===0)tiled(3.02,.12,d,x+1.5,t+.05,z);else{M('#bcb4a4',3.02,.08,d,x+1.5,t+.03,z);if(k%3===1)M('#2f3338',.6,.5,.6,x+.9,t+.32,z)}
      for(const dx of[.8,2.1])M('#294257',.55,.6,.04,x+dx,t-.6,z+d/2+.01)}})}
const slab=(a,b,top)=>({a,b,top,off:0,d:0,dy:0,t:'k',solid:true,m:new THREE.Group()});
const oldBuild=build;build=function(n){oldBuild(n);V=null;vy=fell=0;tip=1;falling=was=false;if(n!==2)return;
  const bb=new THREE.Box3();world.updateMatrixWorld(true);
  world.children.forEach(o=>{bb.setFromObject(o);if(o.position.x>286||(bb.max.x>292&&bb.max.x-bb.min.x<30))o.visible=false});ROOFS.forEach(block);ROOFS.forEach((r,i)=>r[4]||crown(r,i));ROOFS.forEach(trim);ROOFS.forEach(tower);below();desert();win=sat=0;tip=cur=-1;
  plats.push(slab(BA-.2,BB+.2,TOPR),...[[195.6,196.4,H+1.4],[196.4,197.4,H+2.8],[197.4,197.75,H+1.4]].map(q=>({...slab(...q),t:'g'})));
  M('#c9775a',.35,1.4,1.2,197.57,H+.7,-.1);M('#d9d2c4',.4,.1,1.3,197.57,H+1.36,-.1);
  plank=slab(197.8,201,PIV+.32);plank.slant=-.64;plank.t='g';plank.see=true;cv=0;plats.push(plank);
  // the house behind: a balcony you can stand on, and its tiled roof where the box waits
  const c=(BA+BB)/2,w=BB-BA;
  M('#e3c9a0',w+1.2,TOPR-H,1.4,c,(TOPR+H)/2,-1.95);
  M('#6b4326',1.2,1.55,.08,c-.5,BAL+.78,-1.22);M('#9fd0e8',.8,.6,.04,c-.5,BAL+1.05,-1.17);
  for(const x of[c-1.7,c+1.2]){M('#f3e6cc',.9,.95,.06,x,BAL+.9,-1.23);M('#294257',.74,.8,.06,x,BAL+.9,-1.2)}
  M('#d9d2c4',w,.18,2,c,BAL-.09,-.25);
  for(const x of[c-1.7,c+1.2]){for(const d of[-.6,.6])M('#3f6b4f',.26,.95,.07,x+d,BAL+.9,-1.18);M('#8a4b30',1,.16,.2,x,BAL+.36,-1.1);for(let k=0;k<6;k++){M('#4f8a38',.16,.16,.14,x-.4+k*.16,BAL+.5,-1.08);M(['#d9483b','#e86aa6','#f2b830'][k%3],.09,.09,.08,x-.4+k*.16,BAL+.6,-1.02)}}
  for(let x=BA+.4;x<BB;x+=.8){M('#a9512f',.3,.2,.22,x,BAL+.1,.55);M('#4f8a38',.34,.18,.24,x,BAL+.27,.55);M(['#d9483b','#e86aa6'][Math.round(x)%2],.12,.12,.1,x,BAL+.4,.6)}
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
  };
// a box keeps a visible gap from any wall that stands higher than it
const clear=b=>{if(b.by>=0)return;for(const q of plats)if(q.t==='g'&&!q.see&&Math.min(q.top,q.top+(q.slant||0))>b.y+.4&&b.x>q.a-.58&&b.x<q.b+.58)b.x=b.x<(q.a+q.b)/2?q.a-.58:q.b+.58};
const R0=280.6,R1=370,HAND=1.35,SAND=4,rope=x=>END_Y+HAND+(SAND+.25-END_Y)*(x-R0)/(R1-R0);
const onRope=p=>p.x>=R0&&p.x<R1&&Math.abs(p.y+HAND-rope(p.x))<.5;
// extra character on every house: domes, temple towers, water tanks and arches, all set behind the path
function crown([a,b,top,s=0],i){const x=(a+b)/2,y=Math.min(top,top+s),z=-2,S=(g,c,px,py)=>{const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:c}));m.position.set(px,py,z);world.add(m)},
  col=['#e8b04b','#3f8f8a','#c9604a','#e9e2d0'][i%4],cyl=(r,q,h,c,py,px=x,n=16)=>S(new THREE.CylinderGeometry(r,q,h,n),c,px,py),dome=(r,py,px=x)=>{S(new THREE.SphereGeometry(r,20,10,0,7,0,Math.PI/2),col,px,py);cyl(.03,.03,.4,'#d8b13a',py+r+.15,px)};
  M('#d9c3a0',b-a-.2,1.3,.5,x,y+.45,z-.1);for(let px=a+.5;px<b-.3;px+=.9){M('#3d5366',.38,.55,.04,px,y+.55,z+.17);cyl(.19,.19,.05,'#f3e6cc',y+.83,px)}
  if(i%4===0){cyl(.75,.75,.5,'#f3e6cc',y+1.35);dome(.72,y+1.6)}
  else if(i%4===1)for(let k=0;k<4;k++)cyl(.55-k*.11,.75-k*.12,.4,k%2?col:'#e9d3ab',y+1.3+k*.4,x,4);
  else if(i%4===2){cyl(.55,.55,.8,'#3a3f45',y+1.8);cyl(.1,.6,.3,'#565d66',y+2.35);for(const d of[-.4,.4])cyl(.05,.05,.5,'#6b4326',y+1.2,x+d)}
  else for(const d of[-.7,0,.7]){cyl(.22,.22,.45,'#f3e6cc',y+1.3,x+d);dome(d?.24:.36,y+1.52,x+d)}}
// carved cornices, pillars, arched niches and brass pots on every house you jump across
function trim([a,b,top,s=0,wave],i){const w=b-a,x=(a+b)/2,y=Math.min(top,top+s),stone=['#f3e6cc','#e9d3ab','#f1ece0'][i%3],accent=['#8f3d2b','#2f6b62','#7a4a32','#35507a'][i%4],
  S=(g,c,px,py,pz)=>{const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:c}));m.position.set(px,py,pz);world.add(m);return m};
  M(stone,w+.06,.14,.14,x,y-.5,1.27);M(accent,w,.16,.08,x,y-.66,1.25);M(stone,w+.02,.07,.11,x,y-.79,1.26);
  for(let px=a+.14;px<b-.08;px+=.24)M(stone,.1,.12,.1,px,y-.39,1.28);
  for(let px=a+.3;px<b-.2;px+=.45)M('#e0b84a',.09,.09,.04,px,y-.66,1.31).rotation.z=.785;
  for(const px of[a+.12,b-.12]){M(stone,.18,2.1,.12,px,y-1.9,1.27);M(accent,.3,.14,.18,px,y-.9,1.28);M(accent,.3,.18,.18,px,y-3,1.28)}
  for(let px=a+.65;px<b-.45;px+=.8){S(new THREE.CircleGeometry(.23,16,0,Math.PI),accent,px,y-1.12,1.27);M('#2b4054',.46,.42,.03,px,y-1.33,1.27);
    S(new THREE.TorusGeometry(.25,.035,6,16,Math.PI),stone,px,y-1.12,1.29);M(stone,.04,.62,.03,px,y-1.23,1.3);M(stone,.58,.07,.14,px,y-1.57,1.29)}
  if(wave){S(new THREE.TorusGeometry(.3,.06,8,24),'#d8b13a',x,top+wave*.42,1.13);S(new THREE.CircleGeometry(.27,24),'#2b4054',x,top+wave*.42,1.12);
    for(let k=0;k<4;k++)M('#d8b13a',.55,.025,.02,x,top+wave*.42,1.14).rotation.z=k*.785;
    for(const d of[-.3,-.16,.16,.3])S(new THREE.SphereGeometry(.07,8,6),'#d8b13a',x+d*w,top+wave*Math.sin(Math.PI*(d+.5))**2*.45,1.15)}
  else if(!s)for(const px of[a+.15,b-.15]){S(new THREE.SphereGeometry(.13,12,8),'#c8922e',px,top+.13,-1.2);S(new THREE.ConeGeometry(.07,.25,10),'#e0b84a',px,top+.36,-1.2)}}
// tall upper storeys behind the path, so each house reads as a big building. Scenery only
function tower([a,b,top],r){const n=Math.max(1,Math.round((b-a)/4.5)),w=(b-a)/n;
  for(let k=0;k<n;k++){const x=a+w*(k+.5),i=r+k,h=top+4.5+(i*7%4)*1.6,c=['#d9a58a','#e3c9a0','#9db0bd','#b9a3b8','#a9bd9a'][i%5],tw=Math.max(1.4,w-.35),z=-3.2;
    if(x>198&&x<209)continue;
    M(c,tw,h,2,x,h/2,z);M('#f3e6cc',tw+.25,.22,2.25,x,h,z);M('#8f3d2b',tw+.1,.3,2.1,x,h+.25,z);
    for(let y=top+.9;y<h-.7;y+=1.35){M('#f3e6cc',tw+.1,.09,.08,x,y-.6,z+1.03);
      for(let dx=-tw/2+.45;dx<tw/2-.3;dx+=.75){M('#f3e6cc',.48,.82,.04,x+dx,y,z+1.01);M('#2b4054',.36,.7,.05,x+dx,y,z+1.02);M('#f3e6cc',.04,.7,.06,x+dx,y,z+1.03)}}
    if(i%3===0){const m=new THREE.Mesh(new THREE.SphereGeometry(Math.min(1,tw*.35),20,10,0,7,0,Math.PI/2),new THREE.MeshLambertMaterial({color:'#e8b04b'}));m.position.set(x,h+.35,z);world.add(m)}
    else if(i%3===1){M('#3a3f45',.9,.9,.9,x,h+1,z);M('#565d66',1.05,.12,1.05,x,h+1.5,z)}}}
// map 4's own sand, colour, ripples and daylight
let sky=null,lit=null;
function desert(){const cv2=document.createElement('canvas');cv2.width=cv2.height=256;{const g=cv2.getContext('2d'),n=256;g.fillStyle='#f1ece0';g.fillRect(0,0,n,n);
    for(let row=0;row<16;row++){g.strokeStyle=row%2?'rgba(120,80,30,.14)':'rgba(255,255,255,.55)';g.lineWidth=2.5;g.beginPath();for(let x=0;x<=n;x+=4)g.lineTo(x,row*16+Math.sin(x/n*6.283*2+row%4)*4+Math.sin(x/n*6.283*5)*1.5);g.stroke()}
    for(let i=0;i<2400;i++){g.fillStyle=i%3?'rgba(110,75,35,.2)':'rgba(255,255,255,.6)';g.fillRect(hash(i+2)*n,hash(i+901)*n,1.6,1.6)}}
  const t=new THREE.CanvasTexture(cv2);t.wrapS=t.wrapT=THREE.RepeatWrapping;
  const m=new THREE.MeshLambertMaterial({map:t,vertexColors:true}),base=new THREE.Color('#d9a558'),X0=300,W=170,Z0=-120,D=150;
  const geo=new THREE.PlaneGeometry(W,D,170,75);geo.rotateX(-Math.PI/2);geo.translate(X0+W/2,0,Z0+D/2);const p=geo.attributes.position,uv=geo.attributes.uv,col=[];
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),back=Math.max(0,-z-7);
    p.setY(i,SAND-Math.max(0,304-x)*.9+Math.min(1,back/8)*(Math.sin(x*.19+z*.07)*.9+Math.sin(x*.07-z*.13)*1.4+1.2));uv.setXY(i,x/5,z/5);
    const k=.96+Math.sin(x*2.3+z)*Math.sin(z*1.9)*.05+(z>-2.2&&z<2.2?.06:0);col.push(base.r*k,base.g*k,base.b*k)}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();world.add(new THREE.Mesh(geo,m));
  M('#a9773f',W,SAND+.5,.2,X0+4+W/2,(SAND-.5)/2,Z0+D-.2);
  const lump=(geo,c,x,y,z,sx,sy,sz)=>{const o=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:c}));o.position.set(x,y,z);o.scale.set(sx,sy,sz);world.add(o)},ball=new THREE.SphereGeometry(1,28,14,0,7,0,1.571),rock=new THREE.DodecahedronGeometry(1);
  for(const[x,z,sx,sy]of[[328,-24,13,4.5],[352,-32,17,7],[377,-23,11,4],[400,-33,15,6.5],[425,-25,13,5],[452,-34,18,7]])lump(ball,'#e6b05c',x,SAND-.4,z,sx,sy,sx*.45);
  for(let x=308,i=0;x<440;x+=2.9,i++){const s=.12+(i*7%5)*.05;lump(rock,'#c99a62',x,SAND+s*.4,-2.8-(i*5%7),s,s*.7,s*.85);if(i%3===0)lump(rock,'#c99a62',x+1,SAND+.04,3+(i%4)*.6,s*.55,s*.35,s*.5)}
  const c=document.createElement('canvas');c.width=4;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'#3d8fd6');gr.addColorStop(1,'#f6dfb4');g.fillStyle=gr;g.fillRect(0,0,4,256);
  sky=new THREE.Mesh(new THREE.SphereGeometry(185,32,24),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.BackSide,fog:false,depthWrite:false,depthTest:false,transparent:false}));sky.renderOrder=-9;sky.visible=false;world.add(sky);lit=null;
  // map 4's own animals, roaming behind the landing
  const Z=window.TwinTrekDesertAnimals;Z.clear();
  for(const[type,x0,x1,z,o]of[['camel',352,366,-6,{speed:.7,rest:2}],['camel',378,390,-4.8,{rest:3,scale:.85,graze:true}],['camel',330,342,-6.5,{speed:.6}],
    ['tortoise',362,366,-3],['snake',372,376,-3.2],['scorpion',356,360,-2.8]])Z.add(type,world,Object.assign({x0,x1,z,y:SAND,rest:1.5},o));
  // posts and rope
  M('#6b4326',.16,2,.16,R0-.3,END_Y+1,-.7);M('#6b4326',.16,2.4,.16,R1+.3,SAND+1.2,-.7);
  M('#c9a26b',Math.hypot(R1-R0,rope(R0)-rope(R1)),.06,.06,(R0+R1)/2,(rope(R0)+rope(R1))/2,0).rotation.z=Math.atan2(rope(R1)-rope(R0),R1-R0)}
const ropeDraw=gl.render;gl.render=(sc,cam)=>{if(sc===scene&&level===2&&V&&sky){const far=cam.position.x>302;sky.visible=far;sky.position.copy(cam.position);
    if(!lit)lit={c:sun.color.clone(),i:sun.intensity};sun.color.set(far?'#fff0c8':lit.c);sun.intensity=far?.88:lit.i}
  if(sc===scene&&level===2&&V)kids.forEach((k,i)=>{if(onRope(i===me?P:F))for(const a of k.limbs.slice(2)){a.rotation.set(-3,0,0);a.joint.rotation.x=0}});ropeDraw(sc,cam)};
const onDeck=(p,x)=>Math.abs(p.x-x)<.55&&p.y>H-.1&&p.y<H+1.05;
const boost=()=>{P.vy=power;P.on=null;P.coy=P.buf=0;win=sat=0;sfx('box')};
// both go together: the rider's jump must be within about 0.2s of the friend landing. Height only, the player steers. Solo gets longer to swap
const lift=top=>Math.min(13.6,Math.max(9,9+(top-H-1.65)*4.5));
function stomp(v){const now=performance.now();if(now-hitAt<900){if(win>0)power=Math.max(power,v);return}hitAt=now;
  power=v;hit=0;tip=1;window.cityPlay?.('plank',.5);if(sat>0&&!P.on)boost();else win=solo?1.4:.5}
const oldPulled=window.leverPulled;window.leverPulled=m=>{if(!m.stomp)return oldPulled(m);if(m.level===level)stomp(m.v)};
const moveDesert=moveWorld;moveWorld=function(dt,t){moveDesert(dt,t);if(level===2&&V)window.TwinTrekDesertAnimals.update(performance.now()/1000,P.x)};
const oldStep=step;step=function(dt,t){
  if(level!==2||!V)return oldStep(dt,t);
  const c=crates[0],dir=keys.r-keys.l;let moved=false;
  if(playing&&freeze<=0&&c.by<0){
    // walking into the box pushes it; off the roof edge it drops
    if(!falling&&dir&&P.on&&Math.abs(P.y-c.y)<.3&&(c.x-P.x)*dir>0&&Math.abs(c.x-P.x)<.8){
      c.x+=dir*1.1*dt;if(c.y<H+1)c.x=Math.max(194.1,Math.min(211.42,c.x));P.pushing=moved=true;
      if(c.y>H+1&&(c.x<BA-.35||c.x>BB+.35))falling=true}
    if(falling){vy-=22*dt;c.y+=vy*dt;moved=true;if(c.y<=H){c.y=H;vy=0;falling=false;sfx('box')}}
  }else{vy=0;falling=false}
  clear(c);const now=performance.now();
  if((moved&&now-told>50)||(was&&!moved)){told=now;send({t:'box',level,i:0,x:c.x,y:c.y,by:c.by})}was=moved;
  // after the stomp, the rider must press jump in time, then steer forward onto the roof
  sat=P.on&&onDeck(P,SEAT)?.4:Math.max(0,sat-dt);
  if(win>0){win-=dt;if(P.buf>0&&onDeck(P,SEAT))boost()}
  const d=deaths;oldStep(dt,t);if(!playing||freeze>0||deaths!==d){fell=0;return}
  if(P.x>161.5&&(P.y<FALL||(solo&&F.x>161.5&&F.y<FALL)))return die();
  // jumping down on the low end throws whoever stands on the other end
  if(!P.on)fell=Math.max(fell,P.y);
  else{if(fell>H+1.3&&onDeck(P,STOMP)){const v=lift(fell);send({t:'pull',level,stomp:1,v});stomp(v);if(solo&&onDeck(F,SEAT))wantSwap=1}fell=0}
  // the rider's phone launches off the friend it can see land; the message is only the back-up
  if(!solo){if(F.y>H+1.05)ffell=Math.max(ffell,F.y);else if(onDeck(F,STOMP)&&!F.air){if(ffell>H+1.3)stomp(lift(ffell));ffell=0}else if(F.y<H+.05)ffell=0}
  if(win<=0&&!onDeck(P,STOMP)&&!onDeck(F,STOMP))tip=-1;
  // weighted plank: it swings, knocks its end and settles
  const h=Math.min(dt,.03);cv+=((tip-cur)*70-cv*7)*h;cur+=cv*h;if(Math.abs(cur)>1){cur=Math.sign(cur);cv*=-.3}hit+=dt;const bend=.38*Math.exp(-hit*2.2)*Math.cos(hit*12)+(onDeck(P,SEAT)||onDeck(F,SEAT)?.05:0);
  for(const q of planks){const u=q.position.x/1.6;q.position.y=-bend*u*u}
  plank.top=PIV-cur*.32-bend*.6;plank.slant=cur*.64||.001;V.rotation.z=Math.atan(cur*.2);
  // tiles are slippery: the slide builds up unless you keep stepping uphill
  const q=P.on,lean=!q||q.see?0:q.wave?Math.sin(2*Math.PI*(P.x-q.a)/(q.b-q.a)):q.slant||0;
  if(Math.abs(lean)>.25){const up=Math.sign(lean);slip=dir===up?0:Math.min(2.6,slip+3.2*dt);P.x-=up*slip*dt}else slip=0;
  for(const b of crates)clear(b);
  // zip line down to the desert (solo: a friend left hanging keeps sliding too)
  for(const p of solo?[P,F]:[P])if(onRope(p)){p.x=Math.min(R1,p.x+9*h);p.y=rope(p.x)-HAND;p.vy=p.vx=0;p.on=null;if(p===F)F.tx=F.x,F.ty=F.y}
};
})();

// ---------- city ambience: a low traffic hum with horns, bells and birds, as soft as map 4's wind ----------
(()=>{
let hum=null,next=0;
// real-world sounds built sample by sample here: no recordings, nothing to credit
const SR=22050,TAU=Math.PI*2,rand=()=>Math.random()*2-1;
const make=(sec,f)=>{const a=new Float32Array(SR*sec|0);for(let i=0;i<a.length;i++)a[i]=f(i/SR,i);let m=0;for(const v of a)m=Math.max(m,Math.abs(v));for(let i=0;i<a.length;i++)a[i]/=m||1;return a};
const low=k=>{let y=0;return x=>y+=k*(x-y)},gate=(t,a,d)=>Math.max(0,Math.min(1,(t-a)/.012,(a+d-t)/.07));
const SYNTH={
  // two-note electric car horn, heard from down the street with one echo off the walls
  horn(){const lp=low(.3),dry=make(1.3,t=>{const g=gate(t,0,.22)+gate(t,.34,.5);let v=0;for(const f of[392,494])for(let n=1;n<9;n++)v+=Math.sin(TAU*f*n*t+n*.7+Math.sin(TAU*6*t)*.15*n)/n;return lp(Math.tanh(v*1.6))*g});
    return make(1.3,(t,i)=>dry[i]+(dry[i-SR*.11|0]||0)*.25)},
  // a scooter going past: each engine firing knocks a pipe, pitch falls as it leaves
  scooter(){let ph=0,age=1;const lp=low(.25),n=low(.5);return make(4,t=>{const rate=t<2?46:46-Math.min(14,(t-2)*22);ph+=rate/SR;age+=1/SR;if(ph>1){ph-=1;age=Math.random()*.0015}
    return lp(Math.exp(-age*160)*(Math.sin(TAU*150*age)+.6*Math.sin(TAU*390*age))+n(rand())*Math.exp(-age*90)*.9)*Math.exp(-((t-2)**2)/1.1)})},
  // bicycle bell: a struck steel dome, rung twice
  bell(){return make(1.4,t=>{let v=0;for(const at of[0,.17]){const d=t-at;if(d<0)continue;[[2093,1],[2137,.8],[3160,.5],[4480,.35],[6020,.2]].forEach(([f,g],k)=>v+=g*Math.sin(TAU*f*d)*Math.exp(-d*(5+k*2))*(1-Math.exp(-d*900)))}return v})},
  // sparrows: quick falling and rising chirps at uneven gaps
  birds(){const at=[];let x=.02;while(x<1.8){at.push([x,.035+Math.random()*.05,2800+Math.random()*1600,rand()]);x+=.07+Math.random()*.28}let ph=0;
    return make(2,t=>{for(const[a,d,f,s]of at){const u=(t-a)/d;if(u>0&&u<1){ph+=TAU*(f+s*1500*u+350*Math.sin(u*19))/SR;return Math.sin(ph)*Math.sin(Math.PI*u)**2}}return 0})},
  // a house crow: three harsh, breathy caws
  crow(){let ph=0;const a=low(.55),b=low(.12);return make(1.5,t=>{const k=Math.floor(t/.45),u=(t-k*.45)/.3;if(k>2||u>1)return 0;ph+=TAU*(560-170*u+rand()*55)/SR;
    const v=Math.tanh(3*(Math.sin(ph)+.7*Math.sin(2*ph)+.5*Math.sin(3*ph)))+rand()*.8,m=a(v);return(m-b(m))*Math.sin(Math.PI*u)**.6})},
  // temple bell: uneven partials that beat against each other and ring on
  temple(){return make(4.5,t=>{let v=t<.02?rand()*(1-t/.02):0;[[262,.6,.7],[524,1,1],[627,.6,1.3],[786,.4,1.6],[1048,.5,2],[1405,.3,2.8],[1980,.2,4]].forEach(([f,g,k])=>v+=g*(Math.sin(TAU*f*t)+Math.sin(TAU*(f+1.3)*t))*Math.exp(-t*k));return v*(1-Math.exp(-t*600))})},
  // a lorry rolling by: tyre roar that swells and dies, with an engine under it
  lorry(){const a=low(.06),b=low(.02);return make(4.5,t=>{const e=Math.exp(-((t-2.2)**2)/1.3);return(a(rand())*2+b(rand())*4+.25*Math.tanh(4*Math.sin(TAU*(58-t*2)*t)))*e})},
  // the seesaw: a heavy board slapping down, then the pivot creaking
  plank(){let ph=0;const lp=low(.2);return make(.8,t=>{const hit=(Math.sin(TAU*92*t)+.6*Math.sin(TAU*213*t)+.35*Math.sin(TAU*371*t))*Math.exp(-t*17)+lp(rand())*3*Math.exp(-t*55);
    const u=(t-.14)/.5;if(u>0&&u<1){ph+=(55+40*Math.sin(u*5)+rand()*20)/SR;return hit+(ph%1<.07?rand()+1:0)*.3*Math.sin(Math.PI*u)}return hit})}};
const made={};
function play(name,vol,pan=0){if(!ac||ac.state!=='running'||!window.TwinTrekSound())return;
  if(!made[name]){const d=SYNTH[name](),q=ac.createBuffer(1,d.length,SR);q.getChannelData(0).set(d);made[name]=q}
  const n=ac.createBufferSource(),g=ac.createGain();n.buffer=made[name];g.gain.value=vol;n.connect(g);
  if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p).connect(ac.destination)}else g.connect(ac.destination);n.start()}
window.cityPlay=play;
const SOUNDS=[['horn',.07],['scooter',.14],['bell',.07],['birds',.08],['crow',.1],['temple',.08],['lorry',.16]];
setInterval(()=>{const on=playing&&level===2&&window.TwinTrekSound();if(!ac||(!hum&&!on))return;
  if(!hum){const b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=(v+.02*(Math.random()*2-1))/1.02;d[i]=v*3.5}
    const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=b;n.loop=true;f.type='lowpass';f.frequency.value=320;g.gain.value=0;n.connect(f).connect(g).connect(ac.destination);n.start();hum=g}
  // the city fades away along the zip line
  const near=on?Math.max(0,Math.min(1,(360-P.x)/70)):0,now=ac.currentTime;
  hum.gain.setTargetAtTime(near*(.09+Math.sin(now*.31)*.025),now,.6);
  if(near>.3&&now>next){const[n,v]=SOUNDS[Math.random()*SOUNDS.length|0];play(n,v*near,Math.random()*1.4-.7);next=now+2.5+Math.random()*3.5}},300);
})();
