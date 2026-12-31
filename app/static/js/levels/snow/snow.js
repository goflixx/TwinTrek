// Map 5: Frostbite Lake. Task 1 (co-op): hold the ice bridge for each other.
// Task 2: skate across the breaking lake while the yeti chases.
(()=>{
const MAX=9.5,ACC=8,YV=7.2,LEAD=7.5,CHASE=32;   // walk first; the yeti attacks from here
const SL=[98,160];   // long sit-and-slide, after the small river
const SNOWEND=CHASE+2;   // plain snow ground up to here
const YSTOP=88;   // the yeti stops at the river bank
const DEER=39,DZ=-8;       // the yeti is eating here, beside the path
const L=course('Frostbite Lake','snow',k=>{
  k.ground(96,0);k.gap(3);k.ground(81);   // small river to jump at 90        // one crack, then a long unbroken run
  k.check(101.3);k.check(4);                          // half way, and just before the icebergs
  [1.4,2.5,1.7,2.4,1.5].forEach((gap,i)=>{k.gap(gap);k.stone(2.1,0,{vy:.18,ph:i*1.7})});   // near, long, near...
  k.gap(2.2);k.ground(60)});
L.noDoor=true;L.door=L.end-46;L.reach=-1;window.TwinTrekLevels.push(L);   // the map goes on past the arch
THEMES.snow=Object.assign({},THEMES.day,{top:'#132a4e',low:'#8fb0d0',fog:'#9db8d2',sun:'#e8f1ff',power:.75,hemi:.75,under:'#6f8598'});
const floes=L.p.filter(q=>q.t==='g'),SHORE=floes[floes.length-1].a,mine=()=>LEVELS[level]===L;
const FINAL=174;   // where the ice ends and the yeti can't follow
// [floe, distance from its start, kind]. mound and slush slow you, spike kills, icicle falls
const OB=[['mound',4],['log',28],['stone',55],['tree',67]].map(([t,x])=>({t,x}));
const BERG=['bob','drift','rise'];
function bergs(dt,t){for(const o of OB){if(!BERG.includes(o.t)||!o.m)continue;let z=0;
  if(o.t==='bob')o.h=.95+.3*Math.sin(t*1.8);
  else if(o.t==='drift'){o.h=1.15;z=Math.sin(t*1.2)*3.4}
  else{if(P.x>o.x-13&&P.x<o.x+4)o.drop+=dt;o.h=-.4+1.6*Math.min(1,o.drop*1.6)}
  o.z=z;o.m.position.set(o.x,o.h,z);o.m.rotation.y=o.t==='drift'?t*.5:0}}
function berg(m,kind){const pale=mat5('#eefaff',{emissive:'#35536a',shininess:120}),blue=mat5('#7fcbe8',{emissive:'#12465e',transparent:true,opacity:.92,shininess:150});
  const lump=(mt,r,x,y,z,sx,sy,sz)=>{const q=add(new THREE.DodecahedronGeometry(r),mt,x,y,z,m);q.scale.set(sx,sy,sz);return q};
  // the top of every berg is at y=0, so what you see is what you can hit
  lump(blue,.8,0,-1.15,0,1.15,.9,1.5);
  if(kind==='bob'){add(C(.55,1.5,5),pale,-.1,-.75,0,m);add(C(.35,1,5),blue,.4,-.9,.5,m);add(C(.3,.8,4),pale,-.45,-.85,-.6,m)}
  else if(kind==='drift'){lump(pale,.7,0,-.55,0,1,.8,1.1);lump(blue,.35,.3,-.3,.4,1,.9,1)}
  else for(let i=0;i<5;i++)add(C(.22,1.1+(i%2)*.4,4),i%2?pale:blue,-.5+i*.25,-.55-(i%2?0:.2),(i%3-1)*.5,m)}
let see=0,v=0,yx=0,run=false,crossed=false,g,snow,yeti,trail=[],shake=0,clock=0,blades=[],waiting=false,critters=[],whales=[],aurora=[],smoke=[],throwing=0;
const ATK=[];   // the yeti no longer throws ice   // where the yeti's ice boulders land
const R=n=>{const q=Math.sin(n*91.7)*43758.5;return q-Math.floor(q)};
const mat5=(c,o={})=>new THREE.MeshPhongMaterial(Object.assign({color:c,flatShading:true},o));
const add=(geo,m,x,y,z,p=g)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;p.add(q);return q};
const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d),C=(r,h,n=8)=>new THREE.ConeGeometry(r,h,n),S=r=>new THREE.SphereGeometry(r,10,8);
function iceTex(){const c=document.createElement('canvas'),q=c.getContext('2d');c.width=c.height=256;
  q.fillStyle='#a9d3e6';q.fillRect(0,0,256,256);
  for(let i=0;i<90;i++){q.fillStyle=`rgba(255,255,255,${.04+R(i)*.14})`;q.beginPath();q.arc(R(i+1)*256,R(i+2)*256,4+R(i+3)*26,0,7);q.fill()}
  q.strokeStyle='rgba(255,255,255,.75)';
  for(let i=0;i<22;i++){let x=R(i+9)*256,y=R(i+19)*256;q.lineWidth=.5+R(i)*1.4;q.beginPath();q.moveTo(x,y);for(let k=0;k<6;k++){x+=R(i*7+k)*44-22;y+=R(i*5+k+3)*44-22;q.lineTo(x,y)}q.stroke()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(.16,.16);return t}
const skew=z=>z*.35+Math.sin(z*.8)*1.1,riverA=q=>q.a===93,riverB=q=>q.b===90;
function floe(q,n,ice,edge){   // one stretch of the frozen lake, shore to shore; its ragged ends are the cracks. top at y=0
  const pts=[],J=k=>R(n*13+k)*.55,Z0=-19.5,Z1=10,N=16;
  for(let i=0;i<=N;i++){const z=Z0+(Z1-Z0)*i/N;pts.push([q.b-J(i)+(riverB(q)?skew(z):0),z])}
  for(let i=N;i>=0;i--){const z=Z0+(Z1-Z0)*i/N;pts.push([q.a+J(i+40)+(riverA(q)?skew(z):0),z])}
  const s=new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z)));
  add(new THREE.ExtrudeGeometry(s,{depth:.7,bevelEnabled:false}),[ice,edge],0,-.7,0).rotation.x=-Math.PI/2;}
// winter woodland: bare branching trees, birches and ragged spruces, joined into a few meshes so phones stay fast
function forest(end){
  const parts={},up=new THREE.Vector3(0,1,0),m=new THREE.Matrix4(),q=new THREE.Quaternion();
  let n=0;const r=()=>R(++n*3.17);
  const put=(col,geo,pos,quat,sc)=>{const g2=geo.index?geo.toNonIndexed():geo.clone();g2.applyMatrix4(m.compose(pos,quat,sc));(parts[col]||=[]).push(g2)};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),one=V(1,1,1);
  const limb=new THREE.CylinderGeometry(.62,1,1,5,1,true).translate(0,.5,0),clump=new THREE.IcosahedronGeometry(1,0);
  function branch(from,dir,len,rad,depth,bark){
    q.setFromUnitVectors(up,dir);put(bark,limb,from,q,V(rad,len,rad));
    const tip=from.clone().addScaledVector(dir,len);
    if(depth<2&&Math.abs(dir.y)<.9)put('#f2f7fc',clump,from.clone().addScaledVector(dir,len*.6).add(V(0,rad,0)),q.identity(),V(len*.22,rad*.9,rad*1.8));   // snow lying on the branch
    if(!depth)return;
    for(let k=0;k<3;k++){const d=dir.clone().add(V(r()*1.8-.9,r()*.9-.2,r()*1.2-.6)).normalize();
      branch(k?from.clone().addScaledVector(dir,len*(.45+r()*.5)):tip,d,len*(.6+r()*.2),rad*.55,depth-1,bark)}}
  for(let i=0;i<185;i++){const x=-18+i*(end+44)/185+r()*3,z=-21-r()*12,h=.75+r()*.7,base=V(x,-.2,z),kind=r();
    if(kind<.3)branch(base,V(r()*.2-.1,1,0).normalize(),2.1*h,.2*h,3,'#4a3b32');
    else if(kind<.48){branch(base,V(r()*.16-.08,1,0).normalize(),2.9*h,.11*h,2,'#d9d6cc');   // birch
      for(let k=0;k<4;k++)put('#33302c',limb,V(x,(.4+k*.6+r()*.2)*h,z),q.identity(),V(.115*h,.07,.115*h))}
    else{put('#3d2d24',limb,base,q.identity(),V(.16*h,4.6*h,.16*h));   // ragged spruce with drooping boughs
      for(let k=0;k<26;k++){const t=k/26,a=k*2.4+r(),len=(1.35-t*1.1)*h*(.7+r()*.6),dir=V(Math.cos(a),-.25-r()*.2,Math.sin(a)).normalize(),
          mid=V(x,(.8+t*3.8)*h,z).addScaledVector(dir,len*.5);
        q.setFromUnitVectors(V(1,0,0),dir);put(k%3?'#1f3a35':'#2c4a40',clump,mid,q,V(len*.62,.13*h,len*.28));
        if(r()<.6)put('#e6eff6',clump,mid.clone().add(V(0,.13*h,0)),q,V(len*.42,.08*h,len*.2))}}
    if(i%3==0)for(let k=0;k<4;k++)put('#e9f1f8',clump,V(x+r()*3-1.5,-.3,z+2+r()),q.identity(),V(.5+r()*.6,.3+r()*.3,.6))}
  for(const[col,list]of Object.entries(parts)){const out=new THREE.BufferGeometry();
    for(const a of['position','normal']){const d=new Float32Array(list.reduce((t,x)=>t+x.attributes[a].array.length,0));let o=0;
      for(const x of list){d.set(x.attributes[a].array,o);o+=x.attributes[a].array.length}out.setAttribute(a,new THREE.BufferAttribute(d,3))}
    add(out,mat5(col,{emissive:'#0c141d'}),0,0,0).castShadow=false}}
// one continuous mountain range: layered noise gives ridges, shoulders and valleys instead of separate spikes
function range(end){
  const hash=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)},
    noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),
      L1=(p,q,t)=>p+(q-p)*t;return L1(L1(hash(i,j),hash(i+1,j),a),L1(hash(i,j+1),hash(i+1,j+1),a),b)},
    W=end+190,D=48,geo=new THREE.PlaneGeometry(W,D,Math.round(W/1.6),32).rotateX(-Math.PI/2),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),t=(D/2-z)/D;let f=0,amp=1,fr=.035;
    for(let o=0;o<5;o++){const v=noise(x*fr+o*9,z*fr);f+=(o<3?1-Math.abs(v*2-1):v)*amp;amp*=.5;fr*=2.1}
    p.setY(i,Math.max(0,Math.pow(f/1.94,2.2)*34*Math.sin(Math.min(1,t*1.25)*Math.PI*.62)))}
  geo.computeVertexNormals();
  const nr=geo.attributes.normal,col=[],haze=new THREE.Color('#8fb0d0'),rock=new THREE.Color('#56667c'),snowC=new THREE.Color('#f2f7fd'),c=new THREE.Color();
  for(let i=0;i<p.count;i++){const y=p.getY(i),cover=Math.min(1,Math.max(0,(nr.getY(i)-.5)*3.2+(y-12)*.03+noise(p.getX(i)*.4,p.getZ(i)*.4)-.5));
    c.copy(rock).lerp(snowC,cover).lerp(haze,Math.max(.12,.8-y/11));col.push(c.r,c.g,c.b)}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  add(geo,new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#111c2b'}),end/2,-1.2,-58).castShadow=false}
// a ball of body with shaggy fur strands that hang down and sweep back
function furry(p,r,x,y,z,sx,sy,sz,n){
  const fur=mat5('#e4ebf0',{flatShading:false}),m=add(new THREE.SphereGeometry(r,18,14),fur,x,y,z,p);m.scale.set(sx,sy,sz);
  if(!n)return m;
  const h=new THREE.InstancedMesh(new THREE.ConeGeometry(.05,.3,3).translate(0,.15,0),mat5('#ffffff',{emissive:'#141c24'}),n),
    o=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),d=new THREE.Vector3();
  for(let i=0;i<n;i++){const v=1-2*(i+.5)/n,q=Math.sqrt(1-v*v),a=i*2.39996,cx=Math.cos(a)*q,cz=Math.sin(a)*q;
    o.position.set(x+cx*r*sx*.94,y+v*r*sy*.94,z+cz*r*sz*.94);d.set(cx*.6-.55,v*.6-.75,cz*.6).normalize();o.quaternion.setFromUnitVectors(up,d);
    o.scale.setScalar(.6+R(i+n)*.8);o.updateMatrix();h.setMatrixAt(i,o.matrix);h.setColorAt(i,new THREE.Color(['#f4f7f8','#dde5ea','#c3cfd8','#ebe7da'][R(i*3)*4|0]))}
  p.add(h);return m}
function makeYeti(){const y=new THREE.Group(),skin=mat5('#5d7488',{flatShading:false}),black=mat5('#141a22'),
    horn=mat5('#b9a47e'),tooth=mat5('#fffdf2'),eye=new THREE.MeshBasicMaterial({color:'#ff2a14'});
  const ball=(r,m,x,h,z,sx=1,sy=1,sz=1,p=y)=>{const q=add(new THREE.SphereGeometry(r,14,10),m,x,h,z,p);q.scale.set(sx,sy,sz);return q};
  furry(y,.9,-.35,1.75,0,1.1,.95,.9,520);furry(y,1.05,.25,2.35,0,1,1.05,1.05,750);   // hips and a huge chest
  furry(y,.52,.95,3.15,0,1,1,1,240);
  ball(.38,skin,1.32,3.08,0,.6,1,1);ball(.2,skin,1.5,2.96,0,1,.8,1.2);ball(.08,black,1.69,3.02,0);   // face and nose
  for(const k of[-1,1]){ball(.075,black,1.5,3.22,k*.17);ball(.045,eye,1.57,3.22,k*.17);
    ball(.14,skin,1.47,3.34,k*.17,.8,.45,1.3).rotation.x=k*.35;   // angry brow
    const h=add(C(.14,.55,8),horn,.85,3.68,k*.36,y);h.rotation.set(k*.6,0,.25)}
  const jaw=y.jaw=new THREE.Group();jaw.position.set(1.28,2.86,0);y.add(jaw);
  ball(.24,black,.2,-.04,0,.9,.45,1,jaw);ball(.25,skin,.18,-.14,0,1,.45,1.05,jaw);
  for(const k of[-1,1]){add(C(.035,.18,6),tooth,1.6,2.82,k*.14,y).rotation.x=Math.PI;add(C(.04,.16,6),tooth,.38,.04,k*.15,jaw)}
  y.limbs=[[-.55,1.45,.55,0],[-.55,1.45,-.55,1],[.45,2.6,1.1,1],[.45,2.6,-1.1,0]].map(([x,h,z,o],n)=>{
    const a=new THREE.Group(),arm=n>1;a.position.set(x,h,z);a.o=o;a.arm=arm;y.add(a);
    furry(a,.36,0,-.35,0,1,1.7,1,170);
    const low=new THREE.Group();low.position.set(0,arm?-.85:-.65,0);low.rotation.z=a.bend=arm?.35:-.15;a.add(low);a.low=low;
    furry(low,arm?.34:.29,0,-.45,0,1,1.7,1,150);
    const foot=arm?-1.15:-.95;ball(.27,skin,.12,foot,0,1.3,.65,1.1,low);
    for(const k of[-1,0,1])add(C(.05,.24,5),black,.5,foot-.06,k*.15,low).rotation.z=-1.9;
    return a});
  const blood=mat5('#8e1418',{shininess:60}),stain=(x,h,z,r,p=y,sx=1,sy=1,sz=1)=>ball(r,blood,x,h,z,sx,sy,sz,p);
  for(const[x,h,z,r]of[[1.66,2.9,.08,.09],[1.62,2.86,-.12,.08],[1.55,2.78,.16,.07],[1.45,3.02,.25,.06]])stain(x,h,z,r);
  for(const[x,h,z,r]of[[1.12,2.55,.62,.17],[1.25,2.25,.4,.2],[.95,2.0,.85,.13],[1.3,2.6,.1,.14],[.55,2.45,1.12,.1]])stain(x,h,z,r,y,.7,1.5,.7);
  stain(.34,-.08,0,.13,jaw,1,.6,1.4);y.limbs.slice(2).forEach(a=>stain(.2,-1.1,.12,.2,a.low,1.3,.8,1.1));
  y.puffs=Array.from({length:22},()=>add(new THREE.SphereGeometry(.22,6,5),mat5('#ffffff',{transparent:true,opacity:.7,depthWrite:false}),0,0,0,y));
  y.scale.setScalar(1.05);return y}
// a dome of separate snow blocks, with a low entrance tunnel and warm light inside
function igloo(x,z,r){const tones=['#f7fbff','#e3eef8','#d3e3f1'].map(c=>mat5(c,{emissive:'#1b2836'}));
  add(new THREE.SphereGeometry(r*.97,20,10,0,Math.PI*2,0,Math.PI/2),mat5('#8ea9c2'),x,0,z);   // shadow in the joints
  for(let row=0;row<6;row++){const a=row*.235,n=Math.max(6,Math.round(20*Math.cos(a))),step=Math.PI*2/n;
    for(let i=0;i<n;i++)add(new THREE.SphereGeometry(r,4,3,i*step+row*step/2,step*.93,Math.PI/2-a-.22,.21),tones[(i+row*2)%3],x,0,z)}
  add(new THREE.SphereGeometry(r,16,4,0,Math.PI*2,0,.17),tones[0],x,0,z);
  const t=r*.42,tun=add(new THREE.CylinderGeometry(t,t,r*.6,12,1,false,Math.PI/2,Math.PI),tones[1],x,0,z+r);tun.rotation.x=Math.PI/2;
  add(new THREE.TorusGeometry(t,.13,6,14,Math.PI),tones[0],x,0,z+r*1.3);
  add(new THREE.CircleGeometry(t*.8,16,0,Math.PI),new THREE.MeshBasicMaterial({color:'#ffb347'}),x,.02,z+r*1.31)}
