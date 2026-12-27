// Map 3: city street (environment only, tasks come next). Every wrapper passes other maps through.
(()=>{
const L=course('Namma Nagara','city',k=>k.ground(128,0));
L.checks=[{x:-3,y:0},{x:19,y:0},{x:71,y:0}];LEVELS[2]=L;
THEMES.city=Object.assign({},THEMES.day,{top:'#4f95d8',low:'#ffe2bd',fog:'#dfe1e2',sun:'#ffe6bd',power:.9,hemi:.66,under:'#6a6258',leaf:['#3f7f2e','#5b9a38','#7cb246']});
const mine=()=>LEVELS[level].theme==='city',ROADS=[26,78],PARK=[44,66],EXIT=L.door;
const onRoad=(x,m=0)=>ROADS.some(r=>Math.abs(x-r)<4+m),inPark=x=>x>PARK[0]&&x<PARK[1];
let cars=[],people=[],lamps=[],drones=[],train=null,flyers=[],bots=[],holos=[],steam=[],walk=[];

const B=(c,w,h,d,x,y,z,tex,glow,o={})=>put(geo('unit',()=>box(1,1,1)),mat(c,tex,glow),x,y,z,Object.assign({sx:w,sy:h,sz:d},o));
const C=(c,r,h,x,y,z,glow)=>put(geo('cyl',()=>tube(1,1,1)),mat(c,null,glow),x,y,z,{sx:r,sy:h,sz:r});
const M=(g,c,x,y,z,p=world)=>mesh(g,c,x,y,z,p);
function sign(text,w,x,y,z,bg,fg='#fff'){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,256,64);g.fillStyle=fg;g.font='bold 36px sans-serif';g.textAlign='center';g.fillText(text,128,45,240);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(x,y,z);world.add(m)}

// ---------- shops and homes: real doors, framed windows, sills, awnings, balconies ----------
const ITALY=['#d9a05b','#c96f4a','#efe0bd','#9aae8c','#d98f78','#8ea6b8','#e8c48a','#b9603f','#e6b7b2','#7f9f9a','#f2d27a','#b7a6c4','#f4efe6'];
const FIRMS=['NIMBUS SOFT','KAVERI BANK','LUMEN MEDIA','ROSSI & CO','ORBIT LABS'];
const WALL=['#c9775a','#e3c9a0','#8fa9b8','#d9d2c4','#a8605a','#9db08a','#d8a05a'];
const SHOPS=['CAFE','BOOKS','BAKERY','PHARMACY','FLOWERS','NOODLES','GELATO','MARKET','BANK','CYCLES'];
function building(x,w,i){const z=-9,f=z+1.52,udupi=10>=x-w/2-.06&&10<x+w/2+.06,floors=udupi?2:[2,4,3,5,2,3][i%6],h=2.7+(floors-1)*1.4,wall=ITALY[(i*5)%13],style=i%3,trim='#f3e6cc',green=['#3f6b4f','#3d5f7a','#7a4a32'][style];
  B(ITALY[(i*3+4)%13],w,2.55,3,x,1.27,z);B(wall,w,h-2.55,3,x,(h+2.55)/2,z);B(trim,w+.1,.16,3.1,x,2.55,z);
  if(i%4===1){C(wall,.7,h-2.55,x-w/2+.55,(h+2.55)/2,f-.4);const cap=M(new THREE.ConeGeometry(.9,.9,20),'#a9512f',x-w/2+.55,h+.65,f-.4)}
  if(i%4===2){const g=new THREE.Shape();g.moveTo(-w*.35,0);g.lineTo(0,1.2);g.lineTo(w*.35,0);M(new THREE.ExtrudeGeometry(g,{depth:.25,bevelEnabled:false}),wall,x,h+.15,f-.3);M(new THREE.CircleGeometry(.28,20),'#f3e6cc',x,h+.6,f-.04)}
  if(style===0){B('#a9512f',w+.25,.22,3.5,x,h+.11,z);for(let a=-w/2+.15;a<w/2;a+=.3)B('#c0643c',.16,.14,.5,x+a,h+.15,f+.28)}
  else if(style===1){B(trim,w+.2,.4,3.2,x,h+.2,z);for(let a=-w/2+.6;a<w/2-.4;a+=1.1){C('#8a4b30',.2,.3,x+a,h+.55,z+.9);C('#4f8a38',.3,.35,x+a,h+.85,z+.9)}}
  else{B(trim,w+.15,.15,3.2,x,h,z);B(wall,w*.5,.8,2,x,h+.4,z);B('#a9512f',w*.55,.18,2.4,x,h+.9,z)}
  const n=w>5.5?2:1,gap=w/n;
  for(let r=1;r<floors;r++)for(let k=0;k<n;k++){const a=x-w/2+gap*(k+.5),y=3.3+(r-1)*1.4,bal=(r+k+i)%3!==0;
    const t=(i+r)%4,ww=t===1?.8:t===3?1.55:1.14,wh=t===1?1.05:.86;
    B(trim,ww+.16,wh+.14,.06,a,y,f);B('#5d7f99',ww,wh,.08,a,y,f,null,'#101c26');B(trim,.05,wh,.1,a,y,f);
    if(t===1){const c=M(new THREE.CircleGeometry(ww/2+.08,20,0,Math.PI),trim,a,y+wh/2+.07,f+.05)}
    if(t===3)B(trim,.05,wh,.1,a-.4,y,f);
    if(t===2){B(wall,ww+.3,.2,.4,a,y+.6,f+.2);for(const d of[-.66,.66])B(wall,.14,1.1,.4,a+d,y,f+.2)}
    if(bal){const bw=Math.min(gap-.15,i%2?2.3:1.8);B(trim,bw,.1,.6,a,y-.55,f+.3);B(i%3?'#33363b':trim,bw,.06,.05,a,y-.1,f+.58);for(let q=-bw/2+.05;q<=bw/2;q+=.22)B(i%3?'#33363b':trim,.035,.44,.035,a+q,y-.3,f+.58);if(i%2)flower(a-bw/3,y-.45,f+.45,'#d94f4f')}
    else for(const d of[-1,1])B(green,.3,wh+.08,.08,a+d*(ww/2+.2),y,f+.03)}
  for(const d of[-w/4,w/4]){B(trim,1.3,1.4,.06,x+d,.7,f);B('#3d4f5c',1.14,1.34,.08,x+d,.7,f+.01);B('#6b3f28',.05,1.34,.04,x+d,.7,f+.06)}
  for(let k=0,a=-w/2+.2;a<w/2-.3;a+=.36,k++)B(k%2?'#f6ead2':['#a8432f','#3f6b4f','#3d5f7a','#b9843a'][i%4],.36,.05,.8,x+a+.18,1.82,f+.42,null,null,{rx:.38});
  sign(udupi?'UDUPI CAFE':SHOPS[i%SHOPS.length],Math.min(w-.8,udupi?3.4:2.4),x,2.27,f+.06,trim,udupi?'#1f6b47':'#6b3424');
  if(!udupi&&floors>3)sign(FIRMS[i%5],Math.min(w-.6,3.6),x,h-.35,f+.08,['#1d3557','#7a2e2a','#1f5c4a'][style],'#fdf6e3')}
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
  // one solid ground: pavement, curbs and roads, reaching past the camera so nothing floats
  let from=-40;for(const r of[...ROADS,end+44]){const to=Math.min(r-4,end+40);B('#8d8478',to-from,3,72,(from+to)/2,-1.52,0);floor(pavers,to-from,72,(from+to)/2,0,0,3.2);detail(from,to);
    for(const z of[-5.6,3.4])B('#d8d4ca',to-from,.04,.18,(from+to)/2,.015,z);from=r+4}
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
  for(const x of[PARK[0]+3,mid-4,mid+4,PARK[1]-3])bench(x);for(let x=PARK[0]+1;x<PARK[1];x+=2.7)stoneAt(x,.08,-5.2,.12,x|0);
  for(let x=-3,i=0;x<end;x+=7,i++){if(onRoad(x,1.5)||Math.abs(x-EXIT)<4)continue;if(!nearFood(x,0))lamp(x);for(const d of[0,3.5]){C('#4a505a',.09,.5,x+d,.25,4.4);C('#f2c230',.1,.08,x+d,.5,4.4)};if(i%2)bin(x+1.2);else planter(x+2.4);if(i%3===1)hydrant(x+3.5);if(!inPark(x)&&i%4===2&&Math.abs(x+3-37)>5.5&&Math.abs(x+3-10)>5.5)broadleaf(x+3,0,-6,.55,T,world)}
  FOOD.forEach(foodShop);for(let x=-14,i=0;x<end+14;x+=5.1,i++)if(!onRoad(x,2.6))stall(x,i);busStop(17);busStop(87);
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
  for(let x=-10,i=0;x<end+10;x+=4.5,i++){if(!onRoad(x,1.5)&&!inPark(x)&&Math.abs(x-10)>5.5&&Math.abs(x-37)>5.5&&Math.abs(x-EXIT)>4)broadleaf(x,0,-5.9,.4+hash(i)*.2,T,world);if(!onRoad(x+2,.8))broadleaf(x+2,0,8.8,.22+hash(i+3)*.06,T,world)}
  C('#e8c48a',1.2,12,40,6,-33);C('#f3e6cc',1.45,.4,40,12,-33);C('#a9512f',.9,1.8,40,13.1,-33);
  landmarks()};

