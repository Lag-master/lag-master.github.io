(() => {
'use strict';
const S = window.SITE || {}, $ = i => document.getElementById(i), RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 只接受 https、mailto 或站內路徑,避免不安全的連結
const url = u => { u = String(u || '').trim(); return /^(https:\/\/|mailto:)/i.test(u) || /^\/(?!\/)/.test(u) || /^[\w\-][\w.\-\/]*$/.test(u) ? u : ''; };
const ytId = u => { const m = String(u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/); return m ? m[1] : ''; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), num = (n, l = 2) => String(n).padStart(l, '0');
const I = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = {
  play: I('<path class="f" d="M7 4.5v15l12.500-7.500z"/>'), pause: I('<path class="f" d="M6.500 5h4v14h-4zM13.500 5h4v14h-4z"/>'), prev: I('<path class="f" d="M19 5v14L8 12z"/><path d="M5.500 5v14"/>'), next: I('<path class="f" d="M5 5v14l11-7z"/><path d="M18.500 5v14"/>'),
  loop: I('<path d="M4 11a6 6 0 0 1 6-5h9M16 3l3 3-3 3M20 13a6 6 0 0 1-6 5H5M8 21l-3-3 3-3"/>'), safe: I('<rect x="3" y="5" width="18" height="14"/><path d="M12 9.500v5M9.500 12h5"/>'), full: I('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  arrow: I('<path class="f" d="M6 3l12.500 10.500-5.500.700 3 5.800-2.600 1.300-3-5.900L6 19z"/>'), blade: I('<circle cx="6" cy="6.500" r="2.500"/><circle cx="6" cy="17.500" r="2.500"/><path d="M8 8l12 9.500M8 16L20 6.500"/>'), snap: I('<path d="M6 4v8a6 6 0 0 0 12 0V4M6 8h4M14 8h4M10 4v8a2 2 0 0 0 4 0V4M6 4h4M14 4h4"/>'), undo: I('<path d="M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3"/>'), reset: I('<path d="M5 12a7 7 0 1 0 2.200-5.100M5 4v4h4"/>'),
  pool: I('<rect x="3.500" y="5" width="17" height="14" rx="1.500"/><path d="M9.500 5v14"/>'), insp: I('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  media: I('<rect x="3.500" y="4" width="7" height="7" rx="1"/><rect x="13.500" y="4" width="7" height="7" rx="1"/><rect x="3.500" y="14" width="7" height="6" rx="1"/><rect x="13.500" y="14" width="7" height="6" rx="1"/>'), edit: I('<rect x="3" y="6" width="9" height="5" rx="1"/><rect x="9" y="13.500" width="12" height="5" rx="1"/><path d="M15 3v18"/>'), nodes: I('<rect x="2.500" y="4" width="7" height="6" rx="1.200"/><rect x="14.500" y="14" width="7" height="6" rx="1.200"/><path d="M9.500 7c5 0 0 10 5 10"/>'), color: I('<circle cx="12" cy="12" r="8.500"/><circle cx="14.500" cy="9.500" r="2"/><path d="M12 3.500v3M12 17.500v3M3.500 12h3M17.500 12h3"/>'), deliver: I('<path d="M12 15V4M8 8l4-4 4 4M4 14v5.500h16V14"/>')
};
const set = (id, ic, t) => { const b = $(id); b.innerHTML = IC[ic] + (t ? `<span>${t}</span>` : ''); if (b.title && !b.getAttribute('aria-label')) b.setAttribute('aria-label', b.title); };
set('pv', 'prev'); set('nx', 'next'); set('loop', 'loop'); set('safe', 'safe'); set('full', 'full'); set('tA', 'arrow'); set('tB', 'blade'); set('tN', 'snap'); set('und', 'undo', '復原'); set('rst', 'reset', '還原剪輯'); set('tgP', 'pool', '素材庫'); set('tgI', 'insp', '檢查器');

/* ---------- 內容轉成素材 ---------- */
const NAME = S.name || '作品集', COL = ['#7fb0e6', '#8fcf9f', '#c3a5e8', '#e6a77f'], SRC = [];
document.title = NAME + '｜作品集'; $('nm').textContent = NAME; $('intro').textContent = S.intro || '';
SRC.push({ id: 'title', type: 'title', name: '開場', col: '#f0c24b', len: 7, tr: 'V2', info: { title: NAME, desc: S.intro } });
(S.works || []).forEach((w, i) => { const sh = (w.shots && w.shots.length ? w.shots : [{ img: w.img, text: w.title }]).filter(x => url(x.img)); SRC.push({ id: 'w' + i, type: 'work', name: w.title, col: COL[i % 4], len: Math.max(8, sh.length * 4), tr: i % 2 ? 'V2' : 'V1', shots: sh, info: w, nodes: w.nodes || [] }); });
const VID = (S.videos || []).filter(v => ytId(v.youtube));
VID.forEach((v, i) => SRC.push({ id: 'v' + i, type: 'video', name: v.title, col: '#e58fb0', len: 12, tr: 'V2', yt: ytId(v.youtube), info: v }));
if (!VID.length) SRC.push({ id: 'bars', type: 'bars', name: '影音作品', col: '#e58fb0', len: 9, tr: 'V2', info: { title: '影音作品', desc: '影片準備中，完成後會在這裡播放。' } });
SRC.push({ id: 'end', type: 'title', name: '片尾', col: '#f0c24b', len: 6, tr: 'V1', end: 1, info: { title: '看完了', desc: '想再看一次，或到「輸出」頁打開完整作品。' } });
const BY = Object.fromEntries(SRC.map(s => [s.id, s]));
let clips = [], uid = 0; { let t = 0; SRC.forEach(s => { clips.push({ i: ++uid, s: s.id, tr: s.tr, a: t, b: t + s.len, off: 0 }); t += s.len; }); }
const ORIG = JSON.stringify(clips); let undo = [];

/* ---------- 狀態 ---------- */
const FPS = 24; let T = 1.2, playing = !RM, rate = 1, loop = true, sel = 1, tool = 'A', snap = true, page = 'edit', PX = 10, touched = false, lastKey = '', node = null, ytOn = false;
const fx = { z: 100, r: 0, lag: 60 }, dur = () => Math.max(4, ...clips.map(c => c.b));
const topAt = t => clips.filter(c => t >= c.a && t < c.b).sort((x, y) => x.tr < y.tr ? 1 : -1)[0];
const shotAt = (s, st) => { const u = clamp(st / s.len, 0, .9999) * s.shots.length, n = Math.floor(u); return [n, u - n]; };
const tcode = t => { const f = Math.floor(t * FPS + 1e-4); return `00:${num(Math.floor(f / FPS / 60))}:${num(Math.floor(f / FPS) % 60)}:${num(f % FPS)}`; };

/* ---------- 監看器 ---------- */
const MON = $('mon'), CH = ['#ff2222', '#22ff44', '#2244ff'];
const word = n => { const k = n.indexOf('-'); return k > 0 && n.length > 6 ? [n.slice(0, k + 1), n.slice(k + 1)] : [n]; };
const titleHtml = L => { const m = Math.max(...L.map(x => x.length)); return CH.map((c, i) => `<div class="ch" style="color:${c};font-size:${Math.min(17.6, 112 / m)}cqw"${i ? ' aria-hidden="true"' : ''}>${L.map(l => `<div>${[...l].map(x => `<span>${esc(x)}</span>`).join('')}</div>`).join('')}</div>`).join(''); };
const TXT = { title: titleHtml(word(NAME)) + `<p>${esc(S.intro)}</p>`, end: titleHtml(['Play', 'again?']) };
MON.innerHTML = `<div class="xf" id="xf"><div class="ly ttl" id="mT"></div><div class="ly" id="mW"><img class="shot" id="mI" alt=""></div><div class="ly bars" id="mB">${['#c9c9c4', '#d6c94a', '#58bfc4', '#5cb85c', '#c25ab0', '#cc4a3f', '#3f55b5'].map(c => `<i style="background:${c}"></i>`).join('')}<div><strong>影音作品</strong>準備中</div></div><div class="ly yt" id="mY"></div></div><div class="cap" id="mC"><span></span></div><div class="sf" id="sf" hidden></div>`;
const HX = []; let mx = 0, my = 0, hx = 0, hy = 0, mAt = -1e9, LS = [], prevT = T, acc = 0;
addEventListener('pointermove', e => { const r = MON.getBoundingClientRect(); if (!r.width) return; mx = clamp((e.clientX - r.left - r.width / 2) / r.width, -1, 1); my = clamp((e.clientY - r.top - r.height / 2) / r.height, -1, 1); mAt = performance.now(); });
// 標題的紅綠藍三層各慢幾格,合起來才是白色
function lag(now, dt) {
  acc = Math.min(acc + dt, 60); const v = clamp((T - prevT) * 1.6, -1.2, 1.2), idle = now - mAt > 1500;
  while (acc >= 16) { acc -= 16; hx += ((idle ? .55 * Math.sin(now * .0013) : mx) + (playing ? 0 : v) - hx) * .2; hy += ((idle ? .4 * Math.sin(now * .0019) : my) - hy) * .2; HX.unshift([hx, hy]); if (HX.length > 60) HX.pop(); }
  prevT = T; const W = MON.clientWidth * fx.lag / 100, at = n => HX[Math.min(HX.length - 1, n)] || [0, 0];
  LS.forEach((L, c) => L.forEach((s, i) => { const h = at(c * 7 + i * 2), g = at(c * 7 + i * 2 + 5); s.style.transform = `translate(${h[0] * W * .085}px,${h[1] * W * .05}px) skewX(${clamp((g[0] - h[0]) * 40 * fx.lag / 100, -14, 14)}deg)`; }));
}
let monK = '';
function monitor() {
  let c = topAt(T), s = c && BY[c.s], st = c ? c.off + T - c.a : 0, img = '', cap = '', q = 0, odd = 0;
  if (page === 'nodes' && node) { s = { type: 'work' }; img = node.img; cap = node.name; q = .2; }
  else if (s && s.type === 'work') { const [n, u] = shotAt(s, st); img = s.shots[n].img; cap = s.shots[n].text; q = u; odd = n % 2; }
  const ty = s ? s.type : '', k = ty + (s && s.id) + img + cap;
  if (k !== monK) {
    monK = k; ytOn = false; $('mT').hidden = ty !== 'title'; $('mW').hidden = ty !== 'work'; $('mB').hidden = ty !== 'bars'; $('mY').hidden = ty !== 'video'; $('mC').hidden = !cap; $('mC').firstChild.textContent = cap;
    if (ty === 'title') { $('mT').innerHTML = s.end ? TXT.end : TXT.title; LS = [...$('mT').querySelectorAll('.ch')].map(x => [...x.querySelectorAll('span')]); } else LS = [];
    if (ty === 'work') { $('mI').src = url(img); $('mI').alt = cap; }
    if (ty === 'video') { $('mY').innerHTML = `<button type="button">播放影片</button>`; $('mY').style.backgroundImage = `url(https://i.ytimg.com/vi/${s.yt}/hqdefault.jpg)`; $('mY').firstChild.onclick = () => { setPlay(false); ytOn = true; $('mY').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${s.yt}?autoplay=1" title="${esc(s.name)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; }; }
  }
  if (ty === 'work') { $('mI').style.transform = `scale(${1.01 + (RM ? 0 : q * .07)})`; $('mI').style.transformOrigin = odd ? '75% 25%' : '25% 10%'; }
}
function applyFx() { $('xf').style.transform = fx.z === 100 && !fx.r ? '' : `scale(${fx.z / 100}) rotate(${fx.r}deg)`; $('fxr').hidden = fx.z === 100 && !fx.r && fx.lag === 60 && !graded(); }

/* ---------- 檢查器 ---------- */
let infoK = '';
function info(s) {
  const k = s ? s.id : ''; if (k === infoK) return; infoK = k; const w = s ? s.info : {}, L = s && url(w.link);
  const h = !s ? '<div class="ic"><h2>這裡是空白</h2><p>播放頭下面沒有素材。按時間軸上方的「還原剪輯」就會恢復。</p></div>' : `<div class="ic"><h2>${esc(w.title || s.name)}</h2>${w.desc ? `<p>${esc(w.desc)}</p>` : ''}${w.year || w.tags ? `<ul>${w.year ? `<li><span>年份</span>${esc(w.year)}</li>` : ''}${(w.tags || []).length ? `<li><span>使用</span><div>${w.tags.map(esc).join('、')}</div></li>` : ''}</ul>` : ''}${L ? `<a class="go" href="${esc(L)}" target="_blank" rel="noopener">打開作品</a>` : ''}</div>`;
  document.querySelectorAll('[data-info]').forEach(e => e.innerHTML = h); $('vn').textContent = s ? s.name : '';
  document.querySelectorAll('.md').forEach(m => m.classList.toggle('cur', m.dataset.s === k)); fxUi(s);
}
const SL = (k, n, a, b, v, u, st = 1) => `<label class="sl"><span>${n}</span><input type="range" data-k="${k}" min="${a}" max="${b}" step="${st}" value="${v}"><output>${v}${u}</output></label>`;
function fxUi(s) { $('fx').innerHTML = `<h3>畫面調整<button type="button">還原</button></h3>` + SL('z', '縮放', 50, 220, fx.z, '%') + SL('r', '旋轉', -45, 45, fx.r, '°') + (s && s.type === 'title' ? SL('lag', '延遲', 0, 200, fx.lag, '%') : ''); $('fx').querySelector('button').onclick = fxReset; }
$('fx').oninput = e => { const k = e.target.dataset.k; fx[k] = +e.target.value; e.target.nextElementSibling.textContent = fx[k] + (k === 'r' ? '°' : '%'); applyFx(); };
function fxReset() { Object.assign(fx, { z: 100, r: 0, lag: 60 }); fxUi(BY[infoK]); applyFx(); }
$('fxr').onclick = () => { fxReset(); look(LOOKS[0]); };

/* ---------- 素材庫(滑過縮圖可以預覽)---------- */
const card = s => `<button type="button" class="md" data-s="${s.id}" style="--k:${s.col}"><span class="t">${s.type === 'work' ? `<img src="${esc(url(s.shots[0].img))}" alt="" draggable="false">` : s.type === 'video' ? `<img src="https://i.ytimg.com/vi/${s.yt}/hqdefault.jpg" alt="">` : `<span class="bigt" style="${s.type === 'bars' ? 'font-family:inherit;letter-spacing:0;font-size:1.2em' : ''}">${s.type === 'bars' ? '準備中' : s.end ? 'Again?' : esc(word(NAME)[0])}</span>`}<b></b></span>${esc(s.name)}<em>${num(Math.floor(s.len / 60))}:${num(s.len % 60)}</em></button>`;
$('pool').innerHTML = $('grid').innerHTML = SRC.map(card).join(''); $('cnt').textContent = SRC.length + ' 段素材';
document.querySelectorAll('.md').forEach(m => {
  const s = BY[m.dataset.s], t = m.querySelector('.t'), im = m.querySelector('img'), b = m.querySelector('.t b');
  if (s.type === 'work') { t.onpointermove = e => { const r = t.getBoundingClientRect(), u = clamp((e.clientX - r.left) / r.width, 0, .999); b.style.display = 'block'; b.style.left = u * 100 + '%'; const n = url(s.shots[Math.floor(u * s.shots.length)].img); if (im.getAttribute('src') !== n) im.src = n; }; t.onpointerleave = () => { b.style.display = ''; im.src = url(s.shots[0].img); }; }
  m.onclick = () => { const c = clips.find(c => c.s === s.id); if (c) { sel = c.i; seek(c.a + .01); } else info(s); touch(); };
});

/* ---------- 時間軸 ---------- */
const TS = $('ts'), nice = [1, 2, 5, 10, 15, 30, 60];
function layout() { const w = TS.clientWidth; if (!w) return; PX = (w - 14) / dur() * +$('zm').value; $('ti').style.width = Math.max(w, dur() * PX + 14) + 'px'; ruler(); draw(); head(); }
function ruler() { const st = nice.find(n => n * PX > 74) || 60, sub = st >= 5 ? st / 5 : st / 4; let h = ''; const E = $('ti').offsetWidth / PX; for (let t = 0, i = 0; t < E; t = ++i * sub) { const B = i % (st >= 5 ? 5 : 4) === 0; h += `<i class="${B ? 'b' : ''}" style="left:${t * PX}px"></i>` + (B ? `<em style="left:${t * PX}px">${num(Math.floor(t / 60))}:${num(Math.round(t % 60))}</em>` : ''); } $('ru').innerHTML = h; }
function draw(d) {
  for (const tr of ['V1', 'V2']) $(tr).innerHTML = clips.filter(c => c.tr === tr).map(c => { const s = BY[c.s], w = (c.b - c.a) * PX; let th = ''; if (s.type === 'work') { const n = clamp(Math.round(w / 80), 1, 60); for (let i = 0; i < n; i++) { const [k] = shotAt(s, c.off + (i + .5) / n * (c.b - c.a)); th += `<i style="background-image:url(${esc(url(s.shots[k].img))})"></i>`; } }
    return `<div class="cl${c.i === sel ? ' on' : ''}${c.i === d ? ' drag' : ''}" data-i="${c.i}" style="left:${c.a * PX}px;width:${Math.max(3, w - 1)}px;--k:${s.col}"><b>${esc(s.name)}</b><div class="th">${th}</div><u data-e="a"></u><u data-e="b"></u></div>`; }).join('');
  let st = ''; clips.forEach(c => { const s = BY[c.s]; if (s.type !== 'work') return; const L = s.len / s.shots.length; s.shots.forEach((x, k) => { const a = Math.max(c.a, c.a - c.off + k * L), b = Math.min(c.b, c.a - c.off + (k + 1) * L); if (b - a > .15) st += `<div class="cl" data-t="${a}" style="left:${a * PX}px;width:${(b - a) * PX - 2}px" title="${esc(x.text)}">${esc(x.text)}</div>`; }); }); $('ST').innerHTML = st;
  $('und').disabled = !undo.length; $('rst').disabled = JSON.stringify(clips) === ORIG;
}
function head() { $('hdp').style.left = T * PX + 'px'; if (TS.scrollWidth > TS.clientWidth + 2 && !drag) { const x = T * PX, l = TS.scrollLeft, w = TS.clientWidth; if (x < l || x > l + w - 30) TS.scrollLeft = x - w * .15; } }
function seek(t) { T = clamp(t, 0, dur() - .01); step(); }
function step() { const c = topAt(T); info(c && BY[c.s]); $('tc').textContent = tcode(T); monitor(); head(); }
if (matchMedia('(pointer:coarse)').matches || innerWidth < 861) $('tip').textContent = '拖曳播放頭看作品';
function touch() { if (!touched) { touched = true; $('tip').hidden = true; } }
const save = () => { undo.push(JSON.stringify(clips)); if (undo.length > 40) undo.shift(); };
const free = (c, tr, a, b) => a >= -1e-6 && !clips.some(x => x !== c && x.tr === tr && a < x.b - 1e-4 && b > x.a + 1e-4);
function edges(c) { return [0, T, ...clips.filter(x => x !== c).flatMap(x => [x.a, x.b])]; }
function near(v, E) { if (!snap) return null; let b = null, m = 9 / PX; E.forEach(e => { if (Math.abs(e - v) < m) { m = Math.abs(e - v); b = e; } }); return b; }
let drag = null;
const tx = e => (e.clientX - $('ti').getBoundingClientRect().left) / PX;
$('ti').addEventListener('pointerdown', e => {
  if (e.button) return; const el = e.target.closest('.cl'), t = tx(e); touch();
  if (e.target.closest('.ru')) { drag = { m: 'head', was: playing }; setPlay(false); seek(t); $('ti').setPointerCapture(e.pointerId); return; }
  if (el && el.dataset.t) return seek(+el.dataset.t + .02);
  const c = el && clips.find(x => x.i === +el.dataset.i); if (!c) { seek(t); return; }
  if (tool === 'B') { const cut = near(t, [T]) || t; if (cut - c.a > .2 && c.b - cut > .2) { save(); const n = { ...c, i: ++uid, a: cut, off: c.off + cut - c.a }; c.b = cut; clips.push(n); sel = n.i; draw(); } return; }
  sel = c.i; drag = { m: e.target.dataset.e || 'move', c, t, x: e.clientX, y: e.clientY, o: { ...c }, j: JSON.stringify(clips), on: false }; $('ti').setPointerCapture(e.pointerId); draw();
});
$('ti').addEventListener('pointermove', e => {
  if (!drag) return; const t = tx(e); if (drag.m === 'head') return seek(t);
  if (!drag.on) { if (Math.abs(e.clientX - drag.x) < 4 && Math.abs(e.clientY - drag.y) < 8) return; drag.on = true; }
  const { c, o } = drag, E = edges(c); let hit = null;
  if (drag.m === 'move') { const L = o.b - o.a, tr = document.elementsFromPoint(e.clientX, e.clientY).map(x => x.dataset && x.dataset.tr).find(Boolean) || c.tr; let a = Math.max(0, o.a + t - drag.t); const s1 = near(a, E), s2 = near(a + L, E); if (s1 != null) { a = s1; hit = s1; } else if (s2 != null && s2 >= L) { a = s2 - L; hit = s2; } if (free(c, tr, a, a + L)) { c.a = a; c.b = a + L; c.tr = tr; } else if (free(c, tr, c.a, c.b)) c.tr = tr; }
  else if (drag.m === 'a') { let a = t; const s = near(a, E); if (s != null) a = hit = s; a = clamp(a, Math.max(0, o.a - o.off), c.b - .3); if (free(c, c.tr, a, c.b)) { c.off = o.off + a - o.a; c.a = a; } }
  else { let b = t; const s = near(b, E); if (s != null) b = hit = s; b = clamp(b, c.a + .3, c.a + BY[c.s].len - c.off); if (free(c, c.tr, c.a, b)) c.b = b; }
  $('snap').hidden = hit == null; if (hit != null) $('snap').style.left = hit * PX + 'px'; draw(c.i); step();
});
const drop = () => { if (!drag) return; const d = drag; drag = null; $('snap').hidden = true; if (d.m === 'head') { if (d.was) setPlay(true); return; } if (d.on) { if (JSON.stringify(clips) !== d.j) { undo.push(d.j); } T = Math.min(T, dur() - .01); draw(); if ($('ti').offsetWidth < dur() * PX) layout(); step(); } else seek(d.t); };
$('ti').addEventListener('pointerup', drop); $('ti').addEventListener('pointercancel', drop);
const back = j => { clips = JSON.parse(j); T = Math.min(T, dur() - .01); layout(); step(); };
const doUndo = () => { if (undo.length) back(undo.pop()); };
$('und').onclick = doUndo; $('rst').onclick = () => { save(); back(ORIG); };
const setTool = t => { tool = t; $('tA').setAttribute('aria-pressed', t === 'A'); $('tB').setAttribute('aria-pressed', t === 'B'); $('tw').classList.toggle('blade', t === 'B'); };
$('tA').onclick = () => setTool('A'); $('tB').onclick = () => setTool('B'); const setSnap = () => { snap = !snap; $('tN').setAttribute('aria-pressed', snap); }; $('tN').onclick = setSnap; $('zm').oninput = () => { const k = T * PX - TS.scrollLeft; layout(); TS.scrollLeft = T * PX - k; };

/* ---------- 播放 ---------- */
function setPlay(p, r) { playing = p; rate = p ? r || 1 : 1; const b = $('play'); b.innerHTML = IC[p ? 'pause' : 'play']; b.title = p ? '暫停（空白鍵）' : '播放（空白鍵）'; b.setAttribute('aria-label', p ? '暫停' : '播放'); $('spd').textContent = p && rate !== 1 ? rate + 'x' : ''; if (p && ytOn) monK = ''; }
const starts = () => [...new Set(clips.map(c => c.a))].sort((a, b) => a - b);
const jump = d => { const L = starts(); seek(d > 0 ? (L.find(x => x > T + .05) ?? L[0]) : (L.filter(x => x < T - .6).pop() ?? 0)); touch(); };
$('play').onclick = () => { setPlay(!playing); touch(); }; $('pv').onclick = () => jump(-1); $('nx').onclick = () => jump(1);
$('loop').onclick = () => { loop = !loop; $('loop').setAttribute('aria-pressed', loop); }; $('safe').onclick = () => { const h = $('sf').hidden = !$('sf').hidden; $('safe').setAttribute('aria-pressed', !h); };
$('full').onclick = () => { const p = MON.requestFullscreen && MON.requestFullscreen(); if (p) p.catch(() => {}); };
addEventListener('keydown', e => {
  if ($('help').open || /^(INPUT|A)$/.test(e.target.tagName) || e.target.closest('.wl,.nd')) return; const k = e.key.toLowerCase(), btn = e.target.tagName === 'BUTTON';
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); return doUndo(); } if (e.ctrlKey || e.metaKey || e.altKey) return;
  const go = f => { e.preventDefault(); touch(); f(); }, fr = e.shiftKey ? 1 : 1 / FPS;
  if (k === ' ' && !btn) go(() => setPlay(!playing)); else if (k === 'k') go(() => setPlay(false)); else if (k === 'l') go(() => setPlay(true, playing && rate > 0 ? Math.min(8, rate * 2) : 1)); else if (k === 'j') go(() => setPlay(true, playing && rate < 0 ? Math.max(-8, rate * 2) : -1));
  else if (e.target.getAttribute('role') === 'tab') return; else if (k === 'arrowright') go(() => { setPlay(false); seek(T + fr); }); else if (k === 'arrowleft') go(() => { setPlay(false); seek(T - fr); }); else if (k === 'arrowdown') go(() => jump(1)); else if (k === 'arrowup') go(() => jump(-1)); else if (k === 'home') go(() => seek(0)); else if (k === 'end') go(() => seek(1e9));
  else if (page !== 'edit') return; else if (k === 'a' || k === 'b') setTool(k.toUpperCase()); else if (k === 'n') setSnap();
  else if ((k === 'delete' || k === 'backspace') && clips.length > 1 && clips.some(c => c.i === sel)) go(() => { save(); clips = clips.filter(c => c.i !== sel); sel = 0; T = Math.min(T, dur() - .01); draw(); step(); });
});

/* ---------- 節點 ---------- */
let NP = {}, NW = null; const NG = $('ng');
function nodeWork() { const c = topAt(T), s = c && BY[c.s]; return s && s.nodes && s.nodes.length ? s : SRC.find(x => x.nodes && x.nodes.length); }
function buildNodes(reset) {
  const s = nodeWork(); if (!s) { NG.innerHTML = '<p style="padding:20px;color:var(--mu)">這裡還沒有內容。</p>'; $('ni').innerHTML = ''; return; } if (s !== NW || reset) { NW = s; NP = {}; }
  $('nw').textContent = s.name; if (!node || !s.nodes.includes(node)) node = s.nodes[0]; NG.innerHTML = ''; pickNode(node); const W = NG.clientWidth, H = NG.clientHeight, sm = W < 700;
  NG.innerHTML = '<svg></svg>' + s.nodes.map(n => `<button type="button" class="nd" data-n="${esc(n.id)}">${n.img ? `<img src="${esc(url(n.img))}" alt="">` : ''}<b>${esc(n.name)}</b></button>`).join('');
  const X = sm ? [...new Set(s.nodes.map(n => n.x))].sort((a, b) => a - b) : null;
  NG.querySelectorAll('.nd').forEach(e => { const n = s.nodes.find(x => String(x.id) === e.dataset.n), w = e.offsetWidth, h = e.offsetHeight, k = NP[n.id];
    if (!k) { let fxx = n.x / 100, fy = n.y / 100; if (sm) { const col = X.indexOf(n.x), sib = s.nodes.filter(q => q.x === n.x), j = sib.indexOf(n); NP[n.id] = { x: (W - 24 - w) * (sib.length > 1 ? j : .5) + 12, y: 10 + col * (H - 20 - h) / Math.max(1, X.length - 1) }; } else NP[n.id] = { x: 14 + fxx * (W - 28), y: clamp(fy * H, 8, H - h - 8) }; }
    const p = NP[n.id]; p.x = clamp(p.x, 6, W - w - 6); p.y = clamp(p.y, 4, Math.max(4, H - h - 4)); p.w = w; p.h = h; place(e, p);
    let d = null; e.onpointerdown = ev => { pickNode(n); d = { x: ev.clientX - p.x, y: ev.clientY - p.y }; e.setPointerCapture(ev.pointerId); }; e.onpointermove = ev => { if (!d) return; p.x = clamp(ev.clientX - d.x, 6, W - w - 6); p.y = clamp(ev.clientY - d.y, 4, H - h - 4); place(e, p); wires(); }; e.onpointerup = e.onpointercancel = () => d = null; e.onclick = () => pickNode(n);
    e.onkeydown = ev => { const m = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[ev.key]; if (m) { ev.preventDefault(); p.x = clamp(p.x + m[0], 6, W - w - 6); p.y = clamp(p.y + m[1], 4, H - h - 4); place(e, p); wires(); } }; });
  wires(); pickNode(node);
}
const place = (e, p) => { e.style.left = p.x + 'px'; e.style.top = p.y + 'px'; };
let WR = [];
function wires() { const v = NG.querySelector('svg'); if (!v) { WR = []; return; } let h = ''; NW.nodes.forEach(n => (n.to || []).forEach(t => { const a = NP[n.id], b = NP[t]; if (!a || !b) return; if (NG.clientWidth < 700) { const x1 = a.x + a.w / 2, y1 = a.y + a.h, x2 = b.x + b.w / 2, y2 = b.y, k = Math.max(16, (y2 - y1) * .6); h += `<path class="${node && (n.id === node.id || t === node.id) ? 'on' : ''}" d="M${x1} ${y1}C${x1} ${y1 + k} ${x2} ${y2 - k} ${x2} ${y2}"/>`; return; } const x1 = a.x + a.w, y1 = a.y + a.h / 2, x2 = b.x, y2 = b.y + b.h / 2, k = Math.max(40, Math.abs(x2 - x1) * .5); h += `<path class="${node && (n.id === node.id || t === node.id) ? 'on' : ''}" d="M${x1} ${y1}C${x1 + k} ${y1} ${x2 - k} ${y2} ${x2} ${y2}"/>`; })); v.innerHTML = h + (RM ? '' : '<g></g>'); WR = [...v.querySelectorAll('path')].map(p => { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 4.5); c.setAttribute('fill', p.classList.contains('on') ? '#ffb48f' : '#c9c7c3'); if (!RM) v.lastChild.append(c); return { p, L: p.getTotalLength(), c }; }); }
function pickNode(n) { node = n; NG.querySelectorAll('.nd').forEach(e => { const on = e.dataset.n === String(n.id); e.classList.toggle('on', on); e.setAttribute('aria-pressed', on); }); const nm = i => (NW.nodes.find(x => x.id === i) || {}).name, inn = NW.nodes.filter(x => (x.to || []).includes(n.id)).map(x => x.name), out = (n.to || []).map(nm).filter(Boolean); $('nv').textContent = n.name; $('ni').innerHTML = `<h2>${esc(n.name)}</h2><p>${esc(n.text)}</p><ul>${inn.length ? `<li><span>來自</span>${inn.map(esc).join('、')}</li>` : ''}${out.length ? `<li><span>送到</span>${out.map(esc).join('、')}</li>` : ''}</ul>`; wires(); monitor(); }
$('nr').onclick = () => buildNodes(true);

/* ---------- 調色 ---------- */
const W3 = [['lift', '暗部'], ['gamma', '中間調'], ['gain', '亮部']], Z = () => ({ lift: [0, 0, 0], gamma: [0, 0, 0], gain: [0, 0, 0], sat: 100, con: 100 }); let G = Z();
const LOOKS = [{ n: '原片', c: '#8d8d8d,#e8e8e8', g: {} }, { n: '青橙', c: '#0d5a66,#f0a860', g: { lift: [-.42, .26, 0], gamma: [.12, -.05, 0], gain: [.2, -.1, -.03], sat: 122, con: 112 } }, { n: '底片', c: '#4a5a4c,#ead9ae', g: { lift: [-.15, -.3, .42], gamma: [.12, -.2, .1], gain: [.1, -.24, -.12], sat: 78, con: 86 } }, { n: '黑白', c: '#1a1a1a,#f4f4f4', g: { sat: 0, con: 128 } }, { n: '夜景', c: '#111b52,#7fa9e8', g: { lift: [.12, .34, 0], gamma: [-.12, .36, -.34], gain: [-.2, .24, -.2], sat: 88, con: 110 } }, { n: '霓虹', c: '#3a0c78,#ff5fa8', g: { lift: [.24, .52, .1], gamma: [.42, .3, -.06], gain: [.34, .12, 0], sat: 160, con: 118 } }];
const rgb = ([x, y]) => { const a = Math.atan2(-y, x), d = Math.min(1, Math.hypot(x, y)); return [0, 2.0944, 4.18879].map(o => Math.cos(a - o) * d); };
const graded = () => JSON.stringify(G) !== JSON.stringify(Z());
function params() { const l = rgb(G.lift), m = rgb(G.gamma), n = rgb(G.gain); return [0, 1, 2].map(i => { const o = l[i] * .22 + G.lift[2] * .3, a = 1 + n[i] * .35 + G.gain[2] * .6, e = 1 / clamp(1 + m[i] * .55 + G.gamma[2] * .8, .15, 4); return [a - o, e, o]; }); }
function grade() {
  const P = params(); ['gR', 'gG', 'gB'].forEach((k, i) => { $(k).setAttribute('amplitude', P[i][0].toFixed(4)); $(k).setAttribute('exponent', P[i][1].toFixed(4)); $(k).setAttribute('offset', P[i][2].toFixed(4)); }); $('gS').setAttribute('values', G.sat / 100); const c = G.con / 100; document.querySelectorAll('.gc').forEach(e => { e.setAttribute('slope', c); e.setAttribute('intercept', .5 - .5 * c); });
  $('xf').style.filter = graded() ? 'url(#grade)' : ''; scopeK = '';
  W3.forEach(([k]) => { const e = document.querySelector(`[data-w="${k}"]`), v = G[k], r = rgb(v); e.querySelector('i').style.transform = `translate(${v[0] * 63}px,${v[1] * 63}px)`; e.querySelector('input').value = v[2] * 100; e.querySelector('output').textContent = r.map((x, i) => 'RGB'[i] + ' ' + (x + v[2] >= 0 ? '+' : '−') + Math.abs(x + v[2]).toFixed(2)).join('  '); });
  document.querySelectorAll('.gs input').forEach(i => { i.value = G[i.dataset.k]; i.nextElementSibling.textContent = G[i.dataset.k]; });
  const j = JSON.stringify(G); document.querySelectorAll('#lks button').forEach((b, i) => b.setAttribute('aria-pressed', JSON.stringify({ ...Z(), ...LOOKS[i].g }) === j)); applyFx();
}
const look = l => { G = JSON.parse(JSON.stringify({ ...Z(), ...l.g })); grade(); };
$('whs').innerHTML = W3.map(([k, n]) => `<div class="wh" data-w="${k}"><h3>${n}</h3><div class="wl" tabindex="0" role="application" aria-label="${n}色輪，用方向鍵調整"><i></i></div><input type="range" min="-50" max="50" step="1" value="0" aria-label="${n}亮度"><output></output></div>`).join('') + `<div class="gs">${SL('con', '對比', 40, 180, 100, '')}${SL('sat', '飽和', 0, 200, 100, '')}</div>`;
$('lks').innerHTML = LOOKS.map(l => `<button type="button"><i style="--lk:linear-gradient(115deg,${l.c})"></i>${l.n}</button>`).join(''); [...$('lks').children].forEach((b, i) => b.onclick = () => look(LOOKS[i])); $('gr').onclick = () => look(LOOKS[0]);
W3.forEach(([k]) => { const e = document.querySelector(`[data-w="${k}"]`), w = e.querySelector('.wl'); let on = false; const mv = v => { let r = w.getBoundingClientRect(), x = (v.clientX - r.left - r.width / 2) / 63, y = (v.clientY - r.top - r.height / 2) / 63, d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } G[k][0] = x; G[k][1] = y; grade(); }; w.onpointerdown = v => { on = true; w.setPointerCapture(v.pointerId); mv(v); }; w.onpointermove = v => on && mv(v); w.onpointerup = w.onpointercancel = () => on = false; w.ondblclick = () => { G[k] = [0, 0, 0]; grade(); }; w.onkeydown = v => { const m = { ArrowLeft: [-.05, 0], ArrowRight: [.05, 0], ArrowUp: [0, -.05], ArrowDown: [0, .05] }[v.key]; if (!m) return; v.preventDefault(); G[k][0] = clamp(G[k][0] + m[0], -.7, .7); G[k][1] = clamp(G[k][1] + m[1], -.7, .7); grade(); }; e.querySelector('input').oninput = v => { G[k][2] = v.target.value / 100; grade(); }; });
document.querySelector('.gs').oninput = e => { G[e.target.dataset.k] = +e.target.value; grade(); };
// 示波器:用目前畫面的實際像素計算
let scopeK = '', scopeAt = 0; const SW = 160, SH = 100, sc = document.createElement('canvas'); sc.width = SW; sc.height = SH; const sg = sc.getContext('2d', { willReadFrequently: true });
function scope(now) {
  const cv = $('scope'), k = monK + JSON.stringify(G) + cv.clientWidth; if (k === scopeK || now - scopeAt < 90 || !cv.clientWidth) return; const im = $('mI'), w = !$('mW').hidden; if (w && !im.complete) return; scopeK = k; scopeAt = now;
  sg.fillStyle = '#000'; sg.fillRect(0, 0, SW, SH); if (w) try { sg.drawImage(im, 0, 0, SW, SH); } catch (e) {} else if (!$('mB').hidden) ['#c9c9c4', '#d6c94a', '#58bfc4', '#5cb85c', '#c25ab0', '#cc4a3f', '#3f55b5'].forEach((c, i) => { sg.fillStyle = c; sg.fillRect(i * SW / 7, 0, SW / 7 + 1, SH); }); else { sg.fillStyle = '#f4efe6'; sg.font = '900 34px Ub'; word(NAME).forEach((l, i) => sg.fillText(l, 9, 56 + i * 32)); }
  let D; try { D = sg.getImageData(0, 0, SW, SH).data; } catch (e) { return; }
  const dp = Math.min(2, devicePixelRatio || 1), CW = cv.width = cv.clientWidth * dp, CHh = cv.height = cv.clientHeight * dp, g = cv.getContext('2d'), P = params(), sa = G.sat / 100, co = G.con / 100, pad = 12 * dp, bw = (CW - pad * 4) / 3, H = CHh - pad * 2;
  g.fillStyle = '#101112'; g.fillRect(0, 0, CW, CHh); g.fillStyle = '#34353a'; for (let i = 0; i <= 4; i++) g.fillRect(pad, pad + H * i / 4, CW - pad * 2, dp);
  const BN = 128, B = new Float32Array(3 * SW * BN);
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const o = (y * SW + x) * 4, c = [0, 1, 2].map(i => clamp(P[i][0] * Math.pow(D[o + i] / 255, P[i][1]) + P[i][2], 0, 1)), l = .213 * c[0] + .715 * c[1] + .072 * c[2]; for (let i = 0; i < 3; i++) { const v = clamp((clamp(l + (c[i] - l) * sa, 0, 1) - .5) * co + .5, 0, 1); B[(i * SW + x) * BN + Math.round(v * (BN - 1))]++; } }
  const C3 = ['255,82,74', '88,224,112', '92,140,255']; for (let i = 0; i < 3; i++) for (let x = 0; x < SW; x++) for (let v = 0; v < BN; v++) { const n = B[(i * SW + x) * BN + v]; if (!n) continue; g.fillStyle = `rgba(${C3[i]},${Math.min(1, .16 + n / 16)})`; g.fillRect(pad + i * (bw + pad) + x * bw / SW, pad + H * (1 - v / (BN - 1)) - dp, bw / SW + .6, Math.max(1.6 * dp, H / BN)); }
}

