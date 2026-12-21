/* 템플릿 19: 방학 안내 A4 포스터 8종 — 2026-12-21 관장님 「나라차 방학 안내 템플릿, 겨울방학 26년 12월 28일(월)~1월 2일(토) 기간을 넣은 포스터, 라차와 로고도」
   겨울 4 · 여름 4 (장면 그림 가득 / 둥근 창 / 날짜 칸 / 여행 포스터). 날짜는 맨 위 WIN·SUM 한 곳에서. 여름 날짜는 예시 — 편집 화면에서 글자를 눌러 바꿈 */
window.NC = window.NC || {};
(function () {
  if (!NC.pc || !NC.tpl) return; const mk = NC.pc.mk;
  const W = 210, H = 297, LOGO = 'asset:brand-horizontal', LOGO_W = 'asset:brand-horizontal-white';
  const BF = 'Bagel Fat One', BH = 'Black Han Sans', PT = 'Pretendard', JUA = 'Jua', MS = 'Montserrat';
  /* days: [월, 일, 요일, 꼬리글, 종류] 종류 v=방학 h=휴일 n=수업 시작 */
  const WIN = { range: '12.28(월) ~ 1.2(토)', long: '2026. 12. 28(월) ~ 2027. 1. 2(토)', back: '1월 4일(월)', from: ['12.28', '월'], to: ['1.2', '토'],
    days: [['12월', '28', '월', '방학 시작', 'v'], ['12월', '29', '화', '방학', 'v'], ['12월', '30', '수', '방학', 'v'], ['12월', '31', '목', '방학', 'v'], ['1월', '1', '금', '새해 첫날', 'v'], ['1월', '2', '토', '방학', 'v'], ['1월', '3', '일', '쉬는 날', 'h'], ['1월', '4', '월', '수업 시작!', 'n']] };
  const SUM = { range: '7.26(월) ~ 7.31(토)', long: '2027. 7. 26(월) ~ 7. 31(토)', back: '8월 2일(월)', from: ['7.26', '월'], to: ['7.31', '토'],
    days: [['7월', '26', '월', '방학 시작', 'v'], ['7월', '27', '화', '방학', 'v'], ['7월', '28', '수', '방학', 'v'], ['7월', '29', '목', '방학', 'v'], ['7월', '30', '금', '방학', 'v'], ['7월', '31', '토', '방학', 'v'], ['8월', '1', '일', '쉬는 날', 'h'], ['8월', '2', '월', '수업 시작!', 'n']] };
  const r1 = n => Math.round(n * 10) / 10, rnd = s => () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const svg = (w, h, b) => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 8}" height="${h * 8}">${b}</svg>`);
  const lg = (id, stops, v) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 1 : 0}" y2="${v ? 0 : 1}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
  /* 눈송이(여섯 가지) */
  const flake = (x, y, r, c, sw, o) => { let d = ''; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, p = (k, b) => { const q = a + b; return [r1(Math.cos(q) * r * k), r1(Math.sin(q) * r * k)]; }; const e = p(1, 0), m = p(.62, 0), n = p(.36, 0), u = p(.88, .3), v = p(.88, -.3), s = p(.58, .36), t = p(.58, -.36);
      d += `M0 0L${e}M${m}L${u}M${m}L${v}M${n}L${s}M${n}L${t}`; } return `<path transform="translate(${r1(x)} ${r1(y)}) rotate(15)" d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${o == null ? 1 : o}"/>`; };
  const snow = (seed, n, x0, y0, x1, y1, a, b, c, not) => { const R = rnd(seed); let s = ''; for (let i = 0; i < n; i++) { const t = `<circle cx="${r1(x0 + R() * (x1 - x0))}" cy="${r1(y0 + R() * (y1 - y0))}" r="${r1(a + R() * (b - a))}" fill="${c || '#fff'}" opacity="${r1(.45 + R() * .5)}"/>`, m = t.match(/cx="([-\d.]+)" cy="([-\d.]+)"/); if (!(not || []).some(q => +m[1] > q[0] && +m[1] < q[2] && +m[2] > q[1] && +m[2] < q[3])) s += t; } return s; };  /* not = 글이 있는 자리(눈송이를 비움) */
  const pine = (x, y, h, c, sn) => { const w = h * .5; let s = `<rect x="${r1(x - h * .035)}" y="${r1(y - h * .1)}" width="${r1(h * .07)}" height="${r1(h * .12)}" fill="#5B4636"/>`; [[0, 1, .46], [.24, .82, .42], [.48, .6, .4]].forEach(([b, k, t]) => { const yb = y - h * .08 - h * b * .92, yt = yb - h * t, hw = w * k / 2; s += `<path d="M${r1(x)} ${r1(yt)}Q${r1(x + hw * .35)} ${r1(yb - h * .1)} ${r1(x + hw)} ${r1(yb)}Q${r1(x)} ${r1(yb + h * .06)} ${r1(x - hw)} ${r1(yb)}Q${r1(x - hw * .35)} ${r1(yb - h * .1)} ${r1(x)} ${r1(yt)}Z" fill="${c}"/>` + (sn ? `<path d="M${r1(x)} ${r1(yt)}Q${r1(x + hw * .2)} ${r1(yt + h * t * .4)} ${r1(x + hw * .42)} ${r1(yt + h * t * .56)}Q${r1(x + hw * .15)} ${r1(yt + h * t * .46)} ${r1(x)} ${r1(yt + h * t * .62)}Q${r1(x - hw * .15)} ${r1(yt + h * t * .46)} ${r1(x - hw * .42)} ${r1(yt + h * t * .56)}Q${r1(x - hw * .2)} ${r1(yt + h * t * .4)} ${r1(x)} ${r1(yt)}Z" fill="${sn}"/>` : ''); }); return s; };
  const made = [];  /* 겨울 4 → 여름 4 차례로 목록에 넣음 */
  const add = (id, name, season, kw, build) => made.push({ id, cat: 'poster', name, w: W, h: H, tags: { format: '포스터', season, age: '전체', occasion: '안내', biz: '태권도장' }, kw: '방학 안내 방학안내 휴관 휴가 도장 기간 공지 라차 펭귄 A4 ' + kw, build });
  const win = (id, name, kw, b) => add(id, name, '겨울', '겨울방학 겨울 방학 눈 ' + kw, b), sum = (id, name, kw, b) => add(id, name, '여름', '여름방학 여름 방학 휴가 ' + kw, b);
  const page = (I, body, name) => I(svg(W, H, body), 0, 0, W, H, { fit: 'cover', name: name || '배경' });

  /* ── ① 장면 그림 가득: 눈썰매 · 해변 ── */
  win('vac-win-sled', '겨울방학 안내 포스터 · 눈썰매 타는 라차', '눈썰매 눈사람 눈밭 귀여운', uid => { const { T, I, S, P } = mk(uid); return [P('#CFE1ED', [
    page(I, `<defs>${lg('g', [[0, '#2F86CE'], [.1, '#79B7E3'], [.188, '#CFE1ED'], [1, '#CFE1ED']])}</defs><rect width="210" height="297" fill="url(#g)"/>`, '하늘'),
    I('assets/sports/sp-12-sled.webp', 0, 58, 210, 210, { fit: 'cover', name: '라차 그림 (눈썰매)' }),
    page(I, `<defs>${lg('f', [[0, '#CFE1ED', 1], [.3, '#CFE1ED', 1], [1, '#CFE1ED', 0]])}${lg('s', [[0, '#FFFFFF'], [1, '#EAF3FA']])}</defs><rect x="0" y="56" width="210" height="44" fill="url(#f)"/>
      <path d="M0 236C34 226 66 235 98 243S168 256 210 247V297H0Z" fill="#DCEAF5"/><path d="M0 242C30 233 62 241 96 249S170 261 210 252V297H0Z" fill="url(#s)"/>${snow(7, 46, 4, 6, 206, 110, .5, 1.5, '', [[26, 12, 184, 72]])}${flake(22, 24, 7, '#fff', .8, .8)}${flake(189, 30, 9, '#fff', .9, .8)}${flake(180, 78, 4.5, '#fff', .6, .7)}${flake(28, 84, 5, '#fff', .6, .7)}`, '눈'),
    T('NARACHA WINTER VACATION', 20, 15, 170, 7, { font: MS, size: 12.5, weight: 800, color: '#FFFFFF', ls: .2, name: '영문' }),
    T('겨울방학', 8, 23, 194, 46, { font: BF, size: 118, color: '#FFFFFF', lh: 1.08, strokeW: 14, strokeC: '#1C4E96', shadow: true, shC: '#0E2F63', shA: .28, shX: 0, shY: 1.4, shB: 1.6, name: '제목' }),
    T(WIN.range, 10, 253, 190, 18, { font: BF, size: 43, color: '#1C4E96', lh: 1.1, name: '방학 기간' }),
    T(`6일 동안 푹 쉬고, ${WIN.back}에 건강하게 만나요!`, 14, 271, 182, 8, { font: PT, size: 16, weight: 700, color: '#3B4A63', name: '안내' }),
    I(LOGO, 78, 281.5, 54, 9.5, { name: '로고' }),
  ], '겨울방학 · 눈썰매')]; });

  sum('vac-sum-beach', '여름방학 안내 포스터 · 해변에서 쉬는 라차', '바다 해변 파라솔 모래 귀여운', uid => { const { T, I, S, P } = mk(uid); return [P('#A8DBEE', [
    page(I, `<defs>${lg('g', [[0, '#2398D2'], [.11, '#67BFE5'], [.2, '#A8DBEE'], [1, '#A8DBEE']])}</defs><rect width="210" height="297" fill="url(#g)"/><g fill="#fff" opacity=".55"><ellipse cx="26" cy="20" rx="17" ry="4.5"/><ellipse cx="36" cy="16.5" rx="9" ry="5"/><ellipse cx="184" cy="32" rx="18" ry="4.5"/><ellipse cx="176" cy="28.5" rx="9" ry="5"/></g>`, '하늘'),
    I('assets/virtue/ra-hol-dayoff.webp', 0, 61, 210, 210, { fit: 'cover', name: '라차 그림 (해변)' }),
    page(I, `<defs>${lg('f', [[0, '#A8DBEE', 1], [1, '#A8DBEE', 0]])}${lg('s', [[0, '#F9DFB4'], [1, '#FCEBCB']])}</defs><rect x="0" y="60" width="210" height="4" fill="#A8DBEE"/><rect x="0" y="63.9" width="210" height="8" fill="url(#f)"/><path d="M0 60H16C6 62 1 67 0 78Z" fill="#A8DBEE"/><path d="M210 60H194C204 62 209 67 210 78Z" fill="#A8DBEE"/>
      <path d="M0 247C38 239 74 246 108 251S178 255 210 245V297H0Z" fill="#F3CE97"/><path d="M0 251C38 243 74 250 108 255S178 259 210 249V297H0Z" fill="url(#s)"/>`, '모래'),
    T('NARACHA SUMMER VACATION', 20, 11, 170, 7, { font: MS, size: 12.5, weight: 800, color: '#FFFFFF', ls: .2, name: '영문' }),
    T('여름방학', 8, 18.5, 194, 46, { font: BF, size: 118, color: '#FFFFFF', lh: 1.08, strokeW: 14, strokeC: '#E4572E', shadow: true, shC: '#7A2A10', shA: .25, shX: 0, shY: 1.4, shB: 1.6, name: '제목' }),
    T(SUM.range, 10, 254, 190, 18, { font: BF, size: 43, color: '#D9481F', lh: 1.1, name: '방학 기간' }),
    T(`6일 동안 푹 쉬고, ${SUM.back}에 건강하게 만나요!`, 14, 271.5, 182, 8, { font: PT, size: 16, weight: 700, color: '#5A4630', name: '안내' }),
    I(LOGO, 78, 281.5, 54, 9.5, { name: '로고' }),
  ], '여름방학 · 해변')]; });

  /* ── ② 둥근 창: 남색·금 겨울밤 · 햇살과 파도 ── */
  win('vac-win-night', '겨울방학 안내 포스터 · 남색·금 눈 오는 밤', '밤 별 금색 골드 남색 고급 품위 스케이트 마을', uid => { const { T, I, S, P } = mk(uid);
    const house = (x, y, w, h, c) => `<path d="M${x} ${y}V${y - h}H${x + w}V${y}Z" fill="${c}"/><path d="M${x - w * .12} ${y - h}L${x + w / 2} ${y - h - w * .5}L${x + w * 1.12} ${y - h}Z" fill="#F4F8FF"/><path d="M${x + w * .7} ${y - h - w * .24}V${y - h - w * .56}H${x + w * .86}V${y - h - w * .1}Z" fill="${c}"/><rect x="${x + w * .16}" y="${y - h * .76}" width="${w * .25}" height="${h * .34}" rx=".4" fill="#FFD98A"/><rect x="${x + w * .58}" y="${y - h * .76}" width="${w * .25}" height="${h * .34}" rx=".4" fill="#FFD98A"/>`;
    const G = '#D9B66A'; return [P('#13254F', [
    page(I, `<defs>${lg('g', [[0, '#0A1634'], [.55, '#1B3468'], [1, '#3E629F']])}${lg('s', [[0, '#FFFFFF'], [1, '#E9F1FA']])}<radialGradient id="r"><stop offset="0" stop-color="#8FB4E8" stop-opacity=".55"/><stop offset="1" stop-color="#8FB4E8" stop-opacity="0"/></radialGradient></defs><rect width="210" height="297" fill="url(#g)"/><circle cx="105" cy="154" r="98" fill="url(#r)"/>
      ${snow(31, 130, 4, 4, 206, 232, .25, .95, '', [[42, 14, 168, 82]])}${flake(28, 40, 8, G, .5, .9)}${flake(183, 47, 6, G, .45, .9)}${flake(20, 128, 5, '#fff', .45, .7)}${flake(192, 122, 7, '#fff', .5, .7)}${flake(26, 188, 6, G, .45, .7)}${flake(187, 184, 4.5, G, .4, .8)}
      <path d="M0 226C40 208 70 216 105 222S176 208 210 220V297H0Z" fill="#8FAFD8"/>${pine(12, 232, 30, '#1F3F63', '#E9F2FC')}${pine(28, 233, 21, '#274B72', '#E9F2FC')}${pine(198, 231, 32, '#1F3F63', '#E9F2FC')}${pine(182, 232, 20, '#274B72', '#E9F2FC')}${house(38, 235, 13, 9, '#2B3F72')}${house(156, 235, 14, 9.5, '#5A3550')}
      <path d="M0 236C36 226 72 232 105 235S172 228 210 234V297H0Z" fill="url(#s)"/>`),
    I('assets/sports/sp-02-skate.webp', 45, 94, 120, 120, { fit: 'cover', clip: 'circle', zoom: 1.04, name: '라차 그림 (스케이트)' }),
    I(svg(136, 136, `<circle cx="68" cy="68" r="60.4" fill="none" stroke="${G}" stroke-width="1.8"/><circle cx="68" cy="68" r="63.6" fill="none" stroke="${G}" stroke-width=".45"/>${[...Array(24)].map((_, i) => { const a = i * Math.PI / 12; return `<circle cx="${r1(68 + Math.cos(a) * 66.2)}" cy="${r1(68 + Math.sin(a) * 66.2)}" r="${i % 2 ? .45 : .8}" fill="${G}"/>`; }).join('')}`), 37, 86, 136, 136, { name: '금테' }),
    T('WINTER VACATION', 20, 19, 170, 7, { font: 'Cinzel', size: 14, weight: 600, color: '#E7CC8E', ls: .34, name: '영문' }),
    T('겨울방학', 10, 27, 190, 33, { font: 'Nanum Myeongjo ExtraBold', size: 80, weight: 800, lh: 1.12, ls: .06, color: '#F2DCA4', fillType: 'gradient', g1: '#FBEFC9', g2: '#D3A950', gAngle: 180, name: '제목' }),
    S('line', 60, 64.5, 90, .4, { stroke: G, strokeW: .35, name: '금줄' }),
    T(WIN.long, 14, 67.5, 182, 12, { font: PT, size: 26, weight: 700, color: '#FFFFFF', name: '방학 기간' }),
    T('올 한 해 수고한 수련생 여러분, 따뜻하게 쉬고 만나요', 14, 247, 182, 9, { font: 'Nanum Myeongjo ExtraBold', size: 17, weight: 800, color: '#1B2F5E', name: '인사말' }),
    T(`정상 수업   ${WIN.back}부터`, 60, 259.5, 90, 9, { font: PT, size: 14, weight: 700, color: '#FFFFFF', bg: '#1B3468', bgR: 4.5, valign: 'middle', name: '정상 수업' }),
    I(LOGO, 74, 274, 62, 11, { name: '로고' }),
  ], '겨울방학 · 눈 오는 밤')]; });

  sum('vac-sum-sun', '여름방학 안내 포스터 · 햇살과 파도', '햇살 파도 서핑 바다 노랑 레트로', uid => { const { T, I, S, P } = mk(uid);
    let rays = ''; for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9, b = a + Math.PI / 18; rays += `M105 146L${r1(105 + Math.cos(a) * 260)} ${r1(146 + Math.sin(a) * 260)}L${r1(105 + Math.cos(b) * 260)} ${r1(146 + Math.sin(b) * 260)}Z`; }
    const wave = (y, amp, len, ph, c) => { let d = `M-20 ${y}`; for (let x = -20 - ph; x < 230; x += len) d += `C${r1(x + len * .28)} ${y - amp} ${r1(x + len * .72)} ${y - amp} ${r1(x + len)} ${y}`.replace(/^/, x === -20 - ph ? `L${r1(x)} ${y}` : ''); return `<path d="${d}V297H-60Z" fill="${c}"/>`; };
    return [P('#FFD152', [
    page(I, `<rect width="210" height="297" fill="#FFD152"/><path d="${rays}" fill="#FFC02E"/>`, '햇살'),
    I(svg(150, 150, `<circle cx="75" cy="75" r="73" fill="#FF7043"/><circle cx="75" cy="75" r="68" fill="#FFFFFF"/>`), 33, 73, 144, 144, { name: '둥근 테' }),
    I('assets/sports/sp-08-surf.webp', 42, 82, 126, 126, { fit: 'cover', clip: 'circle', zoom: 1.04, name: '라차 그림 (서핑)' }),
    page(I, `${wave(211, 9, 42, 0, '#7FD6E0')}${wave(221, 9, 42, 21, '#2FAFC6')}${wave(232, 9, 42, 6, '#0F7FA8')}<g fill="#fff" opacity=".85"><circle cx="24" cy="199" r="1.6"/><circle cx="31" cy="193" r="1"/><circle cx="184" cy="196" r="1.8"/><circle cx="177" cy="190" r="1"/><circle cx="191" cy="189" r=".9"/></g><g fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"><path d="M18 92q4 -4.5 7 0q3 -4.5 7 0"/><path d="M178 84q4 -4.5 7 0q3 -4.5 7 0"/><path d="M188 95q2.8 -3.2 5 0q2.2 -3.2 5 0"/></g>`, '파도'),
    T('SUMMER VACATION', 20, 15, 170, 7, { font: MS, size: 14, weight: 800, color: '#C8401B', ls: .26, name: '영문' }),
    T('여름방학', 8, 23, 194, 46, { font: BF, size: 120, color: '#E8441F', lh: 1.06, strokeW: 14, strokeC: '#FFFFFF', shadow: true, shC: '#B5560A', shA: .3, shX: 0, shY: 1.4, shB: 1.2, name: '제목' }),
    T(SUM.range, 10, 236, 190, 18, { font: BF, size: 45, color: '#FFFFFF', lh: 1.1, name: '방학 기간' }),
    T(`신나게 놀고, 안전하게 쉬고\n${SUM.back}에 만나요!`, 14, 256, 182, 16, { font: PT, size: 15, weight: 700, color: '#FFF3C4', lh: 1.4, name: '안내' }),
    I(LOGO_W, 75, 277.5, 60, 10.5, { name: '로고' }),
  ], '여름방학 · 햇살과 파도')]; });

  /* ── ③ 날짜 칸: 하루하루가 보이는 안내판 ── */
  const board = (T, S, D, C) => { const out = [S('rect', 13, 129, 186, 122, { fill: C.shade, radius: 8, name: '안내판 그림자' }), S('rect', 12, 126, 186, 122, { fill: '#FFFFFF', radius: 8, name: '안내판' }),
      T(D.range, 18, 131.5, 134, 14, { font: BF, size: 33, color: C.main, align: 'left', lh: 1.1, name: '방학 기간' }), T('6일간', 160, 133, 32, 10.5, { font: JUA, size: 19, color: '#FFFFFF', bg: C.accent, bgR: 5.2, valign: 'middle', lh: 1, name: '며칠' })];
    D.days.forEach(([m, d, w, t, k], i) => { const x = 18 + (i % 4) * 44, y = 149 + (i >> 2) * 48.5, c = k === 'n' ? { b: C.accent, n: '#FFFFFF', s: '#FFFFFF', t: '#FFFFFF' } : k === 'h' ? { b: '#EEF0F3', n: '#8A93A3', s: '#8A93A3', t: '#747D8D' } : { b: C.tile, n: C.main, s: C.main, t: C.main };
      out.push(S('rect', x, y, 42, 45.5, { fill: c.b, radius: 4.5, name: `${m} ${d}일 칸` }), T(`${m} (${w})`, x + 1, y + 4, 40, 6.5, { font: PT, size: 12.5, weight: 700, color: c.s, lh: 1.2, name: `${m} ${d}일 요일` }), T(d, x + 1, y + 10.5, 40, 20, { font: BF, size: 48, color: c.n, lh: 1.1, name: `${m} ${d}일` }), T(t, x + 1, y + 33.5, 40, 7.5, { font: PT, size: 13, weight: 800, color: c.t, lh: 1.25, name: `${m} ${d}일 글` })); });
    return out; };
  win('vac-win-days', '겨울방학 안내 포스터 · 날짜가 한눈에', '날짜 달력 일정표 파랑 눈꽃', uid => { const { T, I, S, P } = mk(uid); return [P('#1F63D6', [
    page(I, `<defs>${lg('g', [[0, '#2A77EA'], [1, '#164FB4']])}</defs><rect width="210" height="297" fill="url(#g)"/>${flake(196, 18, 34, '#fff', 2.2, .13)}${flake(8, 118, 24, '#fff', 1.8, .13)}${flake(104, 22, 9, '#fff', .9, .55)}${flake(118, 104, 5.5, '#fff', .7, .55)}${flake(195, 88, 6.5, '#fff', .7, .6)}${snow(5, 44, 6, 6, 204, 124, .4, 1.3, '', [[12, 14, 92, 108]])}${snow(9, 18, 6, 252, 204, 292, .4, 1.1, '', [[44, 252, 166, 290]])}`),
    I('assets/virtue/hi-racha-hello.webp', 112, 23, 88, 103, { name: '라차 그림 (인사)', shadow: true, shC: '#0B2D6E', shA: .3, shX: 0, shY: 1.2, shB: 2 }),
    T('WINTER VACATION', 16, 18, 100, 7, { font: MS, size: 12.5, weight: 800, color: '#BFE0FF', align: 'left', ls: .14, name: '영문' }),
    T('겨울\n방학', 15, 27, 104, 88, { font: BH, size: 122, color: '#FFFFFF', align: 'left', lh: .98, name: '제목' }),
    ...board(T, S, WIN, { main: '#1B4FA8', tile: '#E2EEFD', accent: '#E8452F', shade: '#123F92' }),
    T(`따뜻하게 쉬고 ${WIN.back}에 만나요!`, 14, 256, 182, 11, { font: JUA, size: 23, color: '#FFFFFF', name: '안내' }),
    I(LOGO_W, 71, 273, 68, 12, { name: '로고' }),
  ], '겨울방학 · 날짜 칸')]; });

  sum('vac-sum-days', '여름방학 안내 포스터 · 수박과 날짜 칸', '수박 날짜 달력 일정표 빨강', uid => { const { T, I, S, P } = mk(uid);
    const seed = (x, y, r, k) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${k || 1})" d="M0 -4C2.6 -1 2.8 3.4 0 3.8C-2.8 3.4 -2.6 -1 0 -4Z" fill="#3A1B1E"/>`;
    let st = ''; for (let i = 0; i < 9; i++) { const x = 6 + i * 25; st += `<path d="M${x} 268q5 7 0 14t2 15h7q-5 -8 0 -15t-1 -14Z" fill="#1F7A45"/>`; }
    return [P('#FF5A5F', [
    page(I, `<defs>${lg('g', [[0, '#FF6E6A'], [1, '#F2454F']])}</defs><rect width="210" height="297" fill="url(#g)"/>${seed(112, 20, 20)}${seed(194, 22, -24)}${seed(8, 112, 30, .9)}${seed(112, 112, -18, .9)}${seed(176, 15, 10, .75)}${seed(5, 60, -8, .8)}${seed(203, 112, 22, .9)}
      <path d="M0 256Q105 246 210 256V297H0Z" fill="#FFE3D6"/><path d="M0 262Q105 252 210 262V297H0Z" fill="#DDF2C4"/><path d="M0 267Q105 257 210 267V297H0Z" fill="#3BA55D"/>${st}`),
    I('assets/virtue/racha-kick.webp', 116, 20, 86, 104, { name: '라차 그림 (발차기)', shadow: true, shC: '#8E1722', shA: .3, shX: 0, shY: 1.2, shB: 2 }),
    T('SUMMER VACATION', 16, 18, 100, 7, { font: MS, size: 12.5, weight: 800, color: '#FFE3A3', align: 'left', ls: .14, name: '영문' }),
    T('여름\n방학', 15, 27, 104, 88, { font: BH, size: 122, color: '#FFFFFF', align: 'left', lh: .98, name: '제목' }),
    ...board(T, S, SUM, { main: '#1F7A45', tile: '#E4F5DC', accent: '#F2454F', shade: '#C42F3B' }),
    S('rect', 30, 268.5, 150, 21, { fill: '#FFFFFF', radius: 10.5, name: '아래 흰 띠' }),
    T(`${SUM.back}에 씩씩하게 만나요!`, 38, 274, 80, 10, { font: JUA, size: 16, color: '#1F7A45', align: 'left', valign: 'middle', name: '안내' }),
    I(LOGO, 122, 274, 50, 10, { name: '로고' }),
  ], '여름방학 · 날짜 칸')]; });

  /* ── ④ 여행 포스터: 크림색 테두리 + 큰 장면 ── */
  const travel = (uid, o) => { const { T, I, S, P } = mk(uid); return [P(o.paper, [
    I(o.img, 12, 12, 186, 186, { fit: 'cover', name: o.imgName }),  /* 정사각 그대로 — 잘리는 크기로 넣으면 배율 1배 화면의 작은 미리보기에서 그림이 거칠어짐 */
    I(svg(188, 20, `<path d="M0 0H188V20H187V14A13 13 0 0 0 174 1H14A13 13 0 0 0 1 14V20H0Z" fill="${o.paper}"/>`), 11, 11, 188, 20, { name: '둥근 모서리' }),
    I(svg(186, 120.5, `<defs><clipPath id="c"><path d="M0 0H186V107.5A13 13 0 0 1 173 120.5H13A13 13 0 0 1 0 107.5Z"/></clipPath></defs><g clip-path="url(#c)">${o.land}</g>`), 12, 164.5, 186, 120.5, { name: '아래 색 판' }),
    S('rect', 7.5, 7.5, 195, 282, { fill: '', stroke: o.line, strokeW: .7, radius: 16, name: '테두리 줄' }),
    T(o.title, 16, 200, 178, 34, { font: BH, size: 88, color: o.c1, lh: 1.05, ls: .03, name: '제목' }),
    S('rect', 26, 237, 158, 16.5, { fill: o.hi, radius: 8.2, name: '기간 띠' }),
    T(o.D.long, 28, 237, 154, 16.5, { font: PT, size: 24, weight: 800, color: o.hiT, valign: 'middle', lh: 1.1, name: '방학 기간' }),
    T(`${o.D.back}부터 정상 수업합니다`, 20, 257.5, 170, 9, { font: PT, size: 16, weight: 700, color: o.c1, name: '정상 수업' }),
    I(LOGO_W, 73, 269, 64, 11.2, { name: '로고' }),
  ], o.label)]; };
  win('vac-win-ski', '겨울방학 안내 포스터 · 스키 타는 라차', '스키 설산 여행 포스터 레트로 남색', uid => travel(uid, { img: 'assets/sports/sp-01-ski.webp', imgName: '라차 그림 (스키)', title: '겨울방학', D: WIN, paper: '#F6EEDD', line: '#17335F', c1: '#FFFFFF', hi: '#FFC94D', hiT: '#17335F', label: '겨울방학 · 스키',
    land: `<path d="M0 26C28 10 52 14 84 21S150 24 186 8V121H0Z" fill="#FFFFFF"/><path d="M0 31C28 17 54 20 86 26S152 29 186 15V121H0Z" fill="#8DBDE6"/><path d="M0 36C28 24 56 26 88 31S154 34 186 22V121H0Z" fill="#17335F"/>${flake(16, 58, 6, '#fff', .5, .28)}${flake(171, 50, 8, '#fff', .6, .28)}${flake(12, 100, 9, '#fff', .6, .22)}${flake(174, 98, 6, '#fff', .5, .28)}` }));
  sum('vac-sum-pool', '여름방학 안내 포스터 · 수영하는 라차', '수영 물놀이 수영장 여행 포스터 레트로 청록', uid => travel(uid, { img: 'assets/sports/sp-07-swim.webp', imgName: '라차 그림 (수영)', title: '여름방학', D: SUM, paper: '#FFF6DF', line: '#0B6E8F', c1: '#FFFFFF', hi: '#FFD84D', hiT: '#0B4F6C', label: '여름방학 · 수영',
    land: `<path d="M0 18.5q11.6 -11 23.25 0t23.25 0t23.25 0t23.25 0t23.25 0t23.25 0t23.25 0t23.25 0V121H0Z" fill="#FFFFFF"/><path d="M0 23.5q11.6 -11 23.25 0t23.25 0t23.25 0t23.25 0t23.25 0t23.25 0t23.25 0t23.25 0V121H0Z" fill="#5CC8E0"/><path d="M0 28.5q11.6 -11 23.25 0t23.25 0t23.25 0t23.25 0t23.25 0t23.25 0t23.25 0t23.25 0V121H0Z" fill="#0B6E8F"/><g fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".3"><path d="M10 96q4 -3.6 8 0t8 0"/><path d="M160 52q4 -3.6 8 0t8 0"/><path d="M158 104q4 -3.6 8 0t8 0"/><path d="M8 52q4 -3.6 8 0t8 0"/></g>` }));
  NC.tpl.list.push(...made.filter(t => t.tags.season === '겨울'), ...made.filter(t => t.tags.season === '여름'));
})();
