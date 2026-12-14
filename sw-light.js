// ════════════════════════════════════════════════════════════════════════
//  sw-light.js — LXPSGAME 輕量級圖片快取 Service Worker(v3.12.0)
//
//  ★★ v3.12.0（2026-09-20・對應遊戲 v5.230.0・老師回報「iPad 已完整下載的資源重開遊戲後又被刪除、要等很久慢慢重抓」
//     「即使新型 iPad 也常延遲、按了反應慢」「必須永遠不可再刪除音畫素材」）★★
//    【根因：素材有兩個互相殘殺的家】完整下載存在 sw.js 的 lxps-assets-v2；本檔（沒按過完整下載的多數學生裝置）
//    卻存在自己的 lxpsgame-light-v1，而後者會被三個地方砍掉：
//      ① index.html 版本自癒硬刷 _hardRefreshForPWAUpdate 的「保留清單」只認 asset|island，light 不在內
//         ⇒ 老師每上傳一版、每台走本檔的 iPad 素材整包歸零重抓（老師一天上傳好幾版＝天天歸零）；
//      ② sw.js 一接管（GM／完整下載／換手）activate 就刪掉所有非 shell/asset/mini 的快取，本檔的也在內；
//      ③ 本檔自己的 LRU 上限 400 筆，而遊戲素材遠超過 400 ⇒ 邊存邊丟、永遠存不滿。
//    另外兩個拖慢速度的病灶：④ 每一次快取命中都再背景 fetch 一次（cache:'no-cache' 重新驗證）
//    ⇒ 25 台 iPad 每張圖每次顯示都多打一次校網＝「圖有了還是卡」；⑤ opaque（跨域看不到狀態）的
//    回應也照存 ⇒ 429/404 壞回應會被永久存成「壞圖」（sw.js v3.5.89 修過同一個坑）。
//    【修法】(a) CACHE_NAME 改與 sw.js 共用同一個 lxps-assets-v2：素材從此只有一個家，sw.js activate 保留它、
//    版本硬刷保留它（名稱含 asset）、兩支 SW 換手互相看得到；(b) LRU 淘汰整段廢止（永遠不刪素材）；
//    (c) 命中就回、不再背景重驗（素材網址改版靠 ?v= 版號，與 sw.js 同口徑）；(d) 只存 ok 的回應；
//    (e) activate 一次性把舊 lxpsgame-light-v1 搬進 lxps-assets-v2 再刪舊家（搬失敗就保留舊家不刪）。
//    ⚠ sw.js v3.8.4 同輪把 lxpsgame-light- 前綴加入保留名單（雙保險，搬家前 sw.js 先接管也不會砍）。
//
//  ★ v3.11.4（2026-09-20・對應遊戲 v5.226.0・老師回報「iPad 首頁出現帳號後又自動登出變回 v3.1.2 等很久，然後又自動成功登入，但是非常卡」）
//    ① 回覆 GET_VERSION：主程式 v5.150.1 起每次開機都會對 controller 送 GET_VERSION，25 秒沒回就當成「誤傳的小遊戲 SW」
//       並自動重整頁面一次；本檔以前只認 SW_LIGHT_STATS／SW_LIGHT_CLEAR，被控制的裝置每次開 App 都被誤判重整一次。
//       現在回 {type:'VERSION', version:'sw-light/v3.11.4', light:true}（index.html v5.226.0 同時對 sw-light 直接跳過檢查，雙保險）。
//    ② CACHEABLE_HOSTS 補上同源：主程式 v5.210.0 把 331 處素材網址改成同源相對路徑（GitHub Pages）後，
//       本檔只快取 raw/github/jsdelivr/cdnjs 四個主機 ⇒ 同源圖片／音效一張都沒存，每次開遊戲全部重抓 ⇒「非常卡、圖片載入慢」。
//       同源請求不走 CDN 改寫（rewriteToJsDelivr 對非 GitHub 主機本來就回 null，直接原樣 fetch），策略仍是 cache-first + 背景更新。
//    ③ 快取名稱不變（lxpsgame-light-v1），已存的圖不重抓。
// ════════════════════════════════════════════════════════════════════════
//
//  目的:給「沒申請下載授權」的學生使用,讓圖片/音效/字型「看過一次就存起來」,
//        不用每次重開遊戲都從 GitHub raw 重新抓,大幅省流量並加快載入。
//
//  跟 sw.js 的差別:
//    - sw.js          → 主動預載 350MB(老師授權後才跑)
//    - sw-light.js    → 不預載,只在玩家「看到」資源時順手存下來(runtime cache)
//
//  cache 容量上限:約 200MB(iOS Safari 友善),用 LRU 機制淘汰最舊的
//
//  攔截範圍:
//    - GitHub raw / jsdelivr 上的 .png .jpg .jpeg .gif .webp .svg
//    - GitHub raw / jsdelivr 上的 .mp3 .m4a .wav .ogg
//    - 不攔截 Firestore / Firebase / Google APIs(避免破壞登入/雲端同步)
//
//  策略:Cache First + 背景更新(stale-while-revalidate)
//    1. 玩家請求圖片 → 先看 cache 有沒有
//    2. 有 → 立刻回 cache 版本(瞬間)
//    3. 同時背景重新 fetch 新版本,更新 cache(下次才生效)
//
//  失敗安全:任何 cache 操作出錯 → 直接走網路,不擋遊戲
// ════════════════════════════════════════════════════════════════════════

