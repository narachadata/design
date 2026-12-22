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
  const N = 33, KEYSX = { x: ['x', 0.5], y: ['y', 0.5], s: ['scale', 1], rot: ['rot', 0], op: ['opacity', 1], crop: ['crop', [0, 0, 0, 0]], cp: ['cp', [0, 0, 0, 0, 0, 0, 0, 0]], size: ['size', 0.065], dx: ['dx', 0], dy: ['dy', 0], vx: ['vx', 50], vy: ['vy', 50] }, TFD = { x: 0, y: 0, s: 100, r: 0, o: 100 }, FXD = { bri: 100, con: 100, sat: 100, mix: 100 };
  const NAMES = { vx: '보이는 자리 좌우', vy: '보이는 자리 위아래', cp: '네 모서리', 'c.mt': '색 맞추기', x: '좌우', y: '위아래', s: '크기', rot: '기울기', op: '불투명도', crop: '잘라 보기', size: '글자 크기', dx: '좌우', dy: '위아래', 'tf.x': '좌우', 'tf.y': '위아래', 'tf.s': '크기', 'tf.r': '기울기', 'tf.o': '불투명도', 'c.bri': '밝기', 'c.con': '대비', 'c.sat': '채도', 'c.tmp': '색온도', 'c.tnt': '초록↔분홍', 'c.hue': '색조', 'c.sepia': '세피아', 'c.gray': '흑백', 'c.blur': '흐림', 'c.mix': '바퀴·곡선 세기', 'c.wh': '색 바퀴', 'c.cv': '색 곡선', 'c.hc': '색상별 고치기' };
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
    if (typeof v === 'number') return [v]; if (k === 'crop') return [0, 1, 2, 3].map(i => num((v || [])[i], 0)); if (k === 'cp') return [0, 1, 2, 3, 4, 5, 6, 7].map(i => num((v || [])[i], 0)); if (k === 'c.mt') return [0, 1, 2, 3, 4, 5].map(i => num((v || [])[i], i < 3 ? 1 : 0)); if (k === 'c.wh') return [].concat(...WK.map(q => [0, 1, 2, 3].map(i => num(((v || {})[q] || [])[i], 0))));
    if (k === 'c.cv') return [].concat(...CVK.map(q => samp(q, (v || {})[q]))); if (k === 'c.hc') return [].concat(...HCK.map(q => samp(q, (v || {})[q])));
    if (k.startsWith('mk.')) return MKN.map(q => num((v || {})[q], MKD[q])).concat([].concat(...((v || {}).p || []).map(q => [num(q[0], 0), num(q[1], 0)]))); return [num(v, 0)];
  }
  function unvec(k, V) {
    if (k === 'crop') return V.slice(0, 4); if (k === 'cp') return V.slice(0, 8); if (k === 'c.mt') return V.slice(0, 6); if (k === 'c.wh') { const o = {}; WK.forEach((q, i) => { o[q] = V.slice(i * 4, i * 4 + 4); }); return o; }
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
  /* 12/22 더한 것: 색 맞추기(fx.mt [곱 r,g,b, 더함 r,g,b]) · LUT(fx.lut {id, m}) · 그린 스크린(fx.ck {rgb, t, s, sp}) · 네 모서리 왜곡(cp [8]) */
  const mtOn = f => !!f && Array.isArray(f.mt) && f.mt.some((v, i) => Math.abs(num(v, i < 3 ? 1 : 0) - (i < 3 ? 1 : 0)) > 1e-3), lutOn = f => !!f && !!f.lut && !!f.lut.id && num(f.lut.m, 100) > 0, ckOn = f => !!f && !!f.ck && Array.isArray(f.ck.rgb) && !f.ck.off;
  const cpOn = o => !!o && Array.isArray(o.cp) && o.cp.some(v => Math.abs(num(v, 0)) > 1e-4), ext = f => mtOn(f) || lutOn(f) || ckOn(f);
  const need = o => !!o && (isGr(o.fx) || ext(o.fx) || cpOn(o) || live(o).length > 0);
  /* 이 요소는 따로 층을 만들어 그릴 때마다 색·마스크·자리를 입혀야 하는가 */
  const layer = o => !!o && (need(o) || !!o.cp || KF.any(o) || !!(o.mk && o.mk.length) || !!(o.tf && Object.keys(o.tf).some(k => Number(o.tf[k]) !== KF.TFD[k])));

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
uniform vec4 MG,MO,KY,KY2,LU;uniform sampler2D lu;/* 색 맞추기 곱·더함 / 그린 스크린 색·(범위,부드러움,번짐 빼기) / LUT (세기, 칸 수, 켬) */
const vec3 Y=vec3(.2126,.7152,.0722);
vec3 un(vec4 c){return c.a>0.?c.rgb/c.a:c.rgb;}
vec3 hsv(vec3 c){vec4 p=c.g<c.b?vec4(c.bg,-1.,2./3.):vec4(c.gb,0.,-1./3.);vec4 q=c.r<p.x?vec4(p.xyw,c.r):vec4(c.r,p.yzx);float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-7)),d/(q.x+1e-7),q.x);}
vec3 rgb(vec3 c){vec3 p=abs(fract(c.xxx+vec3(1.,2./3.,1./3.))*6.-3.);return c.z*mix(vec3(1.),clamp(p-1.,0.,1.),c.y);}
vec4 L(float x,float r){return texture(lt,vec2((clamp(x,0.,1.)*255.+.5)/256.,(r+.5)/3.));}
float key(vec3 c,vec4 a,vec4 b){float y0=dot(c,Y),y1=dot(a.rgb,Y);vec3 d=(c-y0)-(a.rgb-y1);float e=length(d)*1.5+abs(y0-y1)*.4;float m=1.-smoothstep(b.x,b.x+b.y+.004,e);return b.z>.5?1.-m:m;}
vec3 lut3(vec3 c){float n=LU.y,b=clamp(c.b,0.,1.)*(n-1.),b0=floor(b),b1=min(b0+1.,n-1.),f=b-b0;float x=clamp(c.r,0.,1.)*(n-1.)+.5,y=(clamp(c.g,0.,1.)*(n-1.)+.5)/n;return mix(texture(lu,vec2((b0*n+x)/(n*n),y)).rgb,texture(lu,vec2((b1*n+x)/(n*n),y)).rgb,f);}
vec2 cc(vec3 c){return vec2(dot(c,vec3(-.1146,-.3854,.5)),dot(c,vec3(.5,-.4542,-.0458)));}
float ka(vec3 c){vec2 k=cc(KY.rgb),p=cc(c);float d=length(p-k)/max(length(k),.06);return smoothstep(KY2.x,KY2.x+KY2.y+.004,d);}
vec3 spill(vec3 g){float y=dot(g,Y);vec3 kd=KY.rgb-dot(KY.rgb,Y);float l=length(kd);if(l<.02)return g;kd/=l;float p=dot(g-y,kd);if(p>0.){g-=kd*p*KY2.z;g+=y-dot(g,Y);}return clamp(g,0.,1.);}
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
void main(){vec4 t=texture(tx,v);vec3 c=un(t);float a=t.a;vec3 c9=c;if(MG.w>.5)c=clamp(c*MG.rgb+MO.rgb,0.,1.);vec3 g=grade(c);if(LU.z>.5)g=mix(g,lut3(g),LU.x);
 if(F.z>0){vec4 r=texture(rw,v);vec3 r0=un(r);float m=1.;if(F.x>0)m*=texture(ma,v).a;if(C1.a>.5)m*=key(r0,C1,C2);g=mix(r0,g,m);a=mix(r.a,a,m);}
 if(F.y>0)a*=texture(mb,v).a;if(D1.a>.5)a*=key(F.z>0?un(texture(rw,v)):c,D1,D2);if(KY.w>.5){a*=ka(c9);g=spill(g);}o=vec4(g*a,a);}`;
  let gl = null, P = null, U = {}, T = [], bad = false; const GC = document.createElement('canvas');
  function start() {
    if (gl || bad) return !!gl; const g = GC.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!g) { bad = true; return false; }
    if (!start.on) { start.on = 1; GC.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; LK = ''; LUK = ''; }); }
    try { const mk = (ty, s) => { const h = g.createShader(ty); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h)); return h; }; P = g.createProgram(); g.attachShader(P, mk(g.VERTEX_SHADER, VS)); g.attachShader(P, mk(g.FRAGMENT_SHADER, FS)); g.bindAttribLocation(P, 0, 'a'); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(P)); }
    catch (er) { if (g.isContextLost()) return false; console.warn('색 보정을 준비하지 못했습니다', er); bad = true; return false; }
    const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.useProgram(P); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    T = [0, 1, 2, 3, 4, 5].map(i => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(([k, v]) => g.texParameteri(g.TEXTURE_2D, k, v)); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); return t; });
    U = {}; ['tx', 'rw', 'lt', 'ma', 'mb', 'lu', 'G', 'S', 'M', 'H', 'Z', 'K', 'F', 'C1', 'C2', 'D1', 'D2', 'MG', 'MO', 'KY', 'KY2', 'LU'].forEach(k => { U[k] = g.getUniformLocation(P, k); }); ['tx', 'rw', 'lt', 'ma', 'mb', 'lu'].forEach((k, i) => g.uniform1i(U[k], i)); gl = g; return true;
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
    const mt = mtOn(f) ? f.mt.map((q, i) => num(q, i < 3 ? 1 : 0)) : null, ck = ckOn(f) ? f.ck : null, lt = lutOn(f) ? lutTex(f.lut.id) : 0; v4('MG', mt ? [mt[0], mt[1], mt[2], 1] : [1, 1, 1, 0]); v4('MO', mt ? [mt[3], mt[4], mt[5], 0] : [0, 0, 0, 0]);
    v4('KY', ck ? [ck.rgb[0] / 255, ck.rgb[1] / 255, ck.rgb[2] / 255, 1] : [0, 0, 0, 0]); v4('KY2', ck ? [0.12 + num(ck.t, 35) / 100 * 0.8, num(ck.s, 20) / 100 * 0.6, num(ck.sp, 60) / 100, 0] : [0, 0, 0, 0]); v4('LU', lt ? [clamp(num(f.lut.m, 100), 0, 100) / 100, lt, 1, 0] : [0, 0, 0, 0]);
    gl.uniform4i(U.F, col.length ? 1 : 0, cut.length ? 1 : 0, raw ? 1 : 0, g ? 1 : 0); v4('C1', K(kc)); v4('C2', K2(kc)); v4('D1', K(kd)); v4('D2', K2(kd)); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, 3); return GC;
  }
  /* ---------- LUT: 칸 수 n의 3차원 표를 (n·n)×n 그림 한 장으로 ---------- */
  const LUTS = {}, LIMG = {}; let LUK = '', onLoad = null, srcOf = id => id;
  const BUILT = { warm: ['따뜻한 필름', c => [c[0] * 1.06 + 0.02, c[1] * 1.0 + 0.01, c[2] * 0.86]], cool: ['시원한 아침', c => [c[0] * 0.9, c[1] * 1.0, c[2] * 1.1 + 0.03]], teal: ['청록·주황 (영화)', c => { const y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], w = Math.min(1, Math.max(0, (y - 0.35) * 2)); return [c[0] + (w * 0.1 - (1 - w) * 0.06), c[1] + (w * 0.02 + (1 - w) * 0.03), c[2] + (-w * 0.1 + (1 - w) * 0.08)]; }],
    bw: ['진한 흑백', c => { let y = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; y = y * y * (3 - 2 * y); return [y, y, y]; }], fade: ['바랜 사진', c => c.map((v, i) => 0.08 + v * 0.84 + [0.02, 0.01, -0.02][i])], vivid: ['선명하게', c => { const y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; return c.map(v => y + (v - y) * 1.45); }],
    night: ['밤 장면', c => { const y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; return [y * 0.55 + c[0] * 0.15, y * 0.7 + c[1] * 0.15, y * 0.95 + c[2] * 0.2]; }], gold: ['황금빛', c => [c[0] * 1.08 + 0.03, c[1] * 1.02 + 0.015, c[2] * 0.78]] };
  function bake(f, n) { const D = new Uint8ClampedArray(n * n * n * 4); for (let b = 0; b < n; b++) for (let g = 0; g < n; g++) for (let r = 0; r < n; r++) { const o = f([r / (n - 1), g / (n - 1), b / (n - 1)]), i = (g * n * n + b * n + r) * 4; D[i] = clamp(o[0], 0, 1) * 255 + 0.5; D[i + 1] = clamp(o[1], 0, 1) * 255 + 0.5; D[i + 2] = clamp(o[2], 0, 1) * 255 + 0.5; D[i + 3] = 255; } return { n, D }; }
  /* .cube 글 → 표 (빨강이 가장 빨리 바뀜: 파일의 차례 그대로) */
  function parseCube(txt) { let n = 0; const V = [], mn = [0, 0, 0], mx = [1, 1, 1]; for (const line of String(txt).split(/\r?\n/)) { const l = line.trim(); if (!l || l[0] === '#') continue; const p = l.split(/\s+/); if (/^LUT_3D_SIZE$/i.test(p[0])) n = parseInt(p[1], 10); else if (/^DOMAIN_MIN$/i.test(p[0])) p.slice(1, 4).forEach((v, i) => { mn[i] = +v; }); else if (/^DOMAIN_MAX$/i.test(p[0])) p.slice(1, 4).forEach((v, i) => { mx[i] = +v; }); else if (/^LUT_1D_SIZE$/i.test(p[0])) throw new Error('1D LUT는 쓸 수 없습니다 — 3D .cube를 고르세요'); else if (/^[-+.\deE]/.test(p[0]) && p.length >= 3) V.push(+p[0], +p[1], +p[2]); }
    if (!(n >= 2 && n <= 65) || V.length < n * n * n * 3) throw new Error('.cube 파일을 읽지 못했습니다'); const D = new Uint8ClampedArray(n * n * n * 4); for (let b = 0; b < n; b++) for (let g = 0; g < n; g++) for (let r = 0; r < n; r++) { const s = ((b * n + g) * n + r) * 3, i = (g * n * n + b * n + r) * 4; for (let k = 0; k < 3; k++) D[i + k] = clamp((V[s + k] - mn[k]) / Math.max(1e-6, mx[k] - mn[k]), 0, 1) * 255 + 0.5; D[i + 3] = 255; } return { n, D }; }
  const toPNG = L => { const c = document.createElement('canvas'); c.width = L.n * L.n; c.height = L.n; c.getContext('2d').putImageData(new ImageData(L.D, L.n * L.n, L.n), 0, 0); return c.toDataURL('image/png'); };
  /* id: 'b:warm'(들어 있는 것) 또는 문서의 그림 이름('a:…') → 표. 그림은 처음 한 번 읽어 둠 */
  function lutGet(id) { if (LUTS[id]) return LUTS[id]; if (id.startsWith('b:')) { const b = BUILT[id.slice(2)]; if (!b) return null; return (LUTS[id] = bake(b[1], 17)); } if (LIMG[id]) return null; const im = new Image(); LIMG[id] = im; im.onload = () => { const n = im.naturalHeight, c = document.createElement('canvas'); c.width = n * n; c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); LUTS[id] = { n, D: x.getImageData(0, 0, n * n, n).data }; if (onLoad) onLoad(id); }; im.onerror = () => { LIMG[id] = 'bad'; }; im.src = srcOf(id); return null; }
  const prep = ids => Promise.all([...new Set(ids)].map(id => LUTS[id] || id.startsWith('b:') ? lutGet(id) : new Promise(res => { lutGet(id); const t0 = Date.now(), w = () => LUTS[id] || LIMG[id] === 'bad' || Date.now() - t0 > 8000 ? res() : setTimeout(w, 40); w(); })));
  function lutTex(id) { const L = lutGet(id); if (!L) return 0; if (LUK !== id) { gl.activeTexture(gl.TEXTURE5); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, L.n * L.n, L.n, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(L.D.buffer, L.D.byteOffset, L.D.length)); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); LUK = id; } return L.n; }

  /* ---------- 네 모서리 왜곡: 상자를 네 점(왼위·오른위·오른아래·왼아래)으로 ---------- */
  const WC = document.createElement('canvas'); let wg = null, wp = null, wu = {}, wbad = false;
  function wstart() { if (wg || wbad) return !!wg; const g = WC.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!g) { wbad = true; return false; }
    const fs = '#version 300 es\nprecision highp float;in vec2 v;out vec4 o;uniform sampler2D tx;uniform mat3 Hi;uniform vec4 S;void main(){vec2 p=vec2(v.x*S.x,v.y*S.y)+S.zw;vec3 q=Hi*vec3(p,1.);vec2 u=q.xy/q.z;vec2 sz=vec2(textureSize(tx,0));float e=min(min(u.x,1.-u.x)*sz.x,min(u.y,1.-u.y)*sz.y);if(q.z<=0.||e<-1.){o=vec4(0.);return;}o=texture(tx,u)*clamp(e+.5,0.,1.);}';
    try { const mk = (ty, src) => { const h = g.createShader(ty); g.shaderSource(h, src); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h)); return h; }; wp = g.createProgram(); g.attachShader(wp, mk(g.VERTEX_SHADER, VS)); g.attachShader(wp, mk(g.FRAGMENT_SHADER, fs)); g.bindAttribLocation(wp, 0, 'a'); g.linkProgram(wp); if (!g.getProgramParameter(wp, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(wp)); } catch (er) { console.warn('왜곡을 준비하지 못했습니다', er); wbad = true; return false; }
    const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.useProgram(wp); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); const t = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(([k, v]) => g.texParameteri(g.TEXTURE_2D, k, v));
    wu = { Hi: g.getUniformLocation(wp, 'Hi'), S: g.getUniformLocation(wp, 'S'), tx: g.getUniformLocation(wp, 'tx') }; g.uniform1i(wu.tx, 0); WC.addEventListener('webglcontextlost', e => { e.preventDefault(); wg = null; }); wg = g; return true; }
  /* 단위 네모 → 네 점 (Heckbert) */
  function sq2q(P) { const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = P, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3; let g = 0, h = 0; if (Math.abs(sx) > 1e-9 || Math.abs(sy) > 1e-9) { const d = dx1 * dy2 - dx2 * dy1; g = (sx * dy2 - dx2 * sy) / d; h = (dx1 * sy - sx * dy1) / d; } return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1]; }
  function inv3(m) { const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, D = a * A + b * B + c * C; if (Math.abs(D) < 1e-12) return null; return [A / D, -(b * i - c * h) / D, (b * f - c * e) / D, B / D, (a * i - c * g) / D, -(a * f - c * d) / D, C / D, -(a * h - b * g) / D, (a * e - b * d) / D]; }
  const quad = (cp, w, h) => [[0, 0], [1, 0], [1, 1], [0, 1]].map((q, i) => [(q[0] + num(cp[i * 2], 0)) * w, (q[1] + num(cp[i * 2 + 1], 0)) * h]);
  /* src(w×h 판) → 왜곡한 판과 그 자리(판 안의 x0·y0) */
  function warp(srcC, w, h, cp) { const P = quad(cp, w, h), xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.floor(Math.min(...xs)), y0 = Math.floor(Math.min(...ys)), W = Math.min(8192, Math.ceil(Math.max(...xs)) - x0), H = Math.min(8192, Math.ceil(Math.max(...ys)) - y0); if (!(W >= 1 && H >= 1)) return null; const Hm = inv3(sq2q(P)); if (!Hm || !wstart() || wg.isContextLost()) return null;
    if (WC.width !== W || WC.height !== H) { WC.width = W; WC.height = H; } const g = wg; g.viewport(0, 0, W, H); g.activeTexture(g.TEXTURE0); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, srcC); g.uniformMatrix3fv(wu.Hi, true, new Float32Array(Hm)); g.uniform4f(wu.S, W, H, x0, y0); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3); return { c: WC, x0, y0, W, H }; }

  /* 클립 상자 b에 그림을 그림: paint(x, 상자, 배율, 색을 입히는가). 상자 크기 그대로의 판에 그린 뒤 색·마스크를 입혀 제자리에 */
  function clip(x, b, o, paint) {
    if (!(b.w >= 1) || !(b.h >= 1)) return; const lim = Math.max(1920, x.canvas.width, x.canvas.height) * 1.25, q = Math.min(1, lim / Math.max(b.w, b.h)), w = Math.max(1, Math.round(b.w * q)), h = Math.max(1, Math.round(b.h * q)), M = live(o), two = M.some(m => m.u === 'col') || M.some(m => m.t === 'c' && o.fx);
    const bx = { x: 0, y: 0, w, h }, one = (n, fx) => { const c = cv(n, w, h), y = c.getContext('2d', { willReadFrequently: false }); y.setTransform(1, 0, 0, 1, 0, 0); y.globalAlpha = 1; y.globalCompositeOperation = 'source-over'; y.filter = 'none'; y.clearRect(0, 0, w, h); paint(y, bx, q, fx); return c; };
    const A = one('gA', true), B = two ? one('gB', false) : null, r = run(A, B, w, h, o);
    if (cpOn(o)) { let s9 = r; if (r === GC) { const k = cv('gW', w, h), y = k.getContext('2d'); y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'copy'; y.drawImage(r, 0, 0, w, h, 0, 0, w, h); s9 = k; } const z = warp(s9, w, h, o.cp); if (z) { x.drawImage(z.c, 0, 0, z.W, z.H, b.x + z.x0 / w * b.w, b.y + z.y0 / h * b.h, z.W / w * b.w, z.H / h * b.h); return; } }
    x.drawImage(r, 0, 0, w, h, b.x, b.y, b.w, b.h);
  }
  return { need, layer, clip, run, raster, path, live, isGr, hasW, hasC, tilt, ext, cpOn, quad, BUILT, parseCube, toPNG, lutGet, prep, set onLoad(f) { onLoad = f; }, set src(f) { srcOf = f; }, get ok() { return start(); } };
})();

/* ---------- 비디오 스코프 (파이널컷 Video Scopes): 파형 · RGB 퍼레이드 · 벡터스코프 · 히스토그램 ---------- */
NC.scope = (function () {
  const SW = 256, SH = 144, sc = document.createElement('canvas'); sc.width = SW; sc.height = SH; const sx = sc.getContext('2d', { willReadFrequently: true });
  const Y = [0.2126, 0.7152, 0.0722];
  /* src 그림 → out 판(mode: wave · parade · vec · hist) */
  function draw(src, out, mode) {
    const W = out.width, H = out.height, x = out.getContext('2d'); if (!src || !src.width) return; sx.clearRect(0, 0, SW, SH); sx.drawImage(src, 0, 0, SW, SH); const d = sx.getImageData(0, 0, SW, SH).data;
    x.fillStyle = '#0b0d12'; x.fillRect(0, 0, W, H); const img = x.createImageData(W, H), O = img.data, acc = new Float32Array(W * H * 3), put = (px, py, ch, v) => { if (px < 0 || py < 0 || px >= W || py >= H) return; acc[(py * W + px) * 3 + ch] += v; };
    if (mode === 'hist') { const B = [new Float32Array(256), new Float32Array(256), new Float32Array(256), new Float32Array(256)]; for (let i = 0; i < d.length; i += 4) { B[0][d[i]]++; B[1][d[i + 1]]++; B[2][d[i + 2]]++; B[3][Math.round(Y[0] * d[i] + Y[1] * d[i + 1] + Y[2] * d[i + 2])]++; } const mx = Math.max(...B.map(b => Math.max(...b.slice(2, 254)))) || 1; x.globalCompositeOperation = 'lighter'; ['#e5484d', '#3fbf5f', '#3d7bfd', '#bbbbbb'].forEach((c, k) => { x.fillStyle = c; x.globalAlpha = k === 3 ? 0.35 : 0.55; x.beginPath(); x.moveTo(0, H); for (let i = 0; i < 256; i++) x.lineTo(i / 255 * W, H - Math.min(1, B[k][i] / mx) * (H - 6)); x.lineTo(W, H); x.fill(); }); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; grid(x, W, H, mode); return; }
    for (let j = 0; j < SH; j++) for (let i = 0; i < SW; i++) { const k = (j * SW + i) * 4, r = d[k] / 255, g = d[k + 1] / 255, b = d[k + 2] / 255;
      if (mode === 'wave') { const l = Y[0] * r + Y[1] * g + Y[2] * b, px = Math.floor(i / SW * W), py = Math.round((1 - l) * (H - 9)) + 4; put(px, py, 0, 1); put(px, py, 1, 1); put(px, py, 2, 1); }
      else if (mode === 'parade') { const w3 = W / 3; [r, g, b].forEach((v, c) => put(Math.floor(c * w3 + i / SW * (w3 - 2)), Math.round((1 - v) * (H - 9)) + 4, c, 1)); }
      else { const cb = -0.1146 * r - 0.3854 * g + 0.5 * b, cr = 0.5 * r - 0.4542 * g - 0.0458 * b, R = Math.min(W, H) / 2 - 6; put(Math.round(W / 2 + cb * 2 * R), Math.round(H / 2 - cr * 2 * R), 0, r); put(Math.round(W / 2 + cb * 2 * R), Math.round(H / 2 - cr * 2 * R), 1, g); put(Math.round(W / 2 + cb * 2 * R), Math.round(H / 2 - cr * 2 * R), 2, b); } }
    const gain = mode === 'vec' ? 80 : 62; for (let p = 0; p < W * H; p++) { const a = acc[p * 3], b = acc[p * 3 + 1], c = acc[p * 3 + 2]; if (!(a || b || c)) continue; const f = v => v > 0 ? Math.min(255, 50 + Math.log1p(v) * gain) : 0; if (mode === 'wave') { const v = f(a); O[p * 4] = v * 0.7; O[p * 4 + 1] = v; O[p * 4 + 2] = v * 0.75; } else if (mode === 'parade') { O[p * 4] = f(a) + f(b) * 0.15; O[p * 4 + 1] = f(b) + f(a) * 0.1; O[p * 4 + 2] = f(c) + f(b) * 0.1; } else { const n = Math.max(a, b, c) || 1, v = f(a + b + c); O[p * 4] = v * (0.45 + 0.55 * a / n); O[p * 4 + 1] = v * (0.45 + 0.55 * b / n); O[p * 4 + 2] = v * (0.45 + 0.55 * c / n); } O[p * 4 + 3] = 255; }
    const t = document.createElement('canvas'); t.width = W; t.height = H; t.getContext('2d').putImageData(img, 0, 0); x.globalCompositeOperation = 'lighter'; x.drawImage(t, 0, 0); x.globalCompositeOperation = 'source-over'; grid(x, W, H, mode);
  }
  function grid(x, W, H, mode) {
    x.save(); x.strokeStyle = 'rgba(255,255,255,.16)'; x.fillStyle = 'rgba(255,255,255,.55)'; x.font = '9px sans-serif'; x.lineWidth = 1;
    if (mode === 'vec') { const R = Math.min(W, H) / 2 - 6, cx = W / 2, cy = H / 2; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.moveTo(cx - R, cy); x.lineTo(cx + R, cy); x.moveTo(cx, cy - R); x.lineTo(cx, cy + R); x.stroke();
      [['R', [0.75, 0, 0]], ['Y', [0.75, 0.75, 0]], ['G', [0, 0.75, 0]], ['C', [0, 0.75, 0.75]], ['B', [0, 0, 0.75]], ['M', [0.75, 0, 0.75]]].forEach(([n, [r, g, b]]) => { const cb = -0.1146 * r - 0.3854 * g + 0.5 * b, cr = 0.5 * r - 0.4542 * g - 0.0458 * b, px = cx + cb * 2 * R, py = cy - cr * 2 * R; x.strokeRect(px - 4, py - 4, 8, 8); x.fillText(n, px + 6, py + 3); });
      x.strokeStyle = 'rgba(255,190,140,.45)'; x.beginPath(); x.moveTo(cx, cy); const a = 123 * Math.PI / 180; x.lineTo(cx + Math.cos(Math.PI - a) * R, cy - Math.sin(Math.PI - a) * R); x.stroke(); x.fillStyle = 'rgba(255,190,140,.8)'; x.fillText('피부', cx + Math.cos(Math.PI - a) * R - 22, cy - Math.sin(Math.PI - a) * R + 2); }
    else if (mode !== 'hist') { [0, 25, 50, 75, 100].forEach(v => { const y = Math.round((1 - v / 100) * (H - 9)) + 4.5; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); x.fillText(String(v), 2, y - 2); }); if (mode === 'parade') [1, 2].forEach(i => { x.beginPath(); x.moveTo(W / 3 * i, 0); x.lineTo(W / 3 * i, H); x.stroke(); }); }
    else [0.25, 0.5, 0.75].forEach(v => { x.beginPath(); x.moveTo(v * W, 0); x.lineTo(v * W, H); x.stroke(); });
    x.restore();
  }
  /* 화면 통계 (색 맞추기): 채널마다 평균·퍼짐 */
  function stats(src, alphaMin) { sx.clearRect(0, 0, SW, SH); sx.drawImage(src, 0, 0, SW, SH); const d = sx.getImageData(0, 0, SW, SH).data, S = [0, 0, 0], Q = [0, 0, 0]; let n = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < (alphaMin || 200)) continue; for (let c = 0; c < 3; c++) { const v = d[i + c] / 255; S[c] += v; Q[c] += v * v; } n++; } if (n < 50) return null; return S.map((s, c) => { const m = s / n; return [m, Math.sqrt(Math.max(1e-6, Q[c] / n - m * m))]; }); }
  /* 원래 통계 A를 목표 B에 맞추는 곱·더함 (너무 튀지 않게 묶음) */
  function match(A, B, k) { k = k == null ? 1 : k; const g = [0, 1, 2].map(c => { const v = Math.min(1.8, Math.max(0.55, B[c][1] / A[c][1])); return 1 + (v - 1) * k; }), o = [0, 1, 2].map(c => (B[c][0] - g[c] * A[c][0]) * k + (1 - k) * 0); return g.map(v => Math.round(v * 1000) / 1000).concat(o.map(v => Math.round(Math.max(-0.4, Math.min(0.4, v)) * 1000) / 1000)); }
  return { draw, stats, match };
})();
