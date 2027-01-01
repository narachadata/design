/* 계절 액자 디자인 16종 — 소식지 계절 템플릿(app.js newsSeasonPack)과 일반 템플릿(아래)이 함께 씀 (11/30)
   그리는 좌표는 가로 1080 단위(소식지 px와 같음) → o.k(1단위 = mm)로 바꿔 요소로. 구성: 바탕 그라데이션 · 테두리 두 줄 · 위 모서리 월별 장식 · 아래 띠(언덕/물결/모래) · 계절 소품 · 점·눈송이·별 */
window.NC = window.NC || {};
NC.seasonFrame = (function () {
/* 색: 11/30 디자인 전문가 검토 — 연한 강조색은 인쇄에서 점선이 사라져 한 단계 진하게, 바탕 아래색과 언덕이 같으면 언덕이 묻혀 갈라 놓음, 노랑·황토는 채도를 올려 탁함 막기, 어두운 바탕은 판 자리를 밝게 */
const LIST = [
  { name: '봄 · 튤립 정원', ac: '#EC8AA3', desc: '분홍 바탕 · 튤립 꽃밭', s: '봄', g: ['#FFF8F3', '#FCE1E6'], deco: '04', ground: ['#D9EEC4', '#B3DB94'], emo: ['1f337', '1f337', '1f331', '1f337'], dots: '#F7B8C6', racha: 'kg-03-courage' },
  { name: '봄 · 연두 새싹', ac: '#8CC665', desc: '연두 바탕 · 새싹과 네잎클로버', s: '봄', g: ['#F6FCEE', '#E6F5D6'], deco: '05', ground: ['#BFE3A0', '#86C25A'], emo: ['1f331', '1f340', '1f33f', '1f331'], dots: '#B9DE94', racha: 'kg-04-passion' },
  { name: '봄 · 벚꽃 꽃길', ac: '#E27A9A', desc: '하얀 꽃잎 날리는 3월 · 분홍 꽃길', s: '봄', g: ['#FFFBFC', '#F8E6EE'], deco: '03', ground: ['#F6D2DE', '#EDB2C6'], emo: ['1f338', '2728', '1f338'], dots: '#F4B7CB', racha: 'kg-06-gratitude' },
  { name: '봄 · 연등 꽃빛', ac: '#E2725B', desc: '부처님오신날 연등과 꽃빛 · 인성 라차', s: '봄', g: ['#FFF7EE', '#FDE2D2'], deco: '05', ground: ['#CFE9B5', '#9FD27E'], emo: ['1f338', '1f308'], dots: '#F6B49A', racha: 'ra-hol-buddha' },
  { name: '봄 · 새 학기 다짐', ac: '#4E9BD8', desc: '새 학년 새 다짐 · 거울 앞 라차', s: '봄', g: ['#F2F9FF', '#DDEFFC'], deco: '03', ground: ['#CFEBC0', '#9ED38A'], emo: ['1f4da', '1f331'], dots: '#A9D3F2', racha: 'kg-01-self-respect' },
  { name: '봄 · 오월 소풍', ac: '#4FAA6E', desc: '어린이날 하늘과 클로버 들판', s: '봄', g: ['#EEF7FF', '#E3F4D9'], deco: '05', ground: ['#C5E6B5', '#8FCF8A', '#5DB872'], emo: ['1f388', '1f308', '1f340'], dots: '#A8D8F0', racha: 'ra-hol-childrens' },
  { name: '여름 · 시원한 바다', ac: '#5DB6E0', desc: '하늘색 바탕 · 조개와 파도', s: '여름', g: ['#ECF9FF', '#C4E9F8'], deco: '07', wave: ['#A6DDF2', '#6CC0E5', '#3A9CCF'], emo: ['26f1'], dots: '#9FD8F0', racha: 'ra-hol-dayoff' },
  { name: '여름 · 해바라기 수박', ac: '#EE9F2A', desc: '노란 바탕 · 해바라기와 수박', s: '여름', g: ['#FFFCEC', '#FFF2C4'], deco: '08', ground: ['#C3E5A4', '#8DCB69'], emo: ['1f349', '1f349'], dots: '#FFD34D', racha: 'kg-07-patience' },
  { name: '여름 · 수국 비 갠 날', ac: '#7586D6', desc: '장마 사이 맑게 갠 6월 · 수국', s: '여름', g: ['#F4F5FF', '#DCE2F8'], deco: '06', wave: ['#C8D0F3', '#A5B1EA', '#8391DC'], emo: ['1f308', '2728'], dots: '#B9C3F2', racha: 'kg-05-courtesy' },
  { name: '여름 · 초록 숲 해바라기', ac: '#3FA56A', desc: '여름 숲 그늘 · 해바라기와 친구', s: '여름', g: ['#F1FBF3', '#D3EFDA'], deco: '06', ground: ['#9FD8A8', '#6BBE7F'], emo: ['1f33b', '2600'], dots: '#A6DDB2', racha: 'hi-08-friendship' },
  { name: '여름 · 무궁화 광복절', ac: '#D94F7A', desc: '8월 광복절 · 무궁화와 태극기', s: '여름', g: ['#F2F8FF', '#FDE6EE'], deco: '08', wave: ['#B9DDF5', '#87C3EA', '#5BA7DC'], emo: ['1f33b'], dots: '#F3A9C3', racha: 'ra-hol-liberation' },
  { name: '여름 · 노을 해변', ac: '#E8735A', desc: '조개 줍는 저녁 바닷가', s: '여름', g: ['#FFF5EC', '#FFD9C6'], deco: '07', wave: ['#8CD8D1', '#4FBAB5'], sand: '#F5DDBA', emo: ['26f1', '1f30a'], dots: '#F6B49A', racha: 'ra-ev-camp' },
  { name: '가을 · 은행잎 산책', ac: '#DE9B22', desc: '금빛 바탕 · 은행잎과 도토리', s: '가을', g: ['#FFF9E8', '#FBE6AE'], deco: '11', ground: ['#F5D46A', '#E2B23A'], emo: ['1f342', '1f330', '1f342'], dots: '#F2C94C', racha: 'kg-10-honesty' },
  { name: '가을 · 코스모스 하늘', ac: '#B57FD6', desc: '연보라 바탕 · 코스모스와 잠자리', s: '가을', g: ['#F5F3FF', '#FCE5EE'], deco: '09', ground: ['#D2E8BC', '#A6D18A'], emo: ['1f342'], dots: '#F3A9C7', racha: 'kg-11-service' },
  { name: '가을 · 단풍 동산', ac: '#D4572E', desc: '빨갛게 물든 10월 동산', s: '가을', g: ['#FFF8EC', '#F8D7B4'], deco: '10', ground: ['#F5B27E', '#E8854E'], emo: ['1f341', '1f342', '1f341'], dots: '#F2A36B', racha: 'ra-hol-foundation' },
  { name: '가을 · 한글 붓글씨', ac: '#B0763A', desc: '10월 한글날 · 한지와 붓', s: '가을', g: ['#FFFAF0', '#F4E6CC'], deco: '10', ground: ['#E9C48A', '#D49A55'], emo: ['1f58c', '1f342'], dots: '#E5C190', racha: 'ra-hol-hangeul' },
  { name: '가을 · 풍성한 수확', ac: '#D08A2E', desc: '가을걷이 · 나누는 마음', s: '가을', g: ['#FFF8EA', '#F9DFB5'], deco: '11', ground: ['#F2C76E', '#DEA048'], emo: ['1f330', '1f34e'], dots: '#F0C27A', racha: 'hi-11-fairness' },
  { name: '가을 · 한가위 달밤', ac: '#F3C969', desc: '달 뜬 추석 밤 · 금빛 별', s: '가을', g: ['#2C2752', '#54467A'], ground: ['#7C66A0', '#5E4B85'], emo: ['1f319', '1f330', '1f34e'], stars: '#F3C969', dark: true, racha: 'ra-hol-chuseok' },
  { name: '겨울 · 눈 내리는 밤', ac: '#9DB7F0', desc: '남색 밤하늘 · 눈송이와 눈사람', s: '겨울', g: ['#1F2B5C', '#3D5194'], deco: '01', ground: ['#E9F1FF', '#FFFFFF'], emo: ['26c4', '1f384'], snow: true, dark: true, racha: 'kg-12-love' },
  { name: '겨울 · 크리스마스', ac: '#C94848', desc: '따뜻한 미색 · 호랑가시와 트리', s: '겨울', g: ['#FFF7EF', '#F8E7DD'], deco: '12', ground: ['#EEF2F5', '#FFFFFF'], emo: ['1f384', '1f381', '1f384'], dots: '#E6A3A3', sparkle: true, racha: 'ra-hol-christmas' },
  { name: '겨울 · 설날 색동', ac: '#D0506E', desc: '1월 새해 설빔 · 색동 언덕', s: '겨울', g: ['#F4FAF7', '#DCEFE6'], deco: '01', ground: ['#F4B6C2', '#FFE19A', '#A9D9F0'], emo: ['1f31f', '2728'], dots: '#F4B6C2', racha: 'ra-hol-seollal' },
  { name: '겨울 · 홍매화 설경', ac: '#B8346A', desc: '눈 속에 핀 2월 매화', s: '겨울', g: ['#FFFBF8', '#F2E6EE'], deco: '02', ground: ['#F3EEF6', '#FFFFFF'], emo: ['2744', '2728'], dots: '#E79AB8', racha: 'ra-hol-samiljeol' },
  { name: '겨울 · 새해 해돋이', ac: '#E07A4F', desc: '새해 첫 해 · 힘찬 출발', s: '겨울', g: ['#FFF5EC', '#FFD9C3'], deco: '01', ground: ['#EEF2F7', '#FFFFFF'], emo: ['2b50', '1f31f'], dots: '#F7B997', sparkle: true, racha: 'ra-hol-sinjeong' },
  { name: '겨울 · 따뜻한 난롯가', ac: '#C2563A', desc: '난롯가에 모여 함께 · 협동', s: '겨울', g: ['#FFF7F0', '#F6E2D6'], deco: '12', ground: ['#EEF2F5', '#FFFFFF'], emo: ['1f9e3', '1f381'], dots: '#E9B3A0', racha: 'hi-12-cooperation' },
  /* 12/1 팀장님 「겨울용은 성탄절 템플릿도 · 우리 요소 중 라차 이미지를 표지에」 — 표지 왼쪽 아래에 라차(공식 원본, 도복), 성탄 소품은 오른쪽 */
  { name: '겨울 · 성탄절 라차', ac: '#C62E3A', desc: '따뜻한 성탄 · 표지에 인성덕목 라차(발차기)', s: '겨울', g: ['#FFF6F2', '#FBE1DD'], deco: '12', ground: ['#EAF2F7', '#FFFFFF'], emo: ['1f384', '1f381', '2b50', '1f514'], dots: '#EDA6A6', sparkle: true, racha: 'kick' },
  { name: '겨울 · 성탄 눈 오는 밤 라차', ac: '#F2C14E', desc: '초록 밤하늘 · 눈과 금빛 별 · 표지에 인성덕목 라차(인사)', s: '겨울', g: ['#163E31', '#245A45'], deco: '12', ground: ['#E9F1F6', '#FFFFFF'], emo: ['1f384', '1f381', '26c4'], snow: true, stars: '#FFD86B', dark: true, racha: 'hello' },
];
/* 인성 라차 그림 요소 (mm 단위): x·바닥 y·높이 h. 배경 없는 캐릭터는 그대로, 배경 있는 장면(ra-·hi-)은 흰 테두리 카드로 살짝 기울여.
   12/1 팀장님 「계절·절기에 맞는 인성 라차」 — 소식지 표지·일반 템플릿이 함께 씀 */
const RACHA_CUT = { kick: ['assets/virtue/racha-kick.webp', 650, 785], hello: ['assets/virtue/hi-racha-hello.webp', 677, 790], 'kg-01-self-respect': [0, 937, 852], 'kg-03-courage': [0, 1024, 939], 'kg-04-passion': [0, 938, 833], 'kg-05-courtesy': [0, 1024, 902], 'kg-06-gratitude': [0, 1024, 901], 'kg-07-patience': [0, 970, 913], 'kg-10-honesty': [0, 957, 884], 'kg-11-service': [0, 957, 955], 'kg-09-moderation': [0, 1024, 831], 'kg-11-perseverance': [0, 1024, 714], 'kg-12-love': [0, 1024, 1024] };
function rachaEls(sp, x, yb, h, uid, o) {
  o = o || {}; const key = typeof sp === 'string' ? sp : sp.racha, ac = (typeof sp === 'object' && sp.ac) || '#E0A526', R = v => Math.round(v * 100) / 100, CUT = RACHA_CUT[key], rot = o.rot != null ? o.rot : -4;
  if (CUT) { const src = CUT[0] || `assets/virtue/${key}.webp`, w = h * CUT[1] / CUT[2]; return [{ id: uid(), type: 'image', src, x: R(o.center ? x - w / 2 : x), y: R(yb - h), w: R(w), h: R(h), rot: 0, fit: 'contain', pos: '50% 50%', flip: false, radius: 0, opacity: 1, name: '라차' }]; }
  const side = h * 0.92, pad = side * 0.045, x0 = o.center ? x - side / 2 : x, y0 = yb - side;
  return [{ id: uid(), type: 'shape', kind: 'rect', x: R(x0 - pad), y: R(y0 - pad), w: R(side + pad * 2), h: R(side + pad * 2), rot, fill: '#FFFFFF', stroke: ac, strokeW: R(Math.max(0.3, side * 0.006)), radius: R(side * 0.09), opacity: 1, shadow: true, shC: '#000000', shA: 0.18, shB: 1.6, shX: 0.4, shY: 0.9, name: '라차 카드' },
    { id: uid(), type: 'image', src: `assets/virtue/${key}.webp`, x: R(x0), y: R(y0), w: R(side), h: R(side), rot, fit: 'contain', pos: '50% 50%', flip: false, radius: R(side * 0.06), opacity: 1, name: '라차' }];
}
function els(sp, H, o) {
  o = o || {}; const K = o.k || 25.4 / 96, mm = v => Math.round(v * K * 100) / 100, SW = u => Math.round(u * 25.4 / 96 * 1000) / 1000 /* 경로 선 굵기: 그리는 쪽(dPathSVG)이 strokeW÷(25.4/96)를 그림 단위로 씀 → 단위 u를 그 값으로 (11/30 점검: A4에서 73%로 가늘던 것) */, W = 1080, cover = !!o.cover, si = o.si || 0, uid = o.uid, out = [];
  let seed = 7 + si * 31 + (cover ? 0 : 101); const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const P = (d, vw, vh, x, y, w, h, st) => out.push(Object.assign({ id: uid(), type: 'path', d, vw, vh, x: mm(x), y: mm(y), w: mm(w), h: mm(h), rot: 0, fill: '#ffffff', stroke: '', strokeW: 0, opacity: 1, name: '' }, st));
  const IMG = (src, x, y, w, h, st) => out.push(Object.assign({ id: uid(), type: 'image', src, x: mm(x), y: mm(y), w: mm(w), h: mm(h), rot: 0, fit: 'contain', pos: '50% 50%', flip: false, radius: 0, opacity: 1, name: '' }, st));
  const DOT = (x, y, r, c, op) => out.push({ id: uid(), type: 'shape', kind: 'ellipse', x: mm(x - r), y: mm(y - r), w: mm(2 * r), h: mm(2 * r), rot: 0, fill: c, stroke: '', strokeW: 0, radius: 0, opacity: op, name: '점' });
  /* 바탕 그라데이션 */
  const E = Math.round(6 / K);  /* 11/30 출력 조: 인쇄소용 PDF 도련(3mm)까지 바탕·띠가 닿게 종이 밖으로 6mm 더 그림(밖은 잘려 보이지 않음) */
  P(`M${-E} ${-E}H${W + E}V${H + E}H${-E}Z`, W, H, 0, 0, W, H, { fillType: 'gradient', g1: sp.g[0], g2: sp.g[1], gAngle: 90, name: '바탕' });
  /* 은은한 점 (판 바깥 테두리에 주로) */
  const band = Math.round(Math.max(130, Math.min(280, H * 0.125))), gy = H - band;
  if (sp.dots) for (let i = 0; i < 26; i++) { const side = i % 4, x = side === 0 ? rnd() * 52 : side === 1 ? W - rnd() * 52 : 80 + rnd() * (W - 160), y = side < 2 ? 80 + rnd() * (gy - 120) : (side === 2 ? rnd() * 50 : gy - 30 - rnd() * 40); DOT(x, y, 3 + rnd() * 6, sp.dots, 0.55 + rnd() * 0.3); }
  if (sp.dark && o.light) { const [x, y, w, h] = o.light, r = 44; P(`M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`, W, H, 0, 0, W, H, { fill: '#F4F6FF', name: '판 자리(밝게)' }); }  /* 어두운 바탕: 위에 얹는 연한 판(90%) 밑이 비쳐 탁해지지 않게 판 자리만 밝게 */
  if (sp.snow) for (let i = 0; i < 70; i++) DOT(rnd() * W, rnd() * (gy + 20), 1.5 + rnd() * 4.5, '#FFFFFF', 0.35 + rnd() * 0.5);
  if (sp.sparkle) [[50, 120], [W - 60, 220], [48, gy - 160], [W - 52, gy - 90]].forEach(([x, y], k) => IMG('assets/emoji/emoji_u2728.svg', x - 24, y - 24, 48 - k * 4, 48 - k * 4, { opacity: 0.85, name: '반짝' }));
  /* 액자 테두리 선 (판 바깥 옆·위에 보임, 아래는 언덕 뒤로) */
  { const B = o.border || {}, m = B.m != null ? B.m : (cover ? 24 : 20), g = B.gap != null ? B.gap : 10, r = 34, x1 = W - m, y1 = H - m; P(`M${m + r} ${m}H${x1 - r}Q${x1} ${m} ${x1} ${m + r}V${y1 - r}Q${x1} ${y1} ${x1 - r} ${y1}H${m + r}Q${m} ${y1} ${m} ${y1 - r}V${m + r}Q${m} ${m} ${m + r} ${m}Z`, W, H, 0, 0, W, H, { fill: '', stroke: sp.ac, strokeW: SW(B.w1 != null ? B.w1 / K : 3.2), dash: '', opacity: sp.dark ? 0.75 : 0.6, name: '테두리' }); P(`M${m + g + r} ${m + g}H${x1 - g - r}Q${x1 - g} ${m + g} ${x1 - g} ${m + g + r}V${y1 - g - r}Q${x1 - g} ${y1 - g} ${x1 - g - r} ${y1 - g}H${m + g + r}Q${m + g} ${y1 - g} ${m + g} ${y1 - g - r}V${m + g + r}Q${m + g} ${m + g} ${m + g + r} ${m + g}Z`, W, H, 0, 0, W, H, { fill: '', stroke: sp.ac, strokeW: SW(B.w2 != null ? B.w2 / K : 1.4), dash: B.dash || '6 6', opacity: sp.dark ? 0.6 : 0.45, name: '테두리' }); }
  /* 위 모서리 계절 장식 (오른쪽 · 왼쪽은 뒤집어서) */
  const dw = o.decoW || (cover ? 400 : 330), dh = dw * 0.8, src = sp.deco ? `assets/deco/season-${sp.deco}.svg` : '';
  if (src) { IMG(src, W - dw + 18, -14, dw, dh, { name: '계절 장식' }); IMG(src, -18, -14, dw, dh, { flip: true, name: '계절 장식' }); }
  if (sp.moon) { const ms = cover ? 190 : 150; IMG('assets/emoji/emoji_u1f319.svg', W - ms - 6, -ms * 0.18, ms, ms, { name: '보름달' }); }
  if (sp.stars) for (let i = 0; i < 34; i++) { const side = i % 3, x = side === 0 ? 8 + rnd() * 40 : side === 1 ? W - 8 - rnd() * 40 : 60 + rnd() * (W - 300), y = side < 2 ? 70 + rnd() * (gy - 120) : 8 + rnd() * 48; DOT(x, y, 1.6 + rnd() * 3.2, sp.stars, 0.55 + rnd() * 0.4); }
  /* 아래 띠: 언덕 두 겹 또는 물결 세 겹 */
  if (sp.wave) {
    sp.wave.forEach((c, k) => { const y0 = gy + 18 + k * 34, amp = 16 - k * 3, per = 180 - k * 20, off = k * 50; let d = `M${-E} ${y0}`; for (let x = -off; x < W + per; x += per) d += ` Q${x + per / 4} ${y0 - amp} ${x + per / 2} ${y0} T${x + per} ${y0}`; d += ` V${H + E} H${-E} Z`; P(d, W, H, 0, 0, W, H, { fill: c, name: '물결' }); });
    if (sp.sand) P(`M${-E} ${H - 46} L0 ${H - 46} C${W * 0.3} ${H - 62} ${W * 0.65} ${H - 34} ${W} ${H - 52} H${W + E} V${H + E} H${-E} Z`, W, H, 0, 0, W, H, { fill: sp.sand, name: '모래' });
  } else if (sp.ground) {
    const [c1, c2] = sp.ground;
    P(`M${-E} ${gy + 34} L0 ${gy + 34} C${W * 0.22} ${gy - 26} ${W * 0.46} ${gy + 44} ${W * 0.7} ${gy + 6} S${W * 0.94} ${gy - 8} ${W} ${gy + 18} H${W + E} V${H + E} H${-E} Z`, W, H, 0, 0, W, H, { fill: c1, name: '언덕' });
    P(`M${-E} ${gy + 78} L0 ${gy + 78} C${W * 0.3} ${gy + 34} ${W * 0.55} ${gy + 96} ${W * 0.8} ${gy + 54} S${W} ${gy + 60} ${W} ${gy + 70} H${W + E} V${H + E} H${-E} Z`, W, H, 0, 0, W, H, { fill: c2, name: '언덕' });
    if (sp.ground[2]) P(`M${-E} ${gy + 118} L0 ${gy + 118} C${W * 0.25} ${gy + 92} ${W * 0.5} ${gy + 132} ${W * 0.75} ${gy + 104} S${W} ${gy + 108} ${W} ${gy + 114} H${W + E} V${H + E} H${-E} Z`, W, H, 0, 0, W, H, { fill: sp.ground[2], name: '언덕' });
  }
  /* 아래 띠 그림 (가운데 도장 이름 자리는 비움) */
  const es = ((cover && sp.racha) || o.noLeftEmo) ? (sp.emo || []).slice(0, 2) : (sp.emo || []), n = es.length,   /* 라차 표지는 오른쪽 그림 2개까지(가운데 도장 이름 자리 비움) */ sz = cover ? 96 : 84, yE = gy + (sp.wave ? -sz * 0.55 : 6);
  const rc = cover && sp.racha;   /* 표지에 라차가 있으면 아래 띠 그림은 오른쪽에만 */
  const rcE = rc || o.noLeftEmo;   /* 라차가 왼쪽 아래에 오는 템플릿(일반 템플릿은 라차를 판 위에 따로 얹음)은 띠 그림을 오른쪽에만 */
  es.forEach((e, k) => { const left = rcE ? false : k % 2 === 0, j = rcE ? k : Math.floor(k / 2), x = left ? 44 + j * (sz * 1.05) : W - 44 - sz - j * (sz * 1.05), s = sz * (1 - j * 0.12); IMG(`assets/emoji/emoji_u${e}.svg`, x, yE + (sz - s), s, s, { name: '계절 그림' }); });
  if (cover && src && !rc && !o.noLeftEmo) { IMG(src, W - dw * 0.8 + 10, H - dh * 0.8 + 10, dw * 0.8, dh * 0.8, { flipV: true, opacity: sp.dark ? 0.9 : 0.75, name: '계절 장식' }); }
  if (rc) rachaEls(sp, mm(30), mm(H - 20), mm(Math.min(330, H * 0.24)), uid).forEach(e => out.push(e));   /* 표지 왼쪽 아래 */
  return out;
}
  return { list: LIST, els, racha: rachaEls };
})();

