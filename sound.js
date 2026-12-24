// 聲音：海浪、蟲鳴、椅子、下棋、穿越機和背景樂，全部即時合成，沒有用任何音檔
// 瀏覽器規定要等訪客點一下或按一個鍵才能出聲
export function sound({ $ }) {
  const KEY = 'lag-master-sound-1', set = { music: true, fx: true, vol: .7 }; try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { set.music = s.music !== false; set.fx = s.fx !== false; if (s.vol >= 0 && s.vol <= 1) set.vol = +s.vol } } catch (e) { }
  let ac = null, out, mus, fx, wet, noise, brown, sea, mot, roll, nextBar = 0, bar = 0, mel = 4, timer = 0, slowT = 0, mute = false; const now = () => ac.currentTime, R = Math.random, hz = m => 440 * 2 ** ((m - 69) / 12);
  const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g }, filt = (type, f, q, to) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b }, loop = (buf, to, rate = 1) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate; s.connect(to); s.start(0, R() * 2); return s }, ease = (p, v, t = .08) => p.setTargetAtTime(v, now(), t);
  const level = () => { if (!ac) return; ease(out.gain, mute ? 0 : set.vol ** 1.6, .05); ease(fx.gain, set.fx ? 1 : 0, .05) };

  function boot() {
    if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); return } const AC = window.AudioContext || window.webkitAudioContext; if (!AC || !(set.music || set.fx)) return;
    ac = new AC(); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 5; lim.connect(ac.destination); out = gain(0, lim); mus = gain(0, out); fx = gain(set.fx ? 1 : 0, out);
    const buf = (sec, f) => { const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), d = b.getChannelData(0); f(d); return b }; noise = buf(3, d => { for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1 }); brown = buf(5, d => { let l = 0; for (let i = 0; i < d.length; i++) { l = (l + .02 * (R() * 2 - 1)) / 1.02; d[i] = l * 3.4 } const n = 4000; for (let i = 0; i < n; i++) d[i] = d[i] * i / n + d[d.length - n + i] * (1 - i / n) });
    // 殘響
    const len = ac.sampleRate * 2.4, ir = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < len; i++) { l += (R() * 2 - 1 - l) * .35; d[i] = l * (1 - i / len) ** 2.6 } } const cv = ac.createConvolver(); cv.buffer = ir; cv.connect(gain(.5, out)); wet = cv;
    // 海：低沉的海面＋兩層一來一回的浪
    const sg = gain(0, fx); sea = { g: sg, w: [0, 1].map(i => { const p = ac.createStereoPanner ? ac.createStereoPanner() : gain(1, sg); if (p.pan) { p.pan.value = i ? .45 : -.45; p.connect(sg) } const a = gain(0, p), b = gain(0, p), f = filt('bandpass', 420, .5, a); loop(brown, f, 1 + i * .13); loop(noise, filt('highpass', 1900, .3, b), .8 + i * .1); return { a, b, f, T: 7.6 + i * 3.1, p: i * 2.4 } }) }; loop(brown, filt('bandpass', 230, .3, gain(.6, sg)));
    // 穿越機的四顆馬達
    const mg = gain(0, fx), mf = filt('lowpass', 1500, .8, mg), os = [1, 1.013, .985, 2.02].map((k, i) => { const o = ac.createOscillator(); o.type = i > 2 ? 'triangle' : 'sawtooth'; o.frequency.value = 160 * k; o.connect(gain(i > 2 ? .5 : .33, mf)); o.start(); return [o, k] }), wind = gain(0, fx); loop(noise, filt('bandpass', 900, .5, wind)); mot = { g: mg, f: mf, os, wind };
    // 椅輪滾在木地板上
    const rg = gain(0, fx); loop(brown, filt('bandpass', 170, .9, rg), 1.4); loop(noise, filt('bandpass', 620, 1.4, gain(.16, rg)), .5); roll = { g: rg, d: 0 };
    level(); ac.resume(); nextBar = now() + .5; clearInterval(timer); timer = setInterval(plan, 150)
  }

  // ---------- 單次音效 ----------
  const tone = (f, at, dur, g, type = 'sine', to = fx, f2) => { const o = ac.createOscillator(), e = gain(0, to); o.type = type; o.frequency.setValueAtTime(f, at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + dur); e.gain.setValueAtTime(0, at); e.gain.linearRampToValueAtTime(g, at + Math.min(.008, dur / 4)); e.gain.exponentialRampToValueAtTime(.0001, at + dur); o.connect(e); o.start(at); o.stop(at + dur + .02); return e };
  const puff = (type, f, q, at, dur, g, f2, a = .004) => { const s = ac.createBufferSource(), e = gain(0, fx), b = filt(type, f, q, e); s.buffer = noise; b.frequency.setValueAtTime(f, at); if (f2) b.frequency.exponentialRampToValueAtTime(f2, at + dur); e.gain.setValueAtTime(0, at); e.gain.linearRampToValueAtTime(g, at + a); e.gain.exponentialRampToValueAtTime(.0001, at + dur); s.connect(b); s.start(at, R() * 2); s.stop(at + dur + .02) };
  const knock = (t, g = 1, f = 250) => { tone(f * (.94 + R() * .12), t, .09, .3 * g, 'sine', fx, f * .62); tone(f * 2.76, t, .04, .1 * g, 'triangle'); puff('bandpass', 1900, .8, t, .035, .3 * g) };
  const bell = (m, t, g = .1, d = .7) => { tone(hz(m), t, d, g); tone(hz(m) * 2.01, t, d * .5, g * .35) };
  const FX = {
    click: t => puff('bandpass', 2600, 1.2, t, .025, .09), lamp: t => { puff('bandpass', 3200, 2, t, .02, .4); puff('bandpass', 1700, 2, t + .045, .03, .3) },
    move: t => knock(t), take: t => { knock(t, .8, 330); knock(t + .07, 1) }, check: t => { knock(t); bell(76, t + .08, .05, .4) },
    gate: t => { bell(79, t, .1, .35); bell(86, t + .07, .1, .5) }, found: t => [72, 76, 79, 83].forEach((m, i) => bell(m, t + i * .09, .07, .9)), done: t => [67, 72, 76, 79, 84].forEach((m, i) => bell(m, t + i * .11, .12, 1.2)),
    beep: t => tone(620, t, .16, .12, 'triangle'), go: t => tone(1240, t, .5, .13, 'triangle'), bump: (t, g) => { knock(t, Math.min(1.4, g), 130); puff('lowpass', 700, .5, t, .12, .3 * g) },
    splash: t => { puff('lowpass', 2600, .4, t, 1, .7, 260, .02); puff('highpass', 2400, .4, t + .05, .7, .2, 5000, .05); for (let i = 0; i < 6; i++) tone(260 + R() * 500, t + .3 + i * .09, .09, .04, 'sine', fx, 700 + R() * 500) },
    worn: t => { puff('lowpass', 420, .7, t + .1, .3, .5); puff('highpass', 2600, .4, t + .6, .55, .16, 1400, .02) }, tear: t => { for (let i = 0; i < 9; i++) puff('bandpass', 2400 + R() * 2600, .9, t + i * .034, .05, .32) }, cloth: t => puff('bandpass', 1000, .6, t, .5, .1, 2300, .16),
    desk: t => { tone(hz(72), t, .5, .05); tone(hz(79), t + .09, .7, .05) }, creak: t => tone(210 + R() * 40, t, .16, .012, 'sawtooth', fx, 150), thud: t => { knock(t, .5, 95); puff('lowpass', 300, .5, t, .14, .28) }
  };
  const hit = (n, g) => { if (ac && set.fx && !mute && ac.state === 'running') FX[n](now() + .005, g) };

  // ---------- 背景樂：慢板電鋼琴，和弦固定、旋律每次都不太一樣 ----------
  const CH = [[41, [57, 60, 64, 67]], [40, [55, 59, 62, 67]], [38, [57, 60, 64, 65]], [36, [55, 59, 62, 64]], [41, [57, 60, 64, 69]], [43, [57, 59, 62, 65]], [45, [55, 59, 60, 64]], [43, [53, 57, 59, 64]]], ALT = [[38, [53, 57, 60, 64]], [43, [53, 57, 59, 64]], [36, [52, 55, 59, 62]], [45, [55, 60, 62, 64]], [41, [52, 57, 60, 64]], [40, [55, 59, 62, 64]], [38, [53, 57, 60, 65]], [43, [55, 57, 60, 62]]], PENT = [67, 69, 72, 74, 76, 79, 81, 84], BPM = 64;
  let night = 0, warm = null; const ep = (m, t, d, g) => { const f = hz(m), o = ac.createOscillator(), md = ac.createOscillator(), mg = ac.createGain(), e = ac.createGain(); if (!warm) { warm = filt('lowpass', 2100, .3, mus); warm.connect(gain(.3, wet)) } o.frequency.value = f; md.frequency.value = f * 2; mg.gain.setValueAtTime(f * .85 * Math.min(1, g * 9), t); mg.gain.exponentialRampToValueAtTime(f * .06, t + .7); md.connect(mg); mg.connect(o.frequency); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + .012); e.gain.exponentialRampToValueAtTime(g * .32, t + d * .55); e.gain.exponentialRampToValueAtTime(.0001, t + d + .5); o.connect(e); e.connect(warm); o.start(t); md.start(t); o.stop(t + d + .55); md.stop(t + d + .55) };
  const bass = (m, t, d, g) => { const e = tone(hz(m), t, d, g, 'sine', mus); tone(hz(m + 12), t, d * .6, g * .16, 'triangle', mus); return e }, brush = (t, g) => { const s = ac.createBufferSource(), e = gain(0, mus), b = filt('highpass', 5200, .4, e); s.buffer = noise; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + .02); e.gain.exponentialRampToValueAtTime(.0001, t + .13); s.connect(b); s.start(t, R() * 2); s.stop(t + .15) };
  function plan() {
    if (ac.state !== 'running') return; if (nextBar < now() - 1) nextBar = now() + .1; if (nextBar > now() + .7) return; const b = 60 / BPM, t = nextBar, sec = bar >> 3, i = bar % 8, [lo, ch] = (sec % 3 === 2 ? ALT : CH)[i], h = () => (R() - .5) * .018; nextBar += b * 4; bar++; if (!set.music) return;
    ch.forEach((m, k) => ep(m, t + .02 + k * .028 + Math.abs(h()), b * 3.4, .05)); if (R() < .6) ch.slice(1).forEach((m, k) => ep(m, t + b * 2.5 + k * .012 + h() + .01, b * 1.1, .026)); bass(lo, t, b * 2.6, .2); if (i % 2) bass(lo + 7, t + b * 3, b * .9, .11);
    if (sec > 0 && night < .5) for (let k = 0; k < 4; k++) { brush(t + b * (k + .5) + .02, .018); if (k % 2) brush(t + b * k, .03) }
    if (bar > 2 && i !== 3 && i !== 7 || R() < .25) { let at = R() < .4 ? .5 : 0; while (at < 3.6) { if (R() < .72) { mel += Math.round((R() - .5) * 4.4); mel = mel < 0 ? 1 : mel > 7 ? 6 : mel; let m = PENT[mel]; if (at % 2 === 0) { const c = ch.map(q => q + 12).sort((x, y) => Math.abs(x - m) - Math.abs(y - m))[0]; if (Math.abs(c - m) < 3) m = c } ep(m, t + b * at + h() + .02, b * 1.5, .034 + R() * .018) } at += R() < .3 ? .5 : R() < .7 ? 1 : 1.5 } }
  }

  // ---------- 介面 ----------
  const B = $('#sndB'), P = $('#sndP'), M = $('#sndM'), F = $('#sndF'), V = $('#sndV'), ui = () => { M.checked = set.music; F.checked = set.fx; V.value = set.vol; const on = !mute && set.vol > 0 && (set.music || set.fx); B.setAttribute('aria-pressed', on); B.setAttribute('aria-label', on ? '聲音' : '聲音，目前關閉') }, save = () => { mute = false; try { localStorage.setItem(KEY, JSON.stringify(set)) } catch (e) { } ui(); boot(); level() }; ui();
  M.onchange = () => { set.music = M.checked; save() }; F.onchange = () => { set.fx = F.checked; save() }; V.oninput = () => { set.vol = +V.value; save() };
  const wake = () => boot(); for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, wake, { capture: true, passive: true });
  addEventListener('keydown', e => { if (e.code === 'KeyM' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) { mute = !mute; ui(); level() } });
  addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b) hit(/^撕票/.test(b.textContent.trim()) ? 'tear' : 'click') }, true);
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume() });

  // ---------- 每一格：看場景現在的狀態決定聲音 ----------
  const was = {}; const diff = (k, v) => { const o = was[k]; was[k] = v; return o !== undefined && o !== v ? [o, v] : null };
  let cx = null, cz = 0, sp = 0, chirp = 0;
  return {
    set, get on() { return !mute && set.vol > 0 && (set.music || set.fx) }, toggle() { if (!mute && !this.on) { set.music = set.fx = true; set.vol = set.vol || .7; save() } else { mute = !mute; ui(); level() } }, get state() { return ac ? ac.state : 'off' }, get meter() { return ac && { sea: sea.g.gain.value, mot: mot.g.gain.value, roll: roll.g.gain.value, mus: mus.gain.value, out: out.gain.value, bar } }, hit,
    tick(dt, s) {
      const { mode, os, sm, fly, chair, chess, sky, lamp, drone, shake, flap } = s; if (cx === null) { cx = chair.x; cz = chair.z } const v = dt > 0 ? Math.hypot(chair.x - cx, chair.z - cz) / dt : 0; cx = chair.x; cz = chair.z; sp += (v - sp) * Math.min(1, dt * 14);
      const L = diff('lamp', lamp), n = diff('chess', chess.length), c = diff('fly', fly.next), ph = diff('ph', fly.phase), fo = diff('found', fly.found.size), w = diff('wet', sm.wet), ct = diff('count', mode === 'sim' && fly.phase === 'count' ? $('#count').textContent : ''), g = diff('gog', sm.want), o = diff('os', os), fl = diff('flap', flap), mv = diff('mv', !!chair.move), sh = shake - (was.sh || 0); was.sh = shake;
      if (!ac || ac.state !== 'running') return; night = sky.night || 0;
      if (L) hit('lamp'); if (n && n[1] === n[0] + 1) { const t = chess[chess.length - 1].text; hit(/[+#]/.test(t) ? 'check' : /x/.test(t) ? 'take' : 'move') } if (c && c[1] === c[0] + 1) hit('gate'); if (ph && ph[1] === 'done') hit('done'); if (ph && ph[1] === 'run') hit('go'); if (ct && /^\d$/.test(ct[1])) hit('beep'); if (fo && fo[1] > fo[0] && mode === 'sim') hit('found'); if (w && w[1]) hit('splash'); if (g && mode === 'sim') hit('worn'); if (o && o[1]) hit('desk'); if (fl) hit('cloth'); if (mv) hit(mv[1] ? 'creak' : 'thud'); if (sh > .25) hit('bump', sh);
      roll.d += v * dt; if (roll.d > 1.7) { roll.d = 0; if (sp > 2) hit('click') }
      if ((slowT -= dt) > 0) return; slowT = .05; const t = now(), sim = mode === 'sim', out2 = sim && sm.at === 'out', vid = !!document.querySelector('#film.on iframe,#os.on iframe[src*="youtube"]');
      ease(mus.gain, set.music && !vid ? (sim && fly.mode === 'race' ? .55 : os ? .7 : 1) : 0, .5); const lift = out2 ? Math.max(.35, 1.5 - Math.max(0, sm.p.y + 60) / 130) : 1; ease(sea.g.gain, vid ? 0 : (.2 + .07 * (sky.tide || 0)) * lift, .4);
      for (const q of sea.w) { const u = ((t / q.T + q.p) % 1 + 1) % 1, k = u < .42 ? (u / .42) ** 2 : Math.exp(-(u - .42) * 4.6); ease(q.a.gain, .4 + 2 * k, .15); ease(q.b.gain, .01 + .26 * k * k, .12); q.f.frequency.setTargetAtTime(420 + 520 * k, t, .15) }
      const V3 = sm.v.length() * (sm.k || 1), th = Math.max(0, (sm.th || .385) - .385), near = sim ? 1 : mode === 'pass' ? 1 : Math.min(1, (drone.h || 0) / 1.6) * .45, f = sim ? 178 + V3 * 1.5 + th * 260 : 190; ease(mot.g.gain, vid || sim && sm.wet ? 0 : near * (sim && fly.hold ? .04 : .075 + th * .07), .09); for (const [os2, k] of mot.os) os2.frequency.setTargetAtTime(f * k, t, .07); mot.f.frequency.setTargetAtTime(900 + V3 * 16 + th * 1800, t, .08); ease(mot.wind.gain, out2 && !sm.wet ? Math.min(.1, V3 * .0012) : 0, .15);
      ease(roll.g.gain, Math.min(.5, sp * .022), .04);
      if (night > .45 && !vid && t > chirp) { chirp = t + .75 + R() * .9; const q = 4100 + R() * 260, a = .007 * night * (out2 ? 1.5 : 1); for (let i = 0; i < 4; i++) tone(q, t + .03 + i * .052, .04, a, 'triangle') }
    }
  };
}
