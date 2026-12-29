// Map 4, Task 1: inside the pyramid. Every room needs both characters: two players, or one player switching with ⇄.
// Nothing is explained: the room itself has to be read.
// The host owns progress (S) and sends it in 'st'. The old desert tasks are in git history.
(()=>{
const mine=()=>LEVELS[level].theme==='desert',host=()=>solo||!me;
const IN=60,OUT=112,BLOCK=70,SLOT=75,LEDGE=[81,87],H=2.4,GAP=1.6,STAND=90,WALL=96.6,STONES=[93.6,95.6,97.6,99.6],DOOR=101.6,CHAIN=[104,107.6],SEAL=109.6;
LEVELS[3].door=111.2;                        // the way out is the far side of the pyramid
let upKey=0;for(const[ev,v]of[['keydown',1],['keyup',0]])addEventListener(ev,e=>{if(e.key===' '||e.key==='ArrowUp'||e.key==='w')upKey=v});
window.TwinTrekUp=()=>upKey||$('j').classList.contains('held');
let S,press=[0,0],sent=0,R=null,want=0,keyAt=0,climb=null,fade=1,lad=false,auto=false;
const FOOT=LEDGE[0]-.55;                      // stand here to climb: close to the ladder, not inside the wall

const shuffled=()=>{const a=[0,1,2,3];for(let i=3;i;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const fresh=()=>({bx:BLOCK,done:false,seated:false,moving:false,rope:false,holder:-1,code:shuffled(),n:0,lock:false,pull:0,last:-1,open:false});
const at=(p,x,r=.8,y=0)=>Math.abs(p.x-x)<r&&Math.abs(p.y-y)<.35;
// the two characters by their own number, which stays the same when a solo player switches
const byKid=()=>me?[F,P]:[P,F];
// no bumping into each other at the face of the stone: there is room to stand side by side
window.TwinTrekBeside=nx=>mine()&&!!S&&!S.done&&F.y<.2&&F.x>S.bx-GAP-.35&&F.x<S.bx-GAP+.15&&nx>S.bx-GAP-.75;
window.TwinTrekBlocked=(x,y)=>mine()&&!!S&&((!(S.done&&R&&R.block.position.y<-1.9)&&y<2.2+(S.done&&R?R.block.position.y:0)&&Math.abs(x-S.bx)<GAP)||(y<H-.3&&x>LEDGE[0]-.55&&x<LEDGE[1]+.3)||(!S.lock&&Math.abs(x-DOOR)<.65)||(!S.open&&Math.abs(x-SEAL)<.65)||(!S.rope&&y>H-.4&&x>LEDGE[1]-.85&&x<LEDGE[1]));

// ---------- painted stone and signs, made in code ----------
const rnd2=i=>{const v=Math.sin(i*127.1)*43758.5453;return v-Math.floor(v)};
const masonry=canvasTex(512,(g,s)=>{g.fillStyle='#4a3522';g.fillRect(0,0,s,s);
  for(let r=0,n=0;r<8;r++){let x=-(r%2)*48;while(x<s){const w=76+rnd2(++n)*56,v=rnd2(n+40)*34|0;
      const q=g.createLinearGradient(0,r*64,0,r*64+64);q.addColorStop(0,`rgb(${178+v},${140+v},${94+v})`);q.addColorStop(1,`rgb(${138+v},${104+v},${68+v})`);
      g.fillStyle=q;g.fillRect(x+2,r*64+2,w-4,60);x+=w}}
  for(let i=0;i<5000;i++){g.fillStyle=i%2?'rgba(50,30,10,.22)':'rgba(255,230,190,.16)';g.fillRect(rnd2(i)*s,rnd2(i+7000)*s,2,2)}
  g.strokeStyle='rgba(40,22,8,.5)';for(let i=0;i<14;i++){let x=rnd2(i+3)*s,y=rnd2(i+90)*s;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++)g.lineTo(x+=rnd2(i*9+k)*26-13,y+=rnd2(i*13+k)*20);g.stroke()}});
const tiled=(w,h)=>{const t=masonry.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/6,h/6);return t};
// the four signs: eye, ankh, sun, water
function sign(g,k,x,y,r){g.lineWidth=r*.16;g.lineCap='round';g.beginPath();
  if(k===0){g.moveTo(x-r,y);g.quadraticCurveTo(x,y-r*.9,x+r,y);g.quadraticCurveTo(x,y+r*.7,x-r,y);g.moveTo(x+r*.28,y);g.arc(x,y,r*.28,0,7);g.moveTo(x-r*.2,y+r*.45);g.lineTo(x-r*.45,y+r);g.moveTo(x+r*.2,y+r*.45);g.quadraticCurveTo(x+r*.6,y+r*1.1,x+r,y+r*.7)}
  if(k===1){g.ellipse(x,y-r*.45,r*.38,r*.55,0,0,7);g.moveTo(x,y+r*.1);g.lineTo(x,y+r);g.moveTo(x-r*.6,y+r*.2);g.lineTo(x+r*.6,y+r*.2)}
  if(k===2){g.arc(x,y,r*.45,0,7);for(let a=0;a<6.2;a+=.785){g.moveTo(x+Math.cos(a)*r*.68,y+Math.sin(a)*r*.68);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}}
  if(k===3)for(let j=-1;j<2;j++){g.moveTo(x-r,y+j*r*.55);for(let i=1;i<=4;i++)g.lineTo(x-r+i*r/2,y+j*r*.55+(i%2?-r*.25:0))}
  g.stroke()}
const art2=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),t=new THREE.CanvasTexture(c);draw(g);return{c,g,t,draw:f=>{g.clearRect(0,0,w,h);f(g);t.needsUpdate=true}}};

// ---------- real fire: soft flames that rise and die, with smoke and a glow on the wall ----------
const blob=(stops)=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);
  stops.forEach(([at,col])=>q.addColorStop(at,col));g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)};
const FLAME=blob([[0,'rgba(255,240,200,1)'],[.3,'rgba(255,170,50,.85)'],[.65,'rgba(220,70,10,.35)'],[1,'rgba(120,20,0,0)']]);
const HALO=blob([[0,'rgba(255,150,50,.42)'],[1,'rgba(255,100,20,0)']]),SMOKE=blob([[0,'rgba(40,34,30,.35)'],[1,'rgba(40,34,30,0)']]);
function fire(par,x,y,z,size=1){const g=new THREE.Group();g.position.set(x,y,z);par.add(g);
  const make=(map,add)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));g.add(m);return m};
  const halo=make(HALO,true),tongues=Array.from({length:LOW?7:12},()=>make(FLAME,true)),smoke=Array.from({length:LOW?2:4},()=>make(SMOKE,false));
  g.burn=t=>{halo.scale.setScalar(size*(3.2+Math.sin(t*11+x)*.22));
    tongues.forEach((f,i)=>{const k=(t*(1.5+(i%3)*.25)+i/tongues.length+x)%1,w=(1-k)*.36+.07;
      f.position.set(Math.sin(t*7+i*2.1)*.09*k*size+(i%3-1)*.05*(1-k)*size,k*.75*size,(i%2)*.02);f.scale.set(w*size,w*1.7*size,1);f.material.opacity=Math.min(1,k*8)*(1-k)});
    smoke.forEach((m,i)=>{const k=(t*.45+i/smoke.length)%1;m.position.set(Math.sin(t+i*3)*.25*k,(.7+k*1.6)*size,-.05);m.scale.setScalar((.25+k*.8)*size);m.material.opacity=(1-k)*.8})};
  return g}

function make(){
  const o=new THREE.Group();world.add(o);
  const L=(c,map,bump)=>new THREE.MeshPhongMaterial({color:c,map:map||null,bumpMap:bump?map:null,bumpScale:.09,shininess:6,specular:'#1a1208'});
  const add=(geo,m,x,y,z=0,par=o)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.receiveShadow=true;par.add(q);return q};
  const B=(w,h,d,x,y,z,c='#ffffff',tex=true,par)=>add(new THREE.BoxGeometry(w,h,d),L(c,tex?tiled(Math.max(w,d),Math.max(h,d)):null,tex),x,y,z,par);
  const C=(a,b,h,x,y,z,c,par)=>add(new THREE.CylinderGeometry(a,b,h,14),L(c),x,y,z,par);
  const rock=(r,x,y,z,c,par)=>{const m=add(new THREE.DodecahedronGeometry(r),L(c,tiled(2,2),true),x,y,z,par);m.rotation.set(x*3,x*7,y*5);return m};
  const flat=(w,h,tex,x,y,z,glow)=>add(new THREE.PlaneGeometry(w,h),new (glow?THREE.MeshBasicMaterial:THREE.MeshPhongMaterial)({map:tex,transparent:true}),x,y,z);
  const W=OUT-IN,mid=(IN+OUT)/2,v={o};
  // the hall: stone on every side, so no sky is seen once inside
  const TOP=7.4,MOUTH=58,DEEP=67,CEIL=3.1;      // the tunnel runs from MOUTH to DEEP, then the hall opens
  const back=masonry.clone();back.needsUpdate=true;back.wrapS=back.wrapT=THREE.RepeatWrapping;back.repeat.set(1/6,1/6);
  const slab=(pts,c,z,bump)=>add(new THREE.ShapeGeometry(new THREE.Shape(pts.map(q=>new THREE.Vector2(...q)))),L(c,back,bump),0,0,z);
  slab([[MOUTH,0],[MOUTH,TOP],[OUT+4,TOP],[OUT+4,0]],'#b49a78',-2.45,true);
  slab([[MOUTH,0],[MOUTH,CEIL],[DEEP,CEIL],[DEEP+.6,0]],'#4c3a2c',-2.4,true);       // the shaded tunnel wall
  B(W+4,.12,3.6,mid+2,.02,-.6,'#8f7a60');
  B(OUT+4-DEEP,.3,4.2,(DEEP+OUT+4)/2,TOP+.15,-.4,'#6a5236');                  // the ceiling: no sky above the walls
  B(W+4,.7,16,mid+2,-.24,9.2,'#4a3b2c');
  for(let x=IN+8.2;x<OUT;x+=5.2)B(.8,.7,2.2,x,7.5,-1.9,'#7a6248');              // ceiling beams
  const carving=art2(1024,128,g=>{g.fillStyle='#4a2f18';g.fillRect(0,0,1024,128);g.fillStyle='#a88654';g.fillRect(0,8,1024,112);g.strokeStyle='#3a2010';for(let i=0;i<14;i++)sign(g,(i*3+1)%4,40+i*73,64,30)});
  for(let x=IN+12.4;x<OUT-2;x+=8.4)flat(7,.88,carving.t,x,5.4,-2.43);
  // wall torches: iron bracket, wooden shaft, oiled cloth head, living flame
  v.fires=[];
  for(const x of[63,68.5,77.5,85,91,102.8,110.6]){if(x>63){C(.34,.4,6.6,x+1.7,3.3,-2.25,'#9a8060');C(.55,.36,.5,x+1.7,6.7,-2.25,'#6a5236');C(.52,.62,.3,x+1.7,.15,-2.25,'#6a5236')}
    B(.22,.5,.08,x,2.75,-2.4,'#2a2622',false);B(.09,.09,.35,x,2.8,-2.25,'#2a2622',false);
    C(.075,.05,.95,x,3,-2.05,'#4a2f1a').rotation.x=.18;C(.15,.11,.3,x,3.5,-1.96,'#2e2018');
    for(const y of[3.38,3.62])add(new THREE.TorusGeometry(.14,.018,6,14),L('#3a342e'),x,y,-1.96).rotation.x=Math.PI/2;
    v.fires.push(fire(o,x,3.72,-1.94,1))}
  // 1: a great stone that only two people can shift, and the slot it drops into
  const slot=add(new THREE.PlaneGeometry(2,2.3),new THREE.MeshBasicMaterial({color:'#070504'}),SLOT,.095,-.2);slot.rotation.x=-Math.PI/2;
  v.slot=[slot,...[-1.08,1.08].map(d=>B(.16,.1,2.3,SLOT+d,.11,-.2,'#c4a67c'))];
  v.block=new THREE.Group();o.add(v.block);B(1.8,2.2,2,0,1.1,-.25,'#cdb08a',true,v.block);
  for(const y of[.25,1.95])B(1.86,.16,2.06,0,y,-.25,'#8a7050',true,v.block);
  const face=art2(128,128,g=>{g.strokeStyle='#3c220e';sign(g,2,64,64,44)});const fm=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshPhongMaterial({map:face.t,transparent:true}));fm.position.set(0,1.1,.77);v.block.add(fm);
  v.grit=Array.from({length:14},(_,i)=>rock(.05+rnd2(i)*.06,0,0,0,'#b49a78'));
  // 2: a wall too high to jump; a rolled wooden ladder waits on top
  const w=LEDGE[1]-LEDGE[0],cx=(LEDGE[0]+LEDGE[1])/2;
  B(w,H,2.4,cx,H/2,-.3,'#bda078');B(w+.3,.18,2.6,cx,H-.08,-.3,'#d6bc94');
  for(let i=0;i<9;i++)rock(.12+rnd2(i+5)*.18,LEDGE[0]-.2-rnd2(i)*.9,.1,-1.6+rnd2(i+9)*.4,'#8a7050');
  v.coil=new THREE.Group();v.coil.position.set(LEDGE[0]+1.2,H+.12,.1);o.add(v.coil);
  for(let i=0;i<4;i++)C(.055,.055,1.1,0,i*.075,(i%2)*.12,'#6e4a28',v.coil).rotation.z=Math.PI/2;
  v.ladder=new THREE.Group();v.ladder.position.set(LEDGE[0]-.14,H,.35);o.add(v.ladder);
  for(const z of[-.3,.3])C(.05,.05,H,0,-H/2,z,'#5a3a20',v.ladder);
  for(let y=-.25;y>-H;y-=.32){C(.04,.04,.7,0,y,0,'#7a5230',v.ladder).rotation.x=Math.PI/2;for(const z of[-.3,.3])add(new THREE.TorusGeometry(.065,.018,5,10),L('#c2a066'),0,y,z,v.ladder).rotation.x=Math.PI/2}
  v.rubble=new THREE.Group();o.add(v.rubble);for(let i=0;i<9;i++)rock(.3+rnd2(i+30)*.22,LEDGE[1]-.4+(rnd2(i)-.5)*.3,H+.25+(i%4)*.42,-1+(i%3)*.75,'#9a8060',v.rubble);
  // 3: a torch that must be carried; its light shows the writing only to the one holding it
  C(.28,.4,.9,STAND,.45,-1,'#6a5236');add(new THREE.TorusGeometry(.14,.04,8,16),L('#3a342e'),STAND,.95,-1).rotation.x=Math.PI/2;
  v.torch=new THREE.Group();o.add(v.torch);C(.055,.04,.85,0,0,0,'#4a2f1a',v.torch);C(.12,.085,.24,0,.45,0,'#2e2018',v.torch);
  v.flame=fire(v.torch,0,.6,0,.8);v.glow=new THREE.PointLight('#ffa544',0,9,2);o.add(v.glow);
  v.mural=art2(1024,256,()=>{});flat(7.2,1.8,v.mural.t,WALL,3.5,-2.41,true);
  v.stones=STONES.map((x,k)=>{const face=art2(128,128,g=>{g.fillStyle='#a88c64';g.fillRect(0,0,128,128);g.strokeStyle='#2c1808';sign(g,k,64,62,40)});
    const s=new THREE.Group();s.position.set(x,0,-1.1);o.add(s);B(1,1.15,.7,0,.58,0,'#8a7050',true,s);
    add(new THREE.PlaneGeometry(.82,.82),L('#ffffff',face.t,true),0,.66,.36,s);return{s,k}});
  v.pips=[0,1,2,3].map(i=>add(new THREE.SphereGeometry(.12,10,8),new THREE.MeshBasicMaterial({color:'#2a2018'}),DOOR-.9+i*.6,5,-1));
  v.door=new THREE.Group();o.add(v.door);for(let i=0;i<6;i++)B(.75,.76,2.6,(i%2)*.06,.38+i*.77,-.3,i%2?'#8a6e50':'#7c6044',true,v.door);
  B(2,2.4,2.8,DOOR,6.9,-.3,'#a98c66');
  // 4: two bronze chains that lift the last door, one notch each time, pulled in turn
  v.chains=CHAIN.map(x=>{const g=new THREE.Group();g.position.set(x,0,-.95);o.add(g);
    for(let i=0;i<22;i++){const l=add(new THREE.TorusGeometry(.1,.028,6,12),L('#b08438'),0,1.5+i*.26,0,g);l.rotation.y=i%2*Math.PI/2;l.scale.y=1.5}
    add(new THREE.TorusGeometry(.24,.055,8,18),L('#c89a3c'),0,1.22,0,g);B(.5,.4,.5,x,7.1,-.7,'#4a3a2a',false);return{g,tug:0}});
  v.seal=new THREE.Group();o.add(v.seal);B(.75,4.6,2.6,0,2.3,-.3,'#8a6a30',true,v.seal);for(const y of[.6,1.7,2.8,3.9])B(.8,.18,2.66,0,y,-.3,'#d0a23c',false,v.seal);
  B(2,2.4,2.8,SEAL,6.9,-.3,'#a98c66');
  // old bones, jars and dust: this place has taken people before
  for(const[x,s]of[[65,1],[78.4,.8],[89,.9],[102.8,1]]){for(let i=0;i<6;i++)C(.03,.04,.5*s,x+rnd2(x+i)*1.2,.12,-1.7+rnd2(x*3+i)*.5,'#d8ccb0').rotation.set(rnd2(i)*3,0,1.4+rnd2(i+x));
    add(new THREE.SphereGeometry(.17*s,10,8),L('#d8ccb0'),x+1.3,.2,-1.7)}
  const jar=new THREE.LatheGeometry([[0,0],[.16,.02],[.29,.2],[.31,.38],[.22,.56],[.12,.64],[.13,.75],[.18,.78]].map(q=>new THREE.Vector2(...q)),14);
  for(const x of[62.6,79,88,110])for(let i=0;i<3;i++)add(jar,L(i%2?'#8a4a2a':'#9a5a34'),x+i*.55,.05,-1.9).scale.setScalar(1.2-i*.15);
  const n=90,pos=new Float32Array(n*3);for(let i=0;i<n;i++)pos.set([IN+rnd2(i)*W,rnd2(i+100)*6,-1.8+rnd2(i+200)*3],i*3);
  const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(pos,3));v.dust=new THREE.Points(dg,new THREE.PointsMaterial({color:'#e8c48a',size:.045,transparent:true,opacity:.55}));o.add(v.dust);
  v.lights=(LOW?[0,1]:[0,1,2,3]).map(()=>{const l=new THREE.PointLight('#ff8c30',0,12,2);o.add(l);return l});
  // the way in is a rock tunnel, open on our side so the children can be seen walking through
  slab([[MOUTH,CEIL],[DEEP,CEIL],[DEEP+.5,5],[DEEP+1,TOP],[OUT+1,TOP],[OUT+1,30],[62,30],[60.5,15],[58.6,10],[57,6.5],[56.8,4.2]],'#b88a5c',1.7,false);
  for(let i=0;i<14;i++){const x=MOUTH+i*.68;rock(.3+rnd2(i+60)*.22,x,CEIL+.22,1.3-rnd2(i)*.5,'#8a6644')}       // rough tunnel roof
  [[57.3,3.6,.75],[57.2,4.7,.9],[57.5,6,.7],[58.2,7.6,.8],[59,9.4,.9]].forEach(([x,y,r])=>rock(r,x,y,1.2,'#9a7450'));   // rim of the mouth
  for(const[x,y,r]of[[57.5,.6,.9],[57.7,1.9,.7],[57.9,2.9,.65],[67.4,3.7,.7],[67.8,5,.55],[68.2,6.4,.6]])rock(r,x,y,-2,'#8a6644');
  plats.push({a:LEDGE[0],b:LEDGE[1],top:H,off:0,d:0,dy:0,t:'s',solid:true,m:new THREE.Group()});
  coins=coins.filter(c=>c.position.x<IN-3||c.position.x>OUT||(world.remove(c),false));
  v.shown='';v.bx=BLOCK;v.peek=0;v.side=[0,0];return v}

