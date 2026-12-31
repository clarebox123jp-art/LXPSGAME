/* ══════════════════════════════════════════════════════════════════════════
 * 🎨 遊戲美術設計師 引擎 minigame_designer.js(ES5 only — 無箭頭函式/let/const/樣板字面值/?.)
 * 由 minigame_index.html?mode=designer 直入時才載入;登入/Firebase/音效透過 window.MG_ART_BRIDGE(與創藝工坊共用)。
 * 設計書:claude/遊戲美術設計師_設計書.md;交接:claude/遊戲美術設計師_MEMORY_HANDOFF.md
 *
 * ★ v1.0.0(2026-11-07・老師「依建議」+ 13:29 補充)第一階段:
 *   ①設計器:角色皮膚(4 體型+對齊部件 8 類+武器/寵物/配件/飾品自由擺放)、荒島裝飾(荒島裝飾/動物/小物/工具組合)、
 *     🔤 文字貼片(招牌/旗幟/服裝印字/武器刻字,打字就檢查不雅字)、🖌 畫筆層、復原/重做 30 步
 *   ②存檔:本機 IndexedDB(自動)+ 每 5 分鐘備份雲端 Storage designDrafts/{uid}/;「💾 存檔」與「📤 甄選投稿」是兩顆鈕
 *   ③基本品質門檻(達標才能繳交,清楚列出差在哪):操作 ≥100 次、圖案範圍 ≥70%、上色比例、顏色數;皮膚不可光頭
 *   ④規範提醒卡 → 智慧審核(不雅字詞+全校同學姓名、Cloud Vision SafeSearch+文字辨識:招牌/旗幟/服裝/刻字以外不可有字)
 *     → 沒通過不上傳、寫 designFlags 給老師;老師「☑ 當面確認通過」= designPass,該版本即可繳交
 *   ⑤繳交:每人每月 1 件(designSubmit/{YYYYMM}_{uid},月份=伺服器 UTC 月 = 台北每月 1 日 08:00 換月);繳交後鎖定,
 *     老師退件(附建議)才能改、再繳交;老師台 📦 倉庫 通過上架 → designShopItems(貨架在第二/三階段)
 * 共用平板:身分只認 Firebase uid;草稿鍵 <uid>|<id>;每次寫雲端前比對目前登入 uid;別人 7 天前的草稿自動清(只清草稿)。
 * ══════════════════════════════════════════════════════════════════════════ */
(function(){
'use strict';
if(window.DSGW) return;
var VER = 'v1.5.42'; /* ★ v1.5.41(2026-12-29・老師「學生按了交作業,老師這邊沒有收到任何作業」)交給老師的圖改放雲端收得到的位置;沒設檢查金鑰的投稿改送老師待審 */ void 'v1.5.40'; /* ★ v1.5.40(2026-12-28)🕘 另一個進度(雲端留兩份可選) */ void 'v1.5.39'; /* ★ v1.5.39(2026-12-26)老師台搬到主遊戲首頁,投稿管理併進來 */ void 'v1.5.37'; /* ★ v1.5.36(2026-12-25)骨架/參考圖圖層可以縮放、調透明度 */ void 'v1.5.32'; /* ★ v1.5.32(2026-12-23・老師「美術設計師畫圖時,偶爾發生筆觸接觸點和線條出現點有位移」)畫布轉過角度時,筆的位置原本是用「上次排版時記下來的畫布位置」去算 ⇒ 畫布區大小變了(收/開面板、隱藏介面)、畫布區被瀏覽器捲動(點角度輸入框、鍵盤彈出)之後就會偏。改成每一點都當場量畫布在螢幕上的實際位置(跟沒轉角度時同一個做法);畫布區大小一變就重新排版、被捲動就捲回去 */ void 'v1.5.31'; /* ★ v1.5.31(2026-12-23・老師「美術設計師創作時的橡皮擦有時會失效,要離開回作品區再重新開啟作品才恢復正常」)橡皮擦防呆:①手掌/漏送放開的幽靈手指不再卡成「只能縮放、不能畫也不能擦」(zoomBind,比照創藝工坊 12-15)②每一筆下筆前把圖層畫布的繪圖狀態重設、橡皮擦自己設好濃度 ③圖層圖還在載入時不下筆(復原後馬上畫不會被蓋回去或整層變空)④橡皮擦用完把暫存畫布還給記憶體(iPad)⑤擦不到東西時說明原因(線條在別的圖層/物件層/選取範圍外) */ void 'v1.5.30'; /* ★ v1.640.0(2026-12-11・老師「作品檔上傳繳交新增:可以把檔案上傳給指定的老師」)📤 交給老師／📥 交給我的作品／👩‍🏫 美術老師名單,見 tchList 一段 */ void 'v1.5.27'; /* ★ v1.639.0(2026-12-11・老師「照建議做」林誼睿案)畫圖中也提醒:作品還沒登記到雲端清單/版本太舊(90 秒最多一次 toast) */ void 'v1.5.26'; /* ★ v1.635.0(2026-12-10・老師「創藝的骨架頭部下巴預設要能從前方露出來」)骨架人偶:頭畫在脖子/身體前面、下巴輪廓露出來;新作品/新放的人偶 guide.cf = 1,舊作品照舊,🦴 分頁「🙂 下巴在前」可開關 */ void 'v1.5.25'; /* ★ v1.634.0 sfx2 (2026-12-10)音效:刪作品 a_trash,復原/圖層/蓋章/油漆桶/換筆刷/吸管/存檔不出聲(sfxNone) */ void 'v1.5.24'; /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)反搬自由創作第二批:⬚ 選取(矩形/橢圓/手繪/🪄 魔術棒,移動/複製/刪除)、🔁 換色、🎛 色彩調整、📏 繪圖輔助(對稱 左右/上下/四向/放射、透視格線+吸附、三分法、🌗 黑白檢視)、右鍵選單、🧱 油漆桶縫隙偵測、🖼 參考小視窗;同一塊重複填色/換色/調整只算一步 */ void 'v1.5.23'; /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)反搬自由創作第一批:🖤 炭筆、🖍 粉彩、👆 塗抹、🌈 彩虹筆、🦋 對稱筆、✨ 霓虹筆(特殊筆刷照創藝工坊大師卡解鎖)、🏷 貼紙(照星星數解鎖)、圖層 ⋯ 加 🎭 混合模式、✂️ 剪切遮罩、⧉ 複製、⤓ 向下合併;畫面＝縮圖＝投稿合成;新筆刷/貼紙照筆畫算步數,複製/合併不算 */ void 'v1.5.22'; /* ★ v1.627.0 追加(2026-12-10・老師)「斜方肌的高度預設低一些」新作品/新人偶 16%(舊作品沒存的照舊 32%)、手機橫向右欄顏色/圖層標題不被切 */ /* ★ v1.627.0(2026-12-10・老師「自由創作的面板完全和美術設計師一樣就好了。再修:筆刷粗細和透明度改成直式常駐在畫布最左邊緣。」)粗細/透明度改直式滑桿常駐畫布最左邊(#dsg-vdock,左欄橫向滑桿拿掉);修 ◧ 收合面板時畫布不見 */ /* ★ v1.5.21(2026-12-10・老師)點對話框外面就關(只按取消/關閉/好這類安全鈕) */ /* ★ v1.5.21(2026-12-10・老師「開放設定只記 14 天…一起修好」)開放快取不過期、讀不到雲端顯示確認中/再試一次並自動重問、訪客顯示請先登入 */ void 'v1.5.20';   /* ★ v1.5.20(2026-12-10・老師)點畫布關圖層選單(不畫)、長按變形狀秒數、投稿作者名字姓名保護 */ void 'v1.5.19';   /* ★ v1.5.19(2026-12-10・老師)☑ 勾選合併圖層(比照創藝工坊)＋沒確認過雲端的作品改名不蓋雲端 */ void 'v1.5.18';   /* ★ v1.5.18(2026-12-10・老師)草稿:沒取名字的作品標「📝 草稿」、不存檔離開的新作品留成草稿、取名字轉正式作品、改名也上雲 */ void 'v1.5.17';   /* ★ v1.5.17(2026-12-10・老師)筆刷手感(水彩/蠟筆/麥克筆跟筆壓、水彩水痕邊)＋四指輕點或左上角 🙈 隱藏介面 */ void 'v1.5.16';   /* ★ v1.5.16(2026-12-10・老師「要做」創藝主管四角度建議)雲端較新時這台的修改另存副本、訪客作品勾選才搬、別人未上雲作品留一年、時間用 MG_NOW 校正 */ void 'v1.5.15';   /* ★ v1.5.15(2026-12-09・老師)阿爾法鎖定時在鎖定色彩區以外畫圖會提示 */ void 'v1.5.14_';   /* ★ v1.5.14(2026-12-09・老師)圖層 ⋯ 選單浮動小視窗、圖層區看得到四層、最近顏色小方塊 */ void 'v1.5.13';   /* ★ v1.5.13(2026-12-09・老師)液化登記重疊格:同處重複液化不加步數、擦掉扣回 */ void 'v1.5.12';   /* ★ v1.5.12(2026-12-09・老師)油漆桶填色被橡皮擦擦掉也扣回步數(ovFill) */ void 'v1.5.11';   /* ★ v1.5.11(2026-12-08・夜間監督)雲端備用找回跳過已刪除作品(刪除改為雲端保留備份) */ void 'v1.5.10';   /* ★ v1.5.10(2026-12-07・老師「作品集同步雲端改成小視窗移到作品區,讓玩家看到正在同步中,而不是一打開空空的會以為檔案不見」) */ void 'v1.5.9'; var _V159 =   /* ★ v1.5.9(2026-12-07・老師給三張人體姿勢練習圖「參考線條和構圖原則,重新繪製骨架」) 預設改成素描線稿畫風:白底黑輪廓一筆包起來、紅色十字/中線/內褲線、膝肘關節圈;🎨 彩色可切回 */ void 'v1.5.8';   /* ★ v1.5.8(2026-12-07・老師「斜方肌可以調高低」) 斜方肌高低滑桿 g.tz */ void 'v1.5.7';   /* ★ v1.5.7(2026-12-07・老師「上斜方肌要有線條呈現,否則會覺得脖子太長」) 脖子到肩膀加上斜方肌斜面 */ void 'v1.5.6';   /* ★ v1.5.6(2026-12-07・老師「吸色滴管要能吸參考圖的原本色彩(不是調淡的而是原色)」) 吸管合成圖先墊一張 100% 濃度的參考圖 */ void 'v1.5.5';   /* ★ v1.5.5(2026-12-07・老師「身體形狀不要像氣球,要像真人,至少類似小木偶人那樣」) 胸腔/腹部/骨盆改成真人比例的斷面堆疊(像素描木頭人偶)、四肢粗細漸細、手掌腳掌 */ void 'v1.5.4';   /* ★ v1.5.4(2026-12-07・老師「骨架增加立體的身體空間感,頭部圓球可調長寬改變臉型」) 胸腔/骨盆立體塊＋環繞線、地板格線、臉型(圓/鵝蛋/方/胖/長/尖下巴)＋臉寬臉長滑桿 */ void 'v1.5.3';   /* ★ v1.5.3(2026-12-07・老師「骨架可以替換和移動位置＋三~七頭身,已經在畫的也能換」) 🦴 身材比例(幾頭身)一鍵換、換範本/換比例保留位置、⊙ 放回中間 */ void 'v1.5.2';   /* ★ v1.5.2(2026-12-07・老師「筆刷粗細突然變成100、防抖也會突然變成100」＋「參考圖濃淡調低再調高、切回筆刷變0%看不見」) 參考圖只載一次、濃淡只改透明度;滑桿防手掌(MGPK v1.3.2) */ void 'v1.5.1'; var _VER151 =   /* ★ v1.5.1(2026-12-07・老師「線條停下自動轉成向量線條的功能,把停滯時間標準延長到1秒」) 說明改停 1 秒(實際時間在 MGPK.qsHoldMs) */ void 'v1.5.0'; var _VER150 =   /* ★ v1.5.0(2026-12-07・老師「再仔細檢查創藝工坊…用 Procreate 的質量去比較」→「全修」) 沒改不存不上傳、雲端逾時提示並另存副本、訪客作品可搬到名下、存檔中筆畫不漏、投稿對回/逾時、指標被搶走、剪下圖先放回、最小字級、只讀本人作品、橡皮擦/像素不頓、舊平板復原 15 步、接 MGPK v1.3.0 */ void 'v1.4.9';   /* ★ v1.4.9(2026-12-07)存檔後「不存檔退出」不再刪整件、登入未確定不清本機作品 */ void 'v1.4.8';   /* ★ v1.4.8(2026-12-05)參考圖支援 repo 子資料夾(Q版三頭身 chibi/) */ void 'v1.4.7';   /* ★ v1.4.7(2026-12-04・老師「混色筆用起來卡卡的不順」)— 混色筆取色改分格讀一次(paintkit v1.2.9)、下筆前快照改畫布複製 */ void 'v1.4.6';   /* ★ v1.4.6(2026-12-04・老師「觸控筆畫畫時手掌壓到旁邊面板還是會觸動功能」)— 用過觸控筆後,面板上的手指要「乾淨點一下」才算(多點/按太久/有移動/筆在動或懸停都不算);筆懸停時手指按下不算;筆剛用過不觸發兩指復原。觸控筆、滑鼠、繪圖板筆不受影響 */ void 'v1.4.5';   /* ★ v1.4.5(2026-12-04・老師「還有甚麼沒有存到雲端的一起修好」)— 🕘 最近用過的顏色(dsg_rc_<uid>)加進帳號設定一起同步 */ void 'v1.4.4';   /* ★ v1.4.4(2026-12-04・老師「美術設計師的學生作品沒有同步到雲端,修好。讓學生不管在哪個平台開啟都是最新進度」)— ①打開作品前先問雲端,別台畫得比較新就先下載(openDraft→MG_CSYNC.pull),不會拿舊版畫下去把新版蓋掉 ②編輯中每 1 分鐘備份(原 5 分鐘) ③共用平板:換人/進場時清掉前一位「已上雲」的草稿(沒上雲的照舊留 7 天) */ void 'v1.4.3';   /* ★ v1.4.3(2026-12-03・老師「荒島裝飾的投稿步數限制降低至 300」)— D.QUALITY.deco.ops 300;老師台存過的舊值 500 視同預設(qOf) */ void 'v1.4.2';   /* ★ v1.4.2(2026-12-03・老師「iPad 用過觸控筆改手指,功能鍵都點不動,連返回工作室都不行」)— 防手掌卡住自救(筆按著最多算 4 秒、懸停=放開)、iPad 不用接觸面大小判斷手掌 */ void 'v1.4.1'; void 'v1.4.0';   /* ★ v1.4.1(2026-12-03・老師)— 觸控筆點左右面板(palmBind 放行 MGPK.penOwn)、✋ 移動(moveStart,V 鍵)、自由手繪左欄分 🖌 筆刷 / 🧰 工具、向量外框也能選 🚫 無(畫布描邊不畫 'none') */ void 'v1.3.9';   /* ★ v1.4.0(2026-12-02・老師「美術設計師畫圖像 Procreate 一樣順暢穩定」)— 收筆不再整層轉 PNG(plSave 改複印快照 FZ,手停下來才背景轉)、復原/重做直接畫回快照、圖層縮圖改小張、自動存檔等手停 2 秒(autoSave/fzPrep,最晚 60 秒)、合併圖快取(mergedPaint) */ void 'v1.3.9';   /* ★ v1.3.9(2026-12-02 11:51~11:55・老師「美術設計師和自由創作在 iPad 使用多視窗功能時,會失去復原的快捷功能」「連點左上角的復原按鈕似乎都沒效」)— iPadOS 26 視窗按鈕蓋住工具列:多視窗時上方工具列讓開(paintkit K.winCtl)+畫布左下 ↶↷ 浮動鈕 #dsg-wur;兩指/三指輕點被系統取消也照算(tapFire,pointercancel 也收)+原生 touch 備用判斷 MGPK.multiTap;筆抬起被吃掉時 S.penDown 自救 */ void 'v1.3.7';   /* ★ v1.3.8(2026-12-02 11:32~11:35・老師四項,與創藝工坊自由創作同步)— 🔄 旋轉畫布列 #dsg-rs(逆/順 45°/90°、180°、輸入角度、0°;兩指轉動、Shift+滾輪;E.rot 只轉畫面,vwToWork/vwOff/vwPin 換算);防抖更有感(paintkit K.stroke 拉繩+慢追,scr = E.k);面板防手掌 MGPK.palmGuard;🎨 混色筆(BRUSH.mix 直接畫在圖層、混色範圍/程度滑桿) */ void 'v1.3.6';   /* ★ v1.3.7(2026-12-02 11:14・老師「美術設計師的顏色下方新增『最近使用過的顏色』區,記錄10個顏色可以直接點選」)— 選色區常用色下方 🕘 最近用過的顏色 10 格(rcUse/rcPaint,dsg_rc_<uid>,data-pc 可點可拖油漆桶) */ void 'v1.3.5';   /* ★ v1.3.6(2026-12-02 10:29・老師「物件圖層的內容也要能被橡皮擦擦除和剪刀剪裁」)— 選物件層時用橡皮擦/剪刀 ⇒ 問「變成一般圖層?」⇒ 物件全部點陣化成新圖層「物件轉圖」(objRasterAsk/objRaster,可 ↶ 復原、不算步數) */ void 'v1.3.3';   /* ★ v1.3.3 皮膚繳交取消「有頭髮」標準 */ void 'v1.3.2';   /* ★ v1.3.2(2026-12-02 07:26・老師「優化美術設計師的筆刷:1.畫布基礎解析度再提高50%,已有的存檔也套用 2.右上角新增『畫布顯示比例』的長條可以直接左右拉動,功能同放大縮小畫面 3.液化功能再細緻…保持較高清晰度的扭曲,設定可以提高液化的擴散度」)— ①D.KINDS 皮膚 756×1080、裝飾 768×768,舊作品 resUp() 打開時整份 ×1.5(圖層圖 plLoad 平滑放大並換回 E.pls、我的姿勢依存檔寬度換算),粗細上限 90、文字預設字級跟著放大 ②#dsg-zs 顯示比例長條(zsBind/zsPaint,對數 60%~600%,100% 磁吸)③液化改位移場+單次 Catmull-Rom 取樣(liqField/liqRender),新增 🌫 擴散 0~100(預設 20),範圍上限 250 */ void 'v1.3.1';   /* ★ v1.3.1(2026-11-30 14:41・老師「向量筆畫出的圖要自動包含到圖層內,並且讓剪裁工具可以剪下調整位置」「預設筆刷大小從12改成6」)— 向量筆與長按 2 秒變形狀改畫進目前圖層(shapeDraw/scrK/qsEnd),預設粗細 6 */ void 'v1.3.0';   /* ★ v1.3.0(2026-11-30・老師「美術設計的參考圖新增隱藏參考圖的圖層」)— 圖層清單最下面「🖼 參考圖/🦴 骨架」列 👁/🚫/✖(guideVis);參考分頁多「先隱藏參考圖」鈕;隱藏時仍保留所選圖與濃淡 */ void 'v1.2.9';   /* ★ v1.2.9(2026-11-25・老師「角色皮膚和裝飾的筆刷新增 噴槍」+「有更新時不要強制中斷畫圖」)— 💨 噴槍 BRUSH.air/airDab(軟邊霧+細點、按住不動持續噴);DSGW.busy;繪圖板筆拖滑桿在 paintkit v1.2.1 */ void 'v1.2.8';   /*★ v1.2.8(2026-11-25・老師「筆刷新增『液化』功能,同 procreate」「角色皮膚新增 參考(同荒島裝飾描圖功能),可以從現有所有角色中挑選出來」)— 🫠 液化 liqDab/liqStart(推移/扭轉/收縮/膨脹/還原);角色皮膚 🖼 參考分頁(D.REF_HEROES 140 位,srcUrl 'hero:') */ void 'v1.2.7';   /* ★ v1.2.7(2026-11-25・老師「右下角的圖層功能鍵太佔空間,高度縮小些。圖層可看的高度提高到三層」「繳交作品改成打字命名,最多10字。智慧金鑰審核增加不雅字詞判別」)— 圖層小視窗/選色區按鈕不吃全域 min-height、清單至少 3 列;TITLE_MAX 10、拿掉詞組下拉;審核查作品說明/希望獎勵文字、圖上文字逐塊+串接查 */ void 'v1.2.6';   /* ★ v1.2.6(2026-11-25・老師「角色皮膚和荒島裝飾要有吸色滴管在色環旁邊可以使用」「用橡皮擦擦掉的東西,要減去相對應的步數」)— 🧪 吸管 eyeToggle/eyePick(I 鍵);重疊格記筆畫編號,擦掉七成以上扣回步數(清/刪圖層也扣);像素筆拖曳補點 */ void 'v1.2.5';   /* ★ v1.2.5(2026-11-25・老師「皮膚和裝飾繳交追加『作品說明』20字到100字內」)— 作品資料加 #dsg-desc、存 mod.desc、老師台倉庫卡片顯示 */ void 'v1.2.4';   /* ★ v1.2.4(2026-11-25・老師「步數計算,在同一條線或色塊上用相同的筆刷或色彩重疊,只算一步」)— 重疊格 ovStroke:同筆刷或同色重疊 ≥70% 不加步數 */ void 'v1.2.3';   /* ★ v1.2.3(2026-11-25・老師「角色皮膚設計的人物骨架,走路和奔跑的姿勢是嚴重錯誤的,請重新以多角度檢視」)— pzFromSag 真 3D 走路/奔跑範本(D.POSE_SAG),正面選到時自動轉斜側 */ void 'v1.2.2';   /* ★ v1.2.2(2026-11-25・老師「美術設計師的投稿要求步數增加至500步」+平板轉螢幕後重新對齊畫布)— 門檻 ops 500(舊雲端 100 視為沒改)、轉向後延遲重新 fitStage */ void 'v1.2.1';   /* ★ v1.2.1(2026-11-23・老師「美術設計師的作品增加『不存檔直接退出』的選項」):回工作室的取名視窗多「🚪 不存檔直接退出」(discardExit) */ void 'v1.2.0';   /* ★ v1.2.0(2026-11-19 15:09・老師「美術設計師的面板適當縮小左右的工具介面面板尺寸和字體,讓中央畫圖區域加大些」「畫筆感壓、即時反應和流暢感再提升」)
   橫放左欄 28vw→21vw、右欄 22vw→18vw,面板字級約縮 15%;自由手繪接共用筆畫濾波器(防抖/筆壓平滑與軟硬/速度模擬筆壓/曲線內插,設定跟創藝工坊共用);↔ 翻轉檢視;
   每一筆下筆/收筆不再整串重算所有圖層的指紋(plsHash 快取)⇒ 舊 iPad 下筆不頓。選色器多了 🎡 配色(MGPK)。 */ void 'v1.1.4';   /* ★ v1.1.4(2026-11-18・老師「設計師成功投稿時,可預先勾選至多三種希望的獎勵」)— 繳交作品資料視窗多一區「🎁 希望獲得的獎勵」(D.WISH,最多 3 種,「其他」要自己寫);
   寫進 designSubmit.wish / wishTxt / em(信箱)。Firestore 規則還沒發布新版時,這三格會被擋 ⇒ 自動改放進 mod.wish/mod.wishTxt/mod.em 再交一次(作品照常繳交成功)。 */ void 'v1.1.3';/* ★ v1.1.3(2026-11-13・老師)①「每次復原,要減去操作數」:undo/redo 整份換回快照(含 ops 與指紋 oh)②「我的作品」⬇️ 下載圖片 PNG(透明/白色背景;recEd/dlWork/dlSave,iPad 走分享選單「儲存影像」)③ 13:58「設計師畫布也改成同樣的固定方式」:右欄選色器固定、圖層小視窗 .dsg-lwin 自己捲(＋▲▼🗑 在標題列 #dsg-lwh)、物件屬性在下;直式維持整欄捲 */ void 'v1.1.2';   /* ★ v1.1.2(2026-11-11 20:50・老師)PC 快捷鍵 Ctrl+Z 復原/Ctrl+Y 重做、按住空白鍵游標變手掌拖曳畫布(dsgKey/handSet) */ void 'v1.1.1';   /* ★ v1.1.1(2026-11-11・老師「PC 版手繪、點陣、像素畫出來的點(線)都比滑鼠游標低」)滑鼠/筆座標改用畫布在螢幕上的實際大小換算(stPt/vzOf),PC 放大後也精準 */ void 'v1.1.0';   /* ★ v1.1.0(2026-11-10・老師)圖層(可改名、⋯ 透明度/參照/阿爾法鎖定)、選色器+圖層常駐右欄、環形色相+三角形選色器、7 種畫筆(鉛筆/水彩/蠟筆/毛筆/圓頭麥克筆/平頭麥克筆/向量筆)、油漆桶(拖顏色+臨界值)、長按 2 秒變向量形狀、剪刀剪下移到指定圖層、變形、小提示與繳交標準收進「怎麼玩」、存檔時間標記、每月繳交 皮膚 1 件+荒島裝飾 1 件分開計算 */ void 'v1.0.7';   /* ★ v1.0.7(2026-11-09)有條件解鎖(創藝工坊全部關卡 ≥2★,unlockCheck/gate('stars'))+ 作品集/設定自動雙向雲端同步(MG_CSYNC;「☁ 立即同步」= 手動保險) */ void 'v1.0.6';   /* ★ v1.0.6(2026-11-08 18:07)雙指捏合縮放/挪動畫布(PC 滾輪、空白鍵/中鍵拖曳)、手機平板直式版面、◧ 面板收合 */ void 'v1.0.5';   /*★ v1.0.5(2026-11-08 13:06~13:24)動作骨架改成 3D 關節人偶:拖關節擺姿勢、拖空白處轉視角、範本當起手式;脊椎 3 節、頭部球體+十字線定位眼鼻(fc 臉方向點)、立體圓柱四肢與關節球;骨架功能鍵 復原/重做/向前/向後/拉近/拉遠;我的姿勢命名儲存(見 pzDraw/pzDragTo/pzNudge/pzCmd) */ void 'v1.0.4';   /* ★ v1.0.4(2026-11-08 11:27)作品名不可與已上架商品同名(nameAsk/繳交都查)、角色皮膚繳交存透明全身圖 th→上架複製成 designShopItems.img、老師台「🛒 上架商品」改價/上下架/分紅比例 */ void 'v1.0.3';   /* ★ v1.0.3(2026-11-08 11:03)手繪原創:皮膚只留畫筆+動作骨架、荒島裝飾素材收進參考圖片(描圖層不進作品)、預設畫筆、回工作室先命名、作品集可改名 */ void 'v1.0.2';   /* ★ v1.0.2(2026-11-08 10:51)操作次數算「增加、變色」,且改完要跟原本不一樣(見 endOp/opKey) */ void 'v1.0.1';   /* ★ v1.0.1(2026-11-08)操作次數只算「增加」的動作(見 endOp) */ void 'v1.0.0';
var D = window.DSG_DB;
var B = window.MG_ART_BRIDGE || {};
var S = { on: false, uid: '', guest: true, cfg: null, vkey: '', xwords: [], names: null, style: 'c', ed: null, gmTab: 'flag' };

/* ── 小工具 ── */
function $(id){ return document.getElementById(id); }
function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function toast(m){ try{ if(B.toast) B.toast(m); }catch(e){} }
function sfx(id, v){ try{ if(B.sfx) B.sfx(id, v); }catch(e){} }
/* ★ sfx2 (2026-12-10)(老師試聽後選「都不要」)復原/重做、新增圖層、蓋章(選貼紙)、油漆桶、換筆刷/橡皮擦、吸管、存檔 這幾個動作不出聲。
   按鈕類要呼叫 sfxNone():B.sfx(null) 只蓋點擊保底音的章、不播,不然小遊戲會自動補一聲「喀」。 */
function sfxNone(){ try{ if(B.sfx) B.sfx(null); }catch(e){} }
function user(){ try{ return B.user ? B.user() : null; }catch(e){ return null; } }
function uName(u){ var n = ''; if(!u) return ''; try{ if(window.mgPlayerFull) n = window.mgPlayerFull(u) || ''; }catch(e){} return n || u.displayName || u.email || ''; }
function isGm(){ var u = user(); return !!(u && u.email && D.GM_EMAILS.indexOf(String(u.email).toLowerCase()) >= 0); }
function T(o){ if(!o) return ''; if(typeof o === 'string') return o; return (S.style === 'p' && o.p) ? o.p : (o.c || o.p || ''); }
function now(){ return window.MG_NOW ? window.MG_NOW() : Date.now(); }   /* ★ v1.613.0 用校正過的平板時間(作品誰比較新才不會被錯的時鐘騙) */
function clamp(v, a, b){ return v < a ? a : (v > b ? b : v); }
/* ★ v1.1.1(2026-11-11・老師「設計師繪圖在 PC 版,手繪、點陣、像素畫出來的點(線)都比滑鼠游標低,要修精準」)
   根因:PC 大螢幕會把 #dsg-root 整個 CSS zoom 放大(小遊戲 v1.430.0 #mg-pc-zoom-js,1920 寬 = 1.15 倍),
   getBoundingClientRect / 滑鼠 clientX 是「螢幕上看到的」像素,E.k / E.ox / panX 卻是 zoom 之前的 CSS 像素 ⇒ 原本 (滑鼠 − 左上角) ÷ E.k 多乘了 zoom,
   離畫布左上角越遠偏越多(往下、往右)。改成一律用「畫布在螢幕上實際的大小」換算(stPt),自動吃進 zoom / transform / 手指縮放,iPad 與手機(沒有 zoom)結果完全不變。
   vzOf(el) = 這個元素 1 個 CSS 像素在螢幕上是幾個像素(zoom 倍率);#dsg-mid 的捏合中心與 PC 拖曳挪畫布也用它換回 CSS 像素。 */
function vzOf(el){ var r, w; if(!el) return 1; try{ r = el.getBoundingClientRect(); w = el.offsetWidth; }catch(e){ return 1; } return (w > 0 && r.width > 0) ? r.width / w : 1; }
/* ★ v1.3.8(2026-12-02 11:32・老師「美術設計師和自由創作都新增畫布旋轉功能,也可以輸入角度」)
   E.rot = 檢視旋轉角度(度,正 = 順時針;只轉畫面,作品/存檔/縮圖都不變)。畫布中心在 #dsg-mid 裡的位置 = (寬/2 + panX, 高/2 + panY),
   畫面點 = 中心 + 旋轉(r) · 翻轉 · E.k · (作品點 − 作品中心)。轉了角度以後 getBoundingClientRect 是外框,不能直接比例換算,改用 vwToWork 反推。 */
function vwRad(){ var E = S.ed; return E && E.rot ? E.rot * Math.PI / 180 : 0; }
function vwToWork(mx, my){ var E = S.ed, mid = $('dsg-mid'), a = -vwRad(), c = Math.cos(a), s = Math.sin(a), dx, dy, rx, ry;
  dx = mx - (mid.clientWidth / 2 + (E.panX || 0)); dy = my - (mid.clientHeight / 2 + (E.panY || 0));
  rx = (dx * c - dy * s) / E.k; ry = (dx * s + dy * c) / E.k; if(E.flip) rx = -rx; return { x: E.d.W / 2 + rx, y: E.d.H / 2 + ry }; }
/* 作品點 p 在倍率 k1 下,離畫布中心的畫面位移 */
function vwOff(p, k1){ var E = S.ed, a = vwRad(), c = Math.cos(a), s = Math.sin(a), dx = (p.x - E.d.W / 2) * k1, dy = (p.y - E.d.H / 2) * k1; if(E.flip) dx = -dx; return { x: dx * c - dy * s, y: dx * s + dy * c }; }
/* 讓作品點 p 出現在 #dsg-mid 的 (mx,my),倍率 z1 */
function vwPin(p, mx, my, z1){ var E = S.ed, mid = $('dsg-mid'), v; E.z = clamp(z1, ZMIN, ZMAX); v = vwOff(p, E.k0 * E.z); E.panX = mx - v.x - mid.clientWidth / 2; E.panY = my - v.y - mid.clientHeight / 2; fitStage(); }
function stPt(cx, cy){ var st = $('dsg-stage'), E = S.ed, rc, w, h; if(!st || !E) return { x: 0, y: 0 };
  if(E.rot){   /* ★ v1.3.8 旋轉中 */
    /* ★ v1.5.32(2026-12-23・老師「美術設計師畫圖時,偶爾發生筆觸接觸點和線條出現點有位移」)當場量:轉了角度的畫布,外框(getBoundingClientRect)的正中心 = 畫布正中心;外框寬 = 倍率 ×(寬·|cos|+高·|sin|)⇒ 位置和倍率都用螢幕上實際量到的,
       不靠排版時記下來的 E.panX/E.k/畫布區大小(那些在畫布區大小變了、被捲動、電腦版縮放後可能已經不準)。量不到才退回舊算法 */
    var W0 = E.d.W, H0 = E.d.H, ra = vwRad(), rcs = Math.cos(ra), rsn = Math.sin(ra), rb = st.getBoundingClientRect(), den = W0 * Math.abs(rcs) + H0 * Math.abs(rsn), kk = den > 0 ? rb.width / den : 0, ddx, ddy, rx;
    if(kk > 0 && rb.height > 0){ ddx = cx - (rb.left + rb.width / 2); ddy = cy - (rb.top + rb.height / 2); rx = (ddx * rcs + ddy * rsn) / kk; if(E.flip) rx = -rx; return { x: W0 / 2 + rx, y: H0 / 2 + (-ddx * rsn + ddy * rcs) / kk }; }
    var md = $('dsg-mid'), mr = md.getBoundingClientRect(), mz = vzOf(md); return vwToWork((cx - mr.left) / mz, (cy - mr.top) / mz); }
  rc = st.getBoundingClientRect(); w = st.offsetWidth || E.d.W; h = st.offsetHeight || E.d.H;
  if(!(rc.width > 0) || !(rc.height > 0)) return { x: (cx - rc.left) / E.k, y: (cy - rc.top) / E.k };
  var x0 = (cx - rc.left) * w / rc.width; if(E.flip) x0 = w - x0;   /* ★ v1.2.0 翻轉檢視:螢幕左右相反,換回作品座標 */
  return { x: x0, y: (cy - rc.top) * h / rc.height }; }
function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function lsSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
function fb(){ try{ return B.fbNow ? B.fbNow() : null; }catch(e){ return null; } }
/* ★ v1.2.0 筆跡設定(防抖/筆壓曲線/速度模擬筆壓):跟創藝工坊畫布共用同一份(這台裝置 localStorage art_cv_pref) */
var PK_GAMMA = { soft: 0.6, std: 1, hard: 1.65 };
function pkPref(){ var P = { sl: 25, pc: 'std', spd: false, mixR: 50, mixA: 50, gap: 0, rcAll: false }, o = null, k;   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)油漆桶縫隙偵測 gap、換色整層同色 rcAll(跟創藝工坊共用) */   /* ★ v1.3.8 混色範圍/混色程度(跟創藝工坊共用) */ try{ o = JSON.parse(lsGet('art_cv_pref') || 'null'); }catch(e){} if(o && typeof o === 'object'){ for(k in P){ if(P.hasOwnProperty(k) && o.hasOwnProperty(k) && typeof o[k] === typeof P[k]) P[k] = o[k]; } } return P; }
function pkSet(k, v){ var o = null; try{ o = JSON.parse(lsGet('art_cv_pref') || 'null'); }catch(e){} if(!o || typeof o !== 'object') o = {}; o[k] = v; lsSet('art_cv_pref', JSON.stringify(o)); }
function FV(){ try{ return window.firebase.firestore.FieldValue; }catch(e){ return null; } }
function ownerOk(){ var u = user(); return !S.guest && !!(u && u.uid === S.uid); }
function rid(){ return 'w' + now().toString(36) + Math.random().toString(36).slice(2, 6); }
/* ★ v1.617.0(2026-12-10・老師「作品在還沒按『回工作室』並命名存檔前,新增『草稿』功能:按右上角存檔或系統自動存檔,都會先在作品集保留此作品草稿,
   直到玩家命名存檔後就會從草稿轉正式作品」)草稿 = 還沒取名字、沒繳交的作品(不另加欄位,舊版/雲端格式不變);取了名字就是正式作品。
   草稿跟正式作品一樣存平板＋雲端同步(MG_CSYNC:不被舊版蓋掉、自動補登記);繳交前一定要取名字(titleForm),所以草稿不會進投稿/排行/獎勵。 */
function isDraftR(r){ return !!r && !String(r.title || '').trim() && !r.lock && !r.sub; }
function bornAt(r){ var m = /^w([0-9a-z]+)[0-9a-z]{4}$/.exec(String((r && r.id) || '')), t = m ? parseInt(m[1], 36) : 0; return (t > 1.5e12 && t < 4e12) ? t : (+(r && r.at) || now()); }
function draftName(r){ var d = new Date(bornAt(r)); function z(n){ return (n < 10 ? '0' : '') + n; } return '草稿 ' + (d.getMonth() + 1) + '/' + d.getDate() + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); }
function loadJs(src, cb){ var s = document.createElement('script'), fin = false; function f(ok){ if(fin) return; fin = true; cb(ok); } s.src = src; s.async = true; s.onload = function(){ f(true); }; s.onerror = function(){ f(false); }; document.head.appendChild(s); setTimeout(function(){ f(false); }, 15000); }

/* ── 伺服器時間(HTTP Date 標頭對時,與創藝工坊同法;不信平板時鐘) ── */
var SRV = { off: 0, ok: false, at: 0 };
try{ (function(){ var o = JSON.parse(localStorage.getItem('art_srv_off') || 'null'); if(o && typeof o.off === 'number' && Date.now() - o.at < 6 * 3600000){ SRV.off = o.off; SRV.ok = true; SRV.at = o.at; } })(); }catch(_so){}
function srvNow(){ return now() + SRV.off; }
function srvSync(cb){
  var fin = false, t0 = now(), x;
  function done(){ if(fin) return; fin = true; if(cb) cb(SRV.ok); }
  if(SRV.ok && now() - SRV.at < 6 * 3600000){ done(); return; }
  try{
    x = new XMLHttpRequest(); x.open('HEAD', 'minigame_designer_db.js?srv=' + t0, true); x.timeout = 4000;
    x.onload = function(){ var d = Date.parse(x.getResponseHeader('Date') || ''), t1 = now();
      if(d > 1.6e12){ SRV.off = Math.round(d + 500 - (t0 + t1) / 2); SRV.ok = true; SRV.at = t1; lsSet('art_srv_off', JSON.stringify({ off: SRV.off, at: t1 })); } done(); };
    x.onerror = x.ontimeout = done; x.send();
  }catch(e){ done(); }
}
/* 月份鍵:伺服器時間的 UTC 年月(台北每月 1 日 08:00 = UTC 1 日 00:00 ⇒ 剛好在老師要的時間換月) */
function subIdOf(ym, kind){ return ym + '_' + S.uid + '_' + (kind === 'deco' ? 'deco' : 'skin'); }   /* ★ v1.1.0 皮膚、荒島裝飾各自每月 1 件 */
function ymOf(t){ var d = new Date(t || srvNow()); return String(d.getUTCFullYear() * 100 + d.getUTCMonth() + 1); }
function resetInfo(){ var d = new Date(srvNow()), nx = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1), m = new Date(nx).getUTCMonth() + 1, left = nx - srvNow();
  return { m: m, days: Math.floor(left / 86400000), hrs: Math.floor((left % 86400000) / 3600000) }; }
function ymLabel(ym){ ym = String(ym || ''); return ym.length === 6 ? (ym.slice(0, 4) + ' 年 ' + (+ym.slice(4)) + ' 月') : ym; }

/* ── GM 開關 gameConfig/designerAccess {open, guest, q:{skin:{…},deco:{…}}, vth:{…}} ── */
var ACC_KEY = 'lxps_dsg_access_cache';
/* ★ v1.628.0(2026-12-10・老師「開放設定只記 14 天,過期就退回『只有 GM』這種還出現在什麼地方? 一起修好」)
   快取不再 14 天過期(過期=退回預設只有 GM=學生看到敬請期待);問到雲端前先照上次知道的設定,開關仍以雲端為準。
   S.cfgKnown = 這次已經問到雲端的 designerAccess(含雲端沒設定過)。沒問到又是關的 ⇒ 不說敬請期待,改「確認中/再試一次」並自動重問。 */
function accCache(){ var o = null; try{ o = JSON.parse(lsGet(ACC_KEY) || 'null'); }catch(e){} return (o && o.at) ? o.c : null; }
function accCfg(){ return S.cfg || accCache() || {}; }
function dsgOpen(){ var c = accCfg(); return (typeof c.open === 'boolean') ? c.open : !!D.OPEN; }
function qOf(kind){ var cf = accCfg(), b = D.QUALITY[kind], c = (cf.q || {})[kind] || {}, o = {}, k; for(k in b){ if(b.hasOwnProperty(k)) o[k] = (typeof c[k] === 'number' && !(kind === 'deco' && k === 'ops' && c[k] === 500)) ? c[k] : b[k]; }   /* ★ v1.4.3 老師台存過的荒島裝飾舊預設 500 步視同沒特別設定 ⇒ 用新預設 300 */
  /* ★ v1.2.2(2026-11-25・老師「投稿要求步數增加至500步」)GM 選單以前按過「💾 儲存設定」會把舊預設 100 一起存上雲端並蓋過新預設;
     2026-11-25 以前存的 100 視為「沒改過」⇒ 用新預設 500。之後 GM 自己再存的數字照用 */
  if(o.ops === 100 && (+cf.updatedAt || 0) < 1795579200000) o.ops = b.ops;   /* 1795579200000 = 2026-11-25 12:00 台北 */
  return o; }
function vth(){ var c = accCfg().vth || {}, o = {}, k; for(k in D.VTH_DEF){ if(D.VTH_DEF.hasOwnProperty(k)) o[k] = (c[k] >= 2 && c[k] <= 5) ? c[k] : D.VTH_DEF[k]; } return o; }
function accFetch(cb){
  var f = fb(), n = 0, done = false, t;
  function fin(){ if(done) return; done = true; clearTimeout(t); cb(); }
  function one(){ n--; if(n <= 0) fin(); }
  if(!f || !f.db || !user()){ fin(); return; }
  t = setTimeout(fin, 3500); n = 3;
  try{
    f.db.collection('gameConfig').doc('designerAccess').get().then(function(d){ if(d && d.exists){ S.cfg = d.data() || {}; lsSet(ACC_KEY, JSON.stringify({ at: now(), c: S.cfg })); } S.cfgKnown = true; S.accFail = 0; one(); })['catch'](one);
    f.db.collection('gameConfig').doc('designerVision').get().then(function(d){ S.vkey = (d && d.exists && d.data().key) ? String(d.data().key) : ''; one(); })['catch'](one);
    f.db.collection('gameConfig').doc('designerWords').get().then(function(d){ var l = (d && d.exists && d.data().list) || []; S.xwords = (l && l.length) ? l.slice(0, 2000) : []; one(); })['catch'](one);
  }catch(e){ fin(); }
}

/* ══ 本機草稿 IndexedDB lxps_dsg / d,鍵 <uid>|<id>(訪客 guest|) ══ */
var IDB = null;
function idb(cb){
  if(IDB){ cb(IDB); return; }
  try{ var r = indexedDB.open('lxps_dsg', 1);
    r.onupgradeneeded = function(){ try{ r.result.createObjectStore('d'); }catch(e){} };
    r.onsuccess = function(){ IDB = r.result; cb(IDB); }; r.onerror = function(){ cb(null); };
  }catch(e){ cb(null); }
}
function idbPut(k, v, cb){ idb(function(db){ if(!db){ if(cb) cb(false); return; } try{ var tx = db.transaction('d', 'readwrite'); tx.objectStore('d').put(v, k); tx.oncomplete = function(){ if(cb) cb(true); }; tx.onerror = function(){ if(cb) cb(false); }; }catch(e){ if(cb) cb(false); } }); }
function idbDel(k, cb){ idb(function(db){ if(!db){ if(cb) cb(); return; } try{ var tx = db.transaction('d', 'readwrite'); tx.objectStore('d')['delete'](k); tx.oncomplete = function(){ if(cb) cb(); }; tx.onerror = function(){ if(cb) cb(); }; }catch(e){ if(cb) cb(); } }); }
function idbAll(cb){ idb(function(db){ var out = []; if(!db){ cb(out); return; } try{ var tx = db.transaction('d', 'readonly'), cur = tx.objectStore('d').openCursor();
  cur.onsuccess = function(){ var c = cur.result; if(c){ out.push({ k: String(c.key), v: c.value }); c['continue'](); } else cb(out); }; cur.onerror = function(){ cb(out); }; }catch(e){ cb(out); } }); }
/* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)效能:只讀某個人(鍵前綴 pre)的草稿,用 IDBKeyRange 從 pre 到 pre+'￿',
   不再把整台平板所有學生的整份作品(含圖層 PNG)都讀進記憶體;舊瀏覽器沒有 IDBKeyRange 就照舊全讀再篩。idbSweep 要看別人的資料,維持 idbAll。 */
function idbPre(pre, cb){ idb(function(db){ var out = [], rg = null; if(!db){ cb(out); return; }
  try{ rg = window.IDBKeyRange ? IDBKeyRange.bound(pre, pre + '￿') : null; }catch(e0){ rg = null; }
  if(!rg){ idbAll(function(a){ var o = [], i; for(i = 0; i < a.length; i++){ if(a[i].k.indexOf(pre) === 0) o.push(a[i]); } cb(o); }); return; }
  try{ var tx = db.transaction('d', 'readonly'), cur = tx.objectStore('d').openCursor(rg);
    cur.onsuccess = function(){ var c = cur.result; if(c){ out.push({ k: String(c.key), v: c.value }); c['continue'](); } else cb(out); }; cur.onerror = function(){ cb(out); }; }catch(e){ cb(out); } }); }
function myKey(id){ return (S.guest ? 'guest' : S.uid) + '|' + id; }
function myDrafts(cb){ var pre = (S.guest ? 'guest' : S.uid) + '|'; idbPre(pre, function(a){   /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)只讀本人前綴 */ var o = [], i; for(i = 0; i < a.length; i++){ if(a[i].k.indexOf(pre) === 0 && a[i].v && a[i].v.d) o.push(a[i].v); } o.sort(function(x, y){ return (y.at || 0) - (x.at || 0); });
  if(pre === S.uid + '|'){ S.staleIds = {}; for(i = 0; i < o.length; i++){ if(o[i].staleBase) S.staleIds[o[i].id] = 1; } }   /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)記下還沒確認過雲端的作品(給同步的 openId 保護,不被雲端版蓋掉) */
  cb(o); }); }
/* 別人的草稿 7 天沒動就清掉(只清草稿,素材快取完全不碰) */
/* ★ v1.4.4 共用平板:別人的草稿只要已經上雲(他的同步紀錄 dsgcs_ca_<uid> 記到這一版),換人/進場時就從這台清掉 ⇒ 平板上不留別人的作品;還沒上雲的照舊留 7 天等他回來同步 */
function idbSweep(){ if(S.guest || !ownerOk()) return;   /* ★ v1.4.9 登入還沒確定(重開 App 頭幾秒常是訪客狀態)時不清,免得把本人的作品當成別人的刪掉 */
  var pre = S.uid + '|', CA = {}; idbAll(function(a){ var i, k, v, u, ca;
  for(i = 0; i < a.length; i++){ k = a[i].k; v = a[i].v; if(k.indexOf(pre) === 0 || !v) continue;
    /* ★ v1.611.0(學生回報主管「作品不見」)舊版別人的草稿 7 天沒動就刪,不管有沒有上雲 ⇒ 沒同步成功的同學回來作品就不見了。
       現在:已上雲的照舊清(下面);還沒上雲的留 60 天等他回來同步;訪客/壞資料照舊 7 天清 */
    u = k.split('|')[0];
    if(u === 'guest' || !v.d || !v.id){ if(now() - (v.at || 0) > 7 * 86400000) idbDel(k); continue; }
    if(now() - (v.at || 0) > 365 * 86400000){ idbDel(k); continue; }   /* ★ v1.613.0(老師「要做」第 1 件)別人還沒上雲的作品 60 天 → 留一年(玩家資產不輕易清掉;已上雲的照舊清,不佔空間) */
    if(!CA.hasOwnProperty(u)){ ca = null; try{ ca = JSON.parse(lsGet('dsgcs_ca_' + u) || 'null'); }catch(e){} CA[u] = (ca && typeof ca === 'object') ? ca : {}; }
    if(CA[u][v.id] >= (+v.at || 0)) idbDel(k); } }); }

/* ══ Firebase Storage(作品圖、草稿雲端備份) ══ */
function sto(cb){
  var f = fb();
  if(!f || !f.app || !window.firebase){ cb(null); return; }
  if(S.sto){ cb(S.sto); return; }
  function mk(){ try{ S.sto = window.firebase.storage(f.app); }catch(e){ S.sto = null; } cb(S.sto); }
  if(window.firebase.storage) mk(); else loadJs((B.fbBase ? B.fbBase() : 'https://www.gstatic.com/firebasejs/10.12.0/') + 'firebase-storage-compat.js', function(ok){ if(ok && window.firebase.storage) mk(); else cb(null); });
}

/* ══ 名冊(全校同學全名 → 不可出現在作品文字裡;班級給老師台看) ══ */
function rosterLoad(cb){
  if(window._STUDENT_ROSTER){ rosterNames(); if(cb) cb(); return; }
  if(S.rosterTried){ if(cb) cb(); return; } S.rosterTried = true;
  loadJs('../student_roster.js?v=' + ymOf(), function(){ rosterNames(); if(cb) cb(); });
}
function rosterNames(){ var R = window._STUDENT_ROSTER, k, n, o = []; if(!R || S.names) return; for(k in R){ if(R.hasOwnProperty(k) && R[k] && R[k].fullName){ n = norm(R[k].fullName).c; if(n.length >= 2) o.push(n); } } S.names = o; }
function clsOf(){ var u = user(), R = window._STUDENT_ROSTER, r = null; try{ r = R && u && u.email ? R[String(u.email).toLowerCase()] : null; }catch(e){} return r && r['class'] ? String(r['class']) : ''; }

/* ══ 文字審核(任何語言):正規化 → CJK 子字串/拉丁整字/同學全名 ══ */
var LATIN = {}, i0; for(i0 = 0; i0 < D.WORDS_LATIN.length; i0++) LATIN[D.WORDS_LATIN[i0]] = 1;
var LATIN_STRONG = ['fuck', 'shit', 'bitch', 'cunt', 'porn', 'penis', 'vagina', 'nigger', 'nigga', 'asshole', 'pussy'];
function norm(s){
  var a = String(s || ''), o = '', i, c, ch;
  for(i = 0; i < a.length; i++){ c = a.charCodeAt(i);
    if(c >= 0xFF01 && c <= 0xFF5E) c -= 0xFEE0;
    if(c === 0x3000) c = 32;
    ch = String.fromCharCode(c).toLowerCase();
    if(D.S2T[ch]) ch = D.S2T[ch];
    o += ch; }
  return { s: o, c: o.replace(/[^0-9a-z぀-ヿ㄀-ㄯ㐀-鿿豈-﫿가-힯]/g, '') };
}
function wordHits(str){
  var n = norm(str), hits = [], i, w, toks, xw = S.xwords || [], nm = S.names || [];
  if(!n.c) return hits;
  for(i = 0; i < D.WORDS_CJK.length; i++){ if(n.c.indexOf(D.WORDS_CJK[i]) >= 0) hits.push(D.WORDS_CJK[i]); }
  toks = n.s.split(/[^0-9a-z]+/);
  for(i = 0; i < toks.length; i++){ if(toks[i] && LATIN[toks[i]]) hits.push(toks[i]); }
  for(i = 0; i < LATIN_STRONG.length; i++){ if(n.c.indexOf(LATIN_STRONG[i]) >= 0 && hits.indexOf(LATIN_STRONG[i]) < 0) hits.push(LATIN_STRONG[i]); }
  for(i = 0; i < xw.length; i++){ w = norm(xw[i]).c; if(!w) continue;
    if(/^[0-9a-z]+$/.test(w)){ if(toks.indexOf(w) >= 0) hits.push(w); } else if(n.c.indexOf(w) >= 0) hits.push(w); }
  for(i = 0; i < nm.length; i++){ if(n.c.indexOf(nm[i]) >= 0){ hits.push('〔同學姓名〕'); break; } }
  return hits;
}

/* ══ 圖片 ══ */
function srcUrl(src){
  var p = String(src).split(':'), k = p.slice(1).join(':');
  if(p[0] === 'av') return '../avatar_parts/' + encodeURIComponent(k) + '.png';
  if(p[0] === 'hero') return '../' + k.split('/').map(encodeURIComponent).join('/');   /* ★ v1.4.8 子資料夾(chibi/)逐段編碼 */   /* ★ v1.2.8 大對抗角色立繪(repo 根目錄,同網域)— 角色皮膚「🖼 參考」 */
  if(p[0] === 'isl'){ try{ if(window.mgPicUrl) return window.mgPicUrl('island_' + k + '.png'); }catch(e){} return 'img/island_' + encodeURIComponent(k) + '.png'; }
  if(p[0] === 'loc') return LOCREF[src] || '';   /* ★ v1.627.0 匯入的參考圖:只有這台裝置記憶體裡的網址 */
  return '';
}
/* ══ ★ v1.627.0(2026-12-10・老師「美術設計的參考圖新增『匯入』…存檔時一律不包含參考圖」)匯入參考圖 ══
   guide = { t:'ref', src:'loc:<編號>', fn:'檔名', on, a }:存檔裡只有編號和檔名(提示用),圖片本身只在這台裝置的 IndexedDB(MGPK.lref,資料庫 mgpk_lref)。
   顯示跟原本的參考圖一樣(畫在 #dsg-guide,不進圖層、不進合成圖/縮圖/投稿);換裝置找不到 ⇒ 提示重新下載後匯入。 */
var LOCREF = {}, LOCMISS = {}, LOCBUSY = {};
function lrefOk(){ return !!(window.MGPK && MGPK.lref && MGPK.lrefPick && window.indexedDB && window.URL && URL.createObjectURL); }
function lrefImport(){ var E = S.ed; if(!E || locked() || !lrefOk()) return;
  MGPK.lrefPick(function(b, name){ MGPK.lrefWarn(toast, function(){ var E2 = S.ed; if(E2 !== E) return; var id = 'loc:' + now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
      LOCREF[id] = URL.createObjectURL(b); MGPK.lref.put(id, b, name);
      E.d.guide = { t: 'ref', src: id, fn: String(name || '').slice(0, 40), on: 1, a: (E.d.guide && E.d.guide.a) || 0.35 };
      pmApply(); libPaint(); lyPanel(); dirty(); guideDraw();
      toast(T({ c: '📂 參考圖放好了!它只存在這台裝置,存檔不會帶走', p: '📂 已匯入參考圖(僅存於本裝置,不納入存檔)' })); }); },
    function(){ toast('這個檔案打不開,換一張圖片試試'); }); }
function lrefLoad(src){ if(LOCREF[src] || LOCMISS[src] || LOCBUSY[src] || !lrefOk()) return; LOCBUSY[src] = 1;
  MGPK.lref.get(src, function(rec){ delete LOCBUSY[src]; var E = S.ed, g = E && E.d.guide;
    if(rec){ LOCREF[src] = URL.createObjectURL(rec.b); } else { LOCMISS[src] = 1; if(g && g.src === src) toast(T({ c: '📂 參考圖「' + (g.fn || '') + '」是在別台裝置匯入的,這台沒有;要看的話請重新下載圖片再按「📂 匯入」', p: '📂 參考圖「' + (g.fn || '') + '」僅存於原匯入裝置,請重新下載後匯入' })); }
    if(E && g && g.src === src){ guideDraw(); if(E.tab === 'ref') libPaint(); lyPanel(); } }); }
var IMG = {};
function imgGet(src, cb){
  var o = IMG[src];
  if(o && o.ok){ cb(o.im); return; }
  if(o){ o.q.push(cb); return; }
  o = IMG[src] = { ok: false, q: [cb], im: new Image() };
  o.im.onload = function(){ o.ok = true; var q = o.q; o.q = []; for(var i = 0; i < q.length; i++) q[i](o.im); };
  o.im.onerror = function(){ var q = o.q; o.q = []; delete IMG[src]; for(var i = 0; i < q.length; i++) q[i](null); };
  o.im.src = srcUrl(src);
}
/* 色調(與 CSS hue-rotate + brightness 同一套矩陣;舊 iPad 的 canvas 沒有 ctx.filter,所以匯出時自己算) */
function tintCv(im, h, b){
  var c = document.createElement('canvas'), x, d, i, r, g, bl, cs, sn, m;
  c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height;
  x = c.getContext('2d'); x.drawImage(im, 0, 0);
  if(!h && (b == null || b === 1)) return c;
  d = x.getImageData(0, 0, c.width, c.height);
  cs = Math.cos((h || 0) * Math.PI / 180); sn = Math.sin((h || 0) * Math.PI / 180); b = b == null ? 1 : b;
  m = [0.213 + cs * 0.787 - sn * 0.213, 0.715 - cs * 0.715 - sn * 0.715, 0.072 - cs * 0.072 + sn * 0.928,
       0.213 - cs * 0.213 + sn * 0.143, 0.715 + cs * 0.285 + sn * 0.140, 0.072 - cs * 0.072 - sn * 0.283,
       0.213 - cs * 0.213 - sn * 0.787, 0.715 - cs * 0.715 + sn * 0.715, 0.072 + cs * 0.928 + sn * 0.072];
  for(i = 0; i < d.data.length; i += 4){ if(!d.data[i + 3]) continue; r = d.data[i]; g = d.data[i + 1]; bl = d.data[i + 2];
    d.data[i] = clamp((m[0] * r + m[1] * g + m[2] * bl) * b, 0, 255); d.data[i + 1] = clamp((m[3] * r + m[4] * g + m[5] * bl) * b, 0, 255); d.data[i + 2] = clamp((m[6] * r + m[7] * g + m[8] * bl) * b, 0, 255); }
  x.putImageData(d, 0, 0); return c;
}
function hashStr(s){ var h1 = 0x811c9dc5, h2 = 0x01000193 ^ 0x5bd1e995, i, c; for(i = 0; i < s.length; i++){ c = s.charCodeAt(i); h1 ^= c; h1 = Math.imul ? Math.imul(h1, 16777619) : (h1 * 16777619) | 0; h2 ^= c; h2 = Math.imul ? Math.imul(h2, 2246822519 | 0) : (h2 * 2246822519) | 0; }
  return ('0000000' + (h1 >>> 0).toString(16)).slice(-8) + ('0000000' + (h2 >>> 0).toString(16)).slice(-8); }

/* ══ CSS(三平台:PC 預設、iPad、手機橫向最後) ══ */
var CSS = [
'#dsg-root{position:fixed;inset:0;z-index:8000;background:linear-gradient(160deg,#2b2335,#3d2f57 60%,#1f3a4f);color:#fff;font-family:"PingFang TC","Microsoft JhengHei",sans-serif;overflow:hidden;-webkit-user-select:none;user-select:none}',
'#dsg-root *{box-sizing:border-box}',
'html.dsg-mode #toast{z-index:9900 !important}html.dsg-mode #loading{z-index:9850 !important}html.dsg-mode #page-home,html.dsg-mode #topbar{display:none !important}',
'#dsg-root button,.dsg-m button{font-family:inherit;cursor:pointer;touch-action:manipulation}',
'.dsg-b{border:0;border-radius:1.4vmin;padding:1.1vmin 2vmin;font-size:2.3vmin;font-weight:900;background:#fff;color:#3d2f57;box-shadow:0 .5vmin 0 rgba(0,0,0,.25)}',
'.dsg-b:active{transform:translateY(.4vmin);box-shadow:0 .1vmin 0 rgba(0,0,0,.25)}',
'.dsg-b.go{background:linear-gradient(#ffd45a,#ff9f2a);color:#4a2a00}.dsg-b.blue{background:linear-gradient(#7fd0ff,#3b8fe0);color:#fff}.dsg-b.red{background:#e85a5a;color:#fff}.dsg-b.ghost{background:rgba(255,255,255,.18);color:#fff}',
'.dsg-b[disabled]{opacity:.45;pointer-events:none}',
/* 大廳 */
'#dsg-hub{position:absolute;inset:0;overflow-y:auto;padding:2.4vmin 3vmin calc(3vmin + env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}',
'#dsg-hub h1{margin:0 0 1.4vmin;font-size:4.2vmin}#dsg-hub .top{display:flex;gap:1.2vmin;align-items:center;flex-wrap:wrap}#dsg-hub .sp{flex:1}',
'.dsg-card{background:rgba(255,255,255,.12);border:.3vmin solid rgba(255,255,255,.25);border-radius:2vmin;padding:1.8vmin 2.2vmin;margin:1.4vmin 0;font-size:2.3vmin;line-height:1.5}',
'.dsg-card b{color:#ffe08a}.dsg-chip{display:inline-block;padding:.3vmin 1.2vmin;border-radius:2vmin;font-weight:900;font-size:2vmin;background:#fff;color:#333;margin-right:.6vmin}',
'.dsg-chip.pend{background:#ffd45a}.dsg-chip.back{background:#ff9f9f}.dsg-chip.live{background:#7be38a}.dsg-chip.flag{background:#ffb36b}.dsg-chip.none{background:#ddd}.dsg-chip.draft{background:#c9e4ff;color:#13406b}.dsg-dr.isdraft{outline:.4vmin dashed #6aa9e0;outline-offset:-.4vmin}',
'.dsg-new{display:grid;grid-template-columns:1fr 1fr;gap:2vmin;margin:1.6vmin 0}',
'.dsg-new button{border:0;border-radius:2.4vmin;padding:2.6vmin;font-size:3.4vmin;font-weight:900;color:#fff;background:linear-gradient(135deg,#ff7aa8,#8a5cf0);box-shadow:0 .7vmin 0 rgba(0,0,0,.3);text-align:left}',
'.dsg-new button+button{background:linear-gradient(135deg,#43c59e,#2a7fd4)}.dsg-new small{display:block;font-size:2vmin;font-weight:700;opacity:.9;margin-top:.6vmin}',
'.dsg-drafts{display:grid;grid-template-columns:repeat(auto-fill,minmax(22vmin,1fr));gap:1.6vmin}',
/* ★ v1.5.10 作品區上方的雲端同步小視窗(同步中黃色+轉圈、完成綠色 4 秒後收起、失敗紅色留著) */
'.dsg-csbox{display:none;align-items:center;gap:1.2vmin;margin:0 0 1.4vmin;padding:1.1vmin 1.8vmin;border-radius:1.6vmin;font-weight:900;font-size:2.2vmin;font-size:max(13px,2.2vmin);border:.35vmin solid #3a2f45;box-shadow:0 .4vmin 0 rgba(0,0,0,.25)}.dsg-csbox.on{display:flex}.dsg-csbox.busy{background:#fff4c2;color:#5a4300}.dsg-csbox.ok{background:#e3f8e6;color:#1d5a2a}.dsg-csbox.err{background:#ffe1dc;color:#7a1f12}.dsg-csbox .spin{width:2.6vmin;height:2.6vmin;min-width:14px;min-height:14px;border:.45vmin solid rgba(0,0,0,.18);border-top-color:#c08a00;border-radius:50%;animation:dsgspin .8s linear infinite}@keyframes dsgspin{to{transform:rotate(360deg)}}.dsg-wait{grid-column:1/-1;opacity:.9;font-size:2.2vmin;font-size:max(13px,2.2vmin);line-height:1.6}',
'.dsg-dr{position:relative;background:rgba(255,255,255,.14);border-radius:1.8vmin;padding:1vmin;font-size:1.9vmin;font-size:max(11px,1.9vmin);text-align:center}',   /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)作品卡字級最小 11px(iPad 1.9vmin≈14px 不受影響;不支援 max() 的舊瀏覽器用前一條) */
'.dsg-dr .dl{display:block;width:100%;margin-top:.8vmin;border:.3vmin solid rgba(255,255,255,.7);border-radius:1.2vmin;background:rgba(40,150,90,.85);color:#fff;font:inherit;font-weight:900;padding:.7vmin .4vmin;cursor:pointer;touch-action:manipulation}.dsg-dr .dl:active{transform:translateY(.2vmin)}',   /* ★ v1.1.3 ⬇️ 下載圖片 */
'.dsg-dlpv{display:flex;gap:2vmin;justify-content:center;align-items:flex-end;margin:1.2vmin 0}.dsg-dlpv label{display:flex;flex-direction:column;align-items:center;gap:.6vmin;cursor:pointer;font-weight:900}.dsg-dlpv .pv{width:min(22vmin,30vw);height:min(22vmin,30vw);border-radius:1.2vmin;border:.4vmin solid #c9c2d6;display:flex;align-items:center;justify-content:center;overflow:hidden}.dsg-dlpv .pv img{max-width:100%;max-height:100%}.dsg-dlpv .pv.ck{background:#fff url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27%3E%3Crect width=%278%27 height=%278%27 fill=%27%23ddd%27/%3E%3Crect x=%278%27 y=%278%27 width=%278%27 height=%278%27 fill=%27%23ddd%27/%3E%3C/svg%3E")}.dsg-dlpv .pv.wh{background:#fff}.dsg-dlpv label{position:relative}.dsg-dlpv input{position:absolute;opacity:0;width:1px;height:1px;pointer-events:none}.dsg-dlpv input:checked+.pv{border-color:#ffd23f;box-shadow:0 0 0 .5vmin #ff7a59}.dsg-dlpv input:checked~.cap{color:#e0561f}.dsg-dlpv input:checked~.cap::before{content:"✔ "}',
'.dsg-dr .th{height:22vmin;border-radius:1.2vmin;background:#fff url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27%3E%3Crect width=%278%27 height=%278%27 fill=%27%23eee%27/%3E%3Crect x=%278%27 y=%278%27 width=%278%27 height=%278%27 fill=%27%23eee%27/%3E%3C/svg%3E");display:flex;align-items:center;justify-content:center;overflow:hidden}',
'.dsg-dr .x.rn{right:auto;left:.4vmin;background:rgba(40,90,200,.75)}.dsg-dr .th img{max-width:100%;max-height:100%}.dsg-dr .x{position:absolute;right:.4vmin;top:.4vmin;border:0;border-radius:50%;width:4.4vmin;height:4.4vmin;background:rgba(0,0,0,.55);color:#fff;font-size:2.2vmin}',
/* 編輯器 */
'#dsg-ed{position:absolute;inset:0;display:grid;grid-template-rows:auto 1fr;grid-template-columns:28vw 1fr 22vw}',
/* ★ v1.5.17(2026-12-10・老師「新增四指隱藏所有介面的功能,也有個按鈕固定在左上角『隱藏介面開關』」)#dsg-ed.uih = 只留畫布(上方工具列、左右面板、比例/旋轉列、存檔時間全部收起);左上角 #dsg-uib 一直都在 */
'#dsg-ed.uih{grid-template-columns:minmax(0,1fr) !important;grid-template-rows:minmax(0,1fr) !important}#dsg-ed.uih .mid{grid-column:1/-1 !important;grid-row:1/-1 !important}#dsg-ed.uih .bar,#dsg-ed.uih .lib,#dsg-ed.uih .prop,#dsg-ed.uih .dsg-zs,#dsg-ed.uih .dsg-zb,#dsg-ed.uih .dsg-stamp,#dsg-ed.uih .mgpk-wur,#dsg-ed.uih .dsg-lockbar{display:none !important}#dsg-ed.uih .bar{padding:0}',
'#dsg-uib{position:absolute;left:calc(.9vmin + env(safe-area-inset-left));top:calc(.9vmin + env(safe-area-inset-top));z-index:40;display:flex;align-items:center;gap:.5vmin;min-width:40px;min-height:36px;padding:.6vmin 1.2vmin;border:.35vmin solid rgba(255,255,255,.85);border-radius:3vmin;background:rgba(30,24,48,.72);color:#fff;font:inherit;font-weight:900;font-size:1.9vmin;font-size:max(12px,1.9vmin);cursor:pointer;touch-action:manipulation;box-shadow:0 .4vmin 1vmin rgba(0,0,0,.35)}#dsg-uib:active{transform:translateY(.2vmin)}#dsg-ed.uih #dsg-uib{opacity:.55}#dsg-ed.uih #dsg-uib:hover{opacity:1}',
'#dsg-ed:not(.uih) .bar{padding-left:calc(15vmin + env(safe-area-inset-left)) !important}',
'#dsg-ed .bar{grid-column:1/4;display:flex;gap:1vmin;align-items:center;padding:1vmin calc(1.4vmin + env(safe-area-inset-right)) 1vmin calc(1.4vmin + env(safe-area-inset-left));background:rgba(0,0,0,.28)}',
'#dsg-ed .bar .t{font-weight:900;font-size:2.4vmin;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:26vw}#dsg-ed .bar .sp{flex:1}#dsg-ed .bar .ops{font-size:2vmin;opacity:.9;white-space:nowrap}',
'#dsg-ed .bar .dsg-b{font-size:2vmin;padding:.9vmin 1.4vmin}',
'#dsg-ed .lib{overflow:hidden;display:flex;flex-direction:column;background:rgba(0,0,0,.18);padding-left:env(safe-area-inset-left)}',
'#dsg-ed .tabs{display:flex;flex-wrap:wrap;gap:.6vmin;padding:1vmin}#dsg-ed .tabs button{border:0;border-radius:1.2vmin;padding:.8vmin 1vmin;font-size:1.9vmin;font-weight:900;background:rgba(255,255,255,.18);color:#fff}',
'#dsg-ed .tabs button.on{background:#ffd45a;color:#4a2a00}',
'#dsg-ed .lbody{flex:1;overflow-y:auto;padding:0 1vmin 2vmin;-webkit-overflow-scrolling:touch}',
'.dsg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(11vmin,1fr));gap:.8vmin}',
'.dsg-it{background:rgba(255,255,255,.9);border-radius:1.2vmin;height:11vmin;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#333;font-size:1.5vmin;overflow:hidden;padding:.4vmin}',
'.dsg-it img{max-width:90%;max-height:7.4vmin;pointer-events:none}.dsg-it span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}',
'.dsg-sec{font-weight:900;font-size:2vmin;margin:1.2vmin 0 .6vmin;color:#ffe08a}',
'.dsg-chips{display:flex;flex-wrap:wrap;gap:.6vmin}.dsg-chips button{border:0;border-radius:1.2vmin;padding:.7vmin 1.1vmin;font-size:1.8vmin;font-weight:800;background:rgba(255,255,255,.85);color:#333}',
'.dsg-chips button.on{background:#ffd45a;color:#4a2a00;box-shadow:0 0 0 .3vmin #fff inset}',
'#dsg-ed .mid{position:relative;overflow:hidden;touch-action:none}',
'#dsg-stage{position:absolute;left:0;top:0;transform-origin:0 0;background:#fff url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2724%27 height=%2724%27%3E%3Crect width=%2712%27 height=%2712%27 fill=%27%23e9e9e9%27/%3E%3Crect x=%2712%27 y=%2712%27 width=%2712%27 height=%2712%27 fill=%27%23e9e9e9%27/%3E%3C/svg%3E");box-shadow:0 1vmin 3vmin rgba(0,0,0,.45);overflow:hidden}',
'#dsg-stage .ly{position:absolute;inset:0}#dsg-stage .ly>*{position:absolute;transform-origin:50% 50%}#dsg-stage .ly .slot{left:0;top:0;pointer-events:none;transform:none}',
'#dsg-stage .ly img{-webkit-user-drag:none;user-select:none}',
'#dsg-stage .txt{white-space:nowrap;line-height:1;text-align:center}',
'#dsg-paint{position:absolute;left:0;top:0;pointer-events:none}#dsg-stage.painting #dsg-paint{pointer-events:auto;cursor:crosshair}',
/* ★ 老師 13:35:三種創作風格(自由手繪/像素點陣/向量繪圖)+ 功能名稱標籤可隱藏 */
'#dsg-grid{position:absolute;left:0;top:0;pointer-events:none;display:none}#dsg-stage.pixmode #dsg-grid{display:block}',
'#dsg-guide{position:absolute;left:0;top:0;pointer-events:none}#dsg-stage.posing #dsg-guide{pointer-events:auto;z-index:6;touch-action:none;cursor:grab}#dsg-stage.posing #dsg-sel{display:none!important}.dsg-pzrow{display:flex;flex-wrap:wrap;gap:.6vmin;margin:.5vmin 0}.dsg-pzrow button{flex:1 1 auto}.dsg-pzv{font-size:1.7vmin;opacity:.8;margin-top:.4vmin}.dsg-ref{margin:.6vmin 0;background:rgba(255,255,255,.08);border-radius:1.2vmin;padding:.4vmin .8vmin}.dsg-ref summary{cursor:pointer;font-weight:900;font-size:2.1vmin;padding:.8vmin .2vmin}.dsg-it.on{outline:.5vmin solid #ffd23f}',   /* ★ v1.0.3 動作骨架/參考圖片(描圖用,不進作品) */
'#dsg-stage.vecmode{cursor:crosshair}#dsg-stage .ly svg{overflow:visible}',
'html.dsg-hand #dsg-mid,html.dsg-hand #dsg-mid *{cursor:grab!important}html.dsg-grabbing #dsg-mid,html.dsg-grabbing #dsg-mid *{cursor:grabbing!important}',   /* ★ v1.1.2 空白鍵 = 手掌游標 */
'#dsg-stage.painting .ly{pointer-events:none}#dsg-grid{z-index:80}#dsg-sel{z-index:85}',
/* ★ v1.1.0 圖層畫布(z-index = 圖層順序 1~)、一筆草稿層、效果層(剪刀/變形/倒數圈)、描圖參考在最下面 */
'#dsg-lw{position:absolute;left:0;top:0;width:100%;height:100%;isolation:isolate;z-index:1}',
'#dsg-ed.gv #dsg-lw{filter:grayscale(1)}',
'#dsg-selbar button,#dsg-adjbar button,#dsg-ctx button,#dsg-refw button{min-height:0}',   /* ★ v1.632.0 主程式全域 button{min-height:52px} 不要撐高小工具列 */
'@media (max-height:520px){#dsg-selbar,#dsg-adjbar{gap:3px!important;padding:3px 4px!important;font-size:10px!important;bottom:2px!important;max-width:100%!important;border-width:2px!important}#dsg-selbar button,#dsg-adjbar button{font-size:10px!important;padding:2px 4px!important;border-width:1.5px!important}#dsg-adjbar input[type=range]{width:70px!important}#dsg-refw{transform:scale(.8);transform-origin:0 0}}',   /* ★ v1.632.0 手機橫放:選取列/調整列變小,不要蓋住整張畫布 */   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)🌗 黑白檢視(只是畫面濾鏡,作品不變) */
'#dsg-ed .dsg-stks{display:grid;grid-template-columns:repeat(6,1fr);gap:.4vmin}#dsg-ed .dsg-chips.dsg-stks button{font-size:max(18px,3vmin);line-height:1.15;padding:.25vmin 0;min-height:0;min-width:0}',   /* ★ v1.631.0 🏷 貼紙格子 */   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)圖層容器:混合模式只跟圖層之間混 */
'#dsg-stage canvas.dsg-pl,#dsg-scr,#dsg-fx{position:absolute;left:0;top:0;pointer-events:none}#dsg-scr{display:none}#dsg-fx{z-index:70}#dsg-guide{z-index:0}#dsg-stage.posing #dsg-guide{z-index:90}',
'.dsg-brs{display:grid;grid-template-columns:repeat(auto-fill,minmax(8.4vmin,1fr));gap:.6vmin}.dsg-brs button{border:0;border-radius:1.2vmin;padding:.6vmin .2vmin;font-size:1.55vmin;font-weight:900;background:rgba(255,255,255,.85);color:#333;line-height:1.15}.dsg-brs button b{display:block;font-size:3.2vmin}.dsg-brs button.on{background:#ffd45a;color:#4a2a00;box-shadow:0 0 0 .3vmin #fff inset}',
'#dsg-root.nolb .dsg-brs b{font-size:3.8vmin}',
'.dsg-curc{display:flex;align-items:center;gap:1vmin;margin-bottom:.6vmin}.dsg-eyed{margin-left:auto;font:inherit;font-weight:900;font-size:1.9vmin;padding:.6vmin 1.1vmin;border-radius:1.2vmin;border:.3vmin solid #8a6cc9;background:#fff;color:#3d2f57;cursor:pointer;white-space:nowrap;touch-action:manipulation}.dsg-eyed.on{background:#ffd93b;border-color:#e0a800;box-shadow:0 0 0 .4vmin rgba(255,217,59,.45)}.dsg-curc .dsg-sw{width:6vmin;height:6vmin;border-radius:1.4vmin;touch-action:none;cursor:grab}.dsg-curc b{font-size:1.8vmin}#dsg-wheel{margin:.4vmin 0}.dsg-qsw .dsg-sw{width:3.8vmin;height:3.8vmin;touch-action:none;cursor:pointer}',
'.dsg-lyr{display:flex;align-items:center;gap:.6vmin;background:rgba(255,255,255,.14);border:.3vmin solid transparent;border-radius:1.2vmin;padding:.4vmin;margin:.4vmin 0;cursor:pointer;font-size:1.8vmin;font-weight:800}',
'.dsg-lmsb{display:flex;align-items:center;gap:.6vmin;flex-wrap:wrap;background:#2d6fb8;color:#fff;border-radius:1vmin;padding:.5vmin .8vmin;margin:.3vmin 0;font-weight:900;font-size:1.7vmin;font-size:max(12px,1.7vmin)}.dsg-lmsb span{flex:1 1 auto;min-width:0}.dsg-lmsb button{font-size:1.7vmin;font-size:max(12px,1.7vmin);padding:.4vmin 1vmin;border-radius:.8vmin;font-weight:900}.dsg-lmsb button[disabled]{opacity:.45}',
'.dsg-lyr .mck{font-size:2.4vmin;font-size:max(15px,2.4vmin);flex:0 0 auto;line-height:1}.dsg-lyr.mno{opacity:.45}.dsg-lyr.mon{border-color:#7fd0ff;background:rgba(80,160,255,.3)}',
'.dsg-lyr.on{background:rgba(255,212,90,.35);border-color:#ffd45a}.dsg-lyr.tg,.dsg-lyr.hot{border-color:#7fd0ff;box-shadow:0 0 0 .4vmin #3b8fe0}.dsg-lyr img,.dsg-lyr .lic{width:5vmin;height:5vmin;object-fit:contain;background:#fff;border-radius:.6vmin;flex:0 0 auto;display:flex;align-items:center;justify-content:center;color:#333;font-size:2.6vmin}',
'.dsg-lyr .nm{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.dsg-lyr button{border:0;border-radius:.8vmin;background:rgba(255,255,255,.85);font-size:1.8vmin;padding:.3vmin .6vmin;flex:0 0 auto}.dsg-lyr .tags{font-size:1.5vmin;opacity:.85}',
'.dsg-lmn{background:rgba(0,0,0,.32);border:.3vmin solid #ffd45a;border-radius:1.2vmin;padding:.6vmin .8vmin;margin:-.2vmin 0 .6vmin;font-size:1.8vmin;font-weight:800}.dsg-lmn .r{display:flex;align-items:center;gap:.8vmin;margin:.4vmin 0}.dsg-lmn input[type=range]{flex:1;min-width:0}.dsg-lmn label{flex:1;display:flex;align-items:center;gap:.6vmin}.dsg-lmn input[type=checkbox]{width:3vmin;height:3vmin}.dsg-lmn button{border:0;border-radius:50%;width:3.6vmin;height:3.6vmin;background:#7fd0ff;color:#123;font-weight:900;font-size:1.9vmin;flex:0 0 auto}',
'.dsg-lyb{display:flex;gap:.6vmin;margin:.4vmin 0}.dsg-lyb button{flex:1;border:0;border-radius:1vmin;background:rgba(255,255,255,.85);font-size:1.8vmin;font-weight:900;padding:.6vmin 0}.dsg-lya{display:flex;align-items:center;gap:.8vmin;font-size:1.8vmin}.dsg-lya input{flex:1}',
'.dsg-stamp{position:absolute;right:calc(1vmin + env(safe-area-inset-right));bottom:calc(1vmin + env(safe-area-inset-bottom));z-index:7;background:rgba(0,0,0,.55);border-radius:1.6vmin;padding:.4vmin 1.2vmin;font-size:max(12px,1.7vmin);font-weight:800;pointer-events:none}',
'.dsg-pm{display:grid;grid-template-columns:1fr 1fr 1fr;gap:.6vmin;margin-bottom:1vmin}.dsg-pm button{border:0;border-radius:1.2vmin;padding:1vmin .4vmin;font-size:1.8vmin;font-weight:900;background:rgba(255,255,255,.18);color:#fff}.dsg-pm button.on{background:#ffd45a;color:#4a2a00}.dsg-pm b{display:block;font-size:3.4vmin}',
'#dsg-root.nolb .lb{display:none}#dsg-root.nolb .dsg-pm b{font-size:4vmin}',
'.dsg-tip{font-size:1.8vmin;opacity:.85;margin-top:1vmin}',
'@media (orientation:landscape) and (max-height:520px){.dsg-tip{font-size:2.7vmin}.dsg-pm button{font-size:2.7vmin}.dsg-pm b{font-size:4.4vmin}#dsg-ed .prop label{font-size:2.8vmin}}',
'#dsg-sel{position:absolute;border:3px dashed #ff3d8a;pointer-events:none;display:none;transform-origin:50% 50%}',
'#dsg-sel i{position:absolute;right:-22px;bottom:-22px;width:44px;height:44px;border-radius:50%;background:#ff3d8a;border:4px solid #fff;pointer-events:auto;touch-action:none;box-shadow:0 2px 6px rgba(0,0,0,.4)}',
'#dsg-ed .prop{overflow-y:auto;background:rgba(0,0,0,.18);padding:1.2vmin calc(1.2vmin + env(safe-area-inset-right)) 2vmin 1.2vmin;font-size:2vmin;-webkit-overflow-scrolling:touch}',
'#dsg-ed .prop label{display:block;margin:1vmin 0 .3vmin;font-weight:800}#dsg-ed .prop input[type=range]{width:100%;height:4vmin}',
'#dsg-ed .prop .row{display:flex;flex-wrap:wrap;gap:.6vmin;margin-top:1vmin}#dsg-ed .prop .row .dsg-b{font-size:1.8vmin;padding:.8vmin 1vmin}',
/* ★ v1.1.3(老師「設計師畫布也改成同樣的固定方式」)右欄三段:選色器固定在上面、圖層小視窗自己捲、選到物件的屬性在最下面(內容多時自己捲);直式版面維持整欄捲(放在下方 portrait 區塊覆寫) */
'#dsg-ed .prop{display:flex;flex-direction:column;overflow:hidden}#dsg-pcol{flex:0 0 auto}',
'#dsg-ed .dsg-lwin{flex:1 1 0;min-height:20vmin;display:flex;flex-direction:column;margin-top:.8vmin;border:.3vmin solid rgba(255,255,255,.35);border-radius:1.2vmin;background:rgba(0,0,0,.15);overflow:hidden}',
'#dsg-ed .dsg-lwh{flex:0 0 auto;display:flex;align-items:center;gap:.6vmin;padding:.3vmin .6vmin;background:rgba(255,255,255,.12);border-bottom:.25vmin solid rgba(255,255,255,.3)}#dsg-ed .dsg-lwh .dsg-sec{margin:0;white-space:nowrap}#dsg-ed .dsg-lwh .dsg-lyb{flex:1;min-width:0}',
'#dsg-lys{position:relative;flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;padding:0 .5vmin}',
'#dsg-pitem{flex:0 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y}',
'#dsg-ed input[type=text],.dsg-m input[type=text],.dsg-m textarea,.dsg-m select,#dsg-ed select{font-size:2.2vmin;padding:.8vmin;border-radius:1vmin;border:0;width:100%;font-family:inherit}',
'.dsg-sw{display:inline-block;width:4.6vmin;height:4.6vmin;border-radius:50%;border:.4vmin solid #fff;margin:.3vmin}.dsg-sw.on{box-shadow:0 0 0 .5vmin #ffd45a}',
'#dsg-ed.locked .lib,#dsg-ed.locked .prop{opacity:.55;pointer-events:none}',
'.dsg-lockbar{position:absolute;left:50%;bottom:calc(2vmin + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(0,0,0,.72);padding:1vmin 2vmin;border-radius:2vmin;font-size:2.1vmin;font-weight:800;white-space:nowrap;z-index:3}',
/* 視窗 */
'.dsg-m{position:fixed;inset:0;z-index:9500;background:rgba(10,6,20,.6);display:flex;align-items:safe center;justify-content:center;padding:2vmin}',
'.dsg-dr .dl.ts{background:rgba(200,110,30,.9)}.dsg-tsc{margin-top:.6vmin;font-size:.9em;background:rgba(255,200,90,.22);border-radius:1vmin;padding:.4vmin .6vmin}.dsg-tsg{margin-top:.4vmin;font-size:.9em;background:rgba(120,230,160,.25);border-radius:1vmin;padding:.4vmin .6vmin;text-align:left}.dsg-tsg.old{background:rgba(255,255,255,.16)}.dsg-tsg .tip{font-size:.92em;margin-top:.2vmin;word-break:break-all}',   /* ★ v1.640.0 */
'.dsg-ibm .box{width:min(94vw,120vmin)}.dsg-ibbig{background:repeating-conic-gradient(#eee 0 25%,#fff 0 50%) 0 0/3vmin 3vmin;border-radius:1.4vmin;text-align:center;padding:1vmin;margin:.6vmin 0}.dsg-ibbig img{max-width:100%;max-height:44vh;object-fit:contain}.dsg-ibform{display:flex;flex-wrap:wrap;gap:1vmin 2.4vmin;align-items:center;margin:.8vmin 0}.dsg-m .dsg-ibform input,.dsg-m .dsg-ibform select,.dsg-m .dsg-ibform textarea{font:inherit;padding:.3vmin .8vmin;border:.25vmin solid #8a7aa0;border-radius:.8vmin;background:#fff;color:#2b2335;box-sizing:border-box}.dsg-ibform input[type=number]{width:5.5em}.dsg-ibform label{white-space:nowrap}.dsg-ibform label[style]{white-space:normal;flex-basis:100%}.dsg-m .dsg-star,.dsg-m .dsg-star:active{border:0;background:none;box-shadow:none;transform:none;min-width:0;min-height:0;font-size:1.5em;cursor:pointer;padding:0 .2vmin;margin:0}.dsg-ttab{width:100%;border-collapse:collapse;margin:.6vmin 0}.dsg-ttab td,.dsg-ttab th{border-bottom:.2vmin solid #ddd;padding:.4vmin .6vmin;text-align:left}#dsg-ibbar select{font:inherit;padding:.2vmin .6vmin;border-radius:.8vmin}',
'.dsg-m .box{background:#fff;color:#2b2335;border-radius:2.4vmin;padding:2.6vmin 3vmin;width:min(92vw,110vmin);max-height:min(92dvh,92vh);overflow-y:auto;font-size:2.3vmin;line-height:1.55;box-sizing:border-box;-webkit-overflow-scrolling:touch}',
'.dsg-m h3{margin:0 0 1.2vmin;font-size:3.2vmin}.dsg-m .btns{display:flex;gap:1.2vmin;justify-content:flex-end;flex-wrap:wrap;margin-top:2vmin}',
'.dsg-m .dsg-b{font-size:2.3vmin}.dsg-m .dsg-b.ghost{background:#eee;color:#555}',
'.dsg-m .rl{display:flex;gap:1.2vmin;align-items:center;background:#fff4f4;border-radius:1.4vmin;padding:.9vmin 1.4vmin;margin:.6vmin 0}.dsg-m .rl b{color:#c0392b}',
'.dsg-m .qk{display:flex;gap:1vmin;align-items:flex-start;padding:.8vmin 0;border-bottom:1px dashed #ddd}.dsg-m .qk .ic{font-size:3vmin}.dsg-m .qk small{display:block;color:#7a6f86}',
'.dsg-m .ck{display:flex;gap:1.2vmin;align-items:center;font-weight:900;margin-top:1.4vmin;font-size:2.4vmin}.dsg-m .ck input{width:4vmin;height:4vmin}',
'.dsg-m.premium .box{background:linear-gradient(#0f1d3a,#1b2d55);color:#f3e7c4;border:.4vmin solid #c9a44c}.dsg-m.premium .rl{background:rgba(255,255,255,.06)}',
/* 老師台 */
'.dsg-gm .tabs{display:flex;gap:1vmin;margin-bottom:1.4vmin;flex-wrap:wrap}.dsg-gm .tabs button{border:0;border-radius:1.2vmin;padding:1vmin 1.6vmin;font-size:2.1vmin;font-weight:900;background:#eee}.dsg-gm .tabs button.on{background:#3d2f57;color:#fff}',
'.dsg-gl{display:grid;grid-template-columns:repeat(auto-fill,minmax(36vmin,1fr));gap:1.4vmin}',
'.dsg-gc{border:.3vmin solid #ddd;border-radius:1.6vmin;padding:1.2vmin;font-size:1.9vmin}.dsg-gc .im{height:30vmin;background:#f3f3f3;border-radius:1vmin;display:flex;align-items:center;justify-content:center;overflow:hidden}.dsg-gc .im img{max-width:100%;max-height:100%}',
'.dsg-gc .row{display:flex;gap:.8vmin;flex-wrap:wrap;margin-top:.8vmin}.dsg-gc .dsg-b{font-size:1.8vmin;padding:.7vmin 1.1vmin}',
'.dsg-gate{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2vmin;font-size:3vmin;text-align:center;padding:4vmin}',
/* iPad(較高的畫面):左右欄稍窄 */
'@media (min-aspect-ratio:4/3) and (max-aspect-ratio:3/2){#dsg-ed{grid-template-columns:30vw 1fr 23vw}}',
/* 手機橫向(矮螢幕):字放大、兩側欄加寬(鐵律〇之二;放最後) */
'@media (orientation:landscape) and (max-height:520px){#dsg-ed{grid-template-columns:31vw 1fr 25vw}#dsg-ed .bar .dsg-b{font-size:3vmin;padding:1vmin 1.6vmin}#dsg-ed .bar .t{font-size:3.2vmin}#dsg-ed .bar .ops{font-size:2.8vmin}',
' #dsg-ed .tabs button{font-size:2.8vmin;padding:1vmin 1.3vmin}.dsg-grid{grid-template-columns:repeat(auto-fill,minmax(15vmin,1fr))}.dsg-it{height:15vmin;font-size:2.3vmin}.dsg-it img{max-height:10vmin}',
' .dsg-chips button{font-size:2.7vmin}.dsg-sec{font-size:2.9vmin}#dsg-ed .prop{font-size:2.9vmin}#dsg-ed .prop .row .dsg-b{font-size:2.7vmin}',
' .dsg-card{font-size:3.2vmin}.dsg-b{font-size:3.2vmin}.dsg-new button{font-size:4.4vmin}.dsg-new small{font-size:2.9vmin}.dsg-dr{font-size:2.8vmin}#dsg-hub h1{font-size:5.2vmin}',
' .dsg-m .box{font-size:3.2vmin}.dsg-m h3{font-size:4.2vmin}.dsg-m .dsg-b{font-size:3.2vmin}.dsg-chip{font-size:2.8vmin}.dsg-gc{font-size:2.8vmin}.dsg-lockbar{font-size:3vmin}}',
/* ★ v1.0.6(2026-11-08・老師「讓手機和平板都可以直式進行繪圖。面板優化讓繪圖區更寬敞」+ 雙指縮放)
   ① 直式:上=工具列、中=畫布(佔滿整個寬度)、下=左右兩塊面板(工具|屬性),面板高約三分之一;手機直式字級比照手機橫式(以畫面短邊 vmin 計)。
   ② ◧ 面板:收起兩側(直式是下方)面板 ⇒ 畫布最大;記在這台(dsg_pc)。
   ③ 縮放比例鈕 #dsg-zb:放大/縮小/挪動過才出現在畫布左上角,點一下回到原本大小。
   ④ 設計師模式不再出現「請把裝置轉成橫的」遮罩(index 也有同一條,這裡是保險)。放最後(鐵律〇之二)。 */
'html.dsg-mode #mg-rotate-overlay,html.dsg-mode #rotate-overlay{display:none !important}',
'.dsg-zb{position:absolute;left:calc(1vmin + env(safe-area-inset-left));top:1vmin;z-index:7;border:0;border-radius:2vmin;padding:.7vmin 1.4vmin;font-size:max(13px,1.9vmin);font-weight:900;background:rgba(0,0,0,.62);color:#fff;box-shadow:0 .3vmin .8vmin rgba(0,0,0,.35)}',
/* ★ v1.3.2(2026-12-02・老師「右上角新增『畫布顯示比例』的長條可以直接左右拉動,功能同放大縮小畫面」)#dsg-zs:畫布區右上角常駐 */
'#dsg-ed .dsg-zs{position:absolute;right:calc(1vmin + env(safe-area-inset-right));top:1vmin;z-index:8;display:flex;align-items:center;gap:.8vmin;background:rgba(0,0,0,.58);border-radius:2vmin;padding:.5vmin 1.1vmin;color:#fff;font-size:max(12px,1.7vmin);font-weight:900;box-shadow:0 .3vmin .8vmin rgba(0,0,0,.3);touch-action:none}',
'#dsg-ed .dsg-zs input{width:clamp(96px,20vmin,240px);height:max(18px,2.6vmin);margin:0;accent-color:#ffd23f;touch-action:none}',
'#dsg-ed .dsg-rs{top:calc(2vmin + max(28px,4.6vmin));gap:.5vmin;padding:.4vmin .9vmin}#dsg-ed .dsg-rs.on{box-shadow:0 0 0 .3vmin #ffd23f}',   /* ★ v1.3.8 旋轉列在顯示比例長條下方 */
'#dsg-ed #dsg-rs input{width:3.6em;height:auto;min-height:0;padding:.2vmin .3vmin;border:0;border-radius:1vmin;font:inherit;text-align:center;color:#2b2335;background:#fff;accent-color:auto}',
'#dsg-ed #dsg-rs button{padding:.3vmin .7vmin}',
'#dsg-ed .dsg-zs b{min-width:3.3em;text-align:right;font-variant-numeric:tabular-nums}',
'#dsg-ed .dsg-zs button{min-height:0;border:0;border-radius:1.4vmin;padding:.3vmin 1vmin;font:inherit;background:rgba(255,255,255,.22);color:#fff;cursor:pointer}',
'#dsg-ed.pc{grid-template-columns:0 1fr 0 !important}#dsg-ed.pc .lib,#dsg-ed.pc .prop{display:none}',
'#dsg-ed .bar{flex-wrap:wrap;row-gap:.6vmin}',
'@media (orientation:portrait){#dsg-ed{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) 34vh}',
' #dsg-ed .bar{grid-column:1/3;grid-row:1}#dsg-ed .mid{grid-column:1/3;grid-row:2}#dsg-ed .lib{grid-column:1;grid-row:3;border-top:.4vmin solid rgba(255,255,255,.22);padding-left:0}#dsg-ed .prop{grid-column:2;grid-row:3;border-top:.4vmin solid rgba(255,255,255,.22);padding-bottom:calc(2vmin + env(safe-area-inset-bottom))}',
' #dsg-ed .lbody{padding-bottom:calc(2vmin + env(safe-area-inset-bottom))}#dsg-ed .bar .t{max-width:40vw}',
' #dsg-ed.pc{grid-template-columns:1fr 1fr !important;grid-template-rows:auto minmax(0,1fr) 0}.dsg-lockbar{white-space:normal;text-align:center;width:90%}',
' #dsg-ed .prop{display:block;overflow-y:auto}#dsg-ed .dsg-lwin{display:block;overflow:visible}#dsg-lys,#dsg-pitem{overflow:visible}}',   /* ★ v1.1.3 直式:右下面板只有 34vh 高,選色器固定會把圖層擠沒 ⇒ 維持整個面板一起捲 */
'@media (orientation:portrait) and (max-width:600px){#dsg-ed{grid-template-rows:auto minmax(0,1fr) 38vh}#dsg-ed .bar .lb{display:none}#dsg-ed .bar .dsg-b{font-size:4.2vmin;padding:1.4vmin 2.2vmin}#dsg-ed .bar .t{font-size:3.8vmin;max-width:34vw}#dsg-ed .bar .ops{font-size:3.4vmin}',
' #dsg-ed .tabs button{font-size:3.3vmin;padding:1.3vmin 1.6vmin}.dsg-grid{grid-template-columns:repeat(auto-fill,minmax(15vmin,1fr))}.dsg-it{height:15vmin;font-size:2.6vmin}.dsg-it img{max-height:10vmin}',
' .dsg-chips button{font-size:3.2vmin}.dsg-sec{font-size:3.4vmin}#dsg-ed .prop{font-size:3.3vmin}#dsg-ed .prop .row .dsg-b{font-size:3.2vmin}#dsg-ed .prop label{font-size:3.3vmin}#dsg-ed .prop input[type=range]{height:6vmin}',
' .dsg-tip{font-size:3.1vmin}.dsg-pm button{font-size:3.1vmin}.dsg-pm b{font-size:5vmin}.dsg-pzv{font-size:3vmin}.dsg-sw{width:7vmin;height:7vmin}#dsg-ed input[type=text],#dsg-ed select{font-size:3.6vmin}',
' .dsg-card{font-size:3.6vmin}.dsg-b{font-size:3.6vmin}.dsg-new{grid-template-columns:1fr}.dsg-new button{font-size:5vmin}.dsg-new small{font-size:3.3vmin}.dsg-dr{font-size:3.2vmin}.dsg-drafts{grid-template-columns:repeat(auto-fill,minmax(40vmin,1fr))}.dsg-dr .th{height:40vmin}.dsg-dr .x{width:7vmin;height:7vmin;font-size:3.4vmin}#dsg-hub h1{font-size:6vmin}',
' .dsg-m .box{font-size:3.7vmin}.dsg-m h3{font-size:4.8vmin}.dsg-m .dsg-b{font-size:3.7vmin}.dsg-chip{font-size:3.2vmin}.dsg-gc{font-size:3.2vmin}.dsg-lockbar{font-size:3.4vmin}.dsg-zb{font-size:13px}}',
/* ★ v1.1.0 新面板(畫筆格、圖層列、選色器)手機橫放/直放字級(放最後,鐵律〇之二) */
'@media (orientation:landscape) and (max-height:520px){.dsg-brs{grid-template-columns:repeat(auto-fill,minmax(12vmin,1fr))}.dsg-brs button{font-size:2.3vmin}.dsg-brs button b{font-size:4.4vmin}.dsg-lyr,.dsg-lyr button,.dsg-lyb button,.dsg-lya{font-size:2.7vmin}.dsg-lyr img,.dsg-lyr .lic{width:7vmin;height:7vmin}.dsg-curc b{font-size:2.6vmin}.dsg-curc .dsg-sw{width:8vmin;height:8vmin}.dsg-qsw .dsg-sw{width:5.4vmin;height:5.4vmin}.dsg-lmn{font-size:2.7vmin}.dsg-lmn button{width:5.4vmin;height:5.4vmin;font-size:2.8vmin}.dsg-lmn input[type=checkbox]{width:4.4vmin;height:4.4vmin}}',
'@media (orientation:portrait) and (max-width:600px){.dsg-brs{grid-template-columns:repeat(auto-fill,minmax(13vmin,1fr))}.dsg-brs button{font-size:2.6vmin}.dsg-brs button b{font-size:5vmin}.dsg-lyr,.dsg-lyr button,.dsg-lyb button,.dsg-lya{font-size:3.1vmin}.dsg-lyr img,.dsg-lyr .lic{width:8vmin;height:8vmin}.dsg-curc b{font-size:3vmin}.dsg-qsw .dsg-sw{width:6vmin;height:6vmin}.dsg-lmn{font-size:3.1vmin}.dsg-lmn button{width:6vmin;height:6vmin;font-size:3.2vmin}.dsg-lmn input[type=checkbox]{width:5vmin;height:5vmin}}',
/* ★ v1.1.3 手機橫放:右欄矮,選色器縮到約三成畫面高,留空間給圖層小視窗 */
'@media (orientation:landscape) and (max-height:520px){#dsg-wheel canvas{max-width:min(230px,27vh) !important}#dsg-pcol>.dsg-sec{display:none}#dsg-pcol .dsg-curc{margin:0 0 .4vmin}#dsg-pcol .dsg-eyed{font-size:2.8vmin;padding:.4vmin .9vmin}#dsg-pcol .dsg-curc .dsg-sw{width:5.4vmin;height:5.4vmin}#dsg-pcol .dsg-qsw .dsg-sw{width:4.6vmin;height:4.6vmin}#dsg-ed .dsg-lwin{min-height:16vmin;margin-top:.4vmin}#dsg-ed .dsg-lwh .dsg-sec{font-size:2.6vmin}}',
/* ★ v1.1.4(2026-11-18・老師「圖層的欄位太擁擠,適當調整讓圖層區至少可以完整顯示三層,縮小上下搬移和重新命名等功能按鈕」)
   圖層列變矮(縮圖 4.2vmin、列距縮小)、✏️ ⋯ 與標題列 ＋▲▼🗑 縮小;圖層小視窗最小高度 = 標題列＋三列,選到物件時屬性區自己捲,不再把圖層擠掉。
   放在整個 CSS 最後(各尺寸的 @media 都在這裡重寫一次,避免被前面的規則蓋掉) */
'#dsg-ed .dsg-lyr{gap:.45vmin;padding:.25vmin .4vmin;margin:.3vmin 0;font-size:1.7vmin;min-height:4.8vmin;box-sizing:border-box}#dsg-ed .dsg-lyr img,#dsg-ed .dsg-lyr .lic{width:4.2vmin;height:4.2vmin;font-size:2.2vmin}',
'#dsg-ed .dsg-lyr button{font-size:1.4vmin;padding:.15vmin .45vmin;line-height:1.25;border-radius:.6vmin}#dsg-ed .dsg-lwh .dsg-lyb{gap:.4vmin;margin:.2vmin 0}#dsg-ed .dsg-lwh .dsg-lyb button{font-size:1.45vmin;padding:.3vmin 0;border-radius:.7vmin}#dsg-ed .dsg-lwh{padding:.2vmin .5vmin}#dsg-ed .dsg-lwh .dsg-sec{font-size:1.8vmin}',
'#dsg-ed .dsg-lwin{min-height:23vmin}#dsg-pitem{max-height:42%}',
'@media (orientation:landscape) and (max-height:520px){#dsg-ed .dsg-lyr{font-size:2.3vmin;min-height:6.2vmin;padding:.2vmin .5vmin;margin:.25vmin 0}#dsg-ed .dsg-lyr img,#dsg-ed .dsg-lyr .lic{width:5.4vmin;height:5.4vmin;font-size:3vmin}#dsg-ed .dsg-lyr button{font-size:2.6vmin;padding:.3vmin .8vmin}#dsg-ed .dsg-lwh .dsg-lyb button{font-size:2.1vmin;padding:.2vmin 0}#dsg-ed .dsg-lwh .dsg-sec{font-size:2.3vmin}#dsg-ed .dsg-lwin{min-height:28vmin}#dsg-wheel canvas{max-width:min(200px,23vh) !important}#dsg-pcol .dsg-qsw .dsg-sw{width:4.2vmin;height:4.2vmin}}',
'@media (orientation:portrait) and (max-width:600px){#dsg-ed .dsg-lyr{font-size:2.9vmin;min-height:7vmin}#dsg-ed .dsg-lyr img,#dsg-ed .dsg-lyr .lic{width:6vmin;height:6vmin}#dsg-ed .dsg-lyr button{font-size:2.6vmin}#dsg-ed .dsg-lwh .dsg-lyb button{font-size:2.7vmin}}',
'@media (orientation:portrait){#dsg-ed .dsg-lwin{min-height:0}#dsg-pitem{max-height:none}}',
/* ★ v1.2.0(2026-11-19・老師「美術設計師的面板適當縮小左右的工具介面面板尺寸和字體,讓中央畫圖區域加大些」)
   橫放(電腦/iPad/手機):左欄 28vw→21vw、右欄 22vw→18vw(iPad 30/23→22/19、手機橫放 31/25→25/21)⇒ 中間畫布寬度約多 10~15% 螢幕寬;
   面板裡的分頁、素材格、筆刷格、屬性、按鈕字級約縮 15%。直式版面不動。放整個 CSS 最後(鐵律〇之二),選擇器都加 #dsg-ed 確保蓋過前面。 */
'@media (orientation:landscape){#dsg-ed{grid-template-columns:21vw 1fr 18vw}#dsg-ed .tabs{gap:.45vmin;padding:.7vmin}#dsg-ed .tabs button{font-size:1.6vmin;padding:.6vmin .8vmin}#dsg-ed .lbody{padding:0 .7vmin 1.6vmin}',
' #dsg-ed .dsg-grid{grid-template-columns:repeat(auto-fill,minmax(9vmin,1fr));gap:.6vmin}#dsg-ed .dsg-it{height:9vmin;font-size:1.3vmin}#dsg-ed .dsg-it img{max-height:6vmin}#dsg-ed .dsg-sec{font-size:1.7vmin;margin:.9vmin 0 .45vmin}',
' #dsg-ed .dsg-chips button{font-size:1.55vmin;padding:.55vmin .9vmin}#dsg-ed .dsg-brs{grid-template-columns:repeat(auto-fill,minmax(7vmin,1fr));gap:.45vmin}#dsg-ed .dsg-brs button{font-size:1.35vmin}#dsg-ed .dsg-brs button b{font-size:2.7vmin}',
' #dsg-ed .dsg-pm button{font-size:1.55vmin;padding:.7vmin .3vmin}#dsg-ed .dsg-pm b{font-size:2.8vmin}#dsg-ed .dsg-tip{font-size:1.55vmin}#dsg-ed .prop{font-size:1.7vmin;padding:.9vmin calc(.9vmin + env(safe-area-inset-right)) 1.6vmin .9vmin}#dsg-ed .prop label{margin:.7vmin 0 .2vmin}#dsg-ed .prop input[type=range]{height:3.4vmin}#dsg-ed .prop .row .dsg-b{font-size:1.55vmin;padding:.6vmin .8vmin}',
' #dsg-ed .dsg-curc .dsg-sw{width:4.8vmin;height:4.8vmin}#dsg-ed .dsg-curc b{font-size:1.55vmin}#dsg-ed .dsg-qsw .dsg-sw{width:3.2vmin;height:3.2vmin}#dsg-ed .dsg-lmn{font-size:1.55vmin}#dsg-ed input[type=text],#dsg-ed select{font-size:1.9vmin;padding:.6vmin}#dsg-ed .dsg-pkset{font-size:1.5vmin}#dsg-ed .lbody>label,#dsg-ed .lbody label[style]{font-size:1.7vmin}#dsg-ed .lbody input[type=range]{height:3vmin}}',
'@media (orientation:landscape) and (min-aspect-ratio:4/3) and (max-aspect-ratio:3/2){#dsg-ed{grid-template-columns:22vw 1fr 19vw}}',
'@media (orientation:landscape) and (max-height:520px){#dsg-ed{grid-template-columns:25vw 1fr 21vw}#dsg-ed .tabs button{font-size:2.4vmin;padding:.8vmin 1vmin}#dsg-ed .dsg-grid{grid-template-columns:repeat(auto-fill,minmax(12.5vmin,1fr))}#dsg-ed .dsg-it{height:12.5vmin;font-size:2vmin}#dsg-ed .dsg-it img{max-height:8.4vmin}',
' #dsg-ed .dsg-chips button{font-size:2.3vmin}#dsg-ed .dsg-sec{font-size:2.5vmin}#dsg-ed .prop{font-size:2.5vmin}#dsg-ed .prop .row .dsg-b{font-size:2.3vmin}#dsg-ed .prop label{font-size:2.4vmin}#dsg-ed .dsg-pm button,#dsg-ed .dsg-tip{font-size:2.3vmin}#dsg-ed .dsg-pm b{font-size:3.8vmin}',
' #dsg-ed .dsg-brs{grid-template-columns:repeat(auto-fill,minmax(10.5vmin,1fr))}#dsg-ed .dsg-brs button{font-size:2vmin}#dsg-ed .dsg-brs button b{font-size:3.8vmin}#dsg-ed .dsg-pkset{font-size:2.2vmin}#dsg-ed .lbody>label,#dsg-ed .lbody label[style]{font-size:2.4vmin}}',
/* ★ v1.2.0 筆跡設定小區塊(防抖/筆壓,跟創藝工坊共用這台裝置的設定) */
'.dsg-pkset{background:rgba(0,0,0,.22);border-radius:1.2vmin;padding:.5vmin .8vmin;margin:.6vmin 0;font-size:1.7vmin;font-weight:800}.dsg-pkset .r{display:flex;align-items:center;gap:.6vmin;margin:.3vmin 0;flex-wrap:wrap}.dsg-pkset input[type=range]{flex:1;min-width:0}.dsg-pkset button{border:0;border-radius:.8vmin;padding:.2vmin .7vmin;font:inherit;background:rgba(255,255,255,.85);color:#333}.dsg-pkset button.on{background:#ffd45a;color:#4a2a00}',
/* ★ v1.2.7(2026-11-25・老師「右下角的圖層功能鍵太佔空間,高度縮小些。圖層可看的高度提高到三層」)
   根因:小遊戲全域規則 button{min-height:64px}(手機 52px)把圖層小視窗的 ＋▲▼🗑 和每列的 👁 ✏️ ⋯ 都撐到 64px ⇒ 標題列 73px、每列 72px,iPad 只看得到不到兩層。
   修法:圖層小視窗裡的按鈕不吃那條最小高度;標題列按鈕固定矮高度;清單最少留三列的高度。放整個 CSS 最後(鐵律〇之二)。 */
'#dsg-ed #dsg-lwin button,#dsg-ed #dsg-pcol button{min-height:0}#dsg-ed .dsg-lwh{padding:.15vmin .5vmin}#dsg-ed .dsg-lwh .dsg-lyb{margin:.15vmin 0}',
'#dsg-ed .dsg-lwh .dsg-lyb button{height:max(22px,3.2vmin);padding:0;line-height:1}#dsg-ed #dsg-lwin .dsg-lyr{min-height:0;padding-top:.2vmin;padding-bottom:.2vmin}#dsg-ed #dsg-lwin .dsg-lyr button{min-height:max(22px,3.6vmin)}',
'#dsg-ed #dsg-lys{min-height:calc(3 * max(30px,5.6vmin) + 1.6vmin)}',
'@media (orientation:landscape) and (max-height:520px){#dsg-ed .dsg-lwh .dsg-lyb button{height:max(18px,4.4vmin)}#dsg-ed #dsg-lwin .dsg-lyr button{min-height:max(18px,4.6vmin)}#dsg-ed #dsg-lys{min-height:calc(3 * max(24px,6.4vmin) + 1.6vmin)}}',
/* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)手機橫放素材格約 7px、作品卡約 10px 太小 ⇒ 只在手機(橫放高度 ≤520px、直放寬度 ≤600px)設最小 11px;iPad/電腦不吃這兩條,版面不變 */
'@media (orientation:landscape) and (max-height:520px){#dsg-ed .dsg-it{font-size:max(11px,2vmin)}.dsg-dr{font-size:max(11px,2.8vmin)}}',
'@media (orientation:portrait) and (max-width:600px){#dsg-ed .dsg-it,.dsg-it{font-size:max(11px,2.6vmin)}.dsg-dr{font-size:max(11px,3.2vmin)}}',
/* ★ v1.5.14(2026-12-09・老師)① 圖層 ⋯ 選單浮動小視窗(位置由 lmPos 算) ② 右下圖層區至少看得到四層:上面選色區可以縮、自己捲 ③ 最近用過的顏色改成整齊小方塊(一排 10 格) */
'#dsg-ed .dsg-lmn{position:fixed;z-index:80;left:-999px;top:0;visibility:hidden;width:min(46vmin,92vw);box-sizing:border-box;margin:0;background:#2e2442;box-shadow:0 1vmin 3vmin rgba(0,0,0,.55);padding:.8vmin 1vmin}',
'#dsg-ed .dsg-lmn button[data-lm]{min-height:0;padding:.2vmin .8vmin}',
'#dsg-ed #dsg-rcw{display:grid;grid-template-columns:repeat(10,1fr);gap:max(2px,.35vmin);max-width:36vmin}#dsg-ed #dsg-rcw .dsg-sw{width:auto;height:auto;aspect-ratio:1/1;border-radius:.5vmin;border:max(1px,.2vmin) solid rgba(255,255,255,.85);margin:0;box-sizing:border-box}',
'#dsg-ed .dsg-rch{margin:.3vmin 0 .2vmin !important}',
'@media (orientation:landscape){#dsg-ed #dsg-wheel canvas{max-width:min(100%,22vh) !important;height:auto !important}#dsg-ed #dsg-pcol{flex:0 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden}#dsg-ed .dsg-lwin{flex:1 0 auto;min-height:0}#dsg-ed #dsg-lys{flex:0 0 auto;height:calc(4 * (max(30px,5.6vmin) + .8vmin) + 1vmin);min-height:0}}',
'@media (orientation:landscape) and (max-height:520px){#dsg-ed #dsg-lys{height:calc(4 * (max(24px,6.4vmin) + .6vmin) + 1vmin)}}',
/* ★ v1.627.0(2026-12-10・老師「筆刷粗細和透明度改成直式常駐在畫布最左邊緣」)直式滑桿 #dsg-vdock:絕對定位貼在 .mid 左邊(JS vdPos 對齊),.mid 讓出同寬;隱藏介面時一起收 */
'#dsg-ed #dsg-vdock{position:absolute;left:0;top:0;height:0}#dsg-ed.vd .mid{margin-left:max(50px,6.6vmin)}#dsg-ed.uih #dsg-vdock{display:none !important}#dsg-ed.uih .mid{margin-left:0 !important}',
'@media (orientation:landscape){#dsg-ed.pc .mid{grid-column:2;grid-row:2}}','#dsg-ed.uih .mgpk-dkT,#dsg-ed .dsg-zb{display:none!important}',   /* ★ v1.627.0 修:◧ 收合面板時左右面板 display:none ⇒ .mid 被自動排到寬 0 的第 1 欄,畫布整個不見 */
/* ★ v1.627.0(2026-12-10・老師「手機橫向右欄不可以切到顏色區和圖層標題」)只在矮螢幕(手機橫向)縮小:色環、色票、圖層清單只留 2 列高、沒選物件時的小提示收起來;PC/iPad 不變 */
'@media (orientation:landscape) and (max-height:500px){#dsg-ed #dsg-wheel canvas{max-width:min(100%,21vh) !important}#dsg-ed #dsg-wheel{margin:0}#dsg-pcol .dsg-qsw:not(#dsg-rcw) .dsg-sw{width:4.4vmin !important;height:4.4vmin !important;margin:.2vmin}#dsg-pcol .dsg-rch{font-size:2.2vmin !important;margin:.1vmin 0 !important}#dsg-ed .dsg-lwin{min-height:0;margin-top:.3vmin}#dsg-ed #dsg-lys{height:auto;min-height:calc(2 * (max(24px,6.4vmin) + .6vmin) + .6vmin)}#dsg-pitem>.dsg-tip:only-child{display:none}#dsg-ed #dsg-pcol{overflow:visible}}',
/* ★ v1.5.42(2026-12-31・老師「優化所有 ipad 和 mac 電腦網頁版的介面位置和尺寸確保可以完整看到」)① ⋯ 圖層視窗:一列放不下就換行,按鈕不再擠成直條,? 和 ✖ 固定圓形 ② iPad/矮視窗字級下限(手機另有規則,不動) ③ 接近正方形的視窗(分割畫面)左右欄加寬 ④ 臨界值條出現時提示訊息往上讓開 */
'#dsg-ed .dsg-lmn .r{flex-wrap:wrap}#dsg-ed .dsg-lmn label{flex:1 1 0;white-space:nowrap}#dsg-ed .dsg-lmn button[data-lmpop]{flex:1 1 auto !important;white-space:nowrap;padding-left:4px !important;padding-right:4px !important}#dsg-ed .dsg-lmn button[data-lmd],#dsg-ed .dsg-lmn button[data-lmm]{white-space:nowrap}',
'#dsg-ed .dsg-lmn button[data-lmh],#dsg-ed .dsg-lmn button[data-lm]{min-height:0;min-width:0;width:max(28px,3.6vmin);height:max(28px,3.6vmin);padding:0;line-height:1;border-radius:50%;flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center}',
'@media (min-width:601px) and (min-height:521px){#dsg-ed .dsg-lmn{font-size:max(13px,1.55vmin)}#dsg-ed .tabs button{font-size:max(12px,1.6vmin)}#dsg-ed .dsg-sec{font-size:max(12px,1.7vmin)}#dsg-ed .dsg-chips button,#dsg-ed .dsg-tip,#dsg-ed .dsg-pm button,#dsg-ed .dsg-curc b{font-size:max(12px,1.55vmin)}#dsg-ed .dsg-brs button{font-size:max(11px,1.35vmin);line-height:1.15}#dsg-ed .dsg-it{font-size:max(11px,1.3vmin)}#dsg-ed .dsg-pkset{font-size:max(12px,1.5vmin)}#dsg-ed .dsg-pkset button{min-width:28px}#dsg-ed .lbody>label,#dsg-ed .lbody label[style],#dsg-ed .prop{font-size:max(12px,1.7vmin)}#dsg-ed .prop .row .dsg-b{font-size:max(12px,1.55vmin)}#dsg-ed #dsg-lwin .dsg-lyr button{min-width:24px;min-height:max(28px,3.6vmin);font-size:max(12px,1.55vmin)}#dsg-ed .dsg-lwh .dsg-lyb button{height:max(26px,3.2vmin);font-size:max(12px,1.45vmin)}#dsg-ed #dsg-wheel button{min-height:24px;font-size:max(12px,1.6vmin)}#dsg-ed #dsg-zs button,#dsg-ed #dsg-rs button{min-height:24px;min-width:24px}#dsg-ed .dsg-curc{flex-wrap:wrap}#dsg-ed #dsg-vdock .l,#dsg-ed #dsg-vdock .v{font-size:max(12px,1.55vmin)}}',
'@media (orientation:landscape) and (min-height:521px) and (max-height:900px){#dsg-ed #dsg-wheel{margin:0}#dsg-ed #dsg-wheel canvas{max-width:min(100%,18vh) !important}#dsg-ed #dsg-pcol .dsg-qsw:not(#dsg-rcw) .dsg-sw{margin:1px 2px}#dsg-ed #dsg-pcol .dsg-sec{margin:.3vmin 0}}',   /* 顏色區縮一點,「最近用過的顏色」不必捲就看得到;▼ 不再蓋住圖層按鈕 */
'@media (orientation:landscape) and (max-aspect-ratio:131/100) and (min-height:521px){#dsg-ed{grid-template-columns:24vw 1fr 23vw}}',
'html.dsg-mode:has(#dsg-ed .mgpk-dkB>*) #toast{bottom:calc(26px + max(60px,8vmin))}'
].join('\n');
function injectCss(){ if($('dsg-css')) return; var s = document.createElement('style'); s.id = 'dsg-css'; s.textContent = CSS; document.head.appendChild(s); }

/* ══ 視窗(遊戲內,不用瀏覽器 alert/confirm) ══ */
function modal(html, btns, opt){
  modalClose();
  var m = document.createElement('div'), row, i;
  m.className = 'dsg-m' + (S.style === 'p' ? ' premium' : '') + (opt && opt.cls ? ' ' + opt.cls : ''); m.id = 'dsg-modal';
  m.innerHTML = '<div class="box">' + html + '<div class="btns"></div></div>';
  row = m.querySelector('.btns');
  btns = btns || [{ t: '好' }];
  for(i = 0; i < btns.length; i++){ (function(bd){
    var b = document.createElement('button'); b.className = 'dsg-b ' + (bd.cls || 'go'); b.innerHTML = bd.t;
    b.onclick = function(ev){ ev.stopPropagation(); if(b._t && now() - b._t < 400) return; b._t = now(); sfx('sfx-tap', 0.3); if(bd.keep){ if(bd.cb) bd.cb(m); return; } modalClose(); if(bd.cb) bd.cb(m); };
    row.appendChild(b); })(btns[i]); }
  /* ★ v1.627.0(2026-12-10・老師「點外面就關」)點視窗外面 ⇒ 只按「取消/關閉/好/知道了…」這類安全鈕;沒有安全鈕就不動(不替學生按「交出去」「刪掉」) */
  m._at = now();
  m.addEventListener('click', function(ev){ if(ev.target !== m || now() - (m._at || 0) < 400) return; var bs = m.querySelectorAll('.btns button'), i, t;
    for(i = 0; i < bs.length; i++){ t = (bs[i].textContent || '').replace(/\s+/g, ' ').trim(); if(!bs[i].disabled && /^(取消|關閉|好|返回|回村子|回工作室|看懂了|我懂了|知道了|好的|✖ 關閉|✖|關掉)$/.test(t)){ bs[i].click(); return; } } });
  document.body.appendChild(m);
  if(opt && opt.onOpen) opt.onOpen(m);
  return m;
}
function modalClose(){ var m = $('dsg-modal'); if(m && m.parentNode) m.parentNode.removeChild(m); }
function confirmBox(msg, cb, okT){ modal('<p>' + msg + '</p>', [{ t: '取消', cls: 'ghost', cb: function(){ cb(false); } }, { t: okT || '確定', cb: function(){ cb(true); } }]); }
function busy(on, msg){ var b = $('dsg-busy'); if(!on){ if(b) b.parentNode.removeChild(b); return; }
  if(!b){ b = document.createElement('div'); b.id = 'dsg-busy'; b.className = 'dsg-m'; b.style.zIndex = 9800; document.body.appendChild(b); }
  b.innerHTML = '<div class="box" style="text-align:center;width:auto">⏳ ' + esc(msg || '請稍等…') + '</div>'; }

/* ══ 進場 ══ */
function enter(){
  injectCss();
  var root = $('dsg-root');
  if(!root){ root = document.createElement('div'); root.id = 'dsg-root'; document.body.appendChild(root); }
  document.documentElement.classList.add('dsg-mode');
  S.on = true; S.style = lsGet('dsg_style') === 'p' ? 'p' : 'c';
  root.classList.toggle('nolb', lsGet('dsg_nolb') === '1');
  root.innerHTML = '<div class="dsg-gate">🎨<div>正在進入美術設計師工作室…</div></div>';
  try{ if(B.veilOff) B.veilOff(); }catch(e){}
  bindUser(user());
  srvSync(function(){});
  tchFirst(function(){ accFetch(function(){ accDecide(function(){
    unlockCheck(function(o){   /* ★ v1.0.7 有條件解鎖:創藝工坊全部關卡都 ≥2★ */
      if(!o.open){ gate('stars', o); return; }
      rosterLoad();
      hub();
      setTimeout(idbSweep, 4000);
    });
  }); }); });   /* ★ v1.640.0 tchFirst */
  if(!S.tick) S.tick = setInterval(backupTick, 30000);
  /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)切 App/關頁:只有真的改過(E.dirty)才存平板、有還沒上雲的(cloudDirty)才上傳;
     沒動過就什麼都不寫 ⇒ A 平板開著沒動的作品不會把時間改成現在、蓋掉 B 平板剛上雲的新版 */
  document.addEventListener('visibilitychange', function(){ if(document.hidden && S.ed){ if(S.ed.dirty) saveLocal(false); if(S.ed.cloudDirty) backupNow(false); } });
  window.addEventListener('pagehide', function(){ if(S.ed && S.ed.dirty) saveLocal(false); });
  if(!S.fzOn){ S.fzOn = 1; document.addEventListener('pointerdown', fzPoke, true); document.addEventListener('pointermove', function(e){ if(e.buttons || e.pressure > 0) fzPoke(); }, true); }   /* ★ v1.4.0 記住最後一次碰畫面的時間:手停下來才在背景轉圖、自動存檔 */
  /* ★ v1.2.2 平板轉直/轉橫時當下量到的大小可能還是舊的 ⇒ 0.15/0.4/0.9 秒後再對一次 */
  function fitSoon(){ if(!S.ed) return; fitStage(); setTimeout(function(){ if(S.ed) fitStage(); }, 150); setTimeout(function(){ if(S.ed) fitStage(); }, 400); setTimeout(function(){ if(S.ed) fitStage(); }, 900); }
  window.addEventListener('resize', fitSoon); window.addEventListener('orientationchange', fitSoon);
}
function bindUser(u){ S.uid = u ? u.uid : ''; S.guest = !u; }
function onUser(u){
  var nu = u ? u.uid : '';
  if(!S.on) return;
  if(nu === S.uid && !!u === !S.guest) return;
  /* 換帳號:前一位的草稿先存好(仍以前一位 uid 為鍵),畫面關掉,換新的人重讀 */
  if(S.ed){ try{ if(S.ed.dirty) saveLocal(false); }catch(e){} S.ed = null; fzReset(); }   /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)沒改過不存(不改時間) */
  var wasGuest = S.guest;   /* ★ v1.5.0 訪客 → 登入:之後問要不要把訪客作品搬到自己名下 */
  modalClose(); busy(false); S.opening = false; bindUser(u); S.cfg = null; S.cfgKnown = false; S.accFail = 0; S.vkey = ''; S.xwords = []; if(S.cs) S.cs.reset(); setTimeout(idbSweep, 4000);   /* ★ v1.4.4 換人 ⇒ 清前一位已上雲的草稿 */
  TSB.tks = null; TSB.mineAt = 0;
  tchFirst(function(){ accFetch(function(){ accDecide(function(){ unlockCheck(function(o){ if(!o.open){ gate('stars', o); return; } hub(); if(wasGuest && u) guestMoveAsk(u.uid, 0); }); }); }); });   /* ★ v1.640.0 tchFirst */
}
/* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)訪客畫的作品(鍵 guest|<id>)登入後不在「我的作品」、7 天後還會被清掉 ⇒
   從訪客變成有帳號時,這台若有訪客作品就問學生要不要搬到自己名下:搬 = 改鍵 <uid>|<id>、r.uid = uid,再雲端同步;不搬 = 照舊留著(同一批不再重問)。
   共用平板上的訪客作品可能是別人畫的,所以一定要學生自己按「搬」才搬。 */
function guestMoveAsk(uid, n){
  if(!S.on || S.guest || S.uid !== uid || !ownerOk()) return;
  if(S.screen !== 'hub' || $('dsg-modal')){ if(n < 30) setTimeout(function(){ guestMoveAsk(uid, n + 1); }, 1000); return; }   /* 等教學/其他視窗關掉再問 */
  idbPre('guest|', function(a){
    var L = [], i, ids, dk = 'dsg_gdecl_' + uid;
    for(i = 0; i < a.length; i++){ if(a[i].v && a[i].v.d && a[i].v.id) L.push(a[i].v); }
    if(!L.length || S.uid !== uid) return;
    ids = L.map(function(v){ return v.id; }).sort().join(',');
    if(lsGet(dk) === ids) return;   /* 這一批已經說過「不搬」 */
    /* ★ v1.613.0(老師「要做」第 1 件:共用平板「全部搬」會把別人的訪客作品也搬走)改成每件附縮圖、勾選「自己畫的」才搬;預設都不勾 */
    L.sort(function(x, y){ return (+y.at || 0) - (+x.at || 0); });
    var h = '<h3>📦 這台平板有 ' + L.length + ' 件訪客作品</h3><p>還沒登入時(訪客)畫的作品,搬到你的帳號才會上雲端、也不會 7 天後被清掉。<br><b>只勾你自己畫的</b>,別人畫的不要勾。</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(18vmin,1fr));gap:1vmin;max-height:44vh;overflow:auto">', gi;
    for(gi = 0; gi < L.length; gi++) h += '<label style="display:flex;flex-direction:column;align-items:center;gap:.4vmin;border:.3vmin solid #3a2f45;border-radius:1.2vmin;padding:.7vmin;background:#fff;color:#2b2335;cursor:pointer"><div style="width:100%;aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:6vmin">' + (L[gi].th ? '<img src="' + L[gi].th + '" alt="" style="max-width:100%;max-height:100%;object-fit:contain">' : esc((D.KINDS[L[gi].kind] || {}).e || '🎨')) + '</div><span style="font-size:1.8vmin;font-size:max(12px,1.8vmin);text-align:center">' + esc(L[gi].title || (D.KINDS[L[gi].kind] || {}).n || '作品') + '<br>' + esc(L[gi].stamp || fmtStamp(L[gi].at)) + '</span><input type="checkbox" data-gw="' + gi + '" style="width:3vmin;height:3vmin;min-width:20px;min-height:20px"></label>';
    h += '</div>';
    modal(h, [{ t: '都不是我的', cls: 'ghost', cb: function(){ if(S.uid !== uid) return; lsSet(dk, ids); toast('好的,訪客作品先留在這台平板(7 天沒動會被清掉)'); } }, { t: '📦 搬勾選的', keep: true, cb: function(m){
      if(S.uid !== uid || !ownerOk()){ modalClose(); return; }
      var sel = [], bx = m.querySelectorAll('[data-gw]'), j;
      for(j = 0; j < bx.length; j++){ if(bx[j].checked && L[+bx[j].getAttribute('data-gw')]) sel.push(L[+bx[j].getAttribute('data-gw')]); }
      if(!sel.length){ toast('還沒有勾選作品(只勾你自己畫的)'); return; }
      modalClose();
      if(sel.length < L.length) lsSet(dk, L.filter(function(v){ return sel.indexOf(v) < 0; }).map(function(v){ return v.id; }).sort().join(','));   /* 沒勾的那批之後不再重問 */
      var left = sel.length, moved = 0;
      sel.forEach(function(v){ var gid = v.id; v.uid = uid;
        idbPut(uid + '|' + gid, v, function(okk){ if(okk){ moved++; idbDel('guest|' + gid, one); } else one(); }); });
      function one(){ left--; if(left > 0) return; toast('📦 搬好了 ' + moved + ' 件作品到你的帳號'); if(S.screen === 'hub') draftsPaint(); if(csNow()) S.cs.sync(true, function(){ if(S.screen === 'hub') draftsPaint(); }); }
    } }]);
  });
}
/* ★ v1.0.7(2026-11-09・老師「遊戲美術設計師改成有條件解鎖,至少要玩過所有關卡並且全部獲得至少 2 星」)
   直接打網址 ?mode=designer 也擋。判斷用 ART_DB.dsgUnlock(index 會先載 minigame_art_db.js,與創藝工坊同一份)。
   星數 = 這台的創藝工坊本機存檔 art_save_<uid> 與雲端 artPlayers/{uid} 取大;GM 不受限。 */
function unlockCheck(cb){
  var AD = window.ART_DB, u = user(), uid = u ? u.uid : 'guest', st = {}, done = false, t, f = fb();
  if(u && isGm()){ S.artSt = {}; cb({ open: true }); return; }
  if(!AD || !AD.dsgUnlock){ cb({ open: false, err: 1, total: 0, ok: 0, miss: [] }); return; }
  function add(s){ var k; if(!s || typeof s !== 'object') return; for(k in s){ if(s.hasOwnProperty(k)) st[k] = Math.max(st[k] | 0, s[k] | 0); } }
  try{ var lo = JSON.parse(lsGet('art_save_' + uid) || 'null'); if(lo && (!lo.uid || lo.uid === uid)) add(lo.stars); }catch(e){}
  function fin(){ if(done) return; done = true; clearTimeout(t); S.artSt = st; cb(AD.dsgUnlock(st)); }   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)記下創藝工坊星數(特殊筆刷/貼紙解鎖用,artOwn) */
  if(!u || !f || !f.db){ fin(); return; }
  t = setTimeout(fin, 5000);
  try{ f.db.collection('artPlayers').doc(uid).get().then(function(d){ if(d && d.exists && user() && user().uid === uid) add((d.data() || {}).stars); fin(); })['catch'](fin); }catch(e2){ fin(); }
}
/* ★ v1.628.0 開不開放的唯一判斷:GM/雲端或快取說開放 ⇒ 進;雲端這次問到了而且是關 ⇒ 敬請期待;
   還沒問到(Firebase 還沒好、網路慢、讀失敗)⇒ 訪客請先登入、學生顯示確認中＋再試一次,並 3、6、12…最多 60 秒自動再問 */
function accDecide(go){
  var u = user(), uid = u ? u.uid : '';
  if((u && isGm()) || dsgOpen()){ go(); return; }
  if(S.cfgKnown){ gate('closed'); return; }
  if(!u){ gate('login'); return; }
  gate('net');
  var again = function(){ if(!S.on || S.uid !== uid) return; S.accRetryT = 0; accFetch(function(){ if(S.on && S.uid === uid) accDecide(go); }); };
  var b = $('dsg-gretry'); if(b) b.onclick = function(){ clearTimeout(S.accRetryT); b.disabled = true; b.textContent = '⏳ 確認中…'; again(); };
  S.accFail = (S.accFail || 0) + 1;
  clearTimeout(S.accRetryT); S.accRetryT = setTimeout(again, Math.min(60000, 3000 * Math.pow(2, Math.min(5, S.accFail - 1))));
}
function gate(k, o){
  clearTimeout(S.accRetryT);
  if(k === 'net'){
    $('dsg-root').innerHTML = '<div class="dsg-gate"><div style="font-size:9vmin">🎨</div><div><b>遊戲美術設計師</b></div><div>⏳ 正在確認工作室有沒有開放…<br><small style="opacity:.85">連不到雲端時會自動再試;也可以檢查網路後按「再試一次」</small></div><div style="display:flex;gap:1.4vmin;flex-wrap:wrap;justify-content:center"><button class="dsg-b go" id="dsg-gretry">🔄 再試一次</button><button class="dsg-b ghost" id="dsg-gx">🔙 回去</button></div></div>';
    $('dsg-gx').onclick = exitNow;
    return;
  }
  var root = $('dsg-root'), h, i, m, g = {}, ord = [], pct;
  if(k === 'stars'){
    o = o || { total: 0, ok: 0, miss: [], need: 2 };
    pct = o.total ? Math.round(o.ok * 100 / o.total) : 0;
    h = '<div class="dsg-gate" style="overflow-y:auto;max-height:100%;box-sizing:border-box;padding:3vmin"><div style="font-size:9vmin">🔒</div><div><b>遊戲美術設計師 還沒解鎖</b></div>';
    if(o.err) h += '<div>讀不到創藝工坊的進度,請檢查網路後重新整理。</div>';
    else {
      h += '<div style="max-width:90vw">' + esc(T({ c: '把創藝工坊的「全部 ' + o.total + ' 關」都玩過,而且每一關都拿到 ⭐⭐ 以上,就能進來當遊戲美術設計師!', p: '完成創藝工坊全部 ' + o.total + ' 關,且每關皆達 ' + (o.need || 2) + ' 星以上,即可解鎖。' })) + '</div>';
      h += '<div style="width:min(70vmin,86vw);background:rgba(255,255,255,.25);border-radius:1vmin;overflow:hidden;height:2.4vmin"><i style="display:block;height:100%;width:' + pct + '%;background:linear-gradient(90deg,#ffb347,#ff6f91)"></i></div><div>目前 ' + o.ok + ' / ' + o.total + ' 關達成</div>';
      for(i = 0; i < o.miss.length; i++){ m = o.miss[i]; if(!g[m.ws]){ g[m.ws] = []; ord.push(m); } g[m.ws].push(m); }
      h += '<div style="text-align:left;font-size:2.1vmin;max-width:min(110vmin,92vw)">';
      for(i = 0; i < ord.length; i++){ m = ord[i]; h += '<div style="margin:.6vmin 0">' + m.we + ' <b>' + esc(m.wn) + '</b>:' + g[m.ws].map(function(x){ return esc(x.n) + (x.st ? ' ' + new Array(x.st + 1).join('⭐') : '(還沒玩)'); }).join('、') + '</div>'; }
      h += '</div>';
    }
    h += '<div style="display:flex;gap:1.4vmin;flex-wrap:wrap;justify-content:center"><button class="dsg-b go" id="dsg-gart">🎨 去創藝工坊</button><button class="dsg-b ghost" id="dsg-gx">🔙 回去</button></div></div>';
    root.innerHTML = h;
    $('dsg-gx').onclick = exitNow;
    $('dsg-gart').onclick = function(){ try{ if(B.handoff) B.handoff(); }catch(e){} try{ if(B.loading) B.loading(true); }catch(e2){} setTimeout(function(){ S.on = false; location.href = 'minigame_index.html?mode=art'; }, 300); };
    return;
  }
  root.innerHTML = '<div class="dsg-gate"><div style="font-size:9vmin">🎨</div><div><b>遊戲美術設計師</b></div><div>' + (k === 'closed' ? '最後測試中,敬請期待!' : '請先登入') + '</div><button class="dsg-b go" id="dsg-gx">🔙 回去</button></div>';
  $('dsg-gx').onclick = exitNow;
}
function exitNow(){
  if(S.ed){ if(S.ed.dirty) saveLocal(false); if(S.ed.cloudDirty) backupNow(false); }   /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)沒改過就不存、不上傳 */
  modalClose();
  try{ if(B.handoff) B.handoff(); }catch(e){}
  try{ if(B.loading) B.loading(true); }catch(e2){}
  setTimeout(function(){ S.on = false; try{ location.href = /[?&]from=art\b/.test(location.search) ? 'minigame_index.html?mode=art' : '../'; }catch(e3){} }, 600);
}

/* ══ 大廳 ══ */
function hub(){
  var root = $('dsg-root'), u = user(), ri = resetInfo(), h = '';
  S.ed = null; fzReset(); S.screen = 'hub';
  try{ if(B.bgm) B.bgm('bgm-avatar-card'); }catch(e){}
  h += '<div id="dsg-hub"><div class="top"><h1>🎨 遊戲美術設計師工作室</h1><div class="sp"></div>';
  h += '<button class="dsg-b ghost" data-k="who">' + (u ? '👤 ' + esc(String(uName(u)).slice(0, 12)) : '👤 訪客(登入才能繳交)') + '</button>';
  h += '<button class="dsg-b ghost" data-k="rules">📖 規範</button><button class="dsg-b ghost" data-k="how">❓ 怎麼玩</button><button class="dsg-b ghost" data-k="style">' + (S.style === 'p' ? '🌸 簡單風' : '✨ 精緻風') + '</button><button class="dsg-b ghost" data-k="exit">🚪 離開</button></div>';
  h += '<div class="dsg-card" id="dsg-month">📅 <b>' + ymLabel(ymOf()) + '</b> 的作品:' + (S.guest ? '登入後才能繳交' : '讀取中…') + '<br><small>每人每月 🦸 角色皮膚 1 件、🏝 荒島裝飾 1 件,' + ri.m + ' 月 1 日早上 8:00 換新的月份(還有 ' + ri.days + ' 天 ' + ri.hrs + ' 小時)</small></div>';
  h += '<div class="dsg-new"><button data-k="new-skin">🦸 新的角色皮膚<small>' + esc(T(D.KINDS.skin.d)) + '</small></button><button data-k="new-deco">🏝 新的荒島裝飾<small>' + esc(T(D.KINDS.deco.d)) + '</small></button></div>';
  h += '<div class="top"><div class="dsg-sec" style="font-size:2.6vmin">📁 我的作品</div><div class="sp"></div>' + (S.guest ? '' : '<button class="dsg-b ghost" data-k="cloud">☁ 立即同步</button>') + '</div>' + (S.guest ? '' : '<div id="dsg-cs" class="dsg-csbox"></div>') + '<div class="dsg-drafts" id="dsg-drafts">讀取中…</div></div>';   /* ★ v1.5.10 同步狀態改成作品區上方的小視窗 */   /* ★ v1.0.7 自動同步;按鈕 = 手動保險 */
  root.innerHTML = h;
  S.csWait0 = now(); try{ if(!S.guest && csNow()) csBox(S.cs.status()); }catch(_cb){}   /* ★ v1.5.10 */
  root.onclick = function(ev){
    var t = ev.target, k = null, did = null, dx = null, drn = null, ddl = null, dts = null, dalt = null;
    while(t && t !== root){ if(t.getAttribute){ dalt = dalt || t.getAttribute('data-alt'); k = k || t.getAttribute('data-k'); did = did || t.getAttribute('data-d'); dx = dx || t.getAttribute('data-x'); drn = drn || t.getAttribute('data-rn'); ddl = ddl || t.getAttribute('data-dl'); dts = dts || t.getAttribute('data-ts'); } t = t.parentNode; }
    if(dalt){ sfx('sfx-tap', 0.3); dsgAlt(dalt); return; }   /* ★ v1.5.40 🕘 另一個進度 */
    if(dts){ sfx('sfx-tap', 0.3); tsubStart(dts); return; }   /* ★ v1.640.0 📤 交給老師 */
    if(ddl){ sfx('sfx-tap', 0.3); dlWork(ddl); return; }   /* ★ v1.1.3 ⬇️ 下載圖片(要在 data-d 開作品之前攔下) */
    if(dx){ sfx('sfx2-a_trash', 0.5); delDraft(dx); return; }   /* ★ sfx2 (2026-12-10)作品集 🗑 刪作品改播 a_trash(原「啵」sfx-tap) */
    if(drn){ sfx('sfx-tap', 0.3); renameDraft(drn); return; }   /* ★ v1.0.3 ✏️ 改作品名稱 */
    if(did){ sfx('sfx-tap', 0.3); openDraft(did); return; }
    if(!k) return; sfx('sfx-tap', 0.3);
    if(k === 'new-skin') newWork('skin'); else if(k === 'new-deco') newWork('deco');
    else if(k === 'rules') rulesCard(null); else if(k === 'how') howto('hub'); else if(k === 'exit') exitNow();
    else if(k === 'cloud') cloudRestore();
    else if(k === 'who'){ if(B.login) B.login(); }
    else if(k === 'style'){ S.style = S.style === 'p' ? 'c' : 'p'; lsSet('dsg_style', S.style); hub(); }
  };
  draftsPaint();
  monthRefresh();
  if(!S.guest && csNow()) setTimeout(function(){ if(S.cs && S.screen === 'hub') S.cs.sync(false); }, 400);   /* ★ v1.0.7 回到工作室就自動同步(15 秒內不重複) */
  if(!S.guest) setTimeout(function(){ if(S.screen === 'hub') staleSweep(); }, 1500);   /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)上次沒確認到雲端的作品,先比對再同步 */
  if(!lsGet('dsg_tut_' + (S.uid || 'guest'))){ lsSet('dsg_tut_' + (S.uid || 'guest'), '1'); setTimeout(function(){ if(S.screen === 'hub') howto('hub'); }, 500); }
}
function draftsPaint(){
  myDrafts(function(a){
    var el = $('dsg-drafts'), h = '', i, r, st;
    if(!el) return;
    S.drafts = a;
    if(!a.length){ var _cst = (!S.guest && S.cs) ? (S.cs.status() || {}).s : 'ok';   /* ★ v1.5.10 還沒和雲端同步完 ⇒ 顯示「正在找」而不是「還沒有作品」 */
      var _cw = now() - (S.csWait0 || 0); if(!S.guest && (_cst === 'busy' || ((_cst === 'idle' || !_cst) && _cw < 25000))){ if(_cst !== 'busy') setTimeout(function(){ if(S.screen === 'hub' && !(S.drafts && S.drafts.length)) draftsPaint(); }, Math.max(500, 25500 - _cw)); el.innerHTML = '<div class="dsg-wait">☁ 正在從雲端讀取你的作品,請稍等一下…<br><small>換了平板或剛登入時,作品要從雲端搬下來,需要幾秒鐘。</small></div>'; return; }
      el.innerHTML = '<div style="opacity:.8;font-size:2.2vmin">還沒有作品,按上面的按鈕開始設計吧!</div>'; return; }
    for(i = 0; i < a.length; i++){ r = a[i];
      st = isDraftR(r) ? '<span class="dsg-chip draft" title="回工作室取名字就變正式作品">📝 草稿・還沒取名字</span>' : r.lock === 'sub' ? '<span class="dsg-chip pend">⏳ 已繳交・等老師審核</span>' : r.lock === 'live' ? '<span class="dsg-chip live">✅ 老師通過</span>' : (r.back ? '<span class="dsg-chip back">↩ 老師退件・可修改</span>' : '<span class="dsg-chip none">✏️ 編輯中</span>');
      if(r.from && r.from.art && !r.lock) st += ' <span class="dsg-chip none" title="這件是從創藝工坊畫室送過來的">🎨 畫室送來的</span>';   /* ★ v1.5.31(2026-12-23・老師「創意工坊的自由創作作品可以轉移到美術設計師」)*/
      h += '<div class="dsg-dr' + (isDraftR(r) ? ' isdraft' : '') + '" data-d="' + esc(r.id) + '"><div class="th">' + (r.th ? '<img src="' + r.th + '">' : D.KINDS[r.kind].e) + '</div><div>' + D.KINDS[r.kind].e + ' ' + esc(isDraftR(r) ? draftName(r) : (r.title || D.KINDS[r.kind].n)) + '</div><div>' + st + '</div><div style="opacity:.85">💾 ' + esc(r.stamp || fmtStamp(r.at)) + '</div><div style="opacity:.75">操作 ' + ((r.d && r.d.ops) | 0) + ' 次' + (S.guest || !S.cs ? '' : (S.cs.synced(r) ? '・☁ 已同步' : '・⏳ 等待上傳')) + '</div>' + (r.lock ? '' : '<button class="x" data-x="' + esc(r.id) + '">✕</button><button class="x rn" data-rn="' + esc(r.id) + '" title="改名字">✏️</button>') + '<button class="dl" data-dl="' + esc(r.id) + '" title="把作品存成 PNG 圖片(可以去背)">⬇️ 下載圖片</button>' + (S.guest || r.lock ? '' : '<button class="dl" data-alt="' + esc(r.id) + '" style="background:rgba(70,90,140,.9)" title="雲端幫每件作品多留一份上一個進度,可以看、可以換回來">🕘 另一個進度</button>') + (S.guest || isDraftR(r) ? '' : '<button class="dl ts" data-ts="' + esc(r.id) + '">📤 交給老師</button><div data-tsc="' + esc(r.id) + '"></div>') + '</div>'; }   /* ★ v1.640.0 */   /* ★ v1.1.3 老師「我的作品新增作品圖片下載,PNG(可背景透明)」;已繳交/已通過的作品也能下載 */
    el.innerHTML = h;
    tsubChips();   /* ★ v1.640.0 已交給○○老師・評分 */
  });
}
/* 本月狀態 + 已繳交作品的審核結果(老師退件 ⇒ 解鎖並帶回建議;通過 ⇒ 鎖住) */
function monthRefresh(){
  var f = fb(), el, u0 = S.uid;   /* ★ v1.5.0 u0:讀的時候換人了就不寫 */
  if(S.guest || !f || !f.db) return;
  function g1(id){ return f.db.collection('designSubmit').doc(id).get().then(function(d){ return d && d.exists ? d.data() : null; }, function(){ return null; }); }
  Promise.all([g1(subIdOf(ymOf(), 'skin')), g1(subIdOf(ymOf(), 'deco')), g1(ymOf() + '_' + S.uid)]).then(function(rs){
    var X = { skin: rs[0], deco: rs[1] }, lg = rs[2], h = '', ks = ['skin', 'deco'], i, x;
    if(lg && !X[lg.kind || 'skin']) X[lg.kind || 'skin'] = lg;   /* 舊格式 */
    S.monthDoc = X;
    /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)投稿時雲端已登記成功、但回應遺失/App 被關 ⇒ 平板上的作品沒鎖、沒投稿編號。
       回到工作室時用這個月的投稿文件(designSubmit/{月}_{uid}_{種類},舊格式 {月}_{uid})對回來:文件的 did = 這件作品 ⇒ 補上投稿編號與鎖定/退件狀態 */
    myDrafts(function(a){ var i, j, r, ks2 = ['skin', 'deco'], x2, sid; if(S.uid !== u0 || S.guest) return;
      for(j = 0; j < 2; j++){ x2 = X[ks2[j]]; if(!x2 || !x2.did) continue;
        sid = (rs[j] && rs[j].did === x2.did) ? subIdOf(ymOf(), ks2[j]) : (ymOf() + '_' + S.uid);
        for(i = 0; i < a.length; i++){ r = a[i]; if(r.id !== x2.did || (r.sub && r.sub.id === sid && !r.subPend)) continue;
          subAdopt(r, sid, x2); idbPut(myKey(r.id), r, function(){ if(S.screen === 'hub') draftsPaint(); }); } } });
    el = $('dsg-month'); if(!el) return;
    var ri = resetInfo();
    for(i = 0; i < 2; i++){ x = X[ks[i]];
      h += '<br>' + D.KINDS[ks[i]].e + ' ' + esc(D.KINDS[ks[i]].n) + ':' + (x ? subChip(x.st) + ' ' + esc(x.title || '') : '<span class="dsg-chip none">還沒繳交</span> 這個月還可以繳交 1 件') +
        (x && x.st === 'back' && x.gm ? '<br>📝 老師的建議:<b>' + esc(x.gm.tip || '') + '</b>' + (x.gm.why && x.gm.why.length ? '(' + esc(x.gm.why.join('、')) + ')' : '') : ''); }
    el.innerHTML = '📅 <b>' + ymLabel(ymOf()) + '</b> 的作品' + h +
      '<br><small>每人每月 🦸 角色皮膚 1 件、🏝 荒島裝飾 1 件,' + ri.m + ' 月 1 日早上 8:00 換新的月份(還有 ' + ri.days + ' 天 ' + ri.hrs + ' 小時)</small>';
  })['catch'](function(){ el = $('dsg-month'); if(el) el.innerHTML = '📅 本月狀態讀不到(請老師確認規則已發布)'; });
  myDrafts(function(a){ var i; for(i = 0; i < a.length; i++){ if(a[i].sub && a[i].sub.id) (function(r){
    f.db.collection('designSubmit').doc(r.sub.id).get().then(function(d){ if(!d || !d.exists) return; var x = d.data(), ch = false;
      if(x.did && x.did !== r.id) return;
      if(x.st === 'back' && (r.lock || !r.back || r.back.at !== (x.gm && x.gm.at))){ r.lock = ''; r.back = { why: (x.gm && x.gm.why) || [], tip: (x.gm && x.gm.tip) || '', at: x.gm && x.gm.at }; ch = true; }
      else if(x.st === 'live' && r.lock !== 'live'){ r.lock = 'live'; r.back = null; ch = true; }
      else if(x.st === 'pend' && r.lock !== 'sub'){ r.lock = 'sub'; ch = true; }
      if(r.subPend){ delete r.subPend; ch = true; }   /* ★ v1.5.0 已對上投稿編號 ⇒ 清掉「投稿中」記號 */
      if(ch) idbPut(myKey(r.id), r, function(){ if(S.screen === 'hub') draftsPaint(); });
    })['catch'](function(){}); })(a[i]);
    /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)送出前記的「投稿中」(r.subPend)還沒對上 ⇒ 讀那一份投稿文件:是這件作品就補上鎖定與編號;
       不是/沒有這份文件(而且已超過 2 分鐘,不是正在送)⇒ 當作沒送成,清掉記號(作品照常可以再投稿) */
    else if(a[i].subPend && a[i].subPend.id) (function(r){
      f.db.collection('designSubmit').doc(r.subPend.id).get().then(function(d){ var x = d && d.exists ? d.data() : null;
        if(S.uid !== u0) return;
        if(x && x.did === r.id){ subAdopt(r, r.subPend.id, x); }
        else if(now() - (+r.subPend.at || 0) > 120000){ delete r.subPend; }
        else return;
        idbPut(myKey(r.id), r, function(){ if(S.screen === 'hub') draftsPaint(); });
      })['catch'](function(){}); })(a[i]); } });
}
/* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)把雲端投稿文件 x(編號 sid)的狀態補回平板上的作品 r:審核中 = 鎖住、通過 = live、退件 = 解鎖並帶回建議(可再投) */
function subAdopt(r, sid, x){
  r.sub = { id: sid, ym: String(sid).slice(0, 6) }; delete r.subPend;
  if(x.st === 'back'){ r.lock = ''; r.back = { why: (x.gm && x.gm.why) || [], tip: (x.gm && x.gm.tip) || '', at: x.gm && x.gm.at }; }
  else if(x.st === 'live'){ r.lock = 'live'; r.back = null; }
  else { r.lock = 'sub'; r.back = null; }
}
function subChip(st){ return st === 'pend' ? '<span class="dsg-chip pend">⏳ 等老師審核</span>' : st === 'back' ? '<span class="dsg-chip back">↩ 老師退件,請照建議修改</span>' : st === 'live' ? '<span class="dsg-chip live">✅ 老師通過,成為商品!</span>' : '<span class="dsg-chip none">' + esc(st || '') + '</span>'; }
function howto(k){ var a = (S.style === 'p' ? D.HOWTO[k].p : D.HOWTO[k].c), h = '<h3>❓ 怎麼玩</h3><ol>', i; for(i = 0; i < a.length; i++) h += '<li>' + esc(a[i]) + '</li>'; modal(h + '</ol>'); }
/* ★ v1.1.0 老師 18:26「右側小提示和繳交標準變成一個說明視窗收合到右上方『怎麼玩』」:編輯器的 ❓ = 小提示 + 新工具 + 操作說明 + 繳交標準(可直接檢查) */
function howEditor(){
  var E = S.ed, a = (S.style === 'p' ? D.HOWTO.editor.p : D.HOWTO.editor.c), h = '<h3>❓ 怎麼玩</h3>', i;
  h += '<div class="dsg-sec" style="color:#8a5cf0">💡 小提示</div><p style="margin:.4vmin 0">' + esc(E && E.r.kind === 'skin' ? T({ c: '用 🖌 畫筆從白紙開始畫;不知道怎麼畫身體,打開「🦴 動作骨架」拖關節擺出 3D 姿勢,再照著畫。', p: '以畫筆從空白畫布創作;可開啟「動作骨架」擺出 3D 姿勢作為描繪參考。' }) : T({ c: '用 🖌 畫筆畫出你的裝飾;想看荒島的東西長怎樣,打開「🖼 參考圖片」看著畫。', p: '以畫筆繪製裝飾;可開啟「參考圖片」作為描繪參考。' })) + ' ' + esc(T({ c: '文字貼片和形狀可以點一下選它,拖曳移動、拉粉紅圓點放大縮小和轉方向。', p: '文字貼片與形狀可點選後拖曳、縮放、旋轉。' })) + '</p>';
  if(D.HOWTO.tools) h += '<div class="dsg-sec" style="color:#8a5cf0">🧰 ' + esc(T({ c: '新工具', p: '工具' })) + '</div><ul style="margin:.4vmin 0;padding-left:2.4vmin">' + (S.style === 'p' ? D.HOWTO.tools.p : D.HOWTO.tools.c).map(function(s){ return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>';
  h += '<div class="dsg-sec" style="color:#8a5cf0">📖 ' + esc(T({ c: '操作說明', p: '操作說明' })) + '</div><ol style="margin:.4vmin 0;padding-left:2.4vmin">'; for(i = 0; i < a.length; i++) h += '<li>' + esc(a[i]) + '</li>'; h += '</ol>';
  if(E){ var q = qOf(E.r.kind); h += '<div class="dsg-sec" style="color:#8a5cf0">📏 ' + esc(T({ c: '繳交標準', p: '繳交標準' })) + '</div><p style="margin:.4vmin 0;line-height:1.7">✋ 操作 ' + (E.d.ops | 0) + '/' + q.ops + ' 次<br>📐 圖案範圍 ' + Math.round(q.bbox * 100) + '% 以上<br>🖍 上色 ' + Math.round(q.fill * 100) + '% 以上<br>🌈 顏色 ' + q.colors + ' 種以上</p>'; }
  modal(h, E ? [{ t: '🔍 檢查我的作品', cls: 'ghost', cb: function(){ qShow(); } }, { t: '好' }] : [{ t: '好' }]);
}
function rulesCard(cb){
  var h = '<h3>📖 作品規範</h3><p>' + (S.style === 'p' ? '下列內容一律不得出現:' : '這些東西不可以畫喔:') + '</p>', i, r;
  for(i = 0; i < D.RULES.length; i++){ r = D.RULES[i]; h += '<div class="rl"><span style="font-size:3.4vmin">' + r.e + '</span><div><b>' + esc(r.n) + '</b>:' + esc(S.style === 'p' ? r.p : r.c) + '</div></div>'; }
  h += '<div class="rl"><span style="font-size:3.4vmin">🔤</span><div>' + esc(T(D.RULE_TEXT)) + '</div></div>';
  h += '<p>' + (S.style === 'p' ? '違反規範的作品無法繳交;系統會先自動審核。' : '違反規範的作品不能繳交;電腦會先自動檢查喔!') + '</p>';
  if(!cb){ modal(h); return; }
  h += '<label class="ck"><input type="checkbox" id="dsg-agree"> 我確認我的作品沒有這些內容</label>';
  modal(h, [{ t: '取消', cls: 'ghost' }, { t: '下一步 ▶', keep: true, cb: function(m){ if(!$('dsg-agree').checked){ toast('請先勾選「我確認」'); return; } modalClose(); cb(); } }]);
}

/* ★ v1.0.3(2026-11-08 11:03・老師「回工作室按下時先彈出幫作品命名的輸入視窗,也可以在我的作品集修改作品名稱」)
   名字最多 16 字、不能空白、會過不雅字詞檢查(wordHits);鎖住(已繳交/已通過)的作品不能改名。 */
var TITLE_MAX = 10;   /* ★ v1.2.7(2026-11-25・老師「繳交作品改成打字命名,最多10字」)16 → 10;繳交表單拿掉「想不到?用詞組」下拉選單,只能自己打字 */
/* ★ v1.2.5(2026-11-25・老師「皮膚和裝飾繳交追加『作品說明』20字到100字內」)作品說明:20~100 字(中英文、標點都算一個字;emoji 算一個),查不雅字;
   存在 designSubmit.mod.desc(mod 是現有規則允許的欄位 ⇒ 不用改 Firebase 規則);大對抗 GM「🎨 美術設計師投稿區」與小遊戲老師台倉庫卡片都顯示。 */
var DESC_MIN = 20, DESC_MAX = 100;
function descLen(s){ return String(s || '').replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '_').length; }
function descOf(x){ return String((x && (x.desc || (x.mod && x.mod.desc))) || ''); }
function titleCheck(v){ v = String(v || '').replace(/\s+/g, ' ').replace(/^ | $/g, ''); if(!v) return { e: '請幫作品取一個名字' }; if(v.length > TITLE_MAX) return { e: '作品名最多 ' + TITLE_MAX + ' 個字(現在 ' + v.length + ' 個字),請改短一點' }; if(wordHits(v).length) return { e: '名字裡有不適合的字詞,請換一個' }; return { v: v }; }
/* ★ v1.2.1 不存檔直接退出:先確認;編輯中自動存到平板(1.5 秒)或雲端(每 5 分鐘)的都換回開啟時的原樣(時間改成現在,雲端同步才會以它為準);
   這次才開的新作品 ⇒ 平板與雲端都刪掉(不留空白草稿) */
function discardExit(){
  var E = S.ed; if(!E) return;
  confirmBox(T({ c: '不存檔直接離開?<br>' + (E.isNew ? (E.touched ? '這件新作品會留在作品集當<b>📝 草稿</b>(還沒有名字),下次可以接著畫' : '這件新作品還沒畫任何東西,<b>不會留下來</b>') : '上次按 💾 存檔之後畫的、改的<b>不會留下來</b>,作品會回到上次存檔的樣子') + '。', p: '確定不存檔離開?<br>' + (E.isNew ? '此新作品尚未存檔,<b>將不會保留</b>' : '上次存檔後的修改將<b>全部捨棄</b>,作品恢復為上次存檔的版本') + '。' }), function(ok){
    if(!ok) return;
    var r = E.r, o = E.orig, key = (r.uid || 'guest') + '|' + r.id, cloud = !S.guest && ownerOk() && csNow();
    clearTimeout(dT);
    /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)打開(或上次 💾)之後根本沒動過 ⇒ 平板與雲端都不寫,直接離開(不把時間改成現在、不蓋別台的新版) */
    if(!E.touched && !E.dirty && !E.isNew){ E.dirty = false; E.cloudDirty = false; toast(T({ c: '🚪 沒有存檔,已經離開', p: '🚪 已捨棄修改並離開' })); hub(); return; }
    E.dirty = false; E.cloudDirty = false;
    /* ★ v1.5.0 還沒確認過雲端(staleBase):只放回平板上的原樣(時間不改),不上傳,等比對過再說 */
    if(r.staleBase && o && !E.isNew){ idbPut(key, JSON.parse(JSON.stringify(o)), function(){}); toast(T({ c: '🚪 沒有存檔,已經離開', p: '🚪 已捨棄修改並離開' })); hub(); return; }
    if(E.isNew && E.touched && isDraftR(r)){ E.dirty = true; saveLocal(true, function(){ if(cloud) S.cs.put(JSON.parse(JSON.stringify(r)), function(){}); }); toast(T({ c: '📝 這件新作品留在作品集當「草稿」了,下次可以接著畫(不要的話按 ✕ 刪掉)', p: '📝 已保留為草稿' })); hub(); return; }   /* ★ v1.617.0 草稿:畫過的新作品不丟,留成草稿 */
    if(E.isNew || !o){ idbDel(key, function(){}); if(cloud && E.isNew) S.cs.del(r.id); }
    else { o.at = now(); idbPut(key, JSON.parse(JSON.stringify(o)), function(){}); if(cloud) S.cs.put(JSON.parse(JSON.stringify(o)), function(){}); }
    toast(T({ c: '🚪 沒有存檔,已經離開', p: '🚪 已捨棄修改並離開' }));
    hub();
  }, '🚪 不存檔離開');
}
function nameAsk(cur, cb, okT, onDiscard){
  var h ='<h3>✏️ 幫作品取名字</h3><p style="font-size:2vmin;opacity:.85">' + esc(T({ c: '取一個好名字,老師和同學看作品時就會看到它!(最多 ' + TITLE_MAX + ' 個字)', p: '請為作品命名(最多 ' + TITLE_MAX + ' 字),審核與上架時會顯示此名稱。' })) + '</p>' +
    '<input type="text" id="dsg-title" maxlength="' + TITLE_MAX + '" value="' + esc(cur || '') + '" placeholder="例如:火焰魔法少年" style="width:100%;box-sizing:border-box;font-size:2.6vmin;padding:1vmin;border-radius:1vmin;border:0"><div id="dsg-titlem" style="min-height:2.6vmin;color:#ffb0b0;font-size:1.9vmin"></div>';
  modal(h, [{ t: '取消', cls: 'ghost' }].concat(onDiscard ? [{ t: '🚪 不存檔直接退出', cls: 'ghost', cb: function(){ setTimeout(onDiscard, 0); } }] : []).concat([{ t: okT || '💾 存好回工作室', keep: true, cb: function(m){ var r = titleCheck($('dsg-title').value); if(r.e){ $('dsg-titlem').textContent = '⚠ ' + r.e; return; }
    $('dsg-titlem').textContent = ''; if(m._chk) return; m._chk = 1;
    shopTitleTaken(r.v, function(tk){ m._chk = 0; if(!$('dsg-title')) return; if(tk){ var mm = $('dsg-titlem'); if(mm) mm.textContent = '⚠ 已經有上架的作品叫「' + tk + '」了,作品名稱不能重複,請換一個名字'; return; } modalClose(); cb(r.v); });   /* ★ v1.0.4 不可與已上架商品同名 */
  } }]),
    { onOpen: function(m){ var ip = $('dsg-title'); if(ip){ setTimeout(function(){ try{ ip.focus(); ip.select(); }catch(e){} }, 80); ip.onkeydown = function(ev){ if(ev.keyCode === 13){ var bs = m.querySelectorAll('.btns button'); if(bs.length) bs[bs.length - 1].click();   /* ★ v1.2.1 Enter = 最後一顆(存檔);多了「不存檔」鈕後不能再寫死第 2 顆 */ } }; } } });
}
/* ★ v1.0.4(2026-11-08・老師「作品名稱如果和已經上架的商品重複必須提醒玩家進行修改,不可重複」)
   比對 designShopItems(所有已上架商品,含已下架的)的作品名;去掉空白、英文不分大小寫。讀一次快取 60 秒;讀不到(訪客/規則/網路)就不擋。 */
function titleNorm(v){ return String(v || '').replace(/\s+/g, '').toLowerCase(); }
function shopTitles(cb, force){
  var f = fb();
  if(!force && S.shopT && now() - S.shopT.at < 60000){ cb(S.shopT.m); return; }
  if(!f || !f.db || !user()){ cb(null); return; }
  f.db.collection('designShopItems').get().then(function(q){ var m = {}; q.forEach(function(d){ var o = d.data() || {}; if(o.title) m[titleNorm(o.title)] = { t: o.title, id: d.id }; }); S.shopT = { at: now(), m: m }; cb(m); }, function(){ cb(null); });
}
function shopTitleTaken(v, cb, exceptId, force){ shopTitles(function(m){ var o = m && m[titleNorm(v)]; cb(o && o.id !== exceptId ? o.t : ''); }, force); }
function renameDraft(id){
  var a = S.drafts || [], i, r = null; for(i = 0; i < a.length; i++){ if(a[i].id === id) r = a[i]; }
  if(!r) return;
  if(r.lock){ toast('🔒 已繳交或已通過的作品不能改名字'); return; }
  var wasD = isDraftR(r);
  nameAsk(r.title || '', function(v){ r.title = v; r.at = now(); r.stamp = fmtStamp(r.at); idbPut(myKey(r.id), JSON.parse(JSON.stringify(r)), function(ok){ toast(ok ? (wasD ? '✏️ 取好名字了,草稿變成正式作品' : '✏️ 改好名字了') : '改名失敗,請再試一次'); draftsPaint(); if(ok && !S.guest && !r.staleBase && !(S.staleIds && S.staleIds[r.id]) && ownerOk() && csNow()) S.cs.put(JSON.parse(JSON.stringify(r)), function(){}); }); }, '✏️ 改好了');   /* ★ v1.625.0 還沒確認過雲端的作品改名只改這台,不蓋掉別台畫的新版(下次打開確認後一起上雲) */   /* ★ v1.617.0 改名也更新時間＋上雲(以前只改這台,別台看不到新名字) */
}

/* ══ ★ v1.1.3(2026-11-13・老師「美術設計工作室『我的作品』新增作品圖片下載功能,PNG 格式(可背景透明),下載到裝置預設下載圖片儲存位置」)══
   recEd(r):不開編輯器,把存檔裡的圖層 PNG 載進暫時畫布 ⇒ renderComposite(…, E0) 合成原尺寸(隱藏的圖層、描圖參考、骨架都不進圖片)。
   先把「透明背景/白色背景」兩張都做好(toBlob)才跳選擇視窗 ⇒ 按「下載」那一下直接存檔,不會因為等待而被瀏覽器擋:
   · iPad/iPhone:跳系統分享選單 →「儲存影像」存到「照片」(或「儲存到檔案」);取消就什麼都不做
   · 電腦/Android:<a download> 存進瀏覽器的下載資料夾(老師的 Chrome = D:\Downloads) */
function recEd(r, cb){
  var d, K = D.KINDS[r.kind] || {}, P = {}, plc = {}, n = 1, i, k;
  try{ d = JSON.parse(JSON.stringify(r.d)); }catch(e){ cb(null); return; }
  if(!d.W) d.W = K.W; if(!d.H) d.H = K.H; if(!d.items) d.items = [];
  for(i = 0; i < d.items.length; i++) delete d.items[i].im;
  if(!d.layers || !d.layers.length){ var P1 = { id: 'p1', k: 'p', n: '圖層 1', vis: 1, a: 1 }, O1 = { id: 'o', k: 'o', n: '物件層', vis: 1, a: 1 }; d.layers = r.pls ? [P1, O1] : (d.pb ? [P1, O1] : [O1, P1]); }   /* 同 lyInit 舊作品轉換 */
  if(r.pls){ for(k in r.pls){ if(r.pls.hasOwnProperty(k)) P[k] = r.pls[k]; } } else if(r.paint) P.p1 = r.paint;
  function one(){ n--; if(n === 0) cb({ d: d, r: r, plc: plc }); }
  for(i = 0; i < d.layers.length; i++){ if(d.layers[i].k !== 'p') continue;
    (function(id){ var c = document.createElement('canvas'), im; c.width = d.W; c.height = d.H; plc[id] = c; if(!P[id]) return;
      n++; im = new Image(); im.onload = function(){ try{ var xx = c.getContext('2d'); xx.imageSmoothingEnabled = true; try{ xx.imageSmoothingQuality = 'high'; }catch(eq){} xx.drawImage(im, 0, 0, c.width, c.height); }catch(e){} one(); };   /* ★ v1.3.2 圖層圖大小跟畫布不同時鋪滿 */ im.onerror = one; im.src = P[id]; })(d.layers[i].id); }
  one();
}
function dlName(r, clear){ var t = String(r.title || (D.KINDS[r.kind] || {}).n || '作品').replace(/[\\\/:*?"<>|\s]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24) || '作品', d = new Date(); function z(v){ return (v < 10 ? '0' : '') + v; }
  return '小英雄_' + t + '_' + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + '-' + z(d.getHours()) + z(d.getMinutes()) + (clear ? '_去背' : '') + '.png'; }
function isIOSDev(){ var u = navigator.userAgent || ''; return /iP(ad|hone|od)/.test(u) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function dlSave(blob, name){
  var f = null;
  function anchorDl(){ var u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; a.rel = 'noopener'; a.style.display = 'none'; document.body.appendChild(a); a.click();
    setTimeout(function(){ try{ URL.revokeObjectURL(u); }catch(e){} if(a.parentNode) a.parentNode.removeChild(a); }, 5000);
    toast(T({ c: '⬇️ 下載好了:' + name + '(在「下載」資料夾)', p: '⬇️ 已下載 ' + name + '(位於裝置「下載」資料夾)' })); }
  try{ f = new File([blob], name, { type: 'image/png', lastModified: now() }); }catch(e){ f = null; }
  if(isIOSDev() && f && navigator.share && navigator.canShare && navigator.canShare({ files: [f] })){
    navigator.share({ files: [f], title: name }).then(function(){ toast(T({ c: '✅ 存好了!選「儲存影像」的在「照片」裡', p: '✅ 已儲存;選擇「儲存影像」者位於「照片」' })); }, function(e){ if(e && e.name === 'AbortError') return; anchorDl(); });
    return; }
  anchorDl();
}
function dlWork(id){
  var a = S.drafts || [], i, r = null; for(i = 0; i < a.length; i++){ if(a[i].id === id) r = a[i]; }
  if(!r){ toast('找不到這件作品,請重新整理'); return; }
  busy(true, T({ c: '正在把作品做成圖片…', p: '正在輸出作品圖片…' }));
  recEd(r, function(E){
    if(!E){ busy(false); toast('這件作品讀不出來,沒辦法下載'); return; }
    renderComposite(false, 0, function(cvT){ renderComposite(true, 0, function(cvW){
      var B2 = {}, left = 2;
      function got(k){ return function(b){ B2[k] = b; left--; if(left === 0) show(); }; }
      try{ cvT.toBlob(got('t'), 'image/png'); cvW.toBlob(got('w'), 'image/png'); }catch(e){ busy(false); toast('這台裝置沒辦法輸出圖片'); return; }
      function show(){
        busy(false);
        if(!B2.t || !B2.w){ toast('做圖片失敗,請再試一次'); return; }
        var pt = '', pw = ''; try{ pt = cvT.toDataURL('image/png'); pw = cvW.toDataURL('image/png'); }catch(e){}
        var clear = lsGet('dsg_dlbg') !== 'w';
        modal('<h3>⬇️ ' + T({ c: '下載作品圖片', p: '下載作品圖片(PNG)' }) + '</h3><p style="margin:.4vmin 0">' + esc(r.title || D.KINDS[r.kind].n) + '(' + E.d.W + '×' + E.d.H + ')</p>'
          + '<div class="dsg-dlpv"><label><input type="radio" name="dsg-dlbg" value="t"' + (clear ? ' checked' : '') + '><span class="pv ck"><img src="' + pt + '" alt=""></span><span class="cap">🔲 ' + T({ c: '透明背景(去背)', p: '透明背景' }) + '</span></label>'
          + '<label><input type="radio" name="dsg-dlbg" value="w"' + (clear ? '' : ' checked') + '><span class="pv wh"><img src="' + pw + '" alt=""></span><span class="cap">⬜ ' + T({ c: '白色背景', p: '白色背景' }) + '</span></label></div>'
          + '<p style="font-size:.85em;opacity:.85;margin:.4vmin 0">' + (isIOSDev() ? T({ c: '📱 iPad:按下載會跳出選單,選「儲存影像」就存到「照片」;也可以選「儲存到檔案」。', p: 'iPad/iPhone:將開啟分享選單,選「儲存影像」存入「照片」,或「儲存到檔案」。' }) : T({ c: '💻 會存進這台裝置的「下載」資料夾。', p: '檔案將存入裝置的「下載」資料夾。' })) + '</p>',
          [{ t: '取消', cls: 'ghost' }, { t: '⬇️ 下載', cb: function(m){ var c = m.querySelector('input[name=dsg-dlbg]:checked'), k = c ? c.value : 't'; lsSet('dsg_dlbg', k); dlSave(B2[k], dlName(r, k === 't')); } }]);
      }
    }, E); }, E);
  });
}

/* ══ 新作品/打開/刪除 ══ */
/* ★ v1.627.0(2026-12-10・老師「斜方肌的高度預設低一些」)新作品/新放的骨架人偶,斜方肌預設 16%(原 32%)且直接寫進 guide.tz;
   舊作品沒有 tz 欄位的照舊用 32%(畫圖時的預設值不改),所以已存的作品外觀不變;滑桿範圍 0~80% 不變 */
var TZ_NEW = 0.16;
/* ★ v1.635.0(2026-12-10・老師「骨架預設鵝蛋臉」)新作品/新放的人偶臉型預設鵝蛋臉(直接寫進 guide.fa);舊作品沒有 fa 的照舊是圓臉,按「🙂 圓臉」可換回 */
function faNew(){ var i, F = D.POSE_FACES || []; for(i = 0; i < F.length; i++){ if(F[i].id === 'oval') return { id: 'oval', w: F[i].w, l: F[i].l, sq: F[i].sq, tp: F[i].tp }; } return undefined; }
/* ★ v1.635.0(2026-12-10・老師「創藝的骨架頭部下巴預設要能從前方露出來」)新作品/新放的人偶 guide.cf = 1 ⇒ 頭畫在脖子/身體上面、下巴露出來(見 pzDraw);舊作品沒有 cf 照舊 */
function blankDesign(kind){ var K = D.KINDS[kind]; return { v: 1, kind: kind, W: K.W, H: K.H, bt: 'boy', slots: {}, tint: {}, items: [], ops: 0, hd: 1, layers: [{ id: 'p1', k: 'p', n: '圖層 1', vis: 1, a: 1 }, { id: 'o', k: 'o', n: '物件層', vis: 1, a: 1 }], guide: kind === 'skin' ? { t: 'pose', id: 'stand', on: 1, tz: TZ_NEW, cf: 1, fa: faNew() } : null }; }   /* ★ v1.0.3 手繪原創:新作品是一張白紙(hd=1 不畫人物底座);角色皮膚預設開「站好」骨架參考 */
function newWork(kind){
  myDrafts(function(a){
    var n = 0, i; for(i = 0; i < a.length; i++){ if(!a[i].lock) n++; }
    if(n >= D.DRAFT_MAX){ modal('<p>編輯中的作品最多 ' + D.DRAFT_MAX + ' 件,先刪掉不要的再開新的喔。</p>'); return; }
    var r = { id: rid(), uid: S.guest ? 'guest' : S.uid, kind: kind, at: now(), title: '', d: blankDesign(kind), paint: '', th: '', lock: '', sub: null, back: null };
    editorOpen(r, true);
  });
}
function openDraft(id){ var a = S.drafts || [], i, r = null, uid = S.uid; for(i = 0; i < a.length; i++){ if(a[i].id === id){ r = a[i]; break; } }
  if(!r || S.opening) return;
  if(S.guest || !ownerOk() || !csNow() || !S.cs.pull){ editorOpen(JSON.parse(JSON.stringify(r))); return; }
  /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)上次就沒確認到雲端(r.staleBase 還在):不再 pull(pull 會用雲端版蓋掉這台畫的),直接打開並提醒;第一次上傳前再比對 */
  if(r.staleBase){ editorOpen(JSON.parse(JSON.stringify(r))); if(S.ed){ S.ed.staleRisk = true; staleSay(); } return; }
  /* ★ v1.4.4 先確認雲端最新進度(另一台平板/電腦畫過的),比這台新就先換成雲端版再打開;連不上最多等 8 秒就用這台的 */
  S.opening = true; busy(true, '☁ 正在確認雲端上的最新進度…');
  S.cs.pull(id, +r.at || 0, function(n, e){
    if(n){ myDrafts(function(b){ var j, x = null; for(j = 0; j < b.length; j++){ if(b[j].id === id){ x = b[j]; break; } } S.drafts = b; go(x || r, !!x); }); }
    else go(r, false, e); });
  function go(rec, fresh, err){ S.opening = false; busy(false);
    if(S.uid !== uid || !ownerOk() || S.screen !== 'hub' || S.ed) return;   /* 等的時候換人了/已離開工作室 */
    if(fresh) toast('☁ 已換成雲端上最新的進度(' + (rec.stamp || fmtStamp(rec.at)) + ')');
    editorOpen(JSON.parse(JSON.stringify(rec)));
    /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)雲端 8 秒沒回應('timeout')或讀雲端出錯 ⇒ 打開的是這台的版本,可能不是最新:
       提示學生,並記 staleRisk/r.staleBase(打開時的版本時間);第一次上傳前先比對雲端時間,雲端比較新就另存副本、不蓋原作品(staleResolve) */
    if(err && S.ed){ S.ed.staleRisk = true; S.ed.r.staleBase = +rec.at || 1; staleSay(); } }
}
function staleSay(){ toast('☁ 雲端沒有回應,現在打開的是這台平板上的版本,可能不是最新的');
  var m = $('dsg-mid'), b; if(!m || $('dsg-stale')) return; b = document.createElement('div'); b.id = 'dsg-stale'; b.className = 'dsg-lockbar'; b.style.bottom = 'calc(8vmin + env(safe-area-inset-bottom))'; b.style.whiteSpace = 'normal'; b.style.textAlign = 'center'; b.style.maxWidth = '92%'; b.style.pointerEvents = 'none';
  b.textContent = '☁ 雲端沒有回應,現在打開的是這台平板上的版本,可能不是最新的(上傳前會先比對,雲端比較新就另存副本)'; m.appendChild(b); }
/* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)讀雲端目錄 designDrafts/<uid>/_sync.json,回傳這件作品在雲端最後變動的時間(上傳時間或刪除墓碑,取大);
   cb(t, err):err 有值 = 這次沒確認到(逾時 10 秒/連不上),呼叫端要當作「不知道」 */
function cloudAt(id, cb){ var u = S.uid, done = false, tm;
  function fin(t, e){ if(done) return; done = true; clearTimeout(tm); cb(t, e); }
  tm = setTimeout(function(){ fin(0, 'timeout'); }, 10000);
  sto(function(s){ if(done) return; if(!s || S.uid !== u){ fin(0, 'net'); return; }
    try{ s.ref('designDrafts/' + u + '/_sync.json').getDownloadURL().then(function(url){ return fetch(url, { cache: 'no-store' }); }).then(function(x){ if(!x.ok) throw { code: 'http-' + x.status }; return x.json(); }).then(function(m){
        if(S.uid !== u){ fin(0, 'uid'); return; }
        m = (m && typeof m === 'object') ? m : {}; var ct = +((m.idx || {})[id]) || 0, dt = +((m.del || {})[id]) || 0; fin(Math.max(ct, dt), null); },
      function(e){ if(e && /object-not-found/.test(String(e.code || e.message || ''))) fin(0, null); else fin(0, e || 'net'); }); }catch(e2){ fin(0, e2 || 'net'); } }); }
/* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)有 r.staleBase 的作品第一次上傳前的比對:
   雲端時間 ≤ 打開時的版本 ⇒ 沒衝突,清掉記號照常上傳;雲端比較新(別台畫過/刪過)⇒ 不蓋原作品:
   這台畫的改存成新副本(新 id、標題加「(副本)」、不帶投稿狀態),原 id 的平板舊檔刪掉(下一次同步會自動下載雲端最新版)。
   E = 正在編輯的那件(在編輯器裡),或 null(工作室背景處理)。cb(true) = 已處理完可以上傳;cb(false) = 還沒確認到,先不上傳 */
function staleResolve(r, E, cb){
  var base = +r.staleBase || 0, oldId = r.id, uid = S.uid;
  cloudAt(oldId, function(ct, err){
    if(S.uid !== uid || !ownerOk() || (E && S.ed !== E) || !r.staleBase){ cb(false); return; }
    if(!err && S.staleIds) delete S.staleIds[oldId];
    if(err){ cb(false, err); return; }
    if(ct <= base){ delete r.staleBase; if(E){ E.staleRisk = false; var b0 = $('dsg-stale'); if(b0 && b0.parentNode) b0.parentNode.removeChild(b0); }
      idbPut(uid + '|' + r.id, JSON.parse(JSON.stringify(r)), function(){ cb(true); }); return; }
    var nid = rid(), t0 = String(r.title || (D.KINDS[r.kind] || {}).n || '作品');
    idbDel(uid + '|' + oldId, function(){
      if(E && S.ed !== E){ cb(false); return; }
      r.id = nid; r.title = t0 + '(副本)'; r.lock = ''; r.sub = null; r.back = null; delete r.subPend; delete r.staleBase;
      if(E){ r.d = E.d; r.pls = plsCopy(); r.paint = mergedPaint(); E.staleRisk = false; E.isNew = false; E.dirty = true; E.cloudDirty = true;
        var tt = $('dsg-root') && $('dsg-root').querySelector('#dsg-ed .bar .t'); if(tt) tt.textContent = D.KINDS[r.kind].e + ' ' + r.title;
        var b1 = $('dsg-stale'); if(b1 && b1.parentNode) b1.parentNode.removeChild(b1); }
      r.at = now(); r.stamp = fmtStamp(r.at);
      if(E){ try{ E.orig = JSON.parse(JSON.stringify(r)); }catch(eO){} }
      idbPut(uid + '|' + nid, JSON.parse(JSON.stringify(r)), function(){
        if(E && S.ed === E) E.dirty = false;
        modal('<h3>☁ 雲端上有比較新的版本</h3><p>「' + esc(t0) + '」在別台平板(或電腦)上有比較新的進度,為了不把它蓋掉,<b>這台畫的另外存成新作品「' + esc(r.title) + '」</b>。</p><p>原本的作品會自動換成雲端最新版,兩件都在「我的作品」裡。</p>');
        cb(true); });
    });
  });
}
/* ★ v1.5.0 工作室:上次沒確認到雲端的作品(r.staleBase)背景比對;處理完才放進雲端同步 */
function staleSweep(){ if(S.guest || !ownerOk() || !csNow()) return;
  myDrafts(function(a){ var i; for(i = 0; i < a.length; i++){ if(a[i].staleBase && !(S.ed && S.ed.r.id === a[i].id)) (function(r){ staleResolve(r, null, function(okk){ if(!okk) return; if(S.screen === 'hub') draftsPaint(); if(csNow()) S.cs.sync(true); }); })(a[i]); } }); }
function delDraft(id){ confirmBox('刪掉這件作品?刪掉就找不回來了(雲端和其他平板上的也會一起刪)。', function(ok){ if(!ok) return; idbDel(myKey(id), draftsPaint);
  if(!S.guest && ownerOk() && csNow()) S.cs.del(id); }, '刪掉'); }   /* ★ v1.0.7 雲端刪除+墓碑(別台平板開啟時一起刪) */

/* ══ ★ v1.3.2(2026-12-02・老師「畫布基礎解析度再提高50%。已有的存檔也套用」)══
   resUp(r):作品的畫布比現在的 D.KINDS 小(舊的 504×720 / 512×512)⇒ 一打開就整份換成新尺寸:
   物件(文字/圖片/形狀)位置與大小 ×f、骨架關節 ×f;圖層圖片由 plLoad 平滑放大鋪滿(換回 E.pls)。
   操作步數 ops 不變;d.oh(步數指紋)清掉重算。沒有 W 的很舊作品當作舊尺寸。只放大、不縮小。 */
function resUp(r){
  var K = r && D.KINDS[r.kind], d = r && r.d, f, i, it, g, k;
  if(!K || !d) return;
  if(!d.W){ d.W = K.W0 || K.W; d.H = Math.round(K.H * d.W / K.W); }
  if(!d.H) d.H = Math.round(K.H * d.W / K.W);
  if(d.W >= K.W) return;
  f = K.W / d.W;
  d.W = K.W; d.H = K.H;
  for(i = 0; d.items && i < d.items.length; i++){ it = d.items[i];
    if(typeof it.x === 'number') it.x = Math.round(it.x * f * 10) / 10;
    if(typeof it.y === 'number') it.y = Math.round(it.y * f * 10) / 10;
    it.s = Math.round((it.s || 1) * f * 1000) / 1000; }
  g = d.guide;
  if(g && g.j){ for(k in g.j){ if(g.j.hasOwnProperty(k) && g.j[k] && g.j[k].length === 3) g.j[k] = [g.j[k][0] * f, g.j[k][1] * f, g.j[k][2] * f]; } }
  d.oh = null;
}
function pzJScale(j, f){ var o = {}, k; for(k in j){ if(j.hasOwnProperty(k)) o[k] = (j[k] && j[k].length === 3) ? [j[k][0] * f, j[k][1] * f, j[k][2] * f] : j[k]; } return o; }

/* ══ 編輯器 ══ */
function editorOpen(r, isNew){
  var root = $('dsg-root'), K = D.KINDS[r.kind], h = '', i0;
  for(i0 = 0; r.d && r.d.items && i0 < r.d.items.length; i0++) delete r.d.items[i0].im;
  resUp(r);   /* ★ v1.3.2 舊作品畫布放大 1.5 倍 */
  S.screen = 'ed';
  fzReset();   /* ★ v1.4.0 上一件作品的圖層快照還記憶體 */
  S.ed = { z: 1, panX: 0, panY: 0, r: r, d: r.d, sel: -1, tab: D.TABS[r.kind][0].id, undo: [], redo: [], k: 1, dirty: false, cloudDirty: false, lastCloud: now(), pls: {}, al: '', tol: 32, brush: { c: '#1b1b1b', w: 6, er: false, t: brOk(lsGet('dsg_br')) ? lsGet('dsg_br') : 'mround', op: 1 }, tk: 'sign', font: 'hei',
    pm: lsGet('dsg_pm') || 'free', px: { n: +(lsGet('dsg_pxn') || 32), tool: 'pen' }, vec: { sh: 'rect', fill: '#ffd23f', st: '#1b1b1b', sw: 6 } };
  /* ★ v1.2.1(2026-11-23・老師「美術設計師的作品增加『不存檔直接退出』的選項」)— 開啟當下的原樣留一份,不存檔退出時整份放回去;新作品則直接丟掉 */
  try{ S.ed.orig = JSON.parse(JSON.stringify(r)); }catch(eO){ S.ed.orig = null; }
  S.ed.isNew = !!isNew;   /* 只有從「開新作品」進來才算新作品(不靠草稿清單猜,免得誤刪舊作品) */
  h += '<div id="dsg-ed" class="' + (r.lock ? 'locked' : '') + (lsGet('dsg_pc') === '1' ? ' pc' : '') + (vdOn() ? ' vd' : '') + '"><button type="button" id="dsg-uib" data-k="uih" title="隱藏介面開關(四指輕點一下也可以)">🙈<span class="lb"> 隱藏介面</span></button><div class="bar"><button class="dsg-b ghost" data-k="back">🔙<span class="lb"> 回工作室</span></button><div class="t">' + K.e + ' ' + esc(r.title || K.n) + '</div>';
  h += '<button class="dsg-b ghost" data-k="undo">↶<span class="lb"> 復原</span></button><button class="dsg-b ghost" data-k="redo">↷<span class="lb"> 重做</span></button><div class="ops" id="dsg-ops"></div><div class="sp"></div>';
  h += '<button class="dsg-b ghost" data-k="pnl" title="收合/展開工具面板">◧<span class="lb"> 面板</span></button>';   /* ★ v1.0.6 老師「面板優化讓繪圖區更寬敞」:收起兩側(直式是下方)面板 */
  h += '<button class="dsg-b ghost" data-k="lbl" title="顯示/隱藏功能名稱">🏷<span class="lb"> 名稱</span></button><button class="dsg-b ghost" data-k="how">❓<span class="lb"> 怎麼玩</span></button><button class="dsg-b blue" data-k="save">💾<span class="lb"> 存檔</span></button><button class="dsg-b go" data-k="submit">📤<span class="lb"> 甄選投稿</span></button></div>';
  h += vdockHtml();   /* ★ v1.627.0 粗細/透明度直式滑桿,常駐畫布最左邊緣 */
  h += '<div class="lib"><div class="tabs" id="dsg-tabs"></div><div class="lbody" id="dsg-lib"></div></div>';
  h += '<div class="mid" id="dsg-mid"><div id="dsg-stage" style="width:' + K.W + 'px;height:' + K.H + 'px"><div id="dsg-lw"><div class="ly" id="dsg-ly"></div></div><canvas id="dsg-guide" width="' + K.W + '" height="' + K.H + '" style="width:' + K.W + 'px;height:' + K.H + 'px"></canvas><canvas id="dsg-scr" width="' + K.W + '" height="' + K.H + '" style="width:' + K.W + 'px;height:' + K.H + 'px"></canvas><canvas id="dsg-fx" width="' + K.W + '" height="' + K.H + '" style="width:' + K.W + 'px;height:' + K.H + 'px"></canvas><canvas id="dsg-grid" width="' + K.W + '" height="' + K.H + '" style="width:' + K.W + 'px;height:' + K.H + 'px"></canvas><div id="dsg-sel"><i data-h="1"></i></div></div><button class="dsg-zb" id="dsg-zb" data-k="zreset" title="回到原本大小"></button>';
  h += '<div class="dsg-zs" id="dsg-zs" title="畫布顯示比例(左右拉動放大縮小)"><span>🔍<span class="lb"> 顯示比例</span></span><input type="range" id="dsg-zr" min="0" max="1000" step="1" value="' + zsVal(1) + '"><b id="dsg-zv">100%</b><button data-k="zreset" title="回到原本大小(100%)">↺</button></div>';   /* ★ v1.3.2 畫布顯示比例長條 */
  h += '<div class="dsg-zs dsg-rs" id="dsg-rs" title="旋轉畫布(只轉畫面,作品不會變)"><span>🔄<span class="lb"> 旋轉</span></span><button data-k="rot-90" title="逆時針 90°">↺90</button><button data-k="rot-45" title="逆時針 45°">↺45</button>'
    + '<input type="number" id="dsg-ra" min="-180" max="180" step="1" inputmode="numeric" value="0" title="輸入角度:正數順時針、負數逆時針,按 Enter"><span>°</span>'
    + '<button data-k="rot45" title="順時針 45°">↻45</button><button data-k="rot90" title="順時針 90°">↻90</button><button data-k="rot180" title="轉 180°">180</button><button data-k="rot0" title="回到原本角度 0°">0°</button></div>';   /* ★ v1.3.8 旋轉畫布列 */   /* ★ v1.0.6 縮放比例鈕(放大/縮小時才出現,點一下回到原本大小) */
  h += '<div class="mgpk-wur" id="dsg-wur"><button type="button" data-k="undo" title="復原">↶</button><button type="button" data-k="redo" title="重做">↷</button></div>';   /* ★ v1.3.9 iPad 多視窗才出現(html.mg-ipwin,樣式在 paintkit K.winCtl):上方工具列被系統視窗按鈕蓋到時,畫布左下角一樣能復原/重做 */
  if(r.stamp) h += '<div class="dsg-stamp" id="dsg-stamp">💾 ' + esc(r.stamp) + '</div>';
  if(r.lock) h += '<div class="dsg-lockbar">' + (r.lock === 'live' ? '✅ 老師已通過,這件作品不能再改了' : '🔒 已繳交,等老師審核;老師退件後才能修改') + '</div>';
  /* ★ v1.1.0 老師「常駐選色器、圖層在畫布的右側」:右欄 = 🎨 選色器 + 📚 圖層(一直都在)+ 選到物件時的屬性 */
  h += '</div><div class="prop" id="dsg-prop"><div id="dsg-pcol" data-noscrhint="1"></div><div class="dsg-lwin" id="dsg-lwin"><div class="dsg-lwh" id="dsg-lwh"><div class="dsg-sec">📚 <span class="lb">圖層</span></div><div class="dsg-lyb"><button data-lk="add" title="新增圖層">＋</button><button data-lk="up" title="往上">▲</button><button data-lk="dn" title="往下">▼</button><button data-lk="del" title="刪除圖層(可以復原)">🗑</button><button data-lk="msel" title="勾選要合併的圖層">☑</button></div></div><div id="dsg-lys"></div></div><div id="dsg-pitem"></div></div></div>';
  root.innerHTML = h;
  root.onclick = function(ev){ var t = ev.target, k = null; while(t && t !== root){ if(t.getAttribute) k = k || t.getAttribute('data-k'); t = t.parentNode; } if(!k) return; if(/^(undo|redo|save)$/.test(k)) sfxNone(); else sfx('sfx-tap', 0.3); barCmd(k); };   /* ★ sfx2 (2026-12-10)復原/重做/存檔不出聲 */
  lyInit(r); plsBuild();
  vdBind();   /* ★ v1.627.0 */
  /* ★ v1.5.37(2026-12-25・老師「美術工作坊所有調整大小的視窗都不可以蓋住畫布」)停靠區:顯示比例/旋轉 = 畫布上方一條;選取/臨界值 = 畫布下方一條;調整/變形/透明度/骨架大小 = 左邊面板上。畫布自己縮小讓位 */
  if(window.MGPK && MGPK.dock){ if(MGPK._dk) MGPK._dk.off(); S.ed.dk = MGPK.dock($('dsg-ed'), $('dsg-mid'), null); S.ed.dk.put($('dsg-zs'), 'T'); S.ed.dk.put($('dsg-rs'), 'T'); }
  $('dsg-lys').onclick = lyClick; $('dsg-lwh').onclick = lyClick;   /* ★ v1.1.3 ＋▲▼🗑 在小視窗標題列 */
  $('dsg-lys').oninput = function(ev){ var gr0 = ev.target.getAttribute('data-lgr'); if(gr0){ guideSet(gr0, +ev.target.value); if(ev.target.nextSibling) ev.target.nextSibling.textContent = ev.target.value + '%'; return; }   /* ★ v1.5.36 */ var li = ev.target.getAttribute('data-lmo'), L = li != null ? lyList()[+li] : null, b; if(!L || locked()) return; if(!S.ed._laOp){ beginOp(); S.ed._laOp = 1; } L.a = (+ev.target.value) / 100; b = ev.target.nextSibling; if(b) b.textContent = ev.target.value + '%'; plsBuild(); };
  $('dsg-lys').onchange = function(ev){ if(ev.target.getAttribute('data-lmo') != null && S.ed._laOp){ S.ed._laOp = 0; endOp(false); lyPanel(); return; }
    var bi = ev.target.getAttribute('data-lbm'), BL = bi != null ? lyList()[+bi] : null, bv;   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)🎭 混合模式(不算步數、可復原;一般 = 不存這個欄位) */
    if(!BL || BL.k !== 'p' || locked()) return; bv = String(ev.target.value || ''); if(bv === bmOf(BL)) return;
    beginOp(); if(bv === 'source-over') delete BL.bm; else BL.bm = bv; endOp(false); plsBuild(); lyPanel(); sfx('sfx-tap', 0.25);
    toast('🎭「' + BL.n + '」' + (window.MGPK && MGPK.bmName ? MGPK.bmName(bmOf(BL)) : bv)); };
  $('dsg-pcol').onclick = function(ev){ var t = ev.target; if(t.getAttribute && t.getAttribute('data-pc')){ ev.stopPropagation(); if(locked()) return; sfx('sfx-tap', 0.2); colorSet(t.getAttribute('data-pc'), false, true); } };
  /* 🪣 按住顏色拖到畫布上 = 油漆桶(停住 0.5 秒先預覽、左右滑動調臨界值) */
  if(window.MGPK){ if(S.cdrag) S.cdrag.destroy(); S.cdrag = window.MGPK.colorDrag({ root: $('dsg-ed'),
    colorOf: function(el){ if(!el.getAttribute || locked()) return null; if(el.id === 'dsg-cur') return S.ed.brush.c; return el.getAttribute('data-pc'); },
    over: function(cx, cy){ var E = S.ed, st = $('dsg-stage'), r; if(!E || E.float || !st) return false; r = $('dsg-mid').getBoundingClientRect(); if(cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) return false; r = st.getBoundingClientRect(); return cx >= r.left && cy >= r.top && cx < r.right && cy < r.bottom; },
    tol: function(){ return S.ed.tol; },
    preview: function(cx, cy, hex, tol){ colorSet(hex, false, false); bucketAt(stPt(cx, cy), hex, tol, false); return true; },   /* ★ v1.1.1 PC zoom 也對準 */
    adjust: function(t){ S.ed.tol = t; bucketRe(t); },
    drop: function(cx, cy, hex, tol, held){ if(held){ S.ed.tol = tol; libPaintSoon(); tolShow(); return; }   /* ★ 2026-12-31(老師「臨界值沒有出現」)停住預覽後放開也要出現臨界值條(原本直接收掉) */ colorSet(hex, false, true); bucketAt(stPt(cx, cy), hex, tol, true); },
    cancel: function(){ if(S.ed && S.ed.lastFill){ undo(); S.ed.redo.pop(); } } }); }
  colorPanel(); lyPanel();
  try{ if(window.MGPK && MGPK.winCtl) MGPK.winCtl.check(); }catch(eW){}   /* ★ v1.3.9 進編輯器時重新判斷是不是 iPad 多視窗 */
  tabsPaint(); libPaint(); layersPaint(); propPaint(); opsPaint(); stageBind(); pzBind(); zoomBind(); zsBind(); rotBind(); pmApply(); fitStage(); guideDraw();
  setTimeout(fitStage, 60);
  if(r.back && r.back.tip) modal('<h3>↩ 老師退件了</h3><p>📝 老師的建議:<b>' + esc(r.back.tip) + '</b></p>' + (r.back.why && r.back.why.length ? '<p>原因:' + esc(r.back.why.join('、')) + '</p>' : '') + '<p>照建議改好後,再按「📤 甄選投稿」。</p>');
}
function locked(){ return !!(S.ed && S.ed.r.lock); }
/* ══ ★ v1.627.0(2026-12-10・老師「筆刷粗細和透明度改成直式常駐在畫布最左邊緣」)══
   #dsg-vdock = 兩條直式滑桿(MGPK.vsHtml,上 = 大):📏 粗細(E.brush.w 2~90)、🔅 透明度(E.brush.op 10~100%)。
   放在 #dsg-ed 裡(防手掌滑桿閘門照常),絕對定位貼在畫布區 .mid 左邊;.mid 左邊留同樣寬的空白(margin-left),所以不會蓋到畫布、縮放/座標換算都不用改。
   原本左欄「畫筆」分頁裡的橫向粗細/透明度滑桿拿掉(不重複)。不是自由手繪畫筆時(其他分頁、像素、向量)滑桿變淡,但一樣可以調。 */
function vdOn(){ return !!(window.MGPK && MGPK.vsHtml && MGPK.vsBind); }
function vdockHtml(){ var E = S.ed; if(!vdOn()) return '';
  return '<div class="mgpk-vdock" id="dsg-vdock">' + MGPK.vsHtml({ id: 'dsg-bw', vid: 'dsg-bwv', label: '📏<br>粗細', min: 2, max: 90, value: E.brush.w, val: E.brush.w, title: '筆刷粗細(往上拉變粗)' })
    + MGPK.vsHtml({ id: 'dsg-bo', vid: 'dsg-bov', label: '🔅<br>透明', min: 10, max: 100, value: Math.round((E.brush.op || 1) * 100), val: Math.round((E.brush.op || 1) * 100) + '%', cls: 'op', title: '筆刷透明度(往上拉越不透明)' }) + '</div>'; }
function vdBind(){ var d = $('dsg-vdock'), w = $('dsg-bw'), o = $('dsg-bo'); if(!d || !w || !o) return;
  MGPK.vsBind(d);
  w.oninput = function(){ var E = S.ed; if(!E) return; E.brush.w = clamp(+w.value || 6, 2, 90); $('dsg-bwv').textContent = E.brush.w; };
  o.oninput = function(){ var E = S.ed; if(!E) return; E.brush.op = clamp(+o.value || 100, 10, 100) / 100; $('dsg-bov').textContent = Math.round(E.brush.op * 100) + '%'; };
  vdState(); }
function vdSync(){ var E = S.ed, w = $('dsg-bw'), o = $('dsg-bo'); if(!E || !w) return; w.value = E.brush.w; $('dsg-bwv').textContent = E.brush.w; if(o){ o.value = Math.round((E.brush.op || 1) * 100); $('dsg-bov').textContent = o.value + '%'; } MGPK.vsSync($('dsg-vdock')); }
function vdState(){ var E = S.ed, d = $('dsg-vdock'); if(!E || !d) return; d.classList.toggle('off', !(E.tab === 'paint' && E.pm === 'free' && E.brush.t !== 'lasso' && E.brush.t !== 'bucket' && E.brush.t !== 'select' && E.brush.t !== 'recolor')); }
function vdPos(){ var d = $('dsg-vdock'), mid = $('dsg-mid'), ed = $('dsg-ed'); if(!d || !mid || !ed) return; if(ed.classList.contains('uih')) return;
  var dk = S.ed && S.ed.dk, mt = dk ? dk.mt | 0 : 0, mb = dk ? dk.mb | 0 : 0;   /* ★ v1.5.37 上下停靠條讓位時,直式滑桿不跟著變短 */
  d.style.left = Math.max(0, mid.offsetLeft - d.offsetWidth) + 'px'; d.style.top = (mid.offsetTop - mt) + 'px'; d.style.height = (mid.offsetHeight + mt + mb) + 'px'; }
function barCmd(k){
  if(k === 'uih'){ uiHide(); return; }   /* ★ v1.5.17 隱藏介面開關 */
  var E = S.ed; if(!E) return;
  if(E.adj && (k === 'back' || k === 'save' || k === 'submit')) adjEnd(true);   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)🎛 調整到一半就存檔/離開/投稿 ⇒ 先套用 */ ctxClose();
  if(k === 'back'){ if(locked()){ if(E.dirty) saveLocal(true); if(E.cloudDirty) backupNow(false); hub(); return; }   /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)沒改過就不存、不上傳 */
    nameAsk(E.r.title || '', function(v){ var tch = v !== (E.r.title || ''); E.r.title = v; var tt = $('dsg-root') && $('dsg-root').querySelector('#dsg-ed .bar .t'); if(tt) tt.textContent = D.KINDS[E.r.kind].e + ' ' + v;
      /* ★ v1.5.0 只有名字改了、畫面改過(dirty)或還沒存過的新作品才存(才改時間);沒改過只補上還沒上雲的,直接回工作室 */
      if(tch || E.dirty || E.isNew || !E.r.th){ dirty(); saveLocal(true, function(){ backupNow(false); hub(); }); } else { if(E.cloudDirty) backupNow(false); hub(); } }, null, discardExit); }   /* ★ v1.0.3 回工作室前先幫作品取名字;★ v1.2.1 多一顆「🚪 不存檔直接退出」 */
  else if(k === 'undo') undo(); else if(k === 'redo') redo();
  else if(k === 'how') howEditor();
  else if(k === 'zreset'){ zoomSet(1, 0, 0); toast('🔍 回到原本大小'); }   /* ★ v1.0.6 */
  else if(/^rot-?\d+$/.test(k)){ var rd = +k.slice(3); vwRotTo(rd === 0 ? 0 : (S.ed.rot || 0) + rd); if(rd === 0) toast(T({ c: '🔄 畫布轉回原本角度了', p: '🔄 已復原原本角度' })); }   /* ★ v1.3.8 旋轉畫布 */
  else if(k === 'pnl'){ var ed = $('dsg-ed'), pc = !(ed && ed.classList.contains('pc')); if(ed) ed.classList.toggle('pc', pc); lsSet('dsg_pc', pc ? '1' : '0'); toast(pc ? T({ c: '◧ 面板收起來了,畫畫的地方變大!再按一次「◧」打開', p: '◧ 已收合工具面板;再按一次即可展開' }) : T({ c: '◧ 面板打開了', p: '◧ 已展開工具面板' })); setTimeout(fitStage, 30); }   /* ★ v1.0.6 */
  else if(k === 'lbl'){ var off = lsGet('dsg_nolb') !== '1'; lsSet('dsg_nolb', off ? '1' : '0'); $('dsg-root').classList.toggle('nolb', off); toast(off ? '🏷 功能名稱已隱藏(只留圖示)' : '🏷 功能名稱已顯示'); setTimeout(fitStage, 30); }
  else if(k === 'save'){ if(locked()){ toast('🔒 這件作品已鎖定'); return; } saveLocal(true, function(ok){ if(ok && S.ed === E){ try{ E.orig = JSON.parse(JSON.stringify(E.r)); }catch(eO){} E.isNew = false; if(!E.dirty) E.touched = false; }   /* ★ v1.5.0 存檔點之後還沒動過 */ toast(ok ? (isDraftR(E.r) ? '💾 存成草稿了・' + (E.r.stamp || '') + '(回工作室取名字就變正式作品)' : '💾 存好了(這台平板)・' + (E.r.stamp || '')) : '存檔失敗,請再試一次'); }); backupNow(true); }   /* ★ v1.4.9(2026-12-07・學生回報「美術設計師畫圖存檔,重開遊戲存檔就不見了」)— 按過 💾 的這一版就是存檔點:之後選「不存檔直接退出」只回到這一版,不會把整件新作品刪掉 */
  else if(k === 'submit') submitStart();
}
function opsPaint(){ var el = $('dsg-ops'), q = qOf(S.ed.r.kind); if(el) el.textContent = '✋ 操作 ' + (S.ed.d.ops | 0) + '/' + q.ops; }
/* ★ v1.5.17(2026-12-10・老師)隱藏介面:on 省略 = 切換。收起後畫布自動放大到整個畫面;再按左上角「👁 顯示介面」或四指輕點一下恢復 */
function uiHide(on){ var ed = $('dsg-ed'), b = $('dsg-uib'); if(!ed) return;
  if(on == null) on = !ed.classList.contains('uih');
  ed.classList.toggle('uih', !!on);
  if(b) b.innerHTML = on ? '👁<span class="lb"> 顯示介面</span>' : '🙈<span class="lb"> 隱藏介面</span>';
  setTimeout(function(){ try{ fitStage(); }catch(e){} }, 30);
  if(on && !S.uihTold){ S.uihTold = 1; toast(T({ c: '🙈 介面藏起來了,專心畫畫!按左上角「👁 顯示介面」或四根手指點一下就回來', p: '🙈 已隱藏介面;點左上角「顯示介面」或四指輕點恢復' })); } }
function fitStage(){
  var E = S.ed, mid = $('dsg-mid'), st = $('dsg-stage'), W, H, k;
  if(!E || !mid || !st) return;
  vdPos();   /* ★ v1.627.0 直式滑桿貼齊畫布區左邊 */
  W = E.d.W; H = E.d.H; k = Math.min(mid.clientWidth / W, mid.clientHeight / H) * 0.94; if(!(k > 0)) k = 1;
  E.k0 = k; k = k * (E.z || 1);   /* ★ v1.0.6 E.k = 剛好放得下的大小 × 手指縮放倍率;pt() 換算座標都用 E.k,所以畫筆/拖曳/關節不必另外改 */
  zoomClampPan(W * k, H * k, mid.clientWidth, mid.clientHeight);
  E.k = k; E.ox = (mid.clientWidth - W * k) / 2 + (E.panX || 0); E.oy = (mid.clientHeight - H * k) / 2 + (E.panY || 0);
  if(E.rot) st.style.transform = 'translate(' + (E.ox + W * k / 2) + 'px,' + (E.oy + H * k / 2) + 'px) rotate(' + E.rot + 'deg) scale(' + (E.flip ? -k : k) + ',' + k + ') translate(' + (-W / 2) + 'px,' + (-H / 2) + 'px)';   /* ★ v1.3.8 旋轉檢視 */
  else st.style.transform = E.flip ? 'translate(' + (E.ox + W * k) + 'px,' + E.oy + 'px) scale(' + (-k) + ',' + k + ')' : 'translate(' + E.ox + 'px,' + E.oy + 'px) scale(' + k + ')';   /* ★ v1.2.0 ↔ 翻轉檢視(作品本身不變) */
  zoomBadge();
  selPaint(); if(pzEditing()) guideDraw();   /* ★ v1.0.5 關節把手大小跟著畫面縮放 */
  fxDraw();   /* ★ v1.1.0 變形把手大小跟著畫面縮放 */
  if(E.xbar) xbarDock();   /* ★ v1.5.32 移動/變形設定視窗跟著版面重新靠左 */
}
/* ══ ★ v1.0.6(2026-11-08・老師「角色設計和荒島裝飾設計中,新增可以利用使用者食指和拇指滑動進行放大、縮小畫布檢視的功能」)
   兩指捏合:放大縮小(0.6~6 倍)+兩指一起移動 = 挪畫布;手指中間那一點下面的畫面跟著手指走。PC:滑鼠滾輪(觸控板雙指捏合也會送滾輪)以游標為中心縮放;按住空白鍵或滑鼠中鍵拖曳 = 挪畫布。
   第一根手指放下時已經開始畫(不延遲,畫筆手感不變);第二根手指放下 ⇒ 剛開始的那一筆(按下 0.35 秒內)整筆取消、不算操作、不留復原紀錄;
   畫比較久的那一筆就照常收筆保留。拖物件/縮放物件/骨架拖關節同理(stage 的 E.gCancel、骨架的 E.pzCancel)。
   捏合結束後還留在畫面上的那根手指不會開始畫,全部手指離開才恢復。只改「看的大小」:作品座標、存檔、縮圖、審核全部不受影響。 */
var ZMIN = 0.6, ZMAX = 10;   /* ★ v1.686.0 老師「顯示比例最高改成 1000%」(原 600%) */
/* ★ v1.1.4(2026-11-18・老師「用繪圖筆自由畫圖時,手掌側自然擺放到螢幕上會觸碰到畫布或右側的色彩/圖層選單,導致干擾;
   避免觸控筆和手指以外的部位碰觸螢幕時造成不必要的筆觸或觸發功能」)防手掌誤觸:
   ① 觸控筆正在畫、或筆剛離開 0.6 秒內:整個編輯器(畫布+左右面板+上方工具列)的手指/手掌觸碰一律不算(不畫、不按按鈕、不拉滑桿)。
   ② 接觸面很大的觸碰(手掌,touch radius ≥ 32px 或 pointer 寬高 ≥ 64px)任何時候都不算。
   ③ 最近 3 分鐘用過觸控筆:畫布上單根手指不畫畫(zoomBind 擋),兩指捏合縮放、兩指/三指輕點復原/重做照常;3 分鐘沒用筆自動恢復手指畫畫。
   只認觸控筆 pointerType 'pen' 的「按下/有壓力的移動/放開」(Apple Pencil 懸停不算,免得筆停在上方時手指點不了按鈕)。 */
var PALM_GAP = 200, PALM_NEAR_MS = 500, PALM_NEAR_PX = 140, PEN_KEEP = 180000;   /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:防手掌保護時間跟 paintkit 統一 — 筆放開 0.2 秒內全擋;0.2~0.5 秒只擋離最後筆跡 140px 內的觸碰(原本 0.6 秒全擋) */
function penRecent(){ return !!(S.penAt && now() - S.penAt < PEN_KEEP); }
/* ★ v1.4.2(2026-12-03・老師「美術設計師用過觸控筆後改用手指,除了畫線以外什麼功能鍵都點不動,連返回工作室都不行」)— 自救:
   筆的「放開」被系統吃掉時 S.penDown 會卡在 true ⇒ 手指一直被當成手掌。現在「筆按著」最多只算 4 秒沒動靜(畫圖時筆一動就會續)、
   筆懸停(沒按著在移動)= 筆已經離開;接觸面大的判斷也只在最近 3 分鐘用過筆時才做,門檻放寬,避免指腹大的手指被當成手掌 */
function palmy(x, y){ var dt = S.penAt ? now() - S.penAt : 1e9;   /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:x,y = 觸碰位置(螢幕座標);沒給位置 ⇒ 0.2~0.5 秒照舊當成會擋(保守) */
  if(S.penDown && dt < 4000) return true; if(dt < PALM_GAP) return true;
  if(dt < PALM_NEAR_MS){ if(x == null || S.penX == null) return true; return (x - S.penX) * (x - S.penX) + (y - S.penY) * (y - S.penY) < PALM_NEAR_PX * PALM_NEAR_PX; }
  return false; }
/* ★ v1.4.6(2026-12-04・老師「美術設計師使用觸控筆繪畫時手掌同時壓到旁邊面板觸動到功能的問題還是有出現,再優化得更好」
   「也確認 PC 版用繪圖板+觸控筆可以用筆點擊和拖曳所有的功能鍵,Windows 和 Mac」)— 防手掌第二層「乾淨點一下才算」:
   只在最近 3 分鐘用過觸控筆時啟動(只用手指的學生完全不變);只管手指/手掌,觸控筆、滑鼠、繪圖板筆一律不擋。
   左右面板/上方工具列的手指觸碰,放開時檢查,下面任何一項成立就不算點擊(不按按鈕、不換顏色、不切圖層):
   ① 同時有兩個以上手指/手掌接觸點(手掌壓下去常常是好幾個點)② 按住超過 0.7 秒(手掌放著休息)③ 移動超過 15px
   ④ 觸碰期間觸控筆有在畫、或筆剛離開 1 秒內、或筆懸停在螢幕上方(Apple Pencil/繪圖板筆的懸停)⑤ 接觸面大(iPad 除外)。
   另外:筆懸停/剛離開 1 秒內的手指按下也直接不算(滑桿、拖色票不會被手掌拉動);畫布上兩指/三指輕點復原重做,筆剛用過 1 秒內或懸停中不算(手掌碰兩下不會誤復原)。 */
var PEN_NEAR = 1000;
function penHover(){ return !!(S.penHov && now() - S.penHov < 300); }
function penNear(){ return !!(palmy() || penHover() || (S.penAt && now() - S.penAt < PEN_NEAR)); }
function palmBind(){
  var ed = $('dsg-ed'), bad = {}, TP = {}, tpLast = null;   /* ★ v1.4.6 TP = 面板上每根手指的紀錄 */
  if(!ed || ed._palm) return; ed._palm = 1;
  function pen(e){ if(e.pointerType !== 'pen') return;
    if(e.type !== 'pointermove' || e.buttons || e.pressure > 0){ S.penX = e.clientX; S.penY = e.clientY; }   /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:記最後筆跡位置(防手掌 0.2~0.5 秒看距離) */
    if(e.type === 'pointerdown'){ S.penDown = true; S.penAt = now(); if(!S.penTold){ S.penTold = 1; toast(T({ c: '✏️ 偵測到觸控筆:用筆畫畫,手掌放在螢幕上不會亂畫;手指可以兩指縮放、兩指點一下復原、三指點一下重做', p: '✏️ 已啟用防手掌誤觸:觸控筆繪圖,手指僅供縮放與復原/重做手勢' })); } }
    else if(e.type === 'pointermove'){ if(e.buttons || e.pressure > 0) S.penAt = now(); else { S.penHov = now(); if(S.penDown){ S.penDown = false; } } }   /* ★ v1.4.2 懸停 = 筆已放開 */   /* ★ v1.4.6 記懸停時間 */
    else { S.penDown = false; S.penAt = now(); }
    for(var k in TP){ if(TP.hasOwnProperty(k)) TP[k].pen = 1; } }   /* ★ v1.4.6 手指按著的時候筆有動作 ⇒ 那一下手指不算點擊 */
  function big(e){ return !(window.MGPK && MGPK.isPad) && penRecent() && ((e.width || 0) >= 70 || (e.height || 0) >= 70); }   /* ★ v1.4.2 iPad 交給系統擋手掌,不用接觸面判斷 */
  function kill(e){ e.stopPropagation(); if(e.cancelable) e.preventDefault(); }
  /* ★ v1.4.1(2026-12-03・老師「PC 版無法用繪圖板的觸控筆點擊左右面板的功能」)— Windows 的繪圖板筆會順便送出觸控事件/觸控點擊,
     剛好又在「筆剛用過 0.6 秒」內 ⇒ 被當成手掌擋掉。筆尖位置的觸碰、我們補按的點擊(MGPK.penOwn)一律放行 */
  function own(x, y, e){ try{ return !!(window.MGPK && MGPK.penOwn && MGPK.penOwn(x, y, e)); }catch(_o){ return false; } }
  ed.addEventListener('pointerdown', function(e){ pen(e);
    /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:QuickShape 第二指吸附 — 形狀辨識好、筆/手指還按著時,另一指按畫面 ⇒ 吸成正圓/正方形/45° 直線;
       這一下不算手掌、不進捏合縮放(要在防手掌與 #dsg-mid 捏合之前攔下,不然捏合會把形狀取消) */
    if(S.ed && S.ed.qsOn && S.ed.qsOn(e.pointerId)){ S.ed.qsSnap(); kill(e); return; }
    if(e.pointerType === 'touch' && !own(e.clientX, e.clientY) && (palmy(e.clientX, e.clientY) || big(e) || (penRecent() && penNear() && pnl(e.target)))){ bad[e.pointerId] = 1; kill(e); } }, true);   /* ★ v1.4.6 筆懸停/剛離開 1 秒內,面板上的手指按下不算 */
  ed.addEventListener('pointermove', function(e){ pen(e); if(bad[e.pointerId]) kill(e); }, true);
  function up(e){ pen(e); if(bad[e.pointerId]){ delete bad[e.pointerId]; kill(e); } }
  ed.addEventListener('pointerup', up, true); ed.addEventListener('pointercancel', up, true);
  /* iOS:touchstart 擋掉才不會再合成 click(按鈕、色票、圖層列都不會被手掌按到) */
  ed.addEventListener('touchstart', function(e){ var i, t, r, rej = false;
    if(S.ed && S.ed.qsOn && S.ed.qsOn(-1)){ tpStart(e); return; }   /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:QuickShape 調整中,第二指交給上面的吸附,不當手掌擋 */
    for(i = 0; e.changedTouches && i < e.changedTouches.length && !rej; i++){ t = e.changedTouches[i];
      if(t.touchType === 'stylus' || own(t.clientX, t.clientY)) continue;   /* 觸控筆自己的觸碰不擋(筆點按鈕要有效) */
      r = Math.max(t.radiusX || t.webkitRadiusX || 0, t.radiusY || t.webkitRadiusY || 0);
      if(palmy(t.clientX, t.clientY) || (r >= 35 && penRecent() && !(window.MGPK && MGPK.isPad))) rej = true; }
    if(rej) kill(e); tpStart(e); }, { capture: true, passive: false });
  /* ★ v1.4.6 「乾淨點一下才算」:面板 = 編輯器裡畫布區以外(畫布區裡的顯示比例/旋轉列/浮動 ↶↷ 也算面板) */
  function pnl(t){ var mid = $('dsg-mid'); return !!(t && t.nodeType && (!mid || !mid.contains(t) || zsIn(t))); }
  function fingers(e){ var n = 0, i, t; for(i = 0; e.touches && i < e.touches.length; i++){ t = e.touches[i]; if(t.touchType !== 'stylus' && !own(t.clientX, t.clientY)) n++; } return n; }
  function tpStart(e){ var i, t, k, r, n; if(!penRecent()) return; n = fingers(e);
    for(i = 0; e.changedTouches && i < e.changedTouches.length; i++){ t = e.changedTouches[i];
      if(t.touchType === 'stylus' || own(t.clientX, t.clientY)) continue;
      r = Math.max(t.radiusX || t.webkitRadiusX || 0, t.radiusY || t.webkitRadiusY || 0);
      TP[t.identifier] = { x: t.clientX, y: t.clientY, t: now(), p: pnl(t.target), mv: 0, multi: n >= 2 ? 1 : 0, pen: penNear() ? 1 : 0, big: (r >= 35 && !(window.MGPK && MGPK.isPad)) ? 1 : 0 }; }
    if(n >= 2) for(k in TP){ if(TP.hasOwnProperty(k)) TP[k].multi = 1; } }
  ed.addEventListener('touchmove', function(e){ var i, t, d, k, n = fingers(e);
    for(i = 0; e.changedTouches && i < e.changedTouches.length; i++){ t = e.changedTouches[i]; d = TP[t.identifier]; if(d && Math.abs(t.clientX - d.x) + Math.abs(t.clientY - d.y) > 15) d.mv = 1; }
    if(n >= 2) for(k in TP){ if(TP.hasOwnProperty(k)) TP[k].multi = 1; } }, { capture: true, passive: true });
  function tpEnd(e){ var i, t, d, rej = false;
    for(i = 0; e.changedTouches && i < e.changedTouches.length; i++){ t = e.changedTouches[i]; d = TP[t.identifier]; if(!d) continue; delete TP[t.identifier];
      d.rej = !!(d.multi || d.mv || d.pen || d.big || now() - d.t > 700 || penNear());
      if(d.p){ tpLast = { x: t.clientX, y: t.clientY, at: now(), rej: d.rej }; if(d.rej) rej = true; } }
    if(rej && e.type === 'touchend' && e.cancelable) e.preventDefault(); }   /* iOS/Android:touchend 擋掉就不會合成 click */
  ed.addEventListener('click', function(e){ if(!e.isTrusted || e.pointerType === 'pen' || e.pointerType === 'mouse' || own(e.clientX, e.clientY, e)) return;   /* 觸控筆/滑鼠/繪圖板筆、補按的點擊一律放行 */
    if(palmy(e.clientX, e.clientY) && e.pointerType === 'touch'){ kill(e); return; }   /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:帶位置判斷 */
    var L = tpLast; if(L && L.rej && now() - L.at < 600 && (e.clientX == null || !(e.clientX || e.clientY) || Math.abs(e.clientX - L.x) + Math.abs(e.clientY - L.y) < 60)) kill(e); }, true);
  /* ★ v1.3.9 多視窗時筆的 pointerup 可能被系統吃掉 ⇒ S.penDown 卡在 true、整個編輯器的手指觸碰(含 ↶ 復原鈕)一直被擋。所有手指和筆都離開螢幕時解開 */
  ed.addEventListener('touchend', tpEnd, { capture: true, passive: false }); ed.addEventListener('touchcancel', tpEnd, { capture: true, passive: false });   /* ★ v1.4.6 */
  function allUp(e){ if(e.touches && e.touches.length) return; TP = {}; if(S.penDown){ S.penDown = false; S.penAt = now(); } }
  ed.addEventListener('touchend', allUp, { capture: true, passive: true }); ed.addEventListener('touchcancel', allUp, { capture: true, passive: true });
}
function zoomClampPan(sw, sh, cw, ch){ var E = S.ed, mx = Math.max(0, (sw + cw) / 2 - Math.min(sw, cw) * 0.3), my = Math.max(0, (sh + ch) / 2 - Math.min(sh, ch) * 0.3);   /* 畫布至少留三成在畫面裡,不會挪到找不到 */
  E.panX = clamp(E.panX || 0, -mx, mx); E.panY = clamp(E.panY || 0, -my, my); }
/* ★ v1.3.2 🔍 畫布顯示比例長條(#dsg-zs):對數刻度 0~1000 ⇒ ZMIN~ZMAX(60%~1000%),中間附近 100% 有磁吸;
   拉動 = 以畫布區中心放大縮小(跟兩指捏合/滾輪同一套 E.z),捏合/滾輪/↺ 也會讓長條跟著動。
   長條在 #dsg-mid 裡:#dsg-mid 的手指捏合/挪畫布/防手掌監聽一律跳過長條(zsIn),觸控筆拖拉由 MGPK.penRange 接手。 */
function zsVal(z){ return Math.round(1000 * Math.log(clamp(z, ZMIN, ZMAX) / ZMIN) / Math.log(ZMAX / ZMIN)); }
function zsZ(v){ var z = ZMIN * Math.pow(ZMAX / ZMIN, clamp(+v || 0, 0, 1000) / 1000); if(Math.abs(z - 1) < 0.04) z = 1; return z; }
function zsIn(t){ while(t && t.nodeType === 1){ if(t.id === 'dsg-zs' || t.id === 'dsg-rs' || t.id === 'dsg-wur') return true; t = t.parentNode; } return false; }   /* ★ v1.3.9 多視窗 ↶↷ 浮動鈕 #dsg-wur 也自己處理 */   /* ★ v1.3.8 旋轉列 #dsg-rs 也自己處理 */
/* ★ v1.3.8 🔄 旋轉畫布列(#dsg-rs,顯示比例長條下方):逆/順 45°、90°、180°、輸入角度、0° 復原;兩指轉動、Shift+滾輪也能轉 */
function vwNorm(d){ d = ((Math.round(d) % 360) + 360) % 360; return d > 180 ? d - 360 : d; }
function rotPaint(){ var E = S.ed, ri = $('dsg-ra'), b = $('dsg-rs'); if(!E) return; if(ri && document.activeElement !== ri) ri.value = E.rot || 0; if(b) b.className = 'dsg-zs dsg-rs' + (E.rot ? ' on' : ''); }
function vwRotTo(d1){ var E = S.ed, mid = $('dsg-mid'), cx, cy, p, from, dd, t0 = now(); if(!E || !mid) return;
  cx = mid.clientWidth / 2; cy = mid.clientHeight / 2; p = vwToWork(cx, cy); from = E.rot || 0; dd = vwNorm(d1 - from); if(dd === -180 && d1 - from > 0) dd = 180;
  if(S.rotAnim) cancelAnimationFrame(S.rotAnim);
  function step(){ if(S.ed !== E) return; var k = Math.min(1, (now() - t0) / 220), ez = 1 - Math.pow(1 - k, 3);
    E.rot = k < 1 ? from + dd * ez : vwNorm(from + dd); if(k >= 1 && !E.rot) E.rot = 0; vwPin(p, cx, cy, E.z || 1); rotPaint();
    if(k < 1) S.rotAnim = requestAnimationFrame(step); else S.rotAnim = 0; }
  step(); }
function rotInGo(){ var ri = $('dsg-ra'), d; if(!ri || !S.ed) return; d = parseFloat(String(ri.value).replace(/[^\d.\-]/g, '')); if(!isFinite(d)){ rotPaint(); return; }
  try{ ri.blur(); }catch(x){} d = vwNorm(clamp(d, -360, 360)); if(d !== (S.ed.rot || 0)) vwRotTo(d); }
function rotBind(){ var ri = $('dsg-ra'); if(!ri) return;
  ri.addEventListener('keydown', function(e){ e.stopPropagation(); if(e.key === 'Enter' || e.keyCode === 13){ e.preventDefault(); rotInGo(); } });
  ri.addEventListener('change', rotInGo); rotPaint(); }
function zsPaint(){ var E = S.ed, r = $('dsg-zr'), v = $('dsg-zv'), z; if(!E) return; z = E.z || 1;
  if(r && !r._drag) r.value = zsVal(z); if(v) v.textContent = Math.round(z * 100) + '%'; }
function zsBind(){ var r = $('dsg-zr'), box = $('dsg-zs'), mid = $('dsg-mid');
  if(!r || !box || !mid) return;
  function go(){ var E = S.ed; if(!E) return; zoomAt(zsZ(r.value), mid.clientWidth / 2, mid.clientHeight / 2); }
  r.oninput = function(){ r._drag = 1; go(); };
  r.onchange = function(){ r._drag = 0; go(); zsPaint(); };
  r.addEventListener('pointerup', function(){ r._drag = 0; zsPaint(); });
  box.addEventListener('wheel', function(e){ e.stopPropagation(); if(e.cancelable) e.preventDefault(); var E = S.ed; if(!E) return; zoomAt((E.z || 1) * Math.exp(-clamp(e.deltaY, -120, 120) * 0.0022), mid.clientWidth / 2, mid.clientHeight / 2); }, { passive: false });
  zsPaint(); }
function zoomBadge(){ zsPaint(); var b = $('dsg-zb'), E = S.ed; if(!b || !E) return; var z = E.z || 1, on = Math.abs(z - 1) > 0.01 || Math.abs(E.panX || 0) > 1 || Math.abs(E.panY || 0) > 1;
  b.style.display = 'none'; on = false;   /* ★ v1.3.2 左上角的舊比例鈕改由右上角「顯示比例」長條取代(長條上有 % 與 ↺) */ if(on) b.innerHTML = '🔍 ' + Math.round(z * 100) + '% <span class="lb">↺</span>'; }
function zoomSet(z, px, py){ var E = S.ed; if(!E) return; E.z = clamp(z, ZMIN, ZMAX); E.panX = px; E.panY = py; fitStage(); }
/* 以畫面上 (cx,cy)(相對 #dsg-mid)為中心,把倍率改成 z1:那一點下面的作品座標保持不動 */
function zoomAt(z1, cx, cy){ var E = S.ed, mid = $('dsg-mid'); if(!E || !mid) return; z1 = clamp(z1, ZMIN, ZMAX);
  if(E.rot){ vwPin(vwToWork(cx, cy), cx, cy, z1); return; }   /* ★ v1.3.8 旋轉中:手指/游標下那一點不跑 */
  var k1 = E.k0 * z1, sx = (cx - E.ox) / E.k, sy = (cy - E.oy) / E.k;
  if(E.flip){ sx = (E.ox + E.d.W * E.k - cx) / E.k; E.z = z1; E.panX = cx - E.d.W * k1 + sx * k1 - (mid.clientWidth - E.d.W * k1) / 2; E.panY = cy - sy * k1 - (mid.clientHeight - E.d.H * k1) / 2; fitStage(); return; }   /* ★ v1.2.0 翻轉檢視時,手指下面那一點一樣不跑掉 */
  E.z = z1; E.panX = cx - sx * k1 - (mid.clientWidth - E.d.W * k1) / 2; E.panY = cy - sy * k1 - (mid.clientHeight - E.d.H * k1) / 2; fitStage(); }
function zoomBind(){
  var E = S.ed, mid = $('dsg-mid'), T0 = {}, pin = null, hold = false, raf = 0, pan = null, tap = null;
  if(!mid) return;
  palmBind();
  /* ★ v1.3.8(2026-12-02 11:35・老師「新增防止手掌壓到左右側面板」)— 共用 MGPK.palmGuard 加強:手指在畫(不只觸控筆)時、剛放開 0.5 秒內,
     左右面板/上方工具列的手指觸碰一律不算;先壓在面板上的手掌,畫布開始畫之後放開也不會按到按鈕;接觸面 ≥ 22px 半徑當手掌 */
  if(window.MGPK && MGPK.palmGuard) MGPK.palmGuard({ root: $('dsg-ed'), inArea: function(el){ return !!(el && mid.contains(el)); } });
  /* ★ v1.5.31(2026-12-23・老師「美術設計師創作時的橡皮擦有時會失效,要離開回作品區再重新開啟作品才恢復正常」)手掌/幽靈手指(比照創藝工坊 2026-12-15 的修法):
     根因:畫或擦的時候手掌/手腕碰到螢幕,或 iPad 漏送某根手指的「放開」(幽靈手指),都被算成一根手指留在 T0 ⇒ 之後每一下單指都被當成「兩指縮放」,
     畫筆、橡皮擦都沒反應(只會移動畫布);T0 只有重開作品才會清掉。
     改法:① 兩指縮放要兩根手指差不多同時按下(0.4 秒內);先按的那一指正在畫 ⇒ 新來的當手掌不理;先按的那一指按了超過 0.4 秒又沒在動 ⇒ 它當手掌,用新的這一指畫/擦。
          ② 被當成手掌的觸碰不算手指數(cnt/two 都跳過)。③ 每次觸控事件用系統回報的實際手指數(touches)核對,多出來的(漏送放開)清掉(tSync)。 */
  function cnt(){ var n = 0, k; for(k in T0){ if(T0.hasOwnProperty(k) && !T0[k].palm) n++; } return n; }
  function two(){ var a = [], k; for(k in T0){ if(T0.hasOwnProperty(k) && !T0[k].palm) a.push(T0[k]); } return a.slice(0, 2); }
  function tSync(te){ var n = te.touches ? te.touches.length : 0, ids = [], k, i; for(k in T0){ if(T0.hasOwnProperty(k)) ids.push(k); } if(ids.length <= n) return;
    ids.sort(function(a, b){ return (T0[b].t || 0) - (T0[a].t || 0); });
    for(i = n; i < ids.length; i++){ delete T0[ids[i]]; try{ if(E.gDrop) E.gDrop(ids[i]); }catch(xs){} }
    if(pin && cnt() < 2) pin = null; if(!cnt()) hold = false; }
  function rel(e){ var rc = mid.getBoundingClientRect(), z = vzOf(mid); return { x: (e.clientX - rc.left) / z, y: (e.clientY - rc.top) / z }; }   /* ★ v1.1.1 換回 #dsg-mid 的 CSS 像素(PC zoom) */
  function startPinch(){ var a = two(), dx = a[1].x - a[0].x, dy = a[1].y - a[0].y;
    try{ if(E.gCancel) E.gCancel(); }catch(x1){} try{ if(E.pzCancel) E.pzCancel(); }catch(x2){}
    pin = { d0: Math.max(20, Math.sqrt(dx * dx + dy * dy)), z0: E.z || 1, mx: (a[0].x + a[1].x) / 2, my: (a[0].y + a[1].y) / 2, k0: E.k, ox: E.ox, oy: E.oy };
    pin.p0 = vwToWork(pin.mx, pin.my); pin.a0 = Math.atan2(dy, dx); pin.r0 = E.rot || 0; pin.rotOn = false; hold = true; }   /* ★ v1.3.8 兩指轉動 = 旋轉畫布 */
  function movePinch(){ if(!pin) return; if(raf) return;
    raf = (window.requestAnimationFrame || function(f){ return setTimeout(f, 16); })(function(){ raf = 0; if(!pin || cnt() < 2) return;
      var a = two(), dx = a[1].x - a[0].x, dy = a[1].y - a[0].y, d = Math.max(20, Math.sqrt(dx * dx + dy * dy)), z1 = clamp(pin.z0 * d / pin.d0, ZMIN, ZMAX), mx = (a[0].x + a[1].x) / 2, my = (a[0].y + a[1].y) / 2, k1 = E.k0 * z1,
        sx = (pin.mx - pin.ox) / pin.k0, sy = (pin.my - pin.oy) / pin.k0;   /* 捏合開始時兩指中間那一點的作品座標 ⇒ 永遠跟著兩指中間走 */
      /* ★ v1.3.8 兩指轉超過 12° 才開始旋轉(只縮放時不會不小心轉歪);接近 0/90/180/270° 時吸正 */
      var tw = (Math.atan2(dy, dx) - pin.a0) * 180 / Math.PI; tw = ((tw + 540) % 360) - 180;
      if(!pin.rotOn && Math.abs(tw) > 12){ pin.rotOn = true; pin.tw0 = tw > 0 ? 12 : -12; }
      if(pin.rotOn || E.rot){ if(pin.rotOn){ var rr = vwNorm(pin.r0 + tw - pin.tw0), sn = Math.round(rr / 90) * 90; E.rot = Math.abs(rr - sn) < 5 ? vwNorm(sn) : Math.round(rr); rotPaint(); } vwPin(pin.p0, mx, my, z1); return; }
      if(E.flip){ sx = (pin.ox + E.d.W * pin.k0 - pin.mx) / pin.k0; E.z = z1; E.panX = mx - E.d.W * k1 + sx * k1 - (mid.clientWidth - E.d.W * k1) / 2; E.panY = my - sy * k1 - (mid.clientHeight - E.d.H * k1) / 2; fitStage(); return; }   /* ★ v1.2.0 翻轉檢視 */
      E.z = z1; E.panX = mx - sx * k1 - (mid.clientWidth - E.d.W * k1) / 2; E.panY = my - sy * k1 - (mid.clientHeight - E.d.H * k1) / 2; fitStage(); }); }
  function block(e){ e.stopPropagation(); if(e.cancelable) e.preventDefault(); }
  function endPan(){
    if(!pan) return;
    var id = pan.id; pan = null; S.panning = false; handSet();
    try{ if(mid.hasPointerCapture(id)) mid.releasePointerCapture(id); }catch(_){}
  }
  // 放開事件可能送到畫布外，或因切換視窗消失。只清理當前編輯器的拖曳。
  E.endViewInput = function(e){
    if(!e || (pan && pan.id === e.pointerId && (e.type === 'pointermove' || !mid.contains(e.target)))) endPan();
    if(E.pzFinish) E.pzFinish(e);
    if(!e){ T0 = {}; pin = tap = null; hold = false; }
  };
  mid.addEventListener('lostpointercapture', function(e){
    if(e.target === mid && pan && pan.id === e.pointerId) endPan();
  });
  mid.addEventListener('pointerdown', function(e){
    if(e.pointerType !== 'touch' && e.isPrimary !== false){
      if(E.tab === 'pose') E.endViewInput();
      else if(pan) endPan();
    }
    if(zsIn(e.target)) return;   /* ★ v1.3.2 顯示比例長條自己處理 */
    if(E.qsOn && E.qsOn(e.pointerId)){ E.qsSnap(); block(e); return; }   /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:QuickShape 第二指 = 吸附,不進捏合(保險;通常已在 palmBind 攔下) */
    if(pan ||(e.pointerType !== 'touch' && (e.button === 1 || S.spaceDown))){   /* PC:中鍵或按住空白鍵拖曳 = 挪畫布 */
      if(!pan){ pan = { id: e.pointerId, x: e.clientX, y: e.clientY, px: E.panX || 0, py: E.panY || 0 }; try{ mid.setPointerCapture(e.pointerId); }catch(x){} S.panning = true; handSet(); }   /* ★ v1.1.2 握拳游標 */
      block(e); return; }
    if(e.pointerType !== 'touch') return;
    var me = T0[e.pointerId] = rel(e), ot = [], k0, o0, mv0, old0, i0, stale0; me.id = e.pointerId; me.sx = me.x; me.sy = me.y; me.t = me.lm = now();
    for(k0 in T0){ if(T0.hasOwnProperty(k0) && T0[k0] !== me && !T0[k0].palm) ot.push(T0[k0]); }
    if(pin && ot.length){ stale0 = true; for(i0 = 0; i0 < ot.length; i0++){ if(now() - (ot[i0].lm || 0) < 1500) stale0 = false; } if(stale0){ for(i0 = 0; i0 < ot.length; i0++) ot[i0].palm = 1; pin = null; hold = false; tap = null; ot = []; } }   /* 縮放到一半兩指都沒放開紀錄、1.5 秒沒動 ⇒ 當成已經離開 */
    if(!pin && ot.length === 1){ o0 = ot[0]; mv0 = Math.abs(o0.x - o0.sx) + Math.abs(o0.y - o0.sy); old0 = now() - (o0.t || 0) > 400;
      if(old0 ? (mv0 >= 8 && now() - (o0.lm || 0) < 500) : mv0 >= 24){ me.palm = 1; block(e); return; }   /* 先按的那一指正在畫 ⇒ 這一下是手掌 */
      if(old0){ o0.palm = 1; hold = false; tap = null; try{ if(E.gDrop) E.gDrop(o0.id); }catch(xg){} } }   /* 先按的那一指是靠著的手掌/幽靈手指 ⇒ 用新的這一指 */
    /* ★ v1.1.4 兩指/三指輕點:記第一根手指放下的時間、最多幾根手指、有沒有移動 */
    if(cnt() === 1) tap = { t: now(), n: 1, mv: false, st: {}, z: E.z || 1, px: E.panX || 0, py: E.panY || 0, r: E.rot || 0 };
    if(tap){ tap.n = Math.max(tap.n, cnt()); tap.st[e.pointerId] = { x: me.x, y: me.y }; }
    /* ★ v1.1.4 防手掌:最近 3 分鐘用過觸控筆 ⇒ 單根手指不畫(筆負責畫,手指只負責兩指縮放/兩指三指輕點) */
    if(cnt() === 1 && penRecent() && !E.eyed){ hold = true; if(tap) tap.pb = 1; block(e); return; }   /* ★ v1.2.6 吸管開著時手指點一下可以吸色 */
    if(cnt() >= 2){ block(e); if(!pin) startPinch(); else { var a = two(); pin.d0 = Math.max(20, Math.sqrt((a[1].x - a[0].x) * (a[1].x - a[0].x) + (a[1].y - a[0].y) * (a[1].y - a[0].y))); pin.z0 = E.z; pin.mx = (a[0].x + a[1].x) / 2; pin.my = (a[0].y + a[1].y) / 2; pin.k0 = E.k; pin.ox = E.ox; pin.oy = E.oy; pin.p0 = vwToWork(pin.mx, pin.my); pin.a0 = Math.atan2(a[1].y - a[0].y, a[1].x - a[0].x); pin.r0 = E.rot || 0; pin.rotOn = false; } return; }
    if(hold) block(e);   /* 捏合後還有手指沒離開:不開始畫 */
  }, true);
  mid.addEventListener('pointermove', function(e){
    if(pan && e.pointerId === pan.id){ var pz = vzOf(mid); E.panX = pan.px + (e.clientX - pan.x) / pz; E.panY = pan.py + (e.clientY - pan.y) / pz; fitStage(); block(e); return; }   /* ★ v1.1.1 挪畫布跟著滑鼠一樣多 */
    if(e.pointerType !== 'touch' || !T0[e.pointerId]) return;
    var tm = T0[e.pointerId], tr = rel(e); if(Math.abs(tr.x - tm.x) + Math.abs(tr.y - tm.y) > 1.5) tm.lm = now(); tm.x = tr.x; tm.y = tr.y;
    if(tm.palm) return;   /* ★ v1.5.31 手掌不參與縮放、輕點判斷 */
    if(tap && tap.st[e.pointerId]){ var s0 = tap.st[e.pointerId], p1 = T0[e.pointerId]; if(Math.abs(p1.x - s0.x) + Math.abs(p1.y - s0.y) > 16) tap.mv = true; }
    if(pin){ block(e); movePinch(); }
  }, true);
  function up(e){
    if(pan && e.pointerId === pan.id){ endPan(); block(e); return; }
    if(e.pointerType !== 'touch') return;
    var had = !!T0[e.pointerId], wasPalm = had && !!T0[e.pointerId].palm; delete T0[e.pointerId];
    if(wasPalm){ block(e); if(pin && cnt() < 2) pin = null; if(hold && !cnt()) hold = false; return; }   /* ★ v1.5.31 */
    if(pin && cnt() < 2){ pin = null; }
    if(hold){ if(had) block(e); if(!cnt()) hold = false; }
    /* ★ v1.1.4(2026-11-18・老師「兩指輕點一下螢幕可以『復原』、三指輕點一下『退回復原』」)全部手指離開時判斷:
       沒有移動、0.35 秒內 ⇒ 兩指 = 復原、三指以上 = 重做;捏合時手指抖動造成的一點縮放還原回去 */
    /* ★ v1.3.9(2026-12-02 11:51・老師「iPad 使用多視窗功能時,會失去復原的快捷功能」)多視窗時系統常把多指觸碰改送 pointercancel ⇒ 取消也照算(沒移動、0.35 秒內) */
    if(!cnt() && tap){ var tp = tap; tap = null;
      if(!tp.mv && tp.n >= 2 && now() - tp.t < 350) tapFire(tp.n, tp, tp.t);
      /* ★ v1.5.31(2026-12-23・老師「美術設計師創作時的橡皮擦有時會失效,要離開回作品區再重新開啟作品才恢復正常」)剛用過觸控筆的 3 分鐘內,單根手指不能畫/擦(防手掌)原本完全沒說明 ⇒ 手指真的拖了一筆(筆不在旁邊)就提示一次,20 秒最多一次 */
      else if(tp.pb && tp.mv && tp.n === 1 && S.ed === E && !penNear() && now() - (S.pbTold || 0) > 20000){ S.pbTold = now(); toast(T({ c: '✏️ 剛剛用過觸控筆:3 分鐘內手指不能畫、也不能擦(防止手掌亂畫)。請用筆畫/擦;手指可以兩指縮放、兩指點一下復原', p: '✏️ 使用觸控筆後 3 分鐘內,單指不會繪製或擦除(防手掌);請使用觸控筆' })); }
      }
  }
  function tapFire(n, tp, t0){
    if(S.ed !== E) return;
    if(penHover() || (S.penAt && S.penAt > (t0 || now()) - PEN_NEAR) || (S.penDown && now() - S.penAt < 4000)){ pin = null; hold = false; T0 = {}; return; }   /* ★ v1.4.6 筆剛用過 1 秒內/懸停中/正按著:手掌碰到畫布不算兩指復原 */
    if(window.MGPK && MGPK.tapOnce && !MGPK.tapOnce(t0)) return;   /* ★ v1.3.9 pointer 與 touch 兩條路同一次只做一次 */
    pin = null; hold = false; T0 = {};
    if(tp){ if((E.rot || 0) !== tp.r){ E.rot = tp.r; rotPaint(); }   /* ★ v1.3.8 */
      if(Math.abs((E.z || 1) - tp.z) > 0.001 || (E.panX || 0) !== tp.px || (E.panY || 0) !== tp.py) zoomSet(tp.z, tp.px, tp.py); else fitStage(); }
    if(n >= 4){ uiHide(); return; }   /* ★ v1.5.17 四指輕點 = 隱藏/顯示介面 */
    if(pzEditing()) pzCmd(n >= 3 ? 'redo' : 'undo'); else if(n >= 3) redo(); else undo();
    toast(n >= 3 ? '↷ 重做(三指輕點)' : '↶ 復原(兩指輕點)');
  }
  /* ★ v1.3.9 備用判斷:原生 touch 事件數手指(pointer 事件被系統吃掉/取消時也抓得到) */
  if(window.MGPK && MGPK.multiTap) MGPK.multiTap({ el: mid, skip: zsIn,
    begin: function(){ return { z: E.z || 1, px: E.panX || 0, py: E.panY || 0, r: E.rot || 0 }; },
    fire: function(n, st, t0){ tapFire(n, st, t0); } });
  mid.addEventListener('pointerup', up, true); mid.addEventListener('pointercancel', up, true);
  /* ★ v1.5.32(2026-12-23・老師「美術設計師畫圖時,偶爾發生筆觸接觸點和線條出現點有位移」)畫布區(#dsg-mid)大小一變(收/開面板、隱藏介面、切分頁、分割畫面、鍵盤)就重新排版,不等 30 毫秒也不靠視窗 resize;畫布區不該被捲動,被瀏覽器捲了就捲回 0;
     平板瀏覽器層級的縮放/網址列收合(visualViewport)也重新對一次。正在畫的那一筆不受影響(筆的位置本來就是每一點當場量) */
  try{ var mSz = mid.clientWidth + 'x' + mid.clientHeight, mRaf = 0;
    var mFit = function(){ if(mRaf) return; mRaf = requestAnimationFrame(function(){ mRaf = 0; if(S.ed !== E || !mid.parentNode) return; var z2 = mid.clientWidth + 'x' + mid.clientHeight; if(z2 === mSz) return; mSz = z2; try{ fitStage(); }catch(xf){} }); };
    if(window.ResizeObserver){ E.midRO = new ResizeObserver(mFit); E.midRO.observe(mid); }
    mid.addEventListener('scroll', function(){ if(mid.scrollTop || mid.scrollLeft){ mid.scrollTop = 0; mid.scrollLeft = 0; } });
    if(window.visualViewport && !S.vvOn){ S.vvOn = 1; var vvFit = function(){ if(S.ed){ try{ fitStage(); }catch(xv){} } }; window.visualViewport.addEventListener('resize', vvFit); window.visualViewport.addEventListener('scroll', vvFit); }
  }catch(xm){}
  try{ mid.addEventListener('touchstart', tSync, { capture: true, passive: true }); mid.addEventListener('touchend', tSync, { capture: true, passive: true }); mid.addEventListener('touchcancel', tSync, { capture: true, passive: true }); }catch(xt){}   /* ★ v1.5.31 清掉漏送放開的幽靈手指 */
  mid.addEventListener('wheel', function(e){ if(e.cancelable) e.preventDefault();
    if(e.shiftKey && !e.ctrlKey){ var wd = e.deltaY || e.deltaX; if(wd){ var cp = rel(e), wp = vwToWork(cp.x, cp.y); E.rot = vwNorm((E.rot || 0) + (wd > 0 ? 15 : -15)); vwPin(wp, cp.x, cp.y, E.z || 1); rotPaint(); } return; }   /* ★ v1.3.8 Shift+滾輪 = 旋轉 15° */
    var p = rel(e), f = Math.exp(-clamp(e.deltaY, -120, 120) * (e.ctrlKey ? 0.012 : 0.0022)); zoomAt((E.z || 1) * f, p.x, p.y); }, { passive: false });
  mid.addEventListener('gesturestart', function(e){ if(e.cancelable) e.preventDefault(); });   /* iOS Safari:不讓整頁跟著縮放 */
  mid.addEventListener('gesturechange', function(e){ if(e.cancelable) e.preventDefault(); });
  if(!S.spaceBound){ S.spaceBound = 1;
    document.addEventListener('keydown', dsgKey); document.addEventListener('keyup', dsgKey);
    function finishView(e){
      if(S.ed && S.ed.endViewInput) S.ed.endViewInput(e);
    }
    function releaseView(){
      S.spaceDown = S.panning = false; handSet(); finishView();
    }
    window.addEventListener('blur', releaseView);
    document.addEventListener('visibilitychange', function(){ if(document.hidden) releaseView(); });
    window.addEventListener('pointerup', finishView, true);
    window.addEventListener('pointercancel', finishView, true);
    window.addEventListener('pointermove', function(e){
      if(e.pointerType !== 'touch' && e.buttons === 0 && !(e.pressure > 0)) finishView(e);
    }, true);
  }
}
/* ★ v1.1.2(2026-11-11 20:50・老師「新增 PC 版快捷鍵 CTRL+Z 復原;空白鍵可把游標切換成手掌圖案用來拖曳移動畫布的顯示位置」)
   · Ctrl+Z(Mac ⌘Z)= 復原、Ctrl+Shift+Z / Ctrl+Y = 重做;🦴 動作骨架分頁擺姿勢時改成骨架自己的復原/重做(同 ③ 的 ↶ ↷)。打字框、視窗開著時不攔。
   · 按住空白鍵:畫布區游標變 ✋ 手掌(grab),按下拖曳變握拳(grabbing)= 挪畫布,放開空白鍵恢復原本的筆/十字游標。
   · 一律認實體鍵位 e.code(Space/KeyZ/KeyY):注音輸入法開著時 e.key 會變成 Process、keyCode 229(荒島 v1.422.0 踩過)。
   · keyup 也 preventDefault:不然最後點過的按鈕(例如「甄選投稿」)放開空白鍵時會被瀏覽器當成按一下。 */
function handSet(){ var h = document.documentElement; if(!h || !h.classList) return; h.classList.toggle('dsg-hand', !!(S.spaceDown && S.ed)); h.classList.toggle('dsg-grabbing', !!(S.ed && S.panning)); }
function dsgKey(e){
  var tg = (e.target && e.target.tagName) || '', typing = (/^(INPUT|TEXTAREA|SELECT)$/.test(tg) && e.target.type !== 'range') || !!(e.target && e.target.isContentEditable),
    sp = e.code === 'Space' || e.keyCode === 32 || e.key === ' ', ctrl, kz, ky, re;
  if(e.type === 'keyup'){ if(sp && S.spaceDown){ S.spaceDown = false; handSet(); if(e.cancelable) e.preventDefault(); } return; }
  if((e.key === 'Escape' || e.code === 'Escape') && S.ed && S.ed.lmenu && !$('dsg-modal')){ S.ed.lmenu = ''; lyPanel(); if(e.cancelable) e.preventDefault(); try{ if(document.activeElement && document.activeElement.blur) document.activeElement.blur(); }catch(x){} return; }   /* ★ v1.1.2(老師 21:12「圖層 ⋯ 選單按 Esc 要會關」)焦點在 ⋯ 裡的勾選框/滑桿也要關 */
  if(!S.ed || !$('dsg-ed') || typing || $('dsg-modal')) return;
  if(sp && !e.ctrlKey && !e.metaKey && !e.altKey){ if(!S.spaceDown){ S.spaceDown = true; handSet(); } if(e.cancelable) e.preventDefault(); return; }
  ctrl = e.ctrlKey || e.metaKey;
  if(!e.altKey && dsgKey2(e, ctrl)){ if(e.cancelable) e.preventDefault(); return; }   /* ★ v1.1.4 其他常用快捷鍵 */
  if(!ctrl || e.altKey) return;
  kz =e.code === 'KeyZ' || e.key === 'z' || e.key === 'Z'; ky = e.code === 'KeyY' || e.key === 'y' || e.key === 'Y';
  if(!kz && !ky) return;
  e.preventDefault(); if(e.repeat && S.keyAt && now() - S.keyAt < 120) return; S.keyAt = now();
  re = ky || e.shiftKey;
  if(pzEditing()) pzCmd(re ? 'redo' : 'undo'); else if(re) redo(); else undo();
}
/* ★ v1.1.4(2026-11-18・老師「檢查還有哪些常用快捷鍵沒有做好」)— 比照創藝工坊畫布補齊(一律認實體鍵位 e.code,注音輸入法開著也有效):
   Ctrl+S 存檔、Ctrl+0 回原本大小、Ctrl + / Ctrl −(或沒按 Ctrl 的 + −)放大縮小、
   B 筆刷(回上一支筆)、E 橡皮擦、G 油漆桶、L 剪刀、T 變形(Enter 完成、Esc 取消)、[ ] 筆刷粗細、
   Delete / Backspace 刪除選取的物件、Esc 取消選取、? 快捷鍵說明。回傳 true = 已處理。 */
function dsgKey2(e, ctrl){
  var E = S.ed, c = e.code || '', k = e.key || '', mid = $('dsg-mid'), cx, cy, bt;
  if(!E) return false;
  if(ctrl){
    if(c === 'KeyS'){ barCmd('save'); return true; }
    if(c === 'Digit0' || c === 'Numpad0'){ barCmd('zreset'); return true; }
    if(c === 'Equal' || c === 'NumpadAdd' || c === 'Minus' || c === 'NumpadSubtract'){ if(!mid) return true; cx = mid.clientWidth / 2; cy = mid.clientHeight / 2; zoomAt((E.z || 1) * (c === 'Equal' || c === 'NumpadAdd' ? 1.2 : 1 / 1.2), cx, cy); return true; }
    return false;
  }
  if(E.float){ if(k === 'Enter'){ flCommit(); return true; } if(k === 'Escape' || c === 'Escape'){ flCancel(); return true; } return false; }
  if(E.adj){ if(k === 'Enter'){ adjEnd(true); return true; } if(k === 'Escape' || c === 'Escape'){ adjEnd(false); return true; } return false; }   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)🎛 調整:Enter 套用、Esc 取消 */
  if(k === '?' || (c === 'Slash' && e.shiftKey)){ keysHelp(); return true; }
  if(c === 'Equal' || c === 'NumpadAdd' || c === 'Minus' || c === 'NumpadSubtract'){ if(!mid) return true; zoomAt((E.z || 1) * (c === 'Equal' || c === 'NumpadAdd' ? 1.2 : 1 / 1.2), mid.clientWidth / 2, mid.clientHeight / 2); return true; }
  if((c === 'Delete' || c === 'Backspace') && E.sel >= 0 && E.d.items[E.sel] && !locked()){ beginOp(); E.d.items.splice(E.sel, 1); E.sel = -1; endOp(false); layersPaint(); propPaint(); selPaint(); toast('🗑 刪掉選取的物件(Ctrl+Z 可以復原)'); return true; }
  if((k === 'Escape' || c === 'Escape') && E.eyed){ eyeOff(); return true; }   /* ★ v1.2.6 Esc 關吸管 */
  if((k === 'Escape' || c === 'Escape') && E.sel >= 0){ E.sel = -1; propPaint(); selPaint(); return true; }
  if((k === 'Escape' || c === 'Escape') && E.psel){ pselSet(null); return true; }   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)⬚ Esc 取消選取、Delete 刪除選取裡面 */
  if((c === 'Delete' || c === 'Backspace') && E.psel && !locked() && E.tab === 'paint'){ pselAct('del'); return true; }
  if(c === 'KeyI' && !locked()){ eyeToggle(); return true; }   /* ★ v1.2.6 I = 吸管(Photoshop/Procreate 慣例) */
  if(locked() || E.tab !== 'paint') return false;
  if(c === 'BracketLeft' || c === 'BracketRight'){ var w = E.brush.w | 0, st = Math.max(1, Math.round(w * 0.15)); E.brush.w = clamp(w + (c === 'BracketRight' ? st : -st), 2, 90);   /* ★ v1.3.2 畫布 ×1.5 ⇒ 粗細上限 60→90 */ var sl = $('dsg-bw'), sv = $('dsg-bwv'); if(sl) sl.value = E.brush.w; if(sv) sv.textContent = E.brush.w; if(vdOn()) vdSync(); toast('📏 粗細 ' + E.brush.w); return true; }
  if(E.pm !== 'free') return false;
  bt = c === 'KeyB' ? (E.lastBr && BRUSH[E.lastBr] ? E.lastBr : 'mround') : c === 'KeyE' ? 'eraser' : c === 'KeyG' ? 'bucket' : c === 'KeyL' ? 'lasso' : '';
  if(c === 'KeyT'){ xformStart(); return true; }
  if(c === 'KeyV'){ moveStart(); return true; }   /* ★ v1.4.1 ✋ 移動 */
  if(!bt) return false;
  E.brush.t = bt; if(BRUSH[bt]){ E.lastBr = bt; lsSet('dsg_br', bt); } E.brush.er = bt === 'eraser'; if(bt !== 'bucket') tolClose(); libPaint();
  return true;
}
function keysHelp(){
  modal('<h3>⌨ 電腦快捷鍵</h3><p>✏️ 自由手繪:B 筆刷・E 橡皮擦・G 油漆桶・L 剪刀・V 移動・T 變形(Enter 確認、Esc 取消)・[ ] 粗細</p>' +
    '<p>↶ Ctrl+Z 復原・Ctrl+Shift+Z / Ctrl+Y 重做・Ctrl+S 存檔</p><p>🔍 滾輪 / Ctrl + / Ctrl − 放大縮小・Ctrl+0 回原本大小・按住空白鍵拖曳 挪畫布</p>' +
    '<p>🔷 選到物件時:Delete 刪除・Esc 取消選取</p><p>⬚ 有選取範圍時:Delete 刪除選取裡面・Esc 取消選取;🎛 調整時 Enter 套用、Esc 取消;滑鼠右鍵 = 吸管/復原/重做/置中/選取選單</p><p>📱 平板:兩指捏合縮放・<b>兩指點一下 復原・三指點一下 重做・四指點一下 隱藏/顯示介面</b>;用觸控筆畫畫時,手掌放在螢幕上不會亂畫或亂按</p>');
}
/* 一次操作完成:記復原、計次數、存本機 */
function snapNow(){ var E = S.ed, p = {}, k; for(k in E.pls){ if(E.pls.hasOwnProperty(k)) p[k] = E.pls[k]; } return { d: JSON.stringify(E.d), p: p, g: ovSnap() }; }   /* ★ v1.1.0 各圖層 PNG 字串(同一份字串共用,不多佔記憶體);★ v1.2.4 + 重疊格(復原時一起退回) */
/* ══ ★ v1.2.4(2026-11-25・老師「步數計算,在同一條線或色塊上用相同的筆刷或色彩重疊,只算一步」)══
   每個手繪圖層有一張 8px 一格的「重疊格」(504×720 ⇒ 63×90 格),記每格最後是哪種筆刷(b)、什麼顏色(c)畫的。
   收筆時看這一筆蓋到的格子:有 70% 以上落在「同一種筆刷 或 同一個顏色」已經畫過的格子上 ⇒ 算描同一條線/塗同一塊 ⇒ 不加步數(照樣可復原、照樣存)。
   橡皮擦擦過的格子清空;重疊格跟著復原/重做一起退回;不存進作品(重開草稿從頭記)。 */
/* ══ ★ v1.2.6(2026-11-25・老師「用橡皮擦擦掉的東西,要減去相對應的步數」)══
   重疊格每格再記「蓋過這格的筆畫編號」o[k](最多記 8 筆);每一筆畫有紀錄 E.ovs[編號] = { L 圖層, n 格數, left 還在的格數, on, cnt 當初有沒有算步數 }。
   橡皮擦擦過的格子 ⇒ 格子上所有筆畫 left 減 1;某一筆剩不到 30%(= 擦掉七成以上)⇒ 這一筆算「被擦掉了」,當初有算步數的就扣回 1 步。
   清掉圖層、刪掉圖層 = 那一層的筆畫全部算擦掉。手繪筆刷、像素筆都適用(像素油漆桶填色範圍不追蹤)。復原/重做會連扣掉的步數一起退回。 */
var OV_CELL = 8, OV_SAME = 0.7, OV_GONE = 0.3, OV_OMAX = 24;   /* ★ v1.5.13 8→24:同一格疊很多筆時,有算步數的那幾筆不會被擠出去(擠出去就擦不回來) */
function ovGrid(id){ var E = S.ed, nx = Math.ceil(E.d.W / OV_CELL), ny = Math.ceil(E.d.H / OV_CELL); if(!E.ovg) E.ovg = {};
  if(!E.ovg[id]) E.ovg[id] = { nx: nx, ny: ny, b: [], c: [], o: [] }; if(!E.ovg[id].o) E.ovg[id].o = []; return E.ovg[id]; }
function ovSnap(){ var E = S.ed, o = {}, r = {}, k, g, i; if(!E || !E.ovg) return null;
  for(k in E.ovg){ if(E.ovg.hasOwnProperty(k)){ g = E.ovg[k]; o[k] = { nx: g.nx, ny: g.ny, b: g.b.slice(), c: g.c.slice(), o: [] }; for(i = 0; g.o && i < g.o.length; i++){ if(g.o[i]) o[k].o[i] = g.o[i].slice(); } } }
  for(k in (E.ovs || {})){ if(E.ovs.hasOwnProperty(k)){ g = E.ovs[k]; r[k] = { L: g.L, n: g.n, left: g.left, on: g.on, cnt: g.cnt }; } }
  var F = {}; for(k in (E.ovf || {})){ if(E.ovf.hasOwnProperty(k)) F[k] = E.ovf[k]; }   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)「改顏色」類記號(陣列改之前才複製,快照共用) */
  return { G: o, R: r, N: E.ovN | 0, F: F }; }
function ovRestore(sg){ var E = S.ed, k; E.ovf = {}; if(sg && sg.F){ for(k in sg.F){ if(sg.F.hasOwnProperty(k)) E.ovf[k] = sg.F[k]; } } if(sg && sg.G){ E.ovg = sg.G; E.ovs = sg.R || {}; E.ovN = sg.N | 0; } else if(sg && !sg.G){ E.ovg = sg; E.ovs = {}; } else { E.ovg = {}; E.ovs = {}; } }
/* 收筆後登記這一筆(cnt = 這一筆有沒有加步數) */
function ovReg(id, cs, cnt){ var E = S.ed, g = ovGrid(id), sid, i, k; if(!cs || !cs.length) return; if(!E.ovs) E.ovs = {};
  sid = E.ovN = (E.ovN | 0) + 1; E.ovs[sid] = { L: id, n: cs.length, left: cs.length, on: 1, cnt: cnt ? 1 : 0 };
  for(i = 0; i < cs.length; i++){ k = cs[i]; if(!g.o[k]) g.o[k] = []; g.o[k].push(sid); if(g.o[k].length > OV_OMAX) ovEvict(g.o[k]); } }
/* ★ v1.5.13(2026-12-09・老師「檢查所有筆刷重複使用後再用橡皮擦是否都能正確減去所有重複做的步數」)
   一格滿了要擠掉一筆時:先擠「沒算步數的」或「已經算擦掉的」,真的都沒有才擠最舊的 ⇒ 有算步數的筆畫盡量留著,擦掉才扣得回去 */
function ovEvict(a){ var E = S.ed, i, r; for(i = 0; i < a.length - 1; i++){ r = E.ovs && E.ovs[a[i]]; if(!r || !r.on || !r.cnt){ a.splice(i, 1); return; } } a.shift(); }
/* 某些筆畫少了格子之後,檢查是不是「被擦掉了」;回傳要扣的步數 */
function ovGone(sids){ var E = S.ed, k, r, sub = 0; for(k in sids){ if(!sids.hasOwnProperty(k)) continue; r = E.ovs && E.ovs[k];
    if(r && r.on && r.left <= r.n * OV_GONE){ r.on = 0; if(r.cnt) sub++; } } return sub; }
/* 扣步數(不會低於 0),第一次跳說明 */
function ovSub(sub){ var E = S.ed; if(!(sub > 0)) return; E.d.ops = Math.max(0, (E.d.ops | 0) - sub);
  if(!E.ovSubTold){ E.ovSubTold = 1; toast(T({ c: '🧽 擦掉的線條,當初算過的步數會扣回去(這次 −' + sub + ' 步)', p: '🧽 擦除的筆畫已扣回對應操作次數(−' + sub + ')' })); } }
/* 清掉/刪掉整個圖層 = 那一層的筆畫全部擦掉 */
function ovClearLayer(id){ var E = S.ed, k, r, sub = 0; if(E.ovs){ for(k in E.ovs){ if(E.ovs.hasOwnProperty(k)){ r = E.ovs[k]; if(r.L === id && r.on){ r.on = 0; r.left = 0; if(r.cnt) sub++; } } } }
  if(E.ovg) delete E.ovg[id]; if(E.ovf) delete E.ovf[id]; ovSub(sub); return sub; }
/* 這一筆蓋到哪些格子(點與點之間每半格取樣,筆寬一半當半徑) */
function ovCells(g, pts, w){ var seen = {}, out = [], i, j, a, b, n, x, y, r = Math.max(OV_CELL / 2, w / 2), rc = Math.ceil(r / OV_CELL), cx, cy, ix, iy, key;
  function mark(px, py){ cx = Math.floor(px / OV_CELL); cy = Math.floor(py / OV_CELL);
    for(iy = cy - rc; iy <= cy + rc; iy++){ for(ix = cx - rc; ix <= cx + rc; ix++){ if(ix < 0 || iy < 0 || ix >= g.nx || iy >= g.ny) continue;
      x = (ix + 0.5) * OV_CELL - px; y = (iy + 0.5) * OV_CELL - py; if(x * x + y * y > (r + OV_CELL * 0.35) * (r + OV_CELL * 0.35)) continue;
      key = iy * g.nx + ix; if(!seen[key]){ seen[key] = 1; out.push(key); } } } }
  if(!pts || !pts.length) return out;
  mark(pts[0].x, pts[0].y);
  for(i = 1; i < pts.length; i++){ a = pts[i - 1]; b = pts[i]; if(b.brk){ mark(b.x, b.y); continue; }   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)brk = 另一段的起點(對稱筆的鏡射那一半),中間不連 */ n = Math.max(1, Math.ceil(Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y)) / (OV_CELL / 2)));
    for(j = 1; j <= n; j++) mark(a.x + (b.x - a.x) * j / n, a.y + (b.y - a.y) * j / n); }
  return out; }
/* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)對稱筆:這一筆 + 以畫布中線鏡射的另一半(兩段都登記進重疊格) */
function mirPts(pts){ var W0 = S.ed.d.W, o = (pts || []).slice(), i; for(i = 0; pts && i < pts.length; i++) o.push({ x: W0 - pts[i].x, y: pts[i].y, brk: i === 0 ? 1 : 0 }); return o; }
/* ★ v1.5.12(2026-12-09・老師「用油漆桶(直接拖顏色進去)填色的步驟,被橡皮擦擦乾淨後沒有減去該步數」)
   油漆桶填到的範圍也登記成一筆(跟畫筆一樣):填色遮罩 M 落在哪些 8px 格子 ⇒ ovReg;之後橡皮擦擦掉七成以上就扣回這一步。
   調臨界值(bucketRe)重填 ⇒ 先把舊登記從格子拿掉、換成新範圍,步數記號 cnt 不變。 */
function ovFill(f){ var E = S.ed, M = f && f.M, id, g, cs = [], cx, cy, x, y, X0, Y0, X1, Y1, hit, k, i, r;
  if(!E || !M || !f.cv) return; id = f.cv.getAttribute('data-lid'); if(!id) return; g = ovGrid(id);
  if(f.fm0 !== undefined){ if(!E.ovf) E.ovf = {}; if(f.fm0) E.ovf[id] = f.fm0; else delete E.ovf[id]; } else f.fm0 = (E.ovf && E.ovf[id]) || null;   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)調臨界值重填:「改顏色」記號先放回填之前 */
  if(f.sid && E.ovs && E.ovs[f.sid]){ r = E.ovs[f.sid]; r.on = 0; r.left = 0;
    for(k = 0; k < g.o.length; k++){ if(g.o[k]){ i = g.o[k].indexOf(f.sid); if(i >= 0) g.o[k].splice(i, 1); } } }
  for(cy = Math.floor(M.y0 / OV_CELL); cy <= Math.floor(M.y1 / OV_CELL); cy++){ for(cx = Math.floor(M.x0 / OV_CELL); cx <= Math.floor(M.x1 / OV_CELL); cx++){
    if(cx < 0 || cy < 0 || cx >= g.nx || cy >= g.ny) continue;
    X0 = cx * OV_CELL; Y0 = cy * OV_CELL; X1 = Math.min(M.w, X0 + OV_CELL); Y1 = Math.min(M.h, Y0 + OV_CELL); hit = 0;
    for(y = Y0; y < Y1 && !hit; y += 2){ for(x = X0; x < X1; x += 2){ if(M.m[y * M.w + x]){ hit = 1; break; } } }
    if(hit){ k = cy * g.nx + cx; cs.push(k); g.b[k] = f.rc ? 'recolor' : 'bucket'; g.c[k] = String(f.hex || '').toLowerCase(); } } }
  fmMark(id, M);   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)油漆桶/換色記成「改顏色」類 */
  ovReg(id, cs, !!f.cnt); f.sid = cs.length ? E.ovN : 0; f.M = null; }
/* 收筆:回傳 { same: 大部分是重疊(不算步數), cs: 蓋到的格子 };順便把筆刷/顏色記進格子。
   橡皮擦(erase)⇒ 清掉格子、格子上的筆畫 left 減 1,回傳 { sub: 要扣的步數 } */
function ovStroke(id, pts, w, br, col, erase){ var g = ovGrid(id), cs = ovSelCs(g, ovCells(g, pts, w)), i, j, k, hit = 0, E = S.ed, hitS = {}, r;   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)有選取:只登記選取裡面的格子;畫過/擦過的格子清掉「改顏色」記號 */
  fmClear(id, cs, g.nx);
  if(erase){ for(i = 0; i < cs.length; i++){ k = cs[i]; g.b[k] = null; g.c[k] = null;
      if(g.o[k]){ for(j = 0; j < g.o[k].length; j++){ r = E.ovs && E.ovs[g.o[k][j]]; if(r && r.left > 0){ r.left--; hitS[g.o[k][j]] = 1; } } g.o[k] = null; } }
    return { same: false, cs: cs, sub: ovGone(hitS) }; }
  col = String(col || '').toLowerCase();
  for(i = 0; i < cs.length; i++){ k = cs[i]; if(g.b[k] != null && (g.b[k] === br || g.c[k] === col)) hit++; }
  for(i = 0; i < cs.length; i++){ g.b[cs[i]] = br; g.c[cs[i]] = col; }
  return { same: cs.length > 0 && hit / cs.length >= OV_SAME, cs: cs, sub: 0 }; }
/* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)舊平板(記憶體 ≤2GB 或 ≤2 核)復原步數 30 → 15:每一步都留一份整層圖,舊 iPad 記憶體吃緊會被系統關掉 */
var UNDO_MAX = (function(){ var m = 0, c = 0; try{ m = +navigator.deviceMemory || 0; c = +navigator.hardwareConcurrency || 0; }catch(e){} return ((m && m <= 2) || (c && c <= 2)) ? 15 : 30; })();
function beginOp(){ var E = S.ed; E.undo.push(snapNow()); while(E.undo.length > UNDO_MAX) E.undo.shift(); E.redo = []; E._bk = opKey(); }
/* ★ v1.0.1(2026-11-08・老師「拖曳、縮放、往前、往後都不列入操作步驟。只有『增加』性質的操作才列入」)
   endOp(add):每個動作照樣記復原、標 dirty;只有 add 為 true(放素材/文字/形狀、畫一筆、像素點/填色、複製一份、選人物部件)才 +1。
   不算:拖曳、縮放旋轉、往前/往後、翻轉、刪除、換色/滑桿、橡皮擦、換體型、清畫布、換字型字色。 */
/* ★ v1.0.2(2026-11-08 10:51・老師「只有『增加、變色』性質的操作才列入,且修正後不可跟原本的一樣」)
   ① 變色也算:人物部件換色(色相滑桿)、形狀填色/外框色、文字顏色、物件色相/亮度滑桿 ⇒ endOp(true)。
   ② 改完要跟原本不一樣:每次操作前(beginOp)與完成後各算一次「畫面指紋」opKey()= 設計內容(不含 ops/oh)+ 手繪筆跡;
      指紋沒變(選同一色、拉了又拉回)不算;指紋出現過也不算 ⇒ A 色→B 色→換回 A、復原再重做、加了又刪再加回同一個,都不會重複計次。
      算過的指紋存在 d.oh(最多 600 個,跟著草稿存),換平板/重開草稿一樣有效。 */
function opHash(s){ var h = 2166136261, i; s = String(s || ''); for(i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h.toString(36) + '.' + s.length.toString(36); }
function opKey(){ var E = S.ed, o = E.d.ops, oh = E.d.oh, gd = E.d.guide, s; E.d.ops = 0; E.d.oh = null; E.d.guide = null; try{ s = JSON.stringify(E.d); }catch(x){ s = ''; } E.d.ops = o; E.d.oh = oh; E.d.guide = gd; return opHash(s) + '|' + plsHash(); }
/* ★ v1.2.0 流暢度(老師「即時反應和流暢感再提升」):原本每一筆的「下筆前+收筆後」都要把所有圖層的整張 PNG 字串(每層可能 1MB 以上)從頭算一次指紋,
   舊 iPad 下筆會頓一下。改成每個圖層記住「上次算過的字串 → 指紋」,字串沒變就直接用;只有剛畫過的那一層重算。 */
function plsHash(){ var E = S.ed, a = lyList(), o = [], i, id, s, c; if(!E.plh) E.plh = {};
  for(i = 0; i < a.length; i++){ if(a[i].k !== 'p') continue; id = a[i].id; s = E.pls[id] || ''; c = E.plh[id]; if(!c || c.s !== s){ c = E.plh[id] = { s: s, h: fzIs(s) ? 'f' + s.h : opHash(s) }; } o.push(id + ':' + c.h); }   /* ★ v1.4.0 圖層快照用小指紋 */
  return opHash(o.join('|')); }   /* ★ v1.1.0 所有圖層的筆跡 */
function endOp(add){ var E = S.ed, k, oh, inc = false;
  if(add){ k = opKey(); oh = E.d.oh = (E.d.oh && E.d.oh.push) ? E.d.oh : [];
    if(E._bk && oh.indexOf(E._bk) < 0) oh.push(E._bk);   /* 改之前的樣子也記下來:之後換回原本的樣子不算 */
    if(k !== E._bk && oh.indexOf(k) < 0){ oh.push(k); E.d.ops = (E.d.ops | 0) + 1; inc = true; }
    while(oh.length > 600) oh.shift(); }
  E._bk = null; opsPaint(); dirty(); return inc; }   /* ★ v1.2.6 回傳這一步有沒有加步數(橡皮擦扣回時要知道) */
function restore(sn){ var E = S.ed, k, gd = E.d.guide; E.d = JSON.parse(sn.d); E.d.guide = gd; E.r.d = E.d; if(sn.g !== undefined) ovRestore(sn.g);   /* ★ v1.2.4 重疊格一起退回(★ v1.2.6 連筆畫紀錄) */   /* ★ v1.0.5 復原/重做作品時,骨架姿勢維持現在的樣子(骨架有自己的上一步) */
  E.pls = {}; for(k in sn.p){ if(sn.p.hasOwnProperty(k)) E.pls[k] = sn.p[k]; }   /* ★ v1.1.0 每個圖層各自換回來(內容一樣的不重畫) */
  if(!lyGet(E.al) || lyGet(E.al).k !== 'p'){ var a = lyList(), i; for(i = a.length - 1; i >= 0; i--){ if(a[i].k === 'p'){ E.al = a[i].id; break; } } }
  plsBuild(); lyPanel();
  E.sel = -1; layersPaint(); libPaint(); propPaint(); dirty(); }
function undo(){ var E = S.ed; if(E && E.adj){ adjEnd(false); return; } if(E && E.float){ flCancel(); return; } tolClose(); if(locked() || !E.undo.length){ return; } var cur = snapNow(); E.redo.push(cur); restore(E.undo.pop()); opsPaint(); }   /* ★ v1.2.2(2026-11-13・老師「每次復原,要減去操作數」)快照本來就存著當時的 ops 與畫面指紋 oh,復原整份換回 ⇒ 那一步算過的次數扣回、指紋也退回(重做或再做一次會再算回來) */
function redo(){ var E = S.ed; if(E && E.adj){ adjEnd(false); return; } if(E && E.float){ toast('先按 ✅ 確認或 ✖ 取消'); return; } tolClose(); if(locked() || !E.redo.length) return; E.undo.push(snapNow()); restore(E.redo.pop()); opsPaint(); }   /* ★ v1.2.2 重做 = 換回當時的快照,扣掉的次數加回來 */
var dT = null;
function dirty(){ var E = S.ed; if(!E) return; refwSoon(); E.dirty = true; E.cloudDirty = true; E.touched = true; E.dirtyN = (E.dirtyN | 0) + 1;   /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)dirtyN 遞增計數:存檔寫完時計數沒變才算存好;touched = 打開/上次存檔後動過 */ if(!E.dirtyAt) E.dirtyAt = now(); clearTimeout(dT); dT = setTimeout(autoSave, 1500); }
/* ★ v1.4.0 自動存檔等手停下來(2 秒沒碰畫面)才存,不會在下筆時卡住;一直畫不停最晚 60 秒也存一次。切到別的 App/關畫面一樣立刻存 */
function autoSave(){ var E = S.ed; if(!E || !E.dirty) return;
  if(E.float || E.adj){ dT = setTimeout(autoSave, 2000); return; }   /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)剪下的圖還浮在畫布上(圖層缺一塊)先不自動存,等按 ✅/✖ 之後再存 */
  if(now() - FZ.act < 2000 && now() - (E.dirtyAt || 0) < 60000){ dT = setTimeout(autoSave, 1000); return; }
  fzPrep(function(){ if(S.ed !== E) return; E.dirtyAt = 0; saveLocal(!E.r.th || (isDraftR(E.r) && now() - (E.thAt || 0) > 60000)); if(isDraftR(E.r)) E.thAt = now(); }); }   /* ★ v1.617.0 草稿卡片要有小圖:第一次自動存檔做縮圖,草稿之後每分鐘最多更新一次 */

/* ── 存檔:本機(自動/手動)+ 雲端備份(每 5 分鐘;手動存檔時立刻) ── */
function saveLocal(withThumb, cb){
  var E = S.ed; if(!E){ if(cb) cb(false); return; }
  if(withThumb && E.float) flCommit();   /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)剪下的圖還浮著 ⇒ 先放回圖層再做縮圖,縮圖才不會缺一塊 */
  var r = E.r, n0 = E.dirtyN | 0; r.d = E.d; r.pls = plsCopy(); r.paint = mergedPaint(); if(E.dirty || !r.at) r.at = now(); r.stamp = fmtStamp(r.at); stampShow(r.stamp);   /* ★ v1.1.0 各圖層 pls;paint = 合併後的畫筆層(給還沒更新的舊版本看);stamp = 存檔時間 */   /* ★ v1.5.0 沒改過(!E.dirty)就不把時間改成現在 ⇒ 不會因為「存一下」就變成比別台新、蓋掉雲端 */
  function put(){ idbPut((r.uid || 'guest') + '|' + r.id, JSON.parse(JSON.stringify(r)), function(ok){ if(ok && (E.dirtyN | 0) === n0) E.dirty = false; if(cb) cb(ok); }); }   /* ★ v1.5.0 寫完時計數沒變才清 dirty:存檔進行中又畫的那一筆不會被當成已存;寫失敗也不清 */
  if(r.uid !== (S.guest ? 'guest' : S.uid)){ if(cb) cb(false); return; }   /* 帳號已換人:不寫到別人名下 */
  if(withThumb) renderComposite(false, 200, function(cv){ try{ r.th = cv.toDataURL('image/png'); }catch(e){} put(); }); else put();
}
function backupTick(){ var E = S.ed; if(E && E.cloudDirty && now() - E.lastCloud >= D.CLOUD_BACKUP_MS && (now() - FZ.act > 2000 || now() - E.lastCloud >= D.CLOUD_BACKUP_MS * 2)) fzPrep(function(){ if(S.ed === E) backupNow(false); }); }   /* ★ v1.4.0 正在畫就等手停下來再備份(最晚兩倍時間) */
/* ★ v1.0.7(2026-11-09・老師「作品集、自定義設定都自動保持雲端同步,不需要玩家自己手動上傳下載(玩家仍可手動做一個保險)」)
   改用 index 的共用引擎 MG_CSYNC:作品雙向同步(新的贏)、刪除留墓碑、設定(說明風格/名稱標籤/面板收合/畫風/像素格數/筆名/我的姿勢)跟著帳號走。
   自動時機:進工作室/換人、回工作室、每 3 分鐘、回到前景、編輯中每 5 分鐘與存檔當下、設定一改。「☁ 立即同步」= 手動保險。 */
var CS_SET = ['dsg_style', 'dsg_nolb', 'dsg_pc', 'dsg_pm', 'dsg_pxn'];
function csNow(){
  if(S.cs || !window.MG_CSYNC) return S.cs;
  S.cs = window.MG_CSYNC({ pfx: 'dsgcs',
    uid: function(){ return S.guest ? '' : (S.uid || ''); },
    ok: function(){ return S.on && ownerOk(); },
    base: function(u){ return 'designDrafts/' + u; },
    sto: sto,
    recT: function(r){ return +r.at || 0; },
    rich: function(r){ return (r && r.d && r.d.ops > 0) ? (r.d.ops | 0) : 0; },   /* ★ v1.5.40 豐富度 = 操作次數(步數) */
    touch: function(r, t){ r.at = t; r.stamp = fmtStamp(t); r.lock = ''; delete r.subPend; delete r.staleBase; },
    listLocal: function(cb){ myDrafts(function(a){ var o = [], i; for(i = 0; i < a.length; i++){ if(a[i].uid === S.uid && a[i].id && !a[i].staleBase) o.push(a[i]); } cb(o); }); },   /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)還沒確認過雲端的(r.staleBase)不進自動同步,免得蓋掉別台的新版;staleResolve 處理完才放行 */
    putLocal: function(r, cb){ if(!r.d){ cb(false); return; } r.uid = S.uid; idbPut(S.uid + '|' + r.id, r, cb); },
    delLocal: function(id, cb){ idbDel(S.uid + '|' + id, cb); },
    keepCopy: function(r, cb){   /* ★ v1.613.0(老師「要做」第 1 件)雲端有別台的較新版、這台也有還沒上傳的修改 ⇒ 這台的另存新作品「(副本)」(比照 staleResolve,不帶投稿狀態),兩件都在「我的作品」 */
      if(!r || !r.d || r.uid !== S.uid){ cb(true); return; }
      var nr = JSON.parse(JSON.stringify(r)), uid = S.uid, t0 = String(r.title || (D.KINDS[r.kind] || {}).n || '作品').replace(/(副本)$/, '');
      nr.id = rid(); nr.title = t0 + '(副本)'; nr.lock = ''; nr.sub = null; nr.back = null; delete nr.subPend; delete nr.staleBase; nr.at = now(); nr.stamp = fmtStamp(nr.at);
      idbPut(uid + '|' + nr.id, nr, function(okk){ if(okk !== false && S.uid === uid) toast('☁ 「' + t0 + '」別台有較新版本,這台畫的另存成「' + nr.title + '」,兩件都保留'); cb(okk !== false && S.uid === uid); }); },
    openId: function(){ var o = [], k; if(S.ed) o.push(S.ed.r.id); for(k in (S.staleIds || {})){ if(S.staleIds.hasOwnProperty(k) && o.indexOf(k) < 0) o.push(k); } return o.length > 1 ? o : (o[0] || ''); },   /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)還沒確認過雲端的作品(r.staleBase)也當「打開中」保護:同步不會下載雲端版蓋掉、也不會刪(引擎支援陣列) */
    setKeys: function(u){ return CS_SET.concat(['dsg_pen_' + u, 'dsg_tut_' + u, 'dsg_poses_' + u, 'dsg_rc_' + u]); },
    onSet: function(){ S.style = lsGet('dsg_style') === 'p' ? 'p' : 'c'; var rt = $('dsg-root'); if(rt) rt.classList.toggle('nolb', lsGet('dsg_nolb') === '1'); if(S.screen === 'hub' && !$('dsg-modal')) hub(); },
    onStatus: function(st){ csBox(st); if(st && st.s === 'err' && (st.pn || st.old) && S.screen !== 'hub' && now() - (S.csWarnAt || 0) > 90000){ S.csWarnAt = now(); toast('⚠ ' + String(st.msg || '').replace(/^⚠\s*/, '')); }   /* ★ v1.639.0 畫圖中也提醒:作品還沒登記到雲端清單/版本太舊(90 秒最多一次) */
      if(st && st.s !== 'busy' && S.screen === 'hub' && !(S.drafts && S.drafts.length)) draftsPaint(); },   /* ★ v1.5.10 小視窗;同步結束時作品區還是空的 ⇒ 重畫(顯示真的沒有或剛抓下來的) */
    onPulled: function(n){ if(n) toast('☁ 從雲端同步了 ' + n + ' 件作品'); if(S.screen === 'hub') draftsPaint(); }
  });
  return S.cs;
}
/* ★ v1.5.40(2026-12-28・老師「讓所有學生有兩個不同進度的備份可以選擇要留哪一個,且不可以讓豐富度較少的覆蓋較高的(可以參考步數)」)🕘 另一個進度:
   雲端每件作品多留一份「被換掉前的那一份」(_alt_),兩份並排(縮圖、存檔時間、操作次數)給學生選;選「換成這一份」⇒ 那份變成現在的作品,原本這份搬去當另一個進度(都不刪)。 */
function dsgAltCard(r, head, btn){ return '<div style="flex:1;min-width:0;border:.3vmin solid rgba(120,120,160,.5);border-radius:1.4vmin;padding:1vmin;display:flex;flex-direction:column"><b>' + head + '</b>'
    + (r.th ? '<img src="' + r.th + '" alt="" style="width:100%;height:34vh;object-fit:contain;background:#fff;border-radius:1vmin;margin-top:.6vmin">' : '')
    + '<div style="opacity:.85;margin-top:.5vmin">💾 ' + esc(r.stamp || fmtStamp(r.at)) + '</div><div style="opacity:.85">✋ 操作 ' + ((r.d && r.d.ops) | 0) + ' 次</div>' + btn + '</div>'; }
function dsgAlt(id){ var uid = S.uid;
  if(S.guest || !csNow() || !S.cs.altGet){ toast('登入後才有雲端的另一個進度'); return; }
  function back(){ if(S.screen === 'hub') draftsPaint(); }
  myDrafts(function(a){ var i, rec = null; for(i = 0; i < a.length; i++){ if(a[i].id === id && a[i].uid === uid) rec = a[i]; }
    if(!rec || rec.lock){ toast('這件作品現在不能換進度'); return; }
    modal('<h3>🕘 另一個進度</h3><p>☁ 正在看雲端有沒有這件作品的另一個進度…</p>', [{ t: '關閉', cls: 'ghost' }]);
    S.cs.altGet(id, function(alt, e){ if(S.uid !== uid || !$('dsg-modal')) return;
      if(!alt || !alt.d){ modal('<h3>🕘 另一個進度</h3><p>' + (e ? '現在連不上雲端,等一下再試。' : '這件作品現在只有一個進度。<br>之後每次再畫、存檔,雲端都會幫你多留一份「上一個進度」,畫壞了或進度不見時可以來這裡換回來。') + '</p>', [{ t: '關閉', cls: 'ghost' }]); return; }
      var nm = isDraftR(rec) ? draftName(rec) : (rec.title || '作品');
      modal('<h3>🕘 「' + esc(nm) + '」的兩個進度</h3><p style="margin:.4vmin 0">看看哪一份做得比較多,選你要留下來繼續做的。沒選到的那份不會刪掉,之後還可以再換回來。</p>'
        + '<div style="display:flex;gap:1.4vmin;align-items:stretch;margin-top:1vmin">'
        + dsgAltCard(rec, '🅰 現在這份', '<button class="dsg-b go" data-ak="1" style="margin-top:.8vmin">留現在這份</button>')
        + dsgAltCard(alt, '🅱 另一個進度', '<button class="dsg-b ghost" data-au="1" style="margin-top:.8vmin">換成這一份</button>') + '</div>', [{ t: '關閉', cls: 'ghost' }]);
      var m = $('dsg-modal'); if(!m) return;
      m.addEventListener('click', function(ev){ var t = ev.target, ak = 0, au = null; while(t && t !== m){ if(t.getAttribute){ if(t.getAttribute('data-ak')) ak = 1; if(t.getAttribute('data-au')) au = t; } t = t.parentNode; }
        if(ak){ ev.stopPropagation(); modalClose(); return; }
        if(!au || au.disabled) return; ev.stopPropagation(); au.disabled = true; au.textContent = '☁ 更換中…';
        S.cs.altUse(id, function(okk){ if(S.uid !== uid) return; toast(okk ? '🕘 已換成另一個進度;原本那份還留著,可以再換回來' : '☁ 沒有換成功(連不上雲端),兩份都還在,等一下再試'); modalClose(); back(); }); }); }); }); }
/* ★ v1.5.10 作品區同步小視窗:busy = 黃色轉圈「正在和雲端同步你的作品…」;ok = 綠色 4 秒後收起;err = 紅色留著 */
var CSB_T = 0;
function csBox(st){ var el = $('dsg-cs'); if(!el) return; st = st || {}; clearTimeout(CSB_T);
  if(st.s === 'busy'){ el.className = 'dsg-csbox on busy'; el.innerHTML = '<span class="spin"></span><span>☁ 正在和雲端同步你的作品…作品沒有不見,請稍等一下</span>'; return; }
  if(st.s === 'err'){ el.className = 'dsg-csbox on err'; el.innerHTML = '<span>⚠ ' + esc(st.msg || '雲端同步沒有成功') + '(這台的作品還在,可按「☁ 立即同步」再試)</span>'; return; }
  if(st.s === 'ok'){ el.className = 'dsg-csbox on ok'; el.innerHTML = '<span>✅ ' + esc(st.msg || '已和雲端同步') + '</span>'; CSB_T = setTimeout(function(){ var e2 = $('dsg-cs'); if(e2) e2.className = 'dsg-csbox'; }, 4000); return; }
  el.className = 'dsg-csbox'; }
function backupNow(say){
  var E = S.ed; if(!E || S.guest || !ownerOk() || !csNow()) return;
  var r = E.r, uid = S.uid;
  if(r.uid !== uid) return;
  if(!E.cloudDirty){ if(say) toast('☁ 雲端已經是最新的了'); return; }   /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)沒有還沒上雲的修改就不上傳 */
  if(r.staleBase){ if(E.staleBusy) return; E.staleBusy = 1; if(say) toast('☁ 先比對雲端上的版本…');   /* ★ v1.5.0 打開時沒確認到雲端 ⇒ 第一次上傳前先比對,雲端比較新就另存副本 */
    staleResolve(r, E, function(okk){ E.staleBusy = 0; if(okk && S.ed === E) backupNow(say); else if(say) toast('☁ 還是連不上雲端,作品先存在這台,連上後再上傳'); }); return; }
  r.d = E.d; r.pls = plsCopy(); r.paint = mergedPaint(); r.stamp = fmtStamp(r.at);
  E.cloudDirty = false; E.lastCloud = now();
  S.cs.put(JSON.parse(JSON.stringify(r)), function(okk){ if(!okk){ E.cloudDirty = true; if(say) toast('☁ ' + (S.cs.status().msg || '雲端備份失敗') + '(平板上的存檔還在)'); } else if(say) toast('☁ 雲端備份好了'); });
}
function cloudRestore(){
  if(S.guest){ toast('登入後才有雲端備份'); return; }
  if(csNow()){ toast('☁ 正在和雲端同步…'); S.cs.sync(true, function(okk){ toast(okk ? '☁ 同步完成,這台和雲端一樣了' : ('☁ ' + (S.cs.status().msg || '同步沒有成功'))); if(S.screen === 'hub') draftsPaint(); }); return; }   /* ★ v1.0.7 手動保險 = 立刻雙向同步 */
  var uid = S.uid; toast('☁ 正在找雲端備份…');
  sto(function(s){ if(!s){ toast('☁ 雲端備份目前連不上'); return; }
    s.ref('designDrafts/' + uid).listAll().then(function(res){
      myDrafts(function(local){ var have = {}, i, todo = [], got = 0, bad = 0; for(i = 0; i < local.length; i++) have[local[i].id] = local[i].at || 0;
        res.items.forEach(function(it){ var id = it.name.replace(/\.json$/, '');
          if(id.charAt(0) === '_'){ if(id === '_poses') it.getDownloadURL().then(function(u){ return fetch(u); }).then(function(x){ return x.json(); }).then(function(o){ if(o && o.uid === uid && uid === S.uid){ var n = pzMineMerge(o.poses); if(n) toast('☁ 找回 ' + n + ' 個我的姿勢'); } })['catch'](function(){}); return; }   /* ★ v1.0.5 _poses.json = 我的姿勢,不是作品 */
          var dl0 = {}; try{ dl0 = JSON.parse(localStorage.getItem('dsgcs_dl_' + uid) || '{}') || {}; }catch(_d0){}   /* ★ 夜間監督 sup/art-20261208:刪除後雲端檔保留當備份 ⇒ 備用路徑跳過已刪除的 */
          if(!have[id] && !dl0[id]) todo.push(it); });
        if(!todo.length){ toast('☁ 雲端的作品這台都有了'); return; }
        todo.forEach(function(it){ it.getDownloadURL().then(function(u){ return fetch(u); }).then(function(x){ return x.json(); }).then(function(r){ if(r && r.uid === uid && r.id && r.d){ idbPut(uid + '|' + r.id, r, function(){}); got++; } else bad++; })['catch'](function(){ bad++; })
          .then(function(){ if(got + bad === todo.length){ toast(got ? '☁ 找回 ' + got + ' 件作品' : '☁ 下載不到(老師要先開 Storage 的 CORS)'); if(S.screen === 'hub') draftsPaint(); } }); });
      });
    })['catch'](function(){ toast('☁ 雲端備份讀不到(請老師確認 storage.rules 已發布)'); });
  });
}

/* ── 左欄:分頁與素材 ── */
function tabsPaint(){ var E = S.ed, a = D.TABS[E.r.kind], h = '', i; for(i = 0; i < a.length; i++) h += '<button data-tab="' + a[i].id + '"' + (a[i].id === E.tab ? ' class="on"' : '') + '>' + a[i].e + '<span class="lb"> ' + esc(a[i].n) + '</span></button>';
  var el = $('dsg-tabs'); el.innerHTML = h; el.onclick = function(ev){ var n = ev.target, t = null; while(n && n !== el && !t){ t = n.getAttribute ? n.getAttribute('data-tab') : null; n = n.parentNode; } if(!t) return;   /* 按鈕裡有名稱標籤 <span>,要往上找 */ ev.stopPropagation(); sfx('sfx-sel', 0.3); E.tab = t; pmApply(); tabsPaint(); libPaint(); }; }
/* ★ 三種創作風格:自由手繪(畫筆層)、像素點陣(格子對齊上色+油漆桶)、向量繪圖(拖曳畫形狀,形狀是可再移動/縮放/改色的物件) */
function pmApply(){ var E = S.ed, st = $('dsg-stage'), on = E.tab === 'paint'; if(!st) return;
  st.classList.toggle('painting', on && E.pm !== 'vector'); st.classList.toggle('pixmode', on && E.pm === 'pixel'); st.classList.toggle('vecmode', on && E.pm === 'vector'); st.classList.toggle('pbelow', !!E.d.pb);
  if(E.pzFinish && !pzEditing()) E.pzFinish();
  st.classList.toggle('posing', pzEditing());   /* ★ v1.0.5 🦴 分頁:人偶浮到最上層可以拖 */
  if(E.tab !== 'pose') E.pj = null;
  if(on && E.pm === 'pixel') gridDraw();
  guideDraw(); }
function gridDraw(){ var E = S.ed, g = $('dsg-grid'), x, n = E.px.n, c = E.d.W / n, i; if(!g) return; x = g.getContext('2d'); x.clearRect(0, 0, g.width, g.height); x.strokeStyle = 'rgba(80,80,160,.28)'; x.lineWidth = 1;
  for(i = 0; i * c <= E.d.W + 0.5; i++){ x.beginPath(); x.moveTo(Math.round(i * c) + 0.5, 0); x.lineTo(Math.round(i * c) + 0.5, E.d.H); x.stroke(); }
  for(i = 0; i * c <= E.d.H + 0.5; i++){ x.beginPath(); x.moveTo(0, Math.round(i * c) + 0.5); x.lineTo(E.d.W, Math.round(i * c) + 0.5); x.stroke(); } }
function avName(f){ var p = f.split('_'), i, n = []; for(i = 0; i < p.length; i++){ if(D.AV_WORD[p[i]]) n.push(D.AV_WORD[p[i]]); } return n.join('') || f; }
/* ══ ★ v1.0.5(2026-11-08 13:06・老師「骨架改成有關節,可以 3D 拖曳調整人物姿勢」)3D 關節人偶 ══
   資料:d.guide = { t:'pose', id:起手範本, on, a:濃淡, j:{關節:[x,y,z]}(畫布像素,z 朝鏡頭為正), yw:左右轉角度, pt:上下俯仰角度 }
   · 舊草稿只有 {t:'pose', id} ⇒ pzEnsure 從範本推出 3D(站好量骨長;畫面上變短的骨頭 = 朝鏡頭伸出)。
   · 拖關節:在「目前視角」的空間裡,把被拖的那節骨頭轉向手指(骨長不變;手指比骨頭近 ⇒ 剩下的長度往前或往後伸,沿用原本那一側),
     下面接著的關節一起轉(拖肩/髖 = 兩邊肩膀或兩邊髖一起轉;拖腰 = 整個人移動)。拖空白處 = 轉視角(只改看的角度,不改姿勢)。
   · 只當描圖參考:只改 d.guide,不記作品復原、不算操作次數、renderComposite 不畫;人偶自己有「↶ 上一步」(最多 30 步,不存檔)。
   · 🦴 分頁開著時人偶浮到最上層可以拖(#dsg-stage.posing);切到 🖌 畫筆就回到畫筆層下面、照濃淡淡淡顯示。 */
function pzEditing(){ var E = S.ed, g = E && E.d.guide; return !!(E && E.tab === 'pose' && g && g.t === 'pose' && g.on && !locked()); }
function pzPreset(id){ var i; for(i = 0; i < D.POSES.length; i++){ if(D.POSES[i].id === id) return D.POSES[i]; } return D.POSES[0]; }
/* 範本只有 15 個關節:脊椎 s1~s3 在腰與頸之間平均補(★ 13:19 脊椎多 3 節);臉方向點 fc 放在頭球正前方 */
function pzP2(id){ var P = pzPreset(id).j, o = {}, k, i, t; for(k in P){ if(P.hasOwnProperty(k)) o[k] = P[k]; }
  for(i = 1; i <= 3; i++){ t = i / 4; if(!o['s' + i]) o['s' + i] = [P.p[0] + (P.n[0] - P.p[0]) * t, P.p[1] + (P.n[1] - P.p[1]) * t]; } return o; }
function pzHeadR(W, hb){ if(hb > 0 && D.POSE_HB && D.POSE_HB[hb]){ var K = D.KINDS.skin, H = W * K.H / K.W; return H * D.POSE_HB_T / hb / 2; } return W * 0.075; }   /* ★ v1.5.3 幾頭身:頭的半徑跟著比例 */
/* ★ v1.5.3 某個頭身比例「站好」的關節(畫布像素,z=0)。hb=0 ⇒ 原本的站好範本 */
function pzStandHB(hb, W, H){
  var o = {}, k, P, Q = hb > 0 && D.POSE_HB ? D.POSE_HB[hb] : null, T, top, u, cx, ny, sy, hipY, fy, i, t;
  if(!Q){ P = pzP2('stand'); for(k in P){ if(P.hasOwnProperty(k)) o[k] = [P[k][0] * W, P[k][1] * H, 0]; } pzFixFc(o, W, 0); return o; }
  T = D.POSE_HB_T * H; fy = 0.92 * H; top = fy - T; u = T / hb; cx = W / 2;
  ny = top + u * (1 + Q.nk); sy = ny + u * Q.sd; hipY = fy - u * Q.lg;
  o.h = [cx, top + u / 2, 0]; o.n = [cx, ny, 0]; o.p = [cx, hipY - u * 0.1, 0];
  o.ls = [cx - u * Q.sh, sy, 0]; o.rs = [cx + u * Q.sh, sy, 0];
  o.le = [o.ls[0] - u * 0.07, sy + u * Q.ar / 2, 0]; o.re = [o.rs[0] + u * 0.07, sy + u * Q.ar / 2, 0];
  o.lh = [o.ls[0] - u * 0.11, sy + u * Q.ar, 0]; o.rh = [o.rs[0] + u * 0.11, sy + u * Q.ar, 0];
  o.lp = [cx - u * Q.hp, hipY, 0]; o.rp = [cx + u * Q.hp, hipY, 0];
  o.lk = [o.lp[0] - u * 0.02, hipY + u * Q.lg / 2, 0]; o.rk = [o.rp[0] + u * 0.02, hipY + u * Q.lg / 2, 0];
  o.lf = [o.lp[0] - u * 0.04, fy, 0]; o.rf = [o.rp[0] + u * 0.04, fy, 0];
  for(i = 1; i <= 3; i++){ t = i / 4; o['s' + i] = [cx, o.p[1] + (ny - o.p[1]) * t, 0]; }
  pzFixFc(o, W, hb); return o;
}
/* ★ v1.5.3 換身材比例:每節骨頭方向不變、長度換成新比例;腰的左右位置、腳底高度留在原地(已經在畫的作品也能換) */
function pzRetarget(j, hb, W, H){
  var St = pzStandHB(hb, W, H), o = {}, i, k, pa, d, ln, L, R = pzHeadR(W, hb), gy0 = Math.max(j.lf[1], j.rf[1]), dy;
  o.p = [j.p[0], j.p[1], j.p[2]];
  for(i = 1; i < D.POSE_ORD.length; i++){ k = D.POSE_ORD[i]; pa = D.POSE_PAR[k];
    L = k === 'fc' ? R : v3len(v3sub(St[k], St[pa]));
    d = j[k] && j[pa] ? v3sub(j[k], j[pa]) : v3sub(St[k], St[pa]); ln = v3len(d);
    if(ln < 1e-6){ d = v3sub(St[k], St[pa]); ln = v3len(d) || 1; }
    o[k] = [o[pa][0] + d[0] / ln * L, o[pa][1] + d[1] / ln * L, o[pa][2] + d[2] / ln * L]; }
  dy = gy0 - Math.max(o.lf[1], o.rf[1]);
  for(k in o){ if(o.hasOwnProperty(k)) o[k] = [Math.round(o[k][0] * 100) / 100, Math.round((o[k][1] + dy) * 100) / 100, Math.round(o[k][2] * 100) / 100]; }
  return o;
}
/* ★ v1.5.3 把整個人搬到某處:腰的左右 = x、腳底 = gy(換範本時留在原本的位置) */
function pzPlace(j, x, gy){ var dx = x - j.p[0], dy = gy - Math.max(j.lf[1], j.rf[1]), k; for(k in j){ if(j.hasOwnProperty(k)) j[k] = [j[k][0] + dx, j[k][1] + dy, j[k][2]]; } return j; }
/* 身體前方(視角或世界都可用):(左肩−右肩)×(頸−胸椎下) */
function pzFwd(J){ var a = v3sub(J.ls, J.rs), b = v3sub(J.n, J.s2 || J.p), f = v3cross(a, b), l = v3len(f) || 1; return [f[0] / l, f[1] / l, f[2] / l]; }
function pzFixFc(j, W, hb){ var f = pzFwd(j), R = pzHeadR(W, hb); j.fc = [j.h[0] + f[0] * R, j.h[1] + f[1] * R, j.h[2] + f[2] * R]; }
/* ★ v1.2.3 走路/奔跑:真 3D 範本(D.POSE_SAG)。從「站好」的骨頭出發逐節旋轉 ⇒ 骨頭長度完全不變,轉到任何角度都對。
   座標:x 右、y 下、z 朝鏡頭 = 人物正前方(正面視角時人物面向我們)。rx = 繞左右軸前後擺(正 = 往前)、ry = 繞直立軸扭轉。 */
function pzRotX(v, a){ var c = Math.cos(a), s = Math.sin(a); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; }
function pzRotY(v, a){ var c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; }
function pzFromSag(id, W, H){
  var C = D.POSE_SAG[id], S0 = pzFrom('stand', W, H), o = {}, i, k, pa, v, d2r = Math.PI / 180, ang, tw = (C.tw || 0) * d2r, lean = -(C.lean || 0) * d2r, gnd, cur, dy;
  var UP = { s1: 1, s2: 1, s3: 1, n: 1, h: 1, ls: 1, rs: 1 };
  o.p = [S0.p[0], S0.p[1], 0];
  for(i = 1; i < D.POSE_ORD.length; i++){ k = D.POSE_ORD[i]; pa = D.POSE_PAR[k]; if(k === 'fc') continue;
    v = [S0[k][0] - S0[pa][0], S0[k][1] - S0[pa][1], 0];
    if(k === 'lp' || k === 'rp') v = pzRotY(v, tw);   /* 骨盆:跨前那隻腳的髖往前 */
    else if(k === 'ls' || k === 'rs') v = pzRotX(pzRotY(v, -tw * 1.2), lean);   /* 肩膀反向扭(手跟腳相反) */
    else if(k === 'h') v = pzRotX(v, lean + (C.head || 0) * d2r);   /* 頭跟上身前傾,再抬頭看前面 */
    else if(UP[k]) v = pzRotX(v, lean);   /* 脊椎、脖子跟著前傾 */
    else { ang = k === 'lk' ? C.lt : k === 'lf' ? C.lt - C.lkf : k === 'rk' ? C.rt : k === 'rf' ? C.rt - C.rkf
             : k === 'le' ? C.la : k === 'lh' ? C.la + C.lef : k === 're' ? C.ra : k === 'rh' ? C.ra + C.ref : 0;
      v = pzRotX(v, (ang || 0) * d2r); }
    o[k] = [o[pa][0] + v[0], o[pa][1] + v[1], o[pa][2] + v[2]]; }
  /* 放回地面:最低的腳 = 站好時的腳底(奔跑騰空再抬高 air) */
  gnd = Math.max(S0.lf[1], S0.rf[1]); cur = Math.max(o.lf[1], o.rf[1]); dy = gnd - cur - (C.air || 0) * H;
  for(k in o){ if(o.hasOwnProperty(k)) o[k][1] += dy; }
  pzFixFc(o, W);
  return o;
}
/* ★ v1.5.3 範本 + 幾頭身:站好直接用該比例的站姿,其他範本先照原本比例做好再換比例 */
function pzFrom(id, W, H, hb){
  if(hb > 0 && D.POSE_HB && D.POSE_HB[hb]) return id === 'stand' || !id ? pzStandHB(hb, W, H) : pzRetarget(pzFrom0(id, W, H), hb, W, H);
  return pzFrom0(id, W, H);
}
function pzFrom0(id, W, H){
  if(D.POSE_SAG && D.POSE_SAG[id] && id !== 'stand') return pzFromSag(id, W, H);
  var R = pzP2('stand'), P = pzP2(id), zb = D.POSE_ZB[id] || {}, o = {}, i, k, pa, dx, dy, d, L, s, z;
  o.p = [P.p[0] * W, P.p[1] * H, 0];
  for(i = 1; i < D.POSE_ORD.length; i++){ k = D.POSE_ORD[i]; pa = D.POSE_PAR[k]; if(k === 'fc') continue;
    L = Math.sqrt(Math.pow((R[k][0] - R[pa][0]) * W, 2) + Math.pow((R[k][1] - R[pa][1]) * H, 2));
    dx = (P[k][0] - P[pa][0]) * W; dy = (P[k][1] - P[pa][1]) * H; d = Math.sqrt(dx * dx + dy * dy);
    if(d >= L - 0.5 || d < 0.01){ s = d < 0.01 ? 0 : L / d; z = d < 0.01 ? L : 0; } else { s = 1; z = Math.sqrt(L * L - d * d); }
    if(zb[k]) z = -z;
    o[k] = [o[pa][0] + dx * s, o[pa][1] + dy * s, o[pa][2] + z]; }
  pzFixFc(o, W);
  return o;
}
function pzEnsure(g, W, H){ var k, ok = !!(g.j && g.j.p && g.j.p.length === 3 && g.j.n && g.j.h), i, t;
  if(ok){ for(i = 1; i <= 3; i++){ t = i / 4; if(!(g.j['s' + i] && g.j['s' + i].length === 3)) g.j['s' + i] = [g.j.p[0] + (g.j.n[0] - g.j.p[0]) * t, g.j.p[1] + (g.j.n[1] - g.j.p[1]) * t, g.j.p[2] + (g.j.n[2] - g.j.p[2]) * t]; }
    if(!(g.j.fc && g.j.fc.length === 3)) pzFixFc(g.j, W, g.hb);
    for(k in D.POSE_PAR){ if(D.POSE_PAR.hasOwnProperty(k) && !(g.j[k] && g.j[k].length === 3)) ok = false; } }
  if(!ok) g.j = pzFrom(g.id || 'stand', W, H, g.hb);
  if(typeof g.yw !== 'number') g.yw = 0; if(typeof g.pt !== 'number') g.pt = 0; if(!(g.zm > 0)) g.zm = 1; }
/* 視角:以腰 p 為中心,先左右轉 yw、再上下俯仰 pt、再拉近拉遠 zm;正交投影(畫面 x,y = 視角空間 x,y)。zm 只改看的大小,不改姿勢 */
function pzVw(g){
  var a = g.yw * Math.PI / 180, b = g.pt * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), c = g.j.p, m = g.zm > 0 ? g.zm : 1;
  return {
    f: function(w){ var x = w[0] - c[0], y = w[1] - c[1], z = w[2] - c[2], x1 = x * ca + z * sa, z1 = -x * sa + z * ca; return [x1 * m + c[0], (y * cb - z1 * sb) * m + c[1], (y * sb + z1 * cb) * m + c[2]]; },
    inv: function(v){ var x1 = (v[0] - c[0]) / m, y2 = (v[1] - c[1]) / m, z2 = (v[2] - c[2]) / m, y = y2 * cb + z2 * sb, z1 = -y2 * sb + z2 * cb; return [x1 * ca - z1 * sa + c[0], y + c[1], x1 * sa + z1 * ca + c[2]]; } };
}
function pzAll(g){ var vw = pzVw(g), V = {}, k; for(k in g.j){ if(g.j.hasOwnProperty(k)) V[k] = vw.f(g.j[k]); } return V; }
function pzBack(g, V){ var vw = pzVw(g), k, w; for(k in V){ if(V.hasOwnProperty(k)){ w = vw.inv(V[k]); g.j[k] = [Math.round(w[0] * 100) / 100, Math.round(w[1] * 100) / 100, Math.round(w[2] * 100) / 100]; } } }
function pzKids(k){ var o = [], i, q, c; for(i = 0; i < D.POSE_ORD.length; i++){ q = D.POSE_ORD[i]; c = q; while(c && c !== k) c = D.POSE_PAR[c]; if(c === k) o.push(q); } return o; }
/* 拖某個關節時:繞哪個點轉(piv)、哪些關節跟著動(set) */
function pzRig(k){
  if(k === 'ls' || k === 'rs') return { piv: 'n', set: pzKids('ls').concat(pzKids('rs')) };
  if(k === 'lp' || k === 'rp') return { piv: 'p', set: pzKids('lp').concat(pzKids('rp')) };
  return { piv: D.POSE_PAR[k], set: pzKids(k) };
}
function v3sub(a, b){ return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function v3len(a){ return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); }
function v3cross(a, b){ return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
/* 把 V[set] 繞 V[piv] 轉,讓 u 方向轉到 v 方向(Rodrigues) */
function pzTurn(V, piv, set, u, v){
  var lu = v3len(u), lv = v3len(v), ax, la, cs, sn, i, q, P = V[piv], r, kx, d;
  if(lu < 1e-6 || lv < 1e-6) return;
  ax = v3cross(u, v); la = v3len(ax); cs = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (lu * lv);
  if(la < 1e-9) return;
  sn = la / (lu * lv); ax = [ax[0] / la, ax[1] / la, ax[2] / la];
  for(i = 0; i < set.length; i++){ q = set[i]; r = v3sub(V[q], P); kx = v3cross(ax, r); d = ax[0] * r[0] + ax[1] * r[1] + ax[2] * r[2];
    V[q] = [P[0] + r[0] * cs + kx[0] * sn + ax[0] * d * (1 - cs), P[1] + r[1] * cs + kx[1] * sn + ax[1] * d * (1 - cs), P[2] + r[2] * cs + kx[2] * sn + ax[2] * d * (1 - cs)]; }
}
/* 拖關節 k 到畫面點 (tx,ty) */
function pzDragTo(g, k, tx, ty){
  var V = pzAll(g), rg, P, u, L, dx, dy, d2, v, i, q;
  if(k === 'p'){ dx = tx - V.p[0]; dy = ty - V.p[1]; for(q in V){ if(V.hasOwnProperty(q)){ V[q][0] += dx; V[q][1] += dy; } }
    var vw0 = pzVw(g), np = vw0.inv(V.p); /* 整個人平移:世界座標直接加上同樣的位移(視角中心跟著腰走) */
    var dw = v3sub(np, g.j.p); for(q in g.j){ if(g.j.hasOwnProperty(q)) g.j[q] = [Math.round((g.j[q][0] + dw[0]) * 10) / 10, Math.round((g.j[q][1] + dw[1]) * 10) / 10, Math.round((g.j[q][2] + dw[2]) * 10) / 10]; }
    return; }
  rg = pzRig(k); P = V[rg.piv]; u = v3sub(V[k], P); L = v3len(u);
  dx = tx - P[0]; dy = ty - P[1]; d2 = dx * dx + dy * dy; if(d2 < 1 || L < 1) return;
  if(d2 >= L * L){ i = L / Math.sqrt(d2); v = [dx * i, dy * i, 0]; } else v = [dx, dy, (u[2] >= 0 ? 1 : -1) * Math.sqrt(L * L - d2)];
  pzTurn(V, rg.piv, rg.set, u, v); pzBack(g, V);
}
/* 把向量 r 繞單位軸 ax 轉 ang(弧度) */
function v3rot(r, ax, ang){ var cs = Math.cos(ang), sn = Math.sin(ang), kx = v3cross(ax, r), d = ax[0] * r[0] + ax[1] * r[1] + ax[2] * r[2];
  return [r[0] * cs + kx[0] * sn + ax[0] * d * (1 - cs), r[1] * cs + kx[1] * sn + ax[1] * d * (1 - cs), r[2] * cs + kx[2] * sn + ax[2] * d * (1 - cs)]; }
/* ★ 13:20 向前/向後:選到的那一節往鏡頭(前)或遠離鏡頭(後)轉 15°;選到 ✥ 腰 = 整個人往前/往後傾 */
function pzNudge(g, k, fwd){
  var V = pzAll(g), ang = 15 * Math.PI / 180, rg, P, u, ax, la, a1, a2, v1, v2, set, i, q, r, pick;
  if(k === 'p'){ P = V.p; set = []; for(q in V){ if(V.hasOwnProperty(q) && q !== 'p') set.push(q); }
    ax = [1, 0, 0]; v1 = v3rot(v3sub(V.h, P), ax, ang); pick = (v1[2] > (V.h[2] - P[2])) === !!fwd ? ang : -ang;
    for(i = 0; i < set.length; i++){ q = set[i]; r = v3rot(v3sub(V[q], P), ax, pick); V[q] = [P[0] + r[0], P[1] + r[1], P[2] + r[2]]; }
    pzBack(g, V); return true; }
  rg = pzRig(k); P = V[rg.piv]; u = v3sub(V[k], P);
  ax = v3cross(u, [0, 0, 1]); la = v3len(ax); if(la < 1e-6){ ax = [1, 0, 0]; } else ax = [ax[0] / la, ax[1] / la, ax[2] / la];
  v1 = v3rot(u, ax, ang); v2 = v3rot(u, ax, -ang); a1 = fwd ? v1[2] : -v1[2]; a2 = fwd ? v2[2] : -v2[2];
  if(Math.max(a1, a2) <= (fwd ? u[2] : -u[2]) + 1e-6) return false;   /* 已經正對(或背對)鏡頭了 */
  pzTurn(V, rg.piv, rg.set, u, a1 >= a2 ? v1 : v2); pzBack(g, V); return true;
}
function pzMirror(g){ var cx = g.j.p[0], o = {}, k, s;
  for(k in g.j){ if(g.j.hasOwnProperty(k)){ s = k.charAt(0) === 'l' ? 'r' + k.slice(1) : (k.charAt(0) === 'r' ? 'l' + k.slice(1) : k); o[s] = [2 * cx - g.j[k][0], g.j[k][1], g.j[k][2]]; } }
  g.j = o; g.yw = -g.yw; }
/* 畫人偶:遠的先畫、近的後畫;左半邊藍、右半邊橘,讓轉身時分得出左右;近的粗一點、遠的淡一點;頭上的眼睛標出臉朝哪 */
function pzDraw(x, g, W, H, edit){
  var V = pzAll(g), items = [], i, b, a0, a1, zc = V.p[2], dep, it, k, ZM = g.zm > 0 ? g.zm : 1, R = pzHeadR(W, g.hb) * ZM;
  var TH = { s1: 0.05, s2: 0.05, s3: 0.05, n: 0.04, h: 0.03, ls: 0.026, rs: 0.026, le: 0.034, re: 0.034, lh: 0.028, rh: 0.028, lp: 0.03, rp: 0.03, lk: 0.046, rk: 0.046, lf: 0.038, rf: 0.038, sh: 0.03 };
  function col(k){ return k.charAt(0) === 'l' ? '#2f7de1' : (k.charAt(0) === 'r' ? '#f0811f' : '#7a5cd6'); }
  function dsc(z){ return Math.max(0.75, Math.min(1.3, 1 + (z - zc) / (H * 1.4))); }
  /* ★ v1.5.9 素描線稿畫風(預設;g.st === 'color' = 舊的彩色人偶)。學人體姿勢練習圖的畫法:
     ① 一個身體部位(軀幹+脖子、一整隻手、一整隻腳)先描粗黑邊、再填白 ⇒ 只留外輪廓,部位裡面的接縫不見,看起來是一筆畫出來的身體;
     ② 前面的部位白底蓋住後面的 ⇒ 前後關係一看就懂;③ 紅色輔助線:頭的十字線、身體前中線、內褲線;灰色細線:胸廓下緣、肩肘膝關節圈。 */
  var LN = g.st !== 'color' && !g.flat, LNG = null, LW = Math.max(2.5, W * 0.0052 * Math.min(1.4, ZM));
  var nkI = [], hdIt = null;   /* ★ v1.635.0 下巴在前(g.cf):身體+脖子那幾塊(nkI)、頭(hdIt) */
  function lnGroup(){ var G = { parts: [], joints: [], guides: [] }; items.push({ z: 0, g: G, f: function(){ var q, j2, P2;
      x.save(); x.lineJoin = 'round'; x.lineCap = 'round';
      x.strokeStyle = '#333333'; x.lineWidth = LW * 2;
      for(q = 0; q < G.parts.length; q++){ P2 = G.parts[q].pts; x.beginPath(); x.moveTo(P2[0][0], P2[0][1]); for(j2 = 1; j2 < P2.length; j2++) x.lineTo(P2[j2][0], P2[j2][1]); x.closePath(); x.stroke(); }
      x.fillStyle = '#fffdf8';
      for(q = 0; q < G.parts.length; q++){ P2 = G.parts[q].pts; x.beginPath(); x.moveTo(P2[0][0], P2[0][1]); for(j2 = 1; j2 < P2.length; j2++) x.lineTo(P2[j2][0], P2[j2][1]); x.closePath(); x.fill(); }
      x.strokeStyle = 'rgba(70,70,70,.55)'; x.lineWidth = LW * 0.6;
      for(q = 0; q < G.joints.length; q++){ x.beginPath(); x.arc(G.joints[q][0][0], G.joints[q][0][1], G.joints[q][1], 0, Math.PI * 2); x.stroke(); }
      for(q = 0; q < G.guides.length; q++) G.guides[q]();
      x.restore(); } }); return G; }
  /* 只畫朝著你的那一半(背面不畫,線稿比較乾淨) */
  function lnVis(ring, C, colr, wd){ var q, P0, P1; x.strokeStyle = colr; x.lineWidth = wd; x.beginPath();
    for(q = 0; q < ring.length; q++){ P0 = ring[q]; P1 = ring[(q + 1) % ring.length]; if((P0[2] + P1[2]) / 2 - C[2] >= 0){ x.moveTo(P0[0], P0[1]); x.lineTo(P1[0], P1[1]); } } x.stroke(); }
  function shade(z){ return Math.max(0.45, Math.min(1, 0.75 + (z - zc) / (H * 0.8))); }
  /* ★ v1.5.4 地板:腳底高度一塊有格線的地板,跟著視角轉 ⇒ 看得出人站在空間裡、轉到哪個方向 */
  var gy = Math.max(g.j.lf[1], g.j.rf[1]) + W * 0.02, vw = pzVw(g), gp = [], n, FL = W * 0.34, NG = 6, gq, ga, gb2;
  function fp(ax, az){ return vw.f([g.j.p[0] + ax, gy, g.j.p[2] + az]); }
  x.save(); gp = [fp(-FL, -FL), fp(FL, -FL), fp(FL, FL), fp(-FL, FL)];
  x.beginPath(); x.moveTo(gp[0][0], gp[0][1]); for(n = 1; n < 4; n++) x.lineTo(gp[n][0], gp[n][1]); x.closePath(); x.fillStyle = 'rgba(40,40,90,.07)'; x.fill();
  x.lineWidth = Math.max(1.5, W * 0.0025); x.strokeStyle = 'rgba(40,40,90,.20)';
  for(n = 0; n <= NG; n++){ gq = -FL + n / NG * FL * 2; ga = fp(gq, -FL); gb2 = fp(gq, FL); x.beginPath(); x.moveTo(ga[0], ga[1]); x.lineTo(gb2[0], gb2[1]); x.stroke(); ga = fp(-FL, gq); gb2 = fp(FL, gq); x.beginPath(); x.moveTo(ga[0], ga[1]); x.lineTo(gb2[0], gb2[1]); x.stroke(); }
  ga = fp(0, FL * 0.55); gb2 = fp(0, FL * 0.95); x.beginPath(); x.moveTo(ga[0], ga[1]); x.lineTo(gb2[0], gb2[1]); x.strokeStyle = 'rgba(214,51,108,.45)'; x.lineWidth = Math.max(2.5, W * 0.005); x.stroke();   /* 紅線 = 人物正前方 */
  gp = []; for(n = 0; n < 28; n++) gp.push(vw.f([(g.j.lf[0] + g.j.rf[0]) / 2 + Math.cos(n / 28 * Math.PI * 2) * W * 0.12, gy, (g.j.lf[2] + g.j.rf[2]) / 2 + Math.sin(n / 28 * Math.PI * 2) * W * 0.12]));
  x.beginPath(); x.moveTo(gp[0][0], gp[0][1]); for(n = 1; n < gp.length; n++) x.lineTo(gp[n][0], gp[n][1]); x.closePath(); x.fillStyle = 'rgba(40,40,90,.13)'; x.fill(); x.restore();
  /* 身體板:胸(兩肩 → 胸椎下)、腰臀(腰椎 → 兩髖),脊椎彎時兩塊跟著彎 */
  /* ★ 13:24 老師「骨架模型用 3D 建模」:四肢 = 有明暗的圓柱(垂直骨頭方向的漸層,光從左上來)、關節 = 立體球、身體 = 有明暗的軀幹塊 */
  function pal(k){ var c = k.charAt(0); return c === 'l' ? ['#1b4c96', '#3d8af0', '#cfe3ff'] : (c === 'r' ? ['#9a4a08', '#f28a2a', '#ffe0c2'] : ['#45308f', '#8467e0', '#e6ddff']); }
  function ball(P, r, k, zz){ if(LN && LNG){ LNG.joints.push([P, r]); return; } items.push({ z: zz + 0.01, f: function(){ var p3 = pal(k), gb = x.createRadialGradient(P[0] - r * 0.4, P[1] - r * 0.45, r * 0.1, P[0], P[1], r);
    gb.addColorStop(0, p3[2]); gb.addColorStop(0.5, p3[1]); gb.addColorStop(1, p3[0]); x.globalAlpha = shade(zz); x.beginPath(); x.arc(P[0], P[1], r, 0, Math.PI * 2); x.fillStyle = gb; x.fill(); x.globalAlpha = 1; } }); }
  function plate(pts, zz, al){ items.push({ z: zz, f: function(){ var q, mnx = 1e9, mny = 1e9, mxx = -1e9, mxy = -1e9, gp2;
    for(q = 0; q < pts.length; q++){ mnx = Math.min(mnx, pts[q][0]); mny = Math.min(mny, pts[q][1]); mxx = Math.max(mxx, pts[q][0]); mxy = Math.max(mxy, pts[q][1]); }
    gp2 = x.createLinearGradient(mnx, mny, mxx, mxy); gp2.addColorStop(0, 'rgba(230,221,255,' + (al + 0.25) + ')'); gp2.addColorStop(0.55, 'rgba(132,103,224,' + (al + 0.15) + ')'); gp2.addColorStop(1, 'rgba(69,48,143,' + (al + 0.2) + ')');
    x.globalAlpha = shade(zz); x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for(q = 1; q < pts.length; q++) x.lineTo(pts[q][0], pts[q][1]); x.closePath(); x.fillStyle = gp2; x.fill();
    x.lineWidth = Math.max(2, W * 0.004); x.strokeStyle = 'rgba(69,48,143,.55)'; x.stroke(); x.globalAlpha = 1; } }); }
  var hs = [(V.ls[0] - V.rs[0]) / 2, (V.ls[1] - V.rs[1]) / 2, (V.ls[2] - V.rs[2]) / 2], hp = [(V.lp[0] - V.rp[0]) / 2, (V.lp[1] - V.rp[1]) / 2, (V.lp[2] - V.rp[2]) / 2];
  /* ★ v1.5.4 立體身體:胸腔 = 上寬下窄的蛋形、骨盆 = 圓角盒子;外圈有明暗,再畫一圈「腰帶線」和一條「前中線」(朝你的實線、背面淡虛線)⇒ 看得出身體朝哪、轉了多少 */
  function vol(B, zz, rgbL, rgbM, rgbD){ items.push({ z: zz, f: function(){ var H2 = sqHull(B), q, mnx = 1e9, mny = 1e9, mxx = -1e9, mxy = -1e9, gv, cz = B.C, t, P0, P1, l0, vis;
    for(q = 0; q < H2.length; q++){ mnx = Math.min(mnx, H2[q][0]); mny = Math.min(mny, H2[q][1]); mxx = Math.max(mxx, H2[q][0]); mxy = Math.max(mxy, H2[q][1]); }
    gv = x.createRadialGradient(mnx + (mxx - mnx) * 0.32, mny + (mxy - mny) * 0.28, (mxx - mnx) * 0.05, (mnx + mxx) / 2, (mny + mxy) / 2, Math.max(mxx - mnx, mxy - mny) * 0.62);
    gv.addColorStop(0, 'rgba(' + rgbL + ',.62)'); gv.addColorStop(0.55, 'rgba(' + rgbM + ',.42)'); gv.addColorStop(1, 'rgba(' + rgbD + ',.55)');
    x.globalAlpha = shade(zz); x.beginPath(); x.moveTo(H2[0][0], H2[0][1]); for(q = 1; q < H2.length; q++) x.lineTo(H2[q][0], H2[q][1]); x.closePath(); x.fillStyle = gv; x.fill();
    x.lineWidth = Math.max(2, W * 0.004); x.strokeStyle = 'rgba(' + rgbD + ',.7)'; x.stroke();
    function loop(fn, colr){ var prev = null, pv = null, a2; for(q = 0; q <= 40; q++){ t = q / 40 * Math.PI * 2; a2 = sqTo(B, fn(t)); vis = a2[2] - cz[2] >= -1;
      if(prev){ x.beginPath(); x.moveTo(prev[0], prev[1]); x.lineTo(a2[0], a2[1]); if(vis && pv){ x.setLineDash([]); x.globalAlpha = shade(zz) * 0.9; x.lineWidth = Math.max(2, W * 0.0045); } else { x.setLineDash([4, 5]); x.globalAlpha = shade(zz) * 0.3; x.lineWidth = Math.max(1.2, W * 0.0025); } x.strokeStyle = colr; x.stroke(); }
      prev = a2; pv = vis; } x.setLineDash([]); x.globalAlpha = 1; }
    loop(function(t2){ return sqLocal(B, t2, 0); }, 'rgb(' + rgbD + ')');   /* 腰帶線(水平一圈) */
    loop(function(t2){ var l2 = sqLocal(B, Math.PI / 2, t2); return [0, l2[1], Math.cos(t2) >= 0 ? Math.abs(l2[2]) : -Math.abs(l2[2])]; }, '#d6336c');   /* 前中線(直的一圈,前面是紅線) */
  } }); }
  /* ★ v1.5.5(老師「身體不要像氣球,要像真人,至少像小木偶人」)素描用木頭人偶畫法:
     胸腔 = 上寬下窄、前後扁的圓角斷面一層層疊起來(肩膀頂端收圓)、腹部 = 細一點的柱子、骨盆 = 上寬下收到胯下的「內褲形」;
     四肢 = 靠身體粗、往末端變細的圓柱(大腿最粗、手腕腳踝最細),再加手掌板、腳掌塊。粗細都用「真的」肩寬/髖寬(不受視角縮短),
     所以三頭身到七頭身、轉到任何角度都對。斷面線(實線 = 朝你、虛線 = 背面)和紅色前中線看得出身體朝哪。 */
  if(!g.flat){
    var wj = g.j, SW = v3len(v3sub(wj.ls, wj.rs)) / 2 * ZM, HW = v3len(v3sub(wj.lp, wj.rp)) / 2 * ZM, fw0 = pzFwd(V);
    var msh = [(V.ls[0] + V.rs[0]) / 2, (V.ls[1] + V.rs[1]) / 2, (V.ls[2] + V.rs[2]) / 2], mhp = [(V.lp[0] + V.rp[0]) / 2, (V.lp[1] + V.rp[1]) / 2, (V.lp[2] + V.rp[2]) / 2];
    var PH = v3len(v3sub(wj.s1, [(wj.lp[0] + wj.rp[0]) / 2, (wj.lp[1] + wj.rp[1]) / 2, (wj.lp[2] + wj.rp[2]) / 2])) * ZM;
    var hull2 = function(P){ var lo = [], up = [], q, cr = function(o, a2, b2){ return (a2[0] - o[0]) * (b2[1] - o[1]) - (a2[1] - o[1]) * (b2[0] - o[0]); };
      P = P.slice().sort(function(p, q2){ return p[0] - q2[0] || p[1] - q2[1]; });
      for(q = 0; q < P.length; q++){ while(lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], P[q]) <= 0) lo.pop(); lo.push(P[q]); }
      for(q = P.length - 1; q >= 0; q--){ while(up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], P[q]) <= 0) up.pop(); up.push(P[q]); }
      lo.pop(); up.pop(); return lo.concat(up); };
    var ad = function(P, v, m){ return [P[0] + v[0] * m, P[1] + v[1] * m, P[2] + v[2] * m]; };
    var lerp3 = function(a2, b2, t){ return [a2[0] + (b2[0] - a2[0]) * t, a2[1] + (b2[1] - a2[1]) * t, a2[2] + (b2[2] - a2[2]) * t]; };
    /* 一節身體:secs = [{C 中心, a 半寬, c 半厚, sq 方的程度}],A = {X 左右, Z 前後} 視角空間單位軸;line = 要畫斷面線的那幾層 */
    var solid = function(secs, A, line){ var rings = [], pts = [], q, n, th, e, R2, zz = 0;
      for(q = 0; q < secs.length; q++){ e = 2 / (secs[q].sq || 2.6); R2 = [];
        for(n = 0; n < 32; n++){ th = n / 32 * Math.PI * 2; var lx = secs[q].a * spw(Math.cos(th), e), lz = secs[q].c * spw(Math.sin(th), e);
          R2.push(ad(ad(secs[q].C, A.X, lx), A.Z, lz)); pts.push([R2[n][0], R2[n][1]]); }
        rings.push(R2); zz += secs[q].C[2]; }
      zz /= secs.length;
      if(LN && LNG){ LNG.parts.push({ pts: hull2(pts), zz: zz }); return { rings: rings, secs: secs, A: A }; }   /* ★ v1.5.9 */
      items.push({ z: zz, f: function(){ var H2 = hull2(pts), i2, mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9, gv, j2, P0, P1, vis, Cq;
        for(i2 = 0; i2 < H2.length; i2++){ mnx = Math.min(mnx, H2[i2][0]); mxx = Math.max(mxx, H2[i2][0]); mny = Math.min(mny, H2[i2][1]); mxy = Math.max(mxy, H2[i2][1]); }
        gv = x.createLinearGradient(mnx, mny, mxx, mxy); gv.addColorStop(0, 'rgba(236,228,255,.78)'); gv.addColorStop(0.5, 'rgba(150,124,232,.62)'); gv.addColorStop(1, 'rgba(76,54,150,.72)');
        x.globalAlpha = shade(zz); x.beginPath(); x.moveTo(H2[0][0], H2[0][1]); for(i2 = 1; i2 < H2.length; i2++) x.lineTo(H2[i2][0], H2[i2][1]); x.closePath(); x.fillStyle = gv; x.fill();
        x.lineJoin = 'round'; x.lineWidth = Math.max(2, W * 0.004); x.strokeStyle = 'rgba(60,40,130,.8)'; x.stroke();
        for(i2 = 0; i2 < line.length; i2++){ var Rg = rings[line[i2]]; Cq = secs[line[i2]].C;
          for(j2 = 0; j2 < Rg.length; j2++){ P0 = Rg[j2]; P1 = Rg[(j2 + 1) % Rg.length]; vis = (P0[2] + P1[2]) / 2 - Cq[2] >= 0;
            x.beginPath(); x.moveTo(P0[0], P0[1]); x.lineTo(P1[0], P1[1]); x.setLineDash(vis ? [] : [4, 5]); x.globalAlpha = shade(zz) * (vis ? 0.75 : 0.25); x.lineWidth = vis ? Math.max(1.8, W * 0.0035) : Math.max(1.2, W * 0.002); x.strokeStyle = '#3b2a80'; x.stroke(); } }
        x.setLineDash([]);
        if(A.Z[2] > -0.25){ x.beginPath(); for(i2 = 0; i2 < secs.length; i2++){ P0 = ad(secs[i2].C, A.Z, secs[i2].c); if(i2) x.lineTo(P0[0], P0[1]); else x.moveTo(P0[0], P0[1]); }
          x.globalAlpha = shade(zz) * 0.85; x.lineWidth = Math.max(2, W * 0.004); x.strokeStyle = '#d6336c'; x.stroke(); }   /* 前中線 */
        x.globalAlpha = 1; } }); };
    /* 四肢:A→B 漸細的圓柱(兩端圓的外切) */
    var tube = function(A, B, r0, r1, k2){ var zz = (A[2] + B[2]) / 2;
      if(LN && LNG){ var Pt = [], nt2, tt, sct = dsc(zz); for(nt2 = 0; nt2 < 20; nt2++){ tt = nt2 / 20 * Math.PI * 2; Pt.push([A[0] + Math.cos(tt) * r0 * sct, A[1] + Math.sin(tt) * r0 * sct]); Pt.push([B[0] + Math.cos(tt) * r1 * sct, B[1] + Math.sin(tt) * r1 * sct]); } LNG.parts.push({ pts: hull2(Pt), zz: zz }); return; }   /* ★ v1.5.9 */
      items.push({ z: zz, f: function(){ var P = [], n, t, sc2 = dsc(zz), gc, p3 = pal(k2), dx = B[0] - A[0], dy = B[1] - A[1], ln = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / ln, ny = dx / ln, H2, i2, mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, wm = Math.max(r0, r1) * sc2;
      for(n = 0; n < 20; n++){ t = n / 20 * Math.PI * 2; P.push([A[0] + Math.cos(t) * r0 * sc2, A[1] + Math.sin(t) * r0 * sc2]); P.push([B[0] + Math.cos(t) * r1 * sc2, B[1] + Math.sin(t) * r1 * sc2]); }
      H2 = hull2(P); if(nx + ny > 0){ nx = -nx; ny = -ny; }
      gc = x.createLinearGradient(mx + nx * wm, my + ny * wm, mx - nx * wm, my - ny * wm); gc.addColorStop(0, p3[2]); gc.addColorStop(0.4, p3[1]); gc.addColorStop(1, p3[0]);
      x.globalAlpha = shade(zz); x.beginPath(); x.moveTo(H2[0][0], H2[0][1]); for(i2 = 1; i2 < H2.length; i2++) x.lineTo(H2[i2][0], H2[i2][1]); x.closePath(); x.fillStyle = gc; x.fill();
      x.lineJoin = 'round'; x.lineWidth = Math.max(1.5, W * 0.003); x.strokeStyle = 'rgba(40,30,90,.55)'; x.stroke(); x.globalAlpha = 1; } }); };
    /* 胸腔:從胸椎下 s2 往上到肩膀線,再往上一點收圓(肩膀頂) */
    var cA = sqAxes(v3sub(V.ls, V.rs), v3sub(msh, V.s2), fw0), cv2 = v3sub(msh, V.s2), cP = function(t){ return ad(ad(V.s2, cv2, t), cA.Z, SW * 0.06); };
    var TG = LN ? (LNG = lnGroup()) : null;   /* ★ v1.5.9 軀幹+脖子+斜方肌 = 一個輪廓 */
    nkI.push(items.length - (LN ? 1 : 0));   /* ★ v1.635.0 線稿 = 軀幹輪廓那一組;彩色 = 接下來的胸腔 */
    var chS = solid([ { C: cP(-0.1), a: SW * 0.66, c: SW * 0.40, sq: 2.6 }, { C: cP(0.35), a: SW * 0.86, c: SW * 0.56, sq: 2.8 }, { C: cP(0.75), a: SW * 1.02, c: SW * 0.56, sq: 3.0 },
            { C: cP(1.02), a: SW * 1.06, c: SW * 0.42, sq: 3.2 }, { C: cP(1.16), a: SW * 0.80, c: SW * 0.32, sq: 2.6 } ], cA, [0, 2]);
    /* 腹部:胸腔和骨盆中間細一點的柱子(可以看出腰在扭) */
    var pA = sqAxes(v3sub(V.lp, V.rp), v3sub(V.s1, mhp), fw0), aA = sqAxes(lerp3(v3sub(V.lp, V.rp), v3sub(V.ls, V.rs), 0.5), v3sub(V.s2, V.s1), fw0);
    if(LN) solid([ { C: ad(cP(-0.1), cA.Z, 0), a: SW * 0.66, c: SW * 0.40, sq: 2.6 }, { C: lerp3(V.s1, V.s2, 0.5), a: Math.max(SW * 0.58, HW * 1.1), c: SW * 0.38, sq: 2.4 }, { C: ad(ad(mhp, pA.Y, PH * 0.95), pA.Z, HW * 0.05), a: Math.max(HW * 1.28, SW * 0.6), c: HW * 0.80, sq: 3.0 } ], aA, []);   /* ★ v1.5.9 線稿:腹部直接接起胸廓下緣和骨盆上緣 ⇒ 腰線順順的,不會一階一階 */
    else solid([ { C: lerp3(V.s1, V.s2, -0.1), a: Math.max(SW * 0.55, HW * 1.05), c: SW * 0.38, sq: 2.4 }, { C: lerp3(V.s1, V.s2, 0.6), a: SW * 0.56, c: SW * 0.37, sq: 2.4 } ], aA, []);
    /* 骨盆:上緣在腰椎 s1,兩側最寬在髖關節,往下收到胯下(像內褲的形狀) */
    var pY = function(m){ return ad(mhp, pA.Y, m); };
    var pvS = solid([ { C: ad(pY(PH * 0.95), pA.Z, HW * 0.05), a: Math.max(HW * 1.28, SW * 0.6), c: HW * 0.80, sq: 3.0 }, { C: pY(PH * 0.4), a: Math.max(HW * 1.5, SW * 0.7), c: HW * 1.0, sq: 3.2 },
            { C: pY(-HW * 0.1), a: Math.max(HW * 1.45, SW * 0.68), c: HW * 0.88, sq: 3.0 }, { C: ad(pY(-HW * 0.55), pA.Z, HW * 0.08), a: HW * 0.95, c: HW * 0.66, sq: 2.6 }, { C: ad(pY(-HW * 0.9), pA.Z, HW * 0.12), a: HW * 0.42, c: HW * 0.40, sq: 2.2 } ], pA, [1]);
    /* ★ v1.5.7(老師「上斜方肌要有線條呈現,否則會覺得脖子太長」)上斜方肌:從脖子約 1/3 高的兩側,斜斜往下接到兩邊肩膀頂端。
       用兩層斷面(脖子那層細、肩膀那層寬)包起來 ⇒ 正面看是兩條從脖子斜到肩膀的線,側面看是頸後往下的斜坡;脖子露出來的長度跟真人一樣。 */
    var nTop = ad(lerp3(V.n, V.h, typeof g.tz === "number" ? Math.max(0, Math.min(0.8, g.tz)) : 0.32), cA.Z, -SW * 0.04);   /* ★ v1.5.8 高低可調(脖子的 0~80% 高,預設 32%) */
    var nkT = items.length;   /* ★ v1.635.0 彩色人偶:斜方肌、脖子 */
    solid([ { C: nTop, a: SW * 0.27, c: SW * 0.22, sq: 2.4 }, { C: ad(ad(cP(1.0), cA.Y, SW * 0.10), cA.Z, -SW * 0.05), a: SW * 0.98, c: SW * 0.36, sq: 2.6 } ], cA, []);
    /* 脖子 */
    tube(V.n, lerp3(V.n, V.h, 0.55), SW * 0.24, SW * 0.22, 'm');
    if(!LN) for(i = nkT; i < items.length; i++) nkI.push(i);
    if(TG && chS && pvS) TG.guides.push(function(){ var q, P0, n0, L, Rr, Cb, cl, cr;
      lnVis(chS.rings[0], chS.secs[0].C, 'rgba(70,70,70,.6)', LW * 0.6);   /* 胸廓下緣 */
      x.strokeStyle = '#e0524a'; x.lineWidth = LW * 0.7;
      if(chS.A.Z[2] > 0.15){ x.beginPath(); for(q = 0; q < 4; q++){ P0 = ad(chS.secs[q].C, chS.A.Z, chS.secs[q].c); if(q) x.lineTo(P0[0], P0[1]); else x.moveTo(P0[0], P0[1]); } x.stroke(); }   /* 胸前中線 */
      if(Math.abs(pvS.A.Z[2]) > 0.12){ n0 = pvS.A.Z[2] >= 0 ? 8 : 24;   /* 內褲線:朝你的那一面(正面或背面) */
        L = pvS.rings[1][(n0 + 5) % 32]; Rr = pvS.rings[1][(n0 + 27) % 32]; Cb = pvS.rings[4][n0]; cl = pvS.rings[3][(n0 + 3) % 32]; cr = pvS.rings[3][(n0 + 29) % 32];
        x.beginPath(); x.moveTo(L[0], L[1]); x.quadraticCurveTo(cl[0], cl[1], Cb[0], Cb[1]); x.quadraticCurveTo(cr[0], cr[1], Rr[0], Rr[1]); x.stroke();
        if(pvS.A.Z[2] > 0.12){ x.beginPath(); P0 = ad(pvS.secs[0].C, pvS.A.Z, pvS.secs[0].c); x.moveTo(P0[0], P0[1]); P0 = ad(pvS.secs[2].C, pvS.A.Z, pvS.secs[2].c); x.lineTo(P0[0], P0[1]); x.stroke(); } }   /* 肚子中線 */
    });
    /* 手臂、腿:靠身體粗、往末端細;關節球跟粗細一致 */
    ['l', 'r'].forEach(function(sd){
      if(LN) LNG = lnGroup();   /* ★ v1.5.9 一整隻手臂(上臂+前臂+手掌)= 一個輪廓 */
      tube(V[sd + 's'], V[sd + 'e'], SW * 0.27, SW * 0.19, sd + 's'); tube(V[sd + 'e'], V[sd + 'h'], SW * 0.20, SW * 0.13, sd + 'e');
      /* 手掌:沿著前臂方向伸出去的扁板 */
      tube(V[sd + 'h'], ad(V[sd + 'h'], v3sub(V[sd + 'h'], V[sd + 'e']), 0.36), SW * 0.14, SW * 0.11, sd + 'h');
      if(LN){ ball(V[sd + 's'], SW * 0.27 * dsc(V[sd + 's'][2]), sd + 's', V[sd + 's'][2]); ball(V[sd + 'e'], SW * 0.19 * dsc(V[sd + 'e'][2]), sd + 'e', V[sd + 'e'][2]); }
      if(LN) LNG = lnGroup();   /* 一整隻腳(大腿+小腿+腳掌)= 一個輪廓 */
      tube(V[sd + 'p'], V[sd + 'k'], HW * 0.66, HW * 0.40, sd + 'p'); tube(V[sd + 'k'], V[sd + 'f'], HW * 0.44, HW * 0.22, sd + 'k');
      /* 腳掌:從腳踝往身體正前方(貼地)伸出去 */
      var fF = pzFwd(wj), fl2 = Math.sqrt(fF[0] * fF[0] + fF[2] * fF[2]) || 1, vwF = pzVw(g), Lf = v3len(v3sub(wj[sd + 'k'], wj[sd + 'f'])) * 0.42, fo = wj[sd + 'f'];
      fF = [fF[0] / fl2, 0, fF[2] / fl2];
      tube(vwF.f([fo[0] - fF[0] * Lf * 0.22, fo[1] + Lf * 0.08, fo[2] - fF[2] * Lf * 0.22]), vwF.f([fo[0] + fF[0] * Lf, fo[1] + Lf * 0.12, fo[2] + fF[2] * Lf]), HW * 0.24, HW * 0.18, sd + 'f');
      if(!LN){ ball(V[sd + 's'], SW * 0.27 * dsc(V[sd + 's'][2]), sd + 's', V[sd + 's'][2]); ball(V[sd + 'e'], SW * 0.19 * dsc(V[sd + 'e'][2]), sd + 'e', V[sd + 'e'][2]); } if(!LN) ball(V[sd + 'h'], SW * 0.13 * dsc(V[sd + 'h'][2]), sd + 'h', V[sd + 'h'][2]);
      ball(V[sd + 'k'], HW * 0.42 * dsc(V[sd + 'k'][2]), sd + 'k', V[sd + 'k'][2]); if(!LN) ball(V[sd + 'f'], HW * 0.23 * dsc(V[sd + 'f'][2]), sd + 'f', V[sd + 'f'][2]);
      LNG = null;
    });
  } else {
  plate([V.ls, V.rs, [V.s2[0] - hs[0] * 0.75, V.s2[1] - hs[1] * 0.75], [V.s2[0] + hs[0] * 0.75, V.s2[1] + hs[1] * 0.75]], (V.ls[2] + V.rs[2] + V.s2[2] * 2) / 4, 0.17);
  plate([[V.s1[0] + hp[0] * 0.95, V.s1[1] + hp[1] * 0.95], [V.s1[0] - hp[0] * 0.95, V.s1[1] - hp[1] * 0.95], V.rp, V.lp], (V.lp[2] + V.rp[2] + V.s1[2] * 2) / 4, 0.14);   /* ★ v1.5.4 平面身體(舊樣子) */
  for(i = 0; i < D.POSE_BONES3.length; i++){ b = D.POSE_BONES3[i];
    (function(p0, p1){ var kk = D.POSE_PAR[p0] === p1 ? p0 : (D.POSE_PAR[p1] === p0 ? p1 : p0), zz = (V[p0][2] + V[p1][2]) / 2;
      if((p0 === 'ls' && p1 === 'rs') || (p0 === 'lp' && p1 === 'rp')) kk = 'sh';
      var ck = kk.charAt(0) === 'l' || kk.charAt(0) === 'r' ? kk : 'm';
      items.push({ z: zz, f: function(){ var w = W * (TH[kk] || 0.03) * dsc(zz) * ZM, A = V[p0], B = V[p1], dx = B[0] - A[0], dy = B[1] - A[1], ln = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / ln, ny = dx / ln, gc, p3 = pal(ck), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
        if(nx + ny > 0){ nx = -nx; ny = -ny; }   /* 亮面朝左上 */
        gc = x.createLinearGradient(mx + nx * w / 2, my + ny * w / 2, mx - nx * w / 2, my - ny * w / 2);
        gc.addColorStop(0, p3[2]); gc.addColorStop(0.35, p3[1]); gc.addColorStop(1, p3[0]);
        x.globalAlpha = shade(zz); x.lineCap = 'round'; x.strokeStyle = gc; x.lineWidth = w;
        x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(B[0], B[1]); x.stroke(); x.globalAlpha = 1; } }); })(b[0], b[1]);
  }
  /* 關節球(肩/肘/腕/髖/膝/踝/脊椎/頸) */
  for(k in V){ if(!V.hasOwnProperty(k) || k === 'h' || k === 'fc' || k === 'p') continue; ball(V[k], W * (TH[k] || 0.035) * 0.62 * dsc(V[k][2]) * ZM, k.charAt(0) === 'l' || k.charAt(0) === 'r' ? k : 'm', V[k][2]); }
  ball(V.p, W * 0.04 * dsc(V.p[2]) * ZM, 'm', V.p[2]);
  }   /* ★ v1.5.5 舊的平面身體結束 */
  /* ★ 13:19 頭 = 球體 + 十字定位線(Loomis 畫法):
     臉方向 fw = 頭心→fc;上方 up = 頸→頭(扣掉 fw 分量);右方 rt = up×fw。
     直線 = 臉的中線(通過 up、fw 的大圓),橫線 = 眼睛線(通過 fw、rt 的大圓),兩線交點 = 臉正中央(鼻樑)。
     面向鏡頭那半球的線畫實線、背面畫淡虛線 ⇒ 轉頭時看得出球的透視;眼睛在橫線上左右 28°,鼻子從交點往前下方凸出。 */
  /* ★ v1.5.4 頭 = 可變形的立體球(臉型):寬 w、長 l(下巴不動,往上長)、方 sq、下巴收窄 tp。十字定位線、眼睛、鼻子都貼在變形後的頭上。 */
  items.push(hdIt = { z: V.h[2], f: function(){ var r = R, fw = v3sub(V.fc, V.h), lf = v3len(fw) || 1, up = v3sub(V.h, V.n), d0, lu, rt, FA = pzFace(g), B, H2, q, mnx = 1e9, mny = 1e9, mxx = -1e9, mxy = -1e9, gr, s2, ea, o, ez, ex, ey, n2, nt, ctr, front;
    fw = [fw[0] / lf, fw[1] / lf, fw[2] / lf]; d0 = up[0] * fw[0] + up[1] * fw[1] + up[2] * fw[2]; up = [up[0] - fw[0] * d0, up[1] - fw[1] * d0, up[2] - fw[2] * d0]; lu = v3len(up) || 1; up = [up[0] / lu, up[1] / lu, up[2] / lu];
    rt = v3cross(up, fw);
    ctr = [V.h[0] + up[0] * r * (FA.l - 1), V.h[1] + up[1] * r * (FA.l - 1), V.h[2] + up[2] * r * (FA.l - 1)];
    B = { C: ctr, X: rt, Y: up, Z: fw, ra: r * FA.w, rb: r * FA.l, rc: r * (0.55 + 0.45 * FA.w), sq: FA.sq, tp: FA.tp };
    H2 = sqHull(B); for(q = 0; q < H2.length; q++){ mnx = Math.min(mnx, H2[q][0]); mny = Math.min(mny, H2[q][1]); mxx = Math.max(mxx, H2[q][0]); mxy = Math.max(mxy, H2[q][1]); }
    if(LN){   /* ★ v1.5.9 線稿頭:白底黑輪廓 + 紅色十字線(只畫朝你那一半),不畫眼睛鼻子 */
      x.save(); x.lineJoin = 'round'; x.lineCap = 'round'; x.beginPath(); x.moveTo(H2[0][0], H2[0][1]); for(q = 1; q < H2.length; q++) x.lineTo(H2[q][0], H2[q][1]); x.closePath();
      x.fillStyle = '#fffdf8'; x.fill(); x.strokeStyle = '#333333'; x.lineWidth = LW; x.stroke();
      var rg1 = [], rg2 = [], tq; for(q = 0; q < 48; q++){ tq = q / 48 * Math.PI * 2; var l3 = sqLocal(B, Math.PI / 2, tq); rg1.push(sqTo(B, [0, l3[1], Math.cos(tq) >= 0 ? Math.abs(l3[2]) : -Math.abs(l3[2])])); rg2.push(sqTo(B, sqLocal(B, tq + Math.PI / 2, 0))); }
      lnVis(rg1, ctr, '#e0524a', LW * 0.7); lnVis(rg2, ctr, '#e0524a', LW * 0.7);
      x.restore(); return; }
    x.globalAlpha = shade(ctr[2]);
    gr = x.createRadialGradient(mnx + (mxx - mnx) * 0.31, mny + (mxy - mny) * 0.29, r * 0.08, (mnx + mxx) / 2, (mny + mxy) / 2, Math.max(mxx - mnx, mxy - mny) / 2);
    gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(0.55, 'rgba(176,156,240,.45)'); gr.addColorStop(1, 'rgba(92,64,190,.55)');
    x.beginPath(); x.moveTo(H2[0][0], H2[0][1]); for(q = 1; q < H2.length; q++) x.lineTo(H2[q][0], H2[q][1]); x.closePath(); x.fillStyle = gr; x.fill(); x.lineJoin = 'round'; x.lineWidth = Math.max(4, W * 0.012 * ZM); x.strokeStyle = '#7a5cd6'; x.stroke();
    function ring(fn, colr, wd){ var seg = 48, prev = null, pv = null, P2, a2, vis, t;
      for(q = 0; q <= seg; q++){ t = q / seg * Math.PI * 2; a2 = sqTo(B, fn(t)); P2 = [a2[0], a2[1]]; vis = a2[2] - ctr[2] >= 0;
        if(prev){ x.beginPath(); x.moveTo(prev[0], prev[1]); x.lineTo(P2[0], P2[1]); if(vis && pv){ x.setLineDash([]); x.globalAlpha = shade(ctr[2]); x.strokeStyle = colr; x.lineWidth = wd; } else { x.setLineDash([4, 5]); x.globalAlpha = shade(ctr[2]) * 0.35; x.strokeStyle = colr; x.lineWidth = wd * 0.6; } x.stroke(); }
        prev = P2; pv = vis; }
      x.setLineDash([]); x.globalAlpha = shade(ctr[2]); }
    ring(function(t){ var l2 = sqLocal(B, Math.PI / 2, t); return [0, l2[1], Math.cos(t) >= 0 ? Math.abs(l2[2]) : -Math.abs(l2[2])]; }, '#3b2a80', Math.max(2.5, W * 0.0065 * ZM));   /* 直線:臉的中線 */
    ring(function(t){ return sqLocal(B, t + Math.PI / 2, 0); }, '#d6336c', Math.max(2.5, W * 0.0065 * ZM));   /* 橫線:眼睛線 */
    /* 眼睛:橫線上左右 28°,在前半面才畫,越側面越扁 */
    for(s2 = -1; s2 <= 1; s2 += 2){ ea = 28 * Math.PI / 180 * s2;
      o = sqTo(B, sqLocal(B, Math.PI / 2 - ea, 0)); ez = (o[2] - ctr[2]) / (B.rc || 1); if(ez <= 0.05) continue; ex = o[0]; ey = o[1];
      x.save(); x.translate(ex, ey); x.rotate(Math.atan2(o[1] - ctr[1], o[0] - ctr[0])); x.scale(Math.max(0.3, Math.min(1, ez)), 1);
      x.beginPath(); x.arc(0, 0, r * 0.12, 0, Math.PI * 2); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = Math.max(2, r * 0.04); x.strokeStyle = '#3b2a80'; x.stroke();
      x.beginPath(); x.arc(0, 0, r * 0.06, 0, Math.PI * 2); x.fillStyle = '#3b2a80'; x.fill(); x.restore(); }
    /* 鼻子:十字交點往前下方凸出 */
    front = sqTo(B, sqLocal(B, Math.PI / 2, 0)); n2 = [front[0], front[1]]; nt = [front[0] + (fw[0] * 0.22 - up[0] * 0.28) * r, front[1] + (fw[1] * 0.22 - up[1] * 0.28) * r];
    if(fw[2] > -0.15){ x.beginPath(); x.moveTo(n2[0], n2[1]); x.lineTo(nt[0], nt[1]); x.lineWidth = Math.max(3, W * 0.009 * ZM); x.strokeStyle = '#3b2a80'; x.lineCap = 'round'; x.stroke();
      x.beginPath(); x.arc(n2[0], n2[1], Math.max(2.5, r * 0.07), 0, Math.PI * 2); x.fillStyle = '#d6336c'; x.fill(); }
    x.globalAlpha = 1; } });
  for(i = 0; i < items.length; i++){ if(items[i].g){ var gz = 0, gq2; for(gq2 = 0; gq2 < items[i].g.parts.length; gq2++) gz += items[i].g.parts[gq2].zz; items[i].z = items[i].g.parts.length ? gz / items[i].g.parts.length : -1e9; } }   /* ★ v1.5.9 */
  /* ★ v1.635.0(2026-12-10・老師「創藝的骨架頭部下巴預設要能從前方露出來」)根因:頭只用頭心的深度排先後,身體輪廓(含脖子)的平均深度
     因為胸口往前凸一點點而比頭心更靠近你 ⇒ 正面站好時脖子/身體白底蓋在頭上,下巴那段弧線被吃掉、脖子直接插進臉裡。
     g.cf = 1(新作品/新放的人偶預設)⇒ 頭一律等身體+脖子畫完之後才畫(蓋在上面),下巴輪廓從正面、側面、背面都露出來;
     只有頭真的在身體後面很遠(超過 1.2 個頭半徑,例如從下往上看、整個人往後仰)才照原本的前後。手、腳的前後不受影響。
     舊作品沒有 cf ⇒ 完全照舊(學生已經照著描的線不會變);🦴 分頁可以按「下巴在前」自己打開。平面身體(▭)不套用(本來就是火柴人)。 */
  if(g.cf && hdIt && nkI.length && !g.flat){ var nz = -1e9; for(i = 0; i < nkI.length; i++){ if(items[nkI[i]]) nz = Math.max(nz, items[nkI[i]].z); }
    if(nz >= hdIt.z && hdIt.z > nz - R * 1.2) hdIt.z = nz + 1e-3; }
  items.sort(function(p, q){ return p.z - q.z; });
  x.save(); x.lineJoin = 'round'; for(i = 0; i < items.length; i++) items[i].f(); x.restore();
  /* 可拖的關節把手(只有 🦴 分頁開著時) */
  if(edit){ var E = S.ed, hr = Math.min(W * 0.045, Math.max(W * 0.024, 15 / (E.k || 1)));
    x.save();
    for(k in V){ if(!V.hasOwnProperty(k)) continue; it = V[k]; dep = shade(it[2]);
      x.globalAlpha = Math.max(0.6, dep); x.lineWidth = Math.max(3, hr * 0.28); x.strokeStyle = '#ffffff';
      x.fillStyle = E.pj === k ? '#ffd23f' : (k === 'p' ? '#7a5cd6' : col(k));
      if(k === 'p'){ x.beginPath(); x.rect(it[0] - hr * 1.15, it[1] - hr * 1.15, hr * 2.3, hr * 2.3); x.fill(); x.stroke();
        x.fillStyle = '#fff'; x.font = 'bold ' + Math.round(hr * 1.4) + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('✥', it[0], it[1] + 1); }
      else if(k === 'h'){ it = pzHandleAt(V, 'h', R, g); x.beginPath(); x.arc(it[0], it[1], hr * 0.7, 0, Math.PI * 2); x.lineWidth = Math.max(3, hr * 0.22); x.strokeStyle = E.pj === k ? '#ffd23f' : '#7a5cd6'; x.stroke(); }   /* 頭:空心圈,不蓋住十字線 */
      else if(k === 'fc'){ it = pzHandleAt(V, 'fc', R, g); x.beginPath(); x.arc(it[0], it[1], hr * 0.62, 0, Math.PI * 2); x.fillStyle = E.pj === k ? '#ffd23f' : '#d6336c'; x.globalAlpha = it[2] >= V.h[2] ? 1 : 0.45; x.fill(); x.stroke(); }   /* 臉方向點(轉頭) */
      else { x.beginPath(); x.arc(it[0], it[1], k.charAt(0) === 's' ? hr * 0.75 : hr, 0, Math.PI * 2); x.fill(); x.stroke(); } }
    x.restore(); }
}
/* ★ v1.5.4 立體塊(超橢球)工具:C 中心、X/Y/Z 三個單位軸(Y = 往上)、ra/rb/rc 三個半徑、sq 方的程度(2 = 圓)、tp 下半部收窄。都在視角空間(畫面 x,y、z 朝鏡頭) */
function spw(v, e){ return (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), e); }
function sqLocal(B, u, v){ var e = 2 / (B.sq || 2), cv = spw(Math.cos(v), e), y = B.rb * spw(Math.sin(v), e), k = y < 0 ? Math.max(0.2, 1 - (B.tp || 0) * (-y / B.rb)) : 1;
  return [B.ra * cv * spw(Math.cos(u), e) * k, y, B.rc * cv * spw(Math.sin(u), e) * (k < 1 ? (1 + k) / 2 : k)]; }
function sqTo(B, l){ return [B.C[0] + B.X[0] * l[0] + B.Y[0] * l[1] + B.Z[0] * l[2], B.C[1] + B.X[1] * l[0] + B.Y[1] * l[1] + B.Z[1] * l[2], B.C[2] + B.X[2] * l[0] + B.Y[2] * l[1] + B.Z[2] * l[2]]; }
function sqHull(B){ var P = [], i, j, u, v, a, lo = [], up = [], cr;
  for(i = 0; i < 24; i++){ u = i / 24 * Math.PI * 2; for(j = 0; j <= 12; j++){ v = -Math.PI / 2 + j / 12 * Math.PI; a = sqTo(B, sqLocal(B, u, v)); P.push([a[0], a[1]]); } }
  P.sort(function(p, q){ return p[0] - q[0] || p[1] - q[1]; });
  cr = function(o, a2, b2){ return (a2[0] - o[0]) * (b2[1] - o[1]) - (a2[1] - o[1]) * (b2[0] - o[0]); };
  for(i = 0; i < P.length; i++){ while(lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], P[i]) <= 0) lo.pop(); lo.push(P[i]); }
  for(i = P.length - 1; i >= 0; i--){ while(up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], P[i]) <= 0) up.pop(); up.push(P[i]); }
  lo.pop(); up.pop(); return lo.concat(up); }
/* 單位化 + 讓 Y 垂直於 X(回傳 X,Y,Z 三軸;Z = X×Y,再依 fwd 決定正負 = 身體前方) */
function v3n(a){ var l = v3len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function sqAxes(xv, yv, fwd){ var X = v3n(xv), d = yv[0] * X[0] + yv[1] * X[1] + yv[2] * X[2], Y = v3n([yv[0] - X[0] * d, yv[1] - X[1] * d, yv[2] - X[2] * d]), Z = v3cross(X, Y);
  if(fwd && Z[0] * fwd[0] + Z[1] * fwd[1] + Z[2] * fwd[2] < 0) Z = [-Z[0], -Z[1], -Z[2]]; return { X: X, Y: Y, Z: Z }; }
/* 臉型:g.fa = {id,w,l,sq,tp};沒有 = 圓臉 */
function pzFace(g){ var f = g && g.fa; return { id: f && f.id || 'round', w: f && f.w > 0 ? f.w : 1, l: f && f.l > 0 ? f.l : 1, sq: f && f.sq > 0 ? f.sq : 2, tp: f && typeof f.tp === 'number' ? f.tp : 0 }; }
/* 把手位置:頭的把手放在頭頂(拖它 = 脖子彎、歪頭點頭),其餘就在關節上;臉方向點 fc 在鼻樑(拖它 = 轉頭) */
function pzHandleAt(V, k, R, g){ if(k !== 'h' && k !== 'fc') return V[k]; var u = v3sub(V.h, V.n), l = v3len(u) || 1, fl = pzFace(g).l, m = k === 'h' ? R * (2 * fl - 1) * 0.95 : R * (fl - 1);   /* ★ v1.5.4 臉變長:頭頂圈、鼻子點跟著往上(下巴不動) */
  return [V[k][0] + u[0] / l * m, V[k][1] + u[1] / l * m, V[k][2] + u[2] / l * m]; }
function pzHit(g, px, py){ var V = pzAll(g), E = S.ed, best = null, bd = 1e9, k, d, hp, R = pzHeadR(E.d.W, g.hb) * (g.zm > 0 ? g.zm : 1), lim = Math.min(E.d.W * 0.11, Math.max(E.d.W * 0.05, 30 / (E.k || 1)));
  for(k in V){ if(!V.hasOwnProperty(k)) continue; hp = pzHandleAt(V, k, R, g); d = Math.sqrt(Math.pow(hp[0] - px, 2) + Math.pow(hp[1] - py, 2)) - (k === 'p' ? 4 : 0) - (k === 'fc' ? 3 : 0); if(d < bd){ bd = d; best = k; } }
  return bd <= lim ? best : null; }
/* 骨架自己的復原/重做(不存檔,最多 30 步;有新動作就清掉重做) */
function pzPush(s){ var E = S.ed; E.pzU = E.pzU || []; E.pzU.push(s); if(E.pzU.length > 30) E.pzU.shift(); E.pzR = []; }
function pzSnap(){ var E = S.ed, g = E.d.guide; if(!g || g.t !== 'pose') return; pzPush(JSON.stringify(g)); }
function pzApply(g, o){ g.j = o.j; g.yw = o.yw || 0; g.pt = o.pt || 0; g.zm = o.zm > 0 ? o.zm : 1; if(o.id) g.id = o.id; g.hb = o.hb > 0 ? o.hb : 0; if(o.fa) g.fa = JSON.parse(JSON.stringify(o.fa)); else delete g.fa; if(o.flat) g.flat = 1; else delete g.flat; if(typeof o.tz === 'number') g.tz = o.tz; else delete g.tz; }   /* ★ v1.5.4 臉型、立體身體也跟著復原/我的姿勢 */   /* ★ v1.5.3 比例跟著復原/我的姿勢 */
/* ★ 13:19 我的姿勢:玩家自己存、自己命名;存在這台平板(依帳號分開),登入時另備份到雲端 designDrafts/{uid}/_poses.json(「☁ 從雲端找回」會一起找回) */
function pzMineKey(){ return 'dsg_poses_' + (S.guest ? 'guest' : S.uid); }
function pzMine(){ var a; try{ a = JSON.parse(lsGet(pzMineKey()) || '[]'); }catch(e){ a = []; } return a && a.push ? a : []; }
function pzMineSet(a, cloud){ lsSet(pzMineKey(), JSON.stringify(a)); if(cloud && csNow() && S.cs.setCheck()) S.cs.sync(true); }   /* ★ v1.0.7 我的姿勢改成「設定」一起自動同步(_sync.json),不再單獨傳 _poses.json */
function pzMineMerge(list){ var a = pzMine(), i, j, hit; if(!list || !list.push) return 0; var add = 0;
  for(i = 0; i < list.length; i++){ if(!list[i] || !list[i].n || !list[i].j) continue; hit = -1; for(j = 0; j < a.length; j++){ if(a[j].n === list[i].n) hit = j; }
    if(hit < 0){ a.push(list[i]); add++; } else if((list[i].at || 0) > (a[hit].at || 0)) a[hit] = list[i]; }
  while(a.length > D.POSE_MINE_MAX) a.shift(); pzMineSet(a, false); return add; }
function pzBind(){
  var E = S.ed, cv = $('dsg-guide'), st = $('dsg-stage'), g0 = null;
  if(!cv) return;
  function pt(e){ return stPt(e.clientX, e.clientY); }   /* ★ v1.1.1 用畫布在螢幕上的實際大小換算(PC zoom 不再往下偏) */
  function release(id){
    try{ if(cv.hasPointerCapture(id)) cv.releasePointerCapture(id); }catch(_){}
  }
  E.pzFinish = function(e){
    if(!g0 || (e && e.pointerId !== g0.pid)) return;
    var last = g0; g0 = null;
    release(last.pid);
    if(S.ed !== E || !last.moved || last.guide !== E.d.guide) return;
    dirty();
    if(!last.k && E.tab === 'pose') libPaint();
  };
  cv.onlostpointercapture = E.pzFinish;
  cv.onpointerdown = function(e){ var g = E.d.guide, p, k;
    if(e.button > 0) return;
    if(g0 && g0.pid === e.pointerId) E.pzFinish(e);
    if(!pzEditing() || g0) return; e.preventDefault(); e.stopPropagation(); p = pt(e); pzEnsure(g, E.d.W, E.d.H); k = pzHit(g, p.x, p.y);
    g0 = { pid: e.pointerId, guide:g, k: k, x: p.x, y: p.y, yw: g.yw, pt: g.pt, moved: false, sn: JSON.stringify(g) };
    if(k){ g0.ox = pzAll(g)[k][0] - p.x; g0.oy = pzAll(g)[k][1] - p.y; if(E.pj !== k){ E.pj = k; libPaint(); } sfx('sfx-sel', 0.25); }
    try{ cv.setPointerCapture(e.pointerId); }catch(x){}
    guideDraw(); };
  cv.onpointermove = function(e){ var g = E.d.guide, p;
    if(!g0 || e.pointerId !== g0.pid) return;
    if(!pzEditing() || g !== g0.guide){ E.pzFinish(e); return; }
    e.preventDefault(); p = pt(e);
    if(!g0.moved){ if(Math.abs(p.x - g0.x) + Math.abs(p.y - g0.y) < 3) return; g0.moved = true; pzPush(g0.sn); }
    if(g0.k) pzDragTo(g, g0.k, p.x + g0.ox, p.y + g0.oy);
    else { g.yw = Math.round((g0.yw + (p.x - g0.x) * 0.6) % 360); if(g.yw > 180) g.yw -= 360; if(g.yw < -180) g.yw += 360; g.pt = Math.round(clamp(g0.pt - (p.y - g0.y) * 0.35, -70, 70)); }
    guideDraw(); };
  cv.onpointerup = cv.onpointercancel = E.pzFinish;
  /* ★ v1.0.6 第二根手指放下(要捏合縮放)⇒ 剛剛這一下拖關節/轉視角收回,姿勢回到按下前 */
  E.pzCancel = function(){ if(!g0) return; var g = E.d.guide, sn = g0.sn, mv = g0.moved; g0 = null;
    if(mv && g){ try{ pzApply(g, JSON.parse(sn)); }catch(x){} if(E.pzU && E.pzU.length) E.pzU.pop(); }
    guideDraw(); };
}
function pzViewTxt(){ var g = S.ed.d.guide; if(!g || g.t !== 'pose') return ''; return '↔ ' + Math.round(g.yw || 0) + '°  ↕ ' + Math.round(-(g.pt || 0)) + '°  🔍 ' + Math.round((g.zm || 1) * 100) + '%'; }
/* 🦴 分頁的按鈕:data-pz = 視角 v:id、mirror、big、small、flip、undo、reset */
function pzCmd(c){
  var E = S.ed, g = E.d.guide, i, msg = '';
  if(!g || g.t !== 'pose'){ E.d.guide = g = { t: 'pose', id: 'stand', on: 1, a: (g && g.a) || 0.35, tz: TZ_NEW, cf: 1, fa: faNew() }; }   /* ★ v1.627.0 新放的人偶(★ v1.635.0 下巴在前) */
  g.on = 1; pzEnsure(g, E.d.W, E.d.H);
  var cur = JSON.stringify(g), o, a, nm, hs, j2;
  if(c === 'undo' || c === 'redo'){ var from = c === 'undo' ? (E.pzU = E.pzU || []) : (E.pzR = E.pzR || []), to = c === 'undo' ? (E.pzR = E.pzR || []) : E.pzU;
    if(!from.length){ toast(c === 'undo' ? '🦴 沒有上一步了' : '🦴 沒有可以重做的'); return; }
    to.push(cur); pzApply(g, JSON.parse(from.pop())); msg = c === 'undo' ? '↶ 復原' : '↷ 重做'; }
  else if(c === 'save'){   /* 💾 存成我的姿勢 */
    hs = $('dsg-pzn'); nm = String((hs && hs.value) || E.pzName || '').replace(/^\s+|\s+$/g, '');
    if(!nm){ toast(T({ c: '先幫這個姿勢取個名字', p: '請輸入姿勢名稱' })); if(hs) hs.focus(); return; }
    if(nm.length > 10){ toast('名字最多 10 個字'); return; }
    if(wordHits(nm).length){ toast('⚠ 這個名字有不適合的字詞,請換一個'); return; }
    a = pzMine(); j2 = -1; for(i = 0; i < a.length; i++){ if(a[i].n === nm) j2 = i; }
    if(j2 < 0 && a.length >= D.POSE_MINE_MAX){ toast('我的姿勢最多存 ' + D.POSE_MINE_MAX + ' 個,先刪掉不要的'); return; }
    o = { n: nm, j: JSON.parse(JSON.stringify(g.j)), yw: g.yw, pt: g.pt, zm: g.zm, hb: g.hb || 0, fa: g.fa ? JSON.parse(JSON.stringify(g.fa)) : undefined, tz: typeof g.tz === 'number' ? g.tz : undefined, at: now(), W: E.d.W };   /* ★ v1.5.3 存下幾頭身 */   /* ★ v1.3.2 記下存的時候畫布寬(換解析度後照比例套用) */
    if(j2 >= 0) a[j2] = o; else a.push(o);
    pzMineSet(a, true); E.pzName = ''; sfx('sfx-sel', 0.3); libPaint(); toast(j2 >= 0 ? '💾 「' + nm + '」更新好了' : '💾 存好了:「' + nm + '」'); return; }
  else if(c.indexOf('ld:') === 0 || c.indexOf('del:') === 0){
    a = pzMine(); i = +c.split(':')[1]; if(!a[i]) return;
    if(c.indexOf('del:') === 0){ nm = a[i].n; confirmBox('刪掉姿勢「' + esc(nm) + '」?', function(ok){ if(!ok) return; var b2 = pzMine(), q; for(q = 0; q < b2.length; q++){ if(b2[q].n === nm){ b2.splice(q, 1); break; } } pzMineSet(b2, true); libPaint(); toast('🗑 刪掉了'); }, '刪掉'); return; }
    pzPush(cur); var fW = E.d.W / (a[i].W || (D.KINDS.skin.W0 || 504)), o2 = a[i];   /* ★ v1.3.2 舊的我的姿勢是 504 寬畫布存的 ⇒ 照比例放大 */
    if(Math.abs(fW - 1) > 0.001){ o2 = JSON.parse(JSON.stringify(a[i])); o2.j = pzJScale(a[i].j, fW); }
    pzApply(g, o2); msg = '📂 換成「' + a[i].n + '」'; }
  else { pzPush(cur);
    if(c.indexOf('v:') === 0){ for(i = 0; i < D.POSE_VIEWS.length; i++){ if(D.POSE_VIEWS[i].id === c.slice(2)){ g.yw = D.POSE_VIEWS[i].y; g.pt = D.POSE_VIEWS[i].p; } } }
    else if(c === 'mirror'){ pzMirror(g); msg = '🪞 左右換過來了'; }
    else if(c === 'zin' || c === 'zout'){ var z0 = g.zm || 1, z1 = Math.round(clamp(c === 'zin' ? z0 * 1.15 : z0 / 1.15, 0.3, 2.5) * 100) / 100;
      if(z1 === z0){ E.pzU.pop(); toast(c === 'zin' ? '已經最近了' : '已經最遠了'); return; } g.zm = z1; }
    else if(c === 'fwd' || c === 'back'){ if(!E.pj){ E.pzU.pop(); toast(T({ c: '先點一個圓點(手、手肘、膝蓋、腳、頭、脊椎…),再按向前/向後', p: '請先選取關節,再調整前後' })); return; }
      if(!pzNudge(g, E.pj, c === 'fwd')){ E.pzU.pop(); toast(c === 'fwd' ? '這一節已經正對著你了' : '這一節已經背對著你了'); return; } }
    else if(c === 'reset'){ var rp = [g.j.p[0], Math.max(g.j.lf[1], g.j.rf[1])]; g.j = pzPlace(pzFrom(g.id || 'stand', E.d.W, E.d.H, g.hb), rp[0], rp[1]); g.yw = 0; g.pt = 0; g.zm = 1; msg = '↺ 回到範本的樣子'; }   /* ★ v1.5.3 位置不動 */
    else if(c.indexOf('hb:') === 0){ var nh = +c.slice(3) || 0, hbN = '';   /* ★ v1.5.3 換身材比例(姿勢、位置不變) */
      if((g.hb || 0) === nh){ E.pzU.pop(); return; }
      g.j = pzRetarget(g.j, nh, E.d.W, E.d.H); g.hb = nh;
      for(i = 0; i < D.POSE_HB_LIST.length; i++){ if(D.POSE_HB_LIST[i].hb === nh) hbN = D.POSE_HB_LIST[i].n; }
      msg = '📏 換成' + (nh ? hbN : '原本的比例') + '了'; }
    else if(c.indexOf('face:') === 0){ var FP = null; for(i = 0; i < D.POSE_FACES.length; i++){ if(D.POSE_FACES[i].id === c.slice(5)) FP = D.POSE_FACES[i]; }   /* ★ v1.5.4 臉型 */
      if(!FP){ E.pzU.pop(); return; } if(FP.id === 'round') delete g.fa; else g.fa = { id: FP.id, w: FP.w, l: FP.l, sq: FP.sq, tp: FP.tp }; msg = FP.e + ' ' + FP.n; }
    else if(c === 'st:line' || c === 'st:color'){ E.pzU.pop(); if(c === 'st:color') g.st = 'color'; else delete g.st; sfx('sfx-sel', 0.3); guideDraw(); libPaint(); dirty(); toast(c === 'st:color' ? '🎨 彩色人偶' : '✏️ 素描線稿'); return; }   /* ★ v1.5.9 畫風(不算復原步) */
    else if(c === 'cf'){ E.pzU.pop(); if(g.cf) delete g.cf; else g.cf = 1; sfx('sfx-sel', 0.3); guideDraw(); libPaint(); dirty(); toast(g.cf ? '🙂 下巴在前:頭畫在脖子前面' : '下巴在前 關掉了'); return; }   /* ★ v1.635.0 舊作品也能自己打開(不算復原步) */
    else if(c === 'vol'){ if(g.flat) delete g.flat; else g.flat = 1; msg = g.flat ? '▭ 身體改成平面' : '🧊 立體身體'; }   /* ★ v1.5.4 */
    else if(c === 'center'){ g.j = pzPlace(g.j, E.d.W / 2, E.d.H * 0.92); g.zm = 1; msg = '⊙ 放回畫布中間了'; }   /* ★ v1.5.3 */
  }
  sfx('sfx-sel', 0.3); guideDraw(); libPaint(); lyPanel(); dirty(); if(msg) toast(msg);
}
var GIMG = { src: '', im: null, ok: false };   /* ★ v1.5.2 參考圖快取(同一張只載一次) */
/* ★ v1.0.3 描圖參考層 #dsg-guide(在畫筆層下面、pointer-events:none;renderComposite 不會畫它 ⇒ 不進作品、不進縮圖、不進審核) */
function guideDraw(){
  var E = S.ed, cv = $('dsg-guide'), g, x, W, H, P, i, j, k, b, im;
  if(!E || !cv) return; refwSoon();   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)🖼 小視窗跟著更新 */
  x = cv.getContext('2d'); W = cv.width; H = cv.height; x.clearRect(0, 0, W, H);
  g = E.d.guide; if(!g || !g.on) return;
  cv.style.opacity = String(pzEditing() && !E._gaT ? 0.92 : (g.a || 0.35));   /* ★ v1.5.36 自己調過透明度之後,擺姿勢時也照調好的顯示 */
  if(g.t === 'pose'){ pzEnsure(g, W, H); pzDraw(x, g, W, H, pzEditing()); return; }   /* ★ v1.0.5 3D 關節人偶 */
  if(g.t === 'ref' && g.src && /^loc:/.test(g.src) && !LOCREF[g.src]){ lrefLoad(g.src); return; }   /* ★ v1.627.0 匯入的參考圖:先從這台裝置讀出來(沒有就提示) */
  if(g.t === 'ref' && g.src){
    /* ★ v1.5.2(2026-12-07・老師「左側參考圖的濃淡調低後再調高,切回筆刷,參考圖會突然變成濃淡0%而看不見」)
       舊版每次重畫(拉濃淡每動一格、切分頁)都先清空、再 new Image 重新載入大圖 ⇒ iPad 記憶體吃緊時載入失敗 ⇒ 畫面空白像 0%。
       改成:同一張圖只載一次、留在 GIMG 直接同步畫;載入失敗自動重試 2 次;濃淡滑桿只改透明度不重畫。 */
    var drawIm = function(im2){ var gz = S.ed && S.ed.d.guide, k2 = Math.min(W * 0.9 / im2.naturalWidth, H * 0.9 / im2.naturalHeight) * (gz && gz.zm > 0 ? gz.zm : 1), w2 = im2.naturalWidth * k2, h2 = im2.naturalHeight * k2; x.clearRect(0, 0, W, H); x.drawImage(im2, (W - w2) / 2, (H - h2) / 2, w2, h2); };
    if(GIMG.src === g.src && GIMG.ok && GIMG.im.naturalWidth){ drawIm(GIMG.im); return; }
    if(GIMG.src === g.src && !GIMG.ok && GIMG.im) return;   /* 同一張還在載入 ⇒ 等它載好(onload 會畫) */
    (function load(tries){
      var im2 = new Image(), src = g.src; GIMG = { src: src, im: im2, ok: false };
      im2.onload = function(){ if(GIMG.im !== im2) return; GIMG.ok = true; var E2 = S.ed, g2 = E2 && E2.d.guide; if(g2 && g2.t === 'ref' && g2.src === src && g2.on) guideDraw(); };
      im2.onerror = function(){ if(GIMG.im !== im2) return; GIMG = { src: '', im: null, ok: false }; if(tries < 2) setTimeout(function(){ var g3 = S.ed && S.ed.d.guide; if(g3 && g3.t === 'ref' && g3.src === src && GIMG.src !== src) load(tries + 1); }, 400 * (tries + 1)); };
      im2.src = srcUrl(src);
    })(0);
  }
}
function itemGrid(list, pre){ var h = '<div class="dsg-grid">', i; for(i = 0; i < list.length; i++) h += '<div class="dsg-it" data-add="' + esc(pre + list[i][0]) + '"><img loading="lazy" src="' + esc(srcUrl(pre + list[i][0])) + '"><span>' + esc(list[i][1] || '') + '</span></div>'; return h + '</div>'; }
function libPaint(){
  var E = S.ed, el = $('dsg-lib'), h = '', i, j, f, sl, a, bt = E.d.bt, tk, fo;
  if(E.tab === 'person'){
    h += '<div class="dsg-sec">🧍 體型</div><div class="dsg-chips">'; for(i = 0; i < D.BT.length; i++) h += '<button data-bt="' + D.BT[i].id + '"' + (bt === D.BT[i].id ? ' class="on"' : '') + '>' + esc(D.BT[i].n) + '</button>'; h += '</div>';
    for(j = 0; j < D.SLOTS.length; j++){ sl = D.SLOTS[j]; a = [];
      for(i = 0; i < D.AV_FILES.length; i++){ f = D.AV_FILES[i]; if(D.slotOf(f, bt) === sl.id) a.push(f); }
      if(!a.length) continue;
      h += '<div class="dsg-sec">' + sl.e + ' ' + esc(sl.n) + (sl.d ? ' <small style="opacity:.75">' + esc(sl.d) + '</small>' : '') + '</div><div class="dsg-chips"><button data-slot="' + sl.id + '" data-f=""' + (!E.d.slots[sl.id] ? ' class="on"' : '') + '>不要</button>';
      var seenN = {}, nmA;
      for(i = 0; i < a.length; i++){ nmA = avName(a[i]); seenN[nmA] = (seenN[nmA] | 0) + 1; if(seenN[nmA] > 1) nmA += ' ' + ['', '', '②', '③', '④'][Math.min(4, seenN[nmA])];
        h += '<button data-slot="' + sl.id + '" data-f="' + a[i] + '"' + (E.d.slots[sl.id] === a[i] ? ' class="on"' : '') + '>' + esc(nmA) + '</button>'; }
      h += '</div>';
      if(E.d.slots[sl.id] && sl.id !== 'eye') h += '<div style="font-size:1.7vmin;display:flex;gap:1vmin;align-items:center">🎨 顏色 <input type="range" min="-180" max="180" step="5" value="' + ((E.d.tint[sl.id] || [0, 1])[0]) + '" data-th="' + sl.id + '" style="flex:1"></div>';
    }
  } else if(E.tab === 'wp') h += itemGrid(D.LIB_WP, 'isl:');
  else if(E.tab === 'pet') h += itemGrid(D.LIB_PET, 'isl:');
  else if(E.tab === 'deco') h += itemGrid(D.LIB_DECO, 'isl:');
  else if(E.tab === 'item') h += itemGrid(D.LIB_ACC, 'isl:');
  else if(E.tab === 'acc'){
    for(j = 0; j < D.FREE_AV.length; j++){ a = []; for(i = 0; i < D.AV_FILES.length; i++){ f = D.AV_FILES[i]; if(D.FREE_AV[j].re.test(f)) a.push([f, D.HAT_WORD[f.replace(/^(hat|macc|gls|mask)_/, '')] || f.replace(/^mask_/, '面具 ')]); }
      h += '<div class="dsg-sec">' + D.FREE_AV[j].e + ' ' + esc(D.FREE_AV[j].n) + '</div>' + itemGrid(a, 'av:'); }
  } else if(E.tab === 'text'){
    h += '<div class="dsg-sec">🔤 文字貼片</div><div style="font-size:1.8vmin;opacity:.9;margin-bottom:.8vmin">' + esc(T(D.RULE_TEXT)) + '</div>';
    h += '<div class="dsg-sec">放在哪裡</div><div class="dsg-chips">'; for(i = 0; i < D.TEXT_KINDS.length; i++){ tk = D.TEXT_KINDS[i]; h += '<button data-tk="' + tk.id + '"' + (E.tk === tk.id ? ' class="on"' : '') + '>' + tk.e + ' ' + esc(tk.n) + '</button>'; } h += '</div>';
    h += '<div class="dsg-sec">字型</div><div class="dsg-chips">'; for(i = 0; i < D.FONTS.length; i++){ fo = D.FONTS[i]; h += '<button data-font="' + fo.id + '"' + (E.font === fo.id ? ' class="on"' : '') + ' style="font-family:' + esc(fo.css) + '">' + esc(fo.n) + '</button>'; } h += '</div>';
    h += '<div class="dsg-sec">文字(最多 ' + D.TEXT_MAX + ' 個字)</div><input type="text" id="dsg-tx" maxlength="' + D.TEXT_MAX + '" placeholder="例如:小英雄商店"><div id="dsg-txm" style="font-size:1.8vmin;min-height:2.4vmin;color:#ffb0b0"></div>';
    h += '<button class="dsg-b go" data-addtext="1" style="margin-top:1vmin">➕ 放進畫面</button>';
  } else if(E.tab === 'pose'){   /* ★ v1.0.3 🦴 人物動作骨架 */
    var gp = E.d.guide && E.d.guide.t === 'pose' ? E.d.guide : null;
    /* ★ v1.0.5 3D 關節人偶:範本只是起手式,關節可以拖、視角可以轉 */
    h += '<div class="dsg-sec">🦴 3D 動作骨架</div><div style="font-size:1.8vmin;opacity:.9;margin-bottom:.8vmin">' + esc(T({ c: '拖圓點彎手腳和頭,拖中間的 ✥ 方塊把整個人移到想要的位置,拖空白的地方把人偶轉一圈看。可以換姿勢、換幾頭身,人會留在原來的位置。擺好了按「🖌 開始畫」照著畫;骨架不會出現在作品裡。', p: '拖曳圓點調整關節、拖曳 ✥ 移動人偶、拖曳空白處旋轉 3D 視角;完成後按「開始畫」描繪。骨架不會納入作品。' })) + '</div>';
    h += '<div class="dsg-sec">① ' + esc(T({ c: '先選一個起手姿勢', p: '起手範本' })) + '</div><div class="dsg-chips">';
    for(i = 0; i < D.POSES.length; i++) h += '<button data-gp="' + D.POSES[i].id + '"' + (gp && gp.on && gp.id === D.POSES[i].id ? ' class="on"' : '') + '>' + D.POSES[i].e + '<span class="lb"> ' + esc(D.POSES[i].n) + '</span></button>';
    h += '<button data-gp=""' + (!gp || !gp.on ? ' class="on"' : '') + '>🙈<span class="lb"> 不顯示</span></button></div>';
    if(gp && gp.on && !locked()){
      /* ★ v1.5.3 身材比例(幾頭身):已經在畫的作品也能換,姿勢和位置不變 */
      h += '<div class="dsg-sec">📏 ' + esc(T({ c: '身材比例(幾頭身)', p: '身材比例' })) + '</div><div class="dsg-chips dsg-pzrow">';
      for(i = 0; i < D.POSE_HB_LIST.length; i++) h += '<button data-pz="hb:' + D.POSE_HB_LIST[i].hb + '"' + ((gp.hb || 0) === D.POSE_HB_LIST[i].hb ? ' class="on"' : '') + '>' + D.POSE_HB_LIST[i].e + '<span class="lb"> ' + esc(D.POSE_HB_LIST[i].n) + '</span></button>';
      h += '</div>';
      /* ★ v1.5.4 臉型:按鈕選樣子,再用滑桿微調臉寬/臉長(下巴位置不動) */
      var FA0 = pzFace(gp);
      h += '<div class="dsg-sec">🙂 ' + esc(T({ c: '臉型', p: '臉型' })) + '</div><div class="dsg-chips dsg-pzrow">';
      for(i = 0; i < D.POSE_FACES.length; i++) h += '<button data-pz="face:' + D.POSE_FACES[i].id + '"' + (FA0.id === D.POSE_FACES[i].id ? ' class="on"' : '') + '>' + D.POSE_FACES[i].e + '<span class="lb"> ' + esc(D.POSE_FACES[i].n) + '</span></button>';
      h += '</div><div style="font-size:1.8vmin;display:flex;gap:1vmin;align-items:center">↔ ' + esc(T({ c: '臉寬', p: '寬度' })) + ' <input type="range" min="60" max="150" step="2" value="' + Math.round(FA0.w * 100) + '" id="dsg-faw" style="flex:1"><span id="dsg-fawv" style="min-width:5vmin">' + Math.round(FA0.w * 100) + '%</span></div>';
      h += '<div style="font-size:1.8vmin;display:flex;gap:1vmin;align-items:center">↕ ' + esc(T({ c: '臉長', p: '長度' })) + ' <input type="range" min="80" max="150" step="2" value="' + Math.round(FA0.l * 100) + '" id="dsg-fal" style="flex:1"><span id="dsg-falv" style="min-width:5vmin">' + Math.round(FA0.l * 100) + '%</span></div>';
      var TZ0 = Math.round((typeof gp.tz === 'number' ? gp.tz : 0.32) * 100);   /* ★ v1.5.8 斜方肌高低 */
      if(!gp.flat) h += '<div style="font-size:1.8vmin;display:flex;gap:1vmin;align-items:center">⛰ ' + esc(T({ c: '斜方肌高低', p: '斜方肌高度' })) + ' <input type="range" min="0" max="80" step="2" value="' + TZ0 + '" id="dsg-tz" style="flex:1"><span id="dsg-tzv" style="min-width:5vmin">' + TZ0 + '%</span></div>';
      h += '<div class="dsg-chips dsg-pzrow" style="margin-top:.4vmin"><button data-pz="vol"' + (gp.flat ? '' : ' class="on"') + '>🧊<span class="lb"> ' + esc(T({ c: '立體身體', p: '立體身體' })) + '</span></button>' + (gp.flat ? '' : '<button data-pz="st:line"' + (gp.st !== 'color' ? ' class="on"' : '') + '>✏️<span class="lb"> ' + esc(T({ c: '素描線稿', p: '線稿' })) + '</span></button><button data-pz="st:color"' + (gp.st === 'color' ? ' class="on"' : '') + '>🎨<span class="lb"> ' + esc(T({ c: '彩色人偶', p: '彩色' })) + '</span></button>' + '<button data-pz="cf"' + (gp.cf ? ' class="on"' : '') + ' title="' + esc(T({ c: '頭畫在脖子前面,下巴的線露出來', p: '頭部繪於頸部前方' })) + '">🙂<span class="lb"> ' + esc(T({ c: '下巴在前', p: '下巴在前' })) + '</span></button>') + '</div>';   /* ★ v1.635.0 */
      h += '<div class="dsg-sec">② ' + esc(T({ c: '轉個角度看', p: '視角' })) + '</div><div class="dsg-chips dsg-pzrow">';
      for(i = 0; i < D.POSE_VIEWS.length; i++) h += '<button data-pz="v:' + D.POSE_VIEWS[i].id + '"' + (Math.round(gp.yw || 0) === D.POSE_VIEWS[i].y && Math.round(gp.pt || 0) === D.POSE_VIEWS[i].p ? ' class="on"' : '') + '>' + D.POSE_VIEWS[i].e + '<span class="lb"> ' + esc(D.POSE_VIEWS[i].n) + '</span></button>';
      h += '</div><div class="dsg-pzv" id="dsg-pzv">' + esc(pzViewTxt()) + '</div>';
      /* ★ 13:20 老師「骨架調整視窗新增 復原、向前、向後、拉近、拉遠 等基礎功能鍵」 */
      var pjOk = !!E.pj, pjN = pjOk ? (D.POSE_JN[E.pj] || E.pj) : '';
      h += '<div class="dsg-sec">③ ' + esc(T({ c: '調整人偶', p: '調整' })) + (pjOk ? ' <small style="opacity:.85">— 選到:' + esc(pjN) + '</small>' : '') + '</div><div class="dsg-chips dsg-pzrow">';
      h += '<button data-pz="undo">↶<span class="lb"> 復原</span></button><button data-pz="redo">↷<span class="lb"> 重做</span></button>';
      h += '<button data-pz="fwd"' + (pjOk ? '' : ' style="opacity:.5"') + '>⏫<span class="lb"> 向前</span></button><button data-pz="back"' + (pjOk ? '' : ' style="opacity:.5"') + '>⏬<span class="lb"> 向後</span></button>';
      h += '<button data-pz="zin">🔍<span class="lb"> 拉近</span></button><button data-pz="zout">🔭<span class="lb"> 拉遠</span></button>';
      h += '<button data-pz="mirror">🪞<span class="lb"> 左右相反</span></button><button data-pz="reset">↺<span class="lb"> 回到範本</span></button><button data-pz="center">⊙<span class="lb"> 放回中間</span></button></div>';
      h += '<div class="dsg-tip">' + esc(T({ c: '💡 點一個圓點選好關節,按「⏫ 向前 / ⏬ 向後」它就往你這邊或往後轉一點(選 ✥ 是整個人前傾/後仰)。頭頂的圈 = 歪頭點頭,鼻子的紅點 = 轉頭;頭上的十字線交叉的地方就是臉的正中間。', p: '選取關節後以「向前/向後」調整前後角度(選取 ✥ 為全身前傾/後仰);頭頂圈調整頸部,鼻樑紅點調整面向;十字線交點即臉部中心。' })) + '</div>';
      /* ★ 13:19/13:24 老師「玩家可以自己儲存調整好的姿勢並命名」 */
      var mine = pzMine();
      h += '<div class="dsg-sec">④ ' + esc(T({ c: '我的姿勢', p: '我的姿勢庫' })) + ' <small style="opacity:.75">(' + mine.length + '/' + D.POSE_MINE_MAX + ')</small></div>';
      h += '<div style="display:flex;gap:.8vmin;align-items:center"><input type="text" id="dsg-pzn" maxlength="10" placeholder="' + esc(T({ c: '幫姿勢取名字', p: '姿勢名稱' })) + '" value="' + esc(E.pzName || '') + '" style="flex:1;min-width:0;font-size:2vmin;padding:.8vmin;border-radius:1vmin;border:0"><button class="dsg-b go" data-pz="save" style="white-space:nowrap">💾<span class="lb"> 儲存</span></button></div>';
      if(mine.length){ h += '<div class="dsg-chips dsg-pzrow" style="margin-top:.6vmin">'; for(i = 0; i < mine.length; i++) h += '<span style="display:inline-flex;gap:.3vmin"><button data-pz="ld:' + i + '">📂 ' + esc(mine[i].n) + '</button><button data-pz="del:' + i + '" title="刪掉" style="flex:0 0 auto">🗑</button></span>'; h += '</div>'; }
      else h += '<div class="dsg-pzv">' + esc(T({ c: '擺好喜歡的姿勢,取個名字按 💾,下次就能一鍵叫出來。', p: '儲存命名後可隨時載入。' })) + '</div>';
    }
    if(gp && gp.on){ var GZ0 = Math.round((gp.zm > 0 ? gp.zm : 1) * 100); h += '<div style="font-size:1.8vmin;display:flex;gap:1vmin;align-items:center;margin-top:1vmin">🔍 ' + esc(T({ c: '骨架大小', p: '骨架大小' })) + ' <input type="range" min="30" max="250" value="' + GZ0 + '" id="dsg-gz" style="flex:1"><span id="dsg-gzv" style="min-width:5vmin">' + GZ0 + '%</span></div>'; }   /* ★ v1.5.36 */
    h += '<div style="font-size:1.8vmin;display:flex;gap:1vmin;align-items:center;margin-top:1vmin">👁 ' + esc(T({ c: '骨架透明度', p: '骨架透明度' })) + ' <input type="range" min="10" max="100" value="' + Math.round(((E.d.guide && E.d.guide.a) || 0.35) * 100) + '" id="dsg-ga" style="flex:1"></div>';
    h += '<button class="dsg-b go" data-tab2="paint" style="margin-top:1.2vmin">🖌 開始畫</button>';
  } else if(E.tab === 'ref'){   /* ★ v1.0.3 🖼 參考圖片(荒島裝飾):四組收合 */
    var gr = E.d.guide && E.d.guide.t === 'ref' ? E.d.guide.src : '';   /* ★ v1.3.0 隱藏中(on=0)也算選著,下面多一顆 👁/🚫 */
    h += '<div class="dsg-sec">🖼 參考圖片</div><div style="font-size:1.8vmin;opacity:.9;margin-bottom:.8vmin">' + esc(T({ c: '點一張圖,它會淡淡地放在畫布下面讓你看著畫。參考圖片不會放進作品裡,要自己畫出來喔!', p: '點選圖片即置於畫布下方作為描繪參考;參考圖片不會納入作品,請以手繪完成創作。' })) + '</div>';
    if(lrefOk()) h += '<div class="dsg-chips" style="margin:.2vmin 0 .8vmin"><button data-lref="1" style="background:#c9f2c0;color:#1f4a17">📂 匯入(用自己裝置裡的圖片)</button></div>'
      + (gr && /^loc:/.test(gr) ? '<div style="font-size:1.7vmin;opacity:.9;margin:-.3vmin 0 .7vmin">' + (LOCMISS[gr] ? '⚠ ' : '📂 ') + esc(T({ c: (LOCMISS[gr] ? '上次用的參考圖:' : '現在的參考圖:') + (E.d.guide.fn || '') + '(只在匯入的那台裝置;換裝置要重新下載圖片再匯入)', p: '參考圖:' + (E.d.guide.fn || '') + '(僅存於匯入裝置)' })) + '</div>' : '')
      + '<div style="font-size:1.5vmin;opacity:.75;margin:-.3vmin 0 .8vmin">©️ ' + esc(T({ c: '別人的圖只能參考練習,不可以描了當自己的作品投稿', p: '他人圖片僅供參考練習,不得描繪後作為自己的作品投稿' })) + '</div>';   /* ★ v1.627.0 匯入參考圖 */
    if(gr) h += '<div class="dsg-chips"><button data-gvis="1">' + (E.d.guide.on ? '🚫 先隱藏參考圖' : '👁 顯示參考圖') + '</button><button data-gr="">🙈 收起參考圖片</button></div><div style="font-size:1.8vmin;display:flex;gap:1vmin;align-items:center;margin:.6vmin 0">👁 濃淡 <input type="range" min="10" max="100" value="' + Math.round(((E.d.guide && E.d.guide.a) || 0.35) * 100) + '" id="dsg-ga" style="flex:1"></div>';
    if(E.r.kind === 'skin' && D.REF_HEROES){   /* ★ v1.2.8 角色皮膚:大對抗全部角色(依稀有度收合) */
      for(j = 0; j < D.REF_HERO_GROUPS.length; j++){ a = D.REF_HEROES[D.REF_HERO_GROUPS[j].id] || [];
        h += '<details class="dsg-ref"' + (E.refOpen === D.REF_HERO_GROUPS[j].id ? ' open' : '') + ' data-rg="' + D.REF_HERO_GROUPS[j].id + '"><summary>' + D.REF_HERO_GROUPS[j].e + ' ' + esc(D.REF_HERO_GROUPS[j].n) + ' <small style="opacity:.7">(' + a.length + ')</small></summary><div class="dsg-grid">';
        if(E.refOpen === D.REF_HERO_GROUPS[j].id){ for(i = 0; i < a.length; i++) h += '<div class="dsg-it' + (gr === 'hero:' + a[i][1] ? ' on' : '') + '" data-gr="hero:' + esc(a[i][1]) + '"><img loading="lazy" src="' + esc(srcUrl('hero:' + a[i][1])) + '"><span>' + esc(a[i][0]) + '</span></div>'; }   /* 收合的組不載圖(省流量) */
        h += '</div></details>'; }
      h += '<button class="dsg-b go" data-tab2="paint" style="margin-top:1.2vmin">🖌 開始畫</button>';
    } else {
    for(j = 0; j < D.REF_GROUPS.length; j++){ a = D[D.REF_GROUPS[j].lib] || [];
      h += '<details class="dsg-ref"' + (E.refOpen === D.REF_GROUPS[j].id ? ' open' : '') + ' data-rg="' + D.REF_GROUPS[j].id + '"><summary>' + D.REF_GROUPS[j].e + ' ' + esc(D.REF_GROUPS[j].n) + ' <small style="opacity:.7">(' + a.length + ')</small></summary><div class="dsg-grid">';
      for(i = 0; i < a.length; i++) h += '<div class="dsg-it' + (gr === 'isl:' + a[i][0] ? ' on' : '') + '" data-gr="isl:' + esc(a[i][0]) + '"><img loading="lazy" src="' + esc(srcUrl('isl:' + a[i][0])) + '"><span>' + esc(a[i][1] || '') + '</span></div>';
      h += '</div></details>'; }
    h += '<button class="dsg-b go" data-tab2="paint" style="margin-top:1.2vmin">🖌 開始畫</button>';
    }   /* ★ v1.2.8 荒島裝飾的參考圖片組(原本的)結束 */
  } else if(E.tab === 'paint'){
    h += '<div class="dsg-pm"><button data-pm="free"' + (E.pm === 'free' ? ' class="on"' : '') + '><b>✍️</b><span class="lb">自由手繪</span></button><button data-pm="pixel"' + (E.pm === 'pixel' ? ' class="on"' : '') + '><b>👾</b><span class="lb">像素點陣</span></button><button data-pm="vector"' + (E.pm === 'vector' ? ' class="on"' : '') + '><b>🔷</b><span class="lb">向量繪圖</span></button></div>';
    h += pmPanel();
  } else if(E.tab === 'paint-old'){
    h += '<div class="dsg-sec">🖌 畫筆(在最上層畫)</div><div>'; for(i = 0; i < D.PAINT_COLORS.length; i++) h += '<span class="dsg-sw' + (!E.brush.er && E.brush.c === D.PAINT_COLORS[i] ? ' on' : '') + '" data-pc="' + D.PAINT_COLORS[i] + '" style="background:' + D.PAINT_COLORS[i] + '"></span>'; h += '</div>';
    h += '<div style="display:flex;gap:1vmin;align-items:center;margin-top:1vmin">🎨 <input type="color" id="dsg-pcol" value="' + E.brush.c + '"></div>';
    h += '<label style="display:block;margin-top:1vmin">粗細 <b id="dsg-bwv">' + E.brush.w + '</b></label><input type="range" min="2" max="90" value="' + E.brush.w + '" id="dsg-bw" style="width:100%">';
    h += '<div class="dsg-chips" style="margin-top:1vmin"><button data-pe="0"' + (!E.brush.er ? ' class="on"' : '') + '>🖌 畫筆</button><button data-pe="1"' + (E.brush.er ? ' class="on"' : '') + '>🧽 橡皮擦</button><button data-pclr="1">🗑 清掉畫的</button></div>';
    h += '<div class="dsg-tip">⚠ 不要在圖上寫說明文字或名字;要寫字請用「🔤 文字貼片」。</div>';
  }
  el.innerHTML = h;
  vdState();   /* ★ v1.627.0 */
  el.onclick = libClick;
  var pzn = $('dsg-pzn'); if(pzn) pzn.onkeydown = function(ev){ if(ev.keyCode === 13){ ev.preventDefault(); pzCmd('save'); } };   /* 姿勢名稱按 Enter = 儲存 */
  el.oninput = function(ev){ var t = ev.target, sid = t.getAttribute('data-th');
    if(t.id === 'dsg-ga'){ guideSet('a', +t.value || 35); return; }   /* ★ v1.0.3 參考濃淡;★ v1.5.2 只改透明度,不清空重載大圖 */
    if(t.id === 'dsg-gz'){ guideSet('z', +t.value || 100); return; }   /* ★ v1.5.36 骨架大小 */
    if(t.id === 'dsg-pzn'){ E.pzName = t.value; return; }
    if(t.id === 'dsg-tz'){ var gT = E.d.guide; if(!gT || gT.t !== 'pose') return;   /* ★ v1.5.8 斜方肌高低(拉一次記一步復原) */
      if(!E._faOp) pzSnap(); clearTimeout(E._faOp); E._faOp = setTimeout(function(){ E._faOp = 0; dirty(); }, 700);
      gT.tz = Math.max(0, Math.min(0.8, (+t.value || 0) / 100)); var tv = $('dsg-tzv'); if(tv) tv.textContent = t.value + '%'; guideDraw(); return; }
    if(t.id === 'dsg-faw' || t.id === 'dsg-fal'){ var gF = E.d.guide; if(!gF || gF.t !== 'pose') return;   /* ★ v1.5.4 臉寬/臉長滑桿(拉一次記一步復原) */
      if(!E._faOp) pzSnap(); clearTimeout(E._faOp); E._faOp = setTimeout(function(){ E._faOp = 0; dirty(); }, 700);
      var F0 = pzFace(gF); gF.fa = { id: 'custom', w: F0.w, l: F0.l, sq: F0.sq, tp: F0.tp };
      if(t.id === 'dsg-faw') gF.fa.w = Math.max(0.6, Math.min(1.5, (+t.value || 100) / 100)); else gF.fa.l = Math.max(0.8, Math.min(1.5, (+t.value || 100) / 100));
      var fv = $(t.id + 'v'); if(fv) fv.textContent = t.value + '%';
      var fb = $('dsg-lib') && $('dsg-lib').querySelectorAll('button[data-pz^="face:"]'); if(fb){ for(var fi = 0; fi < fb.length; fi++) fb[fi].className = ''; }
      guideDraw(); return; }   /* 我的姿勢名稱(重畫面板不會不見) */
    if(sid){ if(!E._tintOp){ beginOp(); E._tintOp = 1; } E.d.tint[sid] = [+t.value, 1]; layersPaint(); }
    if(t.id === 'dsg-bw'){ E.brush.w = +t.value; $('dsg-bwv').textContent = t.value; }
    if(t.id === 'dsg-lqr'){ if(!E.liq) E.liq = { m: 'push', r: 60, s: 50, sp: 20 }; E.liq.r = +t.value; $('dsg-lqrv').textContent = t.value; }   /* ★ v1.2.8 液化範圍 */
    if(t.id === 'dsg-lqp'){ if(!E.liq) E.liq = { m: 'push', r: 60, s: 50, sp: 20 }; E.liq.sp = +t.value; $('dsg-lqpv').textContent = t.value; }   /* ★ v1.3.2 液化擴散度 */
    if(t.id === 'dsg-lqs'){ if(!E.liq) E.liq = { m: 'push', r: 60, s: 50, sp: 20 }; E.liq.s = +t.value; $('dsg-lqsv').textContent = t.value + '%'; }   /* ★ v1.2.8 液化強度 */
    if(t.id === 'dsg-bo'){ E.brush.op = (+t.value) / 100; $('dsg-bov').textContent = t.value + '%'; }   /* ★ v1.1.0 筆刷透明度 */
    if(t.id === 'dsg-qs' && window.MGPK && MGPK.qsSet){ var qms = MGPK.qsSet(+t.value * 100); if(t.nextSibling) t.nextSibling.textContent = (qms / 1000).toFixed(1) + ' 秒'; }   /* ★ v1.626.0 */
    if(t.id === 'dsg-sl'){ pkSet('sl', +t.value); $('dsg-slv').textContent = t.value; }   /* ★ v1.2.0 防抖 */
    if(t.id === 'dsg-mxr'){ pkSet('mixR', +t.value); $('dsg-mxrv').textContent = t.value; }   /* ★ v1.3.8 混色範圍 */
    if(t.id === 'dsg-mxa'){ pkSet('mixA', +t.value); $('dsg-mxav').textContent = t.value; }   /* ★ v1.3.8 混色程度 */
    if(t.id === 'dsg-spd'){ pkSet('spd', !!t.checked); }
    if(t.id === 'dsg-tol'){ E.tol = +t.value; $('dsg-tolv').textContent = t.value + '%'; }   /* ★ v1.1.0 油漆桶臨界值 */
    if(t.id === 'dsg-gap'){ pkSet('gap', +t.value); $('dsg-gapv').textContent = t.value; }   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)🧱 縫隙偵測 */
    if(t.id === 'dsg-rca'){ pkSet('rcAll', !!t.checked); }
    if(t.id === 'dsg-psn'){ gdOf().persp.snap = !!t.checked; }
    if(t.id === 'dsg-pcol'){ E.brush.c = t.value; E.brush.er = false; if(E.px.tool === 'er') E.px.tool = 'pen'; }
    if(t.id === 'dsg-vsw'){ E.vec.sw = +t.value; $('dsg-vswv').textContent = t.value; }
    if(t.id === 'dsg-tx'){ var hs = wordHits(t.value); $('dsg-txm').textContent = hs.length ? '⚠ 這段文字有不適合的字詞,請換別的說法' : ''; } };
  el.onchange = function(ev){ if(ev.target.getAttribute('data-th') && E._tintOp){ E._tintOp = 0; endOp(true); } };   /* ★ v1.0.2 人物部件換色 = 變色,算一次(拉回原色不算) */
  try{ selBar(); }catch(eSB){}   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)選取工具列跟著分頁/工具更新 */
}
function swatches(cur, attr){ var h = '<div>', i; for(i = 0; i < D.PAINT_COLORS.length; i++) h += '<span class="dsg-sw' + (cur === D.PAINT_COLORS[i] ? ' on' : '') + '" ' + attr + '="' + D.PAINT_COLORS[i] + '" style="background:' + D.PAINT_COLORS[i] + '"></span>'; return h + '</div>'; }
function pmPanel(){
  var E = S.ed, h = '', i, sh = [['rect', '⬛', '方形'], ['ellipse', '⚪', '圓形'], ['tri', '🔺', '三角形'], ['star', '⭐', '星星'], ['heart', '❤️', '愛心'], ['line', '➖', '直線']], ns = [16, 24, 32, 48, 64];
  var PKon = !!window.MGPK, bt = E.brush.t, k2;
  if(E.pm === 'free'){
    /* ★ v1.1.0 老師 18:26:自由手繪畫筆 鉛筆、水彩、蠟筆、毛筆、圓頭麥克筆、平頭麥克筆、向量筆 + 橡皮擦、油漆桶、剪刀、變形;顏色在右邊常駐選色器 */
    /* ★ v1.4.1(2026-12-03・老師「左方工具分成兩類『筆刷(包含橡皮擦)』『工具』」「新增『移動』,剪下的物體可以自由移動,有確認/取消」)— 🖌 筆刷 / 🧰 工具 兩段;工具多 ✋ 移動 */
    h += '<div class="dsg-sec">🖌 <span class="lb">筆刷</span></div><div class="dsg-brs">';
    var own = artOwn();   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)沒有大師卡的特殊筆刷不出現(跟創藝工坊一樣) */
    for(i = 0; i < BR_ORDER.length; i++){ k2 = BR_ORDER[i]; if(!brOk(k2, own)) continue; h += '<button data-br="' + k2 + '"' + (bt === k2 ? ' class="on"' : '') + '><b>' + BRUSH[k2].e + '</b><span class="lb">' + BRUSH[k2].n + '</span></button>'; }
    h += '<button data-br="eraser"' + (bt === 'eraser' ? ' class="on"' : '') + '><b>🧽</b><span class="lb">橡皮擦</span></button>';
    h += '</div><div class="dsg-sec">🧰 <span class="lb">工具</span></div><div class="dsg-brs">';
    if(PKon) h += '<button data-br="liquify"' + (bt === 'liquify' ? ' class="on"' : '') + '><b>🫠</b><span class="lb">液化</span></button>';   /* ★ v1.2.8 液化 */
    if(PKon) h += '<button data-br="bucket"' + (bt === 'bucket' ? ' class="on"' : '') + '><b>🪣</b><span class="lb">油漆桶</span></button><button data-br="lasso"' + (bt === 'lasso' ? ' class="on"' : '') + '><b>✂️</b><span class="lb">剪刀</span></button><button data-mv="1"' + (E.float && E.xmode === 'move' ? ' class="on"' : '') + '><b>✋</b><span class="lb">移動</span></button><button data-xf="1"><b>⤡</b><span class="lb">變形</span></button>';
    if(PKon && window.MGPK.selShape) h += '<button data-br="select"' + (bt === 'select' ? ' class="on"' : '') + '><b>⬚</b><span class="lb">選取</span></button><button data-br="recolor"' + (bt === 'recolor' ? ' class="on"' : '') + '><b>🔁</b><span class="lb">換色</span></button><button data-adj="1"' + (E.adj ? ' class="on"' : '') + '><b>🎛</b><span class="lb">調整</span></button>';   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)⬚ 選取、🔁 換色、🎛 調整 */
    h += '</div>';
    if(PKon && own.stk.length){ if(own.stk.indexOf(E.stk) < 0) E.stk = own.stk[0];   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)🏷 貼紙(跟創藝工坊同一組,照星星數/大師卡解鎖):點貼紙 ⇒ 點畫布蓋在目前圖層,大小跟著 📏 粗細 */
      h += '<div class="dsg-sec">🏷 <span class="lb">貼紙</span></div><div class="dsg-chips dsg-stks">'; for(i = 0; i < own.stk.length; i++) h += '<button data-stk="' + esc(own.stk[i]) + '"' + (bt === 'stamp' && E.stk === own.stk[i] ? ' class="on"' : '') + '>' + own.stk[i] + '</button>'; h += '</div>'; }
    if(bt === 'liquify'){ if(!E.liq) E.liq = { m: 'push', r: 60, s: 50, sp: 20 };   /* ★ v1.2.8 液化:模式、範圍、強度 */
      h += '<div class="dsg-sec" style="margin-top:1vmin">🫠 <span class="lb">液化方式</span></div><div class="dsg-chips">';
      for(i = 0; i < LIQ_MODES.length; i++) h += '<button data-liq="' + LIQ_MODES[i][0] + '"' + (E.liq.m === LIQ_MODES[i][0] ? ' class="on"' : '') + '>' + LIQ_MODES[i][1] + '<span class="lb"> ' + LIQ_MODES[i][2] + '</span></button>';
      h += '</div><label style="display:block;margin-top:1vmin">⭕ <span class="lb">範圍</span> <b id="dsg-lqrv">' + E.liq.r + '</b></label><input type="range" min="8" max="250" value="' + E.liq.r + '" id="dsg-lqr" style="width:100%">';   /* ★ v1.3.2 畫布 ×1.5 ⇒ 範圍上限 150→250 */
      h += '<label style="display:block;margin-top:.6vmin">💪 <span class="lb">強度</span> <b id="dsg-lqsv">' + E.liq.s + '%</b></label><input type="range" min="5" max="100" value="' + E.liq.s + '" id="dsg-lqs" style="width:100%">';
      if(E.liq.sp == null) E.liq.sp = 20;   /* ★ v1.3.2 擴散度:0 = 最集中最清晰;越大影響越往外柔和擴散(80 以上改用較柔的取樣,接近舊版手感) */
      h += '<label style="display:block;margin-top:.6vmin">🌫 <span class="lb">擴散</span> <b id="dsg-lqpv">' + E.liq.sp + '</b></label><input type="range" min="0" max="100" value="' + E.liq.sp + '" id="dsg-lqp" style="width:100%">';
      h += '<div class="dsg-tip">' + esc(T({ c: '🫠 液化會推動已經畫好的線條和顏色(不會加新顏色):推移=跟著筆拖;扭轉=按住轉圈;收縮=按住往中間吸;膨脹=按住往外鼓;還原=把液化過的地方慢慢變回原來的樣子。🌫 擴散越小,線條越清楚、只動筆刷中間;想要柔柔的大範圍變形再把擴散調大。', p: '🫠 液化:推移隨筆拖動像素;扭轉、收縮、膨脹、還原按住持續作用。只影響目前圖層。🌫 擴散低=集中且保持清晰,高=影響範圍更廣、更柔和。' })) + '</div>'; }
    else if(bt === 'bucket' || bt === 'recolor' || bt === 'select'){ var gpp = pkPref();   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)換色/魔術棒也用臨界值;🧱 縫隙偵測、🔁 整層同色(設定跟創藝工坊共用這台裝置) */
      h += '<label style="display:block;margin-top:1vmin">' + (bt === 'recolor' ? '🔁' : bt === 'select' ? '🪄' : '🪣') + ' <span class="lb">臨界值(越大' + (bt === 'recolor' ? '換越多' : bt === 'select' ? '選越多' : '填越多') + ')</span> <b id="dsg-tolv">' + E.tol + '%</b></label><input type="range" min="0" max="100" value="' + E.tol + '" id="dsg-tol" style="width:100%">';
      if(bt !== 'recolor') h += '<label style="display:block;margin-top:.6vmin">🧱 <span class="lb">縫隙偵測(線條有小缺口也不會漏出去)</span> <b id="dsg-gapv">' + gpp.gap + '</b></label><input type="range" min="0" max="12" value="' + gpp.gap + '" id="dsg-gap" style="width:100%">';
      if(bt === 'recolor') h += '<div class="r" style="margin-top:.6vmin"><label style="display:flex;align-items:center;gap:.4vmin"><input type="checkbox" id="dsg-rca"' + (gpp.rcAll ? ' checked' : '') + '><span class="lb">整層同樣的顏色一起換</span></label></div><div class="dsg-tip">' + esc(T({ c: '🔁 換色:先在右邊選新顏色,再點畫好的色塊或線條,就會換成新顏色(深淺和透明度照原本的)。只換目前選的圖層。', p: '🔁 換色:點擊色塊即換為目前顏色(保留明暗與透明度),僅作用於目前圖層。' })) + '</div>';
      if(bt === 'select') h += '<div class="dsg-tip">' + esc(T({ c: '⬚ 選取:在畫布上拉出範圍(下面可以換 矩形/橢圓/手繪/🪄 魔術棒)。選好後畫畫、擦、填色、換色、調整都只會改到選取裡面;還可以移動、複製、刪除選取裡面的東西。', p: '⬚ 選取:拖曳建立範圍(矩形/橢圓/手繪/魔術棒);繪製與調整僅作用於選取內,可移動/複製/刪除。' })) + '</div>'; }
    else if(bt !== 'lasso' && bt !== 'adj' && !vdOn()) h += '<label style="display:block;margin-top:1vmin">📏 <span class="lb">粗細</span> <b id="dsg-bwv">' + E.brush.w + '</b></label><input type="range" min="2" max="90" value="' + E.brush.w + '" id="dsg-bw" style="width:100%">';
    if(bt !== 'eraser' && bt !== 'lasso' && !vdOn()) h += '<label style="display:block;margin-top:.6vmin">🔅 <span class="lb">透明度</span> <b id="dsg-bov">' + Math.round((E.brush.op || 1) * 100) + '%</b></label><input type="range" min="10" max="100" value="' + Math.round((E.brush.op || 1) * 100) + '" id="dsg-bo" style="width:100%">';
    if(PKon && bt !== 'bucket' && bt !== 'lasso' && bt !== 'eraser' && bt !== 'select' && bt !== 'recolor'){ var pp = pkPref();   /* ★ v1.2.0 防抖、筆壓軟硬(跟創藝工坊共用);↔ 翻轉檢視 */
      h += '<div class="dsg-pkset"><div class="r">〰 <span class="lb">防抖</span><input type="range" min="0" max="100" value="' + pp.sl + '" id="dsg-sl"><b id="dsg-slv">' + pp.sl + '</b></div>' + (window.MGPK && MGPK.qsRow ? '<div class="r">' + MGPK.qsRow('id="dsg-qs"') + '</div>' : '')   /* ★ v1.626.0 長按變形狀秒數(0.5~2 秒,跟創藝工坊共用這台裝置的設定) */ + ''
        + '<div class="r">🖊 <span class="lb">筆壓</span><button data-dpc="soft"' + (pp.pc === 'soft' ? ' class="on"' : '') + '>軟</button><button data-dpc="std"' + (pp.pc === 'std' ? ' class="on"' : '') + '>標準</button><button data-dpc="hard"' + (pp.pc === 'hard' ? ' class="on"' : '') + '>硬</button></div>'
        + '<div class="r"><label style="display:flex;align-items:center;gap:.4vmin"><input type="checkbox" id="dsg-spd"' + (pp.spd ? ' checked' : '') + '><span class="lb">手指/滑鼠模擬筆壓</span><span>⚡</span></label></div></div>'; }
    h += '<div class="dsg-chips" style="margin-top:1vmin"><button data-pclr="1">🗑<span class="lb"> 清掉這個圖層</span></button>' + (PKon ? '<button data-dflip="1"' + (E.flip ? ' class="on"' : '') + '>↔<span class="lb"> 翻轉檢視</span></button>' : '') + '</div>';
    if(PKon && window.MGPK.guideDraw) h += gdPanel();   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)📏 繪圖輔助 */
    if(PKon && bt === 'mix' && window.MGPK && MGPK.mixer){ var mp = pkPref();   /* ★ v1.3.8 🎨 混色筆設定 */
      h += '<div class="dsg-pkset"><div class="r">🎯 <span class="lb">混色範圍</span><input type="range" min="0" max="100" value="' + mp.mixR + '" id="dsg-mxr"><b id="dsg-mxrv">' + mp.mixR + '</b></div>'
        + '<div class="r">🌀 <span class="lb">混色程度</span><input type="range" min="0" max="100" value="' + mp.mixA + '" id="dsg-mxa"><b id="dsg-mxav">' + mp.mixA + '</b></div></div>'
        + '<div class="dsg-tip">' + esc(T({ c: '🎨 混色筆:像真的顏料,畫過有顏色的地方會把底下的顏色沾起來,跟筆的顏色混在一起。混色範圍 = 一次沾多大一圈;混色程度 = 底下的顏色混進來多少(0 幾乎只畫筆的顏色、100 幾乎都是底下的顏色)。', p: '🎨 混色筆:拾取底色並與筆刷色混合。混色範圍 = 取色半徑;混色程度 = 底色混入比例。' })) + '</div>'; }
    else if(bt === 'stamp') h += '<div class="dsg-tip">' + esc(T({ c: '🏷 貼紙:點一下畫布就把貼紙蓋在目前的圖層上;📏 粗細越大貼紙越大。蓋好的貼紙跟畫的一樣,可以擦、可以剪下來搬。', p: '🏷 貼紙:點擊畫布蓋印於目前圖層;📏 粗細決定貼紙大小。' })) + '</div>';   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」) */
    else if(bt === 'smudge') h += '<div class="dsg-tip">' + esc(T({ c: '👆 塗抹:在畫好的顏色上推一推,顏色會被抹開、混在一起(不會加新顏色)。', p: '👆 塗抹:拖曳以推開、混合既有顏色。' })) + '</div>';
    else if(bt === 'mirror') h += '<div class="dsg-tip">' + esc(T({ c: '🦋 對稱筆:畫一邊,另一邊(以畫布中間的虛線為準)會自動畫出一樣的。', p: '🦋 對稱筆:以畫布中線左右鏡射同步繪製。' })) + '</div>';
    else if(bt === 'air') h += '<div class="dsg-tip">' + esc(T({ c: '💨 噴槍:像噴漆一樣噴出軟軟的霧,邊緣會淡掉;同一個地方多噴幾次或按住不動會越來越濃,適合畫腮紅、陰影、光暈和漸層。', p: '💨 噴槍:柔邊霧化筆觸,重複噴塗或停留會逐漸加深,適合陰影、腮紅、光暈與漸層。' })) + '</div>';   /* ★ v1.2.9 */
    else h += '<div class="dsg-tip">' + esc(T({ c: '📐 畫完一筆,筆先不要拿起來停 1 秒,會變成工整的直線、圓、三角形、長方形(向量形狀)。', p: '📐 筆畫結束停留 1 秒即自動轉為向量幾何形狀。' })) + '</div>';
  } else if(E.pm === 'pixel'){
    h += '<div class="dsg-sec">👾 <span class="lb">像素點陣(格子對齊)</span></div>';
    h += '<div class="dsg-sec"><span class="lb">格子數(橫向)</span></div><div class="dsg-chips">'; for(i = 0; i < ns.length; i++) h += '<button data-pxn="' + ns[i] + '"' + (E.px.n === ns[i] ? ' class="on"' : '') + '>' + ns[i] + '</button>'; h += '</div>';
    h += '<div class="dsg-chips" style="margin-top:1vmin"><button data-pxt="pen"' + (E.px.tool === 'pen' ? ' class="on"' : '') + '>✏️<span class="lb"> 點格子</span></button><button data-pxt="fill"' + (E.px.tool === 'fill' ? ' class="on"' : '') + '>🪣<span class="lb"> 油漆桶</span></button><button data-pxt="er"' + (E.px.tool === 'er' ? ' class="on"' : '') + '>🧽<span class="lb"> 擦掉</span></button>' + (PKon ? '<button data-xf="1">⤡<span class="lb"> 變形</span></button>' : '') + '<button data-pclr="1">🗑<span class="lb"> 清掉這個圖層</span></button></div>';
    h += '<div class="dsg-tip">' + esc(T({ c: '顏色在右邊的選色器選。', p: '顏色請於右側選色器選取。' })) + '</div>';
  } else {
    h += '<div class="dsg-sec">🔷 <span class="lb">向量繪圖:在畫面上拖曳畫出形狀</span></div><div class="dsg-chips">'; for(i = 0; i < sh.length; i++) h += '<button data-vsh="' + sh[i][0] + '"' + (E.vec.sh === sh[i][0] ? ' class="on"' : '') + '>' + sh[i][1] + '<span class="lb"> ' + sh[i][2] + '</span></button>'; h += '</div>';
    h += '<div class="dsg-sec">🎨 <span class="lb">填色</span></div>' + swatches(E.vec.fill, 'data-vf') + '<div class="dsg-chips"><button data-vf="none"' + (E.vec.fill === 'none' ? ' class="on"' : '') + '>🚫<span class="lb"> 無</span></button>' + (PKon ? '<button data-vpop="f">🎨<span class="lb"> 其他顏色</span></button>' : '') + '</div>';
    /* ★ v1.4.1(2026-12-03・老師「向量繪圖的邊框和填色新增『無』」)— 外框也可以選 🚫 無(只有填色、沒有框線) */
    h += '<div class="dsg-sec">🖊 <span class="lb">外框</span></div>' + swatches(E.vec.st, 'data-vs') + '<div class="dsg-chips"><button data-vs="none"' + (E.vec.st === 'none' ? ' class="on"' : '') + '>🚫<span class="lb"> 無</span></button>' + (PKon ? '<button data-vpop="s">🎨<span class="lb"> 其他顏色</span></button>' : '') + '</div>';
    h += '<label style="display:block;margin-top:1vmin">📏 <span class="lb">外框粗細</span> <b id="dsg-vswv">' + E.vec.sw + '</b></label><input type="range" min="0" max="30" value="' + E.vec.sw + '" id="dsg-vsw" style="width:100%">';
    h += '<div class="dsg-tip">畫好的形狀可以像其他素材一樣點選、移動、縮放、旋轉;選到後右邊可以改顏色。形狀都放在「🔷 物件層」。</div>';
  }
  h += '<div class="dsg-tip">⚠ 不要在圖上寫說明文字或名字;要寫字請用「🔤 文字貼片」。</div>';
  return h;
}
function libClick(ev){
  var E = S.ed, t = ev.target, a = null, v;
  if(t && t.closest && t.closest('[data-lref]')){ sfx('sfx-tap', 0.3); lrefImport(); return; }   /* ★ v1.627.0 📂 匯入參考圖(要在點擊當下開檔案選擇) */
  /* ★ v1.2.0 筆壓軟硬、↔ 翻轉檢視(只改看的方式,不記復原、不算操作次數;鎖定的作品也能翻轉來看) */
  var lq = t; while(lq && lq !== this && !(lq.getAttribute && lq.getAttribute('data-liq'))) lq = lq.parentNode;   /* ★ v1.2.8 液化方式 */
  if(lq && lq !== this && lq.getAttribute){ sfx('sfx-tap', 0.25); if(!E.liq) E.liq = { m: 'push', r: 60, s: 50, sp: 20 }; E.liq.m = lq.getAttribute('data-liq'); libPaint(); return; }
  var tq = t; while(tq && tq !== this && !(tq.getAttribute && (tq.getAttribute('data-dpc') || tq.getAttribute('data-dflip')))) tq = tq.parentNode;
  if(tq && tq !== this && tq.getAttribute){ sfx('sfx-tap', 0.25); if(tq.getAttribute('data-dpc')){ if(locked()) return; pkSet('pc', tq.getAttribute('data-dpc')); libPaint(); return; }
    E.flip = !E.flip; fitStage(); libPaint(); toast(E.flip ? T({ c: '↔ 畫面翻過來看了(作品沒變),再按一次翻回來', p: '↔ 已翻轉檢視(不影響作品)' }) : '↔ 翻回來了'); return; }
  var gq = t && t.closest ? t.closest('[data-gsy],[data-gsn],[data-gpp],[data-ggr],[data-ggy],[data-refw],[data-adj]') : null;   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)📏 繪圖輔助/🌗 黑白/🖼 小視窗(只改看的方式,不記復原、不算步數)、🎛 調整 */
  if(gq){ sfx('sfx-tap', 0.25); gdCmd(gq); return; }
  if(locked()) return;
  /* ★ v1.0.3 描圖參考:🦴 骨架(data-gp)/🖼 參考圖片(data-gr)/🖌 開始畫(data-tab2)/參考組收合(summary)。只改 d.guide,不記復原、不算操作次數 */
  var g0 = t, gk = null, gv = null;
  while(g0 && g0 !== this){ if(g0.getAttribute && g0.getAttribute('data-gvis')){ sfx('sfx-sel', 0.3); guideVis(2); return; } g0 = g0.parentNode; }   /* ★ v1.3.0 參考圖 隱藏/顯示 */
  g0 = t;
  while(g0 && g0 !== this && !gk){ if(g0.getAttribute){ if(g0.hasAttribute('data-pz')){ gk = 'pz'; gv = g0.getAttribute('data-pz'); } else if(g0.hasAttribute('data-gp')){ gk = 'gp'; gv = g0.getAttribute('data-gp'); } else if(g0.hasAttribute('data-gr')){ gk = 'gr'; gv = g0.getAttribute('data-gr'); } else if(g0.hasAttribute('data-tab2')){ gk = 'tab'; gv = g0.getAttribute('data-tab2'); } else if(g0.tagName === 'SUMMARY'){ gk = 'sum'; gv = g0.parentNode.getAttribute('data-rg'); } } g0 = g0.parentNode; }
  if(gk === 'pz'){ pzCmd(gv); return; }   /* ★ v1.0.5 3D 骨架按鈕 */
  if(gk === 'sum'){ setTimeout(function(){ var dd = $('dsg-lib') && $('dsg-lib').querySelector('details[data-rg="' + gv + '"]'), was = E.refOpen; E.refOpen = dd && dd.open ? gv : (E.refOpen === gv ? null : E.refOpen);
      if(E.r.kind === 'skin' && E.refOpen !== was){ var lb = $('dsg-lib'), sy = lb ? lb.scrollTop : 0; libPaint(); if(lb) lb.scrollTop = sy; } }, 0); return; }   /* ★ v1.2.8 角色組打開才載圖 ⇒ 打開時重畫一次 */
  if(gk === 'tab'){ sfx('sfx-sel', 0.3); E.tab = gv; pmApply(); tabsPaint(); libPaint(); return; }
  if(gk === 'gp' || gk === 'gr'){ sfx('sfx-sel', 0.3); var oa = (E.d.guide && E.d.guide.a) || 0.35, og = E.d.guide && E.d.guide.t === 'pose' ? E.d.guide : null;
    if(gk === 'gp' && og) pzSnap();   /* ★ v1.0.5 換範本前記一步,按「↶ 骨架上一步」可以回來 */
    E.d.guide = gv ? (gk === 'gp' ? { t: 'pose', id: gv, on: 1, a: oa, hb: og ? (og.hb || 0) : 0, fa: og ? (og.fa ? og.fa : undefined) : faNew(), flat: og && og.flat ? 1 : undefined, st: og && og.st ? og.st : undefined, tz: og ? (typeof og.tz === 'number' ? og.tz : undefined) : TZ_NEW, cf: og ? (og.cf ? 1 : undefined) : 1, zm: og && og.zm > 0 ? og.zm : 1, j: (og && og.j && og.j.p && og.j.lf && og.j.rf) ? pzPlace(pzFrom(gv, E.d.W, E.d.H, og.hb), og.j.p[0], Math.max(og.j.lf[1], og.j.rf[1])) : pzFrom(gv, E.d.W, E.d.H, og ? og.hb : 0), yw: og ? (og.yw || 0) : 0, pt: og ? (og.pt || 0) : 0 }   /* ★ v1.5.3 換姿勢:幾頭身、位置、遠近都留著 */ : { t: 'ref', src: gv, on: 1, a: oa }) : null;
    /* ★ v1.2.3 走路/奔跑是前後擺動,正面看手腳幾乎重疊 ⇒ 原本在正面視角時自動轉到「斜側」(35°)讓學生一眼看出步伐 */
    if(gk === 'gp' && E.d.guide && D.POSE_SAG && D.POSE_SAG[gv] && !Math.round(E.d.guide.yw || 0) && !Math.round(E.d.guide.pt || 0)){ E.d.guide.yw = 35; E.d.guide.pt = -8; }
    E.pj = null; pmApply(); libPaint(); lyPanel(); dirty(); if(gv) toast(gk === 'gp' ? T({ c: '🦴 人偶擺好了!拖圓點彎手腳,拖空白處轉一圈看', p: '🦴 已載入範本:拖曳關節調整姿勢,拖曳空白處旋轉視角' }) : '🖼 參考圖片放在畫布下面了,看著它自己畫出來吧!'); return; }
  while(t && t !== this){ if(t.getAttribute && !a){ if(t.getAttribute('data-add')) a = ['add', t.getAttribute('data-add')]; else if(t.getAttribute('data-slot')) a = ['slot', t.getAttribute('data-slot'), t.getAttribute('data-f')];
      else if(t.getAttribute('data-bt')) a = ['bt', t.getAttribute('data-bt')]; else if(t.getAttribute('data-tk')) a = ['tk', t.getAttribute('data-tk')]; else if(t.getAttribute('data-font')) a = ['font', t.getAttribute('data-font')];
      else if(t.getAttribute('data-addtext')) a = ['text']; else if(t.getAttribute('data-pc')) a = ['pc', t.getAttribute('data-pc')]; else if(t.getAttribute('data-pe')) a = ['pe', t.getAttribute('data-pe')]; else if(t.getAttribute('data-pclr')) a = ['pclr'];
      else if(t.getAttribute('data-pb')) a = ['pb', t.getAttribute('data-pb')];
      else if(t.getAttribute('data-br')) a = ['br', t.getAttribute('data-br')]; else if(t.getAttribute('data-stk')) a = ['stk', t.getAttribute('data-stk')]; else if(t.getAttribute('data-xf')) a = ['xf']; else if(t.getAttribute('data-mv')) a = ['mv']; else if(t.getAttribute('data-vpop')) a = ['vpop', t.getAttribute('data-vpop')];
      else if(t.getAttribute('data-pm')) a = ['pm', t.getAttribute('data-pm')]; else if(t.getAttribute('data-pxn')) a = ['pxn', t.getAttribute('data-pxn')]; else if(t.getAttribute('data-pxt')) a = ['pxt', t.getAttribute('data-pxt')];
      else if(t.getAttribute('data-vsh')) a = ['vsh', t.getAttribute('data-vsh')]; else if(t.getAttribute('data-vf')) a = ['vf', t.getAttribute('data-vf')]; else if(t.getAttribute('data-vs')) a = ['vs', t.getAttribute('data-vs')]; }
    t = t.parentNode; }
  if(!a) return;
  ev.stopPropagation(); if(a[0] === 'br' || a[0] === 'pe' || a[0] === 'stk') sfxNone(); else sfx('sfx-gentle', 0.35);   /* ★ sfx2 (2026-12-10)換筆刷/橡皮擦、選貼紙(蓋章)不出聲;其他照舊 */
  if(a[0] === 'add') addImg(a[1]);
  else if(a[0] === 'slot'){ beginOp(); if(a[2]) E.d.slots[a[1]] = a[2]; else delete E.d.slots[a[1]]; if(a[1] === 'full' && a[2]){ delete E.d.slots.body; delete E.d.slots.btm; delete E.d.slots.head; delete E.d.slots.hair; } if((a[1] === 'head' || a[1] === 'hair') && a[2]) delete E.d.slots.full; endOp(!!a[2]); layersPaint(); libPaint(); }
  else if(a[0] === 'bt'){ if(a[1] === E.d.bt) return; confirmBox('換體型會清掉目前選的人物部件(武器、寵物等不變),確定?', function(ok){ if(!ok) return; beginOp(); E.d.bt = a[1]; E.d.slots = { hair: 'hair_short_' + a[1], eye: 'eye_smile_' + a[1] }; E.d.tint = {}; endOp(); layersPaint(); libPaint(); }); }
  else if(a[0] === 'tk'){ E.tk = a[1]; libPaint(); if(E.sel >= 0 && E.d.items[E.sel].t === 'text'){ beginOp(); E.d.items[E.sel].tk = a[1]; endOp(true); layersPaint(); } }   /* ★ v1.0.2 文字換顏色 = 變色 */
  else if(a[0] === 'font'){ E.font = a[1]; libPaint(); if(E.sel >= 0 && E.d.items[E.sel].t === 'text'){ beginOp(); E.d.items[E.sel].font = a[1]; endOp(); layersPaint(); } }
  else if(a[0] === 'text'){ v = String(($('dsg-tx') || {}).value || '').replace(/\s+/g, ' ').trim().slice(0, D.TEXT_MAX);
    if(!v){ toast('先打字再放進畫面'); return; }
    if(wordHits(v).length){ toast('⚠ 有不適合的字詞,不能放'); return; }
    beginOp(); E.d.items.push({ t: 'text', txt: v, tk: E.tk, font: E.font, fs: Math.round(54 * E.d.W / 504), x: E.d.W / 2, y: E.d.H * 0.3, s: 1, r: 0, fx: 1, a: 1 }); E.sel = E.d.items.length - 1; endOp(true); layersPaint(); propPaint(); $('dsg-tx').value = ''; }
  else if(a[0] === 'pc'){ colorSet(a[1], false, true); libPaint(); }
  else if(a[0] === 'vpop'){ var vk = a[1]; window.MGPK.wheelPop(vk === 'f' ? (E.vec.fill !== 'none' ? E.vec.fill : '#ffd23f') : (E.vec.st !== 'none' ? E.vec.st : '#1b1b1b'), function(hx){ if(vk === 'f') E.vec.fill = hx; else E.vec.st = hx;
      if(E.sel >= 0 && E.d.items[E.sel] && E.d.items[E.sel].t === 'shape'){ beginOp(); if(vk === 'f') E.d.items[E.sel].fill = hx; else E.d.items[E.sel].st = hx; endOp(true); layersPaint(); } libPaint(); }, vk === 'f' ? '🎨 形狀填色' : '🖊 外框顏色'); }
  else if(a[0] === 'pm'){ E.pm = a[1]; lsSet('dsg_pm', a[1]); E.sel = -1; pmApply(); libPaint(); propPaint(); selPaint(); }
  else if(a[0] === 'pxn'){ E.px.n = +a[1]; lsSet('dsg_pxn', a[1]); gridDraw(); libPaint(); }
  else if(a[0] === 'pxt'){ E.px.tool = a[1]; libPaint(); }
  else if(a[0] === 'pb'){ beginOp(); E.d.pb = a[1] === '1'; endOp(); pmApply(); libPaint(); }
  else if(a[0] === 'vsh'){ E.vec.sh = a[1]; libPaint(); }
  else if(a[0] === 'vf' || a[0] === 'vs'){ if(a[0] === 'vf') E.vec.fill = a[1]; else E.vec.st = a[1];
    if(E.sel >= 0 && E.d.items[E.sel] && E.d.items[E.sel].t === 'shape'){ beginOp(); if(a[0] === 'vf') E.d.items[E.sel].fill = a[1]; else E.d.items[E.sel].st = a[1]; endOp(true); layersPaint(); }   /* ★ v1.0.2 形狀填色/外框色 = 變色 */
    libPaint(); }
  else if(a[0] === 'pe'){ E.brush.er = a[1] === '1'; libPaint(); }
  else if(a[0] === 'pclr'){ var cl = lyGet(E.al); if(!cl || cl.k !== 'p'){ toast('先在右邊選一個一般圖層'); return; } confirmBox('清掉「' + esc(cl.n) + '」畫的東西?(可以按 ↶ 復原)', function(ok){ if(!ok) return; var cv = plCv(cl.id); if(!cv) return; beginOp(); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); ovClearLayer(cl.id); plSave(cv); endOp(); }); }   /* ★ v1.2.4 清圖層也清掉它的重疊格;★ v1.2.6 那一層畫過的筆畫步數扣回 */   /* ★ v1.1.0 只清目前選的圖層 */
  else if(a[0] === 'stk'){ E.stk = a[1]; E.brush.t = 'stamp'; E.brush.er = false; tolClose(); libPaint(); fxDraw(); vdState(); toast(T({ c: '🏷 點畫布就能蓋上「' + a[1] + '」(📏 粗細 = 貼紙大小)', p: '🏷 點擊畫布蓋印貼紙' })); }   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」) */
  else if(a[0] === 'br'){ E.brush.t = a[1]; if(BRUSH[a[1]] && a[1] !== 'smudge'){ E.lastBr = a[1]; lsSet('dsg_br', a[1]); }   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)塗抹不當成「上一支筆」 */ fxDraw(); E.brush.er = a[1] === 'eraser'; if(a[1] !== 'bucket') tolClose(); libPaint();
    selBar(); vdState(); if(a[1] === 'select') toast(T({ c: '⬚ 在畫布上拉出要選的範圍(下面可以換形狀或 🪄 魔術棒)', p: '⬚ 拖曳建立選取範圍' })); else if(a[1] === 'recolor') toast(T({ c: '🔁 點一下畫好的色塊,換成右邊選的顏色', p: '🔁 點擊色塊換為目前顏色' }));   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」) */
    if(a[1] === 'lasso') toast(T({ c: '✂️ 把要剪下來的地方圈起來', p: '✂️ 圈選要剪下的範圍' })); else if(a[1] === 'bucket') toast(T({ c: '🪣 點一下要填色的地方,或把右邊的顏色拖進線條圍起來的地方', p: '🪣 點擊填色,或將右側色票拖曳至封閉區域' })); }
  else if(a[0] === 'xf'){ xformStart(); }
  else if(a[0] === 'mv'){ moveStart(); }
}
function addImg(src){
  var E = S.ed;
  imgGet(src, function(im){
    if(!im){ toast('這個素材還沒下載好,請稍後再試'); return; }
    var big = Math.max(im.naturalWidth, im.naturalHeight) || 1, s = Math.min(E.d.W, E.d.H) * 0.42 / big;
    beginOp();
    E.d.items.push({ t: 'img', src: src, x: E.d.W / 2 + (Math.random() - 0.5) * 60, y: E.d.H / 2 + (Math.random() - 0.5) * 60, s: +s.toFixed(3), r: 0, fx: 1, h: 0, b: 1, a: 1 });
    E.sel = E.d.items.length - 1; endOp(true); layersPaint(); propPaint();
  });
}

/* ── 畫面圖層 ── */
function tkDef(id){ var i; for(i = 0; i < D.TEXT_KINDS.length; i++){ if(D.TEXT_KINDS[i].id === id) return D.TEXT_KINDS[i]; } return D.TEXT_KINDS[0]; }
function fontDef(id){ var i; for(i = 0; i < D.FONTS.length; i++){ if(D.FONTS[i].id === id) return D.FONTS[i]; } return D.FONTS[0]; }
function itemTf(it){ return 'translate(-50%,-50%) rotate(' + (it.r || 0) + 'deg) scale(' + ((it.s || 1) * (it.fx || 1)) + ',' + (it.s || 1) + ')'; }
function filt(h, b){ return (h ? 'hue-rotate(' + h + 'deg) ' : '') + (b != null && b !== 1 ? 'brightness(' + b + ')' : '') || 'none'; }
function textStyle(it){ var k = tkDef(it.tk), f = fontDef(it.font), fs = it.fs || 54;
  return 'font-family:' + f.css.replace(/"/g, "'") + ';font-weight:' + f.w + ';font-size:' + fs + 'px;color:' + k.fg + ';padding:' + Math.round(fs * k.pad) + 'px ' + Math.round(fs * k.pad * 1.4) + 'px;' +
    (k.bg ? 'background:' + k.bg + ';border:' + Math.max(3, Math.round(fs * 0.08)) + 'px solid ' + k.bd + ';border-radius:' + Math.round(fs * k.r * 2) + 'px;' : '') + (k.st ? '-webkit-text-stroke:' + Math.max(2, Math.round(fs * 0.06)) + 'px ' + k.st + ';paint-order:stroke fill;' : ''); }
/* 向量形狀:同一條路徑字串給 SVG(畫面)與 Path2D(匯出)用,兩邊長得一樣 */
function shapePath(sh, w, h, pts){ var i, a, r, p = [], f = function(n){ return Math.round(n * 10) / 10; };
  /* ★ v1.1.0 長按變形狀/向量筆:poly = 封閉多邊形、pl = 折線、path = 平滑曲線(向量筆);pts = 物件內的座標 [[x,y],…] */
  if((sh === 'poly' || sh === 'pl') && pts && pts.length){ for(i = 0; i < pts.length; i++) p.push((i ? 'L' : 'M') + f(pts[i][0]) + ' ' + f(pts[i][1])); return p.join('') + (sh === 'poly' ? 'Z' : ''); }
  if(sh === 'path' && pts && pts.length){ p.push('M' + f(pts[0][0]) + ' ' + f(pts[0][1])); if(pts.length < 3){ for(i = 1; i < pts.length; i++) p.push('L' + f(pts[i][0]) + ' ' + f(pts[i][1])); return p.join(''); }
    for(i = 1; i < pts.length - 1; i++) p.push('Q' + f(pts[i][0]) + ' ' + f(pts[i][1]) + ' ' + f((pts[i][0] + pts[i + 1][0]) / 2) + ' ' + f((pts[i][1] + pts[i + 1][1]) / 2));
    p.push('L' + f(pts[pts.length - 1][0]) + ' ' + f(pts[pts.length - 1][1])); return p.join(''); }
  if(sh === 'rect') return 'M0 0H' + f(w) + 'V' + f(h) + 'H0Z';
  if(sh === 'ellipse') return 'M0 ' + f(h / 2) + 'A' + f(w / 2) + ' ' + f(h / 2) + ' 0 1 0 ' + f(w) + ' ' + f(h / 2) + 'A' + f(w / 2) + ' ' + f(h / 2) + ' 0 1 0 0 ' + f(h / 2) + 'Z';
  if(sh === 'tri') return 'M' + f(w / 2) + ' 0L' + f(w) + ' ' + f(h) + 'L0 ' + f(h) + 'Z';
  if(sh === 'line') return 'M0 ' + f(h / 2) + 'L' + f(w) + ' ' + f(h / 2);
  if(sh === 'heart') return 'M' + f(w / 2) + ' ' + f(h) + 'C' + f(-w * 0.1) + ' ' + f(h * 0.55) + ' ' + f(w * 0.05) + ' ' + f(-h * 0.1) + ' ' + f(w / 2) + ' ' + f(h * 0.25) + 'C' + f(w * 0.95) + ' ' + f(-h * 0.1) + ' ' + f(w * 1.1) + ' ' + f(h * 0.55) + ' ' + f(w / 2) + ' ' + f(h) + 'Z';
  for(i = 0; i < 10; i++){ a = -Math.PI / 2 + i * Math.PI / 5; r = i % 2 ? 0.4 : 1; p.push((i ? 'L' : 'M') + f(w / 2 + Math.cos(a) * r * w / 2) + ' ' + f(h / 2 + Math.sin(a) * r * h / 2)); }
  return p.join('') + 'Z'; }
function shapeOpen(sh){ return sh === 'line' || sh === 'pl' || sh === 'path'; }   /* ★ v1.1.0 不封閉的形狀不填色 */
function shapeSvg(it, i){ var p = (it.sw || 0) / 2 + 2, w = it.w, h = it.h, fl = shapeOpen(it.sh) ? 'none' : (it.fill || 'none');
  return '<svg data-i="' + i + '" width="' + (w + 2 * p) + '" height="' + (h + 2 * p) + '" viewBox="' + (-p) + ' ' + (-p) + ' ' + (w + 2 * p) + ' ' + (h + 2 * p) + '" style="left:' + it.x + 'px;top:' + it.y + 'px;transform:' + itemTf(it) + ';opacity:' + (it.a == null ? 1 : it.a) + '">' +
    '<path d="' + shapePath(it.sh, w, h, it.pts) + '" fill="' + esc(fl) + '" stroke="' + esc(it.sw ? it.st : 'none') + '" stroke-width="' + (it.sw || 0) + '" stroke-linejoin="round" stroke-linecap="round"/></svg>'; }
function slotList(d){ var a = [], i, sl, f; if(d.kind !== 'skin' || d.hd) return a;   /* ★ v1.0.3 手繪作品沒有人物底座 */
  if(!d.slots.full) a.push(['body_' + d.bt, null]);
  for(i = 0; i < D.SLOTS.length; i++){ sl = D.SLOTS[i].id; f = d.slots[sl]; if(f) a.push([f, d.tint[sl] || null]); }
  return a; }
function layersPaint(){
  var E = S.ed, d = E.d, h = '', sl = slotList(d), i, it;
  for(i = 0; i < sl.length; i++) h += '<img class="slot" src="' + esc(srcUrl('av:' + sl[i][0])) + '" style="width:' + d.W + 'px;height:' + d.H + 'px;filter:' + (sl[i][1] ? filt(sl[i][1][0], sl[i][1][1]) : 'none') + '">';
  for(i = 0; i < d.items.length; i++){ it = d.items[i];
    if(it.t === 'img') h += '<img data-i="' + i + '" src="' + esc(srcUrl(it.src)) + '" style="left:' + it.x + 'px;top:' + it.y + 'px;transform:' + itemTf(it) + ';opacity:' + (it.a == null ? 1 : it.a) + ';filter:' + filt(it.h, it.b) + '">';
    else if(it.t === 'shape') h += shapeSvg(it, i);
    else if(it.t === 'text') h += '<div class="txt" data-i="' + i + '" style="left:' + it.x + 'px;top:' + it.y + 'px;transform:' + itemTf(it) + ';opacity:' + (it.a == null ? 1 : it.a) + ';' + textStyle(it) + '">' + esc(it.txt) + '</div>'; }
  $('dsg-ly').innerHTML = h;
  var ims = $('dsg-ly').querySelectorAll('img[data-i]'); for(i = 0; i < ims.length; i++) ims[i].onload = selPaint;
  selPaint();
}
function itemEl(i){ return $('dsg-ly') ? $('dsg-ly').querySelector('[data-i="' + i + '"]') : null; }
function itemSize(i){ var el = itemEl(i), it = S.ed.d.items[i], w = 0, h = 0; if(!el) return [0, 0];
  if(it.t === 'img'){ w = el.naturalWidth || el.width; h = el.naturalHeight || el.height; } else if(it.t === 'shape'){ w = it.w + (it.sw || 0) + 4; h = it.h + (it.sw || 0) + 4; } else { w = el.offsetWidth; h = el.offsetHeight; }
  return [w * (it.s || 1), h * (it.s || 1)]; }
function selPaint(){
  var E = S.ed, b = $('dsg-sel'), it, sz;
  if(!E || !b) return;
  if(E.sel < 0 || !E.d.items[E.sel] || locked()){ b.style.display = 'none'; return; }
  it = E.d.items[E.sel]; sz = itemSize(E.sel);
  b.style.display = 'block'; b.style.left = (it.x - sz[0] / 2) + 'px'; b.style.top = (it.y - sz[1] / 2) + 'px'; b.style.width = sz[0] + 'px'; b.style.height = sz[1] + 'px'; b.style.transform = 'rotate(' + (it.r || 0) + 'deg)';
  b.style.borderWidth = Math.max(2, 3 / E.k) + 'px';
  var hd = b.firstChild, hs = 44 / E.k; hd.style.width = hd.style.height = hs + 'px'; hd.style.right = hd.style.bottom = (-hs / 2) + 'px'; hd.style.borderWidth = (4 / E.k) + 'px';
}
function itemUpd(i){ var el = itemEl(i), it = S.ed.d.items[i]; if(!el) return; el.style.left = it.x + 'px'; el.style.top = it.y + 'px'; el.style.transform = itemTf(it); el.style.opacity = it.a == null ? 1 : it.a; if(it.t === 'img') el.style.filter = filt(it.h, it.b); selPaint(); }

/* ── 右欄:選到的東西 ── */
function propPaint(){
  var E = S.ed, el = $('dsg-pitem'), h = '', it, nm;
  if(!el) return;
  if(E.sel < 0 || !E.d.items[E.sel]){
    /* ★ v1.1.0 老師 18:26「右側小提示和繳交標準變成一個說明視窗收合到右上方『怎麼玩』」 */
    el.innerHTML = '<div class="dsg-tip" style="margin-top:1.4vmin">❓ ' + esc(T({ c: '小提示和繳交標準在右上角「怎麼玩」', p: '操作提示與繳交標準請見右上角「怎麼玩」' })) + '</div>'; el.onclick = null; el.oninput = null; return;
  }
  it = E.d.items[E.sel]; nm = it.t === 'text' ? '🔤 ' + it.txt : it.t === 'shape' ? '🔷 形狀' : (it.src.indexOf('isl:') === 0 ? '🖼 素材' : '🎩 配件');
  h += '<div class="dsg-sec">' + esc(nm) + '</div>';
  h += '<label>大小</label><input type="range" min="5" max="400" value="' + Math.round((it.s || 1) * 100) + '" data-p="s">';
  h += '<label>角度</label><input type="range" min="-180" max="180" value="' + Math.round(it.r || 0) + '" data-p="r">';
  if(it.t === 'img'){ h += '<label>顏色</label><input type="range" min="-180" max="180" step="5" value="' + (it.h || 0) + '" data-p="h">'; h += '<label>亮度</label><input type="range" min="40" max="160" value="' + Math.round((it.b || 1) * 100) + '" data-p="b">'; }
  else if(it.t === 'shape'){ h += '<div style="display:flex;gap:1.4vmin;margin-top:1vmin;align-items:center;flex-wrap:wrap">' + (!shapeOpen(it.sh) ? '填色 <span class="dsg-sw" data-pp="fill" style="background:' + (it.fill && it.fill !== 'none' ? it.fill : '#ffffff') + '"></span>' + (it.fill && it.fill !== 'none' ? '<button class="dsg-b ghost" data-c="nofill" style="font-size:1.7vmin;padding:.4vmin .8vmin">🚫</button>' : '') : '') + ' 外框 <span class="dsg-sw" data-pp="st" style="background:' + (it.st && it.st !== 'none' ? it.st : '#ffffff') + '"></span>' + (it.st !== 'none' && it.sw ? '<button class="dsg-b ghost" data-c="nost" title="無外框" style="font-size:1.7vmin;padding:.4vmin .8vmin">🚫</button>' : '') + '</div>';   /* ★ v1.4.1 外框也能選「無」 */   /* ★ v1.1.0 改用環形選色器 */
    h += '<label>外框粗細</label><input type="range" min="0" max="30" value="' + (it.sw | 0) + '" data-p="sw">'; }
  else h += '<label>字的大小</label><input type="range" min="20" max="140" value="' + (it.fs || 54) + '" data-p="fs">';
  h += '<label>透明度</label><input type="range" min="30" max="100" value="' + Math.round((it.a == null ? 1 : it.a) * 100) + '" data-p="a">';
  h += '<div class="row"><button class="dsg-b ghost" data-c="flip">↔ 翻面</button><button class="dsg-b ghost" data-c="up">⬆ 往前</button><button class="dsg-b ghost" data-c="down">⬇ 往後</button><button class="dsg-b ghost" data-c="dup">⧉ 複製</button><button class="dsg-b red" data-c="del">🗑 刪除</button><button class="dsg-b ghost" data-c="none">✓ 取消選取</button></div>';
  el.innerHTML = h;
  el.oninput = function(ev){ var p = ev.target.getAttribute('data-p'), v = +ev.target.value, it2 = E.d.items[E.sel]; if(!p || !it2 || locked()) return;
    if(!E._pOp){ beginOp(); E._pOp = 1; E._pCol = 0; }
    if(p === 'h' || p === 'b' || p === 'fill' || p === 'st') E._pCol = 1;   /* ★ v1.0.2 色相/亮度/填色/外框色滑桿 = 變色;大小、旋轉、透明度、粗細、字級不算 */
    if(p === 's') it2.s = v / 100; else if(p === 'r') it2.r = v; else if(p === 'h') it2.h = v; else if(p === 'b') it2.b = v / 100; else if(p === 'a') it2.a = v / 100;
    else if(p === 'fs'){ it2.fs = v; layersPaint(); return; }
    else if(p === 'fill' || p === 'st'){ it2[p] = ev.target.value; layersPaint(); return; }
    else if(p === 'sw'){ it2.sw = v; layersPaint(); return; }
    itemUpd(E.sel); };
  el.onchange = function(ev){ if(ev.target.getAttribute('data-p') && E._pOp){ E._pOp = 0; endOp(!!E._pCol); E._pCol = 0; } };
  el.onclick = function(ev){ var c = ev.target.getAttribute && ev.target.getAttribute('data-c'), pp = ev.target.getAttribute && ev.target.getAttribute('data-pp'), a = E.d.items, i = E.sel, tmp;
    if(pp && !locked() && window.MGPK){ ev.stopPropagation(); var it3 = a[i]; window.MGPK.wheelPop(it3[pp] && it3[pp] !== 'none' ? it3[pp] : '#ffffff', function(hx){ if(!E.d.items[i]) return; beginOp(); E.d.items[i][pp] = hx; endOp(true); layersPaint(); propPaint(); }, pp === 'fill' ? '🎨 填色' : '🖊 外框顏色'); return; }
    if(!c || locked()) return; ev.stopPropagation(); sfx('sfx-tap', 0.3);
    if(c === 'none'){ E.sel = -1; propPaint(); selPaint(); return; }
    if(c === 'nofill'){ beginOp(); a[i].fill = 'none'; endOp(); layersPaint(); propPaint(); return; }
    if(c === 'nost'){ beginOp(); a[i].st = 'none'; endOp(); layersPaint(); propPaint(); return; }   /* ★ v1.4.1 無外框 */
    beginOp();
    if(c === 'flip') a[i].fx = -(a[i].fx || 1);
    else if(c === 'up' && i < a.length - 1){ tmp = a[i]; a[i] = a[i + 1]; a[i + 1] = tmp; E.sel = i + 1; }
    else if(c === 'down' && i > 0){ tmp = a[i]; a[i] = a[i - 1]; a[i - 1] = tmp; E.sel = i - 1; }
    else if(c === 'dup'){ tmp = JSON.parse(JSON.stringify(a[i])); tmp.x += 30; tmp.y += 30; a.push(tmp); E.sel = a.length - 1; }
    else if(c === 'del'){ a.splice(i, 1); E.sel = -1; }
    endOp(c === 'dup'); layersPaint(); propPaint(); };   /* 只有「複製一份」算增加;翻轉/往前/往後/刪除不算 */
}

/* ── 畫面手勢:選取/拖曳/縮放旋轉/畫筆 ── */
function stageBind(){
  var E = S.ed, st = $('dsg-stage'), cv = null, g = null, ctx = null, PK = window.MGPK;
  function pt(e){ return stPt(e.clientX, e.clientY); }   /* ★ v1.1.1 用畫布在螢幕上的實際大小換算(PC zoom 不再往下偏) */
  /* ★ v1.0.6 捏合縮放用:按下時先記「復原的下一步清單」與時間 */
  st.onpointerdown = function(e){
    if(e.pointerType === 'mouse' && e.button === 2){ e.preventDefault(); e.stopPropagation(); ctxMenu(e.clientX, e.clientY); return; }   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)滑鼠右鍵 = 選單(吸管/復原/重做/置中/選取) */
    if(E.adj){ e.preventDefault(); toast('🎛 先按上面的 ✅ 套用或取消'); return; }
    if(E.lmenu){ e.preventDefault(); e.stopPropagation(); E.lmenu = ''; lyPanel(); return; }   /* ★ v1.626.0(老師「功能小視窗(例如開圖層參照)開啟時,點畫布任意地方都要自動關閉」)這一下只關視窗、不畫 */
    if(E.eyed && !locked()){ e.preventDefault(); e.stopPropagation(); eyePick(pt(e), e.clientX, e.clientY); return; }   /* ★ v1.2.6 吸管開著:點畫布 = 吸色,不畫 */
    if(locked() || g) return;
    var rd0 = E.redo.slice(), t0 = now();
    downG(e);
    if(g){ g.rd = rd0; g.t0 = t0; }
  };
  function cap(e){ try{ st.setPointerCapture(e.pointerId); }catch(x){} }
  if(st.parentNode) st.parentNode.addEventListener('contextmenu', function(e){ if(e.cancelable) e.preventDefault(); });   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)不跳瀏覽器自己的右鍵選單 */
  /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)效能:下筆前的「原本樣子」改用複製畫布(drawImage 到暫存畫布),不再 getImageData 讀整張像素(舊 iPad 下筆會頓) */
  function cvCopy(c){ try{ var k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); return k; }catch(x){ return null; } }
  function cvBack(x, k){ if(!x || !k) return; var sv = 0; try{ x.save(); sv = 1; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'copy'; x.drawImage(k, 0, 0); }catch(e){} if(sv){ try{ x.restore(); }catch(e2){} } }   /* ★ v1.5.31 放回失敗也一定還原狀態(不然「整張取代」模式會留在圖層上) */
  /* ★ v1.5.31(2026-12-23・老師「美術設計師創作時的橡皮擦有時會失效,要離開回作品區再重新開啟作品才恢復正常」)暫存畫布用完立刻還記憶體(iPad 的畫布記憶體有上限,橡皮擦每一筆都複製一張,不還的話擦久了會滿) */
  function cvFree(k){ try{ if(k && k.width){ k.width = k.height = 0; } }catch(e){} }
  /* ★ v1.5.31(2026-12-23・老師「美術設計師創作時的橡皮擦有時會失效,要離開回作品區再重新開啟作品才恢復正常」)下筆前把圖層畫布的繪圖狀態整個重設:前面任何工具萬一中途出錯、留下沒還原的狀態(透明度、合成模式、位移、裁切),這一筆都不受影響 */
  function ctxClean(x){ var i; if(!x) return; try{ for(i = 0; i < 8; i++) x.restore(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.shadowBlur = 0; x.shadowColor = 'rgba(0,0,0,0)'; if(x.setLineDash) x.setLineDash([]); try{ x.filter = 'none'; }catch(ef){} }catch(e){} }
  /* 圖層圖還在載入(復原/重做/剛打開,PNG 還沒解完)⇒ 先不下筆:直接改圖層的工具(橡皮擦/混色/塗抹/液化/像素)這時畫會被載入完成的圖蓋回去,太快收筆還會把空白存成這一層 */
  function ldWait(c){ return !!(c && c._ldg && now() - c._ldg < 4000); }
  function endG(){
    var q = g; g = null; if(!q) return;
    if(q.hold) q.hold.stop();
    if(q.m === 'paint') brushEnd(q);
    else if(q.m === 'liq') liqEnd(q);   /* ★ v1.2.8 液化 */
    else if(q.m === 'qs') qsEnd(q);   /* ★ v1.3.1 形狀合進目前的圖層 */
    else if(q.m === 'px'){   /* 點格子/填色算增加,擦掉不算 */
      if(q.selC) pselKeep(cv, q.selC);   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)有選取:像素也只改選取裡面 */ cvFree(q.selC); q.selC = null; cvFree(q.snapC); q.snapC = null;
      var pxw = E.d.W / E.px.n, ovP;   /* ★ v1.2.6 像素筆也登記格子;像素橡皮擦擦掉的筆畫扣回步數(油漆桶填色不追蹤) */
      if(E.px.tool === 'er'){ ovP = ovStroke(E.al, q.pts || [], pxw, '', '', true); ovSub(ovP.sub); plSave(cv); endOp(false); }
      else if(E.px.tool === 'fill'){ plSave(cv); endOp(true); }
      else { plSave(cv); ovP = ovStroke(E.al, q.pts || [], pxw, 'px', E.brush.c, false); ovReg(E.al, ovP.cs, endOp(true)); } }
    else if(q.m === 'bk') bucketAt(q.p, E.brush.c, E.tol, true);
    else if(q.m === 'sel'){ E.pselDrag = null; pselEnd(q); }   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)⬚ 選取、🪄 魔術棒、🔁 換色、拖消失點 */
    else if(q.m === 'wand'){ if(!q.mv) wandAt(q.p); }
    else if(q.m === 'rc'){ if(!q.mv && recolorAt(q.p)) tolShow(); }
    else if(q.m === 'vp') fxDraw();
    else if(q.m === 'lasso'){ E.lassoPts = null; lassoEnd(q.pts); }
    else if(q.m === 'fl') flUp(q);
    else if(q.m === 'vec'){ if(!q.made){ beginOp(); E.d.items.push({ t: 'shape', sh: E.vec.sh, w: 120, h: E.vec.sh === 'line' ? 10 : 120, fill: E.vec.fill, st: E.vec.st, sw: E.vec.sw, x: q.x0, y: q.y0, s: 1, r: 0, fx: 1, a: 1 }); E.sel = E.d.items.length - 1; layersPaint(); }
      endOp(true); propPaint(); }   /* 畫出一個新形狀 = 增加 */
    else if(q.moved){ endOp(); propPaint(); }
  }
  E.gCancel = function(){
    if(!g) return; var q = g; g = null;
    if(q.hold) q.hold.stop();
    if(q.m === 'paint'){ if(now() - q.t0 < 350){ brushAbort(q); E.undo.pop(); E.redo = q.rd || []; E._bk = null; return; } g = q; endG(); return; }   /* 畫了比較久的那一筆:照常收筆保留 */
    if(q.m === 'px'){ if(q.snapC && now() - q.t0 < 350){ cvBack(ctx, q.snapC);   /* ★ v1.5.0 */ cvFree(q.snapC); q.snapC = null; cvFree(q.selC); q.selC = null; E.undo.pop(); E.redo = q.rd || []; E._bk = null; return; } g = q; endG(); return; }
    if(q.m === 'qs'){ scrOff(); restore(E.undo.pop()); E.redo = q.rd || []; E._bk = null; return; }
    if(q.m === 'liq'){ if(now() - q.t0 < 350){ liqAbort(q); return; } g = q; endG(); return; }   /* ★ v1.2.8 液化:剛按下就變兩指縮放 ⇒ 整筆取消 */
    if(q.m === 'sel' || q.m === 'wand' || q.m === 'rc' || q.m === 'vp'){ E.pselDrag = null; fxDraw(); return; }   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」) */
    if(q.m === 'bk' || q.m === 'lasso' || q.m === 'fl'){ E.lassoPts = null; if(E.float) E.float.hot = null; fxDraw(); return; }
    if(q.m === 'vec'){ if(q.made){ restore(E.undo.pop()); E.redo = q.rd || []; E._bk = null; } return; }
    if(q.moved){ restore(E.undo.pop()); E.redo = q.rd || []; E._bk = null; } else selPaint();
  };
  /* ══ ★ v1.1.0 自由手繪的 7 種畫筆(老師 18:26:鉛筆、水彩、蠟筆、毛筆、圓頭麥克筆、平頭麥克筆、向量筆)══
     一筆先畫在「草稿層」#dsg-scr(疊在作用圖層正上方),放開才用筆刷的透明度合進圖層 ⇒ 麥克筆同一筆重疊不會一塊深一塊淺。
     向量筆:放開後把整筆修成平滑曲線(★ v1.3.1 起畫進目前的圖層,剪刀可剪下搬移;舊作品裡已經在物件層的向量線條不變)。
     長按 2 秒(老師:手繪線條長按不放 2 秒自動變成向量直線、圓、幾何):筆停住出現倒數圈 ⇒ 變成工整的向量形狀,手先別放開可以拖一拖調大小。 */
  function brushStart(p, e){
    var b = E.brush, t = b.t, q = { m: 'paint', pid: e.pointerId, t: t, last: { x: p.x, y: p.y }, pts: [{ x: p.x, y: p.y }], w: b.w, c: b.c, pr: e.pressure || 0.5, cw: 0, er: t === 'eraser' };
    q.sy = symList(); if(E.gd && E.gd.persp.m && E.gd.persp.snap && PK && PK.perspDir) q.ps = { s: { x: p.x, y: p.y }, u: null };   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)對稱輔助(所有筆刷/橡皮擦)、透視線條吸附 */
    if((t === 'mix' && PK && PK.mixer) || (t === 'smudge' && PK && PK.smudgeSeg)){   /* ★ v1.3.8 🎨 混色筆:直接畫在作用圖層(要沾得到底下的顏色),取消時放回下筆前 */   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)👆 塗抹也一樣直接改作用圖層(MGPK.smudgeSeg,跟創藝工坊同一支) */
      var mp = pkPref(), pen0 = e.pointerType === 'pen', spd0 = !pen0 && mp.spd;
      try{ q.snapC = document.createElement('canvas'); q.snapC.width = cv.width; q.snapC.height = cv.height; q.snapC.getContext('2d').drawImage(cv, 0, 0); }catch(x){ q.snapC = null; }   /* ★ v1.4.7 下筆前的樣子改用畫布複製(不從顯示卡讀整張像素,下筆不頓) */
      if(t === 'smudge'){ q.smd = {}; q.c = ''; } else q.mixd = PK.mixer({ hex: b.c, amt: mp.mixA / 100, rng: mp.mixR / 100 }); q.lk = !!lkOn(); q.al = 0.45 * (b.op || 1); q.pen = pen0 || spd0; q.pr0 = q.pr;
      q.f = PK.stroke({ sl: mp.sl / 100, gamma: PK_GAMMA[mp.pc] || 1, pen: pen0, speed: spd0, step: Math.max(1, Math.min(3, b.w * 0.12)), scr: E.k || 1, onSeg: function(a2, b2){ q.pr = q.pen ? b2.p : q.pr0; bsegS(q, a2, b2); } });
      q.f.add(p.x, p.y, e.pressure || 0, PK.tiltOf(e), e.timeStamp || now());
      return q; }
    if(q.er){ q.snapC = cvCopy(cv);   /* ★ v1.5.0 橡皮擦:複製畫布(brushAbort 用 snapC 放回) */ eraseSeg(q, p, null); }
    else { q.x = scrOn(cv, (BRUSH[t] ? BRUSH[t].a : 1) * (b.op || 1)); q.rn = PK && PK.rng ? PK.rng((Math.random() * 4294967296) >>> 0) : Math.random; q.hue = Math.random() * 360;   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)炭筆/粉彩顆粒亂數、彩虹筆起始顏色 */
      if(PK && PK.grainBrush && (t === 'pencil' || t === 'crayon')){ var gk = 'gb_' + t; if(!E[gk]) E[gk] = PK.grainBrush({ kind: t, hex: b.c }); E[gk].setColor(b.c); q.gb = E[gk]; }   /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:鉛筆/蠟筆顆粒筆刷(每種一支重複用) */
      /* ★ v1.2.0(老師「畫筆感壓、即時反應和流暢感再提升」)共用 MGPK 筆畫濾波器:防抖+筆壓平滑/曲線+(手指/滑鼠)速度模擬筆壓+曲線內插;設定跟創藝工坊同一份(這台裝置) */
      var pp = pkPref(), pen = e.pointerType === 'pen', spd = !pen && pp.spd;
      if(PK && PK.stroke && t !== 'vec'){ q.pen = pen || spd; q.pr0 = q.pr;
        q.f = PK.stroke({ sl: pp.sl / 100, gamma: PK_GAMMA[pp.pc] || 1, pen: pen, speed: spd, step: Math.max(1, Math.min(3, b.w * 0.12)), scr: E.k || 1, onSeg: function(a2, b2){ q.pr = q.pen ? b2.p : q.pr0; q.tl = b2.t || 0; bsegS(q, a2, b2); } });
        q.f.add(p.x, p.y, e.pressure || 0, PK.tiltOf(e), e.timeStamp || now()); }
      else bsegS(q, p, { x: p.x + 0.01, y: p.y }); }
    if(t === 'air' && !q.er){   /* ★ v1.2.9 噴槍:筆停住不動也一直噴(像真的噴槍),所以不做「長按 2 秒變向量形狀」 */
      q.ap = { x: p.x, y: p.y }; q.airT = setInterval(function(){ if(g !== q || q.m !== 'paint' || !q.ap){ clearInterval(q.airT); q.airT = 0; return; } if(q.syS && q.sy && q.sy.length > 1){ for(var ai = 0; ai < q.syS.length; ai++){ if(q.syS[ai].ap) airDab(q, q.syS[ai].ap.x, q.syS[ai].ap.y, 0.55); } } else airDab(q, q.ap.x, q.ap.y, 0.55); }, 60); }   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)對稱:每個分身都持續噴 */
    else if(PK && !q.er) q.hold = PK.holdTimer(2000, 8, function(){ qsFire(q); });
    return q;
  }
  function brushMove(q, e){
    var evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || [e], i, p;
    if(!evs.length) evs = [e];
    if(q.lkC && !q.lkTold && now() - q.lkAt > 150){ q.lkAt = now(); var pk = pt(e); if(PK.lkOutside(q.lkC, pk.x, pk.y)){ q.lkTold = 1; PK.lkTip(toast); } }   /* ★ v1.5.15 畫到鎖定色彩區外 ⇒ 提示 */
    for(i = 0; i < evs.length; i++){ p = pt(evs[i]);
      if(q.ps){ if(!q.ps.u){ if(Math.abs(p.x - q.ps.s.x) + Math.abs(p.y - q.ps.s.y) < 12 / (E.k || 1)) continue; q.ps.u = PK.perspDir(q.ps.s, p, E.gd.persp); } p = PK.perspProj(q.ps, p); }   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)透視線條吸附 */
      if(q.f){ q.vd = Math.sqrt((p.x - q.last.x) * (p.x - q.last.x) + (p.y - q.last.y) * (p.y - q.last.y)); q.f.add(p.x, p.y, evs[i].pressure || 0, PK.tiltOf(evs[i]), evs[i].timeStamp || now()); q.last = { x: p.x, y: p.y }; if(q.pts.length < 4000) q.pts.push(q.last); continue; }   /* ★ v1.2.0 濾波器 */
      if(evs[i].pressure) q.pr = evs[i].pressure;
      if(q.er) eraseSeg(q, q.last, p);
      else bsegS(q, q.last, p);
      q.last = { x: p.x, y: p.y }; if(q.pts.length < 4000) q.pts.push(q.last); }
    if(q.hold){ q.hold.move(q.last.x, q.last.y, 8 / E.k); holdAnim(q); }
    if(E.psel && q.snapC && (q.er || q.mixd || q.smd)) selFixSoon(q);   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)直接改圖層的筆(橡皮擦/混色/塗抹):選取外面隨時放回原樣 */
  }
  function symList(){ var G = E.gd; return (G && G.sym && G.sym !== 'off' && PK && PK.symT) ? PK.symT(G.sym, G.symN, E.d.W, E.d.H) : null; }
  /* 對稱:同一段依對稱模式複製到每個分身;毛筆粗細/噴槍位置/彩虹顏色/塗抹沾的顏色每個分身各自記 */
  function bsegS(q, a, b){ var i, st, base; if(!q.sy || q.sy.length < 2){ bseg(q, a, b); return; } base = q.syS || (q.syS = []);
    for(i = 0; i < q.sy.length; i++){ st = base[i] || (base[i] = { cw: q.cw0 == null ? (q.cw0 = q.cw) : q.cw0, ap: q.ap, hue: q.hue0 == null ? (q.hue0 = q.hue) : q.hue0, smd: q.smd ? (i === 0 ? q.smd : {}) : null }); q.cw = st.cw; q.ap = st.ap; q.hue = st.hue; if(st.smd) q.smd = st.smd;
      bseg(q, q.sy[i](a), q.sy[i](b)); st.cw = q.cw; st.ap = q.ap; st.hue = q.hue; } }
  function eraseSeg(q, a, b){ var T = q.sy && q.sy.length > 1 ? q.sy : [function(v){ return v; }], i, a2, b2; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.shadowBlur = 0; ctx.shadowColor = 'rgba(0,0,0,0)'; try{ ctx.filter = 'none'; }catch(_ef){} if(ctx.setLineDash) ctx.setLineDash([]);   /* ★ v1.5.31(2026-12-23・老師「美術設計師創作時的橡皮擦有時會失效,要離開回作品區再重新開啟作品才恢復正常」)橡皮擦每一段都自己設好濃度 100%、不位移、不帶陰影濾鏡,不靠前一個工具留下的狀態 */ ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = ctx.strokeStyle = '#000'; ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1, +q.w || 6);
    for(i = 0; i < T.length; i++){ a2 = T[i](a); if(!b){ ctx.beginPath(); ctx.arc(a2.x, a2.y, Math.max(0.5, (+q.w || 6) / 2), 0, Math.PI * 2); ctx.fill(); continue; } b2 = T[i](b); ctx.beginPath(); ctx.moveTo(a2.x, a2.y); ctx.lineTo(b2.x, b2.y); ctx.stroke(); } ctx.restore(); }
  /* ★ v1.5.31(2026-12-23・老師「美術設計師創作時的橡皮擦有時會失效,要離開回作品區再重新開啟作品才恢復正常」)橡皮擦這一筆什麼都沒擦到時,查原因並提示(8 秒最多一次):有選取範圍 ⇒ 只能擦選取裡面;線條在別的圖層 ⇒ 說是哪一層;是物件層的文字/形狀/素材 ⇒ 說要先選物件層。
     只在「真的沒擦到」時才讀幾個點的像素(平常每一筆不多花時間) */
  function erWhy(q){ var pts = q.pts || [], a = lyList(), W = E.d.W, H = E.d.H, smp = [], i, j, p, x, y, n, L2, c2, hit = null, oL, it, d, hw, hh;
    if(now() - (E.erWhyAt || 0) < 8000 || !pts.length) return;
    if(E.psel){ E.erWhyAt = now(); toast(T({ c: '⬚ 現在有「選取範圍」,橡皮擦只能擦選取裡面。要擦別的地方,先按下面的「✖ 取消選取」', p: '⬚ 目前有選取範圍,橡皮擦僅作用於選取內;請先取消選取' })); return; }
    n = Math.min(6, pts.length); for(i = 0; i < n; i++){ p = pts[n > 1 ? Math.round(i * (pts.length - 1) / (n - 1)) : 0]; x = Math.round(p.x); y = Math.round(p.y); if(x >= 0 && y >= 0 && x < W && y < H) smp.push([x, y]); }
    if(!smp.length) return;
    for(j = a.length - 1; j >= 0 && !hit; j--){ L2 = a[j]; if(L2.k !== 'p' || !L2.vis || L2.id === E.al) continue; c2 = plCv(L2.id); if(!c2) continue;
      for(i = 0; i < smp.length; i++){ try{ if(c2.getContext('2d').getImageData(smp[i][0], smp[i][1], 1, 1).data[3] > 24){ hit = L2; break; } }catch(eg){ break; } } }
    if(hit){ E.erWhyAt = now(); L2 = lyGet(E.al); toast(T({ c: '🧽 這裡的線條不在現在選的圖層「' + (L2 ? L2.n : '') + '」,是畫在「' + hit.n + '」。先到右邊 📚 圖層點一下「' + hit.n + '」再擦', p: '🧽 此處內容位於圖層「' + hit.n + '」,請先於圖層面板選取該圖層再擦除' })); return; }
    oL = lyGet('o'); if(!oL || !oL.vis || !E.d.items || !E.d.items.length) return;
    for(j = 0; j < E.d.items.length; j++){ it = E.d.items[j]; if(typeof it.x !== 'number') continue; d = Math.abs(it.s || 1); hw = Math.max(20, (it.w || 120) * d / 2); hh = Math.max(20, (it.h || 120) * d / 2);
      for(i = 0; i < smp.length; i++){ if(Math.abs(smp[i][0] - it.x) <= hw && Math.abs(smp[i][1] - it.y) <= hh){ E.erWhyAt = now(); toast(T({ c: '🧽 這是「' + oL.n + '」裡的文字、形狀或素材,不是畫的線。先到右邊 📚 圖層點一下「' + oL.n + '」再用橡皮擦(會問你要不要變成可以擦的圖層)', p: '🧽 此為物件層內容;請先選取物件層再使用橡皮擦(可點陣化後擦除)' })); return; } } } }
  /* zoomBind 用:某一根手指被判定成手掌/已經不在螢幕上(漏送放開)⇒ 它正在畫的那一筆照常收筆 */
  E.gDrop = function(pid){ if(!g || String(g.pid) !== String(pid)) return; if(g.m === 'bk' || g.m === 'lasso' || g.m === 'sel' || g.m === 'wand' || g.m === 'rc'){ E.gCancel(); return; } endG(); };
  function selFixSoon(q){ if(q.sfR) return; q.sfR = requestAnimationFrame(function(){ q.sfR = 0; if(g === q) pselKeep(cv, q.snapC); }); }
  function selFixNow(q){ if(q.sfR){ cancelAnimationFrame(q.sfR); q.sfR = 0; } if(E.psel && q.snapC) pselKeep(cv, q.snapC); }
  /* ★ v1.2.9 噴槍一團霧:軟邊圓形漸層(中心濃、邊緣透明)+ 幾顆細小噴點;筆壓越大越濃,k = 按住不動時每 60ms 補噴的比例 */
  function airDab(q, x, y, k){
    var X = q.x, r = Math.max(2, q.w * 0.8), al = Math.min(1, 0.075 * (0.35 + 0.9 * (q.pr || 0.5)) * k), gr, i, an, rr;
    if(!X) return;
    gr = X.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, q.c); gr.addColorStop(1, q.c + '00');
    X.globalAlpha = al; X.fillStyle = gr; X.beginPath(); X.arc(x, y, r, 0, Math.PI * 2); X.fill();
    X.fillStyle = q.c;
    for(i = 0; i < 3; i++){ an = Math.random() * Math.PI * 2; rr = r * Math.sqrt(Math.random()); X.globalAlpha = Math.min(1, al * 2.2); X.fillRect(x + Math.cos(an) * rr - 0.6, y + Math.sin(an) * rr - 0.6, 1.2, 1.2); }
    X.globalAlpha = 1; }
  function bseg(q, a, b){
    var X = q.x, t = q.t, w = q.w, dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy), n, i, k, u, x0, y0, r;
    if(q.mixd){ q.mixd.seg(ctx, cv, a, b, w, q.al * (q.pen ? 0.35 + 0.65 * (q.pr || 0.5) : 1), q.lk); return; }   /* ★ v1.3.8 混色筆 */
    if(q.smd){ PK.smudgeSeg(ctx, cv, q.smd, a, b, w, w, 0.62 * (E.brush.op || 1) * (q.pen ? 0.35 + 0.65 * (q.pr || 0.5) : 1), q.lk); return; }   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)👆 塗抹(同創藝工坊的濃度與筆壓) */
    X.fillStyle = X.strokeStyle = q.c; X.lineCap = X.lineJoin = 'round'; X.globalAlpha = 1;
    /* ★ v1.5.17(2026-12-10・老師「優化所有的筆刷,使其更如名稱般的手感與視覺效果,且感應筆觸壓力更精準」)各筆刷自己的筆壓手感(MGPK.FEEL):
       水彩壓下去筆毛散開變粗、蠟筆輕畫淡重畫實、麥克筆毛氈頭幾乎不變;鉛筆、毛筆原本就有自己的筆壓算法不重複套 */
    var fe = (q.pen && PK && PK.feel && t !== 'pencil' && t !== 'ink' && t !== 'vec') ? PK.feel(t, q.pr == null ? 1 : q.pr) : null; if(fe) w = Math.max(1, w * fe.w);
    if(q.gb){ q.gb.seg(X, a, b, t === 'pencil' ? Math.max(1, w * 0.4 * (0.6 + 0.8 * q.pr)) : w, t === 'pencil' ? (q.pen && PK.feel ? 0.95 * PK.feel('pencil', q.pr).a : 0.95) : (fe ? fe.a : 1)); return; }   /* ★ v1.5.17 鉛筆/蠟筆輕畫淡、重畫深 */   /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:鉛筆/蠟筆改用 PK.grainBrush 紙紋顆粒(一段一次填滿,比原本逐點亂數方塊省) */
    if(t === 'pencil'){ X.globalAlpha = 0.85; X.lineWidth = Math.max(1, w * 0.4 * (0.6 + 0.8 * q.pr)); X.beginPath(); X.moveTo(a.x, a.y); X.lineTo(b.x, b.y); X.stroke();
      n = Math.ceil(d / 3); for(i = 0; i < n; i++){ if(Math.random() < 0.35){ u = Math.random(); X.globalAlpha = 0.25; X.fillRect(a.x + dx * u + (Math.random() - 0.5) * w * 0.5, a.y + dy * u + (Math.random() - 0.5) * w * 0.5, 1.2, 1.2); } } X.globalAlpha = 1; return; }
    if((t === 'charcoal' || t === 'pastel') && PK && PK.dabLine){ var BD = BRUSH[t];   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)🖤 炭筆/🖍 粉彩:創藝工坊同一支圓點筆頭(顆粒碎點、抖動、筆壓濃淡、筆傾斜側鋒變淡) */
      X.globalAlpha = BD.al * (fe ? fe.a : 1) * (q.tl ? 1 - q.tl * 0.4 : 1); PK.dabLine(X, a, b, w, w, { c: q.c, soft: BD.soft, grit: BD.grit, jitter: BD.jit, rn: q.rn }); X.globalAlpha = 1; return; }
    if((t === 'rainbow' || t === 'neon') && PK && PK.lineFx){ PK.lineFx(X, a.x, a.y, b.x, b.y, w, q.c, t === 'rainbow' ? q : null, t === 'neon'); return; }   /* 🌈 彩虹筆、✨ 霓虹筆 */
    if(t === 'mirror'){ var MW = E.d.W; X.lineWidth = w; X.beginPath(); X.moveTo(a.x, a.y); X.lineTo(b.x, b.y); X.moveTo(MW - a.x, a.y); X.lineTo(MW - b.x, b.y); X.stroke(); return; }   /* 🦋 對稱筆:以畫布中線左右鏡射 */
    if(t === 'air'){ n = Math.max(1, Math.ceil(d / Math.max(0.8, w * 0.14))); for(i = 1; i <= n; i++){ u = i / n; airDab(q, a.x + dx * u, a.y + dy * u, 1); } q.ap = { x: b.x, y: b.y }; X.globalAlpha = 1; return; }   /* ★ v1.2.9 噴槍 */
    if(t === 'water'){ n = Math.max(1, Math.ceil(d / Math.max(1, w * 0.22))); for(i = 1; i <= n; i++){ u = i / n; x0 = a.x + dx * u; y0 = a.y + dy * u; r = w * 0.6;
        var gr = X.createRadialGradient(x0, y0, 0, x0, y0, r); gr.addColorStop(0, q.c + '99'); gr.addColorStop(0.72, q.c + 'cc'); gr.addColorStop(0.9, q.c); gr.addColorStop(1, q.c + '00'); X.globalAlpha = 0.14 * (fe ? fe.a : 1);   /* ★ v1.5.17 水彩水痕邊(中間淡、邊緣顏料堆積)＋筆壓濃淡 */ X.fillStyle = gr; X.beginPath(); X.arc(x0, y0, r, 0, Math.PI * 2); X.fill(); } X.globalAlpha = 1; return; }
    if(t === 'crayon'){ n = Math.max(1, Math.ceil(d / Math.max(1, w * 0.18))); for(i = 1; i <= n; i++){ u = i / n; x0 = a.x + dx * u; y0 = a.y + dy * u;
        for(k = 0; k < 7; k++){ var ang = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * w / 2, s2 = w * (0.08 + Math.random() * 0.12); X.globalAlpha = (0.45 + Math.random() * 0.5) * (fe ? fe.a : 1); X.fillRect(x0 + Math.cos(ang) * rr - s2 / 2, y0 + Math.sin(ang) * rr - s2 / 2, s2, s2); } } X.globalAlpha = 1; return; }
    if(t === 'ink'){   /* 毛筆:畫得快變細、慢變粗,起筆漸粗 */
      var tw = w * (1.25 - Math.min(1, (q.f ? (q.vd || 0) : d) / Math.max(4, w * 1.4)) * 0.85) * (0.55 + 0.9 * q.pr); if(!q.cw) q.cw = w * 0.35; var w0 = q.cw; q.cw = q.cw + (tw - q.cw) * 0.35;
      n = Math.max(1, Math.ceil(d / Math.max(0.8, Math.min(w0, q.cw) * 0.25))); for(i = 1; i <= n; i++){ u = i / n; r = Math.max(0.6, (w0 + (q.cw - w0) * u) / 2); X.beginPath(); X.arc(a.x + dx * u, a.y + dy * u, r, 0, Math.PI * 2); X.fill(); } return; }
    if(t === 'mflat'){   /* 平頭麥克筆:斜 45° 的扁筆頭掃過去 */
      var vx = Math.cos(-Math.PI / 4) * w / 2, vy = Math.sin(-Math.PI / 4) * w / 2, h2 = w * 0.12;
      X.beginPath(); X.moveTo(a.x + vx, a.y + vy); X.lineTo(b.x + vx, b.y + vy); X.lineTo(b.x - vx, b.y - vy); X.lineTo(a.x - vx, a.y - vy); X.closePath(); X.fill();
      X.lineWidth = h2; X.lineCap = 'butt'; X.beginPath(); X.moveTo(b.x + vx, b.y + vy); X.lineTo(b.x - vx, b.y - vy); X.stroke(); return; }
    X.lineWidth = t === 'vec' ? Math.max(2, w * 0.6) : w; X.beginPath(); X.moveTo(a.x, a.y); X.lineTo(b.x, b.y); X.stroke();   /* 圓頭麥克筆、向量筆(預覽) */
  }
  function airStop(q){ if(q && q.airT){ clearInterval(q.airT); q.airT = 0; } }
  function brushAbort(q){ airStop(q); if(q.er || q.mixd || q.smd){ if(q.snap){ try{ ctx.putImageData(q.snap, 0, 0); }catch(x){} } else if(q.snapC){ cvBack(ctx, q.snapC); } cvFree(q.snapC); q.snapC = null; } else scrOff(); }
  function brushEnd(q){
    if(q.er){ selFixNow(q); var erH0 = null; try{ erH0 = fzIs(E.pls[E.al]) ? E.pls[E.al].h : (q.snapC ? fzHash(q.snapC) : null); }catch(_eh){} cvFree(q.snapC); q.snapC = null; var ovE = ovStroke(E.al, ovPtsS(q), q.w, '', '', true); ovSub(ovE.sub); plSave(cv); endOp(false); try{ if(erH0 && fzIs(E.pls[E.al]) && E.pls[E.al].h === erH0) erWhy(q); }catch(_ew){} return; }   /* ★ v1.5.31 這一筆什麼都沒擦到 ⇒ 說明原因 */
    if(q.mixd || q.smd){ if(q.f) q.f.end(); selFixNow(q); cvFree(q.snapC); q.snapC = null; plSave(cv); var ovX = ovStroke(E.al, ovPtsS(q), q.w, q.t, q.c, false);   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)塗抹跟畫一筆一樣算步數(畫面沒變不算、同處重複塗不加) */ if(ovX.same) endOp(false); else ovReg(E.al, ovX.cs, endOp(true)); return; }   /* ★ v1.3.8 混色筆:畫在原圖層上,跟一般筆一樣算步數 */   /* 橡皮擦不算操作次數(★ v1.2.4 擦過的格子從重疊格清掉;★ v1.2.6 擦掉七成以上的筆畫扣回步數) */
    /* ★ v1.3.1(2026-11-30・老師「向量筆畫出的圖要自動包含到圖層內,並且讓剪裁工具可以剪下調整位置」)— 向量筆整筆修成平滑曲線後,
       直接畫進「目前的圖層」(不再放物件層)⇒ ✂️ 剪刀/變形可以剪下來搬位置;阿爾法鎖定、筆刷透明度照樣有效 */
    if(q.t === 'vec'){ var it = pathItem(q.pts, q.c, Math.max(2, Math.round(q.w * 0.6))); if(!it){ scrOff(); E.undo.pop(); E.redo = q.rd || []; E._bk = null; return; }
      var vAl = (BRUSH.vec ? BRUSH.vec.a : 1) * (E.brush.op || 1); shapeDraw(scrOn(cv, vAl), it, scrK()); scrSelClip(); scrMerge(cv, vAl); plSave(cv);
      var ovV = ovStroke(E.al, q.pts, q.w, q.t, q.c, false); ovReg(E.al, ovV.cs, endOp(true)); return; }
    if(q.f) q.f.end();   /* ★ v1.2.0 防抖收筆:追上最後一點 */
    airStop(q);
    scrSelClip(); scrMerge(cv, (BRUSH[q.t] ? BRUSH[q.t].a : 1) * (E.brush.op || 1)); plSave(cv);   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)有選取:只留選取裡面 */
    var ovR = ovStroke(E.al, ovPtsS(q), q.w, q.t, q.c, false);   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)對稱的分身一起登記 */   /* ★ v1.2.4 描同一條線/塗同一塊(同筆刷或同色重疊 ≥70%)⇒ 不加步數 */
    if(ovR.same){ endOp(false); if(!E.ovTold){ E.ovTold = 1; toast(T({ c: '✋ 在同一條線或同一塊上,用一樣的筆刷或顏色重複塗,只算一步喔', p: '✋ 以相同筆刷或顏色重疊描繪同一處,不重複計算操作次數' })); } }
    else ovReg(E.al, ovR.cs, endOp(true));   /* ★ v1.2.6 登記這一筆(有沒有算步數),之後被擦掉才扣得回來 */
  }
  function qsFire(q){
    if(g !== q || q.m !== 'paint') return;
    var sh = PK.recog(q.pts), it;
    if(!sh){ toast(T({ c: '📐 認不出是什麼形狀,再畫清楚一點試試', p: '📐 無法辨識形狀,請再試一次' })); fxDraw(); return; }
    /* ★ v1.3.1 長按變出的工整形狀也畫進目前的圖層(先畫在草稿層預覽,放開才合進去)⇒ 剪刀可以剪下調整位置 */
    if(q.f){ try{ q.f.end(); }catch(_fe){} q.f = null; }
    it = shapeItem(sh, q.c, Math.max(2, Math.round(q.t === 'vec' ? q.w * 0.6 : q.w * (q.t === 'pencil' ? 0.4 : 1))));
    q.m = 'qs'; q.qs = { s0: sh, p0: { x: q.last.x, y: q.last.y }, it: it, c: it.st, w: it.sw, al: (BRUSH[q.t] ? BRUSH[q.t].a : 1) * (E.brush.op || 1) };
    shapeDraw(scrOn(cv, q.qs.al), it, scrK());
    sfx('sfx-gentle', 0.4); fxDraw();
    toast(T({ c: '📐 變成' + sh.n + '了(畫在目前的圖層上,可以用 ✂️ 剪下來搬位置)!手先別放開,拖一拖可以調大小', p: '📐 已轉為' + sh.n + '(位於目前圖層,可用剪刀移動);拖曳可調整大小,放開完成' }));
  }
  function qsAdjust(q, p){ var s = PK.shapeAdjust(q.qs.s0, q.qs.p0, p), it = shapeItem(s, q.qs.c, q.qs.w); q.qs.s = s; q.qs.it = it; shapeDraw(scrOn(cv, q.qs.al), it, scrK()); }
  /* ★ (2026-12-07・老師「創藝工坊全修」)接 MGPK v1.3.0:QuickShape 第二指吸附 — E.qsOn(pid) = 目前這一筆已經變成形狀、還按著,而且 pid 不是畫畫的那一指;E.qsSnap() = 立刻吸成正圓/正方形/45° 直線並重畫。
     之後繼續拖時 PK.shapeAdjust 不給第 4 個參數,會自己看 PK.qsSnapHeld(另一指還按著就繼續吸附,放開就恢復自由調整) */
  E.qsOn = function(pid){ return !!(g && g.m === 'qs' && g.qs && pid !== g.pid && S.ed === E); };
  E.qsSnap = function(){ var q = g; if(!q || q.m !== 'qs' || !q.qs || !PK.shapeSnap) return; var s = PK.shapeSnap(q.qs.s || q.qs.s0), it = shapeItem(s, q.qs.c, q.qs.w); q.qs.s = s; q.qs.it = it; shapeDraw(scrOn(cv, q.qs.al), it, scrK()); };
  function qsEnd(q){ scrSelClip(); scrMerge(cv, q.qs.al); plSave(cv); var ovQ = ovStroke(E.al, q.pts, q.w, q.t, q.c, false); ovReg(E.al, ovQ.cs, endOp(true)); }
  function holdAnim(q){ if(E.hAnim) return; E.hAnim = 1; (function tk(){ if(g !== q || q.m !== 'paint' || !q.hold || !q.hold.on){ E.hAnim = 0; E.holdQ = null; fxDraw(); return; } E.holdQ = q; fxDraw(); setTimeout(tk, 60); })(); }
  function downG(e){
    var t = e.target, p = pt(e), i, it, rc, tl;
    if(E.float){ e.preventDefault(); var hk = PK.floatHit(E.float.F, p, 14 / E.k, E.xmode); if(!hk) return; g = { m: 'fl', pid: e.pointerId, k: hk, st: PK.floatDragStart(E.float.F, hk, p) }; E.float.hot = hk; cap(e); fxDraw(); return; }   /* ★ v1.1.0 剪下/變形中只操作浮動圖片 */
    if(E.tab === 'paint' && E.pm !== 'vector' && ((E.pm === 'pixel' && E.px.tool === 'er') || (E.pm !== 'pixel' && (E.brush.t === 'eraser' || E.brush.t === 'lasso'))) && objRasterAsk()){ e.preventDefault(); return; }   /* ★ v1.3.6 物件層選著時用橡皮擦/剪刀 ⇒ 先問要不要變成一般圖層 */
    if(E.tab === 'paint' && E.pm === 'free' && PK && E.gd && E.gd.persp.m && PK.perspHit){ var vh = PK.perspHit(E.gd.persp, p, 14 / (E.k || 1)); if(vh >= 0){ e.preventDefault(); g = { m: 'vp', pid: e.pointerId, i: vh }; cap(e); return; } }   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)拖紅色消失點 */
    if(E.tab === 'paint' && S.rotAnim){ e.preventDefault(); return; }   /* ★ v1.5.32 畫布正在轉(0.2 秒動畫)時先不下筆:畫布在筆下面移動,畫出來的線會跟筆尖對不上 */
    if(E.tab === 'paint' && E.pm !== 'vector' && ldWait(plCv(E.al))){ e.preventDefault(); return; }   /* ★ v1.5.31 圖層圖還在載入:這一下先不畫 */
    if(E.tab === 'paint' && E.pm === 'pixel'){ cv = apc(); if(!cv) return; ctx = cv.getContext('2d'); if(!plVisOk()) return; e.preventDefault();
      if(E.px.tool === 'er' && lkOn()){ toast(T({ c: '🔒 這個圖層開了阿爾法鎖定,不能擦(在圖層 ⋯ 裡關掉)', p: '🔒 阿爾法鎖定中無法使用橡皮擦' })); return; }   /* ★ v1.5.31 像素橡皮擦遇到鎖定原本完全沒反應也沒說明 */
      ctxClean(ctx); beginOp(); g = { m: 'px', pid: e.pointerId, pts: [{ x: p.x, y: p.y }] }; if(E.psel) g.selC = cvCopy(cv);
      if(e.pointerType === 'touch') g.snapC = cvCopy(cv);   /* ★ v1.5.0 像素模式手指:複製畫布取代整張 getImageData */
      cap(e);
      if(E.px.tool !== 'er') rcUse(E.brush.c);   /* ★ v1.3.7 最近用過的顏色 */
      if(E.px.tool === 'fill'){ pxFill(p); g.done = true; } else pxDot(p); return; }
    if(E.tab === 'paint' && E.pm !== 'vector' && PK){ tl = E.brush.t;
      if(tl === 'bucket'){ e.preventDefault(); g = { m: 'bk', pid: e.pointerId, p: p }; cap(e); return; }   /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)油漆桶也抓住指標:在畫布外放開也收得到,不會卡住之後都畫不了 */
      if(tl === 'liquify'){ e.preventDefault(); liqStart(p, e); return; }   /* ★ v1.2.8 液化 */
      if(tl === 'stamp'){ e.preventDefault(); stampAt(p); return; }   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)🏷 貼紙 */
      if(tl === 'lasso'){ e.preventDefault(); tolClose(); g = { m: 'lasso', pid: e.pointerId, pts: [p] }; E.lassoPts = g.pts; cap(e); return; }
      if(tl === 'select'){ e.preventDefault(); tolClose(); if(E.selMode === 'wand'){ g = { m: 'wand', pid: e.pointerId, p: p, sx: e.clientX, sy: e.clientY }; cap(e); return; } g = { m: 'sel', pid: e.pointerId, k: E.selMode || 'rect', a: p, b: null, pts: [p] }; E.pselDrag = g; cap(e); return; }   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)⬚ 選取(放開才決定)、🔁 換色(放開才換;中途變兩指縮放就取消) */
      if(tl === 'recolor'){ e.preventDefault(); g = { m: 'rc', pid: e.pointerId, p: p, sx: e.clientX, sy: e.clientY }; cap(e); return; } }
    if(E.tab === 'paint' && E.pm !== 'vector'){ cv = apc(); if(!cv) return; ctx = cv.getContext('2d'); if(!plVisOk()) return; e.preventDefault();
      if(E.brush.t === 'eraser' && lkOn()){ toast(T({ c: '🔒 這個圖層開了阿爾法鎖定,不能擦(在圖層 ⋯ 裡關掉)', p: '🔒 阿爾法鎖定中無法使用橡皮擦' })); return; }
      ctxClean(ctx);   /* ★ v1.5.31 */
      tolClose(); beginOp(); g = brushStart(p, e); cap(e);
      if(g && E.brush.t !== 'eraser' && !E.brush.er && lkOn() && PK && PK.lkOutside){ g.lkC = cv; g.lkAt = now(); if(PK.lkOutside(cv, p.x, p.y)){ g.lkTold = 1; PK.lkTip(toast); } }   /* ★ v1.5.15 阿爾法鎖定:在鎖定色彩區以外下筆 ⇒ 提示 */ if(E.brush.t !== 'eraser' && !E.brush.er) rcUse(E.brush.c); return; }   /* ★ v1.3.7 最近用過的顏色(下筆後才記,不拖慢下筆) */
    if(E.tab === 'paint' && E.pm === 'vector'){
      var hit = t; while(hit && hit !== st && !(hit.getAttribute && (hit.getAttribute('data-i') != null || hit.getAttribute('data-h')))) hit = hit.parentNode;
      if(!hit || hit === st){ e.preventDefault(); g = { m: 'vec', pid: e.pointerId, x0: p.x, y0: p.y, made: false }; try{ st.setPointerCapture(e.pointerId); }catch(x){} return; }
      t = hit; }
    if(t.getAttribute && t.getAttribute('data-h') && E.sel >= 0){ e.preventDefault(); it = E.d.items[E.sel];
      g = { m: 'rs', pid: e.pointerId, s0: it.s || 1, r0: it.r || 0, d0: Math.max(10, Math.sqrt((p.x - it.x) * (p.x - it.x) + (p.y - it.y) * (p.y - it.y))), a0: Math.atan2(p.y - it.y, p.x - it.x), moved: false };
      try{ st.setPointerCapture(e.pointerId); }catch(x){} return; }
    while(t && t !== st && t.parentNode && !(t.getAttribute && t.getAttribute('data-i') != null) && t.id !== 'dsg-ly') t = t.parentNode;   /* 向量形狀的 <path> 往上找到 <svg data-i> */
    i = t && t.getAttribute ? t.getAttribute('data-i') : null;
    if(i == null){ if(E.sel >= 0){ E.sel = -1; propPaint(); selPaint(); } return; }
    e.preventDefault(); i = +i; if(E.sel !== i){ E.sel = i; propPaint(); } it = E.d.items[i];
    g = { m: 'mv', pid: e.pointerId, ox: it.x - p.x, oy: it.y - p.y, moved: false }; selPaint();
    try{ st.setPointerCapture(e.pointerId); }catch(x){}
  }
  /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)🏷 貼紙:點一下把貼紙(emoji)蓋在目前圖層(阿爾法鎖定時只蓋在有顏色的地方)。
     步數跟畫一筆一樣:蓋到的格子登記進重疊格(同一個貼紙蓋在同一處不加步數、被擦掉七成以上扣回);↶ 復原一樣 */
  function stampAt(p){
    var c0 = apc(), x, sz = Math.round(24 + (E.brush.w || 6) * 4), ch = E.stk || '⭐', ov, W0 = E.d.W, H0 = E.d.H;
    if(!c0 || !plVisOk()) return; if(p.x < 0 || p.y < 0 || p.x > W0 || p.y > H0) return;
    tolClose(); beginOp();
    var sB = E.psel ? cvCopy(c0) : null;   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)有選取:貼紙只蓋在選取裡面 */
    x = c0.getContext('2d'); x.save(); x.globalAlpha = E.brush.op || 1; if(lkOn()) x.globalCompositeOperation = 'source-atop';
    x.font = sz + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, p.x, p.y); x.restore(); if(sB) pselKeep(c0, sB);
    plSave(c0); ov = ovStroke(E.al, [{ x: p.x, y: p.y }], sz * 0.8, 'stamp' + ch, '', false);
    if(ov.same) endOp(false); else ovReg(E.al, ov.cs, endOp(true));
    /* ★ sfx2 (2026-12-10)蓋章不出聲(原 sfx-gentle) */ }
  /* ★ v1.2.8 🫠 液化:按下 = 記下整層像素(復原/兩指取消用)與「還原」的基準;移動 = 推移;按住 = 扭轉/收縮/膨脹/還原持續作用 */
  function liqStart(p, e){
    var c0 = apc(), x0, W0, H0, q, base, lid;
    if(!c0 || !plVisOk()) return;
    if(lkOn()){ toast(T({ c: '🔒 這個圖層開了阿爾法鎖定,不能液化(在圖層 ⋯ 裡關掉)', p: '🔒 阿爾法鎖定中無法液化' })); return; }
    cv = c0; ctx = x0 = cv.getContext('2d'); W0 = cv.width; H0 = cv.height; lid = E.al;
    if(!E.liq) E.liq = { m: 'push', r: 60, s: 50, sp: 20 };
    tolClose(); beginOp();
    q = { m: 'liq', pid: e.pointerId, t0: now(), rd: E.redo.slice(), sc: W0 / E.d.W, last: p, cur: p, mode: E.liq.m, moved: false, pts: [{ x: p.x, y: p.y }] };
    try{ q.img = x0.getImageData(0, 0, W0, H0); }catch(er){ E.undo.pop(); E._bk = null; return; }
    q.snap = new Uint8ClampedArray(q.img.data);
    if(!E.liqBase) E.liqBase = {};
    base = E.liqBase[lid];
    if(!base || base.after !== E.pls[lid] || base.w !== W0 || base.h !== H0 || !base.fx) base = E.liqBase[lid] = { d: new Uint8ClampedArray(q.img.data), w: W0, h: H0, after: null, fx: new Float32Array(W0 * H0), fy: new Float32Array(W0 * H0) };   /* 上一次液化之後圖層又被改過 ⇒ 基準圖與位移場重新記 */
    q.f0x = new Float32Array(base.fx); q.f0y = new Float32Array(base.fy);   /* ★ v1.3.2 兩指取消時位移場也要放回去 */
    q.base = base; q.R = Math.max(4, (E.liq.r || 60) * q.sc); q.k = Math.max(0.05, Math.min(1, (E.liq.s || 50) / 100)); q.sp = Math.max(0, Math.min(1, (E.liq.sp == null ? 20 : E.liq.sp) / 100));
    g = q; cap(e);
    if(q.mode !== 'push'){ liqDo(q, p, 0, 0); q.tm = setInterval(function(){ if(g !== q){ clearInterval(q.tm); return; } liqDo(q, q.cur, 0, 0); }, 40); }
  }
  /* ★ v1.3.2 改成「位移場」:每一點只改位移場,畫面一律從液化前的原圖取樣一次(不再一點一點重複取樣把線條越推越糊) */
  function liqShow(q, bb){ if(!bb) return; liqRender(q.img, q.base, bb, q.sp); ctx.putImageData(q.img, 0, 0, bb.x, bb.y, bb.w, bb.h); q.moved = true; }
  function liqDo(q, p, dx, dy){ liqShow(q, liqField(q.base, p.x * q.sc, p.y * q.sc, q.R, q.mode, dx * q.sc, dy * q.sc, q.k, q.sp)); }
  function liqMove(q, p){ var dx = p.x - q.last.x, dy = p.y - q.last.y, L = Math.sqrt(dx * dx + dy * dy), st0 = Math.max(0.75, q.R / q.sc / 6), n, i, ax, ay, bb = null;
    if(q.pts && q.pts.length < 4000) q.pts.push({ x: p.x, y: p.y });   /* ★ v1.5.13 記下液化經過的地方(步數重疊格用) */
    q.cur = p; if(q.mode !== 'push'){ q.last = p; return; } if(L < 0.5) return;
    n = Math.min(80, Math.max(1, Math.ceil(L / st0)));
    for(i = 1; i <= n; i++){ ax = q.last.x + dx * i / n; ay = q.last.y + dy * i / n; bb = liqUnion(bb, liqField(q.base, ax * q.sc, ay * q.sc, q.R, 'push', dx / n * q.sc, dy / n * q.sc, q.k, q.sp)); }
    q.last = p;
    /* 這一段所有小步改完位移場後,等下一個畫面更新才畫一次(大範圍時手感不卡) */
    q.pbb = liqUnion(q.pbb || null, bb);
    if(!q.raf) q.raf = (window.requestAnimationFrame || function(f){ return setTimeout(f, 16); })(function(){ q.raf = 0; if(q.pbb && g === q){ var b0 = q.pbb; q.pbb = null; liqShow(q, b0); } }); }
  function liqFlush(q){ if(q.pbb){ var b0 = q.pbb; q.pbb = null; liqShow(q, b0); } }
  function liqEnd(q){ clearInterval(q.tm); liqFlush(q); if(E.psel && q.snap){ try{ var lb = document.createElement('canvas'), lid0; lb.width = cv.width; lb.height = cv.height; lid0 = lb.getContext('2d').createImageData(cv.width, cv.height); lid0.data.set(q.snap); lb.getContext('2d').putImageData(lid0, 0, 0); pselKeep(cv, lb); }catch(eL){} }   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)有選取:液化只留選取裡面 */ plSave(cv); if(q.base) q.base.after = E.pls[E.al];
    /* ★ v1.5.13(2026-12-09・老師「液化每次調整都加很多步數,橡皮擦擦掉只 −1,可以洗步數」)液化也登記到重疊格:
       ① 同一塊地方重複液化(七成以上格子已液化過)⇒ 不加步數;② 每次有加步數的液化都記一筆,之後被橡皮擦擦掉七成以上 ⇒ 扣回。 */
    var ovL = ovStroke(E.al, q.pts && q.pts.length ? q.pts : [q.last], 2 * Math.max(4, E.liq.r || 60), 'liq', '', false);
    if(ovL.same) endOp(false);   /* 同處重複液化不另外登記(避免把原本那幾筆擠出重疊格,擦掉時才扣得回去) */ else ovReg(E.al, ovL.cs, endOp(true)); }
  function liqAbort(q){ clearInterval(q.tm); q.pbb = null; try{ q.img.data.set(q.snap); ctx.putImageData(q.img, 0, 0); }catch(x){} try{ if(q.f0x){ q.base.fx.set(q.f0x); q.base.fy.set(q.f0y); } }catch(x2){} plSave(cv); E.undo.pop(); E.redo = q.rd || []; E._bk = null; }
  st.onpointermove = function(e){
    if(!g || e.pointerId !== g.pid) return;
    var p = pt(e), it, d;
    if(g.m === 'paint'){ brushMove(g, e); return; }
    if(g.m === 'liq'){ liqMove(g, p); return; }
    if(g.m === 'qs'){ qsAdjust(g, p); return; }
    if(g.m === 'px'){ if(!g.done){   /* ★ v1.2.6 快速拖曳時,兩點之間每半格補一點(原本只畫取樣點,線會斷、橡皮擦會漏擦) */
        var lp = g.pts && g.pts.length ? g.pts[g.pts.length - 1] : p, cs0 = E.d.W / E.px.n, dl = Math.sqrt((p.x - lp.x) * (p.x - lp.x) + (p.y - lp.y) * (p.y - lp.y)), nn = Math.min(400, Math.max(1, Math.ceil(dl / (cs0 / 2)))), ii;
        for(ii = 1; ii <= nn; ii++) pxDot({ x: lp.x + (p.x - lp.x) * ii / nn, y: lp.y + (p.y - lp.y) * ii / nn });
        if(g.pts && g.pts.length < 4000) g.pts.push({ x: p.x, y: p.y }); } return; }
    if(g.m === 'bk') return;
    if(g.m === 'sel'){ if(g.k === 'free'){ var sq = g.pts[g.pts.length - 1]; if(Math.abs(p.x - sq.x) + Math.abs(p.y - sq.y) > 2 / E.k && g.pts.length < 5000) g.pts.push(p); } g.b = p; fxDraw(); return; }   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」) */
    if(g.m === 'vp'){ E.gd.persp.v[g.i] = { x: clamp(p.x, -E.d.W, 2 * E.d.W), y: clamp(p.y, -E.d.H, 2 * E.d.H) }; fxDraw(); return; }
    if(g.m === 'wand' || g.m === 'rc'){ if(Math.abs(e.clientX - g.sx) + Math.abs(e.clientY - g.sy) > 24) g.mv = 1; return; }
    if(g.m === 'lasso'){ var lq = g.pts[g.pts.length - 1]; if(Math.abs(p.x - lq.x) + Math.abs(p.y - lq.y) > 2 / E.k && g.pts.length < 5000){ g.pts.push(p); fxDraw(); } return; }
    if(g.m === 'fl'){ flMove(g, p, e); return; }
    if(g.m === 'vec'){ var w = Math.abs(p.x - g.x0), hh = Math.abs(p.y - g.y0);
      if(!g.made){ if(w < 8 && hh < 8) return; beginOp(); g.made = true; E.d.items.push({ t: 'shape', sh: E.vec.sh, w: 10, h: 10, fill: E.vec.fill, st: E.vec.st, sw: E.vec.sw, x: g.x0, y: g.y0, s: 1, r: 0, fx: 1, a: 1 }); E.sel = E.d.items.length - 1; }
      it = E.d.items[E.sel]; if(E.vec.sh === 'line'){ it.w = Math.max(10, Math.round(Math.sqrt(w * w + hh * hh))); it.h = 10; it.r = Math.round(Math.atan2(p.y - g.y0, p.x - g.x0) * 180 / Math.PI); it.x = (g.x0 + p.x) / 2; it.y = (g.y0 + p.y) / 2; }
      else { it.w = Math.max(10, Math.round(w)); it.h = Math.max(10, Math.round(hh)); it.x = (g.x0 + p.x) / 2; it.y = (g.y0 + p.y) / 2; }
      layersPaint(); return; }
    it = E.d.items[E.sel]; if(!it) return;
    if(!g.moved){ g.moved = true; beginOp(); }
    if(g.m === 'mv'){ it.x = clamp(Math.round(p.x + g.ox), -100, E.d.W + 100); it.y = clamp(Math.round(p.y + g.oy), -100, E.d.H + 100); }
    else { d = Math.sqrt((p.x - it.x) * (p.x - it.x) + (p.y - it.y) * (p.y - it.y)); it.s = clamp(+(g.s0 * d / g.d0).toFixed(3), 0.05, 6); it.r = Math.round(g.r0 + (Math.atan2(p.y - it.y, p.x - it.x) - g.a0) * 180 / Math.PI); if(it.r > 180) it.r -= 360; if(it.r < -180) it.r += 360; }
    itemUpd(E.sel);
  };
  st.onpointerup = function(e){
    if(!g || e.pointerId !== g.pid) return;
    endG();   /* ★ v1.0.6 收筆邏輯搬進 endG(捏合時畫比較久的那一筆也走同一條) */
  };
  st.onpointercancel = function(e){ if(!g || e.pointerId !== g.pid) return; if(g.m === 'bk' || g.m === 'lasso' || g.m === 'sel' || g.m === 'wand' || g.m === 'rc'){ E.gCancel(); return; } endG(); };
  /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)指標被搶走(系統手勢、彈窗、滑鼠/筆在畫布外放開而 pointerup 沒送到)⇒ 結束目前這一筆;
     不處理的話 g 一直留著,之後按畫布都被「if(g) return」擋掉、畫布沒反應。油漆桶/剪刀沒放開就不算(跟 pointercancel 一樣取消) */
  st.addEventListener('lostpointercapture', function(e){ if(!g || e.pointerId !== g.pid) return; if(S.ed !== E){ g = null; return; }   /* 編輯器已關:丟掉就好 */ if(g.m === 'bk' || g.m === 'lasso' || g.m === 'sel' || g.m === 'wand' || g.m === 'rc'){ E.gCancel(); return; } endG(); });
  /* ── ★ v1.1.0 剪下/變形的浮動圖片:拖曳(拖到右邊圖層列上 = 放進那個圖層) ── */
  function flMove(q, p, e){
    var r = st.parentNode.getBoundingClientRect(), inS = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if(q.k === 'in'){ q.over = inS ? null : PK.layerAt(e.clientX, e.clientY, 'data-dl'); lyHot(q.over); if(!inS) return; }
    PK.floatDrag(E.float.F, q.st, p, E.xmode); fxDraw();
  }
  function flUp(q){
    if(E.float) E.float.hot = null; lyHot(null);
    if(q.k === 'in' && q.over != null && E.float){ var L = E.d.layers[q.over]; if(L && L.k === 'p'){ E.float.tgt = L.id; flCommit(); return; } if(L) toast(T({ c: '物件層不能放畫的東西,請拖到一般圖層', p: '物件層無法放入點陣圖,請拖至一般圖層' })); }
    fxDraw();
  }
}

/* ══ ★ v1.1.0(2026-11-10・老師「美術設計師竟然沒有圖層要補上。圖層名稱可編輯」)圖層 ══
   d.layers = 由下到上 [{ id, k:'p' 一般圖層(畫筆/像素) | 'o' 物件層(人物部件/素材/文字/形狀,只有一個), n 名稱, vis, a 透明度 }]
   每個一般圖層一張 <canvas class="dsg-pl" data-lid>,內容存 E.pls[id] = PNG 字串(跟著作品存檔、復原快照、雲端同步)。
   舊作品:只有一張畫筆層 r.paint + d.pb(畫的東西在最下層) ⇒ 自動轉成 [圖層 1, 物件層] 或 [物件層, 圖層 1]。 */
var BRUSH = {
  pencil: { n: '鉛筆', e: '✏️', a: 0.9 }, water: { n: '水彩', e: '💧', a: 0.8 }, crayon: { n: '蠟筆', e: '🖍', a: 0.95 }, ink: { n: '毛筆', e: '🖌', a: 1 },
  mround: { n: '圓頭麥克筆', e: '🖊', a: 0.88 }, mflat: { n: '平頭麥克筆', e: '🖋', a: 0.8 }, vec: { n: '向量筆', e: '✒️', a: 1 },
  mix: { n: '混色筆', e: '🎨', a: 1 },   /* ★ v1.3.8(2026-12-02 11:35・老師「新增混色筆功能,可以調節混色範圍」)直接畫在圖層上,沾起底下的顏色跟筆的顏色混合(MGPK.mixer) */
  air: { n: '噴槍', e: '💨', a: 1 },   /* ★ v1.2.9(2026-11-25・老師「角色皮膚和裝飾的筆刷新增 噴槍」)軟邊霧狀,來回噴會越來越濃;按住不動會一直噴 */
  /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)自由創作有、設計師還沒有的筆刷:炭筆、粉彩、塗抹、彩虹筆、對稱筆、霓虹筆(筆頭跟創藝工坊共用 MGPK.dab/dabLine/lineFx/smudgeSeg;
     al = 每顆圓點的濃度、jit = 抖動,跟創藝工坊同一組數字;粉彩/彩虹/對稱/霓虹跟創藝工坊一樣要有那張大師卡才出現,見 artOwn) */
  charcoal: { n: '炭筆', e: '🖤', a: 1, al: 0.28, jit: 0.5, grit: 1 }, pastel: { n: '粉彩', e: '🖍', a: 1, al: 0.16, jit: 0.35, soft: 1, grit: 1, sp: 1 },
  smudge: { n: '塗抹', e: '👆', a: 1 }, rainbow: { n: '彩虹筆', e: '🌈', a: 1, sp: 1 }, mirror: { n: '對稱筆', e: '🦋', a: 1, sp: 1 }, neon: { n: '霓虹筆', e: '✨', a: 1, sp: 1 }
};
var BR_ORDER = ['pencil', 'charcoal', 'pastel', 'water', 'air', 'mix', 'smudge', 'crayon', 'ink', 'mround', 'mflat', 'rainbow', 'mirror', 'neon', 'vec'];   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)加炭筆、粉彩、塗抹、彩虹筆、對稱筆、霓虹筆 */ void 0;
/* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)跟創藝工坊一樣:特殊筆刷(粉彩/彩虹/對稱/霓虹)要集到那張大師卡、貼紙照星星數解鎖。
   星星用進設計師時 unlockCheck 讀到的創藝工坊星數(S.artSt,本機存檔與雲端取大);GM 全部都有。只看這台已讀到的星數,不另外上網問 */
function artOwn(){ var AD = window.ART_DB, st = S.artSt || {}, o = { br: {}, stk: [] }, gm = isGm(), ts = 0, k, i, j, a, ok;
  if(!AD) return o;
  for(k in st){ if(st.hasOwnProperty(k)) ts += st[k] | 0; }
  for(i = 0; AD.STICKERS && i < AD.STICKERS.length; i++){ if(gm || ts >= AD.STICKERS[i].need){ for(j = 0; j < AD.STICKERS[i].e.length; j++) o.stk.push(AD.STICKERS[i].e[j]); } }
  for(k in (AD.CARDS || {})){ if(!AD.CARDS.hasOwnProperty(k)) continue; a = (AD.WS_LEVELS && AD.WS_LEVELS[k]) || []; ok = gm;
    if(!ok && a.length){ ok = true; for(j = 0; j < a.length; j++){ if((st[a[j]] | 0) < 3){ ok = false; break; } } }
    if(ok){ if(AD.CARDS[k].brush) o.br[AD.CARDS[k].brush] = 1; if(AD.CARDS[k].e) o.stk.push(AD.CARDS[k].e); } }
  return o; }
function brOk(k, own){ return !!(BRUSH[k] && (!BRUSH[k].sp || (own || artOwn()).br[k])); }
var PL_MAX = 6;
function fmtStamp(t){ var d = new Date(+t || now()); function z(n){ return (n < 10 ? '0' : '') + n; } return d.getFullYear() + '/' + z(d.getMonth() + 1) + '/' + z(d.getDate()) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); }   /* ★ v1.1.0 老師「存檔自動標記年月日+幾點幾分(24 小時制)」 */
function lyList(){ return (S.ed && S.ed.d.layers) || []; }
function lyIdx(id){ var a = lyList(), i; for(i = 0; i < a.length; i++){ if(a[i].id === id) return i; } return -1; }
function lyGet(id){ var i = lyIdx(id); return i >= 0 ? lyList()[i] : null; }
/* ══ ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)圖層 🎭 混合模式、✂️ 剪切遮罩(跟創藝工坊同一組模式 MGPK.BM)══
   存檔:一般圖層多兩個小欄位 L.bm(模式名字,一般就不存)、L.clip(1 = 剪切遮罩,沒有就不存)⇒ 舊作品沒有這兩欄,看起來跟原本一模一樣。
   剪切遮罩:這層只顯示在「下面最近一個沒剪切的一般圖層」有畫的地方(底層隱藏 ⇒ 這層也不顯示;下面是物件層 ⇒ 不剪切)。
   畫面跟作品用同一套規則:每一個一般圖層 =(剪切的話先乘上底層的形狀)⇒ 用自己的透明度、混合模式疊上去。
   畫面:圖層畫布放在 #dsg-lw(isolation:isolate,只跟圖層之間混合、不跟棋盤格底/參考圖混)、CSS mix-blend-mode + 遮罩(底層的圖);
   合成(縮圖/投稿/下載/吸管/油漆桶/舊版用的 paint):lyComp,畫法一樣 ⇒ 看到的 = 交出去的。 */
function bmOf(L){ var m = L && L.k === 'p' && L.bm, i, B = window.MGPK && MGPK.BM; if(!m || !B) return 'source-over'; for(i = 0; i < B.length; i++){ if(B[i][0] === m) return m; } return 'source-over'; }
function lyClipBase(a, i){ var j; if(!a[i] || a[i].k !== 'p' || !a[i].clip) return null; j = i - 1; while(j >= 0 && a[j].k === 'p' && a[j].clip) j--; return (j >= 0 && a[j].k === 'p') ? a[j] : null; }
/* 把第 i 層(一般圖層)疊到 x 上;getC(id) = 那一層的畫布;tmp = 暫存畫布(剪切用,沒有就建一張,回傳給下一次用) */
function lyComp(x, a, i, getC, W, H, tmp){ var L = a[i], c = getC(L.id), B, bc, tx;
  if(!c) return tmp; B = lyClipBase(a, i);
  if(B){ if(!B.vis) return tmp; bc = getC(B.id); if(!bc) return tmp;
    if(!tmp){ tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; }
    tx = tmp.getContext('2d'); tx.globalAlpha = 1; tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, W, H); tx.drawImage(c, 0, 0, W, H); tx.globalCompositeOperation = 'destination-in'; tx.drawImage(bc, 0, 0, W, H); tx.globalCompositeOperation = 'source-over'; c = tmp; }
  x.globalAlpha = L.a == null ? 1 : L.a; x.globalCompositeOperation = bmOf(L); x.drawImage(c, 0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; return tmp; }
function lyFancy(a){ var i; for(i = 0; i < a.length; i++){ if(a[i].k === 'p' && a[i].vis && (bmOf(a[i]) !== 'source-over' || lyClipBase(a, i))) return true; } return false; }
/* 剪切遮罩的畫面遮罩圖:底層的圖(已經有 PNG 字串就直接用;只有快照畫布就在背景轉成 blob 網址,轉好前先沿用舊的) */
function cmGet(id){ var E = S.ed, v = E.pls[id] || '', M, old, src;
  if(!E.cm) E.cm = {}; M = E.cm[id]; if(M && M.v === v) return M;
  old = M; M = E.cm[id] = { v: v, u: old ? old.u : '', own: old ? old.own : false };
  function setU(u, own){ if(M.own && M.u && M.u !== u){ try{ URL.revokeObjectURL(M.u); }catch(e){} } M.u = u; M.own = own; }
  if(!v){ setU('', false); M.empty = 1; return M; }
  if(typeof v === 'string'){ setU(v, false); return M; }
  if(fzIs(v) && v.s){ setU(v.s, false); return M; }
  if(!old || !old.u){ setU(plStr(v), false); return M; }   /* 第一次:當下轉好(不會先閃一下沒剪切的樣子) */
  src = (fzIs(v) && v.c) || plCv(id);
  if(src && src.toBlob && window.URL && URL.createObjectURL){ try{ src.toBlob(function(b){ if(!S.ed || S.ed !== E || E.cm[id] !== M || !b) return; setU(URL.createObjectURL(b), true); clipSync(); }, 'image/png'); return M; }catch(e2){} }
  setU(plStr(v), false); return M; }
function cmCss(B){ var M = cmGet(B.id); return M.empty ? 'linear-gradient(transparent,transparent)' : (M.u ? 'url(' + M.u + ')' : ''); }
function maskSet(el, u){ if(el._cm === u) return; el._cm = u; el.style.webkitMaskImage = el.style.maskImage = u; el.style.webkitMaskSize = el.style.maskSize = u ? '100% 100%' : ''; el.style.webkitMaskRepeat = el.style.maskRepeat = u ? 'no-repeat' : ''; }
function clipSync(){ var E = S.ed, a = lyList(), i, L, B, c, need = {}, k; if(!E || !$('dsg-stage')) return;
  for(i = 0; i < a.length; i++){ L = a[i]; if(L.k !== 'p') continue; c = plCv(L.id); if(!c) continue; B = lyClipBase(a, i);
    c.style.mixBlendMode = bmOf(L) === 'source-over' ? '' : bmOf(L);
    if(B){ need[B.id] = 1; if(!B.vis) c.style.display = 'none'; maskSet(c, cmCss(B)); } else maskSet(c, ''); }
  for(k in (E.cm || {})){ if(E.cm.hasOwnProperty(k) && !need[k]){ if(E.cm[k].own && E.cm[k].u){ try{ URL.revokeObjectURL(E.cm[k].u); }catch(e){} } delete E.cm[k]; } } }
function lyInit(r){
  var d = r.d, E = S.ed, k, a, i;
  if(!d.layers || !d.layers.length){ var P = { id: 'p1', k: 'p', n: '圖層 1', vis: 1, a: 1 }, O = { id: 'o', k: 'o', n: '物件層', vis: 1, a: 1 }; d.layers = r.pls ? [P, O] : (d.pb ? [P, O] : [O, P]); }
  E.pls = {}; if(r.pls){ for(k in r.pls){ if(r.pls.hasOwnProperty(k)) E.pls[k] = r.pls[k]; } } else if(r.paint) E.pls.p1 = r.paint;
  a = d.layers; E.al = ''; for(i = a.length - 1; i >= 0; i--){ if(a[i].k === 'p'){ E.al = a[i].id; break; } }
}
function plCv(id){ var st = $('dsg-stage'); return st ? st.querySelector('canvas.dsg-pl[data-lid="' + id + '"]') : null; }
function apc(){ var E = S.ed, L = lyGet(E.al), a = lyList(), i;
  if(!L || L.k !== 'p'){ for(i = a.length - 1; i >= 0; i--){ if(a[i].k === 'p'){ if(L && L.k === 'o') toast(T({ c: '物件層不能直接畫,幫你換到「' + a[i].n + '」', p: '物件層無法直接繪製,已切換至「' + a[i].n + '」' })); E.al = a[i].id; lyPanel(); break; } } }
  return plCv(E.al); }
function plVisOk(){ var L = lyGet(S.ed.al); if(L && !L.vis){ toast('「' + L.n + '」隱藏中,先打開眼睛 👁'); return false; } return true; }
/* ══ ★ v1.4.0(2026-12-02・老師「美術設計師畫圖像 Procreate 一樣順暢穩定」)收筆不再「拍照」══
   原本每畫完一筆都把整個圖層轉成 PNG 字串(複雜的圖層在電腦上實測要 0.1~0.6 秒,舊 iPad 更久)⇒ 每一筆收筆都頓一下。
   改成:收筆時只把圖層「複印」一張在記憶體(約 0.01 秒),E.pls[id] 放「圖層快照」F = { fz:1, c: 複印畫布, s: PNG 字串(還沒轉就是 null), h: 小指紋 };
   等手停下來(1.2 秒沒碰畫面)才在背景慢慢轉成 PNG;存檔、雲端、繳交要字串時 plStr() 當下補轉。
   復原/重做:快照的複印畫布還在 ⇒ 直接畫回去,不用重新解 PNG(更快);最近 FZ_MAX 份留著複印畫布,更舊的轉好 PNG 就把畫布還給記憶體。
   操作次數指紋:F 用縮小圖的像素指紋(內容一樣 ⇒ 指紋一樣,跟原本「PNG 字串指紋」一樣的判斷方式)。 */
var FZ = { live: [], act: 0, tm: 0, busy: false }, FZ_MAX = 10;
function fzIs(v){ return !!(v && typeof v === 'object' && v.fz === 1); }
function fzHash(c){ var w = Math.max(1, Math.round(c.width / 3)), h = Math.max(1, Math.round(c.height / 3)), t = document.createElement('canvas'), x, d, i, hh = 2166136261;
  t.width = w; t.height = h; x = t.getContext('2d'); x.drawImage(c, 0, 0, w, h);
  try{ d = new Int32Array(x.getImageData(0, 0, w, h).data.buffer); }catch(e){ return 'r' + Math.random().toString(36).slice(2); }
  for(i = 0; i < d.length; i++){ hh = Math.imul(hh ^ d[i], 16777619) >>> 0; }
  t.width = t.height = 0; return hh.toString(36) + '.' + w + 'x' + h; }
function fzFree(F){ if(F && F.c && F.s != null){ F.c.width = F.c.height = 0; F.c = null; } }
function plStr(v){ if(!fzIs(v)) return v || ''; if(v.s == null){ try{ v.s = v.c ? v.c.toDataURL('image/png') : ''; }catch(e){ v.s = ''; } } return v.s; }
function plThumb(v){ var t, k; if(!fzIs(v)) return v || ''; if(v.t) return v.t; if(!v.c) return plStr(v);
  t = document.createElement('canvas'); k = Math.min(1, 96 / Math.max(1, v.c.width)); t.width = Math.max(1, Math.round(v.c.width * k)); t.height = Math.max(1, Math.round(v.c.height * k));
  t.getContext('2d').drawImage(v.c, 0, 0, t.width, t.height); try{ v.t = t.toDataURL('image/png'); }catch(e){ v.t = ''; } t.width = t.height = 0; return v.t; }
function fzPoke(){ FZ.act = now(); }
/* 背景轉 PNG:手停下來 1.2 秒以上才做,一次只轉一份;能用 toBlob 就用(轉檔不卡畫面的瀏覽器會在背景做) */
function fzIdle(){ clearTimeout(FZ.tm); FZ.tm = setTimeout(fzRun, 1200); }
function fzRun(){ var i, F = null, c;
  if(FZ.busy) return; if(now() - FZ.act < 1200){ fzIdle(); return; }
  for(i = 0; i < FZ.live.length; i++){ if(FZ.live[i].s == null && FZ.live[i].c){ F = FZ.live[i]; break; } }
  if(!F){ fzTrim(); return; }
  c = F.c;
  function fin(s){ FZ.busy = false; if(F.s == null) F.s = s || ''; fzTrim(); FZ.tm = setTimeout(fzRun, 60); }
  FZ.busy = true;
  if(c.toBlob && window.FileReader){ try{ c.toBlob(function(b){ if(!b || F.s != null){ fin(F.s != null ? F.s : (F.c ? plStr(F) : '')); return; } var fr = new FileReader(); fr.onload = function(){ fin(String(fr.result)); }; fr.onerror = function(){ fin(F.c ? plStr(F) : ''); }; fr.readAsDataURL(b); }, 'image/png'); return; }catch(e){} }
  fin(plStr(F)); }
function fzTrim(){ var keep = [], i, F, cur = {}, k, P = S.ed ? S.ed.pls : {};
  for(k in P){ if(P.hasOwnProperty(k) && fzIs(P[k])) cur[k] = P[k]; }
  for(i = FZ.live.length - 1; i >= 0; i--){ F = FZ.live[i]; if(!F.c) continue;
    if(keep.length < FZ_MAX || F.s == null){ keep.unshift(F); } else fzFree(F); }
  while(keep.length > FZ_MAX + 6){ F = keep.shift(); plStr(F); fzFree(F); }   /* 一直畫不停、背景來不及轉:超過太多才當下補轉最舊的(很少發生) */
  FZ.live = keep; }
function fzReset(){ var i; for(i = 0; i < FZ.live.length; i++){ if(FZ.live[i].c){ FZ.live[i].c.width = FZ.live[i].c.height = 0; FZ.live[i].c = null; } } FZ.live = []; clearTimeout(FZ.tm); FZ.busy = false; }
/* 存檔前先在背景把還沒轉的都轉好(這樣 saveLocal 裡的 plStr 不會卡) */
function fzPrep(cb){ var i, F = null; for(i = 0; i < FZ.live.length; i++){ if(FZ.live[i].s == null && FZ.live[i].c){ F = FZ.live[i]; break; } }
  if(!F){ cb(); return; }
  if(F.c.toBlob && window.FileReader){ try{ F.c.toBlob(function(b){ if(!b || F.s != null){ plStr(F); fzPrep(cb); return; } var fr = new FileReader(); fr.onload = function(){ if(F.s == null) F.s = String(fr.result); fzPrep(cb); }; fr.onerror = function(){ plStr(F); fzPrep(cb); }; fr.readAsDataURL(b); }, 'image/png'); return; }catch(e){} }
  plStr(F); fzPrep(cb); }
function plLoad(c, v){ var x = c.getContext('2d'), src; c._src = v || ''; c._ldg = 0;   /* ★ v1.5.31 _ldg = 這張圖層圖開始載入的時間(0 = 沒在載入);stageBind 的 ldWait 看它 */
  if(fzIs(v) && v.c){ x.clearRect(0, 0, c.width, c.height); x.drawImage(v.c, 0, 0, c.width, c.height); return; }   /* ★ v1.4.0 快照的複印畫布還在:直接畫回去(復原/重做瞬間完成) */
  src = plStr(v); plLoadSrc(c, v, src); }
function plLoadSrc(c, key, src){ var x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); c._ldg = 0; if(!src) return; var im = new Image(); c._ldg = now(); im.onerror = function(){ if(c._src === key) c._ldg = 0; }; im.onload = function(){ if(c._src !== key) return; c._ldg = 0; x.clearRect(0, 0, c.width, c.height);
  /* ★ v1.3.2 舊作品(畫布 ×1.5 以前)的圖層圖比畫布小 ⇒ 平滑放大鋪滿畫布,並把放大後的圖換回 E.pls(之後存檔就是新解析度) */
  var up = (im.naturalWidth || im.width) !== c.width || (im.naturalHeight || im.height) !== c.height, id, s2;
  if(up){ x.imageSmoothingEnabled = true; try{ x.imageSmoothingQuality = 'high'; }catch(eq){} }
  x.drawImage(im, 0, 0, c.width, c.height);
  if(up && S.ed && S.ed.pls){ id = c.getAttribute('data-lid'); if(id && S.ed.pls[id] === key){ try{ s2 = c.toDataURL('image/png'); }catch(eu){ s2 = ''; } if(s2){ S.ed.pls[id] = s2; c._src = s2; } } } }; im.src = src; }
function plSave(c){ if(!c) return; var id = c.getAttribute('data-lid'), cp = document.createElement('canvas'), F;
  cp.width = c.width; cp.height = c.height; cp.getContext('2d').drawImage(c, 0, 0);
  F = { fz: 1, c: cp, s: null, h: fzHash(cp), t: '' }; S.ed.pls[id] = F; c._src = F; c._ldg = 0; FZ.live.push(F); fzPoke(); fzTrim(); fzIdle(); if(S.ed.cm && S.ed.cm[id]) clipSync(); }   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)剪切遮罩的底層畫了 ⇒ 上面剪切的圖層遮罩跟著更新 */   /* ★ v1.4.0 收筆只複印,PNG 等手停下來再轉 */
function stampShow(s){ var b = $('dsg-stamp'), m = $('dsg-mid'); if(!m) return; if(!b){ b = document.createElement('div'); b.className = 'dsg-stamp'; b.id = 'dsg-stamp'; m.appendChild(b); } b.textContent = '💾 ' + s; }
function plsCopy(){ var o = {}, k, P = S.ed.pls; for(k in P){ if(P.hasOwnProperty(k)) o[k] = plStr(P[k]); } return o; }   /* ★ v1.4.0 存檔一律存 PNG 字串 */
function plsJoin(){ var a = lyList(), o = [], i; for(i = 0; i < a.length; i++){ if(a[i].k === 'p') o.push(a[i].id + ':' + plStr(S.ed.pls[a[i].id])); } return o.join('|'); }
/* 圖層畫布照順序擺好(z-index = 圖層位置);內容跟 E.pls 不一樣的才重新載入 */
function plsBuild(){
  var E = S.ed, st = $('dsg-stage'), a = lyList(), have = {}, i, c, L, ly = $('dsg-ly'), all, W = E.d.W, H = E.d.H;
  if(!st) return;
  all = st.querySelectorAll('canvas.dsg-pl'); for(i = 0; i < all.length; i++) have[all[i].getAttribute('data-lid')] = all[i];
  for(i = 0; i < a.length; i++){ L = a[i];
    if(L.k === 'o'){ if(ly){ ly.style.zIndex = i + 1; ly.style.display = L.vis ? '' : 'none'; ly.style.opacity = L.a == null ? 1 : L.a; } continue; }
    c = have[L.id]; delete have[L.id];
    if(!c){ c = document.createElement('canvas'); c.className = 'dsg-pl'; c.setAttribute('data-lid', L.id); c.width = W; c.height = H; c.style.width = W + 'px'; c.style.height = H + 'px'; c._src = null; ($('dsg-lw') || st).appendChild(c); }   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)圖層畫布放進 #dsg-lw(混合模式只跟圖層之間混) */
    c.style.zIndex = i + 1; c.style.display = L.vis ? '' : 'none'; c.style.opacity = L.a == null ? 1 : L.a;
    if(c._src !== (E.pls[L.id] || '')) plLoad(c, E.pls[L.id] || ''); }
  for(i in have){ if(have.hasOwnProperty(i) && have[i].parentNode) have[i].parentNode.removeChild(have[i]); }
  clipSync();   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)混合模式、剪切遮罩 */
}
/* 一筆的草稿層:疊在作用圖層正上方,透明度 = 筆刷透明度 */
function lkOn(id){ var L = lyGet(id || S.ed.al); return !!(L && L.k === 'p' && L.lk); }   /* ★ v1.1.0 阿爾法鎖定:只畫在已經有顏色的地方(source-atop) */
function scrOn(c, al){ var s = $('dsg-scr'), x, m = '', src; s.style.zIndex = c.style.zIndex; if(c.nextSibling !== s) c.parentNode.insertBefore(s, c.nextSibling); s.style.opacity = al; s.style.display = 'block';
  if(lkOn(c.getAttribute('data-lid'))){ src = plStr(S.ed.pls[c.getAttribute('data-lid')]); m = src ? 'url(' + src + ')' : 'linear-gradient(transparent,transparent)'; }   /* 鎖定時預覽也只顯示在有顏色的地方 */
  else { var aL = lyList(), iL = lyIdx(c.getAttribute('data-lid')), BL = iL >= 0 ? lyClipBase(aL, iL) : null; if(BL) m = cmCss(BL); }   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)剪切遮罩的圖層:預覽也只在底層有畫的地方 */
  s.style.mixBlendMode = c.style.mixBlendMode || '';   /* 混合模式的圖層:預覽也照模式混 */
  s.style.webkitMaskImage = m; s.style.maskImage = m; s.style.webkitMaskSize = s.style.maskSize = m ? '100% 100%' : '';
  x = s.getContext('2d'); x.clearRect(0, 0, s.width, s.height); return x; }
function scrK(){ var s = $('dsg-scr'); return s && S.ed && S.ed.d.W ? s.width / S.ed.d.W : 1; }   /* ★ v1.3.1 草稿層像素/作品座標 */
function scrOff(){ var s = $('dsg-scr'); if(!s) return; s.getContext('2d').clearRect(0, 0, s.width, s.height); s.style.display = 'none'; }
function scrMerge(c, al){ var s = $('dsg-scr'), x = c.getContext('2d'); x.save(); x.globalAlpha = al; if(lkOn(c.getAttribute('data-lid'))) x.globalCompositeOperation = 'source-atop'; x.drawImage(s, 0, 0); x.restore(); scrOff(); }
function mergedPaint(){ var E = S.ed, a = lyList(), c, x, i, p, key = '', s; if(!$('dsg-stage')) return E.r.paint || '';
  /* ★ v1.4.0 圖層內容、顯示、透明度都沒變 ⇒ 直接用上次合併好的(不用每次存檔都重轉一張整張 PNG) */
  try{ key = plsHash(); for(i = 0; i < a.length; i++){ if(a[i].k === 'p') key += '|' + a[i].id + (a[i].vis ? 1 : 0) + ':' + (a[i].a == null ? 1 : a[i].a) + bmOf(a[i]) + (a[i].clip ? 'c' : ''); } }catch(ek){ key = ''; }
  if(key && E.mpK === key && E.mpS) return E.mpS;
  c = document.createElement('canvas'); c.width = E.d.W; c.height = E.d.H; x = c.getContext('2d');
  var tmp = null; for(i = 0; i < a.length; i++){ if(a[i].k !== 'p' || !a[i].vis) continue; tmp = lyComp(x, a, i, plCv, E.d.W, E.d.H, tmp); }   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)照混合模式、剪切遮罩合成 */ if(tmp) tmp.width = tmp.height = 0;
  try{ s = c.toDataURL('image/png'); }catch(e){ s = ''; } c.width = c.height = 0; if(key && s){ E.mpK = key; E.mpS = s; } return s; }
/* 物件層加一個東西(物件層隱藏中就打開) */
/* ══ ★ v1.3.6(2026-12-02 10:29・老師「物件圖層的內容也要能被橡皮擦擦除和剪刀剪裁」)══
   物件層的文字/形狀/素材是「物件」(可改字、改色、拖拉),不是一張圖,沒辦法直接擦或剪。
   做法同 Procreate「點陣化」:目前選「🔷 物件層」又用 🧽 橡皮擦(手繪/像素)或 ✂️ 剪刀時 ⇒ 先問一次
   「把物件層的東西變成一般圖層?」⇒ 把全部物件照原樣畫進一張新的一般圖層「物件轉圖」(放在物件層正上方、透明度同物件層),
   物件層清空(物件層本身保留,之後還能再放新文字/形狀),目前圖層切到新圖層 ⇒ 接著就能擦、剪。
   這一步可以 ↶ 復原(物件全部回來);轉換本身不算步數(endOp(false));人物底座(舊作品 slots)不轉。 */
function objRasterAsk(){
  var E = S.ed, L = lyGet(E.al), O, n = 0, a = lyList(), i;
  if(!L || L.k !== 'o') return false;
  if(!E.d.items || !E.d.items.length) return false;   /* 物件層是空的 ⇒ 照舊(apc 自動換到一般圖層) */
  if(!L.vis){ toast('「' + L.n + '」隱藏中,先打開眼睛 👁'); return true; }
  for(i = 0; i < a.length; i++){ if(a[i].k === 'p') n++; }
  if(n >= PL_MAX){ modal('<p>' + T({ c: '一般圖層已經有 ' + PL_MAX + ' 層了,要把物件層變成可以擦、剪的圖層,請先合併或刪掉一個一般圖層。', p: '一般圖層已達上限 ' + PL_MAX + ' 層;請先刪除或合併一個圖層,再將物件層點陣化。' }) + '</p>'); return true; }
  O = L;
  confirmBox(T({ c: '🔷 物件層裡的文字、形狀、素材是「物件」,不能直接擦或剪。<br>要把它們<b>變成一般圖層「物件轉圖」</b>嗎?<br>變好就能用 🧽 橡皮擦擦、✂️ 剪刀剪。<br><span style="opacity:.8">⚠ 變成圖層後,文字不能再改字、形狀不能再改顏色(按 ↶ 復原可以變回物件)。</span>',
    p: '🔷 物件層內容(文字、形狀、素材)為向量物件,無法直接擦除或剪裁。<br>是否<b>點陣化為一般圖層「物件轉圖」</b>?<br>完成後即可使用橡皮擦與剪刀。<br><span style="opacity:.8">⚠ 點陣化後無法再編輯文字與形狀顏色(可按 ↶ 復原)。</span>' }),
    function(ok){ if(ok) objRaster(O); }, '🖼 變成圖層');
  return true;
}
function objRaster(O){
  var E = S.ed, d = E.d, W = d.W, H = d.H, cv = document.createElement('canvas'), x = cv.getContext('2d'), list = [], i, n = 1;
  cv.width = W; cv.height = H;
  for(i = 0; i < d.items.length; i++){ var it = JSON.parse(JSON.stringify(d.items[i])); delete it.im; list.push(it); }
  busy(true, T({ c: '正在把物件變成圖層…', p: '正在點陣化物件層…' }));
  function draw(){
    var j, o, c, s, id, nl, a, at;
    for(j = 0; j < list.length; j++){ o = list[j];
      x.save(); x.globalAlpha = o.a == null ? 1 : o.a; x.translate(o.x, o.y); x.rotate((o.r || 0) * Math.PI / 180); x.scale((o.s || 1) * (o.fx || 1), o.s || 1);
      if(o.t === 'img' && o.im){ c = (o.h || (o.b != null && o.b !== 1)) ? tintCv(o.im, o.h, o.b) : o.im; x.drawImage(c, -c.width / 2, -c.height / 2); }
      else if(o.t === 'text') drawText(x, o);
      else if(o.t === 'shape' && window.Path2D){ x.translate(-o.w / 2, -o.h / 2); c = new Path2D(shapePath(o.sh, o.w, o.h, o.pts));
        if(!shapeOpen(o.sh) && o.fill && o.fill !== 'none'){ x.fillStyle = o.fill; x.fill(c); }
        if(o.sw && o.st && o.st !== 'none'){ x.lineWidth = o.sw; x.strokeStyle = o.st; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(c); } }
      x.restore(); }
    try{ s = cv.toDataURL('image/png'); }catch(e){ s = ''; }
    busy(false);
    if(!s || !S.ed || S.ed !== E){ toast('轉換失敗,請再試一次'); return; }
    a = lyList(); i = 1; while(lyGet('p' + i)) i++; id = 'p' + i;
    nl = { id: id, k: 'p', n: '物件轉圖', vis: 1, a: O.a == null ? 1 : O.a };
    beginOp();
    at = lyIdx(O.id); a.splice(at >= 0 ? at + 1 : a.length, 0, nl);
    E.pls[id] = s; d.items = []; E.sel = -1; E.al = id;
    endOp(false);   /* 轉換不算步數 */
    plsBuild(); lyPanel(); layersPaint(); libPaint(); propPaint();
    sfx('sfx-tap', 0.3);
    toast(T({ c: '🖼 物件變成「物件轉圖」圖層了!現在可以擦、剪了(↶ 可以變回物件)', p: '🖼 已點陣化為「物件轉圖」,可使用橡皮擦與剪刀(↶ 可復原)' }));
  }
  for(i = 0; i < list.length; i++){ if(list[i].t === 'img' && list[i].src) n++; }
  for(i = 0; i < list.length; i++){ if(list[i].t === 'img' && list[i].src){ (function(o){ imgGet(o.src, function(im){ o.im = im; n--; if(n === 0) draw(); }); })(list[i]); } }
  n--; if(n === 0) draw();
}
function objPush(it){ var E = S.ed, O = lyGet('o'); E.d.items.push(it); E.sel = E.d.items.length - 1; if(O && !O.vis){ O.vis = 1; plsBuild(); lyPanel(); } }
/* ★ v1.3.1 把形狀物件畫到畫布 x 上(k = 畫布像素/作品座標);跟 renderComposite 的 shape 畫法同一套 */
function shapeDraw(x, o, k){
  if(!x || !o || !window.Path2D) return;
  var c = new Path2D(shapePath(o.sh, o.w, o.h, o.pts));
  x.save(); x.scale(k || 1, k || 1); x.translate(o.x, o.y); x.rotate((o.r || 0) * Math.PI / 180); x.scale((o.s || 1) * (o.fx || 1), o.s || 1); x.translate(-o.w / 2, -o.h / 2);
  if(!shapeOpen(o.sh) && o.fill && o.fill !== 'none'){ x.fillStyle = o.fill; x.fill(c); }
  if(o.sw && o.st && o.st !== 'none'){ x.lineWidth = o.sw; x.strokeStyle = o.st; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(c); }
  x.restore();
}
/* 辨識出來的形狀 → 向量形狀物件 */
function shapeItem(s, col, sw){
  var o = { t: 'shape', fill: 'none', st: col, sw: sw, s: 1, fx: 1, a: 1, r: 0 }, i, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, dx, dy;
  if(s.k === 'line'){ dx = s.b.x - s.a.x; dy = s.b.y - s.a.y; o.sh = 'line'; o.w = Math.max(10, Math.round(Math.sqrt(dx * dx + dy * dy))); o.h = 10; o.x = (s.a.x + s.b.x) / 2; o.y = (s.a.y + s.b.y) / 2; o.r = Math.round(Math.atan2(dy, dx) * 180 / Math.PI); return o; }
  if(s.k === 'ellipse'){ o.sh = 'ellipse'; o.w = Math.max(10, Math.round(s.rx * 2)); o.h = Math.max(10, Math.round(s.ry * 2)); o.x = s.cx; o.y = s.cy; o.r = Math.round((s.rot || 0) * 180 / Math.PI); return o; }
  for(i = 0; i < s.pts.length; i++){ x0 = Math.min(x0, s.pts[i].x); y0 = Math.min(y0, s.pts[i].y); x1 = Math.max(x1, s.pts[i].x); y1 = Math.max(y1, s.pts[i].y); }
  o.sh = s.closed ? 'poly' : 'pl'; o.w = Math.max(10, Math.round(x1 - x0)); o.h = Math.max(10, Math.round(y1 - y0));
  var ox = (o.w - (x1 - x0)) / 2, oy = (o.h - (y1 - y0)) / 2; o.pts = [];
  for(i = 0; i < s.pts.length; i++) o.pts.push([Math.round((s.pts[i].x - x0 + ox) * 10) / 10, Math.round((s.pts[i].y - y0 + oy) * 10) / 10]);
  o.x = (x0 + x1) / 2; o.y = (y0 + y1) / 2; return o;
}
/* 向量筆:整筆簡化成平滑曲線 */
function pathItem(raw, col, sw){
  if(!raw || raw.length < 2) return null;
  var p = [raw[0]], i, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, o, d2;
  for(i = 1; i < raw.length; i++){ d2 = Math.abs(raw[i].x - p[p.length - 1].x) + Math.abs(raw[i].y - p[p.length - 1].y); if(d2 >= 5 || i === raw.length - 1) p.push(raw[i]); }
  if(p.length > 160){ var q = [], st2 = p.length / 160; for(i = 0; i < 160; i++) q.push(p[Math.floor(i * st2)]); q.push(p[p.length - 1]); p = q; }
  for(i = 0; i < p.length; i++){ x0 = Math.min(x0, p[i].x); y0 = Math.min(y0, p[i].y); x1 = Math.max(x1, p[i].x); y1 = Math.max(y1, p[i].y); }
  if(x1 - x0 < 2 && y1 - y0 < 2){ p = [{ x: x0 - 2, y: y0 }, { x: x0 + 2, y: y0 }]; x0 -= 2; x1 = x0 + 4; }
  o = { t: 'shape', sh: 'path', fill: 'none', st: col, sw: sw, s: 1, fx: 1, a: 1, r: 0, w: Math.max(10, Math.round(x1 - x0)), h: Math.max(10, Math.round(y1 - y0)), pts: [] };
  var ox = (o.w - (x1 - x0)) / 2, oy = (o.h - (y1 - y0)) / 2;
  for(i = 0; i < p.length; i++) o.pts.push([Math.round((p[i].x - x0 + ox) * 10) / 10, Math.round((p[i].y - y0 + oy) * 10) / 10]);
  o.x = (x0 + x1) / 2; o.y = (y0 + y1) / 2; return o;
}
/* 效果層 #dsg-fx:剪刀路徑、浮動圖片+把手、長按倒數圈 */
function fxDraw(){
  var E = S.ed, c = $('dsg-fx'), x, PK = window.MGPK; if(!E || !c || !PK) return;
  x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height);
  if(E.tab === 'paint' && E.pm === 'free' && E.brush.t === 'mirror'){ x.save(); x.strokeStyle = 'rgba(163,107,255,.55)'; x.lineWidth = 2 / (E.k || 1); if(x.setLineDash) x.setLineDash([10 / (E.k || 1), 8 / (E.k || 1)]); x.beginPath(); x.moveTo(E.d.W / 2, 0); x.lineTo(E.d.W / 2, E.d.H); x.stroke(); x.restore(); }   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)對稱筆的中線 */
  var G = E.gd, pf = E.tab === 'paint' && E.pm === 'free';   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)對稱軸/透視格線(自由手繪時)、三分法格線、選取斜紋與拖曳框 — 只畫在效果層,不進作品 */
  if(G && PK.guideDraw && ((pf && (G.sym !== 'off' || G.persp.m)) || G.grid)) PK.guideDraw(x, { W: E.d.W, H: E.d.H, s: E.k || 1, sym: pf ? G.sym : 'off', symN: G.symN, persp: pf ? G.persp : { m: 0 }, grid: G.grid, hr: 14 / (E.k || 1) });
  if(E.psel && PK.selOverlay){ var okey = E.pselVer + '|' + (E.k || 1).toFixed(3); if(!E.pselOv || E.pselOvK !== okey){ if(!E.pselOv){ E.pselOv = document.createElement('canvas'); E.pselOvT = document.createElement('canvas'); } E.pselOv.width = c.width; E.pselOv.height = c.height; E.pselOvT.width = c.width; E.pselOvT.height = c.height; PK.selOverlay(E.pselOv.getContext('2d'), E.psel, E.pselOvT, E.k || 1); E.pselOvK = okey; } x.drawImage(E.pselOv, 0, 0); }
  var sd = E.pselDrag; if(sd && sd.b){ var sk = E.k || 1, si; x.save(); x.lineWidth = 2 / sk; x.strokeStyle = '#000'; if(x.setLineDash) x.setLineDash([7 / sk, 5 / sk]); x.beginPath();
    if(sd.k === 'free'){ x.moveTo(sd.pts[0].x, sd.pts[0].y); for(si = 1; si < sd.pts.length; si++) x.lineTo(sd.pts[si].x, sd.pts[si].y); x.closePath(); }
    else if(sd.k === 'ell'){ var ew = Math.abs(sd.b.x - sd.a.x) / 2, eh = Math.abs(sd.b.y - sd.a.y) / 2; if(x.ellipse) x.ellipse((sd.a.x + sd.b.x) / 2, (sd.a.y + sd.b.y) / 2, Math.max(0.5, ew), Math.max(0.5, eh), 0, 0, Math.PI * 2); else x.rect(Math.min(sd.a.x, sd.b.x), Math.min(sd.a.y, sd.b.y), ew * 2, eh * 2); }
    else x.rect(Math.min(sd.a.x, sd.b.x), Math.min(sd.a.y, sd.b.y), Math.abs(sd.b.x - sd.a.x), Math.abs(sd.b.y - sd.a.y));
    x.stroke(); x.strokeStyle = '#fff'; x.lineDashOffset = 6 / sk; x.stroke(); x.restore(); }
  if(E.float){ PK.floatDraw(x, E.float.F, false); PK.floatHandles(x, E.float.F, 14 / E.k, E.xmode, E.float.hot); }
  if(E.lassoPts) PK.lassoDraw(x, E.lassoPts, E.k);
  if(E.holdQ && E.holdQ.hold){ var hp = E.holdQ.hold.progress(); if(hp > 0.2) PK.drawHold(x, E.holdQ.last.x, E.holdQ.last.y, hp, 24 / E.k); }
}
/* ══ ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)反搬自由創作第二批 ══
   ⬚ 選取(矩形/橢圓/手繪/🪄 魔術棒)、🔁 換色、🎛 色彩調整(色相/彩度/明度/模糊)、📏 繪圖輔助(對稱 左右/上下/四向/放射、透視格線+線條吸附、三分法格線、🌗 黑白檢視)、
   右鍵選單、油漆桶縫隙偵測、🖼 參考小視窗。演算法跟創藝工坊同一支(MGPK.selShape/selFromMask/maskCut/selKeep/recolorPaint/rcMask/adjustData/blurData/symT/perspDir/guideDraw/fillMaskGap)。
   · 選取範圍 E.psel = 跟畫布一樣大的 canvas(只在記憶體:不存檔、不進復原,跟創藝工坊一樣);有選取時畫筆/橡皮擦/混色/塗抹/貼紙/液化/像素/油漆桶/換色/調整都只改選取裡面。
   · 只是「看」的東西(對稱軸、透視線、三分法、選取斜紋、黑白)只畫在 #dsg-fx 或用 CSS 濾鏡 ⇒ 合成圖/縮圖/投稿不會有;設定只放在這次打開的編輯器(不存檔)。
   · 步數:對稱畫一筆 = 一筆(鏡射出來的部分一起登記重疊格,擦掉照樣扣回);選取外面沒畫到的格子不登記。
     🪣 油漆桶/🔁 換色/🎛 調整 = 「改顏色」類:改到的範圍(4px 取樣)有七成以上「最近一次就是被改顏色類改過」⇒ 不加步數(同一塊重填、換色、調整只算一步);
     畫筆/橡皮擦畫過的格子會清掉這個記號。被橡皮擦擦掉七成以上一樣扣回。
     選取的移動/複製 = 跟剪刀/移動一樣不算;刪除選取裡面 = 跟橡皮擦一樣不算,擦掉的筆畫扣回。檢視切換一律不算。 */
var FM = 4;
function fmNx(){ return Math.ceil(S.ed.d.W / FM); }
function fmCopy(id){ var E = S.ed, a, n = fmNx() * Math.ceil(E.d.H / FM); if(!E.ovf) E.ovf = {}; a = E.ovf[id]; a = a && a.length === n ? new Uint8Array(a) : new Uint8Array(n); E.ovf[id] = a; return a; }   /* 改之前先複製(復原快照共用舊的那一份,不用每步都複製) */
function fmEach(M, fn){ var cx, cy, px, py; for(cy = Math.floor(M.y0 / FM); cy <= Math.floor(M.y1 / FM); cy++){ py = Math.min(M.h - 1, cy * FM + 2); for(cx = Math.floor(M.x0 / FM); cx <= Math.floor(M.x1 / FM); cx++){ px = Math.min(M.w - 1, cx * FM + 2); if(M.m[py * M.w + px]) fn(cy * fmNx() + cx); } } }
function fmSame(id, M){ var E = S.ed, f = E.ovf && E.ovf[id], n = 0, h = 0; if(!M || !M.m) return false; fmEach(M, function(k){ n++; if(f && f[k]) h++; }); return n > 0 && h / n >= OV_SAME; }
function fmMark(id, M){ var f; if(!M || !M.m) return; f = fmCopy(id); fmEach(M, function(k){ if(k < f.length) f[k] = 1; }); }
function fmClear(id, cs, cnx){ var E = S.ed, f = E.ovf && E.ovf[id], nx, ny, i, k, cx, cy, d, X, Y, hit = [];
  if(!f || !cs || !cs.length) return; nx = fmNx(); ny = f.length / nx;
  for(i = 0; i < cs.length; i++){ k = cs[i]; cx = k % cnx; cy = (k - cx) / cnx; for(d = 0; d < 4; d++){ X = cx * 2 + (d & 1); Y = cy * 2 + (d >> 1); if(X < nx && Y < ny && f[Y * nx + X]) hit.push(Y * nx + X); } }
  if(!hit.length) return; f = fmCopy(id); for(i = 0; i < hit.length; i++) f[hit[i]] = 0; }
/* 遮罩 M 蓋到哪些 8px 格子(登記重疊格用;label = 筆刷記號、hex = 顏色) */
function ovMaskCs(id, M, label, hex){ var g = ovGrid(id), cs = [], cx, cy, x, y, X0, Y0, X1, Y1, hit, k;
  for(cy = Math.floor(M.y0 / OV_CELL); cy <= Math.floor(M.y1 / OV_CELL); cy++){ for(cx = Math.floor(M.x0 / OV_CELL); cx <= Math.floor(M.x1 / OV_CELL); cx++){
    if(cx < 0 || cy < 0 || cx >= g.nx || cy >= g.ny) continue;
    X0 = cx * OV_CELL; Y0 = cy * OV_CELL; X1 = Math.min(M.w, X0 + OV_CELL); Y1 = Math.min(M.h, Y0 + OV_CELL); hit = 0;
    for(y = Y0; y < Y1 && !hit; y += 2){ for(x = X0; x < X1; x += 2){ if(M.m[y * M.w + x]){ hit = 1; break; } } }
    if(hit){ k = cy * g.nx + cx; cs.push(k); g.b[k] = label; g.c[k] = hex; } } }
  return cs; }
/* 擦掉一些格子:格子上的筆畫 left 減 1,回傳要扣的步數(跟橡皮擦同一套) */
function ovEraseCs(id, cs){ var g = ovGrid(id), E = S.ed, i, j, k, r, hitS = {};
  for(i = 0; i < cs.length; i++){ k = cs[i]; g.b[k] = null; g.c[k] = null;
    if(g.o[k]){ for(j = 0; j < g.o[k].length; j++){ r = E.ovs && E.ovs[g.o[k][j]]; if(r && r.left > 0){ r.left--; hitS[g.o[k][j]] = 1; } } g.o[k] = null; } }
  fmClear(id, cs, g.nx); return ovGone(hitS); }
/* 對稱畫的一筆:每個分身的點都登記(分身之間不連);對稱筆再加中線鏡射 */
function ovPtsS(q){ var o = q.t === 'mirror' ? mirPts(q.pts) : (q.pts || []).slice(), out, i, j, p2; if(!q.sy || q.sy.length < 2) return o; out = [];
  for(i = 0; i < q.sy.length; i++){ for(j = 0; j < o.length; j++){ p2 = q.sy[i](o[j]); out.push({ x: p2.x, y: p2.y, brk: (j === 0 && i > 0) || o[j].brk ? 1 : 0 }); } } return out; }
/* ── ⬚ 選取範圍 ── */
function pselSet(c){ var E = S.ed, PK = window.MGPK; if(!E) return; E.psel = c && PK && !PK.selEmpty(c) ? c : null; E.pselVer = (E.pselVer | 0) + 1; E.pselA = null; E.pselC = null; selBar(); fxDraw(); }
function pselA(){ var E = S.ed, d, a, i, n; if(!E.psel) return null; if(E.pselA) return E.pselA; try{ d = E.psel.getContext('2d').getImageData(0, 0, E.psel.width, E.psel.height).data; }catch(e){ return null; } n = d.length / 4; a = new Uint8Array(n); for(i = 0; i < n; i++) a[i] = d[i * 4 + 3] ? 1 : 0; E.pselA = a; return a; }
function pselCells(g){ var E = S.ed, A = pselA(), W, H, c, cx, cy, x, y, hit; if(!A) return null; if(E.pselC && E.pselC.n === g.nx * g.ny) return E.pselC.m; W = E.psel.width; H = E.psel.height; c = new Uint8Array(g.nx * g.ny);
  for(cy = 0; cy < g.ny; cy++){ for(cx = 0; cx < g.nx; cx++){ hit = 0; for(y = cy * OV_CELL; y < Math.min(H, (cy + 1) * OV_CELL) && !hit; y += 2){ for(x = cx * OV_CELL; x < Math.min(W, (cx + 1) * OV_CELL); x += 2){ if(A[y * W + x]){ hit = 1; break; } } } c[cy * g.nx + cx] = hit; } }
  E.pselC = { n: g.nx * g.ny, m: c }; return c; }
function ovSelCs(g, cs){ var m, o = [], i; if(!S.ed.psel || !cs.length) return cs; m = pselCells(g); if(!m) return cs; for(i = 0; i < cs.length; i++){ if(m[cs[i]]) o.push(cs[i]); } return o; }
function pselClipM(M){ var A = pselA(), x, y; if(!A || !M || M.w !== S.ed.psel.width) return M; for(y = M.y0; y <= M.y1; y++){ for(x = M.x0; x <= M.x1; x++){ if(!A[y * M.w + x]) M.m[y * M.w + x] = 0; } } return M; }
/* 選取外面放回 before(畫之前的樣子)⇒ 只有選取裡面被改到 */
function pselKeep(cv, before){ var E = S.ed; if(!E.psel || !before || !cv || !window.MGPK) return; MGPK.selKeep(cv, E.psel, before, E.pselT || (E.pselT = document.createElement('canvas'))); }
function scrSelClip(){ var E = S.ed, s = $('dsg-scr'), x; if(!E.psel || !s) return; x = s.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(E.psel, 0, 0, s.width, s.height); x.restore(); }
function pselEnd(q){ var E = S.ed, PK = window.MGPK, c; if(!q.b && q.k !== 'free'){ pselSet(null); return; } if(q.k === 'free' && q.pts.length < 4){ pselSet(null); return; }
  c = PK.selNew(E.d.W, E.d.H); PK.selShape(c, q.k, q.a, q.b || q.a, q.pts); pselSet(c); if(E.psel){ sfx('sfx-tap', 0.3); if(!E.pselTold){ E.pselTold = 1; toast(T({ c: '⬚ 選起來了!現在畫畫、擦、填色、換色、調整都只會改到選取裡面;下面可以移動/複製/刪除,按「✖ 取消選取」恢復', p: '⬚ 已建立選取範圍:繪製與調整僅作用於選取內' })); } } }
/* 取樣圖(跟油漆桶一樣:有 🎯 參照圖層就只看那一層,不然看整張) */
function sampleSrc(cb){ var E = S.ed, W = E.d.W, H = E.d.H, refL = null, i, LY = lyList(); for(i = 0; i < LY.length; i++){ if(LY[i].k === 'p' && LY[i].ref && LY[i].vis) refL = LY[i]; }
  if(refL){ var c2 = document.createElement('canvas'), x2, rc = plCv(refL.id); c2.width = W; c2.height = H; x2 = c2.getContext('2d'); x2.fillStyle = '#fff'; x2.fillRect(0, 0, W, H); if(rc) x2.drawImage(rc, 0, 0); cb(c2); return; }
  renderComposite(true, 0, cb); }
function wandAt(p){ var E = S.ed, PK = window.MGPK, W = E.d.W, H = E.d.H; if(!PK || p.x < 0 || p.y < 0 || p.x >= W || p.y >= H) return;
  sampleSrc(function(comp){ if(S.ed !== E) return; var src = comp.getContext('2d').getImageData(0, 0, W, H), gap = pkPref().gap, M = gap > 0 && PK.fillMaskGap ? PK.fillMaskGap(src, p.x, p.y, E.tol, gap, 1) : PK.fillMask(src, p.x, p.y, E.tol, 1), c;
    if(!M || !M.n){ pselSet(null); return; } c = PK.selNew(W, H); PK.selFromMask(c, M); pselSet(c); sfx('sfx-tap', 0.3);
    toast(T({ c: '🪄 選起來了!現在畫畫、填色都只會在選取裡面;按「✖ 取消選取」恢復', p: '🪄 已依顏色建立選取範圍' })); }); }
function pselAct(a){ var E = S.ed, PK = window.MGPK, c; if(!E || !PK || locked()) return; if(E.float){ toast('先按 ✅ 確認或 ✖ 取消'); return; } if(E.adj){ toast('先按 ✅ 套用或取消'); return; }
  if(a === 'all'){ c = PK.selNew(E.d.W, E.d.H); c.getContext('2d').fillRect(0, 0, E.d.W, E.d.H); pselSet(c); }
  else if(a === 'inv' && E.psel){ PK.selInvert(E.psel); pselSet(E.psel); }
  else if(a === 'none') pselSet(null);
  else if((a === 'cut' || a === 'copy') && E.psel) pselLift(a === 'copy');
  else if(a === 'del' && E.psel) pselDel(); }
/* ✋ 移動選取 / ⧉ 複製選取:拿起選取裡面的東西變成浮動圖片(跟剪刀同一套 ✅/✖、拖到圖層、不算步數) */
function pselLift(copy){ var E = S.ed, PK = window.MGPK, cv = apc(), rd, r, L, x; if(!cv || !plVisOk()) return; L = lyGet(E.al);
  tolClose(); rd = E.redo.slice(); beginOp(); r = PK.maskCut(cv, E.psel);
  if(!r){ E.undo.pop(); E.redo = rd; E._bk = null; toast('⬚ 選取範圍裡在「' + (L ? L.n : '') + '」沒有畫東西(只拿目前選的圖層)'); return; }
  if(copy){ x = cv.getContext('2d'); x.clearRect(r.orig.x, r.orig.y, r.orig.c.width, r.orig.c.height); x.drawImage(r.orig.c, r.orig.x, r.orig.y); }   /* 複製:原本的放回去 */
  flStart(r, !copy, rd); if(copy) toast(T({ c: '⧉ 複製了一份!拖它到想要的位置(拖到右邊的圖層上 = 放進那個圖層),好了按 ✅', p: '⧉ 已複製:拖曳移動,完成按 ✅' })); }
/* 🗑 刪除選取裡面(像橡皮擦:不算步數,擦掉的筆畫扣回) */
function pselDel(){ var E = S.ed, cv = apc(), x, g, m, cs = [], i, L; if(!cv || !plVisOk()) return; L = lyGet(E.al);
  if(lkOn()){ toast(T({ c: '🔒 這個圖層開了阿爾法鎖定,不能刪除(在圖層 ⋯ 裡關掉)', p: '🔒 阿爾法鎖定中無法刪除' })); return; }
  tolClose(); beginOp(); x = cv.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-out'; x.drawImage(E.psel, 0, 0, cv.width, cv.height); x.restore(); plSave(cv);
  g = ovGrid(E.al); m = pselCells(g); for(i = 0; m && i < m.length; i++){ if(m[i]) cs.push(i); } ovSub(ovEraseCs(E.al, cs)); endOp(false); sfx('sfx-gentle', 0.35); toast('🗑 刪掉「' + (L ? L.n : '') + '」選取裡面的東西了(可以按 ↶ 復原)'); }
/* 選取工具列:畫布下方(有選取或正在用 ⬚ 時才出現) */
function selBar(){ var E = S.ed, PK = window.MGPK, mid = $('dsg-mid'), on, h = '', i, M = [['rect', '▭ 矩形'], ['ell', '◯ 橢圓'], ['free', '✍ 手繪'], ['wand', '🪄 魔術棒']], B, dis;
  if(!E || !mid || !PK || !PK.barMk) return;
  on = !locked() && (!!E.psel || (E.tab === 'paint' && E.pm === 'free' && E.brush.t === 'select'));
  if(!on){ if(E.selBarEl){ if(E.selBarEl.parentNode) E.selBarEl.parentNode.removeChild(E.selBarEl); E.selBarEl = null; } return; }
  if(!E.selBarEl || !E.selBarEl.parentNode){ E.selBarEl = PK.barMk(mid, true); E.selBarEl.id = 'dsg-selbar'; if(E.dk) E.dk.put(E.selBarEl, 'B'); E.selBarEl.onclick = function(ev){ var t = ev.target && ev.target.closest ? ev.target.closest('[data-sm],[data-sa]') : null; if(!t) return; ev.stopPropagation(); sfx('sfx-tap', 0.25);
      if(t.getAttribute('data-sm')){ S.ed.selMode = t.getAttribute('data-sm'); if(S.ed.brush.t !== 'select'){ S.ed.brush.t = 'select'; S.ed.brush.er = false; libPaint(); vdState(); } selBar(); return; } pselAct(t.getAttribute('data-sa')); }; }
  B = PK.BTN || ''; dis = E.psel ? '"' : ';opacity:.4" disabled';
  h = '<span>⬚ ' + (E.psel ? '選取中' : '選取') + '</span>';
  if(E.brush.t === 'select' && E.tab === 'paint'){ for(i = 0; i < M.length; i++) h += '<button data-sm="' + M[i][0] + '" style="' + B + ((E.selMode || 'rect') === M[i][0] ? ';background:#ffd93b;box-shadow:0 0 0 .3vmin #ff7a59' : '') + '">' + M[i][1] + '</button>'; }
  h += '<button data-sa="all" style="' + B + '">全選</button><button data-sa="inv" style="' + B + dis + '>反轉</button><button data-sa="cut" style="' + B + dis + '>✋ 移動</button><button data-sa="copy" style="' + B + dis + '>⧉ 複製</button><button data-sa="del" style="' + B + dis + '>🗑 刪除</button><button data-sa="none" style="' + B + ';background:#ffd0d0' + dis + '>✖ 取消選取</button>';
  if(E.selBarH !== h || E.selBarEl.innerHTML === ''){ E.selBarH = h; E.selBarEl.innerHTML = h; } }
/* ── 🔁 換色:點一下色塊換成目前顏色(只看目前圖層;保留深淺與透明度) ── */
function recolorAt(p){ var E = S.ed, PK = window.MGPK, cv = apc(), W = E.d.W, H = E.d.H, f, rd, L, x;
  if(!PK || !PK.recolorPaint || !cv || p.x < 0 || p.y < 0 || p.x >= W || p.y >= H) return false; if(!plVisOk()) return false;
  tolClose(); L = lyGet(E.al); x = cv.getContext('2d');
  f = { rc: 1, cv: cv, x: p.x, y: p.y, hex: E.brush.c, tol: E.tol, src: PK.layerData(cv), bak: x.getImageData(0, 0, cv.width, cv.height) }; if(!f.src) return false;
  rd = E.redo.slice(); beginOp();
  if(!fillDo(f)){ E.undo.pop(); E.redo = rd; E._bk = null; toast(T({ c: '🔁 這裡在「' + (L ? L.n : '') + '」沒有畫東西(換色只改目前選的圖層)', p: '🔁 目前圖層此處無內容' })); return false; }
  E.lastFill = f; fillCount(f); sfx('sfx-gentle', 0.4); rcUse(E.brush.c); return true; }
/* 油漆桶/換色收尾:算步數(改顏色類同一塊重複不加)、登記重疊格 */
function fillCount(f){ var E = S.ed, id = f.cv.getAttribute('data-lid'), same = fmSame(id, f.M); f.cnt = endOp(!same);
  if(same && !E.fmTold){ E.fmTold = 1; toast(T({ c: '✋ 同一塊重複填色、換色、調整顏色,只算一步喔', p: '✋ 同一區域重複填色/換色/調整,不重複計算操作次數' })); }
  ovFill(f); }
/* ── 🎛 色彩調整:色相/彩度/明度/模糊,作用在目前圖層(有選取只改選取裡面);✅ 套用 = 一步復原 ── */
function adjOpen(){ var E = S.ed, PK = window.MGPK, cv, x, L, W, H, orig, mk = null, rd, bar, o = { h: 0, s: 0, v: 0, b: 0 }, pend = 0, A, B;
  if(!E || locked() || !PK || !PK.adjustData || !PK.barMk) return; if(E.float){ toast('先按 ✅ 確認或 ✖ 取消'); return; } if(E.adj){ adjEnd(false); return; }
  cv = apc(); if(!cv || !plVisOk()) return; L = lyGet(E.al); W = cv.width; H = cv.height; x = cv.getContext('2d');
  try{ orig = x.getImageData(0, 0, W, H); }catch(e){ return; }
  if(E.psel){ try{ mk = E.psel.getContext('2d').getImageData(0, 0, W, H).data; }catch(e2){ mk = null; } }
  tolClose(); rd = E.redo.slice(); beginOp(); B = PK.BTN || '';
  bar = PK.barMk($('dsg-mid'), false); bar.id = 'dsg-adjbar'; if(E.dk) E.dk.put(bar, 'L');
  bar.innerHTML = '<span>🎛 調整「' + esc(L ? L.n : '') + '」' + (E.psel ? '(選取裡面)' : '') + '</span>'
    + '<label>色相 <input type="range" min="-180" max="180" value="0" data-aj="h" style="width:min(16vmin,22vw);touch-action:none"></label><label>彩度 <input type="range" min="-100" max="100" value="0" data-aj="s" style="width:min(14vmin,20vw);touch-action:none"></label>'
    + '<label>明度 <input type="range" min="-100" max="100" value="0" data-aj="v" style="width:min(14vmin,20vw);touch-action:none"></label><label>模糊 <input type="range" min="0" max="30" value="0" data-aj="b" style="width:min(12vmin,18vw);touch-action:none"></label>'
    + '<button data-ajx="no" style="' + B + ';background:#ffd0d0">取消</button><button data-ajx="ok" style="' + B + ';background:#7be07b">✅ 套用</button>';
  function apply(fast){ pend = 0; if(S.ed !== E || E.adj !== A) return; var dst = x.createImageData(W, H); PK.adjustData(orig, dst, o, mk); if(o.b > 0){ if(fast && PK.blurPreview) PK.blurPreview(dst, o.b, mk); else PK.blurData(dst, o.b, mk); } x.putImageData(dst, 0, 0); A.ex = !fast || !(o.b > 0); }
  bar.oninput = function(e){ var k2 = e.target.getAttribute('data-aj'); if(!k2) return; o[k2] = +e.target.value; if(!pend) pend = requestAnimationFrame(function(){ apply(true); }); };
  bar.onchange = function(e){ var k2 = e.target.getAttribute('data-aj'); if(!k2) return; o[k2] = +e.target.value; if(pend){ cancelAnimationFrame(pend); pend = 0; } apply(false); };
  bar.onclick = function(e){ var t = e.target && e.target.closest ? e.target.closest('[data-ajx]') : null; if(!t) return; e.stopPropagation(); sfx('sfx-tap', 0.25); adjEnd(t.getAttribute('data-ajx') === 'ok'); };
  A = E.adj = { cv: cv, orig: orig, o: o, bar: bar, rd: rd, mk: mk, ex: true, fin: function(){ if(pend){ cancelAnimationFrame(pend); pend = 0; } if(!A.ex) apply(false); } };
  libPaint(); }
function adjEnd(ok){ var E = S.ed, A = E && E.adj, PK = window.MGPK, ch, M, id, d, W, H, m, i, n = 0, x0, y0, x1 = -1, y1 = -1, xx, yy, cnt;
  if(!A) return; if(ok && A.fin) A.fin(); E.adj = null; if(A.bar.parentNode) A.bar.parentNode.removeChild(A.bar); if(PK && PK.blurFree) PK.blurFree();
  ch = A.o.h || A.o.s || A.o.v || A.o.b;
  if(!ok || !ch){ A.cv.getContext('2d').putImageData(A.orig, 0, 0); E.undo.pop(); E.redo = A.rd; E._bk = null; libPaint(); return; }
  plSave(A.cv); id = A.cv.getAttribute('data-lid');
  d = A.orig.data; W = A.orig.width; H = A.orig.height; m = new Uint8Array(W * H); x0 = W; y0 = H;   /* 改到的範圍 = 原本有畫東西的地方(有選取再只留選取裡面);模糊往外暈出來的地方只做記號,不拿來判斷「是不是新的一塊」⇒ 一直模糊不能刷步數 */
  var d2 = null; try{ d2 = A.cv.getContext('2d').getImageData(0, 0, W, H).data; }catch(eD){}
  var m2 = d2 ? new Uint8Array(W * H) : null, x2 = W, y2 = H, X2 = -1, Y2 = -1;
  for(i = 0; i < W * H; i++){ if(m2 && (d[i * 4 + 3] || d2[i * 4 + 3]) && (!A.mk || A.mk[i * 4 + 3])){ m2[i] = 1; xx = i % W; yy = (i - xx) / W; if(xx < x2) x2 = xx; if(xx > X2) X2 = xx; if(yy < y2) y2 = yy; if(yy > Y2) Y2 = yy; }
    if(d[i * 4 + 3] && (!A.mk || A.mk[i * 4 + 3])){ m[i] = 1; n++; xx = i % W; yy = (i - xx) / W; if(xx < x0) x0 = xx; if(xx > x1) x1 = xx; if(yy < y0) y0 = yy; if(yy > y1) y1 = yy; } }
  M = n ? { m: m, w: W, h: H, x0: x0, y0: y0, x1: x1, y1: y1, n: n } : null;
  var same = fmSame(id, M); cnt = endOp(!same);
  if(M){ ovReg(id, ovMaskCs(id, M, 'adj', ''), cnt); fmMark(id, M); } if(m2 && X2 >= 0) fmMark(id, { m: m2, w: W, h: H, x0: x2, y0: y2, x1: X2, y1: Y2, n: 1 });
  if(same && !E.fmTold){ E.fmTold = 1; toast(T({ c: '✋ 同一塊重複填色、換色、調整顏色,只算一步喔', p: '✋ 同一區域重複填色/換色/調整,不重複計算操作次數' })); } else toast(T({ c: '🎛 調整好了(可以按 ↶ 復原)', p: '🎛 已套用調整' }));
  sfx('sfx-gentle', 0.4); libPaint(); }
/* ── 📏 繪圖輔助(只是看的,不存檔、不算步數)── */
function gdOf(){ var E = S.ed, PK = window.MGPK; if(!E.gd) E.gd = { sym: 'off', symN: 6, persp: PK && PK.perspNew ? PK.perspNew(E.d.W, E.d.H) : { m: 0, snap: true, v: [] }, grid: false, gray: false }; return E.gd; }
function gdCmd(el){ var E = S.ed, G = gdOf(), v;
  if((v = el.getAttribute('data-gsy'))){ G.sym = v; if(v !== 'off') toast(T({ c: '🦋 對稱打開了:所有筆刷畫一邊,另一邊自動畫出來', p: '🦋 已開啟對稱繪圖(所有筆刷)' })); }
  else if((v = el.getAttribute('data-gsn'))) G.sym = 'rad', G.symN = +v;
  else if((v = el.getAttribute('data-gpp')) != null){ G.persp.m = +v; if(G.persp.m) toast(T({ c: '📐 拖紅色圓點可以移動消失點;勾「線條吸附」畫線會自動對齊格線', p: '📐 可拖曳紅點調整消失點' })); }
  else if(el.getAttribute('data-ggr')) G.grid = !G.grid;
  else if(el.getAttribute('data-ggy')){ G.gray = !G.gray; var ed = $('dsg-ed'); if(ed) ed.classList.toggle('gv', G.gray); toast(G.gray ? T({ c: '🌗 黑白檢視:看看明暗夠不夠(作品沒變)', p: '🌗 灰階檢視中(不影響作品)' }) : '🌈 恢復彩色'); }
  else if(el.getAttribute('data-refw')){ refwToggle(); }
  else if(el.getAttribute('data-adj')){ adjOpen(); return; }
  libPaint(); fxDraw(); }
function gdPanel(){ var G = gdOf(), h, i, o = [['off', '關'], ['v', '左右'], ['h', '上下'], ['quad', '四向'], ['rad', '放射']], nn = [4, 6, 8, 12];
  function ch(a, v, on, lab){ return '<button ' + a + '="' + v + '"' + (on ? ' class="on"' : '') + '>' + lab + '</button>'; }
  h = '<div class="dsg-sec" style="margin-top:1vmin">📏 <span class="lb">繪圖輔助(只是看的,不會畫進作品)</span></div><div class="dsg-chips" style="align-items:center"><span style="font-size:max(12px,1.8vmin);font-weight:900">🦋 對稱</span>'; for(i = 0; i < o.length; i++) h += ch('data-gsy', o[i][0], G.sym === o[i][0], o[i][1]); h += '</div>';
  if(G.sym === 'rad'){ h += '<div class="dsg-chips" style="align-items:center"><span style="font-size:max(12px,1.8vmin);font-weight:900">份數</span>'; for(i = 0; i < nn.length; i++) h += ch('data-gsn', nn[i], G.symN === nn[i], nn[i]); h += '</div>'; }
  h += '<div class="dsg-chips" style="align-items:center"><span style="font-size:max(12px,1.8vmin);font-weight:900">📐 透視</span>' + ch('data-gpp', '0', !G.persp.m, '關') + ch('data-gpp', '1', G.persp.m === 1, '一點透視') + ch('data-gpp', '2', G.persp.m === 2, '兩點透視') + '</div>';
  if(G.persp.m) h += '<div class="r"><label style="display:flex;align-items:center;gap:.4vmin"><input type="checkbox" id="dsg-psn"' + (G.persp.snap ? ' checked' : '') + '><span class="lb">線條吸附(畫線自動對齊格線)</span></label></div>';
  h += '<div class="dsg-chips">' + ch('data-ggr', '1', G.grid, '#️⃣<span class="lb"> 三分法</span>') + ch('data-ggy', '1', G.gray, '🌗<span class="lb"> 黑白檢視</span>') + ch('data-refw', '1', !!S.ed.refw, '🖼<span class="lb"> 小視窗</span>') + '</div>';
  return h; }
/* ── 右鍵選單(電腦滑鼠右鍵點畫布,跟創藝工坊一樣)── */
function ctxClose(){ var m = $('dsg-ctx'); if(m && m.parentNode) m.parentNode.removeChild(m); }
function ctxMenu(cx, cy){ var E = S.ed, m, h, B = (window.MGPK && MGPK.BTN) || '', r; ctxClose(); if(!E) return;
  function b(k, t){ return '<button data-cm="' + k + '" style="' + B + ';text-align:left">' + t + '</button>'; }
  h = b('eye', '🧪 吸管') + b('undo', '↶ 復原') + b('redo', '↷ 重做') + b('fit', '⤢ 置中(回原本大小)');
  if(E.psel && !locked()) h += b('cut', '✋ 移動選取') + b('copy', '⧉ 複製選取') + b('del', '🗑 刪除選取裡面') + b('none', '✖ 取消選取');
  m = document.createElement('div'); m.id = 'dsg-ctx'; m.style.cssText = 'position:fixed;left:' + cx + 'px;top:' + cy + 'px;z-index:99990;display:flex;flex-direction:column;gap:.4vmin;background:rgba(255,249,239,.98);border:.35vmin solid #3a2f45;border-radius:1.2vmin;padding:.6vmin;box-shadow:0 .6vmin 1.6vmin rgba(0,0,0,.35)';
  m.innerHTML = h; document.body.appendChild(m); r = m.getBoundingClientRect();
  if(r.right > window.innerWidth) m.style.left = Math.max(0, window.innerWidth - r.width - 4) + 'px'; if(r.bottom > window.innerHeight) m.style.top = Math.max(0, window.innerHeight - r.height - 4) + 'px';
  m.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
  m.onclick = function(ev){ var t = ev.target && ev.target.closest ? ev.target.closest('[data-cm]') : null, a; if(!t) return; ev.stopPropagation(); a = t.getAttribute('data-cm'); ctxClose(); sfx('sfx-tap', 0.25);
    if(a === 'eye'){ if(!S.ed.eyed) eyeToggle(); } else if(a === 'undo') undo(); else if(a === 'redo') redo(); else if(a === 'fit') barCmd('zreset'); else pselAct(a); };
  setTimeout(function(){ document.addEventListener('pointerdown', function rm(ev2){ if(!m.contains(ev2.target)) ctxClose(); document.removeEventListener('pointerdown', rm, true); }, true); }, 0); }
/* ── 🖼 參考小視窗(可以拖曳):有參考圖時看參考圖,⇄ 切換成「整張畫」(跟創藝工坊的參考小視窗一樣);只是看的,不進作品 ── */
function refwToggle(){ var E = S.ed; E.refw = !E.refw; refwPaint(); }
function refwHasRef(){ var g = S.ed && S.ed.d.guide; return !!(g && (g.t === 'ref' || g.t === 'pose')); }
function refwPaint(){ var E = S.ed, mid = $('dsg-mid'), w = $('dsg-refw'), c, x, m, g, im, k, gc;
  if(!E || !mid) return;
  if(!E.refw){ if(w && w.parentNode) w.parentNode.removeChild(w); return; }
  m = E.refwM === 'all' || !refwHasRef() ? 'all' : 'ref';
  if(!w){ w = document.createElement('div'); w.id = 'dsg-refw'; w.style.cssText = 'position:absolute;left:1vmin;top:1vmin;z-index:95;background:#fff9ef;border:.4vmin solid #3a2f45;border-radius:1.4vmin;padding:.5vmin;box-shadow:0 .6vmin 1.6vmin rgba(0,0,0,.35);touch-action:none;cursor:move;font:900 clamp(10px,1.6vmin,14px) sans-serif;color:#2b2335';
    w.innerHTML = '<div style="display:flex;align-items:center;gap:.5vmin;margin-bottom:.3vmin"><span id="dsg-refwt" style="flex:1"></span><button type="button" data-rw="sw" title="參考圖/整張畫" style="font:inherit;border:.25vmin solid #3a2f45;border-radius:.8vmin;background:#fff;padding:0 .6vmin">⇄</button><button type="button" data-rw="x" title="關掉小視窗" style="font:inherit;border:.25vmin solid #3a2f45;border-radius:.8vmin;background:#ffd0d0;padding:0 .6vmin">✖</button></div><canvas id="dsg-refwc" style="display:block;width:24vmin;background:#fff"></canvas>';
    mid.appendChild(w);
    w.addEventListener('pointerdown', function(e){ e.stopPropagation(); if(e.target && e.target.closest && e.target.closest('[data-rw]')) return; var r0 = w.getBoundingClientRect(), rs = mid.getBoundingClientRect(), ox = e.clientX - r0.left, oy = e.clientY - r0.top; try{ w.setPointerCapture(e.pointerId); }catch(_){}
      w.onpointermove = function(ev){ w.style.left = clamp(ev.clientX - rs.left - ox, 0, rs.width - 40) + 'px'; w.style.top = clamp(ev.clientY - rs.top - oy, 0, rs.height - 40) + 'px'; };
      w.onpointerup = w.onpointercancel = function(){ w.onpointermove = null; }; });
    w.onclick = function(ev){ var t = ev.target && ev.target.closest ? ev.target.closest('[data-rw]') : null; if(!t) return; ev.stopPropagation(); sfx('sfx-tap', 0.25);
      if(t.getAttribute('data-rw') === 'x'){ S.ed.refw = false; refwPaint(); libPaint(); return; } S.ed.refwM = (S.ed.refwM === 'all' || !refwHasRef()) ? 'ref' : 'all'; if(!refwHasRef()) toast('還沒有參考圖:在「🖼 參考」選一張或 📂 匯入'); refwPaint(); }; }
  $('dsg-refwt').textContent = m === 'ref' ? '🖼 參考圖' : '🎨 整張畫'; c = $('dsg-refwc');
  if(m === 'ref'){ g = E.d.guide; im = g && g.t === 'ref' && GIMG.src === g.src && GIMG.ok ? GIMG.im : null; gc = $('dsg-guide');
    if(im && im.naturalWidth){ k = Math.min(240 / im.naturalWidth, 240 / im.naturalHeight); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k)); x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); }
    else if(gc){ c.width = 240; c.height = Math.round(240 * E.d.H / E.d.W); x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(gc, 0, 0, c.width, c.height); }
    return; }
  renderComposite(true, 240, function(cv){ if(S.ed !== E || !E.refw || !$('dsg-refwc')) return; var c2 = $('dsg-refwc'); c2.width = cv.width; c2.height = cv.height; c2.getContext('2d').drawImage(cv, 0, 0); cv.width = cv.height = 0; }); }
var rwT = 0; function refwSoon(){ if(!S.ed || !S.ed.refw) return; clearTimeout(rwT); rwT = setTimeout(function(){ if(S.ed && S.ed.refw) refwPaint(); }, 400); }
/* ── 🪣 油漆桶(看得到的整張圖當取樣,填進作用圖層)── */
function tolClose(keep){ var E = S.ed; if(!E) return; if(E.tolBar){ var b = E.tolBar; E.tolBar = null; b.close(); } if(!keep) E.lastFill = null; }
function bucketAt(p, hex, tol, showBar, cb){
  var E = S.ed, PK = window.MGPK, cv = apc(), x, W = E.d.W, H = E.d.H;
  if(!PK || !cv || p.x < 0 || p.y < 0 || p.x >= W || p.y >= H){ if(cb) cb(false); return; }
  if(!plVisOk()){ if(cb) cb(false); return; }
  tolClose();
  /* ★ v1.1.0 🎯 有「參照」圖層 ⇒ 只看那一層的線條決定範圍(白紙+參照層) */
  var refL = null, li2, LY2 = lyList(); for(li2 = 0; li2 < LY2.length; li2++){ if(LY2[li2].k === 'p' && LY2[li2].ref && LY2[li2].vis) refL = LY2[li2]; }
  function refComp(cb2){ var c2 = document.createElement('canvas'), x2, rc = plCv(refL.id); c2.width = W; c2.height = H; x2 = c2.getContext('2d'); x2.fillStyle = '#fff'; x2.fillRect(0, 0, W, H); if(rc) x2.drawImage(rc, 0, 0); cb2(c2); }
  (refL ? refComp : function(cb2){ renderComposite(true, 0, cb2); })(function(comp){
    var src = comp.getContext('2d').getImageData(0, 0, W, H), rd = E.redo.slice(), f;
    x = cv.getContext('2d');
    f = { cv: cv, x: p.x, y: p.y, hex: hex, tol: tol, src: src, bak: x.getImageData(0, 0, W, H) };
    beginOp();
    if(!fillDo(f)){ E.undo.pop(); E.redo = rd; E._bk = null; if(cb) cb(false); return; }
    E.lastFill = f; fillCount(f); /* ★ sfx2 (2026-12-10)油漆桶不出聲(原 sfx-gentle) */   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)同一塊重複填色不加步數(見 fillCount) */   /* ★ v1.5.12 油漆桶填色登記進重疊格 ⇒ 被橡皮擦擦掉也扣回步數 */ rcUse(hex);   /* ★ v1.3.7 最近用過的顏色 */
    if(f.n > W * H * 0.96 && !S.ed.psel) toast(T({ c: '🪣 整張都填滿了:線條沒有圍起來(有缺口),或臨界值太大', p: '🪣 已填滿整張:請確認線條是否封閉,或調低臨界值' }));
    if(showBar) tolShow();
    if(cb) cb(true);
  });
}
function fillDo(f){ var PK = window.MGPK, pp = pkPref(), M;
  if(f.rc){ M = PK.rcMask ? PK.rcMask(f.src, f.x, f.y, f.tol, pp.rcAll) : null; if(!M || !M.n || !PK.recolorPaint(f.cv, M, f.hex)) return false; }   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)🔁 換色 */
  else { M = pp.gap > 0 && PK.fillMaskGap ? PK.fillMaskGap(f.src, f.x, f.y, f.tol, pp.gap, 2) : PK.fillMask(f.src, f.x, f.y, f.tol, 2); if(!M || !M.n) return false;   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)🧱 縫隙偵測(線條有小缺口也不會漏出去) */
    PK.fillPaint(f.cv.getContext('2d'), M, f.hex, S.ed.brush.op || 1, 1, lkOn(f.cv.getAttribute('data-lid')) ? 'source-atop' : ''); }
  if(S.ed.psel){ if(!f.bakC){ f.bakC = document.createElement('canvas'); f.bakC.width = f.bak.width; f.bakC.height = f.bak.height; f.bakC.getContext('2d').putImageData(f.bak, 0, 0); } pselKeep(f.cv, f.bakC); pselClipM(M); }   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)有選取:只填選取裡面 */
  f.M = M; plSave(f.cv); f.n = M.n; return true; }
function bucketRe(tol){ var E = S.ed, f = E && E.lastFill; if(!f) return; f.tol = tol; f.cv.getContext('2d').putImageData(f.bak, 0, 0); fillDo(f); ovFill(f); dirty(); }   /* 調臨界值:同一點重新填,不另外多一步復原 */
function tolShow(){ var E = S.ed, PK = window.MGPK; if(!E.lastFill) return; tolClose(true); E.tolBar = PK.tolBar($('dsg-mid'), E.lastFill.tol, function(t){ E.tol = t; bucketRe(t); }, function(){ E.tolBar = null; E.lastFill = null; }); if(E.dk && E.tolBar && E.tolBar.el) E.dk.put(E.tolBar.el, 'B'); }
/* ── ✂️ 剪刀 / ⤡ 變形 ── */
function lassoEnd(pts){
  var E = S.ed, PK = window.MGPK, cv, rd, r, L;
  fxDraw(); if(!pts || pts.length < 6) return;
  cv = apc(); if(!cv || !plVisOk()) return; L = lyGet(E.al);
  rd = E.redo.slice(); beginOp();
  r = PK.lassoCut(cv, pts);
  if(!r){ E.undo.pop(); E.redo = rd; E._bk = null; toast('✂️ 圈起來的地方在「' + (L ? L.n : '') + '」沒有畫東西(剪刀只剪目前選的圖層)'); return; }
  flStart(r, true, rd);
}
/* ★ v1.4.1 ✋ 移動:剛剪下來的東西直接切到移動模式;沒有剪下東西 ⇒ 把目前圖層拿起來移動。拖哪裡都是搬位置,上方 ✅ 確認 / ✖ 取消 */
function moveStart(){
  var E = S.ed, PK = window.MGPK; if(!PK || locked()) return;
  if(E.float){ E.xmode = 'move'; if(E.xbar) E.xbar.set('mode', 'move'); fxDraw(); libPaint(); toast(T({ c: '✋ 拖它到想要的位置,好了按 ✅ 確認(不要了按 ✖ 取消)', p: '✋ 拖曳移動,完成按 ✅ 確認、放棄按 ✖ 取消' })); return; }
  xformStart(true);
}
function xformStart(mv){
  var E = S.ed, PK = window.MGPK, cv, rd, r, L;
  if(!PK || locked()) return; if(E.float){ toast('先按 ✅ 確認或 ✖ 取消'); return; }
  E.xmode = mv === true ? 'move' : (E.xmode === 'move' ? 'uni' : E.xmode);
  cv = apc(); if(!cv || !plVisOk()) return; L = lyGet(E.al);
  rd = E.redo.slice(); beginOp();
  r = PK.liftLayer(cv);
  if(!r){ E.undo.pop(); E.redo = rd; E._bk = null; toast('「' + (L ? L.n : '') + '」還沒有畫東西,選一個有畫的圖層再按 ⤡'); return; }
  flStart(r, false, rd);
}
function flLayers(){ var a = lyList(), o = [], i; for(i = a.length - 1; i >= 0; i--){ if(a[i].k === 'p') o.push({ i: i, n: a[i].n }); } return o; }
function flStart(r, cut, rd){
  var E = S.ed, PK = window.MGPK;
  tolClose(); E.sel = -1; selPaint(); propPaint();
  E.float = { F: r.F, orig: r.orig, src: E.al, tgt: E.al, cut: cut, rd: rd, hot: null };
  if(!E.xmode || E.xmode === 'dist') E.xmode = 'uni';
  E.xbar = PK.xformBar($('dsg-mid'), { mode: E.xmode, cut: cut, layers: flLayers(), target: lyIdx(E.al),
    onMode: function(m){ E.xmode = m; fxDraw(); libPaint(); }, onFlip: function(ax){ PK.floatFlip(E.float.F, ax); fxDraw(); }, onRot: function(){ PK.floatRot90(E.float.F); fxDraw(); },
    onTarget: function(i){ var L = lyList()[i]; if(L && L.k === 'p'){ E.float.tgt = L.id; lyPanel(); } },
    onNew: function(){ var nl = lyAdd(true); if(nl){ E.float.tgt = nl.id; E.xbar.set('layers', flLayers()); E.xbar.set('target', lyIdx(nl.id)); lyPanel(); } },
    onOk: flCommit, onCancel: flCancel });
  xbarDock();   /* ★ v1.5.32 設定視窗停靠左側 */
  fxDraw(); lyPanel(); libPaint();
  if(E.xmode === 'move') toast(T({ c: '✋ 拖它到想要的位置(拖到右邊的圖層上 = 放進那個圖層),好了按 ✅ 確認,不要了按 ✖ 取消', p: '✋ 拖曳移動(拖到右側圖層即放入該圖層),完成按 ✅ 確認、放棄按 ✖ 取消' })); else
  toast(cut ? T({ c: '✂️ 剪下來了!拖它移動,拖到右邊的圖層上 = 放進那個圖層', p: '✂️ 已剪下:拖曳移動,拖到右側圖層即放入該圖層' }) : T({ c: '⤡ 拉四個角放大縮小,拉 ⟳ 旋轉,好了按 ✅', p: '⤡ 拖曳角點縮放、⟳ 旋轉,完成後按 ✅' }));
}
/* ★ v1.5.32(2026-12-23・老師「美術設計師的『移動』功能出現的設定視窗移到左側不要蓋到中間的畫布」)
   ✋ 移動/⤡ 變形/✂️ 剪下 的設定視窗(MGPK.xformBar)原本浮在畫布正上方,會蓋住畫布上面一大塊。改成停靠在左邊:
   · 左邊有工具面板(平板/電腦橫向、手機橫向)⇒ 疊在左邊工具面板上(寬度 = 面板+粗細長條那一塊),完全不碰畫布;移動/變形中用不到畫筆面板。
   · 左邊沒有面板(直向、隱藏介面)⇒ 貼在畫布區左上角的窄窄一條。
   · 右上角「▴ 收起」可以收成一小條(只留 ✖ 取消、✅ 確認、▾ 展開),要看被蓋住的工具或畫布時用。fitStage 每次排版都會重新對位置。 */
function xbarDock(){ var E = S.ed, ed = $('dsg-ed'), mid = $('dsg-mid'), X = E && E.xbar, b, box, hd, lw, wide, vm = Math.min(window.innerWidth, window.innerHeight) / 100, BT = 'font:900 clamp(12px,2vmin,18px) sans-serif;padding:.5vmin 1.1vmin;border-radius:1.2vmin;border:.3vmin solid #3a2f45;background:#fff;color:#2b2335;cursor:pointer;white-space:nowrap;touch-action:manipulation';
  if(!X || !X.el || !ed || !mid) return; b = X.el; box = E.xbox;
  if(!box){ box = E.xbox = document.createElement('div'); box.id = 'dsg-xbox'; hd = document.createElement('div'); hd.className = 'xhd'; hd.style.cssText = 'display:flex;gap:.6vmin;align-items:center;margin-bottom:.6vmin';
    box.appendChild(hd); box.appendChild(b);
    b.style.position = 'static'; b.style.transform = 'none'; b.style.maxWidth = 'none'; b.style.border = '0'; b.style.boxShadow = 'none'; b.style.background = 'transparent'; b.style.padding = '0'; b.style.justifyContent = 'flex-start'; b.style.zIndex = 'auto';
    box.addEventListener('click', function(e){ var t = e.target, k; while(t && t !== box && !(t.getAttribute && t.getAttribute('data-xb'))) t = t.parentNode; if(!t || t === box) return; e.stopPropagation(); k = t.getAttribute('data-xb');
      if(k === 'fold'){ E.xfold = !E.xfold; xbarDock(); } else if(k === 'ok') flCommit(); else if(k === 'no') flCancel(); });
    box.addEventListener('pointerdown', function(e){ e.stopPropagation(); }); }
  hd = box.firstChild;
  hd.innerHTML = '<span style="flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">' + (E.xfold ? '✋ 移動/變形中' : '⚙️ 移動/變形設定') + '</span>' + (E.xfold ? '<button data-xb="no" style="' + BT + ';background:#ffd0d0">✖</button><button data-xb="ok" style="' + BT + ';background:#7be07b">✅</button>' : '') + '<button data-xb="fold" style="' + BT + '" title="' + (E.xfold ? '展開設定' : '收成一小條') + '">' + (E.xfold ? '▾ 展開' : '▴ 收起') + '</button>';
  b.style.display = E.xfold ? 'none' : 'flex';
  if(E.dk){ if(!box._dkIn){ box._dkIn = 1; box.style.cssText = 'box-sizing:border-box;background:rgba(255,249,239,.98);border:.4vmin solid #3a2f45;border-radius:1.6vmin;padding:.7vmin .9vmin;box-shadow:0 .6vmin 1.6vmin rgba(0,0,0,.35);font:900 clamp(12px,2vmin,18px) sans-serif;color:#2b2335'; E.dk.put(box, 'L'); } return; }   /* ★ v1.5.37 改用共用停靠區:左邊沒有面板時放在畫布下方一條,不再貼在畫布左上角 */
  lw = mid.offsetLeft; wide = !ed.classList.contains('uih') && lw >= Math.max(150, 22 * vm);
  box.style.cssText = 'position:absolute;z-index:45;box-sizing:border-box;overflow:auto;-webkit-overflow-scrolling:touch;background:rgba(255,249,239,.98);border:.4vmin solid #3a2f45;border-radius:1.6vmin;padding:.7vmin .9vmin;box-shadow:0 .6vmin 1.6vmin rgba(0,0,0,.35);font:900 clamp(12px,2vmin,18px) sans-serif;color:#2b2335;'
    + (wide ? 'left:' + Math.round(.6 * vm) + 'px;top:' + Math.round(mid.offsetTop + .6 * vm) + 'px;width:' + Math.round(lw - 1.2 * vm) + 'px;max-height:' + Math.round(mid.offsetHeight - 1.2 * vm) + 'px'
             : 'left:' + Math.round(.6 * vm) + 'px;top:' + Math.round(.6 * vm) + 'px;width:' + Math.round(Math.max(150, Math.min(mid.clientWidth * .34, 30 * vm))) + 'px;max-height:' + Math.round(mid.clientHeight - 1.2 * vm) + 'px');
  if(box.parentNode !== (wide ? ed : mid)) (wide ? ed : mid).appendChild(box); }
function flClose(){ var E = S.ed; E.float = null; if(E.xbox){ if(E.xbox.parentNode) E.xbox.parentNode.removeChild(E.xbox); E.xbox = null; E.xfold = false; } if(E.xbar){ E.xbar.close(); E.xbar = null; } try{ libPaint(); }catch(_l){} }
function flCommit(){
  var E = S.ed, f = E.float, PK = window.MGPK, sc, tc; if(!f) return;
  flClose(); sc = plCv(f.src); tc = plCv(f.tgt) || sc;
  if(tc) PK.floatDraw(tc.getContext('2d'), f.F, true);
  if(sc) plSave(sc); if(tc && tc !== sc) plSave(tc);
  E.al = tc ? tc.getAttribute('data-lid') : E.al;
  endOp(false); sfx('sfx-gentle', 0.4);
  if(f.tgt !== f.src){ var L = lyGet(f.tgt); if(L) toast('📚 放到「' + L.n + '」了'); }
  fxDraw(); lyPanel();
}
function flCancel(){
  var E = S.ed, f = E.float, sc, x; if(!f) return;
  flClose(); sc = plCv(f.src);
  if(sc){ x = sc.getContext('2d'); x.clearRect(f.orig.x, f.orig.y, f.orig.c.width, f.orig.c.height); x.drawImage(f.orig.c, f.orig.x, f.orig.y); }
  restore(E.undo.pop()); E.redo = f.rd || []; E._bk = null;
  toast('✖ 取消了,恢復原狀'); fxDraw(); lyPanel();
}
/* ── 圖層面板(右欄,常駐)── */
function lyAdd(silent){
  var E = S.ed, a = lyList(), n = 0, i, id, nl, at = lyIdx(E.al);
  for(i = 0; i < a.length; i++){ if(a[i].k === 'p') n++; }
  if(n >= PL_MAX){ toast('一般圖層最多 ' + PL_MAX + ' 層'); return null; }
  i = 1; while(lyGet('p' + i)) i++; id = 'p' + i;
  nl = { id: id, k: 'p', n: '圖層 ' + i, vis: 1, a: 1 };
  if(!silent) beginOp();
  a.splice(at >= 0 ? at + 1 : a.length, 0, nl); E.pls[id] = '';
  if(!silent){ E.al = id; endOp(false); } else dirty();
  plsBuild(); return nl;
}
/* ══ ★ v1.625.0(2026-12-10・老師「把所有未完成的事情全部做到好」:創藝工坊 v1.619.0 的「勾選合併圖層」美術設計師也要)══
   標題列 ☑ ⇒ 進入勾選模式:一般圖層前面出現 ☐/☑,點那一列就勾/取消;物件層、隱藏中的、阿爾法鎖定的不能勾(變淡)。
   勾 2 層以上按「合併」⇒ 全部照原本的樣子(含各層透明度)由下往上畫進「最上面被勾的那層」,那層透明度變 100%、其他被勾的層拿掉。
   畫面看起來跟合併前一樣(被勾的層中間夾著沒勾的層時,沒勾的那層會改到合併層下面——跟 Procreate 一樣)。
   整個合併是一步 beginOp/endOp(false):可以 ↶ 復原、不算步數;筆畫步數紀錄(ovs/ovg)搬到合併後的圖層,之後擦掉照樣扣得回去。
   🎯 參照在被拿掉的層上 ⇒ 改到合併後的層。存檔/雲端/草稿沿用原本(E.pls 是 PNG 字串,沒有新欄位)。 */
function mselOk(L){ return !!(L && L.k === 'p' && L.vis && !L.lk); }
function mselIds(){ var E = S.ed, a = lyList(), o = [], i; if(!E.msel) return o; for(i = 0; i < a.length; i++){ if(E.msel[a[i].id] && mselOk(a[i])) o.push(a[i].id); } return o; }
function mselStart(){ var E = S.ed; if(locked()) return; if(E.float){ toast('先按 ✅ 確認或 ✖ 取消'); return; } E.msel = {}; E.lmenu = ''; var L = lyGet(E.al); if(mselOk(L)) E.msel[L.id] = 1;
  toast(T({ c: '☑ 點圖層勾選要合併的(2 層以上),再按「合併」', p: '☑ 勾選要合併的圖層(2 層以上)後按「合併」' })); lyPanel(); }
function mselEnd(){ S.ed.msel = null; lyPanel(); }
function ovMove(from, to){ var E = S.ed, k, r, g, t, i, j;   /* 筆畫步數紀錄搬家:那一層的筆畫改記在合併後的圖層 */
  if(E.ovf && E.ovf[from]){ var fr = E.ovf[from], ft = fmCopy(to); for(i = 0; i < fr.length && i < ft.length; i++){ if(fr[i]) ft[i] = 1; } delete E.ovf[from]; }   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)「改顏色」記號一起搬 */
  if(E.ovs){ for(k in E.ovs){ if(E.ovs.hasOwnProperty(k)){ r = E.ovs[k]; if(r.L === from) r.L = to; } } }
  g = E.ovg && E.ovg[from]; if(!g) return; t = ovGrid(to);
  for(i = 0; i < (g.o || []).length; i++){ if(!g.o[i]) continue; if(!t.o[i]) t.o[i] = []; for(j = 0; j < g.o[i].length; j++){ t.o[i].push(g.o[i][j]); if(t.o[i].length > OV_OMAX) ovEvict(t.o[i]); } }
  for(i = 0; i < g.b.length; i++){ if(g.b[i] != null && t.b[i] == null) t.b[i] = g.b[i]; }
  for(i = 0; i < g.c.length; i++){ if(g.c[i] != null && t.c[i] == null) t.c[i] = g.c[i]; }
  delete E.ovg[from]; }
function mselDo(){
  var E = S.ed, a = lyList(), ids = mselIds(), tid, T0, cv, x, i, L, tc, nm = [], hadRef = false;
  if(locked()) return; if(E.float){ toast('先按 ✅ 確認或 ✖ 取消'); return; }
  if(ids.length < 2){ toast(T({ c: '要勾 2 層以上才能合併', p: '請至少勾選 2 個圖層' })); return; }
  tid = ids[ids.length - 1]; T0 = lyGet(tid); tc = plCv(tid); if(!tc){ toast('合併失敗,請再試一次'); return; }
  cv = document.createElement('canvas'); cv.width = tc.width; cv.height = tc.height; x = cv.getContext('2d');
  var sub = [], tmp = null; for(i = 0; i < ids.length; i++){ L = lyGet(ids[i]); if(!L) continue; sub.push({ id: L.id, k: 'p', vis: 1, a: L.a, bm: L.bm, clip: sub.length ? L.clip : 0 }); nm.push(L.n); }   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)被勾的層照透明度、混合模式、剪切遮罩合成(最下面那層當底) */
  for(i = 0; i < sub.length; i++) tmp = lyComp(x, sub, i, plCv, cv.width, cv.height, tmp); if(tmp) tmp.width = tmp.height = 0;
  beginOp();
  for(i = 0; i < ids.length - 1; i++){ L = lyGet(ids[i]); if(L && L.ref) hadRef = true; a.splice(lyIdx(ids[i]), 1); delete E.pls[ids[i]]; ovMove(ids[i], tid); }
  if(hadRef){ for(i = 0; i < a.length; i++) a[i].ref = 0; T0.ref = 1; }
  T0.a = 1; delete T0.bm; delete T0.clip; x = tc.getContext('2d'); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, tc.width, tc.height); x.drawImage(cv, 0, 0); cv.width = cv.height = 0;
  plSave(tc); E.al = tid; E.msel = null;
  endOp(false);   /* 合併不算步數 */
  plsBuild(); lyPanel(); if(E.xbar) try{ E.xbar.set('layers', flLayers()); }catch(e){}
  sfx('sfx-tap', 0.3);
  toast(T({ c: '🧩 ' + ids.length + ' 層合併成「' + T0.n + '」了(↶ 可以復原)', p: '🧩 已合併 ' + ids.length + ' 個圖層至「' + T0.n + '」(可復原)' }));
}
/* ══ ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)⧉ 複製圖層、⤓ 向下合併(跟創藝工坊一樣;都是一步、可以 ↶ 復原、不算步數)══
   複製:新圖層放在正上方,內容/透明度/混合模式/剪切遮罩/阿爾法鎖定一起複製(🎯 參照不複製)。複製出來的那層沒有登記筆畫 ⇒ 不加步數,擦它也不會扣到原本那層的步數。
   向下合併:上面那層(照它的透明度、混合模式、剪切遮罩)畫進下面那層,上面那層拿掉;筆畫步數紀錄搬到下面那層(ovMove),之後擦掉照樣扣得回去。 */
function lyDup(i){ var E = S.ed, a = lyList(), L = a[i], n = 0, j, id, nL;
  if(!L || L.k !== 'p' || locked()) return; if(E.float){ toast('先按 ✅ 確認或 ✖ 取消'); return; }
  for(j = 0; j < a.length; j++){ if(a[j].k === 'p') n++; } if(n >= PL_MAX){ toast('一般圖層最多 ' + PL_MAX + ' 層'); return; }
  j = 1; while(lyGet('p' + j)) j++; id = 'p' + j;
  nL = { id: id, k: 'p', n: String(L.n + ' 複製').slice(0, 12), vis: L.vis, a: L.a == null ? 1 : L.a }; if(L.lk) nL.lk = 1; if(bmOf(L) !== 'source-over') nL.bm = L.bm; if(L.clip) nL.clip = 1;
  beginOp(); a.splice(i + 1, 0, nL); E.pls[id] = E.pls[L.id] || ''; E.al = id; E.lmenu = ''; endOp(false);
  plsBuild(); lyPanel(); if(E.xbar) try{ E.xbar.set('layers', flLayers()); }catch(e){} sfx('sfx-tap', 0.25);
  toast(T({ c: '⧉ 複製了「' + L.n + '」(複製不算步數)', p: '⧉ 已複製圖層「' + L.n + '」' })); }
function lyMergeDown(i){ var E = S.ed, a = lyList(), U = a[i], Lo = a[i - 1], uc, lc, x, B, t, tx;
  if(!U || locked()) return; if(E.float){ toast('先按 ✅ 確認或 ✖ 取消'); return; }
  if(U.k !== 'p' || !Lo || Lo.k !== 'p'){ toast(T({ c: '⤓ 下面要是一般圖層才能往下合併(物件層不行)', p: '⤓ 下方須為一般圖層才能向下合併' })); return; }
  if(!U.vis || !Lo.vis){ toast(T({ c: '🚫 隱藏中的圖層不能合併,先打開眼睛 👁', p: '隱藏中的圖層無法合併' })); return; }
  if(Lo.lk){ toast(T({ c: '🔒 下面那層開了阿爾法鎖定,先解除鎖定再合併', p: '下方圖層為阿爾法鎖定,請先解除' })); return; }
  uc = plCv(U.id); lc = plCv(Lo.id); if(!uc || !lc){ toast('合併失敗,請再試一次'); return; }
  beginOp();
  x = lc.getContext('2d'); B = lyClipBase(a, i); t = uc;
  if(B){ var bc = plCv(B.id); t = document.createElement('canvas'); t.width = uc.width; t.height = uc.height; tx = t.getContext('2d'); tx.drawImage(uc, 0, 0); if(bc){ tx.globalCompositeOperation = 'destination-in'; tx.drawImage(bc, 0, 0); } }
  x.save(); x.globalAlpha = U.a == null ? 1 : U.a; x.globalCompositeOperation = bmOf(U); x.drawImage(t, 0, 0); x.restore(); if(t !== uc) t.width = t.height = 0;
  plSave(lc); if(U.ref){ Lo.ref = 1; } a.splice(i, 1); delete E.pls[U.id]; ovMove(U.id, Lo.id); E.al = Lo.id; E.lmenu = ''; E.msel = null;
  endOp(false);
  plsBuild(); lyPanel(); if(E.xbar) try{ E.xbar.set('layers', flLayers()); }catch(e){} sfx('sfx-tap', 0.3);
  toast(T({ c: '⤓「' + U.n + '」合併到「' + Lo.n + '」了(↶ 可以復原)', p: '⤓ 已將「' + U.n + '」合併至「' + Lo.n + '」' })); }
function lyPanel(){
  var E = S.ed, el = $('dsg-lys'), a = lyList(), h = '', i, L, th, act = lyGet(E.al), tg = E.float ? E.float.tgt : '';
  if(!el) return;
  if(E.msel){ var nn = mselIds().length; h += '<div class="dsg-lmsb"><span>☑ ' + T({ c: '勾了 ' + nn + ' 層', p: '已選 ' + nn + ' 層' }) + '</span><button data-lmsg="1"' + (nn < 2 ? ' disabled' : '') + ' style="background:#ffd45a;color:#3a2a00">🧩 ' + T({ c: '合併', p: '合併' }) + '</button><button data-lmsx="1">' + T({ c: '取消', p: '取消' }) + '</button></div>'; }
  for(i = a.length - 1; i >= 0; i--){ L = a[i];
    th = L.k === 'o' ? '<span class="lic">🔷</span>' : (E.pls[L.id] ? '<img src="' + plThumb(E.pls[L.id]) + '" alt="">' : '<span class="lic"></span>');   /* ★ v1.4.0 縮圖用小張的,不用整張 PNG */
    var tags = (L.a != null && L.a < 1 ? '🔅' : '') + (L.ref ? '🎯' : '') + (L.lk ? '🔒' : '') + (bmOf(L) !== 'source-over' ? '🎭' : ''), clp = L.k === 'p' && L.clip && lyClipBase(a, i);   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)🎭 混合模式、↳ 剪切遮罩 */
    var mck = E.msel ? (L.k === 'p' ? (mselOk(L) ? '<span class="mck">' + (E.msel[L.id] ? '☑' : '☐') + '</span>' : '<span class="mck" title="' + (L.lk ? '阿爾法鎖定中不能合併' : '隱藏中不能合併') + '">⛔</span>') : '<span class="mck" title="物件層不能合併">⛔</span>') : '';
    h += '<div class="dsg-lyr' + (L.id === E.al ? ' on' : '') + (tg && L.id === tg ? ' tg' : '') + (E.msel ? (mselOk(L) ? (E.msel[L.id] ? ' mon' : '') : ' mno') : '') + '" data-dl="' + i + '"' + (clp ? ' style="margin-left:2.2vmin"' : '') + '>' + (clp ? '<span title="剪切遮罩" style="margin-left:-2vmin;font-size:1.5vmin">↳</span>' : '') + mck + '<button data-lv="' + i + '" title="顯示/隱藏">' + (L.vis ? '👁' : '🚫') + '</button>' + th + '<span class="nm">' + esc(L.n) + (tags ? ' <span class="tags">' + tags + '</span>' : '') + '</span><button data-lr="' + i + '" title="改名字">✏️</button><button data-lm="' + i + '" title="透明度/參照/阿爾法鎖定"' + (E.lmenu === L.id ? ' style="background:#ffd45a"' : '') + '>⋯</button></div>';
    /* ★ v1.1.0(老師 18:44「圖層新增右側功能鍵可開啟下拉視窗:透明度、參照、阿爾法鎖定。都有 ? 可開啟說明視窗。參考 procreate」) */
    if(E.lmenu === L.id) h += '<div class="dsg-lmn"><div class="r" style="justify-content:space-between;opacity:.9"><span>⋯ ' + esc(L.n) + '</span><button data-lm="' + i + '" title="關閉">✖</button></div><div class="r">🔅 透明度 <input type="range" min="10" max="100" value="' + Math.round((L.a == null ? 1 : L.a) * 100) + '" data-lmo="' + i + '" style="display:none"><b>' + Math.round((L.a == null ? 1 : L.a) * 100) + '%</b><button data-lmpop="' + i + '" style="flex:1;width:auto;height:auto;min-height:0;border-radius:1.2vmin;padding:1vmin 1.2vmin;font-size:inherit;border:.3vmin solid #3a2f45">👆 點這裡放大調整</button><button data-lmh="op">?</button></div>'   /* ★ v1.3.3 小滑桿隱藏,改點按鈕浮出放大調節條(MGPK.opPop) */
      + (L.k === 'p' ? '<div class="r"><label><input type="checkbox" data-lmr="' + i + '"' + (L.ref ? ' checked' : '') + '> 🎯 參照</label><button data-lmh="ref">?</button></div><div class="r"><label><input type="checkbox" data-lmk="' + i + '"' + (L.lk ? ' checked' : '') + '> 🔒 阿爾法鎖定</label><button data-lmh="lk">?</button></div>'
        + (i > 0 ? '<div class="r"><label><input type="checkbox" data-lmc="' + i + '"' + (L.clip ? ' checked' : '') + '> ✂️ 剪切遮罩</label><button data-lmh="clip">?</button></div>' : '')   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)✂️ 剪切遮罩、🎭 混合模式、⧉ 複製、⤓ 向下合併(同創藝工坊) */
        + (window.MGPK && MGPK.BM ? '<div class="r">🎭 <select data-lbm="' + i + '" style="flex:1;min-width:0;font:inherit">' + MGPK.BM.map(function(m){ return '<option value="' + m[0] + '"' + (bmOf(L) === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') + '</select><button data-lmh="bm">?</button></div>' : '')
        + '<div class="r"><button data-lmd="' + i + '" style="flex:1;width:auto;height:auto;min-height:0;border-radius:1.2vmin;padding:.8vmin 1vmin;font-size:inherit">⧉ 複製圖層</button><button data-lmm="' + i + '" style="flex:1;width:auto;height:auto;min-height:0;border-radius:1.2vmin;padding:.8vmin 1vmin;font-size:inherit"' + (i > 0 && a[i - 1].k === 'p' ? '' : ' disabled') + '>⤓ 向下合併</button></div>' : '<div class="r" style="opacity:.75;font-size:.9em">' + esc(T({ c: '物件層放文字和向量形狀,只能調透明度', p: '物件層僅能調整透明度' })) + '</div>') + '</div>'; }
  /* ★ v1.3.0(2026-11-30・老師「美術設計的參考圖新增隱藏參考圖的圖層」)— 圖層清單最下面固定一列「🖼 參考圖」(骨架人偶也算),
     👁/🚫 只切換顯示(guide.on),選的圖和濃淡都留著,隨時再打開;不進作品、不記復原、不算步數 */
  var G = E.d.guide;
  if(G && (G.t === 'ref' || G.t === 'pose')) h += '<div class="dsg-lyr dsg-lgr" style="border-style:dashed;opacity:' + (G.on ? 1 : 0.7) + '"><button data-lgv="1" title="顯示/隱藏參考圖">' + (G.on ? '👁' : '🚫') + '</button><span class="lic">' + (G.t === 'pose' ? '🦴' : '🖼') + '</span><span class="nm">' + esc(G.t === 'pose' ? T({ c: '骨架人偶(參考)', p: '骨架參考' }) : T({ c: '參考圖(不會放進作品)', p: '參考圖層(不納入作品)' })) + '</span><button data-lgm="1" title="放大縮小/透明度"' + (E.lmenu === '_guide' ? ' style="background:#ffd45a"' : '') + '>⋯</button><button data-lgx="1" title="收起參考圖">✖</button></div>' + (E.lmenu === '_guide' ? guideMenu(G) : '');
  /* ★ v1.1.3(2026-11-13・老師「設計師畫布也改成同樣的固定方式」)＋▲▼🗑 搬到圖層小視窗的標題列(editorOpen 的 .dsg-lwh,不跟著捲);
     清單在自己的小視窗裡捲:重畫時保持捲到的位置,換作用圖層/加減圖層/開關 ⋯ 時才捲到看得到那一列 */
  var st = el.scrollTop, key = E.al + '|' + a.length + '|' + (E.lmenu || '');
  el.innerHTML = h; el.scrollTop = st;
  if(key !== E.lyKey){ E.lyKey = key; lyShowIn(el); }
  lmPos();
  if(!el._lmScr){ el._lmScr = 1; el.addEventListener('scroll', lmPos, { passive: true }); window.addEventListener('resize', lmPos); if($('dsg-prop')) $('dsg-prop').addEventListener('scroll', lmPos, { passive: true }); }
}
/* ★ v1.5.14(2026-12-09・老師「圖層開啟參照、阿爾法鎖定的選單改成彈出小視窗,在圖層的左上方完整顯示,不要超出畫面邊界」)
   ⋯ 選單改成浮在畫面上的小視窗(position:fixed):放在那一列圖層的左邊、往上長;碰到畫面邊緣就往內收,一定整個看得到。 */
function lmPos(){
  var box = $('dsg-lys'), m = box && box.querySelector('.dsg-lmn'), row, r, pw, ph, W = window.innerWidth, H = window.innerHeight, x, y;
  if(!m) return; row = m.previousSibling; if(!row || !row.getBoundingClientRect) return;
  if(window.MGPK && MGPK.menuIn && $('dsg-prop') && $('dsg-prop').offsetWidth){ MGPK.menuIn(m, row, $('dsg-prop')); return; }   /* ★ v1.5.37 選單留在右邊面板裡,不伸到畫布上 */
  r = row.getBoundingClientRect(); pw = m.offsetWidth; ph = m.offsetHeight;
  x = r.left - pw - 8; if(x < 6) x = Math.max(6, Math.min(r.left, W - pw - 6));
  y = r.bottom - ph; if(y < 6) y = 6; if(y + ph > H - 6) y = Math.max(6, H - ph - 6);
  m.style.left = Math.round(x) + 'px'; m.style.top = Math.round(y) + 'px'; m.style.visibility = 'visible';
}
function lyShowIn(box){
  var t = box.querySelector('.dsg-lyr.on'), m = box.querySelector('.dsg-lmn'), a, b, top;
  if(m && m.previousSibling) t = m.previousSibling;
  if(!t) return;
  a = t.offsetTop - 4; b = t.offsetTop + t.offsetHeight + 4;   /* ★ v1.5.14 ⋯ 選單改浮動小視窗,不佔清單高度 */ top = box.scrollTop;
  if(b > top + box.clientHeight) top = b - box.clientHeight;
  if(a < top) top = a;
  box.scrollTop = Math.max(0, top);
}
/* ★ v1.5.36(2026-12-25・老師「美術設計師的骨架圖層改成可以縮放和調整透明度」)骨架/參考圖那一列的 ⋯ 選單:🔍 大小、🔅 透明度(點了浮出放大調節條)。
   只改 d.guide(zm = 大小倍率、a = 透明度),不進作品、不算步數;骨架的大小可以在 🦴 分頁按 ↶ 復原。 */
function guideRng(k, g){ return k === 'z' ? { lb: g.t === 'pose' ? '🔍 骨架大小' : '🔍 參考圖大小', mn: 30, mx: 250, v: Math.round((g.zm > 0 ? g.zm : 1) * 100) } : { lb: g.t === 'pose' ? '🔅 骨架透明度' : '🔅 參考圖透明度', mn: 10, mx: 100, v: Math.round((g.a || 0.35) * 100) }; }
function guideMenu(g){
  var row = function(k){ var q = guideRng(k, g); return '<div class="r">' + q.lb.replace(/骨架|參考圖/, '') + ' <input type="range" min="' + q.mn + '" max="' + q.mx + '" value="' + q.v + '" data-lgr="' + k + '" style="display:none"><b>' + q.v + '%</b><button data-lgp="' + k + '" style="flex:1;width:auto;height:auto;min-height:0;border-radius:1.2vmin;padding:1vmin 1.2vmin;font-size:inherit;border:.3vmin solid #3a2f45">👆 點這裡放大調整</button></div>'; };
  return '<div class="dsg-lmn"><div class="r" style="justify-content:space-between;opacity:.9"><span>⋯ ' + (g.t === 'pose' ? '🦴 骨架' : '🖼 參考圖') + '</span><button data-lgm="1" data-lm="x" title="關閉">✖</button></div>' + row('z') + row('a')
    + '<div class="r"><button data-lgp="reset" style="flex:1;width:auto;height:auto;min-height:0;border-radius:1.2vmin;padding:.8vmin 1vmin;font-size:inherit">↺ 大小回到 100%</button></div></div>';
}
function guideSet(k, v){
  var E = S.ed, g = E && E.d.guide, cv = $('dsg-guide'), el; if(!g || locked()) return;
  if(k === 'z'){ if(g.t === 'pose'){ if(!E._gzOp) pzSnap(); clearTimeout(E._gzOp); E._gzOp = setTimeout(function(){ E._gzOp = 0; }, 700); }
    g.zm = Math.max(0.3, Math.min(2.5, v / 100)); guideDraw(); }
  else { g.a = Math.max(0.1, Math.min(1, v / 100)); E._gaT = 1; if(cv && g.on) cv.style.opacity = String(g.a); el = $('dsg-ga'); if(el) el.value = Math.round(g.a * 100); }
  el = $('dsg-pzv'); if(el) el.textContent = pzViewTxt();
  el = $('dsg-gz'); if(el){ el.value = Math.round((g.zm || 1) * 100); $('dsg-gzv').textContent = el.value + '%'; }
  dirty();
}
/* ★ v1.3.0 參考圖顯示/隱藏:m=1 顯示、0 隱藏、2 切換、-1 收起(拿掉參考圖)。只改 d.guide(和原本 data-gr 一樣不記復原、不算步數) */
function guideVis(m){
  var E = S.ed, g = E && E.d.guide; if(!g) return;
  if(m === -1){ if(g.t === 'pose' && E.pzCancel) try{ E.pzCancel(); }catch(e){} E.d.guide = null; E.pj = null; toast(T({ c: '🙈 參考圖收起來了', p: '已移除參考圖' })); }
  else { g.on = m === 2 ? (g.on ? 0 : 1) : m; toast(g.on ? T({ c: '👁 參考圖打開了', p: '👁 顯示參考圖' }) : T({ c: '🚫 參考圖先藏起來了,看看自己畫得怎麼樣!再按 👁 就會回來', p: '🚫 已隱藏參考圖(再按 👁 顯示)' })); }
  try{ pmApply(); }catch(e2){}
  guideDraw(); lyPanel(); libPaint(); dirty();
}
function lyHot(i){ var rows = document.querySelectorAll('#dsg-lys .dsg-lyr'), j, v; for(j = 0; j < rows.length; j++){ v = +rows[j].getAttribute('data-dl'); rows[j].classList.toggle('hot', i != null && v === i); } }
function lyRename(i){
  var E = S.ed, L = lyList()[i]; if(!L || locked()) return;
  modal('<h3>✏️ 圖層名稱</h3><p style="margin:.4vmin 0;opacity:.8">最多 12 個字,例如「線稿」「上色」「背景」</p><input type="text" id="dsg-lrn" maxlength="12" value="' + esc(L.n) + '">',
    [{ t: '取消', cls: 'ghost' }, { t: '✅ 改好了', cb: function(m){ var v = String((m.querySelector('#dsg-lrn') || {}).value || '').replace(/\s+/g, ' ').replace(/^ | $/g, '').slice(0, 12);
      if(!v || v === L.n) return; if(wordHits(v).length){ toast('名字裡有不適合的字詞,請換一個'); return; } beginOp(); L.n = v; endOp(false); lyPanel(); if(E.xbar) E.xbar.set('layers', flLayers()); } }],
    { onOpen: function(m){ var inp = m.querySelector('#dsg-lrn'); setTimeout(function(){ try{ inp.focus(); inp.select(); }catch(e){} }, 80); inp.onkeydown = function(ev){ if(ev.keyCode === 13){ ev.preventDefault(); m.querySelectorAll('.btns button')[1].click(); } }; } });
}
function lyClick(ev){
  var E = S.ed, t = ev.target, a = lyList(), i, k, L, tmp;
  if(E && E.adj){ toast('🎛 先按上面的 ✅ 套用或取消'); return; }   /* ★ v1.632.0(2026-12-10・老師「設計師和自由創作功能雙向同步」) */
  if(ev.target.tagName === 'INPUT' && ev.target.type === 'range') return;
  while(t && t.id !== 'dsg-lys' && !(t.getAttribute && (t.getAttribute('data-lgm') || t.getAttribute('data-lgp') || t.getAttribute('data-lmpop') != null || t.getAttribute('data-lgv') || t.getAttribute('data-lgx') || t.getAttribute('data-lv') != null || t.getAttribute('data-lr') != null || t.getAttribute('data-lk') || t.getAttribute('data-dl') != null || t.getAttribute('data-lm') != null || t.getAttribute('data-lmh') || t.getAttribute('data-lmr') != null || t.getAttribute('data-lmk') != null || t.getAttribute('data-lmsg') || t.getAttribute('data-lmsx') || t.getAttribute('data-lmc') != null || t.getAttribute('data-lmd') != null || t.getAttribute('data-lmm') != null))) t = t.parentNode;
  if(!t || t.id === 'dsg-lys') return;
  if(t.getAttribute('data-lmh')){ ev.stopPropagation(); sfx('sfx-tap', 0.25); if(window.MGPK) modal(window.MGPK.helpHtml(t.getAttribute('data-lmh'), S.style)); return; }   /* ? 說明視窗(鎖定的作品也能看) */
  if(locked()) return;
  ev.stopPropagation(); if(t.getAttribute('data-lk') === 'add') sfxNone(); else sfx('sfx-tap', 0.25);   /* ★ sfx2 (2026-12-10)新增圖層不出聲 */
  if(t.getAttribute('data-lmpop') != null){   /* ★ v1.3.3 圖層透明度:浮出放大調節條 */
    var pi = t.getAttribute('data-lmpop');
    if(window.MGPK && window.MGPK.opPop) window.MGPK.opPop({ label: '🔅 圖層透明度', min: 10, max: 100, find: function(){ return document.querySelector('#dsg-lys input[data-lmo="' + pi + '"]'); } });
    return;
  }
  if(t.getAttribute('data-lmsg')){ mselDo(); return; }   /* ★ v1.625.0 勾選合併 */
  if(t.getAttribute('data-lmsx')){ mselEnd(); return; }
  if(E.msel && t.getAttribute('data-dl') != null){ L = a[+t.getAttribute('data-dl')]; if(!L) return;
    if(!mselOk(L)){ toast(L.k !== 'p' ? T({ c: '物件層不能合併(要合併請先用 🧽/✂️ 把它變成圖層)', p: '物件層無法合併' }) : L.lk ? T({ c: '🔒 阿爾法鎖定中的圖層不能合併,先解除鎖定', p: '阿爾法鎖定中的圖層無法合併' }) : T({ c: '🚫 隱藏中的圖層不能合併,先打開眼睛 👁', p: '隱藏中的圖層無法合併' })); return; }
    if(E.msel[L.id]) delete E.msel[L.id]; else E.msel[L.id] = 1; lyPanel(); return; }
  if(t.getAttribute('data-lgm')){ E.lmenu = E.lmenu === '_guide' ? '' : '_guide'; lyPanel(); return; }   /* ★ v1.5.36 骨架/參考圖 ⋯ 選單 */
  if(t.getAttribute('data-lgp')){ var gk = t.getAttribute('data-lgp'), gg = E.d.guide, gq = gg && gk !== 'reset' ? guideRng(gk, gg) : null; if(!gg) return;
    if(!gg.on) guideVis(1);   /* 藏起來時先打開,才看得到調整的樣子 */
    if(!gq){ guideSet('z', 100); lyPanel(); return; }
    if(window.MGPK && window.MGPK.opPop) window.MGPK.opPop({ label: gq.lb, min: gq.mn, max: gq.mx, find: function(){ return document.querySelector('#dsg-lys input[data-lgr="' + gk + '"]'); } });
    return; }
  if(t.getAttribute('data-lgv') || t.getAttribute('data-lgx')){ guideVis(t.getAttribute('data-lgx') ? -1 : 2); return; }   /* ★ v1.3.0 參考圖層 */
  if(t.getAttribute('data-lm') != null){ L = a[+t.getAttribute('data-lm')]; if(!L) return; E.lmenu = E.lmenu === L.id ? '' : L.id; lyPanel(); return; }
  if(t.getAttribute('data-lmr') != null){ L = a[+t.getAttribute('data-lmr')]; if(!L) return; var on = !L.ref; beginOp(); for(i = 0; i < a.length; i++) a[i].ref = 0; L.ref = on ? 1 : 0; endOp(false); lyPanel();
    toast(on ? T({ c: '🎯「' + L.n + '」變成參照了:油漆桶只看這層的線條,顏色塗在你選的圖層', p: '🎯 已設為參照圖層' }) : '🎯 取消參照'); return; }
  if(t.getAttribute('data-lmc') != null){ i = +t.getAttribute('data-lmc'); L = a[i]; if(!L || L.k !== 'p') return;   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)✂️ 剪切遮罩(不算步數、可復原) */
    if(!L.clip && !(function(){ var t2 = L.clip; L.clip = 1; var B0 = lyClipBase(a, i); L.clip = t2; return B0; })()){ toast(T({ c: '✂️ 下面要先有一個一般圖層(不是物件層)才能剪切', p: '✂️ 下方需有一般圖層才能使用剪切遮罩' })); lyPanel(); return; }
    beginOp(); if(L.clip) delete L.clip; else L.clip = 1; endOp(false); plsBuild(); lyPanel();
    toast(L.clip ? T({ c: '✂️「' + L.n + '」只會顯示在下面那一層有畫的地方', p: '✂️ 已開啟剪切遮罩' }) : '✂️ 取消剪切遮罩'); return; }
  if(t.getAttribute('data-lmd') != null){ lyDup(+t.getAttribute('data-lmd')); return; }
  if(t.getAttribute('data-lmm') != null){ lyMergeDown(+t.getAttribute('data-lmm')); return; }
  if(t.getAttribute('data-lmk') != null){ L = a[+t.getAttribute('data-lmk')]; if(!L) return; beginOp(); L.lk = L.lk ? 0 : 1; endOp(false); lyPanel();
    toast(L.lk ? T({ c: '🔒「' + L.n + '」阿爾法鎖定:只能畫在已經有顏色的地方', p: '🔒 已開啟阿爾法鎖定' }) : '🔓 解除阿爾法鎖定'); return; }
  if(t.getAttribute('data-lr') != null){ lyRename(+t.getAttribute('data-lr')); return; }
  if(t.getAttribute('data-lv') != null){ L = a[+t.getAttribute('data-lv')]; if(!L) return; beginOp(); L.vis = L.vis ? 0 : 1; endOp(false); plsBuild(); lyPanel(); return; }
  if(t.getAttribute('data-dl') != null){ L = a[+t.getAttribute('data-dl')]; if(!L) return;
    if(E.float){ if(L.k === 'p'){ E.float.tgt = L.id; if(E.xbar) E.xbar.set('target', lyIdx(L.id)); lyPanel(); toast('📚 完成後會放到「' + L.n + '」'); } else toast(T({ c: '物件層不能放畫的東西', p: '物件層無法放入點陣圖' })); return; }
    E.al = L.id; if(L.k === 'o') toast(T({ c: '🔷 物件層:放文字貼片、向量形狀的地方(點畫面上的物件就能移動、改顏色;用 🧽 橡皮擦或 ✂️ 剪刀會問你要不要變成可以擦、剪的圖層)', p: '🔷 物件層:文字貼片與向量形狀所在圖層(使用橡皮擦/剪刀時可點陣化)' })); lyPanel(); return; }
  k = t.getAttribute('data-lk'); if(E.float){ toast('先按 ✅ 確認或 ✖ 取消'); return; }
  i = lyIdx(E.al);
  if(k === 'msel'){ if(E.msel) mselEnd(); else mselStart(); return; }   /* ★ v1.625.0 */
  if(E.msel){ E.msel = null; }   /* 按其他圖層鍵(新增/上下/刪除)就結束勾選模式 */
  if(k === 'add'){ if(lyAdd(false)) lyPanel(); return; }
  if(k === 'up' && i >= 0 && i < a.length - 1){ beginOp(); tmp = a[i]; a[i] = a[i + 1]; a[i + 1] = tmp; endOp(false); plsBuild(); lyPanel(); return; }
  if(k === 'dn' && i > 0){ beginOp(); tmp = a[i]; a[i] = a[i - 1]; a[i - 1] = tmp; endOp(false); plsBuild(); lyPanel(); return; }
  if(k === 'del'){ L = a[i]; if(!L) return; if(L.k === 'o'){ toast(T({ c: '物件層不能刪(要刪文字或形狀,點它再按 🗑)', p: '物件層無法刪除' })); return; }
    var np = 0, j; for(j = 0; j < a.length; j++){ if(a[j].k === 'p') np++; } if(np <= 1){ toast('至少要留一個一般圖層'); return; }
    beginOp(); a.splice(i, 1); delete E.pls[L.id]; ovClearLayer(L.id);   /* ★ v1.2.6 刪掉圖層 = 那一層的筆畫步數扣回 */ for(j = Math.min(i, a.length - 1); j >= 0; j--){ if(a[j].k === 'p'){ E.al = a[j].id; break; } } if(!lyGet(E.al) || lyGet(E.al).k !== 'p'){ for(j = 0; j < a.length; j++){ if(a[j].k === 'p'){ E.al = a[j].id; break; } } }
    endOp(false); plsBuild(); lyPanel(); toast('🗑 刪掉「' + L.n + '」了,按 ↶ 復原可以救回來'); }
}
/* ── 🎨 選色器(右欄,常駐;外圈色相+內三角形明度彩度)── */
/* ══ ★ v1.3.7(2026-12-02 11:14・老師「美術設計師的顏色下方新增『最近使用過的顏色』區,記錄 10 個顏色可以直接點選」)══
   真的「畫下去」才記:手繪筆畫下筆(橡皮擦/液化不算)、像素筆點格子/填色、油漆桶倒下去、向量模式選好顏色(fin)。
   最新的排最前面、重複的移到最前、最多 10 個;存這台裝置、依帳號分開(dsg_rc_<uid>,共用平板不會混到別人的顏色)。
   色塊沿用 data-pc ⇒ 點一下換顏色、按住拖到畫布 = 油漆桶,跟上面的常用色一樣。 */
var RC_MAX = 10;
function rcKey(){ return 'dsg_rc_' + (S.uid || 'guest'); }
function rcList(){ var a; try{ a = JSON.parse(lsGet(rcKey()) || '[]'); }catch(e){ a = []; } return (a && a.push) ? a.slice(0, RC_MAX) : []; }
function rcUse(hx){
  if(typeof hx !== 'string' || !/^#[0-9a-f]{3,8}$/i.test(hx)) return;
  hx = hx.toLowerCase();
  var a = rcList(), i = a.indexOf(hx);
  if(i === 0) return;
  if(i > 0) a.splice(i, 1);
  a.unshift(hx); if(a.length > RC_MAX) a.length = RC_MAX;
  lsSet(rcKey(), JSON.stringify(a)); rcPaint();
}
function rcPaint(){
  var el = $('dsg-rcw'), a, h = '', i;
  if(!el) return;
  a = rcList();
  for(i = 0; i < a.length; i++) h += '<span class="dsg-sw" data-pc="' + esc(a[i]) + '" style="background:' + esc(a[i]) + '" title="' + esc(a[i]) + '"></span>';
  el.innerHTML = h || '<span style="font-size:1.4vmin;opacity:.7;grid-column:1 / -1">' + T({ c: '畫過的顏色會出現在這裡', p: '使用過的顏色將顯示於此' }) + '</span>';
}
function colorPanel(){
  var E = S.ed, el = $('dsg-pcol'), PK = window.MGPK, h, i;
  if(!el) return;
  h = '<div class="dsg-sec">🎨 <span class="lb">顏色</span></div><div class="dsg-curc"><span class="dsg-sw on" id="dsg-cur" style="background:' + E.brush.c + '" title="按住拖到畫布上 = 油漆桶"></span><b id="dsg-curx">' + esc(E.brush.c) + '</b>'
    + '<button type="button" class="dsg-eyed' + (E.eyed ? ' on' : '') + '" id="dsg-eyed" title="吸管:按一下,再點畫布上想要的顏色">🧪<span class="lb"> 吸管</span></button></div><div id="dsg-wheel"></div><div class="dsg-qsw">';   /* ★ v1.2.6 吸管 */
  for(i = 0; i < D.PAINT_COLORS.length; i++) h += '<span class="dsg-sw" data-pc="' + D.PAINT_COLORS[i] + '" style="background:' + D.PAINT_COLORS[i] + '"></span>';
  el.innerHTML = h + '</div><div class="dsg-rch" style="font-weight:900;font-size:1.6vmin;margin:.5vmin 0 .2vmin;opacity:.85">🕘 <span class="lb">' + T({ c: '最近用過的顏色', p: '最近使用的顏色' }) + '</span></div><div class="dsg-qsw" id="dsg-rcw"></div>';   /* ★ v1.3.7 最近用過的顏色 */
  rcPaint();
  if(E.wheel){ try{ E.wheel.destroy(); }catch(e){} E.wheel = null; }
  if(PK) E.wheel = PK.wheel($('dsg-wheel'), { hex: E.brush.c, max: 230, onChange: function(hx, fin){ colorSet(hx, true, fin); } });
  var eb = $('dsg-eyed'); if(eb){ eb.onclick = function(ev){ ev.stopPropagation(); sfxNone(); eyeToggle(); };   /* ★ sfx2 (2026-12-10)吸管鈕不出聲 */ eb.addEventListener('pointerdown', function(ev){ ev.stopPropagation(); }); }
}
/* ══ ★ v1.2.6(2026-11-25・老師「角色皮膚和荒島裝飾要有吸色滴管在色環旁邊可以使用」)🧪 吸管 ══
   按吸管 ⇒ 先把整張作品(人物部件/素材/文字/形狀/所有看得見的圖層)合成一張圖 ⇒ 點畫布任何地方吸那裡看到的顏色(3×3 平均),
   吸到就變成目前顏色(色環一起跳過去)、放大鏡顯示新舊顏色、吸管自動關掉;點到透明的地方提示「這裡沒有顏色」,吸管保持開著。
   快捷鍵:PC 按 I 開關吸管;Esc 取消。吸管不是操作,不算步數。 */
function eyeBtn(){ var b = $('dsg-eyed'), E = S.ed; if(b) b.className = 'dsg-eyed' + (E && E.eyed ? ' on' : ''); var st = $('dsg-stage'); if(st) st.style.cursor = E && E.eyed ? 'copy' : ''; }
function eyeOff(){ var E = S.ed; if(!E) return; E.eyed = 0; E.eyeCv = null; eyeBtn(); }
function eyeToggle(){ var E = S.ed; if(!E || locked()) return; if(E.eyed){ eyeOff(); return; }
  E.eyed = 1; E.eyeCv = null; eyeBtn();
  toast(E.d.guide && E.d.guide.t === 'ref' && E.d.guide.on ? T({ c: '🧪 吸管:點畫布上的顏色,參考圖也吸得到原本的顏色', p: '🧪 吸管:點選取色(可吸參考圖原色)' }) : T({ c: '🧪 吸管:點畫布上你想要的顏色', p: '🧪 吸管:點選畫布取色' }));
  try{ renderComposite(false, null, function(cv){ if(S.ed === E && E.eyed) E.eyeCv = eyeWithRef(cv); }); }catch(x){ eyeOff(); } }
/* ★ v1.5.6(老師「吸色滴管要能吸參考圖的原本色彩,不是調淡的而是原色」)
   參考圖顯示時是調淡的(濃淡滑桿),也不會進作品合成圖 ⇒ 舊吸管點參考圖只會說「這裡沒有顏色」。
   改成:吸管用的那張圖,最底下先墊一張「100% 濃度」的參考圖(跟畫面上同樣的位置大小),再把作品疊上去。
   ⇒ 點到自己畫的地方 = 吸自己畫的顏色;點到只有參考圖的地方 = 吸參考圖的原色。參考圖隱藏時不墊;骨架人偶不算參考圖。
   只給吸管用,不會進作品、不影響存檔。圖片同網域,讀得到像素;萬一讀不到就照舊只吸作品。 */
function eyeWithRef(cv){
  var E = S.ed, g = E && E.d.guide, im = GIMG.im, c2, x, k2, w2, h2;
  if(!cv || !g || g.t !== 'ref' || !g.on || !g.src || GIMG.src !== g.src || !GIMG.ok || !im || !im.naturalWidth) return cv;
  try{
    c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; x = c2.getContext('2d');
    k2 = Math.min(c2.width * 0.9 / im.naturalWidth, c2.height * 0.9 / im.naturalHeight) * (g.zm > 0 ? g.zm : 1); w2 = im.naturalWidth * k2; h2 = im.naturalHeight * k2;   /* 跟 guideDraw 同樣的擺法 */
    x.drawImage(im, (c2.width - w2) / 2, (c2.height - h2) / 2, w2, h2);
    x.drawImage(cv, 0, 0);
    x.getImageData(0, 0, 1, 1);   /* 讀不到(跨網域)就丟例外 ⇒ 用原本那張 */
    return c2;
  }catch(e){ return cv; }
}
function eyePick(p, cx, cy){ var E = S.ed, cv = E && E.eyeCv, sc, x, y, dt, i, n = 0, r = 0, gg = 0, b = 0, hx, old;
  if(!cv){ toast('🧪 吸管準備中,再點一次'); return; }
  sc = scrK(); x = Math.round(p.x * sc); y = Math.round(p.y * sc);
  if(x < 0 || y < 0 || x >= cv.width || y >= cv.height){ toast('🧪 要點在畫布裡面喔'); return; }
  try{ dt = cv.getContext('2d').getImageData(Math.max(0, x - 1), Math.max(0, y - 1), 3, 3).data; }catch(e){ toast('🧪 這裡吸不到顏色'); return; }
  for(i = 0; i < dt.length; i += 4){ if(dt[i + 3] < 40) continue; r += dt[i]; gg += dt[i + 1]; b += dt[i + 2]; n++; }
  if(!n){ toast(T({ c: '🧪 這裡沒有顏色,點有畫東西的地方', p: '🧪 此處透明,請點選有顏色的位置' })); return; }
  function h2(v){ v = Math.round(v / n); return (v < 16 ? '0' : '') + v.toString(16); }
  hx = '#' + h2(r) + h2(gg) + h2(b); old = E.brush.c;
  colorSet(hx, false, true); eyeOff();   /* ★ sfx2 (2026-12-10)吸管吸色不出聲(原 sfx-sel) */
  try{ if(window.MGPK && window.MGPK.loupe) window.MGPK.loupe(cx, cy, hx, old); }catch(x2){}
  toast('🧪 吸到 ' + hx); }
function colorSet(hx, fromWheel, fin){
  var E = S.ed, c = $('dsg-cur'), x = $('dsg-curx'), it;
  E.brush.c = hx; if(E.brush.t === 'eraser' || E.brush.t === 'liquify' || E.brush.t === 'smudge'){ E.brush.t = E.lastBr || 'mround'; E.brush.er = false; } if(E.px.tool === 'er') E.px.tool = 'pen';   /* ★ v1.2.8 液化中選顏色 ⇒ 回到畫筆 */
  if(E.pm === 'vector'){ E.vec.fill = hx; if(fin && E.tab === 'paint') rcUse(hx); }   /* ★ v1.3.7 向量模式選好的顏色也記進最近用過 */
  if(c) c.style.background = hx; if(x) x.textContent = hx;
  if(!fromWheel && E.wheel) E.wheel.set(hx);
  if(fin !== false && E.tab === 'paint' && E.pm === 'vector' && E.sel >= 0 && (it = E.d.items[E.sel]) && it.t === 'shape' && !shapeOpen(it.sh) && it.fill !== hx){ beginOp(); it.fill = hx; endOp(true); layersPaint(); }   /* 向量繪圖:選到形狀時直接換填色 */
  if(fin !== false && E.tab === 'paint') libPaintSoon();
}
var lpT = 0; function libPaintSoon(){ clearTimeout(lpT); lpT = setTimeout(function(){ if(S.ed && S.screen === 'ed') libPaint(); }, 250); }

/* ── 像素點陣:畫在同一張畫筆層,但一律對齊格子;油漆桶以格子為單位填滿相連同色區 ── */
function pxCell(p){ var E = S.ed, c = E.d.W / E.px.n; return { c: c, ix: Math.floor(p.x / c), iy: Math.floor(p.y / c) }; }
function pxDot(p){ var E = S.ed, q = pxCell(p), x = apc().getContext('2d'), X = Math.round(q.ix * q.c), Y = Math.round(q.iy * q.c), Wd = Math.round((q.ix + 1) * q.c) - X, Hd = Math.round((q.iy + 1) * q.c) - Y;
  if(q.ix < 0 || q.iy < 0 || X >= E.d.W || Y >= E.d.H) return;
  var lk = lkOn();
  if(E.px.tool === 'er'){ if(!lk) x.clearRect(X, Y, Wd, Hd); } else { x.save(); if(lk) x.globalCompositeOperation = 'source-atop'; x.fillStyle = E.brush.c; x.fillRect(X, Y, Wd, Hd); x.restore(); } }   /* ★ v1.1.0 阿爾法鎖定 */
function pxFill(p){
  var E = S.ed, q = pxCell(p), cv = apc(), x = cv.getContext('2d'), n = E.px.n, rows = Math.ceil(E.d.H / q.c), dt = x.getImageData(0, 0, cv.width, cv.height).data, seen = {}, st = [[q.ix, q.iy]], key, cur, k0, cnt = 0;
  function col(ix, iy){ var px = Math.min(cv.width - 1, Math.floor((ix + 0.5) * q.c)), py = Math.min(cv.height - 1, Math.floor((iy + 0.5) * q.c)), o = (py * cv.width + px) * 4; return dt[o + 3] < 20 ? 'none' : dt[o] + ',' + dt[o + 1] + ',' + dt[o + 2]; }
  if(q.ix < 0 || q.iy < 0 || q.ix >= n || q.iy >= rows) return;
  k0 = col(q.ix, q.iy); x.fillStyle = E.brush.c; x.globalCompositeOperation = lkOn() ? 'source-atop' : 'source-over';
  while(st.length && cnt < 6000){ cur = st.pop(); key = cur[0] + '_' + cur[1];
    if(seen[key] || cur[0] < 0 || cur[1] < 0 || cur[0] >= n || cur[1] >= rows || col(cur[0], cur[1]) !== k0) continue;
    seen[key] = 1; cnt++;
    x.fillRect(Math.round(cur[0] * q.c), Math.round(cur[1] * q.c), Math.round((cur[0] + 1) * q.c) - Math.round(cur[0] * q.c), Math.round((cur[1] + 1) * q.c) - Math.round(cur[1] * q.c));
    st.push([cur[0] + 1, cur[1]], [cur[0] - 1, cur[1]], [cur[0], cur[1] + 1], [cur[0], cur[1] - 1]); }
  x.globalCompositeOperation = 'source-over';
}

/* ══ ★ v1.2.8(2026-11-25・老師「筆刷新增『液化』功能,同 procreate」)🫠 液化 ══
   在目前圖層上推動像素(不加新顏色):推移(跟著筆拖)、順時針/逆時針扭轉、收縮(往中心吸)、膨脹(往外推)、還原(往按下前的樣子回去)。
   做法:每一點(dab)只處理筆刷圓內的方框;先複製這一塊當來源,每個像素依模式算「從哪裡拿顏色」,用預乘透明度的雙線性取樣(邊緣不會發黑)。
   扭轉/收縮/膨脹/還原 按住不動也會持續作用(每 40ms 一點);推移只在移動時作用,長距離拆成 R/4 一步。強度越大變形越快。 */
var LIQ_MODES = [['push', '👉', '推移'], ['cw', '↻', '順時針扭轉'], ['ccw', '↺', '逆時針扭轉'], ['pinch', '🤏', '收縮'], ['bulge', '🎈', '膨脹'], ['rec', '↩', '還原']];
function liqDab(img, cx, cy, R, mode, dx, dy, k, orig){
  var W = img.width, H = img.height, d = img.data, x0 = Math.max(0, Math.floor(cx - R)), y0 = Math.max(0, Math.floor(cy - R)), x1 = Math.min(W - 1, Math.ceil(cx + R)), y1 = Math.min(H - 1, Math.ceil(cy + R));
  if(x1 < x0 || y1 < y0) return null;
  var bw = x1 - x0 + 1, bh = y1 - y0 + 1, src = new Uint8ClampedArray(bw * bh * 4), x, y, i, o, rx, ry, r2 = R * R, rr, f, sx, sy, ang, ca, sa, ix, iy, fx, fy, w00, w10, w01, w11, j00, j10, j01, j11, a, s0, s1, s2;
  for(y = 0; y < bh; y++){ o = ((y0 + y) * W + x0) * 4; src.set(d.subarray(o, o + bw * 4), y * bw * 4); }
  function S(px, py, c){ px -= x0; py -= y0; if(px < 0) px = 0; if(py < 0) py = 0; if(px > bw - 1) px = bw - 1; if(py > bh - 1) py = bh - 1; return src[(py * bw + px) * 4 + c]; }
  for(y = y0; y <= y1; y++){ for(x = x0; x <= x1; x++){
    rx = x + 0.5 - cx; ry = y + 0.5 - cy; rr = rx * rx + ry * ry; if(rr >= r2) continue;
    f = 1 - rr / r2; f = f * f * k;   /* 中心最強、邊緣 0 */
    i = (y * W + x) * 4;
    if(mode === 'rec'){ if(!orig) continue; for(a = 0; a < 4; a++) d[i + a] = Math.round(d[i + a] + (orig[i + a] - d[i + a]) * Math.min(1, f * 1.6)); continue; }
    if(mode === 'push'){ sx = x + 0.5 - dx * f; sy = y + 0.5 - dy * f; }
    else if(mode === 'cw' || mode === 'ccw'){ ang = (mode === 'cw' ? -1 : 1) * f * 0.35; ca = Math.cos(ang); sa = Math.sin(ang); sx = cx + rx * ca - ry * sa; sy = cy + rx * sa + ry * ca; }
    else if(mode === 'pinch'){ sx = cx + rx * (1 + f * 0.25); sy = cy + ry * (1 + f * 0.25); }
    else { sx = cx + rx * (1 - f * 0.2); sy = cy + ry * (1 - f * 0.2); }
    sx -= 0.5; sy -= 0.5; ix = Math.floor(sx); iy = Math.floor(sy); fx = sx - ix; fy = sy - iy;
    w00 = (1 - fx) * (1 - fy); w10 = fx * (1 - fy); w01 = (1 - fx) * fy; w11 = fx * fy;
    j00 = S(ix, iy, 3) * w00; j10 = S(ix + 1, iy, 3) * w10; j01 = S(ix, iy + 1, 3) * w01; j11 = S(ix + 1, iy + 1, 3) * w11; a = j00 + j10 + j01 + j11;
    if(a < 0.5){ d[i] = d[i + 1] = d[i + 2] = d[i + 3] = 0; continue; }
    s0 = S(ix, iy, 0) * j00 + S(ix + 1, iy, 0) * j10 + S(ix, iy + 1, 0) * j01 + S(ix + 1, iy + 1, 0) * j11;
    s1 = S(ix, iy, 1) * j00 + S(ix + 1, iy, 1) * j10 + S(ix, iy + 1, 1) * j01 + S(ix + 1, iy + 1, 1) * j11;
    s2 = S(ix, iy, 2) * j00 + S(ix + 1, iy, 2) * j10 + S(ix, iy + 1, 2) * j01 + S(ix + 1, iy + 1, 2) * j11;
    d[i] = Math.round(s0 / a); d[i + 1] = Math.round(s1 / a); d[i + 2] = Math.round(s2 / a); d[i + 3] = Math.round(a); } }
  return { x: x0, y: y0, w: bw, h: bh };
}

/* ══ ★ v1.3.2(2026-12-02・老師「液化功能再細緻,現在的調整都很容易看到線條擴散太多變得太模糊,降低這個模糊變成保持較高清晰度的扭曲。
   設定可以提高液化的擴散度」)🫠 液化 2.0:位移場 + 單次高品質取樣(上面的 liqDab 是 v1.2.8 舊做法,已不再呼叫)══
   舊做法每一點都從「目前畫面」重新雙線性取樣,一筆推下來同一塊像素被取樣幾十次 ⇒ 線條越推越糊、越擴散。
   新做法(Procreate/Photoshop 同原理):每個圖層記一張位移場 base.fx/fy(每個像素「要去原圖哪裡拿顏色」),
   每一點只修改位移場;畫面永遠從液化前的原圖 base.d 取樣「一次」(Catmull-Rom 雙三次、預乘透明度、邊緣不發黑)⇒ 推很多次也一樣清楚。
   同一個圖層連續液化會一直接著同一張位移場(還原 = 把位移慢慢歸零,真正回到原樣);圖層被畫筆等改過才重新記原圖。
   🌫 擴散 sp(0~1):筆刷影響曲線 (1−d²/R²)^(3−2sp) — 0 最集中(只動中間、外圍幾乎不動),1 最寬最柔;sp ≥ 0.8 改用雙線性取樣(較柔,接近舊手感)。 */
var _liqLutC = { key: '', a: null };
function liqLut(pw, k){ var key = pw.toFixed(3) + '|' + k.toFixed(3), a, i; if(_liqLutC.key === key) return _liqLutC.a;
  a = new Float32Array(1024); for(i = 0; i < 1024; i++) a[i] = Math.pow(i / 1023, pw) * k; _liqLutC.key = key; _liqLutC.a = a; return a; }
/* 原圖 16×16 一格的「全透明格」表:取樣點附近全是透明格 ⇒ 直接透明,不必算 16 個點(手繪圖大多是空白,快很多) */
function liqEmpty(b){ if(b.et) return b.et; var W = b.w, H = b.h, tw = Math.ceil(W / 16), th = Math.ceil(H / 16), et = new Uint8Array(tw * th), d = b.d, x, y, t;
  for(t = 0; t < et.length; t++) et[t] = 1;
  for(y = 0; y < H; y++){ for(x = 0; x < W; x++){ if(d[(y * W + x) * 4 + 3]){ et[(y >> 4) * tw + (x >> 4)] = 0; x = ((x >> 4) + 1) * 16 - 1; } } }
  b.etw = tw; b.eth = th; b.et = et; return et; }
function liqUnion(a, b){ if(!a) return b; if(!b) return a; var x0 = Math.min(a.x, b.x), y0 = Math.min(a.y, b.y), x1 = Math.max(a.x + a.w, b.x + b.w), y1 = Math.max(a.y + a.h, b.y + b.h); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; }
function liqField(b, cx, cy, R, mode, dx, dy, k, sp){
  var W = b.w, H = b.h, FX = b.fx, FY = b.fy, x0 = Math.max(0, Math.floor(cx - R)), y0 = Math.max(0, Math.floor(cy - R)), x1 = Math.min(W - 1, Math.ceil(cx + R)), y1 = Math.min(H - 1, Math.ceil(cy + R));
  if(x1 < x0 || y1 < y0) return null;
  var M = (mode === 'push' ? Math.ceil(Math.sqrt(dx * dx + dy * dy)) : Math.ceil(R * 0.3)) + 2,
    ex0 = Math.max(0, x0 - M), ey0 = Math.max(0, y0 - M), ex1 = Math.min(W - 1, x1 + M), ey1 = Math.min(H - 1, y1 + M), ew = ex1 - ex0 + 1, eh = ey1 - ey0 + 1,
    tx = new Float32Array(ew * eh), ty = new Float32Array(ew * eh), x, y, o, i, rx, ry, rr, r2 = R * R, f, a, qx, qy, ang, ca, sa, pw = 3 - 2 * sp, ix, iy, fx, fy, j, w00, w10, w01, w11, pcx, pcy;
  for(y = 0; y < eh; y++){ o = (ey0 + y) * W + ex0; tx.set(FX.subarray(o, o + ew), y * ew); ty.set(FY.subarray(o, o + ew), y * ew); }
  var MK = b.mk || (b.mk = new Uint8Array(W * H)), lut = liqLut(pw, k);   /* MK = 這次位移有變的像素(liqRender 只重畫這些);lut = 筆刷影響曲線查表 */
  for(y = y0; y <= y1; y++){ for(x = x0; x <= x1; x++){
    pcx = x + 0.5; pcy = y + 0.5; rx = pcx - cx; ry = pcy - cy; rr = rx * rx + ry * ry; if(rr >= r2) continue;
    f = lut[Math.round((1 - rr / r2) * 1023)]; if(f < 0.0005) continue;
    i = y * W + x; MK[i] = 1;
    if(mode === 'rec'){ a = 1 - Math.min(1, f * 1.6); FX[i] *= a; FY[i] *= a; continue; }
    if(mode === 'push'){ a = Math.min(1, f * 1.25); qx = pcx - dx * a; qy = pcy - dy * a; }
    else if(mode === 'cw' || mode === 'ccw'){ ang = (mode === 'cw' ? -1 : 1) * f * 0.35; ca = Math.cos(ang); sa = Math.sin(ang); qx = cx + rx * ca - ry * sa; qy = cy + rx * sa + ry * ca; }
    else if(mode === 'pinch'){ qx = cx + rx * (1 + f * 0.25); qy = cy + ry * (1 + f * 0.25); }
    else { qx = cx + rx * (1 - f * 0.2); qy = cy + ry * (1 - f * 0.2); }
    /* 新位移 = (q − p) + 舊位移場在 q 的值(雙線性內插位移場本身:位移場很平滑,不會讓圖變糊) */
    fx = qx - 0.5 - ex0; fy = qy - 0.5 - ey0; if(fx < 0) fx = 0; if(fy < 0) fy = 0; if(fx > ew - 1) fx = ew - 1; if(fy > eh - 1) fy = eh - 1;
    ix = Math.floor(fx); iy = Math.floor(fy); if(ix > ew - 2) ix = Math.max(0, ew - 2); if(iy > eh - 2) iy = Math.max(0, eh - 2); fx -= ix; fy -= iy;
    w00 = (1 - fx) * (1 - fy); w10 = fx * (1 - fy); w01 = (1 - fx) * fy; w11 = fx * fy; j = iy * ew + ix;
    FX[i] = qx - pcx + (ew > 1 && eh > 1 ? tx[j] * w00 + tx[j + 1] * w10 + tx[j + ew] * w01 + tx[j + ew + 1] * w11 : tx[j]);
    FY[i] = qy - pcy + (ew > 1 && eh > 1 ? ty[j] * w00 + ty[j + 1] * w10 + ty[j + ew] * w01 + ty[j + ew + 1] * w11 : ty[j]); } }
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
/* 依位移場把 bb 這一塊從原圖 b.d 重新取樣到 img(預乘透明度;位移 ≈ 0 的像素直接照抄原圖,完全不變) */
function liqRender(img, b, bb, sp){
  var W = b.w, H = b.h, S0 = b.d, D = img.data, FX = b.fx, FY = b.fy, soft = sp >= 0.8, x, y, i, p, dx, dy, sx, sy, ix, iy, tx, ty, wx = [0, 0, 0, 0], wy = [0, 0, 0, 0], m, n, px, py, q, w, A, R0, G0, B0, al, t2, t3;
  var MK = b.mk, ET = liqEmpty(b), tw = b.etw, th = b.eth, ta, tb, tc, td, xe = bb.x + bb.w, ye = bb.y + bb.h;
  if(bb.x < 0 || bb.y < 0 || xe > W || ye > H) return;
  for(y = bb.y; y < ye; y++){ for(x = bb.x; x < xe; x++){
    i = y * W + x; if(MK && !MK[i]) continue; if(MK) MK[i] = 0;   /* 位移沒變的像素畫面也不會變 */
    p = i * 4; dx = FX[i]; dy = FY[i];
    if(dx > -0.002 && dx < 0.002 && dy > -0.002 && dy < 0.002){ D[p] = S0[p]; D[p + 1] = S0[p + 1]; D[p + 2] = S0[p + 2]; D[p + 3] = S0[p + 3]; continue; }
    sx = x + dx; sy = y + dy; ix = Math.floor(sx); iy = Math.floor(sy); tx = sx - ix; ty = sy - iy; A = R0 = G0 = B0 = 0;
    ta = (ix - 1) >> 4; tb = (ix + 2) >> 4; tc = (iy - 1) >> 4; td = (iy + 2) >> 4;   /* 取樣用到的 4×4 點落在哪幾格(最多 2×2 格) */
    if((ta < 0 || ta >= tw || tc < 0 || tc >= th || ET[tc * tw + ta]) && (tb < 0 || tb >= tw || tc < 0 || tc >= th || ET[tc * tw + tb]) &&
       (ta < 0 || ta >= tw || td < 0 || td >= th || ET[td * tw + ta]) && (tb < 0 || tb >= tw || td < 0 || td >= th || ET[td * tw + tb])){ D[p] = D[p + 1] = D[p + 2] = D[p + 3] = 0; continue; }
    if(soft){
      for(n = 0; n < 2; n++){ py = iy + n; if(py < 0 || py >= H) continue; for(m = 0; m < 2; m++){ px = ix + m; if(px < 0 || px >= W) continue;
        w = (m ? tx : 1 - tx) * (n ? ty : 1 - ty); q = (py * W + px) * 4; al = S0[q + 3] * w; A += al; R0 += S0[q] * al; G0 += S0[q + 1] * al; B0 += S0[q + 2] * al; } }
    } else {
      t2 = tx * tx; t3 = t2 * tx; wx[0] = (-t3 + 2 * t2 - tx) / 2; wx[1] = (3 * t3 - 5 * t2 + 2) / 2; wx[2] = (-3 * t3 + 4 * t2 + tx) / 2; wx[3] = (t3 - t2) / 2;
      t2 = ty * ty; t3 = t2 * ty; wy[0] = (-t3 + 2 * t2 - ty) / 2; wy[1] = (3 * t3 - 5 * t2 + 2) / 2; wy[2] = (-3 * t3 + 4 * t2 + ty) / 2; wy[3] = (t3 - t2) / 2;
      for(n = 0; n < 4; n++){ py = iy - 1 + n; if(py < 0 || py >= H) continue; for(m = 0; m < 4; m++){ px = ix - 1 + m; if(px < 0 || px >= W) continue;
        w = wx[m] * wy[n]; q = (py * W + px) * 4; al = S0[q + 3] * w; A += al; R0 += S0[q] * al; G0 += S0[q + 1] * al; B0 += S0[q + 2] * al; } }
    }
    if(A < 0.5){ D[p] = D[p + 1] = D[p + 2] = D[p + 3] = 0; continue; }
    /* 顏色 = 預乘和 ÷ 透明度和(先算顏色,再把雙三次可能稍微超出的透明度夾回 0~255;Uint8Clamped 會自動夾顏色) */
    D[p] = Math.round(R0 / A); D[p + 1] = Math.round(G0 / A); D[p + 2] = Math.round(B0 / A); D[p + 3] = A > 255 ? 255 : Math.round(A); } }
}

/* ══ 合成整張圖(匯出/縮圖/品質檢查/審核共用) ══ */
function renderComposite(flat, maxSide, cb, E0){   /* ★ v1.1.3 E0 = 不開編輯器也能合成(「我的作品」下載 PNG 用 recEd 做出來的暫時作品) */
  var E = E0 || S.ed, d = E.d, W = d.W, H = d.H, sc = maxSide ? Math.min(1, maxSide / Math.max(W, H)) : 1, cv = document.createElement('canvas'), x, list = [], i, it, n = 0;
  cv.width = Math.round(W * sc); cv.height = Math.round(H * sc); x = cv.getContext('2d');
  var LY0 = E0 ? (d.layers || []) : lyList(), late = flat && lyFancy(LY0), tmp = null;   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)有混合模式/剪切遮罩 ⇒ 圖層先在透明底上合成(跟畫面一樣只跟圖層混),白底最後才墊 */
  if(flat && !late){ x.fillStyle = '#ffffff'; x.fillRect(0, 0, cv.width, cv.height); }
  var sl = slotList(d);
  for(i = 0; i < sl.length; i++) list.push({ slot: 1, src: 'av:' + sl[i][0], tint: sl[i][1] });
  for(i = 0; i < d.items.length; i++){ it = JSON.parse(JSON.stringify(d.items[i])); delete it.im; list.push(it); }   /* 複本:圖片物件不可以寫回作品資料(會被存檔、算進指紋) */
  function draw(){
    var j, o, c, li, LY = E0 ? (d.layers || []) : lyList();
    x.setTransform(sc, 0, 0, sc, 0, 0);
    /* ★ v1.1.0 照圖層順序合成:一般圖層(畫筆)與物件層(人物部件/素材/文字/形狀);隱藏的圖層不進作品 */
    for(li = 0; li < LY.length; li++){ if(!LY[li].vis) continue;
      if(LY[li].k === 'p'){ tmp = lyComp(x, LY, li, E0 ? function(id){ return E0.plc[id]; } : plCv, W, H, tmp); continue; }   /* ★ v1.631.0(2026-12-10・老師「設計師和自由創作功能雙向同步」)混合模式、剪切遮罩 */
    var oa = LY[li].a == null ? 1 : LY[li].a; x.globalAlpha = oa;   /* 物件層透明度 */
    for(j = 0; j < list.length; j++){ o = list[j]; x.globalAlpha = oa;
      if(o.slot){ if(o.im){ c = o.tint ? tintCv(o.im, o.tint[0], o.tint[1]) : o.im; x.drawImage(c, 0, 0, W, H); } continue; }
      x.save(); x.globalAlpha = (o.a == null ? 1 : o.a) * oa; x.translate(o.x, o.y); x.rotate((o.r || 0) * Math.PI / 180); x.scale((o.s || 1) * (o.fx || 1), o.s || 1);
      if(o.t === 'img' && o.im){ c = (o.h || (o.b != null && o.b !== 1)) ? tintCv(o.im, o.h, o.b) : o.im; x.drawImage(c, -c.width / 2, -c.height / 2); }
      else if(o.t === 'text') drawText(x, o);
      else if(o.t === 'shape' && window.Path2D){ x.translate(-o.w / 2, -o.h / 2); c = new Path2D(shapePath(o.sh, o.w, o.h, o.pts));
        if(!shapeOpen(o.sh) && o.fill && o.fill !== 'none'){ x.fillStyle = o.fill; x.fill(c); }
        if(o.sw && o.st && o.st !== 'none'){ x.lineWidth = o.sw; x.strokeStyle = o.st; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(c); } }
      x.restore(); }
    x.globalAlpha = 1; }
    x.setTransform(1, 0, 0, 1, 0, 0);
    if(late){ x.globalAlpha = 1; x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#ffffff'; x.fillRect(0, 0, cv.width, cv.height); x.globalCompositeOperation = 'source-over'; }
    if(tmp) tmp.width = tmp.height = 0;
    cb(cv);
  }
  /* 先數完再載:已快取的圖會「同步」回呼,邊數邊載會在還沒數完時就提早畫(舊平板/第二次打開作品時會出錯) */
  for(i = 0; i < list.length; i++){ if(list[i].src) n++; }
  n++;
  for(i = 0; i < list.length; i++){ it = list[i]; if(it.src){ (function(o){ imgGet(o.src, function(im){ o.im = im; n--; if(n === 0) draw(); }); })(it); } }
  n--; if(n === 0) draw();
}
function textBox(x, o){ var k = tkDef(o.tk), f = fontDef(o.font), fs = o.fs || 54, tw; x.font = f.w + ' ' + fs + 'px ' + f.css; tw = x.measureText(o.txt).width; return { k: k, fs: fs, w: tw + fs * k.pad * 2.8, h: fs * (1 + 2 * k.pad) }; }
function drawText(x, o){
  var b = textBox(x, o), k = b.k, w = b.w, h = b.h, r = k.r * h, lw;
  if(k.bg){ lw = Math.max(3, Math.round(b.fs * 0.08)); x.beginPath(); x.moveTo(-w / 2 + r, -h / 2); x.lineTo(w / 2 - r, -h / 2); x.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); x.lineTo(w / 2, h / 2 - r); x.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); x.lineTo(-w / 2 + r, h / 2); x.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); x.lineTo(-w / 2, -h / 2 + r); x.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); x.closePath();
    x.fillStyle = k.bg; x.fill(); x.lineWidth = lw; x.strokeStyle = k.bd; x.stroke(); }
  x.textAlign = 'center'; x.textBaseline = 'middle';
  if(k.st){ x.lineWidth = Math.max(2, Math.round(b.fs * 0.12)); x.strokeStyle = k.st; x.lineJoin = 'round'; x.strokeText(o.txt, 0, 0); }
  x.fillStyle = k.fg; x.fillText(o.txt, 0, 0);
}

/* ══ 基本品質門檻(老師:達標才能繳交,告訴學生哪裡不足) ══ */
function qualityStats(cv){
  var x = cv.getContext('2d'), w = cv.width, h = cv.height, d = x.getImageData(0, 0, w, h).data, i, px, minX = w, minY = h, maxX = -1, maxY = -1, n = 0, bins = {}, r, g, b, mx, mn, s, v, hh, k, cnt = 0, kk;
  for(i = 0; i < d.length; i += 4){ if(d[i + 3] < 40) continue; px = (i / 4) | 0; var X = px % w, Y = (px / w) | 0;
    if(X < minX) minX = X; if(X > maxX) maxX = X; if(Y < minY) minY = Y; if(Y > maxY) maxY = Y; n++;
    r = d[i] / 255; g = d[i + 1] / 255; b = d[i + 2] / 255; mx = Math.max(r, g, b); mn = Math.min(r, g, b); v = mx; s = mx ? (mx - mn) / mx : 0;
    if(s < 0.18 || v < 0.15) k = 'g' + Math.min(4, (v * 5) | 0);
    else { if(mx === r) hh = ((g - b) / (mx - mn) + 6) % 6; else if(mx === g) hh = (b - r) / (mx - mn) + 2; else hh = (r - g) / (mx - mn) + 4; k = 'c' + (((hh * 2) | 0) % 12); }
    bins[k] = (bins[k] | 0) + 1; }
  for(kk in bins){ if(bins.hasOwnProperty(kk) && bins[kk] >= n * 0.01) cnt++; }
  return { bbox: maxX < 0 ? 0 : ((maxX - minX + 1) * (maxY - minY + 1)) / (w * h), fill: n / (w * h), colors: cnt };
}
function qualityCheck(cb){
  var E = S.ed, q = qOf(E.r.kind);
  renderComposite(false, 360, function(cv){
    var st = qualityStats(cv), a = [], d = E.d;
    a.push({ ok: (d.ops | 0) >= q.ops, ic: '✋', n: '操作次數', have: (d.ops | 0) + ' 次', need: q.ops + ' 次以上', tip: '只有「增加」和「變色」的動作才算:放素材、放文字、畫形狀、用畫筆或像素筆加細節(每一筆都算,但在同一條線或同一塊上用一樣的筆刷或顏色重複塗只算一步)、複製一份、選人物部件、換顏色;而且改完要跟原本不一樣(選回同一個顏色、換回原本的樣子不算)。拖曳、縮放、旋轉、往前往後不算;按 ↶ 復原會把那一步算過的次數扣回來' });
    a.push({ ok: st.bbox >= q.bbox, ic: '📐', n: '圖案範圍', have: Math.round(st.bbox * 100) + '%', need: Math.round(q.bbox * 100) + '% 以上', tip: d.kind === 'skin' ? '只有人物太窄了:讓角色拿武器、帶寵物站旁邊,或加上特效,讓作品撐滿畫面' : '把裝飾放大、多擺幾樣東西,讓作品撐滿畫面' });
    a.push({ ok: st.fill >= q.fill, ic: '🖍', n: '上色比例', have: Math.round(st.fill * 100) + '%', need: Math.round(q.fill * 100) + '% 以上', tip: '空白太多了:把東西放大一點,或用畫筆把空的地方補上圖案' });
    a.push({ ok: st.colors >= q.colors, ic: '🌈', n: '顏色數量', have: st.colors + ' 種', need: q.colors + ' 種以上', tip: '顏色太少了:換不同顏色的衣服、用 🎨 顏色滑桿改色,或用畫筆加顏色' });
    /* ★ v1.3.3(2026-12-02 09:46・老師「繳交的髮型要求刪除」)— 皮膚繳交不再檢查「有頭髮」(原 💇 有頭髮 項目移除);其餘四項標準不變 */
    cb(a, st);
  });
}
function qualityMini(){ var E = S.ed, q = qOf(E.r.kind); return '<div class="dsg-tip" style="line-height:1.6;opacity:1">✋ 操作 ' + (E.d.ops | 0) + '/' + q.ops + ' 次<br>📐 圖案範圍 ' + Math.round(q.bbox * 100) + '% 以上<br>🖍 上色 ' + Math.round(q.fill * 100) + '% 以上<br>🌈 顏色 ' + q.colors + ' 種以上</div><button class="dsg-b ghost" data-qk="1" style="margin-top:1vmin;font-size:1.8vmin" onclick="window.DSGW.qShow()">🔍 檢查我的作品</button>'; }
function qShow(cb){
  qualityCheck(function(a){
    var h = '<h3>📏 繳交標準檢查</h3>', i, ok = true;
    for(i = 0; i < a.length; i++){ if(!a[i].ok) ok = false; h += '<div class="qk"><span class="ic">' + (a[i].ok ? '✅' : '❌') + '</span><div><b>' + a[i].ic + ' ' + esc(a[i].n) + '</b>:現在 ' + esc(a[i].have) + '(要 ' + esc(a[i].need) + ')' + (a[i].ok ? '' : '<small>💡 ' + esc(a[i].tip) + '</small>') + '</div></div>'; }
    h += '<p>' + (ok ? '🎉 全部達標,可以繳交了!' : '還有 ❌ 的項目沒達到,改好才能繳交喔。') + '</p>';
    if(cb) cb(ok, h); else modal(h);
  });
}

/* ══ 繳交流程 ══
   ①登入/鎖定/本月額度 ②基本標準 ③規範提醒卡 ④作品名與筆名 ⑤「繳交後就不能改」確認 ⑥智慧審核 ⑦上傳+鎖定 */
function submitStart(){
  var E = S.ed, r = E.r, f = fb();
  if(locked()){ modal(r.lock === 'live' ? '<p>✅ 這件作品老師已經通過了!</p>' : '<p>🔒 已經繳交,等老師審核中。老師退件後才能修改。</p>'); return; }
  if(S.guest){ modal('<p>要登入帳號才能繳交作品喔!</p>', [{ t: '取消', cls: 'ghost' }, { t: '🔑 登入', cb: function(){ saveLocal(false); if(B.login) B.login(); } }]); return; }
  if(!ownerOk()){ toast('帳號已經換人了,請重新進入'); return; }
  if(!f || !f.db){ toast('連不上雲端,請檢查網路'); return; }
  if(E.float) flCommit();   /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)剪下的圖還浮在畫布上 ⇒ 先放回圖層再投稿,圖才不會缺一塊 */
  saveLocal(true); busy(true, '確認本月繳交狀態…');
  srvSync(function(){
    /* ★ v1.1.0(老師 18:46「每月繳交上限改成分開:角色立繪(皮膚)1 件、荒島裝飾 1 件」)— 文件 designSubmit/{月}_{uid}_{skin|deco};
       舊格式 {月}_{uid}(v1.1.0 以前繳的)同一種類也算這個月已繳 */
    var ym = ymOf(), resub = !!(r.sub && r.back), id = resub ? r.sub.id : subIdOf(ym, r.kind), legacy = resub ? null : f.db.collection('designSubmit').doc(ym + '_' + S.uid).get().then(function(d){ return d; }, function(){ return null; });
    Promise.all([f.db.collection('designSubmit').doc(id).get(), legacy]).then(function(rs){
      busy(false);
      var d = rs[0], x = d && d.exists ? d.data() : null, lg = rs[1] && rs[1].exists ? rs[1].data() : null;
      if(!x && lg && (lg.kind || 'skin') === r.kind) x = lg;
      /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)這份投稿就是這件作品(上次雲端登記成功但回應遺失/App 被關)⇒ 補上投稿編號與鎖定,不再說「已經繳交過」;
         老師已退件 ⇒ 補好後照「退件後再投」繼續 */
      if(x && !resub && x.did === r.id){ subAdopt(r, (d && d.exists) ? id : (ym + '_' + S.uid), x); dirty(); saveLocal(false); backupNow(false);
        if(x.st !== 'back'){ modal('<p>☁ 這件作品其實<b>已經投稿成功</b>了(' + subChip(x.st) + '),剛剛把平板上的紀錄補好了,作品現在鎖住。</p>', [{ t: '回工作室', cb: hub }]); return; }
        resub = true; id = r.sub.id; }
      if(x && !(resub && x.did === r.id && x.st === 'back')){ modal('<p>這個月的' + D.KINDS[r.kind].e + ' ' + esc(D.KINDS[r.kind].n) + '已經繳交過「' + esc(x.title || '') + '」了(' + subChip(x.st) + ')。</p><p>每人每月 🦸 角色皮膚 1 件、🏝 荒島裝飾 1 件,下個月 1 日早上 8:00 就可以再繳交。</p>'); return; }
      E.subId = id; E.resub = resub;
      qShow(function(ok, h){ if(!ok){ modal(h); return; } rulesCard(function(){ titleForm(); }); });
    })['catch'](function(){ busy(false); modal('<p>讀不到繳交狀態,請老師確認規則已發布,或稍後再試。</p>'); });
  });
}
function titleForm(){
  var E = S.ed, r = E.r, h = '<h3>📝 作品資料</h3>', i, A = D.TITLE_A, Bs = D.TITLE_B[r.kind], pen = lsGet('dsg_pen_' + S.uid) || '', pnR = ''; try{ pnR = (!S.guest && window.mgPenName && window.mgPenName(user())) || ''; }catch(eP){} if(pnR) pen = pnR;   /* ★ v1.626.0(老師「筆名改成姓名保護(陳o宏)」)有姓名就固定用遮好的名字 */
  /* ★ v1.0.4 作品名改成可以自己打字(預設帶入回工作室時取的名字);下拉選字只是幫忙想名字;繳交前檢查不可和已上架商品同名 */
  h += '<label>作品名(自己打字取名,最多 ' + TITLE_MAX + ' 個字,不能和已上架的作品同名)</label><input type="text" id="dsg-tt" maxlength="' + TITLE_MAX + '" value="' + esc(r.title || '') + '" placeholder="例如:火焰魔法少年"><div id="dsg-ttm" style="color:#c0392b;min-height:2.6vmin"></div>';
  /* ★ v1.2.7 老師「繳交作品改成打字命名」:拿掉詞組下拉選單(A/Bs 保留不用) */
  h += '<label style="display:block;margin-top:1.4vmin">' + (pnR ? '作者名字(上架時顯示,姓名中間的字遮起來;老師看得到全名)' : '筆名(2~8 個字,上架時顯示;老師看得到你的真名)') + '</label><input type="text" id="dsg-pen" maxlength="8" value="' + esc(pen) + '"' + (pnR ? ' readonly style="opacity:.75"' : '') + '><div id="dsg-penm" style="color:#c0392b;min-height:2.6vmin"></div>';
  /* ★ v1.2.5 作品說明(20~100 字) */
  h += '<label style="display:block;margin-top:1.4vmin">📝 作品說明(' + DESC_MIN + '~' + DESC_MAX + ' 個字:介紹你的設計、想法、用了什麼顏色或特色)</label>'
    + '<textarea id="dsg-desc" rows="3" maxlength="' + (DESC_MAX + 20) + '" placeholder="例如:這是一位喜歡大海的勇者,藍色披風像海浪,腰上的貝殼是他在荒島撿到的護身符。" style="width:100%;box-sizing:border-box;font:inherit;font-size:clamp(13px,2.1vmin,22px);line-height:1.5;padding:.8vmin 1vmin;border:2px solid #d9cdf5;border-radius:1.2vmin;resize:vertical">' + esc(r.desc || '') + '</textarea>'
    + '<div style="display:flex;justify-content:space-between;gap:1vmin"><span id="dsg-descm" style="color:#c0392b;min-height:2.6vmin"></span><span id="dsg-descn" style="font-size:1.9vmin;opacity:.75;white-space:nowrap"></span></div>';
  h += wishHtml(r);   /* ★ v1.1.4 希望獲得的獎勵 */
  modal(h, [{ t: '取消', cls: 'ghost' }, { t: '下一步 ▶', keep: true, cb: function(m){
    if(m._chk) return;
    var p = String($('dsg-pen').value || '').trim(), tc = titleCheck($('dsg-tt').value), wv = wishRead(), ds = String($('dsg-desc').value || '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, ''), dn = descLen(ds);
    $('dsg-ttm').textContent = ''; $('dsg-penm').textContent = ''; $('dsg-wm').textContent = ''; $('dsg-descm').textContent = '';
    if(tc.e){ $('dsg-ttm').textContent = tc.e; return; }
    if(p.length < 2){ $('dsg-penm').textContent = '筆名要 2~8 個字'; return; }
    if(!pnR && wordHits(p).length){ $('dsg-penm').textContent = '筆名有不適合的字詞(也不能用同學的名字),請換一個'; return; }
    if(dn < DESC_MIN){ $('dsg-descm').textContent = '作品說明至少要 ' + DESC_MIN + ' 個字(現在 ' + dn + ' 個字),再多介紹一點你的設計吧!'; $('dsg-desc').focus(); return; }
    if(dn > DESC_MAX){ $('dsg-descm').textContent = '作品說明最多 ' + DESC_MAX + ' 個字(現在 ' + dn + ' 個字),請精簡一點'; $('dsg-desc').focus(); return; }
    if(wordHits(ds).length){ $('dsg-descm').textContent = '作品說明有不適合的字詞(也不能寫同學的名字),請修改'; $('dsg-desc').focus(); return; }
    r.desc = ds;
    if(wv.e){ $('dsg-wm').textContent = wv.e; return; }
    m._chk = 1;
    shopTitleTaken(tc.v, function(tk){
      m._chk = 0; if(!$('dsg-tt')) return;
      if(tk){ var mm = $('dsg-ttm'); if(mm) mm.textContent = '已經有上架的作品叫「' + tk + '」了,作品名稱不能重複,請換一個名字'; return; }
      r.title = tc.v; r.pen = p; r.wish = wv.a; r.wishTxt = wv.t; lsSet('dsg_pen_' + S.uid, p); modalClose();
      confirmBox('<b>甄選投稿「' + esc(r.title) + '」?</b><br>🏆 <b>投稿讓老師通過審核後,就可以成為小英雄遊戲中的商品</b>,讓所有玩家都能購買、套用,你還能獲得<b>設計師的虛擬幣額外收入</b>!<br>投稿後作品就<b>鎖住不能修改</b>了;要等老師審核,老師退件(會附上修改建議)才能再改。', function(ok){ if(ok) moderate(); }, '📤 甄選投稿');
    }, null, true);
  } }], { onOpen: function(m){ var bu = $('dsg-tuse'); if(bu) bu.onclick = function(){ var ip = $('dsg-tt'); if(ip) ip.value = ($('dsg-ta').value + $('dsg-tb').value).slice(0, TITLE_MAX); }; wishBind();
    var dt = $('dsg-desc'), dc = $('dsg-descn');   /* ★ v1.2.5 作品說明即時字數 */
    function dcnt(){ if(!dt || !dc) return; var n = descLen(String(dt.value || '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '')); dc.textContent = n + ' / ' + DESC_MAX + ' 字'; dc.style.color = (n < DESC_MIN || n > DESC_MAX) ? '#c0392b' : '#2e8b57'; var em = $('dsg-descm'); if(em && n >= DESC_MIN && n <= DESC_MAX) em.textContent = ''; }
    if(dt){ dt.oninput = dcnt; dcnt(); } } });
}
/* ★ v1.1.4(2026-11-18・老師)希望獲得的獎勵:最多 D.WISH_MAX 種;勾「其他」要自己寫(查不雅字);重交時帶入上次勾的 */
function wishHtml(r){
  var W = D.WISH || [], a = (r && r.wish instanceof Array) ? r.wish : [], h = '', i, w, tip = D.WISH_TIP ? (S.style === 'p' ? D.WISH_TIP.p : D.WISH_TIP.c) : '';
  h += '<label style="display:block;margin-top:1.4vmin">🎁 希望獲得的獎勵(最多勾 ' + (D.WISH_MAX || 3) + ' 種)</label><div style="font-size:1.9vmin;opacity:.75;margin-bottom:.6vmin">' + esc(tip) + '</div>';
  h += '<div id="dsg-wish" style="display:flex;flex-wrap:wrap;gap:.8vmin">';
  for(i = 0; i < W.length; i++){ w = W[i];
    h += '<label class="ck" style="font-size:2.1vmin;padding:.6vmin 1.2vmin;border:2px solid #d9cdf5;border-radius:1.4vmin;background:#faf7ff;margin:0"><input type="checkbox" data-wish="' + esc(w.k) + '"' + (a.indexOf(w.k) >= 0 ? ' checked' : '') + '> ' + w.e + ' ' + esc(w.n) + '</label>'; }
  h += '</div><input type="text" id="dsg-wtxt" maxlength="' + (D.WISH_TXT_MAX || 20) + '" placeholder="勾了「其他」就寫下你想要的(最多 ' + (D.WISH_TXT_MAX || 20) + ' 字)" value="' + esc((r && r.wishTxt) || '') + '" style="margin-top:.8vmin;display:' + (a.indexOf('oth') >= 0 ? 'block' : 'none') + '">';
  h += '<div id="dsg-wm" style="color:#c0392b;min-height:2.6vmin"></div>';
  return h;
}
function wishBind(){
  var box = $('dsg-wish');
  if(!box) return;
  box.onchange = function(ev){
    var t = ev.target, cs = box.querySelectorAll('input[data-wish]'), n = 0, i, ot;
    for(i = 0; i < cs.length; i++){ if(cs[i].checked) n++; }
    if(t && t.checked && n > (D.WISH_MAX || 3)){ t.checked = false; var wm = $('dsg-wm'); if(wm) wm.textContent = '最多只能勾 ' + (D.WISH_MAX || 3) + ' 種喔'; sfx('sfx-ng', 0.3); return; }
    ot = box.querySelector('input[data-wish="oth"]'); var tx = $('dsg-wtxt'); if(tx) tx.style.display = ot && ot.checked ? 'block' : 'none';
    var wm2 = $('dsg-wm'); if(wm2) wm2.textContent = '';
  };
}
function wishRead(){
  var box = $('dsg-wish'), a = [], cs, i, t = '';
  if(!box) return { a: [], t: '' };
  cs = box.querySelectorAll('input[data-wish]');
  for(i = 0; i < cs.length; i++){ if(cs[i].checked) a.push(cs[i].getAttribute('data-wish')); }
  if(a.length > (D.WISH_MAX || 3)) return { e: '最多只能勾 ' + (D.WISH_MAX || 3) + ' 種' };
  if(a.indexOf('oth') >= 0){
    t = String(($('dsg-wtxt') || {}).value || '').replace(/^\s+|\s+$/g, '').slice(0, D.WISH_TXT_MAX || 20);
    if(!t) return { e: '勾了「其他」,請寫下你想要的獎勵' };
    if(wordHits(t).length) return { e: '「其他」裡有不適合的字詞,請換一個說法' };
  }
  return { a: a, t: t };
}
/* ★ v1.0.4(2026-11-08・老師「冒險模式的主角造型工坊可以套用玩家在設計師工作室通過老師審核的圖片」)
   繳交時的 th:角色皮膚改存「透明背景、盡量接近原尺寸 504×720」的圖(webp,不支援 webp 的平板退 png),
   縮到 data URL ≤ 140,000 字(規則上限 150,000);老師通過上架時整張複製進 designShopItems.img,大對抗不必連 Storage 就能顯示。
   荒島裝飾維持舊做法(白底 jpeg 240px 縮圖)。 */
function thumbFor(png, kind){
  var k, c, x, u, i, sz = [1, 0.85, 0.72, 0.6, 0.5, 0.42, 0.35, 0.3, 0.25];   /* ★ v1.3.2 畫布 ×1.5 ⇒ 多兩段更小的,最小約 189×270(跟舊版最小差不多),不會掉到白底縮圖 */
  function mk(sc, white, fmt, q){ c = document.createElement('canvas'); c.width = Math.max(1, Math.round(png.width * sc)); c.height = Math.max(1, Math.round(png.height * sc)); x = c.getContext('2d'); if(white){ x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); } x.drawImage(png, 0, 0, c.width, c.height); try{ return c.toDataURL(fmt, q); }catch(e){ return ''; } }
  if(kind === 'skin'){
    for(i = 0; i < sz.length; i++){
      u = mk(sz[i], false, 'image/webp', 0.82);
      if(u.indexOf('data:image/webp') !== 0) u = mk(sz[i], false, 'image/png');
      if(u && u.length <= 140000) return u;
    }
  }
  k = 240 / Math.max(png.width, png.height);
  return mk(k, true, 'image/jpeg', 0.8);
}
/* ⑥ 智慧審核 */
function textItemsBoxes(){ var E = S.ed, a = [], i, it, cx = document.createElement('canvas').getContext('2d'), b, w, h, c, s, ex, ey;
  for(i = 0; i < E.d.items.length; i++){ it = E.d.items[i]; if(it.t !== 'text') continue; b = textBox(cx, it); w = b.w * (it.s || 1); h = b.h * (it.s || 1); c = Math.abs(Math.cos((it.r || 0) * Math.PI / 180)); s = Math.abs(Math.sin((it.r || 0) * Math.PI / 180));
    ex = (w * c + h * s) / 2 * 1.15; ey = (w * s + h * c) / 2 * 1.15; a.push({ x0: it.x - ex, x1: it.x + ex, y0: it.y - ey, y1: it.y + ey, t: it.txt }); }
  return a; }
function moderate(){
  var E = S.ed, r = E.r, f = fb(), d = E.d, txt = [r.title, r.pen, r.desc || '', r.wishTxt || ''], i, hits, hash;   /* ★ v1.2.7 作品說明、自己寫的希望獎勵也一起查不雅字詞 */
  for(i = 0; i < d.items.length; i++){ if(d.items[i].t === 'text') txt.push(d.items[i].txt); }
  hits = wordHits(txt.join(' '));
  hash = hashStr(JSON.stringify(d) + '|' + plsJoin());
  E.hash = hash;
  busy(true, '電腦正在檢查作品…');
  renderComposite(false, 0, function(png){
    renderComposite(true, 1024, function(flat){
      E.png = png.toDataURL('image/png'); E.th = thumbFor(png, r.kind);   /* ★ v1.0.4 角色皮膚:存近原尺寸透明圖(上架後給大對抗造型工房直接用) */
      f.db.collection('designPass').doc(S.uid + '_' + hash).get().then(function(p){
        if(p && p.exists){ busy(false); uploadWork({ v: 'teacher' }); return; }
        visionCheck(flat, function(res){
          busy(false);
          if(res.err){ modal('<p>⚠ 檢查系統暫時連不上,請等一下再按一次「📤 甄選投稿」。</p>'); return; }
          var why = [], det = { s: res.s || {}, w: hits.concat(res.w || []).slice(0, 12), lab: res.lab || 0 };
          if(hits.length || (res.w && res.w.length)) why.push('text');
          if(res.lab) why.push('label');
          if(res.bad && res.bad.length) why.push('img');
          if(res.nokey) why.push('nokey');
          /* ★ v1.5.41 只有「沒設定圖片檢查金鑰」這一個原因 ⇒ 照樣送進老師的待審核(標明電腦沒檢查圖片,老師通過才上架)。
             原本當成沒通過、不送出 ⇒ 11-25～12-24 有 13 位學生共 28 次投稿老師都沒收到。文字/招牌/圖像有問題的照舊擋。 */
          if(why.length === 1 && why[0] === 'nokey'){ uploadWork({ v: 'nokey' }); return; }
          if(!why.length){ uploadWork({ v: 'ai', s: res.s || {} }); return; }
          flagWrite(why, det);
        });
      })['catch'](function(){ busy(false); modal('<p>讀不到審核資料,請稍後再試。</p>'); });
    });
  });
}
function visionCheck(flat, cb){
  if(!S.vkey){ cb({ nokey: true }); return; }
  var b64 = flat.toDataURL('image/jpeg', 0.85).split(',')[1], x, sc = flat.width / S.ed.d.W, boxes = textItemsBoxes(), th = vth();
  try{
    x = new XMLHttpRequest(); x.open('POST', 'https://vision.googleapis.com/v1/images:annotate?key=' + encodeURIComponent(S.vkey), true); x.timeout = 20000; x.setRequestHeader('Content-Type', 'application/json');
    x.onload = function(){
      var j = null, a, s, k, out = { s: {}, bad: [], w: [], lab: 0 }, t, i, v, cx, cy, in_, m, tok;
      try{ j = JSON.parse(x.responseText); }catch(e){}
      a = j && j.responses && j.responses[0];
      if(x.status !== 200 || !a || a.error){ cb({ err: true }); return; }
      s = a.safeSearchAnnotation || {};
      for(k in D.VCAT){ if(D.VCAT.hasOwnProperty(k)){ v = D.VLEVEL[s[k]] || 0; out.s[k] = v; if(v >= th[k]) out.bad.push(k); } }
      t = a.textAnnotations || [];
      if(t.length) out.w = wordHits(t[0].description || '');
      /* ★ v1.2.7(老師「智慧金鑰審核增加不雅字詞判別」)圖上的字被拆成很多塊時(直寫、分散、中間夾圖案),每一塊單獨再查一次,也把所有塊連起來查一次 */
      if(t.length > 1){ var jn = [], h2, q2; for(i = 1; i < t.length && i < 400; i++){ q2 = t[i].description || ''; jn.push(q2); h2 = wordHits(q2); for(v = 0; v < h2.length; v++){ if(out.w.indexOf(h2[v]) < 0) out.w.push(h2[v]); } }
        h2 = wordHits(jn.join('')); for(v = 0; v < h2.length; v++){ if(out.w.indexOf(h2[v]) < 0) out.w.push(h2[v]); } }
      for(i = 1; i < t.length; i++){ tok = norm(t[i].description || '').c; if(!tok || (/^[0-9a-z]$/.test(tok))) continue;
        m = (t[i].boundingPoly && t[i].boundingPoly.vertices) || []; if(m.length < 4) continue;
        cx = (((m[0].x || 0) + (m[2].x || 0)) / 2) / sc; cy = (((m[0].y || 0) + (m[2].y || 0)) / 2) / sc; in_ = false;
        for(v = 0; v < boxes.length; v++){ if(cx >= boxes[v].x0 && cx <= boxes[v].x1 && cy >= boxes[v].y0 && cy <= boxes[v].y1){ in_ = true; break; } }
        if(!in_) out.lab++; }
      cb(out);
    };
    x.onerror = x.ontimeout = function(){ cb({ err: true }); };
    x.send(JSON.stringify({ requests: [{ image: { content: b64 }, features: [{ type: 'SAFE_SEARCH_DETECTION' }, { type: 'TEXT_DETECTION' }], imageContext: { languageHints: ['zh-Hant', 'en', 'ja', 'ko'] } }] }));
  }catch(e){ cb({ err: true }); }
}
/* 沒通過:不上傳;寫一筆給老師看(designFlags/{月}_{uid}_{指紋},同一版本重按只累加次數) */
function flagWrite(why, det){
  var E = S.ed, r = E.r, f = fb(), u = user(), F = FV(), id = ymOf() + '_' + S.uid + '_' + E.hash, o;
  if(!ownerOk()) return;
  o = { uid: S.uid, ym: ymOf(), hash: E.hash, kind: r.kind, did: r.id, title: r.title || '', pen: r.pen || '', nm: String(uName(u)).slice(0, 60), cls: clsOf(), th: E.th, why: why, det: det, st: 'flag', at: F ? F.serverTimestamp() : now(), n: F ? F.increment(1) : 1 };
  f.db.collection('designFlags').doc(id).set(o, { merge: true }).then(function(){}, function(){});
  sfx('sfx-ng', 0.4);
  modal('<h3>🙋 請找老師確認</h3><p>電腦檢查後,覺得作品' + (why.indexOf('nokey') >= 0 && why.length === 1 ? '需要老師親自看過' : '可能有不符合規範的地方') + ',所以<b>這次不能繳交</b>。</p><p>請帶著平板<b>主動找老師</b>看看你的作品;老師同意後,再按一次「📤 甄選投稿」就可以了。</p><p style="opacity:.75">作品還在,沒有被刪掉,也還可以繼續修改。</p>');
}
/* ⑦ 上傳到 GM 倉庫 + 鎖定 */
function uploadWork(mod){
  var E = S.ed, r = E.r, f = fb(), u = user(), F = FV(), uid = S.uid, ym = ymOf(), id = E.subId, path = 'designWarehouse/' + (E.resub ? r.sub.ym : ym) + '/' + uid + '_' + E.hash;
  if(!ownerOk()){ toast('帳號已經換人了'); return; }
  busy(true, '正在繳交作品…');
  /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)送出前先在平板記「投稿中」(r.subPend = 投稿文件編號+時間):
     雲端登記成功但回應遺失/App 被關時,回工作室(monthRefresh)或重送(submitStart)會用這個編號讀投稿紀錄,把鎖定與編號補回來 */
  r.subPend = { id: id, at: now() }; saveLocal(false);
  var TO = { off: false, task: null, tm: 0 }, already = false;
  sto(function(s){
    if(!s){ busy(false); modal('<p>作品圖上傳不了(雲端儲存還沒開),請告訴老師。</p>'); return; }
    /* ★ v1.5.0 上傳圖檔 30 秒逾時:到時取消上傳、解除「繳交中」並提示(作品還在平板上,可以再按一次投稿) */
    TO.tm = setTimeout(function(){ TO.off = true; try{ if(TO.task && TO.task.cancel) TO.task.cancel(); }catch(eC){} busy(false); sfx('sfx-ng', 0.3);
      modal('<p>⏱ 作品圖上傳超過 30 秒還沒完成,先停下來了。</p><p>作品還在平板上,請確認網路後再按一次「📤 甄選投稿」。</p>'); }, 30000);
    TO.task = s.ref(path + '.png').putString(E.png, 'data_url', { contentType: 'image/png' });
    TO.task.then(function(){
      if(TO.off) throw new Error('tmo');
      TO.task = s.ref(path + '.json').putString(JSON.stringify({ d: E.d, paint: mergedPaint(), pls: plsCopy(), ver: VER }), 'raw', { contentType: 'application/json' });
      return TO.task;
    }).then(function(){
      clearTimeout(TO.tm); if(TO.off) throw new Error('tmo');
      var ref = f.db.collection('designSubmit').doc(id), wish = (r.wish instanceof Array ? r.wish : []).slice(0, D.WISH_MAX || 3), wtx = String(r.wishTxt || '').slice(0, D.WISH_TXT_MAX || 20), em = String((u && u.email) || '').toLowerCase().slice(0, 80);
      /* ★ v1.1.4 run(true) = wish/wishTxt/em 放頂層(新規則);被規則擋(permission-denied)⇒ run(false) 改放進 mod 再交一次(舊規則也寫得進去) */
      function run(top){ return f.db.runTransaction(function(tx){ return tx.get(ref).then(function(d){
        var x = d.exists ? d.data() : null, o, md = {}, k;
        if(x && x.did === r.id && x.hash === E.hash && x.st !== 'back'){ already = true; return; }   /* ★ v1.5.0(2026-12-07・老師「創藝工坊全修」)同一版已經登記成功(上次回應遺失/交易重試)⇒ 當作成功,不再擋「已經繳交過」 */
        if(x && !(x.did === r.id && x.st === 'back')) throw new Error('taken');
        if(mod && typeof mod === 'object'){ for(k in mod){ if(mod.hasOwnProperty(k)) md[k] = mod[k]; } }
        if(!top){ md.wish = wish; md.wishTxt = wtx; md.em = em; }
        md.desc = String(r.desc || '').slice(0, DESC_MAX + 10);   /* ★ v1.2.5 作品說明一律放 mod(新舊規則都寫得進去) */
        o = { uid: uid, ym: x ? x.ym : ym, did: r.id, kind: r.kind, bt: r.kind === 'skin' ? E.d.bt : '', title: r.title, pen: r.pen, nm: String(uName(u)).slice(0, 60), cls: clsOf(), hash: E.hash, path: path + '.png', th: E.th,
          ops: E.d.ops | 0, mod: md, st: 'pend', n: (x ? (x.n | 0) : 0) + 1, at: F ? F.serverTimestamp() : now(), ver: VER };
        if(top){ o.wish = wish; o.wishTxt = wtx; o.em = em; }
        if(x) tx.update(ref, o); else tx.set(ref, o);
      }); }); }
      return run(true)['catch'](function(e){ if(e && e.code === 'permission-denied') return run(false); throw e; });
    }).then(function(){
      if(!already) f.db.collection('designSubmit').doc(id).collection('log').add({ uid: uid, k: 'submit', hash: E.hash, mod: mod.v, at: F ? F.serverTimestamp() : now() }).then(function(){}, function(){});
      r.lock = 'sub'; r.sub = { id: id, ym: id.slice(0, 6) }; r.back = null; r.th = E.png.length < 400000 ? E.png : E.th; delete r.subPend;   /* ★ v1.5.0 對上了,清「投稿中」 */
      dirty(); saveLocal(false, function(){}); backupNow(false);   /* ★ v1.5.0 鎖定狀態要改時間才會同步到雲端(dirty) */
      busy(false); sfx('sfx-clap', 0.5);
      modal('<h3>📤 投稿成功!</h3><p>「' + esc(r.title) + '」已經送到老師的倉庫。</p><p>作品現在鎖住了,等老師審核:通過就會變成小英雄遊戲中的商品,所有玩家都能購買套用,你也能獲得設計師的虛擬幣額外收入;退件的話老師會寫建議,你就可以再修改。</p>', [{ t: '回工作室', cb: hub }]);
    })['catch'](function(e){ clearTimeout(TO.tm); if(TO.off) return;   /* ★ v1.5.0 逾時已經提示過了 */
      busy(false); modal(String(e && e.message) === 'taken' ? '<p>這個月的' + esc(D.KINDS[r.kind].n) + '已經繳交過別的作品了。</p>' : '<p>繳交失敗(' + esc(e && (e.code || e.message) || '') + '),作品還在平板上,請稍後再試或告訴老師。</p>'); });
  });
}

/* ══ ★ v1.640.0(2026-12-11・老師「美術作品設計師的作品檔上傳繳交新增:可以把檔案上傳給指定的老師」)📤 交給老師 ══
   和每月甄選投稿(designSubmit)完全分開:不佔額度、不鎖作品、不發獎勵。
   ・老師名單(只有稱呼、科目)= gameConfig/artTeachers {list:{代號:{nm,sub,at}}};學生讀得到。
     信箱另外放 artTeacherMail/{代號} = {email},只有 GM 和那位老師自己讀得到(程式和 repo 裡沒有任何老師信箱)。
   ・交出去 = 一張合成好的作品圖(放 designDrafts/{uid}/_sub/,沿用作品資料夾,作品原始檔不複製)＋紀錄 artSubmissions/{uid}_{作品id}_{老師代號}:
     {uid,wid,tk,kind,title,nm,cls,no,wt(作品存檔時間),at,ver(第幾次交),img,url,th(小縮圖),w,h,mv}。
   ・老師原話「新的蓋掉舊的(要確定是新的)」:作品存檔時間 wt 要比老師那邊的新才蓋得掉;一樣或比較舊 ⇒ 擋下並提示(規則也擋)。
     蓋掉時,老師對舊版的評分搬到 pg(舊版評分),g 清空等老師重評;老師重評時表單先帶入舊版評分。
   ・評分 g = {sc 成績(0~100,可留白=null), st 星(0~5,0=沒勾), yr 學年度, tip 修飾建議(≤100 字), show 成績給學生看, nm 老師稱呼, ver 評的是第幾版, wt, at}。
   ・老師帳號(名單上的信箱)進美術設計師 ⇒ 直接進「📥 交給我的作品」(不用創藝工坊星數);GM 從工作室上方按鈕進,看得到全部。 */
var TSB = { tl: null, tlAt: 0, mine: {}, mineUid: '', mineAt: 0, tks: null, tksEm: '', ib: null, ibSort: 'cls', ibTk: '' };
var TIP_MAX = 100;
function tsAt(x){ var a = x && x.at; return a && a.toMillis ? a.toMillis() : (+a || 0); }
function tchList(cb, force){
  var f = fb();
  if(!force && TSB.tl && now() - TSB.tlAt < 60000){ cb(TSB.tl); return; }
  if(!f || !f.db){ cb(TSB.tl || {}); return; }
  f.db.collection('gameConfig').doc('artTeachers').get().then(function(d){ var x = d && d.exists ? (d.data() || {}) : {}; TSB.tl = (x.list && typeof x.list === 'object') ? x.list : {}; TSB.tlAt = now(); cb(TSB.tl); }, function(){ cb(TSB.tl || {}); });
}
function tchNm(tk){ var t = TSB.tl && TSB.tl[tk]; return t && t.nm ? String(t.nm) : '老師'; }
function tchLabel(tk){ var t = TSB.tl && TSB.tl[tk]; return t ? String(t.nm || '老師') + (t.sub ? '(' + String(t.sub) + ')' : '') : '老師'; }
function tchKeys(L){ var a = [], k; for(k in L){ if(L.hasOwnProperty(k) && L[k]) a.push(k); } a.sort(function(x, y){ return String(L[x].nm || '').localeCompare(String(L[y].nm || ''), 'zh-Hant'); }); return a; }
/* 我是不是名單上的老師(用登入信箱查 artTeacherMail;規則只讓本人查到自己那筆) */
function tchMe(cb){
  var u = user(), f = fb(), em = u && u.email ? String(u.email).toLowerCase() : '', done = false, t;
  if(!em || !f || !f.db){ cb([]); return; }
  if(TSB.tks && TSB.tksEm === em){ cb(TSB.tks); return; }
  function fin(a){ if(done) return; done = true; clearTimeout(t); if(a){ TSB.tks = a; TSB.tksEm = em; } cb(a || []); }
  t = setTimeout(function(){ fin(null); }, 4000);
  try{ f.db.collection('artTeacherMail').where('email', '==', em).get().then(function(qs){ var a = []; qs.forEach(function(d){ a.push(d.id); }); fin(a); }, function(){ fin([]); }); }catch(e){ fin([]); }
}
/* 進工作室前:名單上的老師(不是 GM)⇒ 直接進收件匣;其他人照原本流程 */
function tchFirst(go){
  if(S.guest || isGm()){ go(); return; }
  tchMe(function(a){ if(!S.on) return; if(a.length){ tchList(function(){ inbox(); }, true); } else go(); });
}
function stuMeta(){ var u = user(), R = window._STUDENT_ROSTER, e = null; try{ e = R && u && u.email ? R[String(u.email).toLowerCase()] : null; }catch(x){}
  return { nm: String(uName(u)).slice(0, 40), cls: e && e['class'] ? String(e['class']).slice(0, 12) : '', no: e ? ((+e.seatNo || +e.seat || 0) | 0) : 0 }; }
function subDocId(wid, tk){ return S.uid + '_' + wid + '_' + tk; }
/* 我交過的(學生端作品卡顯示「已交給○○老師」與評分) */
function mySubs(cb, force){
  var f = fb(), uid = S.uid;
  if(S.guest || !f || !f.db){ cb({}); return; }
  if(!force && TSB.mineUid === uid && now() - TSB.mineAt < 30000){ cb(TSB.mine); return; }
  f.db.collection('artSubmissions').where('uid', '==', uid).get().then(function(qs){
    var m = {}; qs.forEach(function(d){ var x = d.data() || {}; x._id = d.id; if(!x.wid) return; (m[x.wid] = m[x.wid] || []).push(x); });
    if(S.uid !== uid) return; TSB.mine = m; TSB.mineUid = uid; TSB.mineAt = now(); cb(m);
  }, function(){ cb(TSB.mineUid === uid ? TSB.mine : {}); });
}
function starStr(n){ var s = '', i; n = n | 0; for(i = 1; i <= 5; i++) s += i <= n ? '⭐' : '☆'; return s; }
function gradeHtml(g, forStu){
  if(!g) return '';
  var a = [];
  if(g.sc != null && g.sc !== '' && (!forStu || g.show !== false)) a.push('<b>' + esc(g.sc) + ' 分</b>');
  if((g.st | 0) > 0) a.push(starStr(g.st));
  if(g.yr) a.push(esc(g.yr) + ' 學年度');
  return a.join(' ') + (g.tip ? '<div class="tip">💬 ' + esc(g.tip) + '</div>' : '');
}
function tsubChips(){
  if(S.guest) return;
  mySubs(function(m){
    var bx = document.querySelectorAll('[data-tsc]'), i, j, el, a, x, h;
    for(i = 0; i < bx.length; i++){ el = bx[i]; a = m[el.getAttribute('data-tsc')] || []; h = '';
      a.sort(function(p, q){ return tsAt(q) - tsAt(p); });
      for(j = 0; j < a.length; j++){ x = a[j];
        h += '<div class="dsg-tsc">📤 已交給 <b>' + esc(tchNm(x.tk)) + '</b>・第 ' + (x.ver | 0) + ' 版・' + esc(fmtStamp(tsAt(x) || x.wt).slice(5)) + '</div>';
        if(x.g && (x.g.ver | 0) === (x.ver | 0)) h += '<div class="dsg-tsg">🧑‍🏫 ' + esc(x.g.nm || tchNm(x.tk)) + ':' + gradeHtml(x.g, true) + '</div>';
        else if(x.pg) h += '<div class="dsg-tsg old">⏳ 新版等老師評分<br><small>舊版評分:' + gradeHtml(x.pg, true) + '</small></div>';
      }
      el.innerHTML = h;
    }
  });
}
/* 學生按「📤 交給老師」 */
function tsubStart(id){
  var a = S.drafts || [], i, r = null;
  for(i = 0; i < a.length; i++){ if(a[i].id === id) r = a[i]; }
  if(!r){ toast('找不到這件作品,請重新整理'); return; }
  if(S.guest){ modal('<p>要登入帳號才能把作品交給老師喔!</p>', [{ t: '取消', cls: 'ghost' }, { t: '🔑 登入', cb: function(){ if(B.login) B.login(); } }]); return; }
  if(!ownerOk()){ toast('帳號已經換人了,請重新整理'); return; }
  if(isDraftR(r)){ modal('<p>這件作品還沒有名字。<br>請先打開作品、回工作室時取一個名字,再交給老師。</p>'); return; }
  busy(true, '讀取老師名單…');
  tchList(function(L){
    busy(false);
    var ks = tchKeys(L), last = lsGet('dsg_tk_' + S.uid), h, k;
    if(!ks.length){ modal('<p>老師還沒有設定「美術老師名單」,現在還不能交。<br>請告訴老師。</p>'); return; }
    mySubs(function(m){
      var done = {}, xs = m[r.id] || [], j;
      for(j = 0; j < xs.length; j++) done[xs[j].tk] = xs[j];
      h = '<h3>📤 交給老師</h3><p style="margin:.4vmin 0">' + D.KINDS[r.kind].e + ' <b>' + esc(r.title) + '</b>(存檔 ' + esc(r.stamp || fmtStamp(r.at)) + ')</p>';
      h += '<p style="margin:.6vmin 0">要交給哪一位老師?<br><select id="dsg-tsel" style="font:inherit;font-size:1.1em;padding:.5vmin 1vmin;border-radius:1vmin;margin-top:.5vmin">';
      if(ks.length > 1 && !(last && L[last])) h += '<option value="">── 請選擇老師 ──</option>';
      for(j = 0; j < ks.length; j++){ k = ks[j]; h += '<option value="' + esc(k) + '"' + ((last === k || ks.length === 1) ? ' selected' : '') + '>' + esc(tchLabel(k)) + (done[k] ? '(已交過第 ' + (done[k].ver | 0) + ' 版)' : '') + '</option>'; }
      h += '</select></p><p style="font-size:.85em;opacity:.85;margin:.4vmin 0">同一位老師再交一次,<b>新的會蓋掉舊的</b>(要比上次交的新才可以)。作品交出去後還是可以繼續修改。</p>';
      modal(h, [{ t: '取消', cls: 'ghost' }, { t: '📤 交出去', keep: true, cb: function(mm){
        var s = mm.querySelector('#dsg-tsel'), tk = s ? s.value : '';
        if(!tk || !L[tk]){ toast('請先選一位老師'); return; }
        modalClose(); lsSet('dsg_tk_' + S.uid, tk); tsubSend(r, tk);
      } }]);
    }, true);
  }, true);
}
function tsubImg(cv, mx, white){
  var sc = Math.min(1, mx / Math.max(cv.width, cv.height)), c = document.createElement('canvas'), x, u;
  c.width = Math.max(1, Math.round(cv.width * sc)); c.height = Math.max(1, Math.round(cv.height * sc)); x = c.getContext('2d');
  if(white){ x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); }
  x.drawImage(cv, 0, 0, c.width, c.height);
  try{ u = c.toDataURL('image/webp', 0.82); }catch(e){ u = ''; }
  if(u.indexOf('data:image/webp') !== 0){ if(!white) return tsubImg(cv, mx, true); try{ u = c.toDataURL('image/jpeg', 0.8); }catch(e2){ u = ''; } }
  return u;
}
/* ★ v1.5.41(2026-12-29・老師「學生按了交作業。老師這邊沒有收到任何作業」)根因:雲端 Storage 規則只收 designDrafts/{uid}/ 的第一層檔案,
   交件圖卻放在第二層 _sub/ ⇒ 從 v1.640.0 起每一次都被拒(storage/unauthorized),0 件成功。
   改放第一層、檔名 _sub_ 開頭(底線開頭的檔,同步/找回作品本來就會跳過)。
   紀錄的 img 欄位仍寫 …/_sub/…(Firestore 規則 asStu 檢查這個格式),真正的檔案位置一律用 subFile() 換算;看圖/下載用 url。 */
function subFile(p){ return String(p || '').replace('/_sub/', '/_sub_'); }
function tsubSend(r, tk){
  var f = fb(), F = FV(), uid = S.uid, wt = +r.at || 0, ref, TO = { off: false, tm: 0 }, path = '', newUp = false, old = null;
  if(!f || !f.db || !ownerOk()){ toast('連不到雲端,請稍後再試'); return; }
  function stale(){ busy(false); sfx('sfx-ng', 0.4); modal('<h3>📤 這一版已經交過了</h3><p>老師那邊已經有「' + esc(r.title) + '」<b>一樣或比較新的版本</b>(可能是另一台平板交的)。</p><p>要交新版本:先打開作品再修改、存檔,再交一次。</p>'); }
  function fail(e){ clearTimeout(TO.tm); if(TO.off) return; busy(false);
    if(newUp && path){ sto(function(s){ try{ if(s) s.ref(subFile(path))['delete']().then(function(){}, function(){}); }catch(e3){} }); }
    if(e && e.message === 'stale'){ stale(); return; }
    sfx('sfx-ng', 0.4); modal('<p>交給老師失敗(' + esc(e && (e.code || e.message) || '') + '),作品還在平板上,請稍後再試或告訴老師。</p>'); }
  ref = f.db.collection('artSubmissions').doc(subDocId(r.id, tk));
  /* ★ v1.5.41 整段(讀版本→做圖→上傳→登記)都有時限,不會一直轉圈;原本只有上傳那段有 */
  function arm(sec, msg){ clearTimeout(TO.tm); TO.tm = setTimeout(function(){ TO.off = true; busy(false); sfx('sfx-ng', 0.3); modal(msg); }, sec * 1000); }
  arm(40, '<p>⏱ 等太久了,先停下來了,作品<b>還沒有</b>交給老師。</p><p>請確認網路後再按一次「📤 交給老師」。</p>');
  busy(true, '確認老師那邊的版本…');
  ref.get().then(function(d){
    if(TO.off) throw new Error('tmo');
    old = d && d.exists ? (d.data() || {}) : null;
    if(old && !(wt > (+old.wt || 0))) throw new Error('stale');
    busy(true, T({ c: '正在把作品做成圖片…', p: '正在輸出作品圖片…' }));
    return new Promise(function(res, rej){
      recEd(r, function(E){
        if(!E){ rej(new Error('這件作品讀不出來')); return; }
        renderComposite(false, 0, function(cv){ try{ res({ cv: cv, W: E.d.W, H: E.d.H }); }catch(e){ rej(e); } }, E);
      });
    });
  }).then(function(o){
    if(TO.off) throw new Error('tmo');
    var big = tsubImg(o.cv, 2400, false), th = tsubImg(o.cv, 320, false), ext = big.indexOf('data:image/webp') === 0 ? 'webp' : 'jpg', i;
    for(i = 0; th.length > 60000 && i < 3; i++) th = tsubImg(o.cv, 220 - i * 50, true);
    if(!big) throw new Error('這台裝置沒辦法輸出圖片');
    path = 'designDrafts/' + uid + '/_sub/' + r.id + '_' + tk + '_' + wt + '.' + ext;
    busy(true, '正在交給 ' + tchNm(tk) + '…');
    return new Promise(function(res, rej){
      sto(function(s){
        if(!s){ rej(new Error('雲端儲存還沒開')); return; }
        arm(30, '<p>⏱ 作品圖上傳超過 30 秒還沒完成,先停下來了,作品<b>還沒有</b>交給老師。</p><p>請確認網路後再按一次「📤 交給老師」。</p>');
        s.ref(subFile(path)).putString(big, 'data_url', { contentType: 'image/' + (ext === 'jpg' ? 'jpeg' : 'webp'), customMetadata: { lxo: uid, wt: String(wt), tk: tk } }).then(function(){
          newUp = true; return s.ref(subFile(path)).getDownloadURL();
        }).then(function(url){ res({ url: url, th: th, W: o.W, H: o.H, s: s }); }, rej);
      });
    });
  }).then(function(o){
    if(TO.off) throw new Error('tmo');
    if(!ownerOk() || S.uid !== uid) throw new Error('帳號已經換人了');
    arm(30, '<p>⏱ 雲端一直沒有回覆。</p><p>請回工作室看這件作品的卡片:有出現「📤 已交給…」就是交好了,沒有的話再按一次「📤 交給老師」。</p>');
    var mt = stuMeta(), out = null;
    return f.db.runTransaction(function(tx){ return tx.get(ref).then(function(d){
      var x = d && d.exists ? (d.data() || {}) : null, n;
      if(x && !(wt > (+x.wt || 0))) throw new Error('stale');
      n = { uid: uid, wid: r.id, tk: tk, kind: r.kind, title: String(r.title || '').slice(0, 20), nm: mt.nm, cls: mt.cls, no: mt.no, wt: wt,
        at: F ? F.serverTimestamp() : now(), ver: (x ? (x.ver | 0) : 0) + 1, img: path, url: o.url, th: o.th, w: o.W | 0, h: o.H | 0, mv: VER };
      if(x){ if(x.g) n.pg = x.g; else if(x.pg) n.pg = x.pg; }   /* 舊版評分保留成「舊版評分」;g 不帶 ⇒ 等老師重評 */
      tx.set(ref, n); out = { n: n, x: x };
    }); }).then(function(){ return { o: o, out: out }; });
  }).then(function(R){
    clearTimeout(TO.tm); TSB.mineAt = 0; if(TO.off){ if(S.screen === 'hub') draftsPaint(); return; }
    var x = R.out.x;
    if(x && x.img && x.img !== path) R.o.s.ref(subFile(x.img))['delete']().then(function(){}, function(){});   /* 舊版的圖不留(新的蓋掉舊的) */
    busy(false); sfx('sfx-clap', 0.5); TSB.mineAt = 0;
    modal('<h3>📤 交好了!</h3><p>「' + esc(r.title) + '」已經交給 <b>' + esc(tchNm(tk)) + '</b>' + (R.out.n.ver > 1 ? '(第 ' + R.out.n.ver + ' 版,蓋掉了舊的那一版)' : '') + '。</p><p>老師評分後,會顯示在「我的作品」這件作品的卡片上。</p>', [{ t: '回工作室', cb: function(){ if(S.screen === 'hub') draftsPaint(); else hub(); } }]);
    if(S.screen === 'hub') draftsPaint();
  })['catch'](fail);
}

/* ══ 📥 交給我的作品(老師/GM)══ */
function inbox(){
  var root = $('dsg-root'), gm = isGm(), h = '';
  S.ed = null; S.screen = 'inbox';
  h += '<div id="dsg-hub" class="dsg-inbox"><div class="top"><h1>📥 交給我的作品</h1><div class="sp"></div>';
  if(!S.desk) h += '<button class="dsg-b ghost" data-k="who">👤 ' + esc(String(uName(user()) || '').slice(0, 16)) + '</button>';
  if(gm) h += '<button class="dsg-b blue" data-k="tlist">👩‍🏫 美術老師名單</button>';
  h += '<button class="dsg-b ghost" data-k="reload">🔄 重新整理</button>';
  if(!S.desk) h += '<button class="dsg-b ghost" data-k="exit">🚪 離開</button>';
  h += '</div><div class="dsg-card" id="dsg-ibbar">排序:<select id="dsg-ibsort"><option value="cls">班級・座號</option><option value="new">時間(新→舊)</option><option value="old">時間(舊→新)</option></select>';
  h += ' 顯示:<select id="dsg-ibf"><option value="">全部</option><option value="todo">還沒評分</option><option value="done">已評分</option></select>';
  if(gm) h += ' 老師:<select id="dsg-ibtk"><option value="">全部老師</option></select>';
  h += ' <span id="dsg-ibn" style="opacity:.85"></span></div><div class="dsg-drafts" id="dsg-ibl">讀取中…</div></div>';
  root.innerHTML = h;
  var so = $('dsg-ibsort'); so.value = TSB.ibSort; so.onchange = function(){ TSB.ibSort = so.value; inboxPaint(); };
  $('dsg-ibf').onchange = function(){ inboxPaint(); };
  root.onclick = function(ev){
    var t = ev.target, k = null, sid = null;
    while(t && t !== root){ if(t.getAttribute){ k = k || t.getAttribute('data-k'); sid = sid || t.getAttribute('data-sid'); } t = t.parentNode; }
    if(sid){ sfx('sfx-tap', 0.3); inboxOpen(sid); return; }
    if(!k) return; sfx('sfx-tap', 0.3);
    if(k === 'exit') exitNow(); else if(k === 'reload') inboxLoad();
    else if(k === 'tlist') tchAdmin(); else if(k === 'who'){ if(B.login) B.login(); }
  };
  tchList(function(L){
    var s = $('dsg-ibtk'), ks = tchKeys(L), i;
    if(s){ for(i = 0; i < ks.length; i++) s.innerHTML += '<option value="' + esc(ks[i]) + '">' + esc(tchLabel(ks[i])) + '</option>'; s.value = TSB.ibTk; s.onchange = function(){ TSB.ibTk = s.value; inboxPaint(); }; }
    inboxLoad();
  }, true);
}
function inboxLoad(){
  var f = fb(), gm = isGm(), el = $('dsg-ibl');
  if(!f || !f.db){ if(el) el.innerHTML = '連不到雲端,請稍後按「🔄 重新整理」'; return; }
  if(el) el.innerHTML = '讀取中…';
  function got(a){ TSB.ib = a; if(S.screen === 'inbox') inboxPaint(); }
  function bad(e){ if(el && S.screen === 'inbox') el.innerHTML = '讀不到(' + esc(e && (e.code || e.message) || '') + '),請確認規則已發布,或稍後按「🔄 重新整理」'; }
  if(gm){ f.db.collection('artSubmissions').limit(2000).get().then(function(qs){ var a = []; qs.forEach(function(d){ var x = d.data() || {}; x._id = d.id; a.push(x); }); got(a); }, bad); return; }
  tchMe(function(tks){
    if(!tks.length){ if(el) el.innerHTML = '你的帳號不在「美術老師名單」上,看不到交來的作品。'; return; }
    Promise.all(tks.map(function(tk){ return f.db.collection('artSubmissions').where('tk', '==', tk).get(); })).then(function(rs){
      var a = []; rs.forEach(function(qs){ qs.forEach(function(d){ var x = d.data() || {}; x._id = d.id; a.push(x); }); }); got(a); }, bad);
  });
}
function clsKey(x){ var m = String(x.cls || '').match(/(\d+)年(\d+)班/), c = m ? (+m[1]) * 100 + (+m[2]) : 9999; return c * 1000 + ((x.no | 0) || 999); }
function ibName(x){ return String(x.nm || '').replace(/^\s*\d{3,6}\s*/, '') || '(沒有名字)'; }
function inboxPaint(){
  var el = $('dsg-ibl'), a = (TSB.ib || []).slice(), h = '', i, x, fl = ($('dsg-ibf') || {}).value || '', g, n0;
  if(!el) return;
  if(TSB.ibTk) a = a.filter(function(y){ return y.tk === TSB.ibTk; });
  if(fl) a = a.filter(function(y){ var ok = !!(y.g && (y.g.ver | 0) === (y.ver | 0)); return fl === 'done' ? ok : !ok; });
  if(TSB.ibSort === 'cls') a.sort(function(p, q){ return (clsKey(p) - clsKey(q)) || (tsAt(q) - tsAt(p)); });
  else if(TSB.ibSort === 'old') a.sort(function(p, q){ return tsAt(p) - tsAt(q); });
  else a.sort(function(p, q){ return tsAt(q) - tsAt(p); });
  n0 = (TSB.ib || []).length; $('dsg-ibn').textContent = '共 ' + a.length + ' 件' + (a.length !== n0 ? '(全部 ' + n0 + ' 件)' : '');
  if(!a.length){ el.innerHTML = '<div style="opacity:.8;font-size:2.2vmin">' + (n0 ? '沒有符合的作品' : '還沒有學生交作品給你') + '</div>'; return; }
  for(i = 0; i < a.length; i++){ x = a[i]; g = x.g && (x.g.ver | 0) === (x.ver | 0) ? x.g : null;
    h += '<div class="dsg-dr" data-sid="' + esc(x._id) + '"><div class="th">' + (x.th ? '<img src="' + esc(x.th) + '">' : ((D.KINDS[x.kind] || {}).e || '🎨')) + '</div>';
    h += '<div><b>' + esc(x.cls || '') + (x.no ? ' ' + (x.no | 0) + '號' : '') + '</b> ' + esc(ibName(x)) + '</div>';
    h += '<div>' + ((D.KINDS[x.kind] || {}).e || '') + ' ' + esc(x.title || '') + '・第 ' + (x.ver | 0) + ' 版</div>';
    h += '<div style="opacity:.85">📤 ' + esc(fmtStamp(tsAt(x) || x.wt)) + (isGm() && !TSB.ibTk ? '<br>→ ' + esc(tchNm(x.tk)) : '') + '</div>';
    h += g ? '<div class="dsg-tsg">' + gradeHtml(g, false) + '</div>' : '<div class="dsg-tsg old">⏳ 還沒評分' + (x.pg ? '(有舊版評分)' : '') + '</div>';
    h += '</div>'; }
  el.innerHTML = h;
}
function rocYear(){ var d = new Date(), y = d.getFullYear() - 1911; return String(d.getMonth() >= 7 ? y : y - 1); }
function inboxOpen(sid){
  var a = TSB.ib || [], x = null, i, g0, h, st;
  for(i = 0; i < a.length; i++){ if(a[i]._id === sid) x = a[i]; }
  if(!x) return;
  g0 = (x.g && (x.g.ver | 0) === (x.ver | 0)) ? x.g : (x.pg || null); st = g0 ? (g0.st | 0) : 0;
  h = '<h3>' + ((D.KINDS[x.kind] || {}).e || '🎨') + ' ' + esc(x.title || '') + '・第 ' + (x.ver | 0) + ' 版</h3>';
  h += '<p style="margin:.3vmin 0">' + esc(x.cls || '') + (x.no ? ' ' + (x.no | 0) + '號 ' : ' ') + esc(ibName(x)) + '・交給 ' + esc(tchNm(x.tk)) + '・' + esc(fmtStamp(tsAt(x) || x.wt)) + '</p>';
  h += '<div class="dsg-ibbig"><img src="' + esc(x.url || x.th || '') + '" alt=""></div>';
  if(x.pg && !(x.g && (x.g.ver | 0) === (x.ver | 0))) h += '<p class="dsg-tsg old" style="margin:.4vmin 0">📝 舊版評分(第 ' + (x.pg.ver | 0) + ' 版):' + gradeHtml(x.pg, false) + '<br><small>學生交了新版,舊的評分先帶進下面的表單,請重新確認後儲存。</small></p>';
  h += '<div class="dsg-ibform"><label>成績 <input id="dsg-gsc" type="number" min="0" max="100" step="1" inputmode="numeric" placeholder="可留白" value="' + (g0 && g0.sc != null ? esc(g0.sc) : '') + '"></label>';
  h += '<label><input id="dsg-gshow" type="checkbox"' + (g0 && g0.show === false ? '' : ' checked') + '> 讓學生看到成績</label>';
  h += '<div>星等 <span id="dsg-gst">' + [1, 2, 3, 4, 5].map(function(n){ return '<button type="button" class="dsg-star" data-st="' + n + '">' + (n <= st ? '⭐' : '☆') + '</button>'; }).join('') + '</span> <button type="button" class="dsg-b ghost" data-st="0" style="font-size:.8em">清除</button></div>';
  h += '<label>學年度 <input id="dsg-gyr" type="text" maxlength="4" inputmode="numeric" style="width:5em" value="' + esc((g0 && g0.yr) || lsGet('dsg_tyr') || rocYear()) + '"></label>';
  h += '<label style="display:block">作品修飾建議(' + TIP_MAX + ' 字內)<textarea id="dsg-gtip" maxlength="' + TIP_MAX + '" rows="3" style="width:100%;font:inherit">' + esc((g0 && g0.tip) || '') + '</textarea></label><small id="dsg-gn"></small></div>';
  modal(h, [{ t: '關閉', cls: 'ghost' }, { t: '⬇️ 下載', cls: 'blue', keep: true, cb: function(){ ibDownload(x); } }, { t: '💾 儲存評分', keep: true, cb: function(m){ gradeSave(x, m); } }], { cls: 'dsg-ibm', onOpen: function(m){
    var cur = st, sp = m.querySelector('#dsg-gst'), ta = m.querySelector('#dsg-gtip'), nn = m.querySelector('#dsg-gn');
    function paint(){ var b = sp.querySelectorAll('[data-st]'), j; for(j = 0; j < b.length; j++) b[j].textContent = (j + 1) <= cur ? '⭐' : '☆'; m._st = cur; }
    m._st = cur;
    m.addEventListener('click', function(ev){ var t = ev.target, v; while(t && t !== m && !(t.getAttribute && t.getAttribute('data-st') != null)) t = t.parentNode; if(!t || t === m) return; v = +t.getAttribute('data-st'); cur = (v === cur) ? 0 : v; paint(); });
    function cnt(){ nn.textContent = '已寫 ' + Array.from(ta.value || '').length + ' / ' + TIP_MAX + ' 字'; }
    ta.addEventListener('input', cnt); cnt();
  } });
}
function ibDownload(x){
  var nm = ('小英雄_' + (x.cls || '') + (x.no ? (x.no | 0) + '號' : '') + '_' + ibName(x) + '_' + (x.title || '作品') + '_第' + (x.ver | 0) + '版').replace(/[\\\/:*?"<>|\s]+/g, '_') + (/\.jpg(\?|$)/.test(String(x.img || '')) ? '.jpg' : '.webp');
  if(!x.url){ toast('這件沒有大圖'); return; }
  busy(true, '下載中…');
  fetch(x.url).then(function(r){ if(!r.ok) throw new Error(r.status); return r.blob(); }).then(function(b){ busy(false); dlSave(b, nm); }, function(){ busy(false); try{ window.open(x.url, '_blank'); toast('已在新分頁打開大圖,請在圖上按右鍵(iPad 長按)存檔'); }catch(e){} });
}
function gradeSave(x, m){
  var f = fb(), F = FV(), scv = String(m.querySelector('#dsg-gsc').value || '').trim(), sc = null, yr = String(m.querySelector('#dsg-gyr').value || '').trim(), tip = String(m.querySelector('#dsg-gtip').value || '').trim(), g, ref;
  if(scv !== ''){ sc = Math.round(+scv); if(!(sc >= 0 && sc <= 100) || isNaN(+scv)){ toast('成績要是 0～100 的數字(也可以留白)'); return; } }
  if(yr && !/^\d{2,3}$/.test(yr)){ toast('學年度請填數字,例如 115'); return; }
  if(Array.from(tip).length > TIP_MAX){ toast('修飾建議最多 ' + TIP_MAX + ' 字'); return; }
  if(hasBad(tip)){ toast('建議裡有不適合的字詞,請修改'); return; }
  g = { sc: sc, st: (m._st | 0), yr: yr, tip: tip, show: !!m.querySelector('#dsg-gshow').checked, nm: tchNm(x.tk).slice(0, 20), ver: x.ver | 0, wt: +x.wt || 0, at: F ? F.serverTimestamp() : now() };
  ref = f.db.collection('artSubmissions').doc(x._id);
  busy(true, '儲存評分…');
  f.db.runTransaction(function(tx){ return tx.get(ref).then(function(d){ var y = d && d.exists ? d.data() : null;
    if(!y) throw new Error('gone');
    if((y.ver | 0) !== (x.ver | 0)) throw new Error('chg');
    tx.update(ref, { g: g }); }); }).then(function(){
    busy(false); sfx('sfx-clap', 0.4); if(yr) lsSet('dsg_tyr', yr); modalClose(); toast('💾 評分存好了'); inboxLoad();
  }, function(e){ busy(false);
    if(e && e.message === 'chg'){ modal('<p>學生剛剛又交了新版,請重新整理後再評分。</p>', [{ t: '🔄 重新整理', cb: inboxLoad }]); return; }
    toast('儲存失敗(' + (e && (e.code || e.message) || '') + ')'); });
}
function hasBad(s){ try{ return !!(s && wordHits(s).length); }catch(e){ return false; } }

/* ══ 👩‍🏫 美術老師名單(GM 限定):稱呼、信箱、科目 ══ */
function tchAdmin(first){
  var f = fb();
  if(!isGm() || !f || !f.db) return;
  busy(true, '讀取美術老師名單…');
  tchList(function(L){
    var ks = tchKeys(L), mails = {};
    Promise.all(ks.map(function(k){ return f.db.collection('artTeacherMail').doc(k).get().then(function(d){ mails[k] = d && d.exists ? String((d.data() || {}).email || '') : ''; }, function(){ mails[k] = '(讀不到)'; }); })).then(function(){
      busy(false);
      var h = '<h3>👩‍🏫 美術老師名單</h3>' + (first ? '<p style="color:#b4235a"><b>還沒有設定美術老師。</b>設定後,學生的作品才能「📤 交給老師」。</p>' : '');
      h += '<p style="font-size:.85em;opacity:.85;margin:.3vmin 0">學生只看得到「稱呼(科目)」;信箱只存在雲端,只有 GM 和那位老師自己看得到。老師用這個信箱的 Google 帳號登入美術設計師,就會直接看到「交給我的作品」。</p>';
      h += '<table class="dsg-ttab"><tr><th>稱呼</th><th>科目</th><th>信箱</th><th></th></tr>';
      ks.forEach(function(k){ h += '<tr><td>' + esc(L[k].nm || '') + '</td><td>' + esc(L[k].sub || '') + '</td><td>' + esc(mails[k]) + '</td><td><button class="dsg-b ghost" data-te="' + esc(k) + '">✏️</button><button class="dsg-b ghost" data-td="' + esc(k) + '">🗑</button></td></tr>'; });
      if(!ks.length) h += '<tr><td colspan="4" style="opacity:.7">(還沒有老師)</td></tr>';
      h += '</table><div class="dsg-ibform" id="dsg-tform"><b id="dsg-tft">➕ 新增老師</b><input type="hidden" id="dsg-tk">';
      h += '<label>稱呼 <input id="dsg-tnm" maxlength="20" placeholder="例如:王小美老師"></label><label>信箱 <input id="dsg-tem" type="email" maxlength="80" placeholder="老師登入用的 Google 信箱"></label><label>科目 <input id="dsg-tsb" maxlength="10" placeholder="可留白,例如:美勞"></label></div>';
      modal(h, [{ t: '關閉', cls: 'ghost' }, { t: '💾 儲存這位老師', keep: true, cb: function(m){ tchSave(m, L, mails); } }], { cls: 'dsg-ibm', onOpen: function(m){
        m.addEventListener('click', function(ev){ var t = ev.target, e = null, dl = null;
          while(t && t !== m){ if(t.getAttribute){ e = e || t.getAttribute('data-te'); dl = dl || t.getAttribute('data-td'); } t = t.parentNode; }
          if(e){ m.querySelector('#dsg-tk').value = e; m.querySelector('#dsg-tnm').value = L[e].nm || ''; m.querySelector('#dsg-tsb').value = L[e].sub || ''; m.querySelector('#dsg-tem').value = mails[e] || ''; m.querySelector('#dsg-tft').textContent = '✏️ 修改:' + (L[e].nm || ''); }
          if(dl) confirmBox('從名單刪掉「' + esc(L[dl].nm || '') + '」?<br><small>已經交給這位老師的作品紀錄會留著(GM 看得到),學生之後就不能再選這位老師。</small>', function(ok){ if(ok) tchDel(dl, L); else tchAdmin(); }, '🗑 刪掉');
        });
      } });
    });
  }, true);
}
function tchSave(m, L, mails){
  var f = fb(), tk = m.querySelector('#dsg-tk').value, nm = String(m.querySelector('#dsg-tnm').value || '').trim(), em = String(m.querySelector('#dsg-tem').value || '').trim().toLowerCase(), sb = String(m.querySelector('#dsg-tsb').value || '').trim(), N = {}, k;
  if(!nm){ toast('請填老師稱呼'); return; }
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){ toast('信箱格式不對'); return; }
  for(k in mails){ if(mails.hasOwnProperty(k) && k !== tk && mails[k] === em){ toast('這個信箱已經在名單上了'); return; } }
  for(k in L){ if(L.hasOwnProperty(k)) N[k] = L[k]; }
  if(!tk) tk = 't' + now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  N[tk] = { nm: nm.slice(0, 20), sub: sb.slice(0, 10), at: now() };
  busy(true, '儲存中…');
  f.db.collection('artTeacherMail').doc(tk).set({ email: em, at: now() }).then(function(){
    return f.db.collection('gameConfig').doc('artTeachers').set({ list: N, at: now() });
  }).then(function(){ busy(false); TSB.tl = N; TSB.tlAt = now(); TSB.tks = null; toast('💾 已儲存:' + nm); tchAdmin(); }, function(e){ busy(false); toast('儲存失敗(' + (e && (e.code || e.message) || '') + '),請確認 Firestore 規則已發布'); });
}
function tchDel(tk, L){
  var f = fb(), N = {}, k;
  for(k in L){ if(L.hasOwnProperty(k) && k !== tk) N[k] = L[k]; }
  busy(true, '刪除中…');
  f.db.collection('gameConfig').doc('artTeachers').set({ list: N, at: now() }).then(function(){
    return f.db.collection('artTeacherMail').doc(tk)['delete']();
  }).then(function(){ busy(false); TSB.tl = N; TSB.tlAt = now(); TSB.tks = null; tchAdmin(); }, function(e){ busy(false); toast('刪除失敗(' + (e && (e.code || e.message) || '') + ')'); });
}
/* ══ 🧑‍🏫 老師台(GM 限定)══ ★ v1.5.39(2026-12-26・老師「老師台統一放在 GM 登入後的首頁右上角,分繳交作業/已通過投稿/未審核投稿」)
   入口只剩主遊戲首頁右上角 → teacher_desk.html;分頁列由那一頁畫,這裡只畫內容。S.gmTab:pend 等待審核/back 已退件/live 通過名單/flag 智慧審核沒過/shop 商品/set 設定 */
function deskOpen(tab){
  injectCss(); S.on = true; S.desk = true; bindUser(user()); modalClose();
  var root = $('dsg-root');
  if(!root){ root = document.createElement('div'); root.id = 'dsg-root'; document.body.appendChild(root); }
  root.innerHTML = ''; root.style.display = tab === 'inbox' ? '' : 'none'; S.screen = '';
  if(tab === 'inbox'){ inbox(); return; }
  S.gmTab = tab; S.subs = null;
  if(tab === 'set') accFetch(function(){ if(S.gmTab === 'set' && S.screen !== 'inbox') gmPaint(); }); else gmPaint();
}
function deskOff(){ S.screen = ''; S.gmTab = ''; modalClose(); var r = $('dsg-root'); if(r) r.style.display = 'none'; }
function gmPaint(){
  if(!isGm() || !S.gmTab) return;
  var t = S.gmTab;
  if(window.TDESK) window.TDESK.mark('d', t);
  modal('<div class="dsg-gm"><div id="dsg-gmb">讀取中…</div></div>', [], { cls: 'dsg-gmw tdpanel' });
  if(t === 'flag') gmFlags(); else if(t === 'shop') gmShop(); else if(t === 'set') gmSet(); else gmSubs(t);
}
function gmBody(h){ var b = $('dsg-gmb'); if(b) b.innerHTML = h; return b; }
function tsMs(t){ try{ return t && t.toMillis ? t.toMillis() : (+t || 0); }catch(e){ return 0; } }
function fmtT(t){ var d = new Date(tsMs(t) + 8 * 3600000); return (d.getUTCMonth() + 1) + '/' + d.getUTCDate() + ' ' + ('0' + d.getUTCHours()).slice(-2) + ':' + ('0' + d.getUTCMinutes()).slice(-2); }
function whyText(w, det){ var o = [], i, k; for(i = 0; i < (w || []).length; i++){
    if(w[i] === 'text') o.push('不雅字詞/同學姓名:' + esc((det && det.w || []).join('、')));
    else if(w[i] === 'label') o.push('招牌/旗幟/服裝以外有字(' + ((det && det.lab) | 0) + ' 處)');
    else if(w[i] === 'img'){ var s = (det && det.s) || {}, a = []; for(k in s){ if(s.hasOwnProperty(k) && s[k] >= 3) a.push(D.VCAT[k] + ' ' + ['', '極低', '低', '可能', '很可能', '非常可能'][s[k]]); } o.push('圖像:' + esc(a.join('、'))); }
    else if(w[i] === 'nokey') o.push('智慧審核金鑰還沒設定(⚙ 設定)'); }
  return o.join('<br>'); }
function gmFlags(){
  var f = fb();
  f.db.collection('designFlags').where('st', '==', 'flag').limit(200).get().then(function(q){
    var a = [], h = '', i, x;
    q.forEach(function(d){ var o = d.data(); o._id = d.id; a.push(o); });
    a.sort(function(p, q2){ return tsMs(q2.at) - tsMs(p.at); });
    S.gmFl = a;
    if(!a.length){ gmBody('<p>✅ 目前沒有未通過的作品。</p>'); return; }
    h += '<p>學生當面給你看過、確認沒問題,就按「☑ 當面確認通過」:學生再按一次「📤 甄選投稿」就能交(只放行這一個版本,改過圖要重新檢查)。</p><div class="dsg-gl">';
    for(i = 0; i < a.length; i++){ x = a[i];
      h += '<div class="dsg-gc"><div class="im"><img src="' + esc(x.th || '') + '"></div><b>' + esc(x.nm || '') + '</b> ' + esc(x.cls || '') + '<br>' + D.KINDS[x.kind].e + ' ' + esc(x.title || '') + '(筆名 ' + esc(x.pen || '') + ')<br>🕒 ' + fmtT(x.at) + ' ・ 第 ' + (x.n | 0) + ' 次被擋<br><span style="color:#c0392b">' + whyText(x.why, x.det) + '</span>';
      h += '<div class="row"><button class="dsg-b go" data-fo="' + i + '">☑ 當面確認通過</button><button class="dsg-b ghost" data-fn="' + i + '">✖ 維持不通過</button></div></div>'; }
    var b = gmBody(h + '</div>');
    b.onclick = function(ev){ var t = ev.target, fo = t.getAttribute('data-fo'), fn = t.getAttribute('data-fn'), x2, F = FV(), u = user(), bt;
      if(fo == null && fn == null) return;
      x2 = S.gmFl[+(fo != null ? fo : fn)];
      if(fo != null){ bt = f.db.batch(); bt.set(f.db.collection('designPass').doc(x2.uid + '_' + x2.hash), { uid: x2.uid, hash: x2.hash, by: u.email, at: F.serverTimestamp() }); bt.update(f.db.collection('designFlags').doc(x2._id), { st: 'ok', by: u.email, okAt: F.serverTimestamp() });
        bt.commit().then(function(){ toast('☑ 已放行,請學生再按一次繳交'); gmFlags(); }, function(e){ toast('寫入失敗:' + (e && e.code)); }); }
      else f.db.collection('designFlags').doc(x2._id).update({ st: 'no', by: u.email, okAt: F.serverTimestamp() }).then(function(){ toast('已標記維持不通過'); gmFlags(); }, function(e){ toast('寫入失敗:' + (e && e.code)); });
    };
  })['catch'](function(e){ gmBody('<p>讀取失敗(' + esc(e && e.code) + '),請確認 firestore.rules 補丁已發布。</p>'); });
}
/* ★ v1.1.4 倉庫卡片顯示學生希望的獎勵(新規則在頂層 wish;舊規則時放在 mod.wish) */
function wishLine(x){
  var a = (x && x.wish instanceof Array) ? x.wish : ((x && x.mod && x.mod.wish instanceof Array) ? x.mod.wish : []), t = (x && (x.wishTxt || (x.mod && x.mod.wishTxt))) || '', out = [], i, j, W = D.WISH || [];
  for(i = 0; i < a.length; i++){ for(j = 0; j < W.length; j++){ if(W[j].k === a[i]) out.push(W[j].e + (a[i] === 'oth' ? '其他「' + esc(t) + '」' : esc(W[j].n))); } }
  return out.length ? '<br>🎁 希望:' + out.join('、') + '' : '';
}
/* ── 投稿清單(等待審核/已退件/通過名單)── ★ v1.5.39 合併原本「📦 倉庫」與大對抗 GM 選單「🎨 美術設計師投稿區」:
   看圖、下載、通過上架、退件寫建議、發送獎勵都在同一張卡片。
   發獎紀錄 gameConfig/gm_dsgRewards {list:[{sid,uid,at,by,items,main,isl}]};大對抗獎勵走主遊戲 _fbWriteGmClassReward(學生在🎁 GM獎勵按領取),荒島獎勵寄到荒島信箱。 */
var GM_MATS = [['crystal','💎 水晶'],['relic','🏺 遺物'],['core_ember','🔴 火精核心'],['core_spark','🔵 雷精核心'],['core_beetle','⚫ 鐵甲蟲殼'],['herb_essence','🧪 草藥精華'],
  ['copper','🟠 銅礦'],['sulfide','🟨 硫化礦'],['frostcrystal','❄ 冰晶'],['ivory','🦣 猛瑪象牙'],['core_mammoth','🧊 猛瑪冰核'],['core_treespirit','💚 巨木之心'],['core_hurricane','🌀 風暴之眼石'],['core_giantsquid','⚫ 深淵墨珠'],['boss_guardcore','🗿 不朽石心']];
/* 主遊戲(外層頁面)的函式;物件要用那一頁的 JSON 重建,否則 Firestore 不認得別頁建立的物件 */
function hostFn(n){ try{ var P = window.parent; return P && P !== window && typeof P[n] === 'function' ? P[n] : null; }catch(e){ return null; } }
function hostObj(o){ return window.parent.JSON.parse(JSON.stringify(o)); }
function gmNote(uid, title, body){ var fn = hostFn('_fbAdminSendNotificationToPlayer'); if(!fn) return; try{ Promise.resolve(fn(uid, hostObj({ title: title, body: body, type: 'info' })))['catch'](function(){}); }catch(e){} }
function wishKeys(x){ var a = (x.wish instanceof Array) ? x.wish : ((x.mod && x.mod.wish instanceof Array) ? x.mod.wish : []); return a; }
function gmSubsLoad(cb){
  var f = fb();
  if(S.subs){ cb(); return; }
  Promise.all([f.db.collection('designSubmit').get(), f.db.collection('gameConfig').doc('gm_dsgRewards').get().then(function(d){ var l = d.exists ? (d.data() || {}).list : null; return l instanceof Array ? l : []; }, function(){ return null; })]).then(function(r){
    var a = []; r[0].forEach(function(d){ var o = d.data() || {}; o._id = d.id; a.push(o); });
    S.subs = a; S.subRw = r[1]; cb();
  })['catch'](function(e){ gmBody('<p>讀取失敗(' + esc(e && e.code) + ')</p><button class="dsg-b go" id="dsg-rl">🔄 再讀一次</button>'); var b = $('dsg-rl'); if(b) b.onclick = gmPaint; });
}
function gmSubs(st){
  gmSubsLoad(function(){
    if(S.gmTab !== st || !$('dsg-gmb')) return;
    var n = { pend: 0, back: 0, live: 0 }, per = {}, rwU = {}, i, x, rw = S.subRw || [];
    for(i = 0; i < S.subs.length; i++){ x = S.subs[i]; n[x.st] = (n[x.st] | 0) + 1; per[x.uid] = (per[x.uid] | 0) + 1; }
    for(i = 0; i < rw.length; i++) rwU[rw[i].uid] = (rwU[rw[i].uid] | 0) + 1;
    S.subN = { per: per, rw: rwU };
    if(window.TDESK) window.TDESK.count({ pend: n.pend, back: n.back, live: n.live });
    var b = gmBody('<div class="dsg-sbar"><b>' + ({ pend: '⏳ 等待審核 ', back: '↩ 已退件(等學生改) ', live: '✅ 已通過 ' }[st]) + n[st] + ' 件</b><input type="text" id="dsg-sq" placeholder="🔍 找姓名、班級、筆名、作品名"><button class="dsg-b ghost" data-a="re">🔄 重新讀取</button></div><div id="dsg-whl"></div>');
    $('dsg-sq').value = S.subQ || '';
    $('dsg-sq').oninput = function(){ S.subQ = this.value; S.subMax = 40; gmSubsDraw(st); };
    b.onclick = function(ev){ var t = ev.target, a = null, id = null, x2 = null, j;
      while(t && t !== b){ if(t.getAttribute){ a = a || t.getAttribute('data-a'); id = id || t.getAttribute('data-sid'); } t = t.parentNode; }
      if(!a) return;
      if(a === 're'){ S.subs = null; gmPaint(); return; }
      if(a === 'more'){ S.subMax = (S.subMax || 40) + 40; gmSubsDraw(st); return; }
      for(j = 0; j < S.subs.length; j++) if(S.subs[j]._id === id) x2 = S.subs[j];
      if(!x2) return; sfx('sfx-tap', 0.3);
      if(a === 'ok') gmApprove(x2); else if(a === 'bk') gmBack(x2); else if(a === 'rw') gmReward(x2); else if(a === 'dl') gmDl(x2); else if(a === 'big') gmBig(x2); };
    S.subMax = 40; gmSubsDraw(st);
  });
}
function gmSubsDraw(st){
  var q = String(S.subQ || '').trim().toLowerCase(), el = $('dsg-whl'), a, h = '', i, j, x, rs, N = S.subN;
  if(!el) return;
  a = S.subs.filter(function(o){ return o.st === st && (!q || [o.nm, o.cls, o.pen, o.title].join(' ').toLowerCase().indexOf(q) >= 0); });
  a.sort(function(p, q2){ return st === 'pend' ? tsMs(p.at) - tsMs(q2.at) : tsMs(q2.at) - tsMs(p.at); });   /* 待審:先交的排前面 */
  for(i = 0; i < a.length && i < S.subMax; i++){ x = a[i];
    rs = (S.subRw || []).filter(function(r){ return r.sid === x._id; });
    h += '<div class="dsg-gc" data-sid="' + esc(x._id) + '"><div class="im" data-a="big"><img src="' + esc(x.th || '') + '" alt="看大圖"></div><b>' + esc(x.nm || '(沒有姓名)') + '</b> ' + esc(x.cls || '') + '<br>' + (D.KINDS[x.kind] || {}).e + ' ' + esc(x.title || '') + '(筆名 ' + esc(x.pen || '') + ')<br>🕒 ' + fmtT(x.at) + ' ・ 第 ' + (x.n | 0) + ' 次繳交 ・ 操作 ' + (x.ops | 0) + ' 次<br>📤 這位學生共投稿 ' + (N.per[x.uid] | 0) + ' 件 ・ 🏅 領獎 ' + (S.subRw ? (N.rw[x.uid] | 0) : '—') + ' 次<br>審核:' + (x.mod && x.mod.v === 'teacher' ? '老師當面放行' : x.mod && x.mod.v === 'nokey' ? '<b style="color:#c0392b">電腦沒有檢查圖片,請老師親自看過</b>' : '智慧審核通過') + (descOf(x) ? '<br>📝 ' + esc(descOf(x)) : '') + wishLine(x) +
      (st === 'back' && x.gm ? '<br>↩ 退件建議:' + esc(x.gm.tip || '') : '') + (st === 'live' && x.gm ? '<br>🛒 ' + esc(x.gm.hero ? '英雄皮膚:' + x.gm.hero : '') + ' ★' + (x.gm.star | 0) : '');
    for(j = 0; j < rs.length; j++) h += '<br><span style="color:#1e8449">✅ ' + fmtT(rs[j].at) + ' 已發:' + esc((rs[j].items || []).join('、')) + '</span>';
    h += '<div class="row">' + (st === 'pend' ? '<button class="dsg-b go" data-a="ok">✅ 通過上架</button><button class="dsg-b ghost" data-a="bk">↩ 退件寫建議</button>' : '') + '<button class="dsg-b ' + (st === 'live' && !rs.length ? 'go' : 'ghost') + '" data-a="rw">🎁 發獎勵</button><button class="dsg-b ghost" data-a="dl">⬇️ 下載</button></div></div>'; }
  el.innerHTML = (a.length ? '<div class="dsg-gl">' + h + '</div>' : '<p>' + (q ? '找不到符合的作品。' : (st === 'pend' ? '✅ 目前沒有等待審核的作品。' : '目前沒有作品。')) + '</p>') + (a.length > S.subMax ? '<p style="text-align:center"><button class="dsg-b blue" data-a="more">再顯示 ' + Math.min(40, a.length - S.subMax) + ' 件(還有 ' + (a.length - S.subMax) + ' 件)</button></p>' : '');
}
function gmUrl(x, cb){ sto(function(s){ if(!s || !x.path){ cb(''); return; } try{ s.ref(x.path).getDownloadURL().then(cb, function(){ cb(''); }); }catch(e){ cb(''); } }); }
function gmBig(x){ modal('<h3>' + esc(x.title || '') + '</h3><p style="margin:.3vmin 0">' + esc(x.nm || '') + ' ' + esc(x.cls || '') + '</p><div class="dsg-ibbig"><img src="' + esc(x.th || '') + '" alt=""></div>', [{ t: '關閉', cls: 'ghost', cb: gmPaint }, { t: '⬇️ 下載', cls: 'blue', keep: true, cb: function(){ gmDl(x); } }], { cls: 'dsg-ibm', onOpen: function(m){ gmUrl(x, function(u){ if(u) m.querySelector('.dsg-ibbig img').src = u; }); } }); }
function gmDl(x){
  var nm = ('小英雄設計_' + (x.title || 'work') + '_' + (x.nm || '') + '.png').replace(/[\\\/:*?"<>|\s]+/g, '');
  busy(true, '下載中…');
  gmUrl(x, function(u){ var src = u || x.th; if(!src){ busy(false); toast('這件沒有圖'); return; }
    fetch(src).then(function(r){ if(!r.ok) throw new Error(r.status); return r.blob(); }).then(function(b){ busy(false); dlSave(b, nm); if(!u) toast('讀不到雲端原圖,已下載繳交時的縮圖'); }, function(){ busy(false); if(u) try{ window.open(u, '_blank'); toast('已在新分頁打開原圖,請在圖上按右鍵(iPad 長按)存檔'); }catch(e){} else toast('下載失敗'); }); });
}
/* 🎁 發獎勵:老師決定給什麼(學生勾的只標「⭐ 學生希望」當參考);按第一次列出內容,再按一次才真的發 */
function gmReward(x){
  var W = D.WISH, w = wishKeys(x), h = '<h3>🎁 發獎勵:' + esc(x.nm || '學生') + '「' + esc(x.title || '') + '」</h3><p style="margin:.3vmin 0 1vmin">先看過作品,再勾要給的項目和數量。「⭐ 學生希望」只是參考,不會自動發。</p>', i, k, arm = false, sending = false;
  function num(k2, v, mx){ return '<input type="number" inputmode="numeric" data-rq="' + k2 + '" value="' + v + '" min="1" max="' + mx + '">'; }
  for(i = 0; i < W.length; i++){ k = W[i].k;
    h += '<label class="dsg-rw"><input type="checkbox" data-rk="' + k + '"> <b>' + W[i].e + ' ' + esc(W[i].n) + '</b>' + (w.indexOf(k) >= 0 ? ' <span class="wt">⭐ 學生希望</span>' : '') + ' <span class="in">' +
      (k === 'coin' ? num(k, 10000, 1000000) + ' 知識幣' : k === 'shell' ? num(k, 300, 99999) + ' 貝幣(荒島信箱)' : k === 'mat' ? '<select data-rmat>' + GM_MATS.map(function(m){ return '<option value="' + m[0] + '">' + m[1] + '</option>'; }).join('') + '</select> × ' + num(k, 3, 999) + '(荒島信箱)' : k === 'oth' ? '<input type="text" data-roth maxlength="60" placeholder="寫在通知裡,請老師自己發放">' : '× ' + num(k, 1, 10) + ' 張') + '</span></label>'; }
  h += '<textarea data-rmsg maxlength="150" rows="2">謝謝你設計的「' + esc(x.title || '') + '」,老師很喜歡!這是給你的獎勵。</textarea><div id="dsg-rwm" style="font-weight:900;color:#1e6b3a;min-height:3vmin;white-space:pre-line"></div>';
  modal(h, [{ t: '取消', cls: 'ghost', cb: gmPaint }, { t: '🎁 發送…', keep: true, cb: function(m){
    if(sending) return;
    var R = collect(m), msg = $('dsg-rwm'), go = m.querySelector('.btns .go');
    if(R.err){ msg.textContent = '⚠ ' + R.err; return; }
    if(!arm){ arm = true; msg.textContent = '要發給 ' + (x.nm || '學生') + ':\n' + R.all.join('\n'); go.textContent = '✅ 確定發送這些'; return; }
    sending = true; go.disabled = true; msg.textContent = '發送中…';
    send(R, function(ok, txt){ sending = false; if(!ok){ go.disabled = false; arm = false; go.textContent = '🎁 發送…'; msg.textContent = '❌ ' + txt; return; }
      modal('<h3>✅ 已發送</h3><p style="white-space:pre-line">' + esc(txt) + '</p>', [{ t: '好', cb: gmPaint }]); });
  } }], { cls: 'dsg-ibm dsg-rwd', onOpen: function(m){ m.addEventListener('input', function(){ if(!arm || sending) return; arm = false; $('dsg-rwm').textContent = ''; m.querySelector('.btns .go').textContent = '🎁 發送…'; }); } });
  function collect(m){
    var on = {}, bp = {}, R = { reward: {}, items: [], isl: {}, islL: [], oth: '', note: '' }, n, c = m.querySelectorAll('[data-rk]'), j, s2;
    function q(k2, mx){ return clamp(parseInt((m.querySelector('[data-rq="' + k2 + '"]') || {}).value, 10) || 0, 0, mx); }
    for(j = 0; j < c.length; j++) if(c[j].checked) on[c[j].getAttribute('data-rk')] = 1;
    for(j in on) if(j !== 'oth' && !q(j, 1000000)) return { err: '數量要大於 0' };
    if(on.ur){ bp.gm_summon_ticket_ur_pick = n = q('ur', 10); R.items.push('👑GM獎勵UR自選召喚卷×' + n); }
    if(on.ssr){ bp.gm_summon_ticket_ssr_pick = n = q('ssr', 10); R.items.push('🌟GM獎勵SSR自選召喚卷×' + n); }
    if(on.tre){ bp.gm_summon_ticket_treasure_pick = n = q('tre', 10); R.items.push('💠GM獎勵自選至寶召喚卷×' + n); }
    if(on.coin){ R.reward.coins = n = q('coin', 1000000); R.reward.coinsMode = 'add'; R.items.push('💰知識幣×' + n); }
    if(on.ur || on.ssr || on.tre) R.reward.backpack = bp;
    if(on.shell){ R.isl.$shell = n = q('shell', 99999); R.islL.push('🐚荒島貝幣×' + n); }
    if(on.mat){ s2 = m.querySelector('[data-rmat]'); R.isl[s2.value] = n = q('mat', 999); R.islL.push(s2.options[s2.selectedIndex].text + '×' + n); }
    if(on.oth){ R.oth = String(m.querySelector('[data-roth]').value || '').trim().slice(0, 60); if(!R.oth) return { err: '勾了「其他」,請寫老師要給什麼' }; }
    R.note = String(m.querySelector('[data-rmsg]').value || '').trim().slice(0, 150);
    R.all = R.items.concat(R.islL).concat(R.oth ? ['✏️' + R.oth + '(老師自己發放)'] : []);
    return R.all.length ? R : { err: '請至少勾一項' };
  }
  function send(R, cb){
    var f = fb(), F = FV(), u = user(), t = now(), merit = '🎨 美術設計師投稿獎勵:「' + String(x.title || '').slice(0, 20) + '」', mainOk = false, islOk = false, fail = [], P = Promise.resolve(), wr = hostFn('_fbWriteGmClassReward');
    if(R.items.length) P = P.then(function(){ return x.em || (x.mod && x.mod.em) || f.db.collection('accountLog').doc(x.uid).get().then(function(d){ return d.exists ? (d.data() || {}).email || '' : ''; }, function(){ return ''; }); }).then(function(em){
      if(!wr) throw new Error('請從大對抗首頁打開老師台');
      return wr(x.uid, (x.cls ? x.cls + ' ' : '') + (x.nm || ''), em, hostObj(R.reward), hostObj(R.items), merit); }).then(function(){ mainOk = true; }, function(e){ fail.push('大對抗獎勵沒有發成功(' + (e && (e.code || e.message) || '') + ')'); });
    if(R.islL.length) P = P.then(function(){ return f.db.collection('minigameIsland').doc(x.uid).collection('mail').doc().set({ from: u.uid, fromName: '老師', type: 'gm', items: R.isl, text: (merit + (R.note ? ' ' + R.note : '')).slice(0, 300), at: t, src: 'dsg', sid: x._id }); }).then(function(){ islOk = true; }, function(e){ fail.push('荒島信箱沒有寄成功(' + (e && (e.code || e.message) || '') + ')'); });
    P.then(function(){
      var got = (mainOk ? R.items : []).concat(islOk ? R.islL : []).concat(R.oth ? ['✏️' + R.oth] : []), ent;
      if(!got.length){ cb(false, fail.join('\n')); return; }
      ent = { sid: x._id, uid: x.uid, at: t, by: u.email, items: got, main: mainOk, isl: islOk };
      return f.db.collection('gameConfig').doc('gm_dsgRewards').set({ list: F.arrayUnion(ent), updatedAt: t, updatedBy: u.email }, { merge: true }).then(function(){ if(S.subRw) S.subRw.push(ent); }, function(e){ fail.push('獎勵已發,但發獎紀錄沒有寫成功(' + (e && e.code || '') + ')'); }).then(function(){
        f.db.collection('designSubmit').doc(x._id).collection('log').doc().set({ uid: x.uid, k: 'reward', by: u.email, items: got, at: t })['catch'](function(){});
        gmNote(x.uid, '🎨 你的設計「' + x.title + '」獲選了!', (R.note ? R.note + '\n\n' : '') + '老師送你:\n' + got.join('\n') + (mainOk ? '\n\n📌 卷和知識幣:到大對抗「🎁 GM獎勵」按確認領取。' : '') + (islOk ? '\n📌 貝幣和材料:到荒島營地「📬 信箱」按收下。' : ''));
        cb(true, '給 ' + (x.nm || '學生') + ':\n' + got.join('\n') + (fail.length ? '\n\n⚠ ' + fail.join('\n⚠ ') : '')); });
    });
  }
}
function gmApprove(x){
  var h = '<h3>✅ 通過上架:' + esc(x.title) + '</h3>', i;
  h += x.kind === 'skin' ? '<label>給哪一位英雄當皮膚(或寫「主角」)</label><input type="text" id="dsg-hero" maxlength="20" placeholder="例如:趙雲、主角"><label class="ck" style="font-size:2.1vmin"><input type="checkbox" id="dsg-isl" checked> 也用在荒島名片/營地站姿</label>'
    : '<label>荒島舒適度</label><select id="dsg-cf"><option>1</option><option selected>2</option><option>3</option><option>4</option><option>5</option></select><label class="ck" style="font-size:2.1vmin"><input type="checkbox" id="dsg-out" checked> 戶外裝飾(可放小木屋後院)</label>';
  h += '<label>稀有度</label><select id="dsg-star"><option value="1">★1</option><option value="2" selected>★2</option><option value="3">★3</option></select>';
  h += '<div style="display:flex;gap:1vmin"><div style="flex:1"><label>大對抗 知識幣</label><input type="text" id="dsg-pc" value="' + D.PRICE[2].coin + '"></div><div style="flex:1"><label>荒島 貝幣</label><input type="text" id="dsg-ps" value="' + D.PRICE[2].shell + '"></div></div>';
  h += '<label>限量(0 = 不限量)</label><input type="text" id="dsg-lim" value="0">';
  h += '<div id="dsg-dupw" style="color:#c0392b;font-weight:900;min-height:2.4vmin"></div><div style="font-size:1.9vmin;opacity:.75">知識幣是大對抗「👤 主角造型工房」的售價,上架後可以隨時在「已通過投稿 → 🛒 商品與價格」修改。</div>';
  shopTitleTaken(x.title, function(tk){ var w = $('dsg-dupw'); if(w && tk) w.textContent = '⚠ 已經有上架的作品也叫「' + tk + '」(作品名不可重複),建議先退件請學生改名。'; }, x._id, true);   /* ★ v1.0.4 */
  modal(h, [{ t: '取消', cls: 'ghost', cb: gmPaint }, { t: '✅ 上架', keep: true, cb: function(){
    var f = fb(), F = FV(), u = user(), star = +$('dsg-star').value, g = { by: u.email, at: now(), star: star, price: { coin: Math.max(0, parseInt($('dsg-pc').value, 10) || 0), shell: Math.max(0, parseInt($('dsg-ps').value, 10) || 0) }, lim: Math.max(0, parseInt($('dsg-lim').value, 10) || 0) }, it, bt;
    if(x.kind === 'skin'){ g.hero = String($('dsg-hero').value || '').trim().slice(0, 20); g.isl = $('dsg-isl').checked; if(!g.hero){ toast('請寫要給哪位英雄'); return; } }
    else { g.comfort = +$('dsg-cf').value; g.out = $('dsg-out').checked; }
    it = { uid: x.uid, ym: x.ym, kind: x.kind, bt: x.bt || '', title: x.title, pen: x.pen, path: x.path, hash: x.hash, star: g.star, price: g.price, lim: g.lim, hero: g.hero || '', isl: !!g.isl, comfort: g.comfort || 0, out: !!g.out, on: true, sold: 0, at: F.serverTimestamp(), by: u.email, ver: VER, img: x.th || '' };   /* ★ v1.0.4 img = 繳交時的透明全身圖(大對抗主角造型工房用) */
    bt = f.db.batch();
    bt.set(f.db.collection('designShopItems').doc(x._id), it);
    bt.update(f.db.collection('designSubmit').doc(x._id), { st: 'live', liveHash: x.hash, gm: g });
    bt.set(f.db.collection('designSubmit').doc(x._id).collection('log').doc(), { uid: x.uid, k: 'live', hash: x.hash, by: u.email, at: F.serverTimestamp() });
    bt.commit().then(function(){ toast('✅ 已上架成商品'); S.subs = null; gmPaint(); }, function(e){ toast('寫入失敗:' + (e && e.code)); });
  } }]);
}
/* ★ v1.0.4(2026-11-08・老師「商品價格由 GM 來定,價格也可以隨時修正調整」「給設計者一部分」)
   🛒 上架商品:列出 designShopItems → 改知識幣/貝幣售價、上架/下架、補全身圖(舊商品沒有 img 時從 designSubmit.th 複製);
   設計者分紅比例 gameConfig/designerShop.roy(%,預設 20,0~50)。已售件數 = designSales 筆數(規則沒發布時顯示「—」)。 */
function gmShop(){
  var f = fb();
  if(!f || !f.db){ gmBody('<p>連不上雲端</p>'); return; }
  gmBody('<p>讀取中…</p>');
  f.db.collection('gameConfig').doc('designerShop').get().then(function(c){ return c.exists ? (c.data() || {}) : {}; }, function(){ return {}; }).then(function(cfg){
    S.gmShopCfg = cfg;
    return f.db.collection('designShopItems').get().then(function(q){
      var a = [];
      q.forEach(function(d){ var o = d.data(); o._id = d.id; a.push(o); });
      a.sort(function(p, q2){ return tsMs(q2.at) - tsMs(p.at); });
      S.gmShopL = a;
      return f.db.collection('designSales').get().then(function(q2){ var n = {}; q2.forEach(function(d){ var o = d.data() || {}; n[o.item] = (n[o.item] | 0) + 1; }); return n; }, function(){ return null; });
    }).then(function(sold){ gmShopPaint(sold); });
  })['catch'](function(e){ gmBody('<p>讀取失敗(' + esc(e && e.code) + ')</p>'); });
}
function gmShopPaint(sold){
  var a = S.gmShopL || [], cfg = S.gmShopCfg || {}, roy = (cfg.roy == null ? 20 : (cfg.roy | 0)), h = '', i, x, pr;
  h += '<div style="display:flex;flex-wrap:wrap;gap:1vmin;align-items:center;margin-bottom:1.4vmin;padding:1vmin 1.4vmin;background:#f6f1ff;border-radius:1.4vmin">💰 設計者分紅:別人買下作品時,原設計者拿售價的 <input type="text" id="dsg-roy" value="' + roy + '" style="width:8vmin;text-align:center"> %(0~50,登入大對抗自動入帳) <button class="dsg-b go" data-sroy="1">💾 存</button></div>';
  if(!a.length){ gmBody(h + '<p>還沒有上架的作品。到「未審核投稿」按「✅ 通過上架」。</p>'); return; }
  h += '<div class="dsg-gl">';
  for(i = 0; i < a.length; i++){ x = a[i]; pr = x.price || {};
    h += '<div class="dsg-gc"' + (x.on === false ? ' style="opacity:.6"' : '') + '><div class="im">' + (x.img ? '<img src="' + esc(x.img) + '">' : '<span style="font-size:1.8vmin;color:#c0392b">沒有全身圖</span>') + '</div>' +
      '<b>' + D.KINDS[x.kind].e + ' ' + esc(x.title || '') + '</b><br>筆名 ' + esc(x.pen || '') + ' ・ ★' + (x.star | 0) + ' ・ 已售 ' + (sold ? (sold[x._id] | 0) : '—') + (x.lim ? ' / 限量 ' + x.lim : '') + '<br>' +
      (x.on === false ? '<span style="color:#c0392b">⛔ 已下架</span>' : '<span style="color:#1e8449">🟢 上架中</span>') +
      '<div style="display:flex;gap:.8vmin;margin-top:.8vmin;align-items:center;font-size:2vmin">💰<input type="text" data-pc="' + i + '" value="' + (pr.coin | 0) + '" style="width:12vmin">' + (x.kind === 'deco' ? '🐚<input type="text" data-ps="' + i + '" value="' + (pr.shell | 0) + '" style="width:9vmin">' : '') + '</div>' +
      '<div class="row"><button class="dsg-b go" data-sp="' + i + '">💾 改價格</button><button class="dsg-b ghost" data-on="' + i + '">' + (x.on === false ? '🟢 重新上架' : '⛔ 下架') + '</button>' + (!x.img && x.kind === 'skin' ? '<button class="dsg-b ghost" data-fix="' + i + '">📥 補全身圖</button>' : '') + '</div></div>'; }
  h += '</div>';
  var b = gmBody(h);
  if(!b) return;
  b.onclick = function(ev){
    var t = ev.target, f = fb(), F = FV(), u = user(), k, x2, n, n2, ref;
    if(!t || !t.getAttribute || !f) return;
    if(t.getAttribute('data-sroy')){ n = parseInt($('dsg-roy').value, 10); if(!(n >= 0 && n <= 50)){ toast('分紅要 0~50'); return; }
      f.db.collection('gameConfig').doc('designerShop').set({ roy: n, updatedAt: now(), updatedBy: u.email }, { merge: true }).then(function(){ S.gmShopCfg.roy = n; toast('✅ 分紅改成 ' + n + '%'); }, function(e){ toast('寫入失敗:' + (e && e.code)); }); return; }
    k = t.getAttribute('data-sp'); if(k != null){ x2 = S.gmShopL[+k]; n = parseInt((b.querySelector('[data-pc="' + k + '"]') || {}).value, 10); n2 = b.querySelector('[data-ps="' + k + '"]');
      if(!(n >= 0 && n <= 9999999)){ toast('價格要是 0 以上的整數'); return; }
      var up = { 'price.coin': n, prAt: F.serverTimestamp(), prBy: u.email }; if(n2){ up['price.shell'] = Math.max(0, parseInt(n2.value, 10) || 0); }
      f.db.collection('designShopItems').doc(x2._id).update(up).then(function(){ x2.price = x2.price || {}; x2.price.coin = n; toast('✅ 「' + x2.title + '」改成 ' + n + ' 知識幣'); }, function(e){ toast('寫入失敗:' + (e && e.code)); }); return; }
    k = t.getAttribute('data-on'); if(k != null){ x2 = S.gmShopL[+k]; n = x2.on === false;
      f.db.collection('designShopItems').doc(x2._id).update({ on: n }).then(function(){ x2.on = n; gmShopPaint(sold); toast(n ? '🟢 已重新上架' : '⛔ 已下架(買過的同學照樣可以穿)'); }, function(e){ toast('寫入失敗:' + (e && e.code)); }); return; }
    k = t.getAttribute('data-fix'); if(k != null){ x2 = S.gmShopL[+k];
      f.db.collection('designSubmit').doc(x2._id).get().then(function(d){ var th = d.exists ? (d.data() || {}).th : ''; if(!th){ toast('找不到繳交時的圖'); return null; } return f.db.collection('designShopItems').doc(x2._id).update({ img: th }).then(function(){ x2.img = th; gmShopPaint(sold); toast('✅ 補好了(這是舊版縮圖,比較小;要清楚的全身圖請學生重新繳交)'); }); })['catch'](function(e){ toast('失敗:' + (e && e.code)); }); return; }
  };
}
function gmBack(x){
  var h = '<h3>↩ 退件:' + esc(x.title) + '</h3><p>勾原因,並寫下具體的修改建議(學生會看到):</p><div class="dsg-chips" id="dsg-bw">', i;
  for(i = 0; i < D.BACK_REASONS.length; i++) h += '<button data-w="' + esc(D.BACK_REASONS[i]) + '" style="background:#eee">' + esc(D.BACK_REASONS[i]) + '</button>';
  h += '</div><label style="display:block;margin-top:1.2vmin">修改建議(必填,200 字內)</label><textarea id="dsg-tip" rows="4" maxlength="200" placeholder="例如:背景的空白有點多,可以在旁邊加一隻寵物,再把劍放大一點。"></textarea>';
  var sel = {};
  modal(h, [{ t: '取消', cls: 'ghost', cb: gmPaint }, { t: '↩ 退件', keep: true, cb: function(){
    var tip = String($('dsg-tip').value || '').trim().slice(0, 200), why = [], k, f = fb(), F = FV(), u = user(), bt;
    for(k in sel){ if(sel.hasOwnProperty(k) && sel[k]) why.push(k); }
    if(tip.length < 4){ toast('請寫修改建議'); return; }
    bt = f.db.batch();
    bt.update(f.db.collection('designSubmit').doc(x._id), { st: 'back', gm: { by: u.email, at: now(), why: why, tip: tip } });
    bt.set(f.db.collection('designSubmit').doc(x._id).collection('log').doc(), { uid: x.uid, k: 'back', hash: x.hash, by: u.email, tip: tip, at: F.serverTimestamp() });
    bt.commit().then(function(){ toast('↩ 已退件,學生下次進工作室會看到建議'); S.subs = null; gmPaint();
      gmNote(x.uid, '🎨 作品「' + x.title + '」老師寫了修改建議', '老師的建議:' + tip + '\n\n到「遊戲美術設計師」工作室,作品已經解鎖,照建議改好再按「📤 甄選投稿」就可以了(算同一件,不占新月份)。'); }, function(e){ toast('寫入失敗:' + (e && e.code)); });
  } }], { onOpen: function(m){ m.querySelector('#dsg-bw').onclick = function(ev){ var w = ev.target.getAttribute('data-w'); if(!w) return; sel[w] = !sel[w]; ev.target.style.background = sel[w] ? '#ffd45a' : '#eee'; }; } });
}
function gmSet(){
  var c = accCfg(), q = c.q || {}, th = vth(), h = '', k, kind, qq;
  h += '<label class="ck"><input type="checkbox" id="dsg-sopen"' + (dsgOpen() ? ' checked' : '') + '> 開放給登入的學生(沒勾 = 只有 GM 能進)</label>';
  h += '<div class="dsg-sec" style="color:#3d2f57">🔑 智慧審核(Google Cloud Vision API 金鑰)</div><input type="text" id="dsg-skey" placeholder="' + (S.vkey ? '已設定(要換才填)' : '貼上 API 金鑰') + '"><small>金鑰請在 Google Cloud 限制為「只能用 Cloud Vision API」且「只能從遊戲網址使用」,並設每日用量上限。沒設定時,所有作品都會進「🚩 未通過」等老師看。</small>';
  h += '<div class="dsg-sec" style="color:#3d2f57">🛡 圖像門檻(數字越小越嚴:3 可能、4 很可能、5 非常可能)</div><div style="display:flex;gap:1vmin;flex-wrap:wrap">';
  for(k in D.VCAT){ if(D.VCAT.hasOwnProperty(k)) h += '<label>' + esc(D.VCAT[k]) + ' <select data-vth="' + k + '"><option' + (th[k] === 3 ? ' selected' : '') + '>3</option><option' + (th[k] === 4 ? ' selected' : '') + '>4</option><option' + (th[k] === 5 ? ' selected' : '') + '>5</option></select></label>'; }
  h += '</div><div class="dsg-sec" style="color:#3d2f57">📏 繳交基本標準</div>';
  for(kind in D.QUALITY){ if(!D.QUALITY.hasOwnProperty(kind)) continue; qq = qOf(kind);
    h += '<div>' + D.KINDS[kind].e + ' ' + D.KINDS[kind].n + ':操作 <input type="text" style="width:8vmin" data-q="' + kind + '.ops" value="' + qq.ops + '"> 次、範圍 <input type="text" style="width:8vmin" data-q="' + kind + '.bbox" value="' + Math.round(qq.bbox * 100) + '">%、上色 <input type="text" style="width:8vmin" data-q="' + kind + '.fill" value="' + Math.round(qq.fill * 100) + '">%、顏色 <input type="text" style="width:8vmin" data-q="' + kind + '.colors" value="' + qq.colors + '"> 種</div>'; }
  h += '<div class="dsg-sec" style="color:#3d2f57">🚫 另外要擋的字詞(一行一個;全校同學全名會自動擋)</div><textarea id="dsg-sw" rows="5">' + esc((S.xwords || []).join('\n')) + '</textarea>';
  h += '<div class="btns"><button class="dsg-b go" id="dsg-ssave">💾 儲存設定</button></div>';
  var b = gmBody(h);
  $('dsg-ssave').onclick = function(){
    var f = fb(), F = FV(), u = user(), nq = {}, nv = {}, ins = b.querySelectorAll('[data-q]'), sels = b.querySelectorAll('[data-vth]'), i, p, v, key = String($('dsg-skey').value || '').trim(), words, jobs = [];
    for(i = 0; i < ins.length; i++){ p = ins[i].getAttribute('data-q').split('.'); v = parseFloat(ins[i].value); if(!(v >= 0)) continue; nq[p[0]] = nq[p[0]] || {}; nq[p[0]][p[1]] = (p[1] === 'bbox' || p[1] === 'fill') ? clamp(v, 0, 100) / 100 : Math.round(clamp(v, 0, 1000)); }
    for(i = 0; i < sels.length; i++) nv[sels[i].getAttribute('data-vth')] = +sels[i].value;
    words = String($('dsg-sw').value || '').split(/\n+/).map(function(s){ return s.trim(); }).filter(function(s){ return s; }).slice(0, 2000);
    S.cfg = { open: $('dsg-sopen').checked, guest: false, q: nq, vth: nv, updatedAt: now(), updatedBy: u.email }; lsSet(ACC_KEY, JSON.stringify({ at: now(), c: S.cfg }));
    jobs.push(f.db.collection('gameConfig').doc('designerAccess').set(S.cfg));
    jobs.push(f.db.collection('gameConfig').doc('designerWords').set({ list: words, updatedAt: now(), updatedBy: u.email })); S.xwords = words;
    if(key){ jobs.push(f.db.collection('gameConfig').doc('designerVision').set({ key: key, updatedAt: now(), updatedBy: u.email })); S.vkey = key; }
    Promise.all(jobs).then(function(){ toast('💾 設定已儲存'); gmPaint(); }, function(e){ toast('儲存失敗:' + (e && e.code)); });
  };
}

window.DSGW = { desk: deskOpen, deskOff: deskOff, ver: VER, enter: enter, onUser: onUser, isOn: function(){ return S.on; },
  /* ★ v1.5.10 被別台登入(小遊戲 v1.585.0):正在編輯的作品存本機＋上雲,3 秒後回呼 */
  flush: function(cb){ var E = S.ed, called = false; function fin(){ if(called) return; called = true; if(cb) cb(); }
    if(!E || S.guest){ fin(); return; }
    try{ if(E.dirty) saveLocal(false, function(){ try{ backupNow(false); }catch(e){} setTimeout(fin, 3000); }); else { backupNow(false); setTimeout(fin, 3000); } }catch(e){ fin(); }
    setTimeout(fin, 8000); },
  busy: function(){ return !!(S.on && S.ed); },   /* ★ v1.2.9 正在編輯作品 ⇒ 小遊戲本體的自動更新不打斷(改頂部提示) */ qShow: function(){ qShow(); },
  _t: { S: S, wordHits: wordHits, qualityStats: qualityStats, renderComposite: renderComposite, ymOf: ymOf, norm: norm, newWork: newWork, editorOpen: editorOpen, plsJoin: plsJoin, subIdOf: subIdOf, mergedPaint: mergedPaint, artOwn: artOwn, undo: undo, redo: redo, tsubStart: tsubStart, tsubSend: tsubSend, inbox: inbox, tchAdmin: tchAdmin, TSB: TSB } };
})();
