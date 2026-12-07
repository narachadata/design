/* 템플릿 13: 현수막 3차 19종 — 2026-12-07 관장님 「현수막 템플릿 더 만들어 올려 줘」
   지금까지 35종(templates11 16종 · templates12 19종)과 쓰임이 겹치지 않게:
   · 남색·금 — 개관 25주년 · 띠 수여식 · 품새대회 개최 · 학부모 설명회 · 세로 승급심사 · X배너 대회 안내
   · 품위·트렌디 — 숲색 가을 산행 · 자두색 한가위 · 상아색 연말 감사 · 테라코타 성인반 · 세이지 가족 한마당 · 코발트 여름 특강(세로)
   · 라차 파스텔 — 라차 장면 그림을 흰 테 「그림 카드」로: 승급심사 응원 · 출석왕 · 여름 캠프 · 크리스마스 파티 · 친구 모집(세로) · 대회 응원(X배너) · 승급 축하
   기준은 templates12와 같음: 바탕 하나 + 색 둘, 금은 금속 띠 그라데이션 하나, 그림(1024px)은 46ppi(약 56cm) 안쪽, 로고는 한 곳 이상 직접 넣음(자동 로고가 덧붙지 않게), 뒤집기 없음 */
window.NC = window.NC || {};
(function () {
  if (!NC.tpl || !NC.tpl.list) return;
  const NAVY = '#14204A', NAVY_D = '#0D1534', GOLD = '#D9B864', GOLD_L = '#F7E6AE', GOLD_D = '#B8893A', WHITE = '#ffffff', INK = '#1B1B1B';
  const GT = { fillType: 'gradient', g1: GOLD_L, g2: GOLD_D, gAngle: 180 };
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
  /* 금색 로고 (요소와 같은 파일) */
  const LG = { hor: ['assets/logo/naracha-gold-horizontal.svg', 5.189], since: ['assets/logo/naracha-gold-since.svg', 1.180], kor: ['assets/logo/naracha-gold-korean.svg', 1.982], hex: ['assets/logo/naracha-gold-hex.svg', 0.867], demo: ['assets/logo/demo-team-hex-gold.webp', 0.866],
    horD: ['assets/logo/naracha-gold-horizontal-deep.svg', 5.189], sinceD: ['assets/logo/naracha-gold-since-deep.svg', 1.180], hexD: ['assets/logo/naracha-gold-hex-deep.svg', 0.867],
    color: ['asset:brand-horizontal', 5.189], white: ['asset:brand-horizontal-white', 5.189] };
  const L = (I, k, x, y, h, name) => { const [src, r] = LG[k]; return I(src, x, y, Math.round(h * r * 10) / 10, h, { name: name || (/demo/.test(k) ? '시범단 로고' : '로고') }); };
  const LC = (I, k, cx, y, h, name) => L(I, k, cx - h * LG[k][1] / 2, y, h, name);
  /* 전통 뇌문 모서리 (templates12와 같은 모양) */
  const KEY = [[0, 0, 14, 0], [0, 0, 0, 14], [1.7, 1.7, 11.5, 1.7], [1.7, 1.7, 1.7, 11.5], [3.4, 3.4, 9.8, 3.4], [9.8, 3.4, 9.8, 6.6], [9.8, 6.6, 6.6, 6.6], [6.6, 6.6, 6.6, 5], [6.6, 5, 8.2, 5], [3.4, 3.4, 3.4, 9.8], [3.4, 9.8, 6.6, 9.8], [6.6, 9.8, 6.6, 6.6], [5, 6.6, 5, 8.2]];
  const corner = (S, x, y, size, fx, fy, st) => { const u = size / 14, t = Math.max(1.2, u * 0.42);
    return KEY.map(([x1, y1, x2, y2]) => { const X1 = fx ? 14 - x1 : x1, X2 = fx ? 14 - x2 : x2, Y1 = fy ? 14 - y1 : y1, Y2 = fy ? 14 - y2 : y2;
      const l = Math.min(X1, X2) * u, r = Math.max(X1, X2) * u, tp = Math.min(Y1, Y2) * u, b = Math.max(Y1, Y2) * u;
      return S('rect', x + l - t / 2, y + tp - t / 2, r - l + t, b - tp + t, Object.assign({ fill: GOLD, name: '뇌문 모서리' }, st)); }); };
  const corners4 = (S, W, Hh, m, size, st) => [...corner(S, m, m, size, 0, 0, st), ...corner(S, W - m - size, m, size, 1, 0, st), ...corner(S, m, Hh - m - size, size, 0, 1, st), ...corner(S, W - m - size, Hh - m - size, size, 1, 1, st)];
  const streak = (S, cx, cy, len, th, rot, bg, op) => S('rect', cx - len / 2, cy - th / 2, len, th, { rot, fillType: 'gradient', g1: bg, g2: '#F3D98E', gAngle: 90, opacity: op, name: '빛줄기' });
  const dots = (S, pts, c, op) => pts.map(([x, y, d]) => S('ellipse', x - d / 2, y - d / 2, d, d, { fill: c || GOLD_L, opacity: op == null ? 0.75 : op, name: '반짝이' }));
  const blobs = (S, list) => list.map(([x, y, d, c, op]) => S('ellipse', x, y, d, d, { fill: c, opacity: op == null ? 1 : op, name: '파스텔 동그라미' }));
  const NAVYBG = (S, W, Hh) => S('rect', 0, 0, W, Hh, { fillType: 'gradient', g1: '#1F3172', g2: NAVY_D, gAngle: 180, name: '바탕 (위가 밝은 남색)' });
  /* 라차 장면 그림(1024px 정사각, 모서리 둥근 그림)을 흰 테 카드로 — 46ppi가 넘지 않게 한 변 최대 560mm */
  const CARD = (I, S, file, cx, cy, size, rot, st) => { const s = Math.min(size, 560), p = Math.round(s * 0.045), o = s + p * 2;
    return [S('rect', cx - o / 2, cy - o / 2, o, o, Object.assign({ fill: WHITE, radius: Math.round(o * 0.08), rot: rot || 0, name: '그림 카드 테' }, st)),
      I('assets/virtue/' + file + '.webp', cx - s / 2, cy - s / 2, s, s, { rot: rot || 0, radius: Math.round(s * 0.06), name: '라차 그림' })]; };
  /* 투명 바탕 라차(캘린더 극기 라차) — 46ppi 크기까지만, 발끝 고정 */
  const PXW = { '01-self-respect': [937, 852], '07-patience': [970, 913], '10-honesty': [957, 884] };
  const fitPpi = (pxw, r, x, y, h) => { const w0 = h * r, w = Math.min(w0, pxw * 25.4 / 46), h2 = w / r; return [Math.round((x + (w0 - w) / 2) * 10) / 10, Math.round((y + h - h2) * 10) / 10, Math.round(w * 10) / 10, Math.round(h2 * 10) / 10]; };
  const RA = (I, n, x, y, h) => { const [pw, ph] = PXW[n], [X, Y, W, Hh] = fitPpi(pw, pw / ph, x, y, h); return I('assets/virtue/kg-' + n + '.webp', X, Y, W, Hh, { name: '인성 라차' }); };
  const RIMG = (I, file, pxw, pxh, x, y, h) => { const [X, Y, W, Hh] = fitPpi(pxw, pxw / pxh, x, y, h); return I('assets/virtue/' + file, X, Y, W, Hh, { name: '라차' }); };
  /* 알약 + 가운데 글 */
  const PILL = (S, T, text, x, y, w, h, fill, color, em, st) => [S('pill', x, y, w, h, Object.assign({ fill, name: '알약' }, st && st.pill)),
    T(text, x, y, w, h, Object.assign({ size: PT(em), weight: 700, color, valign: 'middle', sizing: 'fixed', fitText: true, fitMax: PT(em), lh: 1, name: '알약 글' }, st && st.text))];
  const PHONE = '010-0000-0000';
  const FMT = { banner: [5000, 900, '5×0.9m'], banner3: [3000, 700, '3×0.7m'], 'banner-v': [800, 2000, '0.8×2m'], xbanner: [600, 1800, '60×180cm'], 'banner-stage': [4000, 1500, '4×1.5m'] };
  const KW = '현수막 플래카드 플랜카드 펼침막 배너 옥외 대형 출력 실사';
  const list = [];
  const add = (id, fmt, name, occasion, season, kw, build) => { const [w, h, sz] = FMT[fmt]; list.push({ id, cat: 'banner', fmt, name: `${name} (${sz})`, w, h, tags: { format: '현수막', season, age: '', occasion, biz: '태권도장' }, kw: `${KW} ${sz} ${kw}`, build }); };

  /* ======================= ① 남색·금 로고판 ======================= */
  /* 1. 개관 25주년 (5m) — 큰 숫자 25 */
  add('gd-anniv-25', 'banner', '남색·금 현수막 · 개관 25주년 기념', '행사', '사계절', '남색 금색 골드 개관 기념 25주년 주년 창립 기념일 감사 Since 2002 로고 품위 고급', uid => { const { T, I, S, P } = H(uid); return [P(NAVY, [
    NAVYBG(S, 5000, 900),
    streak(S, 700, 470, 1000, 6, -55, NAVY, 0.45), streak(S, 4350, 430, 900, 6, -55, NAVY, 0.45),
    ...dots(S, [[230, 160, 10], [1260, 760, 8], [3500, 120, 9], [3750, 790, 11], [2300, 820, 6]]),
    ...corners4(S, 5000, 900, 48, 200),
    HL(T, '25', 250, 110, 1050, 680, 640, Object.assign({ font: 'Montserrat', weight: 300, ls: -0.03, name: '큰 숫자' }, GT)),
    S('rect', 1360, 200, 4, 500, { fill: GOLD, opacity: 0.8, name: '금선' }),
    T('SINCE 2002  —  2027', 1480, 150, 2600, 90, { font: 'Montserrat', size: PT(66), weight: 600, color: GOLD, align: 'left', lh: 1, ls: 0.3, name: '영문 머리말' }),
    HL(T, '나라차태권도 개관 25주년', 1480, 260, 2650, 320, 290, Object.assign({ weight: 900, align: 'left', name: '제목' }, GT)),
    T('스물다섯 해 함께해 주신 수련생·학부모님께 깊이 감사드립니다', 1480, 625, 2650, 90, { size: PT(72), weight: 600, color: WHITE, align: 'left', lh: 1, name: '감사 한 줄' }),
    L(I, 'since', 4250, 190, 560),
  ], '개관 25주년 현수막')]; });

  /* 2. 품·단 띠 수여식 (무대 4×1.5m) — 가운데 쌓기, 양옆 품새 연무선 */
  add('gd-belt-ceremony', 'banner-stage', '남색·금 무대 현수막 · 품·단 띠 수여식', '심사', '사계절', '남색 금색 골드 띠 수여식 승품 승단 유단자 검은 띠 단증 수여 무대 연무선 뇌문 품위', uid => { const { T, I, S, P, E } = H(uid); return [P(NAVY, [
    NAVYBG(S, 4000, 1500),
    streak(S, 480, 560, 1200, 9, -52, NAVY, 0.55), streak(S, 700, 1000, 1300, 5, -52, NAVY, 0.4), streak(S, 3520, 940, 1200, 9, -52, NAVY, 0.55), streak(S, 3300, 500, 1300, 5, -52, NAVY, 0.4),
    ...E('ad-sparkles', 180, 560, 700, 420, { opacity: 0.7 }), ...E('ad-sparkles', 3120, 520, 700, 420, { opacity: 0.7 }),
    ...dots(S, [[1150, 300, 10], [2900, 1250, 12], [1300, 1260, 7], [2750, 260, 8]]),
    ...corners4(S, 4000, 1500, 60, 300),
    LC(I, 'hex', 2000, 150, 330),
    T('BLACK BELT CEREMONY', 1000, 530, 2000, 90, { font: 'Montserrat', size: PT(64), weight: 600, color: GOLD, lh: 1, ls: 0.35, name: '영문 머리말' }),
    HL(T, '2027 품·단 띠 수여식', 900, 640, 2200, 320, 270, Object.assign({ weight: 900, name: '제목' }, GT)),
    S('rect', 1850, 1010, 300, 3, { fill: GOLD, opacity: 0.8, name: '금선' }),
    HL(T, '2027. 2. 20.(토) 오후 3시  |  나라차태권도 본관 수련장', 900, 1060, 2200, 120, 80, { weight: 600, color: WHITE, name: '일시 · 장소' }),
  ], '띠 수여식 무대 현수막')]; });

  /* 3. 품새대회 개최 (무대 4×1.5m) — 왼쪽 월계수 「제1회」, 오른쪽 글 */
  add('gd-cup-host', 'banner-stage', '남색·금 무대 현수막 · 나라차배 품새대회 개최', '대회', '사계절', '남색 금색 골드 대회 개최 품새대회 나라차배 대회 주최 개회식 월계수 제1회 무대 뇌문 품위', uid => { const { T, I, S, P, E } = H(uid); return [P(NAVY, [
    NAVYBG(S, 4000, 1500),
    streak(S, 3500, 420, 1000, 7, -52, NAVY, 0.45), streak(S, 3700, 900, 800, 4, -52, NAVY, 0.35),
    ...dots(S, [[3300, 250, 10], [3650, 1250, 12], [1250, 1300, 8], [3050, 1300, 7]]),
    ...corners4(S, 4000, 1500, 60, 300),
    ...E('bd-laurel-gold', 230, 300, 900, 900),
    T('제1회', 230, 650, 900, 200, { font: 'Noto Serif KR', size: PT(140), weight: 900, color: GOLD_L, lh: 1, name: '회차' }),
    T('NARACHA CUP  ·  POOMSAE CHAMPIONSHIP', 1300, 300, 2450, 90, { font: 'Montserrat', size: PT(58), weight: 600, color: GOLD, align: 'left', lh: 1, ls: 0.25, name: '영문 머리말' }),
    HL(T, '나라차배 어린이\n품새대회', 1300, 410, 2450, 560, 250, Object.assign({ weight: 900, align: 'left', lh: 1.1, name: '제목' }, GT)),
    T('2027. 6. 12.(토) 오전 9시  ·  ○○시 실내체육관', 1300, 1010, 2450, 100, { size: PT(80), weight: 600, color: WHITE, align: 'left', lh: 1, name: '일시 · 장소' }),
    T('주최 나라차태권도  ·  후원 ○○시태권도협회', 1300, 1140, 2000, 80, { size: PT(56), weight: 500, color: '#B9C3E2', align: 'left', lh: 1, name: '주최 · 후원' }),
    L(I, 'hex', 3330, 1030, 300),
  ], '품새대회 개최 무대 현수막')]; });

  /* 4. 학부모 설명회 (3m) — 이중 금테, 한글 로고 */
  add('gd-parents-briefing', 'banner3', '남색·금 현수막 · 학부모 설명회', '행사', '사계절', '남색 금색 골드 학부모 설명회 교육 과정 안내 오리엔테이션 상담 한글 로고 품위', uid => { const { T, I, S, P } = H(uid); return [P(NAVY, [
    NAVYBG(S, 3000, 700),
    S('rect', 32, 32, 2936, 636, { stroke: GOLD, strokeW: 5, name: '금색 테' }), S('rect', 50, 50, 2900, 600, { stroke: GOLD, strokeW: 2, opacity: 0.55, name: '안쪽 테' }),
    L(I, 'kor', 150, 205, 290),
    S('rect', 790, 160, 3, 380, { fill: GOLD, opacity: 0.8, name: '금선' }),
    T('PARENTS BRIEFING  2027', 900, 120, 1950, 70, { font: 'Montserrat', size: PT(48), weight: 600, color: GOLD, align: 'left', lh: 1, ls: 0.3, name: '영문 머리말' }),
    HL(T, '2027 학부모 설명회', 900, 200, 1950, 240, 210, Object.assign({ weight: 900, align: 'left', name: '제목' }, GT)),
    T('교육 과정 · 심사 일정 · 차량 운행 안내', 900, 465, 1950, 70, { size: PT(56), weight: 600, color: WHITE, align: 'left', lh: 1, name: '내용' }),
    T('2월 27일(토) 오전 11시  ·  본관 2층 세미나실', 900, 555, 1950, 60, { size: PT(46), weight: 500, color: '#B9C3E2', align: 'left', lh: 1, name: '일시 · 장소' }),
  ], '학부모 설명회 현수막')]; });

  /* 5. 세로 승급심사 (0.8×2m) — 세로 글자 */
  add('gd-exam-v', 'banner-v', '세로 현수막 · 남색·금 승급심사', '심사', '사계절', '세로 현수막 남색 금색 골드 승급심사 정기 심사 세로 글자 뇌문 로고 품위', uid => { const { T, I, S, P } = H(uid); return [P(NAVY, [
    NAVYBG(S, 800, 2000),
    ...corners4(S, 800, 2000, 40, 150),
    LC(I, 'hex', 400, 170, 290),
    T('PROMOTION TEST', 60, 500, 680, 60, { font: 'Montserrat', size: PT(40), weight: 600, color: GOLD, lh: 1, ls: 0.3, name: '영문 머리말' }),
    HL(T, '승\n급\n심\n사', 100, 580, 600, 1000, 225, Object.assign({ font: 'Noto Serif KR', weight: 900, lh: 1.08, name: '세로 제목' }, GT)),
    S('rect', 300, 1620, 200, 3, { fill: GOLD, opacity: 0.8, name: '금선' }),
    T('2027. 3. 14.(토) 오전 10시\n나라차태권도 본관 수련장', 50, 1660, 700, 150, { size: PT(46), weight: 600, color: WHITE, lh: 1.45, name: '일시 · 장소' }),
  ], '세로 승급심사 현수막')]; });

  /* 6. X배너 — 품새대회 진행 안내 (시간표) */
  add('gd-cup-xb', 'xbanner', 'X배너 · 남색·금 품새대회 진행 안내', '대회', '사계절', 'X배너 엑스배너 남색 금색 대회 진행 안내 시간표 순서 품새대회 접수 개회식 시상식', uid => { const { T, I, S, P } = H(uid);
    const rows = [['08:30', '선수 접수 · 계체'], ['09:30', '개회식 · 시범단 공연'], ['10:00', '유급자 품새 경기'], ['13:00', '유단자 품새 경기'], ['16:00', '시상식 · 폐회']];
    return [P(NAVY, [
      NAVYBG(S, 600, 1800),
      ...corners4(S, 600, 1800, 30, 110),
      LC(I, 'hex', 300, 110, 260),
      T('NARACHA CUP', 30, 410, 540, 60, { font: 'Montserrat', size: PT(40), weight: 600, color: GOLD, lh: 1, ls: 0.3, name: '영문 머리말' }),
      HL(T, '품새대회\n진행 안내', 30, 480, 540, 260, 100, Object.assign({ weight: 900, lh: 1.15, name: '제목' }, GT)),
      ...rows.flatMap(([t, a], i) => { const y = 800 + i * 140; return [S('rect', 45, y, 510, 116, { stroke: GOLD, strokeW: 2.5, radius: 14, opacity: 0.9, name: '순서 칸' }),
        T(t, 60, y, 150, 116, { font: 'Montserrat', size: PT(40), weight: 600, color: GOLD_L, valign: 'middle', sizing: 'fixed', lh: 1, name: '시간' }),
        T(a, 205, y, 340, 116, { size: PT(40), weight: 700, color: WHITE, align: 'left', valign: 'middle', sizing: 'fixed', fitText: true, fitMax: PT(40), lh: 1.1, name: '순서' })]; }),
      HL(T, '2027. 6. 12.(토)\n○○시 실내체육관', 30, 1520, 540, 140, 40, { weight: 600, color: WHITE, lh: 1.4, name: '일시 · 장소' }),
      LC(I, 'hor', 300, 1690, 60),
    ], 'X배너 대회 진행')]; });

  /* ======================= ② 품위형·트렌디 ======================= */
  /* 7. 숲색·크림 — 가족 가을 산행 (5m) */
  add('cl-forest-hike', 'banner', '숲색 현수막 · 가족 가을 극기 산행', '행사', '가을', '숲색 짙은 초록 크림 가을 산행 등산 극기 훈련 가족 행사 야외 산 달 트렌디 품위', uid => { const { T, I, S, P } = H(uid); return [P('#1E3A2F', [
    S('ellipse', 3720, 110, 230, 230, { fill: '#E9D9A6', opacity: 0.9, name: '달' }),
    S('tri', 3150, 330, 1300, 570, { fill: '#2A4C3D', name: '산' }), S('tri', 3900, 230, 1150, 670, { fill: '#335B48', name: '산' }), S('tri', 3550, 520, 900, 380, { fill: '#3F6B55', name: '산' }),
    L(I, 'white', 160, 110, 100),
    T('AUTUMN HIKING  ·  2027', 160, 260, 3000, 80, { font: 'Montserrat', size: PT(60), weight: 600, color: '#C9B98A', align: 'left', lh: 1, ls: 0.3, name: '영문 머리말' }),
    HL(T, '가족과 함께 가을 극기 산행', 160, 350, 3000, 300, 270, { font: 'Noto Serif KR', weight: 900, color: '#F3EBD8', align: 'left', name: '제목' }),
    T(`10월 16일(토) 오전 8시  ·  ○○산 입구 집결  ·  문의 ${PHONE}`, 160, 700, 3000, 80, { size: PT(64), weight: 600, color: '#CFDCCF', align: 'left', lh: 1, name: '일시 · 전화' }),
  ], '가을 산행 현수막')]; });

  /* 8. 자두색·금 보름달 — 한가위 인사 (3m) */
  add('cl-chuseok-plum', 'banner3', '자두색·금 현수막 · 한가위 인사', '명절', '가을', '자두색 보라 금색 골드 추석 한가위 명절 인사 보름달 휴관 안내 명조 품위', uid => { const { T, I, S, P } = H(uid); return [P('#3A1D3B', [
    S('ellipse', 2170, 30, 640, 640, { fill: GOLD, opacity: 0.13, name: '달무리' }),
    S('ellipse', 2230, 90, 520, 520, { fillType: 'gradient', g1: '#FBEFC4', g2: '#D9B05C', gAngle: 180, name: '보름달' }),
    ...dots(S, [[2080, 120, 10], [2900, 560, 8], [1950, 600, 7], [2860, 90, 9]], GOLD_L, 0.8),
    T('秋 夕', 150, 110, 1900, 80, { font: 'Noto Serif KR', size: PT(64), weight: 700, color: GOLD, align: 'left', lh: 1, ls: 0.4, name: '머리말' }),
    HL(T, '풍성하고 넉넉한 한가위 보내세요', 150, 200, 1950, 240, 175, Object.assign({ font: 'Noto Serif KR', weight: 900, align: 'left', name: '제목' }, GT)),
    T('9월 24일(금)~27일(월) 휴관합니다  ·  나라차태권도 관장과 지도진 일동', 150, 470, 1950, 70, { font: 'Noto Serif KR', size: PT(50), weight: 600, color: '#EADCEB', align: 'left', lh: 1, name: '휴관 · 서명' }),
    L(I, 'hor', 150, 575, 64),
  ], '한가위 인사 현수막')]; });

  /* 9. 상아색·금선 — 연말 감사 인사 (5m) */
  add('cl-ivory-thanks', 'banner', '상아색 현수막 · 연말 감사 인사', '명절', '겨울', '상아 아이보리 금색 소나무 연말 감사 인사 송년 한 해 감사 학부모 명조 클래식 품위', uid => { const { T, I, S, P, E } = H(uid); return [P('#FAF6EE', [
    S('rect', 40, 40, 4920, 820, { stroke: GOLD_D, strokeW: 4, name: '금색 테' }), S('rect', 62, 62, 4876, 776, { stroke: GOLD_D, strokeW: 1.5, opacity: 0.6, name: '안쪽 테' }),
    ...E('ad-pine-gold', 150, 330, 700, 280), ...E('ad-pine-gold', 4150, 330, 700, 280, { flip: true }),
    T('THANK YOU  ·  2026', 900, 115, 3200, 80, { font: 'Montserrat', size: PT(58), weight: 600, color: GOLD_D, lh: 1, ls: 0.4, name: '영문 머리말' }),
    HL(T, '한 해 동안 보내 주신 믿음에 감사드립니다', 900, 215, 3200, 300, 240, { font: 'Nanum Myeongjo', weight: 800, color: '#2A2622', name: '제목' }),
    T('새해에도 바른 몸 바른 마음으로 함께하겠습니다', 900, 555, 3200, 90, { font: 'Nanum Myeongjo', size: PT(70), weight: 700, color: '#8B6A3A', lh: 1, name: '한 줄' }),
    LC(I, 'horD', 2500, 700, 80),
  ], '연말 감사 현수막')]; });

  /* 10. 테라코타·크림 — 성인·주부반 모집 (3m) */
  add('cl-terracotta-adult', 'banner3', '테라코타 현수막 · 성인·주부 태권도반 모집', '모집', '사계절', '테라코타 주황 갈색 크림 성인 주부 어른 직장인 태권도반 모집 호신술 다이어트 트렌디 모던', uid => { const { T, I, S, P } = H(uid); return [P('#F3E7D9', [
    S('rect', 0, 0, 1000, 700, { fill: '#C4622D', name: '왼쪽 블록' }),
    T('ADULT\nCLASS', 90, 150, 860, 400, { font: 'Montserrat', size: PT(150), weight: 800, color: '#FBEFE3', align: 'left', lh: 1.02, ls: 0.02, name: '영문 제목' }),
    L(I, 'color', 1120, 80, 78),
    HL(T, '성인·주부 태권도반 모집', 1120, 190, 1760, 220, 175, { weight: 800, color: '#3A2418', align: 'left', name: '제목' }),
    T('오전 10시 · 저녁 8시 30분  |  스트레칭 · 호신술 · 품새', 1120, 430, 1760, 70, { size: PT(52), weight: 600, color: '#7A5A48', align: 'left', lh: 1, name: '시간 · 내용' }),
    ...PILL(S, T, `문의 ${PHONE}`, 1120, 530, 900, 110, '#C4622D', '#FFFFFF', 60),
  ], '성인반 모집 현수막')]; });

  /* 11. 세이지·아치 — 가족 태권도 한마당 (무대 4×1.5m) */
  add('cl-sage-family', 'banner-stage', '세이지 무대 현수막 · 온 가족 태권도 한마당', '행사', '봄', '세이지 연두 초록 아치 가족 태권도 한마당 가족 행사 부모님 운동회 무대 트렌디 모던 유칼립투스', uid => { const { T, I, S, P, E } = H(uid); return [P('#DCE5D4', [
    S('pill', 180, 230, 640, 1150, { fill: '#C6D4BB', name: '아치' }), S('pill', 250, 300, 500, 1010, { fill: '#EEF2E9', name: '아치 안' }),
    S('pill', 3180, 230, 640, 1150, { fill: '#C6D4BB', name: '아치' }), S('pill', 3250, 300, 500, 1010, { fill: '#EEF2E9', name: '아치 안' }),
    ...E('ad-euca', 50, 545, 900, 514, { rot: -58 }), ...E('ad-euca', 3050, 545, 900, 514, { rot: 58, flip: true }),
    LC(I, 'color', 2000, 220, 120),
    T('FAMILY TAEKWONDO DAY', 950, 420, 2100, 90, { font: 'Montserrat', size: PT(62), weight: 600, color: '#6E8B6A', lh: 1, ls: 0.3, name: '영문 머리말' }),
    HL(T, '온 가족 태권도 한마당', 950, 530, 2100, 320, 260, { weight: 800, color: '#2F4A3A', name: '제목' }),
    T('부모님과 함께 품새 · 줄다리기 · 가족 사진 촬영', 950, 890, 2100, 100, { size: PT(76), weight: 600, color: '#53705C', lh: 1, name: '내용' }),
    ...PILL(S, T, '5월 8일(토) 오전 10시  ·  ○○초등학교 운동장', 1250, 1080, 1500, 140, '#2F4A3A', '#F3F6EF', 64),
  ], '가족 한마당 무대 현수막')]; });

  /* 12. 코발트·흰 — 여름방학 특강 (세로 0.8×2m) */
  add('cl-cobalt-summer-v', 'banner-v', '세로 현수막 · 코발트 여름방학 특강', '모집', '여름', '세로 현수막 코발트 파랑 블루 흰색 여름방학 방학 특강 여름 특강 줄넘기 물놀이 안전 모집 트렌디 모던', uid => { const { T, I, S, P } = H(uid);
    const subj = ['줄넘기 급수', '물놀이 안전', '체력 놀이', '품새 완성'];
    return [P('#1D4ED0', [
      S('ellipse', 470, -170, 520, 520, { fill: '#FFD84A', name: '해' }),
      T('SUM\nMER', 60, 170, 680, 520, { font: 'Montserrat', size: PT(230), weight: 900, color: WHITE, align: 'left', lh: 0.95, ls: -0.02, name: '영문 제목' }),
      HL(T, '여름방학\n태권 특강', 60, 720, 680, 360, 150, { weight: 900, color: WHITE, align: 'left', lh: 1.12, name: '제목' }),
      ...subj.flatMap((s, i) => PILL(S, T, s, 60, 1120 + i * 125, 680, 100, '', WHITE, 50, { pill: { stroke: WHITE, strokeW: 4 } })),
      T(`7월 26일 ~ 8월 20일\n문의 ${PHONE}`, 60, 1640, 680, 140, { size: PT(48), weight: 700, color: '#FFE89A', align: 'left', lh: 1.4, name: '기간 · 전화' }),
      L(I, 'white', 60, 1840, 96),
    ], '세로 여름 특강 현수막')]; });

  /* ======================= ③ 인성 라차 · 파스텔 (장면 그림 카드) ======================= */
  const BR = '#5B3A2E';
  /* 13. 라벤더 — 승급심사 응원 (3m) */
  add('pa-exam-cheer', 'banner3', '라차 파스텔 현수막 · 승급심사 응원', '심사', '사계절', '라차 인성 펭귄 캐릭터 파스텔 승급심사 심사 응원 파이팅 띠 라벤더 보라 따뜻한 그림 카드', uid => { const { T, I, S, P } = H(uid); return [P('#EEE8FB', [
    ...blobs(S, [[-90, 420, 380, '#E0D6F7'], [1950, -90, 300, '#FFF0C9'], [1700, 560, 140, '#FFE0D6']]),
    ...CARD(I, S, 'ra-ev-exam', 2580, 350, 510, 3),
    T('PROMOTION TEST', 120, 95, 2080, 70, { font: 'Montserrat', size: PT(50), weight: 800, color: '#8B7BD0', lh: 1, ls: 0.3, name: '영문 머리말' }),
    HL(T, '승급심사, 우리는 할 수 있어!', 120, 180, 2080, 250, 195, { font: 'Jua', weight: 400, color: '#4A3B7A', name: '제목' }),
    T('3월 14일(토) 오전 10시  ·  연습한 만큼 멋지게!', 120, 455, 2080, 70, { size: PT(56), weight: 600, color: '#6A5C99', lh: 1, name: '일시 · 한 줄' }),
    LC(I, 'color', 1160, 570, 76),
  ], '승급심사 응원 현수막')]; });

  /* 14. 버터 — 이달의 출석왕 (3m) */
  add('pa-attend-king', 'banner3', '라차 파스텔 현수막 · 이달의 출석왕', '칭찬', '사계절', '라차 인성 펭귄 캐릭터 파스텔 출석왕 출석 칭찬 개근 별 스티커 버터 노랑 따뜻한 그림 카드', uid => { const { T, I, S, P } = H(uid); return [P('#FFF4CC', [
    ...blobs(S, [[2600, -100, 420, '#FFE7A0'], [1100, 590, 150, '#FFE0D6'], [2700, 520, 200, '#E2F2E6']]),
    ...dots(S, [[870, 120, 26], [2470, 600, 20], [1650, 70, 16]], '#FFC94A', 0.9),
    ...CARD(I, S, 'ra-ev-attend', 420, 350, 510, -3),
    T('GOOD JOB!', 830, 95, 2030, 70, { font: 'Montserrat', size: PT(52), weight: 800, color: '#E39A3B', lh: 1, ls: 0.3, name: '영문 머리말' }),
    HL(T, '이달의 출석왕을 칭찬해요', 830, 180, 2030, 240, 195, { font: 'Jua', weight: 400, color: '#8A5222', name: '제목' }),
    ...PILL(S, T, '김나라 · 이차차 · 박태권 · 최인성', 980, 445, 1730, 120, WHITE, '#8A5222', 58),
    L(I, 'color', 2380, 595, 66),
  ], '출석왕 현수막')]; });

  /* 15. 민트 — 여름 숲속 캠프 (5m) */
  add('pa-summer-camp', 'banner', '라차 파스텔 현수막 · 여름 숲속 캠프', '행사', '여름', '라차 인성 펭귄 캐릭터 파스텔 여름 캠프 숲속 캠프 야영 물놀이 캠프파이어 방학 민트 따뜻한 그림 카드', uid => { const { T, I, S, P } = H(uid);
    const chips = [['텐트 야영', '#FFE3D3'], ['물놀이', '#D9ECFA'], ['캠프파이어', '#FFF0C2'], ['별 보기', '#E8E0FA']], cw = 480, gp = 45, cx0 = 2500 - (chips.length * cw + (chips.length - 1) * gp) / 2;
    return [P('#E3F3EA', [
      ...blobs(S, [[-120, 520, 520, '#CDEBDB'], [4400, -120, 460, '#FFF1C9'], [1350, 760, 150, '#FFF1C9'], [3500, 40, 130, '#CDEBDB']]),
      ...CARD(I, S, 'ra-ev-camp', 560, 450, 560, -3),
      RA(I, '07-patience', 4230, 240, 600),
      LC(I, 'color', 2500, 60, 90),
      T('SUMMER CAMP  2027', 1000, 170, 3000, 70, { font: 'Montserrat', size: PT(54), weight: 800, color: '#4FA37E', lh: 1, ls: 0.3, name: '영문 머리말' }),
      HL(T, '신나는 여름 숲속 캠프', 1000, 245, 3000, 300, 280, { font: 'Jua', weight: 400, color: '#2E5A4A', name: '제목' }),
      ...chips.flatMap(([t, c], i) => PILL(S, T, t, cx0 + i * (cw + gp), 575, cw, 125, c, '#3E4A63', 62)),
      T(`7월 30일(금) ~ 31일(토) 1박 2일  ·  문의 ${PHONE}`, 1000, 735, 3000, 75, { size: PT(58), weight: 600, color: '#3E6B58', lh: 1, name: '일정 · 전화' }),
    ], '여름 캠프 현수막')]; });

  /* 16. 크림 — 크리스마스 파티 (무대 4×1.5m) */
  add('pa-xmas-party', 'banner-stage', '라차 파스텔 무대 현수막 · 크리스마스 파티', '행사', '겨울', '라차 인성 펭귄 캐릭터 파스텔 크리스마스 성탄 파티 선물 교환 산타 무대 크림 따뜻한 그림 카드', uid => { const { T, I, S, P, E } = H(uid); return [P('#FFF6EC', [
    ...blobs(S, [[-200, 900, 760, '#FBDAD3'], [3420, -180, 760, '#DCEEDD'], [1400, 1220, 180, '#DCEEDD'], [2500, 90, 150, '#FBDAD3']]),
    ...E('ad-ornaments', 1250, 110, 260, 260), ...E('ad-ornaments', 2490, 110, 260, 260),
    ...CARD(I, S, 'ra-hol-christmas', 690, 760, 560, -3),
    ...CARD(I, S, 'kg-12-love', 3310, 760, 560, 3),
    LC(I, 'color', 2000, 190, 100),
    T('MERRY CHRISTMAS', 1100, 380, 1800, 90, { font: 'Montserrat', size: PT(64), weight: 800, color: '#D9776B', lh: 1, ls: 0.3, name: '영문 머리말' }),
    HL(T, '라차와 함께하는\n크리스마스 파티', 1100, 490, 1800, 520, 210, { font: 'Jua', weight: 400, color: BR, lh: 1.12, name: '제목' }),
    ...PILL(S, T, '12월 24일(목) 오후 4시  ·  선물 교환', 1150, 1080, 1700, 140, WHITE, '#C0574A', 66),
  ], '크리스마스 파티 무대 현수막')]; });

  /* 17. 피치 — 태권도 친구 모집 (세로 0.8×2m) */
  add('pa-recruit-v', 'banner-v', '세로 현수막 · 라차 파스텔 태권도 친구 모집', '모집', '사계절', '세로 현수막 라차 인성 펭귄 캐릭터 파스텔 모집 수련생 모집 친구 모집 무료 체험 피치 따뜻한 그림 카드', uid => { const { T, I, S, P } = H(uid); return [P('#FFE9DC', [
    ...blobs(S, [[-150, -100, 560, '#FFD9C4'], [480, 1650, 480, '#FFD9C4'], [580, 640, 160, '#FFF1C9']]),
    LC(I, 'color', 400, 110, 100),
    T('NEW FRIENDS WELCOME', 40, 260, 720, 60, { font: 'Montserrat', size: PT(38), weight: 800, color: '#E0805F', lh: 1, ls: 0.25, name: '영문 머리말' }),
    HL(T, '태권도\n친구 모집', 40, 340, 720, 420, 175, { font: 'Jua', weight: 400, color: BR, lh: 1.12, name: '제목' }),
    ...CARD(I, S, 'ra-ev-recruit', 400, 1110, 560, -2),
    T('6세 ~ 초등  ·  무료 체험 1주', 40, 1450, 720, 70, { size: PT(48), weight: 700, color: '#C0694A', lh: 1, name: '대상' }),
    ...PILL(S, T, PHONE, 70, 1560, 660, 140, '#F08A6B', WHITE, 66, { text: { font: 'Montserrat', weight: 800 } }),
    T('나라차태권도 · 편한 옷으로 오세요', 40, 1760, 720, 60, { size: PT(38), weight: 600, color: '#8A6A5A', lh: 1, name: '한 줄' }),
  ], '세로 친구 모집 현수막')]; });

  /* 18. 하늘 — 대회 출전 응원 (X배너) */
  add('pa-contest-xb', 'xbanner', 'X배너 · 라차 파스텔 대회 출전 응원', '대회', '사계절', 'X배너 엑스배너 라차 인성 펭귄 캐릭터 파스텔 대회 출전 응원 파이팅 선수 명단 하늘 따뜻한 그림 카드', uid => { const { T, I, S, P } = H(uid);
    const names = [['품새 개인', '김나라 · 이차차'], ['품새 단체', '박태권 외 2명'], ['겨루기', '최인성 · 정바름']];
    return [P('#E3F0FB', [
      ...blobs(S, [[-180, -160, 620, '#FFF0C9'], [400, 420, 300, '#FFF0C9'], [-120, 1560, 360, '#D3E6F7']]),
      LC(I, 'color', 300, 80, 80),
      T('FIGHTING!', 30, 200, 540, 60, { font: 'Montserrat', size: PT(44), weight: 800, color: '#E0805F', lh: 1, ls: 0.25, name: '영문 머리말' }),
      HL(T, '대회에 나가는\n친구들 응원해요', 30, 270, 540, 260, 92, { font: 'Jua', weight: 400, color: '#2C5E91', lh: 1.15, name: '제목' }),
      ...CARD(I, S, 'ra-ev-contest', 300, 820, 480, 0),
      S('rect', 40, 1120, 520, 400, { fill: WHITE, radius: 30, name: '명단 칸' }),
      ...names.flatMap(([a, b], i) => { const y = 1150 + i * 120; return [T(a, 60, y, 170, 100, { font: 'Jua', size: PT(40), weight: 400, color: '#4A88C7', align: 'left', valign: 'middle', sizing: 'fixed', lh: 1, name: '종목' }),
        T(b, 230, y, 310, 100, { size: PT(40), weight: 700, color: '#2E3B52', align: 'left', valign: 'middle', sizing: 'fixed', fitText: true, fitMax: PT(40), lh: 1, name: '선수 이름' })]; }),
      HL(T, '6월 12일(토)  ·  ○○시 실내체육관', 30, 1570, 540, 80, 34, { weight: 700, color: '#2C5E91', name: '일시 · 장소' }),
      T('끝까지 힘내라, 나라차!', 30, 1670, 540, 60, { font: 'Jua', size: PT(40), weight: 400, color: '#E0805F', lh: 1, name: '한 줄' }),
    ], 'X배너 대회 응원')]; });

  /* 19. 연하늘·라일락 — 승급 축하 (5m) */
  add('pa-promo-congrats', 'banner', '라차 파스텔 현수막 · 승급 축하', '축하', '사계절', '라차 인성 펭귄 캐릭터 파스텔 승급 축하 합격 새 띠 승급심사 결과 연하늘 라일락 따뜻한 그림 카드', uid => { const { T, I, S, P } = H(uid); return [P('#E8F0FF', [
    ...blobs(S, [[4300, 380, 620, '#DCD3F6'], [-100, -150, 420, '#FFF0C9'], [3600, 40, 130, '#FFE0D6'], [1500, 760, 140, '#DCD3F6']]),
    ...CARD(I, S, 'ra-ev-congrats', 560, 450, 560, -3),
    S('ellipse', 4230, 170, 560, 560, { fill: WHITE, opacity: 0.8, name: '캐릭터 동그라미' }),
    RIMG(I, 'hi-racha-hello.webp', 677, 790, 4240, 170, 560),
    T('CONGRATULATIONS', 1000, 95, 3000, 75, { font: 'Montserrat', size: PT(56), weight: 800, color: '#7C8FD8', lh: 1, ls: 0.3, name: '영문 머리말' }),
    HL(T, '새 띠를 축하해요! 승급 합격', 1000, 185, 3000, 310, 285, { font: 'Jua', weight: 400, color: '#3B4A86', name: '제목' }),
    T('한 단계 더 자란 나라차 친구들, 정말 멋져요', 1000, 525, 3000, 85, { size: PT(66), weight: 600, color: '#5C6BA6', lh: 1, name: '한 줄' }),
    LC(I, 'color', 2500, 680, 100),
  ], '승급 축하 현수막')]; });

  /* 새 현수막이 앞에 오게: 현수막 무리 맨 앞(templates12 바로 앞)에 */
  const Lst = NC.tpl.list, at = Lst.findIndex(t => t.cat === 'banner');
  if (at < 0) list.forEach(t => Lst.push(t)); else Lst.splice(at, 0, ...list);
})();
