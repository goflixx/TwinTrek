window.TwinTrekMaleCharacter = {
  shirt: '#2f86e0',
  hair: '#1c1a1e',
  pants: '#46648c',
  shin: '#46648c',
  bag: '#e8a21a',
  lowerPart: 'pants',
  lowerTop: .2,
  lowerBottom: .21,
  lowerHeight: .2,
  lowerY: .76,
  lowerColor: 'pants',
  iris: '#7a3f18',
  jaw: .1,
  lash: .008,
  brow: .0128,
  lip: '#c97a62',
  lipLight: '#d8907a',
  lipHighlight: '#d68f83',
  shoes: '#a8342e',
  shoeBase: true,
  decorateEye() {},
  // Messy layered hair: long pointed blades from the crown, ragged bangs, flicked ends and a shine band.
  // Under a hat the top spikes are left out and only the bangs, sides and nape show.
  buildHair({head,add,THREE,hair,cap}) {
    const V=(x,y,z)=>new THREE.Vector3(x,y,z),mid=V(0,.268,-.006);
    // a point on the head: a = direction round it (0 is the face), t = angle down from the crown
    const P=(a,t,lift)=>V(Math.sin(t)*Math.sin(a)*(.277+lift),.268+Math.cos(t)*(.277+lift)*1.06,Math.sin(t)*Math.cos(a)*(.277+lift)-.006);
    const build=(pos,uv,ix,col,shine)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
      const m=add(g,col,0,0,0,head);if(!shine)m.userData.hair=1;m.material.side=THREE.DoubleSide;return m;};
    {const A=128,R=32,pos=[],uv=[],ix=[],line=[[0,.86],[.6,.9],[1.05,1.2],[1.3,1.58],[1.48,1.38],[1.8,1.6],[2.2,2.05],[3.1416,2.16]];
      const edge=a=>{const x=Math.abs(a),i=Math.max(1,line.findIndex(q=>q[0]>=x)),[x0,y0]=line[i-1],[x1,y1]=line[i],f=(x-x0)/(x1-x0);return y0+(y1-y0)*f*f*(3-2*f);};
      for(let j=0;j<=R;j++)for(let i=0;i<=A;i++){const a=i/A*6.2832-3.1416,u=j/R,q=P(a,u*edge(a),cap?.008:.018*Math.sqrt(1-Math.pow(u,4)));pos.push(q.x,q.y,q.z);uv.push(i/A*6,1-u);}
      for(let j=0;j<R;j++)for(let i=0;i<A;i++){const p=j*(A+1)+i,q=p+A+1;ix.push(p,q,p+1,p+1,q,q+1);}
      build(pos,uv,ix,hair);}
    // one blade of hair: wide near the root, ending in a sharp point
    const blade=(pts,w,col,shine)=>{const c=new THREE.CatmullRomCurve3(pts),S=14,K=6,pos=[],uv=[],ix=[];
      for(let i=0;i<=S;i++){const s=i/S,o=c.getPoint(s),T=c.getTangent(s),N=o.clone().sub(mid);N.addScaledVector(T,-N.dot(T)).normalize();
        const B=T.clone().cross(N).normalize(),f=shine?Math.sin(Math.PI*s)+.02:Math.pow(1-s,.75)*Math.min(1,.45+s*2.2)+.004;
        for(let k=0;k<=K;k++){const q=k/K*6.2832,v=o.clone().addScaledVector(B,Math.cos(q)*w*f).addScaledVector(N,Math.sin(q)*w*f*.28);pos.push(v.x,v.y,v.z);uv.push(s*1.5,k/K*.6);}}
      for(let i=0;i<S;i++)for(let k=0;k<K;k++){const a=i*(K+1)+k,b=a+K+1;ix.push(a,a+1,b,a+1,b+1,b);}
      return build(pos,uv,ix,col,shine);};
    const shade=['#1c1a1e','#29272d','#121114','#222026'],path=list=>list.map(([a,t,l])=>P(a,t,l));
    let n=13;const rnd=()=>(n=n*16807%2147483647)/2147483647;
    // back and sides, two layers with flicked ends
    for(let layer=0;layer<2;layer++)for(let i=0;i<22;i++){const f=(i+layer*.5)/21.5,a=1.18+f*3.92,back=1-Math.min(1,Math.abs(a-3.1416)/1.9);
      const end=(layer?1.6:1.92)+back*.3+rnd()*.2,start=cap?.85:.12+layer*.25,flick=(rnd()-.5)*.34;
      blade(path([[a-flick*.4,start,.012],[a,start+(end-start)*.45,cap?.022:.052-layer*.008],[a+flick*.4,end-.28,.034],[a+flick,end,.07+rnd()*.025]]),.058+rnd()*.012,shade[(i+layer)%4]);}
    // sideburn points in front of the ears
    for(const d of[-1,1])for(let i=0;i<3;i++)blade(path([[d*(1.0+i*.09),.8,.016],[d*(1.06+i*.1),1.2,.04],[d*(1.08+i*.12),1.5+i*.06,.03],[d*(1.03+i*.15),1.72+i*.08,.045]]),.036,shade[i]);
    // long swooping bangs: tip direction, tip height, root direction
    [[-1.14,1.74,-.7],[-.92,1.5,-.2],[-.74,1.32,-.9],[-.56,1.43,.1],[-.36,1.22,-.55],[-.2,1.38,.35],[.03,1.2,-.4],[.13,1.47,.5],[.38,1.21,0],[.58,1.38,.8],[.8,1.33,.3],[.98,1.55,.85],[1.16,1.78,.8]]
      .forEach(([tip,end,root],i)=>{if(cap)end=Math.max(1.06,end-.12);
        const pts=path([[root,cap?.62:.2,cap?.008:.028],[root*.55+tip*.45,cap?.82:.56,cap?.028:.083],[tip*.9+root*.1,end-.22,cap?.04:.064],[tip,end,.043]]),w=.066+(i%3)*.009;
        blade(pts,w,shade[i%4]);
        if(!cap&&i%2===0){   // a sharp patch of light on this lock
          const c=new THREE.CatmullRomCurve3(pts),from=.24+(i%3)*.04,q=[0,.13,.28].map(d=>{const v=c.getPoint(from+d);return v.addScaledVector(v.clone().sub(mid).normalize(),w*.24)});
          blade(q,.023+(i%4)*.003,'#b4b8c4',true);}});
    if(cap)return;
    // loose spikes on top, and one stray tuft
    for(let i=0;i<20;i++){const a=i/20*6.2832+rnd()*.25,t=.55+rnd()*.6;
      blade(path([[a-.5,.1,.03],[a-.2,t*.5,.092],[a,t,.095],[a+.22,t+.28,.115+rnd()*.04]]),.054,shade[i%4]);}
    blade([P(2.6,.22,.03),P(2.9,.05,.11),P(.2,.1,.175),P(.6,.3,.19)],.028,shade[1]);
    blade([P(2.8,.25,.04),P(3.1,.1,.11),P(-.3,.06,.16),P(-.8,.2,.17)],.021,shade[0]);
  }
};
