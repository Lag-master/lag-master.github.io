// 筆電裡的兩個軟體：影音作品（剪輯台）與網站作品（瀏覽器）
// 內容都在 content.js，這裡不用改
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ico = (d, how = 'fill="currentColor"') => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" ${how}>${d}</svg>`;
const line = d => ico(d, 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"');
const PLAY = '<path d="M7 4.5v15l13-7.5z"/>', PAUSE = '<path d="M6 4.5h4.4v15H6zM13.6 4.5H18v15h-4.4z"/>';

// ---------- 剪輯台 ----------
const YT = 'https://www.youtube-nocookie.com';
const secs = s => String(s || '').split(':').reduce((a, b) => a * 60 + (+b || 0), 0);
const pad = n => String(n).padStart(2, '0');
const mmss = s => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`;
const tcode = s => `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(Math.floor(s) % 60)}:${pad(Math.floor(s * 24) % 24)}`;
const DRAFT = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/live/.test(location.search); // 還沒寫的節點只在本機預覽顯示
const when = d => String(d || '').replace(/-/g, '.');

export function editor(root, vids, order = []) {
  const items = vids.map(v => ({ ...v, len: secs(v.length) || 180, type: v.type || '其他作品' }))
    .map((v, k) => [v, k]).sort((a, b) => (a[0].date || '9999').localeCompare(b[0].date || '9999') || a[1] - b[1]).map(p => p[0]);
  const types = [...new Set(items.map(v => v.type))].sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
  const placed = new Set([0]);
  let cur = 0, t = 0, playing = false, frame = null, ready = false, loaded = -1, mute = 0, base = 0, stamp = 0, hello = 0, raf = 0, page = 'edit', gv = -1, pick = null, segs = [], dead = false;

  root.innerHTML = `<div class="ed">
 <section class="pool" aria-label="素材庫"><h3>素材庫</h3><div class="bin">${items.map((v, i) => `<button class="mat" data-i="${i}"><span class="pic"><img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt="" draggable="false"><i>${mmss(v.len)}</i></span><b>${esc(v.title)}</b></button>`).join('')}</div></section>
 <section class="mon" aria-label="播放器"><div class="scr"></div><div class="tp"><span class="tc" aria-hidden="true"></span><div><button data-k="prev" aria-label="上一支">${ico('<path d="M6 5h2.6v14H6zM19 5v14L9.4 12z"/>')}</button><button data-k="play" aria-label="播放">${ico(PLAY)}</button><button data-k="next" aria-label="下一支">${ico('<path d="M15.4 5H18v14h-2.6zM5 5v14l9.6-7z"/>')}</button></div><span class="tt" aria-hidden="true"></span></div></section>
 <section class="info" aria-label="影片資訊" aria-live="polite"></section>
 <section class="tl" aria-label="時間線"><div class="tb"><p></p><button data-k="all"></button></div><div class="tg"><div class="heads"><span class="rh"></span>${types.map((n, k) => `<span class="c${k % 5}"><b>V${types.length - k}</b>${esc(n)}</span>`).join('')}</div><div class="sc"><div class="lane"><div class="ruler"></div>${types.map((n, k) => `<div class="tr c${k % 5}" data-t="${k}"></div>`).join('')}<div class="ph"><i></i></div></div></div></div></section>
 <section class="flow" aria-label="影片解構" hidden><div class="fl"></div></section>
 <nav class="pg" aria-label="切換頁面"><button data-p="edit" aria-pressed="true">${line('<path d="M3 7h11v4H3zM9 14h12v4H9zM17 4v7"/>')}剪輯</button><button data-p="node" aria-pressed="false">${line('<path d="M3 9h6v6H3zM15 4h6v5h-6zM15 15h6v5h-6zM9 12h3V6.5h3M12 12v5.5h3"/>')}解構</button></nav>