let waters=[],foam=[],spray=[];
function waterTex(base,rx,ry){const c=document.createElement('canvas'),q=c.getContext('2d');c.width=c.height=256;q.fillStyle=base;q.fillRect(0,0,256,256);
  for(let i=0;i<260;i++){const x=R(i)*256,y=R(i+300)*256,l=8+R(i+7)*34;q.strokeStyle=`rgba(${i%5?'150,215,245':'255,255,255'},${.1+R(i+11)*.35})`;q.lineWidth=.6+R(i+2)*2;
    for(const d of[-256,0]){q.beginPath();q.moveTo(x+d,y);q.quadraticCurveTo(x+d+l/2,y-3-R(i)*4,x+d+l,y);q.stroke()}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t}
function snowLand(white,end){
  add(B(SNOWEND+6,.7,32),white,(SNOWEND-6)/2,-.32,-7);
  for(let i=0;i<70;i++){const d=add(S(.3+R(i+4)*.9),white,-5+R(i)*SNOWEND,0,-4-R(i+9)*14);d.scale.y=.2}
  add(B(FINAL-SL[1],.7,32),white,(FINAL+SL[1])/2,-.32,-7);
  const spots=[];
  for(let x=-4,i=0;x<FINAL-3;x+=3.4,i++){   // trees close to the road, and a few small ones in front
    if(Math.abs(x-DEER)<6||(x>YSTOP-1&&x<95)||(x>SL[0]-4&&x<SL[1]+3))continue;
    spots.push([x+R(i+21)*1.5,-4.6-R(i+22)*2,.55+R(i+23)*.4,false]);
    if(i%3===0)spots.push([x+1.7,4.6+R(i+24),.3+R(i+25)*.15,false])}
  for(let x=-16,i=0;x<end+30;x+=2.6,i++){
    const land=x<SNOWEND||x>SHORE+2,z=land?-10-R(i)*9:-15-R(i)*4;
    if(!(Math.abs(x-DEER)<5||Math.abs(x-L.door)<4))spots.push([x+R(i+1)*1.6,z,.7+R(i+2)*.7,!land]);
    if(land&&i%2)spots.push([x+1.3,-19-R(i+3)*3,1+R(i+4)*.6,false])}
  for(const[x,z,h,isle]of spots)if(isle){const q=add(S(1.1*h),white,x,-.8,z);q.scale.y=.35}
  const tree=(geo,col,y)=>{const m=new THREE.InstancedMesh(geo,mat5(col,{emissive:'#0c141d'}),spots.length),o=new THREE.Object3D();
    spots.forEach(([x,z,h,isle],i)=>{o.position.set(x,(isle?-.5:0)+y*h,z);o.scale.setScalar(h);o.rotation.y=R(i)*6;o.updateMatrix();m.setMatrixAt(i,o.matrix)});
    m.frustumCulled=false;g.add(m)};
  tree(new THREE.CylinderGeometry(.14,.2,1,6),'#4a3226',.5);
  [[1.15,1.5,1.35],[.9,1.3,2.15],[.62,1.15,2.9]].forEach(([r,h,y])=>{tree(C(r,h,9),'#1f4a3c',y);tree(C(r*.68,h*.55,9),'#f4f9ff',y+h*.25)});
  const flow=add(new THREE.PlaneGeometry(end+140,70),mat5('#ffffff',{map:waterTex('#1a5576',(end+140)/14,5),transparent:true,opacity:.35,depthWrite:false,shininess:220,specular:'#ffffff'}),end/2,-.82,-14);
  flow.rotation.x=-Math.PI/2;flow.castShadow=false;waters.push(flow);
  foam=[];for(const x of[90,93,SHORE])for(let i=0;i<22;i++){const q=add(S(.12+R(i+x)*.22),mat5('#eefaff',{transparent:true,opacity:.75,emissive:'#3a5a6a'}),x+(x===90?.4:-.4)+(x===SHORE?0:skew(-14+i)),-.8,-14+i);q.scale.y=.25;q.bx=q.position.x;foam.push(q)}}
function scenery(snowM){
  aurora=[['#4dffb0',17,0],['#6ab8ff',21,2],['#b98bff',25,4]].map(([col,h,ph])=>{const q=new THREE.PlaneGeometry(90,6,60,1),
    s=new THREE.Mesh(q,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.22,depthWrite:false,fog:false,side:THREE.DoubleSide}));
    s.position.set(0,h,-55);s.ph=ph;g.add(s);return s});
  smoke=[];
  for(const[x,z,r]of[[-9.3,-6,2.6],[-14.5,-9.5,2],[L.door+14,-7,2.7]])igloo(x,z,r);
  floes.slice(1,-1).forEach((q,n)=>{const x=q.b+2.5;   // frozen waterfall behind each gap
    for(let i=0;i<11;i++){const h=4+R(n*11+i)*5;add(C(.45,h,6),mat5('#bfe8fb',{transparent:true,opacity:.85,shininess:140}),x-2.5+i*.5,7-h/2,-19).rotation.x=Math.PI}
    add(B(7,1.6,2),snowM,x,7.4,-19.5)});}
// snow animals. All face +x, so turning them round is one rotation
function animal(kind){const a=new THREE.Group(),ball=(m,r,x,y,z,sx=1,sy=1,sz=1,p=a)=>{const q=add(S(r),m,x,y,z,p);q.scale.set(sx,sy,sz);return q};
  a.legs=[];const legs=(m,w,h,dx,dz)=>{for(const x of[-dx,dx])for(const z of[-dz,dz]){const l=new THREE.Group();l.position.set(x,h,z);a.add(l);add(B(w,h,w),m,0,-h/2,0,l);a.legs.push(l)}};
  if(kind==='deer'){const coat=mat5('#8a6446'),pale=mat5('#e8ddcd'),horn=mat5('#d9c29a'),dark=mat5('#241a14');
    ball(coat,.55,0,1.25,0,1.6,1,.8);ball(pale,.3,-.82,1.3,0);add(B(.3,.8,.3),coat,.75,1.65,0,a).rotation.z=-.5;
    ball(coat,.27,1.05,2.05,0,1.4,1,.9);ball(dark,.08,1.43,2,0);legs(dark,.14,1,.55,.25);
    for(const z of[-.17,.17]){add(B(.07,.7,.07),horn,.9,2.55,z*1.5,a).rotation.set(z*2,0,.3);
      for(const[x,y]of[[.95,2.6],[.82,2.85]])add(B(.05,.35,.05),horn,x,y,z*2.2,a).rotation.z=-.8}}
  else if(kind==='hare'){const fur=mat5('#ffffff',{emissive:'#2a3540'}),dark=mat5('#1c2127');
    ball(fur,.3,0,.34,0,1.25,1,.9);ball(fur,.2,.33,.62,0);ball(fur,.11,-.4,.42,0);ball(dark,.035,.5,.66,.11);
    for(const z of[-.08,.08]){ball(fur,.07,.27,.96,z,.8,3.2,1);ball(dark,.05,.26,1.17,z)}legs(fur,.09,.18,.18,.14)}
  else if(kind==='bear'){const fur=mat5('#f3efe2',{flatShading:false,emissive:'#26282c'}),dark=mat5('#1b1d20');
    ball(fur,.62,0,1.05,0,1.7,1,1);ball(fur,.52,-.55,1.15,0);ball(fur,.34,1.05,1.3,0,1.1,1,.95);ball(fur,.18,1.4,1.2,0,1.4,.85,.9);ball(dark,.075,1.65,1.23,0);
    for(const z of[-.24,.24]){ball(fur,.11,.93,1.62,z);ball(dark,.04,1.33,1.4,z*.7)}legs(fur,.3,.78,.65,.32)}
  else if(kind==='walrus'){const hide=mat5('#9a6a58',{flatShading:false}),pale=mat5('#c99a86'),tusk=mat5('#fff8e6'),dark=mat5('#241712');
    ball(hide,.7,-.3,.5,0,1.7,.8,1);ball(hide,.5,.55,.9,0,1,1.2,1);ball(hide,.33,.85,1.45,0);ball(pale,.22,1.12,1.32,0,.9,.8,1.3);
    for(const z of[-.13,.13]){add(C(.055,.6,6),tusk,1.2,.98,z,a).rotation.x=Math.PI;ball(dark,.045,1.1,1.58,z*1.6);ball(hide,.3,.6,.12,z*5,1.3,.3,.8);ball(hide,.3,-1.55,.14,z*2.5,1.2,.3,.7)}}
  else if(kind==='seal'){const coat=mat5('#aab6c0',{flatShading:false}),dark=mat5('#1b222a');
    ball(coat,.36,0,.32,0,2,.85,.95);ball(coat,.27,.66,.62,0);ball(coat,.14,.9,.57,0,1.1,.8,1.1);ball(dark,.045,1.05,.6,0);
    for(const z of[-.15,.15]){ball(dark,.04,.84,.74,z);ball(coat,.18,.3,.1,z*2.6,1.2,.25,.7);ball(coat,.18,-.85,.2,z,1.3,.3,.7)}}
  else{const fur=mat5('#e9eef4',{emissive:'#202a36'}),dark=mat5('#20262e');
    ball(fur,.32,0,.58,0,1.6,.9,.8);ball(fur,.23,.55,.8,0);add(C(.11,.3,6),fur,.82,.74,0,a).rotation.z=-Math.PI/2;ball(dark,.05,.97,.74,0);
    for(const z of[-.13,.13]){add(C(.09,.24,4),fur,.52,1.08,z,a);ball(dark,.035,.73,.85,z)}
    ball(fur,.2,-.75,.68,0,2.2,1,1).rotation.z=-.35;legs(fur,.1,.4,.3,.14)}
  return a}
function owl(){const a=new THREE.Group(),white=mat5('#f7f9fb',{emissive:'#39424e'}),eye=mat5('#ffc21a',{emissive:'#6a4a00'});
  add(S(.34),white,0,0,0,a).scale.set(1.3,.9,.9);add(S(.25),white,.4,.18,0,a);for(const z of[-.1,.1])add(S(.05),eye,.62,.22,z,a);
  a.wings=[-1,1].map(d=>{const w=new THREE.Group();a.add(w);add(B(.5,.05,1.15),white,-.05,0,d*.68,w);add(B(.3,.04,.6),white,-.2,0,d*1.5,w);return w});return a}
// the lake's surprise: an orca leaps out of each crack as you skate up to it
function orca(){const a=new THREE.Group(),black=mat5('#111a24',{flatShading:false,shininess:120,specular:'#8fc4ff'}),white=mat5('#f4f8fb',{flatShading:false});
  const ball=(m,x,y,z,sx,sy,sz)=>add(new THREE.SphereGeometry(1,16,12),m,x,y,z,a).scale.set(sx,sy,sz);
  ball(black,0,0,0,1.9,.72,.65);ball(white,.25,-.22,0,1.45,.56,.67);for(const z of[-.54,.54])ball(white,1.15,.17,z,.3,.14,.1);
  add(C(.36,1.1,4),black,-.1,.98,0,a).rotation.z=.35;add(C(.34,1.2,8),black,-2.1,0,0,a).rotation.z=Math.PI/2;
  for(const z of[-.45,.45]){ball(black,-2.75,0,z,.35,.08,.55);ball(black,.55,-.45,z*1.6,.5,.09,.4)}
  return a}
function wildlife(){critters=[];whales=[];
  // [kind, x, z, how far it walks, speed, size]
  [['walrus',54,-9,0,0,1],['walrus',57.5,-11,0,0,.8],['seal',83,-7.5,0,0,1],['seal',86,-9,0,0,.85],
   ['deer',108,-14,7,.4,1],['deer',111,-16,6,.35,.9],['deer',105,-17,5,.3,.7],['fox',134,-8,8,1.3,1],['hare',163,-7,5,1.4,1],['hare',166,-8.5,4,1.1,.85]]
  .forEach(([kind,x,z,len,speed,size],i)=>{const m=animal(kind);m.scale.setScalar(size);g.add(m);critters.push({m,kind,x,z,len,speed,k:i*1.7})});
  const o=owl();g.add(o);critters.push({m:o,kind:'owl',k:0,x:70});
  floes.slice(1,2).forEach((q,i)=>{const x=(floes[i].b+q.a)/2,m=orca();m.visible=false;g.add(m);
    const splash=Array.from({length:28},()=>add(S(.14),mat5('#e8f8ff',{emissive:'#5a7688'}),x,-3,-9));whales.push({m,x,splash,t:0,done:false})})}
function live(now,dt){
  for(const c of critters){const m=c.m;
    if(c.kind==='owl'){const w=now*.35+c.k;m.position.set(c.x+Math.sin(w)*11,6+Math.sin(w*2.3),-10+Math.cos(w)*3);m.rotation.y=Math.cos(w)>0?0:Math.PI;
      m.wings.forEach((q,i)=>q.rotation.x=(i?-1:1)*Math.sin(now*5+c.k)*.55);continue}
    if(!c.len){m.position.set(c.x,0,c.z);m.rotation.y=c.k%2?-.5:-2.4;m.rotation.z=Math.max(0,Math.sin(now*.9+c.k))*.08;continue}   // resting
    const u=(now*c.speed+c.k)%(c.len*2),fwd=u<c.len,hop=c.kind==='hare'?Math.abs(Math.sin(now*6+c.k))*.45:0;
    m.position.set(c.x+(fwd?u:c.len*2-u),hop,c.z);m.rotation.y=fwd?0:Math.PI;
    m.legs.forEach((l,i)=>l.rotation.z=Math.sin(now*c.speed*5+c.k+(i===1||i===2?Math.PI:0))*.4)}
  for(const w of whales){const near=w.x-P.x;
    if(!w.done&&near<11&&near>0){w.done=true;w.t=.001}
    if(near>18)w.done=false;   // back at the checkpoint: it can leap again
    if(!w.t)continue;w.t+=dt;const k=w.t/2.1;
    w.m.visible=k<1;w.m.position.set(w.x-2.2+k*4.4,-2.6+Math.sin(Math.min(1,k)*Math.PI)*6.2,-9);w.m.rotation.z=Math.cos(k*Math.PI)*1.1;
    w.splash.forEach((d,i)=>{const end=i%2,u=w.t-(end?1.75:.12),a=i*2.4;d.visible=u>0&&u<.9;
      if(d.visible)d.position.set(w.x+(end?1.7:-1.7)+Math.cos(a)*u*(1+i%5*.5),-.3+u*(5+i%4)-9*u*u,-9+Math.sin(a)*u*2)});
    if(w.t>2.8)w.t=0}}
function make(){
  g=new THREE.Group();world.add(g);
  const ice=new THREE.MeshPhongMaterial({map:iceTex(),shininess:110,specular:'#ffffff'}),edge=mat5('#6fa9c6',{emissive:'#0d2a38'}),
    white=mat5('#f3f8fc',{flatShading:false,emissive:'#2a3540'}),rock=mat5('#66788c'),spike=mat5('#d5f2ff',{transparent:true,opacity:.9,shininess:120}),end=L.end;
  floes.forEach((q,i)=>{if(q.a<SHORE)floe(q,i,ice,edge)});
  add(B(end+60-SHORE,1.4,32),white,(SHORE+end+60)/2,-.7,-7);add(B(30,1.4,32),white,-21,-.7,-7);   // both shores
  add(B(end+90,1.4,22),white,end/2,-.71,-30);   // far shore, where the woodland stands
  const water=add(new THREE.PlaneGeometry(end+140,70,240,36),mat5('#ffffff',{map:waterTex('#0d3a55',(end+140)/9,8),shininess:160,specular:'#bfe4ff',flatShading:false}),end/2,-.95,-14);water.rotation.x=-Math.PI/2;
  waters=[water];
  for(let i=0;i<260;i++){const x=-20+R(i)*(end+50),far=i%3;
    if(far)add(new THREE.CylinderGeometry(.4+R(i+1)*1.6,.6+R(i+1)*1.8,.18,6),i%2?ice:white,x,-.86,-7-R(i+2)*15).rotation.y=R(i+3)*6;
    else{const s=add(S(.5+R(i+4)*1.8),white,x,-.4,-21-R(i+5)*4);s.scale.y=.4}}
  forest(end);range(end);
  for(let i=0;i<30;i++){const d=add(S(3+R(i)*3),white,-20+i*9.5,-1,-33-R(i+2)*3);d.scale.y=.3}   // snow banks join trees to the hills
  OB.forEach((o,i)=>{o.hit=false;o.drop=0;const m=o.m=new THREE.Group();m.position.x=o.x;g.add(m);
    if(BERG.includes(o.t)){berg(m,o.t);m.scale.set(1.3,1,1.3);if(o.t!=='drift')pool(o.x);m.position.y=o.t==='rise'?-.4:1}
    else if(o.t==='mound'){for(const[x,r]of[[-.3,.42],[.25,.55],[.6,.3]])add(S(r),white,x,r*.45,0,m).scale.y=.85;add(new THREE.DodecahedronGeometry(.34),spike,0,.5,.4,m)}
    else if(o.t==='slush'){for(let k=0;k<14;k++)add(S(.28+R(k)*.2),mat5('#7d9cab'),-1.3+k*.2,0,-1+R(k+i)*2,m).scale.y=.25}
    else if(o.t==='spike'){for(let k=0;k<7;k++)add(C(.17,.7+R(k)*.45,5),spike,-.45+R(k+2)*.9,.4,-.8+k*.27,m).rotation.z=R(k+4)*.4-.2}
    else if(o.t==='stone'){const st=mat5('#66788c');add(new THREE.DodecahedronGeometry(.6),st,0,.3,0,m);add(new THREE.DodecahedronGeometry(.45),st,.2,.22,-1.1,m);add(new THREE.DodecahedronGeometry(.4),st,-.1,.2,1,m);add(S(.3),white,0,.75,0,m).scale.y=.4}
    else if(o.t==='tree'){const bark=mat5('#4a3226');add(new THREE.CylinderGeometry(.36,.46,5.2,9),bark,0,.42,-.6,m).rotation.x=Math.PI/2;
      for(let k=0;k<7;k++){const z=-2.8+k*.7;add(S(.3),white,0,.78,z,m).scale.set(1,.35,1.3);add(C(.09,.8,5),bark,(k%2?.35:-.35),.7,z,m).rotation.z=k%2?-1:1}
      for(let k=0;k<3;k++)add(C(.6-k*.14,.8,8),mat5('#1f4a3c'),0,.45,-3.3-k*.45,m).rotation.x=-Math.PI/2}
    else if(o.t==='wall'){for(let row=0;row<3;row++)for(let k=0;k<6;k++)add(B(.6,.34,.82),mat5((k+row)%2?'#f7fbff':'#d3e3f1',{emissive:'#1b2836'}),0,.18+row*.36,-3+k*.86+(row%2)*.2,m)}
    else if(o.t==='log'){add(new THREE.CylinderGeometry(.34,.38,2.6,9),mat5('#5c3b22'),0,.34,-.2,m).rotation.x=Math.PI/2;
      for(const z of[-1,-.2,.6]){add(S(.2),white,0,.66,z,m).scale.y=.5;add(C(.07,.5,5),mat5('#4a2f1b'),.25,.65,z,m).rotation.z=-.8}}
    else if(o.t==='crack'){const dark=new THREE.MeshBasicMaterial({color:'#04131f'});add(B(1.3,.03,3),dark,0,.02,-.2,m);
      for(let k=0;k<9;k++){const c=add(C(.12,.5,3),spike,k%2?.75:-.75,.08,-1.6+k*.35,m);c.rotation.z=k%2?-1.2:1.2}}
    else{m.position.y=5.6;add(C(.45,2,6),spike,0,0,0,m).rotation.x=Math.PI;add(B(1.6,.6,1.2),white,0,1.2,0,m)}});
  for(const z of[-1.6,1])add(new THREE.CylinderGeometry(.16,.2,3.4,8),mat5('#6e4a28'),L.door,1.7,z-.4);   // exit arch
  add(B(.5,.35,3.4),white,L.door,3.55,-.7);for(const z of[-1.2,-.7,-.2])add(S(.17),new THREE.MeshBasicMaterial({color:'#ffd978'}),L.door,3.1,z);
  scenery(white);snowLand(white,end);slide();lakeIce();broken();floating();wildlife();
  yeti=makeYeti();g.add(yeti);
  const meal=animal('deer');meal.position.set(DEER+1.2,.35,DZ);meal.rotation.set(1.45,.3,0);g.add(meal);
  for(let i=0;i<9;i++){const d=add(S(.12+R(i)*.2),mat5('#8e1418'),DEER+.4+R(i+2)*1.4-.7,.02,DZ+R(i+5)*1.2-.6);d.scale.y=.08}
  ATK.forEach(a=>{a.rock=add(new THREE.DodecahedronGeometry(.6),mat5('#cfefff',{shininess:140,emissive:'#1b4a66'}),a.x,.45,0);});
  const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=32;const d=x.createRadialGradient(16,16,0,16,16,16);d.addColorStop(0,'#fff');d.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=d;x.fillRect(0,0,32,32);
  const map=new THREE.CanvasTexture(c);
  snow=[[1500,.16],[260,.34]].map(([n,size])=>{const p=[];for(let i=0;i<n;i++)p.push((R(i+size)-.5)*46,R(i+1)*16-1,-16+R(i+2)*23);
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    const s=new THREE.Points(q,new THREE.PointsMaterial({map,size,transparent:true,depthWrite:false}));s.frustumCulled=false;g.add(s);return s});
  blades.forEach(b=>b.parent?.remove(b));
  blades=kids.map(k=>{const b=new THREE.Group();k.add(b);for(const z of[-.17,.17])add(B(.75,.07,.05),mat5('#dfe6ee',{shininess:120}),.05,.02,z,b);return b})}
