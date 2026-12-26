// 一天的光線：天空、太陽、月亮、星星、燈火，加上每天兩次的漲退潮
// 每一列是一個時刻，中間自動漸變。lit／shade 是受光面和陰影的色調，lamp 是店裡吊燈的亮度
const KF = [
  { h: 0, sky: '050a1c 081028 0c1838 11224c 17305f 204072 2d5486', cl: '2f4c80 0e1a3a', lit: [.45, .54, .83], shade: [.3, .37, .62], sea: [.72, .84, 1], sun: 2.4, amb: .62, star: 1, lamp: 1, dir: [-.22, .5, -.82] },
  { h: 4.7, sky: '0c1740 182456 2c3870 4c4f8c 7d669c b77d94 e79c80', cl: '7d7397 464a76', lit: [.5, .52, .74], shade: [.31, .33, .54], sea: [.86, .84, .98], sun: 2, amb: .66, star: .5, lamp: 1, dir: [-.4, .42, -.8] },
  { h: 6, sky: '2f66c0 5b84cc 93a5d0 cdb0c8 f7a99f ffb070 ffd66e', cl: 'ffd9b0 a87ca8', lit: [1.08, .87, .75], shade: [.72, .64, .82], sea: [1.12, .88, .84], sun: 4, amb: .72, star: 0, lamp: .55, dir: [-.42, .36, -.8] },
  { h: 7.6, sky: '1f86e0 3f9fe8 72bdec a8d8ec dfe6cf fbdca0 ffdf8e', cl: 'fff6dc c3b4d6', lit: [1.06, .98, .87], shade: [.92, .86, .96], sea: [1.04, .98, .94], sun: 3.2, amb: .76, star: 0, lamp: 0, dir: [-.4, .6, -.2] },
  { h: 9.8, sky: '0a6fe0 1683ee 2b98f5 4db2f8 7accfb a8e0fb d6f1f6', cl: 'fffaec 9fc0ea', lit: [1, 1, 1], shade: [1, 1, 1], sea: [1, 1, 1], sun: 2.3, amb: .76, star: 0, lamp: 0, dir: [.1, .74, .62] },
  { h: 12.4, sky: '0f7be6 2490f0 3fa4f5 62b9f8 8bd0fa b2e3fb d9f3f7', cl: 'fffdf2 a6c8ee', lit: [.98, 1, 1], shade: [1.12, 1.13, 1.1], sea: [.98, 1.02, 1.02], sun: 1.75, amb: 1.05, star: 0, lamp: 0, dir: [.4, .66, .64] },
  { h: 15.2, sky: '0a6fe0 1683ee 2b98f5 4db2f8 7accfb a8e0fb d6f1f6', cl: 'fffaec 9fc0ea', lit: [1, 1, 1], shade: [1, 1, 1], sea: [1, 1, 1], sun: 2.3, amb: .76, star: 0, lamp: 0, dir: [.44, .66, .5] },
  { h: 16.9, sky: '1668c8 2f83d6 58a0dc 93bcd6 dccfb0 fcc97e ffb04e', cl: 'fff0c4 b98aa8', lit: [1.08, .95, .79], shade: [.88, .79, .9], sea: [1.06, .95, .88], sun: 3.2, amb: .74, star: 0, lamp: .2, dir: [.5, .56, -.3] },
  { h: 18, sky: '2a3f98 5a4ca8 9a55a8 d95f90 f9775f ff9440 ffc04a', cl: 'ffb37a 8a4f8e', lit: [1.12, .79, .65], shade: [.64, .54, .75], sea: [1.16, .8, .78], sun: 4, amb: .7, star: 0, lamp: .6, dir: [.42, .34, -.82] },
  { h: 18.9, sky: '141f5a 28307c 4c3f92 82509a bd5c88 ea7664 fba152', cl: 'd9718a 3f3474', lit: [.74, .59, .73], shade: [.43, .38, .6], sea: [1, .76, .88], sun: 2.6, amb: .66, star: .25, lamp: 1, dir: [.3, .36, -.86] },
  { h: 20.2, sky: '050a1c 091230 0f1c42 162a58 1f3a6c 2c4c80 3f6494', cl: '355088 101d40', lit: [.46, .55, .84], shade: [.31, .38, .63], sea: [.74, .85, 1], sun: 2.2, amb: .62, star: 1, lamp: 1, dir: [-.1, .46, -.86] }
];
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) };
const track = (L, h) => { for (let i = 1; i < L.length; i++) if (h <= L[i][0]) return lerp(L[i - 1][1], L[i][1], clamp((h - L[i - 1][0]) / (L[i][0] - L[i - 1][0]), 0, 1)); return L[L.length - 1][1] };
const hex = s => [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
for (const k of KF) { k.C = k.sky.split(' ').map(hex); [k.ct, k.cb] = k.cl.split(' ').map(hex) }
// 太陽和月亮的高度（度）與方位（0 是正對窗外，負的在左邊）
const SUN_EL = [[0, -20], [5.4, -4], [6, 1.9], [6.7, 5.4], [7.6, 11], [9, 34], [12, 72], [15, 36], [16.6, 11.5], [17.3, 6.6], [18, 2], [18.6, -4], [24, -20]], SUN_AZ = [[0, -15], [6, -18], [7.6, -25], [12, 0], [16.6, 25], [18, 17], [24, 15]];
const NAME = [[4.4, '深夜'], [5.5, '天快亮'], [7.2, '日出'], [10.8, '早上'], [13.8, '中午'], [16.2, '下午'], [17.4, '傍晚'], [18.6, '日落'], [19.8, '天剛黑'], [24, '晚上']];

export function day({ T, S, mesh, tex, RM, sun, amb, U, sea, bulbs, eye, brush }) {
  let sd = 77; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, V = (a = 0, b = 0, c = 0) => new T.Vector3(a, b, c), aim = (az, el) => { az *= Math.PI / 180; el *= Math.PI / 180; return V(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)) };
  const W = new T.Group(); W.userData = { id: 0 }; S.add(W);

  // 天空：雲的形狀在貼圖裡，邊緣用筆觸打散，顏色跟著時間變
  // 雲：一團一團的筆觸疊出來，R 是受光多少、G 是有沒有雲；左右每 180 度重複一次
  const CW = innerWidth < 900 ? 2048 : 4096, CH = CW / 4, clouds = tex(CW, CH, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const K = w / 4096, Y = e => h - e / 45 * h, dab = (x, y, a, b, rot, v, o) => { g.fillStyle = `rgba(${Math.round(clamp(v, 0, 1) * 255)},255,0,${o})`; for (const X of [x - w, x, x + w]) { if (X < -a * 1.3 || X > w + a * 1.3) continue; g.beginPath(); g.ellipse(X, y, a, b, rot, 0, 7); g.fill() } };
    for (let i = 0; i < 26; i++) { let x = rnd() * w, y = Y(17 + rnd() * 26); const a = -.42 + (rnd() - .5) * .3, L = (160 + rnd() * 520) * K, n = 46; for (let k = 0; k < n; k++) { const q = k / n - .5, s = (1 - 4 * q * q), o = (rnd() - .5) * 26 * K; dab(x + Math.cos(a) * L * q - Math.sin(a) * o, y + Math.sin(a) * L * q + Math.cos(a) * o, (16 + rnd() * 46) * K, (1.5 + rnd() * 6 * s) * K, a + (rnd() - .5) * .16, .8 + rnd() * .2, .10 + .3 * s * rnd()) } }
    const cum = (cx, e, W, H) => { const by = Y(e), P = []; for (let i = 0; i < 26; i++) { const q = rnd() * 2 - 1, u = rnd() ** .7; P.push([cx + q * W, by - H * (1 - q * q) ** .8 * u * (.6 + .4 * Math.sin(q * 5 + cx)), (.16 + .16 * rnd()) * H * (1.25 - .5 * u)]) } P.sort((a, b) => a[1] - b[1]);
      for (const [x, y, r] of P) { const up = clamp((by - y) / H, 0, 1); for (let k = 0; k < 13; k++) { const a = k * 2.4, d = r * .75 * Math.sqrt(k / 13); dab(x + Math.cos(a) * d * 1.2, y + Math.sin(a) * d, r * (.42 + rnd() * .2), r * (.34 + rnd() * .2), rnd() * 3, .1 + .4 * up + rnd() * .12, .85) } for (let k = 0; k < 26; k++) { const a = -Math.PI * (.12 + .76 * rnd()), d = r * (.55 + .5 * rnd()), s = r * (.12 + .2 * rnd()); dab(x + Math.cos(a) * d * 1.25, y + Math.sin(a) * d, s * 1.2, s, rnd() * 3, .62 + .3 * up + rnd() * .22, .8) } }
      for (let k = 0; k < 40; k++) { const q = rnd() * 2 - 1; dab(cx + q * W * 1.1, by + (rnd() - .3) * H * .12, (.10 + .2 * rnd()) * W, (2 + rnd() * 7) * K, (rnd() - .5) * .08, .12 + rnd() * .3, .3 + rnd() * .35) } };
    for (let i = 0; i < 9; i++) cum((i + rnd() * .5) / 9 * w, 1.2 + rnd() * 1.6, (110 + rnd() * 120) * K, (46 + rnd() * 60) * K);
    for (const [p, e, W, H] of [[.04, 2.6, 330, 230], [.30, 3.4, 250, 150], [.585, 2.4, 230, 120], [.76, 3, 400, 260]]) cum(p * w, e, W * K, H * K)
  }); clouds.wrapS = T.RepeatWrapping;
  const Q = { C: { value: KF[0].C.map(c => V(...c)) }, ct: { value: V() }, cb: { value: V() }, sd: { value: V(0, 1, 0) }, md: { value: V(0, 1, 0) }, sc: { value: V(1, .8, .5) }, su: { value: 0 }, mo: { value: 0 }, st: { value: 0 }, tm: { value: 0 }, m: { value: clouds }, br: { value: brush } };
  const dome = mesh(W, new T.SphereGeometry(7600, 48, 24), 0, 0, {
    glow: .7, cast: false, mat: new T.ShaderMaterial({
      uniforms: Q, side: T.DoubleSide, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `
varying vec3 d;uniform vec3 C[7],ct,cb,sd,md,sc;uniform float su,mo,st,tm;uniform sampler2D m,br;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*91.7);}
void main(){vec3 n=normalize(d);float el=degrees(asin(clamp(n.y,-1.,1.))),az=degrees(atan(n.x,-n.z)),e=max(el,0.);
 float q=clamp(e/1.9,0.,1.)+clamp((e-1.9)/2.7,0.,1.)+clamp((e-4.6)/3.9,0.,1.)+clamp((e-8.5)/5.5,0.,1.)+clamp((e-14.)/8.,0.,1.)+clamp((e-22.)/20.,0.,1.);
 q=clamp(q,0.,6.);int a=int(min(floor(q),5.));vec3 c=mix(C[6-a],C[max(5-a,0)],q-float(a));
 if(st>.01){float mw=exp(-pow((el-30.-az*.42)/10.,2.));c+=vec3(.10,.11,.17)*st*mw*floor(h(floor(vec2(az*7.,el*7.)))*3.+.35)/3.8;
  vec2 g=vec2(az,el)*1.5,i=floor(g);float r=h(i+7.);vec2 o=vec2(h(i+3.),h(i+11.))*.6+.2;if(r>.90-.07*mw&&length((fract(g)-o)*vec2(cos(radians(el)),1.))<.075+.06*step(.985,r)&&el>1.5){float tw=.65+.35*sin(tm*(1.+3.*h(i+5.))+r*90.);c=mix(c,mix(vec3(.75,.86,1.),vec3(1.,.93,.78),h(i+19.)),st*tw*smoothstep(1.5,7.,el));}}
 float s=degrees(acos(clamp(dot(n,sd),-1.,1.)));if(su>.01){float g=su*exp(-s/11.);c=mix(c,sc,g*.8);c=mix(c,vec3(1.,.97,.84),smoothstep(3.1,2.5,s)*su);}
 if(el>0.&&el<45.){vec2 p=vec2(az/180.+.5+tm*.0004,el/45.);p+=(texture2D(br,p*vec2(22.,5.5)).r-.5)*vec2(.0045,.018)+(texture2D(br,p*vec2(56.,14.)+.3).r-.5)*vec2(.0022,.008);vec4 w=texture2D(m,p);float cv=w.g*(1.-.35*st)*smoothstep(45.,34.,el);vec3 cc=mix(cb,ct,clamp(w.r/max(w.g,.02),0.,1.));cc=mix(cc,sc,.35*su*exp(-s/16.));c=mix(c,cc,cv*mix(1.,.55,smoothstep(5.,2.,s)*su));}
 float t=degrees(acos(clamp(dot(n,md),-1.,1.)));if(mo>.01){float g=mo*exp(-t/8.);c=mix(c,vec3(.62,.72,.92),g*.5);if(t<2.3){vec3 u=normalize(cross(md,vec3(0.,1.,0.)));vec2 p=vec2(dot(n,u),n.y-md.y)*57.3;float b=step(length(p-vec2(.7,.5)),.55)+step(length(p-vec2(-.6,.1)),.75)+step(length(p-vec2(.1,-1.)),.5);c=mix(c,b>.5?vec3(.86,.85,.80):vec3(1.,.98,.90),mo);}}
 gl_FragColor=vec4(c,1.);}`
    })
  });

  // 太陽或月亮在海上拉出的光路：三組交替閃動
  const road = new T.Group(); W.add(road); const strips = [0, 1, 2].map(() => { const P = [], N = [], X = []; for (let i = 0; i < 150; i++) { const r = 340 + 4200 * rnd() ** 2.1, x = (rnd() + rnd() + rnd() - 1.5) * r * .085, w = 3 + r * .011 * (.5 + rnd()), t = .9 + r * .0045; const n = P.length / 3; P.push(x - w, 0, -r, x + w, 0, -r, x + w * .8, 0, -r - t * 3, x - w * .8, 0, -r - t * 3); for (let k = 0; k < 4; k++) N.push(0, 1, 0); X.push(n, n + 1, n + 2, n, n + 2, n + 3) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(X); const m = mesh(W, g, '#fff', 0, { glow: 1, cast: false }); road.add(m); return m });

  // 海上的漁船：白天是小船影，晚上亮起集魚燈
  const boats = [[-23, 3300, 1], [-9, 4300, .9], [7, 3000, 1.05], [24, 3900, 1], [39, 3100, 1.1]].map(([az, r, s], i) => { const g = new T.Group(), p = aim(az, 0); g.position.set(p.x * r, 0, p.z * r); g.scale.setScalar(s); g.rotation.y = -az * Math.PI / 180 + (i % 2 ? .25 : -.2); W.add(g); const add = (w, h, d, x, y, c, o) => { const m = mesh(W, new T.BoxGeometry(w, h, d), c, 0, { p: [x, y, 0], cast: false, ...o }); g.add(m); return m }; add(120, 14, 30, 0, 9, i % 2 ? '#3f6f9a' : '#a24a3c'); add(34, 24, 22, -26, 27, '#efe6d6'); add(3, 46, 3, 16, 38, '#5a4a44'); const L = [-1, 0, 1, 2].map(k => add(11, 9, 8, 2 + k * 17, 44, i % 2 ? '#c8ffe2' : '#fff1b8', { glow: 1 })), R = [0, 1, 2, 3].map(k => add(46 - k * 9, 1, 26, 12 + (k % 2 ? 9 : -7), 1, i % 2 ? '#8fe8c2' : '#f7d98a', { glow: 1 })); R.forEach((m, k) => m.position.z = 40 + k * 95); return { g, L, R, f: rnd() * 6 } });

  // 對岸的燈火
  const town = [0, 1].map(j => { const P = [], N = [], X = []; for (let i = 0; i < 150; i++) { const left = rnd() < .72, a = left ? -1.12 + .92 * rnd() : .4 + .4 * rnd(), r = 5600, y = 14 + 66 * rnd() ** 2.4 * Math.sin((left ? (a + 1.12) / .92 : (a - .4) / .4) * Math.PI), w = 5 + rnd() * 5, c = Math.cos(a), s = Math.sin(a), n = P.length / 3; for (const [u, v] of [[-w, -5], [w, -5], [w, 5], [-w, 5]]) { P.push(s * r + c * u, y + v, -c * r + s * u); N.push(0, 1, 0) } X.push(n, n + 1, n + 2, n, n + 2, n + 3) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(X); return mesh(W, g, j ? '#ffd58a' : '#ffb765', 0, { glow: 1, cast: false }) });

  // 吊燈的光（綠色通道＝暖光，後製時才上色）
  const lights = bulbs.map(([x, y, z, pw = 15, d = 34]) => { const l = new T.PointLight(0x00ff00, 0, d, 1); l.position.set(x, y, z); l.pw = pw; S.add(l); return l }); const fill = new T.PointLight(0x00ff00, 0, 90, 1); fill.position.set(0, 18, 24); S.add(fill); const back = new T.PointLight(0x00ff00, 0, 46, 1); back.position.set(0, 14, 42); S.add(back);

  const o = { h: 16.7, run: !RM, ver: 0, dir: V(.4, .66, .64), night: 0, tide: 0, haze: V() }, sc = V(), mix3 = (v, a, b, t) => v.set(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
  let step = -1, late = 0;
  function apply() {
    o.ver++; late = 0;
    const h = o.h; let i = KF.findIndex(k => k.h > h); if (i < 0) i = KF.length; const a = KF[i - 1], b = KF[i % KF.length], t = (h - a.h) / ((i < KF.length ? b.h : 24) - a.h);
    a.C.forEach((c, k) => mix3(Q.C.value[k], c, b.C[k], t)); mix3(Q.ct.value, a.ct, b.ct, t); mix3(Q.cb.value, a.cb, b.cb, t); mix3(U.uL.value, a.lit, b.lit, t); mix3(U.uS.value, a.shade, b.shade, t);
    const el = track(SUN_EL, h), az = track(SUN_AZ, h), low = sst(13, 7, el) * sst(-4, -1, el); Q.sd.value.copy(aim(az, el)); Q.su.value = low; mix3(Q.sc.value, [1, .62, .36], [1, .86, .6], sst(1, 9, el));
    const nh = h < 12 ? h + 24 : h, me = track([[18.7, -4], [20.4, 5.6], [22, 8.4], [27, 8], [29.4, -4]], nh), ma = track([[18.7, -15], [29.4, 13]], nh), mo = sst(-4, 0, me) * sst(.12, .5, lerp(a.star, b.star, t)); Q.md.value.copy(aim(ma, me)); Q.mo.value = mo;
    Q.st.value = lerp(a.star, b.star, t); o.night = Q.st.value; const lp = lerp(a.lamp, b.lamp, t);
    mix3(o.dir, a.dir, b.dir, t).normalize(); sun.intensity = lerp(a.sun, b.sun, t); amb.intensity = lerp(a.amb, b.amb, t); lights.forEach(l => l.intensity = l.pw * lp); fill.intensity = 25 * lp; back.intensity = 60 * lp;
    // 光路
    const day = low > mo, lv = Math.max(low * sst(0, 1.2, el + .8), mo); road.visible = lv > .05; road.rotation.y = -(day ? az : ma) * Math.PI / 180; road.position.set(0, 0, eye); if (day) mix3(sc, [1, .66, .38], [1, .9, .66], sst(1, 9, el)); else mix3(sc, [.45, .55, .74], [.86, .92, 1], mo); strips.forEach(m => m.userData.alb.color.setRGB(sc.x, sc.y, sc.z));
    boats.forEach(q => { const on = o.night > .2; q.L.forEach(m => { m.userData.id.color.b = on ? 1 : 0; m.userData.alb.color.set(on ? m.k = m.k || '#' + m.userData.alb.color.getHexString() : '#e6e0d0') }); q.R.forEach(m => m.visible = on) }); town.forEach(m => m.visible = o.night > .12);
    // 潮汐：清晨和傍晚退到最低，中午和半夜漲到最高
    o.tide = .5 - .5 * Math.cos((h - 6) / 12 * Math.PI * 2); o.haze.copy(Q.C.value[5]).lerp(Q.C.value[4], .4); sea.set(o.tide, { night: o.night, tint: mix3(sc, a.sea, b.sea, t), lamp: lp, sky: Q.C.value[5] }); road.position.y = sea.y + .6; boats.forEach(q => q.g.position.y = sea.y);
    if (o.onchange) o.onchange()
  }
  o.boats = boats; boats.forEach(q => q.L.forEach(m => m.k = '#' + m.userData.alb.color.getHexString()));
  o.set = h => { o.h = (h % 24 + 24) % 24; apply() };
  o.label = () => { const m = Math.floor(o.h * 60 / 5) * 5, up = Math.sin((o.h - 6) / 12 * Math.PI * 2) > 0, t = o.tide < .12 ? '退潮' : o.tide > .88 ? '滿潮' : up ? '漲潮中' : '退潮中'; return [NAME.find(n => o.h < n[0])[1], `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, t] };
  // 日出日落走得慢一點，其他時間快一點；一天大約十四分鐘。
  // 光線每變一次，整張畫面的顏色都會跟著變，所以 1.5 秒才走一小步，不要每一格都變
  o.tick = (dt, now) => { Q.tm.value = RM ? 0 : now * .001; if (o.run) { const h = o.h, slow = (h > 5 && h < 7.4) || (h > 16.6 && h < 19.2); o.h = (h + dt / (slow ? 64 : 26)) % 24; if ((late += dt) > 1.5) apply() } if (!RM) { const b = Math.floor(now / 430) % 3; if (b !== step) { step = b; strips.forEach((m, i) => m.visible = i !== b); town.forEach((m, i) => m.position.y = i === b ? 1.5 : 0) } boats.forEach(q => { q.g.rotation.z = Math.sin(now * .0011 + q.f) * .03 }) } };
  return o;
}
