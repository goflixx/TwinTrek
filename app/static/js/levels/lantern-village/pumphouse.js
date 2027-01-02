// Map 1, task 5: the water pump factory. Run to fill the tank, take the key, solve the pipe lock, fill the river with cans, cross by boat.
window.PumpHouse=(()=>{
const A=124.6,B=154,RUN=129,TANK=138,PANEL=145.5,COL=[144,145.5,147],WHEEL=149,TAP=150.8,CAN=152.4,NEED=7,RIVER=[155,165.4],JETTY=156.5,BOAT=3.2,SAIL=RIVER[1]-JETTY-BOAT-.1;
const GOAL=[0,1,0,2,3,2],FLOW=[0,3,4,1,2,5];   // pipes 0-2 are the top row (girl or boy 1), 3-5 the bottom row (player 2)
const fresh=()=>({stage:0,tank:0,runner:-1,key:0,pipes:[2,3,1,0,1,3],hand:0,carrier:-1,full:0,flow:0,gears:0,sail:0});   // gears = cans poured (kept after a fall)
const near=(p,x,r=.9)=>Math.abs(p.x-x)<r&&p.y<1.2;
let R=null,boat=null,now=null;
// the key goes into the bag first; tapping it there takes it into the hand
const inBag=()=>level===0&&now&&now.ph.stage===1&&now.ph.key===me+1&&!now.ph.hand;
Bag.add(()=>inBag()?['🗝️ Key']:[]);
Bag.use(it=>{if(!inBag()||!it.includes('Key'))return false;now.ph.hand=1;sfx('coin');send({t:'keyhand',level});return true});
// keep the hand button pressed to keep turning; letting go shuts the water off
let holding=0;
const host=()=>solo||!me;
const crank=on=>{const s=now&&now.ph;if(level!==0||!s||s.stage!==3)return;
  if(!host()){send({t:'wheel',level,on});s.flow=on&&s.full<1?.6:0;return}
  if(!on){if(s.turner===me)s.flow=0}else if(s.carrier!==me&&near(P,WHEEL,.9)&&s.full<1){s.flow=.6;s.turner=me}};
$('a').addEventListener('pointerdown',()=>{clearInterval(holding);holding=setInterval(()=>crank(1),150)});
for(const e of['pointerup','pointercancel','pointerleave'])$('a').addEventListener(e,()=>{if(holding){clearInterval(holding);holding=0;crank(0)}});
const link=connect;connect=function(...a){link(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  const q=now&&now.ph;
  if(m.t==='wheel'&&m.level===level&&q&&q.stage===3&&host()){if(!m.on){if(q.turner===1-me)q.flow=0}else if(q.carrier!==1-me&&near(F,WHEEL,.9)&&q.full<1){q.flow=.6;q.turner=1-me}}
  if(m.t==='keyhand'&&m.level===level&&now&&now.ph.stage===1&&now.ph.key===2-me)now.ph.hand=1})};
const onBelt=p=>Math.abs(p.x-RUN)<1.7&&p.y<.35;
// the belt never stops: every 2 seconds it picks a new random speed and direction (+ pushes right, - pushes left), and eases into it
const pace=n=>(hash(n*7.31)<.5?-1:1)*(1+hash(n*3.17+.5)*2.2);
const belt=()=>{const t=shared()/2000,n=Math.floor(t),k=Math.min(1,(t-n)*3);return pace(n-1)+(pace(n)-pace(n-1))*k};
const aboard=p=>boat&&p.x>boat.a+boat.off-.25&&p.x<boat.b+boat.off+.25&&Math.abs(p.y)<.4;
function use(S,who,p,o){const s=S.ph;
  if(s.stage===0){
    if(near(p,TANK,1.7)){if(s.tank>.97){s.stage=1;s.key=who+1;sfx('coin')}else sfx('fall');return true}}
  else if(s.stage===1){if(s.key===who+1&&s.hand&&near(p,PANEL,3)){s.stage=2;s.key=9;sfx('win');tone(90,.8,'sawtooth',.12,60);return true}}   // the key opens the lock door
  else if(s.stage===2){const c=COL.findIndex(x=>near(p,x,1.2));if(c<0)return false;
    const i=who*3+c;s.pipes[i]=(s.pipes[i]+1)%4;sfx('button');if(s.pipes.every((r,n)=>r===GOAL[n])){s.stage=3;sfx('win')}return true}
  else if(s.stage===3){   // one turns the wheel, the other holds the bucket under the pipe and carries it to the river
    if(s.carrier!==who&&near(p,WHEEL,.9)){if(s.full<1){s.flow=.6;s.turner=who;tone(220,.25,'square',.06,300)}return true}
    if(s.carrier<0&&near(p,CAN,1)){s.carrier=who;sfx('box');return true}
    if(s.carrier===who&&p.x>153.8&&p.x<157.5&&p.y<1.5){if(s.full<.95){sfx('fall');return true}s.full=0;tone(600,.6,'sine',.15,180);if(++s.gears>=NEED){s.stage=4;s.carrier=-1;sfx('win')}return true}}
  else if(s.sail<1&&aboard(p)&&aboard(o)){s.sail=Math.min(1,s.sail+.125);tone(300,.3,'sine',.12,150);if(s.sail===1)sfx('win');return true}
  return false}
function tick(S,dt,kids){const s=S.ph;
  if(s.stage===1&&!s.key){s.stage=0;s.tank=0;s.hand=0}   // after a restart the key is back in the tank
  if(s.stage===3){s.flow=Math.max(0,s.flow-dt);if(s.flow>0&&s.carrier>=0&&near(kids[s.carrier],TAP,.9))s.full=Math.min(1,s.full+dt/1.5);if(s.full>=1)s.flow=0}
  if(s.stage!==0)return;   // the tank fills only while someone balances on the machine
  s.tank=Math.max(0,Math.min(1,s.tank+(kids.some(onBelt)?dt/15:-dt*2.5)))}
// runs on both phones, before physics
function move(S,dt){if(!boat)return;const s=S.ph;
  // balance on the running machine with ◀ and ▶
  if(s.stage===0&&onBelt(P))P.x+=belt()*dt;
  // the jetty has a rail while there is no boat beside it
  if((s.stage<4||boat.off>.2)&&P.x>JETTY-.15&&P.x<JETTY+.25&&P.y<.3&&P.vx>=0){P.x=JETTY-.15;P.vx=0}
  boat.solid=s.stage>=4;boat.top=boat.solid?0:-9;
  const off=boat.off+Math.max(-dt*1.6,Math.min(dt*1.6,s.sail*SAIL-boat.off));boat.d=off-boat.off;if(Math.abs(boat.d)>.5)boat.d=0;boat.off=off}
const hurts=()=>false;
function build(){
  const put=(g,c,x,y,z,tex)=>{const m=mesh(g,c,x,y,z,world);if(tex)m.material=mat(c,tex);return m};
  const own=(g,c,x,y,z,parent=world)=>{const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);parent.add(m);return m};
  // a closed red-rock hall: back wall, rock roof, stone floor and thick end walls
  const RED=['#8f3f2c','#a24a33','#7c3526','#b05a3c','#6e2f24'],rock=(x,y,z,sx,sy,sz)=>{const m=put(box(sx,sy,sz),RED[hash(x*3+y*11)*5|0],x,y,z,'stone');m.rotation.z=(hash(x+y)-.5)*.09;return m};
  put(box(B-A,17,.3),'#3a1812',(A+B)/2,8,-3.2,'stone');
  for(let r=0;r<13;r++)for(let x=A+(r%2)*.8;x<B-.5;x+=1.55)rock(x+.8,.35+r*.68,-2.85+hash(x*7+r)*.25,1.6,.74,.5);
  for(let x=A;x<B;x+=1.3){for(let k=0;k<4;k++)rock(x+hash(x+k),9+k*1.5-hash(x*5+k)*.6,-2.4+k*.25,1.7,1.7,1.6);
    const tip=put(tube(.34,.02,.6+hash(x)*1.4),'#6e2f24',x,8.3-hash(x)*.6,-1.7,'stone')}
  // shut shed seen from outside; solid rock all round once you are in
  const out=new THREE.Group(),ins=new THREE.Group();world.add(out,ins);const east=new THREE.Group();ins.add(east);   // river-side wall, hidden for the bucket job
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
  for(const[x,w]of[[A-10,20],[B+10,20]])for(let r=0;r<16;r++)for(let i=0;i<12;i++)slab(x>B?east:ins,RED[hash(x+r*13+i*7)*5|0],w/12-.03,1.1,.5,x-w/2+(i+.5)*w/12,r*1.11-.5,-1.9);
  for(const x of[A,B])slab(x===B?east:ins,'#5a241a',1.6,18,.3,x,8,-2.55);   // close the corner gaps
  for(const x of[A-10,B+10])slab(x>B?east:ins,'#5a241a',20,.2,16,x,.03,6);
  const fires=[126,133,137.6,144,151.5].map((x,i)=>{put(box(.5,.14,.45),'#2b2224',x,3.55,-2.35);put(tube(.3,.14,.28),'#3b3032',x,3.75,-2.2);
    const flame=[['#ff5a14',.24,.8],['#ffb327',.16,.6],['#fff0a0',.08,.38]].map(([c,r,h],k)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,8),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,3.9+h/2,-2.15+k*.12);world.add(m);return m});
    const light=new THREE.PointLight('#ff8a32',1.5,11,1.6);light.position.set(x,4.4,-1.1);world.add(light);return{flame,light}});
  for(const y of[.9,4]){const m=put(tube(.2,.2,B-A-1),'#4f7565',(A+B)/2,y,-2.3);m.rotation.z=Math.PI/2;for(let x=A+1.5;x<B;x+=2.4)put(box(.18,.58,.58),'#30343a',x,y,-2.3)}
  const gear=(x,y,r,z,c='#b5823a')=>{const g=own(new THREE.TorusGeometry(r,r*.12,8,36),c,x,y,z),part=(w,h,px,py,a)=>{const m=new THREE.Mesh(box(w,h,.16),g.material);m.position.set(px,py,0);m.rotation.z=a;g.add(m)};
    for(let i=0;i<16;i++){const a=i*Math.PI/8;part(r*.22,r*.18,Math.cos(a)*r*1.16,Math.sin(a)*r*1.16,a)}for(let i=0;i<4;i++)part(r*2,r*.1,0,0,i*Math.PI/4);return g};
  R={out,ins,east,k:0,fires,big:[gear(148,6.4,2,-2,'#6e4a26'),gear(144.6,5.9,1,-1.95),gear(RUN,4,1.2,-1.9)]};
  const board=(text,x,y,w=2.6)=>{const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');
    g.fillStyle='#1d2b2a';g.fillRect(0,0,512,96);g.strokeStyle='#e0b050';g.lineWidth=8;g.strokeRect(4,4,504,88);g.fillStyle='#ffe7ad';g.font='bold 38px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,50,480);
    own(box(w,w*96/512,.06),'#fff',x,y,-1.5).material.map=new THREE.CanvasTexture(c)};
  board('WATER PUMP FACTORY',138,7.9,7);
  // running machine
  put(box(3.5,.2,1.4),'#17191d',RUN,.06,-.1);
  R.belt=[...Array(10)].map((_,i)=>own(box(.17,.05,1.3),i%2?'#ffd21a':'#5b616b',RUN,.19,-.1));
  R.rollers=[-1.75,1.75].map(d=>{const g=new THREE.Group();g.position.set(RUN+d,.16,.65);world.add(g);own(tube(.22,.22,.12),'#c0392b',0,0,0,g).rotation.x=Math.PI/2;
    for(const a of[0,Math.PI/2])own(box(.4,.06,.04),'#f4ead6',0,0,.08,g).rotation.z=a;return g});
  for(const d of[-1.75,1.75])put(box(.12,1.4,.12),'#4b4f57',RUN+d,.7,-.85);put(box(3.6,.12,.12),'#c0392b',RUN,1.4,-.85);
  // pipe from the machine to the big glass tank
  put(box(TANK-RUN,.18,.18),'#4f7565',(TANK+RUN)/2,3.4,-1.7);
  put(tube(1.25,1.25,.3),'#30343a',TANK,.15,-1.2);
  const glass=own(new THREE.CylinderGeometry(1.15,1.15,3.4,24,1,true),'#cfeeff',TANK,2,-1.2);Object.assign(glass.material,{transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false});
  for(const y of[.35,3.7])put(new THREE.TorusGeometry(1.17,.08,8,32),'#b5823a',TANK,y,-1.2).rotation.x=Math.PI/2;
  R.water=own(new THREE.CylinderGeometry(1.08,1.08,1,24),'#2f9be0',TANK,.3,-1.2);Object.assign(R.water.material,{transparent:true,opacity:.75,emissive:new THREE.Color('#0a3a66')});
  R.key=gear(TANK,.6,.22,.15,'#ffd21a');own(box(.12,.55,.12),'#ffd21a',0,-.45,0,R.key);
  // pipe puzzle panel: red ring = player 1's pipes (top), blue ring = player 2's (bottom)
  put(box(5.2,3.4,.2),'#3b3f46',PANEL,2.5,-1.7);
  R.pipes=[0,1,2,3,4,5].map(i=>{const g=new THREE.Group();g.position.set(COL[i%3],i<3?3.25:1.75,-1.35);world.add(g);
    const parts=[own(box(.92,.32,.3),'#8b929c',-.3,0,0,g),own(box(.32,.92,.3),'#8b929c',0,-.3,0,g),own(ball(.22),'#8b929c',0,0,0,g)];
    put(new THREE.TorusGeometry(.6,.04,8,32),i<3?'#e0453a':'#3a8de0',g.position.x,g.position.y,-1.5);return{g,parts}});
  const run=(x1,x2,y)=>own(box(x2-x1,.32,.3),'#8b929c',(x1+x2)/2,y,-1.35);
  R.inlet=run(TANK+1.1,COL[0]-.75,3.25);R.outlet=run(COL[2]+.75,TAP+.16,1.75);R.spout=own(box(.32,.42,.3),'#8b929c',TAP,1.4,-1.2);
  // brass collar and nozzle, a drain grate and damp stone under the tap, ripples on the water
  for(const[y,r]of[[1.6,.23],[1.22,.15]])own(new THREE.TorusGeometry(r,.04,8,24),'#c9a54a',TAP,y,-1.2).rotation.x=Math.PI/2;
  own(new THREE.CircleGeometry(.75,28),'#3d4a4f',TAP,.065,-1.2).rotation.x=-Math.PI/2;
  for(let i=-3;i<=3;i++)own(box(.05,.025,.8),'#23272c',TAP+i*.13,.075,-1.2);
  R.rings=[0,1,2].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.27,.32,28),new THREE.MeshBasicMaterial({color:'#d8f2ff',transparent:true,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;world.add(m);return m});
  R.stream=own(box(.14,1,.14),'#55c0ff',TAP,.65,-1.2);R.stream.material.emissive=new THREE.Color('#0a4a80');
  for(const x of COL)put(tube(.22,.28,.3),'#c0392b',x,.15,-.9);
  R.doors=[-1,1].map(d=>{const g=new THREE.Group();g.position.set(PANEL+d*2.65,2.5,-.95);world.add(g);
    own(box(2.65,3.5,.14),'#5d6670',-d*1.325,0,0,g);for(const y of[-1.3,0,1.3]){own(box(2.65,.16,.05),'#3a4048',-d*1.325,y,.1,g);for(const x of[.2,1.3,2.4])own(ball(.07),'#c9a54a',-d*x,y,.15,g)}return g});
  R.lock=new THREE.Group();R.lock.position.set(PANEL,2.1,-.8);world.add(R.lock);own(box(.62,.75,.12),'#d8a83a',0,0,0,R.lock);own(ball(.1),'#17100a',0,.08,.08,R.lock);own(box(.08,.28,.04),'#17100a',0,-.1,.08,R.lock);
  // the water wheel (valve) on the pipe, and drops from its mouth
  R.wheel=new THREE.Group();R.wheel.position.set(WHEEL,1.75,-1);world.add(R.wheel);own(new THREE.TorusGeometry(.55,.08,10,32),'#c0392b',0,0,0,R.wheel);
  for(const a of[0,1,2])own(box(1.05,.08,.08),'#c0392b',0,0,0,R.wheel).rotation.z=a*Math.PI/3;own(ball(.13),'#d8a83a',0,0,.06,R.wheel);
  R.drops=[...Array(16)].map(()=>{const m=own(ball(.07),'#7fd0ff',0,-9,0);m.material.emissive.set('#0a4a80');return m});
  // one wooden bucket: staves, iron hoops, handle and water that rises as it fills
  {const g=new THREE.Group();world.add(g);const body=own(new THREE.CylinderGeometry(.42,.31,.62,18,1,true),'#9a6530',0,.31,0,g);body.material.side=THREE.DoubleSide;
    for(let i=0;i<18;i++){const a=i/18*Math.PI*2,m=own(box(.018,.63,.02),'#5a3716',Math.cos(a)*.37,.31,Math.sin(a)*.37,g);m.rotation.set(Math.sin(a)*.17,0,-Math.cos(a)*.17)}
    own(new THREE.CircleGeometry(.31,18),'#6a4420',0,.02,0,g).rotation.x=-Math.PI/2;
    for(const[y,r]of[[.1,.335],[.5,.405],[.62,.425]])own(new THREE.TorusGeometry(r,.025,8,28),'#5d636b',0,y,0,g).rotation.x=Math.PI/2;
    own(new THREE.TorusGeometry(.42,.022,8,24,Math.PI),'#3b3f46',0,.6,0,g);own(tube(.045,.045,.22),'#7a4e2a',0,1.02,0,g).rotation.z=Math.PI/2;
    g.water=own(new THREE.CylinderGeometry(1,1,.04,18),'#3aa8ee',0,.1,0,g);g.water.material.emissive.set('#0a4a80');R.bucket=g}
  // small bridge into the factory and a short jetty out to the boat
  const deck=(a,b)=>{plats.push({a,b,top:0,off:0,d:0,dy:0,t:'k',solid:true});
    for(let x=a+.2;x<b;x+=.4)put(box(.36,.14,1.8),x*5&1?'#8a5a30':'#74481f',x,-.07,-.1,'wood');
    for(const z of[-.95,.8]){put(box(b-a,.08,.08),'#4a2f1a',(a+b)/2,z<0?.75:-.2,z);for(const x of[a+.15,b-.15])put(box(.14,z<0?1.5:.9,.14),'#4a2f1a',x,z<0?0:-.6,z)}};
  deck(121.9,124.35);deck(RIVER[0]-.05,JETTY);put(box(.12,.9,.12),'#c0392b',JETTY-.05,.45,-.9);
  // the river bed is dry; water appears only as the cans are poured in
  const mid=(RIVER[0]+RIVER[1])/2,wide=RIVER[1]-RIVER[0];
  put(box(wide+2.6,.4,44),'#9a7648',mid,-.66,-12,'stone');
  for(let i=0;i<40;i++)put(box(.2+hash(i)*.4,.1,.2+hash(i+.4)*.4),'#6f5636',RIVER[0]+hash(i+.1)*wide,-.45,2.5-hash(i+.2)*9,'stone');
  R.river=own(box(wide+2.6,1,44),'#2f9be0',mid,-2,-12);Object.assign(R.river.material,{transparent:true,opacity:.85,emissive:new THREE.Color('#0a3050')});
  boat={a:JETTY+.05,b:JETTY+.05+BOAT,top:-9,off:0,d:0,dy:0,t:'k',solid:false};plats.push(boat);
  R.boat=new THREE.Group();world.add(R.boat);const hull=(w,h,dp,c,x,y,z)=>own(box(w,h,dp),c,x,y,z,R.boat);
  hull(BOAT,.18,1.4,'#8a5a30',0,-.09,0);for(const z of[-.75,.75])hull(BOAT,.34,.14,'#6e4020',0,-.05,z);for(const d of[-1,1])hull(.2,.4,1.6,'#6e4020',d*BOAT/2,-.02,0)}