'use strict';

const CACHE_NAME = 'lxps-assets-v2';   /* ★ v3.12.0 與 sw.js 的 ASSET_CACHE 同名共用（單一素材家）。舊值 'lxpsgame-light-v1' 由 activate 一次性搬家 */
const LEGACY_LIGHT_CACHE = 'lxpsgame-light-v1';
const MAX_CACHE_ENTRIES = Infinity;  /* ★ v3.12.0 老師鐵律「永遠不可再刪除素材」：LRU 淘汰廢止（trimCache 保留為空操作） */
const ASSET_EXT_RE = /\.(png|jpg|jpeg|gif|webp|svg|mp3|m4a|wav|ogg|woff|woff2)(\?|$)/i;
const CACHEABLE_HOSTS = [
  'raw.githubusercontent.com',
  'github.com',
  'cdn.jsdelivr.net',
  'cdnjs.cloudflare.com'
];
// ★ v3.11.4 同源（GitHub Pages 本站）也要快取——v5.210.0 起主程式素材幾乎全走同源相對路徑
try{ if(self.location && self.location.hostname && CACHEABLE_HOSTS.indexOf(self.location.hostname) === -1) CACHEABLE_HOSTS.push(self.location.hostname); }catch(_){}
const SW_LIGHT_VERSION = 'v3.13.0';   // ★ v3.13.0(2026-12-09) PNG 瘦身:舊機 .webp→256 色 .png→.jpg;UA 判斷 WebP ｜ ★ v3.12.1(2026-12-09) PNG 已刪:png 抓不到改試 jpg/webp

