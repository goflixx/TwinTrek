// Map 5: Frostbite Lake. Task 1 (co-op): hold the ice bridge for each other.
// Task 2: skate across the breaking lake while the yeti chases.
(()=>{
const MAX=9.5,ACC=8,YV=7.9,LEAD=7.5,START=2;
const L=course('Frostbite Lake','snow',k=>{
  k.ground(20,0);
  for(const[gap,len]of[[4.5,20],[5.2,22],[6,24]]){k.gap(gap);k.ground(len)}
  k.check(19);                                   // saved half way, with a full run-up
  for(const[gap,len]of[[5.8,19],[6.5,22],[7,18]]){k.gap(gap);k.ground(len)}
  k.ground(14)});
L.noDoor=true;L.door=L.end-4;L.reach=3;window.TwinTrekLevels.push(L);
THEMES.snow=Object.assign({},THEMES.day,{top:'#132a4e',low:'#8fb0d0',fog:'#9db8d2',sun:'#e8f1ff',power:.75,hemi:.75,under:'#6f8598'});
const floes=L.p.filter(q=>q.t==='g'),SHORE=floes[floes.length-1].a,mine=()=>LEVELS[level]===L;
// [floe, distance from its start, kind]. mound and slush slow you, spike kills, icicle falls
const OB=[[0,10,'mound'],[1,3.5,'slush'],[1,9.5,'log'],[3,8.3,'crack'],[3,18,'icicle'],[5,9,'spike']]
  .map(([f,d,t])=>({t,x:floes[f].a+d}));
let v=0,yx=0,run=false,g,snow,yeti,trail=[],shake=0,clock=0,blades=[],aurora=[],smoke=[],throwing=0;
const ATK=[54,110,162].map(x=>({x,t:0}));   // where the yeti's ice boulders land
const R=n=>{const q=Math.sin(n*91.7)*43758.5;return q-Math.floor(q)};
const mat5=(c,o={})=>new THREE.MeshPhongMaterial(Object.assign({color:c,flatShading:true},o));
const add=(geo,m,x,y,z,p=g)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;p.add(q);return q};
const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d),C=(r,h,n=8)=>new THREE.ConeGeometry(r,h,n),S=r=>new THREE.SphereGeometry(r,10,8);
function iceTex(){const c=document.createElement('canvas'),q=c.getContext('2d');c.width=c.height=256;
  q.fillStyle='#a9d3e6';q.fillRect(0,0,256,256);
  for(let i=0;i<90;i++){q.fillStyle=`rgba(255,255,255,${.04+R(i)*.14})`;q.beginPath();q.arc(R(i+1)*256,R(i+2)*256,4+R(i+3)*26,0,7);q.fill()}
  q.strokeStyle='rgba(255,255,255,.75)';
  for(let i=0;i<22;i++){let x=R(i+9)*256,y=R(i+19)*256;q.lineWidth=.5+R(i)*1.4;q.beginPath();q.moveTo(x,y);for(let k=0;k<6;k++){x+=R(i*7+k)*44-22;y+=R(i*5+k+3)*44-22;q.lineTo(x,y)}q.stroke()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(.16,.16);return t}
function floe(q,n,ice,edge){   // jagged broken slab seen from above, top at y=0
  const pts=[],w=q.b-q.a,J=k=>R(n*13+k)*.3;
  for(let i=0;i<=8;i++)pts.push([q.a+w*i/8,-4-J(i)*4]);
  for(let i=1;i<6;i++)pts.push([q.b-J(i+20),-4+i]);
  for(let i=8;i>=0;i--)pts.push([q.a+w*i/8,2+J(i+40)*3]);
  for(let i=5;i>0;i--)pts.push([q.a+J(i+60),-4+i]);
  const s=new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z)));
  add(new THREE.ExtrudeGeometry(s,{depth:.7,bevelEnabled:false}),[ice,edge],0,-.7,0).rotation.x=-Math.PI/2;
  for(const x of[q.a+.15,q.b-.15])for(let i=0;i<7;i++)add(C(.08,.3+R(n+i)*.5,5),edge,x,-.8,-3+i*.75).rotation.x=Math.PI}