// ---------- the rules (host only). Every room is a different kind of problem ----------
function run(dt){const who=byKid();
  // 1: shoulder to shoulder. The stone moves only while both lean on its face
  S.moving=false;
  if(S.seated&&!S.done&&(S.wait=(S.wait||0)+dt)>.6){S.done=true;sfx('box')}   // drops by itself, even if → is still held
  if(!S.seated){const face=S.bx-GAP,both=solo?keys.r:keys.r&&want;
    if(both&&who.every(p=>p.y<.2&&p.x>face-.6&&p.x<face+.1)){const d=.9*dt;S.bx+=d;S.moving=true;if(solo){F.x+=d;F.tx=F.x}if(S.bx>=SLOT){S.bx=SLOT;S.seated=true;sfx('win')}}}
  who.forEach((p,i)=>{if(!press[i])return;const other=who[1-i];
    // 2: the one on top lets the ladder down
    if(!S.rope&&p.y>H-.2&&Math.abs(p.x-LEDGE[0]-1.2)<1.1){S.rope=true;sfx('box')}
    // 3: take or return the torch; the other one works the stones by its light
    if(!S.lock){const k=STONES.findIndex(x=>at(p,x));
      if(S.holder<0&&at(p,STAND,1)){S.holder=i;sfx('box')}
      else if(S.holder===i&&at(p,STAND,1)){S.holder=-1;sfx('box')}
      else if(k>=0&&S.holder===1-i&&Math.abs(other.x-WALL)<7){if(k===S.code[S.n]){S.n++;sfx('button')}else{S.n=0;S.code=shuffled();sfx('fall')}if(S.n===4){S.lock=true;S.holder=-1;sfx('win')}}}
    // 4: pull in turn, each at their own chain
    const c=CHAIN.findIndex(x=>at(p,x));
    if(c>=0&&S.lock&&!S.open){R.chains[c].tug=.3;
      if(S.last!==i&&at(other,CHAIN[1-c])){S.pull++;S.last=i;sfx('button');if(S.pull>=4){S.open=true;sfx('win')}}else sfx('fall')}})}

// ---------- what each phone shows ----------
function draw(v,dt,t){const who=byKid();
  const in01=Math.max(0,Math.min(1,(camX-57)/9));fade=1-in01*in01*(3-2*in01);   // follows the walk, never the clock
  const moved=Math.abs(S.bx-v.bx)>.001&&!S.done;v.bx+=(S.bx-v.bx)*Math.min(1,dt*14);
  v.block.position.set(v.bx,v.block.position.y+((S.done?-2.1:0)-v.block.position.y)*Math.min(1,dt*3),0);
  const sunk=S.done&&v.block.position.y<-1.95;v.block.visible=!sunk;v.slot.forEach(m=>m.visible=!sunk);   // ends as plain floor
  v.grit.forEach((g,i)=>{g.visible=S.moving||moved;const k=(t*2+i*.13)%1;g.position.set(v.bx-.9+rnd2(i)*.3-k*.5,.1+Math.sin(k*3.1)*.22,(rnd2(i+3)-.5)*1.8)});
  if(S.moving||moved)who.forEach((p,i)=>{if(Math.abs(p.x-v.bx)<1.8&&p.y<.3)kids[i].shove=performance.now()+180});
  if(P.pushing)kids[me].shove=performance.now()+180;
  v.ladder.visible=S.rope;v.ladder.scale.y+=((S.rope?1:.04)-v.ladder.scale.y)*Math.min(1,dt*4);v.coil.visible=!S.rope;
  v.rubble.position.y+=((S.rope?-H-2:0)-v.rubble.position.y)*Math.min(1,dt*2);
  // the carried torch
  const h=S.holder<0?null:who[S.holder];
  kids.forEach((k,i)=>k.torch=S.holder===i);v.torch.scale.setScalar(h?.75:1);
  if(!h){v.torch.position.set(STAND,1.15,-1);v.torch.rotation.z=0}
  v.flame.burn(t);v.glow.position.set(v.torch.position.x,v.torch.position.y+.9,v.torch.position.z+.3);v.glow.intensity=S.lock?0:1.5+Math.sin(t*17)*.15;
  // only the holder reads it, and only as far as the flame reaches: faint from afar, clear up close
  const lit=!S.lock&&S.holder===me?S.code.map((k,i)=>Math.round(Math.max(0,Math.min(1,1.35-Math.abs(P.x-(WALL-2.4+i*1.6))/2.6))*10)):[0,0,0,0];
  const key=lit.some(n=>n)?S.code.join('')+lit.join():'';
  if(key!==v.shown){v.shown=key;v.mural.draw(g=>{if(!key)return;S.code.forEach((k,i)=>{const x=170+i*228;g.globalAlpha=lit[i]/10;
      const q=g.createRadialGradient(x,128,10,x,128,125);q.addColorStop(0,'rgba(255,205,120,.6)');q.addColorStop(1,'rgba(255,160,60,0)');g.fillStyle=q;g.fillRect(x-125,0,250,256);
      g.strokeStyle='#3a1c06';sign(g,k,x,128,62);g.globalAlpha=1})})}
  v.stones.forEach(q=>q.s.position.y+=((S.lock||S.code.slice(0,S.n).includes(q.k)?-.58:0)-q.s.position.y)*Math.min(1,dt*5));   // a right stone sinks half way
  v.pips.forEach((p,i)=>p.material.color.set(S.lock||i<S.n?'#ffc43a':'#2a2018'));
  v.door.position.set(DOOR,v.door.position.y+((S.lock?4.6:0)-v.door.position.y)*Math.min(1,dt*1.8),0);
  v.chains.forEach(c=>{c.tug=Math.max(0,c.tug-dt);c.g.position.y=-Math.sin(c.tug/.3*3.14)*.4});
  v.seal.position.set(SEAL,v.seal.position.y+((S.open?4.6:S.pull*.45)-v.seal.position.y)*Math.min(1,dt*4),0);
  v.fires.forEach(f=>f.burn(t));
  const a=v.dust.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*(.08+(i%5)*.03);a.setY(i,y<0?6:y)}a.needsUpdate=true;
  const near=v.fires.slice().sort((p,q)=>Math.abs(p.position.x-camX)-Math.abs(q.position.x-camX));
  v.lights.forEach((l,i)=>{const f=near[i];l.position.set(f.position.x,3.9,-1.2);l.intensity=(v.o.visible?1.25:0)+Math.sin(t*13+i*2)*.12+Math.sin(t*29+i)*.06})}

// snakes and scorpions near the path: they creep up slowly, rear back, then strike. Jump over them
const S2=()=>window.TwinTrekSound();
function hunt(dt,t){const A=window.TwinTrekDesert;if(!A)return;
  for(const a of A.animals){if((a.type!=='snake'&&a.type!=='scorpion')||a.x0>58)continue;
    if(a.hx===undefined)Object.assign(a,{hx:a.x0,hz:a.z,px:a.x0,pz:a.z,face:1,mode:'wait',clock:0,held:true});
    const prey=(gone?[P]:[P,F]).filter(p=>p.y<2.5&&Math.abs(p.x-a.px)<5.5&&Math.abs(p.x-a.hx)<6.5).sort((p,q)=>Math.abs(p.x-a.px)-Math.abs(q.x-a.px))[0];
    if(a.deaths!==deaths&&a.mode!=='strike'){Object.assign(a,{deaths,px:a.hx,pz:a.hz,mode:'wait',clock:0,rear:0})}   // after a fall they go home
    a.clock+=dt;a.rear=a.rear||0;a.lunge=0;
    const snake=a.type==='snake',heard=S2()&&Math.abs(a.px-camX)<9,hide=snake&&a.mode==='wait'&&!prey&&(t*.06+a.phase*.17)%1>.68;
    const was=a.dive||0;a.dive=Math.max(0,Math.min(1,was+(hide?dt*.8:-dt*2.2)));
    if(heard&&((was===0&&a.dive>0)||(was===1&&a.dive<1)))grit(.6,.14,'bandpass',900,.6,0,350);let tz=a.hz,rear=0;
    const turn=want=>{const d=Math.atan2(Math.sin(want-a.yaw),Math.cos(want-a.yaw)),k=Math.sign(d)*Math.min(Math.abs(d),2.4*dt);a.yaw+=k;a.bend+=((dt?k/dt:0)*.35-a.bend)*Math.min(1,dt*6)};
    a.yaw=a.yaw||0;a.bend=a.bend||0;
    if(a.mode==='wait'&&!prey){const tx=a.hx+2.5+Math.sin(t*.31+a.phase)*2.6+Math.sin(t*.83)*.6,wz=a.hz+Math.sin(t*.57+a.phase*2)*.8+Math.sin(t*1.13)*.25,dx=tx-a.px,dz=wz-a.pz,far=Math.hypot(dx,dz);
      tz=a.pz;if(far>.15&&Math.sin(t*.23+a.phase)<.8){turn(Math.atan2(-dz,dx));const v=Math.min(far,.6*dt);a.px+=Math.cos(a.yaw)*v;a.pz-=Math.sin(a.yaw)*v;tz=a.pz}else turn(a.yaw);a.face=Math.cos(a.yaw)<0?-1:1}
    else if(a.mode==='wait'){const d=prey.x-a.px;if(Math.abs(d)>.05){a.face=Math.sign(d);if(Math.abs(d)>.8)a.px+=a.face*Math.min(Math.abs(d),2.8*dt)}
      {tz=.15;if(Math.abs(d)<1.5&&Math.abs(a.pz-tz)<.5&&a.dive<.1){a.mode='ready';a.clock=0;if(snake&&heard){grit(.55,.12,'highpass',4200);grit(.5,.07,'bandpass',6500,3,.3)}}}}
    else if(a.mode==='ready'){tz=.15;rear=1;a.lunge=-.3*Math.max(0,Math.min(1,(a.clock-.15)/.15));if(a.clock>.32){a.mode='strike';a.clock=0;a.hit=false;if(snake&&heard){grit(.14,.3,'bandpass',2400,1,0,600);grit(.05,.22,'highpass',3000,1,.12);tone(160,.14,'sine',.22,60,.12)}}}
    else if(a.mode==='strike'){tz=.15;rear=.6;const k=Math.min(1,a.clock/.28);a.lunge=k<.45?Math.sin(k/.45*1.5708):Math.max(0,1-(k-.45)/.55);
      if(!a.hit&&a.clock>.11){a.hit=true;const gy=a.root.position.y;
        if((solo?[P,F]:[P]).some(p=>{const d=(p.x-a.px)*a.face;return d>-.2&&d<1.6&&p.y<gy+.5})){die();return}}   // out, like every other danger
      if(a.clock>.28){a.mode='rest';a.clock=0}}
    else{tz=.15;if(a.clock>1){a.mode='wait';a.clock=0}}
    a.pz+=Math.sign(tz-a.pz)*Math.min(Math.abs(tz-a.pz),3.2*dt);a.rear+=(rear-a.rear)*Math.min(1,dt*5);
    a.pose(a,t);a.root.position.set(a.px,A.groundAt(a.px,a.pz),a.pz);if(a.mode!=='wait'||prey)turn(a.face>0?0:Math.PI);a.root.rotation.y=a.yaw;
    if(a.type==='scorpion')a.root.rotation.z=a.face*0+a.rear*.35-a.lunge*.6}}

// walls and doors stop this phone's own player
function solid(px,py,dt){
  const wall=(x,half,top,open)=>{if(!open&&P.y<top&&Math.abs(P.x-x)<half){const left=px<x;P.x=x+(left?-half:half);P.vx=0;return left}};
  if(wall(S.bx,GAP,2.2,S.done)&&keys.r)P.pushing=true;
  wall(DOOR,.65,4.6,S.lock);wall(SEAL,.65,4.6,S.open);
  if(!S.rope&&P.y>H-.4&&P.x>LEDGE[1]-.85&&P.x<LEDGE[1]){P.x=LEDGE[1]-.85;P.vx=0}
  // pulling yourself up from your friend's shoulders
  if(climb){climb.t+=dt/.8;const k=Math.min(1,climb.t);P.y=climb.y+(H-climb.y)*Math.min(1,k*1.4);P.x=climb.x+(LEDGE[0]+.25-climb.x)*Math.max(0,(k-.55)/.45);P.vx=P.vy=0;if(k===1)climb=null;return}
  // the ladder: hold → and ↑ together to climb up, ← to climb down
  if(lad&&Math.abs(px-FOOT)>.5)lad=false;
  if(!lad&&S.rope&&keys.r&&window.TwinTrekUp()&&py<.2&&Math.abs(px-FOOT)<.7){lad=true;auto=false}
  if(lad){const dir=keys.l?-1:keys.r&&window.TwinTrekUp()?1:0;P.x=FOOT;P.y=Math.max(0,py+dir*1.3*dt);P.vx=P.vy=0;P.on=null;P.buf=0;
    if(P.y>=H){P.y=H;P.x=LEDGE[0]+.15;lad=false}else if(dir<0&&P.y===0)lad=false;return}
  const inside=P.x>LEDGE[0]-.55&&P.x<LEDGE[1]+.3;
  if(inside&&P.y<H-.3){const left=px<(LEDGE[0]+LEDGE[1])/2;P.x=left?FOOT:LEDGE[1]+.3;P.vx=0}}

window.TwinTrekStone={masonry,fire,sign,art2};
window.TwinTrekTask1={get S(){return S},get R(){return R}};
const oldBuild=build;build=function(n){oldBuild(n);R=null;if(!mine())return;S=fresh();press=[0,0];sent=0;want=0;climb=null;lad=false;fade=1;R=make()};
const oldAct=act;act=function(){if(!mine())return oldAct();if(!playing||freeze>0||climb)return;
  if(P.on&&P.on.t==='m'&&P.y>.9&&Math.abs(P.x-LEDGE[0])<1.2){climb={t:0,x:Math.min(P.x,FOOT+.1),y:P.y};sfx('box');return}   // hands reach the edge
  if(host())press[me]=1;else send({t:'dtuse',level})};
const oldStep=step;step=function(dt,t){if(!mine()||!R)return oldStep(dt,t);
  const n=performance.now();
  if(playing&&host()){run(dt);press=[0,0];if(n-sent>80){sent=n;send({t:'st',dt:S,level})}}
  else if(playing&&n-keyAt>100){keyAt=n;send({t:'dtkey',r:keys.r,level})}
  const px=P.x,py=P.y;oldStep(dt,t);if(playing){solid(px,py,dt);if(freeze<=0&&!window.TwinTrekCalm)hunt(dt,t)}draw(R,dt,t)};
const oldConnect=connect;connect=function(...a){oldConnect(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(!mine()||m.level!==level)return;
  if(m.t==='dtuse'&&host())press[1]=1;if(m.t==='dtkey'&&host())want=m.r;if(m.t==='st'&&m.dt&&!host())S=m.dt;
  if(m.t==='push'&&playing){kids[1-me].shove=performance.now()+300;if(Math.abs(m.x-P.x)<1.2&&(m.x-P.x)*m.dir>0){P.x=m.x;P.vx=0}}})};

