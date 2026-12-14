/* 백업 · 되살리기 (2026-12-14 팀장님 「계정 없이 개인 PC에 저장할 때는 백업이 중요 — 클라우드나 외부 저장소로 꼭 백업」)
   · 백업 곳 = 사용자가 고른 폴더 하나(외장 하드·USB·구글 드라이브/원드라이브 앱 폴더 등). 그 안에 「디자인 공방 백업」 폴더를 만듦
       최신/        지금 저장 곳(이 PC 폴더·구글 로그인 저장)의 모든 파일을 같은 모양으로 (휴지통은 뺌) + 브라우저 보관/(이 브라우저에만 있는 문서·설정)
       옛 판/날짜/   백업이 문서를 덮어쓸 때 그 전 판을 날짜별로 남김(60일)
       백업 기록.json  파일마다 크기·고친 때 → 다음 백업은 바뀐 파일만 복사(빠름). 원본에서 지운 파일도 백업에는 남김(안전)
   · 주기(매일·3일·매주·끔): 공방을 켜 두면 때가 되었을 때 저절로 백업. 브라우저가 폴더 허락을 다시 물어야 하면 위쪽에 「백업할 때입니다」 단추
   · 되살리기: 백업 폴더(다른 PC의 외장 하드도)를 골라 문서를 하나씩 열거나, 지금 저장 곳으로 모두 되살림(같은 이름이 있고 내용이 다르면 「(백업 날짜)」를 붙여 따로 — 덮어쓰지 않음)
   · AI 키(naracal-ai-v1)는 백업에 넣지 않음 — 외장 하드를 잃어버려도 키가 새지 않게 */