const oldPut=put;put=function(g,m,x,y,z,o){if(mine()&&z>-2&&z<=-1&&y>.2&&Math.abs(x-EXIT)<2.2&&!o?.sx)return;oldPut(g,m,x,y,z,o)};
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
function arrive(c){const others=c.all.filter(v=>v!==c.now);if(c.now)c.now.m.visible=false;c.now=others[Math.random()*others.length|0];c.now.m.rotation.y=c.dir>0?0:Math.PI;c.top=7+Math.random()*2}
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
function landmarks(){udupiHotel(10);studio(37);sign('NAMMA NAGARA',7,55,4.6,-9,'#f3e6cc','#6b3424');for(const d of[-3.6,3.6])B('#dfe6ea',.18,4.6,.18,55+d,2.3,-9.1);
  // warrior statue and rocket monument in the park
  C('#8d877c',.8,.9,50,.45,-7);sign('STATUE OF PROGRESS',1.5,50,.5,-6.15,'#3a352c','#ffd98a');const br='#a8773a';for(const d of[-.18,.18])C(br,.11,.8,50+d,1.3,-7);B(br,.62,.8,.34,50,2.05,-7);C(br,.2,.34,50,2.65,-7);B(br,.12,1.1,.12,50.5,2.4,-7,null,null,{rz:-.5});C('#d8c48a',.04,1.9,50.8,2.6,-7);
  C('#8d877c',.7,.5,61,.25,-7);C('#eef0f2',.28,2.8,61,1.9,-7);C('#d9771a',.29,.3,61,2.4,-7);C('#d9483b',.15,.5,61,3.5,-7);for(const d of[-.36,.36])C('#d8d4ca',.13,1.6,61+d,1.3,-7)}

