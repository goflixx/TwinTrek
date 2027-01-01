// Opening scene: the girl runs in from the left, the boy from the right; they meet, TwinTrek appears, they hug, then face you.
(() => {
  if (sessionStorage.getItem('tt-intro') && window.__introT == null) return;
  sessionStorage.setItem('tt-intro', '1');
  const box = document.createElement('div'), bg = document.createElement('canvas'), cv = document.createElement('canvas'), title = document.createElement('div');
  box.id = 'intro';
  box.style.cssText = 'position:fixed;inset:0;z-index:100;background:#0b1030;transition:opacity .6s;touch-action:none';
  bg.style.cssText = cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  title.innerHTML = 'Twin<span style="color:#ffb422">Trek</span>';
  title.style.cssText = "position:absolute;left:0;right:0;top:6%;text-align:center;font:900 clamp(44px,12vmin,110px) Cinzel,serif;color:#fff;opacity:0;text-shadow:0 4px 0 #7a3b12,0 0 30px #ffb42299";
  box.append(bg, cv, title); document.body.appendChild(box);
  let done = false;
  const end = () => { if (done) return; done = true; box.style.opacity = 0; setTimeout(() => { box.remove(); ren?.dispose(); }, 650); };
  box.onclick = end;
  let ren, sc, cam, team;
  try {
    ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    sc = new THREE.Scene(); cam = new THREE.PerspectiveCamera(24, 1, .1, 60);
    const sun = new THREE.DirectionalLight('#ffd29a', .8); sun.position.set(2, 4, 3);
    const rim = new THREE.DirectionalLight('#8fc4ff', .7); rim.position.set(-3, 2, -3);
    sc.add(new THREE.HemisphereLight('#cfe4ff', '#6b4a55', .85), sun, rim);
    team = [true, false].map(girl => {   // 0: girl from the left, 1: boy from the right
      const mine = (S.look.g === 'girl') === girl;
      const k = TwinTrekCharacter.createKid(girl, mine ? S.look : {}, sc);
      k.dust.forEach(d => sc.remove(d));
      for (const p of ['idle', 'ly', 'phase', 'vx', 'cheer', 'joy']) k[p] = 0;
      return k;
    });
  } catch (e) { box.remove(); return; }

  const clamp = v => Math.max(0, Math.min(1, v)), ease = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const mix = (a, b, u) => a + (b - a) * u, rnd = i => Math.abs(Math.sin(i * 91.7) * 43758.5) % 1;
  const g = bg.getContext('2d');
  function scenery(w, h, t) {
    const sky = g.createLinearGradient(0, 0, 0, h);
    [[0, '#0b1030'], [.35, '#3b2a6b'], [.6, '#c4567a'], [.74, '#ffb066'], [1, '#2a1c3a']].forEach(s => sky.addColorStop(...s));
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 110; i++) { g.globalAlpha = .35 + .65 * Math.abs(Math.sin(t * 2 + i)); g.fillStyle = '#fff'; g.fillRect(rnd(i) * w, rnd(i + 200) * h * .45, 2, 2); }
    g.globalAlpha = 1;
    const sx = w / 2, sy = h * .68, glow = g.createRadialGradient(sx, sy, 0, sx, sy, h * .45);
    glow.addColorStop(0, '#fff3c4'); glow.addColorStop(.18, '#ffd27acc'); glow.addColorStop(1, '#ff9a5a00');
    g.fillStyle = glow; g.fillRect(0, 0, w, h);
    [['#6a3f73', .66, .16], ['#47305f', .72, .11], ['#2b2148', .78, .07]].forEach(([c, base, amp], n) => {
      g.fillStyle = c; g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w + 12; x += 12) g.lineTo(x, h * (base - amp * Math.abs(Math.sin(x / w * (5 + n * 2) + n * 1.7)) - .012 * Math.sin(x / 23 + n)));
      g.lineTo(w, h); g.fill();
    });
    g.fillStyle = '#15102b';
    for (let i = 0; i < 46; i++) {
      const x = rnd(i + 7) * w, base = h * .83, s = h * (.035 + rnd(i + 3) * .07) * (Math.abs(x - sx) < w * .2 ? .5 : 1);
      for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x - s * (.4 - k * .08), base - s * k * .28); g.lineTo(x, base - s * (.55 + k * .28)); g.lineTo(x + s * (.4 - k * .08), base - s * k * .28); g.fill(); }
    }
    const ground = g.createLinearGradient(0, h * .8, 0, h); ground.addColorStop(0, '#2f2350'); ground.addColorStop(1, '#0d0a1c');
    g.fillStyle = ground; g.fillRect(0, h * .81, w, h * .19);
    for (let i = 0; i < 40; i++) {
      const x = (rnd(i + 50) * w + Math.sin(t + i) * 22) % w, y = h * (.5 + rnd(i + 80) * .45) + Math.cos(t * 1.4 + i) * 12;
      g.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 3 + i)); g.fillStyle = '#ffe98a'; g.shadowColor = '#ffd84a'; g.shadowBlur = 10;
      g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill();
    }
    g.globalAlpha = 1; g.shadowBlur = 0;
  }
  let t0, last;
  function frame(ms) {
    if (done) return;
    requestAnimationFrame(frame);
    t0 ??= ms; const t = window.__introT ?? (ms - t0) / 1000, dt = Math.min(.05, (ms - (last ?? ms)) / 1000); last = ms;
    const w = innerWidth, h = innerHeight, r = Math.min(devicePixelRatio || 1, 2);
    if (cv.width !== Math.floor(w * r) || cv.height !== Math.floor(h * r)) { ren.setPixelRatio(r); ren.setSize(w, h, false); bg.width = w; bg.height = h; cam.aspect = w / h; cam.updateProjectionMatrix(); }
    scenery(w, h, t);
    const dist = 7.6, half = Math.tan(cam.fov * Math.PI / 360) * dist * cam.aspect + .6;   // just outside the screen edge
    cam.position.set(0, 1.35, dist - .6 * ease(3.6, 4.8, t)); cam.lookAt(0, 1.3, 0);
    const meet = ease(2.5, 3, t), hug = ease(3.5, 4.1, t), front = ease(5, 5.7, t);
    team.forEach((k, i) => {
      const side = i ? 1 : -1, run = t < 2.5;
      k.vx = run ? 4.6 * (1 - ease(2, 2.5, t)) : 0; k.phase += dt * 12 * k.vx / 4.6;
      TwinTrekCharacter.pose(k, i, ms, run, false, false, 0, 0, 0, false);
      let x = mix(side * half, side * .42, ease(0, 2.5, t));
      x = mix(mix(x, side * .17, hug), side * .33, front);
      k.position.set(x, 0, i ? .02 : -.02);
      k.rotation.y = mix(-side * 1.5, 0, front);
      k.limbs.slice(2).forEach(arm => {
        const inner = Math.sign(arm.position.x) === -side;
        if (hug > 0 && front < 1) { const a = hug * (1 - front); arm.rotation.x = mix(arm.rotation.x, -1.35, a); arm.rotation.z = mix(arm.rotation.z, -Math.sign(arm.position.x) * .45, a); }
        const hold = Math.max(meet * (1 - hug), front);   // hand in hand
        if (inner && hold > 0) { arm.rotation.x = mix(arm.rotation.x, 0, hold); arm.rotation.z = mix(arm.rotation.z, -side * .55, hold); }
      });
    });
    title.style.opacity = ease(2.6, 3.4, t); title.style.transform = `translateY(${(1 - ease(2.6, 3.4, t)) * -40}px) scale(${.8 + .2 * ease(2.6, 3.4, t)})`;
    ren.render(sc, cam);
    if (t > 7) end();
  }
  requestAnimationFrame(frame);
})();
