// 꽝 떨어지며 구름이 피어오르는 효과 (12/11 팀장님 「글자 효과 중 꽝 떨어지면서 구름이 피어오르는 효과」)
// 구름 조각은 켄 펄린의 방식(크고 부드러운 덩어리 몇 개 → 잡음 |n(p)|+|n(2p)|/2 … → 대비를 올려 가장자리를 몽글몽글하게)으로 한 번만 그려 두고,
// 움직임은 '처음에 확 퍼졌다가 공기 저항으로 느려지며 위로 피어오름'을 시각만으로 계산 — 미리보기와 저장이 똑같음.
window.NC = window.NC || {};
NC.vsmoke = (function () {
  const rnd = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }, c01 = v => Math.max(0, Math.min(1, v)), ss = (a, b, v) => { const t = c01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  function noise(x, y, s) { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (i, j) => rnd(X + i + s * 17.3, Y + j + s * 5.7), p = h(0, 0), q = h(1, 0), r = h(0, 1), t = h(1, 1); return p + (q - p) * a + (r - p) * b + (p - q - r + t) * a * b; }
  const turb = (x, y, s) => { let v = 0, k = 1; for (let o = 0; o < 3; o++) { const n = noise(x, y, s + o) * 2 - 1; v += Math.sqrt(n * n + 0.012) * k; const q = x * 1.62 - y * 1.22 + 3.1; y = x * 1.22 + y * 1.62 + 1.7; x = q; k *= 0.42; } return v / 1.6; };
  const N = 6, ST = 4, S = 224; const SP = {}; let BASE = null;
  /* 색 두 가지: 흰 구름(진한 글자용) · 잿빛 연기(밝은 글자가 묻히지 않게) */
  const TONE = { white: [[146, 156, 182], [255, 255, 255]], dust: [[74, 82, 108], [204, 210, 224]] };
  function base() {
    if (BASE) return BASE; BASE = [];
    for (let v = 0; v < N; v++) {
      const B = [[0.5, 0.52, 0.27, 1]]; for (let i = 0; i < 6; i++) { const a = (i + rnd(v, i) * 0.8) / 6 * 6.2832, r = 0.13 + 0.08 * rnd(v, i + 20); B.push([0.5 + Math.cos(a) * r, 0.52 + Math.sin(a) * r * 0.85, 0.13 + 0.07 * rnd(v, i + 40), 0.75]); }
      const D = new Float32Array(S * S), K = new Float32Array(S * S);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const px = 0.5 + (x / S - 0.5) * 1.22, py = 0.5 + (y / S - 0.5) * 1.22, wx = px + (noise(px * 4, py * 4, v + 50) - 0.5) * 0.16 + (noise(px * 11, py * 11, v + 55) - 0.5) * 0.03, wy = py + (noise(px * 4, py * 4, v + 80) - 0.5) * 0.16 + (noise(px * 11, py * 11, v + 85) - 0.5) * 0.03; let g = 0;
        for (const b of B) { const q = ((wx - b[0]) * (wx - b[0]) + (wy - b[1]) * (wy - b[1])) / (b[2] * b[2]); if (q < 2.2) { const z = b[3] * Math.pow(1 - q / 2.2, 2); g = g + z - g * z; } }
        D[y * S + x] = g <= 0.01 ? -1 : g * 1.05 + (turb(wx * 4.2, wy * 4.2, v * 9 + 1) - 0.42) * 0.6; K[y * S + x] = noise(wx * 6, wy * 6, v + 120) * 0.6 + noise(px * 13, py * 13, v + 140) * 0.4; }
      const L = new Float32Array(S * S), at = (x, y) => Math.max(0, D[Math.max(0, Math.min(S - 1, y)) * S + Math.max(0, Math.min(S - 1, x))]), o = 8;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { if (D[y * S + x] < -0.3) continue; const gx = (at(x + o, y) - at(x - o, y)) * 1.7, gy = (at(x, y + o) - at(x, y - o)) * 1.7, f = (at(x + 3, y + 3) - at(x - 3, y - 3)) * 0.2; L[y * S + x] = c01(0.62 + gx * 0.2 + gy * 0.4 + f - (y / S - 0.5) * 0.55); }
      BASE.push({ D, L, K });
    }
    return BASE;
  }
  function sprites(tone) {
    if (SP[tone]) return SP[tone]; const [c0, c1] = TONE[tone], out = base().map(({ D, L, K }) => { const row = [];
      for (let s = 0; s < ST; s++) { const c = document.createElement('canvas'); c.width = c.height = S; const x2 = c.getContext('2d'), im = x2.createImageData(S, S);
        for (let i = 0; i < S * S; i++) { const th = 0.06 + s * 0.08 + K[i] * s * 0.17, a = ss(th, th + 0.74, D[i]); if (a <= 0.004) continue; const x = i % S, y = (i - x) / S, e = Math.min(x, y, S - 1 - x, S - 1 - y) / S, k = L[i], j = i * 4; for (let q = 0; q < 3; q++) im.data[j + q] = c0[q] + (c1[q] - c0[q]) * k; im.data[j + 3] = 255 * a * ss(0, 0.1, e); }
        x2.putImageData(im, 0, 0); row.push(c); }
      return row; });
    return (SP[tone] = out);
  }
  /* 구름 조각 하나: age 0 → 1 동안 가장자리부터 뜯겨 사라짐 */
  function puff(x, P, X, Y, R, age, seed, al, rot) {
    if (age >= 1 || al <= 0.01 || R < 1) return; const row = P[Math.floor(rnd(seed, 1) * N) % N], f = c01((age - 0.15) / 0.85) * (ST - 1), i = Math.min(ST - 1, Math.floor(f)), k = f - i, A = al * (1 - ss(0.4, 1, age)), g = x.globalAlpha, d = R * 3.25;
    x.save(); x.translate(X, Y); x.rotate(rot); x.globalAlpha = g * A * (1 - k * 0.6); x.drawImage(row[i], -d / 2, -d / 2, d, d); if (k > 0.02 && i < ST - 1) { x.globalAlpha = g * A * k; x.drawImage(row[i + 1], -d / 2, -d / 2, d, d); } x.restore();
  }
  const LIFE = 3.1;
  /* 바닥에 부딪힌 순간부터 tau초의 구름. b = {x, y, w, h} 글자 상자, side = 'back'(글자 뒤) · 'front'(글자 앞), o = { seed, n: 양(0~1), H: 화면 높이, tone } */
  function burst(x, b, tau, side, o) {
    if (tau < 0 || tau > LIFE) return; const n = o.n || 1, H = o.H, sd = o.seed || 1, P = sprites(o.tone === 'dust' ? 'dust' : 'white'), U = Math.max(Math.min(b.h * 1.15, H * 0.25), n < 1 ? H * 0.05 : H * 0.11), cx = b.x + b.w / 2, gy = b.y + b.h, wide = Math.max(1, b.w / U);
    const R = (i, k) => rnd(sd * 7.7 + i, k), drag = (v, k) => v * (1 - Math.exp(-k * tau)) / k, cnt = (c, lo, hi) => Math.round(Math.max(lo, Math.min(hi, c)) * (n < 1 ? 0.6 : 1));
    const put = (i, q) => { const r = q.R * ((q.r0 || 0.4) + (1 - (q.r0 || 0.4)) * (1 - Math.exp(-9 * tau))) * (1 + 0.3 * tau); puff(x, P, q.x + drag(q.vx, q.k), q.y + drag(q.vy, q.k) - (q.up || 0) * U * tau, r, tau / q.life, sd * 31 + i, c01(tau / 0.03) * q.al, (R(i, 9) - 0.5) * 0.7 + (R(i, 5) - 0.5) * 0.35 * tau); };
    if (side === 'back') {
      const d = Math.round((n < 1 ? 7 : 20)), T = 0.8; if (tau < T) { x.save(); const ga = x.globalAlpha, C = o.tone === 'dust' ? ['#c9cfdb', '#7d8598'] : ['#cfd5e0', '#8d96a8']; for (let i = 0; i < d; i++) { const X = cx + (R(i, 31) - 0.5) * b.w + drag((R(i, 31) - 0.5) * U * (8 + 10 * R(i, 32)), 2.2), Y = gy - U * (2 + 3 * R(i, 33)) * tau + U * 5.4 * tau * tau, r = Math.max(1, U * (0.014 + 0.024 * R(i, 34))) * (1 - tau / T * 0.5); x.globalAlpha = ga * (1 - ss(0.5, 1, tau / T)); x.fillStyle = C[R(i, 35) > 0.5 ? 0 : 1]; x.beginPath(); x.arc(X, Math.min(Y, gy + U * 0.05), r, 0, 6.2832); x.fill(); } x.restore(); }  /* 튀는 부스러기 */
      const h = cnt(wide * 1.1, 3, 8);  /* 옅은 안개 — 구름 사이를 메움 */
      for (let i = 0; i < h; i++) { const f = (i + 0.5) / h - 0.5; put(i, { x: cx + f * b.w, y: gy - U * 0.35, vx: f * U * 5, vy: -U * 1.1, k: 2.6, R: U * (0.95 + 0.4 * R(i, 1)), life: 2.2 + 0.6 * R(i, 4), al: 0.2, up: 0.16 }); }
      const g = cnt(wide * 3 + 10, 12, 30);  /* 바닥을 따라 양옆으로 확 퍼지는 구름 */
      for (let i = 0; i < g; i++) { const s = i % 2 ? 1 : -1, v = R(i, 13), z = U * (0.26 + 0.24 * R(i, 11)) * (1.15 - 0.3 * v); put(100 + i, { x: cx + s * b.w * (0.12 + 0.4 * R(i, 12)), y: gy - z * 0.5, vx: s * U * (1.5 + 7.5 * v), vy: -U * (0.3 + 1.2 * R(i, 14)), k: 4.2, R: z, life: 1.3 + 1.1 * R(i, 15), al: 0.72, up: 0.1 }); }
      const m = cnt(wide * 3.4 + 4, 8, 28);  /* 글자 뒤에서 위로 뭉게뭉게 피어오르는 큰 구름 */
      for (let i = 0; i < m; i++) { const f = (i + R(i, 6)) / m - 0.5, z = U * (0.36 + 0.3 * R(i, 1)); put(200 + i, { x: cx + f * b.w * 1.05, y: gy - z * 0.5, vx: f * U * 3 + (R(i, 2) - 0.5) * U * 1.2, vy: -U * (1 + 2.5 * R(i, 3)) * (1.2 - Math.abs(f)), k: 2.4, R: z, life: 1.8 + 1.2 * R(i, 4), al: 0.78, up: 0.2 + 0.18 * R(i, 7) }); }
    } else {
      const g = cnt(wide * 3 + 3, 6, 24);  /* 글자 앞 아래쪽을 잠깐 덮었다 걷히는 구름 */
      for (let i = 0; i < g; i++) { const f = (i + R(i, 21)) / g - 0.5, z = U * (0.2 + 0.26 * R(i, 22)); put(300 + i, { x: cx + f * b.w * 1.08, y: gy + z * (0.1 + 0.3 * R(i, 26)), vx: f * U * (3 + 5 * R(i, 23)), vy: -U * (0.1 + 0.6 * R(i, 24)), k: 4.2, R: z, life: 0.65 + 0.6 * R(i, 25), al: 0.6, up: 0.05, r0: 0.7 }); }
    }
  }
  /* 글자 그림이 밝은 색인지(구름 색을 고름) */
  function light(cv) { if (cv.__lt != null) return cv.__lt; let r = false; try { const c = document.createElement('canvas'); c.width = 64; c.height = 32; const y = c.getContext('2d'); y.drawImage(cv, 0, 0, 64, 32); const d = y.getImageData(0, 0, 64, 32).data; let a = 0, l = 0; for (let i = 0; i < d.length; i += 4) { const w = d[i + 3]; a += w; l += w * (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114); } r = a > 0 && l / a > 165; } catch (e) {} return (cv.__lt = r); }
  /* 떨어지는 모양: q = 떨어진 정도(0~1), tau = 부딪힌 뒤 초 → 아래에서의 높이 비율(1 = 다 떨어짐), 가로·세로 크기 */
  function pose(q, tau) { if (q < 1) return { up: 1 - q * q, sx: 0.95, sy: 1.08 }; const s = 0.27 * Math.exp(-8.5 * tau) * Math.cos(25 * tau); return { up: 0, sx: 1 + s * 0.6, sy: 1 - s }; }
  /* 화면 흔들림(카메라): 세로로 짧고 세게 */
  function shake(tau) { if (tau < 0 || tau > 0.6) return null; const e = Math.exp(-8 * tau); return { x: 0.35 * e * Math.sin(43 * tau + 1), y: e * Math.cos(52 * tau), e }; }
  return { burst, pose, shake, sprites, light, LIFE };
})();
