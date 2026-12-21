// 색 바퀴·색 곡선·색상별 고치기 + 마스크 + 키프레임 (12/21 팀장님 「아직 없는 색 바퀴·곡선, 마스크, 키프레임도 순서대로」)
// 파이널컷의 Color Wheels · Color Curves · Hue/Saturation Curves · Shape/Draw/Color Mask · Keyframe을 쉬운 말로. 미리보기와 저장본이 같은 코드(video.js의 drawVideo·drawOverlay)로 그려져 결과가 같음
/* 자료 꼴 (모두 el.fx 또는 클립의 fx 안 — 색 복사·내 모음·저장이 예전 코드 그대로 됨)
   fx.wh = { g, s, m, h } 전체·어두운 곳·중간·밝은 곳, 저마다 [x, y, 채도, 밝기]  x·y는 바퀴 안의 자리(-1~1), 채도·밝기는 -100~100
   fx.tnt = 초록↔분홍(-100~100) · fx.mix = 바퀴·곡선의 세기(0~100, 없으면 100)
   fx.cv = { l, r, g, b } 밝기·빨강·초록·파랑 곡선, 저마다 점 [[x, y], …] (0~1). 키프레임 사이는 { u: 고르게 나눈 값 }
   fx.hc = { hh, hs, hl, ls, ss } 색→색, 색→채도, 색→밝기, 밝기→채도, 채도→채도. y 0.5 = 그대로
   mk = [{ id, u: 'cut'(그 안만 보이기)|'col'(색을 그 안에만), t: 's'(모양)|'p'(점)|'c'(색), op: 'add'|'sub'|'int', inv, off, x, y, w, h, r, c, f, o, p:[[x,y]…], sm, rgb, rg, sf }]  자리·크기는 클립 상자에 대한 비율(0~1)
   kf = { 이름: [[원본 초, 값, 이어지는 꼴], …] }  이름은 오른쪽 편집 메뉴의 칸 이름과 같음(x·y·s·rot·op·crop·c.bri·c.wh·mk.<id>·tf.x …)
   때는 원본의 초(동영상) 또는 클립 처음부터의 초 + ko(사진·자막) → 자르고 다듬어도 그 장면에 붙어 있음(파이널컷과 같음) */
