/* 템플릿 14: 토퍼 10종 — 2026-12-09 관장님 「우리 인성 캐릭터 라차로 졸업 축하 토퍼」
   조사: 케이크 토퍼는 케이크보다 조금 작게 가로 10~15cm(1호 15cm 케이크에 12cm), 꽃다발 토퍼 8~12cm, 컵케이크·선물 픽 5~7cm.
   종이 토퍼는 두꺼운 종이(250~300g)에 찍어 둘레를 따라 오리고 뒤에 나무 꼬치·종이 막대를 붙임 / 업체는 아크릴(2~3mm)·두꺼운 종이를 칼선(도무송·레이저)으로 따냄.
   그래서: 흰 테(약 2.6mm) + 바깥 둘레에만 연회색 칼선(0.35mm). 흰 종이에 찍으면 칼선을 따라 오리고, 「투명 배경 PNG」로 받으면 업체 칼선용 모양 그대로.
   · 라차는 흰 테를 두른 스티커 그림(assets/topper — 만든 도구는 저장소 밖 ../시범단라차_참고/도구/토퍼스티커_topper.py): 칼선 판(-cut)과 라차를 한 묶음.
     12/9 관장님 「졸업 토퍼엔 시범단 글자가 없어야 함」 → 시범단 그림에서 만든 라차는 소매 「시범단」 글자·가슴 시범단 육각 로고를 지우고(도복 색으로 메움) 가슴 깃 끝 옆에 나라차 심볼
   · 토퍼 판은 두 장(칼선 판 · 앞면, 한 묶음). 순서 [라차 칼선, 판 칼선, (판 앞면), 라차, (판 앞면)] → 판과 라차가 합쳐진 바깥 둘레에만 칼선이 보임(안쪽 겹친 곳엔 선 없음).
   · 이름은 {이름}: 메일머지 명단을 고르면 사람마다 찍히고, 한 명이면 그 자리에 이름을 바로 쳐 넣음.
   · 로고는 판 안에 직접 넣거나 넣지 않음 — noBrand(자동 로고가 판 밖 빈 모서리에 붙지 않게). 뒤집기 없음 */
