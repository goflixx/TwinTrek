// Task 1: The Water Caravan. Guide = player 0, operator = player 1. Each sees clues the other cannot.
window.TwinTrekCaravan=(()=>{
const HINT=['Guide: ✋ beside the camel to tie the rope','Sun lock: only the Guide sees the answer. Operator: ✋ on drum pads, then the bell',
 'Storm: only the Operator sees gusts coming. Guide: STOP when warned, or water spills','Bridge: only the Guide sees the level gauge. Operator: step on and off the winch',
 'Linked lock: only the Operator sees the answer. Guide: each drum also turns the next one','Guide: tie the rope again (✋), lead to the carpet. Both stand on it'];
const M=(g,c,x,y,z=0,par=world,e)=>{const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:c,emissive:e||'#000'}));m.position.set(x,y,z);par.add(m);return m};
const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d),ball=r=>new THREE.SphereGeometry(r,12,9),ring=(r,w)=>new THREE.TorusGeometry(r,w,6,14);
const J=(par,x,y,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);par.add(g);return g};
const floor=x=>{const q=LEVELS[level].p.find(q=>q.t==='g'&&x>=q.a&&x<=q.b);return q?surf(q,x):0};
const near=(p,x,r=.75)=>Math.abs(p.x-x)<r&&p.y<floor(x)+1;
const Z=-1.1,GOLD='#e8b83a',INK='#1c1a3a';
// five signs that are easy to say aloud: ball, spike, block, ring, gem
const SIGN=[()=>ball(.27),()=>new THREE.ConeGeometry(.25,.6,10),()=>B(.42,.42,.42),()=>ring(.24,.08),()=>new THREE.OctahedronGeometry(.35)];
const TONE=['#ff6a3a','#7ae04a','#3ac8ff','#d86aff','#ffe23a'];
function sign(x,y,z){const g=J(world,x,y,z);SIGN.forEach((f,i)=>M(f(),TONE[i],0,0,0,g,'#222'));return g}
const show=(g,n)=>g.children.forEach((m,i)=>m.visible=i===n);
// clockwork caravan camel: indigo hide, brass joints, a glass water vessel on its back
function camel(){const root=J(world,0,0,Z),body=J(root,0,1.3);const hull=M(ball(.55),'#3b3a78',0,0,0,body);hull.scale.set(1.5,.8,.75);
 M(B(.9,.12,.95),'#b8323a',-.05,.4,0,body);for(let i=0;i<5;i++)M(new THREE.ConeGeometry(.06,.2,6),GOLD,-.45+i*.2,.24,.5,body).rotation.x=Math.PI;
 const legs=[[.5,.24],[.5,-.24],[-.5,.24],[-.5,-.24]].map(([x,z])=>{const hip=J(body,x,-.15,z);M(B(.14,.6,.14),'#3b3a78',0,-.3,0,hip);M(ball(.11),GOLD,0,-.6,0,hip);const knee=J(hip,0,-.6);M(B(.09,.52,.09),'#8a7ad0',0,-.27,0,knee);M(B(.24,.09,.18),GOLD,.04,-.54,0,knee);return{hip,knee}});
 const neck=J(body,.68,.1);for(let i=0;i<4;i++)M(ball(.17-i*.015),i%2?GOLD:'#3b3a78',0,.15+i*.23,0,neck);
 const head=J(neck,0,1);M(B(.5,.24,.24),'#3b3a78',.16,0,0,head);for(const z of[-.13,.13]){M(ball(.05),'#7ff',.2,.06,z,head,'#2aa');M(new THREE.ConeGeometry(.07,.26,6),GOLD,-.02,.2,z*.7,head)}
 M(ring(.36,.04),GOLD,-.1,.78,0,body);const water=M(ball(.3),'#35e0e8',-.1,.78,0,body,'#0a6a70');
 return{root,body,legs,neck,head,water,phase:0,x:null,yaw:0,sit:1}}
