// Map 1 only: village scenery and tasks. Loaded after game.js.
(()=>{
const L=LEVELS[0];L.theme='village';
const wallAt=53;L.gates=L.gates.filter(g=>g.keys[0]!=='q');   // no ladder gate: the wall is climbed on grass boxes
L.checks[3].x=55.7;
const mine=()=>LEVELS[level].theme==='village',host=()=>solo||!me;
THEMES.village=Object.assign({},THEMES.day,{top:'#5d9fd6',low:'#e8f4fb',fog:'#cfe3ea',grass:'#7cbc2c',water:'#2f8fc4'});
// where things stand (same numbers on both devices)
const TREES=[14,18,22],BASKET=25,SPOTS=[[-.85,3],[-.25,2.75],[.35,3.25],[.9,2.85]],DUCK_HOME=47,DUCKS=[],DOCK=57,BOAT=3.2,SAIL=17-BOAT-.2,END=139,BELLS=[85,89,93],SIZE=[1,2,0],PUMP=106,NEST=121,EGGS=134,SNAKES=[],PADDY=[[31,41],[100,110],[141,151]],ROOST=129.5,POSTS=[END+5,END+10];
const fresh=()=>({shut:false,snk:newSnakes(),bit:0,how:'',pile:[0,0,0,0,0,0],at:[0,0,0,0,0,0],lv:[0,0,0,0,0,0],carry:[-1,-1],roll:[0,0],shakes:0,apples:0,hold:[0,0],fall:[],picked:{},ducks:DUCKS.slice(),row:0,last:-1,lit:[0,0],bell:0,rang:[0,0,0],water:0,full:false,pumper:-1,egg:[0,0],eggs:0,done:false});
let S1=fresh(),saved=fresh(),things=null,boat=null,sent1=0,cine=0,pending=null,timer=0;
const add=(g,c,x,y,z,parent=world,glow)=>{const m=mesh(g,c,x,y,z,parent);if(glow)m.material.emissive.set(glow);return m};
const group=(x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);world.add(g);return g};

// ---------- scenery: one wide meadow, a dirt path, big trees, a lake ----------
const wetMat=(c,k)=>{const m=new THREE.MeshPhongMaterial({color:c,specular:k,shininess:90});m.userData.size=1;return m};
const soft=(base,cols,n,rx,ry)=>canvasTex(256,g=>{g.fillStyle=base;g.fillRect(0,0,256,256);for(let i=0;i<n;i++){g.globalAlpha=.1+hash(i*3.3)*.25;g.fillStyle=cols[i%cols.length];const x=hash(i)*256,y=hash(i+.5)*256;for(const d of[-256,0,256]){g.beginPath();g.ellipse(x+d,y,rx*(.4+hash(i+.2)),ry,0,0,7);g.fill()}}g.globalAlpha=1});
const field=wetMat('#ffffff','#e8f6ff'),road=wetMat('#ffffff','#000000');
field.map=soft('#6f8f7a',['#cfe6ee','#a9ccd6','#56684a','#e8f4f6'],190,30,2.5);field.userData.size=5;
road.map=soft('#c29a6c',['#d8b78a','#a98055','#cfa877','#b48d62'],900,5,3);road.userData.size=3;
const sway=(m,code)=>{m.onBeforeCompile=sh=>{sh.uniforms.uT=wind;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+code)};return m};
const leafy=sway(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:'#0c2206'}),
  'float r=length(position.xz);transformed.y+=sin(uT*1.7+modelMatrix[3][0]+atan(position.z,position.x)*3.)*r*.07+sin(uT*5.+r*6.+position.x*4.)*r*.018;transformed.x+=sin(uT*1.1+modelMatrix[3][0])*r*.05;');
const riceMat=sway(new THREE.MeshLambertMaterial({color:'#ffffff',side:THREE.DoubleSide,emissive:'#14280a'}),
  'transformed.x+=sin(uT*2.+instanceMatrix[3][0]*.8+instanceMatrix[3][2])*position.y*position.y*.5;');
const coco=()=>geo('cocoCrown',()=>{const v=[],col=[],c=new THREE.Color();
  for(let f=0;f<20;f++){const tier=f%3,yaw=f*2.39996,len=2.3-tier*.22,lift=[.35,.85,1.45][tier];
    const P=(t,side=0,drop=0)=>{const x=t*len*(1-tier*.12),y=lift*Math.sin(t*2.2)-t*t*(1.35-tier*.3)-drop;return[x*Math.cos(yaw)-side*Math.sin(yaw),y,x*Math.sin(yaw)+side*Math.cos(yaw)]};
    const add=(shade,...p)=>{c.set(['#2e7d2c','#48a032','#7cc23c'][tier]).multiplyScalar(shade);p.forEach(q=>{v.push(...q);col.push(c.r,c.g,c.b)})};
    for(let i=1;i<21;i++){const t=i/22,w=.58*Math.sin(Math.PI*(t*.85+.12));for(const k of[-1,1])add(k>0?1.12:.88,P(t),P(t+.04),P(t+.13,k*w,w*.5))}
    for(let i=0;i<10;i++){const t=i/10;add(1.35,P(t,-.022),P(t,.022),P(t+.1))}}
  const g=tris(v);g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g});
const tris=a=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();return g};
const green=c=>{const m=mat(c);m.side=THREE.DoubleSide;return m};
const frond=()=>geo('palmleaf',()=>{const a=[],P=t=>[t*2.1,.7*Math.sin(t*2.4)-t*t*.9,0];
  for(let i=0;i<15;i++){const t=i/16,u=P(t),v=P(t+.07),e=P(t+.14),len=.6*(1-t*.6);for(const k of[-1,1])a.push(...u,...v,e[0]+.06,e[1]-.2,k*len)}return tris(a)});
const broad=()=>geo('banleaf',()=>{const a=[],P=(t,k)=>[t*1.5,.9*t-.75*t*t,k*.34*Math.sin(Math.PI*Math.min(.97,t+.03))];
  for(let i=0;i<9;i++)for(const k of[-1,1]){const t=i/9,u=(i+.93)/9;a.push(...P(t,0),...P(u,0),...P(t,k),...P(u,0),...P(u,k),...P(t,k))}return tris(a)});
function palm(x,y,z,s,w=world){const lean=(hash(x+z)-.5)*1.6,H=4.2*s;
  for(let i=0;i<9;i++){const q=(i+.5)/9;put(geo('ptrunk',()=>new THREE.CylinderGeometry(.11,.14,.52,8)),mat(i&1?'#7d6248':'#8f7456','bark'),x+lean*q*q,y+H*q,z,{rz:-Math.atan(2*lean*q/H),sx:s,sy:s,sz:s})}
  const top=new THREE.Mesh(coco(),leafy);top.position.set(x+lean,y+H+.05,z);top.scale.setScalar(s);top.rotation.y=x*7;top.castShadow=z>-12;w.add(top);
  for(let i=0;i<4;i++)put(ball(.13),mat('#7a8a2a'),x+lean+Math.cos(i*1.6)*.18,y+H-.18,z+Math.sin(i*1.6)*.18)}
function banana(x,y,z){put(tube(.08,.13,1.3),mat('#7f9a4a'),x,y+.65,z);for(let i=0;i<7;i++)put(broad(),green(['#3f9a38','#62b23e'][i&1]),x,y+1.2+(i%3)*.12,z,{ry:i*.9+x,rz:.15+(i%3)*.25})}
function bamboo(x,y,z){for(let i=0;i<8;i++){const d=(i-3.5)*.13,h=2.6+hash(x+i)*1.1;put(tube(.03,.045,h),mat('#8a9a3c'),x+d*1.8,y+h/2,z+hash(i)*.3,{rz:-d*.5});
  for(let j=0;j<4;j++)put(frond(),green('#4c9632'),x+d*(2.2+j*.2),y+h-j*.35,z,{ry:i*2+j*1.7,sx:.45,sy:.5,sz:.45})}}
function paddy(a,b,top,w){const spots=[];
  for(const[z0,z1]of[[-14,-6.5]]){const m=(a+b)/2,zc=(z0+z1)/2,wide=b-a;
    put(box(wide,.02,z1-z0),field,m,top+.012,zc);
    for(const z of[z0,zc,z1]){put(box(wide,.13,.34),mat('#8a6a45','dirt'),m,top+.05,z);put(box(wide,.05,.24),mat('#66b430','grass'),m,top+.135,z)}
    const n=Math.max(1,Math.round(wide/6));for(let i=0;i<=n;i++){const x=a+.17+(wide-.34)*i/n;put(box(.34,.13,z1-z0),mat('#8a6a45','dirt'),x,top+.052,zc);put(box(.24,.05,z1-z0),mat('#66b430','grass'),x,top+.138,zc)}
    for(let x=a+.55;x<b-.4;x+=.48)for(let z=z0+.45;z<z1-.3;z+=.52)if(Math.abs(z-zc)>.3)spots.push([x+hash(x*z)*.07,z+hash(x+z)*.07])}
  const tuft=geo('tuft',()=>{const v=[];for(let i=0;i<9;i++){const q=i*.7,c=Math.cos(q),d=Math.sin(q),h=.3+(i%3)*.08,r=.05+(i%4)*.028,l=[-d*.016,0,c*.016],R=[d*.016,0,-c*.016],m=[c*r,h*.75,d*r];v.push(...l,...R,...m,...m,c*r*2.6,h,d*r*2.6,c*r+.012,h*.72,d*r)}return tris(v)});
  const im=new THREE.InstancedMesh(tuft.clone(),riceMat,spots.length),o=new THREE.Object3D(),tint=new THREE.Color();
  spots.forEach(([x,z],i)=>{o.position.set(x,top,z);o.rotation.y=hash(x)*6;o.scale.setScalar(.75+hash(z)*.5);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,tint.set(['#74c23a','#93d43c','#aede4a'][(hash(x*3+z)*3)|0]))});
  im.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3((a+b)/2,top,-1),(b-a)/2+15);w.add(im)}
function garden(a,b,top,w){
  const flat=(r,c,x,y,z,sx,sz)=>put(geo('disc'+r,()=>new THREE.CylinderGeometry(r,r,.02,28)),mat(c),x,y,z,{sx,sz});
  const n=Math.max(1,Math.round((b-a)/8)),wide=(b-a)/n;
  for(let i=0;i<n;i++){const x=a+wide*(i+.5),r=wide*.42;
    if(Math.floor(x/8)&1)continue;
    flat(1,'#2b7f86',x,top+.02,6.6,r,2.1);
    for(let k=0;k<34;k++){const q=k*.185;stoneAt(x+Math.cos(q)*r,top+.05,6.6+Math.sin(q)*2.1,.17,k)}
    for(let k=0;k<12;k++){const px=x+(hash(x+k)-.5)*r*1.4,pz=6.6+(hash(x+k+.5)-.5)*2.8;flat(.3,k&1?'#3f8f3a':'#5aa844',px,top+.045,pz,1,1);
      if(k%2===0){for(const[n,len,lean,col]of[[8,.34,.95,'#ff6fa8'],[6,.3,.45,'#ffb3d0']])for(let j=0;j<n;j++){const q=j*6.283/n;put(geo('lotus'+len,()=>new THREE.ConeGeometry(.08,len,6).translate(0,len/2,0)),mat(col,null,'#3a0a20'),px,top+.08,pz,{rz:Math.cos(q)*lean,rx:Math.sin(q)*lean,sz:.6})}
        flat(.07,'#ffd23a',px,top+.2,pz,1,1)}}}}
const oldLand=land;
land=function(a,b,top,T,w){
  if(T!==THEMES.village)return oldLand(a,b,top,T,w);
  const wide=b-a,c=(a+b)/2;
  put(box(wide,6,26),mat('#7a9a3a','dirt'),c,top-3.05,-1);
  put(box(wide,.1,26),mat(T.grass,'grass'),c,top-.05,-1);
  put(box(wide,.04,2),road,c,top+.005,0);
  for(const d of[-1,1]){put(box(wide,.05,.16),mat('#9c774f','dirt'),c,top+.018,d*1.04);put(box(wide,.05,.22),mat('#63ad2e','grass'),c,top+.02,d*1.22);
    for(let x=a+.35;x<b-.2;x+=.75)stoneAt(x,top+.03,d*1.06,.085,(x*3|0)&3)}
  for(const[edge,out]of[[a,-1],[b,1]])for(let i=0;i<26;i++){const z=-11+i*.82+hash(edge+i)*.5,k=hash(edge*.7+i),back=Math.abs(z)>1.5;
    put(geo('sand',()=>lump(1,2,.25,3)),mat('#cdb482','dirt'),edge,-.72,z,{sx:.25+k*.45,sy:.14,sz:.6});
    stoneAt(edge+out*(k*.4),-.62+(back?k*.3:0),z,back?.2+k*.25:.12,i);
    if(back&&i%3===0)for(let n=0;n<7;n++)put(geo('reed',()=>new THREE.ConeGeometry(.03,1,4).translate(0,.5,0)),mat('#5f8f2c'),edge+out*(.35+n*.05),-.75,z+n*.08,{rz:(n-3)*.07,sy:.7+hash(n+i)*.6});
    if(i%5===2){const x=edge+out*(.9+k);put(geo('pad',()=>new THREE.CylinderGeometry(.28,.28,.02,14,1,false,.4,5.6)),mat('#4f9a3a'),x,-.73,z,{ry:k*6});if(k>.5)flower(x,-.85,z,'#ff8fc0')}}
  const wet=x=>PADDY.some(([l,r])=>x>l-1&&x<r+1);
  // flower beds and blossom trees
  for(let x=a+.6;x<b-.4;x+=1.1){const k=hash(x*3.1);flower(x+.2,top,-3+k*.9,['#ff6fa0','#fff','#ffd93a'][(x*7|0)%3])}
  for(let x=a+4;x<b-1;x+=31){if(wet(x))continue;const z=-5,col=['#fff6ea','#ffd23a','#ff8a5c'][(x|0)%3];broadleaf(x,top,z,.72,T,w);
    for(let i=0;i<70;i++){const u=hash(x+i)*6.283,q=Math.sqrt(hash(x+i+.4));put(geo('petal',()=>new THREE.IcosahedronGeometry(.07,0)),mat(col,null,'#222'),x+Math.cos(u)*q*1.25,top+3.1+Math.sin(u)*q*.9,z+1.05-q*.4+hash(i)*.2)}}
  for(const z of[-2.95,2.95]){const g=new THREE.Group();g.position.z=z;w.add(g);grass(a,b,top,g,T.grass)}
  paddy(a,b,top,w);garden(a,b,top,w);
  for(const x of TREES)if(x>=a&&x<b)broadleaf(x,top,-2.3,.85,T,w);
  for(let x=a+2,i=0;x<b-1;x+=4.6,i++){const k=hash(x);
    if(i%4===0)banana(x,top,-5.6-k*.5);else if(i%4===2)broadleaf(x,top,-6.3,.8+k*.25,T,w);else if(i%4===3)bamboo(x,top,-14.3);else palm(x,top,-6.3,.9+k*.3,w);
    if(i%3===0)palm(x+2.2,top,-14.2-k,1.1+k*.3,w);else if(i%3===1)broadleaf(x+2.2,top,-14.3,.95+k*.3,T,w);else pine(x+2.2,top,-14.4,1.1+k*.3,T,w)}
  for(let x=a+.3;x<b;x+=1.1){put(box(.12,.8,.12),mat('#8a6238','wood'),x,top+.4,-3.6)}
  put(box(wide,.1,.1),mat('#8a6238','wood'),c,top+.72,-3.6)};
