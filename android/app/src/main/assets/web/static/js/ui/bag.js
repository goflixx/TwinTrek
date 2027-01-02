// The bag, on every map. 2 slots are free; each extra slot costs 100, 150, 200... coins.
const Bag=(()=>{
const FREE=2,sources=[],info=[],uses=[];
const slots=()=>Math.max(FREE,S.slots||FREE);
const price=()=>100+50*(slots()-FREE);
const hidden=[];
const items=()=>sources.flatMap(f=>f()).filter(i=>!hidden.some(h=>h(i)));
// bottom left, in its own fixed spot: moving the arrow buttons does not move it
const ui=document.createElement('div');ui.style.cssText='position:fixed;left:35px;bottom:148px;z-index:50;display:flex;flex-direction:column-reverse;align-items:flex-start;gap:6px;font:600 11px system-ui;color:#fff;pointer-events:none';ui.hidden=true;
const plain='min-width:0;width:auto;margin:0;box-shadow:none;background:rgba(13,30,39,.7);color:#fff;border:1px solid #ffffff66;pointer-events:auto;';
ui.innerHTML='<button aria-label="Bag" style="'+plain+'width:56px;height:56px;padding:0;border-radius:50%;font-size:28px;line-height:54px"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle"><path d="M5 11a7 7 0 0114 0v8a2 2 0 01-2 2H7a2 2 0 01-2-2zM9 5V4a2 2 0 012-2h2a2 2 0 012 2v1M8 21v-6h8v6M9 9h6"/></svg></button><div hidden style="padding:8px;border-radius:12px;background:rgba(13,30,39,.85);pointer-events:auto;max-height:45vh;overflow:auto"></div>';
document.body.append(ui);const[btn,list]=ui.children;
const box=item=>{
  const at=item?item.indexOf(' '):-1;
  return '<div '+(item?'data-item="'+item+'" ':'')+'style="width:62px;height:62px;box-sizing:border-box;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px '+(item?'solid #ffffffaa':'dashed #ffffff55')+'">'+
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
// a tap anywhere outside the bag closes it, including the game buttons
addEventListener('pointerdown',e=>{if(!ui.contains(e.target))list.hidden=true},true);
list.onclick=e=>{if(e.target.closest('[data-buy]'))return buy();
  const it=e.target.closest('[data-item]');if(it&&uses.some(f=>f(it.dataset.item)))list.hidden=true};
setInterval(()=>{if(document.hidden)return;const hide=!playing;if(ui.hidden!==hide){ui.hidden=hide;if(hide)list.hidden=true}},300);
return{add:f=>sources.push(f),hide:f=>hidden.push(f),use:f=>uses.push(f),note:f=>info.push(f),full:()=>items().length>=slots(),show:()=>{if(!list.hidden)show()}};
})();
