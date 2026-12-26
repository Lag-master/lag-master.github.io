// 兩種飛法：競賽（框門、倒數、計時、排名）與自由探索（經過景點時跳出介紹）
import { ground, wet, SEA, US, OY, OZ } from './coast.js?v=6';

// 景點的位置（和 coast.js 一樣用縮小的座標：x、y、z、半徑）；名稱和介紹寫在 content.js 的 places
const SPOT = { cafe: [0, 8, -8, 16], tank: [-58, -12, -112, 30], rails: [22, -20, -134, 28], bunker: [150, 18, -186, 38], granite: [104, -20, -176, 26], reef: [-160, -20, -144, 34], woods: [-128, -2, -52, 36], islands: [-24, -4, -268, 46], hill: [72, 34, 160, 44], village: [-148, 6, 92, 48] };
// 賽道繞島一圈：at 是位置，h 離地高度，half 是開口的一半（放大後約 2 公尺寬），yaw 不寫就對著前後兩道門
// kind：dive 由上往下俯衝、flag 繞旗桿（side 1 走左邊、-1 走右邊）、loop 穿過後翻一圈再穿、up 和 low 是上下兩層，飛過上層後翻身從下層穿回來
const TRACK = [
  { at: [0, -44], h: 11, half: 9, yaw: Math.PI }, { at: [-74, -156], h: 20, half: 7 }, { at: [-176, -182], h: 38, half: 8, kind: 'dive' }, { at: [-224, -138], h: 9, half: 7 },
  { at: [-252, 18], h: 20, kind: 'flag', side: 1 }, { at: [-240, 80], h: 20, kind: 'flag', side: -1 }, { at: [-208, 138], h: 20, kind: 'flag', side: 1 }, { at: [-160, 186], h: 20, kind: 'flag', side: -1 },
  { at: [-62, 214], h: 15, half: 7 }, { at: [62, 158], h: 12, half: 7 }, { at: [204, 166], h: 27, half: 7 }, { at: [266, 32], h: 9, half: 6.5 }, { at: [226, -96], h: 13, half: 8, kind: 'loop' },
  { at: [148, -240], h: 24, half: 7 }, { at: [66, -122], h: 10, half: 7, yaw: -.7 }, { at: [8, -198], h: 26, half: 7, yaw: Math.PI, kind: 'up' }, { at: [8, -198], h: 9.4, half: 7, yaw: 0, kind: 'low' }];
const SEQ = TRACK.flatMap((g, i) => g.kind === 'loop' ? [i, i] : [i]).concat(0), ARM = 13;
const TIP = { dive: '由上往下俯衝穿過', up: '穿過上層，翻身往下', low: '從下層穿回來', loop: '翻圈繞回來，再穿一次' }, SIGN = { dive: 'DIVE', up: 'SPLIT-S', low: 'SPLIT-S', loop: 'LOOP x2' };
const MEDAL = [['金牌', 105], ['銀牌', 135], ['銅牌', 175]], BONUS = 2, KEY = 'lag-master-race-3';
const fmt = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;

