// Map 6: Hampi, the Stone Kingdom. Carved bazaar street, temple towers, boulder hills and street people.
(()=>{
const L=course('Hampi Bazaar','hampi',k=>{k.ground(82,0);for(const g of[1.2,1.3,1.3]){k.gap(g);k.stone(2.2,0)}k.gap(1.2);k.ground(56,0)});
L.noDoor=true;L.door=137.6;L.reach=1.2;L.checks=[{x:-3,y:0},{x:44,y:0},{x:73,y:0},{x:89,y:0},{x:100,y:0}];window.TwinTrekLevels.push(L);
THEMES.hampi=Object.assign({},THEMES.day,{top:'#3f7fc4',low:'#ffd9a0',fog:'#eecfa6',sun:'#ffdfae',power:.85,hemi:.62,under:'#7a5636',water:'#4f8f86',deep:'#5a3f2a'});
const mine=()=>LEVELS[level]===L,R=n=>{const q=Math.sin(n*91.7)*43758.5;return q-Math.floor(q)};
const tex=(w,h,draw,rx,ry)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(rx){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry||1)}t.anisotropy=4;return t};
const grain=(g,w,h,n=2500)=>{for(let i=0;i<n;i++){g.fillStyle=i%2?'rgba(60,35,15,.2)':'rgba(255,235,200,.18)';g.fillRect(R(i)*w,R(i+.5)*h,2,2)}};
const granite=tex(256,256,(g,w,h)=>{g.fillStyle='#b9926a';g.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let i=-1;i<4;i++){const x=i*80+(r%2)*40,v=R(r*9+i)*24|0;g.fillStyle=`rgb(${175+v},${137+v},${98+v})`;g.fillRect(x+2,r*64+2,76,60)}grain(g,w,h)},1,1);
const paving=tex(256,256,(g,w,h)=>{g.fillStyle='#6a4a30';g.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let i=0;i<4;i++){const v=R(r*5+i)*26|0;g.fillStyle=`rgb(${168+v},${128+v},${90+v})`;g.fillRect(i*64+2,r*64+2,60,60)}grain(g,w,h)},40,3);
// relief frieze: marching elephants, horses, dancers under a row of lotus petals
const frieze=tex(1024,128,(g,w,h)=>{g.fillStyle='#8d6a48';g.fillRect(0,0,w,h);
  const E=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
  for(const[o,c]of[[3,'#4f3420'],[0,'#d2ae82']])for(let i=0;i<8;i++){const x=i*128+o,y=o;
    if(i%3===0){E(x+55,y+68,32,22,c);E(x+88,y+56,17,18,c);g.fillStyle=c;for(const l of[30,46,66,78])g.fillRect(x+l,y+78,9,28);g.fillRect(x+100,y+58,7,40)}
    else if(i%3===1){E(x+56,y+64,28,14,c);E(x+90,y+40,13,9,c);g.strokeStyle=c;g.lineWidth=9;g.beginPath();g.moveTo(x+74,y+60);g.lineTo(x+90,y+40);g.stroke();g.lineWidth=5;for(const l of[36,48,70,82]){g.beginPath();g.moveTo(x+l,y+72);g.lineTo(x+l+(l>60?12:-10),y+104);g.stroke()}}
    else{E(x+62,y+38,10,11,c);g.strokeStyle=c;g.lineWidth=8;g.beginPath();g.moveTo(x+62,y+46);g.lineTo(x+58,y+72);g.lineTo(x+42,y+88);g.lineTo(x+52,y+106);g.moveTo(x+58,y+72);g.lineTo(x+78,y+86);g.lineTo(x+70,y+106);g.moveTo(x+60,y+54);g.lineTo(x+36,y+44);g.moveTo(x+62,y+56);g.lineTo(x+90,y+66);g.stroke()}}
  g.fillStyle='#c79e70';for(let x=0;x<w;x+=32){g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+16,36,x+32,0);g.fill()}g.fillRect(0,112,w,6);grain(g,w,h)},6,1);
