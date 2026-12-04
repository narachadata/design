/* 템플릿 10: 새해 연하장 10종 · 우리 명절 카드 10종 — 2026-12-04 팀장님 「새해 연하장, 우리나라 명절 템플릿을 품위 있게」
   전문가 3인(템플릿 UX · 한국 전통 디자인 · 카피라이터) 검토:
   · 디자인: 먹과 한지 · 남색과 금 · 쪽빛 백자 · 절제한 오방 · 달밤 · 정미년 붉은 양. 여백 8mm, 그림은 카드의 25~35%, 바탕 빼고 3색까지,
     빨강(양·낙관·해·연 꼭지)은 한 장에 한 곳, 글꼴은 두 가지(명조 제목 + 고운바탕 본문, 붓글씨·Cinzel은 제목·보조 줄만), 금은 단색
   · 문구: 「{이름} 님께」 존댓말 견본(메일머지), 한 줄 20자 안팎, 느낌표 없이, 「새해 복 많이 받으세요」는 변주
     서명 — 지인 「임미화 드림」 · 관계자·은사 「나라차태권도 관장 임미화 드림」 · 학부모·수련생 「관장 임미화와 지도진 드림」
   · 날짜: 2027 설날 2/7(일, 연휴 2/6~2/9 대체공휴일) · 정월 대보름 2/21 · 단오 6/9 · 추석 9/15(수, 연휴 9/14~9/16) · 동지 2026-12-22
   그림은 elements3.js의 「새해·명절」 요소를 그대로 씀(요소와 같은 모양) */
