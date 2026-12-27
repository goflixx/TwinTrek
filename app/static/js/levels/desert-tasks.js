// Map 4, Task 1: inside the pyramid. Two players only, and nothing is explained: the room itself has to be read.
// The host owns progress (S) and sends it in 'st'. The old desert tasks are in git history.
(()=>{
const mine=()=>LEVELS[level].theme==='desert',host=()=>!me;
const IN=60,OUT=112,GATE=70,PLATE=[66.5,73.5],LEDGE=[81,87],H=2.6,TORCH=90,STONES=[93.6,95.6,97.6,99.6],DOOR=101.6,TWIN=[103.8,108],SEAL=109.6;
LEVELS[3].door=111.2;                        // the way out is the far side of the pyramid
let S,press=[0,0],sent=0,R=null;
const shuffled=()=>{const a=[0,1,2,3];for(let i=3;i;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const fresh=()=>({g:0,rope:false,code:shuffled(),n:0,lock:false,t:[0,0],open:false});
const at=(p,x,r=.8,y=0)=>Math.abs(p.x-x)<r&&Math.abs(p.y-y)<.35;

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

function make(){
  const o=new THREE.Group();world.add(o);
  const L=(c,map)=>new THREE.MeshLambertMaterial({color:c,map:map||null});
  const add=(geo,m,x,y,z=0,par=o)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.receiveShadow=true;par.add(q);return q};
  const B=(w,h,d,x,y,z,c='#ffffff',tex=true,par)=>add(new THREE.BoxGeometry(w,h,d),L(c,tex?tiled(Math.max(w,d),Math.max(h,d)):null),x,y,z,par);
  const C=(a,b,h,x,y,z,c,par)=>add(new THREE.CylinderGeometry(a,b,h,12),L(c),x,y,z,par);
  const flat=(w,h,tex,x,y,z,glow)=>add(new THREE.PlaneGeometry(w,h),new (glow?THREE.MeshBasicMaterial:THREE.MeshLambertMaterial)({map:tex,transparent:true}),x,y,z);
  const W=OUT-IN,mid=(IN+OUT)/2,v={o};
  // the pyramid: the hall wall, then stepped courses up to a gold capstone
  B(W,8,.5,mid,3.6,-2.7,'#c9b49a');
  for(let i=0;i<13;i++){const w=W+6-i*4.3;B(w,1.3,2.4-i*.1,mid,8.2+i*1.25,-3.4-i*.15,i%2?'#f0d7ae':'#d9bd92')}
  const cap=add(new THREE.ConeGeometry(2.6,2.6,4),new THREE.MeshPhongMaterial({color:'#e8b83a',emissive:'#4a3400',shininess:90}),mid,25.6,-5.4);cap.rotation.y=Math.PI/4;
  B(W,.12,3.6,mid,.02,-.6,'#a89274');                                          // paved floor
  B(W,.7,16,mid,-.28,9.2,'#6e563c');                                         // the foreground is stone too, not open sand
  for(const x of[IN,OUT]){for(const d of[-1,1])B(1.5,7.6,1,x+d*1.5,3.8,-2,'#e2c79c');B(5.2,1.1,1.2,x,7.6,-2,'#d2b086')}   // entrance and exit pylons
  // columns, carved bands and torches
  const carving=art2(1024,128,g=>{g.fillStyle='#6b4526';g.fillRect(0,0,1024,128);g.fillStyle='#d9b77a';g.fillRect(0,8,1024,112);g.strokeStyle='#5a3418';for(let i=0;i<14;i++)sign(g,(i*3+1)%4,40+i*73,64,30)});
  for(let x=IN+4;x<OUT-2;x+=8.4)flat(7,.88,carving.t,x,5.4,-2.43);
  v.flames=[];
  for(const x of[63,68.5,76,79.5,88.5,92,102.5,106,110]){C(.34,.4,6.6,x+1.7,3.3,-2.25,'#b99566');C(.55,.36,.5,x+1.7,6.7,-2.25,'#8a6a44');C(.52,.62,.3,x+1.7,.15,-2.25,'#8a6a44');
    C(.09,.05,.7,x,2.9,-2.3,'#5a3a22');C(.2,.1,.18,x,3.3,-2.3,'#4a3320');
    const f=add(new THREE.ConeGeometry(.17,.55,8),new THREE.MeshBasicMaterial({color:'#ffa230'}),x,3.66,-2.3);
    add(new THREE.ConeGeometry(.08,.3,6),new THREE.MeshBasicMaterial({color:'#fff2b0'}),0,-.08,.06,f);v.flames.push(f)}
  // 1: a portcullis hung on a counterweight
  v.gate=new THREE.Group();o.add(v.gate);B(.7,4.6,2.6,GATE,2.3,-.3,'#9a8468',true,v.gate);
  for(let y=.6;y<4.4;y+=.9)B(.8,.14,2.7,GATE,y,-.3,'#5a4a3a',false,v.gate);
  B(2,2.4,2.8,GATE,6.9,-.3,'#d2b086');
  v.weight=B(.8,1,.6,GATE-1.7,4.6,-1.9,'#6a6058');v.chain=B(.07,1,.07,GATE-1.7,6,-1.9,'#3a342c',false);
  v.plates=PLATE.map(x=>{B(1.9,.08,1.9,x,.1,0,'#4a3a2a',false);return B(1.5,.16,1.5,x,.19,0,'#c9a24a',false)});
  // 2: a ledge too high for one person
  const w=LEDGE[1]-LEDGE[0],cx=(LEDGE[0]+LEDGE[1])/2;
  B(w,H,2.4,cx,H/2,-.3,'#d9c09a');B(w+.3,.18,2.6,cx,H-.08,-.3,'#f0dcb4');
  v.coil=add(new THREE.TorusGeometry(.32,.09,8,20),L('#c9a864'),LEDGE[0]+1.2,H+.12,.2);v.coil.rotation.x=Math.PI/2;
  C(.08,.1,.8,LEDGE[0]+1.2,H+.4,-.5,'#5a3a22');
  v.rope=new THREE.Group();v.rope.position.set(LEDGE[0]-.12,H,.35);o.add(v.rope);
  for(let y=-.15;y>-H;y-=.22){add(new THREE.SphereGeometry(.085,8,6),L(y*100%2?'#c9a864':'#b08e4e'),0,y,0,v.rope).scale.y=1.6}
  v.stopper=B(.5,1.8,2.2,LEDGE[1]-.3,H+.9,-.3,'#8a745c');
  // 3: only the one holding the fire stays to read the wall; the other presses the stones
  B(1.9,.1,1.9,TORCH,.1,0,'#4a3a2a',false);v.tplate=B(1.5,.14,1.5,TORCH,.18,0,'#b5562e',false);
  C(.14,.2,1.1,TORCH,.55,-1.5,'#5a3a22');C(.55,.3,.35,TORCH,1.2,-1.5,'#8a6a30');
  v.fire=add(new THREE.ConeGeometry(.42,1.1,10),new THREE.MeshBasicMaterial({color:'#ffb040',transparent:true,opacity:.9}),TORCH,1.9,-1.5);
  v.mural=art2(1024,256,()=>{});flat(7.2,1.8,v.mural.t,96.6,3.5,-2.41,true);
  v.stones=STONES.map((x,k)=>{const face=art2(128,128,g=>{g.fillStyle='#b99a6e';g.fillRect(0,0,128,128);g.strokeStyle='#3c220e';sign(g,k,64,62,40)});
    const s=new THREE.Group();s.position.set(x,0,-.9);o.add(s);B(1,1.15,.7,0,.58,0,'#a88a62',true,s);
    const m=add(new THREE.PlaneGeometry(.82,.82),L('#ffffff',face.t),0,.66,.36,s);
    const lamp=add(new THREE.SphereGeometry(.1,10,8),new THREE.MeshBasicMaterial({color:'#2a2018'}),0,1.32,0,s);return{s,m,lamp,k,hit:0}});
  v.pips=[0,1,2,3].map(i=>add(new THREE.SphereGeometry(.12,10,8),new THREE.MeshBasicMaterial({color:'#2a2018'}),DOOR-.9+i*.6,5,-1));
  v.door=B(.7,4.6,2.6,DOOR,2.3,-.3,'#8a6e50');B(2,2.4,2.8,DOOR,6.9,-.3,'#d2b086');
  // 4: two hands at once, too far apart for one person
  v.twin=TWIN.map(x=>{B(2,.08,1.9,x,.1,0,'#3a2c1e',false);const p=B(1.6,.14,1.5,x,.18,0,'#2f6f9a',false);
    const orb=add(new THREE.SphereGeometry(.28,16,12),new THREE.MeshBasicMaterial({color:'#20303a'}),x,2.4,-1.7);C(.1,.16,2.1,x,1.05,-1.7,'#b08a3a');return{p,orb}});
  v.seal=B(.7,4.6,2.6,SEAL,2.3,-.3,'#b8902c',false);B(2,2.4,2.8,SEAL,6.9,-.3,'#d2b086');
  // old bones, jars and fallen sand: this place has taken people before
  for(const[x,s]of[[65,1],[78.4,.8],[89,.9],[102.8,1]]){for(let i=0;i<6;i++)C(.03,.04,.5*s,x+rnd2(x+i)*1.2,.12,-1.7+rnd2(x*3+i)*.5,'#e8dcc0').rotation.set(rnd2(i)*3,0,1.4+rnd2(i+x));
    add(new THREE.SphereGeometry(.17*s,10,8),L('#e8dcc0'),x+1.3,.2,-1.7)}
  for(const x of[62.6,75.6,88,110.4])for(let i=0;i<3;i++)add(new THREE.SphereGeometry(.3-i*.05,10,8),L('#9a5a34'),x+i*.5,.3-i*.04,-1.9).scale.y=1.3;
  const n=90,pos=new Float32Array(n*3);for(let i=0;i<n;i++)pos.set([IN+rnd2(i)*W,rnd2(i+100)*6,-1.8+rnd2(i+200)*3],i*3);
  const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(pos,3));v.dust=new THREE.Points(dg,new THREE.PointsMaterial({color:'#ffd9a0',size:.05,transparent:true,opacity:.7}));o.add(v.dust);
  v.lights=[0,1,2].slice(0,LOW?2:3).map(()=>{const l=new THREE.PointLight('#ff9a3c',0,13,2);o.add(l);return l});
  coins=coins.filter(c=>c.position.x<IN||c.position.x>OUT||(world.remove(c),false));
  plats.push({a:LEDGE[0],b:LEDGE[1],top:H,off:0,d:0,dy:0,t:'s',solid:true,m:new THREE.Group()});
  v.shown='';return v}

// ---------- the rules (host only) ----------
function run(dt){const who=[P,F];
  const held=PLATE.some(x=>who.some(p=>at(p,x)));
  S.g=Math.max(0,Math.min(1,S.g+(held?dt*1.3:-dt*2.2)));
  who.forEach((p,i)=>{S.t[i]=Math.max(0,S.t[i]-dt);if(!press[i])return;
    if(!S.rope&&p.y>H-.2&&Math.abs(p.x-LEDGE[0]-1.2)<1.1){S.rope=true;sfx('button')}
    if(!S.lock&&at(who[1-i],TORCH,.9)){const k=STONES.findIndex(x=>at(p,x));
      if(k>=0){if(k===S.code[S.n]){S.n++;sfx('button')}else{S.n=0;S.code=shuffled();sfx('fall')}if(S.n===4){S.lock=true;sfx('win')}}}
    const d=TWIN.findIndex(x=>at(p,x));if(d>=0)S.t[i]=1.2});
  const two=TWIN.every(x=>who.some((p,i)=>at(p,x)&&S.t[i]>0));
  if(S.lock&&!S.open&&two){S.open=true;sfx('win')}}

// ---------- what each phone shows ----------
function draw(v,dt,t){
  v.gate.position.y=S.g*4.4;v.weight.position.y=4.6-S.g*3.6;v.chain.scale.y=Math.max(.1,8-v.weight.position.y-2);v.chain.position.y=v.weight.position.y+.5+v.chain.scale.y/2;
  v.plates.forEach((p,i)=>p.position.y=[P,F].some(q=>at(q,PLATE[i]))?.12:.19);
  v.rope.scale.y+=((S.rope?1:.02)-v.rope.scale.y)*Math.min(1,dt*4);v.rope.visible=S.rope;v.coil.visible=!S.rope;
  v.stopper.position.y+=((S.rope?H+4:H+.9)-v.stopper.position.y)*Math.min(1,dt*2);
  const lit=at(P,TORCH,.9)||at(F,TORCH,.9),reading=at(P,TORCH,.9)&&!S.lock;     // the writing shows only to whoever stands at the fire
  v.tplate.position.y=lit?.12:.18;v.fire.visible=lit;v.fire.scale.y=1+Math.sin(t*19)*.14;
  const key=reading?S.code.join(''):'';
  if(key!==v.shown){v.shown=key;v.mural.draw(g=>{if(!key)return;S.code.forEach((k,i)=>{const x=170+i*228;g.fillStyle='rgba(40,20,6,.85)';g.fillRect(x-96,24,192,208);
      g.strokeStyle='#ffd878';g.lineWidth=6;g.strokeRect(x-96,24,192,208);g.shadowColor='#ffb020';g.shadowBlur=22;sign(g,k,x,128,62);g.shadowBlur=0})})}
  v.stones.forEach(q=>{const on=S.lock||S.code.slice(0,S.n).includes(q.k);q.lamp.material.color.set(on?'#ffd45a':lit?'#7a5a30':'#2a2018');q.s.position.y=on?-.1:0});
  v.pips.forEach((p,i)=>p.material.color.set(S.lock||i<S.n?'#ffd45a':'#2a2018'));
  v.door.position.y+=((S.lock?6.7:2.3)-v.door.position.y)*Math.min(1,dt*2);
  v.twin.forEach((w,i)=>{const on=[P,F].some(q=>at(q,TWIN[i]));w.p.position.y=on?.12:.18;w.orb.material.color.set(S.open?'#aef4ff':on?'#3aa8d8':'#20303a')});
  v.seal.position.y+=((S.open?6.7:2.3)-v.seal.position.y)*Math.min(1,dt*1.6);
  v.flames.forEach((f,i)=>f.scale.set(1,.85+Math.sin(t*15+i*2.3)*.2+Math.sin(t*23+i)*.08,1));
  const a=v.dust.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*(.08+(i%5)*.03);a.setY(i,y<0?6:y)}a.needsUpdate=true;
  const near=v.flames.slice().sort((p,q)=>Math.abs(p.position.x-camX)-Math.abs(q.position.x-camX));
  v.lights.forEach((l,i)=>{const f=near[i];l.position.set(f.position.x,3.7,-1.2);l.intensity=(camX>IN-6?1.35:0)+Math.sin(t*13+i*2)*.12})}

// walls and doors stop this phone's own player
function solid(px,py,dt){
  const wall=(x,open)=>{if(!open&&P.y<4.6&&Math.abs(P.x-x)<.65){P.x=x+(px<x?-.65:.65);P.vx=0}};
  wall(GATE,S.g>.7);wall(DOOR,S.lock);wall(SEAL,S.open);
  if(!S.rope&&P.y>H-.4&&P.x>LEDGE[1]-.85&&P.x<LEDGE[1]){P.x=LEDGE[1]-.85;P.vx=0}
  const inside=P.x>LEDGE[0]-.3&&P.x<LEDGE[1]+.3;
  if(inside&&P.y<H-.3){const left=px<(LEDGE[0]+LEDGE[1])/2;P.x=left?LEDGE[0]-.3:LEDGE[1]+.3;P.vx=0;
    if(left&&S.rope&&keys.r){P.y=py+2.4*dt;P.vy=0;if(P.y>H-.32){P.y=H;P.x=LEDGE[0]+.1}}}}

const oldBuild=build;build=function(n){oldBuild(n);R=null;if(!mine())return;S=fresh();press=[0,0];sent=0;R=make()};
const oldAct=act;act=function(){if(!mine())return oldAct();if(!playing||freeze>0)return;if(host())press[0]=1;else send({t:'dtuse',level})};
const oldStep=step;step=function(dt,t){if(!mine()||!R)return oldStep(dt,t);
  if(playing&&host()){run(dt);press=[0,0];const n=performance.now();if(n-sent>100){sent=n;send({t:'st',dt:S,level})}}
  const px=P.x,py=P.y;oldStep(dt,t);if(playing)solid(px,py,dt);draw(R,dt,t)};
const oldConnect=connect;connect=function(...a){oldConnect(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(!mine()||m.level!==level)return;if(m.t==='dtuse'&&host())press[1]=1;if(m.t==='st'&&m.dt&&!host())S=m.dt})};

// ---------- inside: dark, warm, and a lower, closer camera ----------
const render=gl.render.bind(gl);gl.render=(s,c)=>{
  if(s===scene&&mine()&&R){const k=Math.max(0,Math.min(1,(camX-IN+8)/12))*Math.max(0,Math.min(1,(OUT+10-camX)/8));
    if(k){sun.intensity*=1-.6*k;hemi.intensity*=1-.35*k;
      c.position.y-=1.7*k;c.position.z*=1-.1*k;c.lookAt(camX,camY+1+.7*k,0)}}
  render(s,c)};

// ---------- two players, always ----------
const need='The Lost Desert Kingdom needs two players. Use a private room or a public match.';
const oldCards=cards;cards=function(){oldCards();const two=LEVELS[pick]?.theme==='desert';$('solo').disabled=two;$('solo').textContent=two?'Needs 2 players':'Solo (control both)'};
const oldGo=go;go=function(n){if(solo&&LEVELS[n].theme==='desert'){playing=false;say(need);return}oldGo(n)};
cards();
})();