const chasing=()=>run&&!crossed&&P.x<YSTOP;
let joined=false;
const together=()=>run&&Math.max(P.x,F.x)<SL[1]+2;   // once either child is past the slide, stay separate   // solo: both move as one from the yeti attack to the end of the slide
const oldBuild=build;build=function(n){blades.forEach(b=>b.visible=false);g=null;oldBuild(n);if(!mine())return;
  world.children.forEach(o=>{if(!coins.includes(o))o.visible=false});river.visible=false;make();reset();
};
function attack(dt){
  const lead=Math.max(P.x,solo?P.x:F.x);throwing=0;
  for(const a of ATK){
    if(!a.t){if(a.x>lead&&a.x-lead<14){a.t=.001;sfx('fall')}else continue}
    a.t+=dt;const k=Math.min(1,Math.max(0,(a.t-.35)/.7));
    if(a.t<.7)throwing=1;
    a.rock.visible=true;
    a.rock.position.set(yx+(a.x-yx)*k,k<1?4*(1-k)+.45*k+Math.sin(k*Math.PI)*3:.45,0);
    if(k<1)a.rock.rotation.z-=dt*9;else if(!a.landed){a.landed=true;shake=Math.max(shake,.4)}
    if(a.landed&&!a.hit&&Math.abs(P.x-a.x)<.75&&P.y<.8){   // tripped: the yeti pounces closer
      sfx('fall');return true}}}
function reset(){joined=false;see=cpi>0?9:0;throwing=0;ATK.forEach(a=>{a.t=0;a.hit=a.landed=false;a.rock.visible=false});const c=L.checks[cpi];run=cpi>0;crossed=run&&c.x>YSTOP;waiting=run&&!crossed;v=0;if(run&&solo)F.x=F.tx=P.x-.9;yx=Math.min(YSTOP-2,(run?c.x:CHASE)-LEAD);trail=[];OB.forEach(o=>{o.hit=false;o.drop=0;if(!BERG.includes(o.t))o.m.position.y=o.t==='icicle'?5.6:0})}
const oldRestart=restart;restart=function(a){oldRestart(a);if(mine()&&g)reset()};
// broken ice: one side has caved in, tilt the phone to skate on the other side. side -1 = tilt left, 1 = tilt right
const BROKEN=[];   // no broken-ice water patches
let lean=0,side=0,hopY=0,camBlend=0;
addEventListener('deviceorientation',e=>{const a=screen.orientation?.angle??window.orientation??0,
  r=a===90?e.beta:a===270||a===-90?-e.beta:e.gamma;if(r!=null)lean=r<-12?-1:r>12?1:0});
addEventListener('pointerdown',()=>{window.DeviceOrientationEvent?.requestPermission?.().catch(()=>{})},{once:true,capture:true});
addEventListener('keydown',e=>{if(e.code==='KeyQ')lean=-1;if(e.code==='KeyE')lean=1});   // computer: hold Q or E
addEventListener('keyup',e=>{if(e.code==='KeyQ'||e.code==='KeyE')lean=0});
// side -1: the ice on your right (nearest the screen) has collapsed. side 1: the ice on your left (far side)
const sea5=()=>new THREE.MeshPhongMaterial({color:'#03111d',shininess:160,specular:'#6fb4e8'});
function chunk(m,x,z,r,i){const c=add(new THREE.DodecahedronGeometry(r),m,x,.04,z);c.scale.y=.35;c.rotation.set(R(i)*.5,R(i+1)*6,R(i+2)*.5)}
function hole(pts,y){const q=add(new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z)))),sea5(),0,y,0);q.rotation.x=-Math.PI/2;q.castShadow=false}
function pool(x){const rim=mat5('#dff4ff',{emissive:'#1d3a4a'}),pts=Array.from({length:14},(_,i)=>{const a=i/14*6.283,r=1.55+R(i+x)*.35;return[x+Math.cos(a)*r*.95,-.4+Math.sin(a)*r*1.4]});
  hole(pts,.03);pts.forEach(([px,pz],i)=>chunk(rim,px,pz,.22+R(i)*.16,i+x))}
function broken(){const rim=mat5('#eaf8ff',{emissive:'#24485c'}),slab=mat5('#bfe6f7',{emissive:'#143446'}),crack=new THREE.MeshBasicMaterial({color:'#2d6c8c'});
  BROKEN.forEach(([a,b,sd],n)=>{const inner=sd<0?-.4:-.7,outer=sd<0?9.8:-13,N=14,edge=[];
    for(let i=0;i<=N;i++){const t=i/N,end=Math.min(1,Math.min(t,1-t)*7);   // ragged edge, pointed at both ends
      edge.push([a-1+(b-a+2)*t,inner-sd*(R(n*31+i)*.45-.2)+(1-end)*-sd*1.8])}
    hole([...edge,[b+2,outer],[a-2,outer]],.035);
    edge.forEach(([x,z],i)=>{chunk(rim,x,z,.35+R(i+n)*.25,i+n);chunk(rim,x+.4,z-sd*.12,.2,i+n+7)});
    for(let i=0;i<16;i++)chunk(slab,a+R(i*3+n)*(b-a),inner-sd*(1+R(i*5+n)*6),.3+R(i+n*9)*.7,i*4+n);
    for(let k=0;k<5;k++){let x=a-1,z=inner-sd*(.6+k*1.1);   // cracks spreading ahead of the hole warn you early
      for(let j=0;j<6;j++){const len=.8+R(k*9+j+n),dz=(R(k*5+j*3+n)-.5)*.9,c=add(B(Math.hypot(len,dz),.015,.13-j*.015),crack,x-len/2,.03,z+dz/2);c.rotation.y=Math.atan2(dz,len);c.castShadow=false;x-=len;z+=dz}}})}
// the icebergs you cross at the end. They ride the engine's bobbing platforms
let bergsAfloat=[];
function floating(){const top=mat5('#f6fcff',{emissive:'#2a3d4c'}),deep=mat5('#7fcbe8',{emissive:'#10394e',shininess:150});
  bergsAfloat=L.p.map((q,i)=>({q,i})).filter(o=>o.q.t==='s').map(({q,i})=>{const m=new THREE.Group(),w=q.b-q.a;m.position.x=(q.a+q.b)/2;g.add(m);
    const rough=(rt,rb,h,mt,y,n)=>{const geo=new THREE.CylinderGeometry(rt,rb,h,11,2),a=geo.attributes.position;
      for(let k=0;k<a.count;k++){const vx=a.getX(k),vz=a.getZ(k),j=1+(R(Math.round(vx*9)*7+Math.round(vz*9)*13+i)-.5)*.28;a.setX(k,vx*j);a.setZ(k,vz*j)}
      geo.computeVertexNormals();add(geo,mt,0,y,0,m).scale.z=1.7};
    rough(w/2,w/2+.2,.4,top,-.2);rough(w/2+.1,w*.3,.6,deep,-.7);rough(w*.3,w*.12,.9,deep,-1.4);
    for(let k=0;k<9;k++){const c=add(new THREE.DodecahedronGeometry(.16+R(i+k)*.22),top,(k/8-.5)*w*.85,.02,(k%2?1:-1)*(1.6+R(k+i)*.8),m);c.scale.y=.6;c.rotation.set(R(k),R(k+3)*6,0)}
    return{m,i}})}
const PATH=[[98,0],[108,0],[116,1.8],[128,1.8],[136,-1.8],[146,-1.8],[154,0],[160,0]];
const bend=x=>{for(let i=1;i<PATH.length;i++){const[a,za]=PATH[i-1],[b,zb]=PATH[i];if(x>=a&&x<=b){const t=(x-a)/(b-a);return za+(zb-za)*t*t*(3-2*t)}}return 0};
const mouth=x=>Math.sqrt(Math.max(.03,Math.min(1,(x-SL[0]+.2)/3,(SL[1]+.2-x)/3)));
function slide(){const w=SL[1]-SL[0],x=(SL[0]+SL[1])/2;
  const ribbon=(wide,y,m)=>{const q=new THREE.PlaneGeometry(w,wide,200,4).rotateX(-Math.PI/2),a=q.attributes.position;
    for(let i=0;i<a.count;i++)a.setZ(i,a.getZ(i)*mouth(x+a.getX(i))+bend(x+a.getX(i)));q.computeVertexNormals();
    const o=add(q,m,x,y,0);o.castShadow=false;waters.push(o);return o};
  ribbon(2.9,.04,mat5('#ffffff',{map:riverTex(false,w/8),shininess:220,specular:'#ffffff',flatShading:false}));
  ribbon(2.7,.055,mat5('#ffffff',{map:riverTex(true,w/5),transparent:true,depthWrite:false,shininess:200,specular:'#ffffff',flatShading:false}));
  riverbank();
  spray=[0,1].map(()=>{const d=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.04,0),mat5('#f2fbff',{emissive:'#5a7688',transparent:true,opacity:.8}),24);d.frustumCulled=false;d.visible=false;g.add(d);return d})}
// flowing water: pale shallows at the edges, deep blue in the middle. foamOnly: the loose white streaks on top
function riverTex(foamOnly,rx){const c=document.createElement('canvas'),q=c.getContext('2d');c.width=512;c.height=128;
  if(!foamOnly){const d=q.createLinearGradient(0,0,0,128);
    [[0,'#bfe6f2'],[.12,'#5fb4d6'],[.33,'#1f7aa8'],[.52,'#155f8c'],[.72,'#2585b2'],[.9,'#67bbda'],[1,'#c8ecf5']].forEach(([t,col])=>d.addColorStop(t,col));
    q.fillStyle=d;q.fillRect(0,0,512,128)}
  q.lineCap='round';
  for(let i=0;i<(foamOnly?70:150);i++){const x=R(i+61)*512,edge=foamOnly&&i%2,y=edge?(i%4===1?5+R(i)*14:109+R(i)*14):8+R(i+91)*112,l=14+R(i+13)*(edge?30:70);
    q.strokeStyle=`rgba(${i%3?'225,246,255':'255,255,255'},${(foamOnly?.3:.08)+R(i+5)*(foamOnly?.55:.28)})`;q.lineWidth=.8+R(i+3)*(edge?3:1.8);
    for(const d of[-512,0]){q.beginPath();q.moveTo(x+d,y);q.bezierCurveTo(x+d+l*.3,y-4*R(i),x+d+l*.7,y+4*R(i+1),x+d+l,y);q.stroke()}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,1);return t}
// snowy banks with boulders, pines, fallen timber and dry grass along the whole slide
function riverbank(){
  const parts={},m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),up=new THREE.Vector3(0,1,0),V=(x,y,z)=>new THREE.Vector3(x,y,z);
  let n=0;const r=()=>R(++n*2.71+.37),between=(a,b)=>a+r()*(b-a);
  const put=(col,geo,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,quat)=>{const g2=geo.index?geo.toNonIndexed():geo.clone();
    g2.applyMatrix4(m.compose(V(x,y,z),quat||q.setFromEuler(e.set(rx,ry,rz)),V(sx,sy,sz)));(parts[col]||=[]).push(g2)};
  // lumpy stone: the same corner always moves the same way, so there are no holes
  const lumpy=(seed,detail)=>{const g2=new THREE.IcosahedronGeometry(1,detail),a=g2.attributes.position;
    for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=.72+R(Math.round(x*97)*3.1+Math.round(y*89)*5.7+Math.round(z*83)*7.3+seed)*.55;a.setXYZ(i,x*k,y*k,z*k)}
    g2.computeVertexNormals();return g2};
  const stones=[0,1,2,3].map(i=>lumpy(i*19+3,1)),pebble=lumpy(5,0),limb=new THREE.CylinderGeometry(.6,1,1,6).translate(0,.5,0),
    trunk=new THREE.CylinderGeometry(1,1,1,10),disc=new THREE.CircleGeometry(1,10),bough=new THREE.ConeGeometry(1,1,6,1,true).rotateZ(-Math.PI/2).translate(.5,0,0),blade=new THREE.ConeGeometry(1,1,3).translate(0,.5,0);
  const stick=(col,a,b,rad)=>{const d=b.clone().sub(a),len=d.length();put(col,limb,a.x,a.y,a.z,rad,len,rad,0,0,0,q.setFromUnitVectors(up,d.normalize()))};
  function rock(x,z,s,y=0){const g2=stones[r()*4|0],turn=r()*6,col=['#5f6b78','#6f7a86','#54606c','#7d858d'][r()*4|0],sy=between(.55,.85);
    put(col,g2,x,y+s*sy*.45,z,s,s*sy,s*between(.75,1),0,turn,0);
    put('#f6fbff',g2,x-s*.04,y+s*sy*.95,z,s*.82,s*sy*.42,s*.72,0,turn,0)}   // snow cap
  function cluster(x,z,s){rock(x,z,s);for(let k=0;k<3;k++)rock(x+between(-1.1,1.1)*s*1.4,z+between(-.5,.6)*s,s*between(.25,.55));
    for(let k=0;k<6;k++)put('#66727e',pebble,x+between(-1.6,1.6)*s,.04,z+between(-.9,.9)*s,.07,.05,.07,r(),r()*6,0)}
  function pine(x,z,h){const tiers=11;
    stick('#4a3327',V(x,0,z),V(x,h*.93,z),.06*h);
    for(let i=0;i<tiers;i++){const t=i/(tiers-1),y=h*(.2+t*.72),len=h*(.33-t*.25)*between(.85,1.15),arms=Math.round(9-t*3);
      for(let k=0;k<arms;k++){const a=k*6.283/arms+i*.9+r()*.4,l=len*between(.75,1.15),dip=-between(.22,.42);
        put(['#1d3b32','#24483b','#2b5243'][r()*3|0],bough,x,y,z,l,l*.17,l*.27,0,a,dip);
        if(r()<.7)put('#eef6fc',bough,x,y+l*.09,z,l*.8,l*.08,l*.19,0,a,dip)}}
    put('#1d3b32',blade,x,h*.9,z,.05*h,.14*h,.05*h);put('#f4f9ff',blade,x,h*.98,z,.025*h,.07*h,.025*h);
    put('#f2f8fd',stones[1],x,0,z,h*.17,h*.05,h*.15)}
  function bare(x,z,h){const base=V(x,0,z),top=V(x+between(-.2,.2),h,z);stick('#4d3b31',base,top,.035*h+.04);
    for(let k=0;k<6;k++){const from=base.clone().lerp(top,between(.35,.95)),to=from.clone().add(V(between(-.9,.9),between(.2,.75),between(-.6,.6)).multiplyScalar(h*.3));
      stick('#4d3b31',from,to,.02*h);stick('#55443a',from.clone().lerp(to,.6),to.clone().add(V(between(-.3,.3),between(0,.35),between(-.2,.2))),.008*h);
      put('#f2f7fc',pebble,(from.x+to.x)/2,(from.y+to.y)/2+.04,(from.z+to.z)/2,.16,.04,.06,0,r()*3,0)}}
  function cut(x,y,z,s,ry,rz){const d=q.setFromEuler(e.set(0,ry,rz,'XYZ')).clone();   // the sawn face, with a growth ring
    for(const[col,k,o]of[['#c99a66',1,.002],['#a97a4a',.62,.004],['#d9b282',.3,.006]]){const face=d.clone().multiply(new THREE.Quaternion().setFromAxisAngle(up,0));
      put(col,disc,x+Math.cos(ry)*o,y,z-Math.sin(ry)*o,s*k,s*k,s*k,0,0,0,face.multiply(new THREE.Quaternion().setFromAxisAngle(up,Math.PI/2)))}}
  function log(x,z,len,rad,turn){const d=V(Math.cos(turn),0,-Math.sin(turn)),a=V(x,rad*.8,z).addScaledVector(d,-len/2),b=a.clone().addScaledVector(d,len),qq=new THREE.Quaternion().setFromUnitVectors(up,d);
    put('#5a3d28',trunk,x,rad*.8,z,rad,len,rad,0,0,0,qq);put('#f4f9ff',trunk,x,rad*1.55,z,rad*.66,len*.9,rad*.5,0,0,0,qq);
    cut(b.x,b.y,b.z,rad,turn,0);cut(a.x,a.y,a.z,rad,turn+Math.PI,0);
    for(let k=0;k<4;k++){const from=a.clone().lerp(b,between(.15,.85));stick('#4a3224',from,from.clone().add(V(between(-.3,.3),between(.25,.6),between(-.4,.4))),rad*.22)}}
  function stump(x,z,rad){put('#553a27',limb,x,0,z,rad*1.15,rad*1.7,rad*1.15);
    put('#c99a66',disc,x,rad*1.71,z,rad*.69,rad*.69,1,-Math.PI/2,0,0);put('#a97a4a',disc,x,rad*1.715,z,rad*.4,rad*.4,1,-Math.PI/2,0,0);
    for(let k=0;k<4;k++){const a=k*1.6+r();stick('#4a3224',V(x,rad*.4,z),V(x+Math.cos(a)*rad*2,0,z+Math.sin(a)*rad*2),rad*.3)}}
  function tuft(x,z,h){for(let k=0;k<9;k++)put(k%3?'#a58a55':'#c2a96f',blade,x+between(-.14,.14),0,z+between(-.1,.1),.022,h*between(.5,1.1),.022,between(-.45,.45),0,between(-.55,.55))}
  function bush(x,z,s){for(let k=0;k<9;k++){const a=V(x,0,z),b=V(x+between(-1,1)*s,between(.5,1.2)*s,z+between(-.6,.6)*s);stick('#6b4a3a',a,b,.022);
    put('#b23a3a',pebble,b.x,b.y,b.z,.045,.045,.045);if(k%2)put('#f4f9ff',pebble,b.x,b.y+.06,b.z,.11,.06,.09)}}

  // the snow banks: a soft ridge on each side that follows every bend
  const banks=(side,cross,seed)=>{const step=.45,cols=Math.ceil((SL[1]-SL[0]+2)/step),pos=[],ix=[],N=cross.length;
    for(let i=0;i<=cols;i++){const x=SL[0]-1+i*step,fade=Math.min(1,Math.max(.1,Math.min(x-SL[0]+1,SL[1]+1-x)/3));
      cross.forEach(([off,h],j)=>{const inner=j===0,edge=inner||j===N-1,wob=Math.sin(x*1.7+seed+j)*.07+(R(i*7+j*13+seed)-.5)*.14;
        pos.push(x,edge?(inner?.02:0):h*fade*(1+wob*2.4),bend(x)+side*(off*mouth(x)+(edge&&!inner?0:wob*(inner?.6:1.2))))})}
    for(let i=0;i<cols;i++)for(let j=0;j<N-1;j++){const a=i*N+j,b=a+N;side>0?ix.push(a,a+1,b,a+1,b+1,b):ix.push(a,b,a+1,a+1,b,b+1)}
    const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g2.setIndex(ix);g2.computeVertexNormals();
    add(g2,mat5('#f4f9ff',{flatShading:false,emissive:'#243242'}),0,0,0).castShadow=false};
  banks(1,[[1.34,0],[1.5,.17],[1.8,.24],[2.25,.15],[2.9,0]],2);
  banks(-1,[[1.34,0],[1.55,.28],[2.05,.52],[2.8,.38],[3.9,0]],9);

  for(let x=SL[0]-1,i=0;x<SL[1]+1;x+=2.1,i++){   // stones right at the water line, on both sides
    const a=x+between(-.5,.5),b=x+between(.3,1.4);
    rock(a,bend(a)-between(1.5,1.8),between(.34,.62));rock(b,bend(b)+between(1.55,1.85),between(.2,.36));
    if(i%3===0){rock(a+.9,bend(a+.9)-between(1.15,1.3),between(.16,.26));rock(b+.8,bend(b+.8)+between(1.2,1.35),between(.1,.16))}
    for(let k=0;k<3;k++){const c=x+r()*2.1;put('#5d6874',pebble,c,.07,bend(c)+(k%2?1:-1)*between(1.22,1.42),between(.07,.15),.07,between(.07,.13),r(),r()*6,0)}
    tuft(x+r()*2,bend(x+1)-between(2,2.7),between(.35,.6));if(i%2)tuft(x+r()*2,bend(x+1)+between(2,2.6),between(.22,.36))}
  for(let x=SL[0]+2,i=0;x<SL[1];x+=4.4,i++){const z=bend(x),kind=i%5;   // the far bank, where tall things never hide the children
    pine(x+between(-.8,.8),z-between(3.6,5),between(3,4.4));
    if(i%2)pine(x+2+between(-.4,.4),z-between(5.6,7),between(2.2,3.2));
    if(kind===0)cluster(x+2.2,z-2.7,.8);
    else if(kind===1)log(x+2.2,z-2.8,between(2.2,3),.24,between(-.35,.35));
    else if(kind===2)bare(x+2.2,z-3.2,between(2.2,3));
    else if(kind===3){stump(x+1.9,z-2.6,.3);bush(x+2.8,z-2.9,.6)}
    else{cluster(x+2.3,z-2.5,.55);bush(x+1,z-3,.5)}}
  for(let x=SL[0]+4,i=0;x<SL[1];x+=6.5,i++){const z=bend(x),kind=i%4;   // the near side stays low
    if(kind===0)cluster(x,z+3,.5);else if(kind===1)log(x,z+3.1,1.8,.17,between(-.5,.5));
    else if(kind===2){stump(x,z+2.9,.22);tuft(x+.7,z+3,.35)}else{bush(x,z+3,.42);rock(x+.9,z+2.8,.26)}
    if(i%3===1)pine(x+3,z+between(5.2,6),between(.9,1.3))}

  const chunks={},tint=new THREE.Color();
  for(const[col,list]of Object.entries(parts)){tint.set(col);
    for(const g2 of list){const pos=g2.attributes.position.array,nor=g2.attributes.normal.array,c=chunks[Math.floor((pos[0]-SL[0])/21)]||={p:[],n:[],c:[]};
      for(let i=0;i<pos.length;i++){c.p.push(pos[i]);c.n.push(nor[i]);c.c.push(i%3===0?tint.r:i%3===1?tint.g:tint.b)}}}
  const solid=mat5('#ffffff',{vertexColors:true,emissive:'#0c141d',side:THREE.DoubleSide});
  for(const c of Object.values(chunks)){const out=new THREE.BufferGeometry();
    for(const[name,data]of[['position',c.p],['normal',c.n],['color',c.c]])out.setAttribute(name,new THREE.Float32BufferAttribute(data,3));
    add(out,solid,0,0,0)}}

