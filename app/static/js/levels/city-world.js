// Map 3: city street (environment only, tasks come next). Every wrapper passes other maps through.
(()=>{
const PIT=[46,72],DEEP=-3.6,inPit=x=>x>PIT[0]&&x<PIT[1];
const L=course('Namma Nagara','city',k=>{k.ground(52,0);k.stone(26,DEEP);k.ground(50,0)});
// short walkway over the near end of the pit, and the trolley (its top can be stood on)
const CART_AT=51;L.p.splice(2,0,{a:46,b:52.5,top:0,t:'s'},{a:CART_AT-.5,b:CART_AT+.5,top:DEEP+.92,t:'s',cart:1});
L.checks=[{x:-3,y:0},{x:19,y:0},{x:43,y:0},{x:73.2,y:0}];LEVELS[2]=L;
THEMES.city=Object.assign({},THEMES.day,{top:'#4f95d8',low:'#ffe2bd',fog:'#dfe1e2',sun:'#ffe6bd',power:.9,hemi:.66,under:'#6a6258',leaf:['#3f7f2e','#5b9a38','#7cb246']});
const mine=()=>LEVELS[level].theme==='city',ROADS=[26,78],PARK=[44,66],EXIT=L.door;
const onRoad=(x,m=0)=>ROADS.some(r=>Math.abs(x-r)<4+m),inPark=x=>x>PARK[0]&&x<PARK[1];
let cars=[],people=[],lamps=[],drones=[],train=null,flyers=[],bots=[],holos=[],steam=[],walk=[];

const B=(c,w,h,d,x,y,z,tex,glow,o={})=>put(geo('unit',()=>box(1,1,1)),mat(c,tex,glow),x,y,z,Object.assign({sx:w,sy:h,sz:d},o));
const C=(c,r,h,x,y,z,glow)=>put(geo('cyl',()=>tube(1,1,1)),mat(c,null,glow),x,y,z,{sx:r,sy:h,sz:r});
const M=(g,c,x,y,z,p=world)=>mesh(g,c,x,y,z,p);
function sign(text,w,x,y,z,bg,fg='#fff'){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,256,64);g.fillStyle=fg;g.font='bold 36px sans-serif';g.textAlign='center';g.fillText(text,128,45,240);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.position.set(x,y,z+.03);world.add(m)}

// ---------- shops and homes: real doors, framed windows, sills, awnings, balconies ----------
const ITALY=['#d9a05b','#c96f4a','#efe0bd','#9aae8c','#d98f78','#8ea6b8','#e8c48a','#b9603f','#e6b7b2','#7f9f9a','#f2d27a','#b7a6c4','#f4efe6'];
const FIRMS=['NIMBUS SOFT','KAVERI BANK','LUMEN MEDIA','ROSSI & CO','ORBIT LABS'];
const WALL=['#c9775a','#e3c9a0','#8fa9b8','#d9d2c4','#a8605a','#9db08a','#d8a05a'];
const SHOPS=['CAFE','BOOKS','BAKERY','PHARMACY','FLOWERS','NOODLES','GELATO','MARKET','BANK','CYCLES'];
function building(x,w,i,top){const z=top?-.42:-9,f=z+1.52,udupi=10>=x-w/2-.06&&10<x+w/2+.06,floors=top?Math.floor((top-2.1)/1.4)+1:udupi?2:[2,4,3,5,2,3][i%6],h=top||2.7+(floors-1)*1.4,wall=ITALY[(i*5)%13],style=i%3,trim='#f3e6cc',green=['#3f6b4f','#3d5f7a','#7a4a32'][style];
  B(ITALY[(i*3+4)%13],w,2.55,3,x,1.27,z);B(wall,w,h-2.55,3,x,(h+2.55)/2,z);B(trim,w+.1,.16,3.1,x,2.55,z);
  if(!top&&i%4===1){C(wall,.7,h-2.55,x-w/2+.55,(h+2.55)/2,f-.4);const cap=M(new THREE.ConeGeometry(.9,.9,20),'#a9512f',x-w/2+.55,h+.65,f-.4)}
  if(!top&&i%4===2){const g=new THREE.Shape();g.moveTo(-w*.35,0);g.lineTo(0,1.2);g.lineTo(w*.35,0);M(new THREE.ExtrudeGeometry(g,{depth:.25,bevelEnabled:false}),wall,x,h+.15,f-.3);M(new THREE.CircleGeometry(.28,20),'#f3e6cc',x,h+.6,f-.04)}
  if(top)B(trim,w+.04,.14,3.08,x,h-.045,z);
  else if(style===0){B('#a9512f',w+.25,.22,3.5,x,h+.11,z);for(let a=-w/2+.15;a<w/2;a+=.3)B('#c0643c',.16,.14,.5,x+a,h+.15,f+.28)}
  else if(style===1){B(trim,w+.2,.4,3.2,x,h+.2,z);for(let a=-w/2+.6;a<w/2-.4;a+=1.1){C('#8a4b30',.2,.3,x+a,h+.55,z+.9);C('#4f8a38',.3,.35,x+a,h+.85,z+.9)}}
  else{B(trim,w+.15,.15,3.2,x,h,z);B(wall,w*.5,.8,2,x,h+.4,z);B('#a9512f',w*.55,.18,2.4,x,h+.9,z)}
  const n=w>5.5?2:1,gap=w/n;
  for(let r=1;r<floors;r++)for(let k=0;k<n;k++){const a=x-w/2+gap*(k+.5),y=3.3+(r-1)*1.4,bal=(r+k+i)%3!==0;
    const t=(i+r)%4,ww=t===1?.8:t===3?1.55:1.14,wh=t===1?1.05:.86;
    B(trim,ww+.16,wh+.14,.06,a,y,f);B('#5d7f99',ww,wh,.08,a,y,f,null,'#101c26');B(trim,.05,wh,.1,a,y,f);
    if(t===1){const c=M(new THREE.CircleGeometry(ww/2+.08,20,0,Math.PI),trim,a,y+wh/2+.07,f+.05)}
    if(t===3)B(trim,.05,wh,.1,a-.4,y,f);
    if(t===2){B(wall,ww+.3,.2,.4,a,y+.6,f+.2);for(const d of[-.66,.66])B(wall,.14,1.1,.4,a+d,y,f+.2)}
    if(bal){const bw=Math.min(gap-.15,i%2?2.3:1.8);B(trim,bw,.1,.6,a,y-.55,f+.3);B(i%3?'#33363b':trim,bw,.06,.05,a,y-.1,f+.58);for(let q=-bw/2+.05;q<=bw/2;q+=.22)B(i%3?'#33363b':trim,.035,.44,.035,a+q,y-.3,f+.58);if(top){for(const d of[-1,0,1])flower(a+d*bw/3,y-.45,f+.45,['#d94f4f','#e86aa6','#f2b830'][(i+r+d+1)%3])}else if(i%2)flower(a-bw/3,y-.45,f+.45,'#d94f4f')}
    else for(const d of[-1,1])B(green,.3,wh+.08,.08,a+d*(ww/2+.2),y,f+.03)}
  for(const d of[-w/4,w/4]){B(trim,1.3,1.4,.06,x+d,.7,f);B('#3d4f5c',1.14,1.34,.08,x+d,.7,f+.01);B('#6b3f28',.05,1.34,.04,x+d,.7,f+.06)}
  for(let k=0,a=-w/2+.2;a<w/2-.3;a+=.36,k++)B(k%2?'#f6ead2':['#a8432f','#3f6b4f','#3d5f7a','#b9843a'][i%4],.36,.05,.8,x+a+.18,1.82,f+.42,null,null,{rx:.38});
  sign(udupi?'UDUPI CAFE':SHOPS[i%SHOPS.length],Math.min(w-.8,udupi?3.4:2.4),x,2.27,f+.06,trim,udupi?'#1f6b47':'#6b3424');
  if(!top&&!udupi&&floors>3)sign(FIRMS[i%5],Math.min(w-.6,3.6),x,h-.35,f+.08,['#1d3557','#7a2e2a','#1f5c4a'][style],'#fdf6e3')}
function palm(x,z,h){for(let k=0;k<6;k++)C(k%2?'#8a7052':'#9a805f',.13-k*.01,h/6,x+k*k*.008,h/12+k*h/6,z);const t=x+.2;for(let k=0;k<9;k++){const a=k*.7;B(k%2?'#3f7d34':'#57963f',1.5,.05,.32,t+Math.cos(a)*.65,h-.1,z-Math.sin(a)*.65,'leaf',null,{ry:a,rz:-.32})}C('#6b8f3a',.2,.25,t,h,z)}

// ---------- food shops: counter, steel pots, plates, menu board, tables ----------
const FOOD=[];
const nearFood=(x,m)=>FOOD.some(q=>Math.abs(x-q[0])<4+m);
function foodShop([x,name,col,fg,menu],i){const z=-6.6,udupi=!i;
  B('#f1e3c2',7.4,3.3,1.6,x,1.65,z-.6,'stone');B(col,7.8,.7,2,x,3.65,z-.4);B('#8a3a22',8,.18,2.6,x,4.1,z-.3,null,null,{rx:.12});
  sign(name,5.4,x,5,z+1,col,fg);for(const d of[-2.4,2.4])C('#9aa0a6',.05,.7,x+d,4.3,z+.95);sign(menu,2.6,x-1.8,2.65,z+.23,'#17201a','#ffe9a8');sign(udupi?'ಉಡುಪಿ ಹೋಟೆಲ್':'OPEN 24 H',2.2,x+1.9,2.65,z+.23,col,fg);
  B('#10151c',6.6,1.5,.06,x,1.45,z+.22);B('#ffd9a0',6,.08,.05,x,2.2,z+.27,null,'#c08030');
  B('#8a5a30',6.8,.85,.7,x,.42,z+.75,'wood');B('#d7dce0',7,.08,.85,x,.9,z+.75);
  for(let k=0;k<4;k++){const a=x-2.7+k*.75;C('#cfd6dc',.24,.34,a,1.12,z+.7);C('#eef2f5',.26,.05,a,1.31,z+.7);B('#31363f',.08,.08,.08,a,1.38,z+.7)}
  for(let k=0;k<4;k++){const a=x+.5+k*.7;C('#2f7d3f',.27,.03,a,.96,z+.85);for(let n=0;n<3;n++)C(['#fff8ee','#c9822f','#f2c230'][(k+n)%3],.08,.07,a-.12+n*.12,1.02,z+.85+(n%2)*.1)}
  for(const d of[-3.55,3.55]){C('#8a9098',.07,3.3,x+d,1.65,z+1);B('#ffcf6a',.22,.3,.22,x+d,2.7,z+1.1,null,'#a06010')}
  for(const d of[-2,2.2]){C('#cfd6dc',.5,.05,x+d,.62,-4.2);C('#59616c',.05,.62,x+d,.31,-4.2);C('#2f7d3f',.16,.02,x+d-.15,.66,-4.2);C('#cfd6dc',.07,.14,x+d+.2,.72,-4.1);for(const e of[-.75,.75]){C('#d9483b',.2,.08,x+d+e,.4,-4.2);C('#59616c',.04,.4,x+d+e,.2,-4.2)}}
  if(udupi){for(const d of[-4.1,4.1]){C('#7a9a3a',.09,1.3,x+d,.65,z+1.2);for(let k=0;k<6;k++)B('#3f9a3a',.2,1,.04,x+d+Math.cos(k)*.3,1.5,z+1.2+Math.sin(k)*.2,null,null,{rz:Math.cos(k)*.9,rx:Math.sin(k)*.6})}
    for(let k=0;k<16;k++)C('#f6f2e8',.05,.015,x+Math.cos(k*.39)*.8,.02,-3.4+Math.sin(k*.39)*.4);for(let k=0;k<22;k++)C(k%2?'#f29a1a':'#ffd23a',.09,.14,x-3.4+k*.325,3.15-Math.sin(k/21*Math.PI*4)**2*.18,z+1.05)}}
// low stalls on the camera side of the street, short enough not to hide anyone
function stall(x,i){B('#d9d5cc',4.6,.3,1.3,x,.15,5.5);B('#57903c',4.4,.08,1.1,x,.33,5.5,'grass');for(let k=0;k<14;k++)flower(x-1.9+k*.29,.34,5.3+(k%3)*.2,['#e8697d','#f4c542','#f6f3ee'][(i+k%2)%3]);
  for(const d of[-1.4,1.4]){C('#3f7a30',.32,.3,x+d,.5,5.7);C('#57963f',.2,.18,x+d,.73,5.7)}}

// ---------- street furniture ----------
function lamp(x){C('#31363f',.07,3.6,x,1.8,-1.9);B('#31363f',.1,.08,.8,x,3.55,-1.55);B('#fff0c0',.3,.14,.4,x,3.48,-1.2,null,'#8a7030')}
function bench(x){const iron='#23282b',tones=['#b5783f','#a4682f','#c08850','#9d6230'],z=-2.5;
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(2.15,.95),new THREE.MeshBasicMaterial({color:'#2a1c10',transparent:true,opacity:.22,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.set(x,.018,z);world.add(sh);
  for(let k=0;k<5;k++)B(tones[(k+(x|0))&3],1.9,.055,.1,x,.47+(k===4?-.012:0),z-.22+k*.115,'wood');
  for(let k=0;k<4;k++)B(tones[(k+2+(x|0))&3],1.9,.11,.045,x,.64+k*.135,z-.28-k*.028,'wood',null,{rx:-.2});
  for(const d of[-.9,0,.9]){B(iron,.07,.05,.6,x+d,.42,z);B(iron,.07,.62,.05,x+d,.76,z-.36,null,null,{rx:-.2});
    for(const [dz,r] of[[.22,-.14],[-.24,.14]]){B(iron,.07,.44,.07,x+d,.21,z+dz,null,null,{rx:r});B(iron,.14,.035,.14,x+d,.018,z+dz*1.14)}
    for(let k=0;k<4;k++)B('#c9c4b8',.025,.025,.02,x+d*.98,.64+k*.135,z-.253-k*.028);
    if(d){B(iron,.06,.26,.06,x+d*1.06,.6,z+.19);B('#8a5a2e',.14,.06,.58,x+d*1.06,.75,z-.04,'wood');const curl=new THREE.Mesh(new THREE.TorusGeometry(.085,.022,8,20),mat(iron));curl.position.set(x+d*1.06,.66,z+.27);curl.rotation.y=Math.PI/2;world.add(curl)}}
  B('#d8b45a',.3,.07,.012,x,1.045,z-.34)}
function bin(x){const m=(PARK[0]+PARK[1])/2;for(const b of[PARK[0]+3,m-4,m+4,PARK[1]-3])if(Math.abs(x-b)<1.4)x=b+1.6;C('#3f6b52',.22,.6,x,.3,-2.3);C('#2b4a39',.25,.07,x,.63,-2.3)}
function hydrant(x){C('#d23b2f',.14,.45,x,.22,2.6);C('#d23b2f',.18,.08,x,.45,2.6);B('#d23b2f',.46,.1,.1,x,.3,2.6)}
function planter(x){B('#b9b2a4',.9,.35,.5,x,.17,-2.6,'stone');for(let i=0;i<7;i++)flower(x-.36+i*.12,.2,-2.6+(i%2)*.14,['#ff5c8a','#ffd23a','#ffffff'][i%3])}
function busStop(x){for(const d of[-1.4,1.4])C('#59616c',.06,2.3,x+d,1.15,-4.9);B('#3567b0',3.2,.12,1.4,x,2.35,-4.5);B('#bfe4ee',2.7,1.5,.05,x,1.3,-5.1,null,'#163038');B('#a9713f',2,.1,.4,x,.5,-4.8,'wood');sign('BUS 12',1,x,2.62,-3.8,'#1d2a44')}

const oldPlatform=platform;platform=function(q,T,w){if(T!==THEMES.city)return oldPlatform(q,T,w);
  return Object.assign({amp:0,vy:0,ph:0},q,{m:new THREE.Group(),base:q.top,off:0,d:0,dy:0,fell:0,solid:true,timer:0})};
const pavers=canvasTex(256,g=>{g.fillStyle='#8d8478';g.fillRect(0,0,256,256);for(let r=0;r<8;r++)for(let c=-1;c<4;c++){const x=c*64+(r%2)*32,n=hash(r*13+((c+4)%4)*7);g.fillStyle=['#c9b9a2','#bfae98','#d3c4ac','#b8aa99','#c6b094'][n*5|0];g.fillRect(x+1,r*32+1,62,30)}
  for(let r=0;r<8;r++)for(let c=0;c<4;c++){const x=c*64+(r%2)*32,y=r*32;g.fillStyle='rgba(255,250,235,.35)';g.fillRect(x+2,y+2,60,1.5);g.fillStyle='rgba(60,48,36,.3)';g.fillRect(x+2,y+29,60,2)}
  for(let i=0;i<14;i++){const x=hash(i+31)*256,y=hash(i+77)*256,q=g.createRadialGradient(x,y,0,x,y,26);q.addColorStop(0,'rgba(90,72,52,.16)');q.addColorStop(1,'rgba(90,72,52,0)');g.fillStyle=q;g.fillRect(x-26,y-26,52,52)}
  for(let i=0;i<2600;i++){g.fillStyle=i%2?'rgba(80,65,50,.18)':'rgba(255,248,235,.22)';g.fillRect(hash(i)*256,hash(i+9999)*256,2,2)}});
const asphalt=canvasTex(256,g=>{g.fillStyle='#55565a';g.fillRect(0,0,256,256);for(let i=0;i<5000;i++){g.fillStyle=['#3f4044','#6b6c70','#86827c','#47484c'][i%4];g.fillRect(hash(i+5)*256,hash(i+777)*256,2,2)}});
const cobble=canvasTex(128,g=>{g.fillStyle='#6f675d';g.fillRect(0,0,128,128);for(let r=0;r<8;r++)for(let c=0;c<9;c++){g.fillStyle=['#a39a8d','#8f867a','#b0a494','#978d80'][hash(r*9+c%8)*4|0];g.beginPath();g.ellipse(c*16+(r%2)*8,r*16+8,6.8,6.5,0,0,7);g.fill()}});
const tactile=canvasTex(64,g=>{g.fillStyle='#d6a93a';g.fillRect(0,0,64,64);for(let x=8;x<64;x+=16)for(let y=8;y<64;y+=16){g.fillStyle='#a67f25';g.beginPath();g.arc(x+1,y+1,5,0,7);g.fill();g.fillStyle='#edc65a';g.beginPath();g.arc(x,y,4,0,7);g.fill()}});
const iron=canvasTex(128,g=>{g.fillStyle='#4b4a48';g.fillRect(0,0,128,128);g.strokeStyle='#86837d';g.lineWidth=5;for(const r of[58,40,20]){g.beginPath();g.arc(64,64,r,0,7);g.stroke()}for(let a=0;a<6.28;a+=.52){g.beginPath();g.moveTo(64,64);g.lineTo(64+58*Math.cos(a),64+58*Math.sin(a));g.stroke()}});
function detail(from,to){const w=to-from,m=(from+to)/2;floor(cobble,w,1.1,m,.006,2.55,1.1);floor(tactile,w,.45,m,.008,-4.45,.45);
  for(const z of[-5.6,1.9,3.2])for(let x=from,k=0;x<to;x+=1.2,k++)B(k%2?'#d8d2c6':'#bdb6aa',Math.min(1.16,to-x),.05,.18,x+Math.min(1.16,to-x)/2,.025,z);
  for(const x of[from+.12,to-.12])for(let z=-30,k=0;z<30;z+=1.2,k++)B(k%2?'#e4ded2':'#77726a',.24,.1,1.16,x,.04,z);
  for(let x=from+3;x<to-1;x+=7){B('#3b3a37',.9,.015,.4,x,.01,3.5);for(let a=-.36;a<.4;a+=.12)B('#8a867e',.04,.02,.34,x+a,.016,3.5);floor(iron,.95,.95,x+3.3,.012,-.9+hash(x)*1.6,.95)}
  for(let i=0;i<w*2.5;i++){const x=from+hash(i+from)*w,z=-5+hash(i*3+1)*9;B(['#8c8172','#d9cdb8','#6f8a45'][i%3],.03+hash(i)*.09,.006,.03+hash(i+5)*.05,x,.014,z,null,null,{ry:i})}}
function fittings(end){for(let x=-10,i=0;x<end+10;x+=4.5,i++)if(!onRoad(x,1.5)&&!inPark(x)&&Math.abs(x-10)>5.5&&Math.abs(x-EXIT)>4)floor(iron,1.3,1.3,x,.02,-5.9,1.3);
  for(const x of[1,41,71,93]){for(const d of[0,1.3]){for(const w of[-.33,.33]){const t=new THREE.Mesh(new THREE.TorusGeometry(.27,.035,8,20),mat('#1f2226'));t.position.set(x+d+w,.3,-4.9);world.add(t)}
      const c=d?'#a8432f':'#2f6b52';B(c,.62,.05,.05,x+d,.52,-4.9);B(c,.05,.34,.05,x+d-.08,.42,-4.9);B(c,.45,.05,.05,x+d+.12,.4,-4.9,null,null,{rz:.6});B('#1f2226',.2,.05,.1,x+d-.1,.62,-4.9);B('#1f2226',.05,.3,.05,x+d+.3,.55,-4.9)}
    B('#b8322a',.42,.8,.35,x+2.7,.55,-4.9);C('#b8322a',.22,.12,x+2.7,1,-4.9);B('#1f1f22',.26,.04,.02,x+2.7,.78,-4.72)}}
function floor(tex,w,d,x,y,z,size){const t=tex.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/size,d/size);t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshLambertMaterial({map:t,color:"#d2cec8"}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;world.add(m)}
let dome=null;
const skyTex=(()=>{const c=document.createElement('canvas');c.width=2048;c.height=1024;const g=c.getContext('2d'),v=g.createLinearGradient(0,0,0,1024);
  [[0,'#3f73b8'],[.4,'#6fa3da'],[.455,'#a9cbe8'],[.495,'#f1e2d0'],[1,'#e7ddd2']].forEach(a=>v.addColorStop(...a));g.fillStyle=v;g.fillRect(0,0,2048,1024);
  const puff=(x,y,r,col,a)=>{g.save();g.translate(x,y);g.scale(1,.38);const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,'rgba('+col+','+a+')');q.addColorStop(1,'rgba('+col+',0)');g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r);g.restore()};
  for(let n=0;n<70;n++){const cx=hash(n)*2048,cy=425+hash(n+50)*70,size=20+hash(n+90)*40;for(let k=0;k<22;k++){const dx=(hash(n*31+k)-.5)*size*5,dy=(hash(n*17+k)-.5)*size*.55;puff(cx+dx,cy+dy+5,size*.8,'170,185,210',.12);puff(cx+dx,cy+dy,size*.7,'255,250,242',.2)}}
  return new THREE.CanvasTexture(c)})();
const oldHorizon=horizon;horizon=function(end,T){if(T!==THEMES.city)return oldHorizon(end,T);
  end=Math.min(end,232);
  // one solid ground: pavement, curbs and roads, reaching past the camera so nothing floats
  let from=-40;const pieces=[];for(const r of[...ROADS,end+44]){const to=Math.min(r-4,end+40);if(from<PIT[0]&&to>PIT[1]){pieces.push([from,PIT[0]],[PIT[1],to]);const pw=PIT[1]-PIT[0],pm=(PIT[0]+PIT[1])/2;B('#8d8478',pw,3,33,pm,-1.52,-19.5);floor(pavers,pw,33,pm,0,-19.5,3.2)}else pieces.push([from,to]);from=r+4}
  for(const[from,to]of pieces){B('#8d8478',to-from,3,72,(from+to)/2,-1.52,0);floor(pavers,to-from,72,(from+to)/2,0,0,3.2);detail(from,to);
    for(const z of[-5.6,3.4])B('#d8d4ca',to-from,.04,.18,(from+to)/2,.015,z)}
  for(const r of ROADS){B('#47484c',8,3,72,r,-1.54,0);floor(asphalt,8,72,r,-.02,0,4);for(let z=-30;z<30;z+=2.4)if(z<-7||z>6)B('#f2c230',.14,.02,1.2,r,0,z);
    for(let z=-4.6;z<=3;z+=.95)B('#eef0f2',6.4,.02,.5,r,0,z);
    for(const s of[-1,1]){B('#eef0f2',1.8,.02,.3,r+s*2,0,s*6);B('#cfccc4',.25,.12,72,r+s*4,-.02,0)}
    for(const s of[-1,1]){C('#2c3038',.08,3.2,r+s*4.5,1.6,-5);B('#22252b',.34,.95,.3,r+s*4.5,3.4,-5);
      lamps.push({r,at:['#ff3b30','#ffc21a','#2ee06a'].map((c,i)=>{const m=M(ball(.11),c,r+s*4.5,3.7-i*.29,-4.82);return{m,c}})})}}
  // street fronts
  for(let x=-12,i=0;x<end+10;i++){const w=4+(i*5)%3;if(LAND.some(l=>Math.abs(x+w/2-l)<w/2+3.4)){x+=1;i--;continue}if(nearFood(x+w/2,w/2-.4)){x+=1;i--;continue}if(onRoad(x+w/2,w/2+.8)){x+=1;i--;continue}if(x+w>PARK[0]&&x<PARK[1]){x=PARK[1];continue}building(x+w/2,w-.12,i);x+=w}
  for(let x=-9,i=0;x<end+6;x+=8,i++){if(onRoad(x+4,2.5)||inPark(x+4)||Math.abs(x+4-EXIT)<6||Math.abs(x+4-10)<8||Math.abs(x+4-37)<7)continue;broadleaf(x+4,0,-5.3,.5+hash(i)*.15,T,world);
    B('#4f8a38',2.2,.05,.9,x+4,.03,-5.3,'grass');for(let k=0;k<14;k++)B(['#d9a23a','#8aa443','#b9702f'][k%3],.12,.012,.08,x+2+hash(i*20+k)*4,.012,-4.9+hash(k*7+i)*7,null,null,{ry:k})}
  // park: lawn, hedge, trees, fountain
  const mid=(PARK[0]+PARK[1])/2,len=PARK[1]-PARK[0];B('#5f9a3c',len,.06,12,mid,.02,-10,'grass');for(let x=PARK[0]+1;x<PARK[1];x+=1.3)fern(x,.03,-8.5-hash(x)*5,T);
  B('#3f7a30',len,.6,.5,mid,.3,-15,'leaf');for(let x=PARK[0]+2;x<PARK[1];x+=4.5)broadleaf(x,0,-11-hash(x)*3,.7+hash(x+1)*.25,T,world);
  C('#b9b2a4',1.7,.45,mid,.22,-7);C('#5fc4e0',1.5,.05,mid,.46,-7,'#104050');C('#b9b2a4',.18,1.2,mid,.9,-7);C('#d8d4ca',.55,.14,mid,1.5,-7);
  for(let x=PARK[0]+1;x<PARK[1];x+=2.7)stoneAt(x,.08,-5.2,.12,x|0);
  for(let x=-3,i=0;x<end;x+=7,i++){if(onRoad(x,1.5)||Math.abs(x-EXIT)<4||(x>PIT[0]-4&&x<PIT[1]+1))continue;if(!nearFood(x,0))lamp(x);for(const d of[0,3.5]){C('#4a505a',.09,.5,x+d,.25,4.4);C('#f2c230',.1,.08,x+d,.5,4.4)};if(i%2)bin(x+1.2);else planter(x+2.4);if(i%3===1)hydrant(x+3.5);if(!inPark(x)&&i%4===2&&Math.abs(x+3-37)>5.5&&Math.abs(x+3-10)>5.5)broadleaf(x+3,0,-6,.55,T,world)}
  FOOD.forEach(foodShop);for(let x=-14,i=0;x<end+14;x+=5.1,i++)if(!onRoad(x,2.6)&&!(x>PIT[0]-3&&x<PIT[1]+3))stall(x,i);busStop(17);busStop(87);
  // metro entrance where the street ends
  for(const d of[-1.8,1.8]){B('#d8d4ca',.45,3.1,1.6,EXIT+d,1.55,-2.6,'stone')}B('#3567b0',4.6,.5,2,EXIT,3.35,-2.6);B('#141820',3.1,2.9,.1,EXIT,1.45,-3.3);for(let i=0;i<5;i++)B('#6c7078',3,.12,.3,EXIT,.06+i*.01,-3.1+i*.3);sign('M  METRO',3,EXIT,3.36,-1.55,'#3567b0');
  sign('NEXT TRAIN 2 MIN',2.8,EXIT,2.65,-3.2,'#101418','#ffb020');sign('CITY CENTRE',4.2,EXIT-5,2.3,-5,'#12233f','#7ff6ff');
  for(const d of[-6.8,-3.2]){C('#8a9098',.08,2.6,EXIT+d,1.3,-5.1)}B('#9fd6e8',4.4,.08,1.8,EXIT-5,2.75,-4.8,null,'#163038',{rx:.14});
  for(let k=0;k<4;k++){const a=EXIT+2.9+k*.8;B('#c8ccd2',.22,.85,.8,a,.42,-3.2);B('#39ff6a',.12,.06,.12,a,.88,-2.9,null,'#108030');B('#9fd6e8',.5,.4,.05,a+.4,.6,-3.2,null,'#163038')}
  B('#59616c',9,.1,.5,EXIT+5,.05,-4.6);for(let k=0;k<9;k++)B('#2c3036',.35,1,.2,EXIT+2.6+k*.45,.2+k*.22,-6,null,null,{rz:-.45});B('#ffd23a',5,.06,.06,EXIT+4.4,2.2,-5.8,null,'#806010',{rz:.45});
  // far skyline
  const facade=(c,n)=>canvasTex(512,g=>{for(let cell=0;cell<4;cell++){const m=n*7+cell*5;g.save();g.translate((cell%2)*256,(cell>>1)*256);const R=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h)};R(0,0,256,256,c);
    for(let k=0;k<3500;k++)R(hash(k+n)*256,hash(k+400)*256,2,2,k%2?'rgba(255,245,225,.16)':'rgba(100,60,35,.12)');
    for(let k=0;k<9;k++)R(hash(k*5+n)*250,0,3+hash(k)*7,60+hash(k+8)*190,'rgba(90,65,45,.07)');
    R(0,244,256,5,'#f1e4c8');R(0,249,256,7,'rgba(60,40,25,.25)');
    const arch=n%3===0,x=82,y=60,w=92,h=132,frame='#f3e6cc',shut=['#4f7058','#46647d','#7a4a32'][n%3];
    R(x-6,y-6,w+16,h+18,'rgba(60,35,20,.22)');R(x-8,y-8,w+16,h+14,frame);
    if(arch){g.fillStyle=frame;g.beginPath();g.arc(128,y-6,54,Math.PI,0);g.fill();g.fillStyle='#3d5366';g.beginPath();g.arc(128,y,42,Math.PI,0);g.fill()}else{R(x-16,y-22,w+32,12,frame);R(x-12,y-10,w+24,4,'rgba(60,35,20,.3)')}
    const v=g.createLinearGradient(x,y,x+w,y+h);v.addColorStop(0,'#8fb0c6');v.addColorStop(.45,'#3d5366');v.addColorStop(1,'#263644');R(x,y,w,h,v);
    R(x,y,w*(.2+hash(n)*.2),h*.8,'rgba(245,232,205,.75)');R(125,y,6,h,frame);R(x,y+44,w,5,frame);
    if(n%3!==2)for(const sx of[x-40,x+w+8]){R(sx,y,32,h,shut);for(let q=y+8;q<y+h-4;q+=10)R(sx+3,q,26,3,'rgba(0,0,0,.28)')}
    R(x-14,y+h+4,w+28,10,frame);R(x-10,y+h+14,w+20,7,'rgba(60,35,20,.3)');
    if(n%3===2){for(let q=x-20;q<=x+w+20;q+=11)R(q,y+h-42,3,48,'#2c2e33');R(x-24,y+h-46,w+48,6,'#2c2e33')}
    else if(n%2){R(x,y+h-6,w,14,'#8a4b30');for(let q=0;q<14;q++){g.fillStyle=q%3?'#4f8a38':'#d94f4f';g.beginPath();g.arc(x+4+q*6.5,y+h-8-hash(q+n)*7,6,0,7);g.fill()}}
    if(m%4===0){const sc=['#4f7058','#46647d','#7a4a32'][n%3];R(x,y,w,h,sc);for(let q=y+8;q<y+h-4;q+=9)R(x+4,q,w-8,3,'rgba(0,0,0,.3)');R(126,y,4,h,'rgba(0,0,0,.45)')}
    if(m%7===2)R(x+4,y+48,w-8,h-52,'rgba(255,205,120,.45)');
    if(m%6===1){R(14,196,46,32,'#d9d8d2');for(let q=200;q<224;q+=5)R(18,q,26,2,'#8a8a86');R(20,228,3,14,'rgba(60,40,25,.3)')}
    if(m%9===4)for(let r=0;r<5;r++)for(let q=0;q<4;q++)R(196+q*14+(r%2)*7,200+r*8,12,6,['#a85a3c','#b96a48','#94492f'][(q+r)%3]);
    if(m%5===3){g.strokeStyle='rgba(70,50,35,.35)';g.lineWidth=1.5;g.beginPath();g.moveTo(20,20);for(let q=1;q<7;q++)g.lineTo(20+q*6+hash(q+m)*12,20+q*13);g.stroke()}
    g.restore()}});
  const tiles=canvasTex(128,g=>{g.fillStyle='#a8502f';g.fillRect(0,0,128,128);for(let r=0;r<10;r++)for(let k=0;k<13;k++){g.fillStyle=['#b85c38','#9c482b','#c46a42','#a85233'][hash(r*13+k)*4|0];g.beginPath();g.arc(k*11+(r%2)*5,r*13+5,6,0,Math.PI);g.fill();g.fillRect(k*11+(r%2)*5-6,r*13-3,11,8)}});
  const skins=ITALY.map(facade),roof=new THREE.MeshLambertMaterial({map:tiles});
  const cache={},relief=(w,h,x,z,i)=>{const f=z+1.56;
    for(let y=2.9,k=0;y<h-1;y+=2.6,k++){const a=x+((i+k)%2?w/4:-w/4);if((i+k)%3){B('#e4d3b0',1.5,.12,.55,a,y,f+.24);B('#2c2e33',1.5,.05,.04,a,y+.55,f+.49);for(let q=-.7;q<=.71;q+=.2)B('#2c2e33',.03,.5,.03,a+q,y+.3,f+.49);
        for(const d of[-.55,.55])B('#cbbd9e',.1,.25,.3,a+d,y-.17,f+.1);if(i%2){C('#a8502f',.12,.2,a-.45,y+.16,f+.3);C('#4f8a38',.2,.25,a-.45,y+.38,f+.3)}}}
    B('#f3e6cc',1,1.5,.08,x,.75,f);B('#5a3a28',.78,1.35,.1,x,.68,f+.02);M(new THREE.CircleGeometry(.5,20,0,Math.PI),'#f3e6cc',x,1.5,f+.06);
    if(i%4===1)for(let k=0;k<34;k++)B(k%3?'#4f7a34':'#6a9442',.34,.24,.08,x+w/2-.3-hash(k+i)*.9,.3+k*h*.022,f+.02,'leaf');
    if(i%4===2){B('#4a4a4a',w*.8,.015,.015,x,3.9,f+.55);for(let k=0;k<6;k++)B(['#f4f1ea','#c96f4a','#5d7f99','#d9a05b'][k%4],.28,.4,.02,x-w*.35+k*w*.14,3.68,f+.55)}};
  const house=(w,h,x,z,i)=>{if(z>-20||Math.abs(z+44)<22)relief(w,h,x,z,i);const ry=Math.max(1,Math.round(h/2.6))/2,key=(i%13)+':'+ry;let t=cache[key];if(!t){t=cache[key]=skins[i%13].clone();t.needsUpdate=true;t.repeat.set(1,ry)}const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,3),new THREE.MeshLambertMaterial({map:t}));m.position.set(x,h/2,z);world.add(m);
    B('#8d8478',w+.04,.9,3.06,x,.45,z);B('#f3e6cc',w+.18,.14,3.18,x,h-.05,z);B('#e4d3b0',w+.08,.09,3.08,x,h*.52,z);
    C('#6b5a4c',.06,h,x-w/2+.18,h/2,z+1.56);for(let a=-w/2+.2;a<w/2;a+=.38)B('#f3e6cc',.12,.16,.16,x+a,h-.2,z+1.56);
    if(i%3===0){B('#f3e6cc',w+.2,.35,3.2,x,h+.17,z);for(let a=-w/2;a<=w/2+.01;a+=w/6)B('#cbbd9e',.1,.5,.1,x+a,h+.55,z+1.55);B('#cbbd9e',w+.15,.09,.14,x,h+.82,z+1.55);C('#8a5a3c',.4,.8,x-w/5,h+.9,z);C('#6b4630',.48,.1,x-w/5,h+1.35,z);C('#3a3d42',.03,1.6,x+w/4,h+1.1,z);B('#3a3d42',.7,.04,.04,x+w/4,h+1.8,z);return}if(i%5===1){C(ITALY[i%13],w*.32,h*.35,x,h*1.15,z);M(new THREE.SphereGeometry(w*.34,20,10,0,6.283,0,1.571),'#a9512f',x,h*1.32,z);return}
    if(i%5===2){B(ITALY[(i+2)%13],w*.62,2,2.6,x,h+1,z);B('#f3e6cc',w*.7,.2,2.9,x,h+2.05,z);return}
    for(let y=3.2;y<h;y+=2.6)if(i%2){B('#f3e6cc',w*.7,.1,.6,x,y,z+1.75);B('#3a3d42',w*.7,.45,.04,x,y+.27,z+2.03)}
    const r=new THREE.Mesh(new THREE.ConeGeometry(.72,1,4),roof);r.geometry.rotateY(.785);r.scale.set(w*1.05,1.5,3.3);r.position.set(x,h+.75,z);world.add(r);B('#8a4b30',.4,.9,.4,x+w/4,h+1,z);B('#6b4630',.5,.1,.5,x+w/4,h+1.5,z)};
  const cypress=(x,z,h)=>{for(let k=0;k<6;k++)C(k%2?'#2f5233':'#38603a',.5*(1-k/7),h/6,x,h/12+k*h/6,z)};
  for(let x=-60,i=0;x<end+70;x+=4.6,i++){const road=ROADS.some(r=>Math.abs(x-r)<6.5);if(!road){house(4.5,4.5+hash(i)*6,x,-16-(i%2)*1.5,i);if(i%4===2)cypress(x+2.3,-13,4+hash(i)*2)}if(!road)house(4.7,5+hash(i+5)*8,x+2,-27-hash(i+2)*4,i+3)}
  for(const r of ROADS){floor(pavers,30,100,r,-.04,-84,3.2);floor(asphalt,8,100,r,-.03,-86,4);
    for(let z=-37;z>-130;z-=2.4)B('#f2c230',.14,.02,1.2,r,0,z);for(const d of[-7,7])for(let z=-36,k=0;z>-115;z-=8,k++){house(4.6,5+hash(k+r+d)*7,r+d,z,k+(d>0)*3);broadleaf(r+d*.66,0,z+4,.55,T,world)}}
  fittings(end);
  // street trees on both sides
  for(let x=-10,i=0;x<end+10;x+=4.5,i++){if(!onRoad(x,1.5)&&!inPark(x)&&Math.abs(x-10)>5.5&&Math.abs(x-37)>5.5&&Math.abs(x-EXIT)>4)broadleaf(x,0,-5.9,.4+hash(i)*.2,T,world);if(!onRoad(x+2,.8)&&!(x+2>PIT[0]-2&&x+2<PIT[1]+2))broadleaf(x+2,0,8.8,.22+hash(i+3)*.06,T,world)}
  C('#e8c48a',1.2,12,40,6,-33);C('#f3e6cc',1.45,.4,40,12,-33);C('#a9512f',.9,1.8,40,13.1,-33);
  landmarks();dig()};

