// Map 1, task 5: the water pump factory. Rope door and key, gear lift, leaks, twin levers, then the broken bridge the water raises.
window.PumpHouse=(()=>{
const A=124.6,B=154,UP=2.4,TREAD=[127,131.5],SHAFT=135,ENGINE=139.4,HEIGHT=[3.2,4.8,1.6],HAMMER=2.3,SPOT=[145,148,151],NEED=7,ROPE=133,CAGE=127.6,LEVER=[[125.3,0],[152,2.4]],
  BRIDGE=[[157.4,158.4],[159.7,160.7],[163.1,164.1]];
const fresh=()=>({stage:0,lift:.15,gears:0,held:0,leak:null,fixed:0,wait:2,key:0,door:0,pull:[0,0]});
const up=p=>p.y>UP-.3,near=(p,x,r=.8)=>Math.abs(p.x-x)<r;
const onLift=(p,h)=>near(p,SHAFT,1.1)&&Math.abs(p.y-h)<.4;
const beat=()=>{const q=shared()/1000%4;return q>3?2:q>2.2?1:0};
let R=null,lift=null,was=0;
function use(S,who,p,o){const s=S.ph;
  if(s.stage===0&&s.key!==9){   // the engine is locked until the key arrives
    if(s.key===who+1&&near(p,ENGINE,1.1)&&p.y<.6){s.key=9;sfx('win');return true}return false}
  if(s.stage===2){const i=LEVER.findIndex(([x,y])=>near(p,x)&&Math.abs(p.y-y)<.5);if(i<0)return false;
    s.pull[i]=solo?9:2;sfx('button');if(s.pull[1-i]>0){s.stage=3;sfx('win')}return true}
  if(s.stage===0){
    if(!s.held&&onLift(p,s.lift)){if(Math.abs(s.lift-HEIGHT[s.gears])<.35){s.held=who+1;sfx('coin')}else sfx('fall');return true}
    if(s.held===who+1&&near(p,ENGINE,1.1)&&p.y<.6){s.held=0;sfx('button');if(++s.gears>=3){s.stage=1;sfx('win')}return true}
    return false}
  if(s.stage===1&&s.leak){const l=s.leak,x=SPOT[l.i];if(!near(p,x)||up(p)!==!!l.up)return false;
    if(!near(o,x)||up(o)===!!l.up){sfx('fall');return true}   // friend must hold the shut-off on the other floor
    s.leak=null;s.wait=1.5;sfx('button');if(++s.fixed>=NEED){s.stage=2;sfx('win')}return true}
  return false}
function tick(S,dt,kids,solo){const s=S.ph;
  s.pull=s.pull.map(v=>Math.max(0,v-dt));
  if(s.stage===0&&s.key!==9){   // one keeps the rope pulled, the other jumps for the key
    const pull=kids.some(p=>near(p,ROPE,.7)&&p.y<.5);s.door=Math.max(0,Math.min(1,s.door+(pull?dt*.6:-dt*.9)));
    if(!s.key&&s.door>.95)kids.forEach((p,i)=>{if(!s.key&&near(p,CAGE,.6)&&p.y>UP+.6){s.key=i+1;sfx('coin')}})}
  if(s.stage===0&&s.key===9){const w=kids.find(p=>up(p)&&p.x>TREAD[0]-.8&&p.x<TREAD[1]+.8);   // walking the treadwheel drives the lift
    if(w){const to=.15+Math.max(0,Math.min(1,(w.x-TREAD[0])/(TREAD[1]-TREAD[0])))*4.85;s.lift+=Math.max(-dt*1.3,Math.min(dt*1.3,to-s.lift))}}
  if(s.stage===1){if(s.leak){if((s.leak.t-=dt*(solo?.5:1))<=0){s.leak=null;s.wait=1.5;s.fixed=Math.max(0,s.fixed-1);sfx('fall')}}
    else if((s.wait-=dt)<=0){s.leak={i:Math.random()*3|0,up:s.fixed%2,t:8};tone(700,.5,'sawtooth',.15,200)}}}
// runs on both phones, before physics, so a rider moves with the lift
function move(S,dt){if(!lift)return;const s=S.ph,y=lift.top+(s.lift-lift.top)*Math.min(1,dt*10);lift.dy=y-lift.top;lift.top=y;
  const goal=s.stage>=3?0:-5;for(const q of R.bridge){q.dy=Math.max(-dt*2,Math.min(dt*2,goal-q.top));q.top+=q.dy;q.solid=q.top>-1}}
const hurts=(S,p)=>S.ph.stage===0&&beat()===2&&near(p,SHAFT,1)&&p.y>HAMMER-1.1&&p.y<HAMMER+.4;
function build(){
  const put=(g,c,x,y,z,tex)=>{const m=mesh(g,c,x,y,z,world);if(tex)m.material=mat(c,tex);return m};
  const own=(g,c,x,y,z)=>{const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);world.add(m);return m};
  const plat=(a,b,top)=>{const q={a,b,top,off:0,d:0,dy:0,t:'k',solid:true};plats.push(q);return q};
  const ledge=(a,b,top)=>{plat(a,b,top);for(let x=a+.25;x<b;x+=.5)put(box(.46,.14,1.3),x*7&1?'#7a4e2a':'#63401f',x,top-.07,-.1,'wood');
    put(box(b-a,.12,.12),'#2f3237',(a+b)/2,top-.2,.55);for(let x=a+.1;x<=b;x+=2.8)put(box(.24,top,.24),'#4a2f1a',x,top/2,-.9,'wood')};
  ledge(A,A+1.2,1.2);ledge(126.2,132.3,UP);ledge(141.9,143.1,1.2);ledge(143.6,153,UP);
  // a closed red-rock hall: back wall, rock roof, stone floor and thick end walls
  const RED=['#8f3f2c','#a24a33','#7c3526','#b05a3c','#6e2f24'],rock=(x,y,z,sx,sy,sz)=>{const m=put(box(sx,sy,sz),RED[hash(x*3+y*11)*5|0],x,y,z,'stone');m.rotation.z=(hash(x+y)-.5)*.09;return m};
  put(box(B-A,17,.3),'#3a1812',(A+B)/2,8,-3.2,'stone');
  for(let r=0;r<13;r++)for(let x=A+(r%2)*.8;x<B-.5;x+=1.55)rock(x+.8,.35+r*.68,-2.85+hash(x*7+r)*.25,1.6,.74,.5);
  for(let x=A;x<B;x+=1.3){for(let k=0;k<4;k++)rock(x+hash(x+k),9+k*1.5-hash(x*5+k)*.6,-2.4+k*.25,1.7,1.7,1.6);
    const tip=put(tube(.34,.02,.6+hash(x)*1.4),'#6e2f24',x,8.3-hash(x)*.6,-1.7,'stone')}
  // shut shed seen from outside; solid rock all round once you are in
  const out=new THREE.Group(),ins=new THREE.Group();world.add(out,ins);
  const slab=(g,c,w,h,dp,x,y,z)=>{const m=mesh(box(w,h,dp),c,x,y,z,g);m.material=mat(c,'stone');return m};
  for(let x=A+.6;x<B;x+=1.2)for(let z=-2.3;z<14;z+=1.2){if(Math.abs(z)<.9)continue;slab(z>1.9?ins:world,RED[hash(x*13+z)*5|0],1.16,.1,1.16,x,.01,z)}
  // front: full courses, cut flush at both corners
  for(let r=0;r<15;r++)for(let x=A-(r%2)*.7;x<B;x+=1.4){const l=Math.max(A,x),h=Math.min(B,x+1.4);if(h-l>.05)slab(out,RED[hash(x*3+r*11)*5|0],h-l-.03,.66,.5,(l+h)/2,.33+r*.68,1.7)}
  // side walls with a low stone-framed way through, and pale corner stones
  for(const x of[A+.1,B-.1]){const e=x<(A+B)/2?-1:1;
    for(let r=0;r<15;r++){const y=.33+r*.68;for(const[l,h]of y<3?[[-3.3,-1],[1,1.95]]:[[-3.3,-1.6],[-1.6,.2],[.2,1.95]])slab(out,RED[hash(r*7+l*5)*5|0],.6,.66,h-l-.03,x,y,(l+h)/2);
      for(const z of[-3.3,1.95])slab(out,'#b0a184',r&1?.75:1,.66,r&1?1:.75,x+e*.1,y,z)}
    for(const z of[-1.05,1.05])slab(out,'#c7a985',.85,3,.3,x+e*.05,1.5,z);slab(out,'#c7a985',.85,.45,2.5,x+e*.05,3.2,0);
    slab(out,'#8a7c62',1.2,.4,5.8,x,10.35,-.7)}
  for(let x=A;x<=B;x+=7.35){if(x>A&&x<B-1)slab(out,'#b0a184',.8,10,.7,x,5,2);slab(out,'#8a7c62',1.2,.4,.9,x,10.1,2)}
  for(let x=A+3.7;x<B;x+=7.35){slab(out,'#d0bd9a',1.7,2,.2,x,5.4,1.98);mesh(box(1.3,1.6,.1),'#ffb84a',x,5.4,2.1,out).material=new THREE.MeshBasicMaterial({color:'#ffb84a'})}
  for(let x=A+.6;x<B;x+=1.2)for(let k=0;k<4;k++)slab(out,'#5a2a1e',1.25,.6,1.4,x,9.9+k*.55,1.4-k*1.1);
  for(const[x,w]of[[A-10,20],[B+10,20]])for(let r=0;r<16;r++)for(let i=0;i<12;i++)slab(ins,RED[hash(x+r*13+i*7)*5|0],w/12-.03,1.1,.5,x-w/2+(i+.5)*w/12,r*1.11-.5,-1.9);
  for(const x of[A,B])slab(ins,'#5a241a',1.6,18,.3,x,8,-2.55);   // close the corner gaps
  for(const x of[A-10,B+10])slab(ins,'#5a241a',20,.2,16,x,.03,6);
  const fires=[126,133,137.6,144,151.5].map((x,i)=>{put(box(.5,.14,.45),'#2b2224',x,3.55,-2.35);put(tube(.3,.14,.28),'#3b3032',x,3.75,-2.2);
    const flame=[['#ff5a14',.24,.8],['#ffb327',.16,.6],['#fff0a0',.08,.38]].map(([c,r,h],k)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,8),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,3.9+h/2,-2.15+k*.12);world.add(m);return m});
    const light=new THREE.PointLight('#ff8a32',1.5,11,1.6);light.position.set(x,4.4,-1.1);world.add(light);return{flame,light}});
  for(const y of[.9,4]){const m=put(tube(.2,.2,B-A-1),'#4f7565',(A+B)/2,y,-2.3);m.rotation.z=Math.PI/2;for(let x=A+1.5;x<B;x+=2.4)put(box(.18,.58,.58),'#30343a',x,y,-2.3)}
  const gear=(x,y,r,z,c='#b5823a')=>{const g=own(new THREE.TorusGeometry(r,r*.12,8,36),c,x,y,z),part=(w,h,px,py,a)=>{const m=new THREE.Mesh(box(w,h,.16),g.material);m.position.set(px,py,0);m.rotation.z=a;g.add(m)};
    for(let i=0;i<16;i++){const a=i*Math.PI/8;part(r*.22,r*.18,Math.cos(a)*r*1.16,Math.sin(a)*r*1.16,a)}for(let i=0;i<4;i++)part(r*2,r*.1,0,0,i*Math.PI/4);return g};
  lift=plat(SHAFT-.9,SHAFT+.9,.15);
  for(const d of[-1,1])put(box(.16,6.4,.16),'#2f3237',SHAFT+d*1.05,3.2,-.75);
  R={out,ins,k:0,fires,big:[gear(148,6,2.4,-2,'#6e4a26'),gear(144.6,5.4,1.1,-1.95),gear(ENGINE,3.4,1.2,-1.9)],tread:gear(129.2,UP+1.3,1.3,-.85,'#6a4a2c'),
    deck:own(box(1.8,.18,1.2),'#8a6438',SHAFT,.1,-.1),rope:own(box(.07,1,.07),'#c9b07a',SHAFT,5,-.7),
    hang:HEIGHT.map(h=>gear(SHAFT,h+1,.34,-.6,'#e0b050')),fitted:[0,1,2].map(i=>gear(ENGINE-.9+i*.9,1.3+(i&1)*.55,.42,-.6,'#e0b050')),
    arm:own(box(1.5,.34,.34),'#4a4f57',SHAFT-2.4,HAMMER,-.1),bridge:BRIDGE.map(([a,b])=>{const q=plat(a,b,-5);q.solid=false;
      q.m=own(box(b-a+.3,4,1.5),'#948a76',(a+b)/2,-7,0);q.m.material.map=TEX.stone;return q}),
    spray:[...Array(14)].map(()=>own(ball(.13),'#8fd0f0',0,-9,0))};
  for(const x of SPOT)for(const y of[0,UP])put(tube(.24,.24,.12),'#c0392b',x,y+.95,-1.2).rotation.x=Math.PI/2;
  const board=(text,x,y,w=2.6)=>{const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');
    g.fillStyle='#1d2b2a';g.fillRect(0,0,512,96);g.strokeStyle='#e0b050';g.lineWidth=8;g.strokeRect(4,4,504,88);g.fillStyle='#ffe7ad';g.font='bold 38px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,50,480);
    own(box(w,w*96/512,.06),'#fff',x,y,-1.5).material.map=new THREE.CanvasTexture(c)};
  board('WATER PUMP FACTORY',139.4,7.6,7);board('PULL ROPE: HOLD DOOR',ROPE,1.9);board('JUMP FOR THE KEY',CAGE,UP+2.9);board('LOCK: BRING KEY',ENGINE,2.1,2.2);
  for(const[x,y]of LEVER){board('PULL TOGETHER',x+(x<130?.6:0),y+2,2);put(box(.4,.5,.3),'#4b4f57',x,y+.25,-.7)}
  for(const x of[137,142.5,153]){put(tube(.9,.9,3.6),'#3f6f7a',x,1.8,-2.1);for(const y of[.5,1.8,3.1])put(tube(.95,.95,.14),'#30343a',x,y,-2.1);
    put(tube(.26,.26,.08),'#f4ead6',x,2.5,-1.15).rotation.x=Math.PI/2}
  for(const d of[-.6,.6])put(box(.1,2.3,.1),'#2f3237',CAGE+d,UP+1.15,-.5);
  Object.assign(R,{shut:[-.4,-.2,0,.2,.4].map(d=>own(box(.07,1.9,.07),'#8b929c',CAGE+d,UP+1,.15)),
    pullRope:own(box(.08,4,.08),'#c9b07a',ROPE,3.4,-.5),key:gear(CAGE,UP+1.7,.2,-.2,'#ffd21a'),
    levers:LEVER.map(([x,y])=>own(box(.12,.9,.12),'#c0392b',x,y+.8,-.55))});
  put(box(3.2,.5,1),'#4b4f57',ENGINE,.25,-1.1)}
