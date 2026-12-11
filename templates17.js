/* 템플릿 17: 비즈하우스 3단 접지 엽서 귀여운형 5종 (2026-12-11) — 성탄 · 새해(양띠) · 선물 상자 · 눈 내리는 날 긴 편지 · 한 해 수련 상장
   쪽 1 = 바깥면, 쪽 2 = 안쪽면. 도구(T·I·S·P·E, flip)는 templates15.js의 NC.pc. 글꼴은 Jua(제목)·Gamja Flower(손글씨) 두 가지만 */
(function () {
  if (!window.NC || !NC.pc) return;
  const { mk, flip, add } = NC.pc, R = v => Math.round(v * 100) / 100, INK = '#4A3A34';
  const kit = uid => {
    const d = mk(uid), { T, I, S } = d;
    const J = (t, x, y, w, h, size, color, st) => T(t, x, y, w, h, Object.assign({ font: 'Jua', size, color: color || INK, lh: 1.2 }, st));
    const G = (t, x, y, w, h, size, color, st) => T(t, x, y, w, h, Object.assign({ font: 'Gamja Flower', size: Math.round((size + 1) * 10) / 10, color: color || INK, lh: 1.32 }, st));
    const em = (c, x, y, s, st) => I('assets/emoji/emoji_u' + c + '.svg', x, y, s, s, Object.assign({ name: '그림' }, st));
    const box = (x, y, w, h, fill, st) => S('rect', x, y, w, h, Object.assign({ fill }, st));
    const dot = (cx, cy, r, fill, st) => S('ellipse', cx - r, cy - r, r * 2, r * 2, Object.assign({ fill }, st));
    const shade = (cx, y, w, st) => S('ellipse', cx - w / 2, y - w * 0.07, w, w * 0.14, Object.assign({ fill: '#7C93A5', opacity: 0.25, name: '그림자' }, st));
    /* 손 흔드는 라차(배경 없음): 가운데 cx, 발끝 yb, 키 h */
    const ra = (cx, yb, h, st) => { const w = h * 677 / 790; return [shade(cx + h * 0.02, yb - h * 0.035, h * 0.62), I('assets/virtue/hi-racha-hello.webp', R(cx - w / 2), R(yb - h), R(w), R(h), Object.assign({ name: '라차' }, st))]; };
    /* 장면 그림 카드: 흰 테 + 둥근 모서리 */
    const scene = (f, x, y, s) => [box(x - 2.4, y - 2.4, s + 4.8, s + 4.8, '#FFFFFF', { radius: s * 0.08, shadow: true, shC: '#6B4E3D', shA: 0.2, shX: 0, shY: 0.8, shB: 1.4, name: '흰 테' }), I('assets/virtue/' + f + '.webp', x, y, s, s, { radius: s * 0.055, fit: 'cover', name: '라차 장면' })];
    const lines = (x, y, w, n, gap, c) => Array.from({ length: n }, (_, i) => S('line', x, y + i * gap - 0.5, w, 1, { stroke: c || '#D8B9A8', strokeW: 0.35, dash: '1.2 1.2', name: '적는 줄' }));
    const path = (p, x, y, w, h, st) => Object.assign({ id: uid(), type: 'path', d: p, vw: w, vh: h, x, y, w, h, rot: 0, fill: '', stroke: '', strokeW: 0, opacity: 1, name: '' }, st);
    /* 언덕: 왼쪽부터 봉우리 높이(위에서 잰 mm) 목록 */
    const hill = (x, y, w, h, tops, fill, st) => { const n = tops.length - 1, sx = w / n; let p = `M0 ${tops[0]}`; for (let i = 0; i < n; i++) { const a = R(sx * i + sx / 2); p += ` C${a} ${tops[i]} ${a} ${tops[i + 1]} ${R(sx * (i + 1))} ${tops[i + 1]}`; } return path(p + ` L${w} ${h} L0 ${h} Z`, x, y, w, h, Object.assign({ fill, name: '언덕' }, st)); };
    /* 눈송이 점(늘 같은 자리) */
    const snow = (x, y, w, h, n, seed, c) => { let s = seed; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; return Array.from({ length: n }, () => { const q = 0.6 + r() * 1.1; return dot(R(x + q + r() * (w - 2 * q)), R(y + q + r() * (h - 2 * q)), R(q), c || '#FFFFFF', { opacity: 0.9, name: '눈' }); }); };
    const card = (x, y, w, h, st) => box(x, y, w, h, '#FFFFFF', Object.assign({ radius: 5, shadow: true, shC: '#6B5A4E', shA: 0.16, shX: 0, shY: 0.6, shB: 1.2, name: '흰 카드' }, st));
    const pill = (t, x, y, w, h, size, bg, c) => [S('pill', x, y, w, h, { fill: bg, name: '알약' }), J(t, x, R(y + h / 2 - size * 0.212), w, R(size * 0.424), size, c || '#FFFFFF')];
    const logo = (cx, y, w) => I('asset:brand-horizontal', R(cx - w / 2), y, w, R(w * 0.192), { name: '나라차 로고' });
    return Object.assign({}, d, { J, G, em, box, dot, shade, ra, scene, lines, path, hill, snow, card, pill, logo });
  };
  const L = { align: 'left' }, SIGN = '나라차태권도 관장님과 사범님들이';
  const KW = ' 3단 엽서 접지 카드 비즈하우스 라차 펭귄 귀여운 어린이 편지 ';
  const put = t => add(Object.assign({}, t, { kw: t.kw + KW, tags: Object.assign({ age: '어린이', season: '겨울', occasion: '명절·인사' }, t.tags) }));

  /* ───────── 1. 성탄 · 라차의 크리스마스 (304×150) ───────── */
  put({ id: 'pc3-cute-xmas', name: '3단 엽서 · 라차의 크리스마스', fmt: 'pc3a', w: 304, h: 150, kw: '성탄 성탄절 크리스마스 산타 선물 연말', build(uid) {
    const k = kit(uid), { J, G, I, S, P, em, box, ra, scene, lines, hill, snow, card, logo } = k, red = '#D8453F', green = '#2F7D5B';
    return [P('#FFF6EA', [
      box(-2, -2, 102, 154, '#FAD6CF', { name: '날개 바탕' }), box(202, -2, 104, 154, '#C9E6DB', { name: '앞표지 바탕' }),
      ...snow(205, 4, 12, 84, 9, 11), ...snow(290, 4, 11, 84, 9, 23), ...snow(4, 4, 92, 9, 5, 5), ...snow(4, 44, 12, 50, 5, 7), ...snow(84, 64, 12, 34, 4, 2),
      hill(-4, 108, 312, 46, [12, 6, 14, 8, 12, 14, 8, 12], '#FFFFFF'),
      /* 날개 */
      G('두근두근, 무엇이 있을까?', 8, 14, 84, 9, 17, INK), J('한 번 더 열어 봐!', 8, 24, 84, 13, 28, red),
      k.shade(50, 117, 54), em('1f381', 18, 51, 64), em('2728', 8, 60, 16), em('2728', 77, 46, 16, { flip: true }),
      G('왼쪽 끝을 잡고 활짝!', 8, 129, 84, 8, 15, green),
      /* 뒷면 */
      ...ra(151, 106, 46), G('눈이 와도 신나는 곳,\n우리 도장에서 또 만나자!', 108, 32, 86, 17, 16, INK), logo(151, 130, 44),
      /* 앞표지 */
      J('라차의', 212, 10, 82, 8, 18, green), J('크리스마스', 208, 17.5, 90, 18, 43, red),
      S('arch', 214, 39, 78, 89, { fill: '#FFFFFF', name: '창틀' }), I('assets/virtue/ra-hol-christmas.webp', 218, 43, 70, 80, { fit: 'cover', clip: 'arch', name: '창 안의 라차' }),
      hill(202, 118, 106, 36, [4, 7, 5, 4, 7], '#FFFFFF', { name: '눈 쌓인 창턱' }),
      em('1f384', 203.5, 92, 35), em('26c4', 270, 101, 29),
      J('{이름만}에게', 212, 133, 82, 8, 15, red),
    ], '바깥면'), P('#D9EEF3', [
      ...snow(5, 4, 90, 7, 6, 3), ...snow(104, 42, 24, 60, 11, 8), ...snow(180, 42, 20, 40, 8, 4), ...snow(206, 4, 13, 68, 7, 6), ...snow(289, 4, 11, 68, 7, 12),
      hill(-4, 88, 312, 66, [26, 22, 30, 14, 12, 24, 14, 20], '#EDF7FA'), hill(-4, 104, 312, 50, [10, 14, 8, 16, 14, 18, 10, 12], '#FFFFFF'),
      /* 왼쪽 편지 */
      J('{이름만+아},\n메리 크리스마스!', 11, 12, 84, 18, 20, red, L),
      G('올 한 해 씩씩하게 땀 흘린\n네가 정말 멋졌어.\n넘어져도 다시 일어나던 모습,\n우리는 다 보고 있었단다.\n웃음 가득한 성탄절 보내렴!', 11, 34, 84, 42, 16.5, INK, L),
      G(SIGN, 11, 78, 84, 7, 13, green, L),
      em('26c4', 14, 89, 30), em('1f384', 58, 86, 34),
      G('부모님, 한 해 동안 믿고 맡겨 주셔서\n고맙습니다. 따뜻한 성탄 보내세요.', 11, 125.5, 84, 15, 13, INK, L),
      /* 가운데 깜짝 장면 */
      J('짠!', 108, 8, 90, 21, 48, red), G('라차가 선물 들고 달려왔어', 108, 30, 90, 8, 16, INK),
      ...ra(153, 134, 88), em('1f381', 108, 109, 29), em('1f381', 178, 117, 20),
      /* 오른쪽: 장면 + 손글씨 */
      ...scene('hi-12-cooperation', 224, 11, 60),
      card(212, 80, 85, 60), J('너에게 쓰는 한마디', 218, 84.5, 73, 7, 13, green), ...lines(219, 101, 71, 5, 8.2),
    ], '안쪽면')];
  } });

  /* ───────── 2. 새해 · 라차의 새해 인사 (304×150, 2027 양띠) ───────── */
  put({ id: 'pc3-cute-newyear', name: '3단 엽서 · 라차의 새해 인사', fmt: 'pc3a', w: 304, h: 150, kw: '새해 설날 연하장 신년 2027 양띠 양 다짐', build(uid) {
    const k = kit(uid), { J, G, S, P, em, box, ra, scene, lines, hill, card, pill, logo, path } = k, co = '#E2604B', gr = '#3F7A3C', sh = '1f411';
    const wish = (y, c, e, t) => [card(109, y, 88, 30), k.dot(120, y + 15, 8, c), em(e, 114, y + 9, 12), J(t, 132, y + 3.2, 60, 6, 12, INK, L), ...lines(132, y + 17.5, 59, 2, 7.5)];
    return [P('#FFF8E6', [
      box(-2, -2, 102, 154, '#FFEDB5', { name: '날개 바탕' }), box(202, -2, 104, 154, '#FFE1D2', { name: '앞표지 바탕' }),
      k.dot(253, 88, 40, '#FFB08A', { fillType: 'gradient', g1: '#FF9A7B', g2: '#FFCF96', gAngle: 90, name: '새해 해' }),
      hill(-4, 100, 312, 54, [14, 8, 18, 10, 16, 18, 8, 14], '#DDEEC9'), hill(-4, 112, 312, 42, [8, 14, 6, 12, 8, 12, 7, 12], '#C5E2AC'),
      /* 날개: 폴짝 양 */
      G('양 한 마리, 두 마리, 세 마리…', 8, 14, 84, 9, 17, INK), J('한 번 더 열어 봐!', 8, 24, 84, 13, 28, co),
      path('M0 58 Q24 0 52 52', 20, 34, 52, 58, { stroke: '#E8A93C', strokeW: 0.16, dash: '0.1 2', cap: 'round', name: '폴짝 자국' }),
      em(sh, 8, 88, 25, { flip: true }), em(sh, 30, 50, 31, { flip: true, rot: -8 }), em(sh, 53, 74, 42, { flip: true }),
      G('왼쪽 끝을 잡고 폴짝!', 8, 131, 84, 8, 15, '#3B7038'),
      /* 뒷면 */
      G('새해에도 라차와 함께\n한 뼘 더 자라자!', 108, 32, 86, 17, 16, INK), ...ra(151, 112, 46), logo(151, 131, 44),
      /* 앞표지 */
      J('새해 복\n많이 받아!', 208, 9, 90, 33, 37, co, { lh: 1.15 }),
      ...ra(245, 132, 82), em(sh, 262, 98, 36, { flip: true }),
      ...pill('2027 양띠 해', 232, 135.5, 42, 8.5, 13, co),
    ], '바깥면'), P('#FFF6E2', [
      hill(-4, 100, 312, 54, [22, 14, 24, 30, 28, 26, 22, 24], '#DDEEC9'), hill(-4, 114, 312, 40, [14, 10, 16, 18, 16, 20, 14, 16], '#C5E2AC'),
      /* 왼쪽 편지 */
      J('{이름만+아},\n새해 복 많이 받아!', 11, 12, 84, 18, 20, co, L),
      G('작년보다 키도 마음도\n훌쩍 자란 네가 자랑스러워.\n올해는 어떤 일에 도전해 볼까?\n천천히 가도 괜찮아.\n우리가 늘 옆에서 응원할게!', 11, 34, 84, 42, 16.5, INK, L),
      G(SIGN, 11, 78, 84, 7, 13, gr, L),
      em(sh, 12, 94, 24), em(sh, 42, 87, 42, { flip: true }),
      /* 가운데 다짐 */
      J('나의 새해 다짐', 109, 9, 88, 11, 24, co),
      ...wish(24, '#FFD3C6', '1f94b', '태권도, 이것만은 꼭!'), ...wish(58, '#FFE7A3', '1f4da', '공부와 생활은 이렇게!'), ...wish(92, '#D5EBC2', '2764', '가족과 친구에게는'),
      G('다 적었으면 큰 소리로 “태권!”', 109, 132, 88, 8, 15, '#3B7038'),
      /* 오른쪽 */
      ...scene('ra-hol-seollal', 214, 13, 80),
      G('부모님, 새해 복 많이 받으세요.\n올해도 아이의 걸음마다\n곁에서 힘껏 돕겠습니다.', 211, 99.5, 86, 24, 15, INK),
      G('나라차태권도 드림', 211, 132, 86, 8, 14, '#3B7038'),
    ], '안쪽면')];
  } });

  /* ───────── 3. 선물 상자 (160×240, 위·아래 덮개를 닫으면 리본 묶인 상자) ───────── */
  put({ id: 'pc3-cute-gift', name: '3단 엽서 · 라차의 선물 상자', fmt: 'pc3b', w: 160, h: 240, kw: '연말 성탄 크리스마스 선물 상자 리본 감사', build(uid) {
    const k = kit(uid), { J, G, S, P, em, box, ra, scene, lines, card, logo } = k, red = '#DB4A47', ink = INK, green = '#2F7D5B';
    const ribbon = (y, h) => [box(70, y, 20, h, '#E9605A', { name: '리본' }), box(73, y, 2, h, '#F7A49F', { name: '리본 결' }), box(85, y, 2, h, '#F7A49F', { name: '리본 결' })];
    const dots = (x, y, w, h, c, st) => S('dots', x, y, w, h, Object.assign({ fill: c, cell: 5, name: '점무늬' }, st));
    const b = 173.5;
    return [P('#FFF6EC', [
      /* 위 덮개(상자 뚜껑) */
      ...flip([box(-2, 0, 164, 68.5, '#F8C5C1', { name: '뚜껑' }), dots(-2, 0, 164, 61, '#FFFFFF', { opacity: 0.55 }), box(-2, 61, 164, 7.5, '#F1A7A4', { name: '뚜껑 테' }), ...ribbon(0, 68.5), em('1f380', 47, -3, 66)], 0, 0, 160, 66.5),
      /* 뒷면 */
      G('오늘도 선물 같은 하루!', 12, 78, 136, 8, 16, ink), ...ra(80, 146, 52), logo(80, 154, 46),
      /* 아래 덮개(상자 몸통): 위 26mm는 뚜껑에 가려짐 */
      ...flip([box(-2, b - 2, 164, 68.5, '#FCE4DF', { name: '몸통' }), dots(-2, b + 26, 164, 40.5, '#FFFFFF', { opacity: 0.8 }), ...ribbon(b - 2, 68.5),
        S('pill', 30, b + 6.5, 100, 16, { fill: '#FFFFFF', name: '알약' }), J('한 번 더 열어 봐!', 34, b + 6.5, 92, 16, 24, red, { valign: 'middle' }),
        ...ra(37, b + 64.5, 37),
        card(72, b + 33, 77, 26, { radius: 4, shadow: true, shC: '#8A4A40', shA: 0.2, shX: 0, shY: 0.6, shB: 1, name: '이름표' }), k.dot(77.5, b + 46, 1.6, '#FCE4DF'),
        J('{이름만}에게', 80, b + 36, 65, 10, 20, red), G('마음을 담은 선물이야', 80, b + 47.5, 65, 8, 14, ink)], 0, b, 160, 66.5),
    ], '바깥면'), P('#FFF9F0', [
      box(-2, -2, 164, 68.5, '#FAD3CE', { name: '위 칸' }), dots(-2, -2, 164, 68.5, '#FFFFFF', { opacity: 0.45 }), box(-2, 173.5, 164, 68.5, '#DCEFE4', { name: '아래 칸' }),
      /* 위: 짠 */
      J('짠!', 12, 7, 78, 24, 56, red, L), J('라차의 선물이 도착했어', 12, 33, 82, 8, 17, ink, L), G('{이름만+아}, 올해도 고마웠어!', 12, 44, 82, 8, 16, ink, L),
      ...ra(128, 63, 58), em('1f381', 90, 36, 27),
      /* 가운데: 장면 + 편지 */
      ...scene('kg-12-love', 13, 82, 76),
      J('올 한 해,\n참 잘 자랐어', 98, 79, 54, 16, 18, red, L),
      G('서툴던 발차기가\n어느새 이렇게 힘차졌네.\n열심히 배우고 웃어 준\n네가 우리의 선물이야.\n따뜻한 겨울 보내렴!', 98, 98, 56, 40, 15, ink, L),
      G('나라차태권도\n관장님과 사범님들이', 98, 143, 54, 15, 14, green, L),
      /* 아래: 손글씨 */
      card(12, 180, 136, 41), J('너에게 쓰는 손편지', 18, 183.5, 124, 7, 13, green), ...lines(20, 199, 120, 3, 8.5, '#B9D3C4'),
      G('부모님, 한 해 동안 믿고 맡겨 주셔서 고맙습니다.', 12, 224.5, 136, 7, 13, ink),
    ], '안쪽면')];
  } });

  /* ───────── 4. 눈 내리는 날 긴 편지 (126×295) ───────── */
  put({ id: 'pc3-cute-letter', name: '3단 엽서 · 눈 내리는 날, 긴 편지', fmt: 'pc3d', w: 126, h: 295, kw: '겨울 눈 연말 성탄 긴 편지 손편지 눈사람', build(uid) {
    const k = kit(uid), { J, G, S, P, em, box, ra, scene, lines, card, logo, hill, snow, path } = k, bl = '#2E6FA3', red = '#DB4A47', ink = '#3F4652', b = 206;
    const step = (p, x, y, w, h) => path(p, x, y, w, h, { stroke: '#9CC3DF', strokeW: 0.3, dash: '0.1 3.4', cap: 'round', name: '발자국' });
    return [P('#E4F1FA', [
      /* 위 덮개 = 앞표지 */
      ...flip([box(-2, 0, 130, 91, '#CBE3F4', { name: '하늘' }), ...snow(5, 4, 116, 4, 6, 9), ...snow(38, 36, 14, 12, 4, 17), ...snow(96, 34, 24, 14, 6, 8), ...snow(5, 34, 12, 6, 2, 5), hill(-4, 46, 134, 45, [14, 4, 12, 2, 10], '#E3F1FA'),
        J('눈 내리는 날', 8, 8, 110, 17, 41, bl), G('라차가 너에게 가고 있어', 8, 26, 110, 8, 16, ink),
        em('1f384', 6, 42, 32), em('1f384', 104, 51, 20), hill(-4, 64, 134, 27, [6, 10, 4, 8, 4], '#FFFFFF'), ...ra(74, 85, 50)], 0, 0, 126, 89),
      /* 뒷면 */
      ...snow(6, 94, 114, 8, 8, 21), ...snow(6, 118, 114, 24, 12, 4), hill(-4, 156, 134, 52, [14, 6, 14, 8], '#FFFFFF'),
      G('첫눈처럼 반가운 너에게', 10, 106, 106, 8, 16, ink), em('26c4', 22, 128, 36), ...ra(76, 166, 48), logo(63, 185, 46),
      /* 아래 덮개: 위 61mm는 앞표지에 가려짐, 아래 28mm가 앞에 보임 */
      ...flip([box(-2, b - 2, 130, 91, '#FFFFFF', { name: '눈밭' }), hill(-4, b - 6, 134, 54, [1, 1, 1], '#EAF5FC', { name: '하늘빛' }), hill(-4, b + 34, 134, 30, [8, 2, 10, 3], '#FFFFFF'),
        G('뽀드득, 뽀드득… 거의 다 왔어', 10, b + 7, 106, 8, 15, ink), J('한 번 더 열어 봐!', 8, b + 16, 110, 13, 29, red), em('26c4', 49, b + 31, 28), em('1f384', 14, b + 33, 24), em('1f384', 91, b + 36, 20),
        J('{이름만}에게', 10, b + 69, 106, 11, 22, bl)], 0, b, 126, 89),
    ], '바깥면'), P('#CBE3F4', [
      ...snow(76, 5, 46, 26, 9, 13), ...snow(5, 64, 8, 8, 2, 3), ...snow(44, 52, 34, 14, 5, 5),
      hill(-4, 48, 134, 250, [44, 26, 8, 2], '#E3F1FA'), hill(-4, 62, 134, 236, [38, 30, 14, 6], '#FFFFFF'),
      hill(-4, 92, 134, 206, [0, 5, 9, 6], '#CFE5F4'), hill(-4, 198, 134, 100, [9, 4, 9, 5], '#FFFFFF'),
      /* 위: 출발 */
      J('{이름만+아},\n창밖을 봐!', 11, 10, 72, 23, 26, bl, L), G('하얀 눈이 내려온 날,\n라차가 길을 나섰어.', 11, 35, 60, 14, 15, ink, L),
      em('1f384', 8, 59, 30), ...ra(96, 78, 46),
      step('M70 0 C56 12 30 6 22 22', 22, 78, 72, 22),
      /* 가운데: 편지 */
      card(11, 98, 104, 98, { radius: 6 }),
      J('올 한 해 정말 애썼어', 18, 105, 90, 9, 19, red),
      G('추운 날에도 도복을 챙겨 입고\n씩씩하게 “태권!” 외치던 너.\n힘들어도 한 번 더 해 보던\n그 마음이 참 예뻤단다.\n내년에도 우리 같이\n한 걸음씩 걸어가자.', 18, 115, 90, 47, 16, ink),
      G('부모님, 늘 믿어 주셔서 고맙습니다.\n온 가족 포근한 겨울 보내세요.', 18, 167.5, 90, 14, 13, bl), G(SIGN, 18, 184, 90, 8, 13.5, ink),
      /* 아래: 도착 + 손글씨 */
      ...scene('kg-12-love', 14, 214, 44),
      J('드디어 도착!', 66, 216, 52, 10, 22, red, L), G('이 선물은\n{이름만} 거야.\n꼭 안아 줄게!', 66, 229, 52, 24, 15.5, ink, L),
      ...lines(12, 270, 102, 3, 8.4, '#9CC3DF'),
    ], '안쪽면')];
  } });

  /* ───────── 5. 한 해 수련 상장 카드 (192×280) ───────── */
  put({ id: 'pc3-cute-badge', name: '3단 엽서 · 올해도 수고했어요 (수련 상장)', fmt: 'pc3c', w: 192, h: 280, kw: '연말 상장 칭찬 수료 한 해 마무리 별점', build(uid) {
    const k = kit(uid), { J, G, I, S, P, em, box, ra, scene, lines, card, pill, logo } = k, co = '#E2604B', gr = '#2F7D5B', ink = INK, b = 187;
    const rate = (y, t) => [J(t, 112, y, 20, 8, 13, ink, { align: 'left', valign: 'middle' }), ...[0, 1, 2, 3, 4].map(i => S('star', 129 + i * 8.6, y + 0.3, 7.4, 7.4, { fill: '#FFFDF3', stroke: '#E8B33C', strokeW: 0.5, name: '색칠할 별' }))];
    const good = (y) => [em('2b50', 24, y - 8.5, 9), ...lines(35, y, 66, 1, 1)];
    return [P('#FFF9EA', [
      /* 위 덮개 = 앞표지 */
      ...flip([box(-2, 0, 196, 95, '#FFE7A6', { name: '앞표지 바탕' }), S('burst', 94, 1, 95, 90, { fill: '#FFF2CC', points: 18, inner: 0.86, name: '빛' }), I('assets/virtue/kg-06-gratitude-soft.webp', 93, 6, 96, 84, { name: '꽃다발 라차' }),
        ...pill('{이름만}의 한 해 수련 상장', 13, 14, 80, 10, 15, co), J('올해도\n수고했어요', 12, 29, 92, 40, 46, ink, { align: 'left', lh: 1.18 }), G('꽃다발은 너에게 주는 거야!', 13, 73, 86, 8, 16, co, L)], 0, 0, 192, 93),
      /* 뒷면 */
      G('내일은 오늘보다 한 뼘 더!', 16, 104, 160, 8, 16, ink), ...ra(96, 164, 48), logo(96, 169, 46),
      /* 아래 덮개 */
      ...flip([box(-2, b - 2, 196, 95, '#D3EADF', { name: '아래 덮개 바탕' }), G('두구두구두구…', 16, b + 8, 160, 9, 18, ink), J('상장이 들어 있어, 한 번 더 열어 봐!', 12, b + 18, 168, 13, 27, gr), em('1f3c6', 73, b + 36, 46), em('1f31f', 36, b + 44, 28), em('1f31f', 128, b + 44, 28)], 0, b, 192, 93),
    ], '바깥면'), P('#FFF9EA', [
      box(-2, -2, 196, 95, '#FFE7A6', { name: '위 칸' }), box(-2, 187, 196, 95, '#D3EADF', { name: '아래 칸' }),
      /* 위: 축하 */
      ...scene('ra-ev-congrats', 13, 10, 73),
      J('{이름만+아}, 축하해!', 96, 14, 86, 13, 28, co, L),
      G('매트 위에서 흘린 땀방울이\n반짝반짝 별이 되었어.\n포기하지 않고 한 해를\n멋지게 해낸 너에게\n이 상장을 선물할게!', 96, 32, 86, 46, 18, ink, L),
      /* 가운데: 상장 */
      card(12, 99, 168, 82, { stroke: '#EBB74A', strokeW: 1, radius: 6 }), box(14.5, 101.5, 163, 77, '', { stroke: '#F5DA97', strokeW: 0.4, radius: 4.5, name: '안쪽 테' }),
      J('한 해 수련 상장', 22, 105.5, 148, 12, 27, co), G('{이름} 어린이는 2026년 한 해 동안 참 잘했습니다.', 22, 119, 148, 8, 15.5, ink),
      J('올해 잘한 점', 24, 132, 77, 7, 14, gr, L), ...good(150), ...good(161.5), ...good(173),
      J('별을 색칠해 봐', 112, 132, 62, 7, 14, gr, L), ...rate(142, '인사'), ...rate(153.5, '끈기'), ...rate(165, '용기'),
      /* 아래: 관장님 한마디 */
      J('관장님 한마디', 13, 193.5, 110, 9, 19, gr, L), card(12, 205, 114, 53), ...lines(20, 218, 98, 4, 10, '#B9D3C4'),
      G('부모님, 한 해 동안 함께해 주셔서 고맙습니다.', 13, 260, 116, 7, 13.5, ink, L), G(SIGN, 13, 267, 116, 7, 13, gr, L),
      I('assets/virtue/kg-05-courtesy-soft.webp', 121, 203, 72, 63.5, { name: '인사하는 라차' }),
    ], '안쪽면')];
  } });
})();
