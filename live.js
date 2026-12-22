// 실시간 같이 편집: 같은 문서를 열어 둔 PC끼리 "요소 단위 변경"을 주고받음
// - 파일(구글 드라이브 동기화 폴더)은 지금처럼 진실의 원본. 여기서는 그림(data URL)·올린 글꼴을 보내지 않음
// - 통로 ① BroadcastChannel: 같은 브라우저의 탭끼리, 설정 없이 늘 켜짐(시험용·폴백)
//        ② Firebase Realtime Database(Spark 무료 플랜): 다른 PC와. 관장님이 설정 화면에서 Firebase 설정값을 붙여 넣고 Google 로그인
// - 같은 요소를 동시에 고치면 마지막 변경이 이김. Ctrl+Z는 내 변경만 되돌림(상대 변경은 그대로)
// - 접속한 PC 가운데 가장 먼저 들어온 PC만 파일에 저장하고, 나머지는 파일이 바뀌어도 충돌 창을 띄우지 않음
window.NC = window.NC || {};
NC.live = (function () {
  const KEY = 'naracal-live';            // 설정(localStorage; 동기화 폴더의 설정.naracha.json으로 다른 PC에도 넘어감)
  const SDK = 'https://www.gstatic.com/firebasejs/10.14.1/';
  const SKIP = ['assets', 'fonts', 'name', 'docId', 'updatedAt', 'saveId', 'lineage', 'savedBy', 'pcId', 'savedAt', '_size', 'assetRefs', 'gone', 'mergeNote'];  // 보내지 않는 문서 필드
  const COLORS = ['#e0564b', '#2f9e6b', '#d98b00', '#8a4fd1', '#1f9bd1', '#c2456b', '#5b7c2f'];
  const BIG = 2000, BIG_MARK = 'live:big';  // 이보다 긴 data: 문자열은 보내지 않고 표시만(파일에서 보충)
  const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const J = v => JSON.stringify(v);

  let api = null;                        // app.js가 넘겨주는 함수들 (attach)
  const me = { id: rid(), joined: Date.now() };
  /* 속성마다 마지막으로 바꾼 시각·PC — 두 PC가 같은 속성을 동시에 고쳐도 양쪽이 같은 규칙(늦은 쪽, 같으면 PC 번호 큰 쪽)으로 골라 결과가 같아짐 */
  const pts = new Map(); const newer = (a, b) => !b || a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]);
  setInterval(() => { const old = Date.now() - 120000; for (const [k, v] of pts) if (v[0] < old) pts.delete(k); }, 30000);
  const canSave = () => !!(api && api.canSave ? api.canSave() : true); /* 이 PC가 문서 파일(동기화 폴더)에 쓸 수 있는지 — 저장 담당은 쓸 수 있는 PC 중에서 고름 */
  let room = null;                       // { docId, bc, fb, peers: Map }
  let base = null;                       // 마지막으로 서로 맞춘 상태 (scan 결과)
  let rn = 0;                            // 받은 원격 변경 번호 (되돌리기 때 상대 변경을 빼는 데 씀)
  let remoteLog = [];                    // [{ n, keys }]
  let queue = [];                        // 편집·끌기 중에 받은 변경 (끝나면 적용)
  let queuedAt = 0;
  const seen = new Map();                // 메시지 id → 1 (중복 제거)
  let applying = false, lastLocal = 0, lastPres = '', tick = 0;
  const fb = { ready: false, loading: null, app: null, auth: null, db: null, D: null, A: null, user: null, connected: false, err: '' };
  const listeners = new Set();           // 상태가 바뀌면 부르는 함수들(설정 화면·상태 표시)

  /* ---------- 설정 ---------- */
  function cfg() { let c = null; try { c = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {} if (!c || typeof c !== 'object') c = {}; if (c.on == null) c.on = true; if (!Array.isArray(c.emails)) c.emails = []; if (c.fb && typeof c.fb !== 'object') c.fb = null; return c; }
  function setCfg(patch) { const c = Object.assign(cfg(), patch); try { localStorage.setItem(KEY, J(c)); } catch (e) {} emit(); return c; }
  function emit() { listeners.forEach(f => { try { f(); } catch (e) {} }); }
  // Firebase 콘솔의 "구성(Config)" 글을 붙여 넣으면 { … } 부분만 읽음 (const firebaseConfig = { … }; 전체를 붙여도 됨)
  function parseFbConfig(text) {
    let t = String(text || ''); const at = t.search(/firebaseConfig\s*=/); if (at >= 0) t = t.slice(at); /* Firebase가 주는 글 통째(import 줄 포함)를 붙여 넣어도 설정 부분만 */
    t = t.replace(/[\u200b-\u200d\ufeff]/g, '').replace(/[“”]/g, '"').replace(/[‘’]/g, "'");  /* 보이지 않는 글자·둥근 따옴표 정리 */
    const m = t.match(/\{[\s\S]*?\}/); if (!m) return null;
    let o = null; try { o = JSON.parse(m[0]); } catch (e) { try { o = Function('"use strict"; return (' + m[0] + ')')(); } catch (e2) { return null; } }
    if (!o || !o.apiKey || !o.projectId) return null;
    if (!o.databaseURL) o.databaseURL = `https://${o.projectId}-default-rtdb.firebaseio.com`;
    const keep = {}; ['apiKey', 'authDomain', 'databaseURL', 'projectId', 'appId', 'storageBucket', 'messagingSenderId'].forEach(k => { if (o[k]) keep[k] = String(o[k]).replace(/\s+/g, ''); });
    if (!keep.authDomain) keep.authDomain = keep.projectId + '.firebaseapp.com';
    return keep;
  }
  // Firebase 보안 규칙: 허용한 Google 계정만 읽기·쓰기
  function rulesText(emails) {
    const list = (emails || cfg().emails).map(e => String(e).trim().toLowerCase()).filter(e => /^[^\s@]+@[^\s@]+$/.test(e));
    const cond = list.length ? `auth != null && auth.token.email_verified == true && (${list.map(e => `auth.token.email == '${e}'`).join(' || ')})` : 'false';
    return JSON.stringify({ rules: { live: { '.read': cond, '.write': cond, '$doc': { ops: { '.indexOn': ['t'] }, inbox: { '$who': { '.indexOn': ['t'] } } } } } }, null, 2);
  }

  /* ---------- 문서 → 요소 단위 지도 ---------- */
  function pageAttrs(p) { const o = {}; for (const k in p) if (k !== 'els') o[k] = p[k]; return o; }
  function scan(d) {
    const v = { doc: new Map(), pageIds: [], pages: new Map() };
    for (const k in d) if (k !== 'pages' && !SKIP.includes(k)) v.doc.set(k, J(d[k]));
    (d.pages || []).forEach(p => { v.pageIds.push(p.id); const els = new Map(); (p.els || []).forEach(e => els.set(e.id, J(e))); v.pages.set(p.id, { attrs: J(pageAttrs(p)), ids: (p.els || []).map(e => e.id), els }); });
    return v;
  }
  // a → b 로 가는 변경 목록. a가 없으면 b 전체
  function diff(a, b, d) {
    const ops = [];
    const keys = new Set([...(a ? a.doc.keys() : []), ...b.doc.keys()]);
    for (const k of keys) { const va = a ? a.doc.get(k) : undefined, vb = b.doc.get(k); if (va !== vb) ops.push(vb === undefined ? { op: 'doc', k, del: true } : { op: 'doc', k, v: JSON.parse(vb) }); }
    if (a) a.pageIds.forEach(id => { if (!b.pages.has(id)) ops.push({ op: 'pageDel', pg: id }); });
    b.pageIds.forEach((id, i) => {
      const pb = b.pages.get(id), pa = a && a.pages.get(id);
      if (!pa) { const p = d.pages.find(x => x.id === id); ops.push({ op: 'pageAdd', pg: id, i, page: p }); return; }
      if (pa.attrs !== pb.attrs) ops.push({ op: 'page', pg: id, v: JSON.parse(pb.attrs) });
      pa.ids.forEach(eid => { if (!pb.els.has(eid)) ops.push({ op: 'del', pg: id, id: eid }); });
      let changed = false;
      pb.ids.forEach((eid, j) => { const sb = pb.els.get(eid), sa = pa.els.get(eid); if (sa === sb) return; if (!sa) { ops.push({ op: 'set', pg: id, i: j, el: JSON.parse(sb) }); changed = true; return; }
        /* 있던 요소: 바뀐 속성만 보냄 — 두 PC가 같은 요소의 다른 속성(글·색 등)을 동시에 고쳐도 둘 다 남음 */
        const ea = JSON.parse(sa), eb = JSON.parse(sb), set = {}, del = []; for (const k of new Set([...Object.keys(ea), ...Object.keys(eb)])) { if (!(k in eb)) del.push(k); else if (J(ea[k]) !== J(eb[k])) set[k] = eb[k]; }
        ops.push({ op: 'patch', pg: id, id: eid, set, del }); });
      if (J(pa.ids.filter(x => pb.els.has(x))) !== J(pb.ids.filter(x => pa.els.has(x))) || changed) ops.push({ op: 'order', pg: id, ids: pb.ids });
    });
    if (a && J(a.pageIds) !== J(b.pageIds)) ops.push({ op: 'pages', ids: b.pageIds });
    return ops;
  }
  const keyOf = op => op.op === 'doc' ? 'doc:' + op.k : op.op === 'pages' ? 'pages' : op.op === 'order' ? 'order:' + op.pg : op.op === 'set' ? op.pg + '/' + op.el.id : op.op === 'del' || op.op === 'patch' ? op.pg + '/' + op.id : 'page:' + op.pg;
  // 긴 data: 문자열(그림)을 표시로 바꿈 — Firebase로 보낼 때만
  function slim(v) { if (typeof v === 'string') return v.length > BIG && /^data:/.test(v) ? BIG_MARK : v; if (Array.isArray(v)) return v.map(slim); if (v && typeof v === 'object') { const o = {}; for (const k in v) o[k] = slim(v[k]); return o; } return v; }
  // 표시로 온 값은 이쪽에 있던 값으로 채움. 채우지 못하면 true(파일에서 보충할 것)
  function unslim(v, old, miss) {
    if (v === BIG_MARK) { if (typeof old === 'string' && old !== BIG_MARK) return old; miss.v = true; return v; }
    if (Array.isArray(v)) return v.map((x, i) => unslim(x, Array.isArray(old) ? old[i] : undefined, miss));
    if (v && typeof v === 'object') { const o = {}; for (const k in v) o[k] = unslim(v[k], old && typeof old === 'object' ? old[k] : undefined, miss); return o; }
    return v;
  }
  const hasBig = v => J(v).includes('"' + BIG_MARK + '"');
  const pending = new Set();  // 그림이 빠진 채 받은 요소 'pg/id' (파일이 오면 보충)

  /* ---------- 받은 변경을 문서에 적용 ---------- */
  function apply(ops, d) {
    const touched = [];   // [키, 바뀐 속성 목록(요소 전체면 null)]
    const pageOf = id => d.pages.find(p => p.id === id);
    if (!Array.isArray(ops) || ops.length > 5000) return touched;
    for (const op of ops) {
      let attrs = null;
      try {
        if (!op || typeof op !== 'object') continue;
        if (op.op === 'doc' && (typeof op.k !== 'string' || /^(__proto__|constructor|prototype|pages|assets|media)$/.test(op.k))) continue;  /* 11/26 보안 조: 받은 변경은 아무 칸이나 바꾸지 못하게 */
        if (op.op === 'doc') { if (op.del) delete d[op.k]; else d[op.k] = op.v; }
        else if (op.op === 'page') { const p = pageOf(op.pg); if (!p) continue; for (const k in p) if (k !== 'els') delete p[k]; Object.assign(p, op.v); }
        else if (op.op === 'pageAdd') { const miss = { v: false }; const page = unslim(op.page, pageOf(op.pg), miss); if (!Array.isArray(page.els)) page.els = []; const p = pageOf(op.pg); if (p) { Object.keys(p).forEach(k => delete p[k]); Object.assign(p, page); } else d.pages.splice(Math.min(op.i || 0, d.pages.length), 0, page); if (miss.v) page.els.forEach(e => pending.add(op.pg + '/' + e.id)); }
        else if (op.op === 'pageDel') { if (d.pages.length > 1) d.pages = d.pages.filter(p => p.id !== op.pg); }
        else if (op.op === 'pages') { const m = new Map(d.pages.map(p => [p.id, p])); const out = op.ids.map(id => m.get(id)).filter(Boolean); d.pages.forEach(p => { if (!op.ids.includes(p.id)) out.push(p); }); if (out.length) d.pages = out; }
        else if (op.op === 'set') { const p = pageOf(op.pg); if (!p) continue; const j = p.els.findIndex(e => e.id === op.el.id); const miss = { v: false }; const el = unslim(op.el, j >= 0 ? p.els[j] : undefined, miss); if (j >= 0) { const old = p.els[j]; attrs = []; for (const k of new Set([...Object.keys(old), ...Object.keys(el)])) if (J(old[k]) !== J(el[k])) attrs.push(k); p.els[j] = el; } else p.els.splice(Math.min(op.i || 0, p.els.length), 0, el); const k = op.pg + '/' + el.id; if (miss.v) pending.add(k); else pending.delete(k); }
        else if (op.op === 'patch') { const p = pageOf(op.pg); const el = p && p.els.find(e => e.id === op.id); if (!el) continue; const miss = { v: false }; attrs = []; const late = k => { if (!op.ts) return false; const key = op.pg + '/' + op.id + '/' + k, st = [op.ts, op.by || '']; if (!newer(st, pts.get(key))) return true; pts.set(key, st); return false; };  /* 이 PC가 더 늦게 고친 속성은 그대로 둠 */
          for (const k in (op.set || {})) { if (late(k)) continue; const v = unslim(op.set[k], el[k], miss); if (J(el[k]) !== J(v)) { el[k] = v; attrs.push(k); } } (op.del || []).forEach(k => { if (late(k)) return; if (k in el) { delete el[k]; attrs.push(k); } }); if (miss.v) pending.add(op.pg + '/' + op.id); }
        else if (op.op === 'del') { const p = pageOf(op.pg); if (!p) continue; p.els = p.els.filter(e => e.id !== op.id); pending.delete(op.pg + '/' + op.id); }
        else if (op.op === 'order') { const p = pageOf(op.pg); if (!p) continue; const m = new Map(p.els.map(e => [e.id, e])); const out = op.ids.map(id => m.get(id)).filter(Boolean); p.els.forEach(e => { if (!op.ids.includes(e.id)) out.push(e); }); p.els = out; }
        try { if (window.NC && NC.cleanLive) NC.cleanLive(d, op); } catch (e) {}  /* 받은 요소·쪽을 문서 열 때와 같은 검사로 (html·속성·id) */
        touched.push([keyOf(op), attrs]);
      } catch (e) { console.warn('실시간 변경 적용 실패', op, e); }
    }
    return touched;
  }
  /* ---------- 파일로 온 다른 PC 판과 합치기 (11/26 팀장님 「같은 파일을 여러 곳에서 열면 충돌 사본이 자꾸 — 같이 작업하는 것으로」) ----------
     base(두 판이 함께 가졌던 판) → mine(이 PC) 변경을 theirs(다른 PC) 위에 요소·속성 단위로 얹음. 같은 속성을 둘 다 고쳤으면 이 PC 것. 그림·글꼴은 합집합 */
  /* ---- 3방향 깊은 합치기 (11/27 합치기 조: 표 칸·달력 날짜·영상 장면·책 원고가 통째로 한쪽만 남던 것) ----
     b 기준판 · m 이 PC · t 다른 PC. 한쪽만 바꿨으면 그쪽 · 객체는 칸마다 · id 있는 목록(장면·트랙 등)은 id마다 · 길이 같은 목록(표 줄·칸)은 자리마다 ·
     여러 줄 글(원고·글 상자)은 줄 단위로 · 그래도 같은 곳을 둘 다 바꿨으면 이 PC 것(conf에 적음) */
  const plainO = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const idList = a => Array.isArray(a) && a.every(x => plainO(x) && typeof x.id === 'string' && x.id);
  function hunks(a, b) {  /* 기준 줄 a → 새 줄 b: [{ s, e, ins }] = a[s,e)를 ins로 */
    let p = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++;
    let q = 0; while (q < a.length - p && q < b.length - p && a[a.length - 1 - q] === b[b.length - 1 - q]) q++;
    const A = a.slice(p, a.length - q), X = b.slice(p, b.length - q), n = A.length, m = X.length; if (n * m > 4e6) return null;
    const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = A[i] === X[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const H = []; let i = 0, j = 0, hs = -1, hj = -1; const flush = () => { if (hs >= 0) { H.push({ s: p + hs, e: p + i, ins: X.slice(hj, j) }); hs = -1; } };
    while (i < n || j < m) { if (i < n && j < m && A[i] === X[j]) { flush(); i++; j++; } else { if (hs < 0) { hs = i; hj = j; } if (j < m && (i >= n || dp[i][j + 1] >= dp[i + 1][j])) j++; else i++; } }
    flush(); return H;
  }
  function lines3(b, m, t) {
    const B = b.split('\n'), hm = hunks(B, m.split('\n')), ht = hunks(B, t.split('\n')); if (!hm || !ht) return null;
    const same = (x, y) => x.s === y.s && x.e === y.e && J(x.ins) === J(y.ins);
    for (const x of hm) for (const y of ht) { if (same(x, y)) continue; if ((x.s < y.e && y.s < x.e) || (x.s === y.s && (x.s === x.e || y.s === y.e))) return null; }  /* 같은 줄 근처를 둘 다 고침 */
    const all = hm.concat(ht.filter(y => !hm.some(x => same(x, y)))).sort((x, y) => x.s - y.s || x.e - y.e); const out = []; let pos = 0;
    for (const h of all) { out.push(...B.slice(pos, h.s), ...h.ins); pos = h.e; } out.push(...B.slice(pos)); return out.join('\n');
  }
  function merge3(b, m, t, conf, path) {
    const jb = J(b), jm = J(m), jt = J(t);
    if (jm === jb) return t; if (jt === jb || jm === jt) return m;
    if (plainO(m) && plainO(t) && (b === undefined || plainO(b))) { const B = b || {}, o = {}; for (const k of new Set([...Object.keys(m), ...Object.keys(t)])) { const v = merge3(B[k], m[k], t[k], conf, path + '.' + k); if (v !== undefined) o[k] = v; } return o; }
    if (Array.isArray(m) && Array.isArray(t) && (b === undefined || Array.isArray(b))) { const B = b || [];
      if (idList(m) && idList(t) && idList(B) && (m.length || t.length)) {
        const bm = new Map(B.map(x => [x.id, x])), mm = new Map(m.map(x => [x.id, x])), tm = new Map(t.map(x => [x.id, x])), out = [];
        for (const x of t) { if (bm.has(x.id) && !mm.has(x.id)) continue; /* 이 PC가 지움 */ out.push(mm.has(x.id) ? merge3(bm.get(x.id), mm.get(x.id), x, conf, path + '#' + x.id) : x); }
        m.forEach((x, i) => { if (tm.has(x.id) || bm.has(x.id)) return; /* 이 PC가 새로 넣음 → 이 PC에서 앞에 있던 것 뒤에 */ let at = 0; for (let k = i - 1; k >= 0; k--) { const j = out.findIndex(y => y.id === m[k].id); if (j >= 0) { at = j + 1; break; } } out.splice(at, 0, x); });
        return out; }
      if (m.length === t.length && B.length === m.length) return m.map((x, i) => merge3(B[i], x, t[i], conf, path + '[' + i + ']'));
      const prim = a => a.every(x => x === null || typeof x !== 'object');
      if (prim(m) && prim(t) && prim(B)) { const bs = new Set(B.map(J)), ms = new Set(m.map(J)), ts = new Set(t.map(J)); const out = m.filter(x => !(bs.has(J(x)) && !ts.has(J(x)))); t.forEach(x => { if (!bs.has(J(x)) && !ms.has(J(x))) out.push(x); }); return out; }  /* 이름 목록 등: 두 쪽이 더한 것은 모두, 한쪽이 뺀 것은 빼고 */
    }
    if (typeof m === 'string' && typeof t === 'string' && typeof b === 'string' && (m.includes('\n') || t.includes('\n') || b.includes('\n'))) { const r = lines3(b, m, t); if (r != null) return r; }
    conf.push(path); return m;
  }
  const GEN = p => !!p && !!(p.flow || p.toc || p.cert || p.att);  /* 원본(원고·명단)에서 다시 만드는 쪽 — 만들 때마다 쪽 번호가 바뀜 */
  const elName = e => (e && (e.name || (typeof e.text === 'string' && e.text.trim().slice(0, 12)) || ({ tbl: '표', cal: '달력', image: '그림', shape: '도형' })[e.type])) || '요소';
  function dedupeIds(out) { const seen = new Set(); (out.pages || []).forEach(p => { p.els = (p.els || []).filter(e => { if (!e || !e.id) return true; if (seen.has(e.id)) return false; seen.add(e.id); return true; }); }); }
  /* 지운 요소 묘비(gone): 기준판이 없어 합집합으로 합칠 때 지운 요소가 되살아나지 않게 (storage.js가 저장할 때 적음) */
  const goneOf = d => new Set(Array.isArray(d && d.gone) ? d.gone : []);
  let lastInfo = { conf: [], union: false, what: [] };
  function mergeDocs(baseD, mineD, theirsD) {
    const out = JSON.parse(J(Object.assign({}, theirsD, { assets: undefined })));
    out.assets = Object.assign({}, theirsD.assets || {}, mineD.assets || {});
    const sb = scan(baseD), sm = scan(mineD);
    let ops = diff(sb, sm, mineD);
    /* 순서: 이 PC가 실제로 순서를 바꾼 때만 보냄 (쪽·요소를 더하기만 했는데 상대가 바꾼 순서를 되돌리던 것) */
    const relSame = (a, b) => { const A = new Set(a), Bs = new Set(b); return J(a.filter(x => Bs.has(x))) === J(b.filter(x => A.has(x))); };
    const conf = [], what = new Set(), pgOf = (d, id) => (d.pages || []).find(p => p.id === id), elIn = (d, pg, id) => { const p = pgOf(d, pg); let e = p && (p.els || []).find(x => x.id === id); if (!e) for (const q of d.pages || []) { e = (q.els || []).find(x => x.id === id); if (e) break; } return e; };
    ops = ops.filter(op => {
      if (op.op === 'pageDel') { const tp = pgOf(theirsD, op.pg), bp = pgOf(baseD, op.pg); if (tp && bp) { const bIds = new Set((bp.els || []).map(e => e.id)); if ((tp.els || []).some(e => !bIds.has(e.id))) { what.add('지운 쪽에 다른 PC가 넣은 요소(쪽을 남김)'); return false; } } }  /* 이 PC가 지운 쪽에 다른 PC가 새 요소를 넣었으면 쪽을 남김 */
      if (op.op === 'del') { const eb = elIn(baseD, op.pg, op.id), et = elIn(theirsD, op.pg, op.id); if (eb && et && J(eb) !== J(et)) what.add(elName(et) + '(다른 PC가 고쳤지만 이 PC가 지움)'); }
      if (op.op === 'pages') return !relSame(sb.pageIds, sm.pageIds); if (op.op === 'order') { const pa = sb.pages.get(op.pg), pb = sm.pages.get(op.pg); return !(pa && pb && relSame(pa.ids, pb.ids)); } return true; });
    const was = applying; applying = true; try { apply(ops, out); } finally { applying = was; }
    /* 요소: 둘 다 바꾼 속성은 깊이 합침 (표 칸·글 줄) */
    ops.forEach(op => { if (op.op !== 'patch') return; const eb = elIn(baseD, op.pg, op.id), em = elIn(mineD, op.pg, op.id), et = elIn(theirsD, op.pg, op.id), eo = elIn(out, op.pg, op.id); if (!eb || !em || !et || !eo) return;
      for (const k in (op.set || {})) { if (J(eb[k]) === J(et[k])) continue; const n0 = conf.length, v = merge3(eb[k], em[k], et[k], conf, k); if (v === undefined) delete eo[k]; else eo[k] = v; if (conf.length > n0) what.add(elName(em)); } });
    /* 문서 칸(달력·영상 트랙·원고·책 설정·출석부 명단 등) */
    for (const k of new Set([...Object.keys(mineD), ...Object.keys(theirsD)])) { if (k === 'pages' || k === 'media' || SKIP.includes(k) || k === 'mergeNote') continue; if (J(baseD[k]) === J(mineD[k])) continue;
      if (k === 'merge') { /* 메일머지 명단은 통째로 (11/28 점검: 줄 번호끼리 칸을 합치면 이름과 사진·반이 서로 다른 아이 것으로 섞였음) — 둘 다 바꿨으면 이 PC 것, 사진은 이름이 같은 한 사람에게만 옮김 */
        const o = mineD.merge === undefined ? undefined : JSON.parse(J(mineD.merge)); if (o === undefined) delete out.merge; else out.merge = o;
        if (J(baseD.merge) !== J(theirsD.merge) && J(theirsD.merge) !== J(mineD.merge)) { conf.push('merge'); what.add('메일머지 명단');
          const TL = ((theirsD.merge || {}).list || []).filter(x => x && x.n && x.p), ML = ((o || {}).list || []).filter(x => x && x.n), cnt = (L, n) => L.filter(x => x.n === n).length;
          ML.forEach(w => { if (w.p || cnt(ML, w.n) !== 1 || cnt(TL, w.n) !== 1) return; const t = TL.find(x => x.n === w.n); w.p = t.p; }); }
        continue; }
      const n0 = conf.length, v = merge3(baseD[k], mineD[k], theirsD[k], conf, k); if (v === undefined) delete out[k]; else out[k] = v; if (conf.length > n0) what.add(({ bstory: '원고', calendar: '달력', tracks: '영상 타임라인', att: '출석부 명단', cert: '상장 명단', book: '책 설정' })[k] || k); }
    if (J(baseD.media) !== J(mineD.media) && mineD.media !== undefined) out.media = merge3(baseD.media, mineD.media, theirsD.media, conf, 'media');
    if (Array.isArray(theirsD.fonts) || Array.isArray(mineD.fonts)) { const seen = new Set(), f = []; [].concat(theirsD.fonts || [], mineD.fonts || []).forEach(x => { const k = J(x); if (!seen.has(k)) { seen.add(k); f.push(x); } }); out.fonts = f; }
    /* 다른 PC가 지운 쪽에 이 PC가 새로 넣은 요소 → 그 쪽을 되살림 */
    const outP = new Set(out.pages.map(p => p.id)); ops.forEach(op => { if (op.op !== 'set' || outP.has(op.pg)) return; const mp = pgOf(mineD, op.pg); if (!mp) return; const i = mineD.pages.indexOf(mp); out.pages.splice(Math.min(i, out.pages.length), 0, JSON.parse(J(mp))); outP.add(op.pg); what.add('지운 쪽에 넣은 요소(쪽을 되살림)'); });
    /* 다시 만드는 쪽(책 본문·차례, 출석부·상장): 두 벌 되지 않게 한쪽 것만 — 이 PC가 다시 만들지 않았으면 다른 PC 것 */
    const gids = d => (d.pages || []).filter(GEN).map(p => p.id); if (J(gids(mineD)) !== J(gids(theirsD))) { const src = J(gids(mineD)) === J(gids(baseD)) ? theirsD : mineD, keep = new Set(gids(src));
      out.pages = out.pages.filter(p => !GEN(p) || keep.has(p.id)); const have = new Set(out.pages.map(p => p.id)); src.pages.forEach((p, i) => { if (!GEN(p) || have.has(p.id)) return; let at = 0; for (let k = i - 1; k >= 0; k--) { const j = out.pages.findIndex(q => q.id === src.pages[k].id); if (j >= 0) { at = j + 1; break; } } out.pages.splice(at, 0, JSON.parse(J(p))); });
      if (src === mineD && ['bstory', 'att', 'cert'].some(k => J(out[k]) !== J(mineD[k]))) what.add('책 본문·출석부·상장 쪽은 「다시 만들기·흘리기」를 하면 다른 PC 원고·명단이 들어감'); }
    dedupeIds(out);
    { const G = new Set([...goneOf(mineD), ...goneOf(theirsD)]), have = new Set(); out.pages.forEach(p => p.els.forEach(e => have.add(e.id))); const g = [...G].filter(x => !have.has(x)).slice(0, 300); if (g.length) out.gone = g; else delete out.gone; }
    lastInfo = { conf, union: false, what: [...what].slice(0, 6) }; return out;
  }
  /* 기준판을 못 찾을 때(예전 판·새로 고침 직후): 사본을 만들지 않고 둘을 합침 — 이 PC 판에 상대에만 있는 쪽·요소를 더함(같은 요소는 이 PC 것), 그림·글꼴은 합집합.
     11/27: 상대가 지운 요소(gone)는 빼고, 이 PC가 지운 요소는 되살리지 않음 · 다른 쪽으로 옮긴 요소가 두 개 되지 않게(문서 전체 id) */
  function unionDocs(mineD, theirsD) {
    const out = JSON.parse(J(Object.assign({}, mineD, { assets: undefined }))); out.assets = Object.assign({}, theirsD.assets || {}, mineD.assets || {});
    const gm = goneOf(mineD), gt = goneOf(theirsD), tIds = new Set(); (theirsD.pages || []).forEach(p => (p.els || []).forEach(e => tIds.add(e.id)));
    out.pages.forEach(p => { p.els = (p.els || []).filter(e => !(gt.has(e.id) && !tIds.has(e.id))); });
    const all = new Set(); out.pages.forEach(p => p.els.forEach(e => all.add(e.id)));
    const mp = new Map(out.pages.map(p => [p.id, p]));
    (theirsD.pages || []).forEach((tp, ti) => { const p = mp.get(tp.id); if (!p) { if (GEN(tp) && (mineD.pages || []).some(GEN)) return; const np = JSON.parse(J(tp)); np.els = (np.els || []).filter(e => !gm.has(e.id) && !all.has(e.id)); np.els.forEach(e => all.add(e.id)); out.pages.splice(Math.min(ti, out.pages.length), 0, np); return; }
      (tp.els || []).forEach((e, ei) => { if (all.has(e.id) || gm.has(e.id)) return; all.add(e.id); p.els.splice(Math.min(ei, p.els.length), 0, JSON.parse(J(e))); }); });
    if (Array.isArray(theirsD.fonts) || Array.isArray(mineD.fonts)) { const seen = new Set(), f = []; [].concat(mineD.fonts || [], theirsD.fonts || []).forEach(x => { const k = J(x); if (!seen.has(k)) { seen.add(k); f.push(x); } }); out.fonts = f; }
    { const G = new Set([...gm, ...gt]); const g = [...G].filter(x => !all.has(x)).slice(0, 300); if (g.length) out.gone = g; }
    lastInfo = { conf: [], union: true, what: [] }; return out;
  }
  /* 지금 열린 문서 d를 target과 같게 — 통째로 바꾸지 않고 달라진 요소만(보던 쪽·선택·되돌리기가 그대로) */
  function patchTo(d, target) {
    const ops = diff(scan(d), scan(target), target);
    const was = applying; applying = true; try { apply(ops, d); } finally { applying = was; }
    if (target.assets) { d.assets = d.assets || {}; for (const k in target.assets) if (!(k in d.assets)) d.assets[k] = target.assets[k]; }
    if (J(d.media) !== J(target.media) && target.media !== undefined) d.media = JSON.parse(J(target.media));
    if (Array.isArray(target.fonts)) d.fonts = target.fonts.slice();
    if (room && room.docId === d.docId) base = scan(d);  /* 파일로 받은 것은 실시간으로 다시 보내지 않음 */
    return ops.length;
  }
  // 편집·끌기 중이 아니면 바로, 아니면 잠시 뒤에
  function busy() { if (!api) return true; const s = api.state(); if (s.drag || s.editing) return true; const a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.closest('#inspector') && Date.now() - queuedAt < 3000) return true; return false; }
  function receiveOps(ops) { if (!ops || !ops.length) return; if (!queue.length) queuedAt = Date.now(); queue.push(...ops); flush(); }
  function flush() {
    if (!queue.length || !api || busy()) return;
    changed();             /* 아직 안 보낸 이 PC 변경(오른쪽 칸에 쓰는 중인 글 등)을 먼저 보냄 — 아래에서 기준(base)을 다시 잡으면 영영 안 보내지므로 */
    const ops = queue; queue = [];
    const d = api.doc();
    applying = true;
    try {
      const touched = apply(ops, d);
      rn++; remoteLog.push({ n: rn, keys: touched }); if (remoteLog.length > 600) remoteLog.shift();
      api.afterRemote();     // 쪽·선택 정리, 다시 그리기, 기록 고쳐 쓰기, 저장 예약
      base = scan(d);        // 다시 그리며 글 상자 높이가 맞춰진 뒤의 상태를 기준으로
    } finally { applying = false; }
    paint();
  }
  // 되돌리기·다시 실행: from → to 로 가되, 그 사이에 받은 상대 변경은 건드리지 않음
  function step(fromS, toS, fromMeta, toMeta) {
    const a = JSON.parse(fromS), b = JSON.parse(toS);
    const lo = Math.min(fromMeta.rn || 0, toMeta.rn || 0), hi = Math.max(fromMeta.rn || 0, toMeta.rn || 0);
    const excl = new Map();   // 키 → '*'(통째로) | Set(속성)
    remoteLog.forEach(r => { if (r.n > lo && r.n <= hi) r.keys.forEach(([k, attrs]) => { const cur = excl.get(k); if (!attrs || cur === '*') excl.set(k, '*'); else { const st = cur || new Set(); attrs.forEach(x => st.add(x)); excl.set(k, st); } }); });
    const d = api.doc(); const plain = [];
    for (const op of diff(scan(a), scan(b), b)) {
      const ex = excl.get(keyOf(op));
      if (!ex) { plain.push(op); continue; }
      if (ex === '*') continue;
      if (op.op === 'patch') { const p = d.pages.find(x => x.id === op.pg), cur = p && p.els.find(e => e.id === op.id); if (!cur) continue; for (const k in op.set) if (!ex.has(k)) cur[k] = op.set[k]; op.del.forEach(k => { if (!ex.has(k)) delete cur[k]; }); continue; }
      if (op.op !== 'set') continue;
      const p = d.pages.find(x => x.id === op.pg), cur = p && p.els.find(e => e.id === op.el.id); if (!cur) continue;
      const pa = a.pages.find(x => x.id === op.pg), ea = pa && pa.els.find(e => e.id === op.el.id) || {};
      for (const k of new Set([...Object.keys(ea), ...Object.keys(op.el)])) { if (ex.has(k) || J(ea[k]) === J(op.el[k])) continue; if (op.el[k] === undefined) delete cur[k]; else cur[k] = op.el[k]; }
    }
    apply(plain, d);
    return plain.length;
  }

  /* ---------- 보내기 ---------- */
  function changed() {
    if (!api || applying) return;
    const d = api.doc(); lastLocal = Date.now();
    if (!room || room.docId !== d.docId) return;
    const v = scan(d);
    const ops = base ? diff(base, v, d) : [];
    base = v;
    if (ops.length) { const st = [Date.now(), me.id]; ops.forEach(op => { if (op.op !== 'patch') return; op.ts = st[0]; op.by = st[1]; Object.keys(op.set).concat(op.del).forEach(k => pts.set(op.pg + '/' + op.id + '/' + k, st)); }); send({ kind: 'ops', ops }); }
  }
  function send(msg, to) {
    msg = Object.assign({ id: rid(), from: me.id, pc: pcName(), joined: me.joined, fs: canSave() }, msg); if (to) msg.to = to;
    seen.set(msg.id, 1);
    if (room.bc) { try { room.bc.postMessage(msg); } catch (e) { console.warn('BroadcastChannel', e); } }
    if (room.fb) room.fb.send(msg, to);
  }
  function pcName() { return (NC.store && NC.store.pcName()) || 'PC'; }
  function onMessage(msg, via) {
    if (!msg || !room || msg.from === me.id || seen.has(msg.id)) return;
    if (msg.to && msg.to !== me.id) return;
    seen.set(msg.id, 1); if (seen.size > 3000) { const k = seen.keys().next().value; seen.delete(k); }
    if (msg.kind === 'ops') { receiveOps(msg.ops); touch(msg, null, via); }
    else if (msg.kind === 'presence') { touch(msg, msg.p, via); }
    else if (msg.kind === 'cur') { touch(msg, null, via); const x = room.peers.get(msg.from); if (x) { x.c = msg.c || null; x.ct = Date.now(); } paintCursors(); }
    else if (msg.kind === 'bye') { const x = room.peers.get(msg.from); room.peers.delete(msg.from); if (x) note(`${x.pc || '다른 PC'}에서 이 문서를 닫았습니다`); emit(); paint(); checkSaver(); }
    else if (msg.kind === 'hello') { touch(msg, null, via); if (oldest() === me.id && api) { changed(); const d = api.doc(); send({ kind: 'state', pages: d.pages, doc: docFields(d), q: queue.slice() }, msg.from); } }  /* 아직 못 보낸 이 PC 변경은 먼저 보내고, 받았지만 (편집 중이라) 아직 적용 안 한 다른 PC 변경도 함께 넘김 */
    else if (msg.kind === 'state') { if (!api) return; const d = api.doc(); const sd = Object.assign({}, msg.doc, { pages: msg.pages }); const ops = diff(scan(d), scan(sd), sd); if (ops.length) { const st9 = NC.store && NC.store.state;
        if (st9 && st9.dirty && ops.some(o => o.op === 'del' || o.op === 'pageDel' || o.op === 'set' || o.op === 'patch')) {
          /* 11/27 팀장님 「송년회 포스터 충돌 사본 6개」: 예전엔 다시 들어올 때마다(새 버전·끊겼다 붙음) 저장 안 된 이 PC 작업을 드라이브 「충돌 사본」 파일로 만듦 — 실시간 중엔 저장 담당이 아닌 PC가 늘 「저장 안 됨」이라 거듭 생김
             → 사본 파일 없이: 마지막 저장 판을 기준으로 이 PC가 고친 것을 상대 상태 위에 합치고(이 PC 것을 상대에게도 보냄), 만일을 위해 이 브라우저 「직전 문서」에만 한 부 */
          const mine = JSON.parse(JSON.stringify(d));
          (async () => { try { if (NC.store.keepLocal) await NC.store.keepLocal(mine, '실시간 들어가기 전 이 PC 작업');
              const b = st9.lastSaveId && NC.store.verById ? await NC.store.verById(st9.lastSaveId) : null; const out = b ? mergeDocs(b, mine, sd) : unionDocs(mine, sd);
              receiveOps(diff(scan(api.doc()), scan(out), out)); const sdv = scan(sd); const push = (n) => { if (queue.length && n < 20) { setTimeout(() => push(n + 1), 250); return; } try { base = sdv; changed(); } catch (e) {} }; setTimeout(() => push(0), 250);  /* 상대가 보낸 상태를 기준으로 이 PC가 더한 것을 보냄 (합친 뒤 기준이 합친 상태가 되어 안 보내지던 것) */ } catch (e) { receiveOps(ops); } })();
        } else receiveOps(ops); } if (Array.isArray(msg.q) && msg.q.length) receiveOps(msg.q); }
  }
  function docFields(d) { const o = {}; for (const k in d) if (k !== 'pages' && !SKIP.includes(k)) o[k] = d[k]; return o; }
  // 접속자 기록. via: 'bc'(같은 브라우저) | 'fb'(Firebase) — 어느 통로로 마지막에 봤는지 남겨 끊김 판정에 씀
  function touch(msg, p, via) { let x = room.peers.get(msg.from); if (!x) { x = { id: msg.from, pc: msg.pc, joined: msg.joined || Date.now(), color: COLORS[room.peers.size % COLORS.length], bc: 0, fb: 0 }; room.peers.set(msg.from, x); note(`${via !== 'fb' || (msg.pc && msg.pc === pcName()) ? '이 PC의 다른 탭(창)' : (x.pc || '다른 PC')}에서 이 문서를 함께 열었습니다 — 상대 커서와 고르는 요소가 색으로 보입니다. 같은 요소를 동시에 고치면 나중에 고친 쪽만 남습니다`); emit(); checkSaver(); } x[via === 'fb' ? 'fb' : 'bc'] = Date.now(); x.pc = msg.pc || x.pc; const fs0 = x.fs; if (typeof msg.fs === 'boolean') x.fs = msg.fs; if (p) { x.cur = p.cur; x.sel = p.sel || []; x.email = p.email || x.email; if (typeof p.fs === 'boolean') x.fs = p.fs; } if (fs0 !== x.fs) { emit(); checkSaver(); } paint(); }
  function prune() { if (!room) return; let ch = false; for (const [id, p] of room.peers) { const bcLive = p.bc && Date.now() - p.bc < 15000, fbLive = p.fb && (room.fb && fb.connected ? p.fbHere : Date.now() - p.fb < 60000); if (!bcLive && !fbLive) { room.peers.delete(id); ch = true; note(`${p.pc || '다른 PC'}와 연결이 끊겼습니다`); } } if (ch) { emit(); paint(); checkSaver(); } }
  // 가장 먼저 들어온 PC(파일 저장 담당·상태 보내기 담당)
  function oldest() { const all = [Object.assign({}, me, { fs: canSave() }), ...room.peers.values()], ok = all.filter(p => p.fs !== false), list = ok.length ? ok : all; let best = list[0]; for (const p of list) if (p.joined < best.joined || (p.joined === best.joined && p.id < best.id)) best = p; return best.id; }  /* 파일에 쓸 수 있는 PC 중 가장 먼저 들어온 PC가 저장 담당 */
  let wasSaver = true;
  function checkSaver() { const now = !deferSave(); if (now && !wasSaver && api) api.saveSoon(); wasSaver = now; }

  /* ---------- 방 들어가기·나가기 (문서 번호마다 하나) ---------- */
  function presence() { if (!api) return null; const s = api.state(); const d = api.doc(); return { cur: d.pages[s.cur] && d.pages[s.cur].id, sel: s.sel.slice(0, 20), email: fb.user ? fb.user.email : '', fs: canSave() }; }
  function join(docId) {
    leave();
    const c = cfg(); if (!c.on || !docId) return;
    room = { docId, bc: null, fb: null, peers: new Map() };
    base = scan(api.doc()); remoteLog = []; queue = []; pending.clear(); lastPres = '';
    try { room.bc = new BroadcastChannel('naracal-live:' + docId); room.bc.onmessage = e => onMessage(e.data, 'bc'); } catch (e) {}
    if (fb.ready && fb.user) fbJoin(room);
    lastPres = ''; send({ kind: 'hello' });
    emit();
  }
  function leave() { if (!room) return; try { send({ kind: 'bye' }); } catch (e) {} if (room.bc) { try { room.bc.close(); } catch (e) {} } if (room.fb) room.fb.close(); room = null; base = null; queue = []; emit(); paint(); }
  addEventListener('pagehide', () => { try { leave(); } catch (e) {} });

  /* ---------- Firebase ---------- */
  async function loadFb() {
    const c = cfg(); if (!c.fb) return false;
    if (fb.loading) return fb.loading;
    fb.loading = (async () => {
      try {
        const [App, A, D] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-database.js')]);
        fb.app = App.getApps().find(a => a.name === 'naracal-live') || App.initializeApp(c.fb, 'naracal-live');
        fb.A = A; fb.D = D; fb.auth = A.getAuth(fb.app); fb.db = D.getDatabase(fb.app);
        A.onAuthStateChanged(fb.auth, u => { fb.user = u; fb.err = ''; emit(); if (room) { if (u && !room.fb) fbJoin(room); if (!u && room.fb) { room.fb.close(); room.fb = null; } } });
        try { const r = await A.getRedirectResult(fb.auth); if (r && r.user) fb.user = r.user; } catch (e) { fb.err = e.message; }
        D.onValue(D.ref(fb.db, '.info/connected'), s => { fb.connected = !!s.val(); emit(); });
        D.onValue(D.ref(fb.db, '.info/serverTimeOffset'), s => { fb.offset = s.val() || 0; });
        fb.ready = true; emit();
        return true;
      } catch (e) { fb.err = 'Firebase 불러오기 실패: ' + e.message; fb.loading = null; emit(); return false; }
    })();
    return fb.loading;
  }
  async function login() {
    if (!(await loadFb())) throw new Error(fb.err || 'Firebase 설정이 없습니다');
    const p = new fb.A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
    try { await fb.A.signInWithPopup(fb.auth, p); }
    catch (e) {
      if (/popup-blocked|popup-closed|cancelled-popup|operation-not-supported/.test(e.code || '')) { await fb.A.signInWithRedirect(fb.auth, p); return; }
      const k = (cfg().fb || {}).apiKey || '';
      if (/api-key-not-valid|invalid-api-key/.test(e.code || e.message || '')) throw new Error(`Firebase API 키가 맞지 않습니다 (저장된 키: ${k.slice(0, 8)}…${k.slice(-4)}, ${k.length}글자 — 정상은 39글자). Firebase 콘솔 → 프로젝트 설정 → 내 앱 → "SDK 설정 및 구성"의 구성 글을 그 PC에서 직접 복사해 다시 붙여 넣고 "설정 저장"을 누르세요.`);
      if (/unauthorized-domain/.test(e.code || '')) throw new Error('이 주소가 Firebase 승인된 도메인에 없습니다. Authentication → 설정 → 승인된 도메인에 narachadata.github.io 를 추가하세요.');
      if (/operation-not-allowed/.test(e.code || '')) throw new Error('Firebase에서 Google 로그인이 꺼져 있습니다. Authentication → 로그인 방법 → Google을 사용 설정하세요.');
      throw e;
    }
  }
  async function logout() { if (fb.auth) await fb.A.signOut(fb.auth); }
  const now = () => Date.now() + (fb.offset || 0);
  function fbJoin(r) {
    const D = fb.D, db = fb.db, docId = r.docId, offs = [], timers = [];
    const P = `live/${docId}`;
    const myPres = D.ref(db, `${P}/presence/${me.id}`), myCurRef = D.ref(db, `${P}/cursor/${me.id}`);
    const t = { send(msg, to) {
        const m = slim(Object.assign({}, msg, { t: D.serverTimestamp() }));
        const dest = to ? D.ref(db, `${P}/inbox/${to}`) : D.ref(db, `${P}/ops`);
        const ref = D.push(dest); D.set(ref, m).then(() => { timers.push(setTimeout(() => D.remove(ref).catch(() => {}), to ? 60000 : 25000)); }).catch(e => { fb.err = '보내기 실패: ' + (e.code || e.message); emit(); });
      },
      pres(p) { D.set(myPres, { pc: pcName(), joined: me.joined, p, t: D.serverTimestamp() }).catch(e => { fb.err = '접속 표시 실패: ' + (e.code || e.message); emit(); }); },
      cur(c) { D.set(myCurRef, c ? Object.assign({}, c, { t: D.serverTimestamp() }) : null).catch(() => {}); },
      close() { offs.forEach(f => { try { f(); } catch (e) {} }); timers.forEach(clearTimeout); D.remove(myPres).catch(() => {}); D.remove(myCurRef).catch(() => {}); D.remove(D.ref(db, `${P}/inbox/${me.id}`)).catch(() => {}); } };
    r.fb = t;
    D.onDisconnect(myPres).remove(); D.onDisconnect(myCurRef).remove();
    offs.push(D.onValue(D.ref(db, `${P}/cursor`), s => { const v = s.val() || {}; for (const [id, c] of Object.entries(v)) { if (id === me.id) continue; const x = r.peers.get(id); if (x && J(x.c) !== J({ x: c.x, y: c.y, pg: c.pg })) { x.c = { x: c.x, y: c.y, pg: c.pg }; x.ct = Date.now(); } } for (const x of r.peers.values()) if (x.c && !v[x.id] && x.fbHere) x.c = null; paintCursors(); }, () => {}));
    t.pres(presence());
    const from = now() - 3000;
    offs.push(D.onChildAdded(D.query(D.ref(db, `${P}/ops`), D.orderByChild('t'), D.startAt(from)), s => onMessage(s.val(), 'fb'), e => { fb.err = '읽기 실패(규칙·로그인 확인): ' + (e.code || e.message); emit(); }));
    offs.push(D.onChildAdded(D.query(D.ref(db, `${P}/inbox/${me.id}`), D.orderByChild('t'), D.startAt(from)), s => { onMessage(s.val(), 'fb'); D.remove(s.ref).catch(() => {}); }, () => {}));
    offs.push(D.onValue(D.ref(db, `${P}/presence`), s => {
      const v = s.val() || {};
      for (const [id, x] of Object.entries(v)) { if (id === me.id) continue; touch({ from: id, pc: x.pc, joined: x.joined }, x.p || {}, 'fb'); r.peers.get(id).fbHere = true; }
      for (const p of r.peers.values()) if (!v[p.id]) p.fbHere = false;
      prune(); emit(); paint(); checkSaver();
    }, () => {}));
    // 오래된 변경 치우기 (보낸 쪽이 지우지 못하고 나간 것)
    D.get(D.query(D.ref(db, `${P}/ops`), D.orderByChild('t'), D.endAt(now() - 180000))).then(s => { s.forEach(ch => { D.remove(ch.ref).catch(() => {}); }); }).catch(() => {});
    send({ kind: 'hello' });
  }

  /* ---------- 주기 점검: 방 바꾸기 · 접속 표시 · 미룬 변경 적용 ---------- */
  function sync() {
    if (!api) return;
    const d = api.doc(); const c = cfg();
    const want = c.on && !(api.local && api.local(d)) ? (d.docId || '') : '';  /* 12/22 팀장님: 영상 공방 문서는 이 PC에서만 — 실시간 통로로도 보내지 않음 */
    if ((room ? room.docId : '') !== want) { if (want) join(want); else leave(); }
    if (!room) return;
    prune();
    const p = presence(); const ps = J(p); const chg = ps !== lastPres; tick++;
    if (chg) checkSaver();
    clashCheck();
    if (chg || tick % 10 === 0) { lastPres = ps; if (room.bc) { const m = { id: rid(), from: me.id, pc: pcName(), joined: me.joined, kind: 'presence', p }; try { room.bc.postMessage(m); } catch (e) {} } }
    if (room.fb && (chg || tick % 40 === 0)) room.fb.pres(p);
    if (queue.length) flush();
    if (c.fb && !fb.ready && !fb.loading) loadFb();
  }
  setInterval(sync, 500);

  /* ---------- 파일과의 관계 ---------- */
  const peers = () => room ? room.peers.size : 0;
  // 다른 PC가 먼저 들어와 있으면 그쪽이 파일에 저장하므로 이 PC는 미룸
  function deferSave() { return !!(room && room.peers.size && oldest() !== me.id); }
  // 파일이 바뀌었을 때(다른 PC가 저장): 빠진 그림을 채우고, 내용이 같으면 "저장됨"으로
  function fromFile(j) {
    if (!api || !j) return false;
    const d = api.doc(); let got = false;
    if (j.assets) for (const k in j.assets) if (!d.assets[k]) { d.assets[k] = j.assets[k]; got = true; }
    if (pending.size && j.pages) { for (const key of Array.from(pending)) { const [pg, id] = key.split('/'); const fp = j.pages.find(p => p.id === pg), fe = fp && fp.els.find(e => e.id === id); const p = d.pages.find(p => p.id === pg); const i = p ? p.els.findIndex(e => e.id === id) : -1; if (fe && i >= 0 && !hasBig(fe)) { p.els[i] = JSON.parse(J(fe)); pending.delete(key); got = true; } } }
    const same = J(docFields(j)) === J(docFields(d)) && J(j.pages) === J(d.pages);
    if (!same && (j.savedAt || 0) > lastLocal + 2000 && Date.now() - lastLocal > 10000) { const sd = Object.assign({}, docFields(j), { pages: j.pages }); const ops = diff(scan(d), scan(sd), sd).filter(o => o.op !== 'del' && o.op !== 'pageDel'); if (ops.length) { receiveOps(ops); got = true; } } /* 보정은 추가·변경만 — 아직 전달 안 된 이 PC의 새 요소를 지우지 않음 */
    if (got) { base = scan(d); api.afterRemote(); }
    return same;
  }

  /* ---------- 화면 표시: 상단 접속 목록 + 다른 PC가 고르는 요소 ---------- */
  const css = `.livebar .lv.mini{padding:3px;border-color:transparent;background:transparent}.livebar{display:inline-flex;align-items:center;gap:6px;font-size:12px;white-space:nowrap}.livebar .lv{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:var(--ui-field,#f3f4f7);border:1px solid var(--ui-line,#dde1ea);cursor:pointer;color:var(--ui-fg,#222)}.livebar .lv i{width:8px;height:8px;border-radius:50%;background:var(--c,#2f9e6b);display:inline-block}.livebar .lv.off i{background:#bbb}.livebar .lv.err i{background:#e0564b}
.live-box{position:absolute;pointer-events:none;border:2px solid var(--c);border-radius:2px;box-sizing:border-box}.live-box b{position:absolute;left:-2px;top:-20px;font:600 11px/1 Pretendard,sans-serif;color:#fff;background:var(--c);padding:3px 6px;border-radius:4px;white-space:nowrap}
.live-ghost{position:absolute;border:2px dashed var(--c);background:color-mix(in srgb,var(--c) 12%,transparent);border-radius:2px;box-sizing:border-box;transform-origin:50% 50%;transition:left .1s linear,top .1s linear,width .1s linear,height .1s linear}
.live-cur{position:absolute;left:0;top:0;transition:transform .12s linear,opacity .4s;will-change:transform}.live-cur svg{display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))}.live-cur b{position:absolute;left:15px;top:15px;font:600 11px/1 Pretendard,sans-serif;color:#fff;background:var(--c);padding:3px 6px;border-radius:4px;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.25)}.live-box.clash{border-style:dashed;animation:lvClash 1s ease-in-out infinite}@keyframes lvClash{50%{box-shadow:0 0 0 4px color-mix(in srgb,var(--c) 35%,transparent)}}
.live-rules{font:12px/1.5 ui-monospace,Menlo,monospace;background:#f6f7fa;border:1px solid #dde1ea;border-radius:6px;padding:8px;max-height:180px;overflow:auto;white-space:pre;user-select:all}`;
  function ensureUI() { if (document.getElementById('liveCss')) return; const s = document.createElement('style'); s.id = 'liveCss'; s.textContent = css; document.head.appendChild(s); const st = document.getElementById('status'); if (st && !document.getElementById('livebar')) { const b = document.createElement('span'); b.id = 'livebar'; b.className = 'livebar'; st.insertAdjacentElement('afterend', b); b.onclick = () => api && api.openSettings(); } }
  function statusText() {
    const c = cfg(); if (!c.on) return { t: '실시간 꺼짐', cls: 'off' };
    if (c.fb) { if (fb.err) return { t: '실시간 오류', cls: 'err', tip: fb.err }; if (!fb.ready) return { t: '실시간 준비 중', cls: 'off' }; if (!fb.user) return { t: '실시간: 로그인 필요', cls: 'off' }; if (!fb.connected) return { t: '실시간 연결 끊김', cls: 'off' }; return { t: '실시간 연결됨', cls: '', tip: fb.user.email }; }
    return { t: '실시간 (이 브라우저 탭끼리만)', cls: 'off', tip: 'Firebase를 설정하면 다른 PC와도 연결됩니다' };
  }
  function renderBar() {
    ensureUI(); const b = document.getElementById('livebar'); if (!b) return;
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    const s = statusText();
    const ps = room ? Array.from(room.peers.values()) : [];
    const show = ps.length || (cfg().fb && cfg().on);
    const mini = !ps.length && s.cls !== 'err';  /* 11/19 팀장님: 혼자 쓸 때는 눈에 띄지 않게 작은 점만 (다른 PC가 들어오거나 오류일 때만 글자로) */
    /* 11/25 위 막대 정리: 실시간 표시를 한 칸으로 — 초록 점 · 함께 N · 상대 PC 첫 글자 동그라미, 자세한 것(어느 PC·몇 쪽·저장 담당)은 마우스를 올리면 */
    const who = ps.map(p => `${p.pc || '다른 PC'}${pageNo(p.cur)}${p.id === oldest() && p.id !== me.id ? ' (저장 담당)' : ''}`).join('\n');
    b.innerHTML = show ? (mini ? `<span class="lv mini ${s.cls}" title="${esc(s.t + (s.tip ? ' · ' + s.tip : '') + ' — 다른 PC가 같은 문서를 열면 함께 편집됩니다 (누르면 실시간 설정)')}"><i></i></span>`
      : ps.length ? `<span class="lv ${s.cls}" title="${esc(s.t + (s.tip ? ' · ' + s.tip : '') + '\n함께 편집 중:\n' + who + '\n(누르면 실시간 설정)')}"><i></i>함께<span class="lvps">${ps.slice(0, 4).map(p => `<b class="lvp" style="--c:${p.color}">${esc(String(p.pc || '?').trim().slice(0, 1))}</b>`).join('')}${ps.length > 4 ? `<b class="lvp more">+${ps.length - 4}</b>` : ''}</span></span>`
      : `<span class="lv ${s.cls}" title="${esc(s.tip || s.t)}"><i></i>${esc(s.t)}</span>`) : '';
  }
  listeners.add(renderBar);
  function pageNo(pid) { const d = api && api.doc(); if (!d || !pid) return ''; const i = d.pages.findIndex(p => p.id === pid); return i >= 0 ? ` · ${i + 1}쪽` : ''; }
  // 알림 (같은 내용은 5초 안에 한 번만)
  const noted = new Map();
  function note(m, err) { const t = noted.get(m) || 0; if (Date.now() - t < 5000) return; noted.set(m, Date.now()); if (api && api.toast) api.toast(m, err); }
  // 같은 요소를 상대도 고르고 있으면 한 번 경고 (겹침이 풀렸다가 다시 겹치면 다시 경고)
  const warned = new Set();
  function clashCheck() {
    if (!room || !api) return; const d = api.doc(), s = api.state(), curId = d.pages[s.cur] && d.pages[s.cur].id, now2 = new Set();
    for (const p of room.peers.values()) { if (p.cur !== curId || !p.sel || !p.sel.length) continue; for (const id of s.sel) if (p.sel.includes(id)) { const k = p.id + '/' + id; now2.add(k); if (!warned.has(k)) { warned.add(k); note(`⚠ ${p.pc || '다른 PC'}에서도 지금 이 요소를 고르고 있습니다. 동시에 고치면 나중에 고친 쪽만 남으니, 한 사람이 먼저 마치고 고쳐 주세요`, true); } } }
    for (const k of Array.from(warned)) if (!now2.has(k)) warned.delete(k);
  }
  /* ---------- 상대 마우스 커서: 쪽 크기 대비 위치(0~1)를 0.1초마다 보내고, 같은 쪽을 보고 있으면 그림 ---------- */
  let myCur = null, curSentAt = 0, curTimer = 0;
  function sendCur(c) {
    if (!room || !room.peers.size || !api) return;
    const d = api.doc(), s = api.state(), pg = c && d.pages[s.cur] ? d.pages[s.cur].id : null, v = c ? { x: c.x, y: c.y, pg } : null;
    if (v && s.drag && /^(move|resize|rot|gresize|grot)$/.test(s.dragKind || '') && d.pages[s.cur]) { const P = d.pages[s.cur], R = n => Math.round(n * 1000) / 1000; const b = s.sel.slice(0, 12).map(id => P.els.find(e => e.id === id)).filter(Boolean).map(e => [R(e.x / d.w), R(e.y / d.h), R(e.w / d.w), R(e.h / d.h), Math.round(e.rot || 0)]); if (b.length) v.b = b; }
    if (J(v) === J(myCur)) return; myCur = v; clearTimeout(curTimer);
    const wait = 100 - (Date.now() - curSentAt); if (v && wait > 0) { curTimer = setTimeout(flushCur, wait); return; } flushCur();
  }
  function flushCur() { curSentAt = Date.now(); if (!room) return; if (room.bc) { try { room.bc.postMessage({ id: rid(), from: me.id, pc: pcName(), joined: me.joined, kind: 'cur', c: myCur }); } catch (e) {} } if (room.fb && room.fb.cur) room.fb.cur(myCur); }
  document.addEventListener('pointermove', e => { if (!room || !room.peers.size) return; const cv = document.getElementById('canvas'); if (!cv) return; const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return; const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; sendCur(x > -0.08 && x < 1.08 && y > -0.08 && y < 1.08 ? { x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000 } : null); }, { passive: true });
  document.addEventListener('pointerup', e => { if (!room || !room.peers.size || !myCur || !myCur.b) return; setTimeout(() => sendCur({ x: myCur.x, y: myCur.y }), 30); }, { passive: true }); /* 놓으면 끌던 상자를 지움 */
  document.addEventListener('pointerleave', () => sendCur(null)); addEventListener('blur', () => sendCur(null));
  function paintCursors() {
    const wrap = document.getElementById('canvasWrap'), cv = document.getElementById('canvas'); if (!wrap || !cv) return;
    let L = document.getElementById('liveCur'); if (!L) { L = document.createElement('div'); L.id = 'liveCur'; L.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:visible;z-index:30'; wrap.appendChild(L); }
    const d = api && api.doc(), s = api && api.state(), curId = room && d && s && d.pages[s.cur] ? d.pages[s.cur].id : null, wr = wrap.getBoundingClientRect(), r = cv.getBoundingClientRect(), keep = new Set();
    if (room && curId) for (const p of room.peers.values()) {
      if (!p.c || p.c.pg !== curId || Date.now() - (p.ct || 0) > 30000) continue; keep.add(p.id);
      let n = L.querySelector(`[data-cid="${CSS.escape(p.id)}"]`);
      if (!n) { n = document.createElement('div'); n.className = 'live-cur'; n.dataset.cid = p.id; n.innerHTML = '<svg viewBox="0 0 16 16" width="18" height="18"><path d="M1.5 1.5l5 12.5 1.9-5.1 5.1-1.9z" fill="var(--c)" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg><b></b>'; L.appendChild(n); }
      n.style.setProperty('--c', p.color); const b = n.querySelector('b'); if (b.textContent !== p.pc) b.textContent = p.pc || '다른 PC';
      n.style.transform = `translate(${(r.left - wr.left + p.c.x * r.width).toFixed(1)}px,${(r.top - wr.top + p.c.y * r.height).toFixed(1)}px)`; n.style.opacity = Date.now() - p.ct > 10000 ? '0.35' : '1';
      /* 상대가 끌고 있는 요소의 지금 자리(점선 상자) — 놓으면 실제 변경이 옴 */
      const gb = (p.c.b || []).map(([x, y, w, h, rot]) => `<i class="live-ghost" style="--c:${p.color};left:${(r.left - wr.left + x * r.width).toFixed(1)}px;top:${(r.top - wr.top + y * r.height).toFixed(1)}px;width:${(w * r.width).toFixed(1)}px;height:${(h * r.height).toFixed(1)}px;transform:rotate(${rot}deg)"></i>`).join('');
      let G = L.querySelector(`[data-gid="${CSS.escape(p.id)}"]`); if (!G) { G = document.createElement('div'); G.dataset.gid = p.id; L.appendChild(G); } if (G.innerHTML !== gb) G.innerHTML = gb;
    }
    L.querySelectorAll('[data-cid]').forEach(n => { if (!keep.has(n.dataset.cid)) n.remove(); }); L.querySelectorAll('[data-gid]').forEach(n => { if (!keep.has(n.dataset.gid)) n.remove(); });
  }
  document.addEventListener('scroll', () => { if (room && room.peers.size) paintCursors(); }, true);
  function paint() {
    const wrap = document.getElementById('canvasWrap'); if (!wrap) return;
    let layer = document.getElementById('liveLayer'); if (!layer) { layer = document.createElement('div'); layer.id = 'liveLayer'; layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:visible'; wrap.appendChild(layer); }
    const d = api && api.doc(); const s = api && api.state(); if (!room || !d || !s) { layer.innerHTML = ''; return; }
    const curId = d.pages[s.cur] && d.pages[s.cur].id; const canvas = document.getElementById('canvas'); const wr = wrap.getBoundingClientRect();
    let html = '';
    for (const p of room.peers.values()) { if (p.cur !== curId || !p.sel || !p.sel.length) continue; for (const id of p.sel) { const n = canvas && canvas.querySelector(`[data-id="${CSS.escape(id)}"]`); if (!n) continue; const r = n.getBoundingClientRect(); html += `<div class="live-box${s.sel.includes(id) ? ' clash' : ''}" style="--c:${p.color};left:${r.left - wr.left}px;top:${r.top - wr.top}px;width:${r.width}px;height:${r.height}px"><b>${String(p.pc).replace(/[&<>]/g, '')}</b></div>`; } }
    if (layer.innerHTML !== html) layer.innerHTML = html;
    paintCursors(); renderBar();
  }
  setInterval(() => { if (room && room.peers.size) paint(); }, 400);

  /* ---------- 설정 화면 (저장·동기화 창 안) ---------- */
  function settingsHTML() {
    const c = cfg(); const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    const s = statusText(); const ps = room ? Array.from(room.peers.values()) : [];
    return `<h3 style="margin-top:16px">실시간 같이 편집 <small style="font-weight:400;color:var(--ui-muted)">같은 문서를 연 PC끼리 바뀐 것을 바로 주고받기 (무료)</small></h3>
    <p><b>지금 상태:</b> ${esc(s.t)}${s.tip ? ` <small class="hint" style="margin:0">(${esc(s.tip)})</small>` : ''}${ps.length ? ` · 함께 보는 PC: ${ps.map(p => esc(p.pc)).join(', ')}` : ''}</p>
    <label class="f" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="lvOn" ${c.on ? 'checked' : ''}> 실시간 같이 편집 켜기</label>
    <div class="row" style="margin:8px 0">${c.fb ? `<button class="btn primary" id="lvLogin" ${fb.user ? 'hidden' : ''}>Google 로그인 (실시간 연결)</button><button class="btn" id="lvLogout" ${fb.user ? '' : 'hidden'}>로그아웃 (${esc(fb.user ? fb.user.email : '')})</button>` : ''}</div>
    <details id="lvSetup"><summary style="cursor:pointer;font-weight:600">다른 PC와 연결하기 — Firebase 설정 (처음 한 번만)</summary>
      <ol style="margin:8px 0 10px 18px;line-height:1.7">
        <li><a href="https://console.firebase.google.com/" target="_blank" rel="noopener">console.firebase.google.com</a>에 Google 계정으로 들어가 <b>프로젝트 추가</b> → 이름 <code>나라차공방</code> → Google 애널리틱스는 <b>끄고</b> 만들기.</li>
        <li>왼쪽 <b>빌드 → Realtime Database → 데이터베이스 만들기</b> → 위치 <code>asia-southeast1</code>(싱가포르) → <b>잠금 모드</b>로 시작.</li>
        <li>그 화면의 <b>규칙</b> 탭에 아래 "보안 규칙"을 그대로 붙여 넣고 <b>게시</b>. (규칙은 아래 허용 계정 목록에서 만들어집니다)</li>
        <li><b>빌드 → Authentication → 시작하기 → 로그인 방법 → Google</b> 사용 설정 → 저장. 같은 화면 <b>설정 → 승인된 도메인</b>에 <code>narachadata.github.io</code> 추가.</li>
        <li>왼쪽 위 톱니 <b>프로젝트 설정 → 내 앱 → 웹 앱 추가(&lt;/&gt;)</b> → 별명 <code>공방</code> → 등록 → "SDK 설정 및 구성"의 <b>구성(Config)</b> 글 전체를 복사해 아래 칸에 붙여 넣고 <b>설정 저장</b>.</li>
        <li>위 <b>Google 로그인</b>을 누릅니다. 다른 PC는 동기화 폴더로 설정이 넘어가므로 로그인만 하면 됩니다.</li>
      </ol>
      <label class="f"><span>허용할 Google 계정 (한 줄에 하나, 2~3개) — 이 계정으로 로그인한 PC만 읽고 쓸 수 있습니다</span><textarea id="lvEmails" rows="3" style="font-family:inherit" placeholder="example@gmail.com">${esc(c.emails.join('\n'))}</textarea></label>
      <label class="f" style="margin-top:8px"><span>Firebase 구성(Config) — <code>const firebaseConfig = { … }</code> 전체를 붙여 넣어도 됩니다</span><textarea id="lvCfg" rows="5" style="font-family:ui-monospace,Menlo,monospace;font-size:12px" placeholder='{ "apiKey": "…", "authDomain": "…", "databaseURL": "…", "projectId": "…", "appId": "…" }'>${esc(c.fb ? JSON.stringify(c.fb, null, 1) : '')}</textarea></label>
      <div class="row" style="margin:8px 0"><button class="btn primary" id="lvSaveCfg">설정 저장</button><button class="btn danger" id="lvClearCfg" ${c.fb ? '' : 'hidden'}>Firebase 설정 지우기</button></div>
      <p style="margin:10px 0 4px"><b>보안 규칙</b> (복사해 Firebase 규칙 탭에 붙여 넣기 — 계정 목록을 바꾸면 다시 붙여 넣어야 합니다) <button class="btn sm" id="lvCopyRules">규칙 복사</button></p>
      <pre class="live-rules" id="lvRules">${esc(rulesText())}</pre>
      <p class="hint">비용: Firebase Spark(무료) 플랜으로 충분합니다. 큰 그림은 보내지 않고 파일(구글 드라이브)로만 전해집니다. 설정값은 비밀이 아니지만, 위 규칙 덕분에 허용한 계정만 접근합니다.</p>
    </details>`;
  }
  function bindSettings(root, rerender) {
    const $ = s => root.querySelector(s); const toast = (m, e) => (api && api.toast ? api.toast(m, e) : alert(m));
    const on = (s, f) => { const b = $(s); if (b) b.onclick = async () => { try { await f(); } catch (e) { toast(e.message, true); } }; };
    const chk = $('#lvOn'); if (chk) chk.onchange = () => { setCfg({ on: chk.checked }); sync(); rerender(); };
    const em = $('#lvEmails'); if (em) em.oninput = () => { const r = $('#lvRules'); if (r) r.textContent = rulesText(em.value.split(/\n|,/).map(x => x.trim()).filter(Boolean)); };
    on('#lvSaveCfg', async () => { const emails = $('#lvEmails').value.split(/\n|,/).map(x => x.trim().toLowerCase()).filter(Boolean); const txt = $('#lvCfg').value.trim(); const f = txt ? parseFbConfig(txt) : null; if (txt && !f) throw new Error('Firebase 구성을 읽지 못했습니다. 콘솔의 구성(Config) 글을 그대로 붙여 넣어 주세요'); const prev = JSON.stringify((cfg() || {}).fb || null); setCfg({ emails, fb: f }); if (f && fb.app && prev !== JSON.stringify(f)) { toast('Firebase 설정이 바뀌어 화면을 새로 고칩니다 — 다시 열리면 Google 로그인을 눌러 주세요'); setTimeout(() => location.reload(), 1200); return; } /* 이미 띄운 Firebase는 새 키로 바꿀 수 없어 새로 고침 */ if (f) { fb.loading = null; fb.ready = false; await loadFb(); } toast('실시간 설정을 저장했습니다' + (f && !fb.user ? ' — 이제 Google 로그인을 눌러 주세요' : '')); rerender(); });
    on('#lvClearCfg', async () => { if (!confirm('이 PC의 Firebase 설정을 지울까요? (다른 PC에는 동기화 폴더로 다시 넘어올 수 있습니다)')) return; try { await logout(); } catch (e) {} setCfg({ fb: null }); rerender(); });
    on('#lvCopyRules', async () => { await navigator.clipboard.writeText($('#lvRules').textContent); toast('보안 규칙을 복사했습니다. Firebase 규칙 탭에 붙여 넣고 "게시"를 누르세요'); });
    on('#lvLogin', async () => { await login(); toast('로그인했습니다'); rerender(); });
    on('#lvLogout', async () => { await logout(); rerender(); });
  }

  function attach(a) { api = a; ensureUI(); if (cfg().fb) loadFb(); sync(); }
  return { attach, changed, step, peers, deferSave, fromFile, merge: mergeDocs, union: unionDocs, get lastMerge() { return lastInfo; }, merge3: (b, m, t) => { const c = []; const v = merge3(b, m, t, c, ''); return { v, conf: c }; }, patchTo, paint, settingsHTML, bindSettings, cfg, setCfg, rulesText, parseFbConfig, login, logout, onChange: f => listeners.add(f), get rn() { return rn; }, active: () => !!room, me, debug: () => ({ room: room && { docId: room.docId, peers: Array.from(room.peers.values()), fb: !!room.fb }, fb: { ready: fb.ready, user: fb.user && fb.user.email, connected: fb.connected, err: fb.err }, pending: Array.from(pending), rn, queue: queue.length }) };
})();
