/* 새해 연하장 · 우리 명절 요소 — 2026-12-04 팀장님 「새해 연하장, 우리나라 명절 템플릿을 품위 있게」
   디자인 전문가 명세: 먹과 한지 · 남색과 금 · 쪽빛 백자 · 절제한 오방 · 달밤 · 정미년 붉은 양 팔레트,
   금은 단색(밝은 바탕 #B08D57 · 어두운 바탕 선 #C9A96E · 글 #D8BE8C), 빨강(낙관·양·해·연 꼭지)은 카드 한 장에 한 곳,
   선 굵기는 인쇄에서 0.2mm 이상, 구상화(호랑이·돼지·팥죽 그릇 등)는 넣지 않음 — 단순한 선과 면으로.
   elements2.js 다음에 읽혀 NC.elems.items에 더함. 칸: 일러스트 「새해·명절 · 전통 선화」, 장식 「새해·명절 · 문구·낙관」「새해·명절 · 테두리」 */
window.NC = window.NC || {};
(function () {
  const E = NC.elems; if (!E) return;
  const INK = '#23211F', INK2 = '#6B665E', JU = '#B8432B', GOLD = '#B08D57', GOLD_D = '#C9A96E', GOLD_T = '#D8BE8C', HANJI = '#F4EFE4', SSOK = '#24466B', SSOK_L = '#DCE5EA', BAEKJA = '#F3EEE2', SHEEP = '#9E2B2B', MOON = '#EDE3C8', NIGHT = '#1C2340', GREEN = '#3E6B5E', PLUM = '#E4B9B3', PLUM_D = '#C98F88', LEAF = '#4F6B4E', PERSI = '#C86A3A', NAVY = '#1E2B5A';
  const svg = (w, h, body) => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`);
  const r2 = n => Math.round(n * 100) / 100;
  const rnd = seed => () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const IMG = (uid, src, x, y, w, h, name, st) => Object.assign({ id: uid(), type: 'image', src, x, y, w, h, rot: 0, fit: 'contain', pos: '50% 50%', flip: false, radius: 0, opacity: 1, name }, st);
  const TX = (uid, text, x, y, w, h, st) => Object.assign({ id: uid(), type: 'text', text, x, y, w, h, rot: 0, font: 'Nanum Myeongjo', size: 10, weight: 400, italic: false, color: INK, align: 'center', lh: 1.3, ls: 0, strokeW: 0, strokeC: '#ffffff', shadow: false, shC: '#000000', shA: 0.25, shX: 0.6, shY: 0.7, shB: 0.4, bg: '', pad: 0, opacity: 1, valign: 'top', name: '' }, st);
  const SH = (uid, kind, x, y, w, h, st) => Object.assign({ id: uid(), type: 'shape', kind, x, y, w, h, rot: 0, fill: '', stroke: '', strokeW: 0, radius: 0, opacity: 1, name: '' }, st);
  const KW = '새해 신년 연하장 연하 근하신년 2027 정미년 명절 설날 추석 한가위 전통 한국 한국적 품위 고급 클래식 선화 ';
  const add = (cat, g, id, name, w, h, make, kw, extra) => E.items.push(Object.assign({ cat, g, id, name, w, h, make, kw: KW + (kw || '') }, extra || {}));
  const pic = (cat, g, id, name, w, h, vw, vh, body, kw, extra) => add(cat, g, id, name, w, h, uid => [IMG(uid, svg(vw, vh, body), 0, 0, w, h, name)], kw, extra);
  const P = (pts, close) => pts.map((p, i) => (i ? 'L' : 'M') + r2(p[0]) + ' ' + r2(p[1])).join('') + (close ? 'Z' : '');

  /* ── 그리는 도구 ── */
  const qpt = (Q, t) => [0, 1].map(i => (1 - t) * (1 - t) * Q[0][i] + 2 * (1 - t) * t * Q[1][i] + t * t * Q[2][i]);
  const qang = (Q, t) => { const d = [0, 1].map(i => 2 * (1 - t) * (Q[1][i] - Q[0][i]) + 2 * t * (Q[2][i] - Q[1][i])); return Math.atan2(d[1], d[0]); };
  /* 가늘어지는 가지(면): 곡선 Q를 따라 굵기 w0 → w1 */
  const taper = (Q, w0, w1, fill, n) => { n = n || 18; const L = [], R = []; for (let i = 0; i <= n; i++) { const t = i / n, p = qpt(Q, t), a = qang(Q, t) + Math.PI / 2, w = (w0 + (w1 - w0) * t) / 2; L.push([p[0] + Math.cos(a) * w, p[1] + Math.sin(a) * w]); R.push([p[0] - Math.cos(a) * w, p[1] - Math.sin(a) * w]); }
    return `<path d="${P(L.concat(R.reverse()), true)}" fill="${fill}" stroke="${fill}" stroke-width="0.25" stroke-linejoin="round"/>`; };
  /* 소용돌이(운문 끝): 바깥 (cx+r) 에서 안으로 감김 */
  const spiral = (cx, cy, r, turns, a0, dir) => { const pts = [], N = Math.round(36 * turns); for (let k = 0; k <= N; k++) { const f = k / N, th = a0 + dir * turns * Math.PI * 2 * f, rr = r * (1 - 0.78 * f); pts.push([cx + Math.cos(th) * rr, cy + Math.sin(th) * rr]); } return pts; };
  const lens = (cx, cy, deg, L, W, fill, vein) => `<g transform="translate(${r2(cx)} ${r2(cy)}) rotate(${r2(deg)})"><path d="M0 0Q${r2(L * 0.45)} ${r2(-W)} ${r2(L)} 0Q${r2(L * 0.45)} ${r2(W)} 0 0Z" fill="${fill}"/>${vein ? `<path d="M${r2(L * 0.12)} 0H${r2(L * 0.8)}" stroke="${vein}" stroke-width="${r2(W * 0.14)}" stroke-linecap="round"/>` : ''}</g>`;
  /* 매화 한 송이: 꽃잎 5장 + 꽃술 */
  const blossom = (cx, cy, s, fill, line, stamen, rot) => { let b = ''; rot = rot || 0; for (let k = 0; k < 5; k++) { const a = (rot + k * 72 - 90) * Math.PI / 180; b += `<circle cx="${r2(cx + Math.cos(a) * s * 1.05)}" cy="${r2(cy + Math.sin(a) * s * 1.05)}" r="${r2(s)}" fill="${fill}" stroke="${line}" stroke-width="${r2(s * 0.09)}"/>`; }
    for (let k = 0; k < 7; k++) { const a = (rot + k * 51) * Math.PI / 180, l = s * (0.75 + (k % 2) * 0.25); b += `<path d="M${r2(cx)} ${r2(cy)}l${r2(Math.cos(a) * l)} ${r2(Math.sin(a) * l)}" stroke="${stamen}" stroke-width="${r2(s * 0.08)}"/><circle cx="${r2(cx + Math.cos(a) * l)}" cy="${r2(cy + Math.sin(a) * l)}" r="${r2(s * 0.13)}" fill="${stamen}"/>`; }
    return b; };

  /* ── 1. 정미년 붉은 양 한 획 ── 털은 둥근 물결선, 머리·뿔·다리는 가는 선 */
  const SHEEP_SVG = (c, sw, face) => { const cx = 57, cy = 37, rx = 25, ry = 13.5, n = 11, pts = [];
    for (let i = 0; i <= n; i++) { const t = (-28 + (236 * i) / n) * Math.PI / 180; pts.push([cx + Math.cos(t) * rx, cy - Math.sin(t) * ry]); }
    let d = `M${r2(pts[0][0])} ${r2(pts[0][1])}`; for (let i = 1; i <= n; i++) { const a = pts[i - 1], b = pts[i], ch = Math.hypot(b[0] - a[0], b[1] - a[1]); d += `A${r2(ch * 0.56)} ${r2(ch * 0.56)} 0 0 0 ${r2(b[0])} ${r2(b[1])}`; }
    const st = `fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"`;
    return `<path d="${d}" ${st}/>` +
      `<path d="M38.5 46.6Q57 49 77.5 44.2" ${st}/>` +  /* 배 */
      `<path d="M42.4 47.6L41.8 58.6M48.4 48.3L48.8 59M65.6 47.8L65 58.6M72 46.2L73.2 57.8" ${st}/>` +  /* 다리 */
      `<path d="M81.6 33.6q4.6-1.6 4.2 3.4q-.4 2.6-2.8 2" ${st}/>` +  /* 꼬리 */
      `<path d="M33.4 29C28.4 24 21 25 18 30C15.2 34 13.2 38 14 41.2C14.8 44.6 19 45.2 22 43.6C26 41.6 29.2 40 32.4 38.2" ${st}${face ? ` fill="${face}"` : ''}/>` +  /* 머리 (숙인 얼굴) */
      `<path d="M19.6 32.8q1.7-1.1 3.2 0" ${st}/>` +  /* 눈 */
      `<path d="M28.6 28.2C29.2 21.4 37.8 19.6 40.2 25C41.8 29 37.4 32.6 34.4 30.6C32.2 29.2 33.2 26 35.6 26.6" ${st}/>` +  /* 뿔 */
      `<path d="M27.4 30.6c-3.2.6-6.8 3.2-7.6 6c3.2-.2 6.2-1.8 8-3.8" ${st}/>`; };  /* 귀 */
  pic('illust', 'ny', 'ny-sheep', '정미년 붉은 양 · 한 획', 50, 35, 100, 70, SHEEP_SVG(SHEEP, 1.25), '양 양띠 붉은 양 정미년 2027 띠 동물 선화 빨강', { transp: true });
  pic('illust', 'ny', 'ny-sheep-ink', '양 · 먹선', 50, 35, 100, 70, SHEEP_SVG(INK, 1.15), '양 양띠 정미년 2027 먹 검정 선화', { transp: true });
  pic('illust', 'ny', 'ny-sheep-goldl', '양 · 금선 (밝은 바탕용)', 50, 35, 100, 70, SHEEP_SVG(GOLD, 1.25), '양 양띠 정미년 2027 금색 한지 밝은 바탕', { transp: true });
  pic('illust', 'ny', 'ny-sheep-gold', '양 · 금선 (어두운 바탕용)', 50, 35, 100, 70, SHEEP_SVG(GOLD_D, 1.25), '양 양띠 정미년 2027 금색 어두운 바탕', { dark: true });

  /* ── 2. 매화 가지 ── 먹 가지(가늘어지는 면) + 연분홍 꽃 + 봉오리 */
  const PLUM_SVG = (br, fl, fline, st, bud) => taper([[4, 78], [30, 40], [70, 30]], 4.2, 1.6, br) + taper([[70, 30], [92, 25], [116, 8]], 1.8, 0.4, br) + taper([[33, 44], [40, 22], [56, 10]], 2.2, 0.5, br) + taper([[70, 30], [80, 38], [96, 42]], 1.4, 0.4, br) + taper([[18, 62], [10, 50], [12, 38]], 1.6, 0.4, br) +
    blossom(56, 12, 3.3, fl, fline, st, 10) + blossom(44, 24, 3.6, fl, fline, st, 40) + blossom(84, 27, 3.4, fl, fline, st, 0) + blossom(104, 17, 2.9, fl, fline, st, 25) + blossom(95, 41, 3, fl, fline, st, 60) + blossom(25, 50, 3.4, fl, fline, st, 15) + blossom(12, 40, 2.6, fl, fline, st, 50) +
    [[113, 10], [66, 33], [36, 36], [100, 43], [16, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${bud}"/>`).join('');
  pic('illust', 'ny', 'ny-plum', '매화 가지', 60, 40, 120, 80, PLUM_SVG(INK, PLUM, PLUM_D, INK, '#C97A74'), '매화 매화나무 꽃 가지 봄 설날 새해 연분홍 먹', { transp: true });
  pic('illust', 'ny', 'ny-plum-gold', '매화 가지 · 금선과 상아 꽃 (어두운 바탕용)', 60, 40, 120, 80, PLUM_SVG(GOLD_D, BAEKJA, GOLD_D, GOLD, GOLD_T), '매화 꽃 가지 금색 어두운 바탕 남색', { dark: true });

  /* ── 3. 한국 소나무(반송) ── 굽은 줄기 + 납작한 솔잎 방석 */
  const pad = (cx, cy, w, c, sw) => { let d = ''; const R = rnd(Math.round(cx * 7 + cy)); const n = 30;
    for (let i = 0; i <= n; i++) { const u = i / n, bx = cx + (u - 0.5) * w * 0.42, a = Math.PI * (1.08 + 0.84 * u) + (R() - 0.5) * 0.12, l = w * (0.3 + 0.16 * Math.sin(u * Math.PI)) * (0.88 + R() * 0.24); d += `M${r2(bx)} ${r2(cy)}l${r2(Math.cos(a) * l)} ${r2(Math.sin(a) * l * 0.7)}`; }
    for (let i = 0; i <= 14; i++) { const u = i / 14, bx = cx + (u - 0.5) * w * 0.3, a = Math.PI * (1.15 + 0.7 * u), l = w * 0.2 * (0.85 + R() * 0.3); d += `M${r2(bx)} ${r2(cy - w * 0.08)}l${r2(Math.cos(a) * l)} ${r2(Math.sin(a) * l * 0.7)}`; }
    return `<path d="${d}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/><path d="M${r2(cx - w * 0.36)} ${r2(cy + 0.5)}Q${r2(cx)} ${r2(cy + 1.6)} ${r2(cx + w * 0.36)} ${r2(cy + 0.5)}" fill="none" stroke="${c}" stroke-width="${r2(sw * 2.2)}" stroke-linecap="round"/>`; };
  const PINE_SVG = (c, sw) => taper([[58, 89], [70, 66], [56, 50]], 6, 3.2, c) + taper([[56, 50], [44, 38], [50, 26]], 3.2, 1.4, c) + taper([[60, 58], [80, 50], [96, 44]], 2.4, 0.9, c) + taper([[54, 46], [36, 46], [22, 40]], 2.2, 0.8, c) + taper([[51, 30], [60, 22], [66, 16]], 1.2, 0.5, c) +
    pad(50, 25, 38, c, sw) + pad(96, 44, 36, c, sw) + pad(22, 40, 34, c, sw) + pad(68, 16, 26, c, sw) + pad(82, 57, 20, c, sw * 0.9);
  pic('illust', 'ny', 'ny-pine', '소나무 · 먹', 60, 45, 120, 90, PINE_SVG(INK, 0.45), '소나무 솔 반송 세한 겨울 먹 선화 장수 절개', { transp: true });
  pic('illust', 'ny', 'ny-pine-gold', '소나무 · 금선 (어두운 바탕용)', 60, 45, 120, 90, PINE_SVG(GOLD_D, 0.45), '소나무 솔 반송 금색 어두운 바탕', { dark: true });

  /* ── 4. 나는 학(두루미) ── 흰 몸 · 검은 목과 둘째날개깃·꽁지 · 붉은 정수리(카드의 유일한 빨강일 때만) */
  const CRANE_SVG = (W, K, line, crown, beak) => { const st = `stroke="${line}" stroke-width="0.6" stroke-linejoin="round"`;
    return `<path d="M68 33C76 22 90 14 108 9L110 12.4L105 14L109 17L102 18.6L105 22L97 23L99 26.6L90 27.4L90 30.6L80 33Z" fill="${W}" ${st}/>` +
      `<path d="M80 33L90 30.6L90 27.4L99 26.6L97 23L105 22L102 18.6L95 21.6L88 25L82 28.6Z" fill="${K}"/>` +  /* 뒤 날개 */
      `<path d="M82 40.4L116 45.4M82.6 41.6L115 48.6" stroke="${line}" stroke-width="0.7" stroke-linecap="round"/>` +  /* 다리 */
      `<path d="M80 36Q92 34.6 97 39.8Q88 42 80.4 40.6Z" fill="${K}"/>` +  /* 꽁지 */
      `<path d="M52 36C58 30 72 30 82 34C88 36 88 40 82 41C72 43 58 42 52 36Z" fill="${W}" ${st}/>` +  /* 몸 */
      `<path d="M60 33C58 22 64 12 78 4L82 6.4L78 8.6L83 11L77 13.4L81 16.6L74 18.4L77 22L70 23.4L72 27L66 30Z" fill="${W}" ${st}/>` +
      `<path d="M66 30L72 27L70 23.4L77 22L74 18.4L81 16.6L77 13.4L72.4 16.4L68.6 21L65 25.6Z" fill="${K}"/>` +  /* 앞 날개 */
      `<path d="M55 35C47 30 39 33 31 32C25 31.4 21 29.6 17.4 30" fill="none" stroke="${K}" stroke-width="2.3" stroke-linecap="round"/>` +  /* 목 */
      `<path d="M13.4 29.4L2.4 32.2L13.4 31.2Z" fill="${beak}"/><ellipse cx="15.8" cy="30.2" rx="3" ry="2.2" fill="${K}"/>` +  /* 부리·머리 */
      (crown ? `<circle cx="15.6" cy="28.4" r="1.2" fill="${crown}"/>` : ''); };
  pic('illust', 'ny', 'ny-crane', '나는 학 (두루미)', 60, 30, 120, 60, CRANE_SVG('#FBF9F4', INK, INK, JU, '#B9A98A'), '학 두루미 새 장수 선비 먹 새해 연하장', { transp: true });
  pic('illust', 'ny', 'ny-crane-gold', '나는 학 · 금선 (어두운 바탕용)', 60, 30, 120, 60, CRANE_SVG(BAEKJA, '#0E1430', GOLD_D, '', GOLD_D), '학 두루미 금색 어두운 바탕 남색', { dark: true });

  /* ── 5. 운문(영지 구름) ── 소용돌이 셋이 모인 구름 머리 + 길게 흐르는 꼬리 */
  const yun = (cx, cy, s, c, sw, tail, fill) => { const t = tail || 0, sp = (x, y, r, a0, d, tr) => P(spiral(x, y, r, tr || 1.15, a0, d));
    const lx = cx - 1.3 * s, rx = cx + 1.3 * s, ly = cy + 0.55 * s, rr = 0.66 * s;
    let b = fill ? `<path d="M${r2(lx - rr)} ${r2(ly)}A${r2(rr)} ${r2(rr)} 0 0 1 ${r2(lx + rr * 0.4)} ${r2(ly - rr * 0.9)}A${r2(s)} ${r2(s)} 0 0 1 ${r2(rx - rr * 0.4)} ${r2(ly - rr * 0.9)}A${r2(rr)} ${r2(rr)} 0 0 1 ${r2(rx + rr)} ${r2(ly)}Q${r2(cx)} ${r2(cy + 1.7 * s)} ${r2(lx - rr)} ${r2(ly)}Z" fill="${fill}"/>` : '';
    b += `<path d="${sp(cx, cy, s, Math.PI * 0.95, 1, 1.25)}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`;
    b += `<path d="${sp(lx, ly, rr, Math.PI * 0.5, 1, 1.1)}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/><path d="${sp(rx, ly, rr, Math.PI * 0.5, -1, 1.1)}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`;
    b += `<path d="M${r2(lx)} ${r2(ly + rr)}Q${r2(cx)} ${r2(cy + 1.75 * s)} ${r2(rx)} ${r2(ly + rr)}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`;
    if (t) { const sx = t > 0 ? rx : lx, e = sx + t; b += `<path d="M${r2(sx)} ${r2(ly + rr)}Q${r2(sx + t * 0.35)} ${r2(ly + rr + s * 0.9)} ${r2(sx + t * 0.6)} ${r2(ly + rr + s * 0.3)}T${r2(e)} ${r2(ly + rr + s * 0.5)}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`; }
    return b; };
  const MOON_SVG = (moon, cl, sw, fill) => `<circle cx="50" cy="44" r="38" fill="${moon}"/>` + yun(24, 76, 6, cl, sw, 52, fill) + yun(74, 88, 4.6, cl, sw, -48, fill);
  pic('illust', 'mj', 'mj-moon-cloud', '보름달과 구름', 50, 50, 100, 100, MOON_SVG(MOON, GOLD_D, 1.2, NIGHT), '보름달 달 구름 운문 추석 한가위 대보름 달밤 밤', { dark: true });
  pic('illust', 'mj', 'mj-moon-cloud-ssok', '보름달과 구름 · 쪽빛 바탕용', 50, 50, 100, 100, MOON_SVG(MOON, GOLD_D, 1.2, SSOK), '보름달 달 구름 운문 대보름 쪽빛 남색 바탕', { dark: true });
  pic('illust', 'mj', 'mj-moon-cloud-light', '보름달과 구름 · 밝은 바탕용', 50, 50, 100, 100, MOON_SVG('#E9DFC8', GOLD, 1.2, HANJI), '보름달 달 구름 운문 추석 한가위 대보름 한지', { transp: true });

  /* ── 6. 달항아리 ── */
  const JAR = `<path d="M31 7H49L48 11C60 13 74 22 75 38C76 54 66 70 53 80L54 86H26L27 80C14 70 4 54 5 38C6 22 20 13 32 11Z" fill="${BAEKJA}" stroke="#C9BFAE" stroke-width="0.6" stroke-linejoin="round"/>` +
    `<path d="M48 11C60 13 74 22 75 38C76 54 66 70 53 80C60 66 64 50 60 34C58 24 54 16 48 11Z" fill="#2A2D33" opacity="0.06"/>` +
    `<path d="M6.6 44Q40 49 73.4 44" fill="none" stroke="#C9BFAE" stroke-width="0.5" opacity="0.55"/><path d="M30 7.2H50" stroke="#B9AE9A" stroke-width="0.8"/>`;
  pic('illust', 'ny', 'ny-moonjar', '달항아리 · 백자', 40, 45, 80, 90, JAR, '달항아리 백자 항아리 도자기 둥근 넉넉 한국 전통 쪽빛 바탕', { transp: true });

  /* ── 7. 복주머니 ── */
  const BOK = (body, line) => `<path d="M17 25C8 34 6 52 14 61C20 67 40 67 46 61C54 52 52 34 43 25Z" fill="${body}"/>` +
    `<path d="M17 25Q14 18 15 12Q20 16 24 13Q27 17 30 13Q33 17 36 13Q40 16 45 12Q46 18 43 25Z" fill="${body}" stroke="${line}" stroke-width="0.5" stroke-linejoin="round"/>` +
    `<path d="M16 25.4Q30 28.6 44 25.4" fill="none" stroke="${line}" stroke-width="2"/><circle cx="30" cy="27" r="2.4" fill="${line}"/>` +
    `<path d="M28.6 28.6Q24 36 21 42M31.4 28.6Q36 36 39 42" fill="none" stroke="${line}" stroke-width="0.8" stroke-linecap="round"/><path d="M19.6 41.4l-1.4 7M21 42l-.2 7.2M22.4 41.6l1 7M37.6 41.6l-1 7M39 42l.2 7.2M40.4 41.4l1.4 7" stroke="${line}" stroke-width="0.6" stroke-linecap="round"/>` +
    `<circle cx="30" cy="51" r="6.4" fill="none" stroke="${line}" stroke-width="0.7"/>` + [0, 90, 180, 270].map(a => lens(30, 51, a + 45, 5.2, 1.7, line)).join('');
  pic('illust', 'mj', 'mj-bok-ssok', '복주머니 · 쪽빛', 30, 35, 60, 70, BOK(SSOK, GOLD), '복주머니 복 주머니 설날 새해 세뱃돈 쪽빛 남색 금색', { transp: true });
  pic('illust', 'mj', 'mj-bok-red', '복주머니 · 홍색', 30, 35, 60, 70, BOK('#A8343A', GOLD), '복주머니 복 주머니 설날 새해 빨강 홍색 금색', { transp: true });

  /* ── 8. 방패연 ── */
  const KITE = `<path d="M8 6H56V78H8Z" fill="#FBF8F2" stroke="${INK}" stroke-width="0.8"/><path d="M20 6C20 12.6 25.4 18 32 18C38.6 18 44 12.6 44 6Z" fill="${JU}"/>` +
    `<path d="M8 6L56 78M56 6L8 78M32 6V78M8 36H56" stroke="${INK}" stroke-width="0.5"/><circle cx="32" cy="40" r="9" fill="#EEF2F3" stroke="${INK}" stroke-width="0.6"/>` +
    `<path d="M32 40Q22 64 30 90" fill="none" stroke="${INK2}" stroke-width="0.45"/>`;
  pic('illust', 'mj', 'mj-kite', '방패연', 32, 45, 64, 90, KITE, '방패연 연 연날리기 설날 정월 대보름 민속놀이 전통', { transp: true });

  /* ── 9. 송편 ── */
  const half = (x, y, w, h, rot, fill) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M${-w / 2} 0Q${-w / 2} ${-h} 0 ${-h}Q${w / 2} ${-h} ${w / 2} 0Q0 ${h * 0.28} ${-w / 2} 0Z" fill="${fill}" stroke="${INK}" stroke-width="0.5" stroke-linejoin="round"/><path d="M${-w * 0.3} ${-h * 0.62}Q0 ${-h * 0.86} ${w * 0.3} ${-h * 0.62}" fill="none" stroke="${INK}" stroke-width="0.35" opacity="0.45"/></g>`;
  const SONG = `<ellipse cx="50" cy="40" rx="44" ry="7.5" fill="none" stroke="${INK}" stroke-width="0.6"/>` +
    `<path d="M14 21l12 7M16 18l11 9M20 16l8 11" stroke="${LEAF}" stroke-width="0.5" stroke-linecap="round"/><path d="M78 24l12-8M79 26l13-5M80 28l12-2" stroke="${LEAF}" stroke-width="0.5" stroke-linecap="round"/>` +
    half(30, 38, 18, 11, -6, '#F4F0E6') + half(48, 36, 18, 11, 4, '#A9B79A') + half(66, 38, 18, 11, -3, '#D9A7A0') + half(39, 41, 17, 10, 2, '#E3CC8E') + half(58, 42, 17, 10, -4, '#F4F0E6');
  pic('illust', 'mj', 'mj-songpyeon', '송편과 솔잎', 50, 25, 100, 50, SONG, '송편 떡 추석 한가위 솔잎 접시 명절 음식', { transp: true });

  /* ── 10. 감 가지 ── */
  const calyx = (cx, cy) => [0, 90, 180, 270].map(a => lens(cx, cy, a + 20, 6.4, 2.2, '#3F5B3E')).join('');
  const PERS = taper([[4, 20], [40, 10], [104, 22]], 3, 1, INK) + taper([[50, 13], [56, 20], [58, 28]], 1.4, 0.8, INK) + taper([[82, 17], [84, 26], [80, 36]], 1.2, 0.7, INK) +
    `<circle cx="58" cy="41" r="11.5" fill="${PERSI}"/><circle cx="80" cy="49" r="10.5" fill="${PERSI}"/><path d="M52 36a8 8 0 0 1 6-3" fill="none" stroke="#fff" stroke-width="0.9" opacity="0.35" stroke-linecap="round"/>` +
    calyx(58, 30.5) + calyx(80, 39.5) + lens(26, 15, 160, 18, 5.4, LEAF, '#3B5340') + lens(96, 20, -30, 15, 4.6, LEAF, '#3B5340') + lens(40, 12, -60, 12, 3.8, '#6B7F55', '#4E6141');
  pic('illust', 'mj', 'mj-persimmon', '감 가지', 55, 35, 110, 70, PERS, '감 감나무 가을 추석 한가위 주홍 열매', { transp: true });

  /* ── 11. 일월오봉 (해·달과 다섯 봉우리) ── */
  const peak = (x, w, h, base, fill, gold) => `<path d="M${x - w / 2} ${base}Q${x - w * 0.2} ${base - h * 0.9} ${x} ${base - h}Q${x + w * 0.2} ${base - h * 0.9} ${x + w / 2} ${base}Z" fill="${fill}"/><path d="M${x - w * 0.14} ${base - h * 0.55}Q${x} ${base - h * 0.85} ${x + w * 0.14} ${base - h * 0.55}" fill="none" stroke="${gold}" stroke-width="0.6"/>`;
  const ILWOL = `<circle cx="22" cy="20" r="8" fill="${JU}"/><circle cx="138" cy="20" r="8" fill="${MOON}" stroke="#D8CDB2" stroke-width="0.4"/>` +
    peak(34, 44, 30, 66, '#5C8577', GOLD) + peak(126, 44, 30, 66, '#5C8577', GOLD) + peak(56, 46, 40, 66, GREEN, GOLD) + peak(104, 46, 40, 66, GREEN, GOLD) + peak(80, 52, 54, 66, '#2F574B', GOLD) +
    `<path d="M4 66H156" stroke="${GOLD}" stroke-width="0.7"/>`;
  pic('illust', 'ny', 'ny-ilwol', '해와 달, 다섯 봉우리 (일월오봉)', 80, 35, 160, 70, ILWOL, '일월오봉 해 달 산 다섯 봉우리 궁궐 전통 새해 해돋이', { transp: true });

  /* ── 12. 합죽선과 창포 (단오) ── */
  const FAN = (() => { const cx = 50, cy = 62, R = 46, r0 = 12, a0 = -150, a1 = -30; let b = `<path d="M${r2(cx + Math.cos(a0 * Math.PI / 180) * R)} ${r2(cy + Math.sin(a0 * Math.PI / 180) * R)}A${R} ${R} 0 0 1 ${r2(cx + Math.cos(a1 * Math.PI / 180) * R)} ${r2(cy + Math.sin(a1 * Math.PI / 180) * R)}L${r2(cx + Math.cos(a1 * Math.PI / 180) * r0)} ${r2(cy + Math.sin(a1 * Math.PI / 180) * r0)}A${r0} ${r0} 0 0 0 ${r2(cx + Math.cos(a0 * Math.PI / 180) * r0)} ${r2(cy + Math.sin(a0 * Math.PI / 180) * r0)}Z" fill="${HANJI}" stroke="${INK}" stroke-width="0.6"/>`;
    for (let i = 0; i <= 15; i++) { const a = (a0 + (a1 - a0) * i / 15) * Math.PI / 180; b += `<path d="M${r2(cx + Math.cos(a) * 3)} ${r2(cy + Math.sin(a) * 3)}L${r2(cx + Math.cos(a) * (i % 15 ? R - 1 : R))} ${r2(cy + Math.sin(a) * (i % 15 ? R - 1 : R))}" stroke="${i % 15 ? '#A99C86' : INK}" stroke-width="${i % 15 ? 0.35 : 0.7}"/>`; }
    return b + `<circle cx="${cx}" cy="${cy}" r="1.6" fill="${INK}"/>` + lens(96, 66, -78, 50, 2.6, LEAF) + lens(102, 66, -96, 44, 2.3, '#6B8A62') + lens(90, 66, -62, 38, 2.2, LEAF) + `<path d="M84 66H112" stroke="${LEAF}" stroke-width="0.6"/>`; })();
  pic('illust', 'mj', 'mj-fan', '합죽선과 창포 (단오)', 60, 35, 120, 70, FAN, '부채 합죽선 창포 단오 수릿날 여름 전통', { transp: true });

  /* ── 13. 구구소한도 매화 (동지) — 꽃 9송이 · 꽃잎 81장, 그중 9장만 색 ── */
  const SOHAN = (() => { let b = taper([[30, 118], [24, 80], [44, 52]], 4, 1.8, INK) + taper([[44, 52], [58, 34], [56, 6]], 1.8, 0.5, INK) + taper([[40, 60], [62, 64], [84, 50]], 1.6, 0.4, INK) + taper([[30, 92], [12, 82], [8, 66]], 1.4, 0.4, INK);
    const F = [[56, 10], [50, 26], [62, 36], [42, 46], [70, 58], [82, 50], [22, 76], [10, 68], [32, 64]];
    F.forEach(([x, y], i) => { for (let k = 0; k < 9; k++) { const a = (k * 40 + i * 13) * Math.PI / 180; b += `<circle cx="${r2(x + Math.cos(a) * 3.7)}" cy="${r2(y + Math.sin(a) * 3.7)}" r="2.1" fill="${i < 1 ? PLUM : 'none'}" stroke="${PLUM_D}" stroke-width="0.4"/>`; } b += `<circle cx="${x}" cy="${y}" r="0.9" fill="${INK}"/>`; });
    return b; })();
  pic('illust', 'mj', 'mj-sohan', '구구소한도 매화 (동지)', 45, 60, 90, 120, SOHAN, '동지 구구소한도 매화 81 꽃잎 겨울 봄 기다림 하루 한 잎', { transp: true });

  /* ── 14. 보자기 매듭 ── */
  const BOJA = (c, lt, line) => `<path d="M30 8L56 30L30 48L4 30Z" fill="${c}"/><path d="M4 30L30 48L56 30" fill="none" stroke="${lt}" stroke-width="0.5" opacity="0.6"/><path d="M14 22L30 33L46 22" fill="none" stroke="${lt}" stroke-width="0.5" opacity="0.5"/>` +
    `<path d="M30 14C22 4 14 8 18 14C21 18 27 16 30 14ZM30 14C38 4 46 8 42 14C39 18 33 16 30 14Z" fill="${c}" stroke="${line}" stroke-width="0.8" stroke-linejoin="round"/><rect x="27.4" y="11.6" width="5.2" height="5" rx="1.2" fill="${line}"/>` +
    `<path d="M28 16.4Q25 21 22 23M32 16.4Q35 21 38 23" fill="none" stroke="${line}" stroke-width="0.7" stroke-linecap="round"/>`;
  pic('illust', 'mj', 'mj-bojagi', '보자기 매듭 · 쪽빛', 30, 25, 60, 50, BOJA(SSOK, '#8FA8C0', GOLD), '보자기 선물 매듭 명절 선물 설날 추석 쪽빛', { transp: true });
  pic('illust', 'mj', 'mj-bojagi-red', '보자기 매듭 · 홍색', 30, 25, 60, 50, BOJA('#A8343A', '#E0A6A0', GOLD), '보자기 선물 매듭 명절 선물 설날 추석 홍색 빨강', { transp: true });

  /* ── 장식: 운문 모서리 · 문살 액자 · 단청 띠 · 오방 띠 ── */
  const CLOUD_CORNER = c => yun(15, 11, 5.4, c, 0.9, 38);
  pic('deco', 'nyframe', 'ny-cloud-corner', '운문 모서리 · 금선', 30, 20, 60, 40, CLOUD_CORNER(GOLD), '구름 운문 모서리 장식 전통 금색 연하장', { transp: true });
  pic('deco', 'nyframe', 'ny-cloud-corner-dark', '운문 모서리 · 금선 (어두운 바탕용)', 30, 20, 60, 40, CLOUD_CORNER(GOLD_D), '구름 운문 모서리 장식 전통 금색 어두운 바탕', { dark: true });
  const MUNSAL = c => { const st = `fill="none" stroke="${c}"`;
    return `<rect x="3" y="3" width="134" height="86" ${st} stroke-width="0.7"/><path d="M9 21V15H12V12H15V9H21M119 9H125V12H128V15H131V21M131 71V77H128V80H125V83H119M21 83H15V80H12V77H9V71Z" ${st} stroke-width="0.35"/><path d="M21 9H119M131 21V71M119 83H21M9 71V21" ${st} stroke-width="0.35"/>` };
  pic('deco', 'nyframe', 'ny-frame-munsal', '문살 액자 · 금선', 140, 92, 140, 92, MUNSAL(GOLD), '문살 창살 액자 테두리 전통 亞자 금색 엽서', { transp: true });
  pic('deco', 'nyframe', 'ny-frame-munsal-ink', '문살 액자 · 먹선', 140, 92, 140, 92, MUNSAL(INK2), '문살 창살 액자 테두리 전통 먹 회색 엽서', { transp: true });
  const DANCH = (() => { let b = `<rect width="144" height="5" fill="${GREEN}"/>`; for (let x = 3; x < 144; x += 6) b += `<path d="M${x - 2.5} 5A2.5 2.5 0 0 1 ${x + 2.5} 5Z" fill="#B85A3E"/><path d="M${x - 1.7} 5A1.7 1.7 0 0 1 ${x + 1.7} 5Z" fill="#D9B25E"/><path d="M${x - 0.9} 5A0.9 0.9 0 0 1 ${x + 0.9} 5Z" fill="#F3EEE2"/>`; return b + `<path d="M0 0.35H144" stroke="${GOLD}" stroke-width="0.7"/>`; })();
  pic('deco', 'nyframe', 'mj-dancheong', '단청 띠', 144, 5, 144, 5, DANCH, '단청 띠 전통 문양 녹청 주홍 궁궐 테두리 설날', {});
  const OBANG = ['#2F5D7C', '#A8343A', '#C9A24A', '#F3EEE4', '#2A2A2A'].map((c, i) => `<rect x="${i * 20}" y="0" width="20" height="4" fill="${c}"${c === '#F3EEE4' ? ' stroke="#D9D2C3" stroke-width="0.3"' : ''}/>`).join('');
  pic('deco', 'nyframe', 'mj-obang', '오방색 띠 (절제)', 100, 4, 100, 4, OBANG, '오방색 색동 띠 청 적 황 백 흑 전통 설날', {});
  /* 동심결 노리개 (단색 선) */
  const KNOT = c => { const st = `fill="none" stroke="${c}" stroke-width="1.1"`; return `<path d="M20 2V14" ${st}/><circle cx="20" cy="20" r="6" ${st}/><circle cx="20" cy="36" r="6" ${st}/><circle cx="12" cy="28" r="6" ${st}/><circle cx="28" cy="28" r="6" ${st}/><path d="M20 22L26 28L20 34L14 28Z" fill="${c}"/>` +
    `<rect x="15" y="44" width="10" height="5" rx="1" fill="${c}"/>` + Array.from({ length: 11 }, (_, i) => `<path d="M${16 + i * 0.8} 49V${82 + (i % 3)}" stroke="${c}" stroke-width="0.45"/>`).join(''); };
  pic('illust', 'mj', 'mj-knot', '동심결 노리개', 20, 45, 40, 90, KNOT(SSOK), '노리개 매듭 동심결 술 전통 장신구 쪽빛', { transp: true });

  /* ── 문구·낙관 (글 요소 — 글자를 바로 고칠 수 있음) ── */
  const seal = (id, name, w, h, text, size, lh, kw) => add('deco', 'nytype', id, name, w, h, uid => [SH(uid, 'rect', 0, 0, w, h, { fill: JU, radius: 0.6, name: '낙관 바탕' }), SH(uid, 'rect', 0.6, 0.6, w - 1.2, h - 1.2, { fill: '', stroke: '#F6E9E2', strokeW: 0.25, radius: 0.4, name: '낙관 안쪽 선' }), TX(uid, text, 0, (h - size * 0.3528 * lh * text.split('\n').length) / 2, w, h, { font: 'Song Myung', size, color: '#ffffff', lh, name: '낙관 글자' })], '낙관 도장 붉은 인장 한자 ' + kw);
  seal('ny-seal-bok', '낙관 · 福 (복)', 10, 10, '福', 21, 1, '복 福 설날 새해');
  seal('ny-seal-su', '낙관 · 壽 (수)', 10, 10, '壽', 21, 1, '수 壽 장수 은사 어른');
  seal('ny-seal-jeongmi', '낙관 · 丁未 (정미년)', 8, 14, '丁\n未', 16, 1.05, '정미 丁未 정미년 2027 양띠');
  seal('ny-seal-gunha', '낙관 · 謹賀新年 (근하신년)', 13, 13, '謹賀\n新年', 13.5, 1.05, '근하신년 謹賀新年 연하장 새해');
  const T = (id, name, w, h, make, kw) => add('deco', 'nytype', id, name, w, h, make, kw);
  T('ny-t-gunha', '근하신년 · 謹賀新年', 70, 18, uid => [TX(uid, '謹賀新年', 0, 0, 70, 11, { font: 'Song Myung', size: 26, color: INK, ls: 0.12, lh: 1, name: '문구' }), TX(uid, '근 하 신 년  ·  2 0 2 7', 0, 13.4, 70, 4.5, { font: 'Noto Serif KR', size: 7, color: INK2, ls: 0.1, lh: 1, name: '작은 글' })], '근하신년 謹賀新年 한자 연하장 새해 문구');
  T('ny-t-bok', '새해 복 많이 받으세요 · 명조', 76, 17, uid => [TX(uid, '새해 복 많이 받으세요', 0, 0, 76, 9, { font: 'Nanum Myeongjo', size: 17, weight: 800, color: INK, lh: 1, name: '문구' }), TX(uid, 'HAPPY NEW YEAR 2027', 0, 12, 76, 4, { font: 'Cinzel', size: 6.5, weight: 700, color: GOLD, ls: 0.35, lh: 1, name: '작은 글' })], '새해 복 많이 받으세요 한글 명조 문구 해피 뉴 이어');
  T('ny-t-bok-v', '새해 복 많이 받으세요 · 세로 붓글씨', 14, 70, uid => [TX(uid, '새\n해\n복\n\n많\n이\n\n받\n으\n세\n요', 0, 0, 14, 70, { font: 'Nanum Brush Script', size: 22, color: INK, lh: 0.78, name: '문구' })], '새해 복 많이 받으세요 세로 붓글씨 붓 손글씨 문구');
  T('ny-t-2027', '2027 · 정미년 붉은 양의 해', 60, 20, uid => [TX(uid, '2027', 0, 0, 60, 12, { font: 'Cinzel', size: 30, weight: 700, color: GOLD, ls: 0.1, lh: 1, name: '연도' }), TX(uid, '丁未年 · 붉은 양의 해', 0, 14.6, 60, 4.6, { font: 'Gowun Batang', size: 8, weight: 700, color: SHEEP, ls: 0.12, lh: 1, name: '작은 글' })], '2027 정미년 丁未年 붉은 양 양띠 연도 숫자');
  T('ny-t-songgu', '송구영신 · 送舊迎新', 70, 16, uid => [TX(uid, '송구영신', 0, 0, 70, 9, { font: 'Nanum Myeongjo', size: 18, weight: 800, color: NAVY, ls: 0.3, lh: 1, name: '문구' }), TX(uid, '送舊迎新 · 묵은해를 보내고 새해를 맞습니다', 0, 11.4, 70, 4, { font: 'Gowun Batang', size: 6.5, color: INK2, lh: 1, name: '작은 글' })], '송구영신 送舊迎新 연말 새해 사자성어 문구');
  T('mj-t-hangawi', '한가위 · 세로 붓글씨', 16, 44, uid => [TX(uid, '한\n가\n위', 0, 0, 16, 44, { font: 'Nanum Brush Script', size: 34, color: INK, lh: 0.86, name: '문구' })], '한가위 추석 세로 붓글씨 붓 문구');
  T('mj-t-chuseok', '풍성한 한가위 되세요 · 바탕', 76, 16, uid => [TX(uid, '풍성한 한가위 되세요', 0, 0, 76, 8.5, { font: 'Gowun Batang', size: 15, weight: 700, color: INK, lh: 1, name: '문구' }), TX(uid, 'CHUSEOK 2027 · 秋夕', 0, 11.2, 76, 4, { font: 'Cinzel', size: 6.5, weight: 700, color: GOLD, ls: 0.35, lh: 1, name: '작은 글' })], '풍성한 한가위 추석 인사 문구');
  T('mj-t-seol', '복된 설 맞으십시오 · 명조', 72, 16, uid => [TX(uid, '복된 설 맞으십시오', 0, 0, 72, 8.5, { font: 'Nanum Myeongjo', size: 16, weight: 800, color: INK, lh: 1, name: '문구' }), TX(uid, '丁未年 설 · 2027. 2. 7', 0, 11.2, 72, 4, { font: 'Noto Serif KR', size: 6.5, color: INK2, ls: 0.15, lh: 1, name: '작은 글' })], '설날 설 인사 복된 설 문구 2027');

  /* 2단 메뉴: 각 칸 맨 앞에 「새해·명절」 */
  const S = E.subs || (E.subs = {}); const put = (cat, k, t) => { S[cat] = S[cat] || []; if (!S[cat].some(x => x[0] === k)) S[cat].unshift([k, t]); };
  /* ── 카네이션 한 송이 (어버이날·스승의 날) ── 먹선, 꽃잎 면만 홍색 — 12/04 전문가 안 */
  const frill = (cx, cy, rx, ry, a0, a1, n) => { const pts = []; for (let i = 0; i <= n; i++) { const t = (a0 + (a1 - a0) * i / n) * Math.PI / 180; pts.push([cx + Math.cos(t) * rx, cy - Math.sin(t) * ry]); }
    let d = `M${r2(pts[0][0])} ${r2(pts[0][1])}`; for (let i = 1; i <= n; i++) { const a = pts[i - 1], b = pts[i], ch = Math.hypot(b[0] - a[0], b[1] - a[1]); d += `A${r2(ch * 0.58)} ${r2(ch * 0.58)} 0 0 0 ${r2(b[0])} ${r2(b[1])}`; } return { d, s: pts[0], e: pts[n] }; };
  const CARN = (() => { const RED = '#A8343A', RED_D = '#7E2228', SAGE = '#5E7A5A', o = frill(30, 25, 17, 15, -8, 188, 11), m = frill(30, 26, 12, 9.5, 4, 176, 8), i = frill(30, 26.5, 6.5, 5, 12, 168, 5);
    return `<path d="${o.d}L23.5 37.5L36.5 37.5Z" fill="${RED}" stroke="${INK}" stroke-width="0.75" stroke-linejoin="round"/>` +
      `<path d="${m.d}" fill="none" stroke="${RED_D}" stroke-width="0.7" stroke-linecap="round"/><path d="${i.d}" fill="none" stroke="${RED_D}" stroke-width="0.6" stroke-linecap="round"/>` +
      `<path d="M23.5 37.5L26 47.5Q30 49 34 47.5L36.5 37.5Z" fill="${SAGE}" stroke="${INK}" stroke-width="0.7" stroke-linejoin="round"/><path d="M27.5 38.5L28.6 46M32.5 38.5L31.4 46" stroke="${INK}" stroke-width="0.45" opacity="0.6"/>` +
      `<path d="M30 48Q31.4 66 30 88" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>` +
      lens(30.4, 63, -146, 17, 2.1, SAGE) + lens(30.6, 71, -34, 15, 1.9, SAGE); })();
  pic('illust', 'mj', 'mj-carnation', '카네이션 한 송이 (어버이날·스승의 날)', 30, 45, 60, 90, CARN, '카네이션 어버이날 스승의날 스승의 날 감사 꽃 5월 부모님 은사', { transp: true });
  put('illust', 'mj', '명절 · 전통 선화 (설·추석·단오·동지)'); put('illust', 'ny', '새해 연하장 · 양·매화·소나무·학');
  put('deco', 'nyframe', '새해·명절 · 테두리·띠'); put('deco', 'nytype', '새해·명절 · 문구·낙관');
})();
