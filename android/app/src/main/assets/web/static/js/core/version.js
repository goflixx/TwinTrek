// the version this page was loaded with
let have=new URL(document.currentScript.src).searchParams.get('v'),later=null,latest=null;
async function checkUpdate(){
  try{latest=(await (await fetch('/version',{cache:'no-store'})).json()).v}catch{return}
  if(!have)have=latest;
  document.getElementById('update').hidden=latest===have||latest===later}
document.getElementById('up-now').onclick=()=>location.reload();
document.getElementById('up-later').onclick=()=>{later=latest;document.getElementById('update').hidden=true};
checkUpdate();setInterval(()=>{if(!document.hidden)checkUpdate()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});
// developer mode: loaded after the game files above
const devScript=document.createElement('script');devScript.src='/static/js/mechanics/devmode.js'+(have?'?v='+have:'');document.body.append(devScript);