const oldPut=put;put=function(g,m,x,y,z,o){if(mine()&&x>250)return;if(mine()&&!digging&&inPit(x)&&z>-3)return;if(mine()&&z>-2&&z<=-1&&y>.2&&Math.abs(x-EXIT)<2.2&&!o?.sx)return;oldPut(g,m,x,y,z,o)};
const oldLantern=lantern;lantern=function(x,y,w){if(!mine())oldLantern(x,y,w)};
const oldPoint=checkpoint;checkpoint=function(c,i,w){return mine()?{x:c.x,y:c.y,cloth:new THREE.Mesh(new THREE.PlaneGeometry(.9,.5,10,1),new THREE.MeshLambertMaterial()),fire:new THREE.Group()}:oldPoint(c,i,w)};
const oldHud=hud;hud=function(){oldHud();if(mine())$('hud').textContent='🪙 '+(S?S.coins:0)};

const paint=(c,o={})=>new THREE.MeshPhongMaterial(Object.assign({color:c,specular:'#ffffff',shininess:90},o));
const slab=(pts,width,mtl,parent)=>{const sh=new THREE.Shape();pts.forEach(([x,y],i)=>i?sh.quadraticCurveTo((x+pts[i-1][0])/2,Math.max(y,pts[i-1][1]),x,y):sh.moveTo(x,y));
  const g=new THREE.ExtrudeGeometry(sh,{depth:width-.16,bevelThickness:.08,bevelSize:.07,bevelOffset:-.07,bevelSegments:3});g.translate(0,0,-(width-.16)/2);g.rotateY(-Math.PI/2);const m=new THREE.Mesh(g,mtl);m.castShadow=true;parent.add(m);return m};