window.NC = window.NC || {};
NC.backup = (function () {
  const ROOT = '디자인 공방 백업', NEW = '최신', OLD = '옛 판', LOG = '백업 기록.json', BROW = '브라우저 보관';
  const K_LAST = 'naracal-backup-last', K_EVERY = 'naracal-backup-every', K_SNOOZE = 'naracal-backup-snooze';
  const st = () => NC.store, ls = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const day = 864e5, safe = s => String(s || '문서').replace(/[\\/:*?"<>|]/g, '_').replace(/\s+/g, ' ').trim().slice(0, 80) || '문서';
  const p2 = n => String(n).padStart(2, '0'), ymd = t => { const d = new Date(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
  let busy = false;
  const L = new Set(); const emit = () => L.forEach(f => { try { f(); } catch (e) {} });

  /* ---------- 백업 곳 ---------- */
  async function dir() { try { return (await st().idbGet('backupDir')) || null; } catch (e) { return null; } }
  async function perm(h, ask) { if (!h) return false; try { if ((await h.queryPermission({ mode: 'readwrite' })) === 'granted') return true; return ask ? (await h.requestPermission({ mode: 'readwrite' })) === 'granted' : false; } catch (e) { return false; } }
  async function pick() {
    if (!window.showDirectoryPicker) throw new Error('이 브라우저는 폴더 고르기를 못 합니다 — 크롬이나 엣지에서 여세요 (또는 「백업 파일 내려받기」)');
    const h = await window.showDirectoryPicker({ id: 'naracha-backup', mode: 'readwrite', startIn: 'documents' });
    const w = st().state.dir;
    if (w && !w.__gd) { try { if (await w.isSameEntry(h)) throw new Error('지금 저장 폴더와 같은 폴더입니다 — 다른 곳(외장 하드·USB·구글 드라이브 앱 폴더 등)을 고르세요'); if (await w.resolve(h)) throw new Error('지금 저장 폴더 안의 폴더입니다 — PC가 고장 나면 함께 잃습니다. 다른 곳을 고르세요'); } catch (e) { if (/폴더/.test(e.message)) throw e; } }
    await st().idbSet('backupDir', h); emit(); return h;
  }
  async function forget() { try { await st().idbDel('backupDir'); } catch (e) {} emit(); }
  const every = () => { const v = ls(K_EVERY); return v == null ? (st().isDrive() ? 0 : 1) : +v; };  /* 구글 로그인 저장은 드라이브에 이미 있으므로 기본 끔, 그 밖은 매일 */
  const setEvery = n => { lsSet(K_EVERY, +n); emit(); };
  const last = () => ls(K_LAST);
  function due() { const n = every(); if (!n) return false; const l = last(); return !l || Date.now() - l.t > n * day - 3600e3; }
  async function status() { const h = await dir(); return { dirName: h ? h.name : '', has: !!h, ok: await perm(h, false), last: last(), every: every(), due: due(), busy, mode: st().isDrive() ? 'drive' : st().state.dir ? 'folder' : 'browser' }; }

  /* ---------- 백업하기 ---------- */
  async function sub(d, name, create) { return d.getDirectoryHandle(name, { create: !!create }); }
  async function at(root, path, create) { let d = root; for (const p of path) d = await sub(d, p, create); return d; }
  async function readLog(r) { try { return JSON.parse(await (await (await r.getFileHandle(LOG)).getFile()).text()); } catch (e) { return { files: {}, runs: [] }; } }
  async function writeText(d, name, text) { const h = await d.getFileHandle(name, { create: true }); const w = await h.createWritable(); await w.write(text); await w.close(); }
  async function copyFile(file, d, name) { const h = await d.getFileHandle(name, { create: true }); const w = await h.createWritable(); try { await w.write(file); await w.close(); } catch (e) { try { await w.abort(); } catch (e2) {} throw e; } }
  async function* walk(d, path) {
    for await (const [n, h] of d.entries()) {
      if (h.kind === 'directory') { if (!path.length && n === (st().TRASH || '휴지통')) continue; yield* walk(h, path.concat(n)); }
      else yield { path, name: n, h };
    }
  }
  /* 이 브라우저에만 있는 것: 지금 문서·직전 문서·다른 탭 문서·설정(AI 키 빼고) */
  async function browserItems() {
    const out = [], seen = new Set(), add = (j, why) => { if (!j || !j.pages) return; const id = j.docId || j.name; if (seen.has(id)) return; seen.add(id); out.push({ name: safe(j.name) + (why ? ` (${why})` : '') + '.design.json', text: JSON.stringify(j) }); };
    try { add(await st().idbGet('doc'), '지금 문서'); } catch (e) {}
    try { ((await st().idbGet('doc-prevs')) || []).forEach(j => add(j, '직전 문서')); } catch (e) {}
    try { for (const x of ((await st().idbGet('doc-slots')) || [])) add(await st().idbGet('doc@' + x.id), '다른 탭'); } catch (e) {}
    const set = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^naracal-/.test(k) && k !== 'naracal-ai-v1' && !/^naracal-(backup-|first-seen)/.test(k)) set[k] = localStorage.getItem(k); } } catch (e) {}
    out.push({ name: '설정 (AI 키 빼고).json', text: JSON.stringify({ kind: 'naracal-settings', pc: st().pcName(), set })  /* 시각은 넣지 않음 — 그대로면 다시 복사하지 않게 */ });
    return out;
  }
  async function run(opts) {
    opts = opts || {}; if (busy) return null;
    let h = await dir(); if (!h) { if (!opts.ask) return null; h = await pick(); }
    if (!(await perm(h, !!opts.ask))) { if (opts.ask) throw new Error('백업 폴더를 쓸 허락을 받지 못했습니다'); return null; }
    busy = true; emit(); const prog = opts.onProgress || (() => {});
    const t0 = Date.now(), stamp = ymd(t0);
    let n = 0, copied = 0, bytes = 0, kept = 0, errs = 0; const errNames = [];
    try {
      const r = await sub(h, ROOT, true), nd = await sub(r, NEW, true), log = await readLog(r); log.files = log.files || {};
      const keepOld = async (path, name, dst) => {  /* 덮어쓰기 전 문서는 옛 판으로 */
        if (!/\.json$/i.test(name)) return; try { const f = await (await dst.getFileHandle(name)).getFile(); const od = await at(r, [OLD, stamp].concat(path), true); await copyFile(f, od, name); kept++; } catch (e) {}
      };
      const w = st().state.dir;
      if (w && (await st().folderReady())) {
        for await (const x of walk(w, [])) {
          n++; if (n % 20 === 0) prog(n, copied);
          const key = x.path.concat(x.name).join('/');
          try {
            const f = await x.h.getFile(), rec = log.files[key];
            if (rec && rec.s === f.size && rec.m === f.lastModified) continue;
            const dst = await at(nd, x.path, true);
            await keepOld(x.path, x.name, dst);
            await copyFile(f, dst, x.name); copied++; bytes += f.size; log.files[key] = { s: f.size, m: f.lastModified };
          } catch (e) { errs++; if (errNames.length < 5) errNames.push(key); console.warn('백업 실패', key, e); }
        }
      }
      /* 브라우저 보관 — 늘 새로 씀(작음). 같은 이름의 예전 것은 옛 판으로 */
      const bd = await sub(nd, BROW, true);
      for (const it of await browserItems()) { try { let same = false; try { same = (await (await (await bd.getFileHandle(it.name)).getFile()).text()) === it.text; } catch (e) {} if (same) continue; await keepOld([BROW], it.name, bd); await writeText(bd, it.name, it.text); copied++; bytes += it.text.length; } catch (e) { errs++; } }
      /* 옛 판 정리: 60일 지난 날짜 폴더 지움 */
      try { const od = await sub(r, OLD, true); for await (const [nm, hh] of od.entries()) { if (hh.kind === 'directory' && /^\d{4}-\d\d-\d\d$/.test(nm) && Date.now() - new Date(nm).getTime() > 60 * day) { try { await od.removeEntry(nm, { recursive: true }); } catch (e) {} } } } catch (e) {}
      log.runs = [{ t: t0, ms: Date.now() - t0, n, copied, bytes, errs, pc: st().pcName(), ver: window.NARACAL_VER || '' }].concat(log.runs || []).slice(0, 60);
      await writeText(r, LOG, JSON.stringify(log));
      await writeText(r, '읽어 주세요.txt', `디자인 공방 백업\n\n「최신」 폴더: 마지막 백업 때의 모든 문서·자료 (문서 파일은 .design.json)\n「옛 판」 폴더: 백업이 덮어쓴 예전 문서 (날짜별, 60일 보관)\n\n되살리기: 디자인 공방 → ⚙ 설정 → 저장 · 이 PC → 백업 · 되살리기 → 「백업에서 되살리기」에서 이 폴더를 고르세요.\n문서 하나만 열려면 공방의 「다른 곳의 문서 열기」로 .design.json 파일을 고르면 됩니다.\n\n마지막 백업: ${new Date(t0).toLocaleString('ko-KR')} · ${st().pcName()}\n`);
      const res = { t: t0, n, copied, bytes, kept, errs, errNames, dir: h.name };
      if (!errs || copied) lsSet(K_LAST, res);
      return res;
    } finally { busy = false; emit(); }
  }
  /* 폴더를 못 쓰는 브라우저(사파리 등)·폴더 없이: 브라우저 보관을 파일 하나로 내려받기 */
  async function download() {
    const items = await browserItems(), j = { kind: 'naracal-backup', t: Date.now(), pc: st().pcName(), items };
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(j)], { type: 'application/json' })); a.download = `디자인 공방 백업 ${ymd(Date.now())}.backup.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    lsSet(K_LAST, { t: Date.now(), n: items.length, copied: items.length, bytes: 0, dir: '내려받기', dl: true }); emit();
    return items.length;
  }

  /* ---------- 되살리기 ---------- */
  /* 고른 폴더에서 백업 뿌리 찾기: 그 폴더 자체 · 안의 「디자인 공방 백업」 · 「최신」 폴더를 고른 경우 */
  async function findRoot(h) {
    try { await h.getFileHandle(LOG); return h; } catch (e) {}
    try { return await sub(h, ROOT, false); } catch (e) {}
    try { await sub(h, BROW, false); return { __newOnly: h, name: h.name }; } catch (e) {}
    return null;
  }
  async function listDocs(root, when) {
    const base = root.__newOnly ? root.__newOnly : when ? await at(root, [OLD, when], false) : await sub(root, NEW, false), out = [];
    for await (const x of walk(base, [])) { if (!/\.design\.json$/i.test(x.name)) continue; let f; try { f = await x.h.getFile(); } catch (e) { continue; } out.push({ path: x.path, name: x.name, h: x.h, size: f.size, time: f.lastModified }); }
    return out.sort((a, b) => b.time - a.time);
  }
  async function listDays(root) { const out = []; if (root.__newOnly) return out; try { for await (const [n, h] of (await sub(root, OLD, false)).entries()) if (h.kind === 'directory' && /^\d{4}-\d\d-\d\d$/.test(n)) out.push(n); } catch (e) {} return out.sort().reverse(); }
  async function readLogOf(root) { return root.__newOnly ? { runs: [] } : readLog(root); }
  /* 모두 되살리기: 백업 「최신」 → 지금 저장 곳. 없는 것만 복사, 같은 이름인데 내용이 다른 문서는 「(백업 날짜)」를 붙여 따로 */
  async function restoreAll(root, onProgress) {
    const w = st().state.dir; if (!w || !(await st().folderReady())) throw new Error('먼저 저장 곳(구글 로그인 또는 이 PC 폴더)을 정해 주세요');
    const base = root.__newOnly ? root.__newOnly : await sub(root, NEW, false), tag = ymd(Date.now()).slice(5);
    let n = 0, added = 0, twin = 0, same = 0;
    for await (const x of walk(base, [])) {
      n++; if (onProgress && n % 10 === 0) onProgress(n);
      if (x.path[0] === BROW && !/\.design\.json$/i.test(x.name)) continue;  /* 설정 파일은 따로(설정 되살리기) */
      const path = x.path[0] === BROW ? ['되살린 문서'] : x.path;
      try {
        const f = await x.h.getFile(), d = await at(w, path, true);
        let cur = null; try { cur = await (await d.getFileHandle(x.name)).getFile(); } catch (e) {}
        if (!cur) { await copyFile(f, d, x.name); added++; continue; }
        if (cur.size === f.size && (!/\.json$/i.test(x.name) || (await cur.text()) === (await f.text()))) { same++; continue; }
        if (!/\.design\.json$/i.test(x.name)) { same++; continue; }  /* 그림·영상 등 같은 이름은 지금 것을 그대로 */
        const tn = x.name.replace(/\.design\.json$/i, ` (백업 ${tag}).design.json`); let tw = null; try { tw = await (await d.getFileHandle(tn)).getFile(); } catch (e) {}
        if (tw && tw.size === f.size && (await tw.text()) === (await f.text())) { same++; continue; }  /* 같은 날 이미 되살린 사본 */
        await copyFile(f, d, tn); twin++;  /* 같은 날 다시 되살리면 그 사본을 새로 씀 */
      } catch (e) { console.warn('되살리기 실패', x.name, e); }
    }
    return { n, added, twin, same };
  }
  async function readSettings(root) { try { const base = root.__newOnly ? root.__newOnly : await sub(root, NEW, false); const f = await (await (await sub(base, BROW, false)).getFileHandle('설정 (AI 키 빼고).json')).getFile(); const j = JSON.parse(await f.text()); return j && j.set ? j : null; } catch (e) { return null; } }
  function applySettings(j) { let n = 0; for (const [k, v] of Object.entries(j.set || {})) { if (!/^naracal-/.test(k) || k === 'naracal-ai-v1' || k === K_LAST) continue; try { localStorage.setItem(k, v); n++; } catch (e) {} } return n; }

  return { dir, pick, forget, perm, every, setEvery, last, due, status, run, download, findRoot, listDocs, listDays, readLogOf, restoreAll, readSettings, applySettings, on: f => L.add(f), get busy() { return busy; }, ROOT };
})();
