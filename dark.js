// 영상 편집 모드의 어두운 화면 (12/10 팀장님 「영상 편집모드에서는 전체 화면·모든 메뉴가 다크모드로」)
// 메뉴가 수백 가지라 색을 하나하나 다시 적지 않고, app.css의 색 선언을 실행 중에 읽어 어두운 색으로 바꾼 규칙을 한 번에 만듦.
//  · 새 메뉴를 app.css에 추가해도 저절로 어두워짐. 특별히 다듬을 곳만 app.css 끝의 「영상 편집 모드(어두운 화면)」에 적음
//  · 문서 내용(.sheet 안)과 인쇄에는 절대 닿지 않음 — 내보내기 그림은 화면에 보이는 색을 그대로 굳히므로 물려받는 변수·글자색도 원래대로 되돌림
window.NC = window.NC || {};
NC.dark = (function () {
  const SKIP = ':not(:where(.sheet,.sheet *,#printRoot,#printRoot *))', NAMED = { white: [255, 255, 255, 1], black: [0, 0, 0, 1], red: [255, 0, 0, 1], gray: [128, 128, 128, 1], grey: [128, 128, 128, 1] };
  /* 원래 어두운 부품(타임라인·결과 화면)은 그대로 */
  const DARK = /^(?:\.stage\S*\s+)?(?:\.vtl|#vtl|\.tl-(?!menu)|\.pgm|\.th\b|\.tltip|\.vprev|\.vmode-in|#missBar|#pgmGrip|\.mon\b|\.mon-|#edMon|\.src-|#srcBox|#pgmSafe|\.toast|#toast|\.mt\b)/;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function parse(t) {
    t = t.trim().toLowerCase(); if (NAMED[t]) return NAMED[t].slice();
    let m = t.match(/^#([0-9a-f]{3,8})$/); if (m) { let h = m[1]; if (h.length < 6) h = [...h].map(x => x + x).join(''); const n = i => parseInt(h.slice(i, i + 2), 16); return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1]; }
    m = t.match(/^rgba?\(([^()]+)\)$/); if (m) { const p = m[1].split(/[\s,\/]+/).filter(Boolean).map(x => x.endsWith('%') ? parseFloat(x) / 100 : Number(x)); if (p.length >= 3 && p.every(x => isFinite(x))) return [p[0], p[1], p[2], p[3] == null ? 1 : p[3]]; }
    return null;
  }
  function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, c = mx - mn; let h = 0; if (c) { h = mx === r ? ((g - b) / c) % 6 : mx === g ? (b - r) / c + 2 : (r - g) / c + 4; h *= 60; if (h < 0) h += 360; } return { h, s: c ? c / (1 - Math.abs(2 * l - 1)) : 0, l, c }; }
  const out = (h, s, l, a) => a < 1 ? `hsla(${Math.round(h)},${Math.round(clamp(s, 0, 1) * 100)}%,${Math.round(clamp(l, 0, 1) * 1000) / 10}%,${a})` : `hsl(${Math.round(h)},${Math.round(clamp(s, 0, 1) * 100)}%,${Math.round(clamp(l, 0, 1) * 1000) / 10}%)`;
  // 색 바꾸기: 바탕 / 글자 / 테두리. null이면 그대로
  function bg([r, g, b, a]) {
    const { h, s, l, c } = hsl(r, g, b); if (a === 0) return null;
    if (a < 1 && l < 0.35) return a <= 0.2 ? `rgba(255,255,255,${a})` : null;      // 옅은 어두운 덮개 → 옅은 흰 덮개
    if (l > 0.86) return c < 0.07 ? out(220, 0.17, 0.145 + (1 - l) * 0.8, a) : out(h, Math.min(0.5, s * 0.5), 0.17 + (1 - l) * 0.6, a);
    if (l > 0.55 && c < 0.12) return out(220, 0.13, 0.26 + (0.86 - l) * 0.5, a);
    return null;
  }
  function fg([r, g, b, a]) {
    const { h, s, l, c } = hsl(r, g, b);
    if (c < 0.2 && l < 0.5) return out(220, 0.18, 0.95 - l * 0.75, a);
    if (c < 0.12 && l < 0.68) return out(220, 0.12, 0.66, a);
    if (c >= 0.2 && l < 0.68) return out(h, Math.min(0.9, s), 0.72, a);
    return null;
  }
  function bd([r, g, b, a]) {
    const { h, s, l, c } = hsl(r, g, b);
    if (a < 1 && l < 0.35) return a <= 0.3 ? `rgba(255,255,255,${a})` : null;
    if (a < 1) return null;
    if (l > 0.6 && c < 0.12) return out(220, 0.14, 0.24 + (1 - l) * 0.6, a);
    if (l > 0.78) return out(h, Math.min(0.4, s * 0.5), 0.36, a);
    if (l < 0.4 && c < 0.2) return out(220, 0.15, 0.7, a);
    return null;
  }
  const COL = /#[0-9a-f]{3,8}\b|rgba?\([^()]*\)|\b(?:white|black)\b/gi;
  const swap = (v, f) => v.replace(/url\([^)]*\)|"[^"]*"|'[^']*'|#[0-9a-f]{3,8}\b|rgba?\([^()]*\)|\b(?:white|black)\b/gi, m => { if (/^(url|"|')/i.test(m)) return m; const p = parse(m); if (!p) return m; const n = f(p); return n || m; });
  function decls(css) { const o = []; let cur = '', d = 0, q = ''; for (const ch of css) { if (q) { if (ch === q) q = ''; } else if (ch === '"' || ch === "'") q = ch; else if (ch === '(') d++; else if (ch === ')') d--; if (ch === ';' && !d && !q) { o.push(cur); cur = ''; } else cur += ch; } o.push(cur); return o.map(x => { const i = x.indexOf(':'); return i < 0 ? null : [x.slice(0, i).trim(), x.slice(i + 1).trim()]; }).filter(Boolean); }
  const isBg = p => /^background/.test(p), isBd = p => /^border(?!-(radius|collapse|spacing|.*-radius))/.test(p) || /^outline|^column-rule/.test(p), isFg = p => /^(color|fill|stroke|caret-color|text-decoration-color|-webkit-text-fill-color)$/.test(p);
  function body(css) {
    const D = decls(css); let o = '', keep = false;
    D.forEach(([p, v]) => { if (isBg(p)) (v.match(COL) || []).forEach(t => { const c = parse(t); if (c && c[3] > 0.5 && !bg(c)) keep = true; }); });   // 진한 바탕을 그대로 두는 규칙은 글자색도 그대로
    D.forEach(([p, v]) => {
      if (isBg(p)) o += `${p}:${swap(v, bg)};`; else if (isBd(p)) o += `${p}:${keep ? v : swap(v, bd)};`; else if (isFg(p)) o += `${p}:${keep ? v : swap(v, fg).replace(/var\(--brand\)/g, '#b6c7ff')};`; else if (p === 'box-shadow') o += `${p}:${v.replace(/(^|[\s,])(#fff(?:fff)?|white|rgb\(255, ?255, ?255\))(?=[\s,]|$)/gi, '$1#1e222b')};`;
    });
    return o;
  }
  function splitSel(s) { const o = []; let d = 0, c = ''; for (const ch of s) { if (ch === '(' || ch === '[') d++; else if (ch === ')' || ch === ']') d--; if (ch === ',' && !d) { o.push(c); c = ''; } else c += ch; } o.push(c); return o.map(x => x.trim()).filter(Boolean); }
  function sel(s) {
    if (/^(:root|html)\b/.test(s) || DARK.test(s)) return '';
    const i = s.search(/::[a-z-]+(\([^)]*\))?(:[a-z-]+)*$/i), a = i < 0 ? s : s.slice(0, i), b = i < 0 ? '' : s.slice(i);
    if (/^body(?![\w-])/.test(a)) return a === 'body' ? `body:where(.vdark)${b}` : `body:where(.vdark)${a.slice(4)}${SKIP}${b}`;
    return `:where(body.vdark) ${a || '*'}${SKIP}${b}`;
  }
  function rules(list) {
    let o = '';
    for (const r of list) {
      if (r.type === 1) { if (!r.style) continue; const b = body(r.style.cssText); if (!b) continue; const s = splitSel(r.selectorText).map(sel).filter(Boolean).join(','); if (s) o += `${s}{${b}}\n`; }
      else if (r.type === 4) { if (/print/.test(r.media.mediaText)) continue; const x = rules(r.cssRules); if (x) o += `@media ${r.media.mediaText}{${x}}\n`; }
      else if (r.type === 12 || (window.CSSContainerRule && r instanceof CSSContainerRule)) { const x = rules(r.cssRules), head = r.cssText.slice(0, r.cssText.indexOf('{')); if (x) o += `${head}{${x}}\n`; }
    }
    return o;
  }
  const VARS = '--ui-bg:#14171d;--ui-panel:#1e222b;--ui-fg:#e9ecf3;--ui-fg2:#cdd3df;--ui-muted:#9aa3b5;--ui-line:#333947;--ui-line2:#454c5c;--ui-field:#282d38;--ui-accent:#4a78f5;--ui-accent-hover:#6690ff;--ui-accent-press:#3a66dd;--ui-accent-soft:#253357;--ui-stage:#0f1115;--ui-danger:#ff8585;--ui-ai:#b59bff;--ui-ai-soft:#31284a;--ui-ring:rgba(110,150,255,.55);--g50:#1a1e26;--g100:#22262f;--g200:#2c313c;--g300:#3c4351;--g500:#9aa3b5;--g700:#cdd3df;--g900:#f0f2f7;--sh:0 1px 2px rgba(0,0,0,.4);--sh-1:0 1px 2px rgba(0,0,0,.4);--sh-2:0 0 0 1px #333947,0 4px 12px rgba(0,0,0,.45);--sh-3:0 0 0 1px #333947,0 12px 32px rgba(0,0,0,.5);--sh-4:0 0 0 1px #333947,0 24px 64px rgba(0,0,0,.6);';
  // 문서 내용은 원래 색: :root의 변수를 그대로 다시 적음
  function rootVars(list) { let o = ''; for (const r of list) if (r.type === 1 && r.selectorText === ':root') for (const [p, v] of decls(r.style.cssText)) if (/^--(ui|g\d|sh|brand)/.test(p)) o += `${p}:${v};`; return o; }
  let st = null, key = '';
  const sheets = () => [...document.styleSheets].filter(s => s.ownerNode !== st && (!s.href || s.href.startsWith(location.origin)) && !(s.href || '').includes('/fonts/'));
  function build() {
    const L = []; sheets().forEach(s => { try { L.push(s.cssRules); } catch (e) {} });
    const k = L.map(x => x.length).join(); if (st && k === key) return; key = k;
    if (!st) { st = document.createElement('style'); st.id = 'nc-dark'; }
    let css = `body.vdark{${VARS}color-scheme:dark}\n`, root = ''; L.forEach(x => { try { css += rules(x); root += rootVars(x); } catch (e) { console.warn('dark', e); } });
    css += `:where(body.vdark) :where(.sheet,#printRoot){${root}color:#1b2130;color-scheme:light}\n`;
    st.textContent = css; document.head.appendChild(st);
  }
  function set(on) { if (on) { try { build(); } catch (e) { console.warn('dark', e); } } document.body.classList.toggle('vdark', !!on); if (st && st.sheet) st.disabled = !on; }
  return { set, build };
})();
