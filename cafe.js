// 室內：海邊咖啡廳的長窗口，加上木質牆面、編織吊燈、藤蔓與盆栽
// 1 單位 6.5 公分，y=0 是吧檯面（離地 75 公分）。天花板 290 公分、窗頂 210 公分、整間寬約 5.2 公尺
export const RW = 40, RD = 50, RC = 33, WIN = { x: 34, y0: -.05, y1: 21 }, POST = [-12.4, 12.4], PEND = [[-13.6, 9, -3], [13.8, 9.5, -3.4], [-27.5, 9.6, -2.6], [28, 9.2, -2.8]];
export const HOUSE = { A: RW + 1.4, z0: -7.5, z1: RD + 1.6, h0: 34, h1: 52 };

// 木紋：一片片木板，細木紋、毛孔、節疤和板縫都畫出來。lay 為真時木板橫放
export function woodTex(tex, { size = 1024, n = 8, tones, dark, light, seam, seed = 5, lay = false }) {
  let sd = seed; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  return tex(size, size, (g, w, h) => {
    if (lay) { g.translate(w, 0); g.rotate(Math.PI / 2) } const b = w / n;
    for (let i = 0; i < n; i++) {
      g.save(); g.beginPath(); g.rect(i * b, 0, b, h); g.clip(); g.fillStyle = tones[(i * 3 + (i >> 2)) % tones.length]; g.fillRect(i * b, 0, b, h);
      const f = rnd() * 9, kx = i * b + b * (.25 + rnd() * .5), ky = rnd() * h, knot = rnd() > .45, bend = (x, y) => { const d = y - ky, a = Math.exp(-(d * d) / (b * b * .5)); return x + Math.sin(y / h * Math.PI * 2 + f) * b * .05 + (knot ? Math.sign(x - kx || 1) * a * b * .15 * Math.exp(-Math.abs(x - kx) / (b * .35)) : 0) };
      for (let k = 0; k < 46; k++) { const x = i * b + b * (k + rnd()) / 46, o = rnd(); g.strokeStyle = o > .3 ? dark : light; g.globalAlpha = .1 + rnd() * .32; g.lineWidth = .8 + rnd() * rnd() * 4.2; g.beginPath(); for (let y = -8; y <= h + 16; y += 16) g.lineTo(bend(x, y), y); g.stroke() }
      g.strokeStyle = dark; g.lineWidth = 1.1; for (let k = 0; k < 240; k++) { const x = i * b + rnd() * b, y = rnd() * h; g.globalAlpha = .18 + rnd() * .3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() - .5, y + 5 + rnd() * 16); g.stroke() }
      if (knot) for (let k = 5; k > 0; k--) { g.globalAlpha = k === 1 ? .8 : .28; g.fillStyle = dark; g.beginPath(); g.ellipse(kx, ky, b * .018 * k, b * .034 * k, 0, 0, 7); g.fill() }
      g.globalAlpha = 1; g.restore(); g.fillStyle = seam; g.fillRect(i * b, 0, 3.5, h); g.fillRect(i * b, (i * 397 + 160) % h, b, 3.5); g.globalAlpha = .3; g.fillStyle = light; g.fillRect(i * b + 3.5, 0, 1.6, h); g.globalAlpha = 1
    }
  });
}