const mats={},M=(c,map)=>mats[c+(map?map.uuid:'')]||(mats[c+(map?map.uuid:'')]=new THREE.MeshLambertMaterial({color:c,map:map||null}));
let G,parts;
const add=(geo,m,x,y,z,o={})=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);if(o.r)q.rotation.set(...o.r);if(o.s)q.scale.set(...o.s);(o.p||G).add(q);return q};
const B=(w,h,d,x,y,z,c,o={})=>add(new THREE.BoxGeometry(w,h,d),M(c,o.t),x,y,z,o);
const C=(a,b,h,x,y,z,c,o={})=>add(new THREE.CylinderGeometry(a,b,h,o.n||10),M(c,o.t),x,y,z,o);
const S=(r,x,y,z,c,o={})=>add(new THREE.SphereGeometry(r,10,8),M(c),x,y,z,o);
const T=(r,t,x,y,z,c,o={})=>add(new THREE.TorusGeometry(r,t,6,18),M(c),x,y,z,o);
// join the still meshes by material, so hundreds of carvings cost only a few draws
function bake(grp){grp.updateMatrixWorld(true);const by=new Map();grp.traverse(o=>{if(o.isMesh){(by.get(o.material)||by.set(o.material,[]).get(o.material)).push(o)}});
  const out=new THREE.Group();for(const[m,list]of by){const gs=list.map(o=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);return g}),b=new THREE.BufferGeometry();
    for(const[a,n]of[['position',3],['normal',3],['uv',2]]){const d=new Float32Array(gs.reduce((s,g)=>s+g.attributes[a].array.length,0));let i=0;for(const g of gs){d.set(g.attributes[a].array,i);i+=g.attributes[a].array.length}b.setAttribute(a,new THREE.BufferAttribute(d,n))}
    const q=new THREE.Mesh(b,m);q.receiveShadow=true;out.add(q)}return out}
// a carved temple pillar: stepped base, fluted shaft with bands, lotus capital and curling brackets
function pillar(x,z,h=3.4,c='#c49a70'){B(.7,.22,.7,x,.11,z,c,{t:granite});B(.54,.5,.54,x,.46,z,c,{t:frieze});
  C(.18,.22,h-1.3,x,.7+(h-1.3)/2,z,c,{n:8});for(const y of[.8,1.35,h-.9])T(.22,.05,x,y,z,'#a87c55',{r:[Math.PI/2,0,0]});
  B(.42,.34,.42,x,h*.6,z,c,{t:granite});C(.38,.2,.24,x,h-.5,z,'#d5ad80',{n:12});B(.8,.16,.6,x,h-.3,z,c);
  for(const d of[-1,1]){T(.17,.06,x+d*.42,h-.5,z,'#b48a62');S(.08,x+d*.42,h-.5,z,'#8d6a48')}}
function mantapa(x,z,n){const w=(n-1)*1.9;for(let i=0;i<n;i++){pillar(x+i*1.9,z,3.2);pillar(x+i*1.9,z-1.8,3.2,'#a98260')}
  B(w+1.2,.25,2.8,x+w/2,3.15,z-.9,'#b08862',{t:granite});B(w+1.5,.5,3,x+w/2,3.5,z-.9,'#c9a076',{t:frieze});B(w+1.8,.12,3.3,x+w/2,3.81,z-.9,'#8d6a48');
  for(let i=0;i<=w*1.6;i++){const px=x-.6+i*.65;S(.15,px,4,z+.55,'#c9a076',{s:[1,1.4,1]});C(0,.05,.2,px,4.28,z+.55,'#a87c55')}
  B(w+1.4,.3,3,x+w/2,.0,z-.9,'#9a7656',{t:granite})}
// temple tower (gopuram): carved tiers that shrink upward, rows of niches, barrel roof and golden pots
function gopuram(x,z,w,tiers,open){if(open){for(const d of[-1,1])B((w-4)/2,3.4,2,x+d*(w+4)/4,1.7,z,'#c09874',{t:granite});B(4,.4,2,x,3.2,z,'#c9a076',{t:frieze})}
  else{B(w,3.4,2,x,1.7,z,'#c09874',{t:granite});B(w*.3,2.4,.2,x,1.2,z+1.05,'#2a1a10')}B(w+.4,.3,2.3,x,3.5,z,'#8d6a48');
  let y=3.65,s=w*.94;for(let k=0;k<tiers;k++){const h=1.15-k*.05,col=k%2?'#d8b48a':'#caa078';B(s,h,1.8-k*.12,x,y+h/2,z,col);B(s+.3,.14,2-k*.12,x,y+h,z,'#9a7050');
    const n=Math.max(3,s/.75|0);for(let i=0;i<n;i++){const px=x-s/2+s*(i+.5)/n,fz=z+(1.8-k*.12)/2+.03;B(.3,h*.6,.06,px,y+h*.4,fz,'#5f3f28');S(.1,px,y+h*.52,fz+.05,'#e6c9a0');C(.06,.11,h*.3,px,y+h*.28,fz+.05,'#e6c9a0');S(.17,px,y+h*.78,fz,'#b88a60',{s:[1,.6,.5]})}
    y+=h+.07;s*=.87}
  C(.65,.65,s,x,y+.4,z,'#c99a6a',{r:[0,0,Math.PI/2],n:14});for(let i=0;i<5;i++){const px=x-s*.4+s*.2*i;S(.16,px,y+1.2,z,'#e8b84a');C(0,.08,.35,px,y+1.5,z,'#e8b84a')}
  for(const d of[-1,1])T(.5,.13,x+d*s/2,y+.6,z,'#b88a60')}
