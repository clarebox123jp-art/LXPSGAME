/* ══════════════════════════════════════════════════════════════════════════
 * 🎨 創藝工坊 引擎 minigame_art.js(ES5 only — 無箭頭函式/let/const/樣板字面值/?.)
 * 由 minigame_index.html?mode=art 直入時「才」載入(不進小遊戲大廳、不拖慢荒島與 15 款小遊戲)。
 * 小遊戲本體的登入/Firebase/對話框透過 window.MG_ART_BRIDGE 取得(本體程式在 IIFE 裡,不直接碰 MG)。
 * 設計書:claude/視覺藝術合作遊戲_設計書.md v0.9;交接:claude/創藝工坊_MEMORY_HANDOFF.md
 *
 * ★ v1.1.1(2026-11-04・老師「音樂音效流暢度都做好了嗎?」→「找現有適合的來用就好」)— 借用小遊戲現有 BGM:村子 寵物小屋、關卡 知識王問答、
 *   畫布 自訂角色名片、比賽 知識王問答(1)、過關 Win(⚙ 可關,音量跟小遊戲設定);音效補:建造 能力上升/煙火、大師卡與每日挑戰 成就獎章、
 *   選筆刷 選擇中、回工坊 取消、教學卡 知識化為力量、比賽開始 進入戰鬥畫面、最後 10 秒倒數、自動交件、公布結果 煙火;
 *   省電模式再加:畫布不用 2 倍解析度、村子停常駐動畫。
 * ★ v1.1.0(2026-11-04・老師「優化清單開始全部做」22 項)
 *   存檔:①永久帳本 artPlayers/{uid}/ledger(create-only)②「今天」改用伺服器時間(HTTP Date 對時+寫入帶 serverTimestamp)
 *         ③作品/草稿備份到 Firebase Storage artWorks/{uid}/ ④每日積分改每台裝置分格 pd[日][裝置] 再加總
 *   流暢:⑤舊平板自動開省電畫布 ⑥非作用圖層預先合成上下兩張快取 ⑦復原只記筆畫範圍(步數 40/省電 20)⑧村子彩色/黑白兩張疊圖淡入
 *   回饋:⑨拖曳落點亮框 ⑩看圖判斷答錯兩次淡掉錯的+教學卡 ⑪星星逐顆亮/資源跳數字/建造處閃光 ⑫按壓效果+防連點
 *   公平:⑬題目與選項打亂 ⑭rules 擋異常(另附補丁)⑮比賽限時用伺服器時間、評分先隱藏作者 ⑯沒主角最多 2★ ⑰班級榜最低人數
 *   耐玩:⑱關卡內容隨機 ⑲每日挑戰 ⑳每週主題+作品牆 ㉑大師卡/貼紙/特殊筆刷/裝飾/擺設 ㉒四座新工坊(媒材/鑑賞/藝術史/大師)
 * ★ v1.0.3(2026-11-04・老師「每個關卡和主題都寫遊玩說明…」「刪除圖層、調整圖層順序也改成能復原」)— 各關第一次自動跳遊玩說明(tut.h_<關卡>)、關卡/工坊/畫布右上 ❓;
 *   畫布復原改成動作紀錄(筆畫/刪圖層/調順序/新增圖層都能復原、重做)。
 * ★ v1.0.2(2026-11-04・老師「GM 也設創藝工坊開關和相關設定」)— 讀雲端 gameConfig/artAccess {open,guest,allWs,dailyCap}(主程式 GM 選單「🎨 創藝工坊 開放設定」寫入);
 *   共用快取 lxps_art_access_cache(同 origin,主程式首頁入口也讀);讀不到雲端與快取才退回 D.OPEN。
 * ★ v1.0.1(2026-11-04・老師「有變動才寫、合併存檔」)— 雲端只在有變動時才寫(A.dv/A.cleanDv);過關/建造/教學 8 秒內合併成一次寫入;切背景/離開沒變動就不寫。
 * ★ v1.0.0(2026-11-04)第一階段「單人可玩」:
 *   藝術村(個人恢復度)+四座工坊 22 關(10 種玩法)+創作畫布基本版(PC 繪圖板/滑鼠/快捷鍵)+
 *   星數/資源/藝術積分+雲端存檔 artPlayers/{uid}+新手教學前三段。
 *
 * 共用平板安全(設計書第十七節):
 *   ①身分只認 Firebase uid(bridge.user().uid);每次寫雲端前比對 A.uid,不一致就擋。
 *   ②存檔合併:星數取最大、建造/教學已讀取聯集、每日積分取最大 ⇒ 家裡/學校兩台互不覆蓋;
 *     資源不另存,一律由「星數推算 − 建造花費」⇒ 不會因為合併而變多或變少。
 *   ③本機快取以 uid 為鍵(art_save_<uid>),只在雲端寫入成功後標記 synced;
 *     登出時已同步的快取刪掉,沒同步的留著等同一位學生下次登入再補送;絕不讀別人 uid 的快取。
 *   ④訪客(未登入)只存本機 art_save_guest,永不匯入帳號、不上雲。
 *   ⑤畫布草稿存 IndexedDB,鍵帶 uid;畫室只列出目前 uid 的作品。
 * ══════════════════════════════════════════════════════════════════════════ */
(function(){
'use strict';
if(window.ARTW) return;
var ART_SRC_V = (function(){ try{ var c = document.currentScript, m = c && /[?&]v=([^&#]+)/.exec(c.src); return m ? decodeURIComponent(m[1]) : ''; }catch(e){ return ''; } })();   /* ★ v1.685.0 設定頁顯示「實際載入的檔案版號」(ART_FILE_VER 的 ?v=) */
var ART_VER = 'v1.4.54'; /* ★ v1.4.53(2026-12-28)作品記筆畫數、🕘 另一個進度(雲端留兩份可選) */ void 'v1.4.52'; /* ★ v1.4.52(2026-12-26)老師台搬到主遊戲首頁 */ void 'v1.4.50'; void 'v1.4.49'; /* ★ v1.4.49(2026-12-26)🌠 3D 許願單 */ void 'v1.4.48'; /* ★ v1.4.41(2026-12-23・總部「學生作品不可遺失:搬移的空窗要補」)登入帳號搬移:美術設計師那一份先上傳雲端、並確認雲端清單已登記,才刪畫室這件;上傳失敗/離線 ⇒ 不刪,退回成複製(畫室這件先留著) */ void 'v1.4.40'; /* ★ v1.4.40(2026-12-23・老師「新增搬移」)畫室作品「🦸 複製到美術設計師」的視窗多一個選擇:📄 複製(畫室這件留著)/🚚 搬移(畫室這件會移走)。搬移 = 先複製、確認美術設計師那邊真的存好讀得回來,才照原本刪除作品的做法刪掉畫室這件;任何一步失敗都不刪 */ void 'v1.4.39'; /* ★ v1.4.39(2026-12-23・老師「新增創意工坊的自由創作作品可以轉移到美術設計師的功能」)畫室每件自由創作作品多一顆「🦸 複製到美術設計師」:複製一份(原作留著)、每個圖層都保留、畫布形狀不同時完整縮放置中不變形;美術設計師作品滿了會提示、複製過會提醒 */ void 'v1.4.38'; /* ★ v1.641.0(2026-12-11・老師「創藝工坊的老師台 新增把作品傳送到交給老師」)老師台看繳交/評分牆「📤 傳給美術老師」;學生畫室看得到美術老師的評分 */ void 'v1.4.35'; /* ★ v1.639.0(2026-12-11・老師「照建議做」林誼睿案)同步狀態紅字(待補登記/版本太舊)、老師台📋清單落後掃描＋一鍵補正 */ void 'v1.4.34'; /* ★ v1.634.0 sfx2 (2026-12-10)音效:時間到 a_timeup、刪作品 a_trash,復原/圖層/蓋章/油漆桶/換工具/吸管/存檔不出聲(sfxNone) */ void 'v1.4.33'; /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)對稱/透視/三分法輔助線、對稱轉換、透視吸附、換色範圍改呼叫 MGPK 共用(美術設計師用同一支);畫出來跟原本一樣 */ void 'v1.4.32'; /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)炭筆/粉彩圓點(dab)、彩虹/霓虹線(lineSeg)、👆 塗抹(smudgeSeg)改呼叫 MGPK 共用筆頭,美術設計師用同一支;畫出來跟原本一樣 */ void 'v1.4.31';   /* ★ v1.630.0(2026-12-10・老師「美術設計師所有功能都要同步做到自由創作」)自由創作加設計師的 🫠 液化(範圍/強度/擴散、6 種方式)、🖍 蠟筆、🖌 毛筆、🖋 平頭麥克筆(麥克筆改名圓頭麥克筆)、👾 像素模式(畫筆/橡皮擦/油漆桶對齊格子);只在自由創作,關卡/活動照關卡筆刷 */ void 'v1.4.30';   /* ★ v1.627.0 追加(2026-12-10・老師)⚙ 筆刷設定直接放左欄(不再是小視窗)、直式滑桿點哪跳哪、手機橫向右欄顏色區/圖層不被切 */ /* ★ v1.627.0(2026-12-10・老師「自由創作的面板完全和美術設計師一樣就好了。再修:筆刷粗細和透明度改成直式常駐在畫布最左邊緣。」)自由創作版面比照美術設計師(深色底、上方圖示+文字工具列、左欄筆刷/工具/貼紙格子、右上顏色+最近顏色+吸管、右下圖層)+粗細/透明度直式滑桿常駐畫布最左邊(MGPK.vsHtml) */ /* ★ v1.4.29(2026-12-10・老師)點對話框外面就關(只按安全鈕)、🔍 顯示比例條、◧ 收合面板、🏷 隱藏按鈕文字、GM 一鍵換作品牆名字 */ /* ★ v1.4.29(2026-12-10)久沒開的平板不再誤顯示敬請期待(快取不過期、公開網址重問、沒問到改再試一次) */ void 'v1.4.28';   /* ★ v1.4.28(2026-12-10・老師)姓名保護「陳○宏」、點畫布關小視窗不畫、長按變形狀秒數、🙈 左上角隱藏介面、最近顏色記住 */ void 'v1.4.27';   /* ★ v1.4.27(2026-12-10)草稿:打開時沒確認到雲端的作品,存草稿只存這台不蓋雲端 */ void 'v1.4.26';   /* ★ v1.4.26(2026-12-10・老師「創藝工坊也要」草稿)自由創作新畫布=草稿作品、💾/離開可取名轉正式、作品集 ✏️ 取名改名 */ void 'v1.4.25';   /* ★ v1.4.25(2026-12-10・老師「創藝工坊新增 圖層合併功能,使用後可以勾選要合併的圖層」)圖層視窗 ☑:勾選 2 層以上合併(合到最上面被勾的那層、保留效果、可復原;隱藏/阿爾法鎖定不能勾) */ void 'v1.4.24';   /* ★ v1.4.24(2026-12-10・老師「優化所有的筆刷…感應筆觸壓力更精準」)各筆刷筆壓手感(MGPK.FEEL)、水彩水痕邊、炭筆粉彩顆粒、麥克筆整筆同濃度、噴槍停住持續噴、鉛筆輕淡重深 */ void 'v1.4.23';   /* ★ v1.4.23(2026-12-10・老師「要做」創藝主管四角度建議)雲端較新時這台的修改另存副本、訪客作品勾選才搬、自己的作品轉給別人改送副本、評分/資源規則改用 ART_DB.RULES、時間用 MG_NOW 校正 */ void 'v1.4.22';   /* ★ v1.4.22(2026-12-09・老師)阿爾法鎖定時在鎖定色彩區以外畫圖 ⇒ 提示「無法在鎖定色彩區以外的地方畫圖喔」(創藝工坊＋美術設計師) */ void 'v1.4.21';   /* ★ v1.4.21(2026-12-09・老師「筆刷還是會突然莫名變成100%」)滑桿閘門:沒按住拖動不准改粗細/透明度/防抖;筆碰滑桿不再點哪跳哪(paintkit) */ void 'v1.4.19';   /* ★ v1.4.19(2026-12-09・老師)找回不在清單上的作品:美術設計師＋創藝工坊兩種一起查 */ void 'v1.4.18';   /* ★ v1.4.18(2026-12-09・老師)老師台每日備份可直接打姓名/學號/班級座號 */ void 'v1.4.17';   /* ★ v1.4.17(2026-12-09・老師)老師台每日備份頁「🔎 找回不在清單上的作品」 */ void 'v1.4.16';   /* ★ v1.4.16(2026-12-09・老師)麥克筆等筆刷起筆不再先出現大圓點 */ void 'v1.4.15';   /* ★ v1.4.15(2026-12-08・夜間監督・老師七大重點第 3 項)視窗按 Esc 只按安全鈕關閉 */ void 'v1.4.14'; /* v1.4.15 另含:刪作品時雲端檔案保留當備份、每日備份(村子進度 dayExtra)、老師台 🗓 每日備份 */   /* ★ v1.4.14(2026-12-07・老師「別台登入要先存檔登出」)ARTW.flushAll */ void 'v1.4.13'; var _AV1413 =   /* ★ v1.4.13(2026-12-07・老師「把訪客增加作品搬到自己帳號,作品檔案有 下載－上傳－轉移 三顆功能,轉移可選轉到哪一個帳號」) 作品 ⬇️下載/☁️上傳/🔀轉移、訪客作品全部搬到我的帳號 */ void 'v1.4.12'; var _AV1412 =   /* ★ v1.4.12(2026-12-07・老師「創藝工坊新增上傳作業的功能,GM 可以開作業上傳區,學生用自己帳號可直接上傳作業,就在下載的旁邊」)📥 作業上傳區;(2026-12-07・老師「筆刷粗細突然變成100、防抖也會突然變成100」＋「參考圖濃淡調低再調高、切回筆刷變0%看不見」) 筆刷設定/繪圖輔助小視窗也受防手掌保護;滑桿防手掌在 MGPK v1.3.2 */ void 'v1.4.11';   /* ★ v1.4.11(2026-12-07・老師「IPAD創藝工坊的右側工具欄(圖層)無法往下捲動,導致無法新增或移動圖層」) 畫布外層 touch-action 改 pan-x pan-y,iPad 圖層欄/左右欄可以捲;(2026-12-07・老師「線條停下自動轉成向量線條的功能,把停滯時間標準延長到1秒」) 說明改停 1 秒 */ void 'v1.4.10';   /* ★ v1.4.10(2026-12-07・老師「再仔細檢查創藝工坊…用 Procreate 的質量去比較」→「全修」) 還沒儲存的畫不被蓋、登入未確定不清草稿、雲端晚到照樣合併、關卡草稿連雲端刪、切背景/✖ 立即存、接著畫按✖不刪原草稿、活動領獎不卡、交件逾時、換人清視窗、只讀本人作品、最小字級、接 MGPK v1.3.0 */ void 'v1.4.4';   /* ★ v1.4.4(2026-12-04・老師「還有甚麼沒有存到雲端的一起修好」)— ①畫室作品、關卡草稿、還沒儲存的畫:打開前先問雲端,別台較新就先下載(artPull→MG_CSYNC.pull) ②還沒儲存的畫(sdraft)也上雲,換平板可以接著畫;丟掉/儲存時雲端一起清 ③切到別的 App/關畫面時,排隊中的草稿立刻上傳(不用等 20 秒) */ void 'v1.4.3'; void 'v1.4.2';   /* ★ v1.4.2(2026-12-04・老師「畫圖題右上角新增參考示範,半透明示範圖另外一層讓學生描」「系統先自己判定照著示範是否都能三星」)— demoDraw/demoOk,🖼 參考示範鈕+小視窗(顯示/隱藏、透明度、上/下),吸管可吸示範圖顏色 */ void 'v1.4.1';   /* ★ v1.4.1 面板防手掌自救+iPad 不用接觸面判斷(paintkit v1.2.6~1.2.7) */ void 'v1.4.0'; void 'v1.3.9';   /* ★ v1.4.0(2026-12-03・老師「PC 版觸控筆點不到左右面板」「新增移動功能(確認/取消)」「左方工具分成筆刷/工具兩類」「關卡畫圖介面左右面板重新排版,要看到完整介面」「隱藏地圖名稱的功能刪除」「洗水彩筆流程的小提示是版畫的流程」)— 筆點面板靠 paintkit v1.2.5 K.penOwn;✋ 移動(moveStart,V 鍵);左欄 🖌 筆刷/🧰 工具 兩段,橫向螢幕排兩欄、選色器縮小、面板不放捲動箭頭;拿掉 🏷;sort 關卡 sets[].tip */ void 'v1.3.8';   /* ★ v1.3.9(2026-12-02・老師「創藝工坊:解鎖美術設計師的關卡更好過(選 A)、繪圖像 Procreate 一樣順暢穩定、版面更直覺」)— 2 星容錯放寬到錯一半以內(starsByMiss)、測驗同一題再錯不多扣星、畫畫題只拿 1 星可選「再修一下」、解鎖頁每關「▶ 挑戰」鈕+工坊關卡標「拿 ⭐⭐ 解鎖設計師」、復原紀錄加記憶體上限(undoBudget/opFree)並把丟掉的畫布立刻還記憶體 */ void 'v1.3.8';   /* ★ v1.3.8(2026-12-02 11:51~11:55・老師「iPad 使用多視窗功能時,會失去復原的快捷功能」「連點左上角的復原按鈕似乎都沒效」)— 多視窗時上方工具列讓開 iPadOS 26 系統視窗按鈕(paintkit K.winCtl)+畫布左下 ↶↷ 浮動鈕 #art-cv-wur;多指輕點走 multiTapGo(pointer 路徑+原生 touch 備用 PK.multiTap,PK.tapOnce 去重) */ void 'v1.3.6';   /* ★ v1.3.7(2026-12-02 11:32~11:35・老師「美術設計師和自由創作都新增畫布旋轉功能,也可以輸入角度」「防抖功能看起來沒有實質作用?再讓他更有感一些」「新增防止手掌壓到左右側面板」「新增混色筆功能,可以調節混色範圍」)— 上方 🔄 旋轉鈕+輸入角度(rotPop/rotSec/rotInGo,👁 檢視也有);防抖改拉繩+慢追(paintkit v1.2.3 K.stroke,傳 scr);面板防手掌 MGPK.palmGuard;🎨 混色筆(BRUSH.mix、mixSeg、混色範圍/程度滑桿 P.mixR/mixA);prefSave 改合併存 */ void 'v1.3.5';   /* ★ v1.3.6(2026-12-02 11:14・老師「秀拉點描法關卡中的點的反應要更靈敏即時,並且可以用手指來點」)— 點描關畫筆不做頭尾變細/防抖/筆壓,一按就出現完整大小圓點;用過觸控筆後手指仍可點(其他關卡照舊防手掌) */ void 'v1.3.4';   /* ★ v1.3.5(2026-12-02・老師「創藝工坊的自由創作區的作品檔案庫,新增同美術設計師的『下載圖片』功能」)— 🎨 我的畫室每件作品加「⬇️ 下載圖片」:圖層照畫布規則合成(透明度/混合模式/剪切遮罩,wkCompose),透明/白色背景二選一 PNG;iPad 走分享選單「儲存影像」、電腦存下載資料夾(wkDownload/wkDlSave) */ void 'v1.3.3';   /* ★ v1.3.3(2026-11-25・老師「秀拉點描法關卡的審核太嚴苛,降低標準」+「有更新時不要強制中斷畫圖」)— 點描 3★ ≥25 點≥2 色/2★ ≥12/1★ ≥6、線條多改成降等不直接 0★、黑灰點算一色;ARTW.busy/flush 給小遊戲本體判斷畫圖中;繪圖板筆拖滑桿在 paintkit v1.2.1 */ void 'v1.3.2';   /*★ v1.3.2(2026-11-25・老師「平板會不小心旋轉…圖片看起來被壓扁,又轉不回原本的視角」)— 轉螢幕後螢幕畫布重新量大小(延遲重量+ResizeObserver+每格檢查比例),畫面中心不跑;繪圖板筆修正在 paintkit v1.2.0 */ void 'v1.3.1';   /* ★ v1.3.1(2026-11-23・老師「旋轉畫布功能,顯示當前角度、復原原本角度、45/90/180 度順逆時針旋轉」):👁 檢視加旋轉區(目前角度、逆/順 45°/90°/180°、復原 0°)+ 畫布左上角度標籤(viewRotTo/degTxt/rotBadge) */ void 'v1.3.0';   /* ★ v1.3.0(2026-11-19 15:09・老師選「乙」:跟 Procreate 比還缺的 17 項 +「畫筆感壓、即時反應和流暢感再提升」「網路上推薦的其他繪圖 APP 好用功能學起來」)
   ① 色彩和諧(選色器下 🎡 配色:互補/相近/三等分/分割互補)② 圖層 ⧉ 複製、⤓ 向下合併(Ctrl+J/E)③ ✂️ 剪切遮罩 ④ 〰 防抖 StreamLine ⑤ 👆 塗抹筆
   ⑥ ↔ 翻轉檢視 ⑦ 兩指旋轉畫布(Shift+滾輪)⑧ 四指點一下/Tab 全螢幕 ⑨ 🦋 對稱輔助(左右/上下/四向/放射,所有筆刷)⑩ 📐 透視格線一點/兩點+線條吸附
   ⑪ ⬚ 選取(矩形/橢圓/手繪/魔術棒/反轉/移動選取,畫/擦/填/調整都只在選取裡)⑫ 🎛 調整(色相/彩度/明度/模糊)+ 🌗 灰階檢視 ⑬ 🔁 重新著色 ⑭ 🎭 混合模式
   ⑮ ✒ 頭尾變細、⚡ 速度模擬筆壓、🖊 筆壓曲線軟/標準/硬、筆壓控制透明、筆傾斜側鋒 ⑯ 🔤 文字 ⑰ 🖼 參考小視窗
   學其他 APP:🧱 油漆桶縫隙偵測(Clip Studio)、吸色放大鏡圈(Procreate)、灰階檢視(畫家看明暗)
   流暢:筆畫濾波器(MGPK.stroke:防抖+筆壓平滑+曲線內插)、Chrome/Edge 預測筆跡+desynchronized 低延遲畫布、圖層縮圖改小圖、自動存草稿改背景轉圖、合成改成「作用群組現畫+上下快取」
   筆刷設定存這台裝置(art_cv_pref,跟美術設計師共用);作品存檔多 lprops.bm/clip(舊版讀到會忽略) */ void 'v1.2.4';   /* ★ v1.2.4(2026-11-19・老師看學生 iPad 照片「三分法判定有問題,放寬:中間有人物或動物形狀的主角、周圍有色塊背景就算通過」)— evalDraw thirds 加 thirdsLoose:分出背景色塊後找主角,過關至少 2★、主角靠近交叉點 3★;同日 12:36 第二輪「主角也可以是物品」「其他作圖考驗也一起檢查」⇒ thirdsLoose 拿掉方塊/輪廓檢查、gray5 只算均勻的灰+門檻也看整張畫布、dotCount 依形狀認點(大點、相連的點都算)、media3 改看 S.tlN(復原扣回、草稿保留) */ void 'v1.2.3';   /* ★ v1.2.3(2026-11-19・老師「個人榜都在上限,沒有意義」→ 裁定甲:降基本分、保留答題品質(數值在 art_db);「現有的排行榜先清空,下週一再開始計算」:D.RANK_FROM 以前的週不寫 artRank、排行榜顯示清空說明) */ void 'v1.2.2';   /* ★ v1.2.2(2026-11-13・老師「圖層改成單獨視窗內捲動,讓選色器永遠固定在右上區域」「每次復原,要減去操作數」)右欄三段(.rtop 固定選色器+滑桿/.rlw 圖層小視窗自己捲/.rbot 貼紙最近調色盤);復原扣回 S.strokes(cntOp/op.n);13:58 今日挑戰「重玩一關拿到二星以上」(dailyHit improve = old>0 且 ≥2★) */ void 'v1.2.1';   /* ★ v1.2.1(2026-11-11・老師「PC 版快捷鍵 CTRL+Z 復原;空白鍵把游標切換成手掌拖曳畫布」)注音輸入法下也認得空白鍵/Ctrl+Z/Ctrl+Y(e.code)、拖曳中握拳游標、放開空白鍵不誤按按鈕、切視窗不卡手掌 */ void 'v1.2.0';   /* ★ v1.2.0(2026-11-10・老師「創藝工坊所有手繪關卡新增 油漆桶(拖顏色填滿+臨界值)、長按 2 秒變直線/圓/幾何、圖層名稱可改、環形色相+三角形選色器、剪刀剪下移到指定圖層、變形工具」+「作品存檔自動標記年月日時分」)— 演算法在共用的 minigame_paintkit.js(MGPK) */ void 'v1.1.10';   /* ★ v1.1.10(2026-11-10・老師「自由畫圖工具一隻手指畫不出線條,反而變成縮放」)— 觸控以 e.touches 校正,清掉沒收到放開事件的幽靈手指(tSync)+lostpointercapture 清除 */ void 'v1.1.9';   /* ★ v1.1.9(2026-11-09・老師「檢查藝術村的題目,重複性高、難度太低的都重新設計優化」)quizShuffle 抽題(pick)+錯誤選項題庫(ans/wrong/must)、美感原則圖隨機畫法 svgPrVar、排序 sets/pick/gen、配對 pool/pick、光影題正上方+長短判斷、找不同後段差異變小;題目資料在 minigame_art_db.js 檔尾 v1.1.9 區塊 */ void 'v1.1.8';   /* ★ v1.1.8(2026-11-09)遊戲美術設計師有條件解鎖(全部關卡 ≥2★,dsgLockPanel)+ 作品集/設定自動雙向雲端同步(MG_CSYNC,畫室「☁ 立即同步」= 手動保險) */ void 'v1.1.7';   /* ★ v1.1.7(2026-11-08 18:07)手機版地圖入口不再被下方 dock/今日挑戰蓋住(mapFit),手機橫放 dock 直排右側 */ void 'v1.1.6';   /*★ v1.1.6(2026-11-08)頂部恢復度/資源/積分點一下展開說明小視窗(hudTip) */ void 'v1.1.5';   /* ★ v1.1.5(2026-11-08)GM 不上排行榜;🏆 我的積分加每週獎勵表(週一 08:00 結算、大對抗+荒島雙發) */ void 'v1.1.4';   /* ★ v1.1.4(2026-11-07)— 下方 dock 多一顆「✏️ 設計師」:存好進度後前往遊戲美術設計師工作室(?mode=designer&from=art,離開時回創藝工坊) */   void 'v1.1.3';   /* ★ v1.1.3(2026-11-05・老師「改好後也幫我自動更新到Repo」)— 修檢查報告 v1.1.1:轉盤換題卡死、拖曳殘影、長按吸到白色、草稿壞圖層、答對連點跳題、滑桿看不到、縮放多蓋貼紙、教學蓋確認框、背景視窗蓋視窗、安全區、名牌圈太近、畫室草稿、擺設被重畫、構圖物件互疊、pointercancel、Shift 橡皮擦 */   void 'v1.1.2';   /* ★ v1.1.2(2026-11-05・老師「班級座號還是舊版的」)— 名字一律用目前名冊班級座號(小遊戲本體 mgPlayerFull,名冊讀不到退回 Google 帳號名) */
var D = window.ART_DB;
var B = window.MG_ART_BRIDGE || {};
var A = { on: false, uid: '', guest: true, save: null, screen: 'hub', style: 'c', lite: false, wt: 0, syncing: false, lv: null, cv: null, led: [], evs: [], gm: null };

/* ── 小工具 ── */
function $(id){ return document.getElementById(id); }
function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function toast(m){ try{ if(B.toast) B.toast(m); }catch(e){} }
function sfx(id, v){ try{ if(B.sfx) B.sfx(id, v); }catch(e){} }
/* ★ sfx2 (2026-12-10・老師試聽後選「都不要」)復原/重做、新增圖層、蓋章、油漆桶、換筆刷/工具、吸管、存檔/上傳 這幾個動作不出聲。
   只拿掉 sfx() 還不夠:點按鈕沒聲音時小遊戲會自動補一聲「喀」(點擊保底音),所以按鈕類要呼叫 sfxNone() 告訴它「這下故意不出聲」(B.sfx(null) 只蓋章不播)。 */
function sfxNone(){ try{ if(B.sfx) B.sfx(null); }catch(e){} }
function user(){ try{ return B.user ? B.user() : null; }catch(e){ return null; } }
function uName(u){ var n = ''; if(!u) return ''; try{ if(window.mgPlayerFull) n = window.mgPlayerFull(u) || ''; }catch(e){} return n || u.displayName || u.email || ''; }   /* ★ v1.1.2 目前班級座號+姓名 */
/* ★ v1.1.1(老師「找現有適合的來用就好」)— 背景音樂借用小遊戲現有曲目(音量跟著學生在小遊戲設定的音樂音量;⚙ 可單獨關)
   村子=寵物小屋 BGM(溫和)、關卡=知識王問答、畫布=自訂角色名片(安靜適合畫畫)、比賽=知識王問答(1)(較緊湊)、過關=Win 一次 */
var BGM = { hub: 'bgm-pet-house', lv: 'bgm-play', cv: 'bgm-avatar-card', contest: 'bgm-king-challenge-2', win: 'bgm-result' };
function musicOn(){ return lsGet('art_bgm') !== '0'; }
function music(k){ if(!musicOn()){ try{ if(B.bgmStop) B.bgmStop(); }catch(e){} return; } A.mus = k; try{ if(B.bgm) B.bgm(BGM[k], null, k === 'win'); }catch(e2){} }
function musicStop(){ A.mus = ''; try{ if(B.bgmStop) B.bgmStop(); }catch(e){} }
function isGm(){ var u = user(); return !!(u && u.email && D.GM_EMAILS.indexOf(String(u.email).toLowerCase()) >= 0); }
function T(o){ if(!o) return ''; if(typeof o === 'string') return o; return (A.style === 'p' && o.p) ? o.p : (o.c || o.p || ''); }
function now(){ return window.MG_NOW ? window.MG_NOW() : Date.now(); }   /* ★ v1.613.0 用校正過的平板時間(作品誰比較新才不會被錯的時鐘騙) */
/* ★ v1.2.0(老師 18:26「每個作品存檔自動標記儲存時間:年月日+幾點幾分(24小時制)」)— 例:2026/11/10 18:30 */
function fmtStamp(t){ var d = new Date(+t || now()); function z(n){ return (n < 10 ? '0' : '') + n; } return d.getFullYear() + '/' + z(d.getMonth() + 1) + '/' + z(d.getDate()) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); }
/* ★ v1.1.0 第 2 項:「今天」用伺服器時間判斷,不信平板時鐘。
   對時來源:同網站 HEAD 請求的 HTTP Date 標頭(不花 Firestore 讀取);每 6 小時重對一次,快取在 art_srv_off。
   另外雲端存檔一律帶 srv: serverTimestamp()、帳本 at: serverTimestamp(),rules 再檢查每日積分只能寫在伺服器的這幾天。 */
var SRV = { off: 0, ok: false, at: 0 };
try{ (function(){ var o = JSON.parse(localStorage.getItem('art_srv_off') || 'null'); if(o && typeof o.off === 'number' && Date.now() - o.at < 6 * 3600000){ SRV.off = o.off; SRV.ok = true; SRV.at = o.at; } })(); }catch(_so){}
function srvNow(){ return now() + SRV.off; }
function srvSync(cb, force){
  var fin = false, t0 = now(), x;
  function done(){ if(fin) return; fin = true; if(cb) cb(SRV.ok); }
  if(SRV.ok && !force && now() - SRV.at < 6 * 3600000){ done(); return; }
  try{
    x = new XMLHttpRequest(); x.open('HEAD', 'minigame_art_db.js?srv=' + t0, true); x.timeout = 4000;
    x.onload = function(){ var d = Date.parse(x.getResponseHeader('Date') || ''), t1 = now();
      if(d > 1.6e12){ SRV.off = Math.round(d + 500 - (t0 + t1) / 2); SRV.ok = true; SRV.at = t1; try{ localStorage.setItem('art_srv_off', JSON.stringify({ off: SRV.off, at: t1 })); }catch(e){} } done(); };
    x.onerror = x.ontimeout = done; x.send();
  }catch(e){ done(); }
}
/* ★ v1.1.0 第 4 項:裝置編號(每台平板一個,與帳號無關);每日積分 pd[日][裝置] 分格記再加總 */
var DEV = (function(){ var k = 'art_dev', v = null; try{ v = localStorage.getItem(k); }catch(e){} if(!v || !/^d[0-9a-z]{6,10}$/.test(v)){ v = 'd' + Math.random().toString(36).slice(2, 9); try{ localStorage.setItem(k, v); }catch(e2){} } return v; })();
function dayKey(t){ var d = new Date((t || srvNow()) + 8 * 3600000); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); }
function dayAdd(k, n){ var y = Math.floor(k / 10000), m = Math.floor(k / 100) % 100, d = k % 100; return dayKey(Date.UTC(y, m - 1, d, 4) + n * 86400000); }   /* UTC 04:00 = 台北中午,前後挪 n 天都不會跨錯日 */
/* 週鍵:以週一 08:00(台北)為一週開始(與小博士/祈願同一個結算點) */
function weekKey(t){ var d = new Date(t || srvNow()), dow = (d.getUTCDay() + 6) % 7, mon = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dow)); return mon.getUTCFullYear() * 10000 + (mon.getUTCMonth() + 1) * 100 + mon.getUTCDate(); }   /* 台北週一 08:00 = UTC 週一 00:00,所以直接用 UTC 日期找週一 */
function clamp(v, a, b){ return v < a ? a : (v > b ? b : v); }
function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function lsSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
function lsDel(k){ try{ localStorage.removeItem(k); }catch(e){} }
function wsDef(id){ var i; for(i = 0; i < D.WORKSHOPS.length; i++){ if(D.WORKSHOPS[i].id === id) return D.WORKSHOPS[i]; } return null; }
function buildDef(id){ var i; for(i = 0; i < D.BUILDS.length; i++){ if(D.BUILDS[i].id === id) return D.BUILDS[i]; } return null; }

/* ══ 存檔 ══ */
/* ★ v1.1.0 新欄位:
   pd  { 日: { 裝置: 分 } }   每台裝置分格的每日積分(第 4 項);pts[日] = min(5000, Σ 各裝置) 與舊版 pts 取大
   dq  { '日_挑戰id': 1 }     每日挑戰完成(第 19 項,永久保留 ⇒ 資源推算穩定);dp { 日: { 挑戰id: 進度 } } 只留 3 天
   ev  { 活動id: 積分 }        比賽/每週主題領到的積分(不受每日上限);ej { 活動id: 1 } 交過件的活動(回來領獎用)
   pos { 裝飾id: [x, y, t] }   村子擺設位置(第 21 項,時間新的勝);pen { n: 筆名, t: 時間 } */
function blank(uid){ return { uid: uid, v: 0, at: 0, stars: {}, first: {}, builds: {}, tut: {}, pts: {}, pd: {}, dq: {}, dp: {}, ev: {}, ej: {}, pos: {}, pen: { n: '', t: 0 } }; }
function isObj(o){ return !!o && typeof o === 'object'; }
function norm(s, uid){
  var o = blank(uid), k, k2, today = dayKey(), keepPd = dayAdd(today, -14), keepDp = dayAdd(today, -3), n;
  if(!isObj(s)) return o;
  o.v = s.v | 0; o.at = +s.at || 0;
  for(k in (s.stars || {})){ if(s.stars.hasOwnProperty(k) && D.LEVELS[k]) o.stars[k] = clamp(s.stars[k] | 0, 0, 3); }
  for(k in (s.first || {})){ if(s.first.hasOwnProperty(k)) o.first[k] = +s.first[k] || 1; }
  for(k in (s.builds || {})){ if(s.builds.hasOwnProperty(k) && buildDef(k)) o.builds[k] = +s.builds[k] || 1; }
  for(k in (s.tut || {})){ if(s.tut.hasOwnProperty(k)) o.tut[k] = 1; }
  for(k in (s.pts || {})){ if(s.pts.hasOwnProperty(k) && /^\d{8}$/.test(k)) o.pts[k] = clamp(s.pts[k] | 0, 0, 5000); }
  if(isObj(s.pd)) for(k in s.pd){ if(!s.pd.hasOwnProperty(k) || !/^\d{8}$/.test(k) || +k < keepPd || !isObj(s.pd[k])) continue; o.pd[k] = {};
    for(k2 in s.pd[k]){ if(s.pd[k].hasOwnProperty(k2) && /^d[0-9a-z]{6,10}$/.test(k2)) o.pd[k][k2] = clamp(s.pd[k][k2] | 0, 0, 5000); } }
  if(isObj(s.dq)) for(k in s.dq){ if(s.dq.hasOwnProperty(k) && /^\d{8}_[a-z0-9]+$/.test(k)) o.dq[k] = 1; }
  if(isObj(s.dp)) for(k in s.dp){ if(!s.dp.hasOwnProperty(k) || !/^\d{8}$/.test(k) || +k < keepDp || !isObj(s.dp[k])) continue; o.dp[k] = {};
    for(k2 in s.dp[k]){ if(s.dp[k].hasOwnProperty(k2)) o.dp[k][k2] = clamp(s.dp[k][k2] | 0, 0, 99); } }
  if(isObj(s.ev)) for(k in s.ev){ if(s.ev.hasOwnProperty(k) && /^e\d{8}[a-z0-9]{3,8}$/.test(k)) o.ev[k] = clamp(s.ev[k] | 0, 0, 200); }
  if(isObj(s.ej)) for(k in s.ej){ if(s.ej.hasOwnProperty(k) && /^e\d{8}[a-z0-9]{3,8}$/.test(k)) o.ej[k] = 1; }
  if(isObj(s.pos)) for(k in s.pos){ if(s.pos.hasOwnProperty(k) && buildDef(k) && s.pos[k] && s.pos[k].length === 3) o.pos[k] = [clamp(+s.pos[k][0] || 0, 20, 1580), clamp(+s.pos[k][1] || 0, 120, 880), +s.pos[k][2] || 0]; }
  if(isObj(s.pen) && typeof s.pen.n === 'string') o.pen = { n: penOk(s.pen.n) ? s.pen.n : '', t: +s.pen.t || 0 };
  for(k in o.pd){ if(o.pd.hasOwnProperty(k)){ n = Math.min(pdSum(o.pd[k]), capNow()); if(n > (o.pts[k] | 0)) o.pts[k] = n; } }   /* ★ v1.611.0 各裝置加總也不超過每日上限(多台離線各刷一份上限) */
  return o;
}
function pdSum(m){ var t = 0, k; for(k in m){ if(m.hasOwnProperty(k)) t += m[k] | 0; } return Math.min(5000, t); }
/* 兩份存檔合併(順序無關、可重複套用):家裡與學校兩台同時玩也不會互相蓋掉
   ★ v1.1.0 每日積分不再取兩邊最大值(會少算另一台的),改成「各裝置取最大、再加總」 */
function merge(a, b, uid){
  var o = blank(uid), k, k2, src = [a, b], i, s, n;
  for(i = 0; i < 2; i++){ s = src[i]; if(!s) continue;
    o.v = Math.max(o.v, s.v | 0); o.at = Math.max(o.at, +s.at || 0);
    for(k in s.stars){ if(s.stars.hasOwnProperty(k)) o.stars[k] = Math.max(o.stars[k] || 0, s.stars[k] | 0); }
    for(k in s.first){ if(s.first.hasOwnProperty(k)) o.first[k] = o.first[k] ? Math.min(o.first[k], s.first[k]) : s.first[k]; }
    for(k in s.builds){ if(s.builds.hasOwnProperty(k)) o.builds[k] = o.builds[k] ? Math.min(o.builds[k], s.builds[k]) : s.builds[k]; }
    for(k in s.tut){ if(s.tut.hasOwnProperty(k)) o.tut[k] = 1; }
    for(k in s.pts){ if(s.pts.hasOwnProperty(k)) o.pts[k] = Math.max(o.pts[k] || 0, s.pts[k] | 0); }
    for(k in (s.pd || {})){ if(!s.pd.hasOwnProperty(k)) continue; if(!o.pd[k]) o.pd[k] = {}; for(k2 in s.pd[k]){ if(s.pd[k].hasOwnProperty(k2)) o.pd[k][k2] = Math.max(o.pd[k][k2] || 0, s.pd[k][k2] | 0); } }
    for(k in (s.dq || {})){ if(s.dq.hasOwnProperty(k)) o.dq[k] = 1; }
    for(k in (s.dp || {})){ if(!s.dp.hasOwnProperty(k)) continue; if(!o.dp[k]) o.dp[k] = {}; for(k2 in s.dp[k]){ if(s.dp[k].hasOwnProperty(k2)) o.dp[k][k2] = Math.max(o.dp[k][k2] || 0, s.dp[k][k2] | 0); } }
    for(k in (s.ev || {})){ if(s.ev.hasOwnProperty(k)) o.ev[k] = Math.max(o.ev[k] || 0, s.ev[k] | 0); }
    for(k in (s.ej || {})){ if(s.ej.hasOwnProperty(k)) o.ej[k] = 1; }
    for(k in (s.pos || {})){ if(s.pos.hasOwnProperty(k) && (!o.pos[k] || s.pos[k][2] > o.pos[k][2])) o.pos[k] = s.pos[k].slice(); }
    if(s.pen && (+s.pen.t || 0) >= o.pen.t && s.pen.n) o.pen = { n: s.pen.n, t: +s.pen.t || 0 };
  }
  for(k in o.pd){ if(o.pd.hasOwnProperty(k)){ n = Math.min(pdSum(o.pd[k]), capNow()); if(n > (o.pts[k] | 0)) o.pts[k] = n; } }   /* ★ v1.611.0 合併後每天也不超過每日上限 */
  return o;
}
/* ★ v1.1.0 加積分(每日上限由「全部裝置加總」判斷,記在本機裝置那一格) */
function ptsAdd(n){
  var today = String(dayKey()), s = A.save, room, add;
  if(!s.pd[today]) s.pd[today] = {};
  room = Math.max(0, capNow() - (s.pts[today] | 0)); add = Math.min(Math.max(0, n | 0), room);
  if(add <= 0) return 0;
  s.pd[today][DEV] = (s.pd[today][DEV] | 0) + add;
  s.pts[today] = Math.max(s.pts[today] | 0, pdSum(s.pd[today]));
  return add;
}
function dailyDef(id){ var i; for(i = 0; i < D.DAILY.length; i++){ if(D.DAILY[i].id === id) return D.DAILY[i]; } return null; }
/* 資源 = 各關最佳星數推算 + 每日挑戰獎勵 − 建造花費 */
function resEarned(s){ return D.RULES.resEarned(s); }   /* ★ v1.613.0 規則集中到 ART_DB.RULES(數值公式不變) */
function resNow(){ return D.RULES.resNow(A.save); }
function restorePct(){ var s = A.save, p = 0, k, b; for(k in s.builds){ if(s.builds.hasOwnProperty(k)){ b = buildDef(k); if(b) p += b.pct; } } return clamp(p, 0, 100); }
function weekPts(s){ var wk = weekKey(), k, t = 0, d, y; s = s || A.save; for(k in s.pts){ if(!s.pts.hasOwnProperty(k)) continue; d = parseInt(k, 10); y = Math.floor(d / 10000);
    if(weekKey(Date.UTC(y, Math.floor(d / 100) % 100 - 1, d % 100, 4)) === wk) t += s.pts[k]; }
  for(k in (s.ev || {})){ if(!s.ev.hasOwnProperty(k)) continue; d = parseInt(k.slice(1, 9), 10); y = Math.floor(d / 10000);   /* ★ v1.1.0 比賽/主題獎勵(活動 id 帶開始日期)算進那一週 */
    if(weekKey(Date.UTC(y, Math.floor(d / 100) % 100 - 1, d % 100, 4)) === wk) t += s.ev[k]; }
  return t; }
function totalStars(s){ return D.RULES.totalStars(s || A.save); }   /* ★ v1.613.0 ART_DB.RULES */
/* 大師卡:那座工坊每一關都 3★ */
function hasCard(ws, s){ var a = D.WS_LEVELS[ws] || [], i; s = s || A.save; if(!a.length) return false; for(i = 0; i < a.length; i++){ if((s.stars[a[i]] | 0) < 3) return false; } return true; }
function cardCount(){ var n = 0, k; for(k in D.CARDS){ if(D.CARDS.hasOwnProperty(k) && hasCard(k)) n++; } return n; }
function penOk(n){ var i, j; for(i = 0; i < D.PEN_A.length; i++){ for(j = 0; j < D.PEN_B.length; j++){ if(String(n).indexOf(D.PEN_A[i] + D.PEN_B[j]) === 0 && /^\d{2}$/.test(String(n).slice((D.PEN_A[i] + D.PEN_B[j]).length))) return true; } } return false; }
function hashStr(s){ var h = 2166136261, i; s = String(s); for(i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul ? Math.imul(h, 16777619) : (h * 16777619) | 0; } return h >>> 0; }
function rng(seed){ var x = seed >>> 0 || 1; return function(){ x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
function penReal(){ if(A.guest || !A.uid) return ''; try{ return (window.mgPenName && window.mgPenName(user())) || ''; }catch(e){ return ''; } }   /* ★ v1.626.0 姓名保護:陳○宏 */
function penOf(s){ var rn = penReal(); if(rn) return rn; s = s || A.save; if(s && s.pen && s.pen.n) return s.pen.n; var h = hashStr(A.uid || 'guest'); return D.PEN_A[h % D.PEN_A.length] + D.PEN_B[(h >>> 5) % D.PEN_B.length] + (10 + (h >>> 9) % 90); }
function clearedIn(ws){ var a = D.WS_LEVELS[ws] || [], i, n = 0; for(i = 0; i < a.length; i++){ if((A.save.stars[a[i]] | 0) > 0) n++; } return n; }
function wsOpen(W){ if(isGm()) return true; var _c = accCfg(); if(_c && _c.allWs === true) return true; if(!W.need) return true; return clearedIn(W.need.ws) >= W.need.n; }

/* ══ ★ v1.0.2 GM 開關與設定:gameConfig/artAccess = { open, guest, allWs, dailyCap, updatedAt, updatedBy } ══
   open    true=開放給學生(false=只有 GM);guest true=未登入訪客也能玩(進度只存這台)
   allWs   true=四座工坊直接全開(不用依序過關);dailyCap 每日排行積分上限(50~5000,沒設=ART_DB.DAILY_CAP)
   ⚠ 讀不到雲端(未登入訪客沒有讀取權限/離線)⇒ 用快取(14 天)⇒ 再沒有才用 D.OPEN(預設關),寧可多擋。 */
var ART_ACC_KEY = 'lxps_art_access_cache', ART_ACC_TTL = 14 * 86400000;
/* ★ 很久沒開的平板「變回敬請期待」根治:快取超過 14 天不再丟掉(丟掉=退回預設「只有 GM」),問到雲端前先照上次知道的設定;開關仍以雲端為準。 */
function accCacheRead(){ try{ var o = JSON.parse(lsGet(ART_ACC_KEY) || 'null'); if(o && o.cfg && typeof o.cfg === 'object' && o.at) return o.cfg; }catch(e){} return null; }
function accCacheWrite(c){ try{ if(c && typeof c === 'object') lsSet(ART_ACC_KEY, JSON.stringify({ cfg: c, at: now() })); }catch(e){} }
function accCfg(){ return A.cfg || accCacheRead(); }
function artOpen(){ var c = accCfg(); if(c && typeof c.open === 'boolean') return c.open; return !!D.OPEN; }
function guestOk(){ var c = accCfg(); return !!(c && c.guest === true); }
function capNow(){ var c = accCfg(), v = c ? +c.dailyCap : 0; if(v === 300) v = 0;   /* ★ v1.2.0 老師把上限從 300 提高到 1000:GM 卡舊預設 300 視同「沒特別設定」⇒ 用 1000;老師在 GM 選單改成其他數字照樣生效 */
  return (v >= 50 && v <= 5000) ? Math.round(v) : D.DAILY_CAP; }
/* 進場前讀一次雲端(最多等 3 秒;讀不到就用快取/預設,不卡學生)
   ★ 根治:3 秒內沒問到、而且手上的設定是「沒開放」(很久沒開的平板沒有快取/快取是舊的)⇒ 再用公開網址直接問一次(最多再等 6 秒),
     不拿「預設=只有 GM」去擋學生。gameConfig/artAccess 本來就開放未登入讀取。手上設定是「開放」的平板不多等。 */
function accRest(cb){
  var done = false, x, t;
  function fin(){ if(done) return; done = true; clearTimeout(t); cb(); }
  t = setTimeout(function(){ try{ if(x) x.abort(); }catch(e){} fin(); }, 6000);
  try{
    x = new XMLHttpRequest();
    x.open('GET', 'https://firestore.googleapis.com/v1/projects/lxpsgame/databases/(default)/documents/gameConfig/artAccess', true);
    x.onreadystatechange = function(){
      if(x.readyState !== 4) return;
      try{
        if(x.status === 200){
          var f = (JSON.parse(x.responseText) || {}).fields, d = {}, k, v;
          if(f && typeof f === 'object'){
            for(k in f){ if(!f.hasOwnProperty(k)) continue; v = f[k] || {};
              if(v.hasOwnProperty('booleanValue')) d[k] = v.booleanValue === true;
              else if(v.hasOwnProperty('integerValue')) d[k] = +v.integerValue;
              else if(v.hasOwnProperty('doubleValue')) d[k] = +v.doubleValue;
              else if(v.hasOwnProperty('stringValue')) d[k] = String(v.stringValue); }
            if(typeof d.open === 'boolean' && !A.cfg){ A.cfg = d; accCacheWrite(d); }
          }
        }
      }catch(e){}
      fin();
    };
    x.send();
  }catch(e2){ fin(); }
}
function accFetch(cb){
  var fb = B.fbNow ? B.fbNow() : null, done = false, t;
  function fin(){ if(done) return; done = true; clearTimeout(t); if(!A.cfg && !artOpen()){ accRest(cb); return; } cb(); }
  if(!fb || !fb.db){ fin(); return; }
  t = setTimeout(fin, 3000);
  try{ fb.db.collection('gameConfig').doc('artAccess').get().then(function(d){ if(d && d.exists){ A.cfg = d.data() || null; accCacheWrite(A.cfg); } fin(); })['catch'](function(){ fin(); }); }catch(e){ fin(); }
}
/* 'ok' / 'closed'(只有 GM)/ 'login'(開放但不收訪客) */
function accessCheck(u){ if(u && isGm()) return 'ok'; if(!artOpen()) return 'closed'; if(!u && !guestOk()) return 'login'; return 'ok'; }
function localKey(uid){ return 'art_save_' + (uid || 'guest'); }
function localLoad(uid){ var o = null; try{ o = JSON.parse(lsGet(localKey(uid)) || 'null'); }catch(e){} if(!o || (o.uid && o.uid !== uid)) return null; return o; }
function localWrite(synced){ if(!A.save) return; var o = JSON.parse(JSON.stringify(A.save)); o.synced = synced ? 1 : 0; lsSet(localKey(A.uid), JSON.stringify(o)); }
function ownerOk(){ if(A.guest) return !user(); var u = user(); return !!(u && u.uid === A.uid); }

function cloudRef(uid){ var fb = B.fbNow ? B.fbNow() : null; return fb ? fb.db.collection('artPlayers').doc(uid) : null; }
/* 雲端寫入:transaction 讀 → 合併 → 寫回(v+1)。只在本人登入中才寫。 */
/* ★ v1.0.1(老師「有變動才寫、合併存檔」)— 節省 Firestore 寫入:
   A.dv = 本機變動計數(markDirty 加 1)、A.cleanDv = 已確定寫上雲端時的計數;兩者相等 = 沒有新變動 ⇒ 不寫。
   過關/建造/教學已讀都走 saveSoon:先寫本機,8 秒內連續的變動合併成一次雲端寫入;
   切到背景、離開、換人前的 flush 只在有變動時才寫。 */
var SAVE_MERGE_MS = 8000;
function markDirty(){ A.dv = (A.dv | 0) + 1; }
function isDirty(){ return (A.dv | 0) !== (A.cleanDv | 0); }
/* ══ ★ v1.1.0 第 1 項:永久帳本 artPlayers/{uid}/ledger/{自動id}(create-only,連 GM 都不能改/刪)
   每次過關/建造/每日挑戰/活動領獎都排一頁,和存檔「同一個 transaction」寫上去(要嘛一起成功、要嘛一起重來);
   頁面 at = serverTimestamp()(rules 檢查 == request.time)⇒ 時間無法偽造。排隊中的頁存本機 art_led_<uid>,換人不混。 */
var LED_MAX = 300, LED_PER_TX = 20;
function ledKey(uid){ return 'art_led_' + (uid || A.uid); }
function ledLoad(){ A.led = []; if(A.guest) return; try{ var a = JSON.parse(lsGet(ledKey()) || '[]'); if(a && a.length) A.led = a; }catch(e){} }
function ledSave(){ if(!A.guest && A.uid) lsSet(ledKey(), JSON.stringify(A.led || [])); }
function ledAdd(k, o){
  if(A.guest || !A.uid) return;
  o = o || {};
  var e = { k: k, id: String(o.id || '').slice(0, 40), st: clamp(o.st | 0, 0, 3), g: clamp(o.g | 0, -5000, 5000), r: {}, day: String(o.day || dayKey()), cl: now() }, c;
  for(c in (o.r || {})){ if(o.r.hasOwnProperty(c) && D.RES[c]) e.r[c] = o.r[c] | 0; }
  A.led.push(e); if(A.led.length > LED_MAX) A.led.splice(0, A.led.length - LED_MAX);
  ledSave();
}
function FV(){ try{ return window.firebase.firestore.FieldValue; }catch(e){ return null; } }
/* rules 只接受伺服器日期的「前 7 天~後 1 天」這幾格每日積分被改動;其他格沿用雲端原值(離線很久的平板也不會卡住存檔) */
function ptsWindow(){ var t = dayKey(), a = [], i; for(i = -7; i <= 1; i++) a.push(String(dayAdd(t, i))); return a; }
function ptsSanitize(m, cloud){
  var w = ptsWindow(), k, cv;
  for(k in m.pts){ if(!m.pts.hasOwnProperty(k)) continue; cv = cloud && cloud.pts.hasOwnProperty(k) ? cloud.pts[k] : null;
    if(cv === m.pts[k]) continue;
    if(w.indexOf(String(k)) < 0){ if(cv == null) delete m.pts[k]; else m.pts[k] = cv; } }
}
/* 給雲端的版本:只留 rules 白名單欄位 */
function cloudDoc(m, uid){
  var u = user(), o = { uid: uid, v: m.v | 0, at: now(), name: String(uName(u)).slice(0, 60), ver: ART_VER,
    stars: m.stars, first: m.first, builds: m.builds, tut: m.tut, pts: m.pts, pd: m.pd, dq: m.dq, dp: m.dp, ev: m.ev, ej: m.ej, pos: m.pos, pen: m.pen }, f = FV();
  if(f) o.srv = f.serverTimestamp();
  return o;
}
/* 班級(排行用):讀主程式名冊 ../student_roster.js 的 class 欄位;只拿班級字串,不顯示任何個資。快取在 art_cls_<uid> */
function clsOf(){ var u = user(), em = u && u.email ? String(u.email).toLowerCase() : '', r, c = lsGet('art_cls_' + A.uid);
  if(c != null) return c;
  try{ r = window._STUDENT_ROSTER && window._STUDENT_ROSTER[em]; }catch(e){}
  if(r && r.class){ c = String(r.class).replace(/[\/\s]/g, '').slice(0, 12); lsSet('art_cls_' + A.uid, c); return c; }
  return window._STUDENT_ROSTER ? '' : null; }
function rosterLoad(){ if(window._STUDENT_ROSTER || A.rosterTried) return; A.rosterTried = true; loadJs('../student_roster.js?v=' + dayKey(), function(){}); }
function loadJs(src, cb){ var s = document.createElement('script'), fin = false; function f(ok){ if(fin) return; fin = true; cb(ok); } s.src = src; s.async = true; s.onload = function(){ f(true); }; s.onerror = function(){ f(false); }; document.head.appendChild(s); setTimeout(function(){ f(false); }, 15000); }
function cloudSync(cb){
  if(A.guest || !A.uid){ if(cb) cb(true); return; }
  if(!isDirty() && !(A.led && A.led.length)){ if(cb) cb(true); return; }   /* 沒有新變動:不讀不寫 */
  if(!ownerOk()){ toast('帳號已經換人了,創藝工坊不會把進度寫到別人的帳號'); if(cb) cb(false); return; }
  var ref = cloudRef(A.uid), fb = B.fbNow ? B.fbNow() : null, uid = A.uid;
  if(!ref || !fb){ localWrite(false); if(cb) cb(false); return; }
  if(A.syncing){ A.syncAgain = true; if(cb) cb(true); return; }
  A.syncing = true;
  srvSync(function(){   /* ★ v1.1.0 先對時(6 小時內對過就直接過) */
  if(A.uid !== uid){ A.syncing = false; if(cb) cb(false); return; }
  var dvAt = A.dv | 0, lq = (A.led || []).slice(0, LED_PER_TX), f = FV(), wk = String(weekKey()), wp = weekPts(), cls = clsOf(), rankSent = lsGet('art_rk_' + uid + '_' + wk);
  fb.db.runTransaction(function(tx){
    return tx.get(ref).then(function(doc){
      var cloud = doc.exists ? norm(doc.data(), uid) : null, m = merge(A.save, cloud, uid), i, e, d;
      m.v = (m.v | 0) + 1;
      ptsSanitize(m, cloud);
      d = cloudDoc(m, uid);
      if(A.txLite === 2){ d = { uid: uid, v: d.v, at: d.at, name: d.name, ver: d.ver, stars: d.stars, first: d.first, builds: d.builds, tut: d.tut, pts: d.pts }; }   /* 舊版規則:只寫 v1.0 欄位(新欄位留在本機,規則更新後自動補上) */
      /* ★ 小遊戲 v1.562.0 退一步模式(txLite 2)只帶舊版欄位 ⇒ 改成 merge 寫入,雲端已有的新欄位(畫作進度、排行積分明細等)保留不被整份蓋掉 */
      if(A.txLite === 2) tx.set(ref, d, { merge: true }); else tx.set(ref, d);
      if(A.txLite){ lq = []; return m; }   /* 帳本/排行的規則還沒發布 ⇒ 這次只存主檔,存檔本身不受影響 */
      for(i = 0; i < lq.length && f; i++){ e = lq[i];
        tx.set(ref.collection('ledger').doc(), { uid: uid, at: f.serverTimestamp(), dev: DEV, ver: ART_VER, k: e.k, id: e.id, st: e.st, g: e.g, r: e.r, day: e.day, cl: e.cl }); }
      /* ★ v1.1.0 排行(第 17 項):本週積分有變才寫 artRank/{週}/u/{uid};有班級再寫 artRank/{週}/c/{班級}.m.{uid} */
      wp = weekPts(m);
      if(f && (String(wp) !== rankSent || penOf(m) !== lsGet('art_rkp_' + uid + '_' + wk)) && !isGm() && +wk >= (D.RANK_FROM | 0)){   /* ★ v1.1.5 GM 帳號(老師測試)不上排行榜,不佔學生名次;★ v1.2.3 RANK_FROM 以前的週不寫排行(老師:先清空) */
        tx.set(fb.db.collection('artRank').doc(wk).collection('u').doc(uid), { uid: uid, w: wk, pen: penOf(m), cls: cls || '', p: wp, at: f.serverTimestamp() });
        if(cls){ var cm = {}; cm[uid] = wp; tx.set(fb.db.collection('artRank').doc(wk).collection('c').doc(cls), { w: wk, c: cls, at: f.serverTimestamp(), m: cm }, { merge: true }); }
      }
      return m;
    });
  }).then(function(m){
    A.syncing = false;
    if(A.uid !== uid) return;   /* 期間換帳號:結果不套到新的人身上 */
    A.save = merge(A.save, m, uid); A.save.v = m.v;
    if((A.dv | 0) === dvAt) A.cleanDv = dvAt;   /* 寫的期間又有新變動 ⇒ 仍算 dirty,等下一次 */
    if(lq.length){ A.led.splice(0, lq.length); ledSave(); }
    if(!A.txLite){ lsSet('art_rk_' + uid + '_' + wk, String(wp)); lsSet('art_rkp_' + uid + '_' + wk, penOf()); }   /* ★ v1.626.0 名字換成姓名保護 ⇒ 本週排行那格也跟著換(不用等積分變) */
    localWrite(!isDirty() && A.txLite !== 2);   /* 舊規則模式:新欄位只在本機,不可標成已同步(換人時才不會被清掉) */
    if(A.syncAgain || (A.led && A.led.length)){ A.syncAgain = false; if(isDirty() || A.led.length) saveSoon(true); }
    if(cb) cb(true);
  })['catch'](function(e){
    A.syncing = false; localWrite(false);
    try{ console.warn('[art sync]', e && e.message); }catch(_){}
    if(e && /permission/i.test(String(e.code || e.message)) && (A.txLite | 0) < 2 && A.uid === uid){ A.txLite = (A.txLite | 0) + 1; setTimeout(function(){ cloudSync(cb); }, 600); return; }   /* 先退一步:①不帶帳本/排行 ②只寫舊版欄位,存檔本身不會因為規則沒更新就停擺 */
    if(e && /permission/i.test(String(e.code || e.message)) && !A.permWarned){ A.permWarned = true; toast('☁ 雲端存檔被擋下了,進度先存在這台平板(請老師確認規則已更新)'); }
    if(cb) cb(false);
  });
  });
}
function saveSoon(noMark){ if(!noMark) markDirty(); localWrite(!isDirty()); var t = now(); if(!A.wt0) A.wt0 = t; clearTimeout(A.wt); A.wt = setTimeout(function(){ A.wt0 = 0; cloudSync(); }, Math.max(0, Math.min(SAVE_MERGE_MS, A.wt0 + 30000 - t))); }   /* 合併等待最多 30 秒(連續一直過關也會定期寫上去) */
function saveNow(){ clearTimeout(A.wt); A.wt0 = 0; localWrite(!isDirty()); cloudSync(); }   /* 只在有變動時才真的寫(cloudSync 內判斷) */

/* 讀檔:本機(同 uid)+ 雲端 合併 */
function loadFor(u, cb){
  A.guest = !u; A.uid = u ? u.uid : 'guest';
  var loc = localLoad(A.uid), uid = A.uid;
  A.save = norm(loc, uid);
  A.dv = (loc && !loc.synced) ? 1 : 0; A.cleanDv = 0;   /* 本機有上次沒送到的 ⇒ 算 dirty */
  A.txLite = 0; A.permWarned = false; ledLoad();   /* ★ v1.1.0 帳本排隊頁(只讀這個 uid 的) */
  if(A.guest){ cb(); return; }
  acctNote(u);   /* ★ v1.4.13 記住這台用過創藝工坊的帳號(🔀 轉移作品選對象用) */
  rosterLoad();
  var ref = cloudRef(uid);
  if(!ref){ cb(); return; }
  var done = false, wt = setTimeout(function(){ if(done) return; done = true; toast('📶 雲端還沒回應,先用這台的進度,連上後會自動合併'); cb(); }, 8000);
  ref.get().then(function(doc){
    if(A.uid !== uid || !A.save){ return; }
    /* ★ v1.4.10(2026-12-07・老師「創藝工坊全修」)第 3 項:網路慢、雲端存檔超過 8 秒才到 ⇒ 原本直接丟掉(村子 0 星、工坊被鎖、重玩重複領積分)。
       改成晚到的照樣合併(沿用 merge 取大),再重畫村子;正在闖關/畫畫/看視窗時不打斷,只提示一聲,回村子時自然會用合併後的進度。 */
    if(done){
      if(doc.exists) A.save = merge(A.save, norm(doc.data(), uid), uid);
      if(isDirty() || A.led.length) saveNow();
      if(A.on && A.screen === 'hub' && $('art-root') && !$('art-lv') && !$('art-cv') && !$('art-modal') && !$('art-tut') && !A.arrange) paintHub();
      toast('☁ 雲端進度到了,已經合併好');
      return;
    }
    done = true; clearTimeout(wt);
    if(doc.exists) A.save = merge(A.save, norm(doc.data(), uid), uid);
    if(isDirty() || A.led.length) saveNow();   /* 上次沒送到的補送(含帳本) */
    cb();
  })['catch'](function(){ if(done) return; done = true; clearTimeout(wt); cb(); });
}

/* 帳號切換(小遊戲本體 onUser 呼叫):先把舊的人本機落地,已同步的快取刪掉,再換人重讀 */
function onUser(u){
  if(!A.on) return;
  var newUid = u ? u.uid : 'guest';
  if(newUid === A.uid) return;
  try{ if(A.save && A.uid){ var old = localLoad(A.uid); if(old && old.synced && !A.guest) lsDel(localKey(A.uid)); } }catch(e){}
  try{ if(A.cv && A.cv.close) A.cv.close(true); }catch(e){}
  try{ lvClose(true); }catch(e){}
  modalClose();
  MQ.length = 0;   /* ★ v1.4.10(2026-12-07・老師「創藝工坊全修」)第 9 項:換學生 ⇒ 排隊中的視窗(前一位的過關/交件成功)清掉,不跳給下一位 */
  A.save = null;
  var _st = accessCheck(u); if(_st !== 'ok'){ gate(_st); return; }   /* ★ v1.0.2 */
  A.evs = []; A.wish3 = null; A.wishMy = null; A.gm = null; A.dl = null; A.dlKey = '';
  loadFor(u, function(){ paintHub(); toast(u ? ('🎨 歡迎 ' + uName(u)) : '目前是訪客:進度只存在這台平板'); afterEnter(); if(u) setTimeout(idbSweep, 4000); });   /* ★ v1.4.10(2026-12-07・老師「創藝工坊全修」)第 2 項:登入確定後才清別人的舊草稿 */
}

/* ══ 樣式 ══ */
var CSS = [
'#art-root{position:fixed;inset:0;z-index:9000;overflow:hidden;background:#1d1828;color:#2b2335;font-family:"M PLUS Rounded 1c","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}',
'#art-root,#art-modal,#art-tut,#art-cv{--line:#3a2f45;--paper:#fff9ef;--accent:#ff7a59;--yellow:#ffd93b}',
'#art-modal .abtn,#art-tut .abtn{border:.45vmin solid #3a2f45;border-radius:2.2vmin;padding:1vmin 2.2vmin;font-weight:900;font-size:2.5vmin;font-size:max(13px,2.5vmin);background:#fff;box-shadow:0 .5vmin 0 rgba(0,0,0,.3);cursor:pointer;color:#2b2335;font-family:inherit}#art-modal .abtn.go,#art-tut .abtn.go{background:#ffd93b}#art-modal .abtn.ghost,#art-tut .abtn.ghost{background:#efe9f3}#art-modal .abtn:disabled{opacity:.45}',   /* ★ v1.4.10(2026-12-07・老師「創藝工坊全修」)第 11 項:視窗按鈕字級下限 max(13px,…),手機直拿才會用到 */
'#art-modal,#art-tut{font-family:"M PLUS Rounded 1c","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif}',
'#art-root *{box-sizing:border-box}',
'html.art-mode #toast{z-index:9900 !important;font-size:max(17px,2.6vmin)}html.art-mode #loading{z-index:9800 !important}html.art-mode #page-home,html.art-mode #topbar{display:none !important}',
'#art-root .vil{position:absolute;inset:0}',
/* ★ v1.1.4 藝術村地圖首頁(三平台:contain 等比,兩側模糊補邊;入口標籤字級隨地圖寬) */
'#art-root .vmap{background:#2b2335 center/cover no-repeat}#art-root .vmap::before{content:"";position:absolute;inset:0;backdrop-filter:blur(14px) brightness(.55);-webkit-backdrop-filter:blur(14px) brightness(.55)}',
'#art-root .vmw{position:absolute;left:50%;top:50%;width:min(100vw,177.68vh);height:min(56.28vw,100vh);transform:translate(-50%,-50%);container-type:inline-size}',
'#art-root .vmw img{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;-webkit-user-drag:none}#art-root .vmw .mg{filter:grayscale(1) brightness(.92)}#art-root .vmw .mc{transition:opacity 1.6s ease}',
'#art-root .spot{position:absolute;transform:translate(-50%,-50%);border:.3vmin solid #fff;border-radius:3vmin;background:rgba(43,35,53,.82);color:#fff;font-weight:900;font-size:clamp(13px,1.45cqw,26px);padding:.35em .7em;display:flex;align-items:center;gap:.3em;white-space:nowrap;box-shadow:0 .5vmin 1.2vmin rgba(0,0,0,.4);cursor:pointer;touch-action:manipulation;font-family:inherit}',
'#art-root .spot:active{transform:translate(-50%,-50%) scale(.94)}#art-root .spot.lk{background:rgba(90,90,90,.8)}#art-root .spot.hot{background:linear-gradient(135deg,#ff7aa8,#8a5cf0)}',
'#art-root .vmap~.ghostm{left:62%;top:44%}',   /* 地圖模式:褪色魔飄在噴泉右邊,不擋工坊 */
'#art-root .vmap.nolb .spot .lb{display:none}#art-root .vmap.nolb .spot{font-size:clamp(18px,2.2cqw,34px);padding:.25em .4em}',
'@media (orientation:landscape) and (max-height:520px){#art-root .spot{font-size:clamp(12px,1.9cqw,20px)}}',
'#art-root .vil svg{width:100%;height:100%;display:block}',
/* ★ v1.1.0 第 8 項:黑白底圖+彩色圖疊上去,用透明度淡入(不再整張 SVG 套灰階濾鏡,舊平板不卡) */
'#art-root .vil .vg,#art-root .vil .vc{position:absolute;inset:0}#art-root .vil .vc{transition:opacity 1.6s ease;will-change:opacity}',
'.art-flash{transform-box:fill-box;transform-origin:center;animation:artFlash 1.1s ease-out 3;pointer-events:none}@keyframes artFlash{0%{transform:scale(.4);opacity:1}100%{transform:scale(2.4);opacity:0}}',
/* ★ v1.1.0 第 9 項:拖曳到可放的位置亮框 */
'#art-root [data-wi].drop{stroke:#ff7a59 !important;stroke-width:7px !important}#art-root [data-bowl].drop,#art-root [data-spot].drop,#art-root [data-mt].drop{box-shadow:0 0 0 .7vmin #ff7a59,0 0 3vmin #ffd93b !important}',
/* ★ v1.1.0 第 10/11/12 項 */
'.art-opt.fade{opacity:.22;pointer-events:none;filter:grayscale(1)}',
'.st-a{display:inline-block;opacity:.15;transform:scale(.3);animation:artStar .5s cubic-bezier(.3,1.7,.5,1) forwards}@keyframes artStar{to{opacity:1;transform:scale(1)}}',
'.res-pop{display:inline-block;animation:artPop .7s cubic-bezier(.3,1.7,.5,1) both}@keyframes artPop{0%{transform:translateY(1.6vmin) scale(.5);opacity:0}100%{transform:none;opacity:1}}',
'#art-root,#art-modal,#art-tut{-webkit-tap-highlight-color:transparent}',
'#art-modal .abtn:active,#art-tut .abtn:active,.art-opt:active,#art-root .achip.btn:active,#art-cv .cvb:active,#art-cv .mini:active,#art-cv .abtn:active,#art-modal .mini:active{transform:translateY(.3vmin) scale(.97);box-shadow:0 .15vmin 0 rgba(0,0,0,.3)}',
'#art-root .achip.ev{background:#ffe9a8;cursor:pointer}#art-root .achip.ev.hot{background:#ffc2c2;animation:artBeat 1s ease-in-out infinite}@keyframes artBeat{50%{transform:scale(1.05)}}',
'#art-root .arr-bar{position:absolute;left:50%;bottom:12vmin;transform:translateX(-50%);z-index:6;background:#fff9ef;border:.45vmin solid var(--line);border-radius:2.4vmin;padding:1vmin 1.6vmin;display:flex;gap:1.4vmin;align-items:center;font-weight:900;font-size:2.4vmin;box-shadow:0 .6vmin 0 rgba(0,0,0,.3)}',
'#art-root.lite .ghostm,#art-root.lite .achip.ev.hot{animation:none}#art-root.lite .vil .vc{will-change:auto}',   /* ★ v1.1.1 省電:村子不跑常駐動畫 */
'#art-root.arrange{touch-action:none}#art-root.arrange .deco{cursor:grab}#art-root.arrange .deco text{filter:drop-shadow(0 0 6px #ffd93b)}',
'.art-mt{display:flex;align-items:center;gap:1vmin;background:#fff;border:.4vmin solid var(--line);border-radius:1.8vmin;padding:.8vmin 1.2vmin;min-height:7vmin;font-weight:800;font-size:2.3vmin}.art-mt .slot{flex:none;min-width:16vmin;min-height:5.4vmin;border:.45vmin dashed #ff7a59;border-radius:1.4vmin;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.5)}',
'#art-modal .wwall{display:grid;grid-template-columns:repeat(auto-fill,minmax(max(84px,17vmin),1fr));gap:8px;margin:1vmin 0}#art-modal .wit{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;background:#fff;border:3px solid #d9d0e2;border-radius:12px;padding:6px;font:inherit;font-size:max(13px,2vmin);font-weight:800;line-height:1.25;color:#2b2335;cursor:pointer;min-width:0;word-break:break-all}#art-modal .wit.on{border-color:#ff7a59;background:#fff3d6}#art-modal .wit.on:after{content:"✔";position:absolute;right:4px;top:4px;width:26px;height:26px;border-radius:50%;background:#ff7a59;color:#fff;font-size:17px;line-height:26px;text-align:center}#art-modal .wit:disabled{opacity:.5}#art-modal .wpic{width:100%;aspect-ratio:1;object-fit:contain;border-radius:8px;background-color:#f6f2f8;background-repeat:no-repeat}#art-modal .wbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:1vmin 0}#art-modal .wbar select,#art-modal .wbar input[type=text],#art-modal .wbar button,#art-modal .wrow button{min-height:44px;font-size:max(16px,2.2vmin)}#art-modal .wbar button,#art-modal .wrow button{min-width:44px}#art-modal .wbar input{flex:1;min-width:110px}#art-modal .wrow{display:flex;align-items:center;gap:10px;background:#fff;border:2px solid #d9d0e2;border-radius:12px;padding:8px;margin:6px 0;flex-wrap:wrap}#art-modal .wrow .wpic{width:64px;height:64px;flex:none}#art-modal .wrow .nm{flex:1;min-width:120px}#art-modal .wrow .ct{font-size:max(20px,3.4vmin);font-weight:900;white-space:nowrap}#art-modal .wst{position:sticky;top:-2.6vmin;z-index:2;background:var(--paper);padding:6px 0}',
'#art-modal .wall{display:grid;grid-template-columns:repeat(auto-fill,minmax(26vmin,1fr));gap:1.4vmin;margin-top:1vmin}#art-modal .wcard{background:#fff;border:.35vmin solid var(--line);border-radius:1.6vmin;padding:.8vmin;font-size:2vmin}#art-modal .wcard img{width:100%;aspect-ratio:4/3;object-fit:contain;background:#fff;border-radius:1vmin;display:block}',
'#art-modal .tabs{display:flex;gap:1vmin;margin:0 0 1.2vmin;flex-wrap:wrap}#art-modal select,#art-modal input[type=text]{box-sizing:border-box;font-size:2.4vmin;padding:.6vmin 1vmin;border:.35vmin solid #3a2f45;border-radius:1.2vmin;font-family:inherit;max-width:100%}',
'#art-modal .mini{border:.3vmin solid #3a2f45;border-radius:1vmin;background:#fff;font-size:2vmin;font-weight:900;padding:.4vmin .9vmin;cursor:pointer;font-family:inherit;color:#2b2335}#art-modal .mini.on{background:#ffd93b}',
'#art-modal .card8{display:grid;grid-template-columns:repeat(4,1fr);gap:1.2vmin}#art-modal .mcard{background:linear-gradient(160deg,#fff6d8,#ffe2ef);border:.4vmin solid var(--line);border-radius:1.8vmin;padding:1vmin;text-align:center;font-size:2vmin;font-weight:800}#art-modal .mcard.off{background:#e9e4ee;color:#9a90a6}#art-modal .mcard .e{font-size:5.4vmin;line-height:1.2}',
'#art-root .hud{position:absolute;left:1.6vmin;right:1.6vmin;top:1.6vmin;display:flex;gap:1.2vmin;align-items:center;z-index:5;flex-wrap:wrap}',
'#art-root .achip{background:#fff;border:.4vmin solid var(--line);border-radius:3vmin;padding:.6vmin 1.6vmin;font-weight:900;font-size:2.4vmin;display:flex;gap:.8vmin;align-items:center;box-shadow:0 .5vmin 0 rgba(0,0,0,.25);white-space:nowrap}',
'#art-root .achip.btn{cursor:pointer}',
'#art-root .restore{flex:1;min-width:30vmin;max-width:60vmin}',
'#art-root .bar{flex:1;height:2.2vmin;border-radius:2vmin;background:#e6e1ea;overflow:hidden;border:.3vmin solid var(--line)}',
'#art-root .bar i{display:block;height:100%;background:linear-gradient(90deg,#ff5d5d,#ffa53b,#ffd93b,#4fcf7a,#4aa3ff,#a36bff);transition:width 1s}',
'#art-root .sp{flex:1}',
'#art-root .dock{position:absolute;right:1.6vmin;bottom:1.6vmin;display:flex;gap:1.2vmin;z-index:5}',
'#art-root .dock button,#art-root .abtn{border:.45vmin solid var(--line);border-radius:2.2vmin;padding:1vmin 2.2vmin;font-weight:900;font-size:2.5vmin;background:#fff;box-shadow:0 .5vmin 0 rgba(0,0,0,.3);cursor:pointer;color:#2b2335;font-family:inherit}',
'#art-root .abtn.go,#art-root .dock button.go{background:var(--yellow)}',
'#art-root .abtn.ghost{background:#efe9f3}',
'#art-root .abtn:disabled{opacity:.45;cursor:default}',
'#art-root .abtn:active,#art-root .dock button:active{transform:translateY(.3vmin);box-shadow:0 .2vmin 0 rgba(0,0,0,.3)}',
'#art-root .bld{cursor:pointer}',
'#art-root .bld:hover .wall{filter:brightness(1.06)}',
'#art-root .ghostm{position:absolute;left:50%;margin-left:-6.5vmin;top:13%;width:13vmin;height:15vmin;border-radius:50% 50% 30% 30%;background:radial-gradient(circle at 35% 35%,#7a7a86,#3d3d48);box-shadow:0 0 4vmin #222;transition:opacity 1s,transform 1s;animation:artFloat 3s ease-in-out infinite;pointer-events:none}',
'#art-root .ghostm::before,#art-root .ghostm::after{content:"";position:absolute;top:38%;width:2vmin;height:2.6vmin;border-radius:50%;background:#fff}',
'#art-root .ghostm::before{left:28%}#art-root .ghostm::after{right:28%}',
'@keyframes artFloat{50%{transform:translateY(-1.6vmin)}}',
/* 對話框/模態 */
'#art-modal{position:fixed;inset:0;z-index:9500;display:flex;align-items:safe center;justify-content:center;background:rgba(20,14,30,.6);padding:2vmin}',
'#art-modal .acard{background:var(--paper);border:.6vmin solid var(--line);border-radius:3vmin;box-shadow:0 1.2vmin 0 rgba(0,0,0,.3);padding:2.6vmin 3vmin;width:min(92vw,110vmin);max-height:min(92dvh,92vh);overflow-y:auto;font-size:2.6vmin;font-size:max(13px,2.6vmin);line-height:1.55;color:#2b2335}',   /* ★ v1.4.10(2026-12-07・老師「創藝工坊全修」)第 11 項:手機直拿字級下限(iPad 2.6vmin≥20px 不受影響) */
'#art-modal h3{font-size:3.4vmin;font-size:max(16px,3.4vmin);margin:0 0 1.4vmin}',   /* ★ v1.4.10 第 11 項 */
'#art-modal .btns{display:flex;gap:1.4vmin;justify-content:center;margin-top:2vmin;flex-wrap:wrap}',
'#art-root .lvcard,#art-modal .lvcard{display:flex;align-items:center;gap:1.6vmin;background:#fff;border:.4vmin solid var(--line);border-radius:2vmin;padding:1.2vmin 1.6vmin;margin:1vmin 0}',
'#art-modal .lvcard .nm{flex:1;font-weight:900}',
'#art-modal .lvcard .st{color:#f5a623;font-size:2.8vmin;letter-spacing:.2vmin}',
'#art-modal .lvcard .asub{font-size:2vmin;color:#6b6178;font-weight:700}',
'#art-modal .cost{font-size:2.1vmin;color:#6b6178}',
'#art-modal .acard .ok{color:#1f9d55}#art-modal .acard .bad{color:#c0392b}',
'#art-modal .scard{background:#fff;border:.35vmin solid var(--line);border-radius:2vmin;padding:1vmin 1.6vmin;margin:.8vmin 0;font-size:2.4vmin}',
/* 教學 */
'#art-tut{position:fixed;inset:0;z-index:9600;pointer-events:auto}',
'#art-tut .spot{position:fixed;border-radius:2.4vmin;box-shadow:0 0 0 200vmax rgba(20,14,30,.62);outline:.6vmin dashed #fff;outline-offset:.6vmin;animation:artPulse 1.4s ease-in-out infinite;pointer-events:none;transition:all .35s}',
'#art-tut .dim{position:fixed;inset:0;background:rgba(20,14,30,.62)}',
'@keyframes artPulse{50%{outline-color:#ffd93b}}',
'#art-tut .dlg{position:fixed;left:3vmin;right:3vmin;display:flex;align-items:flex-end;gap:2vmin}',
'#art-tut .dlg.bottom{bottom:3vmin}#art-tut .dlg.top{top:3vmin}',
'#art-tut .sprite{flex:none;width:16vmin;height:19vmin;position:relative}',
'#art-tut .bubble{flex:1;background:var(--paper);border:.6vmin solid var(--line);border-radius:3vmin;padding:2.2vmin 3vmin 1.8vmin;box-shadow:0 1vmin 0 rgba(0,0,0,.3);position:relative;font-size:2.9vmin;line-height:1.55;font-weight:700;color:#2b2335}',
'#art-tut .bubble b{color:#d9433b}',
'#art-tut .who{position:absolute;top:-2.6vmin;left:3vmin;background:var(--accent);color:#fff;border:.45vmin solid var(--line);border-radius:2vmin;padding:.2vmin 1.8vmin;font-weight:900;font-size:2.1vmin}',
'#art-tut .foot{display:flex;gap:1.4vmin;align-items:center;margin-top:1.2vmin}',
'#art-tut .foot .dots{flex:1;display:flex;gap:.8vmin}',
'#art-tut .foot .dots i{width:1.4vmin;height:1.4vmin;border-radius:50%;background:#d8cfe0}',
'#art-tut .foot .dots i.on{background:var(--accent);width:3.4vmin;border-radius:1vmin}',
'#art-root .sprite-pen,#art-tut .sprite-pen{position:absolute;inset:0}',
/* 精緻風 */
'#art-root.premium .achip,#art-modal.premium .acard,#art-tut.premium .bubble{background:#14213d;color:#f4e9c8;border-color:#c9a227}',
'#art-modal.premium .lvcard,#art-modal.premium .scard{background:#1d2c4f;color:#f4e9c8;border-color:#c9a227}',
'#art-tut.premium .bubble b{color:#ffd166}',
/* 關卡畫面 */
'#art-lv{position:absolute;inset:0;z-index:20;background:linear-gradient(160deg,#fff3dc,#ffe6f0);display:flex;flex-direction:column}',
'#art-lv .top{display:flex;align-items:center;gap:1.4vmin;padding:1.4vmin 1.8vmin;background:#fff;border-bottom:.45vmin solid var(--line)}',
'#art-lv .top .tt{flex:1;font-weight:900;font-size:3vmin}',
'#art-lv .body{flex:1;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:1.6vmin}',
'#art-lv .foot{display:flex;align-items:center;gap:1.6vmin;padding:1.4vmin 1.8vmin;background:#fff;border-top:.45vmin solid var(--line)}',
'#art-lv .foot .ask{flex:1;font-weight:900;font-size:2.7vmin}',
'#art-lv .prog{font-weight:900;font-size:2.4vmin;color:#6b6178}',
'.art-tile{border:.45vmin solid var(--line);border-radius:1.6vmin;box-shadow:0 .5vmin 0 rgba(0,0,0,.25);cursor:grab;touch-action:none;display:flex;align-items:center;justify-content:center;font-weight:900}',
'.art-tile.drop{outline:.6vmin dashed #ff7a59;outline-offset:.4vmin}',
'.art-drag{position:fixed;z-index:9999;pointer-events:none;opacity:.92;transform:translate(-50%,-50%) scale(1.08)}',
'.art-label{background:#fff;border:.4vmin solid var(--line);border-radius:2vmin;padding:.6vmin 1.6vmin;font-weight:900;font-size:2.4vmin;cursor:grab;touch-action:none;white-space:nowrap;box-shadow:0 .4vmin 0 rgba(0,0,0,.25)}',
'.art-opt{border:.5vmin solid var(--line);border-radius:2vmin;background:#fff;cursor:pointer;padding:1vmin;box-shadow:0 .6vmin 0 rgba(0,0,0,.25);font-weight:900;font-size:2.6vmin;font-family:inherit;color:#2b2335}',
'.art-opt.right{background:#c9f7d6;border-color:#1f9d55}.art-opt.wrong{background:#ffd6d6;border-color:#c0392b}',
'.art-frame{position:relative;background:linear-gradient(#cfe9ff 0 40%,#bfe6a8 40% 100%);border:.6vmin solid var(--line);border-radius:1.4vmin;overflow:hidden;touch-action:none}',
'.art-frame .g{position:absolute;background:rgba(255,255,255,.75)}',
'.art-obj{position:absolute;transform:translate(-50%,-50%);cursor:grab;touch-action:none;line-height:1;filter:drop-shadow(0 .4vmin .3vmin rgba(0,0,0,.3))}',
/* 手機橫向(矮螢幕):整體字放大(鐵律〇之二) */
'@media (orientation:landscape) and (max-height:520px){#art-modal .abtn,#art-tut .abtn{font-size:3.4vmin}#art-modal .asub,#art-modal .cost,#art-modal .acard [style*="font-size:2"]{font-size:3vmin !important}#art-modal .acard [style*="minmax(24vmin"]{grid-template-columns:repeat(auto-fill,minmax(38vmin,1fr)) !important}#art-modal .lvcard .st{font-size:3.6vmin}#art-root .achip{font-size:3.4vmin}#art-root .dock button,#art-root .abtn{font-size:3.6vmin}#art-modal .acard{font-size:3.6vmin}#art-modal h3{font-size:4.4vmin}#art-tut .bubble{font-size:3.8vmin}#art-lv .top .tt,#art-lv .foot .ask{font-size:3.8vmin}.art-opt{font-size:3.6vmin}.art-label{font-size:3.4vmin}#art-tut .sprite{width:12vmin;height:14vmin}}',
/* ★ v1.1.3(檢查報告第 10 項):無 Home 鍵 iPad/手機的安全區 — 下緣按鈕離開 Home 手勢條、左右按鈕避開瀏海圓角(沒有安全區的機器 env() = 0,位置不變) */
'#art-root .dock{right:calc(1.6vmin + env(safe-area-inset-right));bottom:calc(1.6vmin + env(safe-area-inset-bottom))}#art-root .lchips{left:calc(1.6vmin + env(safe-area-inset-left)) !important;bottom:calc(1.6vmin + env(safe-area-inset-bottom)) !important}#art-root .hud{left:calc(1.6vmin + env(safe-area-inset-left));right:calc(1.6vmin + env(safe-area-inset-right));top:calc(1.6vmin + env(safe-area-inset-top))}',
'#art-lv .top{padding-left:calc(1.8vmin + env(safe-area-inset-left));padding-right:calc(1.8vmin + env(safe-area-inset-right));padding-top:calc(1.4vmin + env(safe-area-inset-top))}#art-lv .foot{padding-left:calc(1.8vmin + env(safe-area-inset-left));padding-right:calc(1.8vmin + env(safe-area-inset-right));padding-bottom:calc(1.4vmin + env(safe-area-inset-bottom))}',
/* ★ v1.1.0 新畫面的手機橫向版(放最後,鐵律〇之二) */
'@media (orientation:landscape) and (max-height:520px){#art-modal .scard{font-size:3.1vmin}#art-modal .wall{grid-template-columns:repeat(auto-fill,minmax(36vmin,1fr))}#art-modal .wcard{font-size:2.8vmin}#art-modal .mini{font-size:2.9vmin}#art-modal select,#art-modal input[type=text]{font-size:3.4vmin}#art-modal .mcard{font-size:2.8vmin}#art-root .arr-bar{font-size:3.4vmin;bottom:14vmin}.art-mt{font-size:3.2vmin}.art-mt .slot{min-width:22vmin}#art-root .dock{gap:.8vmin}#art-root .dock button{padding:.8vmin 1.4vmin}}',
/* ★ v1.1.7(老師「手機版地圖下方資訊和入口重疊」)— dock 按鈕一律不換行;手機橫放 dock 改成右側直排(讓出地圖高度,mapFit 會把地圖放在左右之間);
   直式窄螢幕 dock 鋪滿底部、按鈕平分寬度。放最後(鐵律〇之二)。 */
'#art-root .dock button{white-space:nowrap}',
'@media (orientation:landscape) and (max-height:520px){#art-root .dock{flex-direction:column;align-items:stretch;gap:5px;max-height:calc(100% - 12vmin)}#art-root .dock button{font-size:13px;padding:5px 8px;border-width:2px;border-radius:10px;flex:0 1 auto;min-height:0;text-align:left}}',
'@media (orientation:portrait){#art-root .dock{left:calc(1.6vmin + env(safe-area-inset-left));gap:.8vmin}#art-root .dock button{flex:1 1 0;min-width:0;font-size:clamp(12px,2vmin,20px);padding:1vmin 2px;overflow:hidden;text-overflow:clip}}',
'@media (orientation:portrait) and (max-width:520px){#art-root .dock{gap:3px}#art-root .dock button{font-size:11px;letter-spacing:-.5px;padding:7px 1px;border-width:2px;border-radius:9px}}'
].join('\n');
function injectCss(){ if($('art-css')) return; var s = document.createElement('style'); s.id = 'art-css'; s.textContent = CSS; document.head.appendChild(s); }

/* ══ 模態視窗(遊戲內,不用瀏覽器 alert/confirm) ══ */
function modal(html, btns, opt){
  modalClose();
  var m = document.createElement('div'), i, b, row;
  m.id = 'art-modal'; if(A.style === 'p') m.className = 'premium'; if(opt && opt.cls) m.className += ' ' + opt.cls;
  m.innerHTML = '<div class="acard">' + html + '<div class="btns"></div></div>';
  row = m.querySelector('.btns');
  btns = btns || [{ t: '好' }];
  for(i = 0; i < btns.length; i++){ (function(bd){
    b = document.createElement('button'); b.className = 'abtn ' + (bd.cls || 'go'); b.innerHTML = bd.t; b.disabled = !!bd.dis;
    b.onclick = function(ev){ ev.stopPropagation(); sfx('sfx-tap', 0.3); if(!bd.keep) modalClose(); if(bd.cb) bd.cb(); if(!bd.keep) modalNext(); };
    row.appendChild(b);
  })(btns[i]); }
  if(opt && opt.onOpen) opt.onOpen(m);
  /* ★ v1.627.0(2026-12-10・老師「點外面就關」)點視窗外面(半透明背景)⇒ 只找「安全」的鈕(取消/關閉/好/返回/回村子…)點一下;
     找不到安全鈕(只有「交出去」「丟掉」這類)就什麼都不做,絕不替學生按會改資料的鈕(同 Esc 規則) */
  m.addEventListener('click', function(ev){ if(ev.target !== m || now() - (m._at || 0) < 400) return; var bs = m.querySelectorAll('.btns button'), i, t;
    for(i = 0; i < bs.length; i++){ t = (bs[i].textContent || '').replace(/\s+/g, ' ').trim(); if(!bs[i].disabled && /^(取消|關閉|好|返回|回村子|回工作室|看懂了|我懂了|知道了|好的|✖ 關閉|✖|關掉)$/.test(t)){ A.modalAt = 0; bs[i].click(); return; } } });
  m._at = now();
  document.body.appendChild(m);
  A.modalAt = now();
  if(A.lv && !A.lv.done && !A.lv.mAt) A.lv.mAt = now();
  return m;
}
/* ★ v1.1.0 第 12 項:防連點 — 同一顆按鈕 0.35 秒內只算一次;視窗剛跳出 0.25 秒內點到的(上一下點擊的餘波)不算 */
document.addEventListener('click', function(e){
  if(!A.on) return;
  var t = e.target, b = null, inArt = false, k;
  while(t && t !== document){ if(!b && t.tagName && (t.tagName === 'BUTTON' || (t.className && typeof t.className === 'string' && /\b(achip btn|art-opt|lvcard)\b/.test(t.className)))) b = t;
    if(t.id === 'art-root' || t.id === 'art-modal' || t.id === 'art-tut') inArt = true; t = t.parentNode; }
  if(!b || !inArt) return;
  k = now();
  if((b._artT && k - b._artT < 350) || (A.modalAt && k - A.modalAt < 250 && $('art-modal') && $('art-modal').contains(b))){ e.stopPropagation(); e.preventDefault(); return; }
  b._artT = k;
}, true);
function modalClose(){ var m = $('art-modal'); if(m && m.parentNode) m.parentNode.removeChild(m); if(A.lv && A.lv.mAt){ A.lv.pz = (A.lv.pz || 0) + now() - A.lv.mAt; A.lv.mAt = 0; } }   /* ★ v1.2.0 看視窗的時間不算答題時間 */
/* ★ 夜間監督 sup/art-20261208(老師 12-08 七大重點第 3 項「視窗關閉後回到哪裡」、檢查清單「Esc 也要有作用」):
   創藝工坊的 #art-modal 以前按 Esc 沒反應。現在按 Esc ⇒ 只找「安全」的鈕(取消/關閉/好/返回/回村子/看懂了/我懂了/知道了)點一下;
   找不到安全鈕(例如只有「交出去」「丟掉」)就什麼都不做,絕不替學生按會改資料的鈕。 */
document.addEventListener('keydown', function(e){
  if(!A.on || (e.key !== 'Escape' && e.code !== 'Escape')) return;
  var m = $('art-modal'); if(!m) return;
  var bs = m.querySelectorAll('.btns button'), i, t;
  for(i = 0; i < bs.length; i++){ t = (bs[i].textContent || '').replace(/\s+/g, ''); if(!bs[i].disabled && /^(取消|關閉|好|返回|回村子|看懂了|我懂了|知道了)$/.test(t)){ e.preventDefault(); e.stopPropagation(); A.modalAt = 0; bs[i].click(); return; } }
}, true);
/* ★ v1.1.3(檢查報告第 9 項):背景跑完才跳的視窗(雲端找回、交件成功、過關結算)不可蓋掉學生正在看的視窗 ⇒ 有視窗開著就排隊,關掉後再出來 */
var MQ = [];
function modalLater(html, btns, opt){ if($('art-modal') || $('art-tut')){ MQ.push([html, btns, opt]); return null; } return modal(html, btns, opt); }
function modalNext(){ setTimeout(function(){ if(!MQ.length || $('art-modal') || $('art-tut') || !A.on) return; var q = MQ.shift(); modal(q[0], q[1], q[2]); }, 0); }
function confirmBox(msg, cb){ modal('<p>' + msg + '</p>', [{ t: '取消', cls: 'ghost', cb: function(){ cb(false); } }, { t: '確定', cb: function(){ cb(true); } }]); }
/* ★ v1.620.0(2026-12-10・老師「作品在還沒命名存檔前,新增『草稿』功能:按右上角存檔或系統自動存檔,都會先在作品集保留此作品草稿,直到玩家命名存檔後就會從草稿轉正式作品」→「創藝工坊也要」)
   自由創作的新畫布一打開就是一件「草稿」作品(作品編號立刻給,名字空白);自動存檔、💾 儲存(選「先存成草稿」)都直接存成這件作品,出現在畫室作品集,跟正式作品一樣上雲同步。
   取名字(💾 儲存、← 離開時,或作品集的 ✏️)= 轉正式作品(同一件,不會多一份)。草稿不能投稿、不能交作業、不算每日挑戰。舊作品都有名字,不受影響。 */
function isDraftW(w){ return !!w && !String(w.title || '').trim(); }
function wBorn(w){ var m = /^w([0-9a-z]+)$/.exec(String((w && w.id) || '')), t = m ? parseInt(m[1], 36) : 0; return (t > 1.5e12 && t < 4e12) ? t : (+(w && w.t) || now()); }
function draftNm(w){ var d = new Date(wBorn(w)); function z(n){ return (n < 10 ? '0' : '') + n; } return '草稿 ' + (d.getMonth() + 1) + '/' + d.getDate() + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); }
function artNameAsk(cur, o){   /* o: { okT, draftT(可省略), onOk(v), onDraft(), onCancel() } */
  var h = '<h3>✏️ 幫作品取名字</h3><p style="font-size:2.2vmin;font-size:max(12px,2.2vmin)">取了名字就是正式作品(最多 16 個字)。' + (o.draftT ? '還沒想好也可以先存成草稿,之後在畫室按 ✏️ 再取名。' : '') + '</p>'
    + '<input type="text" id="art-nm" maxlength="16" value="' + esc(cur || '') + '" placeholder="例如:夏天的海邊" style="width:100%;box-sizing:border-box;font-size:2.8vmin;font-size:max(16px,2.8vmin);padding:1vmin;border-radius:1vmin;border:.3vmin solid #3a2f45"><div id="art-nmm" style="min-height:2.6vmin;color:#c0392b;font-size:2vmin;font-size:max(12px,2vmin);font-weight:900"></div>';
  var bs = [{ t: '取消', cls: 'ghost', cb: function(){ if(o.onCancel) o.onCancel(); } }];
  if(o.draftT) bs.push({ t: o.draftT, cls: 'ghost', cb: function(){ if(o.onDraft) o.onDraft(); } });
  bs.push({ t: o.okT || '✅ 取好了', keep: true, cb: function(){ var ip = $('art-nm'), v = String((ip && ip.value) || '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    if(!v){ var mm = $('art-nmm'); if(mm) mm.textContent = '⚠ 先打一個名字'; return; } modalClose(); if(o.onOk) o.onOk(v.slice(0, 16)); modalNext(); } });
  modal(h, bs, { onOpen: function(){ setTimeout(function(){ var ip = $('art-nm'); if(ip){ try{ ip.focus(); ip.select(); }catch(e){} ip.onkeydown = function(ev){ if(ev.keyCode === 13){ var b2 = $('art-modal') && $('art-modal').querySelectorAll('.btns button'); if(b2 && b2.length) b2[b2.length - 1].click(); } }; } }, 80); } }); }
function wkRename(rec, cb){ if(!rec || rec.uid !== A.uid) return; var wasD = isDraftW(rec);
  artNameAsk(wasD ? '' : rec.title, { okT: wasD ? '✅ 取好了,變正式作品' : '✅ 改好了', onCancel: function(){ if(cb) cb(false); }, onOk: function(v){ rec.title = v; rec.t = now(); rec.stamp = fmtStamp(); idbPut(A.uid + '|' + rec.id, rec, function(ok){ toast(ok ? (wasD ? '✏️ 取好名字了,草稿變成正式作品「' + v + '」' : '✏️ 改好名字了') : '改名失敗,請再試一次'); if(ok) cloudWorkPut(rec); if(cb) cb(ok); }); } }); }

/* ══ 彩筆精靈(GPT 圖到位前的程式畫替身) ══ */
function spriteSvg(){
  return '<svg class="sprite-pen" viewBox="0 0 100 120"><defs><linearGradient id="artpg" x1="0" x2="1"><stop offset="0" stop-color="#ff5d5d"/><stop offset=".33" stop-color="#ffd93b"/><stop offset=".66" stop-color="#4fcf7a"/><stop offset="1" stop-color="#4aa3ff"/></linearGradient></defs>'
    + '<ellipse cx="50" cy="114" rx="26" ry="5" fill="rgba(0,0,0,.25)"/>'
    + '<rect x="30" y="22" width="40" height="70" rx="18" fill="url(#artpg)" stroke="#3a2f45" stroke-width="4"/>'
    + '<path d="M36 92 L50 112 L64 92 Z" fill="#ffe1b0" stroke="#3a2f45" stroke-width="4"/><path d="M46 106 L50 112 L54 106 Z" fill="#3a2f45"/>'
    + '<circle cx="42" cy="50" r="5" fill="#fff" stroke="#3a2f45" stroke-width="2"/><circle cx="58" cy="50" r="5" fill="#fff" stroke="#3a2f45" stroke-width="2"/><circle cx="43" cy="51" r="2.2" fill="#3a2f45"/><circle cx="59" cy="51" r="2.2" fill="#3a2f45"/>'
    + '<path d="M43 62 Q50 68 57 62" stroke="#3a2f45" stroke-width="3" fill="none" stroke-linecap="round"/>'
    + '<path d="M50 22 Q48 8 60 4" stroke="#3a2f45" stroke-width="3" fill="none"/><circle cx="62" cy="4" r="4" fill="#ffd93b" stroke="#3a2f45" stroke-width="2"/></svg>';
}

/* ══ 新手教學:分段、聚光燈自動避開(目標在下半部 ⇒ 對話框放上面) ══ */
function tutRun(key, done, force){
  var steps = D.TUT[key], i = 0, el;
  if(!steps || (!force && A.save && A.save.tut[key])){ if(done) done(); return; }
  el = document.createElement('div'); el.id = 'art-tut'; if(A.style === 'p') el.className = 'premium';
  document.body.appendChild(el);
  function finish(){ if(el.parentNode) el.parentNode.removeChild(el); if(A.save && !A.save.tut[key]){ A.save.tut[key] = 1; saveSoon(); } if(done) done(); modalNext(); }
  function show(){
    var st = steps[i], tgt = st.spot ? document.querySelector(st.spot) : null, r, h = '', dots = '', j, pos = 'bottom';
    for(j = 0; j < steps.length; j++) dots += '<i class="' + (j === i ? 'on' : '') + '"></i>';
    if(tgt){ r = tgt.getBoundingClientRect(); if(r.width > 0){ h += '<div class="spot" style="left:' + (r.left - 6) + 'px;top:' + (r.top - 6) + 'px;width:' + (r.width + 12) + 'px;height:' + (r.height + 12) + 'px"></div>'; if(r.top + r.height / 2 > window.innerHeight * 0.5) pos = 'top'; } else h += '<div class="dim"></div>'; }
    else h += '<div class="dim"></div>';
    h += '<div class="dlg ' + pos + '"><div class="sprite">' + spriteSvg() + '</div><div class="bubble"><span class="who">彩筆精靈</span>' + T(st)
      + '<div class="foot"><div class="dots">' + dots + '</div><button class="abtn ghost" data-k="skip" style="font-size:2vmin">跳過</button><button class="abtn go" data-k="next">' + (i === steps.length - 1 ? '開始!' : '下一步 ▶') + '</button></div></div></div>';
    el.innerHTML = h;
    el.querySelector('[data-k=next]').onclick = function(ev){ ev.stopPropagation(); sfx('sfx-tap', 0.3); i++; if(i >= steps.length) finish(); else show(); };
    el.querySelector('[data-k=skip]').onclick = function(ev){ ev.stopPropagation(); finish(); };
  }
  setTimeout(show, 60);
}

/* ══ 藝術村(大廳) ══ */
/* ★ v1.1.0 八座工坊:前排四座(原位置)+後排四座(縮小 0.55,畫在前排後面) */
var BPOS = { sketch: [230, 500, 1], color: [620, 465, 1], beauty: [1000, 490, 1], comp: [1370, 465, 1],
             media: [380, 200, 0.55], appre: [680, 200, 0.55], history: [980, 200, 0.55], masters: [1280, 200, 0.55] };
var DPOS = { sk2: [118, 405, 54, '🏮'], easel: [270, 800, 84], co2: [508, 400, 54, '✨'], fountain: [800, 790, 110], flower: [470, 815, 70], be2: [888, 425, 54, '✨'],
             statue: [1190, 760, 90], windmill: [1520, 300, 110], cm2: [1258, 400, 54, '✨'], mural: [820, 520, 96], kiln: [1330, 805, 84], gallery: [190, 265, 96],
             bench: [600, 820, 70], flag: [830, 300, 80], arch: [430, 690, 110], lamp: [1060, 820, 70], master: [1565, 600, 90], pond: [370, 868, 70] };
/* 黑白圖層用:把 #rrggbb 換成同亮度的灰 */
function grayHex(c){ if(!/^#[0-9a-f]{6}$/i.test(c)) return c; var r = parseInt(c.substr(1, 2), 16), g = parseInt(c.substr(3, 2), 16), b = parseInt(c.substr(5, 2), 16), l = Math.round(0.299 * r + 0.587 * g + 0.114 * b), x = ('0' + l.toString(16)).slice(-2); return '#' + x + x + x; }
function bldSvg(W, x, y, locked, stars, total, sc, gray){
  var c = gray ? grayHex(W.roof) : W.roof, h = '', G = gray ? grayHex : function(v){ return v; };
  h += '<g class="bld"' + (gray ? '' : ' id="art-b-' + W.id + '" data-ws="' + W.id + '"') + ' transform="translate(' + x + ',' + y + ') scale(' + (sc || 1) + ')"' + (locked ? ' opacity=".55"' : '') + '>';
  h += '<ellipse cx="0" cy="150" rx="150" ry="22" fill="rgba(0,0,0,.18)"/>';
  h += '<rect x="-120" y="0" width="240" height="150" rx="8" fill="' + G('#fff3dc') + '" stroke="#3a2f45" stroke-width="8"/>';
  h += '<path d="M-150 6 L0 -120 L150 6 Z" fill="' + c + '" stroke="#3a2f45" stroke-width="8" stroke-linejoin="round"/>';
  h += '<rect x="-30" y="70" width="60" height="80" rx="6" fill="' + G('#b07a4f') + '" stroke="#3a2f45" stroke-width="6"/>';
  h += '<rect x="-100" y="30" width="50" height="44" rx="6" fill="' + G('#cfe9ff') + '" stroke="#3a2f45" stroke-width="6"/><rect x="50" y="30" width="50" height="44" rx="6" fill="' + G('#cfe9ff') + '" stroke="#3a2f45" stroke-width="6"/>';
  h += '<text x="0" y="-30" font-size="72" text-anchor="middle" dominant-baseline="middle"' + (gray ? ' filter="url(#artgf)"' : '') + '>' + W.e + '</text>';
  h += '<g transform="translate(0,190)"><rect x="-130" y="-30" width="260" height="60" rx="30" fill="#fff" stroke="#3a2f45" stroke-width="6"/>'
     + '<text x="0" y="2" font-size="34" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="#2b2335">' + esc(W.n) + (locked ? ' 🔒' : '') + '</text></g>';
  h += '<g transform="translate(0,240)"><text x="0" y="0" font-size="30" font-weight="900" text-anchor="middle" fill="#fff" stroke="#3a2f45" stroke-width="7" paint-order="stroke">⭐ ' + stars + '/' + total + '</text></g>';
  h += '</g>';
  return h;
}
/* ★ v1.1.0 八座工坊擠得下:螢幕比較「方」(iPad 4:3)時,SVG 兩側會被裁掉 ⇒ 依可見寬度把建築往中間收、前排稍微縮小 */
function vk(){ var a = (window.innerWidth || 1600) / Math.max(1, window.innerHeight || 900); return clamp((900 * a - 140) / 1480, 0.6, 1); }
function mapX(x){ return Math.round(800 + (x - 800) * vk()); }
function decoPos(k){ var p = DPOS[k] || [800, 600, 80], o = A.save.pos[k]; return o ? [o[0], o[1], p[2], p[3]] : [mapX(p[0]), p[1], p[2], p[3]]; }
function villageSvg(gray){
  var h = '', i, W, k, p, b, tot, st, a, j, G = gray ? grayHex : function(v){ return v; }, sid = gray ? 'artskyg' : 'artskyc', ord = [];
  h += '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">';
  h += '<defs><linearGradient id="' + sid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + G('#9fd6ff') + '"/><stop offset="1" stop-color="' + G('#e8f6ff') + '"/></linearGradient>'
     + (gray ? '<filter id="artgf"><feColorMatrix type="saturate" values="0"/></filter>' : '') + '</defs>';
  h += '<rect width="1600" height="900" fill="url(#' + sid + ')"/>';
  h += '<circle cx="1450" cy="110" r="70" fill="' + G('#ffd93b') + '" stroke="' + G('#ffb703') + '" stroke-width="10"/>';
  h += '<g fill="#fff" opacity=".9"><ellipse cx="300" cy="120" rx="110" ry="36"/><ellipse cx="370" cy="100" rx="80" ry="40"/><ellipse cx="900" cy="90" rx="120" ry="34"/><ellipse cx="980" cy="70" rx="70" ry="36"/></g>';
  h += '<path d="M0 470 Q200 330 420 440 Q640 330 860 430 Q1100 320 1320 430 Q1480 360 1600 420 L1600 900 L0 900 Z" fill="' + G('#8fd38a') + '"/>';
  h += '<rect x="0" y="560" width="1600" height="340" fill="' + G('#bfe6a8') + '"/>';
  h += '<path d="M0 760 Q400 720 800 760 T1600 750 L1600 820 Q1200 800 800 830 T0 830 Z" fill="' + G('#e9d5a8') + '" stroke="' + G('#d2b880') + '" stroke-width="6"/>';
  /* 工坊:後排(小)先畫,前排後畫 */
  for(i = 0; i < D.WORKSHOPS.length; i++) ord.push(D.WORKSHOPS[i]);
  ord.sort(function(x, y){ return (BPOS[x.id] ? BPOS[x.id][1] : 0) - (BPOS[y.id] ? BPOS[y.id][1] : 0); });
  for(i = 0; i < ord.length; i++){ W = ord[i]; if(!BPOS[W.id]) continue; a = D.WS_LEVELS[W.id]; st = 0; for(j = 0; j < a.length; j++) st += (A.save.stars[a[j]] | 0);
    tot = a.length * 3; h += bldSvg(W, mapX(BPOS[W.id][0]), BPOS[W.id][1], !wsOpen(W), st, tot, BPOS[W.id][2] === 1 ? Math.min(1, Math.max(0.8, vk() + 0.08)) : BPOS[W.id][2], gray); }
  /* 已建造的裝飾(可拖曳擺位置,第 21 項)*/
  for(k in A.save.builds){ if(!A.save.builds.hasOwnProperty(k)) continue; b = buildDef(k); if(!b) continue; p = decoPos(k);
    h += '<g class="deco" ' + (gray ? 'data-dkg' : 'data-dk') + '="' + k + '" transform="translate(' + Math.round(p[0]) + ',' + Math.round(p[1]) + ')">'
       + (!gray && A.flash === k ? '<circle class="art-flash" r="' + Math.round(p[2] * 0.75) + '" fill="none" stroke="#ffd93b" stroke-width="10"/>' : '')
       + '<text x="0" y="0" font-size="' + p[2] + '" text-anchor="middle" dominant-baseline="middle"' + (gray ? ' filter="url(#artgf)"' : '') + '>' + (p[3] || b.e) + '</text></g>'; }
  h += '</svg>';
  return h;
}
/* ══ ★ v1.1.4 藝術村地圖首頁:GPT 圖(D.MAP.img)整張等比放進畫面(contain,兩側模糊補邊),入口=地圖上的標籤鈕(D.MAP.spots,% 座標)
   恢復度沿用:底圖黑白、上面疊彩色同一張圖,彩色層透明度 = 恢復度(與 SVG 村子同一個 #art-vc,建造後一樣淡入)。
   擺設裝飾(✋)時暫時切回 SVG 村子;地圖圖片載入失敗也自動退回 SVG。名稱標籤可在右上 🏷 隱藏(art_nolb)。 */
function mapOn(){ return !!(D.MAP && D.MAP.img && A.mapBad !== true && !A.arrange); }
function mapUrl(){ try{ if(window.mgPicUrl) return window.mgPicUrl(D.MAP.img); }catch(e){} return 'img/' + D.MAP.img; }
function mapHtml(op){
  var h = '', i, s, W, lk, u = mapUrl(), nolb = false;   /* ★ v1.4.0 老師「隱藏地圖名稱的功能刪除,以後都顯示名稱」 */
  h += '<div class="vil vmap' + (nolb ? ' nolb' : '') + '" id="art-vil" style="background-image:url(\'' + esc(u) + '\')"><div class="vmw">';
  h += '<img class="mg" src="' + esc(u) + '" alt="" onerror="window.ARTW&&window.ARTW._mapBad()"><img class="mc" id="art-vc" src="' + esc(u) + '" alt="" style="opacity:' + (op / 100).toFixed(3) + '">';
  for(i = 0; i < D.MAP.spots.length; i++){ s = D.MAP.spots[i]; lk = false;
    if(s.k === 'ws'){ W = wsDef(s.id); if(!W) continue; lk = !wsOpen(W); h += '<button class="spot' + (lk ? ' lk' : '') + '" data-ws="' + s.id + '" style="left:' + s.x + '%;top:' + s.y + '%">' + (lk ? '🔒' : W.e) + '<span class="lb">' + esc(W.n) + '</span></button>'; }
    else if(s.k === 'dsg' && dsgLocked()) h += '<button class="spot lk" data-k="dsg" style="left:' + s.x + '%;top:' + s.y + '%">🔒<span class="lb">' + esc(s.n) + '</span></button>';   /* ★ v1.1.8 還沒解鎖 */
    else h += '<button class="spot' + (s.k === 'dsg' ? ' hot' : '') + '" data-k="' + s.k + '" style="left:' + s.x + '%;top:' + s.y + '%">' + s.e + '<span class="lb">' + esc(s.n) + '</span></button>'; }
  return h + '</div></div>';
}
/* ★ v1.1.8(2026-11-09・老師「遊戲美術設計師改成有條件解鎖,至少要玩過所有關卡並且全部獲得至少 2 星」)判斷在 ART_DB.dsgUnlock(設計師工作室直接網址也用同一個) */
function dsgLocked(){ if(isGm() || !D.dsgUnlock || !A.save) return false; return !D.dsgUnlock(A.save.stars).open; }
function dsgLockPanel(){
  var o = D.dsgUnlock(A.save.stars), pct = o.total ? Math.round(o.ok * 100 / o.total) : 0, h, i, m, g = {}, ord = [];
  h = '<h3>🔒 遊戲美術設計師 還沒解鎖</h3><p>' + esc(T({ c: '把創藝工坊的「全部 ' + o.total + ' 關」都玩過,而且每一關都拿到 ⭐⭐ 以上,就能進去當遊戲美術設計師!', p: '完成創藝工坊全部 ' + o.total + ' 關,且每關皆達 ' + o.need + ' 星以上,即可解鎖遊戲美術設計師工作室。' })) + '</p>';
  h += '<div class="scard"><b>目前 ' + o.ok + ' / ' + o.total + ' 關達成</b><div class="bar" style="height:2vmin;background:#eee;border-radius:1vmin;overflow:hidden;margin-top:.8vmin"><i style="display:block;height:100%;width:' + pct + '%;background:linear-gradient(90deg,#ffb347,#ff6f91)"></i></div></div>';
  for(i = 0; i < o.miss.length; i++){ m = o.miss[i]; if(!g[m.ws]){ g[m.ws] = []; ord.push(m); } g[m.ws].push(m); }
  for(i = 0; i < ord.length; i++){ m = ord[i];
    h += '<div class="scard" data-ws="' + m.ws + '" style="cursor:pointer">' + m.we + ' <b>' + esc(m.wn) + '</b>(還差 ' + g[m.ws].length + ' 關)<div style="display:flex;flex-wrap:wrap;gap:.8vmin;margin-top:.8vmin">' + g[m.ws].map(function(x){ return '<button class="abtn go" data-lvgo="' + x.id + '" style="font-size:2.1vmin;padding:.6vmin 1.4vmin">▶ ' + esc(x.n) + ' ' + (x.st ? new Array(x.st + 1).join('⭐') : '(還沒玩)') + '</button>'; }).join('') + '</div></div>'; }   /* ★ v1.3.9 老師「版面更直覺」:還沒達標的關卡直接按就去挑戰 */
  modal(h, [{ t: '好' }], { onOpen: function(mm){ mm.onclick = function(e){ var lg = upFind(e.target, 'data-lvgo'), t, LL, WW;
      if(lg){ e.stopPropagation(); LL = D.LEVELS[lg.getAttribute('data-lvgo')]; WW = LL ? wsDef(LL.ws) : null; modalClose(); if(WW && wsOpen(WW)){ sfx('sfx-enter', 0.4); lvStart(lg.getAttribute('data-lvgo')); } else toast('🔒 這座工坊還沒開,先完成前一座'); return; }
      t = upFind(e.target, 'data-ws'); if(!t) return; var W = wsDef(t.getAttribute('data-ws')); modalClose(); if(W && wsOpen(W)) wsOpenPanel(W.id); else toast('🔒 這座工坊還沒開,先完成前一座'); }; } });
}
function boardPanel(){
  var h = '<h3>📌 比賽活動看板</h3>', i, ev;
  if(!A.evs.length) h += '<p>現在沒有進行中的比賽或每週主題,老師開了就會貼在這裡!</p>';
  for(i = 0; i < A.evs.length; i++){ ev = A.evs[i]; h += '<div class="scard" data-ev="' + esc(ev.id) + '" style="cursor:pointer">' + (ev.type === 'contest' ? '⚔️ 比賽:' : '🗓 本週主題:') + esc(String(ev.title || '')) + '</div>'; }
  modal(h, [{ t: '📅 今日挑戰', cls: 'ghost', cb: dailyPanel }, { t: '好' }], { onOpen: function(m){ m.onclick = function(e){ var t = upFind(e.target, 'data-ev'); if(!t) return; modalClose(); evOpen(t.getAttribute('data-ev')); }; } });
}
function hubHtml(){
  var u = user(), r = resNow(), pct = restorePct(), g = 1 - pct / 100, h = '', op = A.flashFrom != null ? A.flashFrom : pct, dl = dailyList(), dn = 0, i, ev;
  for(i = 0; i < dl.length; i++){ if(A.save.dq[dayKey() + '_' + dl[i].id]) dn++; }
  if(mapOn()) h += mapHtml(op);   /* ★ v1.1.4 老師:進入後先顯示藝術村背景地圖首頁(GPT 繪製),各項目入口放在地圖上 */
  else h += '<div class="vil" id="art-vil"><div class="vg">' + villageSvg(true) + '</div><div class="vc" id="art-vc" style="opacity:' + (op / 100).toFixed(3) + '">' + villageSvg(false) + '</div></div>';
  if(pct < 100) h += '<div class="ghostm" style="opacity:' + (0.35 + 0.65 * g).toFixed(2) + ';transform:scale(' + (0.6 + 0.4 * g).toFixed(2) + ')"><div></div></div>';
  h += '<div class="hud">';
  h += '<div class="achip btn" data-k="who">' + (u ? '👤 ' + esc(String(uName(u)).slice(0, 10)) : '👤 訪客 🔑') + '</div>';
  /* ★ v1.1.6(2026-11-08・老師「藝術村上面這些項目看不懂是什麼,追加點一下會展開說明小視窗」)— 恢復度/三種資源/積分都可以點(data-k="tip_…" → hudTip) */
  h += '<div class="achip btn restore" id="art-restore" data-k="tip_restore">🌈 <div class="bar"><i style="width:' + pct + '%"></i></div> ' + pct + '%</div>';
  h += '<div class="achip btn" title="顏料" id="art-r-paint" data-k="tip_paint">' + D.RES.paint.e + ' ' + Math.max(0, r.paint) + '</div><div class="achip btn" title="靈感" id="art-r-idea" data-k="tip_idea">' + D.RES.idea.e + ' ' + Math.max(0, r.idea) + '</div><div class="achip btn" title="畫材" id="art-r-mat" data-k="tip_mat">' + D.RES.mat.e + ' ' + Math.max(0, r.mat) + '</div>';
  h += '<div class="achip btn" title="本週藝術積分" data-k="tip_pts">⭐ ' + weekPts() + '</div>';
  h += '<div class="sp"></div>' + '<div class="achip btn" data-k="set">⚙</div>';
  h += '</div>';
  /* 左下:每日挑戰+進行中的比賽/每週主題 */
  h += '<div class="lchips" style="position:absolute;left:1.6vmin;bottom:1.6vmin;display:flex;flex-direction:column;gap:1vmin;align-items:flex-start;z-index:5">';
  for(i = 0; i < A.evs.length; i++){ ev = A.evs[i]; h += '<div class="achip btn ev' + (ev.type === 'contest' ? ' hot' : '') + '" data-ev="' + esc(ev.id) + '">' + (ev.type === 'contest' ? '⚔️ 比賽:' : (ev.type === 'hw' ? '📥 作業:' : '🗓 本週主題:')) + esc(String(ev.title || '').slice(0, 10)) + ' <span data-evt="' + esc(ev.id) + '">' + evLeftTxt(ev) + '</span></div>'; }
  if(A.wish3) h += '<div class="achip btn ev" data-k="wish3">🌠 3D 許願單</div>';   /* ★ 2026-12-26 老師「讓學生勾選一個想要 3D 建模的圖」 */
  h += '<div class="achip btn" data-k="daily" id="art-daily">📅 今日挑戰 ' + dn + '/' + dl.length + '</div></div>';
  h += '<div class="dock"><button data-k="build" class="go">🏗 建造</button><button data-k="studio">🎨 畫室</button><button data-k="coll">📒 收藏</button><button data-k="rank">🏆 排行</button><button data-k="help">📖 說明</button><button data-k="dsg">' + (dsgLocked() ? '🔒' : '✏️') + ' 設計師</button><button data-k="exit">🚪 離開</button></div>';   /* ★ v1.1.4 遊戲美術設計師工作室入口(獨立專案,?mode=designer) */
  if(A.arrange) h += '<div class="arr-bar">✋ 拖曳裝飾換位置 <button class="abtn ghost" data-k="arrReset">↺ 預設位置</button><button class="abtn go" data-k="arrDone">✅ 擺好了</button></div>';
  return h;
}
function paintHub(){
  var root = $('art-root'); if(!root || !A.save) return;
  A.screen = 'hub';
  if(!$('art-lv') && !$('art-cv')) music('hub');   /* ★ v1.1.1 */
  root.className = (A.style === 'p' ? 'premium' : '') + (A.arrange ? ' arrange' : '') + (A.lite ? ' lite' : '');
  root.innerHTML = hubHtml();
  if(A.flashFrom != null){ A.flashFrom = null; setTimeout(function(){ var vc = $('art-vc'); if(vc) vc.style.opacity = (restorePct() / 100).toFixed(3); }, 60); }   /* ★ v1.1.0 第 11 項:建造後彩色圖慢慢淡入到新的恢復度 */
  if(A.flash){ setTimeout(function(){ A.flash = null; }, 50); }
  root.onclick = function(ev){
    var t = ev.target, k = null, ws = null, ei = null;
    if(A.arrange && !upFind(t, 'data-k')) return;
    while(t && t !== root){ if(t.getAttribute){ k = k || t.getAttribute('data-k'); ws = ws || t.getAttribute('data-ws'); ei = ei || t.getAttribute('data-ev'); } t = t.parentNode; }
    if(!k || k.indexOf('tip_') !== 0) tipClose();   /* ★ v1.1.6 點別的地方就收起說明小視窗 */
    if(ws){ sfx('sfx-tap', 0.3); wsOpenPanel(ws); return; }
    if(ei){ sfx('sfx-tap', 0.3); evOpen(ei); return; }
    if(!k) return;
    sfx('sfx-tap', 0.3);
    if(k.indexOf('tip_') === 0){ hudTip(k.slice(4), upFind(ev.target, 'data-k')); return; }   /* ★ v1.1.6 */
    if(k === 'build') buildPanel();
    else if(k === 'wish3') wishOpen();
    else if(k === 'studio') studioOpen();
    else if(k === 'rank') rankPanel();
    else if(k === 'help') helpPanel();
    else if(k === 'exit') exitAsk();
    else if(k === 'dsg'){ if(dsgLocked()) dsgLockPanel(); else exitNow('minigame_index.html?mode=designer&from=art'); }   /* ★ v1.1.4;★ v1.1.8 有條件解鎖 */
    else if(k === 'board') boardPanel();
    else if(k === 'set') setPanel();
    else if(k === 'daily') dailyPanel();
    else if(k === 'coll') collPanel();
    else if(k === 'arrDone'){ A.arrange = false; paintHub(); toast('✅ 擺設存好了'); }
    else if(k === 'arrReset'){ var kk; for(kk in A.save.pos){ if(A.save.pos.hasOwnProperty(kk)) delete A.save.pos[kk]; } saveSoon(); paintHub(); }
    else if(k === 'who'){ if(B.login) B.login(); }
  };
  if(A.arrange) arrangeBind(root); else root.onpointerdown = root.onpointermove = root.onpointerup = root.onpointercancel = null;
  if(mapOn()){ mapFit(); clearTimeout(A.mapFitT); A.mapFitT = setTimeout(mapFit, 350); }   /* ★ v1.1.7 字型晚到會改變 HUD 高度,再對一次 */
}
/* ★ v1.1.7(2026-11-08・老師「手機版:創意工坊地圖中的下方資訊和地圖入口按鈕有重疊」)
   原本地圖 .vmw 以整個畫面 contain 置中 ⇒ 手機橫放(高度只有 ~400px)時地圖佔滿整個高度,上方 HUD、下方 dock 與「📅 今日挑戰」直接蓋在「排行榜/離開/我的畫室」等入口上。
   改成:量出 HUD(上)、dock、左下 lchips 的實際位置,地圖只放進剩下的空間(仍 16:9 contain、置中,兩側照舊模糊補邊)⇒ 任何尺寸入口都不會被蓋住。
   dock 與 lchips 各自試「從旁邊讓出」或「從下面讓出」,四種組合取地圖最大的那個(手機橫放 dock 是直排在右側,讓右邊;PC/iPad 橫排在下,讓下面)。
   直式窄螢幕 dock 佔滿底部時,lchips 往上移到 dock 上方。褪色魔改放在地圖座標 (62%,44%)。 */
function mapFit(){
  var root = $('art-root'), vm = root && root.querySelector('.vmw'), rr, W, H, hud, dk, lc, gh, hr, dr, lr, base, best = null, a, b, c, w, h, s, mw, mh, L, T, gap = 6;
  if(!vm || !D.MAP) return;
  rr = root.getBoundingClientRect(); W = root.clientWidth; H = root.clientHeight;
  hud = root.querySelector('.hud'); dk = root.querySelector('.dock'); lc = root.querySelector('.lchips'); gh = root.querySelector('.ghostm');
  function R(el){ if(!el) return null; var q = el.getBoundingClientRect(); if(!q.width || !q.height) return null; return { l: q.left - rr.left, t: q.top - rr.top, r: q.right - rr.left, b: q.bottom - rr.top, w: q.width, h: q.height }; }
  hr = R(hud); dr = R(dk);
  if(lc){ lc.style.removeProperty('bottom'); lr = R(lc);
    if(dr && lr && dr.w >= dr.h && lr.r > dr.l - gap && lr.b > dr.t - gap){ lc.style.setProperty('bottom', Math.round(H - dr.t + gap) + 'px', 'important'); lr = R(lc); } }
  base = { l: 0, t: hr ? hr.b + gap : 0, r: W, b: H };
  for(a = 0; a < 2; a++){ for(b = 0; b < 2; b++){ c = { l: base.l, t: base.t, r: base.r, b: base.b };
    if(dr){ if(a === 0) c.r = Math.min(c.r, dr.l - gap); else c.b = Math.min(c.b, dr.t - gap); }
    if(lr){ if(b === 0) c.l = Math.max(c.l, lr.r + gap); else c.b = Math.min(c.b, lr.t - gap); }
    w = c.r - c.l; h = c.b - c.t; if(w < 60 || h < 60) continue;
    s = Math.min(w / D.MAP.w, h / D.MAP.h); if(!best || s > best.s + 1e-6) best = { s: s, c: c, w: w, h: h }; } }
  if(!best) return;
  mw = Math.floor(D.MAP.w * best.s); mh = Math.floor(D.MAP.h * best.s); L = Math.round(best.c.l + (best.w - mw) / 2); T = Math.round(best.c.t + (best.h - mh) / 2);
  vm.style.left = L + 'px'; vm.style.top = T + 'px'; vm.style.width = mw + 'px'; vm.style.height = mh + 'px'; vm.style.transform = 'none';
  if(gh){ gh.style.left = Math.round(L + mw * 0.62) + 'px'; gh.style.top = Math.round(T + mh * 0.44) + 'px'; }
}
/* ★ v1.1.0 第 21 項:村子擺設 — 拖曳裝飾,位置存 save.pos(時間新的勝,兩台裝置不互蓋) */
function arrangeBind(root){
  var svg = root.querySelector('.vc svg'), drag = null;
  if(!svg || !svg.getScreenCTM) return;
  function toSvg(x, y){ var m = svg.getScreenCTM(), p; if(!m) return null; p = svg.createSVGPoint(); p.x = x; p.y = y; p = p.matrixTransform(m.inverse()); return p; }
  root.onpointerdown = function(e){ var g = upFind(e.target, 'data-dk'); if(!g) return; e.preventDefault(); drag = { k: g.getAttribute('data-dk'), g: g, gg: root.querySelector('[data-dkg="' + g.getAttribute('data-dk') + '"]'), pid: e.pointerId }; try{ root.setPointerCapture(e.pointerId); }catch(_){} };
  root.onpointermove = function(e){ if(!drag || e.pointerId !== drag.pid) return; var p = toSvg(e.clientX, e.clientY); if(!p) return; drag.x = clamp(p.x, 40, 1560); drag.y = clamp(p.y, 140, 870);
    var tr = 'translate(' + Math.round(drag.x) + ',' + Math.round(drag.y) + ')'; drag.g.setAttribute('transform', tr); if(drag.gg) drag.gg.setAttribute('transform', tr); };
  root.onpointerup = root.onpointercancel = function(e){ if(!drag || e.pointerId !== drag.pid) return; if(drag.x != null){ A.save.pos[drag.k] = [Math.round(drag.x), Math.round(drag.y), now()]; saveSoon(); sfx('sfx-gentle', 0.4); } drag = null; };
}
function wsOpenPanel(id){
  var W = wsDef(id), a = D.WS_LEVELS[id], h = '', i, L, st, n, dsgOff = false;
  if(!W) return;
  try{ dsgOff = dsgLocked(); }catch(_d){}   /* ★ v1.3.9 還沒解鎖設計師:標出哪幾關還差 ⭐⭐ */
  if(!wsOpen(W)){ n = W.need ? wsDef(W.need.ws) : null; modal('<h3>' + W.e + ' ' + esc(W.n) + ' 🔒</h3><p>先在 <b>' + (n ? n.e + ' ' + esc(n.n) : '') + '</b> 過 ' + (W.need ? W.need.n : 0) + ' 關,這裡就會打開!</p>'); return; }
  h += '<h3>' + W.e + ' ' + esc(W.n) + '</h3><p style="margin:0 0 1vmin;color:#6b6178">' + esc(T(W.d)) + '</p>';
  for(i = 0; i < a.length; i++){ L = D.LEVELS[a[i]]; st = A.save.stars[a[i]] | 0;
    h += '<div class="lvcard"><span style="font-size:4vmin">' + typeIcon(L.type) + '</span><span class="nm">' + (i + 1) + '. ' + esc(L.n) + '<div class="asub">' + typeName(L.type) + '・難度 ' + '●●●'.slice(0, L.diff) + (st < 2 && dsgOff ? '・<b style="color:#d6336c">🎨 拿 ⭐⭐ 解鎖設計師</b>' : '') + '</div></span><span class="st">' + '★★★'.slice(0, st) + '<span style="opacity:.25">' + '★★★'.slice(0, 3 - st) + '</span></span><button class="abtn go" data-lv="' + a[i] + '">' + (st ? '再玩' : '開始') + '</button></div>'; }
  modal(h, [{ t: '❓ 這座工坊怎麼玩', cls: 'ghost', keep: true, cb: function(){ wsHow(id); } }, { t: '回村子', cls: 'ghost' }], { onOpen: function(m){
    var bs = m.querySelectorAll('[data-lv]'), j;
    for(j = 0; j < bs.length; j++) bs[j].onclick = function(ev){ ev.stopPropagation(); sfx('sfx-enter', 0.4); modalClose(); lvStart(this.getAttribute('data-lv')); };
  } });
}
/* ★ v1.0.3 工坊(主題)遊玩說明:這座學什麼、有哪些玩法、怎麼解鎖下一座 */
function wsHow(id){
  var W = wsDef(id), a = D.WS_LEVELS[id], seen = {}, h = '', i, L, H, nx = null;
  h += '<h3>' + W.e + ' ' + esc(W.n) + ' — 怎麼玩</h3><div class="scard">📚 <b>這座學什麼</b>:' + esc(T(W.d)) + '</div>';
  for(i = 0; i < a.length; i++){ L = D.LEVELS[a[i]]; if(seen[L.type]) continue; seen[L.type] = 1; H = D.HOWTO && D.HOWTO[L.type]; if(H) h += '<div class="scard">' + H.e + ' <b>' + esc(H.n) + '</b><br>' + nl2br(T(H)) + '</div>'; }
  for(i = 0; i < D.WORKSHOPS.length; i++){ if(D.WORKSHOPS[i].need && D.WORKSHOPS[i].need.ws === id) nx = D.WORKSHOPS[i]; }
  h += '<div class="scard">🔓 ' + (nx ? '在這裡過 ' + nx.need.n + ' 關,就會打開 ' + nx.e + ' <b>' + esc(nx.n) + '</b>。' : '這是目前最後一座工坊,全部 3 顆星挑戰看看!') + '<br>' + esc(T(D.STAR_RULE)) + '<br>過關拿到的資源回村子按 🏗 建造,村子就會恢復顏色。</div>';
  modal(h, [{ t: '回工坊', cb: function(){ wsOpenPanel(id); } }]);
}
function typeIcon(t){ return { sort: '↔️', wheel: '🎡', pickWheel: '🎯', mix: '🧪', label: '🏷', shadow: '💡', quiz: '❓', odd: '🔍', compose: '🖼', draw: '✍️' }[t] || '🎨'; }
function typeName(t){ return { sort: '拖曳排序', wheel: '色相環', pickWheel: '色彩轉盤', mix: '混色', label: '貼名牌', shadow: '光與影', quiz: '看圖判斷', odd: '找不同', compose: '構圖擺放', draw: '畫畫題' }[t] || ''; }

/* ★ v1.1.0 裝飾的解鎖條件(第 21 項) */
function needOk(nd){ if(!nd) return true; if(nd.stars && totalStars() < nd.stars) return false; if(nd.card && !hasCard(nd.card)) return false; if(nd.cards && cardCount() < nd.cards) return false; return true; }
function needTxt(nd){ if(!nd) return ''; if(nd.stars) return '🔒 總星數 ' + totalStars() + '/' + nd.stars; if(nd.card) return '🔒 需要' + D.CARDS[nd.card].e + D.CARDS[nd.card].n; if(nd.cards) return '🔒 大師卡 ' + cardCount() + '/' + nd.cards; return ''; }
function buildPanel(){
  var r = resNow(), h = '<h3>🏗 修復藝術村</h3><p style="margin:0;color:#6b6178">用過關拿到的資源蓋東西,村子就會恢復顏色。蓋好的裝飾可以按 <b>✋ 擺設</b> 換位置。</p>', i, b, k, ok, c, lk, sec = '';
  for(i = 0; i < D.BUILDS.length; i++){ b = D.BUILDS[i]; ok = true; c = ''; lk = !needOk(b.need);
    if(b.deco && sec !== 'deco'){ sec = 'deco'; h += '<h3 style="margin:2vmin 0 .4vmin">🎀 村子裝飾(收集獎勵)</h3>'; }
    for(k in b.cost){ if(!b.cost.hasOwnProperty(k)) continue; if(r[k] < b.cost[k]) ok = false; c += D.RES[k].e + b.cost[k] + ' '; }
    if(lk) ok = false;
    h += '<div class="lvcard"><span style="font-size:4.4vmin">' + b.e + '</span><span class="nm">' + esc(b.n) + ' <span class="asub">' + (b.pct ? '+' + b.pct + '% 顏色' : '裝飾') + '</span><div class="cost">' + esc(b.d) + '<br>' + c + (lk ? ' ' + needTxt(b.need) : '') + '</div></span>'
      + (A.save.builds[b.id] ? '<b class="ok">✅ 已完成</b>' : '<button class="abtn ' + (ok ? 'go' : 'ghost') + '" data-b="' + b.id + '"' + (ok ? '' : ' disabled') + '>蓋</button>') + '</div>'; }
  modal(h, [{ t: '✋ 擺設', cls: 'ghost', cb: function(){ A.arrange = true; paintHub(); } }, { t: '關閉', cls: 'ghost' }], { onOpen: function(m){
    var bs = m.querySelectorAll('[data-b]'), j;
    for(j = 0; j < bs.length; j++) bs[j].onclick = function(ev){ ev.stopPropagation(); doBuild(this.getAttribute('data-b')); };
  } });
}
function doBuild(id){
  var b = buildDef(id), r = resNow(), k;
  if(!b || A.save.builds[id]) return;
  if(!ownerOk()){ toast('帳號已經換人了,請重新進入創藝工坊'); return; }
  if(!needOk(b.need)){ toast(needTxt(b.need)); return; }
  for(k in b.cost){ if(b.cost.hasOwnProperty(k) && r[k] < b.cost[k]){ toast('資源不夠'); return; } }
  A.flashFrom = restorePct(); A.flash = id;   /* ★ v1.1.0 第 11 項:蓋好的那一塊閃一下,彩色圖從舊的恢復度淡入新的 */
  A.save.builds[id] = now();
  ledAdd('build', { id: id, r: (function(){ var o = {}, c; for(c in b.cost){ if(b.cost.hasOwnProperty(c)) o[c] = -b.cost[c]; } return o; })() });
  dailyHit('build', {});
  sfx(b.deco ? 'sfx-fantasy' : 'sfx-statup', 0.5); setTimeout(function(){ sfx('sfx-clap', 0.4); }, 350); toast(b.e + ' ' + b.n + ' 完成!' + (b.pct ? '村子顏色 +' + b.pct + '%' : '可以按 ✋ 擺設換位置'));
  saveSoon(); modalClose(); paintHub();   /* ★ v1.0.1 建造也合併存檔 */
  if(restorePct() >= 100) setTimeout(function(){ modal('<h3>🌈 藝術村完全恢復顏色了!</h3><p>褪色魔被你的創作趕跑了!接下來可以到 🎨 畫室自由創作。<br>(第二階段:全班一起蓋班級村子、排行榜與獎勵)</p>'); }, 900);
}
/* ★ v1.1.0 排行(第 17 項):個人榜 artRank/{週}/u 前 20 名;班級榜 artRank/{週}/c,以「參加同學的平均積分」排名,
   參加人數未達門檻(GM 設定 gameConfig/artGm.minClass,預設 5 人)的班級列在下面、不給名次 ⇒ 少數人刷分的小班不會霸榜 */
function minClass(){ var v = A.gm && +A.gm.minClass; return (v >= 1 && v <= 30) ? Math.round(v) : D.CLASS_MIN; }
function rankPanel(tab){
  var fb = B.fbNow ? B.fbNow() : null, wk = String(weekKey()), h = '<h3>🏆 藝術積分排行(本週)</h3>', t;
  tab = tab || 'me';
  h += '<div class="tabs">';
  t = [['me', '⭐ 我的積分'], ['u', '🎨 個人榜'], ['c', '🏘 班級榜']];
  for(var i = 0; i < t.length; i++) h += '<button class="mini' + (tab === t[i][0] ? ' on' : '') + '" data-tab="' + t[i][0] + '">' + t[i][1] + '</button>';
  h += '</div><div id="art-rank-body">';
  /* ★ v1.2.3(老師 09:30「現有的排行榜先清空,下週一再開始計算」)RANK_FROM 以前的週:個人榜/班級榜不讀,改顯示說明 */
  var preRank = +wk < (D.RANK_FROM | 0), fromTxt = String(D.RANK_FROM).slice(4, 6).replace(/^0/, '') + '/' + String(D.RANK_FROM).slice(6, 8).replace(/^0/, '');
  if(preRank) h += '<div class="scard" style="background:#fff3b0;line-height:1.7">📢 ' + esc(T({ c: '積分的算法調整了:每次答題的基本分數變少,答得越準、越快分數越高。這週的排行榜已經清空、不發獎,下週一(' + fromTxt + ')早上 8 點開始重新計算!', p: '積分規則已調整:基本分數下修,答對率與作答速度權重提高。本週排行已清空且不結算,自下週一(' + fromTxt + ')08:00 起重新計算。' })) + '</div>';
  if(tab === 'me'){
    h += '<p>本週你的藝術積分:<b>⭐ ' + weekPts() + '</b><br>今天:<b>' + (A.save.pts[dayKey()] | 0) + ' / ' + capNow() + '</b>(每天最多計 ' + capNow() + ' 分,所有平板加起來算;重玩只算比上次多的星星)</p>';
    h += '<div class="scard">🖋 你的名字:<b>' + esc(penOf()) + '</b>' + (penReal() ? '(排行和作品牆只顯示姓名中間遮起來的名字)' : '(排行和作品牆只顯示筆名,到 ⚙ 設定可以換)') + '</div>';
    h += '<div class="scard">⚔️ 比賽、🗓 每週主題得到的積分另外算,不受每日上限。每週一 08:00 重新計算。</div>';
    /* ★ v1.1.5(2026-11-08)每週一 08:00 結算,獎勵同時送到大對抗與荒島(設計書 9-3;大對抗 v5.363.0 結算、小遊戲 v1.426.0 荒島領獎) */
    h += '<div class="scard" style="line-height:1.7">🎁 <b>每週一 08:00 結算,獎勵送到大對抗 🗡 和荒島 🏝</b>(可以疊加)<br>'
      + '🎨 個人榜 第 1 名:💰10 萬、🔮5、📖3、🌟SSR 自選召喚卷|🐚2000<br>'   /* ★ v1.4.14(2026-12-07・老師)SSR 自選命星 → SSR 自選召喚卷;第 2~3 名加 SR 自選召喚卷 */
      + '第 2~3 名:💰7 萬、🔮3、📖2、✨SR 自選召喚卷|🐚1500;第 4~10 名:💰5 萬、🔮2、📖2|🐚1000<br>'
      + '第 11~30 名:💰3 萬、🔮1、📖1|🐚600;第 31~50 名:💰1 萬、📖1|🐚300<br>'
      + '🏘 班級榜 第 1/2/3 名(班上有參加的同學都拿):💰3 萬🔮2|🐚800、💰2 萬🔮1|🐚500、💰1 萬🔮1|🐚300<br>'
      + '📈 進步之星(比上週多最多的前 10 名,個人榜前 10 名除外):💰2 萬、🔮1|🐚500<br>'
      + '🙌 本週有拿到積分就有參加獎:💰3000|🐚100<br>'
      + '<span style="opacity:.75">登入大對抗會自動入帳;荒島的貝幣進荒島就會自動領。</span></div>';
  } else h += '<p style="color:#6b6178">' + (A.guest || !fb ? '登入學校帳號才看得到排行榜。' : '讀取中…') + '</p>';
  h += '</div>';
  modal(h, [{ t: '關閉', cls: 'ghost' }], { onOpen: function(m){
    var bs = m.querySelectorAll('[data-tab]'), j;
    for(j = 0; j < bs.length; j++) bs[j].onclick = function(ev){ ev.stopPropagation(); rankPanel(this.getAttribute('data-tab')); };
  } });
  if(tab === 'me' || A.guest || !fb) return;
  if(preRank){ var elP = $('art-rank-body'); if(elP) elP.innerHTML = elP.innerHTML.replace(/<p style="color:#6b6178">[^<]*<\/p>$/, '') + '<p>排行榜從 ' + fromTxt + '(週一)08:00 開始,先去練習把題目答得又準又快吧!</p>'; return; }
  var col = fb.db.collection('artRank').doc(wk).collection(tab === 'u' ? 'u' : 'c'), q = tab === 'u' ? col.orderBy('p', 'desc').limit(20) : col.limit(80);
  q.get().then(function(snap){
    var el = $('art-rank-body'), rows = [], o = '', k, n, s, mn = minClass(), r = 0;
    if(!el) return;
    snap.forEach(function(d){ rows.push(d.data() || {}); });
    if(tab === 'u'){
      if(!rows.length){ el.innerHTML = '<p>本週還沒有人上榜,快去拿第一名!</p>'; return; }
      for(k = 0; k < rows.length; k++){ s = rows[k]; o += '<div class="lvcard"' + (s.uid === A.uid ? ' style="background:#fff3b0"' : '') + '><b style="width:6vmin;text-align:center">' + (k < 3 ? ['🥇', '🥈', '🥉'][k] : (k + 1)) + '</b><span class="nm">' + esc(s.pen || '小畫家') + '<div class="asub">' + esc(s.cls || '') + '</div></span><b>⭐ ' + (s.p | 0) + '</b></div>'; }
    } else {
      for(k = 0; k < rows.length; k++){ s = rows[k]; n = 0; var sum = 0, u2; for(u2 in (s.m || {})){ if(s.m.hasOwnProperty(u2) && (s.m[u2] | 0) > 0){ n++; sum += s.m[u2] | 0; } } s._n = n; s._avg = n ? Math.round(sum / n) : 0; s._ok = n >= mn; }
      rows.sort(function(a, b){ return (b._ok - a._ok) || (b._avg - a._avg); });
      if(!rows.length){ el.innerHTML = '<p>本週還沒有班級上榜。</p>'; return; }
      o += '<p style="font-size:2.1vmin;color:#6b6178">班級分數 = 參加同學的平均積分;參加人數要 <b>' + mn + ' 人以上</b>才排名次。</p>';
      for(k = 0; k < rows.length; k++){ s = rows[k]; if(s._ok) r++;
        o += '<div class="lvcard"' + (s._ok ? '' : ' style="opacity:.55"') + '><b style="width:6vmin;text-align:center">' + (s._ok ? (r <= 3 ? ['🥇', '🥈', '🥉'][r - 1] : r) : '—') + '</b><span class="nm">' + esc(s.c || '') + '<div class="asub">' + s._n + ' 人參加' + (s._ok ? '' : '(未達 ' + mn + ' 人,不列名次)') + '</div></span><b>⭐ ' + s._avg + '</b></div>'; }
    }
    el.innerHTML = o;
  })['catch'](function(){ var el = $('art-rank-body'); if(el) el.innerHTML = '<p>排行榜暫時讀不到(請老師確認雲端規則已更新)。</p>'; });
}
function helpPanel(){
  var h = '<h3>📖 創藝工坊說明書</h3>';
  h += '<div class="scard">🌈 <b>故事</b>:褪色魔吸走了藝術村的顏色。到工坊過關拿資源,回村子 🏗 建造,村子就會變回彩色。</div>';
  h += '<div class="scard">✋ <b>操作</b>:拖曳、點一下、長按看說明。電腦用滑鼠或繪圖板。</div>';
  h += '<div class="scard">⭐ <b>星星與積分</b>:星星越多資源越多;每天最多計 ' + capNow() + ' 積分,重玩只算比上次多的星星。</div>';
  h += '<div class="scard">❓ <b>忘記怎麼玩</b>:每座工坊、每一關、畫布的右上角都有 <b>❓ 怎麼玩</b>,隨時打開看。</div>';
  h += '<div class="scard">📅 <b>今日挑戰</b>:每天 3 個小任務(左下角),完成拿額外資源和積分。⚔️ <b>比賽</b>、🗓 <b>每週主題</b>開放時也會出現在左下角。</div>';
  h += '<div class="scard">📒 <b>收藏</b>:一座工坊全部 ⭐⭐⭐ 就拿到那位大師的卡;大師卡會解鎖特殊筆刷,星星越多貼紙越多,還能蓋村子裝飾、按 ✋ 擺設換位置。</div>';
  h += '<div class="scard">🎨 <b>畫布</b>:平板兩指捏縮放、兩指點一下復原、三指點一下重做、手指在畫好的顏色上按住不動吸色。電腦:B 筆刷、E 橡皮擦、I 吸管、[ ] 粗細、Ctrl+Z 復原、空白鍵拖曳平移、滾輪縮放、Shift 畫直線、? 看快捷鍵。</div>';
  modal(h, [{ t: '重看新手教學', cls: 'ghost', cb: function(){ tutRun('welcome', null, true); } }, { t: '看懂了' }]);
}
function setPanel(){
  var u = user(), h = '<h3>⚙ 設定</h3>';
  h += '<div class="lvcard"><span class="nm">說明文字風格</span><button class="abtn ' + (A.style === 'c' ? 'go' : 'ghost') + '" data-s="c">簡單風</button><button class="abtn ' + (A.style === 'p' ? 'go' : 'ghost') + '" data-s="p">精緻風</button></div>';
  h += '<div class="lvcard"><span class="nm">省電畫布(舊平板建議開)<div class="asub">畫布變小、復原 20 步' + (liteMode() === 'auto' ? '・目前「自動」:' + (A.lite ? '這台偵測為舊平板,已自動開' : '這台夠快,不用開') : '') + '</div></span><button class="abtn ' + (A.lite ? 'go' : 'ghost') + '" data-l="1">' + (A.lite ? '開' : '關') + '</button>' + (liteMode() !== 'auto' ? '<button class="abtn ghost" data-l="auto">自動</button>' : '') + '</div>';
  h += '<div class="lvcard"><span class="nm">🎵 背景音樂<div class="asub">音量跟小遊戲的音樂音量設定一樣;這裡只管創藝工坊開或關</div></span><button class="abtn ' + (musicOn() ? 'go' : 'ghost') + '" data-mu="1">' + (musicOn() ? '開' : '關') + '</button></div>';
  h += '<div class="lvcard"><span class="nm">🖋 ' + (penReal() ? '名字' : '筆名') + '<div class="asub">' + (penReal() ? '排行榜和作品牆顯示姓名,中間的字遮起來(老師看得到全名)' : '排行榜和作品牆只顯示筆名(老師看得到真名)') + '</div></span><b>' + esc(penOf()) + '</b>' + (penReal() ? '' : '<button class="abtn ghost" data-pen="1"' + (A.guest ? ' disabled' : '') + '>🎲 換一個</button>') + '</div>';   /* ★ v1.626.0 有姓名就不用換筆名 */
  h += '<div class="lvcard"><span class="nm">帳號<div class="asub">' + (u ? esc(u.email || u.displayName || '') : '訪客(進度只存在這台)') + '</div></span><button class="abtn ghost" data-k2="login">' + (u ? '登出' : '登入') + '</button></div>';
  h += '<p style="font-size:2vmin;color:#8a7e95">創藝工坊 ' + (ART_SRC_V || ART_VER) + '・小遊戲 ' + (window.MG_VER || '') + '・資料 ' + D.VER + (isGm() ? '・GM' : '') + '</p>';
  modal(h, [{ t: '關閉', cls: 'ghost' }], { onOpen: function(m){
    var a = m.querySelectorAll('[data-s]'), j;
    for(j = 0; j < a.length; j++) a[j].onclick = function(ev){ ev.stopPropagation(); A.style = this.getAttribute('data-s'); lsSet('art_style', A.style); modalClose(); paintHub(); setPanel(); };
    m.querySelector('[data-l="1"]').onclick = function(ev){ ev.stopPropagation(); A.lite = !A.lite; lsSet('art_lite', A.lite ? '1' : '0'); modalClose(); setPanel(); };
    if(m.querySelector('[data-l="auto"]')) m.querySelector('[data-l="auto"]').onclick = function(ev){ ev.stopPropagation(); lsDel('art_lite'); A.lite = liteAuto(); modalClose(); setPanel(); };
    m.querySelector('[data-mu]').onclick = function(ev){ ev.stopPropagation(); lsSet('art_bgm', musicOn() ? '0' : '1'); if(musicOn()) music('hub'); else musicStop(); modalClose(); setPanel(); };
    if(m.querySelector('[data-pen]')) m.querySelector('[data-pen]').onclick = function(ev){ ev.stopPropagation(); if(A.guest) return; var r0 = Math.random(), n = D.PEN_A[Math.floor(r0 * D.PEN_A.length)] + D.PEN_B[Math.floor(Math.random() * D.PEN_B.length)] + (10 + Math.floor(Math.random() * 90)); A.save.pen = { n: n, t: now() }; saveSoon(); modalClose(); setPanel(); };
    m.querySelector('[data-k2=login]').onclick = function(ev){ ev.stopPropagation(); modalClose(); if(B.login) B.login(); };
  } });
}
function gate(kind){
  musicStop();
  var root = $('art-root'); if(root){ root.innerHTML = '<div class="vil" style="filter:grayscale(1)">' + villageSvgEmpty() + '</div>'; }
  /* ★ 根治:「沒開放」但這次根本沒問到雲端 ⇒ 不說敬請期待,請學生檢查網路再試一次(重新問雲端) */
  if(kind === 'closed' && !A.cfg){
    modal('<h3>🎨 創藝工坊</h3><p>📶 連不到雲端,沒辦法確認創藝工坊有沒有開放。<br>請檢查網路後按<b>「再試一次」</b>!</p>', [{ t: '🔄 再試一次', cb: function(){ A.on = false; enter(); } }, { t: '回首頁', cls: 'ghost', cb: function(){ exitNow(); } }]);
    return;
  }
  modal(kind === 'login' ? '<h3>🎨 創藝工坊</h3><p>創藝工坊要<b>登入學校帳號</b>才能玩,這樣你的作品和積分才會存在自己的帳號裡喔!</p>' : '<h3>🎨 創藝工坊</h3><p>藝術村正在最後測試中,老師開放後就可以進來玩了,敬請期待!</p>', [{ t: '回首頁', cb: function(){ exitNow(); } }].concat(user() ? [] : [{ t: '🔑 登入', cls: 'ghost', keep: true, cb: function(){ modalClose(); if(B.login) B.login(); } }]));
}
function villageSvgEmpty(){ return '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%"><rect width="1600" height="900" fill="#cfd6dc"/><path d="M0 470 Q400 340 800 450 T1600 420 L1600 900 L0 900 Z" fill="#9aa39a"/></svg>'; }
function exitAsk(){ confirmBox('離開創藝工坊?進度已經存好了。', function(ok){ if(ok) exitNow(); }); }
function exitNow(toUrl){
  musicStop();
  try{ if(A.save && !A.guest && ownerOk()) saveNow(); else if(A.save) localWrite(false); }catch(e){}
  try{ if(A.cv && A.cv.close) A.cv.close(true); }catch(e2){}
  modalClose();
  try{ if(B.handoff) B.handoff(); }catch(e3){}
  if(B.loading) B.loading(true);
  setTimeout(function(){ A.on = false; try{ location.href = (typeof toUrl === 'string' && toUrl) ? toUrl : '../'; }catch(e4){} }, 700);   /* 與荒島 islExitNow 相同:讓雲端寫入有 700ms 送出,回主程式首頁(★ v1.1.4 也可指定去處:美術設計師工作室) */
}

/* ══ 進入 ══ */
function enter(){
  if(A.on) return;
  if(!D){ toast('創藝工坊資料載入失敗,請重新整理'); return; }
  A.on = true;
  try{ document.documentElement.classList.add('art-mode'); }catch(e0){}
  A.style = lsGet('art_style') === 'p' ? 'p' : 'c';
  A.lite = liteMode() === 'auto' ? liteAuto() : (liteMode() === 'on');   /* ★ v1.1.0 第 5 項:沒手動設定過 ⇒ 舊平板自動開 */
  injectCss();
  var root = $('art-root');
  if(!root){ root = document.createElement('div'); root.id = 'art-root'; document.body.appendChild(root); }
  try{ document.title = '小英雄 — 🎨 創藝工坊'; }catch(e){}
  try{ if(B.veilOff) B.veilOff(); }catch(e5){}
  if(B.loading) B.loading(true);
  accFetch(function(){   /* ★ v1.0.2 先讀 GM 開關(最多 3 秒) */
  var u = user(), st = accessCheck(u);
  if(st !== 'ok'){ if(B.loading) B.loading(false); gate(st); return; }
  srvSync(null);
  loadFor(u, function(){
    if(B.loading) B.loading(false);
    paintHub();
    tutRun('welcome', function(){ liteNotice(); });
    afterEnter();
  });
  });
}
/* ★ v1.1.0 第 5 項:舊平板自動開省電畫布(比照大對抗 v5.340.0「平板自動流暢模式」)
   平板 + (CPU 小測速偏慢 或 記憶體 ≤3GB)⇒ 自動開;任何裝置測速很慢也開。學生手動切過就以手動為準(⚙ 可改回「自動」)。 */
function liteMode(){ var v = lsGet('art_lite'); return v === '1' ? 'on' : (v === '0' ? 'off' : 'auto'); }
function liteBench(){ if(A.benchMs != null) return A.benchMs; var best = 1e9, r, t0, x = 0, i, t1, P = window.performance && performance.now ? function(){ return performance.now(); } : now;
  for(r = 0; r < 3; r++){ t0 = P(); for(i = 0; i < 300000; i++) x += Math.sqrt(i) * 1.0001 % 7; t1 = P(); if(t1 - t0 < best) best = t1 - t0; }   /* 跑三次取最快,避免剛開機的偶發卡頓誤判 */
  A.benchMs = Math.max(0, best) + (x > 1e15 ? 1 : 0); return A.benchMs; }
function isTablet(){ var ua = navigator.userAgent || ''; return /iPad/.test(ua) || (/Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1) || (/Android/i.test(ua) && !/Mobile/i.test(ua)); }
function liteAuto(){
  var tab = isTablet(), mem = navigator.deviceMemory || 0, b = liteBench();
  return (tab && (b > 4 || (mem && mem <= 3))) || b > 20;
}
function liteNotice(){
  if(liteMode() !== 'auto' || !A.lite || lsGet('art_lite_told')) return;
  lsSet('art_lite_told', '1');
  modal('<h3>🔋 已自動開啟「省電畫布」</h3><p>' + (A.style === 'p' ? '偵測到此裝置效能較低,已自動縮小畫布並減少復原步數以維持流暢。' : (isTablet() ? '這台平板比較舊' : '這台電腦比較慢') + ',為了畫畫時不卡,已經自動把畫布調小一點。') + '</p><p style="font-size:2.2vmin;color:#6b6178">想要大畫布:按右上角 <b>⚙ 設定</b> → 省電畫布 → 關。</p>');
}
/* 進村子之後才做的事(不擋畫面):讀 GM 設定、列出進行中的比賽/主題、領取已公布的活動獎勵 */
function afterEnter(){
  var fb = B.fbNow ? B.fbNow() : null;
  csNow(); if(A.cs){ A.cs.reset(); setTimeout(function(){ if(A.cs) A.cs.sync(true); }, 1200); }   /* ★ v1.1.8 進村子/換人:自動和雲端雙向同步作品集與設定 */
  if(!fb || !fb.db || !user()) return;
  try{ fb.db.collection('gameConfig').doc('artGm').get().then(function(d){ if(d && d.exists) A.gm = d.data() || null; })['catch'](function(){}); }catch(e){}
  evRefresh();
  evClaim();
  clearInterval(A.evTimer); A.evTimer = setInterval(function(){ if(!A.on) return; if(A.screen === 'hub' && !$('art-lv') && !$('art-cv')) evTick(); }, 1000);
}
/* ★ v1.1.0 轉向/視窗大小改變 ⇒ 村子重新排位置(只在村子畫面、沒有開視窗時) */
var _hubRz = 0; window.addEventListener('resize', function(){ clearTimeout(_hubRz); _hubRz = setTimeout(function(){ if(A.on && A.save && A.screen === 'hub' && !A.arrange && !$('art-lv') && !$('art-cv') && $('art-vil')){ var vc = $('art-vc'), op = vc ? vc.style.opacity : null; paintHub(); } }, 300); });
document.addEventListener('visibilitychange', function(){ if(document.hidden && A.on && A.save && isDirty()){ clearTimeout(A.wt); A.wt0 = 0; localWrite(false); if(!A.guest && ownerOk()) cloudSync(); } });   /* ★ v1.0.1 切背景只有在有變動時才寫 */
window.addEventListener('pagehide', function(){ if(A.on && A.save && isDirty()){ localWrite(false); if(!A.guest && ownerOk()) cloudSync(); } });

/* ══════════════════════════════════════════════════════════════════════════
   ★ v1.1.0 第 19 項:📅 每日挑戰(每人每天 3 個;種子 = uid|伺服器日期 ⇒ 同一天換平板也是同 3 個)
   ══════════════════════════════════════════════════════════════════════════ */
function dailyList(){
  if(!A.save) return [];
  var dk = dayKey(), key = (A.uid || 'guest') + '|' + dk, r, pool = [], out = [], i, d, W, any = false, k;
  if(A.dlKey === key && A.dl) return A.dl;
  for(k in A.save.stars){ if(A.save.stars.hasOwnProperty(k) && (A.save.stars[k] | 0) > 0) any = true; }   /* ★ v1.2.2 重玩挑戰:只要有過關過的關卡就能出(原本要有未滿 3★ 的) */
  for(i = 0; i < D.DAILY.length; i++){ d = D.DAILY[i];
    if(d.t === 'ws'){ W = wsDef(d.ws); if(!W || !wsOpen(W)) continue; }
    if(d.t === 'improve' && !any) continue;
    if(d.t === 'build' && restorePct() >= 100 && !D.BUILDS.filter(function(b){ return !A.save.builds[b.id] && needOk(b.need); }).length) continue;
    pool.push(d); }
  r = rng(hashStr(key));
  while(out.length < 3 && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  A.dlKey = key; A.dl = out;
  return out;
}
function dailyHit(type, info){
  if(!A.save) return;
  var dl = dailyList(), dk = String(dayKey()), i, d, hit, pr;
  for(i = 0; i < dl.length; i++){ d = dl[i]; if(A.save.dq[dk + '_' + d.id]) continue; hit = false;
    if(type === 'clear' && info.stars > 0){
      if(d.t === 'clear') hit = true;
      else if(d.t === 'star3' && info.stars === 3) hit = true;
      else if(d.t === 'nomiss' && info.miss === 0) hit = true;
      else if(d.t === 'ws' && info.ws === d.ws) hit = true;
      else if(d.t === 'improve' && info.old > 0 && info.stars >= 2) hit = true;   /* ★ v1.2.2 老師「重玩一關拿到二星以上」 */
    } else if(type === 'build' && d.t === 'build') hit = true;
    else if(type === 'paint' && d.t === 'paint'){
      if(d.k === 'cool') hit = info.colored > 0.05 && info.cool >= 0.7;
      else if(d.k === 'warm') hit = info.colored > 0.05 && info.warm >= 0.7;
      else if(d.k === 'layers') hit = info.layers >= (d.n || 3);
      else if(d.k === 'gray') hit = info.cover > 0.05 && info.colored < 0.03 && info.grays >= 4;
    }
    if(!hit) continue;
    if(!A.save.dp[dk]) A.save.dp[dk] = {};
    pr = A.save.dp[dk][d.id] = (A.save.dp[dk][d.id] | 0) + 1;
    if(pr >= (d.t === 'paint' ? 1 : (d.n || 1))) dailyDone(d);
  }
  saveSoon();
}
function dailyDone(d){
  var dk = String(dayKey()), g, c, s = '';
  A.save.dq[dk + '_' + d.id] = 1;
  g = ptsAdd(D.DAILY_PTS);
  ledAdd('dq', { id: d.id, g: g, r: d.r });
  for(c in d.r){ if(d.r.hasOwnProperty(c)) s += D.RES[c].e + '+' + d.r[c] + ' '; }
  sfx('sfx-medal', 0.5); toast('📅 今日挑戰完成:' + T(d) + '  ' + s + (g ? '⭐+' + g : ''));
  var ch = $('art-daily'); if(ch){ var dl = dailyList(), n = 0, i; for(i = 0; i < dl.length; i++){ if(A.save.dq[dk + '_' + dl[i].id]) n++; } ch.textContent = '📅 今日挑戰 ' + n + '/' + dl.length; }
}
function dailyPanel(){
  var dl = dailyList(), dk = String(dayKey()), h = '<h3>📅 今日挑戰</h3><p style="margin:0 0 1vmin;color:#6b6178">每天換 3 個小任務(伺服器時間 00:00 換),完成就拿額外資源和 ⭐' + D.DAILY_PTS + ' 積分。</p>', i, d, ok, pr, c, rw;
  for(i = 0; i < dl.length; i++){ d = dl[i]; ok = !!A.save.dq[dk + '_' + d.id]; pr = (A.save.dp[dk] && A.save.dp[dk][d.id]) | 0; rw = '';
    for(c in d.r){ if(d.r.hasOwnProperty(c)) rw += D.RES[c].e + d.r[c] + ' '; }
    h += '<div class="lvcard"' + (ok ? ' style="background:#d9f7e2"' : '') + '><span style="font-size:4vmin">' + (ok ? '✅' : '🎯') + '</span><span class="nm">' + esc(T(d)) + '<div class="asub">獎勵 ' + rw + '⭐' + D.DAILY_PTS + (d.n > 1 && !ok ? '・進度 ' + Math.min(pr, d.n) + '/' + d.n : '') + '</div></span></div>'; }
  if(!dl.length) h += '<p>今天的挑戰都完成了!</p>';
  modal(h, [{ t: '好', cls: 'go' }]);
}
/* 畫室作品分析(每日挑戰用):寒/暖色比例、圖層數、灰階層數 */
function paintInfo(img){
  var d = img.d.data, n = img.w * img.h, i, r, g, b, mx, mn, sat, hh, col = 0, cool = 0, warm = 0, painted = 0, bins = [0, 0, 0, 0, 0, 0, 0, 0, 0], lv = 0, lum;
  for(i = 0; i < n; i++){ r = d[i * 4]; g = d[i * 4 + 1]; b = d[i * 4 + 2]; if(r > 244 && g > 244 && b > 244) continue; painted++;
    mx = Math.max(r, g, b); mn = Math.min(r, g, b); sat = mx ? (mx - mn) / mx : 0; lum = 0.299 * r + 0.587 * g + 0.114 * b; bins[Math.min(8, Math.floor(lum / 256 * 9))]++;
    if(sat > 0.25 && mx > 50){ col++; hh = hex2hsv('#' + ('0' + r.toString(16)).slice(-2) + ('0' + g.toString(16)).slice(-2) + ('0' + b.toString(16)).slice(-2)).h;
      if(hh >= 90 && hh < 300) cool++; else if(hh < 70 || hh >= 330) warm++; } }
  for(i = 0; i < 9; i++){ if(bins[i] >= Math.max(8, painted * 0.025)) lv++; }
  return { cover: painted / n, colored: painted ? col / painted : 0, cool: col ? cool / col : 0, warm: col ? warm / col : 0, layers: img.layers, grays: lv };
}

/* ══ ★ v1.1.0 第 21 項:📒 收藏冊(大師卡、貼紙、特殊筆刷、裝飾) ══ */
function stickersOwned(){ var a = [], i, j, ts = totalStars(), k; for(i = 0; i < D.STICKERS.length; i++){ if(ts >= D.STICKERS[i].need) for(j = 0; j < D.STICKERS[i].e.length; j++) a.push(D.STICKERS[i].e[j]); }
  for(k in D.CARDS){ if(D.CARDS.hasOwnProperty(k) && hasCard(k)) a.push(D.CARDS[k].e); } return a; }
function brushesOwned(){ var a = [], k; for(k in D.CARDS){ if(D.CARDS.hasOwnProperty(k) && D.CARDS[k].brush && hasCard(k)) a.push(D.CARDS[k].brush); } return a; }
function collPanel(){
  var h = '<h3>📒 收藏冊</h3>', k, C, a, n, i, j, own = stickersOwned(), ts = totalStars(), next = null, bo = brushesOwned(), dn = 0, dt = 0;
  h += '<div class="scard">🃏 <b>大師卡</b>:一座工坊每一關都拿到 ⭐⭐⭐,就得到那位大師的卡(集滿 8 張,第二階段可換限定藝術系英雄)。</div><div class="card8">';
  for(k in D.CARDS){ if(!D.CARDS.hasOwnProperty(k)) continue; C = D.CARDS[k]; a = D.WS_LEVELS[k] || []; n = 0; for(i = 0; i < a.length; i++){ if((A.save.stars[a[i]] | 0) >= 3) n++; }
    h += '<div class="mcard' + (hasCard(k) ? '' : ' off') + '" title="' + esc(T(C)) + '"><div class="e">' + (hasCard(k) ? C.e : '❔') + '</div>' + esc(C.n) + '<div style="font-size:.85em;font-weight:700">' + (wsDef(k) ? wsDef(k).e + ' ' : '') + n + '/' + a.length + ' 關 3★</div></div>'; }
  h += '</div>';
  for(i = 0; i < D.STICKERS.length; i++){ if(ts < D.STICKERS[i].need){ next = D.STICKERS[i]; break; } }
  h += '<div class="scard">🏷 <b>貼紙</b>(畫布的 🏷 印章工具):' + own.join(' ') + (next ? '<br><span class="asub">總星數 ' + ts + '/' + next.need + ' 解鎖下一包 ' + next.e.join('') + '</span>' : '') + '</div>';
  h += '<div class="scard">🖌 <b>特殊筆刷</b>(畫室與比賽可用):';
  for(k in D.SPECIAL_BRUSH){ if(D.SPECIAL_BRUSH.hasOwnProperty(k)) h += '<br>' + (bo.indexOf(k) >= 0 ? '✅ ' : '🔒 ') + esc(D.SPECIAL_BRUSH[k]); }
  h += '</div>';
  for(j = 0; j < D.BUILDS.length; j++){ if(D.BUILDS[j].deco){ dt++; if(A.save.builds[D.BUILDS[j].id]) dn++; } }
  h += '<div class="scard">🎀 <b>村子裝飾</b>:' + dn + '/' + dt + ' 已蓋好(到 🏗 建造看解鎖條件,蓋好後可按 ✋ 擺設換位置)</div>';
  modal(h, [{ t: '好', cls: 'go' }]);
}

/* ══ ★ v1.1.0 第 3 項:作品/草稿備份到 Firebase Storage artWorks/{uid}/(平板清資料也找得回來) ══
   ⚠ 從雲端「下載回平板」要讀 JSON,需要 Storage bucket 開 CORS(補丁說明裡有一行指令);沒開也不影響上傳與縮圖顯示。 */
var FB_STO = 'https://www.gstatic.com/firebasejs/10.12.0/firebase-storage-compat.js';
function sto(cb){
  var fb = B.fbNow ? B.fbNow() : null;
  if(!fb || !fb.app || !window.firebase){ cb(null); return; }
  if(A.sto){ cb(A.sto); return; }
  function mk(){ try{ A.sto = window.firebase.storage(fb.app); }catch(e){ A.sto = null; } cb(A.sto); }
  if(window.firebase.storage) mk(); else loadJs((B.fbBase ? B.fbBase() : 'https://www.gstatic.com/firebasejs/10.12.0/') + 'firebase-storage-compat.js', function(ok){ if(ok && window.firebase.storage) mk(); else cb(null); });
}
/* ★ v1.1.8(2026-11-09・老師「創藝工坊和設計師的自定義設定、作品集,都自動保持雲端同步,不需要玩家自己去手動上傳下載」)
   改用 index 的共用引擎 MG_CSYNC:作品集(畫室作品 w…、關卡草稿 draft_…)雙向同步、刪除留墓碑、設定(說明風格/省電畫布/背景音樂/地圖名稱)跟著帳號走。
   自動時機:進村子/換人、每 3 分鐘、回到前景、存檔當下、設定一改。畫室「☁ 立即同步」= 手動保險。sdraft(還沒按儲存的畫)只留這台。 */
var CS_SET = ['art_style', 'art_lite', 'art_bgm', 'art_nolb'];
function csNow(){
  if(A.cs || !window.MG_CSYNC) return A.cs;
  A.cs = window.MG_CSYNC({ pfx: 'artcs',
    uid: function(){ return A.guest ? '' : (A.uid || ''); },
    ok: function(){ return A.on && !A.guest && ownerOk(); },
    base: function(u){ return 'artWorks/' + u; },
    sto: sto,
    recT: function(r){ return +r.t || 0; },
    rich: function(r){ return (r && !r.ops0 && r.ops > 0) ? (r.ops | 0) : 0; },   /* ★ v1.4.53 豐富度 = 筆畫數(舊作品沒有記 ⇒ 0,改比檔案大小) */
    touch: function(r, t){ r.t = t; r.stamp = fmtStamp(t); },
    dayExtra: function(u){ var o = localLoad(u); if(!o) return null; return { prog: { v: o.v, stars: o.stars || {}, builds: o.builds || null, first: o.first || null, pen: o.pen || '' } }; },   /* ★ 夜間監督 sup/art-20261208 每日備份順便記村子進度(星星/建築),只給老師對照用 */
    listLocal: function(cb){ var uid = A.uid; idbList(uid + '|', function(a){ var o = [], i; for(i = 0; i < a.length; i++){ if(a[i] && a[i].uid === uid && a[i].id) o.push(a[i]); } cb(o); }); },   /* ★ v1.4.4 還沒儲存的畫 sdraft 也一起同步 */
    putLocal: function(r, cb){ idbPut(A.uid + '|' + r.id, r, cb); },
    delLocal: function(id, cb){ idbDel(A.uid + '|' + id, cb); },
    keepCopy: function(r, cb){   /* ★ v1.613.0(老師「要做」第 1 件)雲端有別台畫的較新版、這台也有還沒上傳的修改 ⇒ 這台的另存「副本」(新編號),兩份都留;草稿照舊以雲端為準 */
      if(!r || String(r.id).charAt(0) !== 'w' || r.uid !== A.uid){ cb(true); return; }
      var nr = {}, k, uid = A.uid; for(k in r){ if(r.hasOwnProperty(k)) nr[k] = r[k]; }
      nr.id = 'w' + now().toString(36) + Math.random().toString(36).slice(2, 5); nr.title = String(r.title || '我的作品').replace(/(副本)$/, '') + '(副本)'; nr.t = now(); nr.stamp = fmtStamp();
      idbPut(uid + '|' + nr.id, nr, function(okk){ if(okk && A.uid === uid) toast('☁ 「' + (r.title || '我的作品') + '」別台有較新版本,這台畫的另存成「副本」,兩份都保留'); cb(!!okk && A.uid === uid); }); },
    openId: function(){ return A.cv ? [A.cvId || '*', 'sdraft'] : ''; },   /* ★ v1.4.4 畫布開著:正在畫的那件和 sdraft 都不被雲端覆蓋 */
    setKeys: function(){ return CS_SET; },
    extraUp: function(s, rec){ if(rec.thumb && String(rec.id).indexOf('draft_') !== 0) s.ref('artWorks/' + A.uid + '/' + rec.id + '.jpg').putString(rec.thumb, 'data_url').then(function(){}, function(){}); },
    onSet: function(){ A.style = lsGet('art_style') === 'p' ? 'p' : 'c'; A.lite = liteMode() === 'auto' ? liteAuto() : (liteMode() === 'on'); if(!musicOn()) musicStop(); if(A.screen === 'hub' && !$('art-modal') && !$('art-lv') && !$('art-cv')) paintHub(); },
    onStatus: function(st){ var el = $('art-cs'); if(el){ el.textContent = st.msg || ''; el.style.color = st.s === 'err' ? '#e74c3c' : ''; el.style.fontWeight = st.s === 'err' ? 'bold' : ''; }   /* ★ v1.639.0 同步失敗/有作品還沒登記到雲端清單/版本太舊 ⇒ 紅字 */
      if(st && st.s === 'err' && (st.pn || st.old) && !el && now() - (A.csWarnAt || 0) > 90000){ A.csWarnAt = now(); toast('⚠ ' + String(st.msg || '').replace(/^⚠\s*/, '')); } },
    onPulled: function(n, d){ if(n) toast('☁ 從雲端同步了 ' + n + ' 件作品'); if($('art-cs') && !$('art-cv')){ modalClose(); studioOpen(); } }
  });
  return A.cs;
}
function cloudWorkPut(rec, isDraft){
  if(A.guest || !A.uid || !ownerOk() || !rec) return;
  csNow(); if(!A.cs) return;
  A.cs.put(rec, function(okk){ if(okk && !isDraft) A.cloudOk = true; });
}
function cloudWorkDel(id){ if(A.guest || !A.uid) return; csNow(); if(A.cs) A.cs.del(id); }   /* ★ 夜間監督 sup/art-20261208(七大重點第 6 項):雲端縮圖 .jpg 不再立刻刪,和 .json 一起留著當誤刪備份(目錄墓碑已讓它不顯示) */
var cdT = {};
var cdR = {};
function cloudDraftSoon(rec){ if(A.guest) return; if(A.staleBase && A.staleBase[rec.id]) return;   /* ★ v1.611.0 打開時沒確認到雲端 ⇒ 草稿先只存這台,不蓋雲端(別台可能有較新版) */ clearTimeout(cdT[rec.id]); cdR[rec.id] = rec; cdT[rec.id] = setTimeout(function(){ delete cdR[rec.id]; cloudWorkPut(rec, true); }, 20000); }   /* 草稿 20 秒合併一次上傳 */
/* ★ v1.4.4 切到別的 App/關畫面/關分頁:排隊中的草稿立刻上傳(原本要等 20 秒,學生直接關平板就沒傳上去) */
function cloudDraftFlush(){ var k, r; for(k in cdR){ if(cdR.hasOwnProperty(k)){ r = cdR[k]; clearTimeout(cdT[k]); delete cdR[k]; if(r && r.uid === A.uid) cloudWorkPut(r, true); } } }
try{ document.addEventListener('visibilitychange', function(){ if(document.hidden) cloudDraftFlush(); }); window.addEventListener('pagehide', cloudDraftFlush); }catch(_cf){}
/* ★ v1.4.4 還沒儲存的畫被丟掉/存成作品 ⇒ 雲端那份也清掉(留墓碑,別台不會再跳出來) */
function sDraftCloudDel(){ if(A.guest || !A.uid) return; clearTimeout(cdT.sdraft); delete cdR.sdraft; csNow(); if(A.cs) A.cs.del('sdraft'); }
/* ★ v1.4.10(2026-12-07・老師「創藝工坊全修」)第 4 項:關卡/比賽草稿(draft_…)刪除也連雲端一起刪(MG_CSYNC.del 會留墓碑,別台、下次同步不會再下載回來);
   排隊中還沒上傳的那份也取消。草稿沒有縮圖 jpg,所以不用 cloudWorkDel 去刪 Storage 圖。 */
function draftCloudDel(id){ if(!id) return; clearTimeout(cdT[id]); delete cdR[id]; if(A.guest || !A.uid) return; csNow(); if(A.cs) A.cs.del(id); }
/* ★ v1.4.4 打開作品/草稿前先問雲端:別台畫得比較新 ⇒ 先下載換掉這台的舊版。cb(換了沒) */
/* ★ v1.611.0(學生回報主管「作品不見/被蓋掉」)cb 第二個參數 = 沒確認到雲端的原因('timeout'/'net'/錯誤);
   沒確認到就記在 A.staleBase[id] = 打開時那份的時間 ⇒ 存檔前先比對雲端,雲端比較新就另存副本,不蓋掉別台畫的新版(比照設計師 staleResolve) */
function artPull(id, localT, cb){ if(A.guest || !A.uid || !ownerOk()){ cb(false); return; } csNow(); if(!A.cs || !A.cs.pull){ cb(false); return; } var uid = A.uid; A.cs.pull(id, localT, function(n, e){ var got = !!n && A.uid === uid; if(A.uid === uid){ if(!got && e){ A.staleBase[id] = (+localT || 1); } else delete A.staleBase[id]; } cb(got, got ? null : e); }); }
A.staleBase = A.staleBase || {};
/* 雲端這件的時間比 base 新嗎?cb(true=較新或查不到〔保守〕, false=沒有比較新) */
function artCloudNewer(id, base, cb){ var uid = A.uid;
  sto(function(s){ if(!s || A.uid !== uid){ cb(true); return; }
    try{ s.ref('artWorks/' + uid + '/' + id + '.json').getMetadata().then(function(md){ if(A.uid !== uid){ cb(true); return; }
        var mt = +((md && md.customMetadata && md.customMetadata.t) || 0) || Date.parse((md && md.updated) || '') || 0; cb(mt > (+base || 0) + 1000); },
      function(e){ var nf = !!(e && (e.code === 'storage/object-not-found' || /not.?found|404/i.test(String(e.message || '')))); cb(!nf); }); }catch(e2){ cb(true); } }); }
function cloudRestore(){
  if(A.guest){ toast('登入後才有雲端備份'); return; }
  csNow(); if(A.cs){ toast('☁ 正在和雲端同步…'); A.cs.sync(true, function(okk){ var st = A.cs.status(); toast(okk ? '☁ 同步完成,這台和雲端一樣了' : ('☁ ' + (st.msg || '同步沒有成功'))); if(!$('art-cv') && !$('art-lv')){ modalClose(); studioOpen(); } }); return; }   /* ★ v1.1.8 手動保險 = 立刻雙向同步一次 */
  var uid = A.uid;
  toast('☁ 正在找雲端備份…');
  sto(function(s){
    if(!s){ toast('☁ 雲端備份目前連不上'); return; }
    s.ref('artWorks/' + uid).listAll().then(function(res){
      idbList(uid + '|', function(local){
        var have = {}, i, todo = [], got = 0, bad = 0;
        for(i = 0; i < local.length; i++) have[local[i].id] = 1;
        var dl0 = {}; try{ dl0 = JSON.parse(lsGet('artcs_dl_' + uid) || '{}') || {}; }catch(_d0){}   /* ★ 夜間監督 sup/art-20261208:刪除後雲端檔保留當備份 ⇒ 這條備用路徑要跳過已刪除的與 _ 開頭的系統檔 */
        res.items.forEach(function(it){ var nm = it.name, id0 = nm.replace(/\.json$/, ''); if(/\.json$/.test(nm) && id0.charAt(0) !== '_' && !dl0[id0] && !have[id0]) todo.push(it); });
        if(!todo.length){ toast('☁ 雲端的作品這台都有了'); return; }
        todo.forEach(function(it){ it.getDownloadURL().then(function(u){ return fetch(u); }).then(function(r){ return r.json(); }).then(function(rec){
            if(rec && rec.uid === uid && rec.id){ idbPut(uid + '|' + rec.id, rec, function(){}); got++; } else bad++; })['catch'](function(){ bad++; })
          .then(function(){ if(got + bad === todo.length){ toast(got ? '☁ 找回 ' + got + ' 件作品/草稿' : '☁ 下載不到(老師要先開 Storage 的 CORS,見補丁說明)'); if(got && !$('art-cv') && !$('art-modal') && !$('art-tut') && !$('art-lv')) studioOpen(); } }); });
      });
    })['catch'](function(){ toast('☁ 雲端備份讀不到(請老師確認 storage.rules 已發布)'); });
  });
}

/* ══════════════════════════════════════════════════════════════════════════
   ★ v1.1.0 第 15、20 項:⚔️ 比賽(限時,伺服器時間)與 🗓 每週主題(全校交件+作品牆)
   artEvents/{e日期亂碼} = { type:'contest'|'week', title, task, ask, ratio, mins, code, state:'open'|'review'|'done', revealed, by, at, startAt, endAt }
     /entries/{uid} = { uid, pen, cls, sys, st, card, url, th, at, n }(學生;rules 檢查 at == 伺服器時間、截止前 90 秒寬限)
                     + { adj, tags, hidden, final, rank, award }(老師)
     /who/{uid}     = { uid, nm, em, at }(真名,只有本人與 GM 讀得到 ⇒ 老師評分時先隱藏作者,公布後才顯示)
   ══════════════════════════════════════════════════════════════════════════ */
function evLeft(ev){ return (ev.endMs || 0) - srvNow(); }
function evLeftTxt(ev){ var ms = evLeft(ev), s, m; if(ms <= 0) return '已截止'; if(ms > 86400000) return '剩 ' + Math.ceil(ms / 86400000) + ' 天'; s = Math.floor(ms / 1000); m = Math.floor(s / 60);
  return (m >= 60 ? Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2) : m) + ':' + ('0' + (s % 60)).slice(-2); }
function evFromDoc(d){ var o = d.data() || {}; o.id = d.id; o.endMs = o.endAt && o.endAt.toMillis ? o.endAt.toMillis() : (+o.endAt || 0); o.startMs = o.startAt && o.startAt.toMillis ? o.startAt.toMillis() : 0; return o; }
function evRefresh(){
  var fb = B.fbNow ? B.fbNow() : null; if(!fb || !fb.db || !user()) return;
  A.evAt = now();
  fb.db.collection('artEvents').where('state', '==', 'open').limit(12).get().then(function(snap){
    var a = [], w3 = null, w0 = !!A.wish3;
    snap.forEach(function(d){ var o = evFromDoc(d); if(o.type === 'wish3d'){ if(o.endMs > srvNow()) w3 = o; return; }   /* ★ 3D 許願單不是比賽,另外放 */ if(o.endMs > srvNow() - 60000) a.push(o); });
    a.sort(function(x, y){ return (x.type === 'contest' ? 0 : 1) - (y.type === 'contest' ? 0 : 1) || x.endMs - y.endMs; });
    var sig = a.map(function(o){ return o.id; }).join(), old = A.evs.map(function(o){ return o.id; }).join();
    A.evs = a; A.wish3 = w3;
    if((sig !== old || w0 !== !!w3) && A.screen === 'hub' && $('art-root') && !$('art-lv') && !$('art-cv') && !A.arrange) paintHub();
  })['catch'](function(){});
}
function evTick(){
  var i, el, ev;
  for(i = 0; i < A.evs.length; i++){ ev = A.evs[i]; el = document.querySelector('[data-evt="' + ev.id + '"]'); if(el) el.textContent = evLeftTxt(ev); }
  if(now() - (A.evAt || 0) > 60000) evRefresh();
}
function evById(id){ var i; for(i = 0; i < A.evs.length; i++){ if(A.evs[i].id === id) return A.evs[i]; } return null; }
function evTaskName(t){ return { free: '自由主題', gray5: '明暗五階', complement: '互補色招牌', thirds: '三分法構圖', media3: '三種筆觸', dots: '點描' }[t] || t; }
function evOpen(id){
  var ev = evById(id), h, R, sent;
  if(!ev) return;
  if(ev.type === 'hw'){ hwInfo(ev); return; }   /* ★ v1.4.12 📥 作業上傳區 */
  sent = !!A.save.ej[id];
  R = D.RUBRIC[ev.task] || D.RUBRIC.free;
  h = '<h3>' + (ev.type === 'contest' ? '⚔️ 比賽' : '🗓 本週主題') + ':' + esc(ev.title || '') + '</h3>';
  h += '<div class="scard">🎯 <b>題目</b>:' + esc(ev.ask || ev.title || '') + '<br>📐 畫布 ' + esc(ev.ratio || '4:3') + '・🧩 評分項目:' + evTaskName(ev.task) + '<br>⏱ ' + (ev.type === 'contest' ? '剩 ' : '') + evLeftTxt(ev) + '(以伺服器時間為準,時間到自動交件)</div>';
  h += '<div class="scard">📋 <b>系統怎麼評分</b>(老師看完會再加減分)<br>' + nl2br(T(R)) + '</div>';
  if(ev.type === 'contest' && ev.code && !(A.evCode && A.evCode[id])) h += '<div class="scard">🔢 請輸入老師給的 <b>4 碼比賽代碼</b>:<input type="text" id="art-evcode" inputmode="numeric" maxlength="4" style="width:14vmin;text-align:center"></div>';
  if(sent) h += '<p class="ok">✅ 你已經交過件了,截止前還可以重新交(會蓋掉上一張)。</p>';
  if(A.guest) h += '<p class="bad">要登入學校帳號才能參加。</p>';
  modal(h, [{ t: '取消', cls: 'ghost' }, { t: sent ? '🎨 重新創作' : '🎨 開始創作', dis: A.guest || evLeft(ev) <= 0, keep: true, cb: function(){
    var ci = $('art-evcode');
    if(ci){ if(String(ci.value).replace(/\D/g, '') !== String(ev.code)){ toast('代碼不對,問問老師喔'); shake(ci); return; } A.evCode = A.evCode || {}; A.evCode[id] = 1; }
    modalClose(); if(ev.type === 'contest') sfx('sfx-battlescreen', 0.45); evCanvas(ev);
  } }]);
}
function evCanvas(ev){
  var all = ['pencil', 'charcoal', 'marker', 'water', 'air', 'eraser'].concat(brushesOwned());
  canvasOpen({ task: ev.task || 'free', draftId: 'ev_' + ev.id, title: (ev.type === 'contest' ? '⚔️ ' : '🗓 ') + (ev.title || ''), ask: ev.ask || ev.title, ratio: ev.ratio || '4:3', brushes: ev.task === 'gray5' ? ['pencil', 'charcoal', 'eraser'] : all, gray: ev.task === 'gray5', grid: ev.task === 'thirds', stickers: ev.task !== 'gray5' && ev.task !== 'dots', endMs: ev.endMs, submitLabel: '📤 交件',
    onSubmit: function(img, cv, auto){ evSubmit(ev, img, cv, auto); } });
}
function evSubmit(ev, img, cv, auto){
  var fb = B.fbNow ? B.fbNow() : null, f = FV(), uid = A.uid, r, sys, big, th, u = user(), cls = clsOf() || '';
  if(!fb || !f || A.guest || !ownerOk()){ toast('要登入、連上網路才能交件'); return; }
  if(A.evBusy) return;
  /* ★ v1.4.10(2026-12-07・老師「創藝工坊全修」)第 8 項:交件時斷網 ⇒ 原本 evBusy 永遠不解除、按鈕沒反應。
     改成每次交件一張「號碼牌」,20 秒還沒結果就解除並提示再交一次;重交不會變兩份:entries/{uid}、who/{uid} 一人一份文件(同 id 覆蓋 = 冪等)。 */
  var busyTk = {}, busyT = setTimeout(function(){ if(A.evBusy !== busyTk) return; A.evBusy = false; toast('📶 網路不穩,請再交一次'); }, 20000);
  A.evBusy = busyTk;
  function busyEnd(){ clearTimeout(busyT); var mine = A.evBusy === busyTk; if(mine) A.evBusy = false; return mine; }
  r = evalDraw(ev.task && ev.task !== 'free' ? ev.task : 'free', img);
  sys = D.RULES.sysScore(r.stars, completeScore(img));   /* ★ v1.613.0 ART_DB.RULES */
  big = cv.flatten(1200).toDataURL('image/jpeg', 0.85); th = cv.flatten(240).toDataURL('image/jpeg', 0.72);
  toast('📤 交件中…');
  function writeDocs(url){
    var er = fb.db.collection('artEvents').doc(ev.id).collection('entries').doc(uid), wr = fb.db.collection('artEvents').doc(ev.id).collection('who').doc(uid), bt = fb.db.batch();
    bt.set(er, { uid: uid, pen: penOf(), cls: cls, sys: sys, st: r.stars, card: (r.card || []).slice(0, 8).map(function(c){ return { ok: c.ok ? 1 : 0, t: String(c.t).slice(0, 80) }; }), url: url || '', th: th, at: f.serverTimestamp(), n: ((A.evN && A.evN[ev.id]) | 0) + 1 });
    bt.set(wr, { uid: uid, nm: String(uName(u)).slice(0, 60), em: String((u && u.email) || '').slice(0, 80), at: f.serverTimestamp() });
    return bt.commit();
  }
  sto(function(s){
    var p = s ? s.ref('artEvents/' + ev.id + '/' + uid + '.jpg').putString(big, 'data_url', { contentType: 'image/jpeg' }).then(function(){ return 'artEvents/' + ev.id + '/' + uid + '.jpg'; })['catch'](function(){ return ''; }) : Promise.resolve('');
    p.then(function(url){ return writeDocs(url); }).then(function(){
      busyEnd();
      if(A.uid !== uid || !A.save){ return; }   /* ★ v1.4.10(老師「創藝工坊全修」)第 9 項:交件結果晚到、已經換人 ⇒ 不把「交件成功」跳給下一位(雲端那份已經交到了) */
      A.evN = A.evN || {}; A.evN[ev.id] = ((A.evN[ev.id]) | 0) + 1;
      A.save.ej[ev.id] = 1; saveSoon();
      /* ★ v1.4.10(老師「創藝工坊全修」)第 4 項:交件後草稿連雲端一起刪(原本只刪本機,雲端同步又下載回來) */
      if(cv.dropDraft) cv.dropDraft(); else { idbDel(uid + '|draft_ev_' + ev.id); draftCloudDel('draft_ev_' + ev.id); }
      sfx('sfx-clap', 0.5);
      cv.close(true);
      modalLater('<h3 style="text-align:center">📤 交件成功!</h3><div style="text-align:center"><img src="' + th + '" style="max-width:60%;border:.4vmin solid #3a2f45;border-radius:1.4vmin"></div><p style="text-align:center">系統初評:<b>' + sys + ' 分</b> ' + '★★★'.slice(0, r.stars) + '</p>'
        + (r.card || []).map(function(c){ return '<div class="scard">' + (c.ok ? '✅ ' : '💡 ') + esc(c.t) + '</div>'; }).join('') + '<p style="font-size:2.2vmin;color:#6b6178;text-align:center">老師看完作品會再加減分,公布後到 🎨 畫室 → 🖼 作品牆 看結果' + (ev.type === 'week' ? ';截止前還可以重新交件' : '') + '。</p>', [{ t: '回村子', cb: function(){ paintHub(); } }]);
    })['catch'](function(e){
      if(!busyEnd()) return;   /* ★ v1.4.10 已經逾時提示過(或又按了一次在交)⇒ 這次的失敗不再多跳一次 */
      try{ console.warn('[art ev]', e && e.message); }catch(_){}
      toast(evLeft(ev) <= -90000 ? '⏰ 已經超過截止時間,交件沒有成功' : '📶 交件失敗,畫還在畫布上,請再按一次交件');
    });
  });
}
/* 自由題的完成度(0~25):塗滿比例+筆畫數+圖層 */
function completeScore(img){ var p = paintInfo(img); return D.RULES.completeScore(p.cover, img.strokes, img.layers); }   /* ★ v1.613.0 公式在 ART_DB.RULES(畫面量測 paintInfo 留在這裡) */
/* 學生回來領獎:交過件、老師已公布的活動 ⇒ 讀自己那張 entries,把 award 記進存檔 ev(+帳本) */
function evClaim(){
  var fb = B.fbNow ? B.fbNow() : null, k, list = [];
  if(!fb || A.guest) return;
  for(k in A.save.ej){ if(A.save.ej.hasOwnProperty(k) && !A.save.ev.hasOwnProperty(k)) list.push(k); }
  /* ★ v1.4.10(2026-12-07・老師「創藝工坊全修」)第 7 項:沒得獎的活動原本永遠留在待領清單、每次只查前 6 個 ⇒ 滿 6 個後真的得獎也領不到。
     ①老師已公布(活動 state=done 或 revealed)而自己沒有獎 ⇒ 記成 ev[活動]=0「已處理」(0 分,不影響積分;merge 取大,之後若有獎仍蓋得過去)
     ②活動文件已被刪掉 ⇒ 也記成已處理 ③還在進行/評分中的不動;每次從不同位置輪流查 6 個,不會老是卡同一批 */
  var uid0 = A.uid, st0 = list.length ? ((A.evcI | 0) % list.length) : 0, pick = [], ii;
  for(ii = 0; ii < Math.min(6, list.length); ii++) pick.push(list[(st0 + ii) % list.length]);
  A.evcI = (A.evcI | 0) + 6;
  function noAward(eid){
    fb.db.collection('artEvents').doc(eid).get().then(function(ed){
      if(A.uid !== uid0 || !A.save || A.save.ev.hasOwnProperty(eid)) return;
      var eo = ed && ed.exists ? (ed.data() || {}) : null;
      if(eo && !(eo.state === 'done' || eo.revealed === true)) return;   /* 還沒公布:下次再查 */
      A.save.ev[eid] = 0; saveSoon();
    })['catch'](function(){});
  }
  pick.forEach(function(eid){
    fb.db.collection('artEvents').doc(eid).collection('entries').doc(A.uid).get().then(function(d){
      var o = d && d.exists ? d.data() : null;
      if(A.uid !== uid0 || !A.save) return;
      if((!o || !(o.award > 0)) && !A.save.ev.hasOwnProperty(eid)){ noAward(eid); return; }
      if(!o || !(o.award > 0) || A.save.ev.hasOwnProperty(eid)) return;
      A.save.ev[eid] = clamp(o.award | 0, 0, 200); ledAdd('ev', { id: eid, g: A.save.ev[eid] }); saveSoon();
      sfx('sfx-medal', 0.5); toast('🏅 活動結果公布了!第 ' + (o.rank | 0) + ' 名,藝術積分 +' + A.save.ev[eid]);
      if(A.screen === 'hub' && !$('art-lv') && !$('art-cv') && !A.arrange) paintHub();   /* ★ v1.1.3 第 15 項:擺設中不重畫(拖到一半的裝飾才不會丟) */
    })['catch'](function(){});
  });
}
/* 🖼 作品牆:已公布的活動,顯示筆名、分數、老師貼紙(老師隱藏的不顯示) */
function wallList(){
  var fb = B.fbNow ? B.fbNow() : null;
  if(!fb || A.guest){ modal('<h3>🖼 作品牆</h3><p>登入學校帳號才看得到作品牆。</p>'); return; }
  modal('<h3>🖼 作品牆</h3><div id="art-wl"><p>讀取中…</p></div>', [{ t: '回畫室', cls: 'ghost', cb: studioOpen }]);
  fb.db.collection('artEvents').where('revealed', '==', true).limit(30).get().then(function(snap){
    var a = [], h = '', el = $('art-wl');
    snap.forEach(function(d){ a.push(evFromDoc(d)); });
    a.sort(function(x, y){ return y.endMs - x.endMs; });
    if(!el) return;
    if(!a.length){ el.innerHTML = '<p>還沒有公布的比賽或主題。</p>'; return; }
    a.slice(0, 12).forEach(function(ev){ h += '<div class="lvcard"><span style="font-size:4vmin">' + (ev.type === 'contest' ? '⚔️' : '🗓') + '</span><span class="nm">' + esc(ev.title || '') + '<div class="asub">' + evTaskName(ev.task) + '</div></span><button class="abtn go" data-wl="' + esc(ev.id) + '">看作品</button></div>'; });
    el.innerHTML = h;
    el.onclick = function(e){ var t = upFind(e.target, 'data-wl'), i; if(!t) return; for(i = 0; i < a.length; i++){ if(a[i].id === t.getAttribute('data-wl')) wallShow(a[i], false); } };
  })['catch'](function(){ var el = $('art-wl'); if(el) el.innerHTML = '<p>作品牆暫時讀不到(請老師確認雲端規則已更新)。</p>'; });
}
function wallShow(ev, gm){
  var fb = B.fbNow ? B.fbNow() : null;
  modal('<h3>🖼 ' + esc(ev.title || '') + '</h3><div id="art-wall"><p>讀取中…</p></div>', [{ t: '返回', cls: 'ghost', cb: gm ? function(){ gmPanel('list'); } : wallList }]);
  fb.db.collection('artEvents').doc(ev.id).collection('entries').get().then(function(snap){
    var a = [], el = $('art-wall'), h = '';
    snap.forEach(function(d){ var o = d.data() || {}; o.uid = d.id; a.push(o);
      if(o.uid === A.uid && !gm && penReal() && o.pen !== penReal()){ o.pen = penReal(); try{ d.ref.update({ pen: o.pen })['catch'](function(){}); }catch(eU){} } });   /* ★ v1.626.0 自己以前作品上的拼裝筆名換成姓名保護 */
    if(!gm) a = a.filter(function(o){ return !o.hidden; });
    a.sort(function(x, y){ return ((x.rank | 0) || 999) - ((y.rank | 0) || 999); });
    if(!el) return;
    if(!a.length){ el.innerHTML = '<p>沒有作品。</p>'; return; }
    h = '<div class="wall">';
    a.forEach(function(o){ h += '<div class="wcard"' + (o.uid === A.uid ? ' style="background:#fff3b0"' : '') + '><img src="' + esc(o.th || '') + '" alt=""><b>' + (o.rank && o.rank <= 3 ? ['🥇', '🥈', '🥉'][o.rank - 1] + ' ' : '') + esc(o.pen || '') + '</b><br>' + (o.final != null ? '⭐ ' + (o.final | 0) + ' 分' : '') + (o.tags && o.tags.length ? '<br>' + o.tags.map(esc).join(' ') : '') + '</div>'; });
    el.innerHTML = h + '</div>';
  })['catch'](function(){ var el = $('art-wall'); if(el) el.innerHTML = '<p>讀不到作品。</p>'; });
}

/* ══ 🧑‍🏫 老師台(只有 GM 看得到):開比賽/出每週主題、截止、匿名評分、公布、班級榜門檻 ══ */
function gmBakBase(m, kf){ var u = String((m.querySelector('#gm-bu') || {}).value || '').trim(), k = kf || (m.querySelector('#gm-bk') || {}).value; if(!/^[A-Za-z0-9_-]{6,64}$/.test(u)) return null; return { uid: u, base: (k === 'dsg' ? 'designDrafts/' : 'artWorks/') + u, tf: k === 'dsg' ? 'at' : 't', kind: k }; }
function gmBakErr(c){ return /unauthorized|permission/i.test(c) ? '雲端拒絕老師讀寫學生的作品資料夾:Storage 規則要加老師(GM)權限,見監督報告附的 storage 規則說明。' : ('讀取失敗:' + esc(c)); }
/* ★ v1.4.18(2026-12-09・老師「讓老師台直接輸入學生姓名或學號(lsps11xxxx)查雲端作品」)
   輸入框可打:uid / 學號(lsps110064)/ 姓名(陳廷羽)/ 班級座號(605 16)。學號、姓名先查名冊找到帳號,再到雲端 players 找 uid(GM 權限才讀得到)。
   找到多位同名 ⇒ 列出讓老師點選;找到後把 uid 填回輸入框再執行原本的查詢。 */
function gmWhoFind(q, cb){ q = String(q || '').replace(/^\s+|\s+$/g, ''); if(!q) return cb('請輸入學生姓名、學號或 uid。');
  if(/^[A-Za-z0-9_-]{20,64}$/.test(q) && !/^lsps\d+$/i.test(q)) return cb(null, [{ uid: q, lb: q }]);
  function go(){ var R = window._STUDENT_ROSTER, k, r, hit = [], ql = q.toLowerCase(), cs = q.replace(/\s+/g, ' ').match(/^(\d)\s*(?:年)?\s*(\d{1,2})\s*(?:班)?\s+(\d{1,2})\s*號?$|^(\d)(\d{2})\s*(\d{1,2})號?$/);   /* ★ 12-21 修:原本反斜線遺失(\s、\d 變成 s、d),班級座號/學號都查不到;60222 = 6年02班22號 */
    if(!R) return cb('讀不到學生名冊,請重新整理再試。');
    for(k in R){ if(!R.hasOwnProperty(k) || !R[k]) continue; r = R[k];
      var acc = String(k).split('@')[0], ok = false;
      if(/^lsps\d+$/i.test(q)) ok = acc === ql;
      else if(cs){ var gy = cs[1] || cs[4], cl = +(cs[2] || cs[5]), sn = +(cs[3] || cs[6]), m2 = String(r['class'] || '').match(/(\d)\D*(\d+)/); ok = !!(m2 && m2[1] === gy && +m2[2] === cl && +r.seatNo === sn); }
      else ok = String(r.fullName || '').indexOf(q) >= 0;
      if(ok) hit.push({ em: String(k).toLowerCase(), lb: (r['class'] || '') + ' ' + (r.seatNo || '') + '號 ' + (r.fullName || '') + ' (' + acc + ')' }); }
    if(!hit.length) return cb('名冊裡找不到「' + q + '」。');
    if(hit.length > 12) return cb('符合的人太多(' + hit.length + ' 位),請打完整姓名或學號。');
    var fb = B.fbNow ? B.fbNow() : null, out = [], left = hit.length; if(!fb) return cb('雲端還沒連上,請稍等再試。');
    hit.forEach(function(h){ fb.db.collection('players').where('email', '==', h.em).limit(1).get().then(function(qs){ qs.forEach(function(d){ out.push({ uid: d.id, lb: h.lb }); }); })['catch'](function(){})['then'](function(){ if(--left === 0) cb(out.length ? null : '找到 ' + hit.length + ' 位,但雲端查不到他們的帳號(可能還沒登入過遊戲,或沒有 GM 權限)。', out); }); }); }
  if(window._STUDENT_ROSTER) go(); else { A.rosterTried = true; loadJs('../student_roster.js?v=' + dayKey(), function(){ go(); }); } }
function gmWhoThen(m, fn){ var inp = m.querySelector('#gm-bu'), el = m.querySelector('#gm-bl'); if(!inp) return; var q = inp.value;
  if(/^[A-Za-z0-9_-]{20,64}$/.test(String(q).trim()) && !/^lsps\d+$/i.test(String(q).trim())) return fn(m);
  if(el) el.innerHTML = '<p>🔎 找學生中…</p>';
  gmWhoFind(q, function(err, list){ if(err){ if(el) el.innerHTML = '<p>' + esc(err) + '</p>'; return; }
    if(list.length === 1){ inp.value = list[0].uid; if(el) el.innerHTML = ''; var who = m.querySelector('#gm-bw'); if(who) who.textContent = '👤 ' + list[0].lb; return fn(m); }
    var h = '<p>找到 ' + list.length + ' 位,請點選:</p>', i; for(i = 0; i < list.length; i++) h += '<button class="abtn" data-wu="' + esc(list[i].uid) + '" data-wl="' + esc(list[i].lb) + '" style="margin:.4vmin">' + esc(list[i].lb) + '</button>';
    if(el){ el.innerHTML = h; var bs = el.querySelectorAll('[data-wu]'), j; for(j = 0; j < bs.length; j++) bs[j].onclick = function(ev){ ev.stopPropagation(); inp.value = this.getAttribute('data-wu'); var who = m.querySelector('#gm-bw'); if(who) who.textContent = '👤 ' + this.getAttribute('data-wl'); fn(m); }; } }); }
function gmBakList(m){ var b = gmBakBase(m), el = m.querySelector('#gm-bl'); if(!el) return; if(!b){ el.innerHTML = '<p>請貼上正確的學生 uid。</p>'; return; } if(!window.MG_CSYNC_DAYS){ el.innerHTML = '<p>這版小遊戲沒有備份工具。</p>'; return; }
  el.innerHTML = '<p>讀取中…</p>';
  sto(function(s){ if(!s){ el.innerHTML = '<p>雲端連不上。</p>'; return; }
    window.MG_CSYNC_DAYS.list(s, b.base, function(a){ var h = '', i, d, ex;
      if(!a.length){ el.innerHTML = '<p>沒有找到每日備份(這位學生更新到新版後、第一次同步成功才會開始有;或老師帳號讀不到學生資料夾 ⇒ 請確認 Storage 規則)。</p>'; return; }
      for(i = 0; i < a.length; i++){ d = a[i]; ex = d.extra && d.extra.prog ? d.extra.prog : null;
        h += '<div class="lvcard"><span class="nm">🗓 ' + esc(String(d.key || '')) + ' <span class="asub">' + new Date(d.at || 0).toLocaleString() + '・作品 ' + (d.n | 0) + ' 件' + (ex && ex.stars ? '・星星關卡 ' + Object.keys(ex.stars).length + ' 個' : '') + '</span></span><button class="abtn go" data-br="' + esc(d.slot) + '" data-bk="' + esc(String(d.key || '')) + '">↩ 找回這天的作品</button></div>'; }
      el.innerHTML = h;
      el.onclick = function(e){ var t = upFind(e.target, 'data-br'); if(!t) return; e.stopPropagation(); var sl = t.getAttribute('data-br'), ky = t.getAttribute('data-bk');
        if(!window.confirm('要把 ' + ky + ' 那天有、現在不見的作品找回給 ' + b.uid + ' 嗎?\n(現在的作品不會被改;會先另存一份目前的目錄)')) return;
        t.disabled = true; t.textContent = '還原中…';
        window.MG_CSYNC_DAYS.restore(s, b.base, sl, b.tf, function(r, c){ if(!r){ t.disabled = false; t.textContent = '↩ 找回這天的作品'; toast(gmBakErr(c).replace(/<[^>]*>/g, '')); return; }
          t.textContent = '✅ 找回 ' + r.ok.length + ' 件' + (r.miss.length ? '(' + r.miss.length + ' 件雲端已沒有本體)' : '');
          toast(r.ok.length ? '✅ 找回 ' + r.ok.length + ' 件,學生下次同步就會出現(還原前目錄另存:' + r.back + ')' : '這天的作品現在都還在,不用找回'); }); };
    }); }); }
/* ★ v1.4.17(2026-12-09・老師「陳廷羽在學校平板畫的作品不見了」→「好,加按鈕」)🔎 找回不在清單上的作品:
   雲端資料夾裡有作品本體(xxx.json)、但目錄 _sync.json 的 idx 沒有它(沒登記或被標成刪除)⇒ 列出來給老師勾,勾選的才找回。
   找回 = 先把現在的目錄另存 _prerestore_<時間>.json → 作品時間改成現在 → 加進 idx、從 del 拿掉 → 再讀一次目錄確認真的寫進去了。 */
function gmOrphJ(ref){ return ref.getDownloadURL().then(function(u){ return fetch(u, { cache: 'no-store' }); }).then(function(r){ if(!r.ok) throw { code: 'http-' + r.status }; return r.json(); }); }
/* ★ v1.4.19(2026-12-09・老師「我在老師台沒有看到陳廷羽的作品」)選單預設是「創藝工坊作品」,美術設計師的作品要另外切才看得到 ⇒
   「找回不在清單上的作品」一次查兩種:美術設計師作品、創藝工坊作品各一區,各自勾選、各自找回。 */
function gmOrphBoth(m){ var el = m.querySelector('#gm-bl'); if(!el) return; if(!gmBakBase(m, 'dsg')){ el.innerHTML = '<p>請輸入學生姓名、學號或 uid。</p>'; return; }
  el.innerHTML = '<h4 style="margin:1vmin 0 .4vmin">🧑‍🎨 美術設計師作品</h4><div id="gm-bl-dsg"></div><h4 style="margin:1.6vmin 0 .4vmin">🎨 創藝工坊作品</h4><div id="gm-bl-art"></div>';
  gmOrphList(m, 'dsg', m.querySelector('#gm-bl-dsg')); gmOrphList(m, 'art', m.querySelector('#gm-bl-art'));
  el.insertAdjacentHTML('beforeend', '<h4 style="margin:1.6vmin 0 .4vmin">🛟 被進度少的版本蓋掉前另存的舊版</h4><div id="gm-bl-bak"></div>');
  gmBakOld(m, m.querySelector('#gm-bl-bak')); }
/* ★ v1.687.0(2026-12-21・老師「確認同一個檔案不會被進度少的蓋過」)作品被比較小(進度少)的版本蓋掉前,同步引擎會把雲端那份另存 _bak_<id>_<時間>.json。
   這裡列出美術設計師＋創藝工坊兩種的 _bak_,按「↩ 換回這版」= 先把現在那份也另存 _bak_ → 舊版寫回作品本體(時間改成現在)→ 清單 idx 改成現在、拿掉刪除記號 → 再讀一次確認。 */
function gmBakOld(m, el){ var bd = gmBakBase(m, 'dsg'), ba = gmBakBase(m, 'art'); if(!el || !bd || !ba) return; el.innerHTML = '<p>讀取中…</p>';
  sto(function(s){ if(!s){ el.innerHTML = '<p>雲端連不上。</p>'; return; } var rows = [];
    Promise.all([bd, ba].map(function(b){ return s.ref(b.base).listAll().then(function(r){ return Promise.all(r.items.filter(function(it){ return /^_bak_.+_\d+\.json$/.test(it.name); }).map(function(it){
      var mm = it.name.match(/^_bak_(.+)_(\d+)\.json$/); return gmOrphJ(it).then(function(rec){ rows.push({ b: b, it: it, id: mm[1], t: +mm[2], rec: rec }); }, function(){}); })); }, function(){}); })).then(function(){
      if(!rows.length){ el.innerHTML = '<p>✅ 沒有被蓋掉的舊版。</p>'; return; }
      rows.sort(function(a, b){ return b.t - a.t; });
      var h = '', i, w, ttl, ops;
      for(i = 0; i < rows.length; i++){ w = rows[i]; ttl = w.rec.title || w.rec.nm || w.rec.name || w.id; ops = w.rec.d ? (w.rec.d.ops | 0) : 0;
        h += '<div class="lvcard"><span class="nm">' + (w.b.kind === 'dsg' ? '🧑‍🎨 ' : '🎨 ') + esc(String(ttl)) + ' <span class="asub">舊版時間 ' + new Date(w.t).toLocaleString() + (ops ? '・' + ops + ' 步' : '') + '・' + Math.round(JSON.stringify(w.rec).length / 1024) + ' KB</span></span><button class="abtn go" data-bo="' + i + '">↩ 換回這版</button></div>'; }
      el.innerHTML = h;
      el.onclick = function(e){ var t = upFind(e.target, 'data-bo'); if(!t) return; e.stopPropagation(); var w = rows[+t.getAttribute('data-bo')];
        if(!window.confirm('要把這件作品換回 ' + new Date(w.t).toLocaleString() + ' 的舊版嗎?\n(現在那份會先另存,不會不見)')) return;
        t.disabled = true; t.textContent = '換回中…';
        var now = Date.now(), ref = s.ref(w.b.base + '/' + w.id + '.json');
        gmOrphJ(ref).then(function(cur){ return s.ref(w.b.base + '/_bak_' + w.id + '_' + ((+cur[w.b.tf]) || now - 1) + '.json').putString(JSON.stringify(cur), 'raw', { contentType: 'application/json' }); }, function(){ return null; }).then(function(){
          var rec = JSON.parse(JSON.stringify(w.rec)); rec[w.b.tf] = now; return ref.putString(JSON.stringify(rec), 'raw', { contentType: 'application/json', customMetadata: { t: String(now) } }); }).then(function(){
          return gmOrphJ(s.ref(w.b.base + '/_sync.json')).then(function(c){ return c; }, function(){ return null; }); }).then(function(c){
          c = c || { v: 1, uid: w.b.uid, idx: {}, del: {} }; if(!c.idx) c.idx = {}; if(!c.del) c.del = {}; c.idx[w.id] = now; delete c.del[w.id];
          return s.ref(w.b.base + '/_prerestore_' + now + '.json').putString(JSON.stringify(c), 'raw', { contentType: 'application/json' }).then(function(){ return s.ref(w.b.base + '/_sync.json').putString(JSON.stringify(c), 'raw', { contentType: 'application/json' }); }); }).then(function(){
          return gmOrphJ(s.ref(w.b.base + '/_sync.json')); }).then(function(chk){ if(!(chk && chk.idx && +chk.idx[w.id] === now)) throw { code: 'not-saved' };
          t.textContent = '✅ 已換回'; toast('✅ 已換回舊版,學生下次打開/同步就會看到'); })['catch'](function(e2){ t.disabled = false; t.textContent = '↩ 換回這版'; toast(gmBakErr(String((e2 && (e2.code || e2.message)) || e2)).replace(/<[^>]*>/g, '')); }); };
    }); }); }
function gmOrphList(m, kf, el){ var b = gmBakBase(m, kf); el = el || m.querySelector('#gm-bl'); if(!el) return; if(!b){ el.innerHTML = '<p>請貼上正確的學生 uid。</p>'; return; }
  el.innerHTML = '<p>讀取中…</p>';
  sto(function(s){ if(!s){ el.innerHTML = '<p>雲端連不上。</p>'; return; }
    var cat = null;
    gmOrphJ(s.ref(b.base + '/_sync.json')).then(function(c){ cat = c || {}; }, function(){ cat = {}; }).then(function(){ return s.ref(b.base).listAll(); }).then(function(r){
      var idx = cat.idx || {}, del = cat.del || {}, ids = [], i, nm;
      for(i = 0; i < r.items.length; i++){ nm = r.items[i].name; if(!/\.json$/.test(nm) || nm.charAt(0) === '_') continue; nm = nm.replace(/\.json$/, ''); if(!idx.hasOwnProperty(nm)) ids.push(nm); }
      if(!ids.length){ el.innerHTML = '<p>✅ 這位學生雲端上的作品都在清單裡,沒有不見的。</p>'; return; }
      var rows = [], left = ids.length;
      ids.forEach(function(id, k){ gmOrphJ(s.ref(b.base + '/' + id + '.json')).then(function(rec){ rows[k] = { id: id, rec: rec }; }, function(){ rows[k] = { id: id, rec: null }; }).then(function(){ if(--left) return;
        var h = '<div class="asub">雲端有圖、但學生清單上看不到的作品(' + ids.length + ' 件)。勾選要找回的,按下面的按鈕。學生下次打開/同步就會出現。</div>', j, w, t, ttl, ops;
        for(j = 0; j < rows.length; j++){ w = rows[j]; t = w.rec ? (w.rec[b.tf] || w.rec.at || w.rec.t || 0) : 0; ttl = w.rec ? (w.rec.title || w.rec.nm || w.rec.name || '(沒有名字)') : '(讀不到內容)'; ops = w.rec && w.rec.d ? (w.rec.d.ops | 0) : 0;
          h += '<label class="lvcard" style="display:flex;gap:1.2vmin;align-items:center;cursor:pointer"><input type="checkbox" data-oid="' + esc(w.id) + '"' + (w.rec ? ' checked' : ' disabled') + '><span class="nm">' + esc(String(ttl)) + ' <span class="asub">' + (t ? new Date(t).toLocaleString() : '') + (ops ? '・' + ops + ' 步' : '') + (del.hasOwnProperty(w.id) ? '・曾被標成刪除(' + new Date(del[w.id]).toLocaleString() + ')' : '・沒登記在清單上') + '</span></span></label>'; }
        h += '<button class="abtn go gm-orgo">↩ 找回勾選的作品</button>';
        el.innerHTML = h;
        el.querySelector('.gm-orgo').onclick = function(ev){ ev.stopPropagation(); var cbs = el.querySelectorAll('input[data-oid]:checked'), pick = [], q; for(q = 0; q < cbs.length; q++) pick.push(cbs[q].getAttribute('data-oid'));
          if(!pick.length){ toast('請先勾選要找回的作品'); return; }
          if(!window.confirm('要把勾選的 ' + pick.length + ' 件作品找回給 ' + b.uid + ' 嗎?\n(現在的作品不會被改;會先另存一份目前的清單)')) return;
          var bt = this; bt.disabled = true; bt.textContent = '找回中…';
          gmOrphRestore(s, b, pick, function(r, c){ if(!r){ bt.disabled = false; bt.textContent = '↩ 找回勾選的作品'; toast(gmBakErr(c).replace(/<[^>]*>/g, '')); return; }
            bt.textContent = '✅ 已找回 ' + r.ok.length + ' 件'; toast('✅ 找回 ' + r.ok.length + ' 件,學生下次打開就會出現(原清單另存:' + r.back + ')'); }); };
      }); });
    })['catch'](function(e){ el.innerHTML = '<p>' + gmBakErr(String((e && (e.code || e.message)) || e)) + '</p>'; }); }); }
/* ★ v1.4.20(2026-12-09・老師「莊允樂的美術設計師作品有兩張沒有同步到雲端。讓老師可以一鍵復原」)
   ⚡ 一鍵找回全部不見的作品:輸入學生 → 按一下 ⇒ 美術設計師作品＋創藝工坊作品一起查,
   「雲端有作品本體、清單上沒登記」的全部找回(學生自己按刪除的〔清單上有刪除記號〕不動,要找回那種請用 🔎 逐件勾選)。
   找回前列出作品名稱請老師確認一次;找回做法同 gmOrphRestore(先另存目前清單、只加不刪、寫完再讀一次確認)。 */
function gmOrphScan(s, b, cb){ var cat = {};
  gmOrphJ(s.ref(b.base + '/_sync.json')).then(function(c){ cat = c || {}; }, function(){ cat = {}; }).then(function(){ return s.ref(b.base).listAll(); }).then(function(r){
    var idx = cat.idx || {}, del = cat.del || {}, ids = [], i, nm;
    for(i = 0; i < r.items.length; i++){ nm = r.items[i].name; if(!/\.json$/.test(nm) || nm.charAt(0) === '_') continue; nm = nm.replace(/\.json$/, ''); if(!idx.hasOwnProperty(nm) && !del.hasOwnProperty(nm)) ids.push(nm); }
    if(!ids.length){ cb(null, []); return; }
    var rows = [], left = ids.length;
    ids.forEach(function(id, k){ gmOrphJ(s.ref(b.base + '/' + id + '.json')).then(function(rec){ rows[k] = { id: id, rec: rec }; }, function(){ rows[k] = { id: id, rec: null }; }).then(function(){ if(--left) return;
      cb(null, rows.filter(function(w){ return !!w.rec; })); }); });
  })['catch'](function(e){ cb(String((e && (e.code || e.message)) || e), null); }); }
function gmOrphAll(m){ var el = m.querySelector('#gm-bl'); if(!el) return;
  var bd = gmBakBase(m, 'dsg'), ba = gmBakBase(m, 'art'); if(!bd || !ba){ el.innerHTML = '<p>請輸入學生姓名、學號或 uid。</p>'; return; }
  var who = String((m.querySelector('#gm-bw') || {}).textContent || '').replace(/^\s*👤\s*/, '') || bd.uid;
  el.innerHTML = '<p>⚡ 查詢中…</p>';
  sto(function(s){ if(!s){ el.innerHTML = '<p>雲端連不上。</p>'; return; }
    gmOrphScan(s, bd, function(e1, rd){ gmOrphScan(s, ba, function(e2, ra){
      if(e1 && e2){ el.innerHTML = '<p>' + gmBakErr(e1) + '</p>'; return; }
      rd = rd || []; ra = ra || [];
      var nm = function(w){ return String(w.rec.title || w.rec.nm || w.rec.name || '(沒有名字)'); };
      if(!rd.length && !ra.length){ el.innerHTML = '<p>✅ ' + esc(who) + ' 雲端上的作品都在清單裡,沒有不見的。</p>' + (e1 || e2 ? '<p class="asub">(有一種作品讀不到:' + esc(e1 || e2) + ')</p>' : ''); return; }
      var msg = '要把 ' + who + ' 不見的作品全部找回嗎?\n' + (rd.length ? '\n🧑‍🎨 美術設計師作品 ' + rd.length + ' 件:' + rd.map(nm).join('、') : '') + (ra.length ? '\n🎨 創藝工坊作品 ' + ra.length + ' 件:' + ra.map(nm).join('、') : '') + '\n\n(現在的作品不會被改;會先另存一份目前的清單)';
      el.innerHTML = '<p>找到不見的作品:美術設計師 ' + rd.length + ' 件、創藝工坊 ' + ra.length + ' 件。</p>';
      if(!window.confirm(msg)){ el.innerHTML += '<p class="asub">已取消,沒有改任何東西。</p>'; return; }
      el.innerHTML = '<p>↩ 找回中…</p>';
      var out = [], bad = [];
      function one(b, rows, lbl, nx){ if(!rows.length){ nx(); return; }
        gmOrphRestore(s, b, rows.map(function(w){ return w.id; }), function(r, c){
          if(r){ var got = rows.filter(function(w){ return r.ok.indexOf(w.id) >= 0; }); out.push(lbl + ' ' + r.ok.length + ' 件:' + got.map(nm).join('、')); if(r.ok.length < rows.length) bad.push(lbl + ' 有 ' + (rows.length - r.ok.length) + ' 件沒找回'); }
          else bad.push(lbl + ':' + gmBakErr(c).replace(/<[^>]*>/g, ''));
          nx(); }); }
      one(bd, rd, '🧑‍🎨 美術設計師作品', function(){ one(ba, ra, '🎨 創藝工坊作品', function(){
        el.innerHTML = (out.length ? '<p>✅ 已找回 ' + esc(who) + ' 的作品,學生下次打開/同步就會出現:</p><ul>' + out.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + (bad.length ? '<p style="color:#c0392b">⚠ ' + esc(bad.join(';')) + '</p>' : '');
        toast(out.length ? '✅ 已找回作品' : '⚠ 沒有找回成功'); }); });
    }); }); }); }
function gmOrphRestore(s, b, pick, cb){ var t = Date.now(), back = '_prerestore_' + t + '.json', cur = null, ok = [];
  function code(e){ return String((e && (e.code || e.message)) || e || ''); }
  gmOrphJ(s.ref(b.base + '/_sync.json')).then(function(c){ cur = c; }, function(){ cur = null; }).then(function(){
    return s.ref(b.base + '/' + back).putString(JSON.stringify(cur || {}), 'raw', { contentType: 'application/json' }); }).then(function(){
    var i = 0; function nx(){ if(i >= pick.length) return Promise.resolve(); var id = pick[i++], ref = s.ref(b.base + '/' + id + '.json');
      return gmOrphJ(ref).then(function(rec){ if(!rec || (rec.id && rec.id !== id)) throw { code: 'bad-rec' }; rec[b.tf] = t; return ref.putString(JSON.stringify(rec), 'raw', { contentType: 'application/json' }); }).then(function(){ ok.push(id); }, function(){}).then(nx); }
    return nx(); }).then(function(){
    /* 寫目錄前再讀一次最新的(學生可能剛好在同步),只加不刪 */
    return gmOrphJ(s.ref(b.base + '/_sync.json')).then(function(c){ return c; }, function(){ return cur; }); }).then(function(m){
    m = m || { v: 1, uid: b.uid, idx: {}, del: {} }; if(!m.idx) m.idx = {}; if(!m.del) m.del = {};
    ok.forEach(function(id){ m.idx[id] = t; delete m.del[id]; });
    if(!ok.length) return null;
    return s.ref(b.base + '/_sync.json').putString(JSON.stringify(m), 'raw', { contentType: 'application/json' }).then(function(){ return gmOrphJ(s.ref(b.base + '/_sync.json')); }); }).then(function(chk){
    if(ok.length && !(chk && chk.idx && ok.every(function(id){ return chk.idx.hasOwnProperty(id); }))) throw { code: 'not-saved(寫入後再讀,清單沒有變)' };
    cb({ ok: ok, back: back }, null); })['catch'](function(e){ cb(null, code(e)); }); }
/* ★ v1.639.0(2026-12-11・老師「照建議做」林誼睿案)📋 清單落後掃描＋一鍵補正:
   作品本體已經是新版(上傳時附的作品時間 customMetadata.t 比清單 idx 新),清單卻還記舊時間 ⇒ 別台平板以為自己已是最新、看到舊版。
   輸入框有學生 ⇒ 只查他;空白 ⇒ 查全校(創藝工坊名冊 artPlayers 上的人)。美術設計師、創藝工坊兩種都查;順便數「本體在、清單沒登記」的(用 ⚡ 一鍵找回處理)。
   補正 = 先把目前清單另存 _prerestore_<時間>.json → 寫入前再讀一次最新清單 → 只把落後的那幾件改成本體的作品時間(有比較新的刪除記號的不動)→ 寫完再讀一次確認。
   不改作品本體、不刪任何東西、學生自己刪的不會回來。 */
function gmLagScan(s, base, cb){ var cat = {};
  gmOrphJ(s.ref(base + '/_sync.json')).then(function(c){ cat = c || {}; }, function(){ cat = {}; }).then(function(){ return s.ref(base).listAll(); }).then(function(r){
    var idx = cat.idx || {}, del = cat.del || {}, its = [], orph = 0, i, nm;
    for(i = 0; i < r.items.length; i++){ nm = r.items[i].name; if(!/\.json$/.test(nm) || nm.charAt(0) === '_') continue; nm = nm.replace(/\.json$/, '');
      if(!idx.hasOwnProperty(nm)){ if(!del.hasOwnProperty(nm)) orph++; continue; } its.push({ id: nm, ref: r.items[i] }); }
    if(!its.length){ cb(null, { stale: [], orph: orph }); return; }
    var out = [], left = its.length;
    its.forEach(function(w){ w.ref.getMetadata().then(function(md){ var mt = +((md && md.customMetadata && md.customMetadata.t) || 0), it = +idx[w.id] || 0;
        if(mt && mt > it + 1000 && !((+del[w.id] || 0) >= mt)) out.push({ id: w.id, it: it, mt: mt }); }, function(){}).then(function(){ if(--left === 0) cb(null, { stale: out, orph: orph }); }); });
  })['catch'](function(e){ cb(String((e && (e.code || e.message)) || e), null); }); }
function gmLagFix(s, base, rows, cb){ var t = Date.now(), back = '_prerestore_' + t + '.json', cur = null, ch = [];
  function code(e){ return String((e && (e.code || e.message)) || e || ''); }
  gmOrphJ(s.ref(base + '/_sync.json')).then(function(c){ cur = c; }).then(function(){
    return s.ref(base + '/' + back).putString(JSON.stringify(cur || {}), 'raw', { contentType: 'application/json' }); }).then(function(){
    return gmOrphJ(s.ref(base + '/_sync.json')); }).then(function(m){   /* 寫入前再讀一次(學生可能剛好在同步) */
    if(!m || !m.idx) throw { code: 'no-catalog' }; if(!m.del) m.del = {};
    rows.forEach(function(w){ if(!((+m.idx[w.id] || 0) >= w.mt) && !((+m.del[w.id] || 0) >= w.mt)){ m.idx[w.id] = w.mt; ch.push(w.id); } });
    if(!ch.length) return null;
    return s.ref(base + '/_sync.json').putString(JSON.stringify(m), 'raw', { contentType: 'application/json', customMetadata: { mgv: String(String(window.MG_VER || '').replace(/^v?(\d+)\.(\d+).*$/, function(_, a, b){ return (+a) * 1000 + (+b); })) } }).then(function(){ return gmOrphJ(s.ref(base + '/_sync.json')); }); }).then(function(chk){
    if(ch.length && !(chk && chk.idx && rows.every(function(w){ return ch.indexOf(w.id) < 0 || (+chk.idx[w.id] || 0) >= w.mt; }))) throw { code: 'not-saved(寫入後再讀,清單沒有變)' };
    cb({ ok: ch, back: back }, null); })['catch'](function(e){ cb(null, code(e)); }); }
function gmLagAll(m){ var el = m.querySelector('#gm-bl'); if(!el) return;
  var q = String((m.querySelector('#gm-bu') || {}).value || '').trim(), fb = B.fbNow ? B.fbNow() : null;
  function run(list){ el.innerHTML = '<p>📋 查詢中… 0 / ' + list.length + ' 位</p>';
    sto(function(s){ if(!s){ el.innerHTML = '<p>雲端連不上。</p>'; return; }
      var jobs = [], rows = [], orph = [], errs = 0, done = 0, i = 0;
      list.forEach(function(p){ [['dsg', 'designDrafts/', '🧑‍🎨 美術設計師'], ['art', 'artWorks/', '🎨 創藝工坊']].forEach(function(k){ jobs.push({ p: p, base: k[1] + p.uid, lb: k[2] }); }); });
      function nx(){ if(i >= jobs.length) return; var j = jobs[i++];
        gmLagScan(s, j.base, function(e, r){ done++; if(e) errs++; else { r.stale.forEach(function(w){ rows.push({ p: j.p, base: j.base, lb: j.lb, w: w }); }); if(r.orph) orph.push(j.p.nm + ' ' + j.lb + ' ' + r.orph + ' 件'); }
          var pe = el.querySelector('p'); if(pe && done < jobs.length) pe.textContent = '📋 查詢中… ' + Math.ceil(done / 2) + ' / ' + list.length + ' 位';
          if(done === jobs.length) show(); else nx(); }); }
      for(var c = 0; c < 8; c++) nx();
      function show(){ var h = '', r;
        if(!rows.length) h += '<p>✅ ' + (list.length > 1 ? '全校 ' + list.length + ' 位' : esc(list[0].nm)) + ':沒有清單落後的作品。</p>';
        else { h += '<p>找到 <b>' + rows.length + '</b> 件清單落後(雲端是新版,清單還記舊時間 ⇒ 別台平板看到舊版):</p><ul>';
          for(r = 0; r < rows.length; r++) h += '<li>' + esc(rows[r].p.nm) + ' ' + rows[r].lb + ' <span class="asub">' + esc(rows[r].w.id) + ':清單 ' + new Date(rows[r].w.it).toLocaleString() + ' → 本體 ' + new Date(rows[r].w.mt).toLocaleString() + '</span></li>';
          h += '</ul><button class="abtn go gm-lagfix">⚡ 一鍵補正這 ' + rows.length + ' 件</button>'; }
        if(orph.length) h += '<p class="asub">另外有「雲端有、清單沒登記」的作品(請用 ⚡ 一鍵找回):' + esc(orph.join('、')) + '</p>';
        if(errs) h += '<p class="asub">有 ' + errs + ' 個資料夾讀不到(可能還沒有作品,或規則沒給老師權限)。</p>';
        el.innerHTML = h;
        var bt = el.querySelector('.gm-lagfix'); if(!bt) return;
        bt.onclick = function(ev){ ev.stopPropagation(); if(!window.confirm('要把這 ' + rows.length + ' 件作品的清單時間改成雲端本體的時間嗎?\n(作品本體不會改、不會刪任何東西;每位學生會先另存一份目前的清單)')) return;
          bt.disabled = true; bt.textContent = '補正中…';
          var by = {}, keys = [], ok = 0, bad = []; rows.forEach(function(x){ if(!by[x.base]){ by[x.base] = { nm: x.p.nm + ' ' + x.lb, rows: [] }; keys.push(x.base); } by[x.base].rows.push(x.w); });
          (function one(n){ if(n >= keys.length){ bt.textContent = '✅ 已補正 ' + ok + ' 件'; if(bad.length) el.innerHTML += '<p style="color:#c0392b">⚠ ' + esc(bad.join(';')) + '</p>'; toast(ok ? '✅ 已補正 ' + ok + ' 件,學生下次同步就會拿到新版' : '⚠ 沒有補正成功'); return; }
            var g = by[keys[n]]; gmLagFix(s, keys[n], g.rows, function(res, c){ if(res) ok += res.ok.length; else bad.push(g.nm + ':' + gmBakErr(c).replace(/<[^>]*>/g, '')); one(n + 1); }); })(0); }; } }); }
  if(q){ gmWhoThen(m, function(){ var u = String((m.querySelector('#gm-bu') || {}).value || '').trim(); run([{ uid: u, nm: String((m.querySelector('#gm-bw') || {}).textContent || '').replace(/^\s*👤\s*/, '') || u }]); }); return; }
  if(!fb){ el.innerHTML = '<p>雲端還沒連上,請稍等再試。</p>'; return; }
  el.innerHTML = '<p>讀取名單中…</p>';
  fb.db.collection('artPlayers').get().then(function(qs){ var list = []; qs.forEach(function(d){ list.push({ uid: d.id, nm: String((d.data() || {}).name || d.id) }); }); if(!list.length){ el.innerHTML = '<p>名單是空的。</p>'; return; } run(list); },
    function(e){ el.innerHTML = '<p>' + gmBakErr(String((e && (e.code || e.message)) || e)) + '</p>'; }); }
function gmPanel(tab){
  if(!isGm()) return;
  /* ★ v1.4.52(2026-12-26・老師「老師台統一放在首頁右上角」)分頁列由 teacher_desk.html 畫,這裡只畫內容 */
  var fb = B.fbNow ? B.fbNow() : null, h = '<div id="art-gm">';
  tab = tab || 'list';
  if(window.TDESK) window.TDESK.mark('a', tab);
  if(tab === 'new'){
    h += '<div class="scard">類型:<select id="gm-type"><option value="contest">⚔️ 比賽(限時、要代碼)</option><option value="week">🗓 每週主題(全校交件)</option><option value="hw">📥 作業上傳區(學生從作品庫直接交)</option></select><div class="asub" id="gm-hwtip" style="display:none">📥 作業:學生在 🎨 畫室作品庫,每件作品「⬇️ 下載圖片」旁邊按「📤 交作業」就交到這裡;老師在活動列表按「📋 看繳交」看誰交了、點圖看大圖。作業不評分、不發積分,下面的「系統評分項目/畫布」不用管。</div></div>';
    h += '<div class="scard">標題:<input type="text" id="gm-title" maxlength="20" placeholder="例:我的夢想小屋"></div>';
    h += '<div class="scard">題目說明:<input type="text" id="gm-ask" maxlength="60" style="width:100%" placeholder="例:用互補色畫一間會讓人想走進去的店"></div>';
    h += '<div class="scard">系統評分項目:<select id="gm-task"><option value="free">自由主題(只評完成度)</option><option value="gray5">明暗五階</option><option value="complement">互補色</option><option value="thirds">三分法構圖</option><option value="media3">三種筆觸</option><option value="dots">點描</option></select>'
       + ' 畫布:<select id="gm-ratio"><option>4:3</option><option>1:1</option><option>3:4</option><option>16:9</option></select></div>';
    h += '<div class="scard">時間:<select id="gm-mins"><option value="5">5 分鐘</option><option value="10">10 分鐘</option><option value="15" selected>15 分鐘</option><option value="20">20 分鐘</option><option value="30">30 分鐘</option><option value="4320">3 天</option><option value="7200">5 天</option><option value="10080">7 天</option><option value="20160">14 天</option></select>'
       + '<div class="asub">比賽建議 5~30 分鐘;每週主題建議 5~7 天。截止時間以伺服器時間計算,學生改平板時鐘沒有用。</div></div>';
    h += '<button class="abtn go" id="gm-create">✅ 建立並開始</button>';
  } else if(tab === 'set'){
    h += '<div class="scard">🏘 班級榜最低參加人數:<input type="text" id="gm-min" inputmode="numeric" maxlength="2" style="width:10vmin;text-align:center" value="' + minClass() + '"> 人<div class="asub">參加人數未達門檻的班級不給名次(第 17 項)。</div></div><button class="abtn go" id="gm-save">💾 儲存設定</button>';
  } else if(tab === 'bak'){   /* ★ 夜間監督 sup/art-20261208 每日備份(老師 12-08「要」):查學生最近 7 天的作品目錄備份、把不見/誤刪的作品找回 */
    h += '<div class="scard">學生:<input type="text" id="gm-bu" maxlength="64" style="width:60%" placeholder="姓名、學號(lsps110064)、班級座號(605 16)或 uid"> <span id="gm-bw" style="color:#7a5"></span> <select id="gm-bk"><option value="art">🎨 創藝工坊作品</option><option value="dsg">🧑‍🎨 美術設計師作品</option></select> <button class="abtn go" id="gm-bq">🔍 查備份</button> <button class="abtn" id="gm-bo">🔎 找回不在清單上的作品</button> <button class="abtn go" id="gm-ball">⚡ 一鍵找回全部不見的作品</button> <button class="abtn" id="gm-blag">📋 清單落後掃描(空白=全校)</button>' +
         '<div class="asub">學生每天第一次和雲端同步成功時自動備份一次,保留最近 7 天。還原只會「找回備份那天有、現在不見的作品」,現在的作品一件都不會被改或刪;還原前會先把現在的目錄另存一份。</div></div><div id="gm-bl"></div>';
  } else h += '<p>讀取中…</p>';
  h += '</div>';
  modal(h, [], { cls: 'tdpanel', onOpen: function(m){
    if(m.querySelector('#gm-bq')) m.querySelector('#gm-bq').onclick = function(ev){ ev.stopPropagation(); gmWhoThen(m, gmBakList); };
    if(m.querySelector('#gm-bo')) m.querySelector('#gm-bo').onclick = function(ev){ ev.stopPropagation(); gmWhoThen(m, gmOrphBoth); };   /* ★ v1.4.17 */
    if(m.querySelector('#gm-ball')) m.querySelector('#gm-ball').onclick = function(ev){ ev.stopPropagation(); gmWhoThen(m, gmOrphAll); };   /* ★ v1.4.20 */
    if(m.querySelector('#gm-blag')) m.querySelector('#gm-blag').onclick = function(ev){ ev.stopPropagation(); gmLagAll(m); };   /* ★ v1.639.0 清單落後掃描＋一鍵補正 */
    if(m.querySelector('#gm-type')) m.querySelector('#gm-type').onchange = function(){ m.querySelector('#gm-mins').value = this.value === 'week' || this.value === 'hw' ? '10080' : '15'; var ht = m.querySelector('#gm-hwtip'); if(ht) ht.style.display = this.value === 'hw' ? '' : 'none'; };
    if(m.querySelector('#gm-create')) m.querySelector('#gm-create').onclick = function(ev){ ev.stopPropagation(); gmCreate(m); };
    if(m.querySelector('#gm-save')) m.querySelector('#gm-save').onclick = function(ev){ ev.stopPropagation(); var v = clamp(parseInt(m.querySelector('#gm-min').value, 10) || D.CLASS_MIN, 1, 30), u = user(), f = FV();
      fb.db.collection('gameConfig').doc('artGm').set({ minClass: v, updatedAt: f ? f.serverTimestamp() : now(), updatedBy: String((u && u.email) || '') }, { merge: true }).then(function(){ A.gm = A.gm || {}; A.gm.minClass = v; toast('💾 已儲存:班級榜至少 ' + v + ' 人'); })['catch'](function(){ toast('儲存失敗'); }); };
  } });
  if(tab === 'list' && fb) gmList();
  if(tab === 'wish' && fb) wishGm();
}
function gmCreate(m){
  var fb = B.fbNow ? B.fbNow() : null, f = FV(), u = user(), type = m.querySelector('#gm-type').value, title = String(m.querySelector('#gm-title').value || '').trim().slice(0, 20), ask = String(m.querySelector('#gm-ask').value || '').trim().slice(0, 60),
      task = m.querySelector('#gm-task').value, ratio = m.querySelector('#gm-ratio').value, mins = clamp(parseInt(m.querySelector('#gm-mins').value, 10) || 15, 1, 20160), id, code, TS;
  if(!title){ toast('請輸入標題'); return; }
  if(!fb || !f){ toast('要連上網路'); return; }
  TS = window.firebase.firestore.Timestamp;
  srvSync(function(){
    id = 'e' + dayKey() + Math.random().toString(36).slice(2, 7).replace(/[^a-z0-9]/g, 'x');
    code = type === 'contest' ? String(1000 + Math.floor(Math.random() * 9000)) : '';
    fb.db.collection('artEvents').doc(id).set({ type: type, title: title, ask: ask || title, task: task, ratio: ratio, mins: mins, code: code, state: 'open', revealed: false,
      by: String((u && u.email) || ''), at: f.serverTimestamp(), startAt: f.serverTimestamp(), endAt: TS.fromMillis(srvNow() + mins * 60000) }).then(function(){
      sfx('sfx-clap', 0.4);
      modal('<h3>✅ 已開始</h3><p>' + (type === 'contest' ? '⚔️ 比賽「' + esc(title) + '」,請把<b>比賽代碼</b>告訴學生:</p><div style="text-align:center;font-size:12vmin;font-weight:900;letter-spacing:2vmin">' + code + '</div>' : (type === 'hw' ? '📥 作業上傳區「' + esc(title) + '」開好了。學生到 🎨 畫室作品庫,在作品「⬇️ 下載圖片」旁邊按「📤 交作業」就能上傳;村子左下角也看得到這個作業。</p>' : '🗓 每週主題「' + esc(title) + '」已發布,全校學生在村子左下角都看得到。</p>')),[{ t: '到活動列表', cb: function(){ gmPanel('list'); } }]);
      evRefresh();
    })['catch'](function(e){ toast('建立失敗:' + ((e && e.code) || '')); });
  }, true);
}
/* ★ v1.627.0(老師 12-10「筆名改成姓名保護」)舊作品牆的拼裝筆名:學生端規則改不了(評分/公布後鎖住)⇒ GM 一鍵:
   讀 who/{uid}.nm(真名,只有 GM 讀得到)⇒ 遮成「陳○宏」⇒ 只更新 entries 的 pen。先列筆數,老師按確定才寫。 */
function maskNm(n){ n = String(n || '').replace(/^\s*\d{3,6}\s*/, '').replace(/\s+/g, ''); if(!/^[\u4e00-\u9fff·]{2,8}$/.test(n)) return ''; if(n.length === 2) return n.charAt(0) + '○'; return n.charAt(0) + new Array(n.length - 1).join('○') + n.charAt(n.length - 1); }
function gmPenFix(evs){
  var fb = B.fbNow ? B.fbNow() : null, todo = [], left = evs.length;
  if(!fb || !left){ toast('讀不到活動'); return; }
  toast('🔁 檢查作品牆名字中…');
  evs.forEach(function(ev){
    var col = fb.db.collection('artEvents').doc(ev.id);
    Promise.all([col.collection('entries').get(), col.collection('who').get()]).then(function(r){
      var who = {}; r[1].forEach(function(d){ who[d.id] = (d.data() || {}).nm || ''; });
      r[0].forEach(function(d){ var o = d.data() || {}, mk = maskNm(who[d.id]); if(mk && o.pen !== mk) todo.push({ ref: d.ref, from: o.pen || '', to: mk }); });
    })['catch'](function(){}).then(function(){ left--; if(left) return; 
      if(!todo.length){ modal('<p>✅ 作品牆名字都已經是姓名保護了,不用改。</p>', [{ t: '好', cb: function(){ gmPanel('list'); } }]); return; }
      var ex = todo.slice(0, 6).map(function(x){ return esc(x.from) + ' → ' + esc(x.to); }).join('<br>');
      confirmBox('要把 <b>' + todo.length + '</b> 筆作品牆名字換成姓名保護嗎?<br><span style="font-size:.9em;opacity:.8">' + ex + (todo.length > 6 ? '<br>…' : '') + '</span>', function(ok){
        if(!ok){ gmPanel('list'); return; }
        var i = 0, done = 0, bad = 0; (function next(){ if(i >= todo.length){ modal('<p>🔁 換好了:' + done + ' 筆' + (bad ? '(失敗 ' + bad + ' 筆)' : '') + '</p>', [{ t: '好', cb: function(){ gmPanel('list'); } }]); return; }
          var bt = fb.db.batch(), j; for(j = 0; j < 400 && i < todo.length; j++, i++) bt.update(todo[i].ref, { pen: todo[i].to });
          var n = j; bt.commit().then(function(){ done += n; next(); }, function(){ bad += n; next(); }); })(); });
    });
  });
}
function gmList(){
  var fb = B.fbNow ? B.fbNow() : null;
  fb.db.collection('artEvents').orderBy('at', 'desc').limit(15).get().then(function(snap){
    var a = [], h = '', el = $('art-gm');
    snap.forEach(function(d){ var o = evFromDoc(d); if(o.type !== 'wish3d') a.push(o); });
    if(!el) return;
    if(!a.length){ el.innerHTML = '<p>還沒有活動,按「➕ 開新活動」。</p>'; return; }
    a.forEach(function(ev){ var st = ev.state === 'open' ? (evLeft(ev) > 0 ? '🟢 收件中・' + evLeftTxt(ev) : '🟡 時間到') : (ev.state === 'review' ? '🟡 評分中' : '🔵 已公布');
      var isHw = ev.type === 'hw';   /* ★ v1.4.12 📥 作業:不評分、不公布、不發積分,只看繳交 */
      h += '<div class="lvcard"><span style="font-size:4vmin">' + (ev.type === 'contest' ? '⚔️' : (isHw ? '📥' : '🗓')) + '</span><span class="nm">' + esc(ev.title || '') + (ev.code ? ' <span class="asub">代碼 ' + esc(ev.code) + '</span>' : '') + '<div class="asub">' + (isHw ? (ev.state === 'open' && evLeft(ev) > 0 ? '🟢 收作業中・' + evLeftTxt(ev) : '🔴 已截止') + '・作業' : st + '・' + evTaskName(ev.task)) + '</div></span>'
        + (ev.state === 'open' ? '<button class="mini" data-ga="stop" data-id="' + ev.id + '">⏹ 截止</button>' : '')
        + '<button class="mini" data-ga="wall" data-id="' + ev.id + '">' + (isHw ? '📋 看繳交' : '🖼 ' + (ev.state === 'done' ? '結果' : '評分')) + '</button>'
        + (ev.state !== 'done' && !isHw ? '<button class="mini" data-ga="pub" data-id="' + ev.id + '">📣 公布</button>' : '') + '</div>'; });
    el.innerHTML = h + '<div class="lvcard" style="justify-content:space-between"><span class="nm">🔁 作品牆名字換成姓名保護<div class="asub">把這 15 個活動裡舊的拼裝筆名換成「陳○宏」(先列出要改幾筆,按確定才寫)</div></span><button class="mini" data-ga="penfix" data-id="-">🔁 檢查</button></div>';   /* ★ v1.627.0 */
    el.onclick = function(e){ var t = upFind(e.target, 'data-ga'), ev = null, i; if(!t) return; if(t.getAttribute('data-ga') === 'penfix'){ gmPenFix(a); return; }   /* ★ v1.627.0 */ for(i = 0; i < a.length; i++){ if(a[i].id === t.getAttribute('data-id')) ev = a[i]; } if(!ev) return;
      var act = t.getAttribute('data-ga');
      if(act === 'stop') confirmBox('截止「' + esc(ev.title) + '」的收件?', function(ok){ if(!ok){ gmPanel('list'); return; } fb.db.collection('artEvents').doc(ev.id).update({ state: 'review' }).then(function(){ toast('⏹ 已截止,可以開始評分'); gmPanel('list'); evRefresh(); }); });
      else if(act === 'wall'){ if(ev.type === 'hw') hwWall(ev); else gmWall(ev); }
      else if(act === 'pub') confirmBox('公布「' + esc(ev.title) + '」的結果?<br>公布後學生看得到分數與作品牆,並自動發積分(第 1 名 +' + D.EV_AWARD[ev.type === 'contest' ? 'contest' : 'week'][0] + ',完成作品 +' + D.EV_AWARD.done + ')。', function(ok){ if(ok) gmPublish(ev); else gmPanel('list'); });
    };
  })['catch'](function(){ var el = $('art-gm'); if(el) el.innerHTML = '<p>讀不到活動(請確認雲端規則已更新)。</p>'; });
}
/* ══ ★ v1.641.0(2026-12-11・老師「創藝工坊的老師台 新增把作品傳送到交給老師」)📤 傳給美術老師 ══
   老師台「📋 看繳交」(作業)與「🖼 評分/結果」(比賽/每週主題)上方選一位美術老師 ⇒ 每張作品「📤 傳」或「📤 全部傳送」,
   寫進美術設計師同一個收件匣 artSubmissions/{學生uid}_ev{活動id}_{老師代號}(kind:'art'),老師登入美術設計師就在「📥 交給我的作品」看到、評分、下載。
   ・大圖不複製:用活動原本的 artEvents/{活動}/{uid}.jpg 下載網址;沒有大圖的只傳小圖。
   ・同一份交件已經傳過 ⇒ 跳過;學生之後又重交(交件時間比較新)⇒ 第 N+1 版蓋掉舊的,舊評分變「舊版評分」(和設計師一樣)。
   ・只有 GM 能用(Firestore 規則追加:GM 可以替學生建立/更新 artSubmissions)。 */
function gmTkBar(){ return '<div class="scard" id="art-tkbar" style="display:flex;flex-wrap:wrap;gap:1vmin;align-items:center">📤 <b>傳給美術老師</b><select id="art-tk" style="font:inherit;padding:.3vmin .8vmin;border-radius:.8vmin"><option value="">讀取老師名單…</option></select><button class="mini" data-tka="all">📤 全部傳送</button><span id="art-tkst" class="asub"></span></div>'; }
function gmTkLoad(){
  var fb = B.fbNow ? B.fbNow() : null, s = $('art-tk');
  if(!fb || !s) return;
  fb.db.collection('gameConfig').doc('artTeachers').get().then(function(d){
    var L = (d && d.exists && (d.data() || {}).list) || {}, ks = Object.keys(L).filter(function(k){ return !!L[k]; }), last = lsGet('art_gm_tk');
    A.tkL = L; s = $('art-tk'); if(!s) return;
    ks.sort(function(x, y){ return String(L[x].nm || '').localeCompare(String(L[y].nm || ''), 'zh-Hant'); });
    s.innerHTML = ks.length ? (ks.length > 1 && !(last && L[last]) ? '<option value="">── 請選擇老師 ──</option>' : '') + ks.map(function(k){ return '<option value="' + esc(k) + '"' + (k === last ? ' selected' : '') + '>' + esc(L[k].nm || '老師') + (L[k].sub ? '(' + esc(L[k].sub) + ')' : '') + '</option>'; }).join('') : '<option value="">(還沒有美術老師名單,請到美術設計師設定)</option>';
  }, function(){ var s2 = $('art-tk'); if(s2) s2.innerHTML = '<option value="">讀不到老師名單</option>'; });
}
function gmTkPicked(){ var s = $('art-tk'), tk = s ? s.value : ''; if(!tk || !(A.tkL && A.tkL[tk])){ toast('請先選一位美術老師'); return ''; } lsSet('art_gm_tk', tk); return tk; }
function gmTkSend(ev, rows, tk, cb){
  var fb = B.fbNow ? B.fbNow() : null, f = FV(), R = window._STUDENT_ROSTER || {}, res = { ok: 0, same: 0, bad: 0 }, i = 0;
  if(!fb || !f || !isGm()){ toast('要用 GM 帳號、連上網路'); return; }
  function st(t){ var e = $('art-tkst'); if(e) e.textContent = t; }
  function next(){
    if(i >= rows.length){ cb(res); return; }
    var o = rows[i++], uid = o.uid, wt = o.at && o.at.toMillis ? o.at.toMillis() : (+o.at || 0), sid = uid + '_ev' + ev.id + '_' + tk, ref = fb.db.collection('artSubmissions').doc(sid), url = '', w = {};
    st('傳送中 ' + i + ' / ' + rows.length + '…');
    fb.db.collection('artEvents').doc(ev.id).collection('who').doc(uid).get().then(function(d){ w = d && d.exists ? (d.data() || {}) : {}; }, function(){}).then(function(){
      return o.url ? new Promise(function(res2){ sto(function(s){ if(!s){ res2(); return; } s.ref(o.url).getDownloadURL().then(function(u){ url = u; res2(); }, function(){ res2(); }); }); }) : null;
    }).then(function(){
      var e = R[String(w.em || '').toLowerCase()] || null, out = '';
      return fb.db.runTransaction(function(tx){ return tx.get(ref).then(function(d){
        var x = d && d.exists ? (d.data() || {}) : null, n;
        if(x && !(wt > (+x.wt || 0))){ out = 'same'; return; }
        n = { uid: uid, wid: 'ev' + ev.id, tk: tk, kind: 'art', title: String(ev.title || '創藝工坊作品').slice(0, 20), nm: String(w.nm || o.pen || '').slice(0, 40),
          cls: String(o.cls || (e && e['class']) || '').slice(0, 12), no: e ? ((+e.seatNo || +e.seat || 0) | 0) : 0, wt: wt, at: f.serverTimestamp(), ver: (x ? (x.ver | 0) : 0) + 1,
          img: String(o.url || ''), url: url || String(o.th || ''), th: String(o.th || '').slice(0, 79000), w: 0, h: 0, mv: 'art ' + VER_SHORT() };
        if(x){ if(x.g) n.pg = x.g; else if(x.pg) n.pg = x.pg; }
        tx.set(ref, n); out = 'ok';
      }); }).then(function(){ res[out || 'ok']++; });
    }).then(next, function(e){ res.bad++; try{ console.warn('[art→tch]', e && (e.code || e.message)); }catch(_e){} next(); });
  }
  next();
}
function VER_SHORT(){ try{ return String(ART_VER); }catch(e){ return ''; } }
function gmTkWire(ev, getRows){
  gmTkLoad();
  var bar = $('art-tkbar');
  if(!bar) return;
  bar.onclick = function(e){ var t = upFind(e.target, 'data-tka'); if(!t) return; var tk = gmTkPicked(); if(!tk) return;
    var rows = getRows().filter(function(o){ return !o.hidden; });
    if(!rows.length){ toast('還沒有作品可以傳'); return; }
    gmTkGo(ev, rows, tk); };
}
function gmTkGo(ev, rows, tk){
  var nm = (A.tkL && A.tkL[tk] && A.tkL[tk].nm) || '老師', bs = document.querySelectorAll('#art-tkbar button,[data-tk1]'), j;
  for(j = 0; j < bs.length; j++) bs[j].disabled = true;
  gmTkSend(ev, rows, tk, function(r){
    var e = $('art-tkst'), k;
    bs = document.querySelectorAll('#art-tkbar button,[data-tk1]'); for(k = 0; k < bs.length; k++) bs[k].disabled = false;
    if(e) e.textContent = '✅ 傳給 ' + nm + ':新傳 ' + r.ok + ' 件' + (r.same ? '、已經傳過 ' + r.same + ' 件(跳過)' : '') + (r.bad ? '、失敗 ' + r.bad + ' 件(請確認 Firestore 規則已更新)' : '');
    sfx(r.bad ? 'sfx-ng' : 'sfx-clap', 0.4);
  });
}
/* 老師評分牆:公布前作者一律隱藏(「作品 1、2、3…」,順序用活動 id 打亂),公布後才顯示筆名與真名 */
function gmWall(ev){
  var fb = B.fbNow ? B.fbNow() : null;
  modal('<h3>🖼 ' + esc(ev.title || '') + (ev.revealed ? '(已公布)' : '(作者隱藏中)') + '</h3>' + gmTkBar() + '<div id="art-gw"><p>讀取中…</p></div>', [{ t: '返回', cls: 'ghost', cb: function(){ gmPanel('list'); } }]);
  var who = {};
  function paint(a){
    var el = $('art-gw'), h = '<div class="wall">';
    if(!el) return;
    if(!a.length){ el.innerHTML = '<p>還沒有人交件。</p>'; return; }
    a.forEach(function(o, i){ var adj = o.adj | 0;
      h += '<div class="wcard"' + (o.hidden ? ' style="opacity:.45"' : '') + '><img src="' + esc(o.th || '') + '" alt="" data-big="' + esc(o.url || '') + '" style="cursor:zoom-in"><b>' + (ev.revealed ? esc(o.pen || '') + (who[o.uid] ? '<br><span class="asub">' + esc(who[o.uid]) + '</span>' : '') : '作品 ' + (i + 1)) + '</b><br>系統 ' + (o.sys | 0) + ' 分 ' + '★★★'.slice(0, o.st | 0)
        + '<br>老師 <b>' + (adj > 0 ? '+' : '') + adj + '</b> = <b>' + clamp((o.sys | 0) + adj, 0, 120) + '</b>' + (o.rank ? '・第 ' + o.rank + ' 名' : '') + '<div>';
      [-10, -5, 5, 10, 20].forEach(function(v){ h += '<button class="mini" data-adj="' + v + '" data-u="' + o.uid + '">' + (v > 0 ? '+' : '') + v + '</button>'; });
      h += '<button class="mini" data-adj="0" data-u="' + o.uid + '">歸零</button></div><div>';
      D.EV_TAGS.forEach(function(tg, ti){ h += '<button class="mini' + (o.tags && o.tags.indexOf(tg) >= 0 ? ' on' : '') + '" data-tag="' + ti + '" data-u="' + o.uid + '">' + tg + '</button>'; });
      h += '<button class="mini' + (o.hidden ? ' on' : '') + '" data-hide="1" data-u="' + o.uid + '">🙈 隱藏</button><button class="mini" data-tk1="' + o.uid + '">📤 傳給老師</button></div></div>'; });   /* ★ v1.641.0 */
    el.innerHTML = h + '</div>';
    el.onclick = function(e){
      var t = e.target, u, o = null, j, upd = {}, ref, tg;
      if(t.getAttribute && t.getAttribute('data-big') != null){ if(t.getAttribute('data-big')) sto(function(s){ if(s) s.ref(t.getAttribute('data-big')).getDownloadURL().then(function(url){ window.open(url, '_blank'); }, function(){ toast('大圖讀不到'); }); }); return; }
      if(upFind(t, 'data-tk1')){ var tk1 = gmTkPicked(), u1 = upFind(t, 'data-tk1').getAttribute('data-tk1'); if(tk1) gmTkGo(ev, a.filter(function(y){ return y.uid === u1; }), tk1); return; }   /* ★ v1.641.0 */
      t = upFind(t, 'data-u'); if(!t) return; u = t.getAttribute('data-u'); for(j = 0; j < a.length; j++){ if(a[j].uid === u) o = a[j]; } if(!o) return;
      if(t.getAttribute('data-adj') != null){ var v = +t.getAttribute('data-adj'); o.adj = v === 0 ? 0 : clamp((o.adj | 0) + v, -10, 20); upd.adj = o.adj; }
      else if(t.getAttribute('data-tag') != null){ tg = D.EV_TAGS[+t.getAttribute('data-tag')]; o.tags = (o.tags || []).slice(); if(o.tags.indexOf(tg) >= 0) o.tags.splice(o.tags.indexOf(tg), 1); else o.tags.push(tg); upd.tags = o.tags; }
      else if(t.getAttribute('data-hide') != null){ o.hidden = !o.hidden; upd.hidden = o.hidden; }
      ref = fb.db.collection('artEvents').doc(ev.id).collection('entries').doc(u);
      ref.update(upd).then(function(){}, function(){ toast('寫入失敗'); });
      sfx('sfx-tap', 0.25); paint(a);
    };
  }
  var A0 = [];
  gmTkWire(ev, function(){ return A0; });   /* ★ v1.641.0 */
  fb.db.collection('artEvents').doc(ev.id).collection('entries').get().then(function(snap){
    var a = A0, r = rng(hashStr(ev.id));
    snap.forEach(function(d){ var o = d.data() || {}; o.uid = d.id; o._k = r(); a.push(o); });
    a.sort(function(x, y){ return ev.revealed ? (((x.rank | 0) || 999) - ((y.rank | 0) || 999)) : (x._k - y._k); });
    if(ev.revealed) fb.db.collection('artEvents').doc(ev.id).collection('who').get().then(function(s2){ s2.forEach(function(d){ var w = d.data() || {}; who[d.id] = w.nm || w.em || ''; }); paint(a); }, function(){ paint(a); });
    else paint(a);
  })['catch'](function(){ var el = $('art-gw'); if(el) el.innerHTML = '<p>讀不到作品。</p>'; });
}
function gmPublish(ev){
  var fb = B.fbNow ? B.fbNow() : null, f = FV(), tbl = D.EV_AWARD[ev.type === 'contest' ? 'contest' : 'week'];
  fb.db.collection('artEvents').doc(ev.id).collection('entries').get().then(function(snap){
    var a = [], bts = [], bt = null, rk = 0, nOps = 0;
    function op(){ if(!bt || nOps >= 400){ bt = fb.db.batch(); bts.push(bt); nOps = 0; } nOps++; return bt; }   /* 一批最多 500 筆,全校主題要分批 */
    snap.forEach(function(d){ var o = d.data() || {}; o.uid = d.id; o.final = clamp((o.sys | 0) + (o.adj | 0), 0, 120); a.push(o); });
    a.sort(function(x, y){ return (x.hidden ? 1 : 0) - (y.hidden ? 1 : 0) || y.final - x.final; });
    a.forEach(function(o){ var award = 0, rank = 0; if(!o.hidden){ rk++; rank = rk; award = rank <= tbl.length ? tbl[rank - 1] : D.EV_AWARD.done; }
      op().update(fb.db.collection('artEvents').doc(ev.id).collection('entries').doc(o.uid), { final: o.final, rank: rank, award: award }); });
    var p = Promise.resolve();
    bts.forEach(function(b){ p = p.then(function(){ return b.commit(); }); });
    return p.then(function(){ return fb.db.collection('artEvents').doc(ev.id).update({ state: 'done', revealed: true, doneAt: f ? f.serverTimestamp() : now() }); }).then(function(){ ev.revealed = true; ev.state = 'done'; sfx('sfx-fanfare', 0.5); toast('📣 已公布 ' + a.length + ' 件作品的結果,積分會在學生下次進村子時自動入帳'); gmWall(ev); evRefresh(); });
  })['catch'](function(e){ toast('公布失敗:' + ((e && e.code) || '')); });
}

/* 第二階段才開放的入口(先說清楚,不做假按鈕) */
function phase2(what){ modal('<h3>🚧 ' + what + '</h3><p>這個功能在第二階段開放(合作房、老師開房、排行榜與獎勵、作品上傳與上架)。</p>'); }

/* ══ 關卡框架 ══ */
function shuffle(a){ var i, j, t; for(i = a.length - 1; i > 0; i--){ j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function starsByMiss(miss, rounds){ return D.RULES.starsByMiss(miss, rounds); }   /* ★ v1.613.0 ART_DB.RULES */   /* ★ v1.3.9(2026-12-02・老師選 A「讓 ⭐⭐ 比較好拿」)2 星容錯:錯 1/3 以內 → 錯一半以內 */
/* 通用拖曳:浮動複本跟著手指/滑鼠/筆;放開時用 elementFromPoint 找落點。長按不動 ⇒ onLong(看說明) */
function dragify(el, opt){
  el.addEventListener('pointerdown', function(e){
    if(e.button > 0) return;
    e.preventDefault();
    var pid = e.pointerId, sx = e.clientX, sy = e.clientY, ghost = null, moved = false, lt = 0, hot = null;
    /* ★ v1.1.0 第 9 項:拖到「可以放」的位置 ⇒ 那一格亮框(.drop) */
    function hotSet(x, y){ if(!opt.dropAttr) return; var t = document.elementFromPoint(x, y), d = t ? upFind(t, opt.dropAttr) : null; if(d === el) d = null; if(d && opt.dropOk && !opt.dropOk(d)) d = null;
      if(d === hot) return; try{ if(hot) hot.classList.remove('drop'); if(d) d.classList.add('drop'); }catch(_){} hot = d; }
    function mkGhost(){ ghost = el.cloneNode(true); ghost.className += ' art-drag'; ghost.removeAttribute('id'); ghost.style.width = el.offsetWidth + 'px'; ghost.style.height = el.offsetHeight + 'px'; ghost.style.left = sx + 'px'; ghost.style.top = sy + 'px'; ghost.style.position = 'fixed'; document.body.appendChild(ghost); el.style.opacity = '.35'; }
    if(opt.onLong) lt = setTimeout(function(){ if(!moved){ cleanup(); opt.onLong(); } }, 550);
    try{ el.setPointerCapture(pid); }catch(_){}
    function mv(ev){ if(ev.pointerId !== pid) return; if(!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 8){ moved = true; clearTimeout(lt); if(!opt.live) mkGhost(); if(opt.onStart) opt.onStart(); }
      if(!moved) return;
      if(ghost){ ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; }
      hotSet(ev.clientX, ev.clientY);
      if(opt.onMove) opt.onMove(ev.clientX, ev.clientY); }
    /* ★ v1.1.3(檢查報告第 2、17 項):監聽改掛 window ⇒ 被拖的那塊中途被重畫(innerHTML 換掉)也收得到放開,浮動複本一定會清掉;
       pointercancel / 失去捕捉 = 取消(不算放下);被拖的那塊已經不在畫面上 ⇒ 只清掉、不放下 */
    function cleanup(){ clearTimeout(lt); try{ if(hot) hot.classList.remove('drop'); }catch(_){} hot = null; window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel); el.removeEventListener('lostpointercapture', lost); if(ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost); ghost = null; el.style.opacity = ''; var q = DRAGS.indexOf(cleanup); if(q >= 0) DRAGS.splice(q, 1); }
    function up(ev){ if(ev.pointerId !== pid) return; var wasMoved = moved, alive = document.body.contains(el); cleanup(); if(!alive) return; if(!wasMoved){ if(opt.onTap) opt.onTap(); return; } var t = document.elementFromPoint(ev.clientX, ev.clientY); if(opt.onDrop) opt.onDrop(ev.clientX, ev.clientY, t); }
    function cancel(ev){ if(ev.pointerId !== pid) return; cleanup(); }
    function lost(ev){ if(ev.pointerId !== pid) return; setTimeout(function(){ if(DRAGS.indexOf(cleanup) >= 0 && !document.body.contains(el)) cleanup(); }, 0); }
    DRAGS.push(cleanup);
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cancel); el.addEventListener('lostpointercapture', lost);
  });
}
var DRAGS = [];
function dragsClear(){ var a = DRAGS.slice(), i; for(i = 0; i < a.length; i++){ try{ a[i](); }catch(_){} } DRAGS = []; var g = document.querySelectorAll('.art-drag'); for(i = 0; i < g.length; i++){ if(g[i].parentNode) g[i].parentNode.removeChild(g[i]); } }
window.addEventListener('blur', dragsClear);
document.addEventListener('visibilitychange', function(){ if(document.hidden) dragsClear(); });
function upFind(t, attr){ while(t && t.getAttribute){ if(t.getAttribute(attr) != null) return t; t = t.parentNode; } return null; }
/* ★ v1.1.6(2026-11-08・老師「藝術村上面這些項目看不懂是什麼,追加點一下會展開說明小視窗的設計」)
   頂部 HUD:🌈 恢復度、🎨 顏料、💡 靈感、🖌 畫材、⭐ 本週積分 —— 點一下在下方展開小說明框;再點同一顆、點小框或點別的地方就收起,8 秒後自動收起。 */
var _tipK = null, _tipTm = 0;
function tipClose(){ var e = $('art-tip'); if(e && e.parentNode) e.parentNode.removeChild(e); _tipK = null; if(_tipTm){ clearTimeout(_tipTm); _tipTm = 0; } }
function hudTipText(k){
  var r = resNow(), pct = restorePct();
  if(k === 'restore') return '<b>🌈 村子恢復度 ' + pct + '%</b><br>' + esc(T({ c: '褪色魔把藝術村的顏色吸走了!到工坊過關拿資源,再按「🏗 建造」把建築蓋回來,村子就會一點一點變回彩色。到 100% 就完全恢復囉!', p: '藝術村的色彩恢復進度。於工坊過關取得資源後,以「🏗 建造」修復建築即可提高恢復度,達 100% 即完全恢復。' }));
  if(k === 'paint' || k === 'idea' || k === 'mat'){
    var nm = D.RES[k].n, e = D.RES[k].e;
    return '<b>' + e + ' ' + esc(nm) + ':現在有 ' + Math.max(0, r[k] | 0) + '</b><br>' + esc(T({ c: '這是建造用的資源。在工坊過關、完成「📅 今日挑戰」都會得到,星星越多拿越多。按「🏗 建造」時會用掉' + nm + '、' + '把村子的建築和裝飾蓋起來。', p: '建造用資源。於工坊過關、完成每日挑戰可取得(星數越高越多);「🏗 建造」建築與裝飾時消耗。' })) + '<br><span style="opacity:.75">' + esc(T({ c: '三種資源:🎨 顏料、💡 靈感、🖌 畫材。', p: '資源共三種:🎨 顏料、💡 靈感、🖌 畫材。' })) + '</span>';
  }
  if(k === 'pts') return '<b>⭐ 本週藝術積分:' + weekPts() + '</b><br>' + esc(T({ c: '過關拿到的星星會變成積分(重玩只算比上次多的星星);有正確答案的關卡,每次過關還有「⚡答題表現分」:答對率越高、用的時間越短,分數越高(同一關每天最多 ' + D.PERF_PER_DAY + ' 次)。每天最多算 ' + capNow() + ' 分。每週一早上 8 點結算排行,前幾名在大對抗和荒島都有獎勵!按「🏆 排行」看看你的名次。', p: '關卡星數換算積分(重玩僅計增加之星數);有標準答案之關卡另計「答題表現分」,答對率越高、用時越短得分越高(同關每日至多 ' + D.PERF_PER_DAY + ' 次)。每日上限 ' + capNow() + ' 分。每週一 08:00 結算排行,獎勵同時發至大對抗與荒島,詳見「🏆 排行」。' }));
  return '';
}
function hudTip(k, el){
  var root = $('art-root'), box, rr, er, x, y, w;
  if(_tipK === k && $('art-tip')){ tipClose(); return; }
  tipClose();
  if(!root || !el) return;
  box = document.createElement('div'); box.id = 'art-tip';
  box.style.cssText = 'position:absolute;z-index:30;max-width:min(30em,86vw);box-sizing:border-box;background:#fffdf3;color:#3a2f45;border:3px solid #3a2f45;border-radius:14px;padding:.7em .9em;font-size:clamp(14px,2.3vmin,22px);line-height:1.55;box-shadow:0 6px 16px rgba(0,0,0,.3);font-weight:700;cursor:pointer';   /* 字級下限 14px:手機橫放也看得清楚 */
  if(A.style === 'p'){ box.style.background = '#14213d'; box.style.color = '#f4e9c8'; box.style.borderColor = '#c9a227'; }
  box.innerHTML = hudTipText(k) + '<div style="text-align:right;font-size:.8em;opacity:.6;margin-top:.3em">' + esc(T({ c: '點一下關起來', p: '點擊關閉' })) + '</div>';
  box.onclick = function(e){ e.stopPropagation(); tipClose(); };
  root.appendChild(box);
  rr = root.getBoundingClientRect(); er = el.getBoundingClientRect(); w = box.offsetWidth;
  x = er.left - rr.left; if(x + w > rr.width - 8) x = Math.max(8, rr.width - 8 - w);
  y = er.bottom - rr.top + 8;
  box.style.left = Math.round(x) + 'px'; box.style.top = Math.round(y) + 'px';
  _tipK = k; _tipTm = setTimeout(tipClose, 8000);
}
function shake(el){ if(!el || !el.animate) return; try{ el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-1.2vmin)' }, { transform: 'translateX(1.2vmin)' }, { transform: 'translateX(0)' }], { duration: 300 }); }catch(e){} }

function lvStart(id){
  var L = D.LEVELS[id], root = $('art-root'), el, ctx;
  if(!L || !root) return;
  lvClose(true);
  A.lv = { id: id, L: L, miss: 0, done: false, t0: now(), pz: 0 };   /* ★ v1.2.0 t0/pz 計時(看視窗的時間 pz 不算) */
  music('lv');   /* ★ v1.1.1 */
  el = document.createElement('div'); el.id = 'art-lv';
  el.innerHTML = '<div class="top"><button class="abtn ghost" data-k="back">← 回工坊</button><span class="tt">' + typeIcon(L.type) + ' ' + esc(L.n) + '</span><span class="prog" id="art-lv-prog"></span><button class="abtn" id="art-lv-how" data-k="how">❓ 怎麼玩</button><button class="abtn" id="art-lv-tip" data-k="tip">💡 小提示</button></div>'
    + '<div class="body" id="art-lv-body"></div>'
    + '<div class="foot"><span class="ask" id="art-lv-ask"></span><button class="abtn go" id="art-lv-act" style="display:none"></button></div>';
  root.appendChild(el);
  el.querySelector('[data-k=back]').onclick = function(){ sfx('sfx-cancel', 0.3); var ws = L.ws; lvClose(); wsOpenPanel(ws); };
  el.querySelector('[data-k=how]').onclick = function(){ sfx('sfx-tap', 0.3); howShow(id); };
  el.querySelector('[data-k=tip]').onclick = function(){ sfx('sfx-tap', 0.3); modal('<h3>💡 ' + esc(L.n) + '</h3><p>' + esc(T((A.lv && A.lv.tip) || L.tip)) + '</p>' + (L.type === 'draw' ? '<p>' + esc(T({ c: '🖼 打開畫布後,右上角按「參考示範」可以看半透明的示範圖,照著描。', p: '畫布右上角「參考示範」可顯示示範圖。' })) + '</p>' : '')); };
  ctx = {
    body: el.querySelector('#art-lv-body'),
    ask: function(s){ $('art-lv-ask').innerHTML = s; },
    prog: function(s){ $('art-lv-prog').textContent = s || ''; var mq = /(\d+)\s*\/\s*(\d+)/.exec(String(s || '')); if(mq && A.lv && A.lv.id === id && +mq[2] > 0 && +mq[2] <= 40) A.lv.nQ = +mq[2]; },
    act: function(label, cb){ var b = $('art-lv-act'); if(!label){ b.style.display = 'none'; return; } b.style.display = ''; b.innerHTML = label; b.onclick = function(){ sfx('sfx-tap', 0.3); cb(); }; },
    miss: function(){ A.lv.miss++; sfx('sfx-ng', 0.35); },
    win: function(stars, card){ if(!ctx.alive()) return; lvFinish(stars, card); },
    alive: function(){ return !!(A.lv && A.lv.id === id && !A.lv.done && document.body.contains(ctx.body)); }   /* ★ v1.1.3 延遲回呼先確認還在同一關 */
  };
  ctx.ask(esc(L.ask || ''));
  (R[L.type] || R.quiz)(L, ctx);
  /* ★ v1.0.3 每關第一次進來先看遊玩說明(看過記在存檔 tut.h_<關卡>,換平板不重跳),之後右上 ❓ 隨時可看 */
  if(!A.save.tut['h_' + id]) howShow(id, function(){ A.save.tut['h_' + id] = 1; saveSoon(); tutRun('level'); });
  else tutRun('level');
}
/* ══ ★ v1.0.3 遊玩說明(老師「每個關卡和主題都寫遊玩說明,忘記時也可以開啟角落的遊玩提示」)══ */
function nl2br(s){ return String(s || '').split('\n').join('<br>'); }
function howHtml(id){
  var L = D.LEVELS[id], H = (D.HOWTO && D.HOWTO[L.type]) || null, h = '', R;
  h += '<h3>' + typeIcon(L.type) + ' ' + esc(L.n) + ' — 怎麼玩</h3>';
  h += '<div class="scard">🎯 <b>這關要做什麼</b>:' + esc(L.goal ? T(L.goal) : (L.ask || '')) + '</div>';
  if(H) h += '<div class="scard">' + H.e + ' <b>' + esc(H.n) + '的玩法</b><br>' + nl2br(T(H)) + '</div>';
  if(L.how) h += '<div class="scard">📌 ' + nl2br(T(L.how)) + '</div>';
  if(L.type === 'draw' && D.RUBRIC && (R = D.RUBRIC[L.task])) h += '<div class="scard">📋 <b>系統怎麼評分</b>(先告訴你,照著做就能拿 3 顆星)<br>' + nl2br(T(R)) + '</div>';
  else if(D.STAR_RULE) h += '<div class="scard" style="font-size:.9em">' + esc(T(D.STAR_RULE)) + '</div>';
  h += '<p style="font-size:.85em;color:#8a7e95;margin:.6vmin 0 0">忘記了隨時按右上角 <b>❓ 怎麼玩</b> 再看一次;想學知識按 <b>💡 小提示</b>。</p>';
  return h;
}
function howShow(id, done){ modal(howHtml(id), [{ t: done ? '我知道了,開始!' : '好', cb: done || null }]); }
function lvClose(silent){ dragsClear(); var el = $('art-lv'); if(el && el.parentNode) el.parentNode.removeChild(el); if(!silent){ A.lv = null; if(A.on) music('hub'); } }
/* ══ ★ v1.2.0(2026-11-10・老師「每日藝術積分的上限從 300 提高到 1000,有正確答案的題目,答對率和時間越短,積分越高」)══
   有正確答案的關卡(畫畫題以外)每次過關另給「答題表現分」= 每題 PERF_Q × 難度 × 答對率² × 速度係數(0.6~1.6):
   · 答對率 = 題數 ÷(題數 + 答錯次數);題數從關卡進度「x/y」讀,讀不到用 4。
   · 速度:每題標準 PERF_SEC 秒(難度越高給越多時間),比標準快加分、慢減分;看說明/提示視窗的時間不算。
   · 同一關每天最多 PERF_PER_DAY 次(防止一直刷同一關),再受每日上限(capNow,預設 1000)限制。 */
function perfPts(lv, L){
  var o = { p: 0 }, nQ = lv.nQ || 4, sec, tgt, acc, spd, k, m, used;
  if(L.type === 'draw' || A.guest || !A.uid) return o;
  sec = Math.max(1, Math.round((now() - (lv.t0 || now()) - (lv.pz || 0)) / 1000));
  acc = nQ / (nQ + (lv.miss | 0));
  tgt = nQ * D.PERF_SEC * (1 + 0.25 * ((L.diff || 1) - 1));
  spd = clamp(tgt / sec, 0.6, 1.6);
  k = 'art_pf_' + A.uid + '_' + dayKey(); try{ m = JSON.parse(lsGet(k) || '{}') || {}; }catch(e){ m = {}; }
  used = m[lv.id] | 0;
  if(used >= D.PERF_PER_DAY){ lv.pfFull = true; return o; }
  m[lv.id] = used + 1; lsSet(k, JSON.stringify(m));
  o.p = Math.max(1, Math.round(nQ * D.PERF_Q * (L.diff || 1) * acc * acc * spd));
  o.acc = acc; o.sec = sec; o.left = D.PERF_PER_DAY - used - 1;
  return o;
}
function lvFinish(stars, card){
  var lv = A.lv, L, id, old, gain = 0, cap, today, k, W, res = {}, j, h, next, a, i;
  if(!lv || lv.done) return;
  lv.done = true; id = lv.id; L = lv.L; stars = clamp(stars | 0, 0, 3);
  old = A.save.stars[id] | 0;
  var hadCard = hasCard(L.ws), counted = 0;
  if(stars > 0 && ownerOk()){
    if(stars > old){ gain += (stars - old) * L.diff * D.PTS_STAR; W = wsDef(L.ws); for(j = 0; j < W.res.length; j++) res[W.res[j]] = (stars - old) * L.diff * D.RES_K; A.save.stars[id] = stars; }
    if(!A.save.first[id]){ A.save.first[id] = now(); gain += D.PTS_FIRST; }
    var pf = perfPts(lv, L); if(pf.p > 0){ gain += pf.p; lv.pf = pf; }   /* ★ v1.2.0 答題表現加分(答對率+速度) */
    if(gain > 0){ counted = ptsAdd(gain); ledAdd('clear', { id: id, st: stars, g: counted, r: res }); saveSoon(); }   /* ★ v1.1.0 每台裝置分格記+帳本;星數沒變多就不存 */
    dailyHit('clear', { id: id, stars: stars, miss: lv.miss, old: old, ws: L.ws });
  }
  sfx(stars ? 'sfx-clap' : 'sfx-ng', 0.5);
  if(stars) music('win');   /* ★ v1.1.1 過關曲播一次;按下一關/回村子會換回對應的曲子 */
  /* ★ v1.1.0 第 11 項:星星一顆一顆亮、資源數字跳出來 */
  h = '<h3 style="text-align:center">' + (stars ? '🎉 過關!' : '再試一次!') + '</h3><div style="text-align:center;font-size:7vmin;color:#f5a623;letter-spacing:1vmin">';
  for(i = 0; i < 3; i++) h += i < stars ? '<span class="st-a" style="animation-delay:' + (0.25 + i * 0.35).toFixed(2) + 's">★</span>' : '<span style="opacity:.25">★</span>';
  h += '</div>';
  if(card && card.length){ for(i = 0; i < card.length; i++) h += '<div class="scard">' + (card[i].ok ? '✅ ' : '💡 ') + esc(card[i].t) + '</div>'; }
  if(stars){
    h += '<p style="text-align:center">';
    j = 0; for(k in res){ if(res.hasOwnProperty(k)){ h += '<span class="res-pop" style="animation-delay:' + (0.3 + stars * 0.35 + j * 0.2).toFixed(2) + 's">' + D.RES[k].e + ' +<b data-cnt="' + res[k] + '">' + res[k] + '</b></span>　'; j++; } }
    h += (gain ? '<span class="res-pop" style="animation-delay:' + (0.5 + stars * 0.35 + j * 0.2).toFixed(2) + 's">⭐ 藝術積分 +<b data-cnt="' + (counted || gain) + '">' + (counted || gain) + '</b></span>' : (stars <= old ? '(星星沒有比上次多,這次不加資源)' : '')) + '</p>';
    if(lv.pf) h += '<p style="text-align:center;font-size:2.3vmin;color:#6b6178">⚡ 答題表現 +' + lv.pf.p + '(答對率 ' + Math.round(lv.pf.acc * 100) + '%、用時 ' + lv.pf.sec + ' 秒' + (lv.pf.left != null ? ';這關今天還能拿 ' + lv.pf.left + ' 次表現分' : '') + ')</p>';
    else if(stars && L.type !== 'draw' && !A.guest && lv.pfFull) h += '<p style="text-align:center;font-size:2.1vmin;color:#8a7e95">這關今天的「答題表現分」已經拿滿 ' + D.PERF_PER_DAY + ' 次了,換別關挑戰吧!</p>';
    if(gain && counted < gain && !A.guest) h += '<p style="text-align:center;font-size:2.2vmin;color:#8a7e95">今天的排行積分已達 ' + capNow() + ' 上限(所有平板加起來),明天再繼續累積!</p>';
    if(A.guest) h += '<p style="text-align:center;font-size:2.2vmin;color:#8a7e95">訪客的進度只存在這台平板,登入後才會上雲端、參加排行。</p>';
    if(!hadCard && hasCard(L.ws) && D.CARDS[L.ws]) h += '<div class="scard" style="text-align:center;background:#fff3b0">🃏 <b>得到大師卡:' + D.CARDS[L.ws].e + ' ' + esc(D.CARDS[L.ws].n) + '</b><br>' + esc(T(D.CARDS[L.ws])) + (D.CARDS[L.ws].brush ? '<br>🖌 解鎖特殊筆刷:' + esc(D.SPECIAL_BRUSH[D.CARDS[L.ws].brush]) : '') + '</div>';
  }
  a = D.WS_LEVELS[L.ws]; next = a[a.indexOf(id) + 1];
  modalLater(h, [{ t: '🔁 再玩一次', cls: 'ghost', cb: function(){ lvStart(id); } }].concat(next && stars ? [{ t: '下一關 ▶', cb: function(){ lvStart(next); } }] : []).concat([{ t: '回村子', cls: 'ghost', cb: function(){ lvClose(); paintHub(); } }]), { onOpen: function(m){
    var bs = m.querySelectorAll('[data-cnt]'), q;
    for(q = 0; q < bs.length; q++) (function(b, n, dl){ b.textContent = '0'; var t0 = 0, iv = setTimeout(function(){ t0 = now(); var it = setInterval(function(){ var p = Math.min(1, (now() - t0) / 600); b.textContent = String(Math.round(n * p)); if(p >= 1) clearInterval(it); }, 40); }, dl); })(bs[q], +bs[q].getAttribute('data-cnt'), 400 + stars * 350 + q * 200);
    for(q = 0; q < stars; q++) (function(k2){ setTimeout(function(){ sfx('sfx-coin', 0.35); }, 250 + k2 * 350); })(q);
    if(m.querySelector('.scard[style*="fff3b0"]')) setTimeout(function(){ sfx('sfx-medal', 0.5); }, 400 + stars * 350);   /* ★ v1.1.1 拿到大師卡 */
  } });
}

/* ══ 小圖產生器(程式畫,顏色精準、可互動;GPT 圖到位前也不缺圖) ══ */
function svgHatch(gap, layers){
  var h = '<svg viewBox="0 0 120 120" width="100%" height="100%"><rect width="120" height="120" fill="#fff"/>', x, l;
  for(l = 0; l < layers; l++){ for(x = -120; x < 240; x += gap){
    if(l === 0) h += '<line x1="' + x + '" y1="120" x2="' + (x + 120) + '" y2="0" stroke="#222" stroke-width="1.6"/>';
    else if(l === 1) h += '<line x1="' + x + '" y1="0" x2="' + (x + 120) + '" y2="120" stroke="#222" stroke-width="1.6"/>';
    else h += '<line x1="' + (x + 60) + '" y1="0" x2="' + (x + 60) + '" y2="120" stroke="#222" stroke-width="1.6"/>'; } }
  return h + '</svg>';
}
/* ★ v1.1.9(老師「題目重複性高、難度太低的重新設計」)美感原則圖每次隨機換一種畫法(顏色、圖案、方向、版本),
   學生要認「原則」而不是背「這張圖」;約 1/4 機率仍用原本那張。回傳 null = 用原圖。 */
function svgPrVar(k){
  var r = Math.random, h = '<svg viewBox="0 0 240 150" width="100%" height="100%"><rect width="240" height="150" fill="#fffdf6"/>', i, j, x, y, v,
      hue = Math.floor(r() * 360), col = 'hsl(' + hue + ',65%,55%)', dk = '#3a2f45';
  function pick(a){ return a[Math.floor(r() * a.length)]; }
  if(r() < 0.25) return null;
  v = r() < 0.5 ? 0 : 1;
  if(k === 'repeat'){
    if(v === 0){ var em = pick(['🌸', '🐟', '🍀', '❤️', '🔺', '🌙', '🍎']), rows = r() < 0.5 ? 1 : 2;
      for(j = 0; j < rows; j++) for(i = 0; i < 5; i++) h += '<text x="' + (30 + i * 45) + '" y="' + (rows === 1 ? 88 : 60 + j * 55) + '" font-size="' + (rows === 1 ? 40 : 34) + '" text-anchor="middle">' + em + '</text>'; }
    else { for(j = 0; j < 3; j++) for(i = 0; i < 6; i++) h += '<rect x="' + (24 + i * 34) + '" y="' + (24 + j * 38) + '" width="24" height="24" rx="4" fill="' + col + '" stroke="' + dk + '" stroke-width="2"/>'; } }
  else if(k === 'gradation'){ var rev = r() < 0.5;
    if(v === 0){ for(i = 0; i < 6; i++){ j = rev ? 5 - i : i; h += '<circle cx="' + (22 + i * 40) + '" cy="75" r="' + (6 + j * 4) + '" fill="hsl(' + hue + ',65%,' + (82 - j * 9) + '%)"/>'; } }
    else { for(i = 0; i < 7; i++){ j = rev ? 6 - i : i; h += '<rect x="' + (15 + i * 31) + '" y="30" width="28" height="90" fill="hsl(' + hue + ',60%,' + (88 - j * 11) + '%)" stroke="' + dk + '" stroke-width="1.5"/>'; } } }
  else if(k === 'symmetry'){ h += '<line x1="120" y1="8" x2="120" y2="142" stroke="#bbb" stroke-dasharray="4 4"/>';
    if(v === 0) h += '<path d="M60 62 L120 22 L180 62 Z" fill="' + col + '" stroke="' + dk + '" stroke-width="3"/><rect x="70" y="62" width="100" height="70" fill="#fff3dc" stroke="' + dk + '" stroke-width="3"/><rect x="108" y="96" width="24" height="36" fill="#8b5a2b"/><rect x="80" y="74" width="18" height="16" fill="#9fd0ff" stroke="' + dk + '" stroke-width="2"/><rect x="142" y="74" width="18" height="16" fill="#9fd0ff" stroke="' + dk + '" stroke-width="2"/>';
    else h += '<ellipse cx="120" cy="76" rx="52" ry="62" fill="' + col + '" stroke="' + dk + '" stroke-width="3"/><circle cx="98" cy="62" r="10" fill="#fff" stroke="' + dk + '" stroke-width="2"/><circle cx="142" cy="62" r="10" fill="#fff" stroke="' + dk + '" stroke-width="2"/><path d="M120 70 L112 92 L128 92 Z" fill="' + dk + '"/><path d="M96 108 Q120 126 144 108" fill="none" stroke="' + dk + '" stroke-width="4"/>'; }
  else if(k === 'contrast'){ var odd = Math.floor(r() * 18), oc = pick(['#e8302f', '#f7931e', '#c8338a', '#2e6fd8']);
    if(v === 0){ for(i = 0; i < 18; i++){ x = 25 + (i % 6) * 38; y = 35 + Math.floor(i / 6) * 40; h += i === odd ? '<circle cx="' + x + '" cy="' + y + '" r="20" fill="' + oc + '" stroke="' + dk + '" stroke-width="3"/>' : '<circle cx="' + x + '" cy="' + y + '" r="9" fill="#b9b9c2"/>'; } }
    else { h = h.replace('#fffdf6', '#1c1830'); for(i = 0; i < 24; i++) h += '<circle cx="' + Math.floor(12 + r() * 216) + '" cy="' + Math.floor(10 + r() * 130) + '" r="2" fill="#4a4560"/>'; h += '<text x="' + (60 + Math.floor(r() * 120)) + '" y="' + (70 + Math.floor(r() * 30)) + '" font-size="52" text-anchor="middle">⭐</text>'; } }
  else if(k === 'balance'){ var c1 = col, c2 = 'hsl(' + ((hue + 150) % 360) + ',70%,60%)';
    h += '<g' + (v ? ' transform="translate(240,0) scale(-1,1)"' : '') + '><line x1="20" y1="120" x2="220" y2="120" stroke="' + dk + '" stroke-width="4"/><path d="M120 120 L110 140 L130 140 Z" fill="' + dk + '"/><circle cx="60" cy="78" r="38" fill="' + c1 + '"/><circle cx="160" cy="100" r="16" fill="' + c2 + '"/><circle cx="190" cy="100" r="16" fill="' + c2 + '"/><circle cx="175" cy="72" r="16" fill="' + c2 + '"/></g>'; }
  else if(k === 'rhythm'){ var ph = r() * 6;
    if(v === 0){ for(i = 0; i < 9; i++){ x = 18 + i * 26; h += '<circle cx="' + x + '" cy="' + (75 - Math.sin(i * 0.8 + ph) * 40).toFixed(1) + '" r="' + (6 + (i % 3) * 5) + '" fill="' + col + '" stroke="' + dk + '" stroke-width="2"/>'; } }
    else { var hs2 = [30, 60, 95, 60, 30, 60, 95, 60, 30]; for(i = 0; i < 9; i++) h += '<rect x="' + (16 + i * 24) + '" y="' + (130 - hs2[i]) + '" width="16" height="' + hs2[i] + '" rx="3" fill="' + col + '" stroke="' + dk + '" stroke-width="2"/>'; } }
  else if(k === 'unity'){ var u = function(l){ return 'hsl(' + hue + ',62%,' + l + '%)'; };
    h += '<rect x="20" y="48" width="44" height="44" rx="10" fill="' + u(52) + '"/><circle cx="100" cy="70" r="24" fill="' + u(58) + '"/><path d="M134 94 L156 44 L178 94 Z" fill="' + u(46) + '"/>' + (v ? '<path d="M206 46 L212 62 L229 62 L215 72 L220 89 L206 79 L192 89 L197 72 L183 62 L200 62 Z" fill="' + u(55) + '"/>' : '<ellipse cx="208" cy="70" rx="18" ry="26" fill="' + u(55) + '"/>'); }
  else if(k === 'simple'){ x = pick([70, 120, 165]); y = pick([60, 75, 90]);
    h += v ? '<rect x="' + (x - 20) + '" y="' + (y - 20) + '" width="40" height="40" fill="' + col + '"/>' : '<path d="M' + x + ' ' + (y - 24) + ' L' + (x - 24) + ' ' + (y + 18) + ' L' + (x + 24) + ' ' + (y + 18) + ' Z" fill="' + col + '"/>'; }
  else if(k === 'harmony'){
    if(v === 0){ for(i = 0; i < 5; i++) h += '<rect x="' + (20 + i * 40) + '" y="30" width="40" height="90" fill="hsl(' + ((hue + i * 14) % 360) + ',70%,58%)"/>'; }
    else { for(i = 0; i < 5; i++) h += '<circle cx="120" cy="75" r="' + (66 - i * 13) + '" fill="hsl(' + ((hue + i * 14) % 360) + ',68%,60%)"/>'; } }
  else if(k === 'proportion'){ if(!v) return null;
    h += '<g transform="translate(240,0) scale(-1,1)"><rect x="25" y="20" width="190" height="117" fill="#fff3dc" stroke="' + dk + '" stroke-width="3"/><line x1="142" y1="20" x2="142" y2="137" stroke="' + dk + '" stroke-width="3"/><line x1="142" y1="92" x2="215" y2="92" stroke="' + dk + '" stroke-width="3"/><path d="M142 137 A117 117 0 0 1 25 20" fill="none" stroke="#ff7a59" stroke-width="3"/></g><text x="160" y="85" font-size="16" text-anchor="middle" fill="#6b6178">1.6</text><text x="62" y="62" font-size="16" text-anchor="middle" fill="#6b6178">1</text>'; }
  else return null;
  return h + '</svg>';
}
function svgPrinciple(k){
  var h = '<svg viewBox="0 0 240 150" width="100%" height="100%"><rect width="240" height="150" fill="#fffdf6"/>', i, x, vv = svgPrVar(k);
  if(vv) return vv;
  if(k === 'repeat'){ for(i = 0; i < 5; i++) h += '<text x="' + (30 + i * 45) + '" y="85" font-size="40" text-anchor="middle">⭐</text>'; }
  else if(k === 'gradation'){ for(i = 0; i < 6; i++) h += '<circle cx="' + (22 + i * 40) + '" cy="75" r="' + (6 + i * 4) + '" fill="hsl(210,70%,' + (80 - i * 10) + '%)"/>'; }
  else if(k === 'symmetry'){ h += '<line x1="120" y1="10" x2="120" y2="140" stroke="#bbb" stroke-dasharray="4 4"/><path d="M120 75 C90 20 40 25 50 70 C40 110 90 125 120 80 C150 125 200 110 190 70 C200 25 150 20 120 75 Z" fill="#a36bff" stroke="#3a2f45" stroke-width="3"/><circle cx="80" cy="62" r="9" fill="#ffd93b"/><circle cx="160" cy="62" r="9" fill="#ffd93b"/>'; }
  else if(k === 'contrast'){ for(i = 0; i < 18; i++){ if(i === 8) continue; h += '<circle cx="' + (25 + (i % 6) * 38) + '" cy="' + (35 + Math.floor(i / 6) * 40) + '" r="9" fill="#b9b9c2"/>'; } h += '<circle cx="177" cy="75" r="22" fill="#e8302f" stroke="#3a2f45" stroke-width="3"/>'; }
  else if(k === 'balance'){ h += '<line x1="20" y1="120" x2="220" y2="120" stroke="#3a2f45" stroke-width="4"/><path d="M120 120 L110 140 L130 140 Z" fill="#3a2f45"/><circle cx="60" cy="78" r="38" fill="#4aa3ff"/><circle cx="160" cy="100" r="16" fill="#ff7a59"/><circle cx="190" cy="100" r="16" fill="#ff7a59"/><circle cx="175" cy="72" r="16" fill="#ff7a59"/>'; }
  else if(k === 'rhythm'){ for(i = 0; i < 9; i++){ x = 18 + i * 26; h += '<circle cx="' + x + '" cy="' + (75 - Math.sin(i * 0.8) * 40) + '" r="' + (6 + (i % 3) * 5) + '" fill="#4fcf7a" stroke="#3a2f45" stroke-width="2"/>'; } }
  else if(k === 'unity'){ h += '<rect x="25" y="45" width="50" height="50" rx="10" fill="#4aa3ff"/><circle cx="120" cy="70" r="27" fill="#5bb0ff"/><path d="M170 95 L195 42 L220 95 Z" fill="#3a8fe8"/>'; }
  else if(k === 'simple'){ h += '<circle cx="160" cy="70" r="20" fill="#e8302f"/>'; }
  else if(k === 'harmony'){ var hs = ['#f9e11e', '#d6e024', '#a6d22e', '#6fc23a', '#3bb54a']; for(i = 0; i < 5; i++) h += '<rect x="' + (20 + i * 40) + '" y="30" width="40" height="90" fill="' + hs[i] + '"/>'; }
  else if(k === 'proportion'){ h += '<rect x="25" y="20" width="190" height="117" fill="#fff3dc" stroke="#3a2f45" stroke-width="3"/><line x1="142" y1="20" x2="142" y2="137" stroke="#3a2f45" stroke-width="3"/><line x1="142" y1="92" x2="215" y2="92" stroke="#3a2f45" stroke-width="3"/><path d="M142 137 A117 117 0 0 1 25 20" fill="none" stroke="#ff7a59" stroke-width="3"/><text x="80" y="85" font-size="16" text-anchor="middle" fill="#6b6178">1.6</text><text x="178" y="62" font-size="16" text-anchor="middle" fill="#6b6178">1</text>'; }
  return h + '</svg>';
}
function svgComp(k){
  var h = '<svg viewBox="0 0 240 150" width="100%" height="100%">';
  if(k === 'triangle'){ h += '<rect width="240" height="150" fill="#cfe9ff"/><rect y="110" width="240" height="40" fill="#bfe6a8"/><path d="M120 22 L60 112 L180 112 Z" fill="#7d8c99" stroke="#3a2f45" stroke-width="3"/><path d="M120 22 L104 46 L136 46 Z" fill="#fff"/><text x="40" y="118" font-size="30" text-anchor="middle">🌲</text><text x="200" y="118" font-size="30" text-anchor="middle">🌲</text>'; }
  else if(k === 'scurve'){ h += '<rect width="240" height="150" fill="#bfe6a8"/><rect width="240" height="40" fill="#cfe9ff"/><path d="M110 40 C150 60 60 80 120 100 C190 120 60 140 100 150 L150 150 C110 140 230 118 150 100 C90 82 180 60 122 40 Z" fill="#4aa3ff"/>'; }
  else if(k === 'frame'){ h += '<rect width="240" height="150" fill="#8a6a4f"/><rect x="40" y="22" width="160" height="106" fill="#cfe9ff"/><rect x="40" y="95" width="160" height="33" fill="#8fd38a"/><circle cx="160" cy="50" r="12" fill="#ffd93b"/><line x1="120" y1="22" x2="120" y2="128" stroke="#8a6a4f" stroke-width="8"/><line x1="40" y1="75" x2="200" y2="75" stroke="#8a6a4f" stroke-width="8"/>'; }
  else if(k === 'space'){ h += '<rect width="240" height="150" fill="#e9f3fb"/><rect y="105" width="240" height="45" fill="#cfe2f0"/><text x="185" y="108" font-size="24" text-anchor="middle">⛵</text>'; }
  return h + '</svg>';
}
function wheelSvg(opt){
  /* 12 等分色相環,紅在正上方順時針;opt.blank{i:1}、opt.mark{i:cls};每塊 data-wi */
  var h = '<svg viewBox="-110 -110 220 220" width="100%" height="100%">', i, a0, a1, p, c, R1 = 100, R0 = 42, cx, cy;
  for(i = 0; i < 12; i++){
    a0 = (-90 - 15 + i * 30) * Math.PI / 180; a1 = (-90 + 15 + i * 30) * Math.PI / 180;
    p = 'M' + (R0 * Math.cos(a0)).toFixed(1) + ' ' + (R0 * Math.sin(a0)).toFixed(1) + ' L' + (R1 * Math.cos(a0)).toFixed(1) + ' ' + (R1 * Math.sin(a0)).toFixed(1)
      + ' A' + R1 + ' ' + R1 + ' 0 0 1 ' + (R1 * Math.cos(a1)).toFixed(1) + ' ' + (R1 * Math.sin(a1)).toFixed(1)
      + ' L' + (R0 * Math.cos(a1)).toFixed(1) + ' ' + (R0 * Math.sin(a1)).toFixed(1) + ' A' + R0 + ' ' + R0 + ' 0 0 0 ' + (R0 * Math.cos(a0)).toFixed(1) + ' ' + (R0 * Math.sin(a0)).toFixed(1) + ' Z';
    c = (opt.blank && opt.blank[i]) ? '#fff' : D.WHEEL[i].c;
    h += '<path data-wi="' + i + '" d="' + p + '" fill="' + c + '" stroke="' + ((opt.mark && opt.mark[i]) ? '#3a2f45' : '#fff') + '" stroke-width="' + ((opt.mark && opt.mark[i]) ? 5 : 2) + '"' + ((opt.blank && opt.blank[i]) ? ' stroke-dasharray="5 4"' : '') + ' style="cursor:pointer"/>';
    if(opt.mark && opt.mark[i]){ cx = 72 * Math.cos((-90 + i * 30) * Math.PI / 180); cy = 72 * Math.sin((-90 + i * 30) * Math.PI / 180); h += '<text x="' + cx.toFixed(1) + '" y="' + cy.toFixed(1) + '" font-size="20" text-anchor="middle" dominant-baseline="middle" pointer-events="none">' + opt.mark[i] + '</text>'; }
  }
  return h + '<circle r="38" fill="#fffdf6" stroke="#3a2f45" stroke-width="3"/></svg>';
}

/* ══ 十種玩法 ══ */
var R = {};
/* ↔️ 拖曳排序(灰階/明度/形的漸層):拖一塊到另一塊上 ⇒ 交換 */
R.sort = function(L, ctx){
  /* ★ v1.1.9 題目重新設計:sets = 每次隨機挑一組步驟;pick = 從題庫依序抽 N 項(時間軸每次不同);
     gen = 'tone' 明度或彩度(隨機色相)/'size' 形的漸層(尺寸差更小、顏色隨機) */
  (function(){ var o = {}, k, s, a, hh, i2, md;
    for(k in L){ if(L.hasOwnProperty(k)) o[k] = L[k]; }
    if(o.sets){ s = o.sets[Math.floor(Math.random() * o.sets.length)]; for(k in s){ if(s.hasOwnProperty(k)) o[k] = s[k]; } if(s.tip && A.lv) A.lv.tip = s.tip; }   /* ★ v1.4.0 抽到哪一組,💡 小提示就講那一組(洗筆不再顯示版畫流程) */
    if(o.gen === 'tone'){ hh = [0, 25, 45, 120, 170, 210, 265, 310][Math.floor(Math.random() * 8)]; md = Math.random() < 0.5; a = [];
      for(i2 = 0; i2 < 7; i2++) a.push({ c: md ? 'hsl(' + hh + ',65%,' + (90 - i2 * 12.5) + '%)' : 'hsl(' + hh + ',' + (92 - i2 * 15) + '%,52%)' });
      o.items = a; o.ends = md ? ['最亮', '最暗'] : ['最鮮豔', '最灰濁']; o.ask = md ? '依「明度」把顏色從最亮(左)排到最暗(右)' : '依「彩度」把顏色從最鮮豔(左)排到最灰濁(右)'; }
    if(o.gen === 'size'){ a = [18, 23, 28, 33, 38, 43, 48, 53]; hh = 'hsl(' + Math.floor(Math.random() * 360) + ',65%,58%)';
      o.items = a.map(function(z){ return { s: z, col: hh }; }); o.pick = 6; }
    if(o.pick && o.items.length > o.pick){ a = o.items.map(function(_, q){ return q; }); a = shuffle(a).slice(0, o.pick).sort(function(p, q){ return p - q; }); o.items = a.map(function(q){ return o.items[q]; }); }
    L = o; })();
  if(L.ask) ctx.ask(esc(L.ask));
  var n = L.items.length, ord = [], i, row, txt = !!L.items[0].t, w = txt ? Math.min(19, 96 / n) : Math.min(11, 84 / n);   /* ★ v1.1.0 文字方塊版(時間軸、步驟排序) */
  for(i = 0; i < n; i++) ord.push(i);
  do { shuffle(ord); } while(ord.join() === Array.apply(null, Array(n)).map(function(_, k){ return k; }).join());
  function paint(){
    row = '<div style="display:flex;gap:1.2vmin;align-items:flex-end;justify-content:center;flex-wrap:nowrap">';
    for(i = 0; i < n; i++){ var it = L.items[ord[i]];
      row += '<div class="art-tile" data-p="' + i + '" style="width:' + w + 'vmin;height:' + (txt ? 14 : (L.shape ? w * 1.4 : w * 1.6)) + 'vmin;background:' + (it.c || (txt ? '#fff9ef' : '#fff')) + (txt ? ';font-size:2.3vmin;padding:.8vmin;text-align:center;line-height:1.3' : '') + '">'
        + (txt ? esc(it.t) : '') + (L.shape ? '<div style="width:' + (it.s * 0.16) + 'vmin;height:' + (it.s * 0.16) + 'vmin;border-radius:50%;background:' + (it.col || '#4aa3ff') + ';border:.3vmin solid #3a2f45"></div>' : '') + '</div>'; }
    row += '</div><div style="display:flex;justify-content:space-between;width:' + (n * (w + 1.2)) + 'vmin;margin:1.4vmin auto 0;font-weight:900;color:#6b6178;font-size:2.4vmin"><span>◀ ' + (L.ends ? L.ends[0] : (L.shape ? '最小' : '最亮')) + '</span><span>' + (L.ends ? L.ends[1] : (L.shape ? '最大' : '最暗')) + ' ▶</span></div>';
    ctx.body.innerHTML = '<div>' + row + '</div>';
    var ts = ctx.body.querySelectorAll('[data-p]'), j;
    for(j = 0; j < ts.length; j++) (function(t){ dragify(t, { dropAttr: 'data-p', onDrop: function(x, y, tg){ var d = upFind(tg, 'data-p'); if(!d || d === t) return; var a = +t.getAttribute('data-p'), b = +d.getAttribute('data-p'), tmp = ord[a]; ord[a] = ord[b]; ord[b] = tmp; sfx('sfx-tap', 0.25); paint(); } }); })(ts[j]);
  }
  paint();
  ctx.act('✔ 檢查', function(){
    var bad = [], k;
    for(k = 0; k < n; k++){ if(ord[k] !== k) bad.push(k); }
    if(!bad.length){ ctx.act(''); ctx.win(starsByMiss(A.lv.miss, 3)); return; }
    ctx.miss(); toast('還有 ' + bad.length + ' 塊位置不對,再看看!');
    for(k = 0; k < bad.length; k++) shake(ctx.body.querySelector('[data-p="' + bad[k] + '"]'));
  });
};
/* 🎡 補完色相環:把色票拖到空格 */
R.wheel = function(L, ctx){
  var blank = {}, left = [], i, all = [], nb = L.blanks.length, pick;
  /* ★ v1.1.0 第 18 項:空格每次隨機(數量照關卡設定),不會每次都是同一組 */
  for(i = 0; i < 12; i++) all.push(i);
  pick = shuffle(all).slice(0, nb);
  for(i = 0; i < pick.length; i++){ blank[pick[i]] = 1; left.push(pick[i]); }
  shuffle(left);
  var total = left.length;
  function paint(){
    var h = '<div style="display:flex;gap:4vmin;align-items:center;justify-content:center;width:100%;height:100%;flex-wrap:wrap"><div style="width:min(56vmin,60vw);height:min(56vmin,60vw)">' + wheelSvg({ blank: blank }) + '</div><div style="display:grid;grid-template-columns:repeat(3,auto);gap:1.4vmin">';
    for(i = 0; i < left.length; i++) h += '<div class="art-tile" data-c="' + left[i] + '" style="width:11vmin;height:11vmin;background:' + D.WHEEL[left[i]].c + ';color:#fff;font-size:2.2vmin;text-shadow:0 0 .4vmin #000">' + D.WHEEL[left[i]].n + '</div>';
    ctx.body.innerHTML = h + '</div></div>';
    ctx.prog('還剩 ' + left.length + ' 格');
    var ts = ctx.body.querySelectorAll('[data-c]'), j;
    for(j = 0; j < ts.length; j++) (function(t){ dragify(t, { dropAttr: 'data-wi', dropOk: function(d){ return !!blank[+d.getAttribute('data-wi')]; }, onDrop: function(x, y, tg){ var w = upFind(tg, 'data-wi'), ci = +t.getAttribute('data-c'), wi; if(!w) return; wi = +w.getAttribute('data-wi');
      if(!blank[wi]) return;
      if(wi === ci){ delete blank[wi]; left.splice(left.indexOf(ci), 1); sfx('sfx-ok', 0.35); paint(); if(!left.length) setTimeout(function(){ ctx.win(starsByMiss(A.lv.miss, total)); }, 400); }   /* ctx.win 內已檢查 ctx.alive */
      else { ctx.miss(); toast(D.WHEEL[ci].n + ' 應該放在 ' + D.WHEEL[(ci + 11) % 12].n + ' 和 ' + D.WHEEL[(ci + 1) % 12].n + ' 中間喔'); shake(t); } } }); })(ts[j]);
  }
  paint();
};
/* 🎯 色彩關係轉盤:點出相近色(兩個)/互補色/對比色 */
R.pickWheel = function(L, ctx){
  var ri = 0, bases = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), RD = shuffle(L.rounds.map(function(r, k){ return { rel: r.rel, base: bases[k % 12] }; }));   /* ★ v1.1.0 第 13/18 項:題目順序與基準色每次都不一樣 */
  L = { rounds: RD };
  var tok = 0, busy = false;   /* ★ v1.1.3(檢查報告第 1 項):換題中鎖住;舊題的延遲重畫看回合編號,換題後不再蓋掉新題 */
  function round(){
    var rd = L.rounds[ri], base = rd.base, need, mark = {}, got = {}, nm = D.WHEEL[base].n, txt, my = ++tok;
    busy = false;
    if(rd.rel === 'comp'){ need = [(base + 6) % 12]; txt = '點出 <b>' + nm + '</b> 的 <b>互補色</b>(正對面)'; }
    else if(rd.rel === 'near'){ need = [(base + 1) % 12, (base + 11) % 12]; txt = '點出 <b>' + nm + '</b> 的兩個 <b>相近色</b>(左右鄰居)'; }
    else { need = [(base + 4) % 12, (base + 8) % 12, (base + 5) % 12, (base + 7) % 12]; txt = '點出 <b>' + nm + '</b> 的一個 <b>對比色</b>(相隔約 120°~150°)'; }
    mark[base] = '⭐';
    function paint(){
      ctx.body.innerHTML = '<div style="width:min(62vmin,70vw);height:min(62vmin,70vw)">' + wheelSvg({ mark: mark }) + '</div>';
      ctx.ask(txt); ctx.prog('第 ' + (ri + 1) + '/' + L.rounds.length + ' 題');
      var ps = ctx.body.querySelectorAll('[data-wi]'), j;
      for(j = 0; j < ps.length; j++) ps[j].onclick = function(){
        var wi = +this.getAttribute('data-wi'), k, gn = 0;
        if(busy || my !== tok || wi === base || got[wi] || mark[wi] === '✖') return;
        if(need.indexOf(wi) >= 0){ got[wi] = 1; mark[wi] = '✔'; sfx('sfx-ok', 0.35);
          for(k in got){ if(got.hasOwnProperty(k)) gn++; }
          if((rd.rel === 'near' && gn >= 2) || (rd.rel !== 'near' && gn >= 1)){ busy = true; paint(); ri++; setTimeout(function(){ if(my !== tok || !ctx.alive()) return; if(ri >= L.rounds.length) ctx.win(starsByMiss(A.lv.miss, L.rounds.length)); else round(); }, 650); return; }
          paint();
        } else { ctx.miss(); mark[wi] = '✖'; paint(); setTimeout(function(){ if(my !== tok) return; delete mark[wi]; paint(); }, 600); toast(rd.rel === 'comp' ? '互補色在正對面喔' : (rd.rel === 'near' ? '相近色是緊鄰的左右兩格' : '對比色隔開 4~5 格')); }
      };
    }
    paint();
  }
  round();
};
/* 🧪 混色:把兩罐顏料拖進調色碗 */
R.mix = function(L, ctx){
  var ri = 0, bowl = [];
  if(D.MIX_POOL) L = { rounds: shuffle(D.MIX_POOL.slice()).slice(0, L.rounds.length) };   /* ★ v1.1.0 第 18 項:混色目標每次從 9 色題庫抽 */
  function hex2(c){ return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function avg(a, b){ var x = hex2(a), y = hex2(b), i, o = '#'; for(i = 0; i < 3; i++) o += ('0' + Math.round((x[i] + y[i]) / 2).toString(16)).slice(-2); return o; }
  function round(){
    var rd = L.rounds[ri], h, k, bc, lock = false;   /* ★ v1.1.3:兩罐倒進去之後到換題/洗碗前鎖住 */
    bowl = [];
    function paint(){
      bc = bowl.length === 2 ? ((bowl.slice().sort().join() === rd.a.slice().sort().join()) ? rd.c : avg(D.PAINTS[bowl[0]].c, D.PAINTS[bowl[1]].c)) : (bowl.length ? D.PAINTS[bowl[0]].c : '#f4efe6');
      h = '<div style="display:flex;flex-direction:column;align-items:center;gap:3vmin;width:100%">';
      h += '<div style="display:flex;gap:5vmin;align-items:center"><div style="text-align:center;font-weight:900">目標:' + rd.t + '<div style="width:14vmin;height:14vmin;border-radius:50%;background:' + rd.c + ';border:.5vmin solid #3a2f45;margin:1vmin auto"></div></div>'
        + '<div style="font-size:6vmin">➜</div><div id="art-bowl" data-bowl="1" style="width:22vmin;height:14vmin;border-radius:0 0 11vmin 11vmin;border:.6vmin solid #3a2f45;background:' + bc + ';display:flex;align-items:center;justify-content:center;font-weight:900;font-size:2.4vmin;color:#3a2f45">' + (bowl.length ? bowl.map(function(p){ return D.PAINTS[p].n; }).join(' + ') : '拖顏料進來') + '</div></div>';
      h += '<div style="display:flex;gap:2.4vmin">';
      for(k in D.PAINTS){ if(D.PAINTS.hasOwnProperty(k)) h += '<div class="art-tile" data-pt="' + k + '" style="width:12vmin;height:15vmin;background:' + D.PAINTS[k].c + ';color:' + (k === 'black' || k === 'blue' || k === 'red' ? '#fff' : '#3a2f45') + ';font-size:3vmin;border-radius:2vmin 2vmin 3vmin 3vmin">' + D.PAINTS[k].n + '</div>'; }
      ctx.body.innerHTML = h + '</div></div>';
      ctx.prog('第 ' + (ri + 1) + '/' + L.rounds.length + ' 色'); ctx.ask('調出「' + rd.t + '」:把兩罐顏料拖進碗裡');
      var ts = ctx.body.querySelectorAll('[data-pt]'), j;
      for(j = 0; j < ts.length; j++) (function(t){ dragify(t, { dropAttr: 'data-bowl', onDrop: function(x, y, tg){ if(lock || !upFind(tg, 'data-bowl')) return; var p = t.getAttribute('data-pt'); if(bowl.length >= 2) bowl = []; if(bowl.indexOf(p) >= 0) return; bowl.push(p); sfx('sfx-tap', 0.3); paint();
        if(bowl.length === 2){ lock = true; if(bowl.slice().sort().join() === rd.a.slice().sort().join()){ sfx('sfx-ok', 0.4); toast('🎨 ' + D.PAINTS[bowl[0]].n + ' + ' + D.PAINTS[bowl[1]].n + ' = ' + rd.t + '!'); ri++; setTimeout(function(){ if(!ctx.alive()) return; if(ri >= L.rounds.length) ctx.win(starsByMiss(A.lv.miss, L.rounds.length)); else round(); }, 900); }
          else { ctx.miss(); toast('變成另一個顏色了,碗洗乾淨再試一次'); setTimeout(function(){ if(!ctx.alive()) return; lock = false; bowl = []; paint(); }, 1000); } } } }); })(ts[j]);
    }
    paint();
  }
  round();
};
/* 🏷 貼名牌:把五調子名牌拖到球上 */
R.label = function(L, ctx){
  var placed = {}, i, left = shuffle(L.labels.slice());
  function paint(){
    var h = '<div style="display:flex;gap:3vmin;align-items:center;justify-content:center;width:100%;flex-wrap:wrap"><div class="art-frame" style="width:min(64vmin,62vw);height:min(64vmin,62vw);background:#f4efe6">';
    h += '<svg viewBox="0 0 100 100" width="100%" height="100%" style="position:absolute;inset:0"><defs><radialGradient id="artsph" cx="35%" cy="35%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset=".18" stop-color="#e2e2e2"/><stop offset=".4" stop-color="#a8a8a8"/><stop offset=".58" stop-color="#4a4a4a"/><stop offset=".66" stop-color="#363636"/><stop offset=".82" stop-color="#666666"/><stop offset="1" stop-color="#8c8c8c"/></radialGradient><radialGradient id="artcast" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#2a2a2a" stop-opacity=".85"/><stop offset="1" stop-color="#2a2a2a" stop-opacity="0"/></radialGradient></defs>'
      + '<rect y="72" width="100" height="28" fill="#e2dccf"/><ellipse cx="74" cy="82" rx="26" ry="8" fill="url(#artcast)"/><circle cx="46" cy="46" r="30" fill="url(#artsph)"/><text x="8" y="12" font-size="10">💡</text></svg>';
    for(i = 0; i < L.spots.length; i++){ var s = L.spots[i];
      h += '<div data-spot="' + i + '" style="position:absolute;left:' + s.x + '%;top:' + s.y + '%;transform:translate(-50%,-50%);' + (placed[i] ? '' : 'width:6vmin;height:6vmin;border:.5vmin dashed #ff7a59;border-radius:50%;background:rgba(255,255,255,.35)') + '">' + (placed[i] ? '<span class="art-label" style="cursor:default;background:#c9f7d6">' + esc(s.a) + '</span>' : '') + '</div>'; }
    h += '</div><div style="display:flex;flex-direction:column;gap:1.6vmin">';
    for(i = 0; i < left.length; i++) h += '<span class="art-label" data-lb="' + esc(left[i]) + '">' + esc(left[i]) + '</span>';
    ctx.body.innerHTML = h + '</div></div>';
    ctx.prog('還剩 ' + left.length + ' 個');
    var ts = ctx.body.querySelectorAll('[data-lb]'), j;
    for(j = 0; j < ts.length; j++) (function(t){ var nm = t.getAttribute('data-lb'); dragify(t, { dropAttr: 'data-spot', dropOk: function(d){ return !placed[+d.getAttribute('data-spot')]; },
      onLong: function(){ modal('<h3>🏷 ' + esc(nm) + '</h3><p>' + esc(D.GLOSS[nm] || '') + '</p>'); },
      onDrop: function(x, y, tg){ var sp = upFind(tg, 'data-spot'), si, q, r, d2, best = 1e9, sps;
        /* ★ v1.1.3 第 11 項:靠很近的兩圈(明暗交界線/反光)改成「放開的點離哪個沒貼的圈心最近」;放在圈外附近也算,太遠才提示 */
        sps = ctx.body.querySelectorAll('[data-spot]'); sp = null;
        for(q = 0; q < sps.length; q++){ if(placed[+sps[q].getAttribute('data-spot')]) continue; r = sps[q].getBoundingClientRect(); d2 = Math.pow(x - (r.left + r.width / 2), 2) + Math.pow(y - (r.top + r.height / 2), 2); if(d2 < best){ best = d2; sp = sps[q]; } }
        if(!sp || best > Math.pow(Math.min(window.innerWidth, window.innerHeight) * 0.07, 2)){ toast('把名牌放到球上的虛線圈裡喔'); return; }
        si = +sp.getAttribute('data-spot'); if(placed[si]) return;
        if(L.spots[si].a === nm){ placed[si] = 1; left.splice(left.indexOf(nm), 1); sfx('sfx-ok', 0.35); paint(); if(!left.length) setTimeout(function(){ ctx.win(starsByMiss(A.lv.miss, L.spots.length)); }, 500); }
        else { ctx.miss(); toast('不是這裡喔:「' + nm + '」是' + (D.GLOSS[nm] || '')); } } }); })(ts[j]);
  }
  paint();
};
/* 💡 光從哪裡來:看燈的位置,選出正確的影子 */
R.shadow = function(L, ctx){
  var ri = 0, LIGHTS = [{ n: '左上', x: 12, y: 12, sx: 1 }, { n: '右上', x: 88, y: 12, sx: -1 }, { n: '左邊低處', x: 8, y: 52, sx: 1.8 }, { n: '右邊低處', x: 92, y: 52, sx: -1.8 }, { n: '正上方', x: 50, y: 8, sx: 0 }];
  /* ★ v1.1.9 題目重新設計:燈的位置輪流出、不重複太多;多了「正上方」;錯誤選項改成「方向對但長短錯」⇒ 要同時判斷方向與光源高低 */
  var LQ = shuffle(LIGHTS.slice()).concat(shuffle(LIGHTS.slice()));
  function pic(lx, ly, sx, showLamp){ return '<svg viewBox="0 0 100 80" width="100%" height="100%"><rect width="100" height="80" fill="#f4efe6"/><rect y="56" width="100" height="24" fill="#e2dccf"/>'
      + '<ellipse cx="' + (50 + sx * 16) + '" cy="62" rx="' + (12 + Math.abs(sx) * 7) + '" ry="4" fill="#333" opacity=".6"/><circle cx="50" cy="44" r="14" fill="#b0b0b0" stroke="#3a2f45" stroke-width="1.5"/>'
      + (showLamp ? '<text x="' + lx + '" y="' + ly + '" font-size="12" text-anchor="middle" dominant-baseline="middle">💡</text>' : '') + '</svg>'; }
  function round(){
    var lt = LQ[ri % LQ.length], opts = lt.sx === 0 ? [0, 1, -1] : [lt.sx, -lt.sx, (lt.sx > 0 ? 1 : -1) * (Math.abs(lt.sx) === 1 ? 1.8 : 1)], h, i;
    shuffle(opts);
    h = '<div style="display:flex;flex-direction:column;align-items:center;gap:2vmin;width:100%"><div style="width:min(44vmin,46vw);height:min(35vmin,37vw);border:.5vmin solid #3a2f45;border-radius:1.4vmin;overflow:hidden">'
      + '<svg viewBox="0 0 100 80" width="100%" height="100%"><rect width="100" height="80" fill="#f4efe6"/><rect y="56" width="100" height="24" fill="#e2dccf"/><circle cx="50" cy="44" r="14" fill="#b0b0b0" stroke="#3a2f45" stroke-width="1.5"/><text x="' + lt.x + '" y="' + lt.y + '" font-size="12" text-anchor="middle" dominant-baseline="middle">💡</text><text x="50" y="72" font-size="6" text-anchor="middle" fill="#6b6178">影子在哪裡?</text></svg></div><div style="display:flex;gap:2.4vmin">';
    for(i = 0; i < 3; i++) h += '<button class="art-opt" data-o="' + i + '" style="width:min(26vmin,28vw);height:min(21vmin,23vw);padding:0;overflow:hidden">' + pic(lt.x, lt.y, opts[i], false) + '</button>';
    ctx.body.innerHTML = h + '</div></div>';
    ctx.ask('燈在 <b>' + lt.n + '</b>,球的影子會落在哪裡?點正確的那一張');
    ctx.prog('第 ' + (ri + 1) + '/' + L.rounds + ' 題');
    var bs = ctx.body.querySelectorAll('[data-o]'), j;
    var lock = false;   /* ★ v1.1.3 第 5 項:答對後到下一題前鎖住(不會跳題、不會誤扣分);同一個錯的選項只扣一次 */
    for(j = 0; j < bs.length; j++) bs[j].onclick = function(){ var o = +this.getAttribute('data-o');
      if(lock || this.className.indexOf('wrong') >= 0) return;
      if(opts[o] === lt.sx){ lock = true; this.className += ' right'; sfx('sfx-ok', 0.35); ri++; setTimeout(function(){ if(!ctx.alive()) return; if(ri >= L.rounds) ctx.win(starsByMiss(A.lv.miss, L.rounds)); else round(); }, 700); }
      else { this.className += ' wrong'; ctx.miss(); toast(lt.sx === 0 ? '燈在正上方,影子會縮在球的正下方' : (opts[o] === 0 ? '影子不會躲在球正下方,光是斜斜照過來的' : (opts[o] * lt.sx > 0 ? '方向對了!再看長短:燈越低,影子拉得越長;燈越高,影子越短' : '影子在光的「相反邊」喔'))); } };
  }
  round();
};
/* ❓ 看圖判斷 */
/* ★ v1.1.0 第 13 項:題目順序(有前後關係的關卡 noShuffleQ 除外)與選項每次打亂;第 10 項:同一題錯兩次 ⇒ 其他錯的選項淡掉+跳教學卡 */
/* ★ v1.1.9:L.pick = 每次從題庫抽 N 題(noShuffleQ 的關卡抽完仍照原順序);
   題目可寫成 { ans: 正解, wrong: [錯誤選項題庫], no: 選項數(預設 4) } ⇒ 每次隨機抽錯誤選項,不能靠背選項位置/組合過關 */
function quizShuffle(L){
  var src = L.qs, ix0;
  if(L.pick && L.pick < src.length){ ix0 = shuffle(src.map(function(_, k){ return k; })).slice(0, L.pick).sort(function(a, b){ return a - b; }); src = ix0.map(function(k){ return L.qs[k]; }); }
  var qs = src.map(function(q){ var o = JSON.parse(JSON.stringify(q)), n, p = [], k, key, base;
    if(o.wrong){ var mu = (o.must || []).slice(0, (o.no || 4) - 1), rest = shuffle(o.wrong.filter(function(x){ return mu.indexOf(x) < 0 && x !== o.ans; }));   /* must = 容易搞混、一定要出現的錯誤選項 */
      o.opts = [o.ans].concat(mu, rest.slice(0, (o.no || 4) - 1 - mu.length)); o.a = 0; delete o.wrong; delete o.ans; delete o.no; delete o.must; }
    n = (o.opts || o.sw || (typeof o.svg !== 'string' ? o.svg : null) || []).length;
    for(k = 0; k < n; k++) p.push(k);
    shuffle(p);
    key = o.opts ? 'opts' : (o.sw ? 'sw' : 'svg');
    base = o[key];
    if(n > 1 && base && typeof base !== 'string'){ o[key] = p.map(function(ix){ return base[ix]; }); o.a = p.indexOf(o.a); }
    return o; });
  return L.noShuffleQ ? qs : shuffle(qs);
}
R.quiz = function(L, ctx){
  var qi = 0, qs = quizShuffle(L);
  function round(){
    var q = qs[qi], h = '<div style="display:flex;flex-direction:column;align-items:center;gap:2.4vmin;width:100%;max-width:120vmin">', i, n, wrong = 0;
    h += '<div style="font-weight:900;font-size:3vmin;text-align:center">' + esc(q.q) + '</div>';
    if(q.svg && typeof q.svg === 'string') h += '<div style="width:min(60vmin,64vw);height:min(37vmin,40vw);border:.5vmin solid #3a2f45;border-radius:1.4vmin;overflow:hidden;background:#fff">' + (q.svg.indexOf('pr:') === 0 ? svgPrinciple(q.svg.slice(3)) : (q.svg.indexOf('st:') === 0 ? svgStyle(q.svg.slice(3)) : svgComp(q.svg.slice(3)))) + '</div>';
    h += '<div style="display:flex;gap:2vmin;flex-wrap:wrap;justify-content:center">';
    if(q.svg && typeof q.svg !== 'string'){ for(i = 0; i < q.svg.length; i++){ var p = q.svg[i].split(':'); h += '<button class="art-opt" data-o="' + i + '" style="width:min(28vmin,30vw);height:min(28vmin,30vw);padding:.6vmin">' + svgHatch(+p[1], +p[2]) + '</button>'; } }
    else if(q.sw){ for(i = 0; i < q.sw.length; i++){ h += '<button class="art-opt" data-o="' + i + '" style="display:flex;gap:.8vmin;padding:1.4vmin">'; for(n = 0; n < q.sw[i].length; n++) h += '<span style="width:10vmin;height:10vmin;border-radius:1.4vmin;border:.35vmin solid #3a2f45;background:' + q.sw[i][n] + '"></span>'; h += '</button>'; } }
    else { for(i = 0; i < q.opts.length; i++) h += '<button class="art-opt" data-o="' + i + '" style="min-width:22vmin;padding:1.6vmin 2.4vmin">' + esc(q.opts[i]) + '</button>'; }
    ctx.body.innerHTML = h + '</div></div>';
    ctx.ask(''); ctx.prog('第 ' + (qi + 1) + '/' + qs.length + ' 題');
    var bs = ctx.body.querySelectorAll('[data-o]'), j, lock = false;   /* ★ v1.1.3 第 5 項 */
    for(j = 0; j < bs.length; j++) bs[j].onclick = function(){ var o = +this.getAttribute('data-o');
      if(lock || this.className.indexOf('wrong') >= 0) return;
      if(o === q.a){ lock = true; this.className += ' right'; sfx('sfx-ok', 0.35); ctx.ask('✅ ' + esc(q.why)); qi++; setTimeout(function(){ if(!ctx.alive()) return; if(qi >= qs.length) ctx.win(starsByMiss(A.lv.miss, qs.length)); else round(); }, 1500); }
      else { this.className += ' wrong'; if(!wrong) ctx.miss(); else sfx('sfx-ng', 0.35); wrong++;   /* ★ v1.3.9 老師選 A:同一題錯第二次不再扣星(第一次錯才算) */
        if(wrong >= 2){ var k2; for(k2 = 0; k2 < bs.length; k2++){ if(+bs[k2].getAttribute('data-o') !== q.a && bs[k2].className.indexOf('wrong') < 0) bs[k2].className += ' fade'; }
          ctx.ask('💡 只剩下一個答案了,先看看小提示');
          sfx('sfx-knowledge', 0.4);
          modal('<h3>📘 小提示</h3><div class="scard">' + esc(T(L.tip)) + '</div><p style="font-size:2.3vmin;color:#6b6178">錯的選項已經變淡了,想一想再選剩下的那一個。</p>', [{ t: '我懂了' }]);
        } else ctx.ask('💡 再想想看,也可以按右上角「💡 小提示」(這一題再錯不會多扣星)'); } };
  }
  round();
};
/* 🔍 誰破壞了統一 */
R.odd = function(L, ctx){
  var ri = 0, KINDS = shuffle(['color', 'tone', 'shape', 'size', 'outline', 'rotate']), HUES = shuffle([210, 15, 140, 270, 45, 330]);   /* ★ v1.1.0 第 18 項:種類順序、顏色、位置都隨機 */
  /* ★ v1.1.9 題目重新設計:6 種差異(多了深淺、轉向);第 3 題起改 15 格、差異變小(色相只差一點、大小只差 2 成、只轉 15°),要仔細看 */
  function round(){
    var kind = KINDS[ri % KINDS.length], sub = ri >= 2, n = sub ? 15 : 12, cols = sub ? 5 : 4, odd = Math.floor(Math.random() * n), i, hu = HUES[ri % HUES.length], base = 'hsl(' + hu + ',70%,58%)', st,
        sq = kind === 'rotate', h = '<div style="display:grid;grid-template-columns:repeat(' + cols + ',1fr);gap:' + (sub ? 1.6 : 2) + 'vmin;width:min(' + (sub ? 84 : 70) + 'vmin,' + (sub ? 88 : 80) + 'vw)">', W = sub ? 8 : 9;
    for(i = 0; i < n; i++){
      st = 'width:' + W + 'vmin;height:' + W + 'vmin;border-radius:' + (sq ? '.6vmin' : '50%') + ';background:' + base + ';border:.4vmin solid #3a2f45;margin:auto';
      if(i === odd){
        if(kind === 'color') st = st.replace(base, 'hsl(' + ((hu + (sub ? 38 : 160)) % 360) + ',70%,58%)');
        else if(kind === 'tone') st = st.replace(base, 'hsl(' + hu + ',70%,' + (sub ? 72 : 84) + '%)');
        else if(kind === 'shape') st = st.replace('border-radius:50%', 'border-radius:' + (sub ? '26%' : '.6vmin'));
        else if(kind === 'size') st = st.replace('width:' + W + 'vmin;height:' + W + 'vmin', 'width:' + (W * (sub ? 0.78 : 0.6)).toFixed(1) + 'vmin;height:' + (W * (sub ? 0.78 : 0.6)).toFixed(1) + 'vmin');
        else if(kind === 'rotate') st += ';transform:rotate(' + (sub ? 15 : 45) + 'deg)';
        else st = st.replace('background:' + base, 'background:transparent');
      }
      h += '<button class="art-opt" data-o="' + i + '" style="height:13vmin;display:flex;align-items:center;justify-content:center"><span style="display:block;' + st + '"></span></button>';
    }
    ctx.body.innerHTML = h + '</div>';
    ctx.ask('哪一個破壞了「統一」?點它!'); ctx.prog('第 ' + (ri + 1) + '/' + L.rounds + ' 題');
    var bs = ctx.body.querySelectorAll('[data-o]'), j, lock = false;   /* ★ v1.1.3 第 5 項 */
    for(j = 0; j < bs.length; j++) bs[j].onclick = function(){ var o = +this.getAttribute('data-o');
      if(lock || this.className.indexOf('wrong') >= 0) return;
      if(o === odd){ lock = true; this.className += ' right'; sfx('sfx-ok', 0.35); toast({ color: '顏色不一樣!', tone: '顏色深淺不一樣!', shape: '形狀不一樣!', size: '大小不一樣!', outline: '只有它是空心的!', rotate: '只有它轉了方向!' }[kind]); ri++; setTimeout(function(){ if(!ctx.alive()) return; if(ri >= L.rounds) ctx.win(starsByMiss(A.lv.miss, L.rounds)); else round(); }, 700); }
      else { this.className += ' wrong'; ctx.miss(); } };
  }
  round();
};
/* 🖼 構圖擺放:在畫框裡拖東西,系統依構圖規則量位置 */
R.compose = function(L, ctx){
  var objs = JSON.parse(JSON.stringify(L.objs)), fr, i, guide = '', PT = [[33.33, 33.33, '左上'], [66.66, 33.33, '右上'], [33.33, 66.66, '左下'], [66.66, 66.66, '右下']], tgt = PT[Math.floor(Math.random() * 4)];
  var fw = 'min(86vmin,74vw)', fh = 'min(64.5vmin,55.5vw)';
  /* ★ v1.1.0 第 18 項:物件起始位置隨機(避開目標);三分法每次指定一個交叉點 */
  /* ★ v1.1.3(檢查報告第 16 項):真的避開目標點、物件彼此不疊在一起(最多試 40 次,試不到就用最後一次) */
  for(i = 0; i < objs.length; i++) objs[i].x = null;
  objs.slice().sort(function(a, b){ return (b.main ? 1 : 0) - (a.main ? 1 : 0); }).forEach(function(o){ (function(o){ var t, k, ok, q;
    if(L.rule === 'thirds' && o.main){ o.x = 50 + (Math.random() - 0.5) * 8; o.y = 50 + (Math.random() - 0.5) * 8; return; }
    for(t = 0; t < 40; t++){ o.x = clamp(Math.round(12 + Math.random() * 76), 8, 92); o.y = clamp(Math.round(14 + Math.random() * 72), 10, 90); ok = true;
      if(L.rule === 'thirds' && Math.abs(o.x - tgt[0]) + Math.abs(o.y - tgt[1]) < 16) ok = false;
      for(k = 0; ok && k < objs.length; k++){ q = objs[k]; if(q === o || q.x == null) continue; if(Math.abs(q.x - o.x) < 14 && Math.abs(q.y - o.y) < 16) ok = false; }
      if(ok) break; } })(o); });
  if(L.rule === 'thirds') ctx.ask('把主角「🏠 房子」拖到 <b>' + tgt[2] + '</b> 的三分線交叉點');
  if(L.rule === 'thirds') guide = '<div class="g" style="left:33.33%;top:0;bottom:0;width:.3vmin"></div><div class="g" style="left:66.66%;top:0;bottom:0;width:.3vmin"></div><div class="g" style="top:33.33%;left:0;right:0;height:.3vmin"></div><div class="g" style="top:66.66%;left:0;right:0;height:.3vmin"></div>';
  else if(L.rule === 'symmetry') guide = '<div class="g" style="left:50%;top:0;bottom:0;width:.3vmin;opacity:.6"></div>';
  else if(L.rule === 'persp') guide = '<div class="g" style="top:' + L.horizon + '%;left:0;right:0;height:.4vmin;background:rgba(58,47,69,.45)"></div>';
  if(L.rule === 'thirds') guide += '<div style="position:absolute;left:' + tgt[0] + '%;top:' + tgt[1] + '%;width:5vmin;height:5vmin;margin:-2.5vmin 0 0 -2.5vmin;border:.5vmin dashed #ff7a59;border-radius:50%;pointer-events:none"></div>';
  ctx.body.innerHTML = '<div class="art-frame" id="art-fr" style="width:' + fw + ';height:' + fh + (L.rule === 'persp' ? ';background:linear-gradient(#cfe9ff 0 ' + L.horizon + '%,#bfe6a8 ' + L.horizon + '% 100%)' : '') + '">' + guide + '</div>';
  fr = $('art-fr');
  for(i = 0; i < objs.length; i++) (function(o, k){
    var e = document.createElement('div'); e.className = 'art-obj'; e.textContent = o.e; e.style.fontSize = o.s + 'vmin'; e.style.left = o.x + '%'; e.style.top = o.y + '%';
    fr.appendChild(e);
    dragify(e, { live: true, onMove: function(x, y){ var r = fr.getBoundingClientRect(); o.x = clamp((x - r.left) / r.width * 100, 4, 96); o.y = clamp((y - r.top) / r.height * 100, 6, 94); e.style.left = o.x + '%'; e.style.top = o.y + '%'; } });
  })(objs[i], i);
  ctx.act('✔ 檢查構圖', function(){
    var res = judge();
    if(res.stars){ ctx.act(''); ctx.win(Math.max(1, Math.min(res.stars, starsByMiss(A.lv.miss, 4) + 1)), res.card); }
    else { ctx.miss(); toast(res.msg); }
  });
  function judge(){
    var m, d, best = 99, pts = [[33.33, 33.33], [66.66, 33.33], [33.33, 66.66], [66.66, 66.66]], j, a, b, c, k1, k2, k3;
    if(L.rule === 'thirds'){
      for(j = 0; j < objs.length; j++) if(objs[j].main) m = objs[j];
      best = Math.sqrt(Math.pow(m.x - tgt[0], 2) + Math.pow((m.y - tgt[1]) * 0.75, 2));
      for(j = 0; j < 4; j++){ d = Math.sqrt(Math.pow(m.x - pts[j][0], 2) + Math.pow((m.y - pts[j][1]) * 0.75, 2)); if(d < 8 && pts[j][0] !== tgt[0] || d < 8 && pts[j][1] !== tgt[1]){ if(d < best) return { stars: 0, msg: '這是另一個交叉點喔,題目要的是「' + tgt[2] + '」那一個' }; } }
      if(best <= 6) return { stars: 3, card: [{ ok: 1, t: '房子剛好在' + tgt[2] + '的三分線交叉點上,畫面很生動!' }] };
      if(best <= 10) return { stars: 2, card: [{ ok: 1, t: '房子靠近交叉點了。' }, { ok: 0, t: '再對準交叉點一點點會更好。' }] };
      return { stars: 0, msg: Math.abs(m.x - 50) < 8 && Math.abs(m.y - 50) < 8 ? '房子放在正中間了,試試看移到' + tgt[2] + '的交叉點(虛線圈)' : '把房子拖到' + tgt[2] + '的交叉點(虛線圈)' };
    }
    if(L.rule === 'symmetry'){
      a = null; b = []; for(j = 0; j < objs.length; j++){ if(objs[j].main) a = objs[j]; else b.push(objs[j]); }
      c = Math.abs(a.x - 50) + Math.abs(b[0].x + b[1].x - 100) + Math.abs(b[0].y - b[1].y);
      if(Math.abs(b[0].x - b[1].x) < 20) return { stars: 0, msg: '兩棵樹要分開放在左右兩邊' };
      if(Math.abs(a.x - 50) > 7) return { stars: 0, msg: '城堡要放在中間那條線上' };
      if(c <= 10) return { stars: 3, card: [{ ok: 1, t: '左右完全對稱,畫面很穩重!' }] };
      if(c <= 18) return { stars: 2, card: [{ ok: 1, t: '已經是對稱構圖了。' }, { ok: 0, t: '兩棵樹離中線的距離、高度再一致一點。' }] };
      return { stars: 0, msg: '兩棵樹離中線要一樣遠、高度一樣' };
    }
    if(L.rule === 'persp'){
      for(j = 0; j < objs.length; j++){ if(objs[j].k === 1) k1 = objs[j]; if(objs[j].k === 2) k2 = objs[j]; if(objs[j].k === 3) k3 = objs[j]; }
      if(!(k1.y < k2.y - 4 && k2.y < k3.y - 4)) return { stars: 0, msg: '最大的樹放最下面(近),最小的放最上面(遠)' };
      if(k1.y < L.horizon - 4) return { stars: 0, msg: '樹不會長在天空裡,最遠的樹放在地平線上' };
      d = Math.abs(k1.y - L.horizon - 4);
      if(d <= 8) return { stars: 3, card: [{ ok: 1, t: '近大遠小,最遠的樹貼著地平線,很有深度!' }] };
      return { stars: 2, card: [{ ok: 1, t: '大小與上下順序都對了。' }, { ok: 0, t: '最小的樹再靠近地平線,距離感會更強。' }] };
    }
    if(L.rule === 'diagonal'){
      a = objs.slice().sort(function(p, q){ return p.x - q.x; });
      var mx = 0, my = 0, sxx = 0, sxy = 0, slope, res = 0;
      for(j = 0; j < a.length; j++){ mx += a[j].x; my += a[j].y; } mx /= a.length; my /= a.length;
      for(j = 0; j < a.length; j++){ sxx += (a[j].x - mx) * (a[j].x - mx); sxy += (a[j].x - mx) * (a[j].y - my); }
      if(a[a.length - 1].x - a[0].x < 40) return { stars: 0, msg: '鳥要從畫面左邊排到右邊' };
      slope = sxy / sxx;
      for(j = 0; j < a.length; j++) res = Math.max(res, Math.abs(a[j].y - (my + slope * (a[j].x - mx))));
      if(slope > -0.35) return { stars: 0, msg: slope > 0.35 ? '方向反了:要從左下排到右上' : '太平了,要斜斜地往右上排' };
      if(res <= 6) return { stars: 3, card: [{ ok: 1, t: '鳥排成一條漂亮的斜線,畫面很有衝勁!' }] };
      if(res <= 11) return { stars: 2, card: [{ ok: 1, t: '對角線的方向對了。' }, { ok: 0, t: '中間有一隻偏離斜線,排直一點更好。' }] };
      return { stars: 0, msg: '四隻鳥要排在同一條斜線上' };
    }
    return { stars: 1 };
  }
};
/* 🔗 ★ v1.1.0 配對(媒材特性、鑑賞步驟、藝術家名片):把左邊名牌拖到右邊對應的句子 */
R.match = function(L, ctx){
  /* ★ v1.1.9 題目重新設計:L.pool + L.pick = 每次從題庫抽 N 組(同一個名牌只抽一句,例如鑑賞四步驟每步隨機一句) */
  if(L.pool){ (function(){ var o = {}, k, used = {}, out = [], pl = shuffle(L.pool.slice()), q;
    for(k in L){ if(L.hasOwnProperty(k)) o[k] = L[k]; }
    for(q = 0; q < pl.length && out.length < (L.pick || pl.length); q++){ if(used[pl[q].a]) continue; used[pl[q].a] = 1; out.push(pl[q]); }
    o.pairs = out; L = o; })(); }
  var rows = shuffle(L.pairs.map(function(p, k){ return { a: p.a, b: p.b, k: k }; })), left = shuffle(L.pairs.map(function(p){ return p.a; })), done = {};
  function paint(){
    var h = '<div style="display:flex;gap:3vmin;align-items:center;justify-content:center;width:100%;height:100%"><div style="display:flex;flex-direction:column;gap:1.4vmin">', i, r;
    for(i = 0; i < left.length; i++) h += '<span class="art-label" data-lb="' + esc(left[i]) + '">' + esc(left[i]) + '</span>';
    h += '</div><div style="display:flex;flex-direction:column;gap:1.1vmin;flex:1;max-width:96vmin">';
    for(i = 0; i < rows.length; i++){ r = rows[i]; h += '<div class="art-mt" data-mt="' + i + '"><span class="slot">' + (done[i] ? '<span class="art-label" style="cursor:default;background:#c9f7d6">' + esc(r.a) + '</span>' : '?') + '</span><span>' + esc(r.b) + '</span></div>'; }
    ctx.body.innerHTML = h + '</div></div>';
    ctx.prog('還剩 ' + left.length + ' 個');
    var ts = ctx.body.querySelectorAll('[data-lb]'), j;
    for(j = 0; j < ts.length; j++) (function(t){ var nm = t.getAttribute('data-lb'); dragify(t, { dropAttr: 'data-mt', dropOk: function(d){ return !done[+d.getAttribute('data-mt')]; },
      onLong: function(){ modal('<h3>🔗 ' + esc(nm) + '</h3><p>' + esc(T(L.tip)) + '</p>'); },
      onDrop: function(x, y, tg){ var m = upFind(tg, 'data-mt'), mi; if(!m) return; mi = +m.getAttribute('data-mt'); if(done[mi]) return;
        if(rows[mi].a === nm){ done[mi] = 1; left.splice(left.indexOf(nm), 1); sfx('sfx-ok', 0.35); paint(); if(!left.length) setTimeout(function(){ ctx.win(starsByMiss(A.lv.miss, rows.length)); }, 500); }
        else { ctx.miss(); shake(m); toast('「' + nm + '」不是這一句,再想想看'); } } }); })(ts[j]);
  }
  paint();
};
/* 🖼 ★ v1.1.0 風格示範圖(全部程式畫的原創小圖,不重製任何名作;著作權原則見設計書第六節) */
function svgStyle(k){
  var h = '<svg viewBox="0 0 240 150" width="100%" height="100%">', i, j, x, y, c, r2 = rng(hashStr('st' + k));
  function R(a, b){ return a + Math.floor(r2() * (b - a + 1)); }
  if(k === 'cave'){ h += '<rect width="240" height="150" fill="#c9a27a"/>'; for(i = 0; i < 40; i++) h += '<circle cx="' + R(0, 240) + '" cy="' + R(0, 150) + '" r="' + R(4, 14) + '" fill="#b88d63" opacity=".5"/>';
    h += '<path d="M40 80 Q60 55 95 62 Q120 60 128 72 L134 70 L130 84 Q120 92 100 92 L96 112 L90 112 L88 94 L62 94 L58 112 L52 112 L50 92 Q38 88 40 80 Z" fill="#7a3b1e"/><path d="M128 72 L140 60 L138 74" stroke="#7a3b1e" stroke-width="4" fill="none"/>';
    h += '<path d="M160 100 L170 80 L180 100 M170 80 L170 60 M162 68 L178 68" stroke="#3a2a1a" stroke-width="4" fill="none"/><circle cx="170" cy="54" r="6" fill="#3a2a1a"/>';
    for(i = 0; i < 5; i++) h += '<path d="M' + (190 + i * 8) + ' 120 l4 -14 l4 14" stroke="#7a3b1e" stroke-width="3" fill="none"/>'; }
  else if(k === 'egypt'){ h += '<rect width="240" height="150" fill="#f0dca0"/><rect x="0" y="0" width="240" height="14" fill="#2e6fd8"/><rect x="0" y="136" width="240" height="14" fill="#2e6fd8"/>';
    for(i = 0; i < 2; i++){ x = 70 + i * 100; h += '<g transform="translate(' + x + ',0)"><path d="M-6 40 Q-2 28 10 30 Q18 32 16 44 L20 46 L14 50 Q12 58 4 58 L0 70 L-14 70 L-10 58 Q-10 48 -6 40 Z" fill="#c8844e"/><path d="M-10 30 Q0 22 14 30 L12 40 L-12 46 Z" fill="#222"/><ellipse cx="9" cy="42" rx="4" ry="2.4" fill="#fff"/><circle cx="9" cy="42" r="1.6" fill="#222"/>'
      + '<rect x="-16" y="70" width="34" height="34" fill="#c8844e"/><path d="M-20 104 L22 104 L18 128 L-16 128 Z" fill="#fff"/><path d="M-12 128 l-6 8 h12 Z M8 128 l12 8 h-12 Z" fill="#c8844e"/><path d="M18 76 L40 66" stroke="#c8844e" stroke-width="6"/></g>'; }
    h += '<path d="M14 30 h22 M14 40 h22 M14 50 h22 M204 30 v28 M196 38 h16" stroke="#8a5a2b" stroke-width="3"/><circle cx="204" cy="24" r="6" fill="none" stroke="#8a5a2b" stroke-width="3"/>'; }
  else if(k === 'glass'){ h += '<rect width="240" height="150" fill="#222"/><path d="M60 150 L60 50 Q120 -10 180 50 L180 150 Z" fill="#111"/>'; c = ['#e8302f', '#2e6fd8', '#f9e11e', '#3bb54a', '#8e3fb5', '#1aa6a0'];
    for(i = 0; i < 6; i++){ for(j = 0; j < 4; j++){ x = 64 + i * 19; y = 52 + j * 24; h += '<rect x="' + x + '" y="' + y + '" width="17" height="22" fill="' + c[(i + j * 2) % 6] + '" stroke="#111" stroke-width="3"/>'; } }
    h += '<circle cx="120" cy="38" r="20" fill="#f9e11e" stroke="#111" stroke-width="3"/><path d="M120 18 L120 58 M100 38 L140 38" stroke="#111" stroke-width="3"/>'; }
  else if(k === 'impress' || k === 'scene'){ h += '<rect width="240" height="150" fill="' + (k === 'scene' ? '#ffb27a' : '#bcd8f0') + '"/>';
    for(i = 0; i < (k === 'scene' ? 0 : 90); i++){ y = R(0, 75); h += '<rect x="' + R(0, 236) + '" y="' + y + '" width="9" height="3" rx="1.5" fill="' + ['#f6c6a6', '#cfe3f6', '#ffe7a8', '#b4cde8'][R(0, 3)] + '" transform="rotate(' + R(-20, 20) + ' 120 ' + y + ')"/>'; }
    if(k === 'scene'){ h += '<rect y="0" width="240" height="40" fill="#ff8f6b"/><rect y="40" width="240" height="40" fill="#ffc07a"/><circle cx="150" cy="80" r="22" fill="#ffdf5e"/>'; }
    h += '<rect y="80" width="240" height="70" fill="' + (k === 'scene' ? '#4b5fb5' : '#5f8fc4') + '"/>';
    for(i = 0; i < 110; i++){ x = R(0, 236); y = R(82, 148); h += '<rect x="' + x + '" y="' + y + '" width="' + R(6, 12) + '" height="2.6" rx="1.3" fill="' + (k === 'scene' ? ['#ffdf5e', '#7a6fd0', '#38489a', '#ff9f6b'][R(0, 3)] : ['#ffffff', '#8fb8e2', '#3f6ea8', '#ffe7a8'][R(0, 3)]) + '"/>'; }
    if(k === 'scene'){ h += '<path d="M70 104 L102 104 L96 112 L76 112 Z" fill="#3a2f45"/><path d="M86 104 L86 86 L98 102 Z" fill="#fff"/><rect x="200" y="54" width="12" height="44" fill="#fff" stroke="#3a2f45" stroke-width="2"/><rect x="200" y="54" width="12" height="10" fill="#e8302f"/><path d="M196 54 L216 54 L206 44 Z" fill="#3a2f45"/>';
      h += '<path d="M40 40 q5 -5 10 0 q5 -5 10 0 M60 26 q4 -4 8 0 q4 -4 8 0 M120 30 q4 -4 8 0 q4 -4 8 0" stroke="#3a2f45" stroke-width="2" fill="none"/>'; } }
  else if(k === 'pointil'){ h += '<rect width="240" height="150" fill="#fffdf6"/>';
    for(i = 0; i < 700; i++){ x = R(2, 238); y = R(2, 148); c = y < 70 ? ['#8fc4ef', '#c7e4ff', '#ffe9a8'][R(0, 2)] : (y < 100 ? ['#3bb54a', '#a6d22e', '#2e6fd8'][R(0, 2)] : ['#f7931e', '#f9e11e', '#3bb54a'][R(0, 2)]);
      if(Math.pow(x - 170, 2) + Math.pow(y - 60, 2) < 280) c = ['#e8302f', '#f05a28'][R(0, 1)]; h += '<circle cx="' + x + '" cy="' + y + '" r="2.2" fill="' + c + '"/>'; } }
  else if(k === 'vangogh'){ h += '<rect width="240" height="150" fill="#1e3c8c"/>';
    for(i = 0; i < 4; i++){ x = 34 + i * 48; y = 42 + (i % 2) * 22; for(j = 0; j < 3; j++){ var sp = '', tt, rr; for(tt = 0; tt <= 3.2 * Math.PI; tt += 0.3){ rr = 2 + tt * (2.2 + j * 0.5); sp += (sp ? ' L' : 'M') + (x + rr * Math.cos(tt + j)).toFixed(1) + ' ' + (y + rr * Math.sin(tt + j) * 0.7).toFixed(1); }
      h += '<path d="' + sp + '" stroke="' + ['#cfe3ff', '#f9e11e', '#7fb2ff'][j] + '" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'; } }   /* 旋渦筆觸 */
    for(i = 0; i < 6; i++) h += '<circle cx="' + R(10, 230) + '" cy="' + R(8, 30) + '" r="2.5" fill="#ffe25e"/>';
    h += '<circle cx="205" cy="28" r="14" fill="#ffe25e"/><circle cx="205" cy="28" r="20" fill="none" stroke="#ffd03a" stroke-width="3"/><path d="M0 120 Q60 100 120 118 T240 112 L240 150 L0 150 Z" fill="#203060"/><path d="M40 150 Q30 90 46 40 Q52 90 60 150 Z" fill="#14281a"/>'; }
  else if(k === 'fauve'){ h += '<rect width="240" height="150" fill="#ff8a00"/><rect x="0" y="0" width="120" height="150" fill="#e8302f"/><circle cx="160" cy="70" r="36" fill="#3bb54a"/><path d="M146 66 q4 -4 8 0 M168 66 q4 -4 8 0" stroke="#5b4bc4" stroke-width="4" fill="none"/><path d="M150 86 q10 8 20 0" stroke="#c8338a" stroke-width="5" fill="none"/><path d="M124 38 Q160 8 196 38" stroke="#2e6fd8" stroke-width="10" fill="none"/><path d="M30 150 L30 60 M30 80 Q60 40 80 70 M30 70 Q0 40 10 30" stroke="#1aa6a0" stroke-width="8" fill="none"/><circle cx="60" cy="40" r="18" fill="#f9e11e"/>'; }
  else if(k === 'cubism'){ h += '<rect width="240" height="150" fill="#c9b79c"/>'; c = ['#8a7a64', '#b39b74', '#6f6252', '#d8c8a8', '#9a8a70'];
    for(i = 0; i < 16; i++) h += '<polygon points="' + R(20, 220) + ',' + R(10, 140) + ' ' + R(20, 220) + ',' + R(10, 140) + ' ' + R(20, 220) + ',' + R(10, 140) + '" fill="' + c[i % 5] + '" stroke="#3a2f45" stroke-width="2" opacity=".9"/>';
    h += '<path d="M100 40 L130 30 L140 70 L120 110 L96 90 Z" fill="#e2d3b4" stroke="#3a2f45" stroke-width="3"/><circle cx="114" cy="56" r="5" fill="#3a2f45"/><path d="M128 50 l8 4 l-8 4 Z" fill="#3a2f45"/>'; }
  else if(k === 'surreal'){ h += '<rect width="240" height="150" fill="#9fd0ff"/><rect y="100" width="240" height="50" fill="#f0d79a"/><path d="M150 100 L150 40 L180 40 L180 100 Z" fill="#8b5a2b" stroke="#3a2f45" stroke-width="3"/><circle cx="174" cy="72" r="3" fill="#f9e11e"/><rect x="152" y="42" width="26" height="56" fill="#cfe9ff" opacity=".5"/>'
      + '<path d="M40 40 Q60 26 80 40 Q60 54 40 40 Z M80 40 L92 30 L92 50 Z" fill="#f7931e" stroke="#3a2f45" stroke-width="2"/><circle cx="52" cy="38" r="2" fill="#3a2f45"/><path d="M90 70 Q104 62 118 70 Q104 78 90 70 Z M118 70 L126 64 L126 76 Z" fill="#c8338a" stroke="#3a2f45" stroke-width="2"/><ellipse cx="60" cy="118" rx="26" ry="6" fill="#d8bf7f"/><path d="M50 116 L60 80 L70 116" fill="#fff" stroke="#3a2f45" stroke-width="2"/>'; }
  else if(k === 'pop'){ c = [['#f9e11e', '#e8302f'], ['#3bb54a', '#c8338a'], ['#2e6fd8', '#f7931e'], ['#ff8fb0', '#1aa6a0']];
    for(i = 0; i < 4; i++){ x = (i % 2) * 120; y = Math.floor(i / 2) * 75; h += '<rect x="' + x + '" y="' + y + '" width="120" height="75" fill="' + c[i][0] + '"/>';
      for(j = 0; j < 30; j++) h += '<circle cx="' + (x + 6 + (j % 10) * 12) + '" cy="' + (y + 8 + Math.floor(j / 10) * 26) + '" r="2" fill="#fff" opacity=".6"/>';
      h += '<path d="M' + (x + 40) + ' ' + (y + 60) + ' Q' + (x + 60) + ' ' + (y + 10) + ' ' + (x + 80) + ' ' + (y + 60) + ' Z" fill="' + c[i][1] + '" stroke="#111" stroke-width="3"/><circle cx="' + (x + 60) + '" cy="' + (y + 32) + '" r="8" fill="#fff" stroke="#111" stroke-width="3"/>'; } }
  else if(k === 'ink'){ h += '<rect width="240" height="150" fill="#f4efe2"/><path d="M0 120 Q40 50 70 80 Q100 20 140 70 Q170 40 200 80 Q220 70 240 90 L240 150 L0 150 Z" fill="#9a9a9a" opacity=".55"/><path d="M0 130 Q50 80 90 110 Q130 70 170 110 Q210 90 240 120 L240 150 L0 150 Z" fill="#4a4a4a" opacity=".8"/>'
      + '<path d="M160 40 Q190 10 220 40" stroke="#222" stroke-width="1.5" fill="none" opacity=".4"/><path d="M30 140 L30 100 M30 110 Q40 98 50 102 M30 118 Q20 108 12 112" stroke="#222" stroke-width="3" fill="none"/><rect x="196" y="16" width="14" height="22" fill="#c8302f"/>'; }
  else if(k === 'baroque'){ h += '<defs><radialGradient id="artbq" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#ffe2a8"/><stop offset=".35" stop-color="#8a5a2b"/><stop offset="1" stop-color="#140c06"/></radialGradient></defs><rect width="240" height="150" fill="url(#artbq)"/>'
      + '<ellipse cx="100" cy="64" rx="24" ry="30" fill="#f2c79a"/><path d="M100 34 Q124 34 124 64 Q124 94 100 94 Z" fill="#3a2414" opacity=".75"/><path d="M60 150 Q66 100 100 96 Q134 100 140 150 Z" fill="#5a1e10"/><path d="M60 150 Q66 100 100 96 L100 150 Z" fill="#a8461f" opacity=".7"/><path d="M76 40 Q100 14 126 42 L122 50 Q100 30 80 50 Z" fill="#2a1a0c"/>'; }
  return h + '</svg>';
}
/* ✍️ 畫畫題:開創作畫布,交件後系統評分 */
R.draw = function(L, ctx){
  ctx.body.innerHTML = '<div style="text-align:center;max-width:110vmin"><div style="font-size:8vmin">✍️</div><p style="font-weight:900;font-size:3vmin">' + esc(L.ask) + '</p><p style="color:#6b6178;font-size:2.4vmin">' + esc(T(L.tip)) + '</p></div>';
  ctx.body.firstChild.innerHTML += '<p style="font-size:2.3vmin;background:#c9f2c0;border-radius:1.2vmin;padding:.6vmin 1.2vmin;display:inline-block">' + esc(T({ c: '🖼 不知道怎麼畫?畫布右上角按「參考示範」,會出現半透明的示範圖,照著描就能過關!', p: '畫布右上角「參考示範」可顯示半透明示範圖供描繪。' })) + '</p>';   /* ★ v1.4.2 */
  ctx.ask('準備好就打開畫布');
  ctx.act('🎨 打開畫布', function(){
    canvasOpen({ task: L.task, title: L.n, ask: L.ask, brushes: L.brushes, gray: L.gray, grid: L.grid, ratio: '4:3', demo: true,
      onSubmit: function(img, cv){ var r = evalDraw(L.task, img), dh = '', db = [];
        /* ★ v1.4.2(2026-12-04・老師「交作品前的檢查如果未滿二星,在解說的地方自動跳出參考示範圖給學生看」)*/
        if(r.stars < 2 && demoOk(L.task, 1200, 900) === 3){ dh = '<div class="scard" style="text-align:center;background:#eaf9e4"><b>🖼 ' + esc(T({ c: '參考示範:照這樣畫就能拿 ⭐⭐⭐', p: '參考示範(可達三星)' })) + '</b><img src="' + demoUrl(L.task) + '" alt="" style="display:block;width:100%;max-width:56vmin;margin:.8vmin auto 0;border-radius:1vmin;border:.3vmin solid #3a2f45;background:#fff"><div style="font-size:2.1vmin;color:#6b6178;margin-top:.5vmin">' + esc(T(DEMO_TIP[L.task] || { c: '', p: '' })) + '</div></div>';
          db = [{ t: '🖼 打開示範來描', cls: 'go', cb: function(){ if(cv.demoOn) cv.demoOn(); } }]; }
        /* ★ v1.3.9(老師選 A)只拿到 1 星、這關還沒 ⭐⭐ ⇒ 先讓學生選「再修一下」(不算錯、畫布不關)或「就交這樣」 */
        if(r.stars === 1 && (A.lv ? (A.save.stars[A.lv.id] | 0) : 0) < 2){ modal('<h3>⭐ 已經可以過關了!</h3>' + r.card.map(function(c){ return '<div class="scard">' + (c.ok ? '✅ ' : '💡 ') + esc(c.t) + '</div>'; }).join('') + dh + '<p style="font-size:2.3vmin;color:#6b6178">照 💡 再修一下就有機會拿 ⭐⭐(全部關卡 ⭐⭐ 可以解鎖遊戲美術設計師)。</p>',
            db.concat([{ t: '✏️ 再修一下', cls: db.length ? 'ghost' : 'go' },{ t: '就交這樣 ⭐', cls: 'ghost', cb: function(){ if(cv.dropDraft) cv.dropDraft(); cv.close(true); ctx.win(r.stars, r.card); } }])); return; }
        /* ★ v1.4.10(2026-12-07・老師「創藝工坊全修」)第 4 項:畫畫題過關 ⇒ 這題草稿本機+雲端一起刪(原本過關後沒刪,下次進來又問要不要接著畫) */
        if(r.stars){ if(cv.dropDraft) cv.dropDraft(); cv.close(true); ctx.win(r.stars, r.card); } else { ctx.miss(); modal('<h3>再畫一下!</h3>' + r.card.map(function(c){ return '<div class="scard">' + (c.ok ? '✅ ' : '💡 ') + esc(c.t) + '</div>'; }).join('') + dh, db.length ? db.concat([{ t: '自己再畫畫看', cls: 'ghost' }]) : null); } } });
  });
};

/* ══ IndexedDB(作品與草稿;鍵一律以 uid 開頭) ══ */
function idb(cb){ if(A.db){ cb(A.db); return; } try{ var r = indexedDB.open('lxps_art', 1); r.onupgradeneeded = function(){ try{ r.result.createObjectStore('works'); }catch(e){} }; r.onsuccess = function(){ A.db = r.result; cb(A.db); }; r.onerror = function(){ cb(null); }; }catch(e){ cb(null); } }
function idbPut(k, v, cb){ idb(function(db){ if(!db){ if(cb) cb(false); return; } try{ var tx = db.transaction('works', 'readwrite'); tx.objectStore('works').put(v, k); tx.oncomplete = function(){ if(cb) cb(true); }; tx.onerror = function(){ if(cb) cb(false); }; }catch(e){ if(cb) cb(false); } }); }
function idbGet(k, cb){ idb(function(db){ if(!db){ cb(null); return; } try{ var q = db.transaction('works').objectStore('works').get(k); q.onsuccess = function(){ cb(q.result || null); }; q.onerror = function(){ cb(null); }; }catch(e){ cb(null); } }); }
function idbDel(k, cb){ idb(function(db){ if(!db){ if(cb) cb(); return; } try{ var tx = db.transaction('works', 'readwrite'); tx.objectStore('works')['delete'](k); tx.oncomplete = function(){ if(cb) cb(); }; }catch(e){ if(cb) cb(); } }); }
/* ★ v1.4.10(2026-12-07・老師「創藝工坊全修」)第 10 項:原本把整台平板所有學生的完整圖層都讀進記憶體再篩 ⇒ 改用 IDBKeyRange 只讀 prefix 開頭的鍵(本人的);
   舊瀏覽器沒有 IDBKeyRange 或建範圍失敗 ⇒ 退回原本的全部掃(下面 indexOf 篩選照留,結果一樣) */
function idbList(prefix, cb){ idb(function(db){ var out = []; if(!db){ cb(out); return; } try{ var rg = null; try{ if(prefix && window.IDBKeyRange) rg = IDBKeyRange.bound(prefix, prefix + '￿'); }catch(_r){ rg = null; } var st = db.transaction('works').objectStore('works'), q = rg ? st.openCursor(rg) : st.openCursor(); q.onsuccess = function(){ var c = q.result; if(c){ if(String(c.key).indexOf(prefix) === 0) out.push(c.value); c['continue'](); } else cb(out); }; q.onerror = function(){ cb(out); }; }catch(e){ cb(out); } }); }
/* 共用平板:別人留在這台的「草稿」7 天後清掉(只清草稿,不碰素材快取、不碰作品) */
/* ★ v1.4.10(2026-12-07・老師「創藝工坊全修」)第 2 項:登入還沒確定(A.uid 空的)或是訪客時,'' + '|' 會把本人在內所有帳號 7 天前的草稿都當成別人的刪掉 ⇒ 沒有確定的登入 uid 就不清 */
function idbSweep(){ var me = A.uid, u0 = user(); if(!A.on || A.guest || !me || me === 'guest' || !u0 || u0.uid !== me) return; idb(function(db){ if(!db || A.uid !== me) return; try{ var lim = now() - 7 * 86400000, q = db.transaction('works', 'readwrite').objectStore('works').openCursor(); q.onsuccess = function(){ var c = q.result; if(!c) return; var k = String(c.key); if(k.indexOf(me + '|') !== 0 && k.indexOf('|draft_') > 0 && c.value && c.value.t < lim) c['delete'](); c['continue'](); }; }catch(e){} }); }

/* ══ 🎨 創作畫布(基本版:5 種筆刷、粗細、不透明度、調色盤+長按吸管、4 圖層、復原、雙指縮放、比例、三分法格線;PC 繪圖板/滑鼠/快捷鍵) ══ */
var BRUSH = {
  pencil:   { n: '鉛筆',   e: '✏️', size: 4,  mode: 'line' },
  charcoal: { n: '炭筆',   e: '🖤', size: 14, mode: 'dab', alpha: 0.28, jitter: 0.5, soft: 0, grit: 1 },   /* ★ v1.4.24 炭筆:粗顆粒碎點、紙紋感 */
  marker:   { n: '圓頭麥克筆', e: '🖊', size: 14, mode: 'line', sa: 0.82 },   /* ★ v1.630.0(2026-12-10・老師「美術設計師所有功能都要同步做到自由創作」)改名「圓頭麥克筆」(跟設計師一樣,另外新增平頭麥克筆) */   /* ★ v1.4.24 麥克筆:一整筆同一個濃度(不會一段深一段淺),兩筆交疊才變深,像真的麥克筆 */
  water:    { n: '水彩',   e: '💧', size: 30, mode: 'dab', alpha: 0.07, soft: 1, wet: 1 },   /* ★ v1.4.24 水彩:邊緣顏料堆積(水痕邊)、粗細隨筆壓散開 */
  air:      { n: '噴槍',   e: '💨', size: 46, mode: 'dab', alpha: 0.04, soft: 1 },
  eraser:   { n: '橡皮擦', e: '🧽', size: 24, mode: 'erase' },
  smudge:   { n: '塗抹',   e: '👆', size: 34, mode: 'smudge' },
  mix:      { n: '混色筆', e: '🎨', size: 26, mode: 'mix' },   /* ★ v1.3.7(2026-12-02 11:35・老師「新增混色筆功能,可以調節混色範圍」)沾起底下的顏色跟筆的顏色混合(MGPK.mixer) */   /* ★ v1.3.0 塗抹/暈染(Procreate 塗抹工具):把筆下的顏色往前推開、混在一起 */
  /* ★ v1.1.0 第 21 項:大師卡解鎖的特殊筆刷 + 貼紙印章 */
  pastel:   { n: '粉彩',   e: '🖍', size: 22, mode: 'dab', alpha: 0.16, jitter: 0.35, soft: 1, grit: 1 },   /* ★ v1.4.24 粉彩:粉粉的顆粒 */
  rainbow:  { n: '彩虹筆', e: '🌈', size: 14, mode: 'line', rainbow: 1 },
  mirror:   { n: '對稱筆', e: '🦋', size: 8,  mode: 'line', mirror: 1 },
  neon:     { n: '霓虹筆', e: '✨', size: 10, mode: 'line', glow: 1 },
  stamp:    { n: '貼紙',   e: '🏷', size: 70, mode: 'stamp' },
  /* ★ v1.630.0(2026-12-10・老師「美術設計師所有功能都要同步做到自由創作」)設計師的蠟筆、毛筆、平頭麥克筆、🫠 液化(只出現在自由創作;關卡/活動照關卡筆刷清單) */
  crayon:   { n: '蠟筆',   e: '🖍', size: 18, mode: 'line', crayon: 1, sa: 0.95 },
  ink:      { n: '毛筆',   e: '🖌', size: 16, mode: 'ink' },
  mflat:    { n: '平頭麥克筆', e: '🖋', size: 18, mode: 'flat', sa: 0.8 },
  liquify:  { n: '液化',   e: '🫠', size: 40, mode: 'liq' }
};
var RATIOS = { '1:1': [1000, 1000], '4:3': [1200, 900], '3:4': [900, 1200], '16:9': [1280, 720] };
var GRAYS = ['#ffffff', '#e0e0e0', '#c2c2c2', '#a3a3a3', '#858585', '#666666', '#474747', '#292929', '#0a0a0a'];
function hsv2hex(h, s, v){ var c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c, r = 0, g = 0, b = 0;
  if(h < 60){ r = c; g = x; } else if(h < 120){ r = x; g = c; } else if(h < 180){ g = c; b = x; } else if(h < 240){ g = x; b = c; } else if(h < 300){ r = x; b = c; } else { r = c; b = x; }
  function hx(n){ return ('0' + Math.round((n + m) * 255).toString(16)).slice(-2); } return '#' + hx(r) + hx(g) + hx(b); }
function hex2hsv(hex){ var r = parseInt(hex.substr(1, 2), 16) / 255, g = parseInt(hex.substr(3, 2), 16) / 255, b = parseInt(hex.substr(5, 2), 16) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = 0;
  if(d){ if(mx === r) h = 60 * (((g - b) / d) % 6); else if(mx === g) h = 60 * ((b - r) / d + 2); else h = 60 * ((r - g) / d + 4); }
  if(h < 0) h += 360; return { h: h, s: mx ? d / mx : 0, v: mx }; }

function canvasOpen(opt){
  /* ★ v1.1.0 第 7 項:復原只記筆畫範圍 ⇒ 步數提高到 40(省電 20) */
  /* ★ v1.2.0 圖層上限 4 → 6(省電仍 4),剪刀剪下來可以放到新的圖層 */
  var root = $('art-root'), wrap, cv, W, H, scale = A.lite ? 0.8 : 1, maxL = A.lite ? 4 : 6, undoMax = A.lite ? 20 : 40, PK = window.MGPK || null;
  var ratio = RATIOS[opt.ratio] ? opt.ratio : '4:3';
  W = Math.round(RATIOS[ratio][0] * scale); H = Math.round(RATIOS[ratio][1] * scale);
  var S = { tool: opt.gray ? 'pencil' : (opt.brushes && opt.brushes[0]) || 'pencil', size: {}, op: 1, color: opt.gray ? '#292929' : '#2e6fd8', prev: '#ffffff', recent: (function(){ try{ var a = JSON.parse(lsGet('art_rc_' + (A.uid || 'guest')) || '[]'); return (a && a.push) ? a.filter(function(x){ return typeof x === 'string' && /^#[0-9a-f]{3,8}$/i.test(x); }).slice(0, 10) : []; }catch(eR){ return []; } })(),   /* ★ v1.626.0 最近顏色記在這台、依帳號分開(同美術設計師) */ layers: [], li: 0, undo: [], redo: [], view: { s: 1, x: 0, y: 0 }, grid: !!opt.grid,
            ptr: {}, stroke: null, gest: null, penSeen: 0, space: false, dirty: 0, strokes: 0, eyedrop: false, rafq: false, closed: false, used: {}, tlN: {}, lid: 0, ck: '', sticker: '⭐',
            tol: 32, float: null, fdrag: null, lasso: null, xmode: 'uni', lastFill: null };   /* ★ v1.2.0 tol 油漆桶臨界值、float 剪下/變形中的浮動圖片、lasso 剪刀路徑 */
  /* ★ v1.3.0(2026-11-19・老師選「乙」+「畫筆感壓、即時反應和流暢感再提升;網路上推薦的其他繪圖 APP 好用功能學起來」)
     新狀態:view.r 旋轉(弧度)、view.fx 左右翻轉檢視(1/-1);sym 對稱輔助;persp 透視格線;sel 選取範圍(canvas);selMode 選取方式;
     P = 筆刷偏好(這台裝置,localStorage art_cv_pref):sl 防抖、tp 頭尾變細、pc 筆壓曲線、spd 速度模擬筆壓、pop 筆壓控制透明、gap 縫隙偵測、rcAll 重新著色全部同色 */
  S.view.r = 0; S.view.fx = 1; S.sym = 'off'; S.symN = 6; S.persp = { m: 0, v: [{ x: W * 0.5, y: H * 0.42 }, { x: W * 0.08, y: H * 0.42 }, { x: W * 0.92, y: H * 0.42 }], snap: true };
  S.sel = null; S.selMode = 'rect'; S.selVer = 0; S.gview = false; S.ui = true; S.refw = false;
  /* ★ v1.4.2 參考示範:關卡畫畫題才有(opt.demo),而且示範圖本身要先通過評分 ⭐⭐⭐ */
  S.freeFx = !opt.task && !opt.gray;   /* ★ v1.4.24 新筆觸質感(水彩水痕邊、炭筆粉彩顆粒、麥克筆整筆同濃度)只用在自由創作 */
  var hasDemo = !!(opt.demo && opt.task && demoOk(opt.task, W, H) === 3);
  S.demo = { on: false, a: 35, up: true, c: null };
  var P = { sl: 25, tp: 0, pc: 'std', spd: false, pop: true, gap: 0, rcAll: false, mixR: 50, mixA: 50 };   /* ★ v1.3.7 mixR 混色範圍、mixA 混色程度(跟美術設計師共用) */
  try{ (function(){ var o = JSON.parse(lsGet('art_cv_pref') || 'null'), k0; if(o && typeof o === 'object'){ for(k0 in P){ if(P.hasOwnProperty(k0) && o.hasOwnProperty(k0) && typeof o[k0] === typeof P[k0]) P[k0] = o[k0]; } } })(); }catch(_p){}
  function prefSave(){ var o = null, k1; try{ o = JSON.parse(lsGet('art_cv_pref') || 'null'); }catch(_e){} if(!o || typeof o !== 'object') o = {}; for(k1 in P){ if(P.hasOwnProperty(k1)) o[k1] = P[k1]; } lsSet('art_cv_pref', JSON.stringify(o)); }   /* ★ v1.3.7 合併存(不蓋掉美術設計師另外存的設定) */
  var GAMMA = { soft: 0.6, std: 1, hard: 1.65 };
  var k; for(k in BRUSH){ if(BRUSH.hasOwnProperty(k)) S.size[k] = BRUSH[k].size; }
  /* 畫室自由創作:基本筆刷+已解鎖的特殊筆刷+貼紙;關卡畫畫題照關卡限制(評分公平) */
  var allowed = (opt.brushes || ['pencil', 'charcoal', 'marker', 'water', 'air', 'smudge', 'mix', 'eraser'].concat(brushesOwned())).slice();
  /* ★ v1.630.0(2026-12-10・老師「美術設計師所有功能都要同步做到自由創作」)自由創作(沒有關卡筆刷限制、不是關卡/活動)多設計師的蠟筆、毛筆、平頭麥克筆;🫠 液化、👾 像素模式也只在自由創作 */
  S.freeAll = !opt.brushes && !opt.task && !opt.gray;
  if(S.freeAll){ (function(){ var ins = ['crayon', 'ink', 'marker', 'mflat'], i0 = allowed.indexOf('marker'), j0; if(i0 >= 0) allowed.splice(i0, 1); i0 = allowed.indexOf('charcoal') + 1; for(j0 = 0; j0 < ins.length; j0++) allowed.splice(i0 + j0, 0, ins[j0]); })(); }
  S.liqM = 'push'; S.liqS = 50; S.liqSp = 20; S.liqB = null; S.px = { on: false, n: 32 };   /* 液化方式/強度/擴散、像素模式(格數 = 橫向幾格) */
  if((opt.stickers || (!opt.task && !opt.gray)) && allowed.indexOf('stamp') < 0) allowed.push('stamp');
  function mkC(){ var c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
  function addLayer(img, nm){ if(S.layers.length >= maxL){ toast('圖層最多 ' + maxL + ' 層'); return; } var c = mkC(); if(img) c.getContext('2d').drawImage(img, 0, 0, W, H); S.layers.splice(S.li + (S.layers.length ? 1 : 0), 0, { c: c, vis: true, a: 1, n: nm || ('圖層 ' + (S.layers.length + 1)), id: ++S.lid }); S.li = S.layers.indexOf(S.layers.filter(function(l){ return l.c === c; })[0]); }
  /* ★ v1.2.0 圖層名稱跟著作品/草稿一起存(lnames) */
  function lnames(){ return S.layers.map(function(l){ return l.n; }); }
  /* ★ v1.2.0 圖層 ⋯ 設定(透明度/參照/阿爾法鎖定)也跟著存 */
  function lprops(){ return S.layers.map(function(l){ var o = { a: l.a, ref: l.ref ? 1 : 0, lk: l.lk ? 1 : 0 }; if(l.bm && l.bm !== 'source-over') o.bm = l.bm; if(l.clip) o.clip = 1; return o; }); }   /* ★ v1.3.0 + 混合模式、剪切遮罩 */
  function bmOk(m){ var i; if(!PK || !PK.BM) return false; for(i = 0; i < PK.BM.length; i++){ if(PK.BM[i][0] === m) return true; } return false; }
  function propApply(L, arr, i){ var p = arr && arr[i]; if(!p || typeof p !== 'object') return L; if(typeof p.a === 'number') L.a = clamp(p.a, 0.1, 1); L.ref = !!p.ref; L.lk = !!p.lk; if(p.bm && bmOk(p.bm)) L.bm = p.bm; L.clip = !!p.clip; return L; }
  function nmOf(arr, i){ var v = arr && arr[i]; return (typeof v === 'string' && v) ? v.slice(0, 12) : ''; }
  var sc = mkC(), scx = sc.getContext('2d');
  /* ★ v1.1.0 第 6 項:作用圖層以外的圖層預先合成成「下面一張+上面一張」,每次重畫只畫 3 張(原本 4 層全畫)
     ★ 第 7 項:筆畫開始前把作用圖層拍一張(重複使用同一張,不另外配記憶體),筆畫結束只把「畫到的範圍」切下來存成復原 */
  var cBelow = mkC(), cAbove = mkC(), snap = mkC(), snx = snap.getContext('2d');
  function cacheKey(){ var a = [S.li], i, L; for(i = 0; i < S.layers.length; i++){ L = S.layers[i]; a.push(L.id + (L.vis ? 'v' : 'h') + L.a + (L.bm || '') + (L.clip ? 'c' : '')); } return a.join('|'); }
  /* ══ ★ v1.3.0 圖層合成(混合模式 + 剪切遮罩)══
     「群組」= 一個基底圖層 + 緊接在它上面、開了剪切遮罩的圖層;剪切的圖層只顯示在基底有畫的地方。
     畫面:cBelow(白紙+作用群組下面的全部,快取)→ 作用群組(每幀現畫,含正在畫的這一筆)→ 上面的群組(都是一般模式 ⇒ 快取 cAbove;有特殊混合模式 ⇒ 每幀照順序畫才正確)。
     匯出/評分/油漆桶取樣/吸管都走同一個 composeRange,看到的跟存下來的一樣。 */
  var tA = null, tB = null, tC = null;
  function tmpC(k){ if(k === 'A'){ if(!tA) tA = mkC(); return tA; } if(k === 'B'){ if(!tB) tB = mkC(); return tB; } if(!tC) tC = mkC(); return tC; }
  function bmOf(L){ return (L && L.bm) || 'source-over'; }
  function gBase(i){ while(i > 0 && S.layers[i] && S.layers[i].clip) i--; return i; }
  function gEnd(b){ var j = b; while(j + 1 < S.layers.length && S.layers[j + 1].clip) j++; return j; }
  /* 這個圖層「現在」看起來的樣子:正在畫的那一筆(草稿層 sc)也合進來;選取範圍外的不算 */
  function liveOf(i){
    var L = S.layers[i], st = S.stroke, a, x, src;
    if(!st || st.li !== i || !st.scr) return L.c;
    a = tmpC('A'); x = a.getContext('2d'); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.drawImage(L.c, 0, 0);
    src = sc;
    if(S.sel){ var c3 = tmpC('C'), x3 = c3.getContext('2d'); x3.globalCompositeOperation = 'source-over'; x3.clearRect(0, 0, W, H); x3.drawImage(sc, 0, 0); x3.globalCompositeOperation = 'destination-in'; x3.drawImage(S.sel, 0, 0); x3.globalCompositeOperation = 'source-over'; src = c3; }
    x.globalAlpha = S.op * (st.sa || 1); x.globalCompositeOperation = st.mode === 'erase' ? 'destination-out' : (L.lk ? 'source-atop' : 'source-over'); x.drawImage(src, 0, 0);
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; return a; }
  /* 畫一個群組到 x(x 的座標系 = 畫布座標);回傳群組最後一層的編號 */
  function drawGroup(x, b){
    var e = gEnd(b), L = S.layers[b], j, any = false, st = S.stroke, g, gx, Lj, src;
    if(!L) return b;
    if(!L.vis) return e;
    for(j = b + 1; j <= e; j++){ if(S.layers[j].vis) any = true; }
    if(!any){
      /* 快速路徑(一般模式、沒鎖、沒選取、正在畫這層):直接疊上去,不另外複製圖層 */
      if(st && st.li === b && st.scr && st.mode !== 'erase' && !L.lk && !S.sel && bmOf(L) === 'source-over'){ x.globalAlpha = L.a; x.drawImage(L.c, 0, 0); x.globalAlpha = L.a * S.op * (st.sa || 1); x.drawImage(sc, 0, 0); x.globalAlpha = 1; return e; }
      x.globalAlpha = L.a; x.globalCompositeOperation = bmOf(L); x.drawImage(liveOf(b), 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; return e; }
    g = tmpC('B'); gx = g.getContext('2d'); gx.globalAlpha = 1; gx.globalCompositeOperation = 'source-over'; gx.clearRect(0, 0, W, H); gx.drawImage(liveOf(b), 0, 0);
    for(j = b + 1; j <= e; j++){ Lj = S.layers[j]; if(!Lj.vis) continue; src = liveOf(j);
      if(bmOf(Lj) === 'source-over'){ gx.globalAlpha = Lj.a; gx.globalCompositeOperation = 'source-atop'; gx.drawImage(src, 0, 0); }
      else { var c3 = tmpC('C'), x3 = c3.getContext('2d'); x3.globalAlpha = 1; x3.globalCompositeOperation = 'source-over'; x3.clearRect(0, 0, W, H); x3.globalAlpha = Lj.a; x3.drawImage(src, 0, 0); x3.globalAlpha = 1; x3.globalCompositeOperation = 'destination-in'; x3.drawImage(g, 0, 0); x3.globalCompositeOperation = 'source-over';
        gx.globalAlpha = 1; gx.globalCompositeOperation = bmOf(Lj); gx.drawImage(c3, 0, 0); }
      gx.globalAlpha = 1; gx.globalCompositeOperation = 'source-over'; }
    x.globalAlpha = L.a; x.globalCompositeOperation = bmOf(L); x.drawImage(g, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    return e; }
  function composeRange(x, from, to){ var i = from; if(i > 0 && S.layers[i] && S.layers[i].clip) i = gBase(i); while(i <= to && i < S.layers.length){ i = drawGroup(x, i) + 1; } }
  /* 整張合成(白紙+全部圖層)到一張跟畫布一樣大的畫布 */
  function composeAll(c){ c = c || mkC(); var x = c.getContext('2d'); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); composeRange(x, 0, S.layers.length - 1); return c; }
  function cacheBuild(){
    var xb = cBelow.getContext('2d'), xa = cAbove.getContext('2d'), gb = gBase(S.li), ge = gEnd(gb), i;
    xb.globalAlpha = 1; xb.globalCompositeOperation = 'source-over'; xb.fillStyle = '#fff'; xb.fillRect(0, 0, W, H); if(gb > 0) composeRange(xb, 0, gb - 1);
    xa.globalAlpha = 1; xa.globalCompositeOperation = 'source-over'; xa.clearRect(0, 0, W, H);
    S.aboveLive = false; for(i = ge + 1; i < S.layers.length; i++){ if(!S.layers[i].clip && bmOf(S.layers[i]) !== 'source-over' && S.layers[i].vis) S.aboveLive = true; }
    if(!S.aboveLive && ge + 1 < S.layers.length) composeRange(xa, ge + 1, S.layers.length - 1);
    S.gb = gb; S.ge = ge; S.ck = cacheKey();
  }
  function cacheDirty(){ S.ck = ''; }
  function bbReset(){ S.bb = [1e9, 1e9, -1e9, -1e9]; }
  function bbAdd(x, y, r){ r = (r || 1) + 3; if(x - r < S.bb[0]) S.bb[0] = x - r; if(y - r < S.bb[1]) S.bb[1] = y - r; if(x + r > S.bb[2]) S.bb[2] = x + r; if(y + r > S.bb[3]) S.bb[3] = y + r; }
  function snapTake(li){ snx.clearRect(0, 0, W, H); snx.drawImage(S.layers[li].c, 0, 0); bbReset(); }
  function undoFromSnap(L){
    var b = S.bb, x0 = Math.max(0, Math.floor(b[0])), y0 = Math.max(0, Math.floor(b[1])), x1 = Math.min(W, Math.ceil(b[2])), y1 = Math.min(H, Math.ceil(b[3])), c;
    if(x1 <= x0 || y1 <= y0) return;
    c = document.createElement('canvas'); c.width = x1 - x0; c.height = y1 - y0; c.getContext('2d').drawImage(snap, x0, y0, x1 - x0, y1 - y0, 0, 0, x1 - x0, y1 - y0);
    return opPush({ t: 'px', L: L, x: x0, y: y0, c: c });
  }
  /* ★ v1.2.2(2026-11-13・老師「每次復原,要減去操作數」)— 有算進 S.strokes(交件門檻、自由畫星數、完成度分數)的動作,在那一步復原紀錄記 n:1;
     undo 扣回、redo 加回 ⇒ 畫了又全部復原,次數回到 0,不能靠「畫一筆、復原」灌次數 */
  function cntOp(op){ if(!op) return; S.strokes++; op.n = 1; }   /* 沒有留下復原步驟(什麼都沒畫到)就不算 */

  wrap = document.createElement('div'); wrap.id = 'art-cv';
  wrap.style.cssText = 'position:absolute;inset:0;z-index:40;background:#2b2335;display:flex;flex-direction:column;touch-action:pan-x pan-y';   /* ★ v1.4.11(2026-12-07・老師「IPAD創藝工坊的右側工具欄(圖層)無法往下捲動,導致無法新增或移動圖層」) iPad Safari 會把外層的 touch-action:none 一路套到裡面的圖層清單/下段色票/左側工具欄,手指滑不動 ⇒ 外層改成只禁止捏合縮放;畫布 .stage、滑桿、色票本來就各自 touch-action:none */
  /* ★ v1.4.0(2026-12-03・老師「左方工具分成兩類『筆刷(包含橡皮擦)』『工具』」)— 左欄分兩段:🖌 筆刷(各種筆+橡皮擦+筆刷設定)、🧰 工具(吸管、油漆桶、剪刀、✋ 移動、變形…);
     寬螢幕(PC)排成兩欄,整排工具不用捲就看得到 */
  var vLay = !!(PK && PK.vsHtml && PK.vsBind);   /* ★ v1.627.0 比照美術設計師的版面(直式滑桿、右上顏色+最近顏色、右下圖層、貼紙在左欄);沒有 paintkit 時維持舊版面 */
  var bh = '<div class="cvh">🖌 <span class="lb">筆刷</span></div>', bk = [], tk = [];
  for(k = 0; k < allowed.length; k++){ if(allowed[k] === 'stamp') tk.push(allowed[k]); else if(allowed[k] !== 'eraser') bk.push(allowed[k]); }
  if(vLay && S.freeAll){ (function(){ var od = ['pencil', 'charcoal', 'water', 'air', 'mix', 'smudge', 'crayon', 'ink', 'marker', 'mflat'], a = [], i0; for(i0 = 0; i0 < od.length; i0++) if(bk.indexOf(od[i0]) >= 0) a.push(od[i0]); for(i0 = 0; i0 < bk.length; i0++) if(a.indexOf(bk[i0]) < 0) a.push(bk[i0]); bk = a; })(); }   /* ★ v1.4.48(2026-12-25・老師「自由創作和美術工作坊的介面要一模一樣、調整視窗不可以蓋住畫布」)筆刷順序同設計師 */
  if(allowed.indexOf('eraser') >= 0) bk.push('eraser');
  function toolBtn(t0){ return '<button class="cvb" data-tool="' + t0 + '" title="' + BRUSH[t0].n + ({ pencil: ' (B)', eraser: ' (E)' }[t0] || '') + '">' + BRUSH[t0].e + '<small>' + BRUSH[t0].n + '</small></button>'; }
  for(k = 0; k < bk.length; k++) bh += toolBtn(bk[k]);
  if(!vLay) bh += '<button class="cvb" data-c="cvset" title="筆刷設定:防抖、頭尾變細、筆壓">⚙<small>筆刷設定</small></button>';   /* ★ v1.627.0 比照設計師:筆刷設定直接放在左欄(工具下面),不再是小視窗 */
  var tabs = vLay && S.freeAll;   /* ★ v1.4.48 自由創作:分頁(畫筆/參考/文字貼片)＋畫法(自由手繪/像素點陣),同設計師 */
  bh += '<div class="cvh">🧰 <span class="lb">工具</span></div>';
  if(tabs && PK.liqField) bh += toolBtn('liquify');
  if(!vLay) bh += '<button class="cvb" data-tool="eyedrop" title="吸管 (I)">🧪<small>吸管</small></button>';   /* ★ v1.627.0 比照設計師:吸管放到右上角顏色旁邊 */
  /* ★ v1.2.0 油漆桶(G)、剪刀(L)、變形(T) */
  if(PK) bh += '<button class="cvb" data-tool="bucket" title="油漆桶 (G):點一下填滿;也可以把右邊的顏色拖進畫好的線條裡">🪣<small>油漆桶</small></button><button class="cvb" data-tool="lasso" title="剪刀 (L):圈起來剪下、拖到別的地方或別的圖層">✂️<small>剪刀</small></button><button class="cvb" data-c="move" title="移動 (V):把剪下來的東西(或整個圖層)拖到想要的位置,好了按 ✅ 確認">✋<small>移動</small></button><button class="cvb" data-c="xform" title="變形 (T):把這個圖層放大縮小、旋轉、翻面、扭曲">⤡<small>變形</small></button>'
    /* ★ v1.3.0 選取(S)、重新著色(R)、文字(X 用掉了 ⇒ 鍵盤 Y)、筆刷設定 */
    + '<button class="cvb" data-tool="select" title="選取 (S):圈出範圍,之後只畫在範圍裡">⬚<small>選取</small></button>' + (opt.gray ? '' : '<button class="cvb" data-tool="recolor" title="重新著色 (R):點色塊換成目前的顏色">🔁<small>換色</small></button>') + (PK && vLay ? '<button class="cvb" data-c="adj" title="調整:色相、彩度、明度、模糊">🎛<small>調整</small></button>' : '') + (tabs ? '' : '<button class="cvb" data-tool="text" title="文字:點一下畫面輸入文字">🔤<small>文字</small></button>');
  if(vLay && S.freeAll && PK.liqField && !tabs) bh += toolBtn('liquify') + '<button class="cvb" data-c="pxm" id="art-cv-pxm" title="像素模式:畫筆、橡皮擦、油漆桶都對齊格子(像點陣圖)">👾<small>像素</small></button>';   /* ★ v1.630.0(2026-12-10・老師「美術設計師所有功能都要同步做到自由創作」)🫠 液化、👾 像素模式 */
  if(!tabs) for(k = 0; k < tk.length; k++) bh += toolBtn(tk[k]);
  if(vLay && S.freeAll) bh += '<div class="cvset" id="art-cv-tx" style="display:none"></div>';   /* ★ v1.630.0 液化方式/像素格數(選到才出現) */
  if(vLay && allowed.indexOf('stamp') >= 0) bh += '<div class="cvh">🏷 <span class="lb">貼紙</span></div><div id="art-cv-stk" class="cvstk"></div>';
  if(vLay) bh += '<div class="cvh" id="art-cv-seth">⚙ <span class="lb">筆刷設定</span></div><div class="cvset" id="art-cv-set"></div>';   /* ★ v1.627.0 貼紙跟著工具放左欄 */
  if(vLay && PK) bh += '<div class="cvh" id="art-cv-gdh">📏 <span class="lb">繪圖輔助(只是看的,不會畫進作品)</span></div><div class="cvset" id="art-cv-gd"></div>';   /* ★ v1.4.48(2026-12-25・老師「自由創作和美術工作坊的介面要一模一樣、調整視窗不可以蓋住畫布」)上方的格線/輔助/檢視/置中/快捷鍵改放左欄 */
  if(tabs) bh = '<div class="cvtabs" id="art-cv-tabs"><button data-tb="paint" class="on">🖌<span class="lb"> 畫筆</span></button><button data-tb="ref">🖼<span class="lb"> 參考</span></button><button data-tb="text">🔤<span class="lb"> 文字貼片</span></button></div>'
    + '<div class="cvpg" data-pg="paint"><div class="cvpm" id="art-cv-pm"><button data-pmode="free" class="on">✍️<span class="lb">自由手繪</span></button><button data-pmode="pixel">👾<span class="lb">像素點陣</span></button></div>' + bh + '</div>'
    + '<div class="cvpg" data-pg="ref" style="display:none"><div class="cvset" id="art-cv-rf"></div></div>'
    + '<div class="cvpg" data-pg="text" style="display:none"><div class="cvset"><div class="r">🔤 ' + T({ c: '點一下畫布上想放字的地方,打字後可以拖動、放大、旋轉,好了按 ✅ 確認。', p: '點擊畫布輸入文字;可拖曳、縮放、旋轉,完成按 ✅ 確認。' }) + '</div><div class="r" style="opacity:.8">' + T({ c: '⭐ 貼紙在「🖌 畫筆」分頁下面。', p: '貼紙位於「畫筆」分頁下方。' }) + '</div></div></div>';
  wrap.innerHTML = '<style>#art-cv .cvtop{display:flex;align-items:center;gap:1vmin;padding:1vmin 1.4vmin;background:#fff9ef;border-bottom:.45vmin solid #3a2f45}'
    + '#art-cv .cvtop .tt{flex:1;font-weight:900;font-size:2.3vmin;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}'
    + '#art-cv .cvmain{flex:1;display:flex;min-height:0}'
    + '#art-cv .cvl,#art-cv .cvr{background:#fff9ef;display:flex;flex-direction:column;gap:.8vmin;padding:1vmin;overflow-y:auto}'
    + '#art-cv .cvl{width:11vmin;align-items:center;border-right:.45vmin solid #3a2f45}#art-cv .cvr{width:24vmin;border-left:.45vmin solid #3a2f45}'
    + '#art-cv .cvb{width:9vmin;min-height:0;height:auto;flex:0 0 auto;border:.35vmin solid #3a2f45;border-radius:1.4vmin;background:#fff;font-size:3.2vmin;line-height:1.25;padding:.5vmin 0 .45vmin;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.15vmin;font-family:inherit;color:#2b2335;box-sizing:border-box}'
    + '#art-cv .cvb small{display:block;font-size:1.55vmin;line-height:1.2;font-weight:900;white-space:nowrap}#art-cv .cvb.on{background:#ffd93b;box-shadow:0 0 0 .4vmin #ff7a59}'
    /* ★ v1.4.0 左欄分段標題(🖌 筆刷 / 🧰 工具);寬螢幕(PC 橫向 16:10 以上)左欄排兩欄、右欄選色器縮小,整個介面不用捲就看得到 */
    + '#art-cv .cvh{flex:0 0 auto;width:100%;box-sizing:border-box;text-align:center;font-size:1.6vmin;font-weight:900;color:#fff;background:#3a2f45;border-radius:1vmin;padding:.35vmin 0;margin-top:.3vmin;white-space:nowrap}'
    + '@media (min-aspect-ratio:13/10){#art-cv .cvl{display:grid!important;grid-template-columns:repeat(2,8.4vmin);grid-auto-rows:max-content;align-content:start;justify-content:center;column-gap:.7vmin;row-gap:.7vmin;width:19.5vmin;box-sizing:border-box}#art-cv .cvl .cvh{grid-column:1 / -1}#art-cv .cvb{width:8.4vmin;font-size:3vmin}#art-cv .cvb small{font-size:1.5vmin}#art-cv #art-cv-wheel canvas{max-width:18vmin!important}#art-cv .rlw{flex:1 1 0;min-height:16vmin}#art-cv .rbot{flex:1 1 0;min-height:14vmin}}'
    + '@media (min-aspect-ratio:16/10){#art-cv .cvr{width:27vmin}}'
    + '#art-cv .vsl{writing-mode:vertical-lr;direction:rtl;width:4vmin;height:18vmin;-webkit-appearance:slider-vertical;appearance:slider-vertical}'
    + '#art-cv .slab{font-size:1.6vmin;font-weight:900;text-align:center}'
    + '#art-cv .srow{display:flex;align-items:center;gap:.6vmin}#art-cv .hsl{flex:1;min-width:0;width:100%;margin:0;height:4.4vmin;touch-action:none}#art-cv .srow .sv{min-width:4.2vmin;text-align:right}#art-cv .cvl{overflow-x:hidden}'
    + '#art-cv .cvtop{padding-left:calc(1.4vmin + env(safe-area-inset-left));padding-right:calc(1.4vmin + env(safe-area-inset-right))}#art-cv .cvmain{padding-bottom:env(safe-area-inset-bottom)}#art-cv .cvl{padding-left:calc(1vmin + env(safe-area-inset-left))}#art-cv .cvr{padding-right:calc(1vmin + env(safe-area-inset-right))}'
    + '#art-cv .stage{flex:1;position:relative;overflow:hidden;touch-action:none;cursor:crosshair}'
    + '#art-cv .stage canvas{position:absolute;left:0;top:0;width:100%;height:100%}'
    /* ★ v1.3.1 角度標籤(左上角,畫布沒轉時藏起來)+ 檢視面板的旋轉按鈕排 */
    + '#art-cv .zb{position:absolute;left:50%;top:1vmin;transform:translateX(-50%);z-index:29;display:flex;align-items:center;gap:.6vmin;background:rgba(43,35,53,.82);color:#fff;border-radius:1.6vmin;padding:.3vmin 1vmin;font:900 clamp(11px,1.7vmin,17px) sans-serif}#art-cv .zb input{width:clamp(70px,16vmin,200px)}#art-cv .zb b{min-width:4.5em;text-align:right}#art-cv .zb button{font:900 clamp(12px,1.9vmin,19px) sans-serif;padding:.2vmin .9vmin;border-radius:1vmin;border:.25vmin solid #3a2f45;background:#ffd93b;color:#2b2335;min-height:0;cursor:pointer}#art-cv.nolbl .cvb small,#art-cv.nolbl .zb .zl{display:none}#art-cv.hidel .cvl{display:none!important}'
    + '#art-cv .rotb{position:absolute;left:1vmin;top:1vmin;z-index:30;display:none;align-items:center;gap:.7vmin;background:rgba(43,35,53,.88);color:#fff;border:.35vmin solid #ffd93b;border-radius:1.6vmin;padding:.5vmin .6vmin .5vmin 1.1vmin;font:900 clamp(13px,2.2vmin,22px) sans-serif;box-shadow:0 .5vmin 1.4vmin rgba(0,0,0,.35);touch-action:manipulation}'
    + '#art-cv .rotb span{cursor:pointer;white-space:nowrap}#art-cv .rotb button{font:900 clamp(12px,1.9vmin,19px) sans-serif;padding:.45vmin 1vmin;border-radius:1.2vmin;border:.3vmin solid #3a2f45;background:#ffd93b;color:#2b2335;cursor:pointer;white-space:nowrap}'
    + '#art-cv .cvpop .rdeg{display:block;text-align:center;font-size:2.4vmin;background:#2b2335;color:#ffd93b;border-radius:1.2vmin;padding:.6vmin;margin:.4vmin 0 .7vmin}'
    + '#art-cv .cvpop .rgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:.6vmin;margin:.5vmin 0}#art-cv .cvpop .rgrid .mini{width:100%;padding:.7vmin .3vmin;font-size:1.9vmin;white-space:nowrap}'
    + '#art-cv .cvpop .rgrid .mini.rz{grid-column:1 / -1;background:#c9f2c0}'
    + '#art-cv .cvpop .rin{display:flex;align-items:center;justify-content:center;gap:.7vmin;font-weight:900;font-size:2.2vmin;margin:.3vmin 0}#art-cv .cvpop .rin input{width:5.2em;font:900 clamp(14px,2.4vmin,24px) sans-serif;text-align:center;padding:.4vmin;border:.3vmin solid #3a2f45;border-radius:1vmin}#art-cv .cvpop .rin .mini{background:#ffd93b}'
    + '#art-cv .srow .q{min-height:0;flex:none;border:.3vmin solid #3a2f45;border-radius:50%;width:3vmin;height:3vmin;background:#9fd3ff;font-weight:900;font-size:1.7vmin;padding:0;cursor:pointer;line-height:1}'   /* ★ v1.3.7 混色筆 ? */
    + '#art-cv .cvpop .rtip{text-align:center;font-size:1.8vmin;opacity:.7;margin-bottom:.3vmin}'
    + '#art-cv .sw{width:4.6vmin;height:4.6vmin;border-radius:1vmin;border:.3vmin solid #3a2f45;cursor:pointer;display:inline-block;margin:.3vmin;touch-action:none}'
    + '#art-cv .lmn{border:.3vmin solid #3a2f45;border-top:0;border-radius:0 0 1vmin 1vmin;background:#fff3c4;margin:-.6vmin 0 .4vmin;padding:.5vmin .6vmin;font-size:1.7vmin;font-weight:900}#art-cv .lmn .r{display:flex;align-items:center;gap:.5vmin;margin:.3vmin 0}#art-cv .lmn input[type=range]{flex:1;min-width:0}#art-cv .lmn label{flex:1;display:flex;align-items:center;gap:.4vmin}#art-cv .lmn input[type=checkbox]{width:2.8vmin;height:2.8vmin}#art-cv .lmn .q{border:.3vmin solid #3a2f45;border-radius:50%;width:3.4vmin;height:3.4vmin;background:#9fd3ff;font-weight:900;font-size:1.8vmin;padding:0;cursor:pointer;flex:0 0 auto}'
    + '#art-cv #art-cv-lyr .lyr{gap:.4vmin}#art-cv #art-cv-lyr .lyr img{width:4.6vmin;height:3.6vmin;flex:0 0 auto}#art-cv #art-cv-lyr .lyr .mini{padding:.2vmin .5vmin;flex:0 0 auto}'
    + '#art-cv .lyr .ren{padding:.1vmin .5vmin}#art-cv .lyr.tg{box-shadow:0 0 0 .5vmin #2f7de1;background:#d8ecff}#art-cv .lyr .nm{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}'
    + '#art-cv .lmsb{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;align-items:center;gap:.6vmin;padding:.6vmin;border-radius:1vmin;background:#fff3c4;border:.3vmin solid #ffb627;font-size:1.8vmin;font-size:max(12px,1.8vmin);font-weight:900;color:#5a3a00}#art-cv .lmsb span{flex:1 1 100%}#art-cv .lmsb .mini{flex:1 1 0;min-height:40px;font-size:max(13px,2vmin)}#art-cv .lmsb .mini.go{background:#ffd93b}#art-cv .lmsb .mini[disabled]{opacity:.45}'
    + '#art-cv .lyr .mck{min-width:40px;min-height:40px;font-size:max(18px,2.6vmin);line-height:1}#art-cv .lyr .mck.no{opacity:.45}#art-cv .lyr.mk{box-shadow:0 0 0 .4vmin #ffb627;background:#fffbe6}'
    + '#art-cv .lyr{display:flex;align-items:center;gap:.6vmin;border:.3vmin solid #3a2f45;border-radius:1vmin;padding:.4vmin;background:#fff;font-size:1.9vmin;font-weight:900;cursor:pointer}'
    + '#art-cv .lyr.on{background:#ffd93b}#art-cv .lyr img{width:6vmin;height:4.5vmin;object-fit:contain;background:#fff;border:.2vmin solid #ccc}'
    + '#art-cv .mini{border:.3vmin solid #3a2f45;border-radius:1vmin;background:#fff;font-size:1.9vmin;font-weight:900;padding:.3vmin .8vmin;cursor:pointer;font-family:inherit}'
    /* ★ v1.3.0 筆刷設定/繪圖輔助/檢視 小視窗 */
    + '#art-cv .cvpop{position:absolute;right:1vmin;top:1vmin;z-index:33;width:min(46vmin,80vw);max-height:calc(100% - 2vmin);overflow-y:auto;background:#fff9ef;border:.4vmin solid #3a2f45;border-radius:1.6vmin;padding:.8vmin 1.1vmin;box-shadow:0 .8vmin 2vmin rgba(0,0,0,.35);font-size:1.8vmin;font-weight:900;color:#2b2335;touch-action:pan-y}'
    + '#art-cv .cvpop h4{margin:0 0 .6vmin;font-size:2.1vmin}#art-cv .cvpop .r{display:flex;align-items:center;flex-wrap:wrap;gap:.5vmin;margin:.55vmin 0}#art-cv .cvpop input[type=range]{flex:1;min-width:12vmin}#art-cv .cvpop b{min-width:3.4vmin;text-align:right}#art-cv .cvpop input[type=checkbox]{width:2.6vmin;height:2.6vmin}'
    + '#art-cv .cvpop .q,#art-cv .cvl .q{border:.3vmin solid #3a2f45;border-radius:50%;width:3.4vmin;height:3.4vmin;background:#9fd3ff;font-weight:900;font-size:1.8vmin;padding:0;cursor:pointer;font-family:inherit}'
    + '@media (orientation:landscape) and (max-height:520px){#art-cv .cvpop{font-size:2.6vmin;width:min(64vmin,80vw)}#art-cv .cvpop h4{font-size:3vmin}#art-cv .cvpop .q{width:5vmin;height:5vmin;font-size:2.6vmin}#art-cv .cvpop input[type=checkbox]{width:4vmin;height:4vmin}}'
    + '#art-cv .ctx{position:fixed;z-index:60;background:#fff;border:.4vmin solid #3a2f45;border-radius:1.4vmin;padding:.6vmin;display:flex;flex-direction:column;gap:.4vmin}'
    + '#art-cv .cvtimer{font-weight:900;font-size:2.6vmin;padding:.4vmin 1.2vmin;border-radius:1.4vmin;background:#ffe9a8;border:.35vmin solid #3a2f45;white-space:nowrap}#art-cv .cvtimer.red{background:#ff8a8a;animation:artBeat .8s ease-in-out infinite}'
    + '#art-cv .stk{font-size:3.6vmin;cursor:pointer;display:inline-block;padding:.2vmin .5vmin;border-radius:1vmin}#art-cv .stk.on{background:#ffd93b;box-shadow:0 0 0 .3vmin #ff7a59}'
    /* ★ v1.2.2 右欄三段:整欄不捲(選色器固定右上),圖層小視窗與下段各自捲動 */
    + '#art-cv .cvr{overflow:hidden;gap:.6vmin}#art-cv .rtop{flex:0 0 auto;display:flex;flex-direction:column;gap:.6vmin}'
    + '#art-cv .rlw{flex:3 1 0;min-height:22vmin;display:flex;flex-direction:column;border:.3vmin solid #3a2f45;border-radius:1.2vmin;background:#fff3dc;overflow:hidden}'
    + '#art-cv .rlh{flex:0 0 auto;display:flex;align-items:center;flex-wrap:nowrap;gap:.3vmin;padding:.4vmin .4vmin;background:#ffe2a6;border-bottom:.25vmin solid #3a2f45}#art-cv .rlh .slab{flex:1 1 auto;min-width:0;overflow:hidden;text-align:left;white-space:nowrap}#art-cv .rlh .mini{flex:0 0 auto;padding:.2vmin .5vmin;font-size:1.7vmin}'
    + '#art-cv #art-cv-lyr{position:relative;flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;padding:.5vmin;display:flex;flex-direction:column;gap:.5vmin}#art-cv #art-cv-lyr>*{flex:0 0 auto}'
    + '#art-cv .rbot{flex:2 1 0;min-height:9vmin;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;display:flex;flex-direction:column;gap:.6vmin}'
    + '@media (orientation:landscape) and (max-height:520px){#art-cv .cvl{width:13vmin}#art-cv .cvb{width:11vmin;font-size:4.4vmin}#art-cv .cvb small{font-size:2.2vmin}#art-cv .cvr{width:28vmin}#art-cv .cvtop .tt{font-size:3.2vmin}#art-cv .lyr,#art-cv .mini{font-size:2.6vmin}#art-cv .cvtimer{font-size:3.4vmin}#art-cv .stk{font-size:4.6vmin}#art-cv .lmn{font-size:2.6vmin}#art-cv .lmn .q{width:5vmin;height:5vmin;font-size:2.6vmin}#art-cv .lmn input[type=checkbox]{width:4vmin;height:4vmin}#art-cv .rlh .mini{font-size:2.6vmin;padding:.2vmin .4vmin}#art-cv .rlh .slab{font-size:2.2vmin}#art-cv .rlw{flex-grow:2}#art-cv .rbot{flex-grow:1}#art-cv .cvpop .rdeg{font-size:3.2vmin}#art-cv .cvpop .rgrid .mini{font-size:2.8vmin;padding:1vmin .3vmin}#art-cv .rotb{font-size:3.2vmin}#art-cv .rotb button{font-size:2.9vmin}}'
    /* ★ v1.627.0(2026-12-10・老師「自由創作的面板完全和美術設計師一樣就好了」)#art-cv.vl = 比照美術設計師的版面:深色底、上方圖示+文字按鈕、左欄筆刷/工具格子(同設計師 .dsg-brs)、右上顏色(色環+色票+最近用過的顏色+吸管)、右下圖層視窗;放在整段 CSS 最後,選擇器都加 .vl 蓋過前面 */
    + '#art-cv.vl{background:linear-gradient(160deg,#2b2335,#3d2f57 60%,#1f3a4f) !important;color:#fff}'
    + '#art-cv.vl .cvtop{background:rgba(0,0,0,.28);border-bottom:0;gap:1vmin;padding-top:1vmin;padding-bottom:1vmin;flex-wrap:nowrap;overflow:hidden}'
    + '#art-cv.vl .cvtop .tt{color:#fff;font-size:2.4vmin;flex:1 1 auto;min-width:9vmin}#art-cv.vl .cvtop .sp{flex:0 0 0;width:0}'
    + '#art-cv.vl .cvtop .abtn{flex:0 0 auto;border:0;border-radius:1.4vmin;padding:.9vmin 1.4vmin;font-size:2vmin;font-size:max(12px,2vmin);font-weight:900;line-height:1.2;min-height:0;height:auto;min-width:0;width:auto;background:rgba(255,255,255,.18);color:#fff;box-shadow:0 .5vmin 0 rgba(0,0,0,.25);white-space:nowrap}'
    + '#art-cv.vl .cvtop .abtn.go{background:linear-gradient(#ffd45a,#ff9f2a);color:#4a2a00}#art-cv.vl .cvtop .abtn.cvsave{background:linear-gradient(#7fd0ff,#3b8fe0);color:#fff}'
    + '#art-cv.vl .cvtop .abtn.cvuib{border:.35vmin solid rgba(255,255,255,.85);border-radius:3vmin;background:rgba(30,24,48,.72)}'
    + '#art-cv.vl .cvtop.f1 .abtn.sec .lb{display:none}#art-cv.vl .cvtop.f2 .abtn:not(.cvsave):not(.go) .lb{display:none}#art-cv.vl.nolbl .lb{display:none}'
    + '#art-cv.vl .cvl{width:21vw;box-sizing:border-box;background:rgba(0,0,0,.18);border-right:0;padding:.3vmin .7vmin 1.6vmin calc(.7vmin + env(safe-area-inset-left));display:grid!important;grid-template-columns:repeat(auto-fill,minmax(7vmin,1fr));grid-auto-rows:max-content;align-content:start;justify-content:stretch;gap:.45vmin;overflow-y:auto;overflow-x:hidden}'
    + '#art-cv.vl .cvh{grid-column:1 / -1;width:auto;text-align:left;background:none;color:#ffe08a;font-size:1.7vmin;font-weight:900;padding:0;margin:.9vmin 0 .2vmin;border-radius:0}'
    + '#art-cv.vl .cvb{width:auto;min-width:0;border:0;border-radius:1.2vmin;background:rgba(255,255,255,.85);color:#333;font-size:2.7vmin;line-height:1.15;padding:.6vmin .2vmin;box-shadow:none;gap:.1vmin}#art-cv.vl .cvb small{font-size:1.35vmin;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}'
    + '#art-cv.vl .cvb.on{background:#ffd45a;color:#4a2a00;box-shadow:0 0 0 .3vmin #fff inset}#art-cv.vl.nolbl .cvb{font-size:3.2vmin}'
    + '#art-cv.vl .cvstk{grid-column:1 / -1}#art-cv.vl .stk{font-size:3.4vmin}'
    + '#art-cv.vl .cvr{width:18vw;box-sizing:border-box;background:rgba(0,0,0,.18);border-left:0;padding:.9vmin calc(.9vmin + env(safe-area-inset-right)) 1.2vmin .9vmin;gap:.6vmin}'
    + '#art-cv.vl .rtop{flex:0 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;gap:.4vmin;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y}'
    + '#art-cv.vl .cvsec{font-weight:900;font-size:1.7vmin;color:#ffe08a;margin:.2vmin 0}#art-cv.vl .slab{color:#fff}'
    + '#art-cv.vl .cvcur #art-cv-cur{width:4.8vmin!important;height:4.8vmin!important;border-radius:1.4vmin;border:.35vmin solid #fff;margin:0}#art-cv.vl .cvcur .slab{font-size:1.55vmin}'
    + '#art-cv.vl .cvcur .cvb{margin-left:auto;flex-direction:row;width:auto;font-size:1.9vmin;padding:.5vmin 1vmin;border:.3vmin solid #8a6cc9;background:#fff;color:#3d2f57;white-space:nowrap}#art-cv.vl .cvcur .cvb small{display:inline;font-size:1.7vmin}#art-cv.vl .cvcur .cvb.on{background:#ffd93b;border-color:#e0a800}'
    + '#art-cv.vl #art-cv-wheel{text-align:center}#art-cv.vl #art-cv-wheel canvas{max-width:min(100%,22vh)!important;height:auto!important}'
    + '#art-cv.vl #art-cv-pal .sw,#art-cv.vl #art-cv-rec .sw{width:3.2vmin!important;height:3.2vmin!important;border-radius:50%;border:.3vmin solid #fff;margin:.2vmin}'
    + '#art-cv.vl #art-cv-rec{display:grid;grid-template-columns:repeat(10,1fr);gap:max(2px,.35vmin)}#art-cv.vl #art-cv-rec .sw{width:auto!important;height:auto!important;aspect-ratio:1/1;border-radius:.5vmin;margin:0}#art-cv.vl #art-cv-rec>.slab{grid-column:1 / -1;font-size:1.4vmin;opacity:.7}'
    + '#art-cv.vl #art-cv-pal .mini{font-size:1.5vmin;padding:.3vmin .6vmin}'
    + '#art-cv.vl .rlw{flex:1 1 0;min-height:20vmin;border:.3vmin solid rgba(255,255,255,.35);background:rgba(0,0,0,.15)}#art-cv.vl .rlh{background:rgba(255,255,255,.12);border-bottom:.25vmin solid rgba(255,255,255,.3)}#art-cv.vl .rlh .slab{color:#ffe08a}#art-cv.vl .rlh .mini{border:0;background:rgba(255,255,255,.85)}'
    + '#art-cv.vl .lyr{background:rgba(255,255,255,.14);border:.3vmin solid transparent;color:#fff;font-size:1.7vmin}#art-cv.vl .lyr.on{background:rgba(255,212,90,.32);border-color:#ffd45a}#art-cv.vl .lyr.tg{background:rgba(47,125,225,.35)}#art-cv.vl .lyr.mk{background:rgba(255,182,39,.25)}'
    + '#art-cv.vl .mini,#art-cv.vl .lmn,#art-cv.vl .ctx{color:#2b2335}'
    + '#art-cv.vl .cvtop button,#art-cv.vl .cvl button,#art-cv.vl .cvr button{min-height:0}#art-cv.vl #art-cv-wheel button{height:auto;padding:.3vmin 1vmin;font-size:max(11px,1.5vmin)}#art-cv.vl #art-cv-lyr .lyr .mck{min-width:max(30px,4vmin);min-height:max(30px,4vmin)}#art-cv .zb .zl{white-space:nowrap}#art-cv.vl.hidel .cvl{display:none!important}#art-cv.vl .cvset{grid-column:1 / -1;background:rgba(0,0,0,.22);border-radius:1.2vmin;padding:.5vmin .8vmin;font-size:1.5vmin;font-weight:800;color:#fff}#art-cv.vl .cvset .r{display:flex;align-items:center;flex-wrap:wrap;gap:.5vmin;margin:.35vmin 0}#art-cv.vl .cvset input[type=range]{flex:1;min-width:8vmin;margin:0;touch-action:none}#art-cv.vl .cvset b{min-width:2.6vmin;text-align:right}#art-cv.vl .cvset input[type=checkbox]{width:2.4vmin;height:2.4vmin;margin:0 .4vmin 0 0}#art-cv.vl .cvset label{display:flex;align-items:center}#art-cv.vl .cvset .mini{font-size:1.5vmin;padding:.2vmin .8vmin;border:0}#art-cv.vl .cvset .q{width:2.8vmin;height:2.8vmin;min-height:0;font-size:1.5vmin;border:.25vmin solid #3a2f45;border-radius:50%;background:#9fd3ff;color:#123;padding:0;cursor:pointer}#art-cv.vl .cvset.flash{animation:artSetFl 1s ease-out}@keyframes artSetFl{0%{box-shadow:0 0 0 .6vmin #ffd45a}100%{box-shadow:0 0 0 0 rgba(255,212,90,0)}}#art-cv.vl.nolbl .cvcur .cvb small{display:none}#art-cv.vl .srow .slab{color:#fff}#art-cv.vl .rlh .mini{min-height:0;height:max(22px,3.2vmin);padding:0 .5vmin;line-height:1}#art-cv.vl #art-cv-lyr .lyr .mini{min-height:max(22px,3.6vmin);height:auto}#art-cv.vl #art-cv-lyr .lyr{padding:.25vmin .4vmin}#art-cv.vl #art-cv-pal .mini{min-height:0;height:auto;line-height:1.2;white-space:normal}#art-cv.vl .cvcur .cvb{min-height:0}'
    + '#art-cv.vl .mgpk-vdock{flex:0 0 auto;align-self:stretch;height:auto;padding-left:env(safe-area-inset-left)}#art-cv.vl.hidel .mgpk-vdock{padding-left:calc(env(safe-area-inset-left))}#art-cv.vl.uioff .mgpk-vdock{display:none}'
    /* ★ v1.4.48 跟美術設計師同尺寸:上方工具列、筆刷格、分頁、畫法、顯示比例/旋轉列、圖層列 */
    + '#art-cv.vl .cvtop .tt{flex:0 1 auto;max-width:26vw}#art-cv.vl .cvtop .sp{flex:1 1 0;width:auto}#art-cv.vl .cvtop button.abtn:not(.cvuib){min-height:64px}#art-cv.vl .cvl .cvb{min-height:64px;font-size:3.2vmin}#art-cv.vl .cvb small{font-size:1.55vmin}#art-cv.vl .cvl{gap:.6vmin}#art-cv.vl .cvh{font-size:1.8vmin}'
    + '#art-cv.vl .cvpg{display:contents}#art-cv.vl .cvtabs{grid-column:1 / -1;display:flex;flex-wrap:wrap;gap:.6vmin;padding:.5vmin 0}#art-cv.vl .cvl .cvtabs button{border:0;border-radius:1.2vmin;padding:.8vmin 1vmin;min-height:64px;font:inherit;font-size:max(12px,1.9vmin);font-weight:900;background:rgba(255,255,255,.18);color:#fff;cursor:pointer}#art-cv.vl .cvl .cvtabs button.on{background:#ffd45a;color:#4a2a00}'
    + '#art-cv.vl .cvpm{grid-column:1 / -1;display:flex;gap:.6vmin}#art-cv.vl .cvl .cvpm button{flex:1;border:0;border-radius:1.2vmin;height:64px;min-height:0;padding:0;line-height:1.2;font:inherit;font-size:2.8vmin;font-weight:900;background:rgba(255,255,255,.18);color:#fff;cursor:pointer}#art-cv.vl .cvl .cvpm button .lb{display:block;font-size:max(11px,1.7vmin)}#art-cv.vl .cvl .cvpm button.on{background:#ffd45a;color:#4a2a00}'
    + '#art-cv.vl .zb{background:rgba(0,0,0,.58);border-radius:2vmin;padding:.5vmin 1.1vmin;gap:.8vmin;font-size:max(12px,1.7vmin);box-shadow:0 .3vmin .8vmin rgba(0,0,0,.3)}#art-cv.vl #art-cv-zr{gap:.5vmin;padding:.4vmin .9vmin}#art-cv.vl .zb input[type=range]{width:clamp(96px,20vmin,240px);accent-color:#ffd23f}#art-cv.vl .zb input[type=number]{width:3.6em;padding:.2vmin .3vmin;border:0;border-radius:1vmin;font:inherit;text-align:center;color:#2b2335;background:#fff}#art-cv.vl .zb b{min-width:3.3em}#art-cv.vl .zb button{border:0;border-radius:1.4vmin;padding:.3vmin .8vmin;font:inherit;background:rgba(255,255,255,.22);color:#fff}#art-cv.uioff .mgpk-dkT{display:none}'
    + '#art-cv .cvpop h4{display:flex;align-items:center;justify-content:space-between}#art-cv .cvx{margin-left:auto}#art-cv:not(.vl) .cvx{display:none}'
    + '#art-cv.vl .lmn{position:fixed;z-index:80;left:-999px;top:0;visibility:hidden;box-sizing:border-box;margin:0;border:.3vmin solid #ffd45a;border-radius:1.2vmin;box-shadow:0 1vmin 3vmin rgba(0,0,0,.55)}#art-cv.vl .lyr .lic{width:4.2vmin;height:4.2vmin;background:#fff;border-radius:.6vmin;display:flex;align-items:center;justify-content:center;flex:0 0 auto;color:#333;font-size:2.4vmin}'
    + '@media (orientation:landscape) and (max-height:520px){#art-cv.vl .cvtop button.abtn:not(.cvuib),#art-cv.vl .cvl .cvb,#art-cv.vl .cvl .cvtabs button,#art-cv.vl .cvl .cvpm button{min-height:0;height:auto}}'
    + '@media (orientation:landscape) and (max-height:520px){#art-cv.vl .cvl{width:25vw;grid-template-columns:repeat(auto-fill,minmax(10.5vmin,1fr))}#art-cv.vl .cvb{font-size:3.8vmin}#art-cv.vl .cvb small{font-size:2vmin}#art-cv.vl .cvh,#art-cv.vl .cvsec{font-size:2.5vmin}#art-cv.vl .cvr{width:21vw}#art-cv.vl .cvtop .abtn{font-size:3vmin;padding:1vmin 1.6vmin}#art-cv.vl .cvtop .tt{font-size:3.2vmin}#art-cv.vl .cvcur #art-cv-cur{width:5.4vmin!important;height:5.4vmin!important}#art-cv.vl .cvcur .slab{font-size:2.2vmin}#art-cv.vl .cvcur .cvb{font-size:2.6vmin}#art-cv.vl .cvcur .cvb small{font-size:2.4vmin}#art-cv.vl #art-cv-wheel canvas{max-width:min(100%,26vh)!important}#art-cv.vl .cvset{font-size:2.2vmin}#art-cv.vl .cvset .mini,#art-cv.vl .cvset .q{font-size:2.2vmin}#art-cv.vl .cvset .q{width:4vmin;height:4vmin}#art-cv.vl .cvset input[type=checkbox]{width:3.6vmin;height:3.6vmin}#art-cv.vl #art-cv-pal .sw{width:4.2vmin!important;height:4.2vmin!important}#art-cv.vl .rlw{min-height:28vmin}#art-cv.vl .lyr{font-size:2.3vmin}#art-cv.vl .rtop>.cvsec:first-child{display:none}}'
    + '@media (orientation:landscape) and (max-height:500px){#art-cv.vl #art-cv-wheel canvas{max-width:min(100%,21vh)!important}#art-cv.vl .rtop{gap:.2vmin;overflow:visible}#art-cv.vl .cvrch{font-size:2.1vmin;margin:0}#art-cv.vl #art-cv-rec{min-height:3vmin}#art-cv.vl .rlw{min-height:0}#art-cv.vl #art-cv-lyr{min-height:calc(2 * (max(24px,6.4vmin) + .6vmin) + 1vmin)}}'   /* ★ v1.627.0 手機橫向:顏色區不捲、圖層至少看到 2 層 */
    + '@media (orientation:landscape) and (min-aspect-ratio:4/3) and (max-aspect-ratio:3/2){#art-cv.vl .cvl{width:22vw}#art-cv.vl .cvr{width:19vw}}'
    + '@media (orientation:portrait){#art-cv.vl .cvtop .abtn{font-size:2.6vmin}#art-cv.vl .cvmain{display:grid;grid-template-columns:auto minmax(0,1.2fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto}#art-cv.vl .cvmain>.mgpk-vdock{grid-column:1;grid-row:1}#art-cv.vl .cvmain>.cvstage,#art-cv.vl #art-cv-stage{grid-column:2 / 4;grid-row:1;min-width:0;min-height:0}#art-cv.vl .cvl{grid-column:1 / 3;grid-row:2;width:auto;height:34vh}#art-cv.vl .cvr{grid-column:3;grid-row:2;width:auto;height:34vh;overflow-y:auto}#art-cv.vl .cvr .lywin,#art-cv.vl #art-cv-lyr{min-height:16vh}}'
    /* ★ v1.4.54(2026-12-31・老師「優化所有 ipad 和 mac 電腦網頁版的介面位置和尺寸」)同美術設計師:⋯ 視窗換行不擠、字級下限、分割畫面左右欄加寬、臨界值條出現時提示往上讓 */
    + '#art-cv.vl .lmn .r{flex-wrap:wrap}#art-cv.vl .lmn label{flex:1 1 0;white-space:nowrap}#art-cv.vl .lmn button{white-space:nowrap}#art-cv.vl .lmn .q{width:max(28px,3.4vmin);height:max(28px,3.4vmin);padding:0;flex:0 0 auto}'
    + '@media (min-width:601px) and (min-height:521px){#art-cv.vl .lmn{font-size:max(13px,1.7vmin)}#art-cv.vl .lmn .mini{font-size:max(12px,1.6vmin);min-height:max(28px,3.6vmin)}#art-cv.vl .cvb small{font-size:max(11px,1.55vmin);line-height:1.15;white-space:normal;overflow:visible}#art-cv.vl .cvh{font-size:max(12px,1.8vmin)}#art-cv.vl #art-cv-wheel button,#art-cv.vl #art-cv-pal .mini,#art-cv.vl .cvr .mini{min-height:24px;font-size:max(12px,1.5vmin)}#art-cv.vl .zb button{min-height:24px;min-width:24px}#art-cv.vl .cvset{font-size:max(12px,1.5vmin)}#art-cv.vl .cvset .mini{font-size:max(12px,1.5vmin);min-height:max(26px,3vmin);min-width:28px}#art-cv.vl .cvset .q{width:max(26px,3vmin);height:max(26px,3vmin);padding:0;font-size:max(12px,1.5vmin)}#art-cv.vl .lyr{font-size:max(12px,1.7vmin)}#art-cv.vl .lyr .mini,#art-cv.vl .rlh .mini{font-size:max(12px,1.55vmin);min-height:max(26px,3.4vmin);min-width:24px}#art-cv.vl .cvcur{flex-wrap:wrap}}'
    + '@media (orientation:landscape) and (max-aspect-ratio:131/100) and (min-height:521px){#art-cv.vl .cvl{width:24vw}#art-cv.vl .cvr{width:23vw}}'
    + 'html.art-mode:has(#art-cv .mgpk-dkB>*) #toast{bottom:calc(26px + max(60px,8vmin))}'
    + '</style>'
    + '<div class="cvtop"><button class="abtn ghost cvuib" data-c="uihide" title="隱藏介面(四指點一下也可以)">🙈<span class="lb"> 隱藏介面</span></button><button class="abtn ghost" data-c="x" title="離開畫布">🔙<span class="lb"> 離開</span></button><span class="tt">🎨 ' + esc(opt.title || (opt.draft ? '📝 草稿(還沒取名字)' : '創作畫布')) + (opt.ask ? ':' + esc(opt.ask) : '') + '</span>'
    + (opt.endMs ? '<span class="cvtimer" id="art-cv-timer">⏱</span>' : '')
    /* ★ v1.627.0(2026-12-10・老師「自由創作的面板完全和美術設計師一樣」)上方工具列比照設計師:圖示+文字的按鈕(擠不下時 topFit 自動先收次要按鈕的文字)、◧ 面板/🏷 名稱也放上來 */
    + '<button class="abtn" data-c="undo" title="復原 (Ctrl+Z)">↶<span class="lb"> 復原</span></button><button class="abtn" data-c="redo" title="重做 (Ctrl+Shift+Z)">↷<span class="lb"> 重做</span></button><span class="sp"></span>' + (vLay ? '' : '<button class="abtn sec" data-c="grid" title="三分法格線">#️⃣<span class="lb"> 格線</span></button>' + (PK ? '<button class="abtn sec" data-c="guide" title="繪圖輔助:對稱、透視格線">📏<span class="lb"> 輔助</span></button><button class="abtn sec" data-c="adj" title="調整:色相、彩度、明度、模糊">🎛<span class="lb"> 調整</span></button><button class="abtn sec" data-c="view" title="檢視:翻轉、灰階、參考小視窗、全螢幕">👁<span class="lb"> 檢視</span></button>' : '') + '<button class="abtn sec" data-c="rot" title="旋轉畫布(可輸入角度)">🔄<span class="lb"> 旋轉</span></button>' + '<button class="abtn sec" data-c="fit" title="置中 (Ctrl+0)">⤢<span class="lb"> 置中</span></button>') + '<button class="abtn sec" data-c="pnl" title="收合/展開左右面板">◧<span class="lb"> 面板</span></button><button class="abtn sec" data-c="lbl" title="顯示/隱藏功能名稱">🏷<span class="lb"> 名稱</span></button>' + (vLay ? '' : '<button class="abtn sec" data-c="keys" title="快捷鍵 (?)">⌨<span class="lb"> 快捷鍵</span></button>') + '<button class="abtn" data-c="how" title="怎麼玩">❓<span class="lb"> 怎麼玩</span></button>' + (hasDemo ? '<button class="abtn" data-c="demo" id="art-cv-demob" title="參考示範:半透明示範圖,可以照著描(不會算進作品)" style="background:#c9f2c0;color:#2b2335">🖼<span class="lb"> 參考示範</span></button>' : '')
    + (opt.task ? '<button class="abtn go" id="art-cv-done" data-c="done">' + (opt.submitLabel || '✅ 交件') + '</button>' : '<button class="abtn go cvsave" id="art-cv-done" data-c="save">💾<span class="lb"> 儲存</span></button>') + '</div>'
    + '<div class="cvmain"><div class="cvl" id="art-cv-left" data-noscrhint="1">' + bh + '</div>'
    /* ★ v1.627.0(老師「筆刷粗細和透明度改成直式常駐在畫布最左邊緣」)直式滑桿(MGPK.vsHtml,上 = 大);id 跟原本橫向滑桿一樣,paintTools/setSize/setOp 照舊接 */
    + (vLay ? '<div class="mgpk-vdock" id="art-cv-vdock">' + PK.vsHtml({ id: 'art-cv-size', vid: 'art-cv-sizev', label: '📏<br><span id="art-cv-sizel">粗細</span>', min: 1, max: 100, value: 10, title: '筆刷粗細(往上拉變粗;油漆桶/換色時是臨界值)' }) + PK.vsHtml({ id: 'art-cv-op', vid: 'art-cv-opv', label: '🔅<br><span id="art-cv-opl">透明</span>', min: 5, max: 100, value: 100, val: '100%', cls: 'op', title: '筆刷透明度(往上拉越不透明)' }) + '</div>' : '')
    + '<div class="stage" id="art-cv-stage"><canvas id="art-cv-c"></canvas>'
    /* ★ v1.3.1(2026-11-23・老師「旋轉畫布功能,顯示當前角度、復原原本角度、45/90/180 度順逆時針旋轉」)— 畫布轉歪時左上角顯示目前角度;點字 = 打開旋轉面板,點 ⟲ = 回到原本角度 */
    + '<div class="zb" id="art-cv-zb">🔍<span class="zl lb"> 顯示比例</span><input type="range" min="0" max="1000" step="1" value="376" style="touch-action:none"><b>100%</b><button data-zb="1" title="回到剛好放滿畫面">↺</button></div>'   /* ★ v1.627.0 */
    + '<div class="rotb" id="art-cv-rotb"><span data-rb="open" id="art-cv-rotbt"></span><button data-rb="0" title="復原原本角度">⟲ 復原</button></div>'
    + '<div class="mgpk-wur" id="art-cv-wur"><button type="button" data-wur="undo" title="復原">↶</button><button type="button" data-wur="redo" title="重做">↷</button></div></div>'   /* ★ v1.3.8 iPad 多視窗才出現(html.mg-ipwin,樣式在 paintkit K.winCtl):上方工具列被系統視窗按鈕蓋到時,畫布左下角一樣能復原/重做 */
    /* ★ v1.2.2(2026-11-13・老師「圖層改成單獨視窗內捲動,讓選色器永遠固定在右上區域」)— 右欄分三段,右欄本身不再整欄捲動:
       ① .rtop 固定:目前顏色+選色器(環形色相;灰階關卡/沒有 paintkit 時是 art-cv-pal)+粗細/透明滑桿
       ② .rlw 圖層小視窗:標題列(＋▲▼🗑)固定,圖層清單 #art-cv-lyr 自己捲(最少約 22vmin 高,剩下的空間都給它)
       ③ .rbot 貼紙/最近/調色盤色票:空間不夠時自己捲 */
    + '<div class="cvr" id="art-cv-right"><div class="rtop" id="art-cv-rtop">' + (vLay ? '<div class="cvsec">🎨 <span class="lb">顏色</span></div>' : '') + '<div class="cvcur" style="display:flex;align-items:center;gap:1vmin"><span class="sw" id="art-cv-cur" style="width:7vmin;height:7vmin"></span><span class="slab" id="art-cv-hex"></span>' + (vLay ? '<button class="cvb" data-tool="eyedrop" title="吸管 (I):按一下,再點畫布上想要的顏色">🧪<small> 吸管</small></button>' : '') + '</div>'
    + (PK && !opt.gray ? '<div id="art-cv-wheel"></div>' : '<div id="art-cv-pal"></div>')
    + (vLay ? (PK && !opt.gray ? '<div id="art-cv-pal"></div>' : '') + '<div class="cvsec cvrch">🕘 <span class="lb">最近用過的顏色</span></div><div id="art-cv-rec"></div>' : '')
    /* ★ v1.1.3(檢查報告第 6 項):粗細/透明度改成橫向滑桿,三種平台都一眼看得到(v1.2.2 起跟選色器一起固定在右上) */
    + (vLay ? '' : '<div class="srow"><span class="slab" id="art-cv-sizel">粗細</span><input class="hsl" type="range" min="1" max="100" id="art-cv-size"><span class="slab sv" id="art-cv-sizev"></span></div>'
    + '<div class="srow"><span class="slab">透明</span><input class="hsl" type="range" min="5" max="100" id="art-cv-op"><span class="slab sv" id="art-cv-opv"></span></div>')
    /* ★ v1.3.7 🎨 混色筆才出現:混色範圍(一次沾起多大一圈)、混色程度(底下的顏色混進來多少) */
    + '<div class="srow" id="art-cv-mx1" style="display:none"><span class="slab">混色範圍</span><input class="hsl" type="range" min="0" max="100" id="art-cv-mxr"><span class="slab sv" id="art-cv-mxrv"></span></div>'
    + '<div class="srow" id="art-cv-mx2" style="display:none"><span class="slab">混色程度</span><input class="hsl" type="range" min="0" max="100" id="art-cv-mxa"><span class="slab sv" id="art-cv-mxav"></span><button class="q" data-lmh="mix">?</button></div></div>'
    + '<div class="rlw" id="art-cv-lwin"><div class="rlh"><span class="slab">📚 圖層</span><button class="mini" data-c="ladd" title="新增圖層">＋</button><button class="mini" data-c="lup" title="往上移">▲</button><button class="mini" data-c="ldn" title="往下移">▼</button>' + (vLay ? '' : '<button class="mini" data-c="ldup" title="複製圖層 (Ctrl+J)">⧉</button><button class="mini" data-c="lmrg" title="向下合併 (Ctrl+E)">⤓</button>') + '<button class="mini" data-c="ldel" title="刪除圖層(可以復原)">🗑</button><button class="mini" data-c="lmsel" title="合併圖層:勾選要合併的圖層">☑</button></div><div id="art-cv-lyr" data-noscrhint="1"></div></div>'
    + (vLay ? '' : '<div class="rbot" id="art-cv-rbot" data-noscrhint="1">' + (allowed.indexOf('stamp') >= 0 ? '<div class="slab" style="text-align:left">🏷 貼紙</div><div id="art-cv-stk"></div>' : '') + '<div class="slab" style="text-align:left">🕘 最近</div><div id="art-cv-rec"></div>' + (PK && !opt.gray ? '<div class="slab" style="text-align:left">🎨 調色盤</div><div id="art-cv-pal"></div>' : '') + '</div>') + '</div></div>';
  if(vLay) wrap.classList.add('vl');   /* ★ v1.627.0 比照美術設計師的版面 */
  root.appendChild(wrap);
  var DK = null;
  var stage = $('art-cv-stage'), dc = $('art-cv-c'), dx = null, dOut = null, bbuf = null, dpr = A.lite ? 1 : Math.min(2, window.devicePixelRatio || 1);   /* ★ v1.1.1 省電:螢幕畫布不用 2 倍解析度(Retina iPad 每幀像素少 3/4) */
  /* ★ v1.3.7(2026-12-02 11:35・老師「新增防止手掌壓到左右側面板」)— 共用 MGPK.palmGuard:正在畫/觸控筆剛用過/大面積接觸時,畫布以外的手指觸碰不算 */
  /* ★ v1.4.12(2026-12-07・老師「筆刷粗細突然變成100超粗、防抖也是會突然變成100」)畫布右上角的小視窗(筆刷設定/繪圖輔助/檢視)不算畫布區 ⇒ 一樣受防手掌保護 */
  if(PK && PK.palmGuard) PK.palmGuard({ root: wrap, inArea: function(el){ return !!(el && stage.contains(el) && !(el.closest && el.closest('.cvpop'))); }, resync: function(){ paintTools(); } });   /* ★ v1.4.21 被滑桿閘門擋下時,滑桿畫面退回目前的真正數值 */
  /* ★ v1.3.8(2026-12-02 11:55・老師「連點左上角的復原按鈕似乎都沒效」)iPad 多視窗:工具列讓開系統視窗按鈕(PK.winCtl)、畫布左下 ↶↷ 浮動鈕;按在浮動鈕上不會畫到畫布 */
  try{ if(PK && PK.winCtl) PK.winCtl.check(); }catch(eW){}
  (function(){ var wb = $('art-cv-wur'); if(!wb) return; wb.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
    wb.addEventListener('click', function(e){ var t = upFind(e.target, 'data-wur'); if(!t) return; e.stopPropagation(); sfxNone(); if(t.getAttribute('data-wur') === 'redo') redo(); else undo(); });   /* ★ sfx2 (2026-12-10)復原/重做不出聲 */ })();
  /* ★ v1.3.1 左上角角度標籤:點字開「👁 檢視」旋轉面板、點 ⟲ 復原原本角度;按在標籤上不會畫到畫布 */
  (function(){ var rb = $('art-cv-rotb'); if(!rb) return; rb.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
    rb.addEventListener('click', function(e){ var t = upFind(e.target, 'data-rb'); if(!t) return; e.stopPropagation(); sfx('sfx-tap', 0.2);
      if(t.getAttribute('data-rb') === '0'){ viewRotTo(0); toast(T({ c: '⟲ 畫布轉回原本角度了', p: '⟲ 已復原原本角度' })); } else if(S.popId !== 'rot') rotPop(); }); })();   /* ★ v1.3.7 點角度字 = 打開 🔄 旋轉面板 */
  /* ★ v1.3.0 低延遲(老師「即時反應和流暢感再提升」):Windows/ChromeOS 的 Chrome、Edge 支援 desynchronized 畫布 ⇒ 畫面不等網頁排版直接上螢幕(筆跡少延遲約一格)。
     為了不閃爍,先畫在後台畫布 bbuf,畫好整張一次貼上。iPad Safari 不支援 ⇒ 照舊直接畫(行為完全不變)。 */
  (function(){ var ua = navigator.userAgent || '', want = /Windows|CrOS/.test(ua) && /Chrome|Edg/.test(ua), c0 = null, at;
    if(want){ try{ c0 = dc.getContext('2d', { desynchronized: true, alpha: false }); at = c0 && c0.getContextAttributes ? c0.getContextAttributes() : null; }catch(_d){ c0 = null; } }
    if(c0 && at && at.desynchronized){ dOut = c0; bbuf = document.createElement('canvas'); dx = bbuf.getContext('2d'); S.desync = true; }
    else { dx = c0 || dc.getContext('2d'); } })();
  /* ★ v1.4.48(2026-12-25)停靠區(MGPK.dock,跟美術設計師共用):顯示比例/旋轉在畫布上方一條、選取/臨界值在畫布下方一條、其他調整視窗在左邊面板上;畫布縮小讓位,顯示比例(%)不變 */
  if(vLay && PK.dock){ if(PK._dk) PK._dk.off();
    DK = PK.dock(wrap, stage, function(go){ var ok = S.view && S.view.s > 0 && !S.closed, p = ok ? S.view.s / fitS() : 0, r = stage.getBoundingClientRect(), wp = ok ? toWorld(r.left + r.width / 2, r.top + r.height / 2) : null; go(); if(!ok) return; sizeDc(); r = stage.getBoundingClientRect(); S.fs0 = fitS(); S.view.s = fitS() * p; anchor(wp, r.width / 2, r.height / 2); req(); });
    var zr = document.createElement('div'); zr.id = 'art-cv-zr'; zr.className = 'zb'; zr.title = '旋轉畫布(只轉畫面,作品不會變)';
    zr.innerHTML = '<span>🔄<span class="lb"> 旋轉</span></span><button data-zr="-90" title="逆時針 90°">↺90</button><button data-zr="-45" title="逆時針 45°">↺45</button><input type="number" id="art-cv-ra" min="-180" max="180" step="1" inputmode="numeric" value="0" title="輸入角度:正數順時針、負數逆時針,按 Enter"><span>°</span><button data-zr="45" title="順時針 45°">↻45</button><button data-zr="90" title="順時針 90°">↻90</button><button data-zr="180" title="轉 180°">180</button><button data-zr="0" title="回到原本角度 0°">0°</button>';
    zr.addEventListener('click', function(e){ var t = upFind(e.target, 'data-zr'), v; if(!t) return; e.stopPropagation(); sfx('sfx-tap', 0.2); v = +t.getAttribute('data-zr'); viewRotTo(v ? (S.view.r || 0) + v * Math.PI / 180 : 0); });
    var zra = function(){ var el = $('art-cv-ra'), d = parseFloat(el.value), dr; if(!isFinite(d)){ el.value = degOf(S.view.r); return; } dr = (clamp(Math.round(d), -360, 360) * Math.PI / 180 - (S.view.r || 0)) % (Math.PI * 2); if(dr > Math.PI) dr -= Math.PI * 2; if(dr < -Math.PI) dr += Math.PI * 2; viewRotTo((S.view.r || 0) + dr); };
    zr.addEventListener('change', zra); zr.addEventListener('keydown', function(e){ e.stopPropagation(); if(e.key === 'Enter'){ e.preventDefault(); e.target.blur(); } });
    DK.put($('art-cv-zb'), 'T'); DK.put(zr, 'T'); }
  /* 舊作品的圖層:全部載完再「照順序」放回去(原本誰先載完誰先放,順序可能亂掉) */
  if(opt.layers && opt.layers.length){ (function(){ var n = 0, i, ims = []; function fin(){ var j; S.layers = []; S.li = 0; for(j = 0; j < ims.length; j++){ if(ims[j]){ addLayer(ims[j], nmOf(opt.lnames, j)); propApply(S.layers[S.li], opt.lprops, j); } } if(!S.layers.length) addLayer(); S.li = S.layers.length - 1; cacheDirty(); paintLayers(); fit(); }
    for(i = 0; i < opt.layers.length; i++) (function(src, ix){ var im = new Image(); im.onload = function(){ ims[ix] = im; n++; if(n === opt.layers.length) fin(); }; im.onerror = function(){ n++; if(n === opt.layers.length) fin(); }; im.src = src; })(opt.layers[i], i); })(); }
  else { addLayer(); addLayer(); S.li = 1; }

  /* ── 繪製 ── */
  /* ★ v1.3.2(2026-11-25・老師「平板會不小心旋轉到畫布的透視角度,導致圖片看起來被壓扁,又轉不回原本的視角,重新開啟作品檔案才可以」)
     根因:iPad 轉直/轉橫時,resize 事件當下量到的舞台大小常常還是「轉之前」的,螢幕畫布的像素寬高跟畫面上的寬高比例對不上 ⇒ 整張被壓扁/拉長;
     之後就算轉回來,也可能又量到舊的,一直歪著。修法:①轉動後 0/0.15/0.4/0.9 秒各重量一次+ResizeObserver;②每一格畫面先檢查比例對不對,不對就立刻重量;
     ③大小變了,畫面中心那一點維持在中心(不會跑掉) */
  function sizeDc(){ var r = stage.getBoundingClientRect(), nw = Math.max(1, Math.round(r.width * dpr)), nh = Math.max(1, Math.round(r.height * dpr)), ow, oh, m, det, lx, ly, wp;
    if(r.width < 2 || r.height < 2 || (dc.width === nw && dc.height === nh)) return false;
    ow = dc.width / dpr; oh = dc.height / dpr; m = vm(); det = m.a * m.d - m.b * m.c;
    if(dc.width > 2 && dc.height > 2 && det){ lx = ow / 2 - m.e; ly = oh / 2 - m.f; wp = { x: (m.d * lx - m.c * ly) / det, y: (-m.b * lx + m.a * ly) / det }; }
    dc.width = nw; dc.height = nh; if(bbuf){ bbuf.width = dc.width; bbuf.height = dc.height; }
    if(wp) anchor(wp, r.width / 2, r.height / 2);
    return true; }
  function resize(){ var f0 = S.fs0, f1, r, wp; sizeDc(); f1 = fitS(); if(f0 && S.view.s > 0 && Math.abs(f1 / f0 - 1) > 0.005){ r = stage.getBoundingClientRect(); wp = toWorld(r.left + r.width / 2, r.top + r.height / 2); S.view.s *= f1 / f0; anchor(wp, r.width / 2, r.height / 2); } S.fs0 = f1; req(); topFit(); }   /* ★ v1.4.48 畫布區大小變了 ⇒ 顯示比例(%)維持不變 */
  /* ★ v1.627.0 上方工具列擠不下 ⇒ 先收次要按鈕(格線/輔助/調整/檢視/旋轉/置中/面板/名稱/快捷鍵)的文字,還擠不下再收全部文字(只留圖示;儲存/交件保留) */
  function topFit(){ var tp = wrap.querySelector('.cvtop'); if(!tp || !vLay || S.closed) return; tp.classList.remove('f1', 'f2'); if(tp.scrollWidth > tp.clientWidth + 2){ tp.classList.add('f1'); if(tp.scrollWidth > tp.clientWidth + 2) tp.classList.add('f2'); } }
  function resizeSoon(){ resize(); setTimeout(function(){ if(!S.closed) resize(); }, 150); setTimeout(function(){ if(!S.closed) resize(); }, 400); setTimeout(function(){ if(!S.closed) resize(); }, 900); }
  /* ★ v1.3.0 檢視矩陣:螢幕 = 平移 + 旋轉(r) × 縮放(s) × 左右翻轉(fx) × 畫布座標 */
  function vm(){ var v = S.view, c = Math.cos(v.r || 0) * v.s, s = Math.sin(v.r || 0) * v.s, f = v.fx || 1; return { a: c * f, b: s * f, c: -s, d: c, e: v.x, f: v.y }; }
  /* 讓畫布上的點 wp 出現在舞台上的 (lx, ly)(縮放/旋轉時手指下面的那一點不跑掉) */
  function anchor(wp, lx, ly){ var m = vm(); S.view.x = lx - (m.a * wp.x + m.c * wp.y); S.view.y = ly - (m.b * wp.x + m.d * wp.y); }
  function fit(){ var r = stage.getBoundingClientRect(), s = Math.min(r.width / W, r.height / H) * 0.94; S.view.s = s; S.fs0 = s; S.view.r = 0; anchor({ x: W / 2, y: H / 2 }, r.width / 2, r.height / 2); req(); }
  function zbBind(){ var z = $('art-cv-zb'); if(!z || z._b) return; z._b = 1; var ip = z.querySelector('input');
    ip.addEventListener('input', function(){ S.zbDrag = 1; var p = zbPct(+ip.value); zbSet(p); z.querySelector('b').textContent = p + '%'; z._p = p; });
    ip.addEventListener('change', function(){ S.zbDrag = 0; }); ip.addEventListener('pointerup', function(){ S.zbDrag = 0; });
    z.querySelector('[data-zb]').addEventListener('click', function(ev){ ev.stopPropagation(); S.zbDrag = 0; fit(); });
    z.addEventListener('pointerdown', function(ev){ ev.stopPropagation(); });
    try{ S.pnlOff = lsGet('art_cv_pnl') === '1'; S.lblOff = lsGet('art_cv_lbl') === '1'; }catch(e){} if(S.lblOff) wrap.classList.add('nolbl'); if(S.pnlOff) pnlApply(); }
  function req(){ if(S.rafq) return; S.rafq = true; requestAnimationFrame(render); }
  function render(){
    S.rafq = false; if(S.closed) return;
    var gk = S.sym + S.grid + S.gview + S.refw + S.view.fx + S.persp.m; if(vLay && gk !== S.gdK){ S.gdK = gk; gdInline(); }
    if(Math.abs(stage.clientWidth * dpr - dc.width) > dpr * 2 || Math.abs(stage.clientHeight * dpr - dc.height) > dpr * 2) sizeDc();   /* ★ v1.3.2 比例對不上(轉螢幕量到舊大小)⇒ 先重量再畫 */
    rotBadge(); zbBind(); zbSync();
    var v = S.view, i, L, m = vm();
    dx.setTransform(1, 0, 0, 1, 0, 0); dx.globalAlpha = 1; dx.globalCompositeOperation = 'source-over'; dx.fillStyle = '#3d3449'; dx.fillRect(0, 0, dc.width, dc.height);
    dx.setTransform(dpr * m.a, dpr * m.b, dpr * m.c, dpr * m.d, dpr * m.e, dpr * m.f);
    dx.shadowColor = 'rgba(0,0,0,.4)'; dx.shadowBlur = 12; dx.fillStyle = '#fff'; dx.fillRect(0, 0, W, H); dx.shadowBlur = 0;
    if(S.ck !== cacheKey()) cacheBuild();
    if(S.demo.on && !S.demo.up && demoC()){ dx.globalAlpha = S.demo.a / 100; dx.drawImage(S.demo.c, 0, 0); dx.globalAlpha = 1; }   /* ★ v1.4.2 參考示範墊在下面 */
    dx.drawImage(cBelow, 0, 0);
    /* ★ v1.3.0 作用群組每幀現畫(含混合模式/剪切遮罩/正在畫的一筆);上面的群組有特殊混合模式就每幀照順序畫 */
    if(S.layers[S.gb]) drawGroup(dx, S.gb);
    if(S.aboveLive) composeRange(dx, S.ge + 1, S.layers.length - 1); else dx.drawImage(cAbove, 0, 0);
    L = S.layers[S.li];
    /* ★ v1.3.0 預測筆跡(Chrome/Edge 的 getPredictedEvents):把「手指等一下會到的地方」先畫出來,感覺上更跟手;放開或下一幀就換成真的筆跡 */
    if(S.stroke && S.pred && S.pred.length && S.stroke.scr && S.stroke.mode === 'paint' && S.sym === 'off' && BRUSH[S.stroke.tool] && BRUSH[S.stroke.tool].mode === 'line' && S.stroke.f){ var hd = S.stroke.f.head();
      if(hd){ dx.save(); dx.globalAlpha = (L ? L.a : 1) * S.op; dx.strokeStyle = S.color; dx.lineCap = dx.lineJoin = 'round'; dx.lineWidth = S.stroke.w(hd.p) * (hd.k || 1); dx.beginPath(); dx.moveTo(hd.x, hd.y); for(i = 0; i < S.pred.length; i++) dx.lineTo(S.pred[i].x, S.pred[i].y); dx.stroke(); dx.restore(); } }
    if(S.sel){ if(S.selOvV !== S.selVer || !S.selOv){ if(!S.selOv) S.selOv = mkC(); S.selOvT = S.selOvT || mkC(); var sox = S.selOv.getContext('2d'); sox.clearRect(0, 0, W, H); PK.selOverlay(sox, S.sel, S.selOvT, 1); S.selOvV = S.selVer; } dx.drawImage(S.selOv, 0, 0); }
    if(S.selDrag && S.selDrag.b){ var sd = S.selDrag; dx.save(); dx.lineWidth = 2 / v.s; dx.strokeStyle = '#000'; if(dx.setLineDash) dx.setLineDash([7 / v.s, 5 / v.s]); dx.beginPath();
      if(sd.k === 'free'){ dx.moveTo(sd.pts[0].x, sd.pts[0].y); for(i = 1; i < sd.pts.length; i++) dx.lineTo(sd.pts[i].x, sd.pts[i].y); dx.closePath(); }
      else if(sd.k === 'ell'){ var ew = Math.abs(sd.b.x - sd.a.x) / 2, eh = Math.abs(sd.b.y - sd.a.y) / 2; if(dx.ellipse) dx.ellipse((sd.a.x + sd.b.x) / 2, (sd.a.y + sd.b.y) / 2, Math.max(0.5, ew), Math.max(0.5, eh), 0, 0, Math.PI * 2); else dx.rect(Math.min(sd.a.x, sd.b.x), Math.min(sd.a.y, sd.b.y), ew * 2, eh * 2); }
      else dx.rect(Math.min(sd.a.x, sd.b.x), Math.min(sd.a.y, sd.b.y), Math.abs(sd.b.x - sd.a.x), Math.abs(sd.b.y - sd.a.y));
      dx.stroke(); dx.strokeStyle = '#fff'; dx.lineDashOffset = 6 / v.s; dx.stroke(); dx.restore(); }
    if(S.iref && S.iref.on && S.iref.c){ dx.save(); dx.globalAlpha = S.iref.a / 100; dx.globalCompositeOperation = 'source-over'; dx.drawImage(S.iref.c, 0, 0); dx.restore(); }   /* ★ v1.627.0 匯入參考圖:只畫在畫面上 */
    if(S.demo.on && S.demo.up && demoC()){ dx.save(); dx.globalAlpha = S.demo.a / 100; dx.globalCompositeOperation = 'source-over'; dx.drawImage(S.demo.c, 0, 0); dx.restore(); }   /* ★ v1.4.2 參考示範蓋在上面(半透明) */
    if(PK && PK.guideDraw) PK.guideDraw(dx, { W: W, H: H, s: v.s, sym: S.sym, symN: S.symN, persp: S.persp, grid: S.grid, hr: hsW() });   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)對稱軸/透視格線/三分法格線搬進 paintkit(K.guideDraw),美術設計師用同一支;畫出來跟原本一樣 */
    if(S.tool === 'mirror'){ dx.save(); dx.strokeStyle = 'rgba(163,107,255,.55)'; dx.lineWidth = 2 / v.s; if(dx.setLineDash) dx.setLineDash([10 / v.s, 8 / v.s]); dx.beginPath(); dx.moveTo(W / 2, 0); dx.lineTo(W / 2, H); dx.stroke(); dx.restore(); }   /* 對稱筆的中線 */
    if(S.px.on){ var pc = W / S.px.n, pxi; if(pc * v.s >= 5){ dx.save(); dx.strokeStyle = 'rgba(60,40,90,.16)'; dx.lineWidth = 1 / v.s; dx.beginPath(); for(pxi = 1; pxi * pc < W; pxi++){ dx.moveTo(Math.round(pxi * pc), 0); dx.lineTo(Math.round(pxi * pc), H); } for(pxi = 1; pxi * pc < H; pxi++){ dx.moveTo(0, Math.round(pxi * pc)); dx.lineTo(W, Math.round(pxi * pc)); } dx.stroke(); dx.restore(); } }   /* ★ v1.630.0(2026-12-10・老師「美術設計師所有功能都要同步做到自由創作」)像素模式格線 */
    if(S.hover && S.ptrType !== 'touch' && (pxUse(S.tool) || (S.px.on && S.tool === 'bucket')) && !S.float){ var hq = pxCell(S.hover), hr = pxRect(hq.ix, hq.iy, hq.c); dx.strokeStyle = 'rgba(0,0,0,.6)'; dx.lineWidth = 1.5 / v.s; dx.strokeRect(hr[0], hr[1], hr[2], hr[3]); }   /* ★ v1.630.0 像素模式:游標框出要畫的那一格 */
    else if(S.hover && S.ptrType !== 'touch' && BRUSH[S.tool] && !S.float){ var bs = S.size[S.tool] || 10; if(S.tool === 'liquify') bs = Math.max(4, bs) * 2;   /* ★ v1.630.0 液化:圈 = 影響範圍(半徑 = 範圍數值) */ dx.strokeStyle = 'rgba(0,0,0,.55)'; dx.lineWidth = 1.2 / v.s; dx.beginPath(); dx.arc(S.hover.x, S.hover.y, Math.max(1, bs / 2), 0, Math.PI * 2); dx.stroke(); }
    /* ★ v1.2.0 剪下/變形中的浮動圖片+把手、剪刀路徑、長按變形狀的倒數圈 */
    if(PK){
      if(S.float){ PK.floatDraw(dx, S.float.F, false); PK.floatHandles(dx, S.float.F, hsW(), S.xmode, S.float.hot); }
      if(S.lasso) PK.lassoDraw(dx, S.lasso.pts, v.s);
      if(S.stroke && S.stroke.hold && !S.stroke.qs){ var hp = S.stroke.hold.progress(); if(hp > 0.2) PK.drawHold(dx, S.stroke.last.x, S.stroke.last.y, hp, 22 / v.s); }
    }
    if(dOut){ dOut.setTransform(1, 0, 0, 1, 0, 0); dOut.drawImage(bbuf, 0, 0); }
    if(S.refw) refSoon();
  }
  function hsW(){ return 13 / S.view.s; }   /* 把手半徑:螢幕上固定約 13px */
  function toWorld(cx, cy){ var r = stage.getBoundingClientRect(), m = vm(), lx = cx - r.left - m.e, ly = cy - r.top - m.f, det = m.a * m.d - m.b * m.c || 1; return { x: (m.d * lx - m.c * ly) / det, y: (-m.b * lx + m.a * ly) / det }; }
  function toLocal(cx, cy){ var r = stage.getBoundingClientRect(); return { x: cx - r.left, y: cy - r.top }; }
  /* ★ v1.0.3(老師「刪除圖層、調整圖層順序也改成能復原」)— 復原紀錄改成「動作」:
     px=筆畫(記那個圖層物件+畫之前的樣子)、del=刪圖層(記圖層物件與原位置)、move=調順序、add=新增圖層。
     記的是圖層「物件」不是索引 ⇒ 刪除/調順序之後,更早的筆畫照樣能正確復原到對的圖層。 */
  /* ★ v1.3.9(2026-12-02・老師「繪圖像 Procreate 一樣順暢穩定」)— 復原紀錄加「記憶體上限」:iPad Safari 所有畫布加起來超過上限會整頁閃退重開,
     原本只限步數(40 步),大範圍的筆畫/填色/合併每步都是一整張畫布 ⇒ 畫久了會爆。改成步數與總像素量兩個都限制(省電 48MB、一般 96MB),
     丟掉的紀錄把小畫布寬高設 0 立刻還記憶體(iPad 不會馬上自己回收) */
  var undoBudget = (A.lite ? 48 : 96) * 1048576;
  function opBytes(op){ var n = 0, i; if(!op) return 0; if(op.t === 'multi'){ for(i = 0; i < op.ops.length; i++) n += opBytes(op.ops[i]); return n; }
    if(op.t === 'px' && op.c) return op.c.width * op.c.height * 4; if(op.t === 'merge' || op.t === 'del' || op.t === 'add') return W * H * 4; if(op.t === 'mmerge') return W * H * 8; return 64; }
  function opRefs(L){ var a = S.undo.concat(S.redo), i, j, o; for(i = 0; i < a.length; i++){ o = a[i]; if(o.L === L || o.U === L || o.Lo === L) return true; if(o.t === 'mmerge' && (o.T === L || o.Ls.indexOf(L) >= 0)) return true; if(o.t === 'multi'){ for(j = 0; j < o.ops.length; j++){ if(o.ops[j].L === L) return true; } } } return false; }
  function opFree(op){ var i; if(!op) return; try{
    if(op.t === 'multi'){ for(i = 0; i < op.ops.length; i++) opFree(op.ops[i]); return; }
    if(op.t === 'px' && op.c && !(S.lastFill && S.lastFill.op === op)){ op.c.width = op.c.height = 0; op.c = null; }
    else if(op.t === 'mmerge'){ if(op.bak){ op.bak.width = op.bak.height = 0; op.bak = null; } if(op.res){ op.res.width = op.res.height = 0; op.res = null; } for(i = 0; i < op.Ls.length; i++){ if(S.layers.indexOf(op.Ls[i]) < 0 && !opRefs(op.Ls[i])) op.Ls[i].c.width = op.Ls[i].c.height = 0; } }
    else if(op.t === 'merge' && op.bak){ op.bak.width = op.bak.height = 0; op.bak = null; if(op.U && S.layers.indexOf(op.U) < 0 && !opRefs(op.U)){ op.U.c.width = op.U.c.height = 0; } }
    else if((op.t === 'del' || op.t === 'add') && op.L && S.layers.indexOf(op.L) < 0 && !opRefs(op.L) && !(S.float && (S.float.tgt === op.L || S.float.src === op.L))){ op.L.c.width = op.L.c.height = 0; }
  }catch(e){} }
  function opTrim(){ var tot = 0, i; for(i = 0; i < S.undo.length; i++) tot += opBytes(S.undo[i]); for(i = 0; i < S.redo.length; i++) tot += opBytes(S.redo[i]);
    while(S.undo.length > 1 && (S.undo.length > undoMax || tot > undoBudget)){ var o = S.undo.shift(); tot -= opBytes(o); opFree(o); } }
  function opPush(op){ var rd = S.redo, i; S.undo.push(op); S.redo = []; for(i = 0; i < rd.length; i++) opFree(rd[i]); opTrim(); return op; }
  /* px 動作只存「範圍」{x,y,c(小畫布)};復原/重做時把那一塊換回來,再把換掉的那塊存起來給重做用 */
  function swapPx(op){ if(!op.c) return; var w = op.c.width, h = op.c.height, cur = document.createElement('canvas'), x; cur.width = w; cur.height = h; cur.getContext('2d').drawImage(op.L.c, op.x, op.y, w, h, 0, 0, w, h);
    x = op.L.c.getContext('2d'); x.clearRect(op.x, op.y, w, h); x.drawImage(op.c, op.x, op.y); op.c.width = op.c.height = 0; op.c = cur; }   /* ★ v1.3.9 換下來的小畫布立刻還記憶體 */
  function applyOp(op, back){
    var i;
    if(op.t === 'multi'){ if(back){ for(i = op.ops.length - 1; i >= 0; i--) applyOp(op.ops[i], true); } else { for(i = 0; i < op.ops.length; i++) applyOp(op.ops[i], false); } return; }   /* ★ v1.2.0 剪下+貼上 = 一步(復原時倒著換回來) */
    if(op.t === 'px'){ swapPx(op); i = S.layers.indexOf(op.L); if(i >= 0) S.li = i; }
    else if(op.t === 'del'){ if(back){ S.layers.splice(Math.min(op.i, S.layers.length), 0, op.L); S.li = S.layers.indexOf(op.L); } else { i = S.layers.indexOf(op.L); if(i >= 0) S.layers.splice(i, 1); S.li = Math.max(0, Math.min(S.li, S.layers.length - 1)); } }
    else if(op.t === 'add'){ if(back){ i = S.layers.indexOf(op.L); if(i >= 0) S.layers.splice(i, 1); S.li = Math.max(0, Math.min(S.li, S.layers.length - 1)); } else { S.layers.splice(Math.min(op.i, S.layers.length), 0, op.L); S.li = S.layers.indexOf(op.L); } }
    else if(op.t === 'move'){ i = S.layers.indexOf(op.L); var to = back ? op.from : op.to; if(i >= 0){ S.layers.splice(i, 1); S.layers.splice(to, 0, op.L); S.li = to; } }
    else if(op.t === 'merge'){ if(back){ var lx0 = op.Lo.c.getContext('2d'); lx0.clearRect(0, 0, W, H); lx0.drawImage(op.bak, 0, 0); S.layers.splice(Math.min(op.i, S.layers.length), 0, op.U); S.li = S.layers.indexOf(op.U); }
      else mergeDo(op); }
    else if(op.t === 'mmerge'){ mmApply(op, back); }
    else if(op.t === 'prop'){ var pv = back ? op.from : op.to, kk; for(kk in pv){ if(pv.hasOwnProperty(kk)) op.L[kk] = pv[kk]; } }
  }
  /* ★ v1.3.0 向下合併:上面那層(含透明度/混合模式/剪切遮罩)畫進下面那層,上面那層拿掉;復原 = 下面那層換回原樣、上面那層放回去 */
  function mergeDo(op){ var U = op.U, Lo = op.Lo, x = Lo.c.getContext('2d'), iu = S.layers.indexOf(U), t, tx;
    op.bak = op.bak || mkC(); var bx = op.bak.getContext('2d'); bx.clearRect(0, 0, W, H); bx.drawImage(Lo.c, 0, 0);
    if(U.vis){ x.save(); x.globalAlpha = U.a; x.globalCompositeOperation = U.clip ? 'source-atop' : bmOf(U);
      if(U.clip && bmOf(U) !== 'source-over'){ t = mkC(); tx = t.getContext('2d'); tx.drawImage(U.c, 0, 0); tx.globalCompositeOperation = 'destination-in'; tx.drawImage(Lo.c, 0, 0); x.globalCompositeOperation = bmOf(U); x.drawImage(t, 0, 0); }
      else x.drawImage(U.c, 0, 0); x.restore(); }
    if(iu >= 0) S.layers.splice(iu, 1); S.li = Math.max(0, S.layers.indexOf(Lo)); }
  /* ★ v1.619.0(2026-12-10・老師「創藝工坊新增 圖層合併功能,使用後可以勾選要合併的圖層」)勾選合併:
     ☑ 進入勾選 → 勾 2 層以上 → ✅ 合併。照原本上下順序、各層透明度/混合模式/剪切遮罩合成(跟畫面上看到的一樣),
     結果放在「最上面被勾的那一層」的位置(保留它的名字),其他被勾的拿掉;合併後的圖層是一般模式、100% 不透明(效果已經畫進去)。
     隱藏中、阿爾法鎖定(🔒)的圖層不能勾。整個合併 = 一步,可以復原/重做。 */
  function mmCompose(Ls){ var keep = S.layers, c = mkC(), x = c.getContext('2d'), sub = Ls.slice(), i, oc = [];
    for(i = 0; i < sub.length; i++) oc.push(sub[i].clip);
    if(sub.length) sub[0].clip = false;   /* 最下面那層當基底(它原本剪切的對象沒有一起合併) */
    S.layers = sub;
    try{ x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; composeRange(x, 0, sub.length - 1); }
    finally{ S.layers = keep; for(i = 0; i < sub.length; i++) sub[i].clip = oc[i]; }
    return c; }
  function mmApply(op, back){ var T = op.T, tx = T.c.getContext('2d'), i, k;
    if(back){ tx.clearRect(0, 0, W, H); tx.drawImage(op.bak, 0, 0); for(k in op.tp){ if(op.tp.hasOwnProperty(k)) T[k] = op.tp[k]; }
      for(i = 0; i < op.Ls.length; i++){ if(S.layers.indexOf(op.Ls[i]) < 0) S.layers.splice(Math.min(op.idx[i], S.layers.length), 0, op.Ls[i]); }
      S.li = Math.max(0, S.layers.indexOf(T)); return; }
    if(!op.bak){ op.bak = mkC(); op.bak.getContext('2d').drawImage(T.c, 0, 0); }
    if(!op.res) op.res = mmCompose(op.all);
    tx.clearRect(0, 0, W, H); tx.drawImage(op.res, 0, 0); T.a = 1; T.bm = 'source-over'; T.clip = false; T.lk = false;
    for(i = op.Ls.length - 1; i >= 0; i--){ k = S.layers.indexOf(op.Ls[i]); if(k >= 0) S.layers.splice(k, 1); }
    S.li = Math.max(0, S.layers.indexOf(T)); }
  function mselOk(L){ return !!L && L.vis && !L.lk; }
  function mselStart(){ if(S.float){ toast('先按 ✅ 確認或 ✖ 取消'); return; }
    if(S.msel){ mselEnd(); return; }
    if(S.layers.length < 2){ toast('只有一個圖層,不用合併'); return; }
    S.msel = {}; S.lmenu = 0; sfx('sfx-tap', 0.25); paintLayers();
    toast(T({ c: '☑ 點圖層前面的方框,勾 2 層以上再按「✅ 合併」', p: '☑ 勾選 2 層以上後按「合併」' })); }
  function mselEnd(){ S.msel = null; paintLayers(); }
  function mselN(){ var n = 0, i; if(!S.msel) return 0; for(i = 0; i < S.layers.length; i++){ if(S.msel[S.layers[i].id] && mselOk(S.layers[i])) n++; } return n; }
  function mselDo(){ var all = [], idx = [], i, L, T0, op;
    if(!S.msel) return;
    for(i = 0; i < S.layers.length; i++){ L = S.layers[i]; if(S.msel[L.id] && mselOk(L)){ all.push(L); idx.push(i); } }
    if(all.length < 2){ toast('至少要勾 2 個圖層才能合併'); return; }
    T0 = all[all.length - 1];
    op = { t: 'mmerge', T: T0, all: all, Ls: all.slice(0, -1), idx: idx.slice(0, -1), tp: { a: T0.a, bm: T0.bm, clip: T0.clip, lk: T0.lk } };
    mmApply(op, false); opPush(op);
    S.msel = null; S.dirty++; cacheDirty(); req(); paintLayers(); draftSoon(); sfx('sfx-tap', 0.3);
    toast('☑ ' + all.length + ' 個圖層合併成「' + T0.n + '」了(可以復原)'); }
  var OPN = { px: '筆畫', del: '刪除圖層', add: '新增圖層', move: '調整圖層順序', multi: '剪下/變形', merge: '向下合併', prop: '圖層設定', mmerge: '合併圖層' };
  function undo(){ if(S.float){ floatCancel(); return; } tolClose(); var u = S.undo.pop(); if(!u){ toast('沒有可以復原的了'); return; } applyOp(u, true); S.redo.push(u); if(u.n) S.strokes = Math.max(0, S.strokes - u.n); if(u.tl) S.tlN[u.tl] = Math.max(0, (S.tlN[u.tl] || 0) - 1); if(u.t !== 'px') toast('↶ 復原:' + OPN[u.t]); cacheDirty(); req(); paintLayers(); }
  function redo(){ if(S.float){ toast('先按 ✅ 確認或 ✖ 取消'); return; } tolClose(); var u = S.redo.pop(); if(!u){ toast('沒有可以重做的了'); return; } applyOp(u, false); S.undo.push(u); if(u.n) S.strokes += u.n; if(u.tl) S.tlN[u.tl] = (S.tlN[u.tl] || 0) + 1; if(u.t !== 'px') toast('↷ 重做:' + OPN[u.t]); cacheDirty(); req(); paintLayers(); }
  /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)圓點筆頭(水彩/炭筆/粉彩/噴槍)、彩虹/霓虹線、塗抹搬到 MGPK(K.dab/K.lineFx/K.smudgeSeg)跟美術設計師共用;沒載到 MGPK 才用最簡單的畫法 */
  function dab(ctx, x, y, r, b){ var g;
    if(PK && PK.dab){ PK.dab(ctx, x, y, r, { c: S.color, soft: b.soft, wet: b.wet && S.freeFx, grit: b.grit && S.freeFx, rn: (S.stroke && S.stroke.rnd) || Math.random }); bbAdd(x, y, r * 1.3); return; }
    if(b.soft){ g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, S.color); g.addColorStop(1, S.color + '00'); ctx.fillStyle = g; } else ctx.fillStyle = S.color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    bbAdd(x, y, r * 1.3); }
  function lineSeg(ctx, b, x0, y0, x1, y1, w, st){
    if(st && st.gb && !b.glow && !b.rainbow){ ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = S.color; ctx.lineWidth = w;
      st.gb.seg(ctx, { x: x0, y: y0 }, { x: x1, y: y1 }, w, P.pop && st.pen && PK.feel ? PK.feel(st.tool === 'crayon' ? 'crayon' : 'pencil', st.prNow == null ? 1 : st.prNow).a : 1);   /* ★ v1.630.0 蠟筆用蠟筆的筆壓手感 */   /* ★ v1.4.24 鉛筆輕畫淡、重畫深(像真的鉛筆) */ bbAdd(x0, y0, w * 0.5); bbAdd(x1, y1, w * 0.5); return; }   /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:鉛筆顆粒 */
    if(PK && PK.lineFx) PK.lineFx(ctx, x0, y0, x1, y1, w, S.color, b.rainbow ? st : null, !!b.glow);
    else { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = S.color; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
    bbAdd(x0, y0, w * (b.glow ? 3 : 0.5)); bbAdd(x1, y1, w * (b.glow ? 3 : 0.5));
  }
  /* ★ v1.3.0 對稱輔助(老師選乙第 9 項):所有筆刷/橡皮擦/塗抹都經過這裡,依對稱模式把同一段複製到鏡射/旋轉的位置 */
  function symT(){ return PK.symT(S.sym, S.symN, W, H); }   /* ★ v1.632.0 對稱轉換搬進 paintkit(K.symT)共用 */
  function seg(p0, p1){
    var st = S.stroke, Ts, i, h0;
    if(!st) return;
    if(S.sym === 'off'){ st.symI = 0; seg1(p0, p1); return; }
    Ts = st.symT || (st.symT = symT()); h0 = st.hue;
    for(i = 0; i < Ts.length; i++){ st.hue = h0; st.symI = i; seg1(Ts[i](p0), Ts[i](p1)); }   /* ★ v1.630.0 symI:毛筆每個對稱分身各自記粗細 */
  }
  /* ★ v1.3.0 👆 塗抹:筆刷「沾」住筆下的顏色往前推,一路上一點一點混進新的顏色(直接改作用圖層,復原照樣記範圍) */
  function smudgeSeg(p0, p1, w0, w1){
    var st = S.stroke, L = S.layers[st.li], ctx = L.c.getContext('2d');
    if(!PK || !PK.smudgeSeg) return;
    PK.smudgeSeg(ctx, L.c, st, p0, p1, w0, w1, 0.62 * S.op * (st.prA || 1), !!L.lk, S.sel ? { pre: function(x, y, D2){ ctx.save(); ctx.beginPath(); ctx.rect(x, y, D2, D2); ctx.clip(); }, post: function(x, y, D2){ selFixRect(L.c, x, y, D2, D2); ctx.restore(); } } : null, bbAdd);
  }
  /* ★ v1.3.7 🎨 混色筆:直接畫在作用圖層,沾起底下的顏色跟筆的顏色混在一起(共用 MGPK.mixer;混色範圍/程度在右邊滑桿) */
  function mixSeg(p0, p1, w0, w1){
    var st = S.stroke, L = S.layers[st.li], ctx = L.c.getContext('2d'), w = (w0 + w1) / 2, al = S.op * 0.45 * (P.pop && st.pen ? 0.35 + 0.65 * (p1.p || 1) : 1), x0, y0, ww, hh, m = w + 2;
    if(!st.mx) return;
    st.mx.seg(ctx, L.c, p0, p1, w, al, !!L.lk);
    x0 = Math.floor(Math.min(p0.x, p1.x) - m); y0 = Math.floor(Math.min(p0.y, p1.y) - m); ww = Math.ceil(Math.abs(p1.x - p0.x) + m * 2); hh = Math.ceil(Math.abs(p1.y - p0.y) + m * 2);
    if(S.sel) selFixRect(L.c, x0, y0, ww, hh);
    bbAdd(p0.x, p0.y, m); bbAdd(p1.x, p1.y, m); }
  /* 選取範圍外面(這一小塊)放回下筆前的樣子 */
  function selFixRect(c, x, y, w, h){ if(!S.sel) return; var x2 = c.getContext('2d'), t = S.sfT || (S.sfT = document.createElement('canvas')), tx;
    if(t.width < w || t.height < h){ t.width = Math.max(t.width, w); t.height = Math.max(t.height, h); } tx = t.getContext('2d'); tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, t.width, t.height); tx.drawImage(snap, x, y, w, h, 0, 0, w, h); tx.globalCompositeOperation = 'destination-out'; tx.drawImage(S.sel, x, y, w, h, 0, 0, w, h); tx.globalCompositeOperation = 'source-over';
    x2.save(); x2.beginPath(); x2.rect(x, y, w, h); x2.clip(); x2.globalCompositeOperation = 'destination-in'; x2.drawImage(S.sel, 0, 0); x2.restore(); x2.drawImage(t, 0, 0, w, h, x, y, w, h); }
  /* ★ v1.630.0(2026-12-10・老師「美術設計師所有功能都要同步做到自由創作」)🖌 毛筆(畫得快變細、慢變粗,起筆漸粗)與 🖋 平頭麥克筆(斜 45° 扁筆頭)— 跟設計師同樣的算法,筆頭共用 MGPK.inkSeg/flatSeg */
  function nibSeg(b, p0, p1, w0, w1){
    var st = S.stroke, dx = p1.x - p0.x, dy = p1.y - p0.y, d = Math.sqrt(dx * dx + dy * dy), base = S.size[st.tool] || 10, w, pr, v, tw, A, si, c0, c1;
    scx.fillStyle = scx.strokeStyle = S.color; scx.globalAlpha = 1; scx.lineJoin = 'round';
    if(b.mode === 'flat'){ w = (w0 + w1) / 2; if(PK && PK.flatSeg) PK.flatSeg(scx, p0, p1, w); else { scx.lineCap = 'butt'; scx.lineWidth = w; scx.beginPath(); scx.moveTo(p0.x, p0.y); scx.lineTo(p1.x, p1.y); scx.stroke(); } bbAdd(p0.x, p0.y, w * 0.75); bbAdd(p1.x, p1.y, w * 0.75); return; }
    pr = (st.pen || P.spd) ? clamp(p1.p == null ? 1 : p1.p, 0, 1) : 0.5; v = st.f ? (st.vd || 0) : d;
    tw = base * (1.25 - Math.min(1, v / Math.max(4, base * 1.4)) * 0.85) * (0.55 + 0.9 * pr) * (p1.k || 1);
    A = st.cwA || (st.cwA = []); si = st.symI || 0; if(!p0.d && st.f) A[si] = 0;   /* 新的一筆(或收筆重畫)從頭算 */
    c0 = A[si] || base * 0.35 * (p0.k || 1); c1 = c0 + (tw - c0) * 0.35; A[si] = c1;
    if(PK && PK.inkSeg) PK.inkSeg(scx, p0, p1, c0 / 2, c1 / 2); else { scx.lineCap = 'round'; scx.lineWidth = c1; scx.beginPath(); scx.moveTo(p0.x, p0.y); scx.lineTo(p1.x, p1.y); scx.stroke(); }
    bbAdd(p0.x, p0.y, c0 / 2 + 1); bbAdd(p1.x, p1.y, c1 / 2 + 1); }
  function seg1(p0, p1){
    var st = S.stroke; st.prNow = p1.p; var b = BRUSH[st.tool], w0 = st.w(p0.p) * (p0.k || 1), w1 = st.w(p1.p) * (p1.k || 1), d, n, i, t, x, y, r, ctx, rnd = st.rnd || Math.random, al;
    if(st.mode === 'smudge'){ st.prA = P.pop && st.pen ? 0.35 + 0.65 * (p1.p || 1) : 1; smudgeSeg(p0, p1, w0, w1); return; }
    if(st.mode === 'mix'){ mixSeg(p0, p1, w0, w1); return; }   /* ★ v1.3.7 混色筆 */
    if(st.mode === 'erase' && st.scr){ scx.save(); scx.globalCompositeOperation = 'source-over'; scx.strokeStyle = '#000'; scx.lineCap = 'round'; scx.lineJoin = 'round'; scx.lineWidth = (w0 + w1) / 2; scx.beginPath(); scx.moveTo(p0.x, p0.y); scx.lineTo(p1.x, p1.y); scx.stroke(); scx.restore(); bbAdd(p0.x, p0.y, scx.lineWidth / 2); bbAdd(p1.x, p1.y, scx.lineWidth / 2); return; }   /* 有選取時橡皮擦先畫在草稿層,放開才只擦選取裡面 */
    if(st.mode === 'erase'){ ctx = S.layers[st.li].c.getContext('2d'); ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = S.op; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = (w0 + w1) / 2; ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke(); ctx.restore(); bbAdd(p0.x, p0.y, ctx.lineWidth / 2); bbAdd(p1.x, p1.y, ctx.lineWidth / 2); return; }
    if(b.mode === 'line'){ lineSeg(scx, b, p0.x, p0.y, p1.x, p1.y, (w0 + w1) / 2, st); if(b.mirror) lineSeg(scx, b, W - p0.x, p0.y, W - p1.x, p1.y, (w0 + w1) / 2, st); return; }
    if(b.mode === 'ink' || b.mode === 'flat'){ nibSeg(b, p0, p1, w0, w1); return; }   /* ★ v1.630.0(2026-12-10・老師「美術設計師所有功能都要同步做到自由創作」)毛筆、平頭麥克筆 */
    d = Math.sqrt((p1.x - p0.x) * (p1.x - p0.x) + (p1.y - p0.y) * (p1.y - p0.y)); n = Math.max(1, Math.ceil(d / Math.max(1, w1 * 0.22)));
    /* ★ v1.3.0 筆壓控制透明(炭筆/水彩/粉彩/噴槍壓輕比較淡)+ 筆傾斜時炭筆/粉彩變寬變淡(側鋒) */
    al = b.alpha; if(P.pop && (st.pen || P.spd)) al *= (PK && PK.feel ? PK.feel(st.tool, clamp(p1.p == null ? 1 : p1.p, 0, 1)).a : 0.3 + 0.7 * clamp(p1.p == null ? 1 : p1.p, 0, 1));   /* ★ v1.4.24 筆壓濃淡依筆刷(噴槍壓力 = 出墨量最明顯) */
    if(p1.t && (st.tool === 'charcoal' || st.tool === 'pastel')) al *= 1 - p1.t * 0.4;
    scx.globalAlpha = al;
    for(i = 1; i <= n; i++){ t = i / n; x = p0.x + (p1.x - p0.x) * t; y = p0.y + (p1.y - p0.y) * t; r = (w0 + (w1 - w0) * t) / 2;
      if(b.jitter){ x += (rnd() - 0.5) * r * b.jitter * 2; y += (rnd() - 0.5) * r * b.jitter * 2; r *= 0.5 + rnd() * 0.5; }
      dab(scx, x, y, r, b); }
    scx.globalAlpha = 1;
  }
  /* 🏷 貼紙印章:點一下就把貼紙蓋在作用圖層上(可復原) */
  function stampAt(e){
    var p = toWorld(e.clientX, e.clientY), L = S.layers[S.li], sz = S.size.stamp || 70, x;
    if(!L || !L.vis){ toast('這個圖層隱藏中,先打開眼睛 👁'); return; }
    if(p.x < 0 || p.y < 0 || p.x > W || p.y > H) return;
    snapTake(S.li);
    x = L.c.getContext('2d'); x.save(); x.globalAlpha = S.op; if(L.lk) x.globalCompositeOperation = 'source-atop'; x.font = sz + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(S.sticker, p.x, p.y); x.restore();
    if(S.sel) PK.selKeep(L.c, S.sel, snap, tmpC('C'));   /* ★ v1.3.0 只蓋在選取範圍裡 */
    bbAdd(p.x, p.y, sz * 0.75); cntOp(undoFromSnap(L));
    S.used.stamp = 1; S.dirty++; req(); paintLayersSoon(); draftSoon();   /* ★ sfx2 (2026-12-10)蓋章不出聲(原 sfx-gentle) */
  }
  function strokeStart(e, tool){
    var p = toWorld(e.clientX, e.clientY), L = S.layers[S.li], base = S.size[tool] || 10, pen = e.pointerType === 'pen';
    if(!L){ return; }
    if(!L.vis){ toast('這個圖層隱藏中,先打開眼睛 👁'); return; }
    if(BRUSH[tool].mode === 'stamp'){ stampAt(e); return; }
    if(L.lk && BRUSH[tool].mode === 'erase'){ toast(T({ c: '🔒 這個圖層開了阿爾法鎖定,不能擦(在圖層 ⋯ 裡關掉)', p: '🔒 阿爾法鎖定中無法使用橡皮擦' })); return; }
    snapTake(S.li);
    var md = BRUSH[tool].mode === 'erase' ? 'erase' : (BRUSH[tool].mode === 'smudge' ? 'smudge' : (BRUSH[tool].mode === 'mix' ? 'mix' : 'paint')), simP = !pen && P.spd, seed = (Math.random() * 4294967296) >>> 0;
    S.stroke = { li: S.li, tool: tool, mode: md, last: { x: p.x, y: p.y, p: e.pressure || 0.5 }, start: { x: p.x, y: p.y }, shift: !!e.shiftKey, pid: e.pointerId, hue: Math.random() * 360, pen: pen, seed: seed,
      w: function(pr){ return (pen || simP) && pr > 0 ? Math.max(1, base * (PK && PK.feel ? PK.feel(tool, pr).w : 0.25 + 0.75 * pr)) : base; } };   /* ★ v1.4.24 各筆刷自己的筆壓手感(MGPK.FEEL):麥克筆幾乎不變、水彩/炭筆壓下去散開 */
    S.stroke.sa = S.freeFx ? (BRUSH[tool].sa || 1) : 1;   /* 關卡/活動有自動評分 ⇒ 不改筆觸外觀(和鉛筆顆粒同原則) */
    S.stroke.lastMv = now();
    var st0 = S.stroke;
    if(L.lk && md !== 'erase' && PK && PK.lkOutside){ st0.lkC = L.c; st0.lkAt = Date.now(); if(PK.lkOutside(L.c, p.x, p.y)){ st0.lkTold = 1; PK.lkTip(toast); } }   /* ★ v1.4.22 阿爾法鎖定:在鎖定色彩區以外下筆 ⇒ 提示 */
    st0.scr = md === 'paint' || (md === 'erase' && !!S.sel);   /* ★ v1.3.0 畫在草稿層 sc(放開才合進圖層);沒選取的橡皮擦、塗抹直接改圖層 */
    st0.rnd = PK && PK.rng ? PK.rng(seed) : Math.random;
    scx.clearRect(0, 0, W, H);
    /* ★ v1.3.0 筆畫濾波器(老師「畫筆感壓、即時反應和流暢感再提升」):防抖+筆壓平滑/曲線+速度模擬筆壓+曲線內插;
       頭尾變細:起筆即時變細,收筆在放開時用同一串輸入整筆重畫(亂數有種子 ⇒ 重畫出來跟原本一模一樣,只是尾巴變細) */
    if(md === 'mix' && PK && PK.mixer) st0.mx = PK.mixer({ hex: S.color, amt: P.mixA / 100, rng: P.mixR / 100 });   /* ★ v1.3.7 混色筆 */
    st0.tpT = P.tp > 0 && md !== 'smudge' && md !== 'mix' && tool !== 'ink' ? Math.max(6, base * 0.6 + P.tp * 1.6) : 0;   /* ★ v1.630.0 毛筆自己會起筆漸粗、快慢變粗細,不另外頭尾變細 */
    function onSegMk(Lt){ return function(a, b){ var ka = PK.taperK(a.d, Lt, st0.tpT), kb = PK.taperK(b.d, Lt, st0.tpT), tw = (tool === 'pencil' || tool === 'charcoal' || tool === 'pastel') ? 1.5 : 0;
      a.k = ka * (1 + (a.t || 0) * tw); b.k = kb * (1 + (b.t || 0) * tw); st0.hd = b; seg(a, b); }; }
    st0.onSegMk = onSegMk;
    st0.fo = { sl: P.sl / 100, gamma: GAMMA[P.pc] || 1, pen: pen, speed: simP, step: Math.max(1, Math.min(3, base * 0.12)), scr: (S.view && S.view.s) || 1 };   /* ★ v1.3.7 scr = 1 畫布單位幾個螢幕像素(防抖拉繩以螢幕像素計) */
    /* ★ v1.3.6(2026-12-02 11:14・老師「秀拉點描法關卡中的點的反應要更靈敏即時,並且可以用手指來點」)
       根因:頭尾變細讓起筆那一點只有 15% 粗(taperK(0)=0.15),點一下幾乎看不到;筆壓/速度模擬又讓輕點更細、防抖會慢半拍。
       點描關(task dots)畫筆:不做頭尾變細、不防抖、粗細固定 = 筆刷大小 ⇒ 一按下去立刻出現完整大小的圓點(橡皮擦不受影響) */
    if(opt.task === 'dots' && md === 'paint'){ st0.tpT = 0; st0.fo.sl = 0; st0.fo.pen = false; st0.fo.speed = false; st0.w = function(){ return base; }; }
    if(PK && PK.stroke && !st0.shift){ st0.fo.onSeg = onSegMk(0); st0.f = PK.stroke(st0.fo); st0.f.add(p.x, p.y, e.pressure || 0, PK.tiltOf(e), e.timeStamp || now());
      if(PK.predictor && md === 'paint'){ st0.pdk = PK.predictor(); st0.pdk.add(p.x, p.y, e.timeStamp || now()); } }   /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:預測筆跡(沒有 getPredictedEvents 時用) */
    /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:✏️ 鉛筆顆粒(PK.grainBrush 紙紋,固定對齊畫布)— 只用在「自由創作」畫室(沒有 opt.task);關卡/活動有自動評分(灰階、線條)不改筆觸,免得影響星數 */
    if(PK && PK.grainBrush && tool === 'pencil' && md === 'paint' && !opt.task && !opt.gray){ if(!S.gbP) S.gbP = PK.grainBrush({ kind: 'pencil', hex: S.color }); S.gbP.setColor(S.color); st0.gb = S.gbP; }
    else { if(PK && PK.grainBrush && tool === 'crayon' && md === 'paint'){ if(!S.gbC) S.gbC = PK.grainBrush({ kind: 'crayon', hex: S.color }); S.gbC.setColor(S.color); st0.gb = S.gbC; }   /* ★ v1.630.0(2026-12-10・老師「美術設計師所有功能都要同步做到自由創作」)🖍 蠟筆:紙紋粗顆粒(MGPK.grainBrush,跟設計師同一支) */
      var k0 = st0.tpT > 0 && PK && PK.taperK ? PK.taperK(0, 0, st0.tpT) : 1; seg({ x: st0.last.x, y: st0.last.y, p: st0.last.p, k: k0 }, { x: p.x + 0.01, y: p.y, p: st0.last.p, k: k0 }); }   /* ★ v1.598.0(2026-12-09・老師「馬克筆下筆時會先出現一個大圓點,筆觸離開後才變正常的尖端」)起筆這一點原本沒帶頭尾變細比例 ⇒ 用整支筆的粗細畫出大圓點,放開重畫才消失;改成跟起筆一樣細 */
    /* ★ v1.3.0 透視「線條吸附」:先看往哪個方向畫,再把整筆貼齊最接近的透視線(或垂直/水平線) */
    if(S.persp.m && S.persp.snap && !st0.shift) st0.ps = { s: { x: p.x, y: p.y }, u: null };
    /* ★ v1.2.0 長按 2 秒變形狀:記下整筆的點;Shift 直線模式不用 */
    st0.pts = [{ x: p.x, y: p.y }]; st0.pr = 0; st0.prn = 0; st0.hue0 = st0.hue;
    if(tool === 'air' && md === 'paint'){   /* ★ v1.4.24 噴槍:筆停著不動也會一直噴、越噴越濃(像真的噴槍),所以不做長按變形狀 */
      st0.airT = setInterval(function(){ if(S.stroke !== st0 || S.closed){ clearInterval(st0.airT); return; } if(now() - st0.lastMv < 150) return;   /* 真的停住(0.15 秒沒動)才補噴,慢慢畫時不會一團一團 */
        var lp = st0.last, pr0 = lp.p == null ? 1 : lp.p, r0 = st0.w(pr0) / 2, a0 = BRUSH.air.alpha * 0.4 * (PK && PK.feel && (st0.pen || P.spd) ? PK.feel('air', pr0).a : 1);
        scx.globalAlpha = a0; dab(scx, lp.x, lp.y, r0, BRUSH.air); scx.globalAlpha = 1; req(); }, 60); }
    else if(PK && !st0.shift && md !== 'smudge' && md !== 'mix') st0.hold = PK.holdTimer(2000, 8, qsFire);
    tolClose();
    req();
  }
  /* ══ ★ v1.2.0(老師「手繪線條長按不放 2 秒自動變成向量直線、圓、幾何」)══
     畫線時筆停在同一個地方 2 秒(會出現倒數圈)⇒ 把這一筆辨識成 直線/折線/圓/橢圓/三角形/四邊形/長方形/正方形/多邊形,
     用同一支筆刷照原本的質感重畫成工整的形狀;手先不要放開,繼續拖可以調大小(直線是拉另一端、多邊形還能轉方向),放開才定案。 */
  function holdAnim(){ var st = S.stroke; if(!st || !st.hold || st.qs || !st.hold.on){ S.hAnim = 0; return; } if(S.hAnim) return; S.hAnim = 1; (function tk(){ var s2 = S.stroke; if(S.closed || !s2 || !s2.hold || s2.qs || !s2.hold.on){ S.hAnim = 0; req(); return; } req(); setTimeout(tk, 60); })(); }
  function qsFire(){
    var st = S.stroke, sh;
    if(!st || st.qs || S.closed) return;
    sh = PK.recog(st.pts);
    if(!sh){ toast(T({ c: '📐 認不出是什麼形狀,再畫清楚一點試試', p: '📐 無法辨識形狀,請再試一次' })); req(); return; }
    st.qs = { s0: sh, s: sh, p0: { x: st.last.x, y: st.last.y } };
    qsRedraw(); sfx('sfx-gentle', 0.4); S.used.shape = 1;
    toast(T({ c: '📐 變成' + sh.n + '了!手先別放開,拖一拖可以調大小', p: '📐 已轉為' + sh.n + ';拖曳可調整大小,放開完成' }));
  }
  function qsRedraw(){
    var st = S.stroke, pts, i, pr = st.prn ? st.pr / st.prn : 0.5, b = S.size[st.tool] || 10, prev, cur;
    if(!st.scr){ var ex = S.layers[st.li].c.getContext('2d'); ex.clearRect(0, 0, W, H); ex.drawImage(snap, 0, 0); } else scx.clearRect(0, 0, W, H);
    st.hue = st.hue0; if(PK.rng) st.rnd = PK.rng(st.seed); st.f = null;   /* ★ v1.3.0 變成形狀後不再走濾波器(收筆不重畫) */
    pts = PK.shapePts(st.qs.s, Math.max(1.5, b * 0.25));
    prev = { x: pts[0].x, y: pts[0].y, p: pr };
    seg(prev, { x: prev.x + 0.01, y: prev.y, p: pr });
    for(i = 1; i < pts.length; i++){ cur = { x: pts[i].x, y: pts[i].y, p: pr }; seg(prev, cur); prev = cur; }
    st.last = prev; req();
  }
  function strokeMove(e){
    var st = S.stroke, evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || [e], i, p, q;
    if(!st) return;
    if(st.mode === 'px'){ pxMove(e); return; } if(st.mode === 'liq'){ liqMove(e); return; }   /* ★ v1.630.0 像素/液化 */
    if(st.lkC && !st.lkTold && Date.now() - st.lkAt > 150){ st.lkAt = Date.now(); var pk = toWorld(e.clientX, e.clientY); if(PK.lkOutside(st.lkC, pk.x, pk.y)){ st.lkTold = 1; PK.lkTip(toast); } }   /* ★ v1.4.22 畫到鎖定色彩區外 ⇒ 提示(每筆最多一次、0.15 秒才讀一次像素) */
    if(st.qs){ p = toWorld(e.clientX, e.clientY); st.qs.s = PK.shapeAdjust(st.qs.s0, st.qs.p0, p); qsRedraw(); return; }   /* ★ v1.2.0 形狀辨識後繼續拖 = 調大小 */
    if(st.shift){ /* Shift:直線(每次重畫) */ p = toWorld(e.clientX, e.clientY);
      if(!st.scr){ /* ★ v1.1.3 第 19 項:Shift+橡皮擦也能擦直線 — 每次先把圖層還原成下筆前,再擦一條 */ var ex = S.layers[st.li].c.getContext('2d'); ex.clearRect(0, 0, W, H); ex.drawImage(snap, 0, 0); seg({ x: st.start.x, y: st.start.y, p: 0.6 }, { x: p.x, y: p.y, p: 0.6 }); st.end = p; req(); return; }
      scx.clearRect(0, 0, W, H); seg({ x: st.start.x, y: st.start.y, p: 0.6 }, { x: p.x, y: p.y, p: 0.6 }); st.end = p; req(); return; }
    if(!evs.length) evs = [e];
    for(i = 0; i < evs.length; i++){ p = toWorld(evs[i].clientX, evs[i].clientY);
      if(st.ps){ if(!st.ps.u){ if(Math.abs(p.x - st.ps.s.x) + Math.abs(p.y - st.ps.s.y) < 12 / S.view.s) continue; st.ps.u = snapDir(st.ps.s, p); } p = snapProj(st.ps, p); }
      q = { x: p.x, y: p.y, p: evs[i].pressure || st.last.p }; st.vd = Math.sqrt((p.x - st.last.x) * (p.x - st.last.x) + (p.y - st.last.y) * (p.y - st.last.y));   /* ★ v1.630.0 毛筆:這次移動多遠(快 = 細) */
      if(st.f) st.f.add(p.x, p.y, evs[i].pressure || 0, PK.tiltOf(evs[i]), evs[i].timeStamp || now()); else seg(st.last, q);
      if(st.pdk) st.pdk.add(p.x, p.y, evs[i].timeStamp || now());   /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:預測筆跡自己記最後幾點 */
      st.last = q; st.lastMv = now();
      if(st.pts && st.pts.length < 4000){ st.pts.push({ x: q.x, y: q.y }); st.pr += q.p; st.prn++; } }
    /* ★ v1.3.0 預測點(只有 Chrome/Edge 有):畫面上先畫到手指等一下會到的位置 */
    S.pred = null; if(st.f && e.getPredictedEvents && !st.ps){ try{ var pe = e.getPredictedEvents(), j; if(pe && pe.length){ S.pred = []; for(j = 0; j < Math.min(3, pe.length); j++) S.pred.push(toWorld(pe[j].clientX, pe[j].clientY)); } }catch(_pe){ S.pred = null; } }
    /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:瀏覽器沒給預測點(iPad Safari)⇒ 用 PK.predictor 依最後 2~3 點的速度外推約 8ms;一樣只畫在每幀重畫的預覽上,不寫進圖層(轉急彎/停住時不猜) */
    if(!S.pred && st.f && st.pdk && !st.ps){ var pk8 = st.pdk.get(8); if(pk8 && pk8.length) S.pred = pk8; }
    if(st.hold){ st.hold.move(st.last.x, st.last.y, 8 / S.view.s); holdAnim(); }
    req();
  }
  /* 透視吸附:起點 s 往 p 畫 ⇒ 從「指向各消失點的方向+垂直(一點透視再加水平)」挑最接近的一個 */
  function snapDir(s, p){ return PK.perspDir(s, p, S.persp); }   /* ★ v1.632.0 透視吸附搬進 paintkit(K.perspDir/K.perspProj)共用 */
  function snapProj(ps, p){ return PK.perspProj(ps, p); }
  function strokeEnd(){
    var st = S.stroke, L, x; if(!st) return;
    if(st.mode === 'px'){ pxEnd(); return; } if(st.mode === 'liq'){ liqEnd(); return; }   /* ★ v1.630.0 像素/液化 */
    if(st.hold) st.hold.stop();
    if(st.airT){ clearInterval(st.airT); st.airT = 0; }
    S.pred = null;
    L = S.layers[st.li];
    if(st.f){ st.f.end();
      /* 頭尾變細:知道整筆多長了 ⇒ 用同一串輸入、同一個亂數種子整筆重畫一次,尾巴就會變細 */
      if(st.tpT > 0 && st.f.len() > 1){ var Lt = st.f.len();
        if(st.scr) scx.clearRect(0, 0, W, H); else { var ex2 = L.c.getContext('2d'); ex2.clearRect(0, 0, W, H); ex2.drawImage(snap, 0, 0); }
        st.hue = st.hue0; if(PK.rng) st.rnd = PK.rng(st.seed); st.symT = null;
        var fo2 = {}, k3; for(k3 in st.fo){ if(st.fo.hasOwnProperty(k3)) fo2[k3] = st.fo[k3]; } fo2.onSeg = st.onSegMk(Lt); PK.strokeReplay(st.f.raw, fo2); } }
    if(st.scr){ x = L.c.getContext('2d');
      if(S.sel){ scx.globalCompositeOperation = 'destination-in'; scx.drawImage(S.sel, 0, 0); scx.globalCompositeOperation = 'source-over'; }   /* ★ v1.3.0 只留選取裡面 */
      x.globalAlpha = S.op * (st.sa || 1); x.globalCompositeOperation = st.mode === 'erase' ? 'destination-out' : (L.lk ? 'source-atop' : 'source-over'); x.drawImage(sc, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; scx.clearRect(0, 0, W, H); }   /* ★ v1.2.0 🔒 阿爾法鎖定 */
    var sop = undoFromSnap(L); cntOp(sop);   /* ★ v1.1.0 只存畫到的範圍;★ v1.2.2 這一步復原會扣回次數 */
    if(sop && st.mode === 'paint' && BRUSH[st.tool]){ sop.tl = st.tool; S.tlN[st.tool] = (S.tlN[st.tool] || 0) + 1; }   /* ★ v1.2.4 每種筆刷還留在畫面上的筆畫數(復原扣回)⇒「三種筆觸」只算真的留下來的筆刷 */
    S.used[st.tool] = 1;
    S.stroke = null; S.dirty++; req(); paintLayersSoon(); draftSoon();
  }
  function cancelStroke(){ if(!S.stroke) return; if(S.stroke.hold) S.stroke.hold.stop(); if(S.stroke.mode === 'liq'){ clearInterval(S.stroke.tm); S.liqB = null; }   /* ★ v1.630.0 液化取消:位移場不接續 */ scx.clearRect(0, 0, W, H); if(!S.stroke.scr){ var x = S.layers[S.stroke.li].c.getContext('2d'); x.clearRect(0, 0, W, H); x.drawImage(snap, 0, 0); } S.stroke = null; S.pred = null; req(); }
  /* ══ ★ v1.630.0(2026-12-10・老師「美術設計師所有功能都要同步做到自由創作」)🫠 液化 + 👾 像素模式 ══
     液化:跟設計師同一套引擎(MGPK.liqField/liqRender 位移場,推很多次也清楚);按下先拍作用圖層(復原只記動到的範圍),
       同一個圖層連續液化接著同一張位移場(中間有別的改動、復原過或有選取範圍就重新記);阿爾法鎖定中不能液化;不算進畫圖次數(不能靠液化洗次數)。
     像素模式:畫筆/橡皮擦/油漆桶一律對齊格子(格數 = 橫向幾格),畫在原本的圖層上 ⇒ 存檔、圖層、復原都跟一般筆畫一樣,不另外存資料。 */
  function pxUse(t){ return !!(S.px.on && BRUSH[t] && BRUSH[t].mode !== 'stamp' && BRUSH[t].mode !== 'liq'); }
  function pxToggle(){ if(S.float){ toast('先按 ✅ 確認或 ✖ 取消'); return; } S.px.on = !S.px.on; if(S.px.on && !pxUse(S.tool) && S.tool !== 'bucket') setTool(S.lastBrush && BRUSH[S.lastBrush] ? S.lastBrush : 'pencil'); paintTools(); req();
    toast(S.px.on ? T({ c: '👾 像素模式:筆、橡皮擦、油漆桶對齊格子', p: '👾 像素模式:對齊格線' }) : T({ c: '✍️ 回到一般畫法', p: '✍️ 像素模式關閉' })); sfx('sfx-tap', 0.25); }
  var txKey = '';
  function txPaint(){ var el = $('art-cv-tx'), h = '', i, key, lq = S.tool === 'liquify' && !S.eyedrop;
    if(!el) return; key = (lq ? 'L' + S.liqM + '|' + S.liqSp : '') + (S.px.on ? 'P' + S.px.n : '');
    if(key === txKey) return; txKey = key;
    if(!key){ el.style.display = 'none'; el.innerHTML = ''; return; }
    if(lq){ h += '<div class="r">🫠 液化方式</div><div class="r">'; for(i = 0; i < PK.LIQ_MODES.length; i++) h += chip('data-lqm', PK.LIQ_MODES[i][0], S.liqM === PK.LIQ_MODES[i][0], PK.LIQ_MODES[i][1] + ' ' + PK.LIQ_MODES[i][2]); h += '</div>'
      + '<div class="r">🌫 擴散 <input type="range" min="0" max="100" value="' + S.liqSp + '" data-lqsp="1"><b>' + S.liqSp + '</b></div>'; }
    if(S.px.on){ h += '<div class="r">👾 像素格子(橫向幾格)</div><div class="r">'; var ns = [16, 24, 32, 48, 64, 96]; for(i = 0; i < ns.length; i++) h += chip('data-pxn', ns[i], S.px.n === ns[i], ns[i]); h += '</div>'
      + '<div class="r" style="opacity:.8">畫筆=點格子・橡皮擦=擦格子・油漆桶=整塊格子填色</div>'; }
    el.innerHTML = h; el.style.display = '';
    if(!el._b){ el._b = 1;
      el.onclick = function(e){ var t = upFind(e.target, 'data-lqm') || upFind(e.target, 'data-pxn'); if(!t) return; e.stopPropagation();
        if(t.getAttribute('data-lqm')) S.liqM = t.getAttribute('data-lqm'); else { S.px.n = +t.getAttribute('data-pxn') || 32; req(); }
        txKey = ''; txPaint(); sfx('sfx-tap', 0.2); };
      el.oninput = function(e){ if(!e.target.getAttribute('data-lqsp')) return; S.liqSp = clamp(+e.target.value || 0, 0, 100); txKey = (S.tool === 'liquify' ? 'L' + S.liqM + '|' + S.liqSp : '') + (S.px.on ? 'P' + S.px.n : ''); if(e.target.nextSibling) e.target.nextSibling.textContent = S.liqSp; }; } }
  function pxCell(p){ var c = W / S.px.n; return { c: c, ix: Math.floor(p.x / c), iy: Math.floor(p.y / c) }; }
  function pxRect(ix, iy, c){ var X = Math.round(ix * c), Y = Math.round(iy * c); return [X, Y, Math.round((ix + 1) * c) - X, Math.round((iy + 1) * c) - Y]; }
  function pxStart(e, tool){
    var L = S.layers[S.li], p = toWorld(e.clientX, e.clientY), er = BRUSH[tool].mode === 'erase';
    if(!L) return; if(!L.vis){ toast('這個圖層隱藏中,先打開眼睛 👁'); return; }
    if(L.lk && er){ toast(T({ c: '🔒 這個圖層開了阿爾法鎖定,不能擦(在圖層 ⋯ 裡關掉)', p: '🔒 阿爾法鎖定中無法使用橡皮擦' })); return; }
    snapTake(S.li); tolClose();
    S.stroke = { li: S.li, tool: tool, mode: 'px', er: er, pid: e.pointerId, scr: false, seen: {}, last: { x: p.x, y: p.y } };
    pxDot(p); req(); }
  function pxDot(p){ var st = S.stroke, q = pxCell(p), L = S.layers[st.li], x, r, key;
    if(q.ix < 0 || q.iy < 0 || q.ix * q.c >= W || q.iy * q.c >= H) return;
    key = q.ix + '_' + q.iy; if(st.seen[key]) return; st.seen[key] = 1;   /* 同一筆同一格只畫一次(半透明不會越疊越深) */
    r = pxRect(q.ix, q.iy, q.c); x = L.c.getContext('2d'); x.save(); x.globalAlpha = S.op;
    if(st.er) x.globalCompositeOperation = 'destination-out'; else { if(L.lk) x.globalCompositeOperation = 'source-atop'; }
    x.fillStyle = st.er ? '#000' : S.color; x.fillRect(r[0], r[1], r[2], r[3]); x.restore();
    bbAdd(r[0], r[1], 1); bbAdd(r[0] + r[2], r[1] + r[3], 1); }
  function pxMove(e){ var st = S.stroke, evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || [e], i, j, p, lp, dl, nn, c = W / S.px.n;
    if(!evs.length) evs = [e];
    for(i = 0; i < evs.length; i++){ p = toWorld(evs[i].clientX, evs[i].clientY); lp = st.last; dl = Math.sqrt((p.x - lp.x) * (p.x - lp.x) + (p.y - lp.y) * (p.y - lp.y)); nn = Math.min(400, Math.max(1, Math.ceil(dl / (c / 2))));
      for(j = 1; j <= nn; j++) pxDot({ x: lp.x + (p.x - lp.x) * j / nn, y: lp.y + (p.y - lp.y) * j / nn });   /* 快速拖曳時每半格補一點(線不會斷) */
      st.last = p; }
    req(); }
  function pxEnd(){ var st = S.stroke, L = S.layers[st.li], op;
    if(S.sel) PK.selKeep(L.c, S.sel, snap, tmpC('C'));
    op = undoFromSnap(L); cntOp(op); S.used.pixel = 1;
    S.stroke = null; S.dirty++; req(); paintLayersSoon(); draftSoon(); }
  function pxFillAt(cx, cy){
    var p = toWorld(cx, cy), L = S.layers[S.li], q, x, dt, n = S.px.n, rows, seen = {}, stk, cur, key, k0, cnt = 0, r, op;
    if(p.x < 0 || p.y < 0 || p.x >= W || p.y >= H) return false;
    if(!L || !L.vis){ toast('這個圖層隱藏中,先打開眼睛 👁'); return false; }
    q = pxCell(p); rows = Math.ceil(H / q.c); x = L.c.getContext('2d');
    try{ dt = x.getImageData(0, 0, W, H).data; }catch(e0){ return false; }
    function col(ix, iy){ var px = Math.min(W - 1, Math.floor((ix + 0.5) * q.c)), py = Math.min(H - 1, Math.floor((iy + 0.5) * q.c)), o = (py * W + px) * 4; return dt[o + 3] < 20 ? 'none' : dt[o] + ',' + dt[o + 1] + ',' + dt[o + 2] + ',' + (dt[o + 3] >> 4); }
    snapTake(S.li); tolClose(); k0 = col(q.ix, q.iy); stk = [[q.ix, q.iy]];
    x.save(); x.globalAlpha = S.op; x.fillStyle = S.color; if(L.lk) x.globalCompositeOperation = 'source-atop';
    while(stk.length && cnt < 20000){ cur = stk.pop(); key = cur[0] + '_' + cur[1];
      if(seen[key] || cur[0] < 0 || cur[1] < 0 || cur[0] >= n || cur[1] >= rows || col(cur[0], cur[1]) !== k0) continue;
      seen[key] = 1; cnt++; r = pxRect(cur[0], cur[1], q.c); x.fillRect(r[0], r[1], r[2], r[3]); bbAdd(r[0], r[1], 1); bbAdd(r[0] + r[2], r[1] + r[3], 1);
      stk.push([cur[0] + 1, cur[1]], [cur[0] - 1, cur[1]], [cur[0], cur[1] + 1], [cur[0], cur[1] - 1]); }
    x.restore();
    if(S.sel) PK.selKeep(L.c, S.sel, snap, tmpC('C'));
    op = undoFromSnap(L); cntOp(op); S.used.bucket = 1; S.used.pixel = 1; S.dirty++; req(); paintLayersSoon(); draftSoon();   /* ★ sfx2 (2026-12-10)油漆桶(像素模式)不出聲 */
    return false; }
  function liqStart(e){
    var L = S.layers[S.li], p = toWorld(e.clientX, e.clientY), x, img, B = S.liqB, base, st;
    if(!L) return; if(!L.vis){ toast('這個圖層隱藏中,先打開眼睛 👁'); return; }
    if(L.lk){ toast(T({ c: '🔒 這個圖層開了阿爾法鎖定,不能液化(在圖層 ⋯ 裡關掉)', p: '🔒 阿爾法鎖定中無法液化' })); return; }
    x = L.c.getContext('2d'); try{ img = x.getImageData(0, 0, W, H); }catch(e0){ return; }
    snapTake(S.li); tolClose();
    if(B && B.L === L && B.op && S.undo[S.undo.length - 1] === B.op && B.base.w === W && B.base.h === H) base = B.base;   /* 上一次液化之後這層沒被改過 ⇒ 接著同一張位移場 */
    else base = PK.liqBase(img);
    S.liqB = { L: L, op: null, base: base };
    st = S.stroke = { li: S.li, tool: 'liquify', mode: 'liq', pid: e.pointerId, scr: false, img: img, base: base, last: p, cur: p, m: S.liqM,
      R: Math.max(4, S.size.liquify || 40), k: clamp(S.liqS / 100, 0.05, 1), sp: clamp(S.liqSp / 100, 0, 1), x: x };
    if(st.m !== 'push'){ liqDo(st, p, 0, 0); st.tm = setInterval(function(){ if(S.stroke !== st || S.closed){ clearInterval(st.tm); return; } liqDo(st, st.cur, 0, 0); }, 40); }   /* 扭轉/收縮/膨脹/還原:按住不動也持續作用 */
    req(); }
  function liqShow(st, bb){ if(!bb) return; PK.liqRender(st.img, st.base, bb, st.sp); st.x.putImageData(st.img, 0, 0, bb.x, bb.y, bb.w, bb.h); bbAdd(bb.x, bb.y, 1); bbAdd(bb.x + bb.w, bb.y + bb.h, 1); st.moved = true; req(); }
  function liqDo(st, p, dx, dy){ liqShow(st, PK.liqField(st.base, p.x, p.y, st.R, st.m, dx, dy, st.k, st.sp)); }
  function liqMove(e){ var st = S.stroke, p = toWorld(e.clientX, e.clientY), dx = p.x - st.last.x, dy = p.y - st.last.y, Ln = Math.sqrt(dx * dx + dy * dy), st0 = Math.max(0.75, st.R / 6), n, i, ax, ay, bb = null;
    st.cur = p; if(st.m !== 'push'){ st.last = p; return; } if(Ln < 0.5) return;
    n = Math.min(80, Math.max(1, Math.ceil(Ln / st0)));
    for(i = 1; i <= n; i++){ ax = st.last.x + dx * i / n; ay = st.last.y + dy * i / n; bb = PK.liqUnion(bb, PK.liqField(st.base, ax, ay, st.R, 'push', dx / n, dy / n, st.k, st.sp)); }
    st.last = p; st.pbb = PK.liqUnion(st.pbb || null, bb);
    if(!st.raf) st.raf = requestAnimationFrame(function(){ st.raf = 0; if(st.pbb && S.stroke === st){ var b0 = st.pbb; st.pbb = null; liqShow(st, b0); } }); }   /* 等下一個畫面才畫一次(大範圍也不卡) */
  function liqEnd(){ var st = S.stroke, L = S.layers[st.li], op;
    clearInterval(st.tm); if(st.pbb){ var b0 = st.pbb; st.pbb = null; liqShow(st, b0); }
    if(S.sel){ PK.selKeep(L.c, S.sel, snap, tmpC('C')); S.liqB = null; }   /* 只液化選取範圍裡面(位移場不再接續) */
    op = undoFromSnap(L); if(S.liqB) S.liqB.op = op || null;
    S.stroke = null; if(op){ S.used.liquify = 1; S.dirty++; } req(); paintLayersSoon(); draftSoon(); }
  /* ★ v1.1.3(檢查報告第 3 項):fromLong = 手指長按吸色;按在空白紙上不吸(原本會吸到白色,之後畫的都看不見) */
  function pick(cx, cy, fromLong){
    var p = toWorld(cx, cy), c = document.createElement('canvas'), x, i, d, L, a, al = 0;
    if(p.x < 0 || p.y < 0 || p.x >= W || p.y >= H) return false;
    c.width = 1; c.height = 1; x = c.getContext('2d');
    for(i = 0; i < S.layers.length; i++){ L = S.layers[i]; if(!L.vis) continue; x.globalAlpha = L.a; x.drawImage(L.c, Math.floor(p.x), Math.floor(p.y), 1, 1, 0, 0, 1, 1); }
    al = x.getImageData(0, 0, 1, 1).data[3];
    if(fromLong && al < 8) return false;
    /* ★ v1.3.0 吸「看到的顏色」:跟畫面一樣含混合模式、剪切遮罩 */
    var pc0 = S.pkC || (S.pkC = mkC()); composeAll(pc0);
    d = pc0.getContext('2d').getImageData(Math.floor(p.x), Math.floor(p.y), 1, 1).data;
    if(al < 8 && S.demo.on && demoC()){ d = S.demo.c.getContext('2d').getImageData(Math.floor(p.x), Math.floor(p.y), 1, 1).data; if(d[3] > 8) al = 255; }   /* ★ v1.4.2 還沒畫的地方 ⇒ 吸參考示範的顏色 */
    a = '#' + ('0' + d[0].toString(16)).slice(-2) + ('0' + d[1].toString(16)).slice(-2) + ('0' + d[2].toString(16)).slice(-2);
    if(opt.gray){ var lum = Math.round(0.299 * d[0] + 0.587 * d[1] + 0.114 * d[2]), h2 = ('0' + lum.toString(16)).slice(-2); a = '#' + h2 + h2 + h2; }
    if(PK && PK.loupe) PK.loupe(cx, cy, a, S.color);   /* ★ v1.3.0 吸色放大鏡(學 Procreate):外圈 = 吸到的顏色、內圈 = 原本的顏色 */
    setColor(a); /* ★ sfx2 (2026-12-10)吸管吸色不出聲(原 sfx-tap) */ toast(al < 8 || /^#f[a-f0-9]f[a-f0-9]f[a-f0-9]$/i.test(a) ? '🧪 吸到白色 ' + a + ':畫在白紙上會看不見,記得換顏色喔' : '🧪 吸到顏色 ' + a);
    if(S.eyedrop){ S.eyedrop = false; paintTools(); }
    return true;
  }

  /* ══ ★ v1.2.0 🪣 油漆桶(老師「按住顏色拖到包圍的線條內自動填滿且可以調整臨界值」)══
     取樣 = 白紙+所有看得到的圖層(線條畫在別的圖層也擋得住);填進「作用圖層」;往外多長 2 像素蓋住線條邊緣的鋸齒白邊。
     填完畫布上方出現臨界值條,拉一拉會用同一個點重新填(不另外多一步復原);按住顏色拖到畫布上停住 0.5 秒 = 先預覽,左右滑動調臨界值,放開才定案。 */
  function sampleAll(){ var c = mkC(), x = c.getContext('2d'), i, L, ref = null; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    for(i = 0; i < S.layers.length; i++){ if(S.layers[i].ref && S.layers[i].vis) ref = S.layers[i]; }
    if(ref){ x.drawImage(ref.c, 0, 0); return x.getImageData(0, 0, W, H); }   /* ★ v1.2.0 🎯 參照圖層:只看這一層的線條 */
    composeAll(c); return c.getContext('2d').getImageData(0, 0, W, H); }   /* ★ v1.3.0 看到的樣子(含混合模式/剪切遮罩) */
  /* ★ v1.3.0 重新著色的遮罩:只看作用圖層;「全部同色」= 整個圖層顏色相近的都算(不用相連) */
  function rcMask(f){ return PK.rcMask(f.src, f.x, f.y, f.tol, P.rcAll); }   /* ★ v1.632.0 換色範圍搬進 paintkit(K.rcMask)共用 */
  function fillDo(f){ var M, r, c, x;
    if(f.rc){ M = rcMask(f); if(!M || !M.n) return false; r = PK.recolorPaint(f.L.c, M, f.hex); if(!r) return false; }
    else { M = P.gap > 0 && PK.fillMaskGap ? PK.fillMaskGap(f.src, f.x, f.y, f.tol, P.gap, 2) : PK.fillMask(f.src, f.x, f.y, f.tol, 2);   /* ★ v1.3.0 縫隙偵測(學 Clip Studio Paint) */
      if(!M || !M.n) return false;
      r = PK.fillPaint(f.L.c.getContext('2d'), M, f.hex, S.op, 1, f.L.lk ? 'source-atop' : ''); }
    if(S.sel) PK.selKeep(f.L.c, S.sel, f.bak, tmpC('C'));   /* ★ v1.3.0 有選取:只填選取裡面 */
    c = document.createElement('canvas'); c.width = r.w; c.height = r.h; c.getContext('2d').drawImage(f.bak, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h);
    f.op = { t: 'px', L: f.L, x: r.x, y: r.y, c: c }; opPush(f.op); f.n = M.n; return true; }
  function bucketAt(cx, cy, hex, tol){
    if(S.px.on) return pxFillAt(cx, cy);   /* ★ v1.630.0 像素模式:整塊格子填色 */
    var p = toWorld(cx, cy), L = S.layers[S.li], f, x;
    if(!PK || p.x < 0 || p.y < 0 || p.x >= W || p.y >= H) return false;
    if(!L || !L.vis){ toast('這個圖層隱藏中,先打開眼睛 👁'); return false; }
    tolClose();
    if(opt.gray){ var g = PK.hex2rgb(hex), lum = Math.round(0.299 * g[0] + 0.587 * g[1] + 0.114 * g[2]), h2 = ('0' + lum.toString(16)).slice(-2); hex = '#' + h2 + h2 + h2; }
    f = { L: L, x: p.x, y: p.y, hex: hex, tol: tol, src: sampleAll(), bak: mkC() }; f.bak.getContext('2d').drawImage(L.c, 0, 0);
    if(!fillDo(f)) return false;
    S.lastFill = f; S.used.bucket = 1; cntOp(f.op); f.cnt = 1; S.dirty++; cacheDirty(); req(); paintLayersSoon(); draftSoon();   /* ★ sfx2 (2026-12-10)油漆桶不出聲(原 sfx-gentle) */
    if(f.n > W * H * 0.96) toast(T({ c: '🪣 整張都填滿了:線條沒有圍起來(有缺口),或臨界值太大', p: '🪣 已填滿整張:請確認線條是否封閉,或調低臨界值' }));
    return true; }
  /* ══ ★ v1.3.0 🔁 重新著色(老師選乙第 13 項,Procreate Recolor):點一下色塊換成目前顏色;上方臨界值條可以調範圍(同一步,不多一步復原) ══ */
  function recolorAt(cx, cy){
    var p = toWorld(cx, cy), L = S.layers[S.li], f;
    if(!PK || !PK.recolorPaint || p.x < 0 || p.y < 0 || p.x >= W || p.y >= H) return false;
    if(!L || !L.vis){ toast('這個圖層隱藏中,先打開眼睛 👁'); return false; }
    tolClose();
    f = { rc: true, L: L, x: p.x, y: p.y, hex: S.color, tol: S.tol, src: PK.layerData(L.c), bak: mkC() }; if(!f.src) return false; f.bak.getContext('2d').drawImage(L.c, 0, 0);
    if(!fillDo(f)){ toast(T({ c: '🔁 這裡在「' + L.n + '」沒有畫東西(重新著色只改目前選的圖層)', p: '🔁 目前圖層此處無內容' })); return false; }
    S.lastFill = f; S.used.recolor = 1; cntOp(f.op); f.cnt = 1; S.dirty++; sfx('sfx-gentle', 0.4); req(); paintLayersSoon(); draftSoon();
    return true; }
  /* ══ ★ v1.3.0 ⬚ 選取(老師選乙第 11 項):矩形/橢圓/手繪/魔術棒;有選取時畫畫、擦、填色、調整、變形都只作用在選取裡 ══ */
  function selSet(c){ S.sel = c && !PK.selEmpty(c) ? c : null; S.selVer++; selBarPaint(); req(); }
  function selEnd(sd){ if(!sd.b && sd.k !== 'free'){ selSet(null); return; }
    if(sd.k === 'free' && sd.pts.length < 4){ selSet(null); return; }
    var c = PK.selNew(W, H); PK.selShape(c, sd.k, sd.a, sd.b || sd.a, sd.pts); selSet(c);
    if(S.sel) sfx('sfx-tap', 0.3); }
  function wandAt(cx, cy){ var p = toWorld(cx, cy), src, M, c; if(p.x < 0 || p.y < 0 || p.x >= W || p.y >= H) return;
    src = sampleAll(); M = P.gap > 0 && PK.fillMaskGap ? PK.fillMaskGap(src, p.x, p.y, S.tol, P.gap, 1) : PK.fillMask(src, p.x, p.y, S.tol, 1);
    if(!M || !M.n){ selSet(null); return; } c = PK.selNew(W, H); PK.selFromMask(c, M); selSet(c); sfx('sfx-tap', 0.3);
    toast(T({ c: '🪄 選起來了!現在畫畫、填色都只會在選取裡面;按「取消選取」恢復', p: '🪄 已依顏色建立選取範圍' })); }
  function selBarPaint(){
    if(S.tool !== 'select'){ if(S.selBar){ S.selBar.close(); S.selBar = null; } return; }
    var M = [['rect', '▭ 矩形'], ['ell', '◯ 橢圓'], ['free', '✍ 手繪'], ['wand', '🪄 魔術棒']], h = '<span>⬚ 選取</span>', i;
    for(i = 0; i < M.length; i++) h += '<button data-sm="' + M[i][0] + '" style="' + PKB + (S.selMode === M[i][0] ? ';background:#ffd93b;box-shadow:0 0 0 .3vmin #ff7a59' : '') + '">' + M[i][1] + '</button>';
    var dis = S.sel ? '"' : ';opacity:.4" disabled';
    h += '<button data-sa="all" style="' + PKB + '">全選</button><button data-sa="inv" style="' + PKB + dis + '>反轉</button><button data-sa="cut" style="' + PKB + dis + '>⤡ 移動選取</button><button data-sa="none" style="' + PKB + ';background:#ffd0d0' + dis + '>取消選取</button><button class="q" data-lmh="sel" style="' + PKB + ';border-radius:50%;background:#9fd3ff">?</button>';
    if(!S.selBar) S.selBar = floatBar(); S.selBar.el.innerHTML = h; }
  /* 掛在畫布上方的小工具列(跟油漆桶臨界值條同一種樣式) */
  var PKB = 'font:900 clamp(11px,1.9vmin,17px) sans-serif;padding:.45vmin 1vmin;border-radius:1.2vmin;border:.3vmin solid #3a2f45;background:#fff;color:#2b2335;cursor:pointer;white-space:nowrap;touch-action:manipulation';
  function floatBar(top){ var b = document.createElement('div'), o = { el: b };
    b.style.cssText = 'position:absolute;left:50%;' + (top === false ? 'bottom:1vmin' : 'top:1vmin') + ';transform:translateX(-50%);z-index:31;display:flex;flex-wrap:wrap;gap:.5vmin;align-items:center;justify-content:center;max-width:96%;background:rgba(255,249,239,.97);border:.4vmin solid #3a2f45;border-radius:1.6vmin;padding:.5vmin .9vmin;box-shadow:0 .6vmin 1.6vmin rgba(0,0,0,.3);font:900 clamp(11px,1.9vmin,17px) sans-serif;color:#2b2335';
    b.addEventListener('pointerdown', function(e){ e.stopPropagation(); }); if(DK) DK.put(b, top === false ? 'L' : 'B'); else stage.appendChild(b); o.close = function(){ if(b.parentNode) b.parentNode.removeChild(b); }; return o; }
  function selClick(e){ var t = upFind(e.target, 'data-sm') || upFind(e.target, 'data-sa'), a;
    if(!t) return; e.stopPropagation(); sfx('sfx-tap', 0.2);
    if(t.getAttribute('data-sm')){ S.selMode = t.getAttribute('data-sm'); selBarPaint(); paintTools(); return; }
    a = t.getAttribute('data-sa');
    if(a === 'all'){ var c = PK.selNew(W, H); c.getContext('2d').fillRect(0, 0, W, H); selSet(c); }
    else if(a === 'inv' && S.sel){ PK.selInvert(S.sel); selSet(S.sel); }
    else if(a === 'none') selSet(null);
    else if(a === 'cut' && S.sel) xformStart(); }
  stage.addEventListener('click', selClick); if(DK) DK.B.addEventListener('click', selClick);
  /* ══ ★ v1.3.0 🔤 文字(老師選乙第 16 項):打字 → 變成浮動圖片(可移動/縮放/旋轉)→ ✅ 完成就畫進圖層 ══ */
  var FONTS = [['"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', '黑體'], ['"Yuanti TC","jf open 粉圓","Arial Rounded MT Bold","Microsoft JhengHei",sans-serif', '圓體'], ['"Noto Serif TC","Songti TC","PMingLiU",serif', '明體'], ['"Kaiti TC","DFKai-SB","BiauKai",serif', '楷書']];
  function textAt(cx, cy){
    var p = toWorld(cx, cy), L = S.layers[S.li];
    if(!PK || S.float) return; if(p.x < 0 || p.y < 0 || p.x >= W || p.y >= H) return;
    if(!L || !L.vis){ toast('這個圖層隱藏中,先打開眼睛 👁'); return; }
    var fs = '', i; for(i = 0; i < FONTS.length; i++) fs += '<option value="' + i + '"' + (i === (S.tFont | 0) ? ' selected' : '') + '>' + FONTS[i][1] + '</option>';
    modal('<h3>🔤 文字</h3><p style="margin:.4vmin 0;color:#6b6178">最多 16 個字;放好後可以拖曳、拉角放大、旋轉</p><input type="text" id="art-txt" maxlength="16" value="' + esc(S.tLast || '') + '" style="font:inherit;font-size:2.6vmin;width:100%;box-sizing:border-box;padding:1vmin;border:.35vmin solid #3a2f45;border-radius:1vmin">'
      + '<div class="scard" style="display:flex;gap:1vmin;align-items:center;flex-wrap:wrap">字型 <select id="art-txf" style="font:inherit">' + fs + '</select><label><input type="checkbox" id="art-txb"' + (S.tBold !== false ? ' checked' : '') + '> 粗體</label><label><input type="checkbox" id="art-txo"' + (S.tOut ? ' checked' : '') + '> 白色外框</label></div>',
      [{ t: '取消', cls: 'ghost' }, { t: '✅ 放到畫面上', cb: function(){ } }],
      { onOpen: function(m){ var ok = m.querySelectorAll('.btns button')[1], inp = m.querySelector('#art-txt');
        function go(){ var v = String(inp.value || '').replace(/\s+/g, ' ').replace(/^ | $/g, '').slice(0, 16); S.tFont = +m.querySelector('#art-txf').value || 0; S.tBold = !!m.querySelector('#art-txb').checked; S.tOut = !!m.querySelector('#art-txo').checked;
          modalClose(); modalNext(); if(!v) return; if(textBad(v)){ toast('🙅 這些字不適合放在作品上,換別的字吧'); return; } S.tLast = v; textFloat(v, p); }
        ok.onclick = function(ev){ ev.stopPropagation(); go(); };
        inp.onkeydown = function(ev){ if(ev.keyCode === 13){ ev.preventDefault(); go(); } };
        setTimeout(function(){ try{ inp.focus(); inp.select(); }catch(_){} }, 80); } });
  }
  /* 不雅字:有載入美術設計師的字庫(DSG_DB.WORDS_CJK)就一起查;作品上架前老師還會再看一次 */
  function textBad(v){ var WD, i, s = String(v).toLowerCase().replace(/\s+/g, ''); try{ WD = window.DSG_DB && window.DSG_DB.WORDS_CJK; if(WD){ for(i = 0; i < WD.length; i++){ if(WD[i] && s.indexOf(WD[i]) >= 0) return true; } } }catch(e){} return false; }
  function textFloat(v, p){
    var L = S.layers[S.li], t = mkC(), x = t.getContext('2d'), sz = Math.max(24, Math.round(Math.min(W, H) / 9)), r, o;
    x.font = (S.tBold !== false ? '900 ' : '400 ') + sz + 'px ' + FONTS[S.tFont | 0][0]; x.textAlign = 'center'; x.textBaseline = 'middle';
    if(S.tOut){ x.lineJoin = 'round'; x.lineWidth = sz * 0.16; x.strokeStyle = '#fff'; x.strokeText(v, p.x, p.y); }
    x.fillStyle = S.color; x.fillText(v, p.x, p.y);
    r = PK.liftLayer(t); if(!r) return;
    o = document.createElement('canvas'); o.width = r.orig.c.width; o.height = r.orig.c.height; o.getContext('2d').drawImage(L.c, r.orig.x, r.orig.y, o.width, o.height, 0, 0, o.width, o.height);
    r.orig = { c: o, x: r.orig.x, y: r.orig.y };   /* 「原本的樣子」= 作用圖層那一塊沒變(文字是新加的) */
    floatStart(r, 'text'); S.used.text = 1; }
  function bucketRe(tol){ var f = S.lastFill, x; if(!f || S.closed) return; f.tol = tol;
    if(S.undo.length && S.undo[S.undo.length - 1] === f.op) S.undo.pop();
    x = f.L.c.getContext('2d'); x.clearRect(0, 0, W, H); x.drawImage(f.bak, 0, 0);
    /* ★ v1.2.2 同一步重填:次數記號跟著新的復原步驟;臨界值拉到填不到任何地方 = 那一步沒了,次數也扣回(拉回來又填到就再算回 1 次) */
    if(fillDo(f)){ if(f.cnt) f.op.n = 1; else { cntOp(f.op); f.cnt = 1; } } else if(f.cnt){ S.strokes = Math.max(0, S.strokes - 1); f.cnt = 0; } cacheDirty(); req(); paintLayersSoon(); draftSoon(); }
  function tolShow(){ if(!S.lastFill || S.closed) return; tolClose(true); S.tolBar = PK.tolBar(stage, S.lastFill.tol, function(t){ S.tol = t; bucketRe(t); }, function(){ S.tolBar = null; S.lastFill = null; paintTools(); }); if(DK && S.tolBar.el) DK.put(S.tolBar.el, 'B'); }
  function tolClose(keep){ if(S.tolBar){ var b = S.tolBar; S.tolBar = null; b.close(); } if(!keep) S.lastFill = null; }
  /* ══ ★ v1.2.0 ✂️ 剪刀 / ⤡ 變形(老師「剪刀工具,把包圍起來區塊內的圖剪下、拖曳移到指定圖層」「變形工具」)══
     剪刀:圈一圈 ⇒ 圈裡的圖從作用圖層剪下來變成浮動圖片;變形:把整個作用圖層拿起來。
     浮動中:拖裡面 = 移動(拖到右邊的圖層列上放開 = 放進那個圖層)、四角 = 縮放、⟳ = 旋轉;上方工具列 等比/自由/扭曲、翻面、轉 90°、選要放到哪個圖層、✅ 完成/✖ 取消。
     完成 = 一步復原(剪下的地方+貼上的地方一起換回來)。 */
  function xbarLayers(){ var a = [], i; for(i = S.layers.length - 1; i >= 0; i--) a.push({ i: i, n: S.layers[i].n }); return a; }
  function floatStart(res, cut){
    var L = S.layers[S.li];
    S.float = { F: res.F, orig: res.orig, src: L, tgt: L, cut: cut, hot: null };
    S.xmode = S.xmode === 'dist' ? 'uni' : (S.xmode || 'uni');
    if(cut === 'text' && S.xmode === 'move') S.xmode = 'uni';
    S.xbar = PK.xformBar(stage, { mode: S.xmode, cut: cut === true, layers: xbarLayers(), target: S.li,
      onMode: function(m){ S.xmode = m; req(); },
      onFlip: function(ax){ PK.floatFlip(S.float.F, ax); req(); }, onRot: function(){ PK.floatRot90(S.float.F); req(); },
      onTarget: function(i){ if(S.layers[i]){ S.float.tgt = S.layers[i]; paintLayers(); } },
      onNew: function(){ var n0 = S.layers.length, keep = S.li; addLayer(); if(S.layers.length > n0){ var nl = S.layers[S.li]; opPush({ t: 'add', L: nl, i: S.li }); S.float.tgt = nl; S.li = S.layers.indexOf(S.float.src); if(S.li < 0) S.li = keep; cacheDirty(); xbarSync(); paintLayers(); } },
      onOk: floatCommit, onCancel: floatCancel });
    if(DK && S.xbar.el) DK.put(S.xbar.el, 'L');
    cacheDirty(); req(); paintLayers();
    if(S.xmode === 'move' && cut !== 'text') toast(T({ c: '✋ 拖它到想要的位置(拖到右邊的圖層上 = 放進那個圖層),好了按 ✅ 確認,不要了按 ✖ 取消', p: '✋ 拖曳移動(拖到右側圖層即放入該圖層),完成按 ✅ 確認、放棄按 ✖ 取消' }));
    else if(cut === 'text') toast(T({ c: '🔤 文字放好了!拖它移動、拉角放大、拉 ⟳ 旋轉,好了按 ✅', p: '🔤 拖曳移動、縮放、旋轉,完成後按 ✅' }));
    else toast(cut ? T({ c: '✂️ 剪下來了!拖它移動,拖到右邊的圖層上 = 放進那個圖層', p: '✂️ 已剪下:拖曳移動,拖到右側圖層即放入該圖層' }) : T({ c: '⤡ 拉四個角放大縮小,拉 ⟳ 旋轉,好了按 ✅', p: '⤡ 拖曳角點縮放、⟳ 旋轉,完成後按 ✅' }));
  }
  function xbarSync(){ if(S.xbar && S.float) S.xbar.set('layers', xbarLayers()), S.xbar.set('target', S.layers.indexOf(S.float.tgt)); }
  function floatCommit(){
    var f = S.float, F, tgt, b, x0, y0, x1, y1, c, ops = [];
    if(!f) return;
    S.float = null; S.fdrag = null; if(S.xbar){ S.xbar.close(); S.xbar = null; }
    F = f.F; tgt = S.layers.indexOf(f.tgt) >= 0 ? f.tgt : f.src;
    ops.push({ t: 'px', L: f.src, x: f.orig.x, y: f.orig.y, c: f.orig.c });
    b = PK.floatBox(F); x0 = Math.max(0, Math.floor(b.x) - 2); y0 = Math.max(0, Math.floor(b.y) - 2); x1 = Math.min(W, Math.ceil(b.x + b.w) + 2); y1 = Math.min(H, Math.ceil(b.y + b.h) + 2);
    if(x1 > x0 && y1 > y0){ c = document.createElement('canvas'); c.width = x1 - x0; c.height = y1 - y0; c.getContext('2d').drawImage(tgt.c, x0, y0, x1 - x0, y1 - y0, 0, 0, x1 - x0, y1 - y0);
      PK.floatDraw(tgt.c.getContext('2d'), F, true); ops.push({ t: 'px', L: tgt, x: x0, y: y0, c: c }); }
    cntOp(opPush({ t: 'multi', ops: ops }));
    S.li = S.layers.indexOf(tgt); S.used[f.cut === 'text' ? 'text' : (f.cut ? 'cut' : 'xform')] = 1; S.dirty++;
    sfx('sfx-gentle', 0.4); if(tgt !== f.src) toast('📚 放到「' + tgt.n + '」了');
    cacheDirty(); req(); paintLayers(); draftSoon();
  }
  function floatCancel(){
    var f = S.float, x; if(!f) return;
    S.float = null; S.fdrag = null; if(S.xbar){ S.xbar.close(); S.xbar = null; }
    x = f.src.c.getContext('2d'); x.clearRect(f.orig.x, f.orig.y, f.orig.c.width, f.orig.c.height); x.drawImage(f.orig.c, f.orig.x, f.orig.y);
    toast('✖ 取消了,恢復原狀'); cacheDirty(); req(); paintLayers();
  }
  /* ★ v1.4.0(2026-12-03・老師「筆刷工具新增『移動』功能,剪下的物體可以自由移動,並有『確認』『取消』」)— ✋ 移動(V):
     剛剪下來的東西 ⇒ 直接切到移動模式;沒有剪下東西 ⇒ 把目前圖層(有選取就只拿選取範圍)拿起來移動。拖哪裡都是搬位置(不會縮放/旋轉),上方 ✅ 確認 / ✖ 取消 */
  function moveStart(){
    if(!PK) return;
    if(S.float){ S.xmode = 'move'; if(S.xbar) S.xbar.set('mode', 'move'); req(); toast(T({ c: '✋ 拖它到想要的位置,好了按 ✅ 確認(不要了按 ✖ 取消)', p: '✋ 拖曳移動,完成按 ✅ 確認、放棄按 ✖ 取消' })); return; }
    xformStart(true);
  }
  function xformStart(mv){
    if(!PK) return; if(S.float){ toast('先按 ✅ 確認或 ✖ 取消'); return; }
    S.xmode = mv === true ? 'move' : (S.xmode === 'move' ? 'uni' : S.xmode);
    var L = S.layers[S.li], r;
    if(!L || !L.vis){ toast('這個圖層隱藏中,先打開眼睛 👁'); return; }
    if(S.sel && PK.maskCut){ r = PK.maskCut(L.c, S.sel); if(!r){ toast('選取範圍裡在「' + L.n + '」沒有畫東西'); return; } floatStart(r, true); return; }   /* ★ v1.3.0 有選取:只拿起選取的部分 */
    r = PK.liftLayer(L.c); if(!r){ toast('「' + L.n + '」還沒有畫東西,選一個有畫的圖層再按 ⤡'); return; }
    floatStart(r, false);
  }
  function lassoEnd(){
    var ls = S.lasso, L = S.layers[S.li], r; S.lasso = null;
    if(!ls || ls.pts.length < 6){ req(); return; }
    if(!L || !L.vis){ toast('這個圖層隱藏中,先打開眼睛 👁'); req(); return; }
    r = PK.lassoCut(L.c, ls.pts);
    if(!r){ toast('✂️ 圈起來的地方在「' + L.n + '」沒有畫東西(剪刀只剪目前選的圖層)'); req(); return; }
    floatStart(r, true);
  }
  function floatDown(e){
    var p = toWorld(e.clientX, e.clientY), k2 = PK.floatHit(S.float.F, p, hsW(), S.xmode);
    if(!k2) return;
    S.fdrag = { pid: e.pointerId, st: PK.floatDragStart(S.float.F, k2, p), k: k2, out: false };
    S.float.hot = k2; req();
  }
  function floatMove(e){
    var fd = S.fdrag, r = stage.getBoundingClientRect(), inS = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom, li;
    if(fd.k === 'in'){ li = inS ? null : PK.layerAt(e.clientX, e.clientY, 'data-li'); fd.over = li; paintLayerHot(li); if(!inS) return; }
    PK.floatDrag(S.float.F, fd.st, toWorld(e.clientX, e.clientY), S.xmode); req();
  }
  function floatUp(){
    var fd = S.fdrag; S.fdrag = null; if(S.float) S.float.hot = null;
    if(fd && fd.k === 'in' && fd.over != null && S.layers[fd.over] && S.float){ S.float.tgt = S.layers[fd.over]; paintLayerHot(null); floatCommit(); return; }
    paintLayerHot(null); req();
  }
  function paintLayerHot(li){ var rows = wrap.querySelectorAll('.lyr'), i; for(i = 0; i < rows.length; i++){ var v = +rows[i].getAttribute('data-li'), on = li != null ? v === li : (S.float && S.layers[v] === S.float.tgt); rows[i].className = 'lyr' + (v === S.li ? ' on' : '') + (on ? ' tg' : ''); } }
  /* 顏色拖進畫布(右欄目前顏色、調色盤、最近用過的色票都可以拖) */
  if(PK) S.cdrag = PK.colorDrag({ root: wrap,
    colorOf: function(el){ if(!el.getAttribute) return null; if(el.id === 'art-cv-cur') return S.color; return el.getAttribute('data-sw'); },
    over: function(cx, cy){ if(S.float) return false; var r = stage.getBoundingClientRect(), p; if(cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) return false; p = toWorld(cx, cy); return p.x >= 0 && p.y >= 0 && p.x < W && p.y < H; },
    tol: function(){ return S.tol; },
    preview: function(cx, cy, hex, tol){ setColor(hex); return bucketAt(cx, cy, hex, tol); },
    adjust: function(t){ S.tol = t; bucketRe(t); },
    drop: function(cx, cy, hex, tol, held){ if(held){ S.tol = tol; paintTools(); tolShow(); return; } setColor(hex); if(bucketAt(cx, cy, hex, tol)) tolShow(); },
    cancel: function(){ if(S.lastFill){ S.undo.pop(); var f = S.lastFill, x = f.L.c.getContext('2d'); x.clearRect(0, 0, W, H); x.drawImage(f.bak, 0, 0); S.lastFill = null; cacheDirty(); req(); paintLayersSoon(); } } });

  /* ── 指標事件:筆/滑鼠/觸控 ── */
  function pts(){ var a = [], k2; for(k2 in S.ptr){ if(S.ptr.hasOwnProperty(k2)) a.push(S.ptr[k2]); } return a; }
  stage.addEventListener('contextmenu', function(e){ e.preventDefault(); });
  function finishPointer(p){
    if(!p) return;
    if(wrap._mgPalm && wrap._mgPalm.release) wrap._mgPalm.release(p.id);
    upH({type:'pointercancel', pointerId:p.id, pointerType:p.type, clientX:p.x, clientY:p.y});
    try{ if(stage.hasPointerCapture(p.id)) stage.releasePointerCapture(p.id); }catch(_){}
  }
  function outsideUp(e){
    if(!S.closed && S.ptr[e.pointerId] && !stage.contains(e.target)) finishPointer(S.ptr[e.pointerId]);
  }
  // WebKit 遺漏抬筆又沒有捕捉時，筆尖可能已經移到工具列。
  function outsideHover(e){
    if(e.pointerType !== 'touch' && e.buttons === 0 && !(e.pressure > 0)) outsideUp(e);
  }
  window.addEventListener('pointermove',outsideHover,true);
  window.addEventListener('pointerup',outsideUp,true);
  window.addEventListener('pointercancel',outsideUp,true);
  stage.addEventListener('pointerdown', function(e){
    if(e.target.closest && e.target.closest('button,input,select,textarea,.cvpop,#art-cv-wur,#art-cv-rotb')) return;
    e.preventDefault();
    // 新落筆優先，清除漏掉放開事件的上一筆及殘留縮放手勢。
    if(e.pointerType === 'touch' && S.ptr[e.pointerId]){
      S.gest = null;
      upH({type:'pointercancel',pointerId:e.pointerId});
    }
    if(e.pointerType !== 'touch'){
      S.gest = null;
      /* ★ v1.668.0 筆落下時,正在畫的是剛開始(<600ms)的手指筆畫 ⇒ 多半是手掌,整筆取消不留下 */
      var _sp = S.stroke && S.ptr[S.stroke.pid], _palmStroke = !!(e.pointerType === 'pen' && _sp && _sp.type === 'touch' && now() - _sp.t < 600);
      pts().forEach(function(p){
        if(p.type === 'touch') p.palm = true;
        else if(p.id === e.pointerId || p.type === e.pointerType || e.pointerType === 'pen') {
          if(p.id === e.pointerId) upH({type:'pointercancel',pointerId:p.id});
          else finishPointer(p);
        }
      });
      if(S.stroke && (!S.ptr[S.stroke.pid] || S.ptr[S.stroke.pid].palm)){ if(_palmStroke) cancelStroke(); else strokeEnd(); }
    }
    try{ stage.setPointerCapture(e.pointerId); }catch(_){}
    /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:QuickShape 第二指吸附 — 形狀已辨識、手還沒放開時,另一指按住畫面 ⇒ 吸成正圓/正方形/45° 直線(不進捏合縮放;
       之後繼續拖,PK.shapeAdjust 會自己看 PK.qsSnapHeld 判斷另一指還按著沒,放開那一指就恢復自由調整) */
    var qsP = S.stroke && S.ptr[S.stroke.pid];   /* (2026-12-15)畫線那一指超過 3 秒沒動 ⇒ 多半是漏送放開的幽靈手指,不再當成「按住吸附」(否則之後每一下都被吃掉) */
    if(S.stroke && S.stroke.qs && e.pointerId !== S.stroke.pid && PK && PK.shapeSnap && !(qsP && now() - (qsP.lm || qsP.t) > 3000)){ S.stroke.qs.s = PK.shapeSnap(S.stroke.qs.s); qsRedraw(); return; }
    S.ptrType = e.pointerType;
    if(e.pointerType === 'pen'){ S.penSeen = now(); S.penUsed = true; }   /* ★ v1.668.0 penUsed:這張畫布用過筆(切背景也不清) */
    S.ptr[e.pointerId] = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: now(), type: e.pointerType };
    if(e.pointerType === 'touch' && pts().some(function(p){ return p.type === 'pen'; })){
      S.ptr[e.pointerId].palm = true; return;
    }
    var touches = tps();
    if(e.pointerType === 'touch') S.lastDown = e;
    if(e.pointerType === 'touch' && touches.length >= 2){
      /* ★ (2026-12-15・老師「創意工坊用手指畫圖時會發生畫一畫突然無法用手指畫變成只能移動畫布」)手掌防誤觸 —
         根因:畫畫時手掌/手腕碰到螢幕,或 iPad 漏送某指放開(幽靈手指),都被算成「第二根手指」⇒ 進兩指縮放/移動畫布;
         手掌一直靠著 ⇒ 之後每一筆都變成移動畫布。
         改法(學 Procreate):兩指縮放要兩根手指差不多同時按下(0.4 秒內)。
           ・先按的那一指正在畫(移動過、0.5 秒內還在動)⇒ 新來的這一下當手掌,不理它,繼續畫。
           ・先按的那一指按了超過 0.4 秒、現在沒在動 ⇒ 它是靠著的手掌(或漏送放開的幽靈手指)⇒ 它當手掌(畫過的線照樣留著),用新的這一指畫。
         被當成手掌的觸碰不算手指數,直到它放開。 */
      var me = S.ptr[e.pointerId], ot = touches.filter(function(p){ return p !== me; }), o = ot[0];
      if(!S.gest && ot.length === 1){
        var mv = Math.abs(o.x - o.sx) + Math.abs(o.y - o.sy), old = now() - o.t > 400, busy = now() - (o.lm || o.t) < 500;
        if(old ? (mv >= 8 && busy) : mv >= 24){ me.palm = true; return; }
        if(old){ o.palm = true; if(S.stroke && S.stroke.pid === o.id && mv >= 8) strokeEnd(); opsClear(); down1(e); return; }
      }
      gestStart(touches); return;
    }
    down1(e);
  });
  /* 目前算數的手指(不含被當成手掌的觸碰) */
  function tps(){ return pts().filter(function(p){ return p.type === 'touch' && !p.palm; }); }
  function opsClear(){ cancelStroke(); clearTimeout(S.lp); S.stampPend = null; S.bucketPend = null; S.wandPend = null; S.lpDone = null; if(S.lasso){ S.lasso = null; } if(S.fdrag){ S.fdrag = null; if(S.float) S.float.hot = null; } S.selDrag = null; S.vpDrag = null; S.textPend = null; S.rcPend = null; if(S.pan){ S.pan = null; stage.style.cursor = S.space ? 'grab' : 'crosshair'; } }
  function gestStart(touches){ opsClear();
    var c0 = mid(touches[0], touches[1]);
    S.gest = { n: touches.length, t: now(), moved: false, d0: dist(touches[0], touches[1]), c0: c0, a0: Math.atan2(touches[1].y - touches[0].y, touches[1].x - touches[0].x), v0: { s: S.view.s, x: S.view.x, y: S.view.y, r: S.view.r }, w0: toWorld(c0.x, c0.y), ids: [touches[0].id, touches[1].id] }; }
  /* ★ v1.1.10(老師「一隻手指畫不出線條,反而變成縮放」)— 根因:iPad 偶爾漏送某根手指的 pointerup/pointercancel,
     那根「幽靈手指」留在 S.ptr,之後每次單指按下都被算成兩指 ⇒ 進入縮放手勢、不畫線。
     修法:①觸控事件的 e.touches 是系統真正按著的手指數,數量對不上就把最舊的幽靈手指清掉;
     剛被誤判成兩指的那一下(還沒動)改回單指畫線。②遺失捕捉 lostpointercapture 時也清掉該指。 */
  function tSync(te){
    var n = te.touches ? te.touches.length : 0, tp = pts().filter(function(q){ return q.type === 'touch'; }), i, d;
    if(tp.length <= n) return;
    tp.sort(function(a, b){ return b.t - a.t; });
    for(i = n; i < tp.length; i++) delete S.ptr[tp[i].id];
    tp = tp.slice(0, n);
    if(S.stroke && !S.ptr[S.stroke.pid] && S.ptrType === 'touch') strokeEnd();
    if(S.stampPend && !S.ptr[S.stampPend.id]) S.stampPend = null;
    if(!S.gest) return;
    tp = tp.filter(function(q){ return !q.palm; });   /* 手掌不算手指 */
    if(tp.length >= 2){ gestStart(tp); return; }
    var wasNew = !S.gest.moved && now() - S.gest.t < 400; S.gest = null;
    d = S.lastDown;
    if(te.type === 'touchstart' && wasNew && tp.length === 1 && d && d.pointerId === tp[0].id) down1(d);
  }
  stage.addEventListener('touchstart', tSync, { passive: true });
  stage.addEventListener('touchend', tSync, { passive: true });
  stage.addEventListener('touchcancel', tSync, { passive: true });
  stage.addEventListener('lostpointercapture', function(e){ if(S.ptr[e.pointerId]) upH(e); });
  function down1(e){
    /* ★ v1.668.0 iPad/平板:用過筆之後手指只做手勢(移動/縮放),永遠不畫(防手掌);放寬秒數只給電腦/Mac */
    if(e.pointerType === 'touch' && S.penUsed && opt.task !== 'dots' && isTablet()) return;
    if(e.pointerType === 'touch' && S.penSeen && opt.task !== 'dots'){
      var sincePen = now()-S.penSeen;
      if(sincePen < 250 || (sincePen < 2000 && Math.max(e.width||0,e.height||0)>=60)) return;
    }
    if(S.pop || S.lmenu){ if(S.pop) popClose(); if(S.lmenu){ S.lmenu = 0; paintLayers(); } e.preventDefault(); return; }   /* ★ v1.626.0(老師「功能小視窗開啟時,點畫布任意地方都要自動關閉該視窗,加快節奏」)這一下只關視窗、不畫筆畫(免得誤畫) */
    if(S.adj){ toast(T({ c: '🎛 先按「✅ 套用」或「取消」再畫', p: '🎛 請先完成調整' })); return; }
    if(e.pointerType === 'mouse' && e.button === 2){ ctxMenu(e.clientX, e.clientY); return; }
    if(S.space || e.button === 1){ S.pan = { x: e.clientX, y: e.clientY, vx: S.view.x, vy: S.view.y }; stage.style.cursor = 'grabbing'; return; }   /* ★ v1.2.1 握拳游標 */
    if(S.float){ floatDown(e); return; }   /* ★ v1.2.0 剪下/變形中:只操作浮動圖片 */
    if(S.eyedrop || e.altKey || (e.pointerType === 'pen' && (e.buttons & 2))){ pick(e.clientX, e.clientY); return; }
    var tool = S.tool, wp0 = toWorld(e.clientX, e.clientY);
    /* ★ v1.3.0 拖曳透視消失點(紅點) */
    if(S.persp.m){ var vi0 = S.persp.m === 1 ? [0] : [1, 2], vj; for(vj = 0; vj < vi0.length; vj++){ var vp0 = S.persp.v[vi0[vj]]; if(Math.abs(wp0.x - vp0.x) + Math.abs(wp0.y - vp0.y) < hsW() * 2.2){ S.vpDrag = { pid: e.pointerId, i: vi0[vj] }; return; } } }
    if(PK && tool === 'select'){ tolClose(); if(S.selMode === 'wand'){ if(e.pointerType === 'touch'){ S.wandPend = { id: e.pointerId, clientX: e.clientX, clientY: e.clientY, sx: e.clientX, sy: e.clientY }; return; } wandAt(e.clientX, e.clientY); return; }
      S.selDrag = { pid: e.pointerId, k: S.selMode, a: wp0, b: null, pts: [wp0] }; req(); return; }
    if(PK && (tool === 'text' || tool === 'recolor')){ var pend = { id: e.pointerId, clientX: e.clientX, clientY: e.clientY, sx: e.clientX, sy: e.clientY }; if(tool === 'text') S.textPend = pend; else S.rcPend = pend; return; }   /* 放開才動作(中途變兩指縮放就取消) */
    if(PK && tool === 'lasso'){ tolClose(); S.lasso = { pid: e.pointerId, pts: [toWorld(e.clientX, e.clientY)] }; req(); return; }
    if(PK && tool === 'bucket'){ if(e.pointerType === 'touch'){ S.bucketPend = { id: e.pointerId, clientX: e.clientX, clientY: e.clientY, sx: e.clientX, sy: e.clientY }; return; } if(bucketAt(e.clientX, e.clientY, S.color, S.tol)) tolShow(); return; }   /* 手指:放開才倒(中途變兩指縮放就取消) */
    if(e.pointerType === 'pen' && (e.button === 5 || (e.buttons & 32))) tool = allowed.indexOf('eraser') >= 0 ? 'eraser' : tool;   /* 筆尾橡皮擦 */
    if(PK && tool === 'liquify' && PK.liqField){ liqStart(e); return; }   /* ★ v1.630.0(2026-12-10・老師「美術設計師所有功能都要同步做到自由創作」)🫠 液化 */
    if(pxUse(tool)){ pxStart(e, tool); return; }   /* ★ v1.630.0 👾 像素模式:畫筆/橡皮擦對齊格子 */
    /* ★ v1.1.3 第 7 項:手指蓋貼紙改成「放開才蓋」,中途變成兩指縮放就取消(原本每縮放一次多一張貼紙) */
    if(e.pointerType === 'touch' && BRUSH[tool] && BRUSH[tool].mode === 'stamp'){ S.stampPend = { id: e.pointerId, clientX: e.clientX, clientY: e.clientY, sx: e.clientX, sy: e.clientY }; return; }
    strokeStart(e, tool);
    /* ★ v1.1.3 第 3 項:長按吸色只給手指(筆停下來想一下不再吸色),要按住 0.8 秒且幾乎沒動;按在空白紙上不吸、照常畫 */
    if(e.pointerType === 'touch' && S.stroke){ clearTimeout(S.lp); S.lp = setTimeout(function(){ var p0 = S.ptr[e.pointerId]; if(p0 && S.stroke && S.stroke.pid === e.pointerId && Math.abs(p0.x - p0.sx) + Math.abs(p0.y - p0.sy) < 8){ if(pick(p0.x, p0.y, true)){ cancelStroke(); S.lpDone = e.pointerId; } } }, 800); }
  }
  stage.addEventListener('pointermove', function(e){
    var p = S.ptr[e.pointerId], ts;
    if(e.pointerType !== 'touch'){ S.hover = toWorld(e.clientX, e.clientY); S.ptrType = e.pointerType; if(!S.stroke) req(); }
    if(!p) return;
    if(p.type !== 'touch' && e.buttons === 0 && !(e.pressure > 0)){ finishPointer(p); return; }
    p.x = e.clientX; p.y = e.clientY; p.lm = now();
    if(p.palm) return;   /* 被當成手掌的觸碰:不畫、不縮放 */
    if(S.gest){ ts = tps(); if(ts.length >= 2){
        /* ★ v1.3.0 兩指:捏合縮放+平移+旋轉(老師選乙第 7 項「雙指旋轉畫布」);轉到接近 0°/90°/180°/270° 會自動吸正;手指下面那一點不跑掉 */
        var t0 = ts[0], t1 = ts[1], G = S.gest, ia, ib;
        if(G.ids){ ia = S.ptr[G.ids[0]]; ib = S.ptr[G.ids[1]]; if(ia && ib){ t0 = ia; t1 = ib; } }
        var d = dist(t0, t1), c = mid(t0, t1), s = clamp(G.v0.s * d / Math.max(1, G.d0), fitS() * ZB_MIN / 100, fitS() * ZB_MAX / 100), ang = Math.atan2(t1.y - t0.y, t1.x - t0.x) - G.a0, rr, sn, lc;
        if(Math.abs(d - G.d0) > 10 || Math.abs(c.x - G.c0.x) + Math.abs(c.y - G.c0.y) > 10 || Math.abs(ang) > 0.12) G.moved = true;
        if(!G.rot && Math.abs(ang) > 0.16) G.rot = true;   /* 轉超過約 9° 才開始旋轉(單純捏合不會不小心轉歪) */
        rr = G.v0.r + (G.rot ? ang : 0); sn = Math.round(rr / (Math.PI / 2)) * (Math.PI / 2); if(Math.abs(rr - sn) < 0.07) rr = sn;
        S.view.s = s; S.view.r = rr; lc = toLocal(c.x, c.y); anchor(G.w0, lc.x, lc.y); req(); } return; }
    if(S.pan){ S.view.x = S.pan.vx + e.clientX - S.pan.x; S.view.y = S.pan.vy + e.clientY - S.pan.y; req(); return; }
    if(S.vpDrag && S.vpDrag.pid === e.pointerId){ var vq = toWorld(e.clientX, e.clientY); S.persp.v[S.vpDrag.i] = { x: clamp(vq.x, -W, 2 * W), y: clamp(vq.y, -H, 2 * H) }; req(); return; }
    if(S.selDrag && S.selDrag.pid === e.pointerId){ var sq = toWorld(e.clientX, e.clientY), sl0 = S.selDrag.pts[S.selDrag.pts.length - 1]; S.selDrag.b = sq; if(S.selDrag.k === 'free' && Math.abs(sq.x - sl0.x) + Math.abs(sq.y - sl0.y) > 2 / S.view.s && S.selDrag.pts.length < 5000) S.selDrag.pts.push(sq); req(); return; }
    var pd0 = S.textPend || S.rcPend || S.wandPend; if(pd0 && pd0.id === e.pointerId){ pd0.clientX = e.clientX; pd0.clientY = e.clientY; if(Math.abs(e.clientX - pd0.sx) + Math.abs(e.clientY - pd0.sy) > 24){ S.textPend = S.rcPend = S.wandPend = null; } return; }
    if(S.fdrag && S.fdrag.pid === e.pointerId){ floatMove(e); return; }
    if(S.lasso && S.lasso.pid === e.pointerId){ var lq = toWorld(e.clientX, e.clientY), ll = S.lasso.pts[S.lasso.pts.length - 1]; if(Math.abs(lq.x - ll.x) + Math.abs(lq.y - ll.y) > 2 / S.view.s && S.lasso.pts.length < 5000) S.lasso.pts.push(lq); req(); return; }
    if(S.bucketPend && S.bucketPend.id === e.pointerId){ if(Math.abs(e.clientX - S.bucketPend.sx) + Math.abs(e.clientY - S.bucketPend.sy) > 24) S.bucketPend = null; return; }
    if(S.stampPend && S.stampPend.id === e.pointerId){ S.stampPend.clientX = e.clientX; S.stampPend.clientY = e.clientY; if(Math.abs(e.clientX - S.stampPend.sx) + Math.abs(e.clientY - S.stampPend.sy) > 24) S.stampPend = null; return; }
    if(S.stroke && S.stroke.pid === e.pointerId){ if(Math.abs(p.x - p.sx) + Math.abs(p.y - p.sy) >= 8) clearTimeout(S.lp); strokeMove(e); }
  });
  /* ★ v1.3.8(2026-12-02 11:51・老師「iPad 使用多視窗功能時,會失去復原的快捷功能」)多指輕點:pointer(下面 upH,pointercancel 也收)與原生 touch 備用判斷(PK.multiTap)
     兩條路,PK.tapOnce 去重 ⇒ 多視窗時系統把觸碰改送取消、或 tSync 先把手勢清掉,也一樣會復原/重做 */
  function multiTapGo(n, t0){ if(S.closed || (PK && PK.tapOnce && !PK.tapOnce(t0))) return; if(n === 2) undo(); else if(n === 3) redo(); else if(n >= 4) uiToggle(); }
  if(PK && PK.multiTap) PK.multiTap({ el: stage, skip: function(t){ var r = $('art-cv-rotb'), w = $('art-cv-wur'); return !!((r && r.contains(t)) || (w && w.contains(t))); },
    fire: function(n, st, t0){ var k; for(k in S.ptr){ if(S.ptr.hasOwnProperty(k) && S.ptr[k].type === 'touch') delete S.ptr[k]; } S.gest = null; multiTapGo(n, t0); } });
  function upH(e){
    var p = S.ptr[e.pointerId], g = S.gest;
    if(!p) return;
    if(p.type === 'pen') S.penSeen = now();
    delete S.ptr[e.pointerId]; clearTimeout(S.lp);
    if(p.palm) return;   /* 手掌放開:什麼都不做 */
    if(g){ if(!tps().length){ S.gest = null; if(!g.moved && now() - g.t < 350) multiTapGo(g.n, g.t); } return; }   /* ★ v1.3.0 四指點一下 = 全螢幕(收起工具列);★ v1.3.8 經 multiTapGo 去重 */
    if(S.pan){ S.pan = null; stage.style.cursor = S.space ? 'grab' : 'crosshair'; return; }
    if(S.vpDrag && S.vpDrag.pid === e.pointerId){ S.vpDrag = null; req(); return; }
    if(S.selDrag && S.selDrag.pid === e.pointerId){ var sd2 = S.selDrag; S.selDrag = null; if(e.type === 'pointerup') selEnd(sd2); req(); return; }
    if(S.textPend && S.textPend.id === e.pointerId){ var tp0 = S.textPend; S.textPend = null; if(e.type === 'pointerup') textAt(tp0.clientX, tp0.clientY); return; }
    if(S.rcPend && S.rcPend.id === e.pointerId){ var rp0 = S.rcPend; S.rcPend = null; if(e.type === 'pointerup' && recolorAt(rp0.clientX, rp0.clientY)) tolShow(); return; }
    if(S.wandPend && S.wandPend.id === e.pointerId){ var wq0 = S.wandPend; S.wandPend = null; if(e.type === 'pointerup') wandAt(wq0.clientX, wq0.clientY); return; }
    if(S.fdrag && S.fdrag.pid === e.pointerId){ floatUp(); return; }
    if(S.lasso && S.lasso.pid === e.pointerId){ if(e.type === 'pointerup') lassoEnd(); else { S.lasso = null; req(); } return; }
    if(S.bucketPend && S.bucketPend.id === e.pointerId){ var bp = S.bucketPend; S.bucketPend = null; if(e.type === 'pointerup' && bucketAt(bp.clientX, bp.clientY, S.color, S.tol)) tolShow(); return; }
    if(S.stampPend && S.stampPend.id === e.pointerId){ var sp = S.stampPend; S.stampPend = null; if(e.type === 'pointerup') stampAt(sp); return; }
    if(S.lpDone === e.pointerId){ S.lpDone = null; return; }
    if(S.stroke && S.stroke.pid === e.pointerId) strokeEnd();
  }
  stage.addEventListener('pointerup', upH); stage.addEventListener('pointercancel', upH);
  stage.addEventListener('pointerleave', function(){ S.hover = null; req(); });
  stage.addEventListener('wheel', function(e){ e.preventDefault(); var f = e.deltaY < 0 ? 1.12 : 1 / 1.12, wp = toWorld(e.clientX, e.clientY), lc = toLocal(e.clientX, e.clientY);
    if(e.shiftKey){ S.view.r = (S.view.r || 0) + (e.deltaY < 0 ? -1 : 1) * Math.PI / 24; var sn = Math.round(S.view.r / (Math.PI / 2)) * (Math.PI / 2); if(Math.abs(S.view.r - sn) < 0.05) S.view.r = sn; }   /* ★ v1.3.0 Shift+滾輪 = 旋轉畫布 */
    else S.view.s = clamp(S.view.s * f, fitS() * ZB_MIN / 100, fitS() * ZB_MAX / 100);
    anchor(wp, lc.x, lc.y); req(); }, { passive: false });
  function dist(a, b){ return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)); }
  function mid(a, b){ return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
  function ctxMenu(x, y){ var m = document.createElement('div'); m.className = 'ctx'; m.style.left = x + 'px'; m.style.top = y + 'px';
    m.innerHTML = '<button class="mini" data-m="eye">🧪 吸管</button><button class="mini" data-m="undo">↶ 復原</button><button class="mini" data-m="redo">↷ 重做</button><button class="mini" data-m="fit">⤢ 置中</button>';
    wrap.appendChild(m);
    m.onclick = function(ev){ var t = upFind(ev.target, 'data-m'); if(t){ var a = t.getAttribute('data-m'); if(a === 'eye' || a === 'undo' || a === 'redo') sfxNone(); if(a === 'eye'){ S.eyedrop = true; paintTools(); } else if(a === 'undo') undo(); else if(a === 'redo') redo(); else fit(); }   /* ★ sfx2 (2026-12-10)吸管/復原/重做不出聲 */ if(m.parentNode) m.parentNode.removeChild(m); };
    setTimeout(function(){ document.addEventListener('pointerdown', function rm(ev2){ if(!m.contains(ev2.target)){ if(m.parentNode) m.parentNode.removeChild(m); } document.removeEventListener('pointerdown', rm, true); }, true); }, 0); }

  /* ── 鍵盤快捷鍵(PC) ── */
  function onKey(e){
    if(S.closed || !$('art-cv')) return;
    var k2 = e.key, ctrl = e.ctrlKey || e.metaKey;
    /* ★ v1.2.1(2026-11-11 20:50・老師「PC 版快捷鍵 CTRL+Z 復原;空白鍵把游標切換成手掌拖曳畫布」)
       注音輸入法開著時 e.key 是 Process(keyCode 229)⇒ 空白鍵、Ctrl+Z/Y 一律再認實體鍵位 e.code;
       放開空白鍵也 preventDefault(不然剛點過的工具鈕/按鈕會被當成按一下);拖曳中游標變握拳。 */
    if(e.code === 'Space') k2 = ' '; else if(ctrl && e.code === 'KeyZ') k2 = e.shiftKey ? 'Z' : 'z'; else if(ctrl && e.code === 'KeyY') k2 = 'y';
    if(e.type === 'keyup'){ if(k2 === ' ' && S.space){ S.space = false; stage.style.cursor = S.pan ? 'grabbing' : 'crosshair'; e.preventDefault(); } return; }
    if((k2 === 'Escape' || e.code === 'Escape') && S.lmenu && !$('art-modal')){ S.lmenu = 0; paintLayers(); e.preventDefault(); try{ if(document.activeElement && document.activeElement.blur) document.activeElement.blur(); }catch(_){} return; }   /* ★ v1.2.1(老師 21:12「圖層 ⋯ 選單按 Esc 要會關」)放在打字框檢查前:剛點過 ⋯ 裡的勾選框/滑桿時焦點在 input 上也要關;有說明視窗開著時先不動 */
    if(e.target && /INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range') return;
    if(k2 === ' '){ if(ctrl || e.altKey) return; S.space = true; if(!S.pan) stage.style.cursor = 'grab'; e.preventDefault(); return; }
    if(ctrl && (k2 === 'z' || k2 === 'Z')){ e.preventDefault(); if(e.shiftKey) redo(); else undo(); return; }
    if(ctrl && (k2 === 'y' || k2 === 'Y')){ e.preventDefault(); redo(); return; }
    if(ctrl && k2 === '0'){ e.preventDefault(); fit(); return; }
    /* ★ v1.3.0 Ctrl+J 複製圖層、Ctrl+E 向下合併、Ctrl+D 取消選取(常見繪圖軟體快捷鍵) */
    if(ctrl && (e.code === 'KeyJ' || k2 === 'j' || k2 === 'J')){ e.preventDefault(); layerDup(); return; }
    if(ctrl && (e.code === 'KeyE' || k2 === 'e' || k2 === 'E')){ e.preventDefault(); layerMerge(); return; }
    if(ctrl && (e.code === 'KeyD' || k2 === 'd' || k2 === 'D')){ e.preventDefault(); if(S.sel){ selSet(null); toast('⬚ 取消選取'); } return; }
    if(ctrl) return;
    if(k2 === 'Tab'){ e.preventDefault(); uiToggle(); return; }
    if(PK && (k2 === 's' || k2 === 'S')){ setTool('select'); e.preventDefault(); return; }
    if(PK && !opt.gray && (k2 === 'r' || k2 === 'R')){ setTool('recolor'); e.preventDefault(); return; }
    if(PK && (k2 === 'y' || k2 === 'Y')){ setTool('text'); e.preventDefault(); return; }
    if((k2 === 'm' || k2 === 'M') && allowed.indexOf('smudge') >= 0){ setTool('smudge'); e.preventDefault(); return; }
    if(k2 === 'h' || k2 === 'H'){ viewFlip(); e.preventDefault(); return; }
    if(S.float && (k2 === 'Enter' || k2 === 'Escape')){ e.preventDefault(); if(k2 === 'Enter') floatCommit(); else floatCancel(); return; }
    if(PK && (k2 === 'g' || k2 === 'G')){ setTool('bucket'); e.preventDefault(); return; }
    if(PK && (k2 === 'l' || k2 === 'L')){ setTool('lasso'); e.preventDefault(); return; }
    if(PK && (k2 === 't' || k2 === 'T')){ xformStart(); e.preventDefault(); return; }
    if(PK && (k2 === 'v' || k2 === 'V')){ moveStart(); e.preventDefault(); return; }   /* ★ v1.4.0 ✋ 移動 */
    if(k2 === 'b' || k2 === 'B'){ var nb = S.lastBrush || allowed[0]; if(nb === 'eraser') nb = allowed[0]; setTool(nb); }
    else if((k2 === 'e' || k2 === 'E') && allowed.indexOf('eraser') >= 0) setTool('eraser');
    else if(k2 === 'i' || k2 === 'I'){ S.eyedrop = !S.eyedrop; paintTools(); }
    else if(k2 === '['){ setSize(S.size[S.tool] - Math.max(1, Math.round(S.size[S.tool] * 0.15))); }
    else if(k2 === ']'){ setSize(S.size[S.tool] + Math.max(1, Math.round(S.size[S.tool] * 0.15))); }
    else if(/^[0-9]$/.test(k2)){ setOp(k2 === '0' ? 100 : (+k2) * 10); toast('🔅 透明度 ' + Math.round(S.op * 100) + '%(鍵盤數字鍵 ' + k2 + ')'); }   /* ★ v1.4.21 鍵盤改透明度一定跳提示,不會「莫名」變 100% */
    else if(k2 === 'x' || k2 === 'X'){ var t = S.color; setColor(S.prev); S.prev = t; }
    else if(k2 === '?'){ keysHelp(); }
    else return;
    e.preventDefault();
  }
  function onBlur(){
    if(S.closed) return;
    S.space=false; S.gest=null; S.hover=null; S.lastDown=null;
    if(S.stroke) strokeEnd();
    opsClear();
    pts().forEach(function(p){ try{ stage.releasePointerCapture(p.id); }catch(_){} });
    S.ptr={}; S.penSeen=0; stage.style.cursor='crosshair';
    if(wrap._mgPalm && wrap._mgPalm.reset) wrap._mgPalm.reset();
  }
  document.addEventListener('keydown', onKey); document.addEventListener('keyup', onKey); window.addEventListener('blur', onBlur);
  /* ★ v1.0.3 畫布的遊玩說明:題目+評分標準(畫畫題)+畫布操作 */
  function cvHow(){
    var h = '<h3>🎨 ' + esc(opt.title || '創作畫布') + ' — 怎麼玩</h3>', R = opt.task && D.RUBRIC ? D.RUBRIC[opt.task] : null;
    if(opt.ask) h += '<div class="scard">🎯 <b>題目</b>:' + esc(opt.ask) + '</div>';
    if(R) h += '<div class="scard">📋 <b>系統怎麼評分</b><br>' + nl2br(T(R)) + '</div>';
    h += '<div class="scard">🖌 左邊選筆刷,' + (vLay ? '畫布最左邊兩條直的滑桿(往上拉變大)調' : '兩條滑桿調') + '<b>粗細</b>和<b>透明度</b>;右邊選顏色、管理<b>圖層</b>(👁 隱藏、▲▼ 調順序、🗑 刪除)。</div>';
    h += '<div class="scard">↶ <b>復原</b>:平板兩指點一下/電腦 Ctrl+Z;↷ <b>重做</b>:三指點一下/Ctrl+Shift+Z。畫筆、刪圖層、調順序、新增圖層都能復原(最多 ' + undoMax + ' 步)。</div>';
    h += '<div class="scard">🧪 按 🧪 吸管、或手指在畫好的顏色上按住不動,可以吸取顏色(Apple Pencil 用吸管鈕;電腦 Alt+點一下);兩指捏放大縮小;#️⃣ 開三分法格線;⤢ 把畫布放回中間。</div>';
    if(PK){ h += '<div class="scard">' + T({ c: '🪣 <b>油漆桶</b>:按住右邊的顏色,拖到線條圍起來的地方放開就填滿;拖到畫布上停住不動會先預覽,左右滑動調「臨界值」(越大填越多)。也可以選 🪣 再點一下。線條有缺口會整張填滿,記得把線接好。', p: '🪣 <b>油漆桶</b>:將右側色票拖曳至封閉區域即填色;拖曳後停留可預覽並左右滑動調整臨界值。亦可選取 🪣 後點擊填色。' }) + '</div>';
      h += '<div class="scard">' + T({ c: '📐 <b>變成形狀</b>:畫線畫完,筆先不要拿起來,停住 1 秒(會出現倒數圈)就會變成工整的直線、圓、三角形、長方形……;還沒放開前拖一拖可以調大小。', p: '📐 <b>自動形狀</b>:筆畫結束時停留 2 秒,自動轉為直線、圓、多邊形等工整形狀;放開前可拖曳調整。' }) + '</div>';
      h += '<div class="scard">' + T({ c: '✂️ <b>剪刀</b>:把想搬走的地方圈起來,就從目前的圖層剪下來;拖它移動,拖到右邊圖層列放開 = 放進那個圖層。⤡ <b>變形</b>:把整個圖層拿起來放大縮小、旋轉、翻面;「扭曲」可以單獨拉每個角。好了按 ✅,反悔按 ✖。', p: '✂️ <b>剪刀</b>:圈選範圍自目前圖層剪下,可拖曳移動或拖至右側圖層放入。⤡ <b>變形</b>:整個圖層縮放、旋轉、翻轉、扭曲。按 ✅ 完成、✖ 取消。' }) + '</div>';
      h += '<div class="scard">' + T({ c: '📚 <b>圖層</b>:點 ✏️ 可以幫圖層改名字;點 ⋯ 打開 🔅透明度、🎯參照、🔒阿爾法鎖定(每一項旁邊的 ? 有說明)。🎨 外圈轉色相、中間三角形選深淺和鮮豔。', p: '📚 圖層可點 ✏️ 重新命名;「⋯」可設定透明度、參照、阿爾法鎖定(? 為說明)。🎨 外環選色相,內三角形選明度與彩度。' }) + '</div>'; }
    if(PK){ h += '<div class="scard">' + T({ c: '★ <b>新工具</b>:⬚ <b>選取</b>(圈好範圍,畫畫/填色/調整都只在裡面)、🔁 <b>換色</b>(點色塊換成目前顏色)、🔤 <b>文字</b>、👆 <b>塗抹</b>(把顏色推開混在一起)、⚙ <b>筆刷設定</b>(防抖讓線條更順、頭尾變細、筆壓軟硬、油漆桶縫隙偵測)。', p: '★ 新增:選取、重新著色、文字、塗抹、筆刷設定(防抖、頭尾漸細、筆壓曲線、填色縫隙偵測)。' }) + '</div>';
      h += '<div class="scard">' + T({ c: '★ 左邊面板有:📏 <b>繪圖輔助</b>(對稱畫、透視格線)、🎛 <b>調整</b>(色相/彩度/明度/模糊)、👁 <b>檢視</b>(翻轉檢視、黑白檢視、參考小視窗、全螢幕)。圖層多了 ⧉ 複製、⤓ 向下合併,⋯ 裡有 ✂️ 剪切遮罩和 🎭 混合模式;選色器下面的 🎡 配色可以找互補色、相近色。兩指轉動可以旋轉畫布。', p: '★ 頂列新增繪圖輔助、調整、檢視;圖層新增複製、向下合併、剪切遮罩與混合模式;選色器新增色彩和諧;兩指可旋轉畫布。' }) + '</div>'; }
    h += '<div class="scard">' + (opt.task ? '✅ 畫好按右上角 <b>交件</b>,系統給評分卡;沒過關可以繼續修改。畫到一半離開,下次會問你要不要接著畫。' : '💾 按右上角 <b>儲存</b> 存到你的畫室。') + '</div>';
    modal(h, [{ t: '好', cls: 'go' }, { t: '⌨ 電腦快捷鍵', cls: 'ghost', cb: keysHelp }]);
  }
  function keysHelp(){ modal('<h3>⌨ 快捷鍵</h3><div class="scard">B 筆刷・E 橡皮擦・I 吸管・G 油漆桶・L 剪刀・V 移動・T 變形(Enter 確認、Esc 取消)・[ ] 粗細・1~9、0 透明度・X 換回上一個顏色</div><div class="scard">Ctrl+Z 復原・Ctrl+Shift+Z / Ctrl+Y 重做・Ctrl+0 置中</div><div class="scard">按住空白鍵(游標變 ✋)+拖曳 平移・滾輪 縮放・Shift+拖曳 畫直線・Alt+點擊 吸色・右鍵 快捷選單</div><div class="scard">🖊 繪圖板:筆壓控制粗細、筆尾自動變橡皮擦、筆側鍵=吸管。平板:兩指捏縮放、兩指點一下復原、三指點一下重做、長按吸色</div>'
    + '<div class="scard">★ 新:S 選取・R 換色・Y 文字・M 塗抹・H 翻轉檢視・Tab 全螢幕・Ctrl+J 複製圖層・Ctrl+E 向下合併・Ctrl+D 取消選取・Shift+滾輪 旋轉畫布</div><div class="scard">★ 新(平板):兩指轉動 = 旋轉畫布(接近正的會自動吸正)・四指點一下 = 全螢幕</div>'); }

  /* ── 工具列 / 調色盤 / 圖層 ── */
  function setTool(t){ if(S.float){ toast('先按 ✅ 確認或 ✖ 取消'); return; } if(BRUSH[t] && t !== 'eraser' && t !== 'smudge' && t !== 'liquify') S.lastBrush = t; S.tool = t; S.eyedrop = false; if(t !== 'bucket' && t !== 'recolor') tolClose(); paintTools(); selBarPaint(); req();
    if(t === 'lasso') toast(T({ c: '✂️ 把要剪下來的地方圈起來', p: '✂️ 圈選要剪下的範圍' })); else if(t === 'bucket') toast(T({ c: '🪣 點一下要填色的地方;上面的滑桿改成「臨界值」了', p: '🪣 點擊填色;滑桿改為臨界值' }));
    else if(t === 'recolor') toast(T({ c: '🔁 點一下畫好的色塊,換成目前的顏色;滑桿是「臨界值」', p: '🔁 點擊色塊替換為目前顏色;滑桿為臨界值' })); else if(t === 'text') toast(T({ c: '🔤 點一下要放文字的地方', p: '🔤 點擊畫面輸入文字' }));
    else if(t === 'smudge') toast(T({ c: '👆 在畫好的顏色上推一推,顏色會被抹開、混在一起', p: '👆 拖曳以推開、混合顏色' }));
    else if(t === 'liquify') toast(T({ c: '🫠 液化:推動畫好的線條;滑桿 = 範圍、強度', p: '🫠 液化:滑桿調整範圍與強度' }));   /* ★ v1.630.0(2026-12-10・老師「美術設計師所有功能都要同步做到自由創作」) */
    else if(t === 'mix') toast(T({ c: '🎨 混色筆:畫過有顏色的地方會跟筆的顏色混在一起;右邊可以調「混色範圍」和「混色程度」', p: '🎨 混色筆:拾取底色與筆刷色混合;可於右側調整混色範圍與程度' })); }
  function tolTool(){ return S.tool === 'bucket' || S.tool === 'recolor' || (S.tool === 'select' && S.selMode === 'wand'); }
  function setSize(v){ if(tolTool()){ S.tol = clamp(Math.round(v), 0, 100); paintTools(); return; } if(S.tool === 'lasso' || S.tool === 'select' || S.tool === 'text') return; S.size[S.tool] = clamp(Math.round(v), 1, 100); paintTools(); req(); }
  function setOp(v){ if(S.tool === 'liquify' && !S.eyedrop){ S.liqS = clamp(Math.round(v), 5, 100); paintTools(); return; }   /* ★ v1.630.0(2026-12-10・老師「美術設計師所有功能都要同步做到自由創作」)液化時透明度滑桿 = 液化強度 */
    S.op = clamp(v, 5, 100) / 100; paintTools(); }
  function setColor(c, live){ if(live){ if(S.dragFrom == null) S.dragFrom = S.color; S.color = c; paintColor(); return; }   /* ★ v1.2.0 選色器拖動中:先換顏色,放開才記進「最近」 */
    var from = S.dragFrom != null ? S.dragFrom : S.color; S.dragFrom = null;
    if(c !== from){ S.prev = from; } S.color = c; var i = S.recent.indexOf(c); if(i >= 0) S.recent.splice(i, 1); S.recent.unshift(c); if(S.recent.length > 10) S.recent.pop(); try{ lsSet('art_rc_' + (A.uid || 'guest'), JSON.stringify(S.recent)); }catch(eR){} paintColor(); }
  function paintTools(){
    if(S.closed || !$('art-cv-size')) return;
    var bs = wrap.querySelectorAll('[data-tool]'), i, t;
    for(i = 0; i < bs.length; i++){ t = bs[i].getAttribute('data-tool'); bs[i].className = 'cvb' + ((t === 'eyedrop' ? S.eyedrop : (!S.eyedrop && t === S.tool)) ? ' on' : ''); }
    var bk = tolTool();   /* ★ v1.2.0 油漆桶:粗細滑桿變成臨界值(★ v1.3.0 重新著色、魔術棒也是) */
    $('art-cv-sizel').textContent = bk ? '臨界' : '粗細'; $('art-cv-size').min = bk ? 0 : 1;
    $('art-cv-size').value = bk ? S.tol : (S.size[S.tool] || 10); $('art-cv-sizev').textContent = bk ? S.tol + '%' : (S.size[S.tool] || 10);
    var lqOn = S.tool === 'liquify' && !S.eyedrop, opl = $('art-cv-opl');   /* ★ v1.630.0(2026-12-10・老師「美術設計師所有功能都要同步做到自由創作」)液化:粗細 → 範圍、透明 → 強度 */
    $('art-cv-op').value = lqOn ? S.liqS : Math.round(S.op * 100); $('art-cv-opv').textContent = (lqOn ? S.liqS : Math.round(S.op * 100)) + '%';
    if(opl) opl.textContent = lqOn ? '強度' : '透明'; if(lqOn) $('art-cv-sizel').textContent = '範圍';
    var mxOn = S.tool === 'mix' && !S.eyedrop, m1 = $('art-cv-mx1'), m2 = $('art-cv-mx2');   /* ★ v1.3.7 混色筆滑桿 */
    if(m1 && m2){ m1.style.display = m2.style.display = mxOn ? '' : 'none'; if(mxOn){ $('art-cv-mxr').value = P.mixR; $('art-cv-mxrv').textContent = P.mixR; $('art-cv-mxa').value = P.mixA; $('art-cv-mxav').textContent = P.mixA; } }
    if(vLay){ PK.vsSync($('art-cv-vdock')); var vd = $('art-cv-vdock'); if(vd) vd.classList.toggle('off', S.eyedrop || S.tool === 'lasso' || S.tool === 'text' || (S.tool === 'select' && !tolTool()));
      var szE = $('art-cv-size'), szV = szE && szE.parentNode && szE.parentNode.parentNode; if(szV && szV.style) szV.style.opacity = pxUse(S.tool) || (S.px.on && S.tool === 'bucket') ? '.4' : '';   /* ★ v1.630.0(2026-12-10・老師「美術設計師所有功能都要同步做到自由創作」)像素模式:格子大小固定 ⇒ 粗細滑桿變淡 */
      var pxb = $('art-cv-pxm'); if(pxb) pxb.className = 'cvb' + (S.px.on ? ' on' : ''); var pmb = $('art-cv-pm'); if(pmb){ pmb.children[0].className = S.px.on ? '' : 'on'; pmb.children[1].className = S.px.on ? 'on' : ''; } txPaint(); }   /* ★ v1.627.0 直式滑桿跟著數值;用不到粗細的工具變淡 */
  }
  function paintColor(){
    var h = '', hv = hex2hsv(S.color), i;
    if(S.closed || !$('art-cv-cur')) return;
    $('art-cv-cur').style.background = S.color; $('art-cv-hex').textContent = S.color;
    if(opt.gray){ for(i = 0; i < GRAYS.length; i++) h += '<span class="sw" data-sw="' + GRAYS[i] + '" style="background:' + GRAYS[i] + '"></span>'; $('art-cv-pal').innerHTML = '<div class="slab" style="text-align:left">只用黑白灰</div>' + h; }
    else if(PK && $('art-cv-wheel')){
      /* ★ v1.2.0(老師「色彩選擇器統一用外圍環型色相+內圈明度彩度三角形」)— 選色器只建一次(拖到一半重畫面板不會打斷手指) */
      if(!S.wheel) S.wheel = PK.wheel($('art-cv-wheel'), { hex: S.color, max: 240, onChange: function(hx, fin){ S.wheelSet = true; setColor(hx, !fin); S.wheelSet = false; } });
      else if(!S.wheelSet) S.wheel.set(S.color);
      if(!S.wheelSet || !$('art-cv-pal').firstChild){
        h += '<div>'; for(i = 0; i < D.WHEEL.length; i++) h += '<span class="sw" data-sw="' + D.WHEEL[i].c + '" title="' + D.WHEEL[i].n + '" style="width:3.6vmin;height:3.6vmin;background:' + D.WHEEL[i].c + '"></span>';
        h += '<span class="sw" data-sw="#ffffff" style="width:3.6vmin;height:3.6vmin;background:#fff"></span><span class="sw" data-sw="#222222" style="width:3.6vmin;height:3.6vmin;background:#222"></span></div>';
        h += '<button class="mini" data-c="rel" style="margin-top:.6vmin">🎡 這個顏色的相近色/互補色/對比色</button>';
        $('art-cv-pal').innerHTML = h; }
    }
    else {
      h += '<canvas id="art-cv-sv" width="160" height="120" style="width:100%;border:.3vmin solid #3a2f45;border-radius:1vmin;touch-action:none;cursor:crosshair"></canvas>';
      h += '<input type="range" id="art-cv-hue" min="0" max="359" value="' + Math.round(hv.h) + '" style="width:100%;height:3.4vmin;-webkit-appearance:none;appearance:none;background:linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00);border-radius:1vmin">';
      h += '<div>'; for(i = 0; i < D.WHEEL.length; i++) h += '<span class="sw" data-sw="' + D.WHEEL[i].c + '" title="' + D.WHEEL[i].n + '" style="width:3.6vmin;height:3.6vmin;background:' + D.WHEEL[i].c + '"></span>';
      h += '<span class="sw" data-sw="#ffffff" style="width:3.6vmin;height:3.6vmin;background:#fff"></span><span class="sw" data-sw="#222222" style="width:3.6vmin;height:3.6vmin;background:#222"></span></div>';
      h += '<button class="mini" data-c="rel" style="margin-top:.6vmin">🎡 這個顏色的相近色/互補色/對比色</button>';
      $('art-cv-pal').innerHTML = h;
      var sv = $('art-cv-sv'), sx = sv.getContext('2d'), g;
      sx.fillStyle = hsv2hex(hv.h, 1, 1); sx.fillRect(0, 0, 160, 120);
      g = sx.createLinearGradient(0, 0, 160, 0); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); sx.fillStyle = g; sx.fillRect(0, 0, 160, 120);
      g = sx.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); sx.fillStyle = g; sx.fillRect(0, 0, 160, 120);
      sx.strokeStyle = hv.v > 0.5 ? '#000' : '#fff'; sx.lineWidth = 2; sx.beginPath(); sx.arc(hv.s * 160, (1 - hv.v) * 120, 6, 0, Math.PI * 2); sx.stroke();
      function svPick(ev){ var r = sv.getBoundingClientRect(), s = clamp((ev.clientX - r.left) / r.width, 0, 1), v = clamp(1 - (ev.clientY - r.top) / r.height, 0, 1); setColor(hsv2hex(+$('art-cv-hue').value, s, v)); }
      sv.onpointerdown = function(ev){ ev.preventDefault(); try{ sv.setPointerCapture(ev.pointerId); }catch(_){} svPick(ev); sv.onpointermove = svPick; };
      sv.onpointerup = sv.onpointercancel = function(){ sv.onpointermove = null; };
      $('art-cv-hue').oninput = function(){ var h2 = hex2hsv(S.color); setColor(hsv2hex(+this.value, Math.max(0.05, h2.s), Math.max(0.05, h2.v))); };
    }
    h = ''; for(i = 0; i < S.recent.length; i++) h += '<span class="sw" data-sw="' + S.recent[i] + '" style="width:3.6vmin;height:3.6vmin;background:' + S.recent[i] + '"></span>';
    $('art-cv-rec').innerHTML = h || '<span class="slab">(還沒有)</span>';
  }
  function relHelp(){
    var best = 0, bd = 1e9, i, a = parseInt(S.color.substr(1, 2), 16), b = parseInt(S.color.substr(3, 2), 16), c = parseInt(S.color.substr(5, 2), 16), d, h = '';
    for(i = 0; i < 12; i++){ var w = D.WHEEL[i].c; d = Math.pow(a - parseInt(w.substr(1, 2), 16), 2) + Math.pow(b - parseInt(w.substr(3, 2), 16), 2) + Math.pow(c - parseInt(w.substr(5, 2), 16), 2); if(d < bd){ bd = d; best = i; } }
    function sw(ix, lab){ return '<span style="display:inline-flex;flex-direction:column;align-items:center;margin:.6vmin"><span class="sw" data-rsw="' + D.WHEEL[ix].c + '" style="background:' + D.WHEEL[ix].c + ';width:8vmin;height:8vmin;cursor:pointer"></span><small>' + lab + ' ' + D.WHEEL[ix].n + '</small></span>'; }
    h = '<h3>🎡 ' + D.WHEEL[best].n + ' 的色彩關係</h3><p>點一個顏色直接拿來用</p>' + sw(best, '目前') + sw((best + 11) % 12, '相近') + sw((best + 1) % 12, '相近') + sw((best + 6) % 12, '互補') + sw((best + 4) % 12, '對比') + sw((best + 8) % 12, '對比');
    modal(h, [{ t: '關閉', cls: 'ghost' }], { onOpen: function(m){ m.onclick = function(ev){ var t = upFind(ev.target, 'data-rsw'); if(t){ setColor(t.getAttribute('data-rsw')); modalClose(); } }; } });
  }
  function paintLayers(){
    var h = '', i, L;
    if(S.closed || !$('art-cv-lyr')) return;
    if(S.msel){ var mn = mselN(); h += '<div class="lmsb"><span>☑ 勾選要合併的圖層(已勾 ' + mn + ' 層)</span><button class="mini go" data-c="lmgo"' + (mn < 2 ? ' disabled' : '') + '>✅ 合併</button><button class="mini" data-c="lmcx">✖ 取消</button></div>'; }   /* ★ v1.619.0 勾選合併 */
    for(i = S.layers.length - 1; i >= 0; i--){ L = S.layers[i]; var th = thumbOf(L);
      h += '<div class="lyr' + (i === S.li ? ' on' : '') + (S.msel && S.msel[L.id] && mselOk(L) ? ' mk' : '') + (S.float && S.float.tgt === L ? ' tg' : '') + '" data-li="' + i + '"' + (L.clip && i > 0 ? ' style="margin-left:2.2vmin"' : '') + '>' + (L.clip && i > 0 ? '<span title="剪切遮罩" style="font-size:1.6vmin;margin-left:-2vmin">↳</span>' : '') + (S.msel ? '<button class="mini mck' + (mselOk(L) ? '' : ' no') + '" data-mck="' + i + '" title="' + (mselOk(L) ? '勾選要合併' : (L.vis ? '阿爾法鎖定中,不能合併' : '隱藏中,不能合併')) + '">' + (!mselOk(L) ? (L.vis ? '🔒' : '🚫') : (S.msel[L.id] ? '☑' : '☐')) + '</button>' : '') + '<button class="mini" data-vis="' + i + '">' + (L.vis ? '👁' : '🚫') + '</button><img src="' + th + '" alt=""><span class="nm">' + esc(L.n) + ((L.a < 1 ? '🔅' : '') + (L.ref ? '🎯' : '') + (L.lk ? '🔒' : '') + (L.bm && L.bm !== 'source-over' && PK ? '🎭' : '')) + '</span>' + (PK && !vLay ? '' : '<button class="mini ren" data-ren="' + i + '" title="改圖層名稱">✏️</button>') + (PK ? '<button class="mini ren" data-lm="' + i + '" title="透明度/參照/阿爾法鎖定"' + (S.lmenu === L.id ? ' style="background:#ffd93b"' : '') + '>⋯</button>' : '') + '</div>';   /* ★ v1.2.0 圖層名稱可以改 */
      /* ★ v1.2.0(老師 18:44「圖層新增右側功能鍵可開啟下拉視窗:透明度、參照、阿爾法鎖定。都有 ? 可開啟說明視窗。參考 procreate」) */
      if(PK && S.lmenu === L.id) h += '<div class="lmn"><div class="r"><button class="mini" data-ren="' + i + '" style="flex:1">✏️ 改名字</button></div><div class="r">🔅 透明 <input type="range" min="10" max="100" value="' + Math.round(L.a * 100) + '" data-lmo="' + i + '" style="display:none"><b>' + Math.round(L.a * 100) + '%</b><button class="mini" data-lmpop="' + i + '" style="flex:1">👆 點這裡放大調整</button><button class="q" data-lmh="op">?</button></div>'
        + '<div class="r"><label><input type="checkbox" data-lmr="' + i + '"' + (L.ref ? ' checked' : '') + '>🎯 參照</label><button class="q" data-lmh="ref">?</button></div><div class="r"><label><input type="checkbox" data-lmk="' + i + '"' + (L.lk ? ' checked' : '') + '>🔒 阿爾法鎖定</label><button class="q" data-lmh="lk">?</button></div>'
        + (i > 0 ? '<div class="r"><label><input type="checkbox" data-lmc="' + i + '"' + (L.clip ? ' checked' : '') + '>✂️ 剪切遮罩</label><button class="q" data-lmh="clip">?</button></div>' : '')
        + '<div class="r">🎭 <select data-lbm="' + i + '" style="flex:1;min-width:0;font:inherit">' + bmOpts(L.bm) + '</select><button class="q" data-lmh="bm">?</button></div>' + (vLay ? '<div class="r"><button class="mini" data-lmdup="' + i + '" style="flex:1">⧉ 複製圖層</button><button class="mini" data-lmdn="' + i + '" style="flex:1"' + (i > 0 ? '' : ' disabled') + '>⤓ 向下合併</button></div>' : '') + '</div>'; }   /* ★ v1.3.0 剪切遮罩、混合模式 */
    if(vLay && S.iref){ var iR = S.iref;   /* ★ v1.4.48 參考圖列(同設計師):👁 顯示、⋯ 大小/透明度、✖ 拿掉 */
      h += '<div class="lyr" style="border-style:dashed;opacity:' + (iR.on ? 1 : .7) + '"><button class="mini" data-irl="on" title="顯示/隱藏參考圖">' + (iR.on ? '👁' : '🚫') + '</button><span class="lic">🖼</span><span class="nm">參考圖(不會放進作品)</span><button class="mini" data-irl="m" title="放大縮小/透明度">⋯</button><button class="mini" data-irl="del" title="拿掉參考圖">✖</button></div>';
      if(S.lmenu === '_iref') h += '<div class="lmn"><div class="r">🔍 大小 <input type="range" min="30" max="250" value="' + iR.zm + '" data-irr="z" style="display:none"><b>' + iR.zm + '%</b><button class="mini" data-irl="z" style="flex:1">👆 點這裡放大調整</button></div><div class="r">🔅 透明度 <input type="range" min="10" max="100" value="' + iR.a + '" data-irr="a" style="display:none"><b>' + iR.a + '%</b><button class="mini" data-irl="a" style="flex:1">👆 點這裡放大調整</button></div><div class="r"><button class="mini" data-irl="r" style="flex:1">↺ 大小回到 100%</button></div></div>'; }
    /* ★ v1.2.2 圖層清單在自己的小視窗裡捲:重畫縮圖時保持原本捲到的位置;換作用圖層、加減圖層、開關 ⋯ 選單時才自動捲到看得到那一列 */
    var box = $('art-cv-lyr'), st = box.scrollTop, key = S.li + '|' + S.layers.length + '|' + (S.lmenu || 0) + '|' + (S.msel ? 1 : 0);
    box.innerHTML = h; box.scrollTop = st;
    if(key !== S.lyKey){ S.lyKey = key; lyShow(box); }
    lmPos(); if(!box._lmScr){ box._lmScr = 1; box.addEventListener('scroll', lmPos, { passive: true }); if($('art-cv-right')) $('art-cv-right').addEventListener('scroll', lmPos, { passive: true }); }
  }
  /* ★ v1.3.0 流暢度:圖層縮圖先縮成 64×48 再轉圖(原本每畫一筆就把每一層全尺寸轉 PNG,舊 iPad 會卡一下) */
  function thumbOf(L){ var t = S.thC || (S.thC = document.createElement('canvas')), x; t.width = 64; t.height = 48; x = t.getContext('2d'); x.clearRect(0, 0, 64, 48);
    var k2 = Math.min(64 / W, 48 / H), w2 = W * k2, h2 = H * k2; x.drawImage(L.c, (64 - w2) / 2, (48 - h2) / 2, w2, h2); try{ return t.toDataURL('image/png'); }catch(e){ return ''; } }
  function bmOpts(cur){ var h = '', i; if(!PK || !PK.BM) return h; for(i = 0; i < PK.BM.length; i++) h += '<option value="' + PK.BM[i][0] + '"' + ((cur || 'source-over') === PK.BM[i][0] ? ' selected' : '') + '>' + PK.BM[i][1] + '</option>'; return h; }
  function lmPos(){ var box = $('art-cv-lyr'), m = vLay && PK.menuIn && box ? box.querySelector('.lmn') : null; if(m && m.previousSibling) PK.menuIn(m, m.previousSibling, $('art-cv-right')); }   /* ★ v1.4.48 ⋯ 選單留在右邊面板裡 */
  function lyShow(box){
    var t = box.querySelector('.lyr.on'), m = box.querySelector('.lmn'), a, b, top, bot;
    if(m && m.previousSibling) t = m.previousSibling;
    if(!t) return;
    a = t.offsetTop - 4; if(vLay) m = null; b = (m || t).offsetTop + (m || t).offsetHeight + 4;
    top = box.scrollTop; bot = top + box.clientHeight;
    if(b > bot) top = b - box.clientHeight;
    if(a < top) top = a;
    box.scrollTop = Math.max(0, top);
  }
  /* ★ v1.3.0 ⧉ 複製圖層(含名稱/透明度/混合模式/剪切遮罩)、⤓ 向下合併;都可以復原 */
  function layerDup(){ if(S.float){ toast('先按 ✅ 確認或 ✖ 取消'); return; } var L = S.layers[S.li], c, nL; if(!L) return; if(S.layers.length >= maxL){ toast('圖層最多 ' + maxL + ' 層'); return; }
    c = mkC(); c.getContext('2d').drawImage(L.c, 0, 0); nL = { c: c, vis: L.vis, a: L.a, n: String(L.n + ' 複製').slice(0, 12), id: ++S.lid, bm: L.bm, clip: L.clip, lk: L.lk };
    S.layers.splice(S.li + 1, 0, nL); S.li++; opPush({ t: 'add', L: nL, i: S.li }); S.dirty++; cacheDirty(); req(); paintLayers(); draftSoon(); sfx('sfx-tap', 0.25); toast('⧉ 複製了「' + L.n + '」'); }
  function layerMerge(){ if(S.float){ toast('先按 ✅ 確認或 ✖ 取消'); return; } if(S.li <= 0){ toast('最下面那一層沒辦法再往下合併'); return; }
    var U = S.layers[S.li], Lo = S.layers[S.li - 1], op = { t: 'merge', U: U, Lo: Lo, i: S.li }; mergeDo(op); opPush(op); S.dirty++; cacheDirty(); req(); paintLayers(); draftSoon(); sfx('sfx-tap', 0.25); toast('⤓「' + U.n + '」合併到「' + Lo.n + '」了(可以復原)'); }
  /* ══ ★ v1.3.0 小視窗(筆刷設定/繪圖輔助/檢視)— 掛在畫布右上角,再按一次同一顆鈕就收起來 ══ */
  function popClose(){ if(S.pop){ if(S.pop.parentNode) S.pop.parentNode.removeChild(S.pop); S.pop = null; S.popId = ''; } }
  function popShow(id, html, bind){ var same = S.popId === id; popClose(); if(same) return null;
    var m = document.createElement('div'); m.className = 'cvpop'; m.innerHTML = html; m.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
    if(DK){ m.addEventListener('click', function(e){ if(upFind(e.target, 'data-popx')){ e.stopPropagation(); e.stopImmediatePropagation(); popClose(); } }, true); DK.put(m, 'L'); } else stage.appendChild(m);
    S.pop = m; S.popId = id; if(bind) bind(m); return m; }
  function q(k){ return '<button class="q" data-lmh="' + k + '">?</button>'; }
  function chip(attr, val, on, lab){ return '<button class="mini" ' + attr + '="' + val + '"' + (on ? ' style="background:#ffd93b;box-shadow:0 0 0 .3vmin #ff7a59"' : '') + '>' + lab + '</button>'; }
  /* ★ v1.627.0(老師「⚙ 筆刷設定也要像設計師一樣直接放在左欄」)setHtml/setBind 共用:左欄 #art-cv-set 常駐(vLay),沒有新版面時才是 ⚙ 小視窗 */
  function setHtml(pop){ return (pop ? '<h4>⚙ 筆刷設定<button class="mini cvx" data-popx="1" title="關閉">✖</button></h4>' : '')
      + '<div class="r">〰 防抖 <input type="range" min="0" max="100" value="' + P.sl + '" data-pr="sl"><b>' + P.sl + '</b>' + q('sl') + '</div>'
      + '<div class="r">✒ 頭尾變細 <input type="range" min="0" max="100" value="' + P.tp + '" data-pr="tp"><b>' + P.tp + '</b>' + q('taper') + '</div>'
      + '<div class="r">🖊 筆壓 ' + chip('data-pc', 'soft', P.pc === 'soft', '軟') + chip('data-pc', 'std', P.pc === 'std', '標準') + chip('data-pc', 'hard', P.pc === 'hard', '硬') + q('pc') + '</div>'
      + '<div class="r"><label><input type="checkbox" data-pb="spd"' + (P.spd ? ' checked' : '') + '> 手指/滑鼠:速度模擬筆壓</label></div>'
      + '<div class="r"><label><input type="checkbox" data-pb="pop"' + (P.pop ? ' checked' : '') + '> 筆壓控制透明(炭筆、水彩、粉彩、噴槍)</label></div>'
      + (PK && PK.qsRow ? '<div class="r">' + PK.qsRow('data-qs="1"') + '</div>' : '')   /* ★ v1.626.0 長按變形狀秒數(0.5~2 秒) */
      + '<div class="r">🧱 油漆桶縫隙偵測 <input type="range" min="0" max="12" value="' + P.gap + '" data-pr="gap"><b>' + P.gap + '</b>' + q('gap') + '</div>'
      + (opt.gray ? '' : '<div class="r"><label><input type="checkbox" data-pb="rcAll"' + (P.rcAll ? ' checked' : '') + '> 🔁 換色:整層同樣顏色一起換</label>' + q('recolor') + '</div>')
      + '<div class="r" style="font-weight:700;opacity:.75">設定存在這台裝置</div>'; }
  function setBind(m, pop){
      m.oninput = function(e){ if(e.target.getAttribute('data-qs') && PK && PK.qsSet){ var ms = PK.qsSet(+e.target.value * 100); if(e.target.nextSibling) e.target.nextSibling.textContent = (ms / 1000).toFixed(1) + ' 秒'; return; } var k2 = e.target.getAttribute('data-pr'); if(!k2) return; P[k2] = +e.target.value; if(e.target.nextSibling) e.target.nextSibling.textContent = e.target.value; prefSave(); };
      m.onchange = function(e){ var k2 = e.target.getAttribute('data-pb'); if(!k2) return; P[k2] = !!e.target.checked; prefSave(); };
      m.onclick = function(e){ var t = upFind(e.target, 'data-pc'); if(!t) return; e.stopPropagation(); P.pc = t.getAttribute('data-pc'); prefSave(); m.innerHTML = setHtml(pop); sfx('sfx-tap', 0.2); }; }
  function setInline(){ var m = $('art-cv-set'); if(!m) return; m.innerHTML = setHtml(false); setBind(m, false); }
  function setPop(){
    var m = $('art-cv-set');
    if(m){ var h = $('art-cv-seth') || m; try{ h.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }catch(e){ h.scrollIntoView(); } m.classList.remove('flash'); void m.offsetWidth; m.classList.add('flash'); return; }   /* ★ v1.627.0 左欄常駐時:捲到設定、閃一下 */
    popShow('set', setHtml(true), function(m2){ setBind(m2, true); }); }
  /* ★ v1.4.48 左欄常駐的「📏 繪圖輔助」(同設計師 gdPanel):對稱、透視、三分法、黑白檢視、小視窗,加上翻轉檢視、清掉圖層、置中、快捷鍵 */
  function gdInline(){ var m = $('art-cv-gd'); if(!m) return; var R = S.sym === 'rad';
    m.innerHTML = '<div class="r">🦋 對稱 ' + chip('data-sy', 'off', S.sym === 'off', '關') + chip('data-sy', 'v', S.sym === 'v', '左右') + chip('data-sy', 'h', S.sym === 'h', '上下') + chip('data-sy', 'quad', S.sym === 'quad', '四向') + chip('data-sy', 'rad', R, '放射') + '</div>'
      + (R ? '<div class="r">份數 ' + [4, 6, 8, 12].map(function(n){ return chip('data-sn', n, S.symN === n, n); }).join('') + '</div>' : '')
      + '<div class="r">📐 透視 ' + chip('data-pp', '0', !S.persp.m, '關') + chip('data-pp', '1', S.persp.m === 1, '一點透視') + chip('data-pp', '2', S.persp.m === 2, '兩點透視') + '</div>'
      + (S.persp.m ? '<div class="r"><label><input type="checkbox" data-psn="1"' + (S.persp.snap ? ' checked' : '') + '> 線條吸附(畫線自動對齊格線)</label></div>' : '')
      + '<div class="r">' + chip('data-gv', 'grid', S.grid, '#️⃣ 三分法') + chip('data-gv', 'gray', S.gview, '🌗 黑白檢視') + chip('data-gv', 'ref', S.refw, '🖼 小視窗') + '</div>'
      + '<div class="r">' + chip('data-gv', 'flip', S.view.fx < 0, '↔ 翻轉檢視') + chip('data-gv', 'clr', false, '🗑 清掉這個圖層') + '</div>'
      + '<div class="r">' + chip('data-gv', 'keys', false, '⌨ 快捷鍵') + '</div>';
    if(m._b) return; m._b = 1;
    m.onclick = function(e){ var t = upFind(e.target, 'data-sy') || upFind(e.target, 'data-sn') || upFind(e.target, 'data-pp') || upFind(e.target, 'data-gv'), a; if(!t) return; e.stopPropagation(); sfx('sfx-tap', 0.2);
      if((a = t.getAttribute('data-sy'))) S.sym = a; else if((a = t.getAttribute('data-sn'))) S.symN = +a;
      else if((a = t.getAttribute('data-pp')) != null){ S.persp.m = +a; if(S.persp.m) toast(T({ c: '📐 拖紅色圓點可以移動消失點', p: '📐 可拖曳紅點調整消失點' })); }
      else { a = t.getAttribute('data-gv'); if(a === 'grid') S.grid = !S.grid; else if(a === 'gray') grayToggle(); else if(a === 'ref') refToggle(); else if(a === 'flip') viewFlip(); else if(a === 'clr') layerClear(); else if(a === 'keys') keysHelp(); }
      gdInline(); req(); };
    m.onchange = function(e){ if(e.target.getAttribute('data-psn')) S.persp.snap = !!e.target.checked; }; }
  function layerClear(){ var L = S.layers[S.li], c; if(!L) return; if(S.float || S.adj){ toast('先按 ✅ 確認或 ✖ 取消'); return; } if(L.lk){ toast('🔒 這個圖層開了阿爾法鎖定,先在 ⋯ 裡關掉'); return; } if(!layerUsed(L.c)){ toast('這個圖層本來就是空的'); return; }
    c = mkC(); c.getContext('2d').drawImage(L.c, 0, 0); L.c.getContext('2d').clearRect(0, 0, W, H); opPush({ t: 'px', L: L, x: 0, y: 0, c: c }); S.dirty++; cacheDirty(); req(); paintLayers(); draftSoon(); toast('🗑 清掉「' + L.n + '」了(按 ↶ 可以復原)'); }
  /* ★ v1.4.48 分頁:畫筆/參考/文字貼片 */
  function tabSet(id){ var b = $('art-cv-tabs'), g, i; if(!b) return; if(S.float){ toast('先按 ✅ 確認或 ✖ 取消'); return; } S.tab = id;
    for(i = 0; i < b.children.length; i++) b.children[i].className = b.children[i].getAttribute('data-tb') === id ? 'on' : '';
    g = wrap.querySelectorAll('.cvpg'); for(i = 0; i < g.length; i++) g[i].style.display = g[i].getAttribute('data-pg') === id ? '' : 'none';
    if(id === 'text') setTool('text'); else if(S.tool === 'text') setTool(S.lastBrush && BRUSH[S.lastBrush] ? S.lastBrush : 'pencil'); if(id === 'ref') refInline(); $('art-cv-left').scrollTop = 0; }
  function refInline(){ var m = $('art-cv-rf'), R = S.iref; if(!m) return;
    m.innerHTML = '<div class="r"><b>🖼 參考圖</b></div>' + (irefOk() ? '<div class="r">' + chip('data-rf', 'add', false, R ? '📂 換一張' : '📂 匯入參考圖') + (R ? chip('data-rf', 'on', R.on, R.on ? '👁 顯示中' : '🚫 隱藏中') + chip('data-rf', 'del', false, '🗑 拿掉') : '') + '</div>'
      + (R ? '<div class="r">🔍 大小 <input type="range" min="30" max="250" value="' + R.zm + '" data-rfz="1"><b>' + R.zm + '%</b></div><div class="r">🔅 透明度 <input type="range" min="10" max="100" value="' + R.a + '" data-rfa="1"><b>' + R.a + '%</b></div><div class="r" style="opacity:.8">📂 ' + esc(R.n || '') + '(只存在這台裝置,存檔不會帶走)</div>' : '')
      + '<div class="r" style="opacity:.75">©️ 別人的圖只能參考練習,不可以描了當自己的作品投稿</div>' : '<div class="r">這台裝置不能匯入參考圖</div>');
    if(m._b) return; m._b = 1;
    m.onclick = function(e){ var t = upFind(e.target, 'data-rf'), a; if(!t) return; e.stopPropagation(); sfx('sfx-tap', 0.2); a = t.getAttribute('data-rf'); if(a === 'add') irefImport(); else irefDo(a); };
    m.oninput = function(e){ var z = e.target.getAttribute('data-rfz'), a = e.target.getAttribute('data-rfa'); if(!z && !a) return; irefSetK(z ? 'z' : 'a', +e.target.value); if(e.target.nextSibling) e.target.nextSibling.textContent = e.target.value + '%'; };
    m.onchange = function(){ paintLayers(); }; }
  function irefDo(a){ if(!S.iref) return; if(a === 'on') S.iref.on = !S.iref.on; else if(a === 'del'){ S.iref = null; if(PK && PK.lref) PK.lref.del(irefKey()); toast('🗑 參考圖拿掉了'); } req(); refInline(); paintLayers(); }
  function irefSetK(k2, v){ var R = S.iref; if(!R) return; if(k2 === 'z'){ R.zm = clamp(v, 30, 250); irefDraw(); } else R.a = clamp(v, 10, 100); R.on = true; req(); }
  function irefDraw(){ var R = S.iref, x, k, w2, h2; if(!R || !R.im) return; x = R.c.getContext('2d'); k = Math.min(W * 0.9 / R.im.width, H * 0.9 / R.im.height) * R.zm / 100; w2 = R.im.width * k; h2 = R.im.height * k; x.clearRect(0, 0, W, H); x.drawImage(R.im, (W - w2) / 2, (H - h2) / 2, w2, h2); }
  function guidePop(){
    function html(){ var R = S.sym === 'rad'; return '<h4>📏 繪圖輔助<button class="mini cvx" data-popx="1" title="關閉">✖</button></h4>'
      + '<div class="r">🦋 對稱 ' + chip('data-sy', 'off', S.sym === 'off', '關') + chip('data-sy', 'v', S.sym === 'v', '左右') + chip('data-sy', 'h', S.sym === 'h', '上下') + chip('data-sy', 'quad', S.sym === 'quad', '四向') + chip('data-sy', 'rad', R, '放射') + q('sym') + '</div>'
      + (R ? '<div class="r">放射份數 ' + chip('data-sn', '4', S.symN === 4, '4') + chip('data-sn', '6', S.symN === 6, '6') + chip('data-sn', '8', S.symN === 8, '8') + chip('data-sn', '12', S.symN === 12, '12') + '</div>' : '')
      + '<div class="r">📐 透視 ' + chip('data-pp', '0', !S.persp.m, '關') + chip('data-pp', '1', S.persp.m === 1, '一點') + chip('data-pp', '2', S.persp.m === 2, '兩點') + q('persp') + '</div>'
      + (S.persp.m ? '<div class="r"><label><input type="checkbox" data-psn="1"' + (S.persp.snap ? ' checked' : '') + '> 線條吸附(畫線自動對齊格線)</label></div>' : '')
      + '<div class="r">' + chip('data-gd', 'grid', S.grid, '#️⃣ 三分法格線') + '</div>'; }
    popShow('guide', html(), function(m){
      m.onclick = function(e){ var t = upFind(e.target, 'data-sy') || upFind(e.target, 'data-sn') || upFind(e.target, 'data-pp') || upFind(e.target, 'data-gd'); if(!t) return; e.stopPropagation(); sfx('sfx-tap', 0.2);
        if(t.getAttribute('data-sy')){ S.sym = t.getAttribute('data-sy'); if(S.sym !== 'off') toast(T({ c: '🦋 對稱打開了:畫一邊,另一邊自動畫出來', p: '🦋 已開啟對稱繪圖' })); }
        else if(t.getAttribute('data-sn')) S.symN = +t.getAttribute('data-sn');
        else if(t.getAttribute('data-pp') != null){ S.persp.m = +t.getAttribute('data-pp'); if(S.persp.m) toast(T({ c: '📐 拖紅色圓點可以移動消失點', p: '📐 可拖曳紅點調整消失點' })); }
        else if(t.getAttribute('data-gd')) S.grid = !S.grid;
        m.innerHTML = html(); req(); };
      m.onchange = function(e){ if(e.target.getAttribute('data-psn')){ S.persp.snap = !!e.target.checked; } }; }); }
  /* ★ v1.4.2 參考示範:第一次按 = 打開示範圖+小視窗;小視窗可以隱藏/顯示、調透明度、蓋在上面或墊在下面 */
  function demoC(){ if(!S.demo.c){ var c = mkC(), x = c.getContext('2d'); demoDraw(opt.task, x, W, H); S.demo.c = c; } return S.demo.c; }
  function demoPop(){
    if(!S.demo.on && S.popId !== 'demo'){ S.demo.on = true; req(); }
    function html(){ return '<h4>🖼 參考示範<button class="mini cvx" data-popx="1" title="關閉">✖</button></h4>'
      + '<div class="r">' + chip('data-dm', 'on', S.demo.on, '👁 顯示') + chip('data-dm', 'off', !S.demo.on, '🙈 隱藏') + '</div>'
      + '<div class="r">透明度 <input type="range" min="10" max="80" value="' + S.demo.a + '" data-dma="1"><b>' + S.demo.a + '%</b></div>'
      + '<div class="r">' + chip('data-dm', 'up', S.demo.up, '⬆ 蓋在畫的上面') + chip('data-dm', 'dn', !S.demo.up, '⬇ 墊在畫的下面') + '</div>'
      + '<div class="r" style="font-weight:700;opacity:.75">' + T({ c: '照著示範圖描,就能拿到 ⭐⭐⭐!示範圖不是你的圖層,交件時不會算進去,一定要自己畫喔。🧪 吸管點在還沒畫的地方,可以吸到示範圖的顏色。', p: '依示範圖描繪即可達成三星;示範圖不列入作品評分。吸管可吸取示範圖顏色。' }) + '<br>' + T(DEMO_TIP[opt.task] || { c: '', p: '' }) + '</div>'; }
    popShow('demo', html(), function(m){
      m.oninput = function(e){ if(!e.target.getAttribute('data-dma')) return; S.demo.a = clamp(+e.target.value, 10, 80); if(e.target.nextSibling) e.target.nextSibling.textContent = S.demo.a + '%'; if(!S.demo.on) S.demo.on = true; req(); };
      m.onclick = function(e){ var t = upFind(e.target, 'data-dm'), a; if(!t) return; e.stopPropagation(); sfx('sfx-tap', 0.2); a = t.getAttribute('data-dm');
        if(a === 'on') S.demo.on = true; else if(a === 'off') S.demo.on = false; else if(a === 'up'){ S.demo.up = true; S.demo.on = true; } else if(a === 'dn'){ S.demo.up = false; S.demo.on = true; }
        m.innerHTML = html(); req(); }; }); }
  function viewPop(){
    function html(){ return '<h4>👁 檢視<button class="mini cvx" data-popx="1" title="關閉">✖</button></h4>'
      + '<div class="r">' + chip('data-vw', 'flip', S.view.fx < 0, '↔ 翻轉檢視') + q('flip') + '</div>'
      + '<div class="r">' + chip('data-vw', 'gray', S.gview, '🌗 灰階檢視') + q('gray') + '</div>'
      + '<div class="r">' + chip('data-vw', 'ref', S.refw, '🖼 參考小視窗') + q('refw') + '</div>'
      + (irefOk() ? '<div class="r">' + chip('data-vw', 'iref', false, '📂 匯入參考圖') + (S.iref ? chip('data-vw', 'irefv', S.iref.on, S.iref.on ? '👁 顯示中' : '🚫 隱藏中') + chip('data-vw', 'irefx', false, '🗑 拿掉') : '') + '</div>'
        + (S.iref ? '<div class="r">🖼 濃淡 <input type="range" min="10" max="90" value="' + S.iref.a + '" data-irefa="1"><b>' + S.iref.a + '%</b></div><div class="r" style="font-weight:700;opacity:.8">📂 ' + esc(S.iref.n || '') + '(只存在這台裝置,存檔不會帶走)</div>' : '')
        + '<div class="r" style="font-weight:700;opacity:.75">©️ 別人的圖只能參考練習,不可以描了當自己的作品投稿</div>' : '')   /* ★ v1.627.0 匯入參考圖(跟美術設計師同步) */
      + rotSec()
      + '<div class="r">' + chip('data-vw', 'ui', !S.ui, '⛶ 全螢幕') + '</div>'
      + '<div class="r">' + chip('data-vw', 'pnl', !!S.pnlOff, '◧ 收合左右面板') + chip('data-vw', 'lbl', !!S.lblOff, '🏷 隱藏按鈕文字') + '</div>'   /* ★ v1.627.0 比照美術設計師 */
      + '<div class="r" style="font-weight:700;opacity:.75">兩指轉動可以旋轉畫布;四指點一下 = 全螢幕;電腦 Shift+滾輪旋轉、Tab 全螢幕</div>'; }
    popShow('view', html(), function(m){ rotPopBind(m, html); }); }
  /* ★ v1.3.1 旋轉畫布:目前角度 + 逆/順時針 45°/90°/180° + 復原原本角度(只轉畫面,作品不會變)
     ★ v1.3.7(2026-12-02 11:32・老師「美術設計師和自由創作都新增畫布旋轉功能,也可以輸入角度」)— 抽成 rotSec(),
     👁 檢視和新的上方 🔄 鈕(rotPop)共用;加「輸入角度」框(正數 = 順時針、負數 = 逆時針,-180~180,按 Enter 或「轉過去」) */
  function rotSec(){ return '<div class="r" style="margin-top:1vmin">🔄 ' + T({ c: '旋轉畫布(只轉畫面,作品不會變)', p: '旋轉畫布(僅檢視,不影響作品)' }) + '</div>'
      + '<span class="rdeg" id="art-cv-rdeg">' + T({ c: '目前角度:', p: '目前角度:' }) + degTxt(S.view.r) + '</span>'
      + '<div class="rin">' + T({ c: '輸入角度', p: '指定角度' }) + ' <input type="number" id="art-cv-rin" min="-180" max="180" step="1" inputmode="numeric" value="' + degOf(S.view.r) + '">° ' + chip('data-vw', 'rin', false, '轉過去') + '</div>'
      + '<div class="rtip">' + T({ c: '正數 = 順時針,負數 = 逆時針(例:30、-45)', p: '正值順時針、負值逆時針(-180~180)' }) + '</div>'
      + '<div class="rgrid">' + chip('data-vw', 'r-45', false, '↺ 逆 45°') + chip('data-vw', 'r-90', false, '↺ 逆 90°') + chip('data-vw', 'r-180', false, '↺ 逆 180°')
      + chip('data-vw', 'r45', false, '↻ 順 45°') + chip('data-vw', 'r90', false, '↻ 順 90°') + chip('data-vw', 'r180', false, '↻ 順 180°')
      + chip('data-vw', 'rot0', false, '⟲ 復原原本角度(0°)').replace('class="mini"', 'class="mini rz"') + '</div>'; }
  function rotPop(){
    function html(){ return '<h4>🔄 旋轉畫布<button class="mini cvx" data-popx="1" title="關閉">✖</button></h4>' + rotSec() + '<div class="r" style="font-weight:700;opacity:.75">' + T({ c: '也可以兩指轉動畫布;電腦 Shift+滾輪', p: '亦可兩指旋轉;電腦 Shift+滾輪' }) + '</div>'; }
    popShow('rot', html(), function(m){ rotPopBind(m, html); }); }
  /* 輸入框:轉到指定角度(走最短方向) */
  function rotInGo(){ var el = $('art-cv-rin'), d, r0, dr; if(!el) return; d = parseFloat(String(el.value).replace(/[^\d.\-]/g, '')); if(!isFinite(d)){ el.value = degOf(S.view.r); return; }
    d = clamp(Math.round(d), -360, 360); r0 = S.view.r || 0; dr = (d * Math.PI / 180 - r0) % (Math.PI * 2); if(dr > Math.PI) dr -= Math.PI * 2; if(dr < -Math.PI) dr += Math.PI * 2;
    viewRotTo(r0 + dr); try{ el.blur(); }catch(x){} }
  function rotPopBind(m, html){
    m.onclick = function(e){ var t = upFind(e.target, 'data-vw'), a; if(!t) return; e.stopPropagation(); sfx('sfx-tap', 0.2); a = t.getAttribute('data-vw');
      if(a === 'rin'){ rotInGo(); return; }
      if(a === 'iref'){ irefImport(); return; } if(a === 'irefv' && S.iref){ S.iref.on = !S.iref.on; req(); } if(a === 'irefx' && S.iref){ S.iref = null; if(PK && PK.lref) PK.lref.del(irefKey()); req(); toast('🗑 參考圖拿掉了'); }
      if(a === 'flip') viewFlip(); else if(a === 'gray') grayToggle(); else if(a === 'ref') refToggle(); else if(a === 'rot0') viewRotTo(0); else if(/^r-?\d+$/.test(a)) viewRotTo((S.view.r || 0) + (+a.slice(1)) * Math.PI / 180); else if(a === 'ui') uiToggle(); else if(a === 'pnl') pnlToggle(); else if(a === 'lbl') lblToggle();
      if(S.pop === m) m.innerHTML = html(); };
    m.onkeydown = function(e){ if(e.target && e.target.id === 'art-cv-rin' && (e.key === 'Enter' || e.keyCode === 13)){ e.preventDefault(); rotInGo(); } };
    m.onchange = function(e){ if(e.target && e.target.id === 'art-cv-rin') rotInGo(); };
    m.oninput = function(e){ if(e.target && e.target.getAttribute('data-irefa') && S.iref){ S.iref.a = clamp(+e.target.value || 35, 10, 90); if(e.target.nextSibling) e.target.nextSibling.textContent = S.iref.a + '%'; req(); } }; }
  /* ══ ★ v1.627.0(2026-12-10・老師「參考圖新增『匯入』…存檔時一律不包含參考圖」)匯入參考圖(👁 檢視 → 📂 匯入參考圖)══
     S.iref = { c: 跟畫布一樣大的畫布(圖片置中縮放 90%), a: 濃淡 %, on, n: 檔名, b: 圖片 blob }:只在畫面上半透明蓋著畫(跟參考示範一樣),
     不進圖層、不進合成圖(flatten/縮圖/交件/存檔/草稿/雲端);圖片只存這台裝置 IndexedDB(MGPK.lref),key = 這件作品(irefKey)。 */
  function irefOk(){ return !!(PK && PK.lref && PK.lrefPick && window.indexedDB && window.URL); }
  function irefKey(){ return 'art|' + (A.uid || 'guest') + '|' + (opt.task ? 'task_' + dId : (opt.workId || 'sdraft')); }
  function irefSet(b, n, on){ var u = URL.createObjectURL(b), im = new Image(); im.onload = function(){ if(S.closed){ URL.revokeObjectURL(u); return; } var k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), q0 = document.createElement('canvas'), R0 = S.iref; q0.width = Math.max(1, Math.round(im.naturalWidth * k)); q0.height = Math.max(1, Math.round(im.naturalHeight * k)); q0.getContext('2d').drawImage(im, 0, 0, q0.width, q0.height); URL.revokeObjectURL(u);
      S.iref = { c: mkC(), im: q0, zm: (R0 && R0.zm) || 100, a: (R0 && R0.a) || 35, on: on !== false, n: n, b: b }; irefDraw(); req(); refInline(); paintLayers(); if(S.popId === 'view') { popClose(); viewPop(); } }; im.src = u; }
  function irefImport(){ if(!irefOk()) return; PK.lrefPick(function(b, n){ PK.lrefWarn(toast, function(){ if(S.closed) return; irefSet(b, n, true); PK.lref.put(irefKey(), b, n); toast(T({ c: '📂 參考圖放好了!它只存在這台裝置,存檔不會帶走', p: '📂 已匯入參考圖(僅存於本裝置,不納入存檔)' })); }); }, function(){ toast('這個檔案打不開,換一張圖片試試'); }); }
  /* ★ v1.3.1 旋轉角度工具:正 = 順時針(螢幕 y 軸朝下);顯示時整理成 -180°~180° */
  function degOf(r){ var d = Math.round((r || 0) * 180 / Math.PI); d = ((d % 360) + 360) % 360; if(d > 180) d -= 360; return d; }
  function degTxt(r){ var d = degOf(r); return d === 0 ? '0°(原本角度)' : d === 180 ? '180°(上下顛倒)' : d > 0 ? '順時針 ' + d + '°' : '逆時針 ' + (-d) + '°'; }
  /* 以畫面中心為軸轉到 r1(弧度),0.22 秒滑順轉過去;結束後把角度收回 -π~π,接近 45° 倍數的小誤差吸正 */
  function viewRotTo(r1){ var rs = stage.getBoundingClientRect(), wp = toWorld(rs.left + rs.width / 2, rs.top + rs.height / 2), from = S.view.r || 0, t0 = now(), q45 = Math.PI / 4, sn = Math.round(r1 / q45) * q45;
    if(Math.abs(r1 - sn) < 0.002) r1 = sn;
    if(S.rotAnim) cancelAnimationFrame(S.rotAnim);
    function fin(){ var r = r1 % (Math.PI * 2); if(r > Math.PI) r -= Math.PI * 2; if(r <= -Math.PI) r += Math.PI * 2; if(Math.abs(r) < 1e-9) r = 0; return r; }
    function step(){ if(S.closed) return; var k = Math.min(1, (now() - t0) / 220), ez = 1 - Math.pow(1 - k, 3);
      S.view.r = k < 1 ? from + (r1 - from) * ez : fin(); anchor(wp, rs.width / 2, rs.height / 2); req();
      if(k < 1) S.rotAnim = requestAnimationFrame(step); else { S.rotAnim = 0; var el = $('art-cv-rdeg'); if(el) el.textContent = '目前角度:' + degTxt(S.view.r); rinSync(); } }
    step(); }
  /* 左上角角度標籤:每幀呼叫,只有角度變了才動 DOM */
  function rotBadge(){ var b = $('art-cv-rotb'), d = degOf(S.view.r), t; if(!b || S.rbD === d) return; S.rbD = d;
    var ra = $('art-cv-ra'); if(ra && document.activeElement !== ra) ra.value = d;
    b.style.display = d === 0 || DK ? 'none' : 'flex'; t = $('art-cv-rotbt'); if(t) t.textContent = '🔄 ' + degTxt(S.view.r);
    var el = $('art-cv-rdeg'); if(el && !S.rotAnim){ el.textContent = '目前角度:' + degTxt(S.view.r); rinSync(); } }
  /* ★ v1.3.7 角度輸入框跟著目前角度(正在打字時不改) */
  function rinSync(){ var ri = $('art-cv-rin'); if(ri && document.activeElement !== ri) ri.value = degOf(S.view.r); }
  function viewFlip(){ var r0 = stage.getBoundingClientRect(), wp = toWorld(r0.left + r0.width / 2, r0.top + r0.height / 2); S.view.fx = S.view.fx < 0 ? 1 : -1; anchor(wp, r0.width / 2, r0.height / 2); req(); toast(S.view.fx < 0 ? T({ c: '↔ 畫面翻過來看了(作品沒變),再按一次翻回來', p: '↔ 已翻轉檢視(不影響作品)' }) : '↔ 翻回來了'); }
  function grayToggle(){ S.gview = !S.gview; dc.style.filter = S.gview ? 'grayscale(1)' : ''; toast(S.gview ? T({ c: '🌗 黑白檢視:看看明暗夠不夠(作品沒變)', p: '🌗 灰階檢視中(不影響作品)' }) : '🌈 恢復彩色'); }
  function uiToggle(){ S.ui = !S.ui; var a = ['art-cv-left', 'art-cv-right'], i, tp = wrap.querySelector('.cvtop'), b = $('art-cv-uib'); for(i = 0; i < a.length; i++){ if($(a[i])) $(a[i]).style.display = (S.ui && !S.pnlOff) ? '' : 'none'; } wrap.classList.toggle('hidel', !S.ui || !!S.pnlOff); wrap.classList.toggle('uioff', !S.ui);   /* ★ v1.627.0 收合面板時顯示介面也不打開左右面板;左欄有 display:grid!important,要靠 class 才藏得起來(以前四指隱藏介面左欄其實沒藏) */ if(tp) tp.style.display = S.ui ? '' : 'none';
    if(!S.ui && !b){ b = document.createElement('button'); b.id = 'art-cv-uib'; b.className = 'abtn'; b.textContent = '🙈 顯示介面'; b.style.cssText = 'position:absolute;left:1vmin;top:1vmin;z-index:32;opacity:.85';   /* ★ v1.626.0 跟美術設計師一樣固定在左上角 */ b.onclick = function(ev){ ev.stopPropagation(); uiToggle(); }; b.addEventListener('pointerdown', function(ev){ ev.stopPropagation(); }); stage.appendChild(b); }
    if(S.ui && b && b.parentNode) b.parentNode.removeChild(b);
    popClose(); var r0 = stage.getBoundingClientRect(), wp = toWorld(r0.left + r0.width / 2, r0.top + r0.height / 2);
    setTimeout(function(){ if(S.closed) return; resize(); var r1 = stage.getBoundingClientRect(); anchor(wp, r1.width / 2, r1.height / 2); req(); }, 30); }
  /* ★ v1.627.0(老師「美術設計師所有功能都要同步做到自由創作」)◧ 收合左右面板(畫布變大,上方列留著)、🏷 隱藏按鈕文字(只留圖示);存這台裝置 */
  function pnlToggle(){ S.pnlOff = !S.pnlOff; try{ lsSet('art_cv_pnl', S.pnlOff ? '1' : '0'); }catch(e){} pnlApply(); popClose(); }
  function pnlApply(){ var a = ['art-cv-left', 'art-cv-right'], i; for(i = 0; i < a.length; i++){ if($(a[i]) && S.ui) $(a[i]).style.display = S.pnlOff ? 'none' : ''; } wrap.classList.toggle('hidel', !S.ui || !!S.pnlOff);
    setTimeout(function(){ if(S.closed) return; resize(); requestAnimationFrame(function(){ if(S.closed) return; resize(); fit(); }); }, 30); }   /* 面板收合/打開後畫布重新放滿置中 */
  function lblToggle(){ S.lblOff = !S.lblOff; try{ lsSet('art_cv_lbl', S.lblOff ? '1' : '0'); }catch(e){} wrap.classList.toggle('nolbl', !!S.lblOff); popClose(); }
  /* ★ v1.627.0 🔍 顯示比例條(比照美術設計師):畫布上方中間;100% = 剛好放滿畫面,25%~400%;↺ 回到 100%;捏合/滾輪縮放時數字跟著變 */
  /* ★ 12-21 老師「創藝工坊創作時的放大提高至 1000%」:上限 400% → 1000%(拉條、兩指捏合、滑鼠滾輪同一上限,都以剛好放滿畫面=100% 計);拉條改對數刻度,100% 附近一樣好調 */
  var ZB_MIN = 25, ZB_MAX = 1000;
  function zbPct(v){ var p = ZB_MIN * Math.pow(ZB_MAX / ZB_MIN, clamp(+v || 0, 0, 1000) / 1000); p = p < 100 ? Math.round(p) : Math.round(p / 5) * 5; return Math.abs(p - 100) <= 4 ? 100 : p; }
  function zbVal(p){ return Math.round(1000 * Math.log(clamp(p, ZB_MIN, ZB_MAX) / ZB_MIN) / Math.log(ZB_MAX / ZB_MIN)); }
  function fitS(){ var r = stage.getBoundingClientRect(); return Math.min(r.width / W, r.height / H) * 0.94 || 1; }
  function zbSet(pct){ var r = stage.getBoundingClientRect(), wp = toWorld(r.left + r.width / 2, r.top + r.height / 2); S.view.s = fitS() * clamp(pct, ZB_MIN, ZB_MAX) / 100; anchor(wp, r.width / 2, r.height / 2); req(); }
  function zbSync(){ var z = $('art-cv-zb'); if(!z || S.zbDrag) return; var p = Math.round(S.view.s / fitS() * 100), ip = z.querySelector('input'), b = z.querySelector('b'); if(z._p === p) return; z._p = p; if(ip) ip.value = zbVal(p); if(b) b.textContent = p + '%'; }
  /* 🖼 參考小視窗:可以拖曳,隨時看到整張畫 */
  function refToggle(){ S.refw = !S.refw; var w0 = $('art-cv-refw');
    if(!S.refw){ if(w0 && w0.parentNode) w0.parentNode.removeChild(w0); return; }
    if(!w0){ w0 = document.createElement('div'); w0.id = 'art-cv-refw'; w0.style.cssText = 'position:absolute;left:1vmin;bottom:1vmin;z-index:30;background:#fff9ef;border:.4vmin solid #3a2f45;border-radius:1.4vmin;padding:.5vmin;box-shadow:0 .6vmin 1.6vmin rgba(0,0,0,.35);touch-action:none;cursor:move';
      w0.innerHTML = '<div style="font:900 clamp(10px,1.6vmin,14px) sans-serif;margin-bottom:.3vmin">🖼 整張畫(拖我移動)</div><canvas id="art-cv-refc" style="display:block;width:24vmin;background:#fff"></canvas>';
      stage.appendChild(w0); var rc = $('art-cv-refc'); rc.width = 240; rc.height = Math.round(240 * H / W);
      w0.addEventListener('pointerdown', function(e){ e.stopPropagation(); var r0 = w0.getBoundingClientRect(), rs = stage.getBoundingClientRect(), ox = e.clientX - r0.left, oy = e.clientY - r0.top; try{ w0.setPointerCapture(e.pointerId); }catch(_){}
        w0.onpointermove = function(ev){ w0.style.left = clamp(ev.clientX - rs.left - ox, 0, rs.width - 40) + 'px'; w0.style.top = clamp(ev.clientY - rs.top - oy, 0, rs.height - 40) + 'px'; w0.style.bottom = 'auto'; };
        w0.onpointerup = w0.onpointercancel = function(){ w0.onpointermove = null; }; }); }
    refPaint(); }
  var refT = 0, refAt = 0; function refSoon(){ if(refT) return; refT = setTimeout(function(){ refT = 0; refPaint(); }, Math.max(60, 350 - (now() - refAt))); }
  function refPaint(){ refAt = now(); var rc = $('art-cv-refc'); if(!rc || S.closed) return; var c = S.refC || (S.refC = mkC()); composeAll(c); var x = rc.getContext('2d'); x.clearRect(0, 0, rc.width, rc.height); x.drawImage(c, 0, 0, rc.width, rc.height); }
  /* ══ ★ v1.3.0 🎛 調整(老師選乙第 12 項):色相/彩度/明度/模糊,作用在目前圖層(有選取就只改選取裡面);✅ 套用 = 一步復原 ══ */
  function adjOpen(){
    if(S.float){ toast('先按 ✅ 確認或 ✖ 取消'); return; } if(S.adj){ adjEnd(false); return; }
    var L = S.layers[S.li], o = { h: 0, s: 0, v: 0, b: 0 }, orig, mk = null, bar, pend = 0;
    if(!L || !L.vis){ toast('這個圖層隱藏中,先打開眼睛 👁'); return; }
    try{ orig = L.c.getContext('2d').getImageData(0, 0, W, H); }catch(e){ return; }
    if(S.sel){ try{ mk = S.sel.getContext('2d').getImageData(0, 0, W, H).data; }catch(e2){ mk = null; } }
    popClose();
    bar = floatBar(false);
    bar.el.innerHTML = '<span>🎛 調整「' + esc(L.n) + '」</span>'
      + '<label>色相 <input type="range" min="-180" max="180" value="0" data-aj="h" style="width:min(16vmin,22vw)"></label><label>彩度 <input type="range" min="-100" max="100" value="0" data-aj="s" style="width:min(14vmin,20vw)"></label>'
      + '<label>明度 <input type="range" min="-100" max="100" value="0" data-aj="v" style="width:min(14vmin,20vw)"></label><label>模糊 <input type="range" min="0" max="30" value="0" data-aj="b" style="width:min(12vmin,18vw)"></label>'
      + '<button class="q" data-lmh="adj" style="' + PKB + ';border-radius:50%;background:#9fd3ff">?</button><button data-ajx="no" style="' + PKB + ';background:#ffd0d0">取消</button><button data-ajx="ok" style="' + PKB + ';background:#7be07b">✅ 套用</button>';
    /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:調整的模糊不卡 — apply(fast):拖滑桿時(fast = true)模糊用縮小版快速預覽 PK.blurPreview;
       放開滑桿(onchange)/按 ✅ 套用前(S.adj.fin)用精確的 PK.blurData 再算一次 ⇒ 存進圖層的一定是精確版(ex = 目前畫面是不是精確版) */
    function apply(fast){ pend = 0; if(!S.adj) return; var dst = L.c.getContext('2d').createImageData(W, H); PK.adjustData(orig, dst, o, mk); if(o.b > 0){ if(fast && PK.blurPreview) PK.blurPreview(dst, o.b, mk); else PK.blurData(dst, o.b, mk); } L.c.getContext('2d').putImageData(dst, 0, 0); S.adj.ex = !fast || !(o.b > 0); req(); }
    bar.el.oninput = function(e){ var k2 = e.target.getAttribute('data-aj'); if(!k2) return; o[k2] = +e.target.value; if(!pend) pend = requestAnimationFrame(function(){ apply(true); }); };
    bar.el.onchange = function(e){ var k2 = e.target.getAttribute('data-aj'); if(!k2) return; o[k2] = +e.target.value; if(pend){ cancelAnimationFrame(pend); pend = 0; } apply(false); };   /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:放開滑桿 = 精確版 */
    bar.el.onclick = function(e){ var t = upFind(e.target, 'data-ajx'); if(!t) return; e.stopPropagation(); adjEnd(t.getAttribute('data-ajx') === 'ok'); };
    S.adj = { L: L, orig: orig, o: o, bar: bar, ex: true, fin: function(){ if(pend){ cancelAnimationFrame(pend); pend = 0; } if(S.adj && !S.adj.ex) apply(false); } };   /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:fin = 套用前補算精確版 */
  }
  function adjEnd(ok){ var a = S.adj, c; if(!a) return; if(ok && a.fin) a.fin();   /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:確認套用前,畫面若還是快速預覽版 ⇒ 先用精確模糊重算 */
    S.adj = null; a.bar.close(); if(PK && PK.blurFree) PK.blurFree();   /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:離開調整把模糊緩衝區還給系統 */
    var ch = a.o.h || a.o.s || a.o.v || a.o.b;
    if(!ok || !ch){ a.L.c.getContext('2d').putImageData(a.orig, 0, 0); req(); return; }
    c = mkC(); c.getContext('2d').putImageData(a.orig, 0, 0); cntOp(opPush({ t: 'px', L: a.L, x: 0, y: 0, c: c })); S.used.adjust = 1; S.dirty++; sfx('sfx-gentle', 0.4); req(); paintLayersSoon(); draftSoon(); toast('🎛 調整好了(可以按 ↶ 復原)'); }
  function layerRename(i){
    var L = S.layers[i]; if(!L) return;
    modal('<h3>✏️ 圖層名稱</h3><p style="margin:.4vmin 0;color:#6b6178">最多 12 個字,例如「線稿」「上色」「背景」</p><input type="text" id="art-lrn" maxlength="12" value="' + esc(L.n) + '" style="font:inherit;font-size:2.6vmin;width:100%;box-sizing:border-box;padding:1vmin;border:.35vmin solid #3a2f45;border-radius:1vmin">',
      [{ t: '取消', cls: 'ghost' }, { t: '✅ 改好了', cb: function(){ } }],
      { onOpen: function(m){ var ok = m.querySelectorAll('.btns button')[1], inp = m.querySelector('#art-lrn');
        function save(){ var v = String(inp.value || '').replace(/\s+/g, ' ').replace(/^ | $/g, '').slice(0, 12); if(v){ L.n = v; S.dirty++; draftSoon(); } paintLayers(); xbarSync(); }
        ok.onclick = function(ev){ ev.stopPropagation(); save(); modalClose(); modalNext(); };
        inp.onkeydown = function(ev){ if(ev.keyCode === 13){ ev.preventDefault(); save(); modalClose(); modalNext(); } };
        setTimeout(function(){ try{ inp.focus(); inp.select(); }catch(_){} }, 80); } });
  }
  var plT = 0; function paintLayersSoon(){ clearTimeout(plT); plT = setTimeout(paintLayers, 400); }
  /* 草稿自動存(IndexedDB,鍵帶 uid;畫到一半被閒置登出也不會讓下一位看到) */
  var dId = opt.draftId || opt.task, dT = 0, draftKey = opt.task ? (A.uid + '|draft_' + dId) : (opt.workId ? (A.uid + '|' + opt.workId) : '');
  /* ★ v1.1.0 第 3 項:草稿除了存這台(IndexedDB),登入時也每 20 秒備份到雲端 Storage */
  /* ★ v1.1.3(檢查報告第 13 項):畫室自由創作也自動存草稿(鍵 uid|sdraft,只存這台,不進作品清單);按 💾 儲存或確定離開才清掉 */
  var sKey = (!opt.task && A.uid) ? (A.uid + '|sdraft') : '';
  if(opt.draft && !opt.task && !opt.workId) opt.workId = 'w' + now().toString(36);   /* ★ v1.620.0 草稿:新畫布一打開就有作品編號 */
  /* ★ v1.4.53(2026-12-28・老師「不可以讓豐富度較少的覆蓋較高的(可以參考步數)」)作品記筆畫數 ops = 打開時原有的 + 這次畫的(復原會扣);
     打開的是沒有記步數的舊作品 ⇒ 加記 ops0(步數不完整,比豐富度時改比檔案大小)。 */
  function opsRec(r){ r.ops = Math.max(0, (opt.ops | 0) + (S.strokes | 0)); if(opt.ops0) r.ops0 = 1; return r; }
  function dRec(u){ if(!S.dTh || now() - (S.dThAt || 0) > 30000){ try{ S.dTh = flatten(320).toDataURL('image/jpeg', 0.8); S.dThAt = now(); }catch(e){} }
    return opsRec({ uid: A.uid, id: opt.workId, t: now(), stamp: fmtStamp(), title: '', ratio: ratio, thumb: S.dTh || '', lnames: lnames(), lprops: lprops(), layers: u }); }
  function dWorkNow(){ if(!S.dirty || !opt.workId || !A.uid) return; if(S.float) floatCommit(); if(S.adj) try{ adjEnd(true); }catch(eA){} S.dseq = (S.dseq | 0) + 1; S.dThAt = 0;
    try{ var r = dRec(S.layers.map(function(l){ return l.c.toDataURL('image/png'); })); idbPut(A.uid + '|' + opt.workId, r); clearTimeout(cdT[r.id]); delete cdR[r.id]; if(!(A.staleBase && A.staleBase[r.id])) cloudWorkPut(r, true); S.dSaved = 1; }catch(e){} }   /* ★ v1.625.0 打開時沒確認到雲端的草稿,只存這台不蓋雲端(同 cloudDraftSoon) */
  function dWorkSoon(){ clearTimeout(dT); dT = setTimeout(function(){ if(S.closed || !opt.draft) return; if(S.float || S.stroke || S.adj){ dWorkSoon(); return; } if(!S.dirty || !opt.workId) return;
    var seq = ++S.dseq; layersAsync(function(u){ if(seq !== S.dseq || !opt.draft) return; var r = dRec(u); try{ idbPut(A.uid + '|' + opt.workId, r); }catch(e){} cloudDraftSoon(r); S.dSaved = 1; }); }, 2500); }
  function sDraftNow(){ if(opt.draft){ dWorkNow(); return; } if(!sKey || !S.dirty) return; if(S.float) floatCommit(); S.dseq = (S.dseq | 0) + 1; try{ var sr = { uid: A.uid, id: 'sdraft', t: now(), stamp: fmtStamp(), ratio: ratio, title: opt.title || '', workId: opt.workId || '', lnames: lnames(), lprops: lprops(),layers: S.layers.map(function(l){ return l.c.toDataURL('image/png'); }) }; opsRec(sr); idbPut(sKey, sr); clearTimeout(cdT.sdraft); delete cdR.sdraft; cloudWorkPut(sr, true); }catch(e){} }   /* ★ v1.4.4 切走/關畫布 ⇒ 立刻上雲 */
  /* ★ v1.3.0 流暢度:自動存草稿改成「背景轉圖」(toBlob,不卡畫面);正在畫的時候先不存,畫完再存。
     S.dseq = 第幾次存;比較晚開始的(或關畫布時同步存的)才算數 ⇒ 背景慢慢轉好的舊圖不會蓋掉新的。 */
  S.dseq = 0;
  function layersAsync(cb){ var n = S.layers.length, out = [], left = n, i; if(!n){ cb(out); return; }
    function one(ix, c){ function fin(u){ out[ix] = u; left--; if(!left) cb(out); }
      if(c.toBlob && window.FileReader){ try{ c.toBlob(function(b){ if(!b){ fin(c.toDataURL('image/png')); return; } var fr = new FileReader(); fr.onload = function(){ fin(String(fr.result)); }; fr.onerror = function(){ fin(c.toDataURL('image/png')); }; fr.readAsDataURL(b); }, 'image/png'); return; }catch(e){} }
      fin(c.toDataURL('image/png')); }
    for(i = 0; i < n; i++) one(i, S.layers[i].c); }
  function sDraftSoon(){ if(opt.draft){ dWorkSoon(); return; } clearTimeout(dT); dT = setTimeout(function(){ if(S.closed) return; if(S.float || S.stroke || S.adj){ sDraftSoon(); return; } if(!sKey || !S.dirty) return;
    var seq = ++S.dseq, meta = { uid: A.uid, id: 'sdraft', t: now(), stamp: fmtStamp(), ratio: ratio, title: opt.title || '', workId: opt.workId || '', lnames: lnames(), lprops: lprops() };
    layersAsync(function(u){ if(seq !== S.dseq) return; meta.layers = u; opsRec(meta); try{ idbPut(sKey, meta); }catch(e){} cloudDraftSoon(meta); }); }, 2500); }   /* ★ v1.4.4 還沒儲存的畫也上雲(20 秒合併一次) */   /* 剪下/變形中先不存(那一塊還浮在上面),完成後再存 */
  /* ★ v1.4.10(2026-12-07・老師「創藝工坊全修」)第 5 項:關卡/比賽畫布(draft_…)切背景、按 ✖ 關畫布時也立刻存草稿並送雲端
     (原本 onHide 只管自由創作 sdraft,✖ 又把 2.5 秒的存檔計時取消 ⇒ 最後幾筆不見)。S.noDraft = 已過關/已交件,不再存回來。 */
  var cvUid = A.uid;
  function draftNow(){ if(!opt.task || !draftKey || S.noDraft || !S.dirty) return; if(S.float) floatCommit(); S.dseq = (S.dseq | 0) + 1;
    try{ var dr = { uid: cvUid, id: 'draft_' + dId, t: now(), stamp: fmtStamp(), ratio: ratio, lnames: lnames(), lprops: lprops(), tln: JSON.parse(JSON.stringify(S.tlN)), layers: S.layers.map(function(l){ return l.c.toDataURL('image/png'); }) };
      idbPut(draftKey, dr); clearTimeout(cdT[dr.id]); delete cdR[dr.id]; if(A.uid === cvUid) cloudWorkPut(dr, true); }catch(e){} }
  function onHide(){ if(document.hidden && !S.closed){ onBlur(); if(sKey){ clearTimeout(dT); sDraftNow(); } else if(opt.task && draftKey){ clearTimeout(dT); draftNow(); } } }   /* 切背景/睡眠前先存 */
  document.addEventListener('visibilitychange', onHide);
  function draftSoon(){ if(sKey){ sDraftSoon(); return; } if(!opt.task || !draftKey) return; clearTimeout(dT); dT = setTimeout(function(){ if(S.closed) return; if(S.float || S.stroke || S.adj){ draftSoon(); return; } var seq = ++S.dseq, rec = { uid: A.uid, id: 'draft_' + dId, t: now(), stamp: fmtStamp(), ratio: ratio, lnames: lnames(), lprops: lprops(), tln: JSON.parse(JSON.stringify(S.tlN)) };
    layersAsync(function(u){ if(seq !== S.dseq || S.noDraft) return; rec.layers = u; idbPut(draftKey, rec); cloudDraftSoon(rec); }); }, 2500); }   /* ★ v1.3.0 背景轉圖;★ v1.4.10 已過關/交件(noDraft)⇒ 背景轉好的也不存回來 */
  /* 貼紙列 */
  function paintStk(){ var el = $('art-cv-stk'), a = stickersOwned(), h = '', i; if(!el) return; if(a.indexOf(S.sticker) < 0) S.sticker = a[0] || '⭐';
    for(i = 0; i < a.length; i++) h += '<span class="stk' + (a[i] === S.sticker ? ' on' : '') + '" data-stk="' + a[i] + '">' + a[i] + '</span>'; el.innerHTML = h; }
  /* ⏱ 比賽倒數(伺服器時間);剩 1 分鐘變紅,時間到自動交件 */
  var tmr = 0;
  if(opt.endMs){ tmr = setInterval(function(){ var el = $('art-cv-timer'), ms = opt.endMs - srvNow(), s; if(S.closed){ clearInterval(tmr); return; } if(!el) return;
    s = Math.max(0, Math.ceil(ms / 1000)); el.textContent = '⏱ ' + (s >= 3600 ? Math.floor(s / 86400) + ' 天 ' + Math.floor((s % 86400) / 3600) + ' 時' : Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2));
    el.className = 'cvtimer' + (ms < 60000 ? ' red' : '');
    if(ms > 0 && ms <= 10000 && s !== S.lastTick){ S.lastTick = s; sfx('sfx-sel', 0.35); }   /* ★ v1.1.1 最後 10 秒每秒提醒一聲 */
    if(ms <= 0 && !S.autoSent){ S.autoSent = true; clearInterval(tmr); if(S.adj) adjEnd(true); if(S.float) floatCommit(); if(S.strokes > 0 && opt.onSubmit){ sfx('sfx2-a_timeup', 0.5); /* ★ sfx2 (2026-12-10)時間到改播 a_timeup(原「叮」sfx-confirm) */ toast('⏰ 時間到,自動交件!'); opt.onSubmit(analyzeImg(), cvObj, true); } else { toast('⏰ 時間到了'); close(); } } }, 500); }

  wrap.addEventListener('click', function(e){
    var t = upFind(e.target, 'data-c') || upFind(e.target, 'data-tool') || upFind(e.target, 'data-sw') || upFind(e.target, 'data-vis') || upFind(e.target, 'data-ren') || upFind(e.target, 'data-lmh') || upFind(e.target, 'data-lmpop') || upFind(e.target, 'data-lmr') || upFind(e.target, 'data-lmk') || upFind(e.target, 'data-lmc') || upFind(e.target, 'data-li') || upFind(e.target, 'data-stk'), a;
    if((a = upFind(e.target, 'data-tb'))){ sfx('sfx-tap', 0.2); tabSet(a.getAttribute('data-tb')); return; }   /* ★ v1.4.48 */
    if((a = upFind(e.target, 'data-pmode'))){ if((a.getAttribute('data-pmode') === 'pixel') !== !!S.px.on) pxToggle(); return; }
    if((a = upFind(e.target, 'data-irl'))){ sfx('sfx-tap', 0.2); a = a.getAttribute('data-irl'); if(a === 'm'){ S.lmenu = S.lmenu === '_iref' ? 0 : '_iref'; paintLayers(); }
      else if(a === 'z' || a === 'a'){ (function(k9){ PK.opPop({ label: k9 === 'z' ? '🔍 參考圖大小' : '🔅 參考圖透明度', min: k9 === 'z' ? 30 : 10, max: k9 === 'z' ? 250 : 100, find: function(){ return wrap.querySelector('input[data-irr="' + k9 + '"]'); } }); })(a); }
      else if(a === 'r'){ irefSetK('z', 100); refInline(); paintLayers(); } else irefDo(a); return; }
    if((a = upFind(e.target, 'data-lmdup')) || (a = upFind(e.target, 'data-lmdn'))){ S.li = +(a.getAttribute('data-lmdup') || a.getAttribute('data-lmdn')); S.lmenu = 0; if(a.getAttribute('data-lmdup') != null) layerDup(); else layerMerge(); paintLayers(); return; }
    a = null;
    if(!t) return;
    if(t.getAttribute('data-ren') != null){ layerRename(+t.getAttribute('data-ren')); return; }
    if(t.getAttribute('data-lmpop') != null){ var pi = t.getAttribute('data-lmpop'); sfx('sfx-tap', 0.2); if(PK && PK.opPop) PK.opPop({ label: '🔅 圖層透明度', min: 10, max: 100, find: function(){ return wrap.querySelector('input[data-lmo="' + pi + '"]'); } }); return; }   /* ★ v1.3.4 放大透明度調節條 */
    if(PK && (a = upFind(e.target, 'data-lmh'))){ sfx('sfx-tap', 0.2); modal(PK.helpHtml(a.getAttribute('data-lmh'), A.style)); return; }   /* ★ v1.2.0 ⋯ 選單的 ? 說明 */
    if(PK && (a = upFind(e.target, 'data-lm'))){ var mL = S.layers[+a.getAttribute('data-lm')]; if(mL){ S.lmenu = S.lmenu === mL.id ? 0 : mL.id; sfx('sfx-tap', 0.2); paintLayers(); } return; }
    if(PK && (a = upFind(e.target, 'data-lmr'))){ var rL = S.layers[+a.getAttribute('data-lmr')], on = rL && !rL.ref, j3; if(!rL) return; for(j3 = 0; j3 < S.layers.length; j3++) S.layers[j3].ref = false; rL.ref = on; S.dirty++; paintLayers(); draftSoon(); toast(on ? T({ c: '🎯「' + rL.n + '」變成參照了:油漆桶只看這層的線條,顏色塗在你選的圖層', p: '🎯 已設為參照圖層' }) : '🎯 取消參照'); return; }
    if(PK && (a = upFind(e.target, 'data-lmc'))){ var cL = S.layers[+a.getAttribute('data-lmc')]; if(!cL) return; opPush({ t: 'prop', L: cL, from: { clip: !!cL.clip }, to: { clip: !cL.clip } }); cL.clip = !cL.clip; S.dirty++; cacheDirty(); req(); paintLayers(); draftSoon();
      toast(cL.clip ? T({ c: '✂️「' + cL.n + '」只會顯示在下面那一層有畫的地方', p: '✂️ 已開啟剪切遮罩' }) : '✂️ 取消剪切遮罩'); return; }
    if(PK && (a = upFind(e.target, 'data-lmk'))){ var kL = S.layers[+a.getAttribute('data-lmk')]; if(!kL) return; kL.lk = !kL.lk; S.dirty++; paintLayers(); draftSoon(); toast(kL.lk ? T({ c: '🔒「' + kL.n + '」阿爾法鎖定:只能畫在已經有顏色的地方', p: '🔒 已開啟阿爾法鎖定' }) : '🔓 解除阿爾法鎖定'); return; }
    a = null;
    if(S.float && t.getAttribute('data-li') != null && t.getAttribute('data-vis') == null){ var tli = +t.getAttribute('data-li'); if(S.layers[tli]){ S.float.tgt = S.layers[tli]; xbarSync(); paintLayers(); sfx('sfx-tap', 0.15); toast('📚 完成後會放到「' + S.layers[tli].n + '」'); } return; }   /* ★ v1.2.0 剪下/變形中點圖層 = 選要放到哪一層 */
    if(S.float && /^(ladd|lup|ldn|ldel|done|save)$/.test(t.getAttribute('data-c') || '')){ if(/^(done|save)$/.test(t.getAttribute('data-c'))) floatCommit(); else { toast('先按 ✅ 確認或 ✖ 取消'); return; } }
    if(t.getAttribute('data-tool')){ a = t.getAttribute('data-tool'); sfxNone(); /* ★ sfx2 (2026-12-10)換筆刷/工具/吸管不出聲(原 sfx-sel) */ if(a === 'eyedrop'){ S.eyedrop = !S.eyedrop; paintTools(); } else setTool(a); return; }
    if(t.getAttribute('data-stk')){ S.sticker = t.getAttribute('data-stk'); setTool('stamp'); paintStk(); sfxNone(); return; }   /* ★ sfx2 (2026-12-10)選貼紙＝換成蓋章工具,不出聲 */
    if(t.getAttribute('data-sw')){ setColor(t.getAttribute('data-sw')); sfx('sfx-tap', 0.15); return; }
    if(S.msel && t.getAttribute('data-li') != null && t.getAttribute('data-vis') == null){ var mi = +t.getAttribute('data-li'), mL2 = S.layers[mi];   /* ★ v1.619.0 勾選中:點整列也算勾 */
      if(mL2){ if(!mselOk(mL2)) toast(mL2.vis ? '🔒「' + mL2.n + '」開了阿爾法鎖定,先在 ⋯ 裡關掉才能合併' : '🚫「' + mL2.n + '」隱藏中,先打開眼睛 👁 才能合併'); else { S.msel[mL2.id] = !S.msel[mL2.id]; sfx('sfx-tap', 0.15); } paintLayers(); } return; }
    if(t.getAttribute('data-vis') != null){ var vi = +t.getAttribute('data-vis'); S.layers[vi].vis = !S.layers[vi].vis; sfx('sfx-tap', 0.2); paintLayers(); req(); return; }
    if(t.getAttribute('data-li') != null){ S.li = +t.getAttribute('data-li'); sfx('sfx-tap', 0.15); paintLayers(); req(); return; }
    a = t.getAttribute('data-c'); if(/^(undo|redo|ladd|save)$/.test(a)) sfxNone(); else sfx('sfx-tap', 0.25);   /* ★ sfx2 (2026-12-10)復原/重做/新增圖層/存檔不出聲 */
    /* ★ v1.4.10(2026-12-07・老師「創藝工坊全修」)第 6 項:從「上次還沒儲存的畫」接著畫 ⇒ ✖ 只放棄這次的改動,原草稿保留成打開時的樣子
       (原本改一筆再按 ✖ 確定,整張舊草稿連雲端一起刪掉)。自動存檔可能已經把改過的版本寫進去 ⇒ 用打開時的那份蓋回去(時間用現在,雲端才不會拿改過的版本蓋回來)。 */
    if(a === 'x'){ if(S.dirty && !opt.task && opt.fromDraft && opt.draftRec){ confirmBox('確定離開畫布?<br>這次畫的會丟掉,上次的畫會留著(回到打開時的樣子)。', function(ok){ if(ok){ var o0 = opt.draftRec, rb = {}, kk; S.dirty = 0; clearTimeout(dT); S.dseq = (S.dseq | 0) + 1;
          if(sKey && o0 && o0.uid === cvUid){ for(kk in o0){ if(o0.hasOwnProperty(kk)) rb[kk] = o0[kk]; } rb.t = now(); idbPut(sKey, rb); clearTimeout(cdT.sdraft); delete cdR.sdraft; if(A.uid === cvUid) cloudWorkPut(rb, true); }
          close(); } }); }
      else if(opt.draft && !opt.task){ if(!S.dirty){ close(); return; }   /* ★ v1.620.0 草稿:離開時可取名字,不取也會留成草稿(不會丟掉) */
        artNameAsk('', { draftT: '📝 留成草稿,離開', okT: '✅ 取好名字,存好離開',
          onDraft: function(){ dWorkNow(); S.dirty = 0; clearTimeout(dT); toast('📝 這張畫留在畫室當「草稿」了,下次可以接著畫'); close(); },
          onOk: function(v){ opt.title = v; opt.draft = false; saveWork(); S.dirty = 0; clearTimeout(dT); close(); } }); }
      else if(S.dirty && !opt.task){ confirmBox('還沒儲存,確定離開畫布?(這張畫會丟掉)', function(ok){ if(ok){ S.dirty = 0; clearTimeout(dT); S.dseq = (S.dseq | 0) + 1; if(sKey){ idbDel(sKey); sDraftCloudDel(); } close(); } }); } else close(); }
    else if(a === 'undo') undo(); else if(a === 'redo') redo();
    else if(a === 'grid'){ S.grid = !S.grid; req(); }
    else if(a === 'fit') fit(); else if(a === 'keys') keysHelp();
    else if(a === 'how') cvHow();
    else if(a === 'demo') demoPop();
    else if(a === 'rel') relHelp();
    else if(a === 'xform') xformStart();
    else if(a === 'move') moveStart();
    else if(a === 'pxm') pxToggle();   /* ★ v1.630.0(2026-12-10・老師「美術設計師所有功能都要同步做到自由創作」)👾 像素模式開關 */
    else if(a === 'ladd'){ var _n0 = S.layers.length; addLayer(); if(S.layers.length > _n0) opPush({ t: 'add', L: S.layers[S.li], i: S.li }); paintLayers(); }
    else if(a === 'ldup') layerDup(); else if(a === 'lmrg') layerMerge(); else if(a === 'lmsel') mselStart(); else if(a === 'lmgo') mselDo(); else if(a === 'lmcx') mselEnd();
    else if(a === 'uihide') uiToggle();   /* ★ v1.626.0 左上角隱藏介面鍵 */
    else if(a === 'pnl') pnlToggle(); else if(a === 'lbl'){ lblToggle(); topFit(); }   /* ★ v1.627.0 比照設計師:◧ 面板、🏷 名稱也在上方工具列 */
    else if(a === 'cvset') setPop(); else if(a === 'guide') guidePop(); else if(a === 'view') viewPop(); else if(a === 'rot') rotPop(); else if(a === 'adj') adjOpen();
    else if(a === 'lup' && S.li < S.layers.length - 1){ var t1 = S.layers[S.li]; S.layers[S.li] = S.layers[S.li + 1]; S.layers[S.li + 1] = t1; opPush({ t: 'move', L: t1, from: S.li, to: S.li + 1 }); S.li++; paintLayers(); req(); }
    else if(a === 'ldn' && S.li > 0){ var t2 = S.layers[S.li]; S.layers[S.li] = S.layers[S.li - 1]; S.layers[S.li - 1] = t2; opPush({ t: 'move', L: t2, from: S.li, to: S.li - 1 }); S.li--; paintLayers(); req(); }
    else if(a === 'ldel'){ if(S.layers.length <= 1){ toast('至少要留一個圖層'); return; } var _dl = S.layers[S.li], _di = S.li; S.layers.splice(_di, 1); opPush({ t: 'del', L: _dl, i: _di }); S.li = Math.max(0, _di - 1); paintLayers(); req(); toast('🗑 刪掉「' + _dl.n + '」了,按 ↶ 復原可以救回來'); }
    else if(a === 'done'){ if(S.adj) adjEnd(true); if(S.strokes < 3 && !opt.layers){ toast('先畫一點東西再交件喔'); return; } if(opt.onSubmit) opt.onSubmit(analyzeImg(), cvObj); }
    else if(a === 'save'){ saveWork(); }
  });
  wrap.addEventListener('input', function(e){ var ik = e.target.getAttribute && e.target.getAttribute('data-irr'); if(ik){ irefSetK(ik, +e.target.value); if(e.target.nextSibling) e.target.nextSibling.textContent = e.target.value + '%'; return; } var li = e.target.getAttribute && e.target.getAttribute('data-lmo'), L, b; if(li == null || !(L = S.layers[+li])) return; L.a = clamp(+e.target.value, 10, 100) / 100; b = e.target.nextSibling; if(b) b.textContent = e.target.value + '%'; S.dirty++; cacheDirty(); req(); draftSoon(); });   /* ★ v1.2.0 圖層透明度 */
  wrap.addEventListener('change', function(e){ if(e.target.getAttribute && e.target.getAttribute('data-irr')) refInline(); if(e.target.getAttribute && e.target.getAttribute('data-lmo') != null) paintLayers();
    var bi = e.target.getAttribute && e.target.getAttribute('data-lbm'), bL; if(bi != null && (bL = S.layers[+bi])){ var nb = bmOk(e.target.value) ? e.target.value : 'source-over'; opPush({ t: 'prop', L: bL, from: { bm: bL.bm || 'source-over' }, to: { bm: nb } }); bL.bm = nb; S.dirty++; cacheDirty(); req(); paintLayers(); draftSoon(); toast('🎭 ' + PK.bmName(nb)); } });   /* ★ v1.3.0 混合模式 */
  $('art-cv-size').oninput = function(){ setSize(+this.value); };
  $('art-cv-op').oninput = function(){ setOp(+this.value); };
  if(vLay){ PK.vsBind($('art-cv-vdock')); setInline(); gdInline(); refInline(); }
  if(irefOk()) PK.lref.get(irefKey(), function(rec){ if(rec && !S.closed && !S.iref){ irefSet(rec.b, rec.n, true); toast('📂 這台裝置上次匯入的參考圖「' + (rec.n || '') + '」也打開了(在 🖼 參考 可以隱藏或拿掉)'); } });   /* ★ v1.627.0 */   /* ★ v1.627.0 直式滑桿、左欄筆刷設定 */
  if($('art-cv-mxr')){ $('art-cv-mxr').oninput = function(){ P.mixR = +this.value; $('art-cv-mxrv').textContent = P.mixR; prefSave(); }; $('art-cv-mxa').oninput = function(){ P.mixA = +this.value; $('art-cv-mxav').textContent = P.mixA; prefSave(); }; }   /* ★ v1.3.7 */
  function flatten(maxSide){ var s = Math.min(1, (maxSide || 99999) / Math.max(W, H)), c = document.createElement('canvas'), x, full; c.width = Math.round(W * s); c.height = Math.round(H * s); x = c.getContext('2d');
    full = composeAll(S.flC || (S.flC = mkC()));   /* ★ v1.3.0 跟畫面一樣含混合模式、剪切遮罩 */
    x.drawImage(full, 0, 0, c.width, c.height); return c; }
  function analyzeImg(){ var c = flatten(160), used = 0, i, x = c.getContext('2d'), tl = 0, k2; for(i = 0; i < S.layers.length; i++){ if(layerUsed(S.layers[i].c)) used++; }
    for(k2 in S.tlN){ if(S.tlN.hasOwnProperty(k2) && S.tlN[k2] > 0 && BRUSH[k2] && k2 !== 'eraser' && k2 !== 'stamp') tl++;   /* ★ v1.2.0 油漆桶/形狀/剪刀/變形不算「用了幾種筆刷」(評分公平);★ v1.2.4 改看 S.tlN:復原掉的筆刷不算、草稿接著畫也記得用過哪些 */ }
    return { d: x.getImageData(0, 0, c.width, c.height), w: c.width, h: c.height, strokes: S.strokes, layers: used, tools: tl }; }
  function layerUsed(c){ var t = document.createElement('canvas'), x, d, i; t.width = 40; t.height = 30; x = t.getContext('2d'); x.drawImage(c, 0, 0, 40, 30); d = x.getImageData(0, 0, 40, 30).data; for(i = 3; i < d.length; i += 4){ if(d[i] > 10) return true; } return false; }
  function saveWork(after){
    if(opt.draft && !opt.task){ if(S.float) floatCommit(); if(S.adj) adjEnd(true);
      artNameAsk('', { draftT: '📝 先存成草稿', okT: '✅ 取好了,存成正式作品',
        onDraft: function(){ S.dirty = S.dirty || 1; dWorkNow(); S.dirty = 0; clearTimeout(dT); /* ★ sfx2 (2026-12-10)存草稿不出聲(原 coin03) */ toast('📝 存成草稿了・' + fmtStamp() + '(在畫室作品集,取名字就變正式作品)'); if(after) after(); },
        onOk: function(v){ opt.title = v; opt.draft = false; var tt = wrap.querySelector('.cvtop .tt'); if(tt) tt.textContent = '🎨 ' + v; saveWork(); if(after) after(); } });
      return; }   /* ★ v1.620.0 草稿 */
    if(!opt.workId){ opt.workId = 'w' + now().toString(36); if(S.iref && S.iref.b && irefOk()) PK.lref.put(irefKey(), S.iref.b, S.iref.n); }   /* ★ v1.627.0 參考圖(只在這台裝置)跟著新作品編號 */
    if(S.adj) adjEnd(true);
    if(S.float) floatCommit();
    /* ★ v1.611.0(學生回報主管「作品不見/被蓋掉」)打開這件時雲端沒回應(A.staleBase)⇒ 存之前先看雲端:
       別台存過比較新的 ⇒ 這次另存成「副本」(新編號),兩份都留;雲端沒比較新 ⇒ 照常存,之後不用再比 */
    var _sbId = opt.workId, _sb = (!A.guest && A.staleBase) ? A.staleBase[_sbId] : 0;
    if(_sb){
      if(S.sbBusy) return; S.sbBusy = 1; toast('☁ 先比對雲端上的版本…');
      var _sbUid = A.uid;
      artCloudNewer(_sbId, _sb, function(newer){ S.sbBusy = 0;
        if(A.uid !== _sbUid){ toast('帳號已經換人,這次沒有儲存'); return; }   /* 共用平板:比對期間換人 ⇒ 不可存進下一位 */
        delete A.staleBase[_sbId];
        if(newer){ opt.workId = 'w' + now().toString(36); opt.title = String(opt.title || '我的作品').replace(/(副本)$/, '') + '(副本)'; A.cvId = opt.workId;
          toast('☁ 雲端有這件作品在別台畫的較新版本,這次另存成「副本」,兩份都保留'); }
        saveWork(); });
      return;
    }
    var th = flatten(320).toDataURL('image/jpeg', 0.82), rec = { uid: A.uid, id: opt.workId, t: now(), stamp: fmtStamp(), title: opt.title || '我的作品', ratio: ratio, thumb: th, lnames: lnames(), lprops: lprops(),layers: S.layers.map(function(l){ return l.c.toDataURL('image/png'); }) };
    opsRec(rec);
    idbPut(A.uid + '|' + opt.workId, rec, function(ok){ if(ok){ S.dirty = 0; clearTimeout(dT); if(sKey){ idbDel(sKey); sDraftCloudDel(); } /* ★ sfx2 (2026-12-10)存檔不出聲(原 coin03) */ toast((A.guest ? '💾 已存到你的畫室(這台平板)' : '💾 已存到你的畫室,也備份到雲端 ☁') + '・' + rec.stamp); } else toast('儲存失敗:這台平板的空間可能不夠'); });
    cloudWorkPut(rec);   /* ★ v1.1.0 第 3 項 */
    try{ dailyHit('paint', paintInfo(analyzeImg())); }catch(e){}   /* ★ v1.1.0 第 19 項:畫室作品類的每日挑戰 */
  }
  function close(silent){ if(S.closed) return; if(PK && PK.opPopClose) PK.opPopClose(); if(DK){ DK.off(); } if(S.adj) adjEnd(false); popClose(); if(S.float) floatCommit(); tolClose(); try{ if(S.cdrag) S.cdrag.destroy(); if(S.wheel) S.wheel.destroy(); }catch(_){} clearTimeout(dT); sDraftNow(); draftNow(); /* ★ v1.4.10 第 5 項:關卡草稿關畫布時也立刻存+送雲端 */ document.removeEventListener('visibilitychange', onHide); S.closed = true; (function(){ var u = S.undo.concat(S.redo), i; S.undo = []; S.redo = []; S.lastFill = null; for(i = 0; i < u.length; i++) opFree(u[i]); })();   /* ★ v1.3.9 離開畫布:復原紀錄的畫布立刻還記憶體 */ clearInterval(tmr); clearTimeout(plT); clearTimeout(S.lp); document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onKey); window.removeEventListener('blur', onBlur); window.removeEventListener('pointermove',outsideHover,true); window.removeEventListener('pointerup',outsideUp,true); window.removeEventListener('pointercancel',outsideUp,true); if(wrap._mgPalm) wrap._mgPalm.destroy(); window.removeEventListener('resize', resizeSoon); window.removeEventListener('orientationchange', resizeSoon); try{ if(S.ro) S.ro.disconnect(); }catch(_ro){} if(wrap.parentNode) wrap.parentNode.removeChild(wrap); if(A.cv === cvObj) A.cv = null; if(A.on) music($('art-lv') ? 'lv' : 'hub'); if(!silent && opt.onClose) opt.onClose(); }
  /* ★ v1.4.10(2026-12-07・老師「創藝工坊全修」)第 4 項:過關/交件後把這題草稿丟掉(本機+雲端墓碑),之後關畫布也不再存回來 */
  function dropDraft(){ S.noDraft = true; S.dseq = (S.dseq | 0) + 1; clearTimeout(dT); if(opt.task && draftKey){ idbDel(draftKey); if(A.uid === cvUid) draftCloudDel('draft_' + dId); } }
  var cvObj = { close: close, flatten: flatten, dropDraft: dropDraft, demoOn: function(){ if(!hasDemo) return; S.demo.on = true; req(); toast(T({ c: '🖼 參考示範打開了,照著描吧!右上角可以調透明度', p: '已開啟參考示範' })); } };
  music(opt.endMs ? 'contest' : 'cv');   /* ★ v1.1.1 畫畫用安靜的曲子;比賽用緊湊的 */
  A.cv = cvObj; A.cvId = opt.task ? ('draft_' + dId) : (opt.workId || '');   /* ★ v1.1.8 正在畫的那件,雲端同步不去覆蓋 */
  window.addEventListener('resize', resizeSoon); window.addEventListener('orientationchange', resizeSoon);   /* ★ v1.3.2 轉螢幕後多量幾次 */
  try{ if(window.ResizeObserver){ S.ro = new ResizeObserver(function(){ if(!S.closed) resize(); }); S.ro.observe(stage); } }catch(_ro2){ S.ro = null; }
  paintTools(); paintColor(); paintLayers(); paintStk();
  /* ★ v1.1.3(檢查報告第 8 項):有草稿要問「接著畫嗎?」時,新手教學等問完再出來(原本教學蓋在確認框上) */
  var draftAsk = !!(opt.task && !opt.layers && draftKey);
  setTimeout(function(){ resize(); fit(); if(!draftAsk) tutRun('canvas'); }, 30);
  function tutAfter(){ if(!S.closed) tutRun('canvas'); }
  /* 有沒交件的草稿 ⇒ 問要不要接著畫(只找本人 uid 的) */
  if(draftAsk) idbGet(draftKey, function(r0){ if(S.closed) return;
   /* ★ v1.4.4 關卡草稿:先問雲端,別台畫得比較新就用雲端那份 */
   artPull('draft_' + dId, (r0 && r0.uid === A.uid) ? (+r0.t || 0) : 0, function(n){ if(S.closed) return; if(n) idbGet(draftKey, step); else step(r0); });   /* ★ v1.611.0 沒確認到雲端 ⇒ artPull 已記 A.staleBase,這題草稿只存這台不蓋雲端 */
   function step(r){ if(S.closed) return; if(!r || r.uid !== A.uid || !r.layers || !r.layers.length){ tutAfter(); return; }
    confirmBox('上次這題還沒交件的畫,要接著畫嗎?', function(ok){ if(!ok){ idbDel(draftKey); if(A.uid === cvUid) draftCloudDel('draft_' + dId); tutAfter(); return; }   /* ★ v1.4.10(老師「創藝工坊全修」)第 4 項:不接著畫 ⇒ 雲端那份也刪(留墓碑),不會再被同步下載回來 */ draftLoad(r.layers, function(){ S.strokes = 3; if(r.tln && typeof r.tln === 'object') S.tlN = r.tln; }, r.lnames, r.lprops); tutAfter(); }); } });
  /* ★ v1.1.3(檢查報告第 4 項):草稿圖層全部載完(成功或壞掉)才一起換上,壞掉的略過;全壞 ⇒ 留一張新畫紙。原本壞一層整張畫布每幀出錯、畫不出來 */
  function draftLoad(srcs, after, names, props){ var n = 0, i, ims = [], bad = 0;
    function fin(){ var j, c, ly = []; if(S.closed) return;
      for(j = 0; j < ims.length; j++){ if(!ims[j]) continue; c = mkC(); c.getContext('2d').drawImage(ims[j], 0, 0, W, H); ly.push(propApply({ c: c, vis: true, a: 1, n: nmOf(names, j) || ('圖層 ' + (ly.length + 1)), id: ++S.lid }, props, j)); }
      if(!ly.length){ toast('😢 草稿讀不出來,先用新的畫紙'); return; }
      S.layers = ly; S.li = ly.length - 1; S.undo = []; S.redo = []; if(after) after();
      if(bad) toast('有 ' + bad + ' 個圖層讀不出來,已經略過');
      cacheDirty(); paintLayers(); req(); }
    for(i = 0; i < srcs.length; i++) (function(src, ix){ var im = new Image(); im.onload = function(){ ims[ix] = im; n++; if(n === srcs.length) fin(); }; im.onerror = function(){ bad++; n++; if(n === srcs.length) fin(); }; im.src = src; })(srcs[i], i); }
  if(opt.fromDraft){ S.dirty = 1; }
  return cvObj;
}

/* ══ ★ v1.4.2(2026-12-04・老師「關卡中所有需要畫圖的題目,右上角新增『參考示範』,按下去出現半透明示範圖(另外的圖層),讓學生可以描繪過關」
   「系統先自己判定按照參考示範是否都能三星」)— 每個畫畫題一張程式畫的示範圖(demoDraw);畫布開啟前先把示範圖丟進評分 evalDraw(demoOk),
   拿到 ⭐⭐⭐ 才出現「🖼 參考示範」鈕。示範圖不是學生的圖層,交件/存檔都不會算進去 ══ */
var DEMO_TIP = {
  gray5: { c: '每一圈用一種灰「塗滿」(不要只畫線),最外圈最深、亮的地方最淺,影子要最暗。', p: '各明度階需塗滿成面,投影最暗。' },
  complement: { c: '藍色招牌要整片塗滿,橙色的星星、燈泡和字也要塗滿。', p: '藍、橙兩色皆需有一定面積並塗滿。' },
  thirds: { c: '天空和草地要塗滿到畫布四個邊,小房子畫在井字交叉點上。', p: '背景塗滿至畫布邊緣,主體置於交叉點。' },
  media3: { c: '這一關要換 3 種筆刷畫:天空用噴槍、山用水彩、樹用鉛筆(看示範圖上的標籤)。', p: '依標示使用噴槍、水彩、鉛筆三種筆刷。' },
  dots: { c: '一點一點分開點,不要連成線;至少用 2 種顏色。', p: '以分離色點構成畫面,至少兩色。' }
};
function demoRnd(seed){ var s = seed || 1; return function(){ s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function demoDraw(task, x, W, H){
  var i, j, R, cx, cy, g, rnd = demoRnd(7);
  function circ(px, py, r, col){ x.fillStyle = col; x.beginPath(); x.arc(px, py, Math.max(0.5, r), 0, Math.PI * 2); x.fill(); }
  function tag(t, px, py){ var fs = Math.round(H * 0.042); x.font = '900 ' + fs + 'px sans-serif'; var tw = x.measureText(t).width; x.fillStyle = 'rgba(255,255,255,.92)'; x.strokeStyle = '#3a2f45'; x.lineWidth = fs * 0.12; x.beginPath(); if(x.rect) x.rect(px - fs * 0.4, py - fs * 1.05, tw + fs * 0.8, fs * 1.45); x.fill(); x.stroke(); x.fillStyle = '#3a2f45'; x.fillText(t, px, py); }
  x.save(); x.lineCap = x.lineJoin = 'round';
  if(task === 'gray5'){   /* 一顆球:亮面→中間色→暗面 5 種灰+桌面+最暗的投影(每一階都是均勻的灰,照著描就數得到) */
    x.fillStyle = 'rgb(185,185,185)'; x.fillRect(0, H * 0.74, W, H * 0.26);
    x.fillStyle = 'rgb(71,71,71)'; x.beginPath(); if(x.ellipse) x.ellipse(W * 0.6, H * 0.79, W * 0.22, H * 0.065, 0, 0, Math.PI * 2); x.fill();
    R = H * 0.27; cx = W * 0.47; cy = H * 0.5;
    var gs = [[100, 1], [128, 0.8], [156, 0.6], [185, 0.41], [213, 0.2]];
    for(i = 0; i < gs.length; i++){ var rr = R * gs[i][1], sh = (R - rr) * 0.8; circ(cx - sh * 0.7, cy - sh * 0.7, rr, 'rgb(' + gs[i][0] + ',' + gs[i][0] + ',' + gs[i][0] + ')'); }
  } else if(task === 'complement'){   /* 藍底招牌+橙色星星、邊框、字:藍和橙是互補色,兩個面積都夠大 */
    var bx = W * 0.08, by = H * 0.07, bw = W * 0.84, bh = H * 0.66, lw = W * 0.012;
    x.fillStyle = '#4a4a4a'; x.fillRect(W * 0.26, by + bh, W * 0.04, H - by - bh); x.fillRect(W * 0.7, by + bh, W * 0.04, H - by - bh);
    function rrect(px, py, pw, ph, rd){ x.beginPath(); x.moveTo(px + rd, py); x.arcTo(px + pw, py, px + pw, py + ph, rd); x.arcTo(px + pw, py + ph, px, py + ph, rd); x.arcTo(px, py + ph, px, py, rd); x.arcTo(px, py, px + pw, py, rd); x.closePath(); }
    rrect(bx, by, bw, bh, bh * 0.22); x.fillStyle = '#2e6fd8'; x.fill(); x.strokeStyle = '#222'; x.lineWidth = lw; x.stroke();
    for(i = 0; i < 16; i++){ var ang = i / 16 * Math.PI * 2; circ(W * 0.5 + Math.cos(ang) * bw * 0.44, by + bh * 0.5 + Math.sin(ang) * bh * 0.4, bh * 0.045, '#f7931e'); }   /* 招牌邊上一圈橙色燈泡 */
    cx = W * 0.3; cy = by + bh * 0.5; R = bh * 0.36;
    x.beginPath(); for(i = 0; i < 10; i++){ var ra = i % 2 ? R * 0.45 : R, an = -Math.PI / 2 + i * Math.PI / 5; if(i) x.lineTo(cx + Math.cos(an) * ra, cy + Math.sin(an) * ra); else x.moveTo(cx + Math.cos(an) * ra, cy + Math.sin(an) * ra); }
    x.closePath(); x.fillStyle = '#f7931e'; x.fill(); x.lineWidth = lw * 0.8; x.stroke();
    x.font = '900 ' + Math.round(bh * 0.3) + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f7931e'; x.fillText('開店', W * 0.67, cy);
  } else if(task === 'thirds'){   /* 天空+草地色塊背景,主角(小房子)放在左下的三分線交叉點 */
    x.fillStyle = '#8fd3ff'; x.fillRect(0, 0, W, H * 0.72); x.fillStyle = '#5cb85c'; x.fillRect(0, H * 0.72, W, H * 0.28);
    var hx = W / 3, hy = H * 2 / 3, hw = W * 0.17, hh = H * 0.2;
    x.strokeStyle = '#333'; x.lineWidth = W * 0.006;
    x.fillStyle = '#ffd23f'; x.fillRect(hx - hw / 2, hy - hh * 0.35, hw, hh * 0.75); x.strokeRect(hx - hw / 2, hy - hh * 0.35, hw, hh * 0.75);
    x.fillStyle = '#e8302f'; x.beginPath(); x.moveTo(hx - hw * 0.62, hy - hh * 0.35); x.lineTo(hx, hy - hh * 1.05); x.lineTo(hx + hw * 0.62, hy - hh * 0.35); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#8a5a2b'; x.fillRect(hx - hw * 0.12, hy + hh * 0.05, hw * 0.24, hh * 0.35); x.strokeRect(hx - hw * 0.12, hy + hh * 0.05, hw * 0.24, hh * 0.35);
    x.fillStyle = '#ffffff'; x.fillRect(hx + hw * 0.2, hy - hh * 0.22, hw * 0.18, hh * 0.18); x.strokeRect(hx + hw * 0.2, hy - hh * 0.22, hw * 0.18, hh * 0.18);
    x.strokeStyle = 'rgba(255,90,60,.9)'; x.lineWidth = W * 0.003; if(x.setLineDash) x.setLineDash([W * 0.012, W * 0.01]);
    x.beginPath(); x.moveTo(W / 3, 0); x.lineTo(W / 3, H * 0.4); x.moveTo(0, H * 2 / 3); x.lineTo(W * 0.15, H * 2 / 3); x.stroke(); if(x.setLineDash) x.setLineDash([]);
  } else if(task === 'media3'){   /* 三種筆觸:噴槍霧霧的天空、水彩淡淡的山、鉛筆細細的樹 */
    for(i = 0; i < 7; i++){ cx = W * (0.08 + i * 0.14); cy = H * (0.16 + (i % 2) * 0.08); g = x.createRadialGradient(cx, cy, 0, cx, cy, H * 0.22); g.addColorStop(0, 'rgba(110,180,255,.55)'); g.addColorStop(1, 'rgba(110,180,255,0)'); x.fillStyle = g; x.fillRect(cx - H * 0.22, cy - H * 0.22, H * 0.44, H * 0.44); }
    x.globalAlpha = 0.45; x.fillStyle = '#3bb54a'; x.beginPath(); x.moveTo(0, H * 0.75); x.quadraticCurveTo(W * 0.2, H * 0.38, W * 0.45, H * 0.7); x.quadraticCurveTo(W * 0.7, H * 0.36, W, H * 0.66); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fill();
    x.fillStyle = '#1aa6a0'; x.beginPath(); x.moveTo(0, H * 0.86); x.quadraticCurveTo(W * 0.35, H * 0.62, W * 0.62, H * 0.84); x.quadraticCurveTo(W * 0.82, H * 0.7, W, H * 0.82); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fill(); x.globalAlpha = 1;
    x.strokeStyle = '#3a3a3a'; x.lineWidth = W * 0.004; cx = W * 0.7; cy = H * 0.62;
    x.beginPath(); x.moveTo(cx - W * 0.015, H * 0.86); x.lineTo(cx - W * 0.012, cy); x.moveTo(cx + W * 0.015, H * 0.86); x.lineTo(cx + W * 0.012, cy); x.stroke();
    for(i = 0; i < 8; i++){ var a0 = i / 8 * Math.PI * 2; x.beginPath(); x.arc(cx + Math.cos(a0) * H * 0.1, cy - H * 0.14 + Math.sin(a0) * H * 0.08, H * 0.065, a0 - 1.3, a0 + 1.3); x.stroke(); }   /* 一朵朵雲狀的樹冠輪廓 */
    for(i = 0; i < 10; i++){ x.beginPath(); x.moveTo(cx - W * 0.07 + i * W * 0.014, cy - H * 0.06); x.lineTo(cx - W * 0.05 + i * W * 0.014, cy - H * 0.13); x.stroke(); }   /* 鉛筆排線:樹冠的暗面 */
    tag('① 噴槍:天空', W * 0.05, H * 0.1); tag('② 水彩:山', W * 0.06, H * 0.95); tag('③ 鉛筆:樹', W * 0.78, H * 0.38);
  } else if(task === 'dots'){   /* 點描:太陽、樹、草地都用分開的小圓點點出來(3 種以上顏色) */
    var dr = W * 0.011, sp = W * 0.034;
    function dotsIn(fx, f2, cols){ var yy, xx; for(yy = sp / 2; yy < H; yy += sp){ for(xx = sp / 2; xx < W; xx += sp){ var px = xx + (rnd() - 0.5) * sp * 0.35, py = yy + (rnd() - 0.5) * sp * 0.35; if(fx(px, py)) circ(px, py, dr * (0.85 + rnd() * 0.3), cols[Math.floor(rnd() * cols.length)]); } } }
    dotsIn(function(px, py){ return Math.pow(px - W * 0.78, 2) + Math.pow(py - H * 0.2, 2) < Math.pow(H * 0.13, 2); }, 0, ['#f7931e', '#f9e11e']);
    dotsIn(function(px, py){ return Math.pow((px - W * 0.33) / 1.15, 2) + Math.pow(py - H * 0.36, 2) < Math.pow(H * 0.22, 2); }, 0, ['#3bb54a', '#a6d22e', '#1aa6a0']);
    dotsIn(function(px, py){ return Math.abs(px - W * 0.33) < W * 0.03 && py > H * 0.56 && py < H * 0.82; }, 0, ['#8a5a2b']);
    dotsIn(function(px, py){ return py > H * 0.84; }, 0, ['#3bb54a', '#2e6fd8']);
  }
  x.restore();
}
/* 評分視窗用的示範小圖(480×360 JPEG,同一關只畫一次) */
function demoUrl(task){ A.demoUrl = A.demoUrl || {}; if(A.demoUrl[task]) return A.demoUrl[task];
  var c = document.createElement('canvas'), x; c.width = 480; c.height = 360; x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 480, 360); demoDraw(task, x, 480, 360);
  try{ A.demoUrl[task] = c.toDataURL('image/jpeg', 0.85); }catch(e){ A.demoUrl[task] = ''; } return A.demoUrl[task]; }
/* 示範圖跑一次評分:縮成跟交件一樣的大小(長邊 160)⇒ evalDraw;媒材關用 3 種筆刷(示範圖上標了要用哪 3 種) */
function demoOk(task, W, H){
  var key = task + '_' + W + 'x' + H, c, x, s, c2, x2, r;
  A.demoOk = A.demoOk || {};
  if(A.demoOk.hasOwnProperty(key)) return A.demoOk[key];
  try{ c = document.createElement('canvas'); c.width = W; c.height = H; x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); demoDraw(task, x, W, H);
    s = Math.min(1, 160 / Math.max(W, H)); c2 = document.createElement('canvas'); c2.width = Math.round(W * s); c2.height = Math.round(H * s); x2 = c2.getContext('2d'); x2.drawImage(c, 0, 0, c2.width, c2.height);
    r = evalDraw(task, { d: x2.getImageData(0, 0, c2.width, c2.height), w: c2.width, h: c2.height, strokes: 99, layers: 1, tools: 3 }); }catch(e){ r = { stars: 0, card: [{ ok: 0, t: String(e) }] }; }
  A.demoOk[key] = r.stars === 3 ? 3 : r.stars; if(r.stars !== 3){ try{ console.warn('[art] 參考示範沒拿到 3 星,先不顯示', task, r); }catch(_){} }
  return A.demoOk[key];
}
/* ══ 畫畫題評分(系統只評量得到的技法;評分卡先說優點、再給一個最重要的改進) ══ */
function evalDraw(task, img){
  var d = img.d.data, n = img.w * img.h, i, r, g, b, mx, mn, lum, sat, painted = 0, card = [], stars = 0;
  var bins = [0, 0, 0, 0, 0, 0, 0, 0, 0], satSum = 0, wh = [], k;
  for(i = 0; i < 12; i++) wh.push(0);
  function nearestWheel(r2, g2, b2){ var best = 0, bd = 1e9, j, c, dd; for(j = 0; j < 12; j++){ c = D.WHEEL[j].c; dd = Math.pow(r2 - parseInt(c.substr(1, 2), 16), 2) + Math.pow(g2 - parseInt(c.substr(3, 2), 16), 2) + Math.pow(b2 - parseInt(c.substr(5, 2), 16), 2); if(dd < bd){ bd = dd; best = j; } } return best; }
  var colored = 0, wx = 0, wy = 0, wsum = 0, ws = [], meanW = 0;
  for(i = 0; i < n; i++){
    r = d[i * 4]; g = d[i * 4 + 1]; b = d[i * 4 + 2]; mx = Math.max(r, g, b); mn = Math.min(r, g, b); lum = 0.299 * r + 0.587 * g + 0.114 * b; sat = mx ? (mx - mn) / mx : 0;
    var isBg = r > 244 && g > 244 && b > 244, w = isBg ? 0 : ((255 - lum) / 255 + sat * 0.8);
    ws.push(w); meanW += w;
    if(isBg) continue;
    painted++; satSum += sat;
    bins[Math.min(8, Math.floor(lum / 256 * 9))]++;
    if(sat > 0.35 && mx > 64){ colored++; wh[nearestWheel(r, g, b)]++; }
  }
  meanW /= n;
  var cover = painted / n;
  if(task === 'gray5'){
    var lv = 0, lo = 9, hi = -1;
    /* ★ v1.2.4 第二輪(老師「其他作圖考驗也檢查判定」):
       ① 只算「一片均勻的灰」:畫布縮成 160 寬時,線條邊緣的反鋸齒會混出一整排深淺,只畫輪廓也被當成 5 階 ⇒ 像素跟上下左右差太多(>26)的不算。
       ② 門檻改成「占塗色 2.5%」或「占整張畫布 0.8%」其中一個就算:背景整片塗灰時,球上每一階的面積相對很小,原本會被稀釋到數不到 */
    var gb = [0, 0, 0, 0, 0, 0, 0, 0, 0], gw = img.w, gh = img.h, gL = new Array(n), gp = 0, gx2, gy2, gi, gm, gq;
    for(gi = 0; gi < n; gi++) gL[gi] = 0.299 * d[gi * 4] + 0.587 * d[gi * 4 + 1] + 0.114 * d[gi * 4 + 2];
    for(gy2 = 0; gy2 < gh; gy2++){ for(gx2 = 0; gx2 < gw; gx2++){ gi = gy2 * gw + gx2; if(gL[gi] > 244) continue; gm = 0;
      if(gx2 > 0){ gq = Math.abs(gL[gi] - gL[gi - 1]); if(gq > gm) gm = gq; } if(gx2 < gw - 1){ gq = Math.abs(gL[gi] - gL[gi + 1]); if(gq > gm) gm = gq; }
      if(gy2 > 0){ gq = Math.abs(gL[gi] - gL[gi - gw]); if(gq > gm) gm = gq; } if(gy2 < gh - 1){ gq = Math.abs(gL[gi] - gL[gi + gw]); if(gq > gm) gm = gq; }
      if(gm > 26) continue; gp++; gb[Math.min(8, Math.floor(gL[gi] / 256 * 9))]++; } }
    for(k = 0; k < 9; k++){ if(gb[k] > 8 && (gb[k] >= gp * 0.025 || gb[k] >= n * 0.008)){ lv++; if(k < lo) lo = k; if(k > hi) hi = k; } }
    if(cover < 0.06) return { stars: 0, card: [{ ok: 0, t: '畫面幾乎是空白的,多畫一點再交件。' }] };
    stars = lv >= 5 ? 3 : (lv === 4 ? 2 : (lv === 3 ? 1 : 0));
    if(lv >= 3) card.push({ ok: 1, t: '你畫出了 ' + lv + ' 種深淺不同的灰,明暗有層次!' });
    if(lo > 2) card.push({ ok: 0, t: '畫面裡還沒有很暗的地方,加一點最暗的投影或交界線會更立體。' });
    else if(lv < 5) card.push({ ok: 0, t: '下筆再分輕重:很輕、輕、中、重、很重,把中間的灰也畫出來。' });
    if(stars === 0) card.push({ ok: 0, t: '目前只看得出 ' + lv + ' 種灰,至少要 3 種才算過關。' });
  } else if(task === 'complement'){
    var top = -1, tv = 0, sec = -1, sv2 = 0, dd2, a2;
    for(k = 0; k < 12; k++){ a2 = wh[k] + wh[(k + 1) % 12] * 0.5 + wh[(k + 11) % 12] * 0.5; if(a2 > tv){ tv = a2; top = k; } }
    for(k = 0; k < 12; k++){ dd2 = Math.min(Math.abs(k - top), 12 - Math.abs(k - top)); if(dd2 < 3) continue; a2 = wh[k] + wh[(k + 1) % 12] * 0.5 + wh[(k + 11) % 12] * 0.5; if(a2 > sv2){ sv2 = a2; sec = k; } }
    if(colored < n * 0.15) return { stars: 0, card: [{ ok: 0, t: '彩色的部分太少了,招牌要塗滿一點(現在大部分是白的或灰的)。' }] };
    dd2 = sec < 0 ? 0 : Math.min(Math.abs(sec - top), 12 - Math.abs(sec - top));
    var ratio2 = sec < 0 ? 0 : sv2 / Math.max(1, tv);
    if(dd2 >= 6 - 1 && ratio2 >= 0.12){ stars = (dd2 === 6 && ratio2 >= 0.2 && colored >= n * 0.35) ? 3 : 2; card.push({ ok: 1, t: '你用了 ' + D.WHEEL[top].n + ' 和 ' + D.WHEEL[sec].n + ',' + (dd2 === 6 ? '正好是互補色' : '幾乎是互補色') + ',非常醒目!' }); if(stars < 3) card.push({ ok: 0, t: ratio2 < 0.2 ? '其中一個顏色面積太小,放大一點會更醒目。' : '把招牌塗得更滿、顏色更純,會更搶眼。' }); }
    else if(dd2 >= 4 && ratio2 >= 0.1){ stars = 1; card.push({ ok: 1, t: D.WHEEL[top].n + ' 和 ' + D.WHEEL[sec].n + ' 是對比色,有一點醒目了。' }); card.push({ ok: 0, t: '換成正對面的「互補色」(例:' + D.WHEEL[top].n + ' 配 ' + D.WHEEL[(top + 6) % 12].n + ')會最醒目。' }); }
    else { stars = 0; card.push({ ok: 0, t: sec < 0 ? '畫面主要只有 ' + D.WHEEL[top].n + ' 一種顏色,再加上它的互補色 ' + D.WHEEL[(top + 6) % 12].n + '。' : '目前的顏色在色相環上離得不夠遠,試試 ' + D.WHEEL[top].n + ' 配 ' + D.WHEEL[(top + 6) % 12].n + '。' }); }
  } else if(task === 'thirds'){
    if(cover < 0.08) return { stars: 0, card: [{ ok: 0, t: '畫面幾乎是空白的,先畫出你的主角。' }] };
    var P = [[1 / 3, 1 / 3], [2 / 3, 1 / 3], [1 / 3, 2 / 3], [2 / 3, 2 / 3]], dq, best = 9, tl = thirdsLoose(img), lst = 0, ost = 0, cx = 0.5, cy = 0.5;
    var nearP = function(px, py){ var bb = 9, j; for(j = 0; j < 4; j++){ dq = Math.sqrt(Math.pow(px - P[j][0], 2) + Math.pow((py - P[j][1]) * 0.75, 2)); if(dq < bb) bb = dq; } return bb; };
    /* ★ v1.2.4 放寬:有主角(人物、動物或物品)+色塊背景 ⇒ 至少 2★ 過關;主角本身靠近交叉點 ⇒ 3★(已確認主角,不再過 subjectCheck) */
    if(tl.ok){ lst = nearP(tl.cx, tl.cy) <= 0.10 ? 3 : 2; }
    for(i = 0; i < n; i++){ var w2 = Math.max(0, ws[i] - meanW * 1.1); w2 = w2 * w2; wx += (i % img.w) * w2; wy += Math.floor(i / img.w) * w2; wsum += w2; }
    if(wsum > 0){ cx = wx / wsum / img.w; cy = wy / wsum / img.h; best = nearP(cx, cy); ost = best <= 0.08 ? 3 : (best <= 0.13 ? 2 : (best <= 0.19 ? 1 : 0)); }
    stars = Math.max(lst, ost);
    if(tl.ok) card.push({ ok: 1, t: '畫面裡有清楚的主角,四周也用色塊畫好了背景,過關!' });
    if(stars === 3) card.push({ ok: 1, t: '主角落在三分線交叉點附近,構圖很生動!' });
    else if(!tl.ok && stars === 2) card.push({ ok: 1, t: '畫面的重心落在三分線交叉點附近,構圖很生動!' });
    if(!tl.ok && stars === 1) card.push({ ok: 1, t: '主角已經離開正中間了。' });
    if(stars < 3) card.push({ ok: 0, t: tl.ok ? '想拿 3 顆星:打開 #️⃣ 格線,把主角移到井字的交叉點附近。' : (stars === 0 ? tl.why : '把最顯眼、顏色最重的主角再靠近一個交叉點。') });
  } else if(task === 'media3'){   /* ★ v1.1.0 媒材工作室:用了幾種筆刷 */
    if(cover < 0.06) return { stars: 0, card: [{ ok: 0, t: '畫面幾乎是空白的,多畫一點再交件。' }] };
    k = img.tools | 0; stars = k >= 3 ? 3 : (k === 2 ? 2 : (k === 1 ? 1 : 0));
    if(k >= 2) card.push({ ok: 1, t: '你用了 ' + k + ' 種不同的筆刷,畫面的質感很豐富!' });
    if(k < 3) card.push({ ok: 0, t: '再換一種筆刷(例如水彩或噴槍)畫一部分,感受不同的筆觸。' });
  } else if(task === 'dots'){   /* ★ v1.1.0 大師畫廊:點描 — 數「分開的小色塊」 */
    /* ★ v1.3.3(2026-11-25・老師「秀拉點描法關卡的審核太嚴苛,降低標準」)放寬:
       ⭐⭐⭐ 25 點以上且 2 種以上顏色(原 40 點、3 色)・⭐⭐ 12 點(原 20)・⭐ 6 點(原 10);
       線條占比 >35% 原本直接 0★ ⇒ 改成:>70% 才 0★(幾乎全是線)、45~70% 最多 1★、35~45% 最多 2★,點照樣算;黑/灰色點也算一種顏色。 */
    var dr = dotCount(img), lnCap = 3; k = dr.n;
    if(dr.lines > 0.7 && k < 25) return { stars: 0, card: [{ ok: 0, t: '畫面幾乎都是連在一起的線條,點描要「一點一點」分開點喔。' }] };
    if(dr.lines > 0.45) lnCap = 1; else if(dr.lines > 0.35) lnCap = 2;
    stars = k >= 25 ? 3 : (k >= 12 ? 2 : (k >= 6 ? 1 : 0));
    if(stars && dr.hues < 2){ stars = Math.min(stars, 2); card.push({ ok: 0, t: '再多用一種顏色(至少 2 種),點描會更有秀拉的感覺。' }); }
    if(stars > lnCap){ stars = lnCap; card.push({ ok: 0, t: '有一部分畫成了連在一起的線條或大色塊,改成一點一點分開點,就能拿更多星星。' }); }
    if(k >= 6) card.push({ ok: 1, t: '你點了大約 ' + k + ' 個小色點,有點描的味道了!' });
    if(stars < 3 && k < 25 && dr.hues >= 2) card.push({ ok: 0, t: '再多點一些小點(25 個以上),遠看畫面會更完整。' });
    if(!stars) card.push({ ok: 0, t: '目前只數到 ' + k + ' 個分開的小點,至少要 6 個。' });
  } else if(task === 'free'){   /* 比賽/主題的自由題:系統只看完成度 */
    if(cover < 0.05) return { stars: 0, card: [{ ok: 0, t: '畫面幾乎是空白的。' }] };
    stars = cover >= 0.35 && img.strokes >= 25 ? 3 : (cover >= 0.15 ? 2 : 1);
    card.push({ ok: 1, t: '作品完成了,畫面塗了約 ' + Math.round(cover * 100) + '%。' });
    if(stars < 3) card.push({ ok: 0, t: '畫面還有很多空白,背景也畫一畫會更完整。' });
  }
  /* ★ v1.1.0 第 16 項:系統評分防取巧 — 要有「主角」(明暗有變化、形狀有變化)才給 3★;
     只塗幾條色帶/幾塊方塊(例如五條灰、兩塊互補色)最多 2★,剩下交給老師加減分 */
  if(stars === 3 && task !== 'dots' && task !== 'media3' && !(task === 'thirds' && tl && tl.ok)){ var sj = subjectCheck(img); if(!sj.ok){ stars = 2; card.push({ ok: 0, t: sj.why }); } }
  if(img.layers >= 2) card.push({ ok: 1, t: '用了 ' + img.layers + ' 個圖層分開畫,很有規劃!' });
  return { stars: stars, card: card };
}
/* ★ v1.2.4(2026-11-19・老師「三分法判定有問題,放寬:中間有人物或動物形狀的主角、周圍有色塊背景就算通過」)
   原本整張畫的「顏色重心」會被塗滿的藍天綠地拉走,主角畫在中間的作品永遠不過。
   這裡改成先分出背景色塊(面積大、塞滿外框、碰到畫面兩個邊以上),剩下的非白色像素連成一塊當主角:
   主角(人物、動物或物品)面積 1.5%~55%、不太小,而且不貼在畫面邊緣 ⇒ 通過。
   回傳 { ok, cx, cy, why }(cx/cy = 主角重心,0~1) */
function thirdsLoose(img){
  var w = img.w, h = img.h, n = w * h, d = img.d.data, key = new Array(n), B = {}, i, k, x, y, r, g, b, o, bgCol = 0, isBg = {}, ok;
  for(i = 0; i < n; i++){ r = d[i * 4]; g = d[i * 4 + 1]; b = d[i * 4 + 2];
    k = (r > 232 && g > 232 && b > 232) ? 'W' : ((r >> 6) + '_' + (g >> 6) + '_' + (b >> 6)); key[i] = k;
    x = i % w; y = (i - x) / w; o = B[k];
    if(!o) o = B[k] = { c: 0, x0: w, x1: 0, y0: h, y1: 0, s: 0 };
    o.c++; if(x < o.x0) o.x0 = x; if(x > o.x1) o.x1 = x; if(y < o.y0) o.y0 = y; if(y > o.y1) o.y1 = y;
    if(x === 0) o.s |= 1; if(x === w - 1) o.s |= 2; if(y === 0) o.s |= 4; if(y === h - 1) o.s |= 8; }
  function sides(s){ return (s & 1 ? 1 : 0) + (s & 2 ? 1 : 0) + (s & 4 ? 1 : 0) + (s & 8 ? 1 : 0); }
  for(k in B){ if(!B.hasOwnProperty(k)) continue; o = B[k];
    if(k === 'W' || (o.c >= n * 0.05 && o.c / ((o.x1 - o.x0 + 1) * (o.y1 - o.y0 + 1)) >= 0.45 && sides(o.s) >= 2)){ isBg[k] = 1; if(k !== 'W') bgCol += o.c; } }
  if(bgCol < n * 0.25) return { ok: false, why: '背景還沒塗上顏色,把天空、地面等背景用色塊塗滿。' };
  /* 背景色塊的平均色;跟某個背景色很接近、或落在兩個背景色之間(交界的反鋸齒混色)的像素也算背景 */
  var bcs = [], sum = {}, nbBg = new Array(n);
  for(i = 0; i < n; i++){ k = key[i]; if(!isBg[k]) continue; o = sum[k] || (sum[k] = [0, 0, 0, 0]); o[0] += d[i * 4]; o[1] += d[i * 4 + 1]; o[2] += d[i * 4 + 2]; o[3]++; }
  for(k in sum){ if(sum.hasOwnProperty(k)) bcs.push([sum[k][0] / sum[k][3], sum[k][1] / sum[k][3], sum[k][2] / sum[k][3]]); }
  function segD(px, py, pz, A2, B2){ var vx = B2[0] - A2[0], vy = B2[1] - A2[1], vz = B2[2] - A2[2], L2 = vx * vx + vy * vy + vz * vz, t = L2 ? ((px - A2[0]) * vx + (py - A2[1]) * vy + (pz - A2[2]) * vz) / L2 : 0; t = Math.max(0, Math.min(1, t));
    return Math.sqrt(Math.pow(px - A2[0] - vx * t, 2) + Math.pow(py - A2[1] - vy * t, 2) + Math.pow(pz - A2[2] - vz * t, 2)); }
  for(i = 0; i < n; i++){ if(isBg[key[i]]){ nbBg[i] = 1; continue; } r = d[i * 4]; g = d[i * 4 + 1]; b = d[i * 4 + 2];
    for(var u = 0; u < bcs.length && !nbBg[i]; u++){ for(var v = u; v < bcs.length; v++){ if(segD(r, g, b, bcs[u], bcs[v]) < 45){ nbBg[i] = 1; break; } } } }
  /* 只有 1~2 格寬的細縫(色塊交界、雜點)不算主角:主角像素周圍 8 格至少要有 3 格也是主角 */
  var fg = new Array(n);
  for(y = 0; y < h; y++){ for(x = 0; x < w; x++){ i = y * w + x; if(nbBg[i]) continue; var nn = 0;
    for(var ey = -1; ey <= 1; ey++){ for(var ex = -1; ex <= 1; ex++){ var x2 = x + ex, y2 = y + ey; if((ex || ey) && x2 >= 0 && y2 >= 0 && x2 < w && y2 < h && !nbBg[y2 * w + x2]) nn++; } }
    if(nn >= 3) fg[i] = 1; } }
  /* 主角像素 = 不是背景色塊、也不是白紙;取最大的一塊(8 連通),再把貼在它旁邊的小塊(頭髮、斑點)併進來 */
  var lab = new Array(n), comps = [], st, p, c, best = -1, bc = 0;
  for(i = 0; i < n; i++){ if(lab[i] || !fg[i]) continue; c = { c: 0, x0: w, x1: 0, y0: h, y1: 0, sx: 0, sy: 0, s: 0 }; comps.push(c); lab[i] = comps.length; st = [i];
    while(st.length){ p = st.pop(); x = p % w; y = (p - x) / w; c.c++; c.sx += x; c.sy += y; if(x < c.x0) c.x0 = x; if(x > c.x1) c.x1 = x; if(y < c.y0) c.y0 = y; if(y > c.y1) c.y1 = y;
      if(x === 0) c.s |= 1; if(x === w - 1) c.s |= 2; if(y === 0) c.s |= 4; if(y === h - 1) c.s |= 8;
      for(var dy = -1; dy <= 1; dy++){ for(var dx = -1; dx <= 1; dx++){ var xx = x + dx, yy = y + dy, q; if(xx < 0 || yy < 0 || xx >= w || yy >= h) continue; q = yy * w + xx; if(!lab[q] && fg[q]){ lab[q] = comps.length; st.push(q); } } } } }
  for(i = 0; i < comps.length; i++){ if(comps[i].c > bc){ bc = comps[i].c; best = i; } }
  if(best < 0 || bc < n * 0.015) return { ok: false, why: '還看不出主角,在背景上畫一個清楚的主角(人物、動物或物品都可以)。' };
  var m = comps[best], mx = Math.max(2, Math.round(w * 0.04)), my = Math.max(2, Math.round(h * 0.04)), S = { c: 0, x0: m.x0, x1: m.x1, y0: m.y0, y1: m.y1, sx: 0, sy: 0, s: 0 }, inS = {};
  for(i = 0; i < comps.length; i++){ c = comps[i]; if(i !== best && (c.x1 < m.x0 - mx || c.x0 > m.x1 + mx || c.y1 < m.y0 - my || c.y0 > m.y1 + my)) continue;
    inS[i + 1] = 1; S.c += c.c; S.sx += c.sx; S.sy += c.sy; S.s |= c.s; if(c.x0 < S.x0) S.x0 = c.x0; if(c.x1 > S.x1) S.x1 = c.x1; if(c.y0 < S.y0) S.y0 = c.y0; if(c.y1 > S.y1) S.y1 = c.y1; }
  var bw = S.x1 - S.x0 + 1, bh = S.y1 - S.y0 + 1, fill = S.c / (bw * bh), cx = S.sx / S.c / w, cy = S.sy / S.c / h;
  if(S.c > n * 0.55) return { ok: false, why: '主角太大、把畫面都蓋住了,留一些背景色塊在主角四周。' };
  if(bw < w * 0.12 && bh < h * 0.15) return { ok: false, why: '主角太小了,畫大一點。' };
  if(sides(S.s) >= 2) return { ok: false, why: '主角貼到畫面邊邊了,把主角畫在畫面中間一點。' };
  /* ★ v1.2.4 第二輪(12:36 老師「主角也可以是物品」):拿掉「不能是方塊」「輪廓要有斜線圓弧」兩道檢查 ⇒ 房子、箱子、招牌等物品也算主角;
     只塗背景色帶的畫,色帶本身會碰到畫面兩邊被當成背景,所以仍然看不到主角、不會過 */
  void fill;
  ok = cx >= 0.15 && cx <= 0.85 && cy >= 0.12 && cy <= 0.88;
  if(!ok) return { ok: false, why: '主角太靠邊了,畫在畫面中間一點。' };
  return { ok: true, cx: cx, cy: cy };
}
/* 主角檢查:Sobel 邊緣方向要夠多樣(不能只有直線/橫線的色帶或方塊)、明暗至少跨 3 個區間 */
function subjectCheck(img){
  var w = img.w, h = img.h, d = img.d.data, L = new Array(w * h), i, x, y, gx, gy, m, ang, bins = [0, 0, 0, 0], edges = 0, lmin = 255, lmax = 0, bg = 0, nb = 0;
  for(i = 0; i < w * h; i++){ L[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]; if(L[i] < 244){ if(L[i] < lmin) lmin = L[i]; if(L[i] > lmax) lmax = L[i]; } }
  for(y = 1; y < h - 1; y++){ for(x = 1; x < w - 1; x++){ i = y * w + x;
    gx = L[i - w + 1] + 2 * L[i + 1] + L[i + w + 1] - L[i - w - 1] - 2 * L[i - 1] - L[i + w - 1];
    gy = L[i + w - 1] + 2 * L[i + w] + L[i + w + 1] - L[i - w - 1] - 2 * L[i - w] - L[i - w + 1];
    m = Math.abs(gx) + Math.abs(gy); if(m < 60) continue; edges++;
    ang = Math.atan2(gy, gx); if(ang < 0) ang += Math.PI; bins[Math.min(3, Math.floor((ang + Math.PI / 8) % Math.PI / (Math.PI / 4)))]++; } }
  for(i = 0; i < 4; i++){ if(bins[i] >= edges * 0.1) nb++; }
  bg = lmax - lmin;
  if(edges < w * h * 0.01) return { ok: false, why: '畫面裡看不太出形狀,畫一個清楚的主角(有輪廓、有明暗)會更好。' };
  if(nb < 3) return { ok: false, why: '畫面大多是直直橫橫的色帶或方塊,畫一個有形狀變化的主角(像蘋果、房子、人物)才能拿 3 顆星。' };
  if(bg < 70) return { ok: false, why: '主角的明暗變化不夠,加一點亮面和暗面,主角會更突出。' };
  return { ok: true };
}
/* 點描:把畫面縮小後,數「分開的小色塊」(連通區);太大的連通區當成線條 */
function dotCount(img){
  var w = img.w, h = img.h, d = img.d.data, seen = new Array(w * h), i, n = 0, big = 0, painted = 0, st, p, cnt, x, y, hues = {}, r, g, b, mx, mn, hh;
  function isP(k){ return !(d[k * 4] > 235 && d[k * 4 + 1] > 235 && d[k * 4 + 2] > 235); }
  /* ★ v1.2.4 第二輪(老師「其他作圖考驗也檢查判定」):原本面積 >60 格(畫布上直徑約 65px)一律當線條 ⇒ 粗細調大的點、
     或像秀拉那樣點跟點連在一起,都被說成「連在一起的線條」0★。改成先收集每一塊,再看形狀:
     · 圓圓的一塊(外框長寬比 ≤1.8、填滿率 ≥0.5)= 1 個點(不管多大,只要不超過畫面 4%)
     · 不太細長、還算飽滿(長寬比 ≤3、填滿率 ≥0.35)= 一堆連在一起的點 ⇒ 用「一般點的面積」估算有幾個
     · 細長或空心的(線條、輪廓)、或超過畫面 4% 的大色塊 ⇒ 才算線條 */
  var blobs = [], areas = [], bx0, bx1, by0, by1, bwB, bhB, elB, flB, med, j2;
  for(i = 0; i < w * h; i++){ if(seen[i] || !isP(i)) continue;
    st = [i]; seen[i] = 1; cnt = 0; var bestP = i, bestS = -1, ss, hb = {}, nhb = 0, hk; bx0 = w; bx1 = 0; by0 = h; by1 = 0;
    while(st.length){ p = st.pop(); cnt++; x = p % w; y = (p - x) / w; if(x < bx0) bx0 = x; if(x > bx1) bx1 = x; if(y < by0) by0 = y; if(y > by1) by1 = y;
      ss = Math.max(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]) - Math.min(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]); if(ss > bestS){ bestS = ss; bestP = p; }
      if(nhb < 3){ hk = ss > 60 ? (d[p * 4] >= d[p * 4 + 1] ? (d[p * 4] >= d[p * 4 + 2] ? (d[p * 4 + 1] > d[p * 4 + 2] ? 'ry' : 'rm') : 'b') : (d[p * 4 + 1] >= d[p * 4 + 2] ? 'g' : 'b')) : (Math.max(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]) < 110 ? 'k' : ''); if(hk && !hb[hk]){ hb[hk] = 1; nhb++; } }   /* ★ v1.3.3 這一塊裡有幾種顏色(粗分) */   /* 用這一點裡最鮮豔的像素判斷顏色(邊緣反鋸齒比較淡) */
      if(x > 0 && !seen[p - 1] && isP(p - 1)){ seen[p - 1] = 1; st.push(p - 1); } if(x < w - 1 && !seen[p + 1] && isP(p + 1)){ seen[p + 1] = 1; st.push(p + 1); }
      if(y > 0 && !seen[p - w] && isP(p - w)){ seen[p - w] = 1; st.push(p - w); } if(y < h - 1 && !seen[p + w] && isP(p + w)){ seen[p + w] = 1; st.push(p + w); } }
    painted += cnt; if(cnt < 2) continue;
    bwB = bx1 - bx0 + 1; bhB = by1 - by0 + 1; elB = Math.max(bwB, bhB) / Math.min(bwB, bhB); flB = cnt / (bwB * bhB);
    blobs.push({ c: cnt, p: bestP, hb: nhb >= 2 ? hb : null, k: cnt > w * h * 0.06 ? (cnt <= w * h * 0.3 && elB <= 3 && flB >= 0.45 && nhb >= 2 ? 'grp' : 'big') : (cnt <= 80 || (elB <= 2 && flB >= 0.45) ? 'dot' : (elB <= 4 && flB >= 0.28 ? 'grp' : 'big')) }); }   /* ★ v1.3.3 秀拉那種密密麻麻、點跟點黏在一起的一大片:只要不細長、有 2 種以上顏色混在一起,就當成「一群點」估算個數 */   /* ★ v1.3.3 放寬:單點 ≤80 格或長寬比 ≤2、一堆點長寬比 ≤4 填滿率 ≥0.28、大色塊門檻 4%→6% */
  for(j2 = 0; j2 < blobs.length; j2++){ if(blobs[j2].k === 'dot') areas.push(blobs[j2].c); }
  areas.sort(function(a, b2){ return a - b2; }); med = areas.length ? Math.max(4, areas[Math.floor(areas.length / 2)]) : 30;
  for(j2 = 0; j2 < blobs.length; j2++){ cnt = blobs[j2].c;
    if(blobs[j2].k === 'big'){ big += cnt; continue; }
    n += blobs[j2].k === 'grp' ? Math.max(2, Math.round(cnt / med)) : 1;
    if(blobs[j2].hb && blobs[j2].k === 'grp'){ for(hk in blobs[j2].hb){ if(blobs[j2].hb.hasOwnProperty(hk)) hues['m' + hk] = 1; } }   /* ★ v1.3.3 黏在一起的一群彩色點:裡面每種顏色都算 */
    r = d[blobs[j2].p * 4]; g = d[blobs[j2].p * 4 + 1]; b = d[blobs[j2].p * 4 + 2]; mx = Math.max(r, g, b); mn = Math.min(r, g, b); if(mx - mn <= 40){ hues[mx < 110 ? 'k' : 'g'] = 1; } else {   /* ★ v1.3.3 黑色/灰色點也算一種顏色 */ hh = hex2hsv('#' + ('0' + r.toString(16)).slice(-2) + ('0' + g.toString(16)).slice(-2) + ('0' + b.toString(16)).slice(-2)).h; hues[Math.floor(((hh + 15) % 360) / 30)] = 1; } }
  return { n: n, lines: painted ? big / painted : 0, hues: Object.keys(hues).length };
}

/* ══ 🎨 個人畫室 ══ */
/* ★ v1.4.4 打開前先確認雲端最新進度(最多等 8 秒):雲端較新 ⇒ 讀下載好的那份;否則用這台的 rec */
function artFresh(id, rec, go){ var uid = A.uid, done = false; try{ if(B.loading) B.loading(true); }catch(e){}
  artPull(id, +(rec && rec.t) || 0, function(n){ if(done) return; done = true; try{ if(B.loading) B.loading(false); }catch(e){}
    if(A.uid !== uid) return;
    if(!n){ go(rec); return; }
    idbGet(uid + '|' + id, function(x){ if(A.uid !== uid) return; if(x && x.uid === uid && x.layers && x.layers.length){ toast('☁ 已換成雲端上最新的進度(' + (x.stamp || fmtStamp(x.t)) + ')'); go(x); } else go(rec); }); }); }
function studioOpen(){
  idbGet(A.uid + '|sdraft', function(sd){ var ok = sd && sd.uid === A.uid && sd.layers && sd.layers.length;
    var sd2 = ok ? sd : null;
    if(A.guest) studioOpen2(sd2, 0);
    else idbList('guest|w', function(gl){ var n = 0, i; for(i = 0; i < gl.length; i++){ if(gl[i] && gl[i].uid === 'guest' && gl[i].id) n++; } studioOpen2(sd2, n); });   /* ★ v1.4.13 這台有沒有訪客作品 */
    /* ★ v1.4.4 別台有比較新的「還沒儲存的畫」⇒ 背景下載後畫室重畫一次 */
    if(!A.cv) artPull('sdraft', ok ? (+sd.t || 0) : 0, function(n){ if(n && $('art-cs') && !A.cv && !$('art-cv')){ modalClose(); studioOpen(); } }); });
}
/* ★ v1.641.0(2026-12-11・老師「要,也做」)學生在 🎨 畫室看得到美術老師對創藝作業/作品的評分:
   讀 artSubmissions where uid==自己(規則本來就允許本人讀)、只取 kind:'art';成績只在老師勾「讓學生看到成績」時顯示。 */
function artTgStars(n){ var s = '', i; n = n | 0; for(i = 1; i <= 5; i++) s += i <= n ? '⭐' : '☆'; return s; }
function artTgLine(g){ var a = []; if(!g) return ''; if(g.sc != null && g.sc !== '' && g.show !== false) a.push('<b>' + esc(g.sc) + ' 分</b>'); if((g.st | 0) > 0) a.push(artTgStars(g.st)); if(g.yr) a.push(esc(g.yr) + ' 學年度');
  return a.join(' ') + (g.tip ? '<br>💬 ' + esc(g.tip) : ''); }
function artTgPaint(){
  var fb = B.fbNow ? B.fbNow() : null, uid = A.uid;
  if(A.guest || !fb || !uid || !$('art-tgr')) return;
  Promise.all([fb.db.collection('artSubmissions').where('uid', '==', uid).get(), fb.db.collection('gameConfig').doc('artTeachers').get().then(function(d){ return (d && d.exists && (d.data() || {}).list) || {}; }, function(){ return {}; })]).then(function(r){
    var el = $('art-tgr'), L = r[1], a = [], h = '';
    if(!el || A.uid !== uid) return;
    r[0].forEach(function(d){ var x = d.data() || {}; if(x.kind === 'art') a.push(x); });
    if(!a.length){ el.style.display = 'none'; return; }
    a.sort(function(p, q){ return ((q.at && q.at.toMillis ? q.at.toMillis() : 0) - (p.at && p.at.toMillis ? p.at.toMillis() : 0)); });
    a.forEach(function(x){ var tn = (L[x.tk] && L[x.tk].nm) || (x.g && x.g.nm) || '美術老師', g = x.g && (x.g.ver | 0) === (x.ver | 0) ? x.g : null;
      h += '<div style="display:flex;gap:1.2vmin;align-items:flex-start;margin-top:.8vmin">' + (x.th ? '<img src="' + esc(x.th) + '" style="width:12vmin;aspect-ratio:4/3;object-fit:contain;background:#fff;border-radius:.8vmin;flex:none" alt="">' : '')
        + '<div>📥 <b>' + esc(x.title || '作品') + '</b>(交給 ' + esc(tn) + ((x.ver | 0) > 1 ? '・第 ' + (x.ver | 0) + ' 版' : '') + ')<br>'
        + (g ? '🧑‍🏫 ' + artTgLine(g) : (x.pg ? '⏳ 新版等老師評分<br><small>舊版評分:' + artTgLine(x.pg) + '</small>' : '⏳ 老師還沒評分')) + '</div></div>'; });
    el.innerHTML = '🧑‍🏫 <b>美術老師的評分</b>' + h; el.style.display = '';
  }, function(){ var el = $('art-tgr'); if(el) el.style.display = 'none'; });
}
/* ★ v1.4.48(2026-12-25・老師「自由創作新增上限10張作品。玩家如滿了可以傳去美術工作坊」)
   只擋「開新畫布」;已經超過 10 件的學生,原本的作品全部留著、照樣能打開修改,不刪任何東西。滿了 ⇒ 選一件搬去美術設計師(原本的搬移流程:先確認雲端存好才移走)。 */
var WK_MAX = 10;
function wkMine(list){ var a = [], i; for(i = 0; i < list.length; i++) if(list[i] && list[i].uid === A.uid && list[i].id) a.push(list[i]); return a; }
function wkFull(list){ var a = wkMine(list), h, i;
  h = '<h3>🎨 畫室滿了(' + a.length + ' / ' + WK_MAX + ' 件)</h3><p style="margin:.4vmin 0">' + esc(T({ c: '畫室最多放 ' + WK_MAX + ' 件作品。選一件傳去「美術設計師」,就能空出位置開新畫布;不要的作品也可以在畫室按 🗑 刪掉。', p: '畫室上限 ' + WK_MAX + ' 件。請選擇作品搬移至「美術設計師」,或於畫室刪除不需要的作品。' })) + '</p>'
    + '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(20vmin,1fr));gap:1.2vmin;max-height:46vh;overflow:auto">';
  for(i = 0; i < a.length; i++) h += '<button type="button" class="abtn ghost" data-fw="' + esc(a[i].id) + '" style="display:flex;flex-direction:column;align-items:center;gap:.6vmin;padding:1vmin"><img src="' + a[i].thumb + '" alt="" style="width:100%;aspect-ratio:4/3;object-fit:contain;background:#fff;border-radius:.8vmin"><span style="font-size:max(12px,1.9vmin)">' + esc(isDraftW(a[i]) ? draftNm(a[i]) : (a[i].title || '我的作品')) + '</span><span style="font-size:max(12px,1.9vmin);color:#1d5fa8">🚚 傳去美術設計師</span></button>';
  modal(h + '</div>', [{ t: '回畫室', cls: 'ghost', cb: studioOpen }], { onOpen: function(m){ m.addEventListener('click', function(ev){ var t = upFind(ev.target, 'data-fw'), j; if(!t) return; ev.stopPropagation(); for(j = 0; j < a.length; j++) if(a[j].id === t.getAttribute('data-fw')){ wkToDsg(a[j], true); return; } }); } }); }
/* ★ v1.4.53(2026-12-28・老師「讓所有學生有兩個不同進度的備份可以選擇要留哪一個」)🕘 另一個進度:
   雲端每件作品多留一份「被換掉前的那一份」(_alt_),這裡把兩份並排(縮圖、存檔時間、筆畫數)給學生選。
   選「換成這一份」⇒ 那一份變成現在的作品,原本這份搬去當另一個進度(兩份都還在,可以再換回來)。 */
function wkAltCard(r, head, btn){ var th = r.thumb || (r.layers && r.layers[r.layers.length - 1]) || '';
  return '<div class="lvcard" style="flex:1;min-width:0;flex-direction:column;align-items:stretch;margin:0"><div style="font-weight:900;font-size:max(12px,2.2vmin)">' + head + '</div>'
    + '<img src="' + th + '" alt="" style="width:100%;aspect-ratio:4/3;object-fit:contain;background:#fff;border-radius:1vmin;margin-top:.6vmin">'
    + '<div style="font-size:max(12px,1.9vmin);color:#6b6178;margin-top:.5vmin">💾 ' + esc(r.stamp || fmtStamp(r.t)) + '</div>'
    + '<div style="font-size:max(12px,1.9vmin);color:#6b6178">' + (r.ops > 0 && !r.ops0 ? '✋ ' + (r.ops | 0) + ' 筆' : '✋ 沒有記筆畫數') + '・' + ((r.layers || []).length) + ' 個圖層</div>' + btn + '</div>'; }
function wkAlt(rec){ var uid = A.uid; csNow();
  if(A.guest || !A.cs || !A.cs.altGet){ toast('登入後才有雲端的另一個進度'); return; }
  modal('<h3>🕘 另一個進度</h3><p>☁ 正在看雲端有沒有這件作品的另一個進度…</p>', [{ t: '回畫室', cls: 'ghost', cb: studioOpen }]);
  A.cs.altGet(rec.id, function(alt, e){ if(A.uid !== uid || !$('art-modal')) return;
    if(!alt){ modal('<h3>🕘 另一個進度</h3><p>' + (e ? '現在連不上雲端,等一下再試。' : '這件作品現在只有一個進度。<br>之後每次再畫、存檔,雲端都會幫你多留一份「上一個進度」,畫壞了或進度不見時可以來這裡換回來。') + '</p>', [{ t: '回畫室', cls: 'ghost', cb: studioOpen }]); return; }
    var nm = isDraftW(rec) ? draftNm(rec) : (rec.title || '我的作品');
    modal('<h3>🕘 「' + esc(nm) + '」的兩個進度</h3><p style="margin:.4vmin 0">' + esc(T({ c: '看看哪一份畫得比較多,選你要留下來繼續畫的。沒選到的那份不會刪掉,之後還可以再換回來。', p: '請選擇要保留的版本;未選的版本仍會保留,可再換回。' })) + '</p>'
      + '<div style="display:flex;gap:1.4vmin;align-items:stretch;margin-top:1vmin">'
      + wkAltCard(rec, '🅰 現在這份', '<button class="abtn go" data-ak="1" style="margin-top:.8vmin;font-size:max(12px,2.2vmin)">留現在這份</button>')
      + wkAltCard(alt, '🅱 另一個進度', '<button class="abtn" data-au="1" style="margin-top:.8vmin;font-size:max(12px,2.2vmin)">換成這一份</button>') + '</div>',
      [{ t: '回畫室', cls: 'ghost', cb: studioOpen }], { onOpen: function(m){ m.addEventListener('click', function(ev){
        if(upFind(ev.target, 'data-ak')){ ev.stopPropagation(); modalClose(); studioOpen(); return; }
        var b = upFind(ev.target, 'data-au'); if(!b || b.disabled) return; ev.stopPropagation(); b.disabled = true; b.textContent = '☁ 更換中…';
        A.cs.altUse(rec.id, function(okk){ if(A.uid !== uid) return; toast(okk ? '🕘 已換成另一個進度;原本那份還留著,可以再換回來' : '☁ 沒有換成功(連不上雲端),兩份都還在,等一下再試'); if($('art-modal')){ modalClose(); studioOpen(); } }); }); } }); }); }
function studioOpen2(sd, gwN){
  gwN = gwN | 0;
  idbList(A.uid + '|w', function(list){   /* ★ v1.4.10(2026-12-07・老師「創藝工坊全修」)第 11 項:手機直拿字太小 ⇒ 畫室字級加下限 max(12px,…);iPad 1.8vmin 以上本來就超過 12px,版面不變 */
    var h = '<h3>🎨 我的畫室 <span style="font-size:.72em;color:' + (wkMine(list).length >= WK_MAX ? '#c0392b' : '#6b6178') + '">' + wkMine(list).length + ' / ' + WK_MAX + ' 件</span></h3><p style="margin:0;color:#6b6178;font-size:2.2vmin;font-size:max(12px,2.2vmin)">' + (A.guest ? '訪客的作品只存在這台平板。' : '作品和設定會自動和雲端同步 ☁(換平板、平板被清掉都在);只有你登入時看得到。') + '</p>', i, w;
    csNow();
    h += '<div style="display:flex;gap:1vmin;flex-wrap:wrap;margin-top:1vmin;align-items:center"><button class="abtn ghost" data-wall="1" style="font-size:2.2vmin;font-size:max(12px,2.2vmin)">🖼 作品牆</button>' + (A.guest ? '' : '<button class="abtn ghost" data-cloud="1" style="font-size:2.2vmin;font-size:max(12px,2.2vmin)">☁ 立即同步</button><span id="art-cs" style="font-size:2vmin;font-size:max(12px,2vmin);color:#6b6178">' + esc((A.cs && A.cs.status().msg) || '') + '</span>') + '</div>';   /* ★ v1.1.8 自動同步;按鈕 = 手動保險 */
    if(A.cs && !A.guest) setTimeout(function(){ if(A.cs) A.cs.sync(false); }, 300);
    list.sort(function(a, b){ return b.t - a.t; });
    h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(24vmin,1fr));gap:1.4vmin;margin-top:1.4vmin">';
    if(sd) h += '<div class="scard" style="grid-column:1/-1;background:#fff3b0;display:flex;align-items:center;gap:1.4vmin;flex-wrap:wrap">🩹 <b>上次還沒儲存的畫</b>(🕘 ' + fmtStamp(sd.t) + ')<span style="flex:1"></span><button class="abtn go" data-sdr="1" style="font-size:2.2vmin;font-size:max(12px,2.2vmin)">接著畫</button><button class="abtn ghost" data-sdx="1" style="font-size:2.2vmin;font-size:max(12px,2.2vmin)">丟掉</button></div>';   /* ★ v1.1.3 第 13 項 */
    if(!A.guest && gwN > 0) h += '<div class="scard" style="grid-column:1/-1;background:#d8f0ff;display:flex;align-items:center;gap:1.4vmin;flex-wrap:wrap">👤 這台平板有 <b>' + gwN + '</b> 件「訪客」時畫的作品(沒有存到任何帳號)<span style="flex:1"></span><button class="abtn go" data-gmv="1" style="font-size:2.2vmin;font-size:max(12px,2.2vmin)">🔀 全部搬到我的帳號</button></div>';   /* ★ v1.4.13 訪客作品搬到自己帳號 */
    var hwShow = !A.guest && hwOpenList().length > 0;   /* ★ v1.4.12 老師有開作業上傳區 ⇒ 每件作品多一顆「📤 交作業」 */
    if(hwShow) h += '<div class="scard" style="grid-column:1/-1;background:#ffe2c6">📥 <b>老師開了作業</b>:' + hwOpenList().map(function(e){ return '「' + esc(e.title || '') + '」(' + evLeftTxt(e) + ')'; }).join('、') + '<br>在想交的作品按「📤 交作業」就會交給老師,截止前可以重交。</div>';
    if(!A.guest) h += '<div class="scard" id="art-tgr" style="grid-column:1/-1;background:#e6f7ea;display:none"></div>';   /* ★ v1.641.0 美術老師的評分 */
    h += '<button class="abtn go" data-new="1" style="min-height:18vmin;font-size:3vmin;font-size:max(12px,3vmin)">＋ 新畫布</button>';
    for(i = 0; i < list.length; i++){ w = list[i]; if(w.uid !== A.uid) continue;
      var wD = isDraftW(w);   /* ★ v1.620.0 草稿卡片:虛線框、「📝 草稿」暫名、沒有 📤 投稿/交作業 */
      h += '<div class="lvcard" style="flex-direction:column;align-items:stretch;margin:0' + (wD ? ';outline:.5vmin dashed #4a90d9;outline-offset:-.5vmin;background:#eef6ff' : '') + '"><img src="' + w.thumb + '" style="width:100%;aspect-ratio:4/3;object-fit:contain;background:#fff;border-radius:1vmin" alt=""><div style="font-size:1.9vmin;font-size:max(12px,1.9vmin);font-weight:900;margin-top:.5vmin;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">' + (wD ? '📝 ' + esc(draftNm(w)) : esc(w.title || '我的作品')) + '</div>' + (wD ? '<div style="font-size:1.8vmin;font-size:max(12px,1.8vmin);font-weight:900;color:#1d5fa8">草稿・還沒取名字</div>' : '') + '<div style="font-size:1.8vmin;font-size:max(12px,1.8vmin);color:#6b6178">💾 ' + esc(w.stamp || fmtStamp(w.t)) + (w.ops > 0 && !w.ops0 ? '・✋ ' + (w.ops | 0) + ' 筆' : '') + '</div><div style="display:flex;gap:.8vmin;margin-top:.8vmin"><button class="abtn go" data-open="' + w.id + '" style="flex:1;min-width:0;white-space:nowrap;padding-left:.6vmin;padding-right:.6vmin;font-size:2.2vmin;font-size:max(12px,2.2vmin)">開啟</button><button class="abtn ghost" data-ttl="' + w.id + '" title="' + (wD ? '取名字(變正式作品)' : '改名字') + '" style="padding-left:.7vmin;padding-right:.7vmin;font-size:2.2vmin;font-size:max(12px,2.2vmin)">✏️</button>' + (wD ? '' : '<button class="abtn ghost" data-sub="' + w.id + '" style="padding-left:.7vmin;padding-right:.7vmin;font-size:2.2vmin;font-size:max(12px,2.2vmin)">📤</button>') + '<button class="abtn ghost" data-del="' + w.id + '" style="padding-left:.7vmin;padding-right:.7vmin;font-size:2.2vmin;font-size:max(12px,2.2vmin)">🗑</button></div><div style="display:flex;gap:.6vmin;margin-top:.8vmin"><button class="abtn ghost" data-dl="' + w.id + '" title="把作品存成 PNG 圖片(可以去背)" style="flex:1;min-width:0;padding-left:.4vmin;padding-right:.4vmin;font-size:2vmin;font-size:max(11px,2vmin);background:rgba(40,150,90,.88);color:#fff">⬇️ ' + T({ c: '下載', p: '下載' }) + '</button><button class="abtn ghost" data-up="' + w.id + '" title="把這件作品馬上備份到自己帳號的雲端" style="flex:1;min-width:0;padding-left:.4vmin;padding-right:.4vmin;font-size:2vmin;font-size:max(11px,2vmin);background:rgba(50,120,210,.9);color:#fff">☁️ ' + T({ c: '上傳', p: '上傳' }) + '</button><button class="abtn ghost" data-mv="' + w.id + '" title="把這件作品轉移到別的帳號" style="flex:1;min-width:0;padding-left:.4vmin;padding-right:.4vmin;font-size:2vmin;font-size:max(11px,2vmin);background:rgba(130,80,200,.9);color:#fff">🔀 ' + T({ c: '轉移', p: '轉移' }) + '</button></div><button class="abtn ghost" data-dsg="' + w.id + '" title="把這件作品複製或搬移到美術設計師繼續畫" style="width:100%;margin-top:.6vmin;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-left:.4vmin;padding-right:.4vmin;font-size:2vmin;font-size:max(11px,2vmin);background:rgba(214,72,128,.92);color:#fff">🦸 ' + T({ c: '送到美術設計師', p: '送至美術設計師' }) + '</button>' + (A.guest ? '' : '<button class="abtn ghost" data-alt="' + w.id + '" title="雲端幫每件作品多留一份上一個進度,可以看、可以換回來" style="width:100%;margin-top:.6vmin;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-left:.4vmin;padding-right:.4vmin;font-size:2vmin;font-size:max(11px,2vmin)">🕘 ' + T({ c: '另一個進度', p: '另一個進度' }) + '</button>') + (hwShow && !wD ? '<button class="abtn ghost" data-hw="' + w.id + '" title="把這件作品交到老師開的作業" style="width:100%;margin-top:.6vmin;font-size:2.1vmin;font-size:max(12px,2.1vmin);background:rgba(230,120,40,.92);color:#fff">📤 ' + T({ c: '交作業', p: '繳交作業' }) + '</button>' : '') + (A.guest || !A.cs ? '' : '<div style="font-size:1.8vmin;font-size:max(12px,1.8vmin);color:#6b6178;margin-top:.4vmin">' + (A.cs.synced(w) ? '☁ 已同步' : '⏳ 等待上傳') + '</div>') + '</div>'; }
    h += '</div>';
    modal(h, [{ t: '回村子', cls: 'ghost' }], { onOpen: function(m){ setTimeout(artTgPaint, 200);   /* ★ v1.641.0 */
      /* ★ v1.4.10(2026-12-07・老師「創藝工坊全修」)第 6 項:接著畫時把打開當下的草稿(draftRec)交給畫布,✖ 放棄時用它還原 */
      function sdResume(){ artFresh('sdraft', sd, function(x){ canvasOpen({ title: x.title || '我的作品', ratio: x.ratio, layers: x.layers, lnames: x.lnames, lprops: x.lprops, workId: x.workId || '', ops: x.ops | 0, ops0: (x.ops == null || x.ops0) ? 1 : 0, fromDraft: true, draftRec: x, onClose: studioOpen }); }); }
      /* ★ v1.4.10(老師「創藝工坊全修」)第 1 項:「還沒儲存的畫」只有一格(uid|sdraft,雲端 id sdraft)⇒ 已有一張時,開新畫布/開別的作品前先問
         「接著畫上次的/丟掉上次的再開新的」,不會畫一筆 2.5 秒後就把舊的(連雲端)蓋掉。鍵和雲端 id 都不變,舊資料相容。 */
      function sdGuard(go){ if(!sd){ go(); return; }
        modal('<h3>🩹 還有一張沒儲存的畫</h3><p>上次的畫還沒按 💾 儲存(🕘 ' + esc(sd.stamp || fmtStamp(sd.t)) + ')。<br>還沒儲存的畫只能留一張,開新的會把上次那張蓋掉。要怎麼做?</p>',
          [{ t: '取消', cls: 'ghost', cb: studioOpen }, { t: '🎨 接著畫上次的', cb: sdResume },
           { t: '🗑 丟掉上次的,再開新的', cls: 'ghost', cb: function(){ confirmBox('確定丟掉上次還沒儲存的畫?(不能復原)', function(ok){ if(!ok){ studioOpen(); return; } sDraftCloudDel(); idbDel(A.uid + '|sdraft', function(){ sd = null; go(); }); }); } }]); }
      m.onclick = function(ev){ if(sd && upFind(ev.target, 'data-sdr')){ modalClose(); sdResume(); return; }
        if(sd && upFind(ev.target, 'data-sdx')){ confirmBox('丟掉這張還沒儲存的畫?(不能復原)', function(ok){ if(ok){ sDraftCloudDel(); idbDel(A.uid + '|sdraft', function(){ studioOpen(); }); } else studioOpen(); }); return; }
        var t = upFind(ev.target, 'data-new') || upFind(ev.target, 'data-open') || upFind(ev.target, 'data-del') || upFind(ev.target, 'data-sub') || upFind(ev.target, 'data-wall') || upFind(ev.target, 'data-cloud') || upFind(ev.target, 'data-dl') || upFind(ev.target, 'data-hw') || upFind(ev.target, 'data-up') || upFind(ev.target, 'data-mv') || upFind(ev.target, 'data-gmv') || upFind(ev.target, 'data-ttl') || upFind(ev.target, 'data-dsg') || upFind(ev.target, 'data-alt'), id, j, rec = null;
        if(!t) return;
        if((id = t.getAttribute('data-alt'))){ for(j = 0; j < list.length; j++) if(list[j].id === id) rec = list[j]; if(rec && rec.uid === A.uid) wkAlt(rec); return; }   /* ★ v1.4.53 🕘 另一個進度 */
        if(t.getAttribute('data-gmv')){ wkGuestMoveAll(); return; }   /* ★ v1.4.13 */
        if((id = t.getAttribute('data-dsg'))){ for(j = 0; j < list.length; j++) if(list[j].id === id) rec = list[j]; if(rec && rec.uid === A.uid) wkToDsg(rec); return; }   /* ★ v1.4.39 🦸 複製到美術設計師 */
        if((id = t.getAttribute('data-ttl'))){ for(j = 0; j < list.length; j++) if(list[j].id === id) rec = list[j]; if(rec && rec.uid === A.uid){ modalClose(); wkRename(rec, function(){ studioOpen(); }); } return; }   /* ★ v1.620.0 ✏️ 取名/改名 */
        if((id = t.getAttribute('data-up') || t.getAttribute('data-mv'))){ for(j = 0; j < list.length; j++) if(list[j].id === id) rec = list[j]; if(!rec || rec.uid !== A.uid) return; if(t.getAttribute('data-up')) wkUpload(rec); else wkMovePick(rec); return; }   /* ★ v1.4.13 ☁️ 上傳/🔀 轉移 */
        if((id = t.getAttribute('data-hw'))){ for(j = 0; j < list.length; j++) if(list[j].id === id) rec = list[j]; if(rec && rec.uid === A.uid) hwPick(rec); return; }   /* ★ v1.4.12 📤 交作業 */
        if((id = t.getAttribute('data-dl'))){ for(j = 0; j < list.length; j++) if(list[j].id === id) rec = list[j]; if(rec && rec.uid === A.uid) wkDownload(rec); return; }   /* ★ v1.3.5 ⬇️ 下載圖片 */
        if(t.getAttribute('data-wall')){ wallList(); return; }
        if(t.getAttribute('data-cloud')){ modalClose(); cloudRestore(); return; }
        if(t.getAttribute('data-new')){ if(wkMine(list).length >= WK_MAX){ wkFull(list); return; } modalClose(); sdGuard(ratioPick); return; }   /* ★ v1.4.10 第 1 項 */
        if((id = t.getAttribute('data-sub'))){ phase2('📤 投稿到創藝畫廊'); return; }
        if((id = t.getAttribute('data-del'))){ sfx('sfx2-a_trash', 0.5); /* ★ sfx2 (2026-12-10)作品集按 🗑 刪除改播 a_trash(原本只有點擊保底音) */ confirmBox('刪掉這件作品?(這台和雲端備份都會刪掉,不能復原)', function(ok){ if(ok){ cloudWorkDel(id); idbDel(A.uid + '|' + id, function(){ studioOpen(); }); } else studioOpen(); }); return; }
        id = t.getAttribute('data-open'); for(j = 0; j < list.length; j++) if(list[j].id === id) rec = list[j];
        if(rec && rec.uid === A.uid){ modalClose(); sdGuard(function(){ artFresh(rec.id, rec, function(x){ canvasOpen({ title: isDraftW(x) ? '' : x.title, draft: isDraftW(x), ratio: x.ratio, layers: x.layers, lnames: x.lnames, lprops: x.lprops, workId: x.id, ops: x.ops | 0, ops0: (x.ops == null || x.ops0) ? 1 : 0, onClose: studioOpen }); }); }); } };   /* ★ v1.4.10 第 1 項:先問上次沒儲存的畫 */   /* ★ v1.4.4 先抓雲端最新 */
    } });
  });
}
/* ══ ★ v1.3.5(2026-12-02・老師「創藝工坊的自由創作區的作品檔案庫,新增同美術設計師的『下載圖片』功能」)══
   跟美術設計師「我的作品」⬇️ 下載圖片同一套做法(designer dlWork/dlSave):
   wkCompose:把存檔的圖層 PNG 照畫布同樣的規則合成(透明度、混合模式、剪切遮罩群組 = canvasOpen 內 drawGroup 的離線版),原尺寸輸出。
   先把「透明背景/白色背景」兩張都做好(toBlob)才跳選擇視窗 ⇒ 按「下載」那一下直接存檔,不會因為等待被瀏覽器擋:
   · iPad/iPhone:系統分享選單 →「儲存影像」存到「照片」(或「儲存到檔案」);取消就什麼都不做
   · 電腦/Android:<a download> 存進瀏覽器的下載資料夾 */
function wkCompose(ims, pr, W, H, white){
  var c = document.createElement('canvas'), x, i = 0, e, j, g = null, gx, c3 = null, x3, p;
  c.width = W; c.height = H; x = c.getContext('2d');
  function P(k){ var o = (pr && pr[k] && typeof pr[k] === 'object') ? pr[k] : {}; return { a: typeof o.a === 'number' ? Math.max(0.1, Math.min(1, o.a)) : 1, bm: o.bm || 'source-over', clip: !!o.clip }; }
  function mk(){ var t = document.createElement('canvas'); t.width = W; t.height = H; return t; }
  if(white){ x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); }
  while(i < ims.length){
    e = i; while(e + 1 < ims.length && P(e + 1).clip) e++;
    p = P(i);
    if(!ims[i]){ i = e + 1; continue; }
    if(e === i){ x.globalAlpha = p.a; x.globalCompositeOperation = p.bm; x.drawImage(ims[i], 0, 0, W, H); }
    else {
      if(!g){ g = mk(); } gx = g.getContext('2d'); gx.globalAlpha = 1; gx.globalCompositeOperation = 'source-over'; gx.clearRect(0, 0, W, H); gx.drawImage(ims[i], 0, 0, W, H);
      for(j = i + 1; j <= e; j++){ if(!ims[j]) continue; var pj = P(j);
        if(pj.bm === 'source-over'){ gx.globalAlpha = pj.a; gx.globalCompositeOperation = 'source-atop'; gx.drawImage(ims[j], 0, 0, W, H); }
        else { if(!c3) c3 = mk(); x3 = c3.getContext('2d'); x3.globalAlpha = 1; x3.globalCompositeOperation = 'source-over'; x3.clearRect(0, 0, W, H); x3.globalAlpha = pj.a; x3.drawImage(ims[j], 0, 0, W, H); x3.globalAlpha = 1; x3.globalCompositeOperation = 'destination-in'; x3.drawImage(g, 0, 0); x3.globalCompositeOperation = 'source-over';
          gx.globalAlpha = 1; gx.globalCompositeOperation = pj.bm; gx.drawImage(c3, 0, 0); }
        gx.globalAlpha = 1; gx.globalCompositeOperation = 'source-over'; }
      x.globalAlpha = p.a; x.globalCompositeOperation = p.bm; x.drawImage(g, 0, 0); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    i = e + 1; }
  return c;
}
function wkIsIOS(){ var u = navigator.userAgent || ''; return /iP(ad|hone|od)/.test(u) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function wkDlName(w, clear){ var t = String(w.title || '我的作品').replace(/[\\\/:*?"<>|\s]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24) || '作品', d = new Date(); function z(v){ return (v < 10 ? '0' : '') + v; }
  return '小英雄_創藝_' + t + '_' + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + '-' + z(d.getHours()) + z(d.getMinutes()) + (clear ? '_去背' : '') + '.png'; }
function wkDlSave(blob, name){
  var f = null;
  function anchorDl(){ var u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; a.rel = 'noopener'; a.style.display = 'none'; document.body.appendChild(a); a.click();
    setTimeout(function(){ try{ URL.revokeObjectURL(u); }catch(e){} if(a.parentNode) a.parentNode.removeChild(a); }, 5000);
    toast(T({ c: '⬇️ 下載好了:' + name + '(在「下載」資料夾)', p: '⬇️ 已下載 ' + name + '(位於裝置「下載」資料夾)' })); }
  try{ f = new File([blob], name, { type: 'image/png', lastModified: now() }); }catch(e){ f = null; }
  if(wkIsIOS() && f && navigator.share && navigator.canShare && navigator.canShare({ files: [f] })){
    navigator.share({ files: [f], title: name }).then(function(){ toast(T({ c: '✅ 存好了!選「儲存影像」的在「照片」裡', p: '✅ 已儲存;選擇「儲存影像」者位於「照片」' })); }, function(e){ if(e && e.name === 'AbortError') return; anchorDl(); });
    return; }
  anchorDl();
}
function wkDownload(w){
  var srcs = (w && w.layers) || [], ims = [], n = 1, i, W = 0, H = 0, R = RATIOS[w && w.ratio];
  if(!srcs.length){ toast('這件作品讀不出來,沒辦法下載'); return; }
  toast(T({ c: '正在把作品做成圖片…', p: '正在輸出作品圖片…' }));
  function one(){ n--; if(n === 0) build(); }
  for(i = 0; i < srcs.length; i++){ (function(k){ var im; if(!srcs[k]) return; n++; im = new Image();
    im.onload = function(){ ims[k] = im; if(!W){ W = im.naturalWidth || im.width; H = im.naturalHeight || im.height; } one(); };
    im.onerror = function(){ ims[k] = null; one(); }; im.src = srcs[k]; })(i); }
  one();
  function build(){
    var cT, cW, B2 = {}, left = 2, pt = '', pw = '';
    if(!W && R){ W = R[0]; H = R[1]; }
    if(!W){ toast('這件作品讀不出來,沒辦法下載'); return; }
    try{ cT = wkCompose(ims, w.lprops, W, H, false); cW = wkCompose(ims, w.lprops, W, H, true); }catch(e){ toast('做圖片失敗,請再試一次'); return; }
    function got(k){ return function(b){ B2[k] = b; left--; if(left === 0) show(); }; }
    try{ cT.toBlob(got('t'), 'image/png'); cW.toBlob(got('w'), 'image/png'); }catch(e){ toast('這台裝置沒辦法輸出圖片'); return; }
    function show(){
      if(!B2.t || !B2.w){ toast('做圖片失敗,請再試一次'); return; }
      try{ pt = cT.toDataURL('image/png'); pw = cW.toDataURL('image/png'); }catch(e){}
      var clear = lsGet('art_dlbg') !== 'w', mm = null,
        pvS = 'display:block;width:100%;aspect-ratio:1/1;border:.4vmin solid #c9bfd6;border-radius:1.2vmin;overflow:hidden;',
        ck = 'background-color:#fff;background-image:linear-gradient(45deg,#ddd 25%,transparent 25%,transparent 75%,#ddd 75%),linear-gradient(45deg,#ddd 25%,transparent 25%,transparent 75%,#ddd 75%);background-size:2.4vmin 2.4vmin;background-position:0 0,1.2vmin 1.2vmin;',
        imS = 'width:100%;height:100%;object-fit:contain;display:block',
        lbS = 'flex:1 1 0;min-width:0;max-width:30vmin;display:flex;flex-direction:column;align-items:center;gap:.6vmin;cursor:pointer;font-weight:900;font-size:2.2vmin';
      modal('<h3>⬇️ ' + T({ c: '下載作品圖片', p: '下載作品圖片(PNG)' }) + '</h3><p style="margin:.4vmin 0">' + esc(w.title || '我的作品') + '(' + W + '×' + H + ')</p>'
        + '<div style="display:flex;gap:2vmin;justify-content:center;margin:1vmin 0">'
        + '<label style="' + lbS + '"><span style="' + pvS + ck + '"><img src="' + pt + '" alt="" style="' + imS + '"></span><span><input type="radio" name="art-dlbg" value="t"' + (clear ? ' checked' : '') + '> 🔲 ' + T({ c: '透明背景(去背)', p: '透明背景' }) + '</span></label>'
        + '<label style="' + lbS + '"><span style="' + pvS + 'background:#fff"><img src="' + pw + '" alt="" style="' + imS + '"></span><span><input type="radio" name="art-dlbg" value="w"' + (clear ? '' : ' checked') + '> ⬜ ' + T({ c: '白色背景', p: '白色背景' }) + '</span></label></div>'
        + '<p style="font-size:2vmin;color:#6b6178;margin:.4vmin 0">' + (wkIsIOS() ? T({ c: '📱 iPad:按下載會跳出選單,選「儲存影像」就存到「照片」;也可以選「儲存到檔案」。', p: 'iPad/iPhone:將開啟分享選單,選「儲存影像」存入「照片」,或「儲存到檔案」。' }) : T({ c: '💻 會存進這台裝置的「下載」資料夾。', p: '檔案將存入裝置的「下載」資料夾。' }))
        + '<br>' + T({ c: '透明背景:沒畫到的地方是空的,可以拿去疊在別的圖上。', p: '透明背景:未繪製區域為透明,便於疊圖使用。' }) + '</p>',
        [{ t: '取消', cls: 'ghost', cb: studioOpen }, { t: '⬇️ 下載', cb: function(){ var c = mm && mm.querySelector('input[name=art-dlbg]:checked'), k = c ? c.value : 't'; lsSet('art_dlbg', k); wkDlSave(B2[k], wkDlName(w, k === 't')); setTimeout(studioOpen, 400); } }],
        { onOpen: function(m){ mm = m; } });
    }
  }
}
/* ══ ★ v1.4.13(2026-12-07・老師「把訪客增加作品搬到自己帳號,作品檔案有 下載－上傳－轉移 三顆功能,轉移可選轉到哪一個帳號」)══
   作品在這台存成 IndexedDB 鍵「帳號|作品id」、紀錄 uid = 帳號(訪客 = 'guest');雲端同步(MG_CSYNC)只上傳 uid 等於目前登入帳號的作品。
   · ☁️ 上傳:這件馬上備份到自己帳號的雲端(訪客不能上傳,提示先轉移)
   · 🔀 轉移:選這台用過創藝工坊的帳號(art_accts)⇒ 作品改掛到那個帳號(移動,不是複製;原帳號雲端那份留墓碑刪掉);
     轉給自己 ⇒ 馬上上雲端;轉給別人 ⇒ 那個帳號在這台登入創藝工坊時自動上傳
   · 登入後畫室出現「這台有 N 件訪客作品 → 🔀 全部搬到我的帳號」(許宇慶案:在家用訪客畫的作品沒有存到帳號)
   Firestore/Storage 規則不用改(都是本人寫自己的 artWorks/{uid}) */
function acctList(){ try{ var a = JSON.parse(lsGet('art_accts') || '[]'); return Array.isArray(a) ? a.filter(function(x){ return x && x.u; }) : []; }catch(e){ return []; } }
function acctNote(u){ if(!u || !u.uid) return; var a = acctList().filter(function(x){ return x.u !== u.uid; }); a.unshift({ u: u.uid, n: String(uName(u) || u.email || '').slice(0, 40), t: now() }); lsSet('art_accts', JSON.stringify(a.slice(0, 30))); }
/* ★ v1.4.39(2026-12-23・老師「新增創意工坊的自由創作作品可以轉移到美術設計師的功能」)
   做法:讀這件作品的每個圖層 ⇒ 等比例縮放(完整放進去、置中、不變形、透明的地方照樣透明)到美術設計師的畫布大小 ⇒ 在美術設計師的本機作品庫(IndexedDB lxps_dsg)
   新增一件作品(新編號,格式跟美術設計師自己存的一模一樣:pls 各圖層、paint 合併圖、th 縮圖)。
   · 是「複製」:畫室原本這件完全不動。· 雲端:不直接寫雲端;下次打開美術設計師時由它原本的自動同步(MG_CSYNC designDrafts/<自己>)上傳 ⇒ 不需要改雲端規則。
   · 新編號 ⇒ 不會蓋到任何既有作品。· 玩家存檔(Firestore)完全沒碰,圖只在作品庫裡。· from = 來源記號(再按一次時提醒「已經複製過」)。
   DSGCP = 美術設計師的畫布大小/上限(要跟 minigame_designer_db.js 的 KINDS、DRAFT_MAX、designer.js 的 PL_MAX 一致;那邊有載入就用那邊的) */
var DSGCP = { MAX: 20, PL: 6, K: { skin: { n: '角色皮膚', e: '🦸', W: 756, H: 1080 }, deco: { n: '荒島裝飾', e: '🏝', W: 768, H: 768 } } };
function dsgCpConf(){ var G = window.DSG_DB, o = { MAX: DSGCP.MAX, PL: DSGCP.PL, K: DSGCP.K }; try{ if(G && G.KINDS && G.KINDS.skin && G.KINDS.deco){ o.K = G.KINDS; if(G.DRAFT_MAX > 0) o.MAX = G.DRAFT_MAX; } }catch(e){} return o; }
function dsgCpDb(cb){ var fin = false; function f(db){ if(fin){ try{ if(db) db.close(); }catch(e){} return; } fin = true; cb(db); }
  try{ var q = indexedDB.open('lxps_dsg', 1); q.onupgradeneeded = function(){ try{ q.result.createObjectStore('d'); }catch(e){} }; q.onsuccess = function(){ f(q.result); }; q.onerror = function(){ f(null); }; q.onblocked = function(){ f(null); }; setTimeout(function(){ f(null); }, 8000); }catch(e){ f(null); } }
function dsgCpList(db, pre, cb){ var out = [], fin = false; function f(ok){ if(fin) return; fin = true; cb(ok ? out : null); }
  try{ var tx = db.transaction('d'), rq = tx.objectStore('d').openCursor(window.IDBKeyRange ? IDBKeyRange.bound(pre, pre + '\uffff') : null);
    rq.onsuccess = function(){ var c = rq.result; if(!c){ f(true); return; } if(String(c.key).indexOf(pre) === 0 && c.value && c.value.d) out.push(c.value); c['continue'](); }; rq.onerror = function(){ f(false); }; tx.onabort = function(){ f(false); }; }catch(e){ f(false); } }
/* 合併圖/縮圖照「美術設計師」的疊圖算法(designer.js lyComp:剪切圖層 = 只留底下那一層有畫的地方,再用自己的透明度/混合模式疊上去)⇒ 作品區縮圖跟打開後看到的一樣。
   註:「剪切 + 底層半透明」這種組合,畫室和美術設計師的算法本來就不一樣,複製過去圖層內容不變,但看起來可能有一點差別 */
function dsgCpCompose(cvs, prs, W, H){ var c = document.createElement('canvas'), x, i, j, tmp = null, tx, src;
  c.width = W; c.height = H; x = c.getContext('2d');
  for(i = 0; i < cvs.length; i++){ src = cvs[i]; if(!src) continue;
    if(prs[i].clip){ j = i - 1; while(j >= 0 && prs[j].clip) j--; if(j < 0 || !cvs[j]) continue;
      if(!tmp){ tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; }
      tx = tmp.getContext('2d'); tx.globalAlpha = 1; tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, W, H); tx.drawImage(src, 0, 0); tx.globalCompositeOperation = 'destination-in'; tx.drawImage(cvs[j], 0, 0); tx.globalCompositeOperation = 'source-over'; src = tmp; }
    x.globalAlpha = prs[i].a; x.globalCompositeOperation = prs[i].bm; x.drawImage(src, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  return c; }
/* ★ v1.4.41(2026-12-23・總部「學生作品不可遺失:搬移的空窗要補」)
   原本:搬移一完成就刪畫室這件(雲端留刪除記號),但美術設計師的新作品要等「打開美術設計師」才上傳 ⇒ 中間平板被清掉就兩邊都沒有。
   現在(登入帳號):① 寫進美術設計師本機作品庫 ② 讀回來核對 ③ 在這一頁直接用同一個雲端同步引擎(MG_CSYNC,設定跟美術設計師自己的 csNow 一樣:
   同一個 pfx「dsgcs」、同一個雲端資料夾 designDrafts/<自己>、同一個本機作品庫)把那一件上傳,再跑一次同步把它登記到雲端清單 ④ 直接讀雲端清單 _sync.json
   確認真的有這一件 ⑤ 都成功才刪畫室這件。③④ 任何一步失敗、離線、35 秒沒回應 ⇒ 不刪畫室這件(等於複製),美術設計師那份下次打開時照常自動上傳。
   這個同步引擎只在搬移的這段時間有效(DSGUP.on),平常不會在畫室頁自己同步美術設計師的作品。訪客沒有雲端,維持原本做法。 */
var DSGUP = { on: false, cs: null, stale: [] };
function dsgUpPut(u, r, cb){ dsgCpDb(function(db){ if(!db){ cb(false); return; } try{ var tx = db.transaction('d', 'readwrite'), fin = false; tx.objectStore('d').put(r, u + '|' + r.id); tx.oncomplete = function(){ if(fin) return; fin = true; try{ db.close(); }catch(e){} cb(true); }; tx.onerror = tx.onabort = function(){ if(fin) return; fin = true; try{ db.close(); }catch(e){} cb(false); }; }catch(e2){ try{ db.close(); }catch(e3){} cb(false); } }); }
function dsgUpCs(){
  if(DSGUP.cs || !window.MG_CSYNC) return DSGUP.cs;
  DSGUP.cs = window.MG_CSYNC({ pfx: 'dsgcs',
    uid: function(){ return A.guest ? '' : (A.uid || ''); },
    ok: function(){ return DSGUP.on && A.on && !A.guest && ownerOk(); },
    base: function(u){ return 'designDrafts/' + u; },
    sto: sto,
    recT: function(r){ return +r.at || 0; },
    /* 跟美術設計師一樣:還沒確認過雲端的(staleBase)不進同步,而且當成「打開中」保護,不會被雲端版蓋掉 */
    listLocal: function(cb){ var u = A.uid; dsgCpDb(function(db){ if(!db){ cb([]); return; } dsgCpList(db, u + '|', function(a){ var o = [], st = [], i; try{ db.close(); }catch(e){} a = a || []; for(i = 0; i < a.length; i++){ if(a[i].uid !== u || !a[i].id) continue; if(a[i].staleBase) st.push(a[i].id); else o.push(a[i]); } DSGUP.stale = st; cb(o); }); }); },
    putLocal: function(r, cb){ if(!r.d){ cb(false); return; } r.uid = A.uid; dsgUpPut(A.uid, r, cb); },
    delLocal: function(id, cb){ var u = A.uid; dsgCpDb(function(db){ if(!db){ cb(); return; } try{ var tx = db.transaction('d', 'readwrite'); tx.objectStore('d')['delete'](u + '|' + id); tx.oncomplete = tx.onerror = tx.onabort = function(){ try{ db.close(); }catch(e){} cb(); }; }catch(e2){ try{ db.close(); }catch(e3){} cb(); } }); },
    keepCopy: function(r, cb){ if(!r || !r.d || r.uid !== A.uid){ cb(true); return; } var nr, u = A.uid; try{ nr = JSON.parse(JSON.stringify(r)); }catch(e){ cb(false); return; }
      nr.id = 'w' + now().toString(36) + (Math.random().toString(36) + '0000').slice(2, 6); nr.title = String(r.title || '作品').replace(/(副本)$/, '') + '(副本)'; nr.lock = ''; nr.sub = null; nr.back = null; delete nr.subPend; delete nr.staleBase; nr.at = now(); nr.stamp = fmtStamp(nr.at);
      dsgUpPut(u, nr, function(okk){ cb(!!okk && A.uid === u); }); },
    openId: function(){ return DSGUP.stale.length ? DSGUP.stale.slice() : ''; },
    setKeys: function(u){ return ['dsg_style', 'dsg_nolb', 'dsg_pc', 'dsg_pm', 'dsg_pxn', 'dsg_pen_' + u, 'dsg_tut_' + u, 'dsg_poses_' + u, 'dsg_rc_' + u]; },   /* 跟 designer.js 的 CS_SET + 個人鍵一致(同一份 localStorage) */
    onSet: function(){}, onStatus: function(){}, onPulled: function(){}
  });
  return DSGUP.cs;
}
/* 把剛寫進美術設計師作品庫的 rec 上傳雲端並確認清單有登記;cb(true/false)。只呼叫一次 cb */
function dsgUpNow(rec, uid, cb){
  var fin = false, tm, cs, t = +rec.at || 0;
  function end(okk){ if(fin) return; fin = true; clearTimeout(tm); DSGUP.on = false; cb(!!okk && A.uid === uid); }
  if(A.guest || !ownerOk()){ cb(false); return; }
  try{ if(typeof navigator !== 'undefined' && navigator.onLine === false){ cb(false); return; } }catch(e0){}
  DSGUP.on = true; cs = dsgUpCs(); if(!cs){ end(false); return; }
  tm = setTimeout(function(){ end(false); }, 35000);
  function verify(n){ if(fin) return;
    sto(function(s){ if(fin) return; if(!s || A.uid !== uid){ end(false); return; }
      try{ s.ref('designDrafts/' + uid + '/_sync.json').getDownloadURL().then(function(url){ return fetch(url, { cache: 'no-store' }); }).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(m){
          if(m && m.idx && (+m.idx[rec.id] || 0) >= t && !((m.del && +m.del[rec.id] || 0) >= t)){ end(true); return; }
          if(n > 0) setTimeout(function(){ verify(n - 1); }, 1500); else end(false);
        }, function(){ if(n > 0) setTimeout(function(){ verify(n - 1); }, 1500); else end(false); }); }catch(e){ end(false); } }); }
  try{ cs.reset(); }catch(e1){}
  cs.put(rec, function(okk){ if(fin) return; if(!okk){ end(false); return; }
    cs.sync(true, function(){ if(fin) return; setTimeout(function(){ verify(4); }, 500); }); });
}
function dsgCpGo(){ exitNow('minigame_index.html?mode=designer&from=art'); }
function wkToDsg(rec, mv){
  var uid = A.uid, du = A.guest ? 'guest' : A.uid, C = dsgCpConf(), nm = isDraftW(rec) ? draftNm(rec) : (rec.title || '我的作品');
  if(!rec || !rec.layers || !rec.layers.length){ toast('這件作品讀不出來,沒辦法複製'); return; }
  if(!A.guest && !ownerOk()){ toast('登入還在確認中,等一下再按'); return; }
  if(dsgLocked()){ modal('<h3>🔒 美術設計師還沒解鎖</h3><p>' + esc(T({ c: '要先解鎖「遊戲美術設計師」,才能把作品複製過去。作品會好好留在畫室,解鎖以後再來按就可以了。', p: '須先解鎖「遊戲美術設計師」才能複製作品;作品仍保留於畫室。' })) + '</p>', [{ t: '好', cls: 'ghost', cb: studioOpen }, { t: '🔍 看解鎖條件', cb: dsgLockPanel }]); return; }
  dsgCpDb(function(db){
    if(!db){ toast('這台裝置現在開不了美術設計師的作品庫,請再按一次'); return; }
    dsgCpList(db, du + '|', function(a){
      var n = 0, dup = 0, i, h;
      if(A.uid !== uid){ try{ db.close(); }catch(e){} return; }   /* 共用平板:查的時候換人了 ⇒ 不做 */
      if(!a){ try{ db.close(); }catch(e2){} toast('讀不到美術設計師的作品,請再按一次'); return; }
      for(i = 0; i < a.length; i++){ if(!a[i].lock) n++; if(a[i].from && a[i].from.art === rec.id) dup++; }
      if(n >= C.MAX){ try{ db.close(); }catch(e3){}   /* 滿了:說清楚,不失敗、不覆蓋 */
        modal('<h3>🦸 美術設計師的作品滿了</h3><p>' + esc(T({ c: '美術設計師「編輯中」的作品最多 ' + C.MAX + ' 件,現在已經有 ' + n + ' 件,放不下了。', p: '美術設計師編輯中作品上限為 ' + C.MAX + ' 件,目前已有 ' + n + ' 件。' })) + '</p><p>' + esc(T({ c: '先到美術設計師把不要的作品刪掉(按作品右上角的 ✕),再回來按一次。這件作品還在畫室,沒有被動到。', p: '請先至美術設計師刪除不需要的作品後再複製;本作品未變動。' })) + '</p>',
          [{ t: '好', cls: 'ghost', cb: studioOpen }, { t: '🦸 去美術設計師整理', cb: dsgCpGo }]); return; }
      var mode = mv ? 'move' : 'copy', mm = null, RB = 'flex:1 1 0;min-width:24vmin;text-align:left;border-radius:1.4vmin;padding:1vmin 1.4vmin;cursor:pointer;font:inherit;color:#2b2335;';
      h = '<h3>🦸 送到美術設計師</h3><div style="display:flex;gap:2vmin;align-items:center;flex-wrap:wrap"><img src="' + rec.thumb + '" alt="" style="width:20vmin;aspect-ratio:4/3;object-fit:contain;background:#fff;border:.3vmin solid #c9bfd6;border-radius:1vmin"><div style="flex:1;min-width:30vmin"><b>「' + esc(nm) + '」</b><br>'
        + esc(T({ c: '美術設計師會多出一件一樣的作品(每個圖層都留著),可以在那邊接著畫。', p: '將於「美術設計師」新增一件相同作品(保留各圖層),可繼續編輯。' })) + '</div></div>';
      h += '<p style="margin:1vmin 0 .4vmin;font-weight:900">' + esc(T({ c: '① 畫室這件要怎麼辦?', p: '① 畫室原作品' })) + '</p><div style="display:flex;gap:1.2vmin;flex-wrap:wrap">'
        + '<button type="button" data-dm="copy" style="' + RB + '"><b>📄 ' + esc(T({ c: '複製', p: '複製' })) + '</b><br><span style="font-weight:400">' + esc(T({ c: '畫室這件留著,兩邊各有一件。', p: '保留畫室原作品,兩處各一件。' })) + '</span></button>'
        + '<button type="button" data-dm="move" style="' + RB + '"><b>🚚 ' + esc(T({ c: '搬移', p: '搬移' })) + '</b><br><span style="font-weight:400">' + esc(T({ c: '畫室這件會移走,只留在美術設計師。', p: '畫室原作品將移除,僅保留於美術設計師。' })) + '</span></button></div>';
      if(dup) h += '<p style="background:#fff3b0;border-radius:1vmin;padding:1vmin 1.4vmin;font-weight:900">⚠️ ' + esc(T({ c: '這件作品之前已經複製過了,美術設計師裡還有 ' + dup + ' 件。再送一次會「再多一件」(不會蓋掉之前那件)。', p: '此作品先前已複製,美術設計師中尚有 ' + dup + ' 件;再次傳送將另增一件。' })) + '</p>';
      h += '<p style="margin:1vmin 0 .4vmin;font-weight:900">' + esc(T({ c: '② 要當成哪一種作品?(按下面的按鈕)', p: '② 作品類型(請按下方按鈕)' })) + '</p><p style="margin:0">' + esc(T({ c: '畫布形狀不一樣時,整張圖會完整縮小放在正中間,不會被拉扁。', p: '畫布比例不同時將等比例縮放置中。' })) + '</p>'
        + '<p style="font-size:2vmin;font-size:max(12px,2vmin);color:#6b6178;margin:.4vmin 0">' + esc(T({ c: '美術設計師編輯中的作品:' + n + ' / ' + C.MAX + ' 件。送過去的作品「操作次數」從 0 開始算(繳交前要在美術設計師裡繼續畫)。', p: '美術設計師編輯中作品:' + n + ' / ' + C.MAX + ' 件。傳送後的作品操作次數自 0 起算。' })) + (A.guest ? '<br>' + esc('現在是訪客:作品只存在這台平板。') : '') + '</p>';
      function modePaint(){ var bs = mm ? mm.querySelectorAll('[data-dm]') : [], q, on; for(q = 0; q < bs.length; q++){ on = bs[q].getAttribute('data-dm') === mode; bs[q].style.border = on ? '.5vmin solid ' + (mode === 'move' ? '#d2691e' : '#2f7de1') : '.3vmin solid #c9bfd6'; bs[q].style.background = on ? (mode === 'move' ? '#ffe8d2' : '#e3f0ff') : '#fff'; bs[q].setAttribute('aria-pressed', on ? 'true' : 'false'); } }
      function pick(kind){ return function(){ var K2 = C.K[kind];
        if(mode !== 'move'){ wkToDsgDo(rec, kind, C, db, uid, du, nm, false); return; }
        /* 搬移要再確認一次 */
        modal('<h3>🚚 確定要搬移嗎?</h3><p>' + esc(T({ c: '「' + nm + '」會搬到美術設計師,當成「' + K2.n + '」。', p: '「' + nm + '」將搬移至美術設計師(' + K2.n + ')。' })) + '</p><p style="background:#ffe8d2;border-radius:1vmin;padding:1vmin 1.4vmin;font-weight:900">⚠️ ' + esc(T({ c: '搬好以後,畫室裡的這一件就不在了(這台平板和雲端備份都會刪掉),之後只能在美術設計師打開。', p: '搬移完成後,畫室中的原作品(含雲端備份)將刪除,僅能於美術設計師開啟。' })) + '</p><p>' + esc(T({ c: '如果畫布形狀不一樣,搬過去的圖會縮小一點;想保留原本大小的那一件,請改選「複製」。', p: '若畫布比例不同,作品將等比例縮小;如需保留原尺寸版本,請改選「複製」。' })) + '</p>',
          [{ t: '取消', cls: 'ghost', cb: function(){ try{ db.close(); }catch(e5){} studioOpen(); } }, { t: '🚚 確定搬移', cb: function(){ wkToDsgDo(rec, kind, C, db, uid, du, nm, true); } }]); }; }
      modal(h, [{ t: '取消', cls: 'ghost', cb: function(){ try{ db.close(); }catch(e4){} studioOpen(); } },
        { t: C.K.skin.e + ' ' + esc(C.K.skin.n) + '(直的)', cb: pick('skin') }, { t: C.K.deco.e + ' ' + esc(C.K.deco.n) + '(正方形)', cb: pick('deco') }],
        { onOpen: function(m){ mm = m; modePaint(); m.addEventListener('click', function(ev){ var t = upFind(ev.target, 'data-dm'); if(!t) return; ev.stopPropagation(); mode = t.getAttribute('data-dm') === 'move' ? 'move' : 'copy'; modePaint(); }); } });
    });
  });
}
function wkToDsgDo(rec, kind, C, db, uid, du, nm, move){
  var srcs = rec.layers || [], ims = [], n = 1, i, W0 = 0, H0 = 0, R = RATIOS[rec.ratio], K = C.K[kind], bad = 0;
  function fail(msg){ try{ db.close(); }catch(e){} try{ if(B.loading) B.loading(false); }catch(e2){} modal('<h3>🦸 沒有' + (move ? '搬移' : '複製') + '成功</h3><p>' + esc(msg) + '</p><p>畫室這件原本的作品沒有被動到,可以再按一次。</p>', [{ t: '好', cb: studioOpen }]); }
  try{ if(B.loading) B.loading(true); }catch(e0){}
  toast(move ? T({ c: '正在搬到美術設計師…', p: '正在搬移至美術設計師…' }) : T({ c: '正在複製到美術設計師…', p: '正在複製至美術設計師…' }));
  function one(){ n--; if(n === 0) build(); }
  for(i = 0; i < srcs.length; i++){ (function(k){ var im; if(!srcs[k]) return; n++; im = new Image();
    im.onload = function(){ ims[k] = im; if(!W0){ W0 = im.naturalWidth || im.width; H0 = im.naturalHeight || im.height; } one(); };
    im.onerror = function(){ ims[k] = null; bad++; one(); }; im.src = srcs[k]; })(i); }
  one();
  function build(){
    var pr = rec.lprops || [], nmL = rec.lnames || [], list = [], sc, dw, dh, dx, dy, j, k, m, c, x, L, o, cvs = [], prs = [], pls = {}, lys = [], pc, tc, tx, ts, id, r2, th = '', paint = '';
    function P(q){ var p = (pr[q] && typeof pr[q] === 'object') ? pr[q] : {}; return { a: typeof p.a === 'number' ? Math.max(0.1, Math.min(1, p.a)) : 1, bm: p.bm || 'source-over', clip: !!p.clip, lk: !!p.lk, ref: !!p.ref }; }
    if(bad){ fail('有一個圖層的圖讀不出來。'); return; }   /* 寧可不複製,也不要少一層 */
    if(!W0 && R){ W0 = R[0]; H0 = R[1]; }
    if(!W0 || !K){ fail('這件作品讀不出來。'); return; }
    if(A.uid !== uid){ try{ db.close(); }catch(e){} try{ if(B.loading) B.loading(false); }catch(e2){} return; }
    try{
      /* 圖層比美術設計師的上限多(現在兩邊都是 6 層,正常不會發生)⇒ 最下面多出來的幾層先照原樣合成一層 */
      m = srcs.length > C.PL ? srcs.length - C.PL + 1 : 0;
      if(m){ list.push({ src: wkCompose(ims.slice(0, m), pr.slice(0, m), W0, H0, false), p: { a: 1, bm: 'source-over', clip: false, lk: false, ref: false }, n: '合併的圖層' }); }
      for(k = m; k < srcs.length; k++) list.push({ src: ims[k] || null, p: P(k), n: String(nmL[k] || ('圖層 ' + (k + 1))) });
      sc = Math.min(K.W / W0, K.H / H0); dw = Math.max(1, Math.round(W0 * sc)); dh = Math.max(1, Math.round(H0 * sc)); dx = Math.round((K.W - dw) / 2); dy = Math.round((K.H - dh) / 2);
      for(j = 0; j < list.length; j++){ L = list[j]; id = 'p' + (j + 1);
        c = document.createElement('canvas'); c.width = K.W; c.height = K.H; x = c.getContext('2d');
        if(L.src){ x.imageSmoothingEnabled = true; try{ x.imageSmoothingQuality = 'high'; }catch(eq){} x.drawImage(L.src, dx, dy, dw, dh); pls[id] = c.toDataURL('image/png'); }
        o = { id: id, k: 'p', n: L.n.slice(0, 12), vis: 1, a: L.p.a };
        if(L.p.bm !== 'source-over') o.bm = L.p.bm; if(L.p.clip && j > 0) o.clip = 1; if(L.p.lk) o.lk = 1; if(L.p.ref) o.ref = 1;
        lys.push(o); cvs.push(L.src ? c : null); prs.push({ a: L.p.a, bm: L.p.bm, clip: !!o.clip }); }
      lys.push({ id: 'o', k: 'o', n: '物件層', vis: 1, a: 1 });
      pc = dsgCpCompose(cvs, prs, K.W, K.H); paint = pc.toDataURL('image/png');
      ts = 200 / Math.max(K.W, K.H); tc = document.createElement('canvas'); tc.width = Math.max(1, Math.round(K.W * ts)); tc.height = Math.max(1, Math.round(K.H * ts)); tx = tc.getContext('2d'); tx.imageSmoothingEnabled = true; try{ tx.imageSmoothingQuality = 'high'; }catch(eq2){} tx.drawImage(pc, 0, 0, tc.width, tc.height); th = tc.toDataURL('image/png');
    }catch(eb){ fail('這台裝置的記憶體不夠,沒辦法轉換圖片。先關掉其他分頁再試一次。'); return; }
    r2 = { id: 'w' + now().toString(36) + (Math.random().toString(36) + '0000').slice(2, 6), uid: du, kind: kind, at: now(), stamp: fmtStamp(), title: isDraftW(rec) ? '' : String(rec.title || '').trim().slice(0, 10),   /* 美術設計師的作品名字最多 10 個字 */
      d: { v: 1, kind: kind, W: K.W, H: K.H, bt: 'boy', slots: {}, tint: {}, items: [], ops: 0, hd: 1, layers: lys, guide: null },
      pls: pls, paint: paint, th: th, lock: '', sub: null, back: null, from: { art: rec.id, t: now() } };
    try{ var t2 = db.transaction('d', 'readwrite'), fin = false; t2.objectStore('d').put(r2, du + '|' + r2.id);
      t2.oncomplete = function(){ if(fin) return; fin = true;
        if(!move){ try{ db.close(); }catch(e){} try{ if(B.loading) B.loading(false); }catch(e2){}
          modal('<h3>✅ 複製好了</h3><p>「' + esc(nm) + '」' + esc(T({ c: '已經複製到美術設計師,當成「' + K.n + '」。', p: '已複製至美術設計師(' + K.n + ')。' })) + '</p><p>' + esc(T({ c: '畫室這件原本的作品還在。', p: '畫室原作品已保留。' })) + (A.guest ? esc('現在是訪客,兩邊的作品都只存在這台平板。') : esc(T({ c: '打開美術設計師的時候,新作品會自動備份到你的雲端。', p: '開啟美術設計師時將自動同步至雲端。' }))) + '</p>',
            [{ t: '留在畫室', cls: 'ghost', cb: studioOpen }, { t: '🦸 去美術設計師看看', cb: dsgCpGo }]); return; }
        /* 搬移:先把剛存的那一件從美術設計師作品庫「讀回來」核對(編號、圖層數、每層的圖、合併圖都對),對了才刪畫室這件;
           刪除走原本刪作品的做法(cloudWorkDel 雲端留墓碑 + idbDel 本機),跟按 🗑 一樣。任何一步不對 ⇒ 不刪,原作留著 */
        var vfin = false; function vbad(){ if(vfin) return; vfin = true; fail('美術設計師那邊沒有確認存好,所以沒有搬(畫室這件還在)。'); }
        try{ var gq = db.transaction('d').objectStore('d').get(du + '|' + r2.id);
          gq.onerror = vbad;
          gq.onsuccess = function(){ var v = gq.result, kk, okv, nL = 0; if(vfin) return;
            okv = !!(v && v.id === r2.id && v.uid === du && v.d && v.d.layers && v.d.layers.length === lys.length && v.paint === paint && v.pls);
            if(okv){ for(kk in pls){ if(pls.hasOwnProperty(kk)){ nL++; if(v.pls[kk] !== pls[kk]) okv = false; } } }
            if(!okv){ vbad(); return; }
            if(A.uid !== uid){ vfin = true; try{ db.close(); }catch(e){} try{ if(B.loading) B.loading(false); }catch(e2){} return; }   /* 共用平板:這時換人了 ⇒ 不刪 */
            vfin = true; try{ db.close(); }catch(e3){}
            function delOrig(){ cloudWorkDel(rec.id);
              idbDel(uid + '|' + rec.id, function(){ try{ if(B.loading) B.loading(false); }catch(e4){}
                modal('<h3>✅ 搬好了</h3><p>「' + esc(nm) + '」' + esc(T({ c: '已經搬到美術設計師,當成「' + K.n + '」。', p: '已搬移至美術設計師(' + K.n + ')。' })) + '</p><p>' + esc(T({ c: '畫室裡的那一件已經移走了,之後請到美術設計師打開。', p: '畫室原作品已移除,請至美術設計師開啟。' })) + (A.guest ? esc('現在是訪客,作品只存在這台平板。') : esc(T({ c: '美術設計師那一份已經備份到你的雲端了。', p: '美術設計師的作品已備份至雲端。' }))) + '</p>',
                  [{ t: '留在畫室', cls: 'ghost', cb: studioOpen }, { t: '🦸 去美術設計師看看', cb: dsgCpGo }]); }); }
            if(A.guest){ delOrig(); return; }   /* 訪客沒有雲端:維持原本做法 */
            /* ★ v1.4.41 登入帳號:美術設計師那份先上雲端並確認,才刪畫室這件;沒確認 ⇒ 不刪(等於複製) */
            toast(T({ c: '☁ 正在把美術設計師那一份備份到雲端…', p: '☁ 正在備份至雲端…' }));
            dsgUpNow(v, uid, function(up){
              if(A.uid !== uid){ try{ if(B.loading) B.loading(false); }catch(e6){} return; }
              if(up){ delOrig(); return; }
              try{ if(B.loading) B.loading(false); }catch(e7){}
              modal('<h3>📄 已經複製過去了,畫室這件先留著</h3><p>「' + esc(nm) + '」' + esc(T({ c: '已經放進美術設計師(「' + K.n + '」),可以去那邊接著畫。', p: '已複製至美術設計師(' + K.n + ')。' })) + '</p><p style="background:#fff3b0;border-radius:1vmin;padding:1vmin 1.4vmin;font-weight:900">' + esc(T({ c: '但是現在連不上雲端,美術設計師那一份還沒備份好,所以畫室這一件先幫你留著,沒有移走。', p: '目前無法連線雲端,美術設計師的作品尚未備份,故畫室原作品暫予保留。' })) + '</p><p>' + esc(T({ c: '等網路好了、打開美術設計師讓它備份完,畫室這件如果不要了,再按 🗑 刪掉就可以。', p: '待網路恢復並於美術設計師完成同步後,可自行刪除畫室原作品。' })) + '</p>',
                [{ t: '好', cls: 'ghost', cb: studioOpen }, { t: '🦸 去美術設計師看看', cb: dsgCpGo }]); }); };
        }catch(ev2){ vbad(); } };
      t2.onerror = t2.onabort = function(){ if(fin) return; fin = true; fail('這台裝置的儲存空間可能滿了,存不進去。'); };
    }catch(ep){ fail('這台裝置的儲存空間可能滿了,存不進去。'); }
  }
}
function wkUpload(rec){
  if(A.guest || !user()){ modal('<h3>☁️ 上傳</h3><p>現在是<b>訪客</b>,作品只存在這台平板,不能上傳雲端。</p><p>請先登入自己的帳號,再回畫室按「🔀 全部搬到我的帳號」;或按這件作品的「🔀 轉移」選自己的帳號。</p>', [{ t: '好', cb: studioOpen }]); return; }
  if(!ownerOk()){ toast('登入還在確認中,等一下再按'); return; }
  csNow(); if(!A.cs){ toast('雲端還沒準備好,等一下再按'); return; }
  toast('☁️ 上傳中…');
  var done = false, wt = setTimeout(function(){ if(done) return; done = true; toast('📶 網路不穩,沒有上傳成功,請再按一次'); }, 25000);
  A.cs.put(rec, function(ok){ if(done) return; done = true; clearTimeout(wt); if(ok){ A.cloudOk = true; /* ★ sfx2 (2026-12-10)上傳不出聲(原 coin03) */ toast('☁️ 「' + (rec.title || '我的作品') + '」已上傳到你的雲端,換平板也找得到'); } else toast('📶 上傳失敗,請再按一次'); if($('art-cs') && !$('art-cv')){ modalClose(); studioOpen(); } });
}
function wkMovePick(rec){
  var me = A.guest ? '' : A.uid, a = acctList().filter(function(x){ return x.u !== rec.uid; }), h, i, u = user();
  if(me && me !== rec.uid && !a.some(function(x){ return x.u === me; })) a.unshift({ u: me, n: uName(u) });
  h = '<h3>🔀 轉移作品</h3><div style="text-align:center"><img src="' + rec.thumb + '" alt="" style="max-width:50%;max-height:26vmin;background:#fff;border:.4vmin solid #3a2f45;border-radius:1.2vmin"></div><p>要把「<b>' + esc(rec.title || '我的作品') + '</b>」轉到哪一個帳號?<br><span class="asub">' + (rec.uid === me ? '你帳號裡的作品轉給別人 = 送他一份副本,你自己的這件還在。' : '訪客作品轉移是「搬過去」,原本這裡就不會再有這件作品。') + '下面列的是在這台平板用過創藝工坊的帳號。</span></p>';
  if(!a.length) h += '<p class="bad">這台平板還沒有其他帳號用過創藝工坊。請要接收的同學先在這台登入、打開一次創藝工坊,再回來轉移。</p>';
  for(i = 0; i < a.length; i++) h += '<button class="abtn ' + (a[i].u === me ? 'go' : 'ghost') + '" data-mvto="' + i + '" style="display:block;width:100%;margin:.6vmin 0;text-align:left">👤 ' + esc(a[i].n || '(沒有名字的帳號)') + (a[i].u === me ? '(我自己)' : '') + '</button>';
  modal(h, [{ t: '取消', cls: 'ghost', cb: studioOpen }], { onOpen: function(m){ m.onclick = function(e){ var t = upFind(e.target, 'data-mvto'), x; if(!t) return; x = a[+t.getAttribute('data-mvto')]; if(!x) return;
    confirmBox('把「' + esc(rec.title || '我的作品') + '」轉給 <b>' + esc(x.n || '這個帳號') + '</b>?' + (x.u === me ? '' : (rec.uid === me ? '<br>會送對方一份副本(你的還在);對方在這台登入創藝工坊時會自動存到他的雲端。' : '<br>轉過去以後這裡就沒有了;對方在這台登入創藝工坊時會自動存到他的雲端。')), function(ok){ if(!ok){ studioOpen(); return; }
      wkMove(rec, x.u, function(r){ if(!r){ toast('轉移失敗,這台平板的空間可能不夠'); studioOpen(); return; } sfx('sfx-coin', 0.35); toast('🔀 已轉給 ' + (x.n || '對方') + (x.u === me ? ',也上傳到雲端了 ☁' : '')); studioOpen(); }); }); }; } });
}
/* 搬一件:放到目標帳號的鍵(id 撞到就換新 id)⇒ 刪掉原本的(原本是登入帳號 ⇒ 雲端那份也刪、留墓碑)⇒ 目標是自己 ⇒ 立刻上雲端。cb(新紀錄|null) */
function wkMove(rec, toUid, cb){
  var nr = {}, k, fromUid = rec.uid;
  for(k in rec){ if(rec.hasOwnProperty(k)) nr[k] = rec[k]; }
  nr.uid = toUid; nr.t = now(); nr.stamp = fmtStamp();
  idbGet(toUid + '|' + rec.id, function(ex){
    nr.id = ex ? ('w' + now().toString(36) + Math.random().toString(36).slice(2, 5)) : rec.id;
    idbPut(toUid + '|' + nr.id, nr, function(ok){
      if(!ok){ cb(null); return; }
      /* ★ v1.613.0(老師「要做」第 1 件:轉移會把自己帳號的作品送走、也能塞進別人帳號)自己帳號的作品轉給別人 ⇒ 改成「送一份副本」,自己那件留著(雲端也不刪);訪客作品照舊是搬 */
      if(fromUid === A.uid && !A.guest && toUid !== fromUid){ cb(nr); return; }
      idbDel(fromUid + '|' + rec.id, function(){
        if(fromUid === A.uid && !A.guest) cloudWorkDel(rec.id);
        if(toUid === A.uid && !A.guest) cloudWorkPut(nr);
        cb(nr);
      });
    });
  });
}
/* ★ v1.613.0(老師「要做」第 1 件:共用平板「全部搬」會把別人的訪客作品也搬走)改成「勾選自己畫的」:每件附縮圖和時間,預設都不勾,勾幾件搬幾件 */
function wkGuestMoveAll(){
  if(A.guest || !ownerOk()){ toast('要先登入自己的帳號'); return; }
  idbList('guest|w', function(gl){
    var a = gl.filter(function(r){ return r && r.uid === 'guest' && r.id; }), h, i;
    if(!a.length){ toast('這台沒有訪客作品了'); studioOpen(); return; }
    a.sort(function(x, y){ return (+y.t || 0) - (+x.t || 0); });
    h = '<h3>🔀 搬訪客作品到我的帳號</h3><p>這台平板上有 <b>' + a.length + '</b> 件「訪客」作品。<b>只勾你自己畫的</b>,別人畫的不要勾(共用平板上可能有同學的作品)。</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(20vmin,1fr));gap:1.2vmin;max-height:46vh;overflow:auto">';
    for(i = 0; i < a.length; i++) h += '<label style="display:flex;flex-direction:column;align-items:center;gap:.5vmin;border:.35vmin solid #3a2f45;border-radius:1.2vmin;padding:.8vmin;background:#fff;cursor:pointer"><img src="' + (a[i].thumb || '') + '" alt="" style="width:100%;aspect-ratio:4/3;object-fit:contain;background:#fff"><span style="font-size:1.9vmin;font-size:max(12px,1.9vmin)">' + esc(a[i].title || '我的作品') + '<br>' + esc(a[i].stamp || '') + '</span><input type="checkbox" data-gw="' + i + '" style="width:3.2vmin;height:3.2vmin;min-width:20px;min-height:20px"></label>';
    h += '</div>';
    modal(h, [{ t: '取消', cls: 'ghost', cb: studioOpen }, { t: '🔀 搬勾選的', keep: true, cb: function(){
      var sel = [], bx = document.querySelectorAll('#art-modal [data-gw]'), j, left, okN = 0;
      for(j = 0; j < bx.length; j++){ if(bx[j].checked && a[+bx[j].getAttribute('data-gw')]) sel.push(a[+bx[j].getAttribute('data-gw')]); }
      if(!sel.length){ toast('還沒有勾選作品(只勾你自己畫的)'); return; }
      modalClose(); toast('🔀 搬移中…'); left = sel.length;
      sel.forEach(function(r){ wkMove(r, A.uid, function(nr){ if(nr) okN++; left--; if(left === 0){ sfx('sfx-coin', 0.4); toast('🔀 搬好 ' + okN + ' 件訪客作品到你的帳號' + (okN < sel.length ? '(' + (sel.length - okN) + ' 件失敗,可以再按一次)' : '') + ',正在上傳雲端 ☁'); studioOpen(); } }); });
    } }]);
  });
}
/* ══ ★ v1.4.12(2026-12-07・老師「創藝工坊新增上傳作業的功能,GM 可以開作業上傳區,學生用自己帳號可直接上傳作業,就在下載的旁邊」)══
   沿用比賽/每週主題同一套雲端(artEvents,type:'hw')⇒ Firestore/Storage 規則不用改:
   · 老師台「➕ 開新活動」類型選「📥 作業上傳區」;活動列表「📋 看繳交」= 真名+班級+交件時間,點圖看大圖(不評分、不公布、不發積分)
   · 學生 🎨 畫室作品庫:作品「⬇️ 下載圖片」旁邊「📤 交作業」⇒ 作品合成白底圖 → Storage artEvents/{作業}/{uid}.jpg + entries/{uid}(一人一份,重交覆蓋)+ who/{uid} 真名 */
function hwOpenList(){ var a = [], i; for(i = 0; i < (A.evs || []).length; i++){ if(A.evs[i].type === 'hw' && A.evs[i].state === 'open' && evLeft(A.evs[i]) > 0) a.push(A.evs[i]); } return a; }
function hwInfo(ev){
  modal('<h3>📥 作業:' + esc(ev.title || '') + '</h3><div class="scard">📝 ' + esc(ev.ask || ev.title || '') + '<br>⏰ ' + evLeftTxt(ev) + '(以伺服器時間為準)</div>'
    + '<p>' + (A.guest ? '<span class="bad">要登入學校帳號才能交作業。</span>' : '先在 🎨 畫室畫好、按 💾 儲存;再到作品庫,在那件作品「⬇️ 下載圖片」旁邊按「📤 交作業」。截止前可以重交(會蓋掉上一張)。') + '</p>',
    [{ t: '關閉', cls: 'ghost' }, { t: '🎨 到畫室作品庫', dis: A.guest, cb: studioOpen }]);
}
/* 作品圖層合成成一張白底圖(跟 ⬇️ 下載同一套 wkCompose)cb(canvas|null) */
function wkRender(w, cb){
  var srcs = (w && w.layers) || [], ims = [], n = 1, i, W = 0, H = 0, R = RATIOS[w && w.ratio];
  if(!srcs.length){ cb(null); return; }
  function one(){ n--; if(n === 0) build(); }
  for(i = 0; i < srcs.length; i++){ (function(k){ var im; if(!srcs[k]) return; n++; im = new Image();
    im.onload = function(){ ims[k] = im; if(!W){ W = im.naturalWidth || im.width; H = im.naturalHeight || im.height; } one(); };
    im.onerror = function(){ ims[k] = null; one(); }; im.src = srcs[k]; })(i); }
  one();
  function build(){ if(!W && R){ W = R[0]; H = R[1]; } if(!W){ cb(null); return; } var c = null; try{ c = wkCompose(ims, w.lprops, W, H, true); }catch(e){ c = null; } cb(c); }
}
function hwScale(c, max){ var k = Math.min(1, max / Math.max(c.width, c.height)), o = document.createElement('canvas'), x; o.width = Math.max(1, Math.round(c.width * k)); o.height = Math.max(1, Math.round(c.height * k)); x = o.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); x.imageSmoothingEnabled = true; try{ x.imageSmoothingQuality = 'high'; }catch(e){} x.drawImage(c, 0, 0, o.width, o.height); return o; }
function hwPick(rec){
  if(A.guest || !user()){ toast('要登入學校帳號才能交作業'); return; }
  var a = hwOpenList(), h, i;
  if(!a.length){ toast('老師的作業已經截止了'); evRefresh(); return; }
  if(a.length === 1){ hwConfirm(a[0], rec); return; }
  h = '<h3>📤 要交到哪一個作業?</h3>';
  for(i = 0; i < a.length; i++) h += '<button class="abtn go" data-hwe="' + esc(a[i].id) + '" style="display:block;width:100%;margin:.8vmin 0;text-align:left">📥 ' + esc(a[i].title || '') + '<span class="asub">(' + evLeftTxt(a[i]) + ')</span></button>';
  modal(h, [{ t: '取消', cls: 'ghost', cb: studioOpen }], { onOpen: function(m){ m.onclick = function(e){ var t = upFind(e.target, 'data-hwe'), ev; if(!t) return; ev = evById(t.getAttribute('data-hwe')); if(ev){ modalClose(); hwConfirm(ev, rec); } }; } });
}
function hwConfirm(ev, rec){
  var fb = B.fbNow ? B.fbNow() : null;
  modal('<h3>📤 交作業:' + esc(ev.title || '') + '</h3><div class="scard">📝 ' + esc(ev.ask || ev.title || '') + '<br>⏰ ' + evLeftTxt(ev) + '</div>'
    + '<div style="text-align:center"><img src="' + rec.thumb + '" alt="" style="max-width:60%;max-height:34vmin;background:#fff;border:.4vmin solid #3a2f45;border-radius:1.4vmin"></div>'
    + '<p style="text-align:center">要把「<b>' + esc(rec.title || '我的作品') + '</b>」交給老師嗎?</p><p id="art-hwst" style="text-align:center;font-size:2.1vmin;color:#6b6178">查詢中…</p>',
    [{ t: '取消', cls: 'ghost', cb: studioOpen }, { t: '📤 交出去', keep: true, cb: function(){ hwSubmit(ev, rec); } }]);
  if(fb) fb.db.collection('artEvents').doc(ev.id).collection('entries').doc(A.uid).get().then(function(d){ var el = $('art-hwst'), o = d && d.exists ? d.data() : null; if(!el) return;
    var tt = o && o.at && o.at.toDate ? fmtStamp(o.at.toDate().getTime()) : '';
    el.textContent = o ? '✅ 你已經交過了' + (tt ? '(' + tt + ')' : '') + ',再交會蓋掉上一張。' : '你還沒交這個作業。'; })['catch'](function(){ var el = $('art-hwst'); if(el) el.textContent = ''; });
}
function hwSubmit(ev, rec){
  var fb = B.fbNow ? B.fbNow() : null, f = FV(), uid = A.uid, u = user(), cls = clsOf() || '';
  if(!fb || !f || A.guest || !ownerOk()){ toast('要登入、連上網路才能交作業'); return; }
  if(evLeft(ev) <= 0){ toast('⏰ 這個作業已經截止了'); return; }
  if(A.evBusy) return;
  var busyTk = {}, busyT = setTimeout(function(){ if(A.evBusy !== busyTk) return; A.evBusy = false; toast('📶 網路不穩,請再交一次'); }, 25000);
  A.evBusy = busyTk;
  function busyEnd(){ clearTimeout(busyT); var mine = A.evBusy === busyTk; if(mine) A.evBusy = false; return mine; }
  toast('📤 交作業中…');
  wkRender(rec, function(c){
    if(!c){ busyEnd(); toast('這件作品讀不出來,沒辦法交'); return; }
    var big, th;
    try{ big = hwScale(c, 1600).toDataURL('image/jpeg', 0.85); th = hwScale(c, 360).toDataURL('image/jpeg', 0.72); }catch(e){ busyEnd(); toast('做圖片失敗,請再試一次'); return; }
    if(th.length > 140000) th = hwScale(c, 240).toDataURL('image/jpeg', 0.6);
    sto(function(s){
      var path = 'artEvents/' + ev.id + '/' + uid + '.jpg';
      var p = s ? s.ref(path).putString(big, 'data_url', { contentType: 'image/jpeg' }).then(function(){ return path; })['catch'](function(){ return ''; }) : Promise.resolve('');
      p.then(function(url){
        var er = fb.db.collection('artEvents').doc(ev.id).collection('entries').doc(uid), wr = fb.db.collection('artEvents').doc(ev.id).collection('who').doc(uid), bt = fb.db.batch();
        bt.set(er, { uid: uid, pen: penOf(), cls: cls, sys: 0, st: 0, card: [{ ok: 1, t: String(rec.title || '我的作品').slice(0, 80) }], url: url || '', th: th, at: f.serverTimestamp(), n: ((A.evN && A.evN[ev.id]) | 0) + 1 });
        bt.set(wr, { uid: uid, nm: String(uName(u)).slice(0, 60), em: String((u && u.email) || '').slice(0, 80), at: f.serverTimestamp() });
        return bt.commit().then(function(){ return url; });
      }).then(function(url){
        busyEnd();
        if(A.uid !== uid || !A.save) return;
        A.evN = A.evN || {}; A.evN[ev.id] = ((A.evN[ev.id]) | 0) + 1;
        sfx('sfx-clap', 0.5);
        modal('<h3 style="text-align:center">📤 作業交好了!</h3><div style="text-align:center"><img src="' + th + '" style="max-width:60%;border:.4vmin solid #3a2f45;border-radius:1.4vmin"></div><p style="text-align:center">「' + esc(rec.title || '我的作品') + '」已經交到「' + esc(ev.title || '') + '」。' + (url ? '' : '<br><span class="bad">大圖沒有傳上去(老師只看得到小圖),網路好一點時可以再交一次。</span>') + '<br>截止前想換一張,再按「📤 交作業」就會蓋掉。</p>', [{ t: '回作品庫', cb: studioOpen }]);
      })['catch'](function(e){
        if(!busyEnd()) return;
        try{ console.warn('[art hw]', e && e.message); }catch(_){}
        toast(evLeft(ev) <= -90000 ? '⏰ 已經超過截止時間,沒有交成功' : '📶 交作業失敗,請再按一次「📤 交出去」');
      });
    });
  });
}
/* 老師看繳交:真名+班級+筆名+交件時間,依班級排序;點縮圖開大圖 */
function hwWall(ev){
  var fb = B.fbNow ? B.fbNow() : null;
  modal('<h3>📋 ' + esc(ev.title || '') + ' 繳交情形</h3>' + gmTkBar() + '<div id="art-gw"><p>讀取中…</p></div>', [{ t: '返回', cls: 'ghost', cb: function(){ gmPanel('list'); } }]);
  var A0 = [];
  gmTkWire(ev, function(){ return A0; });   /* ★ v1.641.0 */
  fb.db.collection('artEvents').doc(ev.id).collection('entries').get().then(function(snap){
    var a = A0;
    snap.forEach(function(d){ var o = d.data() || {}; o.uid = d.id; a.push(o); });
    fb.db.collection('artEvents').doc(ev.id).collection('who').get().then(function(s2){ var who = {}; s2.forEach(function(d){ var w = d.data() || {}; who[d.id] = w.nm || w.em || ''; }); paint(a, who); }, function(){ paint(a, {}); });
  })['catch'](function(){ var el = $('art-gw'); if(el) el.innerHTML = '<p>讀不到繳交資料。</p>'; });
  function paint(a, who){
    var el = $('art-gw'), h;
    if(!el) return;
    if(!a.length){ el.innerHTML = '<p>還沒有人交作業。</p>'; return; }
    a.sort(function(x, y){ return String(x.cls || '').localeCompare(String(y.cls || '')) || String(who[x.uid] || x.pen || '').localeCompare(String(who[y.uid] || y.pen || '')); });
    h = '<p>共 <b>' + a.length + '</b> 人交了作業。點圖可以開大圖(可另存)。</p><div class="wall">';
    a.forEach(function(o){ var tt = o.at && o.at.toDate ? fmtStamp(o.at.toDate().getTime()) : '';
      h += '<div class="wcard"><img src="' + esc(o.th || '') + '" alt="" data-big="' + esc(o.url || '') + '" style="cursor:zoom-in"><b>' + esc(who[o.uid] || o.pen || '') + '</b><br><span class="asub">' + esc(o.cls || '') + (o.pen ? '・' + esc(o.pen) : '') + '<br>📝 ' + esc((o.card && o.card[0] && o.card[0].t) || '') + '<br>🕘 ' + esc(tt) + ((o.n | 0) > 1 ? '・第 ' + (o.n | 0) + ' 次交' : '') + (o.url ? '' : '・只有小圖') + '</span><br><button class="mini" data-tk1="' + esc(o.uid) + '">📤 傳給老師</button></div>'; });   /* ★ v1.641.0 */
    el.innerHTML = h + '</div>';
    el.onclick = function(e){ var t = e.target; if(upFind(t, 'data-tk1')){ var tk1 = gmTkPicked(), u1 = upFind(t, 'data-tk1').getAttribute('data-tk1'); if(tk1) gmTkGo(ev, a.filter(function(y){ return y.uid === u1; }), tk1); return; }   /* ★ v1.641.0 */ if(t.getAttribute && t.getAttribute('data-big') != null){ if(t.getAttribute('data-big')) sto(function(s){ if(s) s.ref(t.getAttribute('data-big')).getDownloadURL().then(function(url){ window.open(url, '_blank'); }, function(){ toast('大圖讀不到'); }); }); else toast('這份只有小圖'); } };
  }
}
/* ══ ★ 2026-12-26(老師「在創藝工坊新增一個願望單,讓學生可以勾選一個他想要 3D 建模的圖,由老師這邊統計數量,再來決定要做哪些模型」)🌠 3D 許願單 ══
   沿用活動同一套雲端(規則不用改):artEvents/wish3d = { type:'wish3d', state, endAt, pick:[已選定製作的圖] }(只有老師能開/關)
     entries/{uid} = 一人一份 ⇒ 每人只有 1 票,重選就覆蓋;card[0] = { k:圖的代號, n:名字, g:分類 };who/{uid} = 真名(只有本人與老師讀得到)
   圖庫 = 美術設計師的參考圖(minigame_designer_db.js,要用才載)＋參考圖還沒收的新英雄(走路小人正面那一格)。 */
var WISH_ID = 'wish3d', WISH_PAGE = 24, WISH_LIB = null, WISH_WAIT = null,
    WISH_MORE = ['主角', '大小姐·蕾歐娜', '五年祭刺球手・拉瓦斯', '射日勇士・瓦旦', '拼板舟飛魚勇士・希瑪拉歐', '海岸守護勇士・馬耀', '玉山取火獵人・比勇', '鬼湖百合公主・巴冷', '史萊姆人', '科展小組', '聖誕快遞員', '蒸氣龐克未來機械人', '血紅戰甲', '輔助精靈', '釘子手', '陸・戰甲型態', '飛鏢客'];
function wishDb(cb){
  if(WISH_LIB){ cb(WISH_LIB); return; }
  if(WISH_WAIT){ WISH_WAIT.push(cb); return; }
  WISH_WAIT = [cb];
  function fin(){ var X = window.DSG_DB, a = null, i, j, g, l, q = WISH_WAIT; WISH_WAIT = null;
    if(X && X.REF_HERO_GROUPS){ a = [];
      for(i = 0; i < X.REF_HERO_GROUPS.length; i++){ g = X.REF_HERO_GROUPS[i]; if(/^WALK/.test(g.id)) continue; l = X.REF_HEROES[g.id] || [];
        for(j = 0; j < l.length; j++) a.push({ k: 'h:' + l[j][1].replace(/\.\w+$/, ''), n: l[j][0], g: g.n, u: '../' + l[j][1].replace(/\.png$/, '.webp').split('/').map(encodeURIComponent).join('/') }); }
      for(i = 0; i < WISH_MORE.length; i++) a.push({ k: 'w:' + WISH_MORE[i], n: WISH_MORE[i], g: '更多英雄', w: 1, u: i ? '../walk/' + encodeURIComponent(WISH_MORE[i] + '_w.webp') : '../muzha-test/img/h_protag_walk.webp' /* 主角:網站不提供底線開頭的檔(_主角_w.webp 會 404) */ });
      for(i = 0; i < X.REF_GROUPS.length; i++){ g = X.REF_GROUPS[i]; l = X[g.lib] || [];
        for(j = 0; j < l.length; j++) a.push({ k: 'i:' + l[j][0], n: l[j][1], g: g.n, u: window.mgPicUrl ? window.mgPicUrl('island_' + l[j][0] + '.png') : 'img/island_' + l[j][0] + '.png' }); }
      WISH_LIB = a; }
    for(i = 0; i < q.length; i++) q[i](a); }
  if(window.DSG_DB){ fin(); return; }
  var sc = document.createElement('script'); sc.src = 'minigame_designer_db.js?v=' + (window.DSG_FILE_VER || ART_VER); sc.onload = fin; sc.onerror = fin; document.head.appendChild(sc);
}
function wishFind(k){ var i; for(i = 0; WISH_LIB && i < WISH_LIB.length; i++) if(WISH_LIB[i].k === k) return WISH_LIB[i]; return null; }
function wishPic(o){ if(!o) return '<span class="wpic"></span>'; return o.w ? '<span class="wpic" style="background-image:url(\'' + esc(o.u) + '\');background-size:400% 300%;background-position:0 0"></span>' : '<img class="wpic" loading="lazy" alt="" src="' + esc(o.u) + '">'; }
function wishCard(o){ return (o && o.card && o.card[0]) || {}; }
function wishRef(){ var fb = B.fbNow ? B.fbNow() : null; return fb && fb.db ? fb.db.collection('artEvents').doc(WISH_ID) : null; }
function wishOpen(){
  var uid = A.uid, ref = wishRef();
  if(A.guest || !user()){ modal('<h3>🌠 3D 許願單</h3><p>要登入學校帳號才能許願喔!</p>'); return; }
  if(!ref || !A.wish3){ toast('要連上網路才能許願'); return; }
  modal('<h3>🌠 3D 許願單</h3><div id="art-wish"><p>讀取中…</p></div>', [{ t: '關閉', cls: 'ghost' }]);
  function bad(t){ if(A.uid === uid && $('art-wish')) $('art-wish').innerHTML = '<p>' + t + '</p>'; }
  wishDb(function(lib){
    if(!lib){ bad('圖庫讀不出來,請檢查網路後再打開一次。'); return; }
    ref.collection('entries').doc(uid).get().then(function(d){
      if(A.uid !== uid) return;
      var o = d && d.exists ? d.data() : null; A.wishMy = o ? { k: wishCard(o).k, n: o.n | 0 } : null; wishPaint(); })['catch'](function(){ bad('讀不到你的許願紀錄,請檢查網路後再打開一次。'); });
  });
}
function wishPaint(){
  var el = $('art-wish'), my = A.wishMy, st = { g: '', q: '', p: 0, k: my ? my.k : '' }, pk = (A.wish3 && A.wish3.pick) || [], gs = [], i;
  if(!el) return;
  for(i = 0; i < WISH_LIB.length; i++) if(gs.indexOf(WISH_LIB[i].g) < 0) gs.push(WISH_LIB[i].g);
  el.innerHTML = '<p>選 <b>1 張</b>你最想變成 3D 公仔的圖。老師會看大家的票數,決定先做哪些。截止前都可以改選。</p><div class="wst"><div class="wbar"><span class="wnow" style="flex:1;min-width:150px"></span><button class="abtn go wsend">送出願望</button></div></div>'
    + '<div class="wbar"><select class="wg" aria-label="分類"><option value="">全部分類</option>' + gs.map(function(g){ return '<option>' + esc(g) + '</option>'; }).join('') + '</select><input type="text" class="wq" maxlength="12" placeholder="找名字" aria-label="找名字"></div><div class="wwall"></div><div class="wbar" style="justify-content:center"><button class="abtn wprev">上一頁</button><b class="wpg"></b><button class="abtn wnext">下一頁</button></div>';
  function q(c){ return el.querySelector(c); }
  function head(){ var o = wishFind(st.k), m = wishFind(my && my.k), b = q('.wsend');
    q('.wnow').innerHTML = (m ? '目前的願望:<b>' + esc(m.n) + '</b>' : '你還沒有許願') + (o && o !== m ? '<br>' + (m ? '改成:' : '選了:') + '<b>' + esc(o.n) + '</b>' : '');
    b.disabled = !o || o === m || !!A.wishBusy; b.textContent = A.wishBusy ? '送出中…' : (m ? '改成這個' : '送出願望'); }
  function list(){
    var a = WISH_LIB.filter(function(o){ return (!st.g || o.g === st.g) && (!st.q || o.n.indexOf(st.q) >= 0); }), n = Math.max(1, Math.ceil(a.length / WISH_PAGE)); st.p = Math.min(st.p, n - 1);
    q('.wwall').innerHTML = a.slice(st.p * WISH_PAGE, (st.p + 1) * WISH_PAGE).map(function(o){ var mk = pk.indexOf(o.k) >= 0; return '<button class="wit' + (o.k === st.k ? ' on' : '') + '" data-wk="' + esc(o.k) + '"' + (mk ? ' disabled' : '') + '>' + wishPic(o) + '<span>' + esc(o.n) + '</span>' + (mk ? '<small>已選定製作</small>' : '') + '</button>'; }).join('') || '<p>找不到這個名字。</p>';
    q('.wpg').textContent = (st.p + 1) + ' / ' + n; q('.wprev').disabled = !st.p; q('.wnext').disabled = st.p + 1 >= n; }
  q('.wg').onchange = function(){ st.g = this.value; st.p = 0; list(); };
  q('.wq').oninput = function(){ st.q = this.value.trim(); st.p = 0; list(); };
  q('.wprev').onclick = function(){ st.p--; list(); }; q('.wnext').onclick = function(){ st.p++; list(); };
  q('.wwall').onclick = function(e){ var t = upFind(e.target, 'data-wk'), i, bs; if(!t || t.disabled) return; st.k = t.getAttribute('data-wk'); bs = el.querySelectorAll('.wit'); for(i = 0; i < bs.length; i++) bs[i].className = 'wit' + (bs[i] === t ? ' on' : ''); sfx('sfx-tap', 0.3); head(); };
  q('.wsend').onclick = function(){ var o = wishFind(st.k); if(!o || A.wishBusy) return; wishSend(o, function(ok){ if(ok) my = A.wishMy; if($('art-wish') === el) head(); }); head(); };
  head(); list();
}
function wishSend(o, cb){
  var fb = B.fbNow ? B.fbNow() : null, f = FV(), uid = A.uid, u = user(), ref = wishRef(), bt, t, done = false;
  if(!ref || !f || A.guest || !ownerOk()){ toast('要登入、連上網路才能許願'); cb(false); return; }
  if(!A.wish3 || evLeft(A.wish3) <= 0){ toast('許願時間已經結束了'); cb(false); return; }
  A.wishBusy = 1;
  function fin(ok, msg){ if(done) return; done = true; clearTimeout(t); A.wishBusy = 0; if(A.uid !== uid) return; if(msg) toast(msg); cb(ok); }
  t = setTimeout(function(){ fin(false, '📶 網路不穩,還沒確認送出,請再按一次'); }, 20000);
  bt = fb.db.batch();
  bt.set(ref.collection('entries').doc(uid), { uid: uid, pen: penOf(), cls: clsOf() || '', sys: 0, st: 0, card: [{ k: o.k, n: o.n, g: o.g }], url: '', th: '', at: f.serverTimestamp(), n: ((A.wishMy && A.wishMy.n) | 0) + 1 });
  bt.set(ref.collection('who').doc(uid), { uid: uid, nm: String(uName(u)).slice(0, 60), em: String((u && u.email) || '').slice(0, 80), at: f.serverTimestamp() });
  bt.commit().then(function(){ if(A.uid === uid && !done) A.wishMy = { k: o.k, n: ((A.wishMy && A.wishMy.n) | 0) + 1 }; if(!done && A.uid === uid) sfx('sfx-clap', 0.5); fin(true, '🌠 許願成功:' + o.n); })
    ['catch'](function(e){ try{ console.warn('[art wish]', e && e.message); }catch(_){} fin(false, '許願沒有送出去,請再按一次(可能已經截止或網路不穩)'); });
}
/* 老師台:開放/截止、票數排行、看是誰選的、勾選定製作 */
function wishGm(){
  var ref = wishRef(), el = $('art-gm');
  if(!isGm() || !ref || !el) return;
  el.innerHTML = '<p>統計中…</p>';
  function alive(){ return $('art-gm') === el; }
  wishDb(function(lib){
    if(!lib){ if(alive()) el.innerHTML = '<p>圖庫讀不出來,請重新打開。</p>'; return; }
    Promise.all([ref.get(), ref.collection('entries').get()]).then(function(r){ if(!alive()) return; var ev = r[0].exists ? evFromDoc(r[0]) : null, a = []; r[1].forEach(function(d){ var o = d.data() || {}; o.uid = d.id; if(wishCard(o).k) a.push(o); }); paint(ev, a); })
      ['catch'](function(){ if(alive()) el.innerHTML = '<p>讀不到許願資料,請重新打開。</p>'; });
  });
  function base(o){ return String(o.n || '').split('‧')[0]; }
  function paint(ev, a){
    var on = !!(ev && ev.state === 'open' && evLeft(ev) > 0), pk = (ev && ev.pick) || ['h:藝天使'], by = {}, hb = {}, rows = [], k, i, c, who = null, all = false;
    for(i = 0; i < a.length; i++){ c = wishCard(a[i]); if(!by[c.k]){ by[c.k] = { k: c.k, n: c.n, g: c.g, v: [] }; rows.push(by[c.k]); } by[c.k].v.push(a[i]); if(!/^i:/.test(c.k)) hb[base(c)] = (hb[base(c)] | 0) + 1; }
    rows.sort(function(x, y){ return y.v.length - x.v.length || String(x.n).localeCompare(String(y.n)); });
    function draw(){
      var h = '<div class="scard"><b>' + (on ? '🟢 開放許願中・' + evLeftTxt(ev) : (ev ? '🔴 已停止許願' : '⚪ 還沒開放')) + '</b>・共 <b>' + a.length + '</b> 人許願、' + rows.length + ' 張圖'
        + '<div class="wbar">' + (on ? '<button class="abtn" data-w="stop">停止許願</button>' : '<select class="wd" aria-label="開放天數"><option value="7">7 天</option><option value="14">14 天</option><option value="30" selected>30 天</option><option value="90">90 天</option></select><button class="abtn go" data-w="open">' + (ev ? '重新開放' : '開放許願') + '</button>') + '<button class="abtn" data-w="re">重新統計</button></div>'
        + '<div class="asub">每位學生 1 票,可以改選,只算最後一次。重新開放時舊票會保留。勾「選定製作」後,學生就不能再選那張圖。</div></div>', L = all ? rows : rows.slice(0, 30);
      if(!rows.length) h += '<p>還沒有人許願。</p>';
      L.forEach(function(x, i){ var o = wishFind(x.k) || null, s = pk.indexOf(x.k) >= 0, sum = /^i:/.test(x.k) ? 0 : hb[base(x)];
        h += '<div class="wrow"><b>' + (rows.findIndex(function(y){ return y.v.length === x.v.length; }) + 1) + '</b>' + wishPic(o) + '<span class="nm"><b>' + esc(x.n || '') + '</b><div class="asub">' + esc(x.g || '') + (sum > x.v.length ? '・同角色各造型合計 ' + sum + ' 票' : '') + '</div></span><span class="ct">' + x.v.length + ' 票</span><button class="mini" data-w="who" data-i="' + i + '">看是誰</button><button class="mini' + (s ? ' on' : '') + '" data-w="pick" data-i="' + i + '"' + (ev ? '' : ' disabled') + '>' + (s ? '✔ 已選定' : '選定製作') + '</button></div>'; });
      if(rows.length > L.length) h += '<button class="abtn" data-w="all">顯示全部 ' + rows.length + ' 張</button>';
      el.innerHTML = h;
    }
    function names(x, btn){ var row = upFind(btn, 'data-w').parentNode, old = row.querySelector('.wwho'), d; if(old){ row.removeChild(old); return; }
      d = document.createElement('div'); d.className = 'wwho asub'; d.style.width = '100%'; row.appendChild(d);
      d.textContent = x.v.map(function(o){ return (who[o.uid] || o.pen || '') + (o.cls ? '(' + o.cls + ')' : ''); }).join('、'); }
    el.onclick = function(e){
      var t = upFind(e.target, 'data-w'), w = t && t.getAttribute('data-w'), x = t && rows[+t.getAttribute('data-i')], u = user(), f = FV(), p2; if(!t || t.disabled) return; e.stopPropagation();
      function save(p, msg){ t.disabled = true; p.then(function(){ toast(msg); if(alive()) wishGm(); evRefresh(); }, function(er){ t.disabled = false; toast('沒有存成功:' + ((er && er.code) || '')); }); }
      if(w === 're') wishGm();
      else if(w === 'all'){ all = true; draw(); }
      else if(w === 'open'){ var days = parseInt(el.querySelector('.wd').value, 10) || 30; srvSync(function(){ save(ref.set({ type: 'wish3d', title: '3D 許願單', state: 'open', revealed: false, pick: pk, by: String((u && u.email) || ''), at: f.serverTimestamp(), startAt: f.serverTimestamp(), endAt: window.firebase.firestore.Timestamp.fromMillis(srvNow() + days * 86400000) }, { merge: true }), '🌠 已開放許願 ' + days + ' 天'); }, true); }
      else if(w === 'stop') save(ref.update({ state: 'review' }), '已停止許願');
      else if(w === 'pick' && x){ p2 = pk.indexOf(x.k) >= 0; t.disabled = true;
        ref.update({ pick: p2 ? window.firebase.firestore.FieldValue.arrayRemove(x.k) : window.firebase.firestore.FieldValue.arrayUnion(x.k) }).then(function(){ pk = p2 ? pk.filter(function(z){ return z !== x.k; }) : pk.concat([x.k]); if(alive()) draw(); evRefresh(); }, function(){ t.disabled = false; toast('沒有存成功,請再按一次'); }); }
      else if(w === 'who' && x){ if(who){ names(x, t); return; } ref.collection('who').get().then(function(s){ who = {}; s.forEach(function(d){ var o = d.data() || {}; who[d.id] = o.nm || o.em || ''; }); if(alive()) names(x, t); }, function(){ toast('讀不到名單'); }); }
    };
    draw();
  }
}
function ratioPick(){
  var h = '<h3>新畫布:選畫布比例</h3><div style="display:flex;gap:2vmin;justify-content:center;flex-wrap:wrap">', k, r;
  for(k in RATIOS){ if(!RATIOS.hasOwnProperty(k)) continue; r = RATIOS[k]; h += '<button class="abtn" data-r="' + k + '" style="display:flex;flex-direction:column;align-items:center;gap:1vmin"><span style="display:block;width:' + (r[0] / 80) + 'vmin;height:' + (r[1] / 80) + 'vmin;border:.4vmin solid #3a2f45;background:#fff"></span>' + k + ({ '1:1': ' 正方', '4:3': ' 橫式', '3:4': ' 直式(人像)', '16:9': ' 寬螢幕(風景)' }[k] || '') + '</button>'; }
  modal(h + '</div>', [{ t: '取消', cls: 'ghost', cb: studioOpen }], { onOpen: function(m){ m.onclick = function(ev){ var t = upFind(ev.target, 'data-r'); if(t){ modalClose(); canvasOpen({ title: '', draft: true, ratio: t.getAttribute('data-r'), onClose: studioOpen }); } }; } });
}

/* ══ 對外 ══ */
window.ARTW = { desk: function(tab){ injectCss(); gmPanel(tab); }, deskOff: modalClose,   /* 首頁老師台(teacher_desk.html)用 */
  ver: ART_VER, enter: function(){ enter(); setTimeout(idbSweep, 4000); }, onUser: onUser, isOn: function(){ return A.on; },
  busy: function(){ return !!(A.on && (A.cv || A.lv)); },   /* ★ v1.3.3 正在畫圖/闖關 ⇒ 小遊戲本體的自動更新不打斷(改頂部提示) */
  flush: function(){ try{ if(A.on && isDirty()) saveNow(); }catch(e){} },
  /* ★ v1.4.14 被別台登入(小遊戲 v1.585.0):關畫布(立刻存草稿＋送雲端)、送出排隊的草稿、進度立刻上雲,完成才回呼(最多 8 秒) */
  flushAll: function(cb){ var done = false; function fin(){ if(done) return; done = true; if(cb) cb(); }
    try{ if(A.cv && A.cv.close) A.cv.close(true); }catch(e){}
    try{ cloudDraftFlush(); }catch(e){}
    try{ if(A.on && A.save && !A.guest && ownerOk() && (isDirty() || (A.led && A.led.length))){ clearTimeout(A.wt); A.wt0 = 0; localWrite(false); cloudSync(function(){ fin(); }); setTimeout(fin, 8000); return; } }catch(e){}
    fin(); },
  _mapBad: function(){ if(A.mapBad) return; A.mapBad = true; try{ if(A.screen === 'hub' && !$('art-modal')) paintHub(); }catch(e){} },   /* ★ v1.1.4 地圖圖片載不到 ⇒ 退回 SVG 村子 */
  _test: { canvasOpen: canvasOpen, lvStart: lvStart, demoOk: demoOk, demoDraw: demoDraw, merge: merge, norm: norm, resEarned: resEarned, evalDraw: evalDraw, weekKey: weekKey, dayKey: dayKey, dayAdd: dayAdd, A: A, SRV: SRV, DEV: DEV, ptsAdd: ptsAdd, ptsSanitize: ptsSanitize, cloudDoc: cloudDoc,
    dailyList: dailyList, dailyHit: dailyHit, subjectCheck: subjectCheck, dotCount: dotCount, paintInfo: paintInfo, quizShuffle: quizShuffle, liteAuto: liteAuto, hasCard: hasCard, weekPts: weekPts, srvNow: srvNow, cloudSync: cloudSync, evRefresh: evRefresh, svgStyle: svgStyle, svgPrinciple: svgPrinciple, lvStart: lvStart, canvasOpen: canvasOpen, studioOpen: studioOpen, perfPts: perfPts, capNow: capNow, hwOpenList: hwOpenList, hwPick: hwPick, hwSubmit: hwSubmit, hwWall: hwWall, wkRender: wkRender, gmPanel: gmPanel, wkMove: wkMove, wkGuestMoveAll: wkGuestMoveAll, wkMovePick: wkMovePick, wkUpload: wkUpload, acctList: acctList, acctNote: acctNote, idbPut: idbPut, idbList: idbList } };
})();
