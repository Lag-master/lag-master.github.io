// 你坐的椅子：照 IKEA ALEFJÄLL 金棕色款做（寬深 64、座面離地 50、總高 95 公分），加上滑椅子換位置的動作
export function chairOf({ T, S, mesh, tex, id, floor, RM }) {
  const V = (x, y, z) => new T.Vector3(x, y, z), g = new T.Group(), top = new T.Group(), base = new T.Group(); g.userData = { id }; g.position.y = floor; S.add(g); g.add(top, base);
  let sd = 61; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, K = '#26242b', K2 = '#38353f', SY = 6.5;
  const put = (par, geo, c, part, o) => { const m = mesh(g, geo, c, part, o); par.add(m); return m };

  // 皮革：細皮紋，加上從釦子放射出去的皺褶和邊緣縫線
  const hide = btn => tex(1024, 1024, (c, w, h) => {
    c.fillStyle = '#c47a43'; c.fillRect(0, 0, w, h); for (const [q, n, a, b, o] of [['#b56c38', 90, 40, 150, .22], ['#d28c55', 80, 30, 120, .25], ['#a45f30', 5200, 1, 3, .28], ['#dd9c66', 3600, 1, 2.6, .25]]) { c.fillStyle = q; c.globalAlpha = o; for (let i = 0; i < n; i++) { c.beginPath(); c.ellipse(rnd() * w, rnd() * h, a + rnd() * (b - a), (a + rnd() * (b - a)) * .7, rnd() * 3, 0, 7); c.fill() } }
    for (const [bx, by] of btn) { const x = bx * w, y = by * h; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + rnd() * .3, L = 70 + rnd() * 120; for (const [col, off, lw] of [['#8c4d26', 0, 5], ['#e2a570', 6, 3]]) { c.globalAlpha = .55; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14 + off); c.quadraticCurveTo(x + Math.cos(a + .15) * L * .6, y + Math.sin(a + .15) * L * .6 + off, x + Math.cos(a) * L, y + Math.sin(a) * L + off); c.stroke() } } }
    c.globalAlpha = .8; c.strokeStyle = '#8c4d26'; c.lineWidth = 6; c.strokeRect(34, 34, w - 68, h - 68); c.globalAlpha = 1
  });
  // 靠墊：圓角方形、中間鼓起，釦子的位置往下凹
  const pillow = (w, d, h, btn = [], n = 6, N = 40) => { const v = [], uv = [], ix = [], M = N + 1; for (const f of [1, -1]) { const o = v.length / 3; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const a = Math.sin((i / N * 2 - 1) * Math.PI / 2), b = Math.sin((j / N * 2 - 1) * Math.PI / 2), k = 1 / Math.max(1e-3, (Math.abs(a) ** n + Math.abs(b) ** n) ** (1 / n)), m = Math.max(Math.abs(a), Math.abs(b)), x = a * m * k, z = b * m * k, e = Math.max(0, 1 - m ** 5) ** .42; let y = h / 2 * e * (.82 + .18 * (1 - m * m)); if (f > 0) for (const [p, q] of btn) { const r = Math.hypot((x / 2 + .5 - p) * w, (z / 2 + .5 - q) * d); y -= .34 * Math.exp(-r * r / .55) + .1 * Math.exp(-r / 1.1) } v.push(x * w / 2, y * f, z * d / 2); uv.push(x / 2 + .5, .5 - z / 2) } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = o + j * M + i, b = a + 1, c = a + M, e = c + 1; f > 0 ? ix.push(a, c, b, b, c, e) : ix.push(a, b, c, b, e, c) } } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(v, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals(); return q };
  const pipe = (w, d, r, n = 6) => { const P = []; for (let i = 0; i < 64; i++) { const a = i / 64 * 6.2832, c = Math.cos(a), s = Math.sin(a), k = 1 / (Math.abs(c) ** n + Math.abs(s) ** n) ** (1 / n); P.push(V(c * k * w / 2, 0, s * k * d / 2)) } return new T.TubeGeometry(new T.CatmullRomCurve3(P, true), 128, r, 6, true) };
  const tube = (P, r = .19) => new T.TubeGeometry(new T.CatmullRomCurve3(P, false, 'catmullrom', .35), 60, r, 8), cyl = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n), ball = (r, x, y, z) => { const q = new T.SphereGeometry(r, 12, 8); q.translate(x, y, z); return q };

  // 坐墊與椅背
  const sb = [[.32, .5], [.68, .5]], bb = [[.3, .5], [.7, .5]], sh = hide(sb), bh = hide(bb), ah = hide([]);
  put(top, pillow(7.85, 6.9, 1.7, sb, 5), 0, 3, { map: sh, p: [0, SY + .4, 0] }); put(top, pipe(7.7, 6.75, .075, 5), '#8a4b26', 4, { p: [0, SY + .72, 0] }); put(top, pipe(7.7, 6.75, .075, 5), '#8a4b26', 4, { p: [0, SY + .05, 0] });
  const back = new T.Group(); back.position.set(0, SY + 5.4, 3.7); back.rotation.x = -.14; top.add(back); const bk = new T.Group(); bk.rotation.x = -Math.PI / 2; back.add(bk);
  put(bk, pillow(7.3, 5.4, 1.5, bb, 4), 0, 5, { map: bh }); put(bk, pipe(7.18, 5.3, .075, 4), '#8a4b26', 6, { p: [0, .28, 0] }); put(bk, pipe(7.18, 5.3, .075, 4), '#8a4b26', 6, { p: [0, -.28, 0] });
  for (const [p] of sb) put(top, ball(.16, (p - .5) * 7.85, SY + .94, 0), '#8a4b26', 7); for (const [p] of bb) put(bk, ball(.16, (p - .5) * 7.3, .4, 0), '#8a4b26', 7);
  // 黑色管狀扶手：從座墊下方往前上折，再沿著扶手墊往後接到椅背
  for (const s of [-1, 1]) {
    put(top, tube([V(s * 2.6, SY - .75, 1.6), V(s * 4.3, SY - .72, 1.5), V(s * 4.62, SY - .3, 1.1), V(s * 4.62, SY + 1.5, .1), V(s * 4.62, SY + 2.9, -.75), V(s * 4.62, SY + 3.35, -.5), V(s * 4.62, SY + 3.38, .8), V(s * 4.6, SY + 3.38, 3), V(s * 4.2, SY + 3.42, 4.1), V(s * 2.4, SY + 3.5, 4.75), V(0, SY + 3.5, 4.85)]), K, 8);
    put(top, pillow(1.55, 4.7, .95, [], 4, 20), 0, 9, { map: ah, p: [s * 4.62, SY + 3.75, .75] }); put(top, pipe(1.5, 4.62, .055, 4), '#8a4b26', 10, { p: [s * 4.62, SY + 3.8, .75] });
    put(top, new T.BoxGeometry(.55, 5.4, .16), K2, 8, { p: [s * 1.1, SY + 1.9, 4.35], r: [-.14, 0, 0] })
  }
  put(top, new T.BoxGeometry(4.2, .9, 3.6), K, 7, { p: [0, SY - .95, .4] }); put(top, new T.BoxGeometry(3.4, .3, 1.2), K2, 8, { p: [0, SY - .8, 3.6] });
  for (const [s, z] of [[-1, -.4], [1, .9]]) { put(top, cyl(.09, .09, 2.6, 8), K2, 8, { p: [s * 3.2, SY - 1.1, z], r: [0, 0, Math.PI / 2] }); put(top, cyl(.24, .2, .8, 12), K, 9, { p: [s * 4.5, SY - 1.1, z], r: [0, 0, Math.PI / 2] }) }
  // 氣壓桿、五爪椅腳和輪子
  put(base, cyl(.28, .28, 2.6), '#55525e', 3, { p: [0, 4.3, 0] }); put(base, cyl(.48, .55, 2.2), K, 4, { p: [0, 2.7, 0] }); put(base, cyl(.75, .85, .8), K, 5, { p: [0, 1.75, 0] }); const wheels = [];
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832 + .3, leg = new T.Group(); leg.rotation.y = a; base.add(leg); const q = new T.BoxGeometry(.75, .55, 4.4), p = q.attributes.position; for (let k = 0; k < p.count; k++) { const f = p.getZ(k) / 4.4 + .5; p.setX(k, p.getX(k) * (1 - .3 * f)); p.setY(k, p.getY(k) * (1 - .35 * f) - .5 * f) } q.computeVertexNormals(); put(leg, q, K, 5, { p: [0, 1.85, 2.5] }); const w = new T.Group(); w.position.set(0, .48, 4.55); leg.add(w); wheels.push([w, a]); put(w, cyl(.09, .09, .9, 8), '#55525e', 6, { p: [0, .55, 0] }); for (const s of [-1, 1]) put(w, cyl(.46, .46, .28, 20), K2, 7, { p: [s * .25, 0, .28], r: [0, 0, Math.PI / 2] }); put(w, new T.BoxGeometry(.24, .5, .8), K, 6, { p: [0, .16, .2] }) }

  // ---------- 滑椅子 ----------
  const o = { g, x: 0, z: 0, turn: 0, goal: 0, spot: null, u: 1, roll: 0, pitch: 0, bob: 0, look: 0, lift: 0, move: null }, st = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }; let vx = 0, vz = 0, rv = 0, pv = 0, gx = 0, gz = 0, dist = 0;
  o.set = s => { o.spot = s; o.x = s.x; o.z = s.z; o.turn = o.goal = s.yaw || 0; o.move = null; o.u = 1; o.tick(0) };
  // 蹬地起步、滑行、最後煞停；up 是滑到一半以後要做的事，cb 是停下來之後
  o.go = (s, cb) => { const d = Math.hypot(s.x - o.x, s.z - o.z), near = Math.round((o.turn - (s.yaw || 0)) / 6.2832) * 6.2832 + (s.yaw || 0); o.spot = s; if (RM || d < .05) { o.x = s.x; o.z = s.z; o.goal = near; if (RM) o.turn = near; o.move = null; o.u = 1; cb && cb(); return } o.move = { x: o.x, z: o.z, dx: s.x - o.x, dz: s.z - o.z, a: o.turn, b: near, t: 0, T: .8 + Math.sqrt(d) * .34, cb }; o.u = 0 };
  o.tick = dt => {
    const px = o.x, pz = o.z, m = o.move; if (m) { m.t += dt; const u = o.u = Math.min(1, m.t / m.T), s = u * u * u * (u * (u * 6 - 15) + 10), L = Math.hypot(m.dx, m.dz); o.x = m.x + m.dx * s; o.z = m.z + m.dz * s; o.turn = o.goal = m.a + (m.b - m.a) * st(.1, .95, u); const side = Math.cos(o.turn) * m.dx - Math.sin(o.turn) * m.dz; o.look = -.07 * Math.sign(side) * Math.min(1, Math.abs(side) / 6) * Math.sin(Math.PI * st(0, 1, u)); dist += Math.hypot(o.x - px, o.z - pz); o.bob = Math.sin(dist * 2.6) * .004 * Math.min(1, L) * (1 - st(.7, 1, u)); const h = Math.atan2(m.dx, m.dz); for (const [w, a] of wheels) { let e = h - a - w.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); w.rotation.y += e * Math.min(1, dt * 14) } if (u >= 1) { o.move = null; o.look = o.bob = 0; m.cb && m.cb() } } else o.turn += (o.goal - o.turn) * (RM ? 1 : 1 - Math.exp(-dt * 7));
    // 身體的慣性：起步往後仰，煞車往前傾，側滑時往反方向倒
    if (dt > 0 && !RM) { const nx = (o.x - px) / dt, nz = (o.z - pz) / dt, ax = Math.max(-90, Math.min(90, (nx - vx) / dt)), az = Math.max(-90, Math.min(90, (nz - vz) / dt)), c = Math.cos(o.turn), s = Math.sin(o.turn), e = 1 - Math.exp(-dt * 7), sx = gx += (ax * c - az * s - gx) * e, fz = gz += (-(ax * s + az * c) - gz) * e; vx = nx; vz = nz; rv += (sx * .00028 - o.roll) * 60 * dt - rv * 9 * dt; pv += (fz * .00024 - o.pitch) * 60 * dt - pv * 9 * dt; o.roll += rv * dt * 6; o.pitch += pv * dt * 6 }
    { const up = o.spot && o.spot.up || 0; o.lift += (up - o.lift) * (RM || !dt ? 1 : 1 - Math.exp(-dt * 3)) }
    g.position.x = o.x; g.position.z = o.z; top.rotation.y = o.turn
  };
  return o;
}
