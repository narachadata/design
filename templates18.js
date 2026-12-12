/* 템플릿 18: 3단 가로 접지 엽서(304×150) 성탄·송년 4종 더 — 2026-12-13 팀장님 「엽서 카드 템플릿 성탄, 송년 템플릿 품위있는 버전, 귀여운 버전 3개 이상 더」
   고급형 2 (겨울밤 은빛 눈꽃 · 송년 촛불 감사) + 귀여운형 2 (라차의 송년 파티 · 눈 오는 날 메리 크리스마스)
   칸: 바깥면 날개 0~100 · 뒷면 100~202 · 앞표지 202~304 / 안쪽면 왼쪽 0~102 · 가운데 102~204 · 오른쪽 204~304 (templates16·17과 같음)
   도구는 templates15.js의 NC.pc. 그림은 mm 눈금 그대로 그린 SVG라 크게 인쇄해도 또렷함 */
(function () {
  if (!window.NC || !NC.pc) return; const { mk, add } = NC.pc;
  const f = n => Math.round(n * 100) / 100, rnd = s => () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const art = (h, x, y, w, ht, body, name) => h.I('data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f(x)} ${f(y)} ${w} ${ht}">${body}</svg>`), x, y, w, ht, { name });
  const LOGO = 'asset:brand-horizontal', LR = 0.192, GB = { font: 'Gowun Batang' }, SIGN = '2026년 12월\n나라차태권도 관장과 지도진 드림';
  const rules = (S, x, y, w, n, gap, col) => Array.from({ length: n }, (_, i) => S('rect', x, y + i * gap, w, 0.22, { fill: col, name: '손글씨 줄' }));
  /* 눈꽃: 여섯 갈래 + 잔가지 */
  const flake = (cx, cy, r, col, sw) => { let d = ''; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, P = (t, s, l) => { const bx = cx + Math.sin(a) * r * t, by = cy - Math.cos(a) * r * t, b2 = a + s * Math.PI / 4; return `M${f(bx)} ${f(by)}L${f(bx + Math.sin(b2) * r * l)} ${f(by - Math.cos(b2) * r * l)}`; };
      d += `M${f(cx)} ${f(cy)}L${f(cx + Math.sin(a) * r)} ${f(cy - Math.cos(a) * r)}` + P(0.42, 1, 0.26) + P(0.42, -1, 0.26) + P(0.7, 1, 0.17) + P(0.7, -1, 0.17); }
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.09)}" fill="${col}"/>`; };
  const flakes = (x, y, w, h, n, seed, col, rmin, rmax) => { const R = rnd(seed); let b = ''; for (let i = 0; i < n; i++) { const r = rmin + R() * (rmax - rmin); b += flake(x + r + R() * (w - 2 * r), y + r + R() * (h - 2 * r), r, col, f(Math.max(0.18, r * 0.09))); } return b; };
  const dots = (x, y, w, h, n, seed, col, rmax) => { const R = rnd(seed); let b = ''; for (let i = 0; i < n; i++) b += `<circle cx="${f(x + R() * w)}" cy="${f(y + R() * h)}" r="${f(0.25 + R() * rmax)}" fill="${col}" opacity="${f(0.5 + R() * 0.5)}"/>`; return b; };
  /* 촛불: 둘레 빛 + 불꽃 + 초 */
  const candle = (cx, base, H, gold, light, body) => { const t = base - H; return `<circle cx="${cx}" cy="${f(t - H * 0.2)}" r="${f(H * 0.78)}" fill="${light}" opacity=".08"/><circle cx="${cx}" cy="${f(t - H * 0.2)}" r="${f(H * 0.5)}" fill="${light}" opacity=".13"/><circle cx="${cx}" cy="${f(t - H * 0.2)}" r="${f(H * 0.27)}" fill="${light}" opacity=".22"/>`
    + `<path d="M${cx} ${f(t - H * 0.42)}C${f(cx + H * 0.1)} ${f(t - H * 0.26)} ${f(cx + H * 0.1)} ${f(t - H * 0.04)} ${cx} ${f(t - H * 0.02)}C${f(cx - H * 0.1)} ${f(t - H * 0.04)} ${f(cx - H * 0.1)} ${f(t - H * 0.26)} ${cx} ${f(t - H * 0.42)}Z" fill="${light}"/><path d="M${cx} ${f(t - H * 0.25)}C${f(cx + H * 0.045)} ${f(t - H * 0.15)} ${f(cx + H * 0.04)} ${f(t - H * 0.05)} ${cx} ${f(t - H * 0.04)}C${f(cx - H * 0.04)} ${f(t - H * 0.05)} ${f(cx - H * 0.045)} ${f(t - H * 0.15)} ${cx} ${f(t - H * 0.25)}Z" fill="#FFFFFF" opacity=".85"/>`
    + `<rect x="${f(cx - 0.18)}" y="${f(t - H * 0.05)}" width=".36" height="${f(H * 0.06)}" fill="${gold}"/><rect x="${f(cx - H * 0.15)}" y="${f(t)}" width="${f(H * 0.3)}" height="${H}" rx="${f(H * 0.02)}" fill="${body}"/><path d="M${f(cx - H * 0.15)} ${f(t + H * 0.06)}q${f(H * 0.05)} ${f(H * 0.05)} ${f(H * 0.08)} 0q${f(H * 0.03)} ${f(H * 0.09)} ${f(H * 0.07)} 0q${f(H * 0.05)} ${f(H * 0.06)} ${f(H * 0.08)} 0" fill="none" stroke="${gold}" stroke-width=".3"/>`
    + `<path d="M${f(cx - H * 0.34)} ${base}h${f(H * 0.68)}l${f(-H * 0.06)} ${f(H * 0.08)}h${f(-H * 0.56)}Z" fill="${gold}"/>`; };
  /* 올리브 잎 가지 (금선) */
  const sprig = (x, y, len, deg, col, k) => { const R = rnd(Math.round(x * 7 + y)); let d = `M0 0Q${f(len * 0.5)} ${f(-len * 0.06)} ${len} 0`; let leaves = ''; for (let i = 1; i <= 6; i++) { const t = i / 7 * len, s = i % 2 ? -1 : 1, l = (4.2 - i * 0.3) * k; leaves += `<path transform="translate(${f(t)} 0) rotate(${f(s * (38 + R() * 10))})" d="M0 0Q${f(l * 0.5)} ${f(-l * 0.3)} ${f(l)} 0Q${f(l * 0.5)} ${f(l * 0.3)} 0 0Z" fill="${col}"/>`; }
    return `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="${d}" fill="none" stroke="${col}" stroke-width=".3"/>${leaves}</g>`; };

  /* ═══ 1. 성탄 · 겨울밤 은빛 눈꽃 (고급) — 남색 앞표지에 큰 눈꽃, 안쪽은 아이보리 + 아래 남색 띠 ═══ */
  {
    const NIGHT = '#1B2945', SILVER = '#E8EEF6', SIL2 = '#AEBBD0', SIL3 = '#8C9BB5', IVORY = '#FBF8F1', INK = '#23211F', INK2 = '#6B665E', GOLD = '#B08D57';
    add({ id: 'pc3-lux-snowflake', name: '3단 엽서 · 겨울밤 은빛 눈꽃 (고급)', noBrand: true, fmt: 'pc3a', w: 304, h: 150, kw: '3단 엽서 접지 카드 비즈하우스 성탄 성탄절 크리스마스 고요한 밤 눈꽃 눈송이 은색 남색 밤 겨울 고급 품위 연말 편지 메일머지 이름', tags: { age: '성인', season: '겨울', occasion: '명절·인사' }, build(uid) { const h = mk(uid), { T, I, S, P } = h; return [P(IVORY, [
      /* 날개 */
      art(h, -2, -2, 102, 154, flakes(4, 6, 92, 28, 5, 3, '#D3DBE7', 1.6, 3.4) + flakes(4, 112, 92, 34, 5, 9, '#D3DBE7', 1.6, 3.4), '흩날리는 눈꽃 (날개)'),
      art(h, 43, 36, 14, 14, flake(50, 43, 6, NIGHT, 0.45), '눈꽃'),
      T('소복이 내린 눈처럼\n고요하고 평안한 밤이\n함께하기를.', 10, 56, 80, 30, { ...GB, size: 12, weight: 700, color: NIGHT, lh: 1.75, name: '날개 글' }),
      /* 뒷면 */
      I(LOGO, 131, 118, 40, 40 * LR, { name: '로고' }),
      T('한 해 동안 보내 주신 믿음에 감사드립니다.', 106, 130, 90, 5, { ...GB, size: 7.5, color: INK2, lh: 1.2, name: '뒷면 글' }),
      /* 앞표지 */
      S('rect', 202, -2, 104, 154, { fill: NIGHT, name: '앞표지 바탕' }),
      art(h, 202, -2, 104, 154, dots(204, 0, 100, 150, 70, 21, SIL3, 0.35) + flakes(206, 4, 96, 22, 4, 5, SIL3, 1.4, 2.6) + flakes(206, 72, 96, 14, 3, 13, SIL3, 1.2, 2.2), '밤하늘 눈'),
      art(h, 219, 16, 68, 68, flake(253, 50, 31, SILVER, 0.8) + `<circle cx="253" cy="50" r="33.5" fill="none" stroke="${SIL3}" stroke-width=".25"/>`, '큰 눈꽃'),
      T('Silent Night', 209, 90, 88, 15, { font: 'Great Vibes', size: 33, color: SILVER, lh: 1, name: '영문 인사' }),
      T('고요한 밤, 기쁜 성탄', 209, 110, 88, 6, { ...GB, size: 10.5, weight: 700, color: '#C9D3E3', ls: 0.12, lh: 1.1, name: '한글 인사' }),
      S('rect', 238, 121.5, 30, 0.25, { fill: SIL3, name: '가는 줄' }),
      T('MERRY CHRISTMAS', 209, 125, 88, 5, { font: 'Cinzel', size: 6.5, color: SIL2, ls: 0.3, lh: 1.1, name: '영문 작은 글' }),
    ], '바깥면'), P(IVORY, [
      S('rect', -2, 136, 308, 16, { fill: NIGHT, name: '아래 남색 띠' }),
      art(h, -2, 136, 308, 16, dots(0, 138, 304, 12, 60, 7, SILVER, 0.3) + flakes(0, 137, 304, 13, 9, 17, SIL2, 1.6, 3), '띠 위 눈'),
      /* 왼쪽 편지 */
      T('{이름} 님께', 14, 19, 74, 7, { ...GB, size: 13, weight: 700, color: NIGHT, align: 'left', lh: 1.15, name: '받는 분' }),
      T('창밖에 눈이 내리면\n도장에 들어서던 작은 발걸음들이\n먼저 떠오릅니다.\n추운 날에도 아이를 보내 주시고\n늘 믿어 주셔서\n진심으로 고맙습니다.', 14, 31, 76, 46, { ...GB, size: 10, lh: 1.8, color: INK, align: 'left', name: '편지글' }),
      T(SIGN, 14, 112, 74, 11, { ...GB, size: 8, weight: 700, color: NIGHT, align: 'left', lh: 1.55, name: '서명' }),
      /* 가운데 */
      art(h, 143, 17, 20, 20, flake(153, 27, 9, NIGHT, 0.5), '눈꽃'),
      T('평안한 성탄', 110, 44, 86, 10, { ...GB, size: 20, weight: 700, color: NIGHT, ls: 0.1, lh: 1.1, name: '성탄 인사' }),
      T('고요한 밤 내리는 눈이\n온 세상을 하얗게 덮듯\n댁에 평안과 기쁨이\n가득 내려앉기를 기원합니다.', 110, 61, 86, 32, { ...GB, size: 10, lh: 1.85, color: INK, name: '축하 글' }),
      S('rect', 143, 100, 20, 0.25, { fill: GOLD, name: '금 줄' }),
      /* 오른쪽 손글씨 */
      T('With Love', 212, 17, 84, 10, { font: 'Great Vibes', size: 20, color: GOLD, lh: 1, name: '손글씨 제목' }),
      ...rules(S, 216, 41, 76, 8, 10, '#CFC7B6'),
    ], '안쪽면')]; } });
  }

  /* ═══ 2. 송년 · 촛불 감사 (고급) — 버건디 앞표지에 금빛 촛불, 안쪽은 금 줄 두 가닥 ═══ */
  {
    const BURG = '#5A1E27', GOLD = '#B08D57', GOLD_T = '#D8BE8C', CREAM = '#EFE6D2', IVORY = '#FBF8F1', INK = '#23211F', INK2 = '#6B665E';
    add({ id: 'pc3-lux-candle', name: '3단 엽서 · 송년 촛불 감사 (고급)', noBrand: true, fmt: 'pc3a', w: 304, h: 150, kw: '3단 엽서 접지 카드 비즈하우스 송년 연말 감사 고마움 촛불 초 금색 버건디 와인 자주 한 해 마무리 학부모 고급 품위 편지 메일머지 이름', tags: { age: '성인', season: '겨울', occasion: '감사' }, build(uid) { const h = mk(uid), { T, I, S, P } = h; return [P(IVORY, [
      /* 날개 */
      art(h, 40, 30, 20, 22, candle(50, 49, 11, GOLD, GOLD_T, CREAM), '작은 촛불'),
      T('한 해의 끝에서\n가장 먼저 떠오르는\n고마운 이름들.', 10, 58, 80, 30, { ...GB, size: 12, weight: 700, color: BURG, lh: 1.75, name: '날개 글' }),
      /* 뒷면 */
      I(LOGO, 131, 118, 40, 40 * LR, { name: '로고' }),
      T('함께해 주신 모든 날에 감사드립니다.', 106, 130, 90, 5, { ...GB, size: 7.5, color: INK2, lh: 1.2, name: '뒷면 글' }),
      /* 앞표지 */
      S('rect', 202, -2, 104, 154, { fill: BURG, name: '앞표지 바탕' }),
      art(h, 212, 4, 82, 88, candle(253, 82, 36, GOLD, GOLD_T, CREAM) + sprig(251, 84, 30, 172, GOLD, 1.1) + sprig(255, 84, 30, 8, GOLD, 1.1), '금빛 촛불'),
      T('Thank You', 209, 94, 88, 15, { font: 'Great Vibes', size: 33, color: GOLD_T, lh: 1, name: '영문 인사' }),
      T('한 해를 밝혀 주셔서 고맙습니다', 209, 114, 88, 6, { ...GB, size: 9.5, weight: 700, color: CREAM, ls: 0.06, lh: 1.1, name: '한글 인사' }),
      T('2026 · THE YEAR END', 209, 125, 88, 5, { font: 'Cinzel', size: 6.2, color: GOLD, ls: 0.3, lh: 1.1, name: '영문 작은 글' }),
    ], '바깥면'), P(IVORY, [
      S('rect', -2, 8, 308, 0.3, { fill: GOLD, name: '위 금 줄' }), S('rect', -2, 9.2, 308, 0.15, { fill: GOLD, name: '위 금 줄 (가는)' }),
      S('rect', -2, 140.6, 308, 0.15, { fill: GOLD, name: '아래 금 줄 (가는)' }), S('rect', -2, 141.6, 308, 0.3, { fill: GOLD, name: '아래 금 줄' }),
      /* 왼쪽 편지 */
      T('{이름} 님께', 14, 19, 74, 7, { ...GB, size: 13, weight: 700, color: BURG, align: 'left', lh: 1.15, name: '받는 분' }),
      T('올 한 해 아이의 곁에서\n함께 응원해 주셔서 고맙습니다.\n작은 발차기 하나에도\n크게 박수 쳐 주신 덕분에\n아이들이 한 뼘 더 자랐습니다.\n그 마음, 오래 기억하겠습니다.', 14, 31, 76, 46, { ...GB, size: 10, lh: 1.8, color: INK, align: 'left', name: '편지글' }),
      T(SIGN, 14, 112, 74, 11, { ...GB, size: 8, weight: 700, color: BURG, align: 'left', lh: 1.55, name: '서명' }),
      /* 가운데 */
      art(h, 141, 14, 24, 26, candle(153, 37, 13, GOLD, GOLD_T, '#E9DCC3'), '촛불'),
      T('감사의 마음을 담아', 108, 45, 90, 9, { ...GB, size: 17, weight: 700, color: BURG, ls: 0.06, lh: 1.1, name: '감사 인사' }),
      T('다가오는 2027년에도\n건강과 웃음이 가득하시기를,\n도장에서 늘 반갑게\n맞이하겠습니다.', 110, 61, 86, 32, { ...GB, size: 10, lh: 1.85, color: INK, name: '새해 글' }),
      art(h, 131, 100, 44, 10, sprig(152, 105, 20, 180, GOLD, 0.8) + sprig(154, 105, 20, 0, GOLD, 0.8), '금 잎 가지'),
      /* 오른쪽 손글씨 */
      T('From the Heart', 212, 17, 84, 10, { font: 'Great Vibes', size: 19, color: GOLD, lh: 1, name: '손글씨 제목' }),
      ...rules(S, 216, 41, 76, 8, 10, '#D9CBB4'),
    ], '안쪽면')]; } });
  }

  /* ── 귀여운형 도구 (templates17과 같은 생김새: Jua 제목 + Gamja Flower 손글씨) ── */
  const INK = '#4A3A34', R2 = v => Math.round(v * 100) / 100;
  const kit = uid => {
    const d = mk(uid), { T, I, S } = d;
    const J = (t, x, y, w, h, size, color, st) => T(t, x, y, w, h, Object.assign({ font: 'Jua', size, color: color || INK, lh: 1.2 }, st));
    const G = (t, x, y, w, h, size, color, st) => T(t, x, y, w, h, Object.assign({ font: 'Gamja Flower', size: Math.round((size + 1) * 10) / 10, color: color || INK, lh: 1.32 }, st));
    const em = (c, x, y, s, st) => I('assets/emoji/emoji_u' + c + '.svg', x, y, s, s, Object.assign({ name: '그림' }, st));
    const box = (x, y, w, h, fill, st) => S('rect', x, y, w, h, Object.assign({ fill }, st));
    const dot = (cx, cy, r, fill, st) => S('ellipse', cx - r, cy - r, r * 2, r * 2, Object.assign({ fill }, st));
    const shade = (cx, y, w) => S('ellipse', cx - w / 2, y - w * 0.07, w, w * 0.14, { fill: '#7C93A5', opacity: 0.25, name: '그림자' });
    /* 라차 그림(assets/racha, 배경 없음): 가운데 cx, 발끝 yb, 키 h, 가로/세로 비 */
    const pen = (file, ratio, cx, yb, h, st) => { const w = h * ratio; return [shade(cx, yb - h * 0.02, w * 0.75), I('assets/racha/' + file + '.webp', R2(cx - w / 2), R2(yb - h), R2(w), R2(h), Object.assign({ name: '라차' }, st))]; };
    const path = (p, x, y, w, h, st) => Object.assign({ id: uid(), type: 'path', d: p, vw: w, vh: h, x, y, w, h, rot: 0, fill: '', stroke: '', strokeW: 0, opacity: 1, name: '' }, st);
    const hill = (x, y, w, h, tops, fill, st) => { const n = tops.length - 1, sx = w / n; let p = `M0 ${tops[0]}`; for (let i = 0; i < n; i++) { const a = R2(sx * i + sx / 2); p += ` C${a} ${tops[i]} ${a} ${tops[i + 1]} ${R2(sx * (i + 1))} ${tops[i + 1]}`; } return path(p + ` L${w} ${h} L0 ${h} Z`, x, y, w, h, Object.assign({ fill, name: '언덕' }, st)); };
    const snow = (x, y, w, h, n, seed, c) => { const r = rnd(seed); return Array.from({ length: n }, () => { const q = 0.6 + r() * 1.1; return dot(R2(x + q + r() * (w - 2 * q)), R2(y + q + r() * (h - 2 * q)), R2(q), c || '#FFFFFF', { opacity: 0.9, name: '눈' }); }); };
    /* 색종이 조각(늘 같은 자리) */
    const confetti = (x, y, w, h, n, seed, cols) => { const r = rnd(seed); return Array.from({ length: n }, (_, i) => { const c = cols[i % cols.length], cx = R2(x + r() * w), cy = R2(y + r() * h); return r() < 0.5 ? dot(cx, cy, R2(0.7 + r() * 0.6), c, { name: '색종이' }) : S('rect', cx, cy, R2(1.2 + r() * 0.8), R2(2.4 + r() * 1.2), { fill: c, radius: 0.4, rot: Math.round(r() * 180), name: '색종이' }); }); };
    const card = (x, y, w, h, st) => box(x, y, w, h, '#FFFFFF', Object.assign({ radius: 5, shadow: true, shC: '#6B5A4E', shA: 0.16, shX: 0, shY: 0.6, shB: 1.2, name: '흰 카드' }, st));
    const lines = (x, y, w, n, gap, c) => Array.from({ length: n }, (_, i) => S('line', x, y + i * gap - 0.5, w, 1, { stroke: c || '#D8B9A8', strokeW: 0.35, dash: '1.2 1.2', name: '적는 줄' }));
    const logo = (cx, y, w) => I(LOGO, R2(cx - w / 2), y, w, R2(w * LR), { name: '나라차 로고' });
    return Object.assign({}, d, { J, G, em, box, dot, pen, hill, snow, confetti, card, lines, logo });
  };
  const L = { align: 'left' }, KSIGN = '나라차태권도 관장님과 사범님들이';
  const KW = ' 3단 엽서 접지 카드 비즈하우스 라차 펭귄 귀여운 어린이 편지 ';
  const put = t => add(Object.assign({}, t, { kw: t.kw + KW, tags: Object.assign({ age: '어린이', season: '겨울', occasion: '명절·인사' }, t.tags) }));

  /* ═══ 3. 송년 · 라차의 송년 파티 (귀여운) ═══ */
  put({ id: 'pc3-cute-party', name: '3단 엽서 · 라차의 송년 파티', fmt: 'pc3a', w: 304, h: 150, kw: '송년 연말 송년회 파티 수고했어 한 해 마무리 색종이 풍선 케이크 새해 다짐 목표', tags: { occasion: '감사' }, build(uid) {
    const k = kit(uid), { J, G, S, P, em, box, pen, hill, confetti, card, lines, logo } = k, PUR = '#7B5BD6', PINK = '#E8577A', MINT = '#2F9C82', YEL = '#FFD866', CF = [PUR, PINK, MINT, '#F2A93B', '#5BA8E8'];
    return [P('#FFF8E7', [
      box(-2, -2, 102, 154, '#ECE4FC', { name: '날개 바탕' }), box(202, -2, 104, 154, YEL, { name: '앞표지 바탕' }),
      ...confetti(4, 44, 92, 58, 14, 3, CF), ...confetti(206, 2, 96, 6, 9, 8, CF), ...confetti(206, 40, 10, 50, 4, 13, CF), ...confetti(104, 4, 94, 20, 8, 5, CF),
      hill(-4, 112, 312, 42, [12, 8, 14, 9, 12, 14, 8, 12], '#FFFFFF'),
      /* 날개 */
      G('쉿! 비밀 파티가 열렸대', 8, 14, 84, 9, 16, INK), J('안을 열어 봐!', 8, 24, 84, 13, 27, PUR),
      em('1f388', 22, 46, 56), em('2b50', 9, 58, 13), em('2b50', 79, 50, 11),
      G('왼쪽 끝을 잡고 활짝!', 8, 129, 84, 8, 15, MINT),
      /* 뒷면 */
      ...pen('demo-boy-trophy', 1030 / 2000, 151, 104, 58), G('올해도 끝까지 해낸 너,\n정말 최고야!', 108, 30, 86, 17, 16, INK), logo(151, 130, 44),
      /* 앞표지 */
      J('2026 송년', 212, 10, 82, 8, 18, PUR), J('수고했어!', 206, 18, 94, 17, 40, PINK),
      ...pen('demo-pair-highfive', 1561 / 1470, 253, 118, 74), em('1f389', 204, 92, 26), em('1f38a', 284, 98, 17),
      J('{이름만}에게', 212, 133, 82, 8, 15, PUR),
    ], '바깥면'), P('#FFF4F7', [
      ...confetti(4, 2, 96, 6, 8, 11, CF), ...confetti(106, 38, 96, 8, 8, 17, CF), ...confetti(106, 2, 96, 5, 6, 19, CF),
      hill(-4, 100, 312, 54, [22, 16, 26, 12, 14, 22, 12, 18], '#FFE9EF'), hill(-4, 112, 312, 42, [10, 14, 8, 16, 14, 16, 10, 12], '#FFFFFF'),
      /* 왼쪽 편지 */
      J('{이름만+아},\n올해도 정말 수고했어!', 11, 12, 84, 18, 19, PINK, L),
      G('한 해 동안 기합 소리도\n발차기도 쑥쑥 자랐지?\n힘들 때도 포기하지 않은 너를\n사범님들이 꼭 안아 주고 싶어.\n새해에도 신나게 달려 보자!', 11, 34, 84, 42, 16.5, INK, L),
      G(KSIGN, 11, 78, 84, 7, 13, MINT, L),
      em('1f382', 14, 88, 30), em('1f973', 58, 90, 28),
      G('부모님, 한 해 동안 함께 응원해 주셔서\n고맙습니다. 행복한 연말 보내세요.', 11, 125.5, 84, 15, 13, INK, L),
      /* 가운데 */
      J('짝짝짝!', 108, 8, 90, 21, 44, PUR), G('우리가 함께한 2026년, 최고였어!', 106, 30, 94, 8, 15.5, INK),
      ...pen('demo-pair-bow', 1115 / 1261, 153, 134, 86), em('1f389', 106, 106, 24), em('1f38a', 178, 104, 22),
      /* 오른쪽: 새해 다짐 */
      card(212, 10, 85, 131), J('2027 나의 다짐', 218, 15, 73, 8, 15, PUR),
      ...[0, 1, 2].flatMap(i => [S('rect', 219, 30 + i * 14, 5, 5, { fill: '#FFFFFF', stroke: PINK, strokeW: 0.5, radius: 1.2, name: '다짐 칸' }), S('line', 227, 34.5 + i * 14, 63, 1, { stroke: '#D8B9A8', strokeW: 0.35, dash: '1.2 1.2', name: '적는 줄' })]),
      J('사범님께 한마디', 218, 78, 73, 7, 13, MINT), ...lines(219, 96, 71, 5, 8.6),
    ], '안쪽면')];
  } });

  /* ═══ 4. 성탄 · 눈 오는 날 메리 크리스마스 (귀여운) — 안쪽 오른쪽에 「나만의 눈사람 그리기」 ═══ */
  put({ id: 'pc3-cute-snowman', name: '3단 엽서 · 눈 오는 날 메리 크리스마스', fmt: 'pc3a', w: 304, h: 150, kw: '성탄 성탄절 크리스마스 눈 눈사람 겨울 놀이 그리기 색칠 코코아 종 연말', build(uid) {
    const k = kit(uid), { J, G, I, S, P, em, box, pen, hill, snow, card, lines, logo } = k, RED = '#D8453F', GREEN = '#2F7D5B', BLUE = '#2F5E8C', SKY = '#BFE3F2';
    return [P('#F3FAFD', [
      box(-2, -2, 102, 154, '#E3F2F8', { name: '날개 바탕' }), box(202, -2, 104, 154, SKY, { name: '앞표지 바탕' }),
      ...snow(4, 4, 92, 100, 18, 4), ...snow(206, 4, 96, 100, 22, 9), ...snow(104, 4, 94, 22, 6, 15, '#CFE6F0'),
      hill(-4, 106, 312, 48, [12, 6, 14, 8, 12, 14, 6, 12], '#FFFFFF'),
      /* 날개 */
      G('밖에 눈이 펑펑 내려!', 8, 14, 84, 9, 16, INK), J('같이 놀자!', 8, 24, 84, 13, 28, RED),
      em('26c4', 24, 50, 52), em('2744', 10, 54, 12), em('2744', 78, 46, 10),
      G('왼쪽 끝을 잡고 활짝!', 8, 129, 84, 8, 15, GREEN),
      /* 뒷면 */
      ...pen('demo-girl-crane', 1240 / 2000, 151, 104, 56), G('추운 날에도 씩씩한 너,\n도장에서 또 만나자!', 108, 30, 86, 17, 16, INK), logo(151, 130, 44),
      /* 앞표지 */
      J('눈 오는 날', 212, 10, 82, 8, 18, BLUE), J('메리 크리스마스', 205, 18, 96, 15, 30, RED),
      ...pen('demo-boy-wave', 1183 / 2000, 236, 118, 70), em('26c4', 252, 66, 46), em('1f9e3', 284, 98, 15), em('2744', 210, 44, 11), em('2744', 286, 40, 13),
      J('{이름만}에게', 212, 133, 82, 8, 15, RED),
    ], '바깥면'), P('#EAF6FB', [
      ...snow(4, 4, 96, 16, 8, 21, '#FFFFFF'), ...snow(104, 36, 96, 40, 12, 25, '#FFFFFF'),
      hill(-4, 96, 312, 58, [24, 18, 28, 12, 14, 22, 12, 18], '#F6FBFD'), hill(-4, 110, 312, 44, [10, 14, 8, 16, 14, 16, 10, 12], '#FFFFFF'),
      /* 왼쪽 편지 */
      J('{이름만+아},\n메리 크리스마스!', 11, 12, 84, 18, 20, RED, L),
      G('하얀 눈처럼 깨끗한 마음으로\n한 해 동안 열심히 수련한 너!\n추운 날에도 씩씩하게 와 줘서\n정말 고마워.\n따뜻하고 즐거운 성탄 보내렴.', 11, 34, 84, 42, 16.5, INK, L),
      G(KSIGN, 11, 78, 84, 7, 13, GREEN, L),
      em('2615', 16, 90, 26), em('1f514', 56, 90, 24),
      G('부모님, 올 한 해 믿고 맡겨 주셔서\n고맙습니다. 따뜻한 성탄 보내세요.', 11, 125.5, 84, 15, 13, INK, L),
      /* 가운데 */
      J('눈사람 만들기 대회!', 106, 9, 94, 14, 26, BLUE), G('라차는 눈사람을 다섯 개나 만들었대', 106, 25, 94, 8, 15, INK),
      ...pen('demo-boy-trophy', 1030 / 2000, 134, 132, 80), em('26c4', 150, 78, 50), em('2744', 112, 44, 11), em('2744', 184, 52, 12),
      /* 오른쪽: 그리기 칸 */
      card(212, 10, 85, 131), J('나만의 눈사람을 그려 봐!', 215, 15, 79, 8, 13.5, RED),
      S('rect', 219, 28, 71, 74, { fill: '#F7FBFD', stroke: '#9CC7DA', strokeW: 0.4, dash: '1.5 1.5', radius: 3, name: '그리기 칸' }),
      J('눈사람 이름', 218, 108, 73, 7, 12, GREEN), ...lines(219, 126, 71, 2, 8.6),
    ], '안쪽면')];
  } });
})();
