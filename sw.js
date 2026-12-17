/* ============================================================
 * 小英雄大對抗 — Service Worker (sw.js)
 * 版本: v3.4.15 (與 window._GAME_LOADED_VERSION 同步)
 *
 * 設計重點(iPad 友善):
 *   1. 資源清單由 client 端 postMessage 傳入,SW 不寫死 URL → 老師之後加資源不用改 sw.js
 *   2. 批次下載 (iPad 限制並行 3, 桌機 8) → 避免 iOS 記憶體壓力
 *   3. 單一資源失敗不影響整體 → 跨域 GitHub raw 用 no-cors
 *   4. 快取分層: shell (核心檔案, 隨版本更新) + assets (圖片/音訊, 永久保留)
 *   5. 進度回報給 client → 顯示安裝讀條
 *   6. ★ v3.4.15 — ASSET_CACHE 不再綁版本 (固定為 'lxps-assets-v1')
 *      圖片/音訊以 URL 為 key, GitHub raw 上的素材不會原地改, 沒理由因版本升級
 *      就砍光重抓。這修復了「每次更新都顯示首次安裝+0% 重新下載」的 bug。
 *
 * 更新方式:
 *   每次老師發新版,改下面 SW_VERSION (例 'v3.4.14' → 'v3.4.15') + 改 index.html 內的
 *   window._GAME_LOADED_VERSION 即可。舊版的 SHELL_CACHE 會被清掉(取得新 index.html/JS/CSS),
 *   但 ASSET_CACHE 保留,圖片音訊不會重抓。
 * ============================================================ */

const SW_VERSION = 'v3.9.6';   /* ★ v3.9.6(2026-12-17・對應 v5.837.0)舊頁面沒回應先送延後確認、3 秒無回條才強制重載;同頁內嵌子畫面不單獨重載 */ void 'v3.9.5';   /* ★ v3.9.3(2026-12-14)新版頁面登入時,把同裝置沒回應的舊頁面強制重載(檔尾 _lxpsKillStale) */ void 'v3.9.2';   /* ★ v3.9.2(2026-12-14・老師「立即修復主畫面沒有同步更新」)— ①版本檢查用的小檔(version.json、minigame_ver.json、帶 _vg= 的請求)不再攔截也不再存進程式快取(以前每 60 秒存一筆、只增不減) ②換頁(開首頁)改成專用流程:抓到新的只存一份(不分網址上的時間參數),更新用的換頁(帶 _hardRefresh/_vgr)一定等伺服器、不拿舊快取頂;一般開機等 8 秒(原 2.5 秒)才退回快取 ③啟用時清掉以前堆在程式快取裡的時間參數副本 */ void 'v3.9.1';   // ★ v3.9.1(2026-12-12・對應 v5.758.0・老師「每次重開都重新下載找回不見的 23 個檔案」)— PRECACHE_COMPLETE 多帶 failedUrls(這一輪抓不到的網址,最多 300 筆),讓頁面記住「連續補不回來的檔」改成背景安靜重試;下載/快取邏輯零改動 ｜★ v3.9.0(2026-12-09・對應 v5.655.0)— PNG 瘦身:不透明 PNG 刪(留 .webp＋.jpg)、去背 PNG 改 256 色;看不懂 WebP 的舊機 .webp 改抓同名 .png、再退 .jpg(_lxpsOldImg/_lxpsPngGoneFetch) ｜★ v3.8.9(2026-12-09)— repo 刪光 PNG:png 抓不到改試同名 .jpg/.webp(_lxpsPngGoneFetch) ｜★ v3.8.8(對應遊戲 v5.523.1・2026-12-02)— 同站帶 ?v= 的程式檔改「有快取就直接用」,抓到新版號時刪同檔舊版號 ｜★ v3.8.7(對應遊戲 v5.330.0・2026-11-03)— 新增 PRECACHE_PAUSE:搶答擂台開著時完整下載在批次之間暫停(90 秒沒續自動恢復);其餘邏輯零改動。 ｜前版★ v3.8.6(對應遊戲 v5.286.0・2026-10-21)— no-cache 只套在同站且沒帶 ?v= 版號的程式檔;帶版號與外站 CDN 恢復正常 HTTP 快取。 ｜前版★ v3.8.5(對應遊戲 v5.285.0・2026-10-21・老師裁定「開遊戲先查版本、舊了才清」)— networkFirstShell 抓程式檔改 cache:'no-cache',不再被 GitHub Pages 10 分鐘 HTTP 快取吃到舊檔;素材快取、activate 保留名單、其餘邏輯零改動。 ｜前版★★ v3.8.4(對應遊戲 v5.230.0・2026-09-20・老師回報「iPad 已完整下載的資源重開遊戲後又被刪除」「永遠不可再刪除音畫素材」)★★ activate 的舊快取清除新增保留 'lxpsgame-light-' 前綴（sw-light 舊素材家，由 sw-light v3.12.0 自行搬進共用的 lxps-assets-v2 再刪）；其餘 SW 邏輯零改動。 ｜前版 ★★ v3.8.1(2026-09-11・老師回報「主程式不會下載了，永遠停在檢查是否有缺少的檔案」)★★ 【v3.7.0「續傳佇列自動接續」自傷根治】根因＝v3.7.0 在 activate 事件加了一段「發現 IndexedDB 裡有未完成的舊工作就自動在背景接續抓」，立意是讓 SW 真的被系統整個終止重啟時不必玩家重按下載鈕。但這段對「任何 activate」都會觸發，包含老師這幾輪反覆測試後裝置上早已留下的舊版下載紀錄——每次頁面重整、新版 sw.js 一 activate，就會把那份舊紀錄在背景重新抓一次，跟玩家剛按下的全新下載請求**同時**搶網路頻寬與 Cache Storage 存取，兩個下載互相搶資源，新請求的掃描/下載因此被拖到看起來像「永遠卡住」。修法：直接移除 activate 的自動接續呼叫，改為純清空（activate 時把 IndexedDB 裡任何殘留的舊工作紀錄刪掉，不觸發任何下載）。★ v3.7.x 的其餘價值原封保留：PRECACHE_URLS 仍用 event.waitUntil() 包住（避免下載途中被瀏覽器提早回收）、下載中每批進度仍寫回續傳佇列（供 PRECACHE_STATUS 查詢用）、完成即清除紀錄；只是拿掉了「activate 時自動背景重跑」這個目前弊大於利的行為——這個教室情境下，學生/老師重新整理頁面後手動再按一次下載鈕是完全正常、零成本的操作，不需要為了省這一按，冒著兩份下載互搶資源、看起來卡死的風險。 ｜前版 ★ v3.8.0(對應遊戲 v5.179.0・2026-09-11・老師需求「有辦法加快大對抗完整下載安裝的速度嗎」，裁定乙案「不猜型號，實測自動調速」)— 【並行下載數 AIMD 自動調速】舊碼並行數整趟下載固定(桌機8/iPad3)，是靠 UA 猜裝置等級的保守值，猜低了浪費網路餘裕、猜高了弱網舊機會失敗當機，且蘋果不開放讀取精確 iPad 型號無從查起。改法比照 TCP 壅塞控制 AIMD(加法增、乘法減)精神，不猜型號改靠實測：每批下載完看這批耗時與有無失敗，零失敗+平均每檔<800ms⇒並行數+1(加法增，穩穩試探)；有失敗或平均每檔>3000ms⇒並行數直接砍半(乘法減，比慢慢降更快脫離撐不住的狀態)；介於中間維持不變。上下界仍以 client 提示的裝置等級(conc 參數)當起點：地板=起點一半(至少2)、天花板=起點2倍(iOS-like 最高封頂6，避免網路好到誤判成桌機等級硬衝爆舊 iPad 記憶體)。當下調速後的 CONC 同步寫進續傳佇列，SW 重啟續傳從上次調到的值接著跑，不會每次都打回起點重新摸索。批次間隔(iPad 150ms/桌機 50ms)改吃「當初是否 iOS-like 起點」而非當下 CONC 數字，避免調高後誤判成桌機少了喘息間隔。★ 掃描/下載/格式感知/CDN 改寫/v3.7.x 續傳佇列邏輯一行未動。 ｜前版 ★ v3.7.1(對應遊戲 v5.178.0・2026-09-11・老師回報「小遊戲都能一次下載成功，主程式卻要等很久然後突然重新啟動跳回首頁」)— 【v3.7.0 IndexedDB 連線洩漏根治】根因：v3.7.0 新增的 _lxpsIdbOpen() 每次呼叫都用 indexedDB.open() 開一條全新連線且從未 close()；主程式下載批次掃描(每 60 筆一批)與批次下載(每批進度)都各自呼叫 _saveJob() 寫一次佇列，資源數遠多於小遊戲，短時間內會開出大量從未關閉的 IndexedDB 連線，疊加既有的 Cache Storage 操作，容易在記憶體有限裝置(尤其 iPad)上拖慢分頁甚至被系統判定過度占用資源而強制重載——就是老師看到的「等很久、然後突然重新啟動、跳回首頁」。修法：①_lxpsIdbOpen() 改為整個 SW 生命週期只開一條連線並快取重複使用(標準 IndexedDB 用法)，連線意外關閉時才清快取重開；②_saveJob() 加節流(至少間隔 400ms 才真的寫一次)，降低主程式資源數多時的 IndexedDB 交易量。★ v3.7.0 的三項修法(waitUntil 包住下載鏈/續傳佇列/廣播所有分頁/PRECACHE_STATUS)本身邏輯不變，只修正資源管理疏漏。 ｜前版 ★ v3.7.0(對應遊戲 v5.177.0・2026-09-11・老師需求「完整下載安裝時保留下載連線,避免遊戲一直自己重新啟動中斷下載」)— 【下載安裝可續傳・不擋人 第一階段:SW 端續傳佇列】根因=舊碼 PRECACHE_URLS 訊息處理完全沒有 event.waitUntil(),下載這條 promise 鏈只是「剛好」在瀏覽器認定 SW 閒置前跑完;頁面重整/背景切走/瀏覽器記憶體壓力回收 SW 時,下載會被腰斬,下次只能整個重新開始掃描(雖然已快取的部分不必重抓,但校網慢、幾百個檔案逐一 cache.match 掃描本身也要時間,體感就是「一直自己重新啟動中斷下載」)。修法三件事:①PRECACHE_URLS 處理改用 event.waitUntil(precacheUrlsInBatches(...)) 包住,明確告訴瀏覽器「這個下載還沒做完,先不要回收我」,大幅降低下載途中被腰斬的機率。②新增 IndexedDB 續傳佇列(_lxpsIdbOpen/_lxpsIdbGet/_lxpsIdbPut,db 名 lxps-precache-db,store 'job'):開始下載時把 urls/wantsWebp/conc 存進去,每批下載完更新最新 done/failed/total 進度,全部完成才清除;即使 SW 真的被整個終止重啟(不是只重整頁面,是連 SW 都被系統殺掉),下次 activate 時會自動檢查佇列,有未完成的工作就自動在背景繼續抓,不必等玩家重新按下載鈕。③進度回報改為同時廣播給「所有已開啟的分頁」(clients.matchAll)而不只是當初按下載鈕的那個分頁 client——玩家如果在下載中重整頁面,新頁面一樣收得到後續進度,不會看起來像「斷線」。★ 新增 PRECACHE_STATUS 訊息類型,頁面可隨時查詢目前續傳佇列的進度(done/total/active),不必重新送出完整 urls 清單才能知道現況,為下一階段「頁面改查詢式進度小卡、不再全螢幕遮罩鎖畫面」鋪路。★ 本輪刻意不做:容量重估(仍用舊估算文字)、頁面 UI 改版(仍是全螢幕遮罩)——下一階段再做,避免一次改動範圍過大難以驗證。舊有的批次掃描/下載/格式感知(webp/jpg)/CDN 改寫/並行數判定邏輯一行未動。 ｜前版 ★ v3.6.0(對應遊戲 v5.149.0・2026-09-07)— 【根目錄 sw.js 誤傳修復】2026-09-06 小遊戲 v1.7.2 交付時 minigame/sw.js 被誤傳到根目錄覆蓋本檔(小遊戲 SW 不認 PRECACHE_URLS/GET_VERSION ⇒ 主程式「首次安裝中」讀條永遠 0/435;老師 PC 與新電腦皆卡住)。本檔由 git 歷史 ece00e08(v3.5.99・2026-09-04)一字不差復原,只 bump 版號讓所有裝置重抓 shell 並汰換掉錯誤的 SW。⚠⚠ 上傳鐵則:根目錄 sw.js 檔頭必為「小英雄大對抗 — Service Worker」;minigame/sw.js 檔頭為「小英雄小遊戲」,兩檔絕不可互換。SW 邏輯零改動。 ｜前版 ★ v3.5.99(對應遊戲 v5.140.0)— 首頁新增「🎮 迷你遊戲模式」入口(minigame/ 獨立 PWA)⇒ shell 必須更新才拿得到新的 index.html/main.css;同時本版於 activate 加入 'lxps-mini-' 快取白名單(見下方),避免主程式每次更版就把小遊戲的離線快取清空。 ｜ ★ v3.5.98(對應遊戲 v5.126.0)— 【新裝置完整安裝卡很久根治·老師換新電腦實測回報】①install 只抓一次 index.html:'./' 與 './index.html' 是同一份檔(gz 約 3.2MB),舊碼兩個 key 各 fetch 一次白抓一趟,而 SW 必須等 install 全部跑完才 active/claim ⇒ 客端在那之前 controller 恆 null;改為抓一次 clone 塞兩個 key,shell 由約 7.6MB 降為約 4.4MB。②預載前的快取比對改分批(每批 60)並逐批回報 scanning 進度:舊碼一次丟出全部 URL 的 cache.match(每支最多 3 個候選 key)、全掃完才送第一筆 progress ⇒ 新裝置快取全空時讀條停在 0 不動。③並行數改吃客端提示 iosLike:原 UA 判定含 Macintosh,真 Mac 桌機被誤判成 iPad 砍到 3 條並行且每批多休 100ms(iPadOS 的 UA 同樣是 Macintosh,唯一分得開的 maxTouchPoints 只有主執行緒讀得到);沒帶 iosLike 的舊客端一律退回原 CONCURRENT,行為不變。★ 快取鍵格式、CDN 改寫、fetch 策略一行未動。 ｜前版   // ★ v3.5.97(對應遊戲 v5.117.0)— 版號 bump:admin_panel.js 選單分組與整併改版,必須讓已安裝 SW 的 iPad 重抓 shell 快取。本輪 SW 邏輯零改動。 ｜前版   // ★ v3.5.96(對應遊戲 v5.116.0)— 版號 bump:world-boss.js / world-boss-ui.html 同輪接線「題庫可見性」的 'wb' 場景,必須讓已安裝 SW 的 iPad 重抓 shell 快取,否則龍王戰會吃到沒有可見性守門的舊檔。本輪 SW 邏輯零改動。 ｜前版   // ★ v3.5.95(對應遊戲 v5.115.0)— 版號 bump:adv_quiz_db.js 新增六上自然 200 題(檔案變大約 32KB),必須讓已安裝 SW 的 iPad 重抓 shell 快取,否則學生會吃到沒有六上自然題庫的舊檔而在科目選單看不到四個新單元。本輪 SW 邏輯零改動。 ｜前版   // ★ v3.5.93(對應遊戲 v5.14.0)— 圖片瘦身全面接管(老師裁定「更新後的玩家全部自動用 JPG 取代舊 348 張 PNG」):①activate 一次性清 ASSET_CACHE 可JPG化的舊 png 鍵(冪等)→已快取玩家下次載圖自動改抓 jpg/webp ②precache 格式感知(Accept 學習旗標+客端 supportsWebp 提示;偏好格式 404 退回 png·鍵用實抓格式)→舊 iPad 完整下載 297MB 級→43MB 級 ③cacheFirstAsset 三 key 查詢(want→png→jpg)防格式錯配白做 ｜前版 ★ v3.5.92(對應遊戲 v5.13.0)— 圖片瘦身甲案:_lxpsPickAssetUrl 舊機(不支援 webp)png 請求改試同名 .jpg(q88·404 自動退回 png·雙 key 快取沿用 v3.5.88/89 零改動);新機 png→webp 完全不變;排除 icon-*/avatar_parts//_去背/body_。⚠上傳順序鐵則:jpg/webp 圖包先上、本檔最後上 ｜前版 ★ v3.5.91(對應遊戲 v5.12.0)— SHELL_URLS 新增 './mainstory.js'(主線劇情引擎自 index.html 拆檔·隨核心檔快取,離線可用)｜前版 ★ v3.5.90(對應遊戲 v4.55.0)— SHELL_URLS 新增 './avatar_db.js'(主角捏臉系統 Phase 1 新檔,隨核心檔快取,離線可用)｜前版 ★ v3.5.89 — 資源圖快取根治:fallback 全改 CORS(讀得到 status)、只快取確認 200、錯誤(403/429)一律不快取;修掉 v3.5.88「no-cors opaque 錯誤被當成功圖快取」造成的永久壞圖(只有高頻載入的主角/機關王/初始隊先存到正確圖才正常);ASSET_CACHE 一次性 v1→v2 清中毒快取;cacheFirstAsset 雙 key 查詢(webp 未命中再查 png,讓 precache 不再白做);precache 同步去 opaque-bug 改 CORS｜前版 v3.5.88 — WebP 自動改寫(cacheFirstAsset:支援的瀏覽器 png→webp·舊 iPad 與 /icon-*.png 維持 png·webp 404 自動退回 png)，新機圖片傳輸大減、舊機與離線行為不變；cache key 改用實際抓取 URL(webp/png 各存各的)｜前版 v3.5.87(對應遊戲 v3.15.94)— 載入可靠性強化:SHELL_CACHE 改固定不綁版本(跨版本保留「上次成功版」當 fallback)→ 解決「改版後新 shell 快取尚未填好、慢校網撈不到 fallback 而卡住進不去」;networkFirstShell 逾時 5s→2.5s + fallback 改全快取庫比對(caches.match)→ 慢網更快回快取、回頭裝置幾乎一定進得去。仍為 network-first(線上先抓最新,更新即時生效不變)｜前版 v3.5.86 jsDelivr CDN 改寫
// ★ v3.5.87 — SHELL_CACHE 改「固定不綁版本」(原 'lxps-shell-'+SW_VERSION):
//   原設計每次 bump SW_VERSION → 新 SHELL_CACHE 是空的,activate 又把舊版 shell 快取刪掉,
//   慢校網下 networkFirstShell 逾時想 fallback 時「新快取空、舊快取已刪」→ 撈不到 → 卡住下載不完。
//   改固定 'lxps-shell-v1' 後:install 會以 cache:'reload' 重抓 SHELL_URLS 覆蓋成最新(改版仍即時),
//   但快取本身跨版本保留 →「上次成功完整載入」永遠在,逾時/離線一定有 fallback,回頭裝置幾乎 100% 進得去。
const SHELL_CACHE = 'lxps-shell-v1';
// ★ v3.4.15 — ASSET_CACHE 固定不綁版本, 避免每次更新都把圖片音訊砍光重抓
// ★ v3.5.89 — 一次性 v1→v2:清掉 v3.5.88 opaque-bug 寫進來的「壞圖快取」(403/429 被當成功)。
//   這是「ASSET_CACHE 永不改」鐵則的單次例外;改完每台裝置下次只重抓「用到的」圖一次,
//   有 raw + jsDelivr 雙來源 × webp/png 共四重備援,校網短暫 429 也會自己救回。日後不再動此名。
const ASSET_CACHE = 'lxps-assets-v2';