// the stone chariot of Vitthala
function chariot(x,z){B(3.6,.5,1.8,x,.95,z,'#b89068',{t:frieze});B(3.2,1.3,1.5,x,1.85,z,'#c49c74',{t:granite});for(const d of[-1.3,-.45,.45,1.3])C(.09,.12,1.3,x+d,1.85,z+.82,'#d8b48a');
  B(3.8,.22,2,x,2.62,z,'#8d6a48');B(2.6,.4,1.4,x,2.92,z,'#c9a076',{t:frieze});C(.5,1,.6,x,3.4,z,'#b48a62',{n:8});S(.5,x,3.75,z,'#c49a70');C(0,.12,.5,x,4.4,z,'#a87c55');
  for(const d of[-1.15,1.15]){const wz=z+1.05;T(.68,.12,x+d,.7,wz,'#a07a55');T(.45,.04,x+d,.7,wz,'#d8b48a');S(.17,x+d,.7,wz,'#d8b48a');for(let i=0;i<6;i++)B(1.25,.07,.07,x+d,.7,wz,'#b89068',{r:[0,0,i*Math.PI/6]})}
  for(const d of[.4,-.4]){S(.42,x-2.45,.65,z+d,'#9a7656',{s:[1.25,1,.8]});S(.28,x-2.95,.95,z+d,'#9a7656');C(.08,.05,.7,x-3.2,.6,z+d,'#9a7656',{r:[0,0,-.4]});for(const l of[-.25,.25])C(.11,.12,.4,x-2.45+l,.2,z+d,'#8a684a')}}
const SKIN=['#b9774c','#a0623c','#c98a5c','#8c5434'];
function person(x,z,o){const g=new THREE.Group(),p={p:g},sk=SKIN[o.i%4];
  if(o.w){C(.18,.38,.95,0,.48,0,o.a,p);T(.34,.03,0,.08,0,o.b,{p:g,r:[Math.PI/2,0,0]});B(.16,.75,.06,.05,1,.17,o.b,{p:g,r:[0,0,-.55]});S(.13,0,1.65,-.14,'#1d120c',p);for(let i=0;i<5;i++)S(.04,-.1+i*.05,1.72,-.18,'#fff',p)}
  else{for(const d of[-.11,.11])C(.11,.07,.62,d,.31,0,o.b,p);T(.19,.035,0,.68,0,'#c9932e',{p:g,r:[Math.PI/2,0,0]});B(.1,.55,.05,-.06,1,.18,o.a,{p:g,r:[0,0,.6]})}
  C(.17,.2,.55,0,.98,0,o.w?o.a:sk,p);S(.19,0,1.5,0,sk,p);C(.06,.06,.1,0,1.31,0,sk,p);
  for(const d of[-.065,.065])S(.022,d,1.53,.175,'#1d120c',p);S(.03,0,1.48,.19,sk,p);
  if(!o.w){S(.2,0,1.63,-.02,o.t,{p:g,s:[1.05,.6,1.05]});T(.17,.055,0,1.6,0,o.t,{p:g,r:[1.4,0,0]});B(.12,.025,.03,0,1.43,.175,'#1d120c',p)}else S(.014,0,1.59,.19,'#c22',p);
  for(const d of[-1,1]){C(.055,.045,.52,d*.24,1,.04,sk,{p:g,r:[o.hold?-.9:0,0,d*(o.hold?.05:.2)]});S(.055,d*.29,o.hold?.9:.74,o.hold?.28:.04,sk,p);T(.055,.014,d*.27,o.hold?.94:.8,o.hold?.2:.04,'#e8b84a',{p:g,r:[Math.PI/2,0,0]})}
  if(o.pot){S(.24,0,1.95,0,'#a8552c',p);C(.1,.14,.14,0,2.2,0,'#a8552c',p)}
  if(o.spear){C(.025,.025,2.2,.34,1.1,.05,'#5a3a20',p);C(0,.08,.3,.34,2.35,.05,'#c8ccd0',p);C(.28,.28,.06,-.33,.95,.14,'#7a2a1a',{p:g,r:[Math.PI/2,0,0]});S(.08,-.33,.95,.18,'#e8b84a',p)}
  if(o.sit){g.scale.set(1,.72,1)}
  const out=bake(g);out.position.set(x,o.y||0,z);return out}