function pine(x,z,s,snowM){add(new THREE.CylinderGeometry(.12*s,.18*s,s,6),mat5('#4c362a'),x,s*.5,z);
  for(let t=0;t<4;t++){const r=(1.25-t*.23)*s,y=(1.1+t*.62)*s;add(C(r,1.1*s,9),mat5(t%2?'#22473c':'#2b5446'),x,y,z);add(C(r*.68,.55*s,9),snowM,x,y+.3*s,z)}}
// a ball of body with shaggy fur strands that hang down and sweep back
function furry(p,r,x,y,z,sx,sy,sz,n){
  const fur=mat5('#e4ebf0',{flatShading:false}),m=add(new THREE.SphereGeometry(r,18,14),fur,x,y,z,p);m.scale.set(sx,sy,sz);
  if(!n)return m;
  const h=new THREE.InstancedMesh(new THREE.ConeGeometry(.05,.3,3).translate(0,.15,0),mat5('#ffffff',{emissive:'#141c24'}),n),
    o=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),d=new THREE.Vector3();
  for(let i=0;i<n;i++){const v=1-2*(i+.5)/n,q=Math.sqrt(1-v*v),a=i*2.39996,cx=Math.cos(a)*q,cz=Math.sin(a)*q;
    o.position.set(x+cx*r*sx*.94,y+v*r*sy*.94,z+cz*r*sz*.94);d.set(cx*.6-.55,v*.6-.75,cz*.6).normalize();o.quaternion.setFromUnitVectors(up,d);
    o.scale.setScalar(.6+R(i+n)*.8);o.updateMatrix();h.setMatrixAt(i,o.matrix);h.setColorAt(i,new THREE.Color(['#f4f7f8','#dde5ea','#c3cfd8','#ebe7da'][R(i*3)*4|0]))}
  p.add(h);return m}
function makeYeti(){const y=new THREE.Group(),skin=mat5('#5d7488',{flatShading:false}),black=mat5('#141a22'),
    horn=mat5('#b9a47e'),tooth=mat5('#fffdf2'),eye=new THREE.MeshBasicMaterial({color:'#ff2a14'});
  const ball=(r,m,x,h,z,sx=1,sy=1,sz=1,p=y)=>{const q=add(new THREE.SphereGeometry(r,14,10),m,x,h,z,p);q.scale.set(sx,sy,sz);return q};
  furry(y,.9,-.35,1.75,0,1.1,.95,.9,520);furry(y,1.05,.25,2.35,0,1,1.05,1.05,750);   // hips and a huge chest
  furry(y,.52,.95,3.15,0,1,1,1,240);
  ball(.38,skin,1.32,3.08,0,.6,1,1);ball(.2,skin,1.5,2.96,0,1,.8,1.2);ball(.08,black,1.69,3.02,0);   // face and nose
  for(const k of[-1,1]){ball(.075,black,1.5,3.22,k*.17);ball(.045,eye,1.57,3.22,k*.17);
    ball(.14,skin,1.47,3.34,k*.17,.8,.45,1.3).rotation.x=k*.35;   // angry brow
    const h=add(C(.14,.55,8),horn,.85,3.68,k*.36,y);h.rotation.set(k*.6,0,.25)}
  const jaw=y.jaw=new THREE.Group();jaw.position.set(1.28,2.86,0);y.add(jaw);
  ball(.24,black,.2,-.04,0,.9,.45,1,jaw);ball(.25,skin,.18,-.14,0,1,.45,1.05,jaw);
  for(const k of[-1,1]){add(C(.035,.18,6),tooth,1.6,2.82,k*.14,y).rotation.x=Math.PI;add(C(.04,.16,6),tooth,.38,.04,k*.15,jaw)}
  y.limbs=[[-.55,1.45,.55,0],[-.55,1.45,-.55,1],[.45,2.6,1.1,1],[.45,2.6,-1.1,0]].map(([x,h,z,o],n)=>{
    const a=new THREE.Group(),arm=n>1;a.position.set(x,h,z);a.o=o;a.arm=arm;y.add(a);
    furry(a,.36,0,-.35,0,1,1.7,1,170);
    const low=new THREE.Group();low.position.set(0,arm?-.85:-.65,0);low.rotation.z=a.bend=arm?.35:-.15;a.add(low);a.low=low;
    furry(low,arm?.34:.29,0,-.45,0,1,1.7,1,150);
    const foot=arm?-1.15:-.95;ball(.27,skin,.12,foot,0,1.3,.65,1.1,low);
    for(const k of[-1,0,1])add(C(.05,.24,5),black,.5,foot-.06,k*.15,low).rotation.z=-1.9;
    return a});
  y.puffs=Array.from({length:22},()=>add(new THREE.SphereGeometry(.22,6,5),mat5('#ffffff',{transparent:true,opacity:.7,depthWrite:false}),0,0,0,y));
  y.scale.setScalar(1.05);return y}