// front of the car faces +z
let brandNo=0;
function car(color,brand=['TESLA','BMW','BENZ'][brandNo++%3]){const g=new THREE.Group();world.add(g);const body=paint(color,{shininess:160}),glass=paint('#0d2233',{shininess:220,emissive:'#06121c'}),dark=paint('#101216'),glow=c=>paint(c,{emissive:c});
  slab([[-1.75,.3],[-1.72,.72],[-.9,.86],[.7,.82],[1.55,.6],[1.8,.34],[1.7,.24],[-1.7,.24],[-1.75,.3]],1.75,body,g);
  slab([[-1.3,.78],[-.55,1.34],[.25,1.32],[1.15,.74],[-1.3,.78]],1.45,glass,g);
  const P3=(w,h,d,m,x,y,z)=>{const q=new THREE.Mesh(box(w,h,d),m);q.position.set(x,y,z);g.add(q)};
  P3(1.6,.05,.05,glow('#dff8ff'),0,.58,1.72);P3(1.6,.06,.05,glow('#ff2d3a'),0,.66,-1.74);P3(1.7,.1,.14,dark,0,.26,1.72);
  for(const x of[-.89,.89]){P3(.02,.03,2.6,dark,x,.34,0);P3(.16,.07,.2,body,x*1.05,.9,.8)}
  for(const x of[-.82,.82])for(const z of[-1.15,1.15])for(const[r,d,m]of[[.36,.24,dark],[.25,.26,paint('#aab4bd')],[.17,.27,dark],[.13,.28,dark]]){const t=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d,24),m);t.position.set(x,.36,z);t.rotation.z=1.5708;g.add(t)}
  const chrome=paint('#d5dbe0',{shininess:250});
  for(const x of[-.62,.62]){P3(.34,.15,.06,chrome,x,.56,1.74);P3(.24,.1,.07,glow('#fff6d0'),x,.56,1.76);P3(.3,.13,.06,glow('#c4121f'),x,.62,-1.75);P3(.1,.07,.07,glow('#ffa21a'),x*1.3,.5,1.74)}
  P3(.7,.2,.05,dark,0,.45,1.75);for(let k=0;k<3;k++)P3(.66,.018,.03,chrome,0,.39+k*.06,1.785);
  for(const z of[1.74,-1.74])P3(1.72,.14,.12,dark,0,.33,z);
  for(const x of[-.885,.885]){P3(.02,.5,.025,dark,x,.55,-.15);for(const z of[.2,-.6])P3(.035,.04,.18,chrome,x,.68,z);for(const z of[-1.15,1.15])P3(.05,.07,.86,dark,x,.76,z)}
  for(const x of[-.35,.25])P3(.42,.015,.02,dark,x,.9,1.02);P3(.02,.02,.5,dark,.4,1.4,-.4);P3(.1,.09,.34,dark,-.5,.27,-1.78);
  for(const x of[-.955,.955])for(const z of[-1.15,1.15])for(let k=0;k<3;k++){const q=new THREE.Mesh(box(.02,.34,.04),chrome);q.position.set(x,.36,z);q.rotation.x=k*1.047;g.add(q)}
  TwinTrekCharacter.weld(g);
  const reg='KA '+(25+brandNo%3)+' M '+(1000+(brandNo*1357)%9000);
  for(const[z,ry,y]of[[1.82,0,.3],[-1.82,Math.PI,.47]]){const n=plate(reg,.62,brand==='BENZ'?'#f2c230':'#f4f4f0');n.position.set(0,y,z);n.rotation.y=ry;g.add(n)}
  const logo=plate(brand,.32,'#10151c','#e9eef2');logo.position.set(0,.77,-1.77);logo.rotation.y=Math.PI;g.add(logo)
  return g}
function bus(color){const g=new THREE.Group();world.add(g);const P3=(c,w,h,d,x,y,z,glow)=>{const q=new THREE.Mesh(box(w,h,d),paint(c,glow?{emissive:glow}:{}));q.position.set(x,y,z);g.add(q)};
  const cream='#f6efdc',glass='#1d3c55',dark='#15171b',chrome='#cfd6dc';
  P3(color,1.85,2.3,4.6,0,1.55,0);P3(cream,1.78,.18,4.5,0,2.79,0);P3(chrome,1.1,.16,1.4,0,2.95,-.6);
  P3(cream,1.87,.62,4.62,0,1.3,0);P3('#f2b51d',1.89,.09,4.63,0,.94,0);P3('#f2b51d',1.89,.05,4.63,0,1.68,0);
  for(const z of[-1.72,-.86,0,.86,1.72]){P3(glass,1.89,.72,.76,0,2.18,z);P3(chrome,1.9,.03,.76,0,2.34,z)}
  P3(glass,1.66,1,.05,0,2.02,2.31);P3(dark,.05,1,.06,0,2.02,2.32);P3(glass,1.5,.6,.05,0,2.18,-2.31);
  for(const x of[-.45,.4])P3(dark,.6,.025,.03,x,1.6,2.345);
  P3(dark,1.9,.26,.16,0,.5,2.3);P3(dark,1.9,.26,.16,0,.5,-2.3);P3(dark,.8,.3,.04,0,.82,2.32);for(let k=0;k<4;k++)P3(chrome,.74,.02,.03,0,.72+k*.07,2.345);
  for(const x of[-.66,.66]){P3('#fff3c4',.3,.18,.05,x,.82,2.32,'#8a7a40');P3('#c4121f',.2,.34,.05,x*1.2,1,-2.32,'#70060c');P3('#ffa21a',.12,.1,.05,x*1.3,.62,2.39,'#804a00')}
  for(const x of[-1,1]){P3(dark,.32,.05,.05,x*1.06,2.35,2.2);P3(dark,.1,.34,.16,x*1.2,2.18,2.2);P3(dark,.02,1.5,.04,x*.94,1.4,1.45);P3(dark,.02,1.5,.04,x*.94,1.4,2.12);P3(dark,.02,.55,1.1,x*.935,.82,-.3)}
  for(const x of[-.86,.86])for(const z of[-1.5,1.5])for(const[r,w,c]of[[.45,.26,dark],[.27,.28,chrome],[.1,.3,dark]]){const t=new THREE.Mesh(new THREE.CylinderGeometry(r,r,w,20),paint(c));t.position.set(x,.45,z);t.rotation.z=1.5708;g.add(t)}
  TwinTrekCharacter.weld(g);
  const put3=(t,w,x,y,z,ry,bg,fg)=>{const n=plate(t,w,bg,fg);n.position.set(x,y,z);n.rotation.y=ry;g.add(n)};
  for(const x of[-1,1])put3('VIJAYANANDH',2.6,x*.952,1.3,.1,x*1.5708,cream,'#b3161f');
  put3('VIJAYANANDH',1.5,0,1.3,2.345,0,cream,'#b3161f');put3('HUBLI - NAGARA',1.2,0,2.67,2.32,0,'#101418','#ffb020');
  for(const[z,ry]of[[2.39,0],[-2.39,Math.PI]])put3('KA 25 F 4821',.6,0,.5,z,ry,'#f2c230');return g}
function parts(){const g=new THREE.Group();world.add(g);return{g,
  P:(c,w,h,d,x,y,z)=>{const q=new THREE.Mesh(box(w,h,d),paint(c));q.position.set(x,y,z);g.add(q)},
  W:(x,z,r,t=.2)=>{for(const[a,b,c]of[[r,t,'#15171b'],[r*.5,t+.03,'#cfd6dc']]){const q=new THREE.Mesh(new THREE.CylinderGeometry(a,a,b,18),paint(c));q.position.set(x,r,z);q.rotation.z=1.5708;g.add(q)}},
  sign(t,w,x,y,z,ry,bg,fg){const n=plate(t,w,bg,fg);n.position.set(x,y,z);n.rotation.y=ry;g.add(n)}}}
function auto(){const a=parts(),{P,W}=a,Y='#f4c21f',G='#1f7a46',D='#17191d';
  P(G,1.35,.6,2.2,0,.62,-.15);P(Y,1.37,.14,2.22,0,.98,-.15);P(Y,.9,.75,.5,0,.75,1.15);P(D,.95,.6,.06,0,1.45,1.15);P(Y,1.4,.14,2.35,0,1.85,-.05);
  for(const x of[-.66,.66]){P(D,.06,.8,.06,x,1.42,.9);P(Y,.08,.8,.6,x,1.42,-.9)}P(Y,1.36,.8,.08,0,1.42,-1.22);P(D,.7,.3,.04,0,1.5,-1.27);P('#3a2a20',1.2,.16,.6,0,1.02,-.7);
  P('#fff6d0',.22,.16,.05,0,.95,1.41);for(const x of[-.5,.5])P('#c4121f',.16,.14,.05,x,.7,-1.27);
  W(0,1.15,.3);for(const x of[-.68,.68])W(x,-.8,.32);TwinTrekCharacter.weld(a.g);a.sign('KA 26 A 7412',.6,0,.55,-1.28,Math.PI,'#f2c230');return a.g}
function truck(cab){const a=parts(),{P,W}=a,D='#17191d';
  P(cab,1.85,1.7,1.35,0,1.35,1.55);P('#1d3c55',1.65,.65,.05,0,1.75,2.25);for(const x of[-.93,.93])P('#1d3c55',.04,.6,.8,x,1.75,1.6);P(D,1.9,.25,.14,0,.6,2.25);
  P('#8a5a30',1.9,1.5,2.9,0,1.55,-.65);for(const y of[.9,1.5,2.2])P('#f2c230',1.93,.08,2.93,0,y,-.65);P(D,1.5,.2,4.2,0,.66,0);
  for(const x of[-.65,.65]){P('#fff6d0',.26,.16,.05,x,.9,2.25);P('#c4121f',.2,.2,.05,x,.85,-2.12)}
  for(const x of[-.85,.85])for(const z of[1.55,-.45,-1.45])W(x,z,.45,.26);TwinTrekCharacter.weld(a.g);a.sign('HORN OK PLEASE',1.5,0,1.25,-2.13,Math.PI,'#f2c230','#8a1f1f');return a.g}
function scooter(color){const a=parts(),{P,W}=a,D='#17191d';
  P(color,.4,.35,.9,0,.6,-.35);P(D,.34,.1,.7,0,.82,-.35);P(color,.38,.75,.14,0,.75,.5);P(D,.7,.06,.06,0,1.16,.5);P(D,.3,.08,.55,0,.4,.15);P('#fff6d0',.14,.12,.05,0,1,.59);
  P('#33507a',.36,.55,.26,0,1.22,-.25);P('#c4121f',.34,.3,.34,0,1.68,-.22);P('#33507a',.3,.2,.6,0,.92,0);
  W(0,.62,.27,.14);W(0,-.62,.27,.14);TwinTrekCharacter.weld(a.g);return a.g}
// every lane owns a mixed garage, so a different vehicle arrives each time
function garage(j){const pick=a=>a[Math.random()*a.length|0],C=['#d9483b','#2f6fd0','#eef0f2','#1f9a7b','#8e44ad','#5b636e','#111418'];
  return[[car(pick(C)),1.8],[car(pick(C)),1.8],[auto(),1.4],[truck(pick(['#c4621f','#2f6fd0','#1f7a46'])),2.3],[scooter(pick(C)),.9],[j%2?car('#f2c230'):bus(j?'#2f6b52':'#b3161f'),j%2?1.8:2.4]].map(([m,hl])=>({m,hl}))}
function arrive(c){const others=c.all.filter(v=>v!==c.now);if(c.now)c.now.m.visible=false;c.now=others[Math.random()*others.length|0];c.now.m.rotation.y=c.dir>0?0:Math.PI;c.top=12+Math.random()*3;c.gap=15+Math.random()*8}
function plate(text,w,bg='#e9eef2',fg='#10151c'){const c=document.createElement('canvas');c.width=256;c.height=64;const q=c.getContext('2d');q.fillStyle=bg;q.fillRect(0,0,256,64);q.fillStyle=fg;q.font='bold 40px sans-serif';q.textAlign='center';q.fillText(text,128,46,240);return new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}))}

// ---------- Udupi hotel and Bytecraft Studios ----------
function udupiHotel(x){const z=-8.2,f=z+1.5,cream='#f4e3b5',red='#8e2f1f',green='#1f6b47';
  B('#b9a58e',8.4,.3,4,x,.15,z+.4,'stone');B(cream,7.8,4.4,2.6,x,2.4,z-.3);B(red,7.9,.5,2.7,x,.55,z-.3);
  B('#2a1a12',6.2,2,.06,x,1.45,f-.45);B('#ffd9a0',5.8,.1,.05,x,2.3,f-.4,null,'#c08030');
  for(const d of[-3.5,-1.75,1.75,3.5]){C('#6b3a1f',.13,2.3,x+d,1.45,f+.9);B(cream,.42,.14,.42,x+d,2.65,f+.9);B('#4a2814',.38,.2,.38,x+d,.4,f+.9)}
  for(const[y,dz,w]of[[2.95,.55,8.4],[4.8,0,8.6]]){for(let k=0;k<5;k++)B(k%2?'#b4512f':'#a3452a',w,.12,.34,x,y+.45-k*.11,f+dz-.35+k*.25,null,null,{rx:.4});for(let a=-w/2+.2;a<w/2;a+=.4)B('#8e3a24',.09,.1,1.2,x+a,y+.27,f+dz+.15,null,null,{rx:.4})}
  sign('UDUPI HOTEL',5.2,x,4.05,f+.05,green,'#ffe9a8');sign('ಉಡುಪಿ ಹೋಟೆಲ್',2.8,x,5.75,f,red,'#fff4d0');
  sign('IDLI · VADA · DOSA',1.65,x-.88,1.95,f-.35,'#17201a','#ffe9a8');sign('FILTER COFFEE',1.65,x+.88,1.95,f-.35,'#17201a','#ffe9a8');
  B('#8a5a30',5,.85,.6,x,.72,f+.1,'wood');B('#d7dce0',5.2,.07,.72,x,1.18,f+.1);
  for(let k=0;k<4;k++){const a=x-2.1+k*.55;C('#cfd6dc',.19,.34,a,1.38,f+.1);C('#eef2f5',.21,.05,a,1.57,f+.1)}
  for(let k=0;k<3;k++){const a=x+.5+k*.65;C('#2f7d3f',.27,.03,a,1.23,f+.15);for(const n of[-.09,.09])C('#fff8ee',.09,.08,a+n,1.29,f+.15)}
  for(let k=0;k<26;k++){const a=x-3.5+k*.28;B('#3f8a32',.1,.24,.03,a,2.55-(k%2)*.04,f+1.05,null,null,{rz:.3});C(k%2?'#f29a1a':'#ffd23a',.06,.09,a+.14,2.66,f+1.05)}
  for(const d of[-4,4]){C('#7a9a3a',.09,1.4,x+d,.7,f+1);for(let k=0;k<6;k++)B('#3f9a3a',.22,1.1,.04,x+d+Math.cos(k)*.3,1.6,f+1+Math.sin(k)*.2,null,null,{rz:Math.cos(k)*.8,rx:Math.sin(k)*.5})}
  for(let k=0;k<18;k++)C(k%2?'#ffffff':'#f29a1a',.06,.015,x+Math.cos(k*.349)*.7,.02,f+2.6+Math.sin(k*.349)*.4)}