const sliding=p=>run&&p.x>SL[0]&&p.x<SL[1]&&p.y<.4;
const oldHud=hud;hud=function(){oldHud();if(mine())$('hud').textContent=$('hud').textContent.replace(/ · ⚑ \d+\/\d+/,'')};
// snow crunch while walking, blade swish while skating, long hiss while sliding
const oldFoot=footfall;footfall=function(t,p=1){
  if(!mine())return oldFoot(t,p);
  if(sliding(P))return;   // the water sound plays instead
  if(run&&P.x>SNOWEND&&P.x<SL[1])return grit(.2,.16*p,'bandpass',3200,3,0,1700);
  grit(.1,.35*p,'lowpass',800,.8);
  for(let i=0;i<6;i++)grit(.022,(.07+Math.random()*.1)*p,'bandpass',2200+Math.random()*2600,1.5,i*.013)};
// solo switch: control passes to the other child and they trade places smoothly
let swapT=0;
const oldSwap=trySwap;trySwap=function(dt){
  if(!mine()||!solo)return oldSwap(dt);
  if(!together()){const who=me;oldSwap(dt);if(me!==who){v=0;trail=[];yx=crossed?YSTOP-2:Math.min(YSTOP-2,P.x-LEAD)}return}   // go to the other child where it stands
  if(wantSwap>0&&P.on){wantSwap=0;me=1-me;reach.reverse();swapT=1}};
// smooth, unbroken water sound: looping soft noise, only the volume changes
let flowSnd;
function loopNoise(type,freq,q){const n=ac.sampleRate*6,f=ac.sampleRate/2|0,raw=new Float32Array(n+f),buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);
  let last=0;for(let i=0;i<raw.length;i++){last=(last+.04*(Math.random()*2-1))/1.02;raw[i]=last*3.2}
  for(let i=0;i<n;i++)d[i]=i<f?raw[i]*(i/f)+raw[n+i]*(1-i/f):raw[i];   // blend the ends so the loop can't be heard
  const src=ac.createBufferSource(),b=ac.createBiquadFilter(),v=ac.createGain();src.buffer=buf;src.loop=true;b.type=type;b.frequency.value=freq;b.Q.value=q;v.gain.value=0;
  src.connect(b).connect(v).connect(ac.destination);src.start(0,Math.random()*5);return{b,v}}
setInterval(()=>{if(!ac||ac.state!=='running')return;
  const on=mine()&&playing&&!(freeze>0)&&S.sound!==false,slide=on&&sliding(P),
    near=on&&((P.x>80&&P.x<SL[0])||P.x>FINAL-10);
  if(!flowSnd){if(!on)return;flowSnd={river:loopNoise('lowpass',700,.5),rush:loopNoise('bandpass',1100,.5)}}
  const t=ac.currentTime,{river,rush}=flowSnd;
  river.v.gain.setTargetAtTime(slide?.5:near?.4:0,t,.25);rush.v.gain.setTargetAtTime(slide?.7:near?.08:0,t,.2);
  river.b.frequency.setTargetAtTime(550+Math.random()*350,t,.3);rush.b.frequency.setTargetAtTime((slide?1500:900)+Math.random()*500,t,.25);
  if((slide||near)&&Math.random()<(slide?.35:.15)){const f=400+Math.random()*500;tone(f,.06,'sine',.025,f*1.8)}},100);
function lakeIce(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');
  x.strokeStyle='#ffffff';x.fillStyle='#ffffff';
  for(let i=0;i<16;i++){let px=R(i)*512,py=R(i+50)*512,an=R(i+9)*6.3;x.lineWidth=2.5;x.globalAlpha=.75;x.beginPath();x.moveTo(px,py);
    for(let k=0;k<7;k++){an+=R(i*9+k)-.5;px+=Math.cos(an)*30;py+=Math.sin(an)*30;x.lineTo(px,py)}x.stroke()}
  for(let i=0;i<220;i++){x.globalAlpha=.08+R(i)*.3;x.beginPath();x.arc(R(i+1)*512,R(i+2)*512,1+R(i+3)**4*26,0,7);x.fill()}
  const base=new THREE.CanvasTexture(c);
  floes.forEach(q=>{if(q.a>=SHORE)return;const map=base.clone();map.needsUpdate=true;map.wrapS=THREE.RepeatWrapping;map.repeat.x=Math.max(1,Math.round((q.b-q.a)/24));const geo=new THREE.PlaneGeometry(q.b-q.a-1.2,26,1,52),a=geo.attributes.position;
    for(let i=0;i<a.count;i++){const lx=a.getX(i),z=-5.5-a.getY(i);if(lx<0?riverA(q):riverB(q))a.setX(i,lx+skew(z))}
    const m=add(geo,new THREE.MeshPhongMaterial({map,color:'#cfeeff',transparent:true,
    depthWrite:false,shininess:200,specular:'#ffffff'}),(q.a+q.b)/2,.012,-5.5);m.rotation.x=-Math.PI/2})}
const oldStep=step;step=function(dt,t){
  if(!mine()||!g)return oldStep(dt,t);
  const x0=P.x,y0=P.y,live=playing&&!(freeze>0);
  // walk through the snow first, then the yeti roars and attacks
  if(live&&!run&&P.x>CHASE){run=true;see=0;yx=P.x-LEAD;shake=.8;tone(130,.9,'sawtooth',.25,55);grit(.9,.4,'lowpass',500,1)}
  if(sliding(P))P.buf=0;   // no jumping while sitting
  const ice=run&&P.x<SL[1];
  const who=me;
  oldStep(dt,t);
  bergs(dt,t);
  if(solo&&run&&me!==who)return;   // just switched: don't move the new child to the old place
  // a fall or a checkpoint reset happened inside the old step
  if(!live||freeze>0||!playing)return;
  if(window.devFlying?.()){v=0;shake=0;waiting=false;trail=[];yx=P.x-LEAD;ATK.forEach(a=>{a.t=0;a.landed=false;a.rock.visible=false});return}
  const safe=window.devSafe?.(),fail=()=>{if(safe)return false;sfx('fall');die();return true};
  // after a checkpoint the yeti holds back until someone moves
  if(run&&see<2.5){see+=dt;yx=(solo?P.x:Math.min(P.x,F.x))-LEAD}   // it gets up and comes over
  if(run&&(solo?Math.max(P.x,F.x):Math.min(P.x,F.x))>YSTOP+1)crossed=true;
  yx=crossed?YSTOP-2:Math.min(yx,YSTOP-2);
  if(waiting&&(keys.l||keys.r||P.buf>0||P.y>.1||F.x>L.checks[cpi].x+1.5))waiting=false;
  if(P.y<-.75){if(fail())return;P.y=.5;P.vy=7}   // into the freezing water
  const wet=x=>!plats.some(q=>x>q.a+q.off-.15&&x<q.b+q.off+.15);
  if(((P.on&&P.on.t!=='m'&&wet(P.x))||(solo&&run&&!together()&&!F.vy&&F.y<.4&&wet(F.x))||(solo&&F.y<-.75))&&fail())return;
  const HIGH={mound:.75,log:.7,stone:.85,wall:1,tree:.8};
  for(const o of OB){const h=HIGH[o.t];if(h&&Math.abs(P.x-o.x)<(o.t==='wall'?.55:.8)&&P.y<h&&fail())return}
  if(ice){   // skating: speed builds while you hold →, fades when you let go, ← brakes
    const d=keys.r-keys.l;
    v=d>0?Math.min(MAX,v+ACC*dt):d<0?Math.max(0,v-14*dt):v+(Math.min(v,4)-v)*dt*.8;
    if(sliding(P))v=MAX;
    for(const o of OB){const near=Math.abs(P.x-o.x);
      if(o.t==='spike'){if(near<.65&&P.y<.75&&fail())return}
      else if(o.t==='crack'){if(near<.8&&P.y<.15&&fail())return}
      else if(HIGH[o.t]){}
      else if(BERG.includes(o.t)){if(((near<.6&&P.y<o.h-.1&&Math.abs(o.z)<1.1)||(o.t!=='drift'&&near<1.4&&P.y<.15))&&fail())return}
      else{if(!o.drop&&o.x-P.x<8&&o.x>P.x)o.drop=.01;
        if(o.drop){o.drop+=dt;o.m.position.y=Math.max(.9,5.6-14*Math.max(0,o.drop-.35)**2);
          if(near<.7&&P.y<o.m.position.y+.8&&fail())return}}}
    if(!safe&&attack(dt))return die();
    if(P.y<.15&&BROKEN.some(([a,b,sd])=>P.x>a&&P.x<b&&lean!==sd)&&fail())return;
    const nx=x0+v*dt;
    if(!floes.some(q=>P.y<-.3&&nx>q.a-.25&&nx<q.b+.25&&!(x0>q.a-.25&&x0<q.b+.25)))P.x=nx;else P.x=x0;
    P.vx=v;P.face=1;
  }else v=Math.abs(P.vx||0);
  if(solo&&together()){   // the other child walks the same path, so it jumps at the same places
    if(!joined){F.x=F.tx=P.x-.9;F.y=F.ty=P.y;F.vy=0;trail=[[F.x,P.y]]}
    while(trail.length&&trail[trail.length-1][0]>=P.x)trail.pop();
    trail.push([P.x,P.y]);while(trail.length>2&&trail[1][0]<P.x-3)trail.shift();
    const at=x=>{for(let i=trail.length-1;i>0;i--){const[a,ya]=trail[i-1],[b,yb]=trail[i];if(x>=a)return ya+(yb-ya)*Math.min(1,(x-a)/(b-a||1))}return trail[0][1]};
    let goal=P.x-.9;
    // never leave the waiting child over water or inside a stone or tree: stand beside the player instead
    if(P.on&&Math.abs(P.vx)<.3&&at(goal)<.3&&(wet(goal)||OB.some(o=>HIGH[o.t]&&Math.abs(goal-o.x)<.9)))goal=P.x;
    const fx=F.x+Math.max(-16*dt,Math.min(16*dt,goal-F.x)),y=at(fx);
    Object.assign(F,{x:fx,tx:fx,y,ty:y,vy:0,face:P.face})}
  joined=solo&&together();
  if(chasing()&&!waiting&&see>=2.5){const back=solo?P.x:Math.min(P.x,F.x);
    yx=Math.min(YSTOP-2,Math.max(yx+(YV+(cpi>0?.2:0))*dt,back-LEAD));
    if(yx>P.x-1.3){if(safe)yx=P.x-LEAD;else{shake=.8;sfx('fall');return die()}}}
};
const oldIntro=window.TwinTrekIntro;window.TwinTrekIntro=x=>{
  if(!mine())return oldIntro?oldIntro(x):x;if(!playing||!chasing()){camBlend=0;return x}
  camBlend=Math.min(1,camBlend+.025);zoom=Math.max(zoom,4.5*camBlend);// keep both players in the picture: aim between them
  const focus=gone||Math.abs(P.x-F.x)>16?P.x-1:(P.x+F.x)/2;return x+(focus-x)*camBlend};
