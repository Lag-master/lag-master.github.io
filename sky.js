// 一天的光線：天空、太陽、月亮、星星、燈火，加上每天兩次的漲退潮
// 每一列是一個時刻，中間自動漸變。lit／shade 是受光面和陰影的色調，lamp 是店裡吊燈的亮度
const KF = [
  { h: 0, sky: '0b1230 0f1838 142144 1a2a52 213561 2a4170 34507e', cl: '33456f 1c294d', lit: [.45, .54, .83], shade: [.3, .37, .62], sea: [.72, .84, 1], sun: 2.4, amb: .62, star: 1, lamp: 1, dir: [-.22, .5, -.82] },
  { h: 4.7, sky: '131c44 1d2a58 2b3a6c 43507f 6a668f 9a7d95 c99a92', cl: '7d7397 464a76', lit: [.5, .52, .74], shade: [.31, .33, .54], sea: [.86, .84, .98], sun: 2, amb: .66, star: .5, lamp: 1, dir: [-.4, .42, -.8] },
  { h: 6, sky: '4b74b0 6f92c0 98abc9 c9b9c6 f0bcae ffc08f ffd98a', cl: 'ffd6b8 c58fa6', lit: [1.08, .87, .75], shade: [.72, .64, .82], sea: [1.12, .88, .84], sun: 4, amb: .72, star: 0, lamp: .55, dir: [-.42, .36, -.8] },
  { h: 7.6, sky: '5fa6d4 7bb9dc 9ccbdf c0d9dc e6dcc4 f8dcae ffe3ab', cl: 'fff3df ecc9bf', lit: [1.06, .98, .87], shade: [.92, .86, .96], sea: [1.04, .98, .94], sun: 3.2, amb: .76, star: 0, lamp: 0, dir: [-.4, .6, -.2] },
  { h: 9.8, sky: '6fb7d6 86c4dc 9fd0df badbdd d5e2d6 ecdfc8 f7d9bd', cl: 'fff7ea e9d3d3', lit: [1, 1, 1], shade: [1, 1, 1], sea: [1, 1, 1], sun: 2.3, amb: .76, star: 0, lamp: 0, dir: [.1, .74, .62] },
  { h: 12.4, sky: '93c3d6 a5cdd9 b8d7dc cbdfdf dbe5e0 e7e8df efebdf', cl: 'fbfaf3 dbe2e0', lit: [.98, 1, 1], shade: [1.12, 1.13, 1.1], sea: [.98, 1.02, 1.02], sun: 1.75, amb: 1.05, star: 0, lamp: 0, dir: [.4, .66, .64] },
  { h: 15.2, sky: '6fb7d6 86c4dc 9fd0df badbdd d5e2d6 ecdfc8 f7d9bd', cl: 'fff7ea e9d3d3', lit: [1, 1, 1], shade: [1, 1, 1], sea: [1, 1, 1], sun: 2.3, amb: .76, star: 0, lamp: 0, dir: [.44, .66, .5] },
  { h: 16.9, sky: '6aa5cd 88b6d0 abc6cf d2d0c2 f0d0a4 fcc889 ffd07f', cl: 'fff0d0 e7b9a2', lit: [1.08, .95, .79], shade: [.88, .79, .9], sea: [1.06, .95, .88], sun: 3.2, amb: .74, star: 0, lamp: .2, dir: [.5, .56, -.3] },
  { h: 18, sky: '3f5fa0 6a74ae 9c86b4 d192a8 f59b86 ff9f63 ffbe5c', cl: 'ffb58f a8688f', lit: [1.12, .79, .65], shade: [.64, .54, .75], sea: [1.16, .8, .78], sun: 4, amb: .7, star: 0, lamp: .6, dir: [.42, .34, -.82] },
  { h: 18.9, sky: '23346f 37427f 58508f 855f95 b97092 e0867f f5a573', cl: 'c8798c 5f4a7f', lit: [.74, .59, .73], shade: [.43, .38, .6], sea: [1, .76, .88], sun: 2.6, amb: .66, star: .25, lamp: 1, dir: [.3, .36, -.86] },
  { h: 20.2, sky: '0d1534 121c3f 18264c 20305a 2a3c69 364a78 455c86', cl: '3a4a76 202d54', lit: [.46, .55, .84], shade: [.31, .38, .63], sea: [.74, .85, 1], sun: 2.2, amb: .62, star: 1, lamp: 1, dir: [-.1, .46, -.86] }
];
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) };
const track = (L, h) => { for (let i = 1; i < L.length; i++) if (h <= L[i][0]) return lerp(L[i - 1][1], L[i][1], clamp((h - L[i - 1][0]) / (L[i][0] - L[i - 1][0]), 0, 1)); return L[L.length - 1][1] };
const hex = s => [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
for (const k of KF) { k.C = k.sky.split(' ').map(hex); [k.ct, k.cb] = k.cl.split(' ').map(hex) }
// 太陽和月亮的高度（度）與方位（0 是正對窗外，負的在左邊）
const SUN_EL = [[0, -20], [5.4, -4], [6, 1.9], [6.7, 5.4], [7.6, 11], [9, 34], [12, 72], [15, 36], [16.6, 11.5], [17.3, 6.6], [18, 2], [18.6, -4], [24, -20]], SUN_AZ = [[0, -15], [6, -18], [7.6, -25], [12, 0], [16.6, 25], [18, 17], [24, 15]];
const NAME = [[4.4, '深夜'], [5.5, '天快亮'], [7.2, '日出'], [10.8, '早上'], [13.8, '中午'], [16.2, '下午'], [17.4, '傍晚'], [18.6, '日落'], [19.8, '天剛黑'], [24, '晚上']];

export function day({ T, S, mesh, tex, RM, sun, amb, U, sea, bulbs, eye }) {
  let sd = 77; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, V = (a = 0, b = 0, c = 0) => new T.Vector3(a, b, c), aim = (az, el) => { az *= Math.PI / 180; el *= Math.PI / 180; return V(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)) };
  const W = new T.Group(); W.userData = { id: 0 }; S.add(W);

  // 天空：分層漸層用棋盤格抖色過渡；雲的形狀在貼圖裡，顏色跟著時間變
  const clouds = tex(2048, 1024, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const y = a => h / 2 - a / 90 * h / 2;
    for (let i = 0; i < 34; i++) { const x = rnd() * w, b = y(3.4 + rnd() * 17), s = 7 + rnd() * 16, n = 4 + Math.floor(rnd() * 5), P = []; for (let k = 0; k < n; k++) P.push([(k - (n - 1) / 2) * s * 1.25, s * (.42 + .5 * Math.sin((k + .7) / n * Math.PI))]); for (const [c, o] of [['#0f0', 0], ['#f00', -s * .22]]) { g.save(); g.beginPath(); g.rect(0, 0, w, b + o); g.clip(); g.fillStyle = c; for (const [a, r] of P) for (const q of [-w, 0, w]) { g.beginPath(); g.arc(x + a + q, b, r, 0, 7); g.fill() } g.restore() } }
    for (let i = 0; i < 30; i++) { const x = rnd() * w, b = y(1.6 + rnd() * 9), L = 50 + rnd() * 150; g.fillStyle = i % 3 ? '#0f0' : '#f00'; for (const q of [-w, 0, w]) { g.beginPath(); g.ellipse(x + q, b, L, 1.6 + rnd() * 1.6, 0, 0, 7); g.fill() } }
  }); clouds.wrapS = T.RepeatWrapping;
  const Q = { C: { value: KF[0].C.map(c => V(...c)) }, ct: { value: V() }, cb: { value: V() }, sd: { value: V(0, 1, 0) }, md: { value: V(0, 1, 0) }, sc: { value: V(1, .8, .5) }, su: { value: 0 }, mo: { value: 0 }, st: { value: 0 }, tm: { value: 0 }, m: { value: clouds } };
  const dome = mesh(W, new T.SphereGeometry(7600, 48, 24), 0, 0, {
    glow: .7, cast: false, mat: new T.ShaderMaterial({
      uniforms: Q, side: T.DoubleSide, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `
varying vec3 d;uniform vec3 C[7],ct,cb,sd,md,sc;uniform float su,mo,st,tm;uniform sampler2D m;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*91.7);}
void main(){vec3 n=normalize(d);float el=degrees(asin(clamp(n.y,-1.,1.))),az=degrees(atan(n.x,-n.z)),k=mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)-.5,e=max(el,0.);
 float q=clamp(e/1.9,0.,1.)+clamp((e-1.9)/2.7,0.,1.)+clamp((e-4.6)/3.9,0.,1.)+clamp((e-8.5)/5.5,0.,1.)+clamp((e-14.)/8.,0.,1.)+clamp((e-22.)/20.,0.,1.);
 q=clamp(floor(q*3.+.5+k*.8)/3.,0.,6.);int a=int(floor(q));vec3 c=mix(C[6-a],C[max(5-a,0)],fract(q));
 if(st>.01){float mw=exp(-pow((el-30.-az*.42)/10.,2.));c+=vec3(.10,.11,.17)*st*mw*floor(h(floor(vec2(az*7.,el*7.)))*3.+k*.7)/3.8;
  vec2 g=vec2(az,el)*1.5,i=floor(g);float r=h(i+7.);vec2 o=vec2(h(i+3.),h(i+11.))*.6+.2;if(r>.90-.07*mw&&length((fract(g)-o)*vec2(cos(radians(el)),1.))<.075+.06*step(.985,r)&&el>1.5){float tw=.65+.35*sin(tm*(1.+3.*h(i+5.))+r*90.);c=mix(c,mix(vec3(.75,.86,1.),vec3(1.,.93,.78),h(i+19.)),st*tw*smoothstep(1.5,7.,el));}}
 float s=degrees(acos(clamp(dot(n,sd),-1.,1.)));if(su>.01){float g=su*exp(-s/11.);g=floor(g*7.+.5+k*.8)/7.;c=mix(c,sc,g*.8);if(s<3.)c=mix(vec3(1.,.97,.82),sc,smoothstep(1.4,3.2,s+k*.5)*.55);}
 vec4 w=texture2D(m,vec2(az/360.+.5+tm*.00035,.5+el/180.));float cv=1.-.45*st;if(w.r>.5)c=mix(c,ct,(s<3.&&su>.01)?.45:cv);else if(w.g>.5)c=mix(c,cb,(s<3.&&su>.01)?.5:cv);
 float t=degrees(acos(clamp(dot(n,md),-1.,1.)));if(mo>.01){float g=mo*exp(-t/8.);g=floor(g*6.+.5+k*.8)/6.;c=mix(c,vec3(.62,.72,.92),g*.5);if(t<2.3){vec3 u=normalize(cross(md,vec3(0.,1.,0.)));vec2 p=vec2(dot(n,u),n.y-md.y)*57.3;float b=step(length(p-vec2(.7,.5)),.55)+step(length(p-vec2(-.6,.1)),.75)+step(length(p-vec2(.1,-1.)),.5);c=mix(c,b>.5?vec3(.86,.85,.80):vec3(1.,.98,.90),mo);}}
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

  const o = { h: 16.7, run: !RM, ver: 0, dir: V(.4, .66, .64), night: 0, tide: 0 }, sc = V(), mix3 = (v, a, b, t) => v.set(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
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
    o.tide = .5 - .5 * Math.cos((h - 6) / 12 * Math.PI * 2); sea.set(o.tide, { night: o.night, tint: mix3(sc, a.sea, b.sea, t), lamp: lp, sky: Q.C.value[5] }); road.position.y = sea.y + .6; boats.forEach(q => q.g.position.y = sea.y);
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