function studio(x){const z=-8.6,f=z+1.5,steel='#dfe6ea',navy='#101b30';
  B('#c9ced6',8.2,.3,3.8,x,.15,z+.3,'stone');B(navy,7.8,7.4,2.8,x,3.85,z-.2);
  for(let r=0;r<3;r++)for(let k=0;k<6;k++)B((r+k)%4?'#4d86b5':'#8fc4e8',1.12,1.25,.08,x-3.1+k*1.24,3.3+r*1.45,f-.18,null,'#10283c');
  for(let k=0;k<=6;k++)B(steel,.06,4.4,.12,x-3.72+k*1.24,4.75,f-.12);for(const y of[2.55,4.02,5.47,6.97])B(steel,7.6,.09,.14,x,y,f-.12);
  B('#8fc4e8',3,2,.06,x,1.3,f-.18,null,'#1a3a50');for(const d of[-1.5,0,1.5])B(steel,.08,2,.1,x+d,1.3,f-.12);B(steel,4,.16,1.2,x,2.4,f+.4);
  sign('BYTECRAFT STUDIOS',6.8,x,8.15,f-.1,navy,'#7ff6ff');sign('TWINTREK',3.2,x,6.65,f+.02,'#ffc62e','#2a1204');sign('BYTECRAFT STUDIOS',2.6,x,2.8,f+1.02,'#f4f7fa',navy);
  for(const d of[-2.8,2.8]){B('#b9b2a4',1.4,.5,.6,x+d,.55,f+.4,'stone');for(let k=0;k<9;k++)C('#4f8a38',.16,.4+(k%3)*.12,x+d-.55+k*.14,.95,f+.4)}}

// ---------- city landmarks ----------
const LAND=[9,11,36,38];
function landmarks(){udupiHotel(10);studio(37);sign('NAMMA BENGALURU',7,55,4.6,-9,'#f3e6cc','#6b3424');for(const d of[-3.6,3.6])B('#dfe6ea',.18,4.6,.18,55+d,2.3,-9.1);
  // warrior statue and rocket monument in the park
  C('#8d877c',.8,.9,50,.45,-7);sign('STATUE OF PROGRESS',1.5,50,.5,-6.15,'#3a352c','#ffd98a');const br='#a8773a';for(const d of[-.18,.18])C(br,.11,.8,50+d,1.3,-7);B(br,.62,.8,.34,50,2.05,-7);C(br,.2,.34,50,2.65,-7);B(br,.12,1.1,.12,50.5,2.4,-7,null,null,{rz:-.5});C('#d8c48a',.04,1.9,50.8,2.6,-7);
  C('#8d877c',.7,.5,61,.25,-7);C('#eef0f2',.28,2.8,61,1.9,-7);C('#d9771a',.29,.3,61,2.4,-7);C('#d9483b',.15,.5,61,3.5,-7);for(const d of[-.36,.36])C('#d8d4ca',.13,1.6,61+d,1.3,-7)}

TwinTrekExtras.define('police',{size:1.45,speed:.9,skin:'#b9825e',hair:'#14100c',style:'short',shirt:'#b8a072',pants:'#8a7650',shoe:'#181410'});
let cops=[],dogs=[];const oldBuild=build;build=function(n){TwinTrekExtras.clear();leaves.forEach(l=>l.visible=true);cars=[];people=[];lamps=[];drones=[];train=null;oldBuild(n);disc.visible=true;if(!mine())return;
  river.visible=river.bed.visible=false;clouds.forEach(c=>c.visible=false);
  dome=new THREE.Mesh(new THREE.SphereGeometry(190,48,32),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false,depthWrite:false,depthTest:false}));dome.renderOrder=-10;world.add(dome);disc.material.color.set('#fff2c8');
  const COL=['#d9483b','#f2c230','#2f6fd0','#eef0f2','#1f9a7b','#8e44ad'];
  ROADS.forEach((r,j)=>[-1,1].forEach((dir,d)=>{const all=garage(j*2+d);all.forEach(v=>v.m.visible=false);
    [0,1,2,3].forEach(k=>{const c={r,dir,all,v:0,u:STOP-first(dir)-3-Math.random()*12,wait:k?.5+Math.random()*3:0};
      // the second slot gets its own garage so two vehicles never share a model
      if(k){c.all=garage(j*2+d+k);c.all.forEach(v=>v.m.visible=false);c.u=0}arrive(c);cars.push(c)})}));
  walk=[];lamps.forEach(l=>l.at.forEach(x=>x.m.visible=false));
  flyers=[].map(i=>{const m=car(COL[i*2]);m.rotation.y=1.5708*(i%2?-1:1);m.scale.setScalar(.7);for(const x of[-.9,.9])for(const z of[-1.1,1.1]){const j=M(tube(.22,.12,.16),'#39d8ff',x,.2,z,m);j.material.emissive.set('#1590c0')}return m});
  bots=[].map((x,i)=>{const g=new THREE.Group();world.add(g);const W=paint('#eef3f7'),D=paint('#2a3038'),L=paint('#39e8ff',{emissive:'#20b0d0'});
    const add=(geo,m,x,y,z,p=g)=>M(geo,'#fff',x,y,z,p).material=m,part=(w,h,d,m,x,y,z,p)=>add(box(w,h,d),m,x,y,z,p);
    part(.5,.55,.3,W,0,1.02,0);part(.3,.16,.24,D,0,.66,0);add(ball(.09),L,0,1.08,.16);add(ball(.21),W,0,1.55,0);part(.3,.09,.1,L,0,1.56,.17);part(.62,.1,.2,D,0,1.3,0);
    const limb=(x,y,len)=>{const j=new THREE.Group();j.position.set(x,y,0);g.add(j);part(.12,len*.55,.14,D,0,-len*.25,0,j);part(.14,len*.45,.16,W,0,-len*.75,0,j);add(ball(.07),L,0,0,0,j);return j};
    return{g,x,i,limbs:[limb(-.14,.62,.62),limb(.14,.62,.62),limb(-.36,1.27,.58),limb(.36,1.27,.58)]}});
  holos=[];
  steam=FOOD.flatMap(q=>Array.from({length:6},(_,i)=>{const p=M(ball(.09),'#ffffff',q[0]-2.7+(i%3)*.75,1.5,-5.9);p.material.transparent=true;p.material.opacity=.35;p.castShadow=false;return{p,i}}));
  const names=['man','woman','grandpa','girl','couple','grandma','boy','dog','woman'].map(n=>TwinTrekExtras.names().includes(n)?n:'man');
  for(let i=0;i<(LOW?5:9);i++){const c=TwinTrekExtras.spawn(names[i],world,{x:2+i*(LOW?23:13),z:i%2?-3.4:-4.5,range:1e9});c.dir=i%3?1:-1;people.push({c})}
  dogs=[];const SEG=[[-8,20],[32,43],[84,Math.min(L.end,240)+3]],add=(name,n,z)=>{const [lo,hi]=SEG[n%3],c=TwinTrekExtras.spawn(name,world,{x:lo+2+hash(n*7+name.length)*(hi-lo-4),z,range:1e9,speed:.7+hash(n)*.5});c.lo=lo;c.hi=hi;c.dir=n%2?1:-1;people.push({c});return c};
  ['woman','man','couple','boy','grandma','girl'].slice(0,LOW?3:6).forEach((name,n)=>add(name,n,[-2.6,-5,2.9][n%3]));
  for(let n=0;n<(LOW?2:4);n++){const owner=add(['man','woman'][n%2],n+1,n%2?-3:2.7),dog=TwinTrekExtras.spawn('dog',world,{z:owner.root.position.z+.45,range:1e9,speed:owner.speed});dogs.push({owner,dog,lead:M(box(1,.015,.015),'#3a2a20',0,.62,0)})}
  // patrol: two police cars parked with officers
  cops=[34,84].map(x=>{const m=car('#f4f6f8','BENZ');m.rotation.y=1.5708;m.position.set(x,0,-3);const t=plate('POLICE',1.4,'#12306b','#fff');t.position.set(.91,.72,0);t.rotation.y=1.5708;m.add(t);
    return['#ff2030','#2060ff'].map((c,i)=>{const l=M(box(.34,.14,.3),c,0,1.45,i?.22:-.22,m);return{l,c}})});
  for(let i=0;i<0;i++){const g=new THREE.Group();world.add(g);M(box(.6,.2,.4),'#eef0f2',0,0,0,g);for(const x of[-.45,.45])M(tube(.25,.25,.03),'#3a3e46',x,.14,0,g);M(ball(.07),'#39d8ff',0,-.15,0,g).material.emissive.set('#1080a0');drones.push(g)}
  train=new THREE.Group();world.add(train);const white=paint('#f4f7fa',{shininess:180}),glass=paint('#10263c',{shininess:220,emissive:'#0a2238'}),neon=paint('#39e8ff',{emissive:'#20b8e0'});
  };

// ---------- the living street ----------
const phase=r=>(shared()/1000+(r===ROADS[0]?0:7))%14;   // 0-6 cars go, 6-8 amber, 8-14 walk
// each vehicle keeps its own position and only moves forward; it loops from the far end, out of view
const LANE=128,STOP=-7.5,SPEED=8,first=dir=>dir>0?-90:-38;
function drive(c,dt){const p=phase(c.r);let room=Infinity;
  if(c.wait>0){c.wait-=dt;if(c.wait>0||cars.some(o=>o!==c&&o.r===c.r&&o.dir===c.dir&&o.wait<=0&&o.u<c.gap))return false;c.u=0;c.v=c.top}
  const run=first(c.dir)+c.u;
  for(const o of cars)if(o!==c&&o.r===c.r&&o.dir===c.dir&&o.wait<=0&&o.u>c.u)room=Math.min(room,o.u-c.u-c.now.hl-o.now.hl-1.6);
  c.v=Math.min(c.top,c.v+14*dt);const step=Math.max(0,Math.min(c.v*dt,room));if(!step)c.v=0;c.u+=step;
  if(c.u>=LANE){c.u=0;c.wait=.3+Math.random()*.8;arrive(c)}return step>.001}
const oldMove=moveWorld;moveWorld=function(dt,t){oldMove(dt,t);if(!mine()||!train)return;
  const now=performance.now();let hit=false;
  for(const c of cars){const moving=drive(c,Math.min(dt,.05)),x=c.r-c.dir*2,z=c.dir*(first(c.dir)+c.u),m=c.now.m;m.position.set(x,0,z);m.visible=c.wait<=0;
    if(m.visible&&moving&&playing&&freeze<=0&&(solo?[P,F]:[P]).some(q=>Math.abs(q.x-x)<1.05&&q.y<1.45&&Math.abs(z)<c.now.hl))hit=true}
  if(hit){toast('💥 A car hit you! Watch the road and cross in a gap.');die()}
  for(const{c}of people){const x=c.root.position.x;if(x>(c.hi??L.end+4))c.dir=-1;if(x<(c.lo??-8))c.dir=1}
  for(const{owner,dog}of dogs)dog.dir=owner.dir;TwinTrekExtras.update(dt);
  for(const{owner,dog,lead}of dogs){const x=owner.root.position.x;dog.root.position.x=x+owner.dir*1.1;lead.position.set(x+owner.dir*.66,.66,owner.root.position.z+.25);lead.scale.x=1.38;lead.rotation.z=-owner.dir*.33}};
const render=gl.render.bind(gl);gl.render=(s,c)=>{
  if(s===scene){const near=mine()?1:.1;if(c.near!==near){c.near=near;c.updateProjectionMatrix()}}
  if(s===scene&&mine()&&train){const t=shared()/1000%100000;flies.forEach(f=>f.visible=false);clouds.forEach(x=>x.visible=false);disc.visible=false;dome.position.copy(c.position);leaves.forEach(l=>l.visible=false);
    for(const w of walk){const c=phase(w.r)>=8?'#2ee06a':'#ff3b30';w.lamp.material.color.set(c);w.lamp.material.emissive.set(c)}
    flyers.forEach((m,i)=>m.position.set((i%2?-1:1)*((t*(5+i)+i*47)%170-85)+60,10.5+i*1.1+Math.sin(t+i)*.2,-14-i*2));
    bots.forEach(b=>{const u=t*.5+b.i*2;b.g.position.set(b.x+Math.sin(u)*3,0,-3.2);b.g.rotation.y=Math.cos(u)>0?1.57:-1.57;b.limbs.forEach((l,j)=>l.rotation.x=Math.sin(t*5)*(j===0||j===3?.5:-.5)*Math.abs(Math.cos(u)))});
    holos.forEach((h,i)=>h.rotation.y=t*.6+i);steam.forEach(({p,i})=>{const k=(t*.6+i*.17)%1;p.position.y=1.45+k*1.1;p.scale.setScalar(.5+k)});
    for(const l of lamps){const p=phase(l.r),on=p<7?2:p<8?1:0;l.at.forEach((x,i)=>x.m.material.emissive.set(i===on?x.c:'#000000'))}
    drones.forEach((d,i)=>d.position.set((t*(2+i%2)+i*37)%150-10,4.6+i%3*.7+Math.sin(t*2+i)*.15,-7-i%2*3));cops.forEach(c=>c.forEach(({l,c},i)=>l.material.emissive.set((t*4|0)%2===i?c:'#000000')));train.position.x=(t*14)%320-120}
  render(s,c)};

// picture of the real street, kept here like the other map thumbnails
// ---------- metro work pit: concrete for the way out ----------
// Top player turns the ring to pour. Bottom player pushes the trolley under the chute, then on to the drop
// and tips it. Three loads make three concrete steps, the only way back up.
let digging=false,live=null,seen=-1,holding=false,air={y:0,me:0},S3=null;
const climbs={},LADDERS=[47],DECK_END=52.5,RING=50.5,START=51,CHUTE=56,DUMP=65.6,LOADS=3;
// a real staircase from STAIR to the far wall, five treads for every load
const STAIR=67,TREADS=15,RUN=(PIT[1]-STAIR)/TREADS,RISE=-DEEP/TREADS,PER=TREADS/LOADS,GRIP=1.55;
const concrete=canvasTex(256,(g,s)=>{speckle(g,s,'#bcbdbb',['#8b8c89','#e3e3de','#6f706d','#a9a69e'],3200,3,3)});
const stripes=canvasTex(128,g=>{g.fillStyle='#f4f1e8';g.fillRect(0,0,128,128);g.fillStyle='#f26a1a';for(let x=-128;x<256;x+=48){g.beginPath();g.moveTo(x,128);g.lineTo(x+24,128);g.lineTo(x+88,0);g.lineTo(x+64,0);g.fill()}});
const pushAt=[-1e4,-1e4],turnAt=[-1e4,-1e4];let lamps2=[],laid=0;
function stairSection(n){const g=node();g.position.y=DEEP;const stone=new THREE.MeshLambertMaterial({map:concrete});
  for(let k=n*PER;k<(n+1)*PER;k++){const x=STAIR+k*RUN,h=(k+1)*RISE,m=new THREE.Mesh(box(RUN,h,1.8),stone);m.position.set(x+RUN/2,h/2,0);m.receiveShadow=true;g.add(m);
    bx(g,'#d9d9d4',RUN+.05,.05,1.86,x+RUN/2-.025,h-.022,0);bx(g,'#f2c230',.07,.012,1.8,x+.03,h+.006,0);bx(g,'#5d5e5b',.012,.04,1.8,x-.004,h-.07,0);
    // tie holes and pour lines left by the wooden mould
    for(let y=.3;y<h-.2;y+=.6)cy(g,'#55564f',.028,.02,x+RUN/2,y,.905,8).rotation.x=1.5708;
    for(let y=.6;y<h-.1;y+=.6)bx(g,'#8a8b86',RUN,.012,.012,x+RUN/2,y,.902);
    if(k%2===0){cy(g,'#f2b51d',.028,.8,x+RUN/2,h+.4,-.82,8);bx(g,'#39404a',.11,.025,.11,x+RUN/2,h+.012,-.82)}}
  const x0=STAIR+n*PER*RUN,dx=PER*RUN,dy=PER*RISE,len=Math.hypot(dx,dy),tilt=Math.atan2(dy,dx),mx=x0+dx/2,my=n*PER*RISE+dy/2;
  cy(g,'#f2b51d',.035,len,mx,my+.86,-.82,10).rotation.z=tilt-1.5708;cy(g,'#c9930f',.022,len,mx,my+.48,-.82,8).rotation.z=tilt-1.5708;
  bx(g,'#8a5a30',len,.13,.04,mx,my-.12,.93).rotation.z=tilt;
  for(let i=0;i<4;i++)cy(g,'#7a4a32',.016,.22,x0+dx-.12,(n+1)*PER*RISE+.11,-.55-i*.09,6);
  g.visible=false;return g}
function barricade(x,z,h,label){const g=node();g.position.set(x,0,z);const face=new THREE.MeshLambertMaterial({map:stripes});
  for(const d of[-.85,.85]){bx(g,'#59616c',.08,h,.08,d,h/2,0);bx(g,'#2b2f36',.14,.05,.55,d,.025,0);
    const lamp=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),new THREE.MeshLambertMaterial({color:'#ffb020'}));lamp.position.set(d,h+.1,0);g.add(lamp);lamps2.push(lamp)}
  for(const y of[h-.14,h*.45]){const b=new THREE.Mesh(box(2,.22,.07),face);b.position.set(0,y,.05);g.add(b)}
  if(label){for(const d of[-.6,.6])cy(g,'#59616c',.03,.6,d,h+.3,0,8);sign(label,2,x,h+.85,z+.06,'#f2c230','#10151c')}}
