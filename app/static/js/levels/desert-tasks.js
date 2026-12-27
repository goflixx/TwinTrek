// Map 4 tasks. The host owns progress (S) and sends it in 'st'.
(()=>{
const mine=()=>LEVELS[level].theme==='desert',host=()=>solo||!me,H=3.4;
const TASKS=[
 ['Camel Caravan',25.5,'lead','Press ✋ by the camel to take the rope. Friend holds the gate lever.'],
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
  const v=views[S.i];if(v&&playing&&told!==S.i&&P.x>v.x-13){told=S.i;toast(v.name+': '+TASKS[S.i][3])}};
const oldConnect=connect;connect=function(...a){oldConnect(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(!mine()||m.level!==level)return;if(m.t==='dtuse'&&host())press[1-me]=1;if(m.t==='st'&&m.dt&&!host())S=m.dt})};
})();
