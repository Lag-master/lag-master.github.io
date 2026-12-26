// 島的形狀，以及沙灘、海面兩張貼圖的算法；主程式和背景執行緒（paint.js）共用
const sst = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) };
export const SEA = -28, X = 340, Z0 = -335, Z1 = 305, SX = 560, SZ = [-560, 520], deep = '#0b66ac';
const zl = Z1 - Z0;
// 島的輪廓：前面是沙灘和岬角，兩側和後面是一圈弧形海岸；dist 是離水邊多遠，海裡是負的
const shore = x => -150 - 58 * sst(60, 250, -x) - 66 * sst(70, 150, x) + 4 * Math.sin(x * .031) + 2 * Math.sin(x * .083 + 1);
const dist = (x, z) => { const q = Math.max(0, z - 10), a = Math.atan2(q, x), r = Math.hypot(x / 300, q / 250) * (1 + .05 * Math.sin(a * 3 + 1) + .035 * Math.sin(a * 7)), A = z - shore(x), B = (1 - r) * 275 + 7 * Math.sin(z * .05) * sst(120, 260, Math.abs(x)), h = Math.max(30 - Math.abs(A - B), 0) / 30; return Math.min(A, B) - h * h * 7.5 };
const HILL = [72, 160], top = (x, z) => 40 * Math.exp(-(((x - HILL[0]) / 62) ** 2) - (((z - HILL[1]) / 46) ** 2));
// 咖啡廳蓋在小丘上，前坡剛好藏在窗台的視線下面
const yard = (x, z) => 11.2 * (1 - sst(0, 24, Math.hypot(Math.max(0, Math.abs(x) - 26), Math.max(0, -6 - z, z - 36))));
const ground = (x, z) => {
  const d = dist(x, z); let y = d < 0 ? SEA + Math.max(d * .1, -12) : SEA + 4 * Math.min(1, d / 70) + 12 * sst(70, 104, d);
  y += 1.5 * Math.sin(x * .087 + Math.sin(z * .05) * 2) * sst(74, 96, d) * sst(40, 70, Math.hypot(x, z - 12));
  y += 31 * Math.exp(-(((x - 172) / 46) ** 2) - (((z + 178) / 52) ** 2)) * sst(-6, 26, d) + 2.2 * Math.sin(x * .16) * Math.sin(z * .13) * sst(100, 140, x) * sst(0, 20, d);
  // 戰車陷進去時擠起來的沙
  y += 2.6 * Math.exp(-(((x + 60) / 17) ** 2) - (((z + 99) / 4.5) ** 2)) + 1.5 * Math.exp(-(((x + 84) / 6) ** 2) - (((z + 108) / 9) ** 2));
  return y + top(x, z) * sst(20, 60, d) + yard(x, z) * sst(60, 100, d);
};
export { sst, shore, dist, HILL, top, yard, ground };
export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// 高度和離水距離的對照表，查表比每次重算快
export const grid = () => { const HW = X + 1, HH = zl / 2 + 1, HG = new Float32Array(HW * HH), DG = new Float32Array(HW * HH); for (let j = 0; j < HH; j++) for (let i = 0; i < HW; i++) { HG[j * HW + i] = ground(i * 2 - X, j * 2 + Z0); DG[j * HW + i] = dist(i * 2 - X, j * 2 + Z0) } const gy = (x, z, HG) => { const a = Math.max(0, Math.min(HW - 1.01, (x + X) / 2)), b = Math.max(0, Math.min(HH - 1.01, (z - Z0) / 2)), i = a | 0, j = b | 0, u = a - i, w = b - j, k = j * HW + i; return (HG[k] * (1 - u) + HG[k + 1] * u) * (1 - w) + (HG[k + HW] * (1 - u) + HG[k + HW + 1] * u) * w };; return { HG, DG, gy } };
export const LAND = small => small ? [1088, 1024] : [2176, 2048], WATER = [1024, 1024];
// 每算完一列就停一下，讓呼叫的人決定要不要先去做別的事
export function* landPix(small, sd) {
  const [w, h] = LAND(small), rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, { HG, DG, gy } = grid();
  const D = new Uint8ClampedArray(w * h * 4), [wet, wet2, damp, sand, sand2, dry, shell, gr, gd, gl, rk, rk2, fl, moss] = ['#bd9870', '#ab8762', '#d5b685', '#ecd3a4', '#f3deb4', '#dfc190', '#fff6e2', '#90aa60', '#769656', '#a9bd72', '#c6a78e', '#a98b78', '#d98bb0', '#8fa05f'].map(rgb), N = 256, M = new Float32Array(N * N).map(() => rnd()), noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, q = y - j, a = u * u * (3 - 2 * u), b = q * q * (3 - 2 * q), f = (I, J) => M[(J & 255) * N + (I & 255)]; return (f(i, j) * (1 - a) + f(i + 1, j) * a) * (1 - b) + (f(i, j + 1) * (1 - a) + f(i + 1, j + 1) * a) * b };
  for (let j = 0, k = 0; j < h; j++) { yield; for (let i = 0; i < w; i++, k += 4) {
        const x = (i / w * 2 - 1) * X, z = Z0 + j / h * zl, d = gy(x, z, DG); let c = wet; if (d < -14) { D[k] = c[0]; D[k + 1] = c[1]; D[k + 2] = c[2]; D[k + 3] = 255; continue }
        const r = rnd(), n = noise(x * .09, z * .09), m = noise(x * .4 + 40, z * .4), e = d + (n - .5) * 9, rip = Math.sin(z * 1.9 + x * .35 + (noise(x * .12, z * .3) - .5) * 14), way = Math.abs(x - 7 * Math.sin(z * .045)) < 3.6 + m * 2.4 && Math.abs(x) < 40 && z < 0;
        if (e < 9) c = rip > .72 ? wet2 : wet; else if (e < 17) c = rip > .55 && m > .4 ? wet : damp; else c = rip > .5 && n > .34 ? (m > .5 ? dry : damp) : m > .62 ? sand2 : sand; if (e > 9 && r > .9975) c = shell; if (Math.abs(e - 30) < .5 + m && r > .45) c = wet2;
        const gv = d + 9 * Math.sin(x * .07) + (n - .5) * 26 + (m - .5) * 16 + r * 5; if (gv > 90 && !way) { c = m > .6 ? gd : m < .28 ? gl : gr; if (r > .86) c = c === gd ? gr : gd; if (gv < 104 && r > .975) c = fl } else if (way && gv > 86 && m > .7) c = dry;
        if (d > 3 && (x > 95 && z < 0 || top(x, z) > 4)) { const y = gy(x, z, HG); if (y > SEA + 5) { const sl = Math.abs(gy(x + 1.5, z, HG) - y) + Math.abs(gy(x, z + 1.5, HG) - y); c = sl > (z < 0 ? 1.75 : 1.2) + m * .9 ? (m > .55 || r > .9 ? rk2 : rk) : m > .6 ? gd : m < .3 ? gl : gr } }
        D[k] = c[0]; D[k + 1] = c[1]; D[k + 2] = c[2]; D[k + 3] = 255
  } }
  return [D, sd];
}
export function* seaPix() {
  const [w, h] = WATER;
  const D = new Uint8ClampedArray(w * h * 4), C = ['#c2f2d8', '#7ce0cc', '#34c3c9', '#169fc4', '#0d80bb', deep].map(rgb), E = [9, 26, 58, 105, 175];
  for (let j = 0, k = 0; j < h; j++) { yield; for (let i = 0; i < w; i++, k += 4) { const x = (i / w * 2 - 1) * SX, z = SZ[0] + j / h * (SZ[1] - SZ[0]), e = Math.max(0, -dist(x, z)); let q = e * (1 + .12 * Math.sin(x * .05 + z * .03)) , n = 0; while (n < 5 && q > E[n]) n++; const c = C[n], b = C[Math.min(n + 1, 5)], t = n > 4 ? 0 : sst(.35, 1, (q - (n ? E[n - 1] : 0)) / (E[n] - (n ? E[n - 1] : 0))); D.set([c[0] + (b[0] - c[0]) * t, c[1] + (b[1] - c[1]) * t, c[2] + (b[2] - c[2]) * t, 255], k) } }
  return [D];
}