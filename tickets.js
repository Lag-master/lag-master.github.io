// 筆電裡的展演作品：像售票網站，選日期和座位、取票、撕票入場後播放影片
// 內容在 content.js 的 shows，這裡不用改
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const YT = 'https://www.youtube-nocookie.com';
const yid = u => (/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/|^)([\w-]{11})(?:[?&#/]|$)/.exec(u || '') || [])[1];
const safe = u => /^https:/i.test(u || '') ? esc(u) : '';
const ROWS = 'ABCDEF', COLS = 10;

export function tickets(root, shows) {
  root.innerHTML = '<div class="tk"></div>';
  const tk = root.firstChild, $ = s => tk.querySelector(s), got = new Map();
  let now = -1, frame = null;
  const st = i => { if (!got.has(i)) got.set(i, { day: 0, type: 0, seat: '', have: false, used: false }); return got.get(i) };
  const kinds = s => s.types && s.types.length ? s.types : [{ name: '入場票', place: s.place, seats: s.seats }];
  const pic = s => s.img || (yid(s.youtube) ? `https://i.ytimg.com/vi/${yid(s.youtube)}/maxresdefault.jpg` : '');
  const code = (s, q) => (s.days[q.day].code || '') + '-' + (q.seat || 'FREE');
  const paint = (el, s) => { el.style.setProperty('--k', s.color || '#241c33'); el.style.setProperty('--k2', s.color2 || '#ffd34d') };

  function list() {
    now = -1; frame = null;
    tk.innerHTML = `<div class="tkl">${shows.map((s, i) => `<button class="tkr" data-i="${i}"><span class="dt"><i>${esc(s.year)}</i><b>${esc(s.short)}</b></span><span class="im">${pic(s) ? `<img src="${esc(pic(s))}" alt="">` : ''}</span><span class="tx"><b>${esc(s.title)}</b><span>${esc(s.sub)}</span><span class="pl">${esc(s.place)}</span><em>${st(i).have ? '看我的票' : '取票入場'}</em></span></button>`).join('')}<p class="nt">這些展演都已經落幕。取一張紀念票，撕票入場就能看當時的影片。</p></div>`;
    tk.querySelectorAll('.tkr').forEach(b => { paint(b, shows[+b.dataset.i]); b.onclick = () => show(+b.dataset.i) }); tk.scrollTop = 0; root.scrollTop = 0;
  }

  function show(i) {
    now = i; frame = null; const s = shows[i];
    tk.innerHTML = `<div class="tke"><div class="tkm"><button class="bk">所有展演</button><div class="stg"></div><p class="cap"></p><h3>${esc(s.title)}</h3><p class="sb">${esc(s.sub)}</p><p>${esc(s.desc)}</p><h4>我擔任${esc(s.role)}</h4><p>${esc(s.did)}</p>${safe(s.link) ? `<p><a href="${safe(s.link)}" target="_blank" rel="noopener">${esc(s.linkText || '相關連結')}</a></p>` : ''}</div><div class="tko" aria-live="polite"></div></div>`;
    paint(tk.firstChild, s); $('.bk').onclick = () => { list(); $(`[data-i="${i}"]`).focus({ preventScroll: true }) };
    stage(); order(); tk.scrollTop = 0; $('.bk').focus({ preventScroll: true, focusVisible: false });
  }

  function stage(play) {
    const s = shows[now], q = st(now), box = $('.stg'), id = yid(s.youtube); $('.cap').textContent = q.used ? `${s.film}，${s.length}` : `撕票入場後播放${s.film}（${s.length}）`;
    if (q.used && id) {
      frame = document.createElement('iframe'); frame.title = `${s.title} ${s.film}`; frame.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; frame.allowFullscreen = true; frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.src = `${YT}/embed/${id}?enablejsapi=1&playsinline=1&rel=0${play ? '&autoplay=1' : ''}&origin=${encodeURIComponent(location.origin)}`; box.replaceChildren(frame);
    } else box.innerHTML = pic(s) ? `<img src="${esc(pic(s))}" alt="${esc(s.title)}現場畫面">` : '';
  }

  function order(print) {
    const s = shows[now], q = st(now), ks = kinds(s), k = ks[q.type], o = $('.tko'); if (q.have) return ticket(print);
    const opt = (name, list, cur, f) => `<fieldset><legend>${name}</legend><div class="op">${list.map((d, n) => `<button data-${f}="${n}" aria-pressed="${n === cur}"><b>${esc(d.name)}</b>${d.place && f === 't' ? `<span>${esc(d.place)}</span>` : ''}</button>`).join('')}</div></fieldset>`;
    o.innerHTML = opt('日期', s.days, q.day, 'd') + (ks.length > 1 ? opt('票種', ks, q.type, 't') : '')
      + (k.seats ? `<fieldset><legend>座位（示意）</legend><div class="hall"><p>${esc(k.front || '舞台')}</p><div class="seats">${[...ROWS].map((r, y) => Array.from({ length: COLS }, (_, x) => { const id = r + (x + 1), on = q.seat === id; return `<button data-s="${id}" aria-label="${r} 排 ${x + 1} 號" aria-pressed="${on}" tabindex="${on || (!q.seat && !x && !y) ? 0 : -1}"></button>` }).join('')).join('')}</div></div></fieldset>` : '')
      + `<button class="get"${k.seats && !q.seat ? ' disabled' : ''}>${k.seats ? q.seat ? `取票，${q.seat[0]} 排 ${q.seat.slice(1)} 號` : '先選一個座位' : '取票'}</button><p class="free">紀念票，不用付費。</p>`;
    o.onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (b.className === 'get') { q.have = true; order(true); return }
      if (d.d) q.day = +d.d; else if (d.t) { q.type = +d.t; q.seat = '' } else if (d.s) q.seat = d.s; else return;
      const key = d.d ? `[data-d="${d.d}"]` : d.t ? `[data-t="${d.t}"]` : `[data-s="${d.s}"]`; order(); $('.tko ' + key).focus({ preventScroll: true, focusVisible: false });
    };
    o.onkeydown = e => {
      const c = e.target.dataset.s, m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!c || !m) return; e.preventDefault();
      const x = Math.max(1, Math.min(COLS, +c.slice(1) + m[0])), y = Math.max(0, Math.min(ROWS.length - 1, ROWS.indexOf(c[0]) + m[1])), n = $(`[data-s="${ROWS[y] + x}"]`); e.target.tabIndex = -1; n.tabIndex = 0; n.focus();
    };
  }

  function ticket(print) {
    const s = shows[now], q = st(now), k = kinds(s)[q.type], o = $('.tko'), c = code(s, q); o.onclick = o.onkeydown = null;
    o.innerHTML = `<div class="slot"><div class="tix${print && !RM ? ' pr' : ''}${q.used ? ' used' : ''}"><div class="ma"><b class="ti">${esc(s.title)}</b><span class="su">${esc(s.sub)}</span><dl><dt>日期</dt><dd>${esc(s.year)} ${esc(s.days[q.day].name)}</dd><dt>地點</dt><dd>${esc(k.place || s.place)}</dd><dt>${q.seat ? '座位' : '票種'}</dt><dd>${q.seat ? `${q.seat[0]} 排 ${q.seat.slice(1)} 號` : esc(k.name)}</dd></dl>${q.used ? '<span class="seal">已入場</span>' : ''}</div>${q.used ? '' : `<button class="stub"><span>撕票入場</span><svg viewBox="0 0 60 26" preserveAspectRatio="none" aria-hidden="true">${bars(c)}</svg><i>${esc(c)}</i></button>`}</div></div><button class="re">換一張票</button>`;
    $('.re').onclick = () => { got.delete(now); frame = null; stage(); order(); $('.tko button').focus({ preventScroll: true, focusVisible: false }) };
    const b = $('.stub'); if (!b) return; let x0 = 0, y0 = 0, dx = 0, on = false;
    const tear = () => { if (b.disabled) return; b.disabled = true; b.style.transform = ''; b.classList.add('off'); setTimeout(() => { if (!$('.stub') || $('.stub') !== b) return; q.used = true; ticket(); stage(true); tk.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); $('.re').focus({ preventScroll: true, focusVisible: false }) }, RM ? 0 : 420) };
    b.onpointerdown = e => { if (e.button) return; on = true; x0 = e.clientX; y0 = e.clientY; dx = 0; b.setPointerCapture(e.pointerId) };
    b.onpointermove = e => { if (!on) return; dx = Math.max(0, e.clientX - x0) + Math.max(0, e.clientY - y0) * .5; b.style.transform = `translate(${dx * .6}px,${dx * .12}px) rotate(${Math.min(12, dx * .12)}deg)` };
    b.onpointerup = b.onpointercancel = () => { on = false; b.style.transform = '' }; b.onclick = tear;
    if (print) b.focus({ preventScroll: true, focusVisible: false });
    if (print && o.offsetTop > tk.clientHeight * .5) o.scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' });
  }
  function bars(c) { let x = 0, out = '', n = 7; for (const ch of c + c) { n = (n * 31 + ch.charCodeAt(0)) % 997; const w = 1 + n % 3; if (x + w > 60) break; out += `<rect x="${x}" width="${w}" height="26"/>`; x += w + 1 + (n >> 3) % 2 } return out }

  list();
  return { pause() { if (frame && frame.contentWindow) frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), YT) }, destroy() { frame = null } };
}
