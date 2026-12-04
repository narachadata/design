/* 어른(성인) 카드 요소 — 2026-12-04 팀장님 「성인용 카드(엽서)에 쓸 디자인 요소」
   조사·전문가 검토 반영: 선 굵기는 인쇄 크기에서 약 0.3mm(가는 선 0.2mm 이상), 금색은 단색 오커 #B08D57(그라데이션·반짝이 없음),
   넓은 남색 면은 #2A3A6E, 빨강은 카드 한 장에 한 곳만. 그림 속 펭귄은 태권도복(유단자 검정 깃·검은 띠).
   elements.js 다음에 읽혀 NC.elems.items에 더함. 칸: 일러스트·태권도·장식의 2단 메뉴 「어른 카드」. 검색: 성인·어른·어른 카드 */
window.NC = window.NC || {};
(function () {
  const E = NC.elems; if (!E) return;
  const NAVY = '#1E2B5A', NAVY2 = '#2A3A6E', GOLD = '#B08D57', PINE = '#1F3B33', SAGE = '#5F7F6C', BURG = '#6E1F2B', RED = '#C8283C', INK = '#2A2D33', MIST = '#7A8BA8', GREY = '#8A8F99';
  const svg = (w, h, body) => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`);
  const r2 = n => Math.round(n * 100) / 100;
  /* 늘 같은 모양이 나오게 고정된 난수 */
  const rnd = seed => () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const IMG = (uid, src, x, y, w, h, name, st) => Object.assign({ id: uid(), type: 'image', src, x, y, w, h, rot: 0, fit: 'contain', pos: '50% 50%', flip: false, radius: 0, opacity: 1, name }, st);
  const TX = (uid, text, x, y, w, h, st) => Object.assign({ id: uid(), type: 'text', text, x, y, w, h, rot: 0, font: 'Nanum Myeongjo', size: 10, weight: 400, italic: false, color: NAVY, align: 'center', lh: 1.3, ls: 0, strokeW: 0, strokeC: '#ffffff', shadow: false, shC: '#000000', shA: 0.25, shX: 0.6, shY: 0.7, shB: 0.4, bg: '', pad: 0, opacity: 1, valign: 'top', name: '' }, st);
  const SH = (uid, kind, x, y, w, h, st) => Object.assign({ id: uid(), type: 'shape', kind, x, y, w, h, rot: 0, fill: '', stroke: '', strokeW: 0, radius: 0, opacity: 1, name: '' }, st);
  const KW = '성인 어른 어른카드 성인카드 어른 카드 엽서 카드 연말 감사 겨울 선물 고급 세련 미니멀 라인';
  const add = (cat, id, name, w, h, make, kw, extra) => E.items.push(Object.assign({ cat, g: 'adult', id, name, w, h, make, kw: KW + ' ' + (kw || '') }, extra || {}));
  /* 그림 한 장짜리 요소 */
  const pic = (cat, id, name, w, h, vw, vh, body, kw, extra) => add(cat, id, name, w, h, uid => [IMG(uid, svg(vw, vh, body), 0, 0, w, h, name)], kw, extra);

  /* ── 그리는 도구 ── */
  /* 2차 곡선 위의 점·방향 */
  const qpt = (P, t) => [0, 1].map(i => (1 - t) * (1 - t) * P[0][i] + 2 * (1 - t) * t * P[1][i] + t * t * P[2][i]);
  const qang = (P, t) => { const d = [0, 1].map(i => 2 * (1 - t) * (P[1][i] - P[0][i]) + 2 * t * (P[2][i] - P[1][i])); return Math.atan2(d[1], d[0]); };
  /* 솔잎 가지: 줄기 곡선 P를 따라 앞으로 비스듬히 뻗은 잎선 */
  const needles = (P, o) => { const R = rnd(o.seed || 7); let d = `M${P[0]}Q${P[1]} ${P[2]}`; const n = o.n || 26;
    for (let i = 0; i <= n; i++) { const t = 0.05 + 0.95 * i / n, p = qpt(P, t), a = qang(P, t), L = (o.len || 9) * (1 - 0.42 * t) * (0.85 + 0.3 * R());
      [-1, 1].forEach(s => [0.5, 0.82].forEach((k, j) => { const aa = a + s * (k + 0.12 * R()), l = L * (j ? 0.86 : 1); d += `M${r2(p[0])} ${r2(p[1])}l${r2(Math.cos(aa) * l)} ${r2(Math.sin(aa) * l)}`; })); }
    const e = P[2], a = qang(P, 1); [-0.35, 0, 0.35].forEach(k => { const l = (o.len || 9) * 0.55; d += `M${r2(e[0])} ${r2(e[1])}l${r2(Math.cos(a + k) * l)} ${r2(Math.sin(a + k) * l)}`; });
    return `<path d="${d}" fill="none" stroke="${o.c}" stroke-width="${o.sw || 0.42}" stroke-linecap="round"/>`; };
  /* 유칼립투스: 줄기를 따라 번갈아 달린 둥근 잎 */
  const euca = (P, o) => { let b = `<path d="M${P[0]}Q${P[1]} ${P[2]}" fill="none" stroke="${o.c}" stroke-width="${o.sw}" stroke-linecap="round"/>`; const n = o.n || 9;
    for (let i = 0; i < n; i++) { const t = 0.12 + 0.86 * i / (n - 1), p = qpt(P, t), a = qang(P, t), s = i % 2 ? 1 : -1, rr = (o.r || 5.2) * (1 - 0.45 * t), aa = a + s * 1.05, cx = p[0] + Math.cos(aa) * rr * 1.05, cy = p[1] + Math.sin(aa) * rr * 1.05;
      b += `<ellipse cx="${r2(cx)}" cy="${r2(cy)}" rx="${r2(rr)}" ry="${r2(rr * 0.82)}" transform="rotate(${r2(aa * 180 / Math.PI)} ${r2(cx)} ${r2(cy)})" fill="${o.fill}" stroke="${o.c}" stroke-width="${o.sw}"/><path d="M${r2(p[0])} ${r2(p[1])}L${r2(cx + Math.cos(aa) * rr * 0.55)} ${r2(cy + Math.sin(aa) * rr * 0.55)}" stroke="${o.c}" stroke-width="${r2(o.sw * 0.7)}" stroke-linecap="round"/>`; }
    return b; };
  /* 눈꽃 결정 (가지 6개) */
  const flake = (cx, cy, R, c, sw) => { let d = ''; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 - Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a), P = r => [cx + ca * r, cy + sa * r];
      const [x0, y0] = P(R * 0.16), [x1, y1] = P(R); d += `M${r2(x0)} ${r2(y0)}L${r2(x1)} ${r2(y1)}`;
      [[0.42, 0.3], [0.68, 0.22]].forEach(([f, l]) => { const [bx, by] = P(R * f); [-1, 1].forEach(s => { const aa = a + s * 0.85; d += `M${r2(bx)} ${r2(by)}l${r2(Math.cos(aa) * R * l)} ${r2(Math.sin(aa) * R * l)}`; }); });
      const [tx, ty] = P(R * 0.9); d += `M${r2(tx)} ${r2(ty)}m${r2(-sa * R * 0.06)} ${r2(ca * R * 0.06)}l${r2(sa * R * 0.12)} ${r2(-ca * R * 0.12)}`; }
    let hx = ''; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, x = cx + Math.cos(a) * R * 0.16, y = cy + Math.sin(a) * R * 0.16; hx += (k ? 'L' : 'M') + r2(x) + ' ' + r2(y); }
    return `<path d="${d}${hx}Z" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`; };
  /* 네 갈래 반짝 별 */
  const spark = (x, y, r, c) => `<path d="M${r2(x)} ${r2(y - r)}Q${r2(x + r * 0.14)} ${r2(y - r * 0.14)} ${r2(x + r)} ${r2(y)}Q${r2(x + r * 0.14)} ${r2(y + r * 0.14)} ${r2(x)} ${r2(y + r)}Q${r2(x - r * 0.14)} ${r2(y + r * 0.14)} ${r2(x - r)} ${r2(y)}Q${r2(x - r * 0.14)} ${r2(y - r * 0.14)} ${r2(x)} ${r2(y - r)}Z" fill="${c}"/>`;
  /* 검은 띠 한 가닥(굵은 선) + 바느질 줄 */
  const beltPath = (d, w, c, st) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="butt" stroke-linejoin="round"/>` + [-0.28, 0, 0.28].map(k => `<path d="${d}" fill="none" stroke="${st}" stroke-width="${r2(w * 0.05)}" stroke-dasharray="${r2(w * 0.16)} ${r2(w * 0.12)}" transform="translate(0 ${r2(k * w)})"/>`).join('');

  /* ===================== 일러스트 · 어른 카드 (겨울 라인 그림) ===================== */
  const PINE_P = [[4, 34], [46, 36], [96, 10]];
  pic('illust', 'ad-pine', '소나무 가지 · 선', 80, 32, 100, 40, needles(PINE_P, { c: PINE, seed: 11 }) + needles([[42, 33], [52, 24], [56, 13]], { c: PINE, len: 6.5, n: 9, seed: 5 }), '소나무 전나무 상록수 가지 솔잎 선화 초록');
  pic('illust', 'ad-pine-gold', '소나무 가지 · 금색 선', 80, 32, 100, 40, needles(PINE_P, { c: GOLD, sw: 0.46, seed: 11 }) + needles([[42, 33], [52, 24], [56, 13]], { c: GOLD, sw: 0.46, len: 6.5, n: 9, seed: 5 }), '소나무 전나무 가지 솔잎 선화 금색 금박');
  pic('illust', 'ad-euca', '유칼립투스 가지', 70, 40, 100, 58, euca([[6, 52], [40, 44], [92, 8]], { c: SAGE, fill: '#E3ECE5', sw: 0.5, r: 7, n: 11 }), '유칼립투스 잎 가지 식물 보태니컬 선화 세이지');
  pic('illust', 'ad-sprig-pair', '솔가지 한 쌍 (모서리)', 60, 44, 100, 74, needles([[8, 70], [30, 50], [44, 10]], { c: PINE, len: 7.5, n: 20, seed: 3 }) + euca([[14, 64], [46, 57], [94, 38]], { c: SAGE, fill: '#E3ECE5', sw: 0.5, r: 5.6, n: 8 }) + [[34, 50], [39, 53.5], [36, 57]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.1" fill="${BURG}"/>`).join(''), '솔가지 유칼립투스 열매 모서리 장식 식물');
  /* 겨울 리스: 원을 따라 솔잎 + 열매 셋씩 + 아래 리본 */
  pic('illust', 'ad-wreath', '겨울 리스', 50, 50, 100, 100, (() => { let b = ''; const N = 30; for (let i = 0; i < N; i++) { const a0 = i / N * Math.PI * 2, a1 = a0 + 0.26, R = i % 2 ? 36 : 39.5, mid = (a0 + a1) / 2, P = [[50 + Math.cos(a0) * R, 50 + Math.sin(a0) * R], [50 + Math.cos(mid) * (R + 1.5), 50 + Math.sin(mid) * (R + 1.5)], [50 + Math.cos(a1) * R, 50 + Math.sin(a1) * R]]; if (a0 > 1.25 && a0 < 1.9) continue; b += needles(P, { c: PINE, len: 6, n: 4, sw: 0.45, seed: i + 2 }); }
      [0.2, 2.6, 4.1].forEach(a => { const x = 50 + Math.cos(a) * 38, y = 50 + Math.sin(a) * 38; [[0, 0], [3.4, 1.6], [0.8, 3.6]].forEach(([dx, dy]) => b += `<circle cx="${r2(x + dx)}" cy="${r2(y + dy)}" r="1.9" fill="${BURG}"/>`); });
      b += `<g fill="none" stroke="${BURG}" stroke-width="0.9" stroke-linejoin="round" stroke-linecap="round"><path d="M50 88c-6-7-15-8-15-3s9 5 15 3zM50 88c6-7 15-8 15-3s-9 5-15 3zM48.5 89l-6 9M51.5 89l6 9"/></g><circle cx="50" cy="88" r="1.8" fill="${BURG}"/>`; return b; })(), '리스 화환 크리스마스 솔잎 열매 리본 원형');
  /* 겨울 숲 줄: 선으로 그린 상록수 + 눈 */
  pic('illust', 'ad-forest', '겨울 숲 · 선', 140, 36, 210, 54, (() => { let d = ''; const T = [[14, 30], [30, 42], [47, 26], [70, 38], [94, 46], [118, 32], [140, 40], [163, 28], [186, 38], [202, 24]]; T.forEach(([x, h]) => { const b = 48, base = b - 4, t = b - h, w = h * 0.46;
      d += `M${x} ${t}L${r2(x + w / 2)} ${base}L${r2(x - w / 2)} ${base}ZM${x} ${base}V${b}`; [0.42, 0.72].forEach(f => { const y = t + (base - t) * f, hw = w / 2 * f * 0.62; d += `M${r2(x - hw)} ${r2(y + hw * 0.7)}L${x} ${r2(y)}L${r2(x + hw)} ${r2(y + hw * 0.7)}`; }); });
      const R = rnd(4); let dots = ''; for (let i = 0; i < 14; i++) dots += `<circle cx="${r2(4 + R() * 202)}" cy="${r2(2 + R() * 16)}" r="${r2(0.6 + R() * 0.6)}" fill="${MIST}"/>`;
      return `<path d="${d}" fill="none" stroke="${PINE}" stroke-width="0.75" stroke-linejoin="round" stroke-linecap="round"/><path d="M2 48.5Q60 46.5 105 48.5T208 48.5" fill="none" stroke="${PINE}" stroke-width="0.7" stroke-linecap="round"/>` + dots; })(), '겨울 숲 나무 상록수 눈 풍경 선화 띠 아래 장식');
  /* 눈 덮인 산과 초승달 */
  pic('illust', 'ad-mountain', '겨울 산과 초승달 · 선', 120, 40, 180, 60, `<path d="M4 54L38 22L52 34L78 10L104 38L118 28L150 52L176 54" fill="none" stroke="${NAVY}" stroke-width="0.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M30 29.5l5 2.5 4-3 4 4.5M70.5 17l4 3.5 4-3 4.5 4M112 33l3 2 3-1.5" fill="none" stroke="${NAVY}" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M142 8a9 9 0 1 0 8 13a7.2 7.2 0 1 1-8-13z" fill="none" stroke="${GOLD}" stroke-width="0.8" stroke-linejoin="round"/>${spark(120, 12, 2.6, GOLD)}${spark(160, 30, 1.8, GOLD)}${spark(96, 6, 1.6, GOLD)}<path d="M4 57.5H176" stroke="${NAVY}" stroke-width="0.5" stroke-linecap="round"/>`, '산 겨울 초승달 달 별 밤 선화 풍경');
  /* 선물 상자 · 선 */
  pic('illust', 'ad-gift', '선물 상자 · 선', 34, 36, 60, 64, `<g fill="none" stroke="${NAVY}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"><rect x="9" y="28" width="42" height="32" rx="1"/><rect x="6" y="20" width="48" height="9" rx="1"/></g><g fill="none" stroke="${GOLD}" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"><path d="M27 20V60M33 20V60"/><path d="M30 20c-5-9-15-12-15-6s9 6 15 6zM30 20c5-9 15-12 15-6s-9 6-15 6z"/></g>`, '선물 상자 리본 선화 감사 선물');
  /* 수건 두 장 (흰색 = 도복의 색, 남색 = 나라차의 색) */
  pic('illust', 'ad-towels', '수건 두 장 · 흰색과 남색', 56, 38, 100, 68, `<rect x="8" y="38" width="84" height="24" rx="6" fill="${NAVY2}"/><path d="M76 38v24M80 38v24" stroke="#4A5A8E" stroke-width="1"/><path d="M14 44h56" stroke="#3B4B80" stroke-width="0.7" stroke-dasharray="1.6 1.4"/>
      <rect x="12" y="15" width="78" height="23" rx="6" fill="#FFFFFF" stroke="${GREY}" stroke-width="0.8"/><path d="M74 15v23M78 15v23" stroke="#C9CDD4" stroke-width="1"/><path d="M18 21h50" stroke="#D5D8DE" stroke-width="0.7" stroke-dasharray="1.6 1.4"/>
      <rect x="56.2" y="13" width="3.6" height="49" fill="${GOLD}"/><path d="M58 13c-4-9-13-11-13-6s8 6 13 6zM58 13c4-9 13-11 13-6s-8 6-13 6z" fill="none" stroke="${GOLD}" stroke-width="1" stroke-linejoin="round"/><circle cx="58" cy="13" r="1.6" fill="${GOLD}"/>`, '수건 타월 선물 흰색 남색 도복 나라차 감사 연말 선물', { transp: true });
  /* 따뜻한 찻잔 */
  pic('illust', 'ad-tea', '따뜻한 찻잔 · 선', 30, 30, 60, 60, `<g fill="none" stroke="${NAVY}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 30h30v6c0 9-6.5 15-15 15S12 45 12 36z"/><path d="M42 33h3.5a5 5 0 0 1 0 10H40"/><path d="M6 54h42"/></g><g fill="none" stroke="${GOLD}" stroke-width="1" stroke-linecap="round"><path d="M21 25c-3-4 3-6 0-10s3-6 0-9M28 25c-3-4 3-6 0-10s3-6 0-9M35 25c-3-4 3-6 0-10"/></g>`, '찻잔 차 커피 머그 따뜻한 겨울 휴식 선화');
  /* 오너먼트 셋 */
  pic('illust', 'ad-ornaments', '오너먼트 셋 · 금색 선', 40, 40, 80, 80, `<g fill="none" stroke="${GOLD}" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 0V34M40 0V18M62 0V42"/><rect x="15.5" y="34" width="5" height="3.5"/><circle cx="18" cy="47" r="9.5"/><path d="M8.8 45h18.4M8.8 49h18.4"/><rect x="37.5" y="18" width="5" height="3.5"/><circle cx="40" cy="34" r="12.5"/>${''}<rect x="59.5" y="42" width="5" height="3.5"/><path d="M62 45.5l8 13-8 13-8-13z"/></g>${spark(40, 34, 4.2, GOLD)}`, '오너먼트 크리스마스 장식 공 금색 선');
  /* 경례하는 펭귄 (작은 상징) — 흰 도복·검정 깃(유단자)·검은 띠, 두 손을 배꼽 앞에 */
  pic('illust', 'ad-penguin-bow', '경례하는 펭귄 · 도복', 22, 29, 60, 80, `<ellipse cx="30" cy="77.5" rx="16" ry="1.8" fill="#000" opacity=".08"/>
      <path d="M19 72.5c-4 0-6.5 2.4-6.5 4.2h12zM41 72.5c4 0 6.5 2.4 6.5 4.2H35.5z" fill="#E8913A"/>
      <path d="M30 3C44 3 50 15 50 29V64c0 8-8 11.5-20 11.5S10 72 10 64V29C10 15 16 3 30 3z" fill="${INK}"/>
      <path d="M30 13.5c2.2-4.2 11.4-5.2 12.4 4C43.2 25.8 37.4 31 30 31s-13.2-5.2-12.4-13.5c1-9.2 10.2-8.2 12.4-4z" fill="#fff"/>
      <circle cx="25" cy="19.5" r="1.7" fill="${INK}"/><circle cx="35" cy="19.5" r="1.7" fill="${INK}"/><circle cx="25.5" cy="18.9" r="0.5" fill="#fff"/><circle cx="35.5" cy="18.9" r="0.5" fill="#fff"/>
      <path d="M26.6 23.4Q30 21.6 33.4 23.4Q30 28 26.6 23.4z" fill="#E8913A"/>
      <path d="M10.5 36.5C12 32.6 20 31.4 30 31.4s18 1.2 19.5 5.1L50.5 66c0 4-5 6.4-20.5 6.4S9.5 70 9.5 66z" fill="#fff" stroke="${GREY}" stroke-width="0.6"/>
      <path d="M19.5 32.4L30 45.5L40.5 32.4" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="miter"/><rect x="28.5" y="44" width="3" height="3" fill="${INK}"/>
      <rect x="9.6" y="55.5" width="40.8" height="4.4" fill="${INK}"/><path d="M28.6 58l-2.6 8.6M31.4 58l2.6 8.6" stroke="${INK}" stroke-width="2.8"/><rect x="27.4" y="55" width="5.2" height="5.4" rx="0.8" fill="#16181C"/>
      <path d="M12.5 38c-4.5 6-4.5 12.5-1 16.5 3 1.4 9 .8 14.5 0M47.5 38c4.5 6 4.5 12.5 1 16.5-3 1.4-9 .8-14.5 0" fill="none" stroke="#fff" stroke-width="5.4" stroke-linecap="round"/>
      <path d="M12.5 38c-4.5 6-4.5 12.5-1 16.5 3 1.4 9 .8 14.5 0M47.5 38c4.5 6 4.5 12.5 1 16.5-3 1.4-9 .8-14.5 0" fill="none" stroke="${GREY}" stroke-width="0.6" stroke-linecap="round"/>
      <ellipse cx="27.6" cy="54.2" rx="3.2" ry="2.3" fill="${INK}"/><ellipse cx="32.4" cy="54.2" rx="3.2" ry="2.3" fill="${INK}"/>`, '펭귄 라차 경례 인사 도복 검은띠 유단자 작은 캐릭터', { transp: true });

  /* ===================== 태권도 · 어른 카드 (미니멀 심볼) ===================== */
  /* 검은 띠 매듭 (정면) */
  const KNOT = `${beltPath('M0 24H100', 12, INK, '#5A5F68')}${beltPath('M45 30L33 58', 11, INK, '#5A5F68')}${beltPath('M55 30L67 58', 11, INK, '#5A5F68')}<rect x="41" y="15.5" width="18" height="17.5" rx="2" fill="#1C1E22"/><path d="M43.5 19.5c4 2.5 9 2.5 13 0M43.5 28.5c4-2.5 9-2.5 13 0" fill="none" stroke="#4A4F58" stroke-width="0.8" stroke-linecap="round"/>`;
  pic('tkd', 'ad-beltknot', '검은 띠 매듭', 56, 34, 100, 60, KNOT, '검은띠 띠 매듭 유단자 벨트 블랙벨트 미니멀');
  pic('tkd', 'ad-beltknot-line', '검은 띠 매듭 · 선', 56, 34, 100, 60, `<g fill="none" stroke="${NAVY}" stroke-width="0.9" stroke-linejoin="round"><path d="M0 18H41M59 18H100M0 30H41M59 30H100"/><rect x="41" y="15" width="18" height="18" rx="2"/><path d="M43 33L32 57.5l10 3.5L50 36M57 33l11 24.5-10 3.5L50 36"/></g><path d="M0 24H38M62 24H100" stroke="${NAVY}" stroke-width="0.5" stroke-dasharray="1.6 1.4"/>`, '검은띠 띠 매듭 선화 벨트 남색 선');
  /* 가로로 지나가는 검은 띠 (매듭이 왼쪽 1/3) */
  add('tkd', 'ad-beltband', '검은 띠 가로 한 줄 · 매듭', 148, 30, uid => [IMG(uid, svg(296, 60, `${beltPath('M0 24H296', 12, INK, '#5A5F68')}${beltPath('M93 30L81 58', 11, INK, '#5A5F68')}${beltPath('M103 30L115 58', 11, INK, '#5A5F68')}<rect x="89" y="15.5" width="18" height="17.5" rx="2" fill="#1C1E22"/><path d="M91.5 19.5c4 2.5 9 2.5 13 0M91.5 28.5c4-2.5 9-2.5 13 0" fill="none" stroke="#4A4F58" stroke-width="0.8" stroke-linecap="round"/>`), 0, 0, 148, 30, '검은 띠 가로')], '검은띠 띠 가로 장식 매듭 벨트 띠지 엽서 위쪽');
  /* 띠로 만든 원 (한 해의 순환) */
  pic('tkd', 'ad-beltring', '검은 띠 원형 · 매듭', 46, 52, 100, 112, `<circle cx="50" cy="52" r="40" fill="none" stroke="${INK}" stroke-width="9"/>${[37.5, 40, 42.5].map(r => `<circle cx="50" cy="52" r="${r}" fill="none" stroke="#5A5F68" stroke-width="0.45" stroke-dasharray="1.44 1.08"/>`).join('')}${beltPath('M46 96L36 110', 8, INK, '#5A5F68')}${beltPath('M54 96L64 110', 8, INK, '#5A5F68')}<rect x="43" y="85" width="14" height="14" rx="1.6" fill="#1C1E22"/>`, '검은띠 원형 링 띠 매듭 순환 한 해 미니멀 엠블럼');
  /* 개어 둔 도복 + 검은 띠 */
  pic('tkd', 'ad-dobok-folded', '개어 둔 도복과 검은 띠', 50, 44, 100, 88, `<rect x="8" y="8" width="84" height="62" rx="4" fill="#fff" stroke="${NAVY}" stroke-width="0.9"/><path d="M22 8.5V69.5M78 8.5V69.5" stroke="#E1E4EA" stroke-width="0.8"/>
      <path d="M37 8.6Q50 17 63 8.6" fill="none" stroke="${INK}" stroke-width="2"/><path d="M29 8.6L50 39L71 8.6" fill="none" stroke="${INK}" stroke-width="6.2" stroke-linejoin="miter"/><rect x="47.6" y="37.4" width="4.8" height="4.8" fill="${INK}"/>
      ${beltPath('M8 54H92', 8, INK, '#5A5F68')}${beltPath('M47 58L38 84', 7, INK, '#5A5F68')}${beltPath('M53 58L62 84', 7, INK, '#5A5F68')}<rect x="43.5" y="48.5" width="13" height="11.5" rx="1.6" fill="#1C1E22"/><path d="M45.5 51.5c3 1.6 6 1.6 9 0M45.5 57c3-1.6 6-1.6 9 0" fill="none" stroke="#4A4F58" stroke-width="0.7" stroke-linecap="round"/>`, '도복 개어 둔 도복 검은띠 유단자 수련 태권도복 미니멀', { transp: true });
  /* 도복 깃 V (선) */
  pic('tkd', 'ad-collar', '도복 깃 · V 선', 36, 28, 80, 62, `<path d="M6 4L40 50L74 4" fill="none" stroke="${NAVY}" stroke-width="1"/><path d="M16 4L40 37L64 4" fill="none" stroke="${NAVY}" stroke-width="1"/><path d="M36 46h8v8h-8z" fill="${NAVY}"/>`, '도복 깃 V 선화 태권도복 미니멀 남색');
  /* 땀방울 */
  pic('tkd', 'ad-drop', '땀방울 · 선', 10, 14, 30, 42, `<path d="M15 3C19 12 26 19 26 27a11 11 0 0 1-22 0c0-8 7-15 11-24z" fill="none" stroke="${MIST}" stroke-width="1.3" stroke-linejoin="round"/><path d="M10 28a5 5 0 0 0 4 5" fill="none" stroke="${MIST}" stroke-width="1" stroke-linecap="round"/>`, '땀 땀방울 물방울 노력 수련 선');
  /* 태극 품새 연무선 (王) */
  pic('tkd', 'ad-poomsae-line', '품새 연무선 · 금색 선', 40, 40, 100, 100, `<g stroke="${GOLD}" stroke-width="1.3" stroke-linecap="round"><path d="M50 12V88M18 12H82M18 50H82M18 88H82"/></g>${[[50, 12], [50, 88], [18, 12], [82, 12], [18, 50], [82, 50], [18, 88], [82, 88]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${GOLD}"/>`).join('')}<circle cx="50" cy="50" r="4" fill="none" stroke="${GOLD}" stroke-width="1.1"/>`, '품새 연무선 태극 왕 王 선 금색 수련');
  /* 발차기 궤적 (끝이 가늘어지는 원호) */
  const taper = (cx, cy, R, a0, a1, w) => { const N = 28, top = [], bot = []; for (let i = 0; i <= N; i++) { const t = i / N, a = a0 + (a1 - a0) * t, ww = w * Math.sin(Math.PI * Math.pow(t, 0.7)) ; top.push([cx + Math.cos(a) * (R + ww / 2), cy + Math.sin(a) * (R + ww / 2)]); bot.push([cx + Math.cos(a) * (R - ww / 2), cy + Math.sin(a) * (R - ww / 2)]); } return 'M' + top.concat(bot.reverse()).map(p => r2(p[0]) + ' ' + r2(p[1])).join('L') + 'Z'; };
  pic('tkd', 'ad-kick-arc', '발차기 궤적 · 원호', 60, 32, 120, 64, `<path d="${taper(80, 84, 74, Math.PI * 1.1, Math.PI * 1.62, 7)}" fill="${NAVY}"/><path d="${taper(80, 84, 63, Math.PI * 1.15, Math.PI * 1.56, 3.6)}" fill="${NAVY}" opacity=".55"/><path d="${taper(80, 84, 53, Math.PI * 1.2, Math.PI * 1.5, 2)}" fill="${NAVY}" opacity=".3"/>`, '발차기 돌려차기 궤적 원호 움직임 선 남색');
  /* 기합 붓 한 획 */
  pic('tkd', 'ad-brush', '기합 붓 한 획', 70, 18, 200, 50, (() => { const R = rnd(17); let b = `<path d="M10 27C8 19 16 13 30 13C70 12 120 15 150 19C120 22 70 30 30 37C16 39 11 34 10 27z" fill="${BURG}"/>`;
      for (let i = 0; i < 11; i++) { const y = 15.5 + i * 2.1, x0 = 24 + R() * 10, x1 = 132 + R() * 58 - Math.abs(i - 5) * 4, th = 1.5 + R() * 0.9, mid = (x0 + x1) / 2, dy = (i - 5) * 0.35;
        b += `<path d="M${r2(x0)} ${r2(y)}Q${r2(mid)} ${r2(y - 1.4 + dy)} ${r2(x1)} ${r2(y + dy * 2)}Q${r2(mid)} ${r2(y + th - 1.2 + dy)} ${r2(x0)} ${r2(y + th)}z" fill="${BURG}"/>`; }
      return b; })(), '기합 붓 붓질 한 획 먹 서예 버건디 강조');
  /* 낙관 「修鍊」 */
  add('tkd', 'ad-seal', '낙관 · 修鍊(수련)', 9, 15, uid => [SH(uid, 'rect', 0, 0, 9, 15, { fill: RED, radius: 0.6, name: '낙관 바탕' }), TX(uid, '修\n鍊', 0, 0.9, 9, 13.2, { font: 'Song Myung', size: 17, color: '#ffffff', lh: 1.02, name: '낙관 글자' })], '낙관 도장 수련 修鍊 한자 빨강 서명 옆');
  /* 연도 원형 배지 */
  add('tkd', 'ad-yearbadge', '연도 원형 배지 · 2027', 16, 16, uid => [SH(uid, 'ellipse', 0, 0, 16, 16, { stroke: NAVY, strokeW: 0.35, name: '바깥 원' }), SH(uid, 'ellipse', 1.2, 1.2, 13.6, 13.6, { stroke: NAVY, strokeW: 0.2, name: '안 원' }), TX(uid, '2027', 0, 5.3, 16, 5, { font: 'Cinzel', size: 10, weight: 700, color: NAVY, lh: 1, ls: 0.04, name: '연도' }), TX(uid, 'NARACHA', 0, 10.4, 16, 2.6, { font: 'Montserrat', size: 4.2, weight: 600, color: GOLD, lh: 1, ls: 0.25, name: '작은 글' })], '연도 2027 배지 원형 스탬프 새해');

  /* ===================== 장식 · 어른 카드 (테두리·구분선·리본) ===================== */
  /* 이중선 액자 (금색) — 도형이라 늘리고 줄여도 선 굵기 그대로 */
  add('deco', 'ad-frame-double', '이중선 액자 · 금색', 140, 92, uid => [SH(uid, 'rect', 0, 0, 140, 92, { stroke: GOLD, strokeW: 0.35, name: '바깥 선' }), SH(uid, 'rect', 1.6, 1.6, 136.8, 88.8, { stroke: GOLD, strokeW: 0.2, name: '안 선' })], '이중선 테두리 액자 금색 금박 프레임 가는 선');
  /* 모서리 꺾쇠 넷 */
  const corner = (c, sw) => svg(20, 20, `<path d="M2 18V2H18M6 18V6H18" fill="none" stroke="${c}" stroke-width="${sw}"/><rect x="0.6" y="0.6" width="2.8" height="2.8" transform="rotate(45 2 2)" fill="${c}"/>`);
  add('deco', 'ad-corners', '모서리 꺾쇠 · 금색', 140, 92, uid => [[0, 0, 0], [130, 0, 90], [130, 82, 180], [0, 82, 270]].map(([x, y, r]) => IMG(uid, corner(GOLD, 0.9), x, y, 10, 10, '모서리', { rot: r })), '모서리 꺾쇠 코너 테두리 금색 아르데코 장식');
  add('deco', 'ad-corners-navy', '모서리 꺾쇠 · 남색', 140, 92, uid => [[0, 0, 0], [130, 0, 90], [130, 82, 180], [0, 82, 270]].map(([x, y, r]) => IMG(uid, corner(NAVY, 0.9), x, y, 10, 10, '모서리', { rot: r })), '모서리 꺾쇠 코너 테두리 남색 장식');
  /* 아치 액자 (가는 두 줄) */
  add('deco', 'ad-arch', '아치 테두리 · 두 줄', 46, 62, uid => [SH(uid, 'arch', 0, 0, 46, 62, { stroke: GOLD, strokeW: 0.35, name: '아치 바깥' }), SH(uid, 'arch', 2, 2, 42, 58, { stroke: GOLD, strokeW: 0.2, name: '아치 안' })], '아치 테두리 프레임 금색 두 줄');
  /* 구분선 */
  const DIV = { diamond: `<path d="M2 6H52M68 6H118" stroke="${GOLD}" stroke-width="0.55" stroke-linecap="round"/><path d="M60 1.6L64.4 6 60 10.4 55.6 6z" fill="none" stroke="${GOLD}" stroke-width="0.65"/><circle cx="60" cy="6" r="1.1" fill="${GOLD}"/>`,
    star: `<path d="M2 6H50M70 6H118" stroke="${GOLD}" stroke-width="0.55" stroke-linecap="round"/>${spark(60, 6, 5, GOLD)}<circle cx="53" cy="6" r="0.9" fill="${GOLD}"/><circle cx="67" cy="6" r="0.9" fill="${GOLD}"/>`,
    sprig: `<path d="M2 6H38M82 6H118" stroke="${PINE}" stroke-width="0.5" stroke-linecap="round"/>${needles([[58, 6], [50, 4.5], [41, 6]], { c: PINE, len: 3.6, n: 8, sw: 0.4, seed: 9 })}${needles([[62, 6], [70, 4.5], [79, 6]], { c: PINE, len: 3.6, n: 8, sw: 0.4, seed: 9 })}<circle cx="60" cy="6" r="1.5" fill="${BURG}"/>` };
  add('deco', 'ad-div-diamond', '구분선 · 마름모', 70, 7, uid => [IMG(uid, svg(120, 12, DIV.diamond), 0, 0, 70, 7, '구분선')], '구분선 가로선 마름모 금색 선');
  add('deco', 'ad-div-star', '구분선 · 반짝 별', 70, 7, uid => [IMG(uid, svg(120, 12, DIV.star), 0, 0, 70, 7, '구분선')], '구분선 가로선 별 반짝 금색');
  add('deco', 'ad-div-sprig', '구분선 · 솔가지', 70, 7, uid => [IMG(uid, svg(120, 12, DIV.sprig), 0, 0, 70, 7, '구분선')], '구분선 가로선 솔잎 소나무 가지 초록');
  /* 반짝 별 흩뿌리기 · 눈꽃 */
  pic('deco', 'ad-sparkles', '반짝 별 흩뿌리기 · 금색', 100, 60, 120, 72, (() => { const R = rnd(21); let b = ''; for (let i = 0; i < 16; i++) b += spark(6 + R() * 108, 6 + R() * 60, i % 5 ? 0.9 + R() * 1.4 : 2.6 + R() * 1.2, GOLD); return b; })(), '별 반짝 흩뿌리기 금색 밤 장식');
  pic('deco', 'ad-flake', '눈꽃 결정 · 선', 24, 24, 100, 100, flake(50, 50, 46, MIST, 2.2), '눈꽃 눈송이 결정 겨울 선화 하늘색');
  pic('deco', 'ad-flake-white', '눈꽃 결정 · 흰 선', 24, 24, 100, 100, flake(50, 50, 46, '#FFFFFF', 2.2), '눈꽃 눈송이 결정 흰색 남색 바탕 겨울', { dark: true });
  pic('deco', 'ad-snowfall', '눈꽃 흩뿌리기 · 흰색', 100, 60, 120, 72, (() => { const R = rnd(33); let b = ''; for (let i = 0; i < 14; i++) { const x = 6 + R() * 108, y = 6 + R() * 60; b += i % 3 ? `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(0.7 + R() * 0.8)}" fill="#fff"/>` : flake(x, y, 3 + R() * 2.5, '#FFFFFF', 0.45); } return b + spark(96, 14, 2.4, GOLD) + spark(24, 54, 1.8, GOLD); })(), '눈 눈꽃 흩뿌리기 흰색 남색 바탕 밤', { dark: true });
  /* 리본 매듭 */
  const BOW = c => `<path d="M50 22C40 6 18 0 12 8S20 30 50 22z" fill="${c}"/><path d="M50 22C60 6 82 0 88 8S80 30 50 22z" fill="${c}"/><path d="M47 25L30 54L37 52L40 58L52 27zM53 25L70 54L63 52L60 58L48 27z" fill="${c}"/><path d="M47 16h6c1.6 0 2.6 1.4 2.6 3.2v3.6c0 1.8-1 3.2-2.6 3.2h-6c-1.6 0-2.6-1.4-2.6-3.2v-3.6c0-1.8 1-3.2 2.6-3.2z" fill="${c}"/><path d="M24 10c6 0 14 5 20 10M76 10c-6 0-14 5-20 10" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="1" stroke-linecap="round"/><path d="M45 18.5v7M55 18.5v7" stroke="#000" stroke-opacity=".2" stroke-width="0.8"/>`;
  pic('deco', 'ad-bow-burgundy', '리본 매듭 · 버건디', 34, 20, 100, 60, BOW(BURG), '리본 매듭 선물 버건디 와인 장식');
  pic('deco', 'ad-bow-red', '리본 매듭 · 빨강', 34, 20, 100, 60, BOW(RED), '리본 매듭 선물 빨강 장식 크리스마스');
  pic('deco', 'ad-bow-gold', '리본 매듭 · 금색 선', 34, 20, 100, 60, `<g fill="none" stroke="${GOLD}" stroke-width="1.2" stroke-linejoin="round"><path d="M50 22C40 6 18 0 12 8S20 30 50 22zM50 22C60 6 82 0 88 8S80 30 50 22zM47 25L30 54L37 52L40 58L52 27M53 25L70 54L63 52L60 58L48 27"/><rect x="44.4" y="16" width="11.2" height="10" rx="2.6"/></g>`, '리본 매듭 금색 선 선물 장식');
  /* 밀랍 봉인 */
  pic('deco', 'ad-seal-wax', '밀랍 봉인 · 솔가지', 18, 18, 100, 100, (() => { let d = ''; for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, r = 45 + Math.sin(a * 7) * 1.7 + Math.sin(a * 3 + 1) * 1.3 + Math.sin(a * 11 + 2) * 0.7; d += (i ? 'L' : 'M') + r2(50 + Math.cos(a) * r) + ' ' + r2(50 + Math.sin(a) * r); }
      return `<path d="${d}Z" fill="${BURG}"/><circle cx="50" cy="50" r="33" fill="none" stroke="#4E1520" stroke-width="2.2"/><circle cx="50" cy="50" r="30" fill="none" stroke="#9A4452" stroke-width="0.8"/>` + needles([[34, 66], [46, 52], [66, 34]], { c: '#C98A93', len: 8, n: 9, sw: 1.4, seed: 4 }); })(), '밀랍 봉인 실링 왁스 도장 편지 버건디');
  /* 매트 격자 무늬 (아주 옅게) */
  pic('deco', 'ad-matgrid', '도장 매트 격자 · 옅은 무늬', 148, 100, 148, 100, (() => { let d = ''; for (let x = 0; x <= 148; x += 18.5) d += `M${x} 0V100`; for (let y = 0; y <= 100; y += 18.5) d += `M0 ${y}H148`; return `<path d="${d}" stroke="#E3DCCB" stroke-width="0.25"/>`; })(), '매트 격자 도장 바탕 무늬 옅은 체크 그리드 배경');

  /* ===================== 장식 · 어른 카드 문구 (글자 묶음) ===================== */
  const g2 = 'adulttype';
  const addT = (id, name, w, h, make, kw) => add('deco', id, name, w, h, make, kw, { g: g2 });
  addT('ad-t-greetings', "SEASON'S GREETINGS", 80, 14, uid => [TX(uid, "SEASON'S GREETINGS", 0, 3.4, 80, 6, { font: 'Cinzel', size: 11, weight: 700, color: NAVY, ls: 0.18, lh: 1, name: '문구' }), IMG(uid, svg(120, 12, DIV.diamond), 22, 9.6, 36, 3.6, '구분선')], '시즌스 그리팅 영문 문구 연말 인사 세리프');
  addT('ad-t-thankyou', 'Thank you · 필기체', 60, 22, uid => [TX(uid, 'Thank you', 0, 0, 60, 18, { font: 'Great Vibes', size: 40, color: NAVY, lh: 1, name: '문구' }), TX(uid, 'WITH GRATITUDE · 2026', 0, 17.4, 60, 4, { font: 'Montserrat', size: 6.5, weight: 600, color: GOLD, ls: 0.3, lh: 1, name: '작은 글' })], '땡큐 감사 영문 필기체 문구');
  addT('ad-t-gamsa', '감사합니다 · 명조', 60, 18, uid => [TX(uid, '감 사 합 니 다', 0, 0, 60, 10, { font: 'Nanum Myeongjo', size: 20, weight: 800, color: NAVY, lh: 1, ls: 0.06, name: '문구' }), TX(uid, 'THANK YOU', 0, 12.4, 60, 4, { font: 'Montserrat', size: 7, weight: 500, color: GOLD, ls: 0.5, lh: 1, name: '작은 글' })], '감사합니다 감사 명조 한글 문구');
  addT('ad-t-newyear', '새해 복 많이 받으세요 · 2027', 80, 20, uid => [TX(uid, 'HAPPY NEW YEAR', 0, 0, 80, 5, { font: 'Cinzel', size: 8.5, weight: 700, color: GOLD, ls: 0.3, lh: 1, name: '영문' }), TX(uid, '새해 복 많이 받으세요', 0, 6.4, 80, 8, { font: 'Gowun Batang', size: 16, weight: 700, color: NAVY, lh: 1, name: '문구' }), TX(uid, '2027', 0, 15.6, 80, 4.4, { font: 'Cinzel', size: 8, color: NAVY, ls: 0.4, lh: 1, name: '연도' })], '새해 복 많이 받으세요 연하장 2027 신년 새해 인사');
  addT('ad-t-merry', 'Merry Christmas & Happy New Year', 84, 18, uid => [TX(uid, 'MERRY CHRISTMAS', 0, 0, 84, 7, { font: 'Cinzel', size: 13, weight: 700, color: PINE, ls: 0.14, lh: 1, name: '영문 1' }), TX(uid, '&', 0, 6.6, 84, 6, { font: 'Great Vibes', size: 16, color: GOLD, lh: 1, name: '앤드' }), TX(uid, 'HAPPY NEW YEAR', 0, 12.2, 84, 5, { font: 'Cinzel', size: 9, weight: 400, color: PINE, ls: 0.28, lh: 1, name: '영문 2' })], '메리 크리스마스 해피 뉴 이어 성탄 연말 영문 문구');
  addT('ad-t-champion', 'Life Champion · 한 줄', 80, 20, uid => [TX(uid, 'Life Champion', 0, 0, 80, 13, { font: 'Great Vibes', size: 30, color: NAVY, lh: 1, name: '문구' }), TX(uid, '어제의 나보다 성장한 사람', 0, 13.6, 80, 5, { font: 'Gowun Batang', size: 9, color: GOLD, ls: 0.12, lh: 1, name: '작은 글' })], '라이프 챔피언 나라차 챔피언 성장 문구 필기체');

  /* ===================== 성탄 · 품위 있는 선화 (2026-12-04 팀장님 「지인에게도 주는, 성탄 분위기의 품위 있는 카드」) =====================
     조사: MOO·Paperless Post·Minted·Gelato 2026 — 손그림 느낌의 호랑가시·솔잎, 금색 포인트, 짙은 초록·버건디·남색, 여백 많은 미니멀, 큰 영문 한 줄.
     산타·순록·눈사람 같은 만화 그림은 넣지 않음. 빨강(열매)은 작게 한 곳. */
  const KX = '성탄 성탄절 크리스마스 메리 크리스마스 성탄카드 지인 지인카드 친구 품위 클래식 ';
  const addX = (cat, id, name, w, h, make, kw, extra) => add(cat, id, name, w, h, make, KX + (kw || ''), Object.assign({ g: 'xmas' }, extra || {}));
  const picX = (cat, id, name, w, h, vw, vh, body, kw, extra) => addX(cat, id, name, w, h, uid => [IMG(uid, svg(vw, vh, body), 0, 0, w, h, name)], kw, extra);
  /* 호랑가시 잎 한 장: (x,y)에서 ang 방향으로 길이 L, 양쪽에 가시 4개 */
  const hollyLeaf = (x, y, ang, L, W, o) => { const hw = t => W * Math.pow(Math.max(0, Math.sin(Math.PI * t)), 0.75), ts = [0.16, 0.38, 0.6, 0.8];
    let d = 'M0 0', prev = [0, 0];
    const go = (pt, s) => { const mx = (prev[0] + pt[0]) / 2; d += `Q${r2(mx)} ${r2(s * hw(mx / L) * 0.58)} ${r2(pt[0])} ${r2(pt[1])}`; prev = pt; };
    ts.forEach(t => go([t * L + L * 0.05, hw(t) * 1.12], 1)); go([L, 0], 1);
    ts.slice().reverse().forEach(t => go([t * L + L * 0.05, -hw(t) * 1.12], -1)); go([0, 0], -1);
    return `<g transform="translate(${x} ${y}) rotate(${ang})"><path d="${d}Z" fill="${o.fill || 'none'}" stroke="${o.c}" stroke-width="${o.sw}" stroke-linejoin="round"/><path d="M${r2(-L * 0.1)} 0H${r2(L * 0.86)}" stroke="${o.c}" stroke-width="${r2(o.sw * 0.8)}" stroke-linecap="round"/></g>`; };
  const berries = (pts, r, c, hi) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>` + (hi === false ? '' : `<circle cx="${r2(x - r * 0.35)}" cy="${r2(y - r * 0.35)}" r="${r2(r * 0.28)}" fill="#fff" opacity=".5"/>`)).join('');
  const HOLLY = (c, fill, bc, hi) => hollyLeaf(57, 46, 200, 44, 11, { c, fill, sw: 0.8 }) + hollyLeaf(63, 46, -20, 44, 11, { c, fill, sw: 0.8 }) + hollyLeaf(60, 43, -98, 30, 8.5, { c, fill, sw: 0.8 }) + berries([[55.5, 48], [64.5, 48], [60, 53.5]], 4.2, bc, hi);
  /* 렌즈 모양 잎(포인세티아·월계수) — W는 조절점 높이(실제 반폭은 W/2) */
  const lens = (cx, cy, deg, L, W, fill, vein) => `<g transform="translate(${r2(cx)} ${r2(cy)}) rotate(${r2(deg)})"><path d="M0 0Q${r2(L * 0.45)} ${r2(-W)} ${r2(L)} 0Q${r2(L * 0.45)} ${r2(W)} 0 0Z" fill="${fill}"/>${vein ? `<path d="M${r2(L * 0.12)} 0H${r2(L * 0.82)}" stroke="${vein}" stroke-width="0.7" stroke-linecap="round"/>` : ''}</g>`;
  /* 여러 갈래 별 (베들레헴 별) */
  const rayStar = (cx, cy, rays, r0, c) => { const P = (a, l) => [r2(cx + Math.cos(a * Math.PI / 180) * l), r2(cy + Math.sin(a * Math.PI / 180) * l)]; let d = 'M' + P(rays[0][0], rays[0][1]).join(' ');
    rays.forEach(([a], i) => { const [na, nl] = rays[(i + 1) % rays.length], b = na <= a ? na + 360 : na; d += `Q${P((a + b) / 2, r0).join(' ')} ${P(na, nl).join(' ')}`; }); return `<path d="${d}Z" fill="${c}"/>`; };

  picX('illust', 'xm-holly', '호랑가시 · 선과 열매', 60, 33, 120, 66, HOLLY(PINE, '#EEF3EF', RED), '호랑가시 홀리 잎 열매 빨강 초록 선화', { transp: true });
  picX('illust', 'xm-holly-gold', '호랑가시 · 금색 선', 60, 33, 120, 66, HOLLY(GOLD, 'none', GOLD, false), '호랑가시 홀리 잎 열매 금색 금박 선화');
  picX('illust', 'xm-star', '베들레헴 별 · 금색', 36, 36, 100, 100, rayStar(50, 42, [[-90, 32], [-45, 13], [0, 26], [45, 13], [90, 50], [135, 13], [180, 26], [225, 13]], 4, GOLD) + spark(20, 18, 3.2, GOLD) + spark(80, 72, 2.6, GOLD) + spark(80, 16, 1.9, GOLD) + spark(22, 70, 1.6, GOLD), '별 베들레헴 성탄 별 금색 반짝 밤');
  const CANDLES = (c, flame, leaf, bc) => { const fl = (cx, yb) => `<path d="M${cx} ${yb - 13}C${cx + 4.6} ${yb - 7} ${cx + 4} ${yb} ${cx} ${yb}C${cx - 4} ${yb} ${cx - 4.6} ${yb - 7} ${cx} ${yb - 13}Z" fill="${flame}"/>`;
    return fl(27, 27) + fl(51, 39) + `<g fill="none" stroke="${c}" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"><path d="M22 80V32q2.5 2 5 0t5 0V80M46 80V44q2.5 2 5 0t5 0V80"/><path d="M27 31.5v-4M51 43.5v-4"/><path d="M12 80.5H68"/><path d="M24 40v9M48 52v6"/></g>`
      + hollyLeaf(38, 83, 195, 18, 4.6, { c: leaf, sw: 0.7 }) + hollyLeaf(42, 83, -15, 18, 4.6, { c: leaf, sw: 0.7 }) + berries([[38.5, 84], [41.5, 84]], 1.8, bc, false); };
  picX('illust', 'xm-candles', '촛불 두 자루 · 선', 40, 46, 80, 92, CANDLES(NAVY, GOLD, PINE, BURG), '초 촛불 양초 촛대 고요한 밤 따뜻한 선화 금색 불꽃');
  picX('illust', 'xm-candles-gold', '촛불 두 자루 · 금색 (어두운 바탕용)', 40, 46, 80, 92, CANDLES(GOLD, '#E9D3A6', GOLD, GOLD), '초 촛불 양초 금색 남색 바탕 밤 어두운 바탕', { dark: true });
  const BELL = (x, y, rot, c) => `<g transform="translate(${x} ${y}) rotate(${rot})" fill="none" stroke="${c}" stroke-width="1.3" stroke-linejoin="round"><path d="M-3 2C-11 4-14 16-15 28C-16 35-19 37-22 40H22C19 37 16 35 15 28C14 16 11 4 3 2Z"/><circle cx="0" cy="-0.5" r="3"/><path d="M-18.5 35.5H18.5" stroke-width="0.8"/><circle cx="0" cy="41.6" r="2.8" fill="${c}"/></g>`;
  const BOWS = c => `<path d="M50 22C40 6 18 0 12 8S20 30 50 22z" fill="${c}"/><path d="M50 22C60 6 82 0 88 8S80 30 50 22z" fill="${c}"/><path d="M47 25L30 54L37 52L40 58L52 27zM53 25L70 54L63 52L60 58L48 27z" fill="${c}"/><rect x="44.4" y="16" width="11.2" height="10" rx="2.6" fill="${c}"/><path d="M24 10c6 0 14 5 20 10M76 10c-6 0-14 5-20 10" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="1" stroke-linecap="round"/>`;
  picX('illust', 'xm-bells', '종 한 쌍과 리본 · 금색', 40, 36, 100, 90, `<path d="M50 18L36 36M50 18L64 36" stroke="${BURG}" stroke-width="1.2"/>` + BELL(36, 38, 14, GOLD) + BELL(64, 38, -14, GOLD) + `<g transform="translate(32 4) scale(0.36)">${BOWS(BURG)}</g>`, '종 벨 징글벨 리본 금색 버건디 성탄 종소리');
  /* 선 트리 · 금색 점 트리 */
  picX('illust', 'xm-tree-line', '크리스마스트리 · 선', 36, 48, 75, 100, (() => { const hw = y => (y - 16) / 68 * 29.5, g = (yl, yr) => `M${r2(37.5 - hw(yl))} ${yl}Q37.5 ${r2((yl + yr) / 2 + 7)} ${r2(37.5 + hw(yr))} ${yr}`;
      return `<path d="M37.5 16L8 84H67ZM33.5 84V92H41.5V84" fill="none" stroke="${PINE}" stroke-width="1" stroke-linejoin="round"/><path d="${g(32, 40)}${g(48, 58)}${g(66, 76)}" fill="none" stroke="${GOLD}" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="0.01 3.2"/>` + berries([[31, 50], [45, 44], [43, 70], [27, 74], [52, 80]], 1.7, BURG, false) + spark(37.5, 13, 7.5, GOLD); })(), '트리 크리스마스트리 전나무 선 미니멀 금색 가랜드 별');
  picX('illust', 'xm-tree-dots', '크리스마스트리 · 금색 점', 33, 44, 75, 100, (() => { const R = rnd(41); let b = ''; for (let r = 0; r < 10; r++) for (let j = 0; j <= r; j++) b += `<circle cx="${r2(37.5 + (j - r / 2) * 6.4)}" cy="${22 + r * 7}" r="${r2(1 + R() * 0.9)}" fill="${(r + j) % 3 ? GOLD : '#CDB083'}"/>`;
      return b + `<path d="M37.5 89V95" stroke="${GOLD}" stroke-width="1.6" stroke-linecap="round"/>` + spark(37.5, 12, 7.5, GOLD); })(), '트리 크리스마스트리 점 도트 금색 미니멀 모던 별');
  /* 포인세티아 */
  picX('illust', 'xm-poinsettia', '포인세티아 · 버건디', 44, 40, 110, 100, (() => { let b = ''; [[210, 44, 22], [335, 44, 22], [100, 40, 20]].forEach(([a, L, W]) => b += lens(55, 52, a, L, W, PINE, SAGE));
      for (let k = 0; k < 6; k++) b += lens(55, 52, 15 + k * 60, 38, 26, BURG, '#9A4452'); for (let k = 0; k < 5; k++) b += lens(55, 52, 50 + k * 72, 24, 18, '#8E2E3C', '#B4606C');
      [[0, 0], [3.8, 1.2], [-3.6, 1.6], [1.6, -3.6], [-2, -3.2], [0.4, 4.2], [-4.2, -1]].forEach(([dx, dy]) => b += `<circle cx="${r2(55 + dx)}" cy="${r2(52 + dy)}" r="1.7" fill="${GOLD}"/>`); return b; })(), '포인세티아 성탄 꽃 버건디 빨강 초록 잎 식물');
  /* 금색 월계 리스 */
  picX('illust', 'xm-laurel', '월계 리스 · 금색', 44, 44, 100, 100, (() => { const cx = 50, cy = 50, R = 34, P = a => [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; let b = '';
      const br = (d0, d1, sweep) => { const a0 = d0 * Math.PI / 180, a1 = d1 * Math.PI / 180, s = Math.sign(a1 - a0), p0 = P(a0), p1 = P(a1); b += `<path d="M${r2(p0[0])} ${r2(p0[1])}A${R} ${R} 0 0 ${sweep} ${r2(p1[0])} ${r2(p1[1])}" fill="none" stroke="${GOLD}" stroke-width="0.9"/>`;
        const N = 13, at = f => { const a = a0 + (a1 - a0) * f, p = P(a); return [p, Math.atan2(s * Math.cos(a), -s * Math.sin(a)) * 180 / Math.PI]; };
        for (let k = 0; k < N; k++) { const L = 12.5 * (1 - 0.4 * k / N); [[k / N, 40], [(k + 0.5) / N, -40]].forEach(([f, dv]) => { const [p, phi] = at(f); b += lens(p[0], p[1], phi + dv, L, 4.4, GOLD); }); }
        const [pe, pe2] = at(1); b += lens(pe[0], pe[1], pe2, 9, 3.8, GOLD); };
      br(100, 250, 1); br(80, -70, 0); return b + berries([[47.5, 86.5], [52.5, 86.5]], 1.6, GOLD, false); })(), '월계수 리스 화환 금색 금박 원형 고급 클래식 노엘');
  /* 눈 내리는 겨울 마을 (선) */
  picX('illust', 'xm-village', '눈 내리는 겨울 마을 · 선', 120, 32, 240, 64, (() => { const G = 60; let d = '', w = '';
      [[6, 24, 18, 12], [38, 18, 22, 10, 1], [64, 26, 15, 12], [150, 22, 18, 11, 1], [182, 28, 14, 12], [218, 16, 20, 9]].forEach(([x, ww, h, rh, ch], i) => { const top = G - h; d += `M${x} ${G}V${top}H${x + ww}V${G}M${x - 2} ${top}L${x + ww / 2} ${top - rh}L${x + ww + 2} ${top}`;
        if (ch) { const ry = X => top - rh + rh * (X - (x + ww / 2)) / (ww / 2 + 2), cx = x + ww * 0.72; d += `M${r2(cx)} ${r2(ry(cx))}V${top - rh - 1}H${r2(cx + 3.5)}V${r2(ry(cx + 3.5))}`; }
        const n = ww > 20 ? 2 : 1; for (let k = 0; k < n; k++) w += `<rect x="${r2(x + ww * (n === 2 ? (k ? 0.64 : 0.2) : 0.38))}" y="${top + 4}" width="3.8" height="3.8" fill="${GOLD}"/>`; if (i % 2 === 0) d += `M${x + ww / 2 - 2.5 + (n === 2 ? 0 : 6)} ${G}V${G - 7}H${x + ww / 2 + 2.5 + (n === 2 ? 0 : 6)}V${G}`; });
      d += `M100 ${G}V36H124V${G}M98 36L112 24L126 36M126 ${G}V18H137V${G}M124 18L131.5 4L139 18M109 ${G}V52Q112 48 115 52V${G}`; w += `<path d="M129.5 30V25Q131.5 22.4 133.5 25V30Z" fill="${GOLD}"/>`;
      [[33, 9], [93, 11], [145, 10], [213, 9], [236, 12]].forEach(([x, h]) => d += `M${x} ${G - h - 2}L${x + 3.6} ${G - 2}H${x - 3.6}ZM${x} ${G - 2}V${G}`);
      const R = rnd(52); let s = ''; for (let i = 0; i < 26; i++) { const x = 3 + R() * 234, y = 2 + R() * 22; if (x > 96 && x < 141 && y > 14) continue; s += `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(0.6 + R() * 0.6)}" fill="${MIST}"/>`; }
      return s + `<path d="${d}" fill="none" stroke="${NAVY}" stroke-width="0.9" stroke-linejoin="round"/><path d="M0 ${G + 0.5}H240" stroke="${NAVY}" stroke-width="0.8"/>` + w + spark(131.5, 3.4, 2.6, GOLD); })(), '겨울 마을 집 교회 눈 성탄 밤 선화 남색 창문 불빛');

  /* ── 성탄 · 테두리·가랜드 ── */
  addX('deco', 'xm-garland', '솔잎 가랜드 · 오너먼트', 148, 24, uid => [IMG(uid, svg(296, 48, needles([[0, 6], [74, 26], [148, 6]], { c: PINE, len: 8, n: 26, sw: 0.5, seed: 13 }) + needles([[148, 6], [222, 26], [296, 6]], { c: PINE, len: 8, n: 26, sw: 0.5, seed: 19 })
      + `<g fill="none" stroke="${GOLD}" stroke-width="0.9" stroke-linecap="round"><path d="M74 16V30M222 16V28M148 6V20"/><circle cx="74" cy="35.5" r="5"/><rect x="72" y="29" width="4" height="2.2"/><path d="M222 28l5.5 8-5.5 8-5.5-8z"/></g>` + spark(148, 25, 5, GOLD) + berries([[70, 17.5], [78, 17.5], [74, 20.5]], 1.9, BURG, false)), 0, 0, 148, 24, '가랜드')], '가랜드 솔잎 줄 오너먼트 위쪽 장식 금색');
  addX('deco', 'xm-frame-holly', '금색 액자 · 호랑가시 모서리', 140, 92, uid => [SH(uid, 'rect', 0, 0, 140, 92, { stroke: GOLD, strokeW: 0.35, name: '바깥 선' }), SH(uid, 'rect', 1.6, 1.6, 136.8, 88.8, { stroke: GOLD, strokeW: 0.18, name: '안쪽 선' }),
      IMG(uid, svg(120, 66, HOLLY(PINE, '#EEF3EF', RED)), 4, 4, 30, 16.5, '호랑가시'), IMG(uid, svg(120, 66, HOLLY(PINE, '#EEF3EF', RED)), 106, 71.5, 30, 16.5, '호랑가시', { rot: 180 })], '액자 테두리 금색 호랑가시 모서리 성탄');
  addX('deco', 'xm-div-holly', '구분선 · 호랑가시', 70, 7, uid => [IMG(uid, svg(120, 12, `<path d="M2 6H46M74 6H118" stroke="${GOLD}" stroke-width="0.55" stroke-linecap="round"/>` + hollyLeaf(58.5, 6.5, 195, 11, 2.8, { c: PINE, sw: 0.45 }) + hollyLeaf(61.5, 6.5, -15, 11, 2.8, { c: PINE, sw: 0.45 }) + berries([[58.6, 7], [61.4, 7]], 1.25, RED, false)), 0, 0, 70, 7, '구분선')], '구분선 가로선 호랑가시 열매 금색');

  /* ── 성탄 · 문구 ── */
  const addXT = (id, name, w, h, make, kw) => addX('deco', id, name, w, h, make, kw, { g: 'xmastype' });
  addXT('xm-t-merry', 'Merry Christmas · 필기체', 70, 19, uid => [TX(uid, 'Merry Christmas', 0, 0, 70, 13, { font: 'Great Vibes', size: 28, color: PINE, lh: 1, name: '문구' }), TX(uid, 'AND A HAPPY NEW YEAR', 0, 14.6, 70, 4, { font: 'Cinzel', size: 6.5, weight: 700, color: GOLD, ls: 0.3, lh: 1, name: '작은 글' })], '메리 크리스마스 필기체 영문 문구 해피 뉴 이어');
  addXT('xm-t-noel', 'NOËL · 세리프', 60, 16, uid => [TX(uid, 'NOËL', 0, 0, 60, 10, { font: 'Cinzel', size: 26, weight: 700, color: GOLD, ls: 0.3, lh: 1, name: '문구' }), IMG(uid, svg(120, 12, DIV.star), 15, 12, 30, 3, '구분선')], '노엘 영문 세리프 금색 문구');
  addXT('xm-t-joy', 'Joy · 필기체', 50, 26, uid => [TX(uid, 'Joy', 0, 0, 50, 19, { font: 'Great Vibes', size: 54, color: BURG, lh: 1, name: '문구' }), TX(uid, '기쁨이 가득한 성탄', 0, 20.5, 50, 4.5, { font: 'Gowun Batang', size: 8, weight: 700, color: GOLD, ls: 0.1, lh: 1, name: '작은 글' })], '조이 기쁨 필기체 버건디 문구');
  addXT('xm-t-peace', 'PEACE ON EARTH · 이 땅에 평화', 80, 14, uid => [TX(uid, 'PEACE ON EARTH', 0, 0, 80, 6.5, { font: 'Cinzel', size: 12, weight: 700, color: NAVY, ls: 0.2, lh: 1, name: '문구' }), TX(uid, '이 땅에 평화를', 0, 8.4, 80, 5, { font: 'Gowun Batang', size: 9, weight: 700, color: GOLD, ls: 0.15, lh: 1, name: '작은 글' })], '피스 평화 영문 세리프 문구');
  addXT('xm-t-seongtan', '기쁜 성탄 되세요 · 명조', 70, 16, uid => [TX(uid, '기쁜 성탄 되세요', 0, 0.5, 70, 8.5, { font: 'Nanum Myeongjo', size: 16, weight: 700, color: PINE, lh: 1, name: '문구' }), TX(uid, 'MERRY CHRISTMAS 2026', 0, 11.4, 70, 4, { font: 'Montserrat', size: 6.5, weight: 600, color: GOLD, ls: 0.4, lh: 1, name: '작은 글' })], '기쁜 성탄 되세요 한글 명조 문구');
  addXT('xm-t-warm', '따뜻한 연말 보내세요 · 바탕', 72, 16, uid => [TX(uid, '따뜻한 연말 보내세요', 0, 0, 72, 8.5, { font: 'Gowun Batang', size: 15, weight: 700, color: NAVY, lh: 1, name: '문구' }), TX(uid, 'WARMEST WISHES', 0, 11, 72, 4, { font: 'Cinzel', size: 7, weight: 700, color: GOLD, ls: 0.35, lh: 1, name: '작은 글' })], '따뜻한 연말 인사 한글 문구 지인');

  /* 2단 메뉴: 각 칸 맨 앞에 「어른 카드」 */
  const S = E.subs || (E.subs = {}); const put = (cat, k, t) => { S[cat] = S[cat] || []; if (!S[cat].some(x => x[0] === k)) S[cat].unshift([k, t]); };
  put('illust', 'adult', '어른 카드 · 겨울 선화'); put('tkd', 'adult', '어른 카드 · 미니멀 심볼'); put('deco', 'adulttype', '어른 카드 · 문구'); put('deco', 'adult', '어른 카드 · 테두리·리본');
  put('illust', 'xmas', '성탄 · 품위 있는 선화'); put('deco', 'xmastype', '성탄 · 문구'); put('deco', 'xmas', '성탄 · 테두리·가랜드');
})();