function stall(x,i){const z=-2.9,cl=['#c0392b','#1f7a6a','#d98c1f','#6a2c70'][i%4];for(const d of[-1.15,1.15])C(.06,.07,2.5,x+d,1.25,z+.5,'#6a4526');
  for(let k=0;k<8;k++)B(.34,.07,1.6,x-1.2+k*.34,2.55,z,k%2?cl:'#f3dfb2',{r:[.22,0,0]});for(let k=0;k<8;k++)C(.15,0,.22,x-1.2+k*.34,2.27,z+.8,k%2?cl:'#f3dfb2',{n:4});
  B(2.2,.55,.9,x,.28,z+.3,'#8a5a30');B(2.3,.06,1,x,.57,z+.3,cl);
  for(let b=0;b<3;b++){const bx=x-.7+b*.7;C(.3,.22,.22,bx,.7,z+.4,'#b8863c');const pal=i%4===0?['#ff8a00','#ffc400','#e0224a']:i%4===1?['#b5543a','#9c4a30','#c66a44']:i%4===2?['#d01f1f','#f0b400','#7a4b2a']:['#3f8f3a','#e8d02a','#7a2a6a'];
    for(let k=0;k<9;k++)S(i%4===1?.13:.08,bx+(R(k+b)-.5)*.4,.84+(k%3)*.05,z+.4+(R(k*3+b)-.5)*.3,pal[b])}
  if(i%4===3)for(let k=0;k<6;k++)B(.22,1,.04,x-1+k*.4,1.6,z-.6,['#c0392b','#2a5ca8','#d98c1f','#1f7a4a'][k%4])}
function elephant(x,z){const g=new THREE.Group(),p={p:g},sk='#77706c';S(1,0,1.65,0,sk,{p:g,s:[1.35,1,.85]});for(const[a,b]of[[-.75,.4],[.75,.4],[-.75,-.4],[.75,-.4]]){C(.27,.3,1.2,a,.6,b,sk,p);C(.31,.31,.08,a,.06,b,'#d8ccb0',p)}
  S(.62,1.4,2.15,0,sk,p);for(const d of[-.55,.55]){S(.5,1.15,2.15,d,'#8a827c',{p:g,s:[.55,1,.22]});C(.02,.07,.8,1.95,1.6,d*.4,'#f2e8d0',{p:g,r:[0,0,1.1]})}
  // one smooth tapering trunk, curled at the tip
  const cv=new THREE.CatmullRomCurve3([[1.65,2.3],[2.05,1.9],[2.13,1.25],[2.1,.7],[2.28,.42],[2.55,.55]].map(([a,b])=>new THREE.Vector3(a,b,0))),tr=new THREE.TubeGeometry(cv,40,.32,14),v=tr.attributes.position;
  for(let i=0;i<v.count;i++){const t=Math.floor(i/15)/40,o=cv.getPointAt(t),k=(1-.72*t)*(1+.03*Math.sin(t*95));v.setXYZ(i,o.x+(v.getX(i)-o.x)*k,o.y+(v.getY(i)-o.y)*k,v.getZ(i)*k)}
  tr.computeVertexNormals();add(tr,M(sk),0,0,0,{p:g});S(.09,2.55,.55,0,sk,p);S(.72,.65,1.75,0,sk,p);S(.7,-.6,1.75,0,sk,p);C(.05,.09,1.1,-1.42,1.25,0,sk,{p:g,r:[0,0,-.35]});S(.12,-1.62,.7,0,'#2e2a28',p);
  for(const d of[-.22,.22])S(.05,1.9,2.35,d,'#111',p);
  for(let i=0;i<5;i++){S(.05,1.94-i*.01,2.62-i*.16,0,i%2?'#ffd24a':'#d8304a',p);for(const d of[-.22,.22])S(.035,1.9,2.55-i*.09,d*(1+i*.12),'#fff4dc',p)}
  for(const d of[-.62,.62]){S(.34,1.17,2.1,d,'#c08a84',{p:g,s:[.5,.9,.18]});T(.1,.025,1.25,1.65,d*1.08,'#ffd24a')}
  B(1.7,1.2,1.78,0,1.85,0,'#9a1f2a',p);B(1.76,.12,1.84,0,1.28,0,'#e8b84a',p);for(let i=0;i<9;i++)S(.07,-.8+i*.2,1.18,.92,'#e8b84a',p);B(.2,.7,.5,1.92,2.35,0,'#e8b84a',{p:g,r:[0,0,.35]});
  B(1.2,.15,1.1,0,2.65,0,'#7a4a20',p);for(const a of[-.5,.5])for(const b of[-.45,.45])C(.05,.05,.8,a,3.1,b,'#e8b84a',p);C(0,.9,.55,0,3.75,0,'#b8261c',{p:g,n:8});S(.1,0,4.1,0,'#e8b84a',p);
  const o=bake(g);o.position.set(x,0,z);return o}