// ---------- inside: deep shadow and firelight, with a lower, closer camera ----------
const render=gl.render.bind(gl);gl.render=(s,c)=>{
  if(s===scene&&mine()&&R){const out=Math.min(1,Math.max(0,Math.min(1,(camX-110)/6,(154-camX)/6),(camX-219)/7)),k=(1-fade)*(1-out);   // bright on the desert run
    sun.intensity*=1-.92*k;hemi.intensity*=1-.68*k;
    if(k>.01){c.position.y-=1.7*k;c.position.z*=1-.1*k}
    // look down a little while both shoulder the stone, so both are seen side by side
    const face=S.bx-GAP,near=[P,F].map(p=>!S.done&&p.y<.2&&p.x>face-.9&&p.x<face+.5);
    R.peek+=((near[0]&&near[1]?1:0)-R.peek)*.08;c.position.y+=1.8*R.peek;c.position.x-=1.8*R.peek;c.lookAt(camX,camY+1+.7*k-.4*R.peek,0);
    [0,1].forEach(i=>{R.side[i]+=((near[i===me?0:1]?1:0)-R.side[i])*.15;kids[i].position.z+=((i?.62:-.62)-kids[i].position.z)*R.side[i]});
    // a friend's position is guessed ahead over the network: never draw anyone inside the stone
    if(!S.done)kids.forEach(k=>{const q=k.position;if(q.y<2.2&&q.x<R.bx)q.x=Math.min(q.x,R.bx-GAP)});
    // climbing: hand over hand on the rungs, knees stepping up
    [0,1].forEach(i=>{const p=i===me?P:F,pull=i===me&&climb;
      if(!pull&&!(S.rope&&p.y>.06&&p.y<H-.03&&p.x>FOOT-.35&&p.x<LEDGE[0]+.05))return;
      const k=kids[i],w=Math.sin(p.y*7.5);k.rotation.y=1.55;k.position.z=.35;if(p.x<FOOT+.1)k.position.x=p.x+.22;   // lean in so the hands reach the rungs
     
      k.body.rotation.set(.08,0,0);k.body.position.set(0,0,-.06);
      k.limbs.forEach((g,n)=>{const d=n%2?-1:1;
        if(n<2){g.rotation.set(-.65-d*w*.45,0,0);g.joint.rotation.x=1.15+d*w*.6;g.foot.rotation.x=-.2}
        else{g.rotation.set(-2.15+d*w*.45,0,-d*.06);g.joint.rotation.x=-.5-d*w*.3;g.fingers.rotation.x=-1.6}})});
    // the torch sits in the holder's right hand
    if(S.holder>=0){const hand=kids[S.holder].limbs[2].fingers;hand.updateWorldMatrix(true,false);hand.getWorldPosition(R.torch.position);R.torch.position.y+=.2;
      R.torch.rotation.z=-byKid()[S.holder].face*.15;R.glow.position.set(R.torch.position.x,R.torch.position.y+.55,R.torch.position.z+.35)}}
  if(s===scene&&!(level===3&&P.x>241))window.TwinTrekClose?.(c);   // camel close-up: desert only, never at sea or on snow
  render(s,c)};
})();

