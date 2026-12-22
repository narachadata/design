// 긴 소리 스트리밍 읽기 — 몇 시간짜리 m4a·mp4·mp3·wav도 필요한 구간만 조금씩 풀어 씀 (전체를 메모리에 풀지 않음)
// m4a·mp4·mov: mp4box.js(github.com/gpac/mp4box.js)로 파일 속 목차(소리 조각의 위치·시각)만 읽고, 필요한 조각의 바이트만 잘라
//              브라우저 내장 디코더(WebCodecs AudioDecoder)로 풂.  wav: 바로 읽음.  mp3: 프레임을 찾아 내장 디코더로.
// 그 밖의 형식이나 디코더가 없는 브라우저는 파일이 작을 때만 한 번에 풂(decodeAudioData).
window.NC = window.NC || {};
NC.astream = (function () {
  const MP4BOX = 'https://cdn.jsdelivr.net/npm/mp4box@0.5.3/dist/mp4box.all.min.js';
  const OUT = 48000; // 섞을 때의 표본률(스테레오)
  function load(url, test) { if (test()) return Promise.resolve(); return new Promise((res, rej) => { const s = document.createElement('script'); s.src = url; s.onload = () => test() ? res() : rej(new Error('라이브러리를 불러오지 못했습니다')); s.onerror = () => rej(new Error('라이브러리를 불러오지 못했습니다 (인터넷 연결 확인)')); document.head.appendChild(s); }); }
  const infoCache = new WeakMap();

  /* ---------- 형식 알아보기 ---------- */
  async function probe(blob) {
    if (infoCache.has(blob)) return infoCache.get(blob);
    const head = new Uint8Array(await blob.slice(0, 64).arrayBuffer()), str = (a, b) => String.fromCharCode(...head.slice(a, b));
    let info;
    if (str(0, 4) === 'RIFF' && str(8, 12) === 'WAVE') info = await probeWav(blob);
    else if (str(4, 8) === 'ftyp' || str(4, 8) === 'moov' || str(4, 8) === 'mdat' || str(4, 8) === 'wide' || str(4, 8) === 'free') info = await probeMp4(blob);
    else if (str(0, 3) === 'ID3' || (head[0] === 0xff && (head[1] & 0xe0) === 0xe0)) info = await probeMp3(blob);
    else info = { kind: 'other' };
    infoCache.set(blob, info); return info;
  }
  // mp4·m4a: 목차(moov)만 읽음 — 앞에 있든 뒤에 있든 mp4box가 다음에 읽을 위치를 알려 줌
  const mp4C = new WeakMap();
  function mp4Open(blob) { if (!mp4C.has(blob)) { const p = mp4Open0(blob); mp4C.set(blob, p); p.catch(() => mp4C.delete(blob)); } return mp4C.get(blob); }
  async function mp4Open0(blob) {
    await load(MP4BOX, () => !!window.MP4Box);
    const f = MP4Box.createFile(); let ready = null, err = null;
    f.onReady = i => { ready = i; }; f.onError = e => { err = e; };
    let off = 0; const CH = 1 << 20;
    const T = await moovAt(blob), mv = T && T.mv;
    if (mv && T.L && T.L.tracks.some(t => t.n > 2e6)) return { lite: T.L };  /* 무압축(PCM) 소리는 1표본 = 1조각이라 23분이면 6,700만 개 — mp4box가 하나씩 만들다 메모리가 넘쳐 탭이 꺼졌음(12/22) */
    /* 12/22 팀장님 7GB ProRes .mov: 목차(moov)가 4GB 넘는 mdat 뒤(맨 끝)에 있으면 mp4box가 건너뛰지 못하고 1MB씩 전부 쌓다 메모리가 넘쳐 탭이 꺼졌음
       → moov 자리를 찾아 moov만 넣어 목차를 읽음 (조각 위치는 파일 안 절대 자리라 그대로 맞음) */
    if (mv && mv.p > (64 << 20) && mv.sz < (1 << 30)) { const ab = await blob.slice(mv.p, mv.p + mv.sz).arrayBuffer(); ab.fileStart = 0; f.appendBuffer(ab); try { f.flush(); } catch (e) {} if (ready) return { f, ready }; throw new Error('파일 목차를 읽지 못했습니다'); }  /* 실패해도 7GB를 다 읽는 아래 길로는 가지 않음 */
    while (!ready && !err && off < blob.size) { const ab = await blob.slice(off, off + CH).arrayBuffer(); ab.fileStart = off; const next = f.appendBuffer(ab); off = next > off ? next : off + ab.byteLength; }
    if (!ready) throw new Error('파일 목차를 읽지 못했습니다');
    return { f, ready };
  }
  /* 맨 위 상자 머리(16바이트)만 차례로 읽어 moov 자리를 찾고, 256MB보다 작으면 가볍게 읽어 둠 */
  const moovC = new WeakMap();
  function moovAt(blob) { if (!moovC.has(blob)) moovC.set(blob, (async () => { const tops = []; let p = 0; while (p + 8 <= blob.size && tops.length < 4000) { const h = new DataView(await blob.slice(p, p + 16).arrayBuffer()); if (h.byteLength < 8) break; let sz = h.getUint32(0), hs = 8; const ty = String.fromCharCode(h.getUint8(4), h.getUint8(5), h.getUint8(6), h.getUint8(7)); if (sz === 1 && h.byteLength >= 16) { sz = Number(h.getBigUint64(8)); hs = 16; } else if (sz === 0) sz = blob.size - p; if (!(sz >= hs) || !/^[\x20-\x7e]{4}$/.test(ty)) break; tops.push({ ty, p, sz }); if (ty === 'moov') break; p += sz; }
    const mv = tops.find(b => b.ty === 'moov'); if (!mv || mv.p + mv.sz > blob.size) return null; return { mv, L: mv.sz < (256 << 20) ? qtLite(new Uint8Array(await blob.slice(mv.p, mv.p + mv.sz).arrayBuffer())) : null }; })().catch(() => null)); return moovC.get(blob); }
  /* 동영상 화면 형식: ProRes 같은 편집용 형식은 크롬·엣지가 풀지 못해 화면이 검게 나옴 */
  const PRORES = { apco: 'ProRes 422 Proxy', apcs: 'ProRes 422 LT', apcn: 'ProRes 422', apch: 'ProRes 422 HQ', ap4h: 'ProRes 4444', ap4x: 'ProRes 4444 XQ', aprh: 'ProRes RAW HQ', aprn: 'ProRes RAW' };
  /* ---------- ProRes 화면: 크롬이 못 푸는 것을 prores.js 일꾼들이 나눠 풂 (12/22) ---------- */
  const PR_OK = { apco: 1, apcs: 1, apcn: 1, apch: 1, ap4h: 1, ap4x: 1 };
  const PRP = { ws: [], id: 0, cs: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false } };
  function prPool() {
    if (PRP.ws.length) return PRP.ws; const n = Math.max(2, Math.min(6, (navigator.hardwareConcurrency || 4) - 2));
    for (let i = 0; i < n; i++) { const w = new Worker('prores.js?v=' + (window.NARACAL_VER || '')); w.jobs = new Map();
      w.onmessage = e => { const j = w.jobs.get(e.data.id); if (!j) return; w.jobs.delete(e.data.id); if (e.data.err) j.rej(new Error(e.data.err)); else j.res(e.data); };
      w.onerror = e => { w.jobs.forEach(j => j.rej(new Error('ProRes 풀기 실패'))); w.jobs.clear(); const k = PRP.ws.indexOf(w); if (k >= 0) PRP.ws.splice(k, 1); try { w.terminate(); } catch (er) {} };
      PRP.ws.push(w); }
    return PRP.ws;
  }
  function prDecode(buf, half) { const ws = prPool(); if (!ws.length) return Promise.reject(new Error('ProRes 일꾼 없음')); const w = ws.reduce((a, b) => a.jobs.size <= b.jobs.size ? a : b), id = ++PRP.id; return new Promise((res, rej) => { w.jobs.set(id, { res, rej }); w.postMessage({ id, buf, half }, [buf]); }); }
  /* 표본(한 장)마다 파일 안 자리·크기·시각 */
  function prTable(v) {
    if (!v.sz || v.sz.length !== v.n || !v.co.length) return null; const S = []; let s = 0, sci = 0;
    for (let c = 0; c < v.co.length && s < v.n; c++) { while (sci + 1 < v.sc.length && v.sc[sci + 1][0] - 1 <= c) sci++; const per = v.sc.length ? v.sc[sci][1] : 1; let o = v.co[c]; for (let j = 0; j < per && s < v.n; j++) { S.push({ o, z: v.sz[s], t: 0 }); o += v.sz[s]; s++; } }
    const ts = v.ts || 600; let t = 0, i = 0; if (v.tt && v.tt.length) { for (const [n, d] of v.tt) for (let k = 0; k < n && i < S.length; k++) { S[i++].t = t / ts; t += d; } }
    if (i < S.length) { const d = (v.dur || S.length / 30) / S.length; for (; i < S.length; i++) S[i].t = i * d; }
    return S;
  }
  /* frames()와 같은 꼴: at(t) → 그 시각 그림(VideoFrame, 다음 at까지 유효) · pair() · close(). o.half: 가로·세로 절반(미리보기 복사본) */
  async function proresFrames(blob, o) {
    const T = await moovAt(blob), v = T && T.L && T.L.tracks.find(t => t.type === 'vide'); if (!v || !PR_OK[v.fcc] || typeof Worker === 'undefined') return null;
    const S = prTable(v); if (!S || !S.length) return null; const half = !!(o && o.half), AH = Math.max(4, prPool().length * 2);
    const C = new Map(); let last = -1, cur = -1, shut = false;
    const get = i => { if (!C.has(i)) { const p = (async () => { const s = S[i], buf = await blob.slice(s.o, s.o + s.z).arrayBuffer(), r = await prDecode(buf, half); const nx = S[i + 1];
      const f = new VideoFrame(new Uint8Array(r.data), { format: 'I420', codedWidth: r.w, codedHeight: r.h, timestamp: Math.round(s.t * 1e6), duration: nx ? Math.max(1, Math.round((nx.t - s.t) * 1e6)) : undefined, colorSpace: PRP.cs });
      if (shut || C.get(i) !== p) { f.close(); throw new Error('닫힘'); } p.f = f; return f; })(); p.catch(() => {}); C.set(i, p); } return C.get(i); };
    const drop = (keep) => { C.forEach((p, i) => { if (!keep(i)) { C.delete(i); if (p.f) { p.f.close(); p.f = null; } } }); };
    const idx = t => { let a = 0, b = S.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (S[m].t <= t + 0.005) a = m; else b = m - 1; } return a; };
    return { prores: PRORES[v.fcc], rot: 0, hdr: false, webm: false, pts: S.map(s => s.t), async at(t) {
      const i = idx(t), seq = last >= 0 && i >= last && i <= last + 3; last = i;
      drop(k => k === cur || (k >= i && k <= i + AH + 2)); if (seq || i === 0) for (let k = i + 1; k <= Math.min(S.length - 1, i + AH); k++) get(k);
      const f = await get(i); if (shut) throw new Error('닫힘'); cur = i; drop(k => k >= i && k <= i + AH + 2); return f;
    }, pair: () => { const a = C.get(cur), b = C.get(cur + 1); return [(a && a.f) || null, (b && b.f) || null]; },
    close: () => { shut = true; drop(() => false); } };
  }
  async function vcodec(blob) { try { const h = new Uint8Array(await blob.slice(4, 8).arrayBuffer()); if (!/ftyp|moov|mdat|wide|free|skip|pnot/.test(String.fromCharCode(...h))) return null; const T = await moovAt(blob), v = T && T.L && T.L.tracks.find(t => t.type === 'vide'); if (!v) return null; return { fcc: v.fcc, prores: PRORES[v.fcc] || '', ok: !!(PR_OK[v.fcc] && v.sz && typeof Worker !== 'undefined'), w: v.vw, h: v.vh, dur: v.dur || T.L.dur }; } catch (e) { return null; } }
  const mp4OpenV = async blob => { const o = await mp4Open(blob); return o.lite ? {} : o; };
  /* QuickTime·MP4 목차(moov)를 mp4box 없이 가볍게: 트랙마다 종류·길이·표본 수·소리 형식·조각 위치 */
  function qtLite(u) {
    try { const dv = new DataView(u.buffer, u.byteOffset, u.byteLength), T = [], ty = o => String.fromCharCode(u[o + 4], u[o + 5], u[o + 6], u[o + 7]); let mvd = 0;
      const walk = (o, e, cb) => { while (o + 8 <= e) { let sz = dv.getUint32(o), hs = 8; if (sz === 1) { sz = Number(dv.getBigUint64(o + 8)); hs = 16; } else if (sz === 0) sz = e - o; if (sz < hs || o + sz > e) return; cb(ty(o), o + hs, o + sz, o); o += sz; } };
      walk(0, u.length, (t, a, b) => { if (t !== 'moov') return; walk(a, b, (t2, a2, b2) => { if (t2 === 'mvhd') { const v = u[a2]; mvd = v === 1 ? Number(dv.getBigUint64(a2 + 24)) / dv.getUint32(a2 + 20) : dv.getUint32(a2 + 16) / dv.getUint32(a2 + 12); } if (t2 !== 'trak') return; const k = { n: 0, co: [], sc: [] }; T.push(k);
        const deep = (a3, b3) => walk(a3, b3, (t3, a4, b4, o4) => {
          if (['mdia', 'minf', 'stbl'].includes(t3)) deep(a4, b4);
          else if (t3 === 'mdhd') { const v = u[a4]; k.ts = v === 1 ? dv.getUint32(a4 + 20) : dv.getUint32(a4 + 12); k.dur = (v === 1 ? Number(dv.getBigUint64(a4 + 24)) : dv.getUint32(a4 + 16)) / (k.ts || 1); }
          else if (t3 === 'hdlr' && !k.type) k.type = ty(a4 + 4);
          else if (t3 === 'stsd') { const e0 = a4 + 8; k.fcc = ty(e0); const q = e0 + 16, ver = dv.getUint16(q); k.ver = ver; k.ch = dv.getUint16(q + 8); k.bits = dv.getUint16(q + 10); k.sr = dv.getUint32(q + 16) / 65536; k.vw = dv.getUint16(q + 16); k.vh = dv.getUint16(q + 18);
            if (ver === 1) { k.bpf = dv.getUint32(q + 28); } else if (ver === 2) { k.sr = dv.getFloat64(q + 24); k.ch = dv.getUint32(q + 32); k.bits = dv.getUint32(q + 40); k.flags = dv.getUint32(q + 44); k.bpf = dv.getUint32(q + 48) / Math.max(1, dv.getUint32(q + 52)); } }
          else if (t3 === 'stsz') { k.ssz = dv.getUint32(a4 + 4); k.n = dv.getUint32(a4 + 8); if (!k.ssz && k.n < 4e6 && a4 + 12 + k.n * 4 <= b4) { k.sz = new Uint32Array(k.n); for (let i = 0; i < k.n; i++) k.sz[i] = dv.getUint32(a4 + 12 + i * 4); } }
          else if (t3 === 'stts') { const n = dv.getUint32(a4 + 4); if (n < 2e6) { k.tt = []; for (let i = 0; i < n; i++) k.tt.push([dv.getUint32(a4 + 8 + i * 8), dv.getUint32(a4 + 12 + i * 8)]); } }
          else if (t3 === 'stsc') { const n = dv.getUint32(a4 + 4); for (let i = 0; i < n; i++) k.sc.push([dv.getUint32(a4 + 8 + i * 12), dv.getUint32(a4 + 12 + i * 12)]); }
          else if (t3 === 'stco' || t3 === 'co64') { const n = dv.getUint32(a4 + 4); for (let i = 0; i < n; i++) k.co.push(t3 === 'co64' ? Number(dv.getBigUint64(a4 + 8 + i * 8)) : dv.getUint32(a4 + 8 + i * 4)); }
        }); deep(a2, b2); }); });
      return { dur: mvd, tracks: T };
    } catch (e) { return null; }
  }
  /* 가볍게 읽은 목차로 소리 정보: 무압축(PCM)이면 조각을 바로 읽어 풂 */
  const PCM4 = { lpcm: 1, sowt: 1, twos: 1, in24: 1, in32: 1, fl32: 1, fl64: 1, 'raw ': 1, NONE: 1 };
  function liteProbe(L) {
    const a = L.tracks.find(t => t.type === 'soun'); if (!a) return { kind: 'mp4', noAudio: true, dur: L.dur };
    const dur = a.dur || L.dur; if (!PCM4[a.fcc] || !(a.sr > 0) || !(a.ch > 0)) return { kind: 'mp4', odd: true, dur, sr: a.sr, ch: a.ch, samples: [] };
    let bits = a.bits || 16, fl = false, le = a.fcc === 'sowt', uns = a.fcc === 'raw '; if (a.fcc === 'lpcm') { fl = !!(a.flags & 1); le = !(a.flags & 2); } else if (/^fl/.test(a.fcc)) { fl = true; bits = a.fcc === 'fl64' ? 64 : 32; } else if (a.fcc === 'in24') bits = 24; else if (a.fcc === 'in32') bits = 32; else if (a.fcc === 'raw ') bits = 8;
    const bpf = a.ver === 2 || (a.ver === 1 && a.bpf) ? a.bpf : a.ch * bits / 8; if (!(bpf >= a.ch)) return { kind: 'mp4', odd: true, dur, samples: [] };
    const C = []; let fr = 0; for (let i = 0; i < a.co.length; i++) { let spc = 0; for (const [f0, n0] of a.sc) { if (f0 <= i + 1) spc = n0; else break; } C.push({ o: a.co[i], n: spc, t: fr / a.sr }); fr += spc; }
    return { kind: 'mp4', codec: 'pcm', sr: a.sr, ch: a.ch, dur, samples: [], lpcm: { chunks: C, bpf, bits, fl, le, uns, ch: a.ch, sr: a.sr } };
  }
  /* 무압축 소리 조각을 차례로 읽어 [-1,1] 실수로 */
  async function pcmSource(blob, info, from) {
    const P = info.lpcm, C = P.chunks, B = P.bits / 8; let i = C.findIndex(c => c.t + c.n / P.sr > from); if (i < 0) i = C.length; let skip = i < C.length ? Math.max(0, Math.round((from - C[i].t) * P.sr)) : 0;
    const rd = (d, p) => { if (P.fl) return B === 8 ? d.getFloat64(p, P.le) : d.getFloat32(p, P.le); if (B === 2) return d.getInt16(p, P.le) / 32768; if (B === 3) { const b0 = d.getUint8(p), b1 = d.getUint8(p + 1), b2 = d.getUint8(p + 2); let v = P.le ? b0 | b1 << 8 | b2 << 16 : b2 | b1 << 8 | b0 << 16; if (v & 0x800000) v -= 0x1000000; return v / 8388608; } if (B === 4) return d.getInt32(p, P.le) / 2147483648; return P.uns ? (d.getUint8(p) - 128) / 128 : d.getInt8(p) / 128; };
    return { async next() { while (i < C.length) { const c = C[i++], ab = await blob.slice(c.o, c.o + c.n * P.bpf).arrayBuffer(), n = Math.floor(ab.byteLength / P.bpf); if (!n) continue; const d = new DataView(ab), L = new Float32Array(n), R = P.ch > 1 ? new Float32Array(n) : L; for (let k = 0; k < n; k++) { const p = k * P.bpf; L[k] = rd(d, p); if (P.ch > 1) R[k] = rd(d, p + B); } const s = skip; skip = 0; if (s >= n) continue; return { c: s ? [L.subarray(s), R.subarray(s)] : [L, R], n: n - s, sr: P.sr }; } return null; } };
  }
  /* 편집 목록(edts/elst): 앞에 덧붙은 표본을 건너뛰는 양(초). 안 보면 소리가 그만큼(아이폰 44ms, 크롬 녹화 등) 늦게 들림.
     여러 토막으로 편집된 목록은 다루지 않음(null) */
  function elstShift(trak, ready) {
    const es = trak.edts && trak.edts.elst && trak.edts.elst.entries; if (!es || !es.length) return 0;
    let wait = 0, med = null, n = 0; for (const e of es) { if (e.media_time < 0) { if (med == null) wait += Number(e.segment_duration || 0) / (ready.timescale || 1000); } else { n++; if (med == null) med = e.media_time; } }
    if (n > 1) return null; return (med || 0) / trak.mdia.mdhd.timescale - wait;
  }
  /* esds 안의 AudioSpecificConfig 찾기: 꼬리표 03 → 04 → 05 */
  function findAsc(u) {
    for (let i = 0; i + 8 < u.length; i++) if (u[i] === 0x65 && u[i + 1] === 0x73 && u[i + 2] === 0x64 && u[i + 3] === 0x73) {
      let p = i + 8; const len = () => { let n = 0, b; do { b = u[p++]; n = n << 7 | (b & 127); } while (b & 128 && p < u.length); return n; };
      if (u[p++] !== 3) continue; len(); p += 2; const fl = u[p++]; if (fl & 128) p += 2; if (fl & 64) p += u[p] + 1; if (fl & 32) p += 2;
      if (u[p++] !== 4) continue; len(); p += 13; if (u[p++] !== 5) continue; const n = len(); if (n > 0 && p + n <= u.length) return u.slice(p, p + n);
    }
    return null;
  }
  async function probeMp4(blob) {
    const o9 = await mp4Open(blob); if (o9.lite) return liteProbe(o9.lite); const { f, ready } = o9;
    /* 무압축 소리(.mov의 lpcm·sowt 등): mp4box가 소리 트랙으로 안 쳐 「소리 없음」이 되던 것 — 짧은 파이널컷 원본 */
    { const T = await moovAt(blob), a = T && T.L && T.L.tracks.find(t => t.type === 'soun'); if (a && PCM4[a.fcc] && !(ready.audioTracks && ready.audioTracks.length)) return liteProbe(T.L); }
    const at = ready.audioTracks && ready.audioTracks[0]; if (!at) return { kind: 'mp4', noAudio: true, dur: ready.duration / ready.timescale };
    const trak = f.getTrackById(at.id), entry = trak.mdia.minf.stbl.stsd.entries[0];
    let desc = null; try { const dsi = entry.esds.esd.descs[0].descs[0]; desc = dsi && dsi.data ? new Uint8Array(dsi.data) : null; } catch (e) {}
    const pcm = !/^mp4a|^Opus|^opus/i.test(entry.type || '');  /* 소리 형식이 AAC가 아니면(무압축 등) 한 번에 푸는 방식으로 */
    if (!desc && !pcm) { const sd = trak.mdia.minf.stbl.stsd; if (sd.start != null && sd.size) desc = findAsc(new Uint8Array(await blob.slice(sd.start, sd.start + sd.size).arrayBuffer())); }  /* 맥(QuickTime) MOV: 소리 설정이 wave 상자 안에 있음 */
    const codec = desc && desc.length ? 'mp4a.40.' + ((desc[0] >> 3) === 31 ? 2 : desc[0] >> 3) : at.codec && /^mp4a\.40/.test(at.codec) ? at.codec : 'mp4a.40.2';
    const sh = elstShift(trak, ready) || 0, samples = trak.samples.map(s => ({ o: s.offset, z: s.size, t: s.cts / s.timescale - sh, d: s.duration / s.timescale }));
    return { kind: 'mp4', odd: pcm || !desc, codec, desc, sr: at.audio.sample_rate, ch: at.audio.channel_count, dur: samples.length ? samples[samples.length - 1].t + samples[samples.length - 1].d : at.duration / at.timescale, samples };
  }
  async function probeWav(blob) {
    const b = new DataView(await blob.slice(0, Math.min(blob.size, 1 << 16)).arrayBuffer()); let p = 12, fmt = null, data = null;
    while (p + 8 <= b.byteLength) { const id = String.fromCharCode(b.getUint8(p), b.getUint8(p + 1), b.getUint8(p + 2), b.getUint8(p + 3)), sz = b.getUint32(p + 4, true); if (id === 'fmt ') fmt = { tag: b.getUint16(p + 8, true), ch: b.getUint16(p + 10, true), sr: b.getUint32(p + 12, true), bits: b.getUint16(p + 22, true) }; if (id === 'data') { data = { o: p + 8, z: Math.min(sz, blob.size - p - 8) }; break; } p += 8 + sz + (sz & 1); }
    if (!fmt || !data) return { kind: 'other' };
    const bpf = fmt.ch * fmt.bits / 8; return { kind: 'wav', sr: fmt.sr, ch: fmt.ch, bits: fmt.bits, float: fmt.tag === 3, data, bpf, dur: data.z / bpf / fmt.sr };
  }
  // mp3: 첫 프레임에서 표본률·채널, 비트레이트로 길이 어림 (Xing 정보가 있으면 정확히)
  const MP3_BR = [[0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]];
  const MP3_SR = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
  function mp3Frame(u, i) { if (u[i] !== 0xff || (u[i + 1] & 0xe0) !== 0xe0) return null; const ver = (u[i + 1] >> 3) & 3, layer = (u[i + 1] >> 1) & 3, bri = u[i + 2] >> 4, sri = (u[i + 2] >> 2) & 3, pad = (u[i + 2] >> 1) & 1, ch = (u[i + 3] >> 6) === 3 ? 1 : 2; if (ver === 1 || layer !== 1 || bri === 0 || bri === 15 || sri === 3) return null; const br = MP3_BR[ver === 3 ? 0 : 1][bri] * 1000, sr = MP3_SR[ver][sri], spf = ver === 3 ? 1152 : 576, len = Math.floor((ver === 3 ? 144 : 72) * br / sr) + pad; return { br, sr, ch, spf, len }; }
  async function probeMp3(blob) {
    const u = new Uint8Array(await blob.slice(0, Math.min(blob.size, 1 << 18)).arrayBuffer()); let s = 0;
    if (u[0] === 0x49 && u[1] === 0x44 && u[2] === 0x33) s = 10 + ((u[6] & 0x7f) << 21 | (u[7] & 0x7f) << 14 | (u[8] & 0x7f) << 7 | (u[9] & 0x7f));
    let fr = null; for (let i = s; i < u.length - 4; i++) { fr = mp3Frame(u, i); if (fr) { s = i; break; } }
    if (!fr) return { kind: 'other' };
    let dur = (blob.size - s) * 8 / fr.br, delay = 0; const xi = String.fromCharCode(...u.slice(s + 4, s + 40)).search(/Xing|Info/);
    if (xi >= 0) { const p = s + 4 + xi; const flags = (u[p + 4] << 24) | (u[p + 5] << 16) | (u[p + 6] << 8) | u[p + 7]; if (flags & 1) { const n = (u[p + 8] << 24) | (u[p + 9] << 16) | (u[p + 10] << 8) | u[p + 11]; dur = n * fr.spf / fr.sr; }
      const lp = p + 8 + (flags & 1 ? 4 : 0) + (flags & 2 ? 4 : 0) + (flags & 4 ? 100 : 0) + (flags & 8 ? 4 : 0);  // LAME 꼬리표: 앞에 덧붙은 무음 길이
      if (/LAME|Lavf|Lavc/.test(String.fromCharCode(...u.slice(lp, lp + 4)))) delay = ((u[lp + 21] << 4) | (u[lp + 22] >> 4)) + 529;
      s += fr.len; }  // 정보 프레임은 소리가 아님
    return { kind: 'mp3', sr: fr.sr, ch: fr.ch, spf: fr.spf, start: s, dur, br: fr.br, delay };
  }

  /* ---------- 읽기: 시작 시각부터 48kHz 스테레오로 차례로 ---------- */
  // reader.read(n) → [L, R] (Float32Array n개). 끝을 넘으면 0. loop이면 끝에서 처음(loopFrom)으로
  async function reader(blob, from, opt) {
    opt = opt || {}; const info = await probe(blob);
    let how = 'whole'; const dc = c => AudioDecoder.isConfigSupported(c).then(r => r.supported).catch(() => false);
    if (info.kind === 'mp4' && !info.noAudio && !info.odd && window.AudioDecoder && await dc(Object.assign({ codec: info.codec, sampleRate: info.sr, numberOfChannels: info.ch }, info.desc ? { description: info.desc } : {}))) how = 'mp4';
    else if (info.lpcm) how = 'pcm';
    else if (info.kind === 'wav') how = 'wav';
    else if (info.kind === 'mp3' && window.AudioDecoder && await dc({ codec: 'mp3', sampleRate: info.sr, numberOfChannels: info.ch })) how = 'mp3';
    const open = t => how === 'pcm' ? pcmSource(blob, info, t) : how === 'mp4' ? mp4Source(blob, info, t) : how === 'wav' ? wavSource(blob, info, t) : how === 'mp3' ? mp3Source(blob, info, t) : wholeSource(blob, t, opt.ac);
    return resampler(await open(from), opt.loop ? open : null, opt.loopFrom || 0);
  }
  // 원본 덩어리(표본률 그대로)를 48kHz 스테레오로: 선형 보간. 덩어리 경계는 앞 덩어리 끝을 붙여 이어 줌
  function resampler(src0, reopen, loopFrom) {
    let src = src0, cur = null, pos = 0, done = false;
    const st = c => ({ c: [c.c[0], c.c[1] || c.c[0]], n: c.n, sr: c.sr });
    async function pull() { let c = await src.next(); if (!c && reopen) { try { src.close && src.close(); } catch (e) {} src = await reopen(loopFrom); c = await src.next(); } if (!c) { done = true; return null; } return st(c); }
    return {
      async read(n) {
        const L = new Float32Array(n), R = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          while (!done && (!cur || pos + 1 >= cur.n)) {
            const nx = await pull(); if (!nx) break;
            if (!cur) { cur = nx; pos = 0; continue; }
            const k = Math.min(Math.floor(pos), cur.n), keep = cur.n - k, m = [0, 1].map(ch => { const a = new Float32Array(keep + nx.n); a.set(cur.c[ch].subarray(k), 0); a.set(nx.c[ch], keep); return a; });
            cur = { c: m, n: keep + nx.n, sr: nx.sr }; pos -= k;
          }
          if (!cur || pos >= cur.n) break;
          const k = Math.floor(pos), fr = pos - k, a = cur.c[0], b = cur.c[1], k1 = k + 1 < cur.n ? k + 1 : k;
          L[i] = a[k] + (a[k1] - a[k]) * fr; R[i] = b[k] + (b[k1] - b[k]) * fr; pos += cur.sr / OUT;
        }
        return [L, R];
      },
      close() { try { src.close && src.close(); } catch (e) {} }
    };
  }
  // mp4·m4a: 필요한 조각만 잘라 디코더로 (프라이밍 지연을 고려해 0.3초 앞에서 시작해 버림)
  /* 묶음 사이: flush 대신 출력이 나올 때까지 잠깐 기다림 (flush는 디코더를 처음 상태로 돌려 경계마다 파형이 끊겼음 — 약 8.5초마다 '틱') */
  async function drain(dec, out, errOf) { for (let k = 0; k < 300 && !out.length && !errOf(); k++) await new Promise(r => setTimeout(r, k < 30 ? 0 : 2)); if (!out.length && !errOf() && dec.state === 'configured') await dec.flush().catch(() => {}); }
  async function mp4Source(blob, info, from) {
    const S = info.samples; let i = S.findIndex(s => s.t + s.d > from - 0.3); if (i < 0) i = S.length;
    const out = []; let err = null, skipUntil = from;
    const dec = new AudioDecoder({ output: ad => { const n = ad.numberOfFrames, ch = ad.numberOfChannels, t0 = ad.timestamp / 1e6, sr = ad.sampleRate; const c = []; for (let k = 0; k < Math.min(2, ch); k++) { const a = new Float32Array(n); ad.copyTo(a, { planeIndex: k, format: 'f32-planar' }); c.push(a); } ad.close(); let st = 0; if (t0 < skipUntil) st = Math.min(n, Math.round((skipUntil - t0) * sr)); if (st >= n) return; out.push({ c: c.map(a => a.subarray(st)), n: n - st, sr }); }, error: e => { err = e; } }); // 표본률은 닫기 전에 읽어 둠
    const cfg = { codec: info.codec, sampleRate: info.sr, numberOfChannels: info.ch }; if (info.desc) cfg.description = info.desc; dec.configure(cfg);
    return {
      async next() {
        while (!out.length) {
          if (err) throw err; if (i >= S.length) { if (dec.state === 'configured') { await dec.flush().catch(() => {}); if (!out.length) { dec.close(); return null; } } else return null; break; }
          if (dec.decodeQueueSize > 400) { await drain(dec, out, () => err); continue; }  /* 12/20: 푸는 속도보다 빨리 밀어 넣어 조각이 5만 개 넘게 밀리던 것 → 400개까지만 */
          // 이어진 조각들을 한 번에 읽음 (최대 1MB)
          let j = i, end = S[i].o + S[i].z; while (j + 1 < S.length && S[j + 1].o === end && end - S[i].o < (1 << 18) && j - i < 400) { j++; end += S[j].z; }
          const ab = new Uint8Array(await blob.slice(S[i].o, end).arrayBuffer());
          for (let k = i; k <= j; k++) dec.decode(new EncodedAudioChunk({ type: 'key', timestamp: Math.round(S[k].t * 1e6), duration: Math.round(S[k].d * 1e6), data: ab.subarray(S[k].o - S[i].o, S[k].o - S[i].o + S[k].z) }));
          i = j + 1; await drain(dec, out, () => err);
        }
        return out.shift();
      },
      close() { try { dec.close(); } catch (e) {} }
    };
  }
  function wavSource(blob, info, from) {
    let off = info.data.o + Math.max(0, Math.floor(from * info.sr)) * info.bpf; const end = info.data.o + info.data.z, CH = info.bpf * info.sr; // 1초씩
    return { async next() { if (off >= end) return null; const ab = await blob.slice(off, Math.min(end, off + CH)).arrayBuffer(); off += ab.byteLength; const dv = new DataView(ab), n = Math.floor(ab.byteLength / info.bpf), c = [...Array(Math.min(2, info.ch))].map(() => new Float32Array(n)), by = info.bits / 8;
      for (let i = 0; i < n; i++) for (let k = 0; k < c.length; k++) { const p = i * info.bpf + k * by; c[k][i] = info.float ? (info.bits === 64 ? dv.getFloat64(p, true) : dv.getFloat32(p, true)) : info.bits === 16 ? dv.getInt16(p, true) / 32768 : info.bits === 24 ? ((dv.getUint8(p) | (dv.getUint8(p + 1) << 8) | (dv.getInt8(p + 2) << 16)) / 8388608) : info.bits === 32 ? dv.getInt32(p, true) / 2147483648 : (dv.getUint8(p) - 128) / 128; }
      return { c, n, sr: info.sr }; } };
  }
  // mp3 프레임 위치표: 가변 비트레이트(VBR)는 크기 비율로 위치를 짐작하면 어긋나므로 처음 한 번 프레임 머리만 따라가며 표를 만듦
  const mp3Idx = new WeakMap();
  function mp3Index(blob, info) {
    if (mp3Idx.has(blob)) return mp3Idx.get(blob);
    const p = (async () => {
      let offs = new Float64Array(1 << 16), n = 0, off = info.start, base = -1, u = null;
      while (off < blob.size - 4) {
        if (!u || off + 4 > base + u.length) { base = off; u = new Uint8Array(await blob.slice(off, off + (4 << 20)).arrayBuffer()); if (u.length < 4) break; }
        const fr = mp3Frame(u, off - base);
        if (!fr) { off++; continue; }  // 중간에 끼어든 꼬리표·잡음은 한 바이트씩 넘어감
        if (n === offs.length) { const g = new Float64Array(n * 2); g.set(offs); offs = g; }
        offs[n++] = off; off += fr.len;
      }
      return offs.subarray(0, n);
    })();
    mp3Idx.set(blob, p); return p;
  }
  function mp3Source(blob, info, from) {
    const spf = info.spf, sr = info.sr, delay = info.delay || 0;
    let off = 0, synced = true, t = 0, ready = null; const out = []; let err = null;
    let skip = 0;
    // 0.2초 앞에서부터 풀어 비트 저장소(앞 프레임 자료)를 채운 뒤 버림
    ready = (async () => { const idx = await mp3Index(blob, info); const k = Math.max(0, Math.min(idx.length - 1, Math.floor((Math.max(0, from - 0.2) * sr + delay) / spf))); off = idx.length ? idx[k] : blob.size; t = (k * spf - delay) / sr; skip = Math.max(0, Math.round((from - t) * sr)); })();
    const dec = new AudioDecoder({ output: ad => { const n = ad.numberOfFrames, sr = ad.sampleRate, c = []; for (let k = 0; k < Math.min(2, ad.numberOfChannels); k++) { const a = new Float32Array(n); ad.copyTo(a, { planeIndex: k, format: 'f32-planar' }); c.push(a); } ad.close(); out.push({ c, n, sr }); }, error: e => { err = e; } });
    dec.configure({ codec: 'mp3', sampleRate: info.sr, numberOfChannels: info.ch });
    return { async next() {
      if (ready) { await ready; ready = null; }
      while (!out.length) { if (err) throw err; if (off >= blob.size) { await dec.flush().catch(() => {}); if (!out.length) return null; break; } if (dec.decodeQueueSize > 400) { await drain(dec, out, () => err); continue; }
        const u = new Uint8Array(await blob.slice(off, off + (1 << 18)).arrayBuffer()); let i = 0;
        if (!synced) { while (i < u.length - 4 && !(mp3Frame(u, i) && mp3Frame(u, i + mp3Frame(u, i).len))) i++; synced = true; }
        while (i < u.length - 4) { const fr = mp3Frame(u, i); if (!fr) { i++; continue; } if (i + fr.len > u.length) break; dec.decode(new EncodedAudioChunk({ type: 'key', timestamp: Math.round(Math.max(0, t) * 1e6), data: u.subarray(i, i + fr.len) })); t += fr.spf / fr.sr; i += fr.len; }
        off += Math.max(1, i); await drain(dec, out, () => err); }
      let c = out.shift(); if (skip > 0) { const s = Math.min(skip, c.n); skip -= s; if (s >= c.n) return this.next(); c = { c: c.c.map(a => a.subarray(s)), n: c.n - s, sr: c.sr }; } return c; },
      close() { try { dec.close(); } catch (e) {} } };
  }
  // 작은 파일·다른 형식: 한 번에 풀기 (긴 파일은 막음)
  async function wholeSource(blob, from, ac) {
    if (blob.size > 150 * 1048576) throw new Error('이 형식의 큰 파일은 바로 읽을 수 없습니다 (m4a·mp3·wav로 바꿔 주세요)');
    const ctx = ac || new OfflineAudioContext(2, 1, 48000), b = await ctx.decodeAudioData(await blob.arrayBuffer()); let p = Math.floor(from * b.sampleRate); const CH = b.sampleRate;
    return { async next() { if (p >= b.length) return null; const n = Math.min(CH, b.length - p), c = [b.getChannelData(0).subarray(p, p + n), (b.numberOfChannels > 1 ? b.getChannelData(1) : b.getChannelData(0)).subarray(p, p + n)]; p += n; return { c, n, sr: b.sampleRate }; } };
  }
  // AudioBuffer(기본 소리·짧은 효과음)도 같은 방식으로
  function bufferSource(b, from) { let p = Math.floor(Math.max(0, from) * b.sampleRate); const CH = b.sampleRate; return { async next() { if (p >= b.length) return null; const n = Math.min(CH, b.length - p), c = [b.getChannelData(0).subarray(p, p + n), (b.numberOfChannels > 1 ? b.getChannelData(1) : b.getChannelData(0)).subarray(p, p + n)]; p += n; return { c, n, sr: b.sampleRate }; } }; }
  function bufferReader(b, from, loop, loopFrom) { return resampler(bufferSource(b, from), loop ? async t => bufferSource(b, t) : null, loopFrom || 0); }

  /* ---------- 파형: 전체를 훑어 칸마다 최댓값 (긴 파일은 뒤에서 천천히) ---------- */
  const peakCache = new Map();
  async function peaks(blob, key, n, onProgress, hint) {  /* hint: 파일 머리에 길이가 없을 때(화면 녹화·일부 앱의 MP4) 보관함이 아는 길이 */
    if (peakCache.has(key)) return peakCache.get(key);
    const p = peaks0(blob, n, onProgress, hint); peakCache.set(key, p); p.then(v => { if (!v) peakCache.delete(key); }, () => peakCache.delete(key)); return p;  // 계산 중인 것도 함께 씀
  }
  async function peaks0(blob, n, onProgress, hint) {
    const info = await probe(blob), dur = info.dur || Number(hint) || 0; if (!dur) return null;
    const out = new Float32Array(n), clip = new Uint8Array(n), r = await reader(blob, 0), STEP = OUT; let done = 0, rl = 0, rr = 0; out.clip = clip; let tw = performance.now();  /* clip: 한계(0dB)에 닿은 값이 3개 넘게 이어진 칸 = 깨진 소리 */
    for (let t = 0; t < dur; t += 1) { while (NC.astream.hold && NC.astream.hold()) await new Promise(res => setTimeout(res, 60));  /* 스키밍 중에는 파형 만들기를 잠깐 쉼 (소리 조각을 먼저 읽게) */ const [L, R] = await r.read(STEP); const kf = n / dur, k9 = n - 1; for (let i = 0; i < L.length; i += 12) { const v = Math.max(Math.abs(L[i]), Math.abs(R[i])),  /* 오른쪽에만 녹음된 마이크도 (전엔 왼쪽만 봐서 파형이 납작) */ k = Math.min(k9, ((t + i / STEP) * kf) | 0); if (v > out[k]) out[k] = v; }  /* 예전엔 1초 안의 칸이 모두 같은 값이라 파형이 계단처럼 보였음 */ for (let i = 0; i < L.length; i++) { const p = L[i], q = R[i]; if (p >= 0.9985 || p <= -0.9985) rl++; else rl = 0; if (q >= 0.9985 || q <= -0.9985) rr++; else rr = 0; if (rl > 2 || rr > 2) clip[Math.min(k9, ((t + i / STEP) * kf) | 0)] = 1; } done++; if (done % 60 === 0 && onProgress) onProgress(t / dur, out);
      /* 12/20: 60초치를 한 번에 계산하느라 0.13초씩 화면이 막혀 긴 영상을 재생하면 뚝뚝 끊겼음 → 12ms마다 화면에 자리를 내주고, 재생 중에는 1초치씩 쉬엄쉬엄 */
      const ez = NC.astream.easy && NC.astream.easy(); if (ez || performance.now() - tw > 12) { await new Promise(res => setTimeout(res, ez ? 30 : 0)); tw = performance.now(); } }
    r.close(); return out;
  }

  /* ---------- 속도 바꾼 소리: 음 높이는 그대로 두고 빠르게·느리게 (WSOLA — 짧은 조각을 가장 닮은 자리에서 겹쳐 이음) ----------
     reader 를 감싸 같은 read(n)·close() 모양으로 돌려줌. sp = 속도(2 = 두 배 빠름) */
  function stretch(src, sp) {
    const N = 1440, H = 720, S = 480;   // 조각 30ms · 겹침 15ms · 닮은 자리를 찾는 범위 ±10ms (48kHz)
    const win = new Float32Array(N); for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / N);
    let L = new Float32Array(0), R = L, base = 0, inPos = 0, prev = -1, qn = 0, first = true; const oL = new Float32Array(N), oR = new Float32Array(N), qL = [], qR = [];
    async function need(end) { const a = Math.floor(end) - base - L.length; if (a <= 0) return; const n = Math.max(a, 9600), [x, y] = await src.read(n), l = new Float32Array(L.length + n), r = new Float32Array(L.length + n); l.set(L); r.set(R); l.set(x, L.length); r.set(y, R.length); L = l; R = r; }
    function drop(to) { const k = Math.max(0, Math.floor(to) - base); if (k > 48000) { L = L.slice(k); R = R.slice(k); base += k; } }
    async function hop() {
      let p = Math.round(inPos); await need(Math.max(p, prev + H) + N + S + 2);
      if (!first) {
        const ref = prev + H - base; let best = 0, bv = -1e9;
        const score = (d, st) => { const q = p + d - base; if (q < 0) return -1e9; let c = 0, e = 1e-6; for (let i = 0; i < H; i += st) { const a = L[ref + i] + R[ref + i], b = L[q + i] + R[q + i]; c += a * b; e += b * b; } return c / Math.sqrt(e); };
        for (let d = -S; d <= S; d += 8) { const v = score(d, 6); if (v > bv) { bv = v; best = d; } }
        const b0 = best; bv = -1e9; for (let d = b0 - 7; d <= b0 + 7; d++) { const v = score(d, 4); if (v > bv) { bv = v; best = d; } } p += best;
      }
      const q = p - base; for (let i = 0; i < N; i++) { oL[i] += (L[q + i] || 0) * win[i]; oR[i] += (R[q + i] || 0) * win[i]; }
      qL.push(oL.slice(0, H)); qR.push(oR.slice(0, H)); qn += H; oL.copyWithin(0, H); oR.copyWithin(0, H); oL.fill(0, N - H); oR.fill(0, N - H);
      prev = p; inPos += H * sp; first = false; drop(Math.min(inPos, prev) - S - N);
    }
    return { async read(n) { while (qn < n) await hop(); const a = new Float32Array(n), b = new Float32Array(n); let k = 0; while (k < n) { const x = qL[0], m = Math.min(x.length, n - k); a.set(x.subarray(0, m), k); b.set(qR[0].subarray(0, m), k); k += m; if (m === x.length) { qL.shift(); qR.shift(); } else { qL[0] = x.subarray(m); qR[0] = qR[0].subarray(m); } } qn -= n; return [a, b]; }, close() { try { src.close && src.close(); } catch (e) {} } };
  }

  /* ---------- 사람 귀 기준 소리 크기(LUFS, ITU-R BS.1770) ---------- */
  function loudMeter() {
    const bq = (b, a) => { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return x => { const y = b[0] * x + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; };
    const mk = () => { const f = bq([1.53512485958697, -2.69169618940638, 1.19839281085285], [-1.69065929318241, 0.73248077421585]), g = bq([1, -2, 1], [-1.99004745483398, 0.99007225036621]); return x => g(f(x)); };
    const kl = mk(), kr = mk(), P = []; let acc = 0, n = 0, peak = 0; const HOP = 4800;
    return {
      push(L, R) { for (let i = 0; i < L.length; i++) { const p = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (p > peak) peak = p; const a = kl(L[i]), b = kr(R[i]); acc += a * a + b * b; if (++n === HOP) { P.push(acc / HOP); acc = 0; n = 0; } } },
      get peak() { return peak; },
      value() { if (n > 480 && P.length < 4) { P.push(acc / n); acc = 0; n = 0; } const B = []; if (P.length < 4) { if (P.length) B.push(P.reduce((q, v) => q + v, 0) / P.length); } else for (let i = 0; i + 4 <= P.length; i++) B.push((P[i] + P[i + 1] + P[i + 2] + P[i + 3]) / 4);
        const db = v => -0.691 + 10 * Math.log10(v + 1e-12), mean = A => A.reduce((q, v) => q + v, 0) / A.length, g1 = B.filter(v => db(v) > -70); if (!g1.length) return -Infinity; const th = db(mean(g1)) - 10, g2 = g1.filter(v => db(v) > th); return db(mean(g2.length ? g2 : g1)); }
    };
  }

  /* ---------- 저장용 동영상 풀기: 파일에서 한 장씩 차례로 (매 장 감기보다 훨씬 빠르고 정확) ----------
     다룰 수 없는 것(HDR·여러 토막 편집 목록·지원하지 않는 코덱)은 null → 예전처럼 <video>를 감아서 그림 */
  /* HDR(아이폰 돌비비전·HLG, HDR10): 색을 담는 방식이 보통 동영상과 달라 화면·저장에서 뿌옇거나 밝게 보일 수 있음 */
  const hdrOf = entry => { const L = entry.boxes || [], colr = entry.colr || L.find(b => b.type === 'colr'); return !!((colr && [16, 18].includes(colr.transfer_characteristics)) || entry.dvcC || entry.dvvC || L.some(b => b.type === 'dvcC' || b.type === 'dvvC')); };
  async function isHDR(blob) { try { const h = new Uint8Array(await blob.slice(4, 8).arrayBuffer()); if (!/ftyp|moov|mdat|wide|free/.test(String.fromCharCode(...h))) return false; const o9 = await mp4Open(blob); if (o9.lite) return false; const { f, ready } = o9, vt = ready.videoTracks && ready.videoTracks[0]; return !!vt && hdrOf(f.getTrackById(vt.id).mdia.minf.stbl.stsd.entries[0]); } catch (e) { return false; } }
  async function probeVideo(blob, anyColor) {
    if (!window.VideoDecoder) return null;
    const head = new Uint8Array(await blob.slice(0, 12).arrayBuffer()), tp = String.fromCharCode(...head.slice(4, 8)); if (head[0] === 0x1A && head[1] === 0x45 && head[2] === 0xDF && head[3] === 0xA3) return probeWebm(blob, anyColor); if (!/ftyp|moov|mdat|wide|free/.test(tp)) return null;
    const { f, ready } = await mp4OpenV(blob), vt = ready && ready.videoTracks && ready.videoTracks[0]; if (!vt) return null;
    const trak = f.getTrackById(vt.id), entry = trak.mdia.minf.stbl.stsd.entries[0], sh = elstShift(trak, ready); if (sh == null) return null;
    if (hdrOf(entry) && !anyColor) return null;
    const box = entry.avcC || entry.hvcC || entry.vpcC || entry.av1C; let desc; if (box && !entry.vpcC) { const st = new DataStream(undefined, 0, DataStream.BIG_ENDIAN); box.write(st); desc = new Uint8Array(st.buffer.slice(8, st.position || undefined)); }
    const M = (trak.tkhd && trak.tkhd.matrix) || [65536, 0, 0, 0, 65536], a = M[0], b = M[1]; const rot = a > 0 ? 0 : b > 0 ? 90 : b < 0 ? 270 : 180;
    const S = trak.samples.map(q => ({ o: q.offset, z: q.size, t: q.cts / q.timescale - sh, key: !!q.is_sync })); if (!S.length || !S[0].key) return null;
    const cfg = { codec: vt.codec, codedWidth: vt.video.width, codedHeight: vt.video.height }; if (desc) cfg.description = desc;
    try { if (!(await VideoDecoder.isConfigSupported(cfg)).supported) return null; } catch (e) { return null; }
    return { cfg, S, rot, hdr: hdrOf(entry) };
  }
  /* 12/18 팀장님 「WebM(화면 녹화 등) 원본도 빠르게」: WebM(마트로스카)을 직접 풀어 장면 목록(파일 속 자리·크기·시각·키 장면)을 만들고, MP4처럼 한 장씩 해독기(WebCodecs)로 — 저장·훑어보기가 몇 배 빨라짐.
     크기 모름(녹화 중 저장된 파일)·SimpleBlock·BlockGroup 모두. 읽기는 장면 머리만 512KB씩 (몇 GB도 금방). 지원: VP8·VP9·AV1·H.264. 화질은 원본 그대로(같은 해독), 색은 frames()를 쓰는 곳의 sameLook이 다시 확인 */
  async function probeWebm(blob, anyColor) {
    const N = blob.size; let wb = null, wo = 0;
    const at = async (p, n) => { if (!wb || p < wo || p + n > wo + wb.length) { wo = p; wb = new Uint8Array(await blob.slice(p, Math.min(N, p + Math.max(n, 512 << 10))).arrayBuffer()); } return p - wo; };
    const vint = (b, i, id) => { const x = b[i]; if (x === undefined) return null; let l = 1, m = 0x80; while (l <= 8 && !(x & m)) { l++; m >>= 1; } if (l > 8 || i + l > b.length) return null; let v = id ? x : x & (m - 1), all = (x & (m - 1)) === m - 1; for (let k = 1; k < l; k++) { v = v * 256 + b[i + k]; if (b[i + k] !== 255) all = false; } return { v, l, unk: !id && all }; };
    const uint = (b, i, n) => { let v = 0; for (let k = 0; k < n; k++) v = v * 256 + b[i + k]; return v; };
    const MASTER = new Set([0x18538067, 0x1549A966, 0x1654AE6B, 0xAE, 0xE0, 0x55B0, 0x1F43B675, 0xA0]);
    const T = []; let scale = 1e6, ctc = 0, vtn = 0, grp = null, grpEnd = -1; const S = []; let pos = 0, guard = 0;
    while (pos < N && guard++ < 5e7) {
      let i = await at(pos, 16); const id = vint(wb, i, true); if (!id) break; const sz = vint(wb, i + id.l, false); if (!sz) break;
      const d = pos + id.l + sz.l, end = sz.unk ? N : d + sz.v, ID = id.v;
      if (grp && pos >= grpEnd) grp = null;
      if (MASTER.has(ID)) { if (ID === 0xAE) T.push({ num: 0, type: 0, codec: '', w: 0, h: 0, tr: 0 }); if (ID === 0xA0) { grp = null; grpEnd = end; } if (ID === 0x1F43B675 && !vtn) { const v = T.find(t => t.type === 1); if (!v) return null; vtn = v.num; } pos = d; continue; }
      if (sz.unk) break;
      const tr = T[T.length - 1], small = sz.v <= 4096;
      if (small && [0x2AD7B1, 0xD7, 0x83, 0x86, 0x63A2, 0xB0, 0xBA, 0x55BA, 0x55B1, 0x55B9, 0x55BB, 0xE7].includes(ID)) { i = await at(d, sz.v); const n = sz.v;
        if (ID === 0x2AD7B1) scale = uint(wb, i, n) || 1e6; else if (ID === 0xE7) ctc = uint(wb, i, n);
        else if (tr) { if (ID === 0xD7) tr.num = uint(wb, i, n); else if (ID === 0x83) tr.type = uint(wb, i, n); else if (ID === 0x86) tr.codec = String.fromCharCode(...wb.subarray(i, i + n)).replace(/\0+$/, ''); else if (ID === 0x63A2) tr.cp = wb.slice(i, i + n); else if (ID === 0xB0) tr.w = uint(wb, i, n); else if (ID === 0xBA) tr.h = uint(wb, i, n); else if (ID === 0x55BA) tr.tr = uint(wb, i, n); else if (ID === 0x55B1) tr.mx = uint(wb, i, n); else if (ID === 0x55B9) tr.rg = uint(wb, i, n); else if (ID === 0x55BB) tr.pr = uint(wb, i, n); } }
      else if ((ID === 0xA3 || ID === 0xA1) && vtn) { i = await at(d, 16); const tn = vint(wb, i, false); if (tn && tn.v === vtn) { const rel = (wb[i + tn.l] << 8 | wb[i + tn.l + 1]) << 16 >> 16, fl = wb[i + tn.l + 2], h = tn.l + 3; if (fl & 0x06) return null;  /* 겹친(lacing) 영상은 드묾 — 예전 방식 */
          const sm = { o: d + h, z: sz.v - h, t: (ctc + rel) * scale / 1e9, key: ID === 0xA3 ? !!(fl & 0x80) : true }; S.push(sm); if (ID === 0xA1) grp = sm; } }
      else if (ID === 0xFB && grp) grp.key = false;  /* 앞 장을 참조하는 장 */
      pos = end;
    }
    const v = T.find(t => t.type === 1); if (!v || !S.length || !S[0].key) return null;
    const hdr = [16, 18].includes(v.tr); if (hdr && !anyColor) return null;
    let codec = null, description;
    if (v.codec === 'V_VP8') codec = 'vp8';
    else if (v.codec === 'V_VP9') { const i = await at(S[0].o, 2), b = wb[i], p = ((b >> 5) & 1) | (((b >> 4) & 1) << 1); codec = `vp09.0${p}.10.${p >= 2 ? '10' : '08'}`; }
    else if (v.codec === 'V_AV1') { const c = v.cp; if (c && c.length >= 4) { const pr = c[1] >> 5, lv = c[1] & 31, tier = c[2] >> 7, hb = (c[2] >> 6) & 1, tw = (c[2] >> 5) & 1; codec = `av01.${pr}.${String(lv).padStart(2, '0')}${tier ? 'H' : 'M'}.${hb ? (tw ? '12' : '10') : '08'}`; } else codec = 'av01.0.08M.08'; }
    else if (v.codec === 'V_MPEG4/ISO/AVC' && v.cp && v.cp.length > 4) { codec = 'avc1.' + [1, 2, 3].map(k => v.cp[k].toString(16).padStart(2, '0')).join(''); description = v.cp; }
    if (!codec || !v.w || !v.h) return null;
    const cfg = { codec, codedWidth: v.w, codedHeight: v.h }; if (description) cfg.description = description;
    /* 색 정보(행렬·범위)를 브라우저 화면과 똑같이 — 화면 녹화 WebM은 「전체 범위」라 이걸 안 주면 색이 조금 진해짐 */
    const MX = { 1: 'bt709', 5: 'bt470bg', 6: 'smpte170m', 9: 'bt2020-ncl' }, PR = { 1: 'bt709', 5: 'bt470bg', 6: 'smpte170m', 9: 'bt2020' }, TR = { 1: 'bt709', 6: 'smpte170m', 13: 'iec61966-2-1', 16: 'pq', 18: 'hlg' };
    const cs = { matrix: MX[v.mx] || 'bt709', primaries: PR[v.pr] || 'bt709', transfer: TR[v.tr] || 'bt709', fullRange: v.rg === 2 };
    try { if (!(await VideoDecoder.isConfigSupported(cfg)).supported) return null; } catch (e) { return null; }
    return { cfg, S, rot: 0, hdr, cs, webm: true };
  }
  const tick = (() => { const ch = new MessageChannel(), q = []; ch.port1.onmessage = () => { const f = q.shift(); if (f) f(); }; return () => new Promise(r => { q.push(r); ch.port2.postMessage(0); }); })();
  async function frames(blob, anyColor, o) {
    { const vc = await vcodec(blob); if (vc && vc.prores) return vc.ok ? proresFrames(blob, o) : null; }
    const info = await probeVideo(blob, anyColor); if (!info) return null; const { cfg, S, rot } = info;
    let dec = null, i = 0, out = [], err = null, tgt = 0, last = -1, ended = false, buf = null, bo = 0;
    const drop = () => { while (out.length > 1 && out[1].timestamp <= tgt) out.shift().close(); };
    const stop = () => { if (dec && dec.state !== 'closed') { try { dec.close(); } catch (e) {} } dec = null; out.forEach(f => f.close()); out = []; };
    const keyAt = t => { let k = 0; for (let j = 0; j < S.length; j++) if (S[j].key && S[j].t <= t + 1e-4) k = j; return k; };
    function open(t) { stop(); err = null; ended = false; i = keyAt(t); const me = dec = new VideoDecoder({ output: f => { if (dec !== me) { f.close(); return; } out.push(f); drop(); wake(); }, error: e => { if (dec === me) err = e; wake(); } }); try { dec.addEventListener('dequeue', wake); } catch (e) {} dec.configure(cfg); }
    let wk = null; const wake = () => { if (wk) { const r = wk; wk = null; r(); } }, nap = () => new Promise(r => { wk = r; setTimeout(() => { if (wk === r) { wk = null; r(); } }, 12); });  /* 해독기 신호(그림 나옴·줄 빔)까지 잠 */
    /* WebM: 해독기가 파일의 색 정보(전체 범위 등)를 무시하면 같은 그림 데이터에 올바른 색 정보를 붙인 그림으로 (화질 그대로, 색만 브라우저 화면과 같게) */
    const WR = new Map(), same = (a, b) => a.matrix === b.matrix && !!a.fullRange === !!b.fullRange && a.primaries === b.primaries && a.transfer === b.transfer;
    async function fix(f) {
      WR.forEach((w, k) => { if (!out.includes(k)) { w.close(); WR.delete(k); } });
      if (!f || !f.format || same(f.colorSpace || {}, info.cs)) return f; const had = WR.get(f); if (had) return had;
      const b = new Uint8Array(f.allocationSize()), layout = await f.copyTo(b); if (!out.includes(f)) return f;
      const w = new VideoFrame(b, { format: f.format, codedWidth: f.codedWidth, codedHeight: f.codedHeight, visibleRect: f.visibleRect, displayWidth: f.displayWidth, displayHeight: f.displayHeight, timestamp: f.timestamp, duration: f.duration || undefined, layout, colorSpace: info.cs });
      WR.set(f, w); return w;
    }
    async function bytes(s) { if (!buf || s.o < bo || s.o + s.z > bo + buf.length) { bo = s.o; buf = new Uint8Array(await blob.slice(bo, bo + Math.max(s.z, 4 << 20)).arrayBuffer()); } return buf.subarray(s.o - bo, s.o - bo + s.z); }
    return { rot, hdr: info.hdr, webm: !!info.webm, pts: S.map(s => s.t).sort((a, b) => a - b), async at(t) {
      const jump = dec && t > last + 1 && (() => { const k = keyAt(t); return k > i; })();
      tgt = Math.round((t + 0.005) * 1e6); if (!dec || t < last - 0.001 || jump) open(t); last = t; drop();
      const t0 = performance.now();
      while (!(out.length > 1 || (out.length && (ended || out[0].timestamp > tgt)))) {
        if (err) throw err; if (ended && !out.length) throw new Error('그림 없음'); if (performance.now() - t0 > 15000) throw new Error('푸는 데 너무 오래 걸림');
        if (i < S.length && dec.decodeQueueSize < 6) { const s = S[i++]; dec.decode(new EncodedVideoChunk({ type: s.key ? 'key' : 'delta', timestamp: Math.round(s.t * 1e6), data: await bytes(s) })); if (dec.decodeQueueSize >= 4) await tick(); }
        else if (i >= S.length && !ended) { await dec.flush(); ended = true; }
        else await nap();
      }
      return info.cs ? await fix(out[0]) : out[0];
    }, pair: () => [out[0] || null, out[1] || null].map(f => (f && WR.get(f)) || f), close: () => { stop(); WR.forEach(w => w.close()); WR.clear(); } };
  }
  /* ---------- 훑어보기용: 마우스 둘레의 장면을 미리 풀어 작은 그림으로 기억 (12/15 팀장님 「훑을 때 뚝뚝 끊김」) ----------
     동영상은 첫 장(키 프레임)부터 차례로만 풀 수 있어서, 움직일 때마다 <video>를 감으면 매번 수십 장을 다시 풀어야 했음.
     여기서는 키 프레임 묶음(휴대폰은 보통 1초)을 통째로 풀어 두고, 마우스가 그 안에서 움직이는 동안은 기억해 둔 그림을 바로 씀.
     want(t) 지금 자리 · near(t) 가장 가까운 그림 { bm, t, gap, ok } · busy · close */
  async function skimmer(blob, onFrame, o) {
    const info = await probeVideo(blob, true); if (!info || info.webm) return null; const { cfg, S, rot } = info;  /* WebM은 훑어보기·거꾸로 재생에서 예전 방식 그대로(색 보정은 frames에만) */
    const G = []; S.forEach((q, i) => { if (q.key) { if (G.length) G[G.length - 1].b = i; G.push({ i: G.length, a: i, b: S.length, t0: q.t, f: [], full: false }); } }); const PT = S.map(q => q.t).sort((a, b) => a - b), END = PT[PT.length - 1];
    G.forEach((g, i) => { g.t1 = i + 1 < G.length ? G[i + 1].t0 : Infinity; g.len = Math.min(END, g.t1) - g.t0; g.long = g.len > 3; g.e = g.b; const N = G[i + 1]; if (N) for (let j = N.a + 1; j < N.b && j < N.a + 9; j++) if (S[j].t < N.t0 - 1e-4) g.e = j + 1; });  /* e: 다음 키 프레임 뒤에 저장됐지만 그보다 앞에 나오는 장(아이폰 HEVC)까지 */
    const cw = cfg.codedWidth, ch = cfg.codedHeight, k = Math.min(1, ((o && o.max && (navigator.deviceMemory || 8) > 4 && o.max) || 800) / Math.max(cw, ch)), w0 = Math.max(2, Math.round(cw * k)), h0 = Math.max(2, Math.round(ch * k)), W = rot % 180 ? h0 : w0, H = rot % 180 ? w0 : h0, SZ = W * H * 4, MAX = Math.max(40, Math.floor(((navigator.deviceMemory || 8) <= 4 ? 90 : (o && o.mem) || 200) * 1048576 / SZ));
    const cv = new OffscreenCanvas(W, H), cx = cv.getContext('2d'), STEP = 1 / 32, WIN = 2.5; cx.imageSmoothingQuality = 'medium';
    let dec = null, err = null, run = false, shut = false, held = null, want = S[0].t, dir = 1, sp = 0, lastAt = 0, n = 0, cur = null, buf = null, bo = 0, outs = 0;
    const gAt = t => { let a = 0, b = G.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (G[m].t0 <= t + 0.004) a = m; else b = m - 1; } return G[a]; };
    const inG = (g, t) => { let r = null; for (const q of g.f) { if (q.t <= t + 0.006) r = q; else break; } return r; };
    const due = t => { let a = 0, b = PT.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (PT[m] <= t + 0.006) a = m; else b = m - 1; } return PT[a]; };  /* 그 시각에 보여야 할 장 */
    const exact = t => { const g = gAt(t), q = inG(g, t); return q && (g.full || q.t >= due(t) - STEP) ? q : null; };
    function near(t) {
      const g = gAt(t), e = exact(t); if (e) return { bm: e.bm, t: e.t, gap: Math.max(0, t - e.t), ok: true }; let r = null, d = 1e9; const tk = q => { const z = Math.abs(q.t - t); if (z < d) { d = z; r = q; } };
      for (let o = 0; o < G.length; o++) { const A = G[g.i - o], B = o && G[g.i + o]; if (A) A.f.forEach(tk); if (B) B.f.forEach(tk); if (r || o > 400) { const C = G[g.i + o + 1]; if (C && C.f.length) tk(C.f[0]); break; } } return r && { bm: r.bm, t: r.t, gap: d, ok: false };
    }
    function put(f) {
      const t = f.timestamp / 1e6, g = gAt(t); outs++; let p = g.f.length; while (p && g.f[p - 1].t > t + 0.002) p--; const L = g.f[p - 1], R = g.f[p], first = Math.abs(t - g.t0) < 0.02;
      /* 60장짜리는 하나 걸러, 묶음이 긴 영상(화면 녹화 등)은 마우스 둘레만 촘촘히·나머지는 듬성듬성 */
      const far = g.long && Math.abs(t - want) > WIN && !first, gap = far ? 0.5 : STEP * 0.8; if (L && t - L.t < gap || R && R.t - t < (far ? gap : 0.004)) { f.close(); return; }
      if (rot) { cx.setTransform(1, 0, 0, 1, W / 2, H / 2); cx.rotate(rot * Math.PI / 180); cx.drawImage(f, -w0 / 2, -h0 / 2, w0, h0); } else cx.drawImage(f, 0, 0, W, H); f.close(); g.f.splice(p, 0, { t, bm: cv.transferToImageBitmap() }); n++; if (n > MAX) trim(); if (onFrame) onFrame(t);
    }
    /* 남길 순서: 지금 묶음 → 가는 쪽 하나·둘 → 지나온 쪽 하나 → … (차례를 정해 두어야 지웠다가 다시 푸는 일이 되풀이되지 않음) */
    const rank = g => { const d = (g.i - gAt(want).i) * dir; return d >= 0 ? (d < 3 ? d : d * 2 - 1) : -d * 2 + 1; };
    const need = g => Math.min(g.b - g.a, Math.ceil(g.len / STEP) + 2);
    function trim() {  /* 나중 차례 묶음부터 비움 */
      const L = G.filter(g => g.f.length).sort((a, b) => rank(b) - rank(a)); for (const g of L) { if (n <= MAX * 0.85) break; if (g === gAt(want)) { const far = q => { const d = (q.t - want) * dir; return d >= 0 ? d : -d * 2.5; }, D = g.f.slice().sort((a, b) => far(b) - far(a)).slice(0, Math.max(0, Math.ceil(n - MAX * 0.85))); if (D.length) { const X = new Set(D); D.forEach(q => q.bm.close()); n -= D.length; g.f = g.f.filter(q => !X.has(q)); g.full = false; } continue; }  /* 지나온 쪽부터 */ g.f.forEach(q => q.bm.close()); n -= g.f.length; g.f = []; g.full = false; }
    }
    function fresh() { held = null; if (dec && dec.state !== 'closed') { dec.reset(); dec.configure(cfg); return; } err = null; const me = dec = new VideoDecoder({ output: f => { if (dec !== me || shut) f.close(); else put(f); }, error: e => { if (dec === me) err = e; } }); dec.configure(cfg); }
    async function bytes(s, ahead) { if (!buf || s.o < bo || s.o + s.z > bo + buf.length) { bo = s.o; buf = new Uint8Array(await blob.slice(bo, bo + Math.max(s.z, ahead)).arrayBuffer()); } return buf.subarray(s.o - bo, s.o - bo + s.z); }
    const chunk = async (s, ahead) => new EncodedVideoChunk({ type: s.key ? 'key' : 'delta', timestamp: Math.round(s.t * 1e6), data: await bytes(s, ahead) });
    /* 묶음 하나 풀기. 푸는 중에 마우스가 다른 묶음으로 가면 그만둠 */
    /* 같은 자리를 세 번 풀어도 안 나올 때만 그만둠(푸는 사이 마우스가 옮겨 간 것은 세지 않음) */
    const miss = g => { if (Math.abs(want - g.bw) < 0.02) g.bad++; else { g.bad = 1; g.bw = want; } }, stuck = g => g.err > 2 || (g.bad > 2 && Math.abs(want - g.bw) < 0.02);
    async function doG(g, main) {
      cur = g; let i = g.a; if (held && held.g === g && main !== false && S[held.i].t > want - 0.5 && (exact(want) || S[held.i].t <= want + 0.01)) i = held.i;  /* 긴 묶음: 풀던 자리에서 이어서 */
      else {
        if (!g.f.length && g.b - g.a > 1) { fresh(); dec.decode(await chunk(S[g.a], 0)); await dec.flush(); if (err) throw err; if (gAt(want) !== g && !exact(want)) return; }  /* 첫 장부터 바로 — 빨리 훑을 때는 이것만으로 따라감 */
        fresh();
      }
      held = null; const last = S[g.e - 1];
      for (; i < g.e; i++) {
        if (S[i].t < g.t0 - 1e-4) continue;  /* 앞 묶음 없이는 풀 수 없는 장 */
        while (dec.decodeQueueSize >= 5) { await tick(); if (err || shut) break; } if (err) throw err; if (shut) return; const w9 = gAt(want); if (w9 !== g && !exact(want) && !(w9.i === g.i + 1 && g.e - i < 8)) return;  /* 그만 */
        if (g.long && S[i].t > (w9 === g ? Math.max(want, g.t0) : g.t0) + WIN) {  /* 묶음이 길면 마우스 조금 뒤까지만 — 해독기를 그대로 두었다가 이어서 */
          for (let k = 0; k < 60 && w9 === g && !exact(want) && !err; k++) await new Promise(r => setTimeout(r, 4)); if (err) throw err; held = { g, i }; if (gAt(want) === g && !exact(want)) miss(g); return; }
        dec.decode(await chunk(S[i], Math.min(4 << 20, Math.max(S[i].z, last.o + last.z - S[i].o))));
      }
      await dec.flush(); if (err) throw err; if (!g.long) g.full = true; if (gAt(want) === g && !exact(want)) miss(g);
    }
    function next() {
      const g = gAt(want); if (!exact(want) && !g.full && !stuck(g)) return [g, true]; if (sp > 4) return null;  /* 아주 빨리 지나갈 때는 미리 풀지 않음 */
      if (held && held.g === g && dir > 0 && S[held.i].t < want + WIN - 0.6 && exact(Math.min(S[held.i].t - 0.3, want + 0.5))) return [g, true];
      let room = MAX * 0.85; for (const q of [g, G[g.i + dir], G[g.i + 2 * dir], G[g.i - dir]]) {
        if (!q) continue; room -= q.long ? Math.min(need(q), WIN / STEP) : need(q); if (q !== g && room < 0) break; if (q.full || q.err > 2) continue; if (!q.long) return [q, false];
        if (q !== g && dir > 0 && q.i === g.i + 1 && q.t0 - want < 1.5 && q.f.length < Math.min(need(q), 20)) return [q, false]; }
      return null;
    }
    async function loop() { if (run || shut) return; run = true; let bad = 0; try { for (let q; !shut && (q = next());) { try { await doG(q[0], q[1]); bad = 0; } catch (e) { if (shut) break; if (++bad > 2) { api.bad = true; break; } q[0].err = (q[0].err || 0) + 1; err = null; try { if (dec && dec.state !== 'closed') dec.close(); } catch (e2) {} dec = null; } } } finally { run = false; cur = null; } }
    /* t 바로 앞 그림과 그다음 그림 — 거꾸로 재생·사이 그림 그리기용. 아직이면 가까운 한 장 */
    const pair = t => { const r = near(t); if (!r || r.gap > 0.5) return null; const w = q => q && { timestamp: Math.round(q.t * 1e6), bm: q.bm }; if (!r.ok) return [w(r), null]; const g = gAt(t), i = g.f.findIndex(q => q.bm === r.bm), N = i >= 0 ? g.f[i + 1] || (G[g.i + 1] && G[g.i + 1].f[0]) : null; return [w(r), N && N.t - r.t < 0.15 ? w(N) : null]; };
    const api = { W, H, bad: false, near, pair, get busy() { return run; }, get n() { return n; }, get outs() { return outs; },
      want(t, d) { const now = performance.now(), dt = (now - lastAt) / 1000; if (Math.abs(t - want) > 1e-4) { if (dt < 0.4 && dt > 0) sp = sp * 0.7 + Math.abs(t - want) / Math.max(0.004, dt) * 0.3; else sp = 0; dir = t > want || want - t > 1.5 ? 1 : -1;  /* 멀리 건너뛰어 왔으면 앞으로 간다고 봄 */ lastAt = now; want = t; } else if (dt > 0.15) sp = 0; if (d) dir = d; if (!run) loop(); },
      close() { shut = true; try { if (dec && dec.state !== 'closed') dec.close(); } catch (e) {} dec = null; G.forEach(g => { g.f.forEach(q => q.bm.close()); g.f = []; }); n = 0; buf = null; } };
    return api;
  }
  return { skimmer, probe, isHDR, vcodec, reader, bufferReader, peaks, OUT, stretch, loudMeter, frames, tick };
})();
