// The bag, on every map. 2 slots are free; each extra slot costs 100, 150, 200... coins.
const Bag=(()=>{
const FREE=2,sources=[],info=[];
const slots=()=>Math.max(FREE,S.slots||FREE);
const price=()=>100+50*(slots()-FREE);
const items=()=>sources.flatMap(f=>f());
// bottom left, just above the left and right arrows
const ui=document.createElement('div');ui.style.cssText='position:fixed;z-index:50;display:flex;flex-direction:column-reverse;align-items:flex-start;gap:6px;font:600 11px system-ui;color:#fff;pointer-events:none';ui.hidden=true;
const plain='min-width:0;width:auto;margin:0;box-shadow:none;background:rgba(13,30,39,.7);color:#fff;border:1px solid #ffffff66;pointer-events:auto;';
ui.innerHTML='<button aria-label="Bag" style="'+plain+'width:56px;height:56px;padding:0;border-radius:50%;font-size:28px;line-height:54px">🎒</button><div hidden style="padding:8px;border-radius:12px;background:rgba(13,30,39,.85);pointer-events:auto;max-height:45vh;overflow:auto"></div>';
document.body.append(ui);const[btn,list]=ui.children;
function place(){
  const l=document.getElementById('l').getBoundingClientRect(),r=document.getElementById('r').getBoundingClientRect();
  if(!l.width)return;
  ui.style.left=Math.max(8,(l.left+r.right)/2-58)+'px';ui.style.bottom=(innerHeight-l.top+28)+'px';
}
const box=item=>{
  const at=item?item.indexOf(' '):-1;
  return '<div style="width:62px;height:62px;box-sizing:border-box;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px '+(item?'solid #ffffffaa':'dashed #ffffff55')+'">'+
    (item?'<span style="font-size:28px;line-height:1.2">'+item.slice(0,at)+'</span><span style="font-size:11px">'+item.slice(at+1)+'</span>':'')+'</div>';
};
function show(note){
  const have=items(),n=slots(),extra=info.map(f=>f()).filter(Boolean);
  list.innerHTML=extra.map(t=>'<div style="margin-bottom:6px">'+t+'</div>').join('')+
    '<div style="display:grid;grid-template-columns:repeat('+Math.min(n,4)+',62px);gap:6px">'+Array.from({length:n},(_,i)=>box(have[i])).join('')+'</div>'+
    '<button data-buy="1" style="'+plain+'display:block;margin:6px auto 0;padding:3px 8px;border-radius:8px;font:600 11px system-ui">+1 slot · 🪙 '+price()+'</button>'+
    (note?'<div style="margin-top:4px;text-align:center">'+note+'</div>':'');
}
function buy(){
  const cost=price();
  if(S.coins<cost)return show('You need '+(cost-S.coins)+' more coins');
  S.coins-=cost;S.add-=cost;S.slots=slots()+1;save();keep();sfx('coin');hud();show('Slot added');sync();
}
btn.onclick=()=>{list.hidden=!list.hidden;show()};
addEventListener('resize',place);
// a tap anywhere outside the bag closes it, including the game buttons
addEventListener('pointerdown',e=>{if(!ui.contains(e.target))list.hidden=true},true);
list.onclick=e=>{if(e.target.closest('[data-buy]'))buy()};
setInterval(()=>{ui.hidden=!playing;if(ui.hidden)list.hidden=true;else place()},300);
return{add:f=>sources.push(f),note:f=>info.push(f),full:()=>items().length>=slots(),show:()=>{if(!list.hidden)show()}};
})();
