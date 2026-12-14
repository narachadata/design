/* 빠르게 열기·앱 설치·새 버전 미리 받기 (2026-12-14 팀장님 「웹이 무겁고 느려진 느낌」)
   · 서비스 워커(sw.js)를 켜서 프로그램 파일을 이 PC에 보관 → 설치하지 않아도 평소 주소 그대로 빨라짐
   · 「앱으로 설치」는 선택 (크롬·엣지가 바탕화면·Dock에 공방 아이콘을 만듦) — 설정 › 정보 · 도움
   · 새 버전이 나오면 새로 고치기 전에 바뀐 파일을 먼저 받아 둠(prefetch) → 새로 고침이 바로 끝남
   · 주소 끝에 ?nosw 를 붙여 열면 서비스 워커를 끄고 보관본을 지움(문제가 생겼을 때) */
window.NC = window.NC || {};
NC.pwa = (function () {
  const CACHE = 'nc-app-v1';
  const ok = 'serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname));
  /* 로컬 시험(localhost)에서는 ?sw 를 붙일 때만 켬 — 시험 중 고친 파일이 같은 판 번호라 옛 보관본이 보이던 것 막음 */
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), off = /[?&]nosw\b/.test(location.search) || (local && !/[?&]sw\b/.test(location.search));
  let promptEv = null; const L = new Set();
  const emit = () => L.forEach(f => { try { f(); } catch (e) {} });
  if (ok && off) { navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {}); try { caches.delete(CACHE); } catch (e) {} }
  else if (ok) window.addEventListener('load', () => {
    const first = !navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').catch(e => console.warn('서비스 워커 등록 실패', e));
    /* 처음 켜질 때: 이번에 이미 받은 프로그램 파일을 보관함에 바로 채움 — 안 그러면 두 번째 열기도 인터넷에서 다시 받음(실제 사이트 12.7초) */
    if (first) navigator.serviceWorker.addEventListener('controllerchange', () => setTimeout(warm, 3000), { once: true });
  });
  async function warm() {
    try {
      const me = location.origin, urls = [...new Set(performance.getEntriesByType('resource').map(e => e.name).filter(u => u.startsWith(me) && /\?v=|\/fonts\/|\/assets\//.test(u) && !/version\.json|nosw/.test(u)))];
      const q = urls.slice(); await Promise.all([0, 1, 2].map(async () => { while (q.length) { try { await (await fetch(q.shift())).arrayBuffer(); } catch (e) {} } }));
      const c = await caches.open(CACHE), r = await fetch('index.html?nosw=1', { cache: 'no-cache' }); if (r.ok) await c.put(new URL('index.html', location.href).href, r);
    } catch (e) {}
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptEv = e; emit(); });
  window.addEventListener('appinstalled', () => { promptEv = null; try { localStorage.setItem('naracal-installed', '1'); } catch (e) {} emit(); });
  const standalone = () => { try { return matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches || navigator.standalone === true; } catch (e) { return false; } };
  const isMac = /Mac/.test(navigator.platform || navigator.userAgent), isSafari = /Safari\//.test(navigator.userAgent) && !/Chrome|Chromium|Edg\//.test(navigator.userAgent);
  async function install() {
    if (standalone()) return 'already';
    if (promptEv) { const e = promptEv; promptEv = null; e.prompt(); const r = await e.userChoice.catch(() => ({})); emit(); return r && r.outcome === 'accepted' ? 'ok' : 'no'; }
    return 'manual';
  }
  /* 설치 버튼이 안 될 때 안내 (브라우저마다 메뉴 이름이 다름) */
  function howTo() {
    if (isSafari) return isMac ? '사파리: 화면 위 메뉴 「파일 → Dock에 추가」. 단, 공방의 폴더 저장·백업은 크롬·엣지에서만 되므로 크롬·엣지를 권합니다.' : '이 브라우저는 앱 설치를 지원하지 않습니다. 크롬이나 엣지에서 여세요.';
    if (/Edg\//.test(navigator.userAgent)) return '엣지: 오른쪽 위 「…」 → 「앱」 → 「이 사이트를 앱으로 설치」';
    return '크롬: 주소창 오른쪽 끝의 「설치」 그림(모니터에 아래 화살표) 또는 오른쪽 위 「⋮」 → 「전송, 저장, 공유」 → 「페이지를 앱으로 설치…」';
  }
  /* 새 버전 미리 받기: 새 index.html을 받아 그 안의 판 번호 붙은 파일을 모두 받아 보관 → 마지막에 index.html도 보관
     onStep(받은 수, 전체 수). 서비스 워커가 없으면 브라우저 저장(HTTP 캐시)에라도 받아 둠 */
  async function prefetch(onStep) {
    const r = await fetch('index.html?nosw=1&t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('새 화면 파일을 받지 못했습니다 (' + r.status + ')');
    const html = await r.text();
    const urls = [...new Set([...html.matchAll(/(?:src|href)="([^"]+\?v=[^"]+)"/g)].map(m => m[1]).filter(u => !/^(https?:)?\/\//.test(u)))];
    let n = 0; if (onStep) onStep(0, urls.length);
    const q = urls.slice(), bad = [];
    await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const u = q.shift(); try { const x = await fetch(u); if (!x.ok) bad.push(u); else await x.arrayBuffer(); } catch (e) { bad.push(u); } n++; if (onStep) onStep(n, urls.length); } }));
    if (bad.length) throw new Error(`파일 ${bad.length}개를 받지 못했습니다`);
    if (ok && !off && navigator.serviceWorker.controller) { try { const c = await caches.open(CACHE); await c.put(new URL('index.html', location.href).href, new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } })); } catch (e) {} }
    return urls.length;
  }
  /* 이 PC 보관 상태 (설정 화면 표시용) */
  async function info() {
    const o = { sw: false, files: 0, mb: 0, standalone: standalone(), canPrompt: !!promptEv, supported: ok };
    try { o.sw = !!(ok && navigator.serviceWorker.controller); const c = await caches.open(CACHE); const ks = await c.keys(); o.files = ks.length; } catch (e) {}
    try { const e = await navigator.storage.estimate(); o.mb = Math.round((e.usageDetails && e.usageDetails.caches || 0) / 1048576); } catch (e) {}
    return o;
  }
  async function clear() { try { await caches.delete(CACHE); } catch (e) {} }
  return { install, howTo, prefetch, info, clear, standalone, on: f => L.add(f), get canPrompt() { return !!promptEv; }, supported: ok };
})();
