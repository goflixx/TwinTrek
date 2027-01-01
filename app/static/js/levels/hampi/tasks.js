// Map 6: the street to the great temple. Steps: find the letter, weigh the offering, pull the god's chariot, cross the pond, feed the elephant.
// The host owns progress (S) and sends it in 'st'.
// the saved profile; inside this file S means the task state
const hampiWallet=()=>S;
(()=>{
const H=window.TwinTrekHampi,mine=()=>LEVELS[level].name==='Hampi Bazaar',host=()=>solo||!me;
const VAL=[1,2,3,5,8],POTS=[[10,-2.3],[17,2.3],[23,-2.3],[29,2.3],[35,-2.3]],RACK=[39,41,43,45,47],BRAKE=49,LOAD=53,CART=66,BASKET=91.5,PRICE=2,TOOLS=[[3.5,-1.6],[3.5,1.6]],ELE=98,LOTUS=103,PIL=[[108,-2.7],[112,-1.2],[112,1.5],[108,2.7]],GATE=132.85,NOTE=[262,294,330,392],APART=16;
let S,press=[0,0],sent=0,R=null,seen=0;
const melody=n=>{const a=[];while(a.length<n){const k=Math.random()*4|0;if(k!==a[a.length-1])a.push(k)}return a};
// one memory of Hampi in each pot that does not hold the King's letter
const NOTES=[['City of Victory','Hampi was the heart of the Vijayanagara Empire. In the 1500s, a Portuguese visitor said it seemed as large as Rome.'],
  ['The Jewel Bazaar','Travellers wrote of rubies, pearls and diamonds sold openly in these very streets.'],
  ['Stones that Sing','At the Vitthala temple, slender granite pillars ring with musical notes when gently tapped.'],
  ['Still Standing','The city fell in 1565. Yet at Virupaksha temple, by the Tungabhadra river, the lamps are still lit.']];
const fresh=()=>({swings:[0,0],nk:0,nn:0,tool:[-1,-1],msg:'',mn:0,gone:0,listen:-1,round:0,seq:melody(3),n:0,hit:0,hk:0,target:6+(Math.random()*8|0),pot:Math.random()*5|0,open:[0,0,0,0,0],read:0,w:VAL.map(()=>'rack'),brake:-1,done:false,cart:0,food:[0,0],fed:[0,0]});
const byKid=()=>me?[F,P]:[P,F],near=(p,x,r=.9,z)=>Math.abs(p.x-x)<r&&p.y<.4&&(z===undefined||Math.abs(Z[byKid().indexOf(p)]-z)<1.3);
const load=()=>VAL.reduce((s,v,k)=>s+(S.w[k]==='pan'?v:0),0);
const fedAll=()=>S.fed[0]&&S.fed[1];

function use(i){const p=byKid()[i],h=S.w.indexOf(i);
  const j=S.tool.includes(i)?-1:TOOLS.findIndex((q,j)=>S.tool[j]<0&&near(p,q[0],.9,q[1]));if(j>=0){S.tool[j]=i;sfx('box');return}
  const k=POTS.findIndex(q=>near(p,q[0],.9,q[1]));if(k>=0){if(!S.open[k]){if(!S.tool.includes(i)||S.swings[i]>=3){sfx('button');return}S.swings[i]++;S.open[k]=1}
    if(k===S.pot){S.read++;sfx('win')}else{S.nk=k-(k>S.pot?1:0);S.nn++;sfx('box')}return}
  if(!S.done){
    if(h>=0){const ok=near(p,LOAD,1.6,2.5)&&S.brake===1-i;S.w[h]=ok?'pan':'rack';sfx(ok||!near(p,LOAD,1.6,2.5)?'box':'fall');return}
    if(near(p,BRAKE,.9,-2.2)){S.brake=S.brake===i?-1:S.brake<0?i:S.brake;sfx('button');return}
    if(near(p,LOAD,1.6,2.5)&&S.brake===1-i){const q=S.w.lastIndexOf('pan');if(q>=0){S.w[q]=i;sfx('box')}return}
    const q=RACK.findIndex((x,q)=>S.w[q]==='rack'&&near(p,x,1,2.4));if(q>=0){S.w[q]=i;sfx('box')}return}
  if(!fedAll()){if(near(p,BASKET,1.2,-2.2)&&!S.fed[i]){S.food[i]=1;sfx('box')}else if(near(p,ELE-2,1.6)&&S.food[i]){S.food[i]=0;S.fed[i]=1;sfx('win')}return}
  if(S.round<1&&S.listen===1-i){const k=PIL.findIndex(q=>near(p,q[0],1.1,q[1]));if(k<0)return;S.hit++;S.hk=k;
    if(k!==S.seq[S.n]){S.n=0;S.seq=melody(3+S.round);sfx('fall')}else if(++S.n===S.seq.length){S.round++;S.n=0;S.seq=melody(3+S.round);sfx('win')}}}
function run(dt){const who=byKid();who.forEach((p,i)=>{if(press[i])use(i)});
  if(!S.done){if(S.brake>=0&&!near(who[S.brake],BRAKE,1.2,-2.2))S.brake=-1;
    if(load()===S.target){S.done=true;S.brake=-1;sfx('win')}}
  else if(S.cart<1)S.cart=Math.min(1,S.cart+dt/1.6);
  S.listen=fedAll()&&S.round<1?who.findIndex(p=>near(p,LOTUS,.9,0)):-1}

// ---------- walking in all four directions ----------
let Z=[-.7,.7],friendZ=null,cam=null,zsent=0;const zk={l:0,r:0};
const pad=document.createElement('div');pad.hidden=true;document.body.append(pad);
const pads=on=>{for(const id of['l','r'])$(id).style.visibility=on?'hidden':''};
for(const[txt,x,y,o,k]of[['▲',70,78,keys,'r'],['◀',4,10,zk,'l'],['▼',70,10,keys,'l'],['▶',136,10,zk,'r']]){const b=document.createElement('button');
  b.className='pad';b.style.cssText=`left:calc(${x}px + env(safe-area-inset-left,0px));bottom:calc(${y}px + env(safe-area-inset-bottom,0px));width:68px;height:68px;z-index:5`;
  b.innerHTML=`<svg viewBox="0 0 24 24"><path d="${{'▲':'M4 15l8-8 8 8','▼':'M4 9l8 8 8-8','◀':'M15 4l-8 8 8 8','▶':'M9 4l8 8-8 8'}[txt]}"/></svg>`;
  for(const n of['pointerdown','pointerup','pointercancel','pointerleave'])b.addEventListener(n,()=>b.classList.toggle('held',n==='pointerdown'));
  const set=v=>e=>{e.preventDefault();o[k]=v};b.addEventListener('pointerdown',set(1));for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,set(0));b.addEventListener('contextmenu',e=>e.preventDefault());pad.append(b)}
const KEY={ArrowUp:[keys,'r'],ArrowDown:[keys,'l'],ArrowLeft:[zk,'l'],ArrowRight:[zk,'r']};
for(const[ev,val]of[['keydown',1],['keyup',0]])addEventListener(ev,e=>{const m=KEY[e.key];if(!m||!mine()||!playing)return;e.preventDefault();e.stopImmediatePropagation();m[0][m[1]]=val},true);
function sideways(dt){const lim=P.x>75.6&&P.x<88||P.x>131?1.4:2.9,d=freeze>0?0:zk.r-zk.l;Z[me]=Math.max(-lim,Math.min(lim,Z[me]+d*4*dt));
  if(friendZ!==null&&!solo)Z[1-me]+=(friendZ-Z[1-me])*Math.min(1,dt*10);
  const n=performance.now();if(!solo&&n-zsent>80){zsent=n;send({t:'dtz',z:Z[me],level})}}

// ---------- the signs on screen ----------
const box=(css)=>{const e=document.createElement('div');e.style.cssText='position:fixed;z-index:4;left:50%;transform:translateX(-50%);pointer-events:none;text-align:center;font-family:Outfit,sans-serif;'+css;e.hidden=true;document.body.append(e);return e};
const leaf=box('top:12%;width:min(240px,60vw);pointer-events:auto;font-family:'IM Fell English',Georgia,serif;background:linear-gradient(#e9d39a,#cfae6c);color:#3a2008;border:3px double #6a4020;border-radius:8px;padding:8px;font-size:12px;font-weight:800');
const font=document.createElement('link');font.rel='stylesheet';font.href='https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&display=swap';document.head.append(font);
// line drawings: gopuram, gem, singing pillars, lamp by the river, balance
const ART=['M8 60h48M14 60V42h36v18M18 42l3-10h22l3 10M23 32l3-9h12l3 9M27 23q5-10 10 0M32 13V6M28 60V50q4-6 8 0v10',
  'M18 14h28l12 14-26 32L6 28zM6 28h52M18 14l6 14 8 32 8-32 6-14M24 28l8-14 8 14',
  'M8 60h48M14 60V16M22 60V16M10 16h16M42 60V26M50 60V26M38 26h16M32 14v-9l8 3M29 14a3 3 0 1 0 3 0',
  'M32 6q-9 12 0 20q9-8 0-20M18 32q14 14 28 0zM32 40v8M22 50h20M6 58q7-6 13 0t13 0t13 0t13 0',
  'M32 8v48M20 58h24M10 18h44M10 18L3 36h14zM54 18l-7 18h14zM3 36q7 8 14 0M47 36q7 8 14 0'];
const card=(title,text,art)=>`<button style="position:absolute;top:2px;right:2px;width:28px;min-width:0;margin:0;padding:2px;border:0;background:none;color:#3a2008;font-size:18px;box-shadow:none">✕</button><svg viewBox="0 0 64 64" width="54" height="54" fill="none" stroke="#6b2f0e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ART[art]}"/></svg><div style="font-size:17px">${title}</div><div style="font-weight:400;font-style:italic;font-size:14px;margin-top:4px">${text}</div>`;
const mat=c=>new THREE.MeshLambertMaterial({color:c});
const add=(geo,c,x,y,z,p)=>{const q=new THREE.Mesh(geo,typeof c==='string'?mat(c):c);q.position.set(x,y,z);p.add(q);return q};
const B=(w,h,d,x,y,z,c,p)=>add(new THREE.BoxGeometry(w,h,d),c,x,y,z,p),C=(a,b,h,x,y,z,c,p,n=14)=>add(new THREE.CylinderGeometry(a,b,h,n),c,x,y,z,p),Sp=(r,x,y,z,c,p)=>add(new THREE.SphereGeometry(r,10,8),c,x,y,z,p);
const ring=(r,t,x,y,z,c,p)=>add(new THREE.TorusGeometry(r,t,6,22),c,x,y,z,p);
const group=(x,y,z,p)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
const num=(text,size,p,x,y,z)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshBasicMaterial({map:H.tex(128,128,g=>{g.fillStyle='#f3dfb2';g.beginPath();g.arc(64,64,60,0,7);g.fill();g.fillStyle='#3a1c06';g.font='900 76px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,64,70)}),transparent:true}));q.position.set(x,y,z);q.rotation.y=-Math.PI/2;p.add(q);return q};
const banana=(p,x,y,z,a,tilt)=>{const c=new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,0,0),new THREE.Vector3(.17,.04,0),new THREE.Vector3(.27,.22,0)),g=new THREE.TubeGeometry(c,12,.055,7),v=g.attributes.position;
  for(let i=0;i<v.count;i++){const t=Math.floor(i/8)/12,o=c.getPointAt(t),k=.35+.65*Math.sin(Math.PI*(.08+t*.84));v.setXYZ(i,o.x+(v.getX(i)-o.x)*k,o.y+(v.getY(i)-o.y)*k,v.getZ(i)*k)}
  g.computeVertexNormals();const b=add(g,'#f7cf2a',x,y,z,p);b.rotation.set(0,a,tilt);Sp(.022,.27,.22,0,'#4a3414',b);Sp(.028,0,0,0,'#6d7a24',b)};
const bunch=(p,x,y,z)=>{C(.035,.045,.14,x,y+.04,z,'#5f6b22',p);for(let i=0;i<7;i++)banana(p,x,y,z,i*.9,(i%2)*.25-.15)};
function make(){const o=group(0,0,0,world),v={o};
  const clay=H.tex(256,128,g=>{g.fillStyle='#b5562f';g.fillRect(0,0,256,128);for(const[y,h,c]of[[18,6,'#f3dfb2'],[30,3,'#4a1c0c'],[82,3,'#4a1c0c'],[92,8,'#f3dfb2']]){g.fillStyle=c;g.fillRect(0,y,256,h)}
    for(let x=16;x<256;x+=32){g.fillStyle='#ffd24a';g.beginPath();g.moveTo(x,38);g.lineTo(x+12,56);g.lineTo(x,76);g.lineTo(x-12,56);g.fill();g.fillStyle='#7a1f12';g.beginPath();g.arc(x,56,5,0,7);g.fill();g.fillStyle='#f3dfb2';g.beginPath();g.arc(x+16,56,4,0,7);g.fill()}});
  v.pots=POTS.map(([x,z])=>{const g=group(x,0,z,o),body=group(0,0,0,g),m=new THREE.MeshPhongMaterial({map:clay,shininess:40});
    add(new THREE.LatheGeometry([[0,0],[.2,.02],[.38,.2],[.47,.46],[.42,.7],[.24,.88],[.2,.98],[.28,1.04]].map(a=>new THREE.Vector2(...a)),28),m,0,0,0,body);
    for(const[r,y]of[[.28,1.04],[.22,.9],[.22,.04]])ring(r,.03,0,y,0,'#ffd24a',body).rotation.x=1.57;C(.25,.25,.08,0,1.08,0,'#8e3a20',body);Sp(.08,0,1.16,0,'#ffd24a',body);
    const halo=add(new THREE.TorusGeometry(.68,.06,8,32),new THREE.MeshBasicMaterial({color:'#ffe27a',transparent:true}),0,.04,0,g);halo.rotation.x=1.57;
    const bits=group(0,0,0,g);for(let i=0;i<9;i++){const q=add(new THREE.SphereGeometry(.3,5,3,0,1.6,.7,1),m,Math.cos(i*.7)*(.3+i%3*.12),.08,Math.sin(i*.7)*(.3+i%3*.12),bits);q.rotation.set(i,i*2,i*.5)}
    const roll=C(.08,.08,.65,0,.25,0,'#f1dfae',g);roll.rotation.x=1.57;return{body,bits,roll,halo,m}});
  v.tool=TOOLS.map((_,j)=>{const g=group(0,0,0,o);C(.045,.06,.75,0,0,0,'#8a5a2c',g);B(.44,.2,.22,0,.38,0,'#6f747c',g);for(const x of[-.15,.15])B(.05,.23,.25,x,.38,0,'#e8b84a',g);C(.34,.42,.34,TOOLS[j][0],.17,TOOLS[j][1],'#9a7a5a',o,8);return g});
  const sg=add(new THREE.PlaneGeometry(2.4,.5),new THREE.MeshBasicMaterial({map:H.tex(512,108,g=>{g.fillStyle='#b3261e';g.fillRect(0,0,512,108);g.fillStyle='#fff';g.font='bold 48px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('BANANAS: 2 COINS',256,56)})}),BASKET-.2,1.75,-2.2,o);sg.rotation.y=-Math.PI/2;C(.04,.05,1.6,BASKET,.8,-2.75,'#6e4a28',o);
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
  v.ropes=group(0,0,0,o);for(const z of[-1,1]){B(5,.08,.08,CART-3,.25,z,'#c2a066',v.ropes);B(.5,.06,.9,CART-3,.03,z,'#b8261c',v.ropes)}
  v.folk=Array.from({length:8},(_,i)=>{const p=H.person(0,0,{i,a:i%2?'#e08a12':'#f1e8d8',b:'#b8261c',t:'#e08a12',hold:1});p.rotation.y=i<4?0:Math.PI;p.userData.x=CART-.8+(i%4)*.6;p.userData.z=i<4?-3.5:3.5;o.add(p);return p});
  // banana basket and the temple elephant lying across the road
  C(.6,.45,.5,BASKET,.25,-2.2,'#a8742c',o);for(let i=0;i<9;i++)bunch(o,BASKET-.3+(i%3)*.27,.5+(i%2)*.1,-2.45+Math.floor(i/3)*.25);
  v.ele=H.elephant();v.ele.position.set(ELE,-.7,0);v.ele.rotation.y=-1.57;o.add(v.ele);
  v.hand=[0,1].map(()=>{const g=group(0,0,0,o);bunch(g,0,0,0);return g});
  C(.85,.95,.1,LOTUS,.05,0,'#a87c55',o,18);for(let i=0;i<12;i++){const a=i*.524,q=Sp(.26,LOTUS+Math.cos(a)*.62,.12,Math.sin(a)*.62,'#e88a9a',o);q.scale.set(1.2,.22,.6);q.rotation.y=-a}Sp(.2,LOTUS,.16,0,'#ffd24a',o).scale.y=.4;
  v.pil=PIL.map(([x,z],k)=>{const g=group(x,0,z,o),h=2,m=mat('#c49a70');B(1,.4,1.2,0,.2,0,'#8d6a48',g);add(new THREE.CylinderGeometry(.22,.26,h,8),m,0,.4+h/2,0,g);
    for(const[a,b]of[[-.35,0],[.35,0],[0,-.35],[0,.35]])add(new THREE.CylinderGeometry(.07,.08,h,8),m,a,.4+h/2,b,g);
    for(const y of[.55,.4+h/2,.25+h])ring(.42,.05,0,y,0,'#d6a23a',g).rotation.x=1.57;B(1,.3,1.1,0,h+.55,0,'#c9a076',g);Sp(.3,0,h+.9,0,'#e8b84a',g);C(0,.12,.4,0,h+1.3,0,'#ffd24a',g);
    for(let i=0;i<10;i++){const a=i*.628;for(const[y,c]of[[.45,'#e88a9a'],[h+.72,'#1f9a8a']]){const q=Sp(.17,Math.cos(a)*.48,y,Math.sin(a)*.48,c,g);q.scale.set(1,.45,.55);q.rotation.y=-a}}
    for(const y of[1,h-.1]){ring(.37,.06,0,y,0,'#b8261c',g).rotation.x=1.57}
    for(let i=0;i<=10;i++){const z=-.55+i*.11;Sp(.07,-.57,h+.35-Math.sin(i*.314)*.3,z,i%2?'#ffd000':'#ff8a00',g)}
    for(const z of[-.42,.42]){C(.012,.012,.25,-.55,h+.25,z,'#6a4526',g,6);C(.04,.11,.16,-.55,h+.06,z,'#e8b84a',g,10)}
    const rings=[0,1,2].map(()=>{const r=add(new THREE.TorusGeometry(.7,.05,8,30),new THREE.MeshBasicMaterial({color:'#fff2a8',transparent:true,depthWrite:false}),-.6,.4+h/2,0,g);r.rotation.y=1.57;r.visible=false;return r});return{g,m,rings,ring:0}});
  v.doors=[-1,1].map(e=>{const g=group(GATE,0,e*2,o);B(.14,2.95,1.98,0,1.48,-e*.99,'#6a3a18',g);for(let y=.4;y<2.9;y+=.6)for(const q of[.4,1,1.6])Sp(.08,-.1,y,-e*q,'#ffd24a',g);return g});
  add(new THREE.PlaneGeometry(4,3),new THREE.MeshBasicMaterial({color:'#ffcf6a'}),139.5,1.5,0,o).rotation.y=-Math.PI/2;
  const fm=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  const flower=layers=>{const pos=[],col=[];const tri=(c,...v)=>{const k=new THREE.Color(c);v.forEach(q=>{pos.push(...q);col.push(k.r,k.g,k.b)})};
    layers.forEach(([n,len,w,lift,c],l)=>{for(let i=0;i<n;i++){const a=i*6.283/n+l*.4,at=(r,d,h)=>[Math.cos(a)*r-Math.sin(a)*d,h,Math.sin(a)*r+Math.cos(a)*d],o=[0,l*.012,0],L=at(len*.6,-w,lift*.5),T=at(len,0,lift),Q=at(len*.6,w,lift*.5);tri(c,o,L,T);tri(c,o,T,Q)}});
    for(let i=0;i<8;i++)tri('#ffb300',[0,.07,0],[Math.cos(i*.785)*.045,.05,Math.sin(i*.785)*.045],[Math.cos((i+1)*.785)*.045,.05,Math.sin((i+1)*.785)*.045]);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g};
  const kinds=[flower([[14,.17,.04,.02,'#ff8a00'],[11,.13,.035,.06,'#ffa600'],[8,.08,.03,.08,'#ffc400']]),flower([[6,.16,.05,.04,'#fffaf0']]),
    flower([[6,.16,.09,.06,'#c8102e'],[5,.11,.07,.09,'#e0264a']]),flower([[9,.2,.06,.07,'#f28ab0'],[7,.14,.05,.11,'#ffc0d6']])];
  v.rain=Array.from({length:180},(_,i)=>{const q=add(kinds[i%4],fm,0,0,0,o);q.visible=false;return q});v.fall=0;
  const puff=H.tex(256,128,g=>{for(const[x,y,r]of[[70,78,42],[115,58,52],[165,68,46],[200,84,30],[125,86,44]]){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,250,238,.9)');q.addColorStop(.6,'rgba(255,240,218,.45)');q.addColorStop(1,'rgba(255,235,210,0)');g.fillStyle=q;g.fillRect(0,0,256,128)}});
  v.sky=Array.from({length:12},(_,i)=>{const q=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,transparent:true,depthWrite:false,fog:false,opacity:.6+(i%3)*.15}));q.scale.set(18+(i%4)*6,7+(i%3)*2,1);o.add(q);return q});
  v.hit=0;v.nn=0;v.mn=0;v.had=[0,0];v.note=-1;v.clock=0;
  return v}
function draw(v,dt,t){const who=byKid(),ease=(a,b,k)=>a+(b-a)*Math.min(1,dt*k);
  v.pots.forEach((p,k)=>{const open=!!S.open[k],glow=.5+.5*Math.sin(t*4+k);p.body.visible=p.halo.visible=!open;p.bits.visible=open;p.roll.visible=open;p.halo.scale.setScalar(.92+glow*.16);p.halo.material.opacity=.35+glow*.6;p.m.emissive.setRGB(glow*.22,glow*.14,0)});
  v.tool.forEach((g,j)=>{const i=S.tool[j];if(i<0){g.position.set(TOOLS[j][0],.72,TOOLS[j][1]);g.scale.setScalar(1)}
    else{const f=kids[i]?.limbs[2].fingers;if(f){f.updateWorldMatrix(true,false);f.getWorldPosition(g.position)}g.scale.setScalar(.6)}g.visible=!(i>=0&&S.read)});
  // each phone pays for the bananas its own player picks up
  S.food.forEach((f,i)=>{if(f&&!v.had[i]&&(solo||i===me)){const w=hampiWallet(),c=Math.min(PRICE,w.coins);w.coins-=c;w.add-=c;save();keep();hud()}v.had[i]=f});

  if(S.read!==v.read){v.read=S.read;if(S.read){v.card=true;leaf.innerHTML=card('The King’s Letter',`The temple offering weighs <b style="font-size:26px">${S.target}</b>. Place the same weight on the royal balance.`,4);leaf.firstChild.onclick=()=>v.card=false}}
  if(S.nn!==v.nn){v.nn=S.nn;if(S.nn){const[h,text]=NOTES[S.nk];v.card=true;leaf.innerHTML=card(h,text,S.nk);leaf.firstChild.onclick=()=>v.card=false}}
  leaf.hidden=!v.card||!playing;
  const a=S.done||S.brake>=0?0:Math.max(-.16,Math.min(.16,(load()-S.target)*.04));v.beam.rotation.x=ease(v.beam.rotation.x,a,3);
  for(const[p,s]of[[v.left,-1],[v.right,1]])p.position.y=ease(p.position.y,1-s*2.5*Math.sin(v.beam.rotation.x),8);
  v.w.forEach((g,k)=>{const at=S.w[k];if(at==='rack')g.position.set(RACK[k],.14,2.4);else if(at==='pan')g.position.set(LOAD+[-.5,.1,.5,-.1,.3][k],v.right.position.y+.12,2.5+[-.4,.4,-.2,.1,-.5][k]);else{const p=who[at];g.position.set(p.x+.55,p.y+.6,Z[at])}});
  v.wheel.rotation.x=0;v.wheel.rotation.z=ease(v.wheel.rotation.z,S.brake>=0?2.4:0,5);
  const m=S.cart*S.cart*(3-2*S.cart);v.cart.position.z=-6.4*m;v.ropes.visible=!S.done;
  v.folk.forEach((p,i)=>{const moving=S.done&&S.cart<1;p.position.set(p.userData.x,Math.abs(Math.sin(t*(moving?9:4)+i))*.08,p.userData.z-(i<4?6.4:9.6)*m*(i<4?1:.7))});
  const up=fedAll();v.ele.position.y=ease(v.ele.position.y,up?0:-.7,2);v.ele.position.z=ease(v.ele.position.z,up&&v.ele.position.y>-.05?-6:0,1);
  if(S.hit!==v.hit){v.hit=S.hit;v.pil[S.hk].ring=1;tone(NOTE[S.hk],.7,'triangle',.25,NOTE[S.hk])}
  // only the child on the lotus sees and hears the song
  if(S.listen===me){v.clock+=dt;const beat=.75,cycle=S.seq.length*beat+1.6,q=v.clock%cycle,n=Math.floor(q/beat);
    if(n<S.seq.length&&q%beat<.5){const id=n+Math.floor(v.clock/cycle)*10,k=S.seq[n];if(id!==v.note){v.note=id;v.pil[k].ring=1;tone(NOTE[k],.6,'sine',.22,NOTE[k])}}}else{v.clock=0;v.note=-1}
  v.pil.forEach(p=>{p.g.position.y=ease(p.g.position.y,S.round>=1?-4.5:0,2);p.ring=Math.max(0,p.ring-dt*1.6);p.m.emissive.setRGB(p.ring*.8,p.ring*.55,p.ring*.15);
    p.rings.forEach((r,i)=>{r.visible=p.ring>0;const q=1-p.ring+i*.22;r.scale.setScalar(.6+q*1.3);r.material.opacity=p.ring*(1-i*.25)})});
  v.sky.forEach((q,i)=>q.position.set(Math.min(P.x,F.x)+62+(i%3)*7,9+(i%4)*3.2,((i*17+t*.7)%96)-48));
  const openDoor=S.round>=1&&Math.max(P.x,F.x)>122;v.doors.forEach((g,i)=>g.rotation.y=ease(g.rotation.y,openDoor?(i?1.5:-1.5):0,2));
  if(Math.min(P.x,F.x)>GATE){v.fall+=dt;v.rain.forEach((q,i)=>{q.visible=true;q.position.set(126+(i*.618%1)*13,6-((v.fall*(1.4+i%5*.25)+i*.137)%6),((i*.377%1)-.5)*7+Math.sin(t*2+i)*.2);q.rotation.set(Math.sin(t*1.5+i)*.6,t+i,.9+Math.cos(t+i)*.5)})}
  v.hand.forEach((g,i)=>{g.visible=!!S.food[i];const p=who[i];g.position.set(p.x+.45,p.y+.65,Z[i])});}

window.TwinTrekBeside=(old=>nx=>(playing&&mine())||!!old?.(nx))(window.TwinTrekBeside);
const oldFinish=finish;let ending=false;finish=function(...a){if(!mine())return oldFinish(...a);if(ending)return;ending=true;setTimeout(()=>{ending=false;oldFinish(...a)},3500)};
let drone=null,note=0,dry=false;
function music(){const on=!!R&&mine()&&playing&&hampiWallet().sound!==false&&S.listen!==me&&ac&&ac.state==='running';
  if(on&&!drone){const g=ac.createGain();g.gain.value=0;g.connect(ac.destination);const osc=(f,type,vol,out)=>{const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.value=f;a.gain.value=vol;o.connect(a);a.connect(out);o.start()};
    for(const[f,v]of[[136.1,.5],[204.15,.25],[272.2,.15]])osc(f,'sine',v,g);
    // a soft hummed "om": a buzzy voice through vowel filters, swelling slowly
    const om=ac.createGain();om.gain.value=.5;om.connect(g);for(const f of[430,820]){const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=6;b.connect(om);osc(136.1,'sawtooth',.5,b)}
    const l=ac.createOscillator(),d=ac.createGain();l.frequency.value=.12;d.gain.value=.45;l.connect(d);d.connect(om.gain);l.start();drone=g}
  if(drone)drone.gain.setTargetAtTime(on?.07:0,ac.currentTime,.8);
  if(on){const m=[272,306,344,408,459,408,344,306];tone(m[note++%8],1.8,'sine',.035,m[(note-1)%8])}}
setInterval(music,1900);
const oldBuild=build;build=function(n){if(dry){river.visible=true;dry=false}oldBuild(n);if(LEVELS[level].name==='Hampi Bazaar'){river.visible=false;dry=true}R=null;pads(mine());leaf.hidden=true;pad.hidden=!mine();zk.l=zk.r=0;Z=[-.7,.7];friendZ=null;cam=null;mark.rotation.y=mine()?1.57:0;
  flies.forEach(b=>b.scale.setScalar(mine()?0:1));leaves.forEach(l=>l.visible=!mine());clouds.forEach(c=>c.visible=!mine());if(!mine())return;S=fresh();press=[0,0];sent=0;seen=0;R=make();R.read=0};
const oldAct=act;act=function(){if(!mine())return oldAct();if(!playing||freeze>0)return;
  if(host())press[me]=1;else send({t:'dtuse',level})};
const oldStep=step;step=function(dt,t){if(!mine()||!R){if(!pad.hidden)pad.hidden=leaf.hidden=true;return oldStep(dt,t)}const n=performance.now();
  if(playing)sideways(dt);
  if(playing&&host()){run(dt);press=[0,0];if(n-sent>80){sent=n;send({t:'st',dt:S,level})}}
  const px=P.x,was=me;oldStep(dt,t);
  if(playing&&me===was)for(const[x,open]of[[CART-1.7,S.cart>=.7],[ELE-1.8,fedAll()],[GATE-.7,S.round>=1]])if(!open&&px<=x&&P.x>x){P.x=x;P.vx=0}
  // the two stay close enough to share one view
  if(playing&&me===was&&Math.abs(P.x-F.x)>APART&&Math.abs(P.x-F.x)>Math.abs(px-F.x)){P.x=px;P.vx=0}
  draw(R,dt,t)};
// one shared view, a little from the right and slightly zoomed, that always keeps both children in the picture
const gait=[0,1].map(()=>({x:0,z:0,head:1.57,ph:0}));let last=0;
function walk(dt){kids.forEach((k,i)=>{const p=i===me?P:F,g=gait[i],dx=p.x-g.x,dz=Z[i]-g.z;g.x=p.x;g.z=Z[i];k.position.z=Z[i];if(!playing||!dt)return;
    const far=Math.hypot(dx,dz),speed=far<1?far/dt:0;
    if(speed>.5){const want=Math.atan2(dx,dz);g.head+=Math.atan2(Math.sin(want-g.head),Math.cos(want-g.head))*Math.min(1,dt*12)}
    k.rotation.y=g.head;})}
const legs=[0,1].map(()=>({x:0,z:0,ph:0,ms:0,v:0}));
const oldPose=TwinTrekCharacter.pose;TwinTrekCharacter.pose=(k,i,ms,run,air,carry,s,c,y,on)=>{
  if(on&&mine()&&R){const p=i===me?P:F,g=legs[i];if(ms!==g.ms){const far=Math.hypot(p.x-g.x,Z[i]-g.z),dt=Math.max(.008,(ms-g.ms)/1000);g.v=far<1?Math.min(4.6,far/dt):0;g.ph+=Math.min(far,.2)*3.4;g.x=p.x;g.z=Z[i];g.ms=ms}
    if(!air&&g.v>.4){run=true;k.vx=g.v;k.phase=g.ph;s=Math.sin(g.ph)*.8*Math.min(1,g.v/4);c=Math.cos(g.ph)}}
  return oldPose(k,i,ms,run,air,carry,s,c,y,on)};
const render=gl.render.bind(gl);let nearWas=null;gl.render=(s,c)=>{const on=s===scene&&mine()&&R;if(on){const n=performance.now(),dt=Math.min(.1,(n-last)/1000);last=n;walk(dt);mark.position.z=Z[me];
    const lo=Math.min(P.x,F.x),gap=Math.min(Math.abs(P.x-F.x),APART+2),y=Math.max(0,P.y,F.y);
    const want=[lo-7-gap*.45,4.4+gap*.2+y*.4,lo+2+gap*.35];
    if(!cam||Math.abs(cam[0]-want[0])>25)cam=want.slice();else cam=cam.map((v,i)=>v+(want[i]-v)*.12);
    c.position.set(cam[0],cam[1],2.8);c.lookAt(cam[2],.8,-.3)}
  // on this map: zoom in a little, and cut away anything closer than the children
  if(s===scene){const near=on?5.2:nearWas??c.near,zoom=on?1.18:1;if(c.near!==near||c.zoom!==zoom){nearWas??=c.near;c.near=near;c.zoom=zoom;c.updateProjectionMatrix()}}
  render(s,c)};
// the extra buttons live only while this map is being played (also after closing it)
(function tidy(){const on=!!R&&mine()&&playing&&$('menu').hidden;if(pad.hidden===on){pad.hidden=!on;pads(on)}if(!on){zk.l=zk.r=0;leaf.hidden=true}requestAnimationFrame(tidy)})();
const oldConnect=connect;connect=function(...a){oldConnect(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(!mine()||m.level!==level)return;if(m.t==='dtz')friendZ=m.z;if(m.t==='dtuse'&&host())press[1]=1;if(m.t==='st'&&m.dt&&!host())S=m.dt})};
window.TwinTrekTask6={get S(){return S},get Z(){return Z}};
})();
