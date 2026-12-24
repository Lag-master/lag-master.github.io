// 筆電裡的展演作品：照真實售票網站的流程，選場次、選座位、取票，撕票入場後播放影片
// 內容在 content.js 的 shows，這裡不用改
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const YT = 'https://www.youtube-nocookie.com';
const yid = u => (/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/|^)([\w-]{11})(?:[?&#/]|$)/.exec(u || '') || [])[1];
const safe = u => /^https:/i.test(u || '') ? esc(u) : '';
const ROWS = 'ABCDEFGH', COLS = 14, AISLE = [4, 10];
const ic = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  tk: ic('<path d="M3 7.500h18v3a1.800 1.800 0 0 0 0 3.500v3H3v-3a1.800 1.800 0 0 0 0-3.500zM14.500 7.500v1.500M14.500 11.500v1.500M14.500 15.500v1.500"/>'), day: ic('<rect x="4" y="5.500" width="16" height="14.500" rx="2"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>'),
  pin: ic('<path d="M12 21s6.500-6 6.500-11a6.500 6.500 0 0 0-13 0c0 5 6.500 11 6.500 11z"/><circle cx="12" cy="10" r="2.400"/>'), me: ic('<circle cx="12" cy="8" r="3.800"/><path d="M4.500 20c.8-4 3.700-6 7.500-6s6.700 2 7.500 6"/>'), film: ic('<rect x="3.500" y="5" width="17" height="14" rx="2"/><path d="M10.500 9.500v5l4.200-2.500z"/>')
};

export function tickets(root, shows) {
  root.innerHTML = `<div class="tk"><header class="t-top"><button class="t-logo" data-go="list">${I.tk}<b>入場</b></button><button data-go="list">所有節目</button><button class="t-my" data-go="mine">我的票<span></span></button></header><div class="t-page"></div></div>`;
  const tk = root.firstChild, pg = tk.querySelector('.t-page'), $ = s => tk.querySelector(s), got = new Map(), quiet = { preventScroll: true, focusVisible: false };
  let now = -1, frame = null;
  const st = i => { if (!got.has(i)) got.set(i, { day: 0, type: 0, seat: '', step: 0, have: false, used: false }); return got.get(i) };
  const days = s => s.days && s.days.length ? s.days : [{ name: s.short || '紀念場', code: s.year || '' }], when = s => [s.year, s.short].filter(Boolean).join('/'), about = s => !!(s.desc || safe(s.link)), work = s => !!(s.role || s.did);
  const kinds = s => s.types && s.types.length ? s.types : [{ name: '入場票', place: s.place, seats: s.seats, front: s.front }];
  const img = f => /^https:/i.test(f) || /[/.]/.test(f) && !/^\w+:/.test(f) ? esc(f) : '', none = s => `<span class="t-no" aria-hidden="true">${esc(s.title)}</span>`;
  // 有填才出現的段落：劇照、演職人員、其他資料
  const extra = s => [
    (s.photos || []).length && ['ph', '劇照', `<div class="t-shots">${s.photos.map(q => typeof q === 'string' ? { img: q } : q).filter(q => img(q.img)).map(q => `<figure><img src="${img(q.img)}" alt="${esc(q.text || s.title + '劇照')}" loading="lazy">${q.text ? `<figcaption>${esc(q.text)}</figcaption>` : ''}</figure>`).join('')}</div>`],
    (s.credits || []).length && ['cr', '演職人員', `<dl class="t-cred">${s.credits.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`],
    (s.links || []).length && ['ln', '相關連結', `<ul>${s.links.filter(q => safe(q.url)).map(q => `<li><a href="${safe(q.url)}" target="_blank" rel="noopener">${esc(q.name)}</a></li>`).join('')}</ul>`]].filter(Boolean);
  const pic = s => s.img || (yid(s.youtube) ? `https://i.ytimg.com/vi/${yid(s.youtube)}/maxresdefault.jpg` : '');
  const seatT = q => `${q.seat[0]} 排 ${q.seat.slice(1)} 號`, dayT = (s, d) => [s.year, d.name].filter(Boolean).join('/');
  const code = (s, q) => (days(s)[q.day].code || '') + '-' + (q.seat || 'FREE');
  const paint = (el, s) => { el.style.setProperty('--k', s.color || '#1f2a44'); el.style.setProperty('--k2', s.color2 || '#ffd34d') };
  const count = () => { const n = [...got.values()].filter(q => q.have).length; $('.t-my span').textContent = n || ''; $('.t-my').setAttribute('aria-label', n ? `我的票，${n} 張` : '我的票') };
  const top = () => { tk.scrollTop = 0; root.scrollTop = 0 };
  tk.firstChild.onclick = e => { const b = e.target.closest('[data-go]'); if (b) b.dataset.go === 'mine' ? mine() : list() };

  // ---------- 所有節目 ----------
  function list() {
    now = -1; frame = null;
    pg.innerHTML = `<div class="t-in"><h3 class="t-h">參與過的展演</h3><p class="t-sub">都已經落幕了。取一張紀念票，撕票入場就能看當時的影片。</p><div class="t-grid">${shows.map((s, i) => `<button class="t-card" data-i="${i}"><span class="t-im">${pic(s) ? `<img src="${esc(pic(s))}" alt="">` : none(s)}</span><span class="t-tx">${when(s) ? `<span class="t-dt">${esc(when(s))}</span>` : ''}<b>${esc(s.title)}</b>${s.sub ? `<span>${esc(s.sub)}</span>` : ''}<span class="t-ft"><span>${s.place ? I.pin + esc(s.place) : ''}</span><em>${st(i).have ? '看我的票' : '取票'}</em></span></span></button>`).join('')}</div></div>`;
    pg.querySelectorAll('.t-card').forEach(b => b.onclick = () => show(+b.dataset.i)); top();
  }

  // ---------- 我的票 ----------
  function mine() {
    now = -1; frame = null; const a = [...got].filter(([, q]) => q.have);
    pg.innerHTML = `<div class="t-in"><h3 class="t-h">我的票</h3>${a.length ? `<div class="t-ses">${a.map(([i, q]) => { const s = shows[i], k = kinds(s)[q.type]; return `<div class="t-row"><div><b>${esc(s.title)}</b><p>${esc(dayT(s, days(s)[q.day]))}　${esc(k.place || s.place)}${q.seat ? '　' + seatT(q) : ''}</p></div><button class="t-btn" data-i="${i}">${q.used ? '再看一次' : '去入場'}</button></div>` }).join('')}</div>` : '<p class="t-sub">還沒有票。先到「所有節目」挑一檔取票。</p><button class="t-btn" data-l>所有節目</button>'}</div>`;
    pg.onclick = null; pg.querySelectorAll('[data-i]').forEach(b => b.onclick = () => show(+b.dataset.i)); const l = $('[data-l]'); if (l) l.onclick = list; top();
  }

  // ---------- 單一節目 ----------
  function show(i) {
    now = i; frame = null; const s = shows[i], inf = (ico, a, b) => !b ? '' : `<div><dt>${ico}<span>${a}</span></dt><dd>${esc(b)}</dd></div>`;
    pg.innerHTML = `<div class="t-hero">${pic(s) ? `<img class="t-bg" src="${esc(pic(s))}" alt="">` : ''}<div class="t-hin"><div class="stg"></div><div class="t-ti">${s.kind ? `<span class="t-tag">${esc(s.kind)}</span>` : ''}<h3>${esc(s.title)}</h3><p>${esc(s.sub)}</p><dl>${inf(I.day, '日期', when(s))}${inf(I.pin, '地點', s.place)}${inf(I.me, '我擔任', s.role)}${inf(I.film, esc(s.film || '影片'), s.length)}</dl></div></div></div>
<nav class="t-tabs" aria-label="節目頁內容"><button data-t="buy" aria-current="true">取票</button>${about(s) ? '<button data-t="about">節目介紹</button>' : ''}${work(s) ? '<button data-t="did">我的工作</button>' : ''}${extra(s).map(q => `<button data-t="${q[0]}">${q[1]}</button>`).join('')}</nav>
<div class="t-in"><section class="t-buy" aria-live="polite"></section>${about(s) ? `<section class="t-about"><h4>節目介紹</h4>${s.desc ? `<p>${esc(s.desc)}</p>` : ''}${safe(s.link) ? `<p><a href="${safe(s.link)}" target="_blank" rel="noopener">${esc(s.linkText || '相關連結')}</a></p>` : ''}</section>` : ''}${work(s) ? `<section class="t-did"><h4>我的工作</h4>${s.role ? `<p><b>${esc(s.role)}</b></p>` : ''}${s.did ? `<p>${esc(s.did)}</p>` : ''}</section>` : ''}${extra(s).map(q => `<section class="t-${q[0]}"><h4>${q[1]}</h4>${q[2]}</section>`).join('')}</div>`;
    paint(pg.querySelector('.t-in'), s);
    const tabs = $('.t-tabs'); tabs.onclick = e => { const b = e.target.closest('button'); if (b) { go(b.dataset.t); tabs.querySelectorAll('button').forEach(q => q === b ? q.setAttribute('aria-current', 'true') : q.removeAttribute('aria-current')) } };
    stage(); buy(); top(); $('.t-logo').focus(quiet);
  }
  const go = c => { const e = $('.t-' + c); tk.scrollTo({ top: tk.scrollTop + e.getBoundingClientRect().top - tk.getBoundingClientRect().top - 122, behavior: RM ? 'auto' : 'smooth' }) };

  function stage(play) {
    const s = shows[now], q = st(now), box = $('.stg'), id = yid(s.youtube);
    if (q.used && id) {
      frame = document.createElement('iframe'); frame.title = `${s.title} ${s.film}`; frame.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; frame.allowFullscreen = true; frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.src = `${YT}/embed/${id}?enablejsapi=1&playsinline=1&rel=0${play ? '&autoplay=1' : ''}&origin=${encodeURIComponent(location.origin)}`; box.replaceChildren(frame);
    } else { box.innerHTML = `${pic(s) ? `<img src="${esc(pic(s))}" alt="${esc(s.title)}現場畫面">` : none(s)}${id ? `<button class="t-lock">${I.tk}取票入場，看${esc(s.film || '影片')}</button>` : ''}`; const b = $('.t-lock'); if (b) b.onclick = () => go('buy') }
  }

  // ---------- 取票：選場次 → 選座位 → 票 ----------
  function buy(print) {
    const s = shows[now], q = st(now), ks = kinds(s), k = ks[q.type], o = $('.t-buy'), seats = !!k.seats, names = ks.some(z => z.seats) ? ['選場次', '選座位', '撕票入場'] : ['選場次', '撕票入場'], cur = q.have ? names.length - 1 : q.step;
    const steps = `<ol class="t-step">${names.map((n, j) => `<li${j === cur ? ' aria-current="step"' : j < cur ? ' class="ok"' : ''}><i>${j + 1}</i>${n}</li>`).join('')}</ol>`; count(); o.onkeydown = null;
    if (q.have) return ticket(o, steps, print);
    if (q.step === 1 && seats) return seat(o, steps);
    o.innerHTML = steps + (ks.length > 1 ? `<h4>選擇活動</h4><div class="t-chips">${ks.map((d, n) => `<button data-t="${n}" aria-pressed="${n === q.type}">${esc(d.name)}</button>`).join('')}</div>` : '')
      + `<h4>選擇場次</h4><div class="t-ses">${days(s).map((d, n) => `<div class="t-row"><div><b>${esc(dayT(s, d))}</b><p>${esc(k.place || s.place)}</p><span class="t-note">${seats ? '對號入座' : '自由入場'}　紀念票免費</span></div><button class="t-btn" data-d="${n}" aria-label="${esc(d.name)}，${seats ? '選座位' : '取票'}">${seats ? '選座位' : '取票'}</button></div>`).join('')}</div>`;
    o.onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.t) { q.type = +d.t; q.seat = ''; buy(); $(`.t-chips [data-t="${d.t}"]`).focus(quiet) } else if (d.d) { q.day = +d.d; if (seats) { q.step = 1; buy(); $('.seats [tabindex="0"]').focus(quiet) } else { q.have = true; buy(true) } go('buy') } };
  }

  function seat(o, steps) {
    const s = shows[now], q = st(now), k = kinds(s)[q.type];
    o.innerHTML = steps + `<div class="t-pick"><div class="hall"><p>${esc(k.front || '舞台')}</p><div class="seats" role="group" aria-label="座位圖">${[...ROWS].map(r => `<div><span aria-hidden="true">${r}</span>${Array.from({ length: COLS }, (_, x) => `<button data-s="${r + (x + 1)}" class="${AISLE.includes(x) ? 'ai' : ''}" aria-label="${r} 排 ${x + 1} 號" aria-pressed="false" tabindex="-1"></button>`).join('')}<span aria-hidden="true">${r}</span></div>`).join('')}</div><div class="t-leg"><span><i></i>可以選</span><span><i class="on"></i>你的座位</span><span>座位圖為示意</span></div></div>
<aside class="t-sum"><h4>${esc(s.title)}</h4><dl><dt>場次</dt><dd>${esc(dayT(s, days(s)[q.day]))}</dd><dt>地點</dt><dd>${esc(k.place || s.place)}</dd><dt>座位</dt><dd class="t-seat"></dd><dt>票價</dt><dd>免費紀念票</dd></dl><button class="t-btn t-get"></button><button class="t-btn o" data-b>換場次</button></aside></div>`;
    const up = () => { o.querySelectorAll('[data-s]').forEach(b => { const on = b.dataset.s === q.seat; b.setAttribute('aria-pressed', on); b.tabIndex = on || !q.seat && b.dataset.s === 'D7' ? 0 : -1 }); $('.t-seat').textContent = q.seat ? seatT(q) : '還沒選'; const g = $('.t-get'); g.disabled = !q.seat; g.textContent = q.seat ? '確認取票' : '請先選座位' }; up();
    o.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.s) { q.seat = b.dataset.s; up() } else if ('b' in b.dataset) { q.step = 0; q.seat = ''; buy(); go('buy') } else { q.have = true; buy(true); go('buy') } };
    o.onkeydown = e => {
      const c = e.target.dataset.s, m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!c || !m) return; e.preventDefault();
      const x = Math.max(1, Math.min(COLS, +c.slice(1) + m[0])), y = Math.max(0, Math.min(ROWS.length - 1, ROWS.indexOf(c[0]) + m[1])), n = $(`[data-s="${ROWS[y] + x}"]`); e.target.tabIndex = -1; n.tabIndex = 0; n.focus();
    };
  }

  function ticket(o, steps, print) {
    const s = shows[now], q = st(now), k = kinds(s)[q.type], c = code(s, q); o.onclick = null;
    o.innerHTML = steps + `<div class="slot"><div class="tix${print && !RM ? ' pr' : ''}${q.used ? ' used' : ''}"><div class="ma">${pic(s) ? `<img src="${esc(pic(s))}" alt="">` : none(s)}<div><b class="ti">${esc(s.title)}</b><span class="su">${esc(s.sub)}</span><dl><div><dt>日期</dt><dd>${esc(dayT(s, days(s)[q.day]))}</dd></div><div><dt>${q.seat ? '座位' : '票種'}</dt><dd>${q.seat ? seatT(q) : esc(k.name)}</dd></div><div class="w"><dt>地點</dt><dd>${esc(k.place || s.place)}</dd></div></dl>${q.used ? '<span class="seal">已入場</span>' : ''}</div></div>${q.used ? '' : `<button class="stub"><span>撕票入場</span><svg viewBox="0 0 60 26" preserveAspectRatio="none" aria-hidden="true">${bars(c)}</svg><i>${esc(c)}</i></button>`}</div></div><p class="t-tip">${q.used ? (yid(s.youtube) ? `${esc(s.film || '影片')}在上面播放。` : '入場完成，謝謝你來。') : '按票根，或往旁邊拉，就能撕票入場。'}</p><button class="t-btn o re">換一張票</button>`;
    $('.re').onclick = () => { got.delete(now); frame = null; stage(); buy(); $('.t-row button').focus(quiet) };
    const b = $('.stub'); if (!b) return; let x0 = 0, y0 = 0, dx = 0, on = false;
    const tear = () => { if (b.disabled) return; b.disabled = true; b.style.transform = ''; b.classList.add('off'); setTimeout(() => { if ($('.stub') !== b) return; q.used = true; buy(); stage(true); tk.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); $('.re').focus(quiet) }, RM ? 0 : 420) };
    b.onpointerdown = e => { if (e.button) return; on = true; x0 = e.clientX; y0 = e.clientY; dx = 0; b.setPointerCapture(e.pointerId) };
    b.onpointermove = e => { if (!on) return; dx = Math.max(0, e.clientX - x0) + Math.max(0, e.clientY - y0) * .5; b.style.transform = `translate(${dx * .6}px,${dx * .12}px) rotate(${Math.min(12, dx * .12)}deg)` };
    b.onpointerup = b.onpointercancel = () => { on = false; b.style.transform = '' }; b.onclick = tear; if (print) b.focus(quiet);
  }
  function bars(c) { let x = 0, out = '', n = 7; for (const ch of c + c) { n = (n * 31 + ch.charCodeAt(0)) % 997; const w = 1 + n % 3; if (x + w > 60) break; out += `<rect x="${x}" width="${w}" height="26"/>`; x += w + 1 + (n >> 3) % 2 } return out }

  list(); count();
  return { pause() { if (frame && frame.contentWindow) frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), YT) }, destroy() { frame = null } };
}