// Map 4, Task 2: The Broken Temple Bridge. Broken spans, two swinging ropes, moving and falling stones.
// Ropes and falls are worked out on each phone for its own player; positions are already shared.
(()=>{
const art2=(...a)=>window.TwinTrekStone.art2(...a),L=LEVELS[3],[A,Z]=window.TwinTrekChasm,DOOR=246,RUN=114,START=154,ROPE=[178,182],AY=6,LEN=4.2,HAND=1.35;
const mine=()=>level===3;
// ---------- course ----------
const stone=(a,b,o)=>Object.assign({a,b,top:0,t:'s'},o),fall=(a,b)=>({a,b,top:0,t:'c'});
// small pads with jumps that need care; wider ones only where a checkpoint is
const sm=(a,o)=>stone(a,a+.8,Object.assign({small:true},o));
const span=[stone(157.8,159.2,{small:true}),sm(160.9),Object.assign(fall(163.4,164.2),{small:true}),sm(165.9,{vy:.25,ph:2}),sm(168.4),stone(170.9,175),
  stone(185,187.5),                                                             // far side of the ropes
  stone(188.8,194.6,{beam:true}),                                               // balance beam, tips with your weight
  Object.assign(fall(196,196.8),{small:true}),sm(198.5,{vy:.5,ph:1}),sm(200.9,{amp:.3,ph:2}),stone(203.4,205.6),
  ...[[207.1,.5],[209.6,1],[212.1,1.5],[214.6,1],[217.5,.5]].map(([a,top],i)=>sm(a,{top,vy:.2,ph:i*2}))];
let small=[];
// jwalamukhi: lava vents in the gaps. They glow first, then erupt
const VENTS=[[160.05,0],[170.05,1.4],[202.55,.7],[216.45,2.1]];
let vents=[],lava=null,fxLava=()=>{},beam=null,pits=[];
// flat temple floor from Task 1 to the gate: a long run, then the broken bridge
const flat=(a,b)=>({a,b,top:0,t:'g'}),END=276;
L.p.splice(0,L.p.length,...L.p.filter(q=>q.a<112).map(q=>Object.assign(q,{b:Math.min(q.b,112)})),flat(112,A),...span,flat(Z,END),
  ...L.p.filter(q=>q.b>END).map(q=>Object.assign(q,{a:Math.max(q.a,END)})));
L.checks=L.checks.filter(c=>c.x<112).slice(0,1).concat([RUN,START,204.7].map(x=>({x,y:0})));
const FIRST=L.checks.findIndex(c=>c.x===START);
// the run: the temple wakes up. Spikes, flame jets, a swinging log, falling rocks
const trap=(t,x,o)=>Object.assign({t,x,y:0},o);
L.hz=L.hz.filter(h=>h.x<112).concat([trap('spikes',120,{w:1.1}),trap('fire',130,{ph:0}),trap('fire',133.5,{ph:1.1}),
  trap('log',139,{ph:0}),trap('spikes',144.5,{w:1.3})]);
L.door=DOOR;L.noDoor=true;L.reach=-1;   // the map ends over the last wall, not at a door

let fx=[],swing=null,from=-1,fly=0,skip=-1,ropes=[],lamps=[],flames=[],who=0;
// the rope moves only as hard as you work it: the release speed is the speed of your swing
const let_go=()=>{const s=swing,v=s.w*LEN;swing=null;skip=from=s.i;fly=Math.max(-4,Math.min(4.2,v*Math.cos(s.a)));
  P.vy=Math.max(2.5,Math.min(6,v*Math.sin(s.a)+4));P.buf=P.coy=0;sfx('box')};
const hold=i=>{const r=ropes[i];swing={i,a:r.a,w:(P.vx||fly||0)/LEN*.35};fly=0;from=-1;sfx('box')};   // a slow start on every rope
function grab(){for(let i=0;i<ROPE.length;i++){const r=ropes[i];if(i===skip&&!P.on)continue;
  // flying off one rope, the next is always within reach, so nobody sails straight past it to the floor
  if(from>=0&&i===from+1&&fly>0&&P.x>r.x-.8&&P.y>-.8&&P.y<3.6)return hold(i);
  if(Math.hypot(P.x-r.x,P.y+HAND-r.y)<1.35)return hold(i)}}

function make(){
  const g=new THREE.Group();world.add(g);ropes=[];small=[];flames=[];fx=[];
  const{masonry,fire,sign}=window.TwinTrekStone,MATS2={},rnd=i=>{const v=Math.sin(i*91.7)*43758.5;return v-Math.floor(v)};
  // one material per colour and tiling, with the stone joints raised by the bump map
  const M=(c,rx=1,ry=1)=>MATS2[c+rx+ry]||(MATS2[c+rx+ry]=(()=>{const t=masonry.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);
    return new THREE.MeshPhongMaterial({color:c,map:t,bumpMap:t,bumpScale:.12,shininess:8,specular:'#24180c'})})());
  const add=(geo,m,x,y,z,par=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.receiveShadow=o.castShadow=true;par.add(o);return o};
  const B=(w,h,d,c,x,y,z,par,s=3)=>add(new THREE.BoxGeometry(w,h,d),M(c,Math.max(w,d)/s,h/s),x,y,z,par);
  const lathe=(pts,c,x,y,z,par)=>add(new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(...q)),18),M(c,3,1),x,y,z,par);
  const rock=(r,c,x,y,z,par,sy=1)=>{const o=add(new THREE.DodecahedronGeometry(r),M(c,.5,.5),x,y,z,par);o.rotation.set(x*3,x*5+z,y);o.scale.y=sy;return o};
  const plane=(w,h,x,y,z,stops,blend)=>{const t=art2(4,128,q=>{const l=q.createLinearGradient(0,0,0,128);stops.forEach(s=>l.addColorStop(...s));q.fillStyle=l;q.fillRect(0,0,4,128)}).t;
    const o=add(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false,blending:blend||THREE.NormalBlending}),x,y,z);o.castShadow=false;return o};
  // far wall with shade falling from the ceiling and rising from the pit
  B(74,40,.5,'#4e4038',187.6,-6,-7.3,g,5.1);
  plane(74,9,187.6,8,-7,[[0,'rgba(0,0,0,.95)'],[1,'rgba(0,0,0,0)']]);plane(74,16,187.6,-9,-7,[[0,'rgba(0,0,0,0)'],[.7,'rgba(0,0,0,.95)']]);
  // painted frieze of the four signs
  const frieze=art2(512,64,q=>{q.fillStyle='#7a5a34';q.fillRect(0,0,512,64);q.fillStyle='#caa56a';q.fillRect(0,7,512,50);q.strokeStyle='#34200e';for(let i=0;i<8;i++){sign(q,i%4,32+i*64,32,17)}});
  // bays of 9: pillar with torch, then a guardian in a niche. Nothing shares a spot
  for(let x=154,n=0;x<=214;x+=9,n++){
    B(2.1,.5,2,'#a98a62',x,.25,-5.9);
    lathe([[.85,0],[.9,.25],[.68,.45],[.62,2.6],[.56,4.6],[.62,4.8],[.56,4.95],[.66,5.2],[1.05,5.75],[1,5.9]],'#c2a072',x,.4,-5.9);
    for(const h of[1.1,1.35,4.5])add(new THREE.TorusGeometry(.64,.055,6,18),M('#c8952f'),x,h,-5.9).rotation.x=1.5708;
    B(2.3,.35,2,'#a98a62',x,6.45,-5.9);B(1.1,22,1.1,'#5c4730',x,-11,-5.9);
    B(.16,.55,.5,'#3a2c20',x,2.5,-5.18);lathe([[.05,0],[.09,.3],[.2,.42],[.22,.5]],'#4a3626',x,2.5,-4.92);
    flames.push(fire(g,x,3.05,-4.9,.85));
    const c=x+4.5;if(c>219)break;
    const fr=add(new THREE.PlaneGeometry(6,.75),new THREE.MeshPhongMaterial({map:frieze.t}),c,5.6,-7);fr.castShadow=false;
    B(2.6,3.9,.2,'#3e2e20',c,2.2,-7);for(const d of[-1.5,1.5])B(.35,4.3,.5,'#b4935f',c+d,2.3,-6.85);B(3.6,.4,.6,'#c4a270',c,4.6,-6.8);
    B(2.6,.6,1.1,'#9c7c54',c,.3,-6.4);B(1.3,.8,.8,'#b89668',c,1,-6.6);
    for(const d of[-.3,.3]){B(.4,.9,.4,'#c6a676',c+d,1.05,-5.95);B(.42,.35,.95,'#c6a676',c+d,1.45,-6.35);B(.25,1,.3,'#b89668',c+d*2.4,2.1,-6.55)}
    B(.95,1.3,.6,'#c6a676',c,2.05,-6.65);B(1,.18,.65,'#c8952f',c,2.65,-6.62);
    add(new THREE.SphereGeometry(.3,14,10),M('#c6a676'),c,3.05,-6.55);B(.95,.3,.5,'#c8952f',c,3.33,-6.65);for(const d of[-.36,.36])B(.22,.75,.35,'#2f6a86',c+d,2.95,-6.6)}
  // run floor behind the path, with a raised kerb
  // the desert run: rock towers and fallen columns far behind, then the temple's broken corner
  for(let i=0;i<9;i++){const x=117+i*3.9,z=-10-rnd(i+2)*5,h=2+(rnd(i)*4|0);for(let k=0;k<h;k++)rock(1.5-k*.17+rnd(i*9+k)*.4,k%2?'#b9693c':'#a2532f',x+rnd(k+i)*.4,k*1.25+.4,z,g,.85)}
  for(const[x,h]of[[124,3.2],[136,1.6],[146,4]]){B(1.3,.4,1.3,'#c4a270',x,.2,-5);lathe([[.5,0],[.44,h*.5],[.48,h],[0,h+.15]],'#cfae7c',x,.4,-5);rock(.4,'#b99768',x+1.1,.3,-4.4,g,.7)}
  for(let i=0;i<34;i++)rock(.45+rnd(i+500)*.55,i%2?'#7c5b3a':'#96734c',151+rnd(i+501)*1.6-.8,i*.42,-6.6+rnd(i+502),g,.9);
  // the broken spans: separate paving stones on a jagged mass of rock
  for(const q of plats){if(q.a<A||q.a>=Z||q.t==='l')continue;const w=q.b-q.a,x=(q.a+q.b)/2,old=q.t==='c',move=q.amp||q.vy,y=q.base,m=q.m;g.add(m);
    if(q.small){m.clear();const b=new THREE.Group();b.position.set(x,y,0);m.add(b);small.push({q,b,c:x,k:0,age:0,had:[false,false]});
      B(w,.22,1.25,old?'#6e5848':'#948578',0,-.11,0,b,1.6);B(w-.1,.14,1.05,old?'#32261c':'#51453c',0,-.29,0,b);
      for(const d of[-1,1])B(.07,.25,1.29,'#c8952f',d*(w/2-.035),-.12,0,b);
      rock(.3,'#51453c',0,-.58,0,b,1.4);continue}
    if(q.beam){m.clear();const b=new THREE.Group();b.position.set(x,0,0);m.add(b);beam={q,b,c:x,th:0};
      B(w,.3,.9,'#807266',0,-.16,0,b,1.6);for(let i=-2;i<3;i++)B(.12,.34,.94,'#c8952f',i*1.2,-.16,0,b);
      rock(.55,'#51453c',x,-.95,0,m,1.3);B(.5,4,.5,'#3e332c',x,-3.2,0,m);continue}
    const n=Math.max(2,Math.round(w/.9));
    if(q.float)rock(w*.42,'#7c5f40',x,y-.62,0,m,.75);
    for(let i=0;i<n;i++)for(let j=0;j<3;j++){const k=q.a*13+i*7+j;B(w/n-.05,.24,.72,old?(k%2?'#6e5848':'#5e4a3c'):(k|0)%2?'#948578':'#807266',q.a+w/n*(i+.5),y-.12-rnd(k)*.025,(j-1)*.75,m,1.6)}
    B(w-.04,.2,2.3,old?'#32261c':'#51453c',x,y-.34,0,m);
    if(q.float){}else if(move){for(const d of[-1,1]){B(.12,.34,2.36,'#c8952f',x+d*(w/2-.06),y-.24,0,m);
        for(const z of[-1,1])for(let k=0;k<26;k++){const l=add(new THREE.TorusGeometry(.085,.022,5,8),M('#8a6a38'),x+d*(w/2-.1),y+.1+k*.22,z*1.08,m);l.rotation.y=k%2*1.5708;l.scale.y=1.45;l.castShadow=false}}}
    else if(!q.float)for(let i=0,c=old?3:7;i<c;i++){const k=rnd(q.a*5+i);rock((old?.22:.42)+k*.25,i%2?'#80633f':'#6c5236',q.a+.35+rnd(i+q.b)*(w-.7),y-.65-(old?0:i*.33),(rnd(i*3+q.a)-.5)*(old?1.6:1.1),m,1.5)}}
  // broken lips where the floor gave way, and rubble deep below
  for(const[e,d]of[[A,1],[Z,-1]])for(let i=0;i<14;i++)rock(.25+rnd(i+e)*.3,'#7a5e3e',e-d*.25+d*rnd(i*7)*.3,-.55-(i%5)*.6,-2+(i*1.37)%4,g,1.3);
  for(let i=0;i<70;i++)rock(.3+rnd(i)*.7,'#4a3826',A+rnd(i+200)*(Z-A),-8-rnd(i+300)*3,-5+rnd(i+400)*6,g,.7);
  // dust haze in the pit and daylight falling through cracks
  for(const[y,z,a]of[[-5.5,-3,.35],[-7,1,.5]])plane(Z-A,4,(A+Z)/2,y,z,[[0,'rgba(200,150,90,0)'],[.5,`rgba(200,150,90,${a*.6})`],[1,'rgba(200,150,90,0)']]);
  for(const x of[171,194]){const r=plane(2.2,12,x,3.5,-4.4,[[0,'rgba(255,225,160,.34)'],[1,'rgba(255,200,120,0)']],THREE.AdditiveBlending);r.rotation.z=.3}
  // ropes hang from a carved beam, on chains from the roof
  B(9,.45,1,'#6b4a2a',180,AY+.25,-.4);for(const d of[-4.2,4.2]){B(.3,.55,1.1,'#c8952f',180+d,AY+.25,-.4);for(let k=0;k<20;k++){const l=add(new THREE.TorusGeometry(.11,.03,5,8),M('#8a6a38'),180+d,AY+.6+k*.3,-.4);l.rotation.y=k%2*1.5708;l.scale.y=1.45}}
  for(const x of ROPE){const r=new THREE.Group();r.position.set(x,AY,0);g.add(r);
    for(const s of[0,1]){const pts=[];for(let i=0;i<=120;i++){const a=i*.55+s*3.1416;pts.push(new THREE.Vector3(Math.cos(a)*.04,-LEN*i/120,Math.sin(a)*.04))}
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),160,.045,6),M(s?'#d8b878':'#b8945a'),0,0,0,r)}
    add(new THREE.SphereGeometry(.18,12,10),M('#8a5a30'),0,-LEN,0,r);ropes.push({g:r,ax:x,a:0,x,y:AY-LEN})}
  // inside the pyramid: stepped stone vault overhead, narrowing like the real passages
  for(let x=158.5;x<=221;x+=9)for(let k=0;k<4;k++)for(const d of[-1,1])B(1.5,.55,1.6,k%2?'#4a3d35':'#5a4b41',x+d*(4-k*1.15),6.2+k*.55,-5.4,g,1.5);
  B(66,3,1.8,'#2e2621',190,9.8,-5.4,g,3);
  // jwalamukhi: molten rock that flows under a cracking black crust
  const NOISE='float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.57+n(p*2.1)*.29+n(p*4.3)*.14;}';
  const HEAT='vec3 heat(float k){vec3 c=mix(vec3(.07,.02,.01),vec3(.55,.05,0.),smoothstep(0.,.35,k));c=mix(c,vec3(1.,.34,0.),smoothstep(.35,.68,k));return mix(c,vec3(1.,.86,.35),smoothstep(.68,1.,k));}';
  lava={value:0};
  const molten=(vert,frag)=>new THREE.ShaderMaterial({uniforms:{t:lava},vertexShader:'uniform float t;varying vec3 w;varying vec2 u;'+NOISE+vert,fragmentShader:'uniform float t;varying vec3 w;varying vec2 u;'+NOISE+HEAT+frag});
  const pool=add(new THREE.PlaneGeometry(Z-A+2,13,150,30).rotateX(-Math.PI/2),molten(
    'void main(){vec3 p=position;vec4 q=modelMatrix*vec4(p,1.);p.y+=(fb(q.xz*.6+vec2(t*.25,0.))-.5)*.55;w=(modelMatrix*vec4(p,1.)).xyz;u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    'void main(){vec2 p=vec2(w.x*.85,w.z*.4);vec2 d=vec2(fb(p+t*.07),fb(p+5.2-t*.05))*1.6;float c=fb(p*1.3+d-vec2(t*.12,0.));float seam=1.-smoothstep(0.,.07,abs(c-.5));float hot=smoothstep(.56,.8,fb(p*.55+d*.5+t*.04));float k=max(seam*(.72+.2*sin(t*2.+w.x)),hot*(.6+.4*fb(p*4.-t*.5)));k=max(k,fb(p*5.)*.16);gl_FragColor=vec4(heat(k),1.);}'),(A+Z)/2,-4.35,-1);
  pool.castShadow=pool.receiveShadow=false;
  plane(Z-A,3,(A+Z)/2,-2.9,-4,[[0,'rgba(255,90,0,0)'],[1,'rgba(255,90,0,.42)']],THREE.AdditiveBlending);
  // the cones: broken black rock with glowing streams running down from the mouth
  const rockFlow=molten(
    'void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    'void main(){float a=u.x*18.;float s=fb(vec2(a+fb(vec2(a,u.y*5.))*1.5,u.y*1.2+t*.22));float river=smoothstep(.57,.72,s)*(.45+.55*u.y);float grain=fb(w.xy*7.+w.z*3.);vec3 c=vec3(.11,.075,.06)*(.45+grain*1.3);c=mix(c,heat(.45+river*.5),smoothstep(.04,.4,river));c+=heat(.6)*smoothstep(.85,1.,u.y)*.7;gl_FragColor=vec4(c,1.);}');
  const dot=(r,g2,b)=>{const c=art2(32,32,q=>{const k=q.createRadialGradient(16,16,0,16,16,16);k.addColorStop(0,`rgba(${r},${g2},${b},1)`);k.addColorStop(1,`rgba(${r},${g2},${b},0)`);q.fillStyle=k;q.fillRect(0,0,32,32)});return c.t};
  const cloud=(n,size,tex,add2)=>{const a=new Float32Array(n*3),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(a,3));
    const m=new THREE.Points(geo,new THREE.PointsMaterial({map:tex,size,transparent:true,depthWrite:false,blending:add2?THREE.AdditiveBlending:THREE.NormalBlending}));m.frustumCulled=false;g.add(m);return{m,a,n,geo}};
  const spark=dot(255,190,70),ash=dot(45,35,32);
  vents=VENTS.map(([x,ph])=>{const geo=new THREE.CylinderGeometry(.4,1.5,2.1,28,9,true),q=geo.attributes.position;
    for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i),Z2=q.getZ(i),a=Math.round(Math.atan2(Z2,X)*40),k=Y>1?1:.78+rnd(a*7+Math.round(Y*30)+x)*.44;q.setXYZ(i,X*k,Y+(Y>1?(rnd(a+x)-.5)*.24:0),Z2*k)}
    geo.computeVertexNormals();const cone=add(geo,rockFlow,x,-3.4,0);cone.castShadow=false;
    for(let i=0;i<10;i++){const a=i*.628;rock(.1+rnd(i+x)*.08,'#2c201a',x+Math.cos(a)*.43,-2.36,Math.sin(a)*.43)}
    for(let i=0;i<9;i++){const a=i*.698+x;rock(.2+rnd(i*3+x)*.25,'#33241c',x+Math.cos(a)*1.5,-4.25,Math.sin(a)*1.4)}
    const mouth=add(new THREE.CircleGeometry(.4,20),molten('void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}','void main(){gl_FragColor=vec4(heat(.55+.45*fb(u*5.+vec2(t,-t*1.3))),1.);}'),x,-2.4,0);
    mouth.rotation.x=-1.5708;mouth.castShadow=false;
    const jet=fire(g,x,-2.4,0,5);jet.visible=false;
    return{x,ph,mouth,jet,sparks:cloud(LOW?14:30,.2,spark,true),bombs:cloud(LOW?8:16,.34,spark,true),smoke:cloud(LOW?7:14,.95,ash,false)}});
  // bubbles that swell and burst on the lake
  const bubbles=Array.from({length:LOW?8:18},(_,i)=>add(new THREE.SphereGeometry(.3,12,8,0,6.29,0,1.571),new THREE.MeshBasicMaterial({color:'#ffa21a',transparent:true}),A+1+rnd(i+40)*(Z-A-2),-4.3,-3.5+rnd(i+41)*5));
  fxLava=t=>{bubbles.forEach((b,i)=>{const k=(t*(.35+rnd(i+42)*.4)+rnd(i+43))%1;b.scale.setScalar(.2+k*k*1.3);b.material.opacity=k>.9?(1-k)*10:1})};
  // the way out: no door. The temple wall has collapsed into a rock passage that opens toward the players
  const E=Z+5;
  // the broken wall stands across the path, turned so its mouth faces the players walking up to it
  const gate=new THREE.Group();gate.position.set(E+1.5,0,-.5);gate.rotation.y=-.95;g.add(gate);
  const mouth=[[2.5,0],[2.35,1.4],[2.6,2.5],[1.8,3.6],[.9,4.3],[-.2,4.1],[-1.3,4.5],[-2,3.5],[-2.5,2.3],[-2.3,1.1],[-2.55,0]];
  const inside=(x,y)=>{let c=false;for(let i=0,j=mouth.length-1;i<mouth.length;j=i++){const[a,b]=mouth[i],[d,e]=mouth[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
  // jagged stone: a many sided lump with every corner pushed in or out
  const stone=(r,c,x,y,z,sy=1)=>{const geo=new THREE.IcosahedronGeometry(r,1),v=geo.attributes.position;
    for(let i=0;i<v.count;i++){const k=.72+rnd(Math.round(v.getX(i)*31+v.getY(i)*57+v.getZ(i)*83)+x*7)*.55;v.setXYZ(i,v.getX(i)*k,v.getY(i)*k,v.getZ(i)*k)}
    geo.computeVertexNormals();const o=add(geo,M(c,1,1),x,y,z,gate);o.rotation.set(x*3,y*5,x+y);o.scale.y=sy;return o};
  // courses of cut blocks; the ones next to the breach have slipped, the top is torn away
  for(let row=0,n=0;row<18;row++){const y=.26+row*.52;for(let x=-8+(row%2)*.5;x<4;){const w=.8+rnd(++n)*.65,c=x+w/2;x+=w;
    if(inside(c,y)||inside(c-w*.35,y)||inside(c+w*.35,y)||y>7.6+Math.sin(c*1.7)*1.1+rnd(n+3)*.7)continue;
    const edge=inside(c-.9,y)||inside(c+.9,y)||inside(c,y-.7);
    const o=add(new THREE.BoxGeometry(w-.008,.522,.6+rnd(n+9)*.14),M(['#a8845a','#96734c','#b8946a','#8a6844'][n%4],.55,.3),c,y,-.3+rnd(n+5)*.07+(edge?.08:0),gate);
    if(edge){o.rotation.z=(rnd(n+1)-.5)*.16;o.rotation.y=(rnd(n+2)-.5)*.2}}}
  mouth.forEach(([x,y],i)=>{const d=x<0?-1:1;for(let k=0;k<3;k++)stone(.17+rnd(i*3+k)*.2,k%2?'#b08a5e':'#7c5b3a',x+d*(.1+rnd(i+k*9)*.45),Math.max(.15,y+.1+(k-1)*.35),.12+rnd(i*7+k)*.2,.8)});
  // rubble spread on the floor, larger pieces near the wall
  for(let i=0;i<46;i++){const side=i%2?1:-1,x=side*(2.3+rnd(i+11)*1.7),r=.07+rnd(i+12)**2*.3;stone(r,i%3?'#a57e54':'#6f5236',x,r*.55,.25+rnd(i+13)*.9,.65)}
  // old timber shoring that somebody wedged under the cracked stones
  for(const[x,h,tilt]of[[-2.75,3,-.14],[2.75,2.6,.17]]){B(.24,h,.24,'#6e4a28',x,h/2,.42,gate,.6).rotation.z=tilt;for(const y of[.5,h-.4]){B(.34,.12,.34,'#3a342c',x-(y-h/2)*tilt,y,.42,gate)}}
  B(3.6,.28,.3,'#5e3e22',-.3,4.55,.36,gate,.8).rotation.z=-.07;
  // the fallen carved lintel and the head of a broken statue, half buried
  const lintel=new THREE.Group();lintel.position.set(-3.5,.3,.95);lintel.rotation.set(0,.25,.13);gate.add(lintel);B(2.1,.55,.5,'#bd9a6c',0,0,0,lintel);
  add(new THREE.PlaneGeometry(1.9,.42),new THREE.MeshPhongMaterial({map:frieze.t}),0,0,.26,lintel);
  const head=new THREE.Group();head.position.set(3.35,.32,.95);head.rotation.set(-.15,-.4,.35);gate.add(head);
  add(new THREE.SphereGeometry(.42,18,14),M('#c2a070'),0,0,0,head);B(.95,.26,.6,'#c8952f',0,.33,-.06,head);for(const d of[-.43,.43])B(.2,.72,.3,'#2f6a86',d,-.05,-.1,head);
  for(const d of[-.14,.14])B(.14,.06,.05,'#2a1a10',d,.07,.4,head);B(.09,.2,.1,'#b89060',0,-.06,.43,head);B(.22,.045,.05,'#6e4a30',0,-.21,.39,head);
  // drifted sand in the threshold
  for(const[x,z,w,h]of[[-1.9,0,1.3,.26],[1.9,.1,1.2,.05],[0,-.55,2.3,.03],[-2.8,.5,.9,.18]]){const d=add(new THREE.SphereGeometry(1,24,8,0,6.29,0,1.571),M('#dcae70',3,2),x,0,z,gate);d.scale.set(w,h,.6)}
  // vines with leaves and dry grass, as found where light and damp get in
  const leaf=new THREE.SphereGeometry(.09,7,5);
  for(let i=0;i<9;i++){const x=-1.9+i*.47,len=.5+rnd(i+90)*1.2,top=4.45-Math.abs(x)*.3,pts=[[x,top,.2],[x+.14,top-len*.5,.3],[x-.05,top-len,.2]];
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q=>new THREE.Vector3(...q))),14,.022,5),M('#4c3a20'),0,0,0,gate);
    for(let k=1;k<len*7;k++){const l=add(leaf,M(k%2?'#5d7a2e':'#7a9240'),x+Math.sin(k*2.2)*.11,top-k*.14,.28,gate);l.scale.set(1,.45,.25);l.rotation.z=k*1.9}}
  for(let i=0;i<60;i++){const x=(i%2?1:-1)*(1.7+rnd(i+31)*1.4),b=add(new THREE.ConeGeometry(.02,.25+rnd(i+32)*.35,4),M('#b89a4a'),x,.16,.45+rnd(i+33)*.45,gate);b.rotation.z=(rnd(i+34)-.5)*.9}
  // sand trickling from the broken stones and dust turning in the daylight
  const grains=(n,size,op,place)=>{const a=new Float32Array(n*3),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(a,3));
    const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:'#ffe0a8',size,transparent:true,opacity:op,depthWrite:false}));pts.frustumCulled=false;gate.add(pts);
    fx.push(t=>{for(let i=0;i<n;i++)a.set(place(i,t),i*3);geo.attributes.position.needsUpdate=true})};
  for(const[x,y]of[[-1.7,4],[1.5,3.7]])grains(60,.05,.9,(i,t)=>{const k=(t*.7+i/60)%1;return[x+(rnd(i)-.5)*.09*(1+k*3),y*(1-k*k),.35]});
  grains(110,.045,.6,(i,t)=>[-2.8+rnd(i)*5.6+Math.sin(t*.4+i)*.3,(rnd(i+60)*4.6+t*.08*(1+i%3))%4.6,.1+rnd(i+120)*1.2]);
  // daylight spilling out of the passage toward the players
  for(const[x,y,w,a]of[[-.6,2.5,2,.24],[.2,2,1.2,.18]]){const r=plane(w,7,E+x-1.4,y,-.6,[[0,`rgba(255,235,185,${a})`],[1,'rgba(255,210,140,0)']],THREE.AdditiveBlending);r.rotation.z=-1.1}
  const day=new THREE.PointLight('#ffe2ae',1.7,13,2);day.position.set(E-.5,3,.5);g.add(day);
  add(new THREE.BoxGeometry(8,.1,30),M('#c59a66',2,8),Z+4,.02,9.4);   // sandy stone floor at the way out
  // the last big wall across the desert, turned to face the players
  const last=new THREE.Group();last.position.set(WX,0,-.35);last.rotation.y=-.95;g.add(last);
  for(let row=0,n=0;row<9;row++)for(let x=-6+(row%2)*.6;x<6;x+=1.2)add(new THREE.BoxGeometry(1.19,.52,.6),M(['#c8a270','#b38d60','#d2ae7c'][n++%3],.6,.3),x,.26+row*.52,-.05,last);
  B(12.6,.3,.9,'#a8845a',0,4.8,-.05,last);for(const x of[-6.3,6.3]){B(1.1,5.6,1.1,'#b38d60',x,2.8,-.05,last);B(1.4,.4,1.4,'#e0bd86',x,5.8,-.05,last)}
  plane(E-150,1.6,(E+150)/2,.85,-6.95,[[0,'rgba(0,0,0,0)'],[1,'rgba(10,5,0,.65)']]);
  B(8,14,24,'#4a3826',Z+4,-7.08,6,g,6);   // solid rock under the way out, no sky in the pit
  // outside: pyramids, dunes, palms and water, where the map ends
  const flatM=c=>new THREE.MeshLambertMaterial({color:c});
  for(const[x,z,h]of[[E+22,-34,17],[E+38,-46,23],[E+8,-52,14]]){add(new THREE.ConeGeometry(h*.85,h,4),flatM('#d8a868'),x,h/2-.3,z).rotation.y=.6;add(new THREE.ConeGeometry(h*.09,h*.1,4),flatM('#f4cf72'),x,h*.955-.3,z).rotation.y=.6}
  for(let i=0;i<14;i++){const d=add(new THREE.SphereGeometry(1,24,8,0,6.29,0,1.571),flatM(i%2?'#e3b371':'#d09a5c'),E+4+i*3.6,-.2,-9-rnd(i)*12);d.scale.set(3+rnd(i+1)*4,.7+rnd(i+2)*1.6,2.5)}
  add(new THREE.CircleGeometry(3.6,32),new THREE.MeshPhongMaterial({color:'#2f97a4',shininess:90,specular:'#cfefff'}),E+17,.04,-6).rotation.x=-1.5708;
  for(const[x,z,h]of[[E+13,-6,4.2],[E+15,-8.5,3.3],[E+21,-7,4.8],[E+27,-4.5,3.8]]){lathe([[.24,0],[.17,h*.5],[.13,h]],'#8a623a',x,0,z);
    for(let i=0;i<8;i++){const a=i*.785,l=add(new THREE.SphereGeometry(1,10,6),flatM(i%2?'#4f7f28':'#6a9a34'),x+Math.cos(a)*.9,h-.15,z+Math.sin(a)*.9);l.scale.set(1.15,.06,.26);l.rotation.set(0,-a,-.38)}}
  lamps=(LOW?[0,1]:[0,1,2]).map(()=>{const l=new THREE.PointLight('#ff9a3a',0,15,2);g.add(l);return l});
  // real fire pits for the flame traps: rough stones, charred logs, glowing coals
  pits=hazards.filter(h=>h.t==='fire').map(h=>{h.flame.clear();const jet=fire(h.flame,0,.1,0,2.6);
    h.smoke.forEach(o=>o.material.opacity=0);h.smoke.forEach(o=>o.scale.setScalar(.001));
    for(let i=0;i<11;i++){const a=i*.571;rock(.2+rnd(i+h.x)*.09,i%2?'#5a5048':'#3e3833',h.x+Math.cos(a)*.72,.16,Math.sin(a)*.72)}
    for(let i=0;i<4;i++){const l=add(new THREE.CylinderGeometry(.09,.11,1.1,7),M('#2e1a10'),h.x,.3+i*.03,0);l.rotation.set(0,i*.79,1.45)}
    const coal=new THREE.MeshBasicMaterial({color:'#ff5a10'});
    for(let i=0;i<14;i++)add(new THREE.DodecahedronGeometry(.07+rnd(i+90)*.05),coal,h.x+(rnd(i+h.x)-.5)*.75,.34,(rnd(i*3+h.x)-.5)*.75);
    return{h,jet,coal}});
  coins=coins.filter(c=>c.position.x<112||c.position.x>DOOR||(world.remove(c),false));
  TwinTrekCharacter.weld(g)}   // few draw calls, for phones