// ─────────────────────────────────────────────
// ★ v3.7.0 — 下載續傳佇列(IndexedDB)
//   只存一筆「目前進行中的下載工作」(key 固定 'job'),不做多工作排隊(目前只有一種下載任務)。
//   job = { urls, wantsWebp, conc, batchId, done, failed, total, scanning, startedAt, updatedAt }
//   全部完成或發生致命錯誤時整筆刪除,避免殘留佇列讓下次 activate 誤判成「還沒做完」而重抓。
// ─────────────────────────────────────────────
var _LXPS_IDB_NAME = 'lxps-precache-db';
var _LXPS_IDB_STORE = 'job';

// ★ v3.7.1(2026-09-11・老師回報「小遊戲都能一次下載成功，主程式卻等很久然後突然重新啟動跳回首頁」)
//   根因＝v3.7.0 的 _lxpsIdbOpen() 每次呼叫都 indexedDB.open() 開一條全新連線，且從不 close()。
//   小遊戲檔案少、進度回報次數少，開個幾條連線不明顯；主程式資源有數百個，批次下載+批次掃描每一筆
//   進度都呼叫 _saveJob() 寫一次 IndexedDB ⇒ 短時間內開出大量從未關閉的連線，疊加原本的 Cache Storage
//   操作，在記憶體有限的裝置（尤其 iPad）上會拖慢甚至讓分頁被系統判定過度佔用資源而強制重載
//   ——玩家體感正是「等很久、然後突然重新啟動、跳回首頁」。
//   修法：整個 SW 生命週期只開一條連線並重複使用（標準 IndexedDB 用法本就該如此），
//   用 _LXPS_IDB_CONN 快取「開啟中的 Promise」，之後所有讀寫共用同一個 db 物件，不再重複開檔。
var _LXPS_IDB_CONN = null;

function _lxpsIdbOpen(){
  if(_LXPS_IDB_CONN) return _LXPS_IDB_CONN;   // ★ v3.7.1 — 重複使用同一條連線,不再每次呼叫都開新的
  _LXPS_IDB_CONN = new Promise(function(resolve, reject){
    var req = indexedDB.open(_LXPS_IDB_NAME, 1);
    req.onupgradeneeded = function(){
      var db = req.result;
      if(!db.objectStoreNames.contains(_LXPS_IDB_STORE)){
        db.createObjectStore(_LXPS_IDB_STORE);
      }
    };
    req.onsuccess = function(){
      // 連線意外關閉(如瀏覽器清快取/使用者手動清資料)時清掉快取,下次呼叫會自動重開一條新的
      req.result.onclose = function(){ _LXPS_IDB_CONN = null; };
      resolve(req.result);
    };
    req.onerror = function(){ _LXPS_IDB_CONN = null; reject(req.error); };
  });
  return _LXPS_IDB_CONN;
}
function _lxpsIdbGet(key){
  return _lxpsIdbOpen().then(function(db){
    return new Promise(function(resolve){
      try{
        var tx = db.transaction(_LXPS_IDB_STORE, 'readonly');
        var st = tx.objectStore(_LXPS_IDB_STORE);
        var req = st.get(key);
        req.onsuccess = function(){ resolve(req.result || null); };
        req.onerror = function(){ resolve(null); };
      }catch(e){ resolve(null); }
    });
  }).catch(function(){ return null; });
}
function _lxpsIdbPut(key, val){
  return _lxpsIdbOpen().then(function(db){
    return new Promise(function(resolve){
      try{
        var tx = db.transaction(_LXPS_IDB_STORE, 'readwrite');
        var st = tx.objectStore(_LXPS_IDB_STORE);
        var req = st.put(val, key);
        req.onsuccess = function(){ resolve(true); };
        req.onerror = function(){ resolve(false); };
      }catch(e){ resolve(false); }
    });
  }).catch(function(){ return false; });
}
function _lxpsIdbDelete(key){
  return _lxpsIdbOpen().then(function(db){
    return new Promise(function(resolve){
      try{
        var tx = db.transaction(_LXPS_IDB_STORE, 'readwrite');
        var st = tx.objectStore(_LXPS_IDB_STORE);
        var req = st.delete(key);
        req.onsuccess = function(){ resolve(true); };
        req.onerror = function(){ resolve(false); };
      }catch(e){ resolve(false); }
    });
  }).catch(function(){ return false; });
}
// 廣播訊息給「目前所有開啟的分頁」(不只是當初送出下載指令的那個 client)
// ⇒ 玩家下載中重整/切分頁,新分頁一樣收得到後續進度,不會看起來像斷線。
function _lxpsBroadcastAll(msg){
  return self.clients.matchAll({ includeUncontrolled: true }).then(function(list){
    list.forEach(function(c){
      try{ c.postMessage(msg); }catch(e){}
    });
  }).catch(function(){});
}