const roll=()=>[0,1,2].map(()=>1+Math.random()*4|0);
function make(v,S){S.k={s:0,x:4,face:1,st:'idle',held:false,water:100,d:[0,0,0],code:roll(),w:0,b:0,fail:0};v.x=37;v.cam=camel();
 v.rope=Array.from({length:14},(_,i)=>M(B(1,.09,.09),i%2?GOLD:'#b8323a',0,0));
 const pad=(x,c)=>M(new THREE.CylinderGeometry(.55,.65,.14,6),c,x,floor(x)+.06);
 v.lockA=[7.5,9.5,11.5].map(x=>[pad(x,'#3a8ad0'),sign(x,floor(x)+2.3,-1.6)]);v.bellA=pad(13.2,GOLD);
 v.lockB=[32.8,34.2,35.6].map(x=>[pad(x,'#d06a3a'),sign(x,floor(x)+2.3,-1.6)]);v.bellB=pad(36.6,GOLD);
 v.keyA=[0,1,2].map(i=>sign(9+i,floor(10)+3.7,-1.6));v.keyB=[0,1,2].map(i=>sign(33+i,floor(34)+3.7,-1.6));
 v.gates=[15,32].map(x=>{const g=J(world,x,floor(x),-1.5);M(B(.5,2.6,1.4),INK,0,1.3,0,g);M(ring(.45,.1),GOLD,0,1.7,.75,g);M(ball(.22),'#ff8a2a',0,1.7,.75,g,'#a40');return g});
 v.devils=[17.5,20,22.5].map(x=>{const g=J(world,x,floor(x),-1.4);for(let i=0;i<6;i++)M(ring(.15+i*.13,.05),'#e8c890',0,.2+i*.35,0,g).rotation.x=Math.PI/2;return g});
 v.flag=M(new THREE.OctahedronGeometry(.45),'#f33',19,floor(19)+3.6,-1,world,'#800');
 v.winch=pad(22.6,'#8a5ad0');v.ribs=Array.from({length:12},(_,i)=>M(B(.4,.16,1.3),i%2?'#efe2c4':'#c9b490',24.25+i*.5,floor(24.25+i*.5),Z));
 M(B(.12,2,.12),INK,27,floor(27)+2.8,-1.8);v.zone=M(B(.4,.6,.1),'#3e6',27,floor(27)+2.94,-1.75,world,'#062');v.needle=M(B(.7,.1,.1),'#fff',27,0,-1.6,world,'#666');
 M(B(4.2,.08,2),'#5a2a80',35,floor(35)+.05,-.5);return v}
function spill(c,n){c.water-=n;if(c.water>0)return;c.water=100;c.fail++;c.code=roll();c.d=[0,0,0];c.b=0;c.w=0;if(c.s===2)c.x=15.6;if(c.s===3)c.x=23;c.held=false;sfx('fall')}
function run(S,v,who,press,dt){const c=S.k,[g,o]=who;if(gone&&!solo)return false;
 const gap=g.x-c.x;c.st='idle';c.b=Math.max(0,Math.min(1,c.b+(near(o,22.6)?dt*.4:-dt*.25)-(c.s===3&&c.x>24?dt*.1:0)));
 const next=()=>{c.s++;sfx('button')};
 if(c.s===1||c.s===4){const A=c.s===1,i=A?0:1,pads=A?v.lockA:v.lockB,bell=A?v.bellA:v.bellB,p=who[A?1:0];
  if(press[A?1:0]){const k=pads.findIndex(q=>near(p,q[0].position.x,.6));
   if(k>=0){c.d[k]=(c.d[k]+1)%5;if(!A)c.d[(k+1)%3]=(c.d[(k+1)%3]+1)%5;sfx('coin')}
   else if(near(p,bell.position.x)){if(c.d.every((n,j)=>n===c.code[j])){next();c.code=roll();c.d=[0,0,0]}else{sfx('fall');spill(c,25)}}}
  return false}
 if(!c.held){if(press[0]&&Math.abs(gap)<1.8){c.held=true;if(!c.s)next();else sfx('coin')}return false}
 if(Math.abs(gap)>8){c.held=false;return false}
 let dir=0;if(Math.abs(gap)>5.5){c.st='pull';dir=-Math.sign(gap)*.4}else if(Math.abs(gap)>4)c.st='brace';else if(Math.abs(gap)>1.6){c.st='walk';dir=c.face=Math.sign(gap)}
 const max=c.s<2?13.9:c.s<5?31:34.8;let nx=Math.max(3,Math.min(max,c.x+dir*dt*1.4));
 if(c.s===3&&c.x>24&&c.x<30&&c.b<.1)nx=c.x;
 const moving=Math.abs(nx-c.x)>.001;c.x=nx;
 if(c.s===2){c.w=(c.w+dt)%6;if(c.w>4.7&&moving)spill(c,30*dt);if(c.x>23){next();c.b=0}}
 else if(c.s===3){if(moving&&c.x>24&&c.x<30&&(c.b<.42||c.b>.72))spill(c,16*dt);if(c.x>30.9){next();c.held=false;c.water=Math.min(100,c.water+20)}}
 return c.s===5&&c.x>34.4&&who.every(p=>p.x>32.9)}
