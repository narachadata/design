/* 템플릿 15: 비즈하우스 접지 엽서(1·2·3단) — 2026-12-11 관장님 「비즈하우스에서 주문할 3단 엽서, 연말·성탄·연하장, 고급형과 귀여운형」
   여기에는 함께 쓰는 도구(NC.pc)와 2단·1단 템플릿. 3단 고급형 = templates16.js, 3단 귀여운형 = templates17.js
   쪽 1 = 바깥면, 쪽 2 = 안쪽면. 칸 크기·접는 방향은 app.js PC_FOLD와 같아야 함 */
window.NC = window.NC || {};
NC.pc = (function () {
  const mk = uid => ({
    T: (text, x, y, w, h, st) => Object.assign({ id: uid(), type: 'text', text, x, y, w, h, rot: 0, font: 'Gowun Batang', size: 9, weight: 400, italic: false, color: '#23211F', align: 'center', lh: 1.3, ls: 0, strokeW: 0, strokeC: '#ffffff', shadow: false, shC: '#000000', shA: 0.25, shX: 0.6, shY: 0.7, shB: 0.4, bg: '', pad: 0, opacity: 1, valign: 'top', name: '' }, st),
    I: (ref, x, y, w, h, st) => Object.assign({ id: uid(), type: 'image', src: ref, x, y, w, h, rot: 0, fit: 'contain', pos: '50% 50%', flip: false, radius: 0, opacity: 1, name: '' }, st),
    S: (kind, x, y, w, h, st) => Object.assign({ id: uid(), type: 'shape', kind, x, y, w, h, rot: 0, fill: '', stroke: '', strokeW: 0, radius: 0, opacity: 1, name: '' }, st),
    P: (bg, els, label) => ({ id: uid(), bg, els, label }),
    /* 요소(NC.elems)를 상자(x,y,w,h)에 비율 그대로, 가운데 맞춰 넣기 */
    E: (id, x, y, w, h, st) => { const it = NC.elems && NC.elems.get(id); if (!it) { console.warn('요소 없음', id); return []; } const k = Math.min(w / it.w, h / it.h), ox = x + (w - it.w * k) / 2, oy = y + (h - it.h * k) / 2;
      return it.make(uid).map(e => Object.assign(e, { x: ox + e.x * k, y: oy + e.y * k, w: e.w * k, h: e.h * k }, e.type === 'text' ? { size: Math.round(e.size * k * 10) / 10 } : {}, st || {})); },
  });
  /* 칸(x,y,w,h) 안의 요소들을 180° 돌림 — 상하 접기 바깥면의 덮개 칸 */
  const flip = (els, x, y, w, h) => els.map(e => Object.assign(e, { x: Math.round((2 * x + w - e.x - e.w) * 1000) / 1000, y: Math.round((2 * y + h - e.y - e.h) * 1000) / 1000, rot: ((e.rot || 0) + 180) % 360 }));
  const add = t => { if (NC.tpl && NC.tpl.list) NC.tpl.list.push(Object.assign({ cat: 'card' }, t, { tags: Object.assign({ format: '명함·카드', season: '겨울', age: '전체', occasion: '명절·인사', biz: '태권도장' }, t.tags || {}) })); };
  return { mk, flip, add };
})();

/* ── 2단·1단 엽서 7종 (고급형 5 · 귀여운형 2) — 2026-12-11 ──
   고급형: 여백 넉넉히, 바탕 빼고 3색, 글꼴 두 가지(명조 + 필기체/Cinzel), 펭귄 없음. 귀여운형: 도복 라차 + 손글씨 줄.
   그림(화환·매화·나무·달항아리)은 여기서 바로 그리는 벡터라 크게 인쇄해도 또렷함 */
