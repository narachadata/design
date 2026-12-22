/* 편집용 가벼운 복사본(프록시) — 12/19 팀장님 「편집할 때는 화질을 낮춰 빠르게 보는 방식」
   큰 원본(4K·FHD)을 540p·0.5초마다 열쇠 그림이 있는 작은 MP4로 바꿔 이 브라우저(OPFS)에만 둠.
   편집 화면(재생·훑기·필름 그림)만 이것을 쓰고, 저장은 언제나 원본. 원본 파일은 건드리지 않음.
   그림의 시각은 원본과 똑같이 남김(가변 프레임도). 소리는 넣지 않음 — 소리는 늘 원본에서 읽음 */
window.NC = window.NC || {};
NC.vproxy = (() => {
  const IDX = 'naracal-px', LONG = 960, CAP = 8e9, KEY = 0.5;
  let idx = {}; try { idx = JSON.parse(localStorage.getItem(IDX) || '{}') || {}; } catch (e) { idx = {}; }
  const save = () => { try { localStorage.setItem(IDX, JSON.stringify(idx)); } catch (e) {} };
  const urls = new Map(), files = new Map(), bad = new Map(), Q = [], must = new Set();  /* must: ProRes처럼 크롬이 화면을 못 푸는 원본 — 설정과 상관없이 언제나 만듦 */ let cur = null, run = false, stopAll = false, on = false, dirP = null;
  const P = { ver: 0, hold: 0, onchange: null, busy: () => false };
  const tell = () => { if (P.onchange) try { P.onchange(); } catch (e) {} };
  const name = ref => { let h = 5381, g = 52711; for (let i = 0; i < ref.length; i++) { const c = ref.charCodeAt(i); h = (h * 33) ^ c; g = (g * 31) ^ c; } return 'px_' + (h >>> 0).toString(36) + (g >>> 0).toString(36) + '.mp4'; };
  const can = () => !!(window.VideoEncoder && window.VideoDecoder && navigator.storage && navigator.storage.getDirectory && window.FileSystemFileHandle && FileSystemFileHandle.prototype.createWritable);
  const dir = () => dirP || (dirP = navigator.storage.getDirectory().then(d => d.getDirectoryHandle('naracal-proxy', { create: true })));
  /* 켤 때 한 번: 목록에 있는데 파일이 없거나, 만들다 만 파일을 정리 */
  let ready = null; const init = () => ready || (ready = (async () => {
    if (!can()) return; const d = await dir(), have = new Set(); for await (const [n] of d.entries()) have.add(n);
    for (const r of Object.keys(idx)) if (!have.has(idx[r].n)) delete idx[r]; const keep = new Set(Object.values(idx).map(o => o.n)); for (const n of have) if (!keep.has(n)) await d.removeEntry(n).catch(() => {});
    for (const r of Object.keys(idx)) { try { const f = await (await d.getFileHandle(idx[r].n)).getFile(); if (!f.size) { delete idx[r]; continue; } files.set(r, f); urls.set(r, URL.createObjectURL(f)); } catch (e) { delete idx[r]; } } save(); P.ver++; tell();
  })().catch(() => {}));
  const size = () => Object.values(idx).reduce((a, o) => a + (o.z || 0), 0);
  async function drop(ref) { const o = idx[ref]; if (!o) return; delete idx[ref]; save(); files.delete(ref); const u = urls.get(ref); urls.delete(ref); P.ver++; if (u) setTimeout(() => URL.revokeObjectURL(u), 60000); try { await (await dir()).removeEntry(o.n); } catch (e) {} }
  async function clear() { Q.length = 0; stopAll = true; bad.clear(); for (const r of Object.keys(idx)) await drop(r); tell(); }
  async function trim() { const L = Object.entries(idx).sort((a, b) => (a[1].at || 0) - (b[1].at || 0)); while (size() > CAP && L.length > 1) await drop(L.shift()[0]); }
  const live = ref => on || must.has(ref);
  const rest = async () => { while (!stopAll && cur && live(cur.ref) && !must.has(cur.ref) && (P.hold > 0 || P.busy())) await new Promise(r => setTimeout(r, 250)); };  /* ProRes는 복사본이 없으면 아무것도 안 보이니 쉬지 않음 */  /* 재생·훑기·저장하는 동안은 쉼 */
  async function make(ref) {
    const blob = await NC.media.blobOf(ref, false); if (!blob) throw new Error('원본 없음');
    let rd = await NC.astream.frames(blob, true, { half: true }); if (rd && rd.prores) { const g = await rd.at(rd.pts[0]); if (Math.max(g.displayWidth, g.displayHeight) < 800) { rd.close(); rd = await NC.astream.frames(blob, true); } }
    if (!rd || !rd.pts) { if (rd) rd.close(); throw Object.assign(new Error('이 형식은 복사본을 만들 수 없음'), { never: true }); }
    let w = null, ve = null, d = null; const n = name(ref); const gone = () => stopAll || !live(ref) || (cur && cur.off);
    try {
      await NC.video.loadMuxer(); const T = rd.pts, f0 = await rd.at(T[0]), sw = f0.displayWidth, sh = f0.displayHeight, turn = rd.rot % 180 !== 0, ow = turn ? sh : sw, oh = turn ? sw : sh, k = Math.min(1, LONG / Math.max(ow, oh));
      if (k > 0.96 && !rd.prores) throw Object.assign(new Error('이미 작은 영상'), { never: true, small: true });
      const W = Math.max(16, Math.round(ow * k / 2) * 2), H = Math.max(16, Math.round(oh * k / 2) * 2), dw = turn ? H : W, dh = turn ? W : H; let codec = '';
      for (const c of ['avc1.4d4020', 'avc1.42e020', 'avc1.640028']) { try { if ((await VideoEncoder.isConfigSupported({ codec: c, width: W, height: H, bitrate: 2.4e6, framerate: 30, avc: { format: 'avc' } })).supported) { codec = c; break; } } catch (e) {} } if (!codec) throw Object.assign(new Error('이 브라우저에서는 복사본을 만들 수 없음'), { never: true });
      d = await dir(); w = await (await d.getFileHandle(n, { create: true })).createWritable(); const target = new Mp4Muxer.FileSystemWritableFileStreamTarget(w), mux = new Mp4Muxer.Muxer({ target, video: { codec: 'avc', width: W, height: H }, fastStart: false, firstTimestampBehavior: 'strict' });
      let err = null; ve = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: e => { err = e; } }); ve.configure({ codec, width: W, height: H, bitrate: 2.4e6, framerate: 30, avc: { format: 'avc' }, latencyMode: 'realtime' });
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d', { alpha: false }); let lastT = -1, lastK = -9, tick = performance.now();
      for (let i = 0; i < T.length; i++) {
        if (gone()) throw Object.assign(new Error('멈춤'), { stop: true }); if (err) throw err; const t = i ? T[i] : 0; if (i && t - lastT < 1 / 32) continue; lastT = t;  /* 60fps 원본은 30fps로 */
        const f = i ? await rd.at(T[i]) : f0; x.save(); x.translate(W / 2, H / 2); if (rd.rot) x.rotate(rd.rot * Math.PI / 180); x.drawImage(f, -dw / 2, -dh / 2, dw, dh); x.restore();
        const key = t - lastK >= KEY - 1e-3; if (key) lastK = t; const nx = T[i + 1], fr = new VideoFrame(cv, { timestamp: Math.round(t * 1e6), duration: Math.round(Math.max(0.001, (nx || t + 1 / 30) - t) * 1e6) }); ve.encode(fr, { keyFrame: key }); fr.close();
        while (ve.encodeQueueSize > 8) { if (err) throw err; await new Promise(r => setTimeout(r, 4)); }
        if (performance.now() - tick > 60) { if (cur) cur.p = i / T.length; tell(); await new Promise(r => setTimeout(r, 0)); await rest(); tick = performance.now(); }
      }
      await ve.flush(); if (err) throw err; mux.finalize(); await w.close(); w = null; const f = await (await d.getFileHandle(n)).getFile(); idx[ref] = { n, z: f.size, w: W, h: H, at: Date.now() }; save(); files.set(ref, f); urls.set(ref, URL.createObjectURL(f)); P.ver++; await trim();
    } catch (e) { if (w) { try { await w.abort(); } catch (er) {} } if (d && !idx[ref]) d.removeEntry(n).catch(() => {}); throw e; } finally { rd.close(); if (ve && ve.state !== 'closed') try { ve.close(); } catch (e) {} }
  }
  async function loop() {
    if (run) return; run = true; stopAll = false; await init();
    try { while (Q.length) { const ref = Q.shift(); if (idx[ref] || bad.has(ref) || !live(ref)) continue; cur = { ref, p: 0 }; tell(); await rest(); if (!live(ref)) continue; try { await make(ref); } catch (e) { if (!e.stop) { const k = bad.get(ref) || {}; bad.set(ref, { never: e.never, small: e.small, msg: e.message, n: (k.n || 0) + 1 }); } } cur = null; tell(); } } finally { run = false; cur = null; tell(); if (Q.some(live)) loop(); }
  }
  Object.defineProperty(P, 'on', { get: () => on, set(v) { v = !!v && can(); if (v === on) return; on = v; P.ver++; if (!v) { for (let i = Q.length - 1; i >= 0; i--) if (!must.has(Q[i])) Q.splice(i, 1); } else init(); tell(); } });
  return Object.assign(P, {
    can, init, size, clear, drop,
    /* 이 문서에 쓰인 동영상들 가운데 아직 없는 것을 차례로 만듦 */
    want(refs, need) { if (need) { let k = 0; for (const r of refs) if (r && !must.has(r)) { must.add(r); k++; } if (k) { P.ver++; init().then(tell); } refs = refs.slice().sort((a, b) => must.has(b) - must.has(a)); } else if (!on) return; for (const r of refs) if (r && live(r) && !idx[r] && !bad.has(r) && !Q.includes(r) && !(cur && cur.ref === r)) Q.push(r); Q.sort((a, b) => must.has(b) - must.has(a)); if (Q.length) loop(); },
    must: () => must.size > 0, needs: r => must.has(r),
    /* ProRes 원본 화면 준비: { ok 다 됨, p 진행(0~1), fail 실패 글 } */
    pr(ref) { if (idx[ref]) return { ok: true, p: 1 }; const b = bad.get(ref); if (b) return { fail: b.msg || '만들지 못함' }; return { p: cur && cur.ref === ref ? cur.p : 0, wait: !(cur && cur.ref === ref) }; },
    url: ref => (live(ref) && urls.get(ref)) || null, file: ref => (live(ref) && files.get(ref)) || null, has: ref => !!idx[ref],
    state(refs) { const L = refs || []; let ok = 0, small = 0, fail = 0; L.forEach(r => { if (idx[r]) ok++; else if (bad.has(r)) { if (bad.get(r).small) small++; else fail++; } }); return { n: L.length, ok, small, fail, left: Q.length + (cur ? 1 : 0), p: cur ? cur.p : 0, size: size() }; }
  });
})();