// 同層核心檔案 — SW 安裝時自動抓 (這些一定要快取)
const SHELL_URLS = [
  './',
  './index.html',
  './minigame/play_tab.js',
  './main.css',
  './adv_quiz_db.js',
  './hero_db.js',
  './avatar_db.js',
  './mainstory.js',
  './world-boss.js',
  './world-boss-ui.html',
  './game_changelog.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-180.png',
  './icon-152.png'
];

// 偵測 iPad/iOS — 限制並行 3 (桌機 8)
// (SW 內 navigator.userAgent 仍可用, 但要保守)
// ★ v3.5.98 — 這條 UA 判定含 Macintosh,所以「真正的 Mac 桌機」也會被當成 iPad,
//   並行數被砍到 3 條 ⇒ 完整安裝慢一倍以上。iPadOS 的 UA 同樣是 Macintosh,
//   唯一分得開的是 navigator.maxTouchPoints,而 SW 的 WorkerNavigator 讀不到它。
//   ⇒ 保留本常數當「客端沒給提示時的保守預設」,實際並行數改由 index.html 傳來的
//     iosLike 決定(見 precacheUrlsInBatches 的 conc)。
const IS_IOS_LIKE = /iPad|iPhone|iPod|Macintosh/i.test(self.navigator.userAgent || '');
const CONCURRENT = IS_IOS_LIKE ? 3 : 8;

// ═══════════════════════════════════════════════════════════════════════
// ★ v3.4.15 — CDN 鏡像改寫 (繞過 GitHub raw 對未認證 IP 的 429 限流)
// ───────────────────────────────────────────────────────────────────────
// 背景: GitHub 在 2025/5/8 對 raw.githubusercontent.com 加上未認證限流。
//       學校所有師生共用同 NAT IP, 一節課 30+ 人同步首裝 PWA 會大量 429 失敗。
//       解法: 把 GitHub raw URL 改抓 jsDelivr CDN, 但快取 key 仍用原 URL,
//       這樣 source code 完全不用改, 切換 / 回退都很簡單。
//
// 使用方式:
//   USE_CDN_REWRITE = false (預設)  → 仍直接抓 GitHub, 跟舊版行為一樣
//   USE_CDN_REWRITE = true          → 自動改抓 jsDelivr
//
// 切換步驟 (老師務必先驗證 jsDelivr 對「-」repo 解析正常後再開啟):
//
//   【方法 1: 從瀏覽器 console 測試 (不必改 sw.js, 立刻生效, 適合先驗證)】
//     a) 開遊戲, F12 console 跑:
//        navigator.serviceWorker.controller.postMessage({
//          type:'TEST_CDN',
//          testPath:'manifest.json'
//        });
//     b) 等 console 出現 [SW] TEST_CDN 結果。若 ok=true → CDN 可用
//     c) 跑下行讓本次 session 切換到 CDN:
//        navigator.serviceWorker.controller.postMessage({type:'SET_CDN_REWRITE', enabled:true});
//     d) 觀察一陣子, 確認穩定後再走方法 2 永久開啟
//
//   【方法 2: 永久開啟 (改 sw.js, 推 GitHub)】
//     a) 把下面 USE_CDN_REWRITE 改為 true
//     b) 升 SW_VERSION 一個小版號 (例 v3.4.15 → v3.4.16) + 對應升 index.html 的版號
//     c) push GitHub → 玩家下次開遊戲自動切換
//
//   萬一 jsDelivr 出狀況: 改回 false → 再升版號 → push → 玩家拿到舊邏輯
// ═══════════════════════════════════════════════════════════════════════
// 用 let 而非 const, 是為了允許從 client 動態切換 (見上方方法 1)
let USE_CDN_REWRITE = true; // ★ v3.5.86 正式開啟(繞 GitHub raw 429);jsDelivr 抓不到會自動回退 GitHub raw,不會壞圖

// ★ v3.5.86 — 改寫白名單:遊戲實際用到的「全部」素材 repo。
//   原本只認 '-'(42檔),漏了 LXPSGAME(80檔,最大宗)和 ChrisRaelGameMaster/Game(37檔),
//   導致 117/159 個素材仍直撞 GitHub raw 429。這裡補齊三個 repo。
//   ★ 未來若新增素材 repo,只要在這個陣列加一筆即可(其餘程式完全不用動)。
const CDN_REPOS = [
  { user: 'clarebox123jp-art',   repo: 'LXPSGAME', branch: 'main' }
  // ★ v3.16.12 — 已移除舊倉 '-' 與 ChrisRaelGameMaster/Game(素材全統一至 LXPSGAME 單一倉)
];

// TEST_CDN 工具的預設測試目標(僅供 console 驗證用,不影響改寫邏輯)
const GITHUB_USER = 'clarebox123jp-art';
const GITHUB_REPO = '-';
const GITHUB_BRANCH = 'main';

// 判斷 {user,repo} 是否在改寫白名單內
function _isCdnRepo(user, repo){
  for(var i = 0; i < CDN_REPOS.length; i++){
    if(CDN_REPOS[i].user === user && CDN_REPOS[i].repo === repo) return true;
  }
  return false;
}

// 把 GitHub raw URL 改寫成 jsDelivr URL (若不在白名單或解析失敗回傳 null, caller 抓原 URL)
//   支援的格式:
//     https://github.com/{user}/{repo}/raw/{branch}/{path}
//     https://raw.githubusercontent.com/{user}/{repo}/{branch}/{path}
//     https://raw.githubusercontent.com/{user}/{repo}/refs/heads/{branch}/{path}
function rewriteToJsDelivr(originalUrl){
  if(!USE_CDN_REWRITE) return null;
  try {
    var u = new URL(originalUrl);
    var user = null, repo = null, branch = null, path = null;
    if(u.hostname === 'github.com'){
      // /{user}/{repo}/raw/{branch}/{...path}
      var m = u.pathname.match(/^\/([^\/]+)\/([^\/]+)\/raw\/([^\/]+)\/(.+)$/);
      if(m){ user = m[1]; repo = m[2]; branch = m[3]; path = m[4]; }
    } else if(u.hostname === 'raw.githubusercontent.com'){
      // /{user}/{repo}/{branch}/{...path}  或  /{user}/{repo}/refs/heads/{branch}/{...path}
      var m1 = u.pathname.match(/^\/([^\/]+)\/([^\/]+)\/refs\/heads\/([^\/]+)\/(.+)$/);
      var m2 = m1 ? null : u.pathname.match(/^\/([^\/]+)\/([^\/]+)\/([^\/]+)\/(.+)$/);
      var m = m1 || m2;
      if(m){ user = m[1]; repo = m[2]; branch = m[3]; path = m[4]; }
    }
    // ★ v3.5.86 — 只改寫白名單內的 repo;其餘(cdnjs、Google Fonts、未知 repo)維持原樣
    if(!path || !_isCdnRepo(user, repo)) return null;
    // 注意: path 內可能含 URL-encoded 中文檔名, 不要再 encode/decode 一次
    return 'https://cdn.jsdelivr.net/gh/' + user + '/' + repo + '@' + branch + '/' + path;
  } catch(_) {
    return null;
  }
}

// 抓 URL (有 CDN 鏡像時優先抓鏡像, 失敗 fallback 回原 URL)
// 注意: 給 caller 的 Response 不會帶 url, caller 仍用原 URL 當 cache key
function fetchWithCdnFallback(originalUrl, fetchOpts){
  var cdnUrl = rewriteToJsDelivr(originalUrl);
  if(!cdnUrl){
    return fetch(originalUrl, fetchOpts);
  }
  return fetch(cdnUrl, fetchOpts).then(function(res){
    // 200 OK 或 opaque (no-cors 的跨域 response) 都當成功
    if(res && (res.ok || res.type === 'opaque')) return res;
    // CDN 回了 4xx/5xx — fallback 回原 URL (jsDelivr 對單字符 repo 不支援的情況)
    console.warn('[SW] CDN miss, fallback to GitHub:', originalUrl, 'CDN status:', res && res.status);
    return fetch(originalUrl, fetchOpts);
  }).catch(function(err){
    console.warn('[SW] CDN fetch error, fallback to GitHub:', originalUrl, err && err.message);
    return fetch(originalUrl, fetchOpts);
  });
}

// ─────────────────────────────────────────────
// install: 抓核心 shell
// ─────────────────────────────────────────────
self.addEventListener('install', function(event){
  console.log('[SW] install', SW_VERSION);
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function(cache){
      // ★ v3.5.98 — './' 與 './index.html' 是同一份檔案(壓縮後約 3.2MB)。
      //   舊碼把它們當成兩個獨立 URL 各 fetch 一次(且 cache:'reload' 會繞過瀏覽器剛剛
      //   為了顯示網頁而下載的那一份)⇒ 新裝置 install 白抓 3.2MB,
      //   而 SW 必須等 install 全部跑完才會 active/claim ⇒ 這段就是老師回報
      //   「新電腦點完整安裝卡很久才開始下載」的第二大塊。
      //   修法:只抓一次,clone 之後塞進兩個 cache key(結果與舊碼完全一致,只是少抓一趟)。
      var _INDEX_KEYS = ['./', './index.html'];
      var _indexJob = fetch('./index.html', { cache: 'reload' }).then(function(res){
        if(res && (res.ok || res.type === 'opaque')){
          var res2 = res.clone();               // ⚠ 必須在 body 被 put 消費前先 clone
          return cache.put('./index.html', res).then(function(){
            return cache.put('./', res2);
          });
        }
      }).catch(function(err){
        console.warn('[SW] shell failed: ./index.html', err);
      });
      var _rest = SHELL_URLS.filter(function(u){ return _INDEX_KEYS.indexOf(u) === -1; });
      // 用 addAll 但允許部分失敗 — 改用 Promise.allSettled
      return Promise.allSettled(
        [_indexJob].concat(_rest.map(function(url){
          return fetch(url, { cache: 'reload' }).then(function(res){
            if(res && (res.ok || res.type === 'opaque')){
              return cache.put(url, res);
            }
          }).catch(function(err){
            console.warn('[SW] shell failed:', url, err);
          });
        }))
      );
    }).then(function(){
      // 不自動 skipWaiting — 由 client 發訊息決定 (避免戰鬥中斷線)
      console.log('[SW] shell installed');
    })
  );
});