const fresh=(loads=0)=>({loads,fill:0,cart:loads?CHUTE:START});S3=fresh();
let cart,cartWheels=[],wet,ringM,stream,puddle,blocks=[],barrier,pourUntil=0,told=0,beat=0,tipped=-1e4,hints={},built=0;
const tell=extra=>send(Object.assign({t:'pit',level,d:deaths,s:{loads:S3.loads,fill:S3.fill,cart:S3.cart}},extra));
const hint=(k,text)=>{if(!hints[k]){hints[k]=1;toast(text)}};
const grate=canvasTex(128,g=>{g.fillStyle='#596069';g.fillRect(0,0,128,128);g.fillStyle='#22262c';for(let y=6;y<128;y+=20)for(let x=4;x<128;x+=32){g.fillRect(x+(y/20|0)%2*14,y,22,8)}g.strokeStyle='#8d949c';g.lineWidth=3;g.strokeRect(1,1,126,126)});
const node=(parent=live)=>{const g=new THREE.Group();parent.add(g);return g};
const part=(p,geom,c,x,y,z)=>{const q=new THREE.Mesh(geom,paint(c,{shininess:60}));q.position.set(x,y,z);q.castShadow=true;p.add(q);return q};
const bx=(p,c,w,h,d,x,y,z)=>part(p,box(w,h,d),c,x,y,z),cy=(p,c,r,h,x,y,z,s=14)=>part(p,new THREE.CylinderGeometry(r,r,h,s),c,x,y,z);
function ladder(x){const g=node(),Y='#d99a12',top=1.05,h=top-DEEP;
  for(const d of[-.34,.34]){cy(g,Y,.045,h,x+d,DEEP+h/2,1.04);const hoop=part(g,new THREE.TorusGeometry(.2,.045,10,16,Math.PI),Y,x+d,top,1.24);hoop.rotation.y=1.5708;
    for(const y of[DEEP+.5,DEEP+1.9,-.25]){bx(g,'#4a4f57',.07,.07,.34,x+d,y,.95);bx(g,'#4a4f57',.16,.16,.03,x+d,y,.87);for(const e of[-.05,.05])cy(g,'#cfd6dc',.018,.02,x+d+e,y,.89,8).rotation.x=1.5708}
    bx(g,'#1b1d21',.14,.07,.14,x+d,DEEP+.04,1.04)}
  for(let y=DEEP+.3;y<.1;y+=.3){cy(g,'#b9c0c7',.032,.68,x,y,1.04,10).rotation.z=1.5708;for(const d of[-.34,.34])cy(g,'#7d848c',.06,.07,x+d,y,1.04,10)}
  // a landing to step off onto, level with the sleepers
  bx(g,'#8d8a84',1.3,.07,.9,x,DEEP+.02,1.05);return g}
// the big ring valve and the pipe that carries concrete to the chute
function works(){
  for(const d of[-.4,.4])bx(live,'#39404a',.12,1.1,.16,RING+d,.55,-.75);bx(live,'#39404a',1.1,.08,.5,RING,.04,-.75);
  ringM=node();ringM.position.set(RING,1.05,-.5);part(ringM,new THREE.TorusGeometry(.55,.07,10,32),'#c4121f',0,0,0);for(let k=0;k<3;k++)bx(ringM,'#c4121f',1.1,.07,.06,0,0,0).rotation.z=k*1.047;
  cy(ringM,'#cfd6dc',.1,.16,0,0,0).rotation.x=1.5708;
  cy(live,'#7d848c',.14,CHUTE-RING,(RING+CHUTE)/2,1.5,-1.25).rotation.z=1.5708;cy(live,'#7d848c',.14,.5,RING,1.3,-1.25);
  for(let x=RING+1;x<CHUTE;x+=1.5)cy(live,'#c2c8ce',.18,.1,x,1.5,-1.25).rotation.z=1.5708;
  cy(live,'#7d848c',.14,3,CHUTE,0,-1.25);const bend=cy(live,'#7d848c',.14,1.2,CHUTE,-1.45,-.7);bend.rotation.x=1.5708;cy(live,'#f2b51d',.2,.4,CHUTE,-1.65,-.1);
  // hopper drum beside the ring
  cy(live,'#d9a23a',.55,1,RING-1.4,.9,-1.6,18);for(const d of[-.4,.4])bx(live,'#39404a',.09,.45,.09,RING-1.4+d,.22,-1.6);
  stream=cy(live,'#9a9d9f',.11,1,CHUTE,-2,-.1,10);stream.visible=false;
  puddle=cy(live,'#8b8e90',.7,.05,CHUTE,DEEP+.14,0,20);puddle.visible=false;
  // the drop: a yellow frame where the trolley is tipped
  for(const z of[-.95,.95])bx(live,'#f2c230',1.7,.04,.14,DUMP,DEEP+.13,z);sign('DUMP',1.1,DUMP,DEEP+1.9,-2,'#f2c230','#10151c');
  // street barrier at the far edge, up until the steps are finished
  barrier=node();for(const z of[-1.2,0,1.2])cy(barrier,'#f6f2e8',.05,.9,PIT[1]+.1,.45,z);for(const y of[.45,.8])bx(barrier,'#c4121f',.1,.14,2.6,PIT[1]+.1,y,0)}
function dig(){digging=true;cartWheels=[];blocks=[];hints={};pourUntil=0;S3=fresh();seen=-1;built=0;tipped=-1e4;live=node(world);const w=PIT[1]-PIT[0],mid=(PIT[0]+PIT[1])/2,S=node();
  // earth: floor, back wall with layers and buried stones, concrete lining
  B('#4f3f30',w,1.6,8,mid,DEEP-.8,1);B('#6d573f',w,3.6,.6,mid,DEEP/2,-2.7);
  for(const[y,h,c]of[[-.18,.34,'#3c3025'],[-.55,.3,'#8a6c4c'],[-1.5,.5,'#7a6248'],[-2.35,.18,'#a1855f'],[-3,.55,'#54422f']])B(c,w,h,.1,mid,y,-2.37);
  for(let i=0;i<220;i++)B(['#9b8a72','#4a3a2b','#b3a085','#6e6a64'][i%4],.07+hash(i)*.24,.05+hash(i+4)*.15,.1,PIT[0]+hash(i*7)*w,DEEP+hash(i*13)*3.4,-2.32,null,null,{rz:hash(i+9)*3});
  for(const x of PIT){const e=x<mid?.16:-.16;B('#8d8a84',.32,3.6,4,x-e,DEEP/2,-.6,'stone');for(let y=DEEP+.7;y<0;y+=.9)B('#6f6c67',.34,.04,4,x-e,y,-.6)}
  // steel frames, lamps in cages, pipes with flanges, cables
  for(let x=PIT[0]+2;x<PIT[1];x+=4){for(const d of[-.09,.09])B('#8a3f24',.05,3.5,.2,x+d,DEEP+1.75,-2.2);B('#a34c2c',.16,3.5,.06,x,DEEP+1.75,-2.2);B('#a34c2c',2.6,.18,.2,x,-.4,-2.18);
    for(let y=DEEP+.3;y<-.4;y+=.45)C('#cfd6dc',.03,.04,x,y,-2.08);B('#ffedb0',.2,.24,.16,x+1.1,-.85,-2.15,null,'#c89428');for(const d of[-.11,0,.11])B('#2b2f36',.015,.3,.02,x+1.1+d,-.85,-2.05);B('#2b2f36',.3,.05,.2,x+1.1,-.69,-2.12)}
  for(const[y,r,c]of[[-1.15,.11,'#3d6f9e'],[-1.45,.07,'#b9452f'],[-3.05,.16,'#7d848c']]){const q=cy(S,c,r,w,mid,y,-2.14);q.rotation.z=1.5708;for(let x=PIT[0]+1.3;x<PIT[1];x+=3.1)cy(S,'#c2c8ce',r+.035,.09,x,y,-2.14).rotation.z=1.5708}
  for(let x=PIT[0]+.3;x<PIT[1]-.5;x+=1.3){const q=part(S,new THREE.TorusGeometry(.65,.018,6,20,Math.PI),'#15171b',x+.65,-.62,-2.08);q.scale.y=.45;q.rotation.z=Math.PI}
  // track, sleepers, ballast, tools
  for(const z of[-.9,.9]){B('#c3c9cf',w,.05,.07,mid,DEEP+.09,z);B('#6b4a3a',w,.05,.14,mid,DEEP+.04,z)}
  for(let x=PIT[0]+.3;x<PIT[1];x+=.62){B('#5a3a28',.24,.05,2.4,x,DEEP+.02,0,'wood');for(const z of[-.9,.9])for(const d of[-.07,.07])C('#3d4148',.025,.04,x+d,DEEP+.08,z+.12)}
  for(let i=0;i<320;i++)B(['#8d8478','#6f675d','#a89e90'][i%3],.06+hash(i)*.08,.04,.07,PIT[0]+hash(i*3)*w,DEEP+.02,-2+hash(i*11)*4.6,null,null,{ry:i});
  for(const x of[48.6,57,67.6]){B('#c4621f',.9,.5,.5,x,DEEP+.26,-1.75);B('#2b2f36',.94,.06,.54,x,DEEP+.45,-1.75);const h=cy(S,'#8a5a30',.035,1.3,x+.8,DEEP+.62,-2);h.rotation.z=.25;bx(S,'#9aa0a6',.3,.36,.05,x+.96,DEEP+.12,-2)}
  // steel walkway: grating, joists, braces, yellow rails, striped kick board
  for(const q of[[PIT[0],DECK_END]]){const n=q[1]-q[0],c=(q[0]+q[1])/2;B('#4a5058',n,.14,1.7,c,-.11,0);floor(grate,n,1.7,c,-.025,0,.8);
    for(const z of[-.86,.86])B('#39404a',n,.2,.08,c,-.14,z);for(let x=q[0]+.5;x<q[1];x+=1.6){B('#39404a',.1,.14,1.8,x,-.24,0);const br=bx(S,'#39404a',.07,1.1,.07,x,-.55,-1.6);br.rotation.x=.85}
    for(const y of[.45,.85])cy(S,'#f2b51d',.032,n,c,y,-.9,10).rotation.z=1.5708;for(let x=q[0]+.1;x<=q[1];x+=1){if(Math.abs(x-47)<.6||Math.abs(x-69)<.6)continue;C('#f2b51d',.035,.86,x,.43,-.9);B('#39404a',.16,.03,.16,x,.01,-.9)}
    for(let x=q[0]+.15,k=0;x<q[1]-.1;x+=.3,k++)B(k%2?'#f2c230':'#1b1d21',.28,.1,.03,x,.07,-.86)}
  // cones and barriers at both mouths of the pit
  for(const x of[45.2,72.8])for(const z of[-1.7,1.9]){B('#1b1d21',.42,.05,.42,x,.03,z);for(let k=0;k<4;k++)C(k%2?'#f6f2e8':'#f26a1a',.16-k*.032,.16,x,.13+k*.16,z)}
  sign('METRO WORK',3.6,48,3.1,-3,'#f2c230','#10151c');for(const d of[-1.6,1.6])C('#59616c',.07,2.7,48+d,1.35,-3.05);
  works();ladder(LADDERS[0]);
  // the trolley: open tub on four wheels, with a push handle and wet concrete that rises as it fills
  cart=node();cart.position.x=S3.cart;bx(cart,'#6b4630',1.5,.1,1.3,0,DEEP+.3,0);for(const z of[-.66,.66]){bx(cart,'#7d5a3c',1.5,.56,.08,0,DEEP+.62,z);for(const x of[-.66,0,.66])bx(cart,'#2b2f36',.09,.6,.1,x,DEEP+.62,z*1.02)}
  for(const x of[-.74,.74])bx(cart,'#7d5a3c',.08,.56,1.3,x,DEEP+.62,0);cy(cart,'#c4121f',.04,1.1,-1.17,DEEP+.86,0).rotation.x=1.5708;for(const z of[-.3,.3])cy(cart,'#15171b',.055,.24,-1.17,DEEP+.86,z).rotation.x=1.5708;for(const z of[-.36,.36]){bx(cart,'#39404a',.46,.055,.055,-.96,DEEP+.82,z);bx(cart,'#39404a',.055,.2,.055,-.76,DEEP+.82,z)}
  wet=bx(cart,'#9a9d9f',1.4,.5,1.22,0,DEEP+.6,0);wet.visible=false;
  for(const x of[-.48,.48])for(const z of[-.9,.9]){const q=node(cart);q.position.set(x,DEEP+.25,z);cy(q,'#2b2f36',.2,.09,0,0,0,20).rotation.x=1.5708;bx(q,'#9aa0a6',.32,.05,.11,0,0,0);cartWheels.push(q)}
  // the stairs: nothing there until a load is tipped
  laid=0;for(let n=0;n<LOADS;n++)blocks.push(stairSection(n));
  // construction barricades where the work begins and ends; the walking lane between each pair stays open
  lamps2=[];barricade(44.2,-2.1,1.1,'ROAD WORK');barricade(44.2,2.2,.6);barricade(72.9,-2.1,1.1,'WORK ENDS');barricade(72.9,2.2,.6);
  // low light: shade the earth behind and under the children, leaving warm pools at the lamps
  const shade=(w,h,x,y,z,o,flat)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:'#05060c',transparent:true,opacity:o,depthWrite:false}));q.position.set(x,y,z);if(flat)q.rotation.x=-Math.PI/2;q.renderOrder=1;live.add(q)};
  shade(w,3.4,mid,DEEP+1.7,-1.93,.68);shade(w,7,mid,DEEP+.13,1.55,.55,true);
  const halo=canvasTex(64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,190,90,.75)');q.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});
  for(let x=PIT[0]+2;x<PIT[1];x+=4){const q=new THREE.Mesh(new THREE.PlaneGeometry(2.8,2.4),new THREE.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));q.position.set(x+1.1,-1.15,-1.9);q.renderOrder=2;live.add(q)}
  digging=false}
const atChute=()=>Math.abs(S3.cart-CHUTE)<.05;
const pitMove=moveWorld;moveWorld=function(dt,t){pitMove(dt,t);if(!mine()||!live)return;
  // concrete already laid stays after a fall
  if(seen!==deaths){seen=deaths;S3=fresh(S3.loads);pourUntil=0;for(const k in climbs)delete climbs[k]}
  if(cpi>=3)S3.loads=LOADS;
  const now=performance.now(),pouring=now<pourUntil&&S3.loads<LOADS&&!(atChute()&&S3.fill>=1),filling=pouring&&atChute()&&S3.fill<1;
  if(filling){S3.fill=Math.min(1,S3.fill+dt*.3);if(S3.fill===1){sfx('coin');toast('Trolley full, concrete stopped. Push it to DUMP.')}}
  const top=plats.find(q=>q.cart);if(top)Object.assign(top,{a:S3.cart-.75,b:S3.cart+.75});
  if(S3.loads>built){built=S3.loads;if(built<=LOADS&&playing){sfx('win');toast(built<LOADS?'Stairs '+built+' of 3 are set.':'The stairs are ready. Walk up.')}}
  // each load adds five treads that can be walked straight up
  for(;laid<S3.loads&&laid<LOADS;laid++)for(let k=laid*PER;k<(laid+1)*PER;k++){const a=STAIR+k*RUN;plats.push({a,b:a+RUN,top:DEEP+(k+1)*RISE,off:0,d:0,dy:0,t:'g',solid:true,m:new THREE.Group()})}
  blocks.forEach((g,i)=>{const on=i<S3.loads;if(on&&!g.visible)g.scale.y=.02;g.visible=on;g.scale.y=Math.min(1,g.scale.y+dt*1.6)});
  lamps2.forEach((l,i)=>l.material.emissive.set(Math.sin(t*5+i*3.14)>0?'#d97a00':'#201000'));
  barrier.visible=S3.loads<LOADS;
  if(pouring)ringM.rotation.z-=dt*4;
  stream.visible=pouring;puddle.visible=pouring&&!filling&&!atChute();
  if(pouring){const end=atChute()?DEEP+.4+S3.fill*.45:DEEP+.15;stream.scale.y=-1.8-end;stream.position.y=end+stream.scale.y/2;stream.scale.x=stream.scale.z=1+Math.sin(t*40)*.15}
  // the drawn trolley tips, then rolls back to the chute
  const tip=(now-tipped)/1000;if(tip<.7){cart.rotation.x=-Math.sin(tip/.7*Math.PI)*.8}else{cart.rotation.x=0;cart.position.x+=(S3.cart-cart.position.x)*Math.min(1,dt*(Math.abs(S3.cart-cart.position.x)>2?4:20))}
  cartWheels.forEach(w=>w.rotation.z=-cart.position.x/.2);
  wet.visible=S3.fill>.02||tip<.35;const f=tip<.35?1:Math.max(.05,S3.fill);wet.scale.y=f;wet.position.y=DEEP+.36+f*.25};