window.NC = window.NC || {};
(function () {
  if (!NC.tpl || !NC.tpl.list) return;
  const WHITE = '#ffffff', CUTC = '#B4B4B4', RING = 0.35;
  const PT = mm => Math.round(mm / 0.3528 * 10) / 10;
  const f2 = v => Math.round(v * 100) / 100;
  const H = uid => ({
    T: (text, x, y, w, h, st) => Object.assign({ id: uid(), type: 'text', text, x, y, w, h, rot: 0, font: 'Pretendard', size: 12, weight: 700, italic: false, color: '#333333', align: 'center', lh: 1.2, ls: 0, strokeW: 0, strokeC: WHITE, shadow: false, shC: '#000000', shA: 0.25, shX: 0.6, shY: 0.7, shB: 0.4, bg: '', pad: 0, opacity: 1, valign: 'top', name: '' }, st),
    I: (ref, x, y, w, h, st) => Object.assign({ id: uid(), type: 'image', src: ref, x, y, w, h, rot: 0, fit: 'contain', pos: '50% 50%', flip: false, radius: 0, opacity: 1, name: '' }, st),
    S: (kind, x, y, w, h, st) => Object.assign({ id: uid(), type: 'shape', kind, x, y, w, h, rot: 0, fill: '', stroke: '', strokeW: 0, radius: 0, opacity: 1, name: '' }, st),
    P: (els, label) => ({ id: uid(), bg: WHITE, els, label }),
  });
  /* 글: 상자에 맞춰 줄어드는 한 줄(긴 이름도 상자 안에) */
  const FT = (T, text, x, y, w, h, em, st) => T(text, x, y, w, h, Object.assign({ size: PT(em), fitText: true, fitMax: PT(em), sizing: 'fixed', valign: 'middle', lh: 1.05 }, st));
  const NAME = (T, x, y, w, h, em, st) => FT(T, '{이름}', x, y, w, h, em, Object.assign({ font: 'Jua', weight: 400, name: '이름 — {이름} 자리 (이름을 바로 쳐 넣거나 메일머지)' }, st));
  const LOGO = (I, cx, y, h, white) => I(white ? 'asset:brand-horizontal-white' : 'asset:brand-horizontal', f2(cx - h * 5.189 / 2), y, f2(h * 5.189), h, { name: '로고' });

  /* ---- 토퍼 판 (SVG) ----
     도형(색이 칠해질 모양): ['c', cx, cy, r] 원 · ['r', x, y, w, h, 둥근 정도] 네모 · ['p', [[x, y], …]] 다각형 — 여러 개를 합친 모양(구름·물결 원·하트·리본)
     흰 테 = 같은 모양에 둥근 굵은 테두리(굵기 b×2)를 둘러 바깥으로 b만큼 — 합친 모양·뾰족한 끝에서도 테 두께가 고름. 칼선은 그 바깥 0.35mm */
  const prim = (pr, a) => pr[0] === 'c' ? `<circle cx="${f2(pr[1])}" cy="${f2(pr[2])}" r="${f2(pr[3])}" ${a}/>` : pr[0] === 'r' ? `<rect x="${f2(pr[1])}" y="${f2(pr[2])}" width="${f2(pr[3])}" height="${f2(pr[4])}" rx="${f2(pr[5])}" ${a}/>` : `<polygon points="${pr[1].map(p => f2(p[0]) + ',' + f2(p[1])).join(' ')}" ${a}/>`;
  const bbox = prims => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; prims.forEach(pr => { const pts = pr[0] === 'c' ? [[pr[1] - pr[3], pr[2] - pr[3]], [pr[1] + pr[3], pr[2] + pr[3]]] : pr[0] === 'r' ? [[pr[1], pr[2]], [pr[1] + pr[3], pr[2] + pr[4]]] : pr[1]; pts.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }); }); return [x0, y0, x1, y1]; };
  let gid = 0;
  /* parts: [{ prims, fill: 색 | [위 색, 아래 색], deco: 색 모양 안으로 잘리는 장식 SVG, b: 흰 테 }] (뒤에 있는 것부터) → [칼선 판, 앞면] (한 묶음) */
  const PLATE = (I, uid, parts, o) => {
    o = o || {}; const B = o.b == null ? 2.6 : o.b, bOf = p => p.b == null ? B : p.b, mb = Math.max(...parts.map(bOf)), [a0, b0, a1, b1] = bbox(parts.flatMap(p => p.prims)), pad = mb + RING + 0.3, x = a0 - pad, y = b0 - pad, w = a1 - a0 + 2 * pad, h = b1 - b0 + 2 * pad, g = uid();
    let defs = '', face = '', cut = '', white = '';
    parts.forEach(p => { const k = 'p' + (++gid), [, iy0, , iy1] = bbox(p.prims), b = bOf(p), fill = Array.isArray(p.fill) ? `url(#${k}g)` : p.fill;
      if (Array.isArray(p.fill)) defs += `<linearGradient id="${k}g" gradientUnits="userSpaceOnUse" x1="0" y1="${f2(iy0)}" x2="0" y2="${f2(iy1)}"><stop offset="0" stop-color="${p.fill[0]}"/><stop offset="1" stop-color="${p.fill[1]}"/></linearGradient>`;
      if (p.deco) defs += `<clipPath id="${k}c">${p.prims.map(q => prim(q, '')).join('')}</clipPath>`;
      cut += p.prims.map(q => prim(q, `fill="${CUTC}" stroke="${CUTC}" stroke-width="${f2(2 * (b + RING))}" stroke-linejoin="round"`)).join('');
      white += p.prims.map(q => prim(q, `fill="${WHITE}" stroke="${WHITE}" stroke-width="${f2(2 * b)}" stroke-linejoin="round"`)).join('');
      face += p.prims.map(q => prim(q, `fill="${fill}"`)).join('') + (p.deco ? `<g clip-path="url(#${k}c)">${p.deco}</g>` : ''); });
    const svg = body => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f2(x)} ${f2(y)} ${f2(w)} ${f2(h)}"><defs>${defs}</defs>${body}</svg>`);
    return [I(svg(cut + white), f2(x), f2(y), f2(w), f2(h), { name: (o.name || '토퍼 판') + ' · 칼선 (회색 선을 따라 오리기)', group: g }),
      I(svg(white + face), f2(x), f2(y), f2(w), f2(h), { name: (o.name || '토퍼 판') + ' · 앞면', group: g })];
  };
  /* 장식: 반짝이 별(4갈래)·동그라미 색종이 */
  const spark = (x, y, s, c) => `<path d="M${f2(x)} ${f2(y - s)} Q${f2(x + s * 0.16)} ${f2(y - s * 0.16)} ${f2(x + s)} ${f2(y)} Q${f2(x + s * 0.16)} ${f2(y + s * 0.16)} ${f2(x)} ${f2(y + s)} Q${f2(x - s * 0.16)} ${f2(y + s * 0.16)} ${f2(x - s)} ${f2(y)} Q${f2(x - s * 0.16)} ${f2(y - s * 0.16)} ${f2(x)} ${f2(y - s)}Z" fill="${c}"/>`;
  const dots = (list, c, op) => list.map(([x, y, r, cc]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cc || c}" opacity="${op == null ? 1 : op}"/>`).join('');
  /* 물결 원(꽃 모양): 가운데 원 + 둘레 작은 원 n개 */
  const scallop = (cx, cy, R, n, rs) => [['c', cx, cy, R], ...Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return ['c', cx + R * Math.cos(a), cy + R * Math.sin(a), rs]; })];
  /* 리본 띠(양 끝 제비꼬리): [꼬리 판(짙은 색, 뒤에), 몸통 판] — drop = 꼬리가 몸통보다 내려온 만큼 */
  const ribbon = (x, y, w, h, tail, drop, fb, ft, decoB, decoT) => { const t = tail, d = drop == null ? h * 0.22 : drop, m = y + d + h / 2, e = y + d + h;
    return [{ prims: [['p', [[x - t, y + d], [x + 3, y + d], [x + 3, m], [x - t * 0.6, m]]], ['p', [[x - t * 0.6, m], [x + 3, m], [x + 3, e], [x - t, e]]],
      ['p', [[x + w - 3, y + d], [x + w + t, y + d], [x + w + t * 0.6, m], [x + w - 3, m]]], ['p', [[x + w - 3, m], [x + w + t * 0.6, m], [x + w + t, e], [x + w - 3, e]]]], fill: ft, deco: decoT },
      { prims: [['r', x, y, w, h, Math.min(2, h * 0.15)]], fill: fb, deco: decoB }]; };
  /* 하트: 마름모 + 위쪽 두 변에 원 (bottom = 아래 꼭짓점 y, s = 한 변) */
  const heart = (cx, bottom, s) => { const d = s / Math.SQRT2; return [['p', [[cx, bottom], [cx - d, bottom - d], [cx, bottom - 2 * d], [cx + d, bottom - d]]], ['c', cx - d / 2, bottom - 1.5 * d, s / 2], ['c', cx + d / 2, bottom - 1.5 * d, s / 2]]; };

  /* ---- 라차 스티커 (흰 테) — [칼선, 라차] 한 묶음 ---- */
  const RS = { 'tp-hello-grad': [703, 873], 'tp-thumb-grad': [755, 1297], 'tp-sign-grad': [714, 1298], 'tp-pair-grad': [1244, 1271], 'tp-kick': [702, 837], 'tp-trophy': [680, 1260], 'tp-victory': [808, 1260], 'tp-hello': [697, 810], 'tp-victory-grad': [810, 1285], 'tp-trophy-grad': [682, 1282], 'tp-thumb': [753, 1260] };
  const RACHA = (I, uid, n, x, y, h) => { const [pw, ph] = RS[n], w = f2(h * pw / ph), g = uid();
    return [I(`assets/topper/${n}-cut.webp`, x, y, w, h, { name: '라차 · 칼선 (라차와 한 묶음)', group: g }), I(`assets/topper/${n}.webp`, x, y, w, h, { name: '라차 (흰 테 스티커)', group: g })]; };
  const RW = (n, h) => f2(h * RS[n][0] / RS[n][1]);

  const FMT = { 'topper-cake': '케이크 토퍼', 'topper-bq': '꽃다발 토퍼', 'topper-pick': '픽 토퍼' };
  const KW = '토퍼 케이크토퍼 케익토퍼 케이크 케익 꽃다발 픽 막대 꼬치 칼선 오리기 도무송 아크릴 라차 인성 펭귄 캐릭터 학사모';
  const list = [];
  const add = (id, fmt, w, h, name, occasion, age, kw, build) => list.push({ id, cat: 'topper', fmt, noBrand: true, name: `${FMT[fmt]} · ${name} (${w / 10}×${h / 10}cm)`, w, h, tags: { format: '토퍼', season: '사계절', age, occasion, biz: '태권도장' }, kw: `${KW} ${FMT[fmt]} ${kw}`, build });

  /* 1. 유치부 졸업 — 하늘 구름 + 학사모 인사 라차 (12×10.4cm) */
  add('tp-cloud-kinder', 'topper-cake', 120, 104, '유치부 졸업 구름', '축하', '유아', '유치부 졸업 졸업식 졸업 축하 유아 어린이 구름 하늘 파스텔 학사모', uid => { const { T, I, S, P } = H(uid);
    const [rc, rs] = RACHA(I, uid, 'tp-hello-grad', 3, 3, 64);
    const [pc, pf] = PLATE(I, uid, [BALLOONS(97, 21, 7.4, ['#FF9DC2', '#7CC4F2', '#FFD95E']), { prims: [['r', 10.6, 50.6, 102.8, 46.8, 21.4], ['c', 46, 50, 14.4], ['c', 72, 40, 18.4], ['c', 97, 50, 13.4]], fill: ['#E4F3FF', '#BFE1FB'],
      deco: dots([[58, 30, 1.1, '#FFD36E'], [86, 27, 0.9, '#FF9DB4'], [108, 58, 1.0, '#FFD36E'], [20, 90, 1.0, '#FF9DB4'], [104, 92, 0.8, '#9FD3A9']]) + spark(64, 26.5, 2.2, '#FFFFFF') + spark(101, 41, 1.8, '#FFFFFF') + spark(17, 73, 1.6, '#FFFFFF') }], { name: '구름 판' });
    return [P([rc, pc, pf,
      FT(T, 'HAPPY\u00A0GRADUATION', 50, 41.5, 62, 6.5, 4.4, { font: 'Montserrat', weight: 800, color: '#3B5BA5', ls: 0.6, lh: 1, name: '영문 한 줄' }),
      FT(T, '졸업 축하해!', 50, 49, 62, 17, 12, { font: 'Bagel Fat One', weight: 400, color: '#3B5BA5', name: '제목' }),
      S('pill', 54, 69, 54, 13, { fill: WHITE, name: '이름 알약' }),
      NAME(T, 56, 69, 50, 13, 8, { color: '#3B5BA5' }),
      LOGO(I, 81, 88.5, 4.2),
      rs], '유치부 졸업 토퍼')]; });

  /* 2. 졸업 축하 — 남색·금 물결 원 메달 + 금 이름 리본 + 엄지 학사모 라차 (12×11cm) */
  add('tp-rosette-grad', 'topper-cake', 120, 110, '졸업 남색 금 메달', '축하', '', '초등 졸업 졸업식 졸업 축하 남색 금색 메달 로제트 리본 학사모', uid => { const { T, I, P } = H(uid);
    const [rc, rs] = RACHA(I, uid, 'tp-thumb-grad', 3, 26, 80);
    const gold = `<circle cx="74" cy="50" r="25.8" fill="none" stroke="#E2BE68" stroke-width="0.7"/><circle cx="74" cy="50" r="24.5" fill="none" stroke="#E2BE68" stroke-width="0.25" stroke-dasharray="0.8 0.9"/>` + spark(57, 26, 1.5, '#F3D98E') + spark(93, 25, 1.1, '#F3D98E') + spark(99, 37, 0.9, '#F3D98E');
    const [pc, pf] = PLATE(I, uid, [{ prims: scallop(74, 50, 30, 20, 5), fill: ['#2B3F86', '#16224F'], deco: gold },
      ...ribbon(43, 74, 62, 12.5, 7, 2.5, ['#F7E3A4', '#D9AE52'], ['#D2A64C', '#B08433'])], { name: '메달 판' });
    return [P([rc, pc, pf,
      FT(T, 'CONGRATULATIONS', 50, 28.5, 48, 4.5, 2.4, { font: 'Montserrat', weight: 800, color: '#E2BE68', ls: 0.4, lh: 1, name: '영문 한 줄' }),
      FT(T, '졸업을\n축하합니다', 52, 34, 44, 27, 9.4, { font: 'Black Han Sans', weight: 400, color: WHITE, lh: 1.12, name: '제목' }),
      LOGO(I, 74, 63.5, 3, true),
      NAME(T, 45, 74, 58, 12.5, 7, { color: '#1E2B5A' }),
      rs], '졸업 메달 토퍼')]; });

  /* 3. 판 들고 있는 라차 — 판에 「졸업 축하해!」, 발 앞에 이름 리본 (7.8×11.2cm) */
  add('tp-sign-grad', 'topper-cake', 78, 112, '판 든 라차 졸업', '축하', '', '졸업 축하 라차 판 들기 피켓 학사모 이름 리본 캐릭터 모양', uid => { const { T, I, P } = H(uid);
    const rh = 98, rw = RW('tp-sign-grad', rh), rx = f2((78 - rw) / 2), ry = 3, [rc, rs] = RACHA(I, uid, 'tp-sign-grad', rx, ry, rh);
    const sx = rx + 0.1289 * rw, sw = (0.7269 - 0.1289) * rw, sy = ry + 0.3783 * rh, sh = (0.5786 - 0.3783) * rh;
    const [pc, pf] = PLATE(I, uid, ribbon(14, 91, 50, 12, 7, 2, ['#2F4590', '#1A275C'], ['#1A275C', '#101A40'], spark(18.5, 97, 1.1, '#F3D98E') + spark(59.5, 97, 1.1, '#F3D98E')), { name: '리본 판' });
    return [P([rc, pc, rs, pf,
      FT(T, '졸업', sx + 1, sy + 1.2, sw - 2, sh * 0.46, 8.4, { font: 'Bagel Fat One', weight: 400, color: '#E2536B', name: '판 글 위' }),
      FT(T, '축하해!', sx + 1, sy + sh * 0.47, sw - 2, sh * 0.46, 7.4, { font: 'Bagel Fat One', weight: 400, color: '#2B3F86', name: '판 글 아래' }),
      NAME(T, 21, 91, 36, 12, 6.6, { color: WHITE })], '판 든 라차 졸업 토퍼')]; });

  /* 4. 남녀 라차가 함께 든 판 — 「졸업 축하해!」 + 이름 (12×12.3cm) */
  add('tp-pair-grad', 'topper-cake', 120, 123, '남녀 라차 졸업', '축하', '', '졸업 축하 남녀 라차 둘 판 들기 피켓 학사모 캐릭터 모양 졸업반', uid => { const { T, I, P } = H(uid);
    const rw = 114, rh = f2(rw * 1271 / 1244), rx = 3, ry = 3, [rc, rs] = RACHA(I, uid, 'tp-pair-grad', rx, ry, rh);
    const sx = rx + 0.184 * rw, sw = (0.820 - 0.184) * rw, sy = ry + 0.504 * rh, sh = (0.678 - 0.504) * rh;
    return [P([rc, rs,
      FT(T, '졸업 축하해!', sx + 2, sy + 1, sw - 4, sh * 0.54, 8.8, { font: 'Bagel Fat One', weight: 400, color: '#E2536B', name: '판 글' }),
      NAME(T, sx + 2, sy + sh * 0.53, sw - 4, sh * 0.44, 6.8, { color: '#2B3F86' })], '남녀 라차 졸업 토퍼')]; });

  /* 5. 품·단 승급 축하 — 금 「축」 메달 + 빨강 줄 검정 리본(품띠 느낌) + 리본 위에 선 발차기 라차 (12×9cm) */
  add('tp-promo-poom', 'topper-cake', 120, 90, '승품·승단 축하', '축하', '', '승품 승단 축하 품 단 검은띠 검정띠 품띠 유단자 승급 심사 합격 축하 발차기 리본', uid => { const { T, I, P } = H(uid);
    const [rc, rs] = RACHA(I, uid, 'tp-kick', 64, 3, 56);
    const [pc, pf] = PLATE(I, uid, [{ prims: scallop(29, 31, 18.5, 16, 3.9), fill: ['#F7E3A4', '#D6A84B'], deco: `<circle cx="29" cy="31" r="15.6" fill="none" stroke="#FFF4D2" stroke-width="0.45"/>` }, CROWN(29, -2, 22, 15.5),
      ...ribbon(18, 57, 84, 23, 9, 3, ['#34343F', '#141419'], ['#1D1D24', '#0B0B0E'], `<rect x="0" y="76.4" width="120" height="1.3" fill="#C8323C"/>` + spark(25, 63.5, 1.2, '#E2BE68') + spark(95, 63.5, 1.0, '#E2BE68'), `<rect x="0" y="79.4" width="120" height="1.3" fill="#A0262F"/>`)], { name: '메달·리본 판' });
    return [P([rc, pc, pf,
      FT(T, '축', 14, 16, 30, 30, 19, { font: 'Bagel Fat One', weight: 400, color: '#7A4A12', name: '축' }),
      FT(T, '승품 축하해!', 22, 58.2, 70, 9.5, 8.2, { font: 'Bagel Fat One', weight: 400, color: WHITE, name: '제목 (승품·승단 고치기)' }),
      NAME(T, 24, 66.6, 66, 11.2, 9.6, { color: '#F3D98E' }),
      rs], '승품 축하 토퍼')]; });

  /* 6. 띠 승급 축하 — 이름이 새겨진 띠(매듭) + 트로피 라차 (12×10.4cm) */
  add('tp-belt-trophy', 'topper-cake', 120, 104, '띠 승급 축하', '축하', '', '승급 축하 띠 노란띠 초록띠 파란띠 빨간띠 품띠 승급심사 합격 트로피 이름 띠 매듭', uid => { const { T, I, S, P } = H(uid);
    const [rc, rs] = RACHA(I, uid, 'tp-trophy', 3, 3, 84), g = uid(), BELT = '#F2C230', KNOT = '#DDA915';
    const [pc, pf] = PLATE(I, uid, [BALLOONS(97, 12, 6, ['#FF5A5F', '#3A86FF', '#FFD23F']), { prims: [['r', 36.6, 28.6, 76.8, 68.8, 13.4]], fill: ['#FFF8E1', '#FFE9B0'], deco: dots([[46, 35, 1.0, '#F5A0B5'], [106, 36, 1.2, '#8FCBEA'], [110, 92, 0.9, '#F5A0B5'], [44, 92, 1.0, '#8FCBEA']]) + spark(101, 34, 1.7, '#F2C230') + spark(49, 89, 1.3, '#F2C230') }], { name: '네모 판' });
    return [P([rc, pc, pf,
      FT(T, '승급을', 40, 31, 72, 11, 7, { font: 'Jua', weight: 400, color: '#B7791F', name: '띠 이름 (고치기)' }),
      FT(T, '축하해!', 40, 42, 72, 18, 13.5, { font: 'Bagel Fat One', weight: 400, color: '#E2536B', name: '제목' }),
      S('rect', 36.6, 64, 76.8, 13, { fill: BELT, name: '띠 (색 바꾸기)', group: g }),
      S('line', 37.5, 64.9, 60, 0.8, { stroke: '#ffffff', strokeW: 0.3, dash: '1 0.8', opacity: 0.75, name: '띠 박음질', group: g }),
      S('line', 37.5, 75.3, 60, 0.8, { stroke: '#ffffff', strokeW: 0.3, dash: '1 0.8', opacity: 0.75, name: '띠 박음질', group: g }),
      S('rect', 99.6, 77.5, 3.8, 11, { fill: BELT, rot: 16, name: '띠 끝 (색 바꾸기)', group: g }),
      S('rect', 104.4, 77.5, 3.8, 11, { fill: BELT, rot: -12, name: '띠 끝 (색 바꾸기)', group: g }),
      S('rect', 98.4, 61.6, 10, 17.8, { fill: KNOT, radius: 1.8, name: '띠 매듭 (색 바꾸기)', group: g }),
      NAME(T, 40, 64, 56, 13, 10, { color: '#5B3A12', name: '이름 — 띠에 새긴 이름 ({이름})' }),
      LOGO(I, 70, 85.5, 4),
      rs], '띠 승급 토퍼')]; });

  /* 7. 꽃다발 토퍼 — 분홍 물결 원 안에 학사모 라차 (10×10cm) */
  add('tp-bq-pink', 'topper-bq', 100, 100, '졸업 분홍 꽃', '축하', '유아', '꽃다발 토퍼 졸업 축하 분홍 꽃 모양 동그라미 원형 유치부 학사모', uid => { const { T, I, P } = H(uid);
    const rh = 45, rw = RW('tp-hello-grad', rh), [rc, rs] = RACHA(I, uid, 'tp-hello-grad', f2(50 - rw / 2 - 1), 9, rh);
    const [pc, pf] = PLATE(I, uid, [{ prims: scallop(50, 50, 38.5, 24, 5.4), fill: ['#FFE6EC', '#FFC4D2'], deco: `<circle cx="50" cy="50" r="35" fill="none" stroke="#ffffff" stroke-width="0.5" stroke-dasharray="1.2 1.1"/>` + dots([[22, 34, 1.1, '#ffffff'], [78, 30, 1.3, '#ffffff'], [83, 62, 0.9, '#FFE08A'], [17, 62, 1.0, '#FFE08A']]) + spark(73, 19, 1.8, '#ffffff') + spark(26, 22, 1.4, '#ffffff') }], { name: '꽃 모양 판' });
    return [P([rc, pc, pf, rs,
      FT(T, '졸업 축하해!', 16, 55, 68, 12, 9.2, { font: 'Bagel Fat One', weight: 400, color: '#D9466A', name: '제목' }),
      NAME(T, 22, 67.5, 56, 10, 7, { color: '#7A3B4C' }),
      LOGO(I, 50, 80, 3.3)], '꽃다발 분홍 토퍼')]; });

  /* 8. 꽃다발 토퍼 — 빨강 하트 + 하트 오목한 곳에 앉은 학사모 라차 (10×9.6cm) */
  add('tp-bq-heart', 'topper-bq', 100, 96, '졸업 하트', '축하', '', '꽃다발 토퍼 졸업 축하 하트 사랑 빨강 사랑하는 학사모', uid => { const { T, I, P } = H(uid);
    const rh = 38, rw = RW('tp-hello-grad', rh), [rc, rs] = RACHA(I, uid, 'tp-hello-grad', f2(50 - rw / 2 - 0.5), 3, rh);
    const [pc, pf] = PLATE(I, uid, [{ prims: heart(50, 88.3, 42.8), fill: ['#FF8DA3', '#E9516F'], deco: spark(21, 41, 1.5, '#FFE3EA') + spark(81, 39, 1.8, '#FFE3EA') + dots([[28, 52, 0.9, '#FFE3EA'], [74, 54, 0.8, '#FFE3EA']]) }], { name: '하트 판' });
    return [P([rc, pc, pf,
      FT(T, '사랑하는', 25, 40.5, 50, 7, 4.6, { font: 'Jua', weight: 400, color: '#FFE3EA', name: '한 줄' }),
      NAME(T, 24, 47.5, 52, 10.5, 8, { color: WHITE }),
      FT(T, '졸업 축하해', 22, 58.5, 56, 10, 7.4, { font: 'Bagel Fat One', weight: 400, color: '#FFF3C4', name: '제목' }),
      LOGO(I, 50, 72, 2.8, true),
      rs], '꽃다발 하트 토퍼')]; });

  /* 9. 픽 토퍼 — 하늘 물결 원 이름 픽 (6×6cm, 메일머지로 A4에 여러 명) */
  add('tp-pick-grad', 'topper-pick', 60, 60, '졸업 이름 픽', '축하', '유아', '픽 토퍼 컵케이크 컵케익 선물 이름 픽 미니 졸업 축하 하늘 메일머지 반 전체 여러 명', uid => { const { T, I, P } = H(uid);
    const rh = 25, rw = RW('tp-hello-grad', rh), [rc, rs] = RACHA(I, uid, 'tp-hello-grad', f2(30 - rw / 2 - 0.4), 4.5, rh);
    const [pc, pf] = PLATE(I, uid, [{ prims: scallop(30, 30, 21, 18, 3.9), fill: ['#E2F2FF', '#B9DDF8'], deco: spark(45, 15, 1.1, '#ffffff') + spark(14, 22, 0.9, '#ffffff') + dots([[47, 40, 0.6, '#FFD36E'], [12, 41, 0.6, '#FF9DB4']]) }], { name: '물결 원 판', b: 1.8 });
    return [P([rc, pc, pf, rs,
      NAME(T, 11, 30.5, 38, 9, 6.4, { color: '#2F4F9A' }),
      FT(T, '졸업 축하해', 13, 39.5, 34, 7, 4.3, { font: 'Bagel Fat One', weight: 400, color: '#E2536B', name: '제목' })], '졸업 이름 픽')]; });

  /* 10. 픽 토퍼 — 만세 라차 + 노랑 원 「승급 축하!」 (6×6cm) */
  add('tp-pick-promo', 'topper-pick', 60, 60, '승급 축하 픽', '축하', '', '픽 토퍼 컵케이크 선물 미니 승급 축하 승급심사 합격 만세 노랑 메일머지 여러 명', uid => { const { T, I, P } = H(uid);
    const rh = 31, rw = RW('tp-victory', rh), [rc, rs] = RACHA(I, uid, 'tp-victory', f2(30 - rw / 2), 3, rh);
    const [pc, pf] = PLATE(I, uid, [{ prims: [['c', 30, 38.5, 16]], fill: ['#FFF1B8', '#FFD45E'], deco: `<circle cx="30" cy="38.5" r="13.8" fill="none" stroke="#ffffff" stroke-width="0.35" stroke-dasharray="0.9 0.8"/>` }], { name: '동그라미 판', b: 2 });
    return [P([rc, pc, pf, rs,
      FT(T, '승급 축하!', 15, 35, 30, 8, 5.2, { font: 'Bagel Fat One', weight: 400, color: '#D9466A', name: '제목' }),
      NAME(T, 16, 43, 28, 8, 5.4, { color: '#6B4A12' })], '승급 축하 픽')]; });

  /* ===== 글자 토퍼 (12/9 관장님 견본 두 장 — 큰 글씨 줄을 따라 오린 모양) =====
     판 = 줄마다 둥근 띠(흰색)를 합친 모양 → 흰 테가 줄 모양을 따라 울퉁불퉁 이어짐. 글은 그 위에 따로(고치기 쉽게).
     기울인 토퍼는 판·글을 같은 각도로 돌림(글은 상자째 rot). 태극·띠·별·잎은 판의 한 조각이라 둘레 칼선에 함께 들어감 */
  /* 글꼴 (12/9 관장님 「견본 토퍼 글꼴과 최대한 비슷하게」): 견본 1 붓 손글씨 → 을지로 10년후체, 견본 2 둥글고 굵은 글씨 → 카페24 써라운드 */
  const JAL = 'YeogiOttaeJalnan', BRUSH = 'Euljiro10YearsLater', ROUND = 'Cafe24Surround';
  const ROT = (a, px, py) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return (x, y) => [px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c]; };
  /* 둥근 네모(돌린) → 다각형 */
  const RR = (R, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); const pts = [], cs = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]];
    cs.forEach(([cx, cy, a0]) => { for (let i = 0; i <= 6; i++) { const a = (a0 + i * 15) * Math.PI / 180; pts.push(R(cx + r * Math.cos(a), cy + r * Math.sin(a))); } }); return ['p', pts]; };
  const STAR = (cx, cy, Rr, a0) => ['p', Array.from({ length: 10 }, (_, i) => { const a = ((a0 || 0) - 90 + i * 36) * Math.PI / 180, r = i % 2 ? Rr * 0.46 : Rr; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; })];
  /* 잎(양 끝 뾰족) — 가운데 cx,cy, 길이 L, 폭 W, 각도 a */
  const LEAF = (cx, cy, L, W, a) => { const R = ROT(a, cx, cy), pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(R(cx - L / 2 + L * t, cy - W / 2 * Math.sin(Math.PI * t))); } for (let i = 7; i >= 1; i--) { const t = i / 8; pts.push(R(cx - L / 2 + L * t, cy + W / 2 * Math.sin(Math.PI * t))); } return ['p', pts]; };
  /* 태극: 빨강 원 + 파랑 아래쪽(빨강 머리 왼쪽 위, 파랑 머리 오른쪽 아래 — 국기처럼 비스듬히) */
  const TAEGEUK = (cx, cy, r) => ({ prims: [['c', cx, cy, r]], fill: '#CD2E3A', deco: `<path transform="translate(${f2(cx)} ${f2(cy)}) rotate(33.7)" d="M${-r} 0A${r / 2} ${r / 2} 0 0 0 0 0A${r / 2} ${r / 2} 0 0 1 ${r} 0A${r} ${r} 0 0 1 ${-r} 0Z" fill="#0047A0"/>` });
  /* 검은띠: 태극 뒤를 가로지르는 띠 + 왼쪽 아래로 늘어진 두 끝 (cx, cy, r = 태극) */
  const BELT = (cx, cy, r) => { const y = cy + r * 0.55; return [['p', [[cx - r - 4.5, y + 1.6], [cx + r + 3.5, y - 1.4], [cx + r + 4.1, y + 3.2], [cx - r - 3.9, y + 6.2]]],
    ['p', [[cx - r * 0.95, y + 4.6], [cx - r * 0.42, y + 4.2], [cx - r * 1.45, y + 16], [cx - r * 2.0, y + 14.4]]], ['p', [[cx - r * 0.32, y + 4.1], [cx + r * 0.1, y + 3.8], [cx - r * 0.55, y + 17], [cx - r * 1.05, y + 16.3]]]]; };
  const GOLD = ['#FFE9A0', '#D9A43A'], GOLDT = ['#F4D27A', '#C08A26'];
  /* 금 잎 가지(3잎) */
  const SPRIG = (x, y, s, a) => { const R = ROT(a, x, y); return [0, 1, 2].map(i => { const [lx, ly] = R(x + i * s * 0.9, y - i * s * 0.25); return LEAF(lx, ly, s * 1.25, s * 0.5, a - 50 + i * 8); }).concat([0, 1].map(i => { const [lx, ly] = R(x + (i + 0.5) * s * 0.9, y + s * 0.35); return LEAF(lx, ly, s * 1.1, s * 0.45, a + 40); })); };
  /* 돌린 글 상자: 상자 가운데를 돌려 놓고 상자째 rot */
  const RT = (T, R, a, text, x, y, w, h, em, st) => { const [cx, cy] = R(x + w / 2, y + h / 2), e = FT(T, text, f2(cx - w / 2), f2(cy - h / 2), w, h, em, st); e.rot = a; return e; };
  /* 줄 띠 판: 줄마다 [x, y, w, h] → 흰 둥근 띠 */
  const LINES = (R, rows) => ({ prims: rows.map(([x, y, w, h]) => RR(R, x, y, w, h, h * 0.42)), fill: WHITE });
  const INK = '#1B1B1F', CREDIT = '나라차태권도장 지도진 일동';
  /* 12/09 관장님 「배경 여백이 너무 커 보여 — 글자·그림이 꽉 차게」: 모든 토퍼는 판·라차(그림·도형) 바깥 둘레 + 1.5mm로 종이 크기를 맞춤(아래 TIGHT) */
  const addFit = (id, fmt, name, occasion, age, kw, build) => add(id, fmt, 100, 100, name, occasion, age, kw, build);
  /* 11. 글자 토퍼 — 「나라차 태권도 졸업을 축하해!」 + 금빛 띠 + 태극·금 잎 + 엄지 학사모 라차 (관장님 견본 1) */
  addFit('tp-letter-grad', 'topper-cake', '글자 토퍼 졸업 축하 (태극·금 띠)', '축하', '', '글자 토퍼 레터링 글씨 모양 졸업 축하 졸업식 초등 태극 금색 금 띠 지도진 일동 작은 띠에서 큰 세상으로 견본', uid => { const { T, I, P } = H(uid);
    const a = 0 /* 12/09 반듯하게 — 견본 사진만 기울어 찍혔고 실제 토퍼는 반듯함 (관장님) */, R = ROT(a, 58, 50);
    const [rc, rs] = RACHA(I, uid, 'tp-thumb-grad', 85, 3, 46);
    const [pc, pf] = PLATE(I, uid, [
      { prims: SPRIG(...R(9, 12.5), 4.2, -35), fill: GOLDT },
      { prims: [STAR(...R(107, 62), 4.2, 8), STAR(...R(10.5, 67), 3.4, -10), STAR(...R(101, 85), 3, 12)], fill: GOLD },
      LINES(R, [[27, 14.5, 44, 17], [35, 30.5, 44, 17], [13, 46, 92, 18], [31, 75, 66, 8.5]]),
      { prims: [RR(R, 13, 63, 96, 12.5, 6)], fill: GOLD, deco: spark(...R(18, 66.5), 1.3, '#FFFFFF') + spark(...R(105, 71.5), 1.1, '#FFFFFF') + dots([R(24, 72), R(99, 66)].map(([x, y]) => [f2(x), f2(y), 0.55, '#FFF6D0'])) },
      TAEGEUK(...R(14.5, 26.5), 8.6)], { name: '글자 판' });
    return [P([rc, pc, pf,
      RT(T, R, a, '나라차', 24, 14, 50, 18, 15.5, { font: BRUSH, weight: 400, color: INK, name: '첫째 줄' }),
      RT(T, R, a, '태권도', 32, 30, 50, 18, 15.5, { font: BRUSH, weight: 400, color: INK, name: '둘째 줄' }),
      RT(T, R, a, '졸업을 축하해!', 13, 46, 92, 18, 14.5, { font: BRUSH, weight: 400, color: INK, name: '셋째 줄' }),
      RT(T, R, a, '작은 띠에서 큰 세상으로!', 16, 63.2, 90, 12, 7.4, { font: BRUSH, weight: 400, color: INK, name: '금 띠 글' }),
      RT(T, R, a, CREDIT, 33, 75, 62, 8.5, 4.7, { font: ROUND, weight: 400, color: '#333338', name: '보내는 곳' }),
      rs], '글자 토퍼 졸업')]; });

  /* 12. 이름 글자 토퍼 — 학교 · 큰 이름 · 「검은띠의 기상으로 더 넓은 세상을 향해!」 · 검정 띠 + 만세 학사모 라차·폭죽 (관장님 견본 2) */
  addFit('tp-letter-name', 'topper-cake', '이름 글자 토퍼 (검은띠·폭죽)', '축하', '', '글자 토퍼 레터링 이름 크게 졸업 축하 초등학교 학교 검은띠 검정띠 유단자 기상 폭죽 만세 태극 지도진 일동 견본 메일머지', uid => { const { T, I, P } = H(uid);
    const R = (x, y) => [x, y], [rc, rs] = RACHA(I, uid, 'tp-victory-grad', 78, 27, 63);
    const cone = [[96, 22], [84, 13.5], [104, 6.5]].map(p => p), fw = [[103, 4], [109, 9], [113, 3.5]];
    const [pc, pf] = PLATE(I, uid, [
      { prims: BELT(9.5, 25, 8.4), fill: '#1C1C20', deco: `<path d="M-2.6 32 L21.4 29" stroke="#3A3A44" stroke-width="0.35"/>` },
      TAEGEUK(9.5, 25, 8.4),
      { prims: [STAR(3, 58, 3.4, -8), STAR(83, 14, 2.7, 10), STAR(85.5, 54.5, 2.6, 0)], fill: GOLD },
      LINES(R, [[17, 4.5, 62, 12], [25, 15, 58, 22], [10, 37, 72, 11], [10, 47.5, 75, 11], [14, 73.5, 64, 9]]),
      { prims: [['p', cone], ...fw.map(([x, y]) => ['c', x, y, 2.2])], fill: ['#FF6B5E', '#E23C3C'], deco: `<path d="M88 14.7 L99.5 9.8 M91 17 L101 11.5 M93.6 19.4 L102.4 13.6" stroke="#FFD43B" stroke-width="1.1"/>` + dots([[103, 4, 1.2, '#FFD43B'], [109, 9, 1.1, '#3DB2FF'], [113, 3.5, 1.1, '#5BD17A']]) },
      { prims: [['r', 8, 59.5, 76, 12, 2.2]], fill: '#17171B' }], { name: '글자 판' });
    const strip = FT(T, '자랑스러운 나라차 검은띠!', 10, 59.5, 72, 12, 6.6, { font: ROUND, weight: 400, color: WHITE, name: '검정 띠 글' });
    strip.html = '자랑스러운 <span style="color:#FFD43B">나라차 검은띠!</span>'; strip.htmlFor = strip.text;
    return [P([rc, pc, pf,
      FT(T, '○○초등학교', 18, 4.5, 60, 12, 8, { font: ROUND, weight: 400, color: '#2D8A3E', name: '학교 이름 (고치기)' }),
      Object.assign(NAME(T, 26, 15, 56, 22, 19, { font: ROUND, color: '#1E6B35' }), { strokeW: 0 }),
      FT(T, '검은띠의 기상으로', 11, 37, 70, 11, 8.2, { font: ROUND, weight: 400, color: INK, name: '둘째 줄' }),
      FT(T, '더 넓은 세상을 향해!', 11, 47.5, 73, 11, 8.2, { font: ROUND, weight: 400, color: INK, name: '셋째 줄' }),
      strip,
      FT(T, CREDIT, 15, 73.5, 62, 9, 4.8, { font: ROUND, weight: 400, color: '#333338', name: '보내는 곳' }),
      rs], '이름 글자 토퍼')]; });

  /* 13. 유치부 이름 글자 토퍼 — 큰 이름 · 「유치부 졸업 축하해!」 · 하늘 띠 「이제 멋진 초등학생!」 + 인사 학사모 라차 */
  addFit('tp-letter-kinder', 'topper-cake', '유치부 이름 글자 토퍼', '축하', '유아', '글자 토퍼 레터링 이름 크게 유치부 졸업 축하 유아 어린이 초등학생 입학 하늘 파스텔 하트 별 메일머지', uid => { const { T, I, P } = H(uid);
    const a = 0 /* 12/09 반듯하게 — 견본 사진만 기울어 찍혔고 실제 토퍼는 반듯함 (관장님) */, R = ROT(a, 50, 45), [rc, rs] = RACHA(I, uid, 'tp-hello-grad', 81, 33, 52);
    const [pc, pf] = PLATE(I, uid, [
      BALLOONS(...R(87, 9), 5.4, ['#FF9DB4', '#7CC4F2', '#FFD95E']),
      { prims: [STAR(...R(7, 14), 4, -12), STAR(...R(84, 9), 3.2, 8)], fill: ['#FFE48A', '#F7B733'] },
      { prims: heart(...R(5, 54), 6.4), fill: ['#FF9DB4', '#EF6A8A'] },
      LINES(R, [[14, 6, 64, 22], [6, 28, 78, 15], [19, 63, 58, 8.5]]),
      { prims: [RR(R, 6, 45, 80, 13, 6.5)], fill: ['#BFE3FF', '#7CC0F2'], deco: spark(...R(11, 48.5), 1.2, '#FFFFFF') + spark(...R(81, 54.5), 1.0, '#FFFFFF') }], { name: '글자 판' });
    return [P([rc, pc, pf,
      Object.assign(RT(T, R, a, '{이름}', 16, 6, 60, 22, 18, { font: ROUND, weight: 400, color: '#E2536B', name: '이름 — {이름} 자리 (이름을 바로 쳐 넣거나 메일머지)' })),
      RT(T, R, a, '유치부 졸업 축하해!', 7, 28, 76, 15, 10, { font: ROUND, weight: 400, color: '#24366E', name: '둘째 줄' }),
      RT(T, R, a, '이제 멋진 초등학생!', 9, 45, 74, 13, 7.6, { font: ROUND, weight: 400, color: '#1D3E7A', name: '하늘 띠 글' }),
      RT(T, R, a, CREDIT, 21, 63, 54, 8.5, 4.5, { font: ROUND, weight: 400, color: '#333338', name: '보내는 곳' }),
      rs], '유치부 이름 글자 토퍼')]; });

  /* 14. 승품 이름 글자 토퍼 — 큰 이름 · 「1품 합격을 축하해!」 · 빨강 띠 「검은띠의 첫걸음!」 + 태극·검은띠 + 트로피 라차 */
  addFit('tp-letter-poom', 'topper-cake', '승품·승단 이름 글자 토퍼', '축하', '', '글자 토퍼 레터링 이름 크게 승품 승단 합격 축하 1품 1단 품띠 검은띠 유단자 첫걸음 태극 트로피 메일머지', uid => { const { T, I, P } = H(uid);
    const R = (x, y) => [x, y], [rc, rs] = RACHA(I, uid, 'tp-trophy', 80, 20, 64);
    const [pc, pf] = PLATE(I, uid, [
      { prims: BELT(10, 18.5, 8.4), fill: '#1C1C20' },
      TAEGEUK(10, 18.5, 8.4),
      { prims: [STAR(85, 9, 3.2, 8), STAR(6, 52, 3, -10)], fill: GOLD },
      LINES(R, [[24, 4, 58, 24], [9, 28, 74, 15], [18, 70, 62, 9]]),
      { prims: [['r', 9, 44.5, 74, 13, 6.5]], fill: ['#E5484D', '#B8262C'], deco: spark(15, 48, 1.2, '#FFE3E3') + spark(77, 54, 1.0, '#FFE3E3') },
      { prims: [['r', 14, 58, 64, 12, 2]], fill: '#17171B' }], { name: '글자 판' });
    return [P([rc, pc, pf,
      Object.assign(NAME(T, 25, 4, 56, 24, 18, { font: ROUND, color: '#1E2B5A' })),
      FT(T, '1품 합격을 축하해!', 12, 28, 70, 15, 9.6, { font: ROUND, weight: 400, color: INK, name: '둘째 줄 (품·단 고치기)' }),
      FT(T, '검은띠의 첫걸음!', 11, 44.5, 70, 13, 7.6, { font: ROUND, weight: 400, color: WHITE, name: '빨강 띠 글' }),
      FT(T, '이제 나도 검은띠!', 16, 58, 60, 12, 6.4, { font: ROUND, weight: 400, color: '#FFD43B', name: '검정 띠 글' }),
      FT(T, CREDIT, 19, 70, 60, 9, 4.6, { font: ROUND, weight: 400, color: '#333338', name: '보내는 곳' }),
      rs], '승품 이름 글자 토퍼')]; });


  /* ===== 12/9 인기 「태권도 토퍼」 모양 6종 (검색 참고: 태권소년 ○○○ 레벨업 · 우리 아들 최고 · 월계수 1등 · 얍! 말풍선 · 태권소녀 · 승급 붓글씨) =====
     색 글자 + 검은 외곽선(글자 외곽선 기능) + 흰 판 — 아크릴 토퍼처럼. 「태권소년」은 글자마다 색(부분 서식) */
  /* 글씨 겉선: 글자 밖으로만 두르는 둘째 윤곽(st2W, mm) — -webkit-text-stroke는 그림으로 뽑을 때 글자 안쪽까지 먹어 글씨가 가늘어짐 */
  const OUT = (c, w) => ({ st2W: f2((w == null ? 2.6 : w) * 0.18), st2C: c || INK });
  const RAINBOW = (txt, cols) => [...txt].map((ch, i) => `<span style="color:${cols[i % cols.length]}">${ch}</span>`).join('');
  const RB = ['#FF5A5F', '#FFB020', '#2EB872', '#3A86FF'], RBP = ['#FF6FA5', '#B56BFF', '#FF9F43', '#FF5A8A'];
  const RICH = (e, html) => { e.html = html; e.htmlFor = e.text; return e; };
  /* 월계수: 가운데 (cx, cy) 반지름 R, a0~a1도 사이로 잎 */
  const LAUREL = (cx, cy, R, a0, a1, n, L, Wd) => { const out = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, r = a * Math.PI / 180, x = cx + R * Math.cos(r), y = cy + R * Math.sin(r), tang = a + 90;
    out.push(LEAF(x + Math.cos(r) * 2.2, y + Math.sin(r) * 2.2, L, Wd, tang + (a1 > a0 ? -38 : 38)), LEAF(x - Math.cos(r) * 2.2, y - Math.sin(r) * 2.2, L, Wd, tang + (a1 > a0 ? 38 : -38))); } return out; };
  const BUBBLE = (cx, cy, r, tx, ty) => [['c', cx, cy, r], ['p', [[cx + (tx - cx) * 0.35 - 2.4, cy + (ty - cy) * 0.35], [tx, ty], [cx + (tx - cx) * 0.35 + 2.4, cy + (ty - cy) * 0.35 - 1.6]]]];

  /* 15. 태권소년 {이름} 레벨업! 승급 축하해 — 발차기 라차 + 검정 리본 */
  addFit('tp-ltr-levelup', 'topper-cake', '태권소년 레벨업 승급 축하', '축하', '', '글자 토퍼 레터링 태권소년 레벨업 승급 축하 승급심사 응원 발차기 리본 별 아크릴 인기 메일머지', uid => { const { T, I, P } = H(uid);
    const [rc, rs] = RACHA(I, uid, 'tp-kick', 43, 1, 40);
    const [pc, pf] = PLATE(I, uid, [
      POPPER(36, 41, 8, -38), BALLOONS(80, 14, 6.6, ['#3A86FF', '#FF5A5F', '#FFD23F']),
      LINES((x, y) => [x, y], [[30, 40, 60, 15], [13, 54, 94, 22]]),
      ...ribbon(18, 76.5, 84, 13, 8, 2.5, ['#34343D', '#121216'], ['#1D1D22', '#060608'], spark(24, 82.8, 1.2, '#FFD43B') + spark(96, 82.8, 1.0, '#FFD43B'))], { name: '글자 판' });
    return [P([rc, pc, pf,
      RICH(FT(T, '태권소년', 31, 40, 58, 15, 11.5, Object.assign({ font: ROUND, weight: 400, color: RB[0], name: '태권소년 (글자마다 색)' }, OUT(null, 2.4))), RAINBOW('태권소년', RB)),
      NAME(T, 14, 54, 92, 22, 19, Object.assign({ font: ROUND, color: '#2550C8' }, OUT(null, 3))),
      FT(T, '레벨업! 승급 축하해', 21, 76.5, 78, 13, 7.6, { font: ROUND, weight: 400, color: '#FFD43B', name: '리본 글' }),
      rs], '태권소년 레벨업 토퍼')]; });

  /* 16. 우리 {이름} 최고! 너무 멋져! 너의 도전을 응원해 — 엄지 라차 + 하트 「사랑해」 */
  addFit('tp-ltr-cheer', 'topper-cake', '우리 아이 최고 응원', '축하', '', '글자 토퍼 레터링 우리 아들 최고 우리 딸 너무 멋져 도전 응원 사랑해 하트 엄지 승급 승품 심사 대회 응원 아크릴 인기 메일머지', uid => { const { T, I, P } = H(uid);
    const [rc, rs] = RACHA(I, uid, 'tp-thumb', 86, 12, 50);
    const [pc, pf] = PLATE(I, uid, [
      { prims: [STAR(84, 6, 3.6, 8), STAR(5, 36, 3, -10), STAR(85, 49, 2.8, 0)], fill: GOLD },
      LINES((x, y) => [x, y], [[10, 5, 72, 13], [4, 18, 86, 23], [16, 41, 72, 12]]),
      { prims: heart(50, 73, 11), fill: ['#FF7A8C', '#E43D55'], deco: spark(44, 58.5, 1.0, '#FFE3E8') }], { name: '글자 판' });
    return [P([rc, pc, pf,
      FT(T, '우리 {이름} 최고!', 11, 5, 70, 13, 9, Object.assign({ font: ROUND, weight: 400, color: '#3A86FF', name: '첫 줄 — {이름} (「우리 아들」로 고쳐도 됨)' }, OUT(null, 2.2))),
      FT(T, '너무 멋져!', 5, 18, 84, 23, 20, Object.assign({ font: ROUND, weight: 400, color: '#FF5A5F', name: '가운데 큰 글' }, OUT(null, 3.2))),
      FT(T, '너의 도전을 응원해', 17, 41, 70, 12, 8, Object.assign({ font: ROUND, weight: 400, color: '#2EB872', name: '셋째 줄' }, OUT(null, 2))),
      FT(T, '사랑해', 40.5, 58.5, 19, 8, 4.6, { font: ROUND, weight: 400, color: WHITE, name: '하트 글' }),
      rs], '우리 아이 최고 토퍼')]; });

  /* 17. 월계수 — 「1등 가는 거야!」 · 레벨UP · 태권소년 {이름} · 승급심사 화이팅!! + 만세 라차 */
  addFit('tp-ltr-laurel', 'topper-cake', '월계수 승급심사 화이팅', '축하', '', '글자 토퍼 레터링 월계수 잎 1등 레벨업 태권소년 승급심사 화이팅 응원 만세 대회 아크릴 인기 메일머지', uid => { const { T, I, P } = H(uid);
    const [rc, rs] = RACHA(I, uid, 'tp-victory', 90, 2, 38);
    const [pc, pf] = PLATE(I, uid, [
      { prims: [...LAUREL(55, 44, 41, 112, 240, 11, 9.4, 3.8), ...LAUREL(55, 44, 41, 68, -60, 11, 9.4, 3.8)], fill: ['#8FD47F', '#3E9A4C'] },
      Object.assign(LINES((x, y) => [x, y], [[28, 5, 54, 11], [32, 16, 46, 14], [18, 30, 74, 22], [24, 52, 62, 13]]), { prims: [['c', 55, 44, 38.5], ...LINES((x, y) => [x, y], [[28, 5, 54, 11]]).prims] }),
      { prims: [['r', 9, 14, 25, 9, 4.5]], fill: ['#FF6B6B', '#E03A3A'] }], { name: '글자 판' });
    return [P([rc, pc, pf,
      FT(T, '1등 가는 거야!', 29, 5, 46, 11, 6.6, Object.assign({ font: ROUND, weight: 400, color: '#1E2B5A', name: '첫 줄' }, OUT(WHITE, 0))),
      FT(T, '레벨UP', 10, 14, 23, 9, 4.6, { font: ROUND, weight: 400, color: WHITE, name: '빨강 딱지' }),
      RICH(FT(T, '태권소년', 33, 16, 44, 14, 10, Object.assign({ font: ROUND, weight: 400, color: RB[0], name: '태권소년 (글자마다 색)' }, OUT(null, 2.2))), RAINBOW('태권소년', RB)),
      NAME(T, 19, 30, 72, 22, 18, Object.assign({ font: ROUND, color: '#1E2B5A' }, OUT('#FFD43B', 0))),
      FT(T, '승급심사 화이팅!!', 25, 52, 60, 13, 8, Object.assign({ font: ROUND, weight: 400, color: '#E23C3C', name: '넷째 줄' }, OUT(null, 1.8))),
      rs], '월계수 승급 토퍼')]; });

  /* 18. 「얍!」 말풍선 — 발차기 라차 + 태권소년 {이름} 승급 축하해 (기울임) */
  addFit('tp-ltr-yap', 'topper-cake', '얍! 태권소년 승급 축하', '축하', '', '글자 토퍼 레터링 얍 말풍선 기합 태권소년 승급 축하 발차기 태극 별 아크릴 인기 메일머지', uid => { const { T, I, P } = H(uid);
    const a = 0 /* 12/09 반듯하게 — 견본 사진만 기울어 찍혔고 실제 토퍼는 반듯함 (관장님) */, R = ROT(a, 45, 55), [rc, rs] = RACHA(I, uid, 'tp-kick', 58, 6, 38);
    const [pc, pf] = PLATE(I, uid, [
      { prims: BUBBLE(44, 21, 9.5, 57, 29), fill: ['#FFF8C9', '#FFE27A'] },
      TAEGEUK(...R(10, 82), 6.4),
      { prims: [STAR(...R(89, 52), 4, 10), STAR(...R(9, 40), 3.2, -8), STAR(...R(84, 77), 3, 0)], fill: GOLD },
      LINES(R, [[12, 38, 50, 14], [6, 52, 82, 22], [20, 74, 62, 15]])], { name: '글자 판' });
    return [P([rc, pc, pf,
      FT(T, '얍!', 36, 14.5, 16, 13, 9, Object.assign({ font: ROUND, weight: 400, color: '#E23C3C', name: '말풍선' }, OUT(null, 1.6))),
      RICH(RT(T, R, a, '태권소년', 13, 38, 48, 14, 10.5, Object.assign({ font: ROUND, weight: 400, color: RB[0], name: '태권소년 (글자마다 색)' }, OUT(null, 2.2))), RAINBOW('태권소년', RB)),
      Object.assign(RT(T, R, a, '{이름}', 7, 52, 80, 22, 19, Object.assign({ font: ROUND, weight: 400, color: '#2550C8', name: '이름 — {이름} 자리 (이름을 바로 쳐 넣거나 메일머지)' }, OUT(null, 3)))),
      RT(T, R, a, '승급 축하해', 21, 74, 60, 15, 11, Object.assign({ font: ROUND, weight: 400, color: '#FF7A1A', name: '셋째 줄' }, OUT(null, 2.6))),
      rs], '얍 승급 토퍼')]; });

  /* 19. 태권소녀 {이름} — 분홍·보라 · 인사 라차 · 「승품심사 화이팅! 넌 이미 최고야」 */
  addFit('tp-ltr-girl', 'topper-cake', '태권소녀 승품심사 화이팅', '축하', '', '글자 토퍼 레터링 태권소녀 여자 딸 승품심사 승급심사 화이팅 넌 이미 최고야 분홍 보라 하트 아크릴 인기 메일머지', uid => { const { T, I, P } = H(uid);
    const [rc, rs] = RACHA(I, uid, 'tp-hello', 70, 2, 38);
    const [pc, pf] = PLATE(I, uid, [
      LINES((x, y) => [x, y], [[16, 22, 52, 15], [10, 37, 88, 22], [20, 59, 70, 11]]),
      { prims: [...heart(12, 36, 6.5), ...heart(97, 61, 5.5)], fill: ['#FF9DC2', '#F0588E'] },
      { prims: [STAR(66, 22, 3.4, 8), STAR(14, 66, 3, -6)], fill: GOLD },
      ...ribbon(18, 71, 74, 12, 7, 2.2, ['#C77DFF', '#8E44D9'], ['#9B4FE0', '#6E2BB8'], spark(23, 77, 1.1, '#FFFFFF') + spark(87, 77, 1.0, '#FFFFFF'))], { name: '글자 판' });
    return [P([rc, pc, pf,
      RICH(FT(T, '태권소녀', 17, 22, 50, 15, 11, Object.assign({ font: ROUND, weight: 400, color: RBP[0], name: '태권소녀 (글자마다 색)' }, OUT('#4A1E5C', 2.4))), RAINBOW('태권소녀', RBP)),
      NAME(T, 11, 37, 86, 22, 19, Object.assign({ font: ROUND, color: '#E0457B' }, OUT('#4A1E5C', 3))),
      FT(T, '승품심사 화이팅!', 21, 59, 68, 11, 7.4, Object.assign({ font: ROUND, weight: 400, color: '#7B3FC4', name: '셋째 줄 (승품·승급 고치기)' }, OUT(WHITE, 0))),
      FT(T, '넌 이미 최고야', 21, 71, 68, 12, 6.8, { font: ROUND, weight: 400, color: WHITE, name: '리본 글' }),
      rs], '태권소녀 토퍼')]; });

  /* 20. 견본 1 모양 승급판 — 「나라차 태권도 승급을 축하해!」 붓 손글씨 + 금빛 띠 + 트로피 라차 */
  addFit('tp-letter-promo', 'topper-cake', '글자 토퍼 승급 축하 (붓글씨·빨강 띠)', '축하', '', '글자 토퍼 레터링 붓글씨 손글씨 승급 축하 승급심사 합격 태극 금색 금 띠 트로피 지도진 일동 견본', uid => { const { T, I, P } = H(uid);
    const a = 0 /* 12/09 반듯하게 — 견본 사진만 기울어 찍혔고 실제 토퍼는 반듯함 (관장님) */, R = ROT(a, 58, 50);
    const [rc, rs] = RACHA(I, uid, 'tp-trophy', 86, 4, 45);
    const [pc, pf] = PLATE(I, uid, [
      { prims: SPRIG(...R(9, 12.5), 4.2, -35), fill: GOLDT },
      { prims: [STAR(...R(107, 62), 4.2, 8), STAR(...R(10.5, 67), 3.4, -10), STAR(...R(101, 85), 3, 12)], fill: GOLD },
      LINES(R, [[27, 14.5, 44, 17], [35, 30.5, 44, 17], [13, 46, 92, 18], [31, 75, 66, 8.5]]),
      { prims: [RR(R, 13, 63, 96, 12.5, 6)], fill: ['#FFB3B3', '#E5484D'], deco: spark(...R(18, 66.5), 1.3, '#FFFFFF') + spark(...R(105, 71.5), 1.1, '#FFFFFF') },
      TAEGEUK(...R(14.5, 26.5), 8.6)], { name: '글자 판' });
    return [P([rc, pc, pf,
      RT(T, R, a, '나라차', 24, 14, 50, 18, 15.5, { font: BRUSH, weight: 400, color: INK, name: '첫째 줄' }),
      RT(T, R, a, '태권도', 32, 30, 50, 18, 15.5, { font: BRUSH, weight: 400, color: INK, name: '둘째 줄' }),
      RT(T, R, a, '승급을 축하해!', 13, 46, 92, 18, 14.5, { font: BRUSH, weight: 400, color: INK, name: '셋째 줄 (승품·승단으로 고쳐도 됨)' }),
      RT(T, R, a, '한 단계 더 높이, 더 멀리!', 16, 63.2, 90, 12, 7.4, { font: BRUSH, weight: 400, color: WHITE, name: '빨강 띠 글' }),
      RT(T, R, a, CREDIT, 33, 75, 62, 8.5, 4.7, { font: ROUND, weight: 400, color: '#333338', name: '보내는 곳' }),
      rs], '글자 토퍼 승급')]; });


  /* ==== 12/09 토퍼 장식 그림 — 관장님 「별·풍선·폭죽 등 토퍼에 많이 쓰이는 장식을 넣어 예쁘게」
     조사: 별·반짝이, 학사모, 하트, 풍선 묶음(광택 점 + 삼각 매듭 + 곡선 줄, 2~3개 겹침), 폭죽 콘(고깔에서 점·별·짧은 띠가 부채꼴로), 왕관, 리본, 월계수가 많음.
     요령: 장식은 2~3종만(글자가 주인공) · 떨어진 조각 없이 판에 닿게 · 가는 줄·작은 점은 흰 받침(스티커처럼) 안에 그려 칼선은 둥글게 한 덩어리 */
  let dk = 0;
  const MIX = (c, t) => { const n = parseInt(c.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(t >= 0 ? v + (255 - v) * t : v * (1 + t)))).toString(16).padStart(2, '0'); return '#' + f(n >> 16 & 255) + f(n >> 8 & 255) + f(n & 255); };
  const PTS = pts => pts.map(p => `${f2(p[0])},${f2(p[1])}`).join(' ');
  /* 풍선 묶음: (x, y) = 왼쪽 풍선 가운데, s = 풍선 세로 반지름, cols 3색 → 판 조각 하나(흰 받침 + 그림) */
  const BALLOONS = (x, y, s, cols) => { cols = cols || ['#FF6B7A', '#4D96FF', '#FFC93C'];
    const B = [[x, y, cols[0]], [x + 1.3 * s, y - 0.25 * s, cols[1]], [x + 0.65 * s, y + 0.5 * s, cols[2]]], tx = x + 0.62 * s, ty = y + 2.7 * s, rx = 0.8 * s;
    let str = '', body = '';
    B.forEach(([cx, cy, c], i) => { const k = 'bl' + (++dk), ky = cy + s;
      str += `<path d="M${f2(cx)} ${f2(ky + 0.15 * s)} Q${f2((cx + tx) / 2 + (i - 1) * 0.35 * s)} ${f2((ky + ty) / 2)} ${f2(tx)} ${f2(ty)}" stroke="#8C8C99" stroke-width="0.35" fill="none"/>`;
      body += `<defs><radialGradient id="${k}" cx="0.36" cy="0.3" r="0.8"><stop offset="0" stop-color="${MIX(c, 0.55)}"/><stop offset="0.55" stop-color="${c}"/><stop offset="1" stop-color="${MIX(c, -0.22)}"/></radialGradient></defs>`
        + `<polygon points="${PTS([[cx - 0.13 * s, ky + 0.2 * s], [cx + 0.13 * s, ky + 0.2 * s], [cx, ky - 0.05 * s]])}" fill="${MIX(c, -0.2)}"/>`
        + `<ellipse cx="${f2(cx)}" cy="${f2(cy)}" rx="${f2(rx)}" ry="${f2(s)}" fill="url(#${k})"/>`
        + `<ellipse cx="${f2(cx - 0.33 * rx)}" cy="${f2(cy - 0.45 * s)}" rx="${f2(0.16 * s)}" ry="${f2(0.3 * s)}" fill="#ffffff" opacity="0.75" transform="rotate(28 ${f2(cx - 0.33 * rx)} ${f2(cy - 0.45 * s)})"/>`; });
    const bow = `<polygon points="${PTS([[tx, ty], [tx - 0.32 * s, ty - 0.2 * s], [tx - 0.32 * s, ty + 0.2 * s]])}" fill="#E2363F"/><polygon points="${PTS([[tx, ty], [tx + 0.32 * s, ty - 0.2 * s], [tx + 0.32 * s, ty + 0.2 * s]])}" fill="#E2363F"/><circle cx="${f2(tx)}" cy="${f2(ty)}" r="${f2(0.09 * s)}" fill="#B81F2E"/>`;
    return { prims: [...B.map(([cx, cy]) => ['c', cx, cy, s * 1.02]), ['p', [[x - 0.3 * s, y + 0.8 * s], [x + 1.6 * s, y + 0.6 * s], [tx + 0.5 * s, ty + 0.3 * s], [tx - 0.5 * s, ty + 0.3 * s]]]], fill: WHITE, deco: str + body + bow }; };
  /* 폭죽 콘: (tx, ty) = 고깔 끝, s = 크기, a = 기울기(0 = 위로, 양수 = 오른쪽으로) */
  /* 폭죽 콘 — 전문가 검토(12/09): 이모지처럼 납작하면 라차 옆에서 덧붙인 스티커처럼 보임 → 라차처럼 진한 외곽선 + 명암 + 큰 종이 조각 */
  const POPPER = (tx, ty, s, a, cols) => { cols = cols || ['#FF5A5F', '#FFD23F']; const R = ROT(a, tx, ty), L = (x, y) => R(tx + x * s, ty + y * s), k = 'pp' + (++dk), OL = '#2B2230', ow = f2(0.07 * s);
    const cone = [L(0, 0), L(-0.55, -1.35), L(0.55, -1.35)], band = (f, g) => PTS([L(-0.55 * f, -1.35 * f), L(0.55 * f, -1.35 * f), L(0.55 * g, -1.35 * g), L(-0.55 * g, -1.35 * g)]);
    const [mx, my] = L(0, -1.35), CON = ['#FF4D5E', '#FFC928', '#3D8BFF', '#22B573', '#FF7EB6', '#9B5CFF'];
    const bits = [[-56, 0.7, 'd'], [-40, 1.05, 's'], [-24, 0.55, 'r'], [-8, 1.0, 'd'], [6, 0.66, 's'], [20, 1.08, 'r'], [34, 0.78, 'd'], [48, 1.0, 's'], [-2, 0.32, 'd'], [58, 0.6, 'r'], [-32, 0.82, 'd'], [28, 0.45, 'd']];
    let conf = '';
    bits.forEach(([ang, r, t], i) => { const q = ang * Math.PI / 180, [px, py] = L(Math.sin(q) * r, -1.4 - Math.cos(q) * r), c = CON[i % CON.length];
      if (t === 'd') conf += `<circle cx="${f2(px)}" cy="${f2(py)}" r="${f2(0.14 * s)}" fill="${c}" stroke="${OL}" stroke-width="${f2(0.04 * s)}"/>`;
      else if (t === 's') conf += `<polygon points="${PTS(STAR(px, py, 0.26 * s, ang)[1])}" fill="${c}" stroke="${OL}" stroke-width="${f2(0.04 * s)}" stroke-linejoin="round"/>`;
      else { const d = `M${f2(px - 0.2 * s)} ${f2(py + 0.1 * s)} q${f2(0.1 * s)} ${f2(-0.24 * s)} ${f2(0.2 * s)} 0 t${f2(0.2 * s)} 0`, tr = `rotate(${ang + a} ${f2(px)} ${f2(py)})`;
        conf += `<path d="${d}" stroke="${OL}" stroke-width="${f2(0.2 * s)}" fill="none" stroke-linecap="round" transform="${tr}"/><path d="${d}" stroke="${c}" stroke-width="${f2(0.12 * s)}" fill="none" stroke-linecap="round" transform="${tr}"/>`; } });
    const [h1x, h1y] = L(-0.3, -1.2), [h2x, h2y] = L(-0.05, -0.15);
    const draw = `<defs><linearGradient id="${k}" gradientUnits="userSpaceOnUse" x1="${f2(cone[1][0])}" y1="${f2(cone[1][1])}" x2="${f2(cone[2][0])}" y2="${f2(cone[2][1])}"><stop offset="0" stop-color="${MIX(cols[0], 0.25)}"/><stop offset="0.55" stop-color="${cols[0]}"/><stop offset="1" stop-color="${MIX(cols[0], -0.3)}"/></linearGradient></defs>`
      + conf + `<polygon points="${PTS(cone)}" fill="url(#${k})"/><polygon points="${band(0.3, 0.46)}" fill="${cols[1]}"/><polygon points="${band(0.66, 0.82)}" fill="${cols[1]}"/>`
      + `<line x1="${f2(h1x)}" y1="${f2(h1y)}" x2="${f2(h2x)}" y2="${f2(h2y)}" stroke="#FFFFFF" stroke-width="${f2(0.09 * s)}" stroke-linecap="round" opacity="0.55"/>`
      + `<polygon points="${PTS(cone)}" fill="none" stroke="${OL}" stroke-width="${ow}" stroke-linejoin="round"/>`
      + `<ellipse cx="${f2(mx)}" cy="${f2(my)}" rx="${f2(0.58 * s)}" ry="${f2(0.18 * s)}" fill="${MIX(cols[0], -0.45)}" stroke="${OL}" stroke-width="${ow}" transform="rotate(${a} ${f2(mx)} ${f2(my)})"/>` + spark(...L(0.05, -2.6), 0.26 * s, '#FFD23F');
    const [bx, by] = L(0, -2.2);
    return { prims: [['p', cone], ['c', bx, by, 1.2 * s]], fill: WHITE, deco: draw }; };
  /* 왕관 — 금 그라데이션 + 진한 외곽선 + 광택 + 보석 (전문가: 단색 클립아트 X) */
  const CROWN = (cx, y, w, h) => { const k = 'cr' + (++dk), body = [[cx - w / 2, y + h], [cx - w / 2, y + 0.35 * h], [cx - 0.25 * w, y + 0.62 * h], [cx, y + 0.12 * h], [cx + 0.25 * w, y + 0.62 * h], [cx + w / 2, y + 0.35 * h], [cx + w / 2, y + h]], OL = '#7A4E0E', ow = f2(0.025 * w);
    const ball = (bx, by, r) => `<circle cx="${f2(bx)}" cy="${f2(by)}" r="${f2(r)}" fill="url(#${k})" stroke="${OL}" stroke-width="${ow}"/><circle cx="${f2(bx - r * 0.35)}" cy="${f2(by - r * 0.35)}" r="${f2(r * 0.3)}" fill="#FFFBE6"/>`;
    const gem = (gx, gy, r, c) => `<circle cx="${f2(gx)}" cy="${f2(gy)}" r="${f2(r)}" fill="${c}" stroke="${OL}" stroke-width="${f2(0.6 * ow)}"/><circle cx="${f2(gx - r * 0.35)}" cy="${f2(gy - r * 0.35)}" r="${f2(r * 0.32)}" fill="#ffffff" opacity="0.8"/>`;
    return { prims: [['p', body], ['c', cx - w / 2, y + 0.35 * h, 0.08 * w], ['c', cx, y + 0.1 * h, 0.09 * w], ['c', cx + w / 2, y + 0.35 * h, 0.08 * w]], fill: WHITE,
      deco: `<defs><linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0A8"/><stop offset="0.45" stop-color="#F4C542"/><stop offset="1" stop-color="#C98A17"/></linearGradient></defs>`
        + `<polygon points="${PTS(body)}" fill="url(#${k})" stroke="${OL}" stroke-width="${ow}" stroke-linejoin="round"/>`
        + `<rect x="${f2(cx - w / 2)}" y="${f2(y + 0.72 * h)}" width="${f2(w)}" height="${f2(0.28 * h)}" fill="#D99A1E" stroke="${OL}" stroke-width="${ow}"/>`
        + `<polygon points="${PTS([[cx - 0.4 * w, y + 0.66 * h], [cx - 0.25 * w, y + 0.7 * h], [cx - 0.08 * w, y + 0.3 * h]])}" fill="#FFF6C8" opacity="0.6"/>`
        + ball(cx - w / 2, y + 0.35 * h, 0.07 * w) + ball(cx, y + 0.1 * h, 0.08 * w) + ball(cx + w / 2, y + 0.35 * h, 0.07 * w)
        + gem(cx, y + 0.86 * h, 0.075 * w, '#E2363F') + gem(cx - 0.3 * w, y + 0.86 * h, 0.055 * w, '#2F7BFF') + gem(cx + 0.3 * w, y + 0.86 * h, 0.055 * w, '#2F7BFF') }; };
  /* 작은 장식: 학사모(검정 판 + 금 술) · 졸업장 두루마리 · 홀로그램 별 — 판 조각 배열 */
  const MORTAR = (cx, cy, s, a) => { const R = ROT(a || 0, cx, cy), P2 = (x, y) => R(cx + x * s, cy + y * s);
    return [{ prims: [['p', [P2(-1.5, 0), P2(0, -0.62), P2(1.5, 0), P2(0.75, 0.32), P2(0.72, 0.95), P2(-0.72, 0.95), P2(-0.75, 0.32)]]], fill: ['#F7DE8E', '#C9952E'], b: 1.2 },
      { prims: [['p', [P2(-0.62, 0.05), P2(0.62, 0.05), P2(0.56, 0.78), P2(-0.56, 0.78)]]], fill: ['#2E2E36', '#0E0E12'] },
      { prims: [['p', [P2(-1.25, 0), P2(0, -0.48), P2(1.25, 0), P2(0, 0.48)]]], fill: ['#4A4A55', '#17171C'], deco: spark(...P2(-0.45, -0.08), 0.16 * s, '#F3D98E') },
      { prims: [['p', [P2(-0.04, -0.05), P2(0.92, 0.1), P2(0.92, 0.22), P2(-0.04, 0.07)]], ['p', [P2(0.84, 0.15), P2(1.0, 0.15), P2(1.06, 0.95), P2(0.78, 0.95)]], ['c', ...P2(0, 0), 0.12 * s]], fill: ['#F7DE8E', '#C9952E'] }]; };
  const DIPLOMA = (cx, cy, s, a) => { const R = ROT(a || 0, cx, cy), P2 = (x, y) => R(cx + x * s, cy + y * s);
    return [{ prims: [['p', [P2(-1.25, -0.42), P2(1.25, -0.42), P2(1.25, 0.42), P2(-1.25, 0.42)]], ['c', ...P2(-1.25, 0), 0.46 * s], ['c', ...P2(1.25, 0), 0.46 * s]], fill: ['#F8E6B0', '#C99A3E'],
      deco: `<circle cx="${f2(P2(-1.25, 0)[0])}" cy="${f2(P2(-1.25, 0)[1])}" r="${f2(0.22 * s)}" fill="#C9A24D"/><circle cx="${f2(P2(1.25, 0)[0])}" cy="${f2(P2(1.25, 0)[1])}" r="${f2(0.22 * s)}" fill="#C9A24D"/>`
        + `<polygon points="${PTS([P2(-0.14, -0.5), P2(0.14, -0.5), P2(0.14, 0.5), P2(-0.14, 0.5)])}" fill="#D7263D"/>` },
      { prims: [['p', [P2(-0.05, 0.3), P2(0.12, 0.3), P2(0.0, 1.0), P2(-0.28, 0.92)]], ['p', [P2(0.05, 0.3), P2(0.22, 0.3), P2(0.45, 0.92), P2(0.2, 1.0)]]], fill: '#D7263D' }]; };
  const HOLO = ['#BDF3FF', '#F7C6FF'];
  const IRIS = ['#56E0FF', '#FF86D6', '#FFE14D', '#6CFF9F', '#B494FF', '#FFAE5C'];

  /* 견본(아크릴 금 테두리 글자 토퍼) — 붓 손글씨 검정 글자 + 금 테두리 · 검정 띠에 홀로그램 글 · 학사모·졸업장·별·금 잎 · 태극 · 만세 학사모 라차 */
  addFit('tp-letter-gold', 'topper-cake', '글자 토퍼 졸업 (금 테두리·홀로그램 — 견본)', '축하', '', '글자 토퍼 레터링 이름 메일머지 붓글씨 손글씨 금 테두리 금색 홀로그램 아크릴 견본 졸업 축하 졸업식 태극 학사모 졸업장 별 작은 띠에서 큰 세상으로 지도진 일동 인기', uid => { const { T, I, P } = H(uid);
    const a = 0 /* 12/09 반듯하게 — 견본 사진만 기울어 찍혔고 실제 토퍼는 반듯함 (관장님) */, R = ROT(a, 60, 50), GOLDO = '#D9A93A';
    const [rc, rs] = RACHA(I, uid, 'tp-victory-grad', 84, -6, 44);
    const [pc, pf] = PLATE(I, uid, [
      { prims: SPRIG(...R(12, 23), 4.4, -40), fill: GOLDT },
      { prims: [STAR(...R(110, 60), 3.6, 8), STAR(...R(13, 88), 3.2, -10), STAR(...R(107, 85), 2.8, 12)], fill: GOLD },
      { prims: [STAR(...R(16, 60), 3.4, -6), STAR(...R(96, 60.5), 2.6, 10)], fill: HOLO, deco: spark(...R(16, 60), 1.0, '#FFFFFF') },
      LINES(R, [[22, 8, 52, 18], [30, 25, 52, 18], [9, 42, 104, 21], [20, 78.5, 82, 17], [27, 96, 68, 9.5]]),
      ...DIPLOMA(...R(114, 33), 5.8, a - 32),
      { prims: [RR(R, 8, 63, 106, 15, 7.5)], fill: BLK, deco: spark(...R(104, 70.5), 1.2, '#FFE9A0') },
      ...MORTAR(...R(14, 64), 5.6, a - 8),
      ...MORTAR(...R(66, 62.5), 4.4, a + 6),
      TAEGEUK(...R(12, 38), 8.6)], { name: '글자 판' });
    const BR = (txt, x, y, w, h, em, nm) => RT(T, R, a, txt, x, y, w, h, em, Object.assign({ font: BRUSH, weight: 400, color: INK, name: nm }, OUT(GOLDO, 6)));
    return [P([rc, pc, pf,
      BR('나라차', 22, 8, 52, 18, 16, '첫째 줄'),
      BR('태권도', 30, 25, 52, 18, 16, '둘째 줄'),
      BR('졸업을 축하해!', 9, 42, 104, 21, 16.5, '셋째 줄 (수료·승급으로 고쳐도 됨)'),
      RICH(RT(T, R, a, '작은띠에서 큰세상으로!', 20, 63.5, 90, 14, 9, { font: BRUSH, weight: 400, color: IRIS[0], name: '검정 띠 홀로그램 글 (글자마다 색)' }), RAINBOW('작은띠에서 큰세상으로!', IRIS)),
      BR('{이름}', 20, 78.5, 82, 17, 14, '이름 — {이름} 자리 (이름을 바로 쳐 넣거나 메일머지)'),
      RT(T, R, a, CREDIT, 28, 96, 66, 9.5, 5.2, { font: ROUND, weight: 400, color: INK, name: '보내는 곳' }),
      rs], '금 테두리 글자 토퍼')]; });

  /* ==== 12/09 견본 분위기 토퍼 3종 더 — 관장님 「지금 만든 분위기와 비슷한 토퍼 3개(색을 더 다양하게)」
     견본처럼: 붓 손글씨 검정 글자 + 색 테두리 · 진한 띠에 홀로그램(글자마다 색) 글 · {이름} 줄 · 장식 2~3종 · 라차 — 테두리·띠·장식 색만 바꿔 분위기 다양하게 (파랑 승급 · 분홍 생일 · 빨강 승품) */
  const LETTERBRUSH = (T, R, oc) => (txt, x, y, w, h, em, nm) => RT(T, R, 0, txt, x, y, w, h, em, Object.assign({ font: BRUSH, weight: 400, color: INK, name: nm }, OUT(oc, 6)));
  const HOLOTXT = (T, R, txt, x, y, w, h, em, cols, nm) => RICH(RT(T, R, 0, txt, x, y, w, h, em, { font: BRUSH, weight: 400, color: cols[0], name: nm || '띠 홀로그램 글 (글자마다 색)' }), RAINBOW(txt, cols));

  /* ① 파랑 — 승급 (발차기 라차 · 풍선 · 별) */
  addFit('tp-letter-gold-blue', 'topper-cake', '글자 토퍼 승급 (파랑 테두리·홀로그램)', '축하', '', '글자 토퍼 레터링 이름 메일머지 붓글씨 손글씨 파랑 테두리 하늘색 홀로그램 아크릴 승급 승급심사 띠 축하 풍선 별 발차기 인기', uid => { const { T, I, P } = H(uid);
    const R = ROT(0, 60, 50), BLUE = '#3B9BFF';
    const [rc, rs] = RACHA(I, uid, 'tp-kick', 0, -3, 40);
    const [pc, pf] = PLATE(I, uid, [
      BALLOONS(101, 4, 6.4, ['#3B9BFF', '#FFD23F', '#FF5A6E']),
      { prims: [STAR(...R(12, 86), 3.2, -10), STAR(...R(109, 88), 2.8, 12)], fill: ['#8FD0FF', '#2F7BE0'] },
      { prims: [STAR(...R(38, 6), 3.0, -8)], fill: GOLD },
      LINES(R, [[34, 13, 70, 18], [8, 38, 106, 21], [20, 77.5, 82, 17], [27, 95, 68, 9.5]]),
      { prims: [RR(R, 8, 60, 106, 15, 7.5)], fill: ['#2B4FA8', '#101E52'], deco: spark(...R(16, 67.5), 1.2, '#BDF3FF') + spark(...R(106, 67.5), 1.0, '#FFE9A0') }], { name: '글자 판' });
    const BR = LETTERBRUSH(T, R, BLUE);
    return [P([rc, pc, pf,
      BR('나라차 태권도', 34, 13, 70, 18, 14, '첫째 줄'),
      BR('승급을 축하해!', 8, 38, 106, 21, 16.5, '둘째 줄 (승품·졸업으로 고쳐도 됨)'),
      HOLOTXT(T, R, '한 단계 더 높이 날아라!', 18, 60.5, 90, 14, 9, IRIS),
      BR('{이름}', 20, 77.5, 82, 17, 14, '이름 — {이름} 자리 (이름을 바로 쳐 넣거나 메일머지)'),
      RT(T, R, 0, CREDIT, 28, 95, 66, 9.5, 5.2, { font: ROUND, weight: 400, color: INK, name: '보내는 곳' }),
      rs], '파랑 테두리 글자 토퍼')]; });

  /* ② 분홍 — 생일 (왕관 쓴 이름 · 인사 라차 · 풍선 · 하트) */
  addFit('tp-letter-gold-pink', 'topper-cake', '글자 토퍼 생일 (분홍 테두리·홀로그램)', '축하', '', '글자 토퍼 레터링 이름 메일머지 붓글씨 손글씨 분홍 핑크 테두리 보라 홀로그램 아크릴 생일 생일축하 생신 왕관 풍선 하트 인기', uid => { const { T, I, P } = H(uid);
    const R = ROT(0, 60, 50), PINK = '#FF6FA8', PASTEL = ['#FFB3D9', '#B9F3FF', '#FFF0A0', '#C8FFD9', '#D9C8FF', '#FFD0A8'];
    const [rc, rs] = RACHA(I, uid, 'tp-hello', 84, -2, 40);
    const [pc, pf] = PLATE(I, uid, [
      BALLOONS(9, 9, 6.2, ['#FF7EB6', '#A77BFF', '#5EE0C0']),
      { prims: [STAR(...R(98, 88), 2.8, 12), STAR(...R(81, 9), 2.6, -8)], fill: GOLD },
      LINES(R, [[22, 12, 64, 19], [8, 37, 106, 22], [27, 77, 68, 9.5]]),
      CROWN(54, 1.6, 17, 12),
      { prims: [RR(R, 8, 60, 106, 15, 7.5)], fill: ['#8A4BE0', '#4A1F9A'], deco: spark(...R(16, 67.5), 1.2, '#FFE3F2') + spark(...R(106, 67.5), 1.0, '#FFF0A0') },
      { prims: [...heart(115, 61, 4.2), ...heart(23.5, 89.5, 3.6)], fill: ['#FF9CC8', '#E23C82'] }], { name: '글자 판' });
    const BR = LETTERBRUSH(T, R, PINK);
    return [P([rc, pc, pf,
      BR('{이름}', 22, 12, 64, 19, 15, '이름 — {이름} 자리 (이름을 바로 쳐 넣거나 메일머지)'),
      BR('생일 축하해!', 8, 37, 106, 22, 17, '둘째 줄'),
      HOLOTXT(T, R, '태권 파워로 쑥쑥 자라라!', 16, 60.5, 92, 14, 8.6, PASTEL),
      RT(T, R, 0, CREDIT, 28, 77, 66, 9.5, 5.2, { font: ROUND, weight: 400, color: INK, name: '보내는 곳' }),
      rs], '분홍 테두리 생일 토퍼')]; });

  /* ③ 빨강 — 승품·승단 (트로피 라차 · 왕관 · 금 잎 · 검정 띠 금빛 글) */
  addFit('tp-letter-gold-red', 'topper-cake', '글자 토퍼 승품·승단 (빨강 테두리·금빛 띠)', '축하', '', '글자 토퍼 레터링 이름 메일머지 붓글씨 손글씨 빨강 테두리 금빛 아크릴 승품 승단 1품 검은띠 합격 심사 축하 왕관 금 잎 트로피 인기', uid => { const { T, I, P } = H(uid);
    const R = ROT(0, 60, 50), RED = '#F04452', GLD = ['#FFE58A', '#FFC93C', '#FFF3C4', '#F5B82E'];
    const [rc, rs] = RACHA(I, uid, 'tp-trophy', 2, -4, 44);
    const [pc, pf] = PLATE(I, uid, [
      { prims: SPRIG(...R(104, 36), 4.2, -30), fill: GOLDT },
      { prims: [STAR(...R(12, 88), 3.2, -10), STAR(...R(108, 88), 2.8, 12)], fill: GOLD },
      LINES(R, [[32, 12, 76, 18], [8, 40, 106, 21], [20, 78.5, 82, 17], [27, 96, 68, 9.5]]),
      CROWN(98, -1, 19, 13.5),
      { prims: [RR(R, 8, 62, 106, 15, 7.5)], fill: BLK, deco: spark(...R(16, 69.5), 1.2, '#FFE9A0') + spark(...R(106, 69.5), 1.0, '#FFE9A0') }], { name: '글자 판' });
    const BR = LETTERBRUSH(T, R, RED);
    return [P([rc, pc, pf,
      BR('나라차 태권도', 32, 12, 76, 18, 14, '첫째 줄'),
      BR('1품 합격 축하해!', 8, 40, 106, 21, 16.5, '둘째 줄 (품·단 고치기)'),
      HOLOTXT(T, R, '이제 나도 검은띠!', 22, 62.5, 82, 14, 9.4, GLD, '검정 띠 금빛 글'),
      BR('{이름}', 20, 78.5, 82, 17, 14, '이름 — {이름} 자리 (이름을 바로 쳐 넣거나 메일머지)'),
      RT(T, R, 0, CREDIT, 28, 96, 66, 9.5, 5.2, { font: ROUND, weight: 400, color: INK, name: '보내는 곳' }),
      rs], '빨강 테두리 승품 토퍼')]; });


  /* ==== 12/09 졸업 토퍼 6종 더 — 관장님 「졸업 토퍼를 더 찾아보고 벤치마킹해서 추가(디자인·토퍼 전문가 도움)」
     조사(아이디어스·파티붕붕·지그재그 등): 학사모 판 · 졸업장 두루마리 · 연도 숫자 · 원형 배지 + 홀로그램 이름 띠 · 말풍선(유치부→1학년) · 띠 매듭 배너가 많이 보임.
     태권도장 졸업 토퍼는 시장에 거의 없음 → 학사모 술 대신 품띠, 두루마리를 검은띠로 묶기, 숫자 0을 태극으로 — 태권도 표시로 차별. 글 8mm·이름 12mm 이상, 가는 곳 4mm 이상(흰 테로 메움) */
  const NAVY = ['#2B3F86', '#16224F'], IVORY = ['#FFF9EA', '#F2E2BC'], BLK = ['#34343D', '#0E0E12'];
  const MJ = 'Nanum Myeongjo ExtraBold';

  /* G1. 학사모 판 + 품띠 술 — 「졸업 축하해!」 + 금 리본 {이름} + 인사 학사모 라차 + 폭죽 콘 */
  addFit('tp-grad-cap', 'topper-cake', '학사모 판 졸업 축하 (품띠 술)', '축하', '', '졸업 토퍼 학사모 모양 판 학사모 술 품띠 졸업 축하 졸업식 초등 유치부 금 리본 이름 폭죽 인기 메일머지', uid => { const { T, I, P } = H(uid);
    const [rc, rs] = RACHA(I, uid, 'tp-hello-grad', 88, 30, 44);
    const [pc, pf] = PLATE(I, uid, [
      { prims: [['r', 8, 22, 24, 30, 3]], fill: WHITE },
      POPPER(99, 16.5, 8.6, 30),
      { prims: [STAR(24, 52, 2.6, -8)], fill: GOLD },
      { prims: [['r', 28, 26, 62, 26, 5]], fill: BLK },
      { prims: [['p', [[6, 21], [59, 4], [112, 21], [59, 38]]]], fill: ['#3A3A44', '#15151A'], deco: spark(80, 14, 1.3, '#F3D98E') + spark(40, 13, 1.0, '#F3D98E') },
      { prims: [['p', [[12.5, 24.6], [59, 19.9], [59, 22.3], [15.6, 27]]], ['c', 59, 21, 2]], fill: ['#F3D98E', '#C9A24D'] },
      { prims: [['r', 10.4, 26, 3.6, 24, 0.6], ['p', [[10.4, 50], [14, 50], [15, 54], [9.4, 54]]]], fill: '#D7263D' },
      { prims: [['r', 14, 26, 3.6, 24, 0.6], ['p', [[14, 50], [17.6, 50], [18.6, 54], [13, 54]]]], fill: '#141418' },
      ...ribbon(20, 55, 74, 17, 8, 2.5, GOLD, GOLDT, spark(25, 63.5, 1.2, '#FFFFFF') + spark(89, 63.5, 1.0, '#FFFFFF'))], { name: '학사모 판' });
    return [P([rc, pc, pf,
      FT(T, 'HAPPY\u00A0GRADUATION', 30, 11.6, 58, 8, 5, { font: 'Montserrat', weight: 800, color: '#E2BE68', ls: 0.3, lh: 1, name: '영문 한 줄' }),
      FT(T, '졸업 축하해!', 30, 30, 58, 18, 10.6, { font: ROUND, weight: 400, color: WHITE, name: '제목 (수료 축하해로 고쳐도 됨)' }),
      NAME(T, 24, 57.5, 66, 17, 12, { font: ROUND, color: '#1E2B5A' }),
      rs], '학사모 졸업 토퍼')]; });

  /* G2. 졸업장 두루마리 + 검은띠로 묶기 — 명조 「졸업장」 {이름} + 만세 학사모 라차 */
  addFit('tp-grad-scroll', 'topper-cake', '졸업장 두루마리 (검은띠 매듭)', '축하', '', '졸업 토퍼 졸업장 두루마리 증서 검은띠 띠 매듭 명조 졸업 축하 졸업식 초등 유치부 이름 메일머지', uid => { const { T, I, P } = H(uid);
    const [rc, rs] = RACHA(I, uid, 'tp-victory-grad', 0, 34, 44);
    const frame = `<rect x="17" y="15" width="68" height="52" rx="1" fill="none" stroke="#C9A24D" stroke-width="0.6"/><rect x="18.4" y="16.4" width="65.2" height="49.2" rx="0.6" fill="none" stroke="#C9A24D" stroke-width="0.3"/>` + spark(27, 22, 1.4, '#E2BE68') + spark(75, 22, 1.4, '#E2BE68');
    const [pc, pf] = PLATE(I, uid, [
      { prims: [['r', 14, 12, 94, 58, 1.5]], fill: IVORY, deco: frame },
      { prims: [['r', 8, 8, 9, 66, 4.5], ['r', 105, 8, 9, 66, 4.5]], fill: ['#EAD5A6', '#C29C5A'] },
      { prims: [['r', 90, 12, 8, 58, 0.8], ['p', [[89, 44], [94, 44], [87, 73], [81.5, 72]]], ['p', [[94, 44], [99, 44], [103, 72.5], [97.5, 73.5]]]], fill: BLK,
        deco: `<line x1="91" y1="12" x2="91" y2="70" stroke="#E2BE68" stroke-width="0.3" stroke-dasharray="0.8 0.7"/><line x1="97" y1="12" x2="97" y2="70" stroke="#E2BE68" stroke-width="0.3" stroke-dasharray="0.8 0.7"/>` },
      { prims: [['r', 85.5, 36, 17, 9, 2]], fill: ['#3A3A44', '#121216'] },
      { prims: [['r', 89.5, 33, 9, 15, 2.2]], fill: ['#44444F', '#18181D'], deco: `<line x1="94" y1="33.5" x2="94" y2="47.5" stroke="#000" stroke-width="0.5" opacity="0.45"/>` }], { name: '두루마리 판' });
    return [P([rc, pc, pf,
      FT(T, '졸 업 장', 22, 18, 60, 12, 9, { font: MJ, weight: 800, color: '#1E2B5A', name: '제목' }),
      NAME(T, 22, 31, 60, 15, 11, { font: MJ, weight: 800, color: '#111114' }),
      FT(T, '졸업을 축하합니다', 22, 47, 60, 8, 5.2, { font: MJ, weight: 800, color: '#7A4A12', name: '셋째 줄 (수료로 고쳐도 됨)' }),
      FT(T, '2027. 2.  나라차태권도장', 30, 56.5, 52, 7, 4.2, { font: MJ, weight: 800, color: '#333338', name: '날짜·보내는 곳 (고치기)' }),
      rs], '졸업장 토퍼')]; });

  /* G3. 연도 숫자 2027 — 0은 태극, 만세 학사모 라차 + 남색·금·빨강 풍선, 남색 리본 「졸업 축하해」 + {이름} */
  addFit('tp-grad-year', 'topper-cake', '연도 숫자 2027 (태극 0)', '축하', '', '졸업 토퍼 연도 숫자 2027 2028 졸업반 class of 태극 남색 금 리본 풍선 졸업 축하 이름 메일머지 인기', uid => { const { T, I, P } = H(uid);
    const [rc, rs] = RACHA(I, uid, 'tp-victory-grad', 4, -22, 46);
    const [pc, pf] = PLATE(I, uid, [
      BALLOONS(88, -2, 7, ['#2B3F86', '#E2BE68', '#D7263D']),
      LINES((x, y) => [x, y], [[10, 13, 84, 11]]),
      { prims: [RR((x, y) => [x, y], 6, 24, 106, 40, 14)], fill: WHITE },
      TAEGEUK(46.5, 44, 14.5),
      ...ribbon(16, 65, 88, 21, 8, 2.5, NAVY, ['#1A275C', '#101A40'], spark(21, 76, 1.2, '#F3D98E') + spark(99, 76, 1.0, '#F3D98E'))], { name: '숫자 판' });
    const D = (ch, x) => FT(T, ch, x, 25, 26, 38, 30, Object.assign({ font: ROUND, weight: 400, color: '#1F2A5A', name: `연도 숫자 ${ch} (고치기)` }, OUT('#E2BE68', 3.4)));
    return [P([rc, pc, pf,
      FT(T, 'CLASS OF', 40, 13, 42, 11, 5, { font: 'Montserrat', weight: 800, color: '#1F2A5A', ls: 0.5, lh: 1, name: '영문 한 줄' }),
      D('2', 9.5), D('2', 57.5), D('7', 81.5),
      FT(T, '졸업 축하해', 22, 67.4, 76, 8.4, 6.6, { font: ROUND, weight: 400, color: '#F3D98E', name: '리본 위 글' }),
      NAME(T, 22, 75.2, 76, 11.6, 10, { font: ROUND, color: WHITE }),
      rs], '연도 숫자 졸업 토퍼')]; });

  /* G4. 원형 배지 + 홀로그램 이름 띠 — 하늘 원 안 인사 학사모 라차, 파스텔 풍선, 작은 태극 */
  addFit('tp-grad-badge', 'topper-cake', '원형 배지 + 홀로그램 이름 띠', '축하', '유아', '졸업 토퍼 원형 배지 동그라미 홀로그램 이름 띠 파스텔 풍선 유치부 어린이집 초등 졸업 축하 수료 꽃다발 태극 메일머지 인기', uid => { const { T, I, P } = H(uid);
    const [rc, rs] = RACHA(I, uid, 'tp-hello-grad', 40, 6, 48);
    const holo = [['#BFF0FF', 12], ['#F9D2FF', 30], ['#FFF3B8', 48], ['#C9FFE1', 66], ['#D9D2FF', 84], ['#BFF0FF', 102]].map(([c, x]) => `<polygon points="${x},70 ${x + 14},70 ${x + 6},92 ${x - 8},92" fill="${c}" opacity="0.85"/>`).join('') + spark(24, 80, 1.1, '#FFFFFF') + spark(97, 80, 1.0, '#FFFFFF');
    const [pc, pf] = PLATE(I, uid, [
      BALLOONS(8, 12, 8.6, ['#FF9DC2', '#7CC4F2', '#FFD95E']),
      { prims: [['c', 60, 42, 38]], fill: ['#D6E8FB', '#B5D3F3'], deco: `<circle cx="60" cy="42" r="37.6" fill="none" stroke="#7FA8DC" stroke-width="0.6"/><circle cx="60" cy="42" r="35" fill="none" stroke="#FFFFFF" stroke-width="0.6" stroke-dasharray="1.2 1"/>` + dots([[30, 24, 1.0, '#FFD36E'], [26, 58, 0.9, '#FF9DB4']]) + spark(84, 34, 1.6, '#FFFFFF') },
      ...ribbon(18, 70, 84, 15, 8, 2.5, ['#E9FBFF', '#F8E1FF'], ['#8FC0EC', '#C49AE8'], holo),
      { prims: [['r', 30, 74.5, 60, 10.5, 5.2]], fill: WHITE }], { name: '배지 판' });
    return [P([rc, pc, pf,
      FT(T, '졸업 축하해!', 30, 53.5, 60, 11, 8.6, Object.assign({ font: ROUND, weight: 400, color: '#2F4E9A', name: '제목 (수료 축하해로 고쳐도 됨)' }, OUT(WHITE, 2.2))),
      NAME(T, 31, 74.5, 58, 10.5, 9, { font: ROUND, color: '#2F3E7A' }),
      rs], '원형 배지 졸업 토퍼')]; });

  /* G5. 말풍선 「나 이제 1학년 형님!」 — 유치부 졸업·초등 입학, 노랑 이름표, 원색 풍선 */
  addFit('tp-grad-bubble', 'topper-cake', '나 이제 1학년 형님! (유치부)', '축하', '유아', '졸업 토퍼 말풍선 유치부 졸업 어린이집 유치원 졸업 초등 입학 1학년 형님 누나 기합 얍 이름표 노랑 하늘 풍선 메일머지 인기', uid => { const { T, I, P } = H(uid);
    const [rc, rs] = RACHA(I, uid, 'tp-hello-grad', 84, 32, 44);
    const [pc, pf] = PLATE(I, uid, [
      BALLOONS(96, -4, 6.6, ['#FF9DC2', '#FFD95E', '#7CC4F2']),
      { prims: [['r', 6, 4, 94, 38, 19], ['p', [[70, 38], [82, 38], [86, 51]]]], fill: ['#E6F6FF', '#A9DDF7'],
        deco: `<rect x="6.3" y="4.3" width="93.4" height="37.4" rx="18.7" fill="none" stroke="#9CC8F0" stroke-width="0.6"/>` + spark(16, 13, 1.6, '#FFFFFF') + spark(91, 31, 1.2, '#FFFFFF') + dots([[12, 30, 0.9, '#FFD36E']]) },
      { prims: [['r', 8, 47, 74, 27, 8]], fill: ['#FFF0A3', '#FFD23F'], deco: `<rect x="10.6" y="49.6" width="68.8" height="21.8" rx="6.4" fill="none" stroke="#FFFFFF" stroke-width="0.45" stroke-dasharray="1 0.8"/>` }], { name: '말풍선 판' });
    return [P([rc, pc, pf,
      FT(T, '나 이제', 18, 6, 70, 11, 8.4, { font: ROUND, weight: 400, color: '#2A4B8D', name: '첫 줄' }),
      FT(T, '1학년 형님!', 10, 16, 86, 21, 14, Object.assign({ font: ROUND, weight: 400, color: '#FF5A5F', name: '큰 글 (누나·언니로 고쳐도 됨)' }, OUT(WHITE, 2.4))),
      FT(T, '유치부 졸업 축하해', 12, 49.5, 66, 8, 4.8, { font: ROUND, weight: 400, color: '#7A4A12', name: '이름표 위 글' }),
      NAME(T, 12, 56.5, 66, 16, 11, { font: ROUND, color: '#2A4B8D' }),
      rs], '유치부 1학년 형님 토퍼')]; });

  /* G6. 검은띠 매듭 배너 — 「졸업 축하해!」 + 띠에 금빛 {이름} + 「도장에서 배운 용기로 새 출발!」 + 폭죽 콘 */
  addFit('tp-grad-belt', 'topper-cake', '검은띠 매듭 배너 (금빛 이름)', '축하', '', '졸업 토퍼 검은띠 띠 매듭 배너 금색 이름 자수 태권도 졸업 축하 새 출발 용기 도장 폭죽 메일머지', uid => { const { T, I, P } = H(uid);
    const [rc, rs] = RACHA(I, uid, 'tp-trophy-grad', 104, -6, 54);
    const stitch = [32.2, 51.8].map(y => `<line x1="4" y1="${y}" x2="116" y2="${y}" stroke="#E2BE68" stroke-width="0.3" stroke-dasharray="1 0.8"/>`).join('');
    const [pc, pf] = PLATE(I, uid, [
      POPPER(9, 27, 8.6, -38),
      LINES((x, y) => [x, y], [[8, 8, 82, 20]]),
      { prims: [['p', [[48, 56], [72, 56], [80, 80], [40, 80]]]], fill: WHITE },
      { prims: [['p', [[48, 58], [55, 58], [48, 79], [41, 77.5]]], ['p', [[65, 58], [72, 58], [79, 77.5], [72, 79]]]], fill: ['#26262E', '#08080A'], deco: `<line x1="43" y1="73.5" x2="49" y2="75.3" stroke="#E2BE68" stroke-width="0.6"/><line x1="71" y1="75.3" x2="77" y2="73.5" stroke="#E2BE68" stroke-width="0.6"/>` },
      { prims: [['r', 4, 30, 112, 24, 4]], fill: BLK, deco: stitch + spark(10, 42, 1.3, '#F3D98E') + spark(110, 42, 1.1, '#F3D98E') },
      { prims: [['r', 51, 52, 18, 14, 3.5]], fill: ['#3A3A44', '#121216'], deco: `<line x1="56" y1="53" x2="56" y2="65" stroke="#000" stroke-width="0.5" opacity="0.5"/><line x1="64" y1="53" x2="64" y2="65" stroke="#000" stroke-width="0.5" opacity="0.5"/>` },
      LINES((x, y) => [x, y], [[18, 77, 84, 12]])], { name: '띠 배너 판' });
    return [P([rc, pc, pf,
      FT(T, '졸업 축하해!', 10, 8, 78, 20, 13, Object.assign({ font: ROUND, weight: 400, color: '#E2363F', name: '제목' }, OUT(null, 1.3))),
      NAME(T, 10, 32, 100, 20, 12.5, { font: MJ, weight: 800, color: '#E2C178', name: '이름 — 띠에 새긴 금빛 이름 ({이름})' }),
      FT(T, '도장에서 배운 용기로 새 출발!', 20, 77, 80, 12, 5.8, { font: ROUND, weight: 400, color: '#1E2B5A', name: '아래 글 (끝까지 해낸 너, 멋지다! 로 고쳐도 됨)' }),
      rs], '검은띠 배너 졸업 토퍼')]; });


  const MARGIN = 1.5;
  const TIGHT = t => { let k = 0; const pg = t.build(() => 'm' + (++k)); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    pg[0].els.forEach(e => { if (e.type !== 'image' && e.type !== 'shape') return; const pad = /판/.test(e.name || '') ? 0.3 : 0; x0 = Math.min(x0, e.x + pad); y0 = Math.min(y0, e.y + pad); x1 = Math.max(x1, e.x + e.w - pad); y1 = Math.max(y1, e.y + e.h - pad); });
    const W = Math.ceil(x1 - x0 + 2 * MARGIN), H2 = Math.ceil(y1 - y0 + 2 * MARGIN), dx = (W - (x1 - x0)) / 2 - x0, dy = (H2 - (y1 - y0)) / 2 - y0, b0 = t.build;
    t.build = uid => { const p = b0(uid); p[0].els.forEach(e => { e.x = f2(e.x + dx); e.y = f2(e.y + dy); }); return p; };
    t.w = W; t.h = H2; t.name = t.name.replace(/\([\d.]+×[\d.]+cm\)$/, `(${W / 10}×${H2 / 10}cm)`); };
  list.forEach(TIGHT);
  /* 관장님 견본 모양(글자 토퍼)을 토퍼 칸 맨 앞에 */
  const ORD = t => t.id === 'tp-letter-gold' ? -1 : /^tp-letter-gold-/.test(t.id) ? -0.9 : /^tp-letter/.test(t.id) ? 0 : /^tp-grad/.test(t.id) ? 0.5 : /^tp-ltr/.test(t.id) ? 1 : 2; list.sort((x, y) => ORD(x) - ORD(y));
  list.forEach(t => NC.tpl.list.push(t));
})();
