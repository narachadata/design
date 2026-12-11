/* 템플릿 16: 3단 접지 엽서 고급형 5종 — 2026-12-11 관장님 「비즈하우스 3단 엽서, 연말·성탄·연하장, 고급형」
   칸·접는 선·덮개 뒤집기는 templates15.js(NC.pc)와 app.js PC_FOLD를 따름.
   큰 그림(숲·능선·조각보·월계 넝쿨)은 mm 좌표 그대로 그린 SVG 한 장 — 접는 선을 지나 이어지게.
   금은 단색 #B08D57, 색은 세 가지 안, 글꼴은 두 가지(+영문 필기·로만). 넓은 어두운 바탕은 앞표지 한 칸까지 */
(function () { if (!window.NC || !NC.pc) return; const { mk, flip, add } = NC.pc;
  const GOLD = '#B08D57', GOLD_D = '#C9A96E', GOLD_T = '#D8BE8C', INK = '#23211F', INK2 = '#6B665E', IVORY = '#FBF8F1', LINE = '#CFC7B6';
  const GREEN = '#1F3B30', RED = '#9E2B2B', SSOK = '#24466B', BURG = '#5A1E27', NIGHT = '#1B2945', HANJI = '#F5F0E5';
  const LOGO = 'asset:brand-horizontal', LOGO_W = 'asset:brand-horizontal-white', LR = 0.192;
  const TT = { font: 'Nanum Myeongjo', weight: 800 }, GB = { font: 'Gowun Batang' }, SIGN = '2026년 12월\n나라차태권도 관장 임미화와 지도진 드림', SIGN27 = '2027년 새해 아침\n나라차태권도 관장 임미화와 지도진 드림';
  const f = n => Math.round(n * 100) / 100;
  const rnd = seed => () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  /* (x,y,w,h) 자리에 놓이는 그림. body는 vx,vy부터 같은 mm 눈금 */
  const art = (h, x, y, w, ht, body, name, vx, vy) => h.I('data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f(vx == null ? x : vx)} ${f(vy == null ? y : vy)} ${w} ${ht}">${body}</svg>`), x, y, w, ht, { name });
  const tint = (els, from, to) => els.map(e => e.src ? Object.assign(e, { src: e.src.split(encodeURIComponent(from)).join(encodeURIComponent(to)) }) : e);
  const rules = (S, x, y, w, n, gap, col) => Array.from({ length: n }, (_, i) => S('rect', x, y + i * gap, w, 0.22, { fill: col || LINE, name: '손글씨 줄' }));
  /* 부드러운 능선: [[x,y]…] → 아래 bot까지 채움 */
  const hill = (pts, bot, fill) => { let d = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], m = (a[0] + b[0]) / 2; d += `C${f(m)} ${a[1]} ${f(m)} ${b[1]} ${b[0]} ${b[1]}`; } return `<path d="${d}L${pts[pts.length - 1][0]} ${bot}L${pts[0][0]} ${bot}Z" fill="${fill}"/>`; };
  /* 전나무 한 그루(면) */
  const fir = (x, base, ht, fill, sd) => { const R = rnd(sd || Math.round(x * 13 + ht)), w = ht * 0.4, n = Math.max(5, Math.round(ht / 3.2)), top = base - ht, L = [], Q = []; let d = `M${f(x)} ${f(top)}`;
    for (let s = 1; s >= -1; s -= 2) { const seq = []; for (let i = 1; i <= n; i++) { const t = i / n, hw = w / 2 * Math.pow(t, 0.85) * (0.88 + R() * 0.2), y = top + ht * 0.93 * t; seq.push([x + s * hw, y], [x + s * hw * 0.7, y - ht * 0.008]); } (s > 0 ? L : Q).push(...seq); }
    L.forEach((p, i) => d += i % 2 ? `L${f(p[0])} ${f(p[1])}` : `Q${f(x + (p[0] - x) * 0.55)} ${f(p[1] - ht / n * 0.35)} ${f(p[0])} ${f(p[1])}`);
    d += `L${f(x + ht * 0.018)} ${f(base - ht * 0.07)}V${f(base)}H${f(x - ht * 0.018)}V${f(base - ht * 0.07)}`;
    for (let i = Q.length - 1; i >= 0; i--) { const p = Q[i]; if (i % 2) d += `L${f(p[0])} ${f(p[1])}`; else { const q = i >= 1 ? Q[i - 1] : [x, top]; d += `L${f(p[0])} ${f(p[1])}Q${f(x + (p[0] - x) * 0.55)} ${f(p[1] - ht / n * 0.35)} ${f(q[0])} ${f(q[1])}`; } }
    return `<path d="${d}Z" fill="${fill}"/>`; };
  /* 네 갈래 별 */
  const star4 = (x, y, r, col) => `<path d="M${x} ${y - r}Q${f(x + r * 0.09)} ${f(y - r * 0.09)} ${f(x + r * 0.62)} ${y}Q${f(x + r * 0.09)} ${f(y + r * 0.09)} ${x} ${y + r}Q${f(x - r * 0.09)} ${f(y + r * 0.09)} ${f(x - r * 0.62)} ${y}Q${f(x - r * 0.09)} ${f(y - r * 0.09)} ${x} ${y - r}Z" fill="${col}"/>`;

  /* ═══ 1. 성탄 · 금빛 트리 — 첫 펼침: 깊은 숲 / 두 번째 펼침: 불 켜진 마을 ═══ */
  /* 금선으로 그린 전나무 */
  const goldTree = (cx, top, base, W, col) => { const R = rnd(77); let d = ''; const n = 21, H = base - top;
    for (let i = 0; i < n; i++) { const t = (i + 0.4) / n, y0 = top + H * (0.02 + t * 0.8), len = W / 2 * (0.1 + 0.9 * t);
      for (let s = -1; s <= 1; s += 2) { const L = len * (0.92 + R() * 0.12), a = [cx, y0], b = [cx + s * L * 0.55, y0 + L * 0.22], c = [cx + s * L, y0 + L * 0.3 + H * 0.012]; d += `M${f(a[0])} ${f(a[1])}Q${f(b[0])} ${f(b[1])} ${f(c[0])} ${f(c[1])}`;
        const m = Math.max(4, Math.round(L / 1.15)); for (let k = 1; k <= m; k++) { const u = k / m, x = (1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0], y = (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1], l = (1.9 + 1.5 * t) * (1 - u * 0.4); d += `M${f(x)} ${f(y)}l${f(s * l * 0.78)} ${f(l * 0.72)}M${f(x)} ${f(y)}l${f(s * l * 0.95)} ${f(-l * 0.28)}`; } } }
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="0.24" stroke-linecap="round"/><path d="M${cx - 0.35} ${top + 3}L${cx - 0.9} ${base}H${cx + 0.9}L${cx + 0.35} ${top + 3}Z" fill="${col}"/>` + star4(cx, top - 3, 6.5, col); };
  const house = (x, base, w, ht, wall, o) => { o = o || {}; const rh = w * 0.5, t = base - ht, win = []; const nx = o.nx || 2, ny = o.ny || 1; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const ww = w * 0.16, wx = x + w * (i + 0.5) / nx - ww / 2 + (nx > 1 ? (i - (nx - 1) / 2) * -w * 0.06 : 0), wy = t + ht * (0.16 + j * 0.42); win.push(`<rect x="${f(wx)}" y="${f(wy)}" width="${f(ww)}" height="${f(ww * 1.35)}" rx="${f(ww * 0.5)}" ry="${f(ww * 0.5)}" fill="${GOLD_T}"/>`); }
    return `<rect x="${x}" y="${t - 0.3}" width="${w}" height="${ht + 3}" fill="${wall}"/><path d="M${f(x)} ${f(t)}L${f(x + w / 2)} ${f(t - rh)}L${f(x + w)} ${f(t)}Z" fill="${wall}"/><path d="M${f(x - w * 0.09)} ${f(t + w * 0.09)}L${f(x + w / 2)} ${f(t - rh)}L${f(x + w * 1.09)} ${f(t + w * 0.09)}" fill="none" stroke="#FFFFFF" stroke-width="${f(w * 0.12)}" stroke-linejoin="round" stroke-linecap="round"/>` + win.join(''); };
  const church = (x, base) => house(x + 7, base, 13, 9, '#4C6B5C', { nx: 3 }) + `<rect x="${x}" y="${base - 18}" width="8" height="21" fill="#375648"/><path d="M${x - 0.8} ${base - 17.5}L${x + 4} ${base - 31}L${x + 8.8} ${base - 17.5}Z" fill="#FFFFFF"/>` + star4(x + 4, base - 33.6, 3.2, GOLD) + `<path d="M${x + 2.8} ${base - 8.5}v-4a1.2 1.2 0 0 1 2.4 0v4Z" fill="${GOLD_T}"/><path d="M${x + 2.4} ${base + 1}v-4.4a1.6 1.6 0 0 1 3.2 0v4.4Z" fill="${GOLD_T}"/>`;
  const winter = mode => { const T = (arr, c, g) => arr.map(a => fir(a[0], a[1], a[2], c)).join(''); let b = '';
    const far = []; for (let x = -4, R = rnd(5); x < 310; x += 5.2 + R() * 3) far.push([f(x), 121, f(9 + R() * 8)]);
    b += T(far, '#DCE3DA') + hill([[-4, 119], [40, 115], [90, 120], [150, 116], [210, 120], [260, 115], [310, 119]], 156, '#E9EDE6');
    if (mode === 'woods') b += T([[100, 127, 24], [108, 128, 33], [117, 127, 27], [127, 128, 39], [137, 127, 30], [147, 128, 41], [158, 127, 33], [168, 128, 38], [178, 127, 28], [188, 128, 35], [198, 127, 25], [206, 127, 22]], '#8FA597') + hill([[96, 128], [150, 125], [210, 127]], 156, '#F3F4EF') + T([[102, 141, 30], [113, 143, 44], [124, 141, 32], [135, 143, 48], [146, 141, 34], [161, 142, 46], [173, 141, 33], [185, 143, 42], [197, 141, 28]], '#2F4F41');
    else b += T([[6, 126, 22], [15, 127, 30], [27, 126, 24], [84, 126, 24], [94, 127, 32], [103, 126, 23], [112, 126, 27], [196, 125, 26], [206, 126, 21], [284, 125, 24], [294, 126, 32], [303, 125, 25]], '#A9BAAE')
      + house(132, 130, 10, 8, '#6F8B7C') + house(176, 130, 11, 8, '#6F8B7C') + house(222, 129, 10, 8, '#6F8B7C') + house(262, 130, 11, 8, '#6F8B7C')
      + hill([[-4, 129], [50, 125], [104, 128], [150, 126], [204, 128], [260, 126], [310, 128]], 156, '#F1F3EE')
      + church(147, 137) + house(124, 138, 13, 10, '#4C6B5C') + house(184, 138, 14, 10, '#375648') + house(211, 137, 13, 10, '#4C6B5C') + house(238, 138, 15, 11, '#375648', { ny: 1, nx: 3 }) + house(268, 137, 12, 9, '#4C6B5C')
      + T([[8, 142, 33], [21, 143, 43], [34, 141, 30], [46, 141, 20], [88, 142, 36], [99, 143, 43], [111, 141, 30], [171, 140, 18], [202, 141, 24], [230, 140, 17], [287, 142, 32], [298, 143, 44]], '#2F4F41');
    return b + hill([[-4, 140], [40, 137], [95, 141], [150, 138], [204, 140.5], [255, 137.5], [310, 141]], 156, '#FFFFFF'); };
  add({ id: 'pc3-lux-tree', name: '3단 엽서 · 성탄 금빛 트리 (고급)', noBrand: true, fmt: 'pc3a', w: 304, h: 150, kw: '3단 엽서 접지 카드 비즈하우스 성탄 성탄절 크리스마스 트리 금색 초록 겨울 마을 숲 눈 고급 품위 연말 새해 편지 메일머지 이름', tags: { age: '성인', season: '겨울', occasion: '명절·인사' }, build(uid) { const h = mk(uid), { T, I, S, P, E } = h; return [P(IVORY, [
    /* 날개 — 앞표지를 열면 안쪽 왼쪽 숲과 이어짐 */
    art(h, -2, 86, 102, 66, winter('woods'), '깊은 숲 (날개)', 102, 86),
    T('눈 덮인 숲 너머,\n따뜻한 불빛 하나.', 10, 40, 80, 20, { ...GB, size: 14, weight: 700, color: GREEN, lh: 1.65, name: '날개 글' }),
    art(h, 46, 24, 8, 10, star4(50, 29, 4.2, GOLD), '별'),
    /* 뒷면 */
    I(LOGO, 131, 118, 40, 40 * LR, { name: '로고' }),
    T('한 해 동안 보내 주신 마음, 고맙습니다.', 108, 130, 86, 5, { ...GB, size: 7.5, color: INK2, lh: 1.2, name: '뒷면 글' }),
    /* 앞표지 */
    S('rect', 202, -2, 104, 154, { fill: GREEN, name: '앞표지 바탕' }),
    art(h, 208, 10, 90, 92, goldTree(253, 23, 98, 62, GOLD_D), '금빛 트리'),
    T('Merry Christmas', 209, 108, 88, 13, { font: 'Great Vibes', size: 30, color: GOLD_T, lh: 1, name: '영문 인사' }),
    T('기쁜 성탄, 평안한 새해', 209, 126, 88, 6, { ...GB, size: 10, weight: 700, color: '#EFE6D2', ls: 0.12, lh: 1.1, name: '한글 인사' }),
  ], '바깥면'), P(IVORY, [
    art(h, -2, 92, 308, 60, winter(), '겨울 마을 풍경'),
    T('{이름} 님께', 14, 19, 74, 7, { ...GB, size: 13, weight: 700, color: GREEN, align: 'left', lh: 1.15, name: '받는 분' }),
    T('한 해의 끝자락에 서니\n고마운 얼굴이 먼저 떠오릅니다.\n올 한 해 곁에서 보내 주신\n따뜻한 마음 덕분에\n도장의 겨울이 포근했습니다.\n고맙습니다.', 14, 31, 74, 45, { ...GB, size: 10, lh: 1.8, color: INK, align: 'left', name: '편지글' }),
    T(SIGN, 14, 80, 74, 11, { ...GB, size: 8, weight: 700, color: GREEN, align: 'left', lh: 1.55, name: '서명' }),
    art(h, 148, 15, 10, 14, star4(153, 22, 6, GOLD), '별'),
    T('기쁜 성탄', 110, 35, 86, 10, { ...GB, size: 20, weight: 700, color: GREEN, ls: 0.1, lh: 1.1, name: '성탄 인사' }),
    T('작은 불빛이 모여 마을을 밝히듯\n따뜻한 마음이 댁에 머물기를,\n새해에는 웃는 날이 더 많기를\n기원합니다.', 110, 52, 86, 32, { ...GB, size: 10, lh: 1.85, color: INK, name: '축하 글' }),
    T('With Love', 212, 17, 84, 10, { font: 'Great Vibes', size: 20, color: GOLD, lh: 1, name: '손글씨 제목' }),
    ...rules(S, 216, 41, 76, 6, 10),
  ], '안쪽면')]; } });

  /* ═══ 2. 연하장 · 붉은 양 — 한지 능선을 함께 걷는 양 떼 ═══ */
  const ridge = () => `<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DCD2BC"/><stop offset="1" stop-color="#EFE7D6"/></linearGradient><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9BC9F"/><stop offset="1" stop-color="#E6DCC5"/></linearGradient></defs>`
    + hill([[-4, 108], [26, 98], [58, 109], [92, 97], [128, 108], [160, 100], [196, 110], [228, 96], [262, 107], [310, 98]], 156, 'url(#a)') + hill([[-4, 116], [36, 110], [74, 117], [118, 108], [158, 116], [206, 109], [250, 117], [310, 108]], 156, 'url(#b)') + hill([[-4, 123], [50, 120], [102, 123], [153, 120.5], [204, 122.5], [256, 119], [310, 122]], 156, '#FCF9F2');
  /* 선으로 그린 양의 몸·얼굴 안쪽을 채워 뒤 능선이 비치지 않게 */
  const solid = els => els.map(e => { if (!e.src) return e; const i = e.src.indexOf(',') + 1; let k = 0; const v = decodeURIComponent(e.src.slice(i)).replace(/fill="none"/g, m => (k++, k === 1 || k === 5 ? 'fill="#FCF9F2"' : m)).replace('<path', '<path d="M34 42L38.5 46.6Q57 49 77.5 44.2L80 42Z" fill="#FCF9F2"/><path'); return Object.assign(e, { src: e.src.slice(0, i) + encodeURIComponent(v) }); });
  const JAN = [['', 3, 10, 17, 24, 31], ['', 4, 11, 18, 25], ['', 5, 12, 19, 26], ['', 6, 13, 20, 27], ['', 7, 14, 21, 28], ['', 8, 15, 22, 29], [2, 9, 16, 23, 30]];
  add({ id: 'pc3-lux-sheep', name: '3단 엽서 · 붉은 양 연하장 2027 (고급)', noBrand: true, fmt: 'pc3a', w: 304, h: 150, kw: '3단 엽서 접지 카드 비즈하우스 연하장 새해 신년 2027 정미년 丁未年 양띠 붉은 양 한지 전통 달력 고급 품위 편지 메일머지 이름', tags: { age: '성인', season: '겨울', occasion: '명절·인사' }, build(uid) { const h = mk(uid), { T, I, S, P, E } = h;
    const cal = []; JAN.forEach((c, i) => { const x = 116 + i * 10.5, red = i === 0; cal.push(T('일월화수목금토'[i], x, 41, 10.5, 4.5, { ...TT, size: 7.5, color: red ? RED : INK2, lh: 1, name: '요일' }), T(c.join('\n'), x, 50.5, 10.5, 43, { ...TT, weight: 400, size: 9.5, color: red ? RED : INK, lh: 2, name: '날짜' })); });
    cal.push(T('1', 168.5, 50.5, 10.5, 7, { ...TT, weight: 400, size: 9.5, color: RED, lh: 2, name: '새해 첫날' }));
    return [P(HANJI, [
      art(h, -2, 90, 102, 62, ridge(), '능선 (날개)', 102, 90),
      ...solid(E('ny-sheep', 26, 107, 46, 32.2)),
      T('한 걸음, 또 한 걸음.', 10, 44, 80, 8, { ...TT, size: 14, color: INK, lh: 1.2, name: '날개 글' }),
      T('새해에도 나란히 걷겠습니다.', 10, 57, 80, 6, { ...GB, size: 9.5, color: INK2, lh: 1.2, name: '날개 작은 글' }),
      I(LOGO, 131, 118, 40, 40 * LR, { name: '로고' }),
      T('2027 정미년 새해 인사', 108, 130, 86, 5, { ...GB, size: 7.5, color: INK2, ls: 0.1, lh: 1.2, name: '뒷면 글' }),
      S('ellipse', 212, 33, 66, 66, { fill: '#E9DDC3', name: '보름달' }),
      art(h, 202, 90, 104, 62, ridge(), '능선 (앞표지)'),
      ...solid(E('ny-sheep', 203, 76, 84, 58.8)),
      T('새해 복 많이 받으세요', 282, 20, 10, 80, { ...TT, size: 16, color: INK, vertical: true, ls: 0.06, lh: 1, align: 'left', name: '세로 제목' }),
      T('丁未年 · 2027', 214, 135, 78, 6, { ...TT, size: 10, color: GOLD, ls: 0.2, lh: 1, align: 'right', name: '연도' }),
    ], '바깥면'), P(HANJI, [
      art(h, -2, 90, 308, 62, ridge(), '능선'),
      ...solid(E('ny-sheep-ink', 47, 117, 28, 19.6)), ...solid(E('ny-sheep', 103, 109, 42, 29.4)), ...solid(E('ny-sheep-ink', 152, 116, 28, 19.6)), ...solid(E('ny-sheep-ink', 213, 116, 28, 19.6)), ...solid(E('ny-sheep-ink', 249, 122, 19, 13.3)),
      T('{이름} 님께', 14, 19, 74, 7, { ...TT, size: 13, color: INK, align: 'left', lh: 1.15, name: '받는 분' }),
      T('붉은 양의 해가 밝았습니다.\n양들이 무리 지어 걷듯\n올해도 {이름} 님과 나란히\n천천히, 오래 걷고 싶습니다.\n새해 복 많이 받으시고\n날마다 평안하시기를 빕니다.', 14, 31, 74, 45, { ...GB, size: 10, lh: 1.8, color: INK, align: 'left', name: '편지글' }),
      T(SIGN27, 14, 80, 74, 11, { ...TT, size: 8, color: INK2, align: 'left', lh: 1.55, name: '서명' }),
      T('2027년 1월', 110, 19, 86, 8, { ...TT, size: 14, color: INK, lh: 1.1, name: '달 이름' }),
      S('rect', 119, 34, 67.5, 0.25, { fill: GOLD, name: '금선' }), ...cal,
      T('새해에 다짐하는 일', 212, 19, 84, 8, { ...TT, size: 14, color: INK, lh: 1.1, name: '다짐 제목' }),
      S('rect', 220, 34, 68, 0.25, { fill: GOLD, name: '금선' }),
      ...rules(S, 220, 46, 68, 5, 10, '#C4B89F'),
    ], '안쪽면')]; } });

  /* ═══ 3. 연말 감사 · 쪽빛 조각보 — 보자기처럼 위아래 덮개가 닫힘 ═══ */
  /* 접은 앞면(160×107)의 조각보. 조각 = [x, y, w, h, 색] */
  const C = { a: '#F6F1E5', b: '#E6DDCB', c: '#CBD7DE', d: '#8EA6BA', e: '#4A6C8E', g: SSOK, o: '#CDB083' };
  const JOGAK = [[-3, -3, 25, 21, 'd'], [22, -3, 30, 13, 'b'], [52, -3, 22, 13, 'c'], [74, -3, 40, 13, 'e'], [114, -3, 24, 13, 'b'], [138, -3, 25, 21, 'g'], [-3, 18, 13, 34, 'b'], [10, 18, 12, 16, 'g'], [10, 34, 12, 18, 'c'], [138, 18, 25, 14, 'c'], [138, 32, 12, 20, 'o'], [150, 32, 13, 20, 'a'], [-3, 52, 25, 16, 'e'], [22, 52, 16, 28, 'a'], [38, 52, 22, 16, 'd'], [100, 52, 24, 16, 'c'], [124, 52, 14, 28, 'e'], [138, 52, 25, 12, 'b'], [-3, 68, 13, 42, 'a'], [10, 68, 12, 24, 'o'], [38, 68, 22, 14, 'c'], [100, 68, 24, 24, 'g'], [138, 64, 25, 24, 'd'], [10, 92, 28, 18, 'b'], [22, 80, 16, 12, 'g'], [38, 82, 22, 28, 'e'], [100, 92, 24, 18, 'a'], [124, 80, 14, 30, 'c'], [138, 88, 25, 22, 'b'], [60, 52, 40, 58, 'a']];
  const seam = (R, mx) => { let b = ''; R.forEach(p => { b += `<rect x="${p[0]}" y="${p[1]}" width="${p[2]}" height="${p[3]}" fill="${C[p[4]]}" stroke="#FFFDF8" stroke-width="0.7"/>`; }); R.forEach(p => { b += `<rect x="${p[0] + 0.9}" y="${p[1] + 0.9}" width="${p[2] - 1.8}" height="${p[3] - 1.8}" fill="none" stroke="${/[aboc]/.test(p[4]) ? '#FFFFFF' : '#B9C9D6'}" stroke-width="0.2" stroke-dasharray="1.1 0.9" opacity="0.9"/>`; }); return b; };
  /* 매듭 노리개 — 접는 이음매 한가운데 */
  const norigae = (cx, y) => { const st = `fill="none" stroke="${SSOK}" stroke-width="1.15" stroke-linejoin="round"`; const lp = (a) => `<path d="M0 0C-6.4 -2.6 -5 -9.2 0 -9.2C5 -9.2 6.4 -2.6 0 0Z" transform="rotate(${a})" ${st}/><path d="M0 -1.5C-3.2 -3.4 -2.6 -6.6 0 -6.6C2.6 -6.6 3.2 -3.4 0 -1.5Z" transform="rotate(${a})" ${st.replace('1.15', '0.5').replace(SSOK, GOLD)}/>`; let t = '';
    for (let i = 0; i < 15; i++) { const u = i / 14 - 0.5; t += `<path d="M${f(u * 4.6)} 23Q${f(u * 6)} 32 ${f(u * 7.6)} ${f(40.5 + (i % 3) * 0.35)}" fill="none" stroke="${SSOK}" stroke-width="0.42" stroke-linecap="round"/>`; }
    return `<g transform="translate(${cx} ${y})"><path d="M0 -10V-8" stroke="${SSOK}" stroke-width="0.9"/>${[0, 90, 180, 270].map(lp).join('')}<rect x="-3" y="-3" width="6" height="6" transform="rotate(45)" fill="${SSOK}" stroke="#F6F1E5" stroke-width="0.4"/><rect x="-1.3" y="-1.3" width="2.6" height="2.6" transform="rotate(45)" fill="${GOLD}"/><path d="M0 9V18" stroke="${SSOK}" stroke-width="0.9"/><rect x="-2.8" y="17.4" width="5.6" height="5.8" rx="0.9" fill="${GOLD}"/><path d="M-2.8 19.2h5.6M-2.8 21.2h5.6" stroke="#F6F1E5" stroke-width="0.35"/>${t}</g>`; };
  const bojagi = () => seam(JOGAK.concat([[22, 10, 116, 42, 'a']])) + norigae(80, 55);
  const band = (y, fl) => { const W = [18, 26, 12, 30, 14, 22, 16, 24], K = 'dbgcoebcgdabec'; let x = -3, b = [], i = 0; while (x < 163) { const w = W[i % 8]; b.push([x, y, w, 12, K[(i * 3 + (fl ? 1 : 0)) % 14]]); x += w; i++; } return seam(b); };
  add({ id: 'pc3-lux-munsal', name: '3단 엽서 · 쪽빛 조각보 연말 감사 (고급)', noBrand: true, fmt: 'pc3b', w: 160, h: 240, kw: '3단 엽서 접지 카드 비즈하우스 연말 송년 감사 조각보 보자기 매듭 노리개 문살 쪽빛 대문 접기 전통 고급 품위 편지 메일머지 이름', tags: { age: '성인', season: '겨울', occasion: '감사' }, build(uid) { const h = mk(uid), { T, I, S, P } = h; return [P(IVORY, [
    ...flip([
      art(h, -2, 0, 164, 68.5, bojagi(), '조각보 (앞 위)', -2, 0),
      T('고마운 마음', 32, 15.5, 96, 11, { ...TT, size: 23, color: SSOK, ls: 0.14, lh: 1, name: '제목' }),
      T('한 해 동안 받은 정성, 고이 싸서 보냅니다', 32, 31, 96, 6, { ...GB, size: 10, color: INK, lh: 1.1, name: '부제' }),
    ], 0, 0, 160, 66.5),
    I(LOGO, 57.5, 132, 45, 45 * LR, { name: '로고' }),
    T('2026년 겨울, 고마운 분께 드립니다', 20, 145, 120, 5, { ...GB, size: 7.5, color: INK2, lh: 1.2, name: '뒷면 글' }),
    ...flip([
      art(h, -2, 171.5, 164, 68.5, `<rect x="-3" y="30" width="166" height="80" fill="${IVORY}"/><g clip-path="inset(0)"><svg x="-2" y="66.5" width="164" height="40.5" viewBox="-2 66.5 164 40.5">${bojagi()}</svg></g><path d="M80 38.5V67" stroke="${SSOK}" stroke-width="0.9"/>`, '조각보 (앞 아래)', -2, 38.5),
      T('매듭을 풀면', 20, 181, 50, 7, { ...GB, size: 11, weight: 700, color: SSOK, align: 'right', lh: 1.2, name: '덮개 글 왼쪽' }),
      T('마음이 펼쳐집니다', 90, 181, 60, 7, { ...GB, size: 11, weight: 700, color: SSOK, align: 'left', lh: 1.2, name: '덮개 글 오른쪽' }),
    ], 0, 173.5, 160, 66.5),
  ], '바깥면'), P(IVORY, [
    art(h, -2, -2, 164, 13, band(-2), '조각보 띠 위'), art(h, -2, 229, 164, 13, band(230, 1), '조각보 띠 아래', -2, 229),
    T('올 한 해,\n참 고맙습니다', 20, 24, 120, 25, { ...TT, size: 22, color: SSOK, lh: 1.45, ls: 0.06, name: '큰 인사' }),
    T('{이름} 님께', 30, 78, 100, 8, { ...TT, size: 14, color: INK, lh: 1.15, name: '받는 분' }),
    T('한 해를 곱게 접어 두는 때가 되면\n곁에서 마음 써 주신 분들이\n가장 먼저 생각납니다.\n조각 천을 이어 보자기를 짓듯\n보내 주신 정성이 모여\n저희의 한 해가 되었습니다.\n따뜻한 연말 보내시고\n새해에도 늘 평안하십시오.', 30, 93, 100, 54, { ...GB, size: 10, lh: 1.85, color: INK, name: '편지글' }),
    T(SIGN, 30, 153, 100, 12, { ...TT, size: 8.5, color: SSOK, lh: 1.55, name: '서명' }),
    ...rules(S, 30, 188, 100, 4, 10.5),
  ], '안쪽면')]; } });

  /* ═══ 4. 성탄·송년 · 금빛 월계 — 위에서 아래로 성탄 · 한 해 · 새해 ═══ */
  const leaf = (x, y, deg, L, W, o) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(deg)})"><path d="M0 0Q${f(L * 0.42)} ${f(-W)} ${f(L)} 0Q${f(L * 0.42)} ${f(W)} 0 0Z" ${o ? `fill="${o}" stroke="${GOLD}" stroke-width="0.3"` : `fill="${GOLD}"`}/>${o ? `<path d="M0 0H${f(L * 0.7)}" stroke="${GOLD}" stroke-width="0.25"/>` : ''}</g>`;
  const berry = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${BURG}"/>`;
  const wreath = (cx, cy, R, bg) => { let b = ''; for (let s = -1; s <= 1; s += 2) { let d = ''; for (let k = 0; k <= 40; k++) { const a = Math.PI / 2 + s * (0.12 + (Math.PI - 0.42) * k / 40); d += (k ? 'L' : 'M') + f(cx + Math.cos(a) * R) + ' ' + f(cy + Math.sin(a) * R); } b += `<path d="${d}" fill="none" stroke="${GOLD}" stroke-width="0.5" stroke-linecap="round"/>`;
      const n = 17; for (let i = 0; i < n; i++) { const a = Math.PI / 2 + s * (0.2 + (Math.PI - 0.52) * i / (n - 1)), x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, tan = (a + s * Math.PI / 2) * 180 / Math.PI, L = R * (0.3 - 0.09 * i / n), W = L * 0.36; b += leaf(x, y, tan - s * 36, L, W) + leaf(x, y, tan + s * 36, L, W, bg); if (i === n - 1) b += leaf(x, y, tan, L * 1.1, W, 0); } }
    b += `<path d="M${cx} ${f(cy + R)}c-3 -4.5 -9 -4.5 -9 -0.6s6 3.6 9 0.6c3 -4.5 9 -4.5 9 -0.6s-6 3.6 -9 0.6ZM${cx - 0.4} ${f(cy + R)}c-1 3.4 -3 6 -5 8M${cx + 0.4} ${f(cy + R)}c1 3.4 3 6 5 8" fill="none" stroke="${GOLD}" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${cx}" cy="${f(cy + R)}" r="1.3" fill="${GOLD}"/>`; return b; };
  /* 세로로 오르는 월계 넝쿨 한 줄기 */
  const vine = (x0, y0, y1, s, bg) => { let d = '', b = '', n = Math.round((y0 - y1) / 6.4); const X = y => x0 + Math.sin(y / 23) * 1.6 * s; for (let y = y0; y >= y1; y -= 2) d += (d ? 'L' : 'M') + f(X(y)) + ' ' + y; for (let i = 0; i < n; i++) { const y = y0 - 5 - i * 6.4, q = Math.min(1, (y - y1) / 70 + 0.55), L = 8.6 * q; b += leaf(X(y), y, -90 + 40 * s, L, L * 0.35) + leaf(X(y - 3), y - 3, -90 - 40 * s, L, L * 0.35, bg); if (i % 5 === 3) b += berry(X(y) + 3.4 * s, y + 1.6, 0.85); } return `<path d="${d}" fill="none" stroke="${GOLD}" stroke-width="0.45" stroke-linecap="round"/>` + b + leaf(X(y1), y1 + 0.6, -90, 6, 2, 0); };
  add({ id: 'pc3-lux-laurel', name: '3단 엽서 · 금빛 월계 리스 (고급)', noBrand: true, fmt: 'pc3d', w: 126, h: 295, kw: '3단 엽서 접지 카드 비즈하우스 성탄 크리스마스 연말 송년 월계 월계수 리스 화환 금색 노엘 세로 고급 품위 편지 메일머지 이름', tags: { age: '성인', season: '겨울', occasion: '명절·인사' }, build(uid) { const h = mk(uid), { T, I, S, P } = h, C1 = { font: 'Cinzel', weight: 700, color: GOLD, ls: 0.3, lh: 1 }; return [P(IVORY, [
    ...flip([
      art(h, 18, 3, 90, 84, wreath(63, 43, 31, IVORY), '월계 리스'),
      T('NOËL', 33, 33, 60, 11, { ...C1, size: 25, ls: 0.18, name: '영문' }),
      T('기쁜 성탄과 새해', 33, 47, 60, 6, { ...GB, size: 10.5, weight: 700, color: BURG, lh: 1.1, name: '한글 인사' }),
    ], 0, 0, 126, 89),
    I(LOGO, 41, 141, 44, 44 * LR, { name: '로고' }),
    T('고마운 마음을 담아', 23, 154, 80, 5, { ...GB, size: 7.5, color: INK2, ls: 0.1, lh: 1.2, name: '뒷면 글' }),
    /* 아래 덮개: 위 61mm는 앞표지를 열어야 보임, 아래 28mm는 접은 앞면 */
    ...flip([
      S('rect', -2, 204, 130, 91, { fill: BURG, name: '아래 덮개 바탕' }),
      art(h, 53, 214, 20, 26, star4(63, 227, 11, GOLD_D), '금빛 별'),
      T('먼저, 고맙습니다', 18, 246, 90, 9, { ...GB, size: 16, weight: 700, color: GOLD_T, ls: 0.08, lh: 1.1, name: '덮개 글' }),
      T('2026  ·  2027', 18, 278, 90, 5, { ...C1, size: 9.5, color: GOLD_T, name: '연도' }),
    ], 0, 206, 126, 89),
  ], '바깥면'), P(IVORY, [
    art(h, 4, 4, 20, 287, vine(14, 289, 10, 1, IVORY), '월계 넝쿨 왼쪽'), art(h, 102, 4, 20, 287, vine(112, 289, 10, -1, IVORY), '월계 넝쿨 오른쪽'),
    art(h, 53, 13, 20, 26, star4(63, 26, 11, GOLD), '금빛 별'),
    T('NOËL', 28, 45, 70, 6, { ...C1, size: 12, name: '영문 1' }),
    T('고요한 밤의 별빛처럼\n기쁜 성탄이 머물기를', 28, 57, 70, 17, { ...GB, size: 12.5, weight: 700, color: BURG, lh: 1.6, name: '성탄 인사' }),
    S('rect', 62.9, 79, 0.25, 22, { fill: GOLD, name: '금선' }),
    T('{이름} 님께', 28, 107, 70, 8, { ...GB, size: 14, weight: 700, color: BURG, lh: 1.15, name: '받는 분' }),
    T('한 해의 마지막 달에 서서\n고마운 이름을 하나씩 떠올립니다.\n바쁜 날에도 잊지 않고\n마음을 나누어 주셔서\n올 한 해가 든든했습니다.\n따뜻한 연말 보내시고\n새해에도 건강하시기를 빕니다.', 25, 122, 76, 51, { ...GB, size: 10, lh: 1.85, color: INK, name: '편지글' }),
    T(SIGN, 25, 176, 76, 12, { ...GB, size: 8, weight: 700, color: BURG, lh: 1.55, name: '서명' }),
    S('rect', 62.9, 194, 0.25, 22, { fill: GOLD, name: '금선' }),
    T('NEW YEAR', 28, 222, 70, 6, { ...C1, size: 12, name: '영문 2' }),
    ...rules(S, 30, 243, 66, 5, 9.5),
  ], '안쪽면')]; } });

  /* ═══ 5. 송구영신 · 달과 소나무 — 겉은 달밤, 첫 펼침은 해돋이, 안은 이어진 산수 ═══ */
  const mts = (o) => { const g = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`; return `<defs>${g('m1', '#CAD5DC', '#F0EEE6')}${g('m2', '#A9BBC8', '#E3E6E4')}${g('m3', '#7C96AB', '#C8D3DA')}${g('m4', '#4E6E8C', '#8FA6B8')}</defs>`; };
  const peaks = (pts, bot, fill) => { let d = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], w = b[0] - a[0]; d += `C${f(a[0] + w * 0.36)} ${a[1]} ${f(b[0] - w * 0.3)} ${f(b[1] + (a[1] - b[1]) * 0.12)} ${b[0]} ${b[1]}`; } return `<path d="${d}L${pts[pts.length - 1][0]} ${bot}L${pts[0][0]} ${bot}Z" fill="${fill}"/>`; };
  add({ id: 'pc3-lux-moon', name: '3단 엽서 · 송구영신 달과 소나무 (고급)', noBrand: true, fmt: 'pc3c', w: 192, h: 280, kw: '3단 엽서 접지 카드 비즈하우스 연하장 새해 신년 송구영신 근하신년 2027 정미년 달 보름달 소나무 학 두루미 산수 전통 고급 품위 편지 메일머지 이름', tags: { age: '성인', season: '겨울', occasion: '명절·인사' }, build(uid) { const h = mk(uid), { T, I, S, P, E } = h, SM = { font: 'Song Myung' }, BG = '#F8F4EA'; return [P(BG, [
    ...flip([
      S('rect', -2, 0, 196, 95, { fill: NIGHT, name: '밤하늘' }),
      S('ellipse', 106, 11, 68, 68, { fill: '#EFE3C2', name: '보름달' }),
      ...tint(E('ny-pine', 98, 22, 84, 63), '#23211F', '#111C36'),
      art(h, -2, 60, 196, 35, peaks([[-4, 86], [24, 78], [46, 84], [78, 74], [112, 82], [146, 77], [196, 84]], 100, '#2B3D60') + peaks([[-4, 90], [30, 85], [64, 90], [100, 85], [150, 87], [196, 82]], 100, '#22324F'), '밤 산', -2, 60),
      
      T('송구영신', 16, 28, 78, 14, { ...SM, size: 32, color: '#F3EAD2', ls: 0.12, lh: 1, align: 'left', name: '제목' }),
      T('달은 고요히 기울고\n새해는 다시 떠오릅니다', 16, 49, 78, 14, { ...GB, size: 10, color: GOLD_T, lh: 1.65, align: 'left', name: '부제' }),
    ], 0, 0, 192, 93),
    I(LOGO, 72, 132, 48, 48 * LR, { name: '로고' }),
    T('2027 정미년 새해 인사', 36, 146, 120, 5, { ...GB, size: 7.5, color: INK2, ls: 0.1, lh: 1.2, name: '뒷면 글' }),
    ...flip([
      S('ellipse', 72, 213, 48, 48, { fill: '#C96A45', name: '떠오르는 해' }),
      art(h, -2, 225, 196, 55, mts() + peaks([[-4, 246], [26, 236], [52, 246], [90, 239], [126, 248], [160, 234], [196, 246]], 285, 'url(#m2)') + peaks([[-4, 258], [34, 250], [72, 260], [112, 251], [150, 261], [196, 250]], 285, 'url(#m3)') + peaks([[-4, 270], [40, 264], [84, 271], [128, 264], [196, 270]], 285, NIGHT), '해돋이 산', -2, 225),
      T('새해가 밝았습니다', 36, 198, 120, 9, { ...SM, size: 20, color: NIGHT, ls: 0.1, lh: 1.1, name: '덮개 글' }),
    ], 0, 187, 192, 93),
  ], '바깥면'), P(BG, [
    S('ellipse', 100, 14, 74, 74, { fill: '#EBDDB8', name: '보름달' }),
    ...E('ny-crane', 92, 34, 78, 39),
    T('새해 복\n많이 받으세요', 18, 30, 78, 30, { ...SM, size: 25, color: NIGHT, lh: 1.5, align: 'left', name: '큰 인사' }),
    T('2027 정미년', 18, 66, 70, 6, { ...GB, size: 9.5, weight: 700, color: GOLD, ls: 0.2, lh: 1.1, align: 'left', name: '연도' }),
    art(h, -2, 176, 196, 106, mts() + peaks([[-4, 212], [22, 196], [44, 208], [78, 188], [110, 206], [142, 192], [168, 205], [198, 190]], 285, 'url(#m1)') + peaks([[-4, 228], [34, 212], [66, 226], [104, 210], [146, 228], [198, 212]], 285, 'url(#m2)') + peaks([[-4, 248], [44, 232], [86, 247], [132, 235], [198, 250]], 285, 'url(#m3)'), '이어진 산', -2, 176),
    ...E('ny-pine', 102, 200, 86, 64.5),
    art(h, -2, 250, 196, 32, mts() + peaks([[-4, 262], [50, 256], [100, 265], [150, 256], [198, 262]], 285, 'url(#m4)'), '앞 언덕', -2, 250),
    T('{이름} 님께', 18, 101, 74, 8, { ...GB, size: 14, weight: 700, color: NIGHT, align: 'left', lh: 1.15, name: '받는 분' }),
    T('묵은해를 고이 보내고\n새해를 맞는 자리에서\n{이름} 님을 생각합니다.\n지난해 베풀어 주신 마음,\n오래 간직하겠습니다.\n새해에는 뜻하시는 일마다\n밝은 달처럼 환하시기를 빕니다.', 18, 115, 74, 51, { ...GB, size: 10, lh: 1.85, color: INK, align: 'left', name: '편지글' }),
    T(SIGN27, 18, 168, 74, 12, { ...GB, size: 8, weight: 700, color: NIGHT, align: 'left', lh: 1.55, name: '서명' }),
    ...rules(S, 106, 114, 68, 6, 10.5),
  ], '안쪽면')]; } });
})();