function scenery(snowM){
  aurora=[['#4dffb0',17,0],['#6ab8ff',21,2],['#b98bff',25,4]].map(([col,h,ph])=>{const q=new THREE.PlaneGeometry(90,6,60,1),
    s=new THREE.Mesh(q,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.22,depthWrite:false,fog:false,side:THREE.DoubleSide}));
    s.position.set(0,h,-55);s.ph=ph;g.add(s);return s});
  const wood=mat5('#6b4329'),lit=new THREE.MeshBasicMaterial({color:'#ffc866'});smoke=[];
  for(const x of[-13,L.door+14]){for(let i=0;i<8;i++)add(new THREE.CylinderGeometry(.22,.22,4.6,8),wood,x,.22+i*.38,-7).rotation.z=Math.PI/2;
    const roof=add(C(3.6,2,4),snowM,x,4.2,-7);roof.rotation.y=Math.PI/4;
    for(const d of[-1.3,1.3])add(B(.8,.8,.1),lit,x+d,1.6,-6.7);add(B(.9,1.7,.1),mat5('#3a2416'),x,.85,-6.7);add(B(.5,1.3,.5),mat5('#66788c'),x+1.4,4.4,-7);
    for(let i=0;i<7;i++){const s=add(S(.3),mat5('#cfd8e0',{transparent:true,opacity:.5}),x+1.4,5,-7);s.base=x+1.4;s.k=i/7;smoke.push(s)}}
  floes.slice(1,-1).forEach((q,n)=>{const x=q.b+2.5;   // frozen waterfall behind each gap
    for(let i=0;i<11;i++){const h=4+R(n*11+i)*5;add(C(.45,h,6),mat5('#bfe8fb',{transparent:true,opacity:.85,shininess:140}),x-2.5+i*.5,7-h/2,-19).rotation.x=Math.PI}
    add(B(7,1.6,2),snowM,x,7.4,-19.5)});
  for(let x=17;x<SHORE;x+=13)if(floes.some(q=>x>q.a+1&&x<q.b-1)){add(B(.18,1.6,.18),wood,x,.8,-3.5);add(S(.18),lit,x,1.7,-3.5)}
  for(let i=0;i<14;i++){const x=2+i*13+R(i)*5,z=-8-R(i+3)*4;   // penguins on drifting ice
    add(new THREE.CylinderGeometry(1,1.2,.25,7),snowM,x,-.8,z);
    const b=add(S(.35),mat5('#1c2733'),x,-.2,z);b.scale.y=1.5;add(S(.26),snowM,x,-.25,z+.18).scale.y=1.5;
    add(C(.08,.22,5),mat5('#ff9a2a'),x,.15,z+.38).rotation.x=Math.PI/2}}