const oldHorizon=horizon;
horizon=function(end,T){
  if(T!==THEMES.village)return oldHorizon(end,T);
  const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>hash(a*127.1+b*311.7);
    return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v};
  const fbm=(x,y)=>{let s=0,a=.5;for(let o=0;o<5;o++){s+=a*vn(x,y);x*=2.1;y*=2.1;a*=.5}return s};
  const range=(z,depth,high,seedX,low,mid,rock)=>{const wide=end+180,g=new THREE.PlaneGeometry(wide,depth,Math.round(wide/(LOW?3:1.6)),LOW?10:20).rotateX(-Math.PI/2),p=g.attributes.position,col=[],c=new THREE.Color(),r=new THREE.Color(rock);
    for(let i=0;i<p.count;i++){const x=p.getX(i),d=p.getZ(i)/depth+.5,env=Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,d))),1.3);
      const h=env*high*(.25+1.5*Math.pow(fbm(x*.045+seedX,d*2.5),1.6))+(fbm(x*.3,d*9)-.5)*1.1*env;p.setY(i,h);
      const t=h/high;c.set(low).lerp(new THREE.Color(mid),Math.min(1,t*1.6));if(t+fbm(x*.16,d*6)*.7>1.05)c.lerp(r,.7);c.multiplyScalar(.82+fbm(x*.5,d*14)*.36);col.push(c.r,c.g,c.b)}
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
    const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));m.position.set(end/2,-1,z);world.add(m)};
  put(box(end+90,.6,14),mat(T.grass,'grass'),end/2,-.35,-21);
  range(-36,20,9,3.1,'#4e8a34','#3d6e30','#8a7a62');
  range(-56,26,16,19.7,'#6f9a7c','#668a86','#9a958c');
  for(let x=-30,i=0;x<end+45;x+=6,i++){broadleaf(x+hash(i)*3,.1,-23-hash(i+.3)*4,.45+hash(i+.6)*.3,T,world);if(i%2)palm(x,0,-25,.6+hash(i)*.3)}};

// wooden village gate, opens when its task is done
const oldGate=gateAt;
gateAt=function(g,w){
  if(!mine())return oldGate(g,w);
  const o=Object.assign({k:0,open:false},g),D=o.door=new THREE.Group();D.position.set(g.x,g.y,0);w.add(D);
  const B=(W,H,Z,c,x,y,z,p=D)=>{const m=add(box(W,H,Z),c,x,y,z,p);return m},wood='#8a5a2e',stone='#a59c8c';
  const sub=(x,y,z,p=D)=>{const s=new THREE.Group();s.position.set(x,y,z);p.add(s);return s};
  const wheel=(r,x,y,z,p)=>{const h=sub(x,y,z,p);add(new THREE.TorusGeometry(r,.07,8,28),'#4a2e18',0,0,0,h);for(let i=0;i<4;i++)B(r*2,.07,.07,wood,0,0,0,h).rotation.z=i*.785;return h};
  if(g.keys[0]==='o'){ // bullock cart parked across the lane drives away
    const c=sub(0,0,0);B(.8,.16,2.4,wood,0,.85,0,c);for(const x of[-.4,.4])B(.08,.6,2.4,'#a8703a',x,1.2,0,c);
    for(let i=0;i<14;i++)add(ball(.28),i&1?'#d9b84a':'#c9a23a',(hash(i)-.5)*.3,1.35+hash(i+.2)*.6,-1+i*.15,c);
    const ws=[-1,1].map(d=>{const h=wheel(.7,d*.52,.72,.2,c);h.rotation.y=Math.PI/2;return h});
    B(.1,.1,1.8,wood,0,.75,-1.9,c);
    o.act=k=>{c.position.set(k*2.9,0,-k*2.3);c.rotation.y=k*Math.PI/2;ws.forEach(h=>h.rotation.z=k*6)}}
  else if(g.keys[0]==='q'){ // mud wall: two bamboo ladders drop, climb up and over
    o.climb=true;B(.8,2.15,2.6,'#b5825a',0,1.08,0);B(1,.14,2.8,'#8f4a30',0,2.2,0);
    const ls=[-1,1].map(d=>{const h=sub(d*.45,2.27,.1);for(const z of[-.45,.45])add(tube(.045,.045,2.75),'#c9a24a',0,-.97,z,h);for(let i=0;i<8;i++)B(.08,.06,.9,'#8a5a20',0,-i*.3,0,h);return{h,d}});
    o.act=k=>ls.forEach(({h,d})=>h.rotation.z=d*(Math.PI-(Math.PI-.238)*k))}
  else if(g.keys[0]==='r'){ // temple underpass: the stone slab sinks and you walk through
    for(const z of[-1.5,1.5])B(2.2,2.9,.5,stone,0,1.45,z);B(2.4,.45,3.5,'#8f877a',0,3.1,0);
    for(let i=0;i<3;i++)B(1.8-i*.5,.35,2.6-i*.7,i&1?'#c8643a':'#d98a4a',0,3.5+i*.35,0);add(ball(.2),'#ffd23a',0,4.55,0,D);
    const slab=sub(0,0,0);B(.3,2.85,2.5,'#7a7368',0,1.43,0,slab);for(const y of[.8,1.5,2.2])B(.34,.1,2.3,'#c9962e',0,y,0,slab);
    o.act=k=>slab.position.y=-k*2.9}
  else if(g.keys[0]==='s'){ // great millstone rolls aside
    const h=sub(0,1.45,0);add(tube(1.45,1.45,.35),stone,0,0,0,h).rotation.z=Math.PI/2;
    for(let i=0;i<4;i++)B(.4,2.5,.16,'#6f685e',0,0,0,h).rotation.x=i*.785;add(tube(.3,.3,.5),wood,0,0,0,h).rotation.z=Math.PI/2;
    o.act=k=>{h.position.z=-k*4.2;h.rotation.x=-k*2.9}}
  else{ // woven mat curtain with marigold strings rolls up
    for(const z of[-1.4,1.4])add(tube(.09,.11,3.6),'#8a9a3c',0,1.8,z,D);B(.16,.16,3,wood,0,3.5,0);
    const m=sub(0,3.4,0);for(let i=0;i<14;i++)B(.1,.21,2.6,i&1?'#c8944e':'#a8742f',0,-.11-i*.22,0,m);
    for(let j=0;j<7;j++)for(let i=0;i<5;i++)add(ball(.09),i&1?'#ffd000':'#ff8c00',-.12,3.4-i*.2,-1.2+j*.4,D);
    o.act=k=>m.scale.y=1-k*.88}
  o.act(0);return o};

function lantern1(parent,x,y,z,s=1){const m=add(ball(.24),'#ff5a2a',x,y,z,parent,'#c23a08');m.scale.set(s,s*.85,s);add(tube(.1,.1,.06),'#e0a92a',0,.24,0,m);add(tube(.1,.1,.06),'#e0a92a',0,-.24,0,m);return m}
const shine=(g,c,x,y,z,parent,o={})=>{const m=new THREE.Mesh(g,new THREE.MeshPhongMaterial(Object.assign({color:c,shininess:35},o)));m.position.set(x,y,z);g.computeBoundingSphere();m.castShadow=g.boundingSphere.radius>.35;m.receiveShadow=true;parent.add(m);return m};
const tex=(base,draw)=>canvasTex(256,(g,s)=>{g.fillStyle=base;g.fillRect(0,0,s,s);draw(g,s)});
const plaster=tex('#ece0c4',(g,s)=>{for(let i=0;i<2500;i++){g.fillStyle=i&1?'#d5c4a0':'#fbf3df';g.fillRect(hash(i)*s,hash(i+.5)*s,3,3)}});
const tiles=tex('#8f3f28',(g,s)=>{for(let r=0;r<8;r++)for(let i=-1;i<9;i++){g.fillStyle=['#a94b2e','#93402a','#b65a36'][(r*5+i+9)%3];g.beginPath();g.roundRect(i*32+(r&1)*16+1,r*32,30,31,[0,0,14,14]);g.fill()}});
const weave=tex('#8a5a2a',(g,s)=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){g.fillStyle=(x+y)&1?'#c8944e':'#a8742f';g.fillRect(x*16+1,y*16+3,15,10)}});
function person(x,z,top,low,job,ry=0,y=0){
  const g=group(x,y,z),skin='#a9704a',low1=job==='sit'||job==='squat';g.rotation.y=ry;
  const hip=sprig(g,0,low1?.42:.7,0);for(const d of[-1,1]){if(low1)shine(tube(.07,.07,.45),low,.2,0,d*.13,hip).rotation.z=1.57;else shine(tube(.08,.06,.7),low,0,-.35,d*.11,hip)}
  const t=g.torso=sprig(hip,0,0,0);ell(t,top,0,.3,0,.18,.34,.21);ell(t,skin,0,.75,0,.15,.17,.15);ell(t,'#1c120c',-.03,.84,0,.16,.12,.16);
  if(job==='hoe'||job==='potter'||job==='cart')ell(t,'#f4f0e0',0,.9,0,.19,.09,.19);else{ell(t,'#1c120c',-.15,.72,0,.09,.09,.09);ell(t,top,-.1,.4,0,.14,.3,.23)}
  const a=g.arms=sprig(t,0,.5,0);for(const d of[-1,1])shine(tube(.05,.04,.55),skin,.18,-.18,d*.21,a).rotation.z=.8;
  if(job==='hoe'){shine(tube(.025,.025,1.1),'#7a4a22',.6,-.5,0,a).rotation.z=.7;shine(box(.2,.06,.3),'#555b63',1,-.95,0,a)}
  g.job=job;g.phase=x;things.people.push(g);return g}
const art2=(base,ink,white)=>canvasTex(512,(g,s)=>{g.fillStyle=base;g.fillRect(0,0,s,s);g.strokeStyle=g.fillStyle=ink;g.lineWidth=5;g.lineCap='round';
  const line=(...p)=>{g.beginPath();p.forEach(q=>g.lineTo(...q));g.stroke()};
  for(const y of[18,478]){line([0,y-10],[s,y-10]);line([0,y+22],[s,y+22]);for(let x=0;x<s;x+=24)line([x,y+18],[x+12,y-6],[x+24,y+18])}
  const hand=(x,y)=>{g.beginPath();g.ellipse(x,y,14,18,0,0,7);g.fill();g.lineWidth=8;[-1.1,-.45,0,.45,1.5].forEach((a,i)=>line([x+Math.sin(a)*10,y-Math.cos(a)*10],[x+Math.sin(a)*(i===4?30:36),y-Math.cos(a)*(i===4?22:38)]));g.lineWidth=5};
  if(white){for(const x of[20,400])for(let i=0;i<4;i++){const d=i*11;g.strokeRect(x+d,250+d,96-d*2,190-d*2)}for(const x of[140,372])for(let y=70;y<440;y+=44)line([x,y],[x+16,y+22],[x,y+44],[x-16,y+22],[x,y])}
  else{for(const x of[40,85,420,465]){g.beginPath();g.arc(x,330,11,0,7);g.fill();line([x,342],[x-18,372],[x+18,372],[x,342]);line([x-20,350],[x+20,350]);line([x-10,372],[x-16,405]);line([x+10,372],[x+16,405])}
    for(const x of[70,442]){g.beginPath();g.arc(x,105,9,0,7);g.fill();for(let a=-1.3;a<=1.3;a+=.26)line([x,140],[x+Math.sin(a)*55,140-Math.cos(a)*55])}}
  for(const x of[182,330]){hand(x,270);hand(x,350)}});
const chalkRed=art2('#f3e8d2','#b0301c',false),chittara=art2('#9c3b24','#fbf3e2',true);
function tulasi(x,z){const g=group(x,0,z);
  shine(box(.66,.14,.66),'#9a9288',0,.07,0,g);for(let i=0;i<5;i++)shine(box(.11,.55,.5),i&1?'#f3ead8':'#b8321f',-.22+i*.11,.4,0,g);
  shine(box(.64,.1,.64),'#e0b060',0,.72,0,g);shine(box(.46,.2,.46),'#b8321f',0,.86,0,g);
  for(let i=0;i<26;i++)ell(g,i&1?'#3f7a2c':'#5a9a38',(hash(i)-.5)*.34,1.02+hash(i+.3)*.36,(hash(i+.6)-.5)*.34,.075,.05,.075);
  shine(tube(.06,.03,.05),'#b5603a',.2,.8,.3,g);ell(g,'#ffb020',.2,.86,.3,.025,.045,.025,{emissive:'#ff7a00'})}
const straw2=tex('#c9a85a',g=>{g.lineWidth=2;for(let i=0;i<900;i++){g.strokeStyle=['#e8d08a','#a8843c','#d9bc6c','#8f7034'][i&3];const x=hash(i)*256,y=hash(i+.5)*256;g.beginPath();g.moveTo(x,y);g.lineTo(x+(hash(i+.2)-.5)*12,y+10+hash(i+.7)*18);g.stroke()}});
function haystack(x,z){const h=group(x,0,z),pts=[[0,0],[.95,0],[1.18,.45],[1.12,1.05],[.78,1.65],[.34,2.05],[.04,2.3]].map(v=>new THREE.Vector2(...v));
  shine(new THREE.LatheGeometry(pts,28),'#fff',0,0,0,h,{map:straw2,shininess:4});
  for(const[y,r]of[[1.05,1.13],[1.65,.79]])shine(new THREE.TorusGeometry(r,.025,6,32),'#7a5a2a',0,y,0,h).rotation.x=Math.PI/2;
  shine(tube(.04,.05,.6),'#6a4428',0,2.5,0,h);ell(h,'#9a4a2a',0,2.62,0,.17,.14,.17);
  for(let i=0;i<60;i++){const a=hash(x+i)*6.283,d=.9+hash(i+.4)*.7;shine(box(.34,.015,.02),i&1?'#e0c47a':'#b89448',Math.cos(a)*d,.02,Math.sin(a)*d*.7,h).rotation.y=a*3}}
function house(x,z,kind=0){const h=group(x,0,z),wood='#5a3a22';
  const wall=['#fff','#d9c9a4','#c98a5e','#cfe0ea'][kind],W=[3.6,4,2.8,3.4][kind];
  shine(box(W+.3,.4,2.7),'#8d8a82',0,.2,0,h);shine(box(W,2,2.2),wall,0,1.35,-.1,h,{map:plaster});
  if(kind===0||kind===3)shine(new THREE.PlaneGeometry(W,2),'#fff',0,1.35,1.005,h,{map:kind?chittara:chalkRed});
  if(kind!==2)tulasi(x+(kind===1?-1.5:1.5),z+2.2);
  if(kind===1){ // flat-roofed stone house, parapet, drying chillies
    shine(box(W+.3,.18,2.5),'#9a8f7a',0,2.44,-.1,h);for(let i=0;i<9;i++)shine(box(.24,.3,.14),'#b8ab92',-1.9+i*.475,2.68,1.08,h);
    for(let i=0;i<40;i++)shine(ball(.06),'#c8201c',-1+hash(i)*1.4,2.58,-.6+hash(i+.4),h)}
  else if(kind===2){ // thatched hut
    for(let i=0;i<3;i++)shine(new THREE.ConeGeometry(2.5-i*.55,.8,28),['#a88a44','#bd9c50','#cfae60'][i],0,2.6+i*.45,0,h)}
  else{for(const d of[-1,1])shine(box(W*.66,.16,2.9),'#fff',d*W*.27,2.9,0,h,{map:tiles}).rotation.z=-d*.55;
    const tri=new THREE.Shape([new THREE.Vector2(-W/2,0),new THREE.Vector2(W/2,0),new THREE.Vector2(0,1)]);
    shine(new THREE.ExtrudeGeometry(tri,{depth:2.2,bevelEnabled:false}),'#e0d2b0',0,2.3,-1.2,h)}
  shine(box(.9,1.5,.08),'#2a1a10',0,1.15,1.02,h);shine(box(1.1,.12,.14),wood,0,1.95,1.05,h);
  for(const d of[-1,1]){shine(box(.6,.6,.08),wood,d*W*.32,1.55,1.02,h);for(let i=0;i<3;i++)shine(box(.04,.6,.05),'#c9a648',d*W*.32-.15+i*.15,1.55,1.08,h)}
  if(kind===0||kind===3){shine(box(W+.2,.1,1),'#fff',0,2.1,1.6,h,{map:tiles}).rotation.x=.25;for(const d of[-1,1])shine(tube(.07,.09,1.7),wood,d*W*.48,1.2,2,h)}
  const front=z+1.8;
  if(kind===0){shine(box(1.3,.3,.8),'#9aa39c',-1.1,.55,1.65,h);person(x-1.1,front-.2,'#7a3a8a','#7a3a8a','sit',-1.57,.45)}
  if(kind===1){person(x+1,front+.5,'#d9261c','#0f7a6a','squat',2.4);for(let i=0;i<36;i++){const q=i*.524,r=.2+(i/12|0)*.17;shine(ball(.04),['#fff','#ff4f8a','#ffd000'][i/12|0],Math.cos(q)*r,.03,2.6+Math.sin(q)*r,h)}}
  if(kind===2){shine(tube(.5,.55,.14),'#6e4c30',1,.3,2,h);const pot=[[0,0],[.14,0],[.24,.15],[.1,.32],[.13,.38]].map(v=>new THREE.Vector2(...v));
    for(const[px,y]of[[1,.37],[-1.3,0],[-1.7,0],[-1.5,.32]])shine(new THREE.LatheGeometry(pot,20),'#b5603a',px,y,2,h,{side:THREE.DoubleSide});person(x+.3,front+.2,'#f2ead8','#3a5a8a','potter',0)}
  if(kind===3){person(x,z+1.25,'#1f8a5a','#c8325a','grind',-1.57,.4);shine(tube(.25,.28,.3),'#6f6a62',0,.55,1.5,h)}
  return h}
