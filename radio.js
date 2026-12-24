// 實體遙控器（RadioMaster Pocket 等 EdgeTX 遙控器）與遊戲手把：偵測、即時顯示、校正
// EdgeTX 預設順序是 CH1 橫滾、CH2 俯仰、CH3 油門、CH4 偏航；順序不同就用校正認出來，結果存在這台電腦
const KEY = 'lag-master-radio-1', FN = { th: '油門', y: '轉向', p: '前後傾斜', r: '左右傾斜' };
const STEP = [['c', '兩支搖桿都放在正中間，油門也停在一半，再按「放好了」。'], ['th', '把油門慢慢推到最高，停一下。'], ['y', '把轉向（偏航）往右推到底，停一下。'], ['p', '把前後傾斜（俯仰）往前推到底，停一下。'], ['r', '把左右傾斜（橫滾）往右推到底，停一下。']];
const RADIO = /1209.{0,14}4f54|radiomaster|edgetx|opentx|jumper|frsky|betafpv|flysky/i;

export function radio({ $ }) {
  const box = $('#rcP'), msg = $('#rcM'), bars = $('#rcA'), how = $('#rcH'), guide = $('#rcG'), cal = $('#rcC'), modes = $('#modes'), line = $('#rcS');
  let save = {}; try { save = JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { }
  const seen = new Map(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)); let open = false, back = false, timer = 0, step = -1, rest = [], got = {}, held = 0, last = '', focus = null;
  const list = () => { try { return navigator.getGamepads ? [...navigator.getGamepads()].filter(g => g && g.connected && g.axes.length > 1) : null } catch (e) { return null } };
  const info = g => { let s = seen.get(g.index); if (!s || s.id !== g.id) { s = { id: g.id, a: [...g.axes], live: false, order: null }; seen.set(g.index, s) } if (!s.live && g.axes.some((v, i) => Math.abs(v - s.a[i]) > .12)) s.live = true; return s };
  // 同時接了別的裝置時，優先用認得名字或校正過的遙控器
  const rank = g => save[g.id] ? 4 : RADIO.test(g.id) ? 3 : g.mapping !== 'standard' && g.axes.length > 5 ? 2 : g.axes.length > 3 ? 1 : 0;
  const pick = () => { const a = list(); return a && a.length ? a.map(g => [rank(g), info(g).live ? 1 : 0, g]).filter(q => q[0] && (q[0] > 2 || q[1] || open)).sort((x, y) => y[0] - x[0] || y[1] - x[1]).map(q => q[2])[0] : null };
  // 沒校正時看哪一軸停在最低，就當作那是油門（油門桿放開會停在底部）
  const map = g => { if (save[g.id]) return save[g.id]; const s = info(g), a = g.axes; if (!s.order) { const low = [0, 1, 2, 3].filter(i => a[i] < -.85), mid = [0, 1, 2, 3].filter(i => Math.abs(a[i]) < .25); if (low.length === 1 && mid.length === 3) s.order = low[0] === 0 ? { th: [0, 1], r: [1, 1], p: [2, 1], y: [3, 1] } : low[0] === 2 ? { r: [0, 1], p: [1, 1], th: [2, 1], y: [3, 1] } : null } return s.order || { r: [0, 1], p: [1, 1], th: [2, 1], y: [3, 1] } };
  const val = (g, m, k) => { const [i, d] = m[k], c = k === 'th' || !m.c ? 0 : m.c[i] || 0, v = ((g.axes[i] || 0) - c) / (1 - Math.min(.5, Math.abs(c))) * d; return k !== 'th' && Math.abs(v) < .025 ? 0 : clamp(v, -1, 1) };
  const name = g => g.id.replace(/\s*\(.*$/, '').replace(/^[0-9a-f]{4}-[0-9a-f]{4}-/i, '').trim() || '遙控器';

  // 飛行中每一格讀一次：遙控器填 r、p、y、th；一般手把填輕鬆飛的方向
  const read = o => {
    if (step >= 0) return; const g = pick(); if (!g) return; const k = rank(g);
    if (k > 1) { if (k === 2 && !info(g).live) return; const m = map(g); o.rc = true; o.r += val(g, m, 'r'); o.p += val(g, m, 'p'); o.y += val(g, m, 'y'); o.th = (val(g, m, 'th') + 1) / 2 }
    else { const d = v => Math.abs(v) < .09 ? 0 : v, a = g.axes; o.y += d(a[0]); o.t -= d(a[1]); o.a -= d(a[1]); o.r += d(a[2]); o.s += d(a[2]); o.p -= d(a[3]); o.m -= d(a[3]) }
  };
  const status = () => { const a = list(); if (!a) return ['bad', '這個瀏覽器讀不到遙控器，請改用電腦版 Chrome 或 Edge。']; const g = pick(); if (!g) return a.length ? ['wait', `電腦上有「${name(a[0])}」，但沒看到遙控器的搖桿訊號。`] : ['bad', '還沒偵測到遙控器']; if (!info(g).live) return ['wait', `已偵測到「${name(g)}」，請動一動搖桿確認訊號。`]; return ['ok', `已接上「${name(g)}」，搖桿有訊號。`] };
  const write = (el, t) => { if (el.textContent !== t) el.textContent = t };

  function draw() {
    const g = pick(), [k, t] = status(); box.dataset.k = k; if (step < 0) write(msg, t); how.hidden = !!g || step >= 0; bars.hidden = !g; cal.hidden = !g || step > 0;
    if (!g) { if (step >= 0) end('遙控器斷線了，重新接上再校正一次。'); last = ''; return }
    const n = Math.min(8, g.axes.length), id = g.index + g.id + n; if (id !== last) { last = id; bars.innerHTML = Array.from({ length: n }, (_, i) => `<div><span>CH${i + 1}</span><b></b><i><u></u></i><em></em></div>`).join('') }
    const m = step > 0 ? got : map(g); [...bars.children].forEach((d, i) => { const v = clamp(g.axes[i] || 0, -1, 1), f = Object.keys(FN).find(q => m[q] && m[q][0] === i); write(d.querySelector('b'), f ? FN[f] : ''); d.querySelector('u').style.transform = `translateX(${v * 50}%)`; write(d.querySelector('em'), String(Math.round(v * 100))) });
    if (step > 0) { let i = -1, w = .5; g.axes.slice(0, 8).forEach((v, q) => { const e = Math.abs(v - rest[q]); if (e > w && !Object.values(got).some(u => u[0] === q)) { w = e; i = q } }); if (i < 0) held = 0; else if (++held > 8) { got[STEP[step][0]] = [i, Math.sign(g.axes[i] - rest[i]) || 1]; held = 0; step++; if (step >= STEP.length) { save[g.id] = { ...got, c: rest.slice() }; try { localStorage.setItem(KEY, JSON.stringify(save)) } catch (e) { } end('校正完成，已經記住這支遙控器。') } else write(guide, `${step}／4　${STEP[step][1]}`) } }
  }
  function end(t) { step = -1; got = {}; guide.hidden = !t; write(guide, t || ''); cal.textContent = '校正搖桿' }
  cal.onclick = () => { const g = pick(); if (!g) return; if (step < 0) { step = 0; got = {}; guide.hidden = false; write(guide, STEP[0][1]); cal.textContent = '放好了' } else if (!step) { rest = g.axes.slice(0, 8); step = 1; held = 0; write(guide, `1／4　${STEP[1][1]}`) } };
  function show(on) { if (on === open) return; open = on; box.hidden = !on; clearInterval(timer); end(); if (on) { focus = document.activeElement; back = !modes.hidden; modes.hidden = true; draw(); timer = setInterval(draw, 40); $('#rcX').focus({ preventScroll: true, focusVisible: false }) } else { if (back) modes.hidden = false; if (focus && focus.isConnected) focus.focus({ preventScroll: true, focusVisible: false }); if (!back && document.activeElement) document.activeElement.blur() } }
  $('#rcX').onclick = () => show(false); $('#rcB').onclick = $('#rcO').onclick = () => show(true);
  addEventListener('keydown', e => { if (open && e.key === 'Escape') { e.stopImmediatePropagation(); show(false) } }, true);
  let wait = 0; return { read, get open() { return open }, close() { show(false) }, tick(dt) { if ((wait -= dt) < 0 && !modes.hidden) { wait = .4; const [k, t] = status(); line.dataset.k = k; write(line, k === 'bad' ? '實體遙控器：還沒接上' : t) } } };
}
