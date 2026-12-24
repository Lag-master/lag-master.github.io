// 咖啡廳的外觀：白灰泥牆、雪松木格柵、清水模牆基、黑鐵窗框，加上出簷很深的平屋頂和屋頂花園
// 尺寸和室內共用 cafe.js 的 HOUSE；這裡用放大後的座標（1 單位 6.5 公分）
export function facade({ T, S, mesh, HOUSE, grain, skin, merge, CONC, LEAF, crack }) {
  const home = new T.Group(); home.userData = { id: 0 }; S.add(home);
  const { A, z0, z1, top } = HOUSE, FL = -12, H = top - 2.4, F = z0 - 13, B = z1 + 7, W = A + 4.5, zm = (z0 + z1) / 2;
  const bag = {}, box = (k, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) => { const g = new T.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); g.translate(x, y, z); (bag[k] = bag[k] || []).push(g) }, cyl = (k, a, b, h, x, y, z, n = 18, rx = 0) => { const g = new T.CylinderGeometry(a, b, h, n); if (rx) g.rotateX(rx); g.translate(x, y, z); (bag[k] = bag[k] || []).push(g) };
  const span = (k, x0, x1, y0, y1, a, b) => box(k, x1 - x0, y1 - y0, b - a, (x0 + x1) / 2, (y0 + y1) / 2, (a + b) / 2);

  // 面海的正面：長窗口四周是灰泥，窗台下面是直條雪松板，外圈一道黑鐵框
  span('wall', -A, -34.6, FL, H, -7.3, -5.7); span('wall', 34.6, A, FL, H, -7.3, -5.7); span('wall', -34.6, 34.6, 22.4, H, -7.3, -5.7); span('conc', -A, A, FL - 5, FL + 1.4, -7.9, -5.7);
  for (let i = 0; i < 58; i++) box('wood', .86, 9.4, .5, -34.1 + i * 1.196, FL + 6.1, -7.25); span('dark', -34.6, 34.6, FL + 1.4, -1, -7.1, -5.8);
  for (const s of [-1, 1]) span('steel', s * 34.5 - .3, s * 34.5 + .3, -1, 22.6, -8, -5.9); span('steel', -34.8, 34.8, 22.1, 22.7, -8, -5.9);

  // 側面：灰泥牆加一大片木格柵，格柵後面藏燈；另一側是清水模
  for (const s of [-1, 1]) {
    const x = s * A, k = s < 0 ? 'wall' : 'conc'; span(k, x - .4, x + .4, FL - 5, H, -7.3, z1); span('conc', x - .7, x + .7, FL - 5, FL + 1.4, -7.3, z1);
    const [a, b, y0, y1] = s < 0 ? [6, 45, FL + 1.4, H - 1.4] : [24, 49, FL + 1.4, H - 1.4]; span('warm', x + s * .5 - .1, x + s * .5 + .1, y0, y1, a, b);
    for (let z = a; z <= b; z += 2.3) box('wood', 1.1, y1 - y0, .66, x + s * 1.1, (y0 + y1) / 2, z); for (const y of [y0 + .3, (y0 + y1) / 2, y1 - .3]) span('steel', x + s * .85 - .2, x + s * .85 + .2, y - .2, y + .2, a - .5, b + .5);
  }
  // 清水模的模板孔和分割線
  for (let z = -2; z < 24; z += 8) { for (let y = -4; y < H; y += 9) { span('dark', A + .38, A + .44, y - .05, y + .05, -7, 23.5); for (const q of [2, 6]) { const g = new T.CylinderGeometry(.22, .22, .1, 10); g.rotateZ(Math.PI / 2); g.translate(A + .42, y + 4.5, z + q); bag.dark.push(g) } } span('dark', A + .38, A + .44, FL, H, z - .05, z + .05) }

  // 背面入口：大玻璃、木門、鐵製雨遮
  span('wall', -A, A, FL - 5, H, z1 - .4, z1 + .4); span('conc', -A, A, FL - 5, FL + 1.4, z1 - .7, z1 + .7);
  const pane = (a, b, y0, y1, nx, ny) => { span('glass', a, b, y0, y1, z1 + .4, z1 + .6); for (let i = 0; i <= nx; i++) { const x = a + (b - a) * i / nx; span('steel', x - .22, x + .22, y0, y1, z1 + .3, z1 + .95) } for (let j = 0; j <= ny; j++) { const y = y0 + (y1 - y0) * j / ny; span('steel', a - .2, b + .2, y - .22, y + .22, z1 + .3, z1 + .95) } };
  pane(0, 34, -4, 22, 4, 2); pane(-6.4, -1.4, FL, 22, 1, 2); span('wood', -21, -7, FL, 21, z1 + .4, z1 + .9); for (let i = 0; i < 9; i++) box('dark', .1, 32, .1, -20 + i * 1.55, FL + 16.6, z1 + .92); span('glass', -11.4, -9, -6, 17, z1 + .85, z1 + .97); span('steel', -19.6, -19.1, -4, 8, z1 + 1.2, z1 + 1.6);
  span('steel', -24, 3, 23, 23.7, z1, z1 + 9); span('wood', -23.6, 2.6, 22.8, 23, z1, z1 + 8.6); for (let i = 0; i < 7; i++) box('wood', .8, H - FL - 1.4, .9, -39 + i * 2.1, (H + FL + 1.4) / 2, z1 + .8); span('conc', -24, 3, FL - 1, FL + .5, z1, z1 + 9); span('conc', -26, 5, FL - 2, FL - .3, z1 + 9, z1 + 12);

  // 平屋頂：薄薄的鐵邊、木天花、屋頂花園；後段多一個錯開的白色量體
  span('steel', -W, W, H, top, F, B); span('soffit', -W + .5, W - .5, H - .12, H, F + .5, z0 + .2); span('soffit', -W + .5, W - .5, H - .12, H, z1, B - .5); for (const s of [-1, 1]) span('soffit', s * (A + 2.2) - 2, s * (A + 2.2) + 2, H - .12, H, z0, z1);
  span('gravel', -W + .8, W - .8, top, top + .12, F + .8, B - .8); span('green', -W + 2, W - 2, top, top + .7, F + 2, 14); span('conc', -W + 1.6, W - 1.6, top, top + .5, F + 1.6, 14.4);
  const U = [-38, -5, 20, 47, top + 10.5]; span('wall', U[0], U[1], top, U[4], U[2], U[3]); span('steel', U[0] - 1.6, U[1] + 1.6, U[4], U[4] + 1, U[2] - 3.5, U[3] + 1.6); span('soffit', U[0] - 1.2, U[1] + 1.2, U[4] - .1, U[4], U[2] - 3.1, U[2]); span('glass', U[0] + 3, U[1] - 3, top + 3, U[4] - 1.6, U[2] - .2, U[2] + .1); for (let i = 0; i <= 5; i++) { const x = U[0] + 3 + i * 27 / 5; span('steel', x - .2, x + .2, top + 3, U[4] - 1.6, U[2] - .45, U[2]) } for (let z = U[2] + 2; z < U[3] - 1; z += 1.6) box('wood', .6, 9.4, .7, U[1] + .4, top + 5.2, z);
  span('steel', 11.4, 28.6, top, top + 1.9, 24.4, 37.6); span('glass', 12, 28, top + 1.9, top + 2.1, 25, 37); cyl('steel', .8, .8, 8, 4, top + 4, 42); cyl('steel', 1.3, 1.3, .5, 4, top + 8.2, 42);
  for (const s of [-1, 1]) cyl('steel', .34, .34, H - FL, s * (W - 1.4), (H + FL) / 2, F + 1.6, 10);
  // 簷下的崁燈
  for (let i = 0; i < 7; i++) cyl('warm', .55, .55, .1, -36 + i * 12, H - .16, F + 5.5); for (const x of [-20, -11, -2]) cyl('warm', .5, .5, .1, x, 22.76, z1 + 5);

  // 木平台、長椅、花台、立牌
  span('deck', -W, W, FL - 1, FL + .3, F, z0 - .4); const yard = [], solid = (x0, x1, y0, y1, a, b) => yard.push([x0, x1, y0, y1, a, b]);
  for (const x of [-22, 22]) { span('wood', x - 8, x + 8, FL + 3.6, FL + 4.2, F + 2.4, F + 6); for (const s of [-6.5, 6.5]) span('steel', x + s - .2, x + s + .2, FL, FL + 3.6, F + 2.8, F + 5.6); solid(x - 8, x + 8, FL, FL + 4.2, F + 2.4, F + 6) }
  for (const [x, z, w] of [[-A + 3, z1 + 4, 6], [20, z1 + 4, 24], [W - 5, F + 4, 5], [-W + 5, F + 4, 5]]) { span('conc', x - w / 2, x + w / 2, FL - 1, FL + 4, z - 2, z + 2); span('green', x - w / 2 + .4, x + w / 2 - .4, FL + 4, FL + 4.2, z - 1.6, z + 1.6); solid(x - w / 2, x + w / 2, FL, FL + 4, z - 2, z + 2); for (let i = 0; i < w * 1.5; i++) { const g = new T.IcosahedronGeometry(1.1 + .5 * Math.sin(i * 3.1), 1); g.scale(1, 1.05 + .3 * Math.sin(i * 1.7), 1); g.translate(x - w / 2 + 1 + (i / (w * 1.5)) * (w - 1.6), FL + 5 + .5 * Math.sin(i * 2.3), z + .8 * Math.sin(i * 4)); (bag.bush = bag.bush || []).push(g) } }
  for (const s of [-1, 1]) box('wood', 4, 7, .3, -29.5, FL + 3.4, z1 + 9.4 + s * 1.1, -s * .3); solid(-31.5, -27.5, FL, FL + 7, z1 + 7.8, z1 + 11);
  // 屋頂花園的草
  { const P = []; for (let i = 0; i < 900; i++) { const a = i * 2.4, x = (((i * 137.5) % 100) / 100 * 2 - 1) * (W - 2.6), z = F + 2.6 + ((i * 61.8) % 100) / 100 * (10.8 - F), h = 1 + 1.3 * Math.abs(Math.sin(i * 7.7)), c = Math.cos(a), e = Math.sin(a); P.push(x - e * .12, top + .6, z + c * .12, x + e * .12, top + .6, z - c * .12, x + c * .5, top + .6 + h, z + e * .5) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); mesh(home, g, '#93a864', 14, { cast: false }) }

  const plank = (c, a, b, d) => grain(c, [[a, 260, 4, 44, .08], [b, 220, 4, 38, .08], [d, 420, 1.5, 6, .3]], (g, w, h) => { g.fillStyle = d; for (let x = 0; x < w; x += 128) g.fillRect(x, 0, 4, h) }), N = { cast: false }, put = (k, c, part, map, s) => bag[k] && mesh(home, map ? skin(merge(bag[k]), s) : merge(bag[k]), map ? 0 : c, part, map ? { ...N, map } : N);
  const cedar = plank('#d2a06c', '#c5915d', '#deb07f', '#a87746');
  put('wall', 0, 10, grain('#f7f0e2', [['#f3ebdb', 240, 30, 120, .5], ['#faf5ea', 200, 26, 100, .5], ['#e6dcc9', 1100, 1, 3], ['#fffaf0', 900, 1, 3]]), 34); put('conc', 0, 11, CONC, 30); put('wood', 0, 12, cedar, 15); put('soffit', 0, 13, cedar, 17); put('deck', 0, 9, plank('#b8926a', '#ab845c', '#c69f78', '#8d6a49'), 16);
  put('steel', '#33302f', 15); put('dark', '#54423a', 14); put('gravel', 0, 12, grain('#cfc4b2', [['#bbae9a', 900, 2, 6], ['#e0d6c5', 900, 2, 6]]), 14); put('green', 0, 13, LEAF('#84994f', '#6d8546', '#9bb062', '#b4bf78'), 16); put('bush', 0, 14, LEAF('#6f9156', '#587b47', '#86a867', '#a3bd7c'), 8);
  const glass = put('glass', '#86a3a4', 14), warm = put('warm', '#5d4837', 13);

  // 圓形招牌：一杯咖啡
  { const t = document.createElement('canvas'); t.width = t.height = 256; const g = t.getContext('2d'); g.fillStyle = '#fbf1de'; g.fillRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = '#4a2f22'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke(); g.beginPath(); g.moveTo(76, 116); g.lineTo(164, 116); g.quadraticCurveTo(162, 186, 120, 186); g.quadraticCurveTo(78, 186, 76, 116); g.fill(); g.beginPath(); g.arc(166, 142, 20, -1.3, 1.6); g.stroke(); for (const x of [102, 122, 142]) { g.beginPath(); g.moveTo(x, 100); g.bezierCurveTo(x - 12, 86, x + 12, 78, x, 62); g.stroke() } const m = new T.CanvasTexture(t); m.colorSpace = T.SRGBColorSpace; for (const f of [-1, 1]) mesh(home, new T.CircleGeometry(3.3, 40), 0, 15, { map: m, p: [-27 + f * .32, 13, z1 + 5], r: [0, f * Math.PI / 2, 0], glow: .55, cast: false }); mesh(home, new T.CylinderGeometry(3.45, 3.45, .6, 40).rotateZ(Math.PI / 2), '#33302f', 14, { p: [-27, 13, z1 + 5], cast: false }); mesh(home, new T.BoxGeometry(.3, .3, 5.4), '#33302f', 14, { p: [-27, 16.8, z1 + 2.7], cast: false }) }

  const on = (m, a, b, lamp) => { m.userData.alb.color.set(lamp > .5 ? b : a); m.userData.id.color.b = lamp > .5 ? 1 : 0 };
  return { light(lamp) { on(glass, '#86a3a4', '#ffdc98', lamp); on(warm, '#5d4837', '#ffcf85', lamp) }, yard: [...yard, [-W, W, H, top, F, B], [U[0], U[1], top, U[4] + 1, U[2], U[3]], [11.4, 28.6, top, top + 2.1, 24.4, 37.6], [3, 5, top, top + 8, 41, 43], [-24, 3, 23, 23.7, z1, z1 + 9], [-27.4, -26.6, 9.6, 17, z1 + 1.6, z1 + 8.4], [-W, W, FL - 1, FL + .3, F, z0 - .4], ...[-1, 1].map(s => [s * (W - 1.4) - .3, s * (W - 1.4) + .3, FL, H, F + 1.3, F + 1.9])], roof: [-W, W, H, top, F, B] };
}