function make(){
  g=new THREE.Group();world.add(g);
  const ice=new THREE.MeshPhongMaterial({map:iceTex(),shininess:110,specular:'#ffffff'}),edge=mat5('#6fa9c6',{emissive:'#0d2a38'}),
    white=mat5('#f3f8fc',{flatShading:false,emissive:'#2a3540'}),rock=mat5('#66788c'),spike=mat5('#d5f2ff',{transparent:true,opacity:.9,shininess:120}),end=L.end;
  floes.forEach((q,i)=>{if(q.a<SHORE)floe(q,i,ice,edge)});
  add(B(end+60-SHORE,1.4,26),white,(SHORE+end+60)/2,-.7,-8);add(B(30,1.4,26),white,-21,-.7,-8);   // both shores
  const water=add(new THREE.PlaneGeometry(end+140,70),mat5('#0b2c42',{shininess:140,specular:'#9fd0ff'}),end/2,-.95,-14);water.rotation.x=-Math.PI/2;
  for(let i=0;i<260;i++){const x=-20+R(i)*(end+50),far=i%3;
    if(far)add(new THREE.CylinderGeometry(.4+R(i+1)*1.6,.6+R(i+1)*1.8,.18,6),i%2?ice:white,x,-.86,-7-R(i+2)*15).rotation.y=R(i+3)*6;
    else{const s=add(S(.5+R(i+4)*1.8),white,x,-.4,-21-R(i+5)*4);s.scale.y=.4}}
  for(let i=0;i<90;i++)pine(-16+i*(end+40)/90+R(i)*2,-22-R(i+7)*9,.8+R(i+8),white);
  for(let i=0;i<22;i++){const x=-25+i*13+R(i)*6,h=12+R(i+2)*13,w=8+R(i+3)*6,z=-42-R(i+4)*14;
    add(C(w,h,7),rock,x,h/2-1,z);add(C(w*.46,h*.46,7),white,x,h*.77-1,z+.1)}
  OB.forEach((o,i)=>{o.hit=false;o.drop=0;const m=o.m=new THREE.Group();m.position.x=o.x;g.add(m);
    if(o.t==='mound'){for(const[x,r]of[[-.3,.42],[.25,.55],[.6,.3]])add(S(r),white,x,r*.45,0,m).scale.y=.85;add(new THREE.DodecahedronGeometry(.34),spike,0,.5,.4,m)}
    else if(o.t==='slush'){for(let k=0;k<14;k++)add(S(.28+R(k)*.2),mat5('#7d9cab'),-1.3+k*.2,0,-1+R(k+i)*2,m).scale.y=.25}
    else if(o.t==='spike'){for(let k=0;k<7;k++)add(C(.17,.7+R(k)*.45,5),spike,-.45+R(k+2)*.9,.4,-.8+k*.27,m).rotation.z=R(k+4)*.4-.2}
    else if(o.t==='log'){add(new THREE.CylinderGeometry(.34,.38,2.6,9),mat5('#5c3b22'),0,.34,-.2,m).rotation.x=Math.PI/2;
      for(const z of[-1,-.2,.6]){add(S(.2),white,0,.66,z,m).scale.y=.5;add(C(.07,.5,5),mat5('#4a2f1b'),.25,.65,z,m).rotation.z=-.8}}
    else if(o.t==='crack'){const dark=new THREE.MeshBasicMaterial({color:'#04131f'});add(B(1.3,.03,3),dark,0,.02,-.2,m);
      for(let k=0;k<9;k++){const c=add(C(.12,.5,3),spike,k%2?.75:-.75,.08,-1.6+k*.35,m);c.rotation.z=k%2?-1.2:1.2}}
    else{m.position.y=5.6;add(C(.45,2,6),spike,0,0,0,m).rotation.x=Math.PI;add(B(1.6,.6,1.2),white,0,1.2,0,m)}});
  for(const z of[-1.6,1])add(new THREE.CylinderGeometry(.16,.2,3.4,8),mat5('#6e4a28'),L.door,1.7,z-.4);   // exit arch
  add(B(.5,.35,3.4),white,L.door,3.55,-.7);for(const z of[-1.2,-.7,-.2])add(S(.17),new THREE.MeshBasicMaterial({color:'#ffd978'}),L.door,3.1,z);
  for(let i=0;i<14;i++)pine(SHORE+9+R(i)*30,-6-R(i+1)*10,.7+R(i+2)*.6,white);
  scenery(white);
  yeti=makeYeti();g.add(yeti);
  ATK.forEach(a=>{a.rock=add(new THREE.DodecahedronGeometry(.6),mat5('#cfefff',{shininess:140,emissive:'#1b4a66'}),a.x,.45,0);
    a.ring=add(new THREE.RingGeometry(.65,.95,24),new THREE.MeshBasicMaterial({color:'#ff2a14',transparent:true,depthWrite:false}),a.x,.04,0);a.ring.rotation.x=-Math.PI/2});
  const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=32;const d=x.createRadialGradient(16,16,0,16,16,16);d.addColorStop(0,'#fff');d.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=d;x.fillRect(0,0,32,32);
  const map=new THREE.CanvasTexture(c);
  snow=[[1500,.16],[260,.34]].map(([n,size])=>{const p=[];for(let i=0;i<n;i++)p.push((R(i+size)-.5)*46,R(i+1)*16-1,-16+R(i+2)*23);
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    const s=new THREE.Points(q,new THREE.PointsMaterial({map,size,transparent:true,depthWrite:false}));s.frustumCulled=false;g.add(s);return s});
  blades.forEach(b=>b.parent?.remove(b));
  blades=kids.map(k=>{const b=new THREE.Group();k.add(b);for(const z of[-.17,.17])add(B(.75,.07,.05),mat5('#dfe6ee',{shininess:120}),.05,.02,z,b);return b})}
