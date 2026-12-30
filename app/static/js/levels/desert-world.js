// Map 4: The Lost Desert Kingdom (environment only, tasks come next). Every wrapper passes other maps through.
(()=>{
// ---------- walking route: dunes, oasis, canyon, underground ruins, storm valley, temple ----------
const L=course('The Lost Desert Kingdom','desert',k=>{
  k.ground(14,0);k.wave(10,.9);k.ground(8);k.wave(12,1.3);k.ground(8);k.ground(14);   // flat walk up to the pyramid
  k.ground(52,0);k.check(49);
  k.ground(14);k.check(11);k.wave(9,.7);k.ground(10);k.wave(9,.7);k.ground(12);
  k.ground(8);k.check(5);for(const h of[-.6,-1.2,-1.8])k.ground(3,h);k.ground(30,-2.4);for(const h of[-1.8,-1.2,-.6])k.ground(3,h);k.ground(6,0);
  k.ground(12);k.check(9);k.wave(10,1);k.ground(12);k.wave(10,1.1);k.ground(12);
  k.ground(76);k.check(73)});
LEVELS[3]=L;
// Task 2's broken bridge: no sand, stones or animals over this stretch
window.TwinTrekChasm=[156,220.6];
// the temple hall (Task 1 exit to the gate) has no desert props in it
const hall=x=>x>150&&x<280;
const chasm=x=>x>window.TwinTrekChasm[0]&&x<window.TwinTrekChasm[1];
// start of each region, then the end of the map
const R=[-6,60,112,166,228,284,360],NAMES=['Golden Dunes','Hidden Oasis','Red Canyon','Ancient Ruins','Storm Valley','Lost Kingdom Temple'];
THEMES.desert=Object.assign({},THEMES.day,{top:'#3d8fd6',low:'#f6dfb4',fog:'#efd9b0',sun:'#fff0c8',power:.88,hemi:.62,under:'#8a6238',hill:'#b98a5e',near:'#c89a62',water:'#23a7b0',deep:'#0d5a6a',leaf:['#4f7f28','#6a9a34','#88ae44'],grass:'#8a9a3a'});
const mine=()=>LEVELS[level].theme==='desert';
const SAND=['#d9a558','#cbac68','#b86242','#93755a','#bb905c','#cfa56a'];

// ---------- small helpers ----------
const smooth=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)};
const region=x=>{let i=0;while(i<5&&x>=R[i+1])i++;return i};
function blend(x,values,mix){const i=region(x);if(i&&x<R[i]+6)return mix(values[i-1],values[i],smooth(R[i]-6,R[i]+6,x));
  if(i<5&&x>R[i+1]-6)return mix(values[i],values[i+1],smooth(R[i+1]-6,R[i+1]+6,x));return values[i]}
const floorAt=x=>{const q=L.p.find(q=>x>=q.a&&x<=q.b);return q?surf(q,x):0};
const noise=(x,z)=>Math.sin(x*.16+z*.11)*.5+Math.sin(x*.07-z*.23+2)*.35+Math.sin(x*.41+z*.37)*.15;
const AMP=[4.2,1.1,.9,0,1.6,.7];
const pool=(x,z)=>smooth(70,75,x)*(1-smooth(101,106,x))*smooth(3.4,5,-z)*(1-smooth(12,15,-z));
// height of the ground at any spot; h is the height of the path there
function ground(x,z,h=floorAt(x)){
  if(z>=-2.2&&z<=2.2)return h;
  if(z<0){const d=-2.2-z,under=region(x)===3,base=under?h:h*Math.max(0,1-d/8),amp=blend(x,AMP,(a,b,k)=>a+(b-a)*k);
    return base+Math.max(-.2,noise(x,z)*.8+.35)*amp*smooth(0,13,d)-pool(x,z)*1.5}
  const d=z-2.2,ravine=smooth(116,122,x)*(1-smooth(154,160,x));
  return h-Math.min(.6,d*.09)+(region(x)===3?0:noise(x,z*2)*.12*smooth(0,2,d))-ravine*smooth(.5,1.8,d)*7}

const B=(c,w,h,d,x,y,z,tex,glow,o={})=>put(geo('unit',()=>box(1,1,1)),mat(c,tex,glow),x,y,z,Object.assign({sx:w,sy:h,sz:d},o));
const C=(c,r,h,x,y,z,tex,o={})=>put(geo('dcyl',()=>tube(1,1,1)),mat(c,tex),x,y,z,Object.assign({sx:r,sy:h,sz:r},o));
const K=(c,r,h,x,y,z,o={},glow)=>put(geo('dcone',()=>new THREE.ConeGeometry(1,1,10)),mat(c,null,glow),x,y,z,Object.assign({sx:r,sy:h,sz:r},o));
const rockAt=(x,y,z,sx,sy,sz,c,k=0)=>put(geo('drock'+(k&3),()=>lump(1,1,.28,(k&3)+2)),mat(c,'stone'),x,y,z,{sx,sy,sz,ry:k*1.7});
// layered sandstone tower: the building block of cliffs, mesas and mountains
function mesa(x,y,z,r,h,cols,k=0){k|=0;const n=Math.max(2,Math.round(h/1.6));
  for(let i=0;i<n;i++){const s=r*(1-i/n*.38+hash(k+i*7)*.16);
    put(geo('strata'+((i+k)&3),()=>{const v=(i+k)&3,g=new THREE.CylinderGeometry(.9,1,1,13,3),p=g.attributes.position;
      for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j);if(Math.hypot(x,z)<.01)continue;const n=Math.round((Math.atan2(z,x)+3.1416)/6.2832*13)%13,row=Math.round((y+.5)*3),q=.8+hash(n*7+v*31)*.3+hash(n*13+row*5+v)*.16;p.setXYZ(j,x*q,y+(row===3?(hash(n+v*9)-.5)*.16:0),z*q)}
      const flat=g.toNonIndexed();flat.computeVertexNormals();return flat}),
      mat(cols[(i+k)%cols.length],'stone'),x+(hash(k+i)-.5)*r*.18,y+(i+.5)*h/n,z,{sx:s,sy:h/n*1.14,sz:s*.8,ry:i*1.3+k})}}
const RED=['#b9573b','#c46641','#af5037','#cb7449'],TAN=['#c99a62','#b88452','#d6ad74','#a87648'],FAR=['#c99b7e','#b98a78','#d4ab88'];

// ---------- painted surfaces made here, so there are no image files ----------
const sandTex=canvasTex(256,(g,s)=>{g.fillStyle='#f1ece0';g.fillRect(0,0,s,s);
  for(let row=0;row<16;row++){g.strokeStyle=row%2?'rgba(120,80,30,.14)':'rgba(255,255,255,.55)';g.lineWidth=2.5;g.beginPath();for(let x=0;x<=s;x+=4)g.lineTo(x,row*16+Math.sin(x/s*6.283*2+row%4)*4+Math.sin(x/s*6.283*5)*1.5);g.stroke()}
  for(let i=0;i<2400;i++){g.fillStyle=i%3?'rgba(110,75,35,.2)':'rgba(255,255,255,.6)';g.fillRect(hash(i+2)*s,hash(i+901)*s,1.6,1.6)}});
const soft=canvasTex(64,g=>{const q=g.createRadialGradient(32,32,0,32,32,31);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});
// carvings: rows of invented signs
function glyphs(seedNo,bg,ink){return canvasTex(256,g=>{g.fillStyle=bg;g.fillRect(0,0,256,256);g.strokeStyle=g.fillStyle=ink;g.lineWidth=4;
  for(let r=0;r<4;r++){g.fillRect(8,r*64+60,240,3);for(let c=0;c<5;c++){const x=c*50+28,y=r*64+31,t=(hash(seedNo+r*11+c*3)*6)|0;g.beginPath();
    if(t===0){g.arc(x,y-9,9,0,7);g.moveTo(x,y);g.lineTo(x,y+20);g.moveTo(x-11,y+6);g.lineTo(x+11,y+6)}
    else if(t===1){g.moveTo(x-15,y);g.quadraticCurveTo(x,y-17,x+15,y);g.quadraticCurveTo(x,y+17,x-15,y);g.moveTo(x+4,y);g.arc(x,y,4,0,7)}
    else if(t===2){g.moveTo(x-14,y+18);g.lineTo(x,y-18);g.lineTo(x+14,y+18);g.closePath()}
    else if(t===3){for(let k=0;k<3;k++){g.moveTo(x-15,y-10+k*10);for(let i=0;i<4;i++)g.lineTo(x-15+i*10,y-10+k*10+(i%2?-5:0))}}
    else if(t===4){g.arc(x,y,11,0,7);for(let a=0;a<6.2;a+=.78){g.moveTo(x+14*Math.cos(a),y+14*Math.sin(a));g.lineTo(x+20*Math.cos(a),y+20*Math.sin(a))}}
    else{g.moveTo(x-12,y+18);g.lineTo(x-4,y-6);g.lineTo(x+4,y-16);g.lineTo(x+14,y-12);g.moveTo(x-4,y-6);g.lineTo(x+8,y+18)}
    g.stroke()}}})}
const panels=[glyphs(1,'#d8b074','#6b3f1e'),glyphs(40,'#b56545','#f0d3a4'),glyphs(90,'#a88258','#3c2c22')];
function panel(tex,w,h,x,y,z){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:panels[tex]}));m.position.set(x,y,z);world.add(m)}

// ---------- everything that moves: only animated while near the camera ----------
let anim=[],palms=0,falls=null,sky=null,dust=null,lights=[],flames=[],far=null,clock=0;
const animate=(x,obj,f,reach=40)=>anim.push({x,obj,f,reach});
const glowMat=(c,o,extra={})=>new THREE.MeshBasicMaterial(Object.assign({color:c,transparent:true,opacity:o,depthWrite:false},extra));
const plain=(g,m,x,y,z,parent=world)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);parent.add(q);return q};