// ════════════════════════════════════════════════════════════════════════
// ★ v3.11.2 — jsDelivr CDN 改寫(與 sw.js 同邏輯,繞 GitHub raw 429)
//   未授權學生(走 sw-light.js)原本直連 GitHub raw,26 人同時看圖一樣會被
//   GitHub 對學校 NAT IP 限流(429)→ 破圖。改抓 jsDelivr 全球 CDN 即可避開。
//   重點:cache key 一律用「原始 req」,只是實際去抓 jsDelivr;jsDelivr 失敗
//        會自動回退原 GitHub URL,絕不壞圖。
//   未來新增素材 repo → 在 CDN_REPOS 加一筆即可。
// ════════════════════════════════════════════════════════════════════════
const CDN_REPOS = [
  { user: 'clarebox123jp-art',   repo: 'LXPSGAME', branch: 'main' }
  // ★ v3.11.3 — 已移除舊倉 '-' 與 ChrisRaelGameMaster/Game(素材全統一至 LXPSGAME 單一倉)
];
function _isCdnRepo(user, repo){
  for(let i = 0; i < CDN_REPOS.length; i++){
    if(CDN_REPOS[i].user === user && CDN_REPOS[i].repo === repo) return true;
  }
  return false;
}
function rewriteToJsDelivr(originalUrl){
  try{
    const u = new URL(originalUrl);
    let user = null, repo = null, branch = null, path = null;
    if(u.hostname === 'github.com'){
      const m = u.pathname.match(/^\/([^\/]+)\/([^\/]+)\/raw\/([^\/]+)\/(.+)$/);
      if(m){ user = m[1]; repo = m[2]; branch = m[3]; path = m[4]; }
    } else if(u.hostname === 'raw.githubusercontent.com'){
      const m1 = u.pathname.match(/^\/([^\/]+)\/([^\/]+)\/refs\/heads\/([^\/]+)\/(.+)$/);
      const m2 = m1 ? null : u.pathname.match(/^\/([^\/]+)\/([^\/]+)\/([^\/]+)\/(.+)$/);
      const m = m1 || m2;
      if(m){ user = m[1]; repo = m[2]; branch = m[3]; path = m[4]; }
    }
    if(!path || !_isCdnRepo(user, repo)) return null;
    return 'https://cdn.jsdelivr.net/gh/' + user + '/' + repo + '@' + branch + '/' + path;
  }catch(_){ return null; }
}
// 抓資源:優先 jsDelivr,失敗回退原 req。opts 例:{cache:'no-cache'}
async function cdnFetch(req, opts){
  const cdnUrl = rewriteToJsDelivr(req.url);
  /* ★ v3.12.0 跨域（raw 兜底）改先用 cors 抓（raw/jsDelivr 都有送 ACAO:*），讀得到狀態才能只存 200；
     cors 失敗再退回原 req（no-cors opaque，回給頁面照樣能顯示，只是不會被存快取）。同源請求原樣不動。 */
  if(!cdnUrl){
    try{
      const su = new URL(req.url);
      if(self.location && su.hostname !== self.location.hostname){
        const rc = await fetch(req.url, Object.assign({ mode:'cors', credentials:'omit' }, opts || {}));
        if(rc && rc.ok) return rc;
      }
    }catch(_){}
    return fetch(req, opts);
  }
  try{
    const res = await fetch(cdnUrl, opts); // jsDelivr 有送 CORS,可讀
    if(res && (res.ok || res.type === 'opaque')) return res;
    return fetch(req, opts);               // CDN 4xx/5xx → 回退原 URL
  }catch(_){
    return fetch(req, opts);               // CDN 連線失敗 → 回退原 URL
  }
}

