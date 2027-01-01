(() => {
const canvasTex = (size, draw) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 1;
  return texture;
};
const box = (w,h,d) => new THREE.BoxGeometry(w,h,d);
const ball = r => new THREE.SphereGeometry(r,14,10);
const tube = (a,b,h) => new THREE.CylinderGeometry(a,b,h,14);
function mesh(g,c,x,y,z,parent) {
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({color:c}));
  m.position.set(x,y,z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

let STRAND;   // painted hair strands: [down the head, along a lock]
const strand=()=>STRAND=STRAND||[0,1].map(h=>canvasTex(256,g=>{g.fillStyle='#cccccc';g.fillRect(0,0,256,256);for(let i=0;i<420;i++){const a=(i*61)%256;g.strokeStyle=['#ffffff','#808080','#eeeeee','#a6a6a6'][i%4];g.lineWidth=1+i%3;g.beginPath();
  if(h){g.moveTo(0,a);g.bezierCurveTo(85,a+5,170,a-5,256,a)}else{g.moveTo(a,0);g.bezierCurveTo(a+5,85,a-5,170,a,256)}g.stroke()}}));
// Speed: meshes that move together are merged into one, so the phone draws far fewer pieces.
// Only the direct mesh children of each group are merged; anything in `keep` stays separate.
function weld(root,keep=[]){
  const groups=[];root.traverse(o=>{if(!keep.includes(o))groups.push(o)});
  for(const g of groups){const sets={};
    for(const m of g.children){const a=m.material;
      if(!m.isMesh||m.isInstancedMesh||m.children.length||!m.visible||keep.includes(m)||Array.isArray(a)||a.isShaderMaterial||a.transparent)continue;
      const id=[a.type,a.emissive&&a.emissive.getHex(),a.map&&a.map.uuid,a.shininess,a.specular&&a.specular.getHex(),a.side,m.castShadow,m.receiveShadow,m.userData.part].join();
      (sets[id]||(sets[id]=[])).push(m)}
    for(const list of Object.values(sets)){if(list.length<2)continue;
      const pos=[],nor=[],uv=[],col=[],ix=[];
      for(const m of list){m.updateMatrix();const q=m.geometry.clone().applyMatrix4(m.matrix),p=q.attributes.position,n=q.attributes.normal,t=q.attributes.uv,base=pos.length/3,c=m.material.color;
        for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));uv.push(t?t.getX(i):0,t?t.getY(i):0);col.push(c.r,c.g,c.b)}
        if(q.index)for(let i=0;i<q.index.count;i++)ix.push(base+q.index.getX(i));else for(let i=0;i<p.count;i++)ix.push(base+i);
        q.dispose()}
      const geo=new THREE.BufferGeometry();
      for(const [name,data,size] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['color',col,3]])geo.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
      geo.setIndex(ix);
      const first=list[0],mat=first.material.clone();mat.color.set('#fff');mat.vertexColors=true;
      const one=new THREE.Mesh(geo,mat);one.castShadow=first.castShadow;one.receiveShadow=first.receiveShadow;one.userData.part=first.userData.part;
      list.forEach(m=>g.remove(m));g.add(one)}}
  return root}
// jungle skin fabrics: a shop value like 'skin:leopard' or 'dress:tiger' paints this print on the cloth
const SKINS={leopard:'#d8a24a',tiger:'#e07b1f',zebra:'#eeeae0',giraffe:'#d9a860',snake:'#6f7a3a',jungle:'#3f6b34'},PRINT={};
function print(name){return PRINT[name]||(PRINT[name]=canvasTex(256,g=>{let n=7;const r=()=>(n=n*16807%2147483647)/2147483647;
  g.fillStyle=SKINS[name];g.fillRect(0,0,256,256);
  const blob=(x,y,a,b,c)=>{g.fillStyle=c;for(const dx of[-256,0,256])for(const dy of[-256,0,256]){g.beginPath();g.ellipse(x+dx,y+dy,a,b,x,0,7);g.fill()}};
  const grid=(s,f)=>{for(let y=0;y<256;y+=s)for(let x=0;x<256;x+=s)f(x+(y/s%2)*s/2+r()*s*.2,y+r()*s*.2)};
  if(name==='leopard')grid(32,(x,y)=>{blob(x,y,7,6,'#a8661f');for(let i=0;i<5;i++){const t=i*1.25+r();blob(x+Math.cos(t)*10,y+Math.sin(t)*9,5,3,'#231408')}});
  if(name==='tiger'||name==='zebra')for(let i=0;i<8;i++){g.fillStyle='#17100a';for(const d of[-256,0,256]){g.beginPath();const y=i*32+d;g.moveTo(0,y);for(let x=0;x<=256;x+=32)g.lineTo(x,y+Math.sin(x*Math.PI/128+i)*12);for(let x=256;x>=0;x-=32)g.lineTo(x,y+Math.sin(x*Math.PI/128+i)*12+(name==='zebra'?15:5+Math.abs(Math.sin(x*Math.PI/64+i))*9));g.fill()}}
  if(name==='giraffe')grid(32,(x,y)=>blob(x,y,14,13,r()<.5?'#6b3b18':'#7d4a20'));
  if(name==='snake')grid(16,(x,y)=>{blob(x,y,9,7,'#2c3318');blob(x,y,7,5,Math.sin(x/40)+Math.sin(y/26)>.4?'#c9b46a':'#86914a')});
  if(name==='jungle'){for(let i=0;i<110;i++)blob(r()*256,r()*256,22+r()*12,6+r()*5,['#14351c','#2f7d32','#7cb342','#5d4023'][i%4])}}))}
// one smooth piece of an arm, leg or finger: round at both ends, so joints have no balls or gaps.
// It hangs from y=0 down to y=-len; `bulge` shapes a calf or forearm
const limb=(r0,r1,len,bulge=0,seg=16)=>{const q=[];for(let i=0;i<=5;i++){const t=1.5708*(i/5-1);q.push([Math.cos(t)*r1,-len+Math.sin(t)*r1])}
  for(let i=1;i<10;i++){const t=i/10;q.push([r1+(r0-r1)*t+bulge*Math.sin(Math.PI*Math.pow(t,1.6)),-len*(1-t)])}
  for(let i=0;i<=5;i++){const t=1.5708*i/5;q.push([Math.cos(t)*r0,Math.sin(t)*r0])}
  return new THREE.LatheGeometry(q.map(([x,y])=>new THREE.Vector2(Math.max(x,0),y)),seg)};
let DENIM;   // fine twill weave, tinted by the cloth colour
const denim=()=>DENIM||(DENIM=canvasTex(128,g=>{g.fillStyle='#e6e6e6';g.fillRect(0,0,128,128);let n=11;const r=()=>(n=n*16807%2147483647)/2147483647;
  for(let i=-128;i<128;i+=4){g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.4;g.beginPath();g.moveTo(i,0);g.lineTo(i+128,128);g.stroke()}
  for(let i=0;i<1100;i++){g.fillStyle=i%2?'rgba(90,90,90,.1)':'rgba(255,255,255,.4)';g.fillRect(r()*128,r()*128,1,3)}}));
