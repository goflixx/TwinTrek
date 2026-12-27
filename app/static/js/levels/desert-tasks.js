// Map 4, Task 1: inside the pyramid. Every room needs both characters: two players, or one player switching with ⇄.
// Nothing is explained: the room itself has to be read.
// The host owns progress (S) and sends it in 'st'. The old desert tasks are in git history.
(()=>{
const mine=()=>LEVELS[level].theme==='desert',host=()=>solo||!me;
const IN=60,OUT=112,BLOCK=70,SLOT=75,LEDGE=[81,87],H=2.4,STAND=90,WALL=96.6,STONES=[93.6,95.6,97.6,99.6],DOOR=101.6,CHAIN=[104,107.6],SEAL=109.6;
LEVELS[3].door=111.2;                        // the way out is the far side of the pyramid
let S,press=[0,0],sent=0,R=null,want=0,keyAt=0,climb=null,fade=1,lad=false,auto=false;
const FOOT=LEDGE[0]-.55;                      // stand here to climb: close to the ladder, not inside the wall

const shuffled=()=>{const a=[0,1,2,3];for(let i=3;i;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const fresh=()=>({bx:BLOCK,done:false,moving:false,rope:false,holder:-1,code:shuffled(),n:0,lock:false,pull:0,last:-1,open:false});
const at=(p,x,r=.8,y=0)=>Math.abs(p.x-x)<r&&Math.abs(p.y-y)<.35;
// the two characters by their own number, which stays the same when a solo player switches
const byKid=()=>me?[F,P]:[P,F];
// no bumping into each other at the face of the stone: there is room to stand side by side
window.TwinTrekBeside=nx=>mine()&&!!S&&!S.done&&F.y<.2&&F.x>S.bx-1.5&&F.x<S.bx-1&&nx>S.bx-1.9;
window.TwinTrekBlocked=(x,y)=>mine()&&!!S&&((!S.done&&y<2.2&&Math.abs(x-S.bx)<1.15)||(y<H-.3&&x>LEDGE[0]-.55&&x<LEDGE[1]+.3)||(!S.lock&&Math.abs(x-DOOR)<.65)||(!S.open&&Math.abs(x-SEAL)<.65)||(!S.rope&&y>H-.4&&x>LEDGE[1]-.85&&x<LEDGE[1]));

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
  B(W,.12,3.6,mid,.02,-.6,'#8f7a60');
  B(W,.7,16,mid,-.24,9.2,'#4a3b2c');
  for(const d of[-1,1])B(1.5,7.6,1,OUT+d*1.5,3.8,-2,'#c4a67c');B(5.2,1.1,1.2,OUT,7.6,-2,'#a98c66');   // pillars at the way out only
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
    const s=new THREE.Group();s.position.set(x,0,-.9);o.add(s);B(1,1.15,.7,0,.58,0,'#8a7050',true,s);
    add(new THREE.PlaneGeometry(.82,.82),L('#ffffff',face.t,true),0,.66,.36,s);return{s,k}});
  v.pips=[0,1,2,3].map(i=>add(new THREE.SphereGeometry(.12,10,8),new THREE.MeshBasicMaterial({color:'#2a2018'}),DOOR-.9+i*.6,5,-1));
  v.door=new THREE.Group();o.add(v.door);for(let i=0;i<6;i++)B(.75,.76,2.6,(i%2)*.06,.38+i*.77,-.3,i%2?'#8a6e50':'#7c6044',true,v.door);
  B(2,2.4,2.8,DOOR,6.9,-.3,'#a98c66');
  // 4: two bronze chains that lift the last door, one notch each time, pulled in turn
  v.chains=CHAIN.map(x=>{const g=new THREE.Group();g.position.set(x,0,-.7);o.add(g);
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
  if(!S.done){const face=S.bx-1.15,both=solo?keys.r:keys.r&&want;
    if(both&&who.every(p=>p.y<.2&&p.x>face-.6&&p.x<face+.1)){const d=.9*dt;S.bx+=d;S.moving=true;if(solo){F.x+=d;F.tx=F.x}if(S.bx>=SLOT){S.bx=SLOT;S.done=true;sfx('win')}}}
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
function hunt(dt,t){const A=window.TwinTrekDesert;if(!A)return;
  for(const a of A.animals){if((a.type!=='snake'&&a.type!=='scorpion')||a.x0>58)continue;
    if(a.hx===undefined)Object.assign(a,{hx:a.x0,hz:a.z,px:a.x0,pz:a.z,face:1,mode:'wait',clock:0,held:true});
    const prey=(gone?[P]:[P,F]).filter(p=>p.y<2.5&&Math.abs(p.x-a.px)<3.5&&Math.abs(p.x-a.hx)<5).sort((p,q)=>Math.abs(p.x-a.px)-Math.abs(q.x-a.px))[0];
    if(a.deaths!==deaths){Object.assign(a,{deaths,px:a.hx,pz:a.hz,mode:'wait',clock:0,rear:0})}   // after a fall they go home
    a.clock+=dt;a.rear=a.rear||0;a.lunge=0;let tz=a.hz,rear=0;
    if(a.mode==='wait'){const tx=prey?prey.x:a.hx,d=tx-a.px;if(Math.abs(d)>.05){a.face=Math.sign(d);if(!prey||Math.abs(d)>.8)a.px+=a.face*Math.min(Math.abs(d),.6*dt)}
      if(prey){tz=.15;if(Math.abs(d)<1.1&&Math.abs(a.pz-tz)<.4){a.mode='ready';a.clock=0}}}
    else if(a.mode==='ready'){tz=.15;rear=1;if(a.clock>.9){a.mode='strike';a.clock=0;a.hit=false}}
    else if(a.mode==='strike'){tz=.15;rear=.6;a.lunge=Math.sin(Math.min(1,a.clock/.5)*Math.PI);
      if(!a.hit&&a.clock>.25){a.hit=true;const gy=a.root.position.y;
        if((solo?[P,F]:[P]).some(p=>{const d=(p.x-a.px)*a.face;return d>-.2&&d<1.1&&p.y<gy+.5})){die();return}}   // out, like every other danger
      if(a.clock>.5){a.mode='rest';a.clock=0}}
    else{tz=.15;if(a.clock>2.5){a.mode='wait';a.clock=0}}
    a.pz+=Math.sign(tz-a.pz)*Math.min(Math.abs(tz-a.pz),1.1*dt);a.rear+=(rear-a.rear)*Math.min(1,dt*5);
    a.pose(a,t);a.root.position.set(a.px,A.groundAt(a.px,a.pz),a.pz);a.root.rotation.y=a.face>0?0:Math.PI;
    if(a.type==='scorpion')a.root.rotation.z=a.face*0+a.rear*.35-a.lunge*.6}}

// walls and doors stop this phone's own player
function solid(px,py,dt){
  const wall=(x,half,top,open)=>{if(!open&&P.y<top&&Math.abs(P.x-x)<half){const left=px<x;P.x=x+(left?-half:half);P.vx=0;return left}};
  if(wall(S.bx,1.15,2.2,S.done)&&keys.r)P.pushing=true;
  wall(DOOR,.65,4.6,S.lock);wall(SEAL,.65,4.6,S.open);
  if(!S.rope&&P.y>H-.4&&P.x>LEDGE[1]-.85&&P.x<LEDGE[1]){P.x=LEDGE[1]-.85;P.vx=0}
  // pulling yourself up from your friend's shoulders
  if(climb){climb.t+=dt/.8;const k=Math.min(1,climb.t);P.y=climb.y+(H-climb.y)*Math.min(1,k*1.4);P.x=climb.x+(LEDGE[0]+.25-climb.x)*Math.max(0,(k-.55)/.45);P.vx=P.vy=0;if(k===1)climb=null;return}
  // the ladder: hold → (or tap the hand) to climb up, ← to climb down
  if(lad&&Math.abs(px-FOOT)>.5)lad=false;
  if(!lad&&S.rope&&keys.r&&py<.2&&px>FOOT-.3&&px<FOOT+.1){lad=true;auto=false}
  if(lad){const dir=keys.l?-1:keys.r||auto?1:0;P.x=FOOT;P.y=Math.max(0,py+dir*1.3*dt);P.vx=P.vy=0;P.on=null;P.buf=0;
    if(P.y>=H){P.y=H;P.x=LEDGE[0]+.15;lad=false}else if(dir<0&&P.y===0)lad=false;return}
  const inside=P.x>LEDGE[0]-.55&&P.x<LEDGE[1]+.3;
  if(inside&&P.y<H-.3){const left=px<(LEDGE[0]+LEDGE[1])/2;P.x=left?FOOT:LEDGE[1]+.3;P.vx=0}}

const oldBuild=build;build=function(n){oldBuild(n);R=null;if(!mine())return;S=fresh();press=[0,0];sent=0;want=0;climb=null;lad=false;fade=1;R=make()};
const oldAct=act;act=function(){if(!mine())return oldAct();if(!playing||freeze>0||climb)return;
  if(P.on&&P.on.t==='m'&&P.y>.9&&Math.abs(P.x-LEDGE[0])<1.2){climb={t:0,x:Math.min(P.x,FOOT+.1),y:P.y};sfx('box');return}   // hands reach the edge
  if(S.rope&&P.y<H-.3&&Math.abs(P.x-FOOT)<.6){lad=true;auto=true;P.x=FOOT;sfx('box');return}
  if(host())press[me]=1;else send({t:'dtuse',level})};
const oldStep=step;step=function(dt,t){if(!mine()||!R)return oldStep(dt,t);
  const n=performance.now();
  if(playing&&host()){run(dt);press=[0,0];if(n-sent>80){sent=n;send({t:'st',dt:S,level})}}
  else if(playing&&n-keyAt>100){keyAt=n;send({t:'dtkey',r:keys.r,level})}
  const px=P.x,py=P.y;oldStep(dt,t);if(playing){solid(px,py,dt);if(freeze<=0)hunt(dt,t)}draw(R,dt,t)};
const oldConnect=connect;connect=function(...a){oldConnect(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(!mine()||m.level!==level)return;
  if(m.t==='dtuse'&&host())press[1]=1;if(m.t==='dtkey'&&host())want=m.r;if(m.t==='st'&&m.dt&&!host())S=m.dt;
  if(m.t==='push'&&playing){kids[1-me].shove=performance.now()+300;if(Math.abs(m.x-P.x)<1.2&&(m.x-P.x)*m.dir>0){P.x=m.x;P.vx=0}}})};

// ---------- inside: deep shadow and firelight, with a lower, closer camera ----------
const render=gl.render.bind(gl);gl.render=(s,c)=>{
  if(s===scene&&mine()&&R){const k=1-fade;
    sun.intensity*=1-.85*k;hemi.intensity*=1-.6*k;
    if(k>.01){c.position.y-=1.7*k;c.position.z*=1-.1*k}
    // look down a little while both shoulder the stone, so both are seen side by side
    const face=S.bx-1.15,near=[P,F].map(p=>!S.done&&p.y<.2&&p.x>face-.9&&p.x<face+.5);
    R.peek+=((near[0]&&near[1]?1:0)-R.peek)*.08;c.position.y+=2.2*R.peek;c.position.x-=6.5*R.peek;c.lookAt(camX,camY+1+.7*k-.4*R.peek,0);
    [0,1].forEach(i=>{R.side[i]+=((near[i===me?0:1]?1:0)-R.side[i])*.15;kids[i].position.z+=((i?.62:-.62)-kids[i].position.z)*R.side[i]});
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
  render(s,c)};
})();
