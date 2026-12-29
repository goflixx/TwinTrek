// Map 5: Frostbite Lake. Task 1: skate across the breaking lake while the yeti chases.
(()=>{
const MAX=9.5,ACC=8,YV=7.6,LEAD=9,START=8;
const L=course('Frostbite Lake','snow',k=>{
  k.ground(20,0);
  for(const[gap,len]of[[4.5,20],[5.2,22],[6,24]]){k.gap(gap);k.ground(len)}
  k.check(19);                                   // saved half way, with a full run-up
  for(const[gap,len]of[[5.8,19],[6.5,22],[7,18]]){k.gap(gap);k.ground(len)}
  k.ground(14)});
L.noDoor=true;L.door=L.end-4;L.reach=3;window.TwinTrekLevels.push(L);
THEMES.snow=Object.assign({},THEMES.day,{top:'#5f7f9f',low:'#dbe7ef',fog:'#cbd9e4',sun:'#e8f1ff',power:.75,hemi:.75,under:'#6f8598'});
const floes=L.p.slice(),SHORE=floes[floes.length-1].a,mine=()=>LEVELS[level]===L;
// [floe, distance from its start, kind]. mound and slush slow you, spike kills, icicle falls
const OB=[[0,15,'mound'],[1,7,'slush'],[2,6,'mound'],[3,10,'spike'],[3,15.5,'slush'],[4,11,'mound'],[5,8,'icicle'],[6,6,'spike'],[6,13,'mound']]
  .map(([f,d,t])=>({t,x:floes[f].a+d}));
let v=0,yx=0,run=false,g,snow,yeti,trail=[],shake=0,clock=0,blades=[];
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
function makeYeti(){const y=new THREE.Group(),fur=mat5('#e9eef2'),dark=mat5('#56697c');
  const part=(r,m,x,h,z,sx=1,sy=1,sz=1,p=y)=>{const q=add(S(r),m,x,h,z,p);q.scale.set(sx,sy,sz);return q};
  part(.95,fur,0,1.9,0,1,1.15,.95);part(.55,fur,.45,3.05,0);part(.36,dark,.85,2.95,0,.6,1,1);
  for(const z of[-.16,.16]){add(S(.07),new THREE.MeshBasicMaterial({color:'#ff3322'}),1.1,3.1,z,y);add(C(.07,.4,6),mat5('#d8c9a8'),.35,3.6,z*2.4,y).rotation.x=z*3}
  for(let i=0;i<5;i++)add(C(.04,.14,4),mat5('#fff'),1.08,2.82,-.16+i*.08,y).rotation.x=Math.PI;
  for(let i=0;i<60;i++){const a=R(i)*6.28,h=R(i+5)*2-1,r=Math.sqrt(1-h*h);add(C(.13,.45,4),fur,Math.cos(a)*r*.92,1.9+h*1.05,Math.sin(a)*r*.88,y).rotation.x=Math.PI}
  y.limbs=[[-.45,1.2,.5,0],[-.45,1.2,-.5,1],[.3,2.5,.95,1],[.3,2.5,-.95,0]].map(([x,h,z,o],n)=>{const a=new THREE.Group();a.position.set(x,h,z);a.o=o;y.add(a);
    part(.3,fur,0,-.55,0,1,2.2,1,a);part(.27,dark,.12,-1.15,0,1.3,.8,1,a);return a});
  y.scale.setScalar(.95);return y}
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
    else{m.position.y=5.6;add(C(.45,2,6),spike,0,0,0,m).rotation.x=Math.PI;add(B(1.6,.6,1.2),white,0,1.2,0,m)}});
  for(const z of[-1.6,1])add(new THREE.CylinderGeometry(.16,.2,3.4,8),mat5('#6e4a28'),L.door,1.7,z-.4);   // exit arch
  add(B(.5,.35,3.4),white,L.door,3.55,-.7);for(const z of[-1.2,-.7,-.2])add(S(.17),new THREE.MeshBasicMaterial({color:'#ffd978'}),L.door,3.1,z);
  for(let i=0;i<14;i++)pine(SHORE+9+R(i)*30,-6-R(i+1)*10,.7+R(i+2)*.6,white);
  yeti=makeYeti();g.add(yeti);
  const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=32;const d=x.createRadialGradient(16,16,0,16,16,16);d.addColorStop(0,'#fff');d.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=d;x.fillRect(0,0,32,32);
  const map=new THREE.CanvasTexture(c);
  snow=[[1500,.16],[260,.34]].map(([n,size])=>{const p=[];for(let i=0;i<n;i++)p.push((R(i+size)-.5)*46,R(i+1)*16-1,-16+R(i+2)*23);
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    const s=new THREE.Points(q,new THREE.PointsMaterial({map,size,transparent:true,depthWrite:false}));s.frustumCulled=false;g.add(s);return s});
  blades.forEach(b=>b.parent?.remove(b));
  blades=kids.map(k=>{const b=new THREE.Group();k.add(b);for(const z of[-.17,.17])add(B(.75,.07,.05),mat5('#dfe6ee',{shininess:120}),.05,.02,z,b);return b})}
