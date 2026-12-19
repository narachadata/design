// 파이널컷 프로 편집 파일(.fcpxml) 읽기 — 글자만 읽고 화면·문서는 건드리지 않음 (app.js 의 fcpOpen 이 문서로 만듦)
// 형식: 파이널컷에 들어 있는 FCPXMLv1_0~1_15.dtd 기준. 시간은 "49331/30s" 같은 분수라 장수 오차 없이 계산
//   spine = 본 줄(차례로 이어짐) · lane 양수 = 위에 겹침, 음수 = 아래(소리) · offset = 부모 시간에서의 자리 · start = 자기 시간의 시작점 · timeMap = 속도
window.NC = window.NC || {};
NC.fcpxml = (function () {
  'use strict';
  const kids = (e, ...n) => e ? [...e.children].filter(c => !n.length || n.includes(c.tagName)) : [], kid = (e, n) => kids(e, n)[0] || null, at = (e, k) => e && e.hasAttribute(k) ? e.getAttribute(k) : null;
  const tm = (s, d = 0) => { if (s == null || s === '') return d; const m = String(s).trim().replace(/s$/, '').split('/'), v = m.length > 1 ? Number(m[0]) / Number(m[1]) : Number(m[0]); return isFinite(v) ? v : d; };
  const r4 = v => Math.round(v * 1e4) / 1e4, r6 = v => Math.round(v * 1e6) / 1e6, nums = s => String(s == null ? '' : s).trim().split(/\s+/).map(Number);
  const dB = s => { if (s == null) return 1; if (/inf/i.test(s)) return 0; const v = parseFloat(s); return !isFinite(v) ? 1 : v <= -95 ? 0 : Math.min(4, Math.pow(10, v / 20)); };
  const nameOf = src => { let s = String(src || ''); try { s = decodeURIComponent(s); } catch (e) {} return s.split(/[\\/]/).pop().normalize('NFC'); };
  const CLIP = ['asset-clip', 'clip', 'video', 'audio', 'ref-clip', 'sync-clip', 'mc-clip', 'title', 'gap', 'audition', 'caption', 'live-drawing'], AEXT = /\.(mp3|m4a|wav|aac|aif|aiff|caf|flac|ogg|opus)$/i, IEXT = /\.(png|jpe?g|webp|gif|heic|tiff?|bmp|psd)$/i;
  /* 넘김: 파이널컷 이름 → 우리 넘김 */
  const TR = [[/dissolve|디졸브/i, 'fade'], [/fade.*(color|black)|페이드|검/i, 'black'], [/flash|번쩍|플래시/i, 'flash'], [/slide|push|슬라이드|밀기/i, 'slide'], [/page|페이지/i, 'page'], [/clock|시계/i, 'clock'], [/wipe|와이프|닦/i, 'wipe'], [/circle|iris|원형/i, 'iris'], [/zoom|확대/i, 'zoom'], [/blur|흐림|블러/i, 'blur'], [/spin|회전/i, 'spin'], [/flip|뒤집/i, 'flip'], [/cube|큐브/i, 'cube'], [/door|문/i, 'doors'], [/star|별/i, 'star'], [/heart|하트/i, 'heart'], [/checker|체커/i, 'checker'], [/blind|블라인드/i, 'blinds'], [/static|glitch|bad tv/i, 'glitch'], [/light|leak|bloom|빛/i, 'leak'], [/mosaic|pixel|모자이크/i, 'mosaic'], [/ripple|wave|물결/i, 'wave']];
  const BLEND = { multiply: 'multiply', screen: 'screen', overlay: 'overlay', add: 'lighter', 'linear dodge': 'lighter', lighten: 'lighten', darken: 'darken', 'soft light': 'soft-light', 'hard light': 'hard-light', difference: 'difference', exclusion: 'exclusion', 'color dodge': 'color-dodge', 'color burn': 'color-burn' };

  function parse(text) {
    const X = new DOMParser().parseFromString(String(text).replace(/^\uFEFF/, ''), 'application/xml'); if (X.querySelector('parsererror')) throw new Error('파일이 깨져 있어 읽을 수 없습니다'); const root = X.documentElement;
    if (!root || root.tagName !== 'fcpxml') throw new Error(root && root.tagName === 'xmeml' ? '파이널컷 7(예전 판) XML입니다 — 파이널컷 프로에서 「파일 › XML 내보내기」로 만든 .fcpxml 을 골라 주세요' : '파이널컷 프로 편집 파일이 아닙니다');
    const R = new Map(); kids(kid(root, 'resources')).forEach(e => R.set(at(e, 'id'), e));
    const notes = new Map(), note = k => notes.set(k, (notes.get(k) || 0) + 1);
    const projects = [...root.getElementsByTagName('project')].map(p => ({ name: at(p, 'name') || '파이널컷 프로젝트', seq: kid(p, 'sequence') })).filter(p => p.seq && kid(p.seq, 'spine')); if (!projects.length) throw new Error('이 파일에는 프로젝트(타임라인)가 없습니다 — 파이널컷에서 이벤트가 아니라 프로젝트를 고르고 「파일 › XML 내보내기」를 하세요');
    const fmtOf = id => { const f = id && R.get(id); if (!f) return null; const nm = at(f, 'name') || '', m = /(\d{3,4})p?(\d{2,5})?$/.exec(nm); let w = Number(at(f, 'width')) || 0, h = Number(at(f, 'height')) || 0; if (!w && /1080/.test(nm)) { w = 1920; h = 1080; } else if (!w && /720/.test(nm)) { w = 1280; h = 720; } else if (!w && /(3840x2160|2160)/.test(nm)) { w = 3840; h = 2160; } void m; const fd = tm(at(f, 'frameDuration'), 0); return { w, h, fps: fd > 0 ? 1 / fd : 0, still: /RateUndefined/i.test(nm) }; };
    const M = new Map();
    const media = id => { if (M.has(id)) return M.get(id); const a = R.get(id); if (!a || a.tagName !== 'asset') return null; const rep = kids(a, 'media-rep').find(r => (at(r, 'kind') || 'original-media') === 'original-media') || kid(a, 'media-rep'), s = at(a, 'src') || at(rep, 'src') || '', file = (at(rep, 'suggestedFilename') || '').normalize('NFC') || nameOf(s) || at(a, 'name') || '', f = fmtOf(at(a, 'format')), V = at(a, 'hasVideo') === '1' || (at(a, 'hasVideo') == null && !!at(a, 'format')), dur = tm(at(a, 'duration'));
      const kind = IEXT.test(file) || (f && f.still && !/\.(mov|mp4|m4v)$/i.test(file)) ? 'image' : V && !AEXT.test(file) ? 'video' : 'audio', m = { key: id, file, path: (() => { try { return decodeURIComponent(s.replace(/^file:\/\/(localhost)?/, '')); } catch (e) { return s; } })(), name: at(a, 'name') || file, kind, start: tm(at(a, 'start')), dur, w: f ? f.w : 0, h: f ? f.h : 0, hasA: at(a, 'hasAudio') === '1' }; M.set(id, m); return m; };
    const list = projects.map(p => one(p.name, p.seq)); return { version: at(root, 'version') || '', projects: list };

    function one(name, seq) {
      notes.clear(); const F = fmtOf(at(seq, 'format')) || {}, W = F.w || 1920, H = F.h || 1080, O = { name, w: W, h: H, fps: F.fps || 30, scenes: [], over: [], audio: [], titles: [], used: new Set() };
      spine(kid(seq, 'spine'), 0, [0, 1e9], 0, O, {}, 0);
      const T = O.scenes.reduce((s, x) => s + x.dur, 0); O.total = T; O.notes = [...notes].map(([k, n]) => ({ k, n })); O.media = [...O.used].map(media).filter(Boolean); delete O.used; return O;
    }
    /* 이어진 줄: base 초부터 차례로. lane 0 = 본 줄(장면), 아니면 겹친 줄 */
    function spine(sp, base, win, lane, O, F, seed) {
      let t = base; const L = kids(sp, 'transition', ...CLIP), put = []; void seed;
      L.forEach((e, i) => {
        if (e.tagName === 'transition') { const d = tm(at(e, 'duration')), fx = kid(e, 'filter-video'), nm = at(e, 'name') || at(fx, 'name') || '', q = (TR.find(x => x[0].test(nm)) || [0, 'fade'])[1], P = L[i - 1], N = L[i + 1]; if (nm && !TR.some(x => x[0].test(nm))) note(`넘김 「${nm}」 → 겹치며 바뀜`);
          if (lane) { if (put[i - 1]) put[i - 1].forEach(x => { x.fo = N ? d / 2 : d; }); if (N) put.nextFi = P ? d / 2 : d; } else if (P && N) { const s = put[i - 1] && put[i - 1][put[i - 1].length - 1]; if (s) s.tr = { t: q, d: r4(d) }; } else if (N) put.nextFi = d; else if (put[i - 1]) put[i - 1].forEach(x => { x.fo = d; }); return; }
        const d = durOf(e), out = []; clip(e, t, d, win, lane, O, F, out); if (put.nextFi) { out.forEach(x => { x.fi = put.nextFi; }); put.nextFi = 0; } put[i] = out; t += d;
      }); return t - base;
    }
    function durOf(e) { if (e.tagName === 'audition') { const c = kids(e, ...CLIP)[0]; return c ? durOf(c) : 0; } const d = at(e, 'duration'); if (d != null) return tm(d); const a = R.get(at(e, 'ref')); return a ? tm(at(a, 'duration')) || (kid(a, 'sequence') ? tm(at(kid(a, 'sequence'), 'duration')) : 0) : 0; }
    /* 속도: timeMap 점 → 어느 자기 시각 u 가 원본의 몇 초인지 */
    function speed(e) { const P = kids(kid(e, 'timeMap'), 'timept').map(p => [tm(at(p, 'time')), tm(at(p, 'value'))]); if (P.length < 2) return null; return { P, at(u) { let i = 0; while (i < P.length - 2 && u > P[i + 1][0]) i++; const a = P[i], b = P[i + 1]; return a[1] + (u - a[0]) * (b[1] - a[1]) / Math.max(1e-9, b[0] - a[0]); } }; }
    function look(e, O) {
      const o = {}, tf = kid(e, 'adjust-transform'), bl = kid(e, 'adjust-blend'), cf = kid(e, 'adjust-conform'), cr = kid(e, 'adjust-crop'), key = x => x && x.getElementsByTagName('keyframe').length;
      if (tf && at(tf, 'enabled') !== '0') { const p = nums(at(tf, 'position') || '0 0'), s = nums(at(tf, 'scale') || '1 1'); o.x = (p[0] || 0) / 100 * O.h / O.w; o.y = -(p[1] || 0) / 100; o.s = Math.max(0.02, Math.abs((s[0] || 1) + (s[1] || s[0] || 1)) / 2); o.rot = -(Number(at(tf, 'rotation')) || 0); if (key(tf)) note('자리·크기가 움직이는 키프레임 → 처음 자리로 멈춤'); }
      if (bl) { const a = Number(at(bl, 'amount')); if (isFinite(a) && a < 1) o.op = Math.max(0, a); const m = String(at(bl, 'mode') || '').toLowerCase(); if (m && m !== '0' && !/normal/.test(m)) { if (BLEND[m]) o.blend = BLEND[m]; else note('혼합 모드 → 보통'); } const f = fades(bl); if (f.fin) o.fi = f.fin; if (f.fout) o.fo = f.fout; if (key(bl)) note('불투명도 키프레임 → 처음 값'); }
      o.fit = cf && at(cf, 'type') === 'fill' ? 'cover' : 'contain'; if (cr && at(cr, 'enabled') !== '0') { if (at(cr, 'mode') === 'pan') { const q = kids(cr, 'pan-rect').map(r => Number(at(r, 'left') || 0) + Number(at(r, 'right') || 0)); if (q.length > 1) o.kb = q[1] >= q[0] ? 'in' : 'out'; } else if (['left', 'right', 'top', 'bottom'].some(k => Number(at(cr.firstElementChild, k)) > 0.01)) note('화면 자르기(크롭) → 자르지 않은 화면'); }
      if (kid(e, 'adjust-corners')) note('모서리 변형(왜곡) 빠짐'); if (kid(e, 'adjust-stabilization')) note('손떨림 보정 빠짐');
      kids(e, 'filter-video', 'filter-video-mask').forEach(f => { const q = f.tagName === 'filter-video' ? f : kid(f, 'filter-video'); if (q && at(q, 'enabled') !== '0') note(`효과 「${at(q, 'name') || '이름 없는 효과'}」 빠짐`); }); return o;
    }
    function fades(e) { const a = e && e.getElementsByTagName('fadeIn')[0], b = e && e.getElementsByTagName('fadeOut')[0]; return { fin: a ? r4(tm(at(a, 'duration'))) : 0, fout: b ? r4(tm(at(b, 'duration'))) : 0 }; }
    function sound(e, start) { const v = kid(e, 'adjust-volume'), o = { vol: 1 }; if (v) { o.vol = dB(at(v, 'amount')); const p = kids(v, 'param').find(q => /amount|volume|음량/i.test(at(q, 'name') || '')) || v, K = [...p.getElementsByTagName('keyframe')].map(k => [r4(tm(at(k, 'time')) - start), r4(dB(at(k, 'value')))]); if (K.length) { o.vk = K; } Object.assign(o, Object.fromEntries(Object.entries(fades(v)).filter(q => q[1]))); } kids(e, 'filter-audio').forEach(f => { if (at(f, 'enabled') !== '0') note(`소리 효과 「${at(f, 'name') || '이름 없음'}」 빠짐`); }); return o; }
    /* 클립 하나. abs = 전체에서의 자리, win = 보이는 구간(복합 클립 안일 때 잘림), F = {v,a} 화면만·소리만 */
    function clip(e, abs, dur, win, lane, O, F, out) {
      const tag = e.tagName; if (tag === 'audition') { const c = kids(e, ...CLIP)[0]; if (c) { note('오디션 → 지금 고른 것만'); clip(c, abs, dur, win, lane, O, F, out); } return; }
      const a = Math.max(abs, win[0]), b = Math.min(abs + dur, win[1]), cut = a - abs, D = r6(b - a), off = at(e, 'enabled') === '0', nm = at(e, 'name') || '', ref = at(e, 'ref'), rs = ref && R.get(ref);
      const A = rs && rs.tagName === 'asset' ? media(ref) : null, start = at(e, 'start') != null ? tm(at(e, 'start')) : tag === 'asset-clip' && A ? A.start : 0, sE = at(e, 'srcEnable') || 'all', fv = F.v !== false && sE !== 'audio', fa = F.a !== false && sE !== 'video';
      if (D > 0.001) {
        if (tag === 'gap') { if (!lane) O.scenes.push(gapOf(D)); }
        else if (tag === 'title' || tag === 'caption') { if (!lane) O.scenes.push(Object.assign(gapOf(D), { name: nm })); title(e, a, D, lane, O, off); }
        else if (tag === 'live-drawing') { note('손그림(라이브 드로잉) 빠짐'); if (!lane) O.scenes.push(gapOf(D)); }
        else if (A) leaf(e, A, start - A.start, {});
        else if (rs && rs.tagName === 'effect') { if (/solid|단색|custom|color|배경/i.test(nm + (at(rs, 'name') || ''))) { const c = [...e.getElementsByTagName('param')].map(p => at(p, 'value')).find(v => v && /^[\d.]+ [\d.]+ [\d.]+( [\d.]+)?$/.test(v)); if (!lane) O.scenes.push(Object.assign(gapOf(D), { name: nm, color: c ? hex(c) : '#000000' })); else note(`생성기 「${nm}」 빠짐`); } else { note(`생성기 「${nm || at(rs, 'name') || ''}」 빠짐`); if (!lane) O.scenes.push(gapOf(D)); } }
        else if (rs && rs.tagName === 'media') { const sq = kid(rs, 'sequence'), mc = kid(rs, 'multicam'); if (sq) nest(kid(sq, 'spine'), tm(at(sq, 'tcStart')), at(e, 'start') != null ? start : tm(at(sq, 'tcStart')), '복합 클립 → 안의 클립으로 풀어 놓음');
          else if (mc) { const S = kids(e, 'mc-source'), pick = (k) => { const s = S.find(q => ['all', k].includes(at(q, 'srcEnable') || 'all')); return kids(mc, 'mc-angle').find(g => s && at(g, 'angleID') === at(s, 'angleID')) || (k === 'video' || !S.length ? kids(mc, 'mc-angle')[0] : null); }, gv = pick('video'), ga = pick('audio'), o9 = tm(at(mc, 'tcStart')), st = at(e, 'start') != null ? start : o9; note('멀티캠 → 보이는 카메라만');
            if (gv && gv === ga) nest(gv, o9, st, '', F); else { if (gv && fv) nest(gv, o9, st, '', { v: true, a: false }); if (ga && fa) nest(ga, o9, st, '', { v: false, a: true }, lane || -1); } } else if (!lane) O.scenes.push(gapOf(D)); }
        else if (tag === 'clip' || tag === 'sync-clip') { const C = kids(e, 'spine', ...CLIP).filter(c => !Number(at(c, 'lane') || 0)), v = C[0], one = C.length === 1 && ['video', 'audio', 'asset-clip'].includes(v.tagName) && media(at(v, 'ref'));
          if (one) { const vs = at(v, 'start') != null ? tm(at(v, 'start')) : one.start, vo = tm(at(v, 'offset')); const inA = kids(v, 'audio').map(q => [q, media(at(q, 'ref'))]).filter(q => q[1]), other = inA.find(q => q[1].key !== one.key); leaf(e, one, start - vo + vs - one.start, { mute: one.kind === 'video' && !!other }); if (other && fa) O.audio.push(Object.assign(mk(other[1], a, D, start - vo + vs - tm(at(other[0], 'offset'), vs) + tm(at(other[0], 'start'), other[1].start) - other[1].start + cut), { lane: -1, role: at(other[0], 'role') || '' }, sound(e, start))); }
          else if (v) nest(v.tagName === 'spine' ? v : { children: C }, 0, start, tag === 'sync-clip' ? '동기화 클립 → 안의 클립으로 풀어 놓음' : ''); else if (!lane) O.scenes.push(gapOf(D)); }
        else if (!lane) { note(`알 수 없는 클립 「${nm || tag}」 빠짐`); O.scenes.push(gapOf(D)); }
      }
      /* 붙어 있는 것: 부모 시간(offset) → 전체 시간 */
      const inner = tag === 'clip' || tag === 'sync-clip'; kids(e, 'spine', ...CLIP).forEach(c => { const ln = Number(at(c, 'lane') || 0); if (!ln && (inner || tag === 'gap' && 0)) return; if (tag === 'video' && c.tagName === 'audio' && !ln) return; const t = abs + tm(at(c, 'offset'), start) - start, L = (lane || 0) + (ln || 1) / (lane ? 100 : 1); if (c.tagName === 'spine') spine(c, t, win, L, O, F); else clip(c, t, durOf(c), win, L, O, F, []); });

      function mk(m, at0, d, i) { O.used.add(m.key); return { media: m.key, at: r6(at0), dur: d, in: Math.max(0, r6(i)), name: nm || m.name }; }
      /* 원본 하나짜리 클립 */
      function leaf(e0, m, in0, ex) {
        const sp = speed(e), o = mk(m, a, D, in0 + cut); let rate = 1;
        if (sp && m.kind !== 'image') { const base = in0 - start, s0 = sp.at(start + cut), s1 = sp.at(start + cut + D); rate = (s1 - s0) / D; if (rate < 0) { o.rev = true; o.in = Math.max(0, r4(s1 + base)); rate = -rate; } else o.in = Math.max(0, r4(s0 + base)); const inside = sp.P.filter(p => p[0] > start + cut + 0.05 && p[0] < start + cut + D - 0.05); if (inside.length && !o.rev) { const K = [[start + cut, s0], ...inside, [start + cut + D, s1]], k = []; for (let i = 0; i < K.length - 1; i++) { const r = Math.max(0.1, Math.min(4, (K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0]))); k.push([r4(K[i][1] + base + (i ? 0.02 : 0)), r4(r)], [r4(K[i + 1][1] + base - 0.02), r4(r)]); } o.spc = { n: '파이널컷 속도', k }; } if (rate < 0.1 || rate > 4) { note('0.1배보다 느리거나 4배보다 빠른 속도 → 0.1~4배로'); if (rate > 4) { /* 길이를 지키려고 가운데부터 */ o.in = r4(o.in + (rate - 4) * D / 2); } rate = Math.max(0.1, Math.min(4, rate)); } if (Math.abs(rate - 1) > 0.004) o.sp = r4(rate); }
        if (off) o.dis = true; const au = m.kind === 'audio' || !fv || tag === 'audio'; if (au) { if (fa && (m.kind !== 'image')) O.audio.push(Object.assign(o, { lane: lane || -1, role: at(e, 'audioRole') || at(e, 'role') || at(v0(e), 'role') || '' }, sound(e, start))); if (!lane) O.scenes.push(gapOf(D)); return; }
        Object.assign(o, look(e, O), m.kind === 'image' ? {} : sound(e, start)); if (o.vk) o.vk = o.vk.map(k => [r4(k[0] - cut), k[1]]); if (!fa || ex.mute || !m.hasA) o.mute = true;
        if (lane) { o.lane = lane; O.over.push(o); out.push(o); } else if (off) { note('꺼 둔 클립(V) → 빈 화면으로'); O.scenes.push(gapOf(D)); } else { O.scenes.push(o); out.push(o); }
      }
      function nest(sp, org, st, why, F2, ln) { if (!sp) return; if (why) note(why); const l = ln == null ? lane : ln; if (['adjust-transform', 'adjust-blend'].some(k => kid(e, k))) note('복합 클립 전체에 준 자리·크기 빠짐'); const o2 = Object.assign({}, F, { v: fv, a: fa }, F2 || {}); if (off) return void (!lane && O.scenes.push(gapOf(D))); const n0 = O.scenes.length; spine(sp, abs - (st - org), [a, b], l, O, o2); if (!lane && l === 0) { const got = O.scenes.slice(n0).reduce((s, x) => s + x.dur, 0); if (D - got > 0.02) O.scenes.push(gapOf(r4(D - got))); } }
    }
    function v0(e) { return kid(e, 'video') || kid(e, 'audio') || e; }
    function gapOf(d) { return { gap: true, dur: d, name: '빈 틈' }; }
    function hex(s) { const q = nums(s).slice(0, 3).map(v => Math.round(Math.max(0, Math.min(1, v)) * 255)); return '#' + q.map(v => (v || 0).toString(16).padStart(2, '0')).join(''); }
    function title(e, a, D, lane, O, off) {
      const defs = new Map(kids(e, 'text-style-def').map(d => [at(d, 'id'), kid(d, 'text-style')])), tx = kids(e, 'text'), text = tx.map(t => t.textContent).join('\n').replace(/\r\n?|\u2028/g, '\n').replace(/[ \t]+\n/g, '\n').trim(); if (!text) return; const rf = tx.map(t => kid(t, 'text-style')).find(Boolean), st = (rf && (defs.get(at(rf, 'ref')) || rf)) || null, P = kids(e, 'param').find(p => /position|위치/i.test(at(p, 'name') || '')), p = P ? nums(at(P, 'value')) : null, tf = kid(e, 'adjust-transform'), q = tf ? nums(at(tf, 'position') || '0 0') : [0, 0];
      const o = { at: r4(a), dur: D, text, lane: lane || 1, name: at(e, 'name') || '', cc: e.tagName === 'caption' }; if (off) o.dis = true; if (st) { const c = at(st, 'fontColor'), z = Number(at(st, 'fontSize')); if (c) o.color = hex(c); if (z > 0) o.size = z / 1080 * (tf ? Math.max(0.1, nums(at(tf, 'scale') || '1')[0] || 1) : 1); if (at(st, 'font')) o.font = at(st, 'font'); if (at(st, 'bold') === '1' || /bold|heavy|black/i.test(at(st, 'fontFace') || '')) o.bold = true; }
      if (p && p.length >= 2 && isFinite(p[0])) { o.x = p[0] / O.w + (q[0] || 0) / 100 * O.h / O.w; o.y = -p[1] / O.h - (q[1] || 0) / 100; } else if (tf) { o.x = (q[0] || 0) / 100 * O.h / O.w; o.y = -(q[1] || 0) / 100; } O.titles.push(o);
    }
  }
  return { parse, tm, nameOf };
})();