(function () {
  if (!NC.pc) return; const { mk, flip, add } = NC.pc;
  const INK = '#2B2A28', SOFT = '#7A736A', GOLD = '#A8834A', GOLD_L = '#E3CB98', IVORY = '#FBF7EE', HANJI = '#F6F1E5', GREEN = '#17392F', WINE = '#5E1B26', NAVY = '#1D2A4A', RED = '#A33327';
  const LOGO = 'asset:brand-horizontal', MJ = 'Nanum Myeongjo', GB = 'Gowun Batang';
  const r1 = n => Math.round(n * 10) / 10, rnd = s => () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const svg = (w, h, b) => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${b}</svg>`);
  const RX = Math.PI / 180;
  /* 잎 세 가지: 호랑가시 · 올리브 · 솔잎 가지 */
  const HOL = 'M0 0Q3 -3 4 -7Q8 -4.5 12 -9Q15 -5 20 -8Q23 -4 28 -5Q30 -1.5 35 0Q30 1.5 28 5Q23 4 20 8Q15 5 12 9Q8 4.5 4 7Q3 3 0 0Z';
  const OLV = 'M0 0Q10 -7.5 25 0Q10 7.5 0 0Z';
  const LF = (id, x, y, deg, k, f) => `<use href="#${id}" transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(deg)}) scale(${Math.round(k * 100) / 100})" fill="${f}"/>`;
  const defs = vein => `<defs><g id="h"><path d="${HOL}"/><path d="M1 0H31" stroke="${vein}" stroke-width=".7" fill="none"/></g><g id="o"><path d="${OLV}"/><path d="M1 0H20" stroke="${vein}" stroke-width=".5" fill="none"/></g></defs>`;
  const pineSp = (x, y, deg, L, c, sw, R) => { let d = `M0 0L${L} 0`; for (let i = 1; i < 15; i++) { const t = i / 15, l = L * 0.36 * (1 - 0.5 * t) * (0.85 + R() * 0.3), b = L * t; [-1, 1].forEach(s => { const a = s * (0.62 + R() * 0.16); d += `M${r1(b)} 0l${r1(Math.cos(a) * l)} ${r1(Math.sin(a) * l)}`; }); } return `<path transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(deg)})" d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`; };
  const berry = (x, y, k, c, hi) => [[-3.2, 1.5], [3.4, 1.8], [.2, -3.4]].map(p => `<circle cx="${r1(x + p[0] * k)}" cy="${r1(y + p[1] * k)}" r="${r1(3.6 * k)}" fill="${c}"/><circle cx="${r1(x + p[0] * k - 1.1 * k)}" cy="${r1(y + p[1] * k - 1.2 * k)}" r="${r1(.9 * k)}" fill="${hi}"/>`).join('');
  /* 호랑가시·솔가지 화환 (240×240) */
  const WREATH = o => { const R = rnd(11); let a = '', b = '', c = ''; const N = 36;
    for (let i = 0; i < N; i++) { const t = i / N * 360, x = 120 + Math.cos(t * RX) * 84, y = 120 + Math.sin(t * RX) * 84;
      a += pineSp(x, y, t + 90 - (i % 2 ? 34 : -30), 34, o.pine, 1.1, R);
      b += LF('o', x, y, t + 90 + (i % 2 ? 46 : -42), 0.95 + R() * 0.2, o.tones[i % o.tones.length]);
      b += LF('h', x, y, t + 90 + [-30, 34, 4][i % 3], 0.8 + R() * 0.12, o.tones[(i + 1) % o.tones.length]);
      if (i % 9 === 1) c += berry(x + Math.cos(t * RX) * 2, y + Math.sin(t * RX) * 2, 1.15, o.berry, o.hi); }
    return svg(240, 240, defs(o.vein) + a + b + c); };
  /* 위에서 늘어진 호랑가시·솔가지 (300×210) — 잎은 가지 흐름을 따라 */
  const BOUGH = o => { const R = rnd(29); let a = '', b = '', c = '';
    const arc = (x0, y0, x1, y1, x2, y2, n, k) => { a += `<path d="M${x0} ${y0}Q${x1} ${y1} ${x2} ${y2}" fill="none" stroke="${o.stem}" stroke-width="1.6" stroke-linecap="round"/>`;
      for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2, g = Math.atan2(2 * u * (y1 - y0) + 2 * t * (y2 - y1), 2 * u * (x1 - x0) + 2 * t * (x2 - x1)) / RX, kk = k * (1 - 0.35 * t);
        a += pineSp(x, y, g + (i % 2 ? 24 : -24), 46 * kk, o.pine, 0.9, R);
        if (i % 2 === 0) b += LF('h', x, y, g + (i % 4 ? 48 : -48), 1.15 * kk, o.tones[i / 2 % o.tones.length | 0]); } };
    arc(150, 4, 96, 10, 30, 74, 8, 1); arc(150, 4, 204, 10, 270, 74, 8, 1); arc(150, 4, 138, 60, 118, 130, 7, .95); arc(150, 4, 164, 70, 186, 112, 6, .9);
    [[150, 30, 10, 1.75], [136, 20, 128, 1.7], [164, 20, 50, 1.7], [148, 14, 92, 1.75]].forEach((q, i) => { b += LF('h', q[0], q[1], i === 0 ? 70 : q[2], q[3], o.tones[i % o.tones.length]); });
    c = berry(150, 26, 2, o.berry, o.hi) + berry(86, 34, 1.15, o.berry, o.hi) + berry(216, 34, 1.15, o.berry, o.hi) + berry(133, 82, 1.05, o.berry, o.hi);
    return svg(300, 210, defs(o.vein) + a + b + c); };
  /* 금박 잎으로 쌓은 나무 (200×270) */
  const TREE = o => { const R = rnd(47); let b = ''; const ROW = 13; for (let r = ROW; r >= 0; r--) { const y = 44 + r * 14.6, half = 6 + r * 5.6, n = 3 + Math.round(r * 1.15);
      for (let j = 0; j < n; j++) { const u = n === 1 ? 0 : j / (n - 1) * 2 - 1; b += LF('o', 100 + u * half, y + Math.abs(u) * 4 + R() * 3, 90 - u * 58 + (R() - .5) * 16, 0.9 + r * 0.028, o.tones[Math.floor(R() * o.tones.length)]); } }
    for (let i = 0; i < 15; i++) { const r = 2 + i * .72, u = ((i * 0.618) % 1) * 2 - 1; b += `<circle cx="${r1(100 + u * (5 + r * 5.4))}" cy="${r1(54 + r * 14.6)}" r="2.7" fill="${o.dot}"/>`; }
    const st = `<path d="M100 6Q102.4 22 112 25Q102.4 28 100 46Q97.6 28 88 25Q97.6 22 100 6Z" fill="${o.dot}"/>`;
    return svg(230, 290, `<g transform="translate(15 0)">` + defs(o.vein) + `<path d="M98.6 236h2.8v42h-2.8z" fill="${o.tones[0]}"/>` + b + st + `</g>`); };
  /* 매화: 가늘어지는 가지 + 꽃 + 봉오리 */
  const taper = (Q, w0, w1, f) => { const L = [], M = []; for (let i = 0; i <= 22; i++) { const t = i / 22, u = 1 - t, x = u * u * Q[0] + 2 * u * t * Q[2] + t * t * Q[4], y = u * u * Q[1] + 2 * u * t * Q[3] + t * t * Q[5], a = Math.atan2(2 * u * (Q[3] - Q[1]) + 2 * t * (Q[5] - Q[3]), 2 * u * (Q[2] - Q[0]) + 2 * t * (Q[4] - Q[2])) + Math.PI / 2, w = (w0 + (w1 - w0) * t) / 2 * (1 + 0.16 * Math.sin(i * 2.1)); L.push([x + Math.cos(a) * w, y + Math.sin(a) * w]); M.push([x - Math.cos(a) * w, y - Math.sin(a) * w]); } return `<path d="M${L.concat(M.reverse()).map(p => r1(p[0]) + ' ' + r1(p[1])).join('L')}Z" fill="${f}"/>`; };
  const PDEF = o => `<defs><radialGradient id="g" cx=".5" cy="1" r="1"><stop offset="0" stop-color="${o.in}"/><stop offset=".75" stop-color="${o.out}"/></radialGradient><g id="f">${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a})" d="M0 1C-9 -2 -10 -13 -3.6 -15.4Q0 -16.4 3.6 -15.4C10 -13 9 -2 0 1Z" fill="url(#g)" stroke="${o.line}" stroke-width=".45"/>`).join('')}${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const a = i * 36 + 12, l = i % 2 ? 8.6 : 6.4, x = r1(Math.cos(a * RX) * l), y = r1(Math.sin(a * RX) * l); return `<path d="M0 0L${x} ${y}" stroke="${o.st}" stroke-width=".5"/><circle cx="${x}" cy="${y}" r=".95" fill="${o.st}"/>`; }).join('')}<circle r="1.7" fill="${o.st}"/></g><g id="s"><path d="M-7 1C-9 -7 -5 -13 0 -13S9 -7 7 1Q0 5 -7 1Z" fill="url(#g)" stroke="${o.line}" stroke-width=".5"/><path d="M-6 0Q0 5 6 0L2 6H-2Z" fill="${o.cal}"/></g></defs>`;
  const PL = (o, br, fl, bd) => br.map(q => taper(q.slice(0, 6), q[6], q[7], o.br)).join('') + bd.map(q => `<use href="#s" transform="translate(${q[0]} ${q[1]}) rotate(${q[2]}) scale(${q[3]})"/>`).join('') + fl.map(q => `<use href="#f" transform="translate(${q[0]} ${q[1]}) rotate(${q[2]}) scale(${q[3]})"/>`).join('');
  /* 왼쪽 아래에서 오른쪽 위로 뻗은 매화 (300×200) */
  const PLUM = (o, back) => svg(300, 200, PDEF(o) + (back || '') + PL(o, [[-8, 190, 60, 130, 128, 112, 11, 6], [128, 112, 190, 96, 262, 34, 6, 1], [70, 138, 78, 84, 124, 34, 5, 1], [150, 105, 196, 120, 236, 116, 4, 1], [30, 162, 22, 116, 36, 74, 4.4, 1], [87, 90, 120, 72, 152, 68, 2.6, .8], [203, 79, 214, 62, 210, 42, 2.4, .8]],
    [[78, 122, 10, 1.3], [128, 110, 40, 1], [178, 96, 5, 1.3], [106, 60, 30, 1.1], [152, 68, 0, .9], [30, 104, 22, 1.05], [226, 67, 50, 1.05], [206, 118, 15, .95], [50, 150, 60, .85]],
    [[124, 34, 40, .75], [262, 34, 50, .7], [246, 49, -30, .6], [236, 116, 85, .75], [36, 74, 10, .75], [210, 42, 0, .7], [92, 82, -60, .6], [56, 139, -50, .5], [153, 105, 165, .5]]));
  /* 달항아리와 매화 (200×260) */
  const JAR = o => svg(200, 260, PDEF(o) + `<defs><radialGradient id="j" cx=".38" cy=".34" r=".78"><stop offset="0" stop-color="#FFFEFA"/><stop offset=".55" stop-color="#F6F1E6"/><stop offset="1" stop-color="#D9CFBD"/></radialGradient><radialGradient id="w"><stop offset="0" stop-color="#8C7C62" stop-opacity=".5"/><stop offset="1" stop-color="#8C7C62" stop-opacity="0"/></radialGradient></defs>` +
    `<ellipse cx="106" cy="249" rx="74" ry="9" fill="url(#w)"/>` + PL(o, [[96, 130, 84, 84, 112, 56, 7, 4], [112, 56, 128, 38, 168, 24, 4, 1], [98, 80, 70, 64, 44, 34, 4, 1], [112, 56, 108, 30, 120, 8, 2.6, .8], [142, 36, 166, 44, 180, 54, 2.2, .8]], [[96, 90, 20, 1.25], [120, 52, 0, 1.35], [66, 54, 40, 1.15], [152, 31, 15, 1.05], [118, 22, 50, .9]], [[44, 34, -40, .75], [168, 24, 60, .65], [120, 8, 10, .6], [180, 54, 110, .65], [82, 68, -50, .55]]) +
    `<path d="M76 116Q100 111 124 116L122 124C152 132 178 154 180 184C181 210 158 232 130 242L131 250H71L72 242C42 232 20 208 22 182C24 154 50 132 78 124Z" fill="url(#j)"/><path d="M76 116Q100 122 124 116Q100 111 76 116Z" fill="#B7A98F"/><path d="M24 190Q100 200 179 190" fill="none" stroke="#CFC4B0" stroke-width=".6" opacity=".7"/>`);
  const PINK = { in: '#E9A9A2', out: '#FBE9E4', line: '#D99A92', st: '#9C5A3C', cal: '#8A3B37', br: '#3A322D' }, MOONP = { in: '#E7C98F', out: '#FFFBF0', line: '#D8BE8C', st: '#B48A42', cal: '#A67F40', br: '#AC8647' };
  const LEAFY = { tones: ['#2F5D49', '#1F4636', '#44705A'], pine: '#5C8570', vein: '#8FB09B', berry: '#A5282C', hi: '#E3908C', stem: '#4B3A2C' }, GILT = { tones: ['#C8A360', '#DFC48B', '#B18B49'], pine: '#9C7F49', vein: '#8A6A33', berry: '#F4E7C8', hi: '#FFFFFF', stem: '#B18B49' };
  /* 받는 분 · 편지 · 서명 */
  const letter = (T, x, y, w, h, txt, sig, o) => { o = o || {}; return [
    T('{이름} 님께', x, y, w, 8, { font: MJ, size: o.ns || 13, weight: 800, color: o.nc || INK, align: o.al || 'left', lh: 1.15, name: '받는 분' }),
    T(txt, x, y + (o.gap || 13), w, h, { font: GB, size: o.s || 9.4, lh: o.lh || 1.8, color: INK, align: o.al || 'left', name: '편지글' }),
    T(sig, x, y + (o.gap || 13) + h + 3, w, 11, { font: MJ, size: o.ss || 8.6, weight: 700, color: o.nc || INK, align: o.sa || 'right', lh: 1.55, name: '서명' })]; };
  const frame = (S, x, y, w, h, c) => [S('rect', x, y, w, h, { stroke: c, strokeW: 0.45, name: '금테' }), S('rect', x + 1.6, y + 1.6, w - 3.2, h - 3.2, { stroke: c, strokeW: 0.2, name: '금테' })];
  const logo = (I, cx, y, w) => I(LOGO, cx - w / 2, y, w, Math.round(w * 19.2) / 100, { name: '로고' });
  const lines = (S, x, y, w, n, gap, c) => Array.from({ length: n }, (_, i) => S('rect', x, y + i * gap, w, 0.25, { fill: c, name: '손글씨 줄' }));
  const X = '2단 엽서 접지 카드 비즈하우스 ', X1 = '1단 엽서 카드 비즈하우스 ', XK = '성탄 크리스마스 Christmas 성탄절 연말 ', NK = '새해 신년 연하장 2027 정미년 양띠 근하신년 ', HQ = '고급 품격 메일머지 편지 학부모 어른 ', CU = '귀여운 라차 펭귄 어린이 아이들 손글씨 ';

  /* 1. 호랑가시 화환 — 짙은 초록과 금 */
  add({ id: 'pc2-lux-holly', name: '2단 엽서 · 금빛 호랑가시 성탄', fmt: 'pc2a', w: 200, h: 150, kw: X + XK + HQ + '호랑가시 홀리 화환 리스 금색 초록', tags: { age: '성인' }, build(uid) { const { T, I, S, P } = mk(uid); return [
    P(IVORY, [
      logo(I, 50, 122, 36), T('WARM WISHES FOR THE SEASON', 12, 133, 76, 4, { font: 'Cinzel', size: 7, color: SOFT, ls: 0.16, lh: 1, name: '뒷표지 글' }),
      S('rect', 100, -2, 102, 154, { fill: GREEN, name: '앞표지 바탕' }), ...frame(S, 107, 7, 86, 136, '#C8A360'),
      I(WREATH(GILT), 111, 20, 78, 78, { name: '금빛 호랑가시 화환' }),
      T('Merry\nChristmas', 128, 47, 44, 25, { font: 'Great Vibes', size: 23, color: '#FFF6DF', lh: 1, valign: 'middle', name: '영문 인사' }),
      T('기쁜 성탄, 따뜻한 연말 되세요', 112, 109, 76, 6, { font: MJ, size: 11, weight: 700, color: '#FFF6DF', lh: 1.1, name: '표지 인사' }),
      T('2026', 112, 121, 76, 4.5, { font: 'Cinzel', size: 8.5, color: GOLD_L, ls: 0.4, lh: 1, name: '연도' }),
    ], '바깥면'),
    P(IVORY, [
      I(BOUGH(LEAFY), 0, -3, 100, 70, { name: '호랑가시 가지' }),
      T('가장 긴 밤에도\n별은 빛나고\n우리 곁에는\n고마운 사람이 있습니다', 12, 67, 76, 36, { font: MJ, size: 13.5, weight: 700, color: GREEN, lh: 1.75, name: '그림 곁 글' }),
      T('PEACE · LOVE · JOY', 12, 111, 76, 4, { font: 'Cinzel', size: 7.5, color: GOLD, ls: 0.25, lh: 1, name: '영문' }),
      logo(I, 50, 130, 30),
      ...letter(T, 114, 20, 76, 84, '한 해를 마무리하며 인사드립니다.\n\n올 한 해도 나라차태권도를\n믿고 응원해 주셔서 고맙습니다.\n보내 주신 마음 덕분에 아이들이\n몸도 마음도 한 뼘 더 자랐습니다.\n\n성탄의 따뜻한 빛이\n댁내에 오래 머물기를 바라며\n새해에도 건강하시기를 빕니다.', '2026년 성탄절에\n나라차태권도 관장 임미화와 지도진 드림', { nc: GREEN, s: 10.4, lh: 2, ns: 14 }),
    ], '안쪽면')]; } });

  /* 2. 달밤의 매화 연하장 — 상하로 접는 카드 */
  add({ id: 'pc2-lux-plum', name: '2단 엽서 · 달밤의 매화 연하장', fmt: 'pc2c', w: 150, h: 200, kw: X + NK + HQ + '매화 달 남색 한국 전통 세로쓰기', tags: { age: '성인' }, build(uid) { const { T, I, S, P, E } = mk(uid); return [
    P(HANJI, [
      ...flip([logo(I, 75, 76, 36), T('2027 丁未年', 25, 87, 100, 4.5, { font: MJ, size: 7.5, color: SOFT, ls: 0.25, lh: 1, name: '뒷표지 글' })], 0, 0, 150, 100),
      S('rect', -2, 100, 154, 102, { fill: NAVY, name: '앞표지 바탕' }),
      I(PLUM(MOONP, '<circle cx="168" cy="86" r="64" fill="#E7D3A4"/>'), -2, 100, 138, 92, { name: '달과 매화' }),
      T('새해 복 많이 받으세요', 128, 112, 12, 66, { font: MJ, size: 14.5, weight: 800, color: '#FFF6DF', vertical: true, align: 'left', lh: 1, ls: 0.02, name: '표지 인사' }),
      ...E('ny-seal-bok', 133.1, 181, 8.5, 8.5),
    ], '바깥면'),
    P(HANJI, [
      I(PLUM(PINK), -2, 8, 126, 84, { name: '매화 가지' }),
      T('긴 겨울을 견딘 가지에\n가장 먼저 봄이 옵니다', 84, 68, 58, 16, { font: MJ, size: 12, weight: 800, color: INK, align: 'right', lh: 1.6, name: '그림 곁 글' }),
      ...letter(T, 20, 108, 110, 52, '정미년 새해 아침, 삼가 인사 올립니다.\n지난해 나라차태권도에 보내 주신 믿음과 격려를\n오래 기억하며 고마운 마음을 전합니다.\n아이들이 바르고 씩씩하게 자라도록\n올해도 매트 위에서 한결같이 곁을 지키겠습니다.\n뜻하시는 일마다 환한 꽃이 피어나고\n댁내 두루 평안하시기를 바랍니다.', '2027년 새해 아침 · 나라차태권도 관장 임미화와 지도진 드림', { s: 10, lh: 1.95, nc: NAVY, al: 'center', sa: 'center', gap: 12 }),
      logo(I, 75, 185.5, 28),
    ], '안쪽면')]; } });

  /* 3. 라차의 크리스마스 */
  add({ id: 'pc2-cute-racha', name: '2단 엽서 · 라차의 크리스마스', fmt: 'pc2a', w: 200, h: 150, kw: X + XK + CU + '선물 산타', tags: { age: '어린이' }, build(uid) { const { T, I, S, P } = mk(uid); const CR = '#D2453B', CM = '#FFF7E8', BR = '#5A3A2E'; return [
    P(CM, [
      I('assets/virtue/hi-racha-hello.webp', 30, 40, 40, 46.7, { name: '라차' }), T('또 만나!', 20, 90, 60, 8, { font: 'Jua', size: 16, color: CR, lh: 1, name: '뒷표지 글' }), logo(I, 50, 128, 34),
      S('rect', 100, -2, 102, 154, { fill: CR, name: '앞표지 바탕' }),
      T('메리\n크리스마스!', 106, 12, 88, 33, { font: 'Jua', size: 37, color: '#FFFFFF', lh: 1.14, name: '표지 제목' }),
      I('assets/virtue/ra-hol-christmas.webp', 108, 52, 84, 84, { fit: 'cover', radius: 8, borderW: 2, border: '#FFFFFF', name: '라차의 선물' }),
    ], '바깥면'),
    P(CM, [
      I('assets/virtue/hi-12-cooperation.webp', 8, 11, 84, 71, { fit: 'cover', pos: '50% 0%', radius: 8, borderW: 2, border: '#FFFFFF', name: '라차네 겨울' }),
      T('올해도 정말 멋졌어!', 8, 92, 84, 11, { font: 'Jua', size: 25, color: CR, lh: 1, name: '그림 글' }),
      T('땀 흘린 만큼 쑥쑥 자란 너에게\n라차가 큰 박수를 보낼게. 짝짝짝!', 8, 107, 84, 14, { font: 'Gaegu', ls: -0.03, size: 14, weight: 700, color: BR, lh: 1.25, name: '그림 곁 글' }),
      logo(I, 50, 132, 30),
      T('{이름만+아}, 메리 크리스마스!', 110, 16, 80, 10, { font: 'Jua', size: 19, color: CR, align: 'left', lh: 1.1, name: '받는 친구' }),
      T('힘들어도 끝까지 해내는 네가\n우리는 정말 자랑스러워.\n따뜻한 겨울 보내고\n새해에도 도장에서 신나게 놀자!', 110, 30, 80, 28, { font: 'Gaegu', ls: -0.03, size: 14, weight: 700, color: BR, align: 'left', lh: 1.35, name: '편지글' }),
      T('너에게 하고 싶은 말', 110, 66, 80, 6, { font: 'Jua', size: 11.5, color: CR, align: 'left', lh: 1, name: '손글씨 안내' }),
      ...lines(S, 110, 82, 80, 5, 10, '#E3C9B0'),
      T('라차와 나라차태권도 선생님들이', 110, 130, 80, 6.5, { font: 'Gaegu', ls: -0.03, size: 13, weight: 700, color: BR, align: 'right', lh: 1.1, name: '서명' }),
    ], '안쪽면')]; } });

  /* 4. 금박 나무 — 성탄 엽서 */
  add({ id: 'pc1-lux-xmas', name: '1단 엽서 · 금빛 나무 성탄', fmt: 'pc1a', w: 102, h: 152, kw: X1 + XK + HQ + '트리 나무 금박 와인 버건디 세로', tags: { age: '성인' }, build(uid) { const { T, I, S, P, E } = mk(uid); return [
    P(WINE, [
      I(TREE({ tones: ['#B48D4C', '#CBA765', '#E0C58C', '#A17C40'], vein: '#7E5E2C', dot: '#FFF1CF' }), 13, 9, 76, 95.8, { name: '금빛 나무' }),
      T('Merry Christmas', 9, 109, 84, 14, { font: 'Great Vibes', size: 30, color: '#FFF1D6', lh: 1, name: '영문 인사' }),
      T('마음까지 따뜻한 성탄 보내세요', 9, 130, 84, 6, { font: MJ, size: 10.5, weight: 400, color: GOLD_L, lh: 1.1, name: '표지 인사' }),
      I('asset:brand-horizontal-white', 38, 140, 26, 5, { name: '로고' }),
    ], '앞면'),
    P(IVORY, [
      ...E('xm-holly-gold', 36, 11, 30, 15),
      ...letter(T, 13, 33, 76, 66, '한 해의 끝에서\n고마운 얼굴을 떠올려 봅니다.\n\n믿고 맡겨 주신 마음 덕분에\n올해도 도장이 늘 환했습니다.\n\n성탄의 기쁨이 가정에 가득하고\n새해에는 좋은 일이 더 많이\n찾아오기를 진심으로 바랍니다.', '2026년 성탄절에\n나라차태권도 관장 임미화와 지도진 드림', { nc: WINE, al: 'center', sa: 'center', s: 10, lh: 1.85, gap: 12 }),
      logo(I, 51, 134, 34),
    ], '뒷면')]; } });

  /* 5. 달항아리와 매화 — 새해 엽서 */
  add({ id: 'pc1-lux-newyear', name: '1단 엽서 · 달항아리와 매화', fmt: 'pc1a', w: 102, h: 152, kw: X1 + NK + HQ + '달항아리 백자 매화 한국 전통 세로', tags: { age: '성인' }, build(uid) { const { T, I, S, P, E } = mk(uid); return [
    P('#E3DACA', [
      I(JAR(PINK), 15, 10, 72, 93.6, { name: '달항아리와 매화' }),
      T('새해 복 많이 받으세요', 8, 113, 86, 9, { font: MJ, size: 17, weight: 800, color: INK, lh: 1.1, name: '표지 인사' }),
      T('2027 丁未年', 8, 126, 86, 5, { font: MJ, size: 9, color: '#6E6252', ls: 0.3, lh: 1, name: '연도' }),
      logo(I, 51, 140, 26),
    ], '앞면'),
    P(HANJI, [
      ...E('ny-seal-jeongmi', 47, 13, 8, 12),
      ...letter(T, 13, 33, 76, 66, '정미년 새해가 밝았습니다.\n\n지난 한 해 보내 주신 믿음에\n깊이 감사드립니다.\n\n둥근 달항아리처럼 넉넉하고\n매화처럼 향기로운 날들이\n새해 내내 이어지기를 바라며\n가정의 건강과 평안을 빕니다.', '2027년 새해 아침\n나라차태권도 관장 임미화와 지도진 드림', { s: 10, lh: 1.85, gap: 12, al: 'center', sa: 'center' }),
      logo(I, 51, 134, 34),
    ], '뒷면')]; } });

  /* 6. 라차의 고마워 카드 */
  add({ id: 'pc1-cute-thanks', name: '1단 엽서 · 라차의 고마워!', fmt: 'pc1a', w: 102, h: 152, kw: X1 + '연말 감사 고마워 꽃다발 ' + CU, tags: { age: '어린이', occasion: '감사' }, build(uid) { const { T, I, S, P } = mk(uid); const BR = '#5A3A2E', YE = '#FFD25E', OR = '#E8603C'; return [
    P(YE, [
      I('assets/virtue/kg-06-gratitude-soft.webp', -9, 17.5, 124, 109, { name: '꽃다발 라차' }),
      S('rect', -2, 86, 106, 68, { fill: '#FFFDF6', name: '글 바탕' }),
      T('올해도 고마워!', 6, 95, 90, 15, { font: 'Jua', size: 37, color: OR, lh: 1, name: '표지 제목' }),
      T('네가 있어서 우리 도장이\n매일매일 환했어', 8, 115, 86, 14, { font: 'Gaegu', ls: -0.03, size: 15, weight: 700, color: BR, lh: 1.25, name: '표지 글' }),
      logo(I, 51, 137, 30),
    ], '앞면'),
    P('#FFFDF6', [
      logo(I, 51, 143.5, 24),
      T('{이름만+아}, 고마워!', 11, 10, 80, 11, { font: 'Jua', size: 22, color: OR, align: 'left', lh: 1.1, name: '받는 친구' }),
      T('한 해 동안 웃으며 와 줘서,\n포기하지 않고 노력해 줘서 고마워.\n새해에도 라차랑 같이 힘차게 태권!', 11, 25, 80, 22, { font: 'Gaegu', ls: -0.03, size: 14, weight: 700, color: BR, align: 'left', lh: 1.35, name: '편지글' }),
      S('rect', 7, 54, 88, 73, { fill: '#FFF0C4', radius: 5, name: '손글씨 칸' }),
      ...lines(S, 13, 68, 76, 6, 10, '#E6C988'),
      T('나라차태권도 선생님들이', 11, 131.5, 80, 6.5, { font: 'Gaegu', ls: -0.03, size: 13, weight: 700, color: BR, align: 'right', lh: 1.1, name: '서명' }),
    ], '뒷면')]; } });

  /* 7. 붉은 양 미니 카드 (정사각) */
  add({ id: 'pc1-sq-year', name: '1단 엽서 · 붉은 양 미니 카드', fmt: 'pc1c', w: 90, h: 90, kw: X1 + NK + '감사 미니 정사각 붉은 양 고급 메일머지', tags: { age: '성인' }, build(uid) { const { T, I, S, P, E } = mk(uid); return [
    P(HANJI, [
      S('ellipse', 24, 8, 42, 42, { fill: '#EADCC0', name: '새해 해' }), ...E('ny-sheep', 14, 8, 62, 43.4),
      T('2027', 10, 57, 70, 11, { font: 'Cinzel', size: 25, weight: 600, color: RED, ls: 0.16, lh: 1, name: '연도' }),
      T('새해 복 많이 받으세요', 10, 69.5, 70, 6, { font: MJ, size: 11, weight: 700, color: INK, lh: 1.1, name: '표지 인사' }),
      logo(I, 45, 79, 22),
    ], '앞면'),
    P(HANJI, [
      ...letter(T, 10, 11, 70, 35, '지난 한 해 함께해 주셔서\n진심으로 고맙습니다.\n새해에도 늘 건강하시고\n웃는 날이 많으시기를 바랍니다.', '나라차태권도 관장 임미화와 지도진 드림', { ns: 13, s: 10, lh: 1.85, gap: 12, nc: RED, al: 'center', sa: 'center', ss: 8 }),
      logo(I, 45, 74, 28),
    ], '뒷면')]; } });
})();
