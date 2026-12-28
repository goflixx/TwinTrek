// The bag, on every map. 2 slots are free; each extra slot costs 100, 150, 200... coins.
const Bag=(()=>{
const FREE=2,sources=[],info=[];
const slots=()=>Math.max(FREE,S.slots||FREE);
const price=()=>100+50*(slots()-FREE);
const items=()=>sources.flatMap(f=>f());
const ui=document.createElement('div');ui.style.cssText='position:fixed;top:10px;right:128px;z-index:50;font:600 14px system-ui;color:#fff;text-align:right';ui.hidden=true;
ui.innerHTML='<button style="width:44px;height:44px;min-width:0;padding:0;margin:0;line-height:44px;border-radius:12px;border:1px solid #567;background:rgba(10,18,26,.8);font-size:22px">🎒</button><div hidden style="margin-top:6px;padding:10px 14px;border-radius:12px;background:rgba(10,18,26,.92);text-align:left;min-width:180px;line-height:1.9"></div>';
document.body.append(ui);const[btn,list]=ui.children;
function show(note){
  const have=items(),n=slots();
  list.innerHTML='<b>Your bag '+have.length+'/'+n+'</b><br>'+info.map(f=>f()).filter(Boolean).map(t=>t+'<br>').join('')+Array.from({length:n},(_,i)=>have[i]||'▫️ Empty').join('<br>')+
    '<br><button data-buy="1" style="margin:4px 0 0;padding:6px 10px;min-width:0">+1 slot · 🪙 '+price()+'</button>'+(note?'<br>'+note:'');
}
function buy(){
  const cost=price();
  if(S.coins<cost)return show('You need '+(cost-S.coins)+' more coins');
  S.coins-=cost;S.add-=cost;S.slots=slots()+1;save();keep();sfx('coin');hud();show('Slot added');sync();
}
btn.onclick=()=>{list.hidden=!list.hidden;show()};
list.onclick=e=>{if(e.target.closest('[data-buy]'))buy()};
setInterval(()=>{ui.hidden=!playing;if(ui.hidden)list.hidden=true},300);
return{add:f=>sources.push(f),note:f=>info.push(f),full:()=>items().length>=slots(),show:()=>{if(!list.hidden)show()}};
})();