const chasing=()=>run&&P.x<SHORE+2;
const oldBuild=build;build=function(n){blades.forEach(b=>b.visible=false);g=null;oldBuild(n);if(!mine())return;
  world.children.forEach(o=>{if(!coins.includes(o))o.visible=false});river.visible=false;make();reset();
};
function attack(dt){
  const lead=Math.max(P.x,solo?P.x:F.x);throwing=0;
  for(const a of ATK){
    if(!a.t){if(a.x>lead&&a.x-lead<14){a.t=.001;sfx('fall');toast('The yeti is throwing ice. Jump!')}else continue}
    a.t+=dt;const k=Math.min(1,Math.max(0,(a.t-.35)/.7));
    if(a.t<.7)throwing=1;
    a.rock.visible=true;a.ring.visible=k<1;a.ring.material.opacity=.5+.5*Math.sin(a.t*18);
    a.rock.position.set(yx+(a.x-yx)*k,k<1?4*(1-k)+.45*k+Math.sin(k*Math.PI)*3:.45,0);
    if(k<1)a.rock.rotation.z-=dt*9;else if(!a.landed){a.landed=true;shake=Math.max(shake,.4)}
    if(a.landed&&!a.hit&&Math.abs(P.x-a.x)<.75&&P.y<.8){   // tripped: the yeti pounces closer
      a.hit=true;v=2;shake=.7;yx=Math.max(yx,P.x-4);sfx('fall')}}}
function reset(){throwing=0;ATK.forEach(a=>{a.t=0;a.hit=a.landed=false;a.rock.visible=a.ring.visible=false});const c=L.checks[cpi];run=cpi>0;v=run?6:0;yx=(run?c.x:START)-LEAD;trail=[];OB.forEach(o=>{o.hit=false;o.drop=0;o.m.position.y=o.t==='icicle'?5.6:0})}
const oldRestart=restart;restart=function(a){oldRestart(a);if(mine()&&g)reset()};
const oldStep=step;step=function(dt,t){
  if(!mine()||!g)return oldStep(dt,t);
  const x0=P.x,y0=P.y,live=playing&&!(freeze>0);if(solo)wantSwap=0;
  // the chase starts as soon as someone skates onto the frozen lake
  if(live&&P.x>START)run=true;
  const ice=run&&P.x<SHORE+1;
  oldStep(dt,t);
  // a fall or a checkpoint reset happened inside the old step
  if(!live||freeze>0||!playing)return;
  if(P.y<-.75){sfx('fall');return die()}   // into the freezing water
  if(ice){   // skating: speed builds while you hold →, fades when you let go, ← brakes
    const d=keys.r-keys.l;
    v=d>0?Math.min(MAX,v+ACC*dt):d<0?Math.max(0,v-14*dt):v+(Math.min(v,4)-v)*dt*.8;
    for(const o of OB){const near=Math.abs(P.x-o.x);
      if(o.t==='slush'){if(near<1.5&&P.y<.15)v=Math.min(v,4.8)}
      else if(o.t==='spike'){if(near<.65&&P.y<.75)return die()}
      else if(o.t==='crack'){if(near<.8&&P.y<.15){sfx('fall');return die()}}
      else if(o.t==='mound'||o.t==='log'){if(!o.hit&&near<.7&&P.y<.7){o.hit=true;v=2.5;shake=.5;sfx('fall')}}
      else{if(!o.drop&&o.x-P.x<8&&o.x>P.x)o.drop=.01;
        if(o.drop){o.drop+=dt;o.m.position.y=Math.max(.9,5.6-14*Math.max(0,o.drop-.35)**2);
          if(!o.hit&&near<.7&&P.y<o.m.position.y+.8){o.hit=true;v=2;shake=.6;sfx('fall')}}}}
    attack(dt);
    const nx=x0+v*dt;
    if(!floes.some(q=>P.y<-.3&&nx>q.a-.25&&nx<q.b+.25&&!(x0>q.a-.25&&x0<q.b+.25)))P.x=nx;else P.x=x0;
    P.vx=v;P.face=1;
  }else v=Math.abs(P.vx||0);
  if(solo&&ice){   // one player: the other child skates right behind, on the same path
    trail.push([P.x,P.y]);if(trail.length>10)trail.shift();const[x,y]=trail[0];
    Object.assign(F,{x:Math.min(x,P.x-.9),tx:x,y,ty:y,vy:0,face:1})}
  if(chasing()){const back=solo?P.x:Math.min(P.x,F.x);
    yx=Math.max(yx+(YV+(cpi>0?.3:0))*dt,back-LEAD);
    if(yx>P.x-1.3){shake=.8;sfx('fall');return die()}}
};
const oldIntro=window.TwinTrekIntro;window.TwinTrekIntro=x=>{
  if(!mine())return oldIntro?oldIntro(x):x;if(!playing||!chasing())return x;
  zoom=Math.max(zoom,4.5);return P.x-1};