function draw(S,t){if(!R)return;const s=S.ph;now=S;
  const dt=Math.max(0,Math.min(.1,t-(R.last===undefined?t:R.last)));R.last=t;
  const sig=s.stage+':'+s.key+':'+s.hand;if(sig!==R.sig){R.sig=sig;Bag.show()}
  const run=s.stage===0;R.big.forEach((g,i)=>g.rotation.z+=(i&1?-1:1)*(run?.05:.006));
  const v=run?belt():0;R.roll=(R.roll||0)+v*dt;
  R.belt.forEach((m,i)=>m.position.x=RUN-1.65+(((i/10+R.roll/3.3)%1+1)%1)*3.3);R.rollers.forEach(g=>g.rotation.z=-R.roll/.22);
  // children on the moving belt keep running on the spot
  if(run)kids.forEach((k,i)=>{const p=i===me?P:F;if(onBelt(p))k.lx=p.x-(p.face<0?-1:1)*(Math.abs(v)+2)*dt});
  R.fires.forEach((q,i)=>{const n=Math.sin(t*11+i*2)*.5+Math.sin(t*23+i*5)*.3;q.flame.forEach((m,k)=>{m.scale.set(1,1+n*.3*(1+k*.3),1);m.rotation.z=n*.08});q.light.intensity=1.5+n*.3});
  R.lvl=(R.lvl||0)+((s.stage?1:s.tank)-(R.lvl||0))*.3;const h=.05+R.lvl*3.2;R.water.scale.y=h;R.water.position.y=.3+h/2;
  const holder=s.stage===1&&s.hand?(s.key-1===me?P:F):null;R.key.visible=!!holder||s.stage===0&&s.tank>.97;
  R.key.position.set(holder?holder.x+holder.face*.4:TANK,holder?holder.y+.75:.9+h+Math.sin(t*3)*.05,holder?.6:.1);
  // blue shows how far the water gets
  let wet=0;while(wet<6&&(s.stage>=3||s.stage===2&&s.pipes[FLOW[wet]]===GOAL[FLOW[wet]]))wet++;
  R.pipes.forEach((q,i)=>{const r=s.stage>=3?GOAL[i]:s.pipes[i];q.g.rotation.z=r*Math.PI/2;const on=FLOW.indexOf(i)<wet;q.parts.forEach(m=>m.material.color.set(on?'#2f9be0':'#8b929c'))});
  R.doors.forEach((g,i)=>g.scale.x+=((s.stage>=2?.06:1)-g.scale.x)*.06);R.lock.visible=s.stage<2;
  const flowing=s.stage===3&&s.flow>0&&s.full<1;R.turn=(R.turn||0)+(flowing?dt*5:0);R.wheel.rotation.z=-R.turn;
  const who=s.carrier<0?null:s.carrier===me?P:F;
  kids.forEach((k,i)=>{const p=i===me?P:F,turning=flowing&&s.turner===i&&near(p,WHEEL,1);
    if(!turning){if(k.atWheel){k.atWheel=false;k.position.z=0;k.limbs.slice(2).forEach(a=>{a.rotation.set(0,0,0);a.joint.rotation.set(0,0,0)})}return}
    k.atWheel=true;k.position.x=WHEEL;k.position.z=-.72;k.position.y=p.y+.12;k.rotation.y=Math.PI;k.updateMatrixWorld(true);
    k.limbs.slice(2).forEach(arm=>{const side=arm.getWorldPosition(new THREE.Vector3()).x<WHEEL?-1:1;
      const g=-Math.PI/2+side*.5+Math.sin(R.turn||0)*.22,grip=new THREE.Vector3(WHEEL+Math.cos(g)*.55,1.75+Math.sin(g)*.55,-.94);   // both hands on the lower rim
      arm.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),arm.parent.worldToLocal(grip).sub(arm.position).normalize());arm.joint.rotation.set(0,0,0)})});
  if(s.gears>(R.poured??s.gears))R.tip=t;R.poured=s.gears;const tip=t-(R.tip??-9)<.9;
  const dock=!!who&&!tip&&s.full<1&&near(who,TAP,.9);
  R.bucket.visible=s.stage===3;R.bucket.position.set(dock?TAP:who?who.x+.55:CAN,dock?0:who?who.y+.25:0,dock?-1.2:who?.55:-.8);
  R.bucket.rotation.z=tip&&who?-1.5:0;const f=s.full;R.bucket.water.visible=f>.03;R.bucket.water.position.y=.08+f*.5;R.bucket.water.scale.set(.3+f*.09,1,.3+f*.09);
  const surf=dock?.1+f*.5:0,len=1.19-surf;   // the water ends on the surface it hits
  R.stream.visible=flowing;R.stream.scale.set(1+Math.sin(t*31)*.15,len,1+Math.cos(t*27)*.15);R.stream.position.set(TAP,surf+len/2,-1.2);
  R.rings.forEach((m,i)=>{const pour=tip&&who,k=(t*1.8+i/3)%1;m.visible=pour||flowing;if(!m.visible)return;
    m.position.set(pour?who.x+1.75:TAP,pour?Math.max(-.44,R.river.position.y+R.river.scale.y/2)+.02:surf+.02,pour?.55:-1.2);m.scale.setScalar((pour?1:dock?.6:.8)*(.2+k));m.material.opacity=.8*(1-k)});
  R.drops.forEach((m,i)=>{if(tip&&who){const k=(t-R.tip+i*.05)%.6;m.position.set(who.x+1.17+k*1.1,who.y+.3-k*k*6,.55+(i%3-1)*.05)}
    else{const k=(t*(flowing?2.5:.7)+i/8)%1,on=flowing;m.position.set(TAP+(i%3-1)*(flowing?.07:0),on?1.19-k*(len-.04):-9,-1.2)}});
  // factory sounds, only for the player who is inside
  if(P.x>A&&P.x<B&&window.TwinTrekSound()){
    if(t>(R.hum||0)){R.hum=t+.95;tone(62,.5,'sawtooth',.035,48);if(run&&(onBelt(P)||onBelt(F))){tone(150,.08,'square',.05,90);tone(140,.08,'square',.05,85,.45)}else if(Math.random()<.35)tone(900+Math.random()*400,.12,'triangle',.05,500)}
    if(t>(R.drip||0)){R.drip=t+1.2+Math.random()*2;tone(1500,.09,'sine',.14,600);tone(2100,.07,'sine',.06,900,.08)}
    if(flowing&&t>(R.gush||0)){R.gush=t+.16;grit(.22,.09,'bandpass',900+Math.random()*700,.8)}
    if(tip&&t>(R.gush||0)){R.gush=t+.18;grit(.3,.25,'lowpass',1400,.7);tone(500+Math.random()*300,.1,'sine',.1,200)}}
  R.fill=(R.fill||0)+(s.gears/NEED-(R.fill||0))*.08;const deep=s.gears?.1+R.fill*.25:0;R.river.visible=deep>.01;R.river.scale.y=Math.max(.01,deep);R.river.position.y=-.47+deep/2;
  for(const m of[R.outlet,R.spout])m.material.color.set(s.stage>=3?'#2f9be0':'#8b929c');R.inlet.material.color.set(s.stage>=1?'#2f9be0':'#8b929c');
  R.boat.visible=s.stage>=4;R.boat.position.set(boat.a+BOAT/2+boat.off,s.stage>=4?Math.sin(t*2)*.03:-9,0)}
