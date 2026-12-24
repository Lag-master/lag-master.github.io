// 窗邊的原木桌：一整片帶自然邊的厚木，前緣像漂流木一樣不規則，底下是粗樹幹桌腳
export function slab({ T, desk, mesh, tex, BAR, TB, big }) {
  let sd = 91; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, L = BAR.x, Z0 = BAR.z0, ZX = 6.4, S = Math.sin, sst = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) };
  // 前緣的線條；桌巾蓋住的那段收在布的內側，才不會穿出來
  const edge = x => { const m = sst(9, 13.5, Math.abs(x)), w = .5 * S(x * .19 + 1.1) + .3 * S(x * .47 + .4) + .17 * S(x * 1.13 + 2) + .08 * S(x * 2.7 + 1) + .04 * S(x * 6.1); return m * (4.95 + w) + (1 - m) * (4.56 + .04 * S(x * 2.1)) };
  const KN = [[-31, .6, .62], [-24.2, 2.7, .5], [-16.6, -1.8, .55], [-11.6, 2.9, .36], [10.9, 3.1, .34], [18.8, -2.6, .5], [22.4, 2.2, .66], [30.6, -.4, .58], [36, 2.8, .42], [-36.4, -2.6, .44]];
  // 木紋的走向：順著前緣彎，遇到節疤就繞過去
  const flow = (v, x) => { const c = .46 + .1 * S(x * .06), k = 1 + .34 * S(x * .11 + 1.3 + v * 1.4); let z = Z0 + Math.max(-.02, c + (v - c) * k) * (4.8 - Z0) + (edge(x) - 4.8) * v * v + .13 * S(x * .31 + v * 4) + .05 * S(x * .9 + v * 11); for (const [a, b, r] of KN) { const dx = (x - a) / (r * 2.7), dz = z - b; if (dx > -3 && dx < 3) z += (dz < 0 ? -1 : 1) * r * 1.05 * Math.exp(-dx * dx) * Math.exp(-Math.abs(dz) / (r * 1.5)) } return z };

  const top = tex(big ? 8192 : 4096, big ? 1024 : 512, (g, w, h) => {
    const q = w / 8192, X = x => (x + L) / (2 * L) * w, Y = z => (z - Z0) / (ZX - Z0) * h, step = .16, line = v => { g.beginPath(); for (let x = -L; x <= L + step; x += step) g.lineTo(X(x), Y(flow(v, x))); g.stroke() };
    g.fillStyle = '#b07c4c'; g.fillRect(0, 0, w, h);
    for (const [c, n, a] of [['#8f5e36', 46, .16], ['#cf9c66', 50, .17], ['#b9a68c', 34, .17], ['#a3623a', 22, .13]]) { g.fillStyle = c; g.globalAlpha = a; for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(rnd() * w, rnd() * h, (260 + rnd() * 900) * q, (18 + rnd() * 90) * q, (rnd() - .5) * .05, 0, 7); g.fill() } }
    // 靠近前緣的邊材比較淺，心材比較深
    g.fillStyle = '#dcb37c'; for (const [d, a] of [[1.5, .22], [1.1, .24], [.75, .26]]) { g.globalAlpha = a; g.beginPath(); for (let x = -L; x <= L; x += step) g.lineTo(X(x), Y(edge(x) - d - .14 * S(x * .8 + d * 9))); g.lineTo(w, h); g.lineTo(0, h); g.fill() }
    // 年輪：粗的一層層色帶，再疊上細紋
    for (let i = 0; i < 46; i++) { const v = (i + rnd() * .7) / 46; g.strokeStyle = i % 3 ? '#80512d' : '#d9ab74'; g.globalAlpha = .13 + rnd() * .2; g.lineWidth = (5 + rnd() * 15) * q; line(v) }
    for (let i = 0; i < (big ? 300 : 170); i++) { const o = rnd(); g.strokeStyle = o < .58 ? '#6d4325' : o < .85 ? '#e6bf8c' : '#94552f'; g.globalAlpha = .13 + rnd() * .3; g.lineWidth = Math.max(.7, (.8 + rnd() * rnd() * 4.6) * q); line(rnd() * 1.04) }
    g.fillStyle = '#5b3820'; for (let i = 0; i < (big ? 11000 : 5000); i++) { const x = -L + rnd() * 2 * L; g.globalAlpha = .12 + rnd() * .3; g.fillRect(X(x), Y(flow(rnd(), x)), (8 + rnd() * 30) * q, Math.max(.8, 1.5 * q)) }
    // 節疤
    for (const [x, z, r] of KN) { const cx = X(x), cy = Y(z), R = r * h / (ZX - Z0); for (let k = 9; k > 0; k--) { g.globalAlpha = .34; g.fillStyle = k % 2 ? '#6b4124' : '#93592f'; g.beginPath(); for (let a = 0; a < 6.3; a += .3) { const m = R * k / 9 * (1 + .09 * S(a * 3 + x) + .05 * S(a * 7 + k)); g.lineTo(cx + Math.cos(a) * m * 1.35, cy + S(a) * m) } g.fill() } g.globalAlpha = .85; g.fillStyle = '#3a2417'; g.beginPath(); g.ellipse(cx, cy, R * .26, R * .17, .3, 0, 7); g.fill(); g.strokeStyle = '#3a2417'; g.lineWidth = 3 * q; for (let k = 0; k < 5; k++) { const a = k * 1.3 + x; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R * .85, cy + S(a) * R * .6); g.stroke() } }
    // 乾裂的長縫，用深色木楔扣住
    const crack = (v, a, b, m) => { const pts = []; for (let x = a; x <= b; x += .1) pts.push([X(x), Y(flow(v, x)) + S(x * 7) * 1.6 * q, m * q * Math.sin(Math.PI * (x - a) / (b - a)) ** .7 * (1 + .3 * S(x * 5))]); for (const [e, c, al] of [[5 * q, '#7a4d2c', .5], [0, '#2a1a12', 1]]) { g.globalAlpha = al; g.fillStyle = c; g.beginPath(); pts.forEach(p => g.lineTo(p[0], p[1] - p[2] - e)); pts.reverse().forEach(p => g.lineTo(p[0], p[1] + p[2] + e)); pts.reverse(); g.fill() } };
    const key = (v, x, s) => { const cx = X(x), cy = Y(flow(v, x)), a = 34 * s * q, b = 62 * s * q; g.globalAlpha = 1; for (const [e, c] of [[4 * q, '#3a2417'], [0, '#5e3820']]) { g.fillStyle = c; g.beginPath(); for (const [i, j] of [[-1, -1], [1, -1], [.42, 0], [1, 1], [-1, 1], [-.42, 0]]) g.lineTo(cx + i * (a + e), cy + j * (b + e)); g.fill() } g.globalAlpha = .4; g.strokeStyle = '#8b5a36'; g.lineWidth = 2 * q; for (const i of [-.3, 0, .3]) { g.beginPath(); g.moveTo(cx + i * a, cy - b * .9); g.lineTo(cx + i * a * .7, cy + b * .9); g.stroke() } };
    crack(.62, -23, -12.6, 8); key(.62, -19.6, 1); key(.62, -15.9, .85); crack(.36, 18.4, 29, 9); key(.36, 21.4, 1); key(.36, 25.6, .9); crack(.86, 31, 38, 6); crack(.24, -37, -30, 6); crack(.93, 12.4, 17, 3.5);
    // 蟲蛀的小洞和磨白的地方，漂流木的痕跡
    g.fillStyle = '#2f1d13'; for (let i = 0; i < 130; i++) { const x = -L + rnd() * 2 * L; g.globalAlpha = .75; g.beginPath(); g.arc(X(x), Y(edge(x) - rnd() ** 2 * 4), (2 + rnd() * 3.4) * q, 0, 7); g.fill() }
    g.strokeStyle = '#efdcbc'; for (let i = 0; i < 60; i++) { g.globalAlpha = .1 + rnd() * .16; g.lineWidth = (3 + rnd() * 9) * q; const a = -L + rnd() * 2 * L, v = .7 + rnd() * .34; g.beginPath(); for (let x = a; x < a + 1.5 + rnd() * 4; x += .15) g.lineTo(X(x), Y(flow(v, x))); g.stroke() }
    g.globalAlpha = 1
  }); top.anisotropy = 16;
  // 側邊與桌腳：剝了皮、被海水磨過的纖維
  const raw = tex(2048, 512, (g, w, h) => { g.fillStyle = '#8f6a49'; g.fillRect(0, 0, w, h); const P = 2 * Math.PI / w; for (const [c, n, a, b] of [['#b99c78', 90, .3, 9], ['#5a3d28', 150, .3, 6], ['#d2bb97', 90, .3, 3], ['#38251a', 120, .4, 2.6], ['#a06a40', 60, .25, 10]]) { g.strokeStyle = c; for (let i = 0; i < n; i++) { const y = rnd() * h, f = 1 + Math.floor(rnd() * 3), p = rnd() * 6, A = 3 + rnd() * 9; g.globalAlpha = a * (.4 + rnd() * .8); g.lineWidth = 1 + rnd() * b; g.beginPath(); for (let x = -8; x <= w + 8; x += 24) g.lineTo(x, y + A * S(x * P * f + p) + 3 * S(x * P * 7 + p * 2)); g.stroke() } } g.fillStyle = '#2b1c13'; for (let i = 0; i < 260; i++) { g.globalAlpha = .5; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 22, 1 + rnd() * 3, 0, 0, 7); g.fill() } g.globalAlpha = 1 }); raw.wrapS = raw.wrapT = T.RepeatWrapping;

  const geo = (rows, n, at) => { const v = [], uv = [], ix = []; for (let i = 0; i <= n; i++) for (let j = 0; j < rows; j++) { const [x, y, z, a, b] = at(i / n, j); v.push(x, y, z); uv.push(a, b) } for (let i = 0; i < n; i++) for (let j = 0; j < rows - 1; j++) { const a = i * rows + j, b = a + rows; ix.push(a, a + 1, b, b, a + 1, b + 1) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g };
  const RG = [[-.42, 0], [-.18, -.03], [0, -.13], [.12, -.34], [.1, -.62], [-.1, -.92], [-.5, -1.14], [-1.5, -1.24]], ring = (x, j) => { const m = sst(9, 13.5, Math.abs(x)), n = .075 * S(x * 2.3 + j * 1.7) + .05 * S(x * 5.1 + j * 2.9) + .035 * S(x * 9.7 + j * 4.1), [d, y] = RG[j], f = j < 2 ? 0 : 1; return [x, BAR.y + y + (j > 2 ? n * .8 : 0), edge(x) + Math.min(d, d * m + .04) + n * f * m] };
  mesh(desk, geo(9, 420, (u, j) => { const x = -L + 2 * L * u, e = edge(x) - .42, p = j < 6 ? [x, BAR.y, Z0 + (e - Z0) * j / 6] : ring(x, j - 6); return [...p, u, 1 - (p[2] - Z0) / (ZX - Z0)] }), 0, 0, { map: top });
  mesh(desk, geo(6, 420, (u, j) => { const x = -L + 2 * L * u; return [...ring(x, j + 2), x / 9, j / 5 * .55] }), 0, 1, { map: raw });

  // 桌腳：帶節瘤的粗樹幹，上下兩頭比較寬
  const legs = [-35, -22, -10.8, 10.8, 22, 35], H = 10.5; legs.forEach((x, k) => {
    mesh(desk, geo(25, 16, (u, j) => { const a = u * 6.28319, y = u === 1 ? 0 : 0, t = j / 24, s = k * 2.3, r = (.72 + .34 * (1 - t) ** 3 + .26 * t ** 6) * (1 + .1 * S(a * 2 + s + t * 3) + .07 * S(a * 3 - s + t * 7) + .05 * S(a * 7 + s) + .22 * Math.exp(-(((t - .3 - .1 * S(s)) / .07) ** 2) - ((Math.atan2(S(a - s), Math.cos(a - s)) / .6) ** 2))); return [x + Math.cos(a) * r + .3 * S(t * 3.3 + s), -11.5 + t * H + y, 2.2 + S(a) * r + .24 * S(t * 2.7 + s * 1.7), t * 1.15 + k * .17, u * 1.6 + k * .3] }), 0, 2 + k % 2, { map: raw, cast: false });
  });
  // 兩腳之間的橫木
  for (const [a, b, y] of [[-35, -22, -8.7], [-22, -10.8, -9.3], [10.8, 22, -9], [22, 35, -8.5]]) mesh(desk, geo(33, 10, (u, j) => { const t = j / 32, c = u * 6.28319, r = .3 * (1 + .16 * S(t * 9 + a) + .1 * S(c * 3 + t * 6)); return [a + (b - a) * t, y + Math.cos(c) * r + .35 * S(t * 3.1 + a), 2.2 + S(c) * r + .3 * S(t * 4.3 + b), t * 1.4 + y, u * .7] }), 0, 4, { map: raw, cast: false });
  return { edge, legs };
}