const render=gl.render.bind(gl);gl.render=(s,c)=>{
  if(s===scene&&mine()&&g){const now=performance.now()/1000,dt=Math.min(.05,now-clock);clock=now;
    flies.forEach(f=>f.visible=false);leaves.forEach(l=>l.visible=false);river.visible=false;
    snow.forEach((s,n)=>{s.position.x=camX;const p=s.geometry.attributes.position;
      for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*(.8+n*.9+i%5*.15),x=p.getX(i)-dt*(.7+Math.sin(now+i)*.5);if(y<-1)y+=16;if(x<-23)x+=46;p.setXY(i,x,y)}p.needsUpdate=true});
    // the yeti: galloping, leaping the gaps, and sinking once you reach the shore
    const gone5=run&&P.x>=SHORE+2,on=floes.some(q=>yx>q.a&&yx<q.b);
    aurora.forEach(s=>{s.position.x=camX;const p=s.geometry.attributes.position;
      for(let i=0;i<p.count;i++)p.setY(i,(i<61?3:-3)+Math.sin(i%61*.25+now*.7+s.ph)*1.8);p.needsUpdate=true});
    smoke.forEach(s=>{const k=(now*.25+s.k)%1;s.position.set(s.base+k*1.5,5+k*3,-7);s.scale.setScalar(.6+k*1.4)});
    yeti.visible=run;if(gone5)yx=Math.min(SHORE-.5,yx+dt*5);
    yeti.position.set(yx,gone5&&yx>=SHORE-1?Math.max(-4.5,yeti.position.y-dt*2.5):on?Math.abs(Math.sin(now*9))*.25:1.3,0);
    yeti.limbs.forEach(a=>a.rotation.z=Math.sin(now*9+a.o*Math.PI)*.75);
    if(throwing)yeti.limbs.slice(2).forEach(a=>a.rotation.z=2.6);   // both arms up to throw
    else if(run&&yx>P.x-4.5)yeti.limbs[2].rotation.z=1.2+Math.sin(now*14)*1.1;   // claw swipe when close
    yeti.limbs.forEach(a=>a.low.rotation.z=a.bend+(a.arm?1:-1)*Math.max(0,Math.sin(now*9+a.o*Math.PI+1.4))*.9);
    yeti.puffs.forEach((q,i)=>{const k=(now*1.8+i/22)%1;q.visible=on;q.position.set(-.3-k*2.6,.15+Math.sin(k*3.14)*(.4+R(i)*.7),(R(i+9)-.5)*2.4);q.scale.setScalar(.4+k*1.3*R(i+3))});
    if(on&&run&&Math.sin(now*9)>.97)shake=Math.max(shake,.12);   // heavy footsteps
    yeti.rotation.z=Math.sin(now*9)*.07;yeti.jaw.rotation.z=-.15-.35*Math.max(0,Math.sin(now*2.3));
    [0,1].forEach(i=>{const p=i===me?P:F,k=kids[i],skate=run&&p.x<SHORE+1;blades[i].visible=p.x<SHORE+1;
      if(!skate)return;const w=Math.sin(now*6+i*2),air=p.y>.1;k.body.rotation.set(.35,0,0);
      k.limbs.forEach((l,n)=>{const d=n%2?-1:1;if(n<2){l.rotation.set(air?-.8:d*w*.6,0,air?0:d*.18);l.joint.rotation.x=air?1.3:.45}else{l.rotation.set(air?-2:-d*w*1,0,d*.25);l.joint.rotation.x=-.3}})});
    if(shake>0){shake-=dt;c.position.x+=Math.sin(now*70)*shake*.25;c.position.y+=Math.cos(now*55)*shake*.2}
  }
  render(s,c)};
})();
