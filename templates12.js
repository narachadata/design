/* 템플릿 12: 현수막 2차 19종 — 2026-12-07 관장님 「올려 준 느낌(남색·금 빛줄기·전통 문양 모서리)인데 도복 그림 대신 나라차 로고·시범단 로고,
   트렌디하고 품위 있는 현수막을 많이, 인성 라차 캐릭터로 파스텔 톤의 따뜻한 현수막도」
   디자인 검토(옥외 광고·브랜드·아동 일러스트 관점):
   · 남색·금 — 금은 「금속 띠」 그라데이션 하나(글자·로고·선 모두 같은 금), 빛줄기·반짝이는 양옆에만, 가운데 글 둘레는 비움
   · 품위형 — 흑백+짙은 금 한 점 / 검정 럭셔리 / 한지와 먹·인주 / 남보라 그라데이션 / 버건디와 금 / 흰 바탕 남색 이중 테. 색은 바탕 하나 + 둘까지
   · 라차 파스텔 — 캘린더 「극기」 라차(assets/virtue/kg-*, 투명 바탕)를 크게 한두 마리, 바탕은 파스텔 한 색 + 같은 계열 동그라미, 제목 주아체·따뜻한 갈색·코랄
   · 캐릭터 원본이 1000px 안팎이라 큰 현수막에서도 높이 60cm 안쪽(약 45ppi 이상)으로
   · 로고: 금색 로고 요소(assets/logo/*gold*) — 어두운 바탕은 금색, 흰·한지 바탕은 짙은 금색 */