window.NC = window.NC || {};
NC.kf = (function () {
  const N = 33, KEYSX = { x: ['x', 0.5], y: ['y', 0.5], s: ['scale', 1], rot: ['rot', 0], op: ['opacity', 1], crop: ['crop', [0, 0, 0, 0]], size: ['size', 0.065], dx: ['dx', 0], dy: ['dy', 0] }, TFD = { x: 0, y: 0, s: 100, r: 0, o: 100 }, FXD = { bri: 100, con: 100, sat: 100, mix: 100 };
  const NAMES = { x: '좌우', y: '위아래', s: '크기', rot: '기울기', op: '불투명도', crop: '잘라 보기', size: '글자 크기', dx: '좌우', dy: '위아래', 'tf.x': '좌우', 'tf.y': '위아래', 'tf.s': '크기', 'tf.r': '기울기', 'tf.o': '불투명도', 'c.bri': '밝기', 'c.con': '대비', 'c.sat': '채도', 'c.tmp': '색온도', 'c.tnt': '초록↔분홍', 'c.hue': '색조', 'c.sepia': '세피아', 'c.gray': '흑백', 'c.blur': '흐림', 'c.mix': '바퀴·곡선 세기', 'c.wh': '색 바퀴', 'c.cv': '색 곡선', 'c.hc': '색상별 고치기' };
  const WK = ['g', 's', 'm', 'h'], CVK = ['l', 'r', 'g', 'b'], HCK = ['hh', 'hs', 'hl', 'ls', 'ss'];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), num = (v, d) => { v = Number(v); return isFinite(v) ? v : d; };
  /* ---- 곡선: 점 사이를 부드럽게, 점보다 더 튀지 않게(단조 3차) ---- */
  function tang(X, Y) { const n = X.length, D = [], M = new Array(n).fill(0); for (let i = 0; i < n - 1; i++) D.push((Y[i + 1] - Y[i]) / Math.max(1e-6, X[i + 1] - X[i])); if (n < 2) return M; M[0] = D[0]; M[n - 1] = D[n - 2]; for (let i = 1; i < n - 1; i++) M[i] = D[i - 1] * D[i] <= 0 ? 0 : 2 * D[i - 1] * D[i] / (D[i - 1] + D[i]); return M; }
  function herm(X, Y, M, i, x) { const h = Math.max(1e-6, X[i + 1] - X[i]), u = clamp((x - X[i]) / h, 0, 1), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * Y[i] + (u3 - 2 * u2 + u) * h * M[i] + (3 * u2 - 2 * u3) * Y[i + 1] + (u3 - u2) * h * M[i + 1]; }
  /* wrap: 색상처럼 끝과 처음이 이어지는 곡선, base: 점이 없을 때의 값(대각선이면 null) */
  function curve(c, wrap, base) {
    if (c && c.u) { const U = c.u, n = U.length - 1; return x => { const q = clamp(x, 0, 1) * n, i = Math.min(n - 1, Math.floor(q)); return U[i] + (U[i + 1] - U[i]) * (q - i); }; }
    if (!Array.isArray(c) || !c.length) return base == null ? x => x : () => base; let P = c.map(q => [num(q[0], 0), num(q[1], 0)]).sort((a, b) => a[0] - b[0]);
    if (wrap) P = P.map(q => [q[0] - 1, q[1]]).concat(P, P.map(q => [q[0] + 1, q[1]])); const X = P.map(q => q[0]), Y = P.map(q => q[1]), n = X.length; if (n === 1) return () => clamp(Y[0], 0, 1); const M = tang(X, Y); if (base != null && !wrap) { M[0] = M[n - 1] = 0; }
    return x => { if (x <= X[0]) return clamp(Y[0], 0, 1); if (x >= X[n - 1]) return clamp(Y[n - 1], 0, 1); let i = 0; while (i < n - 2 && x > X[i + 1]) i++; return clamp(herm(X, Y, M, i, x), 0, 1); };
  }
  const isHue = k => k === 'hh' || k === 'hs' || k === 'hl', cvAt = (k, c) => HCK.includes(k) ? curve(c, isHue(k), 0.5) : curve(c, false, null);
  const samp = (k, c) => { const f = cvAt(k, c); return Array.from({ length: N }, (q, i) => f(i / (N - 1))); };
  /* ---- 값 ↔ 숫자 줄 (무엇이든 같은 방법으로 이어지게) ---- */
  const MKN = ['x', 'y', 'w', 'h', 'r', 'c', 'f', 'o'], MKD = { x: 0.5, y: 0.5, w: 0.5, h: 0.5, r: 0, c: 100, f: 20, o: 100 };
  function vec(k, v) {
    if (typeof v === 'number') return [v]; if (k === 'crop') return [0, 1, 2, 3].map(i => num((v || [])[i], 0)); if (k === 'c.wh') return [].concat(...WK.map(q => [0, 1, 2, 3].map(i => num(((v || {})[q] || [])[i], 0))));
    if (k === 'c.cv') return [].concat(...CVK.map(q => samp(q, (v || {})[q]))); if (k === 'c.hc') return [].concat(...HCK.map(q => samp(q, (v || {})[q])));
    if (k.startsWith('mk.')) return MKN.map(q => num((v || {})[q], MKD[q])).concat([].concat(...((v || {}).p || []).map(q => [num(q[0], 0), num(q[1], 0)]))); return [num(v, 0)];
  }
  function unvec(k, V) {
    if (k === 'crop') return V.slice(0, 4); if (k === 'c.wh') { const o = {}; WK.forEach((q, i) => { o[q] = V.slice(i * 4, i * 4 + 4); }); return o; }
    if (k === 'c.cv' || k === 'c.hc') { const o = {}; (k === 'c.cv' ? CVK : HCK).forEach((q, i) => { o[q] = { u: V.slice(i * N, i * N + N) }; }); return o; }
    if (k.startsWith('mk.')) { const o = {}; MKN.forEach((q, i) => { o[q] = V[i]; }); if (V.length > MKN.length) { o.p = []; for (let i = MKN.length; i < V.length; i += 2) o.p.push([V[i], V[i + 1]]); } return o; } return V[0];
  }
  /* 때 t의 값. 이어지는 꼴(앞 점에 적음): 없음 = 부드럽게(점을 지나며 매끄럽게, 양 끝은 천천히) · l 일정하게 · i 천천히 출발 · o 천천히 멈춤 · h 그대로 있다가 바뀜 */
  function val(k, L, t) {
    const n = L.length; if (!n) return undefined; if (n === 1 || t <= L[0][0]) return L[0][1]; if (t >= L[n - 1][0]) return L[n - 1][1]; let i = 0; while (i < n - 2 && t >= L[i + 1][0]) i++; const A = L[i], B = L[i + 1], e = A[2] || ''; if (e === 'h' || t - A[0] < 1e-6) return A[1];
    const a = vec(k, A[1]), b = vec(k, B[1]); if (a.length !== b.length) return A[1]; const h = Math.max(1e-6, B[0] - A[0]), u = clamp((t - A[0]) / h, 0, 1);
    if (e) { const w = e === 'l' ? u : e === 'i' ? u * u : 1 - (1 - u) * (1 - u); return unvec(k, a.map((v, j) => v + (b[j] - v) * w)); }
    const P = i > 0 && !L[i - 1][2] ? vec(k, L[i - 1][1]) : null, Q = i < n - 2 && !B[2] ? vec(k, L[i + 2][1]) : null, okP = P && P.length === a.length, okQ = Q && Q.length === a.length, mt = (d0, d1) => d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1), u2 = u * u, u3 = u2 * u;
    return unvec(k, a.map((v, j) => { const d = (b[j] - v) / h, m0 = okP ? mt((v - P[j]) / Math.max(1e-6, A[0] - L[i - 1][0]), d) : 0, m1 = okQ ? mt(d, (Q[j] - b[j]) / Math.max(1e-6, L[i + 2][0] - B[0])) : 0; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * h * m1; }));
  }
  /* 칸 이름으로 값 읽기·쓰기 (o = 요소 또는 타임라인 클립) */
  function get(o, k) {
    if (k.startsWith('c.')) { const f = o.fx || {}, c = k.slice(2); return f[c] == null ? (c === 'wh' || c === 'cv' || c === 'hc' ? {} : FXD[c] || 0) : f[c]; }
    if (k.startsWith('tf.')) { const c = k.slice(3); return o.tf && o.tf[c] != null ? o.tf[c] : TFD[c]; } if (k.startsWith('mk.')) { const m = (o.mk || []).find(q => q.id === k.slice(3)); if (!m) return undefined; const r = {}; MKN.forEach(q => { r[q] = num(m[q], MKD[q]); }); if (m.p) r.p = m.p; return r; }
    const d = KEYSX[k]; return d ? (o[d[0]] == null ? d[1] : o[d[0]]) : undefined;
  }
  function put(o, k, v) {
    if (k.startsWith('c.')) o.fx = Object.assign({}, o.fx, { [k.slice(2)]: v }); else if (k.startsWith('tf.')) o.tf = Object.assign({}, o.tf, { [k.slice(3)]: v });
    else if (k.startsWith('mk.')) o.mk = (o.mk || []).map(m => m.id === k.slice(3) ? Object.assign({}, m, v) : m); else if (KEYSX[k]) o[KEYSX[k][0]] = v;
  }
  /* 때 t의 모습으로 바꾼 사본 (키프레임이 없으면 그대로) */
  function at(o, t) { const K = o && o.kf; if (!K) return o; const q = Object.assign({}, o); delete q.kf; for (const k in K) { const v = K[k] && K[k].length ? val(k, K[k], t) : undefined; if (v !== undefined) put(q, k, v); } return q; }
  const any = o => !!(o && o.kf && Object.keys(o.kf).some(k => o.kf[k] && o.kf[k].length)), EPS = 0.012, cp = v => v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v, rt = t => Math.round(t * 10000) / 10000;
  const ix = (o, k, t, e) => { const L = o.kf && o.kf[k]; return L ? L.findIndex(q => Math.abs(q[0] - t) <= (e || EPS)) : -1; };
  function set(o, k, t, v, e) { const K = o.kf = o.kf || {}, L = K[k] = K[k] || [], i = ix(o, k, t, e); if (i >= 0) L[i][1] = cp(v); else { const j = L.findIndex(q => q[0] > t), pv = L[(j < 0 ? L.length : j) - 1], n = [rt(t), cp(v)]; if (pv && pv[2]) n[2] = pv[2]; if (j < 0) L.push(n); else L.splice(j, 0, n); } }
  function del(o, k, t, e) { const i = ix(o, k, t, e); if (i < 0) return false; const L = o.kf[k]; if (L.length === 1) { put(o, k, cp(L[0][1])); delete o.kf[k]; } else L.splice(i, 1); tidy(o); return true; }
  function tidy(o) { if (!o.kf) return; Object.keys(o.kf).forEach(k => { if (!o.kf[k] || !o.kf[k].length || (k.startsWith('mk.') && !(o.mk || []).some(m => m.id === k.slice(3)))) delete o.kf[k]; }); if (!Object.keys(o.kf).length) delete o.kf; }
  const shift = (o, d) => { if (o.kf && d) Object.keys(o.kf).forEach(k => { o.kf[k] = o.kf[k].map(q => { const z = q.slice(); z[0] = rt(z[0] + d); return z; }); }); };
  const times = o => { const S = new Map(); if (o && o.kf) Object.keys(o.kf).forEach(k => o.kf[k].forEach(q => { const t = q[0], h = [...S.keys()].find(z => Math.abs(z - t) <= EPS); if (h == null) S.set(t, [k]); else S.get(h).push(k); })); return [...S.entries()].sort((a, b) => a[0] - b[0]); };
  return { at, val, get, put, set, del, ix, any, tidy, shift, times, curve, cvAt, samp, NAMES, MKN, MKD, TFD, FXD, EPS, WK, CVK, HCK, vec, unvec };
})();
NC.grade = (function () {
  const KF = NC.kf, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), num = (v, d) => { v = Number(v); return isFinite(v) ? v : d; };
  const hasW = w => !!w && KF.WK.some(k => (w[k] || []).some(v => Math.abs(Number(v) || 0) > 1e-3)), hasC = (c, K, b) => !!c && K.some(k => { const q = c[k]; return !!q && (q.u ? q.u.some((v, i) => Math.abs(v - (b == null ? i / (q.u.length - 1) : b)) > 1e-4) : Array.isArray(q) && q.length > 0 && !(b == null && q.length === 2 && q[0][0] === 0 && q[0][1] === 0 && q[1][0] === 1 && q[1][1] === 1)); });
  const isGr = f => !!f && ((f.mix == null || Number(f.mix) > 0) && (hasW(f.wh) || hasC(f.cv, KF.CVK, null) || hasC(f.hc, KF.HCK, 0.5)) || Math.abs(num(f.tnt, 0)) > 0.01);
  const live = o => (o.mk || []).filter(m => m && !m.off && (m.t !== 'p' || (m.p && m.p.length > 2)) && (m.t !== 'c' || m.rgb));
  const need = o => !!o && (isGr(o.fx) || live(o).length > 0);
  /* 이 요소는 따로 층을 만들어 그릴 때마다 색·마스크·자리를 입혀야 하는가 */
  const layer = o => !!o && (need(o) || KF.any(o) || !!(o.mk && o.mk.length) || !!(o.tf && Object.keys(o.tf).some(k => Number(o.tf[k]) !== KF.TFD[k])));

  /* ---------- 마스크를 그림 한 장으로 (흰 곳 = 안쪽) ---------- */
  const CV = {}, cv = (n, w, h) => { const c = CV[n] || (CV[n] = document.createElement('canvas')); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; };
  function path(x, m, W, H, g) {
    x.beginPath(); if (m.t === 'p') { const P = m.p.map(q => [q[0] * W, q[1] * H]); if (m.sm) { const n = P.length; x.moveTo(P[0][0], P[0][1]); for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n]; x.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } } else P.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); return; }
    const w = Math.max(0.5, num(m.w, 0.5) * W + g), h = Math.max(0.5, num(m.h, 0.5) * H + g), c = clamp(num(m.c, 100), 0, 100) / 100, cx = num(m.x, 0.5) * W, cy = num(m.y, 0.5) * H; x.translate(cx, cy); x.rotate(num(m.r, 0) * Math.PI / 180);
    if (c >= 0.999) x.ellipse(0, 0, w / 2, h / 2, 0, 0, 7); else if (c > 0.001 && x.roundRect) x.roundRect(-w / 2, -h / 2, w, h, { x: w / 2 * c, y: h / 2 * c }); else x.rect(-w / 2, -h / 2, w, h);
  }
  const soft = (m, W, H) => num(m.f, 20) / 100 * Math.min(W, H) * 0.3;  /* 가장자리 흐리기 100 = 짧은 변의 30% */
  function raster(slot, L, W, H) {
    const key = W + 'x' + H + JSON.stringify(L), c = CV['m' + slot]; if (c && c._k === key) return c; const big = L.every(m => Math.abs(soft(m, W, H)) > 10), q = big ? 0.5 : 1, w = Math.max(1, Math.round(W * q)), h = Math.max(1, Math.round(H * q)), out = cv('m' + slot, w, h), x = out.getContext('2d'); x.globalCompositeOperation = 'copy'; x.fillStyle = L[0].op === 'sub' ? '#fff' : 'rgba(0,0,0,0)'; x.fillRect(0, 0, w, h);
    L.forEach((m, i) => {
      const f = soft(m, w, h), a = Math.abs(f), pad = Math.ceil(a * 1.7) + 2, t = cv('t', w + pad * 2, h + pad * 2), y = t.getContext('2d'); y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'source-over'; y.filter = 'none'; y.globalAlpha = 1; y.clearRect(0, 0, t.width, t.height);
      y.save(); y.translate(pad, pad); if (a > 0.4) y.filter = `blur(${(a / 2).toFixed(2)}px)`; y.fillStyle = y.strokeStyle = '#fff'; y.lineJoin = 'round'; path(y, m, w, h, m.t === 'p' ? 0 : f);
      if (m.t === 'p' && a > 0.4 && f > 0) { /* 점 마스크를 바깥으로: 선 굵기만큼 넓혀서 */ const t2 = cv('t2', t.width, t.height), z = t2.getContext('2d'); z.setTransform(1, 0, 0, 1, 0, 0); z.clearRect(0, 0, t2.width, t2.height); z.translate(pad, pad); z.fillStyle = z.strokeStyle = '#fff'; z.lineJoin = 'round'; path(z, m, w, h, 0); z.fill(); z.lineWidth = f; z.stroke(); y.translate(-pad, -pad); y.drawImage(t2, 0, 0); } else y.fill(); y.restore();
      if (m.inv) { y.save(); y.globalCompositeOperation = 'source-out'; y.fillStyle = '#fff'; y.fillRect(0, 0, t.width, t.height); y.restore(); }
      const op = m.op || 'add', al = clamp(num(m.o, 100), 0, 100) / 100; x.save(); x.globalAlpha = al; x.globalCompositeOperation = op === 'sub' ? 'destination-out' : op === 'int' && i ? 'destination-in' : 'source-over'; x.drawImage(t, -pad, -pad); x.restore();
    }); out._k = key; return out;
  }

  /* ---------- 그래픽카드에서 한 번에 ---------- */
  const VS = '#version 300 es\nin vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D tx,rw,lt,ma,mb;uniform vec4 G,S,M,H,Z;uniform vec4 K;/* K: 초록↔분홍, 세기, 곡선?, 색상별? */uniform ivec4 F;/* 색 마스크 그림?, 자르기 그림?, 손대기 전 그림?, 색 입히기? */