/* ---- 계절 액자 일반 템플릿 16종 (11/30 팀장님 「이번 소식지 템플릿 디자인으로 기존 템플릿에도 넣을 곳이 있으면 디자인 전문가와 상의해 추가」)
   전문가 안: 16종을 종류마다 한 번씩만(겹치지 않게) — 가정통신문 A4 8 · 카드뉴스 정사각 4(어두운 두 종은 화면용에만) · 서식 A4 4.
   A4: 테두리 끝에서 6mm 실선 0.8 · 그 안 2.5mm 점선 0.5 · 판 x18 y34 174×222(둥금 6, #FFFDF8 95%, 강조색 30% 선 0.4) · 글 폭 150 · 본문 11pt 행간 170% */
(function () {
  if (!NC.tpl || !NC.tpl.list || !NC.seasonFrame) return;
  const L = NC.tpl.list, F = NC.seasonFrame, NAVY = '#1D2E5C', SUBC = '#5A6785', PHONE = '010-0000-0000', ADDR = '○○시 ○○구 ○○로 00, 2층';
  const hex = c => { c = String(c).replace('#', ''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('').toUpperCase(); };  /* t: b 쪽으로 */
  const byName = n => F.list.find(x => x.name === n);
  const H_ = uid => ({
    T: (text, x, y, w, h, st) => Object.assign({ id: uid(), type: 'text', text, x, y, w, h, rot: 0, font: 'Pretendard', size: 11, weight: 400, italic: false, color: NAVY, align: 'left', lh: 1.4, ls: 0, strokeW: 0, strokeC: '#ffffff', shadow: false, shC: '#000000', shA: 0.25, shX: 0.6, shY: 0.7, shB: 0.4, bg: '', pad: 0, opacity: 1, valign: 'top', name: '' }, st),
    I: (ref, x, y, w, h, st) => Object.assign({ id: uid(), type: 'image', src: ref, x, y, w, h, rot: 0, fit: 'contain', pos: '50% 50%', flip: false, radius: 0, opacity: 1, name: '' }, st),
    S: (kind, x, y, w, h, st) => Object.assign({ id: uid(), type: 'shape', kind, x, y, w, h, rot: 0, fill: '#ffffff', stroke: '', strokeW: 0, radius: 0, opacity: 1, name: '' }, st),
  });
  /* 액자(바탕·테두리·장식·아래 띠) — 종이 mm 크기에 맞춰 가로 1080 단위로 그림 */
  const frame = (sp, Wmm, Hmm, uid, o) => { const k = Wmm / 1080, H = Hmm / k; return F.els(sp, H, Object.assign({ k, uid, si: F.list.indexOf(sp) }, o)); };
  const tags = (fmt, season, occasion, age) => ({ format: fmt, season, age: age || '전체', occasion, biz: '태권도장' });
  const push = (t, fmt, sp, occ, age, kw) => { t.tags = tags(fmt, sp.s, occ, age); t.kw = [t.name, fmt, sp.s, occ, age || '', '계절 액자 소식지 테두리', kw || ''].join(' '); L.push(t); };

  /* ── 가정통신문 A4 8종 ── */
  const A4 = { W: 210, H: 297, o: { border: { m: 6 / (210 / 1080), gap: 2.5 / (210 / 1080), w1: 0.8, w2: 0.5, dash: `${(1 / (210 / 1080)).toFixed(1)} ${(1.5 / (210 / 1080)).toFixed(1)}` }, decoW: 45 / (210 / 1080) * 1.25 } };
  const NOTICE = [
    ['봄 · 튤립 정원', '안내', '새 학기, 새 띠를 향해!', '3월부터 수련 시간이 바뀝니다. 새 학년 적응을 돕기 위해 첫 주는 기초 동작과 바른 인사 위주로 지도합니다. 아이가 새 친구들과 즐겁게 어울릴 수 있도록 응원해 주세요.', '· 바뀌는 날 : ○월 ○일(월)부터\n· 유치부 : 오후 ○시  ·  초등부 : 오후 ○시\n· 준비물 : 도복, 띠, 물통'],
    ['봄 · 오월 소풍', '행사', '가정의 달 가족 태권 한마당', '5월 가정의 달을 맞아 부모님과 함께하는 체험 수련에 초대합니다. 아이와 함께 발차기를 해 보고, 가족 사진도 남겨 가세요. 편한 옷과 운동화면 충분합니다.', '· 일시 : ○월 ○일(토) 오전 ○○시\n· 장소 : 나라차태권도장\n· 신청 : ○월 ○일까지 전화로'],
    ['여름 · 시원한 바다', '캠프·특강', '여름방학 특강 안내', '방학 동안 품새·줄넘기·호신술 특강을 엽니다. 평소 수련 시간에 다 하지 못한 동작을 집중해서 익히는 시간입니다. 더운 날씨에 대비해 물통과 수건을 꼭 챙겨 주세요.', '· 기간 : ○월 ○일 ~ ○월 ○일\n· 시간 : 오전 ○○시 ~ ○○시\n· 준비물 : 물통, 수건, 갈아입을 옷'],
    ['여름 · 해바라기 수박', '안내', '무더위 수련 안전 안내', '폭염 특보가 있는 날에는 실내 수련으로 바꾸고 쉬는 시간을 늘립니다. 수련 전 충분히 물을 마시고, 몸이 좋지 않으면 바로 사범님께 말하도록 가정에서도 함께 일러 주세요.', '· 폭염일 : 실내 수련 · 20분마다 쉬는 시간\n· 물통 : 이름을 써서 꼭 챙겨 오기\n· 컨디션이 나쁜 날 : 미리 연락 부탁드립니다'],
    ['가을 · 코스모스 하늘', '휴관', '추석 연휴 휴관 안내', '추석 연휴 동안 도장은 쉽니다. 가족과 함께 넉넉하고 행복한 한가위 보내시고, 연휴가 끝나면 건강한 모습으로 다시 만나요.', '· 휴관 : ○월 ○일(○) ~ ○월 ○일(○)\n· 다시 수련 : ○월 ○일(○)부터\n· 차량 : 휴관일에는 운행하지 않습니다'],
    ['가을 · 단풍 동산', '심사·대회', '가을 승급 심사 안내', '이번 달 정기 승급 심사의 일시와 준비물을 알려 드립니다. 그동안 흘린 땀을 마음껏 보여 줄 수 있도록 가정에서도 응원 한마디 부탁드립니다.', '· 일시 : ○월 ○일(○) 오후 ○시\n· 심사비 : ○○,○○○원 (○월 ○일까지)\n· 준비물 : 깨끗한 도복, 띠, 심사표'],
    ['겨울 · 크리스마스', '행사', '송년 발표회에 초대합니다', '한 해 동안 열심히 수련하며 자란 아이들의 모습을 무대에서 보여 드립니다. 품새·격파·시범 공연이 준비되어 있습니다. 바쁘시더라도 꼭 오셔서 큰 박수로 격려해 주세요.', '· 일시 : ○월 ○일(○) 오후 ○시\n· 장소 : 나라차태권도장\n· 참석 확인 : ○월 ○일까지 회신'],
    ['겨울 · 설날 색동', '명절·인사', '겨울방학·설 연휴 수련 안내', '겨울방학 동안 수련 시간표가 바뀌고, 설 연휴에는 쉽니다. 방학에도 꾸준히 수련할 수 있도록 바뀐 시간을 확인해 주세요. 새해 복 많이 받으세요.', '· 방학 시간표 : ○월 ○일부터 (별지 참고)\n· 설 연휴 휴관 : ○월 ○일 ~ ○월 ○일\n· 다시 수련 : ○월 ○일(○)부터'],
  ];
  NOTICE.forEach(([nm, occ, title, body, info], i) => {
    const sp = byName(nm); if (!sp) return;
    const t = { id: `sf-notice-${i + 1}`, cat: 'notice', name: `가정통신문 · ${nm.replace(' · ', ' ')}`, w: A4.W, h: A4.H, build(uid) {
      const { T, I, S } = H_(uid), ac = sp.ac, deep = mix(ac, '#000000', 0.28), els = frame(sp, A4.W, A4.H, uid, Object.assign({ noLeftEmo: !!sp.racha }, A4.o));
      els.push(S('rect', 18, 34, 174, 222, { fill: '#FFFDF8', opacity: 0.95, radius: 6, stroke: mix(ac, '#FFFFFF', 0.7), strokeW: 0.4, name: '글 판' }));
      els.push(T('가정통신문 · 2026년 ○월', 30, 42, 150, 6, { font: 'Noto Sans KR', size: 10, weight: 700, color: deep, align: 'center', ls: 0.06, name: '머리말' }));
      els.push(T(title, 30, 50, 150, 14, { font: 'Jua', size: title.length > 13 ? 26 : 30, color: NAVY, align: 'center', lh: 1.2, name: '제목' }));
      els.push(S('rect', 85, 67, 40, 0.5, { fill: ac, name: '구분선' }));
      els.push(T(`학부모님께,\n\n${body}`, 30, 75, 150, 46, { size: 11, lh: 1.7, name: '본문' }));
      els.push(S('rect', 30, 126, 150, 34, { fill: mix(ac, '#FFFFFF', 0.9), radius: 3, name: '안내 상자' }));
      els.push(T(info, 35, 131, 140, 24, { size: 10.5, lh: 1.6, name: '안내 상자 글' }));
      els.push(T('늘 믿고 맡겨 주셔서 감사합니다.', 30, 172, 150, 7, { size: 11, align: 'center', name: '맺음말' }));
      els.push(T('2026년  ○월  ○일', 30, 186, 150, 6, { size: 10.5, color: SUBC, align: 'right', name: '날짜' }));
      els.push(I('asset:logo-wordmark', 30, 198, 46, 12, { pos: '0% 50%', name: '로고' }));
      els.push(T('나라차태권도  관장  ○ ○ ○', 80, 200, 100, 9, { font: 'Nanum Myeongjo', size: 14, weight: 700, align: 'right', name: '도장 이름' }));
      els.push(S('line', 30, 234, 150, 0.3, { fill: mix(ac, '#FFFFFF', 0.5), stroke: mix(ac, '#FFFFFF', 0.5), strokeW: 0.3, name: '가는 선' }));
      els.push(T(`${ADDR}  ·  ${PHONE}`, 30, 241, 150, 6, { size: 9, color: SUBC, align: 'center', name: '주소·전화' }));
      if (sp.racha) F.racha(sp, 8, 291, 46, uid).forEach(e => els.push(e));   /* 12/1 계절 인성 라차 — 판 왼쪽 아래 모서리에 얹음 */
      return [{ id: uid(), bg: sp.g[0], els, label: nm }];
    } };
    push(t, '안내문', sp, occ, '학부모', '가정통신문 알림장 공지 안내문 라차');
  });

  /* ── 카드뉴스 정사각 4종 (1080px = 285.75mm) ── */
  const CK = 285.75 / 1080, px = v => Math.round(v * CK * 100) / 100, PT = v => Math.round(v * 0.75 * 10) / 10;
  const CARD = [
    ['봄 · 연두 새싹', '모집', '봄 · 새 친구 모집', '새 친구 체험 수련 모집', '태권도가 처음이어도 괜찮아요!\n무료 체험 수련 2회를 준비했어요.\n전화 한 통으로 예약하세요.'],
    ['여름 · 수국 비 갠 날', '안내', '장마철 안전 안내', '장마철 등하원 안전 수칙', '① 우산은 접어서 차량에 오르기\n② 젖은 신발은 입구에서 털기\n③ 비 오는 날은 조금 일찍 나오기'],
    ['가을 · 한가위 달밤', '명절·인사', '한가위 인사', '풍성한 한가위 보내세요', '○월 ○일 ~ ○일은 휴관입니다.\n가족과 함께 따뜻한 명절 보내시고\n건강하게 다시 만나요.'],
    ['겨울 · 눈 내리는 밤', '감사', '송년 인사', '올해도 고맙습니다', '한 해 동안 함께해 주셔서 감사합니다.\n새해 수련은 ○월 ○일(○)부터 시작합니다.\n새해 복 많이 받으세요!'],
  ];
  CARD.forEach(([nm, occ, head, title, body], i) => {
    const sp = byName(nm); if (!sp) return;
    const t = { id: `sf-card-${i + 1}`, cat: 'sns', name: `카드뉴스 · ${nm.replace(' · ', ' ')}`, w: 285.75, h: 285.75, build(uid) {
      const { T, S } = H_(uid), ac = sp.ac, els = frame(sp, 285.75, 285.75, uid, { border: { m: 30, gap: 18, w1: px(6), w2: px(4), dash: '10 10' }, decoW: 300, noLeftEmo: !!sp.racha });
      els.push(S('rect', px(90), px(190), px(900), px(660), { fill: '#FFFDF8', opacity: sp.dark ? 1 : 0.95, radius: px(36), stroke: mix(ac, '#FFFFFF', 0.6), strokeW: 0.5, name: '글 판' }));
      els.push(T(head, px(140), px(98), px(800), px(64), { font: 'Jua', size: PT(44), color: sp.dark ? ac : mix(ac, '#000000', 0.3), align: 'center', name: '머리글' }));
      els.push(T(title, px(130), px(240), px(820), px(100), { font: 'Jua', size: PT(64), color: NAVY, align: 'center', lh: 1.2, name: '제목' }));
      els.push(S('rect', px(470), px(360), px(140), px(6), { fill: ac, radius: px(3), name: '구분선' }));
      els.push(T(body, px(150), px(400), px(780), px(300), { size: PT(34), lh: 1.5, align: 'center', name: '본문' }));
      els.push(T('나라차태권도', px(140), px(760), px(800), px(50), { font: 'Do Hyeon', size: PT(28), color: NAVY, align: 'center', name: '도장 이름' }));
      if (sp.racha) F.racha(sp, px(36), px(1060), px(250), uid).forEach(e => els.push(e));
      return [{ id: uid(), bg: sp.g[0], els, label: nm }];
    } };
    push(t, '카드뉴스', sp, occ, '학부모', '카드뉴스 SNS 인스타 밴드 공지');
  });

  /* ── 서식 A4 4종 (표) ── */
  const SHEET = [
    ['봄 · 벚꽃 꽃길', '이달의 일정표', ['날짜', '요일', '일정', '비고'], [1, 1, 4, 2], 15],
    ['여름 · 노을 해변', '칭찬 알림장', ['날짜', '칭찬한 일', '사범님 한마디', '부모님 확인'], [1.1, 3, 3, 1.4], 15],
    ['가을 · 은행잎 산책', '수련 기록표', ['날짜', '수련 내용', '줄넘기(회)', '품새', '확인'], [1.1, 3.2, 1.4, 1.6, 1], 15],
    ['겨울 · 홍매화 설경', '겨울방학 계획표', ['날짜', '할 일', '했어요 ✓', '부모님 확인'], [1.1, 4, 1.4, 1.5], 15],
  ];
  SHEET.forEach(([nm, title, head, colW, n], i) => {
    const sp = byName(nm); if (!sp) return;
    const t = { id: `sf-sheet-${i + 1}`, cat: 'sheet', name: `${title} · ${nm.replace(' · ', ' ')}`, w: A4.W, h: A4.H, build(uid) {
      const { T, I, S } = H_(uid), ac = sp.ac, deep = mix(ac, '#000000', 0.28), els = frame(sp, A4.W, A4.H, uid, Object.assign({ noLeftEmo: !!sp.racha }, A4.o));
      els.push(S('rect', 18, 34, 174, 222, { fill: '#FFFDF8', opacity: 0.95, radius: 6, stroke: mix(ac, '#FFFFFF', 0.7), strokeW: 0.4, name: '글 판' }));
      els.push(T('나라차태권도 · 2026년 ○월', 30, 42, 150, 6, { font: 'Noto Sans KR', size: 10, weight: 700, color: deep, align: 'center', name: '머리말' }));
      els.push(T(title, 30, 49, 150, 12, { font: 'Jua', size: 24, color: NAVY, align: 'center', name: '제목' }));
      els.push(T('이름 :                              반 :                    ', 30, 64, 150, 7, { size: 11, align: 'center', name: '이름·반' }));
      const rows = [head].concat(Array.from({ length: n }, () => head.map(() => '')));
      els.push({ id: uid(), type: 'tbl', x: 30, y: 74, w: 150, h: rows.length * 9, rot: 0, opacity: 1, name: '표', rows, colW, head: 1, rowH: 9, size: 10.5, lh: 1.3, color: NAVY, line: '#C9CFDD', lineW: 0.3, pad: 1.5, font: 'Pretendard', headBg: mix(ac, '#FFFFFF', 0.88), headColor: NAVY, cellBg: '#FFFFFF' });
      els.push(I('asset:logo-wordmark', 87, 224, 36, 10, { name: '로고' }));  /* 11/30 점검: 액자의 점·모서리 장식 때문에 브랜드 맞춤이 빈 모서리를 못 찾아 로고·도장 이름이 다 빠지던 것 → 처음부터 넣어 둠 */
      els.push(T(`${ADDR}  ·  ${PHONE}`, 30, 241, 150, 6, { size: 9, color: SUBC, align: 'center', name: '주소·전화' }));
      if (sp.racha) F.racha(sp, 8, 291, 46, uid).forEach(e => els.push(e));
      return [{ id: uid(), bg: sp.g[0], els, label: nm }];
    } };
    push(t, '서식·활동지', sp, '교육', '초등', '서식 표 기록 계획표 일정표 알림장');
  });

  /* ── 12/1 팀장님 「라차 들어간 템플릿을 소식지 말고도 다양한 템플릿에」 ──
     ① 절기 인사 카드(정사각 SNS) 13종: 인성 라차 절기 장면을 가운데 크게 + 인사·휴관 안내
     ② 행사 포스터 A4 7종: 행사 라차 장면 카드 + 제목·안내 상자 — 모두 계절 액자 위에 */
  const HOLI = [
    ['ra-hol-sinjeong', '겨울 · 새해 해돋이', '신정', '새해 첫날, 힘차게 출발!', '1월 1일(○)은 휴관합니다.\n새해에도 함께 힘차게 수련해요.'],
    ['ra-hol-seollal', '겨울 · 설날 색동', '설날', '새해 복 많이 받으세요', '○월 ○일 ~ ○일 설 연휴는 휴관합니다.\n가족과 따뜻한 설 보내세요.'],
    ['ra-hol-samiljeol', '봄 · 벚꽃 꽃길', '삼일절', '3·1절, 그날을 기억해요', '3월 1일(○)은 휴관합니다.\n태극기를 달고 그날의 의미를 생각해요.'],
    ['ra-hol-childrens', '봄 · 오월 소풍', '어린이날', '어린이날을 축하해요!', '5월 5일(○)은 휴관합니다.\n우리 아이들, 늘 씩씩하고 건강하게!'],
    ['ra-hol-buddha', '봄 · 연등 꽃빛', '부처님오신날', '부처님오신날 휴관 안내', '○월 ○일(○)은 휴관합니다.\n따뜻한 마음으로 즐거운 하루 보내세요.'],
    ['ra-hol-memorial', '여름 · 수국 비 갠 날', '현충일', '6월 6일, 감사하는 마음으로', '현충일은 휴관합니다.\n나라를 지킨 분들께 감사하는 하루 되세요.'],
    ['ra-hol-constitution', '여름 · 시원한 바다', '제헌절', '7월 17일 제헌절', '헌법이 만들어진 날이에요.\n약속을 지키는 멋진 어린이가 되어요.'],
    ['ra-hol-dayoff', '여름 · 노을 해변', '여름휴가', '여름휴가 휴관 안내', '○월 ○일 ~ ○일은 휴관합니다.\n시원하고 즐거운 휴가 보내세요.'],
    ['ra-hol-liberation', '여름 · 무궁화 광복절', '광복절', '8·15 광복절', '8월 15일(○)은 휴관합니다.\n태극기를 달고 광복의 기쁨을 함께해요.'],
    ['ra-hol-chuseok', '가을 · 한가위 달밤', '추석', '풍성한 한가위 보내세요', '○월 ○일 ~ ○일 추석 연휴는 휴관합니다.\n가족과 행복한 명절 보내세요.'],
    ['ra-hol-foundation', '가을 · 단풍 동산', '개천절', '10월 3일 개천절', '개천절은 휴관합니다.\n하늘이 열린 날, 우리나라의 시작을 생각해요.'],
    ['ra-hol-hangeul', '가을 · 한글 붓글씨', '한글날', '10월 9일 한글날', '한글날은 휴관합니다.\n바르고 고운 우리말을 써요.'],
    ['ra-hol-christmas', '겨울 · 크리스마스', '성탄절', '메리 크리스마스!', '12월 25일(○)은 휴관합니다.\n사랑과 기쁨이 가득한 성탄절 보내세요.'],
  ];
  HOLI.forEach(([art, nm, day, title, body], i) => {
    const sp = byName(nm); if (!sp) return;
    const t = { id: `sf-holi-${i + 1}`, cat: 'sns', name: `절기 인사 · ${day} (라차)`, w: 285.75, h: 285.75, build(uid) {
      const { T, S } = H_(uid), ac = sp.ac, deep = mix(ac, '#000000', 0.3);
      const els = frame(sp, 285.75, 285.75, uid, { border: { m: 30, gap: 18, w1: px(6), w2: px(4), dash: '10 10' }, decoW: 260, light: sp.dark ? [70, 70, 940, 850] : null });
      F.racha(art, px(540), px(600), px(470), uid, { center: true, rot: 0 }).forEach(e => els.push(e));
      els.push(T(title, px(110), px(632), px(860), px(90), { font: 'Jua', size: PT(title.length > 12 ? 56 : 64), color: NAVY, align: 'center', name: '인사' }));
      els.push(S('rect', px(480), px(728), px(120), px(6), { fill: ac, radius: px(3), name: '구분선' }));
      els.push(T(body, px(150), px(748), px(780), px(96), { size: PT(30), lh: 1.45, align: 'center', color: deep === NAVY ? NAVY : '#3A4256', name: '안내' }));
      els.push(T('나라차태권도', px(140), px(862), px(800), px(44), { font: 'Do Hyeon', size: PT(28), color: NAVY, align: 'center', name: '도장 이름' }));
      return [{ id: uid(), bg: sp.g[0], els, label: day }];
    } };
    push(t, '카드뉴스', sp, '명절·인사', '학부모', `절기 인사 휴관 안내 라차 ${day} 카드 SNS 밴드 인스타`);
  });
  const EVT = [
    ['ra-ev-recruit', '봄 · 튤립 정원', '모집', '신입 관원 모집', '태권도가 처음이어도 괜찮아요!\n바른 인사부터 씩씩한 발차기까지 함께 배워요.', '· 대상 : 5세 ~ 성인\n· 체험 수련 : 무료 2회\n· 문의 : ' + PHONE],
    ['ra-ev-attend', '봄 · 새 학기 다짐', '칭찬', '이달의 출석왕', '한 달 동안 빠짐없이 수련한 친구들을 칭찬해요!\n꾸준함이 가장 큰 힘이에요.', '· 출석왕 : ○○○ · ○○○ · ○○○\n· 선물 : 출석왕 배지와 간식\n· 다음 달도 함께 도전해요!'],
    ['ra-ev-exam', '가을 · 코스모스 하늘', '심사', '정기 승급심사 안내', '그동안 열심히 닦은 실력을 보여 줄 시간이에요.\n떨지 말고 배운 대로 씩씩하게!', '· 일시 : ○월 ○일(○) 오후 ○시\n· 장소 : 나라차태권도 수련장\n· 준비물 : 깨끗한 도복과 띠'],
    ['ra-ev-congrats', '봄 · 벚꽃 꽃길', '축하', '승급을 축하합니다!', '새 띠를 맨 친구들, 정말 자랑스러워요.\n앞으로도 바른 마음으로 함께해요.', '· 승급 : ○○○(○급) · ○○○(○급)\n· 띠 수여식 : ○월 ○일(○)\n· 가족 사진 촬영 환영!'],
    ['ra-ev-contest', '가을 · 단풍 동산', '대회', '대회 출전을 응원해요', '그동안 흘린 땀을 믿어요!\n결과보다 최선을 다하는 모습이 멋져요.', '· 대회 : ○○○ 태권도 대회\n· 일시 : ○월 ○일(○)\n· 장소 : ○○ 체육관'],
    ['ra-ev-camp', '여름 · 초록 숲 해바라기', '캠프·특강', '나라차 여름 캠프', '숲에서 뛰놀고, 함께 밥 짓고, 별을 보며\n잊지 못할 추억을 만들어요.', '· 일정 : ○월 ○일(○) ~ ○일(○)\n· 장소 : ○○ 캠핑장\n· 신청 : ○월 ○일까지'],
    ['ra-ev-birthday', '여름 · 해바라기 수박', '축하', '생일을 축하해요!', '세상에 하나뿐인 소중한 친구,\n오늘 하루 가장 행복하길 바라요!', '· 이달의 생일 : ○○○ · ○○○ · ○○○\n· 생일 파티 : ○월 ○일(○)\n· 나라차 가족 모두 축하해요!'],
  ];
  EVT.forEach(([art, nm, occ, title, body, info], i) => {
    const sp = byName(nm); if (!sp) return;
    const t = { id: `sf-event-${i + 1}`, cat: 'poster', name: `행사 포스터 · ${title} (라차)`, w: A4.W, h: A4.H, build(uid) {
      const { T, I, S } = H_(uid), ac = sp.ac, deep = mix(ac, '#000000', 0.28), els = frame(sp, A4.W, A4.H, uid, A4.o);
      els.push(S('rect', 18, 34, 174, 222, { fill: '#FFFDF8', opacity: 0.95, radius: 6, stroke: mix(ac, '#FFFFFF', 0.7), strokeW: 0.4, name: '글 판' }));
      els.push(T('나라차태권도 소식', 30, 41, 150, 6, { font: 'Noto Sans KR', size: 10, weight: 700, color: deep, align: 'center', ls: 0.08, name: '머리말' }));
      els.push(T(title, 30, 48, 150, 14, { font: 'Jua', size: title.length > 10 ? 28 : 32, color: NAVY, align: 'center', name: '제목' }));
      F.racha(art, 105, 170, 104, uid, { center: true, rot: -2 }).forEach(e => els.push(e));
      els.push(T(body, 28, 176, 154, 18, { size: 11.5, lh: 1.6, align: 'center', name: '본문' }));
      els.push(S('rect', 40, 198, 130, 28, { fill: mix(ac, '#FFFFFF', 0.88), radius: 3, name: '안내 상자' }));
      els.push(T(info, 46, 202, 118, 22, { size: 10.5, lh: 1.6, name: '안내 상자 글' }));
      els.push(I('asset:logo-wordmark', 30, 232, 42, 11, { pos: '0% 50%', name: '로고' }));
      els.push(T(`${ADDR}  ·  ${PHONE}`, 76, 236, 106, 6, { size: 8.5, color: SUBC, align: 'right', name: '주소·전화' }));
      return [{ id: uid(), bg: sp.g[0], els, label: title }];
    } };
    push(t, '포스터', sp, occ, '전체', `행사 포스터 전단 라차 ${title}`);
  });

  /* ── 12/1 「이달의 인성」 카드 24종 (4:5 세로 1080×1350, 밴드·인스타) — 인성 2년 계획(defaults.js NARACAL_VPLAN 극기·홍익)의 덕목·사자성어·뜻·실천 + 그달 라차 그림(NARACAL_VIRTUE_ART) ── */
  const VP = window.NARACAL_VPLAN || {}, VA = window.NARACAL_VIRTUE_ART || {}, V45 = 1350 * CK;
  const MONTH_FRAME = ['겨울 · 새해 해돋이', '겨울 · 홍매화 설경', '봄 · 새 학기 다짐', '봄 · 벚꽃 꽃길', '봄 · 오월 소풍', '여름 · 수국 비 갠 날', '여름 · 시원한 바다', '여름 · 해바라기 수박', '가을 · 코스모스 하늘', '가을 · 단풍 동산', '가을 · 은행잎 산책', '겨울 · 따뜻한 난롯가'];
  ['극기', '홍익'].forEach(tr => (VP[tr] || []).forEach((v, mi) => {
    const sp = byName(MONTH_FRAME[mi]), art = String((VA[tr] || [])[mi] || '').replace(/^assets\/virtue\//, '').replace(/\.webp$/, ''); if (!sp || !v || !art) return;
    const t = { id: `sf-virtue-${tr === '극기' ? 'kg' : 'hi'}-${mi + 1}`, cat: 'sns', name: `이달의 인성 · ${mi + 1}월 ${v.virtue} (${tr} 라차)`, w: 285.75, h: V45, build(uid) {
      const { T, S } = H_(uid), ac = sp.ac, deep = mix(ac, '#000000', 0.32);
      const els = frame(sp, 285.75, V45, uid, { border: { m: 30, gap: 18, w1: px(6), w2: px(4), dash: '10 10' }, decoW: 300, light: sp.dark ? [70, 70, 940, 1120] : null });
      els.push(T(`${mi + 1}월의 인성 · ${tr}`, px(140), px(78), px(800), px(44), { font: 'Do Hyeon', size: PT(30), color: deep, align: 'center', ls: 0.04, name: '머리말' }));
      els.push(T(v.virtue, px(90), px(122), px(900), px(118), { font: 'Jua', size: PT(String(v.virtue).length > 4 ? 80 : 96), color: NAVY, align: 'center', name: '덕목' }));
      if (v.en) els.push(T(v.en, px(140), px(240), px(800), px(36), { font: 'Noto Sans KR', size: PT(22), weight: 700, color: deep, align: 'center', ls: 0.12, name: '영문' }));
      F.racha(art, px(540), px(712), px(410), uid, { center: true, rot: 0 }).forEach(e => els.push(e));
      els.push(T(`${v.idiom || ''}${v.hanja ? `  ${v.hanja}` : ''}`, px(110), px(738), px(860), px(58), { font: 'Jua', size: PT(40), color: NAVY, align: 'center', name: '사자성어' }));
      els.push(T(String(v.meaning || ''), px(120), px(800), px(840), px(100), { size: PT(30), lh: 1.42, align: 'center', color: '#3A4256', name: '뜻' }));
      els.push(S('rect', px(100), px(910), px(880), px(180), { fill: mix(ac, '#FFFFFF', 0.86), radius: px(28), name: '실천 상자' }));
      els.push(T('이렇게 실천해요', px(150), px(930), px(780), px(38), { font: 'Do Hyeon', size: PT(26), color: deep, align: 'center', name: '실천 머리' }));
      els.push(T((v.practice || []).slice(0, 2).map(x => '✓ ' + x).join('\n'), px(136), px(970), px(808), px(110), { size: PT(27), lh: 1.5, color: NAVY, name: '실천' }));
      els.push(T('나라차태권도', px(140), px(1102), px(800), px(42), { font: 'Do Hyeon', size: PT(28), color: NAVY, align: 'center', name: '도장 이름' }));
      return [{ id: uid(), bg: sp.g[0], els, label: `${mi + 1}월 ${v.virtue}` }];
    } };
    push(t, '카드뉴스', sp, '인성', '전체', `이달의 인성 인성덕목 덕목 라차 ${tr} ${v.virtue} ${v.idiom || ''} 카드 SNS 밴드 인스타`);
  }));
})();