const render=gl.render.bind(gl);gl.render=(s,c)=>{
  if(s===scene&&mine()&&g){const now=performance.now()/1000,dt=Math.min(.05,now-clock);clock=now;
    flies.forEach(f=>f.visible=false);leaves.forEach(l=>l.visible=false);river.visible=false;
    snow.forEach((s,n)=>{s.position.x=camX;const p=s.geometry.attributes.position;
      for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*(.8+n*.9+i%5*.15),x=p.getX(i)-dt*(.7+Math.sin(now+i)*.5);if(y<-1)y+=16;if(x<-23)x+=46;p.setXY(i,x,y)}p.needsUpdate=true});
    live(now,dt);
    foam.forEach((q,i)=>{q.position.x=q.bx+Math.sin(now*2+i)*.18;q.scale.x=q.scale.z=1+Math.sin(now*3+i*1.7)*.3});
    waters.forEach((w,n)=>{w.material.map.offset.x=(now*(n===0?.12:n===1?-.2:n===2?-.55:-1.1))%1;w.material.map.offset.y=Math.sin(now*.6)*.03});
    const sea=waters[0].geometry.attributes.position;   // rolling waves
    for(let i=0;i<sea.count;i++){const x=sea.getX(i),y=sea.getY(i);sea.setZ(i,Math.sin(x*.9+now*2)*.07+Math.cos(y*1.3+now*1.6)*.06)}
    sea.needsUpdate=true;waters[0].geometry.computeVertexNormals();
    flags.forEach(f=>{f.fire.visible=false;f.cloth.visible=false});   // no checkpoint fire or flag here

    bergsAfloat.forEach(({m,i})=>{const q=plats[i];if(!q)return;const on=[P,F].some(p=>p.x>q.a-.2&&p.x<q.b+.2&&Math.abs(p.y-q.top)<.25),j=on?1:.2;
      m.position.y=q.top+Math.sin(now*19+i)*.025*j;m.position.x=(q.a+q.b)/2+Math.sin(now*31+i)*.05*j;
      m.rotation.z=Math.sin(now*1.7+i)*.035+Math.sin(now*13)*.04*j;m.rotation.x=Math.sin(now*11+i)*.03*j});
    // the yeti: galloping, leaping the gaps, and sinking once you reach the shore
    const gone5=false,on=floes.some(q=>yx>q.a&&yx<q.b);
    aurora.forEach(s=>{s.position.x=camX;const p=s.geometry.attributes.position;
      for(let i=0;i<p.count;i++)p.setY(i,(i<61?3:-3)+Math.sin(i%61*.25+now*.7+s.ph)*1.8);p.needsUpdate=true});
    smoke.forEach(s=>{const k=(now*.25+s.k)%1;s.position.set(s.base+k*1.5,5+k*3,-7);s.scale.setScalar(.6+k*1.4)});
    yeti.visible=!window.devFlying?.();
    yeti.position.set(yx,gone5?Math.max(-4.5,yeti.position.y-dt*2.5):hopY+=((on?Math.abs(Math.sin(now*9))*.25:1.3)-hopY)*Math.min(1,dt*14),0);
    yeti.limbs.forEach(a=>a.rotation.z=Math.sin(now*9+a.o*Math.PI)*.75);
    if(throwing)yeti.limbs.slice(2).forEach(a=>a.rotation.z=2.6);   // both arms up to throw
    else if(run&&yx>P.x-4.5)yeti.limbs[2].rotation.z=1.2+Math.sin(now*14)*1.1;   // claw swipe when close
    yeti.limbs.forEach(a=>a.low.rotation.z=a.bend+(a.arm?1:-1)*Math.max(0,Math.sin(now*9+a.o*Math.PI+1.4))*.9);
    if(run&&see>=2.5){   // weaves across the road and faces the way it is going
      const inS=yx>SL[0]&&yx<SL[1];
      yeti.position.z=inS?bend(yx):Math.sin(yx*.35)*1.6;
      const slope=inS?(bend(yx+.2)-bend(yx-.2))/.4:Math.cos(yx*.35)*.56;yeti.rotation.y=-Math.atan(slope)*1.3;
      if(inS){yeti.position.y=-.55;yeti.rotation.z=.25;yeti.limbs.forEach(a=>{a.rotation.z=a.arm?-.9:1.5;a.low.rotation.z=a.bend})}}
    const halt=run&&see>=2.5&&yx>=YSTOP-2.05;   // stands on the bank and roars
    yeti.puffs.forEach((q,i)=>{const k=(now*1.8+i/22)%1;q.visible=on;q.position.set(-.3-k*2.6,.15+Math.sin(k*3.14)*(.4+R(i)*.7),(R(i+9)-.5)*2.4);q.scale.setScalar(.4+k*1.3*R(i+3))});
    yeti.rotation.z=Math.sin(now*9)*.07;yeti.rotation.y=0;
    if(!run){   // crouched over its meal, head down and chewing
      yeti.position.set(DEER-.9,-.3,DZ);yeti.rotation.z=-.3+Math.sin(now*5)*.06;
      yeti.limbs.forEach(a=>a.rotation.z=a.arm?.5:0);yeti.puffs.forEach(q=>q.visible=false)}
    else if(see<2.5){   // looks up and roars, then runs onto the path behind the players
      const k=Math.max(0,(see-1)/1.5);
      yeti.position.set(DEER-.9+(yx-DEER+.9)*k,0,DZ*(1-k)+Math.sin(k*Math.PI)*2);yeti.rotation.z=0;
      yeti.rotation.y=see<1?0:see<1.8?(see-1)/.8*Math.PI:Math.PI*(1+Math.min(1,k*2));   // turns right round
      if(!k)yeti.limbs.forEach((a,n)=>a.rotation.z=n>1?2.6:0)}yeti.jaw.rotation.z=-.15-.35*Math.max(0,Math.sin(now*2.3));
    if(halt){yeti.position.y=0;yeti.rotation.z=0;yeti.puffs.forEach(q=>q.visible=false);
      yeti.limbs.forEach((a,n)=>{a.rotation.z=n>1?2.4+Math.sin(now*5+n)*.3:0;a.low.rotation.z=a.bend})}
    [0,1].forEach(i=>{const p=i===me?P:F,k=kids[i],skate=run&&p.x>SNOWEND&&p.x<SL[1];blades[i].visible=skate&&!sliding(p);
      if(!skate)return;const w=Math.sin(now*6+i*2),air=p.y>.1;k.body.rotation.set(.35,0,0);
      k.limbs.forEach((l,n)=>{const d=n%2?-1:1;if(n<2){l.rotation.set(air?-.8:d*w*.6,0,air?0:d*.18);l.joint.rotation.x=air?1.3:.45}else{l.rotation.set(air?-2:-d*w*1,0,d*.25);l.joint.rotation.x=-.3}})});
    swapT=Math.max(0,swapT-dt*3);
    [0,1].forEach(i=>{const p=i===me?P:F,k=kids[i];
      if(swapT){const d=i===me?-1:1;k.position.x+=d*.9*swapT;k.position.z+=d*Math.sin(swapT*Math.PI)*.8}
      spray[i].visible=false;
      if(!sliding(p))return;   // sitting: legs out in front, body leaning back on the hands
      const ease=Math.min(1,(p.x-SL[0])/2),lean5=(bend(p.x+.5)-bend(p.x-.5))*.5,back=-.55*ease,mix=(o,to)=>o+(to-o)*ease;
      k.position.y-=.34*ease;k.body.rotation.set(back,0,lean5);
      k.body.position.set(0,(1-Math.cos(back))*.74,-Math.sin(back)*.74);   // lean from the hips, not the feet
      k.head.rotation.x=.38*ease;   // chin down, eyes on the way ahead
      k.limbs.forEach((l,n)=>{const d=n%2?-1:1,kick=Math.sin(now*7+i*2+n*2.6)*.05;
        if(n<2){l.rotation.set(mix(l.rotation.x,-1.5+kick+(n?.09:0)),0,mix(l.rotation.z,-d*.07));l.joint.rotation.x=mix(l.joint.rotation.x,n?.08:.3);l.foot.rotation.x=-.25*ease}
        else{l.rotation.set(mix(l.rotation.x,.62),0,mix(l.rotation.z,-d*.3));l.joint.rotation.x=mix(l.joint.rotation.x,-.12)}});
      const fine=spray[i],o=new THREE.Object3D();fine.visible=true;
      for(let n=0;n<24;n++){const u=(now*1.9+n/24)%1,side=n%2?1:-1,x=p.x-.05-u*1.8,arc=Math.sin(u*Math.PI);
        o.position.set(x,.08+arc*(.1+(n%5)*.04),bend(x)+k.position.z+side*(.12+u*.55));o.scale.setScalar((1-u*.8)*(.6+(n%3)*.3));o.updateMatrix();fine.setMatrixAt(n,o.matrix)}
      fine.instanceMatrix.needsUpdate=true});
    [0,1].forEach(i=>{const p=i===me?P:F;kids[i].position.z+=bend(p.x)});   // stay inside the winding slide
    if(shake>0){shake-=dt;c.position.x+=Math.sin(now*70)*shake*.25;c.position.y+=Math.cos(now*55)*shake*.2}
  }
  render(s,c)};
})();
// Map 5, task 2: free parachute shop, big tower and ladder, balloon ride, birds, landing in a snow village
(()=>{
const L=window.TwinTrekLevels.find(l=>l.name==='Frostbite Lake'),mine=()=>LEVELS[level]===L;
const SHORE=L.p.filter(q=>q.t==='g').pop().a,SHOP=L.door+8,LX=L.door+20,TX=LX+2.6,H=16,LAND=TX+58,POP=9,DOWN=15,END=L.end,GOAL=LAND+17,PRICE=10;
let hy=[0,0],paid=false,walk=false,upKey=false,people=[],puffs=[],flag;
$('j').addEventListener('pointerdown',()=>upKey=true);
for(const e of['pointerup','pointerleave','pointercancel'])$('j').addEventListener(e,()=>upKey=false);
addEventListener('keydown',e=>{if(e.key===' '||e.key==='ArrowUp')upKey=true});
addEventListener('keyup',e=>{if(e.key===' '||e.key==='ArrowUp')upKey=false});
addEventListener('blur',()=>upKey=false);
let bagged=false,worn=[false,false],fire=[],pads=[],gears=[],drops=[],lastMe=0,hold2=0;
const STAIRS=[[1,.5,1],[2,1,1],[3,1.5,1],[4,2,1],[5.2,2.5,1.4]];
let handDown=false,burst=[],thud=false,lastBeat=0,grab=[-1,-1],high=[0,0],lost=false,wheels=[],big=null,flames=[],glow=null,tick=0,doneT=0;
const WHEEL=[7,12],flash=document.createElement('div');
flash.style.cssText='position:fixed;inset:0;background:#8b0000;opacity:0;pointer-events:none;z-index:40;transition:opacity .5s';document.body.appendChild(flash);
// sounds are made here, so there are no files to load
function noise(len,freq,vol,type='lowpass',when=0){if(S.sound===false||!ac||ac.state!=='running')return;
  const b=ac.createBuffer(1,Math.ceil(ac.sampleRate*len),ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+when;src.buffer=b;f.type=type;f.frequency.value=freq;
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+len*.1);g.gain.exponentialRampToValueAtTime(.001,t+len);src.connect(f).connect(g).connect(ac.destination);src.start(t)}
function beep(freq,len,vol,type='square',when=0){if(S.sound===false||!ac||ac.state!=='running')return;
  const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+when;o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len)}
const clank=v=>{beep(520,.12,v);beep(1270,.08,v*.6);noise(.08,3000,v,'highpass')};
const roar=()=>{noise(3,500,.35);noise(2,1800,.12,'bandpass',.2);[523,659,784,1047].forEach((f,n)=>beep(f,.7,.08,'triangle',.4+n*.18))};
let st=0,cnt=0,last=-1,lastT=0,armed=false,jumpT=[-9,-9],prevY=[0,0];
const at=(p,v,r=1)=>Math.abs(p.x-GOAL-v)<r;
$('a').addEventListener('pointerdown',()=>handDown=true);for(const e of['pointerup','pointerleave','pointercancel'])$('a').addEventListener(e,()=>handDown=false);
addEventListener('keydown',e=>{if(e.key==='e')handDown=true});addEventListener('keyup',e=>{if(e.key==='e')handDown=false});addEventListener('blur',()=>handDown=false);
function purchase(){
  if(walk&&playing&&mine()){const n=WHEEL.findIndex(x=>Math.abs(P.x-GOAL-x)<.8&&Math.abs(P.y-9.4)<.2);if(n>=0){grab[me]=n;clank(.08)}return}
  if(!mine()||!playing||freeze>0||got[me]||T>0||P.x<SHOP-1.8||P.x>SHOP+2.2)return;
  if(!paid){const c=Math.min(PRICE,S.coins);S.coins-=c;S.add-=c;paid=true;save();keep();hud()}
  got[me]=true;sfx('coin')}
$('a').addEventListener('pointerdown',purchase);addEventListener('keydown',e=>{if(e.key==='e')purchase()});
let h,balloon,basket,skin,birds,packs,chutes,got=[false,false],up=[false,false],T=0,done=false,popped=false;
const M=(c,o)=>new THREE.MeshPhongMaterial(Object.assign({color:c,flatShading:true},o));
const add=(geo,c,x,y,z,p=h)=>{const q=new THREE.Mesh(geo,M(c));q.position.set(x,y,z);q.castShadow=true;p.add(q);return q};
const B=(w,a,d)=>new THREE.BoxGeometry(w,a,d),Ball=r=>new THREE.SphereGeometry(r,16,12),Y=(a,b,c,n=8)=>new THREE.CylinderGeometry(a,b,c,n);
const group=(x,y,z,p=h)=>{const q=new THREE.Group();q.position.set(x,y,z);p.add(q);return q};
function sign(text,x,y,z){const c=document.createElement('canvas');c.width=512;c.height=96;const q=c.getContext('2d');
  q.fillStyle='#b3261e';q.fillRect(0,0,512,96);q.fillStyle='#fff';q.font='bold 46px sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(text,256,50);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.64),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(x,y,z);h.add(m)}
const canopy=(x,y,z,c,p=h)=>{const q=group(x,y,z,p),R2=1.5,N=14,pts=[];
  for(let i=0;i<N;i++){const step=Math.PI*2/N,m=add(new THREE.SphereGeometry(R2,3,7,i*step,step,0,Math.PI*.42),i%2?c:'#f5f5f5',0,2.5,0,q);
    m.material.side=THREE.DoubleSide;m.scale.y=.75;
    const a=i*step,r=R2*Math.sin(Math.PI*.42),rim=2.5+R2*Math.cos(Math.PI*.42)*.75;
    pts.push(new THREE.Vector3(-Math.cos(a)*r,rim,Math.sin(a)*r),new THREE.Vector3(i<N/2?.18:-.18,1.25,0))}
  q.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:'#2b2b2b'})));
  for(const e of[-.18,.18])add(B(.05,.4,.05),'#222222',e,1.1,0,q);
  return q};
function pack(c,x,y,z){const g=group(x,y,z);add(B(.28,.62,.46),c,0,0,0,g);add(B(.32,.16,.4),'#263238',-.01,.28,0,g);add(B(.06,.36,.3),'#263238',-.16,-.06,0,g);
  for(const e of[-.17,.17]){add(B(.34,.06,.07),'#1c1c1c',.22,.24,e,g);add(B(.05,.5,.07),'#1c1c1c',.39,.01,e,g);add(B(.07,.08,.09),'#c9ced4',.41,.02,e,g)}
  add(B(.05,.06,.42),'#1c1c1c',.4,-.14,0,g);add(Ball(.05),'#e53935',.2,-.28,.25,g);return g}
function roof(w,d,rise,x,y,z){const sh=new THREE.Shape([[-w/2,0],[w/2,0],[0,rise]].map(p=>new THREE.Vector2(...p)));
  add(new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false}),'#7a3b2e',x,y,z-d/2);
  const len=Math.hypot(w/2,rise),a=Math.atan2(rise,w/2);   // snow lying on both slopes
  for(const k of[-1,1])add(B(len+.25,.18,d+.3),'#f4f9ff',x+k*w/4,y+rise/2+.1,z).rotation.z=-k*a}
function win(x,y,z){add(B(.72,.72,.06),'#4a2f1b',x,y,z);add(B(.56,.56,.08),'#ffd978',x,y,z).material.emissive.set('#a87a20');
  add(B(.05,.56,.1),'#4a2f1b',x,y,z);add(B(.56,.05,.1),'#4a2f1b',x,y,z);add(B(.85,.12,.2),'#f4f9ff',x,y-.42,z+.06)}
