// Map 6, Task 1: the Royal Gate. Nothing is explained: the place itself has to be read.
// Part 1, the King's Balance (Tulabhara): one holds the beam brake while the other loads weights. Four weighings only.
// Part 2, the Singing Pillars: only the child on the lotus stone sees which pillar sings; the friend strikes them.
// The host owns progress (S) and sends it in 'st'.
(()=>{
const H=window.TwinTrekHampi,mine=()=>LEVELS[level].name==='Hampi Bazaar',host=()=>solo||!me;
const VAL=[1,2,3,5,8],RACK=[39,40.5,42,43.5,45],OFFER=49.4,LOAD=55.6,BRAKE=59.6,GATE1=63,LOTUS=70,PIL=[76,79,82,85],GATE2=91,TRIES=4;
const NOTE=[262,294,330,392];
let S,press=[0,0],sent=0,R=null;
const target=not=>{let t;do t=6+(Math.random()*11|0);while(t===not);return t};
const melody=n=>{const a=[];while(a.length<n){const k=Math.random()*4|0;if(k!==a[a.length-1])a.push(k)}return a};
const fresh=()=>({target:target(),w:VAL.map(()=>'rack'),order:[],brake:-1,dirty:false,tries:0,wait:0,open1:false,listen:-1,round:0,seq:melody(3),n:0,hit:0,hk:0,open2:false});
const byKid=()=>me?[F,P]:[P,F],load=()=>S.order.reduce((s,k)=>s+VAL[k],0),held=i=>S.w.indexOf(i);
const near=(p,x,r=.8)=>Math.abs(p.x-x)<r&&p.y<.4;
const reset=()=>{S.w=VAL.map(()=>'rack');S.order=[];S.dirty=false};

// ---------- rules (host only) ----------
function use(i){const p=byKid()[i],h=held(i);
  if(!S.open1){
    if(h>=0){if(near(p,LOAD,1.3)&&S.brake===1-i){S.w[h]='pan';S.order.push(h);S.dirty=true;sfx('box')}
      else{S.w[h]='rack';sfx(near(p,LOAD,1.3)?'fall':'box')}return}
    if(near(p,BRAKE)){if(S.brake===i)release();else if(S.brake<0){S.brake=i;S.wait=0;sfx('button')}return}
    if(S.brake===i)return;
    if(near(p,LOAD,1.3)&&S.brake===1-i&&S.order.length){const k=S.order.pop();S.w[k]=i;S.dirty=true;sfx('box');return}
    const k=RACK.findIndex((x,k)=>S.w[k]==='rack'&&near(p,x,.7));if(k>=0){S.w[k]=i;sfx('box')}return}
  if(!S.open2&&S.listen===1-i){const k=PIL.findIndex(x=>near(p,x,1));if(k<0)return;S.hit++;S.hk=k;
    if(k===S.seq[S.n]){S.n++;if(S.n===S.seq.length){S.round++;S.n=0;sfx('win');if(S.round===3)S.open2=true;else S.seq=melody(3+S.round)}}
    else{S.n=0;S.seq=melody(3+S.round);sfx('fall')}}}
function release(){S.brake=-1;S.wait=0;sfx('box');if(!S.dirty)return;S.dirty=false;if(load()!==S.target)S.tries++}
function run(dt){const who=byKid();who.forEach((p,i)=>{if(press[i])use(i)});
  if(!S.open1){if(S.brake>=0&&!near(who[S.brake],BRAKE,1))release();
    if(S.brake<0){S.wait+=dt;
      if(load()===S.target){if(S.wait>1.8){S.open1=true;sfx('win')}}
      else if(S.tries>=TRIES&&S.wait>2.5){S.tries=0;S.target=target(S.target);reset();sfx('fall')}}}
  S.listen=S.open1&&!S.open2?who.findIndex(p=>near(p,LOTUS,.7)):-1}

// ---------- what each phone shows ----------
function make(){const o=new THREE.Group();world.add(o);const{M,granite,frieze,tex,grain}=H,v={o};
  const add=(geo,m,x,y,z,p=o)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.receiveShadow=q.castShadow=true;p.add(q);return q};
  const B=(w,h,d,x,y,z,c,t,p)=>add(new THREE.BoxGeometry(w,h,d),M(c,t),x,y,z,p),C=(a,b,h,x,y,z,c,p,n=14)=>add(new THREE.CylinderGeometry(a,b,h,n),M(c),x,y,z,p);
  const mid=(OFFER+LOAD)/2,half=(LOAD-OFFER)/2;
  // the great carved frame of the balance
  const stat=new THREE.Group();for(const d of[-1,1]){H.pillar(stat,mid+d*(half+1.5),-1.9,4.1)}o.add(H.bake(stat));
  B(half*2+4,.4,.75,mid,4.05,-1.9,'#c9a076',frieze);B(half*2+4.6,.12,1,mid,4.31,-1.9,'#8d6a48');
  for(let i=0;i<9;i++)add(new THREE.SphereGeometry(.16,8,6),M('#d5ad80'),mid-4+i,4.48,-1.9).scale.y=1.5;
  C(.07,.07,.8,mid,3.6,-1.6,'#8a6a30');
  v.beam=new THREE.Group();v.beam.position.set(mid,3.15,-1.4);o.add(v.beam);B(half*2+.3,.2,.22,0,0,0,'#7a4a24',null,v.beam);for(const x of[-half,0,half])add(new THREE.TorusGeometry(.17,.05,8,16),M('#d6a23a'),x,0,.13,v.beam);
  C(0,.12,.75,0,-.5,.15,'#e8b84a',v.beam).rotation.x=Math.PI;
  const pan=()=>{const g=new THREE.Group();o.add(g);C(1.15,.8,.25,0,0,0,'#b8862c',g,24);add(new THREE.TorusGeometry(1.15,.07,8,28),M('#e8b84a'),0,.13,0,g).rotation.x=Math.PI/2;
    for(const a of[-1.05,0,1.05]){const q=C(.025,.025,2.4,a*.5,1.15,0,'#8a6a30',g,6);q.rotation.z=a*.43}return g};
  v.left=pan();v.right=pan();
  // the king's offering: a jewelled chest under a white parasol
  B(1.1,.65,.8,0,.45,0,'#7a2a1a',null,v.left);for(const x of[-.4,0,.4])B(.09,.69,.84,x,.45,0,'#e8b84a',null,v.left);C(.42,.42,1.1,0,.8,0,'#8a3320',v.left).rotation.z=Math.PI/2;
  for(let i=0;i<14;i++)add(new THREE.SphereGeometry(.09,8,6),M(i%4?'#ffd24a':'#d8304a'),-.75+(i%7)*.25,.2+(i>6?.05:0),i>6?.55:-.55,v.left);
  // five stone weights with brass rings; the cut marks on each tell its measure
  v.w=VAL.map((n,k)=>{const g=new THREE.Group();o.add(g);const r=.24+n*.028,h=.32+n*.045;C(r*.8,r,h,0,h/2,0,'#5f564f',g);add(new THREE.TorusGeometry(r*.42,.045,8,16),M('#d6a23a'),0,h+r*.35,0,g);
    const t=tex(128,64,g2=>{g2.fillStyle='#d9c9ae';g2.fillRect(0,0,128,64);grain(g2,128,64,300);g2.strokeStyle='#2a1a10';g2.lineWidth=7;for(let i=0;i<n;i++){const x=64-(Math.min(n,4)-1)*11+(i%4)*22,y=n>4?(i<4?8:36):18;g2.beginPath();g2.moveTo(x,y);g2.lineTo(x,y+(n>4?20:28));g2.stroke()}});
    add(new THREE.PlaneGeometry(r*1.5,r*.75),M('#ffffff',t),0,h/2,r+.01,g);g.h=h;return g});
  RACK.forEach(x=>{B(1.1,.14,.8,x,.07,-1.2,'#8d6a48',granite)});
  // brake post: a wooden wheel with a rope up to the beam
  B(.35,1.5,.35,BRAKE,.75,-1.2,'#6a4526');v.wheel=new THREE.Group();v.wheel.position.set(BRAKE,1.25,-.9);o.add(v.wheel);add(new THREE.TorusGeometry(.5,.07,8,22),M('#8a5a30'),0,0,0,v.wheel);for(let i=0;i<4;i++)B(1,.08,.08,0,0,0,'#7a4a24',null,v.wheel).rotation.z=i*.785;
  {const a=new THREE.Vector3(BRAKE,1.5,-1.3),b=new THREE.Vector3(LOAD+.2,3.9,-1.7),r=C(.03,.03,a.distanceTo(b),0,0,0,'#c2a066');r.position.copy(a).add(b).multiplyScalar(.5);r.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize())}
  // four weighing lamps
  v.lamps=[0,1,2,3].map(i=>{const x=mid-1.8+i*1.2;C(.2,.1,.14,x,3.5,-1.4,'#b8862c');C(.015,.015,.25,x,3.72,-1.4,'#8a6a30');const f=add(new THREE.SphereGeometry(.11,8,8),new THREE.MeshBasicMaterial({color:'#ffb12a'}),x,3.69,-1.4);f.position.z=-1.25;f.scale.y=1.8;return f});
  // the two royal gates
  const gate=x=>{const st=new THREE.Group();H.pillar(st,x-1,-1.7,3.9);H.pillar(st,x+1,-1.7,3.9);o.add(H.bake(st));B(2.9,.5,3,x,4.05,-.4,'#c9a076',frieze);
    const g=new THREE.Group();g.position.set(x,0,-.3);o.add(g);for(let i=0;i<5;i++)B(.5,3.6,.5,0,1.85,-1.1+i*.55,i%2?'#6a3f20':'#7a4a26',null,g);
    for(const y of[.5,1.5,2.5,3.4]){B(.56,.16,2.75,0,y,0,'#b8862c',null,g);for(let i=0;i<5;i++)add(new THREE.SphereGeometry(.08,8,6),M('#e8b84a'),-.3,y,-1.1+i*.55,g)}return g};
  v.g1=gate(GATE1);v.g2=gate(GATE2);
  // the lotus stone
  C(.75,.85,.1,LOTUS,.05,0,'#a87c55',o,18);for(let i=0;i<10;i++){const a=i*.628,q=add(new THREE.SphereGeometry(.24,8,6),M('#e09a8a'),LOTUS+Math.cos(a)*.55,.1,Math.sin(a)*.55);q.scale.set(1.2,.18,.6);q.rotation.y=-a}
  // the singing pillars: clusters of slim stone columns, each group a different height
  v.pil=PIL.map((x,k)=>{const g=new THREE.Group();g.position.set(x,0,-1.4);o.add(g);const h=1.5+k*.28,m=new THREE.MeshLambertMaterial({color:'#b89068'});
    B(1.4,.4,1,0,.2,0,'#8d6a48',frieze,g);C(.24,.28,h,0,.4+h/2,0,'#c49a70',g,8);for(const[a,b]of[[-.45,0],[.45,0],[-.27,.3],[.27,.3]])add(new THREE.CylinderGeometry(.08,.09,h,8),m,a,.4+h/2,b,g);
    B(1.4,.3,1,0,h+.55,0,'#c9a076',frieze,g);add(new THREE.SphereGeometry(.34,10,8),M('#b48a62'),0,h+.95,0,g);
    const rings=[0,1,2].map(()=>{const r=add(new THREE.TorusGeometry(.6,.045,8,30),new THREE.MeshBasicMaterial({color:'#fff2a8',transparent:true,depthWrite:false}),0,.4+h/2,.5,g);r.visible=false;return r});return{g,m,rings,ring:0}});
  v.pips=[0,1,2].map(i=>add(new THREE.SphereGeometry(.18,10,8),new THREE.MeshBasicMaterial({color:'#3a2a1a'}),GATE2-.4+i*.4,4.05,1.2));
  // ---------- fine carving and metalwork on everything the players use ----------
  const deco=(par,fn)=>{const g=new THREE.Group();fn(g);par.add(H.bake(g))};
  const ball=(g,r,x,y,z,c)=>add(new THREE.SphereGeometry(r,8,6),M(c),x,y,z,g),ring=(g,r,t,x,y,z,c,flat)=>{const q=add(new THREE.TorusGeometry(r,t,6,24),M(c),x,y,z,g);if(flat)q.rotation.x=Math.PI/2;return q};
  const petals=(g,n,r,x,y,z,c,size)=>{for(let i=0;i<n;i++){const a=i*6.283/n,q=ball(g,size,x+Math.cos(a)*r,y,z+Math.sin(a)*r,c);q.scale.set(1.3,.35,.7);q.rotation.y=-a}};
  const lion=(g,x,y,z,k)=>{ball(g,.22,x,y+.22,z,'#b48a62').scale.set(1.2,1,1);ball(g,.17,x+k*.2,y+.46,z,'#c49a70');ring(g,.16,.06,x+k*.16,y+.46,z,'#8d6a48').rotation.y=Math.PI/2;
    for(const d of[-.07,.07]){ball(g,.025,x+k*.35,y+.5,z+d,'#2a1a10');C(.04,.055,.24,x+k*.2,y+.1,z+d*2,'#a87c55',g,8)}ball(g,.05,x+k*.37,y+.43,z,'#8d6a48')};
  deco(o,g=>{lion(g,mid-half-1.5,4.36,-1.9,1);lion(g,mid+half+1.5,4.36,-1.9,-1);
    for(let x=mid-half-1.7;x<=mid+half+1.7;x+=.34){C(0,.09,.18,x,3.76,-1.5,'#d5ad80',g,4).rotation.x=Math.PI;ball(g,.045,x,4.31,-1.38,'#e8b84a')}
    for(const x of[mid-2.5,mid+2.5]){C(.012,.012,.3,x,3.7,-1.45,'#8a6a30',g,5);C(.05,.15,.2,x,3.47,-1.45,'#d6a23a',g);ball(g,.04,x,3.34,-1.45,'#8a6a30')}
    ring(g,.42,.04,mid,4.05,-1.48,'#e8b84a');petals(g,12,.25,mid,4.05,-1.5,'#e8b84a',.08);ball(g,.13,mid,4.05,-1.46,'#b8261c');
    RACK.forEach(x=>{B(1.22,.06,.92,x,.03,-1.2,'#6a4a30',null,g);for(let i=0;i<6;i++){ball(g,.05,x-.45+i*.18,.09,-.78,'#d5ad80')}});
    // brake post: stepped stone foot, brass collars and a coil of rope
    B(.75,.16,.6,BRAKE,.08,-1.2,'#8d6a48',granite,g);B(.55,.16,.5,BRAKE,.22,-1.2,'#a87c55',granite,g);for(const y of[.45,1.0,1.48])B(.4,.07,.4,BRAKE,y,-1.2,'#d6a23a',null,g);ball(g,.16,BRAKE,1.66,-1.2,'#e8b84a');
    for(let i=0;i<4;i++)ring(g,.24-i*.02,.035,BRAKE+.5,.12+i*.055,-1.1,'#c2a066',true);
    petals(g,18,.9,LOTUS,.07,0,'#c9706a',.16);ring(g,.28,.04,LOTUS,.12,0,'#e8b84a',true);petals(g,8,.14,LOTUS,.13,0,'#ffd24a',.08)});
  deco(v.beam,g=>{for(let x=-half;x<=half;x+=.62)B(.09,.27,.29,x,0,0,'#d6a23a',null,g);for(const k of[-1,1]){ball(g,.17,k*(half+.22),0,0,'#e8b84a');ring(g,.13,.035,k*half,-.14,0,'#8a6a30')}});
  for(const p of[v.left,v.right]){p.children.filter(q=>q.geometry.type==='CylinderGeometry'&&q.rotation.z).forEach(q=>p.remove(q));
    deco(p,g=>{for(const[ex,ez]of[[-1.05,0],[1.05,0],[0,.9],[0,-.9]])for(let i=1;i<18;i++){const f=i/18;ring(g,.06,.017,ex*(1-f),.15+2.2*f,ez*(1-f),'#d6a23a').rotation.y=i%2*1.57}
      for(let i=0;i<32;i++){const a=i*.196;ball(g,.05,Math.cos(a)*1.08,-.02,Math.sin(a)*1.08,'#ffd24a');if(i%2)C(0,.06,.17,Math.cos(a)*.86,-.2,Math.sin(a)*.86,'#e8b84a',g,5).rotation.x=Math.PI}
      C(.95,.95,.03,0,.14,0,'#9a1f2a',g,24);ring(g,.78,.025,0,.16,0,'#e8b84a',true)})}
  // the royal white parasol over the offering
  deco(v.left,g=>{C(.025,.025,1.9,-.75,1.05,-.3,'#e8b84a',g,6);C(.05,.85,.38,-.75,2.1,-.3,'#f6efdd',g,16);ring(g,.83,.035,-.75,1.92,-.3,'#e8b84a',true);ball(g,.08,-.75,2.36,-.3,'#ffd24a');
    for(let i=0;i<16;i++){const a=i*.393;ball(g,.04,-.75+Math.cos(a)*.83,1.82,-.3+Math.sin(a)*.83,'#b8261c')}
    for(const x of[-.5,-.2,.2,.5])for(const y of[.25,.65])ball(g,.04,x,y,.44,'#ffd24a');B(.18,.2,.05,0,.5,.44,'#ffd24a',null,g)});
  v.w.forEach((w,k)=>{const r=.24+k*0+VAL[k]*.028,h=w.h;deco(w,g=>{ring(g,r,.035,0,.04,0,'#3f3833',true);ring(g,r*.82,.03,0,h-.03,0,'#d6a23a',true);petals(g,10,r*.5,0,h+.01,0,'#8a7d70',r*.2)})});
  for(const gt of[v.g1,v.g2])deco(gt,g=>{for(const y of[1,2,3])for(const z of[-.75,0,.75]){B(.06,.66,.55,-.29,y,z,'#8a5a2e',null,g);const q=ring(g,.18,.028,-.33,y,z,'#e8b84a');q.rotation.y=Math.PI/2;ball(g,.075,-.34,y,z,'#ffd24a')}
    for(const z of[-.35,.35]){ball(g,.13,-.36,1.5,z,'#b8862c');const q=ring(g,.15,.035,-.42,1.34,z,'#d6a23a');q.rotation.y=Math.PI/2}
    for(let i=0;i<5;i++)C(0,.13,.36,0,3.82,-1.1+i*.55,'#d6a23a',g,8)});
  deco(o,g=>{for(const x of[GATE1,GATE2]){for(const[d,k]of[[-1.75,1],[1.75,-1]]){B(.75,.4,.65,x+d,.2,-1,'#8d6a48',frieze,g);lion(g,x+d,.4,-1,k)}
      for(let i=0;i<9;i++){const a=i*Math.PI/8;ball(g,.12,x+Math.cos(a)*1.25,4.34+Math.sin(a)*.55,-.4,'#d5ad80')}ball(g,.2,x,5.1,-.4,'#e8b84a')}});
  v.pil.forEach((p,k)=>{const h=1.5+k*.28;deco(p.g,g=>{for(const f of[.12,.5,.88])for(const a of[-.45,0,.45])ring(g,a?.11:.29,.028,a,.4+h*f,0,'#d6a23a',true);
    petals(g,12,.34,0,h+.36,0,'#d5ad80',.11);petals(g,12,.3,0,.46,0,'#d5ad80',.1);for(let i=0;i<7;i++){ball(g,.07,-.6+i*.2,.2,.53,'#e6c9a0');C(0,.07,.18,-.6+i*.2,h+.28,.48,'#d5ad80',g,4).rotation.x=Math.PI}
    for(let i=0;i<=k;i++)ball(g,.07,-k*.11+i*.22,h+.55,.53,'#e8b84a')})});
  v.ang=0;v.hit=0;v.note=-1;return v}