export function cafe({ T, S, mesh, tex }) {
  const room = new T.Group(); room.userData = { id: 0 }; S.add(room);
  let sd = 23; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, N = { cast: false }, K = '#4b362d', LEN = RD + 5.4, MZ = (RD - 5.4) / 2, FL = -11.5;
  const put = (g, c, part, o) => mesh(room, g, c, part, { ...N, ...o }), box = (w, h, d, x, y, z, c, part, r) => put(new T.BoxGeometry(w, h, d), c, part, { p: [x, y, z], ...(r ? { r } : {}) });
  const plane = (w, d) => { const g = new T.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); return g };
  const wall = woodTex(tex, { tones: ['#cf9d6c', '#c7935f', '#d6a777', '#bf8a57'], dark: '#8a5a33', light: '#eac79a', seam: '#74492a', seed: 23 }), floor = woodTex(tex, { tones: ['#9a6742', '#8f5d3a', '#a4714a', '#87573a'], dark: '#573522', light: '#c08a5e', seam: '#4b2f20', seed: 91 }), beam = woodTex(tex, { size: 512, n: 2, tones: ['#4f392f', '#473229'], dark: '#2c1e19', light: '#7a5a48', seam: '#33231d', seed: 7 });
  const rep = (t, x, y) => { t = t.clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); t.needsUpdate = true; return t }, post = (w, h, d, x, y, z, part) => put(new T.BoxGeometry(w, h, d), 0, part, { map: rep(beam, 1, Math.max(1, Math.max(w, h, d) / 14)), p: [x, y, z] });
  const plaster = tex(1024, 512, (g, w, h) => { g.fillStyle = '#8f9f78'; g.fillRect(0, 0, w, h); for (const [c, n, a, b] of [['#869670', 260, 20, 90], ['#99a983', 220, 16, 70], ['#7d8d69', 700, 2, 8], ['#a7b592', 700, 2, 7]]) { g.fillStyle = c; for (let i = 0; i < n; i++) { g.globalAlpha = .35; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, a + rnd() * (b - a), (a + rnd() * (b - a)) * .45, rnd() * 3, 0, 7); g.fill() } } g.globalAlpha = 1 });

  // 正面：沒有玻璃的長窗口
  { const s = new T.Shape([[-RW, -12.2], [RW, -12.2], [RW, RC], [-RW, RC]].map(p => new T.Vector2(...p))); s.holes.push(new T.Path([[-WIN.x, -.8], [-WIN.x, WIN.y1], [WIN.x, WIN.y1], [WIN.x, -.8]].map(p => new T.Vector2(...p)))); put(new T.ShapeGeometry(s), 0, 10, { map: rep(wall, 1 / 13, 1 / 13), p: [0, 0, -5.4] }) }
  const sill = woodTex(tex, { n: 2, tones: ['#a96f43', '#b2784a'], dark: '#6d4125', light: '#d79c69', seam: '#a96f43', seed: 41, lay: true }); put(new T.BoxGeometry(WIN.x * 2 + 1.4, .7, 2.3), 0, 13, { map: rep(sill, 5, 1), p: [0, -.4, -6.35] });
  { const g = new T.BoxGeometry(RW * 2, 1.5, 1.5); put(g, 0, 12, { map: rep(rot(beam, T), 6, 1), p: [0, WIN.y1 + .5, -5.7] }) } for (const x of [-WIN.x, ...POST, WIN.x]) post(1, WIN.y1 + .4, 1, x, WIN.y1 / 2, -5.8, 12); for (let x = -36; x <= 36; x += 9) post(1.3, 1.8, LEN + 1, x, RC - 1, MZ, 12);

  // 側牆和後牆：下半木板、上半苔綠
  const side = (w, p, r, a, b) => { put(new T.PlaneGeometry(w, 17.2), 0, a, { map: rep(wall, w / 13, 1.3), p: [p[0], FL + 8.6 - .7, p[1]], r, glow: .55 }); put(new T.PlaneGeometry(w, RC - 4.9), 0, b, { map: rep(plaster, w / 40, .7), p: [p[0], (RC + 4.9) / 2, p[1]], r, glow: .55 }) };
  side(LEN, [-RW, MZ], [0, Math.PI / 2, 0], 4, 5); side(LEN, [RW, MZ], [0, -Math.PI / 2, 0], 4, 5); side(RW * 2, [0, RD], [0, Math.PI, 0], 6, 7);
  for (const s of [-1, 1]) { box(.5, .6, LEN, s * (RW - .2), 5, MZ, K, 12); put(new T.BoxGeometry(3.2, .45, 16), 0, 13, { map: rep(sill, 1, 1), p: [s * (RW - 1.6), 13, 6] }) } box(RW * 2, .6, .5, 0, 5, RD - .2, K, 12);
  put(plane(RW * 2, LEN), 0, 2, { map: rep(floor, 6, 4.2), p: [0, FL, MZ] }); put(plane(RW * 2, LEN), '#e9d9bf', 9, { p: [0, RC, MZ] });
  // 後牆的門窗
  box(19, 16, .3, 13, 13, RD - .2, K, 8); for (const a of [-1, 1]) for (const b of [-1, 1]) put(new T.PlaneGeometry(8.4, 6.9), '#dfe9e2', 9, { p: [13 + a * 4.5, 13 + b * 3.7, RD - .5], r: [0, Math.PI, 0], glow: .55 }); box(15, 33, .4, -14, 5, RD - .2, K, 8); put(new T.BoxGeometry(13, 31.5, .4), 0, 9, { map: rep(wall, 1, 1), p: [-14, 4.6, RD - .4] });

  // 編織吊燈：直徑約 36 公分，燈口離吧檯面約 60 公分；藤條一上一下交錯
  const weave = tex(1024, 256, (g, w, h) => { g.fillStyle = '#8f5f33'; g.fillRect(0, 0, w, h); const a = 16, b = 16; for (let y = 0; y < h / b; y++) for (let x = 0; x < w / a; x++) { const o = (x + y) % 2; g.fillStyle = o ? '#e0b173' : '#c08a4d'; if (o) { g.fillRect(x * a, y * b + 2, a, b - 4); g.fillStyle = '#f3cf98'; g.fillRect(x * a, y * b + 4, a, 2.5); g.fillStyle = '#a8743f'; g.fillRect(x * a, y * b + b - 5, a, 2.5) } else { g.fillRect(x * a + 2, y * b, a - 4, b); g.fillStyle = '#dcab6c'; g.fillRect(x * a + 4, y * b, 2.5, b) } } });
  const lamps = PEND.map(([x, y, z], i) => { const k = [1.12, 1, 1.05, 1.12][i], q = 1.95 * k; put(new T.LatheGeometry([[2.5, 0], [2.46, .3], [2.36, .65], [2.05, 1.15], [1.7, 1.48], [1.2, 1.76], [.45, 1.95]].map(([r, h]) => new T.Vector2(r * k, h * k)), 44), 0, 16, { map: weave, p: [x, y, z] }); put(new T.TorusGeometry(2.5 * k, .1, 7, 44).rotateX(Math.PI / 2), '#8a5836', 17, { p: [x, y, z] }); put(new T.CylinderGeometry(.42 * k, .5 * k, .5, 16), K, 17, { p: [x, y + q + .15, z] }); put(new T.CylinderGeometry(.05, .05, RC - y - q, 6), K, 17, { p: [x, (RC + y + q) / 2, z] }); return put(new T.SphereGeometry(.7 * k, 18, 14), '#ffe9ad', 15, { p: [x, y + .5 * k, z], glow: 1 }) });

  // 植物：葉子沿中肋對折、尖端下垂；同一種綠合成一個物件
  const green = [[], [], []], hue = [[], [], []], stem = [], UP = new T.Vector3(0, 1, 0), LS = [0, .2, .48, .76, 1], LQ = [0, .8, 1, .62, 0];
  const leaf = (k, p, dir, s, w = .5) => { const a = dir.clone().normalize(), b = new T.Vector3().crossVectors(a, UP); if (b.lengthSq() < .01) b.set(1, 0, 0); b.normalize(); const c = new T.Vector3().crossVectors(b, a).multiplyScalar(s * .16), M = LS.map(t => p.clone().addScaledVector(a, s * t).addScaledVector(c, -2.4 * t * (1 - t)).addScaledVector(UP, -s * .22 * t * t)), E = d => M.map((m, i) => m.clone().addScaledVector(b, d * s * w * LQ[i]).addScaledVector(c, 1.7 * LQ[i])), l = E(1), r = E(-1), sh = .86 + rnd() * .26, put3 = (q, u) => { green[k].push(q.x, q.y, q.z); hue[k].push(u, u, u) };
    for (const [e, f] of [[l, 1.06], [r, .92]]) for (let i = 0; i < 4; i++) { const T3 = i === 0 ? [[M[0], .8], [e[1], 1], [M[1], .82]] : i === 3 ? [[M[3], .82], [e[3], 1], [M[4], .95]] : [[M[i], .82], [e[i], 1], [M[i + 1], .82], [M[i + 1], .82], [e[i], 1], [e[i + 1], 1]]; for (const [q, u] of T3) put3(q, u * f * sh) } };
  const V = (x, y, z) => new T.Vector3(x, y, z), tube = (a, r) => stem.push(new T.TubeGeometry(new T.CatmullRomCurve3(a), 12, r, 5));
  const vine = (x, y, z, L, s = .95) => { const A = [], f = rnd() * 6; for (let i = 0; i <= 5; i++) A.push(V(x + Math.sin(i * 1.1 + f) * .4, y - L * i / 5, z + Math.cos(i * 1.3 + f) * .25)); tube(A, .05); const c = new T.CatmullRomCurve3(A), n = Math.ceil(L / .5); for (let i = 0; i < n; i++) { const a = i * 2.4 + f; leaf(i % 3 ? 0 : 1, c.getPoint((i + .5) / n), V(Math.cos(a), -.75, Math.sin(a) * .8 + .25), s * (1.15 - .4 * i / n)) } };
  const pot = (x, y, z, r, h, c, part = 3) => { put(new T.CylinderGeometry(r, r * .74, h, 28), c, part, { p: [x, y + h / 2, z] }); put(new T.CylinderGeometry(r * 1.09, r * 1.09, h * .2, 28, 1, true), c, part + 1, { p: [x, y + h * .92, z] }); put(new T.CylinderGeometry(r * .98, r * .98, .06, 24), '#4a3527', part + 1, { p: [x, y + h * .93, z] }) };
  const bush = (x, y, z, n, s, h, k, w) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + x, q = .35 + .65 * (i / n), b = V(x, y, z), e = V(x + Math.cos(a) * h * .5 * q, y + h * (1.05 - .6 * q), z + Math.sin(a) * h * .4 * q); tube([b, V((b.x + e.x) / 2, (b.y + e.y) / 2 + h * .15, (b.z + e.z) / 2), e], .06); leaf((i + k) % 3, e, V(Math.cos(a), .15, Math.sin(a) + .3), s * (.8 + rnd() * .4), w) } };
  // 窗樑垂下的藤蔓，集中在兩側，中間留給海
  for (const [x, L] of [[-32, 14], [-30, 9], [-27.6, 12.5], [-25, 7], [-22.4, 13.4], [-20, 9.4], [-17.6, 12.4], [-15.4, 13.6], [-13.3, 12.2], [-10.8, 10.6], [-7, 6], [7.4, 6.4], [10.9, 10.8], [13.4, 12.6], [15.3, 13.8], [18, 11], [20.4, 13.6], [23, 8], [25.6, 12.8], [28.6, 10], [31.6, 13.6]]) vine(x, WIN.y1 - .1, -4.8 + rnd() * .5, L + rnd() * .5, 1.05);
  // 窗台、吧檯兩端與地上的盆栽
  pot(-14.9, -.05, -6.3, 1.1, 1.65, '#d9d2c4'); bush(-14.9, 1.5, -6.3, 15, 1.65, 3.2, 0, .42); pot(-17.9, -.05, -6.2, .8, 1.15, '#b9704f'); bush(-17.9, 1.05, -6.2, 11, 1, 1.7, 1, .34); pot(15, -.05, -6.3, 1, 1.5, '#8f9f9a'); bush(15, 1.35, -6.3, 13, 1.45, 2.7, 2, .3); pot(17.8, -.05, -6.2, .75, 1, '#d9d2c4'); bush(17.8, .95, -6.2, 12, 1, 1.4, 0, .5);
  pot(-26, -.05, -6.2, .95, 1.4, '#8f9f9a'); bush(-26, 1.3, -6.2, 13, 1.3, 2.4, 2, .32); pot(27, -.05, -6.2, .95, 1.4, '#b9704f'); bush(27, 1.3, -6.2, 12, 1.3, 2.4, 1, .36);
  pot(-35.4, -.04, -2.2, 1.7, 2.4, '#c98f5c'); bush(-35.4, 2.2, -2.2, 24, 2.6, 6.4, 0, .4); pot(35.6, -.04, -2.4, 1.5, 2.1, '#d9d2c4'); bush(35.6, 1.9, -2.4, 20, 2.2, 5.4, 1, .34);
  pot(-35, FL, 13, 2.8, 5.4, '#c98f5c'); bush(-35, FL + 5, 13, 28, 4.2, 16, 0, .4); pot(35.4, FL, 14, 2.4, 4.8, '#d9d2c4'); bush(35.4, FL + 4.4, 14, 24, 3.4, 13, 1, .34);
  for (const s of [-1, 1]) for (const [z, c] of [[1, '#b9704f'], [5.8, '#d9d2c4'], [11, '#8f9f9a']]) { pot(s * (RW - 1.8), 13.2, z, 1, 1.45, c); bush(s * (RW - 1.8), 14.5, z, 10, 1.35, 2.2, Math.round(z), .4); vine(s * (RW - 2.8), 14.4, z + .4, 5 + rnd() * 4, .9) }
  ['#5f8a4c', '#7ea75a', '#477347'].forEach((c, i) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(green[i], 3)); g.setAttribute('color', new T.Float32BufferAttribute(hue[i], 3)); g.computeVertexNormals(); put(g, c, 11, { vc: true }) });
  { const P = [], Q = []; for (let g of stem) { g = g.toNonIndexed(); for (const v of g.attributes.position.array) P.push(v); for (const v of g.attributes.normal.array) Q.push(v) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); put(g, '#5c7340', 11) }
  return { room, lamps };
}
const rot = (t, T) => { t = t.clone(); t.rotation = Math.PI / 2; t.needsUpdate = true; return t };