function skin2(kind,col){const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');q.fillStyle=col;q.fillRect(0,0,128,128);
  const rows=kind==='stone'?6:8,rh=128/rows,bw=kind==='wood'?64:kind==='stone'?30:32;
  for(let r=0;r<rows;r++)for(let x=-(r%2)*bw/2;x<128;x+=bw){q.fillStyle=`rgba(${(r+x)%3?0:255},${(r+x)%3?0:255},${(r+x)%3?0:255},.1)`;q.fillRect(x,r*rh,bw,rh);
    q.strokeStyle=kind==='brick'?'#d8cfc4':'rgba(0,0,0,.45)';q.lineWidth=2;q.strokeRect(x,r*rh,bw,rh)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const wall=(w,a,d,kind,col,x,y,z)=>{const q=add(B(w,a,d),'#ffffff',x,y,z);q.material.map=skin2(kind,col);q.material.map.repeat.set(Math.max(1,Math.round(w/3)),Math.max(1,Math.round(a/2)));return q};
// four kinds of house: log cabin, two-storey brick, stone cottage, A-frame. near ones get the fine detail
function house(x,z,i,near){const k=i%4,w=[3.2,2.8,3.6,3][k],H2=[1.8,3.4,1.7,.6][k],d=2.4,f=z+d/2+.04,rise=k===3?3.2:1.4;
  wall(w,H2,d,['wood','brick','stone','wood'][k],['#8a5a32','#a4513c','#858d96','#76492a'][k],x,H2/2,z);
  if(k===0)for(let y=.15;y<H2;y+=.3)for(const e of[-1,1])add(Y(.14,.14,.4,8),'#a8743f',x+e*w/2,y,f-.1).rotation.x=Math.PI/2;
  roof(w+.5,d+.4,rise,x,H2,z);
  add(B(.86,1.3,.06),'#d9c3a0',x-w/4,.65,f);wall(.7,1.18,.08,'wood','#4a2f1b',x-w/4,.59,f+.03);add(Ball(.05),'#ffd24a',x-w/4+.22,.58,f+.12);
  const ws=[[x+w/4,1]];if(k===1)ws.push([x-w/4,2.4],[x+w/4,2.4]);
  for(const[wx,wy]of ws){win(wx,wy,f+.05);if(near)for(const e of[-1,1])add(B(.2,.74,.07),'#2f5d50',wx+e*.48,wy,f+.06)}
  if(k===3)win(x,1.9,z+d/2+.22);
  const cx=x+w/4,top=H2+rise;wall(.45,1.1,.45,'brick','#8d4636',cx,top-.3,z);add(B(.55,.14,.55),'#f4f9ff',cx,top+.3,z);
  for(let n=0;n<3;n++){const q=add(Ball(.22),'#dfe6ee',cx,top+.5,z);q.userData={x:cx,y:top+.45,o:n/3+i*.17};puffs.push(q)}
  if(!near)return;
  wall(w+.16,.28,d+.16,'stone','#5f6670',x,.14,z);add(B(1,.14,.45),'#9aa2ab',x-w/4,.07,f+.22);
  for(const e of[-1,1])add(B(.14,H2,.14),'#4a2f1b',x+e*w/2,H2/2,f);
  for(let n=0;n<11;n++)add(new THREE.ConeGeometry(.045,.18+(n%3)*.1,5),'#cdeeff',x-w/2+n*w/10,H2-.12,z+d/2+.22).rotation.x=Math.PI;
  add(B(.16,.22,.16),'#ffd978',x-w/4+.62,1.25,f+.08).material.emissive.set('#c89020');
  for(let n=0;n<6;n++)add(Y(.11,.11,.4,8),'#9a6a3c',x+w/2+.25+(n%3)*.22,.11+(n/3|0)*.2,z+.9).rotation.x=Math.PI/2}
function person(x,z,i){const g=group(x,0,z),coat=['#8e2b2b','#24508a','#2f6b45','#5b3a78','#b5651d'][i%5],skin=['#e8b48c','#c68a62','#f0c8a4'][i%3],
    cyl=(a,b,len,c,y,p)=>add(Y(a,b,len,12),c,0,y,0,p),ball=(r,c,px,py,pz,sx=1,sy=1,sz=1,p=g)=>{const q=add(Ball(r),c,px,py,pz,p);q.scale.set(sx,sy,sz);q.material.flatShading=false;return q};
  const legs=[-.12,.12].map(dx=>{const l=group(dx,.72,0,g);cyl(.095,.075,.66,'#2e3442',-.33,l);ball(.11,'#3a2517',0,-.66,.05,.9,.65,1.5,l);return l});
  cyl(.2,i%3?.25:.34,.66,coat,1.02,g);ball(.22,coat,0,1.32,0,1.15,.55,.85);cyl(.245,.25,.07,'#2a1c12',.86,g);
  for(let n=0;n<3;n++)ball(.022,'#e8d9a8',0,1.22-n*.12,.22+n*.008);
  cyl(.08,.08,.1,skin,1.41,g);ball(.17,skin,0,1.6,0,.95,1.1,.95);
  for(const e of[-1,1]){ball(.026,'#ffffff',e*.06,1.63,.15,1,.7,.6);ball(.014,'#2a1a10',e*.06,1.63,.168);ball(.04,'#3b2416',e*.06,1.675,.152,1,.25,.4);ball(.035,skin,e*.163,1.6,0,.5,1,.8)}
  ball(.032,skin,0,1.585,.17,.8,1.2,1);ball(.045,'#8a3b36',0,1.53,.147,1,.25,.4);
  ball(.175,['#3a2415','#141414','#8a8a8a'][i%3],0,1.64,-.045,1.03,1.05,.95);
  ball(.18,coat,0,1.73,-.01,1,.62,1);add(new THREE.TorusGeometry(.165,.033,6,16),'#eee6d8',0,1.71,0,g).rotation.x=Math.PI/2;
  add(new THREE.TorusGeometry(.1,.045,8,16),'#d9a21b',0,1.4,0,g).rotation.x=Math.PI/2;add(B(.1,.34,.05),'#d9a21b',.08,1.22,.21,g);
  const arms=[-1,1].map(e=>{const a=group(e*.29,1.3,0,g);cyl(.075,.055,.56,coat,-.28,a);ball(.065,'#4a3222',0,-.6,0,1,1.2,1,a);return a});
  g.scale.setScalar(i%4===3?.75:1);people.push({g,legs,arms,x,i,walk:i%2===0})}
const FIRE=4;
function worker(x,y,z,i){person(x,z,i);const q=people[people.length-1];q.g.position.y=y;q.work=true;q.walk=false;q.g.rotation.y=i%2?.5:-.5;q.g.scale.setScalar(1);
  add(Ball(.2),'#f5c518',0,1.76,0,q.g).scale.y=.65;add(Y(.23,.23,.03,14),'#f5c518',0,1.73,0,q.g);add(B(.36,.45,.08),'#ff6f00',0,1.08,.2,q.g);
  add(Y(.025,.025,.8,8),'#7a5230',0,-.6,.25,q.arms[1]).rotation.x=Math.PI/2;add(B(.16,.1,.24),'#59616b',0,-.6,.68,q.arms[1])}
function pad(cx,y,w,kind){const m=group(cx,y,0);
  add(B(w,.14,1.1),kind==='sink'?'#c9a227':kind==='move'?'#2e7d9a':'#6b737d',0,-.07,0,m);
  for(let n=0;n<w/.22-1;n++)add(B(.05,.02,1.05),'#2b3038',-w/2+.2+n*.22,.005,0,m);
  for(const e of[-1,1]){add(B(.08,.2,1.14),'#3b4048',e*(w/2-.04),-.1,0,m);add(B(.07,.07,1),'#3b4048',e*w*.25,-.35,-.4,m).rotation.x=-.8;
    if(kind)add(Y(.015,.015,2.2,6),'#222222',e*(w/2-.08),1.1,-.5,m)}
  const q={a:cx-w/2,b:cx+w/2,top:y,off:0,d:0,dy:0,t:'s',solid:true,m:new THREE.Group()};plats.push(q);if(kind)pads.push({q,m,kind,cx,y,w})}
// canvas pictures for the factory: old sooty brick, steel chequer plate, warning stripes, arched iron window
function paint(w,hh,draw){const c=document.createElement('canvas');c.width=w;c.height=hh;draw(c.getContext('2d'),w,hh);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const rnd=n=>{const q=Math.sin(n*78.233)*43758.5453;return q-Math.floor(q)};
const oldBrick=()=>paint(1024,512,(q,w,hh)=>{q.fillStyle='#8f7f72';q.fillRect(0,0,w,hh);
  const tones=['#7a3426','#8c4030','#6b2d22','#9a4a33','#5c2a22','#83382a','#a3563a'];
  for(let r=0,n=0;r<43;r++)for(let x=-(r%2)*14;x<w;x+=28){n++;q.fillStyle=tones[rnd(n)*tones.length|0];q.fillRect(x+1,r*12+1,26,10);
    q.fillStyle='rgba(255,220,190,.16)';q.fillRect(x+1,r*12+1,26,2);q.fillStyle='rgba(0,0,0,.25)';q.fillRect(x+1,r*12+9,26,2);
    if(rnd(n+.5)<.12){q.fillStyle='rgba(30,14,10,.4)';q.fillRect(x+3+rnd(n)*14,r*12+3,8,5)}}
  for(let i=0;i<60;i++){const x=rnd(i+9)*w,y=rnd(i+19)*hh,rad=20+rnd(i+29)*60,g=q.createRadialGradient(x,y,0,x,y,rad);
    g.addColorStop(0,`rgba(15,8,6,${.2+rnd(i)*.25})`);g.addColorStop(1,'rgba(15,8,6,0)');q.fillStyle=g;q.fillRect(x-rad,y-rad,rad*2,rad*2)}
  const soot=q.createLinearGradient(0,0,0,hh);soot.addColorStop(0,'rgba(10,6,6,.55)');soot.addColorStop(.3,'rgba(10,6,6,0)');soot.addColorStop(.85,'rgba(10,6,6,0)');soot.addColorStop(1,'rgba(10,6,6,.45)');q.fillStyle=soot;q.fillRect(0,0,w,hh)});
const chequer=()=>paint(128,128,q=>{q.fillStyle='#565d66';q.fillRect(0,0,128,128);
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){q.save();q.translate(x*16+8,y*16+8);q.rotate((x+y)%2?.78:-.78);q.fillStyle='#8a929c';q.fillRect(-6,-1.6,12,3.2);q.fillStyle='#343a42';q.fillRect(-6,1.6,12,1.2);q.restore()}
  for(let i=0;i<90;i++){q.fillStyle=`rgba(${i%3?'20,14,10':'150,80,40'},.18)`;q.beginPath();q.arc(rnd(i+1)*128,rnd(i+2)*128,1+rnd(i+3)*5,0,7);q.fill()}
  q.strokeStyle='#2b3038';q.lineWidth=2;q.strokeRect(0,0,128,128)});
const hazard=()=>paint(64,32,q=>{q.fillStyle='#e0ab17';q.fillRect(0,0,64,32);q.fillStyle='#23262b';for(let x=-32;x<96;x+=32){q.beginPath();q.moveTo(x,32);q.lineTo(x+16,32);q.lineTo(x+48,0);q.lineTo(x+32,0);q.fill()}});
const archGlass=()=>paint(128,256,q=>{q.beginPath();q.moveTo(8,250);q.lineTo(8,66);q.arc(64,66,56,Math.PI,0);q.lineTo(120,250);q.closePath();q.save();q.clip();
  const g=q.createLinearGradient(0,0,0,256);g.addColorStop(0,'#ffe6a8');g.addColorStop(.55,'#ffb347');g.addColorStop(1,'#b8601c');q.fillStyle=g;q.fillRect(0,0,128,256);
  for(let y=26;y<250;y+=32)for(let x=8;x<120;x+=28){q.fillStyle=`rgba(${rnd(x*y)<.5?'40,20,5':'255,250,220'},${rnd(x+y*3)*.3})`;q.fillRect(x,y,28,32)}
  q.fillStyle='rgba(235,245,255,.75)';q.beginPath();q.moveTo(8,250);for(let x=8;x<=120;x+=14)q.lineTo(x,234-rnd(x)*14);q.lineTo(120,250);q.fill();
  q.fillStyle='#23262b';for(let x=36;x<120;x+=28)q.fillRect(x-2,0,4,256);for(let y=58;y<250;y+=32)q.fillRect(0,y,128,4);q.restore();
  q.strokeStyle='#23262b';q.lineWidth=9;q.beginPath();q.moveTo(8,250);q.lineTo(8,66);q.arc(64,66,56,Math.PI,0);q.lineTo(120,250);q.closePath();q.stroke()});
function factory(){const x0=GOAL-2,x1=GOAL+21,mid=(x0+x1)/2,W=x1-x0,G=x=>GOAL+x;pads=[];gears=[];
  const IRON='#2f343c',STEEL='#4f5761',LIGHT='#8a939d',COPPER='#b87333',BRASS='#d8a13a',STONE='#8d857c';
  const bolt=new THREE.OctahedronGeometry(.045),coal=new THREE.DodecahedronGeometry(.14),brick=oldBrick(),plate=chequer(),stripe=hazard();
  const rivet=(x,y,z)=>add(bolt,'#aab2bc',x,y,z),box=(w,a,d,c,x,y,z)=>add(B(w,a,d),c,x,y,z),cyl=(r,len,c,x,y,z,n=12)=>add(Y(r,r,len,n),c,x,y,z);
  const textured=(w,a,d,map,rx,ry,x,y,z)=>{const q=add(B(w,a,d),'#ffffff',x,y,z);q.material.map=map.clone();q.material.map.needsUpdate=true;q.material.map.repeat.set(rx,ry);return q};
  const ring=(r,t,c,x,y,z,arc=Math.PI*2)=>add(new THREE.TorusGeometry(r,t,6,20,arc),c,x,y,z);
  // pipes with bolted flanges
  const pipeH=(x,y,z,len,r,c)=>{cyl(r,len,c,x,y,z).rotation.z=Math.PI/2;for(let d=-len/2+.2;d<len/2;d+=3.1){cyl(r*1.45,.12,STEEL,x+d,y,z).rotation.z=Math.PI/2;for(const k of[-1,1])rivet(x+d,y+k*r*1.2,z+r*.9)}};
  const pipeV=(x,y0,y1,z,r,c)=>{cyl(r,y1-y0,c,x,(y0+y1)/2,z);for(let y=y0+.25;y<y1;y+=2.4){cyl(r*1.45,.12,STEEL,x,y,z);for(const k of[-1,1])rivet(x+k*r*1.2,y,z+r*.9)}};
  const valve=(x,y,z)=>{ring(.2,.032,'#b3261e',x,y,z+.14);for(let n=0;n<3;n++)box(.38,.035,.03,'#b3261e',x,y,z+.14).rotation.z=n*Math.PI/3;cyl(.04,.2,LIGHT,x,y,z+.06).rotation.x=Math.PI/2};
  const gauge=(x,y,z,turn=.6)=>{cyl(.19,.08,BRASS,x,y,z,18).rotation.x=Math.PI/2;cyl(.15,.02,'#f4f1e6',x,y,z+.05,18).rotation.x=Math.PI/2;
    for(let n=0;n<7;n++){const a=-.5+n*.69;box(.015,.04,.01,IRON,x+Math.cos(a)*.115,y+Math.sin(a)*.115,z+.065).rotation.z=a-Math.PI/2}
    box(.02,.13,.012,'#c62828',x-Math.sin(turn)*.05,y+Math.cos(turn)*.05,z+.072).rotation.z=turn};
  const steam=(x,y,z)=>{for(let n=0;n<3;n++){const q=add(Ball(.16),'#dfe6ee',x,y,z);q.userData={x,y,o:n/3+x*.13};puffs.push(q)}};

  // shell: brick back and side walls, stone footing, snow on the roof, icicles, banded chimneys
  textured(W,12,.3,brick,1,1,mid,6,-2.4);
  for(const x of[x0,x1]){textured(.45,x===x0?8.8:12,x===x0?2.5:2.5,brick,.11,x===x0?.73:1,x,x===x0?7.6:6,-.1);textured(.6,12,1,brick,.05,1,x,6,-1.9);
    box(.3,3,.3,STEEL,x,1.5,-1.2);for(let y=.4;y<3;y+=.5)rivet(x,y,-1.03);
    for(let y=x===x0?3.6:.3;y<12;y+=.8)box(.72,.34,.5,(y*10|0)%16<8?STONE:'#a0968b',x,y,x===x0?1.05:1.1)}
  for(let x=.1,n=0;x<W;x+=.8,n++)box(.76,.34,.16,n%2?STONE:'#776f67',x0+x,.17,-2.2);
  box(W+.8,.35,3.2,IRON,mid,12.1,-1.15);box(W+1,.22,3.3,'#f4f9ff',mid,12.38,-1.15);
  for(let x=-.4,n=0;x<W+.4;x+=.42,n++){add(new THREE.ConeGeometry(.055,.2+rnd(n)*.45,5),'#cdeeff',x0+x,11.84-rnd(n)*.18,.42).rotation.x=Math.PI;
    if(n%3===0)add(Ball(.24+rnd(n+1)*.2),'#f4f9ff',x0+x,12.45,.1+rnd(n+2)*.3).scale.y=.45}
  for(const[dx,hh]of[[4,3.5],[13,2.6],[18,3]]){add(Y(.36,.5,hh,14),'#7d3d2f',G(dx),12.3+hh/2,-1.6);
    for(let y=.5;y<hh;y+=.9)ring(.49-y/hh*.12,.04,IRON,G(dx),12.3+y,-1.6).rotation.x=Math.PI/2;
    cyl(.46,.18,IRON,G(dx),12.3+hh,-1.6,14);add(Ball(.2),'#f4f9ff',G(dx)-.3,12.42+hh,-1.5).scale.y=.4;
    for(let n=0;n<5;n++){const q=add(Ball(.42),'#cfd6de',G(dx),12.5+hh,-1.6);q.userData={x:G(dx),y:12.4+hh,o:n/5+dx};puffs.push(q)}}

  // tall arched windows with stone arches and sills
  const glass=new THREE.MeshBasicMaterial({map:archGlass(),transparent:true}),pane=new THREE.PlaneGeometry(1.1,2.1);
  for(let n=0;n<5;n++)for(const y of[3.3,7.2,10.15]){const x=G(n*4.4),m=new THREE.Mesh(pane,glass);m.position.set(x,y,-2.235);h.add(m);
    for(let k=0;k<=8;k++){const t=k*Math.PI/8;box(.2,.17,.16,k%2?STONE:'#a0968b',x+Math.cos(t)*.61,y+.48+Math.sin(t)*.61,-2.2).rotation.z=t-Math.PI/2}
    box(1.4,.14,.34,STONE,x,y-1.07,-2.13);box(1.3,.08,.3,'#f4f9ff',x,y-.96,-2.12)}

  // riveted steel frame: columns, floor girders and the roof truss
  for(const dx of[-1.6,2.2,6.6,11,15.4,20.6]){const x=G(dx);box(.14,11.9,.14,STEEL,x,5.95,-2.14);
    for(const k of[-1,1])box(.07,11.9,.24,IRON,x+k*.13,5.95,-2.1);
    for(let y=.45;y<11.8;y+=.65)for(const k of[-1,1])rivet(x+k*.13,y,-1.96);
    box(.62,.18,.6,IRON,x,.09,-2.05);for(const y of[4.85,11.05])for(const k of[-1,1])box(.5,.08,.1,IRON,x+k*.27,y-.2,-2.04).rotation.z=k*.8}
  for(const y of[5.55,11.75]){box(W-.4,.1,.3,STEEL,mid,y,-2.1);for(let x=.4;x<W-.3;x+=.55)rivet(x0+x,y,-1.93)}
  for(let x=.5,n=0;x<W-1.2;x+=1.2,n++){box(1.55,.07,.07,IRON,x0+x+.6,11.45,-1.85).rotation.z=n%2?.68:-.68}
  box(W-.4,.12,.12,IRON,mid,11,-1.85);

  // pipework, valves, gauges and steam leaks
  pipeH(mid,5.2,-1.92,W-1,.16,COPPER);pipeH(mid,11.4,-1.92,W-1,.16,COPPER);pipeH(mid,4.78,-2.05,W-1,.08,LIGHT);
  for(const[dx,top]of[[3.4,11.4],[9.9,11.4],[19.3,5.2]]){pipeV(G(dx),.1,top,-1.98,.12,LIGHT);valve(G(dx),2.55,-1.98);gauge(G(dx)+.4,3.1,-2,dx);box(.3,.06,.06,LIGHT,G(dx)+.18,3.1,-2.05)}
  steam(G(3.4),4.3,-1.85);steam(G(19.3),3.9,-1.85);steam(G(9.9),6.6,-1.85);
  for(const[dx,y,r]of[[11,2,.8],[12.2,2.9,.5],[4,7,.7]]){const g=group(G(dx),y,-2.05);add(new THREE.TorusGeometry(r,.1,8,24),'#59616b',0,0,0,g);
    add(Y(r*.2,r*.2,.3,12),BRASS,0,0,0,g).rotation.x=Math.PI/2;
    for(let n=0;n<4;n++)add(B(r*2,.1,.08),'#59616b',0,0,0,g).rotation.z=n*Math.PI/4;
    for(let n=0;n<12;n++)add(B(.14,.14,.1),'#59616b',Math.cos(n*.524)*(r+.14),Math.sin(n*.524)*(r+.14),0,g).rotation.z=n*.524;gears.push(g)}

  // steel plate floor, warning stripes at the front, rails for the coal cart
  textured(W,.05,3.8,plate,W/1.3,3,mid,0,-.35);textured(W,.07,.22,stripe,W/.55,1,mid,.005,1.62);
  for(const z of[-1.22,-.82])box(9,.05,.07,LIGHT,G(13),.05,z);for(let x=8.7;x<17.5;x+=.55)box(.16,.03,.62,'#4a3224',G(x),.035,-1.02);

  // two furnaces: iron-banded brick, arched mouth with glowing coals, open door, hood and flue
  fire=[];for(const dx of[7.5,16]){const x=G(dx);textured(2,2,.9,brick,.14,.3,x,1,-1.75);
    for(const y of[.12,1.55,2]){box(2.14,.13,1.02,IRON,x,y,-1.75);for(let k=-.9;k<=.9;k+=.3)rivet(x+k,y,-1.22)}
    box(1.2,.7,.06,'#120804',x,.6,-1.27);add(new THREE.CircleGeometry(.6,20,0,Math.PI),'#120804',x,.95,-1.265);
    ring(.66,.09,IRON,x,.95,-1.24,Math.PI);for(const k of[-.66,.66])box(.18,.95,.12,IRON,x+k,.5,-1.24);
    for(let k=0;k<=6;k++){const t=k*Math.PI/6;rivet(x+Math.cos(t)*.66,.95+Math.sin(t)*.66,-1.14)}
    const door=group(x-.75,.62,-1.17);door.rotation.y=-1.15;add(B(.62,1,.07),STEEL,-.31,0,0,door);for(const y of[-.36,0,.36])add(B(.64,.07,.09),IRON,-.31,y,0,door);add(Ball(.05),BRASS,-.54,.12,.07,door);
    for(let n=0;n<16;n++){const q=add(coal,n%3?'#2a1a14':'#ff5a12',x-.5+rnd(n+dx)*1,.1+rnd(n+1)*.12,-1.2+rnd(n+2)*.14);q.scale.setScalar(.7+rnd(n+3)*.5);if(n%3===0)q.material.emissive.set('#b83200')}
    for(let k=-.4;k<=.41;k+=.2)cyl(.022,.5,IRON,x+k,.26,-1.08,6);box(1.1,.05,.06,IRON,x,.5,-1.08);
    add(Y(.3,.95,.65,4),IRON,x,2.38,-1.8).rotation.y=Math.PI/4;pipeV(x,2.65,5.15,-1.85,.2,STEEL);gauge(x+.62,1.8,-1.24,-.8);gauge(x-.62,1.8,-1.24,.9);
    for(const d of[-.3,0,.3]){const q=add(new THREE.ConeGeometry(.17,.6,8),'#ff7a1a',G(dx+d),.6,-1.2);q.material.emissive.set('#c83c00');fire.push(q)}}

  // the big boiler between the furnaces, and a standing tank by the far wall
  {const x=G(11.8),z=-1.7;cyl(.55,2.2,'#6d4438',x,1.05,z,20).rotation.z=Math.PI/2;
    for(const k of[-1.1,1.1])add(Ball(.55),'#6d4438',x+k,1.05,z).scale.x=.45;
    for(const k of[-.9,-.3,.3,.9]){ring(.56,.035,IRON,x+k,1.05,z).rotation.y=Math.PI/2;for(let t=-.9;t<=1;t+=.45)rivet(x+k,1.05+Math.sin(t)*.6,z+Math.cos(t)*.6)}
    for(const k of[-.75,.75]){box(.28,.6,.8,IRON,x+k,.3,z)}
    cyl(.24,.35,COPPER,x-.45,1.7,z);add(Ball(.24),COPPER,x-.45,1.86,z).scale.y=.6;pipeV(x-.45,1.9,4.75,z-.2,.09,COPPER);
    gauge(x+.05,1.15,z+.6,.3);valve(x+.62,1.02,z+.45);steam(x-.45,2.15,z+.1)}
  {const x=G(20.1),z=-1.65;cyl(.5,2.6,'#5b6f73',x,1.55,z,18);add(Ball(.5),'#5b6f73',x,2.85,z).scale.y=.5;
    for(const y of[.45,1.2,2,2.75]){ring(.51,.035,IRON,x,y,z).rotation.x=Math.PI/2;for(const t of[-.7,0,.7])rivet(x+Math.sin(t)*.55,y,z+Math.cos(t)*.55)}
    for(const k of[-.32,.32])box(.12,.3,.12,IRON,x+k,.15,z+.2);pipeV(x,3.05,5.1,z,.1,LIGHT);gauge(x,1.62,z+.55,-.4)}

  // coal heaps, coal cart, barrels, crates, anvil and shovels
  const heap=(x,z,wide,tall)=>{for(let n=0;n<55;n++){const t=rnd(n+x),u=rnd(n*3+x+1)*(1-t*.8),a=rnd(n*7+x)*6.283,q=add(coal,n%4?'#17191e':'#262a32',x+Math.cos(a)*u*wide,.06+t*tall*(1-u),z+Math.sin(a)*u*.3);
    q.scale.setScalar(.55+rnd(n+x+2)*.7);q.rotation.set(t*6,u*6,a)}};
  heap(G(8.9),-1.75,.6,.6);heap(G(17.6),-1.7,.8,.75);
  {const x=G(13.9),z=-1.02;box(1,.5,.56,'#6d4438',x,.5,z);box(1.08,.09,.62,IRON,x,.76,z);box(1.04,.07,.6,IRON,x,.34,z);
    for(const k of[-.34,.34]){for(const d of[-.22,.22]){cyl(.17,.08,IRON,x+k,.2,z+d,14).rotation.x=Math.PI/2;cyl(.05,.1,LIGHT,x+k,.2,z+d,8).rotation.x=Math.PI/2}
      for(let y=.42;y<.7;y+=.12)rivet(x+k*1.3,y,z+.3)}
    for(let n=0;n<18;n++)add(coal,n%4?'#17191e':'#262a32',x-.4+rnd(n+4)*.8,.8+rnd(n+5)*.14,z-.2+rnd(n+6)*.4).rotation.set(n,n*2,0)}
  for(const[dx,z,y]of[[-1.15,-1.7,0],[-.55,-1.8,0],[18.5,-1.1,0]]){add(Y(.24,.24,.72,12),'#7a5230',G(dx),.36+y,z);add(Y(.27,.27,.3,12),'#8a5f38',G(dx),.36+y,z);for(const k of[.12,.6])ring(.25,.025,IRON,G(dx),k+y,z).rotation.x=Math.PI/2}
  for(const[dx,y,w]of[[.25,.28,.56],[.3,.76,.4]]){box(w,w,w,'#9a7040',G(dx),y,-1.75);for(const k of[-1,1]){box(w+.04,.07,w+.04,'#5c3d22',G(dx),y+k*w*.44,-1.75);box(.07,w,w+.04,'#5c3d22',G(dx)+k*w*.44,y,-1.75)}box(w*1.15,.06,.04,'#5c3d22',G(dx),y,-1.75+w/2+.02).rotation.z=.78}
  {const x=G(10.4),z=-1.05;box(.34,.3,.28,'#4a2f1b',x,.15,z);box(.2,.14,.18,IRON,x,.37,z);box(.56,.13,.22,STEEL,x,.5,z);add(new THREE.ConeGeometry(.08,.24,8),STEEL,x-.39,.5,z).rotation.z=Math.PI/2}
  for(const[dx,lean]of[[6.55,.22],[17.05,-.25]]){cyl(.025,1.15,'#8a5a32',G(dx),.62,-1.55,8).rotation.z=lean;box(.24,.3,.04,LIGHT,G(dx)+Math.sin(lean)*.6,.13,-1.55).rotation.z=lean}

  // hanging chains with a crane hook, and lamps with a soft pool of light
  const chain=(x,y1,y0,z)=>{for(let y=y1,n=0;y>y0;y-=.13,n++){const q=ring(.07,.016,LIGHT,x,y,z);q.scale.y=1.35;q.rotation.y=n%2?Math.PI/2:0}};
  chain(G(1.1),5.1,3.1,-1.45);ring(.16,.045,BRASS,G(1.1),2.86,-1.45,4.4).rotation.z=2.2;box(.2,.18,.14,IRON,G(1.1),3.08,-1.45);
  const beam=new THREE.MeshBasicMaterial({color:'#ffc46a',transparent:true,opacity:.11,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
  for(const[dx,top,y]of[[5,5.05,3.9],[9,5.05,4.05],[14.2,5.05,3.2],[18.4,5.05,3.9],[5.5,11.3,10.7],[13.5,11.3,10.5]]){const x=G(dx),z=-1.4;chain(x,top,y+.2,z);
    add(new THREE.ConeGeometry(.3,.26,14,1,true),'#2f4a42',x,y+.08,z).material.side=THREE.DoubleSide;
    add(Ball(.09),'#ffe9a8',x,y-.05,z).material.emissive.set('#e0a020');
    const q=new THREE.Mesh(new THREE.ConeGeometry(.85,1.9,16,1,true),beam);q.position.set(x,y-1,z);h.add(q)}
  // sign over the door, on a riveted iron board
  box(3.7,.86,.12,IRON,G(1),4.2,1.22);for(const k of[-1.75,1.75])for(const e of[-.34,.34])rivet(G(1)+k,4.2+e,1.3);
  for(const k of[-1.4,1.4])chain(G(1)+k,5.6,4.6,1.22);sign('HEAT FACTORY',G(1),4.2,1.3);

  [[1,.5],[2,1],[3,1.5],[4,2],[5.2,2.5]].forEach(([x,y],n)=>{pad(G(x),y,n===4?1.4:1,0);const w=n===4?1.4:1;wall(w,y-.12,1,'stone','#5f6670',G(x),(y-.12)/2,-.05);textured(w,.13,.04,stripe,w/.55,1,G(x),y-.22,.47);
    for(const k of[-1,1]){box(.07,y-.12,.07,IRON,G(x)+k*(w/2-.02),(y-.12)/2,.47);for(let t=.18;t<y-.3;t+=.45)rivet(G(x)+k*(w/2-.02),t,.53)}});
  pad(G(7.6),3.2,.8,0);pad(G(9.6),3.9,.8,0);pad(G(11.5),4.6,.8,0);
  big=[[13.9,3.7,-.1],[17.6,6.95,-.9]].map(([gx,gy,gz])=>{const w=group(G(gx),gy,gz),R=1.2;
    add(new THREE.TorusGeometry(R,.16,10,40),'#6b737d',0,0,0,w);add(new THREE.TorusGeometry(R*.62,.07,8,32),'#8a939d',0,0,0,w);
    for(let n=0;n<20;n++){const a=n*Math.PI/10;add(B(.2,.24,.55),n%2?'#59616b':'#646c76',Math.cos(a)*(R+.16),Math.sin(a)*(R+.16),0,w).rotation.z=a+Math.PI/2}
    for(let n=0;n<6;n++){const a=n*Math.PI/3;add(B(R,.16,.2),'#7a828c',Math.cos(a)*R/2,Math.sin(a)*R/2,0,w).rotation.z=a;add(Ball(.06),'#d8c49a',Math.cos(a)*R*.62,Math.sin(a)*R*.62,.14,w)}
    add(Y(.28,.28,.7,16),'#b87333',0,0,0,w).rotation.x=Math.PI/2;return w});
  plats.push({a:G(13),b:G(14.8),top:5.05,off:0,d:0,dy:0,t:'s',solid:true,gear:true,m:new THREE.Group()});
  pads.push({q:plats[plats.length-1],kind:'gear',push:-2.3,m:new THREE.Group()});
  pad(G(16.3),5.7,.8,'sink');pad(G(18.4),6.5,.9,'move');pad(G(20.2),7.4,.7,0);
  plats.push({a:G(16.7),b:G(18.5),top:8.3,off:0,d:0,dy:0,t:'s',solid:true,gear:true,m:new THREE.Group()});
  pads.push({q:plats[plats.length-1],kind:'gear',push:2.3,m:new THREE.Group()});pad(G(15.4),8.8,.9,'sink');pad(G(9.4),9.4,7,0);
  for(let x=6;x<=13;x+=1.4)add(B(.07,.9,.07),'#c9a227',G(x),9.85,-.55);add(B(7,.08,.08),'#c9a227',G(9.4),10.3,-.55);
  wheels=WHEEL.map(x=>{add(B(.8,.12,.5),'#3b4048',G(x),9.46,-.75);add(Y(.09,.13,1.1,10),'#8a939d',G(x),10,-.75);
    const w=group(G(x),10.55,-.55);add(new THREE.TorusGeometry(.5,.065,10,32),'#3a2415',0,0,0,w);add(new THREE.TorusGeometry(.5,.02,6,32),'#d8a13a',0,0,.06,w);
    for(let n=0;n<3;n++)add(B(.98,.07,.05),'#c9ced4',0,0,0,w).rotation.z=n*Math.PI/3;
    for(let n=0;n<6;n++)add(Ball(.08),'#c62828',Math.cos(n*1.047)*.57,Math.sin(n*1.047)*.57,0,w);add(Ball(.13),'#d8a13a',0,0,.05,w);return w});
  flames=[];for(let n=0;n<70;n++){const q=add(new THREE.ConeGeometry(.2,.8,7),['#ff3d00','#ff7a1a','#ffc400'][n%3],0,-50,-1.5);
    q.material.emissive.set(['#a01800','#c84a00','#c89000'][n%3]);q.material.transparent=true;q.visible=false;flames.push(q)}
  glow=new THREE.PointLight('#ff8a20',0,25);glow.position.set(G(9.4),6,1);h.add(glow);
  [[6,0,-1.3],[9.5,0,-1.5],[14.5,0,-1.3],[19,0,-1.4],[9.4,9.4,-.9]].forEach(([x,y,z],n)=>worker(G(x),y,z,n+1))}
function tower(){
  add(B(3.6,H,2.4),'#8b98a8',TX,H/2,-2.2);
  for(let r=0;r<H*2;r++)for(let c=0;c<4;c++)if((r*7+c*3)%3)add(B(.8,.4,.08),(r+c)%2?'#a3afbd':'#748092',TX-1.3+c*.9+(r%2)*.1,r*.5+.25,-.98);
  for(let y=4;y<H;y+=4){add(B(3.9,.25,2.7),'#f4f9ff',TX,y,-2.2);win(TX+.6,y-1.8,-.9)}
  add(B(1,1.6,.1),'#4a2f1b',TX+.6,.8,-.92);
  for(const x of[-1.8,1.8])add(B(.25,H,.25),'#5c3d22',TX+x,H/2,-.95);
  add(B(5.4,.35,3.6),'#6b5a55',TX-.6,H-.2,-.9);
  for(let x=-2.6;x<=1.9;x+=.75)add(B(.12,.8,.12),'#5c3d22',TX+x,H+.35,-2.6);add(B(5,.1,.14),'#8a5a32',TX-.4,H+.75,-2.6);
  add(Y(.05,.05,2.4,6),'#444444',TX+1.9,H+1.2,-2.5);flag=add(B(1,.6,.05),'#e53935',TX+2.45,H+2.1,-2.5)}
let note;   // small on-screen hint (the global say() opens the menu, so it isn't used here)
function say(text){if(note?.isConnected&&note.textContent===text)return;note?.remove();const d=note=document.createElement('div');d.textContent=text;
  d.style.cssText='position:fixed;top:22%;left:0;right:0;z-index:99;text-align:center;color:#fff;font:700 18px sans-serif;text-shadow:0 2px 6px #000;pointer-events:none';
  document.body.appendChild(d);setTimeout(()=>d.remove(),1500)}
function make(){
  h=group(0,0,0,world);
  // parachute shop: everything is free
  for(const x of[-1.6,1.6])add(Y(.08,.08,2.6),'#6e4a28',SHOP+x,1.3,-1.6);
  add(B(3.4,.9,.8),'#8a5a32',SHOP,.45,-2);add(B(3.8,.18,1.8),'#f4f9ff',SHOP,2.7,-1.9);
  ['#e53935','#1e88e5','#fdd835'].forEach((c,i)=>pack(c,SHOP-1+i,1.22,-1.9).rotation.y=-Math.PI/2);
  sign('PARACHUTE: 10 COINS',SHOP,3.2,-1.2);
  // the big tower and its ladder
  people=[];puffs=[];tower();
  { const x=TX+5.2,w=(a,b,d,y,z,col,rx)=>{const q=add(B(a,b,d),'#ffffff',x,y,z);q.material.map=skin2('brick',col);q.material.map.repeat.set(rx,2)};
    w(.6,5,44,2.5,-19,'#9a4f3a',15);add(B(.85,.25,44.2),'#f4f9ff',x,5.1,-19);
    for(let z=3;z>=-41;z-=4.4){w(.9,5.3,.6,2.65,z,'#7d3d2f',1);add(Ball(.28),'#f4f9ff',x,5.55,z)} }
  for(const x of[-.45,.45]){add(Y(.07,.09,H+1.2,8),'#7a5230',LX+x,(H+1.2)/2,-.5);add(Ball(.09),'#5c3d22',LX+x,H+1.2,-.5);
    add(B(.3,.12,.3),'#f4f9ff',LX+x,.06,-.5)}
  for(let n=0,y=.4;y<H;y+=.5,n++){add(Y(.05,.05,1.04,8),n%3?'#b98a54':'#a67845',LX,y,-.5).rotation.z=Math.PI/2;
    for(const x of[-.45,.45])add(new THREE.TorusGeometry(.095,.025,5,10),'#d8c49a',LX+x,y,-.5).rotation.x=Math.PI/2}
  for(let y=2;y<H;y+=3.5)for(const x of[-.45,.45]){add(B(.07,.07,.55),'#3b4048',LX+x,y,-.77);add(Ball(.06),'#22262c',LX+x,y,-.42)}
  // balloon
  balloon=group(TX,H,0);basket=group(0,0,0,balloon);skin=group(0,0,0,balloon);
  {const rod=(a,b,r,col,p)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),m=add(Y(r,r,d.length(),6),col,0,0,0,p);
      m.position.copy(A).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m};
    const wc=document.createElement('canvas');wc.width=wc.height=64;const c=wc.getContext('2d');c.fillStyle='#8a5a2c';c.fillRect(0,0,64,64);
    for(let y=0;y<8;y++)for(let x=-1;x<8;x++){c.fillStyle=(x+y)%2?'#b98248':'#6e451f';c.fillRect(x*8+(y%2)*4,y*8+1,7,6)}
    const weave=new THREE.CanvasTexture(wc);weave.wrapS=weave.wrapT=THREE.RepeatWrapping;weave.repeat.set(3,1);
    const panel=(w,a,d,x,y,z)=>{const m=add(B(w,a,d),'#ffffff',x,y,z,basket);m.material.map=weave;return m};
    add(B(2.1,.14,1.5),'#4a2f1b',0,.02,0,basket);for(const z of[-.72,.72])panel(2.1,.75,.09,0,.45,z);for(const x of[-1.02,1.02])panel(.09,.75,1.44,x,.45,0);
    for(const z of[-.72,.72])rod([-1.07,.85,z],[1.07,.85,z],.08,'#3a2415',basket);for(const x of[-1.04,1.04])rod([x,.85,-.74],[x,.85,.74],.08,'#3a2415',basket);
    for(const x of[-1.15,1.15])for(const z of[-.4,.4]){rod([x,.85,z],[x,.45,z],.015,'#d8c49a',basket);add(Ball(.17),'#c2a878',x,.32,z,basket).scale.y=1.3}
    // envelope: a teardrop of coloured gores, open at the mouth
    const prof=[[.62,3],[1.15,3.45],[1.9,4.25],[2.38,5.2],[2.42,5.95],[2.1,6.75],[1.45,7.35],[.7,7.68],[.02,7.8]].map(p=>new THREE.Vector2(...p));
    for(let n=0;n<16;n++){const m=add(new THREE.LatheGeometry(prof,3,n*Math.PI/8,Math.PI/8),['#d32f2f','#fdd835','#f5f5f5','#fdd835'][n%4],0,0,-.3,skin);
      m.material.side=THREE.DoubleSide;m.material.flatShading=false}
    for(const[r,y,col]of[[.63,3,'#5c3d22'],[2.44,5.55,'#1e4f8a']])add(new THREE.TorusGeometry(r,.07,8,40),col,0,y,-.3,skin).rotation.x=Math.PI/2;
    // four ropes: basket corner to the mouth ring
    for(const x of[-1,1])for(const z of[-1,1]){rod([x*1.02,.85,z*.72],[x*.44,3,-.3+z*.44],.022,'#d8c49a',skin);
      rod([x*1.02,.85,z*.72],[x*.28,2.45,-.3+z*.28],.035,'#59616b',skin);add(Ball(.06),'#3b4048',x*1.02,.87,z*.72,basket)}
    add(Y(.3,.24,.22,12),'#9aa2ab',0,2.45,-.3,skin);add(new THREE.ConeGeometry(.18,.55,8),'#ffb300',0,2.82,-.3,skin).material.emissive.set('#d86000')}
  skin.bits=Array.from({length:26},(_,i)=>{const q=add(new THREE.TetrahedronGeometry(.45),i%2?'#e53935':'#fdd835',0,5,-.6,balloon);q.visible=false;return q});
  birds=Array.from({length:7},(_,i)=>{const b=group(0,-50,0);add(Ball(.28),'#20262e',0,0,0,b).scale.set(1.5,.8,.8);
    add(new THREE.ConeGeometry(.1,.35,5),'#ffb300',-.55,0,0,b).rotation.z=Math.PI/2;
    b.wings=[-1,1].map(d=>{const w=group(0,0,0,b);add(B(.35,.05,.8),'#353d49',0,0,d*.5,w);return w});b.visible=false;return b});
  // the village
  add(B(90,.7,32),'#f3f8fc',LAND+2,-.36,-7);
  const rc=document.createElement('canvas');rc.width=rc.height=128;const q=rc.getContext('2d');q.fillStyle='#4d5159';q.fillRect(0,0,128,128);
  for(let r=0;r<6;r++)for(let c=-1;c<5;c++){q.fillStyle=['#8b8f96','#777b84','#9a9ea4'][(r+c+3)%3];q.beginPath();q.ellipse(c*32+(r%2)*16+16,r*21+11,14,8.5,0,0,7);q.fill()}
  const tex=new THREE.CanvasTexture(rc);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(24,1);
  const road=new THREE.Mesh(new THREE.PlaneGeometry(60,2.4),new THREE.MeshPhongMaterial({map:tex}));road.rotation.x=-Math.PI/2;road.position.set(LAND+2,.012,0);road.receiveShadow=true;h.add(road);
  for(const z of[-1.3,1.3])add(B(43,.1,.22),'#c9d3de',LAND-6.5,.03,z);
  [-18,-12.5,-7,3.5,9,27].forEach((x,i)=>house(LAND+x,-4.4-(i%2)*1.5,i,true));
  factory();
  [-15,-9.5,-4,5.8,11.5,-21,1].forEach((x,i)=>person(LAND+x,-2.2-(i%3)*.4,i));
  for(const x of[-10,1,12]){add(Y(.07,.09,2.6,6),'#333a44',LAND+x,1.3,-1.8);add(Ball(.2),'#ffd978',LAND+x,2.7,-1.8).material.emissive.set('#c89020')}
  for(let i=0;i<14;i++)house(LAND-30+i*4.6,-10-(i%3)*3,i+2,false);
  for(let i=0;i<20;i++)add(new THREE.ConeGeometry(.9,2.8,8),'#1f4a3c',LAND-28+i*3.3,1.4,-19-(i%3));
  plats.push({a:END-1,b:LAND+40,top:0,off:0,d:0,dy:0,t:'s',solid:true,m:new THREE.Group()});
  packs=[0,1].map(i=>pack(i?'#1e88e5':'#43a047',0,-50,0));
  if(!bagged&&typeof Bag!=='undefined'){bagged=true;Bag.add(()=>mine()&&got[me]&&!worn[me]?['🪂 Parachute']:[]);
    Bag.use(it=>{if(!mine()||!it.includes('Parachute'))return false;worn[me]=true;sfx('box');return true})}
  drops=[0,1].map(n=>{const g=group(LAND+(n?1.6:-1.6),0,-.7),col=n?'#1e88e5':'#e53935',geo=new THREE.PlaneGeometry(2.6,1.7,30,18),a=geo.attributes.position,cs=[],A=new THREE.Color(col),Z=new THREE.Color('#eeeeee');
    for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),edge=Math.max(0,1-(x*x/1.7+y*y/.72)*.8);
      a.setXYZ(i,x*(1+Math.sin(y*5+n)*.09),(Math.abs(Math.sin(x*4+y*3+n)*Math.cos(y*7-x*2))*.3+Math.sin(x*11+y*9)*.035)*(.3+edge),y*(1+Math.cos(x*4)*.14));
      const c=Math.floor((x+1.3)*3.4)%2?Z:A;cs.push(c.r,c.g,c.b)}
    geo.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));geo.computeVertexNormals();
    const cloth=new THREE.Mesh(geo,new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,shininess:25}));g.add(cloth);
    const bag=pack(n?'#1e88e5':'#43a047',n?-1.6:1.6,.2,.5);g.add(bag);bag.rotation.z=1.4;
    const pts=[];for(let i=0;i<8;i++){const s=new THREE.Vector3((n?1:-1)*1.1,.1,-.6+i*.17),e=new THREE.Vector3(bag.position.x,.12,.5);
      const mid=s.clone().lerp(e,.5);mid.y=.02;mid.z+=Math.sin(i*2)*.3;pts.push(s,mid,mid,e)}
    g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:'#2b2b2b'})));
    const mats=[];g.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.transparent=true;mats.push(o.material)}});g.visible=false;return{g,cloth,mats}});
  puffs.forEach(q=>Object.assign(q.material,{transparent:true,opacity:.55,flatShading:false,depthWrite:false}));
  {person(LAND-3,-.95,2);const q=people[people.length-1];q.sweep=true;q.walk=false;q.g.scale.setScalar(1);
    add(Y(.025,.025,1.25,8),'#8a5a32',0,.62,.5,q.g).rotation.x=-.65;add(B(.5,.1,.16),'#5c3d22',0,.14,.9,q.g);
    for(let n=0;n<9;n++)add(Y(.012,.028,.18,5),'#d9b45a',-.2+n*.05,.05,.9,q.g);
    q.snow=[0,1,2,3,4].map(()=>add(Ball(.05),'#ffffff',0,.1,1.05,q.g))}
  burst=Array.from({length:24},(_,n)=>add(Ball(.12),'#ffffff',0,-50,0));
  chutes=[0,1].map(i=>{const q=canopy(0,-50,0,i?'#1e88e5':'#fdd835');q.visible=false;return q});
}
function reset(){got=[false,false];up=[false,false];hy=[0,0];walk=upKey=false;worn=[false,false];hold2=0;thud=handDown=false;F.air=false;grab=[-1,-1];high=[0,0];lost=false;doneT=0;st=0;cnt=0;last=-1;armed=false;jumpT=[-9,-9];prevY=[0,0];L.end=END;T=0;done=popped=false;
  if(balloon){balloon.position.set(TX,H,0);basket.position.set(0,0,0);basket.rotation.set(0,0,0);skin.visible=true;skin.bits.forEach(q=>q.visible=false)}}