uniform vec4 C1,C2,D1,D2;/* 색으로 고르기: rgb+켬 / 범위, 부드러움, 뒤집기 */
const vec3 Y=vec3(.2126,.7152,.0722);
vec3 un(vec4 c){return c.a>0.?c.rgb/c.a:c.rgb;}
vec3 hsv(vec3 c){vec4 p=c.g<c.b?vec4(c.bg,-1.,2./3.):vec4(c.gb,0.,-1./3.);vec4 q=c.r<p.x?vec4(p.xyw,c.r):vec4(c.r,p.yzx);float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-7)),d/(q.x+1e-7),q.x);}
vec3 rgb(vec3 c){vec3 p=abs(fract(c.xxx+vec3(1.,2./3.,1./3.))*6.-3.);return c.z*mix(vec3(1.),clamp(p-1.,0.,1.),c.y);}
vec4 L(float x,float r){return texture(lt,vec2((clamp(x,0.,1.)*255.+.5)/256.,(r+.5)/3.));}
float key(vec3 c,vec4 a,vec4 b){float y0=dot(c,Y),y1=dot(a.rgb,Y);vec3 d=(c-y0)-(a.rgb-y1);float e=length(d)*1.5+abs(y0-y1)*.4;float m=1.-smoothstep(b.x,b.x+b.y+.004,e);return b.z>.5?1.-m:m;}
vec3 grade(vec3 c){
 c+=vec3(.5,-.5,.5)*K.x*.24*(.25+.75*(1.-abs(2.*dot(c,Y)-1.)));vec3 c0=c;
 if(F.w>0){float l=clamp(dot(c,Y),0.,1.);float ws=1.-smoothstep(0.,.55,l),wh=smoothstep(.45,1.,l),wm=clamp(1.-ws-wh,0.,1.);wm=max(wm,1.-abs(2.*l-1.))*.9;
  c*=exp2(G.w*1.3);c=pow(max(c,0.),vec3(exp2(-M.w*1.2)));c+=S.w*.38*ws*(S.w>0.?1.-l*.4:1.)+H.w*.42*wh;
  c+=G.rgb+S.rgb*ws+M.rgb*wm+H.rgb*wh;
  float s=1.+Z.x+Z.y*ws+Z.z*wm+Z.w*wh;float y=dot(c,Y);c=y+(c-y)*max(0.,s);c=clamp(c,0.,1.);
  if(K.z>.5){float y2=dot(c,Y);c+=L(y2,0.).r-y2;c=clamp(c,0.,1.);c=vec3(L(c.r,0.).g,L(c.g,0.).b,L(c.b,0.).a);}
  if(K.w>.5){vec3 h=hsv(c);float y1=dot(c,Y);vec4 q=L(h.x,1.),p=L(y1,2.),z=L(h.y,2.);float ch=smoothstep(.02,.16,h.y*h.z);h.x=fract(h.x+(q.r-.5)*ch);float k=mix(1.,q.g*2.,ch)*(p.r*2.)*(z.g*2.);vec3 n=rgb(vec3(h.x,h.y,h.z));float y3=dot(n,Y);n=y1+(n-y3)*k;c=n+(q.b-.5)*1.1*ch*h.y;}
  c=mix(c0,clamp(c,0.,1.),K.y);}
 return clamp(c,0.,1.);}