// ─────────────────────────────────────────────
// activate: 清除舊版 SHELL 快取 (ASSET 快取保留, 因為它不綁版本)
// ─────────────────────────────────────────────
self.addEventListener('activate', function(event){
  console.log('[SW] activate', SW_VERSION);
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(key){
        // ★ v3.4.15 — 保留當前版本的 SHELL_CACHE 和固定的 ASSET_CACHE
        // 舊版的 lxps-shell-vX.X.X 會被清掉, 但 lxps-assets-v1 永遠保留
        // 同時清掉 v3.4.15 之前的舊 lxps-assets-vX.X.X (一次性遷移)
        // ★★ v5.140.0(2026-09-03)— 放過「小英雄小遊戲」獨立小程式的快取 ★★
        //   CacheStorage 是整個 origin 共用的,而上面這條判斷會把「不是自己那兩個名字」
        //   的快取全部刪掉 ⇒ 主程式每更新一次版本,minigame/ 的離線快取就會被清光,
        //   舊平板/慢網的學生下次開小遊戲又得整包重抓,完全違背小遊戲的存在目的。
        //   ⇒ 一律保留 'lxps-mini-' 前綴;小遊戲自己的 sw.js 也只清自己的前綴,雙向互不侵犯。
        if(key.indexOf('lxps-mini-') === 0) return;
        /* ★ v3.8.4 — 也放過 sw-light 的舊素材家 'lxpsgame-light-*'：sw-light v3.12.0 起改與本檔共用 ASSET_CACHE，
           舊家由 sw-light activate 一次性搬進 ASSET_CACHE 後自己刪；本檔若先接管就砍掉，等於把那台裝置累積的素材整包清空
           （老師回報「重開遊戲後檔案又被刪除、要重新慢慢抓」的成因之一）。素材只能被搬、不能被砍。 */
        if(key.indexOf('lxpsgame-light-') === 0) return;
        if(key !== SHELL_CACHE && key !== ASSET_CACHE){
          console.log('[SW] delete old cache:', key);
          return caches.delete(key);
        }
      }));
    }).then(function(){
      // ★ v3.5.93 — 圖片瘦身一次性遷移(老師 2026-08-04 裁定「更新後的玩家全部自動用 JPG 取代舊 348 張 PNG」):
      //   清掉 ASSET_CACHE 內「可 JPG 化的 .png 快取鍵」(排除 icon/avatar_parts/_去背/body_ 與去背透明圖),
      //   已快取大 PNG 的舊玩家下次載到該圖時改抓小 JPG、新機改抓 WebP(cache-first 不清不會換)。
      //   遷移後鍵已是 jpg/webp,之後每版 activate 再跑此規則幾乎清不到東西(冪等·零成本)。
      /* ★★ v3.8.3 — 這段遷移原本**每次 activate 都整包重跑一次**(上面那句「幾乎清不到東西」的假設不成立) ★★
         它會刪掉所有「可 JPG 化的 .png 快取鍵」，但 precache 在偏好格式 404 時**會退回存 .png**
         （伺服器上本來就沒有對應 jpg/webp 的圖），那些鍵於是每 bump 一次版號就被清掉一次、
         玩家每次更新都要重抓那批圖 —— 正好落在老師回報的「重開之後又變成要重新下載」這個體感上。
         ⇒ 改為一次性：用 IndexedDB 旗標記住做過了，之後永不再跑。
         ⚠ 旗標讀寫失敗時**跳過遷移**：少刪只是多留幾個舊鍵(無害)，多刪則是害玩家重抓(有害)。 */
      return _lxpsIdbGet('pngSlimMigrated').then(function(flag){
        if(flag && flag.done) return;
        return caches.open(ASSET_CACHE).then(function(cache){
          return cache.keys().then(function(reqs){
            var kill = reqs.filter(function(r){ return _lxpsPngSlimEligible(r.url); });
            if(kill.length){ console.log('[SW v3.8.3] 圖片瘦身遷移(一次性):清除舊 png 快取鍵', kill.length, '筆'); }
            return Promise.all(kill.map(function(r){ return cache.delete(r).catch(function(){}); }));
          });
        }).then(function(){
          return _lxpsIdbPut('pngSlimMigrated', { done: true, at: Date.now() }).catch(function(){});
        });
      }).catch(function(){});
    }).then(function(){
      return self.clients.claim();
    }).then(function(){
      return _lxpsPurgeStampedShell();   /* ★ v3.9.2 放在接管之後:清不完也不擋接管 */
    }).then(function(){
      // ★ v3.8.1 — 清掉續傳佇列裡任何殘留的舊工作紀錄(見 SW_VERSION 註解根因)，
      //   純環境清理，不會觸發任何下載動作。
      return _lxpsIdbDelete('job').catch(function(){});
    })
  );
});