let told='';
function draw(S,v,who,dt,t,done){const c=S.k,k=v.cam,sees=r=>solo||me===r,[g]=who;
 const want=done?34.8:c.x;if(k.x===null)k.x=want;const old=k.x;k.x+=(want-k.x)*Math.min(1,dt*10);
 const moved=Math.abs(k.x-old),walk=moved>dt*.15,st=done?'kneel':c.st,ease=(a,b,r=6)=>a+(b-a)*Math.min(1,dt*r);k.phase+=moved*4.2;
 k.sit=ease(k.sit,c.s===0||done?1:0,2.5);k.yaw=ease(k.yaw,c.face>0?0:Math.PI,4);k.root.position.set(k.x,floor(k.x),Z);k.root.rotation.y=k.yaw;
 k.body.position.y=1.3-k.sit*.75+(walk?Math.abs(Math.cos(k.phase))*.05:0);k.body.rotation.z=ease(k.body.rotation.z,st==='pull'||st==='brace'?.14:0);
 k.legs.forEach((l,i)=>{const s=walk?Math.sin(k.phase+(i===0||i===3?0:Math.PI)):0;l.hip.rotation.z=ease(l.hip.rotation.z,k.sit>.5?1.35:s*.4,12);l.knee.rotation.z=ease(l.knee.rotation.z,k.sit>.5?-2.6:-Math.max(0,s)*.6,12)});
 k.neck.rotation.z=ease(k.neck.rotation.z,st==='pull'?.3:-.55+Math.sin(t*1.4)*.05,4);k.head.rotation.z=-k.neck.rotation.z*.8;
 k.water.scale.setScalar(.25+.75*c.water/100);
 const tied=c.held&&!done,nose=k.x+(c.face>0?1.3:-1.3),end=k.root.position.y+k.body.position.y+.8,gap=Math.abs(g.x-k.x),sag=Math.max(0,1-gap/4.5);
 v.rope.forEach((r,i)=>{const at=u=>[g.x+(nose-g.x)*u,g.y+.8+(end-g.y-.8)*u-Math.sin(u*Math.PI)*sag],a=at(i/14),b=at((i+1)/14),dx=b[0]-a[0],dy=b[1]-a[1];
  r.visible=tied;r.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,-.5);r.scale.x=Math.hypot(dx,dy);r.rotation.z=Math.atan2(dy,dx);r.material.emissive.set(gap>4?'#900':'#000')});
 [[v.lockA,v.keyA,1,0],[v.lockB,v.keyB,4,1]].forEach(([lock,key,s,seer],n)=>{const open=done||c.s>s;
  lock.forEach(([,d],i)=>{show(d,open?-1:c.s===s?c.d[i]:0);d.rotation.y=t});key.forEach((d,i)=>show(d,c.s===s&&sees(seer)?c.code[i]:-1));
  v.gates[n].position.y=ease(v.gates[n].position.y,floor(n?32:15)-(open?2.7:0),3)});
 const storm=c.s===2&&!done;v.devils.forEach((d,i)=>{d.visible=storm&&c.w>4.7;d.rotation.y=t*14+i});
 v.flag.visible=storm&&c.w>3.5&&sees(1);v.flag.rotation.y=t*6;
 const gauge=c.s===3&&sees(0);v.needle.visible=v.zone.visible=gauge;v.needle.position.y=floor(27)+1.8+c.b*2;
 v.ribs.forEach((r,i)=>r.position.y=floor(r.position.x)+.05+(c.s===3?Math.sin(t*2+i*.6)*.06:0));
 const key=c.s+':'+c.fail;
 if(playing&&!done&&key!==told&&P.x<38){const failed=told&&told.split(':')[1]!=c.fail;told=key;toast((failed?'The water ran out! Try again. ':'')+HINT[c.s])}}
