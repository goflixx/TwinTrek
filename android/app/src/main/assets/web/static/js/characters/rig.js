// Shared rig for background characters. Load after three.min.js, before the other files.
window.TwinTrekExtras = (() => {
  const T = THREE, defs = {}, live = [], mats = {};
  const mat = (c, s = 8) => mats[c + s] || (mats[c + s] = new T.MeshPhongMaterial({ color: c, shininess: s }));
  const add = (p, g, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, s) => {
    const m = new T.Mesh(g, mat(c, s)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; p.add(m); return m;
  };
  const ball = (p, r, c, x, y, z, sx, sy, sz, s) => add(p, new T.SphereGeometry(r, 20, 14), c, x, y, z, sx, sy, sz, s);
  const joint = (p, x, y, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const bone = (p, a, b, len, c) => { add(p, new T.CylinderGeometry(a, b, len, 14), c, 0, -len / 2); ball(p, a, c, 0, 0); ball(p, b, c, 0, -len); };
  const lathe = (p, pts, c, sz) => add(p, new T.LatheGeometry(pts.map(q => new T.Vector2(...q)), 24), c, 0, 0, 0, 1, 1, sz);

  function hairdo(h, o) {
    const c = o.hair, cap = (from, len, t0, t1) => add(h, new T.SphereGeometry(.119, 32, 20, from, len, t0, t1), c, 0, .008, -.006, .95, 1.17, 1.03, 30);
    mat(c, 30).side = T.DoubleSide;
    cap(Math.PI, Math.PI, 0, 2.2);
    if (o.style !== 'bald') cap(Math.PI - .4, Math.PI + .8, 0, 1.45);
    if (o.style !== 'bald') cap(0, 6.3, 0, 1.02).rotation.x = -.27;
    if (o.style === 'long') add(h, new T.CylinderGeometry(.11, .14, .27, 24, 1, true, 1.6, 3.1), c, 0, -.1, -.01).material.side = T.DoubleSide;
    if (o.style === 'bun') ball(h, .06, c, 0, .09, -.12);
    if (o.style === 'pony') { ball(h, .045, c, 0, .05, -.13); ball(h, .05, c, 0, -.05, -.16, .8, 2.1, .8); }
    if (o.style === 'curly') for (let i = 0; i < 40; i++) { const a = i * 2.4, y = 1 - i / 32, r = Math.sqrt(1 - y * y), z = Math.sin(a) * r; if (z < .35 || y > .65) ball(h, .034, c, Math.cos(a) * r * .11, y * .13, z * .115); }
  }

  function face(h, o) {
    const sk = o.skin, lid = o.brow || o.hair;
    // one smooth head shape: full skull narrowing to the chin
    const skull = new T.SphereGeometry(.113, 40, 32), v = skull.attributes.position;
    for (let k = 0; k < v.count; k++) {
      const y = v.getY(k) / .113, z = v.getZ(k), low = Math.max(0, -y);
      v.setX(k, v.getX(k) * .93 * (1 - .3 * low * low));
      v.setY(k, v.getY(k) * 1.13);
      v.setZ(k, z > 0 ? z * (1 - .04 * low) : z * (1 - .25 * low));
    }
    skull.computeVertexNormals(); add(h, skull, sk);
    const eyes = [];
    for (const d of [-1, 1]) {
      const e = joint(h, d * .037, .008, .099); eyes.push(e);
      ball(e, .0125, '#efe9e2', 0, 0, 0, 1.25, .68, .55, 40);
      ball(e, .0068, o.eye || '#4a2c18', 0, 0, .0058, 1, 1, .45, 90);
      ball(e, .0032, '#0b0705', 0, 0, .0085, 1, 1, .5);
      ball(e, .0013, '#ffffff', .0024, .0022, .0103);
      ball(h, .016, sk, d * .037, .019, .097, 1.15, .34, .7);   // upper lid
      ball(h, .016, lid, d * .037, .0165, .1035, 1.05, .09, .3); // lash line
      ball(h, .019, lid, d * .039, .038, .1025, 1.15, .15, .35).rotation.z = -d * .1;
      ball(h, .024, sk, d * .104, -.008, -.006, .38, 1.15, .75);
      ball(h, .012, '#b97c62', d * .112, -.008, -.002, .3, 1, .6);
      if (o.female && !o.child) ball(h, .009, '#d8b45a', d * .11, -.036, -.004);
      if (o.glasses) add(h, new T.TorusGeometry(.025, .0024, 8, 24), '#3a3030', d * .038, .008, .116);
    }
    add(h, new T.CylinderGeometry(.0055, .0105, .052, 10), sk, 0, -.012, .108).rotation.x = -.22;
    ball(h, .0118, sk, 0, -.036, .112, 1.05, .85, .9);
    for (const d of [-1, 1]) ball(h, .0072, sk, d * .01, -.038, .106);
    ball(h, .016, o.lip || '#a8605a', 0, -.061, .1, 1.15, .2, .45, 40);
    ball(h, .015, o.lip || '#b56c62', 0, -.069, .098, 1.05, .28, .45, 40);
    if (o.beard) { ball(h, .066, o.hair, 0, -.092, .04, 1.18, .62, .95); ball(h, .022, o.hair, 0, -.051, .101, 1.35, .25, .45); }
    if (o.glasses) add(h, new T.BoxGeometry(.028, .003, .003), '#3a3030', 0, .012, .117);
    if (o.old) for (const y of [.062, .076]) add(h, new T.BoxGeometry(.055, .0014, .002), '#a9765c', 0, y, .106 - (y - .062) * .5);
    hairdo(h, o);
    if (o.style === 'long') { ball(h, .1, o.hair, 0, -.055, -.055, 1.12, 1.5, .62, 30); for (const d of [-1, 1]) ball(h, .045, o.hair, d * .092, -.09, -.012, .65, 2.2, .8, 30); }
    return eyes;
  }

  function human(o) {
    const g = new T.Group(), body = joint(g, 0, 0), top = joint(body, 0, .92);
    top.rotation.x = o.old ? .16 : 0;
    const f = o.female, w = f ? .9 : 1, trim = o.collar || '#f1ece2';
    const legC = o.skirt ? (o.child ? '#3f5f8a' : o.old ? '#4a4f5c' : '#2f3a52') : o.pants;
    const coat = f && !o.child;
    // torso: hips, waist, chest, shoulders
    lathe(top, [[0, -.05], [.14, -.035], [.152 * (f ? 1.06 : .97), .03], [.126 * w, .17], [.158 * w, .33], [.178 * w, .45], [.15 * w, .52], [.06, .575], [0, .58]], o.shirt, .66);
    if (coat) { // jacket hem over the hips, open front with shirt and lapels
      lathe(top, [[.178, -.085], [.166, .01], [.132, .14]], o.shirt, .7).material.side = T.DoubleSide;
      add(top, new T.BoxGeometry(.05, .5, .012), trim, 0, .21, .1);
      for (const d of [-1, 1]) add(top, new T.BoxGeometry(.035, .17, .014), o.shirt, d * .04, .41, .116).rotation.z = -d * .28;
      for (let i = 0; i < 3; i++) ball(top, .008, '#3a2a20', .034, .06 + i * .09, .108);
    } else {
      add(top, new T.BoxGeometry(.012, .4, .006), trim, 0, .28, .115);
      for (let i = 0; i < 4; i++) ball(top, .007, '#e8e2d6', 0, .13 + i * .1, .12);
      add(top, new T.CylinderGeometry(.141, .143, .045, 24), '#3a2a20', 0, .0, 0, 1, 1, .7);
      add(top, new T.BoxGeometry(.04, .032, .01), '#c9a85a', 0, 0, .104);
    }
    add(top, new T.CylinderGeometry(.038, .047, .11, 18), o.skin, 0, .61);
    for (const d of [-1, 1]) add(top, new T.BoxGeometry(.062, .02, .05), coat ? o.shirt : trim, d * .034, .566, .048).rotation.set(.45, d * .5, -d * .45);
    const head = joint(top, 0, .735); head.scale.setScalar(o.head || 1);
    const eyes = face(head, o);
    // seat of the trousers joins the two legs
    ball(body, .128, legC, 0, .89, 0, f ? 1.12 : 1.02, .72, .74);
    const legs = [-1, 1].map(d => {
      const hip = joint(body, d * .075, .9); bone(hip, .08 * (f ? 1.02 : .98), .054, .42, legC);
      const knee = joint(hip, 0, -.42); bone(knee, .055, .042, .39, legC);
      add(knee, new T.CylinderGeometry(.046, .046, .035, 18), legC, 0, -.375);
      ball(knee, .046, o.shoe, 0, -.42, .004, 1, .85, 1.1, 30);
      ball(knee, .048, o.shoe, 0, -.438, .065, .95, .62, 1.55, 40);
      ball(knee, .05, '#eae4da', 0, -.458, .045, 1, .22, 1.95);
      return { hip, knee };
    });
    const arms = [-1, 1].map(d => {
      const sh = joint(top, d * .188 * w, .455); sh.rotation.z = d * .09;
      ball(sh, .058, o.shirt, -d * .012, -.004, 0, 1, .9, .9); bone(sh, .048, .036, .28, o.shirt);
      const el = joint(sh, 0, -.28), sleeve = coat ? o.shirt : o.skin; bone(el, .035, .025, .245, sleeve);
      if (coat) add(el, new T.CylinderGeometry(.03, .03, .03, 16), trim, 0, -.235);
      else { add(sh, new T.CylinderGeometry(.042, .042, .03, 16), o.shirt, 0, -.25); if (d < 0 && !o.child) add(el, new T.CylinderGeometry(.029, .029, .025, 16), '#22262b', 0, -.22); }
      ball(el, .03, o.skin, 0, -.278, 0, .62, 1.2, 1);
      for (let i = 0; i < 4; i++) bone(joint(el, 0, -.3, -.02 + i * .0135), .0072, .0058, .042, o.skin);
      bone(joint(el, -d * .012, -.266, .026), .0088, .007, .036, o.skin);
      return { sh, el, d };
    });
    if (coat) {
      add(top, new T.BoxGeometry(.016, .5, .01), '#5a3520', .02, .28, .12).rotation.z = .64;
      ball(top, .085, '#7a4a28', -.215, .02, 0, .5, .95, 1.1, 30); ball(top, .086, '#5a3520', -.218, .055, 0, .52, .5, 1.12, 30);
    }
    if (o.cane) add(g, new T.CylinderGeometry(.012, .012, .85, 8), '#5a3a20', .32, .43, .14);
    return { g, legs, arms, head, top, anim(p, a, t, hold) {
      legs.forEach((l, i) => { const q = p + i * Math.PI; l.hip.rotation.x = -Math.sin(q) * .48 * a; l.knee.rotation.x = .04 + Math.max(0, Math.cos(q)) * .95 * a; });
      arms.forEach((r, i) => {
        const held = hold === r.d, s = Math.sin(p + i * Math.PI);
        r.sh.rotation.x = held ? 0 : o.cane && r.d > 0 ? -.3 : s * .42 * a;
        r.sh.rotation.z = r.d * (held ? .32 : .09);
        r.el.rotation.x = held ? -.08 : -.15 - Math.max(0, -s) * .45 * a;
      });
      body.position.y = Math.abs(Math.cos(p)) * .025 * a;
      top.rotation.y = Math.sin(p) * .07 * a;
      top.scale.z = 1 + Math.sin(t * 2) * .015;
      head.rotation.y = Math.sin(t * .5) * .25 * (1 - a);
      const blink = t % 3.7 < .12 ? .1 : 1; eyes.forEach(e => e.scale.y = blink);
    } };
  }

  function pet(o) {
    const g = new T.Group(), body = joint(g, 0, 0), c = o.fur, cat = o.cat;
    ball(body, .17, c, 0, .4, 0, .85, .9, 1.7); ball(body, .15, o.belly, 0, .39, .17, .8, 1, .9);
    const head = joint(body, 0, .57, .29);
    ball(head, .12, c, 0, 0, 0, 1, .95, .95);
    ball(head, cat ? .045 : .065, o.belly, 0, -.035, cat ? .095 : .12, 1, .75, cat ? .8 : 1.35);
    ball(head, .018, cat ? '#d98088' : '#141010', 0, -.018, cat ? .135 : .208, 1, 1, 1, 60);
    for (const d of [-1, 1]) {
      ball(head, .022, cat ? '#8fae3a' : '#4a2a14', d * .047, .025, .097, 1, 1, .6, 90);
      ball(head, .012, '#090604', d * .047, .025, .11, cat ? .4 : 1, 1.2, .5);
      ball(head, .004, '#ffffff', d * .047 + .006, .033, .118);
      if (cat) { add(head, new T.ConeGeometry(.045, .09, 4), c, d * .068, .115, 0).rotation.z = -d * .25;
        for (const y of [-.03, -.048]) add(head, new T.BoxGeometry(.11, .0015, .0015), '#eeeeee', d * .08, y, .11).rotation.z = d * y * 4; }
      else ball(head, .055, o.ear, d * .11, .01, -.01, .45, 1.5, .85).rotation.z = d * .3;
    }
    const legs = [[-1, .19], [1, .19], [-1, -.19], [1, -.19]].map(([d, z]) => {
      const hip = joint(body, d * .085, .34, z); bone(hip, .05, .033, .15, c);
      const knee = joint(hip, 0, -.15); bone(knee, .032, .028, .15, c); ball(knee, .04, o.belly, 0, -.16, .02, 1, .65, 1.3);
      return { hip, knee };
    });
    let tip = joint(body, 0, .46, -.27); const tail = [];
    for (let i = 0; i < (cat ? 7 : 4); i++) { tail.push(tip); bone(tip, .032 - i * .002, .03 - i * .002, .075, c); tip = joint(tip, 0, -.075); }
    return { g, anim(p, a, t) {
      const off = cat ? [0, Math.PI, 4.71, 1.57] : [0, Math.PI, Math.PI, 0];
      legs.forEach((l, i) => { const q = p + off[i]; l.hip.rotation.x = -Math.sin(q) * .5 * a; l.knee.rotation.x = Math.max(0, Math.cos(q)) * .8 * a; });
      tail.forEach((s, i) => { s.rotation.x = i ? (cat ? .18 : .1) : (cat ? 2.3 : 2); s.rotation.z = Math.sin(t * (cat ? 2 : 9) - i * .6) * (cat ? .15 : .2); });
      body.position.y = Math.abs(Math.sin(p)) * .018 * a; head.rotation.y = Math.sin(t * .7) * .35 * (1 - a * .6); head.rotation.x = Math.sin(t * 1.3) * .05;
    } };
  }

  // spawn(name, scene, {x, y, z, range, speed, face}); range 0 = stands still
  function spawn(name, scene, at = {}) {
    const d = defs[name], root = new T.Group();
    const parts = (d.pair || [name]).map((n, i) => {
      const o = defs[n], r = o.pet ? pet(o) : human(o);
      r.g.scale.setScalar(o.size); if (d.pair) r.g.position.x = i ? .36 * o.size : -.36 * o.size;
      root.add(r.g); return { r, size: o.size, hold: d.pair ? (i ? -1 : 1) : 0 };
    });
    root.position.set(at.x || 0, at.y || 0, at.z || 0); scene.add(root);
    const c = { root, parts, x0: root.position.x, range: at.range || 0, speed: at.speed ?? d.speed ?? 1, face: at.face || 0, dir: 1, p: 0, t: Math.random() * 9 };
    if (!at.posed) live.push(c); return c;   // posed: the caller moves the joints itself
  }
  // call once per frame with seconds since the last frame
  function update(dt) {
    for (const c of live) {
      const a = c.range ? 1 : 0; c.t += dt;
      if (a) { c.root.position.x += c.dir * c.speed * dt; const off = c.root.position.x - c.x0; if (Math.abs(off) > c.range) c.dir = -Math.sign(off); }
      c.root.rotation.y = a ? c.dir * Math.PI / 2 : c.face;
      c.p += a * c.speed * dt * 5 / c.parts[0].size;
      c.parts.forEach(q => q.r.anim(c.p, a, c.t, q.hold));
    }
  }
  const clear = () => { live.forEach(c => c.root.parent && c.root.parent.remove(c.root)); live.length = 0; };
  return { define: (n, o) => defs[n] = o, spawn, update, clear, names: () => Object.keys(defs) };
})();