function draw(v,dt,t){const who=byKid(),ease=(a,b,k)=>a+(b-a)*Math.min(1,dt*k),mid=(OFFER+LOAD)/2,half=(LOAD-OFFER)/2;
  const d=load()-S.target,want=S.brake>=0||!d?0:d<0?.17:-.17;v.ang=ease(v.ang,want,2.2);
  const a=v.ang+(S.brake<0?Math.sin(t*3)*.008:0),c=Math.cos(a),s=Math.sin(a);v.beam.rotation.z=a;
  for(const[pan,k]of[[v.left,-1],[v.right,1]])pan.position.set(mid+k*half*c,3.15+k*half*s-2.35,-1.4);
  v.w.forEach((g,k)=>{const at=S.w[k];
    if(at==='rack')g.position.set(RACK[k],.14,-1.2);
    else if(at==='pan'){const n=S.order.indexOf(k);g.position.set(v.right.position.x+[-.6,.1,.7,-.25,.4][n],v.right.position.y+.12,v.right.position.z+(n>2?.4:-.1))}
    else{const p=who[at];g.position.set(p.x+p.face*.45,p.y+.5,at?.5:-.1)}});
  v.wheel.rotation.z=ease(v.wheel.rotation.z,S.brake>=0?2.4:0,5);
  v.lamps.forEach((f,i)=>{f.visible=i<TRIES-S.tries;f.scale.y=1.7+Math.sin(t*13+i)*.25});
  v.g1.position.y=ease(v.g1.position.y,S.open1?3.5:0,1.6);v.g2.position.y=ease(v.g2.position.y,S.open2?3.5:0,1.6);
  if(S.hit!==v.hit){v.hit=S.hit;v.pil[S.hk].ring=1;tone(NOTE[S.hk],.7,'triangle',.25,NOTE[S.hk])}
  // the song, drawn and sounded only for the one standing on the lotus
  let sing=-1;if(S.listen===me&&!S.open2){v.clock=(v.clock||0)+dt;const beat=.75,cycle=S.seq.length*beat+1.6,q=v.clock%cycle,n=Math.floor(q/beat);
    if(n<S.seq.length&&q%beat<.5){sing=S.seq[n];const id=n+Math.floor(v.clock/cycle)*10;if(id!==v.note){v.note=id;v.pil[sing].ring=1;tone(NOTE[sing],.6,'sine',.22,NOTE[sing])}}}else{v.clock=0;v.note=-1}
  v.pil.forEach((p,k)=>{p.ring=Math.max(0,p.ring-dt*1.6);p.m.emissive.setRGB(p.ring*.8,p.ring*.55,p.ring*.15);
    p.rings.forEach((r,i)=>{r.visible=p.ring>0;const q=1-p.ring+i*.22;r.scale.setScalar(.6+q*1.3);r.material.opacity=p.ring*(1-i*.25)})});
  v.pips.forEach((p,i)=>p.material.color.set(i<S.round?'#ffc43a':'#3a2a1a'))}