window.NC = window.NC || {};
(function () {
  if (!NC.tpl || !NC.tpl.list) return;
  const NAVY = '#14204A', NAVY_D = '#0D1534', GOLD = '#D9B864', GOLD_L = '#F7E6AE', GOLD_D = '#B8893A', WHITE = '#ffffff', INK = '#1B1B1B', HANJI = '#F4EEE1', SEAL = '#A8342F';
  const GT = { fillType: 'gradient', g1: GOLD_L, g2: GOLD_D, gAngle: 180 };   /* 금속 금 글자 (위 밝고 아래 짙게) */
  const PT = mm => Math.round(mm / 0.3528);
  const H = uid => ({
    T: (text, x, y, w, h, st) => Object.assign({ id: uid(), type: 'text', text, x, y, w, h, rot: 0, font: 'Pretendard', size: 12, weight: 700, italic: false, color: INK, align: 'center', lh: 1.2, ls: 0, strokeW: 0, strokeC: WHITE, shadow: false, shC: '#000000', shA: 0.25, shX: 0.6, shY: 0.7, shB: 0.4, bg: '', pad: 0, opacity: 1, valign: 'top', name: '' }, st),
    I: (ref, x, y, w, h, st) => Object.assign({ id: uid(), type: 'image', src: ref, x, y, w, h, rot: 0, fit: 'contain', pos: '50% 50%', flip: false, radius: 0, opacity: 1, name: '' }, st),
    S: (kind, x, y, w, h, st) => Object.assign({ id: uid(), type: 'shape', kind, x, y, w, h, rot: 0, fill: '', stroke: '', strokeW: 0, radius: 0, opacity: 1, name: '' }, st),
    P: (bg, els, label) => ({ id: uid(), bg, els, label }),
    E: (id, x, y, w, h, st) => { const it = NC.elems && NC.elems.get(id); if (!it) return []; const sx = w / it.w, sy = h / it.h, k = Math.min(sx, sy);
      return it.make(uid).map(e => Object.assign(e, { x: x + e.x * sx, y: y + e.y * sy, w: e.w * sx, h: e.h * sy }, e.type === 'text' ? { size: Math.round(e.size * k * 10) / 10 } : {}, st || {})); },
  });
  const HL = (T, text, x, y, w, h, em, st) => T(text, x, y, w, h, Object.assign({ size: PT(em), fitText: true, fitMax: PT(em), sizing: 'fixed', valign: 'middle', lh: 1.05 }, st));
  /* 로고 (요소와 같은 파일) — 비율: 가로 566.93:109.25 · 세로 216:183 · 한글 387.5:195.5 · 육각 299:345 · 시범단 1201:1387 */
  const LG = { hor: ['assets/logo/naracha-gold-horizontal.svg', 5.189], since: ['assets/logo/naracha-gold-since.svg', 1.180], kor: ['assets/logo/naracha-gold-korean.svg', 1.982], hex: ['assets/logo/naracha-gold-hex.svg', 0.867], demo: ['assets/logo/demo-team-hex-gold.webp', 0.866],
    horD: ['assets/logo/naracha-gold-horizontal-deep.svg', 5.189], sinceD: ['assets/logo/naracha-gold-since-deep.svg', 1.180], hexD: ['assets/logo/naracha-gold-hex-deep.svg', 0.867], demoD: ['assets/logo/demo-team-hex-gold-deep.webp', 0.866],
    color: ['asset:brand-horizontal', 5.189], colorSince: ['asset:brand-since', 1.180] };
  const L = (I, k, x, y, h, name) => { const [src, r] = LG[k]; return I(src, x, y, Math.round(h * r * 10) / 10, h, { name: name || (/demo/.test(k) ? '시범단 로고' : '로고') }); };
  const LC = (I, k, cx, y, h, name) => L(I, k, cx - h * LG[k][1] / 2, y, h, name);   /* 가운데 맞춤 */
  /* 전통 뇌문(번개무늬) 모서리 — 12칸 격자의 선분을 가는 사각형으로 (인쇄·내보내기 어디서나 같은 모양) */
  const KEY = [[0, 0, 14, 0], [0, 0, 0, 14], [1.7, 1.7, 11.5, 1.7], [1.7, 1.7, 1.7, 11.5], [3.4, 3.4, 9.8, 3.4], [9.8, 3.4, 9.8, 6.6], [9.8, 6.6, 6.6, 6.6], [6.6, 6.6, 6.6, 5], [6.6, 5, 8.2, 5], [3.4, 3.4, 3.4, 9.8], [3.4, 9.8, 6.6, 9.8], [6.6, 9.8, 6.6, 6.6], [5, 6.6, 5, 8.2], [5, 8.2, 5, 8.2]];
  const corner = (S, x, y, size, fx, fy, st) => { const u = size / 14, t = Math.max(1.2, u * 0.42);
    return KEY.filter(s => s[0] !== s[2] || s[1] !== s[3]).map(([x1, y1, x2, y2]) => { const X1 = fx ? 14 - x1 : x1, X2 = fx ? 14 - x2 : x2, Y1 = fy ? 14 - y1 : y1, Y2 = fy ? 14 - y2 : y2;
      const l = Math.min(X1, X2) * u, r = Math.max(X1, X2) * u, tp = Math.min(Y1, Y2) * u, b = Math.max(Y1, Y2) * u;
      return S('rect', x + l - t / 2, y + tp - t / 2, r - l + t, b - tp + t, Object.assign({ fill: GOLD, name: '뇌문 모서리' }, st)); }); };
  const corners4 = (S, W, Hh, m, size, st) => [...corner(S, m, m, size, 0, 0, st), ...corner(S, W - m - size, m, size, 1, 0, st), ...corner(S, m, Hh - m - size, size, 0, 1, st), ...corner(S, W - m - size, Hh - m - size, size, 1, 1, st)];
  /* 금빛 사선 줄기: 바탕색에서 금으로 번지는 가는 띠 */
  const streak = (S, cx, cy, len, th, rot, bg, op) => S('rect', cx - len / 2, cy - th / 2, len, th, { rot, fillType: 'gradient', g1: bg, g2: '#F3D98E', gAngle: 90, opacity: op, name: '빛줄기' });
  /* 반짝이 점 */
  const dots = (S, pts, c, op) => pts.map(([x, y, d]) => S('ellipse', x - d / 2, y - d / 2, d, d, { fill: c || GOLD_L, opacity: op == null ? 0.75 : op, name: '반짝이' }));
  /* 파스텔 동그라미 */
  const blobs = (S, list) => list.map(([x, y, d, c, op]) => S('ellipse', x, y, d, d, { fill: c, opacity: op == null ? 1 : op, name: '파스텔 동그라미' }));
  const KG = n => 'assets/virtue/kg-' + n + '.webp';
  const KGR = { '01-self-respect': 937 / 852, '03-courage': 1024 / 939, '04-passion': 938 / 833, '05-courtesy': 1024 / 902, '06-gratitude': 1024 / 901, '07-patience': 970 / 913, '08-self-control': 1024 / 831, '10-honesty': 957 / 884, '11-service': 957 / 955 };
  ['05-courtesy', '06-gratitude', '08-self-control'].forEach(n => { KGR[n + '-soft'] = KGR[n]; });  /* -soft: 네모 바닥 가장자리를 흐리게 한 판 (현수막 바탕에 자연스럽게) */
  /* 앱 「인쇄 점검」(현수막 45ppi 미만 경고)에 걸리지 않게: 원본 가로 픽셀로 46ppi가 되는 크기까지만 키우고, 발끝(아래 가운데)은 그 자리에 */
  const PXW = { '01-self-respect': 937, '03-courage': 1024, '04-passion': 938, '05-courtesy': 1024, '06-gratitude': 1024, '07-patience': 970, '08-self-control': 1024, '10-honesty': 957, '11-service': 957 };
  const fitPpi = (pxw, r, x, y, h) => { const w0 = h * r, w = Math.min(w0, pxw * 25.4 / 46), h2 = w / r; return [Math.round((x + (w0 - w) / 2) * 10) / 10, Math.round((y + h - h2) * 10) / 10, Math.round(w * 10) / 10, Math.round(h2 * 10) / 10]; };
  const RA = (I, n, x, y, h, st) => { const [X, Y, W, Hh] = fitPpi(PXW[n.replace(/-soft$/, '')], KGR[n], x, y, h); return I(KG(n), X, Y, W, Hh, Object.assign({ name: '인성 라차' }, st)); };
  const RIMG = (I, file, pxw, pxh, x, y, h) => { const [X, Y, W, Hh] = fitPpi(pxw, pxw / pxh, x, y, h); return I('assets/virtue/' + file, X, Y, W, Hh, { name: '라차' }); };
  const PHONE = '010-0000-0000';
  const FMT = { banner: [5000, 900, '5×0.9m'], banner3: [3000, 700, '3×0.7m'], 'banner-v': [800, 2000, '0.8×2m'], xbanner: [600, 1800, '60×180cm'], 'banner-stage': [4000, 1500, '4×1.5m'] };
  const KW = '현수막 플래카드 플랜카드 펼침막 배너 옥외 대형 출력 실사';
  const list = [];
  const add = (id, fmt, name, occasion, season, kw, build) => { const [w, h, sz] = FMT[fmt]; list.push({ id, cat: 'banner', fmt, name: `${name} (${sz})`, w, h, tags: { format: '현수막', season, age: '', occasion, biz: '태권도장' }, kw: `${KW} ${sz} ${kw}`, build }); };

  /* ======================= ① 남색·금 로고판 ======================= */
  /* 1. 참고 그림 그대로 — 시범단 승급심사 발표회·송년회 (무대 4×1.5m) */
  add('gd-stage-show', 'banner-stage', '남색·금 무대 현수막 · 시범단 발표회와 송년회', '행사', '겨울', '남색 금색 골드 시범단 승급심사 발표회 송년회 무대 빛줄기 반짝이 뇌문 전통 문양 로고 시범단 로고 품위 고급', uid => { const { T, I, S, P, E } = H(uid); return [P(NAVY, [
    S('rect', 0, 0, 4000, 1500, { fillType: 'gradient', g1: '#1F3172', g2: NAVY_D, gAngle: 180, name: '바탕 (위가 밝은 남색)' }),
    streak(S, 380, 520, 1300, 9, -52, NAVY, 0.55), streak(S, 640, 980, 1500, 5, -52, NAVY, 0.4), streak(S, 300, 1180, 900, 4, -52, NAVY, 0.35),
    streak(S, 3620, 980, 1300, 9, -52, NAVY, 0.55), streak(S, 3360, 520, 1500, 5, -52, NAVY, 0.4), streak(S, 3700, 330, 900, 4, -52, NAVY, 0.35),
    ...E('ad-sparkles', 150, 240, 700, 420, { opacity: 0.7 }), ...E('ad-sparkles', 3150, 840, 700, 420, { opacity: 0.7 }),
    ...dots(S, [[1150, 260, 12], [1420, 1220, 9], [2650, 200, 10], [2900, 1260, 13], [1900, 1330, 7], [3000, 420, 8]]),
    ...corners4(S, 4000, 1500, 60, 330),
    L(I, 'since', 270, 540, 500), L(I, 'demo', 3180, 450, 640),
    HL(T, '2026 나라차태권도 시범단', 950, 385, 2100, 160, 118, Object.assign({ weight: 700, name: '머리말' }, GT)),
    HL(T, '승급심사 발표회 및 송년회', 950, 585, 2100, 300, 205, Object.assign({ weight: 900, name: '제목' }, GT)),
    HL(T, '일시 : 2026. 12. 19.(토)  |  나라차태권도 분당도장', 950, 960, 2100, 130, 88, { weight: 600, color: WHITE, name: '일시 · 장소' }),
  ], '시범단 발표회 무대 현수막')]; });

  /* 2. 같은 느낌 · 가로 5m — 정기 승급심사 */
  add('gd-exam-5m', 'banner', '남색·금 현수막 · 정기 승급심사 (로고 둘)', '심사', '사계절', '남색 금색 골드 승급심사 정기 심사 빛줄기 뇌문 로고 시범단 로고 품위', uid => { const { T, I, S, P, E } = H(uid); return [P(NAVY, [
    S('rect', 0, 0, 5000, 900, { fillType: 'gradient', g1: '#1E2F6E', g2: NAVY_D, gAngle: 180, name: '바탕' }),
    streak(S, 900, 450, 1000, 7, -55, NAVY, 0.5), streak(S, 1150, 520, 800, 4, -55, NAVY, 0.4), streak(S, 4100, 450, 1000, 7, -55, NAVY, 0.5), streak(S, 3850, 380, 800, 4, -55, NAVY, 0.4),
    ...dots(S, [[1050, 170, 10], [1300, 760, 8], [3700, 150, 9], [3950, 740, 11], [2500, 820, 6]]),
    ...corners4(S, 5000, 900, 48, 210),
    L(I, 'hex', 360, 150, 600), L(I, 'demo', 4120, 150, 600),
    HL(T, '2027년 상반기', 1100, 110, 2800, 150, 105, Object.assign({ weight: 700, name: '머리말' }, GT)),
    HL(T, '정기 승급심사', 1100, 265, 2800, 360, 330, Object.assign({ weight: 900, name: '제목' }, GT)),
    HL(T, '2027. 3. 14.(토) 오전 10시  |  나라차태권도 본관 수련장', 1100, 660, 2800, 120, 82, { weight: 600, color: WHITE, name: '일시 · 장소' }),
  ], '승급심사 현수막')]; });

  /* 3. 가로 3m — 시범단 공연 */
  add('gd-demo-3m', 'banner3', '남색·금 현수막 · 시범단 공연', '행사', '사계절', '남색 금색 골드 시범단 공연 시범 축제 초청 공연 로고 시범단 로고 빛줄기', uid => { const { T, I, S, P } = H(uid); return [P(NAVY, [
    S('rect', 0, 0, 3000, 700, { fillType: 'gradient', g1: '#1E2F6E', g2: NAVY_D, gAngle: 180, name: '바탕' }),
    streak(S, 560, 350, 760, 6, -55, NAVY, 0.5), streak(S, 2440, 350, 760, 6, -55, NAVY, 0.5),
    ...corners4(S, 3000, 700, 36, 150),
    L(I, 'demo', 150, 120, 460),
    L(I, 'since', 2420, 160, 380),
    HL(T, 'NARACHA TAEKWONDO DEMONSTRATION TEAM', 620, 95, 1520, 80, 40, Object.assign({ font: 'Montserrat', weight: 700, ls: 0.18, name: '영문 머리말' }, GT)),
    HL(T, '나라차 시범단 공연', 620, 190, 1520, 270, 235, Object.assign({ weight: 900, name: '제목' }, GT)),
    HL(T, '2027. 5. 5.(수) 오후 2시  |  ○○시민공원 야외무대', 620, 490, 1520, 100, 62, { weight: 600, color: WHITE, name: '일시 · 장소' }),
  ], '시범단 공연 현수막')]; });

  /* 4. 세로 0.8×2m — 시범단 */
  add('gd-demo-v', 'banner-v', '세로 현수막 · 남색·금 시범단', '행사', '사계절', '세로 현수막 남색 금색 골드 시범단 공연 단원 로고 뇌문', uid => { const { T, I, S, P } = H(uid); return [P(NAVY, [
    S('rect', 0, 0, 800, 2000, { fillType: 'gradient', g1: '#1F3172', g2: NAVY_D, gAngle: 180, name: '바탕' }),
    ...corners4(S, 800, 2000, 40, 150),
    LC(I, 'since', 400, 210, 300),
    S('rect', 250, 580, 300, 3, { fill: GOLD, opacity: 0.8, name: '금선' }),
    HL(T, '나라차\n시범단', 60, 640, 680, 470, 200, Object.assign({ weight: 900, lh: 1.12, name: '제목' }, GT)),
    T('DEMONSTRATION\nTEAM', 60, 1130, 680, 120, { font: 'Montserrat', size: PT(44), weight: 700, color: GOLD, lh: 1.25, ls: 0.2, name: '영문' }),
    LC(I, 'demo', 400, 1300, 400),
    T('바른 몸 · 바른 마음 · 큰 기합', 120, 1750, 560, 70, { size: PT(46), weight: 600, color: WHITE, lh: 1.1, name: '한 줄' }),
  ], '세로 시범단 현수막')]; });

  /* 5. X배너 — 시범단 공연 안내 */
  add('gd-demo-xb', 'xbanner', 'X배너 · 남색·금 시범단 공연 안내', '행사', '사계절', 'X배너 엑스배너 남색 금색 시범단 공연 안내 순서 프로그램', uid => { const { T, I, S, P } = H(uid);
    const prog = [['품새 시범', '태극 · 고려 · 금강'], ['격파 시범', '송판 · 회전 격파'], ['음악 시범', '태권 체조와 군무'], ['호신술', '생활 속 안전']];
    return [P(NAVY, [
      S('rect', 0, 0, 600, 1800, { fillType: 'gradient', g1: '#1F3172', g2: NAVY_D, gAngle: 180, name: '바탕' }),
      ...corners4(S, 600, 1800, 30, 110),
      LC(I, 'demo', 300, 120, 330),
      HL(T, '나라차 시범단\n공연 안내', 30, 480, 540, 260, 95, Object.assign({ weight: 900, lh: 1.15, name: '제목' }, GT)),
      S('rect', 200, 770, 200, 3, { fill: GOLD, opacity: 0.8, name: '금선' }),
      ...prog.flatMap(([a, b], i) => { const y = 820 + i * 170; return [T(String(i + 1).padStart(2, '0'), 50, y, 110, 120, { font: 'Montserrat', size: PT(56), weight: 300, color: GOLD, align: 'left', lh: 1, name: '번호' }), T(a, 170, y + 4, 390, 60, { size: PT(44), weight: 800, color: WHITE, align: 'left', lh: 1.1, name: '순서' }), T(b, 170, y + 70, 390, 50, { size: PT(30), weight: 500, color: '#B9C3E2', align: 'left', lh: 1.1, name: '설명' })]; }),
      HL(T, '2027. 5. 5.(수) 오후 2시\n○○시민공원 야외무대', 30, 1520, 540, 130, 38, { weight: 600, color: WHITE, lh: 1.4, name: '일시 · 장소' }),
      LC(I, 'hor', 300, 1690, 62),
    ], 'X배너 시범단')]; });

  /* ======================= ② 품위형·트렌디 ======================= */
  /* 6. 흑백 미니멀 + 짙은 금 한 점 — 승급심사 */
  add('cl-mono-exam', 'banner', '흑백 미니멀 현수막 · 승급심사', '심사', '사계절', '흑백 미니멀 모던 심플 흰 바탕 검정 글자 승급심사 PROMOTION TEST 고급 트렌디', uid => { const { T, I, S, P } = H(uid); return [P('#F7F6F2', [
    T('2027', 120, 205, 1250, 470, { font: 'Montserrat', size: PT(400), weight: 200, color: INK, lh: 1, ls: -0.02, name: '연도' }),
    S('rect', 1450, 170, 4, 560, { fill: INK, name: '세로선' }),
    T('NARACHA TAEKWONDO  ·  PROMOTION TEST', 1580, 170, 2400, 80, { font: 'Montserrat', size: PT(54), weight: 500, color: '#6F6A62', align: 'left', lh: 1, ls: 0.28, name: '영문 머리말' }),
    HL(T, '정기 승급심사', 1580, 270, 2500, 340, 320, { weight: 800, color: INK, align: 'left', name: '제목' }),
    T('3월 14일 토요일 오전 10시   ·   본관 수련장', 1580, 650, 2500, 90, { size: PT(76), weight: 500, color: '#3B3B3B', align: 'left', lh: 1, name: '일시 · 장소' }),
    L(I, 'hexD', 4300, 170, 560),
  ], '흑백 승급심사')]; });

  /* 7. 검정 럭셔리 — 송년의 밤 (무대 4×1.5m) */
  add('cl-black-gala', 'banner-stage', '검정·금 무대 현수막 · 송년의 밤', '행사', '겨울', '검정 블랙 금색 골드 럭셔리 송년의 밤 송년회 연말 갈라 파티 무대 품위 고급 트렌디', uid => { const { T, I, S, P, E } = H(uid); return [P('#0E0E10', [
    S('rect', 70, 70, 3860, 1360, { stroke: GOLD, strokeW: 7, name: '금색 테' }), S('rect', 100, 100, 3800, 1300, { stroke: GOLD, strokeW: 2.5, opacity: 0.6, name: '안쪽 테' }),
    ...E('ad-sparkles', 260, 200, 650, 390, { opacity: 0.55 }), ...E('ad-sparkles', 3090, 910, 650, 390, { opacity: 0.55 }),
    LC(I, 'since', 2000, 210, 300),
    T('THE NIGHT OF NARACHA', 400, 560, 3200, 110, { font: 'Noto Serif KR', size: PT(78), weight: 600, color: GOLD, lh: 1, ls: 0.4, name: '영문 머리말' }),
    HL(T, '2026 송년의 밤', 400, 690, 3200, 320, 280, Object.assign({ font: 'Noto Serif KR', weight: 900, name: '제목' }, GT)),
    S('rect', 1850, 1060, 300, 3, { fill: GOLD, opacity: 0.8, name: '금선' }),
    HL(T, '12월 19일(토) 오후 6시  ·  ○○컨벤션 그랜드홀', 400, 1110, 3200, 120, 80, { font: 'Noto Serif KR', weight: 500, color: '#EDE6D6', name: '일시 · 장소' }),
  ], '송년의 밤 현수막')]; });

  /* 8. 한지·먹·인주 — 입관 환영 */
  add('cl-hanji-welcome', 'banner3', '한지·전통 현수막 · 입관 환영', '축하', '사계절', '한지 전통 먹 인주 낙관 입관 환영 새 식구 예절 명조 품위 문살', uid => { const { T, I, S, P, E } = H(uid); return [P(HANJI, [
    S('rect', 30, 30, 2940, 640, { stroke: '#B08D57', strokeW: 5, name: '금색 테' }), S('rect', 48, 48, 2904, 604, { stroke: '#B08D57', strokeW: 2, opacity: 0.6, name: '안쪽 테' }),
    S('rect', 150, 120, 300, 460, { fill: SEAL, radius: 10, name: '인주 칸' }),
    T('入\n館', 150, 135, 300, 430, { font: 'Noto Serif KR', size: PT(175), weight: 900, color: '#FBF3E6', lh: 1.15, name: '入館' }),
    T('예(禮)로 시작하는 첫걸음', 560, 115, 1780, 90, { font: 'Gowun Batang', size: PT(66), weight: 700, color: '#8B6A3A', lh: 1, ls: 0.1, name: '머리말' }),
    HL(T, '새 식구를 환영합니다', 560, 220, 1780, 260, 220, { font: 'Song Myung', weight: 400, color: '#23211F', name: '제목' }),
    T('바른 몸 바른 마음, 오늘 첫 띠를 맵니다  ·  나라차태권도', 560, 510, 1780, 80, { font: 'Gowun Batang', size: PT(56), weight: 700, color: '#6B665E', lh: 1, name: '한 줄' }),
    L(I, 'hexD', 2440, 125, 450),
  ], '입관 환영 현수막')]; });

  /* 9. 모던 그라데이션 — 시범단 신입 단원 모집 */
  add('cl-grad-demo-recruit', 'banner', '모던 그라데이션 현수막 · 시범단 단원 모집', '모집', '사계절', '그라데이션 모던 트렌디 남색 보라 시범단 단원 모집 오디션 선발 시범단 로고', uid => { const { T, I, S, P } = H(uid); return [P('#16236A', [
    S('rect', 0, 0, 5000, 900, { fillType: 'gradient', g1: '#141F63', g2: '#9C3F78', gAngle: 90, name: '바탕 그라데이션' }),
    S('ring', -260, 380, 900, 900, { fill: WHITE, opacity: 0.08, name: '고리 장식' }), S('ring', 3950, -420, 1100, 1100, { fill: WHITE, opacity: 0.07, name: '고리 장식' }),
    L(I, 'demo', 180, 140, 620),
    T('NARACHA DEMO TEAM  2027', 900, 150, 3000, 90, { font: 'Montserrat', size: PT(64), weight: 800, color: '#FFD9E6', align: 'left', lh: 1, ls: 0.3, name: '영문 머리말' }),
    HL(T, '시범단 신입 단원 모집', 900, 255, 3300, 350, 320, { weight: 900, color: WHITE, align: 'left', name: '제목' }),
    T(`초등 3학년 이상 품·단 보유  ·  오디션 1월 9일(토)  ·  문의 ${PHONE}`, 900, 650, 3600, 90, { size: PT(74), weight: 600, color: '#F2E9FF', align: 'left', lh: 1, name: '안내 · 전화' }),
  ], '시범단 모집 현수막')]; });

  /* 10. 버건디·금 — 대회 우승 축하 */
  add('cl-burgundy-win', 'banner3', '버건디·금 현수막 · 대회 우승 축하', '축하', '사계절', '버건디 와인 금색 골드 대회 우승 축하 입상 품새 겨루기 월계수 품위', uid => { const { T, I, S, P, E } = H(uid); return [P('#4E1420', [
    S('rect', 30, 30, 2940, 640, { stroke: GOLD, strokeW: 5, name: '금색 테' }),
    ...E('bd-laurel-gold', 110, 120, 460, 460), T('祝', 110, 245, 460, 200, { font: 'Noto Serif KR', size: PT(170), weight: 900, color: GOLD_L, lh: 1, name: '祝' }),
    HL(T, '제12회 ○○시장배 태권도 품새대회', 650, 105, 1750, 100, 70, { weight: 600, color: '#F1D9DD', name: '대회 이름' }),
    HL(T, '단체전 종합 우승', 650, 215, 1750, 270, 235, Object.assign({ weight: 900, name: '제목' }, GT)),
    HL(T, '함께 땀 흘린 선수단과 학부모님께 깊이 감사드립니다', 650, 500, 1750, 90, 60, { weight: 500, color: '#F1D9DD', name: '감사 한 줄' }),
    L(I, 'hex', 2470, 135, 430),
  ], '우승 축하 현수막')]; });

  /* 11. 흰 바탕·남색 이중 테 — 입관식 (무대 4×1.5m) */
  add('cl-white-ceremony', 'banner-stage', '흰 바탕·남색 이중 테 무대 현수막 · 입관식', '행사', '봄', '흰 바탕 남색 이중 테 클래식 입관식 신입 수련생 무대 품위 명조', uid => { const { T, I, S, P } = H(uid); return [P(WHITE, [
    S('rect', 60, 60, 3880, 1380, { stroke: NAVY, strokeW: 22, name: '남색 테' }), S('rect', 110, 110, 3780, 1280, { stroke: GOLD_D, strokeW: 4, name: '금색 안쪽 테' }),
    LC(I, 'sinceD', 2000, 200, 320),
    HL(T, '2027 신입 수련생 입관식', 300, 600, 3400, 330, 270, { font: 'Noto Serif KR', weight: 900, color: NAVY, name: '제목' }),
    T('바른 몸, 바른 마음 — 오늘 첫 띠를 맵니다', 300, 960, 3400, 110, { font: 'Noto Serif KR', size: PT(84), weight: 600, color: '#8B6A3A', lh: 1, name: '한 줄' }),
    HL(T, '2027. 3. 6.(토) 오전 11시  ·  나라차태권도 본관', 300, 1130, 3400, 110, 72, { weight: 500, color: '#333333', name: '일시 · 장소' }),
  ], '입관식 무대 현수막')]; });

  /* ======================= ③ 인성 라차 · 파스텔 ======================= */
  const BR = '#5B3A2E';  /* 따뜻한 갈색 글자 */
  /* 12. 피치 — 어린이 태권도 한마당 (5m) */
  add('pa-kids-festival', 'banner', '라차 파스텔 현수막 · 어린이 태권도 한마당', '행사', '봄', '라차 인성 펭귄 캐릭터 파스텔 따뜻한 어린이 행사 어린이날 한마당 축제 체험 피치 귀여운', uid => { const { T, I, S, P } = H(uid); return [P('#FFEADF', [
    ...blobs(S, [[80, 520, 520, '#FFD6C4'], [520, 60, 300, '#FFF1C9'], [4380, 480, 560, '#FFD6C4'], [4150, 40, 280, '#DDF0E4'], [1450, 700, 160, '#FFF1C9'], [3450, 80, 140, '#DDF0E4']]),
    RA(I, '04-passion', 160, 260, 580), RA(I, '07-patience', 4250, 250, 600),
    I('asset:brand-horizontal', 2250, 70, 500, 96.4, { name: '로고' }),
    HL(T, '어린이 태권도 한마당', 950, 200, 3100, 340, 300, { font: 'Jua', weight: 400, color: BR, name: '제목' }),
    S('pill', 1350, 590, 2300, 150, { fill: WHITE, name: '날짜 알약' }),
    T('5월 5일 어린이날  ·  체험 부스 · 시범 공연 · 선물 가득', 1350, 590, 2300, 150, { size: PT(72), weight: 700, color: '#E0644A', valign: 'middle', sizing: 'fixed', fitText: true, fitMax: PT(72), lh: 1, name: '날짜 · 내용' }),
  ], '어린이 한마당 현수막')]; });

  /* 13. 민트 — 인성교육 (예절) */
  add('pa-virtue-courtesy', 'banner3', '라차 파스텔 현수막 · 인성교육 예절', '인성', '사계절', '라차 인성 펭귄 캐릭터 파스텔 인성교육 예절 인사 덕목 민트 따뜻한', uid => { const { T, I, S, P } = H(uid); return [P('#E2F4EC', [
    ...blobs(S, [[40, 330, 420, '#C9EBDC'], [2620, 40, 300, '#FFF1C9'], [2500, 470, 200, '#C9EBDC']]),
    RA(I, '05-courtesy-soft', 90, 110, 540),
    T('이달의 인성 덕목 · 예절', 760, 90, 2000, 90, { size: PT(64), weight: 700, color: '#3E8A6C', lh: 1, name: '머리말' }),
    HL(T, '인사는 마음을 여는 열쇠', 760, 190, 2000, 260, 215, { font: 'Jua', weight: 400, color: '#2E5A4A', name: '제목' }),
    T('먼저 웃으며 인사하는 나라차 친구들', 760, 480, 2000, 80, { size: PT(58), weight: 600, color: '#5A7A6C', lh: 1, name: '한 줄' }),
    I('asset:brand-horizontal', 1552, 575, 415, 80, { name: '로고' }),  /* 12/8 점검: 아래 재단선 30mm 안전 여백 안으로 (19mm였음) */
  ], '인성교육 현수막')]; });

  /* 14. 핑크·라벤더 — 생일 축하 */
  add('pa-birthday', 'banner3', '라차 파스텔 현수막 · 이달의 생일 축하', '축하', '사계절', '라차 인성 펭귄 캐릭터 파스텔 생일 축하 이달의 생일 친구 풍선 핑크 라벤더 따뜻한', uid => { const { T, I, S, P } = H(uid);
    const bal = [[2380, 110, '#F7B7CB'], [2520, 60, '#CDBDF2'], [2660, 120, '#FFE09A']];
    return [P('#FBE8EF', [
      ...blobs(S, [[-60, 380, 420, '#F6D2E0'], [1200, 560, 160, '#E6DDF8']]),
      ...bal.flatMap(([x, y, c]) => [S('rect', x + 54, y + 128, 2.5, 230, { fill: '#B79AA6', name: '풍선 줄' }), S('ellipse', x, y, 110, 130, { fill: c, name: '풍선' })]),
      RA(I, '06-gratitude-soft', 2290, 150, 520),
      I('asset:brand-horizontal', 90, 45, 330, 63.6, { name: '로고' }),
      T('HAPPY BIRTHDAY', 100, 110, 2150, 80, { font: 'Montserrat', size: PT(56), weight: 800, color: '#D0708F', lh: 1, ls: 0.3, name: '영문 머리말' }),
      HL(T, '이달의 생일 친구, 축하해요!', 100, 200, 2150, 260, 205, { font: 'Jua', weight: 400, color: '#8E3B5B', name: '제목' }),
      S('pill', 250, 495, 1850, 130, { fill: WHITE, name: '이름 알약' }),
      T('김나라 · 이차차 · 박태권 · 최인성', 250, 495, 1850, 130, { size: PT(62), weight: 700, color: '#8E3B5B', valign: 'middle', sizing: 'fixed', fitText: true, fitMax: PT(62), lh: 1, name: '생일 친구 이름' }),
    ], '생일 축하 현수막')]; });

  /* 15. 하늘 — 겨울방학 특강 (5m) */
  add('pa-vacation', 'banner', '라차 파스텔 현수막 · 방학 특강', '모집', '겨울', '라차 인성 펭귄 캐릭터 파스텔 방학 특강 겨울방학 여름방학 하늘 구름 줄넘기 체력 모집 따뜻한', uid => { const { T, I, S, P } = H(uid);
    const cloud = (x, y, k) => [S('ellipse', x, y + 40 * k, 220 * k, 110 * k, { fill: WHITE, opacity: 0.9, name: '구름' }), S('ellipse', x + 70 * k, y, 170 * k, 150 * k, { fill: WHITE, opacity: 0.9, name: '구름' }), S('ellipse', x + 150 * k, y + 30 * k, 180 * k, 120 * k, { fill: WHITE, opacity: 0.9, name: '구름' })];
    const chips = [['줄넘기', '#FFE3D3'], ['체력 놀이', '#FFF0C2'], ['품새 완성', '#DDF0E4'], ['인성 놀이', '#E8E0FA']], cw = 520, gp = 50, cx0 = 2500 - (chips.length * cw + (chips.length - 1) * gp) / 2;
    return [P('#E1F0FB', [
      ...cloud(1050, 60, 1), ...cloud(3650, 90, 1.1), ...cloud(2350, 720, 0.7),
      RA(I, '08-self-control-soft', 100, 230, 620), RIMG(I, 'racha-kick.webp', 650, 785, 4300, 250, 600),
      I('asset:brand-horizontal', 4330, 60, 470, 90.6, { name: '로고' }),
      T('2027 WINTER CLASS', 1000, 80, 3000, 80, { font: 'Montserrat', size: PT(58), weight: 800, color: '#6FA3D2', lh: 1, ls: 0.3, name: '영문 머리말' }),
      HL(T, '신나는 겨울방학 특강', 1000, 170, 3000, 330, 290, { font: 'Jua', weight: 400, color: '#2C5E91', name: '제목' }),
      ...chips.flatMap(([t, c], i) => [S('pill', cx0 + i * (cw + gp), 530, cw, 140, { fill: c, name: '과목 알약' }), T(t, cx0 + i * (cw + gp), 530, cw, 140, { size: PT(70), weight: 700, color: '#3E4A63', valign: 'middle', sizing: 'fixed', lh: 1, name: '과목' })]),
      T(`1월 4일 ~ 2월 26일  ·  문의 ${PHONE}`, 1000, 720, 3000, 80, { size: PT(64), weight: 600, color: '#3E5F82', lh: 1, name: '기간 · 전화' }),
    ], '방학 특강 현수막')]; });

  /* 16. 버터 — 새 친구 환영 */
  add('pa-new-friend', 'banner3', '라차 파스텔 현수막 · 새 친구 환영', '축하', '사계절', '라차 인성 펭귄 캐릭터 파스텔 새 친구 환영 입관 신입 수련생 노랑 버터 따뜻한 친구 사귀기', uid => { const { T, I, S, P } = H(uid); return [P('#FFF3D1', [
    ...blobs(S, [[2500, -80, 420, '#FFE3A6'], [-80, 420, 360, '#FFE3A6'], [1500, 600, 140, '#FFD9C7']]),
    RA(I, '10-honesty', 2330, 130, 520),
    T('WELCOME', 120, 95, 2150, 80, { font: 'Montserrat', size: PT(58), weight: 800, color: '#E39A3B', lh: 1, ls: 0.35, name: '영문 머리말' }),
    HL(T, '새 친구를 환영해요!', 120, 190, 2150, 270, 230, { font: 'Jua', weight: 400, color: '#8A5222', name: '제목' }),
    T('오늘부터 우리는 함께 땀 흘리는 나라차 가족', 120, 480, 2150, 80, { size: PT(60), weight: 600, color: '#9C6B3C', lh: 1, name: '한 줄' }),
    I('asset:brand-horizontal', 988, 575, 415, 80, { name: '로고' }),  /* 12/8 점검: 안전 여백 30mm 안으로 (24mm였음) */
  ], '새 친구 환영 현수막')]; });

  /* 17. 세로 피치 — 바른 인성 */
  add('pa-virtue-v', 'banner-v', '세로 현수막 · 라차 파스텔 바른 인성', '인성', '사계절', '세로 현수막 라차 인성 펭귄 캐릭터 파스텔 바른 인성 인성교육 피치 따뜻한', uid => { const { T, I, S, P } = H(uid); return [P('#FDEBDD', [
    ...blobs(S, [[-120, -80, 520, '#FBD9C3'], [430, 1560, 520, '#FBD9C3'], [560, 560, 180, '#FFF1C9']]),
    I('asset:brand-horizontal', 110, 110, 580, 111.8, { name: '로고' }),
    HL(T, '바른 인성\n큰 사람', 50, 300, 700, 560, 190, { font: 'Jua', weight: 400, color: BR, lh: 1.15, name: '제목' }),
    T('예절 · 인내 · 정직 · 감사', 50, 880, 700, 70, { size: PT(48), weight: 700, color: '#D27350', lh: 1, name: '덕목' }),
    S('ellipse', 130, 1000, 540, 540, { fill: WHITE, opacity: 0.75, name: '캐릭터 동그라미' }),
    RIMG(I, 'hi-racha-hello.webp', 677, 790, 150, 1010, 500),
    S('pill', 70, 1690, 660, 200, { fill: WHITE, name: '이름 알약' }),
    T('나라차태권도\n인성 수련', 70, 1690, 660, 200, { font: 'Jua', size: PT(62), weight: 400, color: BR, valign: 'middle', sizing: 'fixed', lh: 1.15, name: '한 줄' }),
  ], '세로 인성 현수막')]; });

  /* 18. X배너 민트·피치 — 태권도 첫걸음 체험 */
  add('pa-trial-xb', 'xbanner', 'X배너 · 라차 파스텔 태권도 첫걸음', '모집', '사계절', 'X배너 엑스배너 라차 인성 펭귄 캐릭터 파스텔 체험 무료 체험 첫걸음 유아 어린이 모집 따뜻한', uid => { const { T, I, S, P } = H(uid);
    const st = [['🌱', '마음 열기', '인사와 약속'], ['💪', '몸 깨우기', '즐거운 체력 놀이'], ['⭐', '작은 성공', '첫 발차기 칭찬']];
    return [P('#E4F4EC', [
      S('ellipse', -200, -260, 1000, 900, { fill: '#FFE6D8', name: '피치 동그라미' }),
      I('asset:brand-horizontal', 80, 70, 440, 84.8, { name: '로고' }),
      HL(T, '태권도\n첫걸음', 30, 200, 540, 300, 125, { font: 'Jua', weight: 400, color: BR, lh: 1.1, name: '제목' }),
      T('무료 체험 수업', 30, 510, 540, 60, { size: PT(42), weight: 800, color: '#E0644A', lh: 1, name: '부제' }),
      RA(I, '01-self-respect', 95, 600, 375),
      ...st.flatMap(([ic, a, b], i) => { const y = 1030 + i * 150; return [S('rect', 40, y, 520, 128, { fill: WHITE, radius: 26, name: '단계 칸' }), T(ic, 55, y, 110, 128, { size: PT(44), valign: 'middle', sizing: 'fixed', lh: 1, name: '그림 글자' }), T(a, 170, y + 18, 380, 52, { font: 'Jua', size: PT(40), weight: 400, color: BR, align: 'left', lh: 1.1, name: '단계' }), T(b, 170, y + 72, 380, 40, { size: PT(26), weight: 500, color: '#6B7A72', align: 'left', lh: 1.1, name: '단계 설명' })]; }),
      S('pill', 40, 1500, 520, 120, { fill: '#F08A6B', name: '전화 알약' }),
      T(PHONE, 40, 1500, 520, 120, { font: 'Montserrat', size: PT(54), weight: 800, color: WHITE, valign: 'middle', sizing: 'fixed', fitText: true, fitMax: PT(54), lh: 1, name: '전화' }),
      T('6세부터 · 편한 옷으로 오세요', 30, 1650, 540, 60, { size: PT(32), weight: 600, color: '#5A7A6C', lh: 1, name: '한 줄' }),
    ], 'X배너 첫걸음')]; });

  /* 19. 크림 무대 — 어린이 발표회 (4×1.5m) */
  add('pa-kids-recital', 'banner-stage', '라차 파스텔 무대 현수막 · 어린이 발표회', '행사', '겨울', '라차 인성 펭귄 캐릭터 파스텔 어린이 발표회 재롱잔치 송년 발표 무대 깃발 크림 따뜻한', uid => { const { T, I, S, P } = H(uid);
    const flagC = ['#F7B7A3', '#FFE09A', '#BFE3CF', '#CDBDF2', '#AFD5F0'], flags = [];
    for (let i = 0; i < 19; i++) { const x = 140 + i * 196, y = 120 + Math.round(Math.sin(i / 18 * Math.PI) * 70); flags.push(S('tri', x, y, 150, 150, { fill: flagC[i % 5], rot: 180, name: '깃발' })); }
    return [P('#FFF5E8', [
      S('line', 100, 150, 3800, 4, { fill: '#D9C2A8', stroke: '#D9C2A8', strokeW: 3, name: '깃발 줄' }), ...flags,
      ...blobs(S, [[-150, 950, 700, '#FFE3D3'], [3450, 950, 700, '#E3F1E6']]),
      RA(I, '08-self-control-soft', 100, 740, 640), RA(I, '04-passion', 3260, 790, 580),
      I('asset:brand-horizontal', 1700, 400, 600, 115.6, { name: '로고' }),
      HL(T, '나라차 어린이 발표회', 600, 560, 2800, 360, 300, { font: 'Jua', weight: 400, color: BR, name: '제목' }),
      T('한 해 동안 쑥쑥 자란 우리 아이들의 무대', 600, 950, 2800, 110, { size: PT(84), weight: 600, color: '#C0694A', lh: 1, name: '한 줄' }),
      S('pill', 1100, 1150, 1800, 150, { fill: WHITE, name: '날짜 알약' }),
      T('12월 19일(토) 오후 2시  ·  본관 수련장', 1100, 1150, 1800, 150, { size: PT(70), weight: 700, color: BR, valign: 'middle', sizing: 'fixed', fitText: true, fitMax: PT(70), lh: 1, name: '일시 · 장소' }),
    ], '어린이 발표회 무대 현수막')]; });

  /* 새 현수막이 앞에 오게: 현수막 무리 맨 앞(templates11 바로 앞)에 */
  const Lst = NC.tpl.list, at = Lst.findIndex(t => t.cat === 'banner');
  if (at < 0) list.forEach(t => Lst.push(t)); else Lst.splice(at, 0, ...list);
})();
