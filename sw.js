/* 나라차 디자인 공방 — 서비스 워커 (2026-12-14 팀장님 「웹이 무겁고 느려진 느낌 — PC에 설치해서 빠르게」)
   하는 일: 프로그램 파일(js·css·글꼴·그림)을 이 PC에 보관해 두고 다음부터는 인터넷을 기다리지 않고 바로 엶.
   · 판 번호(?v=내용 지문)가 붙은 파일 = 내용이 바뀌면 이름이 바뀌므로 PC 보관본을 그대로 씀(가장 빠름). 같은 파일의 옛 판은 지움
   · 글꼴·그림(판 번호 없음) = PC 보관본을 먼저 보여 주고, 뒤에서 한 번씩 새로 받아 둠
   · 첫 화면(index.html) = 인터넷에서 새로 받되 3초 넘게 걸리거나 인터넷이 끊기면 PC 보관본으로 엶
   · version.json·sw.js·구글·다른 사이트·동영상 부분 받기(Range)는 손대지 않음
   문제가 생기면 주소 끝에 ?nosw 를 붙여 열면 서비스 워커를 끄고 보관본을 지움 (pwa.js) */
const CACHE = 'nc-app-v1';
const BASE = new URL('./', self.location).pathname;  // 예: /design/
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('nc-app-') && k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));

const okResp = r => r && r.ok && r.type === 'basic' && r.status === 200;
const fresh = new Set();  // 이번에 깨어 있는 동안 이미 새로 받은 글꼴·그림
async function putClean(c, req, resp, u) {  // 넣고, 같은 파일의 다른 판(?v=옛 지문)은 지움
  await c.put(req, resp);
  if (!u.searchParams.has('v')) return;
  try { for (const k of await c.keys()) { const ku = new URL(k.url); if (ku.pathname === u.pathname && ku.search !== u.search) c.delete(k); } } catch (e) {}
}
async function versioned(e, u) {
  const c = await caches.open(CACHE), hit = await c.match(e.request);
  if (hit) return hit;
  const r = await fetch(e.request);
  if (okResp(r)) e.waitUntil(putClean(c, e.request, r.clone(), u));
  return r;
}
async function staticSWR(e, u) {
  const c = await caches.open(CACHE), key = u.origin + u.pathname;  // 그림의 ?v=(배포마다 바뀜)는 빼고 같은 그림으로 봄
  const hit = await c.match(key);
  const net = () => fetch(e.request).then(r => { if (okResp(r)) return c.put(key, r.clone()).then(() => r); return r; });
  if (hit) { if (!fresh.has(key)) { fresh.add(key); e.waitUntil(net().catch(() => {})); } return hit; }
  return net();
}
function page(e) {
  const key = self.location.origin + BASE + 'index.html', cp = caches.open(CACHE);
  /* 첫 화면 요청(navigate)은 그대로 다시 쓸 수 없어 주소로 받음. 보관은 응답을 돌려준 뒤에도 끝까지(waitUntil은 처음에 바로 걸어 둠) */
  const net = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(async r => { if (okResp(r) && /text\/html/.test(r.headers.get('content-type') || '')) await (await cp).put(key, r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  return (async () => { const hit = await (await cp).match(key); if (!hit) return net; return Promise.race([net.catch(() => hit), new Promise(res => setTimeout(() => res(hit), 3000))]); })();
}
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || r.headers.has('range')) return;
  const u = new URL(r.url); if (u.origin !== self.location.origin || !u.pathname.startsWith(BASE)) return;
  const p = u.pathname.slice(BASE.length);
  if (u.searchParams.has('nosw') || p === 'version.json' || p === 'sw.js') return;
  if (r.mode === 'navigate') { if (p === '' || p === 'index.html') e.respondWith(page(e)); return; }
  if (u.searchParams.has('v') && /\.(js|css|json|mjs)$/i.test(p) && !/^assets\//.test(p)) { e.respondWith(versioned(e, u)); return; }
  if (/^(fonts|assets)\//.test(p) || /\.(png|jpe?g|webp|svg|gif|woff2?|ttf|otf)$/i.test(p) || p === 'manifest.json') { e.respondWith(staticSWR(e, u)); return; }
});
self.addEventListener('message', e => { if (e.data === 'nc-sw-clear') e.waitUntil(caches.delete(CACHE)); });