</div>`;
  const $ = s => root.querySelector(s), ed = $('.ed'), sc = $('.sc'), lane = $('.lane'), ruler = $('.ruler'), ph = $('.ph'), scr = $('.scr'), tl = $('.tl');
  const btn = k => root.querySelector(`[data-k=${k}]`);

  // 時間線上的位置：照創作時間接續排列，寬度就是影片長度
  function layout() {
    const W = sc.clientWidth, sum = items.reduce((a, v) => a + v.len, 0), min = W < 560 ? 150 : 170;
    let x = 0, s = 0; segs = items.map(v => { const w = Math.max(min, v.len / sum * W), g = { x, w, s }; x += w; s += v.len; return g });
    lane.style.width = x + 'px'; lane.querySelectorAll('.clip,.mk').forEach(e => e.remove());
    items.forEach((v, i) => {
      const g = segs[i], m = document.createElement('span'); m.className = 'mk'; m.textContent = when(v.date) || '日期未填'; m.style.left = g.x + 'px'; m.style.width = g.w + 'px'; m.style.backgroundSize = g.w / (v.len / 60) + 'px 6px'; ruler.append(m);
      const b = document.createElement('button'), on = placed.has(i); b.className = 'clip' + (on ? '' : ' slot') + (i === cur ? ' sel' : ''); b.dataset.i = i; b.style.left = g.x + 'px'; b.style.width = g.w + 'px';
      const n = Math.max(1, Math.ceil(g.w / 100)); b.innerHTML = (on ? `<span class="strip">${Array.from({ length: n }, (_, k) => `<img src="https://i.ytimg.com/vi/${v.id}/mq${1 + Math.floor(k * 3 / n)}.jpg" alt="" draggable="false">`).join('')}</span>` : '') + `<b>${esc(v.title)}</b>`;
      b.setAttribute('aria-label', on ? `播放${v.title}` : `把${v.title}放進時間線`); lane.querySelector(`[data-t="${types.indexOf(v.type)}"]`).append(b);
    });
    const full = placed.size === items.length; btn('all').textContent = full ? '清空時間線' : '排上全部影片';
    $('.tb p').textContent = full ? '點片段的任何位置，就從那裡開始播放。' : '把影片從素材庫拖到時間線就會播放，直接點也可以。';
    head();
  }
  function head() {
    const g = segs[cur], v = items[cur]; if (!g) return; const x = g.x + g.w * clamp(t / v.len, 0, 1); ph.style.transform = `translateX(${x}px)`; $('.tc').textContent = tcode(g.s + t);
    if (playing && lane.offsetWidth > sc.clientWidth + 2 && (x < sc.scrollLeft || x > sc.scrollLeft + sc.clientWidth - 30)) sc.scrollLeft = x - 40;
  }
  function info() {
    const v = items[cur]; $('.tt').textContent = mmss(v.len);
    if (page === 'node') graph(); else $('.info').innerHTML = `<h3>${esc(v.title)}</h3><p>${esc(v.desc)}</p><dl><dt>類型</dt><dd>${esc(v.type)}</dd><dt>時間</dt><dd>${when(v.date) || '未填'}</dd><dt>長度</dt><dd>${mmss(v.len)}</dd></dl>`;
    lane.querySelectorAll('.clip').forEach(b => b.classList.toggle('sel', +b.dataset.i === cur));
    root.querySelectorAll('.mat').forEach(b => b.classList.toggle('on', +b.dataset.i === cur));
  }
  // 解構：把一支影片拆成節點，內容寫在 content.js 的 nodes
  function graph() {
    const v = items[cur], fl = $('.fl'), all = v.nodes || [], shown = all.filter(n => DRAFT || n.text), up = n => (n.from || []).map(f => all.find(q => q.name === f)).filter(Boolean).flatMap(q => shown.includes(q) ? [q] : up(q));
    if (gv !== cur) {
      gv = cur; fl.textContent = ''; if (!shown.length) { fl.innerHTML = '<p class="none">這支影片的解構還在整理。</p>'; pick = null; return note() }
      const depth = n => { const u = up(n); return u.length ? 1 + Math.max(...u.map(depth)) : 0 }, cols = []; shown.forEach(n => (cols[depth(n)] = cols[depth(n)] || []).push(n));
      const W = $('.flow').clientWidth, H = $('.flow').clientHeight - 12, step = Math.max(176, (W - 60) / cols.length), pos = new Map(), wires = [], ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'); fl.style.width = Math.max(W, step * cols.length + 40) + 'px'; fl.append(svg);
      const wire = () => wires.forEach(([p, h, a, b]) => { const A = pos.get(a), B = pos.get(b), x1 = A.x + 144, y1 = A.y + 25, x2 = B.x - 3, y2 = B.y + 25, d = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI; p.setAttribute('d', `M${x1} ${y1}L${x2} ${y2}`); h.setAttribute('transform', `translate(${x2} ${y2}) rotate(${d})`) });
      cols.forEach((c, k) => c.forEach((n, r) => {
        const b = document.createElement('button'), q = { x: 30 + step * k + (step - 144) / 2 - 10, y: H * (r + 1) / (c.length + 1) - 25 }; pos.set(n, q); b.className = 'nd' + (n.text ? '' : ' todo') + (k === cols.length - 1 ? ' end' : ''); b.textContent = n.name; b.setAttribute('aria-pressed', 'false'); const put = () => { b.style.left = q.x + 'px'; b.style.top = q.y + 'px' }; put(); fl.append(b); n.el = b;
        b.onclick = () => { pick = n; note() };
        b.onpointerdown = e => { pick = n; note(); if (e.pointerType !== 'mouse' || e.button) return; b.setPointerCapture(e.pointerId); const dx = q.x - e.clientX, dy = q.y - e.clientY; b.onpointermove = m => { q.x = clamp(m.clientX + dx, 4, fl.offsetWidth - 150); q.y = clamp(m.clientY + dy, 2, H - 48); put(); wire() }; b.onpointerup = b.onpointercancel = () => b.onpointermove = null };
      }));
      shown.forEach(n => up(n).forEach(a => { const p = document.createElementNS(ns, 'path'), h = document.createElementNS(ns, 'path'); h.setAttribute('d', 'M0 0L-10 -5.5V5.5z'); h.setAttribute('class', 'hd'); svg.append(p, h); wires.push([p, h, a, n]) })); wire(); pick = shown[0];
    }
    note();
  }
  function note() {
    const v = items[cur], n = pick; $('.info').innerHTML = `<p class="of">${esc(v.title)}</p>` + (n ? `<h3>${esc(n.name)}</h3>${n.img ? `<img src="${esc(n.img)}" alt="">` : ''}<p>${n.text ? esc(n.text) : '這個節點還沒寫。只有本機預覽看得到，線上不會顯示。'}</p>` : '');
    (v.nodes || []).forEach(q => q.el && q.el.setAttribute('aria-pressed', q === n));
  }
  function turn(p) { if (p === page) return; page = p; if (p === 'node') $('.flow').style.height = Math.max(200, tl.offsetHeight) + 'px'; tl.hidden = p !== 'edit'; $('.flow').hidden = p !== 'node'; root.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === p)); gv = -1; info(); if (p === 'edit') layout() }
  function poster() {
    const v = items[cur]; scr.innerHTML = `<button class="pst" aria-label="播放${esc(v.title)}"><img src="https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg" alt=""><span>${ico(PLAY)}</span></button>`;
    const m = scr.querySelector('img'); m.onload = () => { if (m.naturalWidth < 200) m.src = `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg` }; scr.firstChild.onclick = () => play(cur, t);
  }
  const post = o => frame && frame.contentWindow && frame.contentWindow.postMessage(JSON.stringify(o), YT);
  const cmd = (func, ...args) => post({ event: 'command', func, args });
  const mark = p => { if (p === playing) return; playing = p; base = t; stamp = performance.now(); const b = btn('play'); b.innerHTML = ico(p ? PAUSE : PLAY); b.setAttribute('aria-label', p ? '暫停' : '播放'); if (p && !raf) raf = requestAnimationFrame(roll) };
  function roll() { raf = 0; if (dead || !playing) return; t = Math.min(items[cur].len, base + (performance.now() - stamp) / 1000); head(); raf = requestAnimationFrame(roll) }

  function play(i, at = 0) {
    const v = items[i]; if (!v) return; if (!placed.has(i)) { placed.add(i); cur = i; t = 0; layout(); const c = lane.querySelector(`.clip[data-i="${i}"]`); if (!RM) c.classList.add('in') }
    at = clamp(at, 0, Math.max(0, v.len - 1)); const same = loaded === i; mark(false); cur = i; t = base = at; mute = performance.now() + 700; info(); head();
    if (frame && ready) { if (same) { cmd('seekTo', at, true); cmd('playVideo') } else cmd('loadVideoById', v.id, at); frame.title = v.title }
    else { ready = false; scr.textContent = ''; frame = document.createElement('iframe'); frame.title = v.title; frame.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; frame.allowFullscreen = true; frame.referrerPolicy = 'strict-origin-when-cross-origin'; frame.src = `${YT}/embed/${v.id}?enablejsapi=1&autoplay=1&playsinline=1&rel=0&start=${Math.floor(at)}&origin=${encodeURIComponent(location.origin)}`; scr.append(frame); clearInterval(hello); hello = setInterval(() => ready ? clearInterval(hello) : post({ event: 'listening', id: 1, channel: 'widget' }), 300) }
    loaded = i; const g = segs[i]; if (g.x < sc.scrollLeft || g.x + 60 > sc.scrollLeft + sc.clientWidth) sc.scrollTo({ left: g.x - 20, behavior: RM ? 'auto' : 'smooth' });
  }
  const near = (i, d) => { for (let k = i + d; k >= 0 && k < items.length; k += d) if (placed.has(k)) return k; return -1 };
  function toggle() { if (playing) { cmd('pauseVideo'); mark(false) } else if (loaded === cur && ready && placed.has(cur)) { if (t >= items[cur].len - 1) play(cur, 0); else cmd('playVideo') } else play(placed.has(cur) || !placed.size ? cur : [...placed].sort((a, b) => a - b)[0], placed.has(cur) ? t : 0) }

  function onMsg(e) {
    if (e.origin !== YT || !frame || e.source !== frame.contentWindow) return; let d; try { d = JSON.parse(e.data) } catch (_) { return } ready = true;
    const n = d.info, st = d.event === 'onStateChange' ? n : n && n.playerState, id = n && n.videoData && n.videoData.video_id; if (id && id !== items[cur].id) return;
    if (n && n.duration > 1 && loaded === cur && performance.now() > mute && Math.abs(n.duration - items[cur].len) > 1.5) { items[cur].len = n.duration; layout(); info() }
    if (performance.now() < mute && st !== 1) return;
    if (n && typeof n.currentTime === 'number') { t = base = n.currentTime; stamp = performance.now(); head() }
    if (st === 1) mark(true); else if (st === 0) { mark(false); t = items[cur].len; head(); const k = near(cur, 1); if (k > 0) play(k, 0) } else if (st === 2 || st === 3 || st === 5) mark(false);
  }
  addEventListener('message', onMsg);

  // 拖拉：素材庫 → 時間線
  let drag = null, skip = false;
  const drop = () => { if (!drag) return; drag.g && drag.g.remove(); tl.classList.remove('over'); lane.querySelectorAll('.want').forEach(b => b.classList.remove('want')); drag = null };
  root.querySelectorAll('.mat').forEach(b => {
    const i = +b.dataset.i;
    b.onpointerdown = e => { skip = false; if (e.button) return; drag = { x: e.clientX, y: e.clientY, i }; b.setPointerCapture(e.pointerId) };
    b.onpointermove = e => {
      if (!drag) return; const r = ed.getBoundingClientRect();
      if (!drag.g) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; const g = drag.g = b.querySelector('.pic').cloneNode(true); g.classList.add('fly'); ed.append(g); const c = lane.querySelector(`.clip[data-i="${i}"]`); c.classList.add('want'); sc.scrollLeft = segs[i].x - 20 }
      drag.g.style.transform = `translate(${e.clientX - r.left - 70}px,${e.clientY - r.top - 40 + ed.scrollTop}px)`; const q = (page === 'edit' ? tl : $('.flow')).getBoundingClientRect(); drag.in = e.clientX > q.left && e.clientX < q.right && e.clientY > q.top && e.clientY < q.bottom; tl.classList.toggle('over', drag.in);
    };
    b.onpointerup = () => { const go = drag && drag.g && drag.in; if (drag && drag.g) skip = true; drop(); if (go) play(i, 0) };
    b.onpointercancel = drop; b.onclick = () => { if (skip) { skip = false; return } play(i, 0) };
  });
  // 點片段、拖尺規
  const at = x => { x = clamp(x - lane.getBoundingClientRect().left, 0, lane.offsetWidth - 1); const i = segs.findIndex(g => x < g.x + g.w); return [i, (x - segs[i].x) / segs[i].w * items[i].len] };
  lane.onclick = e => { const b = e.target.closest('.clip'); if (!b) return; const i = +b.dataset.i; play(i, placed.has(i) && e.detail ? at(e.clientX)[1] : 0) };
  ruler.onpointerdown = e => { ruler.setPointerCapture(e.pointerId); mark(false); const mv = m => { const [i, s] = at(m.clientX); cur = i; t = s; head() }; mv(e); ruler.onpointermove = mv; ruler.onpointerup = () => { ruler.onpointermove = ruler.onpointerup = null; if (placed.has(cur)) return play(cur, t); const k = near(cur, 1) >= 0 ? near(cur, 1) : near(cur, -1); if (k >= 0) play(k, 0); else { cur = 0; t = 0; head() } }; ruler.onpointercancel = () => ruler.onpointermove = ruler.onpointerup = null };
  btn('play').onclick = toggle;
  btn('prev').onclick = () => { const k = near(cur, -1); play(t > 3 || k < 0 ? cur : k, 0) };
  btn('next').onclick = () => { const k = near(cur, 1); if (k >= 0) play(k, 0) };
  btn('all').onclick = () => { if (placed.size < items.length) items.forEach((_, i) => placed.add(i)); else { stop(); placed.clear(); clearInterval(hello); frame = null; ready = false; loaded = -1; cur = 0; t = 0; poster(); info() } layout() };
  root.querySelectorAll('[data-p]').forEach(b => b.onclick = () => turn(b.dataset.p)); $('.pg').hidden = !DRAFT && !items.some(v => (v.nodes || []).some(n => n.text));
  root.onkeydown = e => { if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); toggle() } };
  const stop = () => { if (frame) cmd('pauseVideo'); mark(false) };
  const ro = new ResizeObserver(layout); ro.observe(sc); layout(); info(); poster();
  return { pause: stop, destroy() { dead = true; removeEventListener('message', onMsg); clearInterval(hello); cancelAnimationFrame(raf); ro.disconnect() } };
}

// ---------- 瀏覽器 ----------
const url = u => /^https:/i.test(u || '') ? u : '';
const can = w => { try { return w.embed === true || (w.embed !== false && new URL(w.link).host === 'lag-master.github.io') } catch (_) { return false } };

export function browser(root, works) {
  root.innerHTML = `<div class="br"><div class="tabs" role="tablist" aria-label="分頁"></div><div class="nav"><button data-k="home" aria-label="回到首頁">${line('<path d="M4 11.5 12 5l8 6.5M6.5 10v9h11v-9"/>')}</button><button data-k="load" aria-label="重新整理">${line('<path d="M19 12a7 7 0 1 1-2.2-5.1M19 4v4.5h-4.5"/>')}</button><p class="adr"></p><a class="out" target="_blank" rel="noopener">另開視窗</a></div>
 <div class="pages"><div class="page start">${works.map((w, i) => `<article><button class="site" data-i="${i}" aria-label="打開${esc(w.title)}">${w.shots && w.shots[0] ? `<img src="${esc(w.shots[0].img)}" alt="">` : ''}</button><div><h3>${esc(w.title)}</h3><p>${esc(w.desc)}</p><p class="meta">${esc([w.year, (w.tags || []).join('、')].filter(Boolean).join('，'))}</p><button class="go" data-i="${i}">打開網站</button></div></article>`).join('')}</div></div></div>`;
  const $ = s => root.querySelector(s), tabs = $('.tabs'), pages = $('.pages'), open = new Map(); let now = -1;
  function draw() {
    tabs.innerHTML = [[-1, '首頁'], ...[...open.keys()].map(i => [i, works[i].title])].map(([i, n]) => `<div class="tab${i === now ? ' on' : ''}"><button role="tab" aria-selected="${i === now}" data-t="${i}">${esc(n)}</button>${i < 0 ? '' : `<button class="x" data-x="${i}" aria-label="關閉${esc(n)}">×</button>`}</div>`).join('');
    $('.start').hidden = now >= 0; open.forEach((p, i) => p.hidden = i !== now); const l = now >= 0 ? url(works[now].link) : ''; $('.adr').textContent = now < 0 ? '選一個網站打開' : l ? l.replace(/^https:\/\//, '') : works[now].title; $('.out').hidden = !l; if (l) $('.out').href = l; root.querySelector('[data-k=load]').disabled = now < 0 || !can(works[now]);
  }
  function go(i) {
    if (i >= 0 && !open.has(i)) { const w = works[i], p = document.createElement('div'); p.className = 'page'; if (url(w.link) && can(w)) { const f = document.createElement('iframe'); f.title = w.title; f.src = w.link; p.append(f) } else { p.classList.add('album'); p.innerHTML = `<h3>${esc(w.title)}</h3><p>${esc(w.desc)}</p>${(w.shots || []).map(s => `<figure><img src="${esc(s.img)}" alt=""><figcaption>${esc(s.text)}</figcaption></figure>`).join('')}` } pages.append(p); open.set(i, p) }
    now = i; draw();
  }
  root.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.i) go(+d.i); else if (d.t) { go(+d.t); tabs.querySelector('[aria-selected=true]').focus() } else if (d.x) { const i = +d.x; open.get(i).remove(); open.delete(i); if (now === i) now = [...open.keys()].pop() ?? -1; draw(); tabs.querySelector('[aria-selected=true]').focus() } else if (d.k === 'home') go(-1); else if (d.k === 'load') { const f = open.get(now).querySelector('iframe'); f.src = works[now].link }
  };
  draw(); return { pause() { }, destroy() { } };
}