function ropeStep(dt,t){ropes.forEach((r,i)=>{
  const s=swing&&swing.i===i,f=!gone&&!solo&&F.y<3.5&&!plats.some(q=>q.a>=A&&F.x>q.a+q.off&&F.x<q.b+q.off&&Math.abs(F.y-q.top)<.15)&&Math.hypot(F.x-r.x,F.y+HAND-r.y)<1.4;
  r.a=s?swing.a:f?Math.atan2(F.x-r.ax,AY-F.y-HAND):r.a+(Math.sin(t*1.5+i*2)*.42-r.a)*Math.min(1,dt*2);
  r.x=r.ax+Math.sin(r.a)*LEN;r.y=AY-Math.cos(r.a)*LEN;r.g.rotation.z=r.a})}

let blobs=[];
// ---------- the ladder, the bag and the way over the last wall ----------
const WX=251,TOP=4.6,SPOT=136;
let bag={by:-1,placed:false},up=-1,item,lean;   // by: which player picked up the ladder
function ladder(h){const l=new THREE.Group(),m=new THREE.MeshPhongMaterial({color:'#9a6a34',map:TEX.wood||null});
  const part=(w,ht,d,x,y)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,ht,d),m);o.position.set(x,y,0);o.castShadow=true;l.add(o)};
  for(const x of[-.3,.3])part(.09,h,.09,x,h/2);for(let y=.3;y<h;y+=.38)part(.6,.07,.07,0,y);return l}
function props(){item=new THREE.Group();item.position.set(SPOT,0,-.85);
  for(let i=0;i<4;i++){const f=ladder(1.1);f.rotation.z=Math.PI/2;f.position.set(.55,.12+i*.11,(i%2)*.06);f.scale.x=.55;item.add(f)}
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.62,.035,8,32,5.2),new THREE.MeshBasicMaterial({color:'#ffd45a'}));ring.position.set(0,1.3,.12);item.add(ring);world.add(item);
  lean=ladder(TOP);lean.scale.set(1.7,1,1.7);lean.position.set(WX-.77,0,.2);lean.rotation.set(0,-.95,0);lean.rotateX(-.09);lean.visible=false;world.add(lean)}
const tell=text=>{const d=document.createElement('div');d.textContent=text;d.style.cssText='position:fixed;top:24%;left:0;right:0;z-index:99;text-align:center;font:700 20px system-ui;color:#fff;text-shadow:0 2px 8px #000;pointer-events:none';document.body.append(d);setTimeout(()=>d.remove(),2200)};
const share=()=>{send({t:'bag',level,bag});show();sfx('button')};
// only the player who picked something up sees it in the bag
Bag.add(()=>mine()&&bag.by===me&&!bag.placed?['🪜 Ladder']:[]);
Bag.note(()=>mine()&&P.x>112?'🏺 Task 1 passed':'');
const show=()=>Bag.show();
const oldLink=connect;connect=function(...a){oldLink(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.t==='back'&&mine()&&bag.by>=0)send({t:'bag',level,bag});if(m.t==='bag'&&m.level===level&&mine()){bag={by:bag.by<0||m.bag.by===0?m.bag.by:bag.by,placed:bag.placed||m.bag.placed};show()}})};

const oldBuild=build;build=function(n){swing=null;fly=0;skip=-1;oldBuild(n);if(!mine())return;make();bag={by:-1,placed:false};up=-1;props();who=me;
  gl.shadowMap.type=THREE.PCFSoftShadowMap;sun.shadow.radius=4;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});
  const soft=art2(64,64,q=>{const r=q.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(0,0,0,.6)');r.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=r;q.fillRect(0,0,64,64)}).t;
  blobs=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.8),new THREE.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false}));m.rotation.x=-1.5708;world.add(m);return m})};
const oldAct=act;act=function(){if(mine()&&playing&&freeze<=0){
    if(bag.by<0&&Math.abs(P.x-SPOT)<1.3&&P.y<1){if(Bag.full())return tell('Your bag is full');bag.by=me;share();tell('🪜 Ladder added to your bag');return}
    if(P.x>WX-2.4){if(!bag.placed){if(bag.by!==me)return tell(bag.by<0?'You need the ladder to get over':'Your friend has the ladder');bag.placed=true;share();return}return}}
  if(!mine()||P.x<START-1)return oldAct();if(!playing||freeze>0)return;swing?let_go():grab()};

const oldStep=step;step=function(dt,t){if(!mine())return oldStep(dt,t);
  if(who!==me){who=me;swing=null;fly=0}
  if(playing&&freeze<=0){ropeStep(dt,t);if(swing&&P.buf>0)let_go()}
  if(playing&&freeze<=0&&!swing&&!P.on&&P.x>START)grab();
  // beam: it tips toward the heavier side, so two players can balance each other
  let slide=0;
  if(beam){const{q,c}=beam,on=(gone||solo?[P]:[P,F]).concat(solo?[F]:[]).filter(p=>p.x>q.a-.2&&p.x<q.b+.2&&Math.abs(p.y+(p.x-c)*beam.th)<.45);
    const want=Math.max(-.26,Math.min(.26,on.reduce((n,p)=>n+p.x-c,0)*.09))+Math.sin(t*2.3)*.025;beam.th+=(want-beam.th)*Math.min(1,dt*1.8);beam.b.rotation.z=-beam.th;
    q.top=-(Math.max(q.a,Math.min(q.b,P.x))-c)*beam.th;q.dy=P.on===q?q.top-P.y:0;if(P.on===q)slide=beam.th*7*dt}
  // small pads rock when somebody lands: land near the middle, or steer back before you slide off
  for(const p of small){const{q}=p,c=p.c+q.off;
    [P,F].forEach((o,i)=>{const on=o.x>q.a+q.off-.25&&o.x<q.b+q.off+.25&&Math.abs(o.y-q.top)<.12;if(on&&!p.had[i]){p.k=1;p.age=0}p.had[i]=on});
    p.age+=dt;p.k*=Math.exp(-dt*1.5);const a=p.k*.24*Math.sin(p.age*10),dip=-p.k*.13*Math.abs(Math.sin(p.age*10));
    p.b.rotation.z=-a;p.b.position.y=q.base+dip;
    if(!q.vy){q.top=q.base+dip-(P.on===q?Math.max(-.6,Math.min(.6,P.x-c))*a:0);q.dy=P.on===q?q.top-P.y:0}
    if(P.on===q)slide+=((P.x-c)*p.k*2.4+a*p.k*5)*dt}
  if(playing&&freeze<=0)P.x+=slide;
  const px=P.x;oldStep(dt,t);
  if(lava){lava.value=t%1000;fxLava(t)}
  pits.forEach(p=>{p.jet.burn(t);const k=(t+p.h.ph)%3.3;p.coal.color.setHSL(.05,1,p.h.hot?.6:.28+(k>1?(k-1)*.3:0))});
  for(const v of vents){const k=(t+v.ph)%3.2,hot=k>2;v.jet.visible=hot;if(Math.abs(v.x-camX)<22){
      // sparks always spit; lava bombs fly only during the eruption; smoke drifts up after it
      const put2=(c,at)=>{for(let i=0;i<c.n;i++)c.a.set(at(i,(t*c.rate+i*.618)%1),i*3);c.geo.attributes.position.needsUpdate=true};
      v.sparks.rate=1.1;v.bombs.rate=1.25;v.smoke.rate=.3;const R2=i=>{const q=Math.sin(i*78.2+v.x)*43758.5;return q-Math.floor(q)};
      put2(v.sparks,(i,p)=>[v.x+(R2(i)-.5)*p*1.6,-2.35+p*(1+R2(i+5)*(hot?3:1.1))-p*p*.8,(R2(i+9)-.5)*p]);
      v.bombs.m.visible=hot;put2(v.bombs,(i,p)=>[v.x+(R2(i+20)-.5)*p*3.4,-2.4+p*(7+R2(i+30)*3)-p*p*9,(R2(i+40)-.5)*p*2]);
      put2(v.smoke,(i,p)=>[v.x+Math.sin(t+i)*.3*p+(R2(i+50)-.5)*p,-2+p*5.5,-.8-R2(i)*.5]);v.smoke.m.material.opacity=hot?.6:.3}
    v.mouth.scale.setScalar(k>1.3?1+Math.sin(t*30)*.12:.6);
    if(hot){v.jet.scale.set(.34,1.15*Math.min(1,(k-2)*5,(3.2-k)*5),1);v.jet.burn(t)}
    if(playing&&freeze<=0&&k>2.15&&k<3.05&&(solo?[P,F]:[P]).some(p=>Math.abs(p.x-v.x)<.4&&p.y<1.7)){die();return}}
  for(const h of hazards)if(h.t==='rocks'){h.shadow.visible=false;h.ball.visible=h.ball.visible&&h.by<h.y+8.95}   // no warning
  if(camX>DOOR-24)fx.forEach(f=>f(t));
  [P,F].forEach((p,i)=>{const b=blobs[i],q=plats.find(q=>p.x>q.a+q.off&&p.x<q.b+q.off&&q.top<=p.y+.2);b.visible=!!q&&p.y-q.top<3;if(b.visible){b.position.set(p.x,q.top+.13,0);b.scale.setScalar(Math.max(.35,1-(p.y-q.top)*.25))}});
  item.visible=bag.by<0;item.children[item.children.length-1].rotation.z=t*2;lean.visible=bag.placed;
  flames.forEach(f=>{f.visible=Math.abs(f.position.x-camX)<22;if(f.visible)f.burn(t)});
  const near=flames.slice().sort((a,b)=>Math.abs(a.position.x-camX)-Math.abs(b.position.x-camX));
  lamps.forEach((l,i)=>{l.position.set(near[i].position.x,3.3,-3.8);l.intensity=camX>150&&camX<226?1.5+Math.sin(t*13+i*2)*.15:0});
  if(!playing||freeze>0)return;
  const foot=WX-.75;
  if(up<0&&bag.placed&&keys.r&&window.TwinTrekUp()&&P.y<TOP-.3&&Math.abs(P.x-foot)<.7&&!window.TwinTrekAshore?.()){up=P.y;P.buf=0}
  if(up>=0){const d=keys.l?-1:keys.r&&window.TwinTrekUp()?1:0;up=Math.max(0,Math.min(TOP,up+d*1.9*dt));Object.assign(P,{x:foot,y:up,vx:0,vy:0,on:null,coy:0});if(up<TOP)P.buf=0;if(d<0&&up===0)up=-1;
    }
  else if(P.x>WX-.7&&!window.TwinTrekAshore?.()){P.x=WX-.7;P.vx=0}
  if(swing){const s=swing,dir=keys.r-keys.l;// press → as it goes forward and ← as it comes back to build the swing
    s.w+=(-22/LEN*Math.sin(s.a)+dir*1.15*Math.cos(s.a)-s.w*.22)*dt;s.a=Math.max(-1.15,Math.min(1.15,s.a+s.w*dt));
    P.x=ropes[s.i].ax+Math.sin(s.a)*LEN;P.y=AY-Math.cos(s.a)*LEN-HAND;P.vx=P.vy=0;P.on=null;P.coy=0}
  else if(P.on){fly=0;skip=from=-1}
  else if(fly){fly+=(keys.r-keys.l)*3*dt;P.x=px+fly*dt;P.vx=fly}};

// one player falls, both go back to the last checkpoint together (never back into Task 1)
const oldDie=die;die=function(){if(mine()&&(P.x>112||solo&&F.x>112))cpi=Math.max(cpi,FIRST-1);oldDie()};
window.TwinTrekClimbReset=()=>{up=-1};
const oldRestart=restart;restart=function(show){small.forEach(p=>{p.k=0;p.had=[false,false]});up=-1;from=-1;swing=null;fly=0;skip=-1;oldRestart(show)};

const oldNext=next;next=function(n){const done=mine();oldNext(n);if(!done)return;
  const d=document.createElement('div');d.textContent='🏛 TASK 2 COMPLETED';
  d.style.cssText='position:fixed;top:18%;left:0;right:0;z-index:99;text-align:center;font:800 clamp(24px,6vw,48px) system-ui;color:#ffd45a;text-shadow:0 3px 14px #000;pointer-events:none';
  document.body.append(d);d.animate([{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(1.1)',offset:.15},{opacity:1,transform:'scale(1)',offset:.85},{opacity:0}],4000).onfinish=()=>d.remove()};
})();

// ---------- the apple stall and the camels: buy an apple, hold it, feed a camel ----------
(()=>{
const SHOP=8,COST=5,mine=()=>LEVELS[level].theme==='desert';
let held=false,pal=null,apple=null,hearts=[],near=0,clock=0;
const tell=text=>{const d=document.createElement('div');d.textContent=text;d.style.cssText='position:fixed;top:24%;left:0;right:0;z-index:99;text-align:center;font:700 20px system-ui;color:#fff;text-shadow:0 2px 8px #000;pointer-events:none';document.body.append(d);setTimeout(()=>d.remove(),2200)};
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return new THREE.CanvasTexture(c)};
const heart=tex(64,64,g=>{g.fillStyle='#ff3d6e';g.beginPath();g.moveTo(32,56);g.bezierCurveTo(-8,30,8,0,32,18);g.bezierCurveTo(56,0,72,30,32,56);g.fill()});
const M=(c,glow)=>new THREE.MeshPhongMaterial({color:c,shininess:50,emissive:glow||'#000'});
function fruit(r){const g=new THREE.Group(),add=(geo,m,x,y)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,0);o.castShadow=true;g.add(o);return o};
  add(new THREE.SphereGeometry(r,14,10),M('#d81f26','#300'),0,0).scale.y=.92;add(new THREE.CylinderGeometry(r*.07,r*.07,r*.6,5),M('#5a3418'),0,r*1.05);
  add(new THREE.SphereGeometry(r*.35,8,6),M('#4f8a2a'),r*.3,r*1.1).scale.set(1,.3,.6);return g}
function stall(){const g=new THREE.Group();g.position.set(SHOP,window.TwinTrekDesert.groundAt(SHOP,-2.6),-2.6);world.add(g);
  const box=(w,h,d,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o)};
  for(const x of[-1.1,1.1]){box(.12,2.5,.12,'#6e4a28',x,1.25,-.45);box(.12,.9,.12,'#6e4a28',x,.45,.4)}
  box(2.4,.12,1,'#8a5f34',0,.92,0);box(2.3,.55,.08,'#7a5230',0,.6,.45);
  for(let i=0;i<8;i++)box(.3,.08,1.3,i%2?'#f4ead6':'#c8372f',-1.05+i*.3,2.5,-.15);
  for(let i=0;i<14;i++){const a=fruit(.13);a.position.set(-.85+(i%7)*.28+(i>6?.1:0),1.1+(i>6?.17:0),i>6?-.05:.15);g.add(a)}
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.5),new THREE.MeshBasicMaterial({map:tex(256,76,q=>{q.fillStyle='#5a3418';q.fillRect(0,0,256,76);q.fillStyle='#ffe9b0';q.font='700 38px sans-serif';q.textAlign='center';q.fillText('🍎 = 🪙 '+COST,128,52)})}));
  sign.position.set(0,2.05,.35);g.add(sign);
  const board=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.85),new THREE.MeshBasicMaterial({map:tex(512,168,q=>{q.fillStyle='#8a5f34';q.fillRect(0,0,512,168);q.strokeStyle='#ffe9b0';q.lineWidth=8;q.strokeRect(10,10,492,148);q.fillStyle='#fff3cf';q.textAlign='center';q.font='700 42px sans-serif';q.fillText('Take an apple 🍎',256,70,460);q.fillText('Feed the camel, it is hungry!',256,128,460)})}));
  board.position.set(0,3.15,-.1);g.add(board)}
