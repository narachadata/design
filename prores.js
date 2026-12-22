/* ProRes 화면 풀기 (12/22 팀장님 「파이널컷 원본(.mov)을 연결했는데 영상이 안 보여」)
   크롬·엣지는 애플 ProRes 화면을 풀지 못함(소리만 나옴). 그래서 여기서 직접 풂 — 일하는 창(Worker)에서 돌림.
   ProRes 422(Proxy·LT·422·HQ)·4444(투명도는 버림), 순차·비월(interlaced) 모두. ProRes RAW는 안 됨.
   받는 것: { id, buf(ArrayBuffer: 한 장), half(true면 가로·세로 절반으로 — 미리보기 복사본용) }
   돌려주는 것: { id, w, h, data(ArrayBuffer: I420 8비트, 가로 w·세로 h) } 또는 { id, err } */
(function () {
  const DC_CB = [0x04, 0x28, 0x28, 0x4D, 0x4D, 0x70, 0x70], FIRST_DC_CB = 0xB8;
  const RUN_CB = [0x06, 0x06, 0x05, 0x05, 0x04, 0x29, 0x29, 0x29, 0x29, 0x28, 0x28, 0x28, 0x28, 0x28, 0x28, 0x4C];
  const LEV_CB = [0x04, 0x0A, 0x05, 0x06, 0x04, 0x28, 0x28, 0x28, 0x28, 0x4C];
  const SCAN_P = [0, 1, 8, 9, 2, 3, 10, 11, 16, 17, 24, 25, 18, 19, 26, 27, 4, 5, 12, 20, 13, 6, 7, 14, 21, 28, 29, 22, 15, 23, 30, 31, 32, 33, 40, 48, 41, 34, 35, 42, 49, 56, 57, 50, 43, 36, 37, 44, 51, 58, 59, 52, 45, 38, 39, 46, 53, 60, 61, 54, 47, 55, 62, 63];
  const SCAN_I = [0, 8, 1, 9, 16, 24, 17, 25, 2, 10, 3, 11, 18, 26, 19, 27, 32, 40, 33, 34, 41, 48, 56, 49, 42, 35, 43, 50, 57, 58, 51, 59, 4, 12, 5, 6, 13, 20, 28, 21, 14, 7, 15, 22, 29, 36, 44, 37, 30, 23, 31, 38, 45, 52, 60, 53, 46, 39, 47, 54, 61, 62, 55, 63];
  /* 8점 IDCT 표 (정규직교) */
  const C8 = new Float32Array(64); for (let k = 0; k < 8; k++) for (let n = 0; n < 8; n++) C8[k * 8 + n] = (k ? 0.5 : Math.SQRT1_2 / 2) * Math.cos((2 * n + 1) * k * Math.PI / 16);
  /* 4점(절반 크기): 낮은 4×4 계수만으로 4×4 그림 — 8점 결과를 2칸씩 평균낸 것과 거의 같음 */
  const C4 = new Float32Array(32); for (let k = 0; k < 4; k++) for (let n = 0; n < 4; n++) C4[k * 4 + n] = (C8[k * 8 + 2 * n] + C8[k * 8 + 2 * n + 1]) / 2;
  const SCALE = 1 / 4, BIAS = 512;  /* 계수·양자화 행렬·양자화 크기를 곱한 뒤 IDCT, 그리고 /4 + 512 (10비트) */

  let u = null, pos = 0, end = 0;  /* 비트 읽기 */
  const peek = () => { const i = pos >>> 3, s = pos & 7, w = ((u[i] << 24) | (u[i + 1] << 16) | (u[i + 2] << 8) | u[i + 3]) >>> 0; return s ? ((w << s) | (u[i + 4] >>> (8 - s))) >>> 0 : w; };
  function cw(cb) {
    const b = peek(), sw = cb & 3, ro = cb >> 5, eo = (cb >> 2) & 7, q = Math.clz32(b);
    if (q > sw) { const n = eo - sw + (q << 1); if (n > 31) throw new Error('bad'); const v = (b >>> (32 - n)) - (1 << eo) + ((sw + 1) << ro); pos += n; return v; }
    if (ro) { pos += q + 1; const v = (q << ro) + (peek() >>> (32 - ro)); pos += ro; return v; }
    pos += q + 1; return q;
  }
  function dcs(out, nb) {
    let code = cw(FIRST_DC_CB), prev = (code >> 1) ^ -(code & 1), sign = 0; out[0] = prev; code = 5;
    for (let i = 1; i < nb; i++) { code = cw(DC_CB[code < 6 ? code : 6]); if (code) sign ^= -(code & 1); else sign = 0; prev += (((code + 1) >> 1) ^ sign) - sign; out[i << 6] = prev; }
  }
  function acs(out, nb, scan) {
    const lg = 31 - Math.clz32(nb), mask = nb - 1, maxc = 64 << lg; let run = 4, lev = 2, p = mask;
    for (;;) {
      const left = end - pos; if (left <= 0 || (left < 32 && !(peek() >>> (32 - left)))) break;
      run = cw(RUN_CB[run < 15 ? run : 15]); p += run + 1; if (p >= maxc) throw new Error('bad');
      lev = cw(LEV_CB[lev < 9 ? lev : 9]) + 1; const sg = peek() >>> 31; pos++;
      out[((p & mask) << 6) + scan[p >>> lg]] = sg ? -lev : lev;
    }
  }
  const T = new Float32Array(64), Q = new Float32Array(8);
  /* 한 덩이(8×8 계수) → dst에 (half면 4×4). 0인 줄·칸은 건너뜀(Proxy는 대부분 0) */
  function idct(blk, o, qm, qs, dst, d0, ds, half) {
    const N = half ? 4 : 8, C = half ? C4 : C8, K = SCALE; let rm = -1;
    for (let y = 0; y < N; y++) {
      const r = o + y * 8, t = y * 8; let cm = -1; for (let x = 0; x < N; x++) if (blk[r + x]) cm = x;
      if (cm < 0) { for (let n = 0; n < N; n++) T[t + n] = 0; continue; } rm = y;
      for (let k = 0; k <= cm; k++) Q[k] = blk[r + k] * qm[t + k] * qs;
      if (!cm) { const v = Q[0] * C[0]; for (let n = 0; n < N; n++) T[t + n] = v; continue; }
      for (let n = 0; n < N; n++) { let s = 0; for (let k = 0; k <= cm; k++) s += Q[k] * C[k * N + n]; T[t + n] = s; }
    }
    if (rm <= 0) {  /* 위 한 줄만: 세로로는 같은 값 */
      for (let x = 0; x < N; x++) { let v = rm < 0 ? BIAS : Math.round(T[x] * C[0] * K) + BIAS; v = v < 4 ? 4 : v > 1019 ? 1019 : v; for (let n = 0; n < N; n++) dst[d0 + n * ds + x] = v; } return;
    }
    for (let x = 0; x < N; x++) for (let n = 0; n < N; n++) {
      let s = 0; for (let k = 0; k <= rm; k++) s += T[k * 8 + x] * C[k * N + n];
      let v = Math.round(s * K) + BIAS; v = v < 4 ? 4 : v > 1019 ? 1019 : v; dst[d0 + n * ds + x] = v;
    }
  }
  let blk = new Int32Array(64 * 32);
  /* 한 장 → 10비트 평면들 Y, Cb, Cr. half: 가로·세로 절반 (순차는 4점 IDCT, 비월은 첫 칸만 풀고 가로를 나중에 절반) */
  function frame(buf, half) {
    const U8 = new Uint8Array(buf), dv = new DataView(buf); let o = 0;
    if (U8.length >= 8 && U8[4] === 0x69 && U8[5] === 0x63 && U8[6] === 0x70 && U8[7] === 0x66) o = 8;  /* 'icpf' */
    const hs = dv.getUint16(o), W = dv.getUint16(o + 8), H = dv.getUint16(o + 10), b12 = U8[o + 12], cf = b12 >> 6, ft = (b12 >> 2) & 3, fl = U8[o + 19];
    if (!W || !H) throw new Error('ProRes 머리 읽기 실패');
    const qmL = new Float32Array(64).fill(4), qmC = new Float32Array(64).fill(4); let q = o + 20;
    if (fl & 2) { for (let i = 0; i < 64; i++) qmL[i] = U8[q + i]; q += 64; }
    if (fl & 1) { for (let i = 0; i < 64; i++) qmC[i] = U8[q + i]; q += 64; } else if (fl & 2) qmC.set(qmL);
    const c444 = cf === 3, hd = half && !ft ? 1 : 0, one = !!(half && ft), mbw = (W + 15) >> 4, mbh = ft ? (H + 31) >> 5 : (H + 15) >> 4;
    const step = ft && !half ? 2 : 1, PW = (mbw * 16) >> hd, CW = c444 ? PW : PW >> 1, PH = ((mbh * 16) >> hd) * step;
    const Y = new Uint16Array(PW * PH), Cb = new Uint16Array(CW * PH), Cr = new Uint16Array(CW * PH), scan = ft ? SCAN_I : SCAN_P, B = 8 >> hd;
    let p = o + hs;
    for (let f = 0; f < (ft ? 2 : 1); f++) {
      const top = ft ? (f === 0) === (ft === 1) : true, lo = step === 2 && !top ? 1 : 0, phs = U8[p] >> 3, psz = dv.getUint32(p + 1), lw = U8[p + 7] >> 4;
      let nsl = dv.getUint16(p + 5); if (!nsl) { nsl = 0; for (let r = 0; r < mbh; r++) { let x = 0, c = 1 << lw; while (x < mbw) { while (mbw - x < c) c >>= 1; x += c; nsl++; } } }
      const put = (P, PWd, dx, fy, ob, qm, qs) => idct(blk, ob, qm, qs, P, (fy * step + lo) * PWd + dx, PWd * step, !!hd);
      let idx = p + phs, dat = idx + nsl * 2, mx = 0, my = 0, smc = 1 << lw;
      for (let s = 0; s < nsl; s++) {
        const ssz = dv.getUint16(idx + s * 2), sp = dat; dat += ssz;
        while (mbw - mx < smc) smc >>= 1; const cnt = smc, x0 = mx, y0 = my; mx += smc; if (mx === mbw) { smc = 1 << lw; mx = 0; my++; }
        try {
          const shs = U8[sp] >> 3; let qs = U8[sp + 1]; qs = qs < 1 ? 1 : qs > 224 ? 224 : qs; qs = qs > 128 ? (qs - 96) << 2 : qs;
          const ys = dv.getUint16(sp + 2), us = dv.getUint16(sp + 4), vs = shs > 7 ? dv.getUint16(sp + 6) : ssz - ys - us - shs;
          const lb = cnt << 2, cb = cnt << (c444 ? 2 : 1), need = Math.max(lb, cb) * 64; if (blk.length < need) blk = new Int32Array(need);
          u = U8; const fy0 = (y0 * 16) >> hd;
          blk.fill(0, 0, lb * 64); pos = (sp + shs) * 8; end = (sp + shs + ys) * 8; dcs(blk, lb); acs(blk, lb, scan);
          for (let m = 0; m < cnt; m++) { const bx = ((x0 + m) * 16) >> hd; for (let k = 0; k < 4; k++) put(Y, PW, bx + (k & 1) * B, fy0 + (k >> 1) * B, m * 256 + k * 64, qmL, qs); }
          for (let c = 0; c < 2; c++) {
            const off = sp + shs + ys + (c ? us : 0), sz = c ? vs : us, P = c ? Cr : Cb; blk.fill(0, 0, cb * 64); pos = off * 8; end = (off + sz) * 8; dcs(blk, cb); acs(blk, cb, scan);
            const per = c444 ? 4 : 2;
            for (let m = 0; m < cnt; m++) { const bx = ((x0 + m) * (c444 ? 16 : 8)) >> hd; for (let k = 0; k < per; k++) put(P, CW, bx + (k >> 1) * B, fy0 + (k & 1) * B, (m * per + k) * 64, qmC, qs); }
          }
        } catch (e) { /* 깨진 조각은 그 자리만 비워 둠 */ }
      }
      p += psz; if (one) break;
    }
    return { W: one ? W : W >> hd, H: one ? (H + 1) >> 1 : H >> hd, PW, CW, Y, Cb, Cr, c444, hx: one };
  }
  /* 10비트 4:2:2/4:4:4 → 8비트 I420 */
  function i420(F) {
    if (F.hx) {  /* 비월·절반: 첫 칸(세로 절반)을 가로도 절반으로 */
      const w = (F.W >> 1) & ~1, h = F.H & ~1, cw2 = w >> 1, ch2 = h >> 1, out = new Uint8Array(w * h + cw2 * ch2 * 2);
      for (let y = 0; y < h; y++) { const a = y * F.PW, b = y * w; for (let x = 0; x < w; x++) out[b + x] = (F.Y[a + 2 * x] + F.Y[a + 2 * x + 1] + 4) >> 3; }
      const st = F.c444 ? 4 : 2;
      for (let c = 0; c < 2; c++) { const P = c ? F.Cr : F.Cb, o = w * h + c * cw2 * ch2;
        for (let y = 0; y < ch2; y++) { const a = 2 * y * F.CW, b = a + F.CW, d = o + y * cw2; for (let x = 0; x < cw2; x++) { const i = x * st; out[d + x] = (P[a + i] + P[a + i + 1] + P[b + i] + P[b + i + 1] + 8) >> 4; } } }
      return { w, h, data: out };
    }
    const w = F.W & ~1, h = F.H & ~1, cw2 = w >> 1, ch2 = h >> 1, out = new Uint8Array(w * h + cw2 * ch2 * 2);
    for (let y = 0; y < h; y++) { const a = y * F.PW, b = y * w; for (let x = 0; x < w; x++) out[b + x] = (F.Y[a + x] + 2) >> 2; }
    for (let c = 0; c < 2; c++) { const P = c ? F.Cr : F.Cb, o = w * h + c * cw2 * ch2;
      for (let y = 0; y < ch2; y++) { const a = 2 * y * F.CW, b = a + F.CW, d = o + y * cw2;
        if (F.c444) for (let x = 0; x < cw2; x++) out[d + x] = (P[a + 2 * x] + P[a + 2 * x + 1] + P[b + 2 * x] + P[b + 2 * x + 1] + 8) >> 4;
        else for (let x = 0; x < cw2; x++) out[d + x] = (P[a + x] + P[b + x] + 4) >> 3; } }
    return { w, h, data: out };
  }
  const api = { frame, i420, decode: (buf, half) => i420(frame(buf, half)) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = e => { const { id, buf, half } = e.data; try { const r = api.decode(buf, half); self.postMessage({ id, w: r.w, h: r.h, data: r.data.buffer }, [r.data.buffer]); } catch (er) { self.postMessage({ id, err: String(er && er.message || er) }); } };
  else (self.NC = self.NC || {}).prores = api;
})();