return{make,run,draw,reset(){told=''}}})();
// Map 4 tasks. The host owns progress (S) and sends it in 'st'.
(()=>{
const mine=()=>LEVELS[level].theme==='desert',host=()=>solo||!me,H=3.4;
const TASKS=[
 ['Camel Caravan',37,'caravan',''],
 ['Shifting Sands',45,'lift','One holds the anchor, the other rides the sand. Then swap.'],
 ['Ancient Tortoise',78,'lead','Press ✋ at the bush for food. Friend holds the gate plate.'],
 ['Crocodile Passage',102,'lift','One holds the water gate, the other rides the log.'],
 ['Rope Elevator',122,'lift','One holds the winch, the other rides up and over.'],
 ["Eagle's Sky Bridge",146,'lift','One signals the eagle, the other rides the bridge it carries.'],
 ['Water Restoration',200,'valves','Open all three valves before any closes. Each valve has its owner.'],
 ['Windmill Storm',261,'wind','One holds the brake while the other crosses. Then swap.'],
 ['Final Temple',341,'mirrors','Turn your coloured mirrors with ✋ until light reaches the sun door.']];
const TINT=['#d06a3a','#3a8ad0'];
let S,views,press,told,sent;
const M=(g,c,x,y,z=0,par=world)=>{const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);par.add(m);return m};
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(r,h)=>new THREE.CylinderGeometry(r,r,h,14);
const floor=x=>{const q=LEVELS[level].p.find(q=>q.t==='g'&&x>=q.a&&x<=q.b);return q?surf(q,x):0};
const pad=(x,c='#e8c84a')=>M(cyl(.6,.1),c,x,floor(x)+.05);
const on=(p,m)=>Math.abs(p.x-m.position.x)<.8&&p.y<m.position.y+.8;
function animal(type,x,y){const a=window.TwinTrekDesertAnimals.add(type,world,{x0:x,x1:x+1,y,z:-1.3,scale:.8});a.held=true;
  return(nx,t,move,dir=1,ny)=>{a.root.visible=true;if(move)a.pose(a,t);a.root.position.set(nx,ny??floor(nx),-1.3);a.root.rotation.y=dir>0?0:Math.PI}}
function make(k,name,x,type){const y=floor(x),v={x,y,type,name,pads:[]};
 if(type==='caravan'){window.TwinTrekCaravan.reset();return window.TwinTrekCaravan.make(v,S)}
 if(type==='lead'){v.start=x-11;v.goal=x-2;v.gates=[x-7,x-3.5];v.pads=v.gates.map(g=>pad(g-1.3));
   v.doors=v.gates.map(g=>M(box(.25,2,1.4),'#8a5a2a',g,y+1,-1.6));v.move=animal(k?'tortoise':'camel',v.start,y);
   if(k)v.bush=M(new THREE.SphereGeometry(.6,10,8),'#4f8a28',x-9,floor(x-9)+.5,-1);
   v.rope=M(box(1,.05,.05),'#e8d08a',0,y+1,-.8)}
 if(type==='lift'){v.pads=[pad(x-5),pad(x+3)];
   v.wall=M(box(.5,H,2.6),'#b88452',x,y+H/2);
   v.q={a:x-2.3,b:x-.4,top:y+.3,off:0,d:0,dy:0,t:'s',solid:true,m:new THREE.Group()};plats.push(v.q);
   v.deck=M(box(1.9,.25,1.6),['#cfa56a','#7a5230','#8a5a2a','#caa25a'][[1,3,4,5].indexOf(k)],x-1.35,y);
   if(k===3){v.water=M(box(3,1,1.4),'#23a7b0',x-1.4,y,-1.8);v.croc=animal('croc',x-3,y)}
   if(k===4){v.weight=M(box(.7,.9,.7),'#666',x-1.4,y+H,-1.5);v.cable=M(box(.08,1,.08),'#caa25a',x-1.4,y,-.9)}
   if(k===5)v.eagle=animal('eagle',x,y)}
 if(type==='valves'){v.pads=[0,1,2].map(i=>pad(x-9+i*3,TINT[i%2]));
   v.water=v.pads.map((p,i)=>M(box(2.6,.2,.6),'#2fc0d0',p.position.x+1.3,floor(p.position.x)+.3,-1.6));
   v.wall=M(box(.5,4,2.6),'#8a7a6a',x,y+2)}
 if(type==='wind'){v.pads=[pad(x-9),pad(x+2)];
   v.mills=[-6,-3,0].map(d=>{M(cyl(.2,3),'#b88452',x+d,y+1.5,-2.4);const g=new THREE.Group();g.position.set(x+d,y+3,-2);world.add(g);
     for(let i=0;i<2;i++)M(box(2.6,.25,.1),'#8a5a2a',0,0,0,g).rotation.z=i*Math.PI/2;return g});
   v.streaks=Array.from({length:10},(_,i)=>M(box(.8,.04,.04),'#fff2d0',x,y+.3+i*.25,.8))}
 if(type==='mirrors'){v.pads=[0,1,2].map(i=>pad(x-9+i*3,TINT[i%2]));
   v.mir=v.pads.map(p=>M(box(1,1.2,.12),'#cfe8ff',p.position.x,y+2.2,-1.2));
   v.beam=v.pads.map(p=>M(box(3,.1,.1),'#ffe680',p.position.x+1.5,y+2.2,-1.2));
   v.wall=M(box(.5,4,2.6),'#c99a62',x,y+2)}
 return v}
const oldBuild=build;build=function(n){oldBuild(n);if(!mine())return;
  S={i:0,h:0,c:-1,x:0,g:0,v:[0,0,0]};press=[0,0];told=-1;sent=0;
  views=TASKS.map((T,k)=>make(k,T[0],T[1],T[2]));S.x=views[0].start};
const oldAct=act;act=function(){if(!mine())return oldAct();if(!playing||freeze>0)return;if(host())press[me]=1;else send({t:'dtuse',level})};
function next(){S.i++;S.h=0;S.c=-1;S.g=0;S.v=[0,0,0];const v=views[S.i];if(v&&v.start)S.x=v.start;sfx('button')}
function run(dt){const v=views[S.i];if(!v)return;const who=[me?F:P,me?P:F],held=m=>who.some(p=>on(p,m));
  const across=who.every(p=>p.x>v.x+.8);
  if(v.type==='caravan'){if(window.TwinTrekCaravan.run(S,v,who,press,dt))next();press=[0,0];return}
  if(v.type==='lift'){S.h=Math.max(0,Math.min(1,S.h+(v.pads.some(held)?dt*.6:-dt*(S.i===1?1:.5))));if(across)next()}
  else if(v.type==='wind'){S.h=v.pads.some(held)?0:1;if(who.every(p=>p.x>v.x+1))next()}
  else if(v.type==='lead'){const src=v.bush?v.bush.position.x:S.x;
    who.forEach((p,i)=>{if(press[i]&&Math.abs(p.x-src)<1.6)S.c=i});
    if(S.c>=0){const c=who[S.c],gap=c.x-S.x;
      if(!v.bush&&Math.abs(gap)>5)S.c=-1;
      else if(Math.abs(gap)>1){let nx=S.x+Math.sign(gap)*dt*(v.bush?1:1.8);const g=v.gates[S.g];
        if(g!==undefined&&nx>g-.8){if(on(who[1-S.c],v.pads[S.g])){if(nx>g+.8){S.g++;if(v.bush)S.c=-1}}else nx=Math.min(nx,g-.8)}
        S.x=nx}}
    if(S.x>=v.goal)next()}
  else who.forEach((p,i)=>{if(!press[i])return;const k=v.pads.findIndex((m,n)=>on(p,m)&&(solo||n%2===i));if(k<0)return;
      if(v.type==='valves')S.v[k]=solo?25:8;else S.v[k]=(S.v[k]+1)%4});
  if(v.type==='valves'){S.v=S.v.map(n=>Math.max(0,n-dt));if(S.v.every(n=>n>0))next()}
  if(v.type==='mirrors'&&S.v[0]===2&&S.v[1]===1&&S.v[2]===3)next();
  press=[0,0]}
function draw(v,k,dt,t){const done=k<S.i,now=k===S.i;
  if(v.type==='caravan')return window.TwinTrekCaravan.draw(S,v,[me?F:P,me?P:F],dt,t,done);
  if(v.type==='lead'){const nx=done?v.goal:now?S.x:v.start,moved=Math.abs(nx-(v.last??nx))>.001;v.move(nx,t,moved,v.last>nx?-1:1);v.last=nx;
    v.doors.forEach((d,j)=>{const open=done||now&&(j<S.g||(j===S.g&&S.c>=0&&on([me?F:P,me?P:F][1-S.c],v.pads[j])));d.position.y+=((v.y+(open?3.2:1))-d.position.y)*dt*4});
    const c=now&&S.c>=0?[me?F:P,me?P:F][S.c]:null;v.rope.visible=!!c;if(c){v.rope.position.x=(c.x+nx)/2;v.rope.scale.x=Math.abs(c.x-nx)||.1}}
  if(v.type==='lift'){const want=v.y+.3+(done?1:now?S.h:0)*(H+.1),top=v.q.top+(want-v.q.top)*Math.min(1,dt*6);
    v.q.dy=top-v.q.top;v.q.top=top;v.deck.position.y=top-.12;
    if(k===1)v.deck.position.x=v.x-1.35+Math.sin(t*9)*.04;
    if(v.water){v.water.scale.y=top-v.y+.1;v.water.position.y=v.y+v.water.scale.y/2-.2;v.croc(v.x-3+Math.sin(t*.6),t,true)}
    if(v.weight){v.weight.position.y=v.y+H+.6-(top-v.y);v.cable.scale.y=Math.max(.1,v.y+H+1-top);v.cable.position.y=top+v.cable.scale.y/2}
    if(v.eagle){v.eagle(v.x-1.4,t,true,1,top+1.8);v.deck.rotation.z=Math.sin(t*2)*.02}
    v.wall.visible=!done}
  if(v.type==='valves'){v.water.forEach((w,i)=>w.visible=done||now&&S.v[i]>0);v.wall.visible=!done}
  if(v.type==='wind'){const blow=!done&&(!now||S.h>0);v.mills.forEach(m=>m.rotation.z+=dt*(blow?7:.5));
    v.streaks.forEach((s,i)=>{s.visible=blow;s.position.x=v.x+1-((t*6+i*1.7)%8)})}
  if(v.type==='mirrors'){const ok=[2,1,3];let lit=true;v.mir.forEach((m,i)=>{const a=done?ok[i]:now?S.v[i]:0;m.rotation.y=a*.6;lit=lit&&a===ok[i];v.beam[i].visible=lit});v.wall.visible=!done}}
const oldStep=step;step=function(dt,t){if(!mine()||!views)return oldStep(dt,t);
  if(playing&&host()){run(dt);const n=performance.now();if(!solo&&n-sent>100){sent=n;send({t:'st',dt:S,level})}}
  views.forEach((v,k)=>draw(v,k,dt,t));
  const px=P.x;oldStep(dt,t);
  views.forEach((v,k)=>{if(k<S.i)return;
    if(v.type==='wind'){if(playing&&P.x>v.x-7&&P.x<v.x+1&&(k>S.i||S.h)&&!v.pads.some(m=>on(P,m)))P.x-=4.2*dt;return}
    const low=v.type!=='lift'||P.y<v.y+H-.1;
    if(low&&Math.abs(P.x-v.x)<.55){P.x=v.x+(px<v.x?-.55:.55);P.vx=0}});
  const v=views[S.i];if(v&&playing&&v.type!=='caravan'&&told!==S.i&&P.x>v.x-13){told=S.i;toast(v.name+': '+TASKS[S.i][3])}};
const oldConnect=connect;connect=function(...a){oldConnect(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(!mine()||m.level!==level)return;if(m.t==='dtuse'&&host())press[1-me]=1;if(m.t==='st'&&m.dt&&!host())S=m.dt})};
})();