const count=()=>S.apples||0;
Bag.add(()=>mine()&&count()?['🍎 Apple ×'+count()]:[]);
Bag.use(item=>{if(!mine()||!item.startsWith('🍎'))return;held=!held;tell(held?'🍎 Apple in your hand. Go to a camel':'Apple put back');return true});
function buy(){if(!count()&&Bag.full())return tell('Your bag is full');
  if(S.coins<COST)return tell('You need '+(COST-S.coins)+' more coins');
  S.coins-=COST;S.add-=COST;S.apples=count()+1;sfx('coin');save();hud();Bag.show();tell('🍎 Apple added to your bag')}
const oldAct=act;act=function(){if(mine()&&playing&&freeze<=0){
    if(pal&&pal.mode==='love'){pal.mode='eat';pal.t=0;S.apples=Math.max(0,count()-1);save();Bag.show();sfx('button');return}
    if(Math.abs(P.x-SHOP)<1.7&&P.y<1)return buy()}
  oldAct()};
const oldBuild=build;build=function(n){held=false;pal=null;near=0;window.TwinTrekCalm=false;oldBuild(n);if(!mine())return;stall();
  apple=fruit(.14);apple.visible=false;world.add(apple);
  hearts=Array.from({length:8},()=>{const h=new THREE.Sprite(new THREE.SpriteMaterial({map:heart,transparent:true,depthWrite:false}));h.visible=false;world.add(h);return h})};
// right arm held out with the apple on the palm; when eaten it travels to the camel's mouth
window.TwinTrekHold=(i,apple,holding,q)=>{apple.visible=holding||!!q&&q.mode==='eat';if(!apple.visible)return;
  const arm=kids[i].limbs[2];arm.rotation.set(-1.15,0,0);arm.joint.rotation.x=-.45;arm.updateWorldMatrix(true,true);
  arm.fingers.getWorldPosition(apple.position);apple.position.y+=.13;apple.scale.setScalar(1);
  if(q&&q.mode==='eat'){const k=Math.min(1,q.t/.7);apple.position.lerp({x:q.x-q.side*1.85*q.scale,y:q.y+.8*q.scale,z:q.z},k);apple.scale.setScalar(Math.max(.05,1-Math.max(0,q.t-.8)/1.1));apple.visible=q.t<1.9}};
const draw=gl.render.bind(gl);gl.render=(s,c)=>{if(s===scene&&mine()&&apple){const q=pal&&{mode:pal.mode,t:pal.t,side:pal.side,scale:pal.a.scale,x:pal.a.root.position.x,y:pal.a.root.position.y,z:pal.a.root.position.z};
    window.TwinTrekHold(me,apple,held,q)}draw(s,c)};
window.TwinTrekFeed={get pal(){return pal},get held(){return held},get apple(){return apple}};
// pose the camel: walking, standing, or head down to eat
function animate(dt,walking,dip){const a=pal.a;clock+=dt;
  a.pose(walking?{x0:0,x1:1e4,speed:1.6,rest:1,phase:0}:{x0:0,x1:0,speed:1,rest:4,phase:((1+Math.min(.5,dip)*4-clock)%10+10)%10,graze:dip>0},clock)}
function walk(dt,x,z){const r=pal.a.root,dx=x-r.position.x,dz=z-r.position.z,d=Math.hypot(dx,dz),v=Math.min(d,3*dt);
  if(d<.05)return true;r.position.x+=dx/d*v;r.position.z+=dz/d*v;r.position.y=window.TwinTrekDesert.groundAt(r.position.x,r.position.z);r.rotation.y=Math.atan2(-dz,dx);return false}
function camel(dt){
  // every apple calls a camel, fed before or not; a far one starts just off the screen and walks in
  if(!pal&&held&&(P.x<58||P.x>228&&P.x<245)){const A=window.TwinTrekDesert,theirs=window.TwinTrekFriendCamel?.();
    const a=A.animals.filter((a,i)=>a.type==='camel'&&i!==theirs).sort((a,b)=>Math.abs(a.root.position.x-P.x)-Math.abs(b.root.position.x-P.x))[0];
    if(a){const home=a.root.position.clone(),side=home.x<P.x?-1:1;a.held=a.called=true;a.root.visible=true;
      if(Math.abs(home.x-P.x)>10){const x=P.x+side*10;a.root.position.set(x,A.groundAt(x,-2),-2)}
      pal={a,mode:'come',t:0,side,home}}}
  if(!pal)return;const{a}=pal,r=a.root;pal.t+=dt;
  const reach=1.85*a.scale+.45,x=P.x+pal.side*reach;
  if(held&&(pal.mode==='go'||pal.mode==='thank')){pal.mode='come';pal.t=0}   // another apple: it turns back
  if((pal.mode==='come'||pal.mode==='love')&&(!held||Math.abs(P.x-r.position.x)>9)){pal.mode='go';pal.t=0}
  if(pal.mode==='come'){const there=walk(dt,x,-.15);animate(dt,!there,0);if(there){pal.mode='love';pal.t=0}}
  else if(pal.mode==='love'){if(Math.abs(r.position.x-x)>1){pal.mode='come';return}r.rotation.y=pal.side>0?Math.PI:0;animate(dt,false,pal.t*.12>.08?.08:pal.t*.12)}
  else if(pal.mode==='eat'){r.rotation.y=pal.side>0?Math.PI:0;animate(dt,false,pal.t*.8);if(pal.t>2){pal.mode='thank';pal.t=0;held=count()>0&&false;a.fed=true;sfx('win')}}
  else if(pal.mode==='thank'){animate(dt,false,0);if(pal.t>2.2){pal.mode='go';pal.t=0}}
  else{const there=walk(dt,pal.home.x,pal.home.z);animate(dt,!there,0);
    if(there||Math.abs(r.position.x-P.x)>16){r.position.copy(pal.home);a.held=a.called=false;pal=null}}}
const oldStep=step;step=function(dt,t){oldStep(dt,t);if(!mine()||!apple)return;camel(dt);
  const m=pal?.mode,feeding=m==='love'||m==='eat'||m==='thank';window.TwinTrekCalm=feeding;
  if(m==='love'&&!P.vx)P.face=pal.side;
  hearts.forEach((h,i)=>{h.visible=feeding;if(!feeding)return;const k=(t*(m==='love'?.45:.9)+i/8)%1;
    h.position.set(pal.a.root.position.x-pal.side*1.2+Math.sin(i*2.4+t)*.45,pal.a.root.position.y+1.6+k*1.7,pal.a.root.position.z+.3);h.scale.setScalar((m==='love'?.26:.4)*Math.sin(k*3.14)+.01)});
  near+=((held||feeding?1:0)-near)*(1-Math.exp(-dt*3))};
// the camera comes close while the apple is out
window.TwinTrekClose=c=>{if(!mine()||near<.01)return;const x=pal?(P.x+pal.a.root.position.x)/2:P.x,y=P.y;
  c.position.x+=(x-c.position.x)*near;c.position.y+=(y+2.4-c.position.y)*near;c.position.z+=(5.8-c.position.z)*near;
  c.lookAt(camX+(x-camX)*near,camY+1+(y+1.2-camY-1)*near,0)};
})();

