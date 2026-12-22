// 움직임 재기: 흔들림 보정 · 움직이는 것 따라가기 (12/22 팀장님 「더 구현하면 좋을 기능 — 정말 유용하거나 편리한 것 최대한」 2묶음)
// 파이널컷의 Stabilization · Object Tracker를 쉬운 말로. 화면은 클립 상자 비율(0~1)로 재고 넣어서, 자르기·확대·위 줄로 옮겨도 그대로 맞음
/* 자료 꼴
   st = { k: 세기 0~100, p: [[원본 초, x, y, 기울기(라디안)], …] }  p = 처음 장면에서 얼마나 밀렸는가(쌓인 흔들림), 상자 비율
   보정 = 부드럽게 다듬은 길 - 원래 길 → 그만큼 화면을 옮기고, 가장자리가 비지 않게 조금 확대 */
window.NC = window.NC || {};
NC.track = (function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* 회색 판: 그림(캔버스)의 상자 영역 → 폭 aw의 밝기 배열 */
  const GC = document.createElement('canvas'), gx = GC.getContext('2d', { willReadFrequently: true });
  function gray(src, b, aw) { const ah = Math.max(8, Math.round(aw * b.h / b.w)); if (GC.width !== aw || GC.height !== ah) { GC.width = aw; GC.height = ah; } gx.clearRect(0, 0, aw, ah); gx.drawImage(src, b.x, b.y, b.w, b.h, 0, 0, aw, ah); const d = gx.getImageData(0, 0, aw, ah).data, g = new Float32Array(aw * ah); for (let i = 0, j = 0; j < g.length; i += 4, j++) g[j] = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114; return { g, w: aw, h: ah }; }
  /* A의 (x,y) 둘레 s×s 조각이 B에서 (x+u, y+v) 중 어디와 가장 닮았나 (±R, 소수점까지) */
  function sad(A, B, x, y, s, u, v) { let d = 0; const w = A.w, w2 = B.w; for (let j = 0; j < s; j++) { let a = (y + j) * w + x, b = (y + v + j) * w2 + x + u; for (let i = 0; i < s; i++) d += Math.abs(A.g[a++] - B.g[b++]); } return d; }
  function find(A, B, x, y, s, R, pu, pv) {
    pu = pu || 0; pv = pv || 0; let best = Infinity, bu = 0, bv = 0; const S = new Map();
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const U = Math.round(pu) + u, V = Math.round(pv) + v; if (x + U < 0 || y + V < 0 || x + U + s > B.w || y + V + s > B.h) continue; const d = sad(A, B, x, y, s, U, V); S.set(U + ',' + V, d); if (d < best) { best = d; bu = U; bv = V; } }
    if (!isFinite(best)) return null; const at = (u, v) => S.get(u + ',' + v), sub = (m, c, p) => (m == null || p == null) ? 0 : clamp((m - p) / (2 * (m - 2 * c + p) || 1), -0.5, 0.5);
    return { u: bu + sub(at(bu - 1, bv), best, at(bu + 1, bv)), v: bv + sub(at(bu, bv - 1), best, at(bu, bv + 1)), e: best / (s * s) };
  }
  const tex = (A, x, y, s) => { let m = 0, q = 0; for (let j = 0; j < s; j += 2) for (let i = 0; i < s; i += 2) { const v = A.g[(y + j) * A.w + x + i]; m += v; q += v * v; } const n = (s / 2) * (s / 2); m /= n; return q / n - m * m; };
  /* 두 판 사이 화면 전체의 움직임: 옮김(px)과 돌림(라디안) */
  function global(A, B) {
    const s = 16, R = Math.round(A.w / 22), mg = R + 2, nx = 6, ny = 4, V = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = Math.round(mg + (A.w - 2 * mg - s) * i / (nx - 1)), y = Math.round(mg + (A.h - 2 * mg - s) * j / (ny - 1)); if (tex(A, x, y, s) < 40) continue; const f = find(A, B, x, y, s, R); if (f && f.e < 40) V.push({ px: x + s / 2 - A.w / 2, py: y + s / 2 - A.h / 2, u: f.u, v: f.v }); }
    if (V.length < 3) return { dx: 0, dy: 0, r: 0, n: V.length };
    const med = a => { const q = a.slice().sort((p, r) => p - r); return q[q.length >> 1]; }, tu = med(V.map(q => q.u)), tv = med(V.map(q => q.v)), I = V.filter(q => Math.hypot(q.u - tu, q.v - tv) < 4);
    let num = 0, den = 0; I.forEach(q => { num += (q.v - tv) * q.px - (q.u - tu) * q.py; den += q.px * q.px + q.py * q.py; }); const r = den ? clamp(num / den, -0.05, 0.05) : 0;
    const mu = I.reduce((s9, q) => s9 + q.u, 0) / I.length, mv = I.reduce((s9, q) => s9 + q.v, 0) / I.length; return { dx: mu, dy: mv, r, n: I.length };
  }
  /* 쌓인 흔들림 길 → 보정 값 (세기에 따라 부드럽게) */
  const CACHE = new WeakMap();
  function plan(st) {
    const k = clamp(Number(st.k == null ? 50 : st.k), 0, 100), hit = CACHE.get(st); if (hit && hit.k === k) return hit; const P = st.p || [], n = P.length, sg = 0.12 + k / 100 * 1.4, C = [];
    for (let i = 0; i < n; i++) { let sw = 0, sx = 0, sy = 0, sr = 0; for (let j = 0; j < n; j++) { const d = (P[j][0] - P[i][0]) / sg; if (d < -3) continue; if (d > 3) break; const wt = Math.exp(-0.5 * d * d); sw += wt; sx += wt * P[j][1]; sy += wt * P[j][2]; sr += wt * P[j][3]; } C.push([P[i][0], k ? sx / sw - P[i][1] : 0, k ? sy / sw - P[i][2] : 0, k ? sr / sw - P[i][3] : 0]); }
    let z = 1; C.forEach(c => { z = Math.max(z, 1 + 2 * Math.max(Math.abs(c[1]), Math.abs(c[2])) + Math.abs(c[3]) * 1.2); }); const q = { k, C, z: st.z ? clamp(Number(st.z), 1, 1.5) : Math.min(1.35, z) }; CACHE.set(st, q); return q;
  }
  /* 원본 t초의 보정: { dx, dy (상자 비율), r (라디안), z (확대) } */
  function off(st, t) {
    if (!st || !st.p || st.p.length < 2 || st.off) return null; const q = plan(st), C = q.C, n = C.length; let i = 0; if (t <= C[0][0]) i = 0; else if (t >= C[n - 1][0]) i = n - 2; else { let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (C[m][0] <= t) lo = m; else hi = m; } i = lo; }
    const a = C[i], b = C[i + 1], u = clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1); return { dx: a[1] + (b[1] - a[1]) * u, dy: a[2] + (b[2] - a[2]) * u, r: a[3] + (b[3] - a[3]) * u, z: q.z };
  }
  /* 한 점 따라가기: 판 A의 (x,y) 둘레(반지름 rr)를 B에서 찾음. 놓치면 null */
  function point(A, B, x, y, rr, pu, pv, tpl) {
    const s = Math.max(8, Math.min(48, Math.round(rr * 2))), x0 = Math.round(x - s / 2), y0 = Math.round(y - s / 2); if (x0 < 1 || y0 < 1 || x0 + s > B.w - 1 || y0 + s > B.h - 1) return null; const R = Math.max(6, Math.round(s * 0.6) + Math.round(Math.hypot(pu || 0, pv || 0))), T = tpl || A;
    const f = find(T, B, tpl ? 0 : x0, tpl ? 0 : y0, s, R, (tpl ? x0 : 0) + (pu || 0), (tpl ? y0 : 0) + (pv || 0)); if (!f) return null; const u = tpl ? f.u - x0 : f.u, v = tpl ? f.v - y0 : f.v; return { x: x + u, y: y + v, e: f.e, s };
  }
  /* 조각 떼기 (따라가기의 본보기) */
  function patch(A, x, y, s) { const x0 = Math.round(x - s / 2), y0 = Math.round(y - s / 2), g = new Float32Array(s * s); for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) g[j * s + i] = A.g[clamp(y0 + j, 0, A.h - 1) * A.w + clamp(x0 + i, 0, A.w - 1)]; return { g, w: s, h: s }; }
  function blend(T, A, x, y, k) { const N = patch(A, x, y, T.w); for (let i = 0; i < T.g.length; i++) T.g[i] = T.g[i] * (1 - k) + N.g[i] * k; return T; }
  return { gray, global, plan, off, point, patch, blend, find };
})();