const FACE={};   // painted skin: warm cheeks and nose, soft shade round the eyes and under the chin
const faceSkin=(skin,girl)=>FACE[girl]||(FACE[girl]=canvasTex(512,g=>{g.fillStyle=skin;g.fillRect(0,0,512,512);
  const soft=(x,y,a,b,c,o)=>{g.save();g.translate((x/.6+.5)*512,(.5-y/.6)*512);g.scale(a/.6*512,b/.6*512);const f=g.createRadialGradient(0,0,0,0,0,1),n=c.join(',');
    f.addColorStop(0,`rgba(${n},${o})`);f.addColorStop(.55,`rgba(${n},${o*.5})`);f.addColorStop(1,`rgba(${n},0)`);g.fillStyle=f;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()};
  const rose=[222,88,80],shade=[150,82,52],light=[255,222,188];
  for(const d of[-1,1]){soft(d*.145,-.062,.085,.062,rose,girl?.42:.3);soft(d*.106,.034,.082,.058,shade,.24);soft(d*.04,-.012,.022,.07,shade,.2);soft(d*.25,-.13,.07,.12,shade,.14)}
  soft(0,-.062,.032,.027,rose,.2);soft(0,-.006,.012,.055,light,.16);soft(0,-.055,.02,.018,light,.3);soft(0,.14,.12,.07,light,.28);soft(0,-.225,.05,.035,light,.22);
  soft(0,-.172,.05,.016,shade,.3);
  for(const d of[-1,1]){soft(d*.104,.058,.062,.018,shade,.3);soft(d*.042,-.062,.012,.024,shade,.2);soft(d*.024,-.012,.012,.055,shade,.13);soft(d*.012,-.082,.009,.007,shade,.35);soft(d*.068,-.135,.014,.014,shade,.18);soft(d*.104,-.012,.05,.014,shade,.14)}
  soft(0,-.09,.026,.009,shade,.2);
  {let n=5;const r=()=>(n=n*16807%2147483647)/2147483647;for(let i=0;i<5200;i++){g.fillStyle=i%2?'rgba(120,60,40,.055)':'rgba(255,225,200,.06)';g.fillRect(r()*512,r()*512,2,2)}
    for(let i=0;i<90;i++){g.fillStyle='rgba(150,80,50,.13)';g.beginPath();g.arc(256+(r()-.5)*190,276+(r()-.5)*56,1.1,0,7);g.fill()}}soft(0,-.29,.2,.05,shade,.2)}));