function apple(parent,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
  shine(ball(.15),'#c8161d',0,0,0,g,{shininess:90,specular:'#ffd0c0'}).scale.set(1,.92,1);shine(tube(.012,.012,.1),'#4a2e14',0,.17,0,g);
  const l=shine(ball(.06),'#3f8f24',.06,.18,0,g);l.scale.set(1.4,.25,.7);l.rotation.z=.4;return g}
function duck(x){const d=group(x,0,.7),P=(r,c,a,b,z,sx=1,sy=1,sz=1)=>{const m=shine(new THREE.SphereGeometry(r,20,16),c,a,b,z,d,{shininess:12});m.scale.set(sx,sy,sz);return m};
  P(.22,'#f2cf52',0,.27,0,1.35,.95,1);P(.15,'#ffe27a',.16,.29,0);P(.1,'#f2cf52',.2,.43,0,1,1.3,1);P(.14,'#f7d85e',.25,.56,0,1.05,1,.95);
  P(.1,'#8a6428',.21,.65,0,1.3,.45,.9);P(.13,'#a07a30',-.1,.4,0,1.5,.45,.8);P(.07,'#e8801c',.41,.52,0,1.5,.38,1.1);
  P(.08,'#e2b83e',-.31,.34,0,1.4,.55,.7).rotation.z=-.5;
  for(const k of[-1,1]){P(.14,'#d9ac38',-.05,.3,k*.18,1.4,.7,.32).rotation.z=.2;P(.027,'#140c06',.33,.59,k*.115);P(.008,'#fff',.345,.6,k*.138);
    shine(tube(.018,.018,.12),'#e8801c',0,.08,k*.09,d);P(.06,'#e8801c',.04,.025,k*.09,1.4,.3,1)}
  return d}
function basket(){const b=group(BASKET,0,-1.3),pts=[[0,0],[.34,0],[.45,.18],[.5,.45]].map(v=>new THREE.Vector2(...v));
  shine(new THREE.LatheGeometry(pts,28),'#fff',0,0,0,b,{map:weave,side:THREE.DoubleSide});
  shine(new THREE.TorusGeometry(.5,.045,8,32),'#9a6a2e',0,.45,0,b).rotation.x=Math.PI/2;
  shine(new THREE.TorusGeometry(.48,.035,8,32,Math.PI),'#9a6a2e',0,.45,0,b);
  return Array.from({length:5},(_,i)=>apple(b,[-.22,.2,0,-.1,.14][i],i<3?.4:.55,[.1,.08,-.15,0,.02][i]))}