function draw(S,t){if(!R)return;const s=S.ph,run=s.stage===3?.025:s.stage?.008:0,y=lift.top;
  R.big.forEach((g,i)=>g.rotation.z+=(i&1?-1:1)*run);R.tread.rotation.z=-y*1.6;
  R.deck.position.y=y-.09;R.rope.scale.y=Math.max(.1,6.4-y);R.rope.position.y=(6.4+y)/2;
  R.hang.forEach((g,i)=>g.visible=i===s.gears&&!s.held&&s.stage===0);
  const holder=s.held&&((s.held-1===me)?P:F);
  R.fitted.forEach((g,i)=>{g.visible=i<s.gears||(!!holder&&i===s.gears);if(holder&&i===s.gears)g.position.set(holder.x,holder.y+1.8,.2);else g.position.set(ENGINE-.9+i*.9,1.3+(i&1)*.55,-.6);g.rotation.z+=(i&1?-1:1)*run});
  R.fires.forEach((q,i)=>{const n=Math.sin(t*11+i*2)*.5+Math.sin(t*23+i*5)*.3;q.flame.forEach((m,k)=>{m.scale.set(1,1+n*.3*(1+k*.3),1);m.rotation.z=n*.08});q.light.intensity=1.5+n*.3});
  R.door=(R.door||0)+(s.door-(R.door||0))*.25;R.shut.forEach(m=>m.position.y=UP+1+R.door*1.9);R.pullRope.position.y=3.4-R.door*.8;
  const k=s.key===9?null:s.key?(s.key-1===me?P:F):0;R.key.visible=k!==null;if(k!==null)R.key.position.set(k?k.x:CAGE,k?k.y+1.8:UP+1.7,k?.2:-.2);
  R.levers.forEach((m,i)=>m.rotation.z=s.stage===3||s.pull[i]>0?.7:-.7);
  const b=s.stage===0?beat():0;R.arm.position.x=SHAFT+(b===2?-.4:b===1?-2.1+Math.sin(t*30)*.06:-2.4);
  if(b===2&&was!==2&&Math.abs(P.x-SHAFT)<9)grit(.4,.2,'lowpass',500,1);was=b;
  R.bridge.forEach(q=>q.m.position.y=q.top-2);
  const l=s.leak;R.spray.forEach((m,i)=>{const k=(t*1.8+i/14)%1;m.position.set(l?SPOT[l.i]+(i%5-2)*.2*k:0,l?(l.up?UP:0)+.95+k*.9-k*k*2.2:-9,-1+k*.6)})}
function mood(x){if(!R)return;const k=Math.max(0,Math.min(1,(x-A+4)/5,(B+4-x)/5));sun.intensity*=1-.78*k;hemi.intensity*=1-.6*k}
// outside: the closed front wall. Inside: the wall goes and the camera moves in
function view(c){if(!R)return;const inside=P.x>A&&P.x<B;R.out.visible=!inside;R.ins.visible=inside;
  R.k+=((inside?1:0)-R.k)*.08;if(R.k<.01)return;
  const x=(A+B)/2,z=Math.max(13.5,(B-A+1.5)/2/(Math.tan(c.fov*Math.PI/360)*c.aspect)),q=c.getWorldDirection(new THREE.Vector3()).multiplyScalar(10).add(c.position);
  c.position.lerp(new THREE.Vector3(x,4.8,z),R.k);c.lookAt(q.lerp(new THREE.Vector3(x,3.4,0),R.k))}
return{fresh,use,view,mood,tick,move,hurts,build,draw,zone:x=>x>A-1&&x<B}})();