function mood(x){if(!R)return;const k=Math.max(0,Math.min(1,(x-A+4)/5,(B+4-x)/5));sun.intensity*=1-.78*k;hemi.intensity*=1-.6*k}
// outside: the closed front wall. Inside: the wall goes and the camera moves in
function view(c){if(!R)return;const job=!!now&&now.ph.stage===3,within=p=>p.x>A&&p.x<(job?166:B);
  const inside=within(P)||job&&within(F);R.out.visible=!inside;R.ins.visible=inside;R.east.visible=!job;
  R.k+=((inside?1:0)-R.k)*.08;if(R.k<.01)return;
  const both=F.x>A-3&&F.x<168,lo=both?Math.min(P.x,F.x):P.x,hi=both?Math.max(P.x,F.x):P.x,wide=Math.tan(c.fov*Math.PI/360)*c.aspect;
  const river=job&&hi>150,right=river?Math.max(hi+2,160):hi+2,left=lo-2;
  const x=Math.max(A+6,(left+right)/2),far=Math.max(10.5,7/wide,(right-left)/2/wide);
  R.cx=R.cx===undefined?x:R.cx+(x-R.cx)*.12;R.cz=R.cz===undefined?far:R.cz+(far-R.cz)*.08;
  const q=c.getWorldDirection(new THREE.Vector3()).multiplyScalar(10).add(c.position);
  c.position.lerp(new THREE.Vector3(R.cx,2.5+R.cz*.18,R.cz),R.k);c.lookAt(q.lerp(new THREE.Vector3(R.cx,2.5,0),R.k))}
return{fresh,use,view,mood,tick,move,hurts,build,draw,zone:x=>x>A-1&&x<B}})();
