// Play -> choose Online or Offline -> maps
(()=>{
const pine=(x,y,s)=>`<path d="M${x} ${y-90*s}l${22*s} ${38*s}h${-10*s}l${20*s} ${32*s}h${-12*s}l${18*s} ${30*s}h${-76*s}l${18*s} ${-30*s}h${-12*s}l${20*s} ${-32*s}h${-10*s}z"/>`;
const scene=`<svg class="land" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<circle cx="940" cy="150" r="62" fill="#fff2c4"/><path d="M0 390Q200 270 420 370T820 340T1200 350V600H0Z" fill="#46688a"/>
<path d="M0 450Q260 370 520 450T1200 420V600H0Z" fill="#2c5a52"/>
<g fill="#173a32">${[30,85,150,215,980,1050,1110,1175].map((x,i)=>pine(x,500+i%3*25,1.2+i%2*.5)).join('')}</g>
<path d="M0 520Q300 480 600 525T1200 505V600H0Z" fill="#1d3d24"/></svg>`;
const lamps=[[6,14],[14,44],[88,12],[94,40],[78,6],[24,5]].map(([x,y],i)=>`<i class="lamp" style="left:${x}%;top:${y}%;animation-delay:-${i*.7}s"></i>`).join('');
const scr=document.createElement('div');scr.id='modeScr';scr.hidden=true;
scr.innerHTML=`${scene}${lamps}<div class="board" role="dialog" aria-labelledby="modeH"><h2 id="modeH">How do you want to play?</h2>
<div class="modes">
<div><button data-mode="online"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="7" r="4"/><circle cx="17" cy="9" r="3"/><path d="M1 21c0-5 3-8 7-8s7 3 7 8zm15 0c0-3-1-5-2-6.500 1-.8 2-1 3-1 3.500 0 6 2.500 6 7.500z"/></svg>Online</button><p>Team up with a friend or meet a new partner.</p></div>
<div><button data-mode="offline"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 6h10a6 6 0 016 6c0 7-4 8-6 4H7c-2 4-6 3-6-4a6 6 0 016-6zm0 2v2H5v2h2v2h2v-2h2v-2H9V8zm9 1a1.500 1.500 0 100 3 1.500 1.500 0 000-3z" fill-rule="evenodd"/></svg>Offline</button><p>Play solo and guide both characters yourself.</p></div>
</div></div><button id="modeBack">Back</button>`;
document.body.append(scr);
document.head.insertAdjacentHTML('beforeend',`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&display=swap"><style>
#modeScr{position:fixed;inset:0;z-index:7;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:3vh;padding:12px;box-sizing:border-box;overflow:auto;background:linear-gradient(#152a5c,#4a6fa5 45%,#f4b27a 75%);font-family:'Baloo 2',sans-serif;text-align:center}
#modeScr[hidden]{display:none}
#modeScr .land{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
.lamp{position:fixed;width:18px;height:24px;border-radius:45% 45% 30% 30%;background:linear-gradient(#ffe9a8,#f5932f);box-shadow:0 0 22px 8px #ffb44766;animation:bob 4s ease-in-out infinite alternate}
@keyframes bob{to{transform:translateY(-14px)}}
#modeScr .board{position:relative;width:min(820px,100%);box-sizing:border-box;padding:clamp(16px,4vh,38px) 20px;border:12px solid #8a4f22;border-radius:30px;background:#fbe7bd;box-shadow:inset 0 0 0 3px #fbe7bd,inset 0 0 0 5px #c9873f,0 6px 0 #4a2710,0 18px 34px #0008}
#modeScr h2{margin:0 0 3vh;color:#5a2d12;font-size:clamp(20px,5.500vh,34px);font-weight:800}
#modeScr .modes{display:grid;grid-template-columns:1fr 1fr;gap:clamp(14px,4vw,48px)}
#modeScr p{margin:14px auto 0;max-width:24ch;color:#6d4020;font-size:clamp(13px,3.600vh,18px);font-weight:600;line-height:1.3}
#modeScr button{cursor:pointer;font-family:'Baloo 2',sans-serif;font-weight:800;border:0;color:#fff;transition:transform .12s}
#modeScr button:active{transform:translateY(3px)}#modeScr button:focus-visible{outline:3px solid #fff;outline-offset:6px}
#modeScr [data-mode]{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:clamp(10px,3.500vh,24px) 8px;border-radius:20px;font-size:clamp(22px,7vh,42px);text-shadow:0 2px 0 #0006;outline:2px dashed #ffe2a0aa;outline-offset:-8px}
#modeScr [data-mode=online]{background:linear-gradient(#4bb04a,#247a30);box-shadow:inset 0 2px 0 #ffffff40,0 6px 0 #154a1c,0 10px 16px #0005}
#modeScr [data-mode=offline]{background:linear-gradient(#ee8a26,#bd5712);box-shadow:inset 0 2px 0 #ffffff40,0 6px 0 #743308,0 10px 16px #0005}
#modeScr [data-mode] svg{width:1.100em;height:1.100em;fill:currentColor}
#modeScr [data-mode]:disabled{filter:grayscale(1);opacity:.6;cursor:not-allowed}
#modeBack{position:relative;padding:8px 52px;border-radius:16px;font-size:20px;background:linear-gradient(#9a5c2b,#6c3b16);box-shadow:inset 0 2px 0 #ffffff33,0 5px 0 #3b1e0a,0 8px 14px #0006}
@media(orientation:portrait){#modeScr .modes{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.lamp{animation:none}}
#playScr[data-mode=offline] :is(#pub,#create,.tools){display:none!important}
#playScr[data-mode=online] #solo{display:none}
#playScr[data-mode=offline] .actions{grid-template-columns:minmax(0,320px);justify-content:center}
#playScr[data-mode=online] .actions{grid-template-columns:repeat(2,1fr)}
/* compact cards */
#modeScr{gap:2.5vh}
#modeScr .board{width:min(560px,100%);padding:clamp(14px,3.500vh,26px) clamp(14px,3vw,28px);border-width:8px;border-radius:22px}
#modeScr h2{margin-bottom:clamp(12px,3vh,20px);font-size:clamp(18px,5vh,26px)}
#modeScr .modes{gap:clamp(12px,3vw,24px)}
#modeScr [data-mode]{gap:8px;width:min(190px,100%);min-height:48px;margin:0 auto;padding:8px 12px;border-radius:14px;font-size:clamp(18px,5vh,23px);outline:1px solid #ffffff40;outline-offset:-5px;text-shadow:0 1px 2px #0006}
#modeScr p{margin-top:12px;max-width:22ch;font-size:clamp(12px,3.300vh,15px)}
#modeBack{padding:6px 34px;border-radius:12px;font-size:16px}
</style>`);
// no internet: the browser says so, or the Android app opened its bundled copy
const noNet=()=>!navigator.onLine||!!window.__twintrekOffline;
const online=scr.querySelector('[data-mode=online]'),note=online.nextElementSibling,noteText=note.textContent;
const refresh=()=>{const off=noNet();online.disabled=off;note.textContent=off?'Needs internet. You can still play Offline.':noteText;
  $('msgBtn').style.visibility=off?'hidden':'';if(off&&$('playScr').dataset.mode)$('playScr').dataset.mode='offline'};
addEventListener('online',refresh);addEventListener('offline',refresh);
const show=on=>{if(on)refresh();scr.hidden=!on};
$('aPlay').onclick=()=>show(true);
$('modeBack').onclick=()=>show(false);
for(const b of scr.querySelectorAll('[data-mode]'))b.onclick=()=>{$('playScr').dataset.mode=b.dataset.mode;show(false);openPlay()};
// Back on the maps page returns to this choice (only for a real tap)
$('back').addEventListener('click',e=>{if(e.isTrusted&&$('playScr').dataset.mode)show(true)});
})();
