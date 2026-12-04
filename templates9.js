/* 템플릿 9: 어른(성인) 수련생 연말·감사 엽서 10종 — 2026-12-04 팀장님 「겨울 선물(수건)과 함께 주는 엽서의 성인 버전」
   조사(Paperless Post·MOO 2026 경향, 미리캔버스)와 전문가 3인(편집·인쇄·성인 수련생) 검토:
   · 여백 8mm, 그림은 작게·글은 넉넉히, 글꼴 2가지(명조 제목 + 고운바탕 본문), 금색은 단색 오커 #B08D57, 빨강은 한 곳만
   · 편지는 「{이름} 님께」 존댓말(메일머지 {이름}), 느낌표·이모티콘 없이 · 서명 2026년 12월 나라차태권도 관장 임미화와 지도진 드림
   그림은 elements2.js의 「어른 카드」 요소를 그대로 씀(요소와 같은 모양). 크기 148×100mm 가로(엽서) 9종 + 100×148mm 세로 1종 */
window.NC = window.NC || {};
(function () {
  if (!NC.tpl || !NC.tpl.list) return;
  const NAVY = '#1E2B5A', NAVY2 = '#2A3A6E', GOLD = '#B08D57', PINE = '#1F3B33', BURG = '#6E1F2B', INK = '#2A2D33', MIST = '#7A8BA8', GREY = '#8A8F99', SIGN = '#2B4C8C';
  const H = uid => ({
    T: (text, x, y, w, h, st) => Object.assign({ id: uid(), type: 'text', text, x, y, w, h, rot: 0, font: 'Gowun Batang', size: 9, weight: 400, italic: false, color: INK, align: 'left', lh: 1.4, ls: 0, strokeW: 0, strokeC: '#ffffff', shadow: false, shC: '#000000', shA: 0.25, shX: 0.6, shY: 0.7, shB: 0.4, bg: '', pad: 0, opacity: 1, valign: 'top', name: '' }, st),
    I: (ref, x, y, w, h, st) => Object.assign({ id: uid(), type: 'image', src: ref, x, y, w, h, rot: 0, fit: 'contain', pos: '50% 50%', flip: false, radius: 0, opacity: 1, name: '' }, st),
    S: (kind, x, y, w, h, st) => Object.assign({ id: uid(), type: 'shape', kind, x, y, w, h, rot: 0, fill: '', stroke: '', strokeW: 0, radius: 0, opacity: 1, name: '' }, st),
    P: (bg, els, label) => ({ id: uid(), bg, els, label }),
    /* 「어른 카드」 요소를 상자(x,y,w,h)에 맞춰 넣기 */
    E: (id, x, y, w, h, st) => { const it = NC.elems && NC.elems.get(id); if (!it) return []; const sx = w / it.w, sy = h / it.h, k = Math.min(sx, sy);
      return it.make(uid).map(e => Object.assign(e, { x: x + e.x * sx, y: y + e.y * sy, w: e.w * sx, h: e.h * sy }, e.type === 'text' ? { size: Math.round(e.size * k * 10) / 10 } : {}, st || {})); },
  });
  const SIG = '2026년 12월\n나라차태권도 관장 임미화와 지도진 드림';
  /* 편지 견본 — 성인 수련생 말투 (전문가 C: 「사랑하는 ○○에게」·느낌표·이모티콘은 민망, 구체적인 장면과 꾸준함을 알아봐 주는 말) */
  const L = {
    basic: '올 한 해도 바쁜 하루 끝에 도장 문을 열어 주셔서 고맙습니다. 매트 위에 떨어진 땀방울 하나하나가 {이름} 님의 꾸준함이었습니다.\n\n작은 마음으로 수건 두 장을 준비했습니다. 흰색은 도복의 색, 남색은 나라차의 색입니다. 수련 뒤 땀을 닦으실 때 함께한 시간을 떠올려 주시면 좋겠습니다.\n\n새해에도 건강과 평안이 늘 곁에 있기를 바랍니다.',
    parent: '일과 가정을 오가는 바쁜 한 해 속에서도 수련을 놓지 않으셨습니다. 아이와 같은 매트 위에 서는 모습이 도장 모두에게 큰 힘이 되었습니다.\n\n흰 수건에는 처음 도복을 입던 마음을, 남색 수건에는 나라차와 함께한 시간을 담았습니다.\n\n힘차게 내지르던 기합처럼 새해도 씩씩하게 여시고, 가족 모두 건강한 2027년 되십시오.',
    long: '띠의 색보다 귀한 것은 묵묵히 쌓아 온 시간이라 믿습니다. 올해도 한결같이 자리를 지켜 주셔서 고맙습니다.\n\n흰색은 도복의 색, 남색은 나라차의 색. 두 빛깔의 수건에 감사의 마음을 담아 드립니다.\n\n다가오는 해에도 몸과 마음이 단단하시기를, 매트 위에서 다시 반갑게 뵙기를 기다리겠습니다.',
    champ: '나라차의 챔피언은 남을 이기는 1등이 아니라 어제의 나보다 성장한 사람입니다. 올 한 해 그 길을 묵묵히 걸어오신 {이름} 님께 감사와 응원을 전합니다.\n\n흰색은 도복의 색, 남색은 나라차의 색. 수련 뒤 땀을 닦으며 오늘의 나를 한 번 칭찬해 주세요.\n\n새해에도 매트 위에서 함께 땀 흘리며 성장하겠습니다.',
    short: '한 해 동안 매트 위에서 흘리신 땀에 감사드립니다. 흰색은 도복의 색, 남색은 나라차의 색입니다. 수련 뒤 땀을 닦으실 때 함께한 시간을 떠올려 주세요.\n\n건강하고 평안한 새해 맞으십시오.',
  };
  /* 받는 분 · 편지글 · 서명 한 벌 */
  const letter = (h, x, y, w, bodyH, txt, o) => { o = o || {}; const { T } = h, c = o.color || INK, al = o.align || 'left';
    return [
      T('{이름} 님께', x, y, w, 7, { font: 'Nanum Myeongjo', size: o.nameSize || 13, weight: 800, color: o.nameColor || NAVY, align: al, lh: 1.15, name: '받는 분' }),
      T(txt, x, y + 10, w, bodyH, { font: 'Gowun Batang', size: o.size || 9, lh: 1.62, color: c, align: al, name: '편지글' }),
      T(SIG, x, y + 12 + bodyH, w, 9, { font: 'Nanum Myeongjo', size: 8, weight: 700, color: o.sigColor || SIGN, align: o.sigAlign || (al === 'center' ? 'center' : 'right'), lh: 1.45, name: '서명' }),
    ]; };
  const LOGO = 'asset:brand-horizontal', LOGO_W = 'asset:brand-horizontal-white';
  const tags = { format: '명함·카드', season: '겨울', age: '성인', occasion: '감사', biz: '태권도장' };
  const KW = '성인 어른 어른카드 성인카드 엽서 카드 연말 감사 겨울 선물 수건 편지 연하장 크리스마스 메일머지 이름 고급 세련 미니멀';
  const list = [];
  const T9 = (id, name, w, h, kw, build) => list.push({ id: 'adult-' + id, cat: 'card', name: '어른 카드 · ' + name, w, h, tags: Object.assign({}, tags), kw: KW + ' ' + kw, build });

  /* 1. 남색 겨울밤 — 왼쪽 남색 판(눈·초승달·흰 로고), 오른쪽 상아 편지 */
  T9('night', '남색 겨울밤', 148, 100, '남색 네이비 밤 눈 눈꽃 초승달 별 금색', uid => { const h = H(uid), { T, I, S, P, E } = h; return [P('#F7F2E7', [
    S('rect', 8, 8, 60, 84, { fill: NAVY2, radius: 3, name: '남색 판' }),
    ...E('ad-flake-white', 26, 28, 24, 24),
    ...E('ad-flake-white', 13, 14, 6, 6), ...E('ad-flake-white', 54, 17, 5, 5), ...E('ad-flake-white', 15, 45, 4.5, 4.5), ...E('ad-flake-white', 55, 46, 7, 7), ...E('ad-flake-white', 40, 13, 3.5, 3.5),
    T("SEASON'S GREETINGS", 8, 60, 60, 5, { font: 'Cinzel', size: 8, weight: 700, color: '#FFFFFF', align: 'center', ls: 0.15, lh: 1, name: '영문 인사' }),
    T('2026 — 2027', 8, 66, 60, 4, { font: 'Cinzel', size: 6.5, color: '#C9B48A', align: 'center', ls: 0.3, lh: 1, name: '연도' }),
    I(LOGO_W, 18, 78, 40, 7.7, { name: '로고' }),
    ...letter(h, 76, 12, 64, 58, L.basic),
  ], '남색 겨울밤')]; });

  /* 2. 흰 도복 — 개어 둔 도복과 검은 띠, 가는 세로선으로 나눔 */
  T9('dobok', '흰 도복과 검은 띠', 148, 100, '도복 개어 둔 도복 검은띠 유단자 흰색 미니멀 태권도', uid => { const h = H(uid), { T, I, S, P, E } = h; return [P('#FAFAF7', [
    ...E('ad-dobok-folded', 16.3, 16, 45.5, 40),
    T('흰색은 도복의 색', 8, 63, 62, 5, { font: 'Nanum Myeongjo', size: 8.5, weight: 700, color: NAVY, align: 'center', ls: 0.1, lh: 1, name: '그림 설명' }),
    ...E('ad-div-diamond', 24, 70, 30, 3),
    I(LOGO, 17, 80, 44, 8.5, { name: '로고' }),
    S('rect', 71.5, 14, 0.25, 72, { fill: '#D5D8DE', name: '가는 세로선' }),
    ...letter(h, 78, 12, 62, 58, L.long),
  ], '흰 도복')]; });

  /* 3. 두 장의 수건 — 선물(수건)과 「흰색 = 도복, 남색 = 나라차」 */
  T9('towel', '두 장의 수건', 148, 100, '수건 타월 선물 흰색 남색 도복 나라차 Thank you 필기체', uid => { const h = H(uid), { T, I, P, E } = h; return [P('#F7F2E7', [
    ...E('ad-t-thankyou', 12, 10, 54, 19.8),
    ...E('ad-towels', 12, 33, 54, 36.6),
    T('흰색은 도복의 색 · 남색은 나라차의 색', 6, 72, 66, 5, { font: 'Hahmlet', size: 7.5, weight: 500, color: NAVY, align: 'center', lh: 1, name: '그림 설명' }),
    I(LOGO, 17, 82, 44, 8.5, { name: '로고' }),
    ...letter(h, 76, 12, 64, 58, L.basic),
  ], '두 장의 수건')]; });

  /* 4. 검은 띠 한 줄 — 위쪽을 가로지르는 검은 띠, 아래 편지, 낙관과 로고는 오른쪽 */
  T9('belt', '검은 띠 한 줄', 148, 100, '검은띠 띠 가로 매듭 유단자 낙관 수련 修鍊 Cinzel', uid => { const h = H(uid), { T, I, P, E } = h; return [P('#EDE8DC', [
    ...E('ad-beltband', 0, 1, 148, 30),
    T('THANK YOU · 2026', 70, 25, 70, 5, { font: 'Cinzel', size: 8, weight: 700, color: GOLD, align: 'right', ls: 0.25, lh: 1, name: '영문' }),
    T('{이름} 님께', 8, 36, 90, 7, { font: 'Nanum Myeongjo', size: 13, weight: 800, color: INK, lh: 1.15, name: '받는 분' }),
    T(L.long, 8, 45, 92, 40, { font: 'Gowun Batang', size: 8.8, lh: 1.55, color: INK, name: '편지글' }),
    T(SIG.replace('\n', ' '), 8, 88, 100, 5, { font: 'Nanum Myeongjo', size: 7.6, weight: 700, color: SIGN, lh: 1, name: '서명' }),
    ...E('ad-seal', 129, 40, 9, 15),
    I(LOGO, 104, 85, 36, 6.9, { pos: '100% 50%', name: '로고' }),
  ], '검은 띠 한 줄')]; });

  /* 5. 한 해의 수련 — 금색 품새 연무선과 연도 배지, 겨울 솔숲 색 */
  T9('poomsae', '한 해의 수련 · 연무선', 148, 100, '품새 연무선 태극 금색 솔숲 초록 송명 연도 배지', uid => { const h = H(uid), { T, I, P, E } = h; return [P('#F4F1EA', [
    T('한 해의 수련', 8, 13, 62, 10, { font: 'Song Myung', size: 20, color: PINE, align: 'center', lh: 1, name: '제목' }),
    ...E('ad-poomsae-line', 22, 28, 34, 34),
    ...E('ad-yearbadge', 31, 63, 16, 16),
    I(LOGO, 17, 83, 44, 8.5, { name: '로고' }),
    ...letter(h, 76, 12, 64, 58, L.long, { nameColor: PINE, sigColor: PINE }),
  ], '한 해의 수련')]; });

  /* 6. 버건디 연말 액자 — 이중선 액자·모서리·리본, 가운데 정렬 */
  T9('burgundy', '버건디 연말 액자', 148, 100, '버건디 와인 액자 테두리 이중선 모서리 리본 가운데 정렬 클래식', uid => { const h = H(uid), { T, I, P, E } = h; return [P('#F5EFE6', [
    ...E('ad-frame-double', 6, 6, 136, 88),
    ...E('ad-corners', 9, 9, 130, 82),
    ...E('ad-bow-burgundy', 63, 1.5, 22, 13),
    T('Thank you', 24, 15, 100, 12, { font: 'Great Vibes', size: 28, color: BURG, align: 'center', lh: 1, name: '영문 인사' }),
    T('{이름} 님께', 24, 29, 100, 6, { font: 'Nanum Myeongjo', size: 11.5, weight: 800, color: BURG, align: 'center', lh: 1.1, name: '받는 분' }),
    T(L.basic, 22, 37, 104, 34, { font: 'Gowun Batang', size: 8.5, lh: 1.55, color: INK, align: 'center', name: '편지글' }),
    T(SIG.replace('\n', ' '), 22, 73.5, 104, 4.5, { font: 'Nanum Myeongjo', size: 7.6, weight: 700, color: BURG, align: 'center', lh: 1, name: '서명' }),
    I(LOGO, 56, 80.5, 36, 6.9, { name: '로고' }),
  ], '버건디 연말 액자')]; });

  /* 7. 눈 내리는 매트 — 옅은 매트 격자, 눈꽃, 작게 경례하는 펭귄(흰 도복·검정 깃·검은 띠) */
  T9('mat', '눈 내리는 매트 · 경례 펭귄', 148, 100, '매트 격자 눈 눈꽃 펭귄 라차 경례 도복 학부모 새벽 하늘색', uid => { const h = H(uid), { T, I, P, E } = h;
    const grid = (() => { let d = ''; for (let x = 0; x <= 70; x += 14) d += `M${x} 0V100`; for (let y = 0; y <= 100; y += 14) d += `M0 ${y}H70`; return 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 70 100"><path d="${d}" stroke="#D3DBE7" stroke-width="0.3"/></svg>`); })();
    return [P('#EEF2F7', [
      I(grid, 0, 0, 70, 100, { fit: 'fill', name: '매트 격자' }),
      ...E('ad-flake', 14, 12, 14, 14), ...E('ad-flake', 46, 22, 9, 9), ...E('ad-flake', 30, 36, 6, 6),
      ...E('ad-penguin-bow', 25, 44, 20, 26.4),
      T('함께 수련한 한 해', 6, 74, 60, 5, { font: 'Nanum Myeongjo', size: 8.5, weight: 700, color: NAVY, align: 'center', lh: 1, name: '그림 설명' }),
      I(LOGO, 14, 83, 44, 8.5, { name: '로고' }),
      ...letter(h, 76, 12, 64, 58, L.parent),
    ], '눈 내리는 매트')]; });

  /* 8. 세로 카드 (100×148) — 기합 붓 한 획과 땀방울, 짧은 편지, 낙관 */
  T9('vertical', '세로 카드 · 기합 한 획', 100, 148, '세로 카드 기합 붓 땀방울 감사합니다 낙관 짧은 편지 소형', uid => { const h = H(uid), { T, I, P, E } = h; return [P('#FAFAF7', [
    ...E('ad-brush', 15, 18, 70, 18),
    ...E('ad-drop', 76, 36, 7, 9.8),
    ...E('ad-t-gamsa', 20, 44, 60, 18),
    T('{이름} 님께', 12, 70, 76, 6, { font: 'Nanum Myeongjo', size: 12, weight: 800, color: NAVY, align: 'center', lh: 1.1, name: '받는 분' }),
    T(L.short, 12, 79, 76, 30, { font: 'Gowun Batang', size: 9.5, lh: 1.62, color: INK, align: 'center', name: '편지글' }),
    T(SIG, 12, 111, 76, 9, { font: 'Nanum Myeongjo', size: 7.8, weight: 700, color: SIGN, align: 'center', lh: 1.45, name: '서명' }),
    I(LOGO, 30, 127, 40, 7.7, { name: '로고' }),
  ], '세로 카드')]; });

  /* 9. 겨울 솔숲 — 모서리 솔가지, 영문 인사, 아래 숲 선 (비대칭) */
  T9('pine', '겨울 솔숲', 148, 100, '소나무 솔가지 유칼립투스 숲 상록수 크리스마스 메리 크리스마스 초록 Life Champion 챔피언', uid => { const h = H(uid), { I, P, E } = h; return [P('#F8F5EE', [
    ...E('ad-sprig-pair', 4, 4, 48, 35.2),
    ...E('ad-t-merry', 6, 44, 64, 13.7),
    ...E('ad-forest', 6, 66, 64, 16.5),
    I(LOGO, 16, 85, 44, 8.5, { name: '로고' }),
    ...letter(h, 76, 12, 64, 58, L.champ, { nameColor: PINE }),
  ], '겨울 솔숲')]; });

  /* 10. 사진 자리형 — 아치 사진(도장 사진으로 바꿔 넣기) + 편지 */
  T9('photo', '사진 자리 · 아치', 148, 100, '사진 자리 아치 프레임 도장 사진 단체 사진 바꿔 넣기 금색', uid => { const h = H(uid), { T, I, P, E } = h; return [P('#F7F2E7', [
    ...E('ad-arch', 14, 8, 50, 67.4),
    I('asset:cover-group', 16.5, 10.5, 45, 62.4, { fit: 'cover', clip: 'arch', name: '사진 (바꿔 넣기)' }),
    T('2026 · 나라차에서의 한 해', 8, 77.5, 62, 4.5, { font: 'Nanum Myeongjo', size: 7.6, weight: 700, color: GOLD, align: 'center', ls: 0.08, lh: 1, name: '사진 설명' }),
    I(LOGO, 19, 84, 40, 7.7, { name: '로고' }),
    ...letter(h, 76, 12, 64, 58, L.basic),
  ], '사진 자리')]; });

  list.forEach(t => NC.tpl.list.push(t));
  NC.tpl.adultLetters = L;
})();
