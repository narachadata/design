// 영상 만들기 — 디자인의 쪽을 장면으로: 요소 애니메이션(나타나기·사라지기·계속 움직이기·글자 효과)·넘김 효과·카메라·배경 음악 → MP4
// 캡컷(CapCut)의 편집 방식을 참고. 그리기: 쪽마다 '고정 요소 묶음'과 '움직이는 요소'를 층(캔버스)으로 한 번만 그려 두고
// (움직이는 층은 요소 상자 크기로 잘라 둠) 매 프레임 층을 변형해 겹쳐 그림. 무작위 효과는 시각으로 정해 미리보기와 저장본이 같음.
window.NC = window.NC || {};
NC.video = (function () {
  const ANIMS = [['none', '없음'], ['fade', '나타나기'], ['rise', '떠오르기'], ['drop', '내려오기'], ['left', '왼쪽에서'], ['right', '오른쪽에서'], ['zoom', '커지며'], ['zoomout', '작아지며'], ['pop', '톡 튀어나오기'], ['bounce', '통통 튀며'], ['spin', '돌며 나타나기'], ['flip', '뒤집으며'], ['blur', '흐릿하게'], ['wipe', '펼치기'], ['slam', '쾅 내려찍기'], ['thud', '꽝! 구름 피어오르기'], ['punch', '줌 펀치'], ['stretch', '쫀득 늘어나기'], ['swipe', '휙 들어오기'], ['mask', '가림막에서 올라오기'], ['glitch', '지지직'], ['flash', '번쩍'], ['roll', '굴러오기'], ['tilt', '기울며 들어오기']];
  const TEXT_ANIMS = [['type', '타자기'], ['char', '한 글자씩'], ['word', '단어씩'], ['line', '한 줄씩'], ['wordpop', '단어씩 톡 (숏츠 자막)'], ['wordslam', '단어씩 쾅'], ['wordthud', '단어씩 꽝! 구름'], ['charthud', '한 글자씩 꽝! 구름'], ['charpop', '한 글자씩 톡'], ['charup', '한 글자씩 올라오기']];
  const OUTS = [['none', '없음'], ['fade', '사라지기'], ['rise', '위로 사라지기'], ['drop', '아래로 사라지기'], ['left', '왼쪽으로'], ['right', '오른쪽으로'], ['zoom', '작아지며'], ['zoomout', '커지며 사라지기'], ['spin', '돌며 사라지기'], ['blur', '흐릿하게'], ['wipe', '걷어 내기'], ['pop', '톡 작아지며'], ['punch', '펑 커지며'], ['swipe', '휙 나가기'], ['mask', '아래로 숨기'], ['glitch', '지지직 사라지기'], ['flash', '번쩍 사라지기']];
  const LOOPS = [['none', '없음'], ['pulse', '두근두근'], ['float', '둥실둥실'], ['swing', '흔들흔들'], ['shake', '부르르'], ['blink', '깜빡깜빡'], ['spin', '빙글빙글'], ['beat', '쿵쿵'], ['wiggle', '꿈틀꿈틀'], ['jelly', '말랑말랑'], ['bob', '통통'], ['tilt', '갸웃갸웃'], ['glow', '반짝반짝']];
  const KBS = [['none', '없음'], ['in', '천천히 다가가기'], ['out', '천천히 물러나기'], ['left', '왼쪽으로 흐르기'], ['right', '오른쪽으로 흐르기'], ['up', '위로 흐르기'], ['down', '아래로 흐르기']];
  const CAMS = [['none', '없음'], ['in', '천천히 다가가기'], ['out', '천천히 물러나기'], ['left', '왼쪽으로 흐르기'], ['right', '오른쪽으로 흐르기']];
  const TRANS = [['soft', '부드럽게 넘김'], ['fade', '겹치며 바뀜'], ['slide', '옆으로 밀기'], ['bounce', '밀고 튕기기'], ['up', '위로 밀기'], ['zoom', '다가오며'], ['pullin', '당겨 들어가기'], ['pullout', '물러나기'], ['whip', '휙 넘기기'], ['spin', '빙글 돌며'], ['blur', '흐려지며 바뀜'], ['flash', '번쩍'], ['black', '검게 넘김'], ['iris', '원으로 열기'], ['wipe', '닦아내기'], ['blinds', '블라인드'], ['glitch', '지지직'], ['shake', '흔들며 바뀜'], ['none', '바로 바뀜'],
    ['cover', '덮으며 들어오기'], ['split', '가운데 갈라짐'], ['page', '책장 넘기기'], ['peel', '모서리 넘기기'], ['flip', '뒤집기'], ['cube', '상자 돌리기'], ['doors', '문 열기'], ['clock', '시계 닦기'], ['checker', '바둑판'], ['heart', '하트로 열기'], ['star', '별로 열기'], ['leak', '빛 번짐'], ['mosaic', '모자이크'], ['wave', '물결'],
    /* 강렬·화려 (12/15 팀장님 「조금 더 화려하고 강력한 넘김 효과」) */
    ['slam', '쾅 내려찍기'], ['shock', '충격파'], ['shatter', '유리 깨짐'], ['bolt', '번개 가르기'], ['slash', '칼날 베기'], ['warp', '워프 (빛의 속도)'], ['vortex', '회오리'], ['rgb', '색 갈라짐 줌'], ['burn', '불타오르기'], ['stripes', '색띠 휩쓸기'], ['tiles', '타일 뒤집기'], ['brush', '먹붓 휩쓸기']];
  // 고르는 창의 묶음 (프리미어·파이널컷 분류를 쉬운 말로). 'up'은 예전 문서용 — 이제 '옆으로 밀기 ↑'
  const TRANS_CATS = [['basic', '기본', ['soft', 'fade', 'black', 'flash', 'none']], ['power', '강렬·화려', ['slam', 'shock', 'shatter', 'bolt', 'slash', 'warp', 'vortex', 'rgb', 'burn', 'stripes', 'tiles', 'brush']], ['push', '밀기', ['slide', 'bounce', 'cover', 'whip', 'split']], ['move', '확대·회전', ['zoom', 'pullin', 'pullout', 'spin', 'blur']], ['shape', '닦기·모양', ['wipe', 'iris', 'clock', 'blinds', 'checker', 'heart', 'star']], ['paper', '종이·입체', ['page', 'peel', 'flip', 'cube', 'doors']], ['fx', '효과', ['leak', 'mosaic', 'wave', 'glitch', 'shake']]];
  // 방향을 고를 수 있는 넘김: l = 다음 장면이 오른쪽에서(왼쪽으로 감), r = 왼쪽에서, u = 아래에서 위로, d = 위에서 아래로
  const TRANS_DIRS = { slide: 'lrud', bounce: 'lrud', cover: 'lrud', whip: 'lrud', wipe: 'lrud', page: 'lr', peel: 'lr', cube: 'lr', stripes: 'lr', brush: 'lr' };
  const TRANS_NOTE = { slam: '제목·하이라이트 앞에', shock: '격파·발차기 순간에', shatter: '송판 격파와 잘 어울려요', bolt: '한 번 번쩍여요 — 대결·결승 앞에', slash: '빠른 컷 사이에', warp: '장소·시간이 바뀔 때', vortex: '돌려차기와 잘 어울려요', rgb: '음악 박자에 맞춰', burn: '열정·훈련 장면에', stripes: '대회·홍보 영상에', tiles: '사진이 많은 영상에', brush: '품새·전통 느낌에', flash: '화면이 밝게 번쩍여요 — 자주 쓰지 마세요', glitch: '깜빡임이 있어요 — 자주 쓰지 마세요', heart: '가끔 쓰기 좋아요', star: '가끔 쓰기 좋아요', cube: '가끔 쓰기 좋아요', peel: '가끔 쓰기 좋아요' };
  const TRANS_MIX = ['soft', 'fade', 'slide', 'cover', 'zoom', 'wipe', 'page', 'iris'];  // 골고루 섞기: 무난한 것만
  const TRANS_MIX2 = ['slam', 'shock', 'shatter', 'slash', 'warp', 'vortex', 'rgb', 'burn', 'stripes', 'tiles', 'brush'];  // 강하게 섞기
  const DEF = { dur: 5, trans: 'soft', turn: 0.8, loop: false, q: '1080', fps: 30 };
  const ease = t => 1 - Math.pow(1 - t, 3);
  const back = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const bounceOut = t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; };
  const io = p => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const expoIO = p => p === 0 ? 0 : p === 1 ? 1 : p < 0.5 ? Math.pow(2, 20 * p - 10) / 2 : (2 - Math.pow(2, -20 * p + 10)) / 2;
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const rnd = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }; // 시각으로 정하는 난수(같은 결과)
  const has = (o) => !!(o && o.t && o.t !== 'none');
  const hasAnim = el => has(el.anim);
  const moves = el => el.type === 'video' || has(el.anim) || has(el.animOut) || has(el.animLoop) || has(el.kb) || !!el.mv || lay9(el);
  /* 색 바퀴·곡선·마스크·키프레임(vgrade.js)이 걸린 요소는 따로 한 층으로 */
  function lay9(el) { return !!(el && (el.mk || el.kf || el.tf || el.fx || el.cp) && (el.type === 'image' || el.type === 'video') && NC.grade && NC.grade.layer(el)); }

  // 출력 크기: 짧은 변 1080(또는 720·2160), 긴 변은 1920(1280·3840)까지. 짝수로(H.264 규칙)
  function outSize(w, h, q) {
    const S = { '360': 360, '540': 540, '720': 720, '2160': 2160 }[q] || 1080, L = S * 16 / 9;
    let W, H; if (w >= h) { H = S; W = S * w / h; if (W > L) { W = L; H = L * h / w; } } else { W = S; H = S * h / w; if (H > L) { H = L; W = L * w / h; } }
    W = Math.round(W / 2) * 2; H = Math.round(H / 2) * 2; return { W, H };
  }

  // 장면 만들기. o = { doc, pages:[{pg, i}], W, H, renderLayers([{pg, sets:[{els, withBg, crop, measure}]}], dpi, onProgress, cancelled) → Promise<canvas[][]> }
  async function build(o) {
    const tm = timing(o.doc, o.pages), V = Object.assign({}, DEF, o.doc.video || {}), dpi = o.W / (o.doc.w / 25.4), kx = o.W / o.doc.w, ky = o.H / o.doc.h, W = o.W, H = o.H;
    const boxOf = e => { const a = (e.rot || 0) * Math.PI / 180, c = Math.abs(Math.cos(a)), s2 = Math.abs(Math.sin(a)), w = e.w * c + e.h * s2, h = e.w * s2 + e.h * c; return { x: e.x + e.w / 2 - w / 2, y: e.y + e.h / 2 - h / 2, w, h }; };
    const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    const key = e => (e.group || e.id) + '|' + JSON.stringify([e.anim && e.anim.t, e.animOut && e.animOut.t, e.animLoop && e.animLoop.t, e.kb && e.kb.t].concat(e.mv ? [e.mv] : [], lay9(e) ? [e.id] : []));
    const pad = Math.round(Math.max(W, H) * 0.02), bare9 = e => { const q = Object.assign({}, e); ['fx', 'mk', 'kf', 'tf', 'ko'].forEach(k => delete q[k]); return q; };  /* 색·마스크는 그릴 때마다 입힘 */
    // 1) 쪽마다 층 나누기: 움직이는 요소는 (같은 묶음·같은 설정끼리) 한 층씩, 고정 요소는 맨 아래 한 층.
    //    움직이는 요소 위에 겹쳐 있던 고정 요소는 위쪽 층으로 올려 가려지지 않게 → 층 수 = 움직임 수 + 2 이하
    const plans = o.pages.map(({ pg }) => {
      const els = pg.els.filter(e => !e.hidden), base = [], top = [], movers = [];
      els.forEach(el => {
        if (moves(el)) { const k2 = key(el), last = movers[movers.length - 1]; if (last && last.k === k2 && !isTextFx(el)) last.els.push(el); else movers.push({ k: k2, els: [el], el }); return; }
        const b = boxOf(el); (movers.some(m => m.els.some(m2 => hit(boxOf(m2), b))) ? top : base).push(el);
      });
      movers.forEach(m => { const bs = m.els.map(boxOf), x0 = Math.min(...bs.map(b => b.x)), y0 = Math.min(...bs.map(b => b.y)), x1 = Math.max(...bs.map(b => b.x + b.w)), y1 = Math.max(...bs.map(b => b.y + b.h)); m.box = { x: x0 * kx, y: y0 * ky, w: (x1 - x0) * kx, h: (y1 - y0) * ky }; m.crop = { x: Math.floor(m.box.x - pad), y: Math.floor(m.box.y - pad), w: Math.ceil(m.box.w + pad * 2), h: Math.ceil(m.box.h + pad * 2) }; });
      const sets = [{ els: base, withBg: true }].concat(movers.map(m => ({ els: m.els.length === 1 && m.el.type === 'image' && lay9(m.el) ? [bare9(m.el)] : m.els, crop: m.crop, measure: isTextFx(m.el) ? m.el.id : null, skip: m.el.type === 'video' })), top.length ? [{ els: top }] : []);
      return { pg, movers, top, sets };
    });
    // 2) 모든 층을 몇 번에 나눠 한꺼번에 그림 (글꼴을 매번 다시 읽지 않도록, 바뀌지 않은 층은 캐시)
    const cvsAll = await o.renderLayers(plans.map(p => ({ pg: p.pg, sets: p.sets })), dpi, o.onProgress, o.cancelled);
    if (!cvsAll) return null;
    const scenes = [];
    for (let pi = 0; pi < plans.length; pi++) { const P = plans[pi];
      const cvs = cvsAll[pi], pg = P.pg, layers = [{ cv: cvs[0], ox: 0, oy: 0 }];
      for (let mi = 0; mi < P.movers.length; mi++) { const m = P.movers[mi];
        const e = m.el, cv = cvs[mi + 1], c = m.crop;
        const L = { cv, ox: c.x, oy: c.y, box: m.box, cx: m.box.x + m.box.w / 2, cy: m.box.y + m.box.h / 2, anim: has(e.anim) ? e.anim : null, out: has(e.animOut) ? e.animOut : null, loop: has(e.animLoop) ? e.animLoop : null, kb: has(e.kb) ? e.kb : null, mv: e.mv || null, elId: e.id }; if (e.type === 'image' && m.els.length === 1 && lay9(e)) { L.el9 = e; L.kx = kx; }
        if (L.kb) { L.kbox = { x: e.x * kx, y: e.y * ky, w: e.w * kx, h: e.h * ky }; }
        if (cv && cv.__units) { L.units = cv.__units.map(u => Object.assign({}, u, { x: u.x - c.x, y: u.y - c.y })); L.lines = linesOf(L.units); }
        if (e.type === 'video') { L.video = { el: e, kx, sp: Math.max(0.1, Math.min(4, Number(e.speed || 1))), box: { x: e.x * kx, y: e.y * ky, w: e.w * kx, h: e.h * ky }, rad: Number(e.radius || 0) * kx, tin: Number(e.tin || 0), tout: Number(e.tout || e.dur || 0), loop: !!e.loop, rev: !!e.rev, spc: e.spc && Array.isArray(e.spc.k) && e.spc.k.length > 1 && !e.loop ? e.spc.k : null, d0: e.anim ? Number(e.anim.d || 0) : 0 }; if (o.cancelled && o.cancelled()) return null; L.vEl = o.videoEl ? await o.videoEl(e, pi, P.movers.slice(0, mi).filter(q => q.el.type === 'video' && q.el.src === e.src).length) : null; }
        layers.push(L);
      }
      if (P.top.length) layers.push({ cv: cvs[cvs.length - 1], ox: 0, oy: 0 });
      const tr = pg.vtrans || V.trans, turn = tm.list[pi].turn;
      scenes.push({ dur: tm.list[pi].dur, xt: tm.list[pi].xt, xo: tm.list[pi].xo, hi: 0, ho: 0, trans: tr, tdir: pg.vtrans ? (pg.vdir || '') : (V.tdir || ''), turn, layers, bg: pg.bg || '#ffffff', cam: typeof pg.vcam === 'string' ? (pg.vcam !== 'none' && pg.vcam ? { t: pg.vcam, a: Number(pg.vcamA || 0.06), p: pg.vcamP } : null) : (has(pg.vcam) ? Object.assign({}, pg.vcam, { p: pg.vcamP }) : null) });
    }
    halves(scenes); const videos = []; scenes.forEach(sc => sc.layers.forEach(L => { if (L.video) L.video.sc = sc; if (L.vEl) videos.push(L.vEl); }));
    return { scenes, videos, vid0: videos, W, H, loop: V.loop, total: tm.total, fi: Number(V.fadeIn || 0), fo: Number(V.fadeOut || 0) };
  }
  // 장면 시간표 (타임라인·미리보기·저장이 같은 규칙): pages=[{pg,i}] → [{pg,i,t0,dur,turn,trans}], total
  /* 길이 자유 (12/10 팀장님 「편집은 길이와 상관없이, 최종 길이는 렌더링할 때」 — doc.video.lenOpen): 길이를 정하지 않은(vdur 없는) 장면은 넣은 동영상 길이를 따르고,
     마지막 장면은 끝이 열려 있음(편집 중에는 넣은 것보다 늘 15초 넘게 여유 있게, 적어도 30초). 내보낼 때만 FIN으로 최종 길이를 정함: null 편집 중 · 'auto' 넣은 데까지 · 숫자 그 초까지 */
  let FIN = null;
  const setFin = v => { FIN = v == null || v === '' ? null : v; };
  const finalTotal = (doc, pages) => { const k = FIN; FIN = 'auto'; try { return timing(doc, pages).total; } finally { FIN = k; } };
  const sceneNeed = pg => { let v = 0, a = 0; (pg.els || []).forEach(el => { if (el.hidden) return; const d = has(el.anim) ? Number(el.anim.d || 0) : 0; if (el.type === 'video') v = Math.max(v, d + (Number(el.tout || el.dur || 0) - Number(el.tin || 0)) / Math.max(0.1, Number(el.speed || 1))); else if (has(el.anim)) a = Math.max(a, d + Number(el.anim.s || 0.8)); }); return { v, a }; };
  /* 소리·자막·오버레이 트랙에서 가장 늦게 끝나는 시각 (배경 음악은 길어서 빼고) */
  function trackEnd(doc) { let e = 0; (doc.tracks || []).forEach(tk => { if (tk.mute) return; (tk.items || []).forEach(it => { if (it.dis) return; let d = Number(it.dur || 0); if (!d) { const s0 = NC.media && NC.media.SOUNDS.find(q => 'b:' + q.id === it.ref); d = tk.type === 'audio' ? (s0 ? s0.dur : 1) : 3; } e = Math.max(e, Number(it.at || 0) + d); }); }); return e; }
  function timing(doc, pages) {
    const V = Object.assign({}, DEF, doc.video || {}); let t = 0, open = false; const r2 = x => Math.round(x * 100) / 100;
    const list = pages.map(({ pg, i }, k) => { const tr = pg.vtrans || V.trans, last = k === pages.length - 1, turn = tr === 'none' || (last && !V.loop) ? 0 : Number(pg.vturn || V.turn), fixed = Number(pg.vdur) > 0; let dur = Number(pg.vdur || V.dur);
      if (V.lenOpen && !fixed) { const q = sceneNeed(pg); dur = r2(q.v > 0.3 ? q.v : Math.max(Number(V.dur) || 5, q.a)); if (last) { const te = trackEnd(doc) - t; let fin = Math.max(q.v, te, 0); fin = fin > 0.3 ? Math.max(fin, q.a) : dur; open = true; dur = r2(FIN == null ? Math.max(30, fin + 15) : fin); } }
      { const gp = V.xover ? 0 : turn; if (last && typeof FIN === 'number' && FIN - t - gp >= 0.3) dur = r2(FIN - t - gp); }
      const gap = V.xover ? 0 : turn, r = { pg, i, t0: t, dur, turn: gap, xt: turn, xo: !!V.xover, trans: tr, free: !!(V.lenOpen && !fixed) }; t += dur + gap; return r; });
    /* 겹치는 넘김(12/10, 파이널컷처럼): 넘김은 자르는 자리를 가운데 두고 앞뒤 장면에 반씩 걸침 → 전체 길이가 그대로. turn=길이에 더해지는 시간(예전 방식만), xt=화면에서 넘어가는 시간 */
    if (V.xover) list.forEach((r, k) => { const nx = list[k + 1] || (V.loop && list.length > 1 ? list[0] : null); r.xt = nx ? r2(Math.min(r.xt, r.dur, nx.dur)) : 0; if (r.xt < 0.06) r.xt = 0; });
    /* 12/11 팀장님 「영상 길이는 처음부터 제한하지 말고 가져온 미디어 길이만큼 — 길이는 편집이 끝난 뒤에」: 편집하는 동안은 장면보다 긴 음악·소리·자막의 끝까지 시간표를 늘림 (내보낼 때 길이는 FIN이 정함) */
    const tail = FIN == null && NOTE.tail && !(V.loop && V.xover) ? r2(NOTE.tail(doc) || 0) : 0;
    return { list, total: typeof FIN === 'number' ? Math.min(FIN, t) : Math.max(t, tail), open };
  }
  const isThud = A => !!A && (A.t === 'thud' || A.t === 'wordthud' || A.t === 'charthud');
  const isTextFx = el => el.type === 'text' && el.anim && (el.anim.t === 'thud' || TEXT_ANIMS.some(t => t[0] === el.anim.t));
  function linesOf(units) { const L = []; units.forEach((u, i) => { const l = L[u.line] || (L[u.line] = { x0: Infinity, x1: -Infinity, y: Infinity, y1: -Infinity, first: i, last: i }); l.x0 = Math.min(l.x0, u.x); l.x1 = Math.max(l.x1, u.x + u.w); l.y = Math.min(l.y, u.y); l.y1 = Math.max(l.y1, u.y + u.h); l.last = i; }); return L.filter(Boolean); }

  // 한 동작의 모양: 진행률 e(0→1, 1이면 원래 자리)에서 투명도·이동·크기·회전·흐림
  const cubicOut = p => 1 - Math.pow(1 - p, 3), expoOut = p => p >= 1 ? 1 : 1 - Math.pow(2, -10 * p), elasticOut = p => p <= 0 ? 0 : p >= 1 ? 1 : Math.pow(2, -10 * p) * Math.sin((p * 10 - 0.75) * (2 * Math.PI / 3)) + 1;
  function poseIn(t, e, p, W, H) {
    const o = { al: 1, dx: 0, dy: 0, s: 1, sx: 1, sy: 1, rot: 0, blur: 0, wipe: 1, mask: 1, bright: 1 };
    switch (t) {
      case 'fade': o.al = e; break;
      case 'rise': o.al = e; o.dy = (1 - e) * H * 0.06; break;
      case 'drop': o.al = e; o.dy = -(1 - e) * H * 0.06; break;
      case 'left': o.al = e; o.dx = -(1 - back(p)) * W * 0.08; break;
      case 'right': o.al = e; o.dx = (1 - back(p)) * W * 0.08; break;
      case 'zoom': o.al = e; o.s = 0.6 + 0.4 * e; break;
      case 'zoomout': o.al = e; o.s = 1.4 - 0.4 * e; break;
      case 'pop': o.al = clamp01(p * 3); o.s = Math.max(0.01, 0.3 + 0.7 * back(p)); break;
      case 'bounce': o.al = clamp01(p * 4); o.dy = -(1 - bounceOut(p)) * H * 0.08; break;
      case 'spin': o.al = e; o.rot = -Math.PI / 2 * (1 - e); o.s = 0.5 + 0.5 * e; break;
      case 'flip': o.al = clamp01(p * 2); o.sx = Math.max(0.02, Math.sin(Math.PI / 2 * e)); break;
      case 'blur': o.al = e; o.blur = 14 * (1 - e); break;
      case 'wipe': o.wipe = e; break;
      /* 숏츠용 (캡컷·릴스에서 많이 쓰는 움직임) */
      case 'slam': { const c = cubicOut(p); o.al = clamp01(p * 5); o.s = 1 + 1.3 * (1 - c); o.blur = 6 * (1 - c); if (p > 0.55 && p < 1) { const k = Math.floor(p * 60); o.dx = (rnd(k, 7) - 0.5) * W * 0.012 * (1 - p) / 0.45; o.dy = (rnd(k, 8) - 0.5) * H * 0.008 * (1 - p) / 0.45; } break; }  /* 크게 날아와 쾅 박히고 살짝 흔들림 */
      case 'punch': o.al = clamp01(p * 4); o.s = 1.35 - 0.35 * back(p); break;  /* 확 커졌다 제자리 */
      case 'stretch': { const q = elasticOut(p); o.al = clamp01(p * 4); o.sx = Math.max(0.05, 0.25 + 0.75 * q); o.sy = 1.35 - 0.35 * q; break; }  /* 옆으로 쫀득하게 늘어나며 */
      case 'swipe': { const q = expoOut(p); o.al = clamp01(p * 3); o.dx = -(1 - q) * W * 0.55; o.sx = 1 + 0.25 * (1 - q); o.blur = 9 * (1 - q); break; }  /* 빠르게 휙 + 잔상 */
      case 'mask': o.mask = cubicOut(p); break;  /* 보이지 않는 선 아래에서 쑥 올라옴 */
      case 'glitch': { const k = Math.floor(p * 24); o.dx = (rnd(k, 3) - 0.5) * W * 0.05 * (1 - p); o.al = p < 0.75 ? (rnd(k, 4) > 0.35 ? 1 : 0.25) : 1; o.sx = 1 + (rnd(k, 5) - 0.5) * 0.25 * (1 - p); break; }
      case 'flash': o.al = clamp01(p * 4); o.bright = 1 + 2.4 * (1 - e); o.s = 1 + 0.06 * (1 - e); break;
      case 'roll': o.al = e; o.dx = -(1 - e) * W * 0.3; o.rot = -2 * Math.PI * (1 - e); break;
      case 'tilt': o.al = e; o.rot = -0.3 * (1 - back(p)); o.dy = (1 - e) * H * 0.04; break;
    }
    return o;
  }
  function poseLoop(t, lp, W, H, tt) {
    const T = Math.max(0.2, Number(lp.T || 1.2)), a = Number(lp.a || 1), o = { al: 1, dx: 0, dy: 0, s: 1, sx: 1, sy: 1, rot: 0, bright: 1, pivotTop: false }, ph = 2 * Math.PI * tt / T;
    switch (lp.t) {
      case 'pulse': o.s = 1 + 0.04 * a * Math.pow(Math.sin(Math.PI * tt / T), 2); break;
      case 'float': o.dy = 0.012 * H * a * Math.sin(ph); break;
      case 'swing': o.rot = 4 * a * Math.PI / 180 * Math.sin(ph); o.pivotTop = true; break;
      case 'shake': { const k = Math.floor(tt * 20); o.dx = (rnd(k, 1) - 0.5) * 6 * a; o.dy = (rnd(k, 2) - 0.5) * 6 * a; break; }
      case 'blink': o.al = 0.55 + 0.45 * Math.cos(ph); break;
      case 'spin': o.rot = 2 * Math.PI * tt / T; break;
      case 'wiggle': o.rot = 3 * a * Math.PI / 180 * Math.sin(ph * 2); o.dx = 0.004 * W * a * Math.sin(ph * 3); break;
      case 'jelly': { const w = Math.sin(ph); o.sx = 1 + 0.05 * a * w; o.sy = 1 - 0.05 * a * w; break; }
      case 'bob': o.dy = -Math.abs(Math.sin(ph / 2)) * H * 0.014 * a; break;
      case 'tilt': o.rot = 6 * a * Math.PI / 180 * Math.sin(ph); break;
      case 'glow': o.bright = 1 + 0.22 * a * (0.5 + 0.5 * Math.sin(ph)); break;
      case 'beat': { const q = (tt % T) / T, b = q < 0.12 ? Math.sin(q / 0.12 * Math.PI) : q > 0.2 && q < 0.32 ? 0.6 * Math.sin((q - 0.2) / 0.12 * Math.PI) : 0; o.s = 1 + 0.06 * a * b; break; }
    }
    return o;
  }
  // 층 하나를 장면 시각 t(초)에 그림 (D = 장면 길이)
  /* 시작 모습 → 끝 모습(키프레임 두 점): mv = { a: [좌우%, 위아래%, 크기%, 불투명도%, 기울기°], b: 같은 꼴, d: 시작 초, l: 걸리는 초(0 = 장면 끝까지), e: 0이면 일정한 빠르기, p: 나눈 조각의 구간 } */
  const MV0 = [0, 0, 100, 100, 0];
  /* 움직임 점들: 시작(a) · 사이 점 k=[[때(0~1), 모습], …] · 끝(b). 모습 = [좌우%, 위아래%, 크기%, 불투명도%, 기울기°]
     사이 점이 없으면 예전처럼 처음과 끝을 부드럽게, 있으면 점과 점 사이마다 부드럽게(e:0이면 일정한 빠르기) */
  function mvPts(m) { const L = [[0, m.a || MV0]]; (m.k || []).filter(q => q && q[0] > 0 && q[0] < 1 && Array.isArray(q[1])).sort((p, q) => p[0] - q[0]).forEach(q => L.push(q)); L.push([1, m.b || MV0]); return L; }
  function mvAt(m, u) {
    const L = mvPts(m); u = clamp01(u); let i = 0; while (i < L.length - 2 && u > L[i + 1][0]) i++;
    const [f0, A] = L[i], [f1, B] = L[i + 1]; let w = f1 > f0 ? clamp01((u - f0) / (f1 - f0)) : 1; if (m.e !== 0) w = w * w * (3 - 2 * w);
    return [0, 1, 2, 3, 4].map(k => Number(A[k] == null ? MV0[k] : A[k]) + (Number(B[k] == null ? MV0[k] : B[k]) - Number(A[k] == null ? MV0[k] : A[k])) * w);
  }
  function poseMove(m, t, D, W, H) {
    const d = Number(m.d || 0), l = Number(m.l || 0) || Math.max(0.1, D - d); let u = clamp01((t - d) / l); if (m.p) u = m.p[0] + (m.p[1] - m.p[0]) * u;
    const P = mvAt(m, u), v = k => P[k]; return { al: clamp01(v(3) / 100), dx: v(0) / 100 * W, dy: v(1) / 100 * H, s: Math.max(0, v(2) / 100), rot: v(4) * Math.PI / 180 };
  }
  function drawLayer(x, L, t, D, W, H) {
    if (!L.cv && !L.video) return;
    if (!L.video && !L.anim && !L.out && !L.loop && !L.kb && !L.mv && !L.el9) { x.drawImage(L.cv, L.ox, L.oy); return; }
    let al = 1, dx = 0, dy = 0, s = 1, sx = 1, sy = 1, rot = 0, blur = 0, wipe = 1, unwipe = 0, mask = 1, bright = 1, pivotTop = false, pIn = 1;
    const mix = o => { al *= o.al; dx += o.dx; dy += o.dy; s *= o.s; sx *= (o.sx || 1); sy *= (o.sy || 1); rot += o.rot; blur = Math.max(blur, o.blur || 0); if (o.wipe != null) wipe = Math.min(wipe, o.wipe); if (o.mask != null) mask = Math.min(mask, o.mask); if (o.bright) bright *= o.bright; if (o.pivotTop) pivotTop = true; };
    const E9 = L.el9 || (L.video && L.video.el); let R9 = E9 && E9.kf ? NC.kf.at(E9, L.el9 ? t + Number(E9.ko || 0) : clock9(L, t)) : E9; if (E9 && E9.st && L.video && NC.track) R9 = Object.assign({}, R9, { _sto: NC.track.off(E9.st, clock9(L, t)) });  /* 흔들림 보정 */
    if (R9 && R9.tf) { const f = Object.assign({}, NC.kf.TFD, R9.tf); if (f.o <= 0.2 || f.s <= 0.2) return; mix({ al: clamp01(f.o / 100), dx: f.x / 100 * W, dy: f.y / 100 * H, s: f.s / 100, rot: f.r * Math.PI / 180 }); }  /* 화면 자리·크기 (키프레임) */
    if (L.mv) { const q = poseMove(L.mv, t, D, W, H); if (q.al <= 0.002 || q.s <= 0.002) return; mix(q); }
    const A = L.anim;
    if (A) { const d = Number(A.d || 0), sp = Math.max(0.05, Number(A.s || 0.8)); pIn = clamp01((t - d) / sp); if (!L.units) { if (pIn <= 0) return; if (pIn < 1) mix(poseIn(A.t, ease(pIn), pIn, W, H)); } }
    if (L.out) { const so = Math.max(0.05, Number(L.out.s || 0.6)), at = Number(L.out.at || 0), pO = clamp01((t - (D - at - so)) / so); if (pO >= 1) return; if (pO > 0) { if (L.out.t === 'wipe') unwipe = ease(pO); else mix(poseIn(L.out.t, ease(1 - pO), 1 - pO, W, H)); } }
    if (L.loop && pIn >= 1) mix(poseLoop(t, L.loop, W, H, t - (A ? Number(A.d || 0) + Number(A.s || 0.8) : 0)));
    x.save(); if (al < 1) x.globalAlpha = x.globalAlpha * Math.max(0, al); { const fl = (blur > 0.3 ? `blur(${blur.toFixed(1)}px) ` : '') + (Math.abs(bright - 1) > 0.01 ? `brightness(${bright.toFixed(2)})` : ''); if (fl) x.filter = fl.trim(); }
    if (mask < 1 && L.box) { const b = L.box; x.beginPath(); x.rect(b.x - 6, b.y - 6, b.w + 12, b.h + 12); x.clip(); dy += (1 - mask) * (b.h + 12); }  /* 가림막: 상자 밖은 보이지 않고 아래에서 올라옴 */
    const px = L.cx, py = pivotTop ? L.box.y : L.cy;
    if (dx || dy || s !== 1 || sx !== 1 || sy !== 1 || rot) { x.translate(px + dx, py + dy); if (rot) x.rotate(rot); x.scale(s * sx, s * sy); x.translate(-px, -py); }
    if (wipe < 1 || unwipe > 0) { const b = L.box; x.beginPath(); x.rect(b.x - 4 + (b.w + 8) * unwipe, b.y - 4, (b.w + 8) * (wipe - unwipe), b.h + 8); x.clip(); }
    if (L.kb) { // 사진 천천히 움직이기: 사진 상자 안에서 확대·이동
      const b = L.kbox, p0 = L.kb.p0 != null ? Number(L.kb.p0) : 0, p1 = L.kb.p1 != null ? Number(L.kb.p1) : 1, u = p0 + (p1 - p0) * clamp01(t / Math.max(0.1, D)), a = Number(L.kb.a || 0.12), k = L.kb.t; /* p0~p1: 장면을 나눈 조각이 움직임의 어느 구간인지(나눈 자리에서 이어짐) */
      const sc = k === 'out' ? 1 + a * (1 - u) : 1 + a * (k === 'in' ? u : 0.5), mx = (k === 'left' ? -1 : k === 'right' ? 1 : 0) * a * b.w / 2 * (u - 0.5), my = (k === 'up' ? -1 : k === 'down' ? 1 : 0) * a * b.h / 2 * (u - 0.5);
      x.beginPath(); x.rect(b.x, b.y, b.w, b.h); x.clip(); const kcx = b.x + b.w / 2, kcy = b.y + b.h / 2; x.translate(kcx + mx, kcy + my); x.scale(sc, sc); x.translate(-kcx, -kcy);
    }
    if (isThud(A) && NC.vsmoke && L.box) drawThud(x, L, t, A, H); else if (L.video) drawVideo(x, L, R9); else if (L.units && A) drawUnits(x, L, t, A); else if (L.el9) drawStill(x, L, R9); else x.drawImage(L.cv, L.ox, L.oy);
    x.restore();
  }
  // 동영상 층: 지금 프레임을 상자에 채워(cover/contain) 그림. 둥근 모서리
  // 색 보정(그림과 같은 el.fx: 밝기·대비·채도·색조·흐림·흑백·세피아) → 캔버스 filter
  function vFilter(el, kx) { const s = NC.fx && NC.fx.imageFilter ? NC.fx.imageFilter(el) : ''; if (!s) return 'none'; return s.replace(/^filter:/, '').replace(/;$/, '').replace(/blur\(([\d.]+)mm\)/, (m0, q) => `blur(${(Number(q) * (kx || 1)).toFixed(1)}px)`); }
  /* 원본이 없는 PC: 저장해 둔 대표 그림을 어둡게 깔고 「원본이 이 PC에 없습니다」 (편집 중에만 — 내보낸 영상에는 안 들어감) */
  const NOTE = { on: true, src: null };
  function missNote(x, L) {
    const b = L.video.box, el = L.video.el; x.save(); x.beginPath(); x.rect(b.x, b.y, b.w, b.h); x.clip(); x.fillStyle = '#151922'; x.fillRect(b.x, b.y, b.w, b.h);
    if (el.poster && NOTE.src) { if (!L._po) { L._po = new Image(); try { L._po.src = NOTE.src(el.poster) || ''; } catch (e) {} } const p = L._po; if (p.complete && p.naturalWidth) { const k = Math.max(b.w / p.naturalWidth, b.h / p.naturalHeight); x.globalAlpha = 0.2; x.drawImage(p, b.x + (b.w - p.naturalWidth * k) / 2, b.y + (b.h - p.naturalHeight * k) / 2, p.naturalWidth * k, p.naturalHeight * k); x.globalAlpha = 1; } }
    const s = Math.max(12, Math.min(b.w * 0.045, b.h * 0.09)); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.font = `700 ${s}px Pretendard, sans-serif`; const pm = NOTE.perm && NOTE.perm(el.src); x.fillText(pm ? '원본을 아직 읽지 않았습니다' : '원본이 이 PC에 없습니다', b.x + b.w / 2, b.y + b.h / 2 - s * 0.5); x.font = `500 ${s * 0.6}px Pretendard, sans-serif`; x.fillStyle = '#b9c2d6'; x.fillText(pm ? '위의 「원본 읽기 허락」을 누르면 보입니다' : String(el.name || '').slice(0, 40), b.x + b.w / 2, b.y + b.h / 2 + s * 0.6); x.restore();
  }
  /* 색·마스크를 입힌 사진 층 (L.cv = 손대기 전 그림) */
  function drawStill(x, L, el) {
    const fl = vFilter(el, L.kx), b = L.box; if (!NC.grade.need(el)) { x.save(); if (fl !== 'none') x.filter = (x.filter && x.filter !== 'none' ? x.filter + ' ' : '') + fl; x.drawImage(L.cv, L.ox, L.oy); x.restore(); return; }
    NC.grade.clip(x, b, el, (y, q, k, fx) => { if (fx && fl !== 'none') y.filter = fl; y.drawImage(L.cv, (L.ox - b.x) * q.w / b.w, (L.oy - b.y) * q.h / b.h, L.cv.width * q.w / b.w, L.cv.height * q.h / b.h); y.filter = 'none'; });
  }
  /* 키프레임의 때: 동영상 = 원본 초(되풀이는 이어서 셈), 사진·자막 = 클립 처음부터 + ko */
  const clock9 = (L, t) => { const d = L.video; return d.loop ? d.tin + (t - d.d0) * (d.sp || 1) : mediaTime(L, t); };
  const elClock = (e, u, D) => e.type !== 'video' ? u + Number(e.ko || 0) : clock9({ video: { el: e, sp: Math.max(0.1, Math.min(4, Number(e.speed || 1))), tin: Number(e.tin || 0), tout: Number(e.tout || e.dur || 0), loop: !!e.loop, rev: !!e.rev, spc: e.spc && Array.isArray(e.spc.k) && e.spc.k.length > 1 && !e.loop ? e.spc.k : null, d0: e.anim ? Number(e.anim.d || 0) : 0, sc: { dur: D } } }, u);
  const itClock = (o, u) => o.vid ? Number(o.off || 0) + u * Math.max(0.1, Number(o.sp || 1)) : u + Number(o.ko || 0), itNow = (o, T) => o && o.kf ? NC.kf.at(o, itClock(o, T - Number(o.at || 0))) : o;
  function drawVideo(x, L, R) {
    const G9 = NC.grade, e9 = R || L.video.el, so = e9 && e9._sto, d0 = (y, el) => { if (!so) { drawVideo0(y, L, el); return; } const b = L.video.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2; y.save(); y.beginPath(); y.rect(b.x, b.y, b.w, b.h); y.clip(); y.translate(cx + so.dx * b.w, cy + so.dy * b.h); y.rotate(so.r); y.scale(so.z, so.z); y.translate(-cx, -cy); drawVideo0(y, L, el); y.restore(); };  /* 흔들림 보정: 상자 안에서 옮기고 조금 확대 */
    if (!G9 || !(L.vEl && L.vEl.videoWidth) || !G9.need(e9)) { d0(x, e9); return; } const K = L.video, k9 = K.kx || 1;
    G9.clip(x, K.box, e9, (y, q, k, fx) => { L.video = Object.assign({}, K, { box: q, rad: (K.rad || 0) * k, kx: k9 * k }); try { d0(y, fx ? e9 : Object.assign({}, e9, { fx: null })); } finally { L.video = K; } });
  }
  function drawVideo0(x, L, el) {
    const v = L.vEl, b = L.video.box; if (!v || !v.videoWidth) { if (!v && NOTE.on) missNote(x, L); return; } // 원본이 없으면 안내(내보낼 때는 빈 공간)
    const pic = L.fr || v, fit = el.fit || 'cover', vw = v.videoWidth, vh = v.videoHeight, cover = fit === 'cover', k = cover ? Math.max(b.w / vw, b.h / vh) : Math.min(b.w / vw, b.h / vh), z9 = Math.max(1, Number(el.zoom || 1)), dw = vw * k * z9, dh = vh * k * z9, vx9 = el.vx == null ? 0.5 : Number(el.vx) / 100, vy9 = el.vy == null ? 0.5 : Number(el.vy) / 100, fl = vFilter(el, L.video.kx);
    x.save(); x.beginPath(); if (L.video.rad > 0 && x.roundRect) x.roundRect(b.x, b.y, b.w, b.h, L.video.rad); else x.rect(b.x, b.y, b.w, b.h); x.clip();
    if (fit === 'blur') { /* 흐린 배경 채우기(가로 영상을 세로 숏츠에): 작게 줄여 흐리게 깐 뒤 원본 전체를 가운데에 */ const c = off('vb', Math.max(8, Math.round(b.w / 8)), Math.max(8, Math.round(b.h / 8))), g = c.getContext('2d'), kc = Math.max(c.width / vw, c.height / vh) * 1.15; g.filter = `blur(3px) brightness(0.72)${fl !== 'none' ? ' ' + fl.replace(/blur\([^)]*\)/, '') : ''}`; g.drawImage(pic, (c.width - vw * kc) / 2, (c.height - vh * kc) / 2, vw * kc, vh * kc); g.filter = 'none'; x.drawImage(c, b.x, b.y, b.w, b.h); }
    if (fl !== 'none') x.filter = fl;
    x.drawImage(pic, b.x + (b.w - dw) * vx9, b.y + (b.h - dh) * vy9, dw, dh); x.filter = 'none';
    { const tp = Number((el.fx || {}).tmp || 0); if (tp) { x.globalCompositeOperation = 'soft-light'; x.globalAlpha = x.globalAlpha * Math.min(1, Math.abs(tp) / 100) * 0.6; x.fillStyle = tp > 0 ? '#ff9a3c' : '#3c8cff'; if (fit === 'blur') x.fillRect(b.x, b.y, b.w, b.h); else x.fillRect(b.x + (b.w - dw) * vx9, b.y + (b.h - dh) * vy9, dw, dh); } }
    x.restore();
  }
  // 동영상의 '원본 시각': 장면 시각 t → 사용 구간(tin~tout) 안의 시각
  /* 쓸 수 있는 길이: 보통은 사용 구간(tin~tout)까지. 겹치는 넘김으로 장면이 끝난 뒤에도 보일 때는 잘라 낸 뒤쪽 여분을 이어서 보여 줌(파이널컷 '핸들') */
  const vLen = (d, t) => { const sp = d.sp || 1, len = Math.max(0.05, d.tout - d.tin); if (d.loop || !d.sc || !d.sc.xo || t <= d.sc.dur) return len; const full = Number(d.el.dur || 0) - d.tin; return (d.sc.dur - d.d0) * sp <= len + 0.05 && full > len ? full : len; };
  /* ---- 속도 곡선 (12/10 팀장님 「멋있게 슬로우」): el.spc = { n: 이름, k: [[원본 초, 빠르기], …] } — 원본의 어느 순간이 얼마나 빠른지. 점 사이는 부드럽게(로그) 이어지고 양 끝 바깥은 그 빠르기 그대로 ----
     원본 초 기준이라 자르고 다듬어도 느려지는 순간이 그대로. el.speed에는 쓰는 구간의 평균 빠르기를 적어 두어(app.js spFix) 길이 계산은 예전 코드 그대로 */
  const SPC = new WeakMap(), spV = v => Math.max(0.05, Math.min(8, Number(v) || 1));
  function spAt(k, s) { if (s <= k[0][0]) return spV(k[0][1]); for (let i = 1; i < k.length; i++) if (s < k[i][0]) { const [a, va] = k[i - 1], [b, vb] = k[i]; let u = (s - a) / Math.max(1e-6, b - a); u = u * u * (3 - 2 * u); return Math.exp(Math.log(spV(va)) * (1 - u) + Math.log(spV(vb)) * u); } return spV(k[k.length - 1][1]); }
  function spTab(k) { let c = SPC.get(k); if (c) return c; const a = k[0][0], b = k[k.length - 1][0], n = Math.max(2, Math.min(6000, Math.ceil((b - a) * 400))), st = (b - a) / n, O = new Float64Array(n + 1); let p = 1 / spAt(k, a); for (let i = 1; i <= n; i++) { const q = 1 / spAt(k, a + st * i - 1e-9); O[i] = O[i - 1] + (p + q) / 2 * st; p = q; } c = { a, b, n, st, O, va: spV(k[0][1]), vb: spV(k[k.length - 1][1]) }; SPC.set(k, c); return c; }
  const spO = (k, s) => { const c = spTab(k); if (s <= c.a) return (s - c.a) / c.va; if (s >= c.b) return c.O[c.n] + (s - c.b) / c.vb; const x = (s - c.a) / c.st, i = Math.min(c.n - 1, Math.floor(x)); return c.O[i] + (c.O[i + 1] - c.O[i]) * (x - i); };
  const spInv = (k, o) => { const c = spTab(k); if (o <= 0) return c.a + o * c.va; if (o >= c.O[c.n]) return c.b + (o - c.O[c.n]) * c.vb; let lo = 0, hi = c.n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c.O[m] <= o) lo = m; else hi = m; } return c.a + c.st * (lo + (o - c.O[lo]) / Math.max(1e-9, c.O[hi] - c.O[lo])); };
  /* 원본 a초에서 화면 시간 q초 뒤의 원본 초 · 원본 a~b초가 화면에서 걸리는 시간 */
  const spSrc = (k, a, q) => spInv(k, spO(k, a) + q), spLen = (k, a, b) => spO(k, b) - spO(k, a);
  function curveTime(L, t) {
    const d = L.video, k = d.spc, all = spLen(k, d.tin, d.tout), top = Math.max(0, Number(d.el.dur || d.tout) - 0.04); let q = t - d.d0; if (d.d0 > 0 && q < 0 && t >= 0) q = 0;
    if (d.rev) { const use = d.sc ? Math.min(all, Math.max(0.05, d.sc.dur - d.d0)) : all; return Math.max(0, Math.min(top, spSrc(k, d.tin, use - q) - 0.02)); }
    let m = spSrc(k, d.tin, q); if (q >= all && !(d.sc && d.sc.xo && t > d.sc.dur)) m = Math.min(m, d.tout - 0.002); return Math.max(0, Math.min(top, m));
  }
  const rateAt = (L, t) => L.video.spc ? spAt(L.video.spc, curveTime(L, t)) : L.video.sp || 1;
  /* ---- 매끄러운 슬로모션: 느린 동안 원본 그림 사이를 새로 그려 채움(vflow.js) ----
     12/15 팀장님 「드드득」: ① 따로 끄지 않으면(el.smo === 0) 느린 장면은 늘 매끄럽게 ② 느려지는 장면은 처음부터 끝까지 같은 해독기로 — <video>와 번갈아 쓰면 바뀔 때 앞뒤로 튐
     ③ 재생 전·장면 1.5초 전에 미리 열어 둠(warm) ④ 거꾸로는 되감지 않고 미리 풀어 둔 그림(astream skimmer)으로 */
  const slowClip = L => { const d = L.video; return !!d && d.el.smo !== 0 && !!(window.NC && NC.vflow) && (d.spc ? d.spc.some(q => q[1] < 0.95) : (d.sp || 1) < 0.95); };
  /* 사이 그림을 얼마나 섞을지: 느리면 1, 보통 속도로 돌아오면 서서히 0 (경계에서 튀지 않게) */
  const smoW = (L, t) => clamp01((1.2 - rateAt(L, t)) / 0.25);
  const isSmo = (L, t) => slowClip(L) && smoW(L, t) > 0.01;
  function smoothFrame(L, st, mt, cap, w, own) {
    const [a, b] = st.pair(), v = L.vEl, gap = a && b ? b.timestamp - a.timestamp : 0; if (!a) return;
    const k = Math.min(1, cap / Math.max(v.videoWidth, v.videoHeight)), W = Math.round(v.videoWidth * k / 2) * 2, H = Math.round(v.videoHeight * k / 2) * 2, S = L._sm = L._sm || { a: { c: document.createElement('canvas') }, b: { c: document.createElement('canvas') }, o: document.createElement('canvas'), id: Math.random() };
    const put = (s, fr) => { if (s.ts === fr.timestamp && s.c.width === W && s.c.height === H) return; s.ts = fr.timestamp; s.c.width = W; s.c.height = H; const g = s.c.getContext('2d'), im = fr.bm || fr; g.imageSmoothingQuality = 'high'; if (st.rot) { g.translate(W / 2, H / 2); g.rotate(st.rot * Math.PI / 180); const w = st.rot % 180 ? H : W, h = st.rot % 180 ? W : H; g.drawImage(im, -w / 2, -h / 2, w, h); } else g.drawImage(im, 0, 0, W, H); };
    const show = c => { if (S.o.width !== W || S.o.height !== H) { S.o.width = W; S.o.height = H; } S.o.getContext('2d').drawImage(c, 0, 0); L.fr = S.o; };
    const f = (gap > 0 && gap < 2e5 ? clamp01((mt * 1e6 + 1000 - a.timestamp) / gap) : 0) * (w == null ? 1 : w);
    if (f < 0.004 || !NC.vflow.ok()) { if (!own) { setFrame(L, st, a); return; } if (S.b.ts === a.timestamp) { const q = S.a; S.a = S.b; S.b = q; } put(S.a, a); show(S.a.c); return; }  /* own: 해독기 그림은 곧 닫히므로 옮겨 그려 둠 */
    if (S.b.ts === a.timestamp) { const q = S.a; S.a = S.b; S.b = q; } put(S.a, a); put(S.b, b); const r = NC.vflow.mix(S.a.c, S.b.c, f, S.id + ':' + a.timestamp + ':' + b.timestamp + ':' + W); if (!r) { if (own) show(S.a.c); else setFrame(L, st, a); return; }
    show(r);
  }
  const PV = new Set(), hdrOK = new Map(); let pvCap = 1280, pvT = 0, pvAvg = 16;
  /* 느린 장면용 해독기 열기 — HDR(아이폰)은 브라우저 화면과 색이 같은지 한 번 견준 뒤에만 */
  function pvOpen(L, mt) {
    if (L.pv !== undefined) return L.pvP || Promise.resolve(); L.pv = null; L.pvBusy = true; PV.add(L); const ref = L.video.el.src, rev = L.video.rev;
    return L.pvP = (async () => { let s = null; try { const f = await NC.media.blobOf(ref, false);
      if (rev) { s = await NC.astream.skimmer(f, null, { max: 1120, mem: 320 }); if (s) { s.want(mt); s.want(mt - 0.01, -1); for (let i = 0; i < 80 && PV.has(L) && !s.near(mt)?.ok && !s.bad; i++) await new Promise(r => setTimeout(r, 12)); } }
      else { s = await NC.astream.frames(f, true); if (s) { if (s.hdr && !hdrOK.has(ref)) { const ok = await sameLook(L, s, mt); hdrOK.set(ref, ok); } if (s.hdr && !hdrOK.get(ref)) { s.close(); s = null; } else await s.at(mt); } } } catch (e) { if (s) { s.close(); s = null; } }
      if (PV.has(L) && L.pv === null) { L.pv = s; L.pvBad = !s; } else if (s) s.close(); L.pvBusy = false; })();
  }
  /* 지금 시각의 그림을 준비. 해독기 그림을 쓰고 있으면 true → <video>는 쉬게 둠 */
  function pvSmooth(L, mt, t) {
    if (L.pvBad) return false; if (L.pv === undefined) { pvOpen(L, mt); return false; } if (!L.pv) return !!L.fr; const s = L.pv;
    if (L.video.rev) { s.want(mt, -1); const p = s.pair(mt); if (p) smoothFrame(L, { rot: 0, pair: () => p }, mt, pvCap, slowClip(L) ? smoW(L, t) : 0, true); if (s.bad) { pvStop(L); L.pvBad = true; return false; } return !!L.fr; }
    if (!L.pvBusy) { L.pvBusy = true; s.at(mt).then(() => { if (L.pv === s && PV.has(L)) smoothFrame(L, s, mt, pvCap, smoW(L, t), true); }).catch(() => { if (L.pv === s) { pvStop(L); L.pvBad = true; } }).finally(() => { L.pvBusy = false; }); } return !!L.fr;
  }
  function pvStop(L) { PV.delete(L); if (L.pv) L.pv.close(); L.pv = undefined; L.pvP = null; L.pvBusy = false; L.fr = null; }
  const pvWants = L => !!L.vEl && !L.pvBad && !L.vEl.error && !!NC.astream && (L.video.rev || slowClip(L));
  /* 재생을 누르면 지금 장면의 해독기부터 (늦어도 0.8초) */
  const warm = (V, T) => Promise.race([Promise.all(activeVideos(V, T).filter(a => pvWants(a.L)).map(({ L, t }) => { L.pvTill = T + 2; return pvOpen(L, mediaTime(L, t)); })), new Promise(r => setTimeout(r, 800))]);
  function mediaTime(L, t) { if (L.video.spc && !L.video.loop) return curveTime(L, t); const d = L.video, sp = d.sp || 1, len = vLen(d, t), u = Math.max(0, t - d.d0) * sp; if (d.rev) { const full = Math.max(0.05, d.tout - d.tin), use = d.sc ? Math.min(full, Math.max(0.05, (d.sc.dur - d.d0) * sp)) : full, top = Math.max(0, Number(d.el.dur || d.tout) - 0.04); return Math.max(0, Math.min(top, d.tin + use - 0.02 - (t < 0 ? t * sp : u))); } /* 거꾸로 재생 */ if (t < 0 && !d.loop) return Math.max(0, d.tin + t * sp); /* 넘김 동안(장면 시작 전): 사용 구간 앞쪽 원본을 미리 재생 → 멈춘 화면으로 들어오지 않음(파이널컷 '핸들') */ return d.tin + (d.loop ? u % len : Math.min(u, len - (Number(d.el.dur || 0) && d.tin + len < Number(d.el.dur) - 0.06 ? 0.002 : 0.04))); }  /* 원본 끝이 아니면 마지막 프레임까지 그대로 */
  // 시각 T에 화면에 나오는 동영상 층들
  function activeVideos(V, T) { const { A, B, ta, tb } = pairAt(V, T), out = []; A.layers.forEach(L => { if (L.vEl) out.push({ L, t: ta }); }); if (B) B.layers.forEach(L => { if (L.vEl) out.push({ L, t: tb }); }); (V.overlays || []).forEach(o => { if (o.L && o.L.vEl && T >= o.at && T < o.at + Number(o.dur || 3)) out.push({ L: o.L, t: T - o.at }); }); /* 덮는 영상 */ return out; }
  // 미리보기: 재생 중이면 동영상도 재생(어긋나면 맞춤), 멈췄으면 그 시각으로 감기
  function syncVideos(V, T, playing) { const act = new Set(); if (playing) { const n9 = performance.now(), d9 = n9 - pvT; pvT = n9; if (PV.size && d9 < 200) { pvAvg = pvAvg * 0.97 + d9 * 0.03; if (pvAvg > 27 && pvCap > 640) { pvCap = pvCap > 900 ? 854 : 640; pvAvg = 16; } } /* 느린 PC에서는 사이 그림을 작게 */ if (T + 1.5 < V.total) activeVideos(V, T + 1.5).forEach(({ L, t }) => { if (pvWants(L)) { L.pvTill = T + 2; if (L.pv === undefined) pvOpen(L, mediaTime(L, Math.max(0, t - 1.5))); } }); }
    activeVideos(V, T).forEach(({ L, t }) => { const v = L.vEl, mt = mediaTime(L, t); act.add(v); const dv = L.video; if (playing && pvWants(L)) { L.pvTill = T + 0.1; if (pvSmooth(L, mt, t)) { if (!v.paused) v.pause(); return; } } if (dv.rev) { if (!v.paused) v.pause(); if (!v.seeking && Math.abs(v.currentTime - mt) > 0.02) v.currentTime = mt; return; } const sp = dv.spc ? Math.max(0.0625, rateAt(L, t)) : dv.sp || 1, hold = !dv.loop && ((t < 0 && dv.tin + t * sp <= 0) || (t >= 0 && t < dv.d0) || ((t - dv.d0) * (dv.sp || 1) >= vLen(dv, t) - 0.04)); /* 등장 전·원본 끝: 한 화면에 멈춰 있어야 하는 동안은 재생을 멈춤(예전엔 계속 재생하다 되감겨 떨림) */ if (playing && hold) { if (!v.paused) v.pause(); if (Math.abs(v.currentTime - mt) > 0.04) v.currentTime = mt; return; } if (playing) { const d = v.currentTime - mt; if (Math.abs(d) > Math.max(dv.spc ? 0.12 : 0, 0.25 * sp)) { v.currentTime = mt; v.playbackRate = sp; } else if (!v.seeking) v.playbackRate = sp * (Math.abs(d) > 0.03 ? Math.max(0.95, Math.min(1.05, 1 - d * 0.8 / sp)) : 1); if (v.paused) v.play().catch(() => {}); } else { if (!v.paused) v.pause(); if (v.playbackRate !== 1) v.playbackRate = 1; if (Math.abs(v.currentTime - mt) > 0.004) v.currentTime = mt; } }); (V.videos || []).forEach(v => { if (!act.has(v) && !v.paused) v.pause(); }); PV.forEach(L => { if (!playing || !(L.pvTill >= T && L.pvTill < T + 4)) pvStop(L); });
    if (playing && T + 0.9 < V.total) { const N = pairAt(V, T + 0.9), S = N.B || N.A; if (!N.B || S.hi) S.layers.forEach(L => { const v = L.vEl; if (!v || act.has(v) || v.seeking) return; const m0 = mediaTime(L, -(S.hi || 0)); if (L.video.rev && !v.paused) v.pause(); if (Math.abs(v.currentTime - m0) > 0.04) v.currentTime = m0; }); } if (playing) (V.overlays || []).forEach(o => { if (!o.L || !o.L.vEl || !(o.at > T && o.at < T + 0.9)) return; const v = o.L.vEl; if (act.has(v) || v.seeking) return; if (!v.paused) v.pause(); if (Math.abs(v.currentTime - o.L.video.tin) > 0.04) v.currentTime = o.L.video.tin; }); }  /* 곧 나올 동영상을 첫 장면에 미리 감아 둠(바뀌는 순간 끊김 막기) */
  // 저장: 프레임마다 정확한 시각으로 감고 기다림
  async function frameVideos(V, T) {
    const act = activeVideos(V, T), on = new Set(act.map(a => a.L)), slow = [];
    for (const L of V._vs || []) if (!on.has(L)) { L._vs.close(); L._vs = undefined; L.fr = null; V._vs.delete(L); }  /* 지나간 동영상은 닫음 */
    for (const { L, t } of act) {
      if (L._vs === undefined) { L._vs = null; try { const ref = L.video.el.src; if (!V._noFast.has(ref)) { const fs = await NC.astream.frames(await NC.media.blobOf(ref, false), true);  /* 12/18 「렌더링 속도 — 화질은 절대 그대로」: 아이폰 HDR도 빠른 방식(한 장씩 해독)으로 — 단, 바로 아래 sameLook이 첫 장 색을 브라우저 화면과 견줘 조금이라도 다르면 예전(감는) 방식으로 */ if (fs && (fs.prores || await sameLook(L, fs, mediaTime(L, t)))) {  /* ProRes: <video>는 검게 나와 견줄 수 없음 — 직접 푼 그림이 곧 원본 */ L._vs = fs; (V._vs = V._vs || new Set()).add(L); } else { if (fs) fs.close(); V._noFast.add(ref); } } } catch (e) { console.warn('동영상을 감는 방식으로 저장합니다', e); V._noFast.add(L.video.el.src); } }
      if (!L._vs) { slow.push(L); continue; }
      try { const mt = mediaTime(L, t), f0 = await L._vs.at(mt); if (isSmo(L, t)) smoothFrame(L, L._vs, mt, 1920, smoW(L, t)); else setFrame(L, L._vs, f0); } catch (e) { console.warn('동영상을 감는 방식으로 바꿉니다', e); L._vs.close(); L._vs = null; V._vs.delete(L); L.fr = null; V._noFast.add(L.video.el.src); slow.push(L); }
    }
    if (window.__ncProf) { const PF = window.__ncProf; PF.slow = (PF.slow || 0) + slow.length; PF.fast = (PF.fast || 0) + act.length - slow.length; }
    if (slow.length) await seekVideos(V, T, slow);
  }
  // 휴대폰 세로 영상(돌려서 찍힌 것)은 똑바로 세워 그림
  function setFrame(L, st, f) { if (!st.rot) { L.fr = f; return; } const v = L.vEl, c = L._rc || (L._rc = document.createElement('canvas')); if (c.width !== v.videoWidth || c.height !== v.videoHeight) { c.width = v.videoWidth; c.height = v.videoHeight; } const g = c.getContext('2d'), w = st.rot % 180 ? c.height : c.width, h = st.rot % 180 ? c.width : c.height; g.setTransform(1, 0, 0, 1, 0, 0); g.translate(c.width / 2, c.height / 2); g.rotate(st.rot * Math.PI / 180); g.drawImage(f, -w / 2, -h / 2, w, h); L.fr = c; }
  // 첫 장을 브라우저가 보여 주는 것과 견주어 색·방향이 다르면 예전 방식으로 (안전 확인)
  async function sameLook(L, st, mt) {
    const v = L.vEl; if (!v || !v.videoWidth) return false; const A = document.createElement('canvas'), W = A.width = v.videoWidth, H = A.height = v.videoHeight, g = A.getContext('2d', { willReadFrequently: true });
    /* 12/23 64×36으로 줄여 견주면 브라우저가 <video>와 해독한 그림을 서로 다르게 줄여, 매트처럼 무늬가 촘촘한 WebM이 같은 그림인데도 다르다고 나와 느린 방식(8배 느림)으로 가던 것 → 원래 크기로 그려 칸마다 고르게 평균 */
    const grab = s => { g.drawImage(s, 0, 0, W, H); const D = g.getImageData(0, 0, W, H).data, o = new Float64Array(64 * 36 * 4), n = new Float64Array(64 * 36), X = Uint8Array.from({ length: W }, (_, x) => x * 64 / W | 0); for (let y = 0, i = 0; y < H; y++) { const r = (y * 36 / H | 0) * 64; for (let x = 0; x < W; x++, i += 4) { const k = r + X[x], q = k * 4; o[q] += D[i]; o[q + 1] += D[i + 1]; o[q + 2] += D[i + 2]; n[k]++; } } for (let k = 0; k < n.length; k++) for (let c = 0; c < 3; c++) o[k * 4 + c] /= n[k] || 1; return o; };
    const lim = st.webm ? 2.5 : 9;  /* WebM은 더 엄격하게 — 조금이라도 색이 다르면 예전 방식 */
    const look = async t => {
      await new Promise(res => { let n = 0; v._sk = (v._sk || 0) + 1; const go = () => { v.currentTime = t; }, fin = () => { v.removeEventListener('seeked', done); clearTimeout(to); res(); }, done = () => { if (n < 8 && Math.abs(v.currentTime - Math.min(t, v.duration > 0 ? v.duration : t)) > 0.004) { n++; go(); return; } if (!v.seeking) fin(); }, to = setTimeout(fin, 3000); v.addEventListener('seeked', done); go(); });  /* 다른 곳이 옮긴 「도착」이면 다시 */
      const a = grab(v); setFrame(L, st, await st.at(t)); const b = grab(L.fr); L.fr = null; let d = 0; for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]); return d / (64 * 36 * 3) < lim;
    };
    return (await look(mt + 0.005)) || look(mt + 0.02);  /* 장이 바뀌는 경계에 걸렸을 수 있어 조금 뒤에서 한 번 더 */
  }
  async function seekVideos(V, T, only) { if (!only && PV.size) PV.forEach(pvStop);  /* 멈춘 화면에 재생하던 느린 그림이 남지 않게 */ await Promise.all(activeVideos(V, T).filter(a => !only || only.includes(a.L)).map(({ L, t }) => new Promise((res, rej) => { const v = L.vEl, mt = mediaTime(L, t) + 0.005; if (v.error) { rej(Object.assign(new Error(`동영상 «${(L.video.el && L.video.el.name) || ''}»을 읽다가 멈췄습니다`), { dead: true })); return; } /* 5ms 안쪽: 딱 프레임 경계로 감으면 앞 장이 나와 저장본이 버벅였음(3장에 1장꼴) */ if (Math.abs(v.currentTime - mt) < 0.001 && v.readyState >= 2 && !v.seeking) { res(); return; } /* 12/23 다른 곳(다듬기 두 화면·색 재기 등)이 같은 영상을 옮긴 「도착」을 우리 것으로 알고 엉뚱한 장을 그리던 것 → 정말 그 자리인지 보고 다시 옮김. 더 새로 옮긴 쪽(_sk)이 있으면 그쪽에 맡김 */
    const id = v._sk = (v._sk || 0) + 1, at = () => Math.min(Math.max(0, mt), v.duration > 0 ? v.duration : mt); let n = 0;
    const done = e => { if (e && v._sk === id && !v.error && n < 8) { if (Math.abs(v.currentTime - at()) > 0.004) { n++; v.currentTime = at(); return; } if (v.seeking) return; } v.removeEventListener('seeked', done); clearTimeout(to); res(); }, to = setTimeout(done, 1500); v.addEventListener('seeked', done); v.currentTime = mt; }))); }
  /* 훑어보기: 지금 시각에 나오는 동영상과 그 원본 시각 · 동영상 자리에 준비해 둔 그림을 넣어 그리기 */
  const skimAt = (V, T) => activeVideos(V, T).map(({ L, t }) => ({ L, mt: mediaTime(L, t), ref: L.video.el.src, v: L.vEl }));
  function drawWith(x, V, T, pics) { const keep = pics.map(([L]) => L.fr); pics.forEach(([L, p]) => { L.fr = p; }); try { drawAt(x, V, T); } finally { pics.forEach(([L], i) => { L.fr = keep[i]; }); } }
  // 글자 효과: 글자 층을 한 번만 그려 두고 글자·단어·줄 칸만 잘라 보여 줌
  function drawUnits(x, L, t, A) {
    const d = Number(A.d || 0), sp = Math.max(0.1, Number(A.s || 0.8)), U = L.units, N = U.length; if (!N) { x.drawImage(L.cv, L.ox, L.oy); return; }
    const p = clamp01((t - d) / sp); if (p >= 1) { x.drawImage(L.cv, L.ox, L.oy); return; } if (p <= 0) return;
    if (A.t === 'type') { const n = p * N, k = Math.floor(n); x.beginPath(); L.lines.forEach(l => { if (l.last < k) x.rect(L.ox + l.x0 - 6, L.oy + l.y - 4, l.x1 - l.x0 + 12, l.y1 - l.y + 8); else if (l.first <= k && k < N) { const u = U[k], cut = u.x + u.w * (n - k); x.rect(L.ox + l.x0 - 6, L.oy + l.y - 4, cut - l.x0 + 6, l.y1 - l.y + 8); } }); x.clip(); x.drawImage(L.cv, L.ox, L.oy); return; }
    if (A.t === 'line') { const n = L.lines.length, st = Math.min(0.15, sp * 0.6 / Math.max(1, n)), one = Math.max(0.15, sp - st * (n - 1)); L.lines.forEach((l, i) => { const q = clamp01((t - d - i * st) / one); if (q <= 0) return; const e = ease(q); x.save(); x.globalAlpha *= e; x.beginPath(); x.rect(L.ox + l.x0 - 8, L.oy + l.y - 6, l.x1 - l.x0 + 16, l.y1 - l.y + 12); x.clip(); x.drawImage(L.cv, L.ox, L.oy + (1 - e) * (l.y1 - l.y) * 0.7); x.restore(); }); return; }
    // 한 글자씩·단어씩: 원본의 작은 칸만 옮겨 그림 (빠름)
    const kind = A.t, byWord = kind === 'word' || kind === 'wordpop' || kind === 'wordslam', fx = kind.replace(/^(word|char)/, '');
    const groups = []; if (byWord) { let g = null; U.forEach((u, i) => { if (u.sp) { g = null; return; } if (!g || g.line !== u.line) { g = { line: u.line, x: u.x, y: u.y, x1: u.x + u.w, y1: u.y + u.h }; groups.push(g); } else { g.x1 = u.x + u.w; g.y = Math.min(g.y, u.y); g.y1 = Math.max(g.y1, u.y + u.h); } }); }
    else U.forEach(u => { if (!u.sp) groups.push({ x: u.x, y: u.y, x1: u.x + u.w, y1: u.y + u.h }); });
    const n = groups.length, st = Math.min(byWord ? (fx === 'slam' ? 0.16 : 0.12) : 0.045, sp * 0.7 / Math.max(1, n)), one = Math.max(fx ? 0.18 : 0.12, sp - st * (n - 1));
    groups.forEach((g, i) => { const q = clamp01((t - d - i * st) / one); if (q <= 0) return; const e = ease(q), h = g.y1 - g.y, mx = 3, my = Math.round(h * 0.25), sx0 = Math.max(0, g.x - mx), sy0 = Math.max(0, g.y - my), sw = Math.min(L.cv.width - sx0, g.x1 - g.x + mx * 2), sh = Math.min(L.cv.height - sy0, h + my * 2); if (sw <= 0 || sh <= 0) return; x.save();
      if (fx === 'pop' || fx === 'slam') { const sc = fx === 'pop' ? Math.max(0.01, 0.3 + 0.7 * back(q)) : 1 + 1.1 * (1 - cubicOut(q)), cxg = L.ox + sx0 + sw / 2, cyg = L.oy + sy0 + sh / 2; x.globalAlpha *= clamp01(q * (fx === 'pop' ? 3 : 5)); x.translate(cxg, cyg); x.scale(sc, sc); x.translate(-cxg, -cyg); x.drawImage(L.cv, sx0, sy0, sw, sh, L.ox + sx0, L.oy + sy0, sw, sh); }  /* 단어(글자)마다 톡 튀어나오거나 쾅 박힘 — 숏츠 자막 */
      else if (fx === 'up') { x.beginPath(); x.rect(L.ox + sx0, L.oy + sy0, sw, sh); x.clip(); x.drawImage(L.cv, sx0, sy0, sw, sh, L.ox + sx0, L.oy + sy0 + (1 - cubicOut(q)) * sh, sw, sh); }  /* 글자마다 보이지 않는 선 아래에서 쑥 */
      else { x.globalAlpha *= e; x.drawImage(L.cv, sx0, sy0, sw, sh, L.ox + sx0, L.oy + sy0 + (1 - e) * h * 0.6, sw, sh); }
      x.restore(); });
  }
  /* 꽝 떨어지며 구름(vsmoke.js): 통째로·단어씩·한 글자씩. 구름은 글자 뒤(피어오름)와 앞(아래를 잠깐 덮음) 두 겹 */
  function thudPlan(L, A) {
    const k = [A.t, A.d, A.s].join('|'); if (L._th && L._th.k === k) return L._th; const d = Number(A.d || 0), U = L.units || [], G = [];
    if (A.t === 'thud' || !U.length) { let b = L.box; const Q = U.filter(u => !u.sp); if (Q.length) { const x0 = Math.min(...Q.map(u => u.x)), y0 = Math.min(...Q.map(u => u.y)), x1 = Math.max(...Q.map(u => u.x + u.w)), y1 = Math.max(...Q.map(u => u.y + u.h)); b = { x: L.ox + x0, y: L.oy + y0, w: x1 - x0, h: y1 - y0 }; } G.push({ b }); }
    else { let g = null; U.forEach(u => { if (u.sp) { g = null; return; } if (A.t === 'charthud' || !g || g.line !== u.line) { g = { line: u.line, x: u.x, y: u.y, x1: u.x + u.w, y1: u.y + u.h }; G.push(g); } else { g.x1 = u.x + u.w; g.y = Math.min(g.y, u.y); g.y1 = Math.max(g.y1, u.y + u.h); } });
      G.forEach(g2 => { const h = g2.y1 - g2.y, sx = Math.max(0, g2.x - 3), sy = Math.max(0, g2.y - h * 0.15); g2.r = [sx, sy, Math.min(L.cv.width - sx, g2.x1 - g2.x + 6), Math.min(L.cv.height - sy, h * 1.3)]; g2.b = { x: L.ox + g2.x, y: L.oy + g2.y, w: g2.x1 - g2.x, h }; }); }
    G.forEach(g => { if (L.units) { g.b = Object.assign({}, g.b, { h: g.b.h * 0.9 }); } });  /* 글자 칸 아래 여백만큼 바닥을 올림 */
    const n = G.length, { fall, st } = thudClock(A, n);
    let sd = 0; String(L.elId || '').split('').forEach(c => { sd = (sd * 31 + c.charCodeAt(0)) % 997; });
    G.forEach((g, i) => { g.t0 = d + i * st; g.hit = g.t0 + fall; g.seed = sd + i * 13 + 1; }); return (L._th = { k, G, fall, n: n === 1 ? 1 : A.t === 'charthud' ? 0.2 : 0.42, amp: n === 1 ? 0.016 : A.t === 'charthud' ? 0.004 : 0.009, end: G.length ? G[n - 1].hit : d });
  }
  function thudClock(A, n) { const sp = Math.max(0.2, Number(A.s || 0.8)), fall = Math.max(0.16, Math.min(0.45, n > 1 ? 0.24 : sp * 0.33)); return { fall, st: n > 1 ? Math.min(A.t === 'charthud' ? 0.14 : 0.3, Math.max(0.04, (sp - fall) / (n - 1))) : 0 }; }
  /* 쿵 소리를 넣을 때: 부딪히는 시각들(장면 안 초) */
  function thudTimes(el) { const A = el.anim; if (!isThud(A)) return []; const tx = el.type === 'text' ? String(el.text || '').trim() : '', n = A.t === 'wordthud' ? Math.max(1, tx.split(/\s+/).filter(Boolean).length) : A.t === 'charthud' ? Math.max(1, [...tx.replace(/\s/g, '')].length) : 1, { fall, st } = thudClock(A, n); return Array.from({ length: n }, (_, i) => Number(A.d || 0) + i * st + fall); }
  function drawThud(x, L, t, A, H) {
    const P = thudPlan(L, A), lt = !!L.cv && !L.video && NC.vsmoke.light(L.cv), img = (r, b) => { if (L.video) drawVideo(x, L); else if (r) x.drawImage(L.cv, r[0], r[1], r[2], r[3], L.ox + r[0], L.oy + r[1], r[2], r[3]); else x.drawImage(L.cv, L.ox, L.oy); };
    const smoke = side => P.G.forEach(g => NC.vsmoke.burst(x, g.b, t - g.hit, side, { seed: g.seed, n: P.n, H, tone: lt ? 'dust' : 'white' }));
    smoke('back');
    x.save(); if (lt) { const last = P.end + 2.6 - t; if (last > 0 && t > P.G[0].hit) { x.shadowColor = `rgba(8,12,28,${(0.6 * Math.min(1, last)).toFixed(2)})`; x.shadowBlur = H * 0.018; } }  /* 밝은 글자: 구름이 있는 동안 그림자로 또렷하게 */
    if (t > P.end + 0.8) img(); else P.G.forEach(g => { const q = (t - g.t0) / P.fall; if (q <= 0) return; const o = NC.vsmoke.pose(q, t - g.hit), far = P.G.length > 1 ? Math.min(g.b.y + g.b.h + H * 0.04, H * 0.3) : g.b.y + g.b.h + H * 0.04, cx = g.b.x + g.b.w / 2, by = g.b.y + g.b.h, one = (up, al) => { x.save(); x.globalAlpha *= al; x.translate(cx, by - up * far); x.scale(o.sx, o.sy); x.translate(-cx, -by); img(g.r); x.restore(); };
      const al = P.G.length > 1 ? clamp01(q * 3) : 1; if (q < 1) for (let k = 6; k > 0; k--) one(1 - Math.pow(Math.max(0, q - k * 0.022), 2), al * 0.11 * (1 - k / 8)); one(o.up, al); });
    x.restore(); smoke('front');
  }
  /* 꽝 하는 순간 화면(장면 전체)이 짧게 흔들림. 흔들려도 가장자리가 비지 않게 아주 조금 키움 */
  function thudShake(x, sc, t, W, H) { if (!NC.vsmoke) return; let dx = 0, dy = 0, z = 0; sc.layers.forEach(L => { if (!isThud(L.anim) || !L.box) return; const P = thudPlan(L, L.anim); P.G.forEach(g => { const s = NC.vsmoke.shake(t - g.hit); if (!s) return; dx += s.x * P.amp * H; dy += s.y * P.amp * H; z += s.e * P.amp; }); }); if (!z) return; const k = 1 + Math.min(0.08, z * 2.3); x.translate(W / 2 + dx, H / 2 + dy); x.scale(k, k); x.translate(-W / 2, -H / 2); }
  // 한 장면을 장면 시각 t(초)에: 카메라(천천히 다가가기 등)를 건 뒤 층을 차례로
  function drawScene(x, sc, t, W, H) {
    x.save(); thudShake(x, sc, t, W, H);
    if (sc.cam) { const P = Array.isArray(sc.cam.p) ? sc.cam.p : [0, 1], u = P[0] + (P[1] - P[0]) * clamp01((t + (sc.hi || 0)) / Math.max(0.1, sc.dur + sc.turn + (sc.hi || 0) + (sc.ho || 0))), a = Number(sc.cam.a || 0.06), k = sc.cam.t, s = k === 'out' ? 1 + a * (1 - u) : 1 + a * (k === 'in' ? u : 0.6), mx = (k === 'left' ? -1 : k === 'right' ? 1 : 0) * a * W * 0.5 * (u - 0.5); x.translate(W / 2 + mx, H / 2); x.scale(s, s); x.translate(-W / 2, -H / 2); }
    sc.layers.forEach(L => drawLayer(x, L, t, sc.dur, W, H));
    x.restore();
  }
  // 겹치는 넘김: 장면마다 앞(hi)·뒤(ho)에서 넘김에 걸친 시간
  function halves(S) { S.forEach((s, k) => { s.ho = s.xo ? (s.xt || 0) / 2 : 0; const p = S[(k - 1 + S.length) % S.length]; s.hi = s.xo && S.length > 1 ? (p.xt || 0) / 2 : 0; }); }
  // 미리보기를 다시 만들지 않고 길이만 새로 (자막·소리만 바뀐 때)
  function setTimes(V, tm) { if (tm.list.length !== V.scenes.length) return false; V.scenes.forEach((s, k) => { s.dur = tm.list[k].dur; s.xt = tm.list[k].xt; }); halves(V.scenes); V.total = tm.total; return true; }
  // 겹치는 넘김 때 동영상 소리: 넘김에 걸친 만큼 앞뒤 여분까지 이어 틀고 서로 교차(앞 소리는 작아지고 뒤 소리는 커짐)
  function voiceX(list, x, el) {
    const o = { head: 0, tail: 0, fin: 0.01, fout: 0.01 }; if (!x.xo || el.loop) return o;
    const k = list.indexOf(x), p = list[k - 1], hi = p ? p.xt / 2 : 0, ho = k < list.length - 1 ? x.xt / 2 : 0, d0 = has(el.anim) ? Number(el.anim.d || 0) : 0, tin = Number(el.tin || 0), tout = Number(el.tout || el.dur || 0), sp = Math.max(0.1, Number(el.speed || 1));
    if (hi && d0 < 0.02) { o.head = Math.max(0, Math.min(hi, tin / sp)); o.fin = Math.max(0.01, o.head + hi); }
    if (ho && (tout - tin) / sp >= x.dur - d0 - 0.05) { o.tail = Math.max(0, Math.min(ho, (Number(el.dur || tout) - tin) / sp - (x.dur - d0))); o.fout = Math.max(0.01, ho + o.tail); }
    return o;
  }
  // 시각 T에 보이는 장면: 넘김 중이면 앞 장면 A(장면 시각 ta)와 뒤 장면 B(tb), 넘어간 정도 p
  function pairAt(V, T) {
    const { i, q } = at(V, T), n = V.scenes.length, A = V.scenes[i];
    if (!A.xo) { if (q >= A.dur && A.turn) return { A, B: V.scenes[(i + 1) % n], p: clamp01((q - A.dur) / A.turn), ta: q, tb: q - A.dur - A.turn }; return { A, ta: q }; }
    if (A.ho && q > A.dur - A.ho) return { A, B: V.scenes[(i + 1) % n], p: clamp01((q - A.dur + A.ho) / (2 * A.ho)), ta: q, tb: q - A.dur };
    if (A.hi && q < A.hi) { const P = V.scenes[(i - 1 + n) % n]; return { A: P, B: A, p: clamp01(0.5 + q / (2 * A.hi)), ta: P.dur + q, tb: q }; }
    return { A, ta: q };
  }
  // 영상 전체 시각 T(초)의 화면
  const _tmp = {};
  function off(slot, W, H) { slot += W < 400 ? '@s' : ''; let c = _tmp[slot]; if (!c || c.width !== W || c.height !== H) { c = _tmp[slot] = document.createElement('canvas'); c.width = W; c.height = H; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.filter = 'none'; x.clearRect(0, 0, W, H); return c; }
  function at(V, T) { let acc = 0; for (let i = 0; i < V.scenes.length; i++) { const s = V.scenes[i], u = s.dur + s.turn; if (T < acc + u || i === V.scenes.length - 1) return { i, q: Math.min(T - acc, u), t0: acc }; acc += u; } return { i: 0, q: 0, t0: 0 }; }
  function sceneStarts(V) { let a = 0; return V.scenes.map(s => { const r = a; a += s.dur + s.turn; return r; }); }
  function drawAt(x, V, T) { if (x.canvas && x.canvas._hi) x.canvas._hi(); drawAt0(x, V, T); if (V.noFade) return; const fi = V.fi || 0, fo = V.fo || 0, k = Math.max(fi > 0 && T < fi ? 1 - T / fi : 0, fo > 0 && T > V.total - fo ? 1 - Math.max(0, V.total - 0.034 - T) / fo : 0); if (k > 0.004) { x.save(); x.globalAlpha = Math.min(1, k); x.fillStyle = '#000'; x.fillRect(0, 0, V.W, V.H); x.restore(); } }  /* 영상 처음·끝을 검은 화면에서 서서히 */
  function drawAt0(x, V, T) {
    const { W, H } = V; const { A, B, p, ta, tb } = pairAt(V, T);
    x.save(); x.fillStyle = A.bg; x.fillRect(0, 0, W, H);
    if (!B) { drawScene(x, A, ta, W, H); sceneFx(x, V, A, T); drawTracks(x, V, T); x.restore(); return; }
    const ca = off('a', W, H), cb = off('b', W, H); const xa = ca.getContext('2d'), xb = cb.getContext('2d');
    xa.fillStyle = A.bg; xa.fillRect(0, 0, W, H); drawScene(xa, A, ta, W, H); sceneFx(xa, V, A, T);
    xb.fillStyle = B.bg; xb.fillRect(0, 0, W, H); drawScene(xb, B, tb, W, H); sceneFx(xb, V, B, T); /* 다음 장면은 시작 전 시각(−넘김~0)으로: 동영상은 앞쪽을 미리 재생 */
    trans(x, ca, cb, p, A.trans, W, H, B.bg, Math.floor(T * 30), A.tdir); drawTracks(x, V, T); x.restore();
  }
  // 자막·오버레이 트랙 (장면 위에 영상 전체 시간 기준으로 겹침)
  const CAP_STYLES = window.NC && NC.vcap ? NC.vcap.ALL.map(s => [s.id, s.name]) : [['outline', '흰 글자 외곽선'], ['box', '검은 상자'], ['pop', '노란 강조'], ['karaoke', '단어씩 강조'], ['plain', '그림자만'], ['title', '큰 제목'], ['lower', '하단 이름표']];
  function wrapText(x, text, maxW) { const out = []; String(text).split('\n').forEach(par => { let line = ''; par.split(/(\s+)/).forEach(w => { const t = line + w; if (x.measureText(noStar(t)).width > maxW && line.trim()) { out.push(line.trim()); line = w.trim(); } else line = t; }); out.push(line.trim()); }); return out; }
  // 큰 제목(가운데, 살짝 커지며 등장) · 하단 이름표(왼쪽 아래 띠가 밀려 들어옴 — 첫 줄 이름, 다음 줄 직함)
  /* *별표*로 감싼 낱말 = 강조색 (예전 모양에서도). 낱말마다 별표를 붙여 두면 줄이 바뀌어도 이어짐 */
  const emWords = t => String(t || '').replace(/\*([^*\n]+)\*/g, (m, g) => g.split(/(\s+)/).map(w => w.trim() ? `*${w}*` : w).join('')), noStar = t => String(t || '').replace(/\*([^*\n]+)\*/g, '$1');
  function richLine(x, ln, cx, y, fill, acc, stroke) { const S = String(ln).split(/\*([^*]+)\*/).map((q, i) => ({ q, em: i % 2, w: x.measureText(q).width })).filter(q => q.q); if (S.length < 2 && !(S[0] && S[0].em)) { if (stroke) x.strokeText(noStar(ln), cx, y); x.fillStyle = fill; x.fillText(noStar(ln), cx, y); return; } const al = x.textAlign; x.textAlign = 'left'; let X = cx - (al === 'left' ? 0 : S.reduce((p, q) => p + q.w, 0) / 2); const X0 = X; if (stroke) S.forEach(q => { x.strokeText(q.q, X, y); X += q.w; }); X = X0; S.forEach(q => { x.fillStyle = q.em ? acc : fill; x.fillText(q.q, X, y); X += q.w; }); x.textAlign = al; }
  function drawTitle(x, c, u, d, W, H, sz, st) {
    const fam = `"${c.font || 'Pretendard'}", "Pretendard", sans-serif`, ein = ease(clamp01(u / 0.45)), eout = clamp01((d - u) / 0.3);
    if (st === 'title') { const S = sz * 1.9; x.font = `900 ${S}px ${fam}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const lines = wrapText(x, emWords(c.text), W * 0.86), lh = S * 1.2, mid = c.pos === 'top' ? H * 0.22 : c.pos === 'bottom' ? H * 0.74 : H * 0.5, y0 = mid - (lines.length - 1) * lh / 2, sc = 0.9 + 0.1 * ein;
      x.save(); x.globalAlpha *= Math.min(c.fi === 0 ? 1 : ein, c.fo === 0 ? 1 : eout); x.translate(W / 2, mid); x.scale(sc, sc); x.translate(-W / 2, -mid); lines.forEach((ln, i) => { const y = y0 + i * lh; x.lineWidth = S * 0.14; x.strokeStyle = 'rgba(0,0,0,.85)'; richLine(x, ln, W / 2, y, c.color || '#fff', c.acc || '#FFD34D', true); }); x.restore(); hitAt(c, W, H, W * 0.07, y0 - lh / 2, W * 0.86, lh * lines.length); return; }
    const parts = noStar(c.text).split('\n'), rest = parts.slice(1).filter(Boolean), padX = sz * 0.63, padY = sz * 0.4, mx = W * 0.06, room = W * 0.86 - padX * 2 - sz * 0.3; let S1 = sz * 1.05, S2 = sz * 0.68;
    x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.font = `800 ${S1}px ${fam}`; let w1 = x.measureText(parts[0] || '').width; if (w1 > room) { S1 *= room / w1; w1 = room; } x.font = `500 ${S2}px ${fam}`; let w2 = Math.max(0, ...rest.map(t => x.measureText(t).width)); if (w2 > room) { S2 *= room / w2; w2 = room; }
    const bw = Math.min(W * 0.88, Math.max(w1, w2) + padX * 2 + S1 * 0.25), bh = padY * 2 + S1 + rest.length * S2 * 1.3, by = (c.pos === 'top' ? H * 0.16 : c.pos === 'middle' ? H * 0.5 : (H > W * 1.3 ? H * 0.68 : H * 0.8)) - bh / 2, bx = mx - (c.fi === 0 ? 0 : 1 - ein) * (bw + mx); hitAt(c, W, H, mx, by, bw, bh);
    x.save(); x.globalAlpha *= c.fo === 0 ? 1 : eout; x.fillStyle = 'rgba(20,27,58,.92)'; x.fillRect(bx, by, bw, bh); x.fillStyle = c.acc || '#FFD34D'; x.fillRect(bx, by, S1 * 0.18, bh); x.beginPath(); x.rect(bx, by, bw, bh); x.clip();
    x.fillStyle = '#fff'; x.font = `800 ${S1}px ${fam}`; x.fillText(parts[0] || '', bx + padX + S1 * 0.1, by + padY + S1 * 0.86); x.font = `500 ${S2}px ${fam}`; x.fillStyle = 'rgba(255,255,255,.88)'; rest.forEach((t, i) => x.fillText(t, bx + padX + S1 * 0.1, by + padY + S1 + S2 * 1.2 * (i + 1))); x.restore();
  }
  const hitAt = (c, W, H, X, Y, w, h) => { if (c.id && NC.vcap) NC.vcap.HIT.set(c.id, [X / W, Y / H, w / W, h / H]); };
  /* 결과 화면에서 끌어 옮긴 만큼(dx·dy, 화면 비율) 옮겨 그림 */
  /* 타임라인에 얹은 것(자막·로고·겹친 클립)의 나타나기·계속·사라지기·길 — 따로 그린 뒤 요소와 같은 방식(drawLayer)으로 움직임 (12/20) */
  const onA = a => a && a.t && a.t !== 'none' ? a : null, itMoves = o => !!(o.mv || onA(o.anim) || onA(o.animOut) || onA(o.animLoop)), NOMV = { anim: null, animOut: null, animLoop: null, mv: null };
  const itStill = (o, u, d) => { const A = onA(o.anim), O = onA(o.animOut); return !o.mv && !onA(o.animLoop) && (!A || u >= Number(A.d || 0) + Number(A.s || 0.8)) && (!O || u <= d - Number(O.at || 0) - Number(O.s || 0.6)); };
  function itemPose(x, o, u, d, W, H, blend, paint) { const c = off('itm', W, H), b = paint(c.getContext('2d')) || [0, 0, W, H], A = onA(o.anim); x.save(); if (blend) x.globalCompositeOperation = blend; drawLayer(x, { cv: c, ox: 0, oy: 0, box: { x: b[0], y: b[1], w: b[2], h: b[3] }, cx: b[0] + b[2] / 2, cy: b[1] + b[3] / 2, anim: isThud(A) ? Object.assign({}, A, { t: 'slam' }) : A, out: onA(o.animOut), loop: onA(o.animLoop), mv: o.mv }, u, d, W, H); x.restore(); }
  function drawCaption(x, c, T, W, H) {
    let u = T - c.at, d = Number(c.dur || 2.5); if (u < 0 || u > d) return; if (c.kf) c = itNow(c, T);
    const op9 = c.opacity == null ? 1 : Number(c.opacity); if (itMoves(c) || op9 < 1) { const q = Object.assign({}, c, NOMV, { opacity: 1 }); if (op9 < 1 || !itStill(c, u, d)) { if (op9 <= 0.002) return; const ga = x.globalAlpha; x.globalAlpha = ga * op9; itemPose(x, c, u, d, W, H, '', xc => { drawCaption(xc, q, T, W, H); const b = c.id && NC.vcap && NC.vcap.HIT.get(c.id); return b && [b[0] * W, b[1] * H, b[2] * W, b[3] * H]; }); x.globalAlpha = ga; return; } c = q; }
    if (c.fit && NC.vcap) { const s0 = NC.vcap.get(c.style), r = s0 && Number(s0.dur) > 0 ? Number(s0.dur) : 0; if (r && Math.abs(r - d) > 0.01) { const k = r / d; c = Object.assign({}, c, { at: 0, dur: r }); T = u * k; u = T; d = r; } } const dx = Number(c.dx || 0), dy = Number(c.dy || 0);
    if (!dx && !dy) { drawCap0(x, c, T, W, H); return; }
    x.save(); x.translate(dx * W, dy * H); drawCap0(x, c, T, W, H); x.restore(); const b = c.id && NC.vcap && NC.vcap.HIT.get(c.id); if (b) NC.vcap.HIT.set(c.id, [b[0] + dx, b[1] + dy, b[2], b[3]]);
  }
  function drawCap0(x, c, T, W, H) {
    if (NC.vcap && NC.vcap.isNew(c.style)) { NC.vcap.draw(x, c, T, W, H); return; }  /* 자막 템플릿(vcaps.js) */
    const u = T - c.at, d = Number(c.dur || 2.5); if (u < 0 || u > d) return;
    const fade = Math.min(1, c.fi === 0 ? 1 : u / 0.18, c.fo === 0 ? 1 : (d - u) / 0.18), sz = Math.round(Math.min(W, H) * Number(c.size || 0.065)), st = c.style || 'outline';
    if (st === 'title' || st === 'lower') { x.save(); drawTitle(x, c, u, d, W, H, sz, st); x.restore(); return; }
    x.save(); x.globalAlpha = Math.max(0, fade); x.font = `${c.weight || 800} ${sz}px "${c.font || 'Pretendard'}", "Pretendard", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    const acc9 = c.acc || '#FFD34D', lines = wrapText(x, emWords(c.text), W * (H > W * 1.3 ? 0.72 : 0.86)), lh = sz * 1.25, y0 = (c.pos === 'top' ? H * 0.14 : c.pos === 'middle' ? H * 0.5 : (H > W * 1.3 ? H * 0.70 : H * 0.84)) - (lines.length - 1) * lh / 2; /* 세로(숏츠·릴스): 아래 앱 단추·설명 글(약 22%) 위로 */
    { const mw = Math.max(0, ...lines.map(l => x.measureText(noStar(l)).width)); hitAt(c, W, H, W / 2 - mw / 2 - sz * 0.3, y0 - lh / 2, mw + sz * 0.6, lh * lines.length); }
    let wordIx = 0; const words = (c.text || '').split(/\s+/).filter(Boolean), shown = st === 'karaoke' ? Math.min(words.length, Math.floor(u / Math.max(0.15, d * 0.85 / Math.max(1, words.length))) + 1) : 1e9;
    lines.forEach((ln, i) => {
      const y = y0 + i * lh, w = x.measureText(noStar(ln)).width;
      if (st === 'box') { x.fillStyle = 'rgba(10,12,18,.72)'; const ph = sz * 0.35, r = sz * 0.25; x.beginPath(); if (x.roundRect) x.roundRect(W / 2 - w / 2 - ph, y - lh / 2, w + ph * 2, lh, r); else x.rect(W / 2 - w / 2 - ph, y - lh / 2, w + ph * 2, lh); x.fill(); richLine(x, ln, W / 2, y, c.color || '#fff', acc9); return; }
      if (st === 'karaoke') { let cx = W / 2 - w / 2; x.textAlign = 'left'; ln.split(/(\s+)/).forEach(tok0 => { const tok = noStar(tok0), em9 = tok !== tok0, tw = x.measureText(tok).width; if (tok.trim()) { const on = wordIx < shown, cur = wordIx === shown - 1; x.lineWidth = sz * 0.16; x.strokeStyle = '#000'; x.strokeText(tok, cx, y); x.fillStyle = cur || (em9 && on) ? acc9 : on ? c.color || '#fff' : 'rgba(255,255,255,.35)'; x.fillText(tok, cx, y); wordIx++; } cx += tw; }); x.textAlign = 'center'; return; }
      if (st === 'plain') { x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = sz * 0.3; x.shadowOffsetY = sz * 0.06; richLine(x, ln, W / 2, y, c.color || '#fff', acc9); x.shadowColor = 'transparent'; return; }
      const sc = st === 'pop' ? 1 + 0.12 * Math.max(0, 1 - u / 0.25) : 1; x.save(); x.translate(W / 2, y); x.scale(sc, sc);
      x.lineWidth = sz * (st === 'pop' ? 0.2 : 0.16); x.strokeStyle = st === 'pop' ? '#141821' : '#000'; if (st === 'pop') richLine(x, ln, 0, 0, c.acc || c.color || '#FFD34D', '#ffffff', true); else richLine(x, ln, 0, 0, c.color || '#fff', acc9, true); x.restore();
    });
    x.restore();
  }
  // 오버레이(로고·사진): 위치(9곳)·크기(가로 비율)·투명도, 처음·끝 0.3초 서서히
  /* 겹친 것의 자리: full = 화면 가득 · free = 재생창에서 잡아 둔 자리(x·y = 가운데, scale = 너비, ar = 가로세로 비율, rot = 도) · 나머지 = 아홉 자리 */
  const ovClip = o => !!(o.L || o.vid || o.cl);
  const ovNat = o => o.L ? [(o.L.vEl && o.L.vEl.videoWidth) || 16, (o.L.vEl && o.L.vEl.videoHeight) || 9] : o.img && o.img.naturalWidth ? [o.img.naturalWidth, o.img.naturalHeight] : [16, 9];
  function ovBox(o, W, H) {
    const clip = ovClip(o), p = o.pos || (clip ? 'full' : 'tr'); if (p === 'full') return { x: 0, y: 0, w: W, h: H, full: true, rot: Number(o.rot || 0) }; const [iw, ih] = ovNat(o), w = W * Number(o.scale || (clip ? 0.36 : 0.18)), h0 = Number(o.ar) > 0 ? w / Number(o.ar) : w * ih / iw, m = Math.min(W, H) * 0.04;
    if (p === 'free') return { x: Number(o.x == null ? 0.5 : o.x) * W - w / 2, y: Number(o.y == null ? 0.5 : o.y) * H - h0 / 2, w, h: h0, rot: Number(o.rot || 0) };
    const h = o.L ? Math.min(H * 0.9, h0) : h0; return { x: p[1] === 'l' ? m : p[1] === 'r' ? W - w - m : (W - w) / 2, y: p[0] === 't' ? (o.safe ? H * 0.12 : m) : p[0] === 'b' ? H - h - (o.safe ? H * 0.2 : m) : (H - h) / 2, w, h, rot: Number(o.rot || 0) };
  }
  function ovTurn(x, b) { if (!b.rot) return; x.translate(b.x + b.w / 2, b.y + b.h / 2); x.rotate(b.rot * Math.PI / 180); x.translate(-b.x - b.w / 2, -b.y - b.h / 2); }
  const ovBlend = o => o.blend && o.blend !== 'normal' ? o.blend : 'source-over';
  function drawOverlay(x, o, T, W, H) {
    if (o.kf) { if (T < o.at || T > Number(o.at) + Number(o.dur || 3)) return; o = itNow(o, T); }
    if (ovClip(o) ? itMoves(o) : itMoves(o) && (onA(o.anim) || onA(o.animOut) || onA(o.animLoop))) { const u = T - o.at, d = Number(o.dur || 3); if (u < 0 || u >= d) return; const q = Object.assign({}, o, NOMV); if (!itStill(o, u, d)) { q.blend = ''; itemPose(x, o, u, d, W, H, ovBlend(o), xc => { drawOverlay(xc, q, T, W, H); const b = ovBox(o, W, H); return [b.x, b.y, b.w, b.h]; }); return; } o = q; }
    if (ovClip(o)) { const u = T - o.at, d = Number(o.dur || 3), v = o.L && o.L.vEl; if (u < 0 || u >= d || (o.L ? !v || !v.videoWidth : !o.img || !o.img.naturalWidth)) return; const b = ovBox(o, W, H), rad = b.full || (o.pos === 'free' && !o.rr) ? 0 : Math.min(W, H) * 0.018;
      x.save(); x.globalAlpha *= (o.opacity == null ? 1 : Number(o.opacity)) * (o.fi ? Math.min(1, u / o.fi) : 1) * (o.fo ? Math.min(1, (d - u) / o.fo) : 1); x.globalCompositeOperation = ovBlend(o); ovTurn(x, b);
      const C = o.crop, e = C ? { x: b.x + b.w * C[0] / 100, y: b.y + b.h * C[1] / 100, w: b.w * Math.max(0.02, 1 - (C[0] + C[2]) / 100), h: b.h * Math.max(0.02, 1 - (C[1] + C[3]) / 100) } : b, path = () => { x.beginPath(); if (rad && x.roundRect) x.roundRect(e.x, e.y, e.w, e.h, rad); else x.rect(e.x, e.y, e.w, e.h); };
      if (o.sh && !b.full) { x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = Math.min(W, H) * 0.03; x.shadowOffsetY = Math.min(W, H) * 0.008; x.fillStyle = '#000'; path(); x.fill(); x.restore(); }
      x.save(); if (C) { path(); x.clip(); } if (o.flip) { const mx = b.x + b.w / 2, my = b.y + b.h / 2; x.translate(mx, my); x.scale(/h/.test(o.flip) ? -1 : 1, /v/.test(o.flip) ? -1 : 1); x.translate(-mx, -my); } 
      if (o.L) { const D = o.L.video; D.box = b; D.kx = W / 1000; D.rad = rad; if (D.el.fit === 'contain' && b.full) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); } drawVideo(x, o.L, o.mk || o.fx || o.cp || o.st ? Object.assign({}, D.el, { fx: o.fx, mk: o.mk, cp: o.cp, _sto: o.st && NC.track ? NC.track.off(o.st, itClock(o, T - Number(o.at || 0))) : null }) : null); }
      else { const im = o.img, iw = im.naturalWidth, ih = im.naturalHeight, pic = (y, b, q, fx) => { const k = (o.fit === 'contain' ? Math.min : Math.max)(b.w / iw, b.h / ih), w = iw * k, h = ih * k, fl = fx && o.fx ? vFilter(o, W / 1000 * q) : 'none', r9 = rad * q; y.save(); y.beginPath(); if (r9 && y.roundRect) y.roundRect(b.x, b.y, b.w, b.h, r9); else y.rect(b.x, b.y, b.w, b.h); y.clip(); if (fl !== 'none') y.filter = fl; y.drawImage(im, b.x + (b.w - w) / 2, b.y + (b.h - h) / 2, w, h); y.restore(); }; if (NC.grade && NC.grade.need(o)) NC.grade.clip(x, b, o, pic); else pic(x, b, 1, true); }
      x.restore(); if (Number(o.bd) > 0 && !b.full) { x.lineWidth = Math.min(W, H) * Number(o.bd) / 1000; x.strokeStyle = o.bc || '#ffffff'; path(); x.stroke(); } x.restore(); return; }
    const u = T - o.at, d = Number(o.dur || 3); if (u < 0 || u > d || !o.img || !o.img.naturalWidth) return;
    const fade = Math.min(1, o.fi === 0 ? 1 : u / (o.fi || 0.3), o.fo === 0 ? 1 : (d - u) / (o.fo || 0.3)), b = ovBox(o, W, H), { x: px, y: py, w, h } = b;
    x.save(); x.globalAlpha = Math.max(0, fade) * (o.opacity == null ? 1 : Number(o.opacity)); x.globalCompositeOperation = ovBlend(o); ovTurn(x, b);
    if (o.mv) { const q = poseMove(o.mv, u, d, W, H); if (q.al <= 0.002 || q.s <= 0.002) { x.restore(); return; } x.globalAlpha *= q.al; x.translate(px + w / 2 + q.dx, py + h / 2 + q.dy); if (q.rot) x.rotate(q.rot); x.scale(q.s, q.s); x.drawImage(o.img, -w / 2, -h / 2, w, h); }  /* 로고 움직임 (여러 점) */
    else x.drawImage(o.img, px, py, w, h); x.restore();
  }
  /* 효과(vfx.js): 장면에 건 것 → 덮는 영상 → 영상 전체·효과 줄 → 로고·자막 → 자막 위에도 거는 효과 */
  const fxOn = V => window.NC && NC.vfx && !V.noVfx;
  function sceneFx(x, V, S, T) { if (S.vfx && S.vfx.length && fxOn(V)) NC.vfx.scene(x, S.vfx, T, V.W, V.H, 's' + V.scenes.indexOf(S)); }
  /* 보정 레이어(효과 줄의 vfx:'adj'): 그 시간 동안 지금까지 그린 화면 전체에 같은 색 — 밝기·대비 등은 캔버스 필터, 바퀴·곡선·LUT·마스크는 vgrade(NC.grade.clip), 색온도는 클립과 같은 soft-light (12/23) */
  function adjApply(x, V, T, top) {
    const L = (V.fxs || []).filter(o => o.vfx === 'adj' && !!o.top === !!top && T >= Number(o.at || 0) - 1e-6 && T < Number(o.at || 0) + Number(o.dur || 1)); if (!L.length || !x.canvas) return; const W = V.W, H = V.H;
    for (const o0 of L) { const o = o0.kf && NC.kf ? NC.kf.at(o0, T - Number(o0.at || 0)) : o0, f = o.fx || {}; if (!Object.keys(f).length) continue;
      const S = off('adj', W, H); S.getContext('2d').drawImage(x.canvas, 0, 0, W, H); const fl = vFilter(o, W / 1000), b = { x: 0, y: 0, w: W, h: H };
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      if (NC.grade && NC.grade.need(o)) NC.grade.clip(x, b, o, (y, q, k, fx) => { if (fx && fl !== 'none') y.filter = fl; y.drawImage(S, 0, 0, q.w, q.h); y.filter = 'none'; });
      else if (fl !== 'none') { x.filter = fl; x.globalCompositeOperation = 'copy'; x.drawImage(S, 0, 0); x.filter = 'none'; x.globalCompositeOperation = 'source-over'; }
      const tp = Number(f.tmp || 0); if (tp) { x.globalCompositeOperation = 'soft-light'; x.globalAlpha = Math.min(1, Math.abs(tp) / 100) * 0.6; x.fillStyle = tp > 0 ? '#ff9a3c' : '#3c8cff'; x.fillRect(0, 0, W, H); }
      x.restore(); }
  }
  function drawTracks(x, V, T) { (V.overlays || []).forEach(o => { if (ovClip(o)) drawOverlay(x, o, T, V.W, V.H); }); adjApply(x, V, T, false); if (fxOn(V)) { NC.vfx.scene(x, V.vfxAll, T, V.W, V.H, 'all'); NC.vfx.apply(x, V.fxs, T, V.W, V.H, false); } drawTracks0(x, V, T); adjApply(x, V, T, true); if (fxOn(V)) NC.vfx.apply(x, V.fxs, T, V.W, V.H, true); }
  function drawTracks0(x, V, T) { (V.overlays || []).forEach(o => { if (!ovClip(o)) drawOverlay(x, o, T, V.W, V.H); }); (V.captions || []).forEach(c => { if (T < c.at || T > c.at + Number(c.dur || 2.5)) return; if (c._up === undefined) { const tag = q => ['lower', 'lline', 'lpill', 'ltag'].includes(q.style) && (q.pos || 'bottom') === 'bottom' && !q.dx && !q.dy; c._up = tag(c) && V.captions.some(q => q !== c && !q.dx && !q.dy && (q.pos || 'bottom') === 'bottom' && (!NC.vcap || NC.vcap.speech(q.style)) && Number(q.at) < Number(c.at) + Number(c.dur || 2.5) - 0.05 && Number(q.at) + Number(q.dur || 2.5) > Number(c.at) + 0.05) ? -0.15 : 0; } if (c._up) { const dy0 = c.dy; c.dy = c._up; drawCaption(x, c, T, V.W, V.H); if (dy0 === undefined) delete c.dy; else c.dy = dy0; } else drawCaption(x, c, T, V.W, V.H); }); }
  // 넘김 효과 (A 앞 장면, B 다음 장면, p 진행률)
  // 반평면으로 다각형 자르기 (keep: 점이 남는 쪽이면 참) — 책장 넘기기 접힘선
  function clipPoly(pts, side) { const out = []; for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length], sa = side(a), sb = side(b); if (sa >= 0) out.push(a); if ((sa >= 0) !== (sb >= 0)) { const t = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return out; }
  const polyPath = (x, pts) => { x.beginPath(); pts.forEach((q, k) => k ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); };
  // 접어 넘기기: 모서리 C가 P로 옮겨 감 (접힘선 = C·P의 수직이등분선). back = 뒷면 'mirror'(앞 장면을 옅게 비춤) | 종이색
  function fold(x, A, B, W, H, C, P, back) {
    const dx = P[0] - C[0], dy = P[1] - C[1], L = Math.hypot(dx, dy); if (L < 1) { x.drawImage(A, 0, 0, W, H); return; }
    const n = [-dx / L, -dy / L], M = [(C[0] + P[0]) / 2, (C[1] + P[1]) / 2], side = q => (q[0] - M[0]) * n[0] + (q[1] - M[1]) * n[1];
    const rect = [[0, 0], [W, 0], [W, H], [0, H]], keep = clipPoly(rect, q => -side(q)), lift = clipPoly(rect, side), refl = q => { const d = 2 * side(q); return [q[0] - d * n[0], q[1] - d * n[1]]; };
    x.drawImage(B, 0, 0, W, H);
    const sw = Math.max(W, H) * 0.06, g0 = x.createLinearGradient(M[0], M[1], M[0] + n[0] * sw, M[1] + n[1] * sw); g0.addColorStop(0, 'rgba(0,0,0,0.38)'); g0.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g0; x.fillRect(0, 0, W, H);  // 넘어간 자리 그림자
    if (keep.length > 2) { x.save(); polyPath(x, keep); x.clip(); x.drawImage(A, 0, 0, W, H); x.restore(); }
    const flap = lift.map(refl).filter(q => isFinite(q[0])); if (flap.length < 3) return;
    x.save(); x.shadowColor = 'rgba(0,0,0,0.35)'; x.shadowBlur = Math.max(4, W * 0.012); polyPath(x, flap); x.fillStyle = back === 'mirror' ? '#fbfaf7' : '#f4f1ea'; x.fill(); x.restore();
    x.save(); polyPath(x, flap); x.clip();
    if (back === 'mirror') { const R = [1 - 2 * n[0] * n[0], -2 * n[0] * n[1], -2 * n[0] * n[1], 1 - 2 * n[1] * n[1]], c0 = 2 * (M[0] * n[0] + M[1] * n[1]); x.save(); x.transform(R[0], R[1], R[2], R[3], c0 * n[0], c0 * n[1]); x.globalAlpha = 0.22; x.drawImage(A, 0, 0, W, H); x.restore(); }
    const fl = Math.max(W, H) * 0.35, g1 = x.createLinearGradient(M[0], M[1], M[0] - n[0] * fl, M[1] - n[1] * fl); g1.addColorStop(0, 'rgba(255,255,255,0.5)'); g1.addColorStop(0.25, 'rgba(0,0,0,0.04)'); g1.addColorStop(1, 'rgba(0,0,0,0.22)'); x.fillStyle = g1; x.fillRect(0, 0, W, H);  // 말린 종이 음영
    x.restore();
  }
  // 하트·별 모양 (지름 1 기준, 가운데 0,0)
  function shapePath(kind) { const p = new Path2D(); if (kind === 'heart') { p.moveTo(0, 0.32); p.bezierCurveTo(-0.55, -0.05, -0.38, -0.5, 0, -0.22); p.bezierCurveTo(0.38, -0.5, 0.55, -0.05, 0, 0.32); } else { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.2 : 0.5; k ? p.lineTo(Math.cos(a) * r, Math.sin(a) * r) : p.moveTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); } return p; }
  const SHAPES = {};
  /* ---------- 강렬·화려 넘김 (12/15) ---------- p=0은 앞 장면 그대로, p=1은 다음 장면 그대로. 흔들림·조각은 모두 p와 고정 난수로 정해 미리보기와 저장본이 같음. 번쩍임은 한 번씩만(눈이 편하게) */
  /* 여러 장을 고르게 겹친 흐림: 크기(sp)와 돌기(rs)가 퍼짐 */
  function smear(x, c, W, H, s, sp, n, rot, rs, dx, dy) { if (n > 6 && W >= 400 && sp + (rs || 0) > 0.14) { const w2 = Math.round(W / 2), h2 = Math.round(H / 2), q = off('smr', w2, h2); smear0(q.getContext('2d'), c, w2, h2, s, sp, n, rot, rs, (dx || 0) / 2, (dy || 0) / 2); x.drawImage(q, 0, 0, W, H); return; } /* 많이 흐릴 때는 절반 크기로 그려 4배 빠르게 */ smear0(x, c, W, H, s, sp, n, rot, rs, dx, dy); }
  function smear0(x, c, W, H, s, sp, n, rot, rs, dx, dy) { for (let k = 0; k < n; k++) { const u = n > 1 ? k / (n - 1) : 0, z = s * (1 + sp * u); x.save(); x.globalAlpha = 1 / (k + 1); x.translate(W / 2 + (dx || 0), H / 2 + (dy || 0)); if (rot || rs) x.rotate((rot || 0) + (rs || 0) * (u - 0.5)); x.scale(z, z); x.drawImage(c, -W / 2, -H / 2, W, H); x.restore(); } }
  const coverS = (a, W, H) => Math.abs(Math.cos(a)) + Math.abs(Math.sin(a)) * Math.max(W / H, H / W);  /* 돌려도 모서리가 비지 않는 크기 */
  const white = (x, W, H, a, col) => { if (a > 0.003) { x.save(); x.globalAlpha = Math.min(1, a); x.fillStyle = col || '#fff'; x.fillRect(0, 0, W, H); x.restore(); } };
  const polyIn = (x, pts, f) => { x.save(); x.beginPath(); pts.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.clip(); f(); x.restore(); };
  function glowLine(x, pts, w, al, cols) { x.save(); x.globalCompositeOperation = 'lighter'; x.lineJoin = 'round'; x.lineCap = 'round'; cols.forEach(([c, k, a]) => { x.globalAlpha = al * a; x.strokeStyle = c; x.lineWidth = w * k; x.beginPath(); pts.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.stroke(); }); x.restore(); }
  /* 유리 조각: 부딪힌 점에서 퍼지는 금 + 고리 (가로세로 비율마다 한 번만 만듦, 0~1 좌표) */
  const shardC = new Map();
  function shards(ar) {
    const key = ar.toFixed(3); if (shardC.has(key)) return shardC.get(key); const n = 15, R = [0, 0.1, 0.24, 0.44, 0.72, 1.5], cx = 0.5, cy = 0.46, H = 1, W = ar, P = R.map((r, j) => Array.from({ length: n }, (q, i) => { const a = (i + (rnd(i, j + 3) - 0.5) * 0.55) / n * Math.PI * 2, rr = r * (0.82 + rnd(i * 3, j) * 0.36) * Math.hypot(W, H) * 0.62; return [cx * W + Math.cos(a) * rr, cy * H + Math.sin(a) * rr]; })), out = [];
    for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) { const i2 = (i + 1) % n, q = j ? [P[j][i], P[j][i2], P[j + 1][i2], P[j + 1][i]] : [[cx * W, cy * H], P[1][i2], P[1][i]]; let pts = q; [[0, 1, 0], [0, -1, W], [1, 1, 0], [1, -1, H]].forEach(([ax, sg, v]) => { pts = clipPoly(pts, z => sg > 0 ? z[ax] - v : v - z[ax]); }); if (pts.length < 3) continue;
      const c = pts.reduce((a, z) => [a[0] + z[0] / pts.length, a[1] + z[1] / pts.length], [0, 0]), xs = pts.map(z => z[0]), ys = pts.map(z => z[1]); out.push({ pts, c, j, s: out.length, b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], d: Math.hypot(c[0] - cx * W, c[1] - cy * H) }); }
    const o = { L: out, c: [cx * W, cy * H] }; shardC.set(key, o); return o;
  }
  /* 불길이 번지는 순서(0~1) 무늬 */
  const fireC = new Map();
  function fire(ar) {
    const key = ar.toFixed(2); if (fireC.has(key)) return fireC.get(key); const gw = ar >= 1 ? 240 : Math.round(240 * ar), gh = Math.round(gw / ar), N = new Float32Array(gw * gh), vn = (u, v, sd) => { const a = Math.floor(u), b = Math.floor(v), f = u - a, g = v - b, sx = f * f * (3 - 2 * f), sy = g * g * (3 - 2 * g), r = (i, j) => rnd(a + i + sd * 57, b + j + sd * 13); return (r(0, 0) * (1 - sx) + r(1, 0) * sx) * (1 - sy) + (r(0, 1) * (1 - sx) + r(1, 1) * sx) * sy; };
    let mn = 9, mx = -9; for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const u = x / gh, v = y / gh, n = vn(u * 4, v * 4, 1) * 0.5 + vn(u * 9, v * 9, 2) * 0.28 + vn(u * 21, v * 21, 3) * 0.15 + vn(u * 46, v * 46, 4) * 0.07, k = n + (1 - v) * 0.55 + Math.abs(x / gw - 0.5) * 0.12; N[y * gw + x] = k; mn = Math.min(mn, k); mx = Math.max(mx, k); }
    for (let i = 0; i < N.length; i++) N[i] = (N[i] - mn) / (mx - mn); const o = { gw, gh, N }; fireC.set(key, o); return o;
  }
  const zig = (W, H, sd) => Array.from({ length: 12 }, (q, i) => [W * (0.5 + (i === 0 ? 0.1 : i === 11 ? -0.1 : 0.1 - i / 11 * 0.2 + (rnd(i, sd) - 0.5) * 0.2 * (i % 2 ? 1 : -1) * 1.1)), H * (i / 11)]);
  const POWER = {
    /* 다음 장면이 크게 떨어져 화면에 쾅 — 흔들림 + 충격 고리 + 사방으로 뻗는 선 */
    slam(x, A, B, p, W, H, full) {
      const hit = 0.45, hy = Math.hypot(W, H);
      if (p < hit) { const q = clamp01((p - 0.05) / (hit - 0.05)), f = q * q * q; smear(x, A, W, H, 1 + 0.05 * p / hit, 0.04 * q, 3); white(x, W, H, 0.55 * q, '#000'); if (q > 0) { x.save(); x.globalAlpha = clamp01(q * 2.2); const s = 3.1 - 2.1 * f; x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = W * 0.03; x.translate(W / 2, H / 2); x.rotate(-0.16 * (1 - f)); x.scale(s, s); x.drawImage(B, -W / 2, -H / 2, W, H); x.restore(); } return; }
      const a = (p - hit) / (1 - hit), k = Math.pow(1 - a, 2.4), dx = Math.sin(a * 40) * W * 0.028 * k, dy = Math.cos(a * 47) * H * 0.034 * k; smear(x, B, W, H, 1 + 0.085 * k, 0.05 * k, k > 0.02 ? 3 : 1, Math.sin(a * 33) * 0.012 * k, 0, dx, dy);
      if (a < 0.99) { const e = ease(a); x.save(); x.translate(W / 2, H / 2); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 36; i++) { const t = (i + rnd(i, 2)) / 36 * Math.PI * 2, r0 = hy * (0.12 + 0.5 * e) * (0.8 + 0.4 * rnd(i, 5)), L = hy * 0.16 * (0.4 + rnd(i, 9)) * (1 - a); x.globalAlpha = 0.75 * (1 - a) * (1 - a); x.strokeStyle = i % 3 ? '#fff' : '#ffd27a'; x.lineWidth = W * 0.004 * (0.5 + rnd(i, 7) * 1.6); x.beginPath(); x.moveTo(Math.cos(t) * r0, Math.sin(t) * r0); x.lineTo(Math.cos(t) * (r0 + L), Math.sin(t) * (r0 + L)); x.stroke(); } x.globalAlpha = 0.8 * Math.pow(1 - a, 2); x.strokeStyle = '#fff'; x.lineWidth = hy * 0.03 * (1 - a) + 1; x.beginPath(); x.arc(0, 0, hy * 0.58 * e, 0, Math.PI * 2); x.stroke(); x.restore(); }
      white(x, W, H, 0.8 * Math.pow(clamp01(1 - a * 3.2), 1.5));
    },
    /* 가운데서 퍼지는 충격파 고리 — 고리 안은 다음 장면, 고리 자리는 화면이 부풀어 일그러짐 */
    shock(x, A, B, p, W, H, full) {
      const hy = Math.hypot(W, H) / 2, bw = hy * 0.26, R = -bw * 0.1 + (hy + bw * 1.15) * Math.pow(clamp01((p - 0.08) / 0.92), 0.85) - (p < 0.08 ? bw : 0), N = 12, cx = W / 2, cy = H / 2, pre = clamp01(p / 0.1), wob = p < 0.12 ? Math.sin(p / 0.12 * Math.PI) * 0.05 : 0;
      smear(x, A, W, H, 1 - 0 + wob, 0.02 * pre * (1 - p), p > 0.01 && p < 0.99 ? 2 : 1);
      if (R > 0) { x.save(); x.beginPath(); x.arc(cx, cy, Math.max(0.1, R), 0, Math.PI * 2); x.clip(); smear(x, B, W, H, 1 + 0.1 * Math.pow(1 - p, 2), 0, 1); x.restore(); }
      if (p > 0.04 && p < 0.995) { for (let k = 0; k < N; k++) { const r0 = R - bw * 0.35 + bw * k / N, r1 = r0 + bw / N + 1; if (r1 <= 0) continue; const u = (k + 0.5) / N, m = 1 + 0.2 * Math.sin(Math.PI * u) * (1 - 0.35 * p), src = r0 + bw / N / 2 < R ? B : A; x.save(); x.beginPath(); x.arc(cx, cy, r1, 0, Math.PI * 2); if (r0 > 0) x.arc(cx, cy, r0, 0, Math.PI * 2, true); x.clip(); x.translate(cx, cy); x.scale(m, m); x.drawImage(src, -cx, -cy, W, H); x.restore(); }
        if (R > 1) { const g = x.createRadialGradient(cx, cy, Math.max(0, R - bw * 0.35), cx, cy, R + bw * 0.5), al = 0.85 * (1 - p * 0.7); g.addColorStop(0, 'rgba(120,190,255,0)'); g.addColorStop(0.38, `rgba(255,255,255,${al})`); g.addColorStop(0.52, `rgba(110,180,255,${al * 0.55})`); g.addColorStop(1, 'rgba(40,90,255,0)'); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; } }
      white(x, W, H, 0.7 * Math.pow(clamp01(1 - Math.abs(p - 0.1) / 0.1), 1.4));
    },
    /* 앞 장면에 금이 가고 유리처럼 깨져 조각이 쏟아짐 */
    shatter(x, A, B, p, W, H, full) {
      const S = shards(W / H), k = H, cr = 0.24, t = clamp01((p - cr) / (1 - cr)), ox = S.c[0] * k, oy = S.c[1] * k;
      if (p < cr) { const q = p / cr, j = q > 0.15 && q < 0.6 ? Math.sin(q * 60) * W * 0.006 * (0.6 - q) * 2 : 0; full(A); if (j) x.drawImage(A, j, j * 0.6, W, H); x.lineJoin = 'round'; const reach = ease(clamp01(q * 1.25)) * Math.hypot(W, H) * 0.75; S.L.forEach(s => { if (s.d * k > reach) return; x.beginPath(); s.pts.forEach((z, i) => i ? x.lineTo(z[0] * k, z[1] * k) : x.moveTo(z[0] * k, z[1] * k)); x.closePath(); x.fillStyle = `rgba(${s.s % 2 ? '255,255,255' : '0,0,0'},${0.03 + 0.09 * rnd(s.s, 4)})`; x.globalAlpha = q; x.fill(); x.globalAlpha = 0.55 * clamp01(q * 3); x.strokeStyle = '#10141f'; x.lineWidth = Math.max(1.5, W * 0.0034); x.stroke(); x.globalAlpha = clamp01(q * 3); x.strokeStyle = '#fff'; x.lineWidth = Math.max(1, W * 0.0016); x.stroke(); }); x.globalAlpha = 1; white(x, W, H, 0.55 * clamp01(1 - Math.abs(q - 0.16) / 0.16)); return; }
      smear(x, B, W, H, 1 + 0.1 * Math.pow(1 - t, 2), 0, 1); white(x, W, H, 0.3 * (1 - t), '#000');
      S.L.slice().sort((a, b) => b.d - a.d).forEach(s => { const dl = s.d * 0.16, u = clamp01((t - dl * 0.6) / (1 - dl * 0.6)), al = 1 - clamp01((u - 0.72) / 0.28); if (al <= 0.003) return; const cx = s.c[0] * k, cy = s.c[1] * k, L = Math.hypot(cx - ox, cy - oy) || 1, f = Math.pow(u, 1.25), v = (0.35 + 0.75 * rnd(s.s, 1)) * Math.max(W, H) * 0.75, mx = (cx - ox) / L * f * v, my = (cy - oy) / L * f * v * 0.75 + u * u * H * 0.75, z = 1 + f * (0.25 + 0.95 * rnd(s.s, 2)), b = s.b.map(q => q * k), bw = b[2] - b[0], bh = b[3] - b[1], kx = A.width / W, ky = A.height / H;
        x.save(); x.globalAlpha = al; x.translate(cx + mx, cy + my); x.rotate((rnd(s.s, 3) - 0.5) * 4.2 * f); x.scale(z * (1 - 0.65 * Math.abs(Math.sin(f * 3 * (rnd(s.s, 6) + 0.3)))), z); x.translate(-cx, -cy); x.beginPath(); s.pts.forEach((q, i) => i ? x.lineTo(q[0] * k, q[1] * k) : x.moveTo(q[0] * k, q[1] * k)); x.closePath(); x.save(); x.clip(); if (bw > 0.5 && bh > 0.5) x.drawImage(A, b[0] * kx, b[1] * ky, bw * kx, bh * ky, b[0], b[1], bw, bh); x.fillStyle = `rgba(255,255,255,${0.28 * f * rnd(s.s, 8)})`; x.fillRect(b[0], b[1], bw, bh); x.restore(); x.strokeStyle = 'rgba(235,248,255,.85)'; x.lineWidth = Math.max(1, W * 0.0016); x.stroke(); x.restore(); });
    },
    /* 번개가 내리꽂히고 화면이 번개 모양으로 갈라져 열림 */
    bolt(x, A, B, p, W, H, full) {
      const Z = zig(W, H, 4), c0 = 0.3, t = clamp01((p - c0) / (1 - c0)), e = io(t), w = Math.min(W, H) * 0.012, C = [['#3a6bff', 9, 0.22], ['#7fb2ff', 4, 0.5], ['#ffffff', 1.3, 1]];
      if (p < c0) { const q = p / c0; full(A); white(x, W, H, 0.6 * clamp01(q * 1.8), '#02040f'); const n = clamp01((q - 0.3) / 0.55) * 11, m = Math.floor(n), P2 = Z.slice(0, m + 1); if (m < 11) { const a = Z[m], b = Z[m + 1]; P2.push([a[0] + (b[0] - a[0]) * (n - m), a[1] + (b[1] - a[1]) * (n - m)]); } if (n > 0) { glowLine(x, P2, w, 1, C); [3, 6, 8].forEach((i, z) => { if (n < i) return; const b0 = Z[i], sg = z % 2 ? 1 : -1, br = [b0]; for (let j = 1; j < 5; j++) br.push([b0[0] + sg * W * 0.06 * j * (0.7 + rnd(j, i)), b0[1] + H * 0.045 * j * (0.6 + rnd(i, j))]); glowLine(x, br, w * 0.5, 0.8, C); }); } white(x, W, H, 0.85 * clamp01((q - 0.85) / 0.15), '#e9f1ff'); return; }
      smear(x, B, W, H, 1 + 0.12 * (1 - e), 0, 1); const d = e * W * 0.66, sh = Math.sin(t * 46) * W * 0.01 * Math.pow(1 - t, 3);
      [[-1, [[-W * 0.2, -2], ...Z.map(z => [z[0], z[1] === 0 ? -2 : z[1] === H ? H + 2 : z[1]]), [-W * 0.2, H + 2]]], [1, [[W * 1.2, -2], ...Z.map(z => [z[0], z[1] === 0 ? -2 : z[1] === H ? H + 2 : z[1]]), [W * 1.2, H + 2]]]].forEach(([sg, pts]) => { if (t >= 1) return; x.save(); x.translate(W / 2 + sg * d + sh, H / 2); x.rotate(sg * 0.1 * e); x.translate(-W / 2, -H / 2); x.shadowColor = 'rgba(0,0,0,.55)'; polyIn(x, pts, () => x.drawImage(A, 0, 0, W, H)); glowLine(x, Z, w * (1 - 0.5 * t), Math.pow(1 - t, 0.8), C); x.restore(); });
      white(x, W, H, 0.85 * Math.pow(clamp01(1 - t * 3.4), 1.6), '#e9f1ff');
    },
    /* 빛나는 칼날이 비스듬히 지나가고 화면이 두 동강 나 미끄러짐 */
    slash(x, A, B, p, W, H, full) {
      const a0 = [-W * 0.06, H * 0.86], b0 = [W * 1.06, H * 0.14], cut = 0.3, dx = b0[0] - a0[0], dy = b0[1] - a0[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, t = clamp01((p - cut) / (1 - cut)), e = t < 0.18 ? t * 0.12 : 0.0216 + (1 - 0.0216) * Math.pow((t - 0.18) / 0.82, 2.1);
      if (p < cut) { full(A); white(x, W, H, 0.25 * p / cut, '#000'); } else { smear(x, B, W, H, 1 + 0.14 * (1 - ease(t)), 0, 1);
        [[1, [[-W, -H * 2], [W * 2, -H * 2], [W * 2, b0[1] + (W * 2 - b0[0]) * dy / dx], [-W, a0[1] + (-W - a0[0]) * dy / dx]]], [-1, [[-W, H * 3], [W * 2, H * 3], [W * 2, b0[1] + (W * 2 - b0[0]) * dy / dx], [-W, a0[1] + (-W - a0[0]) * dy / dx]]]].forEach(([sg, pts]) => { if (t >= 1) return; const m = e * L * 0.95, n = e * H * 0.5; x.save(); x.translate(sg * ux * m + sg * uy * n, sg * uy * m - sg * ux * n); polyIn(x, pts, () => { x.drawImage(A, 0, 0, W, H); white(x, W, H, 0.25 * (1 - t), '#000'); }); glowLine(x, [a0, b0], Math.min(W, H) * 0.005, 1 - t * 0.6, [['#9fd0ff', 3, 0.5], ['#fff', 1, 1]]); x.restore(); }); }
      const h = clamp01(p / cut), q0 = clamp01(h * 1.5 - 0.5), q1 = clamp01(h * 1.5), fade = p < cut ? 1 : clamp01(1 - t * 3.5); if (fade > 0) { const tail = p < cut ? ease(q0) * 0.7 : 0, P0 = [a0[0] + dx * tail, a0[1] + dy * tail], P1 = [a0[0] + dx * ease(q1), a0[1] + dy * ease(q1)], ww = Math.min(W, H) * 0.022 * fade; x.save(); x.globalCompositeOperation = 'lighter'; [['#2f7bff', 3.2, 0.3], ['#a8d4ff', 1.6, 0.6], ['#fff', 0.7, 1]].forEach(([c, k, al]) => { x.globalAlpha = al * fade; x.fillStyle = c; const mx = (P0[0] * 0.35 + P1[0] * 0.65), my = (P0[1] * 0.35 + P1[1] * 0.65); x.beginPath(); x.moveTo(P0[0], P0[1]); x.lineTo(mx + uy * ww * k, my - ux * ww * k); x.lineTo(P1[0], P1[1]); x.lineTo(mx - uy * ww * k, my + ux * ww * k); x.closePath(); x.fill(); }); x.restore(); }
      white(x, W, H, 0.5 * clamp01(1 - Math.abs(p - cut) / 0.07));
    },
    /* 별빛이 길게 늘어나며 빨려 들어갔다가 다음 장면으로 튀어나옴 */
    warp(x, A, B, p, W, H, full) {
      const m = Math.pow(Math.sin(Math.PI * p), 1.5), hy = Math.hypot(W, H) / 2; if (p < 0.5) { const q = Math.pow(p * 2, 2.4); smear(x, A, W, H, 1 + 1.6 * q, 0.9 * q, q > 0.01 ? 9 : 1, 0.12 * q); } else { const q = Math.pow(2 - 2 * p, 2.4); smear(x, B, W, H, 1 + 0.9 * q, 0.9 * q, q > 0.01 ? 9 : 1, -0.12 * q); }
      if (m < 0.005) return; white(x, W, H, 0.35 * m, '#050a2a'); x.translate(W / 2, H / 2); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 130; i++) { const a = rnd(i, 1) * Math.PI * 2, sp = 0.6 + rnd(i, 2), u = (rnd(i, 3) + p * 1.7 * sp) % 1, r0 = hy * 1.15 * u * u + hy * 0.03, r1 = r0 + hy * (0.08 + 0.75 * m * u) * sp; x.globalAlpha = m * Math.min(1, u * 2) * 0.85; x.strokeStyle = ['#fff', '#bfe0ff', '#7fb4ff', '#ffe3b0'][i % 4]; x.lineWidth = Math.max(0.6, W * 0.0026 * u * sp); x.beginPath(); x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); x.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); x.stroke(); }
      const g = x.createRadialGradient(0, 0, 0, 0, 0, hy * (0.25 + 0.8 * m)); g.addColorStop(0, `rgba(255,255,255,${0.95 * Math.pow(m, 1.6)})`); g.addColorStop(0.35, `rgba(150,200,255,${0.4 * m})`); g.addColorStop(1, 'rgba(60,110,255,0)'); x.globalAlpha = 1; x.fillStyle = g; x.fillRect(-W / 2, -H / 2, W, H);
    },
    /* 소용돌이치며 빨려 들어가고, 이어서 풀려 나오며 다음 장면 */
    vortex(x, A, B, p, W, H, full) {
      const a = p < 0.5 ? Math.pow(p * 2, 2.6) * Math.PI * 1.25 : -Math.pow(2 - 2 * p, 2.6) * Math.PI * 1.25, k = p < 0.5 ? Math.pow(p * 2, 2.6) : Math.pow(2 - 2 * p, 2.6), s = coverS(a, W, H), c = p < 0.5 ? A : B; smear(x, c, W, H, Math.max(1, s * (1 + 0.5 * k)), 0.18 * k, k > 0.005 ? 12 : 1, a, 0.75 * k);
      if (k > 0.01) { const g = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) / 2); g.addColorStop(0, `rgba(255,255,255,${0.55 * k * k})`); g.addColorStop(0.4, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(0,0,0,${0.6 * k})`); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    },
    /* 빨강·초록·파랑이 갈라지며 줌 — 뮤직비디오 느낌 */
    rgb(x, A, B, p, W, H, full) {
      const k = Math.pow(1 - Math.abs(2 * p - 1), 1.6), src = p < 0.5 ? A : B, s = p < 0.5 ? 1 + 0.75 * k : 1 + 0.55 * k; if (k < 0.004) { full(src); return; }
      const d = 0.075 * k, c = off('rgb', W, H), g = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); [['#ff0000', -1, 1 + d], ['#00ff00', 0, 1 + d * 0.5], ['#0000ff', 1, 1]].forEach(([col, o, z]) => { g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; const S = s * z * (1 + 2 * d), dx = o * W * d, dy = o * H * d * 0.25; g.drawImage(src, W / 2 + dx - W * S / 2, H / 2 + dy - H * S / 2, W * S, H * S); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, W, H); x.globalCompositeOperation = 'lighter'; x.drawImage(c, 0, 0); });
      x.globalCompositeOperation = 'source-over'; if (k > 0.25) { const st = Math.floor(p * 18); g.globalCompositeOperation = 'copy'; g.drawImage(x.canvas, 0, 0, x.canvas.width, x.canvas.height, 0, 0, W, H); g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 9; i++) { const y = rnd(st, i * 3) * H, h = H * (0.015 + 0.07 * rnd(st, i * 5)), o = (rnd(st, i * 7) - 0.5) * W * 0.22 * k; x.drawImage(c, 0, y, W, h, o, y, W, h); } }
      white(x, W, H, 0.4 * Math.pow(k, 5));
    },
    /* 아래에서 불길이 번져 올라오며 앞 장면이 타서 사라짐 */
    burn(x, A, B, p, W, H, full) {
      const F = fire(W / H), { gw, gh, N } = F, th = -0.16 + 1.18 * (p * 0.94 + 0.06 * p * p), m = off('bm', gw, gh), gl = off('bg', gw, gh), mx = m.getContext('2d'), gx = gl.getContext('2d'), M = mx.createImageData(gw, gh), G = gx.createImageData(gw, gh), a = M.data, b = G.data;
      for (let i = 0, j = 0; i < N.length; i++, j += 4) { const d = N[i] - th; a[j + 3] = d < -0.012 ? 255 : d > 0.004 ? 0 : 255 * (0.004 - d) / 0.016; if (d > -0.035 && d < 0.16) { if (d < 0.03) { const u = 1 - Math.abs(d + 0.002) / 0.034; b[j] = 255; b[j + 1] = 120 + 130 * u; b[j + 2] = 20 + 150 * u * u; b[j + 3] = 255 * clamp01(u * 1.5); } else { const u = (d - 0.03) / 0.13; b[j] = 90 * (1 - u); b[j + 1] = 22 * (1 - u); b[j + 2] = 4; b[j + 3] = 235 * (1 - u); } } }
      mx.putImageData(M, 0, 0); gx.putImageData(G, 0, 0); full(A); const c = off('bn', W, H), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, W, H); g.globalCompositeOperation = 'source-in'; g.drawImage(B, 0, 0, W, H); g.globalCompositeOperation = 'source-over'; x.drawImage(gl, 0, 0, W, H); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'lighter'; const z = Math.sin(Math.PI * p); x.globalAlpha = 0.75 * z; x.drawImage(gl, 0, 0, W, H); if (W >= 400) { x.filter = `blur(${Math.round(W * 0.012)}px)`; x.globalAlpha = 0.8 * z; x.drawImage(gl, 0, 0, W, H); x.filter = 'none'; }
      for (let i = 0; i < 70; i++) { const u = (rnd(i, 1) + p * (0.8 + rnd(i, 2))) % 1, fy = H * (1.05 - (th + 0.1) * 0.9 - u * 0.5 + (rnd(i, 4) - 0.5) * 0.3), fx = W * (rnd(i, 3) + 0.03 * Math.sin(u * 9 + i)); x.globalAlpha = z * (1 - u); x.fillStyle = i % 3 ? '#ffb347' : '#fff1b8'; const r = W * 0.0022 * (0.6 + rnd(i, 5) * 1.6); x.beginPath(); x.arc(fx, fy, r, 0, 7); x.fill(); }
    },
    /* 빨강·노랑·남색 띠가 비스듬히 휩쓸고 지나가면 다음 장면 (도장 띠 색) */
    stripes(x, A, B, p, W, H, full) {
      if (p <= 0) { full(A); return; } const sk = H * 0.45, C = ['#e0252f', '#ffffff', '#ffc71f', '#123a8c', '#0b0d14'], n = C.length, dl = 0.075, at = i => { const u = expoIO(clamp01((p - i * dl) / (1 - n * dl))) * 0.35 + io(clamp01((p - i * dl) / (1 - n * dl))) * 0.65; return W + sk * 0.5 + 2 - (W + sk + 4) * u; }, side = e => [[e + sk / 2, 0], [W + sk * 2, 0], [W + sk * 2, H], [e - sk / 2, H]];
      const e9 = at(n), push = clamp01(1 - (e9 + sk / 2) / (W + sk)); x.drawImage(A, -W * 0.12 * io(clamp01(p * 1.3)), 0, W * 1.001, H); if (p > 0) { const w0 = W * 0.12 * io(clamp01(p * 1.3)); if (w0 > 0.5) x.drawImage(A, A.width - 2, 0, 2, A.height, W - w0 - 1, 0, w0 + 1, H); }
      C.forEach((c, i) => { const e = at(i); if (e > W + sk / 2) return; x.save(); polyPath(x, side(e)); x.fillStyle = c; x.fill(); x.restore(); const P = side(e), q = x.createLinearGradient(e, 0, e + W * 0.06, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.0)'); });
      if (e9 <= W + sk / 2) polyIn(x, side(e9), () => { const o = W * 0.16 * (1 - push); x.drawImage(B, o, 0, W, H); if (o > 0.5) x.drawImage(B, 0, 0, 2, B.height, 0, 0, o + 1, H); });
    },
    /* 화면이 바둑판 타일로 나뉘어 대각선으로 파도처럼 뒤집힘 */
    tiles(x, A, B, p, W, H, full) {
      if (p <= 0.001 || p >= 0.999) { full(p < 0.5 ? A : B); return; } const cols = W >= H ? 12 : 7, rows = Math.max(3, Math.round(cols * H / W)), cw = W / cols, ch = H / rows, kx = A.width / W, ky = A.height / H; x.fillStyle = '#07090f'; x.fillRect(0, 0, W, H); const T = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const dl = (c / cols + r / rows) / 2 * 0.58 + rnd(r * 17 + c, 3) * 0.05; T.push([r, c, clamp01((p - dl) / 0.37)]); }
      T.sort((a, b) => Math.sin(Math.PI * a[2]) - Math.sin(Math.PI * b[2])).forEach(([r, c, u]) => { const e = io(u), s = Math.sin(Math.PI * e), sx = Math.abs(Math.cos(Math.PI * e)), src = e < 0.5 ? A : B, z = 1 + 0.32 * s; x.save(); x.translate((c + 0.5) * cw, (r + 0.5) * ch - s * H * 0.02); x.rotate(0.22 * s * (rnd(c, r) - 0.5)); x.scale(Math.max(0.004, sx) * z, z); x.drawImage(src, c * cw * kx, r * ch * ky, cw * kx, ch * ky, -cw / 2 - 0.4, -ch / 2 - 0.4, cw + 0.8, ch + 0.8); if (s > 0.01) { x.fillStyle = e < 0.5 ? `rgba(0,0,0,${0.55 * s})` : `rgba(255,255,255,${0.5 * s})`; x.fillRect(-cw / 2 - 0.4, -ch / 2 - 0.4, cw + 0.8, ch + 0.8); } x.restore(); });
    },
    /* 굵은 먹붓이 엇갈려 휩쓸고 지나간 자리에 다음 장면 */
    brush(x, A, B, p, W, H, full) {
      if (p >= 0.999) { full(B); return; } full(A); if (p <= 0.001) return; const n = W >= H ? 4 : 6, bh = H / n, BR = 64, draw = (g, lead) => { for (let r = 0; r < n; r++) { const u = clamp01((p * 1.02 - r * 0.11) / (1 - (n - 1) * 0.11)), e = io(u) * 0.6 + u * 0.4, rt = r % 2; for (let b = -5; b < BR + 5; b++) { const y = r * bh + bh * b / BR, rough = (rnd(b + r * 40, 1) * 0.35 + rnd(Math.floor(b / 7) + r * 9, 2) * 0.55 + Math.abs(b / BR - 0.5) * 0.5) * 0.24, x1 = -0.34 + (1.36 + 0.34) * e - rough * (1 - u * 0.3) + lead * (0.6 + 0.8 * rnd(b, r + 5)); if (x1 <= 0 || u <= 0) continue; const q = Math.min(1.02, u >= 1 ? 1.02 : x1) * W, tilt = Math.sin(b * 0.3 + r) * bh * 0.01; if (rt) g.rect(W - q, y + tilt - 0.5, q, bh / BR + 2); else g.rect(0, y + tilt - 0.5, q, bh / BR + 2); } } };
      const fade = clamp01((1 - p) * 8); x.save(); x.globalAlpha = 0.92 * fade; x.fillStyle = '#0c0d12'; x.beginPath(); draw(x, 0.13); x.fill(); for (let i = 0; i < 46; i++) { const r = Math.floor(rnd(i, 1) * n), u = clamp01((p * 1.02 - r * 0.11) / (1 - (n - 1) * 0.11)), e = io(u) * 0.6 + u * 0.4, q = (-0.2 + 1.6 * e + rnd(i, 2) * 0.16) * W, z = Math.min(W, H) * (0.003 + 0.013 * Math.pow(rnd(i, 3), 3)); if (u <= 0 || u >= 1) continue; x.beginPath(); x.arc(r % 2 ? W - q : q, (r + rnd(i, 4)) * bh, z, 0, 7); x.fill(); } x.restore();
      x.save(); x.beginPath(); draw(x, 0); x.clip(); x.drawImage(B, 0, 0, W, H); x.restore();
    }
  };
  function trans(x, A, B, p, st, W, H, bg, f, dir) {
    if (dir === 'r' && /^(page|peel|cube|stripes|brush)$/.test(st)) { /* 왼쪽에서 넘기기: 좌우를 뒤집어 그린 뒤 다시 뒤집음 */
      const fa = off('fa', W, H), fb = off('fb', W, H), fo = off('fo', W, H), m = (c, s) => { const g = c.getContext('2d'); g.save(); g.translate(W, 0); g.scale(-1, 1); g.drawImage(s, 0, 0, W, H); g.restore(); };
      m(fa, A); m(fb, B); trans(fo.getContext('2d'), fa, fb, p, st, W, H, bg, f, 'l'); x.save(); x.translate(W, 0); x.scale(-1, 1); x.drawImage(fo, 0, 0, W, H); x.restore(); return;
    }
    const U = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }[dir] || [-1, 0], DL = U[0] ? W : H;
    const e = io(p), full = (c, al) => { if (al != null) { x.save(); x.globalAlpha = al; x.drawImage(c, 0, 0, W, H); x.restore(); } else x.drawImage(c, 0, 0, W, H); };
    const zoomed = (c, s, al, rot, n, spread) => { n = n || 1; for (let k = 0; k < n; k++) { const sk = s * (1 + (spread || 0) * k); x.save(); x.globalAlpha = (al == null ? 1 : al) / (n > 1 ? (k === 0 ? 1 : 2.2 * k) : 1); x.translate(W / 2, H / 2); if (rot) x.rotate(rot); x.scale(sk, sk); x.drawImage(c, -W / 2, -H / 2, W, H); x.restore(); } };
    if (POWER[st]) { x.save(); POWER[st](x, A, B, p, W, H, full); x.restore(); return; }
    switch (st) {
      case 'slide': case 'bounce': case 'cover': { const ee = st === 'bounce' ? back(p) : e, d = Math.round(DL * ee), ax = U[0] * d, ay = U[1] * d, bx = ax - U[0] * DL, by = ay - U[1] * DL;
        if (st === 'cover') { full(A); x.save(); x.fillStyle = 'rgba(0,0,0,' + (0.25 * ee) + ')'; x.fillRect(0, 0, W, H); x.restore(); } else { full(A); x.drawImage(A, ax, ay, W, H); }
        x.drawImage(B, bx, by, W, H); const sw = Math.round(DL * 0.05), ex = U[0] < 0 ? bx : U[0] > 0 ? bx + W : 0, ey = U[1] < 0 ? by : U[1] > 0 ? by + H : 0;  /* 들어오는 장면 앞 가장자리 그림자 */
        const gr = U[0] ? x.createLinearGradient(ex + U[0] * sw, 0, ex, 0) : x.createLinearGradient(0, ey + U[1] * sw, 0, ey); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.18)'); x.fillStyle = gr; if (U[0]) x.fillRect(Math.min(ex, ex + U[0] * sw), 0, sw, H); else x.fillRect(0, Math.min(ey, ey + U[1] * sw), W, sw); return; }
      case 'up': { const dy = Math.round(H * e); x.drawImage(A, 0, -dy, W, H); x.drawImage(B, 0, H - dy, W, H); return; }
      case 'fade': full(A); full(B, e); return;
      case 'zoom': full(A); zoomed(B, 1.12 - 0.12 * e, e); return;
      case 'pullin': if (p < 0.5) { const q = Math.pow(p * 2, 2); zoomed(A, 1 + 1.2 * q, 1, 0, 5, 0.03 * q); } else { const q = ease(p * 2 - 1); zoomed(B, 1.6 - 0.6 * q, 1, 0, q < 0.95 ? 4 : 1, 0.03 * (1 - q)); } return;
      case 'pullout': if (p < 0.5) { const q = Math.pow(p * 2, 2); zoomed(A, 1 - 0.4 * q, 1, 0); x.fillStyle = 'rgba(0,0,0,' + (0.3 * q) + ')'; x.fillRect(0, 0, W, H); } else { const q = ease(p * 2 - 1); full(B); zoomed(B, 1.5 - 0.5 * q, 1 - q * 0.0, 0); } return;
      case 'whip': { const q = expoIO(p), d = DL * q, v = Math.abs(expoIO(Math.min(1, p + 0.02)) - expoIO(Math.max(0, p - 0.02))) / 0.04; for (let k = 0; k < 6; k++) { const o2 = v * DL * 0.004 * k, ax = U[0] * (d + o2), ay = U[1] * (d + o2); x.save(); x.globalAlpha = k ? 0.18 : 1; x.drawImage(A, ax, ay, W, H); x.drawImage(B, ax - U[0] * DL, ay - U[1] * DL, W, H); x.restore(); } return; }
      case 'spin': if (p < 0.5) { const q = ease(p * 2); x.fillStyle = bg || '#fff'; x.fillRect(0, 0, W, H); zoomed(A, 1 + 0.3 * q, 1 - q, Math.PI / 2 * q, 3, 0.02); } else { const q = ease(p * 2 - 1); x.fillStyle = bg || '#fff'; x.fillRect(0, 0, W, H); zoomed(B, 1.3 - 0.3 * q, q, -Math.PI / 2 * (1 - q), q < 0.9 ? 3 : 1, 0.02); } return;
      case 'blur': { const q = 1 - Math.abs(2 * p - 1), c = off('q', Math.ceil(W / 4), Math.ceil(H / 4)), cx = c.getContext('2d'); cx.filter = `blur(${(q * 6).toFixed(1)}px)`; cx.drawImage(A, 0, 0, c.width, c.height); cx.globalAlpha = e; cx.drawImage(B, 0, 0, c.width, c.height); cx.filter = 'none'; cx.globalAlpha = 1; full(A); full(B, e); if (q > 0.02) { x.save(); x.globalAlpha = Math.min(1, q * 1.6); x.drawImage(c, 0, 0, W, H); x.restore(); } return; }
      case 'flash': full(p < 0.5 ? A : B); x.fillStyle = `rgba(255,255,255,${Math.pow(1 - Math.abs(2 * p - 1), 0.6)})`; x.fillRect(0, 0, W, H); return;
      case 'black': full(p < 0.5 ? A : B); x.fillStyle = `rgba(0,0,0,${1 - Math.abs(2 * p - 1)})`; x.fillRect(0, 0, W, H); return;
      case 'iris': { full(A); const r = e * Math.hypot(W, H) / 2; x.save(); x.beginPath(); x.arc(W / 2, H / 2, Math.max(0.1, r), 0, Math.PI * 2); x.clip(); x.drawImage(B, 0, 0, W, H); x.restore(); return; }
      case 'wipe': { full(A); const edge = DL * 0.08, pos = -edge + (DL + edge * 2) * e, c = off('w', W, H), cx = c.getContext('2d'); cx.drawImage(B, 0, 0, W, H); cx.globalCompositeOperation = 'destination-in'; /* 방향: 기본은 왼쪽→오른쪽으로 닦음(다음 장면이 왼쪽부터) */ const rev = U[0] > 0 || U[1] > 0 ? false : true, a0 = rev ? pos - edge : DL - pos + edge, a1 = rev ? pos : DL - pos; const g = U[0] ? cx.createLinearGradient(a0, 0, a1, 0) : cx.createLinearGradient(0, a0, 0, a1); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g; cx.fillRect(0, 0, W, H); cx.globalCompositeOperation = 'source-over'; x.drawImage(c, 0, 0); return; }
      case 'blinds': { full(A); const n = 8, h = H / n; x.save(); x.beginPath(); for (let k = 0; k < n; k++) x.rect(0, k * h, W, h * e); x.clip(); x.drawImage(B, 0, 0, W, H); x.restore(); return; }
      case 'glitch': { f = Math.floor(f / 10); full(p < 0.5 ? A : B); if (p > 0.25 && p < 0.75) { const src = p < 0.5 ? A : B, n = 6 + Math.floor(rnd(f, 3) * 5); for (let k = 0; k < n; k++) { const y = rnd(f, k * 7) * H, h = H * (0.02 + rnd(f, k * 11) * 0.08), d = (rnd(f, k * 13) - 0.5) * W * 0.1; x.drawImage(src, 0, y, W, h, d, y, W, h); } x.save(); x.globalCompositeOperation = 'screen'; x.globalAlpha = 0.35; x.drawImage(src, 8, 0, W, H); x.restore(); } return; }
      case 'shake': { const amp = W * 0.02 * (1 - Math.abs(2 * p - 1)), sx = (rnd(f, 5) - 0.5) * 2 * amp, sy = (rnd(f, 9) - 0.5) * 2 * amp; x.save(); x.translate(W / 2 + sx, H / 2 + sy); x.scale(1 + 0.05 * (1 - Math.abs(2 * p - 1)), 1 + 0.05 * (1 - Math.abs(2 * p - 1))); x.translate(-W / 2, -H / 2); full(A); full(B, e); x.restore(); return; }
      case 'none': full(p < 0.5 ? A : B); return;
      case 'split': { full(B); const d = e * (W >= H ? H : W) / 2; x.save(); if (W >= H) { x.drawImage(A, 0, 0, W, H / 2, 0, -d, W, H / 2); x.drawImage(A, 0, H / 2, W, H / 2, 0, H / 2 + d, W, H / 2); } else { x.drawImage(A, 0, 0, W / 2, H, -d, 0, W / 2, H); x.drawImage(A, W / 2, 0, W / 2, H, W / 2 + d, 0, W / 2, H); } x.restore(); return; }
      case 'doors': { x.fillStyle = '#0d0f14'; x.fillRect(0, 0, W, H); x.save(); x.translate(W / 2, H / 2); const s0 = 0.9 + 0.1 * e; x.scale(s0, s0); x.drawImage(B, -W / 2, -H / 2, W, H); x.restore(); x.fillStyle = 'rgba(0,0,0,' + (0.35 * (1 - e)) + ')'; x.fillRect(0, 0, W, H);
        const hw = W / 2, w1 = hw * (1 - e), N = 16; if (w1 < 0.5) return;  /* 가운데에서 양쪽으로 열리는 문: 바깥이 경첩, 안쪽 가장자리가 다가오며 커짐 */
        for (let k = 0; k < N; k++) { const u = (k + 0.5) / N, sy = -H * 0.1 * e * u, ws = w1 / N + 1; x.drawImage(A, hw * k / N, 0, hw / N + 0.5, H, w1 * k / N, sy, ws, H - 2 * sy); x.drawImage(A, W - hw * (k + 1) / N, 0, hw / N + 0.5, H, W - w1 * (k + 1) / N, sy, ws, H - 2 * sy); }
        x.fillStyle = 'rgba(0,0,0,' + (0.3 * e) + ')'; x.fillRect(0, 0, w1, H); x.fillRect(W - w1, 0, w1, H); return; }
      case 'flip': { x.fillStyle = bg || '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#111'; x.globalAlpha = 0.35; x.fillRect(0, 0, W, H); x.globalAlpha = 1; const c = Math.abs(Math.cos(Math.PI * e)), src = e < 0.5 ? A : B; x.save(); x.translate(W / 2, H / 2); x.scale(Math.max(0.002, c), 1 - 0.06 * Math.sin(Math.PI * e)); x.drawImage(src, -W / 2, -H / 2, W, H); x.fillStyle = 'rgba(0,0,0,' + (0.45 * (1 - c)) + ')'; x.fillRect(-W / 2, -H / 2, W, H); x.restore(); return; }
      case 'cube': { x.fillStyle = '#111'; x.fillRect(0, 0, W, H); const sx = W * (1 - e), N = 28, z = 1 - 0.08 * Math.sin(Math.PI * e); x.save(); x.translate(W / 2, H / 2); x.scale(z, z); x.translate(-W / 2, -H / 2);
        const face = (src, X0, X1, dep) => { const w = X1 - X0; if (w < 0.5) return; for (let k = 0; k < N; k++) { const u = (k + 0.5) / N, dpt = dep(u), sy = H * 0.14 * dpt; x.drawImage(src, W * k / N, 0, W / N + 0.5, H, X0 + w * k / N, sy, w / N + 1, H - 2 * sy); x.fillStyle = 'rgba(0,0,0,' + (0.5 * dpt) + ')'; x.fillRect(X0 + w * k / N, sy, w / N + 1, H - 2 * sy); } };
        face(A, 0, sx, u => e * (1 - u)); face(B, sx, W, u => (1 - e) * u); x.restore(); return; }
      case 'clock': { full(A); const r = Math.hypot(W, H), a0 = -Math.PI / 2; x.save(); x.beginPath(); x.moveTo(W / 2, H / 2); x.arc(W / 2, H / 2, r, a0, a0 + Math.PI * 2 * e); x.closePath(); x.clip(); x.drawImage(B, 0, 0, W, H); x.restore(); return; }
      case 'checker': { full(A); const cols = W >= H ? 8 : 5, rows = W >= H ? 5 : 8, cw = W / cols, ch = H / rows; x.save(); x.beginPath(); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const t0 = rnd(r * 13 + c, 7) * 0.7, k = clamp01((p - t0) / 0.3); if (k <= 0) continue; const kw = cw * k, kh = ch * k; x.rect(c * cw + (cw - kw) / 2 - 0.5, r * ch + (ch - kh) / 2 - 0.5, kw + 1, kh + 1); } x.clip(); x.drawImage(B, 0, 0, W, H); x.restore(); return; }
      case 'heart': case 'star': { full(A); const P2 = SHAPES[st] || (SHAPES[st] = shapePath(st)), k = Math.pow(e, 1.6) * Math.hypot(W, H) * (st === 'heart' ? 2.4 : 3.2); if (k < 0.5) return; const oy = st === 'heart' ? k * 0.05 : 0; x.save(); x.translate(W / 2, H / 2 + oy); x.scale(k, k); x.clip(P2); x.scale(1 / k, 1 / k); x.translate(-W / 2, -H / 2 - oy); x.drawImage(B, 0, 0, W, H); x.restore(); return; }
      case 'page': { const t = io(p); fold(x, A, B, W, H, [W, H], [W - 2.15 * W * t, H - H * 0.22 * Math.sin(Math.PI * t)], 'mirror'); return; }
      case 'peel': { const t = io(p); fold(x, A, B, W, H, [W, H], [W - 2.2 * W * t, H - 2.2 * H * t * (0.85 + 0.15 * t)], 'paper'); return; }
      case 'leak': { full(A); full(B, clamp01((p - 0.3) / 0.4)); const s = Math.sin(Math.PI * p); x.save(); x.globalCompositeOperation = 'screen'; [[0.15 + 0.7 * p, 0.3, '255,150,60'], [0.85 - 0.5 * p, 0.7, '255,90,140'], [0.5, 0.15 + 0.6 * p, '255,220,150']].forEach(([cx, cy, col], k) => { const R = Math.max(W, H) * (0.45 + 0.15 * k), g = x.createRadialGradient(cx * W, cy * H, 0, cx * W, cy * H, R); g.addColorStop(0, `rgba(${col},${0.85 * s})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, W, H); }); x.restore(); return; }
      case 'mosaic': { const m = 1 - Math.abs(2 * p - 1), bs = Math.max(1, Math.round(1 + m * 46 * Math.max(W, H) / 1920)); const src = p < 0.5 ? A : B; if (bs <= 1) { full(src); return; } const c = off('m', Math.max(1, Math.ceil(W / bs)), Math.max(1, Math.ceil(H / bs))), cx = c.getContext('2d'); cx.imageSmoothingEnabled = true; cx.drawImage(A, 0, 0, c.width, c.height); cx.globalAlpha = clamp01((p - 0.4) / 0.2); cx.drawImage(B, 0, 0, c.width, c.height); cx.globalAlpha = 1; x.save(); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, W, H); x.restore(); return; }
      case 'wave': { const N = 72, h = H / N, amp = W * 0.03 * Math.sin(Math.PI * p), fa = clamp01((p - 0.3) / 0.4); full(fa < 0.5 ? A : B);  /* 가장자리 빈틈은 원래 장면으로 */ [[A, 1 - fa], [B, fa]].forEach(([src, al]) => { if (al <= 0) return; x.save(); x.globalAlpha = al; for (let k = 0; k < N; k++) { const y = k * h, dx = Math.sin(k * 0.13 + p * 7) * amp; x.drawImage(src, 0, y, W, h + 1, dx, y, W, h + 1); } x.restore(); }); return; }
    }
    // soft: 소식지 TV 영상과 같은 '부드럽게 넘김' — 앞 장이 왼쪽으로 물러나며 옅어진 뒤 다음 장이 오른쪽에서 또렷해짐
    x.fillStyle = bg || '#fff'; x.fillRect(0, 0, W, H);
    const sh = Math.round(W * 0.035), ea = NC.news.tvEase(Math.min(1, p / 0.6)), eb = NC.news.tvEase(Math.max(0, (p - 0.35) / 0.65));
    x.save(); x.globalAlpha = 1 - ea; x.drawImage(A, -sh * ea, 0, W, H); x.restore();
    x.save(); x.globalAlpha = eb; x.drawImage(B, sh * (1 - eb), 0, W, H); x.restore();
  }

  /* ---------- 소리 ---------- */
  let AC = null;
  const ctx = () => AC || (AC = (() => { try { return new AudioContext({ sampleRate: 48000 }); } catch (e) { return new (window.AudioContext || window.webkitAudioContext)(); } })());  // 영상 표준 48kHz
  async function decode(url) { const ab = await (await fetch(url)).arrayBuffer(); return await ctx().decodeAudioData(ab); }
  // 음악 예약: a = {vol, from(곡의 몇 초부터), start(영상 몇 초에 시작), fin·fout(서서히 크게·작게 초), fade(옛 문서: 끝 2.5초)}
  // T0 = 지금 재생을 시작하는 영상 시각, when = 그 순간의 소리 시계 시각, total = 영상 길이
  function schedule(ac, dest, buf, a, T0, when, total) {
    const src = ac.createBufferSource(), g = ac.createGain(), vol = a.vol == null ? 0.8 : Number(a.vol), from = Number(a.from || 0), start = Number(a.start || 0);
    const fin = Number(a.fin || 0), fout = a.fout != null ? Number(a.fout) : (a.fade === false ? 0 : 2.5);
    src.buffer = buf; const playLen = total - start; if (playLen <= 0) return { stop() {} };
    src.loop = buf.duration - from < playLen; if (src.loop) { src.loopStart = Math.min(from, buf.duration - 0.05); src.loopEnd = buf.duration; }
    const vt = v => when + (v - T0); // 영상 시각 → 소리 시계
    g.gain.setValueAtTime(fin > 0 ? 0.0001 : vol, Math.max(when, vt(start)));
    if (fin > 0) g.gain.linearRampToValueAtTime(vol, Math.max(when, vt(start + fin)));
    if (fout > 0 && total - fout > start) { g.gain.setValueAtTime(vol, Math.max(when, vt(total - fout))); g.gain.linearRampToValueAtTime(0.0001, Math.max(when + 0.01, vt(total))); }
    src.connect(g).connect(dest);
    if (T0 >= start) { const off2 = from + (T0 - start); src.start(when, src.loop ? from + ((off2 - from) % Math.max(0.05, buf.duration - from)) : Math.min(off2, buf.duration)); }
    else src.start(vt(start), from);
    return { stop() { try { src.stop(); } catch (e) {} } };
  }
  function music(buf, a, to, from, total) { const ac = ctx(); return schedule(ac, to, buf, a, from, ac.currentTime, total); }
  // 효과음들 예약: list = [{buf, at(영상 몇 초), vol}]
  function scheduleSfx(ac, dest, list, T0, when) {
    const srcs = [];
    (list || []).forEach(x => { if (!x.buf) return; const off0 = Number(x.off || 0), len = x.dur ? Math.min(Number(x.dur), x.buf.duration - off0) : x.buf.duration - off0; if (len <= 0 || x.at + len <= T0) return; const s2 = ac.createBufferSource(), g = ac.createGain(); s2.buffer = x.buf; g.gain.value = x.vol == null ? 1 : Number(x.vol); s2.connect(g).connect(dest); if (x.at >= T0) s2.start(when + (x.at - T0), off0, len); else s2.start(when, off0 + (T0 - x.at), len - (T0 - x.at)); srcs.push(s2); });
    return { stop() { srcs.forEach(s2 => { try { s2.stop(); } catch (e) {} }); } };
  }
  // ---- 소리 목록(voices): 배경 음악·트랙 클립·동영상 속 소리를 같은 방식으로 ----
  // voice = { buf(AudioBuffer) 또는 blob·url(파일), at(영상 몇 초에 시작), off(원본 몇 초부터), len(초, 없으면 끝까지), vol, fin, fout, loop }
  const vEnd = (v, total) => Math.min(total, v.len != null ? v.at + v.len : total);
  // 음량 점(vk): [[클립 시작부터 초, 배율], …] — 점 사이는 직선으로 이어지고, 첫 점 앞·끝 점 뒤는 그 점의 값
  function vkAt(vk, s) { if (s <= vk[0][0]) return vk[0][1]; for (let i = 1; i < vk.length; i++) if (s <= vk[i][0]) { const a = vk[i - 1], b = vk[i]; return a[1] + (b[1] - a[1]) * (s - a[0]) / Math.max(1e-6, b[0] - a[0]); } return vk[vk.length - 1][1]; }
  // 더킹: 구간 [s,e] 안에서 k배, 앞뒤 r초 동안 직선으로 내려가고 올라감
  function duckAt(D, t) { if (!D || !D.iv || !D.iv.length) return 1; const r = D.r || 0.35; let f = 1; for (const [s, e] of D.iv) { if (t < s - r || t > e + r) continue; const p = t < s ? (s - t) / r : t > e ? (t - e) / r : 0; f = Math.min(f, D.k + (1 - D.k) * Math.min(1, p)); } return f; }
  function duckKeys(D) { const r = (D && D.r) || 0.35, o = []; ((D && D.iv) || []).forEach(([s, e]) => o.push(s - r, s, e, e + r)); return o; }
  function envAt(v, t, total) { const end = vEnd(v, total), vol = v.vk && v.vk.length ? vkAt(v.vk, t - v.at) : v.vol == null ? 1 : Number(v.vol); let g = vol * duckAt(v.duck, t); if (v.fin > 0 && t < v.at + v.fin) g *= Math.max(0, (t - v.at) / v.fin); if (v.fout > 0 && t > end - v.fout) g *= Math.max(0, (end - t) / v.fout); if (t - v.at < MF) g *= Math.max(0, (t - v.at) / MF); if (end - t < MF) g *= Math.max(0, (end - t) / MF); return g; }
  /* 12/18 팀장님 「오른쪽 편집 메뉴에 소리 — 전문 영상 프로그램처럼」: 클립 소리 다듬기 fx = { lo·mid·hi·pres(dB), hp·lp(Hz), comp·nr(0~1), hum(0|50|60), pan(-1~1) }
     미리 듣기 = 브라우저 필터 줄(BiquadFilter·DynamicsCompressor·StereoPanner), 저장 = 같은 공식(RBJ 필터·같은 압축·같은 좌우 식)을 직접 계산 → 들어 본 소리와 저장한 소리가 같게 */
  function afxList(fx) { if (!fx) return []; const F = [], nr = Math.max(0, Math.min(1, Number(fx.nr || 0))), hp = Math.max(Number(fx.hp || 0), nr > 0 ? 60 + 90 * nr : 0), lp0 = Number(fx.lp || 0), lp = nr > 0 ? Math.min(lp0 || 20000, 16000 - 7000 * nr) : lp0;
    if (hp > 0) F.push(['highpass', hp, 0.7071, 0]); if (lp > 0 && lp < 19000) F.push(['lowpass', lp, 0.7071, 0]);
    if (Number(fx.hum) > 0) [1, 2, 3].forEach(k => F.push(['notch', Number(fx.hum) * k, 30, 0]));
    if (Number(fx.lo)) F.push(['lowshelf', 120, 0, Number(fx.lo)]); if (Number(fx.mid)) F.push(['peaking', 1000, 0.8, Number(fx.mid)]); if (Number(fx.pres)) F.push(['peaking', 3200, 1, Number(fx.pres)]); if (Number(fx.hi)) F.push(['highshelf', 6000, 0, Number(fx.hi)]);
    return F; }
  const afxOn = fx => !!fx && (afxList(fx).length > 0 || Number(fx.comp || 0) > 0 || Math.abs(Number(fx.pan || 0)) > 0.001);
  const compP = c => ({ thr: -10 - 14 * c, ratio: 1.5 + 2.5 * c });  /* 크기 고르게: 문턱·비율 (브라우저 압축기처럼 줄인 만큼 저절로 키움) */
  function afxChain(ac, fx) { if (!afxOn(fx)) return null; const ns = afxList(fx).map(([ty, f, q, g]) => { const b = ac.createBiquadFilter(); b.type = ty; b.frequency.value = Math.min(f, ac.sampleRate / 2 - 100); if (ty === 'highpass' || ty === 'lowpass') b.Q.value = -3.0103; else if (ty !== 'lowshelf' && ty !== 'highshelf') b.Q.value = q; b.gain.value = g; return b; });
    const c = Number(fx.comp || 0); if (c > 0) { const P = compP(c), k = ac.createDynamicsCompressor(); k.threshold.value = P.thr; k.ratio.value = P.ratio; k.knee.value = 0; k.attack.value = 0.005; k.release.value = 0.15; ns.push(k); }
    const p = Number(fx.pan || 0); if (Math.abs(p) > 0.001) { const s = ac.createStereoPanner(); s.pan.value = Math.max(-1, Math.min(1, p)); ns.push(s); }
    for (let i = 1; i < ns.length; i++) ns[i - 1].connect(ns[i]); return { input: ns[0], output: ns[ns.length - 1] }; }
  function bqCoef(ty, f, q, g, SR) { const w = 2 * Math.PI * f / SR, cs = Math.cos(w), sn = Math.sin(w), A = Math.pow(10, g / 40); let a = sn / (2 * q), b0, b1, b2, a0, a1, a2;
    if (ty === 'lowshelf' || ty === 'highshelf') a = sn / 2 * Math.SQRT2;
    if (ty === 'highpass') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; a0 = 1 + a; a1 = -2 * cs; a2 = 1 - a; }
    else if (ty === 'lowpass') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; a0 = 1 + a; a1 = -2 * cs; a2 = 1 - a; }
    else if (ty === 'notch') { b0 = 1; b1 = -2 * cs; b2 = 1; a0 = 1 + a; a1 = -2 * cs; a2 = 1 - a; }
    else if (ty === 'peaking') { b0 = 1 + a * A; b1 = -2 * cs; b2 = 1 - a * A; a0 = 1 + a / A; a1 = -2 * cs; a2 = 1 - a / A; }
    else if (ty === 'lowshelf') { const s = 2 * Math.sqrt(A) * a; b0 = A * ((A + 1) - (A - 1) * cs + s); b1 = 2 * A * ((A - 1) - (A + 1) * cs); b2 = A * ((A + 1) - (A - 1) * cs - s); a0 = (A + 1) + (A - 1) * cs + s; a1 = -2 * ((A - 1) + (A + 1) * cs); a2 = (A + 1) + (A - 1) * cs - s; }
    else { const s = 2 * Math.sqrt(A) * a; b0 = A * ((A + 1) + (A - 1) * cs + s); b1 = -2 * A * ((A - 1) + (A + 1) * cs); b2 = A * ((A + 1) + (A - 1) * cs - s); a0 = (A + 1) - (A - 1) * cs + s; a1 = 2 * ((A - 1) - (A + 1) * cs); a2 = (A + 1) - (A - 1) * cs - s; }
    return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0]; }
  function afxState(fx, SR) { if (!afxOn(fx)) return null; const c = Number(fx.comp || 0), P = c > 0 ? compP(c) : null;
    return { bq: afxList(fx).map(([ty, f, q, g]) => ({ k: bqCoef(ty, Math.min(f, SR / 2 - 100), q, g, SR), s: [0, 0, 0, 0, 0, 0, 0, 0] })), P, env: 0, aA: 1 - Math.exp(-1 / (0.005 * SR)), aR: 1 - Math.exp(-1 / (0.15 * SR)), mk: P ? Math.pow(10, -0.6 * P.thr * (1 - 1 / P.ratio) / 20) : 1, pan: Math.max(-1, Math.min(1, Number(fx.pan || 0))) }; }
  function afxRun(S, a, b) { const n = a.length, L = new Float32Array(n), R = new Float32Array(n); L.set(a); R.set(b);
    for (const f of S.bq) { const [b0, b1, b2, a1, a2] = f.k, s = f.s; for (let ch = 0; ch < 2; ch++) { const X = ch ? R : L, o = ch * 4; let x1 = s[o], x2 = s[o + 1], y1 = s[o + 2], y2 = s[o + 3]; for (let i = 0; i < n; i++) { const x = X[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; X[i] = y; } s[o] = x1; s[o + 1] = x2; s[o + 2] = y1; s[o + 3] = y2; } }
    if (S.P) { const { thr, ratio } = S.P, q = 1 - 1 / ratio; let e = S.env; for (let i = 0; i < n; i++) { const x = Math.max(Math.abs(L[i]), Math.abs(R[i])), d = 20 * Math.log10(x + 1e-9) - thr, t = d > 0 ? d * q : 0; e += (t - e) * (t > e ? S.aA : S.aR); const g = Math.pow(10, -e / 20) * S.mk; L[i] *= g; R[i] *= g; } S.env = e; }
    if (Math.abs(S.pan) > 0.001) { const p = S.pan; for (let i = 0; i < n; i++) { const l = L[i], r = R[i]; if (p <= 0) { const x = (p + 1) * Math.PI / 2; L[i] = l + r * Math.cos(x); R[i] = r * Math.sin(x); } else { const x = p * Math.PI / 2; L[i] = l * Math.cos(x); R[i] = r + l * Math.sin(x); } } }
    return [L, R]; }
  const MF = 0.008;  /* 클립 끝 마이크로 페이드(8ms) — 잘린 파형이 갑자기 끊겨 나는 '딱' 소리 막기 */
  // 미리보기·실시간 녹화: 짧은 소리는 버퍼로, 파일은 오디오 플레이어로 (몇 시간짜리도 바로 재생)
  // 반복 소리의 원본 위치: 처음엔 off부터 끝까지, 그다음부터는 off~끝을 되풀이 (저장 astream.bufferReader·reader의 loopFrom과 같은 규칙)
  const loopPos = (p, o0, D) => p < D ? p : o0 + ((p - o0) % Math.max(0.05, D - o0));
  function playVoices(ac, dest, voices, T0, when, total) {
    const stops = [], live = [], AHEAD = 6;
    const start = v => {
      const end = vEnd(v, total); if (end <= T0) return;
      const g = ac.createGain(), at = t => when + (t - T0), t1 = Math.max(T0, v.at);
      // 음량이 꺾이는 시각(페이드 끝·시작, 음량 점)마다 값을 정해 직선으로 이음 — 내보내기(envAt)와 같은 모양
      const ks = new Set([end, v.at + MF, end - MF]); if (v.fin > 0) ks.add(v.at + v.fin); if (v.fout > 0) ks.add(end - v.fout); (v.vk || []).forEach(k => ks.add(v.at + Number(k[0]))); duckKeys(v.duck).forEach(t => ks.add(t));
      g.gain.setValueAtTime(envAt(v, t1, total), at(t1)); [...ks].filter(t => t > t1 && t <= end).sort((a, b) => a - b).forEach(t => g.gain.linearRampToValueAtTime(envAt(v, t, total), at(t)));
      live.push({ v, set(n9) { Object.assign(v, n9); const now = T0 + (ac.currentTime - when), t2 = Math.max(now + 0.03, t1), e2 = vEnd(v, total); if (t2 >= e2) return; const k2 = new Set([e2, v.at + MF, e2 - MF]); if (v.fin > 0) k2.add(v.at + v.fin); if (v.fout > 0) k2.add(e2 - v.fout); (v.vk || []).forEach(k => k2.add(v.at + Number(k[0]))); duckKeys(v.duck).forEach(t => k2.add(t)); const c0 = g.gain.value; g.gain.cancelScheduledValues(0); g.gain.setValueAtTime(c0, ac.currentTime); g.gain.linearRampToValueAtTime(envAt(v, t2, total), at(t2)); [...k2].filter(t => t > t2 && t <= e2).sort((a, b) => a - b).forEach(t => g.gain.linearRampToValueAtTime(envAt(v, t, total), at(t))); } });
      g.connect(dest); const into = n9 => { const ch = afxChain(ac, v.fx); if (ch) { n9.connect(ch.input); ch.output.connect(g); stops.push(() => { try { ch.output.disconnect(); } catch (e) {} }); } else n9.connect(g); };
      const sp = Number(v.sp || 1), startAt = Math.max(when, at(v.at)), pos = Number(v.off || 0) + Math.max(0, T0 - v.at) * sp, dur = end - Math.max(T0, v.at);
      if (v.buf) { const s2 = ac.createBufferSource(); s2.buffer = v.buf; s2.loop = !!v.loop && v.buf.duration < dur + pos; if (s2.loop) { s2.loopStart = Math.min(Number(v.off || 0), v.buf.duration - 0.05); s2.loopEnd = v.buf.duration; } into(s2); s2.start(startAt, s2.loop ? loopPos(pos, Number(v.off || 0), v.buf.duration) : Math.min(pos, v.buf.duration), s2.loop ? undefined : dur); stops.push(() => { try { s2.stop(); } catch (e) {} g.disconnect(); }); }
      else if (v.url) {
        /* 파일 소리(긴 m4a·mp3): ① 파일이 늦게 열리면 늦은 만큼 앞으로 가서 시작 ② 0.5초마다 '지금 있어야 할 곳'과 비교 —
           조금 어긋나면 재생 속도를 살짝(±3%) 바꿔 따라잡고, 많이 어긋나면 그 자리로 옮김 ③ 반복은 원본 '시작 위치(off)'로 돌아감(저장본과 같게) */
        const el = new Audio(); el.src = v.url; el.playbackRate = el.defaultPlaybackRate = sp; el.preload = 'auto'; el.loop = false; const node = ac.createMediaElementSource(el); into(node); let tm = 0, tm2 = 0, iv = 0, done = false;
        const o0 = Number(v.off || 0), want = () => { const p2 = pos + Math.max(0, ac.currentTime - startAt) * sp, D = el.duration; return v.loop && isFinite(D) && D > o0 + 0.05 ? loopPos(p2, o0, D) : p2; };
        const fix = () => { if (done || el.paused || el.seeking) return; const d = el.currentTime - want(); if (Math.abs(d) > 0.25) { try { el.currentTime = want() + 0.03 * sp; } catch (e) {} el.playbackRate = sp; } else el.playbackRate = sp * (Math.abs(d) > 0.02 * sp ? Math.max(0.97, Math.min(1.03, 1 - d * 0.6 / sp)) : 1); };
        const go = () => { if (done) return; try { el.currentTime = want(); } catch (e) {} el.play().catch(() => {}); clearInterval(iv); iv = setInterval(fix, 500); clearTimeout(tm2); tm2 = setTimeout(() => { done = true; clearInterval(iv); el.pause(); el.removeAttribute('src'); try { el.load(); } catch (e) {} try { node.disconnect(); } catch (e) {} g.disconnect(); }, Math.max(0, (startAt + dur - ac.currentTime) * 1000 + 60)); };
        el.addEventListener('ended', () => { if (!done && v.loop) { try { el.currentTime = want(); } catch (e) {} el.play().catch(() => {}); } });
        el.addEventListener('loadedmetadata', () => { const wait = Math.max(0, (startAt - ac.currentTime) * 1000); tm = setTimeout(go, wait); }, { once: true });
        stops.push(() => { done = true; clearTimeout(tm); clearTimeout(tm2); clearInterval(iv); el.pause(); el.removeAttribute('src'); try { el.load(); } catch (e) {} try { node.disconnect(); } catch (e) {} g.disconnect(); }); }
    };
    /* 12/19: 다가오는 6초 안의 소리만 엶 — 607조각으로 자른 편집본에서 재생기 607개를 한꺼번에 만들어 멈추던 것. 끝난 소리는 바로 닫음 */
    const late = (voices || []).filter(v => { if (v.at > T0 + AHEAD) return true; start(v); return false; }).sort((a, b) => a.at - b.at);
    if (late.length) { const iv9 = setInterval(() => { const now = T0 + (ac.currentTime - when); while (late.length && late[0].at <= now + AHEAD) start(late.shift()); if (!late.length) clearInterval(iv9); }, 400); stops.push(() => { clearInterval(iv9); late.length = 0; }); }
    /* 재생을 끊지 않고 음량·페이드·점만 바꾸기. 소리의 개수·자리·길이가 그대로일 때만(아니면 false) */
    const same = (a, b) => a.buf === b.buf && a.url === b.url && Math.abs(a.at - b.at) < 1e-3 && Math.abs(Number(a.off || 0) - Number(b.off || 0)) < 1e-3 && Math.abs((a.len || 0) - (b.len || 0)) < 1e-3 && Number(a.sp || 1) === Number(b.sp || 1) && JSON.stringify(a.fx || null) === JSON.stringify(b.fx || null);
    return { stop() { stops.forEach(f => f()); }, update(nv) { const L = voices || []; if (!nv || nv.length !== L.length || L.some((a, i) => !same(a, nv[i]))) return false; L.forEach((a, i) => { const q = nv[i], n9 = { vol: q.vol, vk: q.vk, fin: q.fin, fout: q.fout, duck: q.duck }, lv = live.find(z => z.v === a); if (lv) lv.set(n9); else Object.assign(a, n9); }); return true; } };
  }
  // 저장: 1초씩 필요한 구간만 읽어 섞음 → 48kHz 스테레오 덩어리를 차례로 넘김 (긴 파일도 메모리를 조금만 씀)
  async function mixVoices(voices, total, onBlock, onProgress, cancelled, gain) {
    const G = gain || 1;
    const SR = 48000, BL = SR, N = Math.ceil(total * SR);
    let env = 1; const CEIL = 0.891, K = 1 - Math.exp(-1 / (0.15 * SR));  // 리미터: 여러 소리가 겹쳐 1을 넘으면 찌그러지는 대신 순간적으로 줄임(-1 dBFS 천장)
    const silent = { read: async n => [new Float32Array(n), new Float32Array(n)], close() {} };
    try {
    for (let p = 0; p < N; p += BL) {
      if (cancelled && cancelled()) return false;
      const n = Math.min(BL, N - p), t0 = p / SR, L = new Float32Array(n), R = new Float32Array(n);
      for (const v of voices || []) {
        const end = vEnd(v, total); if (end <= t0) { if (v._r) { v._r.close(); v._r = null; } continue; } if (v.at >= t0 + n / SR) continue;
        if (!v._r) { const sp = Number(v.sp || 1), rel = Math.max(0, t0 - v.at) * sp; try { v._r = v.buf ? NC.astream.bufferReader(v.buf, Number(v.off || 0) + rel, !!v.loop, Number(v.off || 0)) : await NC.astream.reader(v.blob, Number(v.off || 0) + rel, { loop: !!v.loop, loopFrom: Number(v.off || 0) }); if (sp !== 1) v._r = NC.astream.stretch(v._r, sp); /* 속도 바꾼 동영상: 음 높이는 그대로 */ } catch (e) { console.warn('소리를 읽지 못해 무음으로 둡니다', e); v.bad = true; v._r = silent; } }  /* 소리 하나 때문에 전체 저장이 실패하지 않게 */
        const i0 = Math.max(0, Math.round((v.at - t0) * SR)), i1 = Math.min(n, Math.round((end - t0) * SR)); if (i1 <= i0) continue;
        let ab; try { ab = await v._r.read(i1 - i0); } catch (e) { console.warn('소리를 읽다가 멈춰 무음으로 둡니다', e); v.bad = true; try { v._r.close(); } catch (e2) {} v._r = silent; ab = await silent.read(i1 - i0); } let [a, b] = ab; if (v._fs === undefined) v._fs = afxState(v.fx, SR); if (v._fs) [a, b] = afxRun(v._fs, a, b);
        for (let i = i0; i < i1; i++) { const g = envAt(v, t0 + i / SR, total) * G; L[i] += a[i - i0] * g; R[i] += b[i - i0] * g; }
      }
      for (let i = 0; i < n; i++) { const pk = Math.max(Math.abs(L[i]), Math.abs(R[i])), need = pk > CEIL ? CEIL / pk : 1; env = need < env ? need : env + (need - env) * K; L[i] *= env; R[i] *= env; }
      await onBlock(L, R, t0); if (onProgress) onProgress(Math.min(1, (p + n) / N));
    }
    return true;
    } finally { (voices || []).forEach(v => { delete v._fs; if (v._r) { try { v._r.close(); } catch (e) {} v._r = null; } }); }  // 중지·오류 때도 디코더를 닫음
  }
  // 음악 파형(타임라인용): 칸마다 최댓값
  function peaks(buf, n) { const d = buf.getChannelData(0), step = Math.max(1, Math.floor(d.length / n)), out = new Float32Array(n); for (let i = 0; i < n; i++) { let m = 0; const s0 = i * step, e0 = Math.min(d.length, s0 + step); for (let k = s0; k < e0; k += 16) { const v = Math.abs(d[k]); if (v > m) m = v; } out[i] = m; } return out; }

  /* 미리 듣기 끝에 거는 리미터: 여러 소리가 겹쳐 커져도 찌그러지지 않게 (저장할 때의 -1dB 천장과 같은 구실) */
  function limiter(ac, dest) { if (ac._ncLim) return ac._ncLim; const c = ac.createDynamicsCompressor(); c.threshold.value = -1; c.knee.value = 0; c.ratio.value = 20; c.attack.value = 0.001; c.release.value = 0.15; c.connect(dest || ac.destination); return (ac._ncLim = c); }
  /* ---------- 미리보기 재생 ---------- */
  let HOLD = false;  /* 흔들림·따라가기를 재는 동안 재생창이 동영상을 다른 시각으로 감지 않게 */
  function player(canvas, V, audio) {
    const x = canvas.getContext('2d'); canvas.width = V.W; canvas.height = V.H;
    let t = 0, playing = false, t0 = 0, raf = 0, snd = null; const P = { onTime: null };
    const draw = () => { if (HOLD) return; if (V.videos && V.videos.length) syncVideos(V, t, playing); drawAt(x, V, Math.min(t, V.total - 0.001)); if (P.onTime) P.onTime(t); };
    /* 멈춘 채 옮길 때: 동영상이 그 시각으로 감긴 뒤 다시 그림 (예전엔 앞 그림이 남았음) */
    let sk = 0; const settle = () => { if (HOLD || !(V.videos && V.videos.length)) return; const n = ++sk; seekVideos(V, Math.min(t, V.total - 0.001)).then(() => { if (n === sk && !playing) drawAt(x, V, Math.min(t, V.total - 0.001)); }).catch(() => {}); };
    const loop = () => { t = (performance.now() - t0) / 1000; if (t >= V.total) { t = V.total; P.pause(); draw(); return; } draw(); raf = requestAnimationFrame(loop); };
    P.play = () => { if (playing) return; if (t >= V.total - 0.01) t = 0; playing = true; t0 = performance.now() - t * 1000; const ac = ctx(); ac.resume && ac.resume(); snd = P.muted ? null : playVoices(ac, limiter(ac), V.voices, t, ac.currentTime, V.total); loop(); };
    P.pause = () => { playing = false; cancelAnimationFrame(raf); if (snd) { snd.stop(); snd = null; } (V.videos || []).forEach(v => v.pause()); };
    P.seek = v => { const was = playing; P.pause(); t = Math.max(0, Math.min(V.total, v)); draw(); if (was) P.play(); else settle(); };
    P.toggle = () => playing ? P.pause() : P.play();
    P.isPlaying = () => playing; P.destroy = () => P.pause();
    draw(); settle(); return P;
  }

  /* ---------- 녹화 ---------- */
  function mimeFor(withAudio, big) {
    if (!window.MediaRecorder) return '';
    if (!withAudio) return NC.news.tvMime();
    const list = [...(big ? ['video/mp4;codecs=avc1.640033,mp4a.40.2'] : []), 'video/mp4;codecs=avc1.4d0028,mp4a.40.2', 'video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
    for (const m of list) { try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (e) {} } return '';
  }
  // o = { V, canvas, audio:{buf,vol,fade}, onProgress(p, T), cancelled() } → { blob, ext, note | warn } | null(중지)
  function record(o) {
    return new Promise((resolve, reject) => {
      const V = o.V, withA = !!(V.voices && V.voices.length), mime = mimeFor(withA, V.W * V.H > 2100000);
      if (!mime) { reject(new Error('이 브라우저는 영상 저장을 지원하지 않습니다. 크롬(Chrome)에서 열어 주세요.')); return; }
      const cv = o.canvas; cv.width = V.W; cv.height = V.H; const x = cv.getContext('2d'); drawAt(x, V, 0);
      const vs = cv.captureStream(o.fps || 30); let dest = null, snd = null;
      if (withA) { const ac = ctx(); ac.resume && ac.resume(); dest = ac.createMediaStreamDestination(); }
      const stream = new MediaStream([...vs.getVideoTracks(), ...(dest ? dest.stream.getAudioTracks() : [])]);
      const bps = Math.round(Math.min(12e6, Math.max(5e6, V.W * V.H * 4.5)));
      let rec; try { rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: bps, audioBitsPerSecond: 160000 }); } catch (e) { rec = new MediaRecorder(stream, { mimeType: mime }); }
      const chunks = []; let stopped = false;
      rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = () => {
        if (snd) snd.stop(); try { stream.getTracks().forEach(t => t.stop()); } catch (e) {}
        if (stopped) { resolve(null); return; }
        const ext = mime.indexOf('mp4') >= 0 ? 'mp4' : 'webm', blob = new Blob(chunks, { type: mime.split(';')[0] });
        if (ext !== 'mp4') { resolve({ blob, ext, warn: '이 브라우저는 MP4 녹화를 지원하지 않아 WebM으로 저장했습니다. 최신 크롬에서 다시 만들어 주세요.' }); return; }
        blob.arrayBuffer().then(buf => {
          let r = null;
          try { r = withA ? defragMulti(buf) : NC.news.mp4Defrag(buf); } catch (e) { r = null; }
          if (!r) { resolve({ blob, ext, warn: '일반 MP4 구조로 바꾸지 못해 녹화본 그대로 저장했습니다(일부 TV에서 재생되지 않을 수 있음).' }); return; }
          resolve({ blob: new Blob(r.parts, { type: 'video/mp4' }), ext, note: `MP4 · ${V.W}×${V.H} · ${r.seconds.toFixed(1)}초${withA ? ' · 소리 포함' : ''}` });
        }).catch(() => resolve({ blob, ext, warn: '변환 중 오류 — 녹화본 그대로 저장했습니다.' }));
      };
      rec.start(1000);
      const t0 = performance.now(); if (withA) { const ac = ctx(); snd = playVoices(ac, dest, V.voices, 0, ac.currentTime, V.total); }
      const step = () => {
        if (o.cancelled && o.cancelled()) { stopped = true; if (rec.state !== 'inactive') rec.stop(); return; }
        const T = (performance.now() - t0) / 1000;
        if (T >= V.total) { drawAt(x, V, V.total - 0.001); if (rec.state !== 'inactive') rec.stop(); return; }
        if (V.videos && V.videos.length) syncVideos(V, T, true); drawAt(x, V, T); if (o.onProgress) o.onProgress(T / V.total, T);
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* ---------- 빠른 내보내기: WebCodecs(브라우저 내장 H.264·AAC 인코더) + mp4-muxer(github.com/Vanilagy/mp4-muxer) ----------
     실제 시간만큼 녹화하지 않고 한 장씩 그려 인코딩 → 훨씬 빠르고, 창을 가려도 끊기지 않고, 프레임이 정확한 일반 MP4. */
  const MUXER = 'https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.1/build/mp4-muxer.min.js', WEBM = 'https://cdn.jsdelivr.net/npm/webm-muxer@5.1.4/build/webm-muxer.min.js';
  /* 12/18 팀장님 「'영상'은 사람들이 가장 많이 쓰는 여러 형식으로」: mp4 = H.264(어디서나) · mov = H.264를 퀵타임 이름으로(아이폰·파이널컷·프리미어) · hevc = H.265 MP4(같은 화질에 절반 크기) · webm = VP9+Opus(웹·유튜브) */
  const FMTS = { mp4: { ext: 'mp4', mime: 'video/mp4', name: 'MP4 · H.264' }, mov: { ext: 'mov', mime: 'video/quicktime', name: 'MOV · H.264' }, hevc: { ext: 'mp4', mime: 'video/mp4', name: 'MP4 · H.265(HEVC)' }, webm: { ext: 'webm', mime: 'video/webm', name: 'WebM · VP9' } };
  async function pickOther(fmt, W, H, fps, bps) { const L = fmt === 'hevc' ? ['hvc1.1.6.L120.90', 'hvc1.1.6.L150.90', 'hvc1.1.6.L153.90', 'hev1.1.6.L120.90', 'hev1.1.6.L150.90'] : ['vp09.00.40.08', 'vp09.00.50.08', 'vp09.00.31.08', 'vp8']; for (const codec of L) { try { const r = await VideoEncoder.isConfigSupported(Object.assign({ codec, width: W, height: H, bitrate: bps, framerate: fps }, fmt === 'hevc' ? { hevc: { format: 'hevc' } } : {})); if (r.supported) return codec; } catch (e) {} } return null; }
  function load(url, test) { if (test()) return Promise.resolve(); return new Promise((res, rej) => { const s = document.createElement('script'); s.src = url; s.onload = () => test() ? res() : rej(new Error('라이브러리를 불러오지 못했습니다')); s.onerror = () => rej(new Error('라이브러리를 불러오지 못했습니다 (인터넷 연결 확인)')); document.head.appendChild(s); }); }
  const canFast = () => !!(window.VideoEncoder && window.VideoFrame);
  // H.264 레벨: 화면 크기×fps에 맞는 가장 낮은 레벨 (1080p30=4.0, 1080p60=4.2, 4K30=5.1, 4K60=5.2) — 엄격한 TV 디코더가 거부하지 않게
  function avcLevel(W, H, fps) { const fs = Math.ceil(W / 16) * Math.ceil(H / 16), r = fs * fps; const T = [[0x1f, 3600, 108000], [0x20, 5120, 216000], [0x28, 8192, 245760], [0x2a, 8704, 522240], [0x32, 22080, 589824], [0x33, 36864, 983040], [0x34, 36864, 2073600]]; return (T.find(t => fs <= t[1] && r <= t[2]) || T[T.length - 1])[0]; }
  async function pickCodec(W, H, fps, bps) {
    const lv = avcLevel(W, H, fps).toString(16), list = ['4d00', '6400', '42e0'].map(p => `avc1.${p}${lv}`); // TV 호환: Main 먼저
    for (const codec of list) { try { const r = await VideoEncoder.isConfigSupported({ codec, width: W, height: H, bitrate: bps, framerate: fps, avc: { format: 'avc' } }); if (r.supported) return codec; } catch (e) {} }
    return null;
  }
  // 음악을 영상 길이에 맞춰 미리 섞음(시작 위치·반복·크기·서서히) → 48kHz 스테레오
  async function mixAudio(a, total, sfx) {
    const SR = 48000, oac = new OfflineAudioContext(2, Math.ceil(total * SR), SR);
    if (a && a.buf) schedule(oac, oac.destination, a.buf, a, 0, 0, total); scheduleSfx(oac, oac.destination, sfx, 0, 0); return oac.startRendering();
  }
  // o = { V, fps, audio:{buf,vol,fade}, canvas(미리보기), onProgress(p, T), cancelled() } → { blob, ext, note } | null(중지)
  async function encode(o) {
    const V = o.V, W = V.W, H = V.H, fps = Number(o.fps || 30), N = Math.max(1, Math.ceil(V.total * fps));
    const bps = Math.round(Math.min(W * H > 2100000 ? 45e6 : 16e6, Math.max(5e6, W * H * fps * 0.15)));  // 4K는 유튜브 권장(35~68Mbps)에 맞춰 상한 45Mbps
    const fmt = FMTS[o.fmt] ? o.fmt : 'mp4', F = FMTS[fmt], isW = fmt === 'webm', isH = fmt === 'hevc';
    await load(MUXER, () => !!window.Mp4Muxer); if (isW) await load(WEBM, () => !!window.WebMMuxer);
    const codec = isW || isH ? await pickOther(fmt, W, H, fps, bps) : await pickCodec(W, H, fps, bps); if (!codec) throw Object.assign(new Error(isH ? '이 컴퓨터에서는 H.265(HEVC)로 만들 수 없습니다 — MP4(H.264)를 고르세요' : isW ? '이 브라우저에서는 WebM(VP9)으로 만들 수 없습니다 — MP4를 고르세요' : '이 컴퓨터에서 H.264 인코더를 쓸 수 없습니다'), { rec: !isH && !isW, fmtErr: isH || isW });
    const aCodec = isW ? 'opus' : 'mp4a.40.2', aRate = isW ? 128000 : 192000;
    let aOk = false; const hasA = !!(V.voices && V.voices.length);
    if (hasA) {
      if (!window.AudioEncoder) throw Object.assign(new Error('소리 인코더 없음'), { rec: true });
      try { aOk = (await AudioEncoder.isConfigSupported({ codec: aCodec, sampleRate: 48000, numberOfChannels: 2, bitrate: aRate })).supported; } catch (e) { aOk = false; }
      if (!aOk) throw Object.assign(new Error('이 브라우저는 AAC 소리 인코딩을 지원하지 않습니다'), { rec: true });
    }
    const aBuf = hasA;
    const fileOut = !isW && !!(o.writable && Mp4Muxer.FileSystemWritableFileStreamTarget);  /* 긴 영상: 고른 파일에 바로 씀 (메모리에 몇 GB를 모으지 않음) */
    const target = isW ? new WebMMuxer.ArrayBufferTarget() : fileOut ? new Mp4Muxer.FileSystemWritableFileStreamTarget(o.writable) : new Mp4Muxer.ArrayBufferTarget();
    const muxer = isW ? new WebMMuxer.Muxer({ target, video: { codec: codec === 'vp8' ? 'V_VP8' : 'V_VP9', width: W, height: H, frameRate: fps }, audio: aBuf ? { codec: 'A_OPUS', numberOfChannels: 2, sampleRate: 48000 } : undefined, firstTimestampBehavior: 'offset' })
      : new Mp4Muxer.Muxer({ target, video: { codec: isH ? 'hevc' : 'avc', width: W, height: H, frameRate: fps }, audio: aBuf ? { codec: 'aac', numberOfChannels: 2, sampleRate: 48000 } : undefined, fastStart: fileOut ? false : 'in-memory', firstTimestampBehavior: 'offset' });
    let err = null, lvNote = ''; const aq = []; let ai = 0, aP = 0;
    if (aBuf) {
      const ae = new AudioEncoder({ output: (c, m) => aq.push([c, m]), error: e => { err = e; } });
      ae.configure({ codec: aCodec, sampleRate: 48000, numberOfChannels: 2, bitrate: aRate });
      let gain = 1; if (o.level) { const lm = NC.astream.loudMeter(); let lt = performance.now(); if (!(await mixVoices(V.voices, V.total, async (L, R) => { lm.push(L, R); if (performance.now() - lt > 60) { await new Promise(r => setTimeout(r, 0)); lt = performance.now(); } }, p => { if (o.onProgress) o.onProgress(p * 0.04, 0); }, o.cancelled))) { try { ae.close(); } catch (e) {} return null; }
        const lv = lm.value(); if (isFinite(lv) && lv > -60) gain = Math.max(0.25, Math.min(4, Math.pow(10, (o.level - lv) / 20))); lvNote = isFinite(lv) ? ` · 소리 ${lv.toFixed(0)} → ${(lv + 20 * Math.log10(gain)).toFixed(0)} LUFS` : ''; }
      const ok = await mixVoices(V.voices, V.total, async (L, R, t0) => { const n = L.length, data = new Float32Array(n * 2); data.set(L, 0); data.set(R, n); const ad = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(t0 * 1e6), data }); ae.encode(ad); ad.close(); if (ae.encodeQueueSize > 20) await new Promise(r => setTimeout(r, 0)); if (err) throw err; }, p => { if (o.onProgress) o.onProgress((o.level ? 0.04 + p * 0.06 : p * 0.1), 0); }, o.cancelled, gain);
      if (!ok) { try { ae.close(); } catch (e) {} return null; }
      await ae.flush(); ae.close(); if (err) throw err; aP = 0.1;
    }
    const ve = new VideoEncoder({ output: (c, m) => { while (ai < aq.length && aq[ai][0].timestamp <= c.timestamp) { const [ac2, am] = aq[ai++]; muxer.addAudioChunk(ac2, am); } muxer.addVideoChunk(c, m); }, error: e => { err = e; } });
    ve.configure(Object.assign({ codec, width: W, height: H, bitrate: isH ? Math.round(bps * 0.6) : bps, framerate: fps, latencyMode: 'quality' }, isW ? {} : isH ? { hevc: { format: 'hevc' } } : { avc: { format: 'avc' } }));  /* HEVC는 같은 화질에 60% 비트레이트 */
    const cv = o.canvas || document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d', { willReadFrequently: false });
    x.imageSmoothingQuality = 'high';  /* 4K 원본을 줄일 때 계단 무늬가 생기지 않게 */ V._noFast = new Set(); const pause0 = NC.astream.tick;
    const us = 1e6 / fps; let tPrev = performance.now(); let wk = null; const wake = () => { if (wk) { const r = wk; wk = null; r(); } }; try { ve.addEventListener('dequeue', wake); } catch (e) {} const nap = () => new Promise(r => { wk = r; setTimeout(() => { if (wk === r) { wk = null; r(); } }, 8); });  /* 인코더 줄이 빌 때까지 잠 (헛돌지 않게) */
    try {
    for (let i = 0; i < N; i++) {
      if (err) throw err;
      if (o.cancelled && o.cancelled()) { try { ve.close(); } catch (e) {} return null; }
      const PF = window.__ncProf, p0 = PF ? performance.now() : 0; const T = Math.min(i / fps, V.total - 0.001); if (V.videos && V.videos.length) await frameVideos(V, T); const p1 = PF ? performance.now() : 0; drawAt(x, V, T); const p2 = PF ? performance.now() : 0;  /* PF: 시험용 시간 재기(window.__ncProf = {} 일 때만) */
      const fr = new VideoFrame(cv, { timestamp: Math.round(i * us), duration: Math.round(us) });
      ve.encode(fr, { keyFrame: i % (fps * 2) === 0 }); fr.close(); if (PF) { const p3 = performance.now(); PF.dec = (PF.dec || 0) + p1 - p0; PF.draw = (PF.draw || 0) + p2 - p1; PF.enc = (PF.enc || 0) + p3 - p2; PF.n = (PF.n || 0) + 1; PF.q = Math.max(PF.q || 0, ve.encodeQueueSize); }
      if (ve.encodeQueueSize > 6 || i % 10 === 0) { await pause0(); if (performance.now() - tPrev > 100) { tPrev = performance.now(); await new Promise(r => setTimeout(r, 0)); } if (o.onProgress) o.onProgress(aP + i / N * (1 - aP), T); }
      { const PF = window.__ncProf, w0 = PF ? performance.now() : 0; while (ve.encodeQueueSize > 8) { if (err) throw err; await nap(); } if (PF) PF.wait = (PF.wait || 0) + performance.now() - w0; }
    }
    } finally { (V._vs || new Set()).forEach(L => { if (L._vs) L._vs.close(); L._vs = undefined; L.fr = null; }); V._vs = null; V.scenes.forEach(s9 => s9.layers.forEach(L => { if (L.vEl) { L._vs = undefined; L.fr = null; } })); (V.overlays || []).forEach(o9 => { if (o9.L) { o9.L._vs = undefined; o9.L.fr = null; } }); }
    await ve.flush(); ve.close(); if (err) throw err;
    while (ai < aq.length) { const [ac2, am] = aq[ai++]; muxer.addAudioChunk(ac2, am); }
    muxer.finalize();
    if (o.onProgress) o.onProgress(1, V.total);
    const prof = { '42': 'Baseline', '4d': 'Main', '64': 'High' }[codec.slice(5, 7)] || '', lvl = (parseInt(codec.slice(9, 11), 16) / 10).toFixed(1);
    const note = `${isW || isH ? F.name : fmt === 'mov' ? `MOV · H.264 ${prof} ${lvl}` : `MP4 · H.264 ${prof} ${lvl}`} · ${W}×${H} · ${fps}fps · ${V.total.toFixed(1)}초${aBuf ? (isW ? ' · 소리(Opus)' : ' · 소리(AAC)') : ''}${lvNote}`;
    if (fileOut) { await o.writable.close(); return { file: true, ext: F.ext, note }; }
    let outB = target.buffer; if (aBuf && !isW) { try { const pr = await aacPriming(); if (pr > 0) outB = aacEdit(outB, pr) || outB; } catch (e) { console.warn('소리 맞춤 정보를 넣지 못했습니다', e); } }
    return { blob: new Blob([outB], { type: F.mime }), ext: F.ext, note };
  }
  /* 소리만 저장 (12/18 「최종 출력물: 영상 · 오디오 · 유튜브」): wav = 무손실 16비트 · m4a = AAC 256k. o = { V, fmt, level, onProgress, cancelled } */
  async function encodeAudio(o) {
    const V = o.V, total = V.total, SR = 48000, N = Math.ceil(total * SR); if (!V.voices || !V.voices.length) throw new Error('영상에 소리가 없습니다');
    let gain = 1, lvNote = ''; if (o.level) { const lm = NC.astream.loudMeter(); if (!(await mixVoices(V.voices, total, async (L, R) => { lm.push(L, R); }, p => o.onProgress && o.onProgress(p * 0.3), o.cancelled))) return null; const lv = lm.value(); if (isFinite(lv) && lv > -60) gain = Math.max(0.25, Math.min(4, Math.pow(10, (o.level - lv) / 20))); lvNote = isFinite(lv) ? ` · 소리 ${lv.toFixed(0)} → ${(lv + 20 * Math.log10(gain)).toFixed(0)} LUFS` : ''; }
    const p0 = o.level ? 0.3 : 0, prog = p => o.onProgress && o.onProgress(p0 + p * (1 - p0));
    if (o.fmt === 'wav') { const buf = new ArrayBuffer(44 + N * 4), dv = new DataView(buf), w = (i, t) => { for (let k = 0; k < t.length; k++) dv.setUint8(i + k, t.charCodeAt(k)); }; w(0, 'RIFF'); dv.setUint32(4, 36 + N * 4, true); w(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true); dv.setUint32(24, SR, true); dv.setUint32(28, SR * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, N * 4, true);
      let pos = 0; const ok = await mixVoices(V.voices, total, async (L, R) => { for (let i = 0; i < L.length && pos < N; i++, pos++) { const a = Math.max(-1, Math.min(1, L[i])), b = Math.max(-1, Math.min(1, R[i])); dv.setInt16(44 + pos * 4, a < 0 ? a * 32768 : a * 32767, true); dv.setInt16(46 + pos * 4, b < 0 ? b * 32768 : b * 32767, true); } }, prog, o.cancelled, gain); if (!ok) return null;
      return { blob: new Blob([buf], { type: 'audio/wav' }), ext: 'wav', note: `WAV · 무손실 16비트 48kHz 스테레오 · ${total.toFixed(1)}초${lvNote}` }; }
    await load(MUXER, () => !!window.Mp4Muxer); if (!window.AudioEncoder) throw new Error('이 브라우저는 소리 인코딩을 지원하지 않습니다 — WAV를 고르세요');
    const target = new Mp4Muxer.ArrayBufferTarget(), muxer = new Mp4Muxer.Muxer({ target, audio: { codec: 'aac', numberOfChannels: 2, sampleRate: SR }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' }); let err = null;
    const ae = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: e => { err = e; } }); ae.configure({ codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: 2, bitrate: 256000 });
    const ok = await mixVoices(V.voices, total, async (L, R, t0) => { const n = L.length, data = new Float32Array(n * 2); data.set(L, 0); data.set(R, n); const ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(t0 * 1e6), data }); ae.encode(ad); ad.close(); while (ae.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 0)); }, prog, o.cancelled, gain);
    if (!ok) { try { ae.close(); } catch (e) {} return null; } await ae.flush(); ae.close(); if (err) throw err; muxer.finalize(); let outB = target.buffer; try { const pr = await aacPriming(); if (pr > 0) outB = aacEdit(outB, pr) || outB; } catch (e) {}
    return { blob: new Blob([outB], { type: 'audio/mp4' }), ext: 'm4a', note: `M4A · AAC 256kbps 48kHz 스테레오 · ${total.toFixed(1)}초${lvNote}` };
  }
  /* AAC 인코더는 앞에 빈 표본(보통 2112개 = 44ms)을 덧붙임 — 얼마나인지 이 컴퓨터에서 한 번 재 봄('딱' 소리를 넣어 어디로 나오는지) */
  let primP = null;
  function aacPriming() { if (!primP) primP = aacPriming0().catch(() => 0); return primP; }
  async function aacPriming0() {
    const SR = 48000, N = 24000, at = 9600, d = new Float32Array(N * 2); for (let i = 0; i < 24; i++) { const s = Math.sin(i / 24 * Math.PI * 2) * 0.9; d[at + i] = s; d[N + at + i] = s; }
    const ch = []; let cfg = null, bad = null; const ae = new AudioEncoder({ output: (c, m) => { if (m && m.decoderConfig) cfg = m.decoderConfig; ch.push(c); }, error: e => { bad = e; } }); ae.configure({ codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: 2, bitrate: 192000 });
    const ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: N, numberOfChannels: 2, timestamp: 0, data: d }); ae.encode(ad); ad.close(); await ae.flush(); ae.close(); if (bad || !cfg) return 0;
    let n = 0, pk = 0, pos = -1; const dec = new AudioDecoder({ output: a => { const f = new Float32Array(a.numberOfFrames); a.copyTo(f, { planeIndex: 0, format: 'f32-planar' }); a.close(); f.forEach((q, i) => { if (Math.abs(q) > pk) { pk = Math.abs(q); pos = n + i; } }); n += f.length; }, error: e => { bad = e; } }); dec.configure(cfg); ch.forEach(c => dec.decode(c)); await dec.flush(); dec.close();
    const pr = pos - at - 6; if (bad || pk < 0.2 || pr < 300 || pr > 4000) return 0; return [1024, 1600, 2048, 2112, 2624].find(q => Math.abs(q - pr) < 48) || pr;
  }
  /* 소리 트랙에 '앞 n개 표본은 건너뛰기'(edts/elst)와 미리 굴리기 표시(sgpd/sbgp roll)를 적음 — 재생기가 소리를 그림과 딱 맞춤 */
  function aacEdit(ab, prim) {
    const b = new Uint8Array(ab), dv = new DataView(ab), tp = p => String.fromCharCode(b[p + 4], b[p + 5], b[p + 6], b[p + 7]);
    const kids = (s, e) => { const o = []; let p = s; while (p + 8 <= e) { let z = dv.getUint32(p); if (z === 1) z = dv.getUint32(p + 8) * 4294967296 + dv.getUint32(p + 12); else if (z === 0) z = e - p; if (z < 8) break; o.push({ t: tp(p), s: p, e: p + z }); p += z; } return o; };
    const top = kids(0, b.length), moov = top.find(q => q.t === 'moov'), mdat = top.find(q => q.t === 'mdat'); if (!moov || !mdat) return null; const front = moov.s < mdat.s, mk = kids(moov.s + 8, moov.e), mvhd = mk.find(q => q.t === 'mvhd'), traks = mk.filter(q => q.t === 'trak'); if (!mvhd) return null;
    const in1 = (p, t) => kids(p.s + 8, p.e).find(q => q.t === t);
    let A = null; for (const t of traks) { const md = in1(t, 'mdia'), h = md && in1(md, 'hdlr'); if (h && String.fromCharCode(...b.slice(h.s + 16, h.s + 20)) === 'soun') A = t; } if (!A || in1(A, 'edts')) return null;
    const tk = in1(A, 'tkhd'), md = in1(A, 'mdia'), mi = in1(md, 'minf'), st = in1(mi, 'stbl'), sz = in1(st, 'stsz'); if (!tk || !st || !sz) return null; const n = dv.getUint32(sz.s + 16);
    const v1 = b[tk.s + 8] === 1; let dur = v1 ? dv.getUint32(tk.s + 8 + 4 + 8 + 8 + 4 + 4 + 4) : dv.getUint32(tk.s + 8 + 4 + 4 + 4 + 4 + 4);
    { let vd = 0; for (const t of traks) { const md9 = in1(t, 'mdia'), h9 = md9 && in1(md9, 'hdlr'); if (!h9 || String.fromCharCode(...b.slice(h9.s + 16, h9.s + 20)) !== 'vide') continue; const t9 = in1(t, 'tkhd'); if (t9) vd = dv.getUint32(t9.s + (b[t9.s + 8] === 1 ? 40 : 28)); }
      if (vd > 0 && vd < dur) { dur = vd; dv.setUint32(tk.s + (v1 ? 40 : 28), vd); dv.setUint32(mvhd.s + (b[mvhd.s + 8] === 1 ? 36 : 24), vd); } }  /* 소리 끝의 남는 조각(0.08초쯤)만큼 영상이 길어지던 것 — 15초 광고는 딱 15.000초 */
    const ed = new DataView(new ArrayBuffer(36)), put = (d, p, s) => { for (let i = 0; i < 4; i++) d.setUint8(p + i, s.charCodeAt(i)); }; ed.setUint32(0, 36); put(ed, 4, 'edts'); ed.setUint32(8, 28); put(ed, 12, 'elst'); ed.setUint32(16, 0); ed.setUint32(20, 1); ed.setUint32(24, dur); ed.setInt32(28, prim); ed.setInt16(32, 1); ed.setInt16(34, 0);
    const sg = new DataView(new ArrayBuffer(54)); sg.setUint32(0, 26); put(sg, 4, 'sgpd'); sg.setUint32(8, 1 << 24); put(sg, 12, 'roll'); sg.setUint32(16, 2); sg.setUint32(20, 1); sg.setInt16(24, -1); sg.setUint32(26, 28); put(sg, 30, 'sbgp'); sg.setUint32(34, 0); put(sg, 38, 'roll'); sg.setUint32(42, 1); sg.setUint32(46, n); sg.setUint32(50, 1);
    const tot = 90; if (front) for (const t of traks) { const s9 = in1(in1(in1(t, 'mdia'), 'minf'), 'stbl'), c = in1(s9, 'stco'), c6 = in1(s9, 'co64'); if (c) { const k = dv.getUint32(c.s + 12); for (let j = 0; j < k; j++) { const q = c.s + 16 + j * 4; dv.setUint32(q, dv.getUint32(q) + tot); } } else if (c6) { const k = dv.getUint32(c6.s + 12); for (let j = 0; j < k; j++) { const q = c6.s + 16 + j * 8, v9 = dv.getUint32(q) * 4294967296 + dv.getUint32(q + 4) + tot; dv.setUint32(q, Math.floor(v9 / 4294967296)); dv.setUint32(q + 4, v9 >>> 0); } } }
    [[moov, 90], [A, 90], [md, 54], [mi, 54], [st, 54]].forEach(([q, a]) => dv.setUint32(q.s, q.e - q.s + a));
    const out = new Uint8Array(b.length + tot); out.set(b.subarray(0, tk.e), 0); out.set(new Uint8Array(ed.buffer), tk.e); out.set(b.subarray(tk.e, st.e), tk.e + 36); out.set(new Uint8Array(sg.buffer), st.e + 36); out.set(b.subarray(st.e), st.e + 90); return out.buffer;
  }

  /* ---------- 여러 트랙(영상+소리) 조각난 MP4 → 일반 MP4 ----------
     영상만 있으면 소식지 엔진의 mp4Defrag(검증된 원문)를 쓰고, 소리가 함께 있으면 이것을 씀.
     표본(sample)마다 한 묶음(chunk)으로 적어 원래 끼워 넣어진 순서를 그대로 둠. */
  function defragMulti(buf) {
    const u = new Uint8Array(buf), dv = new DataView(buf);
    const kids = (st, en) => { const o = []; let p = st; while (p + 8 <= en) { let sz = dv.getUint32(p), h = 8; const tp = String.fromCharCode(u[p + 4], u[p + 5], u[p + 6], u[p + 7]); if (sz === 1) { sz = dv.getUint32(p + 8) * 4294967296 + dv.getUint32(p + 12); h = 16; } else if (sz === 0) sz = en - p; if (sz < 8 || p + sz > en) break; o.push({ t: tp, s: p, e: p + sz, b: p + h }); p += sz; } return o; };
    const find = (l, t) => l.find(k => k.t === t) || null;
    const top = kids(0, u.length), moov = find(top, 'moov'); if (!moov || !find(top, 'moof')) return null;
    const mk = kids(moov.b, moov.e), mvhd = find(mk, 'mvhd'), mvex = find(mk, 'mvex'); if (!mvhd) return null;
    const trex = {}; if (mvex) kids(mvex.b, mvex.e).filter(k => k.t === 'trex').forEach(tx => { trex[dv.getUint32(tx.b + 4)] = { dur: dv.getUint32(tx.b + 12), size: dv.getUint32(tx.b + 16), flags: dv.getUint32(tx.b + 20) }; });
    const T = {};
    mk.filter(k => k.t === 'trak').forEach(tr => {
      const tk = kids(tr.b, tr.e), tkhd = find(tk, 'tkhd'), mdia = find(tk, 'mdia'); if (!tkhd || !mdia) return;
      const id = dv.getUint32(tkhd.b + (u[tkhd.b] === 1 ? 20 : 12));
      const md = kids(mdia.b, mdia.e), mdhd = find(md, 'mdhd'), hdlr = find(md, 'hdlr'), minf = find(md, 'minf'); if (!mdhd || !hdlr || !minf) return;
      const mi = kids(minf.b, minf.e), stbl = find(mi, 'stbl'); if (!stbl) return; const stsd = find(kids(stbl.b, stbl.e), 'stsd'); if (!stsd) return;
      T[id] = { id, tkhd, mdhd, hdlr, minfOther: mi.filter(k => k.t !== 'stbl'), stsd, ts: u[mdhd.b] === 1 ? dv.getUint32(mdhd.b + 20) : dv.getUint32(mdhd.b + 12), S: [], vid: String.fromCharCode(u[hdlr.b + 8], u[hdlr.b + 9], u[hdlr.b + 10], u[hdlr.b + 11]) === 'vide' };
    });
    if (!Object.keys(T).length) return null;
    top.forEach(bx => {
      if (bx.t !== 'moof') return;
      kids(bx.b, bx.e).forEach(tf => {
        if (tf.t !== 'traf') return;
        const tfk = kids(tf.b, tf.e), tfhd = find(tfk, 'tfhd'); if (!tfhd) return;
        const fl = dv.getUint32(tfhd.b) & 0xffffff, id = dv.getUint32(tfhd.b + 4), tr = T[id]; if (!tr) return;
        const tx = trex[id] || { dur: 0, size: 0, flags: 0 };
        let p = tfhd.b + 8, base = bx.s, dDur = tx.dur, dSize = tx.size, dFlags = tx.flags;
        if (fl & 0x1) { base = dv.getUint32(p) * 4294967296 + dv.getUint32(p + 4); p += 8; } if (fl & 0x2) p += 4; if (fl & 0x8) { dDur = dv.getUint32(p); p += 4; } if (fl & 0x10) { dSize = dv.getUint32(p); p += 4; } if (fl & 0x20) { dFlags = dv.getUint32(p); p += 4; }
        let pos = -1;
        tfk.forEach(tn => {
          if (tn.t !== 'trun') return;
          const ver = u[tn.b], rf = dv.getUint32(tn.b) & 0xffffff, n = dv.getUint32(tn.b + 4); let q = tn.b + 8, first = null;
          if (rf & 0x1) { pos = base + dv.getInt32(q); q += 4; } else if (pos < 0) pos = base;
          if (rf & 0x4) { first = dv.getUint32(q); q += 4; }
          for (let i = 0; i < n; i++) { let d = dDur, z = dSize, f = dFlags, c = 0; if (rf & 0x100) { d = dv.getUint32(q); q += 4; } if (rf & 0x200) { z = dv.getUint32(q); q += 4; } if (rf & 0x400) { f = dv.getUint32(q); q += 4; } else if (i === 0 && first != null) f = first; if (rf & 0x800) { c = ver ? dv.getInt32(q) : dv.getUint32(q); q += 4; } tr.S.push({ o: pos, z, d, k: !(f & 0x10000), c }); pos += z; }
        });
      });
    });
    const tracks = Object.values(T).filter(t => t.S.length); if (!tracks.length) return null;
    for (const t of tracks) { for (const s of t.S) if (s.o + s.z > u.length) return null; for (let i = 0; i < t.S.length; i++) if (!t.S[i].d) t.S[i].d = i > 0 ? t.S[i - 1].d : Math.max(1, Math.round(t.ts / 30)); t.total = t.S.reduce((a, s) => a + s.d, 0); if (t.vid && !t.S.some(s => s.k)) t.S[0].k = true; }
    const mvTs = u[mvhd.b] === 1 ? dv.getUint32(mvhd.b + 20) : dv.getUint32(mvhd.b + 12);
    const cat = arr => { let n = 0; arr.forEach(a => n += a.length); const o = new Uint8Array(n); let p = 0; arr.forEach(a => { o.set(a, p); p += a.length; }); return o; };
    const box = (t, ...parts) => { const body = cat(parts), o = new Uint8Array(8 + body.length); new DataView(o.buffer).setUint32(0, o.length); for (let k = 0; k < 4; k++) o[4 + k] = t.charCodeAt(k); o.set(body, 8); return o; };
    const u32s = l => { const o = new Uint8Array(l.length * 4), d = new DataView(o.buffer); l.forEach((v, k) => d.setUint32(k * 4, v >>> 0)); return o; };
    const i32s = l => { const o = new Uint8Array(l.length * 4), d = new DataView(o.buffer); l.forEach((v, k) => d.setInt32(k * 4, v)); return o; };
    const copy = bx => u.slice(bx.s, bx.e);
    const setDur = (arr, v) => { const d = new DataView(arr.buffer), ver = arr[8], isTk = String.fromCharCode(arr[4], arr[5], arr[6], arr[7]) === 'tkhd'; if (ver === 1) { const off = isTk ? 36 : 32; d.setUint32(off, Math.floor(v / 4294967296)); d.setUint32(off + 4, v >>> 0); } else d.setUint32(isTk ? 28 : 24, v >>> 0); return arr; };
    // 새 mdat 안 순서: 원래 파일 위치 순서(영상·소리가 번갈아 들어간 그대로)
    const all = []; tracks.forEach(t => t.S.forEach(s => all.push(s))); all.sort((a, b) => a.o - b.o);
    const runs = (l, key) => { const o = []; let r = 0, last = null; l.forEach(s => { const v = key(s); if (v === last) r++; else { if (r) o.push(r, last); r = 1; last = v; } }); o.push(r, last); return o; };
    const movDur = Math.max(...tracks.map(t => Math.round(t.total * mvTs / t.ts)));
    const build = start => {
      let p = start; all.forEach(s => { s.no = p; p += s.z; });
      const traks = tracks.map(t => {
        const N = t.S.length, stts = runs(t.S, s => s.d), parts = [copy(t.stsd), box('stts', u32s([0, stts.length / 2].concat(stts)))];
        if (t.S.some(s => s.c)) { const ct = runs(t.S, s => s.c), hd = new Uint8Array(8); hd[0] = 1; new DataView(hd.buffer).setUint32(4, ct.length / 2); parts.push(box('ctts', hd, i32s(ct))); }
        if (t.vid) { const sync = []; t.S.forEach((s, i) => { if (s.k) sync.push(i + 1); }); if (sync.length < N) parts.push(box('stss', u32s([0, sync.length].concat(sync)))); }
        parts.push(box('stsc', u32s([0, 1, 1, 1, 1])), box('stsz', u32s([0, 0, N].concat(t.S.map(s => s.z)))), box('stco', u32s([0, N].concat(t.S.map(s => s.no)))));
        const tk = setDur(copy(t.tkhd), Math.round(t.total * mvTs / t.ts)); tk[11] |= 7;
        return box('trak', tk, box('mdia', setDur(copy(t.mdhd), t.total), copy(t.hdlr), box('minf', ...t.minfOther.map(copy), box('stbl', ...parts))));
      });
      return box('moov', setDur(copy(mvhd), movDur), ...traks);
    };
    const ftyp = box('ftyp', new Uint8Array([0x69, 0x73, 0x6f, 0x6d, 0, 0, 2, 0, 0x69, 0x73, 0x6f, 0x6d, 0x69, 0x73, 0x6f, 0x32, 0x61, 0x76, 0x63, 0x31, 0x6d, 0x70, 0x34, 0x31]));
    const dataLen = all.reduce((a, s) => a + s.z, 0); if (dataLen + 8 > 4294967295) return null;
    const probe = build(0), start = ftyp.length + probe.length + 8, nMoov = build(start); if (nMoov.length !== probe.length) return null;
    const mh = new Uint8Array(8); new DataView(mh.buffer).setUint32(0, dataLen + 8); mh[4] = 0x6d; mh[5] = 0x64; mh[6] = 0x61; mh[7] = 0x74;
    const parts = [ftyp, nMoov, mh]; all.forEach(s => parts.push(u.subarray(s.o, s.o + s.z)));
    return { parts, seconds: movDur / mvTs };
  }

  // '차례로 나타나기': 글자·사진·묶음 단위로 위→아래, 왼→오 순서. 큰 배경·잠긴 것·작은 장식은 그대로 둠. 한 쪽에 8개까지
  function autoAnimate(pg, docW, docH) {
    const units = new Map(), area = docW * docH;
    pg.els.forEach(el => { if (el.hidden || el.locked) return; const k = el.group || el.id; if (!units.has(k)) units.set(k, []); units.get(k).push(el); });
    const list = [];
    units.forEach(els => {
      const x0 = Math.min(...els.map(e => e.x)), y0 = Math.min(...els.map(e => e.y)), x1 = Math.max(...els.map(e => e.x + e.w)), y1 = Math.max(...els.map(e => e.y + e.h)), a = (x1 - x0) * (y1 - y0);
      if (a >= area * 0.45) return;
      const deco = els.every(e => e.type === 'path' || e.type === 'shape');
      if (deco && (els.length === 1 ? a < area * 0.03 : a < area * 0.02)) return;
      list.push({ els, x: x0, y: y0, a, t: els.some(e => e.type === 'text') ? 'rise' : els.some(e => e.type === 'image') ? 'zoom' : 'fade' });
    });
    const row = Math.max(4, docH * 0.04);
    list.sort((p, q) => Math.round(p.y / row) - Math.round(q.y / row) || p.x - q.x);
    let n = 0; list.slice(0, 8).forEach((u, k) => { const an = { t: u.t, d: Math.round(0.18 * k * 100) / 100, s: 0.7 }; u.els.forEach(e => { e.anim = Object.assign({}, an); n++; }); });
    return n;
  }
  return { hold: v => { HOLD = !!v; }, afxState, afxRun, afxChain, encodeAudio, FMTS, envAt, mvAt, mvPts, spAt, spSrc, spLen, note: NOTE, limiter, mixVoices, aacPriming, aacEdit, trans, TRANS_CATS, TRANS_DIRS, TRANS_NOTE, TRANS_MIX, TRANS_MIX2, vkAt, thudTimes, ANIMS, TEXT_ANIMS, OUTS, LOOPS, KBS, CAMS, TRANS, DEF, outSize, build, elClock, itClock, itNow, poseMove, timing, setFin, finalTotal, trackEnd, drawAt, ovBox, ovClip, drawCaps: (x, V, T) => drawTracks0(x, { W: V.W, H: V.H, captions: V.captions }, T), loadMuxer: () => load(MUXER, () => !!window.Mp4Muxer), sceneStarts, at, player, record, encode, canFast, setTimes, voiceX, decode, peaks, hasAnim, moves, autoAnimate, defragMulti, ctx, schedule, scheduleSfx, playVoices, mixVoices, syncVideos, seekVideos, warm, skimAt, drawWith, CAP_STYLES, drawCaption, drawOverlay, itMoves };
})();