const chasing=()=>run&&P.x<SHORE+2;
const oldBuild=build;build=function(n){blades.forEach(b=>b.visible=false);g=null;oldBuild(n);if(!mine())return;
  world.children.forEach(o=>{if(!coins.includes(o))o.visible=false});river.visible=false;make();reset()};
function reset(){const c=L.checks[cpi];run=cpi>0;v=run?6:0;yx=c.x-LEAD;trail=[];OB.forEach(o=>{o.hit=false;o.drop=0;o.m.position.y=o.t==='icicle'?5.6:0})}
const oldRestart=restart;restart=function(a){oldRestart(a);if(mine()&&g)reset()};
const oldStep=step;step=function(dt,t){
  if(!mine()||!g)return oldStep(dt,t);
  const x0=P.x,y0=P.y,live=playing&&!(freeze>0);if(solo)wantSwap=0;
  if(live&&P.x>START)run=true;
  const ice=run&&P.x<SHORE+1;
  oldStep(dt,t);
  // a fall or a checkpoint reset happened inside the old step
  if(!live||freeze>0||!playing)return;
  if(ice){   // skating: speed builds while you hold →, fades when you let go, ← brakes
    const d=keys.r-keys.l;
    v=d>0?Math.min(MAX,v+ACC*dt):d<0?Math.max(0,v-14*dt):v+(Math.min(v,4)-v)*dt*.8;
    for(const o of OB){const near=Math.abs(P.x-o.x);
      if(o.t==='slush'){if(near<1.5&&P.y<.15)v=Math.min(v,4.8)}
      else if(o.t==='spike'){if(near<.65&&P.y<.75)return die()}
      else if(o.t==='mound'){if(!o.hit&&near<.7&&P.y<.7){o.hit=true;v=2.5;shake=.5;sfx('fall')}}
      else{if(!o.drop&&o.x-P.x<8&&o.x>P.x)o.drop=.01;
        if(o.drop){o.drop+=dt;o.m.position.y=Math.max(.9,5.6-14*Math.max(0,o.drop-.35)**2);
          if(!o.hit&&near<.7&&P.y<o.m.position.y+.8){o.hit=true;v=2;shake=.6;sfx('fall')}}}}
    const nx=x0+v*dt;
    if(!floes.some(q=>P.y<-.3&&nx>q.a-.25&&nx<q.b+.25&&!(x0>q.a-.25&&x0<q.b+.25)))P.x=nx;else P.x=x0;
    P.vx=v;P.face=1;
    if(P.y<-.75){sfx('fall');return die()}   // into the freezing water
  }else v=Math.abs(P.vx||0);
  if(solo&&ice){   // one player: the other child skates right behind, on the same path
    trail.push([P.x,P.y]);if(trail.length>10)trail.shift();const[x,y]=trail[0];
    Object.assign(F,{x:Math.min(x,P.x-.9),tx:x,y,ty:y,vy:0,face:1})}
  if(chasing()){const back=solo?P.x:Math.min(P.x,F.x);
    yx=Math.max(yx+(YV+(cpi?.3:0))*dt,back-LEAD);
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
    yeti.visible=run;if(gone5)yx=Math.min(SHORE-.5,yx+dt*5);
    yeti.position.set(yx,gone5&&yx>=SHORE-1?Math.max(-4.5,yeti.position.y-dt*2.5):on?Math.abs(Math.sin(now*9))*.25:1.3,0);
    yeti.limbs.forEach(a=>a.rotation.z=Math.sin(now*9+a.o*Math.PI)*.85);
    [0,1].forEach(i=>{const p=i===me?P:F,k=kids[i],skate=run&&p.x<SHORE+1;blades[i].visible=p.x<SHORE+1;
      if(!skate)return;const w=Math.sin(now*6+i*2),air=p.y>.1;k.body.rotation.set(.35,0,0);
      k.limbs.forEach((l,n)=>{const d=n%2?-1:1;if(n<2){l.rotation.set(air?-.8:d*w*.6,0,air?0:d*.18);l.joint.rotation.x=air?1.3:.45}else{l.rotation.set(air?-2:-d*w*1,0,d*.25);l.joint.rotation.x=-.3}})});
    if(shake>0){shake-=dt;c.position.x+=Math.sin(now*70)*shake*.25;c.position.y+=Math.cos(now*55)*shake*.2}
  }
  render(s,c)};
})();
