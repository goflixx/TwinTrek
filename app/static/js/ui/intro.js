// Opening scene, shown before the game loads: 3D TwinTrek drops in, the girl hugs the T and the boy sits in the middle of the k.
(() => {
  if (sessionStorage.getItem('tt-intro') && window.__introT == null) return;
  sessionStorage.setItem('tt-intro', '1');
  const box = document.createElement('div'), bg = document.createElement('canvas'), cv = document.createElement('canvas'), shade = document.createElement('div');
  box.id = 'intro';
  box.style.cssText = 'position:fixed;inset:0;z-index:100;background:#0b1030;transition:opacity .6s;touch-action:none';
  bg.style.cssText = cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  shade.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 55%,transparent 62%,#04122855 100%)';
  box.append(bg, cv, shade); (document.body || document.documentElement).appendChild(box);
  let look = {};
  try { look = JSON.parse(localStorage.getItem('tt') || '{}').look || {}; } catch {}
  let done = false;
  const end = () => { if (done) return; done = true; box.style.opacity = 0; setTimeout(() => { box.remove(); ren?.dispose(); }, 650); };
  box.onclick = end;
  let ren, sc, cam, team, letters, glint;
  // block letters for TwinTrek, as outlines (cap height 1.4)
  const GLYPHS = [
    [1, [[0,1.4],[1,1.4],[1,1.14],[.63,1.14],[.63,0],[.37,0],[.37,1.14],[0,1.14]]],
    [1.4, [[0,1],[.27,1],[.42,.34],[.57,1],[.83,1],[.98,.34],[1.13,1],[1.4,1],[1.12,0],[.86,0],[.7,.62],[.54,0],[.28,0]]],
    [.28, [[0,0],[.28,0],[.28,1],[0,1]], [[0,1.13],[.28,1.13],[.28,1.4],[0,1.4]]],
    [.86, [[0,0],[0,1],[.26,1],[.26,.88],[.42,1.02],[.68,1.02],[.86,.84],[.86,0],[.6,0],[.6,.68],[.5,.78],[.38,.76],[.26,.64],[.26,0]]],
    [1, [[0,1.4],[1,1.4],[1,1.14],[.63,1.14],[.63,0],[.37,0],[.37,1.14],[0,1.14]]],
    [.68, [[0,0],[0,1],[.26,1],[.26,.84],[.44,1],[.68,1.02],[.68,.74],[.46,.73],[.26,.58],[.26,0]]],
    [.92, [[.18,0],[.86,0],[.86,.24],[.3,.24],[.26,.3],[.26,.4],[.92,.4],[.92,.8],[.72,1.02],[.2,1.02],[0,.8],[0,.2]]],
    [.96, [[0,0],[0,1.4],[.26,1.4],[.26,.64],[.6,1],[.94,1],[.55,.58],[.96,0],[.65,0],[.36,.41],[.26,.31],[.26,0]]]];
  const S2 = .92, GAP = .19, clamp01 = v => Math.max(0, Math.min(1, v)), TOTAL = GLYPHS.reduce((n, q) => n + q[0] + GAP, -GAP) * S2;
  const shape = pts => {   // every corner rounded off
    const sh = new THREE.Shape(), n = pts.length;
    pts.forEach((p, i) => {
      const cutAt = q => { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy), u = Math.min(.11, d * .45) / d; return [p[0] + dx * u, p[1] + dy * u]; };
      const a = cutAt(pts[(i + n - 1) % n]), b = cutAt(pts[(i + 1) % n]);
      i ? sh.lineTo(...a) : sh.moveTo(...a); sh.quadraticCurveTo(p[0], p[1], ...b);
    });
    return sh;
  };
  // the character builders use these shape helpers, which the game defines later; it replaces them when it loads
  if (typeof ball === 'undefined') Object.assign(window, {
    box: (w, h, d) => new THREE.BoxGeometry(w, h, d), ball: r => new THREE.SphereGeometry(r, 14, 10),
    tube: (a, b, h) => new THREE.CylinderGeometry(a, b, h, 14), rock: r => new THREE.DodecahedronGeometry(r),
    mesh: (g, c, x, y, z, parent) => { const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
  });
  try {
    ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
    sc = new THREE.Scene(); cam = new THREE.PerspectiveCamera(24, 1, .1, 200);
    const sun = new THREE.DirectionalLight('#ffe0b0', .85); sun.position.set(3, 7, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 5, bottom: -2 }); sun.shadow.bias = -.001;
    const rim = new THREE.DirectionalLight('#8fc4ff', .8); rim.position.set(-4, 3, -4);
    glint = new THREE.PointLight('#ffffff', 1.1, 5);
    sc.add(new THREE.HemisphereLight('#d6e6ff', '#6b4a55', .7), sun, rim, glint);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 8), new THREE.ShadowMaterial({ opacity: .45 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
    let x = -TOTAL / 2;
    letters = GLYPHS.map(([w, ...parts], i) => {
      const holder = new THREE.Group(), gold = i > 3;
      const face = new THREE.MeshStandardMaterial({ color: gold ? '#ffbe2e' : '#f7fbff', metalness: gold ? .55 : .25, roughness: .28, emissive: gold ? '#8a4a00' : '#16202e' });
      const edge = new THREE.MeshStandardMaterial({ color: gold ? '#7a3a0a' : '#1f3a6e', metalness: .6, roughness: .4 });
      for (const pts of parts) {
        const sh = shape(pts);
        if (i === 6) sh.holes.push(new THREE.Path([[.26,.6],[.66,.6],[.66,.78],[.26,.78]].map(p => new THREE.Vector2(...p))));
        const geo = new THREE.ExtrudeGeometry(sh, { depth: .24, bevelEnabled: true, bevelThickness: .07, bevelSize: .03, bevelSegments: 5, curveSegments: 10 });
        const pos = geo.attributes.position, cols = [], hi = new THREE.Color(gold ? '#fff08a' : '#ffffff'), lo = new THREE.Color(gold ? '#ff7a00' : '#8fd0ff'), c = new THREE.Color();
        for (let v = 0; v < pos.count; v++) { c.copy(lo).lerp(hi, clamp01(pos.getY(v) / 1.2)); cols.push(c.r, c.g, c.b); }
        geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
        face.vertexColors = true; face.color.set('#ffffff'); face.needsUpdate = true;
        const m = new THREE.Mesh(geo, [face, edge]); m.position.set(-w / 2, 0, -.12); m.castShadow = true; holder.add(m);
        const rimGeo = new THREE.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: true, bevelThickness: .03, bevelSize: .085, bevelSegments: 3, curveSegments: 10 });
        const rim2 = new THREE.Mesh(rimGeo, new THREE.MeshStandardMaterial({ color: gold ? '#5a2606' : '#102a5c', roughness: .6 })); rim2.position.set(-w / 2, 0, -.2); holder.add(rim2);
      }
      holder.scale.setScalar(S2); holder.position.x = x + w * S2 / 2; holder.userData = { home: holder.position.x, half: w * S2 / 2 }; x += (w + GAP) * S2; sc.add(holder);
      return holder;
    });
    team = [true, false].map(girl => {   // 0: girl hugs the T, 1: boy hugs the k
      const k = TwinTrekCharacter.createKid(girl, (look.g === 'girl') === girl ? look : {}, sc), holder = new THREE.Group();
      k.dust.forEach(d => sc.remove(d));
      for (const p of ['idle', 'ly', 'phase', 'vx', 'cheer', 'joy']) k[p] = 0;
      k.traverse(o => { if (o.isMesh) o.castShadow = true; });
      holder.scale.setScalar(.62); holder.add(k); sc.add(holder);
      return { k, holder, x: null };
    });
  } catch (e) { console.warn('intro', e); box.remove(); return; }

  const clamp = v => Math.max(0, Math.min(1, v)), ease = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const mix = (a, b, u) => a + (b - a) * u, rnd = i => Math.abs(Math.sin(i * 91.7) * 43758.5) % 1;
  const g = bg.getContext('2d'), still = document.createElement('canvas');
  let tree;
  // daytime trail, painted once per screen size; clouds, birds, butterflies and the near grass move
  const layer = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const puff = (c, x, y, r, col, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(.6, `rgba(${col},${a * .6})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const clouds = Array.from({ length: 4 }, (_, n) => {   // soft heaps: shaded underneath, sunlit on top
    const cv2 = layer(420, 200), c = cv2.getContext('2d');
    for (const [col, dy, a, shrink] of [['150,175,205', 14, .8, 1], ['226,236,248', 0, .85, .92], ['255,255,255', -12, .9, .66]])
      for (let i = 0; i < 46; i++) { const u = rnd(i + n * 60), x = 70 + u * 280, top = Math.sin(u * Math.PI); puff(c, x, 135 - rnd(i + n * 9 + 3) * top * 80 + dy, (18 + rnd(i + n) * 34 * top) * shrink, col, a); }
    return cv2;
  });
  let blades = [];
  const blade = (c, x, y, len, bend, col, wid) => { c.strokeStyle = col; c.lineWidth = wid; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + bend * .2, y - len * .65, x + bend, y - len); c.stroke(); };
  function paint(w, h, gy) {
    still.width = w; still.height = h; const c = still.getContext('2d'), hz = gy - h * .12; c.lineCap = 'round';
    const fill = (stops, y0, y1) => { const q = c.createLinearGradient(0, y0, 0, y1); stops.forEach((col, i) => q.addColorStop(i / (stops.length - 1), col)); return q; };
    const poly = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.fill(); };
    c.fillStyle = fill(['#14509f', '#4f9be0', '#9fd0f5', '#e8f6ff'], 0, hz); c.fillRect(0, 0, w, h);
    puff(c, w * .8, h * .14, h * .55, '255,232,170', .55); puff(c, w * .8, h * .14, h * .09, '255,255,245', 1);
    // two rows of rocky ranges: jagged ridges, shaded faces, snow that follows the ridge, haze at the foot
    for (const [row, base, amp, lit, dark] of [[0, hz - h * .03, .34, '#90abd0', '#7391bd'], [1, hz + h * .02, .24, '#6c87ad', '#4d688f']]) {
      const ridge = [];
      // fractal ridge: split each stretch and nudge the middle, again and again
      let pts = Array.from({ length: row ? 11 : 7 }, (_, i) => { const n = row ? 10 : 6; return [-10 + (w + 30) * i / n, base - h * amp * (i % 2 ? .65 + rnd(i + row * 31) * .4 : .22 + rnd(i + row * 47) * .22)]; });
      for (let d = 0, jag = h * amp * .2; d < 6; d++, jag *= .52) pts = pts.flatMap((p, i) => { const q = pts[i + 1]; return q ? [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + (rnd(i * 13 + d * 101 + row) - .5) * jag * 2]] : [p]; });
      ridge.push(...pts);
      poly([[-10, h], ...ridge, [w + 14, h]], lit);
      for (let i = 1; i < ridge.length - 1; i++) {
        const [x, y] = ridge[i];
        if (y < ridge[i - 1][1] && y <= ridge[i + 1][1]) poly([[x, y], [x + h * .09, base], [x + h * .015, base], [x - h * .004, y + h * .07]], dark);
      }
      // snow: everything inside the range above a ragged snow line, so the caps follow the ridge
      c.save(); c.beginPath(); c.moveTo(-10, h); ridge.forEach(p => c.lineTo(...p)); c.lineTo(w + 14, h); c.clip();
      const snow = [[-10, 0], [w + 14, 0]];
      for (let x = w + 14; x >= -10; x -= 9) snow.push([x, base - h * amp * .6 + (rnd(x + row) - .5) * h * .035 + (x % 2 ? h * .012 : 0)]);
      poly(snow, '#f5faff');
      for (let i = 1; i < ridge.length - 1; i++) { const [x, y] = ridge[i]; if (y < ridge[i - 1][1] && y <= ridge[i + 1][1]) poly([[x, y], [x + h * .07, base - h * amp * .5], [x + h * .01, base - h * amp * .55], [x - h * .003, y + h * .05]], '#c3d6ee'); }
      c.restore();
      c.save(); c.beginPath(); c.moveTo(-10, h); ridge.forEach(p => c.lineTo(...p)); c.lineTo(w + 14, h); c.clip();
      for (let i = 0; i < 1100; i++) { const p = ridge[(i * 7) % ridge.length], y = p[1] + rnd(i + row * 9) ** 2 * h * amp, dir = rnd(i + 2) - .5;
        c.strokeStyle = i % 3 ? 'rgba(35,55,90,.2)' : 'rgba(255,255,255,.28)'; c.lineWidth = 1 + rnd(i) * 1.6; c.beginPath(); c.moveTo(p[0], y); c.lineTo(p[0] + dir * 14, y + 6 + rnd(i + 4) * 20); c.stroke(); }
      c.restore();
      c.fillStyle = fill(['#dcefff00', '#dcefffcc'], base - h * .13, base); c.fillRect(0, base - h * .13, w, h * .16);
    }
    const pine = (x, y, s, dark, light) => {   // a fir built from many drooping needle strokes
      c.fillStyle = '#5a3a20'; c.fillRect(x - s * .03, y - s * .2, s * .06, s * .22);
      for (let k = 0; k < 15; k++) { const u = k / 15, yy = y - s * (.14 + u * .86), half = s * .27 * (1 - u) + s * .025;
        for (let j = -6; j <= 6; j++) { const dx = j / 6 * half; blade(c, x + dx * .25, yy - s * .05, -s * (.06 + rnd(k * 13 + j + x) * .03), dx * .75, j > 1 ? light : dark, Math.max(1, s * .028)); } }
    };
    for (const [n, drop, amp, col, count, size, dark, light] of [[0, 0, .075, '#7fb98f', 90, .045, '#437d63', '#5c9a78'], [1, .045, .055, '#56a062', 55, .075, '#25603d', '#3a8550'], [2, .085, .035, '#458f45', 22, .12, '#1c4d2c', '#2f7440']]) {
      const yAt = x => hz + h * drop - h * amp * (.5 + .5 * Math.sin(x / w * (7 + n * 3) + n * 2));
      const pts = [[0, h]]; for (let x = 0; x <= w + 10; x += 10) pts.push([x, yAt(x)]); pts.push([w, h]);
      c.fillStyle = fill([col, '#3c7d39'], hz - h * .06, gy); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.fill();
      for (let i = 0; i < count; i++) { const x = rnd(i + n * 97) * w; if (n && Math.abs(x / w - .5) < .33) continue; pine(x, yAt(x) + h * (.01 + rnd(i + 31) * .025), h * size * (.65 + rnd(i + 5) * .7), dark, light); }
    }
    c.fillStyle = fill(['#86c94c', '#4d9a34', '#1f5424'], gy - h * .04, h); c.fillRect(0, gy - h * .03, w, h);
    for (let i = 0; i < 2600; i++) { const u = rnd(i + 201), y = gy - h * .025 + u * u * (h - gy + h * .03), len = 3 + u * h * .035; blade(c, rnd(i + 301) * w, y, len, (rnd(i + 401) - .5) * len, ['#a4dc5a', '#6fb53d', '#3f8a2c', '#8ac94a', '#2f7026'][i % 5], .8 + u * 1.6); }
    // dirt trail with ragged grassy edges and shaded pebbles
    const top = x => gy - h * .02 + Math.sin(x * .013) * h * .006, bot = x => gy + h * .05 + Math.sin(x * .017 + 2) * h * .009, xs = Array.from({ length: Math.ceil(w / 8) + 2 }, (_, i) => i * 8);
    c.fillStyle = fill(['#d9b57c', '#eed39c', '#b08150'], gy - h * .02, gy + h * .055); c.beginPath(); xs.forEach((x, i) => i ? c.lineTo(x, top(x)) : c.moveTo(x, top(x))); [...xs].reverse().forEach(x => c.lineTo(x, bot(x))); c.fill();
    for (let i = 0; i < 900; i++) { c.fillStyle = ['#a57a48', '#fae6b8', '#c79e66'][i % 3]; c.fillRect(rnd(i + 501) * w, gy - h * .012 + rnd(i + 601) * h * .056, 1.6, 1.2); }
    for (let i = 0; i < 70; i++) { const x = rnd(i + 61) * w, y = gy - h * .008 + rnd(i + 77) * h * .048, r = 2 + rnd(i + 3) ** 3 * 6;
      c.fillStyle = '#6b4a2a55'; c.beginPath(); c.ellipse(x + r * .4, y + r * .35, r, r * .55, 0, 0, 7); c.fill(); c.fillStyle = '#a8a196'; c.beginPath(); c.ellipse(x, y, r, r * .6, 0, 0, 7); c.fill(); c.fillStyle = '#d8d2c6'; c.beginPath(); c.ellipse(x - r * .25, y - r * .2, r * .5, r * .28, 0, 0, 7); c.fill(); }
    for (let i = 0; i < w / 3; i++) for (const y of [top(i * 3), bot(i * 3) + 3]) blade(c, i * 3, y + 1, 3 + rnd(i) * 7, (rnd(i + 9) - .5) * 7, i % 2 ? '#5fa836' : '#86c94a', 1.5);
    for (let i = 0; i < 90; i++) {   // daisies and buttercups on stems
      const u = rnd(i + 701), x = rnd(i + 801) * w, y = gy + h * .075 + u * (h - gy - h * .075), s = 2 + u * h * .009;
      blade(c, x, y + s * 3, s * 3, s * .5, '#3d7f2b', 1.3); c.fillStyle = ['#ffffff', '#ffd83d', '#ff86b0', '#b99cff'][i % 4];
      for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(x + s * .5 + Math.cos(k * 1.047) * s, y + Math.sin(k * 1.047) * s * .65, s * .75, s * .4, k * 1.047, 0, 7); c.fill(); }
      c.fillStyle = '#f29f05'; c.beginPath(); c.arc(x + s * .5, y, s * .45, 0, 7); c.fill();
    }
    tree = layer(Math.ceil(h * 1.2), Math.ceil(h * .86));
    const o = tree.getContext('2d'), W = tree.width, H = tree.height, tips = []; o.lineCap = 'round';
    const limb = (x, y, a, len, wid, d) => {
      const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len, mx = (x + ex) / 2 + (rnd(d * 17 + x) - .5) * len * .3, my = (y + ey) / 2;
      const line = (col, lw, off) => { o.strokeStyle = col; o.lineWidth = lw; o.beginPath(); o.moveTo(x + off, y); o.quadraticCurveTo(mx + off, my, ex + off * .6, ey); o.stroke(); };
      line('#3d2614', wid, 0); line('#6b4526', wid * .65, -wid * .1); line('#9a6c40', wid * .18, -wid * .28);
      for (let i = 0; i < wid * .7; i++) line('rgba(35,20,8,.45)', 1, (rnd(i + d + x) - .5) * wid * .85);
      if (d > 2) tips.push([ex, ey]);
      if (d < 5) for (const [turn, cutLen] of [[-.55, .76], [.5, .72], [.04, .62]]) if (turn !== .04 || d < 3) limb(ex, ey, a + turn + (rnd(d * 5 + ex + turn) - .5) * .35, len * cutLen, wid * .62, d + 1);
    };
    const base = W * .6;
    for (const [dx, wd] of [[-.11, 13], [-.05, 20], [.07, 16], [.13, 10]]) { o.strokeStyle = '#4a2f19'; o.lineWidth = wd * h / 500; o.beginPath(); o.moveTo(base, H * .88); o.quadraticCurveTo(base + dx * W * .4, H * .955, base + dx * W, H * .985); o.stroke(); }
    limb(base, H * .955, -1.59, H * .27, h * .062, 0);
    // leaves: dark ones underneath, sunlit ones on top, each with its own angle
    [['#1f5a24', .045, 12], ['#2f7d2c', .018, 11], ['#4fa236', -.006, 9], ['#86c646', -.024, 5], ['#c3e765', -.034, 2]].forEach(([col, lift, per], layerNo) => {
      o.fillStyle = col;
      tips.forEach(([x, y], n) => { for (let i = 0; i < per; i++) { const r = rnd(n * 31 + i + layerNo * 977) ** .5 * H * .062, a = rnd(n * 7 + i * 3 + layerNo) * 6.283, s = H * (.006 + rnd(i + n) * .005);
        o.beginPath(); o.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r * .8 + lift * H * .5, s * 1.7, s * .8, a * 2 + i, 0, 7); o.fill(); } });
    });
    blades = Array.from({ length: Math.ceil(w / 5) }, (_, i) => ({ x: i * 5 + rnd(i) * 5, len: h * (.035 + rnd(i + 44) ** 2 * .1) * (Math.abs(i * 5 / w - .5) < .3 ? .6 : 1), col: ['#1d5220', '#2f7a29', '#49952f', '#6cb23c'][i % 4] }));
  }
  function scenery(w, h, t, gy) {
    if (still.width !== w || still.height !== h) paint(w, h, gy);
    g.drawImage(still, 0, 0); g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const s = h / 900 * (.55 + rnd(i) * .75), x = ((rnd(i + 2) * w + t * (8 + i * 3)) % (w + 420 * s)) - 420 * s; g.drawImage(clouds[i % 4], x, h * (.01 + rnd(i + 6) * .22), 420 * s, 200 * s); }
    g.strokeStyle = '#24364f'; g.lineWidth = 2;
    for (let i = 0; i < 5; i++) { const x = w * (.18 + i * .035) + t * 22, y = h * (.2 + (i % 3) * .03) + Math.sin(t * 2 + i) * 4, f = Math.sin(t * 7 + i * 2) * 5; g.beginPath(); g.moveTo(x - 8, y - f); g.quadraticCurveTo(x - 3, y - 4, x, y); g.quadraticCurveTo(x + 3, y - 4, x + 8, y - f); g.stroke(); }
    // the tree: soft shadow, then the canopy leaning a little in the wind
    const tx = w * .935 - tree.width * .6, ty = gy + h * .085 - tree.height * .97;
    g.fillStyle = '#0d2a1255'; g.beginPath(); g.ellipse(tx + tree.width * .58, gy + h * .075, tree.width * .22, h * .022, 0, 0, 7); g.fill();
    g.save(); g.translate(tx, ty + tree.height); g.transform(1, 0, Math.sin(t * 1.4) * .008, 1, 0, 0); g.drawImage(tree, 0, -tree.height); g.restore();
    blades.forEach((b, i) => blade(g, b.x, h + 3, b.len, Math.sin(t * 1.7 + b.x * .02) * b.len * .16 + (rnd(i + 8) - .5) * b.len * .6, b.col, 2.4));
    for (let i = 0; i < 3; i++) { const x = w * (.14 + i * .34) + Math.sin(t * 1.3 + i * 2) * 35, y = gy + h * (.1 + i * .02) + Math.sin(t * 2.7 + i) * 14, f = 2 + Math.abs(Math.sin(t * 14 + i)) * 6; g.fillStyle = ['#ffb422', '#ff6f91', '#ffffff'][i];
      for (const d of [-1, 1]) { g.beginPath(); g.ellipse(x + d * f * .6, y - 2, f * .6, 5, d * .5, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + d * f * .45, y + 4, f * .4, 3, -d * .5, 0, 7); g.fill(); } }
  }
  let t = 0, last;
  function frame(ms) {
    if (done) return;
    requestAnimationFrame(frame);
    // time only moves on drawn frames, so a pause while the game loads never skips the scene
    const dt = Math.min(.05, (ms - (last ?? ms)) / 1000); last = ms; t = window.__introT ?? t + dt;
    const w = innerWidth, h = innerHeight, r = Math.min(devicePixelRatio || 1, 2);
    if (cv.width !== Math.floor(w * r) || cv.height !== Math.floor(h * r)) { ren.setPixelRatio(r); ren.setSize(w, h, false); bg.width = w; bg.height = h; cam.aspect = w / h; cam.updateProjectionMatrix(); }
    const need = TOTAL / 2 + 2.4, dist = Math.max(9, need / (Math.tan(cam.fov * Math.PI / 360) * cam.aspect));
    const push = 1.08 - .08 * ease(0, 4.5, t);
    cam.position.set(0, 1.5, dist * push); cam.lookAt(0, .95, 0); cam.updateMatrixWorld();
    scenery(w, h, t, (1 - new THREE.Vector3(0, 0, 0).project(cam).y) / 2 * h);
    const hug = ease(2.7, 3.4, t), smile = ease(4.1, 4.9, t), squeeze = Math.sin(clamp((t - 3.4) / .8) * Math.PI);
    letters.forEach((l, i) => {   // each letter falls in and bounces once
      const u = clamp((t - .15 - i * .09) / .7), fall = u < .7 ? 1 - (u / .7) ** 2 : Math.sin((u - .7) / .3 * Math.PI) * .07;
      l.visible = u > 0; l.position.y = fall * 4; l.rotation.x = (1 - ease(0, 1, u)) * -1.2;
      l.rotation.z = i === 0 ? hug * .07 + squeeze * .04 : i === 7 ? -hug * .07 - squeeze * .04 : 0;
    });
    glint.position.set(-TOTAL / 2 + ((t * 3.2) % (TOTAL + 6)) - 1, 1.5, .9);
    team.forEach((m, i) => {
      const side = i ? 1 : -1, l = letters[i ? 7 : 0].userData, k = m.k;
      const edge = Math.tan(cam.fov * Math.PI / 360) * dist * cam.aspect + 1;
      const goal = i ? l.home + l.half + .55 : l.home - .36, u = clamp((t - .9) / 1.8), x = mix(side * edge, goal, 1 - (1 - u) ** 2);
      const speed = m.x == null || !dt ? 0 : Math.abs(x - m.x) / dt / .62; m.x = x;
      const running = u > 0 && u < .96;
      k.vx = running ? Math.min(4.6, Math.max(1.6, speed)) : 0; k.phase += running ? dt * (5 + k.vx * 1.6) : 0;
      TwinTrekCharacter.pose(k, i, ms, running, false, false, 0, 0, 0, false);
      k.position.set(0, k.position.y, 0);
      if (!i) {   // the girl hugs the T
        m.holder.position.set(x - side * squeeze * .05, 0, .3);
        k.rotation.y = mix(-side * 1.5, -side * .65, hug); k.rotation.z = side * (hug * .13 + squeeze * .05);
        k.limbs.slice(2).forEach(arm => {
          const s = Math.sign(arm.position.x);
          arm.rotation.x = mix(arm.rotation.x, -1.45, hug); arm.rotation.z = mix(arm.rotation.z, -s * .22, hug);
          arm.joint.rotation.x = mix(arm.joint.rotation.x, -.55, hug); arm.joint.rotation.z = mix(arm.joint.rotation.z, -s * .45, hug);
        });
        return;
      }
      // the boy hops up and sits in the middle of the k, between its two arms
      const j = clamp((t - 2.75) / .75), sit = ease(3.1, 3.55, t);
      m.holder.position.set(x, 0, .16); m.holder.updateMatrixWorld(true);
      const hip = k.limbs[0].getWorldPosition(new THREE.Vector3()).y;
      const seatX = l.home - l.half + .64 * S2, seatY = .6 * S2 + .07 - hip;
      m.holder.position.set(mix(x, seatX, j), mix(0, seatY, j) + Math.sin(j * Math.PI) * .55, .16);
      k.rotation.y = mix(-1.5, -.35, sit); k.rotation.x = -.08 * sit;
      k.limbs.forEach((limb, n) => {
        const s = Math.sign(limb.position.x);
        if (n < 2) {   // legs hang over the lower arm and swing
          const swing = Math.sin(t * 3 + n * 2.6) * .22;
          limb.rotation.x = mix(limb.rotation.x, -1.4, sit); limb.rotation.z = mix(limb.rotation.z, s * .08, sit);
          limb.joint.rotation.x = mix(limb.joint.rotation.x, 1.3 + swing, sit);
        } else {
          limb.rotation.x = mix(limb.rotation.x, .2, sit); limb.rotation.z = mix(limb.rotation.z, s * .35, sit);
          if (n === 3) { const wave = ease(4.2, 4.7, t); limb.rotation.x = mix(limb.rotation.x, 0, wave); limb.rotation.z = mix(limb.rotation.z, s * (2.4 + Math.sin(t * 8) * .25), wave); }
        }
      });
    });
    ren.render(sc, cam);
    if (t > 6.4 && document.readyState === 'complete') end();
  }
  requestAnimationFrame(frame);
})();