// hold the hand button to climb or to turn the ring, let go to stop
const ladderAt=p=>LADDERS.findIndex(x=>Math.abs(p.x-x)<.75);
const atRing=p=>Math.abs(p.x-RING)<.9&&Math.abs(p.y)<.3;
const atCart=p=>p.y<DEEP+.3&&p.x<S3.cart-.9&&p.x>S3.cart-2.2;
const canDump=p=>S3.fill>=1&&S3.cart>=DUMP-.05&&p.y<DEEP+.3&&Math.abs(p.x-S3.cart)<1.8;
function dump(){S3.loads++;S3.fill=0;tipped=performance.now();sfx('box');tell({tip:1})}
const pitStep=step;step=function(dt,t){const x0=P.x,m0=me;pitStep(dt,t);if(!mine()||!playing||freeze>0||me!==m0)return;
  const now=performance.now();if(now-beat>500){beat=now;tell()}
  let c=climbs[me];
  if(!c&&holding&&P.on){const i=ladderAt(P);if(i>=0){c=climbs[me]={x:LADDERS[i],y:P.y,dir:P.y>-1?-1:1};sfx('box')}}
  // P.x was moved by walking this frame; on the ladder it slides to the middle instead of jumping there
  if(c){if(holding&&(c.wait=(c.wait??.45)-dt)<=0)c.y=Math.max(DEEP,Math.min(0,c.y+c.dir*1.7*dt));P.x=x0+(c.x-x0)*Math.min(1,dt*10);P.y=c.y;P.vy=P.vx=0;P.buf=0;P.on={t:'k',d:0,dy:0};air={y:c.y,me};
    if(c.y===(c.dir<0?DEEP:0)){delete climbs[me];holding=false}return}
  const say=extra=>{if(now-told>150){told=now;tell(extra)}};
  // the walkway ends at a rail
  if(P.y>-.3&&x0<=DECK_END-.1&&P.x>DECK_END-.1){P.x=DECK_END-.1;P.vx=0}
  if(S3.loads<LOADS&&x0<=PIT[1]+.1&&P.x>PIT[1]-.3&&P.x<PIT[1]+1){P.x=PIT[1]-.3;P.vx=0}
  if(atRing(P)&&S3.loads<LOADS){hint('ring','Hold ✋ to turn the ring and pour concrete.');if(holding&&P.on){turnAt[me]=now;pourUntil=now+350;say({pour:1})}}
  if(P.y<-.8&&inPit(P.x)){
    hint('pit','Stand behind the trolley and hold ✋ to push it under the pipe.');
    // one child pushes by hand. An empty trolley stops under the chute, a full one goes on to the drop
    const lo=S3.cart<CHUTE?START:CHUTE,hi=S3.fill>=1||S3.cart>CHUTE?DUMP:CHUTE,dir=keys.r-keys.l;
    // hold the hand button behind the trolley, then walk forward to push or back to pull
    if(holding&&P.on&&atCart(P)){const want=S3.cart-GRIP,step3=Math.max(-3*dt,Math.min(3*dt,want-x0));P.x=x0+step3;P.vx=0;P.face=1;
      if(dir)pushAt[me]=now;
      if(dir&&Math.abs(P.x-want)<.06){S3.cart=Math.max(lo,Math.min(hi,S3.cart+dir*1.2*dt));P.x=S3.cart-GRIP}
      if(dir)say({push:1})}
    if(canDump(P))hint('dump'+S3.loads,'Press ✋ to tip the concrete.');
    // solid sides: trolley and finished steps
    if(P.y<DEEP+.85&&Math.abs(P.x-S3.cart)<1.1){P.x=S3.cart+(x0<S3.cart?-1.1:1.1);P.vx=0}}
  // falling off the walkway hurts; dropping off a concrete step does not
  if(P.on||air.me!==me)air={y:P.y,me};else if(air.y>-.3&&P.y<-2&&P.x>PIT[0]&&P.x<DECK_END+3){air.y=P.y;die()}};
// the other child rests on the ladder too
const pitRest=rest;rest=function(dt){const c=climbs[1-me];if(c){F.x=F.tx=c.x;F.y=F.ty=c.y;F.vy=0;return}pitRest(dt)};
const hold=v=>holding=v;
const pitAct=act;act=function(){if(mine()&&playing&&P.on&&freeze<=0){if(ladderAt(P)>=0||atRing(P))return;if(canDump(P))return dump();if(atCart(P))return}pitAct()};
$('a').onpointerdown=()=>{hold(true);act()};for(const e of['pointerup','pointercancel','pointerleave'])$('a').addEventListener(e,()=>hold(false));
addEventListener('keydown',e=>{if(e.key==='e'&&!e.repeat)hold(true)});addEventListener('keyup',e=>{if(e.key==='e')hold(false)});addEventListener('blur',()=>hold(false));
// keep the two phones the same: within one load fill and trolley only go forward, and a newer load wins
const pitConnect=connect;connect=function(...a){pitConnect(...a);const was=ws.onmessage;ws.onmessage=e=>{const m=JSON.parse(e.data);
  if(m.t==='pit'){if(m.level===level&&m.d===deaths){const n=m.s;
      if(n.loads>S3.loads){if(m.tip)tipped=performance.now();S3={loads:n.loads,fill:n.fill,cart:n.cart}}
      else if(n.loads===S3.loads){S3.fill=Math.max(S3.fill,n.fill);if(m.push)S3.cart=n.cart}
      if(m.pour){turnAt[1-me]=performance.now();pourUntil=turnAt[1-me]+500}if(m.push)pushAt[1-me]=performance.now()}return}
  was(e);if(m.t==='back'&&mine())tell()}};
// on a ladder a child faces it and climbs hand over hand, then steps across to the lane over half a second
const lean=[0,0];let drawnAt=0;
const pitDraw=gl.render;gl.render=(s,c)=>{if(s===scene&&mine()){
  if(cart&&F.y<DEEP+.85&&inPit(F.x)){const k=kids[1-me],x=cart.position.x;if(Math.abs(k.position.x-x)<GRIP)k.position.x=x+(F.x<S3.cart?-GRIP:GRIP)}const now=performance.now(),dt=Math.min(.1,(now-drawnAt)/1000);drawnAt=now;
    kids.forEach((k,i)=>{const p=i===me?P:F,on=(i===me&&!!climbs[me])||(p.y>DEEP+.04&&p.y<-.04&&LADDERS.some(x=>Math.abs(p.x-x)<.4));
      lean[i]=Math.max(0,Math.min(1,lean[i]+(on?dt:-dt)*2.2));const e=lean[i]*lean[i]*(3-2*lean[i]);k.position.z+=(1.36-k.position.z)*e;
      if(playing&&now-pushAt[i]<350&&p.y<DEEP+.3){const [,,a,b]=k.limbs;k.position.z=0;[a,b].forEach(g=>{g.rotation.set(-1.5,0,0);g.joint.rotation.x=-.12;g.fingers.rotation.x=-1.3});
        const lean2=.26;k.body.rotation.set(lean2,0,0);k.body.position.z=-Math.sin(lean2)*.74;k.body.position.y=(1-Math.cos(lean2))*.74}
      if(now-turnAt[i]<350){const [,,a,b]=k.limbs,w=Math.sin(now/110)*.35;k.rotation.y=Math.PI;[[a,1],[b,-1]].forEach(([g,d])=>{g.rotation.set(-1.5+w*d,0,0);g.joint.rotation.x=-.25})}
      if(on){const q=p.y*10.5,[l,r,a,b]=k.limbs;k.rotation.y=Math.PI;k.body.rotation.set(0,0,0);k.body.position.set(0,0,0);
        [[a,1],[b,-1]].forEach(([g,d])=>{g.rotation.set(-2.45+d*Math.sin(q)*.42,0,0);g.joint.rotation.x=-.45-Math.max(0,-d*Math.sin(q))*.8});
        [[l,-1],[r,1]].forEach(([g,d])=>{const u=Math.max(0,d*Math.sin(q));g.rotation.set(-.2-u*.9,0,0);g.joint.rotation.x=.3+u*1.2})}})}
  pitDraw(s,c)};


// ---------- task 2: the net and the second-floor window ----------
(()=>{
const L=LEVELS[2];
const WALL=100,FLOOR=4.6,END=160,HOUSE=148,NA=96.4,NB=99.9,NY=.7,Z0=-1.1,Z1=1.25,WD=NB-NA,DP=Z1-Z0;
const POWER=[8.4,9.9,11.3,12.7,14.2];   // take-off speeds; only the last one gets over the sill

// the road ends at the building. Its side blocks the street, its top is the room
L.p[L.p.length-1].b=WALL;
L.p.push({a:WALL,b:HOUSE,top:FLOOR,t:'g'});
L.p.push({a:148.7,b:END,top:FLOOR+1.2,t:'g'});   // the neighbour's terrace; must stay last
L.end=END;L.door=154;L.noDoor=true;L.reach=-1;   // no door: the map ends on the terrace
L.checks.push({x:92,y:0},{x:103,y:FLOOR});

const bricks=(tones,mortar)=>{const t=canvasTex(256,g=>{g.fillStyle=mortar;g.fillRect(0,0,256,256);
    for(let r=0;r<8;r++)for(let c=-1;c<4;c++){g.fillStyle=tones[(r*7+c*3+12)%tones.length];g.fillRect(c*64+(r%2)*32+2,r*32+2,60,28)}});
  t.wrapS=t.wrapT=THREE.RepeatWrapping;const m=new THREE.MeshLambertMaterial({map:t});m.userData.size=2;return m};
const brick=bricks(['#c9775a','#b8664a','#d58b6c','#a85a44'],'#e3d3bd'),plaster=bricks(['#b9b6ae','#c6c3bb','#aeaba3'],'#8e8b84');
const mesh2d=canvasTex(256,g=>{g.strokeStyle='#eef4f8';g.lineWidth=3;for(let i=0;i<=256;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i,256);g.moveTo(0,i);g.lineTo(256,i);g.stroke()}});
const B=(c,w,h,d,x,y,z)=>put(geo('unit',()=>box(1,1,1)),typeof c==='string'?mat(c):c,x,y,z,{sx:w,sy:h,sz:d});

let net=null,sag=0,power=0,bounced=false,landed=0,wasOn=false,who=0,hinted=false;

function draw(){
  const w=HOUSE-WALL,mx=WALL+w/2,top=FLOOR+4.6,h=FLOOR-.14,wood=mat('#a9713f','wood');
  // ground floor, closed
  B(brick,w,h,4.4,mx,h/2,-.5);B('#f3e6cc',w,.18,4.6,mx,FLOOR-.24,-.5);B(wood,w,.14,4.4,mx,FLOOR-.07,-.5);
  for(let x=WALL+3,i=0;x<HOUSE-1;x+=5.5,i++){
    B('#f3e6cc',1.7,2.4,.08,x,1.5,1.72);B(i%2?'#3d5366':'#23282b',1.4,2.2,.1,x,1.45,1.73);
    put(geo('t2arch',()=>new THREE.CircleGeometry(.85,20,0,Math.PI)),mat('#f3e6cc'),x,2.7,1.73);
    if(i%2)for(const d of[-1,1])B('#4f7058',.45,2.3,.08,x+d*1.1,1.5,1.74);
    else for(let k=-2;k<=2;k++)B('#8a9098',.06,2.2,.06,x+k*.3,1.45,1.8)}
  // the room, open towards the camera
  B(plaster,w,4.6,.3,mx,FLOOR+2.3,-2.55);B('#a9512f',w+.4,.3,4.7,mx,top+.1,-.5);
  for(let x=WALL+5;x<HOUSE-4;x+=7){B('#23282b',.04,1,.04,x,top-.5,-2.1);B(mat('#ffd98a',null,'#a06a10'),.34,.26,.34,x,top-1.1,-2.1);
    B('#f3e6cc',2.2,1.8,.06,x+2.5,FLOOR+2.4,-2.38);B('#8fc4e8',2,1.6,.08,x+2.5,FLOOR+2.4,-2.36)}
  // side wall with the window
  const wx=WALL+.18,head=FLOOR+2.5;
  B(brick,.36,4.6,1.55,wx,FLOOR+2.3,-1.95);B(brick,.36,4.6,.35,wx,FLOOR+2.3,1.52);B(brick,.36,top-head,2.55,wx,(top+head)/2,.09);
  for(const z of[-1.15,1.31])B('#d9a23a',.5,2.5,.12,wx-.05,FLOOR+1.25,z);
  B('#d9a23a',.5,.14,2.6,wx-.05,head,.08);B('#f3e6cc',.7,.06,2.6,wx-.2,FLOOR-.01,.08);
  B('#4f7058',.9,2.4,.1,WALL-.45,FLOOR+1.25,-1.25);
  // utility pole
  put(geo('cyl',()=>tube(1,1,1)),mat('#8a5a30'),WALL-.7,3.9,-2.1,{sx:.1,sy:7.8,sz:.1});B('#8a5a30',1.2,.12,.12,WALL-.7,7.4,-2.1);
  // jumping net: blue frame, wooden legs, a mesh that sags
  const cx=(NA+NB)/2,cz=0,R=WD/2;
  put(geo('t2rim',()=>new THREE.TorusGeometry(R,.08,10,48).rotateX(Math.PI/2)),mat('#1687d9'),cx,NY,cz);
  for(let i=0;i<8;i++)B(wood,.14,NY,.14,cx+Math.cos(i*.785)*R,NY/2,cz+Math.sin(i*.785)*R);
  net=new THREE.Mesh(new THREE.RingGeometry(.001,WD/2,48,8).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:'#2a2d33',side:THREE.DoubleSide}));
  net.position.set(cx,NY,cz);world.add(net);
  for(const q of L.roofs||[])building(...q);
  weld(world)}

const netBuild=build;build=function(n){netBuild(n);net=null;if(n!==2)return;
  plats.push({a:NA,b:NB,top:NY,off:0,d:0,dy:0,t:'k',solid:true,pad:true,m:new THREE.Group()});
  sag=power=0;bounced=wasOn=hinted=false;draw()};

let hit=0,taps=0,tapAt=-1e4;
const netStep=step;step=function(dt,t){
  const live2=level===2&&playing&&freeze<=0,now=performance.now(),pad=plats.find(q=>q.pad),mid=P.x>NA+.35&&P.x<NB-.35,x0=P.x,m0=me;
  if(live2&&P.buf>0){
    if(mid&&(P.on?.pad||(P.vy<0&&Math.abs(P.y-NY)<.7))){taps++;tapAt=now;P.buf=0;if(P.on?.pad&&!hit)hit=now}
    else if(P.on?.pad)P.buf=0}   // no jumping off the frame rods
  netStep(dt,t);
  if(!live2||!pad||me!==m0)return;
  if(who!==me){who=me;power=-1;hit=taps=0;wasOn=false}
  if(!hinted&&P.x>NA-4&&P.y<1){hinted=true;toast('On the net, tap jump once each time you touch it.')}
  // the net frame is solid from the street
  if(P.y<NY-.6&&x0<=NA-.3&&P.x>NA-.3){P.x=NA-.3;P.vx=0}
  const on=!!P.on?.pad;
  if(on&&!wasOn){hit=now;if(now-tapAt>250)taps=0}
  if(!on&&P.on){power=-1;hit=taps=0}
  wasOn=on;
  if(on&&mid&&hit&&now-hit>260){
    power=taps===1?Math.min(power+1,POWER.length-1):Math.max(-1,power-1);hit=taps=0;
    if(power>=0){P.vy=POWER[power];P.on=null;P.coy=0;wasOn=false;sfx(kids[me].girl?'girl':'boy');kids[me].squash=-.8;
      toast(power<POWER.length-1?`Bounce ${power+1} of ${POWER.length}`:'Big bounce! Steer into the window.')}}
  const want=NY-(on&&mid?(hit?.3+.06*(power+1):.15):0),top=pad.top+(want-pad.top)*Math.min(1,dt*14);
  pad.dy=top-pad.top;pad.top=top};

const netMove=moveWorld;moveWorld=function(dt,t){netMove(dt,t);
  if(level!==2||!net)return;
  const pad=plats.find(q=>q.pad),friend=F.x>NA&&F.x<NB&&!F.air&&F.y<NY+.12&&F.y>NY-.8;
  sag+=((friend?Math.max(.15,NY-F.y):0)-sag)*Math.min(1,dt*14);
  const depth=Math.max(sag,pad?NY-pad.top:0),a=net.geometry.attributes.position;
  for(let i=0;i<a.count;i++)a.setY(i,-depth*Math.max(0,1-(a.getX(i)**2+a.getZ(i)**2)/(WD*WD/4)));
  a.needsUpdate=true;net.geometry.computeVertexNormals()};
})();

// ---------- the watched hall: find the way up the fireplace, crawl over the family, out to a terrace ----------
(()=>{
const F0=4.6,DY=F0+2.4,DA=105.4,DB=147,OUT=148.1,HX=106,SEEN=112,TY=F0+1.2;
const OPEN=[[116,119],[124,128],[133,136.5],[140,145]],FIRE=[121.5,131.5,138.3];
let V=null,climb=0,caught=0,done=0,life='';
const inDuct=p=>p.y>DY-.2&&p.x>DA-.6&&p.x<OUT;
// shared clock, so both phones agree
const look=i=>{const k=(shared()/1000+i*2.3)%(6.6+i*.25);return k<3.9+i*.25?0:k<4.7+i*.25?1:2};
const burning=i=>(shared()/1000+i*1.1)%3.2<1.3;
// co-op: each fire stays out only while somebody holds it from the far side. Nothing says so
const CORD=109.6,LEVER=108.6,PEDALS=[129.4,132.6];
const on=(x,y)=>[P,F].some(p=>Math.abs(p.x-x)<.55&&Math.abs(p.y-y)<.3);
let pulled=0,reachT=0;
const leverDown=()=>shared()<pulled||(solo&&kept&&nearLever(F)),hearthLit=()=>!leverDown();
const nearLever=p=>(Math.abs(p.x-LEVER)<.9&&Math.abs(p.y-DY)<.3)||(Math.abs(p.x-CORD)<.9&&Math.abs(p.y-F0)<.3);
// the lever stays down only while the ✋ control is held; let go and the fire comes back
let mine2=false,kept=false,beat=0;
function squeeze(){const at=nearLever(P);
  if(at&&holding){mine2=kept=true;reachT=performance.now()+120;if(shared()-beat>300){if(!leverDown())sfx('box');beat=shared();pulled=beat+1000;send({t:'pull',level,until:pulled})}}
  else{if(at)kept=false;if(mine2){mine2=false;pulled=beat=0;send({t:'pull',level,until:0})}}}
window.leverPulled=m=>{if(m.level===level)pulled=m.until};
const damped=i=>i===1&&PEDALS.some(x=>on(x,DY));
const blazing=i=>i===1?!damped(i):burning(i);
const L3=(c,o={})=>new THREE.MeshLambertMaterial(Object.assign({color:c},o));
const mesh=(g,c,w,h,d,x,y,z,o)=>{const m=new THREE.Mesh(box(w,h,d),L3(c,o?{transparent:true,opacity:o}:{}));m.position.set(x,y,z);g.add(m);return m};
const tex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));return new THREE.CanvasTexture(c)};
// old hand-laid brick: uneven colours, lit top edges, chipped faces and soot
const brickImg=tex(256,256,g=>{g.fillStyle='#a89886';g.fillRect(0,0,256,256);
  for(let r=0;r<10;r++)for(let c=-1;c<4;c++){const n=r*7+(c+4)%4,x=c*64+(r%2)*32+2,y=r*25.6+2,w=59+hash(n)*3,h=21;
    g.fillStyle=`hsl(${9+hash(n+1)*14},${38+hash(n+2)*18}%,${27+hash(n+3)*17}%)`;g.fillRect(x,y,w,h);
    g.fillStyle='rgba(255,220,190,.22)';g.fillRect(x,y,w,2);g.fillStyle='rgba(30,10,0,.35)';g.fillRect(x,y+h-3,w,3)}
  for(let i=0;i<2600;i++){g.fillStyle=i%3?'rgba(20,8,0,.3)':'rgba(255,225,200,.18)';g.fillRect(hash(i+1)*256,hash(i+2)*256,1+hash(i)*3,1+hash(i+3)*2)}
  for(let i=0;i<18;i++){const x=hash(i+40)*256,y=hash(i+41)*256,q=g.createRadialGradient(x,y,2,x,y,34);q.addColorStop(0,'rgba(10,6,4,.14)');q.addColorStop(1,'rgba(10,6,4,0)');g.fillStyle=q;g.fillRect(x-34,y-34,68,68)}});