window.NC = window.NC || {};
(function () {
  if (!NC.tpl || !NC.tpl.list) return;
  const INK = '#23211F', INK2 = '#6B665E', GOLD = '#B08D57', GOLD_T = '#D8BE8C', LT = '#EDE8DD', NAVY = '#1E2B5A', SSOK = '#24466B', NIGHT = '#1C2340', WINE = '#4A1C22', SHEEP = '#9E2B2B', SIGN = '#2B4C8C', LINE = '#D5CFC2';
  const H = uid => ({
    T: (text, x, y, w, h, st) => Object.assign({ id: uid(), type: 'text', text, x, y, w, h, rot: 0, font: 'Gowun Batang', size: 9, weight: 400, italic: false, color: INK, align: 'center', lh: 1.3, ls: 0, strokeW: 0, strokeC: '#ffffff', shadow: false, shC: '#000000', shA: 0.25, shX: 0.6, shY: 0.7, shB: 0.4, bg: '', pad: 0, opacity: 1, valign: 'top', name: '' }, st),
    I: (ref, x, y, w, h, st) => Object.assign({ id: uid(), type: 'image', src: ref, x, y, w, h, rot: 0, fit: 'contain', pos: '50% 50%', flip: false, radius: 0, opacity: 1, name: '' }, st),
    S: (kind, x, y, w, h, st) => Object.assign({ id: uid(), type: 'shape', kind, x, y, w, h, rot: 0, fill: '', stroke: '', strokeW: 0, radius: 0, opacity: 1, name: '' }, st),
    P: (bg, els, label) => ({ id: uid(), bg, els, label }),
    /* 「새해·명절」 요소를 상자(x,y,w,h)에 맞춰 넣기 */
    E: (id, x, y, w, h, st) => { const it = NC.elems && NC.elems.get(id); if (!it) return []; const sx = w / it.w, sy = h / it.h, k = Math.min(sx, sy);
      return it.make(uid).map(e => Object.assign(e, { x: x + e.x * sx, y: y + e.y * sy, w: e.w * sx, h: e.h * sy }, e.type === 'text' ? { size: Math.round(e.size * k * 10) / 10 } : {}, st || {})); },
  });
  const LOGO = 'asset:brand-horizontal', LOGO_W = 'asset:brand-horizontal-white';
  /* 서명 */
  const NY = '2027년 새해 아침\n', SG = {
    p: NY + '임미화 드림', o: NY + '나라차태권도 관장 임미화 드림', s: NY + '관장 임미화와 지도진 드림',
    seolP: '2027년 설날\n임미화 드림', seolS: '2027년 설날\n관장 임미화와 지도진 드림', chuO: '2027년 한가위\n나라차태권도 관장 임미화 드림', chuS: '2027년 한가위\n관장 임미화와 지도진 드림',
    boreum: '2027년 정월 대보름\n임미화 드림', dano: '2027년 단오\n관장 임미화와 지도진 드림', dongji: '2026년 동지\n임미화 드림' };
  /* 편지 견본 (카피라이터) — 줄바꿈 그대로, 한 줄 20자 안팎 */
  const LN = {
    friend: '새해 아침, 가장 먼저\n{이름} 님께 안부를 전합니다.\n지난해 곁에서 웃어 주셔서\n고마운 날이 많았습니다.\n2027년에도 늘 건강하시고\n자주 얼굴 보며 지내요.',
    sheep: '붉은 양의 해가 밝았습니다.\n양들이 무리 지어 걷듯\n올해도 {이름} 님과 나란히\n천천히, 오래 걷고 싶습니다.\n새해 복 많이 받으시고\n날마다 평안하시기를 바랍니다.',
    org: '지난 한 해 보내 주신 관심과\n도움에 깊이 감사드립니다.\n덕분에 아이들이 더 넓은 곳에서\n배우고 자랄 수 있었습니다.\n새해에도 하시는 일마다\n좋은 결실 맺으시기를 빕니다.',
    formal: '정미년 새해를 맞아\n삼가 인사 올립니다.\n지난해 함께 이룬 일들을\n고마운 마음으로 돌아봅니다.\n올해도 귀 기관의 발전과\n모든 분의 건강을 빕니다.',
    mentor: '새해 아침에 문안 올립니다.\n보내 주신 격려 덕분에\n지난해도 도장을 잘 지켰습니다.\n받은 가르침을 아이들에게\n잘 전하는 것으로 보답하겠습니다.\n올해도 늘 강건하시기를 빕니다.',
    parent: '새해 복 많이 받으십시오.\n지난 한 해 아이를 믿고\n맡겨 주셔서 고맙습니다.\n키가 자란 만큼 마음도 자라\n한결 단단해진 모습이 대견합니다.\n올해도 그 걸음 곁에 있겠습니다.',
    adult: '새해 복 많이 받으세요.\n지난해 바쁜 하루 끝에도\n도장 문을 열어 주셔서 고맙습니다.\n묵묵히 쌓은 시간은 띠보다\n오래 몸에 남는다고 믿습니다.\n올해도 매트 위에서 뵙겠습니다.',
    seolFriend: '설날 아침, 안부 여쭙니다.\n따뜻한 떡국 한 그릇 드시고\n가족과 오붓한 시간 보내세요.\n올해는 {이름} 님 곁에\n좋은 소식이 자주 찾아오기를,\n넉넉한 복 누리시기를 바랍니다.',
    seolKite: '설 명절을 맞아 인사드립니다.\n연이 바람을 타고 오르듯\n올해 아이들의 꿈도\n높이, 멀리 날아오르기를 바랍니다.\n가족 모두 건강하시고\n복된 설 맞으십시오.',
    chuParent: '한가위를 맞아 인사드립니다.\n여름 내내 땀 흘린 아이들이\n가을 들녘처럼 여물었습니다.\n가족과 둘러앉은 자리마다\n웃음이 넉넉하시기를 바랍니다.\n즐거운 추석 보내십시오.',
    chuOrg: '풍요로운 한가위를 맞아\n삼가 인사 올립니다.\n늘 나라차태권도에 보내 주시는\n관심과 도움에 감사드립니다.\n보름달처럼 두루 평안하시고\n넉넉한 명절 보내시기를 빕니다.',
    chuSong: '한가위를 맞아 안부 전합니다.\n둘러앉아 송편을 빚듯\n가족이 함께하는 시간이\n오래 따뜻하게 남기를 바랍니다.\n늘 도장을 믿고 응원해 주셔서\n진심으로 고맙습니다.',
    boreum: '정월 대보름 밤, 첫 보름달에\n{이름} 님의 소원을 함께 빕니다.\n부럼 깨물듯 단단하게,\n달빛처럼 환하게\n올 한 해 채워 가시기를 바랍니다.',
    dano: '단옷날을 맞아 인사드립니다.\n창포물에 머리 감던 옛 풍습처럼\n여름 앞에서 몸과 마음을\n가볍고 맑게 다듬어 봅니다.\n아이들과 함께 더위를 잘 이기고\n건강한 여름 보내시기를 바랍니다.',
    dongji: '동짓날, 한 해 가운데\n가장 긴 밤을 지납니다.\n이제부터 낮이 조금씩 길어지듯\n{이름} 님의 날들에도\n따뜻한 볕이 차오르기를 바랍니다.\n팥죽 한 그릇 같은 안부를 전합니다.',
  };
  /* 받는 분 · 편지글 · 서명 한 벌 */
  const letter = (h, x, y, w, bodyH, txt, o) => { o = o || {}; const { T } = h, c = o.color || INK, al = o.align || 'left';
    return [
      T('{이름} 님께', x, y, w, 7, { font: 'Nanum Myeongjo', size: o.nameSize || 12.5, weight: 800, color: o.nameColor || INK, align: al, lh: 1.15, name: '받는 분' }),
      T(txt, x, y + 10, w, bodyH, { font: 'Gowun Batang', size: o.size || 8.6, lh: 1.62, color: c, align: al, name: '편지글' }),
      T(o.sig, x, y + 12 + bodyH, w, 9, { font: 'Nanum Myeongjo', size: 7.8, weight: 700, color: o.sigColor || SIGN, align: o.sigAlign || (al === 'center' ? 'center' : 'right'), lh: 1.45, name: '서명' }),
    ]; };
  const vline = (S, x, col) => S('rect', x, 14, 0.25, 72, { fill: col || LINE, name: '가는 세로선' });
  const KWNY = '연하장 연하 새해 신년 신년카드 새해카드 새해인사 신년인사 근하신년 謹賀新年 송구영신 해피뉴이어 Happy New Year 2027 정미년 丁未年 양띠 붉은양 양의해 엽서 카드 편지 메일머지 이름 전통 한국 품위 고급 클래식 지인 ';
  const KWMJ = '명절 명절카드 명절인사 전통 한국 품위 고급 엽서 카드 편지 메일머지 이름 지인 학부모 ';
  const list = [];
  const ADD = (id, name, w, h, season, age, kw, build) => list.push({ id, cat: 'card', name, w, h, tags: { format: w > 200 ? 'SNS' : '명함·카드', season, age, occasion: '명절·인사', biz: '태권도장' }, kw: (/^ny/.test(id) ? KWNY : KWMJ) + kw, build });

  /* ═══ 새해 연하장 10종 ═══ */
  /* 1. 붉은 양 한 획 — 먹과 한지, 빨강은 양 하나 (관계자) */
  ADD('ny27-sheep', '연하장 · 붉은 양 한 획 (관계자)', 148, 100, '겨울', '성인', '양 붉은 양 한 획 근하신년 한지 관계자 협력 기관 감사', uid => { const h = H(uid), { T, I, S, P, E } = h; return [P('#F4EFE4', [
    ...E('ny-sheep', 17, 13, 44, 30.8),
    T('謹賀新年', 8, 49, 62, 10, { font: 'Song Myung', size: 21, color: INK, ls: 0.12, lh: 1, name: '제목' }),
    T('丁未年 · 2027 · 근하신년', 8, 62, 62, 4.5, { font: 'Noto Serif KR', size: 6.8, color: INK2, ls: 0.25, lh: 1, name: '부제' }),
    I(LOGO, 19, 81, 40, 7.7, { name: '로고' }), vline(S, 73.5),
    ...letter(h, 80, 12, 60, 56, LN.org, { sig: SG.o }),
  ], '붉은 양')]; });

  /* 2. 매화와 붉은 낙관 — 세로 카드, 세로 제목 (지인) */
  ADD('ny27-plum-seal', '연하장 · 매화와 붉은 낙관 (세로)', 100, 148, '겨울', '성인', '매화 매화나무 낙관 세로 세로쓰기 지인 친구 봄', uid => { const h = H(uid), { T, I, P, E } = h; return [P('#F5F0E6', [
    ...E('ny-plum', 28, 6, 66, 44),
    T('새해 복 많이 받으세요', 9.5, 12, 11, 68, { font: 'Nanum Myeongjo', size: 14, weight: 800, color: INK, vertical: true, ls: 0.06, lh: 1, align: 'left', name: '세로 제목' }),
    ...E('ny-seal-gunha', 9.5, 84, 10, 10),
    ...letter(h, 26, 56, 64, 56, LN.friend, { sig: SG.p }),
    I(LOGO, 36, 134, 28, 5.4, { name: '로고' }),
  ], '매화')]; });

  /* 3. 남색 밤과 학 — 은사·선배께 */
  ADD('ny27-crane-navy', '연하장 · 남색 밤과 학 (은사·선배께)', 148, 100, '겨울', '성인', '학 두루미 남색 네이비 밤 금색 구름 은사 스승 선배 어른', uid => { const h = H(uid), { T, I, P, E } = h; return [P(NAVY, [
    ...E('ny-cloud-corner-dark', 6, 7, 24, 16),
    ...E('ny-crane-gold', 13, 18, 52, 26),
    T('새해 복 많이 받으세요', 8, 52, 62, 7, { font: 'Gowun Batang', size: 13, weight: 700, color: GOLD_T, lh: 1, name: '제목' }),
    T('HAPPY NEW YEAR 2027', 8, 62, 62, 4, { font: 'Cinzel', size: 6.5, weight: 700, color: '#C9A96E', ls: 0.35, lh: 1, name: '부제' }),
    I(LOGO_W, 19, 81, 40, 7.7, { name: '로고' }), vline(h.S, 73.5, '#3A4A7E'),
    ...letter(h, 80, 12, 60, 56, LN.mentor, { sig: SG.o, color: LT, nameColor: '#FFFFFF', sigColor: GOLD_T }),
  ], '남색 밤과 학')]; });

  /* 4. 해와 다섯 봉우리 — 가운데 정렬 격식 (협력 기관·학교) */
  ADD('ny27-ilwol', '연하장 · 해와 다섯 봉우리 (협력 기관)', 148, 100, '겨울', '성인', '일월오봉 해 달 산 봉우리 격식 기관 학교 관공서 협력 근하신년', uid => { const h = H(uid), { T, I, P, E } = h; return [P('#F3EEE4', [
    ...E('ny-ilwol', 42, 8, 64, 28),
    T('謹賀新年', 24, 39, 100, 8.5, { font: 'Song Myung', size: 18, color: INK, ls: 0.15, lh: 1, name: '제목' }),
    T('{이름} 님께', 24, 51, 100, 6, { font: 'Nanum Myeongjo', size: 11, weight: 800, color: INK, lh: 1.15, name: '받는 분' }),
    T('정미년 새해를 맞아 삼가 인사 올립니다.\n지난해 함께 이룬 일들을 고마운 마음으로 돌아봅니다.\n올해도 귀 기관의 발전과 모든 분의 건강을 빕니다.', 18, 59, 112, 15, { font: 'Gowun Batang', size: 8.4, lh: 1.6, color: INK, name: '편지글' }),
    T('2027년 새해 아침 · 나라차태권도 관장 임미화 드림', 18, 77, 112, 4.5, { font: 'Nanum Myeongjo', size: 7.6, weight: 700, color: SIGN, lh: 1, name: '서명' }),
    I(LOGO, 61, 85, 26, 5, { name: '로고' }),
  ], '일월오봉')]; });

  /* 5. 쪽빛 달항아리 (지인) */
  ADD('ny27-moonjar', '연하장 · 쪽빛 달항아리', 148, 100, '겨울', '성인', '달항아리 백자 쪽빛 남색 둥글게 넉넉하게 지인 친구', uid => { const h = H(uid), { T, I, P, E } = h; return [P(SSOK, [
    ...E('ny-moonjar', 19.5, 8, 39, 43.9),
    T('새해에도 둥글고 넉넉하게', 8, 57, 62, 6, { font: 'Nanum Myeongjo', size: 10.5, weight: 800, color: '#F3EEE2', lh: 1, name: '제목' }),
    T('2027 · 丁未', 8, 66, 62, 4, { font: 'Noto Serif KR', size: 6.5, color: GOLD_T, ls: 0.35, lh: 1, name: '부제' }),
    I(LOGO_W, 19, 81, 40, 7.7, { name: '로고' }), vline(h.S, 73.5, '#3B5C82'),
    ...letter(h, 80, 12, 60, 56, LN.friend, { sig: SG.p, color: LT, nameColor: '#FFFFFF', sigColor: GOLD_T }),
  ], '달항아리')]; });

  /* 6. 쪽빛 복주머니 (학부모) */
  ADD('ny27-bokjumeoni', '연하장 · 쪽빛 복주머니 (학부모)', 148, 100, '겨울', '학부모', '복주머니 복 쪽빛 붓글씨 학부모 수련생 가정', uid => { const h = H(uid), { T, I, S, P, E } = h; return [P('#FBF8F2', [
    ...E('mj-bok-ssok', 24, 9, 30, 35),
    T('복 많이 받으세요', 8, 49, 62, 11, { font: 'Nanum Brush Script', size: 26, color: INK, lh: 1, name: '제목' }),
    T('HAPPY NEW YEAR 2027', 8, 63, 62, 4, { font: 'Cinzel', size: 6.2, weight: 700, color: GOLD, ls: 0.35, lh: 1, name: '부제' }),
    I(LOGO, 19, 81, 40, 7.7, { name: '로고' }), vline(S, 73.5),
    ...letter(h, 80, 12, 60, 56, LN.parent, { sig: SG.s, nameColor: SSOK }),
  ], '복주머니')]; });

  /* 7. 절제한 오방 띠 — 세로 (성인 수련생) */
  ADD('ny27-obang', '연하장 · 오방색 띠와 금빛 양 (세로)', 100, 148, '겨울', '성인', '오방색 색동 띠 양 금색 세로 성인 수련생 어른', uid => { const h = H(uid), { T, I, P, E } = h; return [P('#F3EEE4', [
    ...E('mj-obang', 0, 0, 100, 3.5),
    T('새해 복 많이\n받으세요', 10, 15, 80, 20, { font: 'Nanum Myeongjo', size: 17, weight: 800, color: INK, lh: 1.25, name: '제목' }),
    ...E('ny-sheep-goldl', 35, 37, 30, 21),
    ...letter(h, 12, 63, 76, 46, LN.adult, { sig: SG.s, align: 'center' }),
    I(LOGO, 36, 136, 28, 5.4, { name: '로고' }),
  ], '오방 띠')]; });

  /* 8. 금선 양과 운문 — 짙은 자주 (지인) */
  ADD('ny27-sheep-gold', '연하장 · 금선 양과 구름 (자주)', 148, 100, '겨울', '성인', '양 금색 구름 운문 자주 와인 버건디 2027 지인 친구', uid => { const h = H(uid), { T, I, P, E } = h; return [P(WINE, [
    ...E('ny-cloud-corner-dark', 6, 7, 22, 14.7),
    ...E('ny-cloud-corner-dark', 50, 64, 22, 14.7, { rot: 180 }),
    ...E('ny-sheep-gold', 17, 12, 44, 30.8),
    T('2027', 8, 46, 62, 11, { font: 'Cinzel', size: 26, weight: 700, color: GOLD_T, ls: 0.12, lh: 1, name: '제목' }),
    T('정미년 새해 인사', 8, 59, 62, 5, { font: 'Gowun Batang', size: 9, weight: 700, color: '#E9D9C6', ls: 0.2, lh: 1, name: '부제' }),
    I(LOGO_W, 19, 82, 40, 7.7, { name: '로고' }), vline(h.S, 73.5, '#6A3A40'),
    ...letter(h, 80, 12, 60, 56, LN.sheep, { sig: SG.p, color: '#EFE3D8', nameColor: '#FFFFFF', sigColor: GOLD_T }),
  ], '금선 양')]; });

  /* 9. 세한 소나무 — 세로 격식 (기관장·관계자) */
  ADD('ny27-pine', '연하장 · 세한 소나무 (세로 · 격식)', 100, 148, '겨울', '성인', '소나무 세한 솔 먹 격식 기관장 관계자 근하신년 세로', uid => { const h = H(uid), { T, I, P, E } = h; return [P('#F6F3EC', [
    ...E('ny-pine', 16, 8, 68, 51),
    T('謹賀新年', 10, 62, 80, 10, { font: 'Song Myung', size: 21, color: INK, ls: 0.15, lh: 1, name: '제목' }),
    ...letter(h, 12, 77, 76, 46, LN.formal, { sig: SG.o, align: 'center', size: 8.3 }),
    I(LOGO, 38, 140, 24, 4.6, { name: '로고' }),
  ], '세한 소나무')]; });

  /* 10. SNS · 2027 붉은 양 */
  ADD('ny27-sns', '연하장 SNS · 붉은 양 한 획 (2027)', 285.75, 285.75, '겨울', '전체', 'SNS 인스타 정사각 피드 양 붉은 양 새해 인사', uid => { const h = H(uid), { T, I, P, E } = h; return [P('#F4EFE4', [
    ...E('ny-sheep', 78, 42, 130, 91),
    T('새해 복 많이 받으세요', 20, 150, 245.75, 19, { font: 'Nanum Myeongjo', size: 44, weight: 800, color: INK, lh: 1, name: '제목' }),
    T('정미년 새해, 나란히 함께 걷겠습니다.', 20, 180, 245.75, 9, { font: 'Gowun Batang', size: 17, color: INK2, lh: 1, name: '부제' }),
    T('2027 丁未年', 20, 198, 245.75, 7, { font: 'Noto Serif KR', size: 13, color: GOLD, ls: 0.4, lh: 1, name: '연도' }),
    I(LOGO, 108, 238, 70, 13.5, { name: '로고' }),
  ], '붉은 양 SNS')]; });

  /* ═══ 우리 명절 카드 10종 ═══ */
  /* 11. 설날 · 보자기 매듭 (지인) */
  ADD('mj-seol-bojagi', '설날 카드 · 보자기 매듭', 148, 100, '겨울', '성인', '설날 설 구정 보자기 선물 매듭 쪽빛 福 낙관 지인 친구 떡국', uid => { const h = H(uid), { T, I, S, P, E } = h; return [P('#F4EFE4', [
    ...E('mj-bojagi', 19, 10, 40, 33.3),
    T('넉넉한 설 보내세요', 8, 50, 62, 7, { font: 'Nanum Myeongjo', size: 13, weight: 800, color: INK, lh: 1, name: '제목' }),
    T('丁未年 설 · 2027. 2. 7', 8, 60, 62, 4, { font: 'Noto Serif KR', size: 6.5, color: INK2, ls: 0.2, lh: 1, name: '부제' }),
    I(LOGO, 14, 81, 38, 7.3, { name: '로고' }), ...E('ny-seal-bok', 56, 80, 8, 8), vline(S, 73.5),
    ...letter(h, 80, 12, 60, 56, LN.seolFriend, { sig: SG.seolP, nameColor: SSOK }),
  ], '보자기 매듭')]; });

  /* 12. 설날 · 방패연 — 세로 (수련생 가정) */
  ADD('mj-seol-kite', '설날 카드 · 방패연 (세로 · 학부모)', 100, 148, '겨울', '학부모', '설날 설 방패연 연날리기 세로 학부모 수련생 가정 꿈', uid => { const h = H(uid), { T, I, P, E } = h; return [P('#EEF2F3', [
    ...E('mj-kite', 36, 9, 28, 39.4),
    T('새해에는 높이, 멀리', 10, 53, 80, 7, { font: 'Nanum Myeongjo', size: 14, weight: 800, color: INK, lh: 1, name: '제목' }),
    ...letter(h, 12, 65, 76, 47, LN.seolKite, { sig: SG.seolS, align: 'center' }),
    I(LOGO, 37, 137.5, 26, 5, { name: '로고' }),
  ], '방패연')]; });

  /* 13. 설날 SNS · 단청 띠와 福 (휴관 안내 한 줄) */
  ADD('mj-seol-sns', '설날 SNS · 단청 띠와 福 낙관', 285.75, 285.75, '겨울', '전체', '설날 설 SNS 인스타 정사각 단청 福 낙관 휴관 연휴 안내', uid => { const h = H(uid), { T, I, P, E } = h; return [P('#F6F3EC', [
    ...E('mj-dancheong', 0, 0, 285.75, 9.92),
    ...E('mj-dancheong', 0, 275.83, 285.75, 9.92, { rot: 180 }),
    ...E('ny-seal-bok', 125.9, 52, 34, 34),
    T('새해 복 많이 받으세요', 20, 104, 245.75, 18, { font: 'Song Myung', size: 42, color: INK, lh: 1, name: '제목' }),
    T('떡국 한 그릇의 온기가 오래 머물기를.\n넉넉한 설 보내세요.', 20, 134, 245.75, 22, { font: 'Gowun Batang', size: 16, color: INK2, lh: 1.5, name: '부제' }),
    T('설 연휴 2. 6(토) – 2. 9(화) 휴관 · 2. 10(수)부터 정상 수업', 20, 214, 245.75, 7, { font: 'Noto Sans KR', size: 12.5, color: INK2, lh: 1, name: '휴관 안내' }),
    I(LOGO, 108, 236, 70, 13.5, { name: '로고' }),
  ], '설날 SNS')]; });

  /* 14. 정월 대보름 · 쪽빛 달 (지인) */
  ADD('mj-daeboreum', '정월 대보름 카드 · 쪽빛 보름달', 148, 100, '겨울', '성인', '정월 대보름 대보름 정월대보름 보름달 달 구름 소원 부럼 쪽빛 지인', uid => { const h = H(uid), { T, I, P, E } = h; return [P(SSOK, [
    ...E('mj-moon-cloud-ssok', 15, 5, 48, 48),
    T('둥근 달, 둥근 마음', 8, 57, 62, 6.5, { font: 'Nanum Myeongjo', size: 12.5, weight: 800, color: '#F3EEE2', lh: 1, name: '제목' }),
    T('2027. 2. 21 · 정월 대보름', 8, 66, 62, 4, { font: 'Gowun Batang', size: 7, weight: 700, color: GOLD_T, ls: 0.2, lh: 1, name: '부제' }),
    I(LOGO_W, 19, 81, 40, 7.7, { name: '로고' }), vline(h.S, 73.5, '#3B5C82'),
    ...letter(h, 80, 14, 60, 48, LN.boreum, { sig: SG.boreum, color: LT, nameColor: '#FFFFFF', sigColor: GOLD_T }),
  ], '대보름')]; });

  /* 15. 추석 · 보름달과 구름 (관계자) */
  ADD('mj-chuseok-moon', '추석 카드 · 보름달과 구름 (관계자)', 148, 100, '가을', '성인', '추석 한가위 보름달 달밤 구름 운문 관계자 협력 기관 감사', uid => { const h = H(uid), { T, I, P, E } = h; return [P(NIGHT, [
    ...E('mj-moon-cloud', 14, 5, 50, 50),
    T('풍성한 한가위 되세요', 8, 59, 62, 6.5, { font: 'Gowun Batang', size: 12.5, weight: 700, color: '#EDE3C8', lh: 1, name: '제목' }),
    T('2027 한가위 · 음력 팔월 보름', 8, 68, 62, 4, { font: 'Gowun Batang', size: 6.8, color: '#8C93AE', ls: 0.15, lh: 1, name: '부제' }),
    I(LOGO_W, 19, 81, 40, 7.7, { name: '로고' }), vline(h.S, 73.5, '#333C5C'),
    ...letter(h, 80, 12, 60, 56, LN.chuOrg, { sig: SG.chuO, color: LT, nameColor: '#FFFFFF', sigColor: GOLD_T }),
  ], '보름달')]; });

  /* 16. 추석 · 감 가지 (학부모) */
  ADD('mj-chuseok-persimmon', '추석 카드 · 감 가지 (학부모)', 148, 100, '가을', '학부모', '추석 한가위 감 감나무 가을 열매 학부모 수련생 가정', uid => { const h = H(uid), { T, I, S, P, E } = h; return [P('#F5EFE3', [
    ...E('mj-persimmon', 8, 10, 60, 38.2),
    T('넉넉한 한가위', 8, 53, 62, 8, { font: 'Nanum Myeongjo', size: 15, weight: 800, color: INK, lh: 1, name: '제목' }),
    T('2027 秋夕', 8, 64, 62, 4, { font: 'Noto Serif KR', size: 6.8, color: GOLD, ls: 0.35, lh: 1, name: '부제' }),
    I(LOGO, 19, 81, 40, 7.7, { name: '로고' }), vline(S, 73.5),
    ...letter(h, 80, 12, 60, 56, LN.chuParent, { sig: SG.chuS, nameColor: '#8A4A2A' }),
  ], '감 가지')]; });

  /* 17. 추석 · 송편과 솔잎 — 세로 붓글씨 (수련생 가정) */
  ADD('mj-chuseok-songpyeon', '추석 카드 · 송편과 솔잎 (세로)', 100, 148, '가을', '학부모', '추석 한가위 송편 떡 솔잎 붓글씨 세로 학부모 가정 더도 말고 덜도 말고', uid => { const h = H(uid), { T, I, P, E } = h; return [P('#F8F5EE', [
    ...E('mj-songpyeon', 20, 12, 60, 30),
    T('더도 말고 덜도 말고\n한가위만 같아라', 10, 45, 80, 20, { font: 'Nanum Brush Script', size: 22, color: INK, lh: 1.05, name: '제목' }),
    ...letter(h, 12, 69, 76, 45, LN.chuSong, { sig: SG.chuS, align: 'center' }),
    I(LOGO, 37, 137.5, 26, 5, { name: '로고' }),
  ], '송편')]; });

  /* 18. 추석 SNS · 한가위 달밤 (휴관 안내 한 줄) */
  ADD('mj-chuseok-sns', '추석 SNS · 한가위 달밤', 285.75, 285.75, '가을', '전체', '추석 한가위 SNS 인스타 정사각 보름달 달밤 휴관 연휴 안내', uid => { const h = H(uid), { T, I, P, E } = h; return [P(NIGHT, [
    ...E('mj-moon-cloud', 68, 22, 150, 150),
    T('풍성한 한가위 보내세요', 20, 186, 245.75, 16, { font: 'Gowun Batang', size: 36, weight: 700, color: '#EDE3C8', lh: 1, name: '제목' }),
    T('보름달처럼 환하고 넉넉한 한가위 보내시기를 바랍니다.', 20, 208, 245.75, 8, { font: 'Gowun Batang', size: 14, color: '#B9BED3', lh: 1, name: '부제' }),
    T('추석 연휴 9. 14(화) – 9. 16(목) 휴관 · 9. 17(금)부터 정상 수업', 20, 224, 245.75, 7, { font: 'Noto Sans KR', size: 12, color: '#8C93AE', lh: 1, name: '휴관 안내' }),
    I(LOGO_W, 108, 244, 70, 13.5, { name: '로고' }),
  ], '한가위 SNS')]; });

  /* 19. 단오 · 부채와 창포 (학부모) */
  ADD('mj-dano', '단오 카드 · 합죽선과 창포', 148, 100, '여름', '학부모', '단오 수릿날 端午 부채 합죽선 창포 여름 학부모', uid => { const h = H(uid), { T, I, S, P, E } = h; return [P('#EEF1EA', [
    ...E('mj-fan', 12, 10, 54, 31.5),
    T('시원한 여름 맞이하세요', 8, 50, 62, 7, { font: 'Nanum Myeongjo', size: 12, weight: 800, color: INK, lh: 1, name: '제목' }),
    T('단오 端午 · 음력 5월 5일', 8, 60, 62, 4, { font: 'Noto Serif KR', size: 6.6, color: '#4F6B4E', ls: 0.2, lh: 1, name: '부제' }),
    I(LOGO, 19, 81, 40, 7.7, { name: '로고' }), vline(S, 73.5, '#CBD3C6'),
    ...letter(h, 80, 12, 60, 56, LN.dano, { sig: SG.dano, nameColor: '#3E5B3E' }),
  ], '단오')]; });

  /* 20. 동지 · 구구소한도 매화 — 세로 (지인) */
  ADD('mj-dongji', '동지 카드 · 구구소한도 매화 (세로)', 100, 148, '겨울', '성인', '동지 동짓날 팥죽 구구소한도 매화 겨울 긴 밤 봄 지인 연말', uid => { const h = H(uid), { T, I, P, E } = h; return [P('#F6F3EC', [
    ...E('mj-sohan', 29, 6, 42, 56),
    T('긴 밤 지나 봄을 기다리며', 10, 65, 80, 6, { font: 'Nanum Myeongjo', size: 11.5, weight: 800, color: INK, lh: 1, name: '제목' }),
    T('2026 冬至 · 하루 한 잎씩 매화를 칠하며 봄을 기다리던 그림', 10, 73, 80, 4, { font: 'Gowun Batang', size: 6, color: INK2, lh: 1, name: '부제' }),
    ...letter(h, 12, 81, 76, 44, LN.dongji, { sig: SG.dongji, align: 'center', size: 8.3 }),
    I(LOGO, 38, 140, 24, 4.6, { name: '로고' }),
  ], '동지')]; });


  /* ═══ 기념일·축하 카드 10종 (12/04 전문가 3인 — 기획·전통 디자인·카피: 1년 동안 관장이 실제로 보낼 일인데 품위판이 없던 것) ═══
     ○ 자리(심사 달·대회 이름·개관 연수·날짜)는 보내기 전에 꼭 고침 — 내려받기 전 「아직 고칠 자리」 알림에 걸림 */
  const KWGC = '카드 엽서 편지 메일머지 이름 품위 고급 클래식 성인 학부모 지인 ';
  const GADD = (id, name, w, h, season, occasion, kw, build) => list.push({ id, cat: 'card', name, w, h, tags: { format: w > 200 ? 'SNS' : '명함·카드', season, age: '성인', occasion, biz: '태권도장' }, kw: KWGC + kw, build });
  const GL = {
    dan: '흰 띠를 처음 매던 날부터\n오늘 검은 띠에 이르기까지\n넘어지고 다시 선 모든 순간을\n곁에서 지켜볼 수 있어 기뻤습니다.\n띠는 끝이 아니라 새 시작입니다.',
    parents: '도장에서 아이가 배우는 첫 예절은\n고개 숙여 인사하는 일입니다.\n그 마음을 집에서 먼저\n길러 주신 어머님, 아버님께\n깊이 감사드립니다.\n늘 건강하고 평안하시기를 빕니다.',
    teacher: '스승의 날을 맞아 문안 올립니다.\n처음 띠를 매어 주시던 손길을\n아이들 띠를 매어 줄 때마다\n떠올립니다. 배운 그대로\n아이들에게 건네겠습니다.\n늘 강건하시기를 빕니다.',
    welcome: '나라차태권도에 오신 것을\n환영합니다. 처음 입는 도복은\n조금 어색해도 한 달이면\n몸에 꼭 맞게 됩니다.\n서두르지 않고, 한 동작씩\n함께 차근차근 익혀 가겠습니다.',
    graduate: '졸업과 진학을 진심으로\n축하합니다. 추운 날에도\n도장에 나와 기합을 넣던\n모습을 기억합니다. 새 교실에서도\n그 씩씩함으로 첫날을\n힘차게 여시기 바랍니다.',
    sponsor: '보내 주신 후원 덕분에 아이들이 ○○ 대회를 무사히 마쳤습니다.\n땀 흘린 무대 뒤에 늘 계셨던 그 마음을 오래 기억하겠습니다.\n귀 기관의 발전과 모든 분의 건강을 빕니다.',
    getwell: '다치셨다는 소식에\n마음이 쓰였습니다.\n지금은 서두르지 마시고\n몸이 하는 말을 먼저 들어 주세요.\n자리는 비워 두고 기다리겠습니다.\n하루빨리 쾌차하시기를 빕니다.',
    wedding: '두 분의 결혼을 축하드립니다.\n동심결 매듭처럼 두 마음이\n한 번 묶여 풀리지 않기를,\n매트 위에서 보여 주신 성실함으로\n서로의 든든한 짝이 되기를 빕니다.',
    anniv: '나라차태권도가 문을 연 지\n어느덧 ○년이 되었습니다.\n매트 위를 지나간 수많은 기합이\n오늘의 도장을 만들었습니다.\n함께해 주셔서 고맙습니다.\n앞으로도 한결같이 곁에 있겠습니다.',
  };
  const title = (T, txt, x, y, w, st) => T(txt, x, y, w, 7.5, Object.assign({ font: 'Nanum Myeongjo', size: 14, weight: 800, color: INK, lh: 1, name: '제목' }, st));
  const sub = (T, txt, x, y, w, st) => T(txt, x, y, w, 4.5, Object.assign({ font: 'Gowun Batang', size: 7, color: INK2, ls: 0.2, lh: 1, name: '부제' }, st));

  /* 21. 승단 — 세로, 검은 띠 매듭 (1품·1단 수련생) */
  GADD('gc-dan', '승단 축하 카드 · 검은 띠 매듭 (세로)', 100, 148, '사계절', '축하', '승단 승품 1단 1품 초단 검은 띠 검은띠 심사 합격 축하 수련생', uid => { const h = H(uid), { T, I, P, E } = h; return [P('#F7F2E7', [
    ...E('ad-beltknot', 22, 12, 56, 34),
    title(T, '첫 단을 축하합니다', 10, 52, 80),
    sub(T, '初段 · 2027', 10, 61.5, 80, { font: 'Noto Serif KR', size: 6.8, ls: 0.3 }),
    ...E('ad-div-diamond', 30, 68, 40, 4),
    ...E('ad-seal', 72, 51, 4.6, 7.7),
    ...letter(h, 12, 76, 76, 30, GL.dan, { sig: '2027년 ○월 승품·승단 심사를 마치고\n관장 임미화와 지도진 드림', align: 'center', size: 8.3 }),
    I(LOGO, 38, 136, 24, 4.6, { name: '로고' }),
  ], '승단 축하')]; });

  /* 22. 어버이날 — 카네이션 한 송이 (수련생 가정) */
  GADD('gc-parents-day', '어버이날 카드 · 카네이션 한 송이', 148, 100, '봄', '감사', '어버이날 카네이션 부모님 어머님 아버님 5월 8일 감사 학부모 가정', uid => { const h = H(uid), { T, I, S, P, E } = h; return [P('#FAF6EE', [
    ...E('mj-carnation', 27, 9, 24, 36),
    title(T, '늘 고맙습니다', 8, 51, 62),
    sub(T, '5월 8일 어버이날', 8, 61, 62),
    I(LOGO, 19, 81, 40, 7.7, { name: '로고' }), vline(S, 73.5),
    ...letter(h, 80, 12, 60, 54, GL.parents, { sig: '2027년 5월 8일 어버이날\n관장 임미화와 지도진 드림' }),
  ], '어버이날')]; });

  /* 23. 스승의 날 — 소나무와 壽 낙관 (관장의 은사·원로 사범께) */
  GADD('gc-teacher-day', '스승의 날 카드 · 소나무와 壽 (은사께)', 148, 100, '봄', '감사', '스승의 날 스승의날 은사 사범님 관장님 원로 5월 15일 소나무 감사 문안', uid => { const h = H(uid), { T, I, S, P, E } = h; return [P('#F4EFE4', [
    ...E('ny-pine', 13, 8, 52, 39),
    title(T, '가르침을 잇습니다', 8, 51, 62),
    sub(T, '師恩 · 2027. 5. 15', 8, 61, 62, { font: 'Noto Serif KR', size: 6.8, ls: 0.25 }),
    ...E('ny-seal-su', 60, 51.2, 6.8, 6.8),
    I(LOGO, 19, 81, 40, 7.7, { name: '로고' }), vline(S, 73.5),
    ...letter(h, 80, 12, 60, 54, GL.teacher, { sig: '2027년 5월 15일 스승의 날\n나라차태권도 관장 임미화 드림' }),
  ], '스승의 날')]; });

  /* 24. 첫 수련 환영 — 개어 둔 흰 도복 (새 성인 수련생·학부모) */
  GADD('gc-welcome', '첫 수련 환영 카드 · 흰 도복 첫걸음 (성인·학부모)', 148, 100, '사계절', '환영', '환영 입관 신규 새 수련생 첫 수련 첫걸음 도복 성인반 학부모 웰컴', uid => { const h = H(uid), { T, I, S, P, E } = h; return [P('#FAFAF7', [
    ...E('ad-dobok-folded', 17, 8, 44, 38.7),
    title(T, '첫걸음을 환영합니다', 8, 51, 62, { size: 13.5 }),
    T('WELCOME TO NARACHA', 8, 61, 62, 4, { font: 'Cinzel', size: 6.5, weight: 700, color: GOLD, ls: 0.35, lh: 1, name: '부제' }),
    ...E('ad-div-diamond', 24, 68, 30, 3),
    I(LOGO, 19, 81, 40, 7.7, { name: '로고' }), vline(S, 73.5),
    ...letter(h, 80, 12, 60, 54, GL.welcome, { sig: '2027년 ○월 ○일 첫 수련 날\n관장 임미화와 지도진 드림' }),
  ], '첫 수련 환영')]; });

  /* 25. 졸업·진학 — 매화 가지 (졸업하는 수련생) */
  GADD('gc-graduate', '졸업·진학 축하 카드 · 매화 가지', 148, 100, '겨울', '축하', '졸업 진학 입학 초등학교 중학교 고등학교 새 학교 축하 매화 2월 수련생', uid => { const h = H(uid), { T, I, S, P, E } = h; return [P('#F7F2E7', [
    ...E('ny-plum', 11, 10, 56, 37.3),
    title(T, '새 교문 앞에서', 8, 51, 62),
    sub(T, '졸업과 진학을 축하합니다', 8, 61, 62),
    I(LOGO, 19, 81, 40, 7.7, { name: '로고' }), vline(S, 73.5),
    ...letter(h, 80, 12, 60, 54, GL.graduate, { sig: '2027년 2월\n관장 임미화와 지도진 드림' }),
  ], '졸업·진학')]; });

  /* 26. 후원·협찬 감사 — 문살 액자, 가운데 정렬 격식 */
  GADD('gc-sponsor-thanks', '감사 카드 · 문살 액자 (후원·협찬 기관)', 148, 100, '사계절', '감사', '후원 협찬 기관 업체 대회 감사 감사인사 관계자 문살 격식', uid => { const h = H(uid), { T, I, P, E } = h; return [P('#F4EFE4', [
    ...E('ny-frame-munsal', 4, 4, 140, 92),
    T('感謝', 24, 16.5, 100, 5, { font: 'Noto Serif KR', size: 8, color: GOLD, ls: 0.5, lh: 1, name: '부제' }),
    title(T, '깊이 감사드립니다', 24, 23.5, 100, { size: 15 }),
    T('{이름} 님께', 24, 35.5, 100, 6, { font: 'Nanum Myeongjo', size: 11, weight: 800, color: INK, lh: 1.15, name: '받는 분' }),
    T(GL.sponsor, 16, 44, 116, 15, { font: 'Gowun Batang', size: 8.3, lh: 1.6, color: INK, name: '편지글' }),
    T('2027년 ○월 ○일 · 나라차태권도 관장 임미화 드림', 16, 64.5, 116, 4.5, { font: 'Nanum Myeongjo', size: 7.6, weight: 700, color: SIGN, lh: 1, name: '서명' }),
    ...E('ad-seal', 108, 62.6, 4.4, 7.3),
    I(LOGO, 61, 81, 26, 5, { name: '로고' }),
  ], '후원 감사')]; });

  /* 27. 쾌유 기원 — 찻잔과 솔가지 (다친 수련생·학부모·지인) */
  GADD('gc-get-well', '쾌유 카드 · 차 한 잔', 148, 100, '사계절', '위로', '쾌유 쾌차 회복 부상 다침 병문안 위로 안부 찻잔 차 지인 학부모', uid => { const h = H(uid), { T, I, S, P, E } = h; return [P('#F3F1EA', [
    ...E('ad-tea', 23, 11, 32, 32),
    title(T, '편히 쉬고 오세요', 8, 51, 62, { color: '#5E7A5A' }),
    sub(T, '쾌유를 빕니다', 8, 61, 62),
    ...E('ad-div-sprig', 24, 68, 30, 3),
    I(LOGO, 19, 81, 40, 7.7, { name: '로고' }), vline(S, 73.5),
    ...letter(h, 80, 12, 60, 54, GL.getwell, { sig: '2027년 ○월\n관장 임미화와 지도진 드림' }),
  ], '쾌유')]; });

  /* 28. 현충일 SNS — 먹 소나무, 빨강·금 없이 (6/6 일요일이라 휴관 공지 대신 추모) */
  GADD('gc-memorial-day', '현충일 SNS · 소나무와 묵념', 285.75, 285.75, '여름', '기념', '현충일 추모 묵념 사이렌 6월 6일 호국 보훈 소나무 SNS 인스타 밴드', uid => { const h = H(uid), { T, I, S, P, E } = h; const W = 285.75; return [P('#ECEAE4', [
    ...E('ny-pine', 88, 20, 110, 82.5),
    T('기억합니다', 20, 108, W - 40, 15, { font: 'Nanum Myeongjo', size: 36, weight: 800, color: INK, lh: 1, ls: 0.1, name: '제목' }),
    T('6. 6 현충일', 20, 127, W - 40, 8, { font: 'Gowun Batang', size: 18, color: INK2, ls: 0.3, lh: 1, name: '부제' }),
    S('rect', W / 2 - 15, 140, 30, 0.5, { fill: '#B9B4AA', name: '가는 선' }),
    T('나라를 지킨 분들의 희생을\n오늘 다시 마음에 새깁니다.', 20, 149, W - 40, 22, { font: 'Gowun Batang', size: 19, color: INK, lh: 1.6, name: '본문 1' }),
    T('오전 10시, 사이렌이 울리면', 20, 171.5, W - 40, 11, { font: 'Gowun Batang', size: 19, weight: 700, color: NAVY, lh: 1.6, name: '본문 · 시각' }),
    T('나라차 가족 모두 1분간\n고개 숙여 함께합니다.', 20, 182.5, W - 40, 22, { font: 'Gowun Batang', size: 19, color: INK, lh: 1.6, name: '본문 2' }),
    T('2027년 6월 6일\n나라차태권도 관장 임미화와 지도진', 20, 214, W - 40, 17, { font: 'Nanum Myeongjo', size: 18, weight: 700, color: INK2, lh: 1.45, name: '서명' }),
    I(LOGO, W / 2 - 34, 250, 68, 13.1, { name: '로고' }),
  ], '현충일')]; });

  /* 29. 결혼 축하 — 세로, 동심결 (사범·제자) */
  GADD('gc-wedding', '결혼 축하 카드 · 동심결 (세로)', 100, 148, '사계절', '축하', '결혼 결혼식 웨딩 축하 사범 제자 동심결 매듭 노리개 부부', uid => { const h = H(uid), { T, I, P, E } = h; return [P('#F7F2E7', [
    ...E('mj-knot', 40, 8, 20, 45),
    title(T, '한마음으로', 10, 58, 80),
    sub(T, '同心結', 10, 67.5, 80, { font: 'Noto Serif KR', size: 7, ls: 0.5 }),
    ...letter(h, 10, 76, 80, 32, GL.wedding, { sig: '2027년 ○월 ○일\n나라차태권도 관장 임미화 드림', align: 'center', size: 8.2 }),
    I(LOGO, 38, 139, 24, 4.6, { name: '로고' }),
  ], '결혼 축하')]; });

  /* 30. 개관 기념 — 남색과 오방 띠, 금색 숫자 (수련생 가정) */
  GADD('gc-anniversary', '개관 기념 카드 · 남색과 오방 띠', 148, 100, '사계절', '감사', '개관 기념 기념일 주년 창립 오픈 기념 감사 학부모 수련생 가정 남색', uid => { const h = H(uid), { T, I, S, P, E } = h; return [P(NAVY, [
    T('10', 8, 10, 62, 24, { font: 'Song Myung', size: 58, color: GOLD_T, lh: 1, name: '연수 (숫자로 고치기)' }),
    T('주년, 고맙습니다', 8, 38, 62, 7, { font: 'Gowun Batang', size: 13, weight: 700, color: GOLD_T, lh: 1, name: '제목' }),
    T('SINCE 20○○', 8, 49, 62, 4, { font: 'Cinzel', size: 6.8, weight: 700, color: '#C9A96E', ls: 0.35, lh: 1, name: '부제' }),
    ...E('mj-obang', 21, 60, 36, 1.5),
    I(LOGO_W, 19, 81, 40, 7.7, { name: '로고' }), vline(S, 73.5, '#3A4A7E'),
    ...letter(h, 80, 12, 60, 54, GL.anniv, { sig: '2027년 ○월 ○일 개관 ○주년\n관장 임미화와 지도진 드림', color: LT, nameColor: '#FFFFFF', sigColor: GOLD_T }),
  ], '개관 기념')]; });
  NC.tpl.occasionLetters = GL;

  list.forEach(t => NC.tpl.list.push(t));
  NC.tpl.holidayLetters = LN;
})();
