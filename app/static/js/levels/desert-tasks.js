// Map 4, Task 1: inside the pyramid. Every room needs both characters: two players, or one player switching with ⇄.
// Nothing is explained: the room itself has to be read.
// The host owns progress (S) and sends it in 'st'. The old desert tasks are in git history.
(()=>{
const mine=()=>LEVELS[level].theme==='desert',host=()=>solo||!me;
const IN=60,OUT=112,BLOCK=70,SLOT=75,LEDGE=[81,87],H=2.4,STAND=90,WALL=96.6,STONES=[93.6,95.6,97.6,99.6],DOOR=101.6,CHAIN=[104,107.6],SEAL=109.6;
LEVELS[3].door=111.2;                        // the way out is the far side of the pyramid
LEVELS[3].checks.length=1;                   // every restart goes back to the very beginning
// no old wooden exit door: move it out of sight just before it is built
const oldHz=horizon;horizon=function(end,T){oldHz(end,T);if(T===THEMES.desert)LEVELS[3].door=-400};
let held=false,lad=[null,null],S,press=[0,0],sent=0,R=null,want=0,keyAt=0,climb=null,fade=1;
const shuffled=()=>{const a=[0,1,2,3];for(let i=3;i;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const fresh=()=>({bx:BLOCK,done:false,moving:false,rope:false,holder:-1,code:shuffled(),n:0,lock:false,pull:0,last:-1,open:false});
const at=(p,x,r=.8,y=0)=>Math.abs(p.x-x)<r&&Math.abs(p.y-y)<.35;
// the two characters by their own number, which stays the same when a solo player switches
const byKid=()=>me?[F,P]:[P,F];
// no bumping into each other at the face of the stone: there is room to stand side by side
window.TwinTrekBeside=nx=>mine()&&!!S&&!S.done&&F.y<.2&&F.x>S.bx-1.5&&F.x<S.bx-1&&nx>S.bx-1.9;
window.TwinTrekBlocked=(x,y)=>mine()&&!!S&&((!S.done&&y<2.2&&Math.abs(x-S.bx)<1.15)||(y<H-.3&&x>LEDGE[0]-.3&&x<LEDGE[1]+.3)||(!S.lock&&Math.abs(x-DOOR)<.65)||(!S.open&&Math.abs(x-SEAL)<.65)||(!S.rope&&y>H-.4&&x>LEDGE[1]-.85&&x<LEDGE[1]));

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
  B(W+44,8,.5,mid,3.6,-2.7,'#b49a78');
  B(W+40,24,.4,mid,19.5,-2.9,'#4a3a2a');
  B(W+44,.12,3.6,mid,.02,-.6,'#8f7a60');
  B(W+44,.7,16,mid,-.24,9.2,'#4a3b2c');
  for(let x=IN+3;x<OUT;x+=5.2)B(.8,.7,2.2,x,7.5,-1.9,'#7a6248');              // ceiling beams
  const carving=art2(1024,128,g=>{g.fillStyle='#4a2f18';g.fillRect(0,0,1024,128);g.fillStyle='#a88654';g.fillRect(0,8,1024,112);g.strokeStyle='#3a2010';for(let i=0;i<14;i++)sign(g,(i*3+1)%4,40+i*73,64,30)});
  for(let x=IN+4;x<OUT-2;x+=8.4)flat(7,.88,carving.t,x,5.4,-2.43);
  // wall torches: iron bracket, wooden shaft, oiled cloth head, living flame
  v.fires=[];
  for(const x of[63,68.5,77.5,85,91,102.8]){C(.34,.4,6.6,x+1.7,3.3,-2.25,'#9a8060');C(.55,.36,.5,x+1.7,6.7,-2.25,'#6a5236');C(.52,.62,.3,x+1.7,.15,-2.25,'#6a5236');
    B(.22,.5,.08,x,2.75,-2.4,'#2a2622',false);B(.09,.09,.35,x,2.8,-2.25,'#2a2622',false);
    C(.075,.05,.95,x,3,-2.05,'#4a2f1a').rotation.x=.18;C(.15,.11,.3,x,3.5,-1.96,'#2e2018');
    for(const y of[3.38,3.62])add(new THREE.TorusGeometry(.14,.018,6,14),L('#3a342e'),x,y,-1.96).rotation.x=Math.PI/2;
    v.fires.push(fire(o,x,3.72,-1.94,1))}
  // the end frame: the same pillar and torch on both sides, the road in the middle
  const D=111.2;
  for(const x of[D-2.6,D+2.6,D+8,D+14]){B(1.3,7.6,1,x,3.8,-2,'#c4a67c');v.fires.push(fire(o,x,3.4,-1.35,.9))}
  // 1: a great stone that only two people can shift, and the slot it drops into
  const slot=add(new THREE.PlaneGeometry(2,2.3),new THREE.MeshBasicMaterial({color:'#070504'}),SLOT,.095,-.2);slot.rotation.x=-Math.PI/2;
  for(const d of[-1.08,1.08])B(.16,.1,2.3,SLOT+d,.11,-.2,'#c4a67c');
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
  // old bones, jars and dust: this place has taken people before
  for(const[x,s]of[[65,1],[78.4,.8],[89,.9],[102.8,1]]){for(let i=0;i<6;i++)C(.03,.04,.5*s,x+rnd2(x+i)*1.2,.12,-1.7+rnd2(x*3+i)*.5,'#d8ccb0').rotation.set(rnd2(i)*3,0,1.4+rnd2(i+x));
    add(new THREE.SphereGeometry(.17*s,10,8),L('#d8ccb0'),x+1.3,.2,-1.7)}
  const jar=new THREE.LatheGeometry([[0,0],[.16,.02],[.29,.2],[.31,.38],[.22,.56],[.12,.64],[.13,.75],[.18,.78]].map(q=>new THREE.Vector2(...q)),14);
  for(const x of[62.6,79,88,110])for(let i=0;i<3;i++)add(jar,L(i%2?'#8a4a2a':'#9a5a34'),x+i*.55,.05,-1.9).scale.setScalar(1.2-i*.15);
  const n=90,pos=new Float32Array(n*3);for(let i=0;i<n;i++)pos.set([IN+rnd2(i)*W,rnd2(i+100)*6,-1.8+rnd2(i+200)*3],i*3);
  const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(pos,3));v.dust=new THREE.Points(dg,new THREE.PointsMaterial({color:'#e8c48a',size:.045,transparent:true,opacity:.55}));o.add(v.dust);
  v.lights=(LOW?[0,1]:[0,1,2,3]).map(()=>{const l=new THREE.PointLight('#ff8c30',0,12,2);o.add(l);return l});
  // the pyramid seen from outside: its front fades away as you step through the door
  v.front=new THREE.Group();world.add(v.front);v.skin=[];
  const tri=(pts,c,z)=>{const sh=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),map=masonry.clone();map.needsUpdate=true;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(1/7,1/7);
    const m=new THREE.MeshLambertMaterial({color:c,map});v.skin.push(m);add(new THREE.ShapeGeometry(sh),m,0,0,z,v.front)};
  tri([[58.4,-.3],[86,27],[99,-.3]],'#f0d4a4',1.7);tri([[99,-.3],[86,27],[114,-.3]],'#a8845c',1.69);tri([[84,25],[86,27],[88,25]],'#ffcf4a',1.72);
  plats.push({a:LEDGE[0],b:LEDGE[1],top:H,off:0,d:0,dy:0,t:'s',solid:true,m:new THREE.Group()});
  coins=coins.filter(c=>c.position.x<IN-3||c.position.x>OUT||(world.remove(c),false));
  v.lit={value:79};
  o.traverse(q=>{if(!q.isMesh)return;q.material.onBeforeCompile=sh=>{sh.uniforms.uLit=v.lit;
    sh.vertexShader='varying float ttX;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nttX=(modelMatrix*vec4(transformed,1.)).x;');
    sh.fragmentShader='uniform float uLit;varying float ttX;\n'+sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.rgb*=mix(vec3(1.),vec3(.3,.3,.37),smoothstep(uLit-5.,uLit+3.,ttX));')}});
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
  const out=P.x>58?0:1;
  if(out!==fade){fade=out;const q=curtain.style;q.transition='none';q.opacity=1;curtain.offsetHeight;q.transition='opacity 1.2s .15s';q.opacity=0}
  v.o.visible=!fade;v.front.visible=!!fade;
  const moved=Math.abs(S.bx-v.bx)>.001&&!S.done;v.bx+=(S.bx-v.bx)*Math.min(1,dt*14);
  v.block.position.set(v.bx,v.block.position.y+((S.done?-2.1:0)-v.block.position.y)*Math.min(1,dt*3),0);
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
  v.seal.visible=v.seal.position.y<4.2;
  v.chains.forEach(c=>{c.tug=Math.max(0,c.tug-dt);c.g.position.y=-Math.sin(c.tug/.3*3.14)*.4});
  v.seal.position.set(SEAL,v.seal.position.y+((S.open?4.6:S.pull*.45)-v.seal.position.y)*Math.min(1,dt*4),0);
  const to=!S.done?79:!S.rope?88.5:!S.lock?101:200,edge=v.lit.value=Math.min(to,v.lit.value+3.5*dt);   // light creeps forward
  v.torch.visible=v.torch.position.x<edge;if(!v.torch.visible)v.glow.intensity=0;
  v.fires.forEach(f=>{f.on=f.position.x<edge?Math.min(1,(f.on||0)+dt/1.8):0;f.visible=f.on>0;f.scale.setScalar(f.on||.001);f.burn(t)});   // torches catch one by one
  const a=v.dust.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*(.08+(i%5)*.03);a.setY(i,y<0?6:y)}a.needsUpdate=true;
  const near=v.fires.slice().sort((p,q)=>Math.abs(p.position.x-camX)-Math.abs(q.position.x-camX));
  v.lights.forEach((l,i)=>{const f=near[i];l.position.set(f.position.x,3.9,-1.2);l.intensity=(v.o.visible?1.25*f.on:0)+Math.sin(t*13+i*2)*.12+Math.sin(t*29+i)*.06})}

// walls and doors stop this phone's own player
function solid(px,py,dt){
  const wall=(x,half,top,open)=>{if(!open&&P.y<top&&Math.abs(P.x-x)<half){const left=px<x;P.x=x+(left?-half:half);P.vx=0;return left}};
  if(wall(S.bx,1.15,2.2,S.done)&&keys.r)P.pushing=true;
  wall(DOOR,.65,4.6,S.lock);wall(SEAL,.65,4.6,S.open);
  if(!S.rope&&P.y>H-.4&&P.x>LEDGE[1]-.85&&P.x<LEDGE[1]){P.x=LEDGE[1]-.85;P.vx=0}
  // over the top: hang on the edge, press up, knee over, stand
  if(climb){climb.t+=dt/1.4;const k=Math.min(1,climb.t),part=(a,b)=>Math.max(0,Math.min(1,(k-a)/(b-a)));
    P.y=climb.y+(H-.85-climb.y)*part(0,.4)+.7*part(.4,.75)+.15*part(.75,1);P.x=climb.x+(LEDGE[0]+.3-climb.x)*part(.6,1);P.vx=P.vy=0;if(k===1)climb=null;return}
  const inside=P.x>LEDGE[0]-.3&&P.x<LEDGE[1]+.3;
  if(inside&&P.y<H-.3){const left=px<(LEDGE[0]+LEDGE[1])/2;P.x=left?LEDGE[0]-.3:LEDGE[1]+.3;P.vx=0;
  }
  const foot=LEDGE[0]-.3;
  if(lad[me]!==null&&(keys.l||!S.rope||Math.abs(P.x-foot)>.7))lad[me]=null;        // back arrow lets go
  if(lad[me]===null&&held&&S.rope&&P.x>foot-.6&&P.x<foot+.1&&P.y<H-1.15)lad[me]=P.y;
  if(lad[me]!==null){if(held)lad[me]+=1.1*dt;P.x=foot;P.y=lad[me];P.vx=P.vy=P.buf=P.coy=0;P.on={t:'k',d:0,dy:0};
    if(P.y>=H-1.15){climb={t:0,x:foot,y:P.y};lad[me]=null}}}

// climbing body: taken from the height, so both phones show the same for both children
function climbPose(){[P,F].forEach((p,n)=>{const i=n?1-me:me,k=kids[i],top=p.y>H-1.15;
  if(p.x<LEDGE[0]-.75||p.x>LEDGE[0]+.45||p.y>H-.02||p.y<.15||(!top&&!S.rope))return;
  const [l,r,a,b]=k.limbs,set=(g,x,j)=>{g.rotation.set(x,0,0);g.joint.rotation.x=j};
  let lean=0;k.rotation.y=Math.PI/2;k.position.z=.35;
  if(!top){const q=p.y*9;k.position.x-=.2;
    [[a,1],[b,-1]].forEach(([g,d])=>set(g,-2.45+d*Math.sin(q)*.55,-.45-Math.max(0,-d*Math.sin(q))*.8));
    [[l,-1],[r,1]].forEach(([g,d])=>{const u=Math.max(0,d*Math.sin(q));set(g,-.2-u*.9,.3+u*1.2)})}
  else{const m=(p.y-H+1.15)/1.15,c=v=>Math.max(0,Math.min(1,v)),pull=c(m/.3),press=c((m-.3)/.5),up=c((m-.8)/.2);
    k.position.x-=.2*c((.7-m)/.3);lean=.55*press*(1-up);
    for(const g of[a,b])set(g,(-2.8+1.2*pull+1.2*press)*(1-up),(-.2-1.4*pull+1.5*press)*(1-up));
    set(l,-.25*(1-up),.4*(1-up));set(r,(-.25-1.5*press)*(1-up),(.4+1.6*press)*(1-up))}
  k.body.rotation.set(lean,0,0);k.body.position.set(0,(1-Math.cos(lean))*.74,-Math.sin(lean)*.74)})}

const oldBuild=build;build=function(n){oldBuild(n);R=null;if(!mine())return;S=fresh();press=[0,0];sent=0;want=0;climb=null;fade=1;held=false;lad=[null,null];R=make();LEVELS[3].door=111.2};
$('a').addEventListener('pointerdown',()=>held=true);for(const e of['pointerup','pointercancel','pointerleave'])$('a').addEventListener(e,()=>held=false);
addEventListener('keydown',e=>{if(e.key==='e')held=true});addEventListener('keyup',e=>{if(e.key==='e')held=false});addEventListener('blur',()=>held=false);
// solo: a child left on the ladder stays there
const oldRest=rest;rest=function(dt){const h=lad[1-me];if(mine()&&h!==null){F.y=F.ty=h;F.vy=0;return}oldRest(dt)};
const curtain=document.body.appendChild(document.createElement('div'));
curtain.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:1';
const oldAct=act;act=function(){if(!mine())return oldAct();if(!playing||freeze>0||climb)return;
  if(P.on&&P.on.t==='m'&&P.y>.9&&Math.abs(P.x-LEDGE[0])<1.2){climb={t:0,x:P.x,y:P.y};sfx('box');return}   // hands reach the edge
  if(host())press[me]=1;else send({t:'dtuse',level})};
const oldStep=step;step=function(dt,t){if(!mine()||!R)return oldStep(dt,t);
  const n=performance.now();
  if(playing&&host()){run(dt);press=[0,0];if(n-sent>80){sent=n;send({t:'st',dt:S,level})}}
  else if(playing&&n-keyAt>100){keyAt=n;send({t:'dtkey',r:keys.r,level})}
  const px=P.x,py=P.y;oldStep(dt,t);if(playing)solid(px,py,dt);draw(R,dt,t)};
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
    // the torch sits in the holder's right hand
    if(S.holder>=0){const hand=kids[S.holder].limbs[2].fingers;hand.updateWorldMatrix(true,false);hand.getWorldPosition(R.torch.position);R.torch.position.y+=.2;
      R.torch.rotation.z=-byKid()[S.holder].face*.15;R.glow.position.set(R.torch.position.x,R.torch.position.y+.55,R.torch.position.z+.35)}
    climbPose()}
  // inside, draw only the pyramid: no outdoor grass or sand showing through
  const hide=s===scene&&mine()&&R&&!fade?world.children.filter(q=>q!==R.o&&q.visible&&!q.isLight):[];
  hide.forEach(q=>q.visible=false);render(s,c);hide.forEach(q=>q.visible=true)};
})();
