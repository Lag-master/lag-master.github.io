// 窗邊的棋桌：木頭棋盤和棋子都在場景裡，直接點棋子下棋
import { Pos, START, san, think } from './chess.js?v=1';

export function chessTable({ T, mesh, obj, tex, slab, cyl, RM, at }) {
  const $ = s => document.querySelector(s), o = obj('坐過來下盤棋', at[0], at[1], 0); o.userData.fix = true;
  const Y = -1, Q = .66, TOP = Y + .42, LW = '#ecd0a0', DW = '#6b3f29';
  const merge = L => { const p = [], n = []; for (let g of L) { g = g.index ? g.toNonIndexed() : g; p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); return g };

  // 圓桌與棋盤
  mesh(o, cyl(4.05, 3.9, .34, 48), '#a96f43', 1, { p: [0, Y - .34, 0] }); mesh(o, cyl(.42, .5, 9.6, 16), '#4b362d', 1, { p: [0, -11, 0], cast: false }); mesh(o, cyl(2, 2.4, .4, 28), '#4b362d', 2, { p: [0, -11.5, 0], cast: false });
  mesh(o, slab(Q * 8 + .7, Q * 8 + .7, .4, .12, .05), '#5a3524', 2, { p: [0, Y, 0] });
  const board = tex(1024, 1024, (g, w) => { const s = w / 8; for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const d = (r + f) % 2; g.fillStyle = d ? '#9c6540' : '#e0bd87'; g.fillRect(f * s, r * s, s, s); g.strokeStyle = d ? '#8b5634' : '#d2ab72'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { const y = r * s + 18 + k * 28 + (f * 7 + r * 5) % 11; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(f * s + i * s / 8, y + Math.sin(i * .9 + f + k * 2) * 4); g.stroke() } } });
  { const g = new T.PlaneGeometry(Q * 8, Q * 8); g.rotateX(-Math.PI / 2); mesh(o, g, 0, 3, { map: board, p: [0, TOP, 0] }) }

  // 棋子
  const L = a => new T.LatheGeometry(a.map(p => new T.Vector2(...p)), 20), ball = (r, y, sy = 1) => { const g = new T.SphereGeometry(r, 14, 10); g.scale(1, sy, 1); g.translate(0, y, 0); return g }, foot = [[0, 0], [.25, 0], [.25, .07], [.2, .11], [.21, .15]], bx = (w, h, d, x, y, z) => { const g = new T.BoxGeometry(w, h, d); g.translate(x, y, z); return g };
  const G = [null,
    merge([L([...foot, [.11, .24], [.085, .4], [.15, .44], [.15, .47], [.08, .5]]), ball(.145, .6)]),
    (() => { const s = new T.Shape(); [[-.17, 0], [.17, 0], [.19, .16], [.12, .34], [.16, .56], [.06, .72], [.02, .84], [-.05, .73], [-.2, .62], [-.31, .46], [-.27, .37], [-.17, .39], [-.06, .42], [-.15, .22]].forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); const h = new T.ExtrudeGeometry(s, { depth: .14, bevelEnabled: true, bevelSize: .03, bevelThickness: .05, bevelSegments: 2 }); h.translate(0, .14, -.07); h.rotateY(-.5); return merge([L([...foot, [.18, .17], [0, .17]]), h]) })(),
    merge([L([...foot, [.12, .28], [.085, .56], [.16, .61], [.16, .64], [.09, .67]]), ball(.14, .8, 1.35), ball(.05, 1.02)]),
    merge([L([...foot, [.15, .24], [.13, .52], [.2, .58], [.21, .76], [.13, .76], [.13, .68], [0, .68]]), ...[0, 1, 2, 3, 4].map(i => { const g = bx(.11, .11, .08, 0, .8, .17); g.rotateY(i * 1.2566); return g })]),
    merge([L([...foot, [.13, .3], [.09, .7], [.17, .76], [.17, .79], [.1, .82], [.2, 1.02], [.14, 1.04], [0, 1]]), ...[0, 1, 2, 3, 4, 5, 6].map(i => { const g = ball(.04, 1.05); g.translate(0, 0, .165); g.rotateY(i * .8976); return g }), ball(.07, 1.1)]),
    merge([L([...foot, [.14, .3], [.1, .76], [.18, .82], [.18, .86], [.11, .89], [.19, 1.1], [.12, 1.16], [0, 1.17]]), bx(.07, .27, .07, 0, 1.28, 0), bx(.2, .07, .07, 0, 1.31, 0)])];
  const pcs = [], sx = s => ((side > 0 ? s & 7 : 7 - (s & 7)) - 3.5) * Q, sz = s => ((side > 0 ? s >> 4 : 7 - (s >> 4)) - 3.5) * Q;
  const ZR = o.userData.id, rim = p => { p.m.userData.id.color.r = (ZR + .25 + .25 * Math.max(0, Math.min(7, Math.round(p.tz / Q + 3.5)))) * 8 / 255 }, place = p => { p.tx = sx(p.s); p.tz = sz(p.s); if (p.m) rim(p) }, pool = {}, get = v => { const k = v + '', q = (pool[k] = pool[k] || []).pop(); if (q) { q.visible = true; return q } const m = mesh(o, G[Math.abs(v)], v > 0 ? LW : DW, 6); return m };
  const flatD = (g, c) => { g.rotateX(-Math.PI / 2); const m = mesh(o, g, c, 3, { cast: false }); m.visible = false; return m }, dots = Array.from({ length: 28 }, () => flatD(new T.CircleGeometry(.12, 16), '#3d9e78')), rims = Array.from({ length: 14 }, () => flatD(new T.RingGeometry(.25, .32, 24), '#e0343b')), sel = flatD(new T.PlaneGeometry(Q, Q), '#7cc79f'), tr = [0, 1].map(() => flatD(new T.PlaneGeometry(Q, Q), '#e9bd55')), chk = flatD(new T.PlaneGeometry(Q, Q), '#e8685f');
  const lay = (m, s, h) => { m.visible = true; m.position.set(sx(s), TOP + h, sz(s)) };

  // 棋局
  let pos, side = 1, hist, keys, from = -1, targets = [], busy = false, over = '', turnId = 0, worker = null, ask = null, note = '', out;
  const st = $('#chS'), lv = $('#chLv'), pro = $('#chP');
  const clearPcs = () => { for (const p of pcs) { p.m.visible = false; (pool[p.v] = pool[p.v] || []).push(p.m) } pcs.length = 0 };
  const face = v => v * side > 0 ? (Math.abs(v) === 2 ? 1 : 0) : Math.PI;
  const setup = () => { clearPcs(); for (let s = 0; s < 128; s++) if (!(s & 136) && pos.b[s]) { const p = { m: get(pos.b[s]), v: pos.b[s], s, hop: 0 }; place(p); p.m.position.set(p.tx, TOP, p.tz); p.m.rotation.y = face(p.v); p.m.scale.setScalar(.9); pcs.push(p) } out = [0, 0]; for (const h of hist) if (h.m.c) grave(h.m.c, true) };
  // 被吃掉的棋子排在棋盤兩側
  const grave = (v, now) => { const mine = v * side > 0, n = out[mine ? 0 : 1]++, p = { m: get(v), v, s: -1, hop: 0 }; p.tx = (mine ? -1 : 1) * (Q * 4 + .62 + .4 * (n % 2)); p.tz = (mine ? -1 : 1) * (1.9 - .42 * Math.floor(n / 2)); if (now) p.m.position.set(p.tx, Y, p.tz); p.y = Y; p.m.rotation.y = face(v); p.m.scale.setScalar(.74); rim(p); pcs.push(p); return p };
  const show = () => { dots.forEach(d => d.visible = false); rims.forEach(d => d.visible = false); sel.visible = false; if (from >= 0) { lay(sel, from, .012); let i = 0, j = 0; const done = new Set(); for (const m of targets) { if (done.has(m.t)) continue; done.add(m.t); if (m.c) j < rims.length && lay(rims[j++], m.t, .02); else i < dots.length && lay(dots[i++], m.t, .02) } } const l = hist[hist.length - 1]; tr.forEach((m, i) => { m.visible = !!l; if (l) lay(m, i ? l.m.t : l.m.f, .008) }); chk.visible = false; if (pos.check()) lay(chk, pos.kings[pos.t > 0 ? 0 : 1], .01) };
  const say = () => { st.textContent = over || (busy ? '電腦在想……' : `${note ? `電腦走了 ${note}，` : ''}${pos.check() ? '你被將軍了' : '換你走'}`); $('#chUndo').disabled = busy || hist.length < (side > 0 ? 2 : 3) };
  const judge = () => { const none = !pos.legal().length, k = pos.key(); if (none) over = pos.check() ? (pos.t === side ? '將死，這盤電腦贏了' : '將死，你贏了！') : '逼和，這盤平手'; else if (pos.dead()) over = '子力不足，平手'; else if (pos.h >= 100) over = '五十步沒有吃子，平手'; else if (keys.filter(q => q === k).length >= 3) over = '同樣局面出現三次，平手'; return over };
  const play = m => { const text = san(pos, m), p = pcs.find(q => q.s === m.f), cs = m.x === 1 ? m.t + 16 * pos.t : m.t, c = m.c && pcs.find(q => q.s === cs); if (c) { const g = grave(c.v); g.m.position.copy(c.m.position); g.hop = 1; c.m.visible = false; (pool[c.v] = pool[c.v] || []).push(c.m); pcs.splice(pcs.indexOf(c), 1) } p.s = m.t; p.hop = 1; place(p); if (m.x === 2) { const k = m.t > m.f, r = pcs.find(q => q.s === (k ? m.t + 1 : m.t - 2)); r.s = k ? m.t - 1 : m.t + 1; r.hop = 1; place(r) } if (m.pr) { p.m.visible = false; const v = m.pr * pos.t, n = get(v); (pool[p.v] = pool[p.v] || []).push(p.m); n.position.copy(p.m.position); n.rotation.y = face(v); n.scale.setScalar(.9); p.m = n; p.v = v; rim(p) } pos.make(m); hist.push({ m, text }); keys.push(pos.key()); from = -1; targets = []; judge(); show(); return text };
  const reply = () => { if (over) return say(); busy = true; say(); const id = ++turnId, t0 = performance.now(), done = r => { if (id !== turnId || !r) return; setTimeout(() => { if (id !== turnId) return; busy = false; const m = pos.legal().find(q => q.f === r.f && q.t === r.t && q.pr === r.pr); if (m) note = play(m); say() }, Math.max(0, (RM ? 0 : 520) - (performance.now() - t0))) }, q = { id, fen: pos.fen(), seen: keys, level: +lv.value }; ask = done;
    try { if (!worker) { worker = new Worker(new URL('./chess.js?v=1', import.meta.url), { type: 'module' }); worker.onmessage = e => e.data.id === turnId && ask(e.data.m); worker.onerror = () => { worker = 0; ask(think(pos.fen(), keys, 1)) } } worker.postMessage(q) } catch (e) { setTimeout(() => done(think(q.fen, q.seen, 1)), 30) } };
  const fresh = () => { turnId++; busy = false; over = ''; note = ''; from = -1; targets = []; hist = []; pos = new Pos(START); keys = [pos.key()]; pro.hidden = true; setup(); show(); say() }, begin = () => { fresh(); if (side < 0) reply() };
  const move = L => { if (L[0].pr) { pro.hidden = false; pro.querySelectorAll('button').forEach(b => b.onclick = () => { pro.hidden = true; play(L.find(m => m.pr === +b.dataset.p)); reply() }); pro.querySelector('button').focus({ preventScroll: true, focusVisible: false }) } else { play(L[0]); reply() } };
  fresh();
  $('#chNew').onclick = begin; $('#chSide').onclick = () => { side = -side; $('#chSide').textContent = side > 0 ? '改執黑棋' : '改執白棋'; begin() };
  $('#chUndo').onclick = () => { if (busy || hist.length < 2) return; let n = pos.t === side ? 2 : 1; while (n-- && hist.length) { pos.undo(hist.pop().m); keys.pop() } over = ''; note = ''; from = -1; targets = []; pro.hidden = true; setup(); show(); say() };

  const pl = new T.Plane(new T.Vector3(0, 1, 0), -TOP), v = new T.Vector3();
  const spot = ray => { const list = pcs.filter(p => p.s >= 0), h = ray.intersectObjects(list.map(p => p.m), false)[0], a = h ? list.find(p => p.m === h.object).s : -1; let b = -1; if (ray.ray.intersectPlane(pl, v)) { let f = Math.floor((v.x - o.position.x) / Q + 4), r = Math.floor((v.z - o.position.z) / Q + 4); if (f >= 0 && f < 8 && r >= 0 && r < 8) { if (side < 0) { f = 7 - f; r = 7 - r } b = r * 16 + f } } return [a, b] };
  return {
    g: o, debug: { load: f => { fresh(); pos = new Pos(f); keys = [pos.key()]; setup(); show(); say() }, play: (f, t) => { const m = pos.legal().find(q => q.f === f && q.t === t); return m && play(m) }, get pos() { return pos }, get over() { return over }, sx, sz, TOP },
    can: ray => { const [a, b] = spot(ray), mine = s => s >= 0 && pos.b[s] * side > 0; return !busy && !over && (mine(a) || mine(b) || targets.some(m => m.t === a || m.t === b)) },
    tap(ray) { if (busy || over || !pro.hidden || pos.t !== side) return; const [a, b] = spot(ray), hit = s => targets.filter(m => m.t === s), mine = s => s >= 0 && pos.b[s] * side > 0; let L = hit(b); if (!L.length) L = hit(a); if (L.length) return move(L); const s = mine(a) ? a : mine(b) ? b : -1; from = s === from ? -1 : s; targets = from < 0 ? [] : pos.legal().filter(m => m.f === from); show(); if (from >= 0 && !targets.length) st.textContent = '這個棋子現在不能走'; else say() },
    // 坐到棋盤前的視角；直式螢幕離遠一點、看得更俯
    pose(p, q, t, aspect) { const tall = Math.max(0, Math.min(1, (1.1 - aspect) / .5)), a = .98 + .1 * tall, d = Math.max(3.9 / t, (Q * 8 + 1.7) / (2 * t * aspect) + 1.2); p.set(o.position.x, TOP + Math.sin(a) * d, o.position.z + .1 + Math.cos(a) * d); q.setFromEuler(new T.Euler(-a, 0, 0)) },
    tick(dt) { const k = RM ? 1 : 1 - Math.exp(-dt * 9); for (const p of pcs) { const m = p.m.position, y = p.y === undefined ? TOP : p.y; if (!p.hop && m.x === p.tx && m.z === p.tz) continue; m.x += (p.tx - m.x) * k; m.z += (p.tz - m.z) * k; const d = Math.hypot(p.tx - m.x, p.tz - m.z); m.y = y + Math.min(.75, d * .7); if (d < .004) { m.set(p.tx, y, p.tz); p.hop = 0 } } }
  };
}
