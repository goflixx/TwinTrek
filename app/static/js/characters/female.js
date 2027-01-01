window.TwinTrekFemaleCharacter = {
  shirt: '#e8285f',
  hair: '#33170b',
  pants: '#e8ad80',
  shin: '#e8ad80',
  bag: '#7a3fb0',
  lowerPart: 'shirt',
  lowerTop: .19,
  lowerBottom: .42,
  lowerHeight: .42,
  lowerY: .74,
  lowerColor: 'shirt',
  iris: '#7a3a16',
  jaw: .13,
  lash: .012,
  brow: .0095,
  lip: '#bd4f5e',
  lipLight: '#d5707a',
  lipHighlight: '#e38e9b',
  shoes: '#d8202c',
  shoeBase: false,
  decorateEye({arc,skinZ,d,e}) {
    for (const [x,y,i] of [[.05,.024,0],[.04,.037,1],[.027,.045,2]]) {
      arc([
        [d*x,y,skinZ(d*(.104+x),1.688+y)+.008],
        [d*(x+.011),y+.005,skinZ(d*(.115+x),1.693+y)+.014],
        [d*(x+.018-i*.002),y+.015,skinZ(d*(.122+x),1.703+y)+.012]
      ],.0026,'#1d0e09',e);
    }
  },
  buildHair({head,add,dome,box,THREE,hair,cap}) {
    dome(.284,3.1416,3.1416,1.1,1.05).userData.hair=0;
    dome(.288,0,6.2832,0,1.15).rotation.x=-.3;
    head.children.forEach(m => {
      if (m.geometry&&m.geometry.parameters&&(m.geometry.parameters.radius===.288)) m.userData.hair=0;
    });
    const V=q=>new THREE.Vector3(...q),light='#44210f';
    const lock=(pts,r,n)=>{
      // under a hat the hair stays inside it
      if(cap)pts=pts.map(([x,y,z])=>{if(y<=.36)return[x,y,z];const f=Math.min(1,.265/(Math.hypot(x,z)||1));return[x*f,.36+(y-.36)*.25,z*f]});
      const line=new THREE.CubicBezierCurve3(...pts.map(V)),g=new THREE.TubeGeometry(line,16,r,8),p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const t=Math.floor(i/9)/16,c=line.getPointAt(t),f=1-t*t*t*.92;
        p.setXYZ(i,c.x+(p.getX(i)-c.x)*f,c.y+(p.getY(i)-c.y)*f,c.z+(p.getZ(i)-c.z)*f);
      }
      g.computeVertexNormals();
      add(g,n%3?hair:light,0,0,0,head).userData.hair=1;
    };
    if(!cap)for(let i=0;i<7;i++)lock([[-.09,.57,.1],[.02+i*.01,.61-i*.008,.29-i*.008],[.21,.51-i*.022,.28-i*.014],[.28,.37-i*.026,.18-i*.022]],.046,i);
    if(!cap)for(let i=0;i<4;i++)lock([[-.1,.57,.1],[-.2,.57-i*.012,.23-i*.035],[-.3,.45,.19-i*.05],[-.29,.25-i*.03,.13-i*.05]],.047,i+1);
    [-1,1].forEach(d=>lock([[d*.26,.42,.1],[d*.35,.2,.17],[d*.23,.02,.2],[d*.32,-.15,.13]],.042,1));
    for(let i=0;i<17;i++){
      const q=Math.PI*(.56+i*.88/16),x=Math.sin(q)*.29,z=Math.cos(q)*.29;
      lock([[x*.25,.55,z*.25],[x*1.2,.46,z*1.2],[x*.92,.08,z*1.02-.02],[x*1.25,-.24-(i%3)*.04,z*1.08]],.078,i);
    }
    // fine highlight strands, so the hair reads as hair and not as tubes
    for(let i=0;i<30;i++){const q=Math.PI*(.5+i/29),x=Math.sin(q)*.305,z=Math.cos(q)*.305;
      lock([[x*.3,.566,z*.3],[x*1.17,.47,z*1.17],[x*.97,.09,z*1.08-.02],[x*1.24,-.2-(i*7%5)*.034,z*1.13]],.012+(i%3)*.003,i)}
    [-1,1].forEach(d=>{for(let i=0;i<3;i++)lock([[d*(.245+i*.012),.44,.14-i*.03],[d*(.34+i*.008),.2,.17-i*.03],[d*(.25+i*.02),0,.2-i*.03],[d*(.3+i*.015),-.2+i*.03,.15-i*.03]],.013,i)});
    const clip=new THREE.Group();clip.visible=!cap;clip.position.set(.24,.47,.19);clip.rotation.set(0,.7,-.3);head.add(clip);
    for(let i=0;i<5;i++)add(ball(.033),'#ff5c9e',Math.cos(i*1.2566)*.038,Math.sin(i*1.2566)*.038,0,clip).scale.z=.5;
    add(ball(.022),'#ffd45a',0,0,.018,clip);
  }
};