// Map 4 ending: climb, parachute to the boat, row to Bytecraft island, hug under the flag
(()=>{
const WX=251,TOP=4.6,BX=WX+10,SEA=.35,GO=28,IX=BX+GO+6,mine=()=>level===3,FREE=6.5,GATE=IX+20,GY=.9;
const cut=new THREE.Plane(new THREE.Vector3(-1,0,0),WX+3);   // the old land behind the wall is not drawn
let tm=0,tf=0,goal=0,sent=0,snowOn=0,eye=null,at=null,hand=0,said='',box2,snow,g,boat,water,chute,mate,oars,fly=0,boarded=[false,false],off=0,v=0,land=0,done=false,stroke=[0,0],was=0;
const M=c=>new THREE.MeshPhongMaterial({color:c,flatShading:true,shininess:8});
function add(geo,c,x,y,z,p=g){const m=new THREE.Mesh(geo,typeof c==='string'?M(c):c);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d),Y=(a,b,h,n=8)=>new THREE.CylinderGeometry(a,b,h,n),R=n=>{const q=Math.sin(n*91.7)*43758.5;return q-Math.floor(q)};
const rod=(p,a,b,r,c)=>{const A=new THREE.Vector3(...a),Z=new THREE.Vector3(...b),d=Z.clone().sub(A),m=add(Y(r,r,d.length(),6),c,0,0,0,p);m.position.copy(A).add(Z).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m};
function palm(x,y,z,h,lean){const[geo,mat]=window.TwinTrekCrown(),leaf=mat.clone();leaf.clippingPlanes=null;
  for(let i=0;i<11;i++){const k=i/11,px=x+lean*k*k,py=y+(i+.5)*h/11;add(Y(.16-k*.07,.19-k*.07,h/11*1.08),i%2?'#8d6a42':'#9c7a4e',px,py,z).rotation.z=-lean*2*k/h;add(Y(.2-k*.07,.2-k*.07,.07),'#5f4429',px,y+i*h/11+.05,z)}
  add(geo,leaf,x+lean,y+h,z);for(let i=0;i<4;i++)add(new THREE.SphereGeometry(.14,8,6),'#6e4a22',x+lean+Math.cos(i*1.6)*.19,y+h-.2,z+Math.sin(i*1.6)*.19)}
function rocks(n,x,w,y,z,d){for(let i=0;i<n;i++)add(new THREE.DodecahedronGeometry(.12+R(i+x)*(i%9?.25:.75)),['#8f7a66','#a98e70','#6f6256'][i%3],x+R(i+x+2)*w,y,z+R(i+x+3)*d).rotation.set(R(i)*3,R(i+2)*3,0)}
function tufts(n,cx,cz,r,y){for(let i=0;i<n;i++){const a=R(i+7)*6.28,d=Math.sqrt(R(i+9))*r;for(let k=-1;k<=1;k++)add(new THREE.ConeGeometry(.04,.3+R(i+k+20)*.3,4),['#4f8a2a','#6aa336','#3d7424'][i%3],cx+Math.cos(a)*d+k*.07,y+.16,cz+Math.sin(a)*d*.6).rotation.z=-k*.45}}
function hull(){   // a curved wooden hull, lofted plank by plank
  const N=20,row=[[.82,1],[.55,.95],[.3,.82],[.08,.55],[-.08,.05]],tone=['#8a5630','#9b653a','#7a4826','#5c361c'];
  const at=(i,j,s)=>{const t=i/N*2-1,w=Math.pow(Math.max(0,1-Math.pow(Math.abs(t),2.6)),.75),lift=Math.pow(Math.abs(t),3)*.55;return[t*2.7,row[j][0]+lift,s*row[j][1]*w*1.15]};
  for(let j=0;j<4;j++){const pos=[];for(const s of[-1,1])for(let i=0;i<N;i++){const a=at(i,j,s),b=at(i+1,j,s),c=at(i,j+1,s),d=at(i+1,j+1,s);pos.push(...a,...c,...b,...b,...c,...d)}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.computeVertexNormals();add(q,new THREE.MeshPhongMaterial({color:tone[j],side:THREE.DoubleSide,flatShading:true}),0,0,0,boat)}
  for(const s of[-1,1])for(let i=0;i<N;i++){rod(boat,at(i,0,s),at(i+1,0,s),.075,'#3f2412');rod(boat,at(i,2,s),at(i+1,2,s),.028,'#3f2412')}
  for(let k=-2;k<=2;k++)add(B(.34,.08,1.7),'#b07c46',k*.85,.52,0,boat);                    // benches
  for(let k=-4;k<=4;k++)add(B(4.3,.04,.17),k%2?'#8d5c34':'#99673c',0,.22,k*.19,boat)}
function flag(x,y,z){add(Y(.45,.6,.3,12),'#7d8794',x,y+.1,z);add(new THREE.SphereGeometry(.5,14,8),'#f4f9ff',x,y+.22,z).scale.y=.3;
  add(Y(.055,.085,4.6,12),new THREE.MeshPhongMaterial({color:'#c9ced6',shininess:90,specular:'#ffffff'}),x,y+2.3,z);add(new THREE.SphereGeometry(.13,12,10),new THREE.MeshPhongMaterial({color:'#e8b83a',shininess:100}),x,y+4.7,z);
  add(Y(.012,.012,3.4,5),'#d8c8a0',x+.1,y+2.3,z+.05);
  const c=document.createElement('canvas'),q=c.getContext('2d');c.width=640;c.height=360;const gr=q.createLinearGradient(0,0,640,360);gr.addColorStop(0,'#d4232f');gr.addColorStop(1,'#8e0f1c');q.fillStyle=gr;q.fillRect(0,0,640,360);
  for(let i=0;i<360;i+=4){q.fillStyle='rgba(0,0,0,.07)';q.fillRect(0,i,640,1)}for(let i=0;i<640;i+=4){q.fillStyle='rgba(255,255,255,.05)';q.fillRect(i,0,1,360)}
  q.strokeStyle='#ffd45a';q.lineWidth=14;q.strokeRect(20,20,600,320);q.lineWidth=3;q.strokeRect(38,38,564,284);q.fillStyle='#fff';q.textAlign='center';q.textBaseline='middle';q.shadowColor='rgba(0,0,0,.5)';q.shadowBlur=8;q.font='800 122px Georgia,serif';q.fillText('bytecraft',320,184,540);
  const map=new THREE.CanvasTexture(c);map.anisotropy=4;add(new THREE.PlaneGeometry(2.7,1.5,36,14),new THREE.MeshPhongMaterial({map,side:THREE.DoubleSide,shininess:30,emissive:'#2a0508'}),x+1.42,y+3.8,z).name='flag'}
function make(){
  scene.traverse(o=>{if(o.material&&!o.material.isShaderMaterial&&!kids.some(k=>k.getObjectById(o.id)))[].concat(o.material).forEach(m=>m.clippingPlanes=[cut])});
  g=new THREE.Group();world.add(g);boarded=[false,false];fly=off=v=land=0;done=false;
  water=add(new THREE.PlaneGeometry(140,90,110,70),new THREE.ShaderMaterial({uniforms:{t:{value:0},bx:{value:BX},sp:{value:0}},
    vertexShader:`uniform float t;varying vec3 w,n;
      void main(){vec4 p=modelMatrix*vec4(position,1.);float y=0.,dx=0.,dz=0.;
        for(int i=0;i<4;i++){float f=float(i),a=f*1.9+.3,k=.55*pow(1.65,f),h=.07*pow(.62,f);vec2 d=vec2(cos(a),sin(a));float q=dot(d,p.xz)*k+t*(1.1+f*.45);y+=sin(q)*h;dx+=cos(q)*h*k*d.x;dz+=cos(q)*h*k*d.y;}
        p.y+=y;w=p.xyz;n=normalize(vec3(-dx,1.,-dz));gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`uniform float t,bx,sp;varying vec3 w,n;
      float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
      float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
      void main(){vec3 m=normalize(n+vec3(N(w.xz*2.4+t*.7)-.5,0.,N(w.xz*2.4-t*.6+9.)-.5)*.55),v=normalize(cameraPosition-w),s=normalize(vec3(.35,.45,-.8));
        float fr=pow(1.-max(dot(m,v),0.),4.),deep=smoothstep(256.,268.,w.x);vec3 c=mix(vec3(.16,.72,.68),vec3(.015,.24,.4),deep);
        c=mix(c,vec3(.93,.82,.68),fr*.75);c+=vec3(1.,.86,.6)*pow(max(dot(reflect(-s,m),v),0.),240.)*.9;
        float shore=smoothstep(2.6,0.,w.x-256.4+sin(t*1.4+w.z)*.35),behind=bx-2.4-w.x;
        float wake=sp*step(0.,behind)*smoothstep(9.,0.,behind)*smoothstep(.35,0.,abs(abs(w.z)-.5-behind*.28));
        float ring=smoothstep(.45,0.,abs(length((w.xz-vec2(bx,0.))/vec2(2.9,1.35))-1.));
        float foam=clamp((shore+wake+ring*.7)*smoothstep(.35,.7,N(w.xz*4.+t)),0.,1.);
        c=mix(c,vec3(.97),foam);c=mix(c,vec3(.93,.83,.7),smoothstep(45.,100.,distance(cameraPosition,w)));gl_FragColor=vec4(c,1.);}`}),WX+72,SEA,-25);
  water.rotation.x=-Math.PI/2;
  const bank=new THREE.Shape([[-.4,.005],[2,.46],[3,.46],[5,.1],[5,-.3],[-.4,-.3]].map(([x,y])=>new THREE.Vector2(x,y)));
  add(new THREE.ExtrudeGeometry(bank,{depth:70,bevelEnabled:false}),'#e2c38c',WX,0,-55);
  for(let i=0;i<70;i++)add(new THREE.SphereGeometry(.2+R(i)*.2,6,4),'#eefaff',WX+5.5+R(i+1)*.6,SEA,-38+i*.75).scale.set(.7,.15,1.8);
  rocks(45,WX+1,4.5,.35,-17,14);rocks(30,WX+1,4.5,.35,2,2);rocks(30,WX-3,2.5,.35,-17,14);
  for(let row=0;row<9;row++)for(let k=0;k<12;k++){const z=-3-k*1.05-(row%2)*.5;add(B(.8,.47,1),['#b98f60','#a87f54','#c69c6c'][(row*5+k)%3],WX,.25+row*.5,z);if(row===8&&k%2)add(B(.8,.5,.6),'#b98f60',WX,4.75,z)}
  palm(WX+2,0,-4,4.2,.7);palm(WX+3.5,0,-9,5.2,-.6);palm(WX-4,0,-5,4.6,.5);
  for(let i=0;i<9;i++)add(new THREE.ConeGeometry(7+R(i)*6,6+R(i+3)*7,7),i%2?'#8d7f9c':'#a08a92',WX+i*13,2,-62-R(i+5)*8);
  // the snow land at the end of the map
  const snowM=()=>new THREE.MeshPhongMaterial({color:'#f4f9ff',emissive:'#33404c',shininess:25,specular:'#9fc4e0'});
  add(Y(6,7,.9,40),snowM(),IX,.25,-1.5).scale.z=.75;add(Y(16,18,.8,48),snowM(),IX+17,.25,-7).scale.z=.6;add(Y(3.8,4.6,.3,30),snowM(),IX+.6,.72,-2.2).scale.z=.65;
  for(let i=0;i<46;i++){const x=IX+2+R(i+40)*28,z=-4.5-R(i+41)*10;add(new THREE.SphereGeometry(.5+R(i)*1.5,16,10),snowM(),x,.55,z-1.5).scale.y=.35}
  for(let i=0;i<34;i++){const x=i<4?IX-3+i*2.4:IX+3+R(i+70)*26,z=i<4?-4.4-R(i)*.6:-3.5-R(i+71)*10,z2=1+R(i+72)*.7;
    add(Y(.13*z2,.18*z2,.8*z2),'#5a3b26',x,.9,z);for(let t=0;t<4;t++){const r=(1-t*.19)*z2,y=1.2*z2+t*.55*z2+.5;add(new THREE.ConeGeometry(r,.85*z2,11),['#1f4d3a','#285c45'][i%2],x,y,z);add(new THREE.ConeGeometry(r*.66,.45*z2,11),snowM(),x,y+.24*z2,z)}}
  for(let i=0;i<10;i++){const x=IX-12+i*7.5,h=9+R(i+3)*9,w=6+R(i)*5,z=-30-R(i+5)*9;add(new THREE.ConeGeometry(w,h,9),'#66788f',x,h/2-.5,z);add(new THREE.ConeGeometry(w*.45,h*.45,9),snowM(),x,h*.775-.45,z+.05)}
  for(let i=0;i<22;i++){const x=IX-24+R(i+80)*19,z=i%2?3+R(i+81)*5:-6-R(i+82)*14;add(new THREE.CylinderGeometry(.3+R(i)*.8,.5+R(i)*.9,.16,7),snowM(),x,SEA+.09,z).rotation.y=R(i)*6}
  for(let i=0;i<24;i++){const s=add(new THREE.DodecahedronGeometry(.18+R(i)*.3),snowM(),IX-5.5+R(i+9)*13,.62,i%2?1.5+R(i)*.9:-4.6);s.scale.y=.6}
  // the little snow world you can walk in: a snowman, an igloo, and a lantern arch that leads on
  const white=snowM();
  for(const[r,y]of[[.6,1.4],[.43,2.25],[.3,2.9]])add(new THREE.SphereGeometry(r,16,12),white,IX+7,y,-2);
  add(new THREE.ConeGeometry(.08,.4,8),'#f08a24',IX+7,2.92,-1.55).rotation.x=Math.PI/2;
  for(const d of[-.11,.11])add(new THREE.SphereGeometry(.045,8,6),'#1c1c1c',IX+7+d,3.02,-1.72);
  add(Y(.22,.22,.34,14),'#22262e',IX+7,3.3,-2);add(new THREE.TorusGeometry(.32,.08,8,20),'#c8242c',IX+7,2.62,-2).rotation.x=Math.PI/2;
  for(const d of[-1,1])rod(g,[IX+7+d*.38,2.3,-2],[IX+7+d*1.05,2.75,-2],.035,'#5a3b26');
  add(new THREE.SphereGeometry(1.7,18,10,0,6.29,0,1.571),new THREE.MeshPhongMaterial({color:'#dcebfa',flatShading:true}),IX+13,GY,-3.2);
  add(new THREE.CircleGeometry(.62,16,0,Math.PI),'#24344a',IX+13,GY,-1.48);
  for(const z of[-1.2,1.2])add(Y(.11,.14,3.2,10),'#6e4a28',GATE,GY+1.6,z);
  add(B(.24,.24,2.8),'#6e4a28',GATE,GY+3.2,0);
  for(const z of[-.6,0,.6])add(new THREE.SphereGeometry(.17,10,8),new THREE.MeshBasicMaterial({color:'#ffd978'}),GATE,GY+2.85,z);
  // the boat: hull, mast, sail, ropes, rudder and two oars
  boat=new THREE.Group();boat.position.set(BX,SEA,0);g.add(boat);hull();
  rod(boat,[.4,.2,-.8],[.4,4.2,-.8],.09,'#5c361c');rod(boat,[.3,4,-.8],[2.4,3.8,-.8],.05,'#5c361c');
  for(const end of[[-2.6,1.3,0],[2.6,1.3,0]])rod(boat,[.4,4.15,-.8],end,.012,'#d8c8a0');
  const s=add(new THREE.PlaneGeometry(1.9,2.4,10,4),new THREE.MeshPhongMaterial({color:'#f3e6c8',side:THREE.DoubleSide}),1.4,2.65,-.8,boat),a=s.geometry.attributes.position;
  for(let i=0;i<a.count;i++)a.setZ(i,Math.cos(a.getX(i)*1.6)*Math.cos(a.getY(i))*.45);s.geometry.computeVertexNormals();
  rod(boat,[-2.5,1.2,0],[-3.2,-.1,0],.06,'#4a2c16');add(B(.5,.45,.06),'#7a4826',-3.15,.05,0,boat);
  oars=[-1,1].map(d=>{const o=new THREE.Group();o.position.set(-.4,.95,d*1.1);boat.add(o);rod(o,[0,.25,-d*.6],[0,-.5,d*1.2],.045,'#c08c52');add(B(.34,.06,.6),'#a06c3a',0,-.55,d*1.35,o).rotation.x=d*.4;return o});
  for(const[x,z]of[[1.5,.45],[1.95,-.4]]){add(Y(.26,.26,.6,12),'#8a5a2c',x,.6,z,boat);for(const y of[.4,.8])add(Y(.28,.28,.05,12),'#33291f',x,y,z,boat)}
  add(B(.55,.45,.55),'#b98a4e',-1.9,.5,.35,boat);add(B(.6,.06,.1),'#5c361c',-1.9,.74,.35,boat);
  for(let i=0;i<3;i++)add(new THREE.TorusGeometry(.26-i*.05,.035,6,20),'#cdb27a',-1.8,.28+i*.05,-.4,boat).rotation.x=Math.PI/2;
  rod(boat,[2.55,1,0],[3.1,1.55,0],.09,'#4a2c16');add(new THREE.SphereGeometry(.17,10,8),'#e8b83a',3.15,1.6,0,boat);
  rod(boat,[-2.45,1,0],[-2.45,1.75,0],.035,'#33291f');add(new THREE.SphereGeometry(.14,10,8),new THREE.MeshBasicMaterial({color:'#ffd978'}),-2.45,1.85,0,boat);
  add(new THREE.ConeGeometry(.2,.16,8),'#33291f',-2.45,2.03,0,boat);
  rod(boat,[2,.9,1],[2,.15,1.15],.04,'#565e66');add(new THREE.TorusGeometry(.22,.045,6,14,Math.PI),'#565e66',2,.35,1.15,boat).rotation.z=Math.PI;
  add(new THREE.PlaneGeometry(.8,.35),new THREE.MeshPhongMaterial({color:'#c8242c',side:THREE.DoubleSide}),.82,4.4,-.8,boat);
  {const p=[];for(let i=0;i<1100;i++)p.push((R(i)-.5)*36,R(i+1)*11,-9+R(i+2)*19);const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=32;const d=x.createRadialGradient(16,16,0,16,16,16);d.addColorStop(0,'#fff');d.addColorStop(.5,'rgba(255,255,255,.8)');d.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=d;x.fillRect(0,0,32,32);
  snow=new THREE.Points(q,new THREE.PointsMaterial({map:new THREE.CanvasTexture(c),size:.3,transparent:true,depthWrite:false}));snow.visible=false;g.add(snow)}
  chute=new THREE.Group();world.add(chute);chute.visible=false;
  for(let i=0;i<8;i++)add(new THREE.SphereGeometry(1.1,3,6,i*Math.PI/4,Math.PI/4,0,1.2),new THREE.MeshPhongMaterial({color:i%2?'#e8473f':'#fff1d0',side:THREE.DoubleSide}),0,1.5,0,chute);
  for(const x of[-.85,.85])add(B(.02,1.6,.02),'#333333',x/2,1.2,0,chute).rotation.z=-x*.6;
  mate=chute.clone();mate.visible=false;world.add(mate)}
function say(text){if(said===text)return;said=text;box2?.remove();box2=document.createElement('div');box2.textContent=text;
  box2.style.cssText='position:fixed;top:17%;left:0;right:0;z-index:99;text-align:center;pointer-events:none;font:800 clamp(18px,4vw,30px) system-ui;color:#fff;text-shadow:0 2px 10px #000';document.body.append(box2);const d=box2;setTimeout(()=>d.remove(),3500)}
const oldAct=act;act=function(){if(mine()&&fly===1&&(!land||Math.abs(P.x-GATE)<1.5)){hand=1;return}oldAct()};
const oldLink=connect;connect=function(...a){oldLink(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.t!=='row'||m.level!==level)return;if(m.end){if(!me&&!done&&Math.abs(P.x-GATE)<1.5&&Math.abs(F.x-GATE)<1.5){done=true;playing=false;finish(level+1)}return}
  if(m.p){tf=performance.now()/1000;stroke[1]=1}else goal=m.off})};
let intro=-1,last=0;   // -1: none, 0: waiting to start
window.TwinTrekIntro=x=>{if(intro<0||!mine()||!playing)return x;const now=performance.now();intro+=Math.min(.1,(now-(last||now))/1000)/7;last=now;const k=intro;   // counts shown frames, so loading does not eat it
  if(k>=1){intro=-1;return x}return GATE+(P.x-GATE)*k*k*(3-2*k)};
for(const e of['pointerdown','keydown'])addEventListener(e,()=>{if(intro>0)intro=-1},true);   // any touch skips it
const oldBuild=build;build=function(n){intro=n===3?0:-1;last=0;oldBuild(n);g=null;said='';box2?.remove();gl.localClippingEnabled=mine();if(!mine())return;make();
  // nothing of the old ground lies under the sea; the snow land gets its own floor
  plats=plats.filter(q=>q.a<WX).map(q=>q.b>WX+3?Object.assign(q,{b:WX+3}):q);
  for(const[a,b,top]of[[WX+3,IX-3,SEA+.5],[IX-3,IX+24,GY]])plats.push({a,b,top,off:0,d:0,dy:0,t:'s',solid:true,m:new THREE.Group()})};   // boat floor, then snow
const oldRestart=restart;restart=function(a){boarded=[false,false];fly=off=v=land=tm=tf=goal=snowOn=hand=0;eye=null;said='';box2?.remove();done=false;if(boat)boat.position.x=BX;oldRestart(a)};
const seat=i=>BX+(solo?(i?-1.3:.3):(i===me?me:1-me)?-1.3:.3);
// snow starts as the boat nears the snow land and never stops
function snowfall(dt,t){const m=BX+off+2;if(m>WX+14)snowOn=1;snow.visible=!!snowOn;if(!snowOn)return;snow.position.x=m;const s=snow.geometry.attributes.position;
  for(let i=0;i<s.count;i++){let y=s.getY(i)-dt*(.55+i%7*.13);if(y<0)y+=11;let x=s.getX(i)+dt*(.25+Math.sin(t*1.3+i)*.45);if(x>18)x-=36;s.setXY(i,x,y)}s.needsUpdate=true}
const oldStep=step;step=function(dt,t){
  const rowing=mine()&&fly===1&&!land&&(solo||F.x>WX+5&&F.y<2),now=performance.now()/1000,jumped=P.buf>0;if(rowing)P.buf=0;
  oldStep(dt,t);if(!mine()||!g)return;
  const U=water.material.uniforms;U.t.value=t;U.bx.value=BX+off;U.sp.value=Math.min(1,v);
  snowfall(dt,t);
  boat.position.y=SEA+Math.sin(t*1.7)*.07;chute.visible=mate.visible=false;if(!playing)return;
  // the friend's parachute shows only during the jump from the wall, never in the boat or on the snow
  if(!land&&F.x>WX&&F.x<BX-2.5&&F.y>1.3){mate.visible=true;mate.position.set(F.x,F.y,0)}
  const deck=SEA+.5,mine2=me,fx=seat(1-mine2),aboard=solo?boarded[0]&&boarded[1]:F.x>WX+5&&F.y<deck+.2;
  if(solo&&!land&&boarded[1-me]){F.x=F.tx=seat(1-me)+off;F.y=F.ty=deck;F.vy=0;F.face=1}
  if(solo&&fly)wantSwap=0;
  if(!fly&&P.y>=TOP-.05&&P.x>WX-1.5){say('Press jump to parachute to the boat');   // nobody waits for the friend
    if(P.buf>0){P.buf=0;fly=.001;window.TwinTrekClimbReset();sfx('box')}}
  if(!fly)return;
    if(fly<1){fly=Math.min(1,fly+dt/3.5);const k=fly,x0=WX-.75;
    Object.assign(P,{x:x0+(seat(mine2)+off-x0)*k,y:TOP+(deck-TOP)*k*k+Math.sin(k*Math.PI)*1.6,vx:0,vy:0,on:null,coy:0,buf:0,face:1});
    if(k<1){chute.visible=true;chute.position.set(P.x,P.y,0);chute.rotation.z=Math.sin(t*3)*.08}
      else if(solo){boarded[me]=true;if(!boarded[1-me]){const x=P.x,y=P.y;Object.assign(P,{x:F.x,y:F.y,vx:0,vy:0,on:null,buf:0});Object.assign(F,{x,y,tx:x,ty:y,vy:0,face:1});Object.assign(lastF,{x,y});reach.reverse();me=1-me;fly=0}}
      return}
  // the boat moves only while both players keep tapping the hand button
  if(rowing&&hand){hand=0;tm=now;stroke[0]=1;sfx('box');send({t:'row',level,p:1})}
  if(solo||!me){const go=rowing&&aboard&&now-tm<1.2&&(solo||now-tf<1.2);v+=((go?1.7:0)-v)*Math.min(1,dt*4);off=Math.min(GO,off+v*dt);if(!solo&&fly===1&&now-sent>.1){sent=now;send({t:'row',level,off})}}
  else{const was=off;off+=(goal-off)*Math.min(1,dt*8);if(goal>=GO&&GO-off<.1)off=GO;v=(off-was)/Math.max(dt,.001)}
  if(rowing&&off<GO)say(!aboard?'Wait for your friend in the boat':now-tm>1.2?'Tap ✋ again and again to row':!solo&&now-tf>1.2?'Your friend must tap ✋ too':'Rowing together!');
  boat.position.x=BX+off;
  if(!land){Object.assign(P,{x:seat(mine2)+off,y:deck,vx:0,vy:0,on:null,coy:0,face:1});
    if(off>=GO&&aboard){say('Press jump to get off the boat');if(jumped){land=FREE;Object.assign(P,{x:IX+(mine2?-1.75:-1.15),y:GY+.4});if(solo){F.x=F.tx=IX+(mine2?-1.15:-1.75);F.y=F.ty=GY+.4;F.vy=0}sfx('box')}}}
  else{   // on the snow: both walk and jump freely
    P.x=Math.max(IX-2.8,Math.min(IX+23.5,P.x));
    if(solo&&Math.abs(P.x-F.x)>1){const d=P.x-F.x;F.x+=Math.sign(d)*Math.min(Math.abs(d)-1,5*dt);F.tx=F.x;F.face=Math.sign(d)}
    const here=p=>Math.abs(p.x-GATE)<1.5&&p.y<GY+.3;
    say(here(P)&&here(F)?'Tap ✋ to go through the arch':here(P)||here(F)?'Both of you stand under the lantern arch':'❄ Snow land ❄ Walk and play. The lantern arch leads on');
    if(hand){hand=0;if(here(P)&&here(F)){if(solo||!me){if(!done){done=true;playing=false;finish(level+1)}}else send({t:'row',level,end:1})}}}
  if(solo&&!land&&boarded[1-me]){F.x=F.tx=seat(1-me);F.y=F.ty=deck;F.vy=0;if(!fly&&P.x<WX)say('Now your other child: climb the ladder and jump')}
};
// the voyage: both phones show one boat, plus spray, gulls, icebergs, a real hop ashore and a livelier snow land
let gv=0,gt=0,gl0=0,hop=null,was0=[0,0],spray,drop=[],next=0,gulls=[];
const clock=()=>performance.now()/1000,bob=t=>Math.sin(t*1.7)*.07;
const link2=connect;connect=function(...a){link2(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.t!=='row'||m.off===undefined||m.level!==level)return;
  const n=clock();gv=n-gt<1?(m.off-gl0)/Math.max(.05,n-gt):0;gl0=m.off;gt=n})};
// the friend sits exactly in their seat on this screen's boat, not where the network last saw them
const oldFollow=follow;follow=function(dt){oldFollow(dt);if(!mine()||!g||solo||land)return;
  if(F.tx>WX+5&&F.tx<IX-3&&F.ty<SEA+.85){F.x=seat(1-me)+off;F.y=SEA+.5+bob(U0);F.face=1}};
let U0=0;
const splash=(x,y,z,n,p)=>{for(let i=0;i<n;i++){const k=next++%160;drop[k]={x,y,z,vx:(Math.random()-.5)*p,vy:.8+Math.random()*p,vz:(Math.random()-.5)*p,l:.9}}};
function deco(){hop=null;drop=[];gulls=[];gv=gl0=0;
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(new Array(480).fill(-99),3));
  spray=new THREE.Points(q,new THREE.PointsMaterial({color:'#f4fdff',size:.14,transparent:true,opacity:.9,depthWrite:false}));spray.frustumCulled=false;g.add(spray);
  for(let i=0;i<5;i++){const b=new THREE.Group();g.add(b);for(const d of[-1,1]){const w=new THREE.Group();b.add(w);add(B(.5,.03,.14),'#ffffff',d*.25,0,0,w)}add(B(.1,.08,.3),'#e8e8e8',0,0,0,b);gulls.push(b)}
  for(let i=0;i<9;i++){const x=BX+13+i*2.6,z=-7-R(i+5)*9,r=.6+R(i)*1.3;add(new THREE.DodecahedronGeometry(r),'#dff3ff',x,SEA+r*.2,z).scale.y=.8+R(i+1);add(Y(r*1.3,r*1.4,.12,7),'#f4fbff',x,SEA+.05,z)}
  for(let i=0;i<5;i++){add(B(.34,.12,2.2),i%2?'#8a5a32':'#9c6a3c',IX-4.5+i*.38,.78,0);if(i%2===0)for(const z of[-1.15,1.15])add(Y(.09,.09,1,8),'#5c3a20',IX-4.5+i*.38,.55,z)}
  for(const[x,z]of[[3,-2.6],[4,-3],[10,-2.3],[17,-2.8]]){const X=IX+x;add(new THREE.SphereGeometry(.28,12,10),'#222a38',X,GY+.36,z).scale.y=1.35;
    add(new THREE.SphereGeometry(.2,10,8),'#f6f8ff',X,GY+.32,z+.15).scale.y=1.4;add(new THREE.SphereGeometry(.17,10,8),'#222a38',X,GY+.82,z);add(new THREE.ConeGeometry(.06,.18,6),'#f39a2b',X,GY+.8,z+.22).rotation.x=Math.PI/2}
  for(const x of[1,9,16]){add(Y(.05,.07,1.7,8),'#33291f',IX+x,GY+.85,-1.7);add(new THREE.SphereGeometry(.15,10,8),new THREE.MeshBasicMaterial({color:'#ffd978'}),IX+x,GY+1.8,-1.7)}
}
const build2=build;build=function(n){build2(n);if(mine()&&g)deco()};
const step2=step;step=function(dt,t){const before=land,jump=P.buf>0;step2(dt,t);if(!mine()||!g||!spray)return;U0=t;
  const y=SEA+bob(t),sea=fly===1&&!land;
  if(!solo&&me&&!land&&clock()-gt<.4&&off<GO){const aim=Math.min(GO,gl0+gv*(clock()-gt));off+=(aim-off)*Math.min(1,dt*6);boat.position.x=BX+off}
  boat.rotation.z=Math.sin(t*1.3)*.025+Math.min(v,1.7)*.012;
  if(sea&&boarded){P.y=SEA+.5+bob(t)}
  stroke.forEach((s,i)=>{if(s>was0[i])for(const z of[-2.5,2.5])splash(BX+off-.4,SEA+.1,z,9,1.4);was0[i]=s});
  if(sea&&v>.4&&Math.random()<dt*30)splash(BX+off+3,SEA+.15,(Math.random()-.5),2,1.1);
  if(!before&&land){hop={k:0,x:BX+off+(me?-1.3:.3),to:IX+(me?-1.75:-1.15)}}
  if(hop){hop.k=Math.min(1,hop.k+dt/.8);const k=hop.k;P.x=hop.x+(hop.to-hop.x)*k;P.y=y+.5+(GY-y-.5)*k+Math.sin(k*Math.PI)*1.3;P.vx=P.vy=0;
    if(k===1){splash(P.x,GY+.1,0,30,1.8);sfx('box');hop=null}}
  const a=spray.geometry.attributes.position;drop.forEach((d,i)=>{d.l-=dt;d.vy-=6*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;a.setXYZ(i,d.x,d.l>0?d.y:-99,d.z)});a.needsUpdate=true;
  gulls.forEach((b,i)=>{const r=t*.35+i*1.9;b.position.set(BX+off+Math.cos(r)*(4+i),3.6+i*.45+Math.sin(t+i)*.3,-5+Math.sin(r)*2);b.rotation.y=-r;
    b.children[0].rotation.z=-(b.children[1].rotation.z=Math.sin(t*6+i)*.45)})};
// offline: no switching from the first jump until both are on the snow, so nobody leaves their seat
const oldTrySwap=trySwap;trySwap=function(dt){if(mine()&&solo&&!land&&(fly||boarded[0]||boarded[1])){wantSwap=0;return}oldTrySwap(dt)};
window.TwinTrekAshore=()=>fly===1;   // past the wall: the wall no longer holds anyone back
// one camera for both players: it always holds the two of them, never just one
// no separate camera for the wall and sea: the normal camera follows all the way, at one angle
// standing, rowing and hugging poses, set after the normal walk pose
const render=gl.render.bind(gl);gl.render=(s,c)=>{
  if(s===scene&&mine()&&g){const now=performance.now()/1000;
    [0,1].forEach(i=>{const p=i===me?P:F,k=kids[i],climbing=p.y>.06&&p.y<TOP-.05&&Math.abs(p.x-(WX-.75))<.12,sit=!land&&p.x>WX+5&&p.x<IX-3&&p.y<1.2,hug=land>4.2&&land<FREE&&p.y<1.2;
      const onTop=p.y>=TOP-.05&&Math.abs(p.x-(WX-.75))<.12;
      if(onTop){const s=i?.75:-.75;k.position.set(WX+.582*s,4.95,-.35+.813*s);k.rotation.y=1.3}
      if(climbing){const w=Math.sin(p.y*7.5),d=1.17-.09*p.y;k.position.x=WX-.813*d;k.position.z=-.35+.582*d;k.rotation.y=Math.PI-.95;k.body.rotation.set(.08,0,0);
        k.limbs.forEach((l,n)=>{const d=n%2?-1:1;if(n<2){l.rotation.set(-.65-d*w*.55,0,0);l.joint.rotation.x=1.15+d*w*.7}else{l.rotation.set(-2.2+d*w*.65,0,-d*.06);l.joint.rotation.x=-.5-d*w*.4;l.fingers.rotation.x=-1.6}})}
      else if(sit){const pull=stroke[i===me?0:1]>0?Math.sin(stroke[i===me?0:1]*Math.PI):0;k.rotation.y=1.5;k.body.rotation.set(.1+pull*.35,0,0);
        k.limbs.forEach((l,n)=>{if(n<2){l.rotation.set(n%2?.18:-.18,0,0);l.joint.rotation.x=.1}else{l.rotation.set(-1.2+pull*.6,0,0);l.joint.rotation.x=-.4-pull*.9}})}
      else if(hug){k.rotation.y=p.face*1.55;k.body.rotation.set(.14,0,0);
        k.limbs.forEach((l,n)=>{if(n>=2){l.rotation.set(-1.45,0,n%2?-.5:.5);l.joint.rotation.x=-.9}else{l.rotation.set(0,0,0);l.joint.rotation.x=0}})}});
    const q=Math.max(stroke[0],stroke[1]);oars.forEach((o,n)=>o.rotation.y=(n?-1:1)*Math.sin(q*Math.PI*2)*.55);
    stroke=stroke.map(x=>Math.max(0,x-.035))}
  render(s,c)};
})();

// Map 4: the friend never sinks into stone, both phones see the apple and camel,
// and pushing the great stone opens a roof hatch that lowers a ladder.
(()=>{
const mine=()=>LEVELS[level].theme==='desert',host=()=>solo||!me;
const BLOCK=70,SLOT=75,LEDGE=[81,87],H=2.4,DOOR=101.6,SEAL=109.6,FOOT=LEDGE[0]-.55,LX=LEDGE[0]-.14,ROOF=4.75,DROP=2;
const T=()=>window.TwinTrekTask1,Feed=()=>window.TwinTrekFeed;
let X=null,pal=null,sent=0,wasOn=false,near=0,clock=0;

// ---------- 1. the friend stays outside walls, stones and doors ----------
function keepOut(p,px){const{S,R}=T();if(!S||!R)return;
  for(const[x,half,top,open]of[[R.bx,1.15,2.2+(S.done?R.block.position.y:0),S.done&&R.block.position.y<-1.9],[DOOR,.65,4.6,S.lock],[SEAL,.65,4.6,S.open]])
    if(!open&&p.y<top&&Math.abs(p.x-x)<half)p.x=x+(px<x?-half:half);
  if(p.x>FOOT&&p.x<LEDGE[1]+.3&&p.y<H-.3){
    if(px>=LEDGE[0]&&px<=LEDGE[1])p.y=H;else p.x=px<(LEDGE[0]+LEDGE[1])/2?FOOT:LEDGE[1]+.3}}
const oldFollow=follow;follow=function(dt){const px=F.x;oldFollow(dt);if(mine())keepOut(F,px)};

const stoneStep=step;step=function(dt,t){stoneStep(dt,t);if(!mine()||!playing)return;const{S}=T();if(!S||S.done)return;
  const face=S.bx-1.6,back=p=>{if(p.y<2.2&&p.x>face+.1&&p.x<LEDGE[0]-.55)p.x=face-.05};
  back(P);if(solo){back(F);if(keys.r&&P.y<.2&&P.x>face-.6&&F.x<face-.35&&F.x>face-6){F.x=F.tx=face-.2;F.y=0}}};

// ---------- 3. roof hatch and lowering ladder ----------
function make(){const g=new THREE.Group();world.add(g);
  const mat=(c,map)=>new THREE.MeshPhongMaterial({color:c,map:map||null,shininess:6});
  const box=(w,h,d,c,x,y,z,map,par=g)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c,map));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;par.add(m);return m};
  const stone=window.TwinTrekStone.masonry;
  box(3.2,2.7,3,'#a98c66',LX,ROOF+1.35,-.75,stone);                       // thick roof that hides the ladder
  box(1,.04,.8,'#070504',LX,ROOF-.02,.35);                                 // the dark opening
  for(const d of[-.62,.62])box(.22,.2,1,'#d6bc94',LX+d,ROOF-.08,.35,stone);
  const doors=[-1,1].map(s=>{const m=box(.52,.14,.9,'#8a7050',LX+s*.26,ROOF-.1,.35,stone);box(.08,.05,.5,'#b08438',-s*.14,-.09,0,null,m);return{m,s}});
  const ray=new THREE.Mesh(new THREE.PlaneGeometry(1,ROOF),new THREE.MeshBasicMaterial({color:'#ffe2a0',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));
  ray.position.set(LX,ROOF/2,-.1);g.add(ray);
  const ropes=[-.3,.3].map(z=>box(.035,1,.035,'#c2a066',LX,ROOF,.35+z));
  const l=T().R.ladder;                                                      // detail on the ladder itself
  l.children.forEach(m=>{if(m.geometry.type==='CylinderGeometry'){m.material.map=TEX.wood||null;m.material.needsUpdate=true}});
  for(const z of[-.3,.3]){const hook=new THREE.Mesh(new THREE.TorusGeometry(.12,.03,8,14,4.2),mat('#c89a3c'));hook.position.set(.06,.04,z);l.add(hook);
    box(.14,.12,.14,'#b08438',0,-H+.06,z,null,l)}
  X={doors,ray,ropes,t:0,open:0,shut:false}}
function hatch(dt){const{S,R}=T(),l=R.ladder;
  if(S.done){if(!X.t&&!S.rope)sfx('box');X.t=S.rope?DROP+1:X.t+dt}
  const down=Math.max(0,Math.min(1,(X.t-.5)/(DROP-.5)));
  if(host()&&S.done&&!S.rope&&X.t>=DROP){S.rope=true;sfx('win')}            // climbable once it lands
  const up=p=>p.x>LEDGE[1]||(p.x>LEDGE[0]+.6&&p.y>H-.4);
  if(S.rope&&up(P)&&(gone||up(F)))X.shut=true;                              // both are up: the roof closes
  const want=X.shut?0:S.done?1:Math.max(0,Math.min(1,(R.bx-BLOCK)/(SLOT-BLOCK)))*.8;
  X.open+=(want-X.open)*Math.min(1,dt*3);
  X.doors.forEach(d=>d.m.position.x=LX+d.s*(.26+.55*X.open));
  X.ray.material.opacity=.22*X.open;
  R.coil.visible=false;l.visible=S.done||S.rope;l.scale.y=1;
  const top=ROOF+H+.1;l.position.y=top+(H-top)*down;l.rotation.z=down<1?Math.sin(X.t*9)*.03*(1-down):0;
  X.ropes.forEach(r=>{const len=ROOF-l.position.y;r.visible=S.done&&down<1&&len>0;r.scale.y=Math.max(.01,len);r.position.y=ROOF-len/2})}

// ---------- 2. the apple and the camel, on both phones ----------
function tellFriend(){const now=performance.now(),f=Feed(),q=f.pal,on=!!(q||f.held);
  if(solo||(!on&&!wasOn)||(on&&now-sent<80))return;sent=now;wasOn=on;
  const m={t:'camel',level,held:f.held};
  if(q){const r=q.a.root;Object.assign(m,{i:window.TwinTrekDesert.animals.indexOf(q.a),mode:q.mode,mt:q.t,side:q.side,x:r.position.x,y:r.position.y,z:r.position.z,ry:r.rotation.y})}
  send(m)}
function mirror(dt,t){const m=pal,apple=X.apple;apple.visible=false;X.hearts.forEach(h=>h.visible=false);
  const list=window.TwinTrekDesert.animals,now=m&&!gone?list[m.i]:null;
  if(X.lent&&X.lent!==now&&X.lent!==Feed().pal?.a){X.lent.held=X.lent.called=false}X.lent=now;
  if(!m||gone)return;
  const a=now;
  if(a){a.held=a.called=true;const r=a.root;r.visible=true;r.position.set(m.x,m.y,m.z);r.rotation.y=m.ry;clock+=dt;
    const walking=m.mode==='come'||m.mode==='go',dip=m.mode==='love'?Math.min(.08,m.mt*.12):m.mode==='eat'?m.mt*.8:0;m.mt+=dt;
    a.pose(walking?{x0:0,x1:1e4,speed:1.6,rest:1,phase:0}:{x0:0,x1:0,speed:1,rest:4,phase:((1+Math.min(.5,dip)*4-clock)%10+10)%10,graze:dip>0},clock);
    if(m.mode==='thank')a.fed=true}
  if(['love','eat','thank'].includes(m.mode)){window.TwinTrekCalm=true;
    X.hearts.forEach((h,i)=>{const k=(t*.6+i/6)%1;h.visible=true;h.position.set(m.x-m.side*1.2+Math.sin(i*2.4+t)*.45,m.y+1.6+k*1.7,m.z+.3);h.scale.setScalar(.35*Math.sin(k*3.14)+.01)})}}
// one close-up for both phones: it frames both players and the camel
window.TwinTrekClose=c=>{if(!mine())return;const f=Feed(),q=f.pal,xs=[];
  if(q||f.held)xs.push(q?q.a.root.position.x:P.x);
  if(pal&&!gone&&!solo)xs.push(pal.mode?pal.x:F.x);
  const on=xs.length>0;near+=((on?1:0)-near)*.05;
  if(on){xs.push(P.x);if(!gone)xs.push(F.x);const a=Math.min(...xs),b=Math.max(...xs);X.fx=(a+b)/2;X.fz=Math.max(6.5,((b-a)/2+2)/(.466*c.aspect));X.fy=gone?P.y:(P.y+F.y)/2}
  if(near<.01||X.fx===undefined)return;
  c.position.x+=(X.fx-c.position.x)*near;c.position.y+=(X.fy+2.6-c.position.y)*near;c.position.z+=(X.fz-c.position.z)*near;
  c.lookAt(camX+(X.fx-camX)*near,camY+1+(X.fy+1.2-camY-1)*near,0)};

window.TwinTrekFriendCamel=()=>pal&&pal.mode?pal.i:-1;
const draw=gl.render.bind(gl);gl.render=(s,c)=>{if(s===scene&&mine()&&X){const a=pal&&!gone&&window.TwinTrekDesert.animals[pal.i];
    window.TwinTrekHold(1-me,X.apple,!!(pal&&!gone&&pal.held),a&&{mode:pal.mode,t:pal.mt,side:pal.side,scale:a.scale,x:pal.x,y:pal.y,z:pal.z})}draw(s,c)};
const oldBuild=build;build=function(n){pal=null;X=null;near=0;wasOn=false;oldBuild(n);if(!mine())return;make();
  X.apple=Feed().apple.clone();world.add(X.apple);
  const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d');q.fillStyle='#ff3d6e';q.font='56px sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('♥',32,34);
  const tex=new THREE.CanvasTexture(c);
  X.hearts=Array.from({length:6},()=>{const h=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));h.visible=false;world.add(h);return h})};
const oldStep=step;step=function(dt,t){oldStep(dt,t);if(!mine()||!X||!T().R)return;
  hatch(dt);if(playing)tellFriend();mirror(dt,t)};
const oldConnect=connect;connect=function(...a){oldConnect(...a);pal=null;ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(m.t==='camel'&&m.level===level&&mine())pal=m.held||m.mode?m:null})};
})();
