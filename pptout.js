// PowerPoint로 저장할 때 요소를 하나씩 따로 (12/11 관장님 「요소·글상자 등을 파워포인트에서 복사해서 다른 슬라이드에 넣고 싶다」)
// · 도형·선·펜 경로 → PowerPoint 도형 (색·크기를 거기서 고칠 수 있음)  · 사진·요소·특수 글자 → 배경이 투명한 그림 한 장씩
// · 공방에서 묶은 것 → PowerPoint 묶음  · 16:9·4:3 화면 문서는 PowerPoint 표준 크기(13.33×7.5 / 10×7.5인치)로 맞춰 다른 슬라이드에 붙여도 크기가 같게
// app.js의 exportPPTX가 부름: 자리만 잡은 파일(pptxgenjs)을 열어, 이름이 NCE번호인 것을 진짜 모양으로 바꿈
window.NC = window.NC || {};
NC.ppt = (function () {
  const NS = { p: 'http://schemas.openxmlformats.org/presentationml/2006/main', a: 'http://schemas.openxmlformats.org/drawingml/2006/main', r: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships' };
  const E = mm => Math.round((Number(mm) || 0) * 36000);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  const rot60 = d => Math.round((((Number(d) || 0) % 360) + 360) % 360 * 60000) % 21600000;

  /* ---------- 색 ---------- */
  let cx = null;
  function col(c) {  /* CSS 색 → { r, g, b, a } (모르는 색·none은 null) */
    c = String(c == null ? '' : c).trim(); if (!c || c === 'none' || c === 'transparent') return null;
    if (!cx) cx = document.createElement('canvas').getContext('2d');
    cx.fillStyle = '#010203'; cx.fillStyle = c; const a = cx.fillStyle; cx.fillStyle = '#040506'; cx.fillStyle = c; if (cx.fillStyle !== a) return null;
    let m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(a); if (m) return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16), a: 1 };
    m = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?/.exec(a); return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] == null ? 1 : +m[4] } : null;
  }
  /* 섞기(곱하기·스크린)는 PowerPoint에 없음 → 투명도로 바꿔 거의 같은 모양 */
  function unblend(q, mode) {
    if (!q) return q; const f = v => Math.max(0, Math.min(255, v));
    if (mode === 'multiply' || mode === 'darken') { const m = Math.min(q.r, q.g, q.b) / 255, a = 1 - m; return a < 0.004 ? null : { r: f((q.r / 255 - m) / a * 255), g: f((q.g / 255 - m) / a * 255), b: f((q.b / 255 - m) / a * 255), a: a * q.a }; }
    if (mode === 'screen' || mode === 'lighten') { const a = Math.max(q.r, q.g, q.b) / 255; return a < 0.004 ? null : { r: f(q.r / a), g: f(q.g / a), b: f(q.b / a), a: a * q.a }; }
    return q;
  }
  function unblendPixels(data, mode) {
    const mul = mode === 'multiply' || mode === 'darken'; if (!mul && mode !== 'screen' && mode !== 'lighten') return false;
    for (let i = 0; i < data.length; i += 4) { if (!data[i + 3]) continue; const r = data[i], g = data[i + 1], b = data[i + 2]; let a;
      if (mul) { const m = Math.min(r, g, b); a = (255 - m) / 255; if (a < 0.004) { data[i + 3] = 0; continue; } data[i] = (r - m) / a; data[i + 1] = (g - m) / a; data[i + 2] = (b - m) / a; }
      else { a = Math.max(r, g, b) / 255; if (a < 0.004) { data[i + 3] = 0; continue; } data[i] = r / a; data[i + 1] = g / a; data[i + 2] = b / a; }
      data[i + 3] = data[i + 3] * a; }
    return true;
  }
  const hx = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  const clr = (q, op) => { const a = q.a * (op == null ? 1 : op); return `<a:srgbClr val="${(hx(q.r) + hx(q.g) + hx(q.b)).toUpperCase()}">${a < 0.998 ? `<a:alpha val="${Math.max(0, Math.round(a * 100000))}"/>` : ''}</a:srgbClr>`; };

  /* ---------- SVG 경로 → M·L·C·Z ---------- */
  function arc(x1, y1, rx, ry, phi, fa, fs, x2, y2) {
    rx = Math.abs(rx); ry = Math.abs(ry); if (!rx || !ry || (x1 === x2 && y1 === y2)) return [[x1, y1, x2, y2, x2, y2]];
    const p = phi * Math.PI / 180, c = Math.cos(p), s = Math.sin(p), dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, x_ = c * dx + s * dy, y_ = -s * dx + c * dy;
    const l = x_ * x_ / (rx * rx) + y_ * y_ / (ry * ry); if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
    const n = rx * rx * ry * ry - rx * rx * y_ * y_ - ry * ry * x_ * x_, d = rx * rx * y_ * y_ + ry * ry * x_ * x_, k = (fa === fs ? -1 : 1) * Math.sqrt(Math.max(0, n / d)), cx_ = k * rx * y_ / ry, cy_ = -k * ry * x_ / rx;
    const mx = c * cx_ - s * cy_ + (x1 + x2) / 2, my = s * cx_ + c * cy_ + (y1 + y2) / 2, t1 = Math.atan2((y_ - cy_) / ry, (x_ - cx_) / rx); let dt = Math.atan2((-y_ - cy_) / ry, (-x_ - cx_) / rx) - t1;
    if (fs && dt < 0) dt += 2 * Math.PI; if (!fs && dt > 0) dt -= 2 * Math.PI;
    const N = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9)), st = dt / N, al = 4 / 3 * Math.tan(st / 4), out = [], P = (u, v) => [c * u * rx - s * v * ry + mx, s * u * rx + c * v * ry + my];
    for (let i = 0; i < N; i++) { const a = t1 + i * st, b = a + st, p1 = P(Math.cos(a) - al * Math.sin(a), Math.sin(a) + al * Math.cos(a)), p2 = P(Math.cos(b) + al * Math.sin(b), Math.sin(b) - al * Math.cos(b)), p3 = i === N - 1 ? [x2, y2] : P(Math.cos(b), Math.sin(b)); out.push([...p1, ...p2, ...p3]); }
    return out;
  }
  function parse(d) {
    const tk = String(d || '').match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || [], out = []; let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, pk = '';
    const num = () => { const v = Number(tk[i++]); if (!isFinite(v)) throw new Error('path'); return v; };
    /* 호의 깃발(0·1)은 「a1 1 0 011 1」처럼 붙어 쓸 수 있음 */
    const flag = () => { const t = tk[i]; if (t === '0' || t === '1') { i++; return +t; } if (/^[01]/.test(t)) { tk[i] = t.slice(1); return +t[0]; } throw new Error('path'); };
    while (i < tk.length) {
      if (/^[a-zA-Z]$/.test(tk[i])) cmd = tk[i++]; else if (!cmd) throw new Error('path');
      const R = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), bx = R ? x : 0, by = R ? y : 0;
      if (C === 'Z') { out.push(['Z']); x = sx; y = sy; pk = 'Z'; if (i < tk.length && !/^[a-zA-Z]$/.test(tk[i])) throw new Error('path'); continue; }
      if (C === 'M') { x = bx + num(); y = by + num(); sx = x; sy = y; out.push(['M', x, y]); cmd = R ? 'l' : 'L'; }
      else if (C === 'L') { x = bx + num(); y = by + num(); out.push(['L', x, y]); }
      else if (C === 'H') { x = bx + num(); out.push(['L', x, y]); }
      else if (C === 'V') { y = by + num(); out.push(['L', x, y]); }
      else if (C === 'C' || C === 'S') { let a, b; if (C === 'C') { a = bx + num(); b = by + num(); } else { a = pk === 'C' ? 2 * x - px : x; b = pk === 'C' ? 2 * y - py : y; } const c = bx + num(), e = by + num(); x = bx + num(); y = by + num(); out.push(['C', a, b, c, e, x, y]); px = c; py = e; }
      else if (C === 'Q' || C === 'T') { let a, b; if (C === 'Q') { a = bx + num(); b = by + num(); } else { a = pk === 'Q' ? 2 * x - px : x; b = pk === 'Q' ? 2 * y - py : y; } const x0 = x, y0 = y; x = bx + num(); y = by + num(); out.push(['C', x0 + (a - x0) * 2 / 3, y0 + (b - y0) * 2 / 3, x + (a - x) * 2 / 3, y + (b - y) * 2 / 3, x, y]); px = a; py = b; }
      else if (C === 'A') { const rx = num(), ry = num(), ph = num(), fa = flag(), fs = flag(), x0 = x, y0 = y; x = bx + num(); y = by + num(); arc(x0, y0, rx, ry, ph, fa, fs, x, y).forEach(q => out.push(['C', ...q])); }
      else throw new Error('path');
      pk = C === 'S' || C === 'C' ? 'C' : C === 'T' || C === 'Q' ? 'Q' : C;
    }
    return out;
  }
  /* 겹치는 조각을 나란히 채우는 방식(nonzero)은 PowerPoint(번갈아 채움)와 달라질 수 있음 → 조각끼리 테두리가 겹치면 true */
  function overlapSubs(cm) {
    const B = []; let b = null; cm.forEach(c => { if (c[0] === 'M') { b = [1e9, 1e9, -1e9, -1e9]; B.push(b); } if (!b) return; for (let i = 1; i < c.length; i += 2) { b[0] = Math.min(b[0], c[i]); b[1] = Math.min(b[1], c[i + 1]); b[2] = Math.max(b[2], c[i]); b[3] = Math.max(b[3], c[i + 1]); } });
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) if (B[i][0] < B[j][2] && B[i][2] > B[j][0] && B[i][1] < B[j][3] && B[i][3] > B[j][1]) return true; return false;
  }
  function custGeom(cm, vw, vh, open) {
    const K = 1000, n = v => Math.round(v * K), pt = (x, y) => `<a:pt x="${n(x)}" y="${n(y)}"/>`;
    const b = cm.map(c => c[0] === 'M' ? `<a:moveTo>${pt(c[1], c[2])}</a:moveTo>` : c[0] === 'L' ? `<a:lnTo>${pt(c[1], c[2])}</a:lnTo>` : c[0] === 'C' ? `<a:cubicBezTo>${pt(c[1], c[2])}${pt(c[3], c[4])}${pt(c[5], c[6])}</a:cubicBezTo>` : '<a:close/>').join('');
    return `<a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="0" t="0" r="r" b="b"/><a:pathLst><a:path w="${n(vw)}" h="${n(vh)}"${open ? ' fill="none"' : ''}>${b}</a:path></a:pathLst></a:custGeom>`;
  }
  const prst = (k, av) => `<a:prstGeom prst="${k}"><a:avLst>${av || ''}</a:avLst></a:prstGeom>`;
  const roundRect = (r, w, h) => r > 0 ? prst('roundRect', `<a:gd name="adj" fmla="val ${Math.round(Math.min(0.5, r / Math.min(w, h)) * 100000)}"/>`) : prst('rect');

  /* 그림자 (mm) */
  function shadowXML(dx, dy, blur, color, a) { const q = col(color) || { r: 0, g: 0, b: 0, a: 1 }; return `<a:effectLst><a:outerShdw blurRad="${E(Math.max(0, blur))}" dist="${E(Math.hypot(dx, dy))}" dir="${rot60(Math.atan2(dy, dx) * 180 / Math.PI)}" algn="ctr" rotWithShape="1">${clr(q, a)}</a:outerShdw></a:effectLst>`; }
  function lnXML(w, q, op, o) {
    o = o || {}; if (!(w > 0) || !q) return '<a:ln><a:noFill/></a:ln>';
    let dash = ''; if (o.dash) { let d = String(o.dash).split(/[\s,]+/).map(Number).filter(v => isFinite(v) && v >= 0); if (d.length % 2) d = d.concat(d); if (d.length && d.some(v => v > 0)) { dash = '<a:custDash>'; for (let i = 0; i < d.length; i += 2) dash += `<a:ds d="${Math.max(1000, Math.round(d[i] / w * 100000))}" sp="${Math.max(1000, Math.round(d[i + 1] / w * 100000))}"/>`; dash += '</a:custDash>'; } }
    return `<a:ln w="${Math.max(1, Math.min(20116800, E(w)))}" cap="${o.cap === 'round' ? 'rnd' : o.cap === 'square' ? 'sq' : 'flat'}"><a:solidFill>${clr(q, op)}</a:solidFill>${dash || '<a:prstDash val="solid"/>'}${o.join === 'miter' ? '<a:miter lim="800000"/>' : '<a:round/>'}${o.head ? '<a:headEnd type="triangle" w="lg" len="lg"/>' : ''}${o.tail ? '<a:tailEnd type="triangle" w="lg" len="lg"/>' : ''}</a:ln>`;
  }

  /* ---------- 도형·선·경로 하나 → PowerPoint 도형 (못 옮기는 모양이면 null → 그림으로) ---------- */
  function native(el) {
    try {
      if (el.type !== 'shape' && el.type !== 'path') return null;
      if (!(el.w > 0) || !(el.h > 0) || ['checker', 'grid', 'dots'].includes(el.kind) || el.attSvg || el.attIcon || el.attKey || el.attFrame || el.clipD || el.fillType === 'raw' || el.strokeUnder) return null;
      if (el.blend && !['normal', 'multiply', 'darken', 'screen', 'lighten'].includes(el.blend)) return null;
      const svg = new DOMParser().parseFromString(el.type === 'shape' ? NC.fx.shapeSVG(el) : NC.fx.pathSVG(el), 'image/svg+xml').documentElement; if (!svg || svg.nodeName !== 'svg') return null;
      const ns = [...svg.children].filter(n => n.nodeName !== 'defs'); if (ns.length !== 1 || ns[0].nodeName === 'g') return null;
      const n = ns[0], at = (k, d) => { const v = n.getAttribute(k); return v == null ? d : v; }, [, , vw, vh] = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number); if (!(vw > 0) || !(vh > 0)) return null;
      const op = el.opacity == null ? 1 : Number(el.opacity), bl = el.blend && el.blend !== 'normal' ? el.blend : '', sx = el.w / vw, sy = el.h / vh, sk = at('vector-effect') === 'non-scaling-stroke' ? 25.4 / 96 : (sx + sy) / 2;
      const fop = Number(at('fill-opacity', 1)), sop = Number(at('stroke-opacity', 1)), sw = Number(at('stroke-width', 0)) * sk, sq = unblend(col(at('stroke')), bl);
      const ln = o => lnXML(sw, sq, op * sop, Object.assign({ dash: (at('stroke-dasharray') || '').split(/[\s,]+/).map(v => v && Number(v) * sk).filter(v => v !== '').join(' '), cap: at('stroke-linecap'), join: at('stroke-linejoin', 'miter') }, o));
      const eff = el.shadow ? shadowXML(Number(el.shX) || 0.6, Number(el.shY) || 0.7, Number(el.shB) || 0.5, el.shC || '#000000', (el.shA == null ? 0.3 : Number(el.shA)) * op) : '';
      let fill = '<a:noFill/>'; const fa = at('fill', '#000000');
      if (/^url\(/.test(fa)) { if (el.fillType !== 'gradient') return null; const c1 = unblend(col(el.g1 || '#2f5bea'), bl), c2 = unblend(col(el.g2 || '#e0564b'), bl); if (!c1 || !c2) return null; const gs = (a, b) => `<a:gsLst><a:gs pos="0">${clr(a, op * fop)}</a:gs>${el.gKind === 'radial' ? `<a:gs pos="70711">${clr(b, op * fop)}</a:gs>` : ''}<a:gs pos="100000">${clr(b, op * fop)}</a:gs></a:gsLst>`;
        fill = el.gKind === 'radial' ? `<a:gradFill rotWithShape="1">${gs(c1, c2)}<a:path path="circle"><a:fillToRect l="50000" t="50000" r="50000" b="50000"/></a:path></a:gradFill>` : `<a:gradFill rotWithShape="1">${gs(c1, c2)}<a:lin ang="${rot60(el.gAngle == null ? 90 : el.gAngle)}" scaled="1"/></a:gradFill>`; }
      else if (fa !== 'none') { const q = unblend(col(fa), bl); if (q) fill = `<a:solidFill>${clr(q, op * fop)}</a:solidFill>`; else if (col(fa) === null && !/^(transparent|)$/.test(fa)) return null; }
      const B = { x: el.x, y: el.y, w: el.w, h: el.h }; let geom = '', line = false, L = ln();
      switch (n.nodeName) {
        case 'rect': { const x = Number(at('x', 0)), y = Number(at('y', 0)), w = Number(at('width')), h = Number(at('height')), r = Math.min(Number(at('rx', 0)) || 0, w / 2, h / 2); if (!(w > 0 && h > 0)) return null; B.x += x * sx; B.y += y * sy; B.w = w * sx; B.h = h * sy; geom = roundRect(r, w, h); break; }
        case 'ellipse': { const rx = Number(at('rx')), ry = Number(at('ry')); if (!(rx > 0 && ry > 0)) return null; B.x += (Number(at('cx')) - rx) * sx; B.y += (Number(at('cy')) - ry) * sy; B.w = 2 * rx * sx; B.h = 2 * ry * sy; geom = prst('ellipse'); break; }
        case 'line': line = true; B.y += el.h / 2; B.h = 0; geom = prst('line'); fill = ''; L = ln({ head: !!el.arrowStart, tail: !!el.arrowEnd }); break;
        case 'polygon': { const p = (at('points') || '').trim().split(/[\s,]+/).map(Number), cm = []; for (let i = 0; i + 1 < p.length; i += 2) cm.push([i ? 'L' : 'M', p[i], p[i + 1]]); if (cm.length < 3) return null; cm.push(['Z']); geom = custGeom(cm, vw, vh); break; }
        case 'path': { const cm = parse(at('d')); if (cm.length < 2 || cm.length > 6000) return null; if (fa !== 'none' && at('fill-rule') !== 'evenodd' && overlapSubs(cm)) return null; geom = custGeom(cm, vw, vh, fa === 'none'); break; }
        default: return null;
      }
      const xf = `<a:xfrm${rot60(el.rot) ? ` rot="${rot60(el.rot)}"` : ''}><a:off x="${E(B.x)}" y="${E(B.y)}"/><a:ext cx="${Math.max(line ? 0 : 1, E(B.w))}" cy="${Math.max(line ? 0 : 1, E(B.h))}"/></a:xfrm>`;
      if (line) return (id, nm) => `<p:cxnSp><p:nvCxnSpPr><p:cNvPr id="${id}" name="${esc(nm)}"/><p:cNvCxnSpPr/><p:nvPr/></p:nvCxnSpPr><p:spPr>${xf}${geom}${L}${eff}</p:spPr></p:cxnSp>`;
      return (id, nm) => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${esc(nm)}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${xf}${geom}${fill}${L}${eff}</p:spPr><p:txBody><a:bodyPr wrap="square" rtlCol="0" anchor="ctr"/><a:lstStyle/><a:p><a:pPr algn="ctr"/><a:endParaRPr lang="ko-KR" altLang="en-US"/></a:p></p:txBody></p:sp>`;
    } catch (e) { return null; }
  }

  /* ---------- 사진: 둥근 모서리·원·테두리·그림자·투명도는 PowerPoint 기능으로 (그림은 네모 그대로 JPEG — 가볍고, 거기서 자르기도 가능) ---------- */
  function photoLook(el) {
    if (el.type !== 'image' || (el.blend && el.blend !== 'normal') || !['', 'none', 'circle', 'rounded', 'pill'].includes(el.clip || '')) return null;
    const bw = el.border ? Number(el.borderW) || 0.5 : 0, cl = el.clip || 'none'; if (!(el.radius > 0) && cl === 'none' && !bw && !el.shadow && !(el.opacity < 1)) return null;
    if (cl !== 'none' && (bw || el.radius > 0)) return null;  /* 오려낸 사진에 테두리까지 겹치면 그림 그대로 */
    const m = Math.min(el.w, el.h), r = cl === 'rounded' ? m * 0.12 : cl === 'pill' ? m / 2 : Number(el.radius) || 0;
    return { inset: bw / 2, geom: cl === 'circle' ? prst('ellipse') : roundRect(Math.max(0, r - bw / 2), el.w - bw, el.h - bw), tail: (bw ? lnXML(bw, col(el.border) || { r: 0, g: 0, b: 0, a: 1 }, 1, { join: 'miter' }) : '') + (el.shadow ? shadowXML(Number(el.shX) || 0.8, Number(el.shY) || 0.8, Number(el.shB) || 0.8, el.shC || '#000000', el.shA == null ? 0.3 : Number(el.shA)) : ''), alpha: el.opacity == null ? 1 : Number(el.opacity) };
  }

  /* ---------- 표준 슬라이드 크기 배율 ---------- */
  function slideScale(wIn, hIn) {
    const near = (a, b) => Math.abs(a / b - 1) < 0.006; let k = 1;
    if (near(wIn / hIn, 16 / 9)) k = 40 / 3 / wIn; else if (near(wIn / hIn, 4 / 3)) k = 10 / wIn;
    else if (Math.max(wIn, hIn) > 56) k = 56 / Math.max(wIn, hIn);  /* PowerPoint 한계 56인치 */
    return Math.abs(k - 1) < 0.002 ? 1 : k;
  }
  /* 슬라이드 글 속 모든 길이·글자 크기에 배율 */
  function scaleXML(x, k) {
    const m = v => Math.round(Number(v) * k), attrs = (tag, names, min) => { x = x.replace(new RegExp(`<(?:a|p):(?:${tag})\\b[^>]*>`, 'g'), t => t.replace(new RegExp(`(\\s(?:${names}))="(-?\\d+)"`, 'g'), (_, n, v) => `${n}="${min != null && +v > 0 ? Math.max(min, m(v)) : m(v)}"`)); };
    attrs('off|chOff', 'x|y'); attrs('ext|chExt|sldSz', 'cx|cy'); attrs('gridCol', 'w'); attrs('tr', 'h');
    attrs('rPr|endParaRPr|defRPr', 'sz', 100); attrs('rPr|endParaRPr|defRPr', 'spc'); attrs('pPr', 'marL|marR|indent'); attrs('bodyPr', 'lIns|tIns|rIns|bIns'); attrs('tcPr', 'marL|marR|marT|marB');
    attrs('ln|lnL|lnR|lnT|lnB|lnTlToBr|lnBlToTr', 'w', 1); attrs('outerShdw|innerShdw', 'blurRad|dist'); attrs('spcPts|buSzPts', 'val');
    return x;
  }

  /* ---------- 파일 마무리: NCE번호 자리를 진짜 도형으로 · 이름 붙이기 · 묶기 · 같은 그림 하나로 · 크기 맞추기 ----------
     slides[i] = 그 슬라이드에 넣은 차례대로 [{ name, group, native(id,name)→xml, look(사진 모양) }] · k = 배율 */
  async function finish(blob, slides, k) {
    const zip = await JSZip.loadAsync(blob);
    for (let i = 0; i < slides.length; i++) {
      const f = `ppt/slides/slide${i + 1}.xml`, zf = zip.file(f); if (!zf) continue; const M = slides[i]; let x = await zf.async('string');
      if (M && M.length) {
        const d = new DOMParser().parseFromString(x, 'application/xml'); if (d.getElementsByTagName('parsererror').length) throw new Error('slide xml');
        const tree = d.getElementsByTagNameNS(NS.p, 'spTree')[0], frag = s => { const q = new DOMParser().parseFromString(`<w xmlns:a="${NS.a}" xmlns:p="${NS.p}" xmlns:r="${NS.r}">${s}</w>`, 'application/xml'); if (q.getElementsByTagName('parsererror').length) throw new Error('shape xml'); return [...q.documentElement.childNodes].map(n => d.importNode(n, true)); };
        const byN = new Map(); let id = 100;
        [...tree.children].forEach(c => { const p = c.getElementsByTagNameNS(NS.p, 'cNvPr')[0], m = p && /^NCE(\d+)/.exec(p.getAttribute('name') || ''); if (m) byN.set(Number(m[1]), c); });
        M.forEach((o, n) => { let c = byN.get(n); if (!c) return;
          if (o.native) { const q = frag(o.native(id++, o.name))[0]; c.replaceWith(q); byN.set(n, q); return; }
          const p = c.getElementsByTagNameNS(NS.p, 'cNvPr')[0]; p.setAttribute('name', o.name); p.setAttribute('id', String(id++)); if (p.getAttribute('descr') || c.localName === 'pic') p.setAttribute('descr', o.alt || o.name);
          if (o.look) { const g = c.getElementsByTagNameNS(NS.a, 'prstGeom')[0]; if (g) { const par = g.parentNode; frag(o.look.geom + o.look.tail).forEach(q => par.insertBefore(q, g)); g.remove(); }
            if (o.look.alpha < 0.998) { const b = c.getElementsByTagNameNS(NS.a, 'blip')[0]; if (b) b.insertBefore(frag(`<a:alphaModFix amt="${Math.round(o.look.alpha * 100000)}"/>`)[0], b.firstChild); } } });
        group(d, tree, M, byN, frag, () => id++);
        x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + new XMLSerializer().serializeToString(d).replace(/^<\?xml[^>]*\?>\s*/, '');
      }
      zip.file(f, k !== 1 ? scaleXML(x, k) : x);
    }
    if (k !== 1) for (const f of Object.keys(zip.files).filter(n => /^ppt\/(slideLayouts|slideMasters)\/[^/]+\.xml$/.test(n) || n === 'ppt/presentation.xml')) zip.file(f, scaleXML(await zip.file(f).async('string'), k));
    await dedupe(zip);
    return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 }, mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
  }
  /* 요소 하나가 차지하는 네모(회전 포함, EMU) */
  function box(n) {
    const xf = [...n.getElementsByTagNameNS(NS.a, 'xfrm'), ...n.getElementsByTagNameNS(NS.p, 'xfrm')][0]; if (!xf) return null; const o = xf.getElementsByTagNameNS(NS.a, 'off')[0], e = xf.getElementsByTagNameNS(NS.a, 'ext')[0]; if (!o || !e) return null;
    const x = +o.getAttribute('x'), y = +o.getAttribute('y'), w = +e.getAttribute('cx'), h = +e.getAttribute('cy'), r = (+xf.getAttribute('rot') || 0) / 60000 * Math.PI / 180, W = Math.abs(Math.cos(r)) * w + Math.abs(Math.sin(r)) * h, H = Math.abs(Math.sin(r)) * w + Math.abs(Math.cos(r)) * h, cx_ = x + w / 2, cy_ = y + h / 2;
    return [Math.round(cx_ - W / 2), Math.round(cy_ - H / 2), Math.round(cx_ + W / 2), Math.round(cy_ + H / 2)];
  }
  function group(d, tree, M, byN, frag, nid) {
    const G = new Map(); M.forEach((o, n) => { if (o.group && byN.has(n)) { if (!G.has(o.group)) G.set(o.group, []); G.get(o.group).push(n); } });
    const hit = (a, b) => a && b && a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
    G.forEach(ns => { if (ns.length < 2) return; const nodes = ns.map(n => byN.get(n)); if (nodes.some(n => n.localName === 'graphicFrame')) return;  /* PowerPoint는 표를 묶지 못함 */
      /* 사이에 낀 다른 것과 겹치면 앞뒤 차례가 바뀌므로 묶지 않음 */
      const all = [...tree.children], idx = nodes.map(n => all.indexOf(n)), last = Math.max(...idx), bs = nodes.map(box); if (bs.some(b => !b)) return;
      for (let j = Math.min(...idx) + 1; j < last; j++) { if (idx.includes(j)) continue; const b = box(all[j]); if (!b) return; for (let q = 0; q < idx.length; q++) if (idx[q] < j && hit(bs[q], b)) return; }
      const x0 = Math.min(...bs.map(b => b[0])), y0 = Math.min(...bs.map(b => b[1])), w = Math.max(1, Math.max(...bs.map(b => b[2])) - x0), h = Math.max(1, Math.max(...bs.map(b => b[3])) - y0);
      const g = frag(`<p:grpSp><p:nvGrpSpPr><p:cNvPr id="${nid()}" name="묶음"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="${x0}" y="${y0}"/><a:ext cx="${w}" cy="${h}"/><a:chOff x="${x0}" y="${y0}"/><a:chExt cx="${w}" cy="${h}"/></a:xfrm></p:grpSpPr></p:grpSp>`)[0];
      tree.insertBefore(g, all[last].nextSibling); nodes.forEach(n => g.appendChild(n)); });
  }
  /* 쪽마다 되풀이되는 같은 그림(로고·바탕)은 한 번만 담음 */
  async function dedupe(zip) {
    const seen = new Map(), map = new Map();
    for (const f of Object.keys(zip.files).filter(n => /^ppt\/media\/[^/]+$/.test(n))) { const u = await zip.file(f).async('uint8array'); const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', u))].map(v => v.toString(16).padStart(2, '0')).join('') + f.slice(f.lastIndexOf('.')); if (seen.has(h)) map.set(f.split('/').pop(), seen.get(h)); else seen.set(h, f.split('/').pop()); }
    if (!map.size) return; for (const f of Object.keys(zip.files).filter(n => /\.rels$/.test(n))) { const x = await zip.file(f).async('string'), y = x.replace(/Target="(\.\.\/media\/)([^"]+)"/g, (m, p, n) => map.has(n) ? `Target="${p}${map.get(n)}"` : m); if (y !== x) zip.file(f, y); }
    map.forEach((_, n) => zip.remove('ppt/media/' + n));
  }
  return { native, photoLook, unblendPixels, slideScale, scaleXML, finish, parse };
})();