function merge(root,keep){root.children.filter(c=>c.isGroup).forEach(c=>merge(c,keep));const by={};
  for(const m of root.children){const t=m.material;if(!m.isMesh||keep.has(m)||m.children.length||t.map||t.transparent||t.vertexColors)continue;
    (by[[t.color.getHex(),t.emissive.getHex(),t.flatShading,t.side,root===h?Math.floor(m.position.x/16):0]]??=[]).push(m)}
  for(const list of Object.values(by)){if(list.length<2)continue;const pos=[],nor=[];
    for(const m of list){m.updateMatrix();const q=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(m.matrix);
      for(const v of q.attributes.position.array)pos.push(v);for(const v of q.attributes.normal.array)nor.push(v);q.dispose();root.remove(m)}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
    const one=new THREE.Mesh(geo,list[0].material);one.castShadow=root===h;root.add(one)}}
const oldBuild=build;build=function(n){h?.parent?.remove(h);h=null;L.end=END;oldBuild(n);if(mine()){make();merge(h,new Set([...puffs,...fire,...flames,...burst,...gears,flag,...(skin.bits||[]),...people.flatMap(q=>q.snow||[])]));reset()}};
const oldRestart=restart;restart=function(a){oldRestart(a);if(mine())reset()};
const hold=(p,x,y)=>Object.assign(p,{x,y,vx:0,vy:0,tx:x,ty:y});
const oldStep=step;step=function(dt,t){
  if(!mine()||!h)return oldStep(dt,t);
  const live=playing&&!(freeze>0),ride=T>0&&!walk;
  // solo: switch child even while on the ladder or the tower top
  if(live&&solo&&!ride&&wantSwap>0&&(up[0]||up[1]||hy[0]||hy[1])){wantSwap=0;const x=P.x,y=P.y;
    Object.assign(P,{x:F.x,y:F.y,vy:0,vx:0,on:null});Object.assign(F,{x,y,tx:x,ty:y,vy:0,face:P.face});Object.assign(lastF,{x,y});reach.reverse();me=1-me}
  const onFoot=!up[me]&&(hy[me]>0||Math.abs(P.x-LX)<.8&&P.y<.3);
  if(ride||up[me]||onFoot){P.buf=0;wantSwap=0}
  if(live&&hy[me]&&keys.r-keys.l){P.x=LX+(keys.r-keys.l)*.95;P.vy=0;hy[me]=0}
  if(mine()&&walk&&playing)for(const{q,m,kind,cx,y,w,push}of pads){
    if(kind==='gear'){q.d=P.on===q?push*dt:0;continue}
    if(kind==='move'){const o=Math.sin(t*1.6)*1.1;q.d=o-q.off;q.off=o}
    else{const occ=[P,F].some(p=>Math.abs(p.x-cx)<w/2+.2&&Math.abs(p.y-q.top)<.15),top=Math.max(y-.9,Math.min(y,q.top+(occ?-.6:.8)*dt));q.dy=top-q.top;q.top=top}
    m.position.set(cx+q.off,q.top,0)}
  const who2=me;oldStep(dt,t);if(me!==who2){P.on=P.on||{t:'k',d:0,dy:0};F.air=false}if(!live||!playing)return;
  const i=me,f=1-me,seat=k=>TX+(k?.5:-.5);

  if(!got[i]&&!T&&P.x>SHOP-1.8&&P.x<SHOP+2.2)say('Press the hand button to buy a parachute: 10 coins');
  else if(got[i]&&!worn[i]&&!T)say('Open the bag and tap the parachute to wear it');
  if(!ride&&!walk){
    const near=!up[i]&&(hy[i]>0||Math.abs(P.x-LX)<.8&&P.y<.3);
    if(near&&upKey){hy[i]=Math.min(H,Math.max(.25,hy[i])+3*dt);if(hy[i]>=H){up[i]=true;hy[i]=0;sfx('box')}}
    if(hy[i]){hold(P,LX,hy[i]);P.on=null}
    else if(!up[i]&&P.x>TX+4.4&&P.x<TX+7)P.x=TX+4.4;   // compound wall
    if(up[i]){hold(P,seat(i),H+.1);P.on={t:'k',d:0,dy:0}}
    if(solo){if(up[f])hold(F,seat(f),H+.1);else if(hy[f])hold(F,LX,hy[f])}
    else up[f]=F.y>H-.5&&Math.abs(F.x-TX)<2;
    if(!up[i]&&!hy[i]&&P.x>TX+4)say('🧱 A compound wall! Go back and climb the ladder');
    else if(up[i]&&!worn[i])say('⚠ No parachute! You will fall when the balloon pops');
    else if(near&&!hy[i])say('Hold the up button to climb the ladder');
    else if(up[i]&&!up[f])say(solo?'Now switch and climb with your friend':'Wait in the balloon for your friend');
    else if(P.x>L.door&&P.x<LX&&!got[i])say('Buy your parachute at the shop: 10 coins');
    if(up[0]&&up[1]){T=.001;sfx('win')}
    return}
  if(walk){
    T+=dt;
    const G=x=>GOAL+x,at9=(p,n)=>Math.abs(p.x-G(WHEEL[n]))<.06&&Math.abs(p.y-9.4)<.2;
    if(keys.l||keys.r)grab[i]=-1;
    if(grab[i]>=0){hold(P,G(WHEEL[grab[i]])-(handDown||done?0:.3),9.4);P.on={t:'k',d:0,dy:0}}
    if(solo&&grab[f]>=0)hold(F,G(WHEEL[grab[f]])-(handDown?0:.3),9.4);
    // falling from the climb is deadly: back to the factory door
    if(!done){let fell=false;
      {const p=P;
        for(const[x,y,w]of STAIRS)if(p.y<y-.2&&p.x>G(x-w/2)-.25&&p.x<G(x+w/2)){p.x=G(x-w/2)-.25;p.vx=0}}
      for(const[p,n]of[[P,i],[F,f]]){const stood=p===P?p.on:solo?!p.vy:!p.air;if(stood&&p.y<.05&&p.x>G(.4))fell=true}
      if(P.x>G(20.3)){P.x=G(20.3);P.vx=0}
      if(fell){high=[0,0];lost=true;grab=[-1,-1];hold2=0;sfx('fall');noise(.4,250,.4);
        hold(P,G(-1.2-i*.7),0);P.on=plats[plats.length-1];if(solo)hold(F,G(-1.2-f*.7),0);
        flash.style.opacity=.75;setTimeout(()=>flash.style.opacity=0,500)}}
    const both=at9(P,0)&&at9(F,1)||at9(P,1)&&at9(F,0);
    if(!done){hold2=both?hold2+dt:Math.max(0,hold2-dt);if(both&&(tick-=dt)<0){tick=.35;clank(.07)}
      if(hold2>5){done=true;doneT=T;grab=[-1,-1];roar()}}
    say(done?'🔥 The fire is back! The whole village is happy!':P.x<G(0)?'🏭 Walk into the heat factory. A fall from the climb is deadly'
      :P.y<9?'Climb: pads, the giant gear (keep running!), sinking pads and the lift'
      :grab[i]<0?'Stand at a wheel and hold the hand button'
      :both?'Turning together… '+Math.min(100,Math.floor(hold2*20))+'%':!handDown?'Keep holding the hand button to turn':solo?'Switch, take the other wheel, then hold':'Your friend must hold the other wheel too');
    if(done&&T-doneT>7&&(solo||!me)&&playing){playing=false;finish(level+1)}
    return}
  T+=dt;
  const k=Math.min(1,T/POP),bx=TX+40*k*k*(3-2*k),by=H+5*Math.min(1,T/4);
  if(T<POP){balloon.position.set(bx,by,0);hold(P,bx+(i?.5:-.5),by+.1);hold(F,bx+(f?.5:-.5),by+.1);P.on=null;say(T<6?'🎈 Up, up and away!':'🐦 Look out! Birds!')}
  else{
    if(!popped){popped=true;skin.visible=false;sfx('fall');if(!worn[me])noise(1.8,900,.2,'bandpass')}
    const u=Math.min(1,(T-POP)/(DOWN-POP)),e=u*u*(3-2*u);
    basket.position.y=Math.max(.1-balloon.position.y,-7*(T-POP)**2);basket.rotation.z=basket.position.y>.2-balloon.position.y?(T-POP)*2:.5;
    for(const[p,n]of[[P,i],[F,f]]){const x=bx+(n?.5:-.5);
      if((solo||n===i)&&!worn[n]){const q=T-POP,hit=Math.sqrt((by+.1)/6);hold(p,x+1.2*Math.min(q,hit)*(n?1:.6),Math.max(0,by+.1-6*q*q));
        if(q>=hit){if(!thud){thud=true;noise(.5,180,.5);beep(70,.4,.2,'sine')}if(q>hit+1.5)return die()}}
      else hold(p,x+(LAND+(n?.7:-.7)-x)*e+Math.sin(u*9+n)*.5*Math.sin(Math.PI*u),(by+.1)*(1-e))}
    P.on=u>=1?plats[plats.length-1]:null;
    say(u<1?'💥 Pop! Parachutes open!':'🏘 Safe in the snow village');
    if(u>=1){walk=true;got=[false,false];worn=[false,false];L.end=GOAL+22;up=[false,false]}}
};
const oldIntro=window.TwinTrekIntro;window.TwinTrekIntro=x=>{x=oldIntro?oldIntro(x):x;if(mine()&&playing&&(T>0&&!walk||up[me]||hy[me]>0))zoom=Math.max(zoom,6);return x};
const render=gl.render.bind(gl);gl.render=(s,c)=>{
  if(s===scene&&mine()&&h){const now=performance.now()/1000;
    [0,1].forEach(n=>{const p=n===me?P:F,k=kids[n],falling=T>=POP&&T<DOWN;
      packs[n].visible=worn[n]&&k.visible;packs[n].position.set(p.x-p.face*.3,p.y+.75,k.position.z);packs[n].rotation.y=p.face<0?Math.PI:0;
      if(!T&&hy[n]||!solo&&!T&&Math.abs(p.x-LX)<.3&&p.y>.2&&p.y<H){packs[n].position.set(p.x,p.y+.75,k.position.z+.3);packs[n].rotation.y=Math.PI/2}
      if(walk)chutes[n].visible=false;

      chutes[n].visible=falling&&(worn[n]||!solo&&n!==me);chutes[n].position.set(p.x,p.y,k.position.z);chutes[n].rotation.z=Math.sin(now*2+n)*.12;
      if(!T&&p.x>LX-.3&&p.x<LX+.3&&p.y>.2&&p.y<H){k.rotation.y=Math.PI;   // climbing: hands and feet on the rungs
        k.limbs.forEach((l,m)=>l.rotation.x=(m<2?0:-2.5)+Math.sin(p.y*6+(m%2)*Math.PI)*.6)}});
    if(me!==lastMe){lastMe=me;kids.forEach(k=>{k.was=false;k.squash=0})}
    gears.forEach((q,n)=>q.rotation.z=now*(n%2?-.8:.6));
    if(big)big.forEach((w,n)=>w.rotation.z=now*(n?-1.9:1.9));
    wheels.forEach(w=>w.rotation.z=-hold2*2.6);
    kids.forEach((k,n)=>{const p=n===me?P:F;if(walk&&!done&&WHEEL.some(x=>Math.abs(p.x-GOAL-x)<.06)&&p.y>9){k.rotation.y=Math.PI;k.rotation.z=Math.sin(hold2*5)*.12}else k.rotation.z=0;
      const q=T-POP,hit=Math.sqrt((H+5.1)/6);if(walk||T<=POP||worn[n]||!solo&&n!==me)return;   // tumbling down, then lying in the snow
      if(q<hit){k.rotation.z=q*q*4*(n?-1:1);k.rotation.y=Math.sin(q*7)}else{k.rotation.z=(n?-1:1)*Math.PI/2;k.position.y=.25}});
    burst.forEach((d,n)=>{const p=n%2&&solo?F:P,u=T-POP-Math.sqrt((H+5.1)/6);d.visible=!walk&&!worn[me]&&u>0&&u<1;
      if(d.visible)d.position.set(p.x+Math.cos(n*2.4)*u*2,Math.max(0,Math.sin(Math.PI*u)*(.4+(n%5)*.22)),Math.sin(n*2.4)*u)});
    flames.forEach((q,n)=>{q.visible=done;if(!done)return;const u=(now*1.3+n*.137)%1,src=[[7.5,2.1,-1.5],[16,2.1,-1.5],[4,15.5,-1.6],[13,14.7,-1.6],[18,15,-1.6],[2,0,-1.3]][n%6];
      q.position.set(GOAL+src[0]+Math.sin(n*7+now*5)*.35*(1-u*.5),src[1]+u*2.4,src[2]+Math.cos(n*3)*.2);q.scale.setScalar((1.5-u)*(.8+Math.sin(now*14+n)*.2));q.material.opacity=1-u*u});
    if(glow)glow.intensity=done?1.8+Math.sin(now*12)*.4:0;
    if(walk&&mine()&&playing&&P.x>GOAL-3&&Math.floor(now*1.4)!==lastBeat){lastBeat=Math.floor(now*1.4);noise(.9,160,.12);if(lastBeat%2)clank(.025);
      if(done){noise(.5,900,.15,'bandpass');beep([523,659,784,880][lastBeat%4],.3,.07,'triangle')}}
    people.forEach(q=>{const a=now*(q.walk?.7:1)+q.i*2;
      if(q.sweep){const u=now*.14,dir=Math.cos(u)>0?1:-1,w=Math.sin(now*5);q.g.position.x=q.x+Math.sin(u)*13;q.g.rotation.y=dir*Math.PI/2+w*.22;
        q.legs.forEach((l,m)=>l.rotation.x=Math.sin(now*3+m*Math.PI)*.3);q.arms.forEach(l=>l.rotation.x=-.75-w*.18);
        q.snow.forEach((d,n)=>{const v=(now*1.6+n/5)%1;d.position.set((n-2)*.09+w*.2,.06+Math.sin(v*3.14)*.25,1+v*.45);d.scale.setScalar(1-v)})}
      else if(done){q.g.position.y=(q.y0??=q.g.position.y)+Math.abs(Math.sin(now*7+q.i))*.35;q.arms.forEach((l,m)=>{l.rotation.x=0;l.rotation.z=(m?1:-1)*(2.6+Math.sin(now*9)*.3)})}
      else if(q.work){const u=Math.sin(now*3+q.i);q.arms[1].rotation.x=-1.2-u*.8;q.arms[0].rotation.x=-.6-u*.3}
      else{const dt=Math.min(.1,now-(q.last||now));q.last=now;const p=q.g.position;
        const dx=(q.tx??p.x)-p.x,dz=(q.tz??p.z)-p.z,d=Math.hypot(dx,dz);
        if(d<.15){if(!q.rest)q.rest=now+.5+Math.random()*2;if(now>q.rest){q.rest=0;q.tx=Math.max(LAND-24,Math.min(LAND+13,p.x+(Math.random()-.5)*16));
          q.tz=Math.random()<.6?-3.1+Math.random()*2:1.7+Math.random()*1.8}q.legs.forEach(l=>l.rotation.x=0);q.arms.forEach(l=>{l.rotation.x=0;l.rotation.z=0})}
        else{const v=Math.min(d,(.8+(q.i%3)*.25)*dt);p.x+=dx/d*v;p.z+=dz/d*v;let turn=Math.atan2(dx,dz)-q.g.rotation.y;turn=Math.atan2(Math.sin(turn),Math.cos(turn));q.g.rotation.y+=turn*Math.min(1,dt*7);
          q.legs.forEach((l,m)=>l.rotation.x=Math.sin(a*6+m*Math.PI)*.5);q.arms.forEach((l,m)=>{l.rotation.x=-Math.sin(a*6+m*Math.PI)*.4;l.rotation.z=0})}}});
    puffs.forEach(q=>{const u=(now*.35+q.userData.o)%1;q.position.set(q.userData.x+u*.7,q.userData.y+u*1.6,q.position.z);q.scale.setScalar(.5+u)});
    flag.rotation.y=Math.sin(now*4)*.3;
    fire.forEach((q,n)=>{q.scale.setScalar((done?1.4:.9)*(1+Math.sin(now*11+n*2)*.15))});
    {const e=T-DOWN,k=Math.max(0,Math.min(1,e/1.5));drops.forEach(d=>{d.g.visible=walk&&!lost&&e<5;d.cloth.scale.y=1+(1-k)*5;d.cloth.position.y=.04+(1-k)*1.3;
      d.mats.forEach(m=>m.opacity=Math.max(0,Math.min(1,5-e)))})}
    birds.forEach((b,n)=>{const d=T-POP;b.visible=T>5&&d<4;if(!b.visible)return;
      const bx=balloon.position.x,y=balloon.position.y+3.6+(n%4)*.7;
      b.position.set(d<0?bx+2-d*(5+n*.4):bx+2-d*9,y+Math.sin(now*4+n)*.3+Math.max(0,d)*(n%3),(n%3-1)*.7);
      b.wings.forEach((w,m)=>w.rotation.x=(m?-1:1)*Math.sin(now*14+n)*.7)});
    if(popped){const d=T-POP;skin.bits.forEach((q,n)=>{const a=n*2.4;q.visible=d<2.5;
      q.position.set(Math.cos(a)*d*(2+n%4),5+Math.sin(a)*d*4-5*d*d,-.6+Math.sin(n)*d*2);q.rotation.set(d*6+n,d*4,0)})}
  }
  render(s,c)};
})();