function createKid(girl,o={},scene,loose){
  const prints={},dress={};o={...o};
  for(const t of['shirt','pants','shoes']){const[kind,name]=String(o[t]||'').split(':');if(SKINS[name]){o[t]=SKINS[name];prints[new THREE.Color(SKINS[name]).getHexString()]=name;if(kind==='dress')dress.name=name}}
  const style=girl?TwinTrekFemaleCharacter:TwinTrekMaleCharacter;
  const k=new THREE.Group(),frame=new THREE.Group(),body=new THREE.Group(),skin=girl?'#dd9a72':'#d9966e',shirt=o.shirt||style.shirt,hair=style.hair,low=o.pants||(girl?skin:style.pants),shin=o.pants||(girl?skin:style.shin);frame.position.y=.07;frame.scale.set(.99,1,.93);frame.add(body);k.add(frame);
  let part='';const add=(g,c,x,y,z,p=body)=>{const m=mesh(g,c,x,y,z,p);m.userData.part=part;return m},joint=(p,x,y)=>{const g=new THREE.Group();g.position.set(x,y,0);p.add(g);return g};
  part='shirt';add(new THREE.LatheGeometry([[0,.82],[.17,.83],[.195,.9],[.19,1.05],[.232,1.23],[.19,1.32],[.09,1.36],[0,1.37]].map(q=>new THREE.Vector2(...q)),32),shirt,0,0,0).scale.z=.75;part=style.lowerPart;
  // rings of the seat, bottom to top: height, half width, half depth
  const SEAT=[[.741,0,0],[.745,.11,.06],[.754,.194,.108],[.77,.198,.114],[.81,.191,.121],[.84,.182,.128],[.87,.175,.131]];
  const seatZ=(x,y)=>{if(y<.76&&Math.abs(x)<.05)return y<.72?.066+(y-.7)*.65:Math.min(.107,.079+(y-.72)*.7);
    let j=1;while(j<SEAT.length-1&&SEAT[j][0]<y)j++;const[y0,a0,b0]=SEAT[j-1],[y1,a1,b1]=SEAT[j],f=Math.min(1,Math.max(0,(y-y0)/(y1-y0))),a=a0+(a1-a0)*f,b=b0+(b1-b0)*f;
    return a?b*Math.pow(Math.max(0,1-Math.pow(Math.min(1,Math.abs(x)/a),2.4)),1/2.4):0};
  const lathe=(pts,c,from,len,p=body)=>add(new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(...q)),48,from,len),c,0,0,0,p);
  const pleat=a=>Math.sin(a*14);
  if(girl&&!dress.name){const g=new THREE.LatheGeometry([[.425,.53],[.385,.6],[.315,.7],[.25,.8],[.205,.9],[.192,.95]].map(q=>new THREE.Vector2(...q)),112),v=g.attributes.position;
    for(let i=0;i<v.count;i++){const x=v.getX(i),z=v.getZ(i),k=1+.075*pleat(Math.atan2(x,z))*Math.max(0,(.92-v.getY(i))/.39);v.setX(i,x*k);v.setZ(i,z*k*.9)}
    g.computeVertexNormals();const m=add(g,shirt,0,0,0);m.material.side=THREE.DoubleSide}
  else if(girl)add(tube(style.lowerTop,style.lowerBottom,style.lowerHeight),shirt,0,style.lowerY,0);
  else{const N=56,v=[],uv=[],ix=[];
    for(let j=0;j<SEAT.length;j++){const[y,a,b]=SEAT[j];for(let i=0;i<=N;i++){const t=i/N*6.2832,c=Math.cos(t),n=Math.sin(t),e=2/2.4;
      v.push(a*Math.sign(n)*Math.pow(Math.abs(n),e),y,b*Math.sign(c)*Math.pow(Math.abs(c),e));uv.push(i/N*3,j/6)}}
    for(let j=0;j<SEAT.length-1;j++)for(let i=0;i<N;i++){const p=j*(N+1)+i,q=p+N+1;ix.push(p,p+1,q,p+1,q+1,q)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    add(g,o.pants||style.pants,0,0,0).userData.pant=true}
const ring=(r,t,c,x,y,z,p)=>{const m=add(new THREE.TorusGeometry(r,t,8,28),c,x,y,z,p);m.rotation.x=1.5708;return m};
  const logoTopBag=!o.shirt&&!dress.name;
  part='bag';const[bk,bcol]=String(o.bag||'').includes(':')?o.bag.split(':'):[];const bc=bcol||o.bag||style.bag,dark=new THREE.Color(bc).multiplyScalar(.62),metal='#d5dade';
  const soft=(w,h,d,r,c,x,y,z)=>{const p=new THREE.Shape(),a=w/2-r,b=h/2-r,q=Math.PI/2;[[a,b],[-a,b],[-a,-b],[a,-b]].forEach(([u,v],i)=>p.absarc(u,v,r,i*q,(i+1)*q));
    const g=new THREE.ExtrudeGeometry(p,{depth:d-.05,bevelThickness:.025,bevelSize:.022,bevelOffset:-.022,bevelSegments:4,curveSegments:10});g.center();return add(g,c,x,y,z)};
  if(!bk){soft(.38,.4,.17,.09,bc,0,1.08,-.245);soft(.39,.17,.19,.075,dark,0,1.215,-.25);soft(.28,.17,.08,.05,bc,0,.98,-.34);
  add(box(.22,.014,.008),metal,0,1.032,-.383);add(box(.018,.05,.008),'#ffd45a',.095,1.008,-.388);
  for(let i=-4;i<=4;i++)add(box(.015,.006,.006),'#fff',i*.026,.93,-.382);
  add(tube(.032,.032,.012),'#ffd45a',0,1.23,-.35).rotation.x=1.5708;add(new THREE.TorusGeometry(.055,.014,8,20,Math.PI),dark,0,1.31,-.26);
  add(tube(.033,.033,.2),'#39a9ff',.244,1.11,-.245);add(tube(.018,.018,.04),'#fff',.244,1.225,-.245);
  [-1,1].forEach(d=>{soft(.075,.17,.13,.03,dark,d*.208,.985,-.245);add(box(.032,.14,.012),'#2b2b2b',d*.095,1.15,-.35);add(box(.052,.034,.02),metal,d*.095,1.095,-.357)})}
  else if(bk==='leather'){soft(.4,.42,.17,.07,bc,0,1.08,-.245);soft(.42,.2,.03,.06,dark,0,1.19,-.345);soft(.3,.14,.06,.03,bc,0,.96,-.345);
    [-.1,.1].forEach(x=>{add(box(.035,.2,.012),'#4a2c17',x,1.12,-.368);add(box(.055,.045,.016),'#d9b25a',x,1.05,-.372)});add(new THREE.TorusGeometry(.06,.016,8,20,Math.PI),'#4a2c17',0,1.3,-.25)}
  else if(bk==='school'){soft(.4,.46,.18,.16,bc,0,1.09,-.25);soft(.3,.2,.07,.07,dark,0,.98,-.355);add(box(.24,.012,.008),metal,0,1.045,-.394);add(box(.3,.035,.008),'#f4f4f4',0,1.17,-.343);
    add(ball(.03),'#ffd45a',.12,1.02,-.4).scale.z=.4;add(new THREE.TorusGeometry(.055,.014,8,20,Math.PI),dark,0,1.33,-.25);[-1,1].forEach(d=>soft(.06,.18,.1,.025,dark,d*.215,.99,-.24))}
  else{add(tube(.15,.15,.5),bc,0,1.05,-.33).rotation.z=1.5708;[-1,1].forEach(d=>{add(tube(.153,.153,.025),dark,d*.25,1.05,-.33).rotation.z=1.5708;ring(.153,.014,'#222222',d*.13,1.05,-.33).rotation.set(0,1.5708,0)});
    add(box(.34,.012,.012),metal,0,1.2,-.33);soft(.2,.1,.03,.03,dark,0,1.02,-.475);add(new THREE.TorusGeometry(.13,.016,8,24,Math.PI),'#222222',0,1.18,-.33)}
  [-1,1].forEach(d=>{const strap=!bk&&logoTopBag?(girl?'#23406e':'#8a5a26'):dark;add(box(.05,.46,.022),strap,d*.1,1.1,.18);add(box(.066,.03,.022),!bk&&logoTopBag?'#d8a24a':metal,d*.1,.99,.19);
    const t=add(new THREE.TorusGeometry(.172,.022,8,24,Math.PI),strap,d*.1,1.29,0);t.rotation.y=1.5708;t.scale.y=.75;
    if(o.shirt&&!dress.name)add(box(.11,.05,.03),'#fff',d*.07,1.31,.15).rotation.z=d*.5});
  if(bk){add(box(.2,.022,.012),dark,0,1.17,.19);add(box(.045,.04,.022),'#2b2b2b',0,1.17,.195)}
  part='';add(tube(.055,.072,.2),skin,0,1.41,-.008);
  // head shape: round skull, cheekbones, a narrowing jaw and a chin that comes forward
  const HR=.2835,jaw=style.jaw,half=y=>{const u=Math.min(1,Math.abs(y)/HR);return y>=0?.27*Math.sqrt(1-u*u):.27*Math.sqrt(1-Math.pow(u,2.55))*(1-jaw*Math.pow(u,2))};
  const depth=(y,front)=>{const u=Math.min(1,Math.abs(y)/HR);if(y>=0)return .27*Math.sqrt(1-u*u);return front?.27*Math.sqrt(1-Math.pow(u,3.6))*(1-.07*u*u):.27*Math.sqrt(1-u*u)*(1-.12*u)};
  const lean=y=>y<0?.045*Math.pow(Math.min(1,-y/HR),2):0;
  const bell=(a,b)=>Math.exp(-a*a-b*b);
  const sculpt=(x,y)=>{const X=Math.abs(x);return -.013*bell((X-.104)/.05,(y-.028)/.038)+.006*bell((X-.11)/.085,(y-.095)/.024)
    +.007*bell((X-.15)/.05,(y+.035)/.04)+.011*bell(x/.015,(y+.02)/.042)+.034*bell(x/.022,(y+.064)/.021)+.014*bell((X-.027)/.011,(y+.071)/.012)
    +.006*bell(x/.06,(y+.132)/.04)+.006*bell(x/.06,(y+.225)/.04)+.009*bell((X-.14)/.07,(y+.085)/.06)};
  // the face surface, used to lay eyes, lips and brows exactly on the skin
  const skinZ=(X,Y)=>{const y=Y-1.66,w=half(y),q=w?Math.min(1,Math.abs(X)/w):1;return lean(y)+depth(y,true)*Math.pow(1-Math.pow(q,2.25),1/2.25)+sculpt(X,y)*(1-q*q*q*q)};
  {const A=132,R=104,v=[],uv=[],ix=[];
    for(let j=0;j<=R;j++){const y=-Math.cos(Math.PI*j/R)*HR,w=half(y);
      for(let i=0;i<=A;i++){const a=i/A*6.2832-3.1416,t=a-.58*Math.sin(a),c=Math.cos(t),front=c>=0,n=front?2.25:2,x=Math.sign(Math.sin(t))*Math.pow(Math.abs(Math.sin(t)),2/n)*w;
        const q=w?Math.min(1,Math.abs(x)/w):1,z=lean(y)+Math.sign(c)*depth(y,front)*Math.pow(Math.abs(c),2/n)+(front?sculpt(x,y)*(1-q*q*q*q):0);
        v.push(x,y,z);uv.push(x/.6+.5,y/.6+.5)}}
    for(let j=0;j<R;j++)for(let i=0;i<A;i++){const p=j*(A+1)+i,q=p+A+1;ix.push(p,p+1,q,p+1,q+1,q)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    add(g,skin,0,1.66,0).userData.face=true}
  add(ball(.18),shirt,0,1.272,0).scale.set(1.34,.46,.7);
  add(new THREE.TorusGeometry(.08,.018,8,24),shirt,0,1.345,-.004).rotation.x=1.5708;
  part='cap';if(o.cap){const[a,c]=o.cap.split(':');
    if(a==='hat'){}   // woven straw hat, built with the head below
    else if(a==='crown'){add(tube(.24,.22,.1),c,0,1.95,0);for(let i=0;i<6;i++)add(new THREE.ConeGeometry(.06,.14,4),c,Math.cos(i*1.047)*.2,2.07,Math.sin(i*1.047)*.2)}
    else if(a==='bb'){add(new THREE.SphereGeometry(.305,32,16,0,6.2832,0,1.2),c,0,1.74,0);const v=add(new THREE.CylinderGeometry(.2,.2,.022,32,1,false,-1.5708,3.1416),c,0,1.85,.22);v.scale.z=1.15;v.rotation.x=.1;
      add(ball(.028),'#f4f4f4',0,2.045,0);add(ball(.04),'#f4f4f4',0,1.94,.26).scale.z=.3}
    else if(a==='beanie'){add(new THREE.SphereGeometry(.31,32,16,0,6.2832,0,1.3),c,0,1.74,0).scale.y=1.12;add(new THREE.TorusGeometry(.298,.04,10,36),c,0,1.83,0).rotation.x=1.5708;add(ball(.075),'#f1e9dc',0,2.11,0)}
    else if(a==='bucket'){add(tube(.23,.29,.17),c,0,1.96,0);add(tube(.29,.41,.09),c,0,1.85,0);add(tube(.283,.295,.035),'#3d4030',0,1.9,0)}
    else if(a==='beret'){const m=add(ball(.3),c,.05,1.94,-.02);m.scale.set(1.1,.38,1.1);m.rotation.z=-.2;add(tube(.012,.012,.07),c,.06,2.07,-.02)}
    else{add(new THREE.SphereGeometry(.31,32,16,0,6.2832,0,1.25),a,0,1.73,0);const v=add(new THREE.CylinderGeometry(.205,.205,.022,32,1,false,-1.5708,3.1416),a,0,1.835,.23);v.scale.z=1.15;v.rotation.x=.1;add(new THREE.TorusGeometry(.293,.012,8,48),a,0,1.828,0).rotation.x=1.5708}}
  part='';k.eyes=[];k.brows=[];
  const arc=(pts,r,c,p)=>add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(...pts.map(q=>new THREE.Vector3(...q))),12,r,6),c,0,0,0,p);
  // a smooth patch laid on the skin between two curves (eyes, lips, brows)
  const lay=(p,c,x0,x1,top,bot,off,puff=0,n=28,m=8)=>{const v=[],ix=[],o=p.position;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,lo=bot(x),y=lo+(Math.max(top(x),lo)-lo)*j/m;
      v.push(x,y,skinZ(o.x+x,o.y+y)+off+puff*Math.sin(Math.PI*j/m)-o.z)}
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;ix.push(a,a+1,b,a+1,b+1,b)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();return add(g,c,0,0,0,p)};
  for(const d of[-1,1]){
    if(girl){add(ball(.018),'#ffd45a',d*.268,1.588,.004);add(ball(.011),'#fff',d*.272,1.568,.004)}
    // ear: shell, rim, hollow and lobe
    add(ball(.05),skin,d*.262,1.65,-.008).scale.set(.34,1.05,.7);
    const rim=add(new THREE.TorusGeometry(.036,.0095,8,24,4.9),skin,d*.276,1.656,-.01);rim.rotation.set(0,d*1.5708,d>0?-.75:.75);rim.scale.y=1.2;
    add(ball(.02),'#c67f5c',d*.272,1.648,-.004).scale.set(.35,1.2,.8);add(ball(.019),skin,d*.264,1.601,.004).scale.set(.55,1,.9)}
  for(const d of[-1,1]){const e=joint(body,d*.108,1.678),w=.062;
    const curve=x=>Math.max(0,1-x*x/(w*w)),top=x=>.046*Math.pow(curve(x),.58)+.05*x*d,bot=x=>-.04*Math.pow(curve(x),.62)+.05*x*d;
    const round=(c,r,cx,cy,off)=>{const h=x=>Math.sqrt(Math.max(0,r*r-(x-cx)*(x-cx)));lay(e,c,cx-r,cx+r,x=>Math.min(top(x),cy+h(x)),x=>Math.max(bot(x),cy-h(x)),off)};
    lay(e,'#eee8e4',-w,w,top,bot,.004);lay(e,'#cbbab8',-w,w,top,x=>Math.max(bot(x),top(x)-.008),.0045);
    round('#2a150b',.042,0,.001,.005);round(style.iris,.037,0,.001,.0056);round('#b07a3e',.025,0,-.01,.0062);round('#0c0503',.022,0,.003,.0068);
    round('#ffffff',.0105,.013,.017,.0076);round('#ffffff',.0048,-.015,-.012,.0076);
    lay(e,'#1d0e09',-w-.002,w+.002,x=>top(x)+style.lash*Math.sqrt(curve(x*.93))+.001,x=>top(x)-.0012,.008);   // upper lash line
    lay(e,'#b0705a',-w*.85,w*.85,x=>bot(x)+.0005,x=>bot(x)-.0026,.0052);                                             // lower lid
    lay(e,'#dd9c74',-w*.9,w*.9,x=>top(x)+style.lash+.013*Math.sqrt(curve(x*.9)),x=>top(x)+style.lash*Math.sqrt(curve(x*.93)),.0046,.003);   // upper lid
    lay(e,'#b87756',-w*.85,w*.85,x=>top(x)+style.lash+.0145*Math.sqrt(curve(x*.9))+.0016,x=>top(x)+style.lash+.013*Math.sqrt(curve(x*.9)),.0048);   // crease
    style.decorateEye({arc,skinZ,d,e});
    // the game and shop enlarge the eye group (blink, surprise), so the drawing inside is shrunk to stay true to life
    const inner=new THREE.Group();inner.scale.set(.93,.915,1);inner.add(...e.children);e.add(inner);
    k.eyes.push(e);
    const br=joint(body,d*.112,1.782),t=style.brow,line=x=>.009*(1-Math.pow((x*d-.012)/.058,2))-.006;
    lay(br,hair,-.056,.056,x=>line(x)+t*(1-.62*Math.max(0,x*d/.056))*Math.sqrt(Math.max(0,1-Math.pow(x/.056,4))),x=>line(x)-t*(1-.62*Math.max(0,x*d/.056))*Math.sqrt(Math.max(0,1-Math.pow(x/.056,4))),.004,.003,20,3);
    k.brows.push(br)}
  for(const d of[-1,1])arc([[d*.037,1.597,skinZ(d*.037,1.597)+.0006],[d*.034,1.577,skinZ(.034,1.577)+.003],[d*.009,1.581,skinZ(.009,1.581)+.0008]],.0019,'#a85e42',body);
  // closed, gently smiling lips
  k.smile=joint(body,0,1.528);k.smile.position.z=.25;{const w=.059,u=x=>Math.max(0,1-x*x/(w*w)),mid=x=>-.008+.022*x*x/(w*w);
    lay(k.smile,style.lip,-w,w,x=>mid(x)+.0135*Math.pow(u(x),.75)*(1-.28*Math.exp(-x*x/.0001)),mid,.0012,.0025);
    lay(k.smile,style.lipLight,-w*.82,w*.82,mid,x=>mid(x)-.02*Math.pow(Math.max(0,1-x*x/(w*w*.67)),.7),.0012,.0045);
    lay(k.smile,'#8a4038',-w-.003,w+.003,x=>mid(x)+.0011,x=>mid(x)-.0011,.0026);
    for(const d of[-1,1])arc([[d*.064,1.547,skinZ(.064,1.547)+.0004],[d*.065,1.539,skinZ(.065,1.539)+.0016],[d*.061,1.533,skinZ(.061,1.533)+.0006]],.0012,'#b56d50',body)}
  k.mouth=add(ball(.06),'#6b1f1a',0,1.51,.235);const teeth=add(ball(.04),'#fff',0,.016,.04,k.mouth);teeth.scale.set(1,.28,.6);k.flat=add(box(.1,.022,.02),'#8c3a30',0,1.51,.248);k.mouth.visible=k.flat.visible=false;
  // height from the hip, width outwards, width towards the middle, depth
  const THIGH=[[-.37,.062,.062,.062],[-.3,.065,.065,.065],[-.22,.069,.069,.07],[-.14,.074,.074,.077],[-.08,.08,.09,.085],[-.04,.082,.113,.087],[0,.083,.118,.088],[.03,.079,.11,.083]];
  const thigh=d=>{const rows=[],N=40,v=[],uv=[],ix=[];
    for(let i=0;i<5;i++){const t=1.5708*(i/5-1),[y,o,n,z]=THIGH[0],c=Math.cos(t);rows.push([y+Math.sin(t)*o,o*c,n*c,z*c])}
    rows.push(...THIGH,[.055,.06,.085,.066],[.07,0,0,0]);
    rows.forEach(([y,o,n,z],j)=>{for(let i=0;i<=N;i++){const t=i/N*6.2832,c=Math.cos(t),sn=Math.sin(t),out=c>=0,e=2/(out?2.1:3.3);
      v.push(d*Math.sign(c)*Math.pow(Math.abs(c),out?2/2.1:e)*(out?o:n),y,Math.sign(sn)*Math.pow(Math.abs(sn),out?2/2.1:e)*z);uv.push(i/N,j/rows.length)}});
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;if(d>0)ix.push(a,b,a+1,a+1,b,b+1);else ix.push(a,a+1,b,a+1,b+1,b)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g};
  const legs=[-.103,.103].map(x=>{part='pants';const g=joint(k,x,.81);if(girl)add(limb(.081,.062,.37,.004),low,0,0,0,g);else{const t=add(thigh(x>0?1:-1),low,0,0,0,g);t.userData.denim=true}g.joint=joint(g,0,-.37);add(limb(.062,.043,.35,girl?.013:.015),shin,0,0,0,g.joint).userData.denim=!girl;
    part='shoes';const f=g.foot=joint(g.joint,0,-.34);f.scale.set(.88,.92,.9),shoe=o.shoes||style.shoes;if(style.shoeBase&&!o.shoes)add(tube(.07,.082,.13),shoe,0,.015,0,f);
    add(tube(.056,.058,.1),'#fff',0,.035,0,f);
    add(ball(.11),shoe,0,-.035,.07,f).scale.set(.9,.72,1.55);add(ball(.115),'#f4f4f4',0,-.085,.07,f).scale.set(.95,.3,1.62);
    add(new THREE.TorusGeometry(.066,.012,8,20),shoe,0,.025,0,f).rotation.x=1.5708;
    if(girl&&!o.shoes){const strap=add(new THREE.TorusGeometry(.082,.012,8,24,Math.PI),shoe,0,-.036,.055,f);strap.scale.y=.95;
      add(box(.028,.024,.012),'#ffd45a',.07,.002,.06,f).rotation.y=1.2;
      for(let i=0;i<10;i++)add(ball(.016),'#fff',Math.cos(i*.628)*.058,.082,Math.sin(i*.628)*.058,f)}
    else{[[.075,.038],[.115,.024],[.152,.006]].forEach(([z,y])=>{add(box(.085,.01,.014),'#fff',0,y,z,f).rotation.y=.35;add(box(.085,.01,.014),'#fff',0,y,z,f).rotation.y=-.35});
      add(ball(.075),'#dfe3e8',0,-.063,.165,f).scale.set(1.05,.5,.85)}
    return g});
  const jacket=!girl&&!o.shirt&&!dress.name,logoTop=!o.shirt&&!dress.name;
  const arms=[-.25,.25].map(x=>{part='shirt';const d=x>0?1:-1,g=joint(body,x,1.27);add(limb(girl?.058:.064,.046,.285,.005),shirt,-d*.004,.005,0,g);g.joint=joint(g,0,-.28);
    part='';add(limb(.045,.028,.265,.006),skin,0,0,0,g.joint);
    add(ball(.047),skin,0,-.288,0,g.joint).scale.set(.98,1.22,.6);add(ball(.028),skin,0,-.255,0,g.joint).scale.set(1,1.3,.85);
    const f=g.fingers=joint(g.joint,0,-.318);[[-.029,.042],[-.01,.052],[.01,.05],[.028,.038]].forEach(([v,len])=>add(limb(.0125,.0105,len,0,8),skin,v,0,0,f));
    add(limb(.017,.011,.046,0,8),skin,-d*.032,-.27,.012,g.joint).rotation.z=-d*.34;
    part='shirt';if(jacket){add(ball(.053),shirt,0,-.283,0,g);add(new THREE.TorusGeometry(.05,.011,8,24),'#5aa8f0',0,-.262,0,g).rotation.x=1.5708}
    else if(girl&&!o.shirt){add(limb(.053,.039,.23,.003),shirt,0,0,0,g.joint);add(tube(.038,.038,.028),'#fff',0,-.232,0,g.joint);add(ball(.096),shirt,-d*.012,-.03,0,g).scale.set(1,.92,1);add(new THREE.TorusGeometry(.073,.012,8,24),'#fff',-d*.006,-.103,0,g).rotation.x=1.5708}
    return g});
  // each shop item has its own design
  const gold='#ffd21a',white='#ffffff',steel='#c9d0d6',ink='#15181c',rope='#c9a063';
  const band=(y,c,r=.218)=>ring(r,.014,c,0,y,0).scale.y=.76;
  part='shirt';const sh=o.shirt;
  if(jacket){
    [-1,1].forEach(d=>{add(box(.095,.05,.016),'#5aa8f0',d*.052,1.335,.15).rotation.set(-.35,0,d*.5);add(ball(.019),'#fff',d*.092,1.14,.166).scale.z=.5});
    [1.27,1.2,1.13,1.06,.99].forEach(y=>add(ball(.011),'#e8f3ff',0,y,y>1.2?.172:.148))}
  if(logoTop){
    const silver='#e9edf2',stitch=girl?'#7f9bd0':'#f0c98a',line=(pts,c,r,p)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q=>new THREE.Vector3(...q))),16,r,5),c,0,0,0,p);
    [-1,1].forEach(d=>{
      // silver stud buttons and stitching on the straps
      if(!String(o.bag||'').includes(':')){const b=add(ball(.025),silver,d*.1,1.16,.198);b.scale.z=.45;add(new THREE.TorusGeometry(.019,.004,6,18),'#9aa3ad',d*.1,1.16,.208);
        for(let i=0;i<9;i++)[-.017,.017].forEach(x=>add(box(.004,.015,.004),stitch,d*.1+x,.9+i*.047,.193))}});
    if(!girl){   // chest pocket with flap, and the button strip
      add(box(.052,.058,.008),'#2673cf',.163,1.12,.138).rotation.y=.62;add(box(.058,.017,.012),'#5aa8f0',.164,1.155,.14).rotation.y=.62;
      line([[-.022,.93,.155],[-.022,1.1,.158],[-.022,1.24,.182],[-.022,1.31,.158]],'#2673cf',.0035);line([[.022,.93,.155],[.022,1.1,.158],[.022,1.24,.182],[.022,1.31,.158]],'#2673cf',.0035)}
    else{add(new THREE.TorusGeometry(.082,.01,8,32),'#ff6d97',0,1.348,0).rotation.x=1.5708}
    arms.forEach((g,i)=>{const d=i?1:-1;
      if(girl){const r=add(new THREE.TorusGeometry(.034,.0065,8,24),'#ffd45a',0,-.252,0,g.joint);r.rotation.x=1.5708}
      else if(i===0){add(new THREE.TorusGeometry(.033,.008,8,24),'#5a3a22',0,-.248,0,g.joint).rotation.x=1.5708;
        const f=add(tube(.022,.022,.012),'#d9b25a',d*.038,-.248,0,g.joint);f.rotation.z=1.5708;add(tube(.017,.017,.002),'#f7f7f2',d*.045,-.248,0,g.joint).rotation.z=1.5708}})}
  if(girl&&!sh){
    ring(.2,.02,'#8e1f4a',0,.935,0).scale.y=.8;
    [-1,1].forEach(d=>{const c=add(new THREE.ConeGeometry(.04,.09,14),'#8e1f4a',d*.047,.935,.168);c.rotation.z=d*1.5708;c.scale.z=.45;
      add(box(.028,.1,.01),'#8e1f4a',d*.028,.875,.19).rotation.z=d*.32;
      add(ball(.064),'#fff',d*.058,1.318,.152).scale.set(1.1,.5,.42)});
    add(ball(.022),'#b3295a',0,.935,.178);[1.25,1.11,1.03].forEach(y=>add(ball(.014),'#fff',0,y,y>1.2?.179:.156));
    const hem=[];for(let i=0;i<112;i++){const a=i/112*6.2832,r=.425*(1+.075*pleat(a));hem.push(new THREE.Vector3(Math.sin(a)*r,.537,Math.cos(a)*r*.9))}
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hem,true),224,.011,6,true),'#fff',0,0,0)}
  if(sh==='#2f7de1')[.95,1.05,1.15].forEach((y,i)=>band(y,white,.2+i*.012));
  if(sh==='#2f9e44'){add(ball(.17),sh,0,1.33,-.14).scale.set(1.2,.7,.8);add(box(.22,.12,.03),'#1f6e30',0,.97,.155);[-.04,.04].forEach(x=>add(tube(.007,.007,.18),white,x,1.18,.19))}
  if(sh==='#f08c00'){add(box(.34,.045,.02),white,0,1.19,.17);ring(.055,.012,white,0,1.06,.178).rotation.x=0;band(.9,white,.2)}
  if(sh==='#222222'){add(box(.018,.44,.012),steel,0,1.06,.18);ring(.11,.035,ink,0,1.32,0);[-1,1].forEach(d=>{add(box(.09,.02,.02),steel,d*.12,.97,.17);[0,1,2].forEach(i=>add(ball(.016),steel,d*(.22+i*.04),1.36-i*.012,.04))})}
  if(sh==='#8e44ad'){band(.85,gold,.2);ring(.1,.022,gold,0,1.33,0);add(box(.06,.55,.014),gold,0,1.08,.185).rotation.z=.65;add(ball(.045),'#ff3355',.09,1.18,.19);[-1,1].forEach(d=>add(tube(.09,.1,.04),gold,d*.3,1.36,0))}
  if(dress.name){part='shirt';const col=SKINS[dress.name],n=Object.keys(SKINS).indexOf(dress.name),cream='#f3ead8',dk='#3a2414';
    const cloth=(pts,c=col,from=0,len=6.2832)=>{const m=add(new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(...q)),48,from,len),c,0,0,0);m.material.side=THREE.DoubleSide;m.scale.z=.85;return m};
    const hoop=(r,y,c,t=.014)=>{ring(r,t,c,0,y,0).scale.y=.85};
    const buttons=(c,top,count,gap=.085,z=.19)=>{for(let i=0;i<count;i++)add(ball(.017),c,0,top-i*gap,z)};
    const sleeve=(c,long,puff)=>arms.forEach(g=>{if(puff)add(ball(.115),c,0,-.04,0,g).scale.y=.85;if(long){add(tube(.092,.078,.28),c,0,-.13,0,g);add(tube(.064,.055,.23),c,0,-.11,0,g.joint);ring(.056,.011,dk,0,-.22,0,g.joint)}});
    const lapel=c=>[-1,1].forEach(d=>add(box(.06,.22,.015),c,d*.055,1.22,.18).rotation.z=-d*.42);
    const top=(hem,r,c=col)=>cloth([[r,hem],[r-.02,hem+.14],[.212,.95],[.205,1.05],[.244,1.23],[.21,1.31],[.1,1.37]],c);
    if(girl){
      if(n===0){cloth([[.5,.28],[.4,.45],[.28,.7],[.2,.93]]);hoop(.205,.93,ink,.028);hoop(.497,.3,gold);add(ball(.04),gold,.08,.93,.175);sleeve(col,false,true)}
      else if(n===1){[[.45,.42,.62],[.36,.6,.78],[.28,.76,.95]].forEach(([r,a,b])=>{cloth([[r,a],[.2,b]]);hoop(r,a+.008,cream,.018)});sleeve(col,false,true);hoop(.11,1.34,cream,.022)}
      else if(n===2){cloth([[.46,.42],[.3,.68],[.2,.93]]);cloth([[.222,.98],[.215,1.06],[.25,1.23],[.21,1.32]],ink,.55,5.18);sleeve(ink,true);hoop(.215,.94,'#c62839',.026);[-1,1].forEach(d=>add(new THREE.ConeGeometry(.04,.09,12),'#c62839',d*.045,.94,.19).rotation.z=d*1.5708)}
      else if(n===3){cloth([[.54,.34],[.44,.5],[.27,.76],[.195,.9]]);[[.535,.36],[.47,.47]].forEach(([r,y])=>hoop(r,y,gold,.018));hoop(.2,.9,'#8e1f3d',.03);
        add(box(.11,.66,.016),'#c2334f',.02,1.08,.2).rotation.z=-.62;add(box(.13,.7,.016),'#c2334f',-.15,1.02,-.19).rotation.z=.2;sleeve(col,false,true)}
      else if(n===4){cloth([[.45,.4],[.33,.6],[.22,.83],[.2,.95]]);cloth([[.47,.46],[.35,.62],[.23,.84],[.21,.95]],'#4c5a2a',-.2,1.5);lapel(cream);hoop(.213,.94,gold,.022);add(box(.035,.24,.014),gold,.13,.82,.2).rotation.z=.18;sleeve(col,true)}
      else{cloth([[.45,.38],[.31,.65],[.2,.93]]);cloth([[.5,.45],[.4,.75],[.3,1.05],[.24,1.33]],'#1f4d2b',1.75,2.8);[-1,1].forEach(d=>add(ball(.03),gold,d*.14,1.31,.15));hoop(.205,.93,gold,.022);buttons(gold,1.22,3)}}
    else{
      if(n===0){top(.52,.29);hoop(.29,.53,gold);add(tube(.1,.11,.08),col,0,1.37,0);ring(.104,.01,gold,0,1.41,0);add(box(.022,.82,.012),gold,0,.94,.195);buttons(gold,1.26,6,.095,.203);sleeve(col,true)}
      else if(n===1){top(.55,.27,cream);cloth([[.232,.88],[.225,1.05],[.262,1.23],[.215,1.32]],col,.42,5.44);buttons(dk,1.2,4,.08,.2);[-1,1].forEach(d=>add(box(.085,.02,.014),gold,d*.13,1.0,.19));sleeve(cream,true)}
      else if(n===2){top(.76,.235);add(box(.1,.24,.012),white,0,1.22,.188);add(box(.035,.2,.014),'#b3202e',0,1.18,.197);lapel(ink);buttons(ink,1.02,2,.1,.2);add(box(.07,.014,.014),white,.12,1.18,.198);sleeve(col,true)}
      else if(n===3){top(.84,.23);hoop(.232,.86,dk,.034);add(box(.012,.46,.012),steel,0,1.11,.2);hoop(.115,1.34,dk,.03);[-1,1].forEach(d=>add(box(.1,.018,.014),dk,d*.12,1.02,.19).rotation.z=d*.5);sleeve(col,true)}
      else if(n===4){top(.45,.31);hoop(.222,.93,dk,.026);add(box(.07,.055,.02),gold,0,.93,.205);lapel('#4c5a2a');[1.14,1.04].forEach(y=>[-.06,.06].forEach(x=>add(ball(.017),ink,x,y,.2)));sleeve(col,true)}
      else{top(.7,.26);hoop(.222,.92,dk,.028);[-1,1].forEach(d=>{[1.17,.8].forEach(y=>{add(box(.11,.09,.016),'#56743a',d*.105,y,.205);add(box(.115,.022,.02),'#2f4a22',d*.105,y+.05,.21)});add(box(.09,.022,.06),'#2f4a22',d*.2,1.33,.03)});buttons(cream,1.26,5);sleeve(col,true)}}}
  part='pants';const pn=o.pants;
  legs.forEach((g,i)=>{const d=i?1:-1;
    if(pn==='#2f7de1'){add(box(.008,.3,.012),'#ffcc66',d*.09,-.16,0,g);add(box(.09,.1,.012),'#1d5fb8',0,-.08,-.095,g);add(ball(.012),gold,d*.04,-.03,.095,g)}
    if(pn==='#2f9e44'){add(box(.06,.13,.12),'#1f6e30',d*.1,-.2,0,g);add(box(.07,.035,.13),'#14501f',d*.102,-.13,0,g)}
    if(pn==='#f08c00'){add(box(.012,.32,.04),white,d*.092,-.17,0,g);add(box(.012,.3,.04),white,d*.07,-.16,0,g.joint)}
    if(pn==='#222222'){add(ball(.085),'#5b6470',0,0,.035,g.joint).scale.z=.6;[-.07,.07].forEach(y=>ring(.08,.012,steel,0,y,0,g.joint))}
    if(pn==='#f4f4f4'){add(box(.012,.33,.03),gold,d*.093,-.17,0,g);ring(.066,.016,gold,0,-.27,0,g.joint)}});
  if(!girl&&!pn&&!dress.name){const stitch='#c99452',seam='#2c4463';
    const seam3=(pts,c,r,back)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x,y])=>new THREE.Vector3(x,y,(back?-1:1)*(seatZ(x,y)+.0012)))),24,r,5),c,0,0,0);
    const loop=(y,r,c)=>{const pts=[];for(let i=0;i<48;i++){const t=i/48*6.2832,n=Math.sin(t),c2=Math.cos(t),e=2/2.4,[,a,b]=SEAT[SEAT.length-1];
      pts.push(new THREE.Vector3((a+.004)*Math.sign(n)*Math.pow(Math.abs(n),e),y,(b+.004)*Math.sign(c2)*Math.pow(Math.abs(c2),e)))}
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),96,r,6,true),c,0,0,0)};
    loop(.868,.017,'#4a2f1c');loop(.842,.0045,stitch);
    add(box(.066,.046,.018),'#d8b25a',0,.868,.15);add(box(.036,.022,.02),'#4a2f1c',0,.868,.152);add(box(.006,.03,.022),'#d8b25a',0,.868,.153);
    [-.13,-.06,.06,.13].forEach(x=>add(box(.016,.052,.01),low,x,.866,seatZ(x,.866)+.018));
    // fly, the seam down the middle and between the legs
    seam3([[.02,.845],[.022,.8],[.017,.765],[0,.748]],stitch,.0028);seam3([[0,.845],[0,.8],[0,.748],[0,.722],[0,.702]],seam,.0035);
    seam3([[-.004,.845],[-.006,.8],[-.004,.75]],stitch,.0022);add(ball(.01),'#d8b25a',0,.832,seatZ(0,.832)+.006).scale.z=.5;
    for(const d of[-1,1]){   // curved front pockets with rivets, back yoke and back pockets
      seam3([[d*.06,.846],[d*.075,.806],[d*.115,.782],[d*.172,.778]],seam,.0038);seam3([[d*.068,.846],[d*.083,.813],[d*.118,.792],[d*.17,.789]],stitch,.0022);
      [[d*.066,.843],[d*.163,.784]].forEach(([x,y])=>add(ball(.0065),'#d8b25a',x,y,seatZ(x,y)+.003));
      seam3([[d*.006,.822],[d*.09,.832],[d*.172,.842]],stitch,.0026,true);
      seam3([[d*.04,.81],[d*.042,.775],[d*.085,.762],[d*.128,.775],[d*.13,.81],[d*.04,.81]],stitch,.0028,true)}
    legs.forEach((g,i)=>{const d=i?1:-1;
      const line=(pts,c,r,p)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q=>new THREE.Vector3(...q))),12,r,5),c,0,0,0,p);
      line([[d*.087,0,0],[d*.074,-.2,0],[d*.06,-.43,0]],stitch,.004,g);line([[d*.06,0,0],[d*.064,-.14,0],[d*.04,-.37,0]],stitch,.004,g.joint);
      [[-.03,.0016],[-.05,-.0012],[.016,.001]].forEach(([y,tilt])=>line([[-.04,y-.43+.03,.046],[0,y-.43+.022+tilt*8,.063],[.04,y-.43+.033,.046]],seam,.0022,g));   // creases above the knee
      line([[-.035,-.33,.02],[0,-.34,.04],[.035,-.33,.02]],seam,.002,g.joint);
      add(tube(.045,.045,.045),'#7d99bd',0,-.342,0,g.joint)})}
  part='shoes';const so=o.shoes;
  legs.forEach(g=>{const f=g.foot;[-1,1].forEach(d=>{
    if(so==='#2f9e44')[0,.07].forEach(z=>add(box(.008,.09,.022),white,d*.085,-.035,z,f).rotation.x=.5);
    if(so==='#f4f4f4'){add(box(.008,.03,.2),'#e5394b',d*.085,-.03,.06,f);add(box(.008,.02,.14),'#2f7de1',d*.086,-.065,.06,f)}
    if(so===gold){const w=add(new THREE.ConeGeometry(.045,.19,4),white,d*.12,.02,-.08,f);w.rotation.x=-1.1;w.scale.x=.3;add(box(.008,.035,.2),'#fff3a0',d*.086,-.04,.05,f)}});
    if(so==='#f08c00'){add(tube(.085,.09,.12),so,0,.02,0,f);ring(.087,.015,white,0,.08,0,f)}
    if(so==='#222222'){add(tube(.085,.095,.22),ink,0,.07,0,f);[.02,.09,.15].forEach(y=>add(box(.09,.014,.02),steel,0,y,.09,f));add(box(.19,.05,.36),'#55402c',0,-.11,.07,f)}});
  part='cap';const cp=(o.cap||'').split(':').pop();
  if(cp==='#2f7de1'){add(tube(.052,.052,.018),white,0,1.94,.272).rotation.x=1.05;add(ball(.022),gold,0,1.945,.282).scale.z=.4}
  if(cp==='#222222'){ring(.31,.022,steel,0,1.72,0).rotation.x=0;[-1,1].forEach(d=>add(tube(.1,.1,.08),'#ff3b6b',d*.31,1.69,0).rotation.z=1.5708)}
  if(cp==='#e5394b'){const p=new THREE.Group();p.position.y=1.4;body.add(p);add(tube(.012,.012,.12),steel,0,.68,0,p);[gold,'#2f7de1'].forEach((c,i)=>add(box(.2,.012,.05),c,i?.1:-.1,.74,0,p))}
  if(cp==='#d9b25a'){ring(.245,.028,'#b02030',0,1.91,0);add(ball(.05),'#ff7ab8',.22,1.93,.12);add(ball(.022),gold,.24,1.95,.155)}
  if(cp===gold)for(let i=0;i<6;i++){add(ball(.035),i%2?'#ff3355':'#33aaff',Math.sin(i*1.047)*.235,1.95,Math.cos(i*1.047)*.235);add(ball(.022),white,Math.cos(i*1.047)*.2,2.15,Math.sin(i*1.047)*.2)}
  part='bag';const n={'#2f7de1':1,'#2f9e44':2,'#222222':3,'#e5394b':4,'#ffd21a':5}[o.bag]||0;
  const coil=x=>[0,1,2].forEach(i=>{ring(.075,.015,rope,x,1.04+i*.012,-.36-i*.012).rotation.x=.25});
  if(n>0){add(tube(.072,.072,.46),n>3?'#2f7d4f':'#d8553a',0,1.355,-.27).rotation.z=1.5708;[-.13,.13].forEach(x=>ring(.077,.012,ink,x,1.355,-.27).rotation.set(0,1.5708,0))}
  if(n>1){coil(-.23);add(tube(.038,.038,.22),'#ff5ca8',-.25,.94,-.25);add(tube(.02,.02,.04),white,-.25,1.07,-.25)}
  if(n>2){add(tube(.06,.06,.4),'#5b6470',0,.83,-.3).rotation.z=1.5708;const a=new THREE.Group();a.position.set(-.17,1.4,-.33);body.add(a);add(tube(.007,.007,.42),steel,0,.16,0,a);add(ball(.028),'#ff2222',0,.38,0,a)}
  if(n>3){add(tube(.045,.045,.1),gold,.25,.86,-.34).material.emissive.set('#aa6a00');ring(.035,.008,ink,.25,.93,-.34).rotation.x=0;add(tube(.016,.016,.5),'#8a5a2c',.2,1.14,-.39).rotation.z=-.35;add(box(.2,.035,.025),steel,.29,1.37,-.39).rotation.z=-.35}
  if(n>4)[-1,1].forEach(d=>{add(tube(.07,.085,.38),steel,d*.27,1.07,-.33);add(new THREE.ConeGeometry(.07,.12,16),'#e5394b',d*.27,1.32,-.33);add(tube(.05,.07,.06),ink,d*.27,.85,-.33);const f=add(new THREE.ConeGeometry(.055,.22,12),'#ff8a00',d*.27,.72,-.33);f.rotation.x=3.1416;f.material.emissive.set('#ff5500');
    [0,1,2].forEach(i=>add(box(.26-i*.05,.055,.015),i%2?white:gold,d*(.43-i*.02),1.3-i*.08,-.31).rotation.z=d*(.5-i*.12))});
  if(n){const b=new THREE.Group(),c=new THREE.Vector3(0,1.08,-.16);b.position.copy(c);body.children.filter(m=>m.userData.part==='bag'&&m.position.z<-.15||m.type==='Group'&&m.position.z<-.3).forEach(m=>{m.position.sub(c);b.add(m)});b.scale.setScalar(1+n*.07);body.add(b)}
  part='';
  const head=k.head=new THREE.Group();head.position.y=1.432;body.add(head);
  body.children.filter(m=>m!==head&&m.position.y>1.42).forEach(m=>{m.position.y-=1.4;head.add(m)});
  head.scale.set(1.19,1.12,1.14);
  const dome=(r,from,len,t0,t1)=>add(new THREE.SphereGeometry(r,32,16,from,len,t0,t1),hair,0,.28,-.015,head);
  const straw=o.cap?o.cap.startsWith('hat:'):!girl;if(o.cap)part='cap';
  style.buildHair({head,add,dome,box,THREE,hair,cap:!!o.cap||straw});
  if(straw){const hat=new THREE.Group();hat.position.set(0,.428,-.012);hat.rotation.set(-.05,0,-.03);head.add(hat);
    const weave=canvasTex(128,g=>{g.fillStyle='#e9b94f';g.fillRect(0,0,128,128);for(let y=0;y<128;y+=6){g.fillStyle='rgba(150,100,30,.35)';g.fillRect(0,y,128,2);for(let x=(y/6%2)*6;x<128;x+=12){g.fillStyle='rgba(255,235,170,.5)';g.fillRect(x,y+2,6,3)}}});
    const part3=(pts,c)=>{const m=add(new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(...q)),56),c,0,0,0,hat);m.material.side=THREE.DoubleSide;return m};
    [part3([[.435,-.004],[.44,.012],[.4,.02],[.29,.016]],'#ffffff'),part3([[.29,.01],[.272,.1],[.245,.165],[.17,.192],[0,.2]],'#ffffff')].forEach(m=>m.userData.straw=true);
    part3([[.296,.016],[.289,.075]],'#c9342c');
    [-1,1].forEach(d=>{const c=add(new THREE.ConeGeometry(.028,.075,12),'#a8251f',.282+d*.004,.045,d*.034,hat);c.rotation.x=-d*1.5708;c.scale.x=.4});add(ball(.022),'#8f1d18',.293,.046,0,hat)
    add(new THREE.TorusGeometry(.437,.012,8,56),'#d9a63f',0,.004,0,hat).rotation.x=1.5708;
    k.straw=weave}
  part='';
  const jeans=!girl&&!o.pants&&!dress.name;
  k.traverse(m=>{if(m.isMesh){const o=m.material;if(m.isInstancedMesh)return;m.material=new THREE.MeshPhongMaterial({color:o.color,emissive:o.emissive,transparent:o.transparent,opacity:o.opacity,shininess:9,specular:'#141414',side:o.side});
    if(jeans&&(m.userData.pant||m.userData.denim)){m.material.map=denim();m.material.color.multiplyScalar(1.08);m.material.shininess=4;return}
    if(m.userData.straw){m.material.map=k.straw;m.material.shininess=4;return}
    if(m.userData.face){m.material.color.set('#fff');m.material.map=faceSkin(skin,girl);m.material.shininess=6;m.material.specular.set('#121212');m.material.emissive.set('#130a06');return}
    const p=prints[o.color.getHexString()];if(p){m.material.color.set('#fff');m.material.map=print(p)}}});
  k.traverse(m=>{if(m.userData.hair!==undefined){const h=m.material;h.map=strand()[m.userData.hair];h.color.multiplyScalar(1.3);h.shininess=26;h.specular.set('#2e2018')}});
  Object.assign(k,{limbs:[...legs,...arms],body,idle:0,joy:0,cheer:0,ly:0,phase:0,squash:0,lx:0,vx:0,was:false,dust:[0,1,2,3,4].map(()=>{const d=mesh(ball(.09),'#d9c9a0',0,-20,0,scene);d.castShadow=false;return d})});
  if(!loose)weld(k,[...k.brows,k.mouth,k.flat]);   // shop icons show single pieces, so they stay loose
  scene.add(k);return k}

