// 自動導覽：沿著一條繞島路線飛過每個景點，靠近景點會放慢；打開花飛時，沿路穿插特技動作
import { ground, SEA, US, OZ } from './coast.js?v=6';
import { HOUSE } from './cafe.js?v=5';

// 路線（x、z 用和景點一樣的縮小座標，h 是離地或離海面的高度），最後一個欄位是到這裡要做的動作
const PATH = [
  [-8, -52, 15], [-30, -84, 14], [-34, -112, 13], [-14, -140, 14], [16, -152, 13, 'roll'], [58, -152, 14], [102, -159, 14], [146, -157, 27, 'spin'], [192, -134, 30],
  [226, -78, 24, 'loop'], [240, -8, 18], [226, 62, 18, 'roll2'], [186, 122, 30], [122, 136, 30], [74, 144, 22], [22, 178, 26, 'dive'], [-36, 194, 14], [-92, 168, 20],
  [-136, 130, 27], [-186, 104, 18], [-204, 46, 18, 'roll'], [-184, -6, 28], [-140, -46, 43], [-132, -90, 38], [-150, -126, 16], [-166, -172, 13, 'loop'],
  [-112, -216, 15, 'spin'], [-58, -232, 14], [0, -234, 14], [44, -208, 18, 'flip2'], [38, -160, 26], [24, -100, 24, 'dive'], [16, -52, 14], [0, -26, 13]];
export const NAMES = { roll: '橫滾', roll2: '連續橫滾', loop: '翻大圈', flip2: '連續後空翻', dive: '倒掛俯衝', spin: '水平旋轉' };
const LONG = { roll: .75, roll2: 1.3, flip2: 1.2, dive: 2.3, spin: 1.1 }, TAU = Math.PI * 2, R = 15;
const smooth = t => t * t * (3 - 2 * t);