function palm(x,z,h){for(let i=0;i<8;i++)C(.13-i*.006,.15-i*.006,h/8,x+i*i*.012,h/8*(i+.5),z,i%2?'#7a5a38':'#8a6a44');
  const tx=x+.75;for(let i=0;i<8;i++){const a=i*.785;for(let k=1;k<4;k++)S(.4,tx+Math.cos(a)*k*.45,h+.2-k*k*.09,z+Math.sin(a)*k*.45,k%2?'#3f7f3a':'#55963f',{s:[1.2,.14,.45],r:[0,-a,-.25*k]})}S(.16,tx,h-.1,z+.2,'#5a7a2a')}
function boulder(x,y,z,r,i){const g=new THREE.DodecahedronGeometry(r,1),a=g.attributes.position;for(let k=0;k<a.count;k++){const s=.8+R(a.getX(k)*7+a.getY(k)*13+a.getZ(k)*3+i)*.34;a.setXYZ(k,a.getX(k)*s,a.getY(k)*s,a.getZ(k)*s)}g.computeVertexNormals();
  add(g,M(['#b57f55','#c28f63','#a06f4c','#cc9a6c'][i%4],granite),x,y,z,{r:[R(i)*3,R(i+1)*3,0],s:[1,.75+R(i+2)*.4,.9]})}
const oldPlatform=platform;platform=function(q,T,w){if(T!==THEMES.hampi)return oldPlatform(q,T,w);
  const m=new THREE.Group(),o=Object.assign({amp:0,vy:0,ph:0},q,{m,base:q.top,off:0,d:0,dy:0,fell:0,solid:true,timer:0});w.add(m);return o};
const oldHorizon=horizon;horizon=function(end,T){if(T!==THEMES.hampi)return oldHorizon(end,T)};
let live=[];
// build something on one side of the street (s=-1 left, 1 right), turned to face the walkers
const side=(s,x,d,fn)=>{const prev=G,g=new THREE.Group();G=g;fn();g.position.set(x,0,s*d);g.rotation.y=s>0?Math.PI:0;prev.add(g);G=prev};
// gold and diamond merchant's counter
function jewels(i){stall(0,i%3===1?0:i%3);const z=-2.5;B(2.1,.12,.5,0,.68,z,'#5a1030');
  for(let k=0;k<5;k++){const x=-.8+k*.4;T(.12,.028,x,.82,z,'#ffd24a');T(.08,.02,x,.98,z-.15,'#ffc21a');add(new THREE.OctahedronGeometry(.09),dia,x,.84,z+.18)}
  for(let k=0;k<7;k++){T(.16,.018,-.9+k*.3,2.0-(k%2)*.12,z-.2,'#ffd24a');add(new THREE.OctahedronGeometry(.06),dia,-.9+k*.3,1.8-(k%2)*.12,z-.18)}
  for(const x of[-1,1])for(let k=0;k<14;k++)S(.07,x*.95+(R(k)-.5)*.3,.76+(k%4)*.05,z+(R(k+3)-.5)*.3,'#ffc21a')
  // carved stone shopfront behind the counter, with a deep red silk backdrop
  const z0=z-.85;B(2.9,.3,.5,0,3.05,z0,'#c9a076',{t:frieze});B(2.5,2.3,.06,0,1.7,z0-.1,'#6a0f28');
  for(const x of[-1.4,1.4]){B(.34,.3,.34,x,.15,z0,'#8d6a48');C(.1,.13,2.5,x,1.55,z0,'#b89068',{n:8});for(const y of[.5,1.5,2.6])T(.14,.035,x,y,z0,'#d2ac80',{r:[1.57,0,0]});B(.46,.18,.4,x,2.85,z0,'#c9a076')}
  for(let k=0;k<5;k++){S(.13,-1+k*.5,3.35,z0,k%2?'#c9a076':'#e8b84a',{s:[1,1.3,1]});T(.26,.035,-1+k*.5,2.75,z0+.1,'#e8b84a',{r:[0,0,3.14]})}
  // pearl ropes hanging from the beam
  for(let k=0;k<9;k++){const x=-1.12+k*.28;for(let n=0;n<5+(k%3)*2;n++)S(.028,x,2.86-n*.09,z0+.28,'#fff6e8');add(new THREE.OctahedronGeometry(.06),dia,x,2.38-(k%3)*.18,z0+.28)}
  // necklaces on velvet stands, with a ruby or emerald drop
  for(const[k,x]of[-.75,0,.75].entries()){S(.25,x,1.5,z0+.08,'#1a1030',{s:[1,1.25,.35]});for(const[r,y]of[[.14,1.6],[.2,1.56]])for(let n=0;n<=12;n++){const q=3.14+n*.262;S(.025,x+Math.cos(q)*r,y+Math.sin(q)*r,z0+.19,'#ffd24a')}S(.05,x,1.34,z0+.2,['#d8102a','#0f9a5a','#d8102a'][k])}
  // open heaps of rubies, emeralds, diamonds and gold coins on brass trays
  for(const[k,x]of[-.9,-.3,.3,.9].entries()){C(.26,.2,.06,x,.73,z+.42,'#b8862c');for(let n=0;n<14;n++){const q=n*2.4,r=.2*Math.sqrt(n/14);add(new THREE.OctahedronGeometry(.045),k===2?dia:M(['#d8102a','#0f9a5a','#fff','#ffc21a'][k]),x+Math.cos(q)*r,.88-r*.4,z+.42+Math.sin(q)*r)}}
  // the jeweller's hand balance
  C(.015,.015,.5,1.28,1,z,'#8a6a2a');B(.5,.025,.025,1.28,1.25,z,'#d6a23a');for(const d of[-.23,.23]){C(.008,.008,.2,1.28+d,1.15,z,'#d6a23a');C(.1,.06,.03,1.28+d,1.04,z,'#e8b84a')}};