export function flight({ T, S, mesh, tex, SITE, esc, sea: tide, restart, leave, onmode = () => { } }) {
  const $ = s => document.querySelector(s), info = $('#ringN'), clock = $('#clock'), split = $('#split'), mark = $('#mark'), card = $('#place'), big = $('#count'), modes = $('#modes'), res = $('#result');
  const load = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a.filter(r => r && r.t > 0 && Array.isArray(r.s)) : [] } catch (e) { return [] } }; let board = load();

  // ---------- 框門 ----------
  const stripes = tex(64, 512, (g, w, h) => { g.fillStyle = '#1d1b26'; g.fillRect(0, 0, w, h); g.fillStyle = '#f5812a'; for (let y = -64; y < h; y += 96) { g.beginPath(); g.moveTo(0, y + 64); g.lineTo(w, y); g.lineTo(w, y + 44); g.lineTo(0, y + 108); g.fill() } });
  const banner = (text, chk) => tex(1024, 128, (g, w, h) => { g.fillStyle = '#1d1b26'; g.fillRect(0, 0, w, h); if (chk) { g.fillStyle = '#fff'; for (let x = 0; x < 40; x++) for (let y = 0; y < 5; y++) if ((x + y) % 2 && (x < 9 || x > 30)) g.fillRect(x * 25.6, y * 25.6, 25.6, 25.6) } else { g.fillStyle = '#f5812a'; g.fillRect(0, 0, 150, h); g.fillRect(w - 150, 0, 150, h) } g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 88px "Arial Black",Arial,sans-serif'; g.fillText(text, w / 2, h / 2 + 6) });
  const N = TRACK.length, gates = TRACK.map((o, i) => {
    const [x, z] = o.at, { h, half = 0, kind = '', side = 1 } = o, a = TRACK[(i + N - 1) % N].at, b = TRACK[(i + 1) % N].at, yaw = o.yaw === undefined ? Math.atan2(b[0] - a[0], b[1] - a[1]) : o.yaw, sea = wet(x, z), base = sea ? SEA : ground(x * US, z * US + OZ), g = new T.Group(), W = 1.15, out = half + W, y = base + h * US, DK = '#1d1b26', PL = '#33313f';
    g.userData = { id: .9 }; g.position.set(x * US, y, z * US + OZ); g.scale.setScalar(US); g.rotation.y = yaw; g.visible = false; S.add(g);
    // 俯衝門整個躺平，其他的門直立
    const f = new T.Group(); f.userData = { id: .9 }; if (kind === 'dive') f.rotation.x = Math.PI / 2; g.add(f);
    const foot = (px, pz, top) => { const L = h + top; if (kind !== 'up') { if (L > .2) mesh(g, new T.BoxGeometry(.6, L, .6), PL, 1, { p: [px, top - L / 2, pz] }); mesh(g, sea ? new T.SphereGeometry(1.5, 14, 10) : new T.BoxGeometry(2.2, .5, 3.4), sea ? '#f5812a' : PL, 1, { p: [px, -h + .2, pz] }) } }; let led;
    if (kind === 'flag') {
      foot(0, 0, 6); mesh(g, new T.CylinderGeometry(.55, .55, h + 5, 12), 0, 1, { map: stripes, p: [0, 5 - (h + 5) / 2, 0] }); const s = new T.Shape([[0, 0], [9, 1.6], [0, 5.4]].map(p => new T.Vector2(...p))); mesh(g, new T.ShapeGeometry(s), '#f5812a', 1, { p: [0, .8, 0], r: [0, side > 0 ? Math.PI : 0, 0] });
      led = [mesh(g, new T.BoxGeometry(ARM, .7, .7), '#fff', 3, { p: [side * ARM / 2, 0, 0], glow: 1, cast: false }), mesh(g, new T.BoxGeometry(.7, h, .7), '#fff', 3, { p: [side * .5, -h / 2, 0], glow: 1, cast: false }), ...[4, 8, 12].map(q => mesh(g, new T.ConeGeometry(.9, 2, 4), '#fff', 3, { p: [side * q, -1.7, 0], r: [Math.PI, 0, 0], glow: 1, cast: false }))];
    } else {
      mesh(f, new T.BoxGeometry(out * 2 + .6, W * 1.5, .9), 0, 2, { map: banner(i ? SIGN[kind] || `GATE ${i}` : 'START  /  FINISH', !i), p: [0, half + W * .75, 0] }); mesh(f, new T.BoxGeometry(out * 2, W * .8, .7), DK, 1, { p: [0, -half - W * .4, 0] });
      for (const s of [-1, 1]) { mesh(f, new T.BoxGeometry(W, half * 2, .7), 0, 1, { map: stripes, p: [s * (half + W / 2), 0, 0] }); if (kind === 'dive') for (const q of [-1, 1]) foot(s * (half + W / 2), q * (half + W / 2), 0); else { foot(s * (half + W / 2), 0, -half); mesh(g, new T.PlaneGeometry(1.5, 5), '#f5812a', 1, { p: [s * (out + 1.1), half - 1.6, 0] }) } }
      led = [[half * 2 + .5, .28, 0, half], [half * 2 + .5, .28, 0, -half], [.28, half * 2 + .5, half, 0], [.28, half * 2 + .5, -half, 0]].map(([w, k, u, v]) => mesh(f, new T.BoxGeometry(w, k, 1.05), '#fff', 3, { p: [u, v, 0], glow: 1, cast: false }));
    }
    f.updateWorldMatrix(true, false); const m = f.matrixWorld.elements, ax = k => [m[k] / US, m[k + 1] / US, m[k + 2] / US], U = ax(0);
    return { sea, y, p: g.position, yaw, kind, side, U, V: ax(4), n: ax(8), half: half * US, out: out * US, h: h * US, g, mid: kind === 'flag' ? new T.Vector3(U[0] * side * ARM * .5 * US, -h * .45 * US, U[2] * side * ARM * .5 * US) : new T.Vector3(), paint: c => led.forEach(m => m.userData.alb.color.set(c)) };
  });
  const seq = SEQ, tipOf = k => { const g = gates[seq[k]]; if (!g) return ''; if (g.kind === 'flag') return `從旗桿${g.side > 0 ? '左' : '右'}邊過`; return g.kind === 'loop' && seq[k - 1] !== seq[k] ? '先直直穿過' : TIP[g.kind] || '' };
  const colors = () => gates.forEach((g, i) => { const k = seq.indexOf(i, next); g.paint(k === next ? '#ff4d6d' : k === next + 1 ? '#ffd34d' : k < 0 ? '#5dffa0' : '#e8f4ff') });

  // ---------- 狀態 ----------
  let auto = false, flip = false, mode = '', phase = '', time = 0, next = 0, cnt = 0, marks = [], tip = 0, near = null, tries = 0; const found = new Set(), places = (SITE.places || []).filter(p => SPOT[p.id]).map(p => { const [x, y, z, r] = SPOT[p.id]; return { ...p, at: [x * US, y * US + OY, z * US + OZ, r * US] } }), v = new T.Vector3();
  const text = m => { info.textContent = m || (mode === 'race' ? `框門 ${Math.min(next, seq.length)}／${seq.length}${tipOf(next) ? '・' + tipOf(next) : ''}` : mode === 'free' ? (found.size === places.length ? (auto ? '自動導覽・全部逛完了' : '全部逛完了！繼續自由飛吧') : `${auto ? '自動導覽・' : ''}已發現 ${found.size}／${places.length} 個地方`) : '選一種飛法') };
  const panel = (el, on) => { el.hidden = !on; if (on) el.querySelector('button').focus({ preventScroll: true, focusVisible: false }) };
  const wipe = () => { clock.hidden = split.hidden = mark.hidden = big.hidden = true; card.classList.remove('on'); near = null; panel(modes, false); panel(res, false) };
  const table = me => board.length ? `<ol>${board.map((r, i) => `<li${r === me ? ' class="me"' : ''}><b>${i + 1}</b><span>${fmt(r.t)}</span><time>${esc(r.d)}</time></li>`).join('')}</ol>` : '<p class="none">還沒有成績，第一筆由你留下。</p>';
  const choose = () => { mode = ''; phase = 'choose'; wipe(); onmode(''); gates.forEach(g => g.g.visible = false); $('#best').textContent = board.length ? `你的最佳成績 ${fmt(board[0].t)}` : `金牌 ${MEDAL[0][1]} 秒、銀牌 ${MEDAL[1][1]} 秒、銅牌 ${MEDAL[2][1]} 秒`; text(); panel(modes, true) };
  const start = m => { mode = m; wipe(); onmode(m); restart(); gates.forEach(g => g.g.visible = m === 'race'); if (m === 'race') { phase = 'count'; cnt = 3.6; next = 0; time = 0; marks = []; flip = false; colors(); clock.hidden = false; clock.textContent = fmt(0) } else { phase = 'fly' } text(); if (document.activeElement) document.activeElement.blur() };
  const finish = () => { phase = 'done'; tries++; const d = new Date, r = { t: +time.toFixed(2), s: marks, d: `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}` }, old = board[0]; board = [...board, r].sort((a, b) => a.t - b.t).slice(0, 5); try { localStorage.setItem(KEY, JSON.stringify(board)) } catch (e) { } const k = board.indexOf(r), md = MEDAL.find(q => r.t <= q[1]); $('#resT').textContent = fmt(r.t); $('#resM').textContent = `${md ? md[0] : `再快 ${(r.t - MEDAL[2][1]).toFixed(2)} 秒就有銅牌`}・${k < 0 ? '沒有進前五名' : k === 0 ? (old ? `新紀錄，快了 ${(old.t - r.t).toFixed(2)} 秒` : '第一筆紀錄') : `個人第 ${k + 1} 名`}`; $('#resL').innerHTML = table(r); text('完賽！'); mark.hidden = true; panel(res, true) };
  $('#goRace').onclick = $('#resAgain').onclick = () => start('race'); $('#goFree').onclick = $('#resFree').onclick = () => start('free'); $('#swap').onclick = choose; $('#modeBack').onclick = leave;

  const pass = () => { const best = board[0], i = next; marks.push(+time.toFixed(2)); next++; const cool = flip && ['dive', 'low', 'loop'].includes(gates[seq[i]].kind); flip = false; if (cool) { time = Math.max(0, time - BONUS); marks[i] = +time.toFixed(2) } if (next === seq.length) return finish(); colors(); text(); if (cool) { split.textContent = `花飛 −${BONUS} 秒`; split.className = 'good'; split.hidden = false; tip = 2 } else if (i || best) { const d = best && best.s[i] !== undefined ? time - best.s[i] : null; split.textContent = d === null ? fmt(time) : `${d < 0 ? '−' : '+'}${Math.abs(d).toFixed(2)}`; split.className = d === null ? '' : d < 0 ? 'good' : 'bad'; split.hidden = false; tip = 1.6 } };
  return {
    gates, text, choose, get mode() { return mode }, get phase() { return phase }, get time() { return time }, get next() { return next }, seq, places, found,
    // 選模式和倒數的時候，穿越機先停在桌前
    get hold() { return phase === 'choose' || phase === 'count' }, get done() { return phase === 'done' },
    again() { if (mode === 'race') start('race'); else if (mode === 'free') { restart(); text() } },
    set auto(v) { auto = v; if (mode) text() }, free() { start('free') },
    stop() { mode = phase = ''; wipe(); onmode(''); gates.forEach(g => g.g.visible = false) },
    // 這一小步有沒有穿過框門，或撞到門框；回傳撞到的門
    cross(a, b) {
      if (mode !== 'race') return null; const dot = (p, q, w) => (p.x - q.x) * w[0] + (p.y - q.y) * w[1] + (p.z - q.z) * w[2];
      for (let i = 0; i < N; i++) {
        const g = gates[i], da = dot(a, g.p, g.n), db = dot(b, g.p, g.n); if (da * db > 0 || da === db) continue;
        const k = da / (da - db), x = dot(a, g.p, g.U) * (1 - k) + dot(b, g.p, g.U) * k, y = dot(a, g.p, g.V) * (1 - k) + dot(b, g.p, g.V) * k, X = Math.abs(x), Y = Math.abs(y), m = Math.max(X, Y), mine = phase === 'run' && seq[next] === i && (!g.kind || da < 0);
        if (g.kind === 'flag') { const q = x * g.side; if (X < 1.7 && y < 11) return g; if (q > 0 && q < ARM * US && Y < 1.3) return g; if (mine && q > 0 && q < ARM * US && y < 0) pass(); continue }
        if (m < g.half - .45) { if (mine) pass() } else if (m < g.out + .9) return g; else if (g.kind !== 'dive' && g.kind !== 'up' && y < 0 && Math.abs(X - g.half - 1.2) < 1.5) return g;
      } return null
    },
    tick(dt, sm, cam) {
      for (const g of gates) if (g.sea) g.p.y = g.y + tide.y - SEA;
      if (phase === 'count') { cnt -= dt; const n = Math.ceil(cnt - .6); big.hidden = false; mark.hidden = true; big.textContent = n > 0 ? n : 'GO'; big.classList.toggle('go', n <= 0); if (cnt <= .6) phase = 'run' }
      else if (phase === 'run') { time += dt; if (sm.up.y < -.2) flip = true; clock.textContent = fmt(time); if (!big.hidden) { cnt -= dt; if (cnt < -.1) big.hidden = true } }
      if (tip > 0 && (tip -= dt) <= 0) split.hidden = true;
      let goal = null, label = '';
      if (mode === 'race' && phase !== 'done') { const g = gates[seq[next]]; goal = g.p.clone().add(g.mid); label = seq[next] ? `${next}${g.kind === 'flag' ? (g.side > 0 ? ' 左' : ' 右') : g.kind === 'dive' ? ' 俯衝' : g.kind === 'low' ? ' 下層' : g.kind === 'up' ? ' 上層' : ''}` : next ? '終點' : '起點' }
      if (mode === 'free') { let best = null, bd = 1e9, to = null, td = 1e9; for (const p of places) { v.set(...p.at.slice(0, 3)); const d = v.distanceTo(sm.p); if (d < p.at[3] * (near === p ? 1.35 : 1) && d / p.at[3] < bd) { bd = d / p.at[3]; best = p } if (!found.has(p.id) && d < td) { td = d; to = p } } if (best !== near) { near = best; card.classList.toggle('on', !!best); if (best) { card.innerHTML = `<h3>${esc(best.name)}</h3><p>${esc(best.text)}</p>`; found.add(best.id); if (!sm.wet) text() } } if (to && to !== near && !auto) { goal = v.set(...to.at.slice(0, 3)); label = to.name } }
      if (!goal || phase === 'choose' || phase === 'count') { mark.hidden = true; return }
      if (goal !== v) v.copy(goal); v.project(cam); const back = v.z > 1; let x = back ? -v.x : v.x, y = back ? -v.y : v.y; const off = back || Math.abs(x) > .86 || Math.abs(y) > .74; if (off) { const k = Math.min(.86 / Math.max(.001, Math.abs(x)), .66 / Math.max(.001, Math.abs(y))); if (back || k < 1) { x *= k; y *= k } } mark.hidden = false; mark.textContent = label; mark.classList.toggle('off', off); const hw = mark.offsetWidth / 2 + 10; mark.style.transform = `translate(${Math.round(Math.max(hw, Math.min(innerWidth - hw, (x + 1) / 2 * innerWidth)))}px,${Math.round((1 - y) / 2 * innerHeight)}px) translate(-50%,-50%)`
    }
  };
}