void main(){vec4 t=texture(tx,v);vec3 c=un(t);float a=t.a;vec3 g=grade(c);
 if(F.z>0){vec4 r=texture(rw,v);vec3 r0=un(r);float m=1.;if(F.x>0)m*=texture(ma,v).a;if(C1.a>.5)m*=key(r0,C1,C2);g=mix(r0,g,m);a=mix(r.a,a,m);}
 if(F.y>0)a*=texture(mb,v).a;if(D1.a>.5)a*=key(F.z>0?un(texture(rw,v)):c,D1,D2);o=vec4(g*a,a);}`;
  let gl = null, P = null, U = {}, T = [], bad = false; const GC = document.createElement('canvas');
  function start() {
    if (gl || bad) return !!gl; const g = GC.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!g) { bad = true; return false; }
    if (!start.on) { start.on = 1; GC.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; LK = ''; }); }
    try { const mk = (ty, s) => { const h = g.createShader(ty); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h)); return h; }; P = g.createProgram(); g.attachShader(P, mk(g.VERTEX_SHADER, VS)); g.attachShader(P, mk(g.FRAGMENT_SHADER, FS)); g.bindAttribLocation(P, 0, 'a'); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(P)); }
    catch (er) { if (g.isContextLost()) return false; console.warn('색 보정을 준비하지 못했습니다', er); bad = true; return false; }
    const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.useProgram(P); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    T = [0, 1, 2, 3, 4].map(i => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(([k, v]) => g.texParameteri(g.TEXTURE_2D, k, v)); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); return t; });
    U = {}; ['tx', 'rw', 'lt', 'ma', 'mb', 'G', 'S', 'M', 'H', 'Z', 'K', 'F', 'C1', 'C2', 'D1', 'D2'].forEach(k => { U[k] = g.getUniformLocation(P, k); }); ['tx', 'rw', 'lt', 'ma', 'mb'].forEach((k, i) => g.uniform1i(U[k], i)); gl = g; return true;
  }
  let LK = '';
  function lut(f) {
    const key = JSON.stringify([f.cv, f.hc]); if (key === LK) return; LK = key; const D = new Float32Array(256 * 3 * 4), c = f.cv || {}, h = f.hc || {}, A = KF.CVK.map(k => KF.cvAt(k, c[k])), B = KF.HCK.map(k => KF.cvAt(k, h[k]));
    for (let i = 0; i < 256; i++) { const x = i / 255; for (let j = 0; j < 4; j++) D[i * 4 + j] = A[j](x); const r = (256 + i) * 4; D[r] = B[0](x); D[r + 1] = B[1](x); D[r + 2] = B[2](x); D[r + 3] = 1; const s = (512 + i) * 4; D[s] = B[3](x); D[s + 1] = B[4](x); D[s + 3] = 1; }
    gl.activeTexture(gl.TEXTURE2); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 256, 3, 0, gl.RGBA, gl.FLOAT, D); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  }
  /* 바퀴의 자리 → 밝기는 그대로인 색 기울기. 위 = 빨강, 왼쪽으로 돌며 노랑·초록·하늘·파랑·자주 (벡터스코프와 같은 방향) */
  function tilt(q) { const x = num((q || [])[0], 0), y = num((q || [])[1], 0), r = Math.min(1, Math.hypot(x, y)); if (r < 1e-4) return [0, 0, 0]; let h = (Math.atan2(y, x) / (2 * Math.PI) - 0.25 + 2) % 1; const f = n => clamp(Math.abs(((h + n) % 1) * 6 - 3) - 1, 0, 1), C = [f(1), f(2 / 3), f(1 / 3)], l = C[0] * 0.2126 + C[1] * 0.7152 + C[2] * 0.0722; return C.map(v => (v - l) * r * 0.34); }
  const up = (i, c) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };
  /* 그림 src(색을 입힌 것) · raw(손대기 전, 색 마스크가 있을 때만) → 색·마스크를 입힌 캔버스 */
  function run(src, raw, W, H, o) {
    const M = live(o), cut = M.filter(m => m.u !== 'col' && m.t !== 'c'), col = M.filter(m => m.u === 'col' && m.t !== 'c'), kc = M.find(m => m.t === 'c' && m.u === 'col'), kd = M.find(m => m.t === 'c' && m.u !== 'col'), mW = Math.min(W, src.width), mH = Math.min(H, src.height);
    if (!start() || gl.isContextLost()) { if (!cut.length) return src; const x = src.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(raster('b', cut, mW, mH), 0, 0, mW, mH); x.restore(); return src; }  /* 그래픽카드를 못 쓰는 PC: 오려 내기만 */
    if (GC.width !== W || GC.height !== H) { GC.width = W; GC.height = H; } gl.viewport(0, 0, W, H); const f = o.fx || {}, w = f.wh || {}, g = isGr(f), v4 = (k, a) => gl.uniform4f(U[k], a[0], a[1], a[2], a[3]), V = k => tilt(w[k]).concat([num((w[k] || [])[3], 0) / 100]), K = m => m ? [m.rgb[0] / 255, m.rgb[1] / 255, m.rgb[2] / 255, 1] : [0, 0, 0, 0], K2 = m => m ? [Math.pow(num(m.rg, 25) / 100, 1.3) * 0.95, num(m.sf, 25) / 100 * 0.5, m.inv ? 1 : 0, 0] : [0, 0, 0, 0];
    if (g) lut(f); up(0, src); if (raw) up(1, raw); if (col.length) up(3, raster('a', col, W, H)); if (cut.length) up(4, raster('b', cut, W, H));
    v4('G', V('g')); v4('S', V('s')); v4('M', V('m')); v4('H', V('h')); v4('Z', KF.WK.map(k => num((w[k] || [])[2], 0) / 100)); v4('K', [num(f.tnt, 0) / 100, f.mix == null ? 1 : clamp(num(f.mix, 100), 0, 100) / 100, hasC(f.cv, KF.CVK, null) ? 1 : 0, hasC(f.hc, KF.HCK, 0.5) ? 1 : 0]);
    gl.uniform4i(U.F, col.length ? 1 : 0, cut.length ? 1 : 0, raw ? 1 : 0, g ? 1 : 0); v4('C1', K(kc)); v4('C2', K2(kc)); v4('D1', K(kd)); v4('D2', K2(kd)); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, 3); return GC;
  }
  /* 클립 상자 b에 그림을 그림: paint(x, 상자, 배율, 색을 입히는가). 상자 크기 그대로의 판에 그린 뒤 색·마스크를 입혀 제자리에 */
  function clip(x, b, o, paint) {
    if (!(b.w >= 1) || !(b.h >= 1)) return; const lim = Math.max(1920, x.canvas.width, x.canvas.height) * 1.25, q = Math.min(1, lim / Math.max(b.w, b.h)), w = Math.max(1, Math.round(b.w * q)), h = Math.max(1, Math.round(b.h * q)), M = live(o), two = M.some(m => m.u === 'col') || M.some(m => m.t === 'c' && o.fx);
    const bx = { x: 0, y: 0, w, h }, one = (n, fx) => { const c = cv(n, w, h), y = c.getContext('2d', { willReadFrequently: false }); y.setTransform(1, 0, 0, 1, 0, 0); y.globalAlpha = 1; y.globalCompositeOperation = 'source-over'; y.filter = 'none'; y.clearRect(0, 0, w, h); paint(y, bx, q, fx); return c; };
    const A = one('gA', true), B = two ? one('gB', false) : null, r = run(A, B, w, h, o); x.drawImage(r, 0, 0, w, h, b.x, b.y, b.w, b.h);
  }
  return { need, layer, clip, run, raster, path, live, isGr, hasW, hasC, tilt, get ok() { return start(); } };
})();