const hide=tex('#f4f1ea',g=>{g.fillStyle='#26201d';for(let i=0;i<9;i++){const x=hash(i)*256,y=hash(i+.3)*256;g.beginPath();for(let a=0;a<6.3;a+=.5){const r=18+hash(i*9+a)*26;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.fill()}});
const ell=(p,col,x,y,z,sx,sy,sz,o={})=>{const m=shine(new THREE.SphereGeometry(1,LOW?12:20,LOW?9:16),col,x,y,z,p,Object.assign({shininess:8},o));m.scale.set(sx,sy,sz);return m};
const sprig=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
function cow(x,z){const c=group(x,0,z),H={map:hide};
  ell(c,'#fff',0,1.08,0,.85,.52,.46,H);ell(c,'#fff',.5,1.12,0,.48,.55,.42,H);ell(c,'#fff',-.55,1.15,0,.45,.5,.44,H);ell(c,'#e9a49a',-.25,.62,0,.24,.17,.22);
  for(const d of[-.1,.1])for(const e of[-.35,-.13])shine(tube(.03,.02,.14),'#d98a82',e,.47,d,c);
  c.legs=[];for(const a of[-.62,.58])for(const d of[-.25,.25]){const l=sprig(c,a,.9,d);shine(tube(.14,.08,.48),'#fff',0,-.2,0,l,{map:hide});shine(tube(.075,.065,.4),'#e8e2d6',0,-.62,0,l);shine(tube(.085,.1,.1),'#2b2522',0,-.85,0,l);c.legs.push(l)}
  const n=c.neck=sprig(c,.7,1.3,0);shine(tube(.2,.34,.65),'#fff',.25,.1,0,n,{map:hide}).rotation.z=-1.2;
  ell(n,'#f4f1ea',.7,.27,0,.3,.26,.22);ell(n,'#2b2522',.62,.36,0,.22,.18,.23);ell(n,'#e8a097',.98,.14,0,.17,.15,.19);
  for(const d of[-1,1]){ell(n,'#3a1f1c',1.13,.17,d*.08,.025,.03,.035);ell(n,'#0c0806',.83,.36,d*.19,.035,.04,.03,{shininess:120});ell(n,'#3a2e28',.55,.42,d*.32,.07,.06,.17).rotation.x=d*.3;shine(new THREE.ConeGeometry(.045,.22,10),'#d9ca9e',.66,.57,d*.14,n).rotation.x=d*.6}
  const col=shine(new THREE.TorusGeometry(.29,.045,8,24),'#b8321f',.14,.04,0,n);col.rotation.y=Math.PI/2;col.rotation.x=-.3;
  ell(n,'#e6b422',.2,-.34,0,.11,.13,.11,{shininess:110});ell(c,'#f4f1ea',.72,.9,0,.22,.34,.2,H);
  c.tail=sprig(c,-.95,1.4,0);shine(tube(.03,.02,.9),'#eae4d8',-.06,-.45,0,c.tail);ell(c.tail,'#2b2522',-.08,-.95,0,.07,.16,.07);
  c.body=sprig(c,0,0,0);c.children.filter(o=>o!==c.body&&!c.legs.includes(o)).forEach(o=>c.body.add(o));
  c.knees=c.legs.map(l=>{const n=sprig(l,0,-.43,0);l.children.slice(1,4).filter(o=>o!==n).forEach(o=>{o.position.y+=.43;n.add(o)});return n});
  c.position.set(x,0,z);c.home={x,z};c.k=0;c.tau=c.phase=c.amp=0;things.cows.push(c);return c}
function hen(x,z,cock){const g=group(x,0,z),a=cock?'#7a2c14':'#b06a30',b=cock?'#d9771f':'#cc8a48';
  ell(g,a,0,.34,0,.27,.2,.18);ell(g,b,.12,.36,0,.17,.19,.16);
  for(const k of[-1,1]){for(let i=0;i<3;i++)ell(g,i&1?b:'#8a4a22',-.02-i*.07,.37-i*.03,k*(.16+i*.005),.16,.07,.03).rotation.z=.15;
    shine(tube(.014,.014,.18),'#e8a21c',0,.09,k*.08,g);for(const t of[-.5,0,.5])shine(box(.11,.015,.018),'#e8a21c',.05,.008,k*.08+t*.07,g).rotation.y=-t}
  for(let i=0;i<5;i++){const f=ell(g,cock?['#123a34','#1d5a4a'][i&1]:'#7a3f1c',-.27-i*.012,.48+i*(cock?.05:.02),(i-2)*.035,.05,cock?.24:.14,.025);f.rotation.z=.5+i*.14}
  const n=g.neck=sprig(g,.18,.45,0);ell(n,b,.05,.11,0,.09,.16,.09).rotation.z=-.35;ell(n,b,.11,.25,0,.095,.09,.08);
  for(let i=0;i<3;i++)ell(n,'#d0201c',.07+i*.045,.35+(i&1)*.02,0,.035,cock?.07:.045,.018);ell(n,'#d0201c',.18,.17,0,.025,.055,.02);
  shine(new THREE.ConeGeometry(.035,.11,8),'#f0b428',.24,.24,0,n).rotation.z=-1.57;for(const k of[-1,1])ell(n,'#0c0806',.15,.28,k*.07,.017,.017,.012,{shininess:120});
  return g}
const egg=(p,x,y,z)=>ell(p,'#f6ead2',x,y,z,.09,.12,.09,{shininess:60});
function boar(x){const g=group(x,0,0),b=sprig(g,0,0,0),hide='#3b2f28',dark='#1c1512';
  ell(b,hide,.12,.55,0,.5,.34,.3);ell(b,hide,-.16,.66,0,.32,.34,.29);
  for(let i=0;i<13;i++)shine(new THREE.ConeGeometry(.035,.2,5),dark,-.42+i*.07,.99-Math.abs(i-4)*.024,0,b).rotation.z=-.35;
  g.legs=[-.25,.38].flatMap(lx=>[-.17,.17].map(z=>{const l=sprig(b,lx,.36,z);shine(tube(.08,.05,.34),hide,0,-.17,0,l);shine(tube(.055,.065,.07),dark,0,-.34,0,l);return l}));
  const h=g.head=sprig(b,-.44,.62,0);ell(h,hide,-.1,-.03,0,.27,.23,.2);ell(h,hide,-.34,-.12,0,.19,.12,.12);ell(h,'#8a5a50',-.52,-.14,0,.05,.09,.09);
  for(const d of[-1,1]){shine(new THREE.ConeGeometry(.035,.22,8),'#f6eed8',-.45,-.09,d*.13,h).rotation.set(d*.5,0,.5);ell(h,'#ff2a10',-.27,.05,d*.14,.03,.025,.02,{emissive:'#c01000'});shine(new THREE.ConeGeometry(.07,.18,8),dark,-.02,.21,d*.13,h).rotation.x=d*.5}
  g.dust=[0,1,2,3].map(()=>ell(g,'#cdb08a',0,-9,0,.14,.1,.14));g.scale.setScalar(.95);return g}
const charge=i=>{const c=coil(i);return c>2.2?Math.sin((c-2.2)/1.2*Math.PI)*3:0};
function sky(){const sun=new THREE.Sprite(new THREE.SpriteMaterial({map:canvasTex(256,k=>{const q=k.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'#fffdf0');q.addColorStop(.14,'#fff0a8');q.addColorStop(.3,'#ffd36a66');q.addColorStop(1,'#ffd36a00');k.fillStyle=q;k.fillRect(0,0,256,256)}),transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));
  sun.scale.set(17,17,1);world.add(sun);things.sun=sun;
  things.birds=Array.from({length:14},(_,i)=>{const b=group(0,0,0);ell(b,i&1?'#3a4a6a':'#f4f4f0',0,0,0,.22,.08,.08);ell(b,'#f0a820',.24,0,0,.07,.025,.025);
    b.wings=[-1,1].map(d=>{const h=sprig(b,0,.02,0);ell(h,i&1?'#4a5c80':'#dfe4ea',-.03,0,d*.25,.11,.015,.27);return h});return b})}
function village(){sky();Object.assign(things,{cows:[],bells:[],buds:[],hens:[]});
  cow(20,-5.4);cow(PUMP+4.4,-3);cow(127.8,-5.4);cow(END+17,-5);
  // bells on a timber frame, with a sunflower that opens for each right note
  for(const x of[BELLS[0]-1.5,BELLS[2]+1.5])shine(tube(.1,.13,3.2),'#6a4428',x,1.6,-1.4,world);shine(box(11.2,.18,.2),'#6a4428',BELLS[1],3.2,-1.4,world);
  BELLS.forEach((x,i)=>{const r=.24+SIZE[i]*.12,g=group(x,3.1,-1.4);shine(tube(.012,.012,.5),'#3a3028',0,-.25,0,g);
    shine(new THREE.LatheGeometry([[0,0],[r*.45,-.04],[r*.62,-r],[r*.75,-r*1.5],[r,-r*1.85]].map(v=>new THREE.Vector2(...v)),24),'#c9962e',0,-.5,0,g,{shininess:110,specular:'#fff0b0',side:THREE.DoubleSide});shine(ball(r*.2),'#5a4418',0,-.5-r*1.8,0,g);things.bells.push(g);
    const f=group(x+1.6,0,-1.1);shine(tube(.03,.04,1),'#4f8a2a',0,.5,0,f);const h=new THREE.Group();h.position.y=1.05;f.add(h);shine(ball(.12),'#5a3a14',0,0,.04,h);
    for(let k=0;k<12;k++){const a=k*.524,p=shine(ball(.09),'#ffc81e',Math.cos(a)*.2,Math.sin(a)*.2,0,h);p.scale.set(1.5,.6,.3);p.rotation.z=a}things.buds.push(h)});
  // hand pump and stone trough
  shine(tube(.14,.18,1.3),'#2f5f55',PUMP,.65,-.8,world,{shininess:80});shine(box(.6,.1,.1),'#2f5f55',PUMP+.3,1.05,-.8,world);
  things.handle=group(PUMP,1.3,-.8);shine(box(.9,.09,.09),'#8a5a30',-.4,0,0,things.handle);
  shine(box(2,.12,.8),'#8d8a82',PUMP+1.4,.12,-.9,world);for(const d of[-.4,.4])shine(box(2,.45,.12),'#9aa09a',PUMP+1.4,.32,-.9+d,world);for(const d of[-1,1])shine(box(.12,.45,.8),'#9aa09a',PUMP+1.4+d,.32,-.9,world);
  things.water=shine(box(1.85,.04,.68),'#2f8fc4',PUMP+1.4,.2,-.9,world);things.water.material=water;
  // two straw nests, a watchful rooster, sitting hens, and snakes
  const straw=x=>{for(let i=0;i<3;i++)shine(new THREE.TorusGeometry(.36-i*.04,.08,8,24),['#c9a640','#b8922e','#dcbb55'][i],x,.07+i*.05,-.1,world).rotation.x=Math.PI/2};
  straw(NEST);straw(EGGS);things.clutch=[egg(world,EGGS-.12,.2,-.1),egg(world,EGGS+.12,.2,-.1)];things.laid=[egg(world,NEST-.12,.2,-.1),egg(world,NEST+.12,.2,-.1)];
  things.carry=[egg(world,0,-9,.45),egg(world,0,-9,.45)];
  things.rooster=hen(ROOST,-1.1,true);things.rooster.scale.setScalar(1.5);things.rooster.rotation.y=Math.PI;things.state=0;
  things.rooster.wings=[-1,1].map(k=>{const w=sprig(things.rooster,0,.44,k*.16);ell(w,'#8a2a10',-.05,-.08,k*.03,.22,.13,.035);return w});
  things.alarm=group(ROOST,2.9,-1.1);shine(tube(.11,.05,.45),'#ffc400',0,.2,0,things.alarm);shine(ball(.08),'#ffc400',0,-.18,0,things.alarm);

  things.hens=[hen(EGGS-.9,-.8),hen(EGGS+.9,-.9),hen(NEST-1.1,-.8)];things.hens.forEach((g,i)=>{g.scale.setScalar(2);g.rotation.y=i===1?Math.PI:0});
  things.boars=SNAKES.map(boar)}
const water=new THREE.ShaderMaterial({fog:true,uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{uT:{value:0},uTint:{value:new THREE.Color(1,1,1)}}),
vertexShader:`varying vec3 vW;
#include <fog_pars_vertex>
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
fragmentShader:`uniform float uT;uniform vec3 uTint;varying vec3 vW;
#include <fog_pars_fragment>
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float H(vec2 p){return nz(p*.55+vec2(uT*.22,uT*.1))+.5*nz(p*1.4-vec2(uT*.3,-uT*.18))+.22*nz(p*3.3+uT*.45);}
void main(){vec2 p=vW.xz;float c=H(p);
vec3 n=normalize(vec3((c-H(p+vec2(.12,0)))*1.1,1.,(c-H(p+vec2(0,.12)))*1.1)),V=normalize(cameraPosition-vW),r=reflect(-V,n);
float fr=.05+.95*pow(1.-max(dot(n,V),0.),4.);
vec3 deep=mix(vec3(.04,.23,.25),vec3(.10,.40,.40),nz(p*.16+uT*.03));
vec3 sky=mix(vec3(.80,.90,.93),vec3(.34,.62,.86),clamp(r.y*1.8,0.,1.));
vec3 col=mix(deep,sky,clamp(fr*1.3+.08,0.,1.));
col+=vec3(1.,.93,.75)*(pow(max(dot(r,normalize(vec3(.25,.5,-.8))),0.),200.)*1.2);
gl_FragColor=vec4(col*uTint,1.);
#include <fog_fragment>
}`});
function extras(){
  things={people:[],apples:[],ducks:[],sky:[],posts:[],tree:[],held:[],basket:basket()};
  house(5,-4.6,0);house(DOCK-3,-5.2,1);house(92,-5.4,2);house(END+15,-4.8,3);
  things.carter=person(0,-2.7,'#f4f0e0','#3a5a8a','cart');
  for(const[x,z]of[[10.5,-5.2],[79,-5],[97,-5.4],[138,-5.2]])haystack(x,z);
  // field workers
  [[33,'#e8e0cc','#2f4a7a','hoe'],[37,'#d9461c','#5a2a7a','plant'],[39,'#e8a81c','#1f6a3a','plant'],[102,'#c8325a','#1a5a8a','plant'],[105,'#5a7a2a','#d9c9a4','hoe'],[108,'#8a2a9a','#c8201c','plant'],[145,'#2a6ac8','#7a3a1c','hoe']]
    .forEach(([x,a,b,j],i)=>person(x,-7.4-(i%3)*.5,a,b,j,i&1?3.14:0));
  for(let x=2;x<LEVELS[level].end;x+=7){if(x>DOCK&&x<DOCK+19)continue;put(tube(.05,.06,2.6),mat('#8e2a20','wood'),x,1.3,-2);lantern1(world,x,2.7,-2)}
  things.tree=TREES.flatMap(x=>SPOTS.map(([dx,y])=>apple(world,x+dx,y,-1)));
  for(let i=0;i<8;i++)things.apples.push(apple(world,0,-9,0));
  things.held=[apple(world,0,-9,.45),apple(world,0,-9,.45)];
  grassSetup();
  for(const x of DUCKS)things.ducks.push(duck(x));
  village();
  // lake edges, a rowing boat
  for(const x of[DOCK,DOCK+17])for(const z of[-1.3,1.3])add(tube(.14,.16,1.8),'#6e4c30',x,-.1,z);
  boat=plats.find(q=>q.t==='h');
  // festival posts
  for(const x of POSTS){add(tube(.55,.65,.25),'#9aa39c',x,.12,-.9);const l=lantern1(world,x,.9,-.9,1.8);l.material.emissive.set('#000');things.posts.push(l)}
  for(let i=0;i<45;i++){const l=lantern1(world,END+hash(i)*20,-20,-2-hash(i+.3)*14,1.2);things.sky.push(l)}}

// dragonflies instead of butterflies on this map
flies.forEach((b,i)=>{const old=[...b.children],d=new THREE.Group(),col=['#1fb5a8','#4a6fe0','#8a4fd0'][i%3];b.add(d);b.old=old;b.fly=d;d.wings=[];
  for(let k=0;k<6;k++)shine(ball(.028-k*.002),k&1?'#16323a':col,0,0,.02-k*.055,d,{shininess:100});
  shine(ball(.048),col,0,0,.08,d);for(const s of[-1,1])shine(ball(.03),'#7ad03a',s*.032,.012,.13,d,{shininess:120});
  for(let n=0;n<4;n++){const s=n<2?-1:1,w=new THREE.Group();d.add(w);d.wings.push(w);w.position.z=n&1?.07:.01;
    shine(ball(.1),'#d8f4ff',s*.15,0,0,w,{transparent:true,opacity:.55,shininess:150}).scale.set(1.5,.04,.34)}});
// checkpoints still save here, but nothing marks them
const oldPoint=checkpoint;
checkpoint=function(c,i,w){return mine()?{x:c.x,y:c.y,cloth:new THREE.Mesh(new THREE.PlaneGeometry(.95,.55,10,1),new THREE.MeshLambertMaterial()),fire:new THREE.Group()}:oldPoint(c,i,w)};
const oldReached=reached;
reached=function(i){if(!mine())return oldReached(i);cpi=i;saved=JSON.parse(JSON.stringify(S1))};
const oldHud=hud;
hud=function(){oldHud();if(mine())$('hud').textContent=$('hud').textContent.replace(/⚑ \d+\/\d+ · /,'')};
const oldBuild=build;
build=function(n){
  if(pending)pending();
  S1=fresh();saved=fresh();things=null;boat=null;cine=0;
  const on=LEVELS[n].theme==='village';
  if(on&&!LEVELS[n].p.some(q=>q.t==='h'))LEVELS[n].p.splice(-2,0,{a:DOCK+.1,b:DOCK+.1+BOAT,top:0,t:'h'});
  leaves.forEach(l=>l.visible=true);disc.visible=true;oldBuild(n);if(on)river.material=water;flies.forEach(b=>{b.old.forEach(o=>o.visible=!on);b.fly.visible=on});
  if(!on)return;
  river.position.set(0,-.75,-5);river.bed.position.y=-3;
  extras();
  world.children.filter(c=>c.isGroup&&c!==things.rooster&&c!==things.alarm).forEach(c=>TwinTrekCharacter.weld(c))};
const oldPlatform=platform;
platform=function(q,T,w){
  const o=oldPlatform(q.t==='h'?Object.assign({},q,{t:'none',key:'a'}):q,T,w);
  if(q.t!=='h')return o;
  // replace the placeholder with a wooden boat
  o.m.clear();o.t='h';const c=(q.a+q.b)/2;
  const W=BOAT/2,hull=new THREE.Shape();hull.moveTo(-W-.45,.22);hull.quadraticCurveTo(-W,-.02,0,-.02);hull.quadraticCurveTo(W,-.02,W+.55,.3);hull.quadraticCurveTo(W+.1,-.6,W-.5,-.68);hull.lineTo(-W+.4,-.68);hull.quadraticCurveTo(-W-.15,-.5,-W-.45,.22);
  const G=new THREE.ExtrudeGeometry(hull,{depth:.1,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,curveSegments:24});
  for(const z of[.8,-.9])shine(G,'#8a5228',c,0,z,o.m,{map:TEX.wood,shininess:50});
  for(let i=0;i<5;i++)shine(box(BOAT+.1,.08,.31),i&1?'#b47a42':'#a06a36',c,-.05,-.66+i*.33,o.m,{map:TEX.wood});
  for(const d of[-1,1]){shine(box(.3,.12,1.6),'#6a4022',c+d*W*.75,.14,-.1,o.m).position.z=-.5;shine(box(.1,.55,1.7),'#70421f',c+d*(W+.02),-.33,0,o.m);
  }
  for(const z of[.86,-.96]){const rim=new THREE.CatmullRomCurve3([[-W-.47,.22],[-W+.3,.03],[0,0],[W-.2,.06],[W+.57,.31]].map(([x,y])=>new THREE.Vector3(c+x,y,z)));
    shine(new THREE.TubeGeometry(rim,30,.055,8),'#e0b060',0,0,0,o.m,{shininess:90});const red=shine(new THREE.TubeGeometry(rim,30,.045,8),'#b8321f',0,-.17,z>0?.06:-.04,o.m)}
  for(const d of[-1,1])shine(box(.34,.09,.7),'#c8323a',c+d*W*.75,.22,-.5,o.m);
  shine(tube(.025,.025,.7),'#4a2e18',c+W+.3,.55,-.85,o.m);lantern1(o.m,c+W+.3,.95,-.85,.7);
  return o};

// ---------- tasks. The host decides; the friend sends button presses ----------
const near=(p,x,r)=>Math.abs(p.x-x)<r&&p.y<1.5;
const aboard=p=>boat&&p.x>boat.a+boat.off-.25&&p.x<boat.b+boat.off+.25&&Math.abs(p.y)<.4;
function use(who){
  const p=who===me?P:F;
  const tree=TREES.findIndex(x=>near(p,x,1.5));
  if(tree>=0&&S1.apples<5){S1.shakes++;S1.tree=tree;S1.by=who;tone(160,.25,'triangle',.15,90)}
  else if(aboard(P)&&aboard(F)&&S1.row<1){
    if(S1.last===who)return;
    S1.last=who;S1.row=Math.min(1,S1.row+.125);tone(300,.3,'sine',.12,150)}
  else if(S1.bell<3&&BELLS.some(x=>near(p,x,1))){const i=BELLS.findIndex(x=>near(p,x,1)),n=SIZE[i];S1.rang[i]=performance.now();tone([988,740,494][n],1.4,'sine',.22);
    S1.bell=n===S1.bell?S1.bell+1:0}
  else if(!S1.full&&near(p,PUMP,1.2)){if(S1.pumper===who)return;S1.pumper=who;S1.water=Math.min(1,S1.water+.14);tone(180,.3,'triangle',.15,420);if(S1.water===1)S1.full=true}
  else if(!S1.egg[who]&&near(p,EGGS,.9)&&S1.eggs+S1.egg[0]+S1.egg[1]<2){S1.egg[who]=1;sfx('coin')}
  else POSTS.forEach((x,i)=>{if(near(p,x,.9)){S1.lit[i]=performance.now();tone(660,.4,'sine',.12,880)}})}
const oldAct=act;
act=function(){
  if(!mine())return oldAct();
  if(!playing||freeze>0)return;
  if(host())use(me);else{use(me);usedAt=performance.now();send({t:'use',n:++uses})}};   // show it at once, don't wait for the other phone
$('a').onpointerdown=()=>act();
const oldConnect=connect;
connect=function(...a){oldConnect(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(!mine())return;
  if(m.t==='use'&&host()){use(1-me);heard=m.n||0;lastState=''}
  if(m.t==='st'&&!host()&&!(m.u<uses&&performance.now()-usedAt<8000)){const old=S1.fall;S1=m.s;S1.fall.forEach(a=>{const o=old.find(o=>o.x===a.x);if(o&&o.age>a.age)Object.assign(a,o)});const d=performance.now()-m.at,mine=v=>v&&v+d;   // the host's timers, moved to this phone's timer
    S1.lit=S1.lit.map(mine);S1.rang=S1.rang.map(mine);for(const k in S1.picked)S1.picked[k]+=d}
  if(m.t==='push'&&m.level===level&&playing&&Math.abs(m.x-P.x)<1.2&&(m.x-P.x)*m.dir>0){P.x=m.x;P.vx=0}})};
let shaken=0,lastState='',uses=0,heard=0,usedAt=0;
function tasks(dt,t){
  if(playing)for(const a of S1.fall){a.v=Math.min(2.2,a.v+dt*3);a.y=Math.max(.14,a.y-a.v*dt);a.z=Math.min(.2,a.z+dt*1.5);a.age+=dt}
  if(host()&&playing){
    // one shakes, the apple drops from its branch, the other catches it or picks it up, then takes it to the basket
    if(S1.shakes<shaken)shaken=0;
    if(S1.shakes>shaken){shaken=S1.shakes;const now=performance.now(),free=[0,1,2,3].map(i=>S1.tree*4+(i+shaken)%4).find(i=>!(S1.picked[i]>now));
      if(free!==undefined){S1.picked[free]=now+9000;const[dx,y]=SPOTS[free%4];S1.fall.push({x:TREES[S1.tree]+dx,y,v:0,z:-1,by:S1.by,age:0})}}
    for(const a of S1.fall){
      [me?F:P,me?P:F].forEach((p,i)=>{if(a.y>0&&i!==a.by&&!S1.hold[i]&&a.y<1.7&&near(p,a.x,.65)){a.y=-9;S1.hold[i]=1;sfx('coin')}})}
    S1.fall=S1.fall.filter(a=>a.y>0&&a.age<6);
    [me?F:P,me?P:F].forEach((p,i)=>{if(S1.hold[i]&&near(p,BASKET,.8)){S1.hold[i]=0;S1.apples++;sfx('button')}});
    // ducklings follow a child who is close, and stay once they reach the pond
    S1.ducks.forEach((x,i)=>{if(x===DUCK_HOME)return;
      const p=[P,F].filter(p=>Math.abs(p.x-x)<2.6).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
      if(p){const d=p.x-x-.7-i*.35;S1.ducks[i]=x+Math.max(-dt*3.6,Math.min(dt*3.6,d))}
      if(Math.abs(S1.ducks[i]-DUCK_HOME)<1){S1.ducks[i]=DUCK_HOME;sfx('button')}});
    if(!S1.full)S1.water=Math.max(0,S1.water-dt*(solo?.02:.07));
    [me?F:P,me?P:F].forEach((p,i)=>{if(S1.egg[i]&&near(p,NEST,.7)){S1.egg[i]=0;S1.eggs++;sfx('button')}});
    // festival: both lanterns lit within a few seconds of each other
    const now=performance.now(),win=solo?8000:2500;
    if(!S1.done&&S1.lit.every(v=>v&&now-v<win)){S1.done=true;finish(level+1)}
    const state=JSON.stringify(S1);if(now-sent1>500||(now-sent1>100&&state!==lastState)){sent1=now;lastState=state;send({t:'st',s:S1,u:heard,at:performance.now()})}}
  const home=S1.ducks.filter(x=>x===DUCK_HOME).length;
  gates.forEach(g=>{const k=g.keys[0];g.open=k==='o'?S1.apples>=5&&!S1.shut:k==='q'?S1.ducks.every(x=>x===DUCK_HOME):k==='r'?S1.bell>=3:k==='s'?S1.full:S1.eggs>=2});
  if(boat){const goal=S1.row*SAIL,off=boat.off+Math.max(-dt*2,Math.min(dt*2,goal-boat.off));boat.d=off-boat.off;if(Math.abs(boat.d)>.5)boat.d=0;boat.off=off;boat.m.position.x=off}}
// ---------- task 2: roll dry grass into 6 boxes, carry and stack them, jump the wall ----------
const PILE=[30.6,31.6,32.6,33.6,34.6,35.6],ROLL=3,BH=.68,HOLE=[39,40.2],STRAW=['#e6c35a','#cfa53e','#f0d88a','#a98232','#c9b060'];
let hay=[],serpents=[],lastAt=[0,0];
const block=(a,b,top)=>{const q={a,b,top,t:'g',off:0,d:0,dy:0,solid:true};plats.push(q);return q};
// one mesh of many bent, tapering blades, some with seed heads
function clump(parent,n,rx,rz,h,cols,seed){const pos=[],col=[],c=new THREE.Color();
  const tri=(...v)=>{for(const p of v){pos.push(...p);col.push(c.r,c.g,c.b)}};
  for(let i=0;i<n;i++){const r=k=>hash(seed+i*1.37+k),a=r(.1)*6.283,d=Math.sqrt(r(.2)),x=Math.cos(a)*d*rx,z=Math.sin(a)*d*rz,len=h*(.55+r(.3)*.6),lean=a+(r(.4)-.5)*2,bend=(.15+r(.5)*.55)*len,w=.008+r(.6)*.009,face=r(.7)*3.14;
    c.set(cols[Math.floor(r(.8)*cols.length)]);
    const at=k=>[x+Math.cos(lean)*bend*k*k,len*k*(1-.3*k*bend/len),z+Math.sin(lean)*bend*k*k],side=(p,s,k)=>[p[0]+Math.cos(face)*w*s*(1-k),p[1],p[2]+Math.sin(face)*w*s*(1-k)];
    for(let k=0;k<3;k++){const u=k/3,v=(k+1)/3,p=at(u),q=at(v);tri(side(p,-1,u),side(p,1,u),side(q,1,v));tri(side(p,-1,u),side(q,1,v),side(q,-1,v))}
    if(r(.9)>.78){const t=at(1);c.offsetHSL(0,0,.08);tri([t[0]-.022,t[1],t[2]],[t[0],t[1]+.09,t[2]],[t[0]+.022,t[1],t[2]]);tri([t[0]-.022,t[1],t[2]],[t[0]+.022,t[1],t[2]],[t[0],t[1]-.04,t[2]])}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:'#3a2c0c'}));parent.add(m);return m}
const paint=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);return t};
function straw(){return new THREE.MeshLambertMaterial({map:paint(128,128,q=>{q.fillStyle='#b8933c';q.fillRect(0,0,128,128);for(let i=0;i<900;i++){const x=hash(i)*128,y=hash(i+.3)*128;q.strokeStyle=STRAW[i%5];q.lineWidth=1+hash(i+.5);q.beginPath();q.moveTo(x,y);q.lineTo(x+8+hash(i+.7)*18,y+(hash(i+.9)-.5)*9);q.stroke()}})})}
function bale(parent,w,h,d,m,band='#6e4a1e'){add(box(w,h,d),'#d9b44a',0,0,0,parent).material=m;for(const x of[-w/4,w/4])add(box(band==='#6e4a1e'?.04:.09,h+.02,d+.02),band,x,0,0,parent);
  const fuzz=clump(parent,90,w/2,d/2,.14,STRAW,w*9);fuzz.position.y=h/2}
// a snake: one smooth skin rebuilt every frame along its path, with a head, eyes and forked tongue
const RINGS=44,SIDES=10;
function serpent(i){const base=i?'#8a5a2e':'#56702c',dark=i?'#2a140a':'#16240c',pale=i?'#e0b878':'#d6cf7a';
  const skin=new THREE.MeshPhongMaterial({shininess:45,specular:'#555544',map:paint(512,128,(q,W,H)=>{q.fillStyle=base;q.fillRect(0,0,W,H);
    q.fillStyle=pale;q.fillRect(0,H*.62,W,H*.26);                       // belly
    for(let x=10;x<W;x+=42){for(const[c,s]of[[pale,1.35],[dark,1]]){q.fillStyle=c;q.beginPath();q.moveTo(x,H*.25-24*s);q.lineTo(x+17*s,H*.25);q.lineTo(x,H*.25+24*s);q.lineTo(x-17*s,H*.25);q.fill()}
      q.fillStyle=dark;for(const y of[H*.04,H*.5]){q.beginPath();q.arc(x+21,y,6,0,7);q.fill()}}
    q.strokeStyle='#00000055';for(let y=0,r=0;y<H;y+=6,r++)for(let x=(r%2)*4;x<W;x+=8){q.beginPath();q.arc(x,y,4.6,-1.3,1.3);q.stroke()}})});
  const g=new THREE.BufferGeometry(),uv=[],idx=[],n=(RINGS)*(SIDES+1);
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3));
  for(let r=0;r<RINGS;r++)for(let s=0;s<=SIDES;s++){uv.push(r/(RINGS-1)*1.6,s/SIDES);if(r<RINGS-1&&s<SIDES){const a=r*(SIDES+1)+s,b=a+SIDES+1;idx.push(a,a+1,b,a+1,b+1,b)}}
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);skin.map.wrapS=THREE.RepeatWrapping;skin.side=THREE.DoubleSide;
  const body=new THREE.Mesh(g,skin);body.frustumCulled=false;body.castShadow=true;world.add(body);
  const head=group(0,0,0),part=(r,c,x,y,z,sx=1,sy=1,sz=1)=>{const m=add(ball(r),c,x,y,z,head);m.scale.set(sx,sy,sz);return m};
  part(.14,base,.03,0,0,1.35,.66,1);part(.1,base,.17,-.008,0,1.25,.62,.95);part(.12,pale,.07,-.045,0,1.45,.35,.9);part(.08,dark,.02,.07,0,1.6,.25,.5);
  for(const d of[-1,1]){part(.036,'#f2b51d',.13,.045,d*.095);part(.018,'#050505',.14,.048,d*.125,.45,1.5,.5);part(.007,'#ffffff',.153,.063,d*.13);part(.009,'#0a0a0a',.29,.012,d*.035)}
  const tongue=new THREE.Group();tongue.position.set(.29,-.04,0);head.add(tongue);add(box(.16,.008,.014),'#c01830',.08,0,0,tongue);
  for(const d of[-1,1])add(box(.09,.008,.01),'#c01830',.19,0,d*.022,tongue).rotation.y=-d*.5;
  const jaw=new THREE.Group();jaw.position.set(.02,-.05,0);head.add(jaw);
  const j=add(ball(.09),pale,.12,-.012,0,jaw);j.scale.set(1.6,.28,.85);add(ball(.07),'#8a1020',.13,.008,0,jaw).scale.set(1.5,.15,.8);
  for(const d of[-.045,.045]){const f=add(tube(.002,.014,.1),'#fffdf0',.25,-.08,d,head)}
  return{g,head,jaw,tongue,pts:[],trail:[],up:0}}
// snakes hunt: 0 roam, 1 chase, 2 rear up, 3 strike, 4 slither away. The host decides
let doom=0,seen=0,trapped=null;
function newSnakes(){return [43.2,46.4].map((x,i)=>({x,z:i?-1:1,m:4,t:1.5,gx:x,gz:0,up:0}))}
function hunt(o,i,dt,kids){o.t-=dt;
  const go=(x,z,v)=>{const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz),sp=Math.min(v,d*5)/(d||1),k=1-Math.exp(-dt*(v>5?22:5));
    o.vx=(o.vx||0)+(dx*sp-(o.vx||0))*k;o.vz=(o.vz||0)+(dz*sp-(o.vz||0))*k;o.x+=o.vx*dt;o.z+=o.vz*dt;return d};
  const prey=kids.filter(p=>p.x>40.3&&p.x<49.8&&Math.abs(p.x-o.x)<3.4).sort((a,b)=>Math.abs(a.x-o.x)-Math.abs(b.x-o.x))[0];
  if(o.m===2){if(o.t<=0){o.m=3;o.t=.22}return}
  if(o.m===3){go(o.gx,o.gz,7);const hit=kids.find(p=>p.y<.42&&Math.hypot(p.x-o.x,o.z)<.5);if(hit){o.m=4;o.t=3;return hit}if(o.t<=0){o.m=4;o.t=1.6;o.gz=o.z>0?-1.3:1.3}return}
  if(o.m===4){go([43.2,46.4][i]+(i?1.8:-1.8),o.gz||1.3,1.5);if(o.t<=0){o.m=0;o.t=0}return}
  if(prey){if(o.m!==1){o.m=1;o.t=4}
    if(prey.y>=.42){go(prey.x+Math.cos(o.t*2.5+i*3)*.9,Math.sin(o.t*2.5+i*3)*.9,1.8);if(o.t<=0){o.m=4;o.t=4;o.gz=i?-1.4:1.4}}   // out of reach: circle, then give up
    else if(go(prey.x,0,2.6)<1.3){o.m=2;o.t=.5;o.gx=prey.x;o.gz=0;tone(2600,.45,'sawtooth',.03,1800)}
    return}
  if(o.m||o.t<=0){o.m=0;o.t=1+Math.random()*1.5;o.gx=[43.2,46.4][i]+(Math.random()-.5)*5;o.gz=(Math.random()-.5)*3}
  go(o.gx,o.gz,1.2)}
// each point is pulled along behind the one in front, so bends travel smoothly down the body
function spine(s,o,now){const dt=Math.min(.05,Math.max(0,now-(s.at||now)));s.at=now;
  let T=s.trail;if(!T.length||Math.hypot(T[0].x-o.x,T[0].z-o.z)>2){T.length=0;for(let k=0;k<RINGS;k++)T.push({x:o.x+k*.065,z:o.z});s.dist=0}
  const e=1-Math.exp(-dt*16),hx=T[0].x+(o.x-T[0].x)*e,hz=T[0].z+(o.z-T[0].z)*e;s.dist+=Math.hypot(hx-T[0].x,hz-T[0].z);T[0].x=hx;T[0].z=hz;
  for(let n=1;n<RINGS;n++){const a=T[n-1],p=T[n];let dx=p.x-a.x,dz=p.z-a.z,d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;
    if(n>1){const q=T[n-2],sx=a.x-q.x,sz=a.z-q.z,l=Math.hypot(sx,sz)||1;dx+=(sx/l-dx)*.12;dz+=(sz/l-dz)*.12;d=Math.hypot(dx,dz)||1;dx/=d;dz/=d}   // stiffness: no kinks
    p.x=a.x+dx*.065;p.z=a.z+dz*.065}
  return T.map((p,n)=>{const a=T[Math.max(0,n-1)],b=T[Math.min(RINGS-1,n+1)],l=Math.hypot(a.x-b.x,a.z-b.z)||1,w=Math.sin(n*.3-s.dist*8-now*1.5)*.09*Math.min(1,n/10);
    return{x:p.x-(a.z-b.z)/l*w,z:p.z+(a.x-b.x)/l*w}})}
function draw(s,i,now,o){s.up+=((o.m===2?1:o.m===3?.5:0)-s.up)*.2;const P2=s.pts=spine(s,o,now),pos=s.g.attributes.position,nor=s.g.attributes.normal;
  for(let r=0;r<RINGS;r++){const a=P2[Math.max(0,r-1)],b=P2[Math.min(RINGS-1,r+1)],len=Math.hypot(a.x-b.x,a.z-b.z)||1,sx=-(a.z-b.z)/len,sz=(a.x-b.x)/len,u=r/(RINGS-1),
      rad=Math.max(.006,(r<6?.085+r*.008:.135)*(u>.45?1-((u-.45)/.55)**1.6:1)),y=rad*.9+(r<12?(1-r/12)*(.09+s.up*.45):0);
    for(let k=0;k<=SIDES;k++){const q=k/SIDES*6.283,c=Math.cos(q),h=Math.sin(q),v=r*(SIDES+1)+k;pos.setXYZ(v,P2[r].x+sx*c*rad,y+h*rad*.85,P2[r].z+sz*c*rad);nor.setXYZ(v,sx*c,h,sz*c)}}
  pos.needsUpdate=nor.needsUpdate=true;
  s.head.position.set(P2[0].x,.17+s.up*.45,P2[0].z);s.jaw.rotation.z=-s.up*1.1;s.head.rotation.y=Math.atan2(-(P2[0].z-P2[5].z),P2[0].x-P2[5].x);
  s.tongue.visible=o.m<2&&(now*1.7+i*.5)%1<.45;s.tongue.rotation.y=Math.sin(now*34)*.25}
function grassSetup(){
  add(box(.8,3.43,2.6),'#b5825a',wallAt,1.72,0);add(box(1,.14,2.8),'#8f4a30',wallAt,3.48,0);block(wallAt-.55,wallAt+.55,3.55);   // too high from 2 boxes, needs a stack of 3
  const m=straw();
  hay=PILE.map((x,i)=>{const g=group(x,0,0),loose=new THREE.Group(),roll=new THREE.Group(),cube=new THREE.Group();g.add(loose,roll,cube);
    clump(loose,260,.45,.5,.62,STRAW,i*50);
    const r=add(tube(.32,.32,.7),'#d9b44a',0,0,0,roll);r.rotation.x=Math.PI/2;r.material=m;clump(roll,70,.3,.3,.25,STRAW,i*7).position.y=.22;
    bale(cube,.7,.66,.8,m);return{g,loose,roll,cube,q:block(-999,-999,.68)}});
  // thick dry grass behind and in front of the path (fewer blades on slow phones)
  for(let x=28.5,i=0;x<52;x+=1.9,i++){clump(group(x,0,-1.55),LOW?260:520,1.15,.6,.62,STRAW,i*61);clump(group(x+.7,0,1.25),LOW?150:300,1.1,.45,.32,STRAW,i*83+9)}
  // three show bales beside the road, only for looking at
  for(const[x,y]of[[36.9,.34],[37.75,.34],[37.32,1.02]]){const g=group(x,y,-1.9);bale(g,.8,.66,.8,m)}
  // the hidden hole: looks like more dry grass, a shade darker
  // the trap is only slightly visible: a dim patch of soil under loose dry grass
  {const g=group((HOLE[0]+HOLE[1])/2,0,0),disc=(r,c,y)=>{const m=add(new THREE.CircleGeometry(r,28),c,0,y,0,g);m.rotation.x=-Math.PI/2;m.scale.set(1,1.2,1)};
    disc(.6,'#9a6b42',.015);disc(.4,'#4a3020',.02);
    clump(g,130,.6,.7,.2,STRAW,777)}
  serpents=[0,1].map(serpent);doom=0;trapped=null;seen=0;lastAt=[P.x,F.x]}
// three boxes each: piles 0-2 are player 1's, piles 3-5 are player 2's
const OWNER=i=>i<3?0:1;
// stacking by hand: a box goes on top of a column in front of you, or starts a new one beside it
function spot(p){let x=Math.min(wallAt-.8,p.x+(p.face||1)*.85);
  const downs=S1.pile.map((v,k)=>k).filter(k=>S1.pile[k]===3);
  const near1=downs.slice().sort((a,b)=>Math.abs(S1.at[a]-x)-Math.abs(S1.at[b]-x))[0];
  if(near1!==undefined){const d=x-S1.at[near1];if(Math.abs(d)<.5)x=S1.at[near1];else if(Math.abs(d)<.8)x=S1.at[near1]+Math.sign(d)*.8}
  const lv=downs.filter(k=>Math.abs(S1.at[k]-x)<.4).length;
  const bad=lv>2||x>wallAt-.75||(x>HOLE[0]-.4&&x<HOLE[1]+.4)||Math.abs(p.x-x)<.45&&p.y<lv*BH+.5;
  return bad?null:{x,lv}}
const oldUse=use;use=function(who){const p=who===me?P:F,i=S1.carry[who];
  if(i>=0){
    if(S1.roll[who]<ROLL)return;                       // still rolling: walk forward
    const to=spot(p);if(to){S1.pile[i]=3;S1.at[i]=to.x;S1.lv[i]=to.lv;S1.carry[who]=-1;sfx('box')}
    return}
  // take the top box of the closest column, but not the one you are standing on
  let k=-1,best=9;S1.pile.forEach((v,n)=>{if(v!==3||OWNER(n)!==who)return;const d=Math.abs(S1.at[n]-p.x),top=S1.pile.some((u,j)=>u===3&&Math.abs(S1.at[j]-S1.at[n])<.4&&S1.lv[j]>S1.lv[n]);
    if(!top&&d<1.25&&p.y<S1.lv[n]*BH+.5){const score=d-S1.lv[n]*.01;if(score<best){best=score;k=n}}});
  if(k>=0)S1.roll[who]=ROLL;else if(p.y<.25){k=PILE.findIndex((x,n)=>OWNER(n)===who&&!S1.pile[n]&&Math.abs(p.x-x)<.6);if(k>=0)S1.roll[who]=0}
  if(k>=0){S1.pile[k]=1;S1.carry[who]=k;sfx('coin');return}
  oldUse(who)};
const oldTasks=tasks;tasks=function(dt,t){oldTasks(dt,t);if(!hay.length)return;
  const kid=[me?F:P,me?P:F],now=shared()/1000;
  if(host()&&playing)kid.forEach((p,w)=>{const moved=Math.abs(p.x-lastAt[w]);lastAt[w]=p.x;if(S1.carry[w]>=0&&moved<.5)S1.roll[w]=Math.min(ROLL,S1.roll[w]+moved)});
  hay.forEach((h,i)=>{const w=S1.carry.indexOf(i),v=S1.pile[i],made=v===3||w>=0&&S1.roll[w]>=ROLL;h.g.visible=true;
    h.loose.visible=v===0;h.roll.visible=v===1&&!made;h.cube.visible=made;
    h.q.solid=v===3;if(v===3){h.q.a=S1.at[i]-.39;h.q.b=S1.at[i]+.39;h.q.top=(S1.lv[i]+1)*BH}else h.q.a=h.q.b=-999;
    if(w>=0){const p=kid[w],f=p.face||1;const hx=x=>Math.abs(x-wallAt)<1&&p.y<3.4?(p.x<wallAt?Math.min(x,wallAt-.85):Math.max(x,wallAt+.85)):x;made?h.g.position.set(hx(p.x+f*.45),p.y+.45,.3):h.g.position.set(hx(p.x+f*.75),p.y,.1);h.cube.scale.setScalar(made?.75:1);h.roll.position.y=.32;h.roll.rotation.z=-p.x/.32}
    else{h.g.position.set(v===3?S1.at[i]:PILE[i],v===3?S1.lv[i]*BH:0,0);h.cube.scale.setScalar(1)}
    h.cube.position.y=.33});
  if(host()&&playing&&!doom)S1.snk.forEach((o,i)=>{
    const prey=kid.slice(0,2),hit=hunt(o,i,Math.min(dt,.05),prey);
    const fell=!hit&&kid.findIndex(p=>p.y<.2&&p.x>HOLE[0]+.1&&p.x<HOLE[1]-.1);
    if(hit||fell>=0){doom=performance.now()+800;freeze=.7;S1.bit++;S1.how=hit?'🐍 Snake bite!':'🕳️ Trap!';trapped=hit?null:kid[fell]}});
  if(S1.bit>seen){tone(120,.4,'sawtooth',.2,50)}seen=S1.bit;
  if(trapped&&doom)trapped.y-=dt*2.2;
  serpents.forEach((s,i)=>draw(s,i,now,S1.snk[i]))};
// death comes a moment after the bite or the fall, so you see what happened
const holeOrBite=()=>{if(!doom||performance.now()<doom-150)return false;doom=0;trapped=null;return true};
// once anyone is past the man with the cart, everyone restarts there, never back at the dogs
const oldStep=step;step=function(dt,t){oldStep(dt,t);
  if(mine()&&playing&&host()&&cpi<2&&[P,F].some(p=>p.x>=27.5)){reached(2);send({t:'cp',level,i:cpi})}};
const oldPass=step;step=function(dt,t){
  if(mine()&&playing&&host()&&!S1.shut&&S1.apples>=5&&Math.min(P.x,F.x)>28.6)S1.shut=true;
  oldPass(dt,t);if(!mine())return;
  // the cart is solid: nobody can walk into it
  for(const g of gates)if(g.keys[0]==='o'&&(g.clear??g.k)<.75){g.half=1;for(const p of[P,F])if(Math.abs(p.x-g.x)<1){p.x=g.x+(p.x<g.x?-1:1);p.vx=0;if(p===F)F.tx=F.x}}};
// no pop-up text anywhere in the game
document.head.append(Object.assign(document.createElement('style'),{textContent:'body>div[style*="z-index: 99;"]{display:none!important}'}));
const coil=i=>(shared()/1000+i*1.4)%3.4,crow=()=>shared()/1000%8; // 4.8s calm, 1.5s warning, 1.7s angry
const oldHurts=hurts;
hurts=function(p){if(oldHurts(p))return true;if(!mine())return false;
  if(holeOrBite(p))return true;
  const moved=p.px!==undefined&&Math.hypot(p.x-p.px,p.y-p.py)>.008&&Math.hypot(p.x-p.px,p.y-p.py)<.8;p.px=p.x;p.py=p.y;
  if(moved&&crow()>6.75&&p.x>124.4&&p.x<136.5){p.px=undefined;return true}
  return SNAKES.some((x,i)=>{const c=x-charge(i);return p.x>c-1.05&&p.x<c+.6&&p.y<.75})};
const oldMove=moveWorld;
moveWorld=function(dt,t){oldMove(dt,t);if(mine())gates.forEach(g=>{g.clear=g.clear===undefined||g.k<g.clear?g.k:Math.min(g.k,g.clear+dt*.5);g.door.position.y=g.y;g.act(g.clear)});if(mine())tasks(dt,t)};
// a fall after crossing keeps the boat on the far side
const oldRestart=restart;
restart=function(...a){oldRestart(...a);doom=0;trapped=null;if(mine())S1=Object.assign(JSON.parse(JSON.stringify(saved)),{shut:S1.shut,snk:newSnakes(),bit:S1.bit,how:S1.how,pile:S1.pile.map(v=>v>1?v:0),at:S1.at.slice(),lv:S1.lv.slice(),carry:[-1,-1],roll:[0,0],shakes:S1.shakes,fall:[],picked:{},hold:[0,0],egg:[0,0],lit:[0,0],rang:[0,0,0],last:-1,pumper:-1});if(mine()&&boat){S1.row=LEVELS[level].checks[cpi].x>DOCK?1:0;S1.last=-1}};
const next0=next;
next=function(n){
  if(n!==1||!mine())return next0(n);
  playing=false;S1.done=true;cine=performance.now();
  [0,1,2,3,4].forEach(i=>tone([523,659,784,880,1047][i],1.2,'sine',.1,0,i*.5));
  pending=()=>{pending=null;clearTimeout(timer);next0(n)};timer=setTimeout(()=>pending&&pending(),8000)};
const dusk=canvasTex(256,(g,s)=>{const q=g.createLinearGradient(0,0,0,s);q.addColorStop(0,'#141a4a');q.addColorStop(.6,'#8a4a7a');q.addColorStop(1,'#ffb070');g.fillStyle=q;g.fillRect(0,0,s,s)});
// time of day follows progress: morning, noon, golden evening, sunset
//        at   sky top    horizon    haze       sunlight   sun  fill  water tint
const DAY=[[0,  '#7fa8d8','#ffe0c0','#efdccd','#ffd3a0',.8, .92,'#fff1e4'],
           [.35,'#5d9fd6','#e8f4fb','#cfe3ea','#fff4dc',1,  1,  '#ffffff'],
           [.7, '#5f84c0','#ffdc96','#ead2a8','#ffc066',.95,.9, '#ffe6c4'],
           [1,  '#3f3a7a','#ff8a48','#d8906e','#ff8238',.78,.74,'#f4ac88']];
const skyC=document.createElement('canvas');skyC.width=4;skyC.height=256;
const daySky=new THREE.CanvasTexture(skyC);let dayAt=-1;
function daylight(d){
  const T=THEMES.village;let i=0;while(i<DAY.length-2&&d>DAY[i+1][0])i++;
  const A=DAY[i],B=DAY[i+1],k=(d-A[0])/(B[0]-A[0]),col=n=>new THREE.Color(A[n]).lerp(new THREE.Color(B[n]),k),num=n=>A[n]+(B[n]-A[n])*k;
  if(Math.abs(d-dayAt)>.004){dayAt=d;const g=skyC.getContext('2d'),q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,'#'+col(1).getHexString());q.addColorStop(.75,'#'+col(2).getHexString());g.fillStyle=q;g.fillRect(0,0,4,256);daySky.needsUpdate=true}
  scene.background=daySky;scene.fog.color.copy(col(3));sun.color.copy(col(4));sun.intensity=T.power*num(5);hemi.intensity=T.hemi*num(6);water.uniforms.uTint.value.copy(col(7));
  // the sun rises on the left, is high at noon and sets on the right
  things.sun.position.set(camX-15+30*d,10+6*Math.sin(Math.PI*d),-60);things.sun.material.color.copy(col(4))}
const render=gl.render.bind(gl);
let reveal=null,wideT=0,rowSeen=0;const strokes=[-9,-9];let paddles=null;
const paddle=()=>{const g=new THREE.Group();world.add(g);shine(tube(.03,.03,1.15),'#d9b071',0,-.28,0,g);shine(box(.22,.42,.05),'#b07a3c',0,-.95,0,g);shine(box(.18,.06,.07),'#6a4022',0,.3,0,g);return g};
gl.render=(s,c)=>{
  if(s===scene&&mine()&&things){const t=performance.now()/1000,k=cine?(performance.now()-cine)/1000:0;
    things.apples.forEach((m,i)=>{const a=S1.fall[i];m.position.set(a?a.x:0,a?a.y:-9,a?a.z:0)});
    things.tree.forEach((m,i)=>m.visible=!(S1.picked[i]>performance.now()));things.basket.forEach((m,i)=>m.visible=i<S1.apples);
    flies.forEach((b,i)=>b.fly.wings.forEach((w,n)=>w.rotation.x=(n&1?1:-1)*Math.sin(t*38+i+(n>>1))*.45));
    things.ducks.forEach((d,i)=>{const x=S1.ducks[i],to=host()?x:d.position.x+(x-d.position.x)*.25,moved=to-d.position.x;d.rotation.x=Math.abs(moved)>.001?Math.sin(t*11+i)*.14:0;d.position.x=to;d.position.y=x===DUCK_HOME?.02:Math.abs(Math.sin(t*9+i))*(Math.abs(moved)>.001?.08:0);d.position.z=x===DUCK_HOME?-1.8+i*.45:1.2;if(Math.abs(moved)>.001)d.rotation.y=moved>0?0:Math.PI});
    const now=performance.now();flies.forEach((b,i)=>{if(i>2)b.visible=false});leaves.forEach((l,i)=>{if(i>5)l.visible=false});
    things.bells.forEach((g,i)=>{const q=(now-S1.rang[i])/1000;g.rotation.z=q<2?Math.sin(q*11)*.4*(1-q/2):0});
    things.buds.forEach((h,i)=>h.scale.setScalar(S1.bell>i?1.15:.45));
    things.water.position.y=.2+S1.water*.3;things.handle.rotation.z=S1.pumper===1?.4:-.3;
    things.cows.forEach((c,i)=>{const h=c.home,d=Math.min(.05,t-(c.t||t));c.t=t;let x=c.position.x,z=c.position.z,head,face;
      if(i===1){c.k=S1.full?Math.min(1,c.k+d*.3):0;x=h.x+(PUMP+1.4-h.x)*c.k;z=h.z+(-2.3-h.z)*c.k;face=c.k===1?-Math.PI/2:c.k?Math.atan2(-.7,PUMP+1.4-h.x):Math.PI;head=c.k===1?-1.2+Math.sin(t*5)*.06:-.15}
      else{const graze=Math.sin(c.tau*.0+t*.35+i*2)>0;if(!graze){c.tau+=d;x=h.x+Math.sin(c.tau*.35)*1.6}face=Math.cos(c.tau*.35)>0?0:Math.PI;head=graze?-1+Math.sin(t*4+i)*.07:-.1}
      const step=Math.hypot(x-c.position.x,z-c.position.z),moving=step>.0005&&step<.2;c.position.set(x,0,z);
      c.amp+=((moving?1:0)-c.amp)*Math.min(1,d*5);if(moving)c.phase+=step*5;
      c.rotation.y+=Math.atan2(Math.sin(face-c.rotation.y),Math.cos(face-c.rotation.y))*Math.min(1,d*3);
      const p=c.phase,a=c.amp;c.legs.forEach((l,n)=>{const o=p+[0,3.14,4.71,1.57][n];l.rotation.z=Math.sin(o)*.32*a;c.knees[n].rotation.z=-Math.max(0,Math.cos(o))*.6*a});
      c.body.position.y=Math.abs(Math.sin(p))*.05*a+Math.sin(t*1.8+i)*.008;c.body.rotation.x=Math.sin(p)*.045*a;
      c.neck.rotation.z+=(head+Math.sin(p*2)*.09*a-c.neck.rotation.z)*Math.min(1,d*4);c.tail.rotation.x=Math.sin(t*2.6+i)*.4+Math.sin(p)*.2*a});
    if(things.cows[1].k===1)things.water.position.y=.44+Math.sin(t*7)*.012;
    const q=crow(),mad=q>6.3,warn=q>4.8,R=things.rooster;
    R.neck.rotation.z=mad?-.35+Math.sin(t*30)*.12:warn?.3:-1.3-Math.sin(t*12)*.15;
    R.scale.setScalar(mad?2.8:warn?2.5:2.2);R.position.y=mad?Math.abs(Math.sin(t*14))*.3:0;
    R.wings.forEach((w,i)=>w.rotation.x=(i?1:-1)*(mad?.9+Math.sin(t*28)*.6:warn?.35:0));
    R.traverse(m=>{if(m.material&&m.material.emissive)m.material.emissive.set(mad?'#8a0800':warn?'#4a2600':'#000')});
    things.alarm.visible=warn;things.alarm.children.forEach(m=>{m.material.color.set(mad?'#e81010':'#ffc400');m.material.emissive.set(mad?'#900':'#850')});things.alarm.scale.setScalar(1+Math.sin(t*(mad?16:7))*.15);
    const state=mad?2:warn?1:0;if(state>things.state&&P.x>123&&P.x<137.4){const v=state===2?.13:.07;
      (state===2?[0,.13,.26,.4]:[0,.16]).forEach((at,i)=>tone(i===3?820:560+i*40,i===3?.3:.07,'sawtooth',v,i===3?430:330,at))}things.state=state;
    water.uniforms.uT.value=t%1000;
    things.hens.forEach((g,i)=>g.neck.rotation.z=Math.sin(t*1.7+i*2)>0?-1.2-Math.sin(t*11)*.2:.1);
    things.boars.forEach((g,i)=>{const c=coil(i),run=charge(i),warn=c>1.6&&c<=2.2,away=c>2.8,body=g.children[0];
      body.position.set(-run/.95,run?Math.abs(Math.sin(t*22))*.07:0,0);body.rotation.z=warn?.14:0;g.head.rotation.z=warn?.35+Math.sin(t*28)*.08:run?.25:Math.sin(t*2)*.1;
      g.legs.forEach((l,n)=>l.rotation.z=run?Math.sin(t*24+(n>1?3.14:0)+n)*.7:warn&&n===0?Math.sin(t*18)*.8:0);
      g.dust.forEach((d,n)=>{const on=warn||(run&&!away);d.position.set(body.position.x+(warn?.45:.7)+n*.22,on?.1+((t*3+n*.3)%1)*.35:-9,(n-1.5)*.15);d.scale.setScalar(on?.05+((t*3+n*.3)%1)*.11:.01)})});
    things.clutch.forEach((m,i)=>m.visible=i<2-S1.eggs-S1.egg[0]-S1.egg[1]);things.laid.forEach((m,i)=>m.visible=i<S1.eggs);
    kids.forEach((kid,i)=>{const p=i===me?P:F,[l0,l1,a0,a1]=kid.limbs,item=S1.egg[i]?things.carry[i]:S1.hold[i]?things.held[i]:null;
      things.carry[i].position.y=things.held[i].position.y=-9;
      const lad=gates.find(g=>{const d=Math.abs(p.x-g.x);return g.climb&&g.clear>=.75&&d>.38&&d<1&&p.y>g.y+.03});
      if(lad){const q=(p.y-lad.y)/.3*Math.PI/2;kid.rotation.y=p.x<lad.x?Math.PI/2:-Math.PI/2;
        [a0,a1].forEach((a,n)=>{const r=Math.sin(q+n*Math.PI);a.rotation.set(-2.05-r*.5,0,0);a.joint.rotation.x=-.25-Math.max(0,-r)*1.1;a.fingers.rotation.x=-1.6});
        [l0,l1].forEach((l,n)=>{const r=Math.max(0,Math.sin(q+n*Math.PI+Math.PI));l.rotation.set(-.15-r*1.15,0,0);l.joint.rotation.x=.25+r*1.6;l.foot.rotation.x=-.1});
        kid.body.rotation.set(.1,0,0);kid.body.position.z=0}
      else if(item){[a0,a1].forEach((a,n)=>{a.rotation.set(-1.15,0,n?-.22:.22);a.joint.rotation.x=-.55});
        kid.updateMatrixWorld(true);const h=a0.joint.localToWorld(new THREE.Vector3(0,-.3,0)).add(a1.joint.localToWorld(new THREE.Vector3(0,-.3,0))).multiplyScalar(.5);
        item.position.set(h.x,h.y+.09,h.z)}});
    if(!things.paddles)things.paddles=[paddle(),paddle()];
    if(S1.row>rowSeen&&S1.last>=0)strokes[S1.last]=t;rowSeen=S1.row;
    kids.forEach((kid,i)=>{const p=i===me?P:F,pad=things.paddles[i],sit=aboard(p)&&p.y<.15;pad.visible=sit&&kid.visible;
      if(!sit)return;const[l0,l1,a0,a1]=kid.limbs,q=Math.min(1,(t-strokes[i])/.7),w=Math.sin(q*Math.PI*2);
      kid.position.y-=.24;kid.rotation.y=Math.PI/2;kid.body.rotation.set(.08+w*.22,0,0);kid.body.position.z=0;
      [l0,l1].forEach(l=>{l.rotation.set(-1.5,0,0);l.joint.rotation.x=1.35;l.foot.rotation.x=0});
      [a0,a1].forEach((a,n)=>{a.rotation.set(-1.05-w*.45,0,n?-.28:.28);a.joint.rotation.x=-.55+w*.3;a.fingers.rotation.x=-1.6});
      kid.updateMatrixWorld(true);const h=a0.joint.localToWorld(new THREE.Vector3(0,-.3,0)).add(a1.joint.localToWorld(new THREE.Vector3(0,-.3,0))).multiplyScalar(.5);
      pad.position.set(h.x,h.y,h.z+.18);pad.rotation.z=.35-w*.65});
    const cart=gates.find(g=>g.keys[0]==='o');
    if(cart){const k=cart.clear||0,ry=k*Math.PI/2,m=things.carter;m.position.set(cart.x+k*2.9-Math.sin(ry)*2.7,0,-k*2.3-Math.cos(ry)*2.7);m.rotation.y=ry-Math.PI/2}
    daylight(Math.max(0,Math.min(1,camX/(END-4))));disc.visible=false;
    things.birds.forEach((b,i)=>{const dir=hash(i+.7)<.5?-1:1,sp=1.2+hash(i+.1)*2.4,raw=hash(i)*90+dir*sp*t,x=camX+(((raw-camX)%90)+90)%90-45;
      b.position.set(x,3+hash(i+.3)*4+Math.sin(t*(.5+hash(i))+i*2)*.8,-5-hash(i+.5)*9+Math.sin(t*.3+i)*2);b.rotation.set(0,dir>0?0:Math.PI,Math.sin(t*.7+i)*.2);
      b.wings.forEach((w,n)=>w.rotation.x=(n?1:-1)*Math.sin(t*(7+hash(i)*5)+i)*.6)});
    things.people.forEach(g=>{const q=t*2+g.phase,j=g.job;g.torso.rotation.z=j==='cart'?-.15:j==='plant'?-1-Math.sin(q)*.15:j==='hoe'?-.35-Math.max(0,Math.sin(q*1.5))*.45:j==='sit'?0:-.3;
      g.arms.rotation.z=j==='cart'?.6:j==='hoe'?Math.sin(q*1.5)*-.8+.3:j==='plant'?.7+Math.sin(q*2)*.3:Math.sin(q*(j==='sit'?.4:2.5))*(j==='sit'?.1:.25)});
    field.map.offset.set(t*.012,Math.sin(t*.4)*.02);
    things.posts.forEach((l,i)=>l.material.emissive.set(cine||performance.now()-S1.lit[i]<(solo?8000:2500)?'#ff6a10':'#000'));
    things.sky.forEach((l,i)=>l.position.y=cine?Math.max(-2,(k-hash(i+.7)*3)*2.2)+Math.sin(t+i)*.2:-20);
    if(cine){scene.background=dusk;sun.intensity=Math.max(.35,.85-k*.1);c.position.set(camX,c.position.y,c.position.z+Math.min(k,4));c.lookAt(camX,1+Math.min(k,5),0)}
    else{const now=performance.now();let look=camX;
      gates.forEach(g=>{if(g.k>0&&!g.seen&&Math.abs(g.x-camX)<25)reveal={g,at:now};g.seen=g.k>0});
      wideT+=((!S1.full&&P.x>PUMP-4&&P.x<PUMP+9?4:0)-wideT)*.04;c.position.z+=wideT;
      if(reveal){const q=(now-reveal.at)/3200;if(q>=1)reveal=null;else{const w=Math.min(1,Math.sin(q*Math.PI)*1.8);look+=(reveal.g.x-camX)*w;c.position.x+=look-camX;c.position.z+=5*w}}
      c.position.y+=1.2;c.lookAt(look,camY+1.9,0)}}
  render(s,c)};
dusk.dispose=()=>{};
art[0]=(()=>{const c=document.createElement('canvas'),W=c.width=480,H=c.height=300,g=c.getContext('2d');let n=4242;const R=()=>(n=(n*16807)%2147483647)/2147483647;
  const grad=(y0,y1,a,b)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
  const dot=(x,y,r,col,a=1)=>{g.globalAlpha=a;g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1};
  const glow=(x,y,r,col)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
  const poly=(col,...p)=>{g.fillStyle=col;g.beginPath();p.forEach(v=>g.lineTo(...v));g.fill()};
  g.fillStyle=grad(0,210,'#2f5c9e','#ffd59a');g.fillRect(0,0,W,H);glow(120,92,150,'#fff0b8ee');dot(120,92,17,'#fff8dc');
  for(let k=0;k<60;k++)dot((k%5)*110+R()*80,20+(k%3)*22+R()*16,7+R()*18,'#fff',.08);
  const ridge=(base,amp,col)=>{let y=base;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=6){y+=(R()-.5)*amp+(base-y)*.08;g.lineTo(x,y)}g.lineTo(W,H);g.fillStyle=grad(base-amp,H,col,'#24452c');g.fill()};
  ridge(122,34,'#8b92b0');g.fillStyle=grad(100,200,'#0000','#ffd59a88');g.fillRect(0,90,W,110);ridge(158,22,'#5f8266');
  const pine=(x,y,h,col)=>{for(let k=0;k<5;k++){const t=y-h+k*h*.17,w=h*(.08+k*.05);poly(col,[x,t],[x+w,t+h*.3],[x-w,t+h*.3])}};
  for(let k=0;k<70;k++)pine(R()*W,184+R()*16,16+R()*24,'#284a33');
  g.fillStyle=grad(195,220,'#6f9a3c','#3d6228');g.fillRect(0,194,W,24);
  for(const[x,s]of[[210,.8],[275,1.1],[352,.9]]){const y=208,w=46*s,h=30*s;poly('#e9d9b8',[x,y],[x,y-h],[x+w,y-h],[x+w,y]);poly('#9a3f2a',[x-7,y-h],[x+w/2,y-h-26*s],[x+w+7,y-h]);
    for(const d of[.18,.62]){glow(x+w*d+5,y-h*.55,15,'#ffc85acc');g.fillStyle='#ffe29a';g.fillRect(x+w*d,y-h*.75,9*s,11*s)}}
  for(const x of[150,182,420]){poly('#5a3c28',[x-4,212],[x-2,180],[x+2,180],[x+4,212]);for(let i=0;i<170;i++){const a=R()*6.28,r=Math.sqrt(R());dot(x+Math.cos(a)*r*22,176+Math.sin(a)*r*18,2+R()*2,Math.sin(a)<-.2?'#8ab83c':'#3c6e26')}for(let i=0;i<6;i++)dot(x-15+R()*30,166+R()*22,2.6,'#d4261c')}
  g.fillStyle=grad(214,H,'#d9b98c','#0f2c3c');g.fillRect(0,214,W,86);
  for(let k=0;k<340;k++){const p=R(),y=217+p*p*80,w=6+p*34,x=R()*W;g.fillStyle=k%3?'#c4e4f0':'#06182a';g.globalAlpha=.15+R()*.3;g.fillRect(x,y,w,1+p*1.5)}
  for(let k=0;k<70;k++){g.fillStyle='#ffe0a8';g.globalAlpha=.3+R()*.5;g.fillRect(105+(R()-.5)*(20+k),217+k,4+R()*16,1.4)}g.globalAlpha=1;
  poly('#5d3a20',[262,252],[352,250],[336,268],[280,268]);poly('#b07a42',[262,252],[352,250],[348,255],[267,256]);
  for(let k=0;k<13;k++){const x=40+R()*400,y=30+R()*95,r=3+R()*4;glow(x,y,r*4,'#ffab3c99');poly('#ffc460',[x-r,y-r],[x+r,y-r],[x+r*.7,y+r],[x-r*.7,y+r])}
  for(const x of[12,40,446,472])pine(x,H-4-R()*24,120+R()*50,'#132a1c');
  const v=g.createRadialGradient(240,150,120,240,150,320);v.addColorStop(0,'#0000');v.addColorStop(1,'#0009');g.fillStyle=v;g.fillRect(0,0,W,H);
  return c.toDataURL('image/jpeg',.9)})();
build(0);cards();
})();

// ---------- Map 1, before and among the apple trees: a food shop and two guard dogs ----------
(()=>{
// Food goes in the bag (one slot each). Tap it to hold it: dogs hold back for 7 seconds. Press ✋ to feed (quiet for 30 seconds).
const SHOP=1.5,COST=1,QUIET=30000,WAIT=7000,CALM=5000,mine=()=>level===0;
const MINX=3.5,MAXX=25.8,MINZ=-3.2,MAXZ=1.6,SEE=6;   // their ground ends at the man holding the cart (x 26.5)
const HOMES=[[8,-1.8],[17,-2.2]];
let dogs=[],held=false,heldAt=0,friendAt=0,hand=null,calm=0,sent=0;
const say=text=>{const d=document.createElement('div');d.textContent=text;d.style.cssText='position:fixed;top:24%;left:0;right:0;z-index:99;text-align:center;font:700 20px system-ui;color:#fff;text-shadow:0 2px 8px #000;pointer-events:none';document.body.append(d);setTimeout(()=>d.remove(),2200)};
const M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85});
function part(g,geo,c,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(geo,M(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;g.add(m);return m}
const ball=()=>new THREE.SphereGeometry(1,20,14),box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),rod=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,12);
const joint=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
function food(){const g=new THREE.Group();part(g,ball(),'#a4512a',0,0,0,.14,.1,.1);part(g,box(.18,.04,.04),'#f4ead6',.19,0,0);part(g,ball(),'#f4ead6',.29,0,0,.045,.045,.045);return g}
function shop(){const g=new THREE.Group();g.position.set(SHOP,0,-2.4);world.add(g);
  for(const x of[-1.2,1.2])for(const z of[-.5,.4])part(g,box(.12,2.4,.12),'#6e4a28',x,1.2,z);
  part(g,box(2.6,.14,1),'#8a5f34',0,.9,.1);part(g,box(2.5,.7,.1),'#7a5230',0,.5,.55);
  for(let i=0;i<9;i++)part(g,box(.3,.09,1.4),i%2?'#f4ead6':'#2f8f4e',-1.2+i*.3,2.45,0);
  for(let i=0;i<8;i++){const f=food();f.position.set(-.95+(i%4)*.55,1.07+(i>3?.17:0),i>3?-.05:.3);g.add(f)}
  const c=document.createElement('canvas');c.width=256;c.height=76;const q=c.getContext('2d');q.fillStyle='#5a3418';q.fillRect(0,0,256,76);q.fillStyle='#ffe9b0';q.font='700 36px sans-serif';q.textAlign='center';q.fillText('FOOD  🪙 '+COST,128,52);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.53),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));sign.position.set(0,2.05,.48);g.add(sign)}
// fur painted in code: thousands of short hairs over the coat colour
function coat(base,a,b){const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.fillStyle=base;q.fillRect(0,0,256,256);
  for(let i=0;i<5200;i++){const x=Math.random()*256,y=Math.random()*256;q.strokeStyle=i%2?a:b;q.globalAlpha=.25+Math.random()*.4;q.lineWidth=1;q.beginPath();q.moveTo(x,y);q.lineTo(x-5-Math.random()*7,y+2+Math.random()*3);q.stroke()}
  const t=new THREE.CanvasTexture(c);return new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.012,roughness:.9})}
function dog([x,z],i){const g=new THREE.Group(),dark='#140f0d';
  const fur=i?coat('#3a2e28','#14100e','#6e5848'):coat('#b07a42','#6e4422','#e0b27a'),light=i?coat('#9a7048','#6a4a30','#c9a070'):coat('#e8c898','#c09a68','#fff0d4'),
    saddle=i?coat('#1c1715','#000000','#3a302a'):coat('#4a3020','#1e120a','#8a5a32'),shine=new THREE.MeshStandardMaterial({color:'#0c0908',roughness:.2});
  const add=(to,geo,m,px,py,pz,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,typeof m==='string'?M(m):m);o.position.set(px,py,pz);o.scale.set(sx,sy,sz);o.castShadow=true;to.add(o);return o};
  // a smooth tapered limb: a rod with rounded ends
  const limb=(to,m,r1,r2,h,px,py)=>{add(to,rod(r1,r2,h),m,px,py,0);add(to,ball(),m,px,py+h/2,0,r1,r1,r1);add(to,ball(),m,px,py-h/2,0,r2,r2,r2)};
  // tufts that break up the smooth outline of chest, neck, haunch and tail
  const tuft=(to,m,px,py,pz,rx,ry,rz,n,len)=>{for(let k=0;k<n;k++){const u=k*2.4,v=Math.acos(1-2*(k+.5)/n),nx=Math.sin(v)*Math.cos(u),ny=Math.cos(v),nz=Math.sin(v)*Math.sin(u);
    const o=add(to,new THREE.ConeGeometry(.018,len,4),m,px+nx*rx,py+ny*ry,pz+nz*rz);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(nx-1.4,ny*.5,nz).normalize());o.castShadow=false}};
  const body=joint(g,0,0,0);
  // body: a deep chest, a narrow waist and strong hips
  add(body,ball(),fur,.22,.57,0,.26,.27,.2);add(body,ball(),fur,-.04,.58,0,.3,.19,.16);add(body,ball(),fur,-.3,.57,0,.21,.21,.18);
  add(body,ball(),saddle,-.05,.66,0,.38,.13,.165);add(body,ball(),light,.31,.5,0,.18,.2,.16);add(body,ball(),light,0,.47,0,.3,.11,.12);
  tuft(body,light,.34,.5,0,.15,.18,.14,46,.09);tuft(body,fur,-.32,.56,0,.2,.2,.17,44,.08);tuft(body,saddle,0,.66,0,.36,.12,.15,50,.07);
  limb(body,fur,.1,.16,.26,.43,.74);body.children[body.children.length-3].rotation.z=-.75;tuft(body,fur,.42,.74,0,.12,.14,.13,36,.085);
  const collar=add(body,new THREE.TorusGeometry(.128,.024,10,28),'#b71c1c',.47,.79,0);collar.rotation.set(Math.PI/2,-.75,0);
  add(body,ball(),'#f2c230',.58,.71,0,.032,.038,.032);
  const head=joint(body,.56,.93,0);
  add(head,ball(),fur,0,0,0,.165,.155,.145);add(head,ball(),fur,.05,-.055,0,.13,.095,.125);
  for(const s of[-1,1])add(head,ball(),light,.09,-.05,s*.07,.09,.065,.055);
  limb(head,light,.052,.078,.19,0,0);{const m=head.children.slice(-3);m[0].position.set(.19,-.035,0);m[0].rotation.z=-Math.PI/2;m[1].position.set(.095,-.035,0);m[2].position.set(.285,-.035,0)}
  add(head,ball(),saddle,.17,.005,0,.13,.035,.05);add(head,ball(),shine,.315,-.015,0,.043,.038,.055);
  for(const s of[-1,1]){add(head,ball(),dark,.352,-.018,s*.024,.008,.011,.012);
    for(let k=0;k<5;k++){const w=add(head,rod(.0016,.0016,.11),'#f4ead8',.23+k*.014,-.06-(k%2)*.012,s*.1);w.rotation.x=s*(1.25+k*.08);w.castShadow=false}
    add(head,ball(),dark,.128,.038,s*.092,.038,.03,.022);add(head,ball(),'#5a3008',.14,.038,s*.103,.026,.023,.014);add(head,ball(),shine,.15,.038,s*.111,.014,.015,.008);add(head,ball(),'#ffffff',.158,.047,s*.116,.005,.005,.004);
    add(head,ball(),fur,.125,.072,s*.094,.05,.016,.028).rotation.z=-.2;add(head,ball(),light,.12,.1,s*.07,.026,.016,.02);
    const ear=joint(head,-.045,.11,s*.095);ear.rotation.set(s*.28,0,.12);
    add(ear,new THREE.ConeGeometry(.07,.2,14),saddle,0,.08,0,.55,1,1);add(ear,new THREE.ConeGeometry(.045,.14,14),'#b5796a',.022,.065,0,.4,1,1)}
  add(head,rod(.004,.004,.14),dark,.23,-.083,0).rotation.x=Math.PI/2;
  const jaw=joint(head,.06,-.09,0);add(jaw,ball(),light,.1,-.025,0,.135,.032,.062);add(jaw,ball(),'#3a1012',.11,-.002,0,.11,.008,.052);add(jaw,ball(),'#e8707c',.16,.004,0,.085,.012,.038);
  for(const t of[-.042,.042]){add(head,new THREE.ConeGeometry(.012,.05,8),'#fffdf4',.24,-.095,t).rotation.z=Math.PI;add(jaw,new THREE.ConeGeometry(.01,.035,8),'#fffdf4',.19,.01,t)}
  for(let k=-3;k<=3;k++)add(head,ball(),'#fffdf4',.27-Math.abs(k)*.004,-.084,k*.011,.006,.009,.005);
  const legs=[];for(const[lx,s]of[[.27,1],[.27,-1],[-.3,1],[-.3,-1]]){const rear=lx<0,hip=joint(body,lx,.52,s*.125);
    add(hip,ball(),fur,rear?-.01:0,-.02,0,rear?.11:.08,rear?.15:.12,.065);limb(hip,fur,.056,.038,.24,0,-.14);
    const knee=joint(hip,0,-.26,0);limb(knee,light,.038,.028,.2,0,-.1);
    add(knee,ball(),light,.03,-.215,0,.08,.043,.062);
    for(const t of[-.039,-.013,.013,.039]){add(knee,ball(),light,.09,-.228,t,.026,.022,.014);add(knee,new THREE.ConeGeometry(.007,.028,5),dark,.12,-.238,t).rotation.z=-1.9}
    hip.knee=knee;legs.push(hip)}
  const tail=joint(body,-.48,.65,0);let q=tail;for(let k=0;k<6;k++){const n=joint(q,k?-.075:0,0,0);n.rotation.z=k?-.16:-.45;
    const r=.05-k*.006;add(n,rod(r*.85,r,.09),k>4?light:fur,-.038,0,0).rotation.z=Math.PI/2;tuft(n,k>4?light:fur,-.04,0,0,r,r,r,12,.085-k*.006);q=n}
  window.TwinTrekCharacter.weld(g);   // merge the small pieces so phones do not lag
  g.position.set(x,0,z);g.scale.setScalar(1.12);world.add(g);
  return{g,body,head,jaw,legs,tail,home:[x,z],tx:x,tz:z,x,z,r:0,mode:0,quiet:0,next:0,bark:0}}
// real recorded barks: set 0 for the tan dog, set 1 (deeper) for the dark dog
// CC0 recordings from freesound.org: ipears1 (118072), davidmenke (231762)
const BARKS=['data:audio/mpeg;base64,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',
'data:audio/mpeg;base64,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qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/+3LEowPN4JMVLODBwAAANIAAAASqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqg==',
'data:audio/mpeg;base64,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',
'data:audio/mpeg;base64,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'];
const clips=[[],[]];let asked=false;
function loadBarks(){if(asked||typeof ac==="undefined"||!ac)return;asked=true;BARKS.forEach((src,k)=>fetch(src)
  .then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>ac.decodeAudioData(b,ok,no)))
  .then(buf=>{clips[k>>1][k&1]=buf}).catch(()=>{asked=false}))}
let turn=0;
function woof(v,p=1,i=0){if(S.sound===false)return;try{ac.resume()}catch{}if(!ac||ac.state!=='running'||v<=0)return;loadBarks();
  const set=clips[i].filter(Boolean);if(!set.length)return synthWoof(v,p);   // until the recordings arrive
  const n=ac.createBufferSource(),g=ac.createGain();n.buffer=set[turn++%set.length];
  n.playbackRate.value=.94+Math.random()*.12;g.gain.value=.9*v;n.connect(g).connect(ac.destination);n.start()}
// backup bark made in code: two rough voices pushed hard, shaped by a mouth that opens and closes, plus breath
let rough=null;
function synthWoof(v,p=1){try{ac.resume()}catch{}if(!ac||ac.state!=='running'||v<=0)return;const t=ac.currentTime;
  if(!rough){rough=new Float32Array(1024);for(let i=0;i<1024;i++)rough[i]=Math.tanh((i/512-1)*4)}
  const sh=ac.createWaveShaper(),mouth=ac.createBiquadFilter(),top=ac.createBiquadFilter(),g=ac.createGain();sh.curve=rough;
  mouth.type='bandpass';mouth.Q.value=2.2;mouth.frequency.setValueAtTime(450*p,t);mouth.frequency.exponentialRampToValueAtTime(1150*p,t+.05);mouth.frequency.exponentialRampToValueAtTime(520*p,t+.2);
  top.type='lowpass';top.frequency.value=3200;
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.8*v,t+.012);g.gain.exponentialRampToValueAtTime(.25*v,t+.11);g.gain.exponentialRampToValueAtTime(.001,t+.24);
  for(const[type,f]of[['sawtooth',190],['square',97]]){const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f*p,t);o.frequency.exponentialRampToValueAtTime(f*2.1*p,t+.04);o.frequency.exponentialRampToValueAtTime(f*.8*p,t+.22);o.connect(sh);o.start(t);o.stop(t+.25)}
  sh.connect(mouth).connect(top).connect(g).connect(ac.destination);
  grit(.06,.5*v,'bandpass',1500*p,1);grit(.16,.18*v,'bandpass',700*p,3,.02)}
const barks=(v,n,p=1,i=0)=>{for(let k=0;k<n;k++)setTimeout(()=>woof(v,p*(k%2?.93:1),i),k*330)};
// one bark, played on both phones at the same moment, quieter the farther this player is
function voice(i,kind,p){const d=dogs[i];if(!d||!playing)return;const loud=Math.max(0,1-Math.abs(d.x-P.x)/14);if(!loud)return;
  if(kind===1)barks(loud,3,p,i);else if(kind===2){if(S.sound!==false)growl(loud);barks(loud*.6,1,p*.9,i)}else barks(loud*.65,2,p,i)}
function growl(v){tone(95,.5,'sawtooth',.12*v,75);grit(.45,.14*v,'lowpass',320,1)}
// each character has its own food; it is never shared with the friend
let stock=[0,0],owner=0;
const count=()=>stock[me]||0;
const hold=v=>{if(held===v)return;held=v;heldAt=performance.now();send({t:'holding',level,v})};
Bag.add(()=>mine()?Array(count()).fill('🍖 Food'):[]);
Bag.use(item=>{if(!mine()||!item.startsWith('🍖'))return;hold(!held);say(held?'🍖 Feed the dog within 7 seconds':'Food put back');return true});
function buy(){if(Bag.full())return say('Your bag is full');
  // a player with too few coins gets it free, so nobody is stuck at the start
  const cost=S.coins>=COST?COST:0;
  S.coins-=cost;S.add-=cost;stock[me]=count()+1;sfx('coin');save();hud();Bag.show();say(cost?'🍖 Food added to your bag':'🍖 Free food added to your bag')}
const feed=i=>{const d=dogs[i];if(d)d.quiet=performance.now()+QUIET};
const oldAct=act;act=function(){if(mine()&&playing&&freeze<=0){
    if(held&&count()){const i=dogs.findIndex(d=>Math.hypot(d.x-P.x,d.z)<2.3&&d.quiet<performance.now());
      if(i>=0){feed(i);stock[me]=count()-1;hold(false);save();Bag.show();sfx('button');send({t:'feed',level,i});return}}
    if(Math.abs(P.x-SHOP)<1.6&&P.y<1)return buy()}
  oldAct()};
const oldLink=connect;connect=function(...a){oldLink(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(!mine()||m.level!==level)return;
  if(m.t==='feed')feed(m.i);
  else if(m.t==='bark')voice(m.i,m.k,m.p);
  else if(m.t==='holding')friendAt=m.v?performance.now():0;
  else if(m.t==='dogs'&&!solo&&me)m.d.forEach(([x,z,r,mode],i)=>{if(dogs[i])Object.assign(dogs[i],{tx:x,tz:z,r,mode})})})};
function reset(){calm=performance.now()+CALM;dogs.forEach(d=>{[d.x,d.z]=d.home;d.tx=d.x;d.tz=d.z;d.mode=0;d.next=0})}
const oldBuild=build;build=function(n){stock=[0,0];dogs=[];held=false;friendAt=0;hand=null;oldBuild(n);if(!mine())return;loadBarks();shop();dogs=HOMES.map(dog);reset();hand=food();hand.visible=false;world.add(hand)};
const oldRestart=restart;restart=function(a){oldRestart(a);held=false;friendAt=0;reset()};
// the host decides where the dogs go, so both phones see the same thing
function think(d,i,dt,now){
  if(d.quiet>now){d.mode=3;return}
  const kidsNow=[{p:P,at:held?heldAt:0},{p:F,at:solo?0:friendAt}].slice(0,solo?1:2);
  const near=now<calm?null:kidsNow.filter(k=>k.p.x>MINX-1&&k.p.x<MAXX+.4&&k.p.y<2&&Math.hypot(k.p.x-d.x,d.z)<SEE).sort((a,b)=>Math.abs(a.p.x-d.x)-Math.abs(b.p.x-d.x))[0];
  let gx,gz,speed,stop=.12;
  if(near){const waiting=near.at&&now-near.at<WAIT;gx=near.p.x+(i?.25:-.25);gz=0;speed=waiting?1.6:2.7;stop=waiting?1.35:.12;d.mode=waiting?2:1}
  else{if(now>d.next){d.next=now+1800+Math.random()*3000;d.gx=MINX+Math.random()*(MAXX-MINX);d.gz=MINZ+Math.random()*(MAXZ-MINZ)}gx=d.gx;gz=d.gz;speed=1.2;d.mode=0}
  gx=Math.max(MINX,Math.min(MAXX,gx));const dx=gx-d.x,dz=gz-d.z,len=Math.hypot(dx,dz);
  if(len>stop){const go=Math.min(len-stop,speed*dt);d.x+=dx/len*go;d.z+=dz/len*go;d.r=Math.atan2(-dz,dx)}
  else{if(near)d.r=Math.atan2(-(0-d.z),near.p.x-d.x);else d.mode=4}}
const oldStep=step;step=function(dt,t){oldStep(dt,t);if(!mine()||!dogs.length)return;
  const now=performance.now(),host=solo||!me;
  // switching child on one phone: put the food away and show that child's own bag
  if(owner!==me){owner=me;hold(false);Bag.show()}
  if(held&&!count())hold(false);
  if(hand){hand.visible=held;if(held){const h=kids[me].limbs[2].fingers;h.updateWorldMatrix(true,false);h.getWorldPosition(hand.position);hand.position.z+=.1}}
  dogs.forEach((d,i)=>{const ox=d.g.position.x,oz=d.g.position.z;
    if(host){if(playing&&freeze<=0)think(d,i,dt,now);d.tx=d.x;d.tz=d.z}
    else{const k=Math.min(1,dt*12);d.x+=(d.tx-d.x)*k;d.z+=(d.tz-d.z)*k}
    const moved=Math.hypot(d.x-ox,d.z-oz)/Math.max(dt,.001),go=moved>.2,run=moved>2,sit=d.quiet>now;
    d.g.position.set(d.x,go?Math.abs(Math.sin(t*(run?11:7)))*(run?.08:.025):0,d.z);
    let turn=d.r-d.g.rotation.y;turn=Math.atan2(Math.sin(turn),Math.cos(turn));d.g.rotation.y+=turn*Math.min(1,dt*9);
    d.body.rotation.z=sit?.38:0;d.body.position.y=sit?-.12:0;
    d.legs.forEach((l,n)=>{const q=t*(run?15:8)+[0,Math.PI,Math.PI,0][n]+(run&&n>1?.8:0),rear=n>1;
      l.rotation.z=sit?(rear?1.25:-.38):go?Math.sin(q)*(run?.75:.42):0;l.knee.rotation.z=sit?(rear?-1.9:0):go?-Math.max(0,Math.cos(q))*.8:0});
    d.body.scale.z=1+Math.sin(t*(run?14:sit?2.2:3.5)+i)*.022;   // breathing
    d.tail.rotation.y=Math.sin(t*(sit?11:4)+i)*(d.mode===1?.1:.5);
    d.head.rotation.z=d.mode===4?-.55+Math.sin(t*5)*.06:d.mode===2?-.15:Math.sin(t*1.7+i)*.08;d.head.rotation.y=d.mode===0?Math.sin(t*.9+i*2)*.35:0;
    d.jaw.rotation.z=d.mode===1?-.25-Math.abs(Math.sin(t*9))*.35:sit||run?-.2-Math.abs(Math.sin(t*7))*.1:0;
    // the host chooses when each dog barks and tells the friend, so both hear it together
    if(host&&playing&&!sit&&now>d.bark){const kind=d.mode===1?1:d.mode===2?2:0,p=+((i?.82:1.05)*(.93+Math.random()*.14)).toFixed(2);
      d.bark=now+(kind===1?1000+Math.random()*400:kind===2?1200:2600+Math.random()*2800);voice(i,kind,p);send({t:'bark',level,i,k:kind,p})}
    const safe=now<calm||sit||held&&now-heldAt<WAIT;
    if(playing&&freeze<=0&&!safe&&P.y<.9&&Math.hypot(d.x-P.x,d.z)<.65){barks(1,2,1,i);calm=now+CALM;die()}});
  if(host&&!solo&&now-sent>100){sent=now;send({t:'dogs',level,d:dogs.map(d=>[+d.x.toFixed(2),+d.z.toFixed(2),+d.r.toFixed(2),d.quiet>now?3:d.mode])})}};
})();