// ★ v3.11.3 — WebP 自動改寫(同 sw.js)：支援 webp 的瀏覽器(Accept 含 image/webp)抓 .png 改抓同名 .webp；
//   PWA icon(/icon-*.png) 與舊 iPad(Accept 不含 webp) 及非 png 一律回原 URL → 行為不變。
// ★ v3.13.0(2026-12-09・對應 v5.655.0)— PNG 瘦身:不透明 PNG 刪(留 .webp＋.jpg)、去背 PNG 改 256 色。
//   看得懂 WebP(Accept 或 UA:iOS 14+/Safari 14+/Chrome/Firefox/Edge)⇒ .png 改抓 .webp;
//   看不懂的舊機抓 .webp ⇒ 改抓同名 .png(256 色),再退 .jpg。JS fetch(Accept */*)不改寫。
const LXPS_UA_WEBP = (function(){
  try{
    const ua = (self.navigator && self.navigator.userAgent) || '';
    const m = /OS (\d+)_\d+(?:_\d+)? like Mac OS X/.exec(ua);
    if(m) return +m[1] >= 14;
    const s = /Version\/(\d+)[\d.]* (?:Mobile\/\S+ )?Safari/.exec(ua);
    if(s && !/Chrome\/|Chromium\/|Edg\//.test(ua)) return +s[1] >= 14;
    if(/Chrome\/|Firefox\/|Edg\//.test(ua)) return true;
  }catch(_){}
  return null;
})();
function webpOk(req){
  const accept = (req.headers && req.headers.get && req.headers.get('Accept')) || '';
  return accept.indexOf('image/webp') !== -1 || LXPS_UA_WEBP === true;
}
function isOldImg(req){
  try{
    const accept = (req.headers && req.headers.get && req.headers.get('Accept')) || '';
    if(webpOk(req)) return false;
    return accept.indexOf('image/') !== -1 || req.destination === 'image';
  }catch(_){ return false; }
}
function pickAssetUrl(req){
  try{
    const url = req.url;
    if(/\.png(\?|$)/i.test(url) && webpOk(req) && !/\/icon-[^\/]*\.png(\?|$)/i.test(url)){
      return url.replace(/\.png(\?|$)/i, '.webp$1');
    }
    if(/\.webp(\?|$)/i.test(url) && isOldImg(req)){
      return url.replace(/\.webp(\?|$)/i, '.png$1');
    }
  }catch(_){}
  return req.url;
}
// 抓資源(webp-aware)：先抓換過格式的 wantUrl(cors 可讀 status)，404/失敗再走換格式備援與原檔(cdnFetch，含 jsDelivr)
async function assetFetch(req, wantUrl, opts){
  const old = isOldImg(req);
  if(wantUrl !== req.url){
    try{
      const r = await fetch(wantUrl, Object.assign({ mode: 'cors', credentials: 'omit' }, opts || {}));
      if(r && r.ok) return r;          // 換過格式的檔存在 → 用它
    }catch(_){}
    if(old && /\.webp(\?|$)/i.test(req.url)){   // 舊機 .webp:.png 沒有 ⇒ .jpg,最後才原檔
      const g = await pngGoneFetch(req, wantUrl, null, true);
      if(g && g.ok) return g;
      return cdnFetch(req, opts);
    }
    return pngGoneFetch(req, wantUrl, await cdnFetch(req, opts), old);
  }
  return pngGoneFetch(req, wantUrl, await cdnFetch(req, opts), old);
}
// ★ v3.12.1(2026-12-09・老師裁定刪光 PNG)— 原 .png 抓不到 ⇒ 依序改試同名 .jpg、.webp(跳過已試過的 tried)
// ★ v3.13.0 — old(看不懂 WebP):.png 只退 .jpg;.webp 依序 .png、.jpg
async function pngGoneFetch(req, tried, res, old){
  if(res && res.ok) return res;
  let cands;
  if(/\.png(\?|$)/i.test(req.url)){
    cands = [req.url.replace(/\.png(\?|$)/i, '.jpg$1')];
    if(!old) cands.push(req.url.replace(/\.png(\?|$)/i, '.webp$1'));
  } else if(old && /\.webp(\?|$)/i.test(req.url)){
    cands = [req.url.replace(/\.webp(\?|$)/i, '.png$1'), req.url.replace(/\.webp(\?|$)/i, '.jpg$1')];
  } else {
    return res;
  }
  for(const u of cands.filter(u => u !== tried)){
    try{
      const r = await fetch(u, { mode: 'cors', credentials: 'omit' });
      if(r && r.ok) return r;
    }catch(_){}
  }
  return res;
}

// ─── 判斷此請求是否該被快取 ───
function shouldCache(url){
  try{
    const u = new URL(url);
    // 必須是 GET(下方在 fetch event 已過濾,這裡再加保險)
    if(!CACHEABLE_HOSTS.includes(u.hostname)) return false;
    // 副檔名必須是資源類型
    if(!ASSET_EXT_RE.test(u.pathname)) return false;
    return true;
  }catch(_){
    return false;
  }
}

// ─── LRU 淘汰:cache 超過上限時刪最舊的 ───
async function trimCache(){
  if(!isFinite(MAX_CACHE_ENTRIES)) return;   /* ★ v3.12.0 永不淘汰 */
  try{
    const cache = await caches.open(CACHE_NAME);
    const keys = await cache.keys();
    if(keys.length <= MAX_CACHE_ENTRIES) return;
    // 刪掉最前面(最舊)的 50 個,一次清足以避免每次都跑
    const toDelete = keys.slice(0, keys.length - MAX_CACHE_ENTRIES + 50);
    await Promise.all(toDelete.map(k => cache.delete(k)));
    console.log('[SW-Light] LRU 淘汰 ' + toDelete.length + ' 個舊資源');
  }catch(e){
    console.warn('[SW-Light] trimCache 失敗', e);
  }
}

// ─── install:立即進入 active,不等其他 SW ───
self.addEventListener('install', (event) => {
  console.log('[SW-Light v3.12.0] 安裝中(輕量圖片快取模式)');
  self.skipWaiting();
});

// ─── activate:接管控制權,清掉舊版 cache ───
self.addEventListener('activate', (event) => {
  console.log('[SW-Light v3.12.0] 啟動,接管所有頁面');
  event.waitUntil((async () => {
    /* ★ v3.12.0 一次性搬家：把舊 lxpsgame-light-v1 的每一筆搬進共用的 lxps-assets-v2（已存在的不覆蓋），
       全部搬成功才刪舊家；任何一筆搬失敗就保留舊家不刪（少刪無害、多刪害玩家重抓）。
       ⚠ 刻意不再「清掉其他 light 版本 cache」：素材只能被搬、不能被砍。 */
    try{
      const names = await caches.keys();
      for(const n of names){
        if(!n.startsWith('lxpsgame-light-')) continue;
        let allOk = true;
        try{
          const oldC = await caches.open(n);
          const newC = await caches.open(CACHE_NAME);
          const reqs = await oldC.keys();
          for(const r of reqs){
            try{
              const has = await newC.match(r);
              if(has) continue;
              const res = await oldC.match(r);
              if(res && res.ok) await newC.put(r, res);
            }catch(_){ allOk = false; }
          }
          console.log('[SW-Light v3.12.0] 搬家 ' + n + ' → ' + CACHE_NAME + '：' + reqs.length + ' 筆' + (allOk ? '' : '（部分失敗，保留舊家）'));
        }catch(e){ allOk = false; console.warn('[SW-Light] 搬家失敗，保留舊家', n, e); }
        if(allOk){ try{ await caches.delete(n); }catch(_){} }
      }
    }catch(e){
      console.warn('[SW-Light] activate migrate 失敗', e);
    }
    await self.clients.claim();
  })());
});

// ─── fetch:cache-first + 背景更新 ───
self.addEventListener('fetch', (event) => {
  const req = event.request;

  // 只處理 GET
  if(req.method !== 'GET') return;

  // 只處理符合條件的資源
  if(!shouldCache(req.url)) return;

  event.respondWith((async () => {
    try{
      const cache = await caches.open(CACHE_NAME);
      const wantUrl = pickAssetUrl(req);           // ★ v3.11.3 webp-aware
      const cached = await cache.match(wantUrl);   // ★ key 用實際抓取 URL(webp/png 各存各的)

      if(cached){
        /* ★ v3.12.0 命中即回，不再每次命中都背景重驗（舊碼每張圖每次顯示都多打一次校網，是「圖有了還是卡」的病灶之一）。
           素材改版一律靠網址 ?v= 版號換新，與 sw.js cacheFirstAsset 同口徑。舊行備查：
           event.waitUntil(assetFetch(req, wantUrl, {cache:'no-cache'}) → cache.put(...)) */
        return cached;
      }

      // ─── 沒 cache → 抓網路(優先 webp,再 CDN),成功則存 cache ───
      const network = await assetFetch(req, wantUrl);   // ★ v3.11.3 webp→png fallback
      if(network && network.ok){   /* ★ v3.12.0 只存確認 200 的回應；opaque 看不到狀態，429/404 存進去就是永久壞圖（sw.js v3.5.89 同坑） */
        // clone 因為 Response body 只能讀一次
        cache.put(wantUrl, network.clone()).then(() => {
          if(Math.random() < 0.05) trimCache();
        }).catch(e => console.warn('[SW-Light] cache.put 失敗', e));
      }
      return network;
    }catch(e){
      // 連 cache.open 都炸了 → 直接走網路
      console.warn('[SW-Light] fetch handler 失敗,fallback 直連', e);
      return fetch(req);
    }
  })());
});

// ─── 對外訊息:讓主程式可以查 cache 統計 / 手動清快取 ───
self.addEventListener('message', (event) => {
  const data = event.data || {};

  // ★ v3.11.4 — 回覆主程式開機的引擎身分確認（不回會被當成誤傳的小遊戲 SW 而重整頁面）
  if(data.type === 'GET_VERSION'){
    const msg = { type: 'VERSION', version: 'sw-light/' + SW_LIGHT_VERSION, light: true };
    try{ if(event.ports && event.ports[0]) event.ports[0].postMessage(msg); }catch(_){}
    try{ if(event.source && event.source.postMessage) event.source.postMessage(msg); }catch(_){}
    return;
  }

  if(data.type === 'SW_LIGHT_STATS'){
    (async () => {
      try{
        const cache = await caches.open(CACHE_NAME);
        const keys = await cache.keys();
        // 估算 cache 大小(從 navigator.storage.estimate,但這在 SW 內也可呼叫)
        let usageMB = 0;
        try{
          if(self.navigator && self.navigator.storage && self.navigator.storage.estimate){
            const est = await self.navigator.storage.estimate();
            usageMB = ((est.usage || 0) / 1024 / 1024).toFixed(1);
          }
        }catch(_){}
        event.ports[0] && event.ports[0].postMessage({
          type: 'SW_LIGHT_STATS_RESULT',
          count: keys.length,
          usageMB: usageMB,
          cacheName: CACHE_NAME
        });
      }catch(e){
        event.ports[0] && event.ports[0].postMessage({
          type: 'SW_LIGHT_STATS_RESULT',
          error: String(e)
        });
      }
    })();
  }

  if(data.type === 'SW_LIGHT_CLEAR'){
    (async () => {
      try{
        await caches.delete(CACHE_NAME);
        event.ports[0] && event.ports[0].postMessage({
          type: 'SW_LIGHT_CLEAR_RESULT',
          ok: true
        });
      }catch(e){
        event.ports[0] && event.ports[0].postMessage({
          type: 'SW_LIGHT_CLEAR_RESULT',
          ok: false,
          error: String(e)
        });
      }
    })();
  }
});

console.log('[SW-Light v3.11.4] script loaded — 等待 install/activate');

/* ══ ★★ 12-14「讓很久沒重新載入的舊頁面失效」(6213 案:一個停在 v5.713.0 的頁面還在跑、還會搶登入)★★ ══
   新版頁面登入的那一刻會送 {type:'LXPS_KILL_STALE'} 過來。這裡逐一問同一台裝置上、歸本背景程式管的其他頁面
   「你是哪一版」(LXPS_PING_VER):新版頁面(版本關卡)2.5 秒內會回答 ⇒ 不動它(新舊由版本關卡自己管);
   不會回答的 = 這個機制上線之前就開著、一直沒重新載入的舊頁面 ⇒ 由背景程式直接幫它帶時間參數重新載入
   (navigate:不需要舊頁面配合;重新載入後就是新版,要通過版本關卡才能玩)。
   ・GM 工具分頁(網址帶 gmtool=1)不動:老師的查詢分頁重載要重新登入。
   ・發出要求的那一頁不動。只處理看得到的網頁視窗,不動任何快取與存檔。 */
function _lxpsKillStale(senderId){
  try{
    return self.clients.matchAll({ type: 'window', includeUncontrolled: false }).then(function(list){
      return Promise.all(list.map(function(w){
        try{
          if(!w || w.id === senderId) return null;
          if(/[?&]gmtool=1/.test(String(w.url || ''))) return null;
          return new Promise(function(done){
            var answered = false, ch = null;
            var tm = setTimeout(function(){
              if(answered) return done('alive?');
              try{
                var u = new URL(w.url); u.searchParams.set('_hardRefresh', String(Date.now())); u.searchParams.set('_vgk', '1');
                Promise.resolve(w.navigate(u.toString())).then(function(){ done('reloaded'); }, function(){ done('nav-fail'); });
              }catch(e){ done('nav-throw'); }
            }, 2500);
            try{
              ch = new MessageChannel();
              ch.port1.onmessage = function(){ answered = true; clearTimeout(tm); done('ok'); };
              w.postMessage({ type: 'LXPS_PING_VER' }, [ch.port2]);
            }catch(e){}
          });
        }catch(e){ return null; }
      }));
    })['catch'](function(){ return []; });
  }catch(e){ return Promise.resolve([]); }
}
self.addEventListener('message', function(event){
  try{
    var d = event.data || {};
    if(d.type !== 'LXPS_KILL_STALE') return;
    var from = event.source, fromId = (from && from.id) || '';
    var job = _lxpsKillStale(fromId).then(function(r){
      try{ if(from && from.postMessage) from.postMessage({ type: 'LXPS_KILL_STALE_DONE', r: r }); }catch(_){}
    });
    if(event.waitUntil) event.waitUntil(job);
  }catch(e){}
});