function brickAt(g,w,h,d,x,y,z,o,c='#ffffff'){const t=brickImg.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(Math.max(w,d)/2,h/2);
  const m=new THREE.Mesh(box(w,h,d),L3(c,{map:t,transparent:!!o,opacity:o||1,depthWrite:!o,emissive:'#2c1c14'}));m.position.set(x,y,z);g.add(m);return m}
const flame=tex(64,64,g=>{const q=g.createRadialGradient(32,42,0,32,36,28);q.addColorStop(0,'rgba(255,245,190,1)');q.addColorStop(.35,'rgba(255,160,30,.9)');q.addColorStop(1,'rgba(200,30,0,0)');g.fillStyle=q;g.beginPath();g.moveTo(32,0);g.bezierCurveTo(62,32,62,64,32,64);g.bezierCurveTo(2,64,2,32,32,0);g.fill()});
const puff=(g,add)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:flame,transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,color:add?'#ffffff':'#222222'}));g.add(m);return m};
const FW=40,FH=56,heat=new Uint8Array(FW*FH),fc=document.createElement('canvas');fc.width=FW;fc.height=FH;
const fx=fc.getContext('2d'),fimg=fx.createImageData(FW,FH),fireTex=new THREE.CanvasTexture(fc);let fireT=0;
function stoke(){for(let x=0;x<FW;x++)heat[(FH-1)*FW+x]=Math.random()<.85?Math.max(0,36-Math.pow(Math.abs(x-FW/2)/(FW/2),3)*36)|0:8;
  for(let y=1;y<FH;y++)for(let x=0;x<FW;x++){const i=y*FW+x,r=Math.random()*3|0,d=i-FW-r+1;if(d>=0)heat[d]=Math.max(0,heat[i]-(Math.random()<.68?1:0))}
  heat.forEach((h,i)=>fimg.data.set([Math.min(255,h*15),Math.max(0,h*9-70),Math.max(0,h*16-430),Math.min(255,h*13)],i*4));fx.putImageData(fimg,0,0);fireTex.needsUpdate=true}
function fireAt(g,x,y,w){const f=new THREE.Group();f.position.set(x,y,0);g.add(f);
  for(const[dx,z,k]of[[0,0,1],[-w*.16,.08,.7],[w*.18,-.06,.78]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w*k,w*1.15*k),new THREE.MeshBasicMaterial({map:fireTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.position.set(dx,w*.575*k+.06,z);f.add(m)}
  f.userData.glow=puff(f,true);f.userData.glow.position.set(0,.18,.1);
  f.userData.sparks=Array.from({length:6},()=>mesh(f,'#ffb340',.03,.03,.03,0,0,.12));f.userData.sparks.forEach(m=>m.material.emissive.set('#ff7a00'));
  return f}
const burn=(f,t,w)=>{f.userData.glow.scale.set(w*1.9,w*.8,1);f.userData.glow.material.opacity=.45+Math.sin(t*13)*.08+Math.sin(t*7.3)*.07;
  f.userData.sparks.forEach((m,i)=>{const k=(t*.8+i/6)%1;m.position.set((hash(i*7)-.5)*w*.6+Math.sin(t*4+i)*.08,.2+k*w*1.4,.12);m.scale.setScalar(1-k)})};
function logs(g,x,y,z){for(const[dx,r,dy]of[[-.14,.35,.07],[.14,-.35,.07],[0,0,.18]]){const m=new THREE.Mesh(new THREE.CylinderGeometry(.075,.085,.75,8),L3('#4a2c17'));m.rotation.set(0,r,Math.PI/2);m.position.set(x+dx,y+dy,z+Math.abs(dx)*.5);g.add(m)}
  for(let i=0;i<10;i++)mesh(g,i%2?'#ff5a12':'#ffa124',.08,.05,.08,x+(hash(x+i)-.5)*.75,y+.03,z+(hash(i*3+x)-.5)*.35).material.emissive.set('#a83000')}
let tvImg,tvTex,tvAt=0;

// a member of the family, posed by hand. hip/knee bend the legs, y is where the hips rest
function person(g,name,x,y,z,face,hip=-1.5,knee=1.5){const c=TwinTrekExtras.spawn(name,g,{x,z,posed:true}),q=c.parts[0];
  c.root.scale.setScalar(1.02);c.root.position.y=y-.9*q.size*1.02;const hd=q.r.head,tp=q.r.top;hd.scale.multiplyScalar(1.4);hd.rotation.order='YXZ';
  for(const d of[-1,1])mesh(hd,'#2a170c',.04,.009,.012,d*.037,.036,.104);
  if(name==='man'||name==='grandpa')mesh(hd,name==='man'?'#2a170c':'#e8e6e2',.07,.016,.016,0,-.043,.103);
  if(name==='woman'||name==='grandma'){for(const d of[-1,1])mesh(hd,'#f2c230',.016,.032,.016,d*.112,-.035,.01);mesh(hd,'#c4121f',.014,.014,.01,0,.055,.108);mesh(tp,'#f2c230',.17,.022,.02,0,.5,.12)}
  else if(name!=='toddler'){for(const d of[-1,1])mesh(tp,'#f3f0e6',.07,.035,.03,d*.05,.52,.12).rotation.z=d*.5;for(let i=0;i<4;i++)mesh(tp,'#f3f0e6',.02,.02,.02,0,.43-i*.08,.14)}c.root.rotation.y=face;
  q.r.legs.forEach(l=>{l.hip.rotation.x=hip;l.knee.rotation.x=knee});return{r:q.r,face,x}}
const arms=(p,sx,ex)=>p.r.arms.forEach(a=>{a.sh.rotation.x=sx;a.el.rotation.x=ex});

function hall(){const g=new THREE.Group();world.add(g);V={g,fire:[],fam:[],front:[]};
  // fireplace: stone surround, dark throat, iron grate. The flue goes up to the chimney
  brickAt(g,2.6,DY-F0-1.3,.5,HX,(DY+F0+1.3)/2,-2.1);for(const d of[-1,1])brickAt(g,.55,1.3,.8,HX+d*1.02,F0+.65,-2);
  mesh(g,'#080505',1.5,1.3,.1,HX,F0+.65,-2.3);mesh(g,'#cfc3b0',2.9,.18,1,HX,F0+1.39,-1.9);mesh(g,'#8f857a',2.9,.08,1.4,HX,F0+.04,-1.7);
  for(let i=-3;i<=3;i++)mesh(g,'#24201d',.05,.22,.6,HX+i*.18,F0+.14,-1.75);
  // the only clues: small sooty hand prints going up
  for(const[x,y]of[[-.95,.55],[-.82,.95],[-1.02,1.75],[-.8,2.1]]){const h=mesh(g,'#1a120d',.13,.13,.02,HX+x,F0+y,y<1.3?-1.59:-1.84);for(let f=0;f<4;f++)mesh(h,'#1a120d',.022,.09,.02,f*.036-.054,.1,0)}
  logs(g,HX,F0+.1,-1.75);V.hearth=fireAt(g,HX,F0+.14,1.05);V.light=new THREE.PointLight('#ff8a2a',1,6);V.light.position.set(HX,F0+.8,-1);g.add(V.light);V.hearth.position.z=-1.75;
  V.wisp=Array.from({length:5},()=>puff(g,false));
  // the chimney: sooty stone floor and back, a brick cap, broken openings in front
  const n=OUT-DA,c=(DA+OUT)/2;mesh(g,'#b9a795',n,.16,1.6,c,DY-.08,-.1);brickAt(g,n,1.45,.1,c,DY+.72,-.9,0,'#ffe6d6');brickAt(g,n,.3,1.8,c,DY+1.55,-.1);
  let from=DA;for(const[a,b]of[...OPEN,[DB,DB]]){if(a>from)brickAt(g,a-from,1.4,.14,(from+a)/2,DY+.7,.75,.4);
    if(b>a){const w=b-a,m=(a+b)/2;for(const x of[a,b])for(let i=0;i<6;i++)brickAt(g,i%2?.2:.28,.21,.22,x,DY+.12+i*.23,.76,0,'#e8b49a');
      mesh(g,'#8d8478',w+.34,.09,.34,m,DY+.03,.76);mesh(g,'#8d8478',w+.34,.14,.24,m,DY+1.43,.76)}from=b}
  for(const x of FIRE){mesh(g,'#15171b',.9,.05,1,x,DY+.01,0);for(let i=0;i<6;i++)mesh(g,'#ff6a1a',.08,.05,.08,x+(hash(x+i)-.5)*.7,DY+.05,hash(x*3+i)-.3);logs(g,x,DY,0);const q=fireAt(g,x,DY+.05,.95);q.position.z=.3;V.fire.push(q)}
  // television on a wooden stand
  tvImg=document.createElement('canvas');tvImg.width=128;tvImg.height=80;tvTex=new THREE.CanvasTexture(tvImg);
  const tv=new THREE.Group();tv.position.set(113.6,F0,-1.3);tv.rotation.y=.95;g.add(tv);
  mesh(tv,'#6b4326',2,.5,.55,0,.25,0);mesh(tv,'#111316',.1,.22,.08,0,.6,0);mesh(tv,'#0c0d0f',1.8,1.08,.09,0,1.25,0);
  const sc=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.98),new THREE.MeshBasicMaterial({map:tvTex}));sc.position.set(0,1.25,.051);tv.add(sc);
  const fam=(p,i,act)=>V.fam.push(Object.assign(p,{i,act})),seat=F0+.62;
  // 1: mum and dad on one sofa, watching
  mesh(g,'#7d4a5c',2.5,.45,.9,117.8,F0+.25,-.6);mesh(g,'#6c3d4e',2.5,.95,.25,117.8,F0+.8,-1.1);for(const d of[-1.35,1.35])mesh(g,'#6c3d4e',.24,.75,.95,117.8+d,F0+.4,-.6);
  fam(person(g,'man',117.2,seat,-.55,-1),0,'tv');fam(person(g,'woman',118.5,seat,-.55,-.85),0,'tv');
  // 2: grandma knitting in her rocking chair
  const rock=new THREE.Group();rock.position.set(126,F0,-.5);g.add(rock);V.rock=rock;
  mesh(rock,'#8a5a30',.8,.1,.8,0,.5,0);mesh(rock,'#8a5a30',.8,1.1,.1,0,1.05,-.42);for(const d of[-.36,.36]){mesh(rock,'#6b4326',.08,.08,1.3,d,.05,0);mesh(rock,'#6b4326',.08,.5,.08,d,.28,0)}
  fam(person(rock,'grandma',0,.62,0,.45),1,'knit');V.yarn=mesh(rock,'#d9483b',.34,.2,.06,.22,.92,.55);mesh(g,'#d9483b',.25,.25,.25,127,F0+.13,.1);
  // 3: grandpa reading the newspaper at the table
  mesh(g,'#5b3a20',.8,.55,.8,135.3,F0+.28,-.6);mesh(g,'#a9713f',1.3,.09,.9,134,F0+.85,-.5);mesh(g,'#5b3a20',.14,.82,.14,134,F0+.41,-.5);mesh(g,'#f3f0e6',.14,.18,.14,133.7,F0+.99,-.4);
  fam(person(g,'grandpa',135.2,seat,-.55,-1.1),2,'read');V.paper=mesh(g,'#e8e4d8',.05,.55,.8,134.55,F0+1.28,-.45);
  // 4: the little one playing with blocks, the dog beside
  mesh(g,'#3f5f73',3,.04,1.6,142.3,F0+.02,-.4);
  fam(person(g,'toddler',141.8,F0+.12,-.45,.9,-1.5,.15),3,'play');
  V.blocks=['#d9483b','#2f6fd0','#f2b830','#1f9a7b'].map((col,i)=>mesh(g,col,.2,.2,.2,142.55+(i%2)*.25,F0+.14+(i>1?.2:0),-.2));
  const dog=TwinTrekExtras.spawn('dog',g,{x:143.8,y:F0,z:-.7,posed:true});dog.root.rotation.y=-1.3;dog.root.scale.setScalar(.8);V.dog=dog.parts[0].r;
  // "!" over the room when somebody is spotted
  V.alarm=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(64,64,x=>{x.fillStyle='#ffd21a';x.font='bold 60px sans-serif';x.textAlign='center';x.fillText('!',32,54)}),depthTest:false}));g.add(V.alarm);V.alarm.visible=false;
  // out through the end wall, onto the neighbour's terrace
  brickAt(g,.4,DY-F0-.16,2.4,DB+.9,(DY+F0)/2-.08,-.2);brickAt(g,.4,1.3,2.4,DB+.9,DY+2.3,-.2);brickAt(g,.4,1.6,.3,DB+.9,DY+.8,-1.25);
  const T0=148.7,TW=13,tc=T0+TW/2;
  mesh(g,'#e3c9a0',TW,TY+4,3.4,tc,TY/2-2.1,-.4);mesh(g,'#b8664a',TW,.12,3.6,tc,TY-.06,-.4);
  
  brickAt(g,TW,.75,.22,tc,TY+.37,-1.95);mesh(g,'#f3e6cc',TW,.1,.34,tc,TY+.79,-1.95);
  for(const x of[150,156.6])mesh(g,'#6b4326',.09,2.2,.09,x,TY+1.1,-1.5);mesh(g,'#333333',6.6,.025,.025,153.3,TY+2.15,-1.5);
  ['#d9483b','#f2f2f2','#2f6fd0','#f2b830','#1f9a7b'].forEach((col,i)=>mesh(g,col,.7,.6+(i%2)*.35,.04,151+i*1.15,TY+1.83-(i%2)*.17,-1.5));
  mesh(g,'#23282b',1.3,1.3,1.1,158.6,TY+.65,-1.3);for(const x of[149.6,157.4]){mesh(g,'#a9512f',.45,.4,.45,x,TY+.2,-1.1);mesh(g,'#4f8a38',.6,.55,.5,x,TY+.65,-1.1)}
}

function damper(g,x,y,z){const part=(geo,c,px,py,pz,to=g)=>{const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:c}));m.position.set(px,py,pz);to.add(m);return m},rod=(r,h)=>new THREE.CylinderGeometry(r,r,h,10);
  mesh(g,'#2b2e31',.8,.1,.42,x,y+.05,z);for(const d of[-.32,.32])part(rod(.035,.05),'#a7adb3',x+d,y+.12,z+.14);
  mesh(g,'#3b3f44',.16,.2,.2,x,y+.2,z);
  const arc=part(new THREE.TorusGeometry(.46,.035,6,20,Math.PI*.6),'#4b5054',x,y+.22,z-.09);arc.rotation.z=Math.PI*.2;
  for(let i=0;i<6;i++){const a=Math.PI*(.24+i*.104);mesh(g,'#4b5054',.05,.09,.05,x+Math.cos(a)*.51,y+.22+Math.sin(a)*.51,z-.09).rotation.z=a-Math.PI/2}
  const h=new THREE.Group();h.position.set(x,y+.22,z);g.add(h);
  part(rod(.1,.22),'#6d7278',0,0,0,h).rotation.x=Math.PI/2;part(rod(.04,.82),'#8a9098',0,.42,0,h);
  part(rod(.07,.26),'#8a5a30',0,.93,0,h);part(rod(.05,.04),'#b08438',0,.8,0,h);part(rod(.05,.04),'#b08438',0,1.08,0,h);
  return h}

