// Map 4 wildlife. Every pose is worked out from the shared clock, so both phones see the same animal.
// Later tasks can take one over: set animal.held = true and move animal.root yourself.
window.TwinTrekDesertAnimals=(()=>{
const list=[];
const mats={};
const M=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c}));
const part=(g,c,p,x=0,y=0,z=0)=>{const m=new THREE.Mesh(g,M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
const joint=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
const blob=(c,p,x,y,z,sx,sy,sz)=>{const m=part(new THREE.SphereGeometry(1,12,9),c,p,x,y,z);m.scale.set(sx,sy,sz);return m};
const bar=(c,p,r1,r2,len,x=0,y=0,z=0)=>part(new THREE.CylinderGeometry(r1,r2,len,7).translate(0,-len/2,0),c,p,x,y,z);
const cone=(c,p,r,h,x,y,z,rz=0,rx=0)=>{const m=part(new THREE.ConeGeometry(r,h,8),c,p,x,y,z);m.rotation.set(rx,0,rz);return m};
const smooth=k=>k<=0?0:k>=1?1:k*k*(3-2*k);
const eyes=(p,x,y,z,r=.025)=>{for(const d of[-1,1])blob('#1c120c',p,x,y,d*z,r,r,r)};

// walk from a to b, rest, walk back, rest
function pace(t,o){const walk=Math.abs(o.x1-o.x0)/o.speed||1,T=2*(walk+o.rest),k=(t+o.phase)%T;
  const leg=(from,to,u)=>u<walk?{x:from+(to-from)*(u/walk),dir:Math.sign(to-from)||1,moving:true,rest:0}:{x:to,dir:Math.sign(to-from)||1,moving:false,rest:(u-walk)/o.rest};
  const s=k<T/2?leg(o.x0,o.x1,k):leg(o.x1,o.x0,k-T/2);
  // turn round during the last part of a rest instead of snapping
  const turn=s.moving?0:smooth((s.rest-.8)/.2);s.ry=(s.dir>0?0:Math.PI)+turn*Math.PI;return s}

const make={
  camel(g){const fur='#c89655',dark='#8a5f34';
    const body=joint(g,0,1.35,0);blob(fur,body,0,0,0,.82,.44,.38);blob(fur,body,-.08,.4,0,.46,.46,.3);
    blob('#a8432f',body,-.08,.45,0,.4,.19,.34);blob('#e8c15a',body,-.08,.43,0,.09,.19,.34);
    const legs=[[.5,.22],[.5,-.22],[-.52,.22],[-.52,-.22]].map(([x,z])=>{const hip=joint(body,x,-.14,z);bar(fur,hip,.12,.075,.62);const knee=joint(hip,0,-.6,0);bar(fur,knee,.07,.055,.56);blob(dark,knee,.04,-.57,0,.12,.06,.09);return{hip,knee}});
    const neck=joint(body,.68,.04,0);const n1=joint(neck);n1.rotation.z=-.85;blob(fur,n1,0,.34,0,.19,.44,.17);
    const n2=joint(n1,0,.66,0);n2.rotation.z=.6;blob(fur,n2,0,.22,0,.14,.33,.13);
    const head=joint(n2,0,.5,0);blob(fur,head,.14,0,0,.26,.14,.13);blob(dark,head,.36,-.04,0,.09,.08,.09);
    for(const d of[-1,1])cone(dark,head,.045,.15,-.02,.15,d*.08);eyes(head,.16,.05,.115);
    const tail=joint(body,-.8,.05,0);tail.rotation.z=-.35;bar(dark,tail,.035,.02,.6);
    return(a,t)=>{const s=pace(t,a);const w=s.moving?Math.sin(t*3.6):0;
      legs.forEach((l,i)=>{const p=w*(i===0||i===3?1:-1);l.hip.rotation.z=p*.36;l.knee.rotation.z=-Math.max(0,p)*.5});
      body.position.y=1.35+(s.moving?Math.abs(Math.cos(t*3.6))*.045:0);
      const graze=s.moving?0:smooth(Math.sin(Math.min(1,s.rest/.75)*Math.PI)*1.6);
      neck.rotation.z=-graze*(a.graze?1.5:0)+Math.sin(t*1.3+a.phase)*.05;head.rotation.y=s.moving?0:Math.sin(t*.9+a.phase)*.7*(a.graze?.3:1);
      tail.rotation.x=Math.sin(t*2.3+a.phase)*.3;return s}},
  tortoise(g){const shell='#6e5a2e',plate='#8f7b42',skin='#8c8a52';
    const top=part(new THREE.SphereGeometry(.62,16,9,0,7,0,1.6),shell,g,0,.3,0);top.scale.set(1.1,.82,.9);
    for(let i=0;i<9;i++){const u=i?i*.785:0,r=i?.4:0;blob(plate,g,Math.cos(u)*r*1.1,.3+(i?.38:.5),Math.sin(u)*r*.9,.17,.07,.15)}
    blob('#c4ad6a',g,0,.3,0,.68,.1,.55);
    const legs=[[.42,.38],[.42,-.38],[-.42,.38],[-.42,-.38]].map(([x,z])=>{const h=joint(g,x,.3,z);bar(skin,h,.13,.15,.3);return h});
    const neck=joint(g,.62,.34,0);blob(skin,neck,.14,.04,0,.22,.09,.09);blob(skin,neck,.34,.1,0,.17,.13,.13);eyes(neck,.4,.14,.11);
    cone(skin,g,.07,.25,-.72,.28,0,1.57);
    return(a,t)=>{const s=pace(t,a);const w=s.moving?Math.sin(t*2.2):0;legs.forEach((l,i)=>l.rotation.z=w*(i%3?-1:1)*.35);
      const tuck=s.moving?0:smooth(Math.sin(s.rest*Math.PI)*2);neck.position.x=.62-tuck*.3;neck.rotation.z=Math.sin(t*.8+a.phase)*.12*(1-tuck)-tuck*.15;return s}},
  fox(g){const fur='#e6b873',pale='#f7e6c4',dark='#3a2618';
    const body=joint(g,0,.42,0);blob(fur,body,0,0,0,.34,.17,.15);blob(pale,body,.15,-.05,0,.19,.12,.13);
    const legs=[[.2,.09],[.2,-.09],[-.2,.09],[-.2,-.09]].map(([x,z])=>{const h=joint(body,x,-.06,z);bar(fur,h,.045,.03,.34);blob(dark,h,.02,-.34,0,.05,.03,.04);return h});
    const head=joint(body,.34,.17,0);blob(fur,head,0,0,0,.14,.13,.13);cone(pale,head,.075,.19,.15,-.03,0,-1.57);blob(dark,head,.25,-.03,0,.025,.025,.025);eyes(head,.1,.04,.09,.022);
    for(const d of[-1,1]){const e=joint(head,-.03,.1,d*.09);e.rotation.x=d*.35;cone(fur,e,.085,.32,0,.13,0);cone('#d9967a',e,.045,.22,.03,.11,0)}
    const tail=joint(body,-.32,.02,0);blob(fur,tail,-.2,0,0,.26,.09,.09);blob(pale,tail,-.43,0,0,.1,.065,.065);
    return(a,t)=>{const s=pace(t,a),run=a.speed>2,f=run?15:8,w=s.moving?Math.sin(t*f):0;
      const lie=s.moving?0:smooth((s.rest-.45)*6)*smooth((.8-s.rest)*9);
      legs.forEach((l,i)=>l.rotation.z=(run?(i<2?w:-w)*.9:w*(i===0||i===3?.6:-.6))+lie*1.5);
      body.position.y=.42-lie*.27+(s.moving&&run?Math.abs(w)*.09:0);
      head.rotation.y=s.moving?0:Math.sin(t*1.8+a.phase)*1.1*(1-lie*.7);head.rotation.z=-lie*.25;
      tail.rotation.z=run&&s.moving?.05:-.35+lie*.3;tail.rotation.y=Math.sin(t*2+a.phase)*.3+lie*.9;return s}},
  meerkat(g){const fur='#b9926a',belly='#dcc19a',dark='#3d2a1c';
    const body=joint(g,0,.16,0);blob(fur,body,0,.2,0,.12,.25,.11);blob(belly,body,.05,.19,0,.09,.2,.085);
    const head=joint(body,0,.5,0);blob(fur,head,0,0,0,.1,.095,.095);cone(belly,head,.045,.11,.11,-.015,0,-1.57);blob(dark,head,.165,-.015,0,.018,.018,.018);
    for(const d of[-1,1]){blob(dark,head,.07,.025,d*.055,.032,.028,.028);blob(dark,head,-.02,.07,d*.08,.028,.028,.018)}
    const arms=[-1,1].map(d=>{const h=joint(body,.05,.32,d*.09);bar(fur,h,.028,.02,.18);return h});
    for(const d of[-1,1])bar(fur,g,.045,.03,.16,0,.17,d*.07);
    const tail=joint(body,-.08,.04,0);tail.rotation.z=-1.25;bar(fur,tail,.03,.012,.34);
    return(a,t)=>{const k=(t*.16+a.phase)%1,down=smooth((k-.72)*14)*smooth((.98-k)*14),x=a.x0+Math.sin(down*1.57)*(a.x1-a.x0);
      body.rotation.z=-down*1.25;arms.forEach(h=>h.rotation.z=.5+down*.8+down*Math.sin(t*18)*.5);
      head.rotation.z=down*1.1;head.rotation.y=Math.sin(Math.floor(t*.8+a.phase*9)*2.4)*1.1*(1-down);
      return{x,ry:-1.2+down*1.2,moving:down>.1}}},
  lizard(g){const skin=g.userData.color||'#7f8a3c';
    blob(skin,g,0,.07,0,.19,.055,.08);blob(skin,g,.22,.085,0,.09,.045,.065);eyes(g,.25,.11,.05,.016);
    const tail=[];let p=joint(g,-.17,.065,0);for(let i=0;i<4;i++){blob(skin,p,-.06,0,0,.085,.032-i*.006,.038-i*.007);tail.push(p);p=joint(p,-.12,0,0)}
    const legs=[[.1,1],[.1,-1],[-.1,1],[-.1,-1]].map(([x,d])=>{const h=joint(g,x,.06,d*.06);const m=bar(skin,h,.022,.015,.13);m.rotation.x=-d*1.15;return h});
    return(a,t)=>{const s=pace(t,a),w=s.moving?Math.sin(t*13):0;legs.forEach((l,i)=>l.rotation.y=w*(i===0||i===3?.6:-.6));
      tail.forEach((q,i)=>q.rotation.y=Math.sin(t*(s.moving?13:1.5)-i*.9)*.22);return s}},
  croc(g){const skin='#4f6b36',belly='#a9a866';
    blob(skin,g,0,.2,0,.72,.19,.28);blob(belly,g,0,.13,0,.68,.11,.25);
    for(let i=0;i<9;i++)for(const d of[-.09,.09])cone('#38502a',g,.045,.1,-.55+i*.13,.39-Math.abs(i-4)*.008,d);
    const head=joint(g,.66,.22,0);blob(skin,head,.12,0,0,.24,.13,.18);blob(skin,head,.45,.01,0,.3,.06,.1);
    for(const d of[-1,1]){blob(skin,head,.13,.13,d*.09,.07,.06,.055);blob('#f2c230',head,.15,.15,d*.125,.028,.028,.02)}
    const jaw=joint(head,.18,-.04,0);blob(belly,jaw,.27,-.02,0,.3,.04,.085);for(let i=0;i<5;i++)for(const d of[-1,1])cone('#f4ecd8',jaw,.014,.05,.14+i*.09,.035,d*.065);
    const tail=[];let p=joint(g,-.62,.18,0);for(let i=0;i<5;i++){blob(skin,p,-.12,0,0,.19,.12-i*.019,.18-i*.031);cone('#38502a',p,.035,.09,-.12,.13-i*.02,0);tail.push(p);p=joint(p,-.25,0,0)}
    const legs=[[.4,1],[.4,-1],[-.42,1],[-.42,-1]].map(([x,d])=>{const h=joint(g,x,.17,d*.24);blob(skin,h,0,-.04,d*.1,.09,.07,.15);blob(skin,h,.06,-.13,d*.2,.14,.05,.08);return h});
    return(a,t)=>{const s=pace(t,a);tail.forEach((q,i)=>q.rotation.y=Math.sin(t*(a.swim?3:.7)-i*.8+a.phase)*(a.swim?.3:.11));
      legs.forEach((l,i)=>l.rotation.y=a.swim?-1:s.moving?Math.sin(t*3+i*1.8)*.3:0);
      jaw.rotation.z=a.swim?0:-Math.max(0,Math.sin(t*.45+a.phase)-.55)*1.3;return s}},
  scorpion(g){const c='#5a2e18',l='#7a4020';
    blob(c,g,0,.07,0,.12,.045,.08);blob(c,g,.12,.07,0,.06,.04,.06);
    const legs=[];for(let i=0;i<4;i++)for(const d of[-1,1]){const h=joint(g,.08-i*.055,.07,d*.06);const m=bar(l,h,.012,.008,.13);m.rotation.x=-d*.95;legs.push(h)}
    for(const d of[-1,1]){const h=joint(g,.14,.07,d*.06);h.rotation.y=-d*.5;blob(l,h,.08,0,0,.08,.022,.022);blob(c,h,.19,0,0,.065,.03,.045)}
    const tail=joint(g,-.11,.08,0);[[-.05,.03],[-.1,.09],[-.11,.17],[-.07,.24],[0,.27]].forEach(([x,y],i)=>blob(c,tail,x,y,0,.042-i*.004,.042-i*.004,.035));cone('#1c100a',tail,.018,.08,.06,.25,0,-2.2);
    return(a,t)=>{const s=pace(t,a),w=s.moving?Math.sin(t*16):0;legs.forEach((h,i)=>h.rotation.y=w*(i%4<2?.35:-.35));tail.rotation.z=Math.sin(t*2+a.phase)*.12;return s}},
  snake(g){const skin=g.userData.color||'#8a7a2e',band='#3a2c12';
    const segs=Array.from({length:12},(_,i)=>{const s=joint(g,-i*.11,.07,0),r=.085-i*.005;blob(i%3===2?band:skin,s,0,0,0,.09,r*.8,r);return s});
    const head=joint(g,.12,.09,0);blob(skin,head,.04,0,0,.13,.07,.095);eyes(head,.09,.04,.065,.022);
    const tongue=joint(head,.16,-.01,0);for(const d of[-1,1])part(new THREE.BoxGeometry(.11,.008,.008),'#d8242c',tongue,.055,0,d*.012).rotation.y=-d*.25;
    return(a,t)=>{const s=pace(t,a),up=a.rear||0;
      segs.forEach((q,i)=>{q.position.z=Math.sin(t*4-i*.75)*.075*Math.min(1,i/3);q.position.y=.07+(i<5?up*(5-i)*.085:0)});
      head.position.set(.12+(a.lunge||0)*.45,.09+up*.46-(a.lunge||0)*.22,0);head.rotation.z=up*.25-(a.lunge||0)*.3;
      tongue.visible=Math.sin(t*9+a.phase)>0||up>.3;return s}},
  eagle(g){const dark='#4a2e1c',mid='#6b4528';
    blob(dark,g,0,0,0,.36,.14,.14);blob('#f1e9d8',g,.37,.07,0,.12,.1,.1);cone('#f2b52a',g,.045,.16,.52,.045,0,-1.9);eyes(g,.43,.1,.08,.02);
    const tail=part(new THREE.ConeGeometry(.17,.34,4),'#f1e9d8',g,-.45,0,0);tail.rotation.z=-1.57;tail.scale.z=1.6;tail.scale.x=.25;
    const shape=pts=>{const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(p=>s.lineTo(p[0],p[1]));return new THREE.ShapeGeometry(s).rotateX(Math.PI/2)};
    const inner=shape([[.18,0],[.14,.6],[-.24,.6],[-.2,0]]),outer=shape([[.14,0],[.02,.62],[-.06,.5],[-.12,.66],[-.16,.46],[-.25,.56],[-.24,0]]);
    const wings=[-1,1].map(d=>{const sh=joint(g,0,.04,d*.08),half=(geo,c,p)=>{const m=part(geo,c,p);m.material.side=THREE.DoubleSide;m.scale.z=d;return m};
      half(inner,mid,sh);const el=joint(sh,0,0,d*.6);half(outer,dark,el);return{sh,el,d}});
    const feet=joint(g,0,-.1,0);for(const d of[-.07,.07]){bar('#f2b52a',feet,.02,.02,.17,0,0,d);blob('#f2b52a',feet,.05,-.17,d,.08,.02,.04)}
    return(a,t)=>{const T=34,k=(t+a.phase*T)%T;
      // circle, glide down to the perch, sit, take off again
      const sit=smooth((k-20)/4)*(1-smooth((k-29)/3)),u=t*a.speed+a.phase*6.28;
      const cx=a.x0+Math.cos(u)*a.radius,cy=a.y+Math.sin(u*2.3)*.4,cz=a.z+Math.sin(u)*a.radius*.45;
      const p=a.perch||[a.x0,a.y,a.z];
      g.position.set(cx+(p[0]-cx)*sit,cy+(p[1]+.27-cy)*sit,cz+(p[2]-cz)*sit);
      const heading=Math.atan2(-Math.cos(u)*.45,-Math.sin(u));
      g.rotation.set(0,sit>.98?-1.1:heading,sit>.02&&sit<.98?.3:0);
      const flying=sit<.98,flap=flying?(Math.sin(t*.7+a.phase*9)>.1||sit>.05?Math.sin(t*7+a.phase)*.62:.09):0;
      for(const w of wings){w.sh.rotation.x=-w.d*(flying?flap:-1.3);w.sh.rotation.y=flying?0:w.d*1.15;w.el.rotation.x=-w.d*(flying?flap*.7:-.2)}
      feet.visible=sit>.3;return null}}
};

// add(type, world, options): x0..x1 is the stretch it patrols, y its ground height, z its depth
function add(type,world,o){const root=new THREE.Group();root.userData.color=o.color;world.add(root);
  const a=Object.assign({id:type+':'+list.length,type,root,held:false,x0:0,x1:0,y:0,z:-3,speed:.6,rest:5,phase:list.length*1.73%1*11,scale:1},o);
  a.pose=make[type](root);TwinTrekCharacter.weld(root);root.scale.setScalar(a.scale);list.push(a);return a}
function update(t,camX){for(const a of list){
  const near=Math.abs((a.x0+a.x1)/2-camX)<Math.abs(a.x1-a.x0)/2+(a.type==='eagle'?55:36);a.root.visible=near;
  if(!near||a.held)continue;const s=a.pose(a,t);
  if(s){const y=a.heightAt?a.heightAt(s.x):a.y;a.root.position.set(s.x,y,a.z);a.root.rotation.y=s.ry}}}
return{list,add,update,clear(){list.length=0}};
})();
