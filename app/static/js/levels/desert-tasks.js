// Task 1: The Sleeper Beneath the Dunes. A serpent hunts footsteps on open sand; drumming on a rock lures it away.
window.TwinTrekCaravan=(()=>{
const ROCK=[1,9,17,25,34],END=34,N=12;
const M=(g,c,x,y,z=0,par=world,e)=>{const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:c,emissive:e||'#000'}));m.position.set(x,y,z);par.add(m);return m};
const C=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n),Ball=r=>new THREE.SphereGeometry(r,12,9),Cone=(r,h)=>new THREE.ConeGeometry(r,h,7);
const floor=x=>{const q=LEVELS[level].p.find(q=>q.t==='g'&&x>=q.a&&x<=q.b);return q?surf(q,x):0};
function seal(x,c){const g=new THREE.Group();g.position.set(x,floor(x),0);world.add(g);
 M(C(.8,.9,.08,7),'#b48a5c',0,.02,0,g);for(const d of[-1,1])M(C(.13,.13,.02,10),'#6e4f32',d*.17,.075,d*.1,g);
 M(C(.1,.18,.7,7),'#8d6b45',0,.35,-1.05,g);M(C(.3,.15,.2,9),'#6e4f32',0,.78,-1.05,g);g.flame=M(Cone(.2,.55),c,0,1.15,-1.05,g,c);return g}
const light=(g,who)=>{g.flame.visible=who.some(p=>Math.abs(p.x-g.position.x)<.8)};
const safe=x=>x<3||x>END-1.5||ROCK.some(r=>Math.abs(x-r)<1.4);
const calm=()=>({beat:[9,9,9,9,9],left:[5,5,5,5,5],rest:[0,0,0,0,0],lure:0,at:-1,heat:[0,0],bite:0,who:0,bx:13,sx:13,end:[0,0],last:null});
function make(v,S){S.k=calm();v.x=37;
 v.rocks=ROCK.map(x=>{const y=floor(x),slab=M(C(1.45,1.7,.16,9),'#9a5f45',x,y+.01,0);slab.scale.z=.8;
  for(const d of[-1,1])M(new THREE.DodecahedronGeometry(.4),'#7d4a38',x+d*1.3,y+.15,-1.4);return slab});
 v.drums=ROCK.map(x=>{const y=floor(x),g=new THREE.Group();g.position.set(x,y,-1.25);world.add(g);
  for(let i=0;i<3;i++){const a=i*2.09;M(C(.06,.06,1,6),'#5a3a22',Math.cos(a)*.38,.45,Math.sin(a)*.38,g).rotation.set(-Math.sin(a)*.3,0,Math.cos(a)*.3)}
  const body=M(C(.62,.45,.7),'#b9772f',0,1.15,0,g,'#2a1400');M(C(.63,.63,.07),'#ead9b0',0,1.52,0,g);
  for(const h of[.92,1.4]){const r=M(new THREE.TorusGeometry(.57,.05,6,20),'#f0c04a',0,h,0,g);r.rotation.x=Math.PI/2}
  const arm=new THREE.Group();arm.position.set(.95,1.5,0);g.add(arm);M(C(.045,.045,.8,6),'#5a3a22',-.4,0,0,arm).rotation.z=Math.PI/2;M(Ball(.16),'#7a1f1f',-.8,0,0,arm);
  const pips=Array.from({length:5},(_,i)=>M(Ball(.09),'#ffd75a',-.5+i*.25,2.25,0,g,'#a66a00'));return{g,body,arm,pips,hit:0,n:5}});
 v.seg=Array.from({length:N},(_,i)=>{const g=new THREE.Group();world.add(g);const r=.62-i*.038;M(Ball(r),i%2?'#8a3b22':'#c2703a',0,0,0,g);M(Cone(r*.3,r*.9),'#3a1a10',0,r,0,g);return g});
 const h=v.head=v.seg[0];M(Cone(.55,1),'#c2703a',.55,.12,0,h).rotation.z=-1.35;v.jaw=M(Cone(.4,.9),'#5a1a14',.5,-.25,0,h);v.jaw.rotation.z=-1.7;
 for(const z of[-.34,.34]){M(Ball(.13),'#ffe23a',.35,.35,z,h,'#c80');for(const x of[.65,.95])M(Cone(.06,.26),'#fff4dc',x,-.08,z*.6,h).rotation.x=Math.PI}
 v.dust=[0,1].map(()=>{const r=M(new THREE.TorusGeometry(.6,.09,6,24),'#ffe0a0',0,0,0,world,'#664400');r.rotation.x=Math.PI/2;return r});return v}