const oldBuild=build;build=function(n){oldBuild(n);R=null;
  // no butterflies or falling leaves in Hampi (other maps keep them)
  flies.forEach(b=>b.scale.setScalar(mine()?0:1));leaves.forEach(l=>l.visible=!mine());if(!mine())return;S=fresh();press=[0,0];sent=0;R=make()};
const oldAct=act;act=function(){if(!mine())return oldAct();if(!playing||freeze>0)return;if(host())press[me]=1;else send({t:'dtuse',level})};
const oldStep=step;step=function(dt,t){if(!mine()||!R)return oldStep(dt,t);const n=performance.now();
  if(playing&&host()){run(dt);press=[0,0];if(n-sent>80){sent=n;send({t:'st',dt:S,level})}}
  const px=P.x,carry=held(me)>=0;if(carry)P.buf=0;oldStep(dt,t);
  if(playing){if(carry)P.x=px+Math.max(-2.6*dt,Math.min(2.6*dt,P.x-px));
    for(const[x,open]of[[GATE1,S.open1],[GATE2,S.open2]])if(!open&&Math.abs(P.x-x)<.65){P.x=x+(px<x?-.65:.65);P.vx=0}}
  draw(R,dt,t)};
const oldConnect=connect;connect=function(...a){oldConnect(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(!mine()||m.level!==level)return;if(m.t==='dtuse'&&host())press[1]=1;if(m.t==='st'&&m.dt&&!host())S=m.dt})};
window.TwinTrekTask6={get S(){return S}};
})();