export function autopilot({ T, places }) {
  const base = (x, z) => Math.max(ground(x, z), SEA), pts = PATH.map(([x, z, h]) => new T.Vector3(x * US, base(x * US, z * US + OZ) + h * US, z * US + OZ));
  const ring = new T.CatmullRomCurve3(pts, true, 'centripetal'); ring.arcLengthDivisions = 1600; const L = ring.getLength();
  // 每個動作在路線上的位置（換算成距離）
  const at = i => { let best = 0, bd = 1e9; for (let k = 0; k <= 1600; k++) { const d = ring.getPointAt(k / 1600 % 1).distanceToSquared(pts[i]); if (d < bd) { bd = d; best = k / 1600 % 1 } } return best * L };
  const acts = PATH.map((p, i) => p[3] ? { k: p[3], s: at(i) } : null).filter(Boolean);
  const p0 = new T.Vector3(), tan = new T.Vector3(), last = new T.Vector3(), e = new T.Euler(0, 0, 0, 'YXZ'), q0 = new T.Quaternion(), q1 = new T.Quaternion(), X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), fw = new T.Vector3();
  let on = false, lead = null, ll = 0, s = 0, sp = 0, act = null, at0 = 0, bank = 0, tricks = false, body = new T.Quaternion(), said = 0;
  // 從現在的位置接上路線：在室內就先飛出窗戶，在外面就先爬升到安全高度
  const join = sm => {
    const p = sm.p.clone(), way = [p];
    if (sm.at !== 'out') { way.push(new T.Vector3(p.x * .4, 9, Math.min(p.z - 2, 2)), new T.Vector3(0, 9.5, -7), new T.Vector3(0, 9, -26)); if (p.z < -2) way.splice(1, 1); s = 0; way.push(pts[0].clone()) }
    else {
      let best = 0, bd = 1e9; for (let k = 0; k < 400; k++) { const d = ring.getPointAt(k / 400).distanceTo(p); if (d < bd) { bd = d; best = k / 400 } }
      s = (best * L + Math.max(50, bd * .5)) % L; const to = ring.getPointAt(s / L), top = (a, b) => { let y = -1e9; for (let i = 0; i <= 12; i++) { const x = a.x + (b.x - a.x) * i / 12, z = a.z + (b.z - a.z) * i / 12; y = Math.max(y, base(x, z) + 24); if (Math.abs(x) < HOUSE.A + 16 && z > HOUSE.z0 - 14 && z < HOUSE.z1 + 16) y = Math.max(y, HOUSE.top + 10) } return y }, y = top(p, to);
      if (bd > 6) for (const k of [.25, .6]) { const m = p.clone().lerp(to, k); m.y = Math.max(m.y, Math.min(y, p.y + (k > .3 ? 80 : 40))); way.push(m) }
      way.push(to);
    }
    tan.copy(ring.getTangentAt(s / L)); lead = new T.CatmullRomCurve3(way, false, 'centripetal'); ll = lead.getLength(); at0 = 0; sp = Math.max(8, sm.v.length() * sm.k); body.copy(sm.q); act = null; bank = 0; last.copy(sm.p)
  };
  return {
    get on() { return on }, get tricks() { return tricks }, set tricks(v) { tricks = v; if (!v && act && act.k !== 'loop') act.end = true }, get act() { return act ? NAMES[act.k] : '' }, ring, length: L, acts, get s() { return s },
    start(sm) { on = true; join(sm) }, stop() { on = false; act = null; lead = null },
    step(dt, sm) {
      const out = sm.at === 'out'; let near = 0; for (const p of places) near = Math.max(near, Math.min(1, Math.max(0, (p.at[3] * 1.1 - Math.hypot(p.at[0] - sm.p.x, p.at[1] - sm.p.y, p.at[2] - sm.p.z)) / 30)));
      const busy = act && act.k !== 'spin', want = !out ? 13 : busy ? 42 : lead ? 40 : 44 - near * 20; sp += (want - sp) * (1 - Math.exp(-dt * 1.6));
      // 沿路線前進；翻大圈時暫停前進，改畫一個直立的圓
      if (act && act.k === 'loop') { act.a += sp / R * dt; if (act.a >= TAU) act = null }
      else { const d = sp * dt; if (lead) { at0 += d; if (at0 >= ll) { s = (s + at0 - ll) % L; lead = null } } else { const b = s; s += d; if (tricks && !act) for (const a of acts) if (b < a.s && s >= a.s) { act = { k: a.k, a: 0, t: 0 }; break } if (s >= L) s -= L } }
      if (lead) { const u = Math.min(1, at0 / ll); lead.getPointAt(u, p0); lead.getTangentAt(u, tan) } else { ring.getPointAt(s / L, p0); ring.getTangentAt(s / L, tan) }
      const yaw = Math.atan2(tan.x, tan.z), dy = Math.atan2(Math.sin(yaw - sm.yaw), Math.cos(yaw - sm.yaw)), k = 1 - Math.exp(-dt * 3.2); sm.yaw += dy * k; const rate = dy * k / dt;
      bank += (Math.max(-.85, Math.min(.85, -rate * sp / 48)) - bank) * (1 - Math.exp(-dt * 4)); q0.setFromEuler(e.set(.12 + sp * .006 - tan.y * .5, sm.yaw, bank)); body.slerp(q0, 1 - Math.exp(-dt * 8)); sm.q.copy(body);
      if (act) {
        if (act.k === 'loop') { fw.set(tan.x, 0, tan.z).normalize(); p0.addScaledVector(fw, Math.sin(act.a) * R); p0.y += (1 - Math.cos(act.a)) * R; sm.q.multiply(q1.setFromAxisAngle(X, -act.a)) }
        else {
          act.t += dt / LONG[act.k]; if (act.t >= 1) act = null;
          else { const t = act.t, m = smooth(t), side = act.k === 'roll2' ? -1 : 1; if (act.k === 'dive') { const h = act.end ? 0 : smooth(Math.min(1, t / .2)) * (1 - smooth(Math.max(0, (t - .78) / .22))); act.h = act.end ? Math.max(0, (act.h || 0) - dt * 2) : h; if (act.end && !act.h) act = null; else sm.q.multiply(q1.setFromAxisAngle(Z, Math.PI * act.h)) } else if (act.k === 'spin') sm.q.multiply(q1.setFromAxisAngle(Y, TAU * m)); else if (act.k === 'flip2') { p0.y += Math.sin(t * Math.PI) * 9; sm.q.multiply(q1.setFromAxisAngle(X, -TAU * 2 * m)) } else { p0.y += Math.sin(t * Math.PI) * 4; sm.q.multiply(q1.setFromAxisAngle(Z, TAU * (act.k === 'roll2' ? 2 : 1) * m * side)) } }
        }
      }
      // 位置用補間靠過去，接手和換動作時不會跳
      sm.p.lerp(p0, 1 - Math.exp(-dt * 14)); sm.v.copy(sm.p).sub(last).divideScalar(Math.max(.001, dt) * sm.k); last.copy(sm.p); sm.w.set(0, 0, 0); sm.up.copy(Y).applyQuaternion(sm.q);
      if (sm.at === 'room' && sm.p.z < -4.2) sm.at = 'gap'; if (sm.at === 'gap' && sm.p.z < -8.9) sm.at = 'out';
      return { turn: Math.max(-1, Math.min(1, -rate * .8)), go: Math.min(1, sp / 44), lift: Math.max(-1, Math.min(1, tan.y * 1.6)) };
    }
  };
}
