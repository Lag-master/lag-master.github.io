// 室內：東部海邊咖啡廳的長窗口，加上木質牆面、編織吊燈、藤蔓與盆栽
export const WIN = { x: 21, y0: -.6, y1: 12.6 }, POST = [-12.6, 12.6], PEND = [[-9.4, 8.5, -2.9], [9.8, 8.9, -3.4]];

export function cafe({ T, S, mesh, tex }) {
  const room = new T.Group(); room.userData = { id: 0 }; S.add(room);
  let sd = 23; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, N = { cast: false }, K = '#4b362d';
  const put = (g, c, part, o) => mesh(room, g, c, part, { ...N, ...o }), box = (w, h, d, x, y, z, c, part, r) => put(new T.BoxGeometry(w, h, d), c, part, { p: [x, y, z], ...(r ? { r } : {}) });
  const plane = (w, d) => { const g = new T.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); return g };

  // 木板：直的當牆，橫的當地板
  const boards = (tones, seam, grain) => tex(512, 512, (g, w, h) => {
    const n = 8, b = w / n; for (let i = 0; i < n; i++) { g.fillStyle = tones[(i * 3) % tones.length]; g.fillRect(i * b, 0, b, h); g.strokeStyle = grain; g.lineWidth = 3; for (let k = 0; k < 3; k++) { const x = i * b + 12 + rnd() * (b - 24), y = rnd() * h, L = 90 + rnd() * 200; g.beginPath(); for (let s = 0; s <= 12; s++) g.lineTo(x + Math.sin(s * .6 + k) * 3, y + L * s / 12); g.stroke() } g.fillStyle = seam; g.fillRect(i * b, 0, 5, h); g.fillRect(i * b, (i * 197 + 60) % h, b, 5) }
  });
  const wall = boards(['#cf9d6c', '#c7935f', '#d6a777', '#bf8a57'], '#8f6038', '#b98350'), floor = boards(['#9a6742', '#8f5d3a', '#a4714a', '#87573a'], '#5f3d29', '#7d5136');
  const rep = (t, x, y) => { t = t.clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); t.needsUpdate = true; return t };

  // 正面：沒有玻璃的長窗口
  { const s = new T.Shape([[-27, -12.2], [27, -12.2], [27, 22], [-27, 22]].map(p => new T.Vector2(...p))); s.holes.push(new T.Path([[-WIN.x, -1.2], [-WIN.x, WIN.y1], [WIN.x, WIN.y1], [WIN.x, -1.2]].map(p => new T.Vector2(...p)))); put(new T.ShapeGeometry(s), 0, 10, { map: rep(wall, 1 / 13, 1 / 13), p: [0, 0, -5.4] }) }
  box(43, .5, 2.9, 0, -.85, -6, '#a96f43', 13); box(43, .35, .3, 0, -1.25, -4.7, '#7d4f31', 14); box(54, 1, 1.1, 0, 12.9, -5.6, K, 12); for (const x of [-21, ...POST, 21]) box(.55, 13.9, .7, x, 5.8, -5.7, K, 12); for (let x = -24; x <= 24; x += 6) box(.9, 1.3, 41, x, 21.2, 13, K, 12);

  // 側牆和後牆：下半木板、上半苔綠
  const G = '#8f9f78', side = (w, p, r, a, b) => { put(new T.PlaneGeometry(w, 17.2), 0, a, { map: rep(wall, w / 13, 1.3), p: [p[0], -3.6, p[1]], r, glow: 1 }); put(new T.PlaneGeometry(w, 17), G, b, { p: [p[0], 13.5, p[1]], r, glow: 1 }) };
  side(39.4, [-27, 14.3], [0, Math.PI / 2, 0], 4, 5); side(39.4, [27, 14.3], [0, -Math.PI / 2, 0], 4, 5); side(54, [0, 34], [0, Math.PI, 0], 6, 7);
  for (const s of [-1, 1]) { box(.5, .5, 39.4, s * 26.8, 5, 14.3, K, 12); box(3, .4, 13, s * 25.6, 9.6, 5, '#a96f43', 13) } box(54, .5, .5, 0, 5, 33.8, K, 12);
  put(plane(54, 40), 0, 2, { map: rep(floor, 4, 3), p: [0, -11.5, 14.3] }); put(plane(54, 40), '#e9d9bf', 9, { p: [0, 22, 14.3] });
  // 後牆的窗
  box(17, 14, .3, 9, 13, 33.8, K, 8); for (const a of [-1, 1]) for (const b of [-1, 1]) put(new T.PlaneGeometry(7.4, 5.9), '#fff6cf', 9, { p: [9 + a * 3.95, 13 + b * 3.2, 33.5], glow: 1 });

  // 編織吊燈
  const weave = tex(256, 64, (g, w, h) => { g.fillStyle = '#d9a765'; g.fillRect(0, 0, w, h); g.fillStyle = '#a8743f'; for (let y = 0; y < 8; y++) for (let x = 0; x < 32; x++) if ((x + y) % 2) g.fillRect(x * 8, y * 8, 8, 5) });
  PEND.forEach(([x, y, z], i) => { const k = i ? .88 : 1; put(new T.LatheGeometry([[2.5, 0], [2.42, .5], [2.05, 1.15], [1.35, 1.7], [.45, 1.95]].map(([r, q]) => new T.Vector2(r * k, q * k)), 36), 0, 16, { map: weave, p: [x, y, z] }); put(new T.TorusGeometry(2.5 * k, .1, 6, 36).rotateX(Math.PI / 2), '#8a5836', 17, { p: [x, y, z] }); put(new T.SphereGeometry(.62 * k, 14, 10), '#ffe9ad', 15, { p: [x, y + .7 * k, z], glow: 1 }); put(new T.CylinderGeometry(.05, .05, 22 - y - 1.9 * k, 6), K, 17, { p: [x, (22 + y + 1.9 * k) / 2, z] }) });

  // 植物：葉子是折一下的菱形，同一種綠合成一個物件
  const green = [[], [], []], stem = [], UP = new T.Vector3(0, 1, 0);
  const leaf = (k, p, dir, s, w = .5) => { const a = dir.clone().normalize(), b = new T.Vector3().crossVectors(a, UP); if (b.lengthSq() < .01) b.set(1, 0, 0); b.normalize(); const c = new T.Vector3().crossVectors(b, a).multiplyScalar(s * .16), m = p.clone().addScaledVector(a, s * .45).sub(c), e = p.clone().addScaledVector(a, s), l = m.clone().addScaledVector(b, s * w).addScaledVector(c, 2), r = m.clone().addScaledVector(b, -s * w).addScaledVector(c, 2); for (const q of [p, l, m, l, e, m, p, m, r, m, e, r]) green[k].push(q.x, q.y, q.z) };
  const V = (x, y, z) => new T.Vector3(x, y, z), tube = (a, r) => stem.push(new T.TubeGeometry(new T.CatmullRomCurve3(a), 12, r, 5));
  const vine = (x, y, z, L, s = .95) => { const A = [], f = rnd() * 6; for (let i = 0; i <= 5; i++) A.push(V(x + Math.sin(i * 1.1 + f) * .3, y - L * i / 5, z + Math.cos(i * 1.3 + f) * .2)); tube(A, .05); const c = new T.CatmullRomCurve3(A), n = Math.ceil(L / .52); for (let i = 0; i < n; i++) { const a = i * 2.4 + f; leaf(i % 3 ? 0 : 1, c.getPoint((i + .5) / n), V(Math.cos(a), -.75, Math.sin(a) * .8 + .25), s * (1.15 - .4 * i / n)) } };
  const pot = (x, y, z, r, h, c, part = 3) => { put(new T.CylinderGeometry(r, r * .74, h, 18), c, part, { p: [x, y + h / 2, z] }); put(new T.CylinderGeometry(r * 1.09, r * 1.09, h * .2, 18), c, part + 1, { p: [x, y + h * .92, z] }) };
  const bush = (x, y, z, n, s, h, k, w) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + x, q = .35 + .65 * (i / n), b = V(x, y, z), e = V(x + Math.cos(a) * h * .5 * q, y + h * (1.05 - .6 * q), z + Math.sin(a) * h * .4 * q); tube([b, V((b.x + e.x) / 2, (b.y + e.y) / 2 + h * .15, (b.z + e.z) / 2), e], .06); leaf((i + k) % 3, e, V(Math.cos(a), .15, Math.sin(a) + .3), s * (.8 + rnd() * .4), w) } };
  // 橫樑垂下的藤蔓，集中在兩側，中間留給海
  for (const [x, L] of [[-20, 6.4], [-18.6, 4.2], [-17.2, 7.6], [-15.4, 3.6], [-13.8, 5.4], [-11.6, 2.4], [-7.2, 1.7], [-3, 1.5], [4.4, 1.6], [7.6, 2], [11.7, 2.8], [13.9, 6], [15.6, 3.8], [17.1, 7], [18.8, 4.6], [20.1, 6]]) vine(x, 12.5, -4.8 + rnd() * .5, L + rnd() * .5);
  // 吧台與地上的盆栽
  pot(-14.6, -.6, -6.1, 1.15, 1.7, '#d9d2c4'); bush(-14.6, 1, -6.1, 15, 1.75, 3.4, 0, .42); pot(-17.6, -.6, -6, .8, 1.15, '#b9704f'); bush(-17.6, .5, -6, 11, 1, 1.7, 1, .34); pot(14.9, -.6, -6.1, 1, 1.5, '#8f9f9a'); bush(14.9, .8, -6.1, 13, 1.45, 2.7, 2, .3); pot(17.7, -.6, -6, .75, 1, '#d9d2c4'); vine(17.4, .5, -4.75, 3.6, .75); vine(18.2, .5, -4.75, 2.4, .75); bush(17.7, .4, -6, 8, .9, 1.2, 0, .5);
  pot(-22.5, -11.5, -.5, 2.4, 4.6, '#c98f5c'); bush(-22.5, -7.4, -.5, 26, 3.6, 13, 0, .4); pot(23.6, -11.5, -2.4, 1.9, 4, '#d9d2c4'); bush(23.6, -7.8, -2.4, 20, 2.6, 8.6, 1, .34);
  for (const s of [-1, 1]) for (const [z, c] of [[1.4, '#b9704f'], [5, '#d9d2c4'], [8.8, '#8f9f9a']]) { pot(s * 25.4, 9.8, z, .9, 1.3, c); bush(s * 25.4, 11, z, 9, 1.2, 1.9, Math.round(z), .4); vine(s * 24.6, 11, z + .4, 3 + rnd() * 3, .8) }
  ['#5f8a4c', '#7ea75a', '#477347'].forEach((c, i) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(green[i], 3)); g.computeVertexNormals(); put(g, c, 11) });
  { const P = [], Q = []; for (let g of stem) { g = g.toNonIndexed(); P.push(...g.attributes.position.array); Q.push(...g.attributes.normal.array) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); put(g, '#5c7340', 11) }
  return room;
}
