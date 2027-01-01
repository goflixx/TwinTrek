// Map 6: the street to the great temple. Steps: find the letter, weigh the offering, pull the god's chariot, cross the pond, feed the elephant.
// The host owns progress (S) and sends it in 'st'.
(()=>{
const H=window.TwinTrekHampi,mine=()=>LEVELS[level].name==='Hampi Bazaar',host=()=>solo||!me;
const VAL=[1,2,3,5,8],POTS=[[10,-2.3],[17,2.3],[23,-2.3],[29,2.3],[35,-2.3]],RACK=[39,41,43,45,47],BRAKE=49,LOAD=53,CART=66,BASKET=91.5,ELE=98;
let S,press=[0,0],sent=0,R=null,seen=0;
const fresh=()=>({target:6+(Math.random()*8|0),pot:Math.random()*5|0,open:[0,0,0,0,0],read:0,w:VAL.map(()=>'rack'),brake:-1,done:false,cart:0,food:[0,0],fed:[0,0]});
const byKid=()=>me?[F,P]:[P,F],near=(p,x,r=.9)=>Math.abs(p.x-x)<r&&p.y<.4;
const load=()=>VAL.reduce((s,v,k)=>s+(S.w[k]==='pan'?v:0),0);
const fedAll=()=>S.fed[0]&&S.fed[1];

function use(i){const p=byKid()[i],h=S.w.indexOf(i);
  const k=POTS.findIndex(q=>near(p,q[0]));if(k>=0){S.open[k]=1;if(k===S.pot){S.read++;sfx('win')}else sfx('box');return}
  if(!S.done){
    if(h>=0){const ok=near(p,LOAD,1.6)&&S.brake===1-i;S.w[h]=ok?'pan':'rack';sfx(ok||!near(p,LOAD,1.6)?'box':'fall');return}
    if(near(p,BRAKE)){S.brake=S.brake===i?-1:S.brake<0?i:S.brake;sfx('button');return}
    if(near(p,LOAD,1.6)&&S.brake===1-i){const q=S.w.lastIndexOf('pan');if(q>=0){S.w[q]=i;sfx('box')}return}
    const q=RACK.findIndex((x,q)=>S.w[q]==='rack'&&near(p,x,1));if(q>=0){S.w[q]=i;sfx('box')}return}
  if(!fedAll()){if(near(p,BASKET,1.2)&&!S.fed[i]){S.food[i]=1;sfx('box')}else if(near(p,ELE-2,1.6)&&S.food[i]){S.food[i]=0;S.fed[i]=1;sfx('win')}}}
function run(dt){const who=byKid();who.forEach((p,i)=>{if(press[i])use(i)});
  if(!S.done){if(S.brake>=0&&!near(who[S.brake],BRAKE,1.2))S.brake=-1;
    if(load()===S.target){S.done=true;S.brake=-1;sfx('win')}}
  else if(S.cart<1&&who.every(p=>near(p,CART-3,2)))S.cart=Math.min(1,S.cart+dt/7)}

// ---------- the signs on screen ----------
const box=(css)=>{const e=document.createElement('div');e.style.cssText='position:fixed;z-index:4;left:50%;transform:translateX(-50%);pointer-events:none;text-align:center;font-family:Outfit,sans-serif;'+css;e.hidden=true;document.body.append(e);return e};
const goal=box('top:calc(44px + env(safe-area-inset-top,0px));max-width:80vw;background:#2a1a10e0;color:#ffe6b8;border:1px solid #e8b84a;border-radius:10px;padding:6px 14px;font-size:14px;font-weight:600');
const leaf=box('top:24%;width:min(440px,84vw);background:linear-gradient(#e9d39a,#cfae6c);color:#3a2008;border:6px double #6a4020;border-radius:8px;padding:18px;font-size:18px;font-weight:800');
function hint(){if(!S.read)return 'Find the royal letter: open the brass pots along the street with ✋';
  if(!S.done)return `Put exactly ${S.target} on the right pan (now ${load()}). One friend holds the wheel ✋, the other carries the stones ✋`;
  if(S.cart<1)return 'The god’s chariot blocks the road. Both stand on the ropes to pull it aside';
  if(P.x<88&&!fedAll())return 'Jump across the temple pond';
  if(!fedAll())return 'The elephant is hungry. Each of you: take bananas ✋ and give them ✋';
  return 'Walk together into the great temple'}

// ---------- the things that move ----------
const mat=c=>new THREE.MeshLambertMaterial({color:c});
const add=(geo,c,x,y,z,p)=>{const q=new THREE.Mesh(geo,typeof c==='string'?mat(c):c);q.position.set(x,y,z);p.add(q);return q};
const B=(w,h,d,x,y,z,c,p)=>add(new THREE.BoxGeometry(w,h,d),c,x,y,z,p),C=(a,b,h,x,y,z,c,p,n=14)=>add(new THREE.CylinderGeometry(a,b,h,n),c,x,y,z,p),Sp=(r,x,y,z,c,p)=>add(new THREE.SphereGeometry(r,10,8),c,x,y,z,p);
const ring=(r,t,x,y,z,c,p)=>add(new THREE.TorusGeometry(r,t,6,22),c,x,y,z,p);
const group=(x,y,z,p)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
const num=(text,size,p,x,y,z)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshBasicMaterial({map:H.tex(128,128,g=>{g.fillStyle='#f3dfb2';g.beginPath();g.arc(64,64,60,0,7);g.fill();g.fillStyle='#3a1c06';g.font='900 76px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,64,70)}),transparent:true}));q.position.set(x,y,z);q.rotation.y=-Math.PI/2;p.add(q);return q};
function make(){const o=group(0,0,0,world),v={o};
  v.pots=POTS.map(([x,z])=>{const g=group(x,0,z,o);Sp(.42,0,.4,0,'#b8863c',g);C(.2,.26,.24,0,.82,0,'#a8742c',g);const r=ring(.22,.05,0,.94,0,'#ffd24a',g);r.rotation.x=1.57;const lid=C(.24,.28,.14,0,1.02,0,'#c0392b',g);const roll=C(.07,.07,.6,0,1.15,0,'#e9d39a',g);roll.rotation.x=1.57;return{g,lid,roll}});
  // the great balance, across the street so both pans face the walkers
  for(const z of[-4,4])H.pillar(o,LOAD,z,4.6);B(.5,.4,8.8,LOAD,4.8,0,'#c9a076',o);for(let z=-4;z<=4;z+=.8)Sp(.14,LOAD,5.12,z,'#e8b84a',o);
  v.beam=group(LOAD,4.2,0,o);B(.24,.22,5.4,0,0,0,'#7a4a24',v.beam);for(let z=-2.4;z<=2.4;z+=.8)B(.3,.28,.1,0,0,z,'#d6a23a',v.beam);
  const pan=z=>{const g=group(LOAD,1,z,o);C(1.05,.75,.22,0,0,0,'#b8862c',g,24);const r=ring(1.05,.07,0,.12,0,'#ffd24a',g);r.rotation.x=1.57;
    for(const[a,b]of[[-.9,0],[.9,0],[0,-.9],[0,.9]])for(let i=1;i<14;i++){const f=i/14;ring(.06,.017,a*(1-f),.1+3.1*f,b*(1-f),'#d6a23a',g).rotation.y=i%2*1.57}return g};
  v.left=pan(-2.5);v.right=pan(2.5);B(.8,.7,1,0,.46,0,'#7a2a1a',v.left);for(const z of[-.35,0,.35])B(.84,.74,.09,0,.46,z,'#e8b84a',v.left);for(let i=0;i<10;i++)Sp(.12,-.5+(i%2)*.1,.2,-.7+i*.15,i%3?'#ffd24a':'#d8304a',v.left);
  num('?',.7,v.left,-.45,1.2,0);
  v.w=VAL.map((n,k)=>{const g=group(0,0,0,o),r=.28+n*.025,h=.4+n*.05;C(r*.8,r,h,0,h/2,0,'#6a605a',g);ring(r*.4,.045,0,h+r*.35,0,'#ffd24a',g).rotation.y=1.57;num(n,r*1.6,g,-r-.03,h*.55,0);return g});
  RACK.forEach(x=>B(1.1,.14,1,x,.07,2.4,'#8d6a48',o));
  B(.35,1.4,.35,BRAKE,.7,-2.2,'#6a4526',o);v.wheel=group(BRAKE-.25,1.4,-2.2,o);v.wheel.rotation.y=1.57;ring(.6,.08,0,0,0,'#8a5a30',v.wheel);for(let i=0;i<4;i++)B(1.2,.09,.09,0,0,0,'#7a4a24',v.wheel).rotation.z=i*.785;
  // the god's chariot, standing across the road
  v.cart=group(CART,0,0,o);const c=v.cart;B(2.4,1,4.6,0,1.1,0,'#8a4a24',c);for(let z=-2;z<=2;z+=.5){C(.09,.11,.8,-1.24,1.1,z,'#e8b84a',c,8);Sp(.13,-1.24,1.65,z,'#ffd24a',c)}
  for(const z of[-1.7,1.7]){const w=ring(.85,.18,-1.35,.9,z,'#5a3a20',c);w.rotation.y=1.57;for(let i=0;i<4;i++){const s=B(.1,1.7,.12,-1.35,.9,z,'#a8742c',c);s.rotation.x=i*.785}}
  for(let i=0;i<5;i++){const w=3.6-i*.6,y=2+i*.75;for(const a of[-1,1])for(const b of[-1,1])C(.07,.07,.6,a*w*.22,y,b*w*.42,'#e8b84a',c,8);B(w*.6,.18,w,0,y+.38,0,i%2?'#b8261c':'#e08a12',c);for(let z=-w/2;z<=w/2;z+=.35)Sp(.08,-w*.3,y+.24,z,'#ffd000',c)}
  Sp(.5,0,6,0,'#ffd24a',c);C(0,.2,.8,0,6.7,0,'#ffd24a',c);Sp(.3,-.6,2.5,0,'#ffb12a',c);ring(.55,.07,-.6,2.5,0,'#ffd24a',c).rotation.y=1.57;
  for(const z of[-1,1]){B(5,.08,.08,CART-3,.25,z,'#c2a066',o);B(.5,.06,.9,CART-3,.03,z,'#b8261c',o)}
  v.folk=Array.from({length:8},(_,i)=>{const p=H.person(0,0,{i,a:i%2?'#e08a12':'#f1e8d8',b:'#b8261c',t:'#e08a12',hold:1});p.rotation.y=i<4?0:Math.PI;p.userData.x=CART-.8+(i%4)*.6;p.userData.z=i<4?-3.3:3.3;o.add(p);return p});
  // banana basket and the temple elephant lying across the road
  C(.6,.45,.5,BASKET,.25,-2.2,'#a8742c',o);for(let i=0;i<14;i++){const b=ring(.18,.06,BASKET-.3+(i%5)*.15,.55+(i%3)*.08,-2.2+(i%4)*.1-.15,'#ffd81a',o);b.rotation.set(1,i,0)}
  v.ele=H.elephant();v.ele.position.set(ELE,-.7,0);v.ele.rotation.y=-1.57;o.add(v.ele);
  v.hand=[0,1].map(()=>{const g=group(0,0,0,o);for(let i=0;i<3;i++)ring(.17,.06,0,i*.08,0,'#ffd81a',g).rotation.x=1.2;return g});
  return v}
function draw(v,dt,t){const who=byKid(),ease=(a,b,k)=>a+(b-a)*Math.min(1,dt*k);
  v.pots.forEach((p,k)=>{p.lid.position.x=S.open[k]?.5:0;p.lid.position.y=S.open[k]?.75:1.02;p.roll.visible=!!S.open[k]&&k===S.pot});
  if(S.read!==v.read){v.read=S.read;if(S.read)seen=performance.now()+6000}
  leaf.hidden=performance.now()>seen||!playing;if(!leaf.hidden)leaf.innerHTML=`ರಾಜಪತ್ರ · The King’s Letter<div style="font-size:15px;margin:8px">The temple offering weighs</div><div style="font-size:64px">${S.target}</div><div style="font-size:15px">Place the same weight on the royal balance.</div>`;
  const a=S.done||S.brake>=0?0:Math.max(-.16,Math.min(.16,(load()-S.target)*.04));v.beam.rotation.x=ease(v.beam.rotation.x,a,3);
  for(const[p,s]of[[v.left,-1],[v.right,1]])p.position.y=ease(p.position.y,1-s*2.5*Math.sin(v.beam.rotation.x),8);
  v.w.forEach((g,k)=>{const at=S.w[k];if(at==='rack')g.position.set(RACK[k],.14,2.4);else if(at==='pan')g.position.set(LOAD+[-.5,.1,.5,-.1,.3][k],v.right.position.y+.12,2.5+[-.4,.4,-.2,.1,-.5][k]);else{const p=who[at];g.position.set(p.x+.55,p.y+.6,at?.8:-.8)}});
  v.wheel.rotation.x=0;v.wheel.rotation.z=ease(v.wheel.rotation.z,S.brake>=0?2.4:0,5);
  v.cart.position.z=ease(v.cart.position.z,S.cart*8.5,6);
  v.folk.forEach((p,i)=>p.position.set(p.userData.x,Math.abs(Math.sin(t*5+i))*.08,p.userData.z+v.cart.position.z*(i<4?.4:.6)));
  const up=fedAll();v.ele.position.y=ease(v.ele.position.y,up?0:-.7,2);v.ele.position.z=ease(v.ele.position.z,up&&v.ele.position.y>-.05?6:0,1);
  v.hand.forEach((g,i)=>{g.visible=!!S.food[i];const p=who[i];g.position.set(p.x+.45,p.y+.65,i?.8:-.8)});
  goal.hidden=!playing;const h=hint();if(goal.textContent!==h)goal.textContent=h}

window.TwinTrekBeside=(old=>nx=>(playing&&mine())||!!old?.(nx))(window.TwinTrekBeside);
// on this map the two arrows mean walk forward and back
const arrows=on=>{for(const id of['l','r'])$(id).querySelector('svg').style.transform=on?'rotate(-90deg)':''};
for(const[ev,val]of[['keydown',1],['keyup',0]])addEventListener(ev,e=>{if(!mine())return;if(e.key==='ArrowUp')keys.r=val;if(e.key==='ArrowDown')keys.l=val});
const oldBuild=build;build=function(n){oldBuild(n);R=null;arrows(mine());goal.hidden=leaf.hidden=true;mark.rotation.y=mine()?1.57:0;
  flies.forEach(b=>b.scale.setScalar(mine()?0:1));leaves.forEach(l=>l.visible=!mine());if(!mine())return;S=fresh();press=[0,0];sent=0;seen=0;R=make();R.read=0};
const oldAct=act;act=function(){if(!mine())return oldAct();if(!playing||freeze>0)return;if(host())press[me]=1;else send({t:'dtuse',level})};
const oldStep=step;step=function(dt,t){if(!mine()||!R){if(!goal.hidden)goal.hidden=leaf.hidden=true;return oldStep(dt,t)}const n=performance.now();
  if(playing&&host()){run(dt);press=[0,0];if(n-sent>80){sent=n;send({t:'st',dt:S,level})}}
  const px=P.x;oldStep(dt,t);
  if(playing)for(const[x,open]of[[CART-1.7,S.cart>=1],[ELE-1.8,fedAll()]])if(!open&&px<=x&&P.x>x){P.x=x;P.vx=0}
  draw(R,dt,t)};
// the camera walks behind this phone's own child
const render=gl.render.bind(gl);gl.render=(s,c)=>{if(s===scene&&mine()&&R){kids[0].position.z=-.8;kids[1].position.z=.8;mark.position.z=me?.8:-.8;
    const y=Math.max(0,P.y);c.position.set(P.x-6.2,3.5+y*.5,0);c.lookAt(P.x+5,1.2+y*.3,0)}render(s,c)};
const oldConnect=connect;connect=function(...a){oldConnect(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(!mine()||m.level!==level)return;if(m.t==='dtuse'&&host())press[1]=1;if(m.t==='st'&&m.dt&&!host())S=m.dt})};
window.TwinTrekTask6={get S(){return S}};
})();
