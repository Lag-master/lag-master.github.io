// 島上東西的碰撞外形：照實際形狀算，不再用整塊的方盒子
// 這裡的座標和 coast.js 一樣是縮小的；touch() 收放大後的位置，碰到就回報推開的方向
export function solids(T, { US, OY, OZ }) {
  const cells = new Map(), SZ = 14, big = [], key = (i, j) => i * 4096 + j, v = new T.Vector3(), n = new T.Vector3();
  const drop = (o, x, z, r) => { for (let i = Math.floor((x - r) / SZ); i <= Math.floor((x + r) / SZ); i++) for (let j = Math.floor((z - r) / SZ); j <= Math.floor((z + r) / SZ); j++) { const k = key(i, j); cells.has(k) || cells.set(k, []); cells.get(k).push(o) } };
  const M = 1.2, cl = (a, b, c) => Math.max(b, Math.min(c, a));
  return {
    // 岩石：橢圓球
    rock(g) { g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(new T.Vector3()), h = b.getSize(new T.Vector3()).multiplyScalar(.485); drop({ t: 0, c, h }, c.x, c.z, Math.max(h.x, h.z) + M) },
    // 樹：樹幹是硬的，枝葉只會擦過去、減速
    tree(x, y, z, h, r) { drop({ t: 1, x, y, z, h, r }, x, z, r + M) },
    // 鐵軌、砲管：一段有粗細的線
    rod(a, b, r) { const m = a.clone().add(b).multiplyScalar(.5); drop({ t: 2, a, d: b.clone().sub(a), r }, m.x, m.z, Math.hypot(b.x - a.x, b.z - a.z) / 2 + r + M) },
    // 可以傾斜的方塊（戰車）；m 是這個零件的座標
    slab(m, list) { big.push({ t: 3, m, i: m.clone().invert(), list }) },
    // 古厝：方盒子加上斜屋頂
    hut(x, y, z, a, w, d, h, rise) { big.push({ t: 4, x, y, z, c: Math.cos(a), s: Math.sin(a), w, d, h, rise }) },
    drum(x, z, r, top) { big.push({ t: 5, x, z, r, top }) },
    touch(p, rad, hit) {
      const x = p.x / US, y = (p.y - OY) / US, z = (p.z - OZ) / US, r = rad / US;
      for (const o of [...(cells.get(key(Math.floor(x / SZ), Math.floor(z / SZ))) || []), ...big]) {
        if (o.t === 0) { const a = (x - o.c.x) / (o.h.x + r), b = (y - o.c.y) / (o.h.y + r), c = (z - o.c.z) / (o.h.z + r), q = Math.hypot(a, b, c); if (q < 1 && q > .001) { n.set(a / (o.h.x + r), b / (o.h.y + r), c / (o.h.z + r)).normalize(); hit(n, (1 - q) * Math.hypot(x - o.c.x, y - o.c.y, z - o.c.z) / q * US) } }
        else if (o.t === 1) { const a = x - o.x, c = z - o.z, q = Math.hypot(a, c), f = (y - o.y) / o.h; if (f < -.1 || f > 1) continue; if (q < .5 + r && f < .85) hit(n.set(q > .01 ? a / q : 1, 0, q > .01 ? c / q : 0), (.5 + r - q) * US); else if (f > .24 && q < o.r * (1.15 - f)) hit(null, 0) }
        else if (o.t === 2) { v.set(x, y, z).sub(o.a); const k = cl(v.dot(o.d) / o.d.lengthSq(), 0, 1); n.copy(v).addScaledVector(o.d, -k); const q = n.length(); if (q < o.r + r && q > .001) hit(n.multiplyScalar(1 / q), (o.r + r - q) * US) }
        else if (o.t === 3) { v.set(x, y, z).applyMatrix4(o.i); for (const b of o.list) { const d = [v.x - b[0] + r, b[1] + r - v.x, v.y - b[2] + r, b[3] + r - v.y, v.z - b[4] + r, b[5] + r - v.z], m = Math.min(...d); if (m <= 0) continue; const k = d.indexOf(m); n.set(0, 0, 0).setComponent(k >> 1, k % 2 ? 1 : -1).transformDirection(o.m); hit(n, m * US); return } }
        else if (o.t === 4) { const a = x - o.x, c = z - o.z, lx = a * o.c - c * o.s, lz = a * o.s + c * o.c, sl = o.rise / (o.d / 2 + 2), top = o.y + o.h + o.rise * Math.max(0, 1 - Math.abs(lz) / (o.d / 2 + 2)) + 1.2, up = (top + r - y) / Math.hypot(1, sl), ov = y > o.y + o.h - 1.6 ? 2 : 0, wx = o.w / 2 + ov + r - Math.abs(lx), wz = o.d / 2 + ov + r - Math.abs(lz); if (up <= 0 || wx <= 0 || wz <= 0) continue; const m = Math.min(up, wx, wz); if (m === up) v.set(0, 1, Math.sign(lz) * sl).normalize(); else if (m === wx) v.set(Math.sign(lx), 0, 0); else v.set(0, 0, Math.sign(lz)); hit(n.set(v.x * o.c + v.z * o.s, v.y, -v.x * o.s + v.z * o.c), m * US) }
        else { const a = x - o.x, c = z - o.z, q = Math.hypot(a, c), w = o.r + r - q, u = o.top + r - y; if (w > 0 && u > 0) { if (u < w) hit(n.set(0, 1, 0), u * US); else hit(n.set(a / q, 0, c / q), w * US) } }
      }
    }
  };
}
