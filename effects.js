// 글자 효과 · 벡터 도형 · 펜 경로 렌더링 (포토샵 레이어 스타일 / 일러스트레이터 도형을 참고)
window.NC = window.NC || {};
NC.fx = (function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PT = 25.4 / 72; // 1pt = 0.3528mm
  function rgba(hex, a) { if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return hex || '#000'; const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a == null ? 1 : a})`; }

  /* ---------- 글자 ---------- */
  const TEXT_FX_DEF = { reflect: false, reflGap: 0.5, reflOp: 35, reflLen: 60, flipH: false, flipV: false, st2W: 0, st2C: '#ffffff', fillType: 'solid', g1: '#2f5bea', g2: '#e0564b', gAngle: 90, glow: false, glowC: '#ffd34d', glowB: 1.2, d3: 0, d3C: '#1e2b5a', d3X: 0.3, d3Y: 0.3, underline: false, strike: false, upper: false, vertical: false, blend: 'normal', warp: 'none', warpAmt: 40, bgR: 0, shA: 0.25 };
  function textShadows(el, useFilter) {
    const parts = [];
    if (Number(el.st2W) > 0) { const r = Number(el.st2W) + (Number(el.strokeW) || 0) * 0.3528 / 2; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; parts.push([+(Math.cos(a) * r).toFixed(3), +(Math.sin(a) * r).toFixed(3), 0, el.st2C || '#ffffff']); } }
    for (let i = 1; i <= (el.d3 || 0); i++) parts.push([el.d3X * i, el.d3Y * i, 0, el.d3C]);
    if (el.glow) { parts.push([0, 0, el.glowB, el.glowC], [0, 0, el.glowB * 2, el.glowC], [0, 0, el.glowB * 0.5, el.glowC]); }
    if (el.shadow) parts.push([el.shX, el.shY, el.shB, rgba(el.shC, el.shA == null ? 0.25 : el.shA)]);
    if (!parts.length) return '';
    if (useFilter) return `filter:${parts.map(p => `drop-shadow(${p[0]}mm ${p[1]}mm ${p[2]}mm ${p[3]})`).join(' ')};`;
    return `text-shadow:${parts.map(p => `${p[0]}mm ${p[1]}mm ${p[2]}mm ${p[3]}`).join(',')};`;
  }
  function textStyle(el) {
    const grad = el.fillType === 'gradient';
    let s = `font-family:'${el.font}','Pretendard','Noto Sans KR',sans-serif;font-size:${el.size}pt;font-weight:${el.weight};font-style:${el.italic ? 'italic' : 'normal'};text-align:${el.align};line-height:${el.lh};letter-spacing:${el.ls}em;`;
    s += grad ? `background:linear-gradient(${el.gAngle || 90}deg,${el.g1 || '#2f5bea'},${el.g2 || '#e0564b'});-webkit-background-clip:text;background-clip:text;color:transparent;` : `color:${el.color};`;
    if (el.strokeW > 0) s += `-webkit-text-stroke:${el.strokeW}pt ${el.strokeC};paint-order:stroke fill;`;
    s += textShadows(el, grad);
    const deco = [el.underline ? 'underline' : '', el.strike ? 'line-through' : ''].filter(Boolean).join(' ');
    if (deco) s += `text-decoration:${deco};text-decoration-color:${grad ? el.g1 : el.color};`;
    /* 12/3 글자 모양 고도화: 밑줄 모양(이 상자의 모든 밑줄 — 고른 글자 밑줄도, CSS 변수로 물려줌)·밑줄 위치·강조점(드러냄표)·줄 바꿈 단위 */
    if (el.ulStyle || Number(el.ulW) > 0) s += `--uls:${el.ulStyle || 'solid'};--ulw:${Number(el.ulW) > 0 ? el.ulW + 'pt' : 'auto'};`;
    if (el.ulOff != null && el.ulOff !== '') s += `text-underline-offset:${Number(el.ulOff)}em;`;
    if (el.emph) s += `text-emphasis:${el.emph};text-emphasis-position:over right;`;
    if (el.wbreak === 'char') s += 'word-break:break-all;line-break:anywhere;';
    if (el.upper) s += 'text-transform:uppercase;';
    if (el.smallcaps) s += 'font-variant-caps:small-caps;'; /* 작은 대문자 (영문) */
    if (el.ws) s += `word-spacing:${el.ws}em;`; /* 낱말 간격 (인디자인 '단어 간격') */
    if (el.ti) s += `text-indent:${el.ti}em;`; /* 첫 줄 들여쓰기 (단락마다) */
    if (el.kern === 'none') s += 'font-kerning:none;'; else if (el.kern === 'opt') s += 'font-kerning:normal;font-feature-settings:"kern" 1,"palt" 1;'; /* 커닝: 꺼짐 · 글꼴 기본 · 비례(palt — 한글·가나 글자 폭을 글자 모양대로) */
    if (el.vertical) s += 'writing-mode:vertical-rl;text-orientation:upright;';
    if (el.blend && el.blend !== 'normal') s += `mix-blend-mode:${el.blend};`;
    /* 11/24 포토샵식 꾸미기: 반사(거울) · 상하·좌우 뒤집기 (scale 속성 — 자리·회전의 transform과 따로) */
    if (el.reflect) s += `-webkit-box-reflect:below ${Number(el.reflGap) || 0}mm linear-gradient(transparent ${100 - (Number(el.reflLen) || 60)}%, rgba(255,255,255,${(el.reflOp == null ? 35 : Number(el.reflOp)) / 100}));`;
    if (el.flipH || el.flipV) s += `scale:${el.flipH ? -1 : 1} ${el.flipV ? -1 : 1};`;
    if (el.bg) s += `background-color:${el.bg};${grad ? '' : ''}border-radius:${el.bgR || 0}mm;`;
    if (el.pad) s += `padding:${el.pad}mm;`;
    /* 글 상자 고도화: 단 나누기(인디자인), 최대 줄 수+말줄임(Figma), 자동 너비(Figma) — 단·줄 수가 있으면 세로 정렬(flex)은 쓰지 않음 */
    const cols = Math.max(1, Number(el.cols) || 1);
    if (cols > 1) s += `column-count:${cols};column-gap:${el.colGap == null ? 5 : el.colGap}mm;column-fill:balance;`;
    else if (Number(el.maxLines) > 0 && el.sizing !== 'autow') s += `display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${Number(el.maxLines)};overflow:hidden;`;
    else if (el.valign && el.valign !== 'top') s += `display:flex;flex-direction:column;justify-content:${el.valign === 'middle' ? 'center' : 'flex-end'};`;
    if (el.sizing === 'autow') s += 'white-space:pre;';
    return s;
  }
  // 휘어진 글자: SVG textPath (한 줄 기준)
  function warpSVG(el) {
    const W = el.w, Hh = el.h, fs = el.size * PT, amt = (el.warpAmt == null ? 40 : el.warpAmt) / 100;
    const text = el.upper ? el.text.toUpperCase() : el.text.replace(/\n/g, ' ');
    let d;
    if (el.warp === 'circle') { const r = Math.max(2, Math.min(W, Hh) / 2 - fs * 0.6); const cx = W / 2, cy = Hh / 2; d = `M${cx} ${cy - r} A${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r}`; }
    else { const y0 = el.warp === 'arcDown' ? Hh * 0.3 + fs * 0.4 : Hh * 0.7; const peak = el.warp === 'arcDown' ? y0 + 2 * amt * Hh * 0.6 : y0 - 2 * amt * Hh * 0.6; d = `M0 ${y0} Q${W / 2} ${peak} ${W} ${y0}`; }
    const grad = el.fillType === 'gradient';
    const id = 'g' + el.id;
    const fill = grad ? `url(#${id})` : el.color;
    const defs = grad ? `<defs><linearGradient id="${id}" gradientTransform="rotate(${(el.gAngle || 90) - 90})"><stop offset="0" stop-color="${el.g1}"/><stop offset="1" stop-color="${el.g2}"/></linearGradient></defs>` : '';
    const stroke = el.strokeW > 0 ? `stroke="${el.strokeC}" stroke-width="${el.strokeW * PT}" paint-order="stroke fill" stroke-linejoin="round"` : '';
    const sh = textShadows(el, true).replace('filter:', '').replace(';', '');
    return `<svg viewBox="0 0 ${W} ${Hh}" width="100%" height="100%" style="overflow:visible;display:block;${sh ? `filter:${sh};` : ''}" xmlns="http://www.w3.org/2000/svg">${defs}<path id="p${el.id}" d="${d}" fill="none"/><text font-family="${esc(el.font)}, Pretendard, 'Noto Sans KR', sans-serif" font-size="${fs}" font-weight="${el.weight}" font-style="${el.italic ? 'italic' : 'normal'}" letter-spacing="${el.ls * fs}" fill="${fill}" ${stroke}>${el.warp === 'circle' && el.warpFit ? `<textPath href="#p${el.id}" startOffset="0" textLength="${(2 * Math.PI * Math.max(2, Math.min(W, Hh) / 2 - fs * 0.6) * 0.992).toFixed(2)}" lengthAdjust="spacing">${esc(text)}</textPath>` : `<textPath href="#p${el.id}" startOffset="50%" text-anchor="middle">${esc(text)}</textPath>`}</text></svg>`;
  }
  const TEXT_PRESETS = [
    { id: 'plain', name: '기본', st: { fillType: 'solid', strokeW: 0, shadow: false, glow: false, d3: 0, bg: '', reflect: false, st2W: 0, flipH: false, flipV: false } },
    { id: 'reflect', name: '반사', st: { reflect: true, reflGap: 0.5, reflOp: 35, reflLen: 60 } },
    { id: 'double', name: '이중 윤곽', st: { fillType: 'solid', color: '#FFD34D', strokeW: 1.2, strokeC: '#1E2B5A', st2W: 0.9, st2C: '#ffffff', shadow: false, glow: false, d3: 0, weight: 800 } },
    { id: 'hollow', name: '속 빈 글자', st: { fillType: 'solid', color: 'transparent', strokeW: 1.3, strokeC: '#1E2B5A', shadow: false, glow: false, d3: 0, weight: 800 } },
    { id: 'flipv', name: '거꾸로', st: { flipV: true } },
    { id: 'sticker', name: '스티커', st: { fillType: 'solid', color: '#1E2B5A', strokeW: 3, strokeC: '#ffffff', shadow: true, shC: '#000000', shA: 0.3, shX: 0.8, shY: 0.8, shB: 0.6, glow: false, d3: 0, weight: 800 } },
    { id: 'outline', name: '외곽선만', st: { fillType: 'solid', color: '#ffffff', strokeW: 1.5, strokeC: '#1E2B5A', shadow: false, glow: false, d3: 0, weight: 800 } },
    { id: 'shadow', name: '긴 그림자', st: { fillType: 'solid', color: '#ffffff', strokeW: 0, shadow: false, glow: false, d3: 8, d3C: '#1E2B5A', d3X: 0.35, d3Y: 0.35, weight: 800 } },
    { id: 'block3d', name: '3D 블록', st: { fillType: 'solid', color: '#FFD34D', strokeW: 1, strokeC: '#1E2B5A', shadow: false, glow: false, d3: 6, d3C: '#1E2B5A', d3X: 0, d3Y: 0.45, weight: 800 } },
    { id: 'neon', name: '네온', st: { fillType: 'solid', color: '#ffffff', strokeW: 0, shadow: false, glow: true, glowC: '#2f5bea', glowB: 1.6, d3: 0, weight: 700 } },
    { id: 'gradient', name: '그라데이션', st: { fillType: 'gradient', g1: '#2f5bea', g2: '#e0564b', gAngle: 90, strokeW: 0, shadow: false, glow: false, d3: 0, weight: 800 } },
    { id: 'gold', name: '골드', st: { fillType: 'gradient', g1: '#F6E27A', g2: '#B8860B', gAngle: 180, strokeW: 0.6, strokeC: '#7A5A00', shadow: true, shC: '#000000', shA: 0.35, shX: 0.4, shY: 0.6, shB: 0.5, glow: false, d3: 0, weight: 800 } },
    { id: 'retro', name: '레트로', st: { fillType: 'solid', color: '#E0564B', strokeW: 0, shadow: true, shC: '#1E2B5A', shA: 1, shX: 1, shY: 1, shB: 0, glow: false, d3: 0, weight: 800 } },
    { id: 'box', name: '박스 강조', st: { fillType: 'solid', color: '#ffffff', bg: '#1E2B5A', bgR: 1.5, pad: 2, strokeW: 0, shadow: false, glow: false, d3: 0, weight: 700 } },
    { id: 'highlight', name: '형광펜', st: { fillType: 'solid', color: '#1a1a1a', bg: '#FFE89A', bgR: 0.5, pad: 1, strokeW: 0, shadow: false, glow: false, d3: 0 } },
    { id: 'arc', name: '아치형', st: { warp: 'arcUp', warpAmt: 40 } },
    { id: 'circle', name: '원형 글자', st: { warp: 'circle' } },
    { id: 'vertical', name: '세로쓰기', st: { vertical: true, warp: 'none' } },
  ];

  /* ---------- 벡터 도형 (SVG) ---------- */
  const SHAPES = [['rect', '사각형'], ['ellipse', '원'], ['tri', '삼각형'], ['line', '선'], ['arrow', '화살표'], ['star', '별'], ['polygon', '다각형'], ['heart', '하트'], ['diamond', '마름모'], ['hexagon', '육각형'], ['bubble', '말풍선'], ['cross', '십자'], ['ring', '고리'], ['tab', '탭'], ['burst', '폭발'], ['pill', '알약'], ['arch', '아치'], ['wave', '물결선'], ['checker', '체커보드'], ['grid', '모눈종이'], ['dots', '점무늬'], ['corner', '사진 코너'], ['bracket', '꺾쇠']];
  function polyPts(n, w, h, rot) { const pts = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (rot || 0) + i * 2 * Math.PI / n; pts.push([w / 2 + w / 2 * Math.cos(a), h / 2 + h / 2 * Math.sin(a)]); } return pts; }
  function starPts(n, inner, w, h) { const pts = []; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? inner : 1; const a = -Math.PI / 2 + i * Math.PI / n; pts.push([w / 2 + w / 2 * r * Math.cos(a), h / 2 + h / 2 * r * Math.sin(a)]); } return pts; }
  const P = pts => pts.map(p => p.map(v => Math.round(v * 100) / 100).join(',')).join(' ');
  function shapeBody(el, w, h, attrs) {
    const k = el.kind; const sw = el.strokeW || 0;
    switch (k) {
      case 'rect': case 'pill': return `<rect x="${sw / 2}" y="${sw / 2}" width="${w - sw}" height="${h - sw}" rx="${k === 'pill' ? Math.min(w, h) / 2 : (el.radius || 0)}" ${attrs}/>`;
      case 'ellipse': return `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - sw / 2}" ry="${h / 2 - sw / 2}" ${attrs}/>`;
      case 'line': return `<line x1="0" y1="${h / 2}" x2="${w}" y2="${h / 2}" ${attrs}/>`;
      case 'tri': return `<polygon points="${P([[w / 2, sw], [w - sw, h - sw], [sw, h - sw]])}" ${attrs}/>`;
      case 'tab': return `<polygon points="${P([[0, 0], [w, 0], [w, h * 0.8], [0, h]])}" ${attrs}/>`;
      case 'arrow': { const hw = el.headW == null ? 0.5 : el.headW, hl = el.headL == null ? 0.4 : el.headL; const sh = h * (1 - hw) / 2; return `<polygon points="${P([[0, sh], [w * (1 - hl), sh], [w * (1 - hl), 0], [w, h / 2], [w * (1 - hl), h], [w * (1 - hl), h - sh], [0, h - sh]])}" ${attrs}/>`; }
      case 'star': return `<polygon points="${P(starPts(el.points || 5, el.inner == null ? 0.45 : el.inner, w - sw, h - sw).map(p => [p[0] + sw / 2, p[1] + sw / 2]))}" ${attrs}/>`;
      case 'burst': return `<polygon points="${P(starPts(el.points || 12, el.inner == null ? 0.78 : el.inner, w - sw, h - sw).map(p => [p[0] + sw / 2, p[1] + sw / 2]))}" ${attrs}/>`;
      case 'polygon': return `<polygon points="${P(polyPts(el.sides || 6, w - sw, h - sw).map(p => [p[0] + sw / 2, p[1] + sw / 2]))}" ${attrs}/>`;
      case 'hexagon': return `<polygon points="${P(polyPts(6, w - sw, h - sw, Math.PI / 6).map(p => [p[0] + sw / 2, p[1] + sw / 2]))}" ${attrs}/>`;
      case 'diamond': return `<polygon points="${P([[w / 2, sw], [w - sw, h / 2], [w / 2, h - sw], [sw, h / 2]])}" ${attrs}/>`;
      case 'cross': { const t = (el.inner == null ? 0.34 : el.inner); const a = w * (1 - t) / 2, b = h * (1 - t) / 2; return `<polygon points="${P([[a, 0], [w - a, 0], [w - a, b], [w, b], [w, h - b], [w - a, h - b], [w - a, h], [a, h], [a, h - b], [0, h - b], [0, b], [a, b]])}" ${attrs}/>`; }
      case 'heart': return `<path d="M${w / 2} ${h * 0.95} C${w * 0.1} ${h * 0.62} ${-w * 0.05} ${h * 0.28} ${w * 0.25} ${h * 0.12} C${w * 0.4} ${h * 0.03} ${w * 0.5} ${h * 0.2} ${w / 2} ${h * 0.3} C${w * 0.5} ${h * 0.2} ${w * 0.6} ${h * 0.03} ${w * 0.75} ${h * 0.12} C${w * 1.05} ${h * 0.28} ${w * 0.9} ${h * 0.62} ${w / 2} ${h * 0.95}Z" ${attrs}/>`;
      case 'bubble': { const r = Math.min(w, h) * 0.12, bh = h * 0.78; return `<path d="M${r} 0 H${w - r} Q${w} 0 ${w} ${r} V${bh - r} Q${w} ${bh} ${w - r} ${bh} H${w * 0.35} L${w * 0.2} ${h} L${w * 0.24} ${bh} H${r} Q0 ${bh} 0 ${bh - r} V${r} Q0 0 ${r} 0Z" ${attrs}/>`; }
      case 'ring': { const t = (el.inner == null ? 0.3 : el.inner); return `<path fill-rule="evenodd" d="M${w / 2} 0 A${w / 2} ${h / 2} 0 1 1 ${w / 2 - 0.01} 0 Z M${w / 2} ${h * t / 2} A${w / 2 * (1 - t)} ${h / 2 * (1 - t)} 0 1 0 ${w / 2 - 0.01} ${h * t / 2} Z" ${attrs}/>`; }
      /* 2026 캘린더 이미지면용 (팀장님 11/21): 아치 창·물결 낙서선·체커보드·모눈종이·점무늬 — 무늬는 fill(무늬 색)·fill2(바탕색, 비우면 투명)·cell(칸 크기 mm) */
      case 'arch': { const r = Math.min(w / 2, h); return `<path d="M${sw / 2} ${h - sw / 2} V${r} A${r - sw / 2} ${r - sw / 2} 0 0 1 ${w - sw / 2} ${r} V${h - sw / 2} Z" ${attrs}/>`; }
      case 'wave': { const n = Math.max(2, Math.round(w / Math.max(2, h * 1.6))), st = w / n; let d = `M0 ${h / 2}`; for (let i = 0; i < n; i++) d += ` q${st / 4} ${-h / 2.4} ${st / 2} 0 t${st / 2} 0`; return `<path d="${d}" fill="none" stroke="${el.fill || '#333'}" stroke-width="${el.strokeW || Math.max(0.4, h * 0.18)}" stroke-linecap="round" stroke-linejoin="round"/>`; }
      /* 앨범 사진 코너(직각삼각형, 직각이 왼쪽 위)·꺾쇠(ㄱ자, 두께 lineW) — 다른 모서리는 90·180·270도 돌려서 (11/21) */
      case 'corner': return `<polygon points="${P([[0, 0], [w, 0], [0, h]])}" ${attrs}/>`;
      case 'bracket': { const t = Math.min(w, h) * (el.inner == null ? 0.14 : el.inner); return `<polygon points="${P([[0, 0], [w, 0], [w, t], [t, t], [t, h], [0, h]])}" ${attrs}/>`; }
      case 'checker': case 'grid': case 'dots': {
        const c = Math.max(1, Number(el.cell) || (k === 'checker' ? 8 : k === 'grid' ? 5 : 4)), id = 'pt' + el.id, col = el.fill || '#333', lw = el.lineW || 0.2;
        const cell = k === 'checker' ? `<rect width="${c}" height="${c}" fill="${col}"/><rect x="${c}" y="${c}" width="${c}" height="${c}" fill="${col}"/>` : k === 'grid' ? `<path d="M${c * 2} 0 V${c * 2} M${c} 0 V${c * 2} M0 ${c} H${c * 2} M0 ${c * 2} H${c * 2}" stroke="${col}" stroke-width="${lw}" fill="none"/>` : `<circle cx="${c / 2}" cy="${c / 2}" r="${c * 0.14}" fill="${col}"/><circle cx="${c * 1.5}" cy="${c * 1.5}" r="${c * 0.14}" fill="${col}"/>`;
        const rx = el.radius || 0;
        return `<defs><pattern id="${id}" width="${c * 2}" height="${c * 2}" patternUnits="userSpaceOnUse">${cell}</pattern><clipPath id="${id}c"><rect width="${w}" height="${h}" rx="${rx}"/></clipPath></defs><g clip-path="url(#${id}c)">${el.fill2 ? `<rect width="${w}" height="${h}" fill="${el.fill2}"/>` : ''}<rect width="${w}" height="${h}" fill="url(#${id})"/></g>`;
      }
      default: return `<rect width="${w}" height="${h}" ${attrs}/>`;
    }
  }
  function fillAttr(el, id) {
    if (el.fillType === 'gradient') { const c1 = el.g1 || '#2f5bea', c2 = el.g2 || '#e0564b', ang = el.gAngle == null ? 90 : el.gAngle; /* 속성 창의 기본값과 같게 (전에는 색이 비어 검정) */ return { attr: `fill="url(#${id})"`, defs: el.gKind === 'radial' ? `<radialGradient id="${id}"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>` : `<linearGradient id="${id}" gradientTransform="rotate(${ang} .5 .5)"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>` }; }
    return { attr: `fill="${el.fill || 'none'}"`, defs: '' };
  }
  function shapeSVG(el) {
    const w = el.w, h = el.h; const id = 'sg' + el.id;
    const f = el.kind === 'line' ? { attr: 'fill="none"', defs: '' } : fillAttr(el, id);
    const sw = el.kind === 'line' ? (el.strokeW || 0.5) : (el.strokeW || 0);
    const stroke = sw > 0 ? `stroke="${el.kind === 'line' ? (el.stroke || el.fill || '#333') : (el.stroke || '#333')}" stroke-width="${sw}" stroke-linecap="${el.cap || 'butt'}" stroke-linejoin="round" ${el.dash ? `stroke-dasharray="${el.dash}"` : ''}` : (el.kind === 'line' ? 'stroke="#333" stroke-width="0.5"' : '');
    let markers = '';
    if (el.kind === 'line' && (el.arrowEnd || el.arrowStart)) { const c = el.stroke || el.fill || '#333'; markers = `<marker id="ae${el.id}" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0 0 L6 3 L0 6 Z" fill="${c}"/></marker><marker id="as${el.id}" markerWidth="6" markerHeight="6" refX="1" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M6 0 L0 3 L6 6 Z" fill="${c}"/></marker>`; }
    const mk = el.kind === 'line' ? `${el.arrowEnd ? `marker-end="url(#ae${el.id})"` : ''} ${el.arrowStart ? `marker-start="url(#as${el.id})"` : ''}` : '';
    const sh = el.shadow ? `filter:drop-shadow(${el.shX || 0.6}mm ${el.shY || 0.7}mm ${el.shB || 0.5}mm ${rgba(el.shC || '#000000', el.shA == null ? 0.3 : el.shA)});` : '';
    return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="none" style="display:block;overflow:visible;${sh}" xmlns="http://www.w3.org/2000/svg"><defs>${f.defs}${markers}</defs>${shapeBody(el, w, h, `${f.attr} ${stroke} ${mk}`)}</svg>`;
  }
  /* ---------- 펜 경로 ---------- */
  function smoothPath(pts, closed) {
    if (!pts || pts.length < 2) return '';
    if (pts.length === 2) return `M${pts[0][0]} ${pts[0][1]} L${pts[1][0]} ${pts[1][1]}`;
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    const n = pts.length;
    for (let i = 0; i < n - 1; i++) { const p0 = pts[i === 0 ? (closed ? n - 1 : 0) : i - 1], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || (closed ? pts[0] : p2); const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]; d += ` C${c1[0].toFixed(2)} ${c1[1].toFixed(2)} ${c2[0].toFixed(2)} ${c2[1].toFixed(2)} ${p2[0]} ${p2[1]}`; }
    if (closed) d += ' Z';
    return d;
  }
  function pathSVG(el) {
    if (el.d) return dPathSVG(el);
    const w = el.w, h = el.h; const pts = el.pts || []; const id = 'pg' + el.id;
    const f = el.closed && el.fill ? fillAttr(el, id) : { attr: 'fill="none"', defs: '' };
    const d = el.smooth === false ? (pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + (el.closed ? ' Z' : '')) : smoothPath(pts, el.closed);
    const sh = el.shadow ? `filter:drop-shadow(${el.shX || 0.6}mm ${el.shY || 0.7}mm ${el.shB || 0.5}mm ${rgba(el.shC || '#000000', el.shA == null ? 0.3 : el.shA)});` : '';
    return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="none" style="display:block;overflow:visible;${sh}" xmlns="http://www.w3.org/2000/svg"><defs>${f.defs}</defs><path d="${d}" ${f.attr} stroke="${el.stroke || '#333'}" stroke-width="${el.strokeW == null ? 0.8 : el.strokeW}" stroke-linecap="${el.cap || 'round'}" stroke-linejoin="round" ${el.dash ? `stroke-dasharray="${el.dash}"` : ''} vector-effect="non-scaling-stroke"/></svg>`;
  }
  // 벡터 모양(가져온 소식지 장식 등): 원래 좌표(viewBox, px 단위)의 SVG 경로를 그대로. 크기를 바꾸면 모양·선이 함께 늘어남
  function dPathSVG(el) {
    const id = 'pg' + el.id, PXMM = 25.4 / 96;
    let defs = '', fill = 'none';
    if (el.fillType === 'raw' && el.gdef) { defs += el.gdef; fill = `url(#${el.gid})`; }
    else if (el.fillType === 'gradient') { const f = fillAttr(el, id); defs += f.defs; fill = `url(#${id})`; }
    else if (el.fill) fill = el.fill;
    const sw = el.stroke && el.strokeW > 0 ? el.strokeW / PXMM : 0;
    const stroke = sw ? `stroke="${el.stroke}" stroke-width="${Math.round(sw * 100) / 100}" stroke-linecap="${el.cap || 'butt'}" stroke-linejoin="${el.join || 'miter'}"${el.strokeA != null ? ` stroke-opacity="${el.strokeA}"` : ''}${el.dash ? ` stroke-dasharray="${el.dash}"` : ''}${el.strokeUnder ? ' paint-order="stroke"' : ''}` : '';
    let body = `<path d="${el.d}" fill="${fill}"${el.fillA != null && fill !== 'none' ? ` fill-opacity="${el.fillA}"` : ''}${el.rule ? ` fill-rule="${el.rule}"` : ''} ${stroke}/>`;
    (el.clipD ? String(el.clipD).split('|') : []).forEach((cd, i) => { defs += `<clipPath id="${id}c${i}"><path d="${cd}"/></clipPath>`; body = `<g clip-path="url(#${id}c${i})">${body}</g>`; });
    const sh = el.shadow ? `filter:drop-shadow(${el.shX || 0.6}mm ${el.shY || 0.7}mm ${el.shB || 0.5}mm ${rgba(el.shC || '#000000', el.shA == null ? 0.3 : el.shA)});` : '';
    return `<svg viewBox="0 0 ${el.vw} ${el.vh}" width="100%" height="100%" preserveAspectRatio="none" style="display:block;overflow:visible;${sh}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${body}</svg>`;
  }
  /* ---------- 이미지 ---------- */
  const CLIPS = [['none', '없음'], ['circle', '원'], ['rounded', '둥근 모서리'], ['star', '별'], ['hexagon', '육각형'], ['heart', '하트'], ['diamond', '마름모'], ['blob', '물방울'], ['tri', '삼각형'], ['pill', '알약'], ['arch', '아치']];
  // w·h: 요소 크기(px). path()는 % 단위를 못 써서 하트는 실제 크기로 그림, 둥근 모서리는 가로세로가 달라도 같은 둥글기
  const HEART = [[0.5, 0.95], ['C', 0.1, 0.62, -0.05, 0.28, 0.25, 0.12], ['C', 0.4, 0.03, 0.5, 0.2, 0.5, 0.3], ['C', 0.5, 0.2, 0.6, 0.03, 0.75, 0.12], ['C', 1.05, 0.28, 0.9, 0.62, 0.5, 0.95]];
  function clipPath(k, w, h) {
    w = w || 100; h = h || 100; const f = v => Math.round(v * 100) / 100;
    switch (k) {
      case 'circle': return 'ellipse(50% 50% at 50% 50%)';
      case 'rounded': return `inset(0 round ${f(Math.min(w, h) * 0.12)}px)`;
      case 'pill': return 'inset(0 round 999px)';
      case 'arch': return `inset(0 round ${f(w / 2)}px ${f(w / 2)}px 0 0)`;  // 위가 반원인 아치 창 (11/21)
      case 'star': return 'polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)';
      case 'hexagon': return 'polygon(25% 5%,75% 5%,100% 50%,75% 95%,25% 95%,0% 50%)';
      case 'diamond': return 'polygon(50% 0,100% 50%,50% 100%,0 50%)';
      case 'tri': return 'polygon(50% 0,100% 100%,0 100%)';
      case 'heart': return `path('M${f(HEART[0][0] * w)} ${f(HEART[0][1] * h)} ${HEART.slice(1).map(c => 'C' + [1, 3, 5].map(i => `${f(c[i] * w)} ${f(c[i + 1] * h)}`).join(' ')).join(' ')}Z')`; // 작은따옴표: style="" 속성 안에 들어가므로
      case 'blob': return 'polygon(60% 4%,86% 14%,98% 42%,90% 74%,66% 96%,34% 94%,10% 76%,2% 46%,14% 16%,36% 4%)';
      default: return '';
    }
  }
  function imageFilter(el) {
    const f = el.fx || {}; const parts = [];
    if (f.bri != null && f.bri !== 100) parts.push(`brightness(${f.bri}%)`);
    if (f.con != null && f.con !== 100) parts.push(`contrast(${f.con}%)`);
    if (f.sat != null && f.sat !== 100) parts.push(`saturate(${f.sat}%)`);
    if (f.hue) parts.push(`hue-rotate(${f.hue}deg)`);
    if (f.blur) parts.push(`blur(${f.blur}mm)`);
    if (f.gray) parts.push(`grayscale(${f.gray}%)`);
    if (f.sepia) parts.push(`sepia(${f.sepia}%)`);
    if (f.inv) parts.push('invert(100%)');
    return parts.length ? `filter:${parts.join(' ')};` : '';
  }
  const IMG_PRESETS = [['none', '원본', {}], ['bw', '흑백', { gray: 100, con: 110 }], ['warm', '따뜻하게', { sepia: 30, sat: 120, bri: 105 }], ['cool', '차갑게', { hue: 15, sat: 90, bri: 102 }], ['vivid', '선명하게', { sat: 150, con: 115 }], ['soft', '부드럽게', { con: 90, bri: 108, sat: 90 }], ['retro', '레트로', { sepia: 50, con: 95, sat: 80 }], ['dark', '어둡게', { bri: 75, con: 115 }]];
  return { TEXT_FX_DEF, textStyle, warpSVG, TEXT_PRESETS, SHAPES, shapeSVG, pathSVG, smoothPath, CLIPS, clipPath, imageFilter, IMG_PRESETS, rgba };
})();