// flower, pottery, spice and silk sellers
function market(i){const t=i%4,z=-2.9,z0=z-.9;stall(0,t);
  B(2.9,.25,.4,0,3.05,z0,'#c9a076',{t:frieze});for(const x of[-1.4,1.4]){C(.1,.13,2.9,x,1.45,z0,'#b89068',{n:8});S(.14,x,3.28,z0,'#e8b84a')}
  for(const x of[-1.1,1.1]){C(.008,.008,.4,x,2.25,z+.75,'#6a4526');S(.1,x,2.0,z+.75,'#ffb12a',{s:[1,1.25,1]});C(.08,.08,.04,x,2.13,z+.75,'#b8862c')}
  if(t===0){for(let k=0;k<7;k++){const x=-1.05+k*.35;for(let n=0;n<11;n++)S(.055,x,2.85-n*.1,z0+.25,['#ff8a00','#ffd000','#fff4dc','#e0224a'][k%4])}
    for(const x of[-1.25,1.25]){C(.22,.16,.4,x,.2,z+1,'#8a5a30');for(let n=0;n<12;n++)S(.08,x+Math.cos(n*2.4)*.16,.45+(n%3)*.04,z+1+Math.sin(n*2.4)*.16,n%2?'#e88a9a':'#fff4dc')}}
  else if(t===1){for(const y of[1.25,1.95]){B(2.5,.07,.35,0,y,z0+.15,'#6a4526');for(let k=0;k<6;k++){const x=-1+k*.4,c=k%2?'#a8552c':'#c8923a';S(.14,x,y+.18,z0+.15,c);C(.06,.08,.1,x,y+.33,z0+.15,c);T(.09,.018,x,y+.39,z0+.15,'#f3dfb2',{r:[1.57,0,0]})}}
    for(const x of[-1.3,1.3]){S(.3,x,.3,z+.9,'#b5603a');T(.14,.04,x,.58,z+.9,'#8a3a20',{r:[1.57,0,0]})}}
  else if(t===2){for(const[k,x]of[-1.2,-.4,.4,1.2].entries()){C(.26,.22,.3,x,.16,z+1.05,'#c2a066');C(0,.23,.34,x,.48,z+1.05,['#d01f1f','#f0b400','#c8641e','#5a7a2a'][k])}
    for(let k=0;k<8;k++){const x=-1.05+k*.3;C(.008,.008,.3,x,2.72,z0+.25,'#6a4526');for(let n=0;n<4;n++)S(.05,x,2.52-n*.08,z0+.25,k%2?'#b8261c':'#8a6a2a',{s:[.7,1.4,.7]})}}
  else{for(let k=0;k<6;k++){const x=-1+k*.4,c=['#b8261c','#1f7a6a','#6a2c70','#d98c1f','#2a5ca8','#d94a7a'][k];B(.34,1.5,.05,x,1.95,z0+.1,c);for(const y of[1.28,1.4,2.6])B(.35,.04,.07,x,y,z0+.1,'#ffd24a');
      for(let n=0;n<3;n++)C(.07,.07,.6,x,.66+n*.13,z+.3,c,{r:[1.57,0,0]})}}}
