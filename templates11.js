/* 템플릿 11: 현수막·배너 16종 — 2026-12-07 팀장님 「현수막 카테고리를 템플릿에 새롭게 만들고 만들어줘」
   현수막 원칙(옥외 광고 실무):
   · 10~30m 밖에서 읽히게 — 제목 한 줄은 높이의 40% 안팎, 글은 세 층(머리말·제목·한 줄 안내)까지만, 굵은 고딕
   · 바탕색 하나 + 글자색 둘, 바탕과 글자는 명도 차이를 크게(남색·노랑 / 홍색·금 / 흰 바탕·남색)
   · 안전 여백: 가로 5m 40mm · 3m 30mm · 세로 현수막 30mm · X배너 25mm(거치대 구멍) · A1 입간판 10mm — 글자·로고는 그 안쪽
   · 전화번호는 크게(체험·모집), 로고는 한 곳, 그림은 크게 한 장(라차 원본 또는 선 그림 요소)
   · 제목·이름 줄은 「글자 크기 자동 맞춤」 — 글을 길게 고쳐도 상자 안에서 줄어듦
   크기: SIZES의 banner(5000×900) · banner3(3000×700) · banner-v(800×2000) · xbanner(600×1800) · sign-a1(594×841) */
window.NC = window.NC || {};
(function () {
  if (!NC.tpl || !NC.tpl.list) return;
  const NAVY = '#14285C', NAVY2 = '#21407F', YEL = '#FFD53D', RED = '#C8202F', CRIM = '#B5162B', GOLD = '#E8C66A', GOLD_T = '#FFE39A', WHITE = '#ffffff', INK = '#1A1A1A', CREAM = '#FFF7E3', NIGHT = '#1C2340', HANJI = '#F5EFE2';
  const PT = mm => Math.round(mm / 0.3528); /* 글자 높이(mm) → pt */
  const H = uid => ({
    T: (text, x, y, w, h, st) => Object.assign({ id: uid(), type: 'text', text, x, y, w, h, rot: 0, font: 'Pretendard', size: 12, weight: 700, italic: false, color: INK, align: 'center', lh: 1.2, ls: 0, strokeW: 0, strokeC: WHITE, shadow: false, shC: '#000000', shA: 0.25, shX: 0.6, shY: 0.7, shB: 0.4, bg: '', pad: 0, opacity: 1, valign: 'top', name: '' }, st),
    I: (ref, x, y, w, h, st) => Object.assign({ id: uid(), type: 'image', src: ref, x, y, w, h, rot: 0, fit: 'contain', pos: '50% 50%', flip: false, radius: 0, opacity: 1, name: '' }, st),
    S: (kind, x, y, w, h, st) => Object.assign({ id: uid(), type: 'shape', kind, x, y, w, h, rot: 0, fill: '', stroke: '', strokeW: 0, radius: 0, opacity: 1, name: '' }, st),
    P: (bg, els, label) => ({ id: uid(), bg, els, label }),
    /* 선 그림 요소를 상자에 맞춰 넣기 (요소 화면과 같은 모양) */
    E: (id, x, y, w, h, st) => { const it = NC.elems && NC.elems.get(id); if (!it) return []; const sx = w / it.w, sy = h / it.h, k = Math.min(sx, sy);
      return it.make(uid).map(e => Object.assign(e, { x: x + e.x * sx, y: y + e.y * sy, w: e.w * sx, h: e.h * sy }, e.type === 'text' ? { size: Math.round(e.size * k * 10) / 10 } : {}, st || {})); },
  });
  /* 제목 줄: 상자 크기 고정 + 글자 크기 자동 맞춤(넘치면 줄어듦) */
  const HL = (T, text, x, y, w, h, em, st) => T(text, x, y, w, h, Object.assign({ size: PT(em), fitText: true, fitMax: PT(em), sizing: 'fixed', valign: 'middle', lh: 1.05 }, st));
  const LOGO_R = 566.93 / 109.25; /* 가로 로고 비율 */
  const logo = (I, kind, x, y, w) => I('asset:brand-horizontal' + (kind ? '-' + kind : ''), x, y, w, Math.round(w / LOGO_R * 10) / 10, { name: '로고' });
  const R = { kick: 'assets/racha/racha-highkick-solid.webp', guard: 'assets/racha/racha-guard.webp', side: 'assets/racha/racha-sidekick-solid.webp', /* -solid: 원본은 도복 흰 곳이 비어 있어 색 바탕이 비침 → 안쪽을 흰색으로 채운 판 */ rlogo: 'assets/racha/racha-logo.webp', recruit: 'assets/virtue/ra-ev-recruit.webp', congrats: 'assets/virtue/ra-ev-congrats.webp', contest: 'assets/virtue/ra-ev-contest.webp', camp: 'assets/virtue/ra-ev-camp.webp' };
  const PHONE = '010-0000-0000', ADDR = '○○시 ○○구 ○○로 00, 2층';
  const KW = '현수막 플래카드 플랜카드 펼침막 배너 옥외 대형 출력 실사';
  const FMT = { banner: [5000, 900, '가로 현수막 5×0.9m'], banner3: [3000, 700, '가로 현수막 3×0.7m'], 'banner-v': [800, 2000, '세로 현수막 0.8×2m'], xbanner: [600, 1800, 'X배너 60×180cm'], 'sign-a1': [594, 841, '입간판 A1'] };
  const list = [];
  const add = (id, fmt, name, occasion, season, kw, build) => { const [w, h, sz] = FMT[fmt]; list.push({ id, cat: 'banner', fmt, name: `${name} (${sz.replace(/^.* /, '')})`, w, h, tags: { format: '현수막', season, age: '', occasion, biz: '태권도장' }, kw: `${KW} ${sz} ${kw}`, build }); };

  /* ================= 가로 현수막 5m × 0.9m ================= */
  /* 1. 수련생 모집 · 남색 — 왼쪽 로고, 가운데 노랑 큰 제목, 오른쪽 라차 */
  add('bn5-recruit-navy', 'banner', '수련생 모집 현수막 · 남색과 노랑', '모집', '사계절', '모집 신규 수련생 입관 체험 무료 체험 남색 노랑 라차', uid => { const { T, I, S, P } = H(uid); return [P(NAVY, [
    logo(I, 'white', 130, 300, 1000),
    T('태권도로 키우는 바른 인성', 130, 530, 1000, 80, { size: PT(64), weight: 700, color: GOLD_T, lh: 1, name: '로고 아래 한 줄' }),
    S('rect', 1250, 210, 10, 480, { fill: 'rgba(255,255,255,.22)', name: '구분선' }),
    HL(T, '신규 수련생 모집', 1360, 100, 2700, 430, 380, { font: 'Black Han Sans', weight: 400, color: YEL, name: '제목' }),
    HL(T, `무료 체험 수업 · 문의 ${PHONE}`, 1360, 570, 2700, 150, 112, { weight: 800, color: WHITE, name: '안내 · 전화' }),
    S('ellipse', 4200, 100, 700, 700, { fill: YEL, name: '라차 뒤 원' }),
    I(R.kick, 4218, 80, 664, 760, { name: '라차 그림' }),
  ], '모집 현수막')]; });

  /* 2. 입상 축하 · 홍색과 금 — 祝·賀 월계수, 금색 이중 테 (전통 축하 현수막) */
  add('bn5-congrats-red', 'banner', '대회 입상 축하 현수막 · 홍색과 금', '축하', '사계절', '축하 입상 우승 종합 우승 대회 시합 메달 금메달 선수단 홍색 금색 월계수 축 祝', uid => { const { T, S, P, E } = H(uid); return [P(CRIM, [
    S('rect', 58, 58, 4884, 784, { stroke: GOLD, strokeW: 9, name: '금색 테' }), S('rect', 86, 86, 4828, 728, { stroke: GOLD, strokeW: 3, opacity: 0.7, name: '안쪽 테' }),
    ...E('bd-laurel-gold', 190, 170, 560, 560), T('祝', 190, 335, 560, 230, { font: 'Noto Serif KR', size: PT(215), weight: 900, color: GOLD_T, lh: 1, name: '祝' }),
    ...E('bd-laurel-gold', 4250, 170, 560, 560), T('賀', 4250, 335, 560, 230, { font: 'Noto Serif KR', size: PT(215), weight: 900, color: GOLD_T, lh: 1, name: '賀' }),
    HL(T, '제12회 ○○시장배 태권도대회', 860, 120, 3280, 170, 135, { weight: 800, color: WHITE, name: '대회 이름' }),
    HL(T, '종합 우승을 축하합니다', 860, 290, 3280, 370, 330, { font: 'Black Han Sans', weight: 400, color: GOLD_T, name: '제목' }),
    HL(T, '함께 땀 흘린 선수단과 응원해 주신 학부모님께 감사드립니다  ·  나라차태권도', 860, 675, 3280, 110, 80, { weight: 600, color: '#FFE9EC', name: '감사 한 줄' }),
  ], '입상 축하 현수막')]; });

  /* 3. 겨울방학 특강 — 왼쪽 남색 눈 내리는 띠, 오른쪽 과목 알약 */
  add('bn5-winter-class', 'banner', '겨울방학 특강 현수막 · 눈꽃과 남색', '모집', '겨울', '겨울방학 방학 특강 겨울 특강 줄넘기 품새 체력 겨루기 모집 눈 눈꽃', uid => { const { T, I, S, P, E } = H(uid);
    const pills = ['줄넘기', '품새', '체력 단련', '겨루기'], pw = 560, gap = 50, x0 = 1640 + (2560 - (pills.length * pw + (pills.length - 1) * gap)) / 2;
    return [P('#EAF3FC', [
      S('rect', 0, 0, 1520, 900, { fill: NAVY, name: '왼쪽 띠' }),
      ...E('ad-snowfall', 80, 70, 1360, 760, { opacity: 0.5 }),
      logo(I, 'white', 480, 75, 560),
      T('WINTER', 0, 230, 1520, 220, { font: 'Montserrat', size: PT(195), weight: 800, color: WHITE, lh: 1, ls: 0.06, name: '영문 제목' }),
      T('SPECIAL CLASS', 0, 462, 1520, 90, { font: 'Montserrat', size: PT(78), weight: 700, color: '#9FC2F0', lh: 1, ls: 0.22, name: '영문 부제' }),
      T('2027', 0, 590, 1520, 110, { font: 'Montserrat', size: PT(96), weight: 800, color: YEL, lh: 1, ls: 0.1, name: '연도' }),
      HL(T, '겨울방학 특강 모집', 1640, 80, 2560, 380, 330, { font: 'Black Han Sans', weight: 400, color: NAVY, name: '제목' }),
      ...pills.flatMap((p, i) => [S('pill', x0 + i * (pw + gap), 490, pw, 150, { fill: WHITE, stroke: '#B9CFEC', strokeW: 5, name: '과목 알약' }), T(p, x0 + i * (pw + gap), 490, pw, 150, { size: PT(82), weight: 800, color: NAVY, valign: 'middle', sizing: 'fixed', lh: 1, name: '과목' })]),
      HL(T, `1월 4일 ~ 2월 26일 · 평일 오후 · 문의 ${PHONE}`, 1640, 680, 2560, 130, 86, { weight: 700, color: '#2D4A7C', name: '기간 · 전화' }),
      I(R.side, 4250, 150, 710, 621, { name: '라차 그림' }),
    ], '겨울방학 특강 현수막')]; });

  /* 4. 새해 인사 · 남색 밤과 금 — 학과 소나무 금선 */
  add('bn5-newyear', 'banner', '새해 인사 현수막 · 남색과 금 학', '명절', '겨울', '새해 신년 신정 근하신년 새해 복 많이 받으세요 정미년 2027 연하 인사 학 두루미 소나무 금색', uid => { const { T, S, P, E } = H(uid); return [P(NIGHT, [
    S('rect', 52, 52, 4896, 796, { stroke: '#8C7A50', strokeW: 4, name: '금색 테' }),
    ...E('ny-crane-gold', 150, 200, 1000, 500),
    ...E('ny-pine-gold', 3960, 205, 853, 640),
    T('謹 賀 新 年', 1200, 115, 2600, 130, { font: 'Noto Serif KR', size: PT(96), weight: 700, color: '#C9A96E', lh: 1, ls: 0.2, name: '근하신년' }),
    HL(T, '새해 복 많이 받으세요', 1200, 260, 2600, 380, 262, { font: 'Nanum Myeongjo', weight: 800, color: '#F1DDA6', name: '제목' }),
    T('2027 정미년 새해 아침  ·  나라차태권도 관장과 지도진 일동', 1200, 690, 2600, 100, { font: 'Nanum Myeongjo', size: PT(70), weight: 700, color: '#D8C9A0', lh: 1, name: '서명' }),
  ], '새해 인사 현수막')]; });

  /* 5. 설날 인사 · 한지와 단청 띠 — 복주머니·방패연 */
  add('bn5-seol', 'banner', '설날 인사 현수막 · 한지와 복주머니', '명절', '겨울', '설날 설 구정 명절 인사 복된 설 복주머니 방패연 연 단청 한지 전통', uid => { const { T, S, P, E } = H(uid); return [P(HANJI, [
    S('rect', 50, 55, 4900, 12, { fill: '#9E2B2B', name: '위 띠' }), S('rect', 50, 78, 4900, 4, { fill: '#B08D57', name: '위 금선' }), S('rect', 50, 818, 4900, 4, { fill: '#B08D57', name: '아래 금선' }), S('rect', 50, 833, 4900, 12, { fill: '#9E2B2B', name: '아래 띠' }),
    ...E('mj-bok-red', 260, 160, 497, 580),
    ...E('ny-plum', 3950, 230, 900, 600),
    T('2027 설날', 900, 150, 3200, 120, { font: 'Nanum Myeongjo', size: PT(92), weight: 800, color: '#9E2B2B', lh: 1, ls: 0.3, name: '머리말' }),
    HL(T, '복된 설 맞으십시오', 900, 280, 3200, 380, 300, { font: 'Song Myung', weight: 400, color: '#23211F', name: '제목' }),
    T('넉넉한 마음으로 새해를 여는 나라차태권도 가족이 되겠습니다', 900, 680, 3200, 100, { font: 'Gowun Batang', size: PT(74), weight: 700, color: '#6B665E', lh: 1, name: '한 줄' }),
  ], '설날 인사 현수막')]; });

  /* 6. 개관·이전 오픈 — 빨강 GRAND OPEN 띠, 라차 로고 그림 */
  add('bn5-open', 'banner', '개관·오픈 현수막 · GRAND OPEN', '오픈', '사계절', '개관 오픈 그랜드 오픈 이전 신규 개원 새로 문을 엽니다 할인 이벤트 도복 증정 빨강', uid => { const { T, I, S, P } = H(uid); return [P(WHITE, [
    S('rect', 0, 0, 1650, 900, { fill: RED, name: '왼쪽 띠' }),
    logo(I, 'mono', 445, 105, 760),
    T('GRAND\nOPEN', 0, 330, 1650, 470, { font: 'Montserrat', size: PT(225), weight: 900, color: WHITE, lh: 0.98, ls: 0.02, name: '영문 제목' }),
    HL(T, '나라차태권도 ○○점', 1800, 110, 2380, 170, 128, { weight: 800, color: RED, name: '지점 이름' }),
    HL(T, '새롭게 문을 엽니다', 1800, 290, 2380, 350, 300, { font: 'Black Han Sans', weight: 400, color: NAVY, name: '제목' }),
    HL(T, `개관 기념 첫 달 수련비 할인 · 도복 증정 · ${PHONE}`, 1800, 675, 2380, 120, 80, { weight: 700, color: '#333333', name: '혜택 · 전화' }),
    I(R.rlogo, 4250, 45, 709, 810, { name: '라차 로고 그림' }),
  ], '개관 현수막')]; });

  /* ================= 가로 현수막 3m × 0.7m ================= */
  /* 7. 신입 수련생 모집 · 노랑 — 라차 장면 액자 + 남색 전화 알약 */
  add('bn3-recruit-yellow', 'banner3', '신입 수련생 모집 현수막 · 노랑', '모집', '사계절', '모집 신입 신규 수련생 체험 무료 체험 노랑 라차 장면', uid => { const { T, I, S, P } = H(uid); return [P(YEL, [
    S('rect', 50, 50, 600, 600, { fill: WHITE, radius: 60, name: '그림 액자' }),
    I(R.recruit, 72, 72, 556, 556, { fit: 'cover', radius: 46, name: '라차 장면' }),
    logo(I, 'navy', 1530, 62, 620),
    HL(T, '신입 수련생 모집', 720, 195, 2230, 280, 255, { font: 'Black Han Sans', weight: 400, color: NAVY, name: '제목' }),
    S('pill', 880, 500, 1910, 150, { fill: NAVY, name: '전화 알약' }),
    T(`무료 체험 수업  ${PHONE}`, 880, 500, 1910, 150, { size: PT(88), weight: 800, color: YEL, valign: 'middle', sizing: 'fixed', fitText: true, fitMax: PT(88), lh: 1, name: '체험 · 전화' }),
  ], '모집 현수막')]; });

  /* 8. 승품·승단 합격 축하 · 남색 — 금 휘장, 이름 띠 */
  add('bn3-dan-pass', 'banner3', '승품·승단 합격 축하 현수막 · 남색과 금', '축하', '사계절', '승품 승단 승급 심사 합격 축하 국기원 품 단 검은띠 명단 이름 금색 휘장', uid => { const { T, I, S, P, E } = H(uid); return [P(NAVY, [
    ...E('bd-laurel-gold', 120, 55, 440, 440), T('祝', 120, 180, 440, 200, { font: 'Noto Serif KR', size: PT(165), weight: 900, color: GOLD_T, lh: 1, name: '祝' }),
    logo(I, 'white', 105, 545, 470),
    HL(T, '2027년 ○월 국기원 승품·승단 심사', 560, 60, 2380, 120, 78, { weight: 700, color: '#B8C4E6', name: '머리말' }),
    HL(T, '승품·승단 합격을 축하합니다', 560, 185, 2380, 250, 200, { font: 'Black Han Sans', weight: 400, color: GOLD_T, name: '제목' }),
    S('rect', 600, 470, 2300, 175, { fill: 'rgba(255,255,255,.09)', radius: 24, name: '이름 띠' }),
    HL(T, '홍길동 1품  ·  김나라 2품  ·  이차차 1단  ·  박태권 1품', 630, 478, 2240, 160, 82, { weight: 800, color: WHITE, name: '합격자 이름' }),
  ], '합격 축하 현수막')]; });

  /* 9. 신입생 환영 · 학교 앞 — 삼각 깃발 줄, 라차 둘 */
  add('bn3-school-welcome', 'banner3', '입학 축하·신입생 환영 현수막 · 깃발', '축하', '봄', '입학 축하 신입생 환영 초등학교 1학년 학교 앞 새 학기 깃발 라차', uid => { const { T, I, P, E } = H(uid); return [P(WHITE, [
    ...E('dc-bunting', 40, 32, 1460, 170), ...E('dc-bunting', 1500, 32, 1460, 170),
    I(R.guard, 55, 215, 330, 452, { name: '라차 그림' }),
    I(R.kick, 2590, 215, 393, 452, { name: '라차 그림 2' }),
    HL(T, '○○초등학교 입학을 축하합니다', 420, 215, 2140, 250, 175, { font: 'Black Han Sans', weight: 400, color: NAVY, name: '제목' }),
    HL(T, '씩씩하고 건강한 학교생활, 나라차태권도가 응원합니다', 420, 475, 2140, 95, 68, { weight: 700, color: RED, name: '한 줄' }),
    logo(I, '', 1260, 580, 460),
  ], '환영 현수막')]; });

  /* 10. 송년 발표회 · 밤하늘과 금 반짝임 */
  add('bn3-yearend-show', 'banner3', '송년 발표회 현수막 · 밤하늘과 금', '행사', '겨울', '송년 발표회 송년회 연말 시범 공연 발표 행사 초대 반짝 금색 밤', uid => { const { T, I, P, E } = H(uid); return [P('#16182B', [
    ...E('ad-sparkles', 50, 60, 850, 510), ...E('ad-sparkles', 2100, 130, 850, 510),
    T('2026 NARACHA YEAR-END SHOW', 300, 70, 2400, 90, { font: 'Montserrat', size: PT(58), weight: 700, color: '#D9B86C', lh: 1, ls: 0.3, name: '영문 머리말' }),
    HL(T, '나라차 송년 발표회', 300, 175, 2400, 270, 235, { weight: 900, color: WHITE, name: '제목' }),
    HL(T, '12월 ○일(토) 오후 2시  ·  ○○아트홀 대공연장', 300, 465, 2400, 100, 74, { weight: 700, color: '#E8D7A8', name: '날짜 · 장소' }),
    logo(I, 'white', 1290, 585, 420),
  ], '송년 발표회 현수막')]; });

  /* 11. 대회 응원 · 빨강 — 왼쪽 정렬 큰 제목, 라차 높이 차기 */
  add('bn3-cheer', 'banner3', '대회 응원 현수막 · 빨강 파이팅', '대회', '사계절', '대회 응원 시합 선수단 파이팅 화이팅 출전 겨루기 품새 빨강 라차', uid => { const { T, I, S, P } = H(uid); return [P('#D3202F', [
    HL(T, '제○회 ○○협회장배 태권도 대회', 90, 60, 2250, 110, 76, { weight: 800, color: '#FFE0A3', align: 'left', name: '대회 이름' }),
    HL(T, '나라차 선수단 파이팅!', 90, 175, 2250, 290, 228, { font: 'Black Han Sans', weight: 400, color: WHITE, align: 'left', name: '제목' }),
    S('pill', 90, 495, 1480, 140, { fill: WHITE, name: '날짜 알약' }),
    T('2027. ○. ○.(토)  ○○체육관', 90, 495, 1480, 140, { size: PT(70), weight: 800, color: '#D3202F', valign: 'middle', sizing: 'fixed', fitText: true, fitMax: PT(70), lh: 1, name: '날짜 · 장소' }),
    logo(I, 'mono', 1670, 513, 560),
    I(R.kick, 2395, 40, 539, 620, { name: '라차 그림' }),
  ], '대회 응원 현수막')]; });

  /* ================= 세로 현수막 0.8m × 2m ================= */
  /* 12. 세로 · 수련생 모집 — 남색, 세 줄 큰 제목, 라차, 노랑 전화 */
  add('bnv-recruit', 'banner-v', '세로 현수막 · 수련생 모집 남색', '모집', '사계절', '세로 현수막 모집 신규 수련생 체험 남색 노랑 라차', uid => { const { T, I, S, P } = H(uid); return [P(NAVY, [
    logo(I, 'white', 80, 95, 640),
    T('NEW MEMBERS 2027', 0, 262, 800, 60, { font: 'Montserrat', size: PT(42), weight: 700, color: '#9FB3E0', lh: 1, ls: 0.22, name: '영문 머리말' }),
    HL(T, '신규\n수련생\n모집', 45, 345, 710, 790, 230, { font: 'Black Han Sans', weight: 400, color: YEL, lh: 1.08, name: '제목' }),
    S('ellipse', 130, 1180, 540, 540, { fill: NAVY2, name: '라차 뒤 원' }),
    I(R.kick, 140, 1140, 521, 600, { name: '라차 그림' }),
    S('pill', 60, 1790, 680, 150, { fill: YEL, name: '전화 알약' }),
    T(`문의 ${PHONE}`, 60, 1790, 680, 150, { size: PT(55), weight: 800, color: NAVY, valign: 'middle', sizing: 'fixed', fitText: true, fitMax: PT(55), lh: 1, name: '전화' }),
  ], '세로 모집 현수막')]; });

  /* 13. 세로 · 입상 축하 — 홍색과 금, 祝 월계수 */
  add('bnv-congrats', 'banner-v', '세로 현수막 · 대회 입상 축하 홍색', '축하', '사계절', '세로 현수막 축하 입상 우승 종합 우승 대회 홍색 금색 월계수 祝', uid => { const { T, I, S, P, E } = H(uid); return [P(CRIM, [
    S('rect', 40, 40, 720, 1920, { stroke: GOLD, strokeW: 7, name: '금색 테' }),
    ...E('bd-laurel-gold', 150, 90, 500, 500), T('祝', 150, 250, 500, 190, { font: 'Noto Serif KR', size: PT(180), weight: 900, color: GOLD_T, lh: 1, name: '祝' }),
    T('○○시장배\n태권도대회', 60, 650, 680, 300, { size: PT(112), weight: 800, color: WHITE, lh: 1.25, name: '대회 이름' }),
    HL(T, '종합\n우승', 60, 960, 680, 560, 255, { font: 'Black Han Sans', weight: 400, color: GOLD_T, lh: 1.05, name: '제목' }),
    T('함께 땀 흘린\n선수단과 학부모님께\n감사드립니다', 60, 1565, 680, 260, { size: PT(56), weight: 600, color: '#FFE9EC', lh: 1.45, name: '감사 글' }),
    logo(I, 'mono', 160, 1852, 480),
  ], '세로 축하 현수막')]; });

  /* ================= X배너 60 × 180cm ================= */
  /* 14. X배너 · 무료 체험 안내 — 남색 머리, 3단계, 빨강 전화 */
  add('xb-trial', 'xbanner', 'X배너 · 무료 체험 수업 안내', '모집', '사계절', 'X배너 엑스배너 입간판 체험 무료 체험 수업 안내 단계 예약 상담 등록', uid => { const { T, I, S, P } = H(uid);
    const steps = [['전화·문자 예약', '편한 시간을 알려 주세요'], ['체험 수업 50분', '도복 없이 편한 옷으로'], ['상담과 등록', '아이에게 맞는 반 안내']];
    return [P(WHITE, [
      S('rect', 0, 0, 600, 700, { fill: NAVY, name: '머리 띠' }),
      logo(I, 'white', 70, 70, 460),
      T('FREE TRIAL CLASS', 0, 205, 600, 50, { font: 'Montserrat', size: PT(34), weight: 700, color: '#9FB3E0', lh: 1, ls: 0.22, name: '영문 머리말' }),
      HL(T, '무료\n체험 수업', 30, 275, 540, 300, 128, { font: 'Black Han Sans', weight: 400, color: YEL, lh: 1.08, name: '제목' }),
      I(R.guard, 160, 560, 280, 384, { name: '라차 그림' }),
      ...steps.flatMap(([a, b], i) => { const y = 1000 + i * 172; return [S('ellipse', 50, y, 124, 124, { fill: i === 1 ? RED : NAVY, name: '번호 원' }), T(String(i + 1), 50, y, 124, 124, { font: 'Montserrat', size: PT(64), weight: 800, color: WHITE, valign: 'middle', sizing: 'fixed', lh: 1, name: '번호' }), T(a, 200, y + 6, 370, 60, { size: PT(44), weight: 800, color: NAVY, align: 'left', lh: 1.1, name: '단계' }), T(b, 200, y + 70, 370, 50, { size: PT(30), weight: 500, color: '#555555', align: 'left', lh: 1.1, name: '단계 설명' })]; }),
      S('pill', 40, 1540, 520, 120, { fill: RED, name: '전화 알약' }),
      T(PHONE, 40, 1540, 520, 120, { font: 'Montserrat', size: PT(56), weight: 800, color: WHITE, valign: 'middle', sizing: 'fixed', fitText: true, fitMax: PT(56), lh: 1, name: '전화' }),
      T(`나라차태권도 · ${ADDR}`, 25, 1690, 550, 50, { size: PT(23), weight: 500, color: '#555555', lh: 1.2, name: '주소' }),
    ], 'X배너 체험')]; });

  /* 15. X배너 · 부별 수련 시간표 — 크림 바탕, 흰 칸 여섯 줄 */
  add('xb-schedule', 'xbanner', 'X배너 · 부별 수련 시간표', '안내', '사계절', 'X배너 엑스배너 입간판 시간표 수련 시간 부별 유아부 초등부 중고등부 성인부 안내', uid => { const { T, I, S, P, E } = H(uid);
    const rows = [['14:00', '유아부 (6~7세)'], ['15:00', '초등 저학년'], ['16:00', '초등 고학년'], ['17:00', '초등 통합반'], ['18:30', '중·고등부'], ['20:00', '성인부']];
    return [P(CREAM, [
      logo(I, 'navy', 70, 75, 460),
      HL(T, '부별 수련\n시간표', 30, 210, 540, 290, 118, { font: 'Black Han Sans', weight: 400, color: NAVY, lh: 1.1, name: '제목' }),
      T('월 ~ 금 · 토요일은 특별 수련', 30, 510, 540, 50, { size: PT(32), weight: 700, color: RED, lh: 1.1, name: '요일' }),
      ...rows.flatMap(([t, n], i) => { const y = 600 + i * 140; return [S('rect', 40, y, 520, 120, { fill: WHITE, stroke: '#E8DCC0', strokeW: 2, radius: 18, name: '시간 칸' }), T(t, 70, y, 180, 120, { font: 'Montserrat', size: PT(40), weight: 700, color: NAVY, align: 'left', valign: 'middle', sizing: 'fixed', lh: 1, name: '시각' }), T(n, 240, y, 295, 120, { size: PT(37), weight: 800, color: INK, align: 'right', valign: 'middle', sizing: 'fixed', fitText: true, fitMax: PT(37), lh: 1, name: '반 이름' })]; }),
      ...E('dc-beltband', 40, 1460, 520, 52),
      S('pill', 40, 1550, 520, 120, { fill: NAVY, name: '전화 알약' }),
      T(`상담 ${PHONE}`, 40, 1550, 520, 120, { size: PT(46), weight: 800, color: YEL, valign: 'middle', sizing: 'fixed', fitText: true, fitMax: PT(46), lh: 1, name: '전화' }),
      T(`나라차태권도 · ${ADDR}`, 25, 1700, 550, 50, { size: PT(23), weight: 500, color: '#555555', lh: 1.2, name: '주소' }),
    ], 'X배너 시간표')]; });

  /* ================= 입간판 A1 ================= */
  /* 16. 입간판 · 도장 안내 — 남색 머리, 큰 도장 이름, 검은띠 구분선 */
  add('a1-welcome', 'sign-a1', '입간판 · 어서 오세요 도장 안내', '안내', '사계절', '입간판 A1 도장 안내 어서 오세요 환영 2층 수련 시간 상담 길 안내', uid => { const { T, I, S, P, E } = H(uid); return [P(WHITE, [
    S('rect', 0, 0, 594, 300, { fill: NAVY, name: '머리 띠' }),
    logo(I, 'white', 87, 62, 420),
    T('어서 오세요', 0, 168, 594, 90, { font: 'Black Han Sans', size: PT(70), weight: 400, color: WHITE, lh: 1, name: '인사' }),
    HL(T, '나라차태권도', 30, 335, 534, 120, 90, { font: 'Black Han Sans', weight: 400, color: NAVY, name: '도장 이름' }),
    T('2층으로 올라오세요', 30, 465, 534, 70, { size: PT(48), weight: 800, color: RED, lh: 1.1, name: '안내' }),
    ...E('dc-beltband', 97, 568, 400, 40),
    T(`평일  14:00 ~ 21:30\n토요일  10:00 ~ 13:00\n상담  ${PHONE}`, 30, 635, 534, 165, { size: PT(33), weight: 700, color: '#333333', lh: 1.5, name: '수련 시간 · 전화' }),
  ], '입간판')]; });

  /* 새 현수막을 옛 현수막(3m 기본 5종 등)보다 앞에 — 옛 것은 지우지 않고 뒤로 (12/04 팀장님 「겹쳐도 콘셉트가 다르면 남김」) */
  const L = NC.tpl.list, at = L.findIndex(t => t.cat === 'banner');
  if (at < 0) list.forEach(t => L.push(t)); else L.splice(at, 0, ...list);
})();