// everything that fills the room. It all stands against the back wall, out of the way
function furnish(g){const B=(c,w,h,d,x,y,z)=>mesh(g,c,w,h,d,x,y+F0,z);
  const paper=tex(1024,128,c=>{c.fillStyle='#93b3a3';c.fillRect(0,0,1024,128);for(let x=8;x<1024;x+=22){c.fillStyle='#a6c4b5';c.fillRect(x,0,5,128);c.fillStyle='#e9dfc4';for(let y=12;y<100;y+=24)c.fillRect(x+12,y+(x%44?12:0),3,3)}
    c.fillStyle='#7a5230';c.fillRect(0,100,1024,28);c.fillStyle='#f3e6cc';c.fillRect(0,97,1024,4);c.fillStyle='#5b3a20';for(let x=0;x<1024;x+=34)c.fillRect(x,104,3,20)});
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(47,4.4),new THREE.MeshLambertMaterial({map:paper}));wall.position.set(123.6,F0+2.2,-2.3);g.add(wall);
  const frame=(x,y,w,h,c)=>{B('#c89a3c',w+.14,h+.14,.06,x,y,-2.27);B(c,w,h,.08,x,y,-2.26);B('#f3e6cc',w*.3,h*.35,.1,x,y-h*.1,-2.25)};
  const plant=x=>{B('#a9512f',.45,.45,.45,x,.22,-1.6);for(let i=0;i<9;i++)B(i%2?'#3f7f2e':'#5b9a38',.22,.6,.12,x+(hash(x+i)-.5)*.55,.6+hash(x*2+i)*.55,-1.6+(hash(i)-.5)*.3)};
  const shelf=x=>{B('#5b3a20',1.9,2.1,.45,x,1.05,-2.05);for(let r=0;r<3;r++){B('#2e1c10',1.7,.55,.05,x,.4+r*.65,-1.83);for(let i=0;i<9;i++)B(['#d9483b','#2f6fd0','#f2b830','#1f9a7b','#8e44ad'][(i+r)%5],.13,.34+hash(x+r*9+i)*.18,.2,x-.72+i*.18,.34+r*.65,-1.85)}};
  const lamp=x=>{B('#33363b',.5,.06,.5,x,.03,-1.5);B('#33363b',.07,1.7,.07,x,.85,-1.5);mesh(g,'#ffe2a0',.6,.42,.5,x,F0+1.85,-1.5).material.emissive.set('#8a6520')};
  const window2=x=>{B('#f3e6cc',1.9,1.5,.06,x,2.2,-2.28);B('#8fc4e8',1.7,1.3,.08,x,2.2,-2.27);B('#f3e6cc',.07,1.3,.1,x,2.2,-2.26);for(const d of[-1.05,1.05])B('#b5473c',.45,1.75,.16,x+d,2.2,-2.18);B('#5b3a20',2.8,.09,.12,x,3.1,-2.15)};
  // coat stand and shoe rack by the way in
  B('#5b3a20',.1,2,.1,101.4,1,-1.7);B('#2f6fd0',.55,.9,.2,101.4,1.4,-1.62);B('#5b3a20',1.3,.4,.5,103,.2,-2);for(let i=0;i<4;i++)B(i%2?'#222222':'#d9483b',.2,.16,.4,102.55+i*.3,.48,-1.95);
  window2(111.3);frame(115.9,2.4,.9,.7,'#2f6fd0');frame(118,2.55,1.2,.85,'#1f9a7b');frame(119.9,2.3,.7,.9,'#8e44ad');
  shelf(121.3);plant(123.2);lamp(124.2);window2(128.3);
  // kitchen corner
  B('#e8eaec',1.1,2.2,.8,130.6,1.1,-1.85);B('#8a9098',.06,.7,.05,130.2,1.35,-1.43);B('#c9a26b',2,.9,.7,132.3,.45,-1.9);B('#f3e6cc',2.1,.08,.8,132.3,.94,-1.9);
  for(let i=0;i<4;i++)B(['#d9483b','#8a9098','#f2b830','#1f9a7b'][i],.28,.24+i%2*.12,.28,131.7+i*.45,1.12,-1.85);
  plant(137.2);shelf(138.8);frame(141,2.4,1,.8,'#d9483b');window2(144.6);plant(146.2);lamp(140.3);
  for(const[x,w,c]of[[117.8,3.6,'#8a4b30'],[126,2.6,'#6a4f7d'],[134.4,3,'#3f6b4f']]){B(c,w,.03,1.7,x,.015,-.4);B('#f2d27a',w-.4,.02,1.3,x,.035,-.4);B(c,w-.7,.02,1,x,.05,-.4)}
  // wall clock with a swinging pendulum
  B('#5b3a20',.75,1.4,.2,123.9,2.6,-2.2);B('#f3e6cc',.55,.55,.04,123.9,2.95,-2.08);B('#222222',.04,.22,.02,123.9,3.04,-2.05);
  V.pend=new THREE.Group();V.pend.position.set(123.9,F0+2.6,-2.07);g.add(V.pend);mesh(V.pend,'#c89a3c',.04,.55,.03,0,-.27,0);mesh(V.pend,'#c89a3c',.2,.2,.05,0,-.55,0);
  // the pull cord, its pipe to the fireplace, the lever and the two iron pedals in the chimney
  V.cord=damper(g,CORD,F0,-.9);
  B('#3a342e',CORD-HX,.08,.08,(CORD+HX)/2,2.4,-1.75);B('#3a342e',.08,2.1,.08,CORD,1.35,-1.4);
  V.lever=damper(g,LEVER,DY,-.6);
  V.pedals=PEDALS.map(x=>mesh(g,'#b08438',.75,.14,.9,x,DY+.07,0));
  for(const x of PEDALS)mesh(g,'#3a342e',.07,.07,.07,x,DY+.2,-.8),mesh(g,'#b08438',Math.abs(131.5-x),.07,.07,(x+131.5)/2,DY+.3,-.82)}

// finishing touches, so neither house looks half built
function houses(g){const C='#f3e6cc',R='#b4533a';
  const tiles=(a,b,y,z)=>{for(let x=a;x<b;x+=.42){const m=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.85,8,1,false,0,Math.PI),L3((x*10|0)%3?R:'#c9684a'));m.rotation.set(Math.PI/2+.5,0,0);m.rotation.order='XZY';m.rotation.set(.5,0,0);m.geometry.rotateZ(Math.PI/2);m.geometry.rotateY(Math.PI/2);m.position.set(x,y,z);g.add(m)}};
  tiles(100,148.4,F0+4.98,1.7);mesh(g,C,48.6,.14,.2,124.1,F0+4.55,1.85);for(let x=100.3;x<148;x+=1.2)mesh(g,C,.2,.24,.24,x,F0+4.38,1.74);
  for(const x of[108,131,143]){mesh(g,R,.7,1,.7,x,F0+5.6,-.8);mesh(g,C,.9,.16,.9,x,F0+6.14,-.8);for(const d of[-.18,.18])mesh(g,'#8f3f2b',.22,.4,.22,x+d,F0+6.4,-.8)}
  // plastered, trimmed end wall
  for(const[h,y]of[[DY-F0-.16,(DY+F0)/2-.08],[1.3,DY+2.3]]){mesh(g,'#e9d3ab',.5,h,2.5,DB+.9,y,-.2);mesh(g,C,.6,.14,2.62,DB+.9,y+h/2,-.2)}mesh(g,'#e9d3ab',.5,1.6,.34,DB+.9,DY+.8,-1.25);
  const win=(x,y,z,c)=>{mesh(g,C,1.45,1.75,.08,x,y,z);mesh(g,'#3d5366',1.15,1.45,.1,x,y,z+.01);mesh(g,C,.06,1.45,.12,x,y,z+.02);mesh(g,C,1.15,.06,.12,x,y,z+.02);
    for(const d of[-.86,.86])mesh(g,c,.34,1.65,.12,x+d,y,z);mesh(g,'#8a4b30',1.6,.2,.3,x,y-1,z+.1);for(let i=0;i<9;i++)mesh(g,i%3?'#4f8a38':'#e2476b',.13,.13,.13,x-.6+i*.15,y-.84+hash(x+i)*.08,z+.14)};
  for(let x=103;x<146;x+=5.5){win(x,1.75,1.84,'#4f7058');mesh(g,'#e6d5bd',.3,F0-.4,.14,x+2.75,(F0-.4)/2,1.76)}
  for(const x of[105.7,127.7,147.6]){mesh(g,'#6d7479',.14,F0,.14,x,F0/2,1.92);for(let y=.6;y<F0;y+=1.3)mesh(g,'#3f4448',.22,.07,.2,x,y,1.92)}
  mesh(g,C,48,.2,.3,124,.1,1.8);
  // neighbour: windows, cornice, tiled ledge and the stair room on the terrace
  for(let x=150.2;x<161;x+=3)win(x,TY-1.9,1.45,'#a9512f');mesh(g,C,13.2,.2,.25,155.2,TY-.25,1.4);tiles(148.9,161.6,TY-3.35,1.55);
  mesh(g,'#e9d3ab',2.4,2.5,1.1,160.4,TY+1.25,-1.4);mesh(g,R,2.7,.2,1.4,160.4,TY+2.6,-1.4);mesh(g,'#6b4326',.9,1.75,.08,160.2,TY+.88,-.82);mesh(g,'#f2c230',.08,.08,.06,160.5,TY+.9,-.76)}

function finish_houses(g){const HOUSE=148,M=(c,w,h,d,x,y,z)=>mesh(g,c,w,h,d,x,y,z),TOP=F0+4.6,len=HOUSE-100,mid=100+len/2,T=F0+1.2;
  M('#f3e6cc',len+.6,.22,.3,mid,TOP+.02,1.9);
  for(let x=100;x<HOUSE+.2;x+=.55){const t=M(hash(x)>.5?'#b5523a':'#c66445',.5,.12,1.1,x,TOP+.42,1.45);t.rotation.x=.38;M('#8f3d2b',.08,.16,1.1,x+.27,TOP+.45,1.45).rotation.x=.38}
  M('#8f3d2b',len+.6,.2,.3,mid,TOP+.68,.95);
  for(const x of[105,128,143]){M('#c9775a',.8,1.1,.7,x,TOP+1,-1);M('#f3e6cc',1,.14,.9,x,TOP+1.6,-1);M('#8a9098',.05,1,.05,x+1.2,TOP+1,-1);M('#8a9098',.7,.05,.05,x+1.2,TOP+1.45,-1)}
  for(const x of[100.1,HOUSE]){M('#8a9098',.14,TOP,.14,x,TOP/2,1.95);for(let y=.6;y<TOP;y+=1.6)M('#5a5f66',.24,.07,.18,x,y,1.95)}
  M('#f3e6cc',len+.6,.14,.2,mid,F0-.34,1.9);
  for(let x=103;x<HOUSE-1;x+=5.5){M('#8a4b30',1.8,.22,.34,x,2.95+.62,1.9);for(let i=0;i<7;i++)M(i%2?'#d9483b':'#4f8a38',.2,.2,.2,x-.66+i*.22,3.75,1.92)}
  M('#e6cfa8',.12,DY-F0-.2,2.5,DB+.66,(DY+F0)/2-.1,-.2);M('#e6cfa8',.12,1.3,2.5,DB+.66,DY+2.3,-.2);for(const y of[DY-.16,DY+1.62])M('#f3e6cc',.2,.14,2.6,DB+.66,y,-.2);
  // the neighbour's house
  M('#f3e6cc',13.2,.24,.3,155.2,T-.25,1.45);M('#8a4b30',13.2,.3,.2,155.2,.15,1.4);
  for(let x=150.2;x<161;x+=3){for(const d of[-1,1])M('#3f6b4f',.4,1.5,.08,x+d*.88,T-1.9,1.42);M('#f3e6cc',1.6,.12,.3,x,T-2.72,1.45);M('#d9483b',1.7,.12,.55,x,T-1.02,1.55).rotation.x=.35}
  M('#8a9098',.14,T,.14,161.4,T/2,1.42);
  M('#e3c9a0',1.9,2.1,.8,160.4,T+1.05,-1.55);M('#b8664a',2.2,.18,1.1,160.4,T+2.18,-1.55);M('#6b4326',.8,1.5,.08,160.3,T+.75,-1.11);M('#d0a23c',.07,.07,.06,160.55,T+.75,-1.05)}

const hBuild=build;build=function(n){hBuild(n);V=null;climb=caught=done=pulled=0;kept=mine2=false;if(n!==2)return;
  V={};const duct={a:DA,b:OUT,top:DY,off:0,d:0,dy:0,t:'k',solid:false,m:new THREE.Group()};plats.push(duct);
  hall();furnish(V.g);finish_houses(V.g);houses(V.g);V.duct=duct};
const L=LEVELS[2];L.checks.push({x:129.6,y:DY});

const hStep=step;step=function(dt,t){
  if(level!==2||!V)return hStep(dt,t);
  const now=me+':'+deaths;if(now!==life){life=now;climb=caught=0}
  V.duct.solid=P.y>DY-.1||F.y>DY-.1;   // the only way in is up the flue
  const x0=P.x,m0=me,crawl=inDuct(P),atHearth=Math.abs(P.x-HX)<.8&&P.y<F0+.2;
  if(crawl)P.buf=0;
  if(playing)squeeze();
  if(atHearth&&P.buf>0&&!climb){P.buf=0;if(!hearthLit()){climb=.001;sfx('box')}}
  if(climb)P.buf=0;
  hStep(dt,t);if(!playing||freeze>0||me!==m0)return;
  if(climb){climb+=dt;const k=Math.min(1,climb/1.8);P.x=HX;P.vx=P.vy=0;P.y=F0+(DY-F0)*k;if(k===1){climb=0;V.duct.solid=true;P.on=V.duct}return}
  if(crawl){P.x=Math.max(DA+.3,x0+Math.max(-1.6*dt,Math.min(1.6*dt,P.x-x0)));P.vx=Math.max(-1.6,Math.min(1.6,P.vx))}
  if(P.y<DY-.2&&(x0-DB)*(P.x-DB)<=0&&x0<DB){P.x=DB-.4;P.vx=0}
  if(inDuct(P)&&(OPEN.some(([a,b],i)=>P.x>a+.15&&P.x<b-.15&&look(i)===2)||FIRE.some((x,i)=>blazing(i)&&Math.abs(P.x-x)<.55)))return die();
  // walking the floor in front of the family: they see you
  if(P.x>SEEN&&P.x<DB&&P.y<DY-.6){caught+=dt;if(caught>.9){caught=0;return die()}}else caught=0;
  // both children standing on the terrace finishes the map
  const there=p=>Math.abs(p.x-L.door)<3.5&&Math.abs(p.y-(L.doorY??TY))<.3;
  if((solo||!me)&&P.on&&there(P)&&there(F)){done+=dt;if(done>2){playing=false;finish(level+1)}}else done=0};

const hMove=moveWorld;moveWorld=function(dt,t){hMove(dt,t);if(level!==2||!V)return;
  const now=performance.now(),T=now/1000;
  if(now-tvAt>120){tvAt=now;const x=tvImg.getContext('2d'),news=(T/7|0)%2;x.fillStyle=news?'#1d3f7a':'#7fc4f0';x.fillRect(0,0,128,80);
    if(news){x.fillStyle='#e8b491';x.beginPath();x.arc(64,30+Math.sin(T*5),12,0,7);x.fill();x.fillStyle='#222';x.fillRect(46,42,36,26);x.fillStyle='#c4121f';x.fillRect(0,66,128,14)}
    else{x.fillStyle='#3f9a4a';x.fillRect(0,52,128,28);x.fillStyle='#fff';x.beginPath();x.arc(20+T*25%100,56-Math.abs(Math.sin(T*4))*30,5,0,7);x.fill()}tvTex.needsUpdate=true}
  const spy=[P,F].find(p=>p.x>SEEN&&p.x<DB&&p.y<DY-.6),e=Math.min(1,dt*8);
  V.fam.forEach(p=>{const s=look(p.i),h=p.r.head;let nod=0,turn=0;
    if(p.act==='tv'){arms(p,-.3,-1);turn=Math.sin(T*.4+p.x)*.15}
    if(p.act==='knit'){nod=.4;p.r.arms.forEach((a,n)=>{a.sh.rotation.x=-.55;a.el.rotation.x=-1.25+Math.sin(T*9+n*3)*.14})}
    if(p.act==='read'){nod=.2;arms(p,-.8,-.9)}
    if(p.act==='play'){nod=.35;p.r.arms.forEach((a,n)=>{a.sh.rotation.x=-.8+Math.sin(T*3+n*2)*.3;a.el.rotation.x=-.5})}
    if(s){nod=s===2?-.8:-.35;turn=-p.face*(s===2?.75:.4)}
    if(spy){nod=0;turn=Math.max(-1.4,Math.min(1.4,Math.atan2(spy.x-p.x,1)-p.face))}
    h.rotation.x+=(nod-h.rotation.x)*e;h.rotation.y+=(turn-h.rotation.y)*e;p.r.top.rotation.x+=((s===2&&!spy?-.22:0)-p.r.top.rotation.x)*e});
  V.rock.rotation.x=Math.sin(T*1.8)*.07;V.paper.position.y=F0+(look(2)?1.05:1.28);V.yarn.rotation.z=Math.sin(T*9)*.05;
  V.blocks[3].position.y=F0+.34+Math.max(0,Math.sin(T*2))*.25;V.dog.anim(0,0,T);
  V.pend.rotation.z=Math.sin(T*3.1)*.3;V.lever.rotation.z+=((leverDown()?-.75:.5)-V.lever.rotation.z)*e;V.cord.rotation.z=V.lever.rotation.z;
  V.pedals.forEach((m,i)=>m.position.y=DY+(on(PEDALS[i],DY)?.02:.08));
  V.alarm.visible=!!spy;if(spy)V.alarm.position.set(spy.x,F0+1.9,.8);
  const lit=hearthLit();V.hearth.visible=lit;if(now-fireT>50){fireT=now;stoke()}burn(V.hearth,T,1.05);V.light.intensity=lit?1+Math.sin(T*11)*.2+Math.sin(T*23)*.1:0;
  V.wisp.forEach((w,i)=>{const k=(T*.45+i/5)%1;w.position.set(HX+Math.sin(T+i*2)*.15,F0+.3+k*1.3,-1.6);w.scale.setScalar(.2+k*.4);w.material.opacity=lit?0:.35*(1-k)});
  V.fire.forEach((f,i)=>{f.visible=blazing(i);burn(f,T+i,.95)})};

// climbing inside the flue, and hands and knees in the chimney
const hDraw=gl.render;gl.render=(sc,cam)=>{if(sc===scene&&level===2&&V)kids.forEach((k,i)=>{const p=i===me?P:F,[l,r,a,b]=k.limbs;
  if(Math.abs(p.x-HX)<.7&&p.y>F0+.12&&p.y<DY-.1){const q=p.y*9;k.rotation.y=Math.PI;k.position.z=-1.45;k.body.rotation.set(0,0,0);k.body.position.set(0,0,0);
    [[a,1],[b,-1]].forEach(([g,d])=>{g.rotation.set(-2.6+d*Math.sin(q)*.4,0,0);g.joint.rotation.x=-.4});[[l,-1],[r,1]].forEach(([g,d])=>{const u=Math.max(0,d*Math.sin(q));g.rotation.set(-u,0,0);g.joint.rotation.x=u*1.5});return}
  if(i===me&&performance.now()<reachT){a.rotation.set(-2,0,0);b.rotation.set(-2,0,0)}
  if(!inDuct(p)){if(k.userData.crawl){k.head.rotation.x=k.head.rotation.y=0;k.userData.crawl=false;[l,r].forEach((g,n)=>g.position.set(n?.12:-.12,.74,0))}k.userData.low=0;return}
  const u=k.userData.low=Math.min(1,(k.userData.low||0)+.07),q=p.x*6.5,w=Math.sin(q),up=v=>Math.max(0,v),breath=Math.sin(performance.now()/500)*.012;
  k.body.rotation.set(1.38*u,w*.09*u,w*.08*u);k.body.position.set(w*.035*u,(.27+Math.abs(Math.cos(q))*.02+breath)*u,-.72*u);
  [[a,1],[b,-1]].forEach(([g,d])=>{const lift=up(d*Math.cos(q));g.rotation.set((-1.35+d*w*.5-lift*.25)*u,0,d*.12*u);g.joint.rotation.x=(-.12-lift)*u});
  [[l,-1],[r,1]].forEach(([g,d])=>{const lift=up(d*Math.cos(q));g.position.set(d*.12,.74*Math.cos(1.38*u)+.27*u,.74*Math.sin(1.38*u)-.72*u);
    g.rotation.set((d*w*.3-lift*.2)*u,0,0);g.joint.rotation.x=(1.6+lift*.45)*u;if(g.foot)g.foot.rotation.x=u});
  k.head.rotation.x=(-1.12+Math.abs(w)*.1)*u;k.head.rotation.y=-w*.1*u;k.userData.crawl=true});
  hDraw(sc,cam)};
})();

art[2]='data:image/jpeg;base64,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';
cards();
})();