const dia=new THREE.MeshPhongMaterial({color:'#bff4ff',emissive:'#2a6a80',shininess:160,specular:'#fff'});
const nandi=()=>{B(1.8,.5,1,0,.25,0,'#8d6a48',{t:frieze});S(.6,0,.9,0,'#55504c',{s:[1.25,.8,.8]});S(.3,.75,1.4,0,'#55504c');S(.2,-.2,1.35,0,'#55504c');for(const d of[-.18,.18])C(0,.07,.28,.8,1.72,d,'#d8c8a8');T(.27,.05,.65,1.2,0,'#ffc21a',{r:[0,1.57,.6]})};
const lampTower=()=>{C(.18,.34,5,0,2.5,0,'#b89068',{n:8});for(let k=0;k<7;k++){const y=.8+k*.6;T(.5-k*.04,.06,0,y,0,'#8d6a48',{r:[1.57,0,0]});for(let i=0;i<6;i++)S(.07,Math.cos(i)*(.5-k*.04),y+.1,Math.sin(i)*(.5-k*.04),'#ffb12a')}S(.25,0,5.2,0,'#e8b84a')};
function scenery(){G=new THREE.Group();live=[];
  // paved street with carved kerbs, and stepping blocks over the temple pond
  for(const q of L.p){const w=q.b-q.a,c=(q.a+q.b)/2;if(q.t==='g'){B(w,.5,7.4,c,-.25,0,'#d9c2a0',{t:paving});for(const z of[-3.8,3.8])B(w,.5,.3,c,-.1,z,'#d2ac80',{t:frieze})}
    else{B(w,.5,3.4,c,-.25,0,'#c9a076',{t:frieze});C(.4,.5,2,c,-1.4,0,'#8d6a48',{n:8});T(.5,.07,c,.02,0,'#e8b84a',{r:[1.57,0,0]})}}
  for(const[a,b]of[[-130,-6],[143.6,260]]){B(b-a,.5,7.4,(a+b)/2,-.26,0,'#d9c2a0',{t:paving});B(b-a,1,80,(a+b)/2,-.8,0,'#b48a5c')}
  for(const[a,b]of[[-40,76],[87.6,170]])for(const z of[-19,19])B(b-a,1,30,(a+b)/2,-.75,z,'#b48a5c');
  // pushkarani: stone steps going down to the water, little shrines around it
  B(11.8,.2,34,81.8,-1.25,0,'#2f7f86');for(const s of[-1,1])for(let k=0;k<5;k++){B(11.8,.28,1,81.8,-.14-k*.24,s*(8-k),'#c49a70',{t:granite})}
  for(const x of[76.2,87.4])for(let k=0;k<4;k++)B(.4,.24,16,x+(x<80?k*.22:-k*.22),-.2-k*.26,0,'#b89068',{t:granite});
  for(const s of[-1,1]){side(s,81.3,10,()=>mantapa(-2.85,0,4));for(let k=0;k<7;k++)S(.4,77+k*1.4,-1.1,s*(2.6+R(k)*1.2),'#3f8f4a',{s:[1,.08,1]});for(let k=0;k<4;k++)S(.16,78+k*2,-.98,s*(2.8+R(k+4)),'#ff8ab0',{s:[1,.7,1]})}
  // both sides of the street
  for(const s of[-1,1]){
    for(let i=0;i<8;i++)side(s,6+i*4.6+(s>0?2:0),2.2,()=>(i%3===0?jewels(i+(s>0?1:0)):market(i+(s>0?2:0))));
    for(const x of[4,16,28,40,50,60,91,101,123,134])side(s,x,8,()=>mantapa(-2.85,0,4));
    for(let x=-6;x<132;x+=6.3)if(x<74||x>88)side(s,x,4.3,()=>pillar(0,0,3.8));
    for(const x of[14,46,78,106])side(s,x,15,()=>gopuram(0,0,6,5));
    for(const x of[64,97,108])side(s,x,5.5,nandi);
    for(const x of[92,105])side(s,x,4.6,lampTower);
    for(let i=0;i<60;i++){const x=-30+i*3.4,r=1.6+R(i+s*5)*3;boulder(x,r*.5+R(i)*3,s*(23+R(i+9)*10),r,i)}
    for(let i=0;i<18;i++)palm(-8+i*7.4,s*(11+R(i+s)*2),3.6+R(i)*2)}
  // flower strings, saffron flags and arches over the street
  for(let x=2;x<72;x+=7){for(let z=-4;z<=4;z+=.3){const y=6.4-Math.cos(z/4*1.57)*.6;S(.09,x,y,z,(z*3.4|0)%2?'#ff9a00':'#ffd000')}for(let z=-3;z<=3;z+=1.5)C(0,.22,.4,x,5.55+z*z*.05,z,(z|0)%2?'#b8261c':'#1f7a6a',{r:[Math.PI,0,0],n:4})}
  // the great temple at the end of the street
  {const prev=G,g=new THREE.Group();G=g;gopuram(0,0,13,9,true);for(const d of[-5,-3,3,5]){pillar(d,2,5);S(.3,d,5.4,2,'#e8b84a')}for(let i=0;i<5;i++)B(6-i*.4,.16,.5,0,.05,3.4-i*.45,'#d2ac80',{t:frieze});for(let i=-9;i<=9;i++)S(.14,i*.33,3.35+Math.cos(i/6)*.4,1.2,'#ff9a00');
    g.position.set(134,-.1,0);g.rotation.y=-Math.PI/2;prev.add(g);G=prev}
  // brass lamps and mango-leaf torans along the street
  for(let x=5,i=0;x<130;x+=5.5,i++){if(x>73&&x<90)continue;
    for(const z of[-3.35,3.35]){C(.1,.18,.08,x+2,.04,z,'#b8862c');C(.035,.05,.7,x+2,.42,z,'#d6a23a');C(.17,.07,.09,x+2,.8,z,'#e8b84a');S(.07,x+2,.93,z,'#ff9a12',{s:[.7,1.6,.7]})}}
  for(let x=9;x<72;x+=7)for(let z=-3.6;z<=3.6;z+=.3)S(.17,x,5.1-Math.cos(z/3.6*1.57)*.35,z,'#3f8f3a',{s:[.3,1,.55]});
  // peacocks on the kerb and resting cows with bells
  const peacock=()=>{S(.25,0,.62,0,'#1557c0',{s:[1.3,1,.85]});C(.06,.11,.55,.28,.95,0,'#1766d6',{r:[0,0,-.25]});S(.11,.36,1.25,0,'#1766d6');C(0,.04,.14,.5,1.24,0,'#e8b84a',{r:[0,0,-1.57]});
    for(let k=0;k<3;k++)S(.025,.34+k*.04,1.43,0,'#1f9a8a');for(const d of[-.08,.08]){S(.022,.43,1.28,d,'#111');C(.022,.022,.42,0,.22,d,'#8a6a44')}
    for(let k=0;k<11;k++){const a=(k-5)*.27,x=-.3-Math.cos(a)*.05,y=.65+Math.cos(a)*.85,z=Math.sin(a)*.85;C(.018,.018,.85,x,(y+.65)/2,z/2,'#2f7f4a',{r:[a,0,0]});S(.17,x,y,z,'#2f9a5a',{s:[.25,1,.75]});S(.08,x+.06,y,z,'#1557c0',{s:[.3,1,1]})}};
  const cow=()=>{S(.55,0,.5,0,'#f1e9dc',{s:[1.45,.85,.85]});S(.27,.3,.9,0,'#f1e9dc');S(.3,.85,1,0,'#f1e9dc',{s:[1.15,1,.8]});S(.18,1.12,.88,0,'#d9a89a');
    for(const d of[-.2,.2]){C(0,.055,.3,.8,1.35,d,'#c9a45a',{r:[d*2,0,0]});S(.12,.72,1.12,d*1.6,'#e6d8c4',{s:[.6,.4,1]});S(.04,1.08,1.08,d*.9,'#111');S(.16,.6,.13,d*2,'#e6d8c4',{s:[2,.6,.8]})}
    T(.25,.04,.65,.82,0,'#b8261c',{r:[1.1,1.2,0]});S(.08,.88,.58,0,'#ffc21a')};
  for(const s of[-1,1])for(const x of[11,33,57,95,119]){side(s,x+(s>0?6:0),3.35,peacock);side(s,x+17,4.9,cow)}
  world.add(bake(G));
  // happy merchants and shoppers
  const put=(x,z,o,walk)=>{const p=person(0,0,o);p.position.set(x,0,z);p.rotation.y=walk?1.57:z>0?Math.PI:0;world.add(p);live.push({p,x,walk,ph:o.i*1.7,y:0})};
  const C1=['#c0392b','#1f7a6a','#2a5ca8','#7a2a6a','#d98c1f','#d94a7a'];
  for(let i=0;i<24;i++){const s=i%2?1:-1,w=i%3===0;put(5+i*1.55,s*(w?4.4:5.6),{i,w:w?1:0,a:C1[i%6],b:'#f2c14e',t:C1[(i+2)%6],hold:i%2});}
  for(let i=0;i<8;i++)put(10+i*13,(i%2?1:-1)*3.75,{i,w:i%2,a:C1[i%6],b:'#f1e8d8',t:'#e08a12',pot:i%2},2.4)}
const oldBuild=build;build=function(n){oldBuild(n);live=[];if(!mine())return;scenery()};
const oldStep=step;step=function(dt,t){oldStep(dt,t);if(!mine())return;
  for(const a of live){if(a.walk){a.p.position.x=((a.x-t*1.5)%120+120)%120-4;a.p.rotation.y=-1.57;a.p.visible=a.p.position.x<75||a.p.position.x>88}a.p.position.y=Math.abs(Math.sin(t*3+a.ph))*.08}};
window.TwinTrekHampi={granite,frieze,tex,grain,M,bake,person,elephant:()=>{const p=G;G=new THREE.Group();const e=elephant(0,0);G=p;return e},pillar:(g,x,z,h)=>{G=g;pillar(x,z,h)}};
})();
