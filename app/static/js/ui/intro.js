// Opening scene, shown before the game loads: 3D TwinTrek drops in, the girl hugs the T and the boy climbs into the middle of the k.
(() => {
  if (sessionStorage.getItem('tt-intro') && window.__introT == null) return;
  sessionStorage.setItem('tt-intro', '1');
  const box = document.createElement('div'), bg = document.createElement('canvas'), cv = document.createElement('canvas'), shade = document.createElement('div');
  box.id = 'intro';
  box.style.cssText = 'position:fixed;inset:0;z-index:100;background:#0b1030;transition:opacity .6s;touch-action:none';
  bg.style.cssText = cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  shade.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 55% 45%,transparent 55%,#04122877 100%)';
  const hint = document.createElement('div'); hint.textContent = 'Tap to skip';
  hint.style.cssText = 'position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));padding:6px 14px;border-radius:20px;background:#0b103099;color:#fff;font:600 13px system-ui,sans-serif';
  box.append(bg, cv, shade, hint); (document.body || document.documentElement).appendChild(box);
  let look = {};
  try { look = JSON.parse(localStorage.getItem('tt') || '{}').look || {}; } catch {}
  let done = false;
  const end = () => { if (done) return; done = true; box.style.opacity = 0; setTimeout(() => { box.remove(); ren?.dispose(); }, 650); };
  box.onclick = end;
  let ren, sc, cam, team, letters, glint, dust;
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
  const shape = pts => {   // corners only barely eased
    const sh = new THREE.Shape(), n = pts.length;
    pts.forEach((p, i) => {
      const cutAt = q => { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy), u = Math.min(.025, d * .45) / d; return [p[0] + dx * u, p[1] + dy * u]; };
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
    const wood = (base, grain) => {   // painted grain, knots and all
      const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), q = c.getContext('2d');
      q.fillStyle = base; q.fillRect(0, 0, 256, 256); q.strokeStyle = grain;
      for (let i = 0; i < 48; i++) { const y = i * 5.4; q.globalAlpha = .08 + (i * 37 % 10) / 45; q.lineWidth = 1 + i % 2; q.beginPath(); q.moveTo(0, y);
        q.bezierCurveTo(70, y + Math.sin(i) * 9, 180, y - Math.cos(i * 2) * 9, 256, y); q.stroke(); }
      const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = 4; return tx;
    };
    const timber = (map, color) => new THREE.MeshStandardMaterial({ map, color, roughness: .75, metalness: 0 });
    const oak = wood('#ecd2a4', '#8f6a3c'), teak = wood('#c98a3e', '#6b3d12'), walnut = wood('#6e4424', '#2c1708');
    const steel = new THREE.MeshStandardMaterial({ color: '#a8916a', metalness: .8, roughness: .35, emissive: '#241a0a' }), slot = new THREE.MeshBasicMaterial({ color: '#2a1e0c' });
    const screw = (parent, px, py, pz, turn) => {
      const head = new THREE.Mesh(new THREE.CylinderGeometry(.027, .033, .025, 20), steel); head.rotation.x = Math.PI / 2; head.position.set(px, py, pz); parent.add(head);
      for (const a of [0, Math.PI / 2]) { const cut = new THREE.Mesh(new THREE.BoxGeometry(.036, .007, .006), slot); cut.rotation.z = a + turn; cut.position.set(px, py, pz + .014); parent.add(cut); }
    };
    const SCREWS = [[[.13,1.27],[.87,1.27]], [[.18,.88],[1.22,.88]], [[.14,.15]], [[.13,.15],[.73,.15]], [[.13,1.27],[.87,1.27]], [[.13,.15]], [[.13,.5]], [[.13,1.26],[.13,.15]]];
    let x = -TOTAL / 2;
    letters = GLYPHS.map(([w, ...parts], i) => {
      const holder = new THREE.Group(), gold = i > 3;
      const face = timber(gold ? teak : oak, '#ffffff'); face.vertexColors = true; const edge = timber(walnut, '#d9a878');
      for (const pts of parts) {
        const sh = shape(pts);
        if (i === 6) sh.holes.push(new THREE.Path([[.26,.6],[.66,.6],[.66,.78],[.26,.78]].map(p => new THREE.Vector2(...p))));
        const geo = new THREE.ExtrudeGeometry(sh, { depth: .24, bevelEnabled: true, bevelThickness: .035, bevelSize: .022, bevelSegments: 1, curveSegments: 10 });
        const pos = geo.attributes.position, cols = [];
        for (let v = 0; v < pos.count; v++) { const k = .74 + .26 * clamp01(pos.getY(v) / 1.2); cols.push(k, k * .98, k * .95); }
        geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
        const m = new THREE.Mesh(geo, [face, edge]); m.position.set(-w / 2, 0, -.12); m.castShadow = true; holder.add(m);
        const trim = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .2, bevelEnabled: true, bevelThickness: .02, bevelSize: .042, bevelSegments: 1, curveSegments: 10 }),
          new THREE.MeshStandardMaterial({ color: '#f6e7c1', roughness: .4, emissive: '#241c0a' }));
        trim.position.set(-w / 2, 0, -.13); holder.add(trim);
        const rimGeo = new THREE.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: true, bevelThickness: .02, bevelSize: .075, bevelSegments: 1, curveSegments: 10 });
        const rim2 = new THREE.Mesh(rimGeo, timber(walnut, '#6f4e36')); rim2.position.set(-w / 2, 0, -.2); holder.add(rim2);
      }
      SCREWS[i].forEach(([px, py], n) => screw(holder, px - w / 2, py, .17, i * 1.3 + n));
      holder.scale.setScalar(S2); holder.position.x = x + w * S2 / 2; holder.userData = { home: holder.position.x, half: w * S2 / 2 }; x += (w + GAP) * S2; sc.add(holder);
      return holder;
    });
    dust = Array.from({ length: 21 }, () => {
      const p = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff1cf', transparent: true, depthWrite: false }));
      p.visible = false; sc.add(p); return p;
    });
    team = [true, false].map(girl => {   // 0: girl hugs the T, 1: boy climbs the k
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
  // smooth fractal noise for clouds and rock
  const hash = (x, y) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
    return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
  const fbm = (x, y, n = 5) => { let sum = 0, amp = .5; for (let i = 0; i < n; i++) { sum += noise(x, y) * amp; x *= 2.03; y *= 2.03; amp *= .5; } return sum; };
  const clouds = Array.from({ length: 4 }, (_, n) => {
    const cv2 = layer(420, 200), c = cv2.getContext('2d'), im = c.createImageData(420, 200), d = im.data;
    const density = (x, y) => fbm(x / 55 + n * 13, y / 42) * 1.9 - .55 - Math.hypot((x - 210) / 190, (y - 115) / (y > 115 ? 42 : 95)) * .85;
    for (let y = 0; y < 200; y++) for (let x = 0; x < 420; x++) {
      const q = density(x, y); if (q <= 0) continue;
      const lit = clamp(.62 + (q - density(x - 7, y - 14)) * 1.6), k = (y * 420 + x) * 4;
      d[k] = mix(150, 255, lit); d[k + 1] = mix(172, 253, lit); d[k + 2] = mix(204, 250, lit); d[k + 3] = clamp(q * 3.2) * 240;
    }
    c.putImageData(im, 0, 0); return cv2;
  });
  let blades = [];
  const blade = (c, x, y, len, bend, col, wid) => { c.strokeStyle = col; c.lineWidth = wid; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + bend * .2, y - len * .65, x + bend, y - len); c.stroke(); };
  // one real leaf: pointed blade, shaded half, midrib and stalk
  const leaf = (c, x, y, len, a, col) => {
    c.save(); c.translate(x, y); c.rotate(a); const half = len * .34;
    c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * .2, -half, len * .65, -half * .9, len, 0); c.bezierCurveTo(len * .65, half * .9, len * .2, half, 0, 0); c.fill();
    c.fillStyle = 'rgba(8,40,8,.22)'; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * .2, half, len * .65, half * .9, len, 0); c.fill();
    c.strokeStyle = 'rgba(232,248,170,.55)'; c.lineWidth = Math.max(.5, len * .045); c.beginPath(); c.moveTo(-len * .18, 0); c.lineTo(len * .85, 0); c.stroke();
    c.restore();
  };
  // a tapered grass blade: lit on one side, shaded on the other
  const grass = (c, x, y, len, bend, wid, lit, dark) => {
    const tx = x + bend, ty = y - len, mx = x + bend * .25, my = y - len * .65;
    c.fillStyle = lit; c.beginPath(); c.moveTo(x - wid, y); c.quadraticCurveTo(mx - wid * .6, my, tx, ty); c.quadraticCurveTo(mx, my, x, y); c.fill();
    c.fillStyle = dark; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, tx, ty); c.quadraticCurveTo(mx + wid * .6, my, x + wid, y); c.fill();
  };
  // soft oval shadow that fades into the ground
  const shadow = (c, x, y, rx, ry, a) => { c.save(); c.translate(x, y); c.scale(1, ry / rx); puff(c, 0, 0, rx, '8,34,10', a); c.restore(); };
  const TONES = [['#b4dd63', '#79b23c'], ['#8cc84a', '#55932f'], ['#6aac39', '#3b7627'], ['#c6df74', '#8fb046'], ['#54962f', '#2b5c20']];
  function paint(w, h, gy) {
    still.width = w; still.height = h; const c = still.getContext('2d'), hz = gy - h * .12; c.lineCap = 'round';
    const fill = (stops, y0, y1) => { const q = c.createLinearGradient(0, y0, 0, y1); stops.forEach((col, i) => q.addColorStop(i / (stops.length - 1), col)); return q; };
    const poly = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.fill(); };
    c.fillStyle = fill(['#14509f', '#4f9be0', '#9fd0f5', '#e8f6ff'], 0, hz); c.fillRect(0, 0, w, h);
    puff(c, w * .8, h * .14, h * .55, '255,232,170', .55); puff(c, w * .8, h * .14, h * .09, '255,255,245', 1);
    const mw = Math.ceil(w / 2), mh = Math.ceil((hz + h * .05) / 2), land = layer(mw, mh), lc = land.getContext('2d');
    for (const [row, base, amp, haze] of [[0, hz - h * .01, .4, .3], [1, hz + h * .035, .25, .05]]) {
      const im = lc.createImageData(mw, mh), d = im.data, H = h / 2;
      for (let x = 0; x < mw; x++) {
        const u = x / H, peak = 1 - Math.abs(fbm(u * (row ? 2.6 : 1.7) + row * 7.3, row * 3.1) * 2 - 1);
        const top = base / 2 - H * amp * clamp(peak * peak * 1.15 - .08 + (fbm(u * 11, row + 9) - .5) * .22);
        for (let y = Math.max(0, Math.floor(top)); y < mh; y++) {
          const v = y / H, depth = v - top / H, wx = u * 9 + fbm(u * 5, v * 5, 3) * 2.2 + depth * (noise(u * 3, row) - .5) * 14;
          const rock = z => 1 - Math.abs(fbm(z, v * 4.5 + row * 5, 4) * 2 - 1), a = rock(wx), light = clamp(.5 + (a - rock(wx + .09)) * 4.2), grain = fbm(u * 70, v * 70, 3);
          const snow = clamp((.065 - depth + (a - .72) * .22 + (grain - .5) * .12) * 22) * (row ? .85 : 1);
          const sky = [186, 214, 240], stone = [mix(52, 162, light), mix(62, 152, light), mix(92, 146, light)], white = [mix(148, 255, light), mix(178, 250, light), mix(220, 244, light)];
          const mist = clamp(haze + clamp((v * H - base / 2 + H * .14) / (H * .15)) * .6), k = (y * mw + x) * 4;
          for (let n = 0; n < 3; n++) d[k + n] = mix(mix(stone[n] * (.82 + grain * .36), white[n], snow), sky[n], mist);
          d[k + 3] = clamp(y - top + 1) * 255;
        }
      }
      const part = layer(mw, mh); part.getContext('2d').putImageData(im, 0, 0); lc.drawImage(part, 0, 0);
    }
    c.drawImage(land, 0, 0, mw * 2, mh * 2);
    const pine = (x, y, s, dark, light) => {   // a fir built from many drooping needle strokes
      c.fillStyle = '#5a3a20'; c.fillRect(x - s * .03, y - s * .2, s * .06, s * .22);
      for (let k = 0; k < 15; k++) { const u = k / 15, yy = y - s * (.14 + u * .86), half = s * .27 * (1 - u) + s * .025;
        for (let j = -6; j <= 6; j++) { const dx = j / 6 * half; blade(c, x + dx * .25, yy - s * .05, -s * (.06 + rnd(k * 13 + j + x) * .03), dx * .75, j > 1 ? light : dark, Math.max(1, s * .028)); } }
    };
    for (const [n, drop, amp, col, count, size, dark, light] of [[0, 0, .075, '#5f9a76', 520, .045, '#437d63', '#5c9a78'], [1, .045, .055, '#468a50', 130, .075, '#25603d', '#3a8550'], [2, .085, .035, '#458f45', 22, .12, '#1c4d2c', '#2f7440']]) {
      const yAt = x => hz + h * drop - h * amp * (.5 + .5 * Math.sin(x / w * (7 + n * 3) + n * 2));
      const pts = [[0, h]]; for (let x = 0; x <= w + 10; x += 10) pts.push([x, yAt(x)]); pts.push([w, h]);
      c.fillStyle = fill([col, '#3c7d39'], hz - h * .06, gy); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.fill();
      for (let i = 0; i < count; i++) { const x = rnd(i + n * 97) * w; if (n > 1 && Math.abs(x / w - .5) < .33) continue; pine(x, yAt(x) + h * (.01 + rnd(i + 31) * .025), h * size * (.65 + rnd(i + 5) * .7), dark, light); }
      if (n < 2) for (let i = 0; i < 14; i++) { c.save(); c.translate(rnd(i + n * 51) * w, hz + h * (.015 + drop) + rnd(i + 8) * h * .02); c.scale(1, .16); puff(c, 0, 0, h * (.1 + rnd(i) * .14), '222,238,248', .34); c.restore(); }
    }
    c.fillStyle = fill(['#86c94c', '#4d9a34', '#1f5424'], gy - h * .04, h); c.fillRect(0, gy - h * .03, w, h);
    // uneven ground: broad patches of shade and sunlight
    for (let i = 0; i < 46; i++) { const u = rnd(i + 131), y = gy + h * .07 + u * (h - gy - h * .07), r = h * (.04 + u * .09);
      c.save(); c.translate(rnd(i + 151) * w, y); c.scale(1, .3); puff(c, 0, 0, r, i % 3 ? '12,56,16' : '196,226,96', i % 3 ? .42 : .3); c.restore(); }
    // clumps drawn far to near, each sitting on its own shadow
    const clumps = Math.ceil(w * 2.2);
    for (let i = 0; i < clumps; i++) {
      const u = (i + rnd(i + 201)) / clumps, y = gy - h * .022 + u ** 1.5 * (h - gy + h * .05), x = rnd(i + 301) * w, len = h * (.006 + u * .036), tone = Math.floor(rnd(i + 5) * 5);
      if (i % 7 === 0) shadow(c, x + len * .35, y, len * .9, len * .26, .45);
      for (let k = 0; k < 7; k++) grass(c, x + (k - 3) * len * .11, y + rnd(i + k) * 2, len * (.55 + rnd(i * 7 + k) * .75), (k - 3) * len * .17 + (rnd(i + k * 13) - .5) * len * .5, .5 + len * .05, ...TONES[k % 3 ? tone : (tone + 1) % 5]);
    }
    // dirt trail with ragged grassy edges and shaded pebbles
    const top = x => gy - h * .02 + Math.sin(x * .013) * h * .006, bot = x => gy + h * .05 + Math.sin(x * .017 + 2) * h * .009, xs = Array.from({ length: Math.ceil(w / 8) + 2 }, (_, i) => i * 8);
    c.fillStyle = fill(['#d9b57c', '#eed39c', '#b08150'], gy - h * .02, gy + h * .055); c.beginPath(); xs.forEach((x, i) => i ? c.lineTo(x, top(x)) : c.moveTo(x, top(x))); [...xs].reverse().forEach(x => c.lineTo(x, bot(x))); c.fill();
    for (let i = 0; i < 900; i++) { c.fillStyle = ['#a57a48', '#fae6b8', '#c79e66'][i % 3]; c.fillRect(rnd(i + 501) * w, gy - h * .012 + rnd(i + 601) * h * .056, 1.6, 1.2); }
    for (let i = 0; i < 70; i++) { const x = rnd(i + 61) * w, y = gy - h * .008 + rnd(i + 77) * h * .048, r = 2 + rnd(i + 3) ** 3 * 6;
      c.fillStyle = '#6b4a2a55'; c.beginPath(); c.ellipse(x + r * .4, y + r * .35, r, r * .55, 0, 0, 7); c.fill(); c.fillStyle = '#a8a196'; c.beginPath(); c.ellipse(x, y, r, r * .6, 0, 0, 7); c.fill(); c.fillStyle = '#d8d2c6'; c.beginPath(); c.ellipse(x - r * .25, y - r * .2, r * .5, r * .28, 0, 0, 7); c.fill(); }
    for (let i = 0; i < w / 3; i++) for (const y of [top(i * 3), bot(i * 3) + 3]) blade(c, i * 3, y + 1, 3 + rnd(i) * 7, (rnd(i + 9) - .5) * 7, i % 2 ? '#5fa836' : '#86c94a', 1.5);
    for (let i = 0; i < 90; i++) {   // daisies and buttercups on stems
      const u = rnd(i + 701), x = rnd(i + 801) * w, y = gy + h * .075 + u * (h - gy - h * .075), s = 2 + u * h * .009;
      shadow(c, x + s * 1.4, y + s * 3, s * 2.4, s * .8, .5);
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
      const dx = ex - x, dy = ey - y;
      for (let i = 0; i < wid * 5; i++) {   // short broken ridges and furrows along the grain
        const u = rnd(i + d * 7 + x), off = (rnd(i * 3 + y) - .5) * wid * .86, q = 1 - u;
        const px = q * q * x + 2 * q * u * mx + u * u * ex + off * (1 - u * .35), py = q * q * y + 2 * q * u * my + u * u * ey, k = .05 + rnd(i) * .09;
        o.strokeStyle = i % 3 ? 'rgba(32,18,6,.6)' : 'rgba(200,154,104,.5)'; o.lineWidth = .7 + rnd(i + 2) * 1.5; o.beginPath(); o.moveTo(px, py); o.quadraticCurveTo(px + dx * k * .5 + (rnd(i + 5) - .5) * 4, py + dy * k * .5, px + dx * k, py + dy * k); o.stroke();
      }
      if (d < 2) for (let i = 0; i < 140; i++) { const u = rnd(i + 41 + d), q = 1 - u; o.fillStyle = ['#5f8f2e99', '#86b13f88', '#3f6b2499'][i % 3];
        o.beginPath(); o.arc(q * q * x + 2 * q * u * mx + u * u * ex - wid * (.28 + rnd(i) * .2), q * q * y + 2 * q * u * my + u * u * ey, .8 + rnd(i + 9) * 2, 0, 7); o.fill(); }
      if (d > 2) tips.push([ex, ey]);
      if (d < 5) for (const [turn, cutLen] of [[-.55, .76], [.5, .72], [.04, .62]]) if (turn !== .04 || d < 3) limb(ex, ey, a + turn + (rnd(d * 5 + ex + turn) - .5) * .35, len * cutLen, wid * .62, d + 1);
    };
    const base = W * .6;
    for (const [dx, wd] of [[-.11, 13], [-.05, 20], [.07, 16], [.13, 10]]) { o.strokeStyle = '#4a2f19'; o.lineWidth = wd * h / 500; o.beginPath(); o.moveTo(base, H * .88); o.quadraticCurveTo(base + dx * W * .4, H * .955, base + dx * W, H * .985); o.stroke(); }
    limb(base, H * .955, -1.59, H * .27, h * .062, 0);
    for (const [kx, ky, r] of [[.006, .87, .011], [-.008, .77, .007]]) { const x = base + kx * H, y = H * ky;   // knots
      for (const [col, m] of [['#8a6038', 1.5], ['#3a2210', 1], ['#1c0f06', .45]]) { o.fillStyle = col; o.beginPath(); o.ellipse(x, y, r * h * m * .65, r * h * m, .15, 0, 7); o.fill(); } }
    // foliage in depth: deep shade behind, sunlit leaves in front, each spray hanging from its twig
    [['#17421d', .05, 16, .075], ['#25632a', .022, 15, .07], ['#37842f', .002, 12, .064], ['#5aa436', -.016, 8, .054], ['#93c63f', -.03, 4, .045], ['#d2e66a', -.04, 1, .036]].forEach(([col, lift, per, spread], ly) => {
      tips.forEach(([x, y], n) => { for (let i = 0; i < per; i++) { const q = n * 31 + i + ly * 977, r = rnd(q) ** .5 * H * spread, a = rnd(n * 7 + i * 3 + ly) * 6.283;
        leaf(o, x + Math.cos(a) * r, y + Math.sin(a) * r * .78 + lift * H * .5, H * (.019 + rnd(q + 5) * .012), 1.57 + (rnd(q + 11) - .5) * 2.6, col); } });
    });
    blades = Array.from({ length: Math.ceil(w / 5) }, (_, i) => ({ x: i * 5 + rnd(i) * 5, len: h * (.035 + rnd(i + 44) ** 2 * .1) * (Math.abs(i * 5 / w - .5) < .3 ? .6 : 1), tone: [4, 2, 1, 0][i % 4] }));
  }
  function scenery(w, h, t, gy) {
    if (still.width !== w || still.height !== h) paint(w, h, gy);
    g.drawImage(still, 0, 0); g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const s = h / 900 * (.55 + rnd(i) * .75), x = ((rnd(i + 2) * w + t * (8 + i * 3)) % (w + 420 * s)) - 420 * s; g.drawImage(clouds[i % 4], x, h * (.01 + rnd(i + 6) * .22), 420 * s, 200 * s); }
    // slow sun rays
    g.save(); g.translate(w * .8, h * .14); g.rotate(t * .05);
    const ray = g.createRadialGradient(0, 0, 0, 0, 0, h * .75); ray.addColorStop(0, '#fff3c040'); ray.addColorStop(1, '#fff3c000'); g.fillStyle = ray;
    for (let i = 0; i < 9; i++) { g.rotate(.698); g.beginPath(); g.moveTo(0, 0); g.lineTo(h * .75, -h * .045); g.lineTo(h * .75, h * .045); g.fill(); }
    g.restore();
    g.strokeStyle = '#24364f'; g.lineWidth = 2;
    for (let i = 0; i < 5; i++) { const x = w * (.18 + i * .035) + t * 22, y = h * (.2 + (i % 3) * .03) + Math.sin(t * 2 + i) * 4, f = Math.sin(t * 7 + i * 2) * 5; g.beginPath(); g.moveTo(x - 8, y - f); g.quadraticCurveTo(x - 3, y - 4, x, y); g.quadraticCurveTo(x + 3, y - 4, x + 8, y - f); g.stroke(); }
    // the tree: soft shadow, then the canopy leaning a little in the wind
    const tx = w * .935 - tree.width * .6, ty = gy + h * .085 - tree.height * .97;
    g.fillStyle = '#0d2a1255'; g.beginPath(); g.ellipse(tx + tree.width * .58, gy + h * .075, tree.width * .22, h * .022, 0, 0, 7); g.fill();
    g.save(); g.translate(tx, ty + tree.height); g.transform(1, 0, Math.sin(t * 1.4) * .008, 1, 0, 0); g.drawImage(tree, 0, -tree.height); g.restore();
    const warm = g.createRadialGradient(w * .8, h * .14, 0, w * .8, h * .14, w * .75); warm.addColorStop(0, '#ffcf7a38'); warm.addColorStop(1, '#ffcf7a00'); g.fillStyle = warm; g.fillRect(0, 0, w, h);
    // leaves drifting down from the tree
    for (let i = 0; i < 16; i++) {
      const u = (rnd(i + 90) + t * (.07 + rnd(i) * .05)) % 1, x = w * (.96 - rnd(i + 14) * .2) - u * w * .16 + Math.sin(t * 2 + i) * 14, y = ty + tree.height * .35 + u * (gy + h * .08 - ty - tree.height * .35);
      leaf(g, x, y, h * .022, t * 2 + i + Math.sin(t * 3 + i), ['#6fae35', '#a9cf45', '#d89b2c'][i % 3]);
    }
    const fade = g.createLinearGradient(0, h * .86, 0, h); fade.addColorStop(0, '#0a260c00'); fade.addColorStop(1, '#0a260c99'); g.fillStyle = fade; g.fillRect(0, h * .86, w, h * .14);
    blades.forEach((b, i) => { for (let k = 0; k < 3; k++) grass(g, b.x + (k - 1) * 3, h + 4, b.len * (1 - k * .18), Math.sin(t * 1.7 + b.x * .02 + k) * b.len * .14 + (rnd(i + k * 17 + 8) - .5) * b.len * .8, 2.2, ...TONES[k ? b.tone : 4]); });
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
    const hug = ease(2.7, 3.4, t), squeeze = Math.sin(clamp((t - 3.4) / .8) * Math.PI);
    letters.forEach((l, i) => {   // each letter falls in and bounces once
      const u = clamp((t - .15 - i * .09) / .7), fall = u < .7 ? 1 - (u / .7) ** 2 : Math.sin((u - .7) / .3 * Math.PI) * .07;
      l.visible = u > 0; l.position.y = fall * 4; l.rotation.x = (1 - ease(0, 1, u)) * -1.2;
      l.rotation.z = i === 0 ? squeeze * .025 : 0;
    });
    glint.position.set(-TOTAL / 2 + ((t * 3.2) % (TOTAL + 6)) - 1, 1.5, .9);
    team.forEach((m, i) => {
      const side = i ? 1 : -1, l = letters[i ? 7 : 0].userData, k = m.k;
      const edge = Math.tan(cam.fov * Math.PI / 360) * dist * cam.aspect + 1;
      const goal = i ? l.home + l.half + .55 : l.home - .15, u = clamp((t - .9) / 1.8), x = mix(side * edge, goal, 1 - (1 - u) ** 2);
      const speed = m.x == null || !dt ? 0 : Math.abs(x - m.x) / dt / .62; m.x = x;
      const running = u > 0 && u < .96;
      k.vx = running ? Math.min(4.6, Math.max(1.6, speed)) : 0; k.phase += running ? dt * (5 + k.vx * 1.6) : 0;
      TwinTrekCharacter.pose(k, i, ms, running, false, false, 0, 0, 0, false);
      k.position.set(0, k.position.y, 0);
      if (!i) {   // the girl hugs the T: cheek to the wood, one arm in front of the stem, one behind
        const sway = Math.sin(t * 2.2) * .03 * ease(3.6, 4.2, t);
        m.holder.position.set(x + squeeze * .015, 0, mix(.3, .4, hug));
        k.rotation.y = mix(1.5, .75, hug) - sway; k.rotation.z = -hug * (.09 + squeeze * .02) - sway;
        // aim each arm at real points on the wood: elbow first, then hand
        m.holder.updateMatrixWorld(true);
        const T = letters[0].userData.home, down = new THREE.Vector3(0, -1, 0);
        const aim = (bone, dx, y, z) => {
          const dir = bone.parent.worldToLocal(new THREE.Vector3(T + dx, y, z)).sub(bone.position).normalize();
          bone.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(down, dir), hug); bone.updateMatrixWorld(true);
        };
        k.limbs.slice(2).forEach((arm, n) => {
          if (n) { aim(arm, -.06, .6, .24); aim(arm.joint, .14, .58, .2); }   // far arm goes round the back
          else { aim(arm, .02, .68, .46); aim(arm.joint, .16, .7, .2); }       // near arm wraps across the front
        });
        return;
      }
      // the boy climbs the k: crouch, step onto its lower leg, balance, jump into the notch, sit
      const hop1 = clamp((t - 2.85) / .45), hop2 = clamp((t - 3.65) / .5), sit = ease(4.05, 4.5, t);
      const bump = (at, len) => Math.sin(clamp((t - at) / len) * Math.PI);
      const crouch = Math.max(bump(2.65, .25), bump(3.3, .2), bump(3.45, .25), bump(4.15, .2) * .6);
      const air = Math.max(Math.sin(hop1 * Math.PI), Math.sin(hop2 * Math.PI));
      const balance = ease(3.25, 3.35, t) * (1 - ease(3.5, 3.65, t));
      // the k gives under his weight at each landing
      const dip = bump(3.3, .25) * .04 + bump(4.15, .35) * .07;
      letters[7].position.y -= dip; letters[7].rotation.z -= dip * .5;
      m.holder.position.set(x, 0, .16); m.holder.updateMatrixWorld(true);
      const hip = k.limbs[0].getWorldPosition(new THREE.Vector3()).y;
      const left = l.home - l.half;
      const stepX = left + .82 * S2, stepY = .2 * S2 + .05;        // feet on the lower leg
      const seatX = left + .77 * S2, seatY = S2 + .06 - hip;     // hips resting on top of the upper arm
      const px = mix(mix(x, stepX, hop1), seatX, hop2);
      const py = mix(mix(0, stepY, hop1), seatY, hop2) + Math.sin(hop1 * Math.PI) * .3 + Math.sin(hop2 * Math.PI) * .38;
      m.holder.position.set(px, py - (hop1 === 1 ? dip : 0) - crouch * .05, .16);
      m.holder.scale.set(.62 * (1 + crouch * .06), .62 * (1 - crouch * .1), .62 * (1 + crouch * .06));
      const turn = ease(3.9, 4.4, t);
      k.rotation.y = mix(-1.5, 0, turn); k.rotation.x = -.08 * sit + crouch * .18;
      k.rotation.z = Math.sin(t * 14) * .07 * balance;
      k.limbs.forEach((limb, n) => {
        const s = Math.sign(limb.position.x);
        if (n < 2) {   // knees bend to push off, tuck in the air, then legs dangle and swing
          const lead = n ? .55 : 1, swing = Math.sin(t * 3 + n * 2.6) * .22 * ease(4.5, 4.9, t);
          const thigh = -crouch * .65 - air * lead * 1.1, knee = crouch * 1.2 + air * lead * 1.4;
          limb.rotation.x = mix(limb.rotation.x + thigh, -1.4, sit); limb.rotation.z = mix(limb.rotation.z, s * .08, sit);
          limb.joint.rotation.x = mix(limb.joint.rotation.x + knee, 1.3 + swing, sit);
        } else {       // arms swing back, reach up, spread to balance, then rest and wave
          limb.rotation.x = mix(limb.rotation.x + crouch * .8 - air * 2.1, .2, sit);
          limb.rotation.z = mix(limb.rotation.z + s * balance * (1.2 + Math.sin(t * 14) * .2), s * .35, sit);
          if (n === 3) { const wave = ease(4.7, 5.1, t); limb.rotation.x = mix(limb.rotation.x, 0, wave); limb.rotation.z = mix(limb.rotation.z, s * (2.4 + Math.sin(t * 8) * .25), wave); }
        }
      });
      // dust kicked up at take-off and at each landing
      let d = 0;
      for (const [at, dx, dy] of [[2.85, goal, .03], [3.3, stepX, stepY], [4.15, seatX, S2 + .03]]) {
        const u = (t - at) / .55;
        for (let n = 0; n < 7; n++, d++) {
          const p = dust[d]; p.visible = u > 0 && u < 1; if (!p.visible) continue;
          p.position.set(dx + (n - 3) * .09 * (.4 + u), dy + rnd(n + 5) * .16 * u, .34);
          p.scale.setScalar(.5 + u); p.material.opacity = .6 * (1 - u);
        }
      }
    });
    ren.render(sc, cam);
    if (t > 7.2 && document.readyState === 'complete') end();
  }
  requestAnimationFrame(frame);
})();