TwinTrekExtras.define('police',{size:1.45,speed:.9,skin:'#b9825e',hair:'#14100c',style:'short',shirt:'#b8a072',pants:'#8a7650',shoe:'#181410'});
let cops=[],dogs=[];const oldBuild=build;build=function(n){TwinTrekExtras.clear();leaves.forEach(l=>l.visible=true);cars=[];people=[];lamps=[];drones=[];train=null;oldBuild(n);disc.visible=true;if(!mine())return;
  river.visible=river.bed.visible=false;clouds.forEach(c=>c.visible=false);
  dome=new THREE.Mesh(new THREE.SphereGeometry(190,48,32),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false,depthWrite:false,depthTest:false}));dome.renderOrder=-10;world.add(dome);disc.material.color.set('#fff2c8');
  const COL=['#d9483b','#f2c230','#2f6fd0','#eef0f2','#1f9a7b','#8e44ad'];
  ROADS.forEach((r,j)=>[-1,1].forEach((dir,d)=>{const all=garage(j*2+d);all.forEach(v=>v.m.visible=false);
    [0,1].forEach(k=>{const c={r,dir,all,v:0,u:STOP-first(dir)-3-Math.random()*12,wait:k?3+Math.random()*6:0};
      // the second slot gets its own garage so two vehicles never share a model
      if(k){c.all=garage(j*2+d+1);c.all.forEach(v=>v.m.visible=false);c.u=0}arrive(c);cars.push(c)})}));
  walk=[];for(const r of ROADS)for(const d of[-4.5,4.5]){const lamp=M(box(.5,.22,.1),'#ff3b30',r+d,2.3,-4.85);walk.push({r,lamp})}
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
  dogs=[];const SEG=[[-8,20],[32,72],[84,L.end+3]],add=(name,n,z)=>{const [lo,hi]=SEG[n%3],c=TwinTrekExtras.spawn(name,world,{x:lo+2+hash(n*7+name.length)*(hi-lo-4),z,range:1e9,speed:.7+hash(n)*.5});c.lo=lo;c.hi=hi;c.dir=n%2?1:-1;people.push({c});return c};
  ['woman','man','couple','boy','grandma','girl'].slice(0,LOW?3:6).forEach((name,n)=>add(name,n,[-2.6,-5,2.9][n%3]));
  for(let n=0;n<(LOW?2:4);n++){const owner=add(['man','woman'][n%2],n+1,n%2?-3:2.7),dog=TwinTrekExtras.spawn('dog',world,{z:owner.root.position.z+.45,range:1e9,speed:owner.speed});dogs.push({owner,dog,lead:M(box(1,.015,.015),'#3a2a20',0,.62,0)})}
  // patrol: two police cars parked with officers
  cops=[34,70].map(x=>{const m=car('#f4f6f8','BENZ');m.rotation.y=1.5708;m.position.set(x,0,-3);const t=plate('POLICE',1.4,'#12306b','#fff');t.position.set(.91,.72,0);t.rotation.y=1.5708;m.add(t);
    return['#ff2030','#2060ff'].map((c,i)=>{const l=M(box(.34,.14,.3),c,0,1.45,i?.22:-.22,m);return{l,c}})});
  for(let i=0;i<0;i++){const g=new THREE.Group();world.add(g);M(box(.6,.2,.4),'#eef0f2',0,0,0,g);for(const x of[-.45,.45])M(tube(.25,.25,.03),'#3a3e46',x,.14,0,g);M(ball(.07),'#39d8ff',0,-.15,0,g).material.emissive.set('#1080a0');drones.push(g)}
  train=new THREE.Group();world.add(train);const white=paint('#f4f7fa',{shininess:180}),glass=paint('#10263c',{shininess:220,emissive:'#0a2238'}),neon=paint('#39e8ff',{emissive:'#20b8e0'});
  };