// ---------- palms: one shared crown, swaying as a whole ----------
let crownGeo=null,crownMat=null;
function makeCrown(){const pos=[],col=[],c=new THREE.Color(),P=(v,shade)=>{pos.push(...v);c.set(shade);col.push(c.r,c.g,c.b)};
  for(let f=0;f<10;f++){const a=f*.628+hash(f)*.3,lift=.35+hash(f+5)*.75,len=2+hash(f+9)*.6,ca=Math.cos(a),sa=Math.sin(a),n=11;
    const spine=s=>[ca*len*s,lift*s*1.6-1.9*s*s,sa*len*s];
    for(let i=0;i<n;i++){const s=i/n,p=spine(s),q=spine(s+1/n),w=.5*Math.sin(Math.PI*(s*.85+.12));
      for(const d of[-1,1]){const tip=spine(s+.15);tip[0]-=sa*d*w;tip[2]+=ca*d*w;tip[1]-=w*.35;const shade=['#3f7a26','#56912e','#6ea638'][(f+i)%3];P(p,'#8aa03e');P(q,shade);P(tip,shade)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
function palm(x,z,h,lean=.5){const y=ground(x,z)-.15,n=9;
  for(let i=0;i<n;i++){const k=i/n;C(i%2?'#8d6a42':'#9c7a4e',.19-k*.08,h/n*1.08,x+lean*k*k,y+(i+.5)*h/n,z,'bark',{rz:-lean*2*k/h})}
  const top=new THREE.Group();top.position.set(x+lean,y+h,z);world.add(top);
  const m=new THREE.Mesh(crownGeo,crownMat);m.castShadow=true;top.add(m);
  for(let i=0;i<3;i++)mesh(ball(.13),'#7a4e24',Math.cos(i*2.1)*.17,-.17,Math.sin(i*2.1)*.17,top);
  const ph=palms++;animate(x,top,t=>{top.rotation.z=Math.sin(t*1.1+ph)*.06+Math.sin(t*2.7+ph*2)*.015;top.rotation.x=Math.sin(t*.8+ph*3)*.05})}

// ---------- desert details ----------
function cactus(x,z,s){const y=ground(x,z);C('#5f8a3c',.19*s,1.4*s,x,y+.7*s,z);rockAt(x,y+1.4*s,z,.19*s,.19*s,.19*s,'#5f8a3c');
  for(const[d,h]of[[-1,.65],[1,.95]]){C('#5f8a3c',.1*s,.4*s,x+d*.3*s,y+h*s,z,null,{rz:1.57});C('#6b9844',.1*s,.55*s,x+d*.48*s,y+(h+.26)*s,z)}flower(x,y+1.5*s,z,'#ff7a5c')}
function dryBush(x,z,s=1){const y=ground(x,z);for(let i=0;i<11;i++){const a=i*2.4;K(i%2?'#a98a4e':'#8f7040',.025*s,.55*s,x+Math.cos(a)*.12*s,y+.22*s,z+Math.sin(a)*.12*s,{rz:-Math.cos(a)*.7,rx:Math.sin(a)*.7})}}
function tuft(x,z){const y=ground(x,z);for(let i=0;i<7;i++)K(i%2?'#c9ad5c':'#b39a48',.022,.34+hash(x+i)*.2,x+(hash(i+x)-.5)*.3,y+.16,z+(hash(i*3+z)-.5)*.2,{rz:(i-3)*.14})}
function deadTree(x,z,s){const y=ground(x,z),w='#7a5a40';C(w,.14*s,1.6*s,x,y+.8*s,z,'bark',{rz:.08});for(const[dx,dy,r,l]of[[-.42,1.7,.85,1.1],[.4,1.9,-.7,1.2],[-.1,2.2,.15,1],[.75,2.35,-1.25,.6],[-.8,2.05,1.3,.55]])C(w,.05*s,l*s,x+dx*s,y+dy*s,z,'bark',{rz:r})}
function pot(x,z,s,c='#b9673f'){const y=ground(x,z);put(geo('pot',()=>new THREE.LatheGeometry([[0,0],[.16,.02],[.29,.2],[.31,.38],[.22,.56],[.12,.64],[.13,.75],[.18,.78]].map(q=>new THREE.Vector2(...q)),14)),mat(c),x,y,z,{sx:s,sy:s,sz:s});C('#e8c27a',.3*s,.05*s,x,y+.36*s,z)}
function shards(x,z){const y=ground(x,z);pot(x,z,.6,'#a85a38');for(let i=0;i<7;i++)B(i%2?'#b9673f':'#9a4e30',.16,.03,.11,x+.3+hash(i+x)*.7,y+.02,z+(hash(i*5+z)-.5)*.6,null,null,{ry:i,rz:hash(i)*.5})}
function barrel(x,z){const y=ground(x,z);C('#9a6a3a',.3,.75,x,y+.37,z,'wood');for(const h of[.12,.62])C('#4d4a48',.315,.06,x,y+h,z)}
function chest(x,z){const y=ground(x,z);B('#8a5328',.95,.45,.6,x,y+.22,z,'wood');C('#9a5f30',.3,.95,x,y+.45,z,'wood',{rz:1.57});for(const d of[-.3,.3]){B('#e0a92a',.07,.5,.64,x+d,y+.24,z);C('#e0a92a',.31,.07,x+d,y+.45,z,null,{rz:1.57})}B('#ffd45a',.13,.16,.05,x,y+.4,z+.31,null,'#5a4000')}
function coinsAt(x,z){const y=ground(x,z);for(let i=0;i<14;i++)C('#ffcf3a',.075,.022,x+(hash(i+x)-.5)*.9,y+.015+(i%3)*.018,z+(hash(i*7+z)-.5)*.5,null,{rz:(hash(i)-.5)*.4})}
function bones(x,z,s){const y=ground(x,z),c='#efe6cf';C(c,.05*s,1.6*s,x,y+.06,z,null,{rz:1.57});
  for(let i=0;i<5;i++)put(geo('rib',()=>new THREE.TorusGeometry(.4,.035,6,14,Math.PI)),mat(c),x+(-.55+i*.26)*s,y,z,{ry:1.57,sx:s,sy:s*(1-Math.abs(i-2)*.14),sz:s});
  rockAt(x+1.05*s,y+.14*s,z,.26*s,.17*s,.17*s,c,1);for(const d of[-1,1])K(c,.05*s,.45*s,x+1.05*s,y+.34*s,z+d*.13*s,{rx:d*.9,rz:.4})}
function ammonite(x,z){const y=ground(x,z);rockAt(x,y+.12,z,.55,.18,.45,'#b59a78',2);for(let i=0;i<3;i++)put(geo('coil',()=>new THREE.TorusGeometry(.3,.04,6,18)),mat('#e8dcc0'),x,y+.31,z,{rx:1.57,sx:1-i*.3,sy:1-i*.3})}
function column(x,z,h,broken,c='#d9b27a'){const y=ground(x,z);B(c,.95,.22,.95,x,y+.08,z,'stone');C(c,.3,h,x,y+h/2+.18,z,'stone');for(let a=0;a<6.2;a+=.78)C('#c49a64',.05,h*.98,x+Math.cos(a)*.3,y+h/2+.18,z+Math.sin(a)*.3);
  if(broken){rockAt(x,y+h+.2,z,.32,.22,.32,c,x|0);C(c,.29,.9,x+1,y+.25,z+.3,'stone',{rz:1.45,ry:.4})}else{C('#c49a64',.4,.18,x,y+h+.27,z);B(c,.95,.2,.95,x,y+h+.46,z,'stone')}}
function blocks(x,z){const y=ground(x,z);[[0,0,.3],[.75,.1,-.2],[.35,.55,.5]].forEach(([dx,dy,r])=>B('#cfa870',.65,.5,.6,x+dx,y+.22+dy,z,'stone',null,{ry:r,rz:r*.2}))}
function lantern4(x,z){const y=ground(x,z);B('#b08a5a',.45,.15,.45,x,y+.07,z,'stone');C('#b08a5a',.11,.8,x,y+.5,z,'stone');B('#c9a06a',.45,.08,.45,x,y+.92,z,'stone');B('#ffcf6a',.24,.28,.24,x,y+1.1,z,null,'#a06010');K('#8a6a44',.36,.25,x,y+1.37,z,{ry:.78})}
function bench(x,z){const y=ground(x,z);for(const d of[-.6,.6])B('#b08a5a',.25,.4,.45,x+d,y+.2,z,'stone');B('#d2ac76',1.7,.14,.6,x,y+.47,z,'stone')}
function footprints(a,b){for(let x=a,i=0;x<b;x+=.55,i++){const z=Math.sin(x*.4)*.5+(i%2?.14:-.14)+.9;B('#c08e48',.19,.012,.11,x,floorAt(x)+.008,z)}}
// a weathered seated guardian
function colossus(x,z,s,c='#d2a86c',face=1){const y=ground(x,z),P=(w,h,d,dx,dy,dz,col=c)=>B(col,w*s,h*s,d*s,x+dx*s,y+dy*s,z+dz*s,'stone');
  P(2.2,.5,1.8,0,.25,0,'#b08858');P(1.5,1,1.1,0,1,-.2);for(const d of[-.42,.42]){P(.5,.55,.9,d,1.25,.4);P(.45,1,.45,d,.8,.75);P(.5,.2,.65,d,.6,.9);P(.34,1,.4,d*2.1,2,-.05);P(.34,.28,.9,d*2.1,1.55,.35)}
  P(1.35,1.5,.75,0,2.25,-.3);P(1.45,.18,.82,0,2.75,-.28,'#e8b83a');P(.68,.72,.66,0,3.36,-.2);P(1.15,.3,.72,0,3.8,-.28,'#e8b83a');for(const d of[-.46,.46])P(.26,.95,.5,d,3.2,-.22,'#2f6f9a');
  for(const d of[-.16,.16])P(.14,.07,.04,d,3.44,.15,'#2a1a10');P(.11,.24,.12,0,3.25,.17);P(.28,.06,.04,0,3.03,.15,'#7a4a30');P(.14,.3,.14,0,2.85,.1,'#2f6f9a')}
function goldStatue(x,z){const y=ground(x,z),g='#e8b83a',gl='#4a3400';B('#b08858',.8,.7,.8,x,y+.35,z,'stone');for(const d of[-.12,.12])B(g,.14,.65,.16,x+d,y+1.02,z,null,gl);B(g,.44,.62,.26,x,y+1.64,z,null,gl);B(g,.26,.3,.26,x,y+2.14,z,null,gl);K(g,.26,.38,x,y+2.45,z,{},gl);B(g,.06,1.9,.06,x+.38,y+1.65,z,null,gl);K(g,.11,.28,x+.38,y+2.72,z,{},gl);
  B(g,.34,.09,.09,x+.25,y+1.8,z,null,gl)}
function shack(x,z){const y=ground(x,z),w='#8a6438';for(const dx of[-1.1,1.1])for(const dz of[-.6,.6])C(w,.08,dx<0?1.8:1.55,x+dx,y+(dx<0?.9:.77),z+dz,'wood');
  for(let i=0;i<7;i++)if(i!==4)B(i%2?'#9a7246':'#7d5a32',.34,.07,1.6,x-1.05+i*.35,y+1.82-i*.04,z,'wood',null,{rz:-.11,ry:hash(i)*.1-.05});
  for(let i=0;i<4;i++)B(w,2.2-i*.3,.2,.06,x-i*.12,y+.25+i*.26,z-.6,'wood',null,{rz:hash(i+x)*.08-.04});barrel(x+.7,z+.1);pot(x-.6,z+.4,.8)}
function waterSheet(x0,x1,z0,z1,y,opacity=.82){const w=x1-x0,d=z1-z0,g=new THREE.PlaneGeometry(w,d,Math.ceil(w*(LOW?.8:1.6)),Math.ceil(d*(LOW?.8:1.6))).rotateX(-Math.PI/2);
  const m=plain(g,new THREE.MeshPhongMaterial({color:'#1a8f9c',emissive:'#062f3c',specular:'#ffffff',shininess:120,transparent:true,opacity}),(x0+x1)/2,y,(z0+z1)/2);m.receiveShadow=true;
  const p=g.attributes.position;animate((x0+x1)/2,m,t=>{for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getZ(i);p.setY(i,Math.sin(a*1.7+t*1.8)*.035+Math.sin(b*2.6-t*2.3)*.03+Math.sin((a+b)*4+t*3)*.012)}p.needsUpdate=true;g.computeVertexNormals()},40+w/2)}
function cascade(x,y,z,w,h){const m=plain(new THREE.PlaneGeometry(w,h),glowMat('#ffffff',.85,{map:falls}),x,y+h/2,z);
  const foam=Array.from({length:7},(_,i)=>plain(ball(.12+(i%3)*.05),glowMat('#f2ffff',.8),x-w/2+i*w/6,y+.02,z+.15+(i%2)*.15));
  animate(x,m,t=>foam.forEach((f,i)=>f.scale.setScalar(.75+Math.sin(t*9+i*2)*.3)));}

// ---------- the ground: one continuous sand surface, coloured by region ----------
function terrain(){const xs=[];
  for(let x=R[0]-42;x<R[0];x+=2)xs.push([x,0]);
  for(const q of L.p){const n=Math.max(1,Math.ceil((q.b-q.a)));for(let i=0;i<=n;i++){const x=q.a+(q.b-q.a)*i/n;xs.push([x,surf(q,x)])}}
  for(let x=L.end;x<=L.end+44;x+=2)xs.push([x,L.p[L.p.length-1].top]);
  const Z=[-52,-40,-30,-23,-17,-13.5,-11,-8.5,-6.5,-5,-3.6,-2.2,-1,0,1,2.2,2.75,3.3,4,5.2,7,10,14,22];
  const m=new THREE.MeshLambertMaterial({map:sandTex,vertexColors:true}),c=new THREE.Color(),c2=new THREE.Color();
  for(let s=0;s<xs.length-1;s+=36){const cols=xs.slice(s,s+37),pos=[],col=[],uv=[],ix=[];
    for(const[x,h]of cols)for(const z of Z){const y=ground(x,z,h);pos.push(x,y,z);uv.push(x/5,z/5);
      c.set(blend(x,SAND,(a,b,k)=>'#'+c2.set(a).lerp(new THREE.Color(b),k).getHexString()));
      const green=smooth(60,70,x)*(1-smooth(104,113,x))*(smooth(1.9,3,-z)+smooth(3,4.5,z))*(1-smooth(17,23,-z));if(green)c.lerp(c2.set('#6f9a3e'),green*(.55+noise(x*3,z*3)*.4));
      c.multiplyScalar(.94+noise(x*2.3,z*1.9)*.1+(z>-2.2&&z<2.2?.06:0));if(y<h-.3)c.multiplyScalar(Math.max(.3,.75-(h-y)*.09));col.push(c.r,c.g,c.b)}
    for(let i=0;i<cols.length-1;i++)if(!chasm((cols[i][0]+cols[i+1][0])/2))for(let j=0;j<Z.length-1;j++){const a=i*Z.length+j,b=a+Z.length;ix.push(a,a+1,b,b,a+1,b+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    plain(g,m,0,0,0).receiveShadow=true}
  // worn stepping stones show the way
  for(let x=-5,i=0;x<L.end;x+=1.15,i++){const r=region(x);if(hall(x)||r===0||r===4&&i%2)continue;C(r===2?'#d98a62':r===3?'#a48a6c':'#e2c08a',.34+hash(i)*.14,.03,x,floorAt(x)+.002,Math.sin(x*.4)*.5-.2,'stone',{sz:.26+hash(i+3)*.14,ry:hash(i+9)*3})}}

// ---------- scattered natural detail, different in every region ----------
function scatter(){const tones=['#c99a62','#b9a46a','#a8553c','#8a745e','#b08c62','#cfa872'];
  for(let x=-28,i=0;x<L.end+30;x+=1.45,i++){if(hall(x))continue;const r=region(x),k=hash(i*13+1),back=-2.6-hash(i*7+2)*9,front=2.7+hash(i*11+3)*3.5,s=.12+hash(i+4)*.26;
    if(pool(x,back)<.05)rockAt(x,ground(x,back)+s*.4,back,s,s*.7,s*.85,tones[r],i);
    if(i%3===0&&!(r===2&&front>2.6))rockAt(x+.6,ground(x+.6,front)+.05,front,s*.55,s*.35,s*.5,tones[r],i+1);
    if(r!==3&&pool(x,back)<.05){const z=-2.7-k*6;if(k<.2)tuft(x+.4,z);else if(k<.3&&r!==1)dryBush(x+.7,z,.8+k);else if(k<.34&&(r===0||r===4))cactus(x+.5,z-1,.65+k)}
    if(r!==3&&r!==2){const z=3+hash(i*17)*3.2,fx=x+hash(i+31);if(r===1){if(i%2)tuft(fx,z);else{for(let n=0;n<5;n++)K(n%2?'#4f8f34':'#6fae44',.07,.42,fx+Math.cos(n*1.3)*.13,ground(fx,z)+.15,z,{rz:-Math.cos(n*1.3)*.9})}if(i%5===0)flower(fx+.3,ground(fx+.3,z),z,'#ffd23a')}
      else if(r===5){if(i%4===0)shards(fx,z);else if(i%3===0)rockAt(fx,ground(fx,z)+.06,z,.34,.14,.26,'#cfa872',i)}else if(i%2)tuft(fx,z);else rockAt(fx,ground(fx,z)+.04,z,.3,.13,.24,tones[r],i)}}}

// ---------- region 1: golden dunes ----------
function dunes(){
  // long ridged dunes behind the path
  for(const[x,z,sx,sy]of[[-20,-20,13,4.5],[6,-27,17,7],[33,-19,11,4],[52,-28,15,6.5]])put(geo('dune',()=>new THREE.SphereGeometry(1,28,14,0,7,0,1.571)),mat('#e6b05c'),x,-.4,z,{sx,sy,sz:sx*.45});
  palm(-3,-4.5,3.8,.7);palm(-1.4,-6,3,-.5);palm(27,-8,4.3,.6);palm(46,-4.2,3.3,-.6);
  shack(9,-4.4);footprints(-4,30);
  for(const[x,z,h,a]of[[18,-5.5,2.6,.22],[20.2,-6.5,1.6,-.3],[23,-4.4,1,.4],[41,-7.5,2.8,-.18],[43.4,-7,1.4,.12]]){C('#d9b27a',.34,h,x,ground(x,z)+h*.32,z,'stone',{rz:a});rockAt(x-Math.sin(a)*h*.5,ground(x,z)+h*.8,z,.36,.2,.36,'#d9b27a',x|0)}
  bones(34,-4,1);shards(13.5,-3.2);ammonite(2.5,-3.6);pot(48.5,-3.3,1);chest(51,-5);coinsAt(51.7,-4.2)}

// ---------- region 2: hidden oasis ----------
function oasis(){
  waterSheet(71,105,-13.4,-3.9,-.4);
  for(let x=71,i=0;x<105.5;x+=.75,i++){rockAt(x,-.28,-3.55-Math.sin(i*1.3)*.2,.4,.25,.3,i%3?'#b49a76':'#9c8566',i)}
  // waterfalls from two rock shelves
  for(const[x,w,h]of[[80,1.8,3.6],[97,1.3,2.6]]){for(const d of[-1,1])mesa(x+d*(w*.5+1),-.8,-13.4,1.35,h+1.1+d*.3,TAN,x+d|0);
    mesa(x,-.8,-14.6,1.8,h+.8,TAN,x|0);B('#b89a70',w+.5,.3,1.6,x,h-.55,-13.2,'stone');cascade(x,-.4,-12.2,w,h)}
  // lily pads and floating flowers
  for(let i=0;i<22;i++){const x=73+hash(i+200)*30,z=-4.6-hash(i+300)*4.2,g=new THREE.Group();g.position.set(x,-.34,z);world.add(g);
    mesh(new THREE.CylinderGeometry(.22+hash(i)*.14,.22,.02,12,1,false,.5,5.6),'#4f9a3a',0,0,0,g).castShadow=false;
    if(i%4===0){for(let p=0;p<6;p++)mesh(ball(.055),'#ff9ac0',Math.cos(p*1.05)*.09,.05,Math.sin(p*1.05)*.09,g);mesh(ball(.05),'#ffd23a',0,.08,0,g)}
    animate(x,g,t=>{g.position.set(x+Math.sin(t*.4+i)*.25,-.34+Math.sin(t*1.8+i)*.025,z+Math.cos(t*.3+i)*.2);g.rotation.y=Math.sin(t*.2+i)})}
  // arched wooden bridge over the pool
  for(let i=0;i<=20;i++){const k=i/20,x=85+k*7,y=-.1+Math.sin(Math.PI*k)*.75;B(i%2?'#a8763e':'#946434',.34,.09,1.3,x,y,-6.6,'wood',null,{rz:Math.cos(Math.PI*k)*.3});if(i%4===0)for(const d of[-.6,.6]){C('#7a5230',.05,.7,x,y+.35,-6.6+d,'wood')}}
  for(let i=0;i<20;i++){const k=(i+.5)/20;for(const d of[-.6,.6])B('#7a5230',.42,.06,.06,85+k*7,.6+Math.sin(Math.PI*k)*.75,-6.6+d,'wood',null,{rz:Math.cos(Math.PI*k)*.3})}
  // low greenery between the path and the camera
  for(let x=64,i=0;x<108;x+=.8,i++){const z=2.5+hash(i+61)*1.6;for(let n=0;n<4;n++)K(n%2?'#6f9a34':'#8cae44',.03,.3,x+n*.07,ground(x,z)+.13,z,{rz:(n-1.5)*.3});if(i%6===0)flower(x+.3,ground(x+.3,z),z,['#ffffff','#ff7aa8'][i%12?0:1])}
  // palms, tropical plants and reeds
  [[63,-4,4.2,.8],[66,-7,5,-.5],[69,-12,4.4,.6],[73,-15.5,5.4,-.7],[84,-15,4.6,.5],[90,-16,5.6,-.4],[94,-14.6,4,.8],[104,-12,4.8,-.6],[107,-5,4,.7],[108.5,-9,3.4,-.5],[75,4.6,2.9,.7]].forEach(a=>{if(a[1]<-7.5)palm(...a)});   // nearer palms would poke into the pyramid
  for(let x=64,i=0;x<108;x+=1.7,i++){const z=i%2?-2.9-hash(i)*.4:-14.4-hash(i);
    for(let n=0;n<7;n++){const a=n*.9+i;K(n%2?'#3f8a34':'#5aa63e',.09,.7,x+Math.cos(a)*.18,ground(x,z)+.25,z+Math.sin(a)*.12,{rz:-Math.cos(a)*.95,rx:Math.sin(a)*.8})}
    if(i%3===0)flower(x+.4,ground(x+.4,z),z+.2,['#ff5c8a','#ffd23a','#ffffff'][i%9/3|0])}
  for(let i=0;i<60;i++){const x=72+hash(i+9)*32,z=hash(i+19)<.5?-4.2:-12.6;if(Math.abs(x-88.500)<5)continue;K('#6f9a3a',.028,.6+hash(i)*.5,x,-.1,z+hash(i+29)*.3,{rz:(hash(i+39)-.5)*.3})}
  // a half hidden shrine among the palms
  for(const x of[99,101.6])column(x,-15.5,2.6,false,'#bfa47c');B('#bfa47c',3.8,.5,1.2,100.3,3.4,-15.5,'stone');panel(2,2.4,.8,100.3,2.7,-14.8);
  for(const x of[65,67.3])blocks(x,-3.2);pot(68.8,-2.9,.9);pot(69.4,-3.3,.7,'#8a5a3a');bench(106,-3)}

// ---------- region 3: red canyon ----------
function canyon(){
  for(let x=114,i=0;x<=164;x+=3.4,i++){const cave=i===3||i===10;mesa(x,-1,-13-hash(i+4)*2.5,2.4+hash(i)*.9,7+hash(i*3)*4.5,RED,i*3);
    if(i%3===1)mesa(x+1.5,-.6,-9.2,1,1.8+hash(i+8)*1.6,RED,i);
    if(cave){mesa(x,-.5,-9.6,2.2,4.4,RED,i+1);put(geo('cavemouth',()=>new THREE.CircleGeometry(1,20,0,Math.PI)),mat('#1a0d0a'),x,0,-7.55,{sx:1.05,sy:1.7});for(let a=0;a<=8;a++)rockAt(x+Math.cos(a*.39)*1.15,Math.sin(a*.39)*1.8,-7.5,.36,.36,.3,'#a84a36',a)}}
  for(const[x,z,r,h]of[[122,-7,3.4,1],[150,-6.5,2.8,.85]]){for(let i=0;i<=16;i++){const a=i*Math.PI/16;rockAt(x+Math.cos(a)*r,Math.sin(a)*r*h*1.35,z,.72,.72,.75,RED[i%4],i)}mesa(x-r,-.5,z,.85,1.8,RED,3);mesa(x+r,-.5,z,.85,1.8,RED,5)}
  for(const[x,h]of[[129,4.5],[145,3.6],[156,2.8]]){mesa(x,0,-5.6,.55,h,RED,x);rockAt(x,h+.25,-5.6,.8,.4,.7,'#d98455',x)}
  for(const[x,y]of[[117,2.4],[134,3],[160,2.2]]){mesa(x,-.5,-8.9,1.7,y+2,RED,x);panel(1,1.9,1.9,x,y,-7.4)}
  // rope bridge high between two cliffs
  for(let i=0;i<=24;i++){const k=i/24,x=132+k*12,y=5.2-Math.sin(Math.PI*k)*.9;B('#8a5a30',.4,.08,1.1,x,y,-9.6,'wood',null,{ry:(hash(i)-.5)*.2});if(i%3===0)C('#6b4a2a',.025,.85,x,y+.43,-9.1)
    ;if(i<24){const n=(i+1)/24;B('#c9a063',.54,.04,.04,x+.25,(y+5.2-Math.sin(Math.PI*n)*.9)/2+.86,-9.1,null,null,{rz:Math.atan2(Math.sin(Math.PI*k)*.9-Math.sin(Math.PI*n)*.9,.5)})}}
  for(const x of[131.6,144.4]){mesa(x,-1,-10.6,1.3,6.1,RED,x|0)}
  // ropes and vines that swing
  for(let i=0;i<14;i++){const x=116+i*3.3+hash(i),vine=i%2,len=1.5+hash(i+6)*2,g=new THREE.Group();g.position.set(x,vine?6.2:5.4,-8.4-hash(i+2));world.add(g);
    mesh(tube(.025,.025,len),vine?'#5a7a30':'#b98a50',0,-len/2,0,g);
    if(vine)for(let n=0;n<len*4;n++)mesh(ball(.09),n%2?'#5f8a34':'#789a3c',(n%2?.1:-.1),-n*.25,0,g).scale.set(1,.5,.5);else mesh(ball(.09),'#8a5a30',0,-len,0,g);
    TwinTrekCharacter.weld(g);animate(x,g,t=>g.rotation.z=Math.sin(t*1.3+i)*.09)}
  // loose stones tumbling down the far wall
  for(let i=0;i<9;i++){const x=118+i*5.1,s=mesh(rock(.09+hash(i)*.09),'#a84a36',x,0,-9,world);
    animate(x,s,t=>{const k=(t*.22+hash(i+3))%1,f=Math.min(1,k/.3);s.visible=k<.45;s.position.set(x+f*.8,5.5-f*f*5.4+(k>.3?Math.sin((k-.3)/.15*3.14)*.4:0),-8+f*1.4);s.rotation.set(t*6,t*4,0)})}
  for(let x=120,i=0;x<157;x+=1.05,i++){rockAt(x,-.38-hash(i)*.14,2.75+hash(i+2)*.25,.55+hash(i+3)*.3,.3,.4,RED[i%4],i);
    for(let n=0;n<3;n++)rockAt(x+hash(i*5+n)*.8,-1.2-n*1.35-hash(i+n*7)*.6,3.15+n*.28,.6+hash(i+n)*.45,.5+hash(i*3+n)*.55,.45,RED[(i+n)%4],i+n)}
  // the floor of the ravine
  for(let x=119,i=0;x<158;x+=1.1,i++)rockAt(x,ground(x,6.5)+.1,4+hash(i+70)*5,.5+hash(i)*.7,.3+hash(i+1)*.5,.6,RED[i%4],i);
  bones(139,-4.2,.8);dryBush(125,-3.4,1.2);deadTree(153,-4,.8)}

// ---------- region 4: the buried kingdom ----------
function ruins(){const a=R[3],b=R[4],y=-2.4,mid=(a+b)/2;
  // back wall of the great chamber, with brick courses
  B('#705840',b-a-3,17,.6,mid,4,-10.6,'stone');
  for(let row=0;row<13;row++)for(let x=a+2.5+(row%2)*1.1,i=0;x<b-2;x+=2.2,i++)if(hash(row*31+i)<.55)B(['#7d6448','#63503a','#86705a'][(row+i)%3],2.1,.8,.12,x,-3+row*.9,-10.28,'stone');
  // ceiling of rock, stalactites, and the cracks that let daylight in
  for(let x=a+1,i=0;x<b;x+=1.9,i++){const crack=Math.abs(x-183)<1.5||Math.abs(x-207)<1.5;
    if(!crack){rockAt(x,7.3+hash(i)*.7,-8.2,1.7,1.5,2.1,i%2?'#5e4a37':'#6d5742',i);rockAt(x+.8,9.5,-9,1.8,1.7,1.9,'#4e3e2e',i+1)}
    if(i%2&&!crack)K('#6d5742',.22,.8+hash(i+5)*1.3,x,5.9,-7.4-hash(i)*1.6,{rx:Math.PI})}
  for(const x of[183,207]){const m=plain(new THREE.CylinderGeometry(.45,1.9,11,18,1,true),glowMat('#ffe6b0',.13,{side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),x,2.6,-7);m.rotation.z=.22;
    animate(x,m,t=>m.material.opacity=.11+Math.sin(t*.7+x)*.03)}
  // doorways in the hillside at both ends
  for(const x of[a+1.5,b-1.5]){for(const d of[-1,1]){mesa(x+d*1.2,-3,-8.8,2.1,12,TAN,x+d*3|0)}for(const z of[-3.2,-6.4]){B('#c29860',.8,7,.8,x,.6,z,'stone')}B('#c29860',1,.9,4.4,x,4.4,-4.8,'stone')}
  // giant pillars and colossi
  for(const x of[176,188,201,213]){const gy=ground(x,-7);B('#9a7a54',1.8,.5,1.8,x,gy+.25,-7.4,'stone');C('#a9875c',.65,8.5,x,gy+4.5,-7.4,'stone');for(const h of[1,3.8,6.4])C('#c9a064',.74,.25,x,gy+h,-7.4);B('#9a7a54',1.9,.5,1.9,x,gy+8.9,-7.4,'stone')}
  colossus(194.5,-8,1.15,'#a88a62');colossus(206,-8.4,.9,'#96795a');
  // wall paintings and sealed decorative doors
  for(const[x,t]of[[171.5,0],[182,2],[199,0],[217,2]])panel(t,3,2.2,x,ground(x,-10)+2.6,-10.15);
  for(const x of[182,210]){const gy=ground(x,-10);B('#c9a064',2.5,.4,.5,x,gy+3.4,-10,'stone');for(const d of[-1.1,1.1])B('#c9a064',.35,3.4,.5,x+d,gy+1.7,-10,'stone');if(x===210){B('#6b4a2c',1.85,3.1,.16,x,gy+1.55,-10.05,'wood');for(const h of[.6,2.4])B('#3a302a',1.85,.14,.06,x,gy+h,-9.95);B('#e0a92a',.2,.2,.08,x+.3,gy+1.5,-9.93)}}
  // broken stairways and balcony
  for(let i=0;i<9;i++)if(i!==5&&i!==6)B('#a08058',.62,.34,1.5,167.5+i*.62,-2.4+i*.33,-9.1,'stone');
  for(let i=0;i<7;i++)if(i!==3)B('#8f724e',.6,.34,1.4,222-i*.6,-2.4+i*.34,-9.1,'stone');
  // water channel
  for(const z of[-3.05,-4.35])B('#8a7052',30,.28,.22,193,y+.08,z,'stone');waterSheet(178,208,-4.2,-3.2,y+.09,.75);
  for(const x of[179.5,207]){blocks(x,-5.6)}
  // torches on the wall and on posts
  for(const x of[170,177,185,192,199,204,212,219]){const gy=ground(x,-5.6),g=new THREE.Group();g.position.set(x,gy+2.2,-5.6);world.add(g);
    C('#5a3a24',.07,1.9,x,gy+.95,-5.6,'wood');C('#3d3a38',.16,.22,x,gy+1.98,-5.6);
    for(const[c,r,h]of[['#ff5a00',.17,.62],['#ffa012',.12,.46],['#ffe79a',.065,.3]])plain(new THREE.ConeGeometry(r,h,9).translate(0,h/2,0),glowMat(c,.85),0,0,0,g);
    plain(ball(.55),glowMat('#ff8a20',.1,{blending:THREE.AdditiveBlending}),0,.25,0,g);flames.push({x,y:gy+2.5,z:-4.8,c:'#ff8a28'});
    animate(x,g,t=>{g.scale.set(1+Math.sin(t*19+x)*.09,1+Math.sin(t*13+x*2)*.17+Math.sin(t*31)*.06,1);g.rotation.z=Math.sin(t*7+x)*.07})}
  // blue crystals, glowing together
  for(const x of[174,181,190,197,203,216]){const gy=ground(x,-5);for(let i=0;i<6;i++){const d=(i-2.500)*.2,h=.45+hash(x+i)*.9;K('#59cfff',.13,h,x+d,gy+h*.42,-5-hash(i+x)*.6,{rz:-d*.7},'#12709c')}rockAt(x,gy+.08,-5.2,.8,.2,.55,'#5a4a3c',x);flames.push({x,y:gy+1,z:-4.4,c:'#35b8ff'})}
  const glow=mat('#59cfff',null,'#12709c');animate(mid,null,t=>glow.emissiveIntensity=.85+Math.sin(t*1.7)*.35,60);
  for(let x=a+3,i=0;x<b-2;x+=3.7,i++){const z=-3+(i%2)*-.25;if(x>177&&x<209)continue;if(i%3===0)pot(x,z,1.1);else if(i%3===1)blocks(x,z-2);else shards(x,z)}
  chest(212.5,-3.2);coinsAt(211.4,-3);bones(172,-3.4,.7)}

// ---------- region 5: storm valley ----------
function storm(){
  for(let x=228,i=0;x<=286;x+=19,i++)mesa(x,-1,-30-hash(i)*5,3.6+hash(i+2)*1.6,6+hash(i*5)*4,['#a9825c','#96704e','#bd946a'],i*5);
  // windmills
  for(const[x,z,h]of[[237,-9,5.2],[258,-14,6.4],[271,-8.5,4.4]]){const gy=ground(x,z);put(geo('milltower',()=>new THREE.CylinderGeometry(.55,1,1,9)),mat('#c89c66','stone'),x,gy+h/2,z,{sy:h});K('#8a4f30',.8,.9,x,gy+h+.4,z);B('#2a1a10',.45,.8,.12,x,gy+.4,z+.98);B('#2a1a10',.3,.35,.1,x,gy+h*.62,z+.82);
    const g=new THREE.Group();g.position.set(x,gy+h-.15,z+.95);world.add(g);mesh(ball(.2),'#5a3a24',0,0,0,g);
    for(let i=0;i<4;i++){const arm=new THREE.Group();arm.rotation.z=i*1.571;g.add(arm);mesh(box(.11,2.9,.09),'#6b4628',0,1.45,0,arm);for(let n=0;n<5;n++)mesh(box(.72,.06,.05),'#8a6438',.38,.95+n*.45,0,arm);if(i%2===0)mesh(box(.66,1.75,.03),'#e2d0a8',.4,1.85,-.03,arm);TwinTrekCharacter.weld(arm)}
    animate(x,g,t=>g.rotation.z=-t*(.9+h*.05))}
  // abandoned watchtowers
  for(const[x,z]of[[247,-12],[279,-13]]){const gy=ground(x,z);for(const d of[-1,1])for(const e of[-.7,.7])C('#7a5434',.11,4.6,x+d*.8,gy+2.3,z+e,'wood',{rz:d*.08});
    for(const h of[1.6,3.2])B('#6b4a2e',2,.12,.12,x,gy+h,z+.75,'wood',null,{rz:h>2?.35:-.35});B('#9a7246',2.3,.18,1.9,x,gy+4.6,z,'wood');for(let i=0;i<8;i++)if(i!==5)B('#8a6438',.22,.7,.08,x-1+i*.29,gy+5,z+.92,'wood');K('#a8623a',1.6,1,x,gy+6.2,z,{ry:.78});for(const d of[-1,1])C('#7a5434',.07,1.2,x+d,gy+5.3,z-.8,'wood')}
  // caves, buried ruins and great stones
  for(const x of[243,265]){mesa(x,-.8,-9.4,2.6,4,TAN,x);put(geo('cavemouth',()=>new THREE.CircleGeometry(1,20,0,Math.PI)),mat('#1a100a'),x,0,-6.9,{sx:1.1,sy:1.6});for(let a=0;a<=8;a++)rockAt(x+Math.cos(a*.39)*1.2,Math.sin(a*.39)*1.7,-6.9,.38,.38,.35,'#b88452',a)}
  for(const[x,z]of[[232,-5],[252,-5.5],[275,-4.6]]){const gy=ground(x,z);B('#c9a06a',3,1.3,.55,x,gy+.25,z,'stone',null,{rz:.14});B('#c9a06a',.55,1.6,.55,x-1.3,gy+.9,z,'stone',null,{rz:.14});panel(0,1.3,.8,x+.2,gy+.55,z+.3);column(x+2.4,z-.5,1.8,true)}
  for(const[x,z,h]of[[255,-9,3.6],[283,-6,2.4],[229,-11,4.2]]){mesa(x,-.5,z,1.1,h,TAN,x);rockAt(x,h,z,1.5,.6,1,'#b88452',x)}
  for(const x of[230,240,250,261,268,281]){deadTree(x,-3.6-hash(x)*2.6,.7+hash(x+1)*.3);dryBush(x+2,-2.8,1.1)}
  // rolling tumbleweeds, thin sand falls, dust devils and the storm on the horizon
  for(let i=0;i<5;i++){const m=plain(new THREE.IcosahedronGeometry(.3,1),new THREE.MeshBasicMaterial({color:'#8a6a38',wireframe:true}),0,0,-3-i*.7);
    animate(256,m,t=>{const x=228+((t*(2.2+i*.3)+i*13)%56);m.position.x=x;m.position.y=floorAt(x)*Math.max(0,1-(i*.1))+.3+Math.abs(Math.sin(t*3+i))*.45;m.rotation.set(0,0,-t*5)},60)}
  for(const[x,top,z]of[[255,3.4,-8],[229,3.9,-10],[283,2.2,-5.200]]){const n=26,p=new Float32Array(n*3),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
    const m=new THREE.Points(g,new THREE.PointsMaterial({color:'#f0c880',size:.11,transparent:true,opacity:.85}));m.frustumCulled=false;world.add(m);
    animate(x,m,t=>{const on=(t*.11+x)%1<.5;m.visible=on;for(let i=0;i<n;i++){const k=(t*.8+i/n)%1;p.set([x+1.2+Math.sin(i*9)*.12*(1+k),top*(1-k*k),z+.6],i*3)}g.attributes.position.needsUpdate=true})}
  for(const[x,z]of[[249,-18],[273,-21]]){const g=new THREE.Group();world.add(g);for(let i=0;i<9;i++)plain(new THREE.TorusGeometry(.35+i*.17,.14,5,14),glowMat('#d9b074',.3-i*.02),Math.sin(i)*.2,i*.55,0,g).rotation.x=1.571;
    animate(x,g,t=>{g.position.set(x+Math.sin(t*.25+x)*4,ground(x,z),z);g.children.forEach((r,i)=>{r.position.x=Math.sin(t*3+i*.8)*.3;r.rotation.z=t*5+i})},55)}
  for(let i=0;i<16;i++){const x=232+i*3.5+hash(i)*2,m=plain(new THREE.PlaneGeometry(13,9),new THREE.MeshBasicMaterial({map:soft,color:i%2?'#b98852':'#d2a56a',transparent:true,opacity:.6,depthWrite:false}),x,3,-22-(i%3)*3);
    animate(x,m,t=>{m.position.x=x+Math.sin(t*.3+i)*3;m.position.y=2.5+Math.sin(t*.5+i*2)*1.2;m.scale.setScalar(1+Math.sin(t*.4+i)*.18)},60)}}

// ---------- region 6: the lost kingdom temple ----------
function house(x,z,w,h){const gy=ground(x,z),c=['#dcb274','#cfa066','#e4c188'][(x|0)%3];B(c,w,h,2,x,gy+h/2,z,'stone');B('#b98a58',w+.25,.2,2.2,x,gy+h+.05,z);B('#4a2e1c',.65,1.2,.08,x-w*.2,gy+.6,z+1.02);B('#2a1a10',.45,.45,.08,x+w*.25,gy+h*.65,z+1.02);
  for(let i=0;i<4;i++)if(hash(x+i)<.6)B(c,.45,.4,2,x-w/2+.35+i*(w-.7)/3,gy+h+.3,z,'stone')}
function fountain(x,z){const gy=ground(x,z);C('#cfa870',1.5,.45,x,gy+.22,z,'stone');C('#cfa870',.18,1.3,x,gy+.9,z,'stone');C('#d8b47c',.6,.15,x,gy+1.6,z,'stone');waterSheet(x-1.02,x+1.02,z-1.02,z+1.02,gy+.47,.85);
  const n=44,p=new Float32Array(n*3),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:'#dff8ff',size:.09,transparent:true,opacity:.9}));m.frustumCulled=false;world.add(m);
  animate(x,m,t=>{for(let i=0;i<n;i++){const k=(t*.75+hash(i))%1,a=i*2.4;p.set([x+Math.cos(a)*k,gy+1.7+k*1.5-k*k*2.7,z+Math.sin(a)*k],i*3)}g.attributes.position.needsUpdate=true})}
function temple(){const D=L.door;
  // ruined homes along the sand covered road
  house(289,-10,3.4,2.4);house(294,-13,3,3.2);house(300,-9.5,2.6,1.8);house(309,-14,3.6,2.8);house(316,-11,2.8,2);
  for(let x=286,i=0;x<D-4;x+=7,i++){lantern4(x,-2.7);if(i%2)column(x+3.4,-5.4,2.8,i%4===1);else pot(x+3,-3.2,1.2,'#2f7f8a')}
  // courtyard paving, pools, fountains and golden statues
  for(let x=306;x<=D-6;x+=2.2)for(let z=-7.8;z<=-2.8;z+=1.25)B((Math.round(x*3+z))%2?'#d9b47a':'#c9a068',2.1,.05,1.18,x,.01,z,'stone');
  fountain(312,-5.4);fountain(333,-5.4);
  for(const x of[322.5]){B('#cfa870',9.4,.3,.35,x,.12,-3.5,'stone');B('#cfa870',9.4,.3,.35,x,.12,-6.3,'stone');for(const d of[-4.6,4.6])B('#cfa870',.35,.3,3,x+d,.12,-4.9,'stone');waterSheet(x-4.4,x+4.4,-6.1,-3.7,.14,.85)}
  for(const x of[307,317.5,327.500,338])goldStatue(x,-7.2);bench(309,-2.8);bench(336.500,-2.8);
  // great wall with carvings, and obelisks
  for(let x=304,i=0;x<=D-12;x+=4.2,i++){const h=3.4+(i%3===1?-1.2:0);B('#cfa26a',4,h,1,x,h/2,-12.5,'stone');for(let n=0;n<4;n++)if((n+i)%3)B('#dcb478',.6,.45,1.1,x-1.5+n,h+.2,-12.5,'stone');panel(i%2?0:1,1.8,1.5,x,1.7,-11.98)}
  for(const x of[320,329.500]){B('#dcb478',.85,6.5,.85,x,3.25,-9.6,'stone');K('#e8b83a',.62,.9,x,6.95,-9.6,{ry:.78},'#4a3400');panel(0,.6,3.4,x,3.2,-9.16)}
  // the temple itself: terraces, stair, colonnade and golden crown
  const T=D-9;
  [[26,3.4,-23,1.7],[20,3,-24,4.9],[14,2.8,-25,7.8],[8,2.6,-26,10.5]].forEach(([w,h,z,y],i)=>{B(i%2?'#d9ad6e':'#e4bd7e',w,h,6-i,T,y,z,'stone');B('#e8b83a',w+.5,.28,6.4-i,T,y+h/2,z,null,'#3a2a00');
    for(let x=-w/2+1.2;x<=w/2-1;x+=2.2){C('#efd094',.33,h*.8,T+x,y-.1,z+3.1-i*.5,'stone');B('#b98a54',.85,.22,.85,T+x,y+h*.34,z+3.1-i*.5)}});
  K('#f2c23a',2.6,3,T,13.3,-26,{ry:.78},'#6a4a00');
  for(let i=0;i<11;i++)B(i%2?'#d2a66a':'#e0b87c',6-i*.14,.34,.9,T,.16+i*.31,-13.5-i*.66,'stone');
  for(const d of[-5.5,5.5]){colossus(T+d*1.25,-15.5,2.1);}
  // the great gate behind the way out
  if(!L.noDoor){
  for(const d of[-1,1]){for(let i=0;i<6;i++)B(i%2?'#d9ad6e':'#e4bd7e',3.6-i*.22,1.2,1.8,D+d*4.3,.6+i*1.2,-5.4,'stone');B('#e8b83a',2.8,.3,2.1,D+d*4.3,7.35,-5.4,null,'#3a2a00');panel(d<0?0:1,1.7,3.6,D+d*4.3,2.9,-4.45);
    colossus(D+d*7.6,-5.8,1.35);lantern4(D+d*2.4,-2.9)}
  B('#e4bd7e',5.2,1.1,1.5,D,5.9,-5.4,'stone');B('#e8b83a',5.6,.25,1.7,D,6.55,-5.4,null,'#3a2a00');panel(0,4,.8,D,5.9,-4.6);
  put(geo('sundisc',()=>new THREE.CylinderGeometry(.75,.75,.2,28)),mat('#ffd04a',null,'#8a5a00'),D,7.35,-5,{rx:1.571});
  for(const d of[-3.3,3.3]){const x=D+d,g=new THREE.Group();g.position.set(x,4.6,-4.3);world.add(g);const f=mesh(new THREE.PlaneGeometry(.8,1.9,6,1),'#a8321f',0,-.95,0,g);f.material.side=THREE.DoubleSide;const p=f.geometry.attributes.position;
    animate(x,f,t=>{for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*5+t*3+d)*.09);p.needsUpdate=true})}
  }
  for(let x=D+11;x<L.end+34;x+=6)house(x,-10-hash(x)*4,3,2+hash(x+1)*2);
  chest(340,-3.6);coinsAt(341,-3.2);shards(303,-3);barrel(296,-3.4);barrel(296.700,-3.8)}

// ---------- distant land, sky, drifting sand ----------
function distant(){
  for(let x=-44,i=0;x<L.end+50;x+=9.5,i++){const r=region(x);if(r===3)continue;const h=3.5+hash(i+11)*4;
    if(i%3===1)K(FAR[i%3],6+hash(i)*3,h*1.2,x,h*.5-1,-48,{ry:.78});else mesa(x,-1.5,-46-hash(i)*3,3.6+hash(i*3)*2.5,h,FAR,i)}
  for(const[x,s]of[[300,7],[322,5],[374,8],[392,5.5]])K('#d9ad72',s,s*1.3,x,s*.6-1,-40-(x%3),{ry:.78})}
// a haze-coloured outline of the temple that can be seen from the very start
function landmark(){const g=new THREE.Group();world.add(g);const m=new THREE.MeshBasicMaterial({color:'#c49a80',fog:false}),gold=new THREE.MeshBasicMaterial({color:'#f2c865',fog:false});
  const add=(geo,x,y,mm=m)=>plain(geo,mm,x,y,0,g);[[24,5,2],[17,4,6.5],[11,3.6,10.3],[6,3,13.6]].forEach(([w,h,y])=>add(box(w,h,1),0,y));add(new THREE.ConeGeometry(2.6,3.4,4),0,16.8,gold);
  for(const x of[-17,17]){add(new THREE.ConeGeometry(7,11,4),x,4)}for(const x of[-9,9]){add(box(1.1,12,1),x,5);add(new THREE.ConeGeometry(.85,1.5,4),x,11.7,gold)}return g}
function makeSky(){const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,uniforms:{top:{value:new THREE.Color()},low:{value:new THREE.Color()},uT:wind},
  vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform vec3 top,low;uniform float uT;
  float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec3 c=mix(low,top,smoothstep(0.,.4,v.y));vec2 p=vec2(atan(v.x,-v.z)*5.+uT*.015,v.y*18.);
  float k=n(p)*.55+n(p*2.3)*.3+n(p*5.1)*.15;c=mix(c,vec3(1.,.96,.9)*(.7+low*.32),smoothstep(.52,.78,k)*smoothstep(.015,.09,v.y)*.85);gl_FragColor=vec4(c,1.);}`});
  const d=new THREE.Mesh(new THREE.SphereGeometry(190,32,20),m);d.renderOrder=-10;d.frustumCulled=false;world.add(d);return d}
const t0=()=>0;
function makeDust(){const n=LOW?220:520,p=new Float32Array(n*3),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({color:'#ffe2a8',size:.07,map:soft,transparent:true,opacity:.85,depthWrite:false}));m.frustumCulled=false;world.add(m);
  // low points are sand blowing over the ground, the rest float in the air
  let run=0,was=t0();
  const veils=Array.from({length:6},(_,i)=>{const v=new THREE.Mesh(new THREE.PlaneGeometry(9,1.5),new THREE.MeshBasicMaterial({map:soft,color:'#fbe6bc',transparent:true,opacity:0,depthWrite:false}));v.frustumCulled=false;v.visible=false;world.add(v);return v});return{m,move(t,under,windy){const speed=under?.15:1.2+windy*5;run+=Math.max(0,Math.min(.1,t-was))*speed;was=t;
    veils.forEach((v,i)=>{const x=camX-18+(((i*6.3+run*(1.1+i*.07)-camX)%36)+36)%36;v.visible=windy>.02;v.material.opacity=windy*.6;v.position.set(x,floorAt(x)+.4+(i%3)*.75,i%2?1.8:-3.5)});for(let i=0;i<n;i++){const low=i%3>0&&!under;
    const x=camX-24+(((hash(i)*48+run*(.6+hash(i+1))-camX)%48)+48)%48;
    const y=low?floorAt(x)+.06+hash(i+2)*.3*(1+windy*3)+Math.sin(t*3+i)*.04:(under?-2:0)+hash(i+2)*6+Math.sin(t*.6+i)*.3;p.set([x,y,-7+hash(i+3)*11],i*3)}
    g.attributes.position.needsUpdate=true;m.material.size=under?.05:.07+windy*.14}}}
function puffs(){for(let i=0;i<14;i++){const base=i<9?i*6:232+(i-9)*10,m=plain(new THREE.PlaneGeometry(3,1.5),new THREE.MeshBasicMaterial({map:soft,color:'#f2cf94',transparent:true,depthWrite:false}),base,.5,-3.8-(i%3));
  animate(base,m,t=>{const k=(t*.13+hash(i))%1;m.position.set(base+k*7,floorAt(base)+.3+k*.9,m.position.z);m.scale.setScalar(.5+k*1.6);m.material.opacity=Math.sin(k*3.14)*.42},45)}}

// ---------- wildlife ----------
const Z=window.TwinTrekDesertAnimals;
function wildlife(){Z.clear();const on=(z)=>(x,at=z)=>ground(x,at);
  const roam=(type,x0,x1)=>type==='snake'||type==='scorpion'||type==='tortoise'?x0+Math.sign(x1-x0||1)*Math.max(4,Math.abs(x1-x0)):x1;
  const put4=(type,x0,x1,z,o={})=>(x1=roam(type,x0,x1),o.rest=Math.min(o.rest===undefined?5:o.rest,type==='croc'?o.rest:1.5),hall(x0))||Z.add(type,world,Object.assign({x0,x1,z,heightAt:on(z),y:ground(x0,z)},o));
  put4('camel',5,15,-7.2,{speed:.8,rest:6,loop:1.2});put4('camel',17,12,-9.4,{speed:.6,rest:8,scale:.85,graze:true,loop:1.2});put4('camel',29,38,-4.9,{speed:.7,rest:7,loop:1.2});
  put4('camel',64,69.500,-5.2,{speed:.5,rest:11,graze:true,scale:.95});put4('camel',292,304,-4.6,{speed:.75,rest:6});put4('camel',285,289,-6.5,{rest:9,scale:.85});
  put4('tortoise',66,72,-2.9,{speed:.16,rest:8,scale:.9});put4('tortoise',105,108,-7,{speed:.12,rest:12,scale:.7});put4('tortoise',320,325,-2.8,{speed:.14,rest:10});
  put4('fox',21,27,-3.3,{speed:1.1,rest:6,loop:1.2});put4('fox',54,44,-6,{speed:3,rest:5,scale:.9});put4('fox',233,246,-3,{speed:3.2,rest:7});put4('fox',300,306,-3.1,{speed:1,rest:8});
  for(const[cx,z]of[[39,-3],[112,-3.4],[263,-3.3]]){rockAt(cx+.2,ground(cx,z-1),z-1,.9,.3,.6,'#b88c5c',cx);for(let i=0;i<4;i++)put4('meerkat',cx+i*.62,cx+i*.62+.8,z-(i%2)*.45,{scale:i===3?.75:1,phase:i*.23+cx*.01})}
  for(const[x,z,top,c]of[[16.5,-3,.42,'#8a8a3c'],[118,-3.2,.5,'#b06a34'],[157,-2.9,.45,'#7a7a38'],[248,-3.1,.45,'#9a7a3a']]){const gy=ground(x,z);rockAt(x,gy+.08,z,1.1,top-.1,.55,'#a98a68',x|0);put4('lizard',x-.55,x+.55,z,{speed:.35,rest:3,color:c,heightAt:()=>gy+top,scale:1.1})}
  put4('croc',76,84,-8.5,{speed:.55,rest:2,swim:true,heightAt:()=>-.6});put4('croc',102,91,-10,{speed:.4,rest:3,swim:true,heightAt:()=>-.6,scale:.85});
  for(const[x,r]of[[76.500,13],[95,7]]){rockAt(x,-.38,-4.7,1.5,.22,.85,'#a98c66',x|0);put4('croc',x-.1,x+.1,-4.7,{speed:.02,rest:r,heightAt:()=>-.2,scale:.85})}
  for(const[x,z]of[[31,1.75],[46,-2.4],[143,1.8],[173,-2.3],[269,1.7],[311,-2.4]])put4('scorpion',x,x+1.6,z,{speed:.28,rest:4,scale:1.15});
  for(const[x,c]of[[17,'#c9a265'],[39,'#b98a52'],[53,'#d4b47a']])put4('snake',x,x+1.4,-1.6,{speed:.3,rest:3,color:c,scale:1.25});
  // eagles circle the peaks and come down to rest on a rock
  [[20,7.5,-12,[24,3.4,-10]],[134,8.4,-9,[145,3.95,-5.6]],[257,8,-10,[255,4.3,-9]],[330,9,-12,[320,7.5,-9.6]]].forEach(([x,y,z,perch],i)=>x===134||Z.add('eagle',world,{x0:x,x1:x,y,z,radius:7+i,speed:.32,phase:i*.27,perch,scale:1.45}));
  mesa(24,-.3,-10,.9,3.5,TAN,24)}

// ---------- put the map together ----------
const oldPlatform=platform;platform=function(q,T,w){if(T!==THEMES.desert)return oldPlatform(q,T,w);
  return Object.assign({amp:0,vy:0,ph:0},q,{m:new THREE.Group(),base:q.top,off:0,d:0,dy:0,fell:0,solid:true,timer:0})};
const oldHorizon=horizon;horizon=function(end,T){if(T!==THEMES.desert)return oldHorizon(end,T);
  anim=[];flames=[];palms=0;
  crownGeo=makeCrown();crownMat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:'#0c1604'});
  const px=new Uint8Array(32*64*4);for(let x=0;x<32;x++){const ph=hash(x+1)*7,sh=.45+hash(x+2)*.55,edge=Math.min(1,Math.min(x,31-x)/5);for(let y=0;y<64;y++){const v=Math.max(0,Math.sin(y*.39+ph))*sh;px.set([110+145*v,200+55*v,215+40*v,230*edge],(y*32+x)*4)}}
  falls=new THREE.DataTexture(px,32,64,THREE.RGBAFormat);falls.wrapT=THREE.RepeatWrapping;falls.magFilter=THREE.LinearFilter;falls.repeat.set(1,2);falls.needsUpdate=true;
  terrain();distant();scatter();dunes();oasis();temple();puffs();wildlife();
  sky=makeSky();dust=makeDust();far=landmark();
  // two lamps follow whichever torches and crystals are nearest
  lights=Array.from({length:LOW?1:2},()=>{const l=new THREE.PointLight('#ff8a28',0,12,2);world.add(l);return l})};

const oldBuild=build;build=function(n){hemi.color.set('#fff');anim=[];sky=null;Z.clear();oldBuild(n);if(!mine())return;
  river.visible=river.bed.visible=false;clouds.forEach(c=>c.visible=false);leaves.forEach(l=>l.visible=false)};
const oldMove=moveWorld;moveWorld=function(dt,t){oldMove(dt,t);if(mine())clock=t};

// ---------- light changes as you travel: bright noon, dim underground, warm evening ----------
let gust=0;
const col=(a,b,k)=>new THREE.Color(a).lerp(new THREE.Color(b),k);
const render=gl.render.bind(gl);gl.render=(s,c)=>{
  if(s===scene&&mine()&&sky){const t=clock%100000,x=camX;
    const under=smooth(162,180,x)*(1-smooth(218,228,x)),k=(t%28)/28,windy=gust=k<.3?Math.sin(k/.3*Math.PI)*.8*(1-under):0,eve=smooth(262,335,x);
    const top=col('#3d8fd6','#6a5a9e',eve).lerp(new THREE.Color('#8c9bb0'),windy*.55),low=col('#f6e2b8','#ffad6a',eve).lerp(new THREE.Color('#d9b27c'),windy*.65);
    sky.material.uniforms.top.value.copy(top);sky.material.uniforms.low.value.copy(low);sky.position.copy(c.position);
    sun.color.copy(col('#fff0c8','#ffb066',eve));sun.intensity=.72-under*.42-windy*.08;hemi.intensity=.56-under*.16;hemi.color.copy(col('#ffffff','#a9bde8',under));
    scene.fog.color.copy(low).lerp(new THREE.Color('#1c1522'),under);scene.fog.near=30+zoom-windy*8;scene.fog.far=125+zoom-windy*75-under*55;
    disc.visible=under<.5;disc.material.color.copy(col('#fff6c8','#ff9a4a',eve));disc.position.set(x+17-eve*30,13-eve*7,-60);
    flies.forEach(f=>f.visible=false);leaves.forEach(l=>l.visible=false);
    falls.offset.y=(t*.85)%1;
    for(const a of anim){const near=Math.abs(a.x-x)<a.reach+zoom;if(a.obj)a.obj.visible=near;if(near)a.f(t)}
    Z.update(t,x);dust.move(t,under>.5,windy);
    const close=flames.slice().sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x));
    lights.forEach((l,i)=>{const f=close[i];if(!f)return;l.position.set(f.x,f.y,f.z);l.color.set(f.c);l.intensity=under*(1.5+Math.sin(t*13+f.x)*.18)});
    far.position.set(x+(L.door-x)*.11,-1,-100);far.visible=x<282&&under<.5}
  render(s,c)};

// ---------- soft desert wind ----------
let air=null;
setInterval(()=>{const on=playing&&mine()&&window.TwinTrekSound();if(!ac||(!air&&!on))return;
  if(!air){const b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=(v+.02*(Math.random()*2-1))/1.02;d[i]=v*3.5}
    const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=b;n.loop=true;f.type='bandpass';f.frequency.value=420;f.Q.value=.7;g.gain.value=0;n.connect(f).connect(g).connect(ac.destination);n.start();air={f,g}}
  const now=ac.currentTime,breeze=Math.sin(now*.37)*.6+Math.sin(now*.91)*.4;
  air.g.gain.setTargetAtTime(on?.11+breeze*.05+gust*.1:0,now,.6);air.f.frequency.setTargetAtTime(420+breeze*170+gust*400,now,.8)},300);

// ---------- the picture on the map card ----------
art[3]=(()=>{const c=document.createElement('canvas'),g=c.getContext('2d');c.width=480;c.height=300;
  const poly=(f,...p)=>{g.fillStyle=f;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()};
  const sky=g.createLinearGradient(0,0,0,200);sky.addColorStop(0,'#5a62a8');sky.addColorStop(1,'#ffc27a');g.fillStyle=sky;g.fillRect(0,0,480,300);
  g.fillStyle='#fff2c0';g.beginPath();g.arc(370,70,26,0,7);g.fill();
  poly('#b9735e',0,190,40,120,90,120,130,190);poly('#a9644f',360,190,400,100,440,100,480,160,480,190);
  [[150,330,160,190],[175,305,132,162],[200,280,108,134]].forEach(([a,b,y,z])=>{poly('#d99a55',a,z,a+8,y,b-8,y,b,z);g.fillStyle='#f2c85a';g.fillRect(a+6,y,b-a-12,4);g.fillStyle='#8a5430';for(let x=a+16;x<b-10;x+=18)g.fillRect(x,y+8,5,z-y-8)});
  poly('#ffd35a',220,108,240,76,260,108);poly('#7a4426',228,190,232,160,248,160,252,190);
  g.fillStyle='#e8ad58';g.beginPath();g.moveTo(0,190);g.quadraticCurveTo(110,150,230,192);g.quadraticCurveTo(360,225,480,180);g.lineTo(480,300);g.lineTo(0,300);g.fill();
  g.fillStyle='#c9813c';g.beginPath();g.moveTo(0,250);g.quadraticCurveTo(160,205,320,268);g.quadraticCurveTo(410,295,480,265);g.lineTo(480,300);g.lineTo(0,300);g.fill();
  g.fillStyle='#2fb0ac';g.beginPath();g.ellipse(360,238,82,16,0,0,7);g.fill();
  for(const[x,y,h]of[[292,236,70],[432,240,82],[56,262,104]]){g.strokeStyle='#7a5230';g.lineWidth=8;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+4,y-h/2,x+16,y-h);g.stroke();g.strokeStyle='#3f7a2a';g.lineWidth=6;for(let a=0;a<7;a++){g.beginPath();g.moveTo(x+16,y-h);g.quadraticCurveTo(x+16+Math.cos(a)*30,y-h-24,x+16+Math.cos(a*1.05)*44,y-h+Math.sin(a)*14);g.stroke()}}
  // camel
  g.fillStyle='#6b3f22';for(const x of[132,146,176,190])g.fillRect(x,224,5,32);g.beginPath();g.ellipse(163,224,36,15,0,0,7);g.fill();g.beginPath();g.ellipse(160,208,17,14,0,0,7);g.fill();
  poly('#6b3f22',190,220,204,188,214,188,202,228);g.beginPath();g.ellipse(214,189,13,8,0,0,7);g.fill();
  return c.toDataURL('image/jpeg',.9)})();
window.TwinTrekDesert={level:L,regions:NAMES.map((name,i)=>({name,from:R[i],to:R[i+1]})),animals:Z.list,groundAt:ground};
cards();
})();

// Map 4 extra detail: rocks, pebbles, grass, ruins, camp, flags, birds and blowing sand.
// Repeated things are drawn as instances, so thousands of pieces cost only a few draw calls.
(()=>{
// open-air stretches only (not inside the pyramid, the bridge or the temple)
const OPEN=[[-6,56],[116,150]];
let group=null,birds=[],sand=null,flags=[];
const R=n=>{const q=Math.sin(n*127.1)*43758.5453;return q-Math.floor(q)};
const G=(x,z)=>window.TwinTrekDesert.groundAt(x,z);
const std=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.95,flatShading:true},o));
const spot=(i,near,far)=>{const[a,b]=OPEN[i%5<3?0:1],x=a+R(i+.3)*(b-a),front=i%6===0;
  return[x,front?2.6+R(i+.7)*2.6:-(near+R(i+.9)*(far-near))]};
function scatter(n,geo,colors,near,far,size,seed,lift=0,tilt=3){
  const m=new THREE.InstancedMesh(geo,std('#ffffff'),n),o=new THREE.Object3D(),c=new THREE.Color();
  for(let i=0;i<n;i++){const k=i+seed,[x,z]=spot(k,near,far),s=size*(.45+R(k+2)*1.1);
    o.position.set(x,G(x,z)+s*lift,z);o.rotation.set((R(k+3)-.5)*tilt,R(k+4)*6.28,(R(k+5)-.5)*tilt);
    o.scale.set(s,s*(.6+R(k+6)*.5),s);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(colors[i%colors.length]))}
  m.frustumCulled=false;m.receiveShadow=true;group.add(m)}
function add(geo,mat,x,y,z,parent=group){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,8);
function ruin(x,z,n){const stone=[std('#c9a06a'),std('#b58a58'),std('#d6b07a')],y=G(x,z)-.15;
  for(let row=0;row<4;row++)for(let k=0;k<6;k++){if(R(n+row*7+k)<row*.22)continue;
    add(box(.82,.42,.6),stone[(row+k)%3],x+k*.85+(row%2)*.4,y+.22+row*.43,z).rotation.y=(R(n+k+row)-.5)*.12}}
function camp(x,z){const y=G(x,z),wood=std('#7a5230');
  const tent=add(new THREE.ConeGeometry(1.7,1.8,4),std('#b8543a'),x,y+.9,z);tent.rotation.y=.78;
  add(new THREE.ConeGeometry(.45,1.1,3),std('#3a241a'),x,y+.5,z+1.05);
  add(box(2.2,.04,1.3),std('#8c3b4a'),x+2.4,y+.04,z+.6);
  for(let i=0;i<3;i++)add(box(.6,.55,.6),wood,x-2+i*.25,y+.28+(i===2?.55:0),z+(i%2)*.7).rotation.y=i*.4;
  for(let i=0;i<5;i++)add(cyl(.05,.05,.8),wood,x+2.4,y+.12,z+.6).rotation.set(1.4,i*1.25,0);
  const fire=add(new THREE.ConeGeometry(.22,.6,6),new THREE.MeshBasicMaterial({color:'#ffa02c'}),x+2.4,y+.42,z+.6);flags.push({o:fire,fire:1})}
function flag(x,z,c){const y=G(x,z);add(cyl(.05,.07,3.4),std('#6e4a28'),x,y+1.7,z);
  const g=new THREE.PlaneGeometry(1.3,.7,8,1);g.translate(.65,0,0);
  flags.push({o:add(g,std(c,{side:THREE.DoubleSide}),x,y+3,z),x})}
function make(){group=new THREE.Group();world.add(group);birds=[];flags=[];
  const rock=new THREE.DodecahedronGeometry(1);
  scatter(900,rock,['#b08a5e','#9c7650','#c8a574','#8a6a4c'],2.6,16,.07,10,.3);       // pebbles
  scatter(140,rock,['#a87f56','#957050','#bd9566'],3.5,20,.38,2000,.25);              // rocks
  scatter(30,rock,['#a06c48','#b88258'],14,30,1.5,4000,.3,.5);                        // boulders
  const blade=new THREE.ConeGeometry(.12,1,3);blade.translate(0,.5,0);
  scatter(700,blade,['#b9a050','#a58c3e','#cbb566','#8f8a3e'],2.6,14,.4,5000,0,.7);   // dry grass
  scatter(120,cyl(.09,.14,1),['#6e5038','#86654a'],3,18,.55,7000,.08,3.1);            // fallen branches
  ruin(8,-9,1);ruin(33,-12,40);ruin(124,-9,80);ruin(139,-13,120);
  camp(20,-7);camp(132,-8);
  [[2,-5,'#c8372f'],[27,-6,'#2f6f9a'],[47,-5,'#e8b83a'],[119,-5,'#c8372f'],[145,-6,'#2f6f9a']].forEach(([x,z,c])=>flag(x,z,c));
  const wing=new THREE.BufferGeometry();wing.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.14,0,0,-.14,.8,0,0],3));
  const dark=new THREE.MeshBasicMaterial({color:'#3a2c26',side:THREE.DoubleSide});
  for(let i=0;i<9;i++){const b=new THREE.Group(),l=new THREE.Mesh(wing,dark),r=new THREE.Mesh(wing,dark);r.scale.x=-1;b.add(l,r);group.add(b);birds.push({b,l,r,i})}
  const p=new Float32Array(600*3);for(let i=0;i<600;i++)p.set([(R(i)-.5)*44,R(i+1)*3.5,(R(i+2)-.5)*14],i*3);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
  sand=new THREE.Points(g,new THREE.PointsMaterial({color:'#f4ddaa',size:.05,transparent:true,opacity:.6,depthWrite:false}));sand.frustumCulled=false;group.add(sand)}
const oldBuild=build;build=function(n){group=null;oldBuild(n);if(level===3)make()};
let last=0;
(function frame(ms){requestAnimationFrame(frame);const t=(ms||0)/1000,dt=Math.min(.05,t-last);last=t;
  if(!group||level!==3)return;
  birds.forEach(({b,l,r,i})=>{b.position.set(camX+((t*(1.2+i*.12)+i*7)%60)-30,7+(i%3)*.9+Math.sin(t+i)*.4,-12-i);
    l.rotation.z=Math.sin(t*5+i)*.5;r.rotation.z=-l.rotation.z});
  flags.forEach(f=>{if(f.fire){f.o.scale.y=1+Math.sin(t*13)*.18+Math.sin(t*23)*.08;return}
    if(Math.abs(f.x-camX)>30)return;const a=f.o.geometry.attributes.position;
    for(let i=0;i<a.count;i++){const x=a.getX(i);a.setZ(i,Math.sin(x*4-t*6+f.x)*.14*x)}a.needsUpdate=true});
  // sand blows only in the open air
  sand.visible=OPEN.some(([a,b])=>camX>a-8&&camX<b+8);
  if(sand.visible){const a=sand.geometry.attributes.position;
    for(let i=0;i<a.count;i++){let x=a.getX(i)+dt*(3+R(i)*2);if(x>22)x-=44;a.setX(i,x)}
    a.needsUpdate=true;sand.position.set(camX,G(camX,0),0)}})();
})();
