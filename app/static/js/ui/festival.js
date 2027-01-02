// Festival decorations: slow falling pieces on the home screen and profile,
// and a small decoration on the profile picture and the logo.
(()=>{
// ===== EDIT DATES HERE =====
// 'MM-DD' repeats every year. 'YYYY-MM-DD' is for festivals whose date moves: add next year's when known.
const FESTIVALS=[
  // name        first day     last day      falling      colours                                  decoration
  ['newyear',   '12-31',      '01-03',      'confetti', ['#ff5b6e','#ffd34d','#4fd1ff','#7ee081'], '🎉'],
  ['pongal',    '2027-01-13', '2027-01-16', 'petal',    ['#ffb422','#ff7a1a','#ffe27a'],           '🌾'],
  ['eid',       '2027-03-09', '2027-03-11', 'star',     ['#ffe9a8','#ffffff','#ffd34d'],           '🌙'],
  ['holi',      '2027-03-21', '2027-03-23', 'dot',      ['#ff4fa0','#ffd000','#33c7ff','#6fdc4a','#a66bff'], '🎨'],
  ['onam',      '2027-09-11', '2027-09-13', 'petal',    ['#ffd000','#ff7a1a','#ffffff','#e8443a'], '🌼'],
  ['diwali',    '2027-10-26', '2027-10-31', 'spark',    ['#ffd34d','#ff9a1f','#fff3c4'],           '🪔'],
  ['christmas', '12-20',      '12-30',      'snow',     ['#ffffff','#dff1ff'],                     'cap'],
];
const HOW_MANY=28;   // pieces on screen
const SPEED=1;       // 0.5 is slower, 2 is faster

const now=new Date(),two=n=>String(n).padStart(2,'0');
const year=String(now.getFullYear()),day=two(now.getMonth()+1)+'-'+two(now.getDate());
const on=([,from,to])=>{const d=from.length>5?year+'-'+day:day;return from<=to?d>=from&&d<=to:d>=from||d<=to};
// add ?festival=diwali to the web link to preview any of them
const ask=new URLSearchParams(location.search).get('festival');
const fest=FESTIVALS.find(f=>ask?f[0]===ask:on(f));
if(!fest)return;
const [,,,shape,colours,mark]=fest;

// decoration on the logo and the profile picture
const art=mark==='cap'
  ?'<path d="M14 72C22 30 52 12 86 34L74 44C70 40 66 40 64 44L76 72Z" fill="#d8232f"/><rect x="8" y="66" width="74" height="18" rx="9" fill="#fff"/><circle cx="87" cy="38" r="11" fill="#fff"/>'
  :`<text x="50" y="78" font-size="76" text-anchor="middle">${mark}</text>`;
$('aTitle')?.insertAdjacentHTML('beforeend',`<svg x="615" y="55" width="105" height="105" viewBox="0 0 100 100" overflow="visible">${art}</svg>`);
$('aProf')?.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 100 100" style="position:absolute;left:0;top:-14%;width:20%;overflow:visible;pointer-events:none;transform:rotate(-14deg)">${art}</svg>`);

if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const cv=document.createElement('canvas'),g=cv.getContext('2d');
cv.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:25';
const piece=(p,top)=>Object.assign(p,{x:Math.random(),y:top?-.05:Math.random(),s:3+Math.random()*4,v:.025+Math.random()*.035,
  w:Math.random()*7,c:colours[Math.random()*colours.length|0]});
const pieces=Array.from({length:HOW_MANY},()=>piece({}));
function draw(p,x,y,t){const s=p.s;g.save();g.translate(x,y);g.fillStyle=g.strokeStyle=p.c;
  if(shape==='snow'){g.globalAlpha=.85;g.beginPath();g.arc(0,0,s*.7,0,7);g.fill()}
  else if(shape==='dot'){g.globalAlpha=.6;g.beginPath();g.arc(0,0,s*1.2,0,7);g.fill()}
  else if(shape==='spark'){g.globalAlpha=.25;g.beginPath();g.arc(0,0,s*1.8,0,7);g.fill();g.globalAlpha=.6+.4*Math.sin(t*4+p.w*5);
    g.beginPath();for(let i=0;i<8;i++){const r=i%2?s*.35:s*1.3,a=i*Math.PI/4;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill()}
  else if(shape==='star'){g.rotate(p.w);g.beginPath();for(let i=0;i<10;i++){const r=i%2?s*.6:s*1.4,a=i*Math.PI/5;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill()}
  else{g.rotate(t+p.w);g.scale(1,Math.abs(Math.cos(t*1.5+p.w))*.8+.2);
    if(shape==='petal'){g.beginPath();g.ellipse(0,0,s*1.5,s*.8,0,0,7);g.fill()}else g.fillRect(-s,-s*.6,s*2,s*1.2)}
  g.restore()}
let last=0;
function fall(ms){requestAnimationFrame(fall);if(ms-last<32)return;const step=Math.min(ms-last,100)/1000;last=ms;
  const profile=$('prof').open,home=!!$('art')?.getClientRects().length&&$('shop').hidden&&!document.querySelector('dialog[open]');
  cv.hidden=!profile&&!home;if(cv.hidden)return;
  const host=profile?$('prof'):document.body;if(cv.parentNode!==host)host.append(cv);   // the profile sits above the page
  const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;
  if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
  g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
  for(const p of pieces){p.y+=p.v*SPEED*step;if(p.y>1.05)piece(p,true);
    draw(p,p.x*w+Math.sin(ms/1400+p.w)*18,p.y*h,ms/1000)}}
requestAnimationFrame(fall);
})();