// ---------- the living street ----------
const phase=r=>(shared()/1000+(r===ROADS[0]?0:7))%14;   // 0-6 cars go, 6-8 amber, 8-14 walk
// each vehicle keeps its own position and only moves forward; it loops from the far end, out of view
const LANE=128,STOP=-7.5,SPEED=8,first=dir=>dir>0?-90:-38;
function drive(c,dt){const p=phase(c.r);let room=Infinity;
  if(c.wait>0){c.wait-=dt;if(c.wait>0||cars.some(o=>o!==c&&o.r===c.r&&o.dir===c.dir&&o.wait<=0&&o.u<9))return false;c.u=0;c.v=c.top}
  const run=first(c.dir)+c.u;
  for(const o of cars)if(o!==c&&o.r===c.r&&o.dir===c.dir&&o.wait<=0&&o.u>c.u)room=Math.min(room,o.u-c.u-c.now.hl-o.now.hl-1.6);
  const line=STOP-run;if(line>=-.01&&(p>=6||(p>5.2&&c.v<4)||people.some(a=>Math.abs(a.c.root.position.x-c.r)<6)))room=Math.min(room,line);
  c.v=Math.min(c.top,c.v+6*dt);const step=Math.max(0,Math.min(c.v*dt,room));if(!step)c.v=0;c.u+=step;
  if(c.u>=LANE){c.u=0;c.wait=1+Math.random()*7;arrive(c)}return step>.001}