/* ---------- 輸出 ---------- */
$('q').innerHTML = SRC.filter(s => url(s.info.link) || s.yt).map(s => `<li><span class="t" style="background-image:url(${s.yt ? `https://i.ytimg.com/vi/${s.yt}/hqdefault.jpg` : esc(url(s.shots[s.shots.length - 1].img))})"></span><div><h3>${esc(s.name)}</h3><p>${esc([s.info.year, ...(s.info.tags || [])].filter(Boolean).join('、'))}</p></div><a class="go" target="_blank" rel="noopener" href="${s.yt ? 'https://www.youtube.com/watch?v=' + s.yt : esc(url(s.info.link))}">打開${s.yt ? '影片' : '作品'}</a></li>`).join('');
$('ab').innerHTML = `<h2>${word(NAME).map(esc).join('<br>')}</h2><p>${esc(S.intro)}</p>` + ((S.contacts || []).length ? `<h3>聯絡</h3><dl>${S.contacts.map(c => `<dt>${esc(c.name)}</dt><dd>${url(c.link) ? `<a href="${esc(url(c.link))}" rel="noopener">${esc(c.text)}</a>` : esc(c.text)}</dd>`).join('')}</dl>` : '');

/* ---------- 換頁 ---------- */
const PG = [['media', '素材'], ['edit', '剪輯'], ['nodes', '節點'], ['color', '調色'], ['deliver', '輸出']];
$('pages').innerHTML = PG.map(([k, n]) => `<button type="button" role="tab" data-p="${k}">${IC[k]}${n}</button>`).join('') + '<button type="button" class="help" id="hb">快速鍵</button>'; $('hb').onclick = () => $('help').showModal(); $('hc').onclick = () => $('help').close();
function go(p) {
  page = p; document.querySelectorAll('.pg').forEach(e => e.classList.toggle('on', e.id === p)); document.querySelectorAll('[data-p]').forEach(b => { b.setAttribute('aria-selected', b.dataset.p === p); b.tabIndex = b.dataset.p === p ? 0 : -1; });
  const s = $(p).querySelector('[data-slot]'); if (s) s.append(MON); $('tgP').hidden = $('tgI').hidden = p !== 'edit'; monK = ''; scopeK = '';
  if (p === 'edit') layout(); if (p === 'nodes') buildNodes(); if (p === 'color' && !(BY[(topAt(T) || {}).s] || {}).shots) { const c = clips.find(c => BY[c.s].type === 'work'); if (c) T = c.a + 1; } step(); try { history.replaceState(null, '', '#' + p); } catch (e) {}
}
$('pages').onclick = e => { const b = e.target.closest('[data-p]'); if (b) go(b.dataset.p); };
$('pages').onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || !e.target.dataset.p) return; const i = (PG.findIndex(x => x[0] === page) + d + 5) % 5; go(PG[i][0]); $('pages').querySelector(`[data-p=${PG[i][0]}]`).focus(); };
[['tgP', 'np'], ['tgI', 'ni']].forEach(([b, c]) => $(b).onclick = () => { const off = $('edit').classList.toggle(c); $(b).setAttribute('aria-pressed', !off); });
new ResizeObserver(() => { if (page === 'edit') layout(); if (page === 'nodes') { NP = {}; buildNodes(); } scopeK = ''; }).observe(document.querySelector('main'));

/* ---------- 主迴圈 ---------- */
SRC.forEach(s => (s.shots || []).forEach(x => { new Image().src = url(x.img); }));
let last = performance.now();
function tick(now) {
  const dt = Math.min(80, now - last); last = now; const run = playing && !drag && page !== 'nodes' && page !== 'deliver';
  if (run) { let t = T + dt / 1000 * rate, D = dur(); if (t >= D) { if (loop) t = 0; else { t = D - .01; setPlay(false); } } if (t < 0) { t = 0; setPlay(false); } T = t; step(); }
  if (LS.length && (!RM || now - mAt < 1200 || !HX.length)) lag(now, dt); if (page === 'color') scope(now);
  if (page === 'nodes' && !RM) WR.forEach((w, i) => { const p = w.p.getPointAtLength((now * .09 + i * 60) % w.L); w.c.setAttribute('cx', p.x); w.c.setAttribute('cy', p.y); });
  requestAnimationFrame(tick);
}
setPlay(playing); grade(); const h = location.hash.slice(1); go(PG.some(x => x[0] === h) ? h : 'edit'); requestAnimationFrame(tick);
})();