// ─────────────────────────────────────────────
// fetch:
//   圖片/音訊/字型 → cache-first (URL 為 key, 不會原地改, 永久快取)
//   HTML/JS/CSS/其餘 → ★ v3.5.34 network-first (帶 5 秒逾時 fallback 快取)
// ─────────────────────────────────────────────
// ★★★ v3.5.34(2026-06-05)— 根治「版本更新不完全, 玩家玩到舊版 bug」★★★
//   舊版 bug: 此處 HTML/JS/CSS 走 staleWhileRevalidate(先回「舊」快取、背景才更新),
//             所以玩家「這次」開啟一定拿到舊 index.html / 舊 JS → 已修好的 bug 又出現,
//             要再開一次才會套到新版。共用 iPad「開一下就關 / 換人」→ 新版常常永遠套不上,
//             連帶老師做的所有「防汙染 / 防訪客」修正都送不到那些玩家手上。
//   修法: 程式碼類(HTML/JS/CSS)改 network-first — 線上一律先抓最新, 抓到就更新快取;
//          5 秒逾時或離線才 fallback 用快取(維持可離線玩)。圖片/音訊維持 cache-first 不變
//          (素材不會原地改, 沒理由每次重抓, 也不踩 GitHub raw 429)。
//   安全: 不自動 skipWaiting(避免「舊頁面 + 新 lazy chunk」版本錯位); 新 SW 由 banner /
//          下次完整重開 / client 端開機自癒 接管。network-first 一旦生效, 往後每次開啟都最新。
// ─────────────────────────────────────────────
self.addEventListener('fetch', function(event){
  var req = event.request;

  // 只處理 GET
  if(req.method !== 'GET') return;

  var url = new URL(req.url);

  // 跳過 Firebase / WebSocket / chrome-extension 等
  if(url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if(url.hostname.indexOf('firestore.googleapis.com') !== -1) return;
  if(url.hostname.indexOf('firebaseinstallations') !== -1) return;
  if(url.hostname.indexOf('identitytoolkit') !== -1) return;
  if(url.hostname.indexOf('securetoken') !== -1) return;
  if(url.hostname.indexOf('google-analytics') !== -1) return;
  if(url.hostname.indexOf('googletagmanager') !== -1) return;
  /* ★ v3.9.4(12-14・比照小遊戲 402dd256「創藝作品沒從雲端同步」根因)— Google／Firebase 的雲端服務一律不攔截:
     以前只排除了登入與資料庫幾個主機,雲端儲存(firebasestorage.googleapis.com)沒排除 ⇒
       ① 問「檔案資訊」的網址以 .jpg/.png/.mp3 結尾時被當成素材永久快取(裡面的下載代碼也跟著是舊的)⇒ 肖像、作品縮圖、雲端音效換了新檔,這台永遠拿舊的;
       ② 其他雲端請求走「網路優先、2.5 秒沒回就給上次存的」⇒ 校網慢時讀到舊的清單/資料,而且每個回應都存進程式快取、只增不減。
     修法:這些主機交回瀏覽器直接走網路(頁面端該不該用 HTTP 快取由它自己決定)。Google 字型/程式庫(gstatic、fonts)不在此列,照舊快取。 */
  if(url.origin !== self.location.origin && /(^|\.)(googleapis\.com|firebaseio\.com|firebasedatabase\.app|firebasestorage\.app|firebaseapp\.com|cloudfunctions\.net)$/i.test(url.hostname) && !/^fonts\./i.test(url.hostname)) return;

  /* ★ v3.9.2 版本檢查用的請求一律不攔截,交回瀏覽器直接問伺服器(頁面端本來就帶 cache:'no-store')。
     以前會掉進 networkFirstShell:每次檢查的網址都帶不同的時間參數 ⇒ 每次都在程式快取多存一筆,
     全校每台每 60 秒一筆、只增不減,吃 iPad 空間、也讓「按更新」時逐筆清快取越來越慢。 */
  if(url.origin === self.location.origin){
    if(/\/(version\.json|minigame_ver\.json)$/i.test(url.pathname)) return;
    if(/[?&]_vg=/.test(url.search)) return;
  }
  /* ★ v3.9.2 換頁(開網頁本體)走專用流程,見 _lxpsNavShell */
  if(req.mode === 'navigate'){ event.respondWith(_lxpsNavShell(req)); return; }

  // 判斷是圖片/音訊資源 → cache-first
  var isAsset = /\.(png|jpg|jpeg|gif|webp|svg|mp3|m4a|wav|ogg|woff2?|ttf|otf)(\?|$)/i.test(req.url);

  // ★★ v3.5.94（老師裁定甲·2026-08-19）— 影片(mp4/webm/mov)納入「素材」處理。
  // 【舊行為的三個病灶】isAsset 的白名單**沒有 mp4** → 所有影片掉進 networkFirstShell：
  //   ① 完全用不到 jsDelivr 鏡像（USE_CDN_REWRITE 只作用在 cacheFirstAsset）
  //      → 全校同一個 NAT IP 直撞 raw.githubusercontent 吃 429，且 raw 只給 max-age=300（5 分鐘）。
  //   ② <video> 發 Range 請求 → 回 206 → Cache API 不接受 206，cache.put 直接 throw（被 catch 吞掉）
  //      ⇒ **影片從來沒有被 SW 成功快取過一次**。
  //   ③ 每支影片每次播放都多跑一個 2.5s timer + res.clone() 的 body tee。
  // 【修法】另立 cacheFirstVideo（刻意不併進 cacheFirstAsset，圖片路徑一行不動＝零風險隔離）：
  //   jsDelivr 優先 → raw 兜底 → 重包成明確 Content-Type: video/mp4 的完整 200 回應
  //   → 同時根治 v5.55.0/v5.66.0 一直在打的「raw 回 application/octet-stream + nosniff
  //     導致 iPad Safari 時而拒絕解碼＝黑屏」根因，且存進 ASSET_CACHE 後永久命中、零網路。
  var isVideo = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(req.url);

  if(isVideo){
    event.respondWith(cacheFirstVideo(req));
  } else if(isAsset){
    event.respondWith(cacheFirstAsset(req));
  } else {
    // ★ v3.5.34 — HTML/JS/CSS 改 network-first(線上一律最新, 逾時/離線 fallback 快取)
    event.respondWith(networkFirstShell(req));
  }
});

// ★ v3.5.88 — WebP 自動改寫 helper：支援 webp 的瀏覽器(Accept 含 image/webp)抓 .png 時,
//   把目標改成同名 .webp；PWA icon(/icon-*.png) 維持 png(WebP 當不了 icon)。
//   舊 iPad(iOS<14·Accept 不含 image/webp) 與 .gif/.mp3/.m4a 等一律回原 URL → 行為不變。
// ★ v3.5.93 — 圖片瘦身共用判定:此 .png 是否「可 JPG 化」(有同名 jpg 可抓)。
//   與 jpg 改寫同一套排除規則,供「fetch 改寫/activate 一次性清理/precache」三處共用:
//   排除 icon-*(PWA 圖示)、avatar_parts/(造型工房 321 張)、寵物 _去背、素體 body_。
function _lxpsPngSlimEligible(url){
  try{
    if(!/\.png(\?|$)/i.test(url)) return false;
    if(/\/icon-[^\/]*\.png(\?|$)/i.test(url)) return false;
    if(url.indexOf('/avatar_parts/') !== -1) return false;
    if(/\/body_[^\/]*\.png(\?|$)/i.test(url)) return false;
    var dec = url; try{ dec = decodeURIComponent(url); }catch(_dz){}
    if(dec.indexOf('_去背.png') !== -1) return false;
    return true;
  }catch(e){ return false; }
}

// ★ v3.5.93 — 字串版格式選擇器(precache 也要用,故與 request 版拆開):
//   支援 webp → png 改抓 .webp(v3.5.88 原規則·僅排除 icon);
//   不支援 webp(舊 iPad)→ 可 JPG 化的 png 改抓 .jpg(v3.5.92 規則);其餘原樣。
function _lxpsPickAssetUrlStr(url, wantsWebp){
  try{
    if(/\.png(\?|$)/i.test(url) && !/\/icon-[^\/]*\.png(\?|$)/i.test(url)){
      if(wantsWebp){
        return url.replace(/\.png(\?|$)/i, '.webp$1');
      }
      if(_lxpsPngSlimEligible(url)){
        // ★ v3.5.92 — 舊機 JPG 分流(圖片瘦身甲案·老師 2026-08-04 裁定):
        //   repo 已備 348 張不透明圖同名 jpg(q88·297MB→43MB);
        //   jpg 不存在(=透明圖)→ cacheFirstAsset 既有 404 退回 png 機制自動兜底。
        return url.replace(/\.png(\?|$)/i, '.jpg$1');
      }
    }
    // ★ v3.9.0 — 看不懂 WebP 的舊機(wantsWebp 明確 false)抓 .webp ⇒ 改抓同名 .png(去背圖的 256 色備用;不透明圖沒有 ⇒ _lxpsPngGoneFetch 再退 .jpg)
    if(wantsWebp === false && /\.webp(\?|$)/i.test(url)){
      return url.replace(/\.webp(\?|$)/i, '.png$1');
    }
  }catch(e){}
  return url;
}

// ★ v3.5.93 — 本機 webp 支援度「學習旗標」:每次圖片 fetch 事件從 Accept 學一次,
//   供 precache(message 事件讀不到 Accept)判斷該預載 webp 還是 jpg;null=尚未學到。
var _lxpsAcceptWebp = null;

// ★ v3.9.0 — 用 UA 判斷看不看得懂 WebP(iOS 14+ / Safari 14+ / Chrome / Firefox / Edge)。
//   iPad 的 Safari 圖片 Accept 不一定帶 image/webp、canvas 也測不出來 ⇒ 只靠 Accept 會把新 iPad 誤判成舊機。
//   回 true=看得懂;false=確定看不懂(iOS 13 以下 / Safari 13 以下);null=不知道(只看 Accept)。
var _LXPS_UA_WEBP = (function(){
  try{
    var ua = (self.navigator && self.navigator.userAgent) || '';
    var m = /OS (\d+)_\d+(?:_\d+)? like Mac OS X/.exec(ua);
    if(m) return +m[1] >= 14;
    var s = /Version\/(\d+)[\d.]* (?:Mobile\/\S+ )?Safari/.exec(ua);
    if(s && !/Chrome\/|Chromium\/|Edg\//.test(ua)) return +s[1] >= 14;
    if(/Chrome\/|Firefox\/|Edg\//.test(ua)) return true;
  }catch(e){}
  return null;
})();
// ★ v3.9.0 — 這個請求是「看不懂 WebP 的裝置在抓圖」嗎?(JS fetch 的 Accept: */* 不算,不改寫)
function _lxpsOldImg(req){
  try{
    var accept = (req.headers && req.headers.get && req.headers.get('Accept')) || '';
    if(accept.indexOf('image/webp') !== -1 || _LXPS_UA_WEBP === true) return false;
    return accept.indexOf('image/') !== -1 || req.destination === 'image';
  }catch(e){ return false; }
}

function _lxpsPickAssetUrl(req){
  try{
    var url = req.url;
    var accept = (req.headers && req.headers.get && req.headers.get('Accept')) || '';
    // ★ v3.9.0 — 只從「圖片請求」學(音訊/JS fetch 的 */* 會把旗標誤學成 false)
    if(accept.indexOf('image/') !== -1){ _lxpsAcceptWebp = (accept.indexOf('image/webp') !== -1) || _LXPS_UA_WEBP === true; }
    var ww = (accept.indexOf('image/webp') !== -1 || _LXPS_UA_WEBP === true) ? true : (_lxpsOldImg(req) ? false : null);
    return _lxpsPickAssetUrlStr(url, ww);
  }catch(e){}
  return req.url;
}

// cache-first: 優先回快取, miss 才抓網路並存入
// ★ v3.5.88 — webp-aware：png 請求在支援的瀏覽器改抓 .webp(cors,可讀 status)，
//   webp 不存在(404/別帳號 repo/舊機) 自動退回原 .png；cache key 用實際抓取的 URL(wantUrl)，
//   新機存 webp、舊 iPad 存 png，互不干擾、對遊戲端完全無感(瀏覽器依實際 bytes 解碼)。
// ★ v3.5.89 — CORS 驗證抓取:一律用 cors(讀得到 status),只回「確認 200」的回應;
//   raw 失敗(429/404/網路/cors 拒絕)自動改試 jsDelivr 鏡像;兩者皆非 200 回 null。
//   ★ 根治 v3.5.88 bug:no-cors 的 opaque 回應讀不到 status,403/429 錯誤頁會被當成「成功圖」
//   快取下來造成永久壞圖。改用 cors 後可辨識錯誤、絕不快取壞回應(壞了下次還能重試)。
//   raw.githubusercontent.com 與 cdn.jsdelivr.net 對成功與 404 皆帶 access-control-allow-origin:*。
function _lxpsCorsFetchVerified(url){
  function corsGet(u){
    return fetch(u, { mode: 'cors', credentials: 'omit' }).then(function(r){
      return (r && r.ok) ? r : null;
    }).catch(function(){ return null; });
  }
  return corsGet(url).then(function(r){
    if(r) return r;
    var cdn = rewriteToJsDelivr(url);
    if(!cdn) return null;
    return corsGet(cdn);
  });
}

// ★ v3.8.9(2026-12-09・老師裁定「png 用不到先全刪了」)— 網站超過 GitHub Pages 1GB,repo 刪光 PNG(只留 icon-*.png、遊戲封面.png),
//   每張圖都有同名 .webp(不透明的另有 .jpg 給 iOS 13 以下舊 iPad)。程式裡仍寫 .png 的地方由這裡兜底:
//   原 .png 抓不到 ⇒ 依序改試 .jpg、.webp(跳過已試過的 tried)。回 {res, key} 或 null。
// ★ v3.9.0 — 第三參數 wantsWebp === false(舊機):.png 只退 .jpg(不給看不懂的 .webp);.webp 依序改試 .png(256 色)、.jpg。
function _lxpsPngGoneFetch(pngUrl, tried, wantsWebp){
  var cands;
  if(/\.png(\?|$)/i.test(pngUrl)){
    cands = [pngUrl.replace(/\.png(\?|$)/i, '.jpg$1')];
    if(wantsWebp !== false) cands.push(pngUrl.replace(/\.png(\?|$)/i, '.webp$1'));
  } else if(wantsWebp === false && /\.webp(\?|$)/i.test(pngUrl)){
    cands = [pngUrl.replace(/\.webp(\?|$)/i, '.png$1'), pngUrl.replace(/\.webp(\?|$)/i, '.jpg$1')];
  } else {
    return Promise.resolve(null);
  }
  cands = cands.filter(function(u){ return u !== tried; });
  function next(i){
    if(i >= cands.length) return Promise.resolve(null);
    return _lxpsCorsFetchVerified(cands[i]).then(function(r){
      return r ? { res: r, key: cands[i] } : next(i + 1);
    });
  }
  return next(0);
}

function cacheFirstAsset(req){
  var wantUrl = _lxpsPickAssetUrl(req);
  var triedWebp = (wantUrl !== req.url);
  var _pngUrl = req.url;
  // ★ v3.9.0 — 舊機(看不懂 WebP)抓 .webp:快取只認 .png/.jpg 鍵,網路依序 .png → .jpg → 原檔
  var _old = _lxpsOldImg(req);
  var _oldWebp = _old && /\.webp(\?|$)/i.test(req.url);
  // ★ v3.5.89 — 雙 key 查詢:先 webp key,未命中再查 png key(讓 precache 存的 png 也能被 webp 機命中)
  // ★ v3.5.93 — 第三 key:再查 jpg key(precache 依學習旗標可能存成 jpg;webp 機也能命中直接用,jpg 全機型可解碼)
  return caches.match(wantUrl, { ignoreSearch: false }).then(function(c1){
    if(c1) return c1;
    if(wantUrl === _pngUrl || _oldWebp) return null;
    return caches.match(_pngUrl, { ignoreSearch: false });
  }).then(function(c2){
    if(c2) return c2;
    var _jpgUrl = _lxpsPngSlimEligible(_pngUrl) ? _pngUrl.replace(/\.png(\?|$)/i, '.jpg$1') : (_oldWebp ? _pngUrl.replace(/\.webp(\?|$)/i, '.jpg$1') : null);
    if(!_jpgUrl || _jpgUrl === wantUrl) return null;
    return caches.match(_jpgUrl, { ignoreSearch: false });
  }).then(function(cached){
    if(cached) return cached;

    // 抓原 png：同網域直連、跨域走既有 CDN fallback(no-cors) — 與 v3.5.87 完全相同
    function fetchPng(){
      // ★ v3.8.9 — repo 已刪光 PNG(只留 icon):png 抓不到 ⇒ 依序改試同名 .jpg / .webp(跳過已試過的 wantUrl)
      if(_oldWebp){   // ★ v3.9.0 舊機:.png 已試過 ⇒ 先 .jpg,最後才原 .webp
        return _lxpsPngGoneFetch(req.url, wantUrl, false).then(function(g){ return g ? g.res : _lxpsCorsFetchVerified(req.url); });
      }
      return _lxpsCorsFetchVerified(req.url).then(function(r){
        if(r) return r;
        return _lxpsPngGoneFetch(req.url, wantUrl, _old ? false : undefined).then(function(g){ return g ? g.res : null; });
      });
    }

    // 主 fetch：要 webp 就先用 cors 抓 webp(能讀 status 判斷有無)，失敗/404 退回 png
    var mainFetch;
    if(triedWebp){
      mainFetch = _lxpsCorsFetchVerified(wantUrl).then(function(r){
        if(r && r.ok) return r;       // webp 存在 → 用它
        return fetchPng();            // webp 404 → 退回 png
      }).catch(function(){
        return fetchPng();            // webp 抓失敗(cors/網路) → 退回 png
      });
    } else {
      mainFetch = fetchPng();
    }

    return mainFetch.then(function(res){
      // ★ v3.5.89 — 只快取「確認 200」(cors 可讀 status);no-cors opaque 一律不進此分支,根治壞圖中毒
      if(res && res.ok){
        var resClone = res.clone();
        caches.open(ASSET_CACHE).then(function(cache){
          // 用 wantUrl 當 cache key：webp/png 各存各的，下次能 hit
          cache.put(wantUrl, resClone).catch(function(){});
        });
      }
      if(res) return res;
      // ★ v3.5.89 — cors 全失敗 → 最後 no-cors 嘗試「顯示但不快取」(非 CORS 來源仍能出圖;
      //   讀不到 status 故絕不快取,壞了下次重試,不會永久中毒)
      return fetch(req.url, { mode: 'no-cors', credentials: 'omit' }).then(function(rr){
        return rr || new Response('', { status: 504, statusText: 'asset unavailable' });
      }).catch(function(){
        return new Response('', { status: 504, statusText: 'asset unavailable' });
      });
    }).catch(function(){
      // 完全離線且沒快取 — 回 fallback (對音訊回空 audio, 圖片回 1x1 透明)
      return new Response('', { status: 504, statusText: 'Offline' });
    });
  });
}

// ══════════════════════════════════════════════════════════════════════
// ★★ v3.5.94 — 影片專用 cache-first（老師裁定甲）
//   與 cacheFirstAsset 分開實作，圖片路徑完全不受影響。
//   流程：① 查 ASSET_CACHE（命中＝零網路，秒開）
//        ② jsDelivr 優先（content-type 正確＝video/mp4、max-age 長、全球 CDN、無 raw 429）
//        ③ raw 兜底（jsDelivr 未同步/掛掉時）
//        ④ 一律 blob 重包成明確 video/mp4 的完整 200 回應 → 存快取 + 回給 <video>
//   ⚠ 為什麼要重包：raw 回 application/octet-stream + x-content-type-options:nosniff，
//     iPad Safari 對 MIME 嚴格會「時而拒絕解碼」＝黑屏（v5.55.0/v5.66.0 一路在打的根因）。
//     在 SW 這一層修好，遊戲端的 blob 快取就退為純加速層，不必再負責修 MIME。
//   ⚠ Range 請求：回完整 200 是合法的（等同 server 忽略 Range），影片短、不需 seek。
//   ⚠ 配額不足時 cache.put 失敗 → catch 靜默，仍照常回傳影片（只是下次要重抓），絕不壞播放。
//   ⚠ 全鏈路任一步失敗 → 最後一律退回 fetch(req) 原生行為＝等同本版修改前。
// ══════════════════════════════════════════════════════════════════════
function _lxpsVideoMime(url){
  try{
    if(/\.webm(\?|$)/i.test(url)) return 'video/webm';
    if(/\.(mov|m4v)(\?|$)/i.test(url)) return 'video/quicktime';
  }catch(e){}
  return 'video/mp4';
}
function cacheFirstVideo(req){
  var url = req.url;
  function corsGet(u){
    return fetch(u, { mode:'cors', credentials:'omit' })
      .then(function(r){ return (r && r.ok) ? r : null; })
      .catch(function(){ return null; });
  }
  return caches.match(url, { ignoreSearch:false }).then(function(hit){
    if(hit) return hit;
    var cdn = rewriteToJsDelivr(url);          // null = 不在白名單 repo → 直接走 raw
    var first = cdn ? corsGet(cdn) : Promise.resolve(null);
    return first.then(function(r){ return r || corsGet(url); }).then(function(res){
      if(!res) return fetch(req);              // CDN 與 raw 都失敗 → 交還原生（不快取壞回應）
      var mime = _lxpsVideoMime(url);
      return res.blob().then(function(b){
        var typed = new Blob([b], { type: mime });
        var hdr = { 'Content-Type': mime, 'Cache-Control': 'public, max-age=31536000' };
        try{
          caches.open(ASSET_CACHE).then(function(cache){
            cache.put(url, new Response(typed, { status:200, headers: hdr })).catch(function(){});
          }).catch(function(){});
        }catch(e){}
        return new Response(typed, { status:200, headers: hdr });
      }).catch(function(){ return fetch(req); });
    });
  }).catch(function(){ return fetch(req); });
}

// ★ v3.5.34 — network-first(程式碼類):線上一律先抓最新, 抓到就更新快取;
//   逾時或網路失敗才 fallback 用快取(維持可離線玩、慢校網不卡死)。
// ★ v3.5.87 — 逾時 5s→2.5s(慢網更快回快取);fallback 改先查本 shell 快取、再退而求其次查「全快取庫」
//   (caches.match)→ 即使本 shell 快取剛好沒有,任何歷史快取(含舊版殘留/asset)也能頂上,絕不卡死。
/* ★ v3.8.8(對應遊戲 v5.523.1・2026-12-02・老師「繼續優化」)— 同站、帶 ?v= 版號的程式檔改「有快取就直接用」:
   版號一變網址就跟著變,同一個網址的內容永遠不會變 ⇒ 不必每次開遊戲都先問網路(舊版每支檔都要等網路或等 2.5 秒逾時)。
   快取沒有才走原本的網路流程;抓到新版號時,順手刪掉同一支檔的舊版號項目,程式快取不會越堆越大。 */
function _lxpsIsVersionedShell(req){
  try{
    if(req.mode === 'navigate') return false;
    var u = new URL(req.url);
    return u.origin === self.location.origin && u.searchParams.has('v');
  }catch(e){ return false; }
}
function _lxpsPurgeOldVersions(cache, req){
  try{
    var u = new URL(req.url);
    var path = u.origin + u.pathname, v = u.searchParams.get('v');
    return cache.keys().then(function(reqs){
      return Promise.all(reqs.map(function(r){
        try{
          var ru = new URL(r.url);
          if(ru.origin + ru.pathname === path && ru.searchParams.has('v') && ru.searchParams.get('v') !== v){
            return cache.delete(r).catch(function(){});
          }
        }catch(_){}
        return null;
      }));
    }).catch(function(){});
  }catch(e){ return Promise.resolve(); }
}
/* ★★ v3.9.2 換頁專用(老師 12-14「主畫面沒有同步更新」「網路不穩寧可不能玩,也不要玩到舊快取」)★★
   ・快取的鍵一律用「不含參數的網址」:index.html?_hardRefresh=123 和 index.html 是同一份內容,只存一份。
     (以前每按一次更新就多存一整份約 11MB 的首頁,而且存在帶參數的鍵底下,之後根本用不到。)
   ・更新用的換頁(網址帶 _hardRefresh / _vgr / _vgn)⇒ 一定等伺服器回應,不因為慢就拿舊快取頂;
     只有網路真的失敗才給快取(那時頁面的版本關卡會擋住不給玩)。
   ・一般開機 ⇒ 等伺服器 8 秒(原本 2.5 秒,一班同時開時很容易超過,結果拿到舊首頁再被要求更新);超過才先給快取。 */
function _lxpsNavKey(req){ try{ var u = new URL(req.url); return u.origin + u.pathname; }catch(e){ return req.url; } }
function _lxpsNavShell(req){
  var key = _lxpsNavKey(req), isUpd = false;
  try{ isUpd = /[?&](_hardRefresh|_vgr|_vgn)=/.test(new URL(req.url).search); }catch(e){}
  function cached(cache){
    return cache.match(key).then(function(c){
      if(c) return c;
      return cache.match(req, { ignoreSearch: true }).then(function(c2){ return c2 || null; });
    })['catch'](function(){ return null; });
  }
  return caches.open(SHELL_CACHE).then(function(cache){
    return new Promise(function(resolve){
      var settled = false;
      function finish(res){ if(!settled){ settled = true; resolve(res); } }
      var timer = isUpd ? null : setTimeout(function(){ cached(cache).then(function(c){ if(c) finish(c); }); }, 8000);
      fetch(req).then(function(res){
        if(timer) clearTimeout(timer);
        if(res && res.ok && !res.redirected){ try{ cache.put(key, res.clone())['catch'](function(){}); }catch(_){} }
        finish(res);
      })['catch'](function(){
        if(timer) clearTimeout(timer);
        cached(cache).then(function(c){ finish(c || new Response('', { status: 504, statusText: 'Offline' })); });
      });
    });
  })['catch'](function(){ return fetch(req); });
}
/* ★ v3.9.2 一次性清理:以前堆在程式快取裡、帶時間參數的副本(版本檢查小檔、更新換頁的整份首頁) */
function _lxpsPurgeStampedShell(){
  return caches.open(SHELL_CACHE).then(function(cache){
    return cache.keys().then(function(reqs){
      return Promise.all(reqs.map(function(r){
        try{ if(/[?&](_vg|_hardRefresh|_vgr|_vgn|_|_r)=/.test(new URL(r.url).search)) return cache['delete'](r)['catch'](function(){}); }catch(_){}
        return null;
      }));
    });
  })['catch'](function(){});
}
function networkFirstShell(req){
  if(_lxpsIsVersionedShell(req)){
    return caches.open(SHELL_CACHE).then(function(cache){
      return cache.match(req, { ignoreSearch: false }).then(function(hit){
        if(hit) return hit;
        return _lxpsNetworkFirstShell(req, true);
      });
    }).catch(function(){ return _lxpsNetworkFirstShell(req, true); });
  }
  return _lxpsNetworkFirstShell(req, false);
}
function _lxpsNetworkFirstShell(req, versioned){
  var TIMEOUT_MS = 2500; // 慢校網的安全網:逾時就先給快取(背景仍會更新快取供下次用)
  function fallbackCached(cache){
    // 先本 shell 快取,再退而求其次查全快取庫(belt-and-suspenders)
    return cache.match(req).then(function(c){
      if(c) return c;
      return caches.match(req).then(function(c2){ return c2 || null; });
    });
  }
  return caches.open(SHELL_CACHE).then(function(cache){
    return new Promise(function(resolve){
      var settled = false;
      function finish(res){ if(!settled){ settled = true; resolve(res); } }
      // 逾時保險:超過 TIMEOUT_MS 還沒回 → 若有快取先給快取(網路 promise 仍會繼續更新快取)
      var timer = setTimeout(function(){
        fallbackCached(cache).then(function(cached){ if(cached) finish(cached); });
      }, TIMEOUT_MS);
      // ★ v3.8.5 — 程式檔一律略過瀏覽器 HTTP 快取(no-cache = 一定回伺服器確認,沒改過只回 304 幾乎不耗流量)。
      //   舊碼 fetch(req) 走預設快取模式 ⇒ GitHub Pages 的 max-age=600 讓「老師剛上傳的新版」10 分鐘內仍可能拿到舊檔。
      //   導覽請求(mode:'navigate')維持原樣 fetch(req):若改用網址重抓會跟隨轉址,Safari 拒收「SW 回的轉址後回應」;
      //   頁面本身的新舊由 index.html 開機版本檢查(v5.285.0)負責,舊了會帶 _hardRefresh 新網址重開,本來就不吃 HTTP 快取。
      (function(){
        try{
          if(req.mode === 'navigate') return fetch(req);
          // ★ v3.8.6 — 只對「同站、網址沒帶 ?v= 版號」的程式檔略過 HTTP 快取。帶版號的檔(版號一變網址就變,本來就不會拿到舊檔)
          //   與外站 CDN(gstatic/jsdelivr)維持瀏覽器正常快取,避免上課開頭每支大檔都多一趟往返(獨立稽核建議)。
          var _u = new URL(req.url);
          if(_u.origin !== self.location.origin || _u.searchParams.has('v')) return fetch(req);
          return fetch(new Request(req, { cache: 'no-cache' }));
        }catch(_eNc){ return fetch(req); }
      })().then(function(res){
        clearTimeout(timer);
        // 成功且 200 → 更新快取(即使逾時已先給快取, 這次更新也讓「下次開啟」拿到最新)
        if(res && res.ok){
          try{
            var _put = cache.put(req, res.clone());
            if(versioned && _put && _put.then) _put.then(function(){ return _lxpsPurgeOldVersions(cache, req); }).catch(function(){});   // ★ v3.8.8
          }catch(_){}
        }
        finish(res);
      }).catch(function(){
        // 網路失敗(離線)→ fallback 快取; 連快取都沒有才回 504
        clearTimeout(timer);
        fallbackCached(cache).then(function(cached){
          finish(cached || new Response('', { status: 504, statusText: 'Offline' }));
        });
      });
    });
  });
}

// ─────────────────────────────────────────────
// message: 接收 client 指令
//   - {type:'SKIP_WAITING'} → 立即啟用新 SW
//   - {type:'PRECACHE_URLS', urls:[...], batchId:'xxx'} → 預載資源(批次回報進度)
//   - {type:'CHECK_CACHED_COUNT'} → 回傳已快取資源數
//   - {type:'GET_VERSION'} → 回傳 SW 版本
// ─────────────────────────────────────────────
self.addEventListener('message', function(event){
  var data = event.data || {};

  if(data.type === 'SKIP_WAITING'){
    self.skipWaiting();
    return;
  }

  if(data.type === 'GET_VERSION'){
    event.source.postMessage({ type: 'VERSION', version: SW_VERSION });
    return;
  }

  if(data.type === 'CHECK_CACHED_COUNT'){
    caches.open(ASSET_CACHE).then(function(cache){
      return cache.keys();
    }).then(function(keys){
      event.source.postMessage({ type: 'CACHED_COUNT', count: keys.length });
    });
    return;
  }

  if(data.type === 'PRECACHE_URLS'){
    var urls = data.urls || [];
    var batchId = data.batchId || 'default';
    var client = event.source;

    // ★ v3.5.98 — 並行數由客端提示決定(SW 讀不到 maxTouchPoints,見檔頭 IS_IOS_LIKE 註記)。
    //   沒帶 iosLike 的舊客端(例如吃到舊快取的分頁)維持原本的保守 CONCURRENT。
    var conc = (typeof data.iosLike === 'boolean') ? (data.iosLike ? 3 : 8) : CONCURRENT;

    // ★ v3.5.93 — 格式感知預載:webp 判定=「fetch 事件學到的 Accept」優先,其次客端 canvas 偵測提示。
    var wantsWebp = (_lxpsAcceptWebp === true) || (_LXPS_UA_WEBP === true) || (_lxpsAcceptWebp === null && data.supportsWebp === true);

    // ★★ v3.8.2（老師回報「下載很難成功、常卡住跳出」，對應遊戲 v5.183.0）★★
    //   【防重入】舊碼對 PRECACHE_URLS **來者不拒**：每收到一次就開一份新的下載工作。
    //   ⇒ 只要頁面因為任何原因重送（玩家連按兩次下載鈕、前端的停滯自動續抓、多個分頁同時開著），
    //     就會有**兩份以上的下載同時跑**，互相搶網路頻寬與 Cache Storage 存取，雙方都被拖慢到看起來像卡死
    //     ——這正是 v3.8.1 移除「activate 自動接續」時記載的同一種病灶，只是那輪只堵住了其中一個來源。
    //   【修法】記住「目前有沒有工作在跑」，已經在跑就直接忽略這次請求，並回報目前進度讓頁面接上。
    //   ⚠ 鐵則:工作完成與失敗都要解鎖，否則一旦卡住就再也無法重新開始下載。
    if(_lxpsPrecacheBusy){
      try{
        if(client) client.postMessage({
          type: 'PRECACHE_PROGRESS',
          batchId: _lxpsPrecacheBatchId,
          done: _lxpsPrecacheDone,
          failed: _lxpsPrecacheFailed,
          total: _lxpsPrecacheTotal,
          resumed: true
        });
      }catch(_eBusy){}
      console.log('[SW v3.8.2] 已有下載工作進行中(batch ' + _lxpsPrecacheBatchId + ')，忽略這次重複的 PRECACHE_URLS，不開第二份');
      return;
    }
    _lxpsPrecacheBusy = true;
    _lxpsPrecacheBatchId = batchId;
    _lxpsPrecacheDone = 0; _lxpsPrecacheFailed = 0; _lxpsPrecacheTotal = urls.length;

    /* ★★ v3.8.3 — 格式判定「一經決定就固定下來」，避免 SW 重啟後翻轉 ★★
       上面的 _lxpsAcceptWebp 是 SW **記憶體**旗標，被系統終止重啟就歸零(完整根因見 planFor 註解)。
       planFor 改成格式無關後，翻轉已不會再造成「整包重抓」；但若放著不管，兩次下載仍可能
       **一次抓 .webp、一次抓 .jpg**，同一張圖存成兩份，白白多佔空間也多花一趟流量。
       ⇒ 把第一次決定好的結果寫進 IndexedDB(沿用續傳佇列同一個 store，零新增結構)，之後一律沿用。
       ⚠ 讀寫失敗一律沿用本次算出的值(best-effort)，絕不因為這個最佳化而擋下下載。
       ⚠ 整條鏈仍包在 event.waitUntil() 內(v3.7.0 的關鍵行為:告訴瀏覽器還有工作在做,不要提早回收 SW)。 */
    event.waitUntil(
      _lxpsIdbGet('webpPref').then(function(saved){
        if(saved && typeof saved.wantsWebp === 'boolean' && !(saved.wantsWebp === false && _LXPS_UA_WEBP === true)){   // ★ v3.9.0 UA 確定看得懂就不沿用舊的 false
          wantsWebp = saved.wantsWebp;
        } else {
          return _lxpsIdbPut('webpPref', { wantsWebp: wantsWebp, at: Date.now() }).catch(function(){});
        }
      }).catch(function(){}).then(function(){
        return precacheUrlsInBatches(urls, client, batchId, wantsWebp, conc);
      }).then(function(r){
        _lxpsPrecacheBusy = false;   // ★ v3.8.2 — 正常結束一定要解鎖
        return r;
      }).catch(function(e){
        _lxpsPrecacheBusy = false;   // ★ v3.8.2 — 失敗也一定要解鎖，否則玩家永遠無法重新開始下載
        console.warn('[SW v3.8.3] 下載工作結束於例外，已解除防重入鎖', e);
      })
    );
    return;
  }

  // ★ v3.8.7 — 搶答擂台開著時暫停完整下載(on:true 續 90 秒;on:false 立即恢復)
  if(data.type === 'PRECACHE_PAUSE'){
    _lxpsPauseUntil = data.on ? (Date.now() + 90000) : 0;
    console.log('[SW v3.8.7] 完整下載' + (data.on ? '暫停(搶答擂台進行中)' : '恢復'));
    return;
  }

  // ★ v3.7.0 — 頁面查詢目前續傳佇列的進度(不必重送整包 urls 才能知道現況)
  if(data.type === 'PRECACHE_STATUS'){
    var _statusClient = event.source;
    event.waitUntil(_lxpsIdbGet('job').then(function(job){
      if(_statusClient){
        _statusClient.postMessage({
          type: 'PRECACHE_STATUS_REPLY',
          active: !!job,
          done: job ? job.done : 0,
          failed: job ? job.failed : 0,
          total: job ? job.total : 0,
          scanning: job ? !!job.scanning : false
        });
      }
    }));
    return;
  }

  // ★ v3.4.15 — 動態切換 CDN 改寫 (僅本次 SW lifetime 有效, SW 重啟後恢復 USE_CDN_REWRITE 的初始值)
  if(data.type === 'SET_CDN_REWRITE'){
    USE_CDN_REWRITE = !!data.enabled;
    console.log('[SW] USE_CDN_REWRITE set to', USE_CDN_REWRITE);
    if(event.source){
      event.source.postMessage({ type: 'CDN_REWRITE_STATE', enabled: USE_CDN_REWRITE });
    }
    return;
  }

  // ★ v3.4.15 — 測試 jsDelivr CDN 是否可達 (不影響 USE_CDN_REWRITE 狀態)
  // 傳入 {type:'TEST_CDN', testPath:'manifest.json'} 即可
  if(data.type === 'TEST_CDN'){
    var testPath = data.testPath || 'manifest.json';
    var testUrl = 'https://cdn.jsdelivr.net/gh/' + GITHUB_USER + '/' + GITHUB_REPO
                + '@' + GITHUB_BRANCH + '/' + testPath;
    fetch(testUrl, { mode: 'cors', credentials: 'omit' }).then(function(res){
      var result = { type: 'TEST_CDN_RESULT', url: testUrl, ok: res.ok, status: res.status };
      console.log('[SW] TEST_CDN', result);
      if(event.source) event.source.postMessage(result);
    }).catch(function(err){
      var result = { type: 'TEST_CDN_RESULT', url: testUrl, ok: false, error: err.message };
      console.warn('[SW] TEST_CDN error', result);
      if(event.source) event.source.postMessage(result);
    });
    return;
  }
});

// 批次下載 — 每批 CONCURRENT 個並行, 跑完一批回報進度
// ★ v3.5.93 — 格式感知:每個 png URL 依 wantsWebp 換算偏好格式(webp/jpg),
//   已快取過濾查「偏好鍵→原 png 鍵→jpg 鍵」;下載先抓偏好格式,404(透明圖無 jpg)退回原 png,
//   cache key 用「實際抓到的格式 URL」— 舊 iPad 完整下載從 297MB 級縮到 43MB 級。
/* ★★ v3.8.2 — 下載工作防重入狀態（單一真相）★★
   _lxpsPrecacheBusy 為 true 代表「目前已經有一份下載工作在跑」，message 端據此忽略重複的
   PRECACHE_URLS，避免兩份下載互搶頻寬與 Cache Storage（見 message 端註解）。
   其餘三個變數是給「忽略重複請求時回報目前進度」用的即時快照，由 sendProgress() 同步更新，
   讓重送的頁面能立刻接上目前進度，而不是看到一片空白以為沒反應。 */
var _lxpsPrecacheBusy = false;
var _lxpsPrecacheBatchId = '';
var _lxpsPrecacheDone = 0;
var _lxpsPrecacheFailed = 0;
var _lxpsPrecacheTotal = 0;
/* ★ v3.8.7(對應遊戲 v5.330.0・2026-11-03・老師「把『搶答時暫停下載』一起做進 v5.330.0」)—
   頁面在搶答擂台開著時送 {type:'PRECACHE_PAUSE', on:true}(每 30 秒續一次),關掉送 on:false。
   processBatch 在批次之間檢查:暫停中就每秒再看一次、每 20 秒回報一次進度(讓頁面的停滯看門狗不會誤判放棄)。
   暫停最多維持 90 秒沒續就自動恢復 ⇒ 頁面當掉/關掉也不會讓下載永遠卡住。正在下載的那一批會跑完,只是不開下一批。 */
var _lxpsPauseUntil = 0;

function precacheUrlsInBatches(urls, client, batchId, wantsWebp, conc){
  // ★ v3.5.98 — conc 由客端提示決定;沒帶(舊客端)一律退回原本的 CONCURRENT,行為不變
  var CONC = (typeof conc === 'number' && conc > 0) ? conc : CONCURRENT;
  var total = urls.length;
  var done = 0;
  var failed = 0;
  var failedUrls = [];   // ★ v3.9.1 這一輪抓不到的網址(回報給頁面;最多 300 筆)

  // ★ v3.7.0 — 每次進度更新同步寫回續傳佇列(IndexedDB),供 SW 重啟後自動接續、
  //   以及頁面用 PRECACHE_STATUS 查詢現況;_scanningNow 供 job 記錄目前是掃描還是下載階段。
  // ★ v3.7.1 — 主程式資源數遠多於小遊戲,逐批寫入頻率高,加上節流(至少間隔 400ms 才真的寫一次)
  //   降低 IndexedDB 交易量;連線本身已改為重複使用(見 _lxpsIdbOpen),此處節流是雙重保險。
  var _scanningNow = false;
  var _lastSaveAt = 0;
  function _saveJob(force){
    var now = Date.now();
    if(!force && (now - _lastSaveAt) < 400) return;
    _lastSaveAt = now;
    _lxpsIdbPut('job', {
      urls: urls, wantsWebp: wantsWebp, conc: CONC, batchId: batchId,   // ★ v3.8.0 — 存當下自動調速後的 CONC(非固定起點值),續傳才會接著上次調到的速度跑
      done: done, failed: failed, total: total, scanning: _scanningNow,
      startedAt: (_lxpsJobStartedAt || Date.now()), updatedAt: now
    });
  }
  var _lxpsJobStartedAt = Date.now();

  function sendProgress(){
    /* ★ v3.8.2 — 同步更新防重入快照，讓「重複請求被忽略」時能立刻回報真實進度 */
    _lxpsPrecacheBatchId = batchId; _lxpsPrecacheDone = done;
    _lxpsPrecacheFailed = failed; _lxpsPrecacheTotal = total;
    var msg = {
      type: 'PRECACHE_PROGRESS',
      batchId: batchId,
      done: done,
      failed: failed,
      total: total
    };
    if(client){ client.postMessage(msg); }
    else { _lxpsBroadcastAll(msg); }   // ★ v3.7.0 — 續傳時已無原始 client,廣播給所有分頁
    _saveJob();
  }

  function sendComplete(){
    var msg = {
      type: 'PRECACHE_COMPLETE',
      batchId: batchId,
      done: done,
      failed: failed,
      failedUrls: failedUrls.slice(0, 300),   // ★ v3.9.1
      total: total
    };
    if(client){ client.postMessage(msg); }
    else { _lxpsBroadcastAll(msg); }
    _lxpsIdbDelete('job');   // ★ v3.7.0 — 完成即清除佇列,避免下次 activate 誤判成還沒做完
  }

  if(total === 0){
    sendComplete();
    return Promise.resolve();
  }

  return caches.open(ASSET_CACHE).then(function(cache){
    // ★ v3.5.93 — 每個 URL 的偏好格式與候選快取鍵(偏好→原 png→jpg,去重)
    function planFor(url){
      var wantU = _lxpsPickAssetUrlStr(url, wantsWebp);
      var keys = [wantU];
      if(keys.indexOf(url) === -1) keys.push(url);
      /* ★★ v3.8.3（老師回報「完整安裝到一半遊戲跳出，重開後檢查缺少的檔案變成全部要重新下載，
         下載到一半的都不見了」）★★
         【根因＝掃描的候選鍵少了 .webp，不是檔案真的不見了】
         舊碼只把「當下這一輪算出來的格式 wantU」＋原始 url＋.jpg 當候選。問題是 wantsWebp **不是固定值**：
           `wantsWebp = (_lxpsAcceptWebp === true) || (_lxpsAcceptWebp === null && data.supportsWebp === true)`
         而 `_lxpsAcceptWebp` 是 SW **記憶體內**的學習旗標(靠 fetch 事件看 Accept 標頭學到的)，
         SW 一旦被系統終止重啟(＝老師說的「遊戲跳出」)就歸零；此時若還沒有任何圖片 fetch 讓它重新學到，
         就退回客端的 canvas 探測值，而 **Safari 的 canvas.toDataURL('image/webp') 常常回 false**。
         ⇒ 第一次下載時 wantsWebp=true，檔案通通存成 **.webp** 鍵；
           重開後 wantsWebp 翻成 false，候選鍵變成 [.jpg, .png]，**.webp 完全不在比對清單裡** ⇒
           每一張圖都被判定成「還沒下載」⇒ 整包從頭重抓，但其實檔案好端端地躺在 Cache Storage 裡。
         【修法】掃描改為**格式無關**：一律把 .webp / .jpg / 原始(.png) 三種候選全部列入，
         任一命中就算已經有了——這跟 cacheFirstAsset 既有的「三 key 查詢」本來就是同一套哲學，
         只是當年漏了把它套用到預載掃描這一側。
         ⇒ 不論兩次下載之間格式判定怎麼翻轉，已經抓到的檔案都會被正確認出來，不會再整包重來。
         ★ 這段只影響「要不要重抓」的判定，不影響真正要抓時用哪種格式(仍由 wantU 決定)。 */
      if(_lxpsPngSlimEligible(url)){
        var jpgU = url.replace(/\.png(\?|$)/i, '.jpg$1');
        if(keys.indexOf(jpgU) === -1) keys.push(jpgU);
      }
      if(/\.png(\?|$)/i.test(url) && !/\/icon-[^\/]*\.png(\?|$)/i.test(url)){
        var webpU = url.replace(/\.png(\?|$)/i, '.webp$1');
        if(keys.indexOf(webpU) === -1) keys.push(webpU);
      }
      // ★ v3.9.0 — 素材總表裡的 .webp:舊機以 .png(256 色)/.jpg 存,也算已下載
      if(/\.webp(\?|$)/i.test(url)){
        [url.replace(/\.webp(\?|$)/i, '.png$1'), url.replace(/\.webp(\?|$)/i, '.jpg$1')].forEach(function(k){ if(keys.indexOf(k) === -1) keys.push(k); });
        if(wantsWebp === false){ keys = keys.filter(function(k){ return k !== url; }); }   // 舊機:快取裡的 .webp 看不懂,不算
      }
      return { url: url, wantU: wantU, keys: keys };
    }
    function matchAny(keys, i){
      i = i || 0;
      if(i >= keys.length) return Promise.resolve(null);
      return cache.match(keys[i], { ignoreSearch: false }).then(function(hit){
        return hit ? hit : matchAny(keys, i + 1);
      });
    }
    // 先過濾掉已快取的 (避免重複下載;任一格式鍵命中即視為已有)
    // ★ v3.5.98 — 舊碼是「一次丟出全部 URL 的 cache.match(每支最多 3 個候選 key),
    //   全部掃完才送第一筆 progress」。新裝置快取全空 ⇒ 每支都要試滿 3 個 key 才確定沒有,
    //   這整段完全沒有回報 ⇒ 玩家看到讀條停在 0 不動,以為當掉了。
    //   修法:①掃描前先送一筆 scanning 進度 ②分批掃並逐批回報 ③不再一次丟出上千個 cache.match。
    var plans = urls.map(planFor);
    var SCAN_CHUNK = 60;
    var scanned = 0;
    var toFetch = [];
    _scanningNow = true;
    function sendScanProgress(){
      var msg = {
        type: 'PRECACHE_PROGRESS',
        batchId: batchId,
        scanning: true,      // ⚠ index.html 靠這個旗標走「正在檢查已有資源」文案(不動進度條)
        scanned: scanned,
        done: 0,
        failed: 0,
        total: total
      };
      if(client){ client.postMessage(msg); }
      else { _lxpsBroadcastAll(msg); }
      _saveJob();
    }
    sendScanProgress();
    function scanNext(){
      if(scanned >= plans.length) return Promise.resolve();
      var slice = plans.slice(scanned, scanned + SCAN_CHUNK);
      scanned += slice.length;
      return Promise.all(slice.map(function(pl){
        return matchAny(pl.keys).then(function(hit){
          if(!hit) toFetch.push(pl);   // 已有快取 → 略過, 需要抓 → 收進待抓清單
        });
      })).then(function(){
        sendScanProgress();
        return scanNext();
      });
    }
    return scanNext().then(function(){
      _scanningNow = false;
      var alreadyCached = total - toFetch.length;
      done = alreadyCached;
      sendProgress();

      // ★ v3.8.0(2026-09-11・老師需求「有辦法加快主程式完整下載安裝的速度嗎」，裁定乙案)
      //   ─────────────────────────────────────────────────────────────────
      //   舊碼：並行數 CONC 整趟下載固定不變（桌機 8／iPad 3），是「猜」出來的保守值，
      //   猜錯兩種方向都不好——猜低了，網路和裝置明明撐得住卻白白等；猜高了，遇到弱網或
      //   舊機記憶體撐不住反而下載失敗/當機。而且蘋果不開放讀取精確 iPad 型號，光憑 UA
      //   猜不出裝置等級。
      //   改法(比照 TCP 壅塞控制的 AIMD「加法增、乘法減」精神，不靠猜型號，靠**實測**)：
      //   每批下載完，看這批「花多久、有沒有失敗」來決定下一批要不要調並行數——
      //     ①這批零失敗 + 平均每檔耗時夠快(<800ms) ⇒ 判斷網路/裝置還有餘裕，並行數 +1。
      //     ②這批有任何真實失敗、或平均每檔耗時過慢(>3000ms) ⇒ 判斷已經撐不住，
      //       並行數立刻砍掉一半(乘法減，比加法增猛得多，避免"already 卡住還慢慢降"拖更久)。
      //     ③介於中間 ⇒ 維持不變，不需要每批都在調整。
      //   上下界仍以client 提示的裝置等級(conc 參數，iOS-like 給3／桌機給8)當起點去算，
      //   不是無上限亂長：地板=起點的一半(至少2)，天花板=起點的2倍(iOS-like 最高封頂6，
      //   避免萬一網路好到誤判成"桌機等級"還硬衝爆舊 iPad 記憶體)。
      //   目前 CONC 值同步寫進續傳佇列(_saveJob)，SW 重啟續傳時從上次調到的值接著跑，
      //   不會每次都打回起點重新摸索。
      var _concFloor = Math.max(2, Math.floor(CONC / 2));
      var _concCeil  = (CONC <= 3) ? 6 : (CONC * 2);
      var _concIsIosLike = (CONC <= 3);   // 起點就是保守值 ⇒ 視為 iOS-like 裝置,天花板加倍保護

      // 批次處理
      var _pauseBeat = 0;
      function processBatch(){
        if(toFetch.length === 0){
          sendComplete();
          return;
        }
        // ★ v3.8.7 — 搶答擂台暫停:批次之間等待,不開下一批
        if(Date.now() < _lxpsPauseUntil){
          if(Date.now() - _pauseBeat > 20000){ _pauseBeat = Date.now(); try{ sendProgress(); }catch(_eHb){} }
          return new Promise(function(r){ setTimeout(r, 1000); }).then(processBatch);
        }
        var batch = toFetch.splice(0, CONC);   // ★ v3.5.98 — 原為寫死的 CONCURRENT；v3.8.0 起 CONC 會逐批自動調整
        var _batchStart = Date.now();
        var _batchFailBefore = failed;
        return Promise.all(batch.map(function(pl){
          // ★ v3.4.15 — 跨域走 CDN 改寫 (繞 GitHub 429), 同源照舊
          // ★ v3.5.89 — 改 CORS 驗證抓取:只快取確認 200,不再把 no-cors opaque 錯誤當成功圖存
          // ★ v3.5.93 — 先抓偏好格式(webp/jpg),失敗/404 退回原 URL;鍵用實抓格式
          // ★ v3.9.0 — 偏好格式 → 換格式備援(_lxpsPngGoneFetch,舊機不拿 .webp) → 最後才原檔
          var fetchPromise = (pl.wantU !== pl.url)
            ? _lxpsCorsFetchVerified(pl.wantU).then(function(r){
                if(r && r.ok) return { res: r, key: pl.wantU };
                return _lxpsPngGoneFetch(pl.url, pl.wantU, wantsWebp).then(function(g){
                  if(g) return g;
                  return _lxpsCorsFetchVerified(pl.url).then(function(r2){ return { res: r2 || null, key: pl.url }; });
                });
              })
            : _lxpsCorsFetchVerified(pl.url).then(function(r){
                if(r) return { res: r, key: pl.url };
                return _lxpsPngGoneFetch(pl.url, pl.url, wantsWebp).then(function(g){ return g || { res: null, key: pl.url }; });   // ★ v3.8.9 PNG 已刪
              });

          return fetchPromise.then(function(got){
            var res = got && got.res;
            if(res && res.ok){
              // 用「實際抓到的格式 URL」當 cache key (不論實際是從 GitHub 還是 CDN 抓的)
              return cache.put(got.key, res).then(function(){
                done++;
              }).catch(function(err){
                console.warn('[SW] cache.put failed:', got.key, err);
                failed++; failedUrls.push(pl.url);
              });
            } else {
              failed++; failedUrls.push(pl.url);
            }
          }).catch(function(err){
            console.warn('[SW] fetch failed:', pl.url, err);
            failed++; failedUrls.push(pl.url);
          });
        })).then(function(){
          // ★ v3.8.0 — AIMD 自動調速:依這批「耗時／有無失敗」決定下一批並行數
          var _batchElapsed = Date.now() - _batchStart;
          var _batchFailCount = failed - _batchFailBefore;
          var _avgPerFile = batch.length > 0 ? (_batchElapsed / batch.length) : 0;
          if(_batchFailCount > 0 || _avgPerFile > 3000){
            // 乘法減:立刻砍半,比加法增猛,避免"已經撐不住還慢慢降"拖更久
            CONC = Math.max(_concFloor, Math.floor(CONC / 2));
          } else if(_avgPerFile < 800 && CONC < _concCeil){
            // 加法增:一次只加 1,穩穩試探還有沒有餘裕
            CONC = CONC + 1;
          }
          sendProgress();
          // iPad 間隔: 每批之間休 100ms 喘口氣
          // ★ v3.5.98 — 改跟著實際並行數走(原讀 IS_IOS_LIKE,真 Mac 桌機會被誤判成 iPad 每批多休 100ms)
          // ★ v3.8.0 — 改吃「當初是否 iOS-like 起點」而非當下 CONC(調高後也該維持 iPad 的喘息間隔,不是只看數字大小)
          return new Promise(function(r){ setTimeout(r, _concIsIosLike ? 150 : 50); });
        }).then(processBatch);
      }

      return processBatch();
    });
  }).catch(function(err){
    console.error('[SW] precache fatal:', err);
    sendComplete();
  });
}

/* ══ ★★ 12-14「讓很久沒重新載入的舊頁面失效」(6213 案:一個停在 v5.713.0 的頁面還在跑、還會搶登入)★★ ══
   新版頁面登入的那一刻會送 {type:'LXPS_KILL_STALE'} 過來。這裡逐一問同一台裝置上、歸本背景程式管的其他頁面
   「你是哪一版」(LXPS_PING_VER):新版頁面(版本關卡)2.5 秒內會回答 ⇒ 不動它(新舊由版本關卡自己管);
   背景分頁或遊戲忙碌可能暫時無法回應 ⇒ 再送「延後檢查」等 3 秒回條;有回條 = 新頁面,交給它在安全時確認版本;
   仍沒回條 = 這個機制上線之前的舊頁面 ⇒ 由背景程式直接幫它帶時間參數重新載入(★ v5.837.0 恢復)。
   ・GM 工具分頁(網址帶 gmtool=1)不動:老師的查詢分頁重載要重新登入。
   ・發出要求的那一頁不動。只處理看得到的網頁視窗,不動任何快取與存檔。 */
function _lxpsKillStale(senderId){
  try{
    return self.clients.matchAll({ type: 'window', includeUncontrolled: false }).then(function(list){
      return Promise.all(list.map(function(w){
        try{
          if(!w || w.id === senderId) return null;
          if(/[?&]gmtool=1/.test(String(w.url || ''))) return null;
          if(w.frameType === 'nested') return null;   /* ★ v5.837.0 內嵌的子畫面(例如主遊戲裡的迷宮)由外層頁面負責,不單獨重載 */
          return new Promise(function(done){
            var answered = false, ch = null;
            var tm = setTimeout(function(){
              if(answered) return done('alive?');
              /* ★ v5.837.0 沒回答 PING ⇒ 再送「延後檢查」並等 3 秒回條:新頁面(版本關卡)收到就立刻回條 ⇒ 交給它自己的版本關卡;
                 3 秒沒回條 = 版本關卡上線前的舊頁面(什麼訊息都聽不懂)⇒ 照舊由背景程式帶時間參數強制重新載入 */
              var acked = false, ch2 = null;
              var tm2 = setTimeout(function(){
                if(acked || answered) return;
                try{
                  var u = new URL(w.url); u.searchParams.set('_hardRefresh', String(Date.now())); u.searchParams.set('_vgk', '1');
                  Promise.resolve(w.navigate(u.toString())).then(function(){ done('reloaded'); }, function(){ done('nav-fail'); });
                }catch(e){ done('nav-throw'); }
              }, 3000);
              try{
                ch2 = new MessageChannel();
                ch2.port1.onmessage = function(){ if(acked) return; acked = true; clearTimeout(tm2); done('deferred'); };
                w.postMessage({ type: 'LXPS_DEFERRED_VERSION_CHECK' }, [ch2.port2]);
              }catch(_){}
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