const oldMove=moveWorld;moveWorld=function(dt,t){oldMove(dt,t);if(!mine()||!train)return;
  const now=performance.now();let hit=false;
  for(const c of cars){const moving=drive(c,Math.min(dt,.05)),x=c.r-c.dir*2,z=c.dir*(first(c.dir)+c.u),m=c.now.m;m.position.set(x,0,z);m.visible=c.wait<=0;
    if(m.visible&&moving&&playing&&freeze<=0&&(solo?[P,F]:[P]).some(q=>Math.abs(q.x-x)<1.05&&q.y<1.45&&Math.abs(z)<c.now.hl))hit=true}
  if(hit){toast('💥 A car hit you! Cross when the light says walk.');die()}
  for(const{c}of people){const x=c.root.position.x;if(x>(c.hi??L.end+4))c.dir=-1;if(x<(c.lo??-8))c.dir=1}
  for(const{owner,dog}of dogs)dog.dir=owner.dir;TwinTrekExtras.update(dt);
  for(const{owner,dog,lead}of dogs){const x=owner.root.position.x;dog.root.position.x=x+owner.dir*1.1;lead.position.set(x+owner.dir*.66,.66,owner.root.position.z+.25);lead.scale.x=1.38;lead.rotation.z=-owner.dir*.33}};
const render=gl.render.bind(gl);gl.render=(s,c)=>{
  if(s===scene&&mine()&&train){const t=shared()/1000%100000;flies.forEach(f=>f.visible=false);clouds.forEach(x=>x.visible=false);disc.visible=false;dome.position.copy(c.position);leaves.forEach(l=>l.visible=false);
    for(const w of walk){const c=phase(w.r)>=8?'#2ee06a':'#ff3b30';w.lamp.material.color.set(c);w.lamp.material.emissive.set(c)}
    flyers.forEach((m,i)=>m.position.set((i%2?-1:1)*((t*(5+i)+i*47)%170-85)+60,10.5+i*1.1+Math.sin(t+i)*.2,-14-i*2));
    bots.forEach(b=>{const u=t*.5+b.i*2;b.g.position.set(b.x+Math.sin(u)*3,0,-3.2);b.g.rotation.y=Math.cos(u)>0?1.57:-1.57;b.limbs.forEach((l,j)=>l.rotation.x=Math.sin(t*5)*(j===0||j===3?.5:-.5)*Math.abs(Math.cos(u)))});
    holos.forEach((h,i)=>h.rotation.y=t*.6+i);steam.forEach(({p,i})=>{const k=(t*.6+i*.17)%1;p.position.y=1.45+k*1.1;p.scale.setScalar(.5+k)});
    for(const l of lamps){const p=phase(l.r),on=p<7?2:p<8?1:0;l.at.forEach((x,i)=>x.m.material.emissive.set(i===on?x.c:'#000000'))}
    drones.forEach((d,i)=>d.position.set((t*(2+i%2)+i*37)%150-10,4.6+i%3*.7+Math.sin(t*2+i)*.15,-7-i%2*3));cops.forEach(c=>c.forEach(({l,c},i)=>l.material.emissive.set((t*4|0)%2===i?c:'#000000')));train.position.x=(t*14)%320-120}
  render(s,c)};

art[2]='/static/images/map3.jpg';
cards();
})();
