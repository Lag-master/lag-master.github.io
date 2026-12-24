// 兩種飛法：競賽（框門、倒數、計時、排名）與自由探索（經過景點時跳出介紹）
import { ground, wet, SEA, US, OY, OZ } from './coast.js?v=3';

// 景點的位置（和 coast.js 一樣用縮小的座標：x、y、z、半徑）；名稱和介紹寫在 content.js 的 places
const SPOT = { cafe: [0, 8, -8, 16], tank: [-58, -12, -112, 30], rails: [22, -20, -134, 28], bunker: [150, 18, -186, 38], granite: [104, -20, -176, 26], reef: [-160, -20, -144, 34], woods: [-128, -2, -52, 36], islands: [-24, -4, -268, 46], hill: [72, 34, 160, 44], village: [-148, 6, 92, 48] };
// 賽道繞島一圈：x、z、離地高度、開口的一半（放大後約 2.2 公尺寬）；最後回到起點框門
const TRACK = [[0, -44, 11, 9], [-74, -156, 13, 8], [-184, -170, 12, 8], [-258, -52, 11, 8], [-232, 92, 12, 8], [-122, 202, 13, 8], [62, 158, 12, 8], [204, 166, 13, 8], [262, 32, 11, 8], [226, -96, 12, 8], [148, -236, 16, 8], [42, -184, 13, 8]];
const MEDAL = [['金牌', 70], ['銀牌', 90], ['銅牌', 120]], KEY = 'lag-master-race-2';
const fmt = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;

