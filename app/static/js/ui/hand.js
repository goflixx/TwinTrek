// Take a bag item in your hand, put it down anywhere, pick it up again. Synced for both players.
const Items=(()=>{
const defs={},spawns=[],got={},taken=new Set();
const label=k=>defs[k].icon+' '+defs[k].name;
const WALL=251,drops=[];
let hold=null,friend=null,mine3d=null,pal3d=null,auto=false,seq=0;
const ICON={apple:'🍎',ladder:'🪜'};
Bag.add(()=>Object.keys(got).filter(k=>got[k]>0).map(k=>label(k)+(got[k]>1?' ×'+got[k]:'')));
// a ladder that is lying on the ground is not in the bag
Bag.hide(i=>i.startsWith(ICON.ladder)&&drops.some(d=>d.kind==='ladder'&&d.by===me));
const say=t=>{const d=document.createElement('div');d.textContent=t;d.style.cssText='position:fixed;top:30%;left:0;right:0;z-index:99;text-align:center;font:700 18px system-ui;color:#fff;text-shadow:0 2px 8px #000;pointer-events:none';document.body.append(d);setTimeout(()=>d.remove(),1800)};
const btn=document.createElement('button');
btn.style.cssText='position:fixed;left:100px;bottom:158px;z-index:51;width:auto;min-width:0;margin:0;padding:8px 14px;border-radius:18px;border:1px solid #fff8;background:rgba(13,30,39,.8);color:#fff;font:700 13px system-ui';
btn.hidden=true;document.body.append(btn);
function model(kind){if(defs[kind]?.model)return defs[kind].model();const g=new THREE.Group();
  const add=(geo,c,x,y)=>{const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:c,roughness:.6}));m.position.set(x,y,0);m.castShadow=true;g.add(m)};
  if(defs[kind]){add(new THREE.BoxGeometry(.24,.24,.24),defs[kind].color||'#ffd45a',0,.14)}
  else if(kind==='apple'){add(new THREE.SphereGeometry(.14,20,16),'#c81e24',0,.14);add(new THREE.CylinderGeometry(.012,.012,.09,6),'#5a3418',0,.3)}
  else{for(const x of[-.18,.18])add(new THREE.BoxGeometry(.06,1.1,.06),'#8a5c30',x,.55);for(let y=.15;y<1.05;y+=.22)add(new THREE.BoxGeometry(.36,.05,.05),'#9a6a34',0,y)}
  return g}
const show=(d)=>{d.mesh=model(d.kind);d.mesh.position.set(d.x,d.y,.25);world.add(d.mesh)};
function setHold(kind){hold=kind;if(mine3d)world.remove(mine3d);mine3d=null;
  // the desert map already draws the apple in your hand
  if(kind&&!(kind==='apple'&&level===3)){mine3d=model(kind);world.add(mine3d)}
  btn.hidden=!kind;btn.textContent='⬇ Put down '+(defs[kind]?.icon||ICON[kind]||'');send({t:'hold',level,kind})}
function friendHold(kind){friend=kind;if(pal3d)world.remove(pal3d);pal3d=null;if(kind){pal3d=model(kind);world.add(pal3d)}}
document.addEventListener('click',e=>{const it=e.target.closest('[data-item]');if(!it||auto)return;
  const text=it.dataset.item,kind=text.startsWith(ICON.apple)?'apple':text.startsWith(ICON.ladder)?'ladder':Object.keys(defs).find(k=>text===label(k)||text.startsWith(label(k)+' ×'));
  if(kind)setHold(hold===kind?null:kind)},true);
btn.onclick=()=>{if(!playing||!hold)return;
  if(!P.on)return say('Stand on the ground first');
  const d={id:me+'-'+(++seq)+'-'+Date.now(),by:me,kind:hold,x:P.x+P.face*.7,y:P.y};
  if(defs[d.kind]){got[d.kind]--;Bag.show()}
  if(d.kind==='apple'){
    if(window.TwinTrekFeed?.held){const el=document.querySelector('[data-item^="'+ICON.apple+'"]');if(el){auto=true;el.click();auto=false}}
    S.apples=Math.max(0,(S.apples||0)-1);save();Bag.show()}
  drops.push(d);show(d);send({t:'drop',level,d:{id:d.id,by:d.by,kind:d.kind,x:d.x,y:d.y}});setHold(null);sfx('box')};
const near=()=>drops.find(d=>(d.by===me||d.by<0)&&Math.abs(d.x-P.x)<1&&Math.abs(d.y-P.y)<1);
const oldAct=act;act=function(){
  if(playing&&freeze<=0){const d=near();
    if(d){if(defs[d.kind]){if(!got[d.kind]&&Bag.full())return say('Your bag is full');got[d.kind]=(got[d.kind]||0)+1;Bag.show()}
      if(d.by<0)taken.add(d.id);
      if(d.kind==='apple'){if(!(S.apples>0)&&Bag.full())return say('Your bag is full');S.apples=(S.apples||0)+1;save();Bag.show()}
      world.remove(d.mesh);drops.splice(drops.indexOf(d),1);send({t:'pick',level,id:d.id});sfx('button');return say((defs[d.kind]?.icon||ICON[d.kind])+' In your bag')}
    if(level===3&&P.x>WALL-2.4){
      if(drops.some(d=>d.kind==='ladder'&&d.by===me))return say('Pick up your ladder first');
      if(hold==='ladder')setHold(null)}}
  oldAct()};
const give=()=>{const n=drops.filter(d=>d.kind==='apple'&&d.by===me).length;if(n){S.apples=(S.apples||0)+n;save()}drops.length=0};
addEventListener('pagehide',give);
const oldBuild=build;build=function(n){give();hold=friend=mine3d=pal3d=null;btn.hidden=true;oldBuild(n);
  for(const k in got)delete got[k];taken.clear();
  spawns.filter(s=>s.level===level).forEach(s=>{const d={...s};drops.push(d);show(d)})};
const oldLink=connect;connect=function(...a){oldLink(...a);ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(m.t==='back'){send({t:'hold',level,kind:hold});taken.forEach(id=>send({t:'pick',level,id}));drops.filter(d=>d.by===me).forEach(({mesh,...d})=>send({t:'drop',level,d}))}
  if(m.level!==level)return;
  if(m.t==='hold')friendHold(m.kind);
  else if(m.t==='drop'&&!drops.some(d=>d.id===m.d.id)){const d={...m.d};drops.push(d);show(d);friendHold(null)}
  else if(m.t==='pick'){if(String(m.id).startsWith('s'))taken.add(m.id);const i=drops.findIndex(d=>d.id===m.id);if(i>=0){world.remove(drops[i].mesh);drops.splice(i,1)}}})};
const at=new THREE.Vector3();
(function frame(){requestAnimationFrame(frame);
  [[mine3d,me],[pal3d,1-me]].forEach(([o,i])=>{if(!o)return;const h=kids[i]?.limbs[2].fingers;if(!h)return;
    h.updateWorldMatrix(true,false);h.getWorldPosition(at);o.position.set(at.x,at.y-(o.children.length>2?.5:.14),at.z+.12)})})();
return{
  define:(id,info)=>{defs[id]=info},
  // map: 1 village, 2 jungle, 3 city, 4 desert
  put:(map,kind,x,y=0)=>spawns.push({id:'s'+spawns.length,by:-1,kind,level:map-1,x,y})};
})();
