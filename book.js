// 도서 편집 (팀장님 11/21 「영상 바로 위에 도서 편집 메뉴 — 인디자인·쿽익스프레스 방식의 책 만들기」)
// 조사(인디자인·쿽 매뉴얼, 한국 책 관행 W3C klreq·인쇄소 안내)를 바탕으로 초보용으로 줄인 설계:
//   새 책 마법사(판형·여백·단·본문 글꼴) → 원고 한 덩어리(쿽 Automatic Text Box·인디자인 스마트 리플로처럼 쪽이 저절로 늘고 줆)
//   → 단락 스타일(장·절·소제목·본문·인용·목록…) → 머리글 변수(왼쪽 쪽 책 제목 · 오른쪽 쪽 장 제목) · 자동 쪽 번호
//   → 장은 오른쪽(홀수) 쪽에서 시작, 그때 생기는 빈 쪽은 번호·머리글 없음 → 차례 자동(점선·쪽 번호, 원고를 고치면 함께 새로 고침)
//   → 점검(넘친 글·쪽 수·안전 여백·그림 해상도·도련) → 인쇄소용 PDF(도련·재단선)·펼침면 보기·중철 소책자
// 데이터: doc.book(앱의 책자 설정에 bookMode·title·author·headL·headR·rule·cols… 더함), doc.bstyles(단락 스타일 — 글 상자 문단 스타일 doc.pstyles와 다름), doc.bstory.md(원고)
//   흘려 만든 쪽: pg.flow(본문)·pg.toc(차례)·pg.blank(장 앞 빈 쪽)·pg.chap(그 쪽 장 제목)·pg.chapOpen(장 시작 쪽)
//   본문 상자: el.flowFrame('body'|'toc')·el.locked — 고칠 때는 두 번 눌러 원고 편집기에서 (인디자인 스토리 편집기)
(function () {
  'use strict';
  window.NC = window.NC || {};
  NC.bookMod = function (A) {
    const esc = A.esc, MM = A.MM, $ = s => document.querySelector(s);
    const r1 = v => Math.round(v * 10) / 10, PT = 25.4 / 72;

    /* ---------- 판형·책 종류 ---------- */
    const TRIMS = [['sinkuk', '신국판', 152, 225, '단행본·문집 (가장 흔함)'], ['kuk', '국판 (A5)', 148, 210, '안내 책자·소설'], ['46', '46판', 128, 188, '작은 책·시집'], ['crown', '크라운판', 176, 248, '교재·사진 많은 책'], ['b5', 'B5 (46배판)', 182, 257, '교재·문제집'], ['a4', 'A4 (국배판)', 210, 297, '큰 교재·자료집'], ['custom', '직접 입력', 0, 0, '인쇄소가 알려 준 치수']];
    const KINDS = {
      general: { name: '일반 책', sub: '단행본·문집·수필집', title: '나라차 이야기', cover: 'classic', trim: 'sinkuk', font: 'Noto Serif KR', size: 10, lh: 1.7, cols: 1, head: 'Pretendard', bind: 'perfect', sample: true },
      edu: { name: '인성 교재·수련 교본', sub: '어린이 눈높이 — 큰 글자', trim: 'crown', font: 'Noto Sans KR', size: 12, lh: 1.75, cols: 1, head: 'Pretendard', bind: 'perfect', sample: true, accent: '#1E3A8A', wordy: true, title: '나라차 수련 교본', cover: 'band' },
      booklet: { name: '소식·안내 책자', sub: '중철(스테이플) 소책자', trim: 'kuk', font: 'Pretendard', size: 10, lh: 1.65, cols: 1, head: 'Pretendard', bind: 'saddle', sample: true, wordy: true, title: '나라차 소식', cover: 'split', noToc: true },
      big: { name: '큰 교재 (2단)', sub: 'A4 두 단 — 자료집', title: '나라차 수련 자료집', cover: 'minimal', trim: 'a4', font: 'Noto Serif KR', size: 10, lh: 1.65, cols: 2, head: 'Pretendard', bind: 'perfect', sample: true },
      anthology: { name: '어린이 문집', sub: '학생 글·그림 모음 — 따뜻한 바탕체', trim: 'kuk', font: 'Gowun Batang', size: 11, lh: 1.8, cols: 1, head: 'Jua', bind: 'perfect', sample: true, accent: '#E07A2E', wordy: true, title: '나라차 어린이 문집', cover: 'kids', md: t => MD_ANTH }, /* 12/13 책 템플릿 */
      poem: { name: '시·감사 글 모음', sub: '46판 작은 책 — 넉넉한 여백', trim: '46', font: 'Nanum Myeongjo', size: 10.5, lh: 1.85, cols: 1, head: 'Nanum Myeongjo', bind: 'perfect', sample: true, accent: '#2F5D3A', wordy: true, title: '고마운 마음을 담아', cover: 'forest', md: t => MD_POEM },
      manual: { name: '지도자 매뉴얼', sub: '사범 교육·운영 지침 — 도움말 상자', trim: 'b5', font: 'Pretendard', size: 10.5, lh: 1.7, cols: 1, head: 'Pretendard', bind: 'perfect', sample: true, accent: '#0F5132', wordy: true, title: '나라차 지도자 매뉴얼', cover: 'minimal', md: t => MD_MANUAL },
      record: { name: '수련 기록장', sub: '날짜별 기록표·다짐 — 중철', trim: 'kuk', font: 'Noto Sans KR', size: 11, lh: 1.7, cols: 1, head: 'Jua', bind: 'saddle', sample: true, accent: '#2F6FB3', wordy: true, title: '나의 수련 기록장', cover: 'band', md: t => MD_RECORD, noToc: true },
    };
    /* 여백: 신국판 위 20·아래 25·안쪽 22·바깥 18mm(판면 112×180)을 기준 비율로, 교재는 조금 좁게 (조사 보고 11/21) */
    function marginsFor(w, h, kind) {
      const c = (v, a, b) => Math.round(Math.min(b, Math.max(a, v)) * 2) / 2;
      if (kind === 'edu') return { top: c(h * 0.075, 15, 22), bottom: c(h * 0.09, 18, 26), inner: c(w * 0.125, 18, 26), outer: c(w * 0.088, 13, 20) };
      return { top: c(h * 0.089, 15, 26), bottom: c(h * 0.111, 18, 30), inner: c(w * 0.145, 17, 28), outer: c(w * 0.118, 13, 22) };
    }

    /* ---------- 단락 스타일 (인디자인 단락 스타일 · 쿽 스타일 시트) — 크기 pt, 간격·들여쓰기 mm, 첫 줄 들여쓰기는 글자(em) ---------- */
    const PS_ORDER = ['part', 'h1', 'h2', 'h3', 'body', 'quote', 'list', 'center', 'small', 'tip', 'warn', 'byline', 'table', 'fnote', 'tocTitle', 'tocPart', 'toc1', 'toc2', 'ixHead', 'ixItem'];
    const PS_NAME = { part: '부 제목', tocPart: '차례 — 부', h1: '장 제목', h2: '절 제목', h3: '소제목', body: '본문', quote: '인용', list: '목록', center: '가운데', small: '작은 글·캡션', tip: '도움말 상자', warn: '주의 상자', byline: '글쓴이', table: '표', fnote: '각주', ixHead: '찾아보기 — 첫소리(ㄱ·ㄴ)', ixItem: '찾아보기 — 낱말', tocTitle: '차례 제목', toc1: '차례 — 장', toc2: '차례 — 절' };
    const PS_MARK = { part: '[부] ', h1: '# ', h2: '## ', h3: '### ', body: '', quote: '> ', list: '- ', center: '[가운데] ', small: '[작은글] ', tip: '[도움말] ', warn: '[주의] ', byline: '[글쓴이] ' };
    function psDefaults(k) {
      /* L = 본문 한 줄 높이(mm). 제목 앞뒤 간격을 줄 단위로 맞추면 쪽마다 글줄 리듬이 고르게 됨 (조판 전문가 11/21 — 인디자인 기준선 격자처럼)
         글자색은 먹 1도(K100 #000) — 회색 글은 K 비율로 (인쇄소에서 4도로 갈라져 번지지 않게) */
      const K = KINDS[k] || KINDS.general, f = K.font, z = K.size, hf = K.head, ac = K.accent || '#000000', L = z * K.lh * PT, q = v => Math.round(v * 10) / 10;
      const wordy = !!K.wordy, brk = wordy ? 'word' : 'char', bal = wordy ? 'left' : 'justify'; /* 일반 책·큰 교재: 글자 단위 + 양끝 맞춤(한국 단행본 관행) · 교재·소책자: 어절 단위 + 왼쪽 맞춤(아이들이 읽기 쉬움) */
      const S = {
        part: { font: hf, size: Math.round(z * 2.4), weight: 800, lh: 1.3, align: 'center', indent: 0, indentL: 0, before: 0, after: 0, color: '#000000', ls: -0.02 }, /* 부(部) 나눔 쪽: 오른쪽 쪽 한 장에 「제1부」와 제목만 (번호·머리글 없음) */
        h1: { font: hf, size: Math.round(z * 2), weight: 700, lh: 1.3, align: 'left', indent: 0, indentL: 0, before: 0, after: q(2 * L), color: '#000000', ls: -0.02, start: 'right', sink: q(7 * L), keepNext: true },
        h2: { font: hf, size: Math.round(z * 1.25 * 2) / 2, weight: 700, lh: 1.4, align: 'left', indent: 0, indentL: 0, before: q(1.5 * L), after: q(0.5 * L), color: '#000000', ls: -0.01, keepNext: true },
        h3: { font: hf, size: Math.round(z * 1.05 * 2) / 2, weight: 700, lh: 1.5, align: 'left', indent: 0, indentL: 0, before: q(0.75 * L), after: q(0.25 * L), color: '#000000', ls: 0, keepNext: true },
        body: { font: f, size: z, weight: 400, lh: K.lh, align: bal, indent: 1, indentL: 0, before: 0, after: 0, color: '#000000', ls: -0.02, brk },
        quote: { font: 'Gowun Batang', size: Math.round(z * 0.95 * 2) / 2, weight: 400, lh: K.lh, align: 'left', indent: 0, indentL: 5, indentR: 5, bar: true, before: q(0.5 * L), after: q(0.5 * L), color: '#333333', ls: -0.01, brk },
        list: { font: f, size: z, weight: 400, lh: K.lh, align: 'left', indent: -1, indentL: 5, before: 0, after: 0, color: '#000000', ls: -0.02, brk: 'word' },
        center: { font: f, size: z, weight: 400, lh: K.lh, align: 'center', indent: 0, indentL: 0, before: q(0.5 * L), after: q(0.5 * L), color: '#000000', ls: -0.02, brk: 'word' },
        small: { font: f, size: Math.round(z * 0.8 * 2) / 2, weight: 400, lh: 1.55, align: 'left', indent: 0, indentL: 0, before: q(0.25 * L), after: q(0.25 * L), color: '#000000', ls: 0, brk: 'word' },
        tip: { font: f, size: Math.round(z * 0.95 * 2) / 2, weight: 400, lh: Math.min(K.lh, 1.65), align: 'left', indent: 0, indentL: 0, before: q(0.75 * L), after: q(0.75 * L), color: '#000000', ls: -0.02, brk: 'word', box: true, bg: '#EEF4FB', barColor: '#2F6FB3', label: '도움말' },
        warn: { font: f, size: Math.round(z * 0.95 * 2) / 2, weight: 400, lh: Math.min(K.lh, 1.65), align: 'left', indent: 0, indentL: 0, before: q(0.75 * L), after: q(0.75 * L), color: '#000000', ls: -0.02, brk: 'word', box: true, bg: '#FDF1EC', barColor: '#C8502D', label: '주의' },
        byline: { font: hf, size: Math.round(z * 0.9 * 2) / 2, weight: 500, lh: 1.5, align: 'right', indent: 0, indentL: 0, before: q(0.5 * L), after: q(0.5 * L), color: '#333333', ls: 0, brk: 'word' },
        table: { font: f, size: Math.round(z * 0.9 * 2) / 2, weight: 400, lh: 1.45, align: 'left', indent: 0, indentL: 0, before: q(0.75 * L), after: q(0.75 * L), color: '#000000', ls: -0.01, bg: '#EEF1F5', barColor: '#9AA3AE' }, /* 표: 위·아래 굵은 줄, 칸 사이 가는 줄, 머리줄 바탕 (한국 교재 관행) */
        fnote: { font: f, size: Math.round(z * 0.78 * 2) / 2, weight: 400, lh: 1.45, align: 'left', indent: 0, indentL: 0, before: 0, after: q(0.15 * L), color: '#000000', ls: 0, brk: 'word' }, /* 각주: 쪽 아래, 짧은 줄 아래에 작은 글 (한국 단행본 관행 — 본문의 약 0.8배) */
        ixHead: { font: hf, size: Math.round(z * 1.1 * 2) / 2, weight: 700, lh: 1.4, align: 'left', indent: 0, indentL: 0, before: q(0.75 * L), after: q(0.25 * L), color: '#000000', ls: 0, keepNext: true },
        ixItem: { font: f, size: Math.round(z * 0.9 * 2) / 2, weight: 400, lh: 1.5, align: 'left', indent: 0, indentL: 0, before: 0, after: 0, color: '#000000', ls: 0 },
        tocTitle: { font: hf, size: Math.round(z * 2), weight: 700, lh: 1.3, align: 'left', indent: 0, indentL: 0, before: 0, after: q(2 * L), color: '#000000', ls: -0.02, sink: q(7 * L) },
        tocPart: { font: hf, size: Math.round(z * 1.25 * 2) / 2, weight: 800, lh: 1.5, align: 'left', indent: 0, indentL: 0, before: q(1.5 * L), after: q(0.25 * L), color: '#000000', ls: 0, keepNext: true },
        toc1: { font: hf, size: Math.round(z * 1.1 * 2) / 2, weight: 700, lh: 1.5, align: 'left', indent: 0, indentL: 0, before: q(0.75 * L), after: q(0.25 * L), color: '#000000', ls: 0 },
        toc2: { font: hf, size: z, weight: 400, lh: 1.5, align: 'left', indent: 0, indentL: 12, before: 0, after: q(0.1 * L), color: '#333333', ls: 0 },
      }; if (ac !== '#000000') S.h1.accent = ac; if (k === 'poem') { S.body.indent = 0; S.body.align = 'left'; } /* 시: 한 줄씩 끊어 쓰므로 들여쓰기 없이 */ return S;
    }
    function ps() { const d = A.doc; if (d.pstyles && !Array.isArray(d.pstyles)) { d.bstyles = d.pstyles; delete d.pstyles; } /* 11/21 첫 시험판이 글 상자 문단 스타일(doc.pstyles 목록)과 같은 이름을 썼던 것 바로잡기 */ if (!d.bstyles) d.bstyles = psDefaults((d.book && d.book.kind) || 'general'); const D = psDefaults((d.book && d.book.kind) || 'general'), o = {}; PS_ORDER.forEach(k => { o[k] = Object.assign({}, D[k], d.bstyles[k] || {}); }); return o; }
    const isBook = () => !!(A.doc && A.doc.book && A.doc.book.bookMode);
    const B_ = () => A.book();

    /* ---------- 원고 읽기: 한 줄 = 한 단락 (워드·한글에서 Enter 한 번이 한 단락인 것과 같게) ----------
       # 장 · ## 절 · ### 소제목 · > 인용 · - 목록 · [가운데] · [작은글] · [쪽 나눔] · **굵게** */
    /* 줄 안 기호: **굵게** · [^각주 글] (쪽 아래 각주, 번호는 장마다 1부터) · {{낱말}} 또는 {{보이는 말|찾아보기 말}} (책 끝 찾아보기에 쪽 번호와 함께) */
    const INL_RE = /\*\*(.+?)\*\*|\[\^([^\]]*)\]|\{\{([^{}|]+?)(?:\|([^{}]+?))?\}\}|==(.+?)==|__(.+?)__/g; /* 12/13 글자 스타일: ==강조색== · __밑줄__ (인디자인 문자 스타일) */
    function runsOf(t) { const runs = [], re = new RegExp(INL_RE.source, 'g'); let i = 0, m; t = String(t == null ? '' : t); while ((m = re.exec(t))) { if (m.index > i) runs.push({ t: t.slice(i, m.index) }); if (m[1] != null) runs.push({ t: m[1], b: 1 }); else if (m[2] != null) { if (m[2].trim()) runs.push({ t: '*', fn: m[2].trim() }); } else if (m[3] != null) runs.push({ t: m[3], ix: (m[4] || m[3]).trim() }); else if (m[5] != null) runs.push({ t: m[5], hl: 1 }); else runs.push({ t: m[6], u: 1 }); i = re.lastIndex; } if (i < t.length) runs.push({ t: t.slice(i) }); return runs.length ? runs : [{ t: '' }]; }
    const fnOf = runs => (runs || []).filter(r => r.fn && r.t).map(r => ({ no: r.t, t: r.fn }));
    const noFn = runs => (runs || []).filter(r => !r.fn);
    const plainOf = runs => runs.map(r => r.t).join('');
    /* 원고 글 다듬기 (원고는 그대로 두고 쪽에 앉힐 때만): "곧은 따옴표" → “둥근 따옴표”, 숫자와 단위 사이는 줄이 갈리지 않게 붙임, ... → … */
    const UNIT = '(?:쪽|개|명|번|회|년|월|일|시|분|초|살|세|단|급|품|장|절|권|원|kg|g|km|m|cm|mm|%|℃)';
    function typo(t) {
      if (A.doc && A.doc.book && A.doc.book.typo === false) return t;
      let s = String(t).replace(/\.\.\./g, '…');
      s = s.replace(/"/g, (m, i, all) => /[\s(\[{\u00a0]/.test(all[i - 1] || ' ') ? '“' : '”');
      s = s.replace(/'/g, (m, i, all) => /[\s(\[{\u00a0“]/.test(all[i - 1] || ' ') ? '‘' : '’');
      s = s.replace(new RegExp('(\\d)\\s+(' + UNIT + ')(?![가-힣A-Za-z])', 'g'), '$1\u00a0$2').replace(new RegExp('(\\d)\\s+(' + UNIT + ')(?=[은는이가을를의에과와도로만]|$|[\\s.,·)])', 'g'), '$1\u00a0$2');
      return s;
    }
    function sliceRuns(runs, a, b) { const out = []; let pos = 0; for (const r of runs) { const s = pos, e = pos + r.t.length; pos = e; const x = Math.max(a, s), y = Math.min(b, e); if (y > x) out.push(Object.assign({}, r, { t: r.t.slice(x - s, y - s) })); } return out; }
    const hlColor = () => { const h = (A.doc && A.doc.bstyles && A.doc.bstyles.h1) || {}; const c = h.accent || (h.color && String(h.color).toUpperCase() !== '#000000' ? h.color : '') || '#1E2B5A'; return /^#[0-9a-f]{3,8}$/i.test(c) ? c : '#1E2B5A'; };
    const runsHTML = runs => runs.map(r => r.fn ? `<span style="font-size:0.62em;vertical-align:super;line-height:0;font-weight:600;letter-spacing:0">${esc(r.t)}</span>` : r.b ? `<b>${esc(r.t)}</b>` : r.hl ? `<span style="color:${hlColor()};font-weight:700">${esc(r.t)}</span>` : r.u ? `<u style="text-underline-offset:0.18em;text-decoration-thickness:0.06em">${esc(r.t)}</u>` : esc(r.t)).join('');
    const IMG_RE = /^!\[(.*?)\]\(((?:img:[A-Za-z0-9_-]+\s*,?\s*)+)\)$/;
    const imgRefs = s => String(s || '').split(',').map(x => x.trim().replace(/^img:/, '')).filter(x => /^[A-Za-z0-9_-]+$/.test(x));
    const TROW = /^\|(.*)\|\s*$/, isSepRow = cells => cells.length && cells.every(c => /^:?-{2,}:?$/.test(c)), sepAl = cells => cells.map(c => /^:-+:$/.test(c) ? 'center' : /-+:$/.test(c) ? 'right' : /^:-+$/.test(c) ? 'left' : ''); /* |:---:| 가운데 · |---:| 오른쪽 */
    function parse(md) {
      const out = []; let tblN = 0, gap = false; String(md || '').replace(/\r/g, '').split('\n').forEach((raw, line) => {
        const s = raw.trim(); if (!s || s === '-') { gap = true; return; }  /* 빈 목록 줄은 쪽에 찍지 않음 */
        { const tr = s.match(TROW); if (tr) { const cells = tr[1].split('|').map(c => c.trim()), prev = out[out.length - 1], same = prev && prev.st === 'trow' && !gap; gap = false; /* 표: | 칸 | 칸 | — 둘째 줄이 |---|---|이면 첫 줄은 머리줄 */
          if (isSepRow(cells)) { if (same) { const pp = out[out.length - 2]; if (pp && pp.st === 'trow' && pp.tbl === prev.tbl) prev.tbl = ++tblN; /* 표 중간의 |---| 줄: 바로 윗줄을 머리줄로 새 표 */ prev.head = true; prev.al = sepAl(cells); } return; }
          const mg = cells.map(c => c === '<' ? 'L' : c === '^' ? 'U' : ''); /* 칸 합치기: < 는 왼쪽 칸과, ^ 는 위 칸과 한 칸으로 */
          out.push({ st: 'trow', tbl: same ? prev.tbl : ++tblN, mg, cells: cells.map((c, j) => runsOf(mg[j] ? '' : typo(c))), runs: [{ t: cells.filter((c, j) => !mg[j]).join('  ') }], plain: cells.filter((c, j) => !mg[j]).join('  '), line }); return; } }
        gap = false;
        if (/^\[\s*쪽\s*나눔\s*\]$/.test(s)) { out.push({ st: 'break', line }); return; }
        { const pm = s.match(/^\[\s*부\s*\]\s*(.*)$/); if (pm) { const runs = runsOf(typo(pm[1].replace(/\s*\{번호없음\}\s*/g, ' ').trim())); out.push({ st: 'part', runs, plain: plainOf(runs), line, partNo: /\{번호없음\}/.test(pm[1]) ? false : null }); return; } }
        { const im = s.match(IMG_RE); if (im) { const refs = imgRefs(im[2]), caps = im[1].split('|').map(c => typo(c.trim())); if (refs.length) { out.push({ st: 'img', ref: refs[0], refs, cap: caps[0] || '', caps, line, runs: [{ t: im[1] }], plain: '' }); return; } } } /* 사진 — 여러 장이면 한 줄에 나란히 */ /* 사진: ![설명](img:번호) — 설명은 사진 아래 캡션 */
        let st = 'body', t = s, m;
        if ((m = s.match(/^###\s*(.*)$/))) { st = 'h3'; t = m[1]; } else if ((m = s.match(/^##\s*(.*)$/))) { st = 'h2'; t = m[1]; } else if ((m = s.match(/^#\s*(.*)$/))) { st = 'h1'; t = m[1]; }
        else if ((m = s.match(/^>\s?(.*)$/))) { st = 'quote'; t = m[1]; } else if ((m = s.match(/^[-*•·]\s+(.*)$/))) { st = 'list'; t = '• ' + m[1]; }
        else if ((m = s.match(/^\[가운데\]\s*(.*)$/))) { st = 'center'; t = m[1]; } else if ((m = s.match(/^\[작은\s?글\]\s*(.*)$/))) { st = 'small'; t = m[1]; }
        else if ((m = s.match(/^\[(?:도움말|팁)\]\s*(.*)$/))) { st = 'tip'; t = m[1]; } else if ((m = s.match(/^\[주의\]\s*(.*)$/))) { st = 'warn'; t = m[1]; } else if ((m = s.match(/^\[글쓴이\]\s*(.*)$/))) { st = 'byline'; t = /^[—–-]/.test(m[1]) ? m[1] : '— ' + m[1]; }
        let chapNo = null; if (st === 'h1' && /\{번호없음\}/.test(t)) { t = t.replace(/\s*\{번호없음\}\s*/g, ' ').trim(); chapNo = false; } /* 장 번호를 붙이지 않을 장 (머리말·맺음말) */
        const runs = runsOf(typo(t)); out.push({ st, runs, plain: plainOf(runs), line, chapNo });
      });
      /* 표마다 칸 수·칸 너비(글 길이로 어림)·첫·끝 줄·머리줄 */
      const groups = {}; out.forEach(p => { if (p.st === 'trow') (groups[p.tbl] = groups[p.tbl] || []).push(p); });
      Object.values(groups).forEach(rows => { const n = Math.max(...rows.map(r => r.cells.length)), cw = Array.from({ length: n }, (_, j) => Math.max(...rows.map(r => plainOf(r.cells[j] || []).length), 1)).map(v => Math.round(Math.min(12, Math.max(2, Math.sqrt(v) * 1.6)) * 10) / 10);
        const body = rows.filter(r => !r.head), num = j => body.length && body.every(r => /^[\d\s.,:~\-–%+×/()원개회분초쪽명번살세월년일시주급단품kgcm]*$/i.test(plainOf(r.cells[j] || [])) && plainOf(r.cells[j] || []).trim() !== '' || !plainOf(r.cells[j] || []).trim()) && body.some(r => plainOf(r.cells[j] || []).trim()); /* 숫자 칸은 저절로 가운데 */
        const al0 = (rows[0].head && rows[0].al) || [], al = Array.from({ length: n }, (_, j) => al0[j] || (num(j) ? 'center' : 'left'));
        const hd = rows[0].head ? rows[0] : null; rows.forEach((r, k) => { r.ncol = n; r.cw = cw; r.al = al; r.first = k === 0; r.last = k === rows.length - 1; r.hd = hd; if (k) r.head = false;
          const nx = rows[k + 1]; r.down = Array.from({ length: n }, (_, j) => !!(nx && (nx.mg || [])[j] === 'U')); r.joinNext = r.down.some(Boolean); r.joinPrev = k > 0 && (r.mg || []).some(v => v === 'U'); if (!k) r.mg = (r.mg || []).map(v => v === 'U' ? '' : v); }); });
      /* 각주 번호: 장(#)·부마다 1부터 · 제목·차례에 쓰는 글(plain)에는 번호를 넣지 않음 */
      let fnN = 0; const fnBook = ((A.doc && A.doc.book) || {}).fnMode === 'book'; out.forEach(p => { if ((p.st === 'h1' || p.st === 'part') && !fnBook) fnN = 0; /* 각주 번호: 장마다 1부터(기본) · 책 전체 이어서 */ const all = p.st === 'trow' ? p.cells.flat() : (p.runs || []); all.forEach(r => { if (r.fn) r.t = String(++fnN); }); if (p.st !== 'trow' && p.runs && p.runs.some(r => r.fn)) p.plain = plainOf(noFn(p.runs)); });
      return out;
    }
    function rowHTML(p, s, rep) {
      const n = p.ncol || p.cells.length, cw = p.cw || [], bc = s.barColor || '#9AA3AE', first = p.first || rep, top = first ? `border-top:0.35mm solid ${s.color};` : '', bot = p.last && !rep ? `0.35mm solid ${s.color}` : `0.15mm solid ${bc}`;
      /* 칸 합치기: 가로(<)는 칸 너비를 더해 한 칸, 세로(^)는 위 칸 아래 줄을 지워 한 칸처럼 (글은 위 칸에) — 줄은 칸마다 그림 */
      const al = p.al || [], mg = p.mg || [], down = rep ? [] : (p.down || []), cells = [], tot = Array.from({ length: n }, (_, j) => cw[j] || 1).reduce((a, b) => a + b, 0); for (let j = 0; j < n; j++) { if (mg[j] === 'L' && j > 0) continue; let k = j + 1, fx = cw[j] || 1; while (k < n && mg[k] === 'L') { fx += cw[k] || 1; k++; }
        cells.push(`<span style="flex:0 0 ${Math.round(fx / tot * 10000) / 100}%;box-sizing:border-box;padding:1.1mm 1.6mm;text-align:${al[j] || 'left'};${j ? `border-left:0.15mm solid ${bc};` : ''}border-bottom:${down[j] ? '0 solid transparent' : bot};">${mg[j] === 'U' && !rep ? '' : runsHTML(p.cells[j] || [])}</span>`); j = k - 1; }
      return `<p style="margin:${p.first && !rep ? r1(s.before || 0) : 0}mm 0 ${p.last && !rep ? r1(s.after || 0) : 0}mm 0;padding:0;display:flex;align-items:stretch;${top}${p.head || rep ? `background:${s.bg || '#EEF1F5'};font-weight:700;` : `font-weight:${s.weight};`}font-family:'${s.font}','Noto Sans KR',sans-serif;font-size:${s.size}pt;line-height:${s.lh};color:${s.color};text-align:left;letter-spacing:${s.ls || 0}em;word-break:keep-all;overflow-wrap:anywhere;">${cells.join('')}</p>`;
    }

    /* ---------- 단락 → HTML (인라인 스타일만 써서 PNG·PDF 내보내기에도 그대로) ---------- */
    function pHTML(runs, s, o) {
      o = o || {}; const top = o.first ? (o.sink || 0) : (s.before || 0), ind = o.cont || o.noIndent ? (s.indent < 0 ? s.indent : 0) : (s.indent || 0);
      const lead = o.cont && s.indent < 0 ? 0 : ind; /* 목록 다음 줄(이어진 조각)은 매달린 들여쓰기 없이 */
      const bar = s.bar ? `border-left:0.5mm solid ${s.barColor || '#c9c9c9'};` : '', padL = r1((s.indentL || 0) - (s.bar ? 0 : 0));
      const css = `margin:0;padding:${r1(top)}mm ${r1(s.indentR || 0)}mm ${r1(s.after || 0)}mm ${padL}mm;${bar}text-indent:${lead}em;font-family:'${s.font}','Noto Serif KR','Noto Sans KR',serif;font-size:${s.size}pt;line-height:${s.lh};font-weight:${s.weight};color:${s.color};text-align:${s.align};${o.splitEnd && s.align === 'justify' ? 'text-align-last:justify;' : ''}letter-spacing:${o.ls != null ? o.ls : (s.ls || 0)}em;word-break:${s.brk === 'char' ? 'normal' : 'keep-all'};overflow-wrap:anywhere;line-break:strict;`;  /* 한글 줄바꿈: 어절(기본) · 글자 (W3C klreq — 단락마다 고름) */
      if (o.toc) return `<p style="${css}display:flex;align-items:baseline;gap:1.5mm;text-indent:0">${o.tocNo ? `<span style="flex:0 0 auto;font-weight:600;color:${s.color}">${esc(o.tocNo)}</span>` : ''}<span style="flex:0 1 auto;min-width:min(4.5em,max-content)">${runsHTML(runs)}</span><span style="flex:1 1 auto;min-width:3mm;${o.noLeader ? '' : `border-bottom:0.3mm dotted ${s.color};opacity:.55;`}transform:translateY(-0.8mm)"></span><span style="flex:0 1 auto;font-variant-numeric:tabular-nums;text-align:right;word-break:keep-all">${esc(o.toc)}</span></p>`;
      if (s.box) { const lab = !o.cont && s.label ? `<b style="color:${s.barColor};font-weight:700;margin-right:1.5mm">${esc(s.label)}</b>` : ''; return `<p style="margin:0;padding:${r1(top)}mm 0 ${r1(s.after || 0)}mm 0;text-indent:0;"><span style="display:block;background:${s.bg};border-left:0.8mm solid ${s.barColor};padding:${o.cont ? 1.2 : 2.6}mm 3.2mm ${o.splitEnd ? 1.2 : 2.6}mm 3.2mm;font-family:'${s.font}','Noto Sans KR',sans-serif;font-size:${s.size}pt;line-height:${s.lh};font-weight:${s.weight};color:${s.color};text-align:${s.align};letter-spacing:${o.ls != null ? o.ls : (s.ls || 0)}em;word-break:${s.brk === 'char' ? 'normal' : 'keep-all'};overflow-wrap:anywhere;line-break:strict;">${lab}${runsHTML(runs)}</span></p>`; } /* 도움말·주의 상자 (조판 전문가 ★) — 쪽을 넘어가면 이어진 상자로 */
      if (o.chapNo) { const ac = s.accent || s.color; return `<p style="${css}"><span style="display:block;font-size:9pt;font-weight:600;letter-spacing:0.08em;line-height:1.4;color:${ac};padding:0 0 2.5mm 0">${esc(o.chapNo)}</span>${runsHTML(runs)}<span style="display:block;width:12mm;border-top:0.27mm solid ${ac};margin:4mm 0 0 0"></span></p>`; } /* 장 시작: 「제1장」 꼬리표 · 제목 · 짧은 줄 */
      return `<p style="${css}">${runsHTML(runs)}</p>`;
    }

    /* ---------- 판면(본문 상자 자리): 펼침면이면 홀수·짝수 쪽마다 안쪽·바깥쪽 여백을 뒤집음 ---------- */
    function frameRects(abs, colsOver) {
      const B = B_(), d = A.doc, right = A.isRightPage(abs), L = right ? B.mg.inner : B.mg.outer, R = right ? B.mg.outer : B.mg.inner, T = B.mg.top, H = d.h - T - B.mg.bottom;
      const W = d.w - L - R, cols = Math.max(1, Number(colsOver || B.cols) || 1), g = Number(B.gutter) || 5, cw = (W - g * (cols - 1)) / cols;
      return Array.from({ length: cols }, (_, c) => ({ x: r1(L + c * (cw + g)), y: r1(T), w: r1(cw), h: r1(H), col: c, cx: r1(L + c * (cw + g)), cw: r1(cw), cb: r1(T + H) })); /* col·cx·cw·cb: 글 감싸기로 칸을 나눠도 원래 단(각주 자리)을 기억 */
    }

    /* ---------- 재기: 화면 밖 상자에 단락을 넣어 높이를 잼 (편집 화면과 같은 글 상자 CSS) ---------- */
    let MB = null;
    function mbox(w) { if (!MB) { const box = document.createElement('div'); box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'position:fixed;left:-40000px;top:0;width:3000px;height:3000px;overflow:hidden;visibility:hidden;contain:strict;pointer-events:none'; /* 잴 상자를 문서 나머지와 떼어 놓음 — 쪽이 수백 장 그려져 있어도 잴 때마다 문서 전체를 다시 계산하지 않게 */ MB = document.createElement('div'); MB.className = 'el el-text'; MB.style.cssText = 'position:absolute;left:0;top:0;'; box.appendChild(MB); document.body.appendChild(box); } MB.style.width = w + 'mm'; return MB; }
    function hOf(html, lastAfter) { MB.innerHTML = html; return MB.offsetHeight / MM - (lastAfter || 0); }
    async function loadFonts(S) {
      const fams = [...new Set(Object.values(S).map(s => s.font))];
      try { await A.ensureLibFonts([{ els: fams.map(f => ({ type: 'text', font: f, text: '가' })) }]); } catch (e) {}
      try { await Promise.all(fams.flatMap(f => [400, 700].map(w => document.fonts.load(`${w} 12pt "${f}"`, '가나다 ABC 123')))); await document.fonts.ready; } catch (e) {}
    }

    /* ---------- 흘리기 엔진: 단락을 판면 상자에 차례로 채우고, 넘치면 다음 단·다음 쪽 (쪽은 필요한 만큼 만들어짐) ---------- */
    function layoutStream(paras, abs0, S, kind, extras) {
      const ixColsN = kind === 'idx' ? Math.max(1, Math.min(3, Number(A.doc.book.ixCols) || 2)) : 0; /* 찾아보기는 기본 2단 */
      let ixCur = null, ixCurAt = '';
      const pages = [], heads = [], placed = [], ixHits = []; let pg = null, frames = [], fi = 0, fy = 0, content = [], plain = [], lastAfter = 0, chap = kind === 'idx' ? (A.doc.book.ixTitle || '찾아보기') : '', sec = '', chapN = 0, partN = 0, firstLine = -1, overflow = 0, chapPg = 0; const shorts = [];
      const numOn = kind === 'body' && A.doc.book.chapNum === true;
      /* 각주 (인디자인 '각주'): 이 단(칸) 아래에 짧은 줄 + 작은 글. 각주가 들어갈 만큼 본문 자리를 줄이고, 본문이 다음 단·쪽으로 넘어가면 그 단 아래에 앉힘 */
      let fnList = [], fnPend = [], fnCol = null; const fnMemo = new Map();
      const fnHTML = list => { const Sf = S.fnote || S.small; return `<p style="margin:0;padding:0 0 1.6mm 0"><span style="display:block;width:24mm;border-top:0.25mm solid ${Sf.color}"></span></p>` + list.map(f => `<p style="margin:0;padding:0 0 ${r1(Sf.after || 0)}mm 3.6mm;text-indent:-3.6mm;font-family:'${Sf.font}','Noto Sans KR',sans-serif;font-size:${Sf.size}pt;line-height:${Sf.lh};font-weight:${Sf.weight};color:${Sf.color};text-align:left;letter-spacing:${Sf.ls || 0}em;word-break:keep-all;overflow-wrap:anywhere;">${esc(f.no)})\u00a0${runsHTML(runsOf(f.t))}</p>`).join(''); };
      const fnH = list => { if (!list.length || !fr()) return 0; const w = fr().cw || fr().w, key = w + '|' + list.map(f => f.no + f.t).join('\u0001'); if (fnMemo.has(key)) return fnMemo.get(key); mbox(w); const h = hOf(fnHTML(list), 0) + 2.2; mbox(fr().w); fnMemo.set(key, h); return h; };
      const absNow = () => abs0 + pages.length - 1, fr = () => frames[fi], fnRoom = () => { const f = fr(), L = fnList.concat(fnPend); if (!L.length || f.cb == null) return f.h; return Math.min(f.h, f.cb - fnH(L) - f.y); }, avail = () => fnRoom() - fy;
      const fnTake = runs => { const L = fnOf(runs); if (L.length) { fnList.push(...L); if (!fnCol) fnCol = { cx: fr().cx != null ? fr().cx : fr().x, cw: fr().cw || fr().w, cb: fr().cb != null ? fr().cb : fr().y + fr().h }; } fnPend = []; };
      const ixTake = runs => { (runs || []).forEach(r => { if (r.ix && r.t) ixHits.push({ k: r.ix, abs: absNow() }); }); };
      const emitFn = () => { if (!fnList.length || !fnCol || !pg) { fnList = []; fnCol = null; return; } const L = fnList, c = fnCol; fnList = []; fnCol = null; mbox(c.cw); const h = hOf(fnHTML(L), 0); if (fr()) mbox(fr().w);
        const txt = L.map(f => f.no + ') ' + plainOf(runsOf(f.t))).join('\n'); pg.els.push(Object.assign({}, A.TEXT_DEF, { id: A.uid(), x: c.cx, y: r1(c.cb - h), w: c.cw, h: r1(h + 0.4), sizing: 'fixed', text: txt, html: fnHTML(L), htmlFor: txt, font: (S.fnote || S.small).font, size: (S.fnote || S.small).size, lh: (S.fnote || S.small).lh, color: (S.fnote || S.small).color, align: 'left', ls: 0, flowFrame: kind, flowLine: -1, flowFn: true, locked: true, name: '각주 (원고에서 고치기)' })); };
      const startFrame = () => { content = []; plain = []; lastAfter = 0; firstLine = -1; if (fr()) mbox(fr().w); };
      const closeFrame = (part) => { if (!content.length || !fr()) return; const f = fr(), txt = plain.join('\n'), hh = part ? Math.min(avail(), r1(hOf(content.join(''), 0) + 0.4)) : avail(); pg.els.push(Object.assign({}, A.TEXT_DEF, { id: A.uid(), x: f.x, y: r1(f.y + fy), w: f.w, h: r1(hh), sizing: 'fixed', text: txt, html: content.join(''), htmlFor: txt, font: S.body.font, size: S.body.size, lh: S.body.lh, color: S.body.color, align: 'left', ls: 0, flowFrame: kind, flowLine: firstLine, locked: true, name: kind === 'toc' ? '차례 (자동)' : kind === 'idx' ? '찾아보기 (자동 — 원고의 {{낱말}})' : '본문 (원고 — 두 번 눌러 고치기)' })); if (part) fy += hh; };
      const newPg = () => { emitFn(); pg = A.newPage(); pg.label = ''; if (kind === 'toc') pg.toc = true; else pg.flow = true; if (kind === 'idx') pg.idx = true; pg.chap = chap; pg.sec = sec; const ex = extras && extras.length ? extras.shift() : null; if (ex && ex.length) pg.els.push(...ex); pages.push(pg); frames = frameRects(absNow(), kind === 'idx' ? ixColsN : 0); fi = 0; fy = 0;
        if (kind === 'idx' && ixColsN > 1 && pages.length === 1 && paras[0] && paras[0].st === 'tocTitle') { /* 찾아보기 첫 쪽: 제목은 쪽 폭 전체, 그 아래 2단 (책 관행) */
          const full = frameRects(absNow(), 1)[0], ts = S.tocTitle; mbox(full.w); const th = r1(hOf(pHTML(paras[0].runs, ts, { first: true, sink: Number(ts.sink) || 0 }), 0) + 1.2);
          if (th < full.h * 0.6) frames = [Object.assign({}, full, { h: th })].concat(frames.map(f => Object.assign({}, f, { y: r1(f.y + th), h: r1(f.h - th) }))); }
        startFrame(); };
      const blankPg = () => { pg.blank = true; pg.flow = kind !== 'toc'; frames = []; newPg(); };
      const pending = [], floatOn = kind === 'body' && A.doc.book.imgFloat !== false; let flushing = false;
      const nextFrame = () => { fnPend = []; closeFrame(); { const nf = frames[fi + 1]; if (!nf || nf.col !== fr().col) emitFn(); } fi++; fy = 0; if (fi >= frames.length) newPg(); else startFrame(); flushPending(); };
      const fits = (html, after, maxH) => hOf(content.join('') + html, after) <= (maxH != null ? maxH : avail()) + 0.05;
      const lineMM = s => s.size * s.lh * PT;
      const pageEmpty = () => fi === 0 && fy === 0 && !content.length && !pg.els.some(e => e.flowFrame || e.flowImg);
      /* 장 끝 쪽에 글이 몇 줄만 남았는지 (12/13 출판 전문가: 과부 쪽) — 장의 첫 쪽이 아니고, 첫 단에 사진 없이 3줄 이하면 점검에 알림 */
      const shortCheck = () => { if (kind !== 'body' || !pg || pages.length - 1 <= chapPg || fi !== 0 || pg.els.some(e => e.flowImg || e.type === 'image')) return; const used = fy + (content.length ? hOf(content.join(''), 0) : 0), L = lineMM(S.body); if (used <= 0.5) return; const n = Math.max(1, Math.round(used / L)); if (n <= 3) shorts.push({ id: pg.id, lines: n, chap }); };
      /* 사진 놓기 (인디자인 '고정된 개체'처럼 원고 흐름 안의 자리) — 단 폭 기준 크기, 남은 자리가 모자라면 다음 단·쪽 위로, 단보다 크면 줄임. 사진은 보통 그림 요소라 눌러서 편집 */
      const placeRow = (p) => { /* 나란한 사진: 높이를 맞춰 한 줄에 (단 폭을 나눠 씀) */
        const bim = A.doc.bimgs || {}, refs = p.refs.filter(r => bim[r]); if (!refs.length) return; const Sc = S.small, capCss = Object.assign({}, Sc, { align: 'center', indent: 0, before: 0, after: 0 }), g = 3;
        const size = () => { const f = fr(); const inv = refs.reduce((a, r) => a + 1 / (bim[r].ar || 0.66), 0); let h = (f.w - g * (refs.length - 1)) / inv; let ws = refs.map(r => h / (bim[r].ar || 0.66));
          const capH = Math.max(0, ...refs.map((r, j) => { const c = (p.caps || [])[j]; if (!c) return 0; mbox(ws[j]); return hOf(pHTML(runsOf(c), capCss, {}), 0); })); mbox(f.w);
          const gT = (content.length || fy > 0) ? 3 : 0, gB = 3, room = f.h - gT - gB - (capH ? capH + 2 : 0); if (h > room) { const k = Math.max(0.2, room / h); h *= k; ws = ws.map(w => w * k); }
          return { h, ws, capH, gT, gB, need: gT + h + (capH ? capH + 2 : 0) + gB }; };
        let z = size(); const used = content.length ? hOf(content.join(''), 0) : 0;
        if (fy + used + z.need > fnRoom() + 0.05 && (content.length || fy > 0)) { if (floatOn && !flushing) { pending.push(p); return; } if (flushing) return false; nextFrame(); z = size(); }
        if (content.length) closeFrame(true);
        fy += z.gT; const f = fr(), tw = z.ws.reduce((a, b) => a + b, 0) + g * (refs.length - 1); let x = f.x + (f.w - tw) / 2; const y = r1(f.y + fy);
        refs.forEach((r, j) => { const I = bim[r], w = z.ws[j]; pg.els.push(Object.assign({ type: 'image', src: I.src, fit: 'cover', pos: '50% 50%', opacity: 1, flip: false, radius: 0, rot: 0 }, I.ed || {}, { id: A.uid(), x: r1(x), y, w: r1(w), h: r1(z.h), flowImg: r, flowRow: true, flowLine: p.line, flowW: r1(w), flowH: r1(z.h), name: '사진(나란히)' + ((p.caps || [])[j] ? ': ' + p.caps[j].slice(0, 20) : '') + ' (누르면 편집)' }));
          const c = (p.caps || [])[j]; if (c) pg.els.push(Object.assign({}, A.TEXT_DEF, { id: A.uid(), x: r1(x), y: r1(y + z.h + 2), w: r1(w), h: r1(z.capH + 0.4), sizing: 'fixed', text: c, html: pHTML(runsOf(c), capCss, {}), htmlFor: c, font: Sc.font, size: Sc.size, lh: Sc.lh, color: Sc.color, align: 'center', ls: 0, flowFrame: kind, flowLine: p.line, locked: true, name: '사진 설명 (원고에서 고치기)' }));
          placed.push(r); x += w + g; });
        fy += z.h + (z.capH ? z.capH + 2.4 : 0) + z.gB; startFrame(); return true;
      };
      const placeImg = (p) => {
        if (fr() && fr().wrapNarrow && !flushing) { if (content.length) closeFrame(true); fi++; fy = 0; if (fi >= frames.length) newPg(); else startFrame(); } /* 감싼 사진 옆 좁은 칸에는 사진을 넣지 않고 아래 넓은 칸으로 */
        if (p.refs && p.refs.length > 1) return placeRow(p);
        const I = (A.doc.bimgs || {})[p.ref]; if (!I) return; const Sc = S.small, isQ = !!I.qr, capCss = Object.assign({}, Sc, { align: isQ || (I.wp || 100) >= 100 ? 'left' : 'center', indent: 0, before: 0, after: 0 });
        /* QR: 교재 관행대로 QR은 왼쪽, 설명은 오른쪽에 나란히 (QR 폭에 설명이 갇혀 여러 줄로 쪼개지지 않게) */
        const sizeQ = () => { const f = fr(), w = Math.min(f.w * 0.6, f.w * Math.min(60, Math.max(10, I.wp || 20)) / 100), h = w; let capH = 0; if (p.cap) { mbox(f.w - w - 4); capH = hOf(pHTML(runsOf(p.cap), capCss, {}), 0); mbox(f.w); } const gT = (content.length || fy > 0) ? 3 : 0, gB = 3; return { w, h, capH, gT, gB, need: gT + Math.max(h, capH) + gB }; };
        const size = () => { if (isQ) return sizeQ(); const f = fr(); let w = f.w * Math.min(100, Math.max(10, I.wp || 100)) / 100, h = w * (I.ar || 0.66); let capH = 0; if (p.cap) { mbox(w); capH = hOf(pHTML(runsOf(p.cap), capCss, {}), 0); mbox(f.w); } const gT = (content.length || fy > 0) ? 3 : 0, gB = 3; const room = f.h - gT - gB - (capH ? capH + 2 : 0); if (h > room) { const k = Math.max(0.2, room / h); w *= k; h *= k; } return { w, h, capH, gT, gB, need: gT + h + (capH ? capH + 2 : 0) + gB }; };
        let z = size(); const used = content.length ? hOf(content.join(''), 0) : 0;
        if (fy + used + z.need > fnRoom() + 0.05 && (content.length || fy > 0)) {
          if (floatOn && !flushing) { pending.push(p); return; } /* 사진 띄워 놓기: 남은 자리는 뒤 글로 채우고 사진은 다음 단·쪽 위로 (책 관행 · 인디자인 '다음 단 위로') */
          if (flushing) return false; nextFrame(); z = size(); }
        if (content.length) closeFrame(true);
        /* 글 감싸기 (팀장님 11/23 · 인디자인 '텍스트 감싸기'): 작은 사진을 왼쪽·오른쪽에 두고 그 옆 좁은 칸으로 글이 흐른 뒤 사진 아래부터 다시 넓게 */
        const nxP = paras[paras.indexOf(p) + 1], wrapOk = nxP && !['img', 'break', 'part', 'h1', 'trow'].includes(nxP.st); /* 바로 뒤가 글이 아니면(사진·쪽 나눔·장·표) 감쌀 글이 없으니 보통 사진으로 */
        if (I.wrap && wrapOk && !isQ && kind === 'body' && fr().w - z.w - (Number(I.wrapGap) || 4) >= 35) { fy += z.gT; const f = fr(), g = Number(I.wrapGap) || 4, right = I.wrap !== 'left', x = r1(right ? f.x + f.w - z.w : f.x), y = r1(f.y + fy);
          pg.els.push(Object.assign({ type: 'image', src: I.src, fit: 'cover', pos: '50% 50%', opacity: 1, flip: false, radius: 0, rot: 0 }, I.ed || {}, { id: A.uid(), x, y, w: r1(z.w), h: r1(z.h), flowImg: p.ref, flowLine: p.line, flowW: r1(z.w), flowH: r1(z.h), name: '사진(글 감싸기)' + (p.cap ? ': ' + p.cap.slice(0, 20) : '') + ' (누르면 편집)' }));
          placed.push(p.ref); let regH = z.h;
          if (p.cap) { const t = p.cap, ch = r1(z.capH + 0.4); pg.els.push(Object.assign({}, A.TEXT_DEF, { id: A.uid(), x, y: r1(y + z.h + 2), w: r1(z.w), h: ch, sizing: 'fixed', text: t, html: pHTML(runsOf(t), capCss, {}), htmlFor: t, font: Sc.font, size: Sc.size, lh: Sc.lh, color: Sc.color, align: capCss.align, ls: 0, flowFrame: kind, flowLine: p.line, locked: true, name: '사진 설명 (원고에서 고치기)' })); regH += ch + 2; }
          const narrow = Object.assign({}, f, { wrapNarrow: true, x: r1(right ? f.x : f.x + z.w + g), y: r1(f.y + fy), w: r1(f.w - z.w - g), h: r1(regH + 1) }), restH = f.h - fy - regH - Math.max(z.gB, g - 1), rest = Object.assign({}, f, { y: r1(f.y + fy + regH + Math.max(z.gB, g - 1)), h: r1(restH) });
          frames.splice(fi, 1, Object.assign({}, f, { h: Math.max(0, fy - z.gT) }), narrow, ...(restH > 4 ? [rest] : []));
          fi++; fy = 0; startFrame(); return true; }
        fy += z.gT; const f = fr(), x = r1(isQ ? f.x : f.x + (f.w - z.w) / 2), y = r1(f.y + fy);
        pg.els.push(Object.assign({ type: 'image', src: I.src, fit: 'cover', pos: '50% 50%', opacity: 1, flip: false, radius: 0, rot: 0 }, I.ed || {}, { id: A.uid(), x, y, w: r1(z.w), h: r1(z.h), flowImg: p.ref, flowLine: p.line, flowW: r1(z.w), flowH: r1(z.h), name: (isQ ? 'QR 코드' : '사진' + (p.cap ? ': ' + p.cap.slice(0, 20) : '')) + ' (누르면 편집)' }));
        placed.push(p.ref);
        if (isQ) { if (p.cap) { const t = p.cap, ch = r1(z.capH + 0.4); pg.els.push(Object.assign({}, A.TEXT_DEF, { id: A.uid(), x: r1(x + z.w + 4), y: r1(y + Math.max(0, (z.h - ch) / 2)), w: r1(f.w - z.w - 4), h: ch, sizing: 'fixed', text: t, html: pHTML(runsOf(t), capCss, {}), htmlFor: t, font: Sc.font, size: Sc.size, lh: Sc.lh, color: Sc.color, align: 'left', ls: 0, flowFrame: kind, flowLine: p.line, locked: true, name: 'QR 설명 (원고에서 고치기)' })); } fy += Math.max(z.h, z.capH) + z.gB; startFrame(); return true; }
        fy += z.h;
        if (p.cap) { const t = p.cap, ch = r1(z.capH + 0.4); pg.els.push(Object.assign({}, A.TEXT_DEF, { id: A.uid(), x, y: r1(f.y + fy + 2), w: r1(z.w), h: ch, sizing: 'fixed', text: t, html: pHTML(runsOf(t), capCss, {}), htmlFor: t, font: Sc.font, size: Sc.size, lh: Sc.lh, color: Sc.color, align: capCss.align, ls: 0, flowFrame: kind, flowLine: p.line, locked: true, name: '사진 설명 (원고에서 고치기)' })); fy += ch + 2; }
        fy += z.gB; startFrame(); return true;
      };
      /* 기다리던 사진을 새 단·쪽 맨 위에 차례로 (들어가는 만큼) */
      function flushPending() { if (!pending.length || flushing) return; flushing = true; try { while (pending.length) { const p = pending[0]; if (placeImg(p) === false) break; pending.shift(); } } finally { flushing = false; } }
      newPg();
      for (let n = 0; n < paras.length; n++) {
        const p = paras[n];
        if (p.st === 'break') { if (pending.length) nextFrame(); if (!pageEmpty()) { closeFrame(); newPg(); flushPending(); } continue; }
        if (p.st === 'img') { if (kind === 'body') placeImg(p); continue; }
        if (p.st === 'part') { if (kind !== 'body') continue; /* 부 나눔 쪽 (조판 관행: 오른쪽 쪽 · 쪽 번호·머리글 없음 · 뒷면은 비워 다음 장이 오른쪽에서) */
          { let g = 0; while (pending.length && g++ < 50) nextFrame(); }
          if (!pageEmpty()) { shortCheck(); closeFrame(); newPg(); }
          if (A.book().facing && !A.isRightPage(absNow())) blankPg();
          const sp = S.part || S.h1, B0 = A.book(), right = A.isRightPage(absNow()), L0 = right ? B0.mg.inner : B0.mg.outer, R0 = right ? B0.mg.outer : B0.mg.inner, W0 = A.doc.w - L0 - R0, H0 = A.doc.h, no = p.partNo === false ? '' : `제${++partN}부`, ac = (S.h1 && S.h1.accent) || sp.color;
          chap = ''; sec = ''; pg.chap = ''; pg.sec = ''; pg.part = true; pg.noMaster = true; pg.label = (no ? no + ' ' : '') + p.plain;
          const T0 = (text, y, h, st) => Object.assign({}, A.TEXT_DEF, { id: A.uid(), text, x: r1(L0), y: r1(y), w: r1(W0), h: r1(h), sizing: 'fixed', align: 'center', valign: 'middle', font: sp.font, color: sp.color, lh: sp.lh, ls: sp.ls || 0, flowFrame: 'body', flowLine: p.line, locked: true }, st);
          const tH = sp.size * PT * sp.lh * Math.max(1, Math.ceil(p.plain.length * sp.size * PT * 0.95 / W0)) + 2;
          if (no) pg.els.push(T0(no, H0 * 0.34 - 12, 9, { size: Math.max(9, Math.round(sp.size * 0.42)), weight: 700, color: ac, ls: 0.12, name: '부 번호 (원고에서 고치기)' }));
          pg.els.push(T0(p.plain, H0 * 0.34, tH, { size: sp.size, weight: sp.weight, name: '부 제목 (원고에서 고치기)' }));
          pg.els.push(Object.assign({ id: A.uid(), type: 'shape', kind: 'rect', x: r1(L0 + W0 / 2 - 6), y: r1(H0 * 0.34 + tH + 4), w: 12, h: 0.5, fill: ac, stroke: '', strokeW: 0, rot: 0, opacity: 1, radius: 0, flowFrame: 'body', locked: true, name: '부 제목 줄' }));
          heads.push({ st: 'part', text: p.plain, abs: absNow(), no }); newPg(); continue; }
        const s = S[p.st === 'trow' ? 'table' : p.st] || S.body; let runs = p.runs, cont = false, sink = 0; const tight = A.doc.book.tighten !== false && ['body', 'quote', 'list', 'tip', 'warn'].includes(p.st);
        const prev = paras[n - 1], noIndent = p.st === 'body' && (!prev || /^h\d$/.test(prev.st) || prev.st === 'break' || prev.st === 'tocTitle');
        if (s.start && s.start !== 'none' && kind === 'body' && pending.length) { let g = 0; while (pending.length && g++ < 50) nextFrame(); } /* 앞 장의 기다리던 사진은 장이 바뀌기 전에 */
        if (s.start && s.start !== 'none' && kind === 'body') { /* 장 시작: 새 쪽 — 오른쪽(홀수) 쪽이 아니면 빈 쪽 하나 */
          if (!pageEmpty()) { shortCheck(); closeFrame(); newPg(); }
          if (s.start === 'right' && A.book().facing && !A.isRightPage(absNow())) blankPg();
          chapPg = pages.length - 1;
          chap = p.plain; sec = ''; pg.chap = chap; pg.sec = ''; pg.chapOpen = true; pg.label = chap; sink = Number(s.sink) || 0;
        } else if (s.sink && pageEmpty()) sink = Number(s.sink) || 0;
        if (p.st === 'h1' && kind === 'body' && !(s.start && s.start !== 'none')) { chap = p.plain; sec = ''; if (pageEmpty()) { pg.chap = chap; pg.sec = ''; pg.label = chap; } }
        if (p.st === 'h2' && kind === 'body') { sec = p.plain; if (pageEmpty()) pg.sec = sec; }
        let chapNo = null; if (p.st === 'h1' && numOn && p.chapNo !== false) { chapN++; chapNo = /^\s*(제\s*\d+\s*[장부편]|\d+\s*(장|\.)\s)/.test(p.plain || '') ? null : `제${chapN}장`; }  /* 11/26 편집 조: 제목이 이미 「제1장 …」이면 「제1장 제1장」이 되던 것 */
        let guard = 0;
        while (runs && guard++ < 400) {
          const first = !content.length, o = { first, cont, noIndent, sink: first ? sink : 0, toc: p.toc, chapNo, tocNo: p.tocNo, noLeader: p.noLeader };
          /* 끝줄 한두 글자 막기: 마지막 줄이 아주 짧으면(줄 하나를 더 먹으면) 자간을 살짝 좁혀 한 줄 위로 (조판 전문가 — 짧은 끝줄 당기기) */
          if (kind === 'idx' && p.st === 'ixHead') { ixCur = p; ixCurAt = pages.length + ':' + fi; }
          if (kind === 'idx' && p.st === 'ixItem' && ixCur && !content.length && ixCurAt !== pages.length + ':' + fi) { const sh = S.ixHead, hh = pHTML([{ t: ixCur.plain + ' (이어서)' }], Object.assign({}, sh, { before: 0 }), { first: true }); content.push(hh); plain.push(''); ixCurAt = pages.length + ':' + fi; } /* 찾아보기가 단·쪽을 넘으면 「ㅇ (이어서)」 머리를 다시 */
          if (p.st === 'trow' && !content.length && !p.head && p.hd && !p.first) { const hh = rowHTML(p.hd, s, true); if (hOf(hh + rowHTML(p, s), 0) < fr().h) { content.push(hh); plain.push(''); } } /* 표가 쪽을 넘으면 머리줄을 다시 (인디자인 '머리글 행 반복') */
          if (tight && !p.toc) { const h0 = hOf(pHTML(runs, s, o), 0), o2 = Object.assign({}, o, { ls: r1((s.ls || 0) * 100 - 3) / 100 }), h1 = hOf(pHTML(runs, s, o2), 0); if (h1 < h0 - 0.3) o.ls = o2.ls; }
          fnPend = fnOf(p.st === 'trow' ? p.cells.flat() : runs);
          if (p.st === 'trow' && p.joinNext && !p.joinPrev && !first) { const rows = [p]; for (let q = n; paras[q] && paras[q].joinNext && paras[q + 1] && paras[q + 1].st === 'trow' && paras[q + 1].tbl === p.tbl; q++) rows.push(paras[q + 1]); /* 세로로 합친 칸은 쪽이 갈라지지 않게 함께 */
            const all = rows.map(r => rowHTML(r, s)).join(''); if (hOf(all, 0) < fr().h - 1 && !fits(all, 0)) { nextFrame(); continue; } }
          if (p.st === 'trow' && p.first && !first) { const rows = []; for (let q = n; q < paras.length && paras[q].st === 'trow' && paras[q].tbl === p.tbl; q++) rows.push(paras[q]); /* 짧은 표(8줄 이하)는 쪼개지 않고 통째로 — 다음 쪽에 한두 줄만 넘어가지 않게 */
            if (rows.length <= 8) { const all = rows.map(r => rowHTML(r, s)).join(''); if (hOf(all, 0) < fr().h - 1 && !fits(all, s.after)) { nextFrame(); continue; } } }
          const html = p.st === 'trow' ? rowHTML(p, s) : pHTML(runs, s, o);
          if (fits(html, p.st === 'trow' && !p.last ? 0 : s.after)) { /* 표 줄은 끝 줄만 뒤 간격이 있음 */
            /* 제목은 다음 단락 첫머리와 함께 (다음 줄과 함께 — 쪽 끝에 제목만 남지 않게) */
            const nx = paras[n + 1];
            if ((s.keepNext || (p.st === 'trow' && (p.head || p.first) && !p.last)) && nx && nx.st !== 'break' && !first) { /* 제목 아래에 다음 단락이 적어도 2줄(짧으면 통째로) 들어갈 자리가 있어야 함 — 없으면 제목도 다음 쪽으로 */
              const s2 = S[nx.st === 'trow' ? 'table' : nx.st] || S.body; let need;
              if (nx.st === 'trow') { const rows = []; for (let q = n + 1; q < paras.length && paras[q].st === 'trow' && paras[q].tbl === nx.tbl; q++) rows.push(paras[q]); const take = rows.length <= 8 ? rows : rows.slice(0, 2); need = hOf(take.map(r => rowHTML(r, s2)).join(''), 0) - 0.3; } /* 제목 다음이 표면: 짧은 표는 통째로, 긴 표는 머리줄+한 줄이 함께 들어가야 (제목만 쪽 끝에 남지 않게) */
              else { const nxH = hOf(pHTML(nx.runs, s2, {}), s2.after); need = Math.min(nxH, 2 * lineMM(s2) + (s2.before || 0)) - 0.3; }
              const remain = avail() - hOf(content.join('') + html, 0); if (!/^h\d$/.test(nx.st) && remain < need) { nextFrame(); continue; } }
            content.push(html); plain.push(plainOf(runs)); lastAfter = s.after || 0; if (firstLine < 0) firstLine = p.line; { const R = p.st === 'trow' ? p.cells.flat() : runs; fnTake(R); ixTake(R); } runs = null; break;
          }
          const splittable = !/^h\d$/.test(p.st) && !p.toc && p.st !== 'tocTitle' && p.st !== 'trow';
          if (splittable) {
            const txt = plainOf(runs), cands = [], fnBad = new Set(); { let q = 0; runs.forEach(r => { if (r.fn) for (let z = q; z < q + r.t.length; z++) fnBad.add(z); q += r.t.length; }); } /* 각주 번호 앞·안에서는 줄을 가르지 않음 */
            for (let k = 1; k < txt.length; k++) if (!fnBad.has(k) && (s.brk === 'char' ? txt[k] !== ' ' : (txt[k - 1] === ' ' || txt[k - 1] === '\n'))) cands.push(k);
            const tryK = (k, maxH) => (fnPend = fnOf(sliceRuns(runs, 0, k)), fits(pHTML(sliceRuns(runs, 0, k), s, Object.assign({}, o, { splitEnd: true })), 0, maxH));
            const best = (list, maxH) => { let lo = 0, hi = list.length - 1, b = -1; while (lo <= hi) { const mid = (lo + hi) >> 1; if (tryK(list[mid], maxH)) { b = mid; lo = mid + 1; } else hi = mid - 1; } return b < 0 ? 0 : list[b]; };
            let k = best(cands); if (!k && first) { const all = Array.from({ length: txt.length - 1 }, (_, i) => i + 1); k = best(all); } /* 띄어쓰기 없는 긴 글은 글자 단위로 */
            if (k) {
              const L = lineMM(s), base = hOf(content.join(''), 0), partH = () => hOf(content.join('') + pHTML(sliceRuns(runs, 0, k), s, Object.assign({}, o, { splitEnd: true })), 0) - base;
              let lines = Math.round(partH() / L);
              if (lines < 2 && !first) { nextFrame(); continue; } /* 외톨이 줄: 쪽 끝에 한 줄만 남기지 않음 */
              const restLines = Math.round((hOf(pHTML(sliceRuns(runs, k, txt.length), s, { cont: true }), 0)) / L); MB.innerHTML = '';
              if (restLines === 1 && lines > 2) { const k2 = best(cands.filter(c => c < k), avail() - L); if (k2) k = k2; } /* 과부 줄: 다음 쪽 첫머리에 한 줄만 가지 않게 */
              content.push(pHTML(sliceRuns(runs, 0, k), s, Object.assign({}, o, { splitEnd: true }))); plain.push(plainOf(sliceRuns(runs, 0, k)).trimEnd()); if (firstLine < 0) firstLine = p.line; { const R = sliceRuns(runs, 0, k); fnTake(R); ixTake(R); }
              runs = sliceRuns(runs, k, txt.length); if (runs.length && runs[0].t) runs[0] = Object.assign({}, runs[0], { t: runs[0].t.replace(/^\s+/, '') }); cont = true; sink = 0; nextFrame(); continue;
            }
          }
          if (first && fy < 0.5) { content.push(html); plain.push(plainOf(runs)); overflow++; if (firstLine < 0) firstLine = p.line; { const R = p.st === 'trow' ? p.cells.flat() : runs; fnTake(R); ixTake(R); } runs = null; break; } /* 빈 상자에도 안 들어가는 큰 제목 — 넘친 채로 두고 점검에 표시 */
          nextFrame();
        }
        if (/^h[123]$/.test(p.st) && kind === 'body') heads.push({ st: p.st, text: p.plain, abs: absNow(), no: chapNo });
        if (p.st === 'h2' && kind === 'body' && pg.sec !== sec && !pg.sec) pg.sec = sec;
      }
      { let g = 0; while (pending.length && g++ < 50) nextFrame(); } /* 끝에 남은 사진 */
      shortCheck(); fnPend = []; closeFrame(); emitFn();
      /* 끝의 빈 쪽 정리 (본문 상자도 직접 넣은 요소도 없으면) */
      while (pages.length > 1 && !pages[pages.length - 1].els.length) pages.pop();
      return { pages, heads, overflow, placed, ixHits, shorts };
    }

    /* 흘리기 기록(다시 흘려야 하는지)에 쓰는 스타일 — 각주·찾아보기를 쓰지 않는 책은 새로 생긴 스타일 때문에 '다시 흘리기 필요'가 뜨지 않게 */
    const psSig = S => { const o = Object.assign({}, S); if (!/\[\^|\{\{/.test(((A.doc && A.doc.bstory) || {}).md || '')) { delete o.fnote; delete o.ixHead; delete o.ixItem; } return JSON.stringify(o); };
    /* ---------- 찾아보기(색인): 원고의 {{낱말}}이 들어간 쪽을 모아 책 끝(판권 앞)에 ㄱㄴㄷ 차례로 ---------- */
    const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', CHO_G = { 'ㄲ': 'ㄱ', 'ㄸ': 'ㄷ', 'ㅃ': 'ㅂ', 'ㅆ': 'ㅅ', 'ㅉ': 'ㅈ' };
    const ixGroup = k => { const c = String(k).trim().charCodeAt(0); if (c >= 0xAC00 && c <= 0xD7A3) { const g = CHO[Math.floor((c - 0xAC00) / 588)]; return CHO_G[g] || g; } if (c >= 0x3131 && c <= 0x314E) { const g = String.fromCharCode(c); return CHO_G[g] || g; } const ch = String(k).trim().charAt(0).toUpperCase(); return /[A-Z]/.test(ch) ? ch : '#'; };
    const pageList = nums => { const u = [...new Set(nums)].sort((a, b) => a - b), out = []; for (let i = 0; i < u.length; i++) { let j = i; while (j + 1 < u.length && u[j + 1] === u[j] + 1) j++; out.push(j - i >= 2 ? `${u[i]}–${u[j]}` : j > i ? `${u[i]}, ${u[j]}` : String(u[i])); i = j; } return out.join(', '); };
    function ixParas(hits, S) {
      if (!hits || !hits.length || A.doc.book.index === false) return null; const title = A.doc.book.ixTitle || '찾아보기', by = new Map();
      hits.forEach(h => { const k = String(h.k).replace(/\s+/g, ' ').trim(); if (!k) return; const n = A.bookNum(h.abs) == null ? h.abs + 1 : A.bookNum(h.abs); if (!by.has(k)) by.set(k, []); by.get(k).push(n); });
      const keys = [...by.keys()].sort((a, b) => { const ga = ixGroup(a), gb = ixGroup(b), oa = ga === '#' ? 2 : /[A-Z]/.test(ga) ? 1 : 0, ob = gb === '#' ? 2 : /[A-Z]/.test(gb) ? 1 : 0; return oa - ob || a.localeCompare(b, 'ko'); }); /* 한글 ㄱㄴㄷ → 영문 A~Z → 숫자·기호 */
      const paras = [{ st: 'tocTitle', runs: [{ t: title }], plain: title, line: -1 }]; let g0 = null;
      keys.forEach(k => { const g = ixGroup(k); if (g !== g0) { g0 = g; paras.push({ st: 'ixHead', runs: [{ t: g === '#' ? '숫자·기호' : g }], plain: g, line: -1 }); } paras.push({ st: 'ixItem', runs: [{ t: k }], plain: k, line: -1, toc: pageList(by.get(k)) }); });
      return { paras, n: keys.length, title };
    }
    /* ---------- 흘리기: 본문 → 차례(쪽 번호가 바뀌면 한 번 더) ---------- */
    let flowing = false, flowAgain = false;
    async function flow(opt) {
      opt = opt || {}; const d = A.doc; if (!isBook() || !d.bstory) return null;
      if (flowing) { flowAgain = true; return null; } flowing = true;
      const hideEls = ['#sidebody', '#facing'].map(s => document.querySelector(s)).filter(x => x && x.style.display !== 'none'); hideEls.forEach(x => { x.dataset.bkHide = x.style.display; x.dataset.bkTop = x.scrollTop; x.style.display = 'none'; }); /* 쪽을 짜는 동안 왼쪽 칸(수백 장 쪽 미리보기)을 잠깐 감춤 — 글 높이를 잴 때마다 문서 전체를 다시 계산하지 않게 (300쪽 10초 → 1초) */
      try {
        A.endEdit(); const S = ps(); A.setStatus('원고를 흘려 넣는 중…'); await loadFonts(S);
        const paras = parse(d.bstory.md), keepCur = A.page(), curFlowIdx = keepCur && (keepCur.flow || keepCur.toc) ? d.pages.filter(p => p.flow).indexOf(keepCur) : -1;
        /* 흘려 만든 쪽에 직접 얹은 요소(사진 등)는 같은 순번 쪽에 다시 얹음 */
        await harvestImgs(paras);
        const extras = d.pages.filter(p => p.flow && !p.blank && !p.idx).map(p => p.els.filter(e => !e.flowFrame && !e.flowImg)), ixExtras = d.pages.filter(p => p.idx).map(p => p.els.filter(e => !e.flowFrame && !e.flowImg));
        let res = null, toc = null, ixRes = null;
        for (let pass = 0; pass < 3; pass++) {
          d.pages = d.pages.filter(p => !p.flow);
          let i0 = d.pages.findIndex(p => p.back); if (i0 < 0) i0 = d.pages.length;
          res = layoutStream(paras, i0, S, 'body', extras.map(x => x.slice()));
          d.pages.splice(i0, 0, ...res.pages);
          if (d.book.numFrom === 'body') { const fb = d.pages.findIndex(p => p.flow && !p.blank); d.book.skip = fb < 0 ? 0 : fb; } else if (d.book.numFrom === 'all') d.book.skip = 0; /* 12/13 본문부터 1쪽 */
          ixRes = null; { const ip = ixParas(res.ixHits, S); if (ip) { let at = i0 + res.pages.length; if (B_().facing && !A.isRightPage(at)) { const bp = A.newPage(); bp.flow = true; bp.blank = true; bp.label = ''; d.pages.splice(at, 0, bp); at++; } /* 찾아보기는 오른쪽 쪽에서 (장처럼) */
            const ir = layoutStream(ip.paras, at, S, 'idx', ixExtras.map(x => x.slice())); ir.pages.forEach(q => { q.chap = ip.title; q.sec = ''; }); if (ir.pages[0]) { ir.pages[0].label = ip.title; ir.pages[0].chapOpen = true; } d.pages.splice(at, 0, ...ir.pages); ixRes = { n: ip.n, pages: ir.pages.length, abs: at, title: ip.title }; } }
          { const bi = d.pages.findIndex(p => p.back); if (bi > 0 && B_().facing && A.isRightPage(bi)) { const bp = A.newPage(); bp.flow = true; bp.blank = true; bp.label = ''; d.pages.splice(bi, 0, bp); } } /* 판권은 책 맨 끝 왼쪽(짝수) 쪽에 — 모자라면 빈 쪽 하나 */
          toc = updateToc(ixRes ? res.heads.concat([{ st: 'h1', text: ixRes.title, abs: ixRes.abs, no: '' }]) : res.heads, S); if (!toc || !toc.changed) break;
        }
        d.book.flowStamp = hashOf(d.bstory.md + imgSig() + psSig(S) + JSON.stringify([B_().mg, B_().cols, B_().gutter, d.w, d.h, B_().facing, B_().imgFloat, B_().chapNum, B_().typo, B_().tighten]));
        d.book.flowImgs = res.placed.slice(); d.book.lastFlow = { hd: res.heads.map(h => ({ st: h.st, t: String(h.text || '').slice(0, 120), no: h.no || '', pg: (d.pages[h.abs] || {}).id })).concat(ixRes ? [{ st: 'h1', t: ixRes.title, no: '', pg: (d.pages[ixRes.abs] || {}).id }] : []).slice(0, 400), shorts: (res.shorts || []).slice(0, 40), ix: ixRes ? ixRes.n : 0, fn: paras.reduce((a, p) => a + fnOf(p.st === 'trow' ? p.cells.flat() : p.runs).length, 0), imgs: res.placed.length, pages: res.pages.length, heads: res.heads.length, overflow: res.overflow, paras: paras.length, chars: paras.reduce((a, p) => a + (p.plain || '').length, 0) };
        if (opt.amend && A.amendCommit) A.amendCommit(); else A.commit(); /* 쪽에서 사진을 고친 뒤 다시 흘린 것은 같은 되돌리기 한 칸으로 */
        if (curFlowIdx >= 0) { const fl = d.pages.filter(p => p.flow); const tgt = fl[Math.min(curFlowIdx, fl.length - 1)]; if (tgt) A.setCur(d.pages.indexOf(tgt)); }
        else if (keepCur && d.pages.includes(keepCur)) A.setCur(d.pages.indexOf(keepCur)); else A.setCur(Math.min(A.cur, d.pages.length - 1));
        A.renderAll(); A.setStatus('');
        if (!opt.quiet) A.toast(`원고를 흘려 넣었습니다 — 본문 ${res.pages.length}쪽${res.heads.length ? ` · 제목 ${res.heads.length}개` : ''}${d.book.lastFlow.fn ? ` · 각주 ${d.book.lastFlow.fn}개` : ''}${ixRes ? ` · 찾아보기 낱말 ${ixRes.n}개` : ''}${toc && toc.n ? ` · 차례 ${toc.n}줄` : ''}${res.overflow ? ` · 넘친 글 ${res.overflow}곳(점검 보기)` : ''}`);
        return res;
      } catch (e) { console.error(e); A.toast('흘려 넣지 못했습니다: ' + e.message, true); A.setStatus(''); return null; }
      finally { hideEls.forEach(x => { x.style.display = x.dataset.bkHide || ''; const t = Number(x.dataset.bkTop) || 0; if (t && x.isConnected) x.scrollTop = t; delete x.dataset.bkHide; delete x.dataset.bkTop; }); flowing = false; if (flowAgain) { flowAgain = false; setTimeout(() => flow({ quiet: true }), 50); } }
    }
    /* 쪽 위에서 고친 사진(자르기·필터·바꾼 그림·크기)을 원고 사진(doc.bimgs)에 거둬 두고, 비율을 모르는 사진은 그림을 읽어 알아냄 */
    async function harvestImgs(paras) {
      const d = A.doc, bim = d.bimgs || (d.bimgs = {}), colW = (frameRects(0)[0] || { w: 100 }).w, SKIP = ['id', 'x', 'y', 'w', 'h', 'flowImg', 'flowLine', 'flowW', 'flowH', 'name', 'group', 'locked'];
      d.pages.forEach(p => p.els.forEach(e => { const I = e.flowImg && bim[e.flowImg]; if (!I) return; const ed = {}; for (const k in e) if (!SKIP.includes(k) && k !== 'flowRow') ed[k] = e[k]; I.ed = ed; if (e.flowRow) return;
        if (e.flowW && Math.abs(e.w - e.flowW) > 0.5) I.wp = Math.max(10, Math.min(100, Math.round(e.w / colW * 100)));
        if (e.flowW && (Math.abs(e.w - e.flowW) > 0.5 || Math.abs(e.h - e.flowH) > 0.5) && e.w > 0) I.ar = Math.round(e.h / e.w * 1000) / 1000; }));
      await Promise.all(paras.filter(p => p.st === 'img').flatMap(p => p.refs || [p.ref]).filter(r => bim[r] && !bim[r].ar).map(r => new Promise(res => { const im = new Image(); im.onload = () => { bim[r].ar = im.naturalWidth ? Math.round(im.naturalHeight / im.naturalWidth * 1000) / 1000 : 0.66; res(); }; im.onerror = () => { bim[r].ar = 0.66; res(); }; im.src = A.imgUrl({ src: bim[r].src, w: 100, h: 100 }) || ''; setTimeout(res, 4000); })));
    }
    /* 쪽에서 사진 크기를 바꾸면 다시 흘리고, 사진을 지우면 원고의 그 사진 줄도 지움 (app.js commit 뒤에 부름) */
    function afterCommit() {
      if (flowing || !isBook()) return; const d = A.doc, have = new Set(); let moved = false;
      d.pages.forEach(p => p.els.forEach(e => { if (!e.flowImg) return; have.add(e.flowImg); if (!e.flowRow && e.flowW && (Math.abs(e.w - e.flowW) > 0.5 || Math.abs(e.h - e.flowH) > 0.5)) moved = true; }));
      const gone = (d.book.flowImgs || []).filter(id => !have.has(id));
      if (gone.length) { d.bstory.md = d.bstory.md.split('\n').map(l => { const m = l.trim().match(IMG_RE); if (!m) return l; const refs = imgRefs(m[2]), caps = m[1].split('|'); const keep = refs.map((r, j) => [r, caps[j] || '']).filter(([r]) => !gone.includes(r)); if (keep.length === refs.length) return l; if (!keep.length) return null; return `![${keep.map(k => k[1].trim()).join('|')}](${keep.map(k => 'img:' + k[0]).join(',')})`; }).filter(l => l != null).join('\n'); d.book.flowImgs = (d.book.flowImgs || []).filter(id => have.has(id)); A.toast(`사진 ${gone.length}장을 원고에서도 뺐습니다 (되돌리기 Ctrl+Z)`); flowSoon(200, true); return; }
      if (moved) flowSoon(350, true);
    }
    /* 원고에 사진 넣기 — 파일을 문서 그림으로 넣고 번호를 돌려줌 */
    async function addPhotoFiles(files) {
      const d = A.doc, bim = d.bimgs || (d.bimgs = {}), ids = [];
      for (const f of files) { if (!/^image\//.test(f.type)) continue; const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(f); }); const id = 'p' + A.uid().slice(0, 6); bim[id] = { src: A.addAsset(url), wp: 100, name: f.name }; ids.push({ id, name: f.name.replace(/\.[^.]+$/, '') }); }
      return ids;
    }
    const imgSig = () => JSON.stringify(Object.entries(A.doc.bimgs || {}).map(([k, v]) => [k, v.wp, v.ar, v.src && v.src.length, v.wrap || '', v.wrapGap || 0]));
    const hashOf = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };
    let flowT = 0; const flowSoon = (ms, amend) => { clearTimeout(flowT); flowT = setTimeout(() => flow({ quiet: true, amend }), ms || 500); };
    const imgMoved = () => A.doc.pages.some(p => p.els.some(e => e.flowImg && !e.flowRow && e.flowW && (Math.abs(e.w - e.flowW) > 0.5 || Math.abs(e.h - e.flowH) > 0.5)));
    const stale = () => isBook() && A.doc.bstory && (imgMoved() || A.doc.book.flowStamp !== hashOf(A.doc.bstory.md + imgSig() + psSig(ps()) + JSON.stringify([B_().mg, B_().cols, B_().gutter, A.doc.w, A.doc.h, B_().facing, B_().imgFloat, B_().chapNum, B_().typo, B_().tighten])));

    /* ---------- 차례: 장·절 제목과 쪽 번호로 차례 쪽(pg.toc)을 다시 채움 (인디자인 '목차 업데이트'를 흘릴 때마다 저절로) ---------- */
    function updateToc(heads, S) {
      const d = A.doc, B = B_(); const t0 = d.pages.findIndex(p => p.toc); if (t0 < 0) return null;
      const lv = B.tocLevel || 2, rows = heads.filter(h => h.st === 'part' || h.st === 'h1' || (lv >= 2 && h.st === 'h2') || (lv >= 3 && h.st === 'h3'));
      const paras = [{ st: 'tocTitle', runs: [{ t: B.tocTitle || '차례' }], plain: B.tocTitle || '차례', line: -1 }].concat(rows.map(h => ({ st: h.st === 'part' ? 'tocPart' : h.st === 'h1' ? 'toc1' : 'toc2', runs: [{ t: h.text }], plain: h.text, line: -1, toc: h.st === 'part' ? ' ' : String(A.bookNum(h.abs) == null ? h.abs + 1 : A.bookNum(h.abs)), tocNo: h.st === 'h1' || h.st === 'part' ? h.no || '' : '', noLeader: h.st === 'h1' || h.st === 'part' })));
      const oldN = d.pages.filter(p => p.toc).length, extras = d.pages.filter(p => p.toc).map(p => p.els.filter(e => !e.flowFrame && !e.flowImg));
      let res = layoutStream(paras, t0, S, 'toc', extras.slice());
      if (res.pages.length > 1 && B.tocTight !== false) { /* 차례가 다음 쪽으로 몇 줄만 넘어가면 줄 사이 간격을 줄여 한 쪽 덜 쓰게 (조판 관행 — 인디자인에서는 손으로) */
        const S2 = Object.assign({}, S); ['tocTitle', 'tocPart', 'toc1', 'toc2'].forEach(k => { if (S[k]) S2[k] = Object.assign({}, S[k], { before: r1((S[k].before || 0) * 0.55), after: r1((S[k].after || 0) * 0.55), sink: S[k].sink ? r1(S[k].sink * 0.5) : S[k].sink }); });
        const r2 = layoutStream(paras, t0, S2, 'toc', extras.slice()); if (r2.pages.length < res.pages.length) res = r2; }
      d.pages = d.pages.filter(p => !p.toc); d.pages.splice(t0, 0, ...res.pages);
      pfCache = null; /* 쪽이 다시 짜였으니 점검 결과는 새로 */
      return { changed: res.pages.length !== oldN, n: rows.length };
    }
    function addToc() {
      const d = A.doc; if (d.pages.some(p => p.toc)) { flow(); return; }
      let i = d.pages.findIndex(p => p.flow); if (i < 0) i = d.pages.length;
      const pg = A.newPage(); pg.toc = true; pg.label = '차례'; d.pages.splice(i, 0, pg); flow();
    }

    /* ---------- 새 책 만들기 마법사 ---------- */
    const NB = { kind: 'general', trim: 'sinkuk', w: 152, h: 225, title: '', author: '나라차태권도', bind: 'perfect', sample: true, mg: null, cols: 1, font: '', size: 0, lh: 0, cover: true };
    function openNewBook(kind) {
      let dl = $('#dlgNewBook'); if (!dl) { dl = document.createElement('dialog'); dl.id = 'dlgNewBook'; dl.className = 'wide'; document.body.appendChild(dl); }
      const K = () => KINDS[NB.kind], T = () => TRIMS.find(t => t[0] === NB.trim);
      const sync = () => { const t = T(); if (t[0] !== 'custom') { NB.w = t[2]; NB.h = t[3]; } NB.mg = marginsFor(NB.w, NB.h, NB.kind); };
      if (typeof kind === 'string' && KINDS[kind]) { const x = KINDS[kind]; NB.kind = kind; NB.trim = x.trim; NB.font = ''; NB.size = 0; NB.lh = 0; NB.cols = x.cols; NB.bind = x.bind; sync(); } /* 책 공방 홈에서 책 종류를 골라 열면 그 종류로 */
      if (!NB.mg) sync();
      const fontOpts = (cur) => fontList().map(f => `<option value="${esc(f[0])}" ${f[0] === cur ? 'selected' : ''}>${esc(f[1])}</option>`).join('');
      const draw = () => {
        const k = K(), font = NB.font || k.font, size = NB.size || k.size, lh = NB.lh || k.lh, M = NB.mg, tw = r1(NB.w - M.inner - M.outer), th = r1(NB.h - M.top - M.bottom);
        const sc = 300 / Math.max(NB.w * 2, NB.h * 1.25), pw = NB.w * sc, ph = NB.h * sc, fpx = size * PT * sc, cols = Number(NB.cols || k.cols) || 1;
        const wordy = !!K().wordy, txt = esc(SAMPLE(NB.title || '이 책').split('\n').filter(l => !/^[#>\[-]/.test(l)).join(' ')).repeat(3);
        const body = `<div class="nb-txt" style="font-family:'${esc(font)}','Noto Serif KR',serif;font-size:${fpx}px;line-height:${lh};column-count:${cols};column-gap:${6 * sc}px;text-align:${wordy ? 'left' : 'justify'};word-break:${wordy ? 'keep-all' : 'normal'}">${txt}</div>`;
        const head = `<div class="nb-txt nb-h" style="font-family:'${esc(k.head)}','Noto Sans KR',sans-serif;padding-top:${Math.min(th * 0.3, 7 * size * lh * PT) * sc}px"><span style="font-size:${9 * PT * sc}px;color:${k.accent || '#000'}">제1장</span><b style="font-size:${size * 2 * PT * sc}px">태권도를 시작하며</b><i style="border-top-color:${k.accent || '#000'}"></i></div>`;
        const prev = `<div class="nb-spread" style="width:${pw * 2}px;height:${ph}px">${[0, 1].map(s => { const right = s === 1, L = (right ? M.inner : M.outer) * sc, R = (right ? M.outer : M.inner) * sc; return `<div class="nb-pg" style="width:${pw}px;height:${ph}px"><div class="nb-tb" style="left:${L}px;right:${R}px;top:${M.top * sc}px;bottom:${M.bottom * sc}px">${right ? head + body : body}</div>${right ? '' : `<span class="nb-rh" style="left:${L}px;right:${R}px;bottom:${(NB.h - M.top + Math.min(5, M.top * 0.3)) * sc}px">${esc(NB.title || '책 제목')}</span>`}<span class="nb-no" style="${right ? 'right' : 'left'}:${M.outer * sc}px;top:${(NB.h - M.bottom + Math.min(8, M.bottom * 0.4)) * sc}px">${right ? 5 : 4}</span></div>`; }).join('')}</div>`;
        const cpl = Math.max(1, Math.floor((tw - 6 * (cols - 1)) / cols / (size * PT * 0.98))) * cols, lpp = Math.max(1, Math.floor(th / (size * lh * PT))), perPage = cpl * lpp;
        dl.innerHTML = `<div class="dhead"><h2>📚 새 책 만들기 <small>인디자인·쿽 방식 — 판형·여백·본문을 정하면 원고가 저절로 쪽에 흘러 들어갑니다</small></h2><button class="btn sm" data-close>닫기</button></div>
        <div class="dbody nb">
          <div class="nb-side">
            <h3>1. 책 종류</h3><div class="nb-kinds">${Object.entries(KINDS).map(([id, x]) => `<button class="nb-kind ${NB.kind === id ? 'on' : ''}" data-nbk="${id}"><b>${x.name}</b><small>${x.sub}</small></button>`).join('')}</div>
            <h3>2. 판형 (책 크기)</h3><div class="nb-trims">${TRIMS.map(t => `<button class="nb-trim ${NB.trim === t[0] ? 'on' : ''}" data-nbt="${t[0]}"><b>${t[1]}</b><small>${t[0] === 'custom' ? t[4] : `${t[2]}×${t[3]}mm · ${t[4]}`}</small></button>`).join('')}</div>
            ${NB.trim === 'custom' ? `<div class="grid2"><label class="f"><span>가로(mm)</span><input type="number" data-nbn="w" value="${NB.w}" min="50" max="600"></label><label class="f"><span>세로(mm)</span><input type="number" data-nbn="h" value="${NB.h}" min="50" max="600"></label></div>` : ''}
            <h3>3. 제목 · 지은이</h3><div class="grid2"><label class="f"><span>책 제목</span><input type="text" data-nbs="title" value="${esc(NB.title)}" placeholder="예: 나라차 수련 교본"></label><label class="f"><span>지은이 · 펴낸 곳</span><input type="text" data-nbs="author" value="${esc(NB.author)}"></label></div>
          </div>
          <div class="nb-main">
            <div class="nb-prevwrap">${prev}<p class="hint" style="margin:8px 0 0;text-align:center">펼침면 미리보기 — 고른 글꼴·크기·행간 그대로 · 판면 ${tw}×${th}mm · 한 쪽에 ${lpp}줄, 약 ${Math.round(perPage / 10) * 10}자 (원고지 ${Math.round(perPage / 200 * 10) / 10}장)</p></div>
            <h3>여백 (mm) <small>펼침면 기준 — 안쪽은 제본되는 쪽</small></h3>
            <div class="grid4">${[['top', '위'], ['bottom', '아래'], ['inner', '안쪽'], ['outer', '바깥쪽']].map(([k, t]) => `<label class="f"><span>${t}</span><input type="number" step="0.5" min="5" data-nbm="${k}" value="${M[k]}"></label>`).join('')}</div>
            <h3>본문</h3>
            <div class="grid4"><label class="f"><span>본문 글꼴</span><select data-nbs="font">${fontOpts(font)}</select></label><label class="f"><span>글자 크기(pt)</span><input type="number" step="0.5" min="7" max="20" data-nbn="size" value="${size}"></label><label class="f"><span>행간(%)</span><input type="number" step="5" min="120" max="250" data-nbn="lhp" value="${Math.round(lh * 100)}"></label><label class="f"><span>단</span><select data-nbn="cols">${[1, 2, 3].map(c => `<option value="${c}" ${(NB.cols || k.cols) === c ? 'selected' : ''}>${c}단</option>`).join('')}</select></label></div>
            <h3>제본 · 앞쪽</h3>
            <div class="grid2"><label class="f"><span>제본</span><select data-nbs="bind"><option value="perfect" ${NB.bind === 'perfect' ? 'selected' : ''}>무선 제본 (책등 있는 책)</option><option value="saddle" ${NB.bind === 'saddle' ? 'selected' : ''}>중철 (스테이플 — 4의 배수 쪽)</option></select></label>
              <div><label class="chk"><input type="checkbox" data-nbc="cover" ${NB.cover ? 'checked' : ''}> 맨 앞에 표지 쪽 (보기·집 인쇄용 — 인쇄소용 표지는 책을 만든 뒤 세로 메뉴 「표지」에서 · 표지 디자인은 「템플릿」에서)</label><label class="chk"><input type="checkbox" data-nbc="sample" ${NB.sample ? 'checked' : ''}> 견본 원고 넣기 (책 종류에 맞는 예시 — 나중에 바꾸기)</label></div></div>
            <p class="hint">만들면 <b>속표지 · 차례 · 본문(원고가 자동으로 흐름) · 판권</b> 쪽이 생기고, 왼쪽 쪽 위에는 책 제목, 오른쪽 쪽 위에는 장 제목, 바깥쪽 아래에 쪽 번호가 저절로 들어갑니다. 도련은 인쇄소 기준 사방 3mm. 지금 문서는 그대로 남습니다(저장하지 않았다면 '직전 문서'로 보관).</p>
          </div>
          <div class="nb-foot"><span>${esc(k.name)} · ${esc(T()[1])} ${NB.w}×${NB.h}mm · 본문 ${size}pt/${Math.round(lh * 100)}% · ${cols}단 · ${NB.bind === 'saddle' ? '중철' : '무선'}</span><button class="btn" data-close>취소</button><button class="btn primary" id="nbGo">📚 이대로 책 만들기</button></div></div>`;
        dl.querySelectorAll('[data-close]').forEach(b => b.onclick = () => dl.close());
        $('#nbGo').onclick = () => createBook();
      };
      dl.onclick = e => {
        const k = e.target.closest('[data-nbk]'); if (k) { NB.kind = k.dataset.nbk; const x = KINDS[NB.kind]; NB.trim = x.trim; NB.font = ''; NB.size = 0; NB.lh = 0; NB.cols = x.cols; NB.bind = x.bind; sync(); draw(); return; }
        const t = e.target.closest('[data-nbt]'); if (t) { NB.trim = t.dataset.nbt; sync(); draw(); }
      };
      dl.onchange = e => {
        const t = e.target; if (t.dataset.nbs) { NB[t.dataset.nbs] = t.value; if (t.dataset.nbs === 'bind') draw(); return; }
        if (t.dataset.nbc) { NB[t.dataset.nbc] = t.checked; return; }
        if (t.dataset.nbm) { NB.mg[t.dataset.nbm] = Number(t.value) || 0; draw(); return; }
        if (t.dataset.nbn) { const v = Number(t.value); if (t.dataset.nbn === 'lhp') NB.lh = v / 100; else if (t.dataset.nbn === 'w' || t.dataset.nbn === 'h') { NB[t.dataset.nbn] = v; NB.mg = marginsFor(NB.w, NB.h, NB.kind); } else NB[t.dataset.nbn] = v; draw(); }
      };
      dl.oninput = e => { const t = e.target; if (t.dataset.nbs === 'title' || t.dataset.nbs === 'author') NB[t.dataset.nbs] = t.value; };
      draw(); dl.showModal();
    }
    function fontList() {
      const pref = [['Noto Serif KR', '본명조 (Noto Serif KR) — 책 본문'], ['Nanum Myeongjo', '나눔명조'], ['Gowun Batang', '고운바탕'], ['Hahmlet', '함렛'], ['Noto Sans KR', '본고딕 (Noto Sans KR)'], ['Pretendard', '프리텐다드']];
      const all = (A.FONTS || []).map(f => [f.family, f.label || f.family]).filter(f => !pref.some(p => p[0] === f[0]));
      return pref.concat(all);
    }
    async function createBook() { return makeBook(Object.assign({}, NB)); }
    /* 책 만들기 (마법사·인디자인 가져오기 공용) — o: kind·title·author·w·h·mg·cols·font·size·lh·bind·cover·sample·md */
    async function makeBook(NB) {
      NB.kind = NB.kind || 'general'; if (!NB.mg) NB.mg = marginsFor(NB.w, NB.h, NB.kind);
      const K = KINDS[NB.kind], title = (NB.title || '').trim() || K.title || '나라차 이야기';
      const kept = await A.newDocKeep(); if (kept === false) return;
      const d = A.newDoc(['custom', title, NB.w, NB.h]); d.name = title; d.bleed = 3; d.cropMarks = false; d.pages = [];
      d.book = Object.assign(A.clone(A.BOOK_DEF), { on: true, bookMode: true, kind: NB.kind, bind: NB.bind, title, author: NB.author || '', start: 1, skip: 0, facing: true, pos: 'outer', style: 'n', size: Math.max(7.5, Math.round((NB.size || K.size) * 0.75 * 2) / 2), color: '#4d4d4d', ruleColor: '#999999', chapNum: true, typo: true, font: K.head, margin: 8, header: '', footer: '', headL: '{책제목}', headR: '{장제목}', rule: true, guides: true, mg: Object.assign({}, NB.mg), cols: Number(NB.cols || K.cols) || 1, gutter: 6, tocLevel: 2, tocTitle: '차례' });
      d.bstyles = psDefaults(NB.kind); if (NB.font) ['body', 'list', 'center', 'small'].forEach(k => { d.bstyles[k].font = NB.font; }); if (NB.size) { const z = NB.size; d.bstyles.body.size = z; d.bstyles.list.size = z; d.bstyles.center.size = z; d.bstyles.small.size = Math.round(z * 0.85 * 2) / 2; d.bstyles.quote.size = Math.round(z * 0.95 * 2) / 2; } if (NB.lh) ['body', 'list', 'center', 'quote'].forEach(k => { d.bstyles[k].lh = NB.lh; });
      d.bstory = { md: NB.md ? NB.md : NB.sample ? (K.md ? K.md(title) : SAMPLE(title)) : `# 첫째 장\n여기에 원고를 붙여 넣으세요. 왼쪽 「원고」에서 원고 편집기를 열거나 워드·한글에서 복사해 붙여 넣으면 쪽이 저절로 늘어납니다.` };
      const T_ = (text, x, y, w, h, st) => Object.assign({}, A.TEXT_DEF, { id: A.uid(), text, x, y, w, h, sizing: 'fixed' }, st);
      const W = d.w, H = d.h, ac = K.accent || '#1a1a1a';
      if (NB.cover) { const ct = CV_TPL.find(x => x.id === (NB.coverTpl || K.cover)) || CV_TPL[0], c = A.newPage(ct.bg); c.label = '표지'; c.noMaster = true; c.cover = true; d.book.coverTpl = ct.id; /* 12/13 책 템플릿: 종류마다 어울리는 표지 디자인 */
        c.els = ct.build(cvCtx(0, W, H, title, NB.author || '', K.accent, 3, 3)).map(e => Object.assign(e, { bkTpl: ct.id })); d.pages.push(c);
        const cb = A.newPage(); cb.noMaster = true; cb.label = '표지 뒷면'; cb.blankSide = true; cb.coverBack = true; d.pages.push(cb); }
      const tp = A.newPage(); tp.label = '속표지'; tp.noMaster = true; tp.els.push(T_(title, W * 0.12, H * 0.32, W * 0.76, H * 0.15, { font: K.head, size: Math.round(W / 7), weight: 800, color: ac, lh: 1.25, align: 'center', name: '속표지 제목' }), T_(NB.author || '', W * 0.12, H * 0.75, W * 0.76, 10, { font: K.head, size: 11, weight: 600, color: '#444444', align: 'center', name: '지은이' })); d.pages.push(tp);
      const tb = A.newPage(); tb.noMaster = true; tb.label = '속표지 뒷면'; d.pages.push(tb);
      if (!K.noToc) { const tc = A.newPage(); tc.toc = true; tc.label = '차례'; d.pages.push(tc); } /* 중철 책자·기록장은 차례 없이 (쪽이 적어 차례 1쪽이 아까움 — 출판 전문가 12/13) */
      const bk = A.newPage(); bk.back = true; bk.noMaster = true; bk.label = '판권';
      const y = new Date(), dstr = `${y.getFullYear()}년 ${y.getMonth() + 1}월 ${y.getDate()}일`;
      bk.els.push(T_(`${title}\n\n1판 1쇄 펴낸 날  ${dstr}\n지은이  ${NB.author || ''}\n펴낸 곳  나라차태권도\n주소  \n전화  \n\n비매품\n이 책의 내용을 허락 없이 옮겨 쓰지 마세요.`, NB.mg.outer, H - NB.mg.bottom - 48, Math.min(70, W - NB.mg.inner - NB.mg.outer), 48, { font: 'Pretendard', size: 7.5, lh: 1.75, color: '#000000', name: '판권 (주소·전화를 채우세요)' })); d.pages.push(bk); /* 판권: 책 맨 끝 왼쪽(짝수) 쪽 · 먹 1도 7.5pt (조판 전문가 11/21) */
      A.setDoc(d); await flow({ quiet: true }); A.afterNewDoc();
      const st = d.book.lastFlow || {}; A.toast(`새 책 "${title}"을 만들었습니다 — ${d.pages.length}쪽(본문 ${st.pages || 0}쪽). 왼쪽 「원고」에서 원고를 바꾸면 쪽이 저절로 다시 짜입니다${kept ? ` · 저장하지 않은 "${kept}"는 직전 문서로 보관` : ''}`);
      const nbd = $('#dlgNewBook'); if (nbd && nbd.open) nbd.close(); A.openTab('book');
    }
    /* 이 문서를 책으로 (지금 크기 그대로 — 끝에 본문 흐름을 붙임) */
    function convertDoc() {
      const d = A.doc; const K = KINDS.general;
      d.book = Object.assign(A.clone(A.BOOK_DEF), d.book || {}, { on: true, bookMode: true, kind: 'general', title: d.book && d.book.title || d.name || '', author: '', headL: '{책제목}', headR: '{장제목}', rule: true, guides: true, mg: Object.assign({}, marginsFor(d.w, d.h, 'general'), (d.book && d.book.mg) || {}), cols: (d.book && d.book.cols) || 1, gutter: 6, tocLevel: 2, tocTitle: '차례', size: 8.5, font: K.head, facing: true });
      if (!d.bstyles) d.bstyles = psDefaults('general'); if (!d.bstory) d.bstory = { md: '# 첫째 장\n여기에 원고를 붙여 넣으세요.' };
      flow();
    }

    /* ---------- 원고 편집기 (인디자인 스토리 편집기) ---------- */
    /* ---------- 원고 편집기 (팀장님 11/21 · UX 전문가 검토 반영) ----------
       보기 모드(기본): 단락마다 스타일 칸 + 실제 글 모양, 사진은 카드(설명·폭·바꾸기·빼기), 자체 되돌리기(Ctrl+Z), 오른쪽에 그 단락이 들어간 쪽 미리보기,
       쓰다 멈추면(1.5초) 저절로 쪽 다시 짜기, 닫는 길은 「완료」 하나(Esc도 같음). 기호 모드(고급): 예전처럼 줄 앞 기호를 직접 씀 */
    const ED_STY = ['part', 'h1', 'h2', 'h3', 'body', 'quote', 'list', 'center', 'small', 'tip', 'warn', 'byline'];
    function mdToBlocks(md) {
      const out = []; let gap = false; String(md || '').replace(/\r/g, '').split('\n').forEach((raw, ln) => {
        const s = raw.trim(); if (!s) { gap = true; return; }
        { const tr = s.match(TROW); if (tr) { const cells = tr[1].split('|').map(c => c.trim()), prev = out[out.length - 1], same = prev && prev.st === 'table' && !gap; gap = false;
          if (isSepRow(cells)) { if (same && prev.rows.length === 1) { prev.head = true; prev.al = sepAl(cells); } else if (same && prev.rows.length > 1) out.push({ st: 'table', rows: [prev.rows.pop()], head: true, al: sepAl(cells), ln }); return; }
          if (same) prev.rows.push(cells); else out.push({ st: 'table', rows: [cells], head: false, ln }); return; } }
        gap = false;
        if (/^\[\s*쪽\s*나눔\s*\]$/.test(s)) { out.push({ st: 'break', ln }); return; }
        const im = s.match(IMG_RE); if (im) { const refs = imgRefs(im[2]), caps = im[1].split('|'); if (refs.length > 1) { out.push({ st: 'img', row: true, refs, caps: refs.map((_, j) => (caps[j] || '').trim()), ref: refs[0], cap: (caps[0] || '').trim(), ln }); return; } if (refs.length) { out.push({ st: 'img', cap: im[1], ref: refs[0], ln }); return; } }
        let st = 'body', t = s, m;
        if ((m = s.match(/^###\s*(.*)$/))) { st = 'h3'; t = m[1]; } else if ((m = s.match(/^##\s*(.*)$/))) { st = 'h2'; t = m[1]; } else if ((m = s.match(/^#\s*(.*)$/))) { st = 'h1'; t = m[1]; }
        else if ((m = s.match(/^>\s?(.*)$/))) { st = 'quote'; t = m[1]; } else if ((m = s.match(/^[-*•·]\s+(.*)$/)) || (m = s.match(/^-()$/))) { st = 'list'; t = m[1]; }  /* 「- 」만 있는 줄 = 아직 빈 목록 (끝 빈칸이 잘려 「-」 글자로 읽히던 것) */
        else if ((m = s.match(/^\[\s*부\s*\]\s*(.*)$/))) { st = 'part'; t = m[1]; }
        else if ((m = s.match(/^\[가운데\]\s*(.*)$/))) { st = 'center'; t = m[1]; } else if ((m = s.match(/^\[작은\s?글\]\s*(.*)$/))) { st = 'small'; t = m[1]; }
        else if ((m = s.match(/^\[(?:도움말|팁)\]\s*(.*)$/))) { st = 'tip'; t = m[1]; } else if ((m = s.match(/^\[주의\]\s*(.*)$/))) { st = 'warn'; t = m[1]; } else if ((m = s.match(/^\[글쓴이\]\s*(.*)$/))) { st = 'byline'; t = m[1]; }
        out.push({ st, t, ln });
      }); return out;
    }
    const capClean = c => String(c || '').replace(/[[\]\n|]/g, ' ').trim();
    const tblMd = b => { const n = Math.max(1, ...b.rows.map(r => r.length)), L = b.rows.map(r => '| ' + Array.from({ length: n }, (_, j) => String(r[j] || '').replace(/\|/g, '/').replace(/\n/g, ' ').trim() || ' ').join(' | ') + ' |'); if (b.head && L.length) L.splice(1, 0, '| ' + Array.from({ length: n }, (_, j) => ({ left: ':---', center: ':---:', right: '---:' })[(b.al || [])[j]] || '---').join(' | ') + ' |'); return L.join('\n'); };
    const blocksToMd = bl => bl.map((b, i) => (b.st === 'table' && bl[i - 1] && bl[i - 1].st === 'table' ? '\n' : '') + (b.st === 'table' ? tblMd(b) : b.st === 'break' ? '[쪽 나눔]' : b.st === 'img' && b.row ? `![${b.caps.map(capClean).join('|')}](${b.refs.map(r => 'img:' + r).join(',')})` : b.st === 'img' ? `![${capClean(b.cap)}](img:${b.ref})` : (PS_MARK[b.st] || '') + String(b.t || '').replace(/\n/g, ' '))).join('\n');
    /* 11/25 보기 모드에서 [^각주]·{{찾아보기}} 기호를 숨김 — 통째 조각(contenteditable=false, 원래 기호는 data-raw)이라 편집 중 기호가 깨지지 않음. 두 번 누르면 고치기, 지우면 조각째 */
    const inlineHTML = t => esc(t || '').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/==(.+?)==/g, '<mark class="be-hl">$1</mark>').replace(/__(.+?)__/g, '<u>$1</u>')
      .replace(/\[\^([^\]]*)\]/g, (m, x) => `<span class="be-fn" contenteditable="false" data-raw="${m}" title="각주: ${x} — 두 번 누르면 고치기">주</span>`)
      .replace(/\{\{([^{}|]+?)(?:\|([^{}]+?))?\}\}/g, (m, a, b) => `<span class="be-ix" contenteditable="false" data-raw="${m}" title="찾아보기${b ? ` 「${b}」` : ''} — 책 끝 찾아보기에 쪽 번호와 함께 · 두 번 누르면 고치기">${a}</span>`);
    const visLen = t => String(t || '').replace(/\*\*|==|__/g, '').replace(/\[\^[^\]]*\]/g, '주').replace(/\{\{([^{}|]+?)(?:\|[^{}]+?)?\}\}/g, '$1').length;
    function htmlToInline(el) { let s = ''; el.childNodes.forEach(n => { if (n.nodeType === 3) s += n.nodeValue.replace(/\n/g, ' '); else if (n.nodeType === 1) { if (n.tagName === 'BR') return; if (n.dataset && n.dataset.raw) { s += n.dataset.raw; return; } const inner = htmlToInline(n); if (n.tagName === 'MARK' && inner.trim()) s += '==' + inner.replace(/==/g, '') + '=='; else if (n.tagName === 'U' && inner.trim()) s += '__' + inner.replace(/__/g, '') + '__'; else if ((n.tagName === 'B' || n.tagName === 'STRONG' || Number((n.style && n.style.fontWeight) || 0) >= 600) && inner.trim()) s += '**' + inner.replace(/\*\*/g, '') + '**'; else s += inner; } }); return s.replace(/\*\*\*\*|====|____/g, '').replace(/ /g, ' '); }
    /* 고른 글자를 <mark>(강조색)·<u>(밑줄)로 감싸기 — 이미 감싼 글자면 풀기 */
    function stWrap(t, k) { if (k === 'bold') { document.execCommand('bold'); return; } const sel = window.getSelection(); if (!sel.rangeCount) return; const r = sel.getRangeAt(0); if (r.collapsed || !t.contains(r.commonAncestorContainer)) return; const tag = k === 'u' ? 'U' : 'MARK'; let p = r.commonAncestorContainer.nodeType === 3 ? r.commonAncestorContainer.parentNode : r.commonAncestorContainer; while (p && p !== t && p.tagName !== tag) p = p.parentNode;
      if (p && p !== t) { p.replaceWith(...p.childNodes); return; } const w = document.createElement(tag); if (tag === 'MARK') w.className = 'be-hl'; try { w.appendChild(r.extractContents()); r.insertNode(w); sel.removeAllRanges(); const r2 = document.createRange(); r2.selectNodeContents(w); sel.addRange(r2); } catch (er) {} }
    function caretOffset(el) { const sel = window.getSelection(); if (!sel.rangeCount) return 0; const r = sel.getRangeAt(0), pre = r.cloneRange(); pre.selectNodeContents(el); pre.setEnd(r.startContainer, r.startOffset); return pre.toString().length; }
    function setCaret(el, off) { el.focus(); const sel = window.getSelection(), r = document.createRange(); let n, rest = off; const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while ((n = tw.nextNode())) { if (rest <= n.nodeValue.length) { r.setStart(n, rest); r.collapse(true); sel.removeAllRanges(); sel.addRange(r); return; } rest -= n.nodeValue.length; } r.selectNodeContents(el); r.collapse(false); sel.removeAllRanges(); sel.addRange(r); }
    function openStory(line) {
      if (!isBook()) return; let dl = $('#dlgStory'); if (!dl) { dl = document.createElement('dialog'); dl.id = 'dlgStory'; dl.className = 'wide st-dlg'; document.body.appendChild(dl); }
      const d = A.doc; let mode = (() => { try { return localStorage.getItem('naracal-bk-edmode') || 'view'; } catch (e) { return 'view'; } })();
      let tdSel = null, blocks = mdToBlocks(d.bstory.md), focusI = Math.max(0, blocks.findIndex(b => b.ln >= (line == null ? 0 : line))), hist = [], hptr = -1, saveT = 0, flowT = 0, snapT = 0, status = 'ok';
      if (line == null) focusI = 0;
      { const norm = blocksToMd(blocks); if (norm !== d.bstory.md) { d.bstory.md = norm; A.markDirty(); } } /* 빈 줄 정리 → 원고 줄 번호 = 단락 번호 (미리보기 쪽 찾기에 씀) */
      const S = () => ps();
      const css = st => { const s = S()[st] || S().body, base = S().body.size || 10, px = Math.max(12, Math.min(30, Math.round(15 * s.size / base))); return `font-family:'${esc(s.font)}','Noto Sans KR',sans-serif;font-weight:${s.weight};font-size:${px}px;color:${s.color};text-align:${s.align === 'justify' ? 'left' : s.align}`; };
      const snap = () => { const j = JSON.stringify(blocks); if (hist[hptr] === j) return; hist = hist.slice(0, hptr + 1); hist.push(j); if (hist.length > 200) hist.shift(); hptr = hist.length - 1; };
      const setStatus = (s, extra) => { status = s; const el = dl.querySelector('#beStat'); if (el) el.innerHTML = s === 'wait' ? '<span class="dot w"></span> 고친 내용이 아직 쪽에 안 들어갔어요 — 잠시 뒤 저절로 다시 짭니다' : s === 'busy' ? '<span class="spin"></span> 쪽 다시 짜는 중…' : `<span class="dot g"></span> 쪽에 반영됨${extra ? ' · ' + extra : ''}`; };
      const persist = () => { const md = blocksToMd(blocks); if (md !== d.bstory.md) { d.bstory.md = md; A.markDirty(); } };
      const changed = (structural) => {
        if (structural) snap(); else { clearTimeout(snapT); snapT = setTimeout(snap, 700); }
        clearTimeout(saveT); saveT = setTimeout(persist, 250); setStatus('wait'); outline();
        clearTimeout(flowT); flowT = setTimeout(async () => { persist(); setStatus('busy'); const r = await flow({ quiet: true }); setStatus('ok', r ? `본문 ${r.pages.length}쪽` : ''); preview(); }, 1500);
      };
      const blockHTML = (b, i) => {
        if (b.st === 'table') { const n = Math.max(1, ...b.rows.map(r => r.length)); return `<div class="be-b be-tbl" data-i="${i}"><div class="be-tbh"><b>▦ 표</b><span>${b.rows.length}줄 × ${n}칸</span><label class="chk"><input type="checkbox" data-tbhead="${i}" ${b.head ? 'checked' : ''}> 첫 줄은 머리줄 (굵게·바탕)</label><span class="sp"></span><button class="btn sm" data-bact="tr+">+ 줄</button><button class="btn sm" data-bact="tc+">+ 칸</button><button class="btn sm" data-bact="tr-">− 줄</button><button class="btn sm" data-bact="tc-">− 칸</button><span class="be-tsep"></span><button class="btn sm" data-bact="mgR" title="누른 칸을 오른쪽 칸과 한 칸으로 (기호 &lt;)">→ 합치기</button><button class="btn sm" data-bact="mgD" title="누른 칸을 아래 칸과 한 칸으로 (기호 ^)">↓ 합치기</button><button class="btn sm" data-bact="mgX" title="누른 칸의 합치기를 풉니다">합친 칸 풀기</button><button class="btn sm danger" data-bact="deltbl" style="margin-left:14px">🗑 표 빼기</button></div>
          <table class="be-tt">${b.rows.map((r, ri) => `<tr class="${ri === 0 && b.head ? 'hd' : ''}">${Array.from({ length: n }, (_, c) => (r[c] === '<' || r[c] === '^') && !(r[c] === '^' && ri === 0) ? `<td class="mg"><input class="be-td mg" data-i="${i}" data-r="${ri}" data-c="${c}" value="" readonly placeholder="${r[c] === '<' ? '◀ 왼쪽 칸과 합침' : '▲ 위 칸과 합침'}" title="합친 칸 — 풀려면 이 칸을 누르고 「합친 칸 풀기」"></td>` : `<td><input class="be-td" data-i="${i}" data-r="${ri}" data-c="${c}" value="${esc(r[c] || '')}" placeholder="${ri === 0 && b.head ? '제목' : ''}" style="text-align:${(b.al || [])[c] || 'left'}"></td>`).join('')}</tr>`).join('')}${b.head ? `<tr class="al">${Array.from({ length: n }, (_, c) => `<td><select data-tbal="${i}:${c}" title="이 칸 글 정렬">${[['', '정렬: 저절로'], ['left', '⇤ 왼쪽'], ['center', '↔ 가운데'], ['right', '⇥ 오른쪽']].map(([v, t]) => `<option value="${v}" ${((b.al || [])[c] || '') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></td>`).join('')}</tr>` : ''}</table><p class="be-tbn">칸을 눌러 쓰고 Tab으로 다음 칸 · 맨 끝 칸에서 Enter를 누르면 줄이 늘어납니다. 칸을 하나 누르고 「→ 합치기」「↓ 합치기」로 칸을 합칩니다(글은 합친 칸에 모임). 쪽을 넘으면 머리줄이 다시 붙습니다.</p></div>`; }
        if (b.st === 'break') return `<div class="be-b be-br" data-i="${i}" tabindex="0">— 여기서 다음 쪽으로 (쪽 나눔) — <button class="btn sm" data-bact="delbr">빼기</button></div>`;
        if (b.st === 'img' && b.row) return `<div class="be-b be-img be-row" data-i="${i}"><div class="be-rowph">${b.refs.map((r, j) => { const I = (d.bimgs || {})[r] || {}, u = I.src ? A.imgUrl({ src: I.src, w: 60, h: 60 }) : ''; return `<div class="be-rc"><div class="be-ph">${u ? `<img src="${u}" alt="">` : '<span>사진 없음</span>'}</div><input class="be-cap" data-i="${i}" data-j="${j}" value="${esc(b.caps[j] || '')}" placeholder="사진 ${j + 1} 설명"></div>`; }).join('')}</div><div class="be-pa"><span class="hint" style="margin:0">사진 ${b.refs.length}장을 한 줄에 나란히</span><button class="btn sm" data-bact="unrow">하나씩 따로</button><button class="btn sm danger" data-bact="delimg">🗑 빼기</button></div></div>`;
        if (b.st === 'img') { const I = (d.bimgs || {})[b.ref] || {}, u = I.src ? A.imgUrl({ src: I.src, w: 60, h: 60 }) : '', wp = I.wp || 100;
          return `<div class="be-b be-img" data-i="${i}"><div class="be-ph">${u ? `<img src="${u}" alt="">` : '<span>사진 없음</span>'}</div><div class="be-pc"><input class="be-cap" data-i="${i}" value="${esc(b.cap || '')}" placeholder="사진 설명 (사진 아래에 나오는 글)"><div class="be-wb"><span>크기</span>${[[50, '작게'], [75, '보통'], [100, '꽉 차게']].map(([w, t]) => `<button class="${Math.abs(wp - w) < 1 ? 'on' : ''}" data-bw="${w}">${t}</button>`).join('')}${[50, 75, 100].some(w => Math.abs(wp - w) < 1) ? '' : `<em>${Math.round(wp)}%</em>`}</div>${I.qr ? '' : `<div class="be-wb"><span>글이 옆으로</span>${[['', '없음(위아래만)'], ['left', '사진을 왼쪽에'], ['right', '사진을 오른쪽에']].map(([v, t]) => `<button class="${(I.wrap || '') === v ? 'on' : ''}" data-bwrap="${v}" title="${v ? '사진을 ' + t + '에 두고 옆으로 글이 흐름' : '사진 위아래로만 글'}">${t}</button>`).join('')}</div>${I.wrap ? `<div class="be-wb"><span>글과 사이</span>${[[2, '좁게'], [4, '보통'], [7, '넓게']].map(([v, t]) => `<button class="${(Number(I.wrapGap) || 4) === v ? 'on' : ''}" data-bwgap="${v}" title="사진과 옆 글 사이 ${v}mm">${t}</button>`).join('')}</div>` : ''}`}<div class="be-pa">${blocks[i + 1] && blocks[i + 1].st === 'img' && (blocks[i + 1].refs || [1]).length + 1 <= 4 ? '<button class="btn sm" data-bact="row" title="바로 아래 사진과 한 줄에 나란히 놓기">⇆ 아래 사진과 나란히</button>' : ''}${I.qr ? '<button class="btn sm" data-bact="qredit">🔳 QR 고치기</button>' : '<button class="btn sm" data-bact="swap">사진 바꾸기</button>'}<button class="btn sm danger" data-bact="delimg">🗑 ${I.qr ? 'QR' : '사진'} 빼기</button></div></div></div>`; }
        return `<div class="be-b st-${b.st}" data-i="${i}"><select class="be-st" data-i="${i}" title="이 단락 모양">${ED_STY.map(k => `<option value="${k}" ${b.st === k ? 'selected' : ''}>${PS_NAME[k]}</option>`).join('')}</select><div class="be-t" contenteditable="true" spellcheck="false" data-i="${i}" style="${css(b.st)}">${inlineHTML(b.t) || '<br>'}</div></div>`;
      };
      const tEl = i => dl.querySelector(`.be-t[data-i="${i}"]`);
      const render = (fi, off) => {
        const list = dl.querySelector('#beList'); if (!list) return;
        list.innerHTML = blocks.length ? blocks.map(blockHTML).join('') : `<div class="be-empty"><b>아직 원고가 없어요</b><p>워드·한글에서 복사해 여기에 붙여 넣거나(Ctrl+V), 아래에서 고르세요.</p><div class="row" style="gap:8px;justify-content:center"><button class="btn primary" data-bact="import">📂 워드·한글·글 파일 가져오기</button><button class="btn" data-bact="sample">📖 보기 원고로 시작</button><button class="btn" data-bact="first">✍ 빈 칸에 바로 쓰기</button></div></div>`;
        if (fi != null && blocks[fi]) { const t = tEl(fi); if (t) setCaret(t, off == null ? 0 : off); else { const b = list.querySelector(`[data-i="${fi}"]`), td = b && b.querySelector('.be-td'); focusI = fi; if (td) { td.focus(); td.select(); td.scrollIntoView({ block: 'center' }); } else if (b) b.scrollIntoView({ block: 'center' }); } } /* 표는 첫 칸에 커서 */
        outline(); toolbarState();
      };
      const toolbarState = () => { const b = blocks[focusI]; dl.querySelectorAll('[data-stl]').forEach(x => x.classList.toggle('on', !!b && x.dataset.stl === b.st)); };
      const outline = () => { const ol = dl.querySelector('#beOutline'); if (!ol) return; const hs = blocks.map((b, i) => [b, i]).filter(([b]) => b.st === 'part' || b.st === 'h1' || b.st === 'h2'); ol.innerHTML = hs.length ? hs.map(([b, i]) => `<button class="st-ol ${b.st}" data-goi="${i}">${esc(String(b.t || '(제목 없음)').replace(/\*\*/g, ''))}</button>`).join('') : '<span class="hint">장 제목이 없어요 — 단락 모양에서 「장 제목」을 고르세요</span>'; const ch = blocks.reduce((a, b) => a + String(b.t || '').length, 0); dl.querySelector('#beCount').textContent = `단락 ${blocks.filter(b => b.t != null).length}개 · ${ch.toLocaleString()}자 · 사진 ${blocks.filter(b => b.st === 'img').length}장 · 장 ${blocks.filter(b => b.st === 'h1').length}개`; };
      const lineOf = i => { let ln = 0; for (let j = 0; j < Math.min(i, blocks.length); j++) { const b = blocks[j]; ln += b.st === 'table' ? b.rows.length + (b.head ? 1 : 0) + (blocks[j - 1] && blocks[j - 1].st === 'table' ? 1 : 0) : 1; } return ln + (blocks[i] && blocks[i].st === 'table' && blocks[i - 1] && blocks[i - 1].st === 'table' ? 1 : 0); }; /* 블록 번호 → 원고 줄 번호 (표는 여러 줄) */
      let pvT = 0; const preview = () => { clearTimeout(pvT); pvT = setTimeout(() => { const box = dl.querySelector('#bePv'); if (!box) return; const L = lineOf(focusI); let best = -1; A.doc.pages.forEach(p => p.els.forEach(e => { if (e.flowLine != null && e.flowLine <= L && e.flowLine > best && (e.flowFrame === 'body' || e.flowImg)) best = e.flowLine; }));
        const pi = A.doc.pages.findIndex(p => p.els.some(e => e.flowLine === best && (e.flowFrame === 'body' || e.flowImg))); if (pi < 0) { box.innerHTML = '<p class="hint">쪽을 다시 짜면 여기에 보여요</p>'; return; }
        const n = A.bookNum(pi), two = pvTwo() && A.doc.pages.length > 1; dl.querySelector('#bePvN').textContent = `${n == null ? pi + 1 : n}쪽`;
        let idx = [pi]; if (two && pi > 0) { const l = A.isRightPage(pi) ? pi - 1 : pi, r = l + 1; idx = [l, r].filter(i => i > 0 && i < A.doc.pages.length); } /* 2쪽: 펼침면(왼쪽·오른쪽 쪽)으로 — 1쪽(표지)은 혼자 */
        box.innerHTML = `<div class="pvb${idx.length > 1 ? ' two' : ''}" data-w="${A.doc.w}" data-h="${A.doc.h}" data-n="${idx.length}">${idx.map(i => A.sheetHTML(A.doc.pages[i], 'thumb')).join('')}</div>`; A.fitBoxes(box, '.pvb', Math.min(560, box.clientHeight || 480)); box.dataset.pi = pi;
        dl.querySelectorAll('[data-pvm]').forEach(b => b.classList.toggle('on', (b.dataset.pvm === '2') === pvTwo())); }, 120); };
      const pvTwo = () => { try { return localStorage.getItem('naracal-bk-pv2') === '2'; } catch (e) { return false; } };
      const splitAt = (i) => { const el = tEl(i), sel = window.getSelection(); if (!el || !sel.rangeCount) return; const r = sel.getRangeAt(0); r.deleteContents(); const tail = document.createRange(); tail.setStart(r.startContainer, r.startOffset); tail.setEnd(el, el.childNodes.length); const tmp = document.createElement('div'); tmp.appendChild(tail.extractContents()); const after = htmlToInline(tmp).trim(), b = blocks[i]; b.t = htmlToInline(el).trim();
        if (/^h\d$/.test(b.st) && !b.t && after) { b.t = after; blocks.splice(i, 0, { st: 'body', t: '' }); focusI = i; changed(true); render(i, 0); return; }  /* 11/26 편집 조: 제목 맨 앞에서 Enter = 위에 빈 본문 단락 (제목은 그대로 — 워드·인디자인처럼) */
        const nst = /^h\d$/.test(b.st) && !after ? 'body' : b.st; blocks.splice(i + 1, 0, { st: nst, t: after }); focusI = i + 1; changed(true); render(i + 1, 0); };  /* 끝에서 Enter면 다음은 본문, 가운데서 나누면 둘 다 같은 스타일 */
      const mergeUp = (i) => { const p = blocks[i - 1], b = blocks[i]; if (!p || p.t == null) { if (p && p.st === 'break') { blocks.splice(i - 1, 1); focusI = i - 1; changed(true); render(i - 1, 0); } return; } const off = visLen(p.t); p.t = (p.t || '') + (b.t || ''); blocks.splice(i, 1); focusI = i - 1; changed(true); render(i - 1, off); };
      const setSt = (i, st) => { const b = blocks[i]; if (!b || b.t == null) return; b.st = st; changed(true); const el = tEl(i), off = el ? caretOffset(el) : 0; render(i, off); };
      const insertAfter = (i, items) => { blocks.splice(i + 1, 0, ...items); changed(true); render(i + items.length, 0); };
      const undoRedo = (dir) => { clearTimeout(snapT); snap(); const k = hptr + dir; if (k < 0 || k >= hist.length) return; hptr = k; blocks = JSON.parse(hist[hptr]); clearTimeout(saveT); saveT = setTimeout(persist, 50); setStatus('wait'); clearTimeout(flowT); flowT = setTimeout(async () => { persist(); setStatus('busy'); const r = await flow({ quiet: true }); setStatus('ok', r ? `본문 ${r.pages.length}쪽` : ''); preview(); }, 1200); render(Math.min(focusI, blocks.length - 1), 0); };
      const photoFiles = async (files, at) => { const ids = await addPhotoFiles(files); if (!ids.length) { A.toast('사진 파일(JPG·PNG·WEBP)을 골라 주세요', true); return; } const i = at == null ? focusI : at; insertAfter(Math.min(i, blocks.length - 1), ids.map(x => ({ st: 'img', cap: x.name, ref: x.id }))); A.toast(`사진 ${ids.length}장을 넣었어요 — 사진 설명 칸의 글이 사진 아래에 나옵니다`); };
      const pickPhotos = (at) => { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true; inp.onchange = () => photoFiles([...inp.files], at); inp.click(); };
      const done = async () => { clearTimeout(flowT); clearTimeout(saveT); if (mode === 'view') persist(); else { const ta = dl.querySelector('#stText'); if (ta && ta.value !== d.bstory.md) { d.bstory.md = ta.value; A.markDirty(); } } dl.close(); if (stale()) await flow(); else A.commit(); /* 되돌리기 기록·자동 저장 */ };
      const draw = () => {
        dl.innerHTML = `<div class="dhead"><h2>✍ 원고 쓰기·고치기</h2><div class="seg st-mode"><button data-mode="view" aria-pressed="${mode === 'view'}">보기 모드</button><button data-mode="code" aria-pressed="${mode === 'code'}">기호 모드 (고급)</button></div><span style="flex:1"></span><button class="btn primary sm" data-bact="done" title="원고를 저장하고 닫습니다 (Esc·Ctrl+S도 같음)">✔ 완료 (저장)</button></div>
        <div class="dbody st-ed2">
          <div class="st-bar">${ED_STY.map(k => `<button class="btn sm" data-stl="${k}" title="지금 단락을 ${PS_NAME[k]}(으)로${k === 'h1' ? ' (Ctrl+1)' : k === 'h2' ? ' (Ctrl+2)' : k === 'h3' ? ' (Ctrl+3)' : k === 'body' ? ' (Ctrl+0)' : ''}">${PS_NAME[k]}</button>`).join('')}<span class="st-sep"></span><button class="btn sm" data-sti="bold" title="고른 글자를 굵게 (Ctrl+B)"><b>굵게</b></button><button class="btn sm" data-sti="hl" title="고른 글자를 강조색으로 (장 제목 색 · Ctrl+E) — 글자 스타일"><b style="color:#1E2B5A">강조</b></button><button class="btn sm" data-sti="u" title="고른 글자에 밑줄 (Ctrl+U)"><u>밑줄</u></button><button class="btn sm" data-sti="break" title="여기서 다음 쪽으로 (Ctrl+Enter)">쪽 나눔</button><button class="btn sm" data-bact="fn" title="글자 뒤에 각주 넣기 — 그 쪽 아래에 작은 글로 들어가고, 번호는 장마다 1부터 (기호: [^각주 글])">¹ 각주</button><button class="btn sm" data-bact="ix" title="고른 낱말을 책 끝 「찾아보기」에 넣기 — 쪽 번호가 저절로 붙음 (기호: {{낱말}})">🔍 찾아보기</button><span class="st-sep"></span><button class="btn sm" data-bact="photo" title="지금 단락 아래에 사진 넣기 (Ctrl+Shift+P) — 사진 파일을 원고에 끌어 놓아도 돼요">🖼 사진 넣기</button><button class="btn sm" data-bact="table" title="지금 단락 아래에 표 넣기 — 띠별 수련 기간·준비물·시간표">▦ 표 넣기</button><button class="btn sm" data-bact="qr" title="지금 단락 아래에 QR 코드 넣기 — 품새 영상·밴드·신청서 주소 (사진처럼 글과 함께 흐름)">🔳 QR 넣기</button><button class="btn sm" data-bact="import" title="워드(docx)·한글에서 저장한 txt·md 원고 가져오기">📂 파일 가져오기</button><button class="btn sm" data-bact="keys" title="단축키">⌨</button></div>
          <div class="st-main">
            ${mode === 'view' ? '<div class="be" id="beList"></div>' : `<textarea id="stText" spellcheck="false">${esc(d.bstory.md)}</textarea>`}
            <div class="st-side2">${mode === 'view' ? '' : `<div class="st-legend"><b>줄 앞 기호</b><code>[부] 제목</code> 부 나눔 쪽<code># 제목</code> 장<code>## 제목</code> 절<code>### 제목</code> 소제목<code>&gt; 글</code> 인용<code>- 글</code> 목록<code>[가운데]</code> <code>[작은글]</code> <code>[도움말]</code> <code>[주의]</code> <code>[글쓴이]</code><code>[쪽 나눔]</code> 다음 쪽으로<code>| 칸 | 칸 |</code> 표 (둘째 줄에 <code>|---|---|</code>이면 첫 줄은 머리줄, <code>|:---:|</code> 가운데)<code>**글**</code> 굵게<code>==글==</code> 강조색<code>__글__</code> 밑줄<code>[^각주 글]</code> 각주 (쪽 아래)<code>{{낱말}}</code> 찾아보기에 넣기 (<code>{{보이는 말|찾아보기 말}}</code>)<code>| 글 | &lt; |</code> 왼쪽 칸과 합치기 · <code>| ^ |</code> 위 칸과 합치기<code>{번호없음}</code> 장·부 번호 빼기</div>`}<div class="be-pvh">이 단락이 들어간 쪽 <b id="bePvN"></b><span class="be-pvm" title="미리보기 보기 방식"><button type="button" data-pvm="1" title="한 쪽만 크게">1쪽</button><button type="button" data-pvm="2" title="펼침면 — 왼쪽·오른쪽 쪽을 함께 (책을 펼친 모양)">2쪽</button></span></div><div class="be-pv" id="bePv"></div><b style="margin-top:8px">차례 (누르면 그 장으로)</b><div id="beOutline"></div><div class="hint" id="beCount"></div></div>
          </div>
          <div class="st-foot"><span id="beStat"></span><span style="flex:1"></span><span class="hint">Esc · Ctrl+S = 저장하고 닫기</span><button class="btn primary" data-bact="done" title="원고를 저장하고 닫습니다 (Esc·Ctrl+S도 같음)">✔ 완료 (저장)</button></div></div>`;
        if (mode === 'view') render(focusI, 0); else { const ta = dl.querySelector('#stText'); ta.oninput = () => { d.bstory.md = ta.value; A.markDirty(); blocks = mdToBlocks(ta.value); changed(false); }; outline(); }
        setStatus(stale() ? 'wait' : 'ok'); preview();
      };
      /* 원고 칸 안의 입력 */
      dl.oninput = e => { const t = e.target; if (t.classList.contains('be-td')) { const b = blocks[Number(t.dataset.i)], r = Number(t.dataset.r), c = Number(t.dataset.c); if (!b || !b.rows[r]) return; while (b.rows[r].length <= c) b.rows[r].push(''); b.rows[r][c] = t.value.replace(/\|/g, '/'); changed(false); return; } if (t.classList.contains('be-t')) { const i = Number(t.dataset.i); blocks[i].t = htmlToInline(t); changed(false); } else if (t.classList.contains('be-cap')) { const b = blocks[Number(t.dataset.i)]; if (b.row && t.dataset.j != null) { b.caps[Number(t.dataset.j)] = t.value; b.cap = b.caps[0]; } else b.cap = t.value; changed(false); } };
      dl.onchange = e => { const t = e.target; if (t.dataset.tbal) { const [bi2, c] = t.dataset.tbal.split(':').map(Number), b = blocks[bi2]; if (b) { b.al = b.al || []; b.al[c] = t.value; changed(true); render(bi2); } return; } if (t.dataset.tbhead != null) { const b = blocks[Number(t.dataset.tbhead)]; if (b) { b.head = t.checked; changed(true); render(Number(t.dataset.tbhead)); } return; } if (t.classList.contains('be-st')) { setSt(Number(t.dataset.i), t.value); focusI = Number(t.dataset.i); } };
      dl.addEventListener('mousedown', e => { if (e.target.closest && e.target.closest('[data-bact="fn"],[data-bact="ix"]')) e.preventDefault(); }); /* 단추를 눌러도 글 칸의 커서·고른 글이 그대로 */
      dl.addEventListener('focusin', e => { if (e.target.classList && e.target.classList.contains('be-td')) tdSel = { i: Number(e.target.dataset.i), r: Number(e.target.dataset.r), c: Number(e.target.dataset.c) }; const b = e.target.closest && e.target.closest('[data-i]'); if (b && b.dataset.i != null && dl.contains(b)) { const i = Number(b.dataset.i); if (i !== focusI) { focusI = i; toolbarState(); preview(); } } });
      dl.onkeydown = e => {
        const mod = e.ctrlKey || e.metaKey, k = e.key;
        if (mod && (k === 's' || k === 'S')) { e.preventDefault(); done(); return; }
        if (mode !== 'view') return;
        if (mod && !e.shiftKey && (k === 'z' || k === 'Z')) { e.preventDefault(); undoRedo(-1); return; }
        if (mod && ((e.shiftKey && (k === 'z' || k === 'Z')) || k === 'y' || k === 'Y')) { e.preventDefault(); undoRedo(1); return; }
        if (mod && e.shiftKey && (k === 'p' || k === 'P')) { e.preventDefault(); pickPhotos(); return; }
        if (mod && ['1', '2', '3', '0'].includes(k)) { e.preventDefault(); setSt(focusI, { 1: 'h1', 2: 'h2', 3: 'h3', 0: 'body' }[k]); return; }
        const t = e.target;
        if (t.classList && t.classList.contains('be-td') && k === 'Enter' && !e.isComposing) { e.preventDefault(); const i = Number(t.dataset.i), r = Number(t.dataset.r), c = Number(t.dataset.c), b = blocks[i]; if (r === b.rows.length - 1) { snap(); b.rows.push(Array(Math.max(1, ...b.rows.map(x => x.length))).fill('')); changed(true); render(i); } setTimeout(() => { const nx = dl.querySelector(`.be-td[data-i="${i}"][data-r="${r + 1}"][data-c="0"]`); if (nx) nx.focus(); }, 0); return; } /* Enter: 다음 줄 첫 칸 (맨 끝 줄이면 줄을 늘림) */
        if (!t.classList || !t.classList.contains('be-t')) return; const i = Number(t.dataset.i);
        if (mod && (k === 'b' || k === 'B')) { e.preventDefault(); document.execCommand('bold'); blocks[i].t = htmlToInline(t); changed(true); return; }
        if (mod && (k === 'u' || k === 'U' || k === 'e' || k === 'E')) { e.preventDefault(); stWrap(t, /[uU]/.test(k) ? 'u' : 'hl'); blocks[i].t = htmlToInline(t); changed(true); return; }
        if (mod && k === 'Enter') { e.preventDefault(); insertAfter(i, [{ st: 'break' }]); return; }
        if (k === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); snap(); splitAt(i); return; }
        if (k === 'Enter' && e.shiftKey) { e.preventDefault(); return; } /* 한 단락 안 줄바꿈은 쓰지 않음 */
        const sel = window.getSelection(), collapsed = sel.rangeCount && sel.getRangeAt(0).collapsed, off = collapsed ? caretOffset(t) : -1, len = t.textContent.length;
        if (k === 'Backspace' && collapsed && off === 0 && i > 0 && !e.isComposing) { e.preventDefault(); snap(); mergeUp(i); return; }
        if (k === 'Delete' && collapsed && off === len && blocks[i + 1] && blocks[i + 1].t != null) { e.preventDefault(); snap(); mergeUp(i + 1); setCaret(tEl(i), len); return; }
        if (k === 'ArrowUp' && collapsed && off === 0) { for (let j = i - 1; j >= 0; j--) if (tEl(j)) { e.preventDefault(); setCaret(tEl(j), tEl(j).textContent.length); return; } }
        if (k === 'ArrowDown' && collapsed && off === len) { for (let j = i + 1; j < blocks.length; j++) if (tEl(j)) { e.preventDefault(); setCaret(tEl(j), 0); return; } }
      };
      dl.addEventListener('paste', e => { if (mode !== 'view') return; const t = e.target.closest && e.target.closest('.be-t'); const cd = e.clipboardData; if (!cd) return; const imgs = [...cd.files].filter(f => /^image\//.test(f.type)); if (imgs.length) { e.preventDefault(); photoFiles(imgs, t ? Number(t.dataset.i) : focusI); return; } if (!t) return;
        const h = cd.getData('text/html'), bim = d.bimgs || (d.bimgs = {}), md = h ? htmlToMd(h, s => { const id = 'p' + A.uid().slice(0, 6); bim[id] = { src: A.addAsset(s), wp: 100 }; return id; }) : cd.getData('text/plain'); const nb = mdToBlocks(md); e.preventDefault(); if (!nb.length) return;
        snap(); if (nb.length === 1 && nb[0].t != null) { document.execCommand('insertHTML', false, inlineHTML(nb[0].t)); blocks[Number(t.dataset.i)].t = htmlToInline(t); changed(true); return; }
        const i = Number(t.dataset.i); splitAt(i); const cur = blocks[i]; if (nb[0].t != null && cur.t != null) { cur.t = (cur.t || '') + nb[0].t; if (!cur.t.trim() || cur.st === 'body') cur.st = nb[0].st; nb.shift(); } const last = blocks[i + 1]; blocks.splice(i + 1, 0, ...nb); if (last && !String(last.t || '').trim()) blocks.splice(i + 1 + nb.length, 1); changed(true); render(Math.min(i + nb.length, blocks.length - 1), 0); A.toast(`단락 ${nb.length + 1}개를 붙여 넣었어요 (제목·굵게·사진은 모양을 살려서)`); }, true);
      dl.addEventListener('dblclick', async e => { if (mode !== 'view') return; const c = e.target.closest && e.target.closest('.be-fn[data-raw], .be-ix[data-raw]'); if (!c) return; const t = c.closest('.be-t'); if (!t) return; e.preventDefault();
        const fn = c.classList.contains('be-fn'), raw = c.dataset.raw, cur0 = fn ? raw.slice(2, -1) : raw.slice(2, -2);
        const v = await askText(fn ? '¹ 각주 고치기' : '🔎 찾아보기 낱말 고치기', fn ? '각주 글 — 비우면 각주를 뺍니다' : '낱말 — 「보이는 말|찾아보기 말」로 쓰면 찾아보기에는 뒤 말로 · 비우면 뺍니다', '', cur0); if (v == null) return;
        snap(); const nv = String(v).trim(); if (!nv) c.remove(); else { const tmp = document.createElement('span'); tmp.innerHTML = inlineHTML(fn ? `[^${nv.replace(/\]/g, '')}]` : `{{${nv.replace(/[{}]/g, '')}}}`); c.replaceWith(...tmp.childNodes); }
        blocks[Number(t.dataset.i)].t = htmlToInline(t); changed(true); });
      dl.addEventListener('dragover', e => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
      dl.addEventListener('drop', e => { const fs = [...(e.dataTransfer ? e.dataTransfer.files : [])].filter(f => /^image\//.test(f.type)); if (!fs.length) return; e.preventDefault(); const b = e.target.closest && e.target.closest('.be-b'); photoFiles(fs, b ? Number(b.dataset.i) : blocks.length - 1); });
      dl.onclick = async e => {
        const md_ = e.target.closest('[data-mode]'); if (md_) { if (mode === 'view') persist(); else { const ta = dl.querySelector('#stText'); if (ta) { d.bstory.md = ta.value; blocks = mdToBlocks(ta.value); } } mode = md_.dataset.mode; try { localStorage.setItem('naracal-bk-edmode', mode); } catch (er) {} draw(); return; }
        const s = e.target.closest('[data-stl]'); if (s) { if (mode === 'view') setSt(focusI, s.dataset.stl); else { const ta = dl.querySelector('#stText'), v = ta.value, a = v.lastIndexOf('\n', ta.selectionStart - 1) + 1; let b2 = v.indexOf('\n', ta.selectionEnd); if (b2 < 0) b2 = v.length; const lines = v.slice(a, b2).split('\n').map(l => { const t = l.replace(/^\s*(#{1,3}\s*|>\s?|[-*•·]\s+|\[가운데\]\s*|\[작은\s?글\]\s*)/, ''); return t && !/^!\[/.test(t) ? (PS_MARK[s.dataset.stl] || '') + t : l; }).join('\n'); ta.focus(); ta.setSelectionRange(a, b2); document.execCommand('insertText', false, lines); } return; }
        const it = e.target.closest('[data-sti]'); if (it) { const sk = it.dataset.sti, wrap = { bold: '**', hl: '==', u: '__' }[sk]; if (mode === 'view') { const t = tEl(focusI); if (wrap) { if (t) { stWrap(t, sk); blocks[focusI].t = htmlToInline(t); changed(true); } } else insertAfter(focusI, [{ st: 'break' }]); } else { const ta = dl.querySelector('#stText'); ta.focus(); if (wrap) { const a = ta.selectionStart, b2 = ta.selectionEnd; if (b2 > a) document.execCommand('insertText', false, `${wrap}${ta.value.slice(a, b2)}${wrap}`); } else { const a = ta.value.lastIndexOf('\n', ta.selectionStart - 1) + 1; ta.setSelectionRange(a, a); document.execCommand('insertText', false, '[쪽 나눔]\n'); } } return; }
        const pvm = e.target.closest('[data-pvm]'); if (pvm) { try { localStorage.setItem('naracal-bk-pv2', pvm.dataset.pvm); } catch (er) {} preview(); return; }
        const go = e.target.closest('[data-goi]'); if (go) { const i = Number(go.dataset.goi); focusI = i; if (mode === 'view') { const t = tEl(i); if (t) { t.scrollIntoView({ block: 'center' }); setCaret(t, 0); } } preview(); return; }
        const pv = e.target.closest('#bePv .pvb'); if (pv) { const pi = Number(dl.querySelector('#bePv').dataset.pi); await done(); A.goto(pi); return; }
        const bwg = e.target.closest('[data-bwgap]'); if (bwg) { const i = Number(bwg.closest('.be-b').dataset.i), I = (d.bimgs || {})[blocks[i].ref]; if (I) { snap(); I.wrapGap = Number(bwg.dataset.bwgap); } changed(true); render(i); return; }
        const bwr = e.target.closest('[data-bwrap]'); if (bwr) { const i = Number(bwr.closest('.be-b').dataset.i), I = (d.bimgs || {})[blocks[i].ref]; if (I) { snap(); I.wrap = bwr.dataset.bwrap || undefined; if (I.wrap && (I.wp || 100) > 55) { I.wp = 45; A.toast('글이 옆으로 흐르게 사진을 작게(45%) 맞췄어요 — 크기는 바로 위에서 바꿀 수 있어요'); } } changed(true); render(i); return; }
        const bw = e.target.closest('[data-bw]'); if (bw) { const i = Number(bw.closest('.be-b').dataset.i), I = (d.bimgs || {})[blocks[i].ref]; if (I) { I.wp = Number(bw.dataset.bw); delete I.ar_user; } snap(); changed(true); render(i); return; }
        const ac = e.target.closest('[data-bact]'); if (!ac) return; const a = ac.dataset.bact, bi = ac.closest('.be-b') ? Number(ac.closest('.be-b').dataset.i) : focusI;
        if (a === 'done') { done(); return; }
        if (a === 'fn' || a === 'ix') { /* 각주 · 찾아보기 */
          if (mode !== 'view') { const ta = dl.querySelector('#stText'), a0 = ta.selectionStart, b0 = ta.selectionEnd;
            if (a === 'fn') { askText('¹ 각주 넣기', '각주에 쓸 글 — 그 쪽 아래에 작은 글로 들어갑니다', '예: 국기원 「태권도 교본」(2020), 45쪽.').then(v => { if (!v || !v.trim()) return; ta.focus(); ta.setSelectionRange(b0, b0); document.execCommand('insertText', false, `[^${v.trim().replace(/[[\]]/g, '')}]`); }); }
            else { const w = ta.value.slice(a0, b0).trim(); if (!w || /[\n{}]/.test(w)) { A.toast('찾아보기에 넣을 낱말을 먼저 끌어서 고르세요'); return; } ta.focus(); ta.setSelectionRange(a0, b0); document.execCommand('insertText', false, `{{${w}}}`); } return; }
          const t = tEl(focusI); if (!t) { A.toast('글 단락을 먼저 눌러 주세요'); return; }
          const sel = window.getSelection(), inT = sel.rangeCount && t.contains(sel.getRangeAt(0).startContainer), saved = inT ? sel.getRangeAt(0).cloneRange() : null;
          if (a === 'ix') { const w = saved ? saved.toString().trim() : ''; if (!w || /[\n{}]/.test(w)) { A.toast('찾아보기에 넣을 낱말을 먼저 끌어서 고르세요 (예: 앞차기)'); return; } snap(); t.focus(); sel.removeAllRanges(); sel.addRange(saved); document.execCommand('insertText', false, `{{${w}}}`); }
          else { askText('¹ 각주 넣기', '각주에 쓸 글 — 그 쪽 아래에 작은 글로 들어갑니다', '예: 국기원 「태권도 교본」(2020), 45쪽.').then(v => { if (!v || !v.trim()) { t.focus(); return; } snap(); t.focus(); if (saved) { saved.collapse(false); sel.removeAllRanges(); sel.addRange(saved); } else setCaret(t, t.textContent.length); document.execCommand('insertText', false, `[^${v.trim().replace(/[[\]]/g, '')}]`); }); }
          const off = caretOffset(t); blocks[focusI].t = htmlToInline(t); changed(true); render(focusI, off); A.toast(a === 'fn' ? '각주를 넣었어요 — 쪽 아래에 번호와 함께 나옵니다' : '찾아보기에 넣었어요 — 책 끝 「찾아보기」 쪽에 쪽 번호와 함께 나옵니다'); return; }
        if (['mgR', 'mgD', 'mgX'].includes(a)) { const b = blocks[bi]; if (!b || b.st !== 'table') return; const T = tdSel && tdSel.i === bi ? tdSel : null; if (!T) { A.toast('먼저 합칠 칸을 한 번 눌러 주세요'); return; }
          const n = Math.max(1, ...b.rows.map(r => r.length)); b.rows.forEach(r => { while (r.length < n) r.push(''); }); let r = Math.min(T.r, b.rows.length - 1), c = Math.min(T.c, n - 1);
          for (let g = 0; g < 100 && ((c > 0 && b.rows[r][c] === '<') || (r > 0 && b.rows[r][c] === '^')); g++) { if (c > 0 && b.rows[r][c] === '<') c--; else r--; } /* 합친 칸 안을 눌렀으면 그 묶음의 첫 칸으로 */
          const W = () => { let k = c + 1; while (k < n && b.rows[r][k] === '<') k++; return k - c; }, Hh = () => { let k = r + 1; while (k < b.rows.length && b.rows[k][c] === '^') k++; return k - r; }, w = W(), h = Hh();
          const take = (rr, cc) => { const v = String(b.rows[rr][cc] || '').trim(); if (v && v !== '<' && v !== '^') b.rows[r][c] = (String(b.rows[r][c] || '').trim() + ' ' + v).trim(); };
          if (a === 'mgR') { const cc = c + w; if (cc >= n) { A.toast('오른쪽에 합칠 칸이 없어요 — 「+ 칸」으로 칸을 더하세요'); return; } snap(); for (let k = 0; k < h; k++) { take(r + k, cc); b.rows[r + k][cc] = '<'; } }
          if (a === 'mgD') { const rr = r + h; if (b.head && r === 0) { A.toast('머리줄은 아래 칸과 합치지 않아요 — 머리줄을 끄거나 아래 줄끼리 합쳐 주세요'); return; } if (rr >= b.rows.length) { A.toast('아래에 합칠 칸이 없어요 — 「+ 줄」로 줄을 더하세요'); return; } snap(); for (let j = 0; j < w; j++) { take(rr, c + j); b.rows[rr][c + j] = j ? '<' : '^'; } }
          if (a === 'mgX') { if (w === 1 && h === 1) { A.toast('이 칸은 합쳐져 있지 않아요'); return; } snap(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x || y) b.rows[r + y][c + x] = ''; }
          changed(true); render(bi); setTimeout(() => { const el = dl.querySelector(`.be-td[data-i="${bi}"][data-r="${r}"][data-c="${c}"]`); if (el) el.focus(); }, 0); return; }
        if (a === 'photo') { pickPhotos(); return; }
        if (a === 'table') { snap(); insertAfter(Math.min(focusI, blocks.length - 1), [{ st: 'table', head: true, rows: [['항목', '내용'], ['', ''], ['', '']] }]); return; }
        if (['tr+', 'tc+', 'tr-', 'tc-', 'deltbl'].includes(a)) { const b = blocks[bi]; if (!b || b.st !== 'table') return; snap(); const n = Math.max(1, ...b.rows.map(r => r.length));
          if (a === 'tr+') b.rows.push(Array(n).fill('')); if (a === 'tc+') b.rows.forEach(r => { while (r.length < n) r.push(''); r.push(''); });
          if (a === 'tr-' && b.rows.length > 1) b.rows.pop(); if (a === 'tc-' && n > 1) b.rows.forEach(r => { r.length = Math.min(r.length, n - 1); });
          if (a === 'deltbl') { if (b.rows.some(r => r.some(c => String(c || '').trim())) && !window.confirm('표를 통째로 뺄까요? (되돌리기: Ctrl+Z)')) return; blocks.splice(bi, 1); changed(true); render(Math.max(0, bi - 1), 0); return; }
          changed(true); render(bi); return; }
        if (a === 'qr') { const at = focusI; A.openQr(null, { where: '원고에', onMake: (ref, qr) => { const bim = d.bimgs || (d.bimgs = {}), id = 'q' + A.uid().slice(0, 6), colW = (frameRects(0)[0] || { w: 120 }).w; bim[id] = { src: ref, wp: Math.max(12, Math.min(60, Math.round(25 / colW * 100))), ar: 1, qr, ed: { qr }, name: 'QR' }; snap(); insertAfter(Math.min(at, blocks.length - 1), [{ st: 'img', ref: id, cap: qrCap(qr.text) }]); A.toast('QR을 넣었습니다 — 가로세로 약 25mm, 설명은 고쳐 쓸 수 있어요'); } }); return; }
        if (a === 'keys') { A.toast('단축키 — Ctrl+1 장 제목 · Ctrl+2 절 제목 · Ctrl+3 소제목 · Ctrl+0 본문 · Ctrl+B 굵게 · Enter 새 단락 · Ctrl+Enter 쪽 나눔 · Ctrl+Shift+P 사진 넣기 · Ctrl+Z 되돌리기 · Ctrl+S·Esc 완료'); return; }
        if (a === 'import') { importFile(md2 => { const nb = mdToBlocks(md2); if (blocks.length && !window.confirm(`가져온 원고(단락 ${nb.length}개)를 지금 원고 끝에 붙일까요?\n(취소를 누르면 지금 원고를 가져온 원고로 바꿉니다)`)) blocks = nb; else blocks = blocks.concat(nb); changed(true); if (mode === 'view') render(0, 0); else draw(); }); return; }
        if (a === 'sample') { blocks = mdToBlocks(SAMPLE(B_().title || d.name)); changed(true); render(0, 0); return; }
        if (a === 'first') { blocks = [{ st: 'h1', t: '' }]; changed(true); render(0, 0); return; }
        if (a === 'delbr') { blocks.splice(bi, 1); changed(true); render(Math.max(0, bi - 1)); return; }
        if (a === 'row') { const b = blocks[bi], nx = blocks[bi + 1]; if (!nx || nx.st !== 'img') return; const refs = [b.ref].concat(nx.row ? nx.refs : [nx.ref]), caps = [b.cap || ''].concat(nx.row ? nx.caps : [nx.cap || '']); blocks.splice(bi, 2, { st: 'img', row: true, refs, caps, ref: refs[0], cap: caps[0] }); snap(); changed(true); render(bi); A.toast(`사진 ${refs.length}장을 한 줄에 나란히 놓았습니다`); return; }
        if (a === 'unrow') { const b = blocks[bi]; blocks.splice(bi, 1, ...b.refs.map((r, j) => ({ st: 'img', ref: r, cap: b.caps[j] || '' }))); snap(); changed(true); render(bi); return; }
        if (a === 'delimg') { const b = blocks[bi]; if (!window.confirm(`이 사진을 책에서 뺄까요?${b.cap ? `\n사진 설명 「${b.cap}」도 함께 빠져요.` : ''}\n(Ctrl+Z로 되돌릴 수 있어요)`)) return; blocks.splice(bi, 1); changed(true); render(Math.max(0, bi - 1)); return; }
        if (a === 'qredit') { const I = d.bimgs[blocks[bi].ref]; if (!I) return; A.openQr({ id: '', qr: (I.ed && I.ed.qr) || I.qr }, { where: '원고', onMake: (ref, qr) => { snap(); const old = I.qr && I.qr.text; I.src = ref; I.qr = qr; I.ed = Object.assign(I.ed || {}, { qr }); delete I.ed.src; if (!blocks[bi].cap || blocks[bi].cap === qrCap(old)) blocks[bi].cap = qrCap(qr.text); changed(true); render(bi); } }); return; }
        if (a === 'swap') { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.onchange = async () => { const f = inp.files[0]; if (!f) return; const ids = await addPhotoFiles([f]); if (!ids.length) return; const I = d.bimgs[blocks[bi].ref], N = d.bimgs[ids[0].id]; I.src = N.src; delete I.ar; if (I.ed) delete I.ed.src; delete d.bimgs[ids[0].id]; changed(true); render(bi); }; inp.click(); return; }
      };
      dl.oncancel = e => { e.preventDefault(); done(); }; /* Esc = 완료 (고친 내용을 저장하고 쪽을 다시 짬) */
      snap(); draw(); dl.showModal(); if (mode === 'view' && blocks[focusI]) requestAnimationFrame(() => { const t = tEl(focusI); if (t) { setCaret(t, 0); t.scrollIntoView({ block: 'center' }); } else { const b = dl.querySelector(`#beList [data-i="${focusI}"]`); if (b) b.scrollIntoView({ block: 'center' }); } }); /* 쪽·점검에서 연 자리로 바로 */
    }
    function gotoLine(ta, ln) { const ls = ta.value.split('\n'); let a = 0; for (let i = 0; i < Math.min(ln, ls.length); i++) a += ls[i].length + 1; ta.focus(); ta.setSelectionRange(a, a + (ls[ln] || '').length); const lh = parseFloat(getComputedStyle(ta).lineHeight) || 22; ta.scrollTop = Math.max(0, ln * lh - ta.clientHeight / 3); }
    /* 워드·한글·웹에서 붙여 넣은 HTML → 원고 기호 */
    function htmlToMd(html, onImg) {
      const doc_ = new DOMParser().parseFromString(html, 'text/html'), out = [];
      const inl = n => { let s = ''; n.childNodes.forEach(c => { if (c.nodeType === 3) s += c.nodeValue.replace(/\s+/g, ' '); else if (c.nodeType === 1) { const t = c.tagName; if (t === 'BR') s += '\n'; else if (t === 'B' || t === 'STRONG' || (c.style && (c.style.fontWeight === 'bold' || Number(c.style.fontWeight) >= 600))) { const x = inl(c).trim(); s += x ? `**${x}**` : ''; } else s += inl(c); } }); return s; };
      const walk = n => n.childNodes.forEach(c => { if (c.nodeType !== 1) { const t = (c.nodeValue || '').trim(); if (t) out.push(t); return; } const t = c.tagName, txt = () => inl(c).replace(/\*\*\s*\*\*/g, '').trim();
        if (/^H1$/.test(t)) out.push('# ' + txt().replace(/\*\*/g, '')); else if (/^H2$/.test(t)) out.push('## ' + txt().replace(/\*\*/g, '')); else if (/^H[3-6]$/.test(t)) out.push('### ' + txt().replace(/\*\*/g, ''));
        else if (t === 'LI') out.push('- ' + txt()); else if (t === 'BLOCKQUOTE') txt().split('\n').forEach(l => l.trim() && out.push('> ' + l.trim()));
        else if ((t === 'P' || (t === 'DIV' && !c.querySelector('p,div,h1,h2,h3,li,table'))) && !(onImg && c.querySelector('img'))) { const x = txt(); if (x) x.split('\n').forEach(l => l.trim() && out.push(l.trim())); }
        else if (t === 'TABLE') { const trs = [...c.querySelectorAll('tr')]; if (out.length && /^\|/.test(out[out.length - 1])) out.push(''); const grid = []; trs.forEach((tr, r) => { grid[r] = grid[r] || []; let cc = 0; [...tr.children].forEach(td => { while (grid[r][cc] != null) cc++; const v = td.textContent.replace(/\s+/g, ' ').replace(/\|/g, '/').trim(), cs = Math.max(1, Math.min(20, Number(td.getAttribute('colspan')) || 1)), rs = Math.max(1, Math.min(50, Number(td.getAttribute('rowspan')) || 1)); for (let y = 0; y < rs; y++) { grid[r + y] = grid[r + y] || []; for (let x = 0; x < cs; x++) grid[r + y][cc + x] = !x && !y ? v : !x ? '^' : '<'; } cc += cs; }); }); /* 워드·한글의 합친 칸(colspan·rowspan) → 원고 < ^ */
          trs.forEach((tr, k) => { const cells = Array.from({ length: Math.max(...grid.map(g => g.length)) }, (_, j) => (grid[k] || [])[j] == null ? '' : grid[k][j]); out.push('| ' + cells.map(x => x || ' ').join(' | ') + ' |'); if (k === 0 && (tr.querySelector('th') || trs.length > 2)) out.push('| ' + cells.map(() => '---').join(' | ') + ' |'); }); out.push(''); } /* 워드·한글 표 → 원고 표 (첫 줄은 머리줄) */
        else if (t === 'IMG') { const s = c.getAttribute('src') || ''; if (onImg && /^data:image\//.test(s)) out.push(`![${(c.getAttribute('alt') || '').replace(/[\[\]\n]/g, ' ').trim()}](img:${onImg(s)})`); }
        else if (t === 'STYLE' || t === 'SCRIPT' || t === 'META') return; else { if (c.querySelector && c.querySelector('img') && (t === 'P' || t === 'DIV')) { const x = txt(); if (x) out.push(x); c.querySelectorAll('img').forEach(im => walk({ childNodes: [im] })); return; } walk(c); } });
      walk(doc_.body); return out.join('\n');
    }
    /* 원고 파일(워드 .docx · 글 .txt/.md) → 원고 글(마크다운). 워드 사진은 지금 책(A.doc.bimgs)에 넣음 */
    async function readMs(f) {
      if (/\.docx$/i.test(f.name)) { await A.loadScript('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js', () => window.mammoth, 'sha384-nFoSjZIoH3CCp8W639jJyQkuPHinJ2NHe7on1xvlUA7SuGfJAfvMldrsoAVm6ECz'); const r = await window.mammoth.convertToHtml({ arrayBuffer: await f.arrayBuffer() }); const bim = A.doc.bimgs || (A.doc.bimgs = {}); let nImg = 0; const md = htmlToMd(r.value, s => { const id = 'p' + A.uid().slice(0, 6); bim[id] = { src: A.addAsset(s), wp: 100 }; nImg++; return id; }); return { md, nImg }; }
      let t = await f.text(); if (/�/.test(t.slice(0, 2000))) { try { t = new TextDecoder('euc-kr').decode(await f.arrayBuffer()); } catch (e) {} } return { md: t.replace(/\r/g, ''), nImg: 0 }; /* 한글 메모장(EUC-KR) 파일도 */
    }
    function importFile(done) {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.txt,.md,.docx,text/plain'; inp.onchange = async () => {
        const f = inp.files[0]; if (!f) return;
        try {
          const r = await readMs(f); done(r.md); if (r.nImg) A.toast(`워드 원고의 사진 ${r.nImg}장도 함께 넣었습니다`);
          A.toast(`「${f.name}」 원고를 불러왔습니다 — 「흘려 넣기」를 누르세요`);
        } catch (e) { A.toast('원고를 불러오지 못했습니다: ' + e.message, true); }
      }; inp.click();
    }
    /* 12/15 책 공방 「다른 프로그램 파일 가져오기」: 워드·글 원고 파일 한 개로 새 책 (일반 책 · 신국판 · 표지·속표지·차례·판권까지) */
    async function newBookFromFile(f) {
      const title = String(f.name || '').replace(/\.[^.]+$/, '').trim() || '새 책', before = A.doc;
      await makeBook({ kind: 'general', trim: 'sinkuk', w: 152, h: 225, title, author: '나라차태권도', bind: 'perfect', cover: true, cols: 1, mg: null, font: '', size: 0, lh: 0, md: '# ' + title });
      if (A.doc === before || !isBook()) return false;  /* 지금 문서 보관을 물었을 때 취소 */
      try { const r = await readMs(f); A.doc.bstory.md = r.md.trim() ? r.md : '# ' + title; const res = await flow({ quiet: true }); A.renderAll(); A.markDirty();
        A.toast(`「${f.name}」로 새 책을 만들었습니다 — ${A.doc.pages.length}쪽(본문 ${res ? res.pages.length : 0}쪽)${r.nImg ? ` · 사진 ${r.nImg}장` : ''} · 판형·여백은 「책 정보」에서 바꿀 수 있습니다`); return true;
      } catch (e) { A.toast('원고를 읽지 못했습니다: ' + e.message + ' — 빈 책은 그대로 두었습니다', true); return false; }
    }

    /* ---------- 점검 (인디자인 사전 검사) ---------- */
    /* 12/14 출판 정보(출판 전문가 점검): ISBN 검증 숫자 · 정가 · 판권 채우기 · EAN-13 바코드(+부가기호 5자리) */
    const isbnDigits = s => String(s || '').replace(/[^0-9Xx]/g, '');
    function isbnCheck(s) { const t = isbnDigits(s); if (!t) return { ok: false, empty: true };
      if (t.length !== 13) return { ok: false, msg: `숫자 13자리여야 합니다 (지금 ${t.length}자리)` }; if (!/^97[89]/.test(t)) return { ok: false, msg: '978 또는 979로 시작해야 합니다' };
      const sum = [...t.slice(0, 12)].reduce((a, c, i) => a + Number(c) * (i % 2 ? 3 : 1), 0), cd = (10 - sum % 10) % 10;
      if (cd !== Number(t[12])) return { ok: false, msg: `마지막 숫자(검증 숫자)가 맞지 않습니다 — 앞 12자리라면 끝은 ${cd}여야 합니다. 번호를 다시 확인하세요` }; return { ok: true, t }; }
    const priceOf = v => { const n = Number(String(v || '').replace(/[^0-9]/g, '')); return n > 0 ? n : 0; }, wonOf = n => n.toLocaleString('ko-KR') + '원';
    const colophonEl = d => { const pg = d.pages.find(p => p.back); return pg ? pg.els.find(e => e.type === 'text' && /^판권/.test(e.name || '')) || pg.els.find(e => e.type === 'text' && /펴낸|비매품|ISBN/.test(e.text || '')) : null; };
    /* 판권 글 상자를 출판 정보로 다시 채움 — 주소·전화·날짜처럼 직접 쓴 줄은 그대로 둠 */
    function fillColophon() {
      const d = A.doc, B = B_(), el = colophonEl(d); if (!el) { A.toast('판권 쪽(책 맨 끝)에 판권 글 상자가 없습니다', true); return false; }
      const L = String(el.text || '').split('\n'), key = l => (l.match(/^\s*([^\s].*?)\s{2,}/) || [])[1] || '', pr = priceOf(B.price), ib = isbnDigits(B.isbn);
      const want = [['지은이', B.author], ['펴낸이', B.publisherRep], ['펴낸 곳', B.publisher || '나라차태권도'], ['출판 등록', B.pubReg], ['ISBN', ib ? `${String(B.isbn).trim()}${/^\d{5}$/.test(B.addCode || '') ? '  ' + B.addCode : ''}` : '']];
      let last = L.findIndex(l => /^\s*펴낸 곳\s/.test(l));
      want.forEach(([k, v]) => { const i = L.findIndex(l => key(l) === k); if (v) { if (i >= 0) { L[i] = `${k}  ${v}`; last = Math.max(last, i); } else { const at = k === 'ISBN' ? L.findIndex(l => /^\s*(비매품|값\s)/.test(l)) : k === '펴낸이' ? L.findIndex(l => /^\s*펴낸 곳\s/.test(l)) : -1; if (at >= 0) { L.splice(at, 0, `${k}  ${v}`); } else { L.splice(last + 1, 0, `${k}  ${v}`); last++; } } } else if (i >= 0 && (k === '펴낸이' || k === '출판 등록' || k === 'ISBN') && !L[i].replace(k, '').trim()) L.splice(i, 1); });
      const pi = L.findIndex(l => /^\s*(비매품|값\s|정가\s)/.test(l)), pl = pr ? `값 ${wonOf(pr)}` : '비매품'; if (pi >= 0) L[pi] = pl; else L.push('', pl);
      const swap = '잘못 만든 책은 바꿔 드립니다.', si = L.indexOf(swap); if (pr && si < 0) { const ci = L.findIndex(l => /허락 없이/.test(l)); L.splice(ci >= 0 ? ci : L.length, 0, swap); } else if (!pr && si >= 0) L.splice(si, 1);
      const bot0 = (Number(el.y) || 0) + (Number(el.h) || 0); el.text = L.join('\n').replace(/\n{3,}/g, '\n\n'); delete el.html; el.h = Math.max(Number(el.h) || 0, Math.round(L.length * (Number(el.size) || 7.5) * (Number(el.lh) || 1.75) * 0.3528 + 4));
      if (el.y + el.h > bot0) el.y = Math.max(8, Math.round((bot0 - el.h) * 10) / 10); /* 늘어난 만큼 위로 — 아래 끝(본문 아래 여백 선)은 그대로 */
      A.commit(); A.renderAll(); A.toast(`판권을 채웠습니다 — ${pr ? '값 ' + wonOf(pr) : '비매품'}${ib ? ' · ISBN' : ''}`); return true;
    }
    /* EAN-13(ISBN) + 부가기호 5자리 바코드 SVG — 0.264mm 모듈(80%) 기준, 가로 44mm */
    function ean13SVG(isbn, add5, label) {
      const t = isbnDigits(isbn), Lc = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'], Rc = Lc.map(x => x.replace(/./g, c => c === '0' ? '1' : '0')), Gc = Rc.map(x => [...x].reverse().join(''));
      const PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'], dg = [...t].map(Number);
      let main = '101'; for (let i = 1; i <= 6; i++) main += (PAR[dg[0]][i - 1] === 'L' ? Lc : Gc)[dg[i]]; main += '01010'; for (let i = 7; i <= 12; i++) main += Rc[dg[i]]; main += '101';
      const ad = /^\d{5}$/.test(add5 || '') ? [...add5].map(Number) : null; let addon = '';
      if (ad) { const AP = ['GGLLL', 'GLGLL', 'GLLGL', 'GLLLG', 'LGGLL', 'LLGGL', 'LLLGG', 'LGLGL', 'LGLLG', 'LLGLG'], ck = (3 * (ad[0] + ad[2] + ad[4]) + 9 * (ad[1] + ad[3])) % 10; addon = '01011' + ad.map((v, i) => (i ? '01' : '') + (AP[ck][i] === 'L' ? Lc : Gc)[v]).join(''); }
      const q = 11, gap = 9, W = q + 95 + (ad ? gap + addon.length + 5 : 7), top = 12, bh = 62, H = top + bh + 12, guard = new Set([0, 1, 2, 45, 46, 47, 48, 49, 92, 93, 94]);
      let r = '', f = 'font-family:Helvetica,Arial,sans-serif'; const bars = (bits, x0, y, h, gd) => { for (let i = 0; i < bits.length;) { if (bits[i] !== '1') { i++; continue; } let j = i; while (j < bits.length && bits[j] === '1') j++; const g = gd && [...Array(j - i).keys()].some(k => guard.has(i + k)); r += `<rect x="${x0 + i}" y="${y}" width="${j - i}" height="${h + (g ? 5 : 0)}"/>`; i = j; } };
      bars(main, q, top, bh, true);
      const tx = (x, y, s, sz, anc) => `<text x="${x}" y="${y}" font-size="${sz}" text-anchor="${anc || 'middle'}" style="${f}">${s}</text>`;
      let txt = tx(q - 2, top + bh + 9, t[0], 9, 'end'); for (let i = 1; i <= 6; i++) txt += tx(q + 3 + (i - 1) * 7 + 3.5, top + bh + 9, t[i], 9); for (let i = 7; i <= 12; i++) txt += tx(q + 50 + (i - 7) * 7 + 3.5, top + bh + 9, t[i], 9);
      if (ad) { const ax = q + 95 + gap; bars(addon, ax, top + 9, bh - 4, false); txt += tx(ax + addon.length / 2, top + 7.5, add5.split('').join(' '), 8.5); }
      txt += tx(q, 8, (label || 'ISBN ' + t).replace(/[<&>]/g, ''), 8.5, 'start');
      return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><g fill="#000">${r}${txt}</g></svg>`, W, H };
    }
    function barcodeOnCover(C) {
      const d = A.doc, pg = d.pages[0], m = cvSpec(C), ib = isbnCheck(C.isbn); if (!ib.ok) { A.toast(ib.empty ? 'ISBN을 먼저 넣어 주세요' : 'ISBN이 맞지 않습니다 — ' + ib.msg, true); return null; }
      pg.els = pg.els.filter(e => e.name !== 'ISBN 바코드');
      const B = ean13SVG(ib.t, C.addCode, 'ISBN ' + String(C.isbn).trim()), w = Math.round(B.W * 0.264 * 10) / 10, h = Math.round(B.H * 0.264 * 10) / 10;
      const qr = pg.els.find(e => /^QR 코드/.test(e.name || '') && e.x > m.x.b + m.tw / 2 && e.x < m.x.b + m.tw), x = qr ? m.x.b + 14 : m.x.b + m.tw - 14 - w, y = m.th - 14 - h;
      const im = { id: A.uid(), type: 'image', src: A.addAsset('data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(B.svg)))), x: r1(x), y: r1(y), w, h, rot: 0, fit: 'contain', pos: '50% 50%', flip: false, radius: 0, opacity: 1, name: 'ISBN 바코드', locked: false };
      pg.els.push(im); const pr = priceOf(C.price), pe = pg.els.find(e => e.type === 'text' && (e.name === '비매품' || e.name === '정가'));
      if (pe) { pe.text = pr ? `값 ${wonOf(pr)}` : pe.text; pe.name = pr ? '정가' : pe.name; pe.w = Math.max(pe.w, 40); pe.x = r1(x + w - pe.w); pe.y = r1(y - (Number(pe.h) || 6) - 1.5); pe.align = 'right'; }
      else if (pr) pg.els.push(Object.assign({}, A.TEXT_DEF, { id: A.uid(), text: `값 ${wonOf(pr)}`, x: r1(x + w - 40), y: r1(y - 7.5), w: 40, h: 6, size: 9, weight: 700, align: 'right', sizing: 'fixed', font: 'Pretendard', color: cvFg(pg.bg), name: '정가' }));
      A.commit(); A.renderAll(); A.selectIds([im.id]); return im;
    }
    async function preflight() {
      const d = A.doc, B = B_(), out = [], add = (lv, page, msg, fix, line) => out.push({ lv, page, msg, fix, line });
      if (stale()) add('warn', null, '원고·스타일·여백을 고친 뒤 아직 쪽에 반영하지 않았습니다', 'flow');
      /* 예시 글·빈칸이 남았는지 (UX 전문가 — 인쇄 전에 가장 자주 놓치는 것) */
      const mdL = String(d.bstory.md || '').split('\n');
      mdL.forEach((l, ln) => { if (/이 책의 예시 글은|여기에 원고를 붙여 넣으세요/.test(l)) add('bad', null, `원고에 예시 안내 글이 남아 있습니다: 「${l.replace(/^\[[^\]]*\]\s*|^#+\s*/, '').slice(0, 26)}…」`, 'line', ln); });
      if (!mdL.some(l => /^#\s/.test(l.trim()))) add('warn', null, '원고에 장 제목(#)이 하나도 없습니다 — 차례·머리글이 비어요', 'line', 0);
      d.pages.forEach((p, i) => p.els.forEach(el => { if (el.qr && !el.hidden && Math.min(el.w, el.h) < 15) add('warn', i, `QR(${r1(el.w)}mm)이 작습니다 — 15mm 이상이어야 휴대폰이 잘 읽어요 (원고 편집기에서 크기 「보통」)`); }));
      d.pages.forEach((p, i) => p.els.forEach(el => { if (el.type === 'text' && /판권/.test(el.name || '') && /(주소|전화)\s*(\n|$)/.test(el.text || '')) add('warn', i, '판권의 주소·전화가 비어 있습니다 — 판권 쪽 글 상자를 눌러 채우세요 (필요 없으면 줄을 지우기)'); }));
      const lf = d.book.lastFlow || {}; if (lf.overflow) add('bad', null, `빈 상자에도 다 안 들어가는 글이 ${lf.overflow}곳 있습니다 (큰 제목·긴 낱말) — 글자 크기를 줄이거나 줄을 나누세요`);
      d.pages.forEach((p, i) => { if (!p.blank && !p.back && !p.noMaster && !p.toc && !p.els.length) add('warn', i, '빈 쪽입니다 — 일부러 비운 쪽이 아니면 지우거나 채우세요'); });
      (lf.shorts || []).forEach(x => { const i = d.pages.findIndex(p => p.id === x.id); if (i >= 0) add('warn', i, `「${String(x.chap || '').slice(0, 14) || '장'}」의 마지막 쪽에 글이 ${x.lines}줄만 남았습니다 (과부 쪽) — 원고를 조금 줄이거나 늘리기, 또는 「글 모양」에서 줄 간격·글자 크기를 살짝 바꾸면 앞쪽으로 당겨져요`); }); /* 12/13 출판 전문가 */
      { const ib = isbnCheck(B.isbn), pr = priceOf(B.price), ce = colophonEl(d), ci = d.pages.findIndex(p => p.back), mg = B.mg || {}, np = d.pages.length; /* 12/14 출판·디자인 전문가 점검 */
        if (B.isbn && !ib.ok) add('bad', null, `ISBN이 맞지 않습니다 — ${ib.msg}`);
        if (pr && !B.isbn) add('warn', null, `정가(${wonOf(pr)})를 넣었는데 ISBN이 없습니다 — 서점에서 팔려면 ISBN이 필요합니다 (국립중앙도서관 「ISBN 서지정보유통지원시스템」에서 신청 · 무료)`);
        if (B.addCode && !/^\d{5}$/.test(String(B.addCode).trim())) add('warn', null, '부가기호는 숫자 5자리입니다 (예: 13690 — 독자 대상·발행 형태·내용 분류)');
        if (ce) { const tx = String(ce.text || ''); if (ib.ok && !isbnDigits(tx).includes(ib.t)) add('warn', ci, '판권 쪽에 ISBN이 없습니다', 'colophon'); else if (pr && !tx.includes(wonOf(pr))) add('warn', ci, `판권 쪽에 정가(값 ${wonOf(pr)})가 없습니다`, 'colophon'); else if (!pr && /^\s*값\s/m.test(tx)) add('warn', ci, '정가를 비웠는데 판권 쪽에 「값」이 남아 있습니다', 'colophon'); }
        if (B.facing !== false && Number(mg.inner) < Number(mg.outer)) add('warn', null, `안쪽 여백(${mg.inner}mm)이 바깥쪽(${mg.outer}mm)보다 좁습니다 — 제본하면 글이 접히는 곳으로 먹혀 읽기 어려워요 (안쪽을 바깥쪽과 같거나 넓게)`);
        else if (B.bind !== 'saddle' && np >= 200 && Number(mg.inner) < 18) add('warn', null, `${np}쪽 무선 제본은 책이 덜 펴집니다 — 안쪽 여백을 18mm 이상으로 (지금 ${mg.inner}mm)`); }
      const n = d.pages.length; if (B.bind === 'saddle' && n % 4) add('bad', null, `중철은 4의 배수 쪽이어야 합니다 — 지금 ${n}쪽, ${4 - n % 4}쪽 더 필요`, 'pad4'); else if (n % 2) add('warn', null, `쪽 수가 홀수(${n}쪽)입니다 — 책은 짝수 쪽이어야 해서 마지막에 빈 쪽이 하나 붙습니다`, 'pad2'); else add('ok', null, `${n}쪽 — ${B.bind === 'saddle' ? '중철 4의 배수 맞음' : n % 16 ? '짝수 쪽 맞음 (16의 배수면 종이가 가장 덜 버려짐)' : '16의 배수 — 인쇄 대수에 딱 맞음'}`);
      d.pages.forEach((p, i) => p.els.forEach(el => { if (el.flowFrame || el.hidden || p.cover) return; if (el.type === 'text') { const safe = 3; if (el.x < safe || el.y < safe || el.x + el.w > d.w - safe || el.y + el.h > d.h - safe) add('warn', i, `「${el.name || (el.text || '').slice(0, 12)}」 글이 재단선 3mm 안쪽 안전 여백 밖에 있습니다 — 잘릴 수 있어요`); } }));
      const imgs = []; d.pages.forEach((p, i) => p.els.forEach(el => { if (el.type === 'image' && el.src && !el.hidden) imgs.push([i, el]); }));
      await Promise.all(imgs.slice(0, 80).map(([i, el]) => new Promise(res => { const u = A.imgUrl(el); if (!u) return res(); const im = new Image(); im.onload = () => { const dpi = Math.round(im.naturalWidth / ((el.w * (el.zoom || 1)) / 25.4)); if (dpi < 150) add('bad', i, `사진 해상도가 낮습니다 (${dpi}ppi) — 인쇄하면 흐려요. 더 큰 사진이나 작게 넣기 (300ppi 권장)`); else if (dpi < 250) add('warn', i, `사진 해상도 ${dpi}ppi — 괜찮지만 300ppi면 더 선명`); res(); }; im.onerror = () => { add('bad', i, '사진을 불러오지 못했습니다 (연결 끊김)'); res(); }; im.src = u; setTimeout(res, 4000); })));
      try { A.printIssues(d.pages.map((_, i) => i)).forEach(x => add('warn', x.page - 1, x.msg.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/^\s*·\s*/, ''))); } catch (e) {}
      if (!(Number(d.bleed) > 0)) add('warn', null, '도련이 0mm입니다 — 인쇄소에 맡기면 사방 3mm 도련이 필요합니다', 'bleed');
      { const cm = d.book.coverMade, nN = interiorN(d) + interiorN(d) % 2; if (cm && cm.pages !== nN) add('warn', null, `표지를 만든 뒤 본문 쪽 수가 바뀌었습니다 (${cm.pages} → ${nN}쪽) — 세로 메뉴 「표지」의 「만든 표지 열기」에서 한 번에 맞추세요`); }
      if (!out.some(x => x.lv !== 'ok')) add('ok', null, '문제없습니다 — 인쇄소용 PDF로 내보내세요');
      { const bl = d.pages.map((p, i) => p.blank ? i + 1 : 0).filter(Boolean); if (bl.length) add('ok', null, `ℹ️ 일부러 비운 쪽 ${bl.length}곳 (${bl.slice(0, 6).join('·')}${bl.length > 6 ? '…' : ''}쪽) — 장이 오른쪽 쪽에서 시작하도록 앞쪽을 비운 것입니다 (책의 관행 · 「글 모양 → 장 제목 → 장 시작」에서 바꿈)`); } /* 12/13 출판 전문가: 초보의 「빈 쪽이 왜 있죠?」 */
      out.sort((a, b) => ({ bad: 0, warn: 1, ok: 2 }[a.lv] - { bad: 0, warn: 1, ok: 2 }[b.lv]));
      return out;
    }

    /* 인쇄소에 보낼 말 (UX 전문가 — 초보가 무엇을 알려야 하는지 몰라 전화가 오가는 일을 줄임) */
    /* 글 한 줄 묻기 — 브라우저 기본 prompt 대신 공방 창 (11/24 검토) */
    function askText(title, label, ph, val) { return new Promise(res => { const d = document.createElement('dialog'); d.className = 'asktext'; d.innerHTML = `<div class="dhead"><h2>${title}</h2></div><div class="dbody"><label class="f"><span>${label}</span><textarea rows="2" placeholder="${(ph || '').replace(/"/g, '&quot;')}"></textarea></label><div class="row" style="justify-content:flex-end;gap:6px;margin-top:8px"><button class="btn" data-a="no">취소</button><button class="btn primary" data-a="ok">넣기</button></div></div>`; document.body.appendChild(d); const ta = d.querySelector('textarea'); ta.value = val || ''; let done = false; const fin = v => { if (done) return; done = true; d.close(); d.remove(); res(v); }; d.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) fin(b.dataset.a === 'ok' ? ta.value : null); }); d.addEventListener('cancel', e => { e.preventDefault(); fin(null); }); ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); fin(ta.value); } }); d.showModal(); ta.focus(); }); }
    function printMsg() {
      const d = A.doc, B = B_(), n = d.pages.length, T = TRIMS.find(t => Math.abs(t[2] - d.w) < 1.5 && Math.abs(t[3] - d.h) < 1.5), cover = d.pages.some(p => p.cover);
      return [`안녕하세요, 책 인쇄를 부탁드립니다.`, ``, `· 제목: ${B.title || d.name}`, `· 판형: ${T && T[0] !== 'custom' ? T[1] + ' ' : ''}${Math.round(d.w)}×${Math.round(d.h)}mm (재단 크기)`, (d.book.coverMade ? `· 쪽 수: 본문 ${interiorN(d)}쪽 (표지는 펼침면 파일로 따로 보냅니다 — 책등 약 ${bookSpine(d).s}mm)` : `· 쪽 수: ${n}쪽${cover ? ' (표지 2쪽 포함 — 표지를 따로 받으시면 말씀해 주세요)' : ''}`), `· 제본: ${B.bind === 'saddle' ? '중철(스테이플)' : '무선 제본'}`, `· 본문 색: ${d.pages.some(p => p.els.some(e => e.type === 'image')) ? '컬러(사진 있음)' : '흑백 1도'}`, `· 파일: 낱쪽 PDF, 도련 사방 ${Number(d.bleed) || 3}mm, 재단선 있음`, `· 부수: (    )부`, `· 종이: 본문 ${d.book.cv && d.book.cv.paper && d.book.cv.paper !== 'custom' ? (PAPERS.find(p => p[0] === d.book.cv.paper) || [0, '(    )'])[1].replace(/ \(.*/, '') : '(    )'} / 표지 (    ) — 추천해 주시면 따르겠습니다`, `· 받을 날: (    )`, ``, `PDF 파일을 함께 보냅니다. 확인 부탁드립니다.`].join('\n');
    }
    const b0 = (e, k) => { const b = e.target.closest('[data-bk]'); return b && b.dataset.bk === k; };

    /* ---------- 왼쪽 패널 「도서 편집」 ---------- */
    const open = new Set(['story']); let pfCache = null;
    /* ---------- 그림으로 고르기 (팀장님 11/23: '디자인 공방'이니 글보다 그림·아이콘으로) — data-pk="종류|키|값", 값 '!'는 켜고 끄기 ---------- */
    const SV = (vb, inner, w, h) => `<svg viewBox="${vb}" width="${w}" height="${h}" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
    const PG = (inner, x) => `<rect x="${(x || 0) + 1}" y="1" width="22" height="30" rx="1.5" fill="#fff"/>${inner}`;
    const lines = (x0, w, ys, last) => ys.map((y, i) => `<path d="M${x0} ${y}h${i === ys.length - 1 && last ? last : w}"/>`).join('');
    const IC = {
      col: n => { const g = 2, cw = (14 - g * (n - 1)) / n; return SV('0 0 24 32', PG(Array.from({ length: n }, (_, c) => lines(5 + c * (cw + g), cw, [8, 12, 16, 20, 24])).join('')), 24, 32); },
      perfect: SV('0 0 36 30', '<path d="M8 5h22v21H8z" fill="#fff"/><rect x="5" y="5" width="4" height="21" fill="currentColor" stroke="none"/><path d="M13 10h13M13 14h13M13 18h9"/>', 36, 30),
      saddle: SV('0 0 36 30', '<path d="M18 6 5 9v17l13-3z" fill="#fff"/><path d="M18 6l13 3v17l-13-3z" fill="#fff"/><path d="M18 6v17"/><path d="M16.5 10h3M16.5 18h3" stroke-width="2.2"/>', 36, 30),
      spread: SV('0 0 40 32', PG(lines(5, 12, [8, 12, 16, 20])) + PG(lines(21, 12, [8, 12, 16, 20]), 16), 40, 32),
      single: SV('0 0 40 32', PG(lines(5, 12, [8, 12, 16, 20]), 8).replace('x="1"', 'x="9"').replace(/M5 /g, 'M13 '), 40, 32),
      al: a => SV('0 0 20 16', [[2, 16], [2, 12], [2, 16], [2, 9]].map(([x, w], i) => { const W = a === 'justify' ? 16 : w, X = a === 'center' ? 2 + (16 - W) / 2 : a === 'right' ? 18 - W : 2; return `<path d="M${X} ${2 + i * 4}h${a === 'justify' && i === 3 ? 9 : W}"/>`; }).join(''), 20, 16),
      brk: k => SV('0 0 34 24', k === 'char' ? lines(3, 28, [4, 9, 14, 19], 15) : '<path d="M3 4h24M3 9h28M3 14h20M3 19h14"/>', 34, 24),
      chStart: k => k === 'right' ? SV('0 0 40 32', PG('', 0) + PG('<path d="M21 9h12" stroke-width="2.4"/>' + lines(21, 12, [15, 19, 23]), 16) + '<path d="M9 14l3 3-3 3" opacity=".5"/>', 40, 32) : k === 'page' ? SV('0 0 40 32', PG(lines(5, 12, [8, 12, 16]), 0) + PG('<path d="M21 9h12" stroke-width="2.4"/>' + lines(21, 12, [15, 19]), 16), 40, 32) : SV('0 0 40 32', PG(lines(5, 12, [6, 10, 14]) + '<path d="M5 19h10" stroke-width="2.4"/>' + lines(5, 12, [24, 28]), 8).replace('x="1"', 'x="9"').replace(/M5 /g, 'M13 '), 40, 32),
      pnum: p => SV('0 0 24 32', PG(lines(5, 14, [6, 10, 14, 18, 22]) + `<circle cx="${p === 'outer' ? 19 : p === 'inner' ? 5 : 12}" cy="27.5" r="1.8" fill="currentColor" stroke="none"/>`), 24, 32),
      toc: n => SV('0 0 30 26', [[0, 3], [1, 7], [2, 11], [0, 15], [1, 19], [2, 23]].filter(([lv]) => lv < n).map(([lv, y]) => `<path d="M${3 + lv * 4} ${y}h${(lv ? 13 : 16) - lv * 2}" ${lv ? '' : 'stroke-width="2"'}/><path d="M25 ${y}h2"/>`).join(''), 30, 26),
      eye: SV('0 0 24 24', '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>', 20, 20),
      float: SV('0 0 24 32', PG('<rect x="5" y="15" width="14" height="9" fill="currentColor" stroke="none" opacity=".25"/>' + lines(5, 14, [6, 10]) + '<path d="M12 28v-2.5M10 26.5l2 2 2-2" />'), 24, 32),
      rule: SV('0 0 24 32', PG('<path d="M5 5h8" stroke-width="1"/><path d="M4 7.5h16" stroke-width="0.9"/>' + lines(5, 14, [12, 16, 20, 24])), 24, 32),
    };
    const pick = (kind, key, cur, items, cls) => `<div class="pk${cls ? ' ' + cls : ''}">${items.map(([v, ic, t, tip]) => { const on = String(cur) === String(v); return `<button type="button" class="pk-b${on ? ' on' : ''}" data-pk="${kind}|${key}|${esc(String(v))}" title="${esc(tip || t)}" aria-pressed="${on}">${ic ? `<span class="pk-ic">${ic}</span>` : ''}${t ? `<span class="pk-t">${t}</span>` : ''}</button>`; }).join('')}</div>`;
    const tog = (kind, key, on, ic, t, tip) => `<button type="button" class="pk-tg${on ? ' on' : ''}" data-pk="${kind}|${key}|!" data-on="${on ? 1 : 0}" title="${esc(tip || t)}" aria-pressed="${on}"><span class="pk-sw"></span>${ic ? `<span class="pk-ic">${ic}</span>` : ''}<span class="pk-t">${t}</span></button>`;
    /* 각주·찾아보기 칸 (팀장님 11/23 밤 — 남은 일: 각주 번호 방식, 찾아보기 2단·말 고치기) */
    const IX_RE = /\{\{([^{}|\n]+?)(?:\|([^{}\n]+?))?\}\}/g;
    const ixTerms = md => { const m = new Map(); String(md || '').replace(IX_RE, (all, vis, key) => { const k = String(key || vis).replace(/\s+/g, ' ').trim(); if (k) m.set(k, (m.get(k) || 0) + 1); return all; }); return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], 'ko')); };
    function fnixHTML(B) {
      const md = (A.doc.bstory || {}).md || '', nFn = (md.match(/\[\^[^\]]*\]/g) || []).length, terms = ixTerms(md);
      return `<div class="bk-lb">각주 번호 <small>${nFn ? `원고에 ${nFn}개` : '원고 편집기 「¹ 각주」로 넣기'}</small></div>${pick('bb', 'fnMode', B.fnMode === 'book' ? 'book' : 'chap', [['chap', '<b style="font-size:13px">¹²·¹²</b>', '장마다 1부터', '장(과 부)이 바뀌면 각주 번호를 1부터 — 교재·문집에 흔함'], ['book', '<b style="font-size:13px">¹²³⁴</b>', '책 전체 이어서', '책 처음부터 끝까지 번호를 이어서']])}
        <div class="bk-lb" style="margin-top:10px">찾아보기 <small>${terms.length ? `낱말 ${terms.length}개` : '원고 편집기에서 낱말을 고르고 「🔍 찾아보기」'}</small></div>
        ${tog('bb', 'index', B.index !== false, '🔍', '책 끝에 찾아보기 쪽 넣기', '판권 앞 오른쪽 쪽부터 ㄱㄴㄷ 차례로')}
        ${pick('bb', 'ixCols', Math.max(1, Math.min(3, Number(B.ixCols) || 2)), [[1, IC.col(1), '1단'], [2, IC.col(2), '2단', '찾아보기는 2단이 흔함 (낱말이 짧아서)'], [3, IC.col(3), '3단']])}
        <label class="f"><span>찾아보기 제목</span><input type="text" data-bb="ixTitle" value="${esc(B.ixTitle || '찾아보기')}"></label>
        ${terms.length ? `<div class="ix-list"><div class="hint" style="margin:2px 0 4px">낱말을 고치면 원고의 같은 낱말이 모두 바뀝니다 (본문 글은 그대로, 찾아보기에 나오는 말만). 두 낱말을 같은 말로 고치면 하나로 합쳐집니다.</div>${terms.map(([t, n]) => `<div class="ix-row"><input type="text" data-ixr="${esc(t)}" value="${esc(t)}" title="찾아보기에 나오는 말"><span>${n}곳</span><button type="button" class="btn sm" data-ixgo="${esc(t)}" title="원고에서 이 낱말 자리 보기">원고</button><button type="button" class="btn sm danger" data-ixdel="${esc(t)}" title="찾아보기에서만 빼기 (본문 글은 그대로)">빼기</button></div>`).join('')}</div>` : ''}`;
    }
    const ixRename = (md, old, nw) => String(md || '').replace(IX_RE, (all, vis, key) => { const k = String(key || vis).replace(/\s+/g, ' ').trim(); if (k !== old) return all; if (nw == null) return vis; return nw === vis.trim() ? `{{${vis}}}` : `{{${vis}|${nw}}}`; });
    const more = (inner, t) => `<details class="bk-more"><summary>ⓘ ${t || '자세히'}</summary><div>${inner}</div></details>`;
    /* ---------- 표지 펼침면 (팀장님 11/23 「표지 펼침면」 · 조판 전문가 자문) ----------
       인쇄소에 보내는 표지는 본문과 따로 한 장: [뒷날개 | 뒤표지 | 책등 | 앞표지 | 앞날개] + 사방 도련 3mm.
       책등 = 본문 장 수(쪽 ÷ 2) × 종이 1장 두께 + 표지·풀 0.5mm (무선) · 중철은 책등 없음. 인쇄소가 알려 준 값이 있으면 그것을 씀.
       책등 글씨는 시계 방향 90° (위 → 아래로 읽음) — 3mm 미만 없음, 3~5mm 제목만, 5mm 이상 제목·지은이·펴낸 곳.
       표지 문서: doc.bookCover = { tw, th, pages, paper, thick, board, flap, bind, spineFix, spineOn, title, author, pub, bookId, bookName }
       본문 쪽 수·종이·날개를 바꾸면 doc 너비를 바꾸고 각 칸의 요소를 접는 선 기준으로 옮김(cvRefit), 책등 글씨는 다시 앉힘(cvSpineEls). */
    /* QR (팀장님 11/23 「QR 넣기」): 연결 주소로 이름을 어림해 「휴대폰 카메라로 찍으면 ○○로 연결됩니다」 설명을 붙임 */
    const qrName = t => { t = String(t || ''); return /band\.us/i.test(t) ? '도장 밴드' : /youtu/i.test(t) ? '유튜브 영상' : /instagram/i.test(t) ? '인스타그램' : /map\.naver|naver\.me|place\.naver|kakaomap|map\.kakao/i.test(t) ? '찾아오는 길 지도' : /blog\.naver/i.test(t) ? '도장 블로그' : /forms\.gle|docs\.google\.com\/forms|form/i.test(t) ? '신청서' : /^tel:/i.test(t) ? '전화 걸기' : /^https?:/i.test(t) ? '누리집' : '안내 글'; };
    const ro = w => { const c = String(w).slice(-1).charCodeAt(0), j = c >= 0xac00 && c <= 0xd7a3 ? (c - 0xac00) % 28 : 0; return w + (j && j !== 8 ? '으로' : '로'); };
    const qrCap = t => `휴대폰 카메라로 찍으면 ${ro(qrName(t))} 연결됩니다`;
    const PAPERS = [['mojo80', '백색 모조 80g (교재·문집에 가장 흔함)', 0.10], ['mi80', '미색 모조 80g (눈이 편한 글 책)', 0.11], ['mojo70', '백색 모조 70g', 0.09], ['mojo100', '백색 모조 100g (도톰)', 0.12], ['mojo120', '백색 모조 120g', 0.15], ['elite70', '이라이트 70g (가볍고 부피감)', 0.10], ['elite80', '이라이트 80g', 0.11], ['snow100', '스노우 100g (사진 많은 교본)', 0.09], ['snow120', '스노우 120g', 0.11], ['snow150', '스노우 150g', 0.14], ['art100', '아트지 100g', 0.08], ['art120', '아트지 120g', 0.10], ['art150', '아트지 150g', 0.13], ['custom', '직접 입력 (인쇄소가 알려 준 두께)', 0]];
    const CV_LAB = { fb: '뒷날개', b: '뒤표지', s: '책등', f: '앞표지', ff: '앞날개' };
    const bookSpine = d => { const cv = Object.assign({ paper: 'mojo80', thick: 0.1, flap: 0, spineFix: 0 }, d.book.cv || {}); return cvSpec({ tw: d.w, th: d.h, pages: interiorN(d), thick: cv.thick, flap: cv.flap, bind: (d.book || {}).bind, spineFix: cv.spineFix }); };
    const coverPagesOf = d => d.pages.filter(p => p.cover || p.coverBack || p.label === '표지 뒷면');
    const interiorN = d => d.pages.length - coverPagesOf(d).length;
    function cvSpec(c) {
      const perfect = c.bind !== 'saddle', pages = Math.max(2, Math.round(Number(c.pages) || 2)), sheets = Math.ceil(pages / 2), thick = Number(c.thick) || 0.1, board = c.board == null ? 0.5 : Number(c.board) || 0;
      const calc = perfect ? r1(sheets * thick + board) : 0, s = perfect ? (Number(c.spineFix) > 0 ? r1(Number(c.spineFix)) : calc) : 0, f = Math.max(0, Number(c.flap) || 0), tw = Number(c.tw), th = Number(c.th);
      const x = { fb: 0, b: f, s: f + tw, f: f + tw + s, ff: f + 2 * tw + s };
      return Object.assign({}, c, { pages, sheets, thick, board, calc, s, f, tw, th, x, W: r1(2 * f + 2 * tw + s), H: th, perfect });
    }
    const cvZones = n => [['fb', n.x.fb, n.f], ['b', n.x.b, n.tw], ['s', n.x.s, n.s], ['f', n.x.f, n.tw], ['ff', n.x.ff, n.f]].filter(z => z[2] > 0);
    const lumOf = hex => { const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '')); if (!m) return 1; const v = parseInt(m[1], 16); return ((v >> 16 & 255) * 0.299 + (v >> 8 & 255) * 0.587 + (v & 255) * 0.114) / 255; };
    const cvFg = bg => lumOf(bg) < 0.55 ? '#ffffff' : '#111111';
    /* 책등 글씨 (돌린 글 상자: 상자 너비 = 책등 길이 방향, 높이 = 책등 두께) */
    function cvSpineEls(d, n) {
      const pg = d.pages[0], C = d.bookCover, old = {}; pg.els.filter(e => e.cvSpine).forEach(e => { old[e.cvSpine] = e; });
      pg.els = pg.els.filter(e => !e.cvSpine);
      if (C.spineOn === false || n.s < 3) return 0;
      const fg = cvFg(pg.bg), sc = n.x.s + n.s / 2, H = n.H, tpt = Math.min(16, Math.max(6, Math.round(n.s * 0.55 / PT * 2) / 2)), font = (old.t && old.t.font) || C.font || 'Pretendard';
      const roles = n.s < 5 ? [['t', C.title, 12, H * 0.68, tpt, 800, 'left']] : [['t', C.title, 12, H * 0.6, tpt, 800, 'left'], ['a', C.author, H * 0.6 + 2, H - 30, Math.max(6, Math.round(tpt * 0.75 * 2) / 2), 500, 'right'], ['p', C.pub, H - 27, H - 9, Math.max(6, Math.round(tpt * 0.7 * 2) / 2), 700, 'center']].filter(r => !(r[0] === 'a' && String(C.author || '').trim() === String(C.pub || '').trim()));
      let k = 0;
      roles.forEach(([role, text, y0, y1, size, weight, align]) => { const o = old[role] || {}; if (!String(o.text != null ? o.text : text || '').trim()) return; const len = r1(y1 - y0), cy = (y0 + y1) / 2;
        const au = o.cvAuto || {}, mine = f => o[f] != null && au[f] != null && o[f] !== au[f]; /* 사람이 고친 글·색·글꼴·굵기만 지키고 나머지는 새로 셈 (제목·바탕색이 바뀌면 따라감) */
        const auto = { text: String(text || ''), color: fg, font, weight };
        pg.els.push(Object.assign({}, A.TEXT_DEF, { id: A.uid(), text: mine('text') ? o.text : auto.text, color: mine('color') ? o.color : fg, font: mine('font') ? o.font : font, x: r1(sc - len / 2), y: r1(cy - n.s / 2), w: len, h: r1(n.s), rot: 90, size, weight: mine('weight') ? o.weight : weight, align, valign: 'middle', lh: 1, ls: role === 't' ? 0.02 : 0, sizing: 'fixed', cvSpine: role, cvAuto: auto, name: '책등 ' + { t: '제목', a: '지은이', p: '펴낸 곳' }[role] })); k++; });
      return k;
    }
    function cvRefit(d, o, n) {
      const pg = d.pages[0]; let hid = 0, shown = 0;
      const zoneOf = cx => cx < o.x.b ? 'fb' : cx < o.x.s ? 'b' : cx < o.x.f ? (o.s > 0 ? 's' : 'f') : cx < o.x.ff || !o.f ? 'f' : 'ff';
      const anchor = (s, z) => z === 'fb' ? s.x.b : z === 's' ? s.x.s + s.s / 2 : s.x[z];
      pg.els.forEach(el => { if (el.cvSpine) return;
        if (el.x <= 0.5 && el.x + el.w >= o.W - 0.5) { el.w = r1(el.w + n.W - o.W); return; } /* 바탕처럼 펼침면 전체를 덮는 것은 늘이기 */
        const z = el.cvFlapHidden ? el.cvZone : zoneOf(el.x + el.w / 2);
        el.x = r1(el.x + anchor(n, z) - anchor(o, z));
        if ((z === 'fb' || z === 'ff') && !n.f && !el.hidden) { el.hidden = true; el.cvFlapHidden = true; el.cvZone = z; hid++; }
        else if (n.f && el.cvFlapHidden) { el.hidden = false; delete el.cvFlapHidden; delete el.cvZone; shown++; } });
      d.w = n.W; d.h = n.H; cvSpineEls(d, n);
      return { hid, shown };
    }
    function cvApply(patch) {
      const d = A.doc, C = d.bookCover, o = cvSpec(C); Object.assign(C, patch); const n = cvSpec(C);
      const r = cvRefit(d, o, n); A.commit(); A.renderAll();
      const msg = [`펼침 ${n.W}×${n.H}mm · 책등 ${n.s}mm`]; if (r.hid) msg.push(`날개 글 ${r.hid}개를 숨겼습니다 (날개를 다시 넣으면 보임)`); if (r.shown) msg.push(`숨겼던 날개 글 ${r.shown}개를 다시 보입니다`);
      A.toast(msg.join(' · '));
    }
    /* 본문(책) 문서에서 → 표지 펼침면 문서 만들기 */
    async function makeCover() {
      const src = A.doc, B = B_(), cv = Object.assign({ paper: 'mojo80', thick: 0.1, flap: 0, spineFix: 0 }, src.book.cv || {});
      const pages = interiorN(src), n = cvSpec({ tw: src.w, th: src.h, pages, thick: cv.thick, flap: cv.flap, bind: B.bind, spineFix: cv.spineFix });
      if (pages % 2) { A.toast(`본문이 홀수(${pages}쪽)입니다 — 책은 짝수 쪽이라 ${pages + 1}쪽으로 셈합니다`); }
      if (!window.confirm(`지금 책은 그대로 두고, 인쇄소에 보낼 표지만 새 문서로 만듭니다.\n\n· ${n.f ? '뒷날개 ' + n.f + ' | ' : ''}뒤표지 ${n.tw} | 책등 ${n.s} | 앞표지 ${n.tw}${n.f ? ' | 앞날개 ' + n.f : ''} (mm)\n· 펼침 크기 ${n.W}×${n.H}mm (잘릴 여유 3mm까지 ${r1(n.W + 6)}×${r1(n.H + 6)}mm)\n· 본문 ${pages}쪽 · ${(PAPERS.find(p => p[0] === cv.paper) || [0, '종이'])[1]} 1장 ${n.thick}mm\n\n표지를 다 만든 뒤 「📚 본문으로 돌아가기」를 누르면 책으로 다시 돌아옵니다.`)) return;
      const coverPg = src.pages.find(p => p.cover), bg = coverPg ? coverPg.bg : (KINDS[B.kind] || KINDS.general).accent || '#1E2B5A';
      const cvId = Date.now().toString(36) + Math.random().toString(36).slice(2, 8), prevCM = src.book.coverMade; src.book.coverMade = { pages, s: n.s, at: Date.now(), id: cvId }; A.commit();
      if (!src.docId) src.docId = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      const bookId = src.docId, bookName = src.name, srcAssets = src.assets || {}, srcFonts = src.fonts || [], K = KINDS[B.kind] || KINDS.general;
      const kept = await A.newDocKeep(); if (kept === false) { if (prevCM) src.book.coverMade = prevCM; else delete src.book.coverMade; A.commit(); return; } /* 저장을 취소하면 만든 표지 기록도 되돌림 */
      const title = B.title || src.name || '책 제목', author = B.author || '', pub = B.publisher || '나라차태권도', prc = priceOf(B.price);
      const d = A.newDoc(['custom', title + ' 표지', n.W, n.H]); d.name = title + ' 표지'; d.bleed = 3; d.cropMarks = true; d.fonts = A.clone(srcFonts);
      d.bookCover = { tw: n.tw, th: n.th, pages, paper: cv.paper, thick: n.thick, board: 0.5, flap: n.f, bind: B.bind, spineFix: Number(cv.spineFix) || 0, spineOn: true, title, author, pub, font: K.head, bookId, bookName, isbn: B.isbn || '', addCode: B.addCode || '', price: B.price || '' };
      const pg = A.newPage(bg); pg.label = '표지 펼침면'; d.pages = [pg]; const fg = cvFg(bg), sub = lumOf(bg) < 0.55 ? 'rgba(255,255,255,.82)' : '#444444';
      const T_ = (text, x, y, w, h, st) => Object.assign({}, A.TEXT_DEF, { id: A.uid(), text, x: r1(x), y: r1(y), w: r1(w), h: r1(h), sizing: 'fixed', color: fg, font: 'Pretendard' }, st);
      /* 앞표지: 책의 표지 쪽을 그대로 옮김 (없으면 제목·지은이) */
      if (coverPg && coverPg.els.length) { const used = new Set(); JSON.stringify(coverPg.els).replace(/"a:([^"]+)"/g, (m, k) => { used.add(k); return m; }); used.forEach(k => { if (srcAssets[k]) d.assets[k] = srcAssets[k]; });
        coverPg.els.forEach(el => { const c = A.clone(el); c.id = A.uid(); c.x = r1(c.x + n.x.f); pg.els.push(c); }); }
      else pg.els.push(T_(title, n.x.f + n.tw * 0.1, n.th * 0.3, n.tw * 0.8, n.th * 0.2, { font: K.head, size: Math.round(n.tw / 5.5), weight: 800, lh: 1.2, ls: -0.02, name: '표지 제목' }), T_(author, n.x.f + n.tw * 0.1, n.th * 0.82, n.tw * 0.8, 10, { font: K.head, size: 12, weight: 600, name: '지은이' }));
      /* 뒤표지: 책 소개 · 펴낸 곳 · 비매품 (전문가: 소개 3~6줄, 비매품은 오른쪽 아래) */
      const bx = n.x.b + 14, bw = n.tw - 28;
      pg.els.push(T_('이 책을 소개하는 글을 3~6줄로 쓰세요.\n누가 읽는 책인지, 무엇을 배우는지, 어떤 마음으로 만들었는지 적으면 좋습니다.', bx, n.th * 0.2, bw, n.th * 0.3, { size: 10, lh: 1.75, name: '뒤표지 책 소개 (고쳐 쓰세요)', cvPh: 1 }),
        T_(`펴낸 곳  ${pub}`, bx, n.th - 34, bw * 0.62, 14, { size: 8, lh: 1.6, color: sub, name: '뒤표지 펴낸 곳' }),
        T_(prc ? `값 ${wonOf(prc)}` : '비매품', n.x.b + n.tw - 14 - 40, n.th - 26, 40, 6, { size: 9, weight: 700, align: 'right', name: '비매품' }));
      if (n.f) { const fx = n.x.ff + 10, fw = n.f - 18; pg.els.push(T_(`지은이 ${author}\n\n지은이를 소개하는 글을 쓰세요 — 수련 경력, 하는 일, 이 책을 쓴 까닭.`, fx, 26, fw, n.th * 0.5, { size: 8.5, lh: 1.7, name: '앞날개 지은이 소개 (고쳐 쓰세요)', cvPh: 1 }),
        T_(`${pub}\n\n도장 소개 · 수련 시간 · 연락처를 쓰세요.`, n.x.fb + 8, 26, fw, n.th * 0.5, { size: 8.5, lh: 1.7, name: '뒷날개 도장 소개 (고쳐 쓰세요)', cvPh: 1 })); }
      pg.els.forEach(el => { if (el.cvPh) el.cvPh = el.text; });
      cvSpineEls(d, n);
      A.setDoc(d); d.docId = cvId; A.afterNewDoc(); open.add('cvsize'); A.openTab('book');
      A.toast(`표지 펼침면을 만들었습니다 — ${n.W}×${n.H}mm · 책등 ${n.s}mm${kept ? ` · 책 "${kept}"는 직전 문서로 보관` : ''}`);
    }
    /* 화면 전용 안내(인쇄 안 됨): 칸 이름·치수, 접는 선, 글자 안전선 */
    function coverOverlay(k9) {
      const d = A.doc; if (!d.bookCover) return ''; const n = cvSpec(d.bookCover), b = Number(d.bleed) || 0; let h = '';
      cvZones(n).forEach(([k, x0, w]) => { h += `<div class="cv-zone ${k}" style="left:${x0}mm;top:0;width:${w}mm;height:${n.H}mm"><span style="top:${-b - 1.5}mm;font-size:${10.5 * k9}px">${CV_LAB[k]} ${r1(w)}</span></div>`;
        if (k === 's') return; const L = n.perfect && n.s && k === 'f' ? 8 : 5, R = n.perfect && n.s && k === 'b' ? 8 : 5;
        h += `<div class="cv-safe" style="left:${x0 + L}mm;top:5mm;width:${Math.max(1, w - L - R)}mm;height:${n.H - 10}mm" title="글자·로고는 이 점선 안쪽에 (재단선 5mm${n.perfect && n.s ? ' · 책등 쪽은 무선 제본 홈 자리 8mm' : ''})"></div>`; });
      [n.f ? n.x.b : null, n.s ? n.x.s : null, n.x.f, n.f ? n.x.ff : null].filter(v => v != null).forEach(x => { h += `<i class="cv-fold" style="left:${x}mm;top:${-b}mm;height:${n.H + 2 * b}mm"></i>`; });
      return h;
    }
    const coverSnapX = () => { const d = A.doc; if (!d.bookCover) return []; const n = cvSpec(d.bookCover); return cvZones(n).flatMap(([k, x0, w]) => [x0, x0 + w / 2, x0 + w]); };
    /* 표지 점검 (전문가: 초보 실수 TOP 5) */
    function coverCheck() {
      const d = A.doc, C = d.bookCover, n = cvSpec(C), pg = d.pages[0], out = [], add = (lv, msg, fix, id) => out.push({ lv, msg, fix, id });
      if (!(Number(d.bleed) > 0)) add('bad', '도련(재단할 때 잘려 나갈 여유)이 0mm입니다 — 표지는 사방 3mm가 꼭 있어야 가장자리에 흰 줄이 안 생깁니다', 'bleed');
      if (n.perfect && n.s < 3) add('warn', `본문 ${n.pages}쪽은 무선 제본에 얇습니다(책등 ${n.s}mm) — 무선은 보통 책등 3mm(약 40~50쪽) 이상, 얇은 책은 중철(스테이플)이 튼튼하고 쌉니다 (인쇄소와 상의)`);  /* 11/24 검토: 10쪽 무선에도 경고가 없었음 */
      if (n.perfect && n.s < 3 && C.spineOn !== false) add('warn', `책등이 ${n.s}mm로 얇아 글씨를 넣지 않았습니다 (3mm 미만은 제본 오차로 잘림)`);
      if (n.f && n.f > n.tw * 2 / 3) add('warn', `날개(${n.f}mm)가 표지 폭의 3분의 2보다 깁니다 — 잘 접히지 않아요 (보통 70~100mm)`);
      if (C.isbn && !pg.els.some(e => e.name === 'ISBN 바코드')) add('warn', 'ISBN이 있는데 뒤표지에 바코드가 없습니다 — 「📊 ISBN 바코드」 칸에서 넣으세요');
      if (C.isbn && !isbnCheck(C.isbn).ok) add('bad', 'ISBN이 맞지 않습니다 — ' + isbnCheck(C.isbn).msg);
      if (n.f && n.f < 50) add('warn', `날개(${n.f}mm)가 너무 짧습니다 — 보통 70~100mm`);
      if (!n.perfect && n.pages > 64) add('warn', `중철로 ${n.pages}쪽은 많습니다 — 보통 64쪽까지 (무선 제본을 생각해 보세요)`);
      if (!(Number(C.spineFix) > 0) && n.perfect) add('warn', `책등 ${n.s}mm는 어림값입니다 — 인쇄소에 「본문 ${n.pages}쪽 · ${(PAPERS.find(p => p[0] === C.paper) || [0, '종이'])[1].replace(/ \(.*/, '')}」라고 알리고 책등 두께를 물어 「인쇄소가 알려 준 책등」에 넣으세요`);
      const zs = cvZones(n);
      pg.els.forEach(el => { if (el.hidden || el.cvSpine || (el.x <= 0.5 && el.x + el.w >= n.W - 0.5)) return; const nm = el.name || (el.text || '').slice(0, 14) || '요소';
        if (el.cvPh && el.text === el.cvPh) { add('warn', `「${nm.replace(/ \(고쳐 쓰세요\)/, '')}」에 보기 글이 그대로 있습니다 — 눌러서 고쳐 쓰거나 지우세요`, 'sel', el.id); return; }
        if (el.type === 'image' && el.cvPx) { const ppi = Math.round(el.cvPx / (el.w / 25.4)); if (ppi < 150) add('warn', `「${el.name}」 사진이 작아 인쇄하면 흐릴 수 있어요 (지금 ${ppi}ppi, 300 권장 — 더 큰 사진으로 「바꾸기(파일)」)`, 'sel', el.id); }
        if (el.qr) { if (Math.min(el.w, el.h) < 15) add('warn', `QR(${r1(el.w)}mm)이 작습니다 — 15mm 이상(권장 20~25mm)이어야 휴대폰이 잘 읽어요`, 'sel', el.id); if (lumOf(el.qr.color) > 0.5) add('warn', 'QR 색이 너무 옅습니다 — 진한 색이어야 잘 읽힙니다', 'sel', el.id); }
        if (el.type !== 'text' && !el.qr) return; const x0 = el.x, x1 = el.x + el.w;
        const fold = [n.f ? n.x.b : null, n.s ? n.x.s : null, n.x.f, n.f ? n.x.ff : null].filter(v => v != null).find(f => x0 < f - 0.5 && x1 > f + 0.5);
        if (fold != null && !el.rot) { add('bad', `「${nm}」 글이 접히는 곳(${r1(fold)}mm)에 걸려 있습니다 — 접으면 글이 꺾여요`, 'sel', el.id); return; }
        const z = zs.find(q => (x0 + x1) / 2 >= q[1] && (x0 + x1) / 2 < q[1] + q[2]); if (!z || z[0] === 's') return;
        const inL = x0 - z[1], inR = z[1] + z[2] - x1, need = side => (n.perfect && n.s && ((z[0] === 'f' && side === 'L') || (z[0] === 'b' && side === 'R'))) ? 8 : 5;
        if (el.y < 5 || el.y + el.h > n.H - 5 || inL < need('L') || inR < need('R')) add('warn', `「${nm}」 글이 ${CV_LAB[z[0]]} 가장자리에 너무 가깝습니다 — 종이가 잘리는 선에서 5mm${n.perfect && n.s && (z[0] === 'f' || z[0] === 'b') ? ', 책등 쪽은 8mm(제본 홈)' : ''} 안쪽에 두세요`, 'sel', el.id); });
      if (!out.some(x => x.lv !== 'ok' && !/어림값/.test(x.msg))) add('ok', '표지를 인쇄소에 보낼 준비가 되었습니다');
      out.sort((a, b) => ({ bad: 0, warn: 1, ok: 2 }[a.lv] - { bad: 0, warn: 1, ok: 2 }[b.lv]));
      return out;
    }
    function coverMsg() {
      const d = A.doc, n = cvSpec(d.bookCover), C = d.bookCover, pap = (PAPERS.find(p => p[0] === C.paper) || [0, '(    )'])[1].replace(/ \(.*/, '');
      return ['안녕하세요, 책 표지 인쇄를 부탁드립니다.', '', `· 제목: ${C.title}`, `· 제본: ${n.perfect ? '무선 제본' : '중철'} · 판형 ${n.tw}×${n.th}mm`, `· 본문: ${pap} ${n.pages}쪽`, n.perfect ? `· 책등: ${n.s}mm${Number(C.spineFix) > 0 ? ' (알려 주신 값)' : ' (제가 어림한 값 — 맞는지 확인 부탁드립니다)'}` : null, n.f ? `· 날개: 앞뒤 각 ${n.f}mm` : '· 날개: 없음', `· 표지 파일: 펼침면 한 장 PDF ${n.W}×${n.H}mm (도련 사방 3mm 포함 ${r1(n.W + 6)}×${r1(n.H + 6)}mm), 재단선 있음`, '· 표지 종이: (    ) — 스노우 250g·아트 250g 중 추천해 주세요', '· 코팅: (무광 / 유광)', '· 부수: (    )부', '', '표지 PDF를 함께 보냅니다. 확인 부탁드립니다.'].filter(x => x != null).join('\n');
    }
    /* 책 모양으로 보기 (CSS 3D — 앞·책등·뒤) */
    function cover3D() {
      const d = A.doc, n = cvSpec(d.bookCover), pg = d.pages[0], k = 300 / n.th, kp = k / MM, sw = Math.max(1.5, n.s) * k, tw = n.tw * k, th = n.th * k;
      const face = (x0, w) => `<div class="cv3-clip" style="width:${w * k}px;height:${th}px"><div style="position:absolute;left:${-x0 * k}px;top:0;width:${n.W * MM}px;transform:scale(${kp});transform-origin:0 0">${A.sheetHTML(pg, 'screen')}</div></div>`;
      let dl = $('#dlgCv3'); if (dl) dl.remove(); dl = document.createElement('dialog'); dl.id = 'dlgCv3'; dl.className = 'nw-dlg';
      dl.innerHTML = `<div class="dhead"><h2>📖 책 모양으로 보기 <small>${n.tw}×${n.th}mm · 책등 ${n.s}mm</small></h2><button class="btn sm" data-close>닫기</button></div><div class="dbody" style="width:min(720px,92vw)"><div class="cv3-stage"><div class="cv3-book" style="width:${tw}px;height:${th}px;--sw:${sw}px">
        <div class="cv3-f" style="transform:translateZ(${sw / 2}px)">${face(n.x.f, n.tw)}</div><div class="cv3-b" style="transform:rotateY(180deg) translateZ(${sw / 2}px)">${face(n.x.b, n.tw)}</div>
        <div class="cv3-s" style="width:${sw}px;transform:translateX(${-sw / 2}px) rotateY(-90deg)">${n.s ? face(n.x.s, n.s) : ''}</div><div class="cv3-e" style="width:${sw}px;left:${tw - sw / 2}px;transform:rotateY(90deg)"></div><div class="cv3-t" style="height:${sw}px;width:${tw}px;transform:translateY(${-sw / 2}px) rotateX(90deg)"></div></div></div>
        <div class="row" style="justify-content:center;gap:6px;margin-top:10px"><button class="btn sm" data-v="24">앞에서</button><button class="btn sm" data-v="68">책등 쪽</button><button class="btn sm" data-v="156">뒤에서</button><input type="range" min="-30" max="200" value="24" data-r style="width:200px"></div><p class="hint" style="text-align:center">화면으로 보는 어림 모양입니다 — 끌개로 돌려 보세요. 다 보면 「닫기」 또는 Esc. 실제 색은 종이·코팅에 따라 조금 달라집니다.</p></div>`;
      document.body.appendChild(dl); const bk = dl.querySelector('.cv3-book'), set = v => { bk.style.transform = `rotateX(-8deg) rotateY(${v}deg)`; dl.querySelector('[data-r]').value = v; }; set(24);
      dl.onclick = e => { if (e.target.closest('[data-close]')) dl.close(); const b = e.target.closest('[data-v]'); if (b) set(Number(b.dataset.v)); }; dl.oninput = e => { if (e.target.dataset.r != null) set(Number(e.target.value)); }; dl.showModal();
    }
    /* 표지 문서의 왼쪽 패널 */
    let cvCache = null, cvHint = null; /* cvHint: 책에서 표지를 열 때 지금 본문 쪽 수를 넘겨 줌 */
    function coverSide(body) {
      if (!open.has('cv-seen')) { open.add('cv-seen'); open.add('cvsize'); } /* 표지 문서를 처음 열면 책등·날개 칸을 펼쳐 둠 */
      const d = A.doc, C = d.bookCover, n = cvSpec(C), sec = (id, title, inner) => `<details class="bk-sec2" data-sec="${id}" ${open.has(id) ? 'open' : ''}><summary>${title}</summary><div class="bk-in">${inner}</div></details>`;
      const bar = `<div class="cv-bar">${cvZones(n).map(([k, , w]) => `<span class="${k}" style="flex:${Math.max(w, n.W * 0.06)} 0 0"><b>${CV_LAB[k]}</b>${r1(w)}</span>`).join('')}</div>`;
      const nb = cvCache ? cvCache.filter(x => x.lv === 'bad').length : 0, nw = cvCache ? cvCache.filter(x => x.lv === 'warn').length : 0;
      const ck = cvCache ? `<div class="bk-light ${nb ? 'bad' : nw ? 'warn' : 'ok'}"><i></i><b>${nb ? `꼭 고칠 것 ${nb}개` : nw ? '인쇄는 되지만 살펴볼 것' : '인쇄소에 보낼 준비 끝'}</b><span>${nb ? `⛔ ${nb}` : ''}${nw ? ` ⚠️ ${nw}` : ''}</span></div><div class="bk-pf">${cvCache.map((x, i) => `<div class="bk-pfi ${x.lv}">${x.lv === 'ok' ? '✅' : x.lv === 'bad' ? '⛔' : '⚠️'} <span>${esc(x.msg)}</span>${x.fix === 'bleed' ? `<button class="btn sm primary" data-cvfix="${i}">3mm로</button>` : x.fix === 'sel' ? `<button class="btn sm" data-cvfix="${i}">고르기</button>` : ''}</div>`).join('')}</div>` : '';
      const pap = PAPERS.map(p => `<option value="${p[0]}" ${C.paper === p[0] ? 'selected' : ''}>${esc(p[1])}${p[2] ? ` · ${p[2]}mm` : ''}</option>`).join('');
      body.innerHTML = `<div class="bk-top"><b>📕 ${esc(C.title)} — 표지 펼침면</b><small>펼침 ${n.W}×${n.H}mm · 도련 3mm 포함 ${r1(n.W + 6)}×${r1(n.H + 6)}mm</small>${bar}
          <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button class="btn primary sm" data-cv="3d">📖 책 모양으로 보기</button>${C.bookId ? `<button class="btn sm" data-cv="back">📚 본문으로 돌아가기</button>` : ''}</div></div>
        <div class="bk-secbar"><button type="button" class="btn sm" data-cv="openall">⊞ 모두 펼치기</button><button type="button" class="btn sm" data-cv="closeall">⊟ 모두 접기</button></div>
        ${cvHint && cvHint.id === d.docId && cvHint.pages !== n.pages ? `<div class="bk-light warn" style="flex-wrap:wrap"><i></i><b>본문이 지금 ${cvHint.pages}쪽입니다</b><span style="flex-basis:100%;font-weight:400;font-size:12px">표지는 ${n.pages}쪽 기준(책등 ${n.s}mm)으로 되어 있습니다.</span><button class="btn sm primary" data-cv="sync">본문 ${cvHint.pages}쪽에 맞추기 (책등 ${cvSpec(Object.assign({}, C, { pages: cvHint.pages })).s}mm)</button></div>` : ''}
        ${sec('cvsize', '📏 책등 · 날개', `<div class="grid2"><label class="f"><span>본문 쪽 수 (표지 빼고)</span><input type="number" min="2" step="2" data-cvi="pages" value="${n.pages}"></label></div><div class="bk-lb">📚 제본</div>${pick('cv', 'bind', n.perfect ? 'perfect' : 'saddle', [['perfect', IC.perfect, '무선', '무선 — 책등 있음'], ['saddle', IC.saddle, '중철', '중철 — 책등 없음 (스테이플)']])}
          ${n.perfect ? `<label class="f"><span>본문 종이</span><select data-cvi="paper">${pap}</select></label>
          <div class="grid2"><label class="f"><span>종이 1장 두께(mm)</span><input type="number" min="0.04" max="0.4" step="0.005" data-cvi="thick" value="${n.thick}"></label><label class="f"><span>인쇄소가 알려 준 책등(mm)</span><input type="number" min="0" step="0.5" data-cvi="spineFix" value="${Number(C.spineFix) || ''}" placeholder="비우면 어림값"></label></div>
          <p class="hint" style="margin-top:0">책등 = 본문 ${n.pages}쪽 ÷ 2 = ${n.sheets}장 × ${n.thick}mm + 표지·풀 ${n.board}mm ≈ <b>${n.calc}mm</b>${Number(C.spineFix) > 0 ? ` → 인쇄소 값 <b>${n.s}mm</b> 씀` : ''}. 종이마다 두께가 조금 달라 <b>인쇄소에 물어 확정</b>하는 것이 가장 정확합니다.</p>` : '<p class="hint" style="margin-top:0">중철은 반으로 접어 스테이플로 찍으므로 책등이 없습니다 — 뒤표지와 앞표지가 바로 붙습니다.</p>'}
          <div class="bk-lb">📐 날개 <small>표지를 안으로 접는 부분 · 보통 70~100mm</small></div><div class="pk">${[0, 70, 80, 90, 100].map(v => `<button type="button" class="pk-b${n.f === v ? ' on' : ''}" data-cvflap="${v}" title="${v ? `날개 ${v}mm — 앞날개엔 지은이, 뒷날개엔 도장 소개` : '날개 없음'}"><span class="pk-ic">${SV('0 0 40 26', v ? `<path d="M10 3h20v20H10z" fill="#fff"/><path d="M10 3H${10 - Math.round(v / 14)}v20H10M30 3h${Math.round(v / 14)}v20H30" stroke-dasharray="2 1.4"/>` : '<path d="M10 3h20v20H10z" fill="#fff"/>', 40, 26)}</span><span class="pk-t">${v ? v + 'mm' : '없음'}</span></button>`).join('')}</div>
          <label class="f"><span>날개 폭 직접(mm)</span><input type="number" min="0" max="${Math.round(n.tw * 0.8)}" step="5" data-cvi="flap" value="${n.f}"></label>
          ${n.perfect && n.s < 3 ? `<p class="hint">책등이 ${n.s}mm로 얇아 책등 글씨는 넣지 않습니다 — 3mm 이상(보통 본문 50쪽쯤부터)일 때 제목·지은이를 넣을 수 있습니다</p>` : ''}${n.perfect && n.s >= 3 ? `<div class="grid3"><label class="f"><span>책등 제목</span><input type="text" data-cvt="title" value="${esc(C.title || '')}"></label><label class="f"><span>지은이</span><input type="text" data-cvt="author" value="${esc(C.author || '')}"></label><label class="f"><span>펴낸 곳</span><input type="text" data-cvt="pub" value="${esc(C.pub || '')}"></label></div>` : ''}
          ${n.perfect && n.s >= 3 ? `<label class="chk"><input type="checkbox" data-cvi="spineOn" ${C.spineOn !== false ? 'checked' : ''}> 책등에 제목·지은이·펴낸 곳 넣기 (3mm 이상 · 위에서 아래로 읽게)</label><button class="btn sm" data-cv="respine">책등 글씨 다시 맞추기</button>` : ''}
          ${more('본문 쪽 수·종이·날개를 바꾸면 펼침면 너비가 바뀌고 앞표지·날개의 글·사진은 접는 선을 따라 함께 옮겨집니다. 분홍 점선은 접는 선, 회색 점선 안쪽이 글자 안전 자리입니다(화면에만 보임).', '접는 선·안전 자리')}`)}
        ${sec('cvbg', '🖼 바탕 사진', `<p class="hint" style="margin-top:0">사진 한 장을 표지 바탕으로 깝니다 — 도련(사방 3mm)까지 덮고 글 아래에 놓입니다. 300dpi가 되려면 펼침 전체는 가로 ${Math.round((n.W + 6) / 25.4 * 300)}픽셀, 앞표지는 ${Math.round((n.tw + 3) / 25.4 * 300)}픽셀쯤 필요합니다.</p>
          <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm primary" data-cv="bgall">펼침 전체에 사진</button><button class="btn sm" data-cv="bgfront">앞표지에만 사진</button></div><p class="hint">사진 위 글이 잘 안 읽히면 사진을 누르고 오른쪽에서 밝기·흐리게를 조절하세요.</p>`)}
        ${sec('cvbar', '📊 ISBN 바코드 · 정가', `<p class="hint" style="margin-top:0">팔 책은 뒤표지 오른쪽 아래에 ISBN 바코드(부가기호 포함)와 정가를 넣습니다. 비매품이면 넣지 않아도 됩니다.</p>
          <div class="grid2"><label class="f"><span>ISBN (13자리)</span><input type="text" data-cvb="isbn" value="${esc(C.isbn || '')}" placeholder="979-11-…"></label><label class="f"><span>부가기호 (5자리)</span><input type="text" data-cvb="addCode" maxlength="5" value="${esc(C.addCode || '')}" placeholder="13690"></label><label class="f"><span>정가 (원)</span><input type="text" data-cvb="price" value="${esc(C.price || '')}" placeholder="15000"></label></div>
          ${C.isbn ? (isbnCheck(C.isbn).ok ? '<p class="hint ok" style="margin:2px 0">✅ ISBN 검증 숫자 맞음</p>' : `<p class="hint" style="margin:2px 0;color:#c0392b">⛔ ISBN: ${esc(isbnCheck(C.isbn).msg)}</p>`) : ''}<button class="btn sm primary" data-cv="barcode">📊 뒤표지에 바코드·정가 넣기</button>`)}
        ${sec('cvqr', '🔳 QR 넣기', `<p class="hint" style="margin-top:0">도장 밴드·누리집·찾아오는 길 주소를 QR로 넣습니다 (인쇄소 관행: 뒤표지 오른쪽 아래, 가로세로 20~25mm, 흰 바탕). 넣은 뒤 꼭 휴대폰 카메라로 찍어 보세요.</p>
          <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm primary" data-cv="qrb">🔳 뒤표지에 QR</button>${n.f ? '<button class="btn sm" data-cv="qrf">🔳 뒷날개에 QR</button>' : ''}</div>`)}
        ${sec('cvcheck', '✅ 점검 · 내보내기', `<button class="btn sm" data-cv="check">🔍 점검하기</button>${ck}
          <div class="col" style="gap:6px;margin-top:10px"><button class="btn primary full" data-cv="pdf">🖨 인쇄소용 표지 PDF (펼침면 · 도련 3mm)</button><button class="btn full" data-cv="msg">✉ 인쇄소에 보낼 말 복사</button></div>`)}`;
      body.onclick = async e => {
        const sm = e.target.closest('summary'); if (sm) { const dt = sm.parentElement; setTimeout(() => { if (dt.open) open.add(dt.dataset.sec); else open.delete(dt.dataset.sec); if (dt.open && dt.dataset.sec === 'cvcheck') { cvCache = coverCheck(); A.renderSide(); } }, 0); return; }
        const fx = e.target.closest('[data-cvfix]'); if (fx && cvCache) { const it = cvCache[Number(fx.dataset.cvfix)]; if (it.fix === 'bleed') { d.bleed = 3; A.commit(); A.renderAll(); cvCache = coverCheck(); A.renderSide(); } if (it.fix === 'sel') A.selectIds([it.id]); return; }
        const fl = e.target.closest('[data-cvflap]'); if (fl) { cvApply({ flap: Number(fl.dataset.cvflap) }); cvCache = null; A.renderSide(); return; }
        const pk = e.target.closest('[data-pk]'); if (pk) { const [, key, v] = pk.dataset.pk.split('|'); cvApply({ [key]: v }); cvCache = null; A.renderSide(); return; } /* 그림 고르기 (제본) */
        const b = e.target.closest('[data-cv]'); if (!b) return; const k = b.dataset.cv;
        if (k === 'openall' || k === 'closeall') { body.querySelectorAll('details.bk-sec2').forEach(dt => { if (k === 'openall') open.add(dt.dataset.sec); else open.delete(dt.dataset.sec); }); if (k === 'openall' && !cvCache) cvCache = coverCheck(); A.renderSide(); return; }
        if (k === '3d') cover3D();
        if (k === 'bgall' || k === 'bgfront') { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.onchange = async () => { const f = inp.files[0]; if (!f) return; const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(f); }); const px = await new Promise(res => { const im = new Image(); im.onload = () => res(im.naturalWidth); im.onerror = () => res(0); im.src = url; });
            const m = cvSpec(C), b = Number(d.bleed) || 3, all = k === 'bgall', x = all ? -b : m.x.f, w = all ? m.W + 2 * b : m.tw + (m.f ? 0 : b), el = { id: A.uid(), type: 'image', src: A.addAsset(url), x: r1(x), y: -b, w: r1(w), h: r1(m.H + 2 * b), rot: 0, fit: 'cover', pos: '50% 50%', flip: false, radius: 0, opacity: 1, name: all ? '펼침 바탕 사진' : '앞표지 바탕 사진', cvPx: px };
            d.pages[0].els.unshift(el); A.commit(); A.renderAll(); A.selectIds([el.id]); const need = Math.round((w) / 25.4 * 300); A.toast(px && px < need * 0.6 ? `사진을 깔았습니다 — 다만 가로 ${px}픽셀로 작아 인쇄하면 흐릴 수 있어요 (권장 ${need}픽셀)` : '사진을 바탕으로 깔았습니다 — 글 아래에 놓였습니다'); }; inp.click(); return; }
        if (k === 'qrb' || k === 'qrf') { A.openQr(null, { where: k === 'qrb' ? '뒤표지 오른쪽 아래' : '뒷날개 아래', onMake: (ref, qr) => { const pg = d.pages[0], m = cvSpec(C), z = 22, fg = cvFg(pg.bg), sub = lumOf(pg.bg) < 0.55 ? 'rgba(255,255,255,.85)' : '#444444';
          const x = k === 'qrb' ? m.x.b + m.tw - 14 - z : m.x.fb + 8, y = k === 'qrb' ? m.th - 30 - z - 4 : m.th - 26 - z, im = { id: A.uid(), type: 'image', src: ref, x: r1(x), y: r1(y), w: z, h: z, rot: 0, fit: 'contain', pos: '50% 50%', flip: false, radius: 0, opacity: 1, name: 'QR 코드 (' + qrName(qr.text) + ')', qr };
          const cap = Object.assign({}, A.TEXT_DEF, { id: A.uid(), text: qrCap(qr.text).replace('찍으면 ', '찍으면\n'), x: r1(k === 'qrb' ? x - 44 : x + z + 3), y: r1(y + z - 10), w: k === 'qrb' ? 41 : Math.max(20, m.f - z - 19), h: 10, size: 7, lh: 1.45, color: sub, align: k === 'qrb' ? 'right' : 'left', valign: 'bottom', sizing: 'fixed', font: 'Pretendard', name: 'QR 설명' });
          pg.els.push(im, cap); A.commit(); A.renderAll(); A.selectIds([im.id]); A.toast('QR을 넣었습니다 — 휴대폰 카메라로 찍어 확인해 보세요'); } }); return; }
        if (k === 'barcode') { const im = barcodeOnCover(C); if (im) { cvCache = null; A.toast('바코드를 넣었습니다 — 인쇄 전 휴대폰 바코드 앱으로 찍어 숫자를 꼭 확인하세요'); A.renderSide(); } return; }
        if (k === 'back') A.openPrevDoc(C.bookId, C.bookName);
        if (k === 'sync' && cvHint) { cvApply({ pages: cvHint.pages }); cvHint = null; cvCache = null; A.renderSide(); }
        if (k === 'respine') { cvSpineEls(d, cvSpec(C)); A.commit(); A.renderAll(); A.toast(`책등 ${n.s}mm에 맞춰 책등 글씨를 다시 앉혔습니다`); }
        if (k === 'check') { cvCache = coverCheck(); open.add('cvcheck'); A.renderSide(); }
        if (k === 'pdf') { cvCache = coverCheck(); const bad = cvCache.filter(x => x.lv === 'bad'); if (bad.length && !window.confirm(`꼭 고칠 것이 ${bad.length}개 있습니다:\n\n${bad.map(x => '· ' + x.msg).join('\n')}\n\n그래도 표지 PDF를 만들까요?`)) { open.add('cvcheck'); A.renderSide(); return; } if (!(Number(d.bleed) > 0)) d.bleed = 3; d.cropMarks = true; A.commit(); A.openDownload('pdfprint'); open.add('cvcheck'); A.renderSide(); }
        if (k === 'msg') { const m = coverMsg(); try { await navigator.clipboard.writeText(m); A.toast('인쇄소에 보낼 말을 복사했습니다 — 문자·메일에 붙여 넣으세요'); } catch (er) { window.prompt('아래 글을 복사하세요', m); } }
      };
      body.onchange = e => { const t = e.target; if (t.dataset.cvb) { C[t.dataset.cvb] = t.value.trim(); A.commit(); cvCache = null; A.renderSide(); return; } if (t.dataset.cvt) { C[t.dataset.cvt] = t.value.trim(); cvSpineEls(d, cvSpec(C)); A.commit(); A.renderAll(); A.toast('책등 글씨를 바꿨습니다'); return; } const k = t.dataset.cvi; if (!k) return; let v = t.type === 'checkbox' ? t.checked : t.type === 'number' ? Number(t.value) : t.value;
        if (k === 'pages' && v % 2) { v += 1; A.toast(`책은 짝수 쪽이라 ${v}쪽으로 셈합니다`); }
        const patch = { [k]: v }; if (k === 'paper') { const p = PAPERS.find(q => q[0] === v); if (p && p[2]) patch.thick = p[2]; } if (k === 'thick') patch.paper = (PAPERS.find(q => q[2] === v) || ['custom'])[0];
        cvApply(patch); cvCache = null; A.renderSide(); };
    }
    /* 본문(책) 문서 패널의 「표지 펼침면」 칸 */
    function coverSecHTML() {
      const d = A.doc, B = B_(), cv = Object.assign({ paper: 'mojo80', thick: 0.1, flap: 0, spineFix: 0 }, d.book.cv || {}), N = interiorN(d), n = cvSpec({ tw: d.w, th: d.h, pages: N, thick: cv.thick, flap: cv.flap, bind: B.bind, spineFix: cv.spineFix }), cm = d.book.coverMade;
      const moved = cm && cm.pages !== n.pages;
      return `<div class="cv-strip">${[n.f ? ['뒷날개', 0.6] : null, ['뒤표지', 1.4], n.perfect ? ['책등', 0.35] : null, ['앞표지', 1.4], n.f ? ['앞날개', 0.6] : null].filter(Boolean).map(([t, w]) => `<span style="flex:${w} 0 0">${t}</span>`).join('')}</div><p class="hint" style="margin-top:0">📕 표지는 본문과 따로 펼침면 한 장 · 책등 두께는 쪽 수와 종이로 저절로</p>
        <div class="grid2"><label class="f"><span>본문 종이</span><select data-bcv="paper">${PAPERS.map(p => `<option value="${p[0]}" ${cv.paper === p[0] ? 'selected' : ''}>${esc(p[1])}</option>`).join('')}</select></label><label class="f"><span>날개(mm, 0 = 없음)</span><input type="number" min="0" step="5" data-bcv="flap" value="${n.f}"></label></div>
        ${cv.paper === 'custom' ? `<label class="f"><span>종이 1장 두께(mm)</span><input type="number" step="0.005" min="0.04" data-bcv="thick" value="${n.thick}"></label>` : ''}
        <div class="cv-sum">본문 <b>${n.pages}쪽</b> → 책등 <b>${n.perfect ? n.s + 'mm' : '없음(중철)'}</b> · 펼침 <b>${n.W}×${n.H}mm</b></div>
        ${moved ? `<p class="hint" style="color:#b45309">⚠️ 표지를 만든 뒤 본문이 ${cm.pages}쪽 → ${n.pages}쪽으로 바뀌었습니다 (책등 ${cm.s} → ${n.s}mm). 「📕 만든 표지 열기」를 누르면 한 번에 맞출 수 있습니다.</p>` : cm ? `<p class="hint">${new Date(cm.at).toLocaleDateString('ko-KR')}에 표지를 만들었습니다 (본문 ${cm.pages}쪽 · 책등 ${cm.s}mm)</p>` : ''}
        ${cm && cm.id ? `<button class="btn primary full" data-bk="opencover">📕 만든 표지 열기</button><button class="btn full" data-bk="mkcover" style="margin-top:6px">표지를 처음부터 새로 만들기</button>` : `<button class="btn primary full" data-bk="mkcover">📕 표지 펼침면 만들기</button>`}`;
    }

    /* 책 공방 단계 띠: ① 책 정보·원고 → ② 꾸미기 → ③ 점검 → ④ 인쇄소 (누르면 그 칸으로 — 순서를 강제하지 않음) */
    const STEPS = [['story', '원고', ['tpl', 'setup', 'story', 'find']], ['styles', '꾸미기', ['styles', 'master', 'toc', 'cover']], ['check', '점검', ['links', 'check']], ['out', '인쇄소', ['out']]];
    const NEXT = { tpl: ['story', '원고'], setup: ['story', '원고'], story: ['find', '찾아 바꾸기 · 원고 다듬기'], styles: ['master', '머리글 · 쪽 번호'], master: ['toc', '차례'], toc: ['cover', '표지'], cover: ['links', '사진 목록'], check: ['out', '인쇄소에 보내기'] }; /* 칸 맨 아래 「다음 →」 (초보 UX: 순서를 따라가기 쉽게) */
    function stepsHTML(focus) { const bad = pfCache ? pfCache.filter(x => x.lv === 'bad').length : -1; return `<div class="bk-steps" role="group" aria-label="책 만드는 순서">${STEPS.map(([k, t, ks], i) => `<button type="button" data-bktab="${k}" class="${ks.includes(focus) ? 'on' : ''}${k === 'check' && bad === 0 ? ' ok' : ''}" title="${i + 1}단계 — ${t}"><i>${i + 1}</i>${t}</button>`).join('<span aria-hidden="true">›</span>')}</div>`; }
    /* 인쇄소에 보내기 칸 (인디자인 패키지·내보내기): 점검 → 본문 PDF → 표지 PDF → 보낼 말, 보낼 것 세 가지를 한눈에 */
    function outHTML(B, nb, nw) {
      const d = A.doc, cm = d.book.coverMade, N = interiorN(d), saddle = B.bind === 'saddle', pad = saddle ? (4 - d.pages.length % 4) % 4 : d.pages.length % 2;
      const light = pfCache ? `<span class="bk-o-st ${nb ? 'bad' : nw ? 'warn' : 'ok'}">${nb ? `⛔ 꼭 고칠 것 ${nb}개` : nw ? `⚠️ 살펴볼 것 ${nw}개` : '✅ 준비 끝'}</span>` : '<span class="bk-o-st"><span class="spin"></span> 살피는 중…</span>';
      return `<ol class="bk-out">
          <li><div><b>점검</b>${light}<small>넘친 글·쪽 수·안전 여백·사진 해상도·도련</small></div><button class="btn sm" data-bktab="check">자세히</button></li>
          <li><div><b>본문 PDF</b><small>${Math.round(d.w)}×${Math.round(d.h)}mm · ${d.pages.length}쪽${pad ? ` <b style="color:#c0392b">(${saddle ? '중철은 4의 배수' : '짝수 쪽'}이어야 함 — 점검에서 빈 쪽 더하기)</b>` : ''} · 낱쪽 · 도련 3mm</small><small>글이 많은 책은 <b>벡터</b>(글자 선명·먹 1도·가벼움 — 인쇄 창에서 「PDF로 저장」) · 재단선이 필요하면 <b>그림 PDF</b></small><span class="bk-o-btns"><button class="btn sm primary" data-bk="pdfv" title="글자를 선으로 그대로 담은 PDF — 인쇄 창이 열리면 대상에서 「PDF로 저장」">🖨 벡터 PDF</button><button class="btn sm" data-bk="pdf" title="300dpi 그림 PDF · 재단선 포함 — 파일이 큼">그림 PDF</button></span></div></li>
          <li><div><b>표지 PDF</b><small>${cm && cm.id ? `${new Date(cm.at).toLocaleDateString('ko-KR')}에 만듦 · 본문 ${cm.pages}쪽 기준${cm.pages !== N + N % 2 ? ' <b style="color:#b45309">— 지금 본문과 쪽 수가 다름, 열어서 맞추기</b>' : ''}` : '펼침면 한 장 (뒤표지·책등·앞표지) — 아직 안 만듦'}</small></div>${cm && cm.id ? '<button class="btn sm primary" data-bk="opencover">📕 표지 열기</button>' : '<button class="btn sm primary" data-bk="mkcover">📕 만들기</button>'}</li>
          <li><div><b>인쇄소에 보낼 말</b><small>판형·쪽 수·제본·종이를 적은 글 — 문자·메일에 붙여 넣기</small></div><button class="btn sm" data-bk="copymsg">✉ 복사</button></li></ol>
        <div class="bk-send"><b>인쇄소에 보낼 것 세 가지</b><span>① 본문 PDF</span><span>② 표지 PDF</span><span>③ 보낼 말</span></div>
        <div class="bk-lb">전자책 · 집에서 · 화면으로</div><div class="col" style="gap:6px"><button class="btn full" data-bk="epub" title="휴대폰·전자책 앱에서 글자 크기를 바꿔 읽는 책(EPUB 3, 리플로우) — 원고·차례·사진·각주·표지 그림이 들어갑니다 (인디자인 「EPUB 내보내기」)">📱 전자책(EPUB) 만들기</button><button class="btn full" data-bk="pdfmark" title="인쇄 창으로 저장한 PDF를 골라 주면, 부·장·절 제목을 PDF 책갈피(왼쪽 목차)로 넣은 새 PDF를 내려받습니다 — 화면으로 읽는 PDF·전자 납본용">📑 저장한 PDF에 책갈피 넣기</button><button class="btn full" data-bk="spread">📖 펼침면으로 보기</button><button class="btn full" data-bk="booklet" title="집 프린터 — 양면 인쇄 후 반으로 접어 스테이플">🏠 집에서 중철 소책자 인쇄 PDF</button></div>`;
    }
    function renderSide(body, focus) {
      const d = A.doc;
      if (focus === 'tpl' && (d.bookCover || isBook())) { tplPanel(body); return; }
      if (d.bookCover) { const ck9 = focus === 'check' || focus === 'out'; if (ck9) { open.add('cvcheck'); if (!cvCache) { try { cvCache = coverCheck(); } catch (er) {} } } coverSide(body); if (ck9) setTimeout(() => { const x = body.querySelector('[data-sec="cvcheck"]'); if (x) x.scrollIntoView({ block: 'start' }); }, 0); /* 12/13 출판 전문가: 표지 문서에서 점검·인쇄소를 눌러도 같은 화면이던 것 */ if (focus && !['cover', 'check', 'out'].includes(focus)) body.insertAdjacentHTML('afterbegin', `<div class="bk-light warn" style="flex-wrap:wrap"><i></i><b>지금은 표지 문서입니다</b><span style="flex-basis:100%;font-weight:400;font-size:12px">원고·글 모양·머리글·차례는 본문 책에서 고칩니다.${d.bookCover.bookId ? '' : ' (본문 책은 「책 공방」 홈에서 여세요)'}</span>${d.bookCover.bookId ? '<button class="btn sm primary" data-cv="back">📚 본문으로 돌아가기</button>' : ''}</div>`); return; }
      if (!isBook()) {
        body.innerHTML = `<div class="wz-card bk-hero"><div class="bk-ic">📚</div><b style="font-size:15px">책 공방</b><p class="hint" style="margin:6px 0 12px">인디자인·쿽익스프레스처럼 책을 만듭니다. 판형과 여백을 고르고 원고를 붙여 넣으면 <b>쪽이 저절로 늘어나며</b> 장 제목·쪽 번호·머리글·차례가 알아서 들어갑니다. 인성 교재·수련 교본·소식 책자·문집에 알맞습니다.</p><button class="btn primary full" data-bk="new">📚 새 책 만들기</button><button class="btn full" data-bk="convert" style="margin-top:6px">지금 문서를 책으로 (${Math.round(d.w)}×${Math.round(d.h)}mm 그대로)</button></div>
          <div class="hint" style="margin-top:10px;line-height:1.7"><b>이렇게 만들어요</b><br>① 새 책 만들기 — 책 종류·판형·여백·본문 글꼴<br>② 원고 — 붙여 넣기 · 워드(docx)·txt 불러오기<br>③ 스타일 — 장·절 제목·본문 모양을 한 번에<br>④ 머리글·쪽 번호 · 차례 — 저절로<br>⑤ 점검 → 인쇄소용 PDF</div>`;
        body.onclick = e => { const b = e.target.closest('[data-bk]'); if (!b) return; if (b.dataset.bk === 'new') openNewBook(); if (b.dataset.bk === 'convert') { convertDoc(); A.renderSide(); } };
        return;
      }
      if (focus === 'find') { findPanel(body); return; } /* 12/13 인디자인 찾기/바꾸기 */
      if (focus === 'links') { linksPanel(body); return; } /* 12/13 인디자인 링크 패널 */
      const B = B_(), S = ps(), S0 = S, lf = d.book.lastFlow || {}, pg = A.page(), st = stale();
      /* 책 공방 (12/13): 세로 메뉴 한 칸 = 한 패널. focus가 있으면 그 칸만 펼친 채(접이식 없이) 보여 줌 */
      const FOC = focus ? ({ setup: ['setup'], story: ['story'], styles: ['styles', 'typo'], master: ['master'], toc: ['toc', 'fnix'], cover: ['cover'], check: ['check'], out: ['out', 'ebook'] }[focus] || ['story']) : null;
      const sec = FOC ? (id, title, inner, extra) => FOC.includes(id) ? `<section class="bk-sec2 bk-flat" data-sec="${id}"><h3 class="bk-fh">${title}${extra || ''}</h3><div class="bk-in">${inner}</div></section>` : '' : (id, title, inner, extra) => `<details class="bk-sec2" data-sec="${id}" ${open.has(id) ? 'open' : ''}><summary>${title}${extra || ''}</summary><div class="bk-in">${inner}</div></details>`;
      const N = (k, t, v, step, min) => `<label class="f"><span>${t}</span><input type="number" data-bb="${k}" value="${v}" step="${step || 1}" min="${min == null ? 0 : min}"></label>`;
      /* 여백 그림: 쪽 그림 둘레에 위·아래·안쪽·바깥쪽 칸 — 숫자를 바꾸면 그림의 글 자리가 바로 바뀜 */
      const mgSvg = m => { const W = d.w, H = d.h, k = Math.min(92 / W, 118 / H), pw = W * k, ph = H * k, cols = Math.max(1, Number(B.cols) || 1), g = (Number(B.gutter) || 5) * k, x = m.inner * k, y = m.top * k, tw = Math.max(4, pw - (m.inner + m.outer) * k), th = Math.max(4, ph - (m.top + m.bottom) * k), cw = (tw - g * (cols - 1)) / cols;
        return `<svg viewBox="-5 -1 ${r1(pw + 7)} ${r1(ph + 2)}" width="${r1(pw + 12)}" height="${r1(ph + 2)}" aria-hidden="true"><rect x="0" y="0" width="${r1(pw)}" height="${r1(ph)}" fill="#fff" stroke="#9aa3b2" stroke-width="0.8"/><path d="M-1.5 1v${r1(ph - 2)}" stroke="#2f6fe4" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>${Array.from({ length: cols }, (_, c) => `<rect x="${r1(x + c * (cw + g))}" y="${r1(y)}" width="${r1(cw)}" height="${r1(th)}" fill="#2f6fe4" opacity=".14" stroke="#2f6fe4" stroke-width="0.6" stroke-dasharray="2 1.5"/>`).join('')}${Array.from({ length: Math.min(9, Math.floor(th / 7)) }, (_, i) => Array.from({ length: cols }, (_, c) => `<path d="M${r1(x + c * (cw + g) + 2)} ${r1(y + 5 + i * 7)}h${r1(Math.max(1, cw - 4))}" stroke="#2f6fe4" stroke-width="1" opacity=".45"/>`).join('')).join('')}</svg>`; };
      const NI = (k, t, v) => `<label class="bk-mgi"><span>${t}</span><input type="number" data-bb="${k}" value="${v}" step="0.5" min="0"></label>`;
      const mgViz = () => `<div class="bk-mg"><div class="bk-mg-t">${NI('mg.top', '위', B.mg.top)}</div><div class="bk-mg-l">${NI('mg.inner', '안쪽', B.mg.inner)}<small>제본 쪽</small></div><div class="bk-mgsvg">${mgSvg(B.mg)}</div><div class="bk-mg-r">${NI('mg.outer', '바깥쪽', B.mg.outer)}</div><div class="bk-mg-b">${NI('mg.bottom', '아래', B.mg.bottom)}</div></div>`;
      const tx = t => `<b class="pk-tx">${t}</b>`;
      const WEI = [[300, '가늘게'], [400, '보통'], [500, '중간'], [700, '굵게'], [800, '아주 굵게']];
      const fonts = cur => fontList().map(f => `<option value="${esc(f[0])}" ${f[0] === cur ? 'selected' : ''}>${esc(f[1])}</option>`).join('');
      const styleRow = k => { const s = S[k]; return `<details class="bk-ps" ${open.has('ps-' + k) ? 'open' : ''} data-sec="ps-${k}"><summary><span class="bk-psn" style="font-family:'${esc(s.font)}';font-weight:${s.weight};color:${s.color}">${PS_NAME[k]}</span><small>${s.size}pt · ${Math.round(s.lh * 100)}%</small></summary><div class="bk-psf">
          <label class="f"><span>글꼴</span><select data-ps="${k}.font">${fonts(s.font)}</select></label>
          <div class="grid2"><label class="f"><span>크기(pt)</span><input type="number" step="0.5" min="5" data-ps="${k}.size" value="${s.size}"></label><label class="f"><span>행간(%)</span><input type="number" step="5" min="100" data-ps="${k}.lhp" value="${Math.round(s.lh * 100)}"></label></div><div class="bk-lb">굵기</div>${pick('ps', k + '.weight', Number(s.weight), WEI.map(([w, t]) => [w, `<b class="pk-wt" style="font-family:'${esc(s.font)}';font-weight:${w}">가</b>`, '', t]), 'sm')}
          <div class="bk-lb">정렬</div>${pick('ps', k + '.align', s.align, [['left', IC.al('left'), '', '왼쪽'], ['center', IC.al('center'), '', '가운데'], ['right', IC.al('right'), '', '오른쪽'], ['justify', IC.al('justify'), '', '양끝 (단행본처럼 줄 끝을 반듯하게)']], 'sm')}
          <div class="grid2"><label class="f"><span>첫 줄 들여쓰기(글자)</span><input type="number" step="0.5" data-ps="${k}.indent" value="${s.indent}"></label><label class="f"><span>자간(%)</span><input type="number" step="1" data-ps="${k}.lsp" value="${Math.round((s.ls || 0) * 100)}"></label></div>
          <div class="grid3"><label class="f"><span>앞 간격(mm)</span><input type="number" step="0.5" data-ps="${k}.before" value="${s.before}"></label><label class="f"><span>뒤 간격(mm)</span><input type="number" step="0.5" data-ps="${k}.after" value="${s.after}"></label><label class="f"><span>색</span><input type="color" data-ps="${k}.color" value="${/^#[0-9a-f]{6}$/i.test(s.color) ? s.color : '#222222'}"></label></div>
          ${s.box ? `<div class="grid3"><label class="f"><span>꼬리표 글</span><input type="text" data-ps="${k}.label" value="${esc(s.label || '')}"></label><label class="f"><span>상자 바탕</span><input type="color" data-ps="${k}.bg" value="${/^#[0-9a-f]{6}$/i.test(s.bg) ? s.bg : '#eeeeee'}"></label><label class="f"><span>왼쪽 줄·꼬리표 색</span><input type="color" data-ps="${k}.barColor" value="${/^#[0-9a-f]{6}$/i.test(s.barColor) ? s.barColor : '#333333'}"></label></div>` : ''}
          ${['body', 'quote', 'list', 'small', 'tip', 'warn'].includes(k) ? `<div class="bk-lb">줄바꿈</div>${pick('ps', k + '.brk', s.brk === 'char' ? 'char' : 'word', [['word', IC.brk('word'), '어절', '어절 단위 — 낱말을 자르지 않음'], ['char', IC.brk('char'), '글자', '글자 단위 — 줄 끝이 고르고 낱말 사이가 덜 벌어짐']], 'sm')}` : ''}
          ${k === 'h1' ? `<div class="bk-lb">장 시작</div>${pick('ps', 'h1.start', s.start || 'right', [['right', IC.chStart('right'), '오른쪽 쪽', '오른쪽(홀수) 쪽에서 — 책 관행'], ['page', IC.chStart('page'), '새 쪽', '바로 다음 새 쪽에서'], ['none', IC.chStart('none'), '이어서', '앞 글에 이어서 (쪽을 넘기지 않음)']])}<label class="f"><span>장 제목 위 여백(mm)</span><input type="number" step="1" data-ps="h1.sink" value="${s.sink || 0}"></label>` : ''}
          ${['quote', 'list', 'toc2'].includes(k) ? `<label class="f"><span>왼쪽 들여쓰기(mm)</span><input type="number" step="0.5" data-ps="${k}.indentL" value="${s.indentL || 0}"></label>` : ''}
        </div></details>`; };
      const FIXT = { colophon: '판권 채우기', flow: '쪽에 반영', bleed: '3mm로', pad2: '빈 쪽 더하기', pad4: '빈 쪽 더하기', line: '원고에서 보기' };
      const nb = pfCache ? pfCache.filter(x => x.lv === 'bad').length : 0, nw = pfCache ? pfCache.filter(x => x.lv === 'warn').length : 0;
      const pf = pfCache ? `<div class="bk-light ${nb ? 'bad' : nw ? 'warn' : 'ok'}"><i></i><b>${nb ? `꼭 고칠 것 ${nb}개` : nw ? '인쇄는 되지만 살펴볼 것' : '인쇄소에 보낼 준비 끝'}</b><span>${nb ? `⛔ ${nb}` : ''}${nw ? ` ⚠️ ${nw}` : ''}</span></div><div class="bk-pf">${pfCache.map((x, xi) => `<div class="bk-pfi ${x.lv}">${x.lv === 'ok' ? '✅' : x.lv === 'bad' ? '⛔' : '⚠️'} <span>${esc(x.msg)}</span>${x.fix ? `<button class="btn sm primary" data-pffix="${xi}">${FIXT[x.fix]}</button>` : ''}${x.page != null ? `<button class="btn sm" data-goto="${x.page}">${x.page + 1}쪽</button>` : ''}</div>`).join('')}</div>` : '<p class="hint">「점검하기」를 누르면 넘친 글·쪽 수·안전 여백·사진 해상도·도련을 살핍니다.</p>';
      body.innerHTML = `<div class="bk-top"><b>📚 ${esc(B.title || d.name)}</b><small>${r1(d.w)}×${r1(d.h)}mm · ${d.pages.length}쪽 (본문 ${lf.pages || 0}쪽) · 장 ${(parse(d.bstory.md).filter(p => p.st === 'h1').length)}개</small>
          <div class="row" style="gap:6px;margin-top:8px"><button class="btn primary sm" data-bk="story">✍ 원고 편집기</button><button class="btn sm ${st ? 'warn' : ''}" data-bk="flow" title="원고·스타일을 고친 뒤 쪽을 다시 짭니다">⤵ 다시 흘리기${st ? ' ●' : ''}</button><button class="btn sm" data-bk="spread">📖 펼침면</button></div></div>
        ${FOC ? stepsHTML(focus) : `<div class="bk-secbar"><button type="button" class="btn sm" data-bk="openall" title="아래 설정 칸을 모두 펼칩니다">⊞ 모두 펼치기</button><button type="button" class="btn sm" data-bk="closeall" title="아래 설정 칸을 모두 접습니다">⊟ 모두 접기</button></div>`}
        ${sec('story', '✍ 원고', `<div class="bk-tips"><span>✍ 원고에 쓰면 쪽이 저절로</span><span>🖱 본문 두 번 누르면 그 자리 원고</span><span>🖼 사진·▦ 표·🔳 QR은 원고 편집기 위 단추</span><span title="원고 편집기에서 글자 뒤에 [^각주 글]을 쓰거나 「¹ 각주」 단추 — 그 쪽 아래에 번호와 함께 작은 글로 들어갑니다">¹ 각주는 <code>[^각주 글]</code> 또는 「¹ 각주」 단추</span></div>${more(`원고는 하나로 이어진 글입니다 — 고치면 쪽이 저절로 늘거나 줄고(인디자인 스마트 리플로·쿽 자동 상자), 장 제목(<b>#</b>)은 오른쪽 쪽에서 새로 시작합니다. 쪽 위의 본문 상자를 <b>두 번 누르면</b> 그 자리의 원고가 열립니다. <b>사진</b>은 원고 편집기의 「🖼 사진 넣기」로 원고 사이에 넣으면 글과 함께 흐르고, 쪽에서 사진을 누르면 편집(두 번 누르면 사진 편집기), 모서리를 끌면 크기가 바뀌어 다시 흐릅니다. <b>표·QR·부 제목</b>도 원고 편집기 위 단추로 넣습니다.`)}
          <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" data-bk="story">원고 편집기 열기</button><button class="btn sm" data-bk="import">📂 원고 파일 불러오기 (docx·txt)</button></div>
          <p class="hint">단락 ${lf.paras || 0}개 · ${(lf.chars || 0).toLocaleString()}자${lf.imgs ? ` · 사진 ${lf.imgs}장` : ''} → 본문 ${lf.pages || 0}쪽${lf.overflow ? ` · <b style="color:#c0392b">넘친 글 ${lf.overflow}곳</b>` : ''}</p>`)}
        ${sec('setup', '📐 판형 · 여백 · 단', `<div class="grid2"><label class="f"><span>책 제목 ({책제목})</span><input type="text" data-bb="title" value="${esc(B.title || '')}"></label><label class="f"><span>지은이 ({지은이})</span><input type="text" data-bb="author" value="${esc(B.author || '')}"></label></div>
          <div class="bk-pubinfo"><b>📇 출판 정보</b> <small>판권 쪽 · 표지 바코드에 들어갑니다</small><div class="grid2"><label class="f"><span>펴낸 곳</span><input type="text" data-bb="publisher" value="${esc(B.publisher || '나라차태권도')}"></label><label class="f"><span>펴낸이</span><input type="text" data-bb="publisherRep" value="${esc(B.publisherRep || '')}" placeholder="대표 이름"></label>
          <label class="f"><span>ISBN (13자리)</span><input type="text" data-bb="isbn" inputmode="numeric" value="${esc(B.isbn || '')}" placeholder="979-11-…"></label><label class="f"><span>부가기호 (5자리)</span><input type="text" data-bb="addCode" inputmode="numeric" maxlength="5" value="${esc(B.addCode || '')}" placeholder="13690"></label>
          <label class="f"><span>정가 (원, 비우면 비매품)</span><input type="text" data-bb="price" inputmode="numeric" value="${esc(B.price || '')}" placeholder="15000"></label><label class="f"><span>출판 등록</span><input type="text" data-bb="pubReg" value="${esc(B.pubReg || '')}" placeholder="제2026-000001호"></label></div>
          ${B.isbn ? (isbnCheck(B.isbn).ok ? '<p class="hint ok" style="margin:2px 0">✅ ISBN 검증 숫자 맞음</p>' : `<p class="hint" style="margin:2px 0;color:#c0392b">⛔ ISBN: ${esc(isbnCheck(B.isbn).msg)}</p>`) : ''}<button class="btn sm" data-bk="colophon" title="책 맨 끝 판권 글 상자의 지은이·펴낸 곳·ISBN·값을 위 정보로 고칩니다 (주소·전화·날짜는 그대로)">📄 판권 쪽 다시 채우기</button><p class="hint" style="margin:4px 0 0">팔 책이면 ISBN(국립중앙도서관 ISBN 서지정보유통지원시스템, 무료)과 정가를 넣고, 표지 문서에서 「바코드」를 넣으세요. 도장에서 나눠 줄 책이면 비워 두면 「비매품」.</p></div>
          <div class="bk-lb" title="누르면 쪽 크기·여백을 바꾸고 원고를 다시 흘려 넣습니다 (되돌리기 Ctrl+Z)">📐 판형 <small>지금 ${Math.round(d.w)}×${Math.round(d.h)}mm</small></div><div class="nb-trims bk-trims">${TRIMS.filter(t => t[0] !== 'custom').map(t => `<button class="nb-trim ${Math.abs(d.w - t[2]) < 0.6 && Math.abs(d.h - t[3]) < 0.6 ? 'on' : ''}" data-bktrim="${t[0]}" title="${esc(t[4])}"><b>${t[1]}</b><small>${t[2]}×${t[3]}mm</small></button>`).join('')}</div>
          <div class="bk-lb">📏 여백 <small>mm · 숫자를 바꾸면 그림이 바로 바뀜</small></div>${mgViz()}
          <div class="bk-lb">▥ 단</div>${pick('bb', 'cols', Math.max(1, Number(B.cols) || 1), [[1, IC.col(1), '1단'], [2, IC.col(2), '2단'], [3, IC.col(3), '3단']])}${Number(B.cols) > 1 ? `<div class="grid2">${N('gutter', '단 사이(mm)', B.gutter, 0.5)}</div>` : ''}
          <div class="bk-lb">📚 제본</div>${pick('bb', 'bind', B.bind === 'saddle' ? 'saddle' : 'perfect', [['perfect', IC.perfect, '무선', '무선 — 책등을 풀로 붙임 (두꺼운 책·단행본)'], ['saddle', IC.saddle, '중철', '중철 — 가운데를 스테이플로 (얇은 소책자, 4의 배수 쪽)']])}
          <div class="bk-lb">📖 쪽 배치</div>${pick('bb', 'facing', B.facing ? 'true' : 'false', [['true', IC.spread, '펼침면', '펼침면 — 홀수 쪽 오른쪽, 안쪽·바깥쪽 여백이 쪽마다 뒤집힘 (책)'], ['false', IC.single, '한 쪽씩', '한 쪽씩 — 모든 쪽 여백이 같음 (낱장 인쇄물)']])}
          <div class="pk-tgs">${tog('bb', 'guides', !!B.guides, IC.eye, '여백·단 안내선', '여백·단 안내선 보기 (화면에만 — 인쇄 안 됨)')}${tog('bb', 'imgFloat', B.imgFloat !== false, IC.float, '사진 자리 맞춤', '사진이 남은 자리에 안 들어가면 뒤 글로 빈자리를 먼저 채우고 사진은 다음 쪽 위로')}</div>
          <p class="hint">📐 책 크기는 프로젝트 → 크기 바꾸기 · 도련 ${Number(d.bleed) || 0}mm</p>`)}
        ${sec('styles', '🅰 단락 스타일', `<p class="hint" style="margin-top:0">🅰 하나를 고치면 책 전체의 같은 단락이 함께 바뀝니다</p><div class="bk-lb">🎨 책 색 <small>장·절 제목과 장 번호 색을 한 번에 (인디자인 색상 견본)</small></div><div class="swrow bk-sw">${BOOK_SW.map(([c, t]) => `<button type="button" class="swb${String((S0.h1 || {}).color || '').toUpperCase() === c ? ' on' : ''}" data-bksw="${c}" style="background:${c}" title="${t}"></button>`).join('')}</div>${String((S0.h1 || {}).color || '#000000').toUpperCase() !== '#000000' ? '<p class="hint" style="margin:2px 0 6px">색 제목은 컬러(4도) 인쇄입니다 — 흑백(1도)으로 찍을 책이면 검정을 고르세요</p>' : ''}${PS_ORDER.map(styleRow).join('')}<button class="btn sm" data-bk="psreset" style="margin-top:6px">기본 스타일로 되돌리기</button>`)}
        ${sec('typo', '✒ 조판 다듬기', `<div class="bk-lb">🔠 책 전체 글자 <small>본문 ${S0.body.size}pt · 행간 ${Math.round(S0.body.lh * 100)}%</small></div><div class="pk"><button type="button" class="pk-b" data-bk="fsz-" title="모든 단락 스타일 글자를 0.5pt씩 작게"><span class="pk-ic"><b class="pk-wt" style="font-size:13px">가</b></span><span class="pk-t">작게</span></button><button type="button" class="pk-b" data-bk="fsz+" title="모든 단락 스타일 글자를 0.5pt씩 크게"><span class="pk-ic"><b class="pk-wt" style="font-size:20px">가</b></span><span class="pk-t">크게</span></button></div>
          <div class="bk-lb">↩ 본문 줄바꿈</div>${pick('ps', 'body.brk', S0.body.brk === 'char' ? 'char' : 'word', [['char', IC.brk('char'), '글자 · 양끝', '글자 단위 + 양끝 맞춤 — 단행본처럼 줄 끝이 반듯'], ['word', IC.brk('word'), '어절', '어절 단위 — 낱말이 갈리지 않게 (교재·아이 책)']])}
          <div class="pk-tgs">${tog('bb', 'chapNum', B.chapNum === true, tx('제1장'), '장 번호', '장 제목 위에 「제1장」 번호 붙이기 (차례에도) — 번호를 뺄 장은 제목 끝에 {번호없음}')}${tog('bb', 'typo', B.typo !== false, tx('“ ”'), '글 다듬기', '"곧은 따옴표" → “둥근 따옴표”, 숫자와 단위(3쪽·10명)가 줄 끝에서 갈리지 않게')}${tog('bb', 'tighten', B.tighten !== false, tx('끝줄 ↑'), '짧은 끝줄 당기기', '단락 끝줄에 한두 글자만 남으면 자간을 살짝 좁혀 윗줄로 당기기')}</div>
          <p class="hint">원고는 그대로 두고 쪽에 앉힐 때만 다듬습니다 · 장 번호를 뺄 장은 제목 끝에 {번호없음}</p>`)}
        ${sec('master', '🗂 머리글 · 쪽 번호 (마스터)', `<div class="grid2"><label class="f"><span>📖 왼쪽 쪽 머리글</span><input type="text" data-bb="headL" value="${esc(B.headL || '')}" placeholder="{책제목}"></label><label class="f"><span>오른쪽 쪽 머리글 📖</span><input type="text" data-bb="headR" value="${esc(B.headR || '')}" placeholder="{장제목}"></label></div>
          <div class="bk-chips">${['{책제목}', '{장제목}', '{절제목}', '{지은이}'].map(t => `<code title="머리글 칸에 써 넣으면 쪽마다 알맞은 글로 바뀜">${t}</code>`).join('')}</div>${more('<b>{장제목}</b>은 그 쪽의 장, <b>{절제목}</b>은 그 쪽의 절로 바뀝니다(인디자인 \'머리글 변수\'). 장이 시작하는 쪽과 빈 쪽에는 머리글이 없습니다.')}
          <div class="bk-lb">🔢 쪽 번호 자리</div>${pick('bb', 'pos', B.pos || 'outer', [['outer', IC.pnum('outer'), '바깥쪽'], ['center', IC.pnum('center'), '가운데'], ['inner', IC.pnum('inner'), '안쪽']])}
          <div class="bk-lb">번호 모양</div>${pick('bb', 'style', B.style || 'n', [['n', '', '1'], ['dash', '', '- 1 -'], ['p', '', 'p.1']], 'txt')}
          <div class="bk-lb">🔢 번호 매기기 <small>인디자인 「번호 매기기 및 섹션」</small></div>${pick('bb', 'numFrom', B.numFrom === 'body' ? 'body' : 'all', [['all', '', '책 첫 쪽부터', '표지를 1쪽으로 세어 끝까지 이어서 (앞부분 번호는 감춤)'], ['body', '', '본문부터 1쪽', '첫 장(본문 첫 쪽)이 1쪽 — 속표지·차례·머리말은 세지 않음 (단행본 관행)']], 'txt')}${B.numFrom === 'body' ? `<div class="pk-tgs">${tog('bb', 'frontRoman', !!B.frontRoman, tx('i ii'), '앞부분 로마 숫자', '차례·머리말 쪽에 i, ii, iii 번호 (번역서·학술서 관행)')}</div>` : ''}
          <div class="grid2">${N('size', '번호 글자(pt)', B.size, 0.5, 5)}${N('start', B.numFrom === 'body' ? '본문 첫 쪽 번호' : '첫 쪽 번호', B.start, 1, 1)}</div>
          <div class="pk-tgs">${tog('bb', 'rule', !!B.rule, IC.rule, '머리글 아래 선')}${tog('pgm', 'noMaster', !!pg.noMaster, tx('∅'), `지금 쪽(${A.cur + 1}쪽) 번호·머리글 빼기`, '지금 쪽만 머리글·쪽 번호를 뺌 (인디자인 [없음] 마스터)')}</div>`)}
        ${sec('toc', '📑 차례', `<p class="hint" style="margin-top:0">📑 장·절 제목과 쪽 번호로 저절로 — 원고를 고치면 함께 고쳐짐</p>
          <div class="bk-lb">차례에 넣을 제목</div>${pick('bb', 'tocLevel', Number(B.tocLevel || 2), [[1, IC.toc(1), '장만'], [2, IC.toc(2), '장+절'], [3, IC.toc(3), '+소제목', '장 + 절 + 소제목']])}
          <label class="f"><span>차례 제목</span><input type="text" data-bb="tocTitle" value="${esc(B.tocTitle || '차례')}"></label>
          <button class="btn sm" data-bk="toc">${d.pages.some(p => p.toc) ? '차례 새로 고침' : '차례 쪽 넣기 (본문 앞)'}</button>`)}
        ${sec('fnix', '🔍 각주 · 찾아보기', fnixHTML(B))}
        ${sec('cover', '📕 표지 펼침면 (인쇄소용 표지)', coverSecHTML())}
        ${sec('check', '✅ 점검 · 내보내기', `<button class="btn sm" data-bk="check">🔍 점검하기</button>${pf}
          ${FOC ? '' : `<div class="col" style="gap:6px;margin-top:10px"><button class="btn primary full" data-bk="pdf" title="낱쪽 PDF · 도련 3mm · 재단선 — 인쇄소에 보내는 파일">🖨 인쇄소용 PDF (도련 3mm·재단선)</button><button class="btn full" data-bk="spread">📖 펼침면으로 보기</button><button class="btn full" data-bk="booklet" title="집 프린터 — 양면 인쇄 후 반으로 접어 스테이플">🏠 집에서 중철 소책자 인쇄 PDF</button><button class="btn full" data-bk="copymsg" title="판형·쪽 수·제본·도련을 적은 글 — 문자·메일에 붙여 넣기">✉ 인쇄소에 보낼 말 복사</button></div>`}`)}
        ${FOC ? sec('out', '🖨 인쇄소에 보내기', outHTML(B, nb, nw)) : ''}${FOC ? sec('ebook', '📤 전자책 서점에 올리기', ebookHTML(B)) : ''}${FOC && NEXT[focus] ? `<button type="button" class="btn full bk-next" data-bktab="${NEXT[focus][0]}">다음: ${NEXT[focus][1]} →</button>` : ''}`;
      if (FOC && (focus === 'check' || focus === 'out') && !pfCache && !renderSide.busy) { renderSide.busy = true; preflight().then(r => { pfCache = r; }).catch(er => console.warn('점검', er)).finally(() => { renderSide.busy = false; A.renderSide(); }); } /* 점검·인쇄소 칸을 열면 저절로 살핌 */
      const applyPS = (k, f, v) => { if (!d.bstyles) d.bstyles = {}; const o = d.bstyles[k] = Object.assign({}, d.bstyles[k] || {}); let key = f; if (f === 'lhp') { key = 'lh'; v = v / 100; } if (f === 'lsp') { key = 'ls'; v = v / 100; } if (f === 'weight') v = Number(v); o[key] = v; flowSoon(80); };
      const applyBB = (k, v) => { if (k === 'tocLevel' || k === 'cols') v = Number(v); if (k === 'isbn' || k === 'addCode' || k === 'price') { v = String(v || '').trim(); setTimeout(() => A.renderSide(), 0); }
        if (k.startsWith('mg.')) { d.book.mg = Object.assign({}, A.BOOK_DEF.mg, d.book.mg || {}); d.book.mg[k.slice(3)] = v; } else d.book[k] = v;
        if (['mg.top', 'mg.bottom', 'mg.inner', 'mg.outer', 'cols', 'gutter', 'facing', 'tocLevel', 'tocTitle', 'start', 'numFrom', 'frontRoman', 'imgFloat', 'chapNum', 'typo', 'tighten', 'fnMode', 'index', 'ixCols', 'ixTitle'].includes(k)) flowSoon(80); else { A.commit(); A.renderCanvas(); } };
      body.onclick = async e => {
        const btr = e.target.closest('[data-bktrim]'); if (btr) { const T = TRIMS.find(t => t[0] === btr.dataset.bktrim); if (!T || (Math.abs(d.w - T[2]) < 0.6 && Math.abs(d.h - T[3]) < 0.6)) return;
          if (!window.confirm(`판형을 ${T[1]} (${T[2]}×${T[3]}mm)로 바꿀까요?\n\n· 여백은 새 크기에 맞게 다시 정하고 원고를 다시 흘려 넣습니다 (쪽 수가 바뀔 수 있어요)\n· 표지·판권 등 원고 아닌 요소는 「크기 조정」처럼 새 크기에 맞춥니다\n· 되돌리기 Ctrl+Z`)) return;
          A.resizeDocTo(T[2], T[3]); d.book.mg = marginsFor(T[2], T[3], d.book.kind || 'general'); await flow({ quiet: true }); open.add('setup'); A.renderSide(); A.toast(`판형을 ${T[1]} ${T[2]}×${T[3]}mm로 바꿨습니다 — 원고를 다시 흘려 넣음 · 표지 펼침면은 책등이 바뀌니 표지 칸에서 다시 만들어 주세요`); return; }
        const ixd = e.target.closest('[data-ixdel]'); if (ixd) { const t = ixd.dataset.ixdel; d.bstory.md = ixRename(d.bstory.md, t, null); await flow({ quiet: true }); open.add('fnix'); A.renderSide(); A.toast(`「${t}」을 찾아보기에서 뺐습니다 (본문 글은 그대로 · 되돌리기 Ctrl+Z)`); return; }
        const ixg = e.target.closest('[data-ixgo]'); if (ixg) { const t = ixg.dataset.ixgo, L = String(d.bstory.md || '').split('\n'); let ln = L.findIndex(l => { let hit = false; l.replace(IX_RE, (all, vis, key) => { if (String(key || vis).replace(/\s+/g, ' ').trim() === t) hit = true; return all; }); return hit; }); openStory(Math.max(0, ln)); return; }
        const pk = e.target.closest('[data-pk]'); if (pk) { const [kind, key, v0] = pk.dataset.pk.split('|'); const v = v0 === '!' ? pk.dataset.on !== '1' : v0 === 'true' ? true : v0 === 'false' ? false : /^-?\d+(\.\d+)?$/.test(v0) ? Number(v0) : v0; /* 그림 고르기 단추 */
          if (kind === 'bb') applyBB(key, v); else if (kind === 'ps') { const [k2, f2] = key.split('.'); applyPS(k2, f2, v); } else if (kind === 'pgm') { A.page().noMaster = !!v; A.commit(); A.renderCanvas(); }
          A.renderSide(); return; }
        const sm = e.target.closest('summary'); if (sm) { const dt = sm.parentElement; setTimeout(async () => { if (dt.open) open.add(dt.dataset.sec); else open.delete(dt.dataset.sec); if (dt.open && dt.dataset.sec === 'check') { pfCache = await preflight(); A.renderSide(); } }, 0); return; } /* 점검 칸을 열면 저절로 살핌 */
        const g = e.target.closest('[data-goto]'); if (g) { A.goto(Number(g.dataset.goto)); return; }
        const fx = e.target.closest('[data-pffix]'); if (fx && pfCache) { const it = pfCache[Number(fx.dataset.pffix)]; if (!it) return;
          if (it.fix === 'flow') await flow({ quiet: true });
          if (it.fix === 'bleed') { d.bleed = 3; A.commit(); }
          if (it.fix === 'pad2' || it.fix === 'pad4') { const need = it.fix === 'pad4' ? (4 - d.pages.length % 4) % 4 : d.pages.length % 2; let bi = d.pages.findIndex(p => p.back); if (bi < 0) bi = d.pages.length; for (let j = 0; j < need; j++) { const bp = A.newPage(); bp.noMaster = true; bp.label = '빈 쪽'; d.pages.splice(bi, 0, bp); } A.commit(); A.renderAll(); A.toast(`판권 앞에 빈 쪽 ${need}개를 더했습니다 — 지금 ${d.pages.length}쪽`); }
          if (it.fix === 'line') { openStory(it.line); return; }
          if (it.fix === 'colophon') fillColophon();
          pfCache = await preflight(); open.add('check'); A.renderSide(); return; }
        const bt = e.target.closest('[data-bktab]'); if (bt) { A.bookTab(bt.dataset.bktab); return; }
        if (b0(e, 'copymsg')) { const msg = printMsg(); try { await navigator.clipboard.writeText(msg); A.toast('인쇄소에 보낼 말을 복사했습니다 — 문자·메일에 붙여 넣으세요'); } catch (er) { window.prompt('아래 글을 복사하세요', msg); } return; }
        const sw = e.target.closest('[data-bksw]'); if (sw) { applyBookColor(sw.dataset.bksw); await flow({ quiet: true }); A.toast('장·절 제목 색을 바꿨습니다 — 되돌리기 Ctrl+Z'); A.renderSide(); return; }
        const b = e.target.closest('[data-bk]'); if (!b) return; const k = b.dataset.bk;
        if (k === 'colophon') { fillColophon(); pfCache = null; return; }
        if (k === 'ebpack') { b.disabled = true; try { await ebookPack(); } catch (er) { console.warn('등록 꾸러미', er); A.toast('등록 꾸러미를 만들지 못했습니다: ' + er.message, true); } finally { b.disabled = false; } return; }
        if (k === 'ebcopy') { const t = ebookInfo(B_()); try { await navigator.clipboard.writeText(t); A.toast('책 정보 글을 복사했습니다 — 서점 등록 칸에 붙여 넣으세요'); } catch (er) { window.prompt('아래 글을 복사하세요', t); } return; }
        if (k === 'pdfmark') { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/pdf,.pdf'; inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return; b.disabled = true; try { await pdfBookmarks(f); } catch (er) { console.warn('책갈피', er); A.toast('책갈피를 넣지 못했습니다: ' + er.message, true); } finally { b.disabled = false; } }; inp.click(); return; }
        if (k === 'epub') { b.disabled = true; try { await exportEpub(); } catch (er) { console.warn('전자책', er); A.toast('전자책을 만들지 못했습니다: ' + er.message, true); } finally { b.disabled = false; } return; }
        if (k === 'openall' || k === 'closeall') { body.querySelectorAll('details.bk-sec2').forEach(dt => { if (k === 'openall') open.add(dt.dataset.sec); else open.delete(dt.dataset.sec); }); if (k === 'openall' && !pfCache) { try { pfCache = await preflight(); } catch (er) {} } A.renderSide(); return; } /* 모두 펼치기·모두 접기 (팀장님 11/23) */
        if (k === 'mkcover') { if (d.book.coverMade && d.book.coverMade.id && !window.confirm('이미 만든 표지가 있습니다. 처음부터 새 표지를 만들까요? (만든 표지는 그대로 남습니다)')) return; await makeCover(); return; }
        if (k === 'opencover') { cvHint = { id: d.book.coverMade.id, pages: interiorN(d) + interiorN(d) % 2 }; const cm0 = Object.assign({}, d.book.coverMade); if (cvHint.pages !== cm0.pages) { Object.assign(d.book.coverMade, { pages: cvHint.pages, s: bookSpine(d).s }); A.commit(); } /* 표지에서 「본문 ○쪽에 맞추기」를 바로 보여 줌 */ const ok = await A.openPrevDoc(cm0.id, (B.title || d.name) + ' 표지'); if (!ok) { d.book.coverMade = cm0; cvHint = null; A.commit(); A.renderSide(); } return; }
        if (k === 'story') openStory(); if (k === 'import') importFile(md => { A.doc.bstory.md = md; flow(); });
        if (k === 'flow') { await flow(); } if (k === 'spread') A.openSpreads(); if (k === 'toc') addToc();
        if (k === 'fsz+' || k === 'fsz-') { const dz = k === 'fsz+' ? 0.5 : -0.5, cur = ps(); if (cur.body.size + dz < 7 || cur.body.size + dz > 20) { A.toast('본문 글자는 7~20pt 사이로 정합니다', true); return; } d.bstyles = d.bstyles || {}; Object.keys(cur).forEach(sk => { const o = d.bstyles[sk] = Object.assign({}, d.bstyles[sk] || {}); o.size = Math.max(6, Math.round((cur[sk].size + dz * cur[sk].size / cur.body.size) * 2) / 2); }); await flow({ quiet: true }); A.toast(`책 전체 글자를 ${dz > 0 ? '크게' : '작게'} — 본문 ${ps().body.size}pt · 본문 ${(d.book.lastFlow || {}).pages || 0}쪽`); A.renderSide(); return; }
        if (k === 'psreset') { if (confirm('단락 스타일을 처음 값으로 되돌릴까요?')) { d.bstyles = psDefaults(B.kind || 'general'); await flow({ quiet: true }); A.toast('기본 스타일로 되돌렸습니다'); } }
        if (k === 'check') { b.disabled = true; b.textContent = '살피는 중…'; pfCache = await preflight(); open.add('check'); A.renderSide(); }
        if (k === 'pdf' || k === 'pdfv') { if (stale()) await flow({ quiet: true }); pfCache = await preflight(); const bad = pfCache.filter(x => x.lv === 'bad'); if (bad.length && !window.confirm(`꼭 고칠 것이 ${bad.length}개 있습니다:\n\n${bad.map(x => '· ' + x.msg).join('\n')}\n\n그래도 인쇄소용 PDF를 만들까요?`)) { open.add('check'); A.renderSide(); return; } if (!(Number(d.bleed) > 0)) d.bleed = 3; d.cropMarks = true; { const cp = coverPagesOf(d).filter(p => !p.dlOff); if (cp.length && window.confirm(`인쇄소는 보통 표지를 펼침면 파일로 따로 받습니다.${d.book.coverMade ? '' : '\n(표지 펼침면은 아직 안 만들었습니다 — 「표지 펼침면」 칸에서 만들 수 있어요)'}\n\n본문 PDF에서 표지 ${cp.length}쪽(맨 앞)을 뺄까요?\n(빼도 화면·집 인쇄에는 그대로 있습니다)`)) cp.forEach(p => { p.dlOff = true; }); } A.commit(); A.openDownload(k === 'pdfv' ? 'pdfvector' : 'pdfprint'); open.add('check'); A.renderSide(); }
        if (k === 'booklet') { if (stale()) await flow({ quiet: true }); A.bookletPdf(); }
      };
      body.onchange = async e => {
        const t = e.target;
        if (t.dataset.ixr != null) { const old = t.dataset.ixr, nw = t.value.replace(/[{}|\n]/g, ' ').replace(/\s+/g, ' ').trim(); if (!nw || nw === old) { t.value = old; return; } d.bstory.md = ixRename(d.bstory.md, old, nw); await flow({ quiet: true }); open.add('fnix'); A.renderSide(); A.toast(`찾아보기 말 「${old}」 → 「${nw}」`); return; }
        if (t.dataset.pgm) { A.page().noMaster = t.checked; A.commit(); A.renderCanvas(); return; }
        if (t.dataset.bcv) { const k = t.dataset.bcv, cv = d.book.cv = Object.assign({ paper: 'mojo80', thick: 0.1, flap: 0, spineFix: 0 }, d.book.cv || {}); let v = t.type === 'number' ? Number(t.value) : t.value; cv[k] = v; if (k === 'paper') { const p = PAPERS.find(q => q[0] === v); if (p && p[2]) cv.thick = p[2]; } A.commit(); open.add('cover'); A.renderSide(); return; }
        if (t.dataset.ps) { const [k, f] = t.dataset.ps.split('.'); applyPS(k, f, t.type === 'number' ? Number(t.value) : t.value); return; }
        if (t.dataset.beb) { const d0 = A.doc; d0.book.eb = Object.assign({}, d0.book.eb || {}, { [t.dataset.beb]: String(t.value || '').trim() }); A.commit(); A.renderSide(); return; }
        if (t.dataset.bb) { const k = t.dataset.bb; let v = t.type === 'checkbox' ? t.checked : t.type === 'number' ? Number(t.value) : t.value; if (t.type === 'number' && t.value === '') return; applyBB(k, v); }
      };
      body.oninput = e => { const t = e.target; if (t.dataset && t.dataset.bb && t.dataset.bb.startsWith('mg.') && t.value !== '') { const m = Object.assign({}, B.mg); body.querySelectorAll('[data-bb^="mg."]').forEach(x => { if (x.value !== '') m[x.dataset.bb.slice(3)] = Number(x.value); }); const box = body.querySelector('.bk-mgsvg'); if (box) box.innerHTML = mgSvg(m); } }; /* 여백 숫자를 쓰는 동안 그림이 바로 바뀜 */
    }

    /* ---------- 머리글·쪽 번호 (마스터) — app.js masterHTML이 책 모드일 때 부름 ---------- */
    function masterHTML(pg, i) {
      const B = B_(), d = A.doc; if (pg.blank || pg.noMaster || pg.cover) return ''; const f0 = d.pages.findIndex(p => p.flow), front = f0 > 0 && i < f0; let n = A.bookNum(i);
      if (front && B.numFrom === 'body' && B.frontRoman) { const c0 = d.pages.findIndex(p => !p.cover && !p.coverBack); n = roman(i - Math.max(0, c0) + 1); } /* 속표지가 i */ /* 12/13 앞부분 로마 숫자 (인디자인 번호 매기기) */
      else { if (n == null) return ''; if (B.frontNum !== true && front) return ''; }
      const right = A.isRightPage(i), L = right ? B.mg.inner : B.mg.outer, R = right ? B.mg.outer : B.mg.inner, outerAl = right ? 'right' : 'left', innerAl = right ? 'left' : 'right';
      const tok = s => String(s || '').split('{책제목}').join(B.title || '').split('{지은이}').join(B.author || '').split('{장제목}').join(pg.chap || '').split('{절제목}').join(pg.sec || pg.chap || '');
      /* 앞붙이(속표지·차례)에는 쪽 번호·머리글 없음 — 책 관행 (로마 숫자를 켜면 번호만) */
      const head = front || pg.chapOpen || pg.toc ? '' : tok(right ? B.headR : B.headL).trim();
      const f = `font-family:'${esc(B.font || 'Pretendard')}','Noto Sans KR',sans-serif;font-size:${Number(B.size) || 8.5}pt;color:${esc(B.color || '#555')};line-height:1.2;white-space:nowrap;overflow:hidden;pointer-events:none;z-index:50;position:absolute;left:${L}mm;right:${R}mm;`;
      const num = { n: String(n), dash: `- ${n} -`, p: `p.${n}` }[B.style] || String(n), al = B.pos === 'center' ? 'center' : B.pos === 'inner' ? innerAl : outerAl;
      let h = '';
      const gapT = Math.min(5, B.mg.top * 0.3), gapB = Math.min(8, B.mg.bottom * 0.4);
      if (head) h += `<div class="mst" style="${f}top:${r1(B.mg.top - gapT)}mm;transform:translateY(-100%);text-align:${outerAl};${B.rule ? `border-bottom:0.09mm solid ${esc(B.ruleColor || '#999999')};padding-bottom:1.2mm;` : ''}">${esc(head)}</div>`;
      h += `<div class="mst" style="${f}top:${r1(d.h - B.mg.bottom + gapB)}mm;transform:translateY(-75%);text-align:${al}">${esc(num)}</div>`;
      return h;
    }
    function onFrameDbl(el) { openStory(el.flowLine); }
    /* 불러온 파일의 본문 상자 HTML 정리: 흘리기가 만드는 태그(p·span·b)와 서식 속성만 남김 (파일에 끼어든 스크립트·링크·그림 주소 차단) */
    const OK_TAG = new Set(['P', 'SPAN', 'B']), OK_CSS = new Set(['margin', 'padding', 'border-left', 'border-top', 'width', 'background', 'margin-right', 'text-indent', 'font-family', 'font-size', 'line-height', 'font-weight', 'color', 'text-align', 'text-align-last', 'letter-spacing', 'word-break', 'overflow-wrap', 'line-break', 'display', 'align-items', 'gap', 'flex', 'border-bottom', 'opacity', 'transform', 'font-variant-numeric', 'vertical-align', 'box-sizing']);
    function sanitize(html) {
      const box = document.implementation.createHTMLDocument('').createElement('div'); box.innerHTML = String(html || '');
      const walk = n => { let s = ''; n.childNodes.forEach(c => { if (c.nodeType === 3) s += esc(c.nodeValue); else if (c.nodeType === 1) { const inner = walk(c); if (!OK_TAG.has(c.tagName)) { s += inner; return; }
        const css = String(c.getAttribute('style') || '').split(';').map(x => x.trim()).filter(Boolean).filter(d => { const i = d.indexOf(':'); if (i < 0) return false; const k = d.slice(0, i).trim().toLowerCase(), v = d.slice(i + 1); return OK_CSS.has(k) && !/url\(|expression|javascript:|[<>]/i.test(v); }).join(';');
        const t = c.tagName.toLowerCase(); s += `<${t}${css ? ` style="${css.replace(/"/g, "'")}"` : ''}>${inner}</${t}>`; } }); return s; };
      return walk(box);
    }

    /* ---------- 보기 원고 (태권도 교본 예시 — 팀장님이 바꿔 쓰시도록) ---------- */
    const josa = (w, a, b) => { const c = String(w || '').trim().slice(-1), k = c.charCodeAt(0); if (k >= 0xac00 && k <= 0xd7a3) return w + ((k - 0xac00) % 28 ? a : b); return w + (/[0-9LMNRlmnr]$/.test(c) ? a : b); };
    /* ---------- 책 템플릿 (12/13 팀장님 「책 템플릿도 영상 공방처럼 책 공방으로 모두 모으고 템플릿 추가」)
       한 칸 「템플릿」에 세 가지: ① 새 책(종류별 판형·제본·견본 원고) ② 표지 디자인(앞표지에 입힘 — 제목·지은이·직접 넣은 것은 지킴) ③ 글 모양 세트(장 제목·본문 글꼴 짝) ---------- */
    let btGrp = 'all';
    const cvCtx = (x, W, H, title, author, ac, bl, br) => ({ x, W, H, title, author, ac: ac || '#1E3A8A', big: Math.round(W / 5.5), mid: Math.round(W / 9),
      T: (text, x0, y, w, h, st) => Object.assign({}, A.TEXT_DEF, { id: A.uid(), text, x: r1(x0), y: r1(y), w: r1(w), h: r1(h), sizing: 'fixed', font: 'Pretendard', lh: 1.25 }, st),
      S: (x0, y, w, h, st) => Object.assign({ id: A.uid(), type: 'shape', kind: 'rect', x: r1(x0), y: r1(y), w: r1(Math.max(0.2, w)), h: r1(Math.max(0.2, h)), rot: 0, fill: '#000000', stroke: '', strokeW: 0, radius: 0, opacity: 1, name: '' }, st),
      I: (src, x0, y, w, h, st) => Object.assign({ id: A.uid(), type: 'image', src, x: r1(x0), y: r1(y), w: r1(w), h: r1(h), rot: 0, fit: 'contain', pos: '50% 50%', flip: false, radius: 0, opacity: 1, name: '' }, st),
      full(y, h, st) { return this.S(x - bl, y, W + bl + br, h, st); } }); /* full: 앞표지 너비 전체(바깥쪽은 잘릴 여유 3mm까지) */
    const CV_TPL = [
      { id: 'classic', name: '남색 클래식', sub: '금빛 테두리 · 명조 제목 — 교본·기념 책', bg: '#1E2B5A', build: c => [
        c.S(c.x + c.W * 0.07, c.H * 0.05, c.W * 0.86, c.H * 0.9, { fill: '', stroke: '#C8A360', strokeW: 0.5, name: '금테' }),
        c.T('NARACHA TAEKWONDO', c.x + c.W * 0.1, c.H * 0.12, c.W * 0.8, 6, { size: 7, weight: 600, color: '#C8A360', align: 'center', ls: 0.25, name: '위 작은 글' }),
        c.T(c.title, c.x + c.W * 0.1, c.H * 0.27, c.W * 0.8, c.H * 0.26, { font: 'Noto Serif KR', size: c.big, weight: 700, color: '#FFFFFF', align: 'center', ls: -0.02, name: '표지 제목' }),
        c.S(c.x + c.W * 0.42, c.H * 0.57, c.W * 0.16, 0.5, { fill: '#C8A360', name: '가는 선' }),
        c.T(c.author, c.x + c.W * 0.1, c.H * 0.8, c.W * 0.8, 8, { size: 11, weight: 500, color: '#FFFFFF', align: 'center', name: '지은이' })] },
      { id: 'literary', name: '크림 문학', sub: '미색 바탕 · 왼쪽 명조 제목 — 문집·수필', bg: '#F4EDE0', build: c => [
        c.T(c.title, c.x + c.W * 0.12, c.H * 0.15, c.W * 0.76, c.H * 0.26, { font: 'Nanum Myeongjo', size: c.big, weight: 800, color: '#3B2A1E', lh: 1.3, ls: -0.03, name: '표지 제목' }),
        c.S(c.x + c.W * 0.12, c.H * 0.44, c.W * 0.14, 0.6, { fill: '#8C6A4F', name: '가는 선' }),
        c.T(c.author, c.x + c.W * 0.12, c.H * 0.47, c.W * 0.76, 8, { font: 'Nanum Myeongjo', size: 11, weight: 700, color: '#5A4535', name: '지은이' }),
        c.T('나라차태권도', c.x + c.W * 0.12, c.H * 0.88, c.W * 0.76, 6, { size: 8, weight: 600, color: '#8C6A4F', ls: 0.1, name: '펴낸 곳' })] },
      { id: 'band', name: '태권 띠', sub: '흰 바탕에 굵은 색 띠 — 교재·안내 책자', bg: '#FFFFFF', build: c => [
        c.T('나라차태권도', c.x + c.W * 0.1, c.H * 0.27, c.W * 0.8, 7, { size: 9, weight: 700, color: c.ac, align: 'center', ls: 0.2, name: '위 작은 글' }),
        c.full(c.H * 0.35, c.H * 0.27, { fill: c.ac, name: '색 띠' }), c.full(c.H * 0.62, 1.2, { fill: '#C8302E', name: '빨간 줄' }),
        c.T(c.title, c.x + c.W * 0.08, c.H * 0.39, c.W * 0.84, c.H * 0.19, { size: c.big, weight: 800, color: '#FFFFFF', align: 'center', ls: -0.03, name: '표지 제목' }),
        c.T(c.author, c.x + c.W * 0.1, c.H * 0.84, c.W * 0.8, 8, { size: 11, weight: 600, color: '#333333', align: 'center', name: '지은이' })] },
      { id: 'kids', name: '어린이 밝은', sub: '노랑 바탕 · 라차 · 둥근 글씨 — 어린이 교재·문집', bg: '#FFE89A', build: c => [
        c.T(c.title, c.x + c.W * 0.08, c.H * 0.08, c.W * 0.84, c.H * 0.24, { font: 'Jua', size: c.big, weight: 400, color: '#1E2B5A', align: 'center', lh: 1.15, name: '표지 제목' }),
        c.S(c.x + c.W * 0.18, c.H * 0.37, c.W * 0.64, c.W * 0.64, { kind: 'ellipse', fill: '#FFFFFF', name: '흰 동그라미' }),
        c.I('assets/racha/racha-highkick.webp', c.x + c.W * 0.24, c.H * 0.39, c.W * 0.52, c.W * 0.58, { name: '라차' }),
        c.T(c.author, c.x + c.W * 0.1, c.H * 0.86, c.W * 0.8, 9, { font: 'Jua', size: 13, weight: 400, color: '#1E2B5A', align: 'center', name: '지은이' })] },
      { id: 'minimal', name: '하양 단정', sub: '여백 많은 흰 표지 · 검은 선 — 지도서·보고서', bg: '#FFFFFF', build: c => [
        c.S(c.x + c.W * 0.1, c.H * 0.1, c.W * 0.8, 0.8, { fill: '#111111', name: '검은 선' }),
        c.T('NARACHA', c.x + c.W * 0.1, c.H * 0.115, c.W * 0.8, 5, { size: 7, weight: 700, color: '#111111', align: 'right', ls: 0.3, name: '위 작은 글' }),
        c.T(c.title, c.x + c.W * 0.1, c.H * 0.6, c.W * 0.8, c.H * 0.22, { size: c.mid + 4, weight: 700, color: '#111111', ls: -0.03, name: '표지 제목' }),
        c.T(c.author, c.x + c.W * 0.1, c.H * 0.86, c.W * 0.8, 7, { size: 10, weight: 500, color: '#555555', name: '지은이' })] },
      { id: 'split', name: '위아래 두 색', sub: '위는 색 · 아래는 흰색 · 라차 — 도장 소개·행사 책자', bg: '#FFFFFF', build: c => [
        c.S(c.x - 3, -3, c.W + 6, c.H * 0.58 + 3, { fill: c.ac, name: '위 색 바탕' }),
        c.T('TAEKWONDO', c.x + c.W * 0.1, c.H * 0.16, c.W * 0.8, 7, { font: 'Montserrat', size: 9, weight: 700, color: 'rgba(255,255,255,.75)', ls: 0.3, name: '위 작은 글' }),
        c.T(c.title, c.x + c.W * 0.1, c.H * 0.24, c.W * 0.8, c.H * 0.28, { font: 'Black Han Sans', size: c.big, weight: 400, color: '#FFFFFF', lh: 1.15, name: '표지 제목' }),
        c.T(c.author, c.x + c.W * 0.1, c.H * 0.66, c.W * 0.5, 16, { size: 11, weight: 600, color: '#222222', lh: 1.5, name: '지은이' }),
        c.I('assets/racha/racha-guard.webp', c.x + c.W * 0.6, c.H * 0.62, c.W * 0.32, c.H * 0.3, { name: '라차' })] },
      { id: 'forest', name: '숲 초록', sub: '짙은 초록 · 바탕체 — 시·감사 글 모음', bg: '#2F5D3A', build: c => [
        c.T(c.title, c.x + c.W * 0.12, c.H * 0.34, c.W * 0.76, c.H * 0.22, { font: 'Gowun Batang', size: c.mid + 6, weight: 700, color: '#F4EDD8', align: 'center', lh: 1.4, name: '표지 제목' }),
        c.S(c.x + c.W * 0.47, c.H * 0.27, c.W * 0.06, c.W * 0.06, { kind: 'ellipse', fill: '#E8C872', name: '점' }),
        c.T(c.author, c.x + c.W * 0.12, c.H * 0.6, c.W * 0.76, 8, { font: 'Gowun Batang', size: 11, weight: 400, color: '#D7E2C8', align: 'center', name: '지은이' }),
        c.T('나라차태권도', c.x + c.W * 0.12, c.H * 0.88, c.W * 0.76, 6, { font: 'Gowun Batang', size: 8, weight: 400, color: '#B9C9A8', align: 'center', ls: 0.15, name: '펴낸 곳' })] },
    ];
    const PSETS = [
      { id: 'serif', name: '단정한 명조', sub: '본명조 본문 + 프리텐다드 제목 — 단행본 기본', head: 'Pretendard', body: 'Noto Serif KR' },
      { id: 'classic', name: '고전 문학', sub: '나눔명조 한 벌 — 문집·수필·시', head: 'Nanum Myeongjo', body: 'Nanum Myeongjo' },
      { id: 'sans', name: '현대 고딕', sub: '본고딕 본문 + 프리텐다드 제목 — 교재·안내 책자', head: 'Pretendard', body: 'Noto Sans KR' },
      { id: 'warm', name: '따뜻한 바탕', sub: '고운바탕 본문 + 함렛 제목 — 감사 글·편지 모음', head: 'Hahmlet', body: 'Gowun Batang' },
      { id: 'kids', name: '어린이 둥근', sub: '본고딕 본문 + 주아 제목 — 어린이 교재·문집', head: 'Jua', body: 'Noto Sans KR' },
    ];
    const PS_HEADS = ['part', 'h1', 'h2', 'h3', 'tocTitle', 'tocPart', 'ixHead', 'byline'], PS_BODYS = ['body', 'list', 'center', 'small', 'tip', 'warn', 'table', 'fnote', 'toc1', 'toc2', 'ixItem'];
    /* 표지 견본 그림: 실제 만들 요소를 그대로 작게 그림 (보이는 대로 들어감) */
    function cvMini(t, wpx, title, author, ac, tw, th) {
      const W = tw || 152, H = th || 225, k = wpx / W, c = cvCtx(0, W, H, title, author, ac, 3, 3);
      return `<div class="bt-mini" style="width:${wpx}px;height:${Math.round(H * k)}px;background:${t.bg}">${t.build(c).map(e => { const st = `left:${r1(e.x * k)}px;top:${r1(e.y * k)}px;width:${r1(e.w * k)}px;height:${r1(e.h * k)}px;`;
        if (e.type === 'shape') return `<i style="${st}background:${e.fill || 'transparent'};${e.stroke ? `box-shadow:inset 0 0 0 ${Math.max(0.6, e.strokeW * k)}px ${e.stroke};` : ''}border-radius:${e.kind === 'ellipse' ? '50%' : '0'}"></i>`;
        if (e.type === 'image') return `<img src="${esc(e.src)}" alt="" loading="lazy" style="${st}object-fit:contain">`;
        return `<span style="${st}font-family:'${esc(e.font)}';font-size:${r1(e.size * PT * k)}px;font-weight:${e.weight};color:${e.color};text-align:${e.align || 'left'};line-height:${e.lh || 1.25};letter-spacing:${e.ls || 0}em">${esc(e.text)}</span>`; }).join('')}</div>`;
    }
    const isCvEl = e => e.bkTpl || e.name === '표지 제목' || e.name === '지은이';
    async function applyCover(id) {
      const t = CV_TPL.find(x => x.id === id), d = A.doc; if (!t) return;
      if (d.bookCover) { /* 표지 펼침면 문서: 앞표지 칸에만 입힘 (뒤표지·날개 글은 그대로, 글자색만 새 바탕에 맞춤) */
        const C = d.bookCover, n = cvSpec(C), pg = d.pages[0], x0 = n.x.f, inF = e => !e.cvSpine && e.x + e.w / 2 >= x0 && e.x + e.w / 2 < x0 + n.tw;
        const tEl = pg.els.find(e => inF(e) && e.name === '표지 제목'), aEl = pg.els.find(e => inF(e) && e.name === '지은이'), oldBg = pg.bg, ofg = cvFg(oldBg), nfg = cvFg(t.bg);
        const c = cvCtx(x0, n.tw, n.th, tEl ? tEl.text : C.title, aEl ? aEl.text : C.author, (KINDS[(A.doc.book && A.doc.book.kind) || ''] || {}).accent, 0, n.f ? 0 : 3);
        const keep = pg.els.filter(e => !(inF(e) && isCvEl(e))); const sub9 = bg => lumOf(bg) < 0.55 ? 'rgba(255,255,255,.82)' : '#444444', osub = sub9(oldBg); keep.forEach(e => { if (e.type !== 'text' || inF(e) || e.cvSpine) return; if (e.color === ofg) e.color = nfg; else if (e.color === osub) e.color = sub9(t.bg); }); /* 바탕이 밝기가 바뀌면 뒤표지 글자색도 따라 (펴낸 곳 회색 글 포함) */
        pg.bg = t.bg; pg.els = t.build(c).map(e => Object.assign(e, { bkTpl: id })).concat(keep); cvSpineEls(d, n); A.commit(); A.renderAll();
        A.toast(`앞표지를 「${t.name}」으로 바꿨습니다 — 뒤표지·날개 글은 그대로 두었습니다 (되돌리기 Ctrl+Z)`); return;
      }
      if (!isBook()) return; const B = B_(); let pg = d.pages.find(p => p.cover), made = false;
      if (!pg) { pg = A.newPage(t.bg); pg.label = '표지'; pg.noMaster = true; pg.cover = true; const cb = A.newPage(); cb.noMaster = true; cb.label = '표지 뒷면'; cb.blankSide = true; cb.coverBack = true; d.pages.splice(0, 0, pg, cb); made = true; }
      const tEl = pg.els.find(e => e.name === '표지 제목'), aEl = pg.els.find(e => e.name === '지은이');
      const c = cvCtx(0, d.w, d.h, tEl ? tEl.text : (B.title || d.name || '책 제목'), aEl ? aEl.text : (B.author || ''), (KINDS[B.kind] || {}).accent, 3, 3);
      pg.bg = t.bg; pg.els = t.build(c).map(e => Object.assign(e, { bkTpl: id })).concat(pg.els.filter(e => !isCvEl(e))); d.book.coverTpl = id;
      if (made) await flow({ quiet: true }); else { A.commit(); A.renderAll(); }
      A.goto(d.pages.indexOf(pg)); A.toast(`표지 쪽을 「${t.name}」으로 꾸몄습니다${made ? ' (맨 앞에 표지 쪽을 새로 넣음)' : ''} — 제목은 표지 위에서 바로 고치고, 인쇄소용 표지는 「표지」 칸에서 만드세요`);
    }
    async function applyPset(id) {
      const p = PSETS.find(x => x.id === id), d = A.doc; if (!p || !isBook()) return; ps();
      PS_HEADS.forEach(k => { d.bstyles[k] = Object.assign({}, d.bstyles[k] || {}, { font: p.head }); }); PS_BODYS.forEach(k => { d.bstyles[k] = Object.assign({}, d.bstyles[k] || {}, { font: p.body }); });
      if (p.head === 'Jua') ['part', 'h1', 'h2', 'h3', 'tocTitle'].forEach(k => { d.bstyles[k].weight = 400; }); /* 주아는 굵기가 하나뿐 */
      d.book.font = p.head === 'Jua' ? 'Pretendard' : p.head; d.book.pset = id; await flow({ quiet: true }); A.renderSide();
      A.toast(`글 모양을 「${p.name}」으로 바꿨습니다 — 장 제목 ${p.head} · 본문 ${p.body}. 크기·간격은 「글 모양」 칸에서 하나씩 고칩니다`);
    }
    /* ================= 12/13 인디자인·쿽 비교로 더한 메뉴 (팀장님 「인디자인·쿽을 분석해 우리 메뉴에서 부족한 것」) =================
       ① 찾기 — 인디자인 「찾기/바꾸기」·쿽 「찾기/바꾸기」 + 원고 다듬기 검사(인디자인 GREP 미리 설정 · 쿽 맞춤법 검사 대신)
       ② 사진 목록 — 인디자인 「링크」 패널 · 쿽 「사용 현황 → 그림」 (모든 사진의 쪽·해상도·바꾸기)
       ③ 번호 매기기 — 인디자인 「번호 매기기 및 섹션 옵션」 (본문부터 1쪽 · 앞부분 로마 숫자) → flow·masterHTML
       ④ 전자책 EPUB — 인디자인 「내보내기 → EPUB(리플로우)」 (휴대폰·전자책 서점용)
       ⑤ 책 색 — 인디자인 「색상 견본」 (장·절 제목 색을 한 번에) */
    let fdQ = '', fdR = '', fdOpen = '';
    const reEsc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    function pageOfLine(ln) { let at = -1; A.doc.pages.forEach((p, i) => { const ls = p.els.filter(e => e.flowFrame === 'body' && e.flowLine != null && e.flowLine >= 0).map(e => e.flowLine); if (ls.length && Math.min(...ls) <= ln) at = i; }); return at; }
    const pgName = i => i < 0 ? '' : `${A.bookNum(i) == null ? i + 1 : A.bookNum(i)}쪽`;
    const mdTxt = l => String(l || '').replace(/^\s*(#{1,3}\s*|>\s?|[-*•·]\s+|\[[^\]]{1,6}\]\s*)/, '');
    const FD_CHK = [
      { k: 'sp2', t: '두 칸 이상 띄어 쓴 곳', sub: '한 칸으로', re: /(\S) {2,}(?=\S)/g, fix: '$1 ', skipTbl: true },
      { k: 'tail', t: '단락 끝에 남은 빈칸', sub: '지움', re: /[ \t　]+$/g, fix: '' },
      { k: 'pun', t: '문장부호 앞 빈칸', sub: '「글 .」 → 「글.」', re: /([가-힣A-Za-z0-9)」』”’]) +([.,?!])(?=\s|$)/g, fix: '$1$2' },
      { k: 'ell', t: '마침표 셋 「...」', sub: '「…」 한 글자로 (출판 관행)', re: /\.{3,}/g, fix: '…' },
      { k: 'dup', t: '같은 말을 두 번 쓴 곳', sub: '확인만 — 「그 그」 같은 실수인지 보세요', re: /(^|[\s(「“"'])([가-힣A-Za-z]{1,8}) \2(?=[\s.,?!)」”"']|$)/g, fix: null },
      { k: 'pair', t: '괄호·따옴표 짝', sub: '확인만 — 여는 것과 닫는 것의 수가 다름', pair: true, fix: null },
    ];
    /* 일부러 겹쳐 쓰는 말(겹말·흉내말)은 「같은 말 두 번」에서 뺌 — 「천천히 천천히」·「하나 하나」 */
    const DUP_OK = /^(하나|둘|셋|천천히|조금|자꾸|가끔|어서|빨리|계속|점점|따로|오래|꼭|더|또|잘|아주|정말|너무|많이|다시|살금|사뿐|쿵|짝|딱|척|훨훨|높이|멀리|깊이|가득|차곡|하하|호호|히히|엉엉|와|야|얍|하나씩|한|두|여기|저기|구석|곳곳|집|층|날|해|조각|줄|번|씩)$/;
    function fdScan(md) {
      const R = {}; FD_CHK.forEach(c => { R[c.k] = []; });
      String(md || '').split('\n').forEach((l, ln) => { if (!l.trim()) return; const tbl = /^\s*\|/.test(l);
        FD_CHK.forEach(c => { if (c.skipTbl && tbl) return;
          if (c.pair) { const bad = [['(', ')'], ['「', '」'], ['『', '』'], ['“', '”'], ['[', ']'], ['{', '}']].filter(([a, b]) => l.split(a).length !== l.split(b).length).map(([a, b]) => a + ' ' + b); if ((l.split('"').length - 1) % 2) bad.push('" "'); if (bad.length) R[c.k].push({ ln, n: 1, why: bad.join(' · ') }); return; }
          const n = c.k === 'dup' ? [...l.matchAll(new RegExp(c.re.source, 'g'))].filter(m => !DUP_OK.test(m[2]) && !/히$/.test(m[2])).length : (l.match(new RegExp(c.re.source, 'g')) || []).length; if (n) R[c.k].push({ ln, n }); }); });
      return R;
    }
    function fdHits(md, q) { if (!q) return []; const re = new RegExp(reEsc(q), 'g'), out = []; String(md || '').split('\n').forEach((l, ln) => { const m = l.match(re); if (m) out.push({ ln, n: m.length, l }); }); return out; }
    /* 쪽에 직접 쓴 글 상자(표지·속표지·판권 등 — 원고에서 흘린 글이 아닌 것)도 찾기 */
    function fdBoxHits(q) { if (!q) return []; const out = []; A.doc.pages.forEach((p, i) => p.els.forEach(el => { if (el.type !== 'text' || el.flowFrame || el.hidden) return; const t = String(el.text || ''), n = t.split(q).length - 1; if (n) out.push({ i, el, n, l: t.replace(/\n/g, ' ') }); })); return out; }
    function fdBoxReplace(el, q, r) { const n = String(el.text || '').split(q).length - 1; if (!n) return 0; const same = el.html && el.htmlFor === el.text; el.text = String(el.text).split(q).join(r);
      if (el.html) { if (same) { const box = document.createElement('div'); box.innerHTML = el.html; const tw = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); let nd; while ((nd = tw.nextNode())) if (nd.nodeValue.indexOf(q) >= 0) nd.nodeValue = nd.nodeValue.split(q).join(r); el.html = box.innerHTML; el.htmlFor = el.text; } } return n; }
    const fdSnip = (l, q) => { const i = l.indexOf(q), a = Math.max(0, i - 14), e = i + q.length; return (a ? '…' : '') + esc(l.slice(a, i)) + '<mark>' + esc(q) + '</mark>' + esc(l.slice(e, e + 28)) + (e + 28 < l.length ? '…' : ''); };
    function findPanel(body) {
      const d = A.doc, md = d.bstory.md || '', R = fdScan(md), B = B_();
      const hitRow = h => `<div class="fd-hit"><button type="button" data-fdgo="${h.ln}" title="원고 편집기에서 이 단락 열기"><small>${pgName(pageOfLine(h.ln))}</small><span>${fdSnip(h.l, fdQ)}</span>${h.n > 1 ? `<em>${h.n}곳</em>` : ''}</button><button type="button" class="btn sm" data-fdone="${h.ln}" title="이 단락만 바꾸기">바꾸기</button></div>`;
      const resHTML = () => { const hits = fdHits(d.bstory.md, fdQ), tot = hits.reduce((a, h) => a + h.n, 0);
        if (!fdQ) return '<p class="hint">찾을 말을 쓰면 원고 전체에서 바로 찾습니다 (몇 쪽인지도)</p>';
        const bx = fdBoxHits(fdQ), btot = bx.reduce((a, h) => a + h.n, 0);
        if (!tot && !btot) return `<p class="hint">「${esc(fdQ)}」 — 원고에도 쪽 글 상자에도 없습니다</p>`;
        const boxRow = (h, k) => `<div class="fd-hit"><button type="button" data-fdbox="${k}" title="그 쪽으로 가서 글 상자를 고름"><small>${pgName(h.i)}</small><span>${fdSnip(h.l, fdQ)}</span>${h.n > 1 ? `<em>${h.n}곳</em>` : ''}</button><button type="button" class="btn sm" data-fdbone="${k}" title="이 글 상자만 바꾸기">바꾸기</button></div>`;
        return `<div class="fd-sum"><b>${tot + btot}곳</b> <small>원고 ${tot} · 쪽 글 상자 ${btot}</small><button type="button" class="btn sm primary" data-fdall="1" title="찾은 곳을 모두 바꿈(원고와 쪽 글 상자) — 되돌리기 Ctrl+Z">모두 바꾸기</button></div>${tot ? `<div class="bk-lb">원고 <small>단락 ${hits.length}개</small></div><div class="fd-list">${hits.slice(0, 120).map(hitRow).join('')}${hits.length > 120 ? `<p class="hint">… 단락 ${hits.length - 120}개 더</p>` : ''}</div>` : ''}${btot ? `<div class="bk-lb">쪽에 직접 쓴 글 상자 <small>표지·속표지·판권 등 ${bx.length}개</small></div><div class="fd-list">${bx.slice(0, 60).map(boxRow).join('')}</div>` : ''}`; };
      const chkRow = (c, x) => `<div class="fd-hit"><button type="button" data-fdgo="${x.ln}" title="원고 편집기에서 이 단락 열기"><small>${pgName(pageOfLine(x.ln))}</small><span>${esc(mdTxt(String(md.split('\n')[x.ln] || '')).slice(0, 44))}${x.why ? ` <em>${esc(x.why)}</em>` : ''}</span>${x.n > 1 ? `<em>${x.n}곳</em>` : ''}</button></div>`;
      const chks = FD_CHK.filter(c => c.k !== 'ell' || B.typo === false).map(c => { const L = R[c.k], n = L.reduce((a, x) => a + x.n, 0);
        return `<div class="fd-chk${n ? ' has' : ''}"><div class="fd-ch"><div><b>${n ? '⚠️' : '✅'} ${c.t}</b><small>${n ? `${n}곳 · ` : '없음 · '}${c.sub}</small></div>${n ? `<span>${c.fix != null ? `<button type="button" class="btn sm primary" data-fdfix="${c.k}">모두 고치기</button>` : ''}<button type="button" class="btn sm" data-fdshow="${c.k}">${fdOpen === c.k ? '접기' : '보기'}</button></span>` : ''}</div>${fdOpen === c.k && n ? `<div class="fd-list">${L.slice(0, 60).map(x => chkRow(c, x)).join('')}</div>` : ''}</div>`; }).join('');
      const bad = FD_CHK.reduce((a, c) => a + (c.k !== 'ell' || B.typo === false ? R[c.k].length : 0), 0);
      body.innerHTML = `${stepsHTML('find')}<section class="bk-sec2 bk-flat" data-sec="find"><h3 class="bk-fh">🔎 찾아 바꾸기</h3><div class="bk-in">
          <label class="f"><span>찾을 말</span><input type="search" id="fdQ" value="${esc(fdQ)}" placeholder="예: 태권도장" autocomplete="off"></label>
          <label class="f"><span>바꿀 말 <small class="hint" style="margin:0">(비우면 지움)</small></span><input type="text" id="fdR" value="${esc(fdR)}" placeholder="예: 도장" autocomplete="off"></label>
          <div id="fdRes">${resHTML()}</div>
          <p class="hint">원고와, 표지·속표지·판권처럼 쪽에 직접 쓴 글 상자에서 찾습니다(인디자인 「찾기/바꾸기」) · 바꾼 뒤 쪽이 저절로 다시 짜이고, 되돌리기는 Ctrl+Z</p></div></section>
        <section class="bk-sec2 bk-flat" data-sec="tidy"><h3 class="bk-fh">🧹 원고 다듬기 검사 <small class="hint" style="margin:0;font-weight:400">${bad ? `살펴볼 단락 ${bad}개` : '깨끗합니다'}</small></h3><div class="bk-in">${chks}
          <p class="hint">인쇄 전에 원고의 작은 실수를 찾습니다(인디자인 GREP 미리 설정·쿽 맞춤법 검사처럼). 「모두 고치기」는 원고 글만 고치고, 「확인만」은 눌러서 그 단락을 열어 직접 봅니다. 맞춤법·띄어쓰기는 한글·워드의 맞춤법 검사를 함께 쓰세요.</p></div></section>
        <button type="button" class="btn full bk-next" data-bktab="styles">다음: 글 모양 →</button>`;
      const qi = body.querySelector('#fdQ'), ri = body.querySelector('#fdR'); let tm = 0, comp = false;
      const upd = () => { fdQ = qi.value; const box = body.querySelector('#fdRes'); if (box) box.innerHTML = resHTML(); };
      qi.addEventListener('compositionstart', () => { comp = true; }); qi.addEventListener('compositionend', () => { comp = false; upd(); });
      qi.oninput = e => { if (comp || (e && e.isComposing)) return; clearTimeout(tm); tm = setTimeout(upd, 200); };
      ri.oninput = () => { fdR = ri.value; };
      qi.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); upd(); } };
      const replaceIn = async only => { const q = fdQ; if (!q) return; const r = fdR, re = new RegExp(reEsc(q), 'g'); let n = 0;
        const pre = (d.bstory.md.match(only == null ? re : /$^/) || []).length + (only == null ? fdBoxHits(q).reduce((a, h) => a + h.n, 0) : 0); if (only == null && pre > 1 && !window.confirm(`「${q}」 ${pre}곳을 ${r ? `「${r}」(으)로 바꿀까요` : '모두 지울까요'}?\n\n· 원고 전체에서 바꾸고 쪽을 다시 짭니다\n· 되돌리기: Ctrl+Z`)) return;
        d.bstory.md = d.bstory.md.split('\n').map((l, ln) => only == null || ln === only ? l.replace(re, () => { n++; return r; }) : l).join('\n');
        if (only == null) fdBoxHits(q).forEach(h => { n += fdBoxReplace(h.el, q, r); }); if (!n) return;
        await flow({ quiet: true }); A.toast(`「${q}」 ${n}곳을 ${r ? `「${r}」(으)로 바꿨습니다` : '지웠습니다'} — 되돌리기 Ctrl+Z`); A.renderSide(); };
      body.onclick = async e => {
        const g = e.target.closest('[data-fdgo]'); if (g) { openStory(Number(g.dataset.fdgo)); return; }
        const o = e.target.closest('[data-fdone]'); if (o) { await replaceIn(Number(o.dataset.fdone)); return; }
        const bxg = e.target.closest('[data-fdbox]'); if (bxg) { const h = fdBoxHits(fdQ)[Number(bxg.dataset.fdbox)]; if (h) { A.goto(h.i); setTimeout(() => A.selectIds([h.el.id]), 30); } return; }
        const bxo = e.target.closest('[data-fdbone]'); if (bxo) { const h = fdBoxHits(fdQ)[Number(bxo.dataset.fdbone)]; if (!h) return; const n = fdBoxReplace(h.el, fdQ, fdR); A.commit(); A.renderCanvas(); A.toast(`${pgName(h.i)} 글 상자에서 「${fdQ}」 ${n}곳을 바꿨습니다 — 되돌리기 Ctrl+Z`); findPanel(body); return; }
        if (e.target.closest('[data-fdall]')) { await replaceIn(null); return; }
        const sh = e.target.closest('[data-fdshow]'); if (sh) { fdOpen = fdOpen === sh.dataset.fdshow ? '' : sh.dataset.fdshow; findPanel(body); return; }
        const fx = e.target.closest('[data-fdfix]'); if (fx) { const c = FD_CHK.find(x => x.k === fx.dataset.fdfix); if (!c || c.fix == null) return; let n = 0;
          d.bstory.md = d.bstory.md.split('\n').map(l => (c.skipTbl && /^\s*\|/.test(l)) ? l : l.replace(new RegExp(c.re.source, 'g'), (...m) => { n++; return c.fix.replace(/\$(\d)/g, (z, k) => m[Number(k)] || ''); })).join('\n');
          if (!n) return; await flow({ quiet: true }); A.toast(`「${c.t}」 ${n}곳을 고쳤습니다 — 되돌리기 Ctrl+Z`); A.renderSide(); return; }
        const bt = e.target.closest('[data-bktab]'); if (bt) { A.bookTab(bt.dataset.bktab); return; }
      };
    }

    /* ② 사진 목록 (인디자인 링크 패널) */
    function linksPanel(body) {
      const d = A.doc, bim = d.bimgs || {}, L = [];
      d.pages.forEach((p, i) => p.els.forEach(el => { if (el.type !== 'image' || !el.src || el.hidden) return; const I = el.flowImg ? bim[el.flowImg] || {} : {}; L.push({ i, el, ref: el.flowImg || '', qr: !!(el.qr || /^q/.test(el.flowImg || '') && I.src && /qr/i.test(String(I.src).slice(0, 12))), name: String(I.name || el.name || '').replace(/^사진(\(나란히\))?:\s*/, '').replace(/\.[a-z0-9]{2,4}$/i, '') }); }));
      const unused = Object.keys(bim).filter(r => !L.some(x => x.ref === r) && (String(d.bstory.md || '').indexOf('img:' + r) < 0));
      const row = (x, k) => `<div class="lk-row" data-lk="${k}"><span class="lk-th"><img alt="" loading="lazy" src="${esc(A.imgUrl(x.el) || '')}"></span><div class="lk-tx"><b>${esc(x.name || (x.qr ? 'QR' : '사진'))}</b><small>${pgName(x.i)} · ${x.ref ? '원고 사진' : x.el.locked ? '쪽 꾸밈(잠김)' : '쪽에 얹은 사진'} · <span class="lk-ppi">${x.qr ? 'QR' : '…'}</span></small></div><span class="lk-bt"><button type="button" class="btn sm" data-lkgo="${k}" title="그 쪽으로 가서 이 사진을 고름">보기</button>${x.qr ? '' : `<button type="button" class="btn sm" data-lkrep="${k}" title="같은 자리에 다른 사진 파일을 넣음 (자르기·크기는 그대로)">바꾸기</button>`}</span></div>`;
      body.innerHTML = `${stepsHTML('links')}<section class="bk-sec2 bk-flat" data-sec="links"><h3 class="bk-fh">🖼 사진 목록 <small class="hint" style="margin:0;font-weight:400" id="lkSum">사진 ${L.length}장</small></h3><div class="bk-in">
          ${L.length ? `<div class="lk-flt chips-row"><button type="button" data-lkf="all" aria-pressed="true">모두</button><button type="button" data-lkf="low" aria-pressed="false">해상도 낮은 것만</button></div><div class="lk-list">${L.map(row).join('')}</div>` : '<p class="hint">아직 사진이 없습니다 — 원고 편집기 위 「🖼 사진」 단추나 쪽 위에 끌어다 놓기로 넣습니다.</p>'}
          ${unused.length ? `<p class="hint">원고에서 빠진 사진 ${unused.length}장은 책에 보이지 않습니다(파일 크기만 차지) — 원고 편집기에서 다시 넣거나 그대로 두세요.</p>` : ''}
          <p class="hint">인쇄용 사진은 <b>300ppi</b>가 좋고 150ppi보다 낮으면 흐립니다 — 낮으면 더 큰 원본으로 「바꾸기」 하거나 사진을 작게 넣으세요 (인디자인 「링크」·쿽 「사용 현황」).</p></div></section>
        <button type="button" class="btn full bk-next" data-bktab="check">다음: 점검 →</button>`;
      let low = 0, done = 0; const sum = () => { const s = body.querySelector('#lkSum'); if (s) s.innerHTML = `사진 ${L.length}장${low ? ` · <b style="color:#c0392b">흐린 것 ${low}장</b>` : done === L.filter(x => !x.qr).length && L.length ? ' · 모두 선명' : ''}`; };
      L.forEach((x, k) => { if (x.qr) return; const im = new Image(); im.onload = () => { const dpi = Math.round(im.naturalWidth / ((x.el.w * (x.el.zoom || 1)) / 25.4)), r = body.querySelector(`[data-lk="${k}"]`); done++; if (dpi < 150) low++; if (r) { r.dataset.ppi = dpi; r.classList.toggle('low', dpi < 150); r.classList.toggle('mid', dpi >= 150 && dpi < 250); const s = r.querySelector('.lk-ppi'); if (s) s.textContent = `${dpi}ppi ${dpi < 150 ? '🔴 흐림' : dpi < 250 ? '🟡 괜찮음' : '🟢 선명'}`; } sum(); }; im.onerror = () => { const r = body.querySelector(`[data-lk="${k}"] .lk-ppi`); if (r) r.textContent = '⚠️ 사진을 못 읽음'; }; im.src = A.imgUrl(x.el) || ''; });
      body.onclick = async e => {
        const f = e.target.closest('[data-lkf]'); if (f) { body.querySelectorAll('[data-lkf]').forEach(b => b.setAttribute('aria-pressed', String(b === f))); body.querySelectorAll('.lk-row').forEach(r => { r.hidden = f.dataset.lkf === 'low' && !r.classList.contains('low'); }); return; }
        const go = e.target.closest('[data-lkgo]'); if (go) { const x = L[Number(go.dataset.lkgo)]; A.goto(x.i); setTimeout(() => A.selectIds([x.el.id]), 30); return; }
        const rp = e.target.closest('[data-lkrep]'); if (rp) { const x = L[Number(rp.dataset.lkrep)]; const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
          inp.onchange = async () => { const fl = inp.files && inp.files[0]; if (!fl || !/^image\//.test(fl.type)) return; const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(fl); }); const src = A.addAsset(url);
            if (x.ref && bim[x.ref]) { bim[x.ref] = Object.assign({}, bim[x.ref], { src, name: fl.name }); delete bim[x.ref].ar; await flow({ quiet: true }); }
            else { const el = d.pages[x.i] && d.pages[x.i].els.find(z => z.id === x.el.id); if (el) { el.src = src; el.name = fl.name.replace(/\.[^.]+$/, ''); } A.commit(); A.renderCanvas(); }
            pfCache = null; A.toast(`사진을 「${fl.name}」(으)로 바꿨습니다 — 되돌리기 Ctrl+Z`); A.renderSide(); };
          inp.click(); return; }
        const bt = e.target.closest('[data-bktab]'); if (bt) { A.bookTab(bt.dataset.bktab); return; }
      };
    }

    /* ③ 번호 매기기 — 앞부분 로마 숫자 */
    const roman = n => { let s = '', v = Math.max(1, Math.min(3999, n | 0)); [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']].forEach(([k, r]) => { while (v >= k) { s += r; v -= k; } }); return s; };

    /* ⑤ 책 색 견본 */
    const BOOK_SW = [['#000000', '먹 1도 (검정) — 흑백 인쇄·가장 싼 인쇄'], ['#1E2B5A', '나라차 남색'], ['#7A1F2B', '자주'], ['#2F5D3A', '숲 초록'], ['#0F5132', '진초록'], ['#2F6FB3', '파랑'], ['#E07A2E', '주황'], ['#8A4B1F', '갈색']];
    function applyBookColor(c) { const d = A.doc, S = ps(); d.bstyles = d.bstyles || {}; const set = (k, o) => { d.bstyles[k] = Object.assign({}, S[k] || {}, d.bstyles[k] || {}, o); };
      ['part', 'h1', 'h2', 'tocPart', 'ixHead'].forEach(k => set(k, { color: c })); set('h1', { color: c, accent: c === '#000000' ? undefined : c }); if (c === '#000000') delete d.bstyles.h1.accent; d.book.color9 = c; }

    /* ④ 전자책 EPUB (리플로우) — 무압축 ZIP을 직접 만듦(외부 라이브러리 없이, 인터넷 없이) */
    function zipStore(files) {
      const T = zipStore.t || (zipStore.t = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })());
      const crc = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = T[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
      const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
      files.forEach(f => { const nm = enc.encode(f.name), data = f.data, c = crc(data), fl = f.name === 'mimetype' ? 0 : 0x0800, h = new DataView(new ArrayBuffer(30));
        h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, fl, true); h.setUint16(8, 0, true); h.setUint16(10, 0, true); h.setUint16(12, 0x21, true); h.setUint32(14, c, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
        parts.push(new Uint8Array(h.buffer), nm, data);
        const ce = new DataView(new ArrayBuffer(46)); ce.setUint32(0, 0x02014b50, true); ce.setUint16(4, 20, true); ce.setUint16(6, 20, true); ce.setUint16(8, fl, true); ce.setUint16(10, 0, true); ce.setUint16(12, 0, true); ce.setUint16(14, 0x21, true); ce.setUint32(16, c, true); ce.setUint32(20, data.length, true); ce.setUint32(24, data.length, true); ce.setUint16(28, nm.length, true); ce.setUint32(42, off, true);
        cen.push(new Uint8Array(ce.buffer), nm); off += 30 + nm.length + data.length; });
      const cl = cen.reduce((a, u) => a + u.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cl, true); e.setUint32(16, off, true);
      return new Blob([...parts, ...cen, new Uint8Array(e.buffer)], { type: 'application/epub+zip' });
    }
    /* 12/13 PDF 책갈피 (인디자인 「PDF 책갈피」): 인쇄 창 PDF에는 책갈피를 넣을 수 없어, 저장한 PDF를 다시 받아 pdf-lib로 목차(Outlines)를 덧붙임.
       쪽 맞추기: PDF 쪽 수가 ① 모든 쪽 ② 내려받기에서 뺀 쪽 제외 ③ 그중 표지 제외 와 같으면(중철 빈 쪽 0~3쪽 더 붙은 것도) 차례대로 1:1 */
    function pdfMarkTree(d, list) {
      const idx = new Map(list.map((p, i) => [p.id, i])), H = ((d.book.lastFlow || {}).hd || []).filter(h => idx.has(h.pg)), out = []; let part = null, h1 = null;
      const cp = list.findIndex(p => p.cover); if (cp >= 0) out.push({ t: '표지', pg: cp, kids: [] });
      const tc = list.findIndex(p => p.toc || p.label === '차례'); if (tc >= 0) out.push({ t: '차례', pg: tc, kids: [] });
      H.forEach(h => { const it = { t: ((h.no ? h.no + ' ' : '') + h.t).replace(/\s+/g, ' ').trim() || '(제목 없음)', pg: idx.get(h.pg), kids: [] };
        if (h.st === 'part') { part = it; h1 = null; out.push(it); } else if (h.st === 'h1') { h1 = it; (part ? part.kids : out).push(it); } else if (h.st === 'h2') { (h1 || part || { kids: out }).kids.push(it); } });
      return out;
    }
    async function pdfBookmarks(file) {
      const d = A.doc; if (stale()) await flow({ quiet: true });
      if (!((d.book.lastFlow || {}).hd || []).length) { A.toast('원고에 장·절 제목이 없어 책갈피를 만들 수 없습니다', true); return; }
      await A.loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js', () => window.PDFLib, 'sha512-z8IYLHO8bTgFqj+yrPyIJnzBDf7DDhWwiEsk4sY+Oe6J2M+WQequeGS7qioI5vT6rXgVRb4K1UVQC5ER7MKzKQ==');
      const { PDFDocument, PDFName, PDFNull, PDFHexString, PDFNumber } = window.PDFLib;
      const pdf = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true, updateMetadata: false }), pages = pdf.getPages(), n = pages.length;
      const all = d.pages, dl = all.filter(p => !p.dlOff), cvs = new Set(coverPagesOf(d)), body = dl.filter(p => !cvs.has(p));
      const list = [all, dl, body].find(L => n >= L.length && n <= L.length + 3);
      if (!list) { A.toast(`PDF 쪽 수(${n}쪽)가 이 책(${all.length}쪽)과 맞지 않습니다 — 이 책에서 낱쪽으로 저장한 PDF를 골라 주세요 (펼침면·소책자 PDF는 안 됨)`, true); return; }
      const tree = pdfMarkTree(d, list); if (!tree.length) { A.toast('책갈피로 넣을 제목을 찾지 못했습니다', true); return; }
      const ctx = pdf.context, cat = pdf.catalog, cnt = L => L.reduce((a, it) => a + 1 + cnt(it.kids), 0);
      const build = (L, parent) => { const refs = L.map(() => ctx.nextRef()); L.forEach((it, i) => { const o = { Title: PDFHexString.fromText(it.t), Parent: parent, Dest: ctx.obj([pages[Math.min(it.pg, n - 1)].ref, PDFName.of('XYZ'), PDFNull, PDFNull, PDFNull]) };
        if (i > 0) o.Prev = refs[i - 1]; if (i < L.length - 1) o.Next = refs[i + 1]; if (it.kids.length) { const k = build(it.kids, refs[i]); o.First = k[0]; o.Last = k[k.length - 1]; o.Count = PDFNumber.of(cnt(it.kids)); } ctx.assign(refs[i], ctx.obj(o)); }); return refs; };
      const root = ctx.nextRef(), top = build(tree, root);
      ctx.assign(root, ctx.obj({ Type: PDFName.of('Outlines'), First: top[0], Last: top[top.length - 1], Count: PDFNumber.of(cnt(tree)) }));
      cat.set(PDFName.of('Outlines'), root); cat.set(PDFName.of('PageMode'), PDFName.of('UseOutlines'));
      try { pdf.setTitle(d.book.title || d.name || '책'); } catch (er) {}
      const blob = new Blob([await pdf.save()], { type: 'application/pdf' }), nm = String(file.name || 'book.pdf').replace(/\.pdf$/i, '') + '_책갈피.pdf';
      A.saveBlob(blob, nm); A.toast(`책갈피 ${cnt(tree)}개를 넣은 PDF를 내려받았습니다 — ${nm}`);
      return { n: cnt(tree), tree };
    }
    /* 12/14 전자책 서점에 올리기 — 밀리의서재·교보·리디·구글 등은 공개 등록 통로(API)가 없고 계약·심사가 있어 「바로 등록」은 못 함.
       대신 서점·유통사 등록 칸에 그대로 쓰는 「등록 꾸러미」(EPUB·큰 표지·책 정보·차례·서점별 안내)를 한 번에 만듦 */
    const EB_CATS = ['취미·스포츠', '건강·운동', '자기계발', '교육·학습', '어린이', '청소년', '부모·자녀 교육', '에세이', '인문', '경제·경영', '종교', '시', '소설', '여행', '기타'];
    function ebookChecks(B) { const E = B.eb || {}, d = A.doc, ib = isbnCheck(E.isbn), hd = ((d.book.lastFlow || {}).hd || []).filter(h => h.st !== 'h2').length;
      return [[!!d.pages.find(p => p.cover), '표지 쪽', '표지 쪽이 없습니다 — 책 맨 앞에 표지 쪽을 넣으세요'], [!!B.author, `지은이 ${esc(B.author || '')}`, '지은이를 넣으세요 (책 정보)'],
        [ib.ok, '전자책 ISBN 맞음', E.isbn ? 'ISBN이 맞지 않습니다 — ' + ib.msg : '전자책 ISBN 없음 — 종이책과 <b>따로</b> 받습니다 (유통사가 대신 받아 주기도 함 · 비워도 꾸러미는 만들어짐)', !E.isbn],
        [String(E.desc || '').trim().length >= 100, `책 소개 ${String(E.desc || '').trim().length}자`, `책 소개가 ${String(E.desc || '').trim().length}자 — 서점은 보통 100자 이상(3~10줄)을 받습니다`], [hd > 0, `차례 ${hd}개`, '원고에 장 제목이 없습니다'], [!!E.cat, `분류 ${esc(E.cat || '')}`, '분류를 고르세요']]; }
    function ebookHTML(B) {
      const E = B.eb || {}, ck = ebookChecks(B), f = (k, lab, ph, ty) => `<label class="f"><span>${lab}</span><input type="text" data-beb="${k}" value="${esc(E[k] || '')}" placeholder="${ph || ''}"${ty ? ` inputmode="${ty}"` : ''}></label>`;
      const ta = (k, lab, ph, r) => `<label class="f" style="grid-column:1/-1"><span>${lab}</span><textarea data-beb="${k}" rows="${r}" placeholder="${ph}">${esc(E[k] || '')}</textarea></label>`;
      const card = (t, d2, link) => `<li><b>${t}</b><small>${d2}</small>${link ? `<a class="btn sm" href="${link}" target="_blank" rel="noopener">누리집 열기 ↗</a>` : ''}</li>`;
      return `<p class="hint" style="margin-top:0">밀리의서재·교보·리디·구글 같은 전자책 서점은 계약·심사를 거쳐 서점 누리집에서 직접 올려야 해서, 이 공방에서 <b>바로 등록하는 통로는 없습니다</b>. 대신 등록 칸에 그대로 옮겨 쓸 <b>등록 꾸러미</b>를 한 번에 만들어 드립니다.</p>
        <div class="grid2">${f('isbn', '전자책 ISBN (종이책과 다름)', '979-11-…', 'numeric')}${f('price', '전자책 정가 (원)', '9000', 'numeric')}
        <label class="f"><span>분류</span><select data-beb="cat"><option value="">고르기</option>${EB_CATS.map(c => `<option ${E.cat === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>${f('kw', '키워드 (쉼표로)', '태권도, 품새, 수련')}
        ${ta('desc', '책 소개 (서점 상세 쪽에 나옴 · 3~10줄)', '누가 읽는 책인지, 무엇을 배우는지, 어떤 마음으로 만들었는지', 4)}${ta('bio', '지은이 소개', '수련 경력 · 하는 일 · 이 책을 쓴 까닭', 2)}</div>
        <ul class="eb-ck">${ck.map(([ok, good, bad, soft]) => `<li class="${ok ? 'ok' : soft ? 'soft' : 'no'}">${ok ? '✅ ' + good : (soft ? 'ℹ️ ' : '⚠️ ') + bad}</li>`).join('')}</ul>
        <div class="col" style="gap:6px"><button class="btn primary full" data-bk="ebpack" title="book.epub(전자책) · cover.jpg(표지, 세로 2400픽셀) · book-info.txt(제목·지은이·ISBN·정가·분류·소개·차례) · how-to-upload.txt(서점별 등록 안내) — 파일 이름은 윈도우에서 깨지지 않게 영어로">📦 등록 꾸러미 내려받기</button><button class="btn full" data-bk="ebcopy">📋 책 정보 글 복사 (등록 칸에 붙이기)</button></div>
        <p class="hint" style="margin:10px 0 4px"><b>어디에 올리나요?</b> (서점마다 조건이 바뀔 수 있어요 — 올리기 전에 그 누리집 안내를 꼭 확인)</p>
        <ul class="eb-plat">${card('유페이퍼 — 여러 서점에 한 번에', '개인도 가입해 EPUB을 올리고 교보·예스24·알라딘·밀리의서재·리디 등에 판매 신청 (서점마다 심사) · 전자책 ISBN 발급도 도와줌 — 「유페이퍼」를 검색해 들어가세요')}
          ${card('밀리의서재', '직접 넣으려면 누리집 맨 아래 「콘텐츠 제휴 문의」로 입점 문의 → 계약(사업자등록증·통장 사본) → 파트너 센터에 책 정보·EPUB 올리기. 사업자가 없으면 유통사(유페이퍼 등)를 거치는 길이 쉬움', 'https://www.millie.co.kr')}
          ${card('교보문고', '개인 전자책은 교보 퍼플과 제휴한 「이퍼플(ePubple)」로 — 교보문고 누리집 POD 공지 참고')}
          ${card('구글 플레이 북', '파트너 센터에 가입해 EPUB(표지 포함·epubcheck 통과)을 올림 · 해외 판매도', 'https://play.google.com/books/publish/')}</ul>`;
    }
    function ebookInfo(B, coverPx) {
      const d = A.doc, E = B.eb || {}, pr = priceOf(E.price), hd = (d.book.lastFlow || {}).hd || [], dt = new Date();
      const toc = hd.filter(h => h.st !== 'h3').map(h => (h.st === 'h2' ? '    ' : h.st === 'h1' ? '  ' : '') + ((h.no ? h.no + ' ' : '') + h.t).trim());
      return [`[전자책 등록 정보] — 서점·유통사 등록 칸에 그대로 옮겨 쓰세요 (${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()} 나라차 미디어 공방)`, '',
        `제목: ${B.title || d.name || ''}`, `지은이: ${B.author || ''}`, `펴낸 곳: ${B.publisher || '나라차태권도'}`, B.publisherRep ? `펴낸이: ${B.publisherRep}` : null, `전자책 ISBN: ${E.isbn || '(아직 없음 — 유통사에서 받거나 국립중앙도서관 ISBN 서지정보유통지원시스템에서 신청)'}`,
        B.isbn ? `종이책 ISBN: ${B.isbn}` : null, `전자책 정가: ${pr ? wonOf(pr) : '(정하세요)'}`, priceOf(B.price) ? `종이책 정가: ${wonOf(priceOf(B.price))}` : null, `분류: ${E.cat || ''}`, `키워드: ${E.kw || ''}`, `언어: 한국어`, `쪽 수(종이책 기준): ${d.pages.length}쪽`,
        `파일: book.epub (EPUB 3 · 글꼴은 읽는 앱의 글꼴) · cover.jpg (표지)${coverPx ? ` (${coverPx})` : ''}`, '', '[책 소개]', String(E.desc || '').trim() || '(쓰세요)', '', '[지은이 소개]', String(E.bio || '').trim() || '(쓰세요)', '', '[차례]', ...toc].filter(l => l != null).filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\r\n');
    }
    const EB_GUIDE = ['[전자책 서점에 올리는 순서] — 나라차 미디어 공방', '', '1. 이 꾸러미의 book.epub(전자책)를 휴대폰 전자책 앱(리디·교보·애플 북스·구글 플레이 북)으로 먼저 열어 보세요. 차례·사진·각주가 잘 나오는지.',
      '2. 전자책 ISBN은 종이책과 따로입니다. 유통사가 대신 받아 주거나, 국립중앙도서관 「ISBN 서지정보유통지원시스템」에서 신청합니다(출판사 신고가 있어야 함).',
      '3. 올릴 곳을 고릅니다.', '   · 유페이퍼: 개인 가입 → book.epub·cover.jpg(표지) 올리기 → book-info.txt(책 정보) 내용을 칸에 옮겨 쓰기 → 서점(교보·예스24·알라딘·밀리의서재·리디 등) 판매 신청. 서점마다 심사.',
      '   · 밀리의서재 직접: 누리집 맨 아래 「콘텐츠 제휴 문의」 → 계약(사업자등록증·통장 사본) → 파트너 센터에 올리기.', '   · 교보문고: 퍼플과 제휴한 「이퍼플(ePubple)」 안내를 따르기.', '   · 구글 플레이 북: 파트너 센터 가입 → 책 추가 → EPUB·표지 올리기 → 가격·판매 지역.',
      '4. 심사가 끝나면 서점에 보입니다(며칠~몇 주). 고칠 것이 생기면 공방에서 고친 뒤 꾸러미를 다시 만들어 「파일 교체」로 올립니다.', '', '※ 서점 조건(수수료·정산·심사)은 바뀔 수 있으니 올리기 전에 그 누리집 안내를 꼭 확인하세요.'].join('\r\n');
    async function ebookPack(opt) {
      const d = A.doc, B = B_(); if (stale()) await flow({ quiet: true });
      const enc = new TextEncoder(), files = [], title = String(B.title || d.name || '책').replace(/[\\/:*?"<>|]+/g, ' ').trim() || '책';
      const ep = await exportEpub({ blobOnly: true }); files.push({ name: 'book.epub', data: new Uint8Array(await ep.arrayBuffer()) });
      let px = ''; const cp = d.pages.find(p => p.cover);
      if (cp && A.renderPageCanvas) { try { const cv = await A.renderPageCanvas(cp, Math.min(400, Math.max(150, Math.ceil(2400 / (d.h / 25.4))))); const bl = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.9)); if (bl) { files.push({ name: 'cover.jpg', data: new Uint8Array(await bl.arrayBuffer()) }); px = `${cv.width}×${cv.height}픽셀`; } } catch (er) { console.warn('표지 그림', er); } }
      files.push({ name: 'book-info.txt', data: enc.encode('\ufeff' + ebookInfo(B, px)) }, { name: 'how-to-upload.txt', data: enc.encode('\ufeff' + EB_GUIDE) });
      const blob = new Blob([zipStore(files)], { type: 'application/zip' }); if (opt && opt.blobOnly) return blob;
      A.saveBlob(blob, `${title}_전자책_등록꾸러미.zip`); A.toast(`등록 꾸러미를 저장했습니다 — book.epub(전자책) · cover.jpg(표지${px ? ' ' + px : ''}) · book-info.txt(책 정보) · how-to-upload.txt(등록 안내)`); return blob;
    }
    async function exportEpub(opt) {
      opt = opt || {}; const d = A.doc, B = B_(), S = ps(), bim = d.bimgs || {}; if (stale()) await flow({ quiet: true });
      const paras = parse(d.bstory.md), enc = new TextEncoder(), files = [], add = (name, s) => files.push({ name, data: typeof s === 'string' ? enc.encode(s) : s });
      const x = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      const title = B.title || d.name || '책', author = B.author || '', lv = Number(B.tocLevel || 2);
      A.setStatus('전자책(EPUB)을 만드는 중…');
      const chs = []; let ch = null, tbl = null, partN = 0, chapN = 0;
      const newCh = (t, kind) => { ch = { t, kind, html: [], notes: [], heads: [], id: 'c' + String(chs.length + 1).padStart(3, '0') }; chs.push(ch); };
      const runs = rs => (rs || []).map(r => { if (r.fn) { const k = ch.notes.length + 1; ch.notes.push(r.fn); return `<a epub:type="noteref" role="doc-noteref" href="#fn${k}" id="fr${k}" class="nref">${k}</a>`; } return r.b ? `<b>${x(r.t)}</b>` : r.hl ? `<strong class="hl">${x(r.t)}</strong>` : r.u ? `<span class="u">${x(r.t)}</span>` : x(r.t); }).join('');
      const closeTbl = () => { if (!tbl) return; /* 칸 합치기: 「<」는 왼쪽 칸과(colspan), 「^」는 위 칸과(rowspan) */
        const R = tbl.rows, G = R.map(r => r.cells.map(() => ({ cs: 1, rs: 1, skip: false })));
        R.forEach((r, i) => r.cells.forEach((c, j) => { const m = (r.mg || [])[j]; if (m === 'L') { G[i][j].skip = true; let k = j - 1; while (k > 0 && G[i][k].skip && (r.mg || [])[k] === 'L') k--; if (k >= 0 && G[i][k]) G[i][k].cs++; } else if (m === 'U') { G[i][j].skip = true; let k = i - 1; while (k > 0 && G[k][j] && G[k][j].skip && (R[k].mg || [])[j] === 'U') k--; if (k >= 0 && G[k][j]) G[k][j].rs++; } }));
        ch.html.push('<table>' + R.map((r, i) => '<tr>' + r.cells.map((c, j) => { const g = G[i][j]; if (g.skip) return ''; const tag = r.head ? 'th' : 'td'; return `<${tag}${g.cs > 1 ? ` colspan="${g.cs}"` : ''}${g.rs > 1 ? ` rowspan="${g.rs}"` : ''}>${c}</${tag}>`; }).join('') + '</tr>').join('') + '</table>'); tbl = null; };
      const imgs = new Map(); const imgOf = async ref => { if (imgs.has(ref)) return imgs.get(ref); const I = bim[ref]; let v = null; if (I && I.src) { try { const u = A.imgUrl({ type: 'image', src: I.src }); const bl = await (await fetch(u)).blob(); const mt = /png|jpeg|jpg|gif|webp|svg/.test(bl.type) ? bl.type.replace('jpg', 'jpeg') : 'image/jpeg', ext = { 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp', 'image/svg+xml': 'svg' }[mt] || 'jpg'; v = { f: `images/${ref}.${ext}`, mt, data: new Uint8Array(await bl.arrayBuffer()) }; } catch (er) { console.warn('전자책 사진', ref, er); } } imgs.set(ref, v); return v; };
      for (const p of paras) {
        if (p.st !== 'trow') closeTbl();
        if (p.st === 'part') { const no = p.partNo === false ? '' : `제${++partN}부`; newCh((no ? no + ' ' : '') + p.plain, 'part'); ch.html.push(`<section class="part" epub:type="part"><h1 class="part">${no ? `<span class="no">${no}</span>` : ''}${runs(p.runs)}</h1></section>`); continue; }
        if (p.st === 'h1') { const no = B.chapNum === true && p.chapNo !== false && !/^\s*(제\s*\d+\s*[장부편]|\d+\s*(장|\.)\s)/.test(p.plain || '') ? `제${++chapN}장` : ''; newCh((no ? no + ' ' : '') + p.plain, 'ch'); ch.html.push(`<h1 id="${ch.id}h">${no ? `<span class="no">${no}</span>` : ''}${runs(p.runs)}</h1>`); continue; }
        if (!ch) newCh(title, 'front');
        if (p.st === 'h2' || p.st === 'h3') { const id = `${ch.id}s${ch.heads.length + 1}`; if (p.st === 'h2' || lv >= 3) ch.heads.push({ id, t: p.plain, st: p.st }); ch.html.push(`<${p.st} id="${id}">${runs(p.runs)}</${p.st}>`); continue; }
        if (p.st === 'break') continue;
        if (p.st === 'img') { const fig = []; for (let j = 0; j < (p.refs || [p.ref]).length; j++) { const ref = (p.refs || [p.ref])[j], v = await imgOf(ref), cap = (p.caps || [])[j] || ''; if (v) fig.push(`<figure><img src="${v.f}" alt="${x(cap || '사진')}"/>${cap ? `<figcaption>${x(cap)}</figcaption>` : ''}</figure>`); } if (fig.length) ch.html.push(fig.length > 1 ? `<div class="row">${fig.join('')}</div>` : fig[0]); continue; }
        if (p.st === 'trow') { if (!tbl || tbl.n !== p.tbl) { closeTbl(); tbl = { rows: [], n: p.tbl }; }
          tbl.rows.push({ head: !!p.head, mg: p.mg || [], cells: p.cells.map((c, j) => (p.mg || [])[j] ? '' : runs(c)) }); continue; }
        const cls = { quote: 'q', list: 'li', center: 'c', small: 's', tip: 'tip', warn: 'warn', byline: 'by' }[p.st] || '';
        ch.html.push(p.st === 'quote' ? `<blockquote><p>${runs(p.runs)}</p></blockquote>` : `<p${cls ? ` class="${cls}"` : ''}>${runs(p.runs)}</p>`);
      }
      closeTbl();
      if (!chs.length) newCh(title, 'front');
      /* 판권 (책 맨 끝 판권 쪽의 글) */
      const back = d.pages.find(p => p.back); if (back) { const t = back.els.filter(e => e.type === 'text' && !e.hidden).map(e => String(e.text || '').split('\n').filter(l => !/^\s*(주소|전화|이메일|누리집|홈페이지)\s*[:：]?\s*$/.test(l)).join('\n').trim()).filter(Boolean); /* 비워 둔 주소·전화 줄은 뺌 */ if (t.length) { newCh('판권', 'back'); ch.html.push(`<section class="colophon" epub:type="colophon">${t.map(s => `<p>${x(s).replace(/\n/g, '<br/>')}</p>`).join('')}</section>`); } }
      /* 표지 그림 (책 맨 앞 표지 쪽을 그림으로) */
      let cover = null; const cp = d.pages.find(p => p.cover); if (cp && A.renderPageCanvas) { try { const cv = await A.renderPageCanvas(cp, Math.min(400, Math.max(150, Math.ceil(2400 / (d.h / 25.4))))) /* 12/14 서점 표지 기준: 세로 2400픽셀쯤 */; const bl = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.88)); if (bl) cover = new Uint8Array(await bl.arrayBuffer()); } catch (er) { console.warn('전자책 표지', er); } }
      const H = (t, inner, type) => `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="ko" lang="ko"><head><meta charset="UTF-8"/><title>${x(t)}</title><link rel="stylesheet" type="text/css" href="style.css"/></head><body${type ? ` epub:type="${type}"` : ''}>${inner}</body></html>`;
      const s9 = k => S[k] || S.body, col = k => (s9(k).color || '#000000');
      const css = `@charset "UTF-8";\nbody{font-family:"${s9('body').font}",serif;line-height:${Math.max(1.5, Math.min(2, s9('body').lh || 1.7))};margin:0 4%;word-break:keep-all;overflow-wrap:break-word;color:#000}\np{margin:0;text-indent:${s9('body').indent ? '1em' : '0'};text-align:${s9('body').align === 'justify' ? 'justify' : 'left'}}\nh1,h2,h3{font-family:"${s9('h1').font}",sans-serif;line-height:1.35;page-break-after:avoid;break-after:avoid}\nh1{font-size:1.55em;color:${col('h1')};margin:2.2em 0 1.4em}\nh1 .no,h1.part .no{display:block;font-size:.55em;letter-spacing:.12em;color:${s9('h1').accent || col('h1')};margin-bottom:.4em}\nh1.part{text-align:center;margin-top:35%;color:${col('part')}}\nh2{font-size:1.2em;color:${col('h2')};margin:1.8em 0 .6em}\nh3{font-size:1.05em;color:${col('h3')};margin:1.2em 0 .4em}\nh1+p,h2+p,h3+p,figure+p,table+p{text-indent:0}\np.c{text-align:center;text-indent:0;margin:.6em 0}\np.s{font-size:.85em;text-indent:0;margin:.3em 0}\np.li{text-indent:-1em;padding-left:1em}\np.by{text-align:right;text-indent:0;margin:.6em 0;color:#333}\np.tip,p.warn{text-indent:0;margin:1em 0;padding:.7em .9em;border-left:4px solid ${s9('tip').barColor || '#2F6FB3'};background:${s9('tip').bg || '#EEF4FB'}}\np.warn{border-color:${s9('warn').barColor || '#C0392B'};background:${s9('warn').bg || '#FDF1EC'}}\nblockquote{margin:1em 1.5em;color:#333}\nblockquote p{text-indent:0}\nfigure{margin:1.2em 0;text-align:center;page-break-inside:avoid}\nfigure img{max-width:100%;height:auto}\nfigcaption{font-size:.85em;color:#444;margin-top:.4em}\n.row{display:flex;gap:.5em}.row figure{flex:1}\ntable{border-collapse:collapse;width:100%;margin:1em 0;font-size:.9em;border-top:2px solid #333;border-bottom:2px solid #333}\nth,td{border-bottom:1px solid #bbb;padding:.35em .5em;text-align:left;vertical-align:top}\nth{background:${s9('table').bg || '#EEF1F5'}}\nstrong.hl{color:${s9('h1').accent || (String(col('h1')).toUpperCase() !== '#000000' ? col('h1') : '#1E2B5A')}}\n.u{text-decoration:underline}\na.nref{font-size:.7em;vertical-align:super;line-height:0;text-decoration:none}\nsection.notes{margin-top:2.5em;border-top:1px solid #999;padding-top:.6em;font-size:.85em}\nsection.notes p{text-indent:0;margin:.2em 0}\n.colophon{margin-top:40%;font-size:.85em}.colophon p{text-indent:0;margin:.3em 0}\n.cover{margin:0;padding:0;text-align:center}.cover img{max-width:100%;max-height:100%}\nnav ol{list-style:none;padding-left:0}nav ol ol{padding-left:1.2em}nav li{margin:.35em 0}nav a{text-decoration:none;color:#000}`;
      add('mimetype', 'application/epub+zip');
      add('META-INF/container.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>');
      add('OEBPS/style.css', css);
      if (cover) { add('OEBPS/images/cover.jpg', cover); add('OEBPS/cover.xhtml', H(title, `<div class="cover"><img src="images/cover.jpg" alt="${x(title)} 표지"/></div>`, 'cover')); }
      chs.forEach(c => { const notes = c.notes.length ? `<section class="notes">${c.notes.map((t, k) => `<aside epub:type="footnote" id="fn${k + 1}"><p><a href="#fr${k + 1}">${k + 1})</a> ${x(t)}</p></aside>`).join('')}</section>` : ''; add(`OEBPS/${c.id}.xhtml`, H(c.t, c.html.join('\n') + notes, c.kind === 'back' ? 'backmatter' : c.kind === 'front' ? 'frontmatter' : 'bodymatter')); });
      for (const v of imgs.values()) if (v) add('OEBPS/' + v.f, v.data);
      const tocItems = chs.filter(c => c.kind !== 'front' || chs.length === 1).map(c => `<li><a href="${c.id}.xhtml">${x(c.t)}</a>${c.heads.length && lv >= 2 ? `<ol>${c.heads.map(h => `<li><a href="${c.id}.xhtml#${h.id}">${x(h.t)}</a></li>`).join('')}</ol>` : ''}</li>`).join('');
      add('OEBPS/nav.xhtml', H(B.tocTitle || '차례', `<nav epub:type="toc" id="toc"><h1>${x(B.tocTitle || '차례')}</h1><ol>${tocItems}</ol></nav>`));
      const uuid = d.book.epubId || (d.book.epubId = (crypto.randomUUID ? crypto.randomUUID() : 'nc-' + Date.now().toString(36) + Math.random().toString(36).slice(2))), EB = B_().eb || {}, bookUid = isbnCheck(EB.isbn).ok ? 'urn:isbn:' + isbnCheck(EB.isbn).t : 'urn:uuid:' + uuid; /* 12/14 전자책 ISBN이 있으면 책 식별자 = 전자책 ISBN (종이책 ISBN과 다름 · OPF·NCX 같게) */
      let np = 0; const navPts = chs.map(c => `<navPoint id="n${++np}" playOrder="${np}"><navLabel><text>${x(c.t)}</text></navLabel><content src="${c.id}.xhtml"/></navPoint>`).join('');
      add('OEBPS/toc.ncx', `<?xml version="1.0" encoding="UTF-8"?>\n<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1"><head><meta name="dtb:uid" content="${bookUid}"/></head><docTitle><text>${x(title)}</text></docTitle><navMap>${navPts}</navMap></ncx>`);
      const mod = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
      const man = [`<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>`, `<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>`, `<item id="css" href="style.css" media-type="text/css"/>`]
        .concat(cover ? [`<item id="cvimg" href="images/cover.jpg" media-type="image/jpeg" properties="cover-image"/>`, `<item id="cover" href="cover.xhtml" media-type="application/xhtml+xml"/>`] : [])
        .concat(chs.map(c => `<item id="${c.id}" href="${c.id}.xhtml" media-type="application/xhtml+xml"/>`))
        .concat([...imgs.entries()].filter(([, v]) => v).map(([r, v]) => `<item id="im_${r}" href="${v.f}" media-type="${v.mt}"/>`));
      const spine = (cover ? ['<itemref idref="cover" linear="yes"/>'] : []).concat(['<itemref idref="nav"/>']).concat(chs.map(c => `<itemref idref="${c.id}"/>`));
      add('OEBPS/content.opf', `<?xml version="1.0" encoding="UTF-8"?>\n<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="ko"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">${bookUid}</dc:identifier><dc:title>${x(title)}</dc:title>${author ? `<dc:creator>${x(author)}</dc:creator>` : ''}<dc:language>ko</dc:language><dc:publisher>${x(B_().publisher || '나라차태권도')}</dc:publisher>${String(EB.desc || '').trim() ? `<dc:description>${x(String(EB.desc).trim())}</dc:description>` : ''}${EB.cat ? `<dc:subject>${x(EB.cat)}</dc:subject>` : ''}${isbnCheck(B_().isbn).ok ? `<dc:source>urn:isbn:${isbnCheck(B_().isbn).t}</dc:source>` : ''}<meta property="dcterms:modified">${mod}</meta>${cover ? '<meta name="cover" content="cvimg"/>' : ''}</metadata><manifest>${man.join('')}</manifest><spine toc="ncx">${spine.join('')}</spine></package>`);
      const blob = zipStore(files); A.setStatus('');
      if (opt.blobOnly) return blob;
      const nm = `${String(title).replace(/[\\/:*?"<>|]+/g, ' ').trim() || '책'}.epub`; A.saveBlob(blob, nm);
      A.toast(`전자책 「${nm}」을 저장했습니다 — 장 ${chs.filter(c => c.kind === 'ch').length}개 · 사진 ${[...imgs.values()].filter(Boolean).length}장 · 글꼴은 넣지 않아 휴대폰·전자책 앱의 글꼴로 보입니다`);
      return blob;
    }
    function tplPanel(body) {
      const d = A.doc, cv = !!d.bookCover, bk = isBook() && !cv, B = bk ? B_() : {}, ac = (KINDS[(d.book && d.book.kind) || 'general'] || {}).accent;
      const title = cv ? d.bookCover.title : bk ? (B.title || d.name) : '나라차 수련 교본', author = cv ? d.bookCover.author : bk ? B.author : '나라차태권도';
      const tw = cv ? d.bookCover.tw : bk ? d.w : 152, th = cv ? d.bookCover.th : bk ? d.h : 225, cur = cv ? (d.pages[0].els.find(e => e.bkTpl) || {}).bkTpl : B.coverTpl;
      const G = [['all', '모두'], ['new', `새 책 ${Object.keys(KINDS).length}`], ['cover', `표지 ${CV_TPL.length}`], ['ps', `글 모양 ${PSETS.length}`]], on = g => btGrp === 'all' || btGrp === g;
      const kinds = Object.entries(KINDS).map(([k, x]) => { const T0 = TRIMS.find(t => t[0] === x.trim) || TRIMS[0]; return `<button type="button" class="bt-kind" data-btk="${k}" title="${esc(x.sub)} — 누르면 새 책 만들기 창이 이 종류로 열립니다 (지금 책은 그대로 보관)"><span class="bt-book" style="--ac:${x.accent || '#1E2B5A'};--ar:${r1(T0[3] / T0[2])}"><i></i><em>${esc(x.title || x.name)}</em></span><b>${esc(x.name)}</b><small>${esc(x.sub)}</small><u>${T0[1]} · ${x.bind === 'saddle' ? '중철' : '무선'} · ${x.cols > 1 ? x.cols + '단' : '1단'}</u></button>`; }).join('');
      const covers = CV_TPL.map(t => `<button type="button" class="bt-cv${cur === t.id ? ' on' : ''}" data-btc="${t.id}" title="${esc(t.sub)}">${cvMini(t, 96, title, author, ac, tw, th)}<b>${esc(t.name)}</b><small>${esc(t.sub.split(' — ')[1] || '')}</small></button>`).join('');
      const psets = PSETS.map(p => `<button type="button" class="bt-ps${bk && B.pset === p.id ? ' on' : ''}" data-btp="${p.id}" title="${esc(p.sub)}"><span class="bt-ph" style="font-family:'${p.head}';font-weight:${p.head === 'Jua' ? 400 : 700}">제1장 첫걸음</span><span class="bt-pb" style="font-family:'${p.body}'">도장에 들어서며 바르게 인사합니다. 인사는 오늘도 열심히 배우겠다는 약속입니다.</span><b>${esc(p.name)}</b><small>${esc(p.sub)}</small></button>`).join('');
      body.innerHTML = `${bk ? stepsHTML('tpl') : ''}<section class="bk-sec2 bk-flat" data-sec="tpl"><h3 class="bk-fh">🗂 책 템플릿</h3><div class="bk-in">
        <div class="chips-row bt-grp">${G.map(([k, t]) => `<button type="button" data-btg="${k}" aria-pressed="${btGrp === k}">${t}</button>`).join('')}</div>
        ${on('new') ? `<div class="bk-lb">📚 새 책 — 종류별 판형·제본·견본 원고</div><div class="bt-kinds">${kinds}</div>` : ''}
        ${on('cover') ? `<div class="bk-lb">📕 표지 디자인 <small>${cv ? '앞표지 칸에 입힘 · 뒤표지는 그대로' : bk ? '책 맨 앞 표지 쪽에 입힘 · 제목은 그대로' : '책을 연 뒤 고를 수 있습니다'}</small></div><div class="bt-cvs">${covers}</div>` : ''}
        ${on('ps') && !cv ? `<div class="bk-lb">✒ 글 모양 세트 <small>${bk ? '장 제목·본문 글꼴을 한 번에 — 원고는 그대로' : '책을 연 뒤 고를 수 있습니다'}</small></div><div class="bt-pss">${psets}</div>` : ''}
        <p class="hint" style="margin-top:10px">템플릿을 입힌 뒤에도 표지 위 글자는 바로 고치고, 글 모양은 「글 모양」 칸에서 하나씩 다듬습니다 · 잘못 눌렀으면 Ctrl+Z</p></div></section>
        ${bk ? `<button type="button" class="btn full bk-next" data-bktab="story">다음: 원고 →</button>` : ''}`;
      try { A.ensureLibFonts && A.ensureLibFonts([{ els: PSETS.flatMap(p => [{ type: 'text', font: p.head }, { type: 'text', font: p.body }]).concat([{ type: 'text', font: 'Jua' }, { type: 'text', font: 'Black Han Sans' }, { type: 'text', font: 'Montserrat' }]) }]); } catch (er) {}
      body.onclick = async e => {
        const g = e.target.closest('[data-btg]'); if (g) { btGrp = g.dataset.btg; tplPanel(body); return; }
        const k = e.target.closest('[data-btk]'); if (k) { openNewBook(k.dataset.btk); return; }
        const bt = e.target.closest('[data-bktab]'); if (bt) { A.bookTab(bt.dataset.bktab); return; }
        const c = e.target.closest('[data-btc]'); if (c) { if (!cv && !bk) { A.toast('표지 디자인은 책을 만든 뒤 입힙니다 — 위 「새 책」에서 먼저 고르세요', true); return; } await applyCover(c.dataset.btc); tplPanel(body); return; }
        const p = e.target.closest('[data-btp]'); if (p) { if (!bk) { A.toast('글 모양 세트는 책을 만든 뒤 입힙니다 — 위 「새 책」에서 먼저 고르세요', true); return; } await applyPset(p.dataset.btp); return; }
      };
    }
    /* 책 템플릿 견본 원고 — 지우고 직접 쓴 원고로 바꾸어 씀 (개인 이름은 넣지 않음) */
    const MD_ANTH = `[부] 제1부 처음 도장에 간 날
# 떨리던 첫날
처음 도장 문을 열었을 때 가슴이 쿵쾅쿵쾅 뛰었습니다. 하얀 도복을 입은 형, 누나들이 큰 소리로 기합을 넣고 있었습니다. 사범님께서 웃으며 "어서 와" 하고 인사해 주셔서 조금 마음이 놓였습니다.
처음 배운 것은 인사였습니다. 허리를 곧게 펴고 고개를 숙이는 것이 생각보다 어려웠습니다. 그래도 집에 와서 엄마께 배운 대로 인사를 했더니 엄마가 활짝 웃으셨습니다.
[글쓴이] 초등학교 2학년 ○○○
# 노란 띠를 맨 날
심사 날 아침에는 밥이 잘 넘어가지 않았습니다. 태극 1장을 하다가 순서를 잊어버릴까 봐 걱정했는데, 친구들과 함께 연습한 대로 끝까지 해냈습니다.
사범님께서 노란 띠를 매어 주실 때 정말 자랑스러웠습니다. 다음에는 더 멋진 발차기를 보여 드리고 싶습니다.
[글쓴이] 초등학교 3학년 ○○○
[부] 제2부 내가 그린 태권도
# 그림 일기
[가운데] 이 자리에 아이들이 그린 그림을 넣으세요.
[작은글] 「원고 → 원고 편집기」에서 그림 넣기를 누르면 사진·그림을 이 자리에 앉힐 수 있습니다.
# 고마운 사범님께
사범님, 제가 앞차기를 못 할 때 몇 번이고 다시 가르쳐 주셔서 고맙습니다. 이제는 발이 머리 높이까지 올라갑니다. 앞으로도 열심히 하겠습니다.
[글쓴이] 초등학교 1학년 ○○○
[작은글] 이 견본 글은 지우고 아이들의 글로 바꾸어 쓰세요. 글쓴이 이름은 보호자께 허락을 받은 뒤 넣습니다.`;
    const MD_POEM = `# 첫째 묶음 · 고마움
## 도복
하얀 도복을 입으면
어깨가 조금 펴진다
오늘도 바르게 서 보자고
거울 속 내가 웃는다
## 사범님의 손
넘어진 나를 일으키던 손
띠를 고쳐 매어 주던 손
그 손이 가르쳐 준 것은
다시 일어서는 법이었다
# 둘째 묶음 · 다짐
## 한 걸음
오늘도 한 걸음
내일도 한 걸음
느려도 멈추지 않으면
어느새 먼 길을 와 있다
> 예의로 시작해서 예의로 끝난다.
[작은글] 시는 한 줄씩 끊어 쓰면 그대로 줄이 나뉩니다. 견본 시는 지우고 직접 쓴 글로 바꾸어 쓰세요.`;
    const MD_MANUAL = `# 지도의 기본
## 수업의 흐름
한 번의 수업은 인사 → 준비 운동 → 기본 동작 → 주제 수련 → 정리 운동 → 인성 이야기 → 인사로 이어집니다. 흐름이 같으면 아이들이 다음에 할 일을 알고 스스로 움직입니다.
- 준비 운동 10분 — 관절을 위에서 아래로
- 기본 동작 15분 — 거울을 보며 자세 확인
- 주제 수련 20분 — 품새·발차기·겨루기 중 하나
- 정리 운동과 인성 이야기 10분
[도움말] 수업 시작 5분 전에 매트와 미트를 미리 놓아 두면 수업 시간을 온전히 수련에 쓸 수 있습니다.
## 칭찬하는 법
칭찬은 결과보다 노력을 짚어 줍니다. "잘했어"보다 "무릎을 끝까지 들어 올려서 앞차기가 높아졌구나"처럼 구체적으로 말하면 아이가 무엇을 잘했는지 압니다.
# 안전
## 수련 전 살필 것
[주의] 매트 사이가 벌어져 있거나 바닥이 젖어 있으면 수업을 시작하지 않습니다. 아이들의 손톱·발톱 길이와 장신구도 수업 전에 살핍니다.
| 살필 것 | 언제 | 누가 |
|---|---|---|
| 매트·바닥 | 수업 전 | 담당 사범 |
| 미트·보호구 | 수업 전 | 담당 사범 |
| 구급함 | 매주 월요일 | 관장 |
## 다쳤을 때
먼저 아이를 안정시키고 다친 곳을 움직이지 않게 합니다. 보호자께 바로 알리고, 있었던 일을 날짜·시간과 함께 기록해 둡니다.
[작은글] 이 견본은 지우고 도장의 실제 지침으로 바꾸어 쓰세요.`;
    const MD_RECORD = `# 나의 다짐
[가운데] 이번 달 나의 목표
[가운데] ______________________________
[가운데] ______________________________
# 수련 기록
| 날짜 | 오늘 배운 것 | 줄넘기 | 잘한 점 | 확인 |
|---|---|---|---|---|
| / |  |  |  |  |
| / |  |  |  |  |
| / |  |  |  |  |
| / |  |  |  |  |
| / |  |  |  |  |
| / |  |  |  |  |
| / |  |  |  |  |
| / |  |  |  |  |
# 품새 순서 적기
## 태극 1장
- 1. ____________________
- 2. ____________________
- 3. ____________________
- 4. ____________________
# 이번 달 돌아보기
[가운데] 가장 뿌듯했던 순간은?
[가운데] ______________________________
[가운데] 다음 달에 더 잘하고 싶은 것은?
[가운데] ______________________________
[작은글] 표의 줄 수는 원고에서 | / | | 줄을 더하거나 지워 맞춥니다.`;
    const SAMPLE = (title) => `# 태권도를 시작하며
태권도는 우리 몸과 마음을 함께 단련하는 무도입니다. 발차기와 품새를 익히는 동안 우리는 바른 자세와 예의, 그리고 끝까지 해내는 힘을 배웁니다. 이 책은 ${josa(title, '을', '를')} 함께 공부하는 수련생과 가족을 위해 만들었습니다.
처음 도장에 오면 모든 것이 낯설지만, 하루하루 땀 흘리는 시간이 쌓이면 어느새 몸이 가벼워지고 마음이 단단해진 것을 느끼게 됩니다. 중요한 것은 빨리 배우는 것이 아니라 꾸준히 배우는 것입니다.
## 도장에 들어설 때
도장 문 앞에서는 신발을 가지런히 벗고, 들어서며 국기와 사범님께 바르게 인사합니다. 인사는 "오늘도 열심히 배우겠습니다"라는 약속입니다.
- 도복은 깨끗하게 빨아서 입습니다.
- 띠는 두 번 감아 앞에서 납작하게 묶습니다.
- 손톱과 발톱은 짧게 깎아 친구가 다치지 않게 합니다.
> 예의로 시작해서 예의로 끝난다. — 태권도 수련의 첫째 마음가짐
## 바른 자세
바른 자세는 모든 기술의 바탕입니다. 서기 자세가 흔들리면 발차기도 흔들리고, 마음이 흔들리면 자세도 흐트러집니다. 거울 앞에서 어깨와 허리를 곧게 펴고, 시선은 앞을 향하며, 숨을 고르게 쉬는 연습부터 시작해 봅시다.
매일 아침 일 분씩 바른 자세로 서 있는 연습을 하면, 학교에서 앉아 있는 자세와 걷는 모습도 함께 좋아집니다. **작은 습관이 큰 힘이 됩니다.**
# 기본 동작
기본 동작은 집을 지을 때의 주춧돌과 같습니다. 화려한 기술도 결국 기본 동작을 바르게 이어 붙인 것입니다. 이 장에서는 서기, 막기, 지르기, 차기의 네 가지 기본을 차례로 살펴봅니다.
## 서기
앞서기는 걷듯이 한 걸음 앞으로 나가 선 자세입니다. 앞굽이는 앞발 무릎을 굽혀 몸무게를 앞에 싣는 자세이고, 뒷굽이는 뒷발에 몸무게를 더 싣는 자세입니다. 어떤 서기든 발바닥 전체로 땅을 단단히 딛는 것이 중요합니다.
## 막기와 지르기
아래막기, 몸통막기, 얼굴막기는 상대의 공격으로부터 나를 지키는 동작입니다. 막기 뒤에는 곧바로 지르기가 이어집니다. 지르기를 할 때는 주먹을 단단히 쥐고, 허리를 돌려 온몸의 힘을 주먹 끝에 모읍니다.
연습할 때는 거울을 보며 팔의 높이와 각도를 확인하고, 동작이 끝나는 순간 기합과 함께 힘을 모아 봅니다. 기합은 자신감을 키우고 호흡을 바르게 해 줍니다.
## 차기
앞차기, 돌려차기, 옆차기는 태권도를 대표하는 발 기술입니다. 차기 전에 무릎을 충분히 들어 올리고, 찬 뒤에는 다리를 다시 접어 제자리로 돌아와야 균형을 잃지 않습니다.
### 함께 연습해요
- 앞차기 열 번 — 무릎을 먼저 들기
- 돌려차기 열 번 — 디딤발 돌리기
- 옆차기 다섯 번 — 발날로 차기
# 품새와 마음가짐
품새는 정해진 순서에 따라 기술을 이어 가는 혼자 하는 겨루기입니다. 태극 1장부터 8장까지 차례로 익히며, 장마다 담긴 뜻을 생각하며 수련합니다.
품새를 잘하려면 순서를 외우는 것보다 한 동작 한 동작을 정확하게 하는 것이 먼저입니다. 동작마다 시선, 호흡, 힘의 강약을 살리면 같은 품새도 훨씬 멋있어집니다.
## 끝까지 해내는 힘
승급 심사를 앞두고 긴장되는 것은 당연한 일입니다. 그동안 연습한 자신을 믿고, 틀려도 멈추지 말고 끝까지 마무리하세요. 끝까지 해내는 경험이 모여 검은 띠가 됩니다.
[가운데] **오늘도 한 걸음, 내일도 한 걸음.**
[작은글] 이 책의 예시 글은 「원고 → 원고 편집기」에서 지우고 직접 쓴 원고로 바꾸어 쓰세요.`;

    return { blankBook: () => makeBook(Object.assign({}, NB, { title: '새 책', author: '', sample: false, md: '', cover: false, w: NB.w || 152, h: NB.h || 225 })), newBookFromFile, exportEpub, findPanel, linksPanel, pdfBookmarks, pdfMarkTree, isbnCheck, ean13SVG, fillColophon, ebookPack, ebookInfo, ebookChecks, barcodeOnCover, preflight, coverCheck, kinds: () => Object.entries(KINDS).map(([k, v]) => [k, v.name, v.sub, v.trim]), convertDoc, pfBad: () => pfCache ? pfCache.filter(x => x.lv === 'bad').length : null, printMsg, coverOverlay, coverSnapX, interiorN, renderSide, openNewBook, openStory, flow, masterHTML, onFrameDbl, isBook, stale, parse, preflight, htmlToMd, sanitize, makeBook, afterCommit };
  };
})();