export function flight({ T, S, mesh, tex, SITE, esc, sea: tide, restart, leave }) {
  const $ = s => document.querySelector(s), info = $('#ringN'), clock = $('#clock'), split = $('#split'), mark = $('#mark'), card = $('#place'), big = $('#count'), modes = $('#modes'), res = $('#result');
  const load = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a.filter(r => r && r.t > 0 && Array.isArray(r.s)) : [] } catch (e) { return [] } }; let board = load();

  // ---------- 框門 ----------
  const stripes = tex(64, 512, (g, w, h) => { g.fillStyle = '#1d1b26'; g.fillRect(0, 0, w, h); g.fillStyle = '#f5812a'; for (let y = -64; y < h; y += 96) { g.beginPath(); g.moveTo(0, y + 64); g.lineTo(w, y); g.lineTo(w, y + 44); g.lineTo(0, y + 108); g.fill() } });
  const banner = (text, chk) => tex(1024, 128, (g, w, h) => { g.fillStyle = '#1d1b26'; g.fillRect(0, 0, w, h); if (chk) { g.fillStyle = '#fff'; for (let x = 0; x < 40; x++) for (let y = 0; y < 5; y++) if ((x + y) % 2 && (x < 9 || x > 30)) g.fillRect(x * 25.6, y * 25.6, 25.6, 25.6) } else { g.fillStyle = '#f5812a'; g.fillRect(0, 0, 150, h); g.fillRect(w - 150, 0, 150, h) } g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 88px "Arial Black",Arial,sans-serif'; g.fillText(text, w / 2, h / 2 + 6) });
  const N = TRACK.length, gates = TRACK.map(([x, z, h, half], i) => {
    const a = TRACK[(i + N - 1) % N], b = TRACK[(i + 1) % N], yaw = i ? Math.atan2(b[0] - a[0], b[1] - a[1]) : Math.PI, sea = wet(x, z), base = sea ? SEA : ground(x * US, z * US + OZ), g = new T.Group(), W = 1.15, out = half + W, y = base + h * US;
    g.userData = { id: .9 }; g.position.set(x * US, y, z * US + OZ); g.scale.setScalar(US); g.rotation.y = yaw; g.visible = false; S.add(g);
    mesh(g, new T.BoxGeometry(out * 2 + .6, W * 1.5, .9), 0, 2, { map: banner(i ? `GATE ${i}` : 'START  /  FINISH', !i), p: [0, half + W * .75, 0] }); mesh(g, new T.BoxGeometry(out * 2, W * .8, .7), '#1d1b26', 1, { p: [0, -half - W * .4, 0] }); for (const s of [-1, 1]) { mesh(g, new T.BoxGeometry(W, half * 2, .7), 0, 1, { map: stripes, p: [s * (half + W / 2), 0, 0] }); const L = h - half; if (L > .2) mesh(g, new T.BoxGeometry(.6, L, .6), '#33313f', 1, { p: [s * (half + W / 2), -half - L / 2, 0] }); mesh(g, sea ? new T.SphereGeometry(1.5, 14, 10) : new T.BoxGeometry(2.2, .5, 3.4), sea ? '#f5812a' : '#33313f', 1, { p: [s * (half + W / 2), -h + .2, 0] }); mesh(g, new T.PlaneGeometry(1.5, 5), '#f5812a', 1, { p: [s * (out + 1.1), half - 1.6, 0] }) }
    const led = [[half * 2 + .5, .28, 0, half], [half * 2 + .5, .28, 0, -half], [.28, half * 2 + .5, half, 0], [.28, half * 2 + .5, -half, 0]].map(([w, k, u, v]) => mesh(g, new T.BoxGeometry(w, k, 1.05), '#fff', 3, { p: [u, v, 0], glow: 1, cast: false }));
    return { sea, y, p: g.position, yaw, n: [Math.sin(yaw), Math.cos(yaw)], half: half * US, out: out * US, g, paint: c => led.forEach(m => m.userData.alb.color.set(c)) };
  });
  const seq = [...gates.keys(), 0];
  const colors = () => gates.forEach((g, i) => { const k = seq.indexOf(i, next); g.paint(k === next ? '#ff4d6d' : k === next + 1 ? '#ffd34d' : k < 0 ? '#5dffa0' : '#e8f4ff') });

  // ---------- 狀態 ----------
  let mode = '', phase = '', time = 0, next = 0, cnt = 0, marks = [], tip = 0, near = null, tries = 0; const found = new Set(), places = (SITE.places || []).filter(p => SPOT[p.id]).map(p => { const [x, y, z, r] = SPOT[p.id]; return { ...p, at: [x * US, y * US + OY, z * US + OZ, r * US] } }), v = new T.Vector3();
  const text = m => { info.textContent = m || (mode === 'race' ? `框門 ${Math.min(next, seq.length)}／${seq.length}` : mode === 'free' ? (found.size === places.length ? '全部逛完了！繼續自由飛吧' : `已發現 ${found.size}／${places.length} 個地方`) : '選一種飛法') };
  const panel = (el, on) => { el.hidden = !on; if (on) el.querySelector('button').focus({ preventScroll: true, focusVisible: false }) };
  const wipe = () => { clock.hidden = split.hidden = mark.hidden = big.hidden = true; card.classList.remove('on'); near = null; panel(modes, false); panel(res, false) };
  const table = me => board.length ? `<ol>${board.map((r, i) => `<li${r === me ? ' class="me"' : ''}><b>${i + 1}</b><span>${fmt(r.t)}</span><time>${esc(r.d)}</time></li>`).join('')}</ol>` : '<p class="none">還沒有成績，第一筆由你留下。</p>';
  const choose = () => { mode = ''; phase = 'choose'; wipe(); gates.forEach(g => g.g.visible = false); $('#best').textContent = board.length ? `你的最佳成績 ${fmt(board[0].t)}` : `金牌 ${MEDAL[0][1]} 秒、銀牌 ${MEDAL[1][1]} 秒、銅牌 ${MEDAL[2][1]} 秒`; text(); panel(modes, true) };
  const start = m => { mode = m; wipe(); restart(); gates.forEach(g => g.g.visible = m === 'race'); if (m === 'race') { phase = 'count'; cnt = 3.6; next = 0; time = 0; marks = []; colors(); clock.hidden = false; clock.textContent = fmt(0) } else { phase = 'fly' } text(); if (document.activeElement) document.activeElement.blur() };
  const finish = () => { phase = 'done'; tries++; const d = new Date, r = { t: +time.toFixed(2), s: marks, d: `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}` }, old = board[0]; board = [...board, r].sort((a, b) => a.t - b.t).slice(0, 5); try { localStorage.setItem(KEY, JSON.stringify(board)) } catch (e) { } const k = board.indexOf(r), md = MEDAL.find(q => r.t <= q[1]); $('#resT').textContent = fmt(r.t); $('#resM').textContent = `${md ? md[0] : `再快 ${(r.t - MEDAL[2][1]).toFixed(2)} 秒就有銅牌`}・${k < 0 ? '沒有進前五名' : k === 0 ? (old ? `新紀錄，快了 ${(old.t - r.t).toFixed(2)} 秒` : '第一筆紀錄') : `個人第 ${k + 1} 名`}`; $('#resL').innerHTML = table(r); text('完賽！'); mark.hidden = true; panel(res, true) };
  $('#goRace').onclick = $('#resAgain').onclick = () => start('race'); $('#goFree').onclick = $('#resFree').onclick = () => start('free'); $('#swap').onclick = choose; $('#modeBack').onclick = leave;

  const pass = () => { const best = board[0], i = next; marks.push(+time.toFixed(2)); next++; if (next === seq.length) return finish(); colors(); text(); if (i || best) { const d = best && best.s[i] !== undefined ? time - best.s[i] : null; split.textContent = d === null ? fmt(time) : `${d < 0 ? '−' : '+'}${Math.abs(d).toFixed(2)}`; split.className = d === null ? '' : d < 0 ? 'good' : 'bad'; split.hidden = false; tip = 1.6 } };
  return {
    gates, text, choose, get mode() { return mode }, get phase() { return phase }, get time() { return time }, get next() { return next }, seq, places, found,
    // 選模式和倒數的時候，穿越機先停在桌前
    get hold() { return phase === 'choose' || phase === 'count' }, get done() { return phase === 'done' },
    again() { if (mode === 'race') start('race'); else if (mode === 'free') { restart(); text() } },
    stop() { mode = phase = ''; wipe(); gates.forEach(g => g.g.visible = false) },
    // 這一小步有沒有穿過框門，或撞到門框；回傳撞到的門
    cross(a, b) { if (mode !== 'race') return null; for (let i = 0; i < N; i++) { const g = gates[i], [nx, nz] = g.n, da = (a.x - g.p.x) * nx + (a.z - g.p.z) * nz, db = (b.x - g.p.x) * nx + (b.z - g.p.z) * nz; if (da * db > 0 || da === db) continue; const k = da / (da - db), x = Math.abs((a.x + (b.x - a.x) * k - g.p.x) * nz - (a.z + (b.z - a.z) * k - g.p.z) * nx), y = Math.abs(a.y + (b.y - a.y) * k - g.p.y), m = Math.max(x, y); if (m < g.half - .45) { if (phase === 'run' && seq[next] === i) pass() } else if (m < g.out + .9) return g } return null },
    tick(dt, sm, cam) {
      for (const g of gates) if (g.sea) g.p.y = g.y + tide.y - SEA;
      if (phase === 'count') { cnt -= dt; const n = Math.ceil(cnt - .6); big.hidden = false; mark.hidden = true; big.textContent = n > 0 ? n : 'GO'; big.classList.toggle('go', n <= 0); if (cnt <= .6) phase = 'run' }
      else if (phase === 'run') { time += dt; clock.textContent = fmt(time); if (!big.hidden) { cnt -= dt; if (cnt < -.1) big.hidden = true } }
      if (tip > 0 && (tip -= dt) <= 0) split.hidden = true;
      let goal = null, label = '';
      if (mode === 'race' && phase !== 'done') { goal = gates[seq[next]].p; label = seq[next] ? `${seq[next]}` : next ? '終點' : '起點' }
      if (mode === 'free') { let best = null, bd = 1e9, to = null, td = 1e9; for (const p of places) { v.set(...p.at.slice(0, 3)); const d = v.distanceTo(sm.p); if (d < p.at[3] * (near === p ? 1.35 : 1) && d / p.at[3] < bd) { bd = d / p.at[3]; best = p } if (!found.has(p.id) && d < td) { td = d; to = p } } if (best !== near) { near = best; card.classList.toggle('on', !!best); if (best) { card.innerHTML = `<h3>${esc(best.name)}</h3><p>${esc(best.text)}</p>`; found.add(best.id); if (!sm.wet) text() } } if (to && to !== near) { goal = v.set(...to.at.slice(0, 3)); label = to.name } }
      if (!goal || phase === 'choose' || phase === 'count') { mark.hidden = true; return }
      if (goal !== v) v.copy(goal); v.project(cam); const back = v.z > 1; let x = back ? -v.x : v.x, y = back ? -v.y : v.y; const off = back || Math.abs(x) > .86 || Math.abs(y) > .74; if (off) { const k = Math.min(.86 / Math.max(.001, Math.abs(x)), .66 / Math.max(.001, Math.abs(y))); if (back || k < 1) { x *= k; y *= k } } mark.hidden = false; mark.textContent = label; mark.classList.toggle('off', off); const hw = mark.offsetWidth / 2 + 10; mark.style.transform = `translate(${Math.round(Math.max(hw, Math.min(innerWidth - hw, (x + 1) / 2 * innerWidth)))}px,${Math.round((1 - y) / 2 * innerHeight)}px) translate(-50%,-50%)`
    }
  };
}