function poseKid(k,i,ms,run,air,carry,s,c,y,playing){
  const dt=Math.min(.05,Math.max(.001,(ms-(k.ms||ms-16))/1000)),dy=y-k.ly;k.ms=ms;k.ly=y;k.vy=(k.vy||0)+((Math.abs(dy)<1?dy/dt:0)-(k.vy||0))*.45;
  const falling=air&&k.vy<-11,rising=air&&!falling,up=k.vy>0,tuck=1-Math.min(1,Math.abs(k.vy)/9),g1=run?Math.min(1,Math.abs(k.vx)/4.6):0,S1=Math.sin(k.phase)*g1,cheer=ms<k.cheer;
  k.idle=!run&&!air&&!carry&&!cheer?k.idle+1:0;const wave=k.idle>200&&(ms+i*2500)%7000<1800,happy=cheer||wave||ms<k.joy;
  const mix=1-Math.exp(-dt*22),ease=(o,n,v)=>o[n]+=(v-o[n])*mix;
  k.limbs.forEach((g,n)=>{const d=n%2?-1:1,out=-d;let a=0,j=0,z=0;
    if(n<2){let toe=0;
      if(air){if(up){a=n%2?.25-.65*tuck:-.35-.7*tuck;j=n%2?.45+tuck:.9+.7*tuck;toe=.5}else{a=n%2?.15:-.35;j=n%2?.45:.25;toe=-.15;if(falling)j+=Math.sin(ms*.02+n*3)*.3}}
      else if(run){a=S1*d*.95-.1*g1;j=.2*g1+Math.max(0,-c*d)*1.7*g1+Math.max(0,c*d)*.25*g1;toe=.45*Math.max(0,S1*d)-.25*Math.max(0,-S1*d)}
      else if(cheer)j=.25;
      ease(g.foot.rotation,'x',toe)}
    else{z=out*.08;j=-.2;a=Math.sin(ms*.002+i)*.05;
      if(ms<k.shove){a=-1.45;j=-.12;z=out*.03}
      else if(k.torch&&n===2){a=-.9;j=-1;z=out*.12}
      else if(carry){a=-1.1;j=-.65}
      else if(cheer){a=-2.8+Math.sin(ms*.016+n*2)*.3;z=out*.35;j=-.3}
      else if(falling){a=-2.4+Math.sin(ms*.03+n*3)*.6;z=out*.7;j=-.3}
      else if(rising){a=up?(n%2?.6-.3*tuck:-2.3+.7*tuck):-.6;z=out*(up?.25:1);j=up?-.8:-.45}
      else if(run){a=-S1*d*.95-.1;j=-.3-1.05*g1-Math.max(0,S1*d)*.45}
      else if(wave&&n===3){a=0;z=2.5+Math.sin(ms*.012)*.35;j=-.3}
      ease(g.fingers.rotation,'x',run||carry||k.torch&&n===2?-1.5:cheer||falling||wave?0:-.4)}
    ease(g.rotation,'x',a);ease(g.rotation,'z',z);ease(g.joint.rotation,'x',j)});
  const lean=ms<k.shove?.46:run?.08+.16*g1:air?(up?.14:.02):0;ease(k.body.rotation,'x',lean);ease(k.body.rotation,'y',run?S1*.2:0);ease(k.body.rotation,'z',run?c*.035*g1:0);
  k.body.position.z=-Math.sin(k.body.rotation.x)*.74;k.body.position.y=(1-Math.cos(k.body.rotation.x))*.74+(run?Math.abs(Math.sin(k.phase))*.065*g1:air?0:Math.sin(ms*.003+i)*.014);
  if(cheer)k.position.y+=Math.abs(Math.sin(ms*.012))*.18;
  const h=k.head.rotation;ease(h,'y',playing?0:-Math.sin(k.rotation.y)*.15+(k.idle>70?Math.sin(ms*.0009+i*2)*.12:0));ease(h,'x',falling?.2:rising?(up?-.2:.12):run?-.14*g1:0);h.z=happy?Math.sin(ms*.008)*.1:0;
  const eye=falling?1.35:(ms+i*900)%3600<130?.1:happy?.35:rising?1.15:1;
  k.eyes.forEach(e=>{e.scale.y=eye*1.18;e.scale.x=falling?1.3:1.16});
  const open=falling?1.25:rising?.8:cheer?1:0,effort=carry&&!open;
  k.mouth.visible=false;k.mouth.scale.set(.7+open*.3,open*.9,.35);k.flat.visible=false;k.smile.visible=true;k.smile.scale.setScalar(happy?1.15:1);
  k.brows.forEach((w,n)=>{const d=n?1:-1;w.position.y=.382+(falling?.055:rising||happy?.03:0);w.rotation.z=falling?-d*.35:run||carry?d*.25:0})}
window.TwinTrekCharacter = { createKid, pose: poseKid, weld };
})();