function run(S,v,who,press,dt){const c=S.k;if(gone&&!solo)return false;
 if(c.bite>0){c.bite-=dt;if(c.bite<=0){S.k=calm();die()}return false}
 c.lure=Math.max(0,c.lure-dt);
 for(let i=0;i<5;i++){c.beat[i]+=dt;if(c.rest[i]>0&&(c.rest[i]-=dt)<=0)c.left[i]=5}
 who.forEach((p,i)=>{c.end[i]=Math.max(0,c.end[i]-dt);if(!press[i])return;
  if(Math.abs(p.x-END)<2)c.end[i]=solo?10:2;
  const d=ROCK.findIndex(x=>Math.abs(p.x-x)<1.4);if(d<0||!c.left[d])return;
  const good=!c.lure||c.beat[d]>.55;c.beat[d]=0;c.lure=good?(solo?5:1.5):0;c.at=d;if(!--c.left[d])c.rest[d]=6;sfx(good?'button':'fall')});
 if(c.end[0]&&c.end[1])return true;
 const now=who.map(p=>[p.x,p.y]);
 who.forEach((p,i)=>{const l=c.last&&c.last[i],d=l?Math.abs(p.x-l[0])+Math.abs(p.y-l[1]):0,noisy=d<2&&d>dt*.5&&!safe(p.x);
  c.heat[i]=noisy&&!c.lure?c.heat[i]+dt:Math.max(0,c.heat[i]-dt*.7);
  if(c.heat[i]>.55&&!c.bite){c.bite=.9;c.who=i;c.bx=p.x;sfx('fall')}});
 c.last=now;
 const hunted=c.heat[0]>c.heat[1]?0:1,goal=c.bite?c.bx:c.lure?ROCK[c.at]:c.heat[hunted]?who[hunted].x:17+Math.sin(performance.now()/2600)*11;
 c.sx+=Math.max(-9*dt,Math.min(9*dt,goal-c.sx));return false}
let told='';
function draw(S,v,who,dt,t,done){const c=S.k;
 v.drums.forEach((d,i)=>{if(c.left[i]<d.n||(c.beat[i]<.12&&d.hit<=0))d.hit=.25;d.n=c.left[i];d.hit-=dt;
  d.arm.rotation.z=d.hit>0?-.1:.75;d.body.scale.y=1+Math.max(0,d.hit)*.5;d.pips.forEach((p,j)=>p.visible=!done&&j<c.left[i])});
 const up=c.bite>0?Math.sin(Math.min(1,(.9-c.bite)/.9)*2.2):0;
 v.seg.forEach((s,i)=>{const x=c.sx-i*.62,wave=Math.sin(t*3.2-i*.75);s.visible=!done;
  let y=floor(x)+.45+wave*(c.lure?.95:.65);if(up&&i<6)y=floor(c.bx)+up*(3-i*.55);
  s.position.set(up&&i<6?c.bx-i*.18:x,y,up?-.3:-2.1);s.rotation.z=up&&!i?1.1:Math.cos(t*3.2-i*.75)*.3});
 v.jaw.rotation.z=-1.7-(up?.7:Math.sin(t*2)*.1);
 v.dust.forEach((r,i)=>{const p=who[i];r.visible=!done&&c.heat[i]>0;r.position.set(p.x,floor(p.x)+.08,0);r.scale.setScalar(.6+c.heat[i]*1.6+Math.sin(t*20)*.1)});
 if(playing&&!done&&told!=='1'&&P.x<38){told='1';toast('The serpent eats footsteps on open sand! One stands on a rock and drums ✋ steadily (about once a second) while the other runs to safety')}
 if(playing&&!done&&told==='1'&&P.x>END-2){told='2';toast('Both on the last stone: press ✋ together to bind the serpent')}}
return{make,run,draw,seal,light,reset(){told=''}}})();
// Map 4 tasks. The host owns progress (S) and sends it in 'st'.
(()=>{
const mine=()=>LEVELS[level].theme==='desert',host=()=>solo||!me,H=3.4;
const TASKS=[
 ['The Sleeper',37,'caravan',''],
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
const pad=(x,c='#ffb03a')=>window.TwinTrekCaravan.seal(x,c);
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
  v.pads.forEach(g=>window.TwinTrekCaravan.light(g,[P,F]));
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
