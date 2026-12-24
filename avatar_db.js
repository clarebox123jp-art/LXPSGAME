/* ============================================================
 * 小英雄大對抗 — avatar_db.js(主角系統 Phase 1)
 * 版本: v4.64.2(2026-07-20)
 *
 * ★ v5.25.0(2026-08-10)— iPad 直向預覽溢出修正(老師 iPad 優化需求):
 *   造型工房左預覽容器 height:80vh → min(80vh,60vw)(僅此一行;所有橫向 iPad 取值仍= 80vh
 *   行為零變更·只在直向 iPad 自動縮進左欄寬防人物變形/溢出);
 *   觸控優化主體(按鈕 touch-action / 44px 觸控目標 / 捲動容器慣性+防外溢)在 index.html
 *   v5.25.0 全域 CSS(以 _avatar-panel 等 overlay id 作用域選中·本檔按鈕零改動即受惠)。
 *
 * ★ v5.17.0(2026-08-06)— 動態內容層第二期:動態造型配件(老師裁定 題1甲/題2乙/題3甲):
 *   ①window._dynAvatarApply 冪等合併引擎(帽/眼鏡/面具/嘴飾四分類·id=200+序號永不重用·
 *     佔位停用制=永不刪只停用→索引永不位移·id==index 不變量與選單/解鎖帳本/GM上鎖/預設四座標系歸一);
 *   ②_avAccLayer prop 路徑支援 item.b64 dataURI(Firestore base64 圖·天然免快取·AVATAR_DB_VERSION 維持凍結);
 *   ③_avatarMaskUnlockOnSummon 池擴充:動態四分類 summon 鎖款同池(仍每抽 1%·index 呼叫點零改動);
 *   ④VARF 加 mask 鍵=每款面具獨立管理員預設/微調 + _avEffPos raw 鍵 fallback(舊平鍵值相容);
 *   本檔更新靠 index.html _LXPS_FILE_VERSIONS avatar_db.js 鍵 bump v5.17.0 破快取·AVATAR_DB_VERSION 不動。
 * ★ v5.10.0(2026-08-03)— 動物面具 25 款上線(老師需求·1乙+2乙):
 *   ①P.mask 佔位分類正式接線 25 款(mask_01~25.png·老師 5×5 全圖切割去背·全款
 *     lock:{t:'summon'} 靜態鎖);②選單併入「頭戴」頁第二分類「動物面具」(1乙)+面具位置微調;
 *   ③prop 引擎新 mask 錨點(整臉覆蓋·面具眼部約自身高 46% 對齊素體眼線·四體型自動對位);
 *   ④渲染層移至眼鏡之上、頭戴之下(戴面具蓋過眼鏡·帽子仍可疊面具上);
 *   ⑤_avatarMaskUnlockOnSummon:召喚水晶每抽 1% 隨機獲得未擁有款(比照 v4.83.0 召喚背景
 *     前例·集滿 25 款不再中·index.html 召喚點掛鉤);⑥儲存驗證式還原/預覽提示條/GM 上鎖鈕/
 *     AVATAR_UNLOCK_HOW 雙版說明全數納入 mask 槽;⑦GM 🎁 測試鈕擴及 summon 鎖款(免真抽驗穿戴)。
 *   ★★ 2乙:AVATAR_DB_VERSION 維持 v4.95.2「不 bump」——25 張面具為新檔名首次抓取不受
 *     舊快取影響;900 台不重抓既有部件圖。本檔更新靠 index.html _LXPS_FILE_VERSIONS
 *     的 avatar_db.js 載入鍵 bump 至 v5.10.0 破快取。同名覆蓋面具素材時才需 bump 本檔版號。
 *
 * ★ v4.89.0 — 卡片背景圖「名稱↔圖片幾乎全錯位」修復(老師 2026-07-24 回報):
 *   根因:選單按鈕寫入 cfg.bg 的是「id 欄位值」,但 _bgLayer 舊碼用 _pick(P.bg, cfg.bg)
 *   =「陣列索引」取圖;P.bg 的 id 亂序(0,1,8,14,20,21,7,22,6,3,...)→ 兩套座標系錯接,
 *   選深坑老街(id6)實際畫 P.bg[6]=台中鳳梨酥工廠…只有 id0/id1 碰巧索引=id 顯示正確。
 *   修法:_bgLayer 改「按 id 欄位查找」(唯一病點·其餘 P.bg[i] 皆為 for 迴圈合法索引;
 *   解鎖帳本 bg:<id>/GM 上鎖/主線發放/舊存檔 cfg.bg 本來就都用 id → 全部歸一,舊存檔相容);
 *   查無 id 退回純白不破圖。AVATAR_DB_VERSION bump → 部件圖 ?v= 一次性重抓屬預期。
 *   ★ 同版第二項(老師 2026-07-24 指示):背景選單「主線劇情章節封面/劇情圖」15 筆(id40~54·
 *     grp:story)整批移出(逐行註解保留備查);_avatarBgUnlockOnChapterClear 掃 grp==='story'
 *     恆回空陣列(index 章節通關呼叫點零改動仍安全)·帳本殘留 bg:40~54 鍵查無條目自動忽略·
 *     已選用中的存檔經 id 查找防呆退回純白不破圖·story 分群標題依 grp 驅動自動不再出現。
 *
 * ★ v4.69.0 — 造型工房兩需求(老師 2026-07-21):①標題後追加雙版說明「每個部位都像紙娃娃一樣,可以調整位置和尺寸哦!」
 *   ②管理員定位設預設(決定1丙+2乙+3乙):a)尺寸調整擴大到「全部件」(baseH/baseB/ofh/ofb/hh/mouth/held 全畫布件尺寸縮放接進 _ofsWrap·頭群組以瞳孔中線為軸/身持物以下半身中心為軸;飾品 hat/gls/macc 尺寸維持 _avAccLayer 自身中心·順修其讀取 cap ±20→±50 對齊寫入);
 *   b)雲端管理員預設 gameConfig/avatarPartDefaults(同 avatarLocks 模式·僅 GM 可寫·登入者可讀·免改 rules){defaults:{'key':[dx,dy,尺寸%]}}·管理員取消「使用預設」→調整→按「📌設為預設」寫雲端全體套用·另有「📤匯出JSON」供日後寫進檔(丙);
 *   c)玩家每部件「☑使用預設」勾選(決定3乙):勾=用管理員預設鎖微調·取消=自己調(從預設值起·↺回預設);
 *   d)單一真相 _avEffPos(cfg,key):使用預設→管理員雲端預設(無則玩家舊值/[0,0,0])·自己調→玩家 cfg.pos[key];render(_ofsWrap/_avAccLayer)與微調 UI 全走此;
 *   e)cfg.posDef[key]!==false=使用預設(存 avatarCard 隨 cfg 上雲免改 rules)·玩家動微調鈕自動 posDef=false。★同名覆蓋 avatar 素材需 bump AVATAR_DB_VERSION(本版純程式·bump 觸發部件圖一次性 ?v= 重抓·屬預期)。
 * ★ v4.64.2 — (老師續修)①所有頭飾(頭戴/眼鏡/嘴飾)尺寸縮放上限 ±30% → ±50%
 *   ②素體/部件圖「快取自清」根治:v4.64.1 事件顯示個別裝置 SW ASSET_CACHE 對舊圖頑固
 *     (boy/kidboy 舊素體卡快取·girl/kidgirl 恰為新圖 → 只更新一半)。本版於 avatar_db 版本升級時
 *     主動刪 ASSET_CACHE 內所有 avatar_parts 圖條目,強制重抓最新素材(不再只靠 ?v= query)
 *   ③眼鏡白鏡片版 gls_X.png ×9 補齊:repo 原缺白版(全 404·只有 _clear 透明版)→玩家切「白色鏡片」
 *     載入失敗。程式 P.glasses img 引用本已正確,老師補上 9 張白版素材至 repo/avatar_parts/ 即解決
 *
 * ★ v4.68.1 — 版號對齊主程式(本輪 avatar_db.js 內容未改·主線劇情場景切換連貫性修復全在 index.html)
 * ★ v4.68.0 — 版號對齊主程式(本輪 avatar_db.js 內容未改·主線劇情章節選擇視窗+主線專屬 BGM 全在 index.html)
 * ★ v4.64.1 — ①頭飾尺寸上限 ±20%→±30% ②素體運動服版快取刷新(bump AVATAR_DB_VERSION 破 ?v= 快取)
 *
 * ★ v4.64.0 — 自訂角色系統大改版(老師 2026-07-20 九需求·頭身新切法素材正式接線):
 *   ①素體 8 件新切法拆層(body_head_×4 + body_torso_×4·chin boy118/girl125/kidboy165/
 *     kidgirl157·頸頂=chin−15 重疊帶)→ 素體渲染「一律走拆層」(torso 底層+head 上層),
 *     整張 body_*.png 路徑停用保留註解;部件 URL 全面加 ?v= 破快取(素材同名更新即生效)
 *   ②髮型改「整頭件」25 件(P.hairhead 14 款·{體型}_{款式}_head.png):
 *     選髮型=整顆頭取代(含五官),自動移除原本的頭(素體頭或套裝頭)
 *   ③套裝改「頭+身分離件」34 件(P.outfit 13 款·{體型}_{款式}_head/body.png):
 *     選套裝=頭件+身件同時套用,自動移除原有髮型頭;之後再選髮型→只換頭、套裝身保留
 *   ④「更換」語意:點任意髮型/套裝即互斥取代(cfg.hh 髮型頭 / cfg.of 套裝 / cfg.ofHead 套裝頭旗標)
 *   ⑤染色保留:髮色/膚色/瞳色走 headfull 部件染色引擎;服裝配色 clothC 走 bodyfull/baseTorso
 *   ⑥選單音效:選項=選擇模組.mp3 / 確認儲存=確認模組.mp3 / 重來=取消模組.mp3(raw URL+破快取)
 *   ⑦頭戴/眼鏡選項預留(頁籤常駐·素材未齊顯示繪製中)
 *   ⑧選單十項(老師定版):換身體/隨機變裝/整套裝扮+配色/髮型/膚色/髮色/頭戴/眼鏡/嘴巴/手持;
 *     表情+眼睛、上衣/褲/鞋 頁籤移除(以全顆頭+整身取代;資料與舊渲染保留註解·誤刪是大忌);
 *     背景/名片語錄頁籤暫移出選單(cfg.bg/q 照常渲染·日後可復原);全部重置改標題列「重來」鈕
 *   ⑨全部件玩家可調 XY 位置(cfg.pos 每件 [dx,dy]·±100px·右側上下左右按鍵每按±1)
 *   ⑩(2026-07-20 第二輪)頭飾 10 款 + 眼鏡 10 款 + 嘴部飾品 9 款(prop 定位引擎:
 *     單張道具圖依 AVATAR_HEAD_GEO 頭部實測幾何自動對位四體型·玩家再用 XY 微調);
 *     嘴巴分頁加「嘴部飾品」分類(cfg.macc·不因整頭件隱藏·口罩/奶嘴等疊任何頭上)
 *   ⑪GM 上鎖通道:gameConfig/avatarLocks(雲端·僅 GM 可寫·登入者可讀·免改 rules);
 *     管理員在造型工房各選項旁直接 🔓/🔒 切換;被鎖款式玩家須有 avatarCard.unlock
 *     帳本(未來成就/購買/抽取入帳通道)才可用;管理員一律可選(測試用)
 *   ⑫(2026-07-20 第三輪)造型小屋背景動畫連續輪播加 0.5 秒淡出/淡入轉場
 *     (loop 循環接點前 0.5s 淡出·跳回開頭淡回·切換更自然;初載淡入同步改 0.5s)
 *   ⑬(2026-07-20 第四輪)眼鏡鏡片雙版:img=白鏡片原圖 / clearImg=鏡片透明(透出眼睛),
 *     眼鏡頁「鏡片樣式」開關切換(cfg.glsClear·預設透明·墨鏡單版不受影響)
 *   ⑭(第四輪)所有飾品(頭戴/眼鏡/嘴飾)可調尺寸:每按 ±1%·上限 ±50%
 *     (存 cfg.pos[key][2]·prop 件對自身中心縮放·legacy 全畫布件以瞳孔中線為軸)
 *   ⑮(2026-07-20 第五輪)老師實機七修:
 *     修1 雙劍士裝移正女童分頁(新切件不在 repo→改掛 v4.60 舊件) 修2 少年預設頭改
 *     boy_uniform_head+藍洋裝/閃電魔法裝穿著中鎖髮型(lockHair·守門+提示條) 修3 染髮根治:
 *     (a)瀏海方框=眼框整塊排除改「眼似像素」才排除 (b)身件落髮=套裝掛 hairRef 參考色
 *     (離線由頭件冠部實測·距離<44 視為頭髮·紫電/細劍士撞衫色不掛) 修4 黑框眼鏡破檔停用
 *     修5 kidboy_shaggy 實為少年圖→移少年分頁另立款 修6 水水魔法裝 404→改掛 aquamage 舊件
 *     +俏馬尾移男童分頁+接線 repo 既有 curlybob/hime 女童新髮 修7 全選單按鈕/字級放大
 *   ⑯(2026-07-20 第九輪)四體型基礎素體全面換新(力行運動服版):老師四張原圖經
 *     去背→眼錨正規化(眼中線/足底對齊既有基準)→髮域偵測→下巴弧底切線(頭=髮域∪
 *     y<=chinCut 含完整下巴輪廓零脖子;身=非髮∧y>=chinCut−15·15px 重疊帶含完整脖子)
 *     產出 body_head/body_torso ×4 同名覆蓋;P.body headImg 改回 body_head_X(新圖含
 *     瀏海髮型);AVATAR_HEAD_GEO 依新素體實測更新;hhRef 換新頭髮參考色(黑髮)
 * 版本: v4.63.1(2026-07-20)
 *
 * ★ v4.63.1 — 造型工房 BGM(老師 2026-07-20):
 *   進造型工房自動播放 自訂角色名片.m4a(與名片共用 audio#bgm-avatar-card)·
 *   離開工房(離開鈕→_avatarPanelClose 統一關閉)淡出並切回原場景 BGM(關卡首頁= bgm-menu-01)·
 *   iPad 舊 Safari 首播保險:點擊授權內先以音量 0 同步 play 解鎖元素·再交 bgmFadeTo 淡入·
 *   名片 BGM 加 _avCardStartedBgm 旗標:工房曲在播時開/關名片不重起也不誤停
 *
 * ★ v4.62.0 — 自訂角色系統優化(老師 2026-07-19 四需求):
 *   ①名片專屬 BGM:開名片切入 自訂角色名片.m4a(audio#bgm-avatar-card 在 index.html·
 *     bgmFadeTo 淡入)·關名片淡回原曲(_avatarCardClose 統一關閉·染色重繪不斷音)
 *   ②造型工房全螢幕動態影片背景 自訂角色動態背景.mp4(比照寵物小屋:z-index:-1·
 *     muted autoplay playsinline·onloadeddata 淡入/onerror 露出漸層底·brightness 0.55 保文字可讀)
 *   ③特寫(放大)改「只放大人物·背景尺寸不變」:PNG 路徑 viewBox 維持全幅·
 *     人物圖層包 <g transform=scale+translate> 群組映射特寫矩形(_pRect)·背景層在群組外全幅鋪滿;
 *     名片同款構圖一併生效;legacy SVG 路徑(無背景層)維持舊 viewBox 裁切
 *   ④「全部重置」確認框由瀏覽器 confirm 改遊戲內建風格視窗 _avShowConfirm(樣式同面板·✅確定/✖取消)
 * 版本: v4.61.0(2026-07-18)
 *
 * ★ v4.61.0 — 面板改版(老師 2026-07-18 三需求):
 *   ①右側選單十項直式重排(由上而下):換身體(體型獨立置頂)/隨機組合(act)/
 *     套裝 頭+身體(整套+整頭+整身)/膚色/表情+瞳色/髮型+髮色(髮型款式重新開放)/
 *     服裝+配色/手持(日後開放 wip)/背景/名片語錄(保留)/全部重置(act);
 *     選單欄改直式(左預覽·右=選單欄+選項區並排);隨機組合=當前體型可用款亂數
 *     三模式(整套/頭身混搭/自由搭配)+顏色全隨機;全部重置=造型回預設(體型/座右銘保留·有確認框)
 *   ②預覽 放大/縮小 鈕:放大=等比例上半身特寫(胸部以上+完整頭部·viewBox 裁切·看清瞳色);
 *     名片(=戰鬥卡片預覽圖)改用同款特寫構圖(含所選背景)
 *   ③拆層隱藏(v4.60.0 已實裝·重申):素體頸線拆 head/torso,整頭→隱藏素體頭,
 *     整身→隱藏素體身(hideHead/hideBody 抑制規則不變)
 * 版本: v4.60.1(2026-07-18)
 *
 * ★ v4.60.1 — 老師實機測試兩 BUG 修復:
 *   ①「只有少年體型/換臉換身體整頁空白」根治:_avRenderOpts 與 _avatarIsUnlocked
 *     直接 P[cat] 查表,但頁籤 cats 用短名 gls/sh(正確鍵 glasses/shoe)→
 *     undefined.length THROW 整頁不渲染(v4.57 簡化頁籤即存在·v4.58.1 原版重現確認)
 *     → 補 cat→P 鍵映射 + 查無分類跳過防呆
 *   ② 眼白變透明:素材管線去背「封閉背景塊清除」把含灰陰影的眼白誤判棋盤格清掉
 *     → 去背加臉區保護(上42%高·中央64%寬保護區)·12 整套+24 拆件全部重產
 *     (素材檔更新·本檔僅版號與①修正)
 * 版本: v4.60.0(2026-07-18)
 *
 * ★ v4.60.0 — 自訂角色大優化(老師六大系統裁決·管理員測試):
 *   ① 全套換裝(P.full·v4.59.0)保留:隱藏基礎圖整張取代
 *   ② 整頭造型(P.headfull·新):脖子以上整頭(髮+五官)一起換·素體拆層後真正隱藏素體頭,
 *      同時隱藏 髮型層+五官替換件(眉/眼/鼻/嘴);眼鏡/帽/耳等配件照常疊加
 *   ③ 整身造型(P.bodyfull·新):脖子以下整身換·隱藏素體身+上衣/下衣/襪/鞋圖層
 *   ④ 素體拆層(裁決一乙):body_head_{bt}.png + body_torso_{bt}.png(頸線切割·頭件下蓋 6px
 *      蓋接縫·重組與原素體逐像素一致);P.body 各體型加 headImg/torsoImg
 *   ⑤ 換色引擎改「上層渲染」(裁決二):膚/瞳/眉/髮/服裝配色 全部改對「玩家套用後的
 *      可見圖層」做選擇性染色(_avatarTintPiece:膚色域/眼框虹膜/眉框/頸上非膚=髮/
 *      頸下非膚=服裝),取代只染基礎圖(基礎圖被取代時染了沒用);
 *      無任何取代件時維持既有 _avatarComposeBody 整體路徑(零回歸)
 *   ⑥ 服裝配色 clothC(裁決三乙·新):非膚色像素選擇性染·皮膚永遠排除可再調膚色;
 *      適用 整套/整身/素體運動服/上衣/下衣/鞋 圖層;新色票 AVATAR_PALETTES.cloth 16 色
 *   ⑦ 換髮型系統先隱藏(裁決四):頁籤移除髮型款式選單(P.hair 完整保留·cfg.hair 照常
 *      渲染·髮色 hairC 保留可用·以後優化再開)
 *   ⑧ 背景更換(P.bg·新):現有遊戲場景圖 14 選項(台灣/日本/埃及/小屋/至寶星空),
 *      渲染最底層 360×480 slice 滿版
 *   衍生素材:12 套裝各拆 整頭件 headfull_{en}_{bt}.png + 整身件 bodyfull_{en}_{bt}.png
 *   (頸線切割·頭件連通過濾去殘片);長髮款頭件之長髮垂落段歸屬限制見各款註記
 *   ★ 頸線位置修正(老師指正):初版誤用 ROI 參數(242/243/284/268=胸口)裁切,
 *     重測解剖頸線(輪廓最窄列)= boy117/girl121/kidboy159/kidgirl153,全素材重裁;
 *     並發現 META 舊 eye/brow 框整組錯位(落點在頸部)→ 新增實測 eye2/brow2,
 *     素體染色引擎與部件染色引擎皆改用實測框(素體瞳/眉染色疑一直靜默失效,一併修復)
 * 版本: v4.59.0(2026-07-18)
 *
 * ★ v4.59.0 — 整套造型系統(整張取代基礎圖·管理員測試):
 *   - 新分類 P.full「整套造型」(換身體頁籤·cfg.full·id0=無 自由搭配):
 *     選擇整套造型時「隱藏素體基礎圖」,直接以整張 fullbody 素材取代(老師裁定),
 *     其餘圖層(髮型/眼鏡/帽子/手持等)照常疊加,玩家可自行搭配或保留預設
 *   - 首批 12 件素材(504×720 同素體規格·頭頂腳底已對齊素體幾何·切換不跳動):
 *     劍士系列 4(輕裝大劍士=男童/華麗細劍士=少女/重裝鎧甲劍士=少年/俏麗雙劍士=女童)
 *     魔法師系列 4(水藍=女童/紫電=少女/赤紅=少年/翠綠=男童)
 *     日式和服 1 款四體型齊全;缺體型格 null 佔位該體型自動隱藏(沿用 v4.58.0 機制)
 *   - 素材檔名 fullbody_{en}_{body}.png 放 avatar_parts/;名稱雙版(鐵律 1.232)
 * 版本: v4.58.1(2026-07-18)
 *
 * ★ v4.58.1 — 老師實測修正:①棋盤格裁切根治(aligned 圖透明背景匯出成灰白棋盤格被
 *   當髮件抽入 → remove_bg 加「中灰低飽和全域清除」+小連通塊精修,八款問題髮型
 *   [刺頭/超長髮/中分/大馬尾/公主頭/制服/精靈長髮/雙馬尾]四體型殘留降 <0.2%)
 *   ②預覽立繪放大至 80vh(PC+iPad 同步·左欄 flex 46%/max 640)③體型幼兒(男)/(女)
 *   →男童/女童 ④換身體頁加「手持」分類復原(held·素材待補顯繪製中)⑤名片語錄→座右銘
 * 版本: v4.58.0(2026-07-18)
 *
 * ★ v4.58.0 — 差異法乾淨素材 122 件正式接線(管理員測試)
 *   - 素材來源:老師人眼對位 aligned 圖 × 四批「差異法抽件」(等比零拉長;
 *     髮件=光頭素體之上完整整頭;服裝件完全覆蓋素體;皆經老師預覽流程)
 *   - 髮型 20 款掛檔:id0 短髮/id2 雙馬尾/id3 自然長髮(缺少年)/id4 妹妹頭/id5 刺蝟頭/
 *     id6 高馬尾/id7 中捲/id10 低馬尾/id11 超長直髮/id12 中分/id13 大馬尾/id14 公主頭/
 *     id15 制服頭/id16 精靈捲/id17 旁分/id18 雙辮子(少女)/id19 油頭(少年)/
 *     id20 側馬尾(幼女)/id21 西瓜頭(幼男)/id22 中等長髮(少年·新增)
 *   - 眼 6 款(id3/4/5/10/11/12)、嘴 2 款(id10/11·少年無件)、眼鏡 id4、精靈耳 id1(解鎖)、
 *     上衣 id10 白T+套裝 id11 制服/id12 藍長裙(少女)/id13 西裝(少年)/id14 小洋裝(幼女)/
 *     id15 吊帶裝(幼男)、下衣 id10 牛仔褲、鞋 id10 帆布鞋
 *   - 缺體型格以 null 佔位:PNG 模式清單過濾改「依當前體型判定」(_avImgFor per-body),
 *     缺格款於該體型自動隱藏;j===0 預設款永遠顯示(=素體內建外觀,
 *     top/btm/shoe id0 更名 預設運動服/預設運動短褲/打赤腳)
 *   - 頁籤:換髮型(髮型+髮色)/換臉(眼+瞳色+嘴+眼鏡+耳朵+眉色)/
 *     換身體(體型+膚色+上衣套裝+褲子+鞋子)/名片
 *   - 未接線待補:mouth id0 微笑嘴(無件維持 _offImg)、shoe id11/12(無件)、
 *     幼女小洋裝為同色系稀疏件(老師測試判定去留)
 * ★ v4.57.0 — 老師指示:自訂角色大幅簡化為三大類「換髮型/換臉/換身體」+ 名片語錄
 *   - 背景:舊管線(batch2/3)產出的服裝/配件/表情素材對位品質未達標,老師全數退回;
 *     僅四款基礎髮型(清爽短髮/雙馬尾/自然長髮/高馬尾)以「人眼對位+差異法」重抽通過
 *   - 頁籤簡化:服裝/配件/耳角翅尾/手持 四頁籤停用(舊定義保留於註解,素材到位可復原)
 *   - 素材停用手法:壞件的 img/fImg 鍵改名 _offImg/_offFImg(資料原地保留、渲染與
 *     PNG 模式清單自動忽略;絕不刪除 — 誤刪是大忌)。停用清單:
 *     髮型 id4/7/10~21、眼 id3/4/5/10/11/12、嘴 id0/10/11、耳 id1(重新上鎖)、
 *     眼鏡 id4、上衣 id10~15、下衣 id10、鞋 id10~12
 *   - 保留掛檔:髮型 id0/2/3/6 的 fImg(檔名 hair_{short,twin,long,pony}_{體型}.png,
 *     待老師將差異法乾淨件改名後上傳 avatar_parts/ 即生效)
 * ★ v4.55.5 — 老師 20 張變體圖第三批:8 套造型 76 件 PNG 部件(× 四體型)
 *   - 髮型 7 款:id15 學生制服短髮、id16 精靈金色長捲、id17 斯文旁分頭、id18 雙辮子髮、
 *     id19 紳士油頭、id20 單側俏馬尾、id21 西瓜皮短髮(fImg 四體型;SVG 後備借近似路徑)
 *   - 眼神:id12 高傲自信眼(含挑眉,精靈配套;含膚色補丁層)
 *   - 耳朵:id1 精靈長耳掛 PNG 並解鎖(原 SVG 保留後備)
 *   - 眼鏡:id4 經典黑框眼鏡(PNG 四體型)
 *   - 上衣 6 款:id10 白T恤、id11 學生制服套裝、id12 藍色連身長裙、id13 紳士西裝、
 *     id14 粉紅小洋裝、id15 吊帶短褲裝(洋裝/西裝/吊帶=連身整套佔上衣槽)
 *   - 下衣:id10 休閒牛仔褲;鞋 3 款:id10 帆布鞋、id11 學生皮鞋襪、id12 黑亮皮鞋
 *   - 渲染行:襪/鞋/下衣/上衣/耳/眼鏡 img 同步套 _avImgFor(支援四體型陣列)
 *   - 素材說明:制服/便服/精靈/眼鏡款為四體型原生;長裙/西裝/洋裝/吊帶為單體型
 *     跨體型幾何合成(肩寬+頸地比映射),品質次於原生,可日後補生成替換
 * ★ v4.55.4 — 老師 12 張變體圖第二批:髮型 3 款 + 眼 3 款 + 嘴 3 款(× 四體型 PNG)
 *   - 髮型:id12 中分清爽短髮、id13 飄逸大馬尾、id14 公主頭髮辮(fImg 四體型;
 *     SVG fallback 借用近似既有路徑:中分←旁分、大馬尾←高馬尾、公主頭←妹妹頭)
 *   - 眼神:id3 瞇瞇笑眼掛 img(素材化);新增 id10 自信神采眼、id11 柔弱水汪眼
 *   - 嘴型:id0 開心微笑掛 img;新增 id10 得意露齒笑、id11 委屈抿嘴
 *   - 眼/嘴部件均內建「膚色補丁層」精準蓋住素體原五官(素體眼線/眉/嘴不外露)
 *   - 渲染行:眉/鼻/嘴 img 同步套 _avImgFor(v4.55.3 只有眼有)
 *   - 素材:本批衣服與耳朵與素體同款同色(變體圖以原素體生成)→ 無新服裝/耳件
 * ★ v4.55.3 — 新髮型 4 款 + 眼神部件 2 款(× 四體型 PNG)
 *   - 髮型:齊瀏海妹妹頭(id4)掛 fImg;id7 更名「自然中捲髮/捲捲頭」並解鎖掛 fImg;
 *     新增 id10 低馬尾、id11 超長直髮(PNG 主打,SVG 後備借既有路徑)
 *   - 刺蝟頭(id5)PNG 版經評估後不採用,維持原 SVG 造型(PNG 模式清單自動隱藏)
 *   - 眼神:P.eye id5 銳利鳳眼=冷酷眼睛、id4 半月垂眼=溫柔眼睛(img 四體型陣列,
 *     渲染行以 _avImgFor 依體型解析;部件含蓋住素體原眼所需的小範圍膚色)
 *   - 已知限制:眼神部件不吃膚色/瞳色染色(素材原色);髮型部件不受影響
 * ★ v4.55.2 — 髮型 PNG 素材上線(短髮/長髮/高馬尾/雙馬尾 × 四體型)
 *   - P.hair id0/2/3/6 掛 fImg 陣列(依體型 [boy,girl,kidboy,kidgirl] 取檔)
 *   - _hairLayer 支援 fImg/bImg 為「單檔字串」或「四體型陣列」(_avImgFor 解析)
 *   - id3 更名「自然長髮」(素材為自然垂落長髮,非僅及腰直髮)
 *   - 素體 v2:輕薄內衣 → 運動服(少年/幼男=淡藍、少女/幼女=粉紅,T恤+及膝短褲)
 *     圖檔同名覆蓋(body_*.png),臉部五官/眼瞳ROI 完全未動,AVATAR_BODY_META 免調
 * ★ v4.55.0 — 全新檔案:主角捏臉系統 + 名片(Phase 1)
 *   內容:
 *     1. AVATAR_PALETTES — 膚色 8 / 髮色 16 / 瞳色 12 色票
 *     2. AVATAR_PARTS    — 全部件 SVG 庫(臉10/髮10/眉10/眼10/鼻10/嘴10/
 *                          耳7/角5/翅5/尾7/手持11/帽4/鏡4/鍊4/鐲4/披風4/
 *                          上衣10/下衣10/鞋10/體型4)
 *     3. _avatarRenderSVG — 由 cfg 組裝全身立繪(Q 版二次元卡通風)
 *     4. _avatarOpenPanel — 全螢幕客製化面板(仿好友面板 overlay 模式)
 *     5. _avatarOpenCard  — 社交名片彈窗(自己預覽 / 好友名單查看共用)
 *     6. 雲端存取 — avatarCard 整包存 players/{uid} 主檔(merge:true,
 *                   照 representativeHero 模式;好友經 _fbLoadFriend 免費讀到)
 *   設計原則:
 *     - 鐵律 1.232:所有 UI 說明文字皆備 cute(精簡)/premium(原文)雙版,
 *       依 window._artStyle 分流(部件「名稱」為專有名詞雙版同文亦逐欄標注)
 *     - 特殊款 lock:{t:'soon'} = 「主線劇情敬請期待」→ Phase 2 接真條件;
 *       avatarCard.unlock 陣列為未來解鎖帳本(GM 可補發)
 *     - 零 optional chaining(?.);零 ASCII 單引號進字串字面值內文
 *     - SVG 色彩用佔位字串 __SK__/__HC__/__EC__ 於渲染時替換(防呆最穩)
 *     - 寫雲端僅在玩家按「儲存造型」時單次觸發(天然節流,無高頻寫入)
 * ============================================================ */
(function(){
'use strict';

window.AVATAR_DB_VERSION = 'v4.95.2';   /* ★ v4.95.2(2026-07-25)根治服裝染色「換色不變/整片平塗」:染色快取鍵函式 _avPieceKey(imgFile,kind,cfg) 被 v4.95.0 pieceMeta 的同名 _avPieceKey(cat,id) 覆蓋→鍵不含 clothC→回舊快取;改名 _avTintPieceKey 解衝突·bump 破 ?v= 快取 ｜ ★ v4.95.1 服裝染色引擎改 HSL 保明暗重著色 ｜ ★ v4.95.0 新增 16 髮型頭件+8 便服身件+管理員命名/移除通道 */

/* ── 雙版文字小工具(鐵律 1.232) ── */
function _avT(prem, cute){
  var isCute = (typeof window._artStyle !== 'undefined' && window._artStyle === 'cute');
  return isCute ? cute : prem;
}

/* ════════════════════════════════════════
 * 1. 色票
 * ════════════════════════════════════════ */
window.AVATAR_PALETTES = {
  skin: ['#ffe3cf','#ffd6b8','#f5c9a5','#eab98f','#d99e6f','#b97a4e','#8f5a38','#f9e0e6'],
  hair: ['#3a2a24','#111318','#6b4a2f','#a5713d','#d9a441','#f2d478','#b8412f','#e2603f',
         '#7a3fa0','#4457c9','#3f8fd4','#54b98a','#3f7d4a','#d45a8f','#c9ccd4','#f5f0e6'],
  eye:  ['#5a3d2b','#2b2b33','#3f6fd4','#2e9e7a','#c9433a','#8a4fd4','#d4913f','#3fa9d4',
         '#d45a9e','#6b7a3f','#8a8f99','#d4b23f'],
  /* ★ v4.60.0 服裝配色(idx0=原本的顏色不染) */
  cloth:['#ffffff','#c9433a','#e2703f','#e8c23f','#54b98a','#2e8b8b','#3f6fd4','#2b3a6b',
         '#8a4fd4','#d45a8f','#8a5a2f','#22222a','#f5f0e6','#8a8f99','#d4a441','#b8c4d4']
};

/* ★★ v4.82.0(2026-07-23)隱藏色票機制 — 移除最深膚色 skin[6]=#8f5a38(永久設計決策)
 *   【為何移除】染色引擎 _avatarTintPiece 的膚色判定帶明度門檻 v>0.60,臉部陰影與線稿旁的
 *     膚色像素(v<=0.60)不被視為膚色 → 不染 → 保留原本的淺膚色。淺膚色時色差小看不出來;
 *     換成最深膚色,這些漏染像素就變成「滿臉淺色雜點」(實測 boy_shaggy_head.png:
 *     膚色色相域 3146px 中有 143px[4.5%] 落在 0.42~0.60 漏染,集中在臉部陰影與髮際線)。
 *   【★ 關鍵設計決策·日後沿用】採「陣列原地保留 + UI 不渲染 + 已選到自動退回鄰近色」,
 *     ★ 絕不直接 splice ★ —— 因為 cfg.skin 存的是「索引值」,真刪會讓整排索引位移:
 *     舊存檔 skin=7(粉白 #f9e0e6)會指到不存在的位置、skin=6 會突然變成粉白色,
 *     等於默默改掉大家已存好的膚色。誤刪是大忌。
 *   【涵蓋四條路徑】① 選單不渲染 ② 主渲染器 _col ③ 兩個染色引擎 skinT ④ 隨機變裝。
 *   ★ 未來若要再隱藏其他色票,只要把索引加進 _AV_HIDDEN_COLORS 即可,不必動 UI 與渲染。
 *   ★ 既有限制備忘:若日後想加回深膚色,需先把 _avatarTintPiece 的明度門檻放寬
 *     (實測 0.42 可明顯改善),而不是直接加色票。 */
window._AV_HIDDEN_COLORS = { skin: [6] };
window._avColorHidden = function(cat, idx){
  try{
    var arr = window._AV_HIDDEN_COLORS[cat];
    if(!arr) return false;
    for(var i = 0; i < arr.length; i++){ if(arr[i] === (idx|0)) return true; }
  }catch(_e){}
  return false;
};
/* 已選到被隱藏色 → 退回「前一個可用索引」(往下找,找不到就回 0) */
window._avColorFallback = function(cat, idx){
  var i = idx|0;
  if(!window._avColorHidden(cat, i)) return i;
  for(var j = i - 1; j >= 0; j--){ if(!window._avColorHidden(cat, j)) return j; }
  return 0;
};

/* ════════════════════════════════════════
 * 2. 部件庫
 *    每款 = { id, n(premium 名), ns(cute 名), svg 或 f/b(前後層), lock }
 *    lock: null=免費 | {t:'soon'}=主線敬請期待(Phase 2 接條件)
 *    色彩佔位:__SK__ 膚 / __HC__ 髮 / __EC__ 瞳 / __LN__ 線條
 * ════════════════════════════════════════ */
var LN = '#4a3438'; // 統一描邊色

/* ════════════════════════════════════════
 * ★ v4.55.0 PNG 部件管線(老師供圖模式)
 *   - 老師以「同構圖基準人物」生成素體與變體圖 → 去背後全畫布圖層疊放,
 *     同體型共用一組 transform → 部件自動對齊,零手工定位
 *   - AVATAR_IMG_TF:各體型在遊戲畫布(360×480)的置入參數
 *     (基於原圖 1049×1499 座標系;地面線 y=462;幼兒縮 85%)
 *   - _AVATAR_PNG_MODE=true:渲染只疊「有 img 的部件」,SVG 部件庫整套保留為
 *     fallback(要切回 SVG 版把此旗標改 false 即可)
 *   - 部件圖檔放 repo 的 avatar_parts/ 資料夾(相對路徑,與 Pages 部署同源)
 * ════════════════════════════════════════ */
window._AVATAR_PNG_MODE = true;
var AVATAR_IMG_BASE = './avatar_parts/';
var AVATAR_IMG_TF = {
  0: { x:26.1, y:33.6,  w:314.7, h:449.7 },  /* 少年 */
  1: { x:23.7, y:32.7,  w:314.7, h:449.7 },  /* 少女 */
  2: { x:47.7, y:95.3,  w:267.5, h:382.2 },  /* 幼兒男 */
  3: { x:47.7, y:100.7, w:267.5, h:382.2 }   /* 幼兒女 */
};
function _imgLayer(imgFile, tf){
  if(!imgFile || !tf) return '';
  var u = AVATAR_IMG_BASE + imgFile + '?v=' + (window.AVATAR_DB_VERSION || '');   /* ★ v4.64.0 破快取(素體/部件同名更新即生效) */
  return _imgLayerSrc(u, tf);
}
function _imgLayerSrc(src, tf){
  if(!src || !tf) return '';
  src = (window._lxpsPngAlt ? window._lxpsPngAlt(src) : src);   /* ★ v5.655.0 PNG 瘦身:SVG <image> 沒有 error 備援 ⇒ 先換成 .webp/.jpg */
  return '<image href="' + src + '" xlink:href="' + src + '" x="' + tf.x + '" y="' + tf.y
    + '" width="' + tf.w + '" height="' + tf.h + '" preserveAspectRatio="xMidYMid meet"/>';
}

/* ════════════════════════════════════════
 * ★ v4.55.1 PNG 指定部位換色引擎(老師需求:髮色/眉色/膚色/瞳色)
 *   原理:canvas 逐像素「色域 + ROI」雙重過濾 → 亮度映射(保留陰影高光層次)
 *   - 膚色:全圖膚色域(橘域 H10-46・中低飽和・高明度,含陰影膚)
 *   - 瞳色:眼睛 ROI 內的虹膜棕(排除描邊 V<0.34 與眼白高光 S<0.24)
 *   - 眉色:眉毛 ROI 內的深棕
 *   - 髮色:髮型為獨立圖層 → 整層亮度染色(_avatarTintLayer,髮型素材加入即生效)
 *   色票 idx 0 = 「原本的顏色」(不染,直接用原圖,零成本)
 *   快取:同 (體型,膚,瞳,眉) 組合只算一次(dataURL);染色非同步,
 *   首繪先出原色、完成後自動重繪(iPad 一次 ~50-100ms)
 *   AVATAR_BODY_META 座標系 = 部件圖檔原生 504×720
 * ════════════════════════════════════════ */
var AVATAR_BODY_META = {
  /* ★ v4.60.0 實測修正(老師指正裁切位置錯誤後全面重測):
   *   neck=頸部最窄列(素體輪廓寬度實測:boy寬35/girl28/kidboy36/kidgirl33);
   *   eye2/brow2=素體「實測」瞳孔/眉毛框(深色blob對定位)——
   *   ⚠ 發現原 eye/brow 座標整組錯位(boy eye 寫 y100-150 實際瞳孔在 y62-86,
   *   落點是頸部!)→ 素體瞳色/眉色染色疑似一直靜默失效;兩引擎改用 eye2/brow2
   *   (帶 ||fallback 舊值),舊 eye/brow 保留原值不刪(誤刪是大忌·供老師比對) */
  /* ★ v4.64.0 neck2 = 頭身新切法「顎線」(2026-07-19 定稿:boy118/girl125/kidboy165/kidgirl157·
   *   頸頂=chin−15 重疊帶);染色頸線分界與特寫裁切改用 neck2||neck,舊 neck 保留(誤刪是大忌) */
  0: { sbv:0.98, eye:[196,100,296,150], brow:[196,80,296,102], eye2:[213,62,281,86],  brow2:[213,36,281,60],  neck:117, neck2:118 },  /* 少年 */
  1: { sbv:0.99, eye:[192,110,308,164], brow:[196,88,304,112], eye2:[215,69,287,97],  brow2:[215,43,287,67],  neck:121, neck2:125 },  /* 少女 */
  2: { sbv:0.99, eye:[182,120,320,192], brow:[186,96,316,122], eye2:[205,91,297,128], brow2:[205,63,297,89],  neck:159, neck2:165 },  /* 幼兒男 */
  3: { sbv:0.99, eye:[180,124,318,198], brow:[184,98,314,126], eye2:[207,90,295,124], brow2:[207,62,295,88],  neck:153, neck2:157 }   /* 幼兒女 */
};
/* ★ v4.64.0 頭部實測幾何(504 座標·由新切法 body_head_×4 alpha bbox 實測)—
 *   prop 定位引擎用:cx=頭中線 / top=頭頂 / eyeY=瞳孔中線(META eye2 中點)/ headW=頭寬;
 *   下巴線用 META.neck2。帽=頭寬×倍率·帽底停在頭高 1/3;眼鏡=頭寬×1.06 對瞳孔中線;
 *   嘴飾=對嘴部(眼→下巴 60% 處)。玩家可再用 XY 微調(cfg.pos)。 */
var AVATAR_HEAD_GEO = {
  0: { cx:247, top:4, eyeY:74, headW:95 },   /* 少年(★第九輪:力行運動服新素體實測·含髮) */
  1: { cx:251, top:4, eyeY:83, headW:105 },   /* 少女 */
  2: { cx:251, top:22, eyeY:110, headW:116 },   /* 男童 */
  3: { cx:251, top:19, eyeY:107, headW:120 }    /* 女童(側馬尾偏斜·寬取中位法) */
};
/* ★ 2026-12-24 畫面右邊那隻手的手掌中心(504 座標,四體型素體實測) */
var AVATAR_HAND_GEO = { 0:{ x:327, y:386 }, 1:{ x:329, y:372 }, 2:{ x:334, y:390 }, 3:{ x:331, y:390 } };
var _avTintCache = {};function _avHex2Rgb(hx){
  return [parseInt(hx.slice(1,3),16), parseInt(hx.slice(3,5),16), parseInt(hx.slice(5,7),16)];
}
window._avatarNeedTint = function(cfg){
  return ((cfg.skin|0) > 0) || ((cfg.eyeC|0) > 0) || ((cfg.browC|0) > 0);
};
function _avatarTintKey(cfg){
  return 'b' + cfg.body + '|' + (cfg.skin|0) + '|' + (cfg.eyeC|0) + '|' + (cfg.browC|0);
}
/* 亮度映射:ratio<=1 → 目標色×ratio(陰影);ratio>1 → 向白提亮(高光) */
function _avMapC(t, ratio){
  if(ratio <= 1) return t * ratio;
  var k = (ratio - 1) * 1.8; if(k > 1) k = 1;
  return t + (255 - t) * k;
}
window._avatarComposeBody = function(cfg, cb){
  var key = _avatarTintKey(cfg);
  if(_avTintCache[key]){ cb(_avTintCache[key]); return; }
  var bodyDef = P.body[(cfg.body >= 0 && cfg.body < P.body.length) ? cfg.body : 0];
  if(!bodyDef || !bodyDef.img){ cb(null); return; }
  var meta = AVATAR_BODY_META[cfg.body] || AVATAR_BODY_META[0];
  var PAL = window.AVATAR_PALETTES;
  var doSkin = (cfg.skin|0) > 0, doEye = (cfg.eyeC|0) > 0, doBrow = (cfg.browC|0) > 0;
  var skinT = doSkin ? _avHex2Rgb(PAL.skin[(window._avColorFallback ? window._avColorFallback('skin', cfg.skin) : cfg.skin)]) : null;
  var eyeT  = doEye  ? _avHex2Rgb(PAL.eye[cfg.eyeC])  : null;
  var browT = doBrow ? _avHex2Rgb(PAL.hair[cfg.browC]) : null;  /* 眉色共用髮色票 */
  var img = new Image();
  img.onload = function(){
    try{
      var W2 = img.naturalWidth, H2 = img.naturalHeight;
      var sc = W2 / 504;  /* 圖檔若非 504 寬,ROI 等比換算 */
      var cv = document.createElement('canvas'); cv.width = W2; cv.height = H2;
      var ctx = cv.getContext('2d'); ctx.drawImage(img, 0, 0);
      var d = ctx.getImageData(0, 0, W2, H2), px = d.data;
      var _eyeB = meta.eye2 || meta.eye, _browB = meta.brow2 || meta.brow;   /* ★ v4.60.0 改用實測框(舊框錯位) */
      var ex1=_eyeB[0]*sc, ey1=_eyeB[1]*sc, ex2=_eyeB[2]*sc, ey2=_eyeB[3]*sc;
      var bx1=_browB[0]*sc, by1=_browB[1]*sc, bx2=_browB[2]*sc, by2=_browB[3]*sc;
      var sbv = meta.sbv;
      for(var i=0;i<px.length;i+=4){
        if(px[i+3] < 10) continue;
        var r=px[i]/255, g=px[i+1]/255, b=px[i+2]/255;
        var mx=Math.max(r,g,b), mn=Math.min(r,g,b), dd=mx-mn;
        var v=mx, s=(mx>0)?dd/mx:0, h=0;
        if(dd>0){
          if(mx===r) h=60*(((g-b)/dd)%6);
          else if(mx===g) h=60*((b-r)/dd+2);
          else h=60*((r-g)/dd+4);
          if(h<0) h+=360;
        }
        var p=(i/4)|0, y=(p/W2)|0, x=p-y*W2;
        var T=null, ratio=0;
        if(doSkin && h>10 && h<46 && s>0.06 && s<0.52 && v>0.60){
          T=skinT; ratio=v/sbv;
        } else if(doEye && x>=ex1 && x<ex2 && y>=ey1 && y<ey2
                  && h>4 && h<52 && s>0.24 && s<0.8 && v>0.34 && v<0.82){
          T=eyeT; ratio=v/0.55;
        } else if(doBrow && x>=bx1 && x<bx2 && y>=by1 && y<by2
                  && h>4 && h<52 && s>0.2 && v>0.10 && v<0.68){
          T=browT; ratio=v/0.38;
        }
        if(T){
          if(ratio>1.6) ratio=1.6;
          px[i]   = _avMapC(T[0], ratio);
          px[i+1] = _avMapC(T[1], ratio);
          px[i+2] = _avMapC(T[2], ratio);
        }
      }
      ctx.putImageData(d, 0, 0);
      var url = cv.toDataURL('image/png');
      _avTintCache[key] = url;
      cb(url);
    }catch(e){ console.warn('[avatar] 染色失敗(改用原圖)', e); cb(null); }
  };
  img.onerror = function(){ cb(null); };
  img.src = AVATAR_IMG_BASE + bodyDef.img + '?v=' + (window.AVATAR_DB_VERSION || '');   /* ★ v4.64.0 破快取 */
};

/* 整層染色(髮型/任何單色系圖層):全部非透明像素亮度映射;baseV 預設 0.55 */
var _avLayerTintCache = {};
window._avatarTintLayer = function(imgFile, palHex, baseV, cb){
  var key = imgFile + '|' + palHex;
  if(_avLayerTintCache[key]){ cb(_avLayerTintCache[key]); return; }
  var T = _avHex2Rgb(palHex), bv = baseV || 0.55;
  var img = new Image();
  img.onload = function(){
    try{
      var cv = document.createElement('canvas');
      cv.width = img.naturalWidth; cv.height = img.naturalHeight;
      var ctx = cv.getContext('2d'); ctx.drawImage(img, 0, 0);
      var d = ctx.getImageData(0, 0, cv.width, cv.height), px = d.data;
      for(var i=0;i<px.length;i+=4){
        if(px[i+3] < 10) continue;
        var v = Math.max(px[i], px[i+1], px[i+2]) / 255;
        var ratio = v / bv; if(ratio > 1.6) ratio = 1.6;
        px[i]   = _avMapC(T[0], ratio);
        px[i+1] = _avMapC(T[1], ratio);
        px[i+2] = _avMapC(T[2], ratio);
      }
      ctx.putImageData(d, 0, 0);
      var url = cv.toDataURL('image/png');
      _avLayerTintCache[key] = url;
      cb(url);
    }catch(e){ console.warn('[avatar] 圖層染色失敗', e); cb(null); }
  };
  img.onerror = function(){ cb(null); };
  img.src = AVATAR_IMG_BASE + imgFile + '?v=' + (window.AVATAR_DB_VERSION || '');   /* ★ v4.64.0 破快取 */
};

var P = {};
window.AVATAR_PARTS = P;

/* ════════════════════════════════════════
 * ★ v4.60.0 部件選擇性染色引擎(裁決二:對「玩家套用後的可見圖層」上層渲染,
 *   染基礎圖沒用—基礎圖可能已被整套/整頭/整身件取代)
 *   kind 決定該件適用哪些染色規則(逐像素優先序:瞳 → 眉 → 膚 → 髮 → 服裝):
 *     'full'      整套造型件:瞳(眼框)+膚+髮(頸上非膚)+服裝(頸下非膚)
 *     'headfull'  整頭件:瞳(眼框)+膚+髮(非膚·眼框外)
 *     'bodyfull'  整身件:膚+服裝(非膚)
 *     'baseHead'  素體頭:瞳+眉+膚(拆層路徑·與 _avatarComposeBody 同規則)
 *     'baseTorso' 素體身:膚+服裝(=預設運動服可配色)
 *     'cloth'     上衣/下衣/鞋 圖層:服裝(非膚)
 *   膚色像素永遠排除於服裝/髮染色之外 → 玩家最後仍可獨立調膚色(裁決三乙)
 *   快取 dataURL;染色非同步,首繪先出原色、完成後自動重繪(同既有引擎模式)
 * ════════════════════════════════════════ */
var _avPieceTintCache = {};
function _avPieceNeedTint(kind, cfg){
  var dS=(cfg.skin|0)>0, dE=(cfg.eyeC|0)>0, dB=(cfg.browC|0)>0, dH=(cfg.hairC|0)>0, dC=(cfg.clothC|0)>0;
  if(kind==='full')      return dS||dE||dH||dC;
  if(kind==='headfull')  return dS||dE||dH;
  if(kind==='bodyfull')  return dS||dC;
  if(kind==='baseHead')  return dS||dE||dB;
  if(kind==='baseTorso') return dS||dC;
  if(kind==='cloth')     return dC;
  return false;
}
function _avTintPieceKey(imgFile, kind, cfg){
  return imgFile+'|'+kind+'|b'+(cfg.body|0)+'|'+(cfg.skin|0)+'|'+(cfg.eyeC|0)+'|'
    +(cfg.browC|0)+'|'+(cfg.hairC|0)+'|'+(cfg.clothC|0);
}
window._avatarTintPiece = function(imgFile, kind, cfg, cb, hairRefs){
  /* ★ v4.64.0(第五輪)修3b:hairRefs=該套裝落髮參考色 [[r,g,b],...](離線由頭件冠部實測)
   *   → 整身件(bodyfull)內「顏色貼近參考色且非膚」的像素(=垂落到衣服上的頭髮)一併染髮色
   * ★ v4.64.0(第七輪·老師指示)修3改版:頭件(headfull)染髮不用遮罩 — 規則=
   *   「與頭髮內部參考色相近(低容錯·距離<34)且避開眼似像素與深色邊線」即染髮色;
   *   臉部膚色因與參考色距離遠自然不染;參考色命中的像素也不被膚色/服裝配色波及 */
  var key = _avTintPieceKey(imgFile, kind, cfg) + (hairRefs ? '|hr' : '');
  if(_avPieceTintCache[key]){ cb(_avPieceTintCache[key]); return; }
  var PAL = window.AVATAR_PALETTES;
  var meta = AVATAR_BODY_META[cfg.body] || AVATAR_BODY_META[0];
  var uS=false,uE=false,uB=false,uH=false,uC=false, clothBelowNeckOnly=false, hairAboveNeckOnly=false;
  if(kind==='full'){ uS=true; uE=true; uH=true; uC=true; clothBelowNeckOnly=true; hairAboveNeckOnly=true; }
  else if(kind==='headfull'){ uS=true; uE=true; uH=true; }
  else if(kind==='bodyfull'){ uS=true; uC=true; }
  else if(kind==='baseHead'){ uS=true; uE=true; uB=true; }
  else if(kind==='baseTorso'){ uS=true; uC=true; }
  else if(kind==='cloth'){ uC=true; }
  var doSkin = uS && (cfg.skin|0)>0, doEye = uE && (cfg.eyeC|0)>0, doBrow = uB && (cfg.browC|0)>0;
  var doHair = uH && (cfg.hairC|0)>0, doCloth = uC && (cfg.clothC|0)>0;
  var doHairRef = (kind==='bodyfull') && hairRefs && hairRefs.length && (cfg.hairC|0)>0;   /* ★ 修3b */
  if(!doSkin && !doEye && !doBrow && !doHair && !doCloth && !doHairRef){ cb(null); return; }
  var skinT = doSkin ? _avHex2Rgb(PAL.skin[(window._avColorFallback ? window._avColorFallback('skin', cfg.skin) : cfg.skin)]) : null;
  var eyeT  = doEye  ? _avHex2Rgb(PAL.eye[cfg.eyeC])  : null;
  var browT = doBrow ? _avHex2Rgb(PAL.hair[cfg.browC]) : null;
  var hairT = (doHair || doHairRef) ? _avHex2Rgb(PAL.hair[cfg.hairC]) : null;   /* ★ 修3b:hairRef 路徑也要髮色目標 */
  var clothT= doCloth? _avHex2Rgb(PAL.cloth[cfg.clothC]) : null;
  /* ★ v4.95.1 服裝染色改「HSL 保明暗重著色」:先算目標服裝色的 H/S/L(色相·飽和·亮度·迴圈外一次)
   *   逐服裝像素 outL = 目標L×0.6 + 原像素視覺亮度×0.4(0.6 目標定調確保深色染得出·0.4 保留布料明暗立體感)
   *   套目標 H/S → 忠實染出玩家指定色;修正舊「目標色×(v/0.55) 亮度映射」對亮彩素材(v 0.66~0.99)沖白/失飽和/暖色被膚色判定漏染 */
  var clothH=0, clothS=0, clothL=0, _clHn=0;
  if(clothT){
    var _clr=clothT[0]/255, _clg=clothT[1]/255, _clb=clothT[2]/255;
    var _clmx=Math.max(_clr,_clg,_clb), _clmn=Math.min(_clr,_clg,_clb), _cld=_clmx-_clmn;
    clothL=(_clmx+_clmn)/2;
    if(_cld>0){
      clothS = clothL>0.5 ? _cld/(2-_clmx-_clmn) : _cld/(_clmx+_clmn);
      if(_clmx===_clr) clothH=((_clg-_clb)/_cld)%6;
      else if(_clmx===_clg) clothH=(_clb-_clr)/_cld+2;
      else clothH=(_clr-_clg)/_cld+4;
      clothH*=60; if(clothH<0) clothH+=360;
    }
    _clHn = clothH/360;
  }
  var _hue2rgb = function(p,q,t){ if(t<0)t+=1; if(t>1)t-=1; if(t<0.16666667)return p+(q-p)*6*t; if(t<0.5)return q; if(t<0.66666667)return p+(q-p)*(0.66666667-t)*6; return p; };
  /* ★ 修3(第七輪):headfull 參考色前置量(低容錯 TH=34;bodyfull 落髮沿用 TH=44)
   *   _hrHeadOn=頭件參考色模式(髮染僅依參考色·並保護命中像素不被膚/服染);
   *   _outlineV=邊線排除門檻(參考色最暗檔 v−0.15·上限0.30·黑髮自動趨近0不影響) */
  var _hrHue = (hairRefs && typeof hairRefs.hue === 'number') ? hairRefs.hue : null;   /* ★ 第八輪:色相模式(金髮等髮膚同 RGB 域件·hue 中位) */
  var _hrN = (_hrHue === null && hairRefs && hairRefs.length) ? hairRefs.length : 0;
  var _hrHeadOn = (_hrN > 0 || _hrHue !== null) && (kind === 'headfull');
  var _outlineV = 0;
  if(_hrHeadOn && _hrN > 0){
    var _minRv = 1;
    for(var _ri=0; _ri<_hrN; _ri++){
      var _rv = Math.max(hairRefs[_ri][0], hairRefs[_ri][1], hairRefs[_ri][2]) / 255;
      if(_rv < _minRv) _minRv = _rv;
    }
    _outlineV = Math.max(0, Math.min(0.30, _minRv - 0.15));
  }
  var img = new Image();
  img.onload = function(){
    try{
      var W2 = img.naturalWidth, H2 = img.naturalHeight;
      var sc = W2 / 504;
      var cv = document.createElement('canvas'); cv.width = W2; cv.height = H2;
      var ctx = cv.getContext('2d'); ctx.drawImage(img, 0, 0);
      var d = ctx.getImageData(0, 0, W2, H2), px = d.data;
      var _eyeB = meta.eye2 || meta.eye, _browB = meta.brow2 || meta.brow;   /* ★ v4.60.0 改用實測框(舊框錯位) */
      var ex1=_eyeB[0]*sc, ey1=_eyeB[1]*sc, ex2=_eyeB[2]*sc, ey2=_eyeB[3]*sc;
      var bx1=_browB[0]*sc, by1=_browB[1]*sc, bx2=_browB[2]*sc, by2=_browB[3]*sc;
      var neckPx = (meta.neck2 || meta.neck || 117)*sc, sbv = meta.sbv;   /* ★ v4.64.0 改用新切法顎線 */
      /* ★ 第八輪:色相模式臉橢圓(眼框橫距+10 / 眼頂→下巴+6·像素座標) */
      var _fcxE=(ex1+ex2)/2, _fcyE=(ey1+neckPx)/2;
      var _frxE=(ex2-ex1)/2 + 10*sc, _fryE=(neckPx-ey1)/2 + 6*sc;
      /* ★ v4.95.2 服裝主色調偵測(第一遍):統計服裝像素色相直方圖找主色相 _clMainHue,
       *   第二遍只染「色相接近主色 且 非中性色(非黑白灰/輪廓線)」→ 保留白襯衫/線稿等次色塊 */
      var _clMainHue = -1;
      if(doCloth){
        var _hHist=[], _hSin=[], _hCos=[], _hbi;
        for(_hbi=0; _hbi<36; _hbi++){ _hHist[_hbi]=0; _hSin[_hbi]=0; _hCos[_hbi]=0; }
        for(var _pi=0; _pi<px.length; _pi+=4){
          if(px[_pi+3] < 10) continue;
          var _pr=px[_pi]/255, _pg=px[_pi+1]/255, _pb=px[_pi+2]/255;
          var _pmx=Math.max(_pr,_pg,_pb), _pmn=Math.min(_pr,_pg,_pb), _pdd=_pmx-_pmn;
          var _pv=_pmx, _ps=(_pmx>0)?_pdd/_pmx:0, _ph=0;
          if(_pdd>0){
            if(_pmx===_pr) _ph=60*(((_pg-_pb)/_pdd)%6);
            else if(_pmx===_pg) _ph=60*((_pb-_pr)/_pdd+2);
            else _ph=60*((_pr-_pg)/_pdd+4);
            if(_ph<0) _ph+=360;
          }
          if(_ps <= 0.18 || _pv <= 0.16) continue;   /* 排中性色(白灰黑/輪廓線) */
          if(_ph>10 && _ph<46 && _ps>0.06 && _ps<0.52 && _pv>0.60) continue;   /* 排膚色 */
          var _ppos=(_pi/4)|0, _pyy=(_ppos/W2)|0;
          if(clothBelowNeckOnly && _pyy < neckPx) continue;   /* 只計脖子以下服裝 */
          var _hbin=(_ph/10)|0; if(_hbin>35) _hbin=35;
          _hHist[_hbin]++;
          var _prad=_ph*Math.PI/180; _hSin[_hbin]+=Math.sin(_prad); _hCos[_hbin]+=Math.cos(_prad);
        }
        var _pk=0, _pkv=0;
        for(_hbi=0; _hbi<36; _hbi++){ if(_hHist[_hbi]>_pkv){ _pkv=_hHist[_hbi]; _pk=_hbi; } }
        if(_pkv>0){
          var _sSin=0, _sCos=0, _dj, _bj;
          for(_dj=-1; _dj<=1; _dj++){ _bj=(_pk+_dj+36)%36; _sSin+=_hSin[_bj]; _sCos+=_hCos[_bj]; }
          _clMainHue = Math.atan2(_sSin,_sCos)*180/Math.PI; if(_clMainHue<0) _clMainHue+=360;
        }
      }
      for(var i=0;i<px.length;i+=4){
        if(px[i+3] < 10) continue;
        var r=px[i]/255, g=px[i+1]/255, b=px[i+2]/255;
        var mx=Math.max(r,g,b), mn=Math.min(r,g,b), dd=mx-mn;
        var v=mx, s=(mx>0)?dd/mx:0, h=0;
        if(dd>0){
          if(mx===r) h=60*(((g-b)/dd)%6);
          else if(mx===g) h=60*((b-r)/dd+2);
          else h=60*((r-g)/dd+4);
          if(h<0) h+=360;
        }
        var p2=(i/4)|0, y=(p2/W2)|0, x=p2-y*W2;
        var isSkin = (h>10 && h<46 && s>0.06 && s<0.52 && v>0.60);
        var inEye  = (x>=ex1 && x<ex2 && y>=ey1 && y<ey2);
        /* ★ v4.64.0(第五輪)修3a:染髮不再整塊排除眼框(瀏海壓在眼框上出現不自然方框)→
         *   只排除「眼似像素」:虹膜色窗 或 眼白(低飽和偏亮);框內深色瀏海/睫毛照染髮色 */
        var isEyeLike = inEye && ((h>4 && h<52 && s>0.24 && s<0.8 && v>0.34 && v<0.82)
                                  || (s<0.24 && v>0.72));
        /* ★ v4.64.0(第五輪)修3b:身件落髮 — 顏色貼近該套裝髮參考色(距離<44)即視為頭髮 */
        var nearHairRef = false;
        if(_hrHue !== null && _hrHeadOn){
          /* ★ 第八輪 色相混合模式:hue 距中位 ≤8 且 s>0.08 且「臉橢圓外」= 頭髮
           *   (金髮與膚色 RGB/明度/飽和皆重疊·唯 hue 有分離帶;臉橢圓=眼框+下巴推出·
           *    橢圓內一律不髮染保護臉;耳朵膚色 hue 低於髮窗自然不染) */
          var _hdif = h - _hrHue; if(_hdif > 180) _hdif -= 360; if(_hdif < -180) _hdif += 360;
          if(_hdif < 0) _hdif = -_hdif;
          if(_hdif <= 8 && s > 0.08){
            var _ndx = (x - _fcxE)/_frxE, _ndy = (y - _fcyE)/_fryE;
            if(_ndx*_ndx + _ndy*_ndy > 1){ nearHairRef = true; }
          }
        } else if(doHairRef || _hrHeadOn){
          var _hrTH2 = _hrHeadOn ? 1156 : 1936;   /* ★ 第七輪:頭件低容錯 34²·身件落髮 44² */
          for(var hri=0; hri<hairRefs.length; hri++){
            var _dr=px[i]-hairRefs[hri][0], _dg=px[i+1]-hairRefs[hri][1], _db2=px[i+2]-hairRefs[hri][2];
            if(_dr*_dr + _dg*_dg + _db2*_db2 < _hrTH2){ nearHairRef = true; break; }
          }
        }
        var T=null, ratio=0;
        if(doEye && inEye && h>4 && h<52 && s>0.24 && s<0.8 && v>0.34 && v<0.82){
          T=eyeT; ratio=v/0.55;
        } else if(doBrow && x>=bx1 && x<bx2 && y>=by1 && y<by2
                  && h>4 && h<52 && s>0.2 && v>0.10 && v<0.68){
          T=browT; ratio=v/0.38;
        } else if(_hrHeadOn && nearHairRef && !isEyeLike && v >= _outlineV){   /* ★ 修3(第七輪):頭件參考色模式 — 近髮內部色即染;未選髮色也吃掉此像素(保護不被膚/服染到) */
          if(doHair){ T=hairT; ratio=v/0.55; }
        } else if(doSkin && isSkin){
          T=skinT; ratio=v/sbv;
        } else if(!_hrHeadOn && doHair && !isSkin && !isEyeLike && (!hairAboveNeckOnly || y < neckPx)){   /* ★ 修3a:!inEye → !isEyeLike;有參考色的頭件髮染僅依參考色 */
          T=hairT; ratio=v/0.55;
        } else if(doHairRef && nearHairRef && !isSkin){   /* ★ 修3b:身件落髮染髮色(優先於服裝配色) */
          T=hairT; ratio=v/0.55;
        } else if(doCloth && !isSkin && !nearHairRef && (!clothBelowNeckOnly || y >= neckPx)){   /* ★ 修3b:服裝配色排除落髮 */
          /* ★ v4.95.2 主色調選擇性染色:只染「色相接近服裝主色相 ±42 且 s>0.16 且 v>0.16」的像素
           *   → 保留白襯衫(低飽和)/灰/黑線稿(輪廓線·低明度)/偏主色相的次色塊;其餘走 v4.95.1 HSL 保明暗重著色 */
          var _hd2 = h - _clMainHue; if(_hd2>180) _hd2-=360; else if(_hd2<-180) _hd2+=360; if(_hd2<0) _hd2=-_hd2;
          if(_clMainHue >= 0 && _hd2 <= 42 && s > 0.16 && v > 0.16){
            var _oL = 0.299*r + 0.587*g + 0.114*b;
            var _outL = clothL*0.6 + _oL*0.4;
            if(_outL<0.04) _outL=0.04; else if(_outL>0.96) _outL=0.96;
            if(clothS<=0){
              var _gv = _outL*255;
              px[i]=_gv; px[i+1]=_gv; px[i+2]=_gv;
            } else {
              var _cq = _outL<0.5 ? _outL*(1+clothS) : _outL+clothS-_outL*clothS;
              var _cp = 2*_outL - _cq;
              px[i]   = _hue2rgb(_cp,_cq,_clHn+0.33333333)*255;
              px[i+1] = _hue2rgb(_cp,_cq,_clHn)*255;
              px[i+2] = _hue2rgb(_cp,_cq,_clHn-0.33333333)*255;
            }
          }
          /* 否則(中性色/偏主色相)保留原像素·不動 px */
          continue;
        }
        if(T){
          if(ratio>1.6) ratio=1.6;
          px[i]   = _avMapC(T[0], ratio);
          px[i+1] = _avMapC(T[1], ratio);
          px[i+2] = _avMapC(T[2], ratio);
        }
      }
      ctx.putImageData(d, 0, 0);
      var url = cv.toDataURL('image/png');
      _avPieceTintCache[key] = url;
      cb(url);
    }catch(e){ console.warn('[avatar] 部件染色失敗(改用原圖)', e); cb(null); }
  };
  img.onerror = function(){ cb(null); };
  img.src = AVATAR_IMG_BASE + imgFile + '?v=' + (window.AVATAR_DB_VERSION || '');   /* ★ v4.64.0 破快取 */
};

/* ── 體型(身體底,膚色) ──
 * Q 版二頭身。座標基準:頸 y225 肩 y252 臀 y345 腿底 y438。
 * kid 體型不另畫 path:身體 group 套 transform 縮短(見渲染器)。 */
P.body = [
  { id:0, n:'少年', ns:'少年', lock:null, img:'body_boy.png', headImg:'body_head_boy.png', hhRef:[[48,48,47],[123,113,105]], torsoImg:'body_torso_boy.png', svg:   /* ★ v4.64.0 修2:少年「原本的頭」改用 boy_uniform_head(老師指定;舊值 body_head_boy.png 保留註記) */
    '<path d="M180 222 c-30 2 -50 16 -52 42 l-4 78 c-1 14 8 22 18 22 l14 0 4 66 c0 6 5 9 10 9 l20 0 c5 0 10 -3 10 -9 l4 -66 14 0 c10 0 19 -8 18 -22 l-4 -78 c-2 -26 -22 -40 -52 -42 z" fill="__SK__" stroke="__LN__" stroke-width="3"/>'
   +'<path d="M132 262 c-10 4 -16 14 -17 26 l-3 46 c0 8 5 13 12 13 8 0 12 -5 12 -13 l0 -68 z" fill="__SK__" stroke="__LN__" stroke-width="3"/>'
   +'<path d="M228 262 c10 4 16 14 17 26 l3 46 c0 8 -5 13 -12 13 -8 0 -12 -5 -12 -13 l0 -68 z" fill="__SK__" stroke="__LN__" stroke-width="3"/>' },
  { id:1, n:'少女', ns:'少女', lock:null, img:'body_girl.png', headImg:'body_head_girl.png', hhRef:[[61,59,58],[117,100,91]], torsoImg:'body_torso_girl.png', svg:   /* ★ v4.64.0 第六輪修1:少女基本頭改 girl_longstraight_head(舊 body_head_girl.png) */
    '<path d="M180 222 c-28 2 -46 16 -48 40 l-3 44 c-2 12 -6 22 -6 34 0 16 12 24 24 24 l8 0 3 66 c0 6 5 9 10 9 l24 0 c5 0 10 -3 10 -9 l3 -66 8 0 c12 0 24 -8 24 -24 0 -12 -4 -22 -6 -34 l-3 -44 c-2 -24 -20 -38 -48 -40 z" fill="__SK__" stroke="__LN__" stroke-width="3"/>'
   +'<path d="M134 260 c-9 4 -15 13 -16 24 l-3 46 c0 8 5 13 12 13 7 0 11 -5 11 -13 l0 -66 z" fill="__SK__" stroke="__LN__" stroke-width="3"/>'
   +'<path d="M226 260 c9 4 15 13 16 24 l3 46 c0 8 -5 13 -12 13 -7 0 -11 -5 -11 -13 l0 -66 z" fill="__SK__" stroke="__LN__" stroke-width="3"/>' },
  { id:2, n:'男童', ns:'男童', lock:null, img:'body_kidboy.png', headImg:'body_head_kidboy.png', hhRef:[[55,54,53],[112,99,93]], torsoImg:'body_torso_kidboy.png', svg:'@0' },   /* ★ v4.64.0 第六輪修1:男童基本頭改 kidboy_kimono_head(舊 body_head_kidboy.png) */
  { id:3, n:'女童', ns:'女童', lock:null, img:'body_kidgirl.png', headImg:'body_head_kidgirl.png', hhRef:[[60,58,56],[118,100,91]], torsoImg:'body_torso_kidgirl.png', svg:'@1' }   /* ★ v4.64.0 第六輪修1:女童基本頭改 kidgirl_twintail_head(舊 body_head_kidgirl.png) */
];
/* '@N' = 借用第 N 款 path,渲染器對 id 2/3 另套幼兒縮放 transform */

/* ── 臉型(頭部輪廓,膚色) — 10 款 ── */
function faceP(d){ return '<path d="'+d+'" fill="__SK__" stroke="__LN__" stroke-width="3.5"/>'; }
P.face = [
  { id:0, n:'圓潤臉', ns:'圓圓臉', lock:null, svg:faceP('M180 82 c-46 0 -80 30 -80 74 0 42 34 76 80 76 46 0 80 -34 80 -76 0 -44 -34 -74 -80 -74 z') },
  { id:1, n:'標準臉', ns:'標準臉', lock:null, svg:faceP('M180 82 c-45 0 -79 29 -79 72 0 34 20 62 46 74 10 5 22 8 33 8 11 0 23 -3 33 -8 26 -12 46 -40 46 -74 0 -43 -34 -72 -79 -72 z') },
  { id:2, n:'瓜子臉', ns:'瓜子臉', lock:null, svg:faceP('M180 82 c-44 0 -78 28 -78 70 0 30 16 54 38 72 12 10 27 16 40 16 13 0 28 -6 40 -16 22 -18 38 -42 38 -72 0 -42 -34 -70 -78 -70 z') },
  { id:3, n:'嬰兒肥臉', ns:'包子臉', lock:null, svg:faceP('M180 84 c-48 0 -82 28 -82 70 0 46 36 80 82 80 46 0 82 -34 82 -80 0 -42 -34 -70 -82 -70 z') },
  { id:4, n:'方圓臉', ns:'方方臉', lock:null, svg:faceP('M180 82 c-44 0 -78 26 -78 68 l0 24 c0 34 34 58 78 58 44 0 78 -24 78 -58 l0 -24 c0 -42 -34 -68 -78 -68 z') },
  { id:5, n:'心形臉', ns:'愛心臉', lock:null, svg:faceP('M180 82 c-46 0 -80 28 -80 70 0 28 18 50 40 66 14 10 28 16 40 16 12 0 26 -6 40 -16 22 -16 40 -38 40 -66 0 -42 -34 -70 -80 -70 z') },
  { id:6, n:'橢圓臉', ns:'鵝蛋臉', lock:null, svg:faceP('M180 80 c-42 0 -74 30 -74 76 0 44 32 78 74 78 42 0 74 -34 74 -78 0 -46 -32 -76 -74 -76 z') },
  { id:7, n:'小V臉', ns:'小尖臉', lock:{t:'soon'}, svg:faceP('M180 82 c-44 0 -77 27 -77 68 0 28 14 50 34 68 14 12 30 18 43 18 13 0 29 -6 43 -18 20 -18 34 -40 34 -68 0 -41 -33 -68 -77 -68 z') },
  { id:8, n:'精靈系臉', ns:'精靈臉', lock:{t:'soon'}, svg:faceP('M180 80 c-45 0 -78 28 -78 70 0 30 15 55 37 71 13 9 28 15 41 15 13 0 28 -6 41 -15 22 -16 37 -41 37 -71 0 -42 -33 -70 -78 -70 z') },
  { id:9, n:'福氣臉', ns:'福氣臉', lock:{t:'soon'}, svg:faceP('M180 86 c-50 0 -84 26 -84 66 0 46 36 82 84 82 48 0 84 -36 84 -82 0 -40 -34 -66 -84 -66 z') }
];

/* ── 髮型(f=前髮壓臉上 / b=後髮壓身後,髮色) — 10 款 ── */
P.hair = [
  { id:0, n:'清爽短髮', ns:'短短頭', lock:null,
    fImg:['hair_short_boy.png','hair_short_girl.png','hair_short_kidboy.png','hair_short_kidgirl.png'],
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 0 8 1 15 3 22 6 -26 20 -38 32 -40 -4 10 -4 20 -1 27 8 -18 20 -28 30 -30 -2 9 0 18 5 24 6 -16 16 -24 30 -26 12 -2 26 4 34 18 4 -8 4 -18 1 -26 12 4 22 16 26 33 2 -7 3 -14 3 -22 0 -44 -32 -74 -79 -74 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>', b:'' },
  { id:1, n:'旁分瀏海', ns:'帥氣旁分', lock:null,
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 0 7 1 14 2 20 4 -24 12 -36 24 -42 -2 10 0 19 4 25 4 -16 12 -26 24 -30 16 -6 52 -6 74 10 8 6 14 16 17 30 2 -6 3 -12 3 -19 0 -44 -33 -74 -80 -74 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>', b:'' },
  { id:2, n:'雙馬尾', ns:'雙馬尾', lock:null,
    fImg:['hair_twin_boy.png','hair_twin_girl.png','hair_twin_kidboy.png','hair_twin_kidgirl.png'],
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 0 8 1 15 3 21 5 -24 16 -36 28 -40 -2 9 -1 18 3 24 6 -16 16 -25 28 -28 14 -4 42 -2 58 12 8 7 13 16 16 28 2 -6 3 -12 3 -19 0 -44 -33 -74 -79 -74 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>',
    b:'<path d="M104 140 c-16 6 -24 26 -22 48 2 24 12 46 26 56 6 4 12 2 12 -6 -6 -18 -10 -38 -10 -56 0 -16 2 -30 -6 -42 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/><path d="M256 140 c16 6 24 26 22 48 -2 24 -12 46 -26 56 -6 4 -12 2 -12 -6 6 -18 10 -38 10 -56 0 -16 -2 -30 6 -42 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>' },
  { id:3, n:'自然長髮', ns:'長長頭髮', lock:null,
    fImg:[null,'hair_long_girl.png','hair_long_kidboy.png','hair_long_kidgirl.png'],   /* ★ v4.58.0 少年版素材待補(null=少年隱藏) */
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 0 8 1 15 3 21 5 -24 15 -36 27 -40 -2 9 -1 18 3 24 6 -16 16 -25 28 -28 14 -4 42 -2 58 12 8 7 13 16 16 28 2 -6 3 -12 3 -19 0 -44 -33 -72 -79 -72 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>',
    b:'<path d="M103 130 c-8 20 -12 60 -10 96 1 26 6 50 14 64 4 7 12 6 14 -2 l6 -30 c14 10 32 16 53 16 21 0 39 -6 53 -16 l6 30 c2 8 10 9 14 2 8 -14 13 -38 14 -64 2 -36 -2 -76 -10 -96 -10 -26 -40 -40 -77 -40 -37 0 -67 14 -77 40 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>' },
  { id:4, n:'齊瀏海妹妹頭', ns:'妹妹頭', lock:null,
    fImg:['hair_bob_boy.png','hair_bob_girl.png','hair_bob_kidboy.png','hair_bob_kidgirl.png'],
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 l0 10 c0 6 6 8 10 4 l14 -16 8 14 c3 5 9 5 12 0 l8 -14 10 15 c3 5 9 5 12 0 l10 -15 10 15 c3 5 9 5 12 0 l10 -15 8 14 c3 5 9 5 12 0 l8 -14 14 16 c4 4 10 2 10 -4 l0 -10 c0 -44 -32 -74 -79 -74 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>',
    b:'<path d="M104 132 c-6 14 -8 34 -6 52 2 16 8 28 16 34 5 3 10 1 10 -5 l0 -60 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/><path d="M256 132 c6 14 8 34 6 52 -2 16 -8 28 -16 34 -5 3 -10 1 -10 -5 l0 -60 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>' },
  { id:5, n:'活力刺蝟頭', ns:'刺刺頭', lock:null,
    fImg:['hair_spiky_boy.png','hair_spiky_girl.png','hair_spiky_kidboy.png','hair_spiky_kidgirl.png'],   /* ★ v4.58.0 差異法乾淨件(冷酷眼配套圖抽出;舊 PNG 不採用註記作廢) */
    f:'<path d="M180 76 c-46 0 -82 28 -82 72 0 7 1 13 2 19 3 -20 8 -32 16 -40 l-8 -22 22 12 c4 -8 10 -14 18 -18 l-2 -22 18 14 c5 -2 11 -3 16 -3 5 0 11 1 16 3 l18 -14 -2 22 c8 4 14 10 18 18 l22 -12 -8 22 c8 8 13 20 16 40 1 -6 2 -12 2 -19 0 -44 -35 -72 -82 -72 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>', b:'' },
  { id:6, n:'高馬尾', ns:'馬尾巴', lock:null,
    fImg:['hair_pony_boy.png','hair_pony_girl.png','hair_pony_kidboy.png','hair_pony_kidgirl.png'],
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 0 8 1 15 3 21 5 -24 16 -37 28 -41 -2 9 0 18 4 24 6 -15 16 -24 28 -27 14 -4 40 -2 56 11 9 7 14 17 17 30 2 -6 3 -12 3 -18 0 -44 -32 -74 -79 -74 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>',
    b:'<path d="M226 96 c22 4 34 24 34 50 0 30 -12 60 -30 76 -6 5 -14 1 -12 -7 8 -24 12 -48 10 -70 -1 -18 -6 -34 -14 -42 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>' },
  { id:7, n:'自然中捲髮', ns:'捲捲頭', lock:null,
    fImg:['hair_curl_boy.png','hair_curl_girl.png','hair_curl_kidboy.png','hair_curl_kidgirl.png'],
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 0 8 1 15 3 21 5 -24 15 -36 27 -40 -2 9 -1 18 3 24 6 -16 16 -25 28 -28 14 -4 42 -2 58 12 8 7 13 16 16 28 2 -6 3 -12 3 -19 0 -44 -33 -72 -79 -72 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>',
    b:'<path d="M102 132 c-10 18 -14 46 -8 70 -8 8 -10 24 -4 38 -6 10 -4 26 6 34 8 7 18 4 18 -6 12 12 30 18 46 14 12 8 28 8 40 0 16 4 34 -2 46 -14 0 10 10 13 18 6 10 -8 12 -24 6 -34 6 -14 4 -30 -4 -38 6 -24 2 -52 -8 -70 -12 -24 -42 -38 -78 -38 -36 0 -66 14 -78 38 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>' },
  { id:8, n:'圓滾丸子頭', ns:'包包頭', lock:{t:'soon'},
    f:'<path d="M180 78 c-46 0 -80 28 -80 70 0 8 1 15 3 21 5 -23 15 -35 27 -39 -2 9 -1 17 3 23 6 -15 16 -24 28 -27 13 -4 40 -2 55 11 8 7 13 16 16 28 2 -6 3 -11 3 -17 0 -42 -33 -70 -75 -70 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>'
     +'<circle cx="180" cy="66" r="26" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>', b:'' },
  { id:9, n:'狼尾層次髮', ns:'小狼尾', lock:{t:'soon'},
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 0 7 1 14 2 20 4 -22 10 -34 20 -40 l-4 -18 16 10 c6 -8 14 -13 22 -15 l0 -18 14 14 c5 -1 9 -1 14 -1 5 0 9 0 14 1 l14 -14 0 18 c8 2 16 7 22 15 l16 -10 -4 18 c10 6 16 18 20 40 1 -6 2 -13 2 -20 0 -44 -32 -74 -84 -74 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>',
    b:'<path d="M112 136 c-10 16 -14 40 -10 62 l-10 24 18 -8 2 20 14 -14 c10 8 22 13 34 15 l-48 -99 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/><path d="M248 136 c10 16 14 40 10 62 l10 24 -18 -8 -2 20 -14 -14 c-10 8 -22 13 -34 15 l48 -99 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>' },
  /* ★ v4.55.3 — 新增兩款(PNG 素材主打;SVG 後備借用既有路徑造型) */
  { id:10, n:'低馬尾', ns:'低馬尾', lock:null,
    fImg:['hair_lowtail_boy.png','hair_lowtail_girl.png','hair_lowtail_kidboy.png','hair_lowtail_kidgirl.png'],
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 0 8 1 15 3 21 5 -24 16 -37 28 -41 -2 9 0 18 4 24 6 -15 16 -24 28 -27 14 -4 40 -2 56 11 9 7 14 17 17 30 2 -6 3 -12 3 -18 0 -44 -32 -74 -79 -74 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>',
    b:'<path d="M118 150 c-14 10 -20 32 -16 56 4 26 16 48 32 58 6 4 13 0 11 -8 -10 -22 -14 -44 -13 -64 1 -16 -4 -32 -14 -42 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>' },
  { id:11, n:'超長直髮', ns:'超長頭髮', lock:null,
    fImg:['hair_xlong_boy.png','hair_xlong_girl.png','hair_xlong_kidboy.png','hair_xlong_kidgirl.png'],
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 0 8 1 15 3 21 5 -24 15 -36 27 -40 -2 9 -1 18 3 24 6 -16 16 -25 28 -28 14 -4 42 -2 58 12 8 7 13 16 16 28 2 -6 3 -12 3 -19 0 -44 -33 -72 -79 -72 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>',
    b:'<path d="M103 130 c-8 20 -12 60 -10 96 1 26 6 50 14 64 4 7 12 6 14 -2 l6 -30 c14 10 32 16 53 16 21 0 39 -6 53 -16 l6 30 c2 8 10 9 14 2 8 -14 13 -38 14 -64 2 -36 -2 -76 -10 -96 -10 -26 -40 -40 -77 -40 -37 0 -67 14 -77 40 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>' },
  /* ★ v4.55.4(2026-07-18)— 老師 12 張變體圖第二批:中分/大馬尾/公主頭(SVG fallback 沿用近似款式路徑) */
  { id:12, n:'中分清爽短髮', ns:'中分頭', lock:null,
    fImg:['hair_mid_boy.png','hair_mid_girl.png','hair_mid_kidboy.png','hair_mid_kidgirl.png'],
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 0 7 1 14 2 20 4 -24 12 -36 24 -42 -2 10 0 19 4 25 4 -16 12 -26 24 -30 16 -6 52 -6 74 10 8 6 14 16 17 30 2 -6 3 -12 3 -19 0 -44 -33 -74 -80 -74 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>', b:'' },
  { id:13, n:'飄逸大馬尾', ns:'大馬尾', lock:null,
    fImg:['hair_bigtail_boy.png','hair_bigtail_girl.png','hair_bigtail_kidboy.png','hair_bigtail_kidgirl.png'],
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 0 8 1 15 3 21 5 -24 16 -37 28 -41 -2 9 0 18 4 24 6 -15 16 -24 28 -27 14 -4 40 -2 56 11 9 7 14 17 17 30 2 -6 3 -12 3 -18 0 -44 -32 -74 -79 -74 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>',
    b:'<path d="M226 96 c22 4 34 24 34 50 0 30 -12 60 -30 76 -6 5 -14 1 -12 -7 8 -24 12 -48 10 -70 -1 -18 -6 -34 -14 -42 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>' },
  { id:14, n:'公主頭髮辮', ns:'公主頭', lock:null,
    fImg:['hair_princess_boy.png','hair_princess_girl.png','hair_princess_kidboy.png','hair_princess_kidgirl.png'],
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 l0 10 c0 6 6 8 10 4 l14 -16 8 14 c3 5 9 5 12 0 l8 -14 10 15 c3 5 9 5 12 0 l10 -15 10 15 c3 5 9 5 12 0 l10 -15 8 14 c3 5 9 5 12 0 l8 -14 14 16 c4 4 10 2 10 -4 l0 -10 c0 -44 -32 -74 -79 -74 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>',
    b:'<path d="M104 132 c-6 14 -8 34 -6 52 2 16 8 28 16 34 5 3 10 1 10 -5 l0 -60 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/><path d="M256 132 c6 14 8 34 6 52 -2 16 -8 28 -16 34 -5 3 -10 1 -10 -5 l0 -60 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>' },
  /* ★ v4.55.5(2026-07-18)— 老師 20 張變體圖第三批:7 款髮型(SVG fallback 借近似既有路徑:
   *   制服頭←清爽短髮、精靈捲捲←中捲、旁分頭/油亮頭←旁分瀏海、辮子頭/西瓜頭←妹妹頭、側馬尾←高馬尾) */
  { id:15, n:'學生制服短髮', ns:'制服頭', lock:null,
    fImg:['hair_uniform_boy.png','hair_uniform_girl.png','hair_uniform_kidboy.png','hair_uniform_kidgirl.png'],
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 0 8 1 15 3 22 6 -26 20 -38 32 -40 -4 10 -4 20 -1 27 8 -18 20 -28 30 -30 -2 9 0 18 5 24 6 -16 16 -24 30 -26 12 -2 26 4 34 18 4 -8 4 -18 1 -26 12 4 22 16 26 33 2 -7 3 -14 3 -22 0 -44 -32 -74 -79 -74 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>', b:'' },
  { id:16, n:'精靈金色長捲', ns:'精靈捲捲', lock:null,
    fImg:['hair_elf_boy.png','hair_elf_girl.png','hair_elf_kidboy.png','hair_elf_kidgirl.png'],
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 0 8 1 15 3 21 5 -24 15 -36 27 -40 -2 9 -1 18 3 24 6 -16 16 -25 28 -28 14 -4 42 -2 58 12 8 7 13 16 16 28 2 -6 3 -12 3 -19 0 -44 -33 -72 -79 -72 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>',
    b:'<path d="M102 132 c-10 18 -14 46 -8 70 -8 8 -10 24 -4 38 -6 10 -4 26 6 34 8 7 18 4 18 -6 12 12 30 18 46 14 12 8 28 8 40 0 16 4 34 -2 46 -14 0 10 10 13 18 6 10 -8 12 -24 6 -34 6 -14 4 -30 -4 -38 6 -24 2 -52 -8 -70 -12 -24 -42 -38 -78 -38 -36 0 -66 14 -78 38 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>' },
  { id:17, n:'斯文旁分頭', ns:'旁分頭', lock:null,
    fImg:['hair_sidepart_boy.png','hair_sidepart_girl.png','hair_sidepart_kidboy.png','hair_sidepart_kidgirl.png'],
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 0 7 1 14 2 20 4 -24 12 -36 24 -42 -2 10 0 19 4 25 4 -16 12 -26 24 -30 16 -6 52 -6 74 10 8 6 14 16 17 30 2 -6 3 -12 3 -19 0 -44 -33 -74 -80 -74 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>', b:'' },
  { id:18, n:'雙辮子髮', ns:'辮子頭', lock:null,
    fImg:[null,'hair_braids_girl.png',null,null],   /* ★ v4.58.0 僅少女體型有件 */
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 l0 10 c0 6 6 8 10 4 l14 -16 8 14 c3 5 9 5 12 0 l8 -14 10 15 c3 5 9 5 12 0 l10 -15 10 15 c3 5 9 5 12 0 l10 -15 8 14 c3 5 9 5 12 0 l8 -14 14 16 c4 4 10 2 10 -4 l0 -10 c0 -44 -32 -74 -79 -74 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>',
    b:'<path d="M104 132 c-6 14 -8 34 -6 52 2 16 8 28 16 34 5 3 10 1 10 -5 l0 -60 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/><path d="M256 132 c6 14 8 34 6 52 -2 16 -8 28 -16 34 -5 3 -10 1 -10 -5 l0 -60 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>' },
  { id:19, n:'紳士油頭', ns:'油亮頭', lock:null,
    fImg:['hair_slick_boy.png',null,null,null],   /* ★ v4.58.0 僅少年體型有件 */
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 0 7 1 14 2 20 4 -24 12 -36 24 -42 -2 10 0 19 4 25 4 -16 12 -26 24 -30 16 -6 52 -6 74 10 8 6 14 16 17 30 2 -6 3 -12 3 -19 0 -44 -33 -74 -80 -74 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>', b:'' },
  { id:20, n:'單側俏馬尾', ns:'側馬尾', lock:null,
    fImg:[null,null,null,'hair_sideponytail_kidgirl.png'],   /* ★ v4.58.0 僅幼女體型有件 */
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 0 8 1 15 3 21 5 -24 16 -37 28 -41 -2 9 0 18 4 24 6 -15 16 -24 28 -27 14 -4 40 -2 56 11 9 7 14 17 17 30 2 -6 3 -12 3 -18 0 -44 -32 -74 -79 -74 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>',
    b:'<path d="M226 96 c22 4 34 24 34 50 0 30 -12 60 -30 76 -6 5 -14 1 -12 -7 8 -24 12 -48 10 -70 -1 -18 -6 -34 -14 -42 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>' },
  { id:21, n:'西瓜皮短髮', ns:'西瓜頭', lock:null,
    fImg:[null,null,'hair_mushroom_kidboy.png',null],   /* ★ v4.58.0 僅幼男體型有件 */
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 l0 10 c0 6 6 8 10 4 l14 -16 8 14 c3 5 9 5 12 0 l8 -14 10 15 c3 5 9 5 12 0 l10 -15 10 15 c3 5 9 5 12 0 l10 -15 8 14 c3 5 9 5 12 0 l8 -14 14 16 c4 4 10 2 10 -4 l0 -10 c0 -44 -32 -74 -79 -74 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>', b:'' },
  /* ★ v4.58.0 — 新款:中等長髮(差異法乾淨件;僅少年體型;SVG 後備借旁分路徑) */
  { id:22, n:'自然中等長髮', ns:'中長髮', lock:null,
    fImg:['hair_medium_boy.png',null,null,null],
    f:'<path d="M180 74 c-48 0 -84 30 -84 74 0 7 1 14 2 20 4 -24 12 -36 24 -42 -2 10 0 19 4 25 4 -16 12 -26 24 -30 16 -6 52 -6 74 10 8 6 14 16 17 30 2 -6 3 -12 3 -19 0 -44 -33 -74 -80 -74 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>', b:'' }
];

/* ── 眉毛 — 10 款(髮色) ── */
function browP(dL,dR){ return '<path d="'+dL+'" fill="none" stroke="__HC__" stroke-width="5" stroke-linecap="round"/><path d="'+dR+'" fill="none" stroke="__HC__" stroke-width="5" stroke-linecap="round"/>'; }
P.brow = [
  { id:0, n:'標準眉', ns:'一般眉', lock:null, svg:browP('M134 136 q16 -8 32 -2','M226 136 q-16 -8 -32 -2') },
  { id:1, n:'柔和彎眉', ns:'彎彎眉', lock:null, svg:browP('M134 138 q16 -12 32 -4','M226 138 q-16 -12 -32 -4') },
  { id:2, n:'英氣挑眉', ns:'帥氣眉', lock:null, svg:browP('M132 142 l34 -10','M228 142 l-34 -10') },
  { id:3, n:'困擾八字眉', ns:'八字眉', lock:null, svg:browP('M136 132 l30 8','M224 132 l-30 8') },
  { id:4, n:'粗直眉', ns:'粗粗眉', lock:null, svg:'<path d="M132 134 l36 -2" stroke="__HC__" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M228 134 l-36 -2" stroke="__HC__" stroke-width="9" stroke-linecap="round" fill="none"/>' },
  { id:5, n:'細長眉', ns:'細細眉', lock:null, svg:browP('M130 136 q18 -6 38 -2','M230 136 q-18 -6 -38 -2') },
  { id:6, n:'圓點短眉', ns:'點點眉', lock:null, svg:'<path d="M144 134 q8 -6 18 -2" stroke="__HC__" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M216 134 q-8 -6 -18 -2" stroke="__HC__" stroke-width="7" stroke-linecap="round" fill="none"/>' },
  { id:7, n:'怒氣上揚眉', ns:'生氣眉', lock:{t:'soon'}, svg:browP('M134 128 l32 12','M226 128 l-32 12') },
  { id:8, n:'波浪眉', ns:'波波眉', lock:{t:'soon'}, svg:browP('M132 136 q8 -8 16 -2 q8 6 18 -4','M228 136 q-8 -8 -16 -2 q-8 6 -18 -4') },
  { id:9, n:'閃電眉', ns:'閃電眉', lock:{t:'soon'}, svg:browP('M132 138 l12 -8 6 6 14 -8','M228 138 l-12 -8 -6 6 -14 -8') }
];

/* ── 眼睛 — 10 款(瞳色) ── */
function eyePair(one){ return one.replace(/__X__/g,'150') + one.replace(/__X__/g,'210'); }
P.eye = [
  { id:0, n:'圓亮大眼', ns:'圓圓眼', lock:null, svg:eyePair('<ellipse cx="__X__" cy="166" rx="13" ry="15" fill="#fff" stroke="__LN__" stroke-width="3"/><circle cx="__X__" cy="168" r="8" fill="__EC__"/><circle cx="__X__" cy="164" r="3" fill="#fff"/>') },
  { id:1, n:'標準杏眼', ns:'一般眼', lock:null, svg:eyePair('<path d="M__X__ 156 c8 0 13 5 13 11 0 7 -5 12 -13 12 -8 0 -13 -5 -13 -12 0 -6 5 -11 13 -11 z" fill="#fff" stroke="__LN__" stroke-width="3"/><circle cx="__X__" cy="168" r="7" fill="__EC__"/><circle cx="__X__" cy="165" r="2.5" fill="#fff"/>') },
  { id:2, n:'星光閃閃眼', ns:'星星眼', lock:null, svg:eyePair('<ellipse cx="__X__" cy="166" rx="13" ry="15" fill="#fff" stroke="__LN__" stroke-width="3"/><circle cx="__X__" cy="168" r="9" fill="__EC__"/><path d="M__X__ 161 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" fill="#fff"/>') },
  { id:3, n:'瞇瞇笑眼', ns:'瞇瞇眼', lock:null,
    img:['eye_smile_boy.png','eye_smile_girl.png','eye_smile_kidboy.png','eye_smile_kidgirl.png'],   /* ★ v4.55.4 老師變體圖素材 */
    svg:'<path d="M138 168 q12 -12 24 0" fill="none" stroke="__LN__" stroke-width="4.5" stroke-linecap="round"/><path d="M222 168 q-12 -12 -24 0" fill="none" stroke="__LN__" stroke-width="4.5" stroke-linecap="round"/>' },
  { id:4, n:'半月垂眼', ns:'月亮眼', lock:null,
    img:['eye_soft_boy.png','eye_soft_girl.png','eye_soft_kidboy.png','eye_soft_kidgirl.png'],
    svg:eyePair('<path d="M__X__ 158 c8 0 13 5 13 12 l-26 0 c0 -7 5 -12 13 -12 z" fill="#fff" stroke="__LN__" stroke-width="3"/><path d="M__X__ 162 a6 6 0 0 1 6 8 l-12 0 a6 6 0 0 1 6 -8 z" fill="__EC__"/>') },
  { id:5, n:'銳利鳳眼', ns:'帥帥眼', lock:null,
    img:['eye_cool_boy.png','eye_cool_girl.png','eye_cool_kidboy.png','eye_cool_kidgirl.png'],
    svg:eyePair('<path d="M__X__ 160 c9 -2 14 3 14 8 0 6 -5 10 -14 10 -8 0 -12 -4 -12 -9 0 -5 4 -8 12 -9 z" fill="#fff" stroke="__LN__" stroke-width="3"/><circle cx="__X__" cy="169" r="6" fill="__EC__"/>') },
  { id:6, n:'圓豆豆眼', ns:'豆豆眼', lock:null, svg:'<circle cx="150" cy="167" r="7" fill="__LN__"/><circle cx="210" cy="167" r="7" fill="__LN__"/><circle cx="152" cy="164" r="2" fill="#fff"/><circle cx="212" cy="164" r="2" fill="#fff"/>' },
  { id:7, n:'貓瞳眼', ns:'貓貓眼', lock:{t:'soon'}, svg:eyePair('<ellipse cx="__X__" cy="166" rx="12" ry="14" fill="#fff" stroke="__LN__" stroke-width="3"/><ellipse cx="__X__" cy="167" rx="4" ry="9" fill="__EC__"/>') },
  { id:8, n:'渦渦眼', ns:'蚊香眼', lock:{t:'soon'}, svg:'<path d="M150 167 m8 0 a8 8 0 1 1 -4 -7 a5 5 0 1 0 1 5" fill="none" stroke="__LN__" stroke-width="3.5"/><path d="M210 167 m8 0 a8 8 0 1 1 -4 -7 a5 5 0 1 0 1 5" fill="none" stroke="__LN__" stroke-width="3.5"/>' },
  { id:9, n:'愛心眼', ns:'愛心眼', lock:{t:'soon'}, svg:eyePair('<path d="M__X__ 176 c-8 -6 -12 -11 -12 -15 0 -4 3 -6 6 -6 3 0 5 2 6 4 1 -2 3 -4 6 -4 3 0 6 2 6 6 0 4 -4 9 -12 15 z" fill="__EC__" stroke="__LN__" stroke-width="2.5"/>') },
  /* ★ v4.55.4(2026-07-18)— 老師 12 張變體圖第二批:神氣眼(壞壞笑)/水汪眼(柔弱) */
  { id:10, n:'自信神采眼', ns:'神氣眼', lock:null,
    img:['eye_sly_boy.png','eye_sly_girl.png','eye_sly_kidboy.png','eye_sly_kidgirl.png'],
    svg:eyePair('<path d="M__X__ 160 c9 -2 14 3 14 8 0 6 -5 10 -14 10 -8 0 -12 -4 -12 -9 0 -5 4 -8 12 -9 z" fill="#fff" stroke="__LN__" stroke-width="3"/><circle cx="__X__" cy="169" r="6" fill="__EC__"/>') },
  { id:11, n:'柔弱水汪眼', ns:'水汪眼', lock:null,
    img:['eye_gentle_boy.png','eye_gentle_girl.png','eye_gentle_kidboy.png','eye_gentle_kidgirl.png'],
    svg:eyePair('<ellipse cx="__X__" cy="166" rx="13" ry="15" fill="#fff" stroke="__LN__" stroke-width="3"/><circle cx="__X__" cy="168" r="8" fill="__EC__"/><circle cx="__X__" cy="164" r="3" fill="#fff"/>') },
  /* ★ v4.55.5(2026-07-18)— 老師 20 張變體圖第三批:高傲眼(含挑眉,精靈套裝配套;SVG 後備借鳳眼路徑) */
  { id:12, n:'高傲自信眼', ns:'高傲眼', lock:null,
    img:['eye_proud_boy.png','eye_proud_girl.png','eye_proud_kidboy.png','eye_proud_kidgirl.png'],
    svg:eyePair('<path d="M__X__ 160 c9 -2 14 3 14 8 0 6 -5 10 -14 10 -8 0 -12 -4 -12 -9 0 -5 4 -8 12 -9 z" fill="#fff" stroke="__LN__" stroke-width="3"/><circle cx="__X__" cy="169" r="6" fill="__EC__"/>') }
];

/* ── 鼻子 — 10 款 ── */
P.nose = [
  { id:0, n:'小點鼻', ns:'點點鼻', lock:null, svg:'<circle cx="180" cy="186" r="2.6" fill="__LN__"/>' },
  { id:1, n:'小勾鼻', ns:'小勾鼻', lock:null, svg:'<path d="M178 180 q5 4 0 9" fill="none" stroke="__LN__" stroke-width="3" stroke-linecap="round"/>' },
  { id:2, n:'圓潤鼻', ns:'圓圓鼻', lock:null, svg:'<ellipse cx="180" cy="186" rx="5" ry="4" fill="__SK__" stroke="__LN__" stroke-width="2.5"/>' },
  { id:3, n:'倒三角鼻', ns:'三角鼻', lock:null, svg:'<path d="M175 181 l10 0 -5 8 z" fill="__LN__"/>' },
  { id:4, n:'小豎線鼻', ns:'線線鼻', lock:null, svg:'<path d="M180 179 l0 9" stroke="__LN__" stroke-width="3" stroke-linecap="round" fill="none"/>' },
  { id:5, n:'害羞紅鼻', ns:'紅紅鼻', lock:null, svg:'<circle cx="180" cy="186" r="4.5" fill="#e88a8a" stroke="__LN__" stroke-width="2"/>' },
  { id:6, n:'隱形鼻', ns:'看不見鼻', lock:null, svg:'' },
  { id:7, n:'貓咪W鼻', ns:'貓貓鼻', lock:{t:'soon'}, svg:'<path d="M174 183 l6 5 6 -5 z" fill="#e88aa0" stroke="__LN__" stroke-width="2"/>' },
  { id:8, n:'狗狗圓鼻', ns:'狗狗鼻', lock:{t:'soon'}, svg:'<ellipse cx="180" cy="185" rx="6" ry="5" fill="__LN__"/><circle cx="178" cy="183" r="1.6" fill="#fff"/>' },
  { id:9, n:'星星鼻', ns:'星星鼻', lock:{t:'soon'}, svg:'<path d="M180 179 l2 5 5 1 -4 4 1 5 -4 -3 -4 3 1 -5 -4 -4 5 -1 z" fill="#ffd35a" stroke="__LN__" stroke-width="1.8"/>' }
];

/* ── 嘴巴 — 10 款 ── */
P.mouth = [
  { id:0, n:'開心微笑', ns:'微笑嘴', lock:null,
    _offImg:['mouth_smile_boy.png','mouth_smile_girl.png','mouth_smile_kidboy.png','mouth_smile_kidgirl.png'],   /* ★ v4.55.4 老師變體圖素材 */
    svg:'<path d="M166 206 q14 12 28 0" fill="none" stroke="__LN__" stroke-width="4" stroke-linecap="round"/>' },
  { id:1, n:'大笑開口', ns:'哈哈嘴', lock:null, svg:'<path d="M162 204 q18 22 36 0 z" fill="#8a3040" stroke="__LN__" stroke-width="3"/><path d="M168 210 q12 8 24 0 l0 4 q-12 8 -24 0 z" fill="#ff9aa8"/>' },
  { id:2, n:'抿嘴淺笑', ns:'小小笑', lock:null, svg:'<path d="M172 208 q8 5 16 0" fill="none" stroke="__LN__" stroke-width="3.5" stroke-linecap="round"/>' },
  { id:3, n:'驚訝圓嘴', ns:'哇哇嘴', lock:null, svg:'<ellipse cx="180" cy="209" rx="7" ry="9" fill="#8a3040" stroke="__LN__" stroke-width="3"/>' },
  { id:4, n:'貓型嘴', ns:'貓貓嘴', lock:null, svg:'<path d="M166 206 q7 8 14 0 q7 8 14 0" fill="none" stroke="__LN__" stroke-width="3.5" stroke-linecap="round"/>' },
  { id:5, n:'鼓氣嘟嘴', ns:'嘟嘟嘴', lock:null, svg:'<path d="M172 210 q8 -6 16 0" fill="none" stroke="__LN__" stroke-width="4" stroke-linecap="round"/>' },
  { id:6, n:'吐舌俏皮', ns:'吐舌頭', lock:null, svg:'<path d="M166 205 q14 10 28 0" fill="none" stroke="__LN__" stroke-width="3.5" stroke-linecap="round"/><path d="M176 208 q4 10 10 8 q4 -2 2 -9 z" fill="#ff8898" stroke="__LN__" stroke-width="2.5"/>' },
  { id:7, n:'小虎牙笑', ns:'小虎牙', lock:{t:'soon'}, svg:'<path d="M164 204 q16 16 32 0 z" fill="#8a3040" stroke="__LN__" stroke-width="3"/><path d="M170 205 l5 0 -2.5 6 z" fill="#fff"/><path d="M185 205 l5 0 -2.5 6 z" fill="#fff"/>' },
  { id:8, n:'波浪困惑嘴', ns:'歪歪嘴', lock:{t:'soon'}, svg:'<path d="M166 208 q5 -5 10 0 q4 5 9 0 q4 -5 9 0" fill="none" stroke="__LN__" stroke-width="3.5" stroke-linecap="round"/>' },
  { id:9, n:'鴨鴨嘴', ns:'鴨鴨嘴', lock:{t:'soon'}, svg:'<path d="M170 204 q10 -5 20 0 q-4 6 -10 6 q-6 0 -10 -6 z" fill="#ffb64f" stroke="__LN__" stroke-width="2.5"/><path d="M170 206 q10 3 20 0" fill="none" stroke="__LN__" stroke-width="2"/>' },
  /* ★ v4.55.4(2026-07-18)— 老師 12 張變體圖第二批:嘿嘿嘴(壞壞笑)/癟癟嘴(柔弱) */
  { id:10, n:'得意露齒笑', ns:'嘿嘿嘴', lock:null,
    img:[null,'mouth_sly_girl.png','mouth_sly_kidboy.png','mouth_sly_kidgirl.png'],   /* ★ v4.58.0 少年版原圖嘴無變化,無件(null=該體型隱藏) */
    svg:'<path d="M164 204 q16 16 32 0 z" fill="#8a3040" stroke="__LN__" stroke-width="3"/><path d="M167 205 q13 5 26 0 l0 5 q-13 5 -26 0 z" fill="#fff"/>' },
  { id:11, n:'委屈抿嘴', ns:'癟癟嘴', lock:null,
    img:[null,'mouth_gentle_girl.png','mouth_gentle_kidboy.png','mouth_gentle_kidgirl.png'],   /* ★ v4.58.0 少年版原圖嘴無變化,無件 */
    svg:'<path d="M172 210 q8 -6 16 0" fill="none" stroke="__LN__" stroke-width="4" stroke-linecap="round"/>' }
];

/* ── 耳朵 — 7 款(0=人耳臉側;獸耳掛頭頂,精靈耳臉側) ── */
P.ear = [
  { id:0, n:'一般耳', ns:'一般耳', lock:null, pos:'side',
    svg:'<ellipse cx="102" cy="168" rx="9" ry="13" fill="__SK__" stroke="__LN__" stroke-width="3"/><ellipse cx="258" cy="168" rx="9" ry="13" fill="__SK__" stroke="__LN__" stroke-width="3"/>' },
  { id:1, n:'精靈長耳', ns:'精靈耳', lock:null, pos:'side',   /* ★ v4.58.0 差異法乾淨件掛回並解鎖 */
    img:['ear_elf_boy.png','ear_elf_girl.png','ear_elf_kidboy.png','ear_elf_kidgirl.png'],
    svg:'<path d="M104 160 c-14 -4 -28 -12 -36 -24 6 20 14 34 30 40 6 2 10 -2 10 -8 z" fill="__SK__" stroke="__LN__" stroke-width="3"/><path d="M256 160 c14 -4 28 -12 36 -24 -6 20 -14 34 -30 40 -6 2 -10 -2 -10 -8 z" fill="__SK__" stroke="__LN__" stroke-width="3"/>' },
  { id:2, n:'貓貓耳', ns:'貓耳朵', lock:{t:'soon'}, pos:'top',
    svg:'<path d="M118 108 l-8 -34 32 18 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/><path d="M122 104 l-4 -18 16 9 z" fill="#ffb0c4"/><path d="M242 108 l8 -34 -32 18 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/><path d="M238 104 l4 -18 -16 9 z" fill="#ffb0c4"/>' },
  { id:3, n:'兔兔長耳', ns:'兔耳朵', lock:{t:'soon'}, pos:'top',
    svg:'<path d="M142 96 c-8 -34 -4 -58 8 -62 12 -4 18 18 14 56 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/><path d="M148 88 c-4 -22 -2 -38 4 -40 6 -2 9 12 7 38 z" fill="#ffb0c4"/><path d="M218 96 c8 -34 4 -58 -8 -62 -12 -4 -18 18 -14 56 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/><path d="M212 88 c4 -22 2 -38 -4 -40 -6 -2 -9 12 -7 38 z" fill="#ffb0c4"/>' },
  { id:4, n:'狐狸尖耳', ns:'狐狸耳', lock:{t:'soon'}, pos:'top',
    svg:'<path d="M112 112 l-12 -44 40 24 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/><path d="M118 106 l-7 -26 24 15 z" fill="#fff"/><path d="M248 112 l12 -44 -40 24 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/><path d="M242 106 l7 -26 -24 15 z" fill="#fff"/>' },
  { id:5, n:'熊熊圓耳', ns:'熊耳朵', lock:{t:'soon'}, pos:'top',
    svg:'<circle cx="126" cy="92" r="17" fill="__HC__" stroke="__LN__" stroke-width="3.5"/><circle cx="126" cy="92" r="8" fill="#e8b98a"/><circle cx="234" cy="92" r="17" fill="__HC__" stroke="__LN__" stroke-width="3.5"/><circle cx="234" cy="92" r="8" fill="#e8b98a"/>' },
  { id:6, n:'垂垂犬耳', ns:'狗耳朵', lock:{t:'soon'}, pos:'top',
    svg:'<path d="M116 96 c-14 6 -20 30 -14 52 4 14 14 20 22 14 6 -5 6 -18 4 -34 -2 -14 -5 -28 -12 -32 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/><path d="M244 96 c14 6 20 30 14 52 -4 14 -14 20 -22 14 -6 -5 -6 -18 -4 -34 2 -14 5 -28 12 -32 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>' }
];

/* ── 角 — 5 款(頭頂) ── */
P.horn = [
  { id:0, n:'無', ns:'不戴', lock:null, svg:'' },
  { id:1, n:'森之鹿角', ns:'小鹿角', lock:{t:'soon'},
    svg:'<path d="M138 92 c-6 -18 -16 -28 -30 -32 8 -2 14 -2 20 0 -4 -8 -10 -13 -18 -16 10 0 19 4 25 12 2 -6 2 -12 0 -18 8 8 12 20 12 34 z" fill="#b98a5e" stroke="__LN__" stroke-width="3"/><path d="M222 92 c6 -18 16 -28 30 -32 -8 -2 -14 -2 -20 0 4 -8 10 -13 18 -16 -10 0 -19 4 -25 12 -2 -6 -2 -12 0 -18 -8 8 -12 20 -12 34 z" fill="#b98a5e" stroke="__LN__" stroke-width="3"/>' },
  { id:2, n:'魔龍尖角', ns:'小龍角', lock:{t:'soon'},
    svg:'<path d="M136 96 c-10 -14 -12 -30 -6 -44 10 8 16 22 16 40 z" fill="#c94848" stroke="__LN__" stroke-width="3"/><path d="M224 96 c10 -14 12 -30 6 -44 -10 8 -16 22 -16 40 z" fill="#c94848" stroke="__LN__" stroke-width="3"/>' },
  { id:3, n:'威風牛角', ns:'牛牛角', lock:{t:'soon'},
    svg:'<path d="M130 100 c-18 -2 -30 -12 -34 -28 14 2 26 8 36 18 z" fill="#e8e0d4" stroke="__LN__" stroke-width="3"/><path d="M230 100 c18 -2 30 -12 34 -28 -14 2 -26 8 -36 18 z" fill="#e8e0d4" stroke="__LN__" stroke-width="3"/>' },
  { id:4, n:'綿羊捲角', ns:'羊咩角', lock:{t:'soon'},
    svg:'<path d="M134 100 a16 16 0 1 0 -20 -20 a10 10 0 1 1 12 14 z" fill="#e8d4a8" stroke="__LN__" stroke-width="3"/><path d="M226 100 a16 16 0 1 1 20 -20 a10 10 0 1 0 -12 14 z" fill="#e8d4a8" stroke="__LN__" stroke-width="3"/>' }
];

/* ── 翅膀 — 5 款(身後) ── */
P.wing = [
  { id:0, n:'無', ns:'不裝', lock:null, svg:'' },
  { id:1, n:'天使白翼', ns:'天使翅膀', lock:{t:'soon'},
    svg:'<path d="M120 268 c-34 -18 -62 -14 -80 6 16 2 26 8 32 16 -10 0 -18 3 -24 9 10 2 18 6 23 12 -7 2 -12 6 -15 12 20 6 44 -2 64 -22 z" fill="#f5f2ff" stroke="__LN__" stroke-width="3"/><path d="M240 268 c34 -18 62 -14 80 6 -16 2 -26 8 -32 16 10 0 18 3 24 9 -10 2 -18 6 -23 12 7 2 12 6 15 12 -20 6 -44 -2 -64 -22 z" fill="#f5f2ff" stroke="__LN__" stroke-width="3"/>' },
  { id:2, n:'惡魔黑翼', ns:'小惡魔翅膀', lock:{t:'soon'},
    svg:'<path d="M122 270 c-30 -22 -58 -24 -76 -10 12 4 20 10 24 18 l-16 2 18 12 -10 6 c16 8 40 2 60 -14 z" fill="#5a3d78" stroke="__LN__" stroke-width="3"/><path d="M238 270 c30 -22 58 -24 76 -10 -12 4 -20 10 -24 18 l16 2 -18 12 10 6 c-16 8 -40 2 -60 -14 z" fill="#5a3d78" stroke="__LN__" stroke-width="3"/>' },
  { id:3, n:'妖精晶翼', ns:'妖精翅膀', lock:{t:'soon'},
    svg:'<g opacity="0.85"><ellipse cx="112" cy="266" rx="34" ry="18" transform="rotate(-28 112 266)" fill="#b8f0e4" stroke="__LN__" stroke-width="3"/><ellipse cx="118" cy="296" rx="24" ry="13" transform="rotate(-12 118 296)" fill="#d4f5ee" stroke="__LN__" stroke-width="3"/><ellipse cx="248" cy="266" rx="34" ry="18" transform="rotate(28 248 266)" fill="#b8f0e4" stroke="__LN__" stroke-width="3"/><ellipse cx="242" cy="296" rx="24" ry="13" transform="rotate(12 242 296)" fill="#d4f5ee" stroke="__LN__" stroke-width="3"/></g>' },
  { id:4, n:'蝴蝶彩翼', ns:'蝴蝶翅膀', lock:{t:'soon'},
    svg:'<path d="M124 262 c-28 -26 -56 -30 -72 -16 -10 10 -6 26 10 34 -12 4 -14 16 -4 24 12 10 36 6 66 -20 z" fill="#ffb8d9" stroke="__LN__" stroke-width="3"/><circle cx="92" cy="270" r="7" fill="#a04fd4"/><circle cx="86" cy="296" r="5" fill="#a04fd4"/><path d="M236 262 c28 -26 56 -30 72 -16 10 10 6 26 -10 34 12 4 14 16 4 24 -12 10 -36 6 -66 -20 z" fill="#ffb8d9" stroke="__LN__" stroke-width="3"/><circle cx="268" cy="270" r="7" fill="#a04fd4"/><circle cx="274" cy="296" r="5" fill="#a04fd4"/>' }
];

/* ── 尾巴 — 7 款(身後右下) ── */
P.tail = [
  { id:0, n:'無', ns:'不裝', lock:null, svg:'' },
  { id:1, n:'貓貓尾', ns:'貓尾巴', lock:{t:'soon'},
    svg:'<path d="M232 390 c26 4 42 -6 46 -28 3 -18 -4 -34 -18 -42 8 12 10 26 4 38 -6 12 -18 18 -34 16 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/>' },
  { id:2, n:'搖搖犬尾', ns:'狗尾巴', lock:{t:'soon'},
    svg:'<path d="M232 388 c20 0 34 -10 38 -28 3 -14 -2 -26 -12 -34 4 10 4 20 -2 28 -6 10 -14 14 -26 14 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/><path d="M262 336 c4 -4 10 -6 16 -6 -2 6 -6 10 -12 12 z" fill="#fff" stroke="__LN__" stroke-width="2.5"/>' },
  { id:3, n:'圓球兔尾', ns:'兔尾球', lock:{t:'soon'},
    svg:'<circle cx="220" cy="386" r="15" fill="#fff" stroke="__LN__" stroke-width="3.5"/>' },
  { id:4, n:'蜥蜴龍尾', ns:'小龍尾', lock:{t:'soon'},
    svg:'<path d="M228 392 c30 6 52 -2 60 -24 6 -16 0 -32 -14 -40 6 12 6 24 -2 34 -10 12 -26 16 -44 12 z" fill="#54b98a" stroke="__LN__" stroke-width="3.5"/><path d="M270 340 l8 -12 4 14 z" fill="#3f8a68" stroke="__LN__" stroke-width="2.5"/><path d="M282 352 l12 -8 -2 14 z" fill="#3f8a68" stroke="__LN__" stroke-width="2.5"/>' },
  { id:5, n:'閃亮魚尾', ns:'魚尾巴', lock:{t:'soon'},
    svg:'<path d="M226 392 c22 8 40 4 50 -10 -4 12 -4 22 2 30 -14 2 -24 -2 -30 -10 -2 8 -8 14 -16 16 2 -10 0 -20 -6 -26 z" fill="#7ac9e8" stroke="__LN__" stroke-width="3.5"/><circle cx="248" cy="396" r="3" fill="#fff" opacity="0.8"/><circle cx="260" cy="390" r="2.5" fill="#fff" opacity="0.8"/>' },
  { id:6, n:'蓬蓬狐尾', ns:'狐狸尾', lock:{t:'soon'},
    svg:'<path d="M228 394 c28 10 52 4 62 -18 8 -18 2 -38 -14 -48 8 14 8 30 -2 42 -12 14 -30 18 -46 12 z" fill="__HC__" stroke="__LN__" stroke-width="3.5"/><path d="M276 330 c8 -2 16 0 22 6 -8 14 -18 20 -30 18 z" fill="#fff" stroke="__LN__" stroke-width="2.5"/>' }
];

/* ── 手持物 — 11 款(右手 262,318 附近,最前層) ── */
P.held = [
  { id:0, n:'空手', ns:'空空手', lock:null, svg:'' },
  { id:1, n:'勇者長劍', ns:'小小劍', lock:null,
    svg:'<g transform="rotate(-18 262 318)"><path d="M259 318 l0 -84 3 -10 3 10 0 84 z" fill="#d4dbe8" stroke="__LN__" stroke-width="3"/><path d="M248 318 l28 0 0 8 -28 0 z" fill="#c9a441" stroke="__LN__" stroke-width="3"/><path d="M258 326 l8 0 0 26 c0 4 -8 4 -8 0 z" fill="#8a5a2f" stroke="__LN__" stroke-width="3"/></g>' },
  { id:2, n:'長柄戰戟', ns:'長長槍', lock:{t:'soon'},
    svg:'<g transform="rotate(-8 262 330)"><path d="M260 420 l0 -170 4 0 0 170 z" fill="#8a5a2f" stroke="__LN__" stroke-width="3"/><path d="M262 250 l-12 -22 12 -12 12 12 z" fill="#d4dbe8" stroke="__LN__" stroke-width="3"/></g>' },
  { id:3, n:'能量手槍', ns:'咻咻槍', lock:{t:'soon'},
    svg:'<g transform="rotate(-10 262 318)"><path d="M244 310 l40 0 0 12 -24 0 -2 14 -10 0 2 -14 -6 0 z" fill="#5a6b8a" stroke="__LN__" stroke-width="3"/><circle cx="286" cy="316" r="4" fill="#7ae0ff" stroke="__LN__" stroke-width="2"/></g>' },
  { id:4, n:'星辰魔杖', ns:'魔法棒', lock:null,
    svg:'<g transform="rotate(-14 262 318)"><path d="M260 336 l0 -78 4 0 0 78 z" fill="#a06bd4" stroke="__LN__" stroke-width="3"/><path d="M262 240 l5 12 13 2 -9 9 2 13 -11 -6 -11 6 2 -13 -9 -9 13 -2 z" fill="#ffd35a" stroke="__LN__" stroke-width="3"/></g>' },
  { id:5, n:'智慧之書', ns:'魔法書', lock:{t:'soon'},
    svg:'<g transform="rotate(8 258 320)"><path d="M234 304 l24 6 24 -6 0 34 -24 6 -24 -6 z" fill="#4457c9" stroke="__LN__" stroke-width="3"/><path d="M258 310 l0 34" stroke="__LN__" stroke-width="2.5"/><path d="M240 314 l12 3 M240 322 l12 3 M264 317 l12 -3 M264 325 l12 -3" stroke="#c9d4ff" stroke-width="2.5"/></g>' },
  { id:6, n:'影刃匕首', ns:'小匕首', lock:{t:'soon'},
    svg:'<g transform="rotate(-24 262 318)"><path d="M260 318 l0 -40 3 -8 3 8 0 40 z" fill="#b8c4d4" stroke="__LN__" stroke-width="3"/><path d="M252 318 l20 0 0 6 -20 0 z" fill="#5a3d78" stroke="__LN__" stroke-width="3"/><path d="M259 324 l8 0 0 16 c0 3 -8 3 -8 0 z" fill="#3d2a54" stroke="__LN__" stroke-width="3"/></g>' },
  { id:7, n:'守護棍棒', ns:'大棒棒', lock:{t:'soon'},
    svg:'<g transform="rotate(-16 262 322)"><path d="M256 356 l-8 -88 c-1 -12 26 -12 25 0 l-8 88 z" fill="#b98a5e" stroke="__LN__" stroke-width="3"/><circle cx="252" cy="278" r="3" fill="#8a5a2f"/><circle cx="268" cy="290" r="3" fill="#8a5a2f"/></g>' },
  { id:8, n:'預言水晶球', ns:'水晶球', lock:{t:'soon'},
    svg:'<path d="M244 322 l36 0 -5 10 -26 0 z" fill="#c9a441" stroke="__LN__" stroke-width="3"/><circle cx="262" cy="302" r="20" fill="#b8e4ff" opacity="0.9" stroke="__LN__" stroke-width="3"/><path d="M252 294 a12 12 0 0 1 8 -4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>' },
  { id:9, n:'不屈之盾', ns:'大盾牌', lock:{t:'soon'},
    svg:'<path d="M240 280 c14 -6 30 -6 44 0 2 26 -4 48 -22 60 -18 -12 -24 -34 -22 -60 z" fill="#5a8ad4" stroke="__LN__" stroke-width="3.5"/><path d="M262 288 l6 10 -6 10 -6 -10 z" fill="#ffd35a" stroke="__LN__" stroke-width="2.5"/>' },
  { id:10, n:'空手魔法', ns:'手手魔法', lock:{t:'soon'},
    svg:'<circle cx="266" cy="300" r="13" fill="#ffdf8a" opacity="0.9" stroke="#ffb84f" stroke-width="3"/><path d="M266 284 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1 z" fill="#fff"/><circle cx="286" cy="286" r="3.5" fill="#ffdf8a"/><circle cx="250" cy="284" r="2.8" fill="#ffdf8a"/>' },
  /* ★ 2026-12-24 聖誕節系列:單張道具圖＋prop 定位(k:'held' 對四體型的手;gx/gy=圖上被手抓住的位置比例,wf=寬是頭寬的幾倍) */
  { id:11, n:'聖誕襪', ns:'聖誕襪襪', lock:{t:'fest', f:'xmas'}, svg:'', img:'held_xmas_stocking.webp', prop:{k:'held', ar:0.63, wf:0.75, gx:0.45, gy:0.05} },
  { id:12, n:'槲寄生花圈', ns:'聖誕花圈', lock:{t:'fest', f:'xmas'}, svg:'', img:'held_xmas_wreath.webp', prop:{k:'held', ar:0.94, wf:1.00, gx:0.50, gy:0.06} },
  { id:13, n:'聖誕卡', ns:'聖誕卡片', lock:{t:'fest', f:'xmas'}, svg:'', img:'held_xmas_card.webp', prop:{k:'held', ar:0.88, wf:0.80, gx:0.18, gy:0.92} },
  { id:14, n:'聖誕禮物', ns:'禮物盒', lock:{t:'fest', f:'xmas'}, svg:'', img:'held_xmas_gifts.webp', prop:{k:'held', ar:0.82, wf:0.95, gx:0.50, gy:0.06} }
];

/* ── 配件:帽 / 眼鏡 / 項鍊 / 手鐲 / 披風 ── */
P.hat = [
  { id:0, n:'無', ns:'不戴', lock:null, svg:'' },
  { id:1, n:'尖頂魔法帽', ns:'魔法帽', lock:null,
    svg:'<path d="M110 104 l140 0 c6 0 6 8 0 9 l-140 0 c-6 -1 -6 -9 0 -9 z" fill="#5a3d9e" stroke="__LN__" stroke-width="3"/><path d="M132 106 c6 -34 22 -58 48 -68 -4 12 -2 20 6 24 -12 18 -16 32 -14 44 z" fill="#6b4ab8" stroke="__LN__" stroke-width="3"/><circle cx="186" cy="62" r="6" fill="#ffd35a" stroke="__LN__" stroke-width="2.5"/>' },
  { id:2, n:'棒球帽', ns:'鴨舌帽', lock:{t:'soon'},
    svg:'<path d="M112 110 c0 -30 30 -50 68 -50 38 0 68 20 68 50 z" fill="#d45a5a" stroke="__LN__" stroke-width="3"/><path d="M240 110 l52 -2 c6 0 6 8 0 9 l-52 2 z" fill="#b84444" stroke="__LN__" stroke-width="3"/><circle cx="180" cy="62" r="5" fill="#fff" stroke="__LN__" stroke-width="2"/>' },
  { id:3, n:'花冠', ns:'小花圈', lock:{t:'soon'},
    svg:'<g stroke="__LN__" stroke-width="2.2"><circle cx="132" cy="102" r="7" fill="#ff9ab8"/><circle cx="156" cy="92" r="7" fill="#ffd35a"/><circle cx="180" cy="88" r="7" fill="#ff9ab8"/><circle cx="204" cy="92" r="7" fill="#8ad4a0"/><circle cx="228" cy="102" r="7" fill="#ffd35a"/></g>' },
  /* ★ v4.64.0(2026-07-20 第二輪)— 老師頭飾圖 10 款(prop 定位引擎:單張道具圖自動對位四體型)
   *   prop:{k:'hat', ar:寬高比(抽件實測), wf:寬=頭寬×倍率, dy:垂直微調(504px)} */
  { id:4, n:'學生帽', ns:'學生帽', lock:{t:'quest'}, img:'hat_cadet.png',    prop:{k:'hat', ar:1.343, wf:1.28, dy:0} },
  { id:5, n:'棒球帽', ns:'棒球帽', lock:{t:'quest'}, img:'hat_baseball.png', prop:{k:'hat', ar:1.182, wf:1.28, dy:0} },
  { id:6, n:'報童帽', ns:'報童帽', lock:null, img:'hat_newsboy.png',  prop:{k:'hat', ar:1.317, wf:1.32, dy:0} },
  { id:7, n:'紳士帽', ns:'紳士帽', lock:null, img:'hat_fedora.png',   prop:{k:'hat', ar:1.517, wf:1.34, dy:0} },
  { id:8, n:'漁夫帽', ns:'漁夫帽', lock:null, img:'hat_bucket.png',   prop:{k:'hat', ar:1.337, wf:1.32, dy:0} },
  { id:9, n:'蝴蝶結草帽', ns:'草帽', lock:null, img:'hat_straw.png',  prop:{k:'hat', ar:1.372, wf:1.48, dy:4} },
  { id:10, n:'星星魔法帽', ns:'魔法帽', lock:null, img:'hat_witch.png', prop:{k:'hat', ar:1.210, wf:1.45, dy:0} },
  { id:11, n:'針織毛帽', ns:'毛毛帽', lock:null, img:'hat_beanie.png', prop:{k:'hat', ar:1.117, wf:1.18, dy:2} },
  { id:12, n:'畫家貝雷帽', ns:'貝雷帽', lock:null, img:'hat_beret.png', prop:{k:'hat', ar:1.585, wf:1.26, dy:0} },
  { id:13, n:'緞帶平頂草帽', ns:'平頂草帽', lock:null, img:'hat_boater.png', prop:{k:'hat', ar:1.739, wf:1.46, dy:2} },
  { id:14, n:'聖誕帽', ns:'聖誕帽帽', lock:{t:'fest', f:'xmas'}, img:'hat_santa.webp', prop:{k:'hat', ar:1.33, wf:1.40, dy:12} }   /* ★ 2026-12-24 聖誕節系列(節慶限定) */
];
P.glasses = [
  { id:0, n:'無', ns:'不戴', lock:null, svg:'' },
  { id:1, n:'圓框眼鏡', ns:'圓眼鏡', lock:null,
    svg:'<g fill="none" stroke="__LN__" stroke-width="3.5"><circle cx="150" cy="167" r="18"/><circle cx="210" cy="167" r="18"/><path d="M168 165 q12 -6 24 0 M132 162 l-24 -6 M228 162 l24 -6"/></g>' },
  { id:2, n:'方框眼鏡', ns:'方眼鏡', lock:{t:'soon'},
    svg:'<g fill="none" stroke="__LN__" stroke-width="3.5"><rect x="132" y="152" width="36" height="28" rx="6"/><rect x="192" y="152" width="36" height="28" rx="6"/><path d="M168 164 l24 0 M132 160 l-24 -5 M228 160 l24 -5"/></g>' },
  { id:3, n:'星星墨鏡', ns:'酷墨鏡', lock:{t:'soon'},
    svg:'<g stroke="__LN__" stroke-width="3"><path d="M132 154 l7 20 -20 -13 24 0 -20 13 z M192 154 l7 20 -20 -13 24 0 -20 13 z" fill="#2b2b33" transform="translate(11 0) scale(1.55) translate(-58 -87)"/><path d="M130 152 l40 0 4 26 -48 0 z" fill="#2b2b33"/><path d="M190 152 l40 0 4 26 -48 0 z" fill="#2b2b33"/><path d="M170 162 l20 0 M130 158 l-22 -5 M234 158 l22 -5" fill="none"/></g>' },
  /* ★ v4.55.5(2026-07-18)— 老師 20 張變體圖第三批:黑框眼鏡(PNG 四體型;SVG 後備借方框路徑) */
  { id:4, n:'經典黑框眼鏡', ns:'黑框眼鏡', lock:null,
    _offImg:['glasses_black_boy.png','glasses_black_girl.png','glasses_black_kidboy.png','glasses_black_kidgirl.png'],   /* ★ v4.64.0 修4:舊圖破檔→停用(_offImg 資料保留·PNG 模式自動隱藏) */
    svg:'<g fill="none" stroke="#22222a" stroke-width="5"><rect x="132" y="152" width="36" height="28" rx="6"/><rect x="192" y="152" width="36" height="28" rx="6"/><path d="M168 164 l24 0 M132 160 l-24 -6 M228 160 l24 -6"/></g>' },
  /* ★ v4.64.0(2026-07-20 第二輪)— 老師眼鏡圖 10 款(prop 定位引擎·對瞳孔中線)
   * ★ v4.64.0(第四輪)— 鏡片雙版:img=白鏡片原圖版 / clearImg=鏡片透明版(透出眼睛),
   *   玩家以眼鏡頁「鏡片樣式」開關(cfg.glsClear·預設透明)切換;墨鏡單版無 clearImg */
  { id:5, n:'酷炫墨鏡', ns:'酷墨鏡', lock:{t:'quest'}, img:'gls_sun.png',        prop:{k:'gls', ar:2.886, wf:1.06, dy:0} },
  { id:6, n:'紳士單片眼鏡', ns:'單眼鏡', lock:null, img:'gls_monocle.png', clearImg:'gls_monocle_clear.png', prop:{k:'gls', ar:0.810, wf:0.42, dy:8, dx:14} },
  { id:7, n:'黑粗框眼鏡', ns:'粗框眼鏡', lock:null, img:'gls_bold.png',   clearImg:'gls_bold_clear.png', prop:{k:'gls', ar:2.860, wf:1.06, dy:0} },
  { id:8, n:'金眉框眼鏡', ns:'金眉框', lock:null, img:'gls_browgold.png', clearImg:'gls_browgold_clear.png', prop:{k:'gls', ar:2.820, wf:1.06, dy:0} },
  { id:9, n:'黑眉框眼鏡', ns:'黑眉框', lock:null, img:'gls_browblack.png', clearImg:'gls_browblack_clear.png', prop:{k:'gls', ar:3.325, wf:1.06, dy:0} },
  { id:10, n:'無框斯文眼鏡', ns:'無框眼鏡', lock:null, img:'gls_rimless.png', clearImg:'gls_rimless_clear.png', prop:{k:'gls', ar:3.351, wf:1.04, dy:0} },
  { id:11, n:'金圓框眼鏡', ns:'金圓框', lock:null, img:'gls_roundgold.png', clearImg:'gls_roundgold_clear.png', prop:{k:'gls', ar:2.246, wf:1.06, dy:0} },
  { id:12, n:'黑圓框眼鏡', ns:'黑圓框', lock:null, img:'gls_roundblack.png', clearImg:'gls_roundblack_clear.png', prop:{k:'gls', ar:2.727, wf:1.06, dy:0} },
  { id:13, n:'細方框眼鏡', ns:'細框眼鏡', lock:null, img:'gls_slim.png',   clearImg:'gls_slim_clear.png', prop:{k:'gls', ar:4.186, wf:1.04, dy:0} },
  { id:14, n:'酒紅框眼鏡', ns:'紅框眼鏡', lock:null, img:'gls_red.png',    clearImg:'gls_red_clear.png', prop:{k:'gls', ar:3.012, wf:1.06, dy:0} }
];
P.neck = [
  { id:0, n:'無', ns:'不戴', lock:null, svg:'' },
  { id:1, n:'星星項鍊', ns:'星星鍊', lock:null,
    svg:'<path d="M154 238 q26 18 52 0" fill="none" stroke="#c9a441" stroke-width="3"/><path d="M180 250 l3 7 8 1 -6 6 2 8 -7 -4 -7 4 2 -8 -6 -6 8 -1 z" fill="#ffd35a" stroke="__LN__" stroke-width="2.2"/>' },
  { id:2, n:'愛心項鍊', ns:'愛心鍊', lock:{t:'soon'},
    svg:'<path d="M154 238 q26 18 52 0" fill="none" stroke="#d4d9e0" stroke-width="3"/><path d="M180 266 c-8 -6 -11 -10 -11 -14 0 -4 3 -6 6 -6 2 0 4 1 5 3 1 -2 3 -3 5 -3 3 0 6 2 6 6 0 4 -3 8 -11 14 z" fill="#ff7a9e" stroke="__LN__" stroke-width="2.2"/>' },
  { id:3, n:'領巾', ns:'小領巾', lock:{t:'soon'},
    svg:'<path d="M150 236 q30 22 60 0 l-8 14 q-22 12 -44 0 z" fill="#e2603f" stroke="__LN__" stroke-width="3"/><path d="M176 250 l8 0 -2 22 -4 4 -4 -4 z" fill="#e2603f" stroke="__LN__" stroke-width="3"/>' }
];
P.wrist = [
  { id:0, n:'無', ns:'不戴', lock:null, svg:'' },
  { id:1, n:'金色手鐲', ns:'金手環', lock:null,
    svg:'<path d="M112 322 q12 8 24 0 l0 8 q-12 8 -24 0 z" fill="#ffd35a" stroke="__LN__" stroke-width="2.5"/>' },
  { id:2, n:'串珠手鐲', ns:'珠珠環', lock:{t:'soon'},
    svg:'<g stroke="__LN__" stroke-width="2"><circle cx="115" cy="326" r="4" fill="#ff9ab8"/><circle cx="123" cy="329" r="4" fill="#8ad4a0"/><circle cx="131" cy="326" r="4" fill="#7ac9e8"/></g>' },
  { id:3, n:'勇氣護腕', ns:'護手套', lock:{t:'soon'},
    svg:'<path d="M240 316 q-14 8 -26 0 l0 14 q12 8 26 0 z" fill="#8a5a2f" stroke="__LN__" stroke-width="2.5"/><path d="M228 320 l0 8" stroke="#ffd35a" stroke-width="2.5"/>' }
];
P.cape = [
  { id:0, n:'無', ns:'不穿', lock:null, b:'', f:'' },
  { id:1, n:'冒險者披風', ns:'冒險披風', lock:null,
    b:'<path d="M136 244 l88 0 c18 60 22 118 14 168 -34 14 -82 14 -116 0 -8 -50 -4 -108 14 -168 z" fill="#c94848" stroke="__LN__" stroke-width="3.5"/>',
    f:'<path d="M148 240 l64 0 c5 0 8 6 4 10 l-14 10 -44 0 -14 -10 c-4 -4 -1 -10 4 -10 z" fill="#a83838" stroke="__LN__" stroke-width="3"/>' },
  { id:2, n:'魔導士披風', ns:'魔法披風', lock:{t:'soon'},
    b:'<path d="M136 244 l88 0 c18 60 22 118 14 168 -34 14 -82 14 -116 0 -8 -50 -4 -108 14 -168 z" fill="#4a3d8a" stroke="__LN__" stroke-width="3.5"/><circle cx="160" cy="330" r="4" fill="#ffd35a"/><circle cx="204" cy="360" r="3.5" fill="#ffd35a"/><circle cx="180" cy="300" r="3" fill="#ffd35a"/>',
    f:'<path d="M148 240 l64 0 c5 0 8 6 4 10 l-14 10 -44 0 -14 -10 c-4 -4 -1 -10 4 -10 z" fill="#38306b" stroke="__LN__" stroke-width="3"/>' },
  { id:3, n:'王族披風', ns:'國王披風', lock:{t:'soon'},
    b:'<path d="M136 244 l88 0 c18 60 22 118 14 168 -34 14 -82 14 -116 0 -8 -50 -4 -108 14 -168 z" fill="#8a2f5a" stroke="__LN__" stroke-width="3.5"/><path d="M134 400 c36 16 88 16 106 0 l4 14 c-38 16 -76 16 -114 0 z" fill="#f5f0e6" stroke="__LN__" stroke-width="3"/>',
    f:'<path d="M148 240 l64 0 c5 0 8 6 4 10 l-14 10 -44 0 -14 -10 c-4 -4 -1 -10 4 -10 z" fill="#6b2444" stroke="__LN__" stroke-width="3"/><circle cx="180" cy="248" r="5" fill="#ffd35a" stroke="__LN__" stroke-width="2"/>' }
];

/* ── ★ v4.55.1 新分類(老師指定模組):耳環 / 口罩 / 襪子 — 佔位就緒,等素材圖 ── */
P.earring = [ { id:0, n:'無', ns:'不戴', lock:null } ];
/* ★ v5.10.0 — 動物面具 25 款正式接線(老師 2026-08-03):
 *   素材=老師 5×5 全圖切割去背(mask_01~25.png·avatar_parts/·新檔名首抓不受舊快取影響);
 *   全款 lock:{t:'summon'} 靜態鎖 → 召喚水晶每抽 1% 機率隨機獲得一款未擁有面具
 *   (_avatarMaskUnlockOnSummon·比照 v4.83.0 卡片背景召喚 1% 前例·集滿 25 款後不再中);
 *   prop:{k:'mask'} 新錨點=整臉覆蓋·眼線對位(見 _avAccLayer);渲染移至眼鏡之上、頭戴之下 */
P.mask    = [
  { id:0,  n:'無', ns:'不戴', lock:null },
  { id:1,  n:'天竺鼠面具',   ns:'天竺鼠',  lock:{t:'summon'}, img:'mask_01.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:2,  n:'乳牛面具',     ns:'小乳牛',  lock:{t:'summon'}, img:'mask_02.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:3,  n:'老虎面具',     ns:'小老虎',  lock:{t:'summon'}, img:'mask_03.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:4,  n:'兔子面具',     ns:'小兔兔',  lock:{t:'summon'}, img:'mask_04.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:5,  n:'青龍面具',     ns:'小青龍',  lock:{t:'summon'}, img:'mask_05.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:6,  n:'眼鏡蛇面具',   ns:'小蛇蛇',  lock:{t:'summon'}, img:'mask_06.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:7,  n:'小馬面具',     ns:'小馬馬',  lock:{t:'summon'}, img:'mask_07.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:8,  n:'綿羊面具',     ns:'小綿羊',  lock:{t:'summon'}, img:'mask_08.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:9,  n:'猴子面具',     ns:'小猴子',  lock:{t:'summon'}, img:'mask_09.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:10, n:'麻雀面具',     ns:'小麻雀',  lock:{t:'summon'}, img:'mask_10.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:11, n:'小豬面具',     ns:'小豬豬',  lock:{t:'summon'}, img:'mask_11.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:12, n:'柴犬面具',     ns:'小柴犬',  lock:{t:'summon'}, img:'mask_12.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:13, n:'哈士奇面具',   ns:'哈士奇',  lock:{t:'summon'}, img:'mask_13.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:14, n:'貴賓狗面具',   ns:'貴賓狗',  lock:{t:'summon'}, img:'mask_14.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:15, n:'黃金獵犬面具', ns:'黃金犬',  lock:{t:'summon'}, img:'mask_15.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:16, n:'瑪爾濟斯面具', ns:'白狗狗',  lock:{t:'summon'}, img:'mask_16.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:17, n:'虎斑貓面具',   ns:'橘貓咪',  lock:{t:'summon'}, img:'mask_17.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:18, n:'黑貓面具',     ns:'小黑貓',  lock:{t:'summon'}, img:'mask_18.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:19, n:'白貓面具',     ns:'小白貓',  lock:{t:'summon'}, img:'mask_19.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:20, n:'三花貓面具',   ns:'三花貓',  lock:{t:'summon'}, img:'mask_20.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:21, n:'獅子面具',     ns:'小獅子',  lock:{t:'summon'}, img:'mask_21.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:22, n:'黑熊面具',     ns:'小黑熊',  lock:{t:'summon'}, img:'mask_22.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:23, n:'熊貓面具',     ns:'熊貓',    lock:{t:'summon'}, img:'mask_23.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:24, n:'大象面具',     ns:'小象',    lock:{t:'summon'}, img:'mask_24.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} },
  { id:25, n:'狐狸面具',     ns:'狐狸面具',lock:{t:'summon'}, img:'mask_25.png', prop:{k:'mask', ar:1.0, wf:1.25, dy:0} }
];
P.sock    = [ { id:0, n:'無', ns:'不穿', lock:null } ];

/* ── 上衣 — 10 款(蓋在軀幹 y248~352) ── */
function topBase(fill, extra){
  return '<path d="M180 226 c-28 2 -46 15 -48 38 l-4 66 c0 8 6 12 12 12 l80 0 c6 0 12 -4 12 -12 l-4 -66 c-2 -23 -20 -36 -48 -38 z" fill="'+fill+'" stroke="__LN__" stroke-width="3.5"/>'
   +'<path d="M133 260 c-9 4 -14 12 -15 23 l-3 44 c0 7 5 12 11 12 7 0 11 -5 11 -12 l0 -63 z" fill="'+fill+'" stroke="__LN__" stroke-width="3.5"/>'
   +'<path d="M227 260 c9 4 14 12 15 23 l3 44 c0 7 -5 12 -11 12 -7 0 -11 -5 -11 -12 l0 -63 z" fill="'+fill+'" stroke="__LN__" stroke-width="3.5"/>' + (extra||'');
}
P.top = [
  { id:0, n:'預設運動服', ns:'運動服', lock:null, svg:topBase('#f2b03f','<path d="M162 234 q18 12 36 0" fill="none" stroke="__LN__" stroke-width="3"/>') },   /* ★ v4.58.0 更名(PNG 模式選此=素體內建運動服) */
  { id:1, n:'學園襯衫', ns:'小襯衫', lock:null, svg:topBase('#f5f2ee','<path d="M180 232 l-10 14 10 8 10 -8 z" fill="#d4dbe8" stroke="__LN__" stroke-width="2.5"/><path d="M180 254 l0 84" stroke="__LN__" stroke-width="2.5"/><circle cx="180" cy="268" r="2.5" fill="__LN__"/><circle cx="180" cy="290" r="2.5" fill="__LN__"/><circle cx="180" cy="312" r="2.5" fill="__LN__"/>') },
  { id:2, n:'連帽外套', ns:'帽T', lock:null, svg:topBase('#5a8ad4','<path d="M152 236 c8 -12 48 -12 56 0 4 8 -4 14 -12 12 -10 -3 -22 -3 -32 0 -8 2 -16 -4 -12 -12 z" fill="#4a76b8" stroke="__LN__" stroke-width="3"/><path d="M172 258 l0 16 M188 258 l0 16" stroke="#e8eef8" stroke-width="3.5" stroke-linecap="round"/>') },
  { id:3, n:'蓬蓬洋裝上身', ns:'洋裝', lock:null, svg:topBase('#ff9ab8','<path d="M158 238 q22 14 44 0 l0 8 q-22 12 -44 0 z" fill="#fff" stroke="__LN__" stroke-width="2.5"/><circle cx="180" cy="286" r="4" fill="#fff" stroke="__LN__" stroke-width="2"/>') },
  { id:4, n:'運動球衣', ns:'球衣', lock:null, svg:topBase('#54b98a','<path d="M148 300 l64 0" stroke="#fff" stroke-width="4"/><text x="180" y="292" font-size="26" font-weight="900" fill="#fff" text-anchor="middle" font-family="sans-serif">1</text>') },
  { id:5, n:'吊帶背心', ns:'小背心', lock:null, svg:topBase('#7a5ac9','<path d="M156 232 l10 20 M204 232 l-10 20" stroke="#ffd35a" stroke-width="4" stroke-linecap="round"/>') },
  { id:6, n:'和風羽織', ns:'和服', lock:{t:'soon'}, svg:topBase('#3f4d8a','<path d="M180 232 l-24 44 M180 232 l24 44" stroke="#e8eef8" stroke-width="4"/><path d="M148 300 l64 0 0 12 -64 0 z" fill="#c94848" stroke="__LN__" stroke-width="2.5"/>') },
  { id:7, n:'鎧甲胸擋', ns:'鎧甲', lock:{t:'soon'}, svg:topBase('#8a94a8','<path d="M158 244 l44 0 c6 22 4 44 -22 56 -26 -12 -28 -34 -22 -56 z" fill="#b8c4d4" stroke="__LN__" stroke-width="3"/><path d="M180 258 l5 9 -5 9 -5 -9 z" fill="#ffd35a" stroke="__LN__" stroke-width="2"/>') },
  { id:8, n:'魔女長袍上身', ns:'魔女袍', lock:{t:'soon'}, svg:topBase('#4a3d78','<path d="M156 240 q24 16 48 0 l-4 12 q-20 12 -40 0 z" fill="#38306b" stroke="__LN__" stroke-width="2.5"/><path d="M164 320 l8 -10 8 10 8 -10 8 -10 8 10" fill="none" stroke="#ffd35a" stroke-width="2.5"/>') },
  { id:9, n:'古埃及束衣', ns:'埃及裝', lock:{t:'soon'}, svg:topBase('#f0e2c4','<path d="M150 246 q30 22 60 0 l0 10 q-30 20 -60 0 z" fill="#3f8fd4" stroke="__LN__" stroke-width="2.5"/><path d="M150 250 q30 22 60 0" fill="none" stroke="#ffd35a" stroke-width="3"/>') },
  /* ★ v4.55.5(2026-07-18)— 老師 20 張變體圖第三批:6 款 PNG 服裝(SVG 後備借 topBase 換色;
   *   洋裝/西裝/吊帶為連身整套,含裙擺/褲管,佔上衣槽) */
  { id:10, n:'簡約白T恤', ns:'白T恤', lock:null,
    img:['top_tee_boy.png','top_tee_girl.png','top_tee_kidboy.png','top_tee_kidgirl.png'],
    svg:topBase('#f5f2ee','<path d="M162 234 q18 12 36 0" fill="none" stroke="__LN__" stroke-width="3"/>') },
  { id:11, n:'學生制服套裝', ns:'學生制服', lock:null,
    img:['top_uniform_boy.png','top_uniform_girl.png','top_uniform_kidboy.png','top_uniform_kidgirl.png'],
    svg:topBase('#3f4d8a','<path d="M180 232 l-10 14 10 8 10 -8 z" fill="#f5f2ee" stroke="__LN__" stroke-width="2.5"/><path d="M180 254 l0 84" stroke="__LN__" stroke-width="2.5"/>') },
  { id:12, n:'藍色連身長裙', ns:'藍長裙', lock:null,
    img:[null,'top_bluedress_girl.png',null,null],   /* ★ v4.58.0 僅少女體型有件 */
    svg:topBase('#7ac0e8','<path d="M158 238 q22 14 44 0 l0 8 q-22 12 -44 0 z" fill="#fff" stroke="__LN__" stroke-width="2.5"/>') },
  { id:13, n:'紳士西裝', ns:'帥西裝', lock:null,
    img:['top_suit_boy.png',null,null,null],   /* ★ v4.58.0 僅少年體型有件 */
    svg:topBase('#3a4560','<path d="M180 232 l-12 18 12 10 12 -10 z" fill="#f5f2ee" stroke="__LN__" stroke-width="2.5"/><path d="M176 242 l8 0 -4 30 z" fill="#8a3040"/>') },
  { id:14, n:'粉紅小洋裝', ns:'粉洋裝', lock:null,
    img:[null,null,null,'top_pinkdress_kidgirl.png'],   /* ★ v4.58.0 僅幼女體型有件(同色系差異稀疏,老師測試判定) */
    svg:topBase('#ff9ab8','<path d="M158 238 q22 14 44 0 l0 8 q-22 12 -44 0 z" fill="#fff" stroke="__LN__" stroke-width="2.5"/><circle cx="180" cy="286" r="4" fill="#fff" stroke="__LN__" stroke-width="2"/>') },
  { id:15, n:'吊帶短褲裝', ns:'吊帶裝', lock:null,
    img:[null,null,'top_overall_kidboy.png',null],   /* ★ v4.58.0 僅幼男體型有件 */
    svg:topBase('#4a76b8','<path d="M156 232 l10 20 M204 232 l-10 20" stroke="#3a5e94" stroke-width="4" stroke-linecap="round"/>') }
];

/* ── 下衣 — 10 款(y336~400) ── */
P.btm = [
  { id:0, n:'預設運動短褲', ns:'運動短褲', lock:null, svg:'<path d="M148 334 l64 0 4 40 c1 5 -3 8 -8 8 l-14 0 c-4 0 -7 -3 -8 -7 l-6 -24 -6 24 c-1 4 -4 7 -8 7 l-14 0 c-5 0 -9 -3 -8 -8 z" fill="#5a6b8a" stroke="__LN__" stroke-width="3.5"/>' },   /* ★ v4.58.0 更名 */
  { id:1, n:'百褶裙', ns:'小裙裙', lock:null, svg:'<path d="M150 334 l60 0 14 44 c2 5 -2 9 -7 9 l-74 0 c-5 0 -9 -4 -7 -9 z" fill="#c94858" stroke="__LN__" stroke-width="3.5"/><path d="M158 340 l-6 44 M172 340 l-3 46 M188 340 l3 46 M202 340 l6 44" stroke="#a83848" stroke-width="2.5" fill="none"/>' },
  { id:2, n:'長褲', ns:'長褲褲', lock:null, svg:'<path d="M148 334 l64 0 4 92 c0 5 -4 8 -9 8 l-12 0 c-4 0 -8 -3 -8 -8 l-7 -60 -7 60 c0 5 -4 8 -8 8 l-12 0 c-5 0 -9 -3 -9 -8 z" fill="#3f4d6b" stroke="__LN__" stroke-width="3.5"/>' },
  { id:3, n:'蓬蓬紗裙', ns:'蓬蓬裙', lock:null, svg:'<path d="M150 334 l60 0 16 40 c3 6 -1 12 -8 12 l-8 0 -8 -8 -8 8 -16 0 -8 -8 -8 8 -8 0 c-7 0 -11 -6 -8 -12 z" fill="#ffb8d9" stroke="__LN__" stroke-width="3.5"/>' },
  { id:4, n:'運動短裙褲', ns:'裙褲', lock:null, svg:'<path d="M150 334 l60 0 10 36 c2 5 -2 9 -7 9 l-66 0 c-5 0 -9 -4 -7 -9 z" fill="#54b98a" stroke="__LN__" stroke-width="3.5"/><path d="M150 342 l60 0" stroke="#fff" stroke-width="3"/>' },
  { id:5, n:'吊帶工作褲', ns:'吊帶褲', lock:null, svg:'<path d="M148 330 l64 0 4 96 c0 5 -4 8 -9 8 l-12 0 c-4 0 -8 -3 -8 -8 l-7 -60 -7 60 c0 5 -4 8 -8 8 l-12 0 c-5 0 -9 -3 -9 -8 z" fill="#4a76b8" stroke="__LN__" stroke-width="3.5"/><rect x="168" y="336" width="24" height="16" rx="3" fill="#3a5e94" stroke="__LN__" stroke-width="2.5"/>' },
  { id:6, n:'和風袴', ns:'和服褲', lock:{t:'soon'}, svg:'<path d="M146 334 l68 0 10 90 c1 5 -3 9 -8 9 l-16 0 c-4 0 -8 -3 -9 -8 l-11 -52 -11 52 c-1 5 -5 8 -9 8 l-16 0 c-5 0 -9 -4 -8 -9 z" fill="#8a3040" stroke="__LN__" stroke-width="3.5"/><path d="M160 344 l40 0" stroke="#ffd35a" stroke-width="3"/>' },
  { id:7, n:'鎧甲戰裙', ns:'鐵裙裙', lock:{t:'soon'}, svg:'<path d="M150 334 l60 0 10 36 c2 5 -2 9 -7 9 l-66 0 c-5 0 -9 -4 -7 -9 z" fill="#8a94a8" stroke="__LN__" stroke-width="3.5"/><path d="M162 340 l0 36 M180 340 l0 39 M198 340 l0 36" stroke="__LN__" stroke-width="2.5"/>' },
  { id:8, n:'魔女長裙', ns:'魔女裙', lock:{t:'soon'}, svg:'<path d="M148 334 l64 0 20 84 c2 6 -2 11 -8 11 l-88 0 c-6 0 -10 -5 -8 -11 z" fill="#4a3d78" stroke="__LN__" stroke-width="3.5"/><path d="M156 400 l10 -12 10 12 10 -12 10 12 10 -12 10 12" fill="none" stroke="#ffd35a" stroke-width="2.5"/>' },
  { id:9, n:'古埃及圍裙', ns:'埃及裙', lock:{t:'soon'}, svg:'<path d="M150 334 l60 0 6 52 c1 5 -3 9 -8 9 l-56 0 c-5 0 -9 -4 -8 -9 z" fill="#f0e2c4" stroke="__LN__" stroke-width="3.5"/><path d="M172 334 l16 0 -4 56 -8 0 z" fill="#3f8fd4" stroke="__LN__" stroke-width="2.5"/>' },
  /* ★ v4.55.5(2026-07-18)— 老師 20 張變體圖第三批(SVG 後備借長褲換色) */
  { id:10, n:'休閒牛仔褲', ns:'牛仔褲', lock:null,
    img:['btm_jeans_boy.png','btm_jeans_girl.png','btm_jeans_kidboy.png','btm_jeans_kidgirl.png'],
    svg:'<path d="M148 334 l64 0 4 92 c0 5 -4 8 -9 8 l-12 0 c-4 0 -8 -3 -8 -8 l-7 -60 -7 60 c0 5 -4 8 -8 8 l-12 0 c-5 0 -9 -3 -9 -8 z" fill="#4a76b8" stroke="__LN__" stroke-width="3.5"/>' }
];

/* ── 鞋子 — 10 款(y426~466) ── */
function shoeP(fill, extra){
  return '<path d="M152 432 l24 0 2 18 c0 5 -4 8 -9 8 l-16 0 c-6 0 -9 -5 -7 -10 z" fill="'+fill+'" stroke="__LN__" stroke-width="3.5"/>'
   +'<path d="M208 432 l-24 0 -2 18 c0 5 4 8 9 8 l16 0 c6 0 9 -5 7 -10 z" fill="'+fill+'" stroke="__LN__" stroke-width="3.5"/>' + (extra||'');
}
P.shoe = [
  { id:0, n:'打赤腳', ns:'光腳丫', lock:null, svg:shoeP('#e84f4f','<path d="M154 446 l20 0 M186 446 l20 0" stroke="#fff" stroke-width="3.5"/>') },   /* ★ v4.58.0 更名(PNG 模式選此=素體赤腳) */
  { id:1, n:'小皮鞋', ns:'皮鞋', lock:null, svg:shoeP('#6b4a2f') },
  { id:2, n:'長筒靴', ns:'長靴', lock:null, svg:'<path d="M154 404 l22 0 2 46 c0 5 -4 8 -9 8 l-14 0 c-6 0 -9 -5 -7 -10 z" fill="#8a5a2f" stroke="__LN__" stroke-width="3.5"/><path d="M206 404 l-22 0 -2 46 c0 5 4 8 9 8 l14 0 c6 0 9 -5 7 -10 z" fill="#8a5a2f" stroke="__LN__" stroke-width="3.5"/>' },
  { id:3, n:'瑪莉珍鞋', ns:'娃娃鞋', lock:null, svg:shoeP('#c94858','<path d="M156 440 l18 0 M186 440 l18 0" stroke="__LN__" stroke-width="2.5"/><circle cx="165" cy="440" r="2.2" fill="#ffd35a"/><circle cx="195" cy="440" r="2.2" fill="#ffd35a"/>') },
  { id:4, n:'涼鞋', ns:'涼涼鞋', lock:null, svg:shoeP('#f2b03f','<path d="M158 438 l14 8 M172 438 l-14 8 M202 438 l-14 8 M188 438 l14 8" stroke="__LN__" stroke-width="2.5"/>') },
  { id:5, n:'絨毛拖鞋', ns:'毛毛拖', lock:null, svg:shoeP('#ffb8d9','<circle cx="164" cy="438" r="4" fill="#fff"/><circle cx="196" cy="438" r="4" fill="#fff"/>') },
  { id:6, n:'忍者足袋', ns:'忍者鞋', lock:{t:'soon'}, svg:shoeP('#3f4d6b','<path d="M164 432 l0 24 M196 432 l0 24" stroke="__LN__" stroke-width="2.5"/>') },
  { id:7, n:'鐵甲戰靴', ns:'鐵靴靴', lock:{t:'soon'}, svg:shoeP('#8a94a8','<path d="M154 442 l22 0 M184 442 l22 0" stroke="__LN__" stroke-width="2.5"/>') },
  { id:8, n:'魔法星星鞋', ns:'星星鞋', lock:{t:'soon'}, svg:shoeP('#7a5ac9','<path d="M164 440 l2 4 4 1 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 -1 z" fill="#ffd35a"/><path d="M196 440 l2 4 4 1 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 -1 z" fill="#ffd35a"/>') },
  { id:9, n:'黃金法老鞋', ns:'金金鞋', lock:{t:'soon'}, svg:shoeP('#ffd35a','<path d="M154 446 l22 0 M184 446 l22 0" stroke="#c9a441" stroke-width="3"/>') },
  /* ★ v4.55.5(2026-07-18)— 老師 20 張變體圖第三批(SVG 後備借 shoeP 換色) */
  { id:10, n:'休閒帆布鞋', ns:'帆布鞋', lock:null,
    img:['shoe_sneaker_boy.png','shoe_sneaker_girl.png','shoe_sneaker_kidboy.png','shoe_sneaker_kidgirl.png'],
    svg:shoeP('#5a6b8a','<path d="M154 446 l20 0 M186 446 l20 0" stroke="#fff" stroke-width="3.5"/>') },
  { id:11, n:'學生皮鞋襪', ns:'制服鞋', lock:null,
    _offImg:['shoe_loafer_boy.png','shoe_loafer_girl.png','shoe_loafer_kidboy.png','shoe_loafer_kidgirl.png'],
    svg:shoeP('#4a3428','<path d="M154 438 l22 0 M184 438 l22 0" stroke="#f5f2ee" stroke-width="3"/>') },
  { id:12, n:'黑亮皮鞋', ns:'黑皮鞋', lock:null,
    _offImg:['shoe_leather_boy.png','shoe_leather_girl.png','shoe_leather_kidboy.png','shoe_leather_kidgirl.png'],
    svg:shoeP('#22222a') }
];

/* ── 整套造型(★ v4.59.0)— 整張取代素體基礎圖(選擇時隱藏素體·老師裁定) ──
 * img=[少年,少女,男童,女童] 四體型陣列·缺格 null 該體型自動隱藏(沿用 v4.58.0 機制)
 * 素材 504×720 同素體規格·頭頂/腳底已對齊素體幾何·其餘圖層(髮/鏡/帽/手持)照常疊加 */
P.full = [
  { id:0, n:'無(自由搭配)', ns:'自己搭配', lock:null, img:null },
  { id:1, n:'輕裝大劍士套裝', ns:'大劍士裝', lock:null,
    img:[null, null, 'fullbody_lightgreatsword_kidboy.png', null] },
  { id:2, n:'華麗細劍士套裝', ns:'細劍士裝', lock:null,
    img:[null, 'fullbody_fancyrapier_girl.png', null, null] },
  { id:3, n:'重裝鎧甲劍士套裝', ns:'鎧甲劍士裝', lock:null,
    img:['fullbody_heavysword_boy.png', null, null, null] },
  { id:4, n:'俏麗雙劍士套裝', ns:'雙劍士裝', lock:null,
    img:[null, null, null, 'fullbody_dualblade_kidgirl.png'] },
  { id:5, n:'水藍魔法師套裝', ns:'水水魔法裝', lock:null,
    img:[null, null, null, 'fullbody_aquamage_kidgirl.png'] },
  { id:6, n:'紫電魔法師套裝', ns:'閃電魔法裝', lock:null,
    img:[null, 'fullbody_thundermage_girl.png', null, null] },
  { id:7, n:'赤紅魔法師套裝', ns:'火火魔法裝', lock:null,
    img:['fullbody_flamemage_boy.png', null, null, null] },
  { id:8, n:'翠綠魔法師套裝', ns:'綠綠魔法裝', lock:null,
    img:[null, null, 'fullbody_forestmage_kidboy.png', null] },
  { id:9, n:'日式和服', ns:'和服', lock:null,
    img:['fullbody_kimono_boy.png', 'fullbody_kimono_girl.png', 'fullbody_kimono_kidboy.png', 'fullbody_kimono_kidgirl.png'] }
];

/* ── 整頭造型(★ v4.60.0 裁決二)— 脖子以上整頭(髮+五官)一起換 ──
 * 選擇時隱藏:素體頭(拆層)+髮型層+五官替換件(眉/眼/鼻/嘴);眼鏡/帽/耳等配件照常疊加
 * 素材=12 套裝頸線切割+連通過濾;長髮款(細劍士/紫電/水藍/女童和服)垂落至肩下的長髮
 * 歸屬於整身件側(頸線切割限制),整頭件僅含頸線以上部分 */
P.headfull = [
  { id:0, n:'預設頭部', ns:'原本的頭', lock:null, img:null },
  { id:1, n:'輕裝大劍士頭部', ns:'大劍士頭', lock:null, img:[null,null,'headfull_lightgreatsword_kidboy.png',null] },
  { id:2, n:'華麗細劍士頭部', ns:'細劍士頭', lock:null, img:[null,'headfull_fancyrapier_girl.png',null,null] },
  { id:3, n:'重裝鎧甲劍士頭部', ns:'鎧甲劍士頭', lock:null, img:['headfull_heavysword_boy.png',null,null,null] },
  { id:4, n:'俏麗雙劍士頭部', ns:'雙劍士頭', lock:null, img:[null,null,null,'headfull_dualblade_kidgirl.png'] },
  { id:5, n:'水藍魔法師頭部', ns:'水水魔法頭', lock:null, img:[null,null,null,'headfull_aquamage_kidgirl.png'] },
  { id:6, n:'紫電魔法師頭部', ns:'閃電魔法頭', lock:null, img:[null,'headfull_thundermage_girl.png',null,null] },
  { id:7, n:'赤紅魔法師頭部', ns:'火火魔法頭', lock:null, img:['headfull_flamemage_boy.png',null,null,null] },
  { id:8, n:'翠綠魔法師頭部', ns:'綠綠魔法頭', lock:null, img:[null,null,'headfull_forestmage_kidboy.png',null] },
  { id:9, n:'和服髮型頭部', ns:'和服頭', lock:null,
    img:['headfull_kimono_boy.png','headfull_kimono_girl.png','headfull_kimono_kidboy.png','headfull_kimono_kidgirl.png'] }
];

/* ── 整身造型(★ v4.60.0 裁決三)— 脖子以下整身(衣+手腳)一起換 ──
 * 選擇時隱藏:素體身(拆層)+上衣/下衣/襪/鞋圖層;手環/披風/項鍊/手持照常疊加 */
P.bodyfull = [
  { id:0, n:'預設身體', ns:'原本的身體', lock:null, img:null },
  { id:1, n:'輕裝大劍士裝束', ns:'大劍士身', lock:null, img:[null,null,'bodyfull_lightgreatsword_kidboy.png',null] },
  { id:2, n:'華麗細劍士裝束', ns:'細劍士身', lock:null, img:[null,'bodyfull_fancyrapier_girl.png',null,null] },
  { id:3, n:'重裝鎧甲劍士裝束', ns:'鎧甲劍士身', lock:null, img:['bodyfull_heavysword_boy.png',null,null,null] },
  { id:4, n:'俏麗雙劍士裝束', ns:'雙劍士身', lock:null, img:[null,null,null,'bodyfull_dualblade_kidgirl.png'] },
  { id:5, n:'水藍魔法師裝束', ns:'水水魔法身', lock:null, img:[null,null,null,'bodyfull_aquamage_kidgirl.png'] },
  { id:6, n:'紫電魔法師裝束', ns:'閃電魔法身', lock:null, img:[null,'bodyfull_thundermage_girl.png',null,null] },
  { id:7, n:'赤紅魔法師裝束', ns:'火火魔法身', lock:null, img:['bodyfull_flamemage_boy.png',null,null,null] },
  { id:8, n:'翠綠魔法師裝束', ns:'綠綠魔法身', lock:null, img:[null,null,'bodyfull_forestmage_kidboy.png',null] },
  { id:9, n:'和服裝束', ns:'和服身', lock:null,
    img:['bodyfull_kimono_boy.png','bodyfull_kimono_girl.png','bodyfull_kimono_kidboy.png','bodyfull_kimono_kidgirl.png'] }
];

/* ── ★ v4.64.0 髮型整頭件(P.hairhead)— 老師 2026-07-20 頭身新切法素材 25 件 14 款 ──
 * 檔名 {體型}_{款式}_head.png(avatar_parts/)·img=[少年,少女,男童,女童] 缺格 null 該體型隱藏
 * 選髮型=整顆頭取代(含五官·自動移除素體頭/套裝頭);染色走 headfull 引擎(髮色/膚色/瞳色可調)
 * 註:glasses 款為「附眼鏡整頭」;closedeyes 為「閉眼表情整頭」;
 *    ponytail2(kidgirl·藍運動衫批)命名暫定,待老師定名後只改 n/ns 即可 */
P.hairhead = [
  { id:0,  n:'預設頭部', ns:'原本的頭', lock:null, img:null },
  { id:1,  n:'蓬鬆層次髮', ns:'蓬蓬頭', lock:null, img:['boy_shaggy_head.png',null,null,null], hhRef:[[[67,64,62],[125,122,120],[181,179,178]],null,null,null] },   /* ★ 修5:kidboy_shaggy 實為少年圖→男童槽移除(該圖另立 id15) */
  { id:2,  n:'活力刺蝟頭', ns:'刺刺頭', lock:null, img:[null,null,'kidboy_spiky_head.png',null], hhRef:[null,null,[[49,49,48],[121,111,106],[180,165,156]],null] },
  { id:3,  n:'側編辮子髮', ns:'辮子頭', lock:null, img:[null,'girl_braid_head.png',null,'kidgirl_braid_head.png'], hhRef:[null,[[65,63,63],[117,113,115],[159,168,178]],null,[[62,59,57],[123,106,98],[179,153,148]]] },
  { id:4,  n:'恬靜閉眼髮', ns:'閉眼頭', lock:null, img:[null,'girl_closedeyes_head.png',null,'kidgirl_closedeyes_head.png'], hhRef:[null,[[57,55,55],[123,115,111]],null,[[61,59,57],[121,114,112]]] },
  { id:5,  n:'精靈金色捲髮', ns:'精靈捲捲', lock:null, img:[null,'girl_elfcurl_head.png',null,null], hhHue:[null,36.4,null,null] },
  { id:6,  n:'精靈波浪長髮', ns:'精靈波波', lock:null, img:[null,null,null,'kidgirl_elfwavy_head.png'], hhHue:[null,null,null,40.3] },
  { id:7,  n:'文青眼鏡髮', ns:'眼鏡頭', lock:null, img:[null,'girl_glasses_head.png','kidboy_glasses_head.png','kidgirl_glasses_head.png'], hhRef:[null,[[62,61,61],[120,114,113]],[[55,53,52],[122,118,116]],[[65,63,62],[120,103,96]]] },
  { id:8,  n:'超長直髮', ns:'超長直髮', lock:null, img:[null,'girl_longstraight_head.png',null,'kidgirl_longstraight_head.png'], hhRef:[null,[[72,70,70],[117,111,110]],null,[[65,64,64],[122,114,114]]] },
  { id:9,  n:'飄逸長捲髮', ns:'長捲捲', lock:null, img:[null,'girl_longwavy_head.png',null,'kidgirl_longwavy_head.png'], hhRef:[null,[[64,61,64],[118,112,114]],null,[[65,62,61],[116,103,100]]] },
  { id:10, n:'高馬尾', ns:'馬尾巴', lock:null, img:[null,'girl_ponytail_head.png',null,'kidgirl_ponytail_head.png'], hhRef:[null,[[61,60,60],[114,110,112],[151,160,179]],null,[[57,56,54],[117,104,100]]] },
  { id:11, n:'活力俏馬尾', ns:'俏馬尾', lock:null, img:[null,null,'kidgirl_ponytail2_head.png',null], hhRef:[null,null,[[50,49,48],[115,103,97]],null] },   /* ★ 修6:圖實為男童(檔名照舊)→移男童槽 */
  { id:12, n:'單側馬尾', ns:'側馬尾', lock:null, img:[null,'girl_sideponytail_head.png',null,'kidgirl_sideponytail_head.png'], hhRef:[null,[[67,65,68],[119,113,115]],null,[[64,62,61],[116,104,101]]] },
  { id:13, n:'雙馬尾', ns:'雙馬尾', lock:null, img:[null,'girl_twintail_head.png',null,'kidgirl_twintail_head.png'], hhRef:[null,[[65,63,67],[127,122,121]],null,[[63,59,59],[116,102,100]]] },
  { id:14, n:'波浪鮑伯頭', ns:'波波頭', lock:null, img:[null,'girl_wavybob_head.png',null,'kidgirl_wavybob_head.png'], hhRef:[null,[[66,64,67],[125,119,118]],null,[[68,64,64],[113,102,100]]] },
  /* ★ v4.64.0(第五輪)— 修5:kidboy_shaggy_head 實為少年圖·移入少年分頁另立款式;
   *   repo 另有兩件女童新髮未接線(curlybob/hime)一併掛上(命名暫定待老師確認) */
  { id:15, n:'隨性蓬亂髮', ns:'亂亂頭', lock:null, img:['kidboy_shaggy_head.png',null,null,null], hhRef:[[[67,64,65],[119,114,115],[178,177,177]],null,null,null] },
  { id:16, n:'捲髮鮑伯頭', ns:'捲波波頭', lock:null, img:[null,null,null,'kidgirl_curlybob_head.png'], hhRef:[null,null,null,[[67,63,62],[119,107,101],[175,172,172]]] },
  { id:17, n:'公主切長髮', ns:'公主切', lock:null, img:[null,null,null,'kidgirl_hime_head.png'], hhRef:[null,null,null,[[65,64,63],[122,113,112]]] },
  /* ── ★ v4.95.0(2026-07-25)老師 16 張全身圖切件·頭件(髮型) id18~33 ──
   *   頭件按「頭」縮放對位(眼線→base eyeY·下巴線→neck2·臉中線→cx)·留全下巴+全臉+全髮·零脖子;
   *   img 只填該體型格·其餘 null;hhRef 由頭件髮區實測取樣供 headfull 染髮引擎;
   *   命名/位置尺寸/移除由管理員在工房調(gameConfig/avatarPieceMeta + avatarPartDefaults·設為預設寫雲端全體套用)
   * ★ v5.523.3(2026-12-02・老師「先在工房關掉這幾款」)— id18~33 這 16 張 *_srcNN_head.png 從未上傳到 avatar_parts/
   *   (GitHub 與老師電腦都沒有;同批 *_srcNN_body.png 有),學生選了會沒有頭髮。
   *   依本檔既有停用手法把 img 改名 _offImg(資料原地保留、選單與隨機自動略過;已選過的學生自動顯示原本的頭)。
   *   之後老師把這 16 張圖放進 avatar_parts/,把 _offImg 改回 img 即可恢復。 */
  { id:18, n:'整齊短髮', ns:'乖乖短髮', lock:null, _offImg:['boy_src01_head.png',null,null,null], hhRef:[[[27,19,17],[61,55,55]],null,null,null] },
  { id:19, n:'蓬亂短髮', ns:'蓬蓬短髮', lock:null, _offImg:['boy_src06_head.png',null,null,null], hhRef:[[[25,19,19],[63,56,57],[74,65,66]],null,null,null] },
  { id:20, n:'刺蝟蓬鬆髮', ns:'刺刺頭', lock:null, _offImg:['boy_src10_head.png',null,null,null], hhRef:[[[27,21,21],[65,60,58]],null,null,null] },
  { id:21, n:'成熟俐落短髮', ns:'帥帥短髮', lock:null, _offImg:['boy_src13_head.png',null,null,null], hhRef:[[[19,15,14],[55,53,52]],null,null,null] },
  { id:22, n:'狂野刺蝟髮', ns:'亂亂刺刺', lock:null, _offImg:['boy_src14_head.png',null,null,null], hhRef:[[[13,8,7],[52,49,48]],null,null,null] },
  { id:23, n:'妹妹頭鮑伯A', ns:'妹妹頭A', lock:null, _offImg:[null,'girl_src02_head.png',null,null], hhRef:[null,[[20,16,16],[55,48,47],[66,59,59]],null,null] },
  { id:24, n:'妹妹頭鮑伯B', ns:'妹妹頭B', lock:null, _offImg:[null,'girl_src03_head.png',null,null], hhRef:[null,[[20,17,18],[49,48,49]],null,null] },
  { id:25, n:'妹妹頭鮑伯C', ns:'妹妹頭C', lock:null, _offImg:[null,'girl_src04_head.png',null,null], hhRef:[null,[[20,17,17],[54,54,54]],null,null] },
  { id:26, n:'清爽側馬尾', ns:'側馬尾', lock:null, _offImg:[null,'girl_src05_head.png',null,null], hhRef:[null,[[20,15,15],[60,57,58]],null,null] },
  { id:27, n:'單側長辮', ns:'長辮子', lock:null, _offImg:[null,'girl_src11_head.png',null,null], hhRef:[null,[[20,16,15],[51,49,49]],null,null] },
  { id:28, n:'低雙馬尾', ns:'低雙尾', lock:null, _offImg:[null,'girl_src12_head.png',null,null], hhRef:[null,[[14,10,7],[53,50,46]],null,null] },
  { id:29, n:'雙麻花辮', ns:'麻花辮', lock:null, _offImg:[null,'girl_src15_head.png',null,null], hhRef:[null,[[26,24,27],[52,50,52]],null,null] },
  { id:30, n:'活力高馬尾', ns:'高馬尾', lock:null, _offImg:[null,'girl_src16_head.png',null,null], hhRef:[null,[[17,14,15],[48,48,49]],null,null] },
  { id:31, n:'妹妹頭短髮', ns:'妹妹頭', lock:null, _offImg:[null,null,'kidboy_src07_head.png',null], hhRef:[null,null,[[10,9,9],[42,41,42],[76,73,71]],null] },
  { id:32, n:'齊瀏海鮑伯', ns:'齊瀏海', lock:null, _offImg:[null,null,null,'kidgirl_src08_head.png'], hhRef:[null,null,null,[[13,11,13],[48,46,50],[63,60,62]]] },
  { id:33, n:'俏皮側馬尾', ns:'側馬尾', lock:null, _offImg:[null,null,null,'kidgirl_src09_head.png'], hhRef:[null,null,null,[[31,27,28],[60,59,60]]] }
];

/* ── ★ v4.64.0 套裝(P.outfit)— 頭+身分離件 34 件 13 款(頭身新切法) ──
 * 檔名 {體型}_{款式}_head.png + {體型}_{款式}_body.png·head/body=[少年,少女,男童,女童]
 * 選套裝=頭件+身件同時套用(整套裝扮·自動移除原有髮型頭);之後再選髮型→只換頭、套裝身保留
 * 身件染色走 bodyfull 引擎(clothC 服裝配色·膚色可調);頭件走 headfull(髮色/膚色/瞳色)
 * 註:dualblade(雙劍士)/watermage(水法師)命名暫定,待老師定名後只改 n/ns 即可 */
P.outfit = [
  { id:0,  n:'預設裝扮(素體)', ns:'原本的樣子', lock:null, head:null, body:null },
  { id:1,  n:'學生制服', ns:'學生制服', lock:null,
    /* ★ v4.78.0 女童補位:top_uniform_kidgirl.png(整張含頭·whole)。其他三體型維持頭+身分離件不受影響 */
    head:['boy_uniform_head.png','girl_uniform_head.png','kidboy_uniform_head.png',null], hhRef:[[[44,43,43],[125,119,113]],[[59,58,57],[127,121,118],[180,179,178]],[[55,55,55],[128,126,125]],null],
    body:['boy_uniform_body.png','girl_uniform_body.png','kidboy_uniform_body.png','top_uniform_kidgirl.png'],
    whole:[null,null,null,1] },
  { id:2,  n:'日式和服', ns:'和服', lock:{t:'quest'},
    /* ★ v4.78.0(2026-07-22)女童補位:headfull_/bodyfull_kimono_kidgirl.png 早已在 repo,
     *   但本欄原為 null=從未接線 → 女童選不到和服。hhRef 由該圖髮區實測取樣(排除膚色與和服紅) */
    head:['boy_kimono_head.png','girl_kimono_head.png','kidboy_kimono_head.png','headfull_kimono_kidgirl.png'], hhRef:[[[52,51,52],[128,119,114]],[[53,52,52],[129,113,125],[180,153,180]],[[52,51,50],[125,113,100]],[[56,53,50],[101,98,95]]],
    body:['boy_kimono_body.png','girl_kimono_body.png','kidboy_kimono_body.png','bodyfull_kimono_kidgirl.png'],
    hairRef:[null,[[53,52,51],[116,104,110]],null,null] },   /* ★ 修3b:少女和服落髮參考色(僅少女·男生短髮免掛防染到深色和服) */
  { id:3,  n:'紳士西裝', ns:'帥西裝', lock:null,
    head:['boy_suit_head.png',null,null,null], hhRef:[[[42,40,39],[128,121,116]],null,null,null], body:['boy_suit_body.png',null,null,null] },
  { id:4,  n:'重裝鎧甲劍士', ns:'鎧甲劍士裝', lock:null,
    head:['boy_heavysword_head.png',null,null,null], hhRef:[[[55,53,51],[122,113,108]],null,null,null], body:['boy_heavysword_body.png',null,null,null] },
  { id:5,  n:'赤紅魔法師', ns:'火火魔法裝', lock:{t:'quest'},
    head:['boy_redmage_head.png',null,null,null], hhRef:[[[55,54,53],[123,112,110]],null,null,null], body:['boy_redmage_body.png',null,null,null] },
  { id:6,  n:'清新藍洋裝', ns:'藍洋裝', lock:null, lockHair:true,   /* ★ 修2:原髮蓋住衣服裁切困難→暫不提供更換髮型 */
    head:[null,'girl_dress_head.png',null,null], hhRef:[null,[[54,53,53],[126,116,110]],null,null], body:[null,'girl_dress_body.png',null,null],
    hairRef:[null,[[54,53,52],[114,104,99]],null,null] },   /* ★ 修3b:辮子落在身件·髮色照染 */
  { id:7,  n:'俏麗雙劍士', ns:'雙劍士裝', lock:null,
    /* ★ v4.78.0(2026-07-22)老師回報「手套/武器/肩膀/裙擺被過度去背」根治:
     *   原掛的 headfull_/bodyfull_dualblade_kidgirl.png 內部有 3863px 白色破洞(且邊緣被削),
     *   老師既有完好素材是 top_dualsword_kidgirl.png(★關鍵字是 dualsword 不是 dualblade)→ 改掛整張式。
     *   舊 dualblade 件保留在 repo 與 P.headfull/P.bodyfull/P.full 定義中(誤刪是大忌)。 */
    head:[null,null,null,null], hhRef:[null,null,null,null],
    body:[null,null,null,'top_dualsword_kidgirl.png'],
    whole:[null,null,null,1] },
  { id:8,  n:'華麗細劍士', ns:'細劍士裝', lock:null,
    head:[null,'girl_rapier_head.png',null,null], hhRef:[null,[[63,61,62],[121,108,102]],null,null], body:[null,'girl_rapier_body.png',null,null] },
  { id:9,  n:'紫電魔法師', ns:'閃電魔法裝', lock:{t:'quest'}, lockHair:true,   /* ★ 修2:暫不提供更換髮型(裁切困難);落髮撞深色衣不掛 hairRef */
    head:[null,'girl_purplemage_head.png',null,null], hhRef:[null,[[57,54,55],[122,112,118],[164,156,177]],null,null], body:[null,'girl_purplemage_body.png',null,null] },
  { id:10, n:'輕裝大劍士', ns:'大劍士裝', lock:null,
    head:[null,null,'kidboy_greatsword_head.png',null], hhRef:[null,null,[[59,57,57],[119,108,104]],null], body:[null,null,'kidboy_greatsword_body.png',null] },
  { id:11, n:'翠綠魔法師', ns:'綠綠魔法裝', lock:{t:'quest'},
    head:[null,null,'kidboy_greenmage_head.png',null], hhRef:[null,null,[[60,57,54],[119,109,103],[176,169,164]],null], body:[null,null,'kidboy_greenmage_body.png',null] },
  { id:12, n:'吊帶短褲裝', ns:'吊帶裝', lock:null,
    head:[null,null,'kidboy_overalls_head.png',null], hhRef:[null,null,[[54,53,52],[111,100,95]],null], body:[null,null,'kidboy_overalls_body.png',null] },
  { id:13, n:'水藍魔法師', ns:'水水魔法裝', lock:{t:'quest'},
    /* ★ v4.78.0(2026-07-22)老師回報「衣服白色區域被過度去背」根因與修法:
     *   舊件 bodyfull_aquamage_kidgirl.png 內部有 3021px 白色破洞(alpha 被挖空·RGB 仍在),
     *   老師重新切好的新件 kidgirl_watermage_head/body.png 已在 repo 且實測 0 內部破洞 → 改掛新件。
     *   hhRef 沿用舊值:新件髮區實測中段 [68,66,67] 與現行 [68,66,66] 幾乎相同(同一張原圖)。
     *   舊件 aquamage_kidgirl 保留在 repo 與 P.headfull/P.bodyfull 定義中(誤刪是大忌)。 */
    head:[null,null,null,'kidgirl_watermage_head.png'], hhRef:[null,null,null,[[68,66,66],[108,102,106],[110,144,180]]],
    body:[null,null,null,'kidgirl_watermage_body.png'],
    hairRef:[null,null,null,[[67,66,66],[103,94,94]]] },
  /* ★ v4.78.0(2026-07-22)新增第 14 款:女童粉紅長洋裝(老師既有素材 top_dress_kidgirl.png·整張含頭)
   *   ★ _pick 是「依陣列索引」取件,故 id 必須等於陣列索引 → 新款一律追加在陣列最後 */
  { id:14, n:'粉紅長洋裝', ns:'粉紅洋裝', lock:null,
    head:[null,null,null,null], hhRef:[null,null,null,null],
    body:[null,null,null,'top_dress_kidgirl.png'],
    whole:[null,null,null,1] },
  /* ── ★ v4.95.0(2026-07-25)老師 16 張全身圖切件·身件(便服) id15~22 ──
   *   身件按「身體」縮放對位(下巴線→neck2·腳線→base foot·臉中線→cx)·留全脖子+服裝(內白區已補洞)·切除下巴以上;
   *   head:null=純換衣可搭任意髮型;body 只填該體型格·其餘 null;命名/位置尺寸/移除由管理員在工房調。
   *   ★ 老師裁定(2026-07-25):8 張力行運動服變體圖「只取髮型頭件」,運動服身件與素體預設同款不重複接入,故此處只有 8 件真新便服 */
  { id:15, n:'森綠條紋T恤', ns:'條紋衣', lock:null, head:[null,null,null,null], hhRef:[null,null,null,null], body:['boy_src06_body.png',null,null,null] },
  { id:16, n:'甜心粉連帽外套', ns:'粉帽帽外套', lock:null, head:[null,null,null,null], hhRef:[null,null,null,null], body:[null,'girl_src02_body.png',null,null] },
  { id:17, n:'學院深藍T恤', ns:'深藍衣', lock:null, head:[null,null,null,null], hhRef:[null,null,null,null], body:[null,'girl_src03_body.png',null,null] },
  { id:18, n:'元氣紅格紋襯衫', ns:'格子襯衫', lock:null, head:[null,null,null,null], hhRef:[null,null,null,null], body:[null,'girl_src04_body.png',null,null] },
  { id:19, n:'薄荷綠連帽外套', ns:'薄荷帽帽外套', lock:null, head:[null,null,null,null], hhRef:[null,null,null,null], body:[null,'girl_src05_body.png',null,null] },
  { id:20, n:'陽光橘連帽衫', ns:'橘橘帽帽衣', lock:null, head:[null,null,null,null], hhRef:[null,null,null,null], body:[null,null,'kidboy_src07_body.png',null] },
  { id:21, n:'紫羅蘭百褶裙裝', ns:'紫色裙裙', lock:null, head:[null,null,null,null], hhRef:[null,null,null,null], body:[null,null,null,'kidgirl_src08_body.png'] },
  { id:22, n:'檸檬黃吊帶裙', ns:'吊帶裙裙', lock:null, head:[null,null,null,null], hhRef:[null,null,null,null], body:[null,null,null,'kidgirl_src09_body.png'] },
  { id:23, n:'聖誕節裝扮', ns:'聖誕裝', lock:{t:'fest', f:'xmas'}, head:[null,null,null,null], hhRef:[null,null,null,null],   /* ★ 2026-12-24 只換衣服,可搭任何髮型 */
    body:['bodyfull_xmas_boy.webp','bodyfull_xmas_girl.webp','bodyfull_xmas_kidboy.webp','bodyfull_xmas_kidgirl.webp'] }
];

/* ── ★ v4.64.0 嘴部飾品(P.mouthacc)— 老師嘴飾圖 9 款(2026-07-20 第二輪) ──
 * prop 定位:對嘴部(眼→下巴 60% 處);不因整頭件隱藏(口罩/奶嘴可疊任何頭上);
 * dx/dy=預設偏移(棒棒糖/葉子等叼嘴角款);玩家可再 XY 微調(cfg.pos.macc)
 * 註:原圖第一列第 5 格為空白色塊(生成失敗),自動略過未收錄 */
P.mouthacc = [
  { id:0, n:'無', ns:'不戴', lock:null, img:null },
  { id:1, n:'趕時間吐司', ns:'吐司', lock:{t:'quest'}, img:'macc_toast.png',  prop:{k:'macc', ar:1.009, wf:0.46, dx:16, dy:8} },
  { id:2, n:'粉紅棒棒糖', ns:'棒棒糖', lock:null, img:'macc_lolly.png', prop:{k:'macc', ar:0.660, wf:0.30, dx:16, dy:14} },
  { id:3, n:'瀟灑葉子', ns:'小葉子', lock:{t:'quest'}, img:'macc_leaf.png',   prop:{k:'macc', ar:2.110, wf:0.46, dx:20, dy:2} },
  { id:4, n:'浪人草莖', ns:'小草', lock:null, img:'macc_grass.png',   prop:{k:'macc', ar:4.123, wf:0.62, dx:26, dy:0} },
  { id:5, n:'幸運四葉草', ns:'四葉草', lock:null, img:'macc_clover.png', prop:{k:'macc', ar:1.019, wf:0.34, dx:16, dy:6} },
  { id:6, n:'櫻花瓣', ns:'櫻花', lock:{t:'quest'}, img:'macc_sakura.png',    prop:{k:'macc', ar:1.299, wf:0.36, dx:16, dy:4} },
  { id:7, n:'白色口罩', ns:'白口罩', lock:null, img:'macc_maskw.png', prop:{k:'macc', ar:1.848, wf:0.80, dx:0, dy:2} },
  { id:8, n:'黑色口罩', ns:'黑口罩', lock:{t:'quest'}, img:'macc_maskb.png', prop:{k:'macc', ar:1.927, wf:0.80, dx:0, dy:2} },
  { id:9, n:'嬰兒奶嘴', ns:'奶嘴', lock:null, img:'macc_paci.png',    prop:{k:'macc', ar:1.178, wf:0.30, dx:0, dy:6} }
];

/* ── 背景(★ v4.60.0 老師需求)— 現有遊戲場景圖·渲染最底層 360×480 slice 滿版 ──
 * file=repo 根目錄檔名(非 avatar_parts)·id0=無背景(透明) */
/* ══ ★★ v4.83.0 主角卡片卡框(老師需求1·裁定1=甲全部統一)══════════════
 *   卡框強制 7:10 = 350×500;人物固定佔卡片高度 80%(上下各留 10%)。
 *   ★★ 實作關鍵(零回歸的原因):人物座標系 360×480 「完全不動」——
 *     所有部件定位 / prop 幾何 / _ofsWrap 微調 / 特寫矩形 全部一行都不用改,
 *     只在最外面再包一層卡框群組 translate(25,50) scale(0.833333) 做映射:
 *       360 × 0.833333 = 300 → 水平置中於 350 → x 偏移 25
 *       480 × 0.833333 = 400 = 卡片高 500 的 80% → 垂直置中 → y 偏移 50
 *   套用範圍:造型工房左預覽 / 冒險者名片 / 好友名片縮圖 全部統一。 */
window._AV_CARD_W = 350;
window._AV_CARD_H = 500;
window._AV_FIG_RATIO = 0.8;
var _AV_CARD_W = window._AV_CARD_W, _AV_CARD_H = window._AV_CARD_H;
var _AV_FIG_S  = (_AV_CARD_H * window._AV_FIG_RATIO) / 480;          /* = 0.833333 */
var _AV_CARD_TF = 'translate(' + ((_AV_CARD_W - 360 * _AV_FIG_S) / 2).toFixed(3) + ','
                + ((_AV_CARD_H - 480 * _AV_FIG_S) / 2).toFixed(3) + ') scale(' + _AV_FIG_S.toFixed(6) + ')';
window._avGradSeq = 0;   /* ★ SVG 漸層 id 全域流水號(同頁多張名片縮圖不互相污染) */
/* ★★ v4.86.0 漸層背景「中間純白帶」的左右邊界(卡片寬度比例·0=最左 1=最右)。
 *   老師需求:白色要蓋到人物左右邊緣(袖子最寬處)。因為特寫(名片/好友縮圖/圖鑑立繪)
 *   把人物放大約 2.4 倍,兩種檢視要用不同寬度,故拆 full(全身)/ port(特寫) 兩組。
 *   數值來源=實測 body_torso_boy/girl/kidboy/kidgirl 四張 alpha bbox 換算成卡片座標後取最寬,
 *   再各留一點餘裕(服裝件比素體略寬)。日後要加寬/縮窄只改這一行即可。 */
window._AV_BG_WHITE = { full:[0.33, 0.67], port:[0.16, 0.84] };
window._AV_BG_FADE  = 0.10;   /* 白↔色的柔和過渡帶寬度(比例)·0 = 生硬直線 */

P.bg = [
  /* ── 免費款(無條件開放·給每位玩家一組基本選擇)────────────────────── */
  { id:0,  n:'無背景(用純色/漸層)', ns:'不放圖片', lock:null, file:null, grp:'free' },
  { id:1,  n:'台灣地圖', ns:'台灣地圖', lock:null, file:'台灣地圖.png', grp:'free' },
  { id:8,  n:'寵物小屋', ns:'寵物小屋', lock:null, file:'寵物小屋.png', grp:'free' },
  { id:14, n:'至寶星空', ns:'星空', lock:null, file:'至寶背景.png', grp:'free' },
  { id:20, n:'力行走廊', ns:'學校走廊', lock:null, file:'力行走廊.png', grp:'free' },
  { id:21, n:'不可思議超商', ns:'超商', lock:null, file:'不可思議超商.png', grp:'free' },
  { id:60, n:'聖誕雪地小屋', ns:'聖誕小屋', lock:{t:'fest', f:'xmas'}, file:'avatar_parts/bg_xmas.webp', grp:'fest' },   /* ★ 2026-12-24 聖誕節系列 */

  /* ── BOSS 純背景(解鎖=以「我很會」難度通關該 BOSS)───────────────────
   *   ★ id2~7/9/13 是 v4.60.0 既有款,原為免費;本版依老師裁定改為 BOSS 解鎖制。
   *     造型工房已全員開放(_AVATAR_ADMIN_ONLY=false),這些款式目前對所有學生都需 BOSS 解鎖;
   *     若日後想改回免費,把該款 lock 改回 null 即可(id 與檔名皆未變·舊存檔相容)。 */
  { id:7,  n:'彰化老街', ns:'彰化老街', lock:{t:'quest'}, file:'彰化老街.png', grp:'boss', boss:'油膩魔王・滷汁大鍋' },
  { id:22, n:'台中鳳梨酥工廠', ns:'鳳梨酥工廠', lock:{t:'quest'}, file:'台中鳳梨酥工廠.png', grp:'boss', boss:'酥脆狂魔・熱浪糕師' },
  { id:6,  n:'深坑老街', ns:'深坑老街', lock:{t:'quest'}, file:'深坑老街.png', grp:'boss', boss:'臭氣魔王・發酵公' },
  { id:3,  n:'阿里山', ns:'阿里山', lock:{t:'quest'}, file:'阿里山.png', grp:'boss', boss:'山靈古魔・千年怒木' },
  { id:23, n:'蘭嶼', ns:'蘭嶼', lock:{t:'quest'}, file:'蘭嶼.png', grp:'boss', boss:'深海惡靈・觸手大蛟' },
  { id:5,  n:'三峽老街', ns:'三峽老街', lock:{t:'quest'}, file:'三峽老街.png', grp:'boss', boss:'染靈幻魔・藍色憂鬱' },
  { id:24, n:'西門町', ns:'西門町', lock:{t:'quest'}, file:'西門町.png', grp:'boss', boss:'珍奶吸魂魔・大波霸' },
  { id:25, n:'日月潭', ns:'日月潭', lock:{t:'quest'}, file:'日月潭.png', grp:'boss', boss:'水靈反魔・倒映女' },
  { id:4,  n:'台北101', ns:'101大樓', lock:{t:'quest'}, file:'台北101.png', grp:'boss', boss:'摩天魔將・夜空爆裂者' },
  { id:2,  n:'玉山頂', ns:'玉山', lock:{t:'quest'}, file:'玉山頂.png', grp:'boss', boss:'山岳禁咒・崩天巨人' },
  { id:26, n:'貓空 BOSS 戰場', ns:'貓空戰場', lock:{t:'quest'}, file:'貓空BOSS戰背景.png', grp:'boss', boss:'九尾空貓怪' },
  { id:27, n:'杏花妖花林', ns:'杏花林', lock:{t:'quest'}, file:'杏花妖場景.png', grp:'boss', boss:'杏花妖' },
  { id:28, n:'黑暗球降臨', ns:'黑暗球', lock:{t:'quest'}, file:'主線_第六章_黑暗球降臨.jpg', grp:'boss', boss:'黑暗球‧希望型態' },
  { id:9,  n:'古老神社(大天狗)', ns:'神社·天狗', lock:{t:'quest'}, file:'古老神社 第二場景 大天狗路線.png', grp:'boss', boss:'大天狗' },
  { id:29, n:'古老神社(酒吞童子)', ns:'神社·酒吞', lock:{t:'quest'}, file:'古老神社 第二場景 酒吞童子軍路線.png', grp:'boss', boss:'酒吞童子' },
  { id:30, n:'古老神社(玉藻前)', ns:'神社·玉藻前', lock:{t:'quest'}, file:'古老神社 第二場景 玉藻前路線.png', grp:'boss', boss:'玉藻前' },
  { id:31, n:'富士山火口', ns:'富士山火口', lock:{t:'quest'}, file:'富士山火口 隱藏BOSS 八岐大蛇.png', grp:'boss', boss:'八岐大蛇' },
  { id:13, n:'法老王座寶庫', ns:'黃金寶庫', lock:{t:'quest'}, file:'埃及冒險BOSS戰背景 寶庫王座.png', grp:'boss', boss:'法老王' },

  /* ── 關卡劇情場景(解鎖=通關該關時每張各 5% 機率)──────────────────── */
  { id:34, n:'景美溪河堤', ns:'河堤', lock:{t:'quest'}, file:'景美溪河堤(精美版).png', grp:'scene', stage:'maokong' },
  { id:10, n:'表參道祭典', ns:'日本祭典', lock:{t:'quest'}, file:'表參道祭典 第一場景 共通開場.png', grp:'scene', stage:'japan' },
  { id:32, n:'富士山深處', ns:'富士山', lock:{t:'quest'}, file:'富士山深入 第三場景 三路線共通BOSS戰前.png', grp:'scene', stage:'japan' },
  { id:11, n:'埃及沙漠', ns:'沙漠', lock:{t:'quest'}, file:'埃及冒險第一關 沙漠.png', grp:'scene', stage:'egypt' },
  { id:33, n:'金字塔入口', ns:'金字塔門口', lock:{t:'quest'}, file:'埃及冒險第二關 金字塔入口.png', grp:'scene', stage:'egypt' },
  { id:12, n:'埃及金字塔', ns:'金字塔', lock:{t:'quest'}, file:'埃及冒險第三關 金字塔.png', grp:'scene', stage:'egypt' },

  /* ── 特殊管道 ──────────────────────────────────────────────────────
   *   ★ 老師裁定5:動態影片背景放棄(SVG <image> 不能播影片·且好友名片縮圖網格同頁
   *     多支 video 會拖垮舊 iPad)→ 改釋出同場景的「靜態圖版本」。 */
  { id:35, n:'鬥技場', ns:'鬥技場', lock:{t:'exchange'}, file:'鬥技場.png', grp:'special' },
  { id:36, n:'召喚星空(可愛版)', ns:'召喚星空(可愛)', lock:{t:'summon'}, file:'召喚星空(可愛版).png', grp:'special' },
  { id:37, n:'召喚星空(精美版)', ns:'召喚星空(精美)', lock:{t:'summon'}, file:'召喚星空(精美版).png', grp:'special' }

  /* ★★ v4.89.0 — 主線劇情章節封面/劇情圖 15 筆整批移出背景選單(老師 2026-07-24 指示)。
   *   舊碼逐行保留備查(誤刪是大忌·日後要復原把 // 拿掉並在上方 id:37 行尾補逗號即可):
   *   ★ 連動安全性:①_avatarBgUnlockOnChapterClear 掃 grp==='story',條目移除後恆回空陣列,
   *     index.html 章節通關呼叫點(L≈143764)零改動仍安全 ②已解鎖帳本殘留 bg:40~54 鍵,
   *     所有讀取皆掃 P.bg 查無即忽略,無害 ③已選用中的存檔 cfg.bg=40~54 → _bgLayer
   *     v4.89.0 id 查找防呆查無 → 退回純白不破圖 ④選單 story 分群標題依 grp 驅動,自動不再出現。
  // { id:40, n:'主線·序章封面', ns:'序章封面', lock:{t:'quest'}, file:'主線_封面_序章.jpg', grp:'story', chap:'prologue' },
  // { id:41, n:'校外教學', ns:'校外教學', lock:{t:'quest'}, file:'主線_序章_校外教學.jpg', grp:'story', chap:'prologue' },
  // { id:42, n:'迷霧森林', ns:'迷霧森林', lock:{t:'quest'}, file:'主線_序章_迷霧森林.jpg', grp:'story', chap:'prologue' },
  // { id:43, n:'雙月河堤', ns:'雙月河堤', lock:{t:'quest'}, file:'主線_序章_雙月河堤.jpg', grp:'story', chap:'prologue' },
  // { id:44, n:'主線·第一章封面', ns:'第一章封面', lock:{t:'quest'}, file:'主線_封面_第一章.jpg', grp:'story', chap:'ch1' },
  // { id:45, n:'主線·第二章封面', ns:'第二章封面', lock:{t:'quest'}, file:'主線_封面_第二章.jpg', grp:'story', chap:'ch2' },
  // { id:46, n:'社團教室', ns:'社團教室', lock:{t:'quest'}, file:'主線_第二章_社團教室.jpg', grp:'story', chap:'ch2' },
  // { id:47, n:'主線·第三章封面', ns:'第三章封面', lock:{t:'quest'}, file:'主線_封面_第三章.jpg', grp:'story', chap:'ch3' },
  // { id:48, n:'貓空異變', ns:'貓空異變', lock:{t:'quest'}, file:'主線_第三章_貓空異變.jpg', grp:'story', chap:'ch3' },
  // { id:49, n:'劍士與祭司', ns:'劍士祭司', lock:{t:'quest'}, file:'主線_第三章_劍士祭司登場.jpg', grp:'story', chap:'ch3' },
  // { id:50, n:'主線·第四章封面', ns:'第四章封面', lock:{t:'quest'}, file:'主線_封面_第四章.jpg', grp:'story', chap:'ch4' },
  // { id:51, n:'杏花妖花林(劇情)', ns:'杏花花林', lock:{t:'quest'}, file:'主線_第四章_杏花妖花林.jpg', grp:'story', chap:'ch4' },
  // { id:52, n:'魅惑的守衛與刺客', ns:'守衛刺客', lock:{t:'quest'}, file:'主線_第四章_魅惑守衛刺客.jpg', grp:'story', chap:'ch4' },
  // { id:53, n:'主線·第五章封面', ns:'第五章封面', lock:{t:'quest'}, file:'主線_封面_第五章.jpg', grp:'story', chap:'ch5' },
  // { id:54, n:'主線·第六章封面', ns:'第六章封面', lock:{t:'quest'}, file:'主線_封面_第六章.jpg', grp:'story', chap:'ch6' }
   */
];

/* ── 名片語錄(玩家擇一;內容非說明文字,單版) ── */
window.AVATAR_QUOTES = [
  '我還沒覺醒,但我很努力!','貓空纜車坐一半,人生轉彎。','超能力是什麼?能吃嗎?',
  '今天也是元氣滿滿的一天!','別看我這樣,我可是主角!','裂縫那邊的空氣比較甜。',
  '夥伴多的人最強!','我的必殺技是——寫功課!','午餐吃什麼,是永恆的難題。',
  '慢慢來,比較快。','我不是路痴,是路在躲我。','世界很大,我很勇敢!',
  '打不贏就交朋友!','努力不一定成功,但很帥!','我的字典裡沒有放棄(因為還沒買字典)。',
  '睡飽才有力氣拯救世界。','數學是我的天敵,朋友是我的超能力。','嘿嘿,你也來自另一個世界嗎?',
  '向著夢想,全速前進!','安靜!我在耍帥。'
];

/* ════════════════════════════════════════
 * 3. 渲染器
 *    cfg = { body,skin,face,hair,hairC,brow,eye,eyeC,nose,mouth,
 *            ear,horn,wing,tail,held,hat,gls,neck,wrist,cape,top,btm,sh }
 * ════════════════════════════════════════ */
window._avatarDefaultCfg = function(){
  return { v:1, body:0, skin:0, face:0, hair:0, hairC:0, brow:0, eye:0, eyeC:0,
    nose:0, mouth:0, ear:0, horn:0, wing:0, tail:0, held:0,
    hat:0, gls:0, neck:0, wrist:0, cape:0, top:0, btm:0, sh:0, q:0,
    browC:0, earr:0, mask:0, sock:0, full:0,
    headf:0, bodyf:0, bg:0, clothC:0,   /* ★ v4.59.0 full=整套 / v4.60.0 headf=整頭 bodyf=整身 bg=背景 clothC=服裝配色 */
    hh:0, of:0, ofHead:0, pos:{}, macc:0, glsClear:1,
    bgType:0, bgC:0 };   /* ★ v4.83.0 bgType=卡片背景型別(0=純白 / 1=左右對稱漸層 / 2=圖片走 cfg.bg) · bgC=漸層顏色(AVATAR_PALETTES.cloth 索引·0=白=等同純白) */   /* ★ v4.64.0 hh=髮型整頭 of=套裝 ofHead=套裝頭旗標 pos=各部件[dx,dy,尺寸%]微調 macc=嘴部飾品 glsClear=鏡片樣式(1=透明顯示眼睛/0=白鏡片原圖) */
};

/* ★ v4.78.0(2026-07-22)整張式套裝(whole)判定 — 老師 2026-07-22 乙案
 *   P.outfit 原設計是「頭件 + 身件」分離;但女童的制服/洋裝/雙劍士只有「含頭的整張全身圖」
 *   (top_*_kidgirl.png·老師既有素材·不再裁切)。此類款式:head 留 null、body 放整張圖、
 *   whole 陣列對應體型標 1 → 渲染時 hideHead 一併為 true(素體頭隱藏·避免整張圖的頭與素體頭重疊),
 *   且比照 lockHair 擋更換髮型(頭髮畫在圖裡)。whole 是「逐體型」陣列,故同一款式其他體型
 *   若有正規分離件仍走原本頭+身流程,互不影響。 */
function _ofIsWhole(d, bodyIdx){
  try{ return !!_avImgFor(d && d.whole, bodyIdx); }catch(_e){ return false; }
}

function _pick(list, idx){
  var i = (typeof idx === 'number' && idx >= 0 && idx < list.length) ? idx : 0;
  return list[i];
}
function _col(list, idx, cat){
  var i = (typeof idx === 'number' && idx >= 0 && idx < list.length) ? idx : 0;
  /* ★ v4.82.0 隱藏色票:已選到被隱藏的色 → 自動退回鄰近可用色(舊存檔不破圖) */
  try{ if(cat && window._avColorHidden && window._avColorHidden(cat, i)) i = window._avColorFallback(cat, i); }catch(_e){}
  return list[i];
}
function _fill(svg, sk, hc, ec){
  if(!svg) return '';
  return svg.split('__SK__').join(sk).split('__HC__').join(hc)
            .split('__EC__').join(ec).split('__LN__').join(LN);
}

/* ★ v4.55.2 — 部件圖檔解析:字串直接回傳;陣列依體型索引取檔
 *   [0]=少年 body_boy、[1]=少女 body_girl、[2]=幼男 body_kidboy、[3]=幼女 body_kidgirl */
function _avImgFor(val, bodyIdx){
  if(!val) return val;
  if(Object.prototype.toString.call(val) === '[object Array]'){
    var k = bodyIdx|0;
    if(k < 0 || k >= val.length) k = 0;
    return val[k];
  }
  return val;
}

window._avatarRenderSVG = function(cfg, sizeCss, portrait){
  cfg = _avFestGuard(cfg || window._avatarDefaultCfg());   /* ★ 節慶部件缺圖保護 */
  /* ★ v4.61.0 特寫模式(老師需求2):等比例放大上半身(胸部以上+完整頭部·看清瞳色);
   * ★ v4.62.0 需求3改法:看特寫時「只放大人物·背景尺寸保持不變」——
   *   PNG 路徑改為 viewBox 維持全幅 0 0 360 480(背景照常鋪滿),
   *   人物各圖層包進 <g transform> 群組放大到特寫構圖(_pRect 記裁切矩形);
   *   legacy SVG 路徑(無背景層)維持舊 viewBox 裁切法零改動 */
  var _vb = '0 0 360 480';
  var _pRect = null;   /* ★ v4.62.0 特寫裁切矩形(SVG 座標) */
  if(portrait){
    var _pm = AVATAR_BODY_META[cfg.body] || AVATAR_BODY_META[0];
    var _ptf = AVATAR_IMG_TF[cfg.body] || AVATAR_IMG_TF[0];
    var _ch = (((_pm.neck2 || _pm.neck || 117) + 118) / 720) * _ptf.h + 10;   /* ★ v4.64.0 改用新切法顎線 */
    var _cw = _ch * 0.75;
    var _pcx = _ptf.x + (250 / 504) * _ptf.w;
    _pRect = { x: (_pcx - _cw/2), y: (_ptf.y - 4), w: _cw, h: _ch };
    _vb = _pRect.x.toFixed(1) + ' ' + _pRect.y.toFixed(1) + ' ' + _cw.toFixed(1) + ' ' + _ch.toFixed(1);
  }
  var PAL = window.AVATAR_PALETTES;
  var sk = _col(PAL.skin, cfg.skin, 'skin'), hc = _col(PAL.hair, cfg.hairC, 'hairC'), ec = _col(PAL.eye, cfg.eyeC, 'eyeC');
  var isKid = (cfg.body === 2 || cfg.body === 3);
  var bodyDef = _pick(P.body, cfg.body);

  /* ★ v4.55.0 PNG 模式:只疊「有 img 的部件」,全畫布圖層同 transform 自動對齊
   *   圖層序(底→頂):翅 → 披風後 → 後髮 → 尾 → 素體(含臉五官) → 鞋 → 下衣 → 上衣
   *   → 手鐲 → 披風前領 → 項鍊 → 五官替換件 → 前髮 → 頂耳 → 角 → 眼鏡 → 帽 → 手持 */
  if(window._AVATAR_PNG_MODE && bodyDef.img){
    var tf = AVATAR_IMG_TF[cfg.body] || AVATAR_IMG_TF[0];
    var hairD = _pick(P.hair, cfg.hair), capePng = _pick(P.cape, cfg.cape);
    var earPng = _pick(P.ear, cfg.ear);
    /* ★ v4.55.1 素體染色層(膚/瞳/眉):快取命中用染後圖;未命中先出原圖、背景染色完成後自動重繪
     * ★ v4.64.0 素體一律拆層(baseHead/baseTorso 走部件染色引擎)→ 整張素體染色路徑停用,
     *   舊寫法保留註解(誤刪是大忌):
     * var bodySrc2 = null;
     * if(window._avatarNeedTint(cfg)){
     *   var tk2 = _avatarTintKey(cfg);
     *   if(_avTintCache[tk2]){ bodySrc2 = _avTintCache[tk2]; }
     *   else {
     *     window._avatarComposeBody(cfg, function(u){
     *       if(!u) return;
     *       try{ _avRefreshPreview(); }catch(_e){}
     *       try{ if(typeof window._avatarCardRerender === 'function') window._avatarCardRerender(); }catch(_e){}
     *     });
     *   }
     * } */
    /* ★ v4.55.1 髮色:髮型為獨立圖層 → 整層染色(素材加入後即生效) */
    function _hairLayer(imgFile){
      imgFile = _avImgFor(imgFile, cfg.body);   /* ★ v4.55.2 依體型解析陣列素材 */
      if(!imgFile) return '';
      if((cfg.hairC|0) > 0){
        var hk = imgFile + '|' + window.AVATAR_PALETTES.hair[cfg.hairC];
        if(_avLayerTintCache[hk]) return _imgLayerSrc(_avLayerTintCache[hk], tf);
        window._avatarTintLayer(imgFile, window.AVATAR_PALETTES.hair[cfg.hairC], 0.55, function(u){
          if(!u) return;
          try{ _avRefreshPreview(); }catch(_e){}
          try{ if(typeof window._avatarCardRerender === 'function') window._avatarCardRerender(); }catch(_e){}
        });
      }
      return _imgLayer(imgFile, tf);
    }
    /* 圖層序(底→頂):翅 → 披風後 → 後髮 → 尾 → 素體(含臉五官) → 襪 → 鞋 → 下衣 → 上衣
     * → 手鐲 → 披風前領 → 項鍊 → 五官替換件 → 口罩 → 前髮 → 頂耳 → 耳環 → 角 → 眼鏡 → 帽 → 手持 */
    /* ★ v4.60.0 自訂角色優化(老師六大系統):
     *   fullPng=整套(隱藏素體全部+髮+五官件+衣物層)/ headPng=整頭(隱藏素體頭+髮+五官件)
     *   bodyPng2=整身(隱藏素體身+上衣/下衣/襪/鞋);素體拆層 headImg/torsoImg 補未取代半邊
     *   染色=對「套用後的可見圖層」上層渲染(_avatarTintPiece);背景=最底層場景圖 */
    var fullPng = _avImgFor(_pick(P.full, cfg.full).img, cfg.body);
    var headPng = _avImgFor(_pick(P.headfull, cfg.headf).img, cfg.body);
    var bodyPng2 = _avImgFor(_pick(P.bodyfull, cfg.bodyf).img, cfg.body);
    /* ★ v4.64.0 新頭/身槽(老師九需求·頭身新切法素材):
     *   髮型整頭 cfg.hh(P.hairhead)> 套裝頭 cfg.of+ofHead(P.outfit.head)> 舊 headf(相容)
     *   套裝身 cfg.of(P.outfit.body)> 舊 bodyf(相容);舊 full/headf/bodyf 資料保留純為舊存檔相容 */
    var _hhPng = (cfg.hh|0) > 0 ? _avImgFor(_pick(P.hairhead, cfg.hh).img, cfg.body) : null;
    var _ofD = _pick(P.outfit, cfg.of|0);
    var _ofHeadPng = (!_hhPng && (cfg.of|0) > 0 && cfg.ofHead) ? _avImgFor(_ofD.head, cfg.body) : null;
    var _ofBodyPng = ((cfg.of|0) > 0) ? _avImgFor(_ofD.body, cfg.body) : null;
    var headPiece = _hhPng || _ofHeadPng || headPng;
    var bodyPiece = _ofBodyPng || bodyPng2;
    var _ofWhole = ((cfg.of|0) > 0 && _ofBodyPng) ? _ofIsWhole(_ofD, cfg.body) : false;   /* ★ v4.78.0 整張式套裝 */
    var _headPosKey = _hhPng ? 'hh' : (_ofHeadPng ? 'ofh' : (headPng ? 'ofh' : 'baseH'));
    var hideHead = !!(fullPng || headPiece || _ofWhole);   /* 隱藏素體頭+髮型層+五官替換件(★ v4.78.0 整張式套裝含頭→亦隱藏,防兩顆頭重疊) */
    var hideBody = !!(fullPng || bodyPiece);   /* 隱藏素體身+上衣/下衣/襪/鞋 */
    /* ★ v4.64.0 部件 XY 微調 + ★ v4.69.0 尺寸縮放(全部件·2乙)·全走 _avEffPos(玩家自訂或管理員預設)
     *   cfg.pos[key]=[dx,dy,尺寸%];飾品件(hat/gls/macc)尺寸由 _avAccLayer 處理→此處只平移;
     *   其餘全畫布件在此套尺寸縮放(頭群組=瞳孔中線為軸·身/持物群組=下半身中心為軸) */
    var _ACC_KEYS = { hat:1, gls:1, macc:1, held: _pick(P.held, cfg.held).prop ? 1 : 0 };   /* held 有 prop 時尺寸由 _avAccLayer 處理,不重複縮放 */
    var _HEADG_KEYS = { baseH:1, ofh:1, hh:1, mouth:1 };
    function _ofsWrap(key, inner){
      if(!inner) return '';
      var pm = window._avEffPos(cfg, key);
      var dx = pm[0]|0, dy = pm[1]|0, sz = (pm.length > 2 ? (pm[2]|0) : 0);
      var scl = (!_ACC_KEYS[key] && sz) ? (1 + sz/100) : 1;
      if(!dx && !dy && scl === 1) return inner;
      var out = inner;
      if(scl !== 1){
        var geoW = AVATAR_HEAD_GEO[cfg.body] || AVATAR_HEAD_GEO[0];
        var sW = tf.w / 504;
        var ccx = tf.x + geoW.cx * sW;
        var ccy = tf.y + (_HEADG_KEYS[key] ? geoW.eyeY : 420) * sW;   /* 頭群組=瞳孔中線·其餘=下半身中心 */
        out = '<g transform="translate(' + ccx.toFixed(1) + ',' + ccy.toFixed(1) + ') scale(' + scl.toFixed(4)
            + ') translate(' + (-ccx).toFixed(1) + ',' + (-ccy).toFixed(1) + ')">' + out + '</g>';
      }
      if(dx || dy){ out = '<g transform="translate(' + dx + ',' + dy + ')">' + out + '</g>'; }
      return out;
    }
    /* ★ v4.64.0 prop 定位圖層(頭飾/眼鏡/嘴飾:單張道具圖依 AVATAR_HEAD_GEO 自動對位四體型)
     *   帽:寬=頭寬×wf·帽底停在「頭頂→下巴 1/3」處;眼鏡:寬=頭寬×wf 對瞳孔中線;
     *   嘴飾:對嘴部(眼→下巴 60%);dx/dy=各款 504 座標微調;之後玩家再用 cfg.pos 調 */
    /* ★ v4.64.0(第四輪)_avAccLayer 升級:
     *   ① posKey → 讀 cfg.pos[posKey][2] = 尺寸% (−50~+50·上限 50%):
     *      prop 件對「自身中心」等比縮放;legacy 全畫布件(如黑框眼鏡)以瞳孔中線為軸縮放
     *   ② 眼鏡鏡片雙版:item.clearImg 且 cfg.glsClear!==0(預設透明)→ 用透明鏡片版透出眼睛 */
    function _avAccLayer(item, posKey){
      var scl = 1;
      if(posKey){   /* ★ v4.69.0 走 _avEffPos(玩家自訂或管理員預設)·cap ±50 對齊寫入 */
        var _ep = window._avEffPos(cfg, posKey);
        var dsv = (_ep && _ep.length > 2) ? (_ep[2]|0) : 0;
        if(dsv > 50) dsv = 50; if(dsv < -50) dsv = -50;
        scl = 1 + dsv/100;
      }
      if(!item || !item.prop){
        var base0 = _imgLayer(_avImgFor(item ? item.img : null, cfg.body), tf);   /* 無 prop=舊全畫布件 */
        if(!base0 || scl === 1) return base0;
        var geo0 = AVATAR_HEAD_GEO[cfg.body] || AVATAR_HEAD_GEO[0];
        var s0 = tf.w / 504;
        var px0 = tf.x + geo0.cx*s0, py0 = tf.y + geo0.eyeY*s0;
        return '<g transform="translate(' + px0.toFixed(1) + ',' + py0.toFixed(1) + ') scale(' + scl
          + ') translate(' + (-px0).toFixed(1) + ',' + (-py0).toFixed(1) + ')">' + base0 + '</g>';
      }
      var f = _avImgFor(item.img, cfg.body);
      if(item.clearImg && cfg.glsClear !== 0){ f = _avImgFor(item.clearImg, cfg.body); }   /* ★ 鏡片透明版 */
      if(!f) return '';
      var geo = AVATAR_HEAD_GEO[cfg.body] || AVATAR_HEAD_GEO[0];
      var meta2 = AVATAR_BODY_META[cfg.body] || AVATAR_BODY_META[0];
      var chin = meta2.neck2 || meta2.neck || 118;
      var pr = item.prop, w504, x504, y504;
      var pdx = pr.dx || 0, pdy = pr.dy || 0;
      if(pr.k === 'hat'){
        w504 = geo.headW * (pr.wf || 1.30);
        var hb = geo.top + (chin - geo.top) * 0.33;
        x504 = geo.cx - w504/2 + pdx; y504 = hb - (w504/pr.ar) + pdy;
      } else if(pr.k === 'gls'){
        w504 = geo.headW * (pr.wf || 1.06);
        x504 = geo.cx - w504/2 + pdx; y504 = geo.eyeY - (w504/pr.ar)/2 + pdy;
      } else if(pr.k === 'mask'){
        /* ★ v5.10.0 動物面具:整臉覆蓋·面具眼部(約自身高 46%)對齊素體眼線,
         *   四體型自動對位;玩家仍可 XY 微調+尺寸縮放(走既有 _avEffPos 通道) */
        w504 = geo.headW * (pr.wf || 1.25);
        x504 = geo.cx - w504/2 + pdx;
        y504 = geo.eyeY - (w504/pr.ar) * 0.46 + pdy;
      } else if(pr.k === 'held'){
        /* ★ 2026-12-24 手持物:圖上的抓握點(gx,gy)對到畫面右邊那隻手 */
        var hd = AVATAR_HAND_GEO[cfg.body] || AVATAR_HAND_GEO[0];
        w504 = geo.headW * (pr.wf || 1);
        x504 = hd.x - w504 * (pr.gx || 0) + pdx; y504 = hd.y - (w504/pr.ar) * (pr.gy || 0) + pdy;
      } else {   /* macc 嘴飾 */
        var mouthY = geo.eyeY + (chin - geo.eyeY) * 0.60;
        w504 = geo.headW * (pr.wf || 0.45);
        x504 = geo.cx - w504/2 + pdx; y504 = mouthY - (w504/pr.ar)/2 + pdy;
      }
      /* ★ 尺寸縮放:對「自身中心」等比放大/縮小(位置錨點不跑) */
      if(scl !== 1){
        var h504 = w504/pr.ar;
        var ccx = x504 + w504/2, ccy = y504 + h504/2;
        w504 = w504 * scl;
        x504 = ccx - w504/2; y504 = ccy - (w504/pr.ar)/2;
      }
      var s = tf.w / 504;
      var u = AVATAR_IMG_BASE + f + '?v=' + (window.AVATAR_DB_VERSION || '');
      u = (window._lxpsPngAlt ? window._lxpsPngAlt(u) : u);   /* ★ v5.655.0 PNG 瘦身 ⇒ .webp/.jpg */
      if(item.b64){ u = item.b64; }   /* ★ v5.17.0 動態配件:base64 dataURI 直接當 src(來自 Firestore·天然免快取·不經 avatar_parts/ 路徑) */
      return '<image href="' + u + '" xlink:href="' + u + '" x="' + (tf.x + x504*s).toFixed(1)
        + '" y="' + (tf.y + y504*s).toFixed(1) + '" width="' + (w504*s).toFixed(1)
        + '" height="' + ((w504/pr.ar)*s).toFixed(1) + '" preserveAspectRatio="xMidYMid meet"/>';
    }
    function _pieceLayer(imgFile, kind, hairRefs){
      imgFile = _avImgFor(imgFile, cfg.body);
      if(!imgFile) return '';
      var _needHr = (hairRefs && (hairRefs.length || typeof hairRefs.hue === 'number') && (cfg.hairC|0) > 0);   /* ★ 第五輪落髮/第八輪色相模式 染色需求 */
      if(!_avPieceNeedTint(kind, cfg) && !_needHr) return _imgLayer(imgFile, tf);
      var pk = _avTintPieceKey(imgFile, kind, cfg) + (hairRefs ? '|hr' : '');
      if(_avPieceTintCache[pk]) return _imgLayerSrc(_avPieceTintCache[pk], tf);
      window._avatarTintPiece(imgFile, kind, cfg, function(u){
        if(!u) return;
        try{ _avRefreshPreview(); }catch(_e){}
        try{ if(typeof window._avatarCardRerender === 'function') window._avatarCardRerender(); }catch(_e){}
      }, hairRefs);
      return _imgLayer(imgFile, tf);   /* 首繪先出原色,染完自動重繪 */
    }
    /* ★★ v4.83.0 卡片背景(老師需求2·裁定2=乙左右對稱同色)
     *   bgType 0 = 純白(預設) / 1 = 左 25% 色C → 中 50% 純白 → 右 25% 色C / 2 = 圖片(cfg.bg)
     *   ★ 漸層 id 必須全域唯一:同一頁會同時出現多張名片縮圖(好友名單網格),
     *     id 撞名會互相污染(後面那張的漸層會覆蓋前面)→ 用流水號 _avGradSeq。
     *   ★ 卡框 350×500(7:10)全幅龬transparent 不再露底。 */
    function _bgLayer(){
      var W = _AV_CARD_W, H = _AV_CARD_H;
      var bt = cfg.bgType | 0;
      if(bt === 2){
        /* ★★ v4.89.0 修復(老師回報:背景名稱和實際圖片幾乎都是錯的):
         *   選單按鈕 _avatarSetPart('bg', it.id) 寫入 cfg.bg 的是「id 欄位值」,
         *   但這裡舊碼用 _pick(P.bg, cfg.bg) = P.bg[陣列索引] 取圖 —— P.bg 的 id 完全亂序
         *   (0,1,8,14,20,21,7,22,6,3,...),兩套座標系錯接 → 選「深坑老街(id6)」實際渲染
         *   P.bg[6]=台中鳳梨酥工廠…幾乎全部錯位,只有 id0/id1 碰巧索引=id 而顯示正確。
         *   修法:改為「按 id 欄位查找」——與解鎖帳本('bg:'+id)/GM 上鎖/主線發放/舊存檔(cfg.bg 存 id)
         *   全部同一套座標系;查無此 id(壞資料)→ 退回純白不破圖。
         *   ★ 舊碼保留備查(誤刪是大忌):var bgd = _pick(P.bg, cfg.bg); */
        var bgd = null;
        var _bgWant = cfg.bg | 0;
        for(var _bi = 0; _bi < P.bg.length; _bi++){
          if(P.bg[_bi] && (P.bg[_bi].id | 0) === _bgWant){ bgd = P.bg[_bi]; break; }
        }
        if(bgd && bgd.file){
          var u = './' + encodeURI(bgd.file) + '?v=' + (window.AVATAR_DB_VERSION || '');
          u = (window._lxpsPngAlt ? window._lxpsPngAlt(u) : u);   /* ★ v5.655.0 PNG 瘦身 */
          return '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#ffffff"/>'
            + '<image href="' + u + '" xlink:href="' + u + '" x="0" y="0" width="' + W + '" height="' + H + '" preserveAspectRatio="xMidYMid slice"/>';
        }
        /* 圖片型但沒選圖 → 退回純白 */
      }
      if(bt === 1){
        var cIdx = cfg.bgC | 0;
        var cArr = window.AVATAR_PALETTES.cloth;
        var cc = (cIdx >= 0 && cIdx < cArr.length) ? cArr[cIdx] : '#ffffff';
        window._avGradSeq = (window._avGradSeq | 0) + 1;
        var gid = 'avbg' + window._avGradSeq;
        /* ★★ v4.86.0 老師需求2:中間白色範圍擴大到「人物左右邊緣(袖子最寬處)」。
         *   人物在卡片中所佔寬度依檢視模式差很多(特寫比全身放大約 2.4 倍),
         *   故白帶寬度依 portrait 分流(實測 body_torso_×4 alpha bbox 換算卡片座標):
         *     全身檢視 人物約佔卡寬 36%~64% → 純白 33%~67%
         *     特寫檢視 人物約佔卡寬 18%~85% → 純白 16%~84%
         *   兩側各留 _AV_BG_FADE 柔和過渡帶,不會出現生硬直線。
         *   ★ 舊值(固定 0/25/42/58/75/100)保留註記,誤刪是大忌。 */
        var _bw = window._AV_BG_WHITE[portrait ? 'port' : 'full'];
        var _fd = window._AV_BG_FADE;
        var _p0 = Math.max(0, _bw[0] - _fd), _p3 = Math.min(1, _bw[1] + _fd);
        var _pct = function(v){ return (v * 100).toFixed(1) + '%'; };
        return '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="0">'
          + '<stop offset="0%" stop-color="' + cc + '"/>'
          + '<stop offset="' + _pct(_p0) + '" stop-color="' + cc + '"/>'
          + '<stop offset="' + _pct(_bw[0]) + '" stop-color="#ffffff"/>'
          + '<stop offset="' + _pct(_bw[1]) + '" stop-color="#ffffff"/>'
          + '<stop offset="' + _pct(_p3) + '" stop-color="' + cc + '"/>'
          + '<stop offset="100%" stop-color="' + cc + '"/>'
          + '</linearGradient></defs>'
          + '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#' + gid + ')"/>';
      }
      return '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#ffffff"/>';
    }
    /* 素體/取代件圖層組合:
     *   整套 → 單張 full;有頭或身取代 → 拆層(身層先·頭層後蓋接縫);
     *   皆未取代 → 維持既有整體路徑(compose 染色·零回歸) */
    /* ★ v4.64.0 素體一律走拆層(新切法 body_head/body_torso 8 件·身層底、頭層上蓋重疊帶);
     *   舊「整張素體 + hideHead/hideBody 分流」寫法保留註解(誤刪是大忌):
     * var baseLayers;
     * if(fullPng){
     *   baseLayers = _pieceLayer(fullPng, 'full');
     * } else if(hideHead || hideBody){
     *   baseLayers = (bodyPng2 ? _pieceLayer(bodyPng2, 'bodyfull') : _pieceLayer(bodyDef.torsoImg, 'baseTorso'))
     *              + (headPng ? _pieceLayer(headPng, 'headfull') : _pieceLayer(bodyDef.headImg, 'baseHead'));
     * } else {
     *   baseLayers = (bodySrc2 ? _imgLayerSrc(bodySrc2, tf) : _imgLayer(bodyDef.img, tf));
     * } */
    var baseLayers;
    if(fullPng){
      baseLayers = _pieceLayer(fullPng, 'full');   /* 舊整套件(舊存檔相容) */
    } else {
      /* ★ v4.64.0 第五輪 修3b:套裝身件帶落髮參考色(依體型槽取 item.hairRef)
       * ★ v4.64.0 第六輪 修3:頭件帶髮罩/參考色(來源=髮型整頭件或套裝件自身欄位) */
      var _ofRefs = (_ofBodyPng && _ofD && _ofD.hairRef) ? _avImgFor(_ofD.hairRef, cfg.body) : null;
      var _hpSrcItem = _hhPng ? _pick(P.hairhead, cfg.hh) : (_ofHeadPng ? _ofD : null);
      /* ★ 第八輪:hhHue(色相混合模式·金髮件)優先於 hhRef(RGB 參考色) */
      var _hpRefs = null;
      if(_hpSrcItem){
        var _hueV = _hpSrcItem.hhHue ? _avImgFor(_hpSrcItem.hhHue, cfg.body) : null;
        if(typeof _hueV === 'number'){ _hpRefs = { hue: _hueV }; }
        else if(_hpSrcItem.hhRef){ _hpRefs = _avImgFor(_hpSrcItem.hhRef, cfg.body); }
      }
      baseLayers = _ofsWrap(bodyPiece ? 'ofb' : 'baseB',
                     (bodyPiece ? _pieceLayer(bodyPiece, 'bodyfull', _ofRefs) : _pieceLayer(bodyDef.torsoImg, 'baseTorso')))
                 + _ofsWrap(headPiece ? _headPosKey : 'baseH',
                     (headPiece ? _pieceLayer(headPiece, 'headfull', _hpRefs)
                                : _pieceLayer(bodyDef.headImg, 'headfull', bodyDef.hhRef)));   /* ★ v4.64.0 素體頭也走 headfull 染色 → 需求5:髮色對預設頭髮同樣生效(舊 kind 'baseHead' 保留引擎內定義未用) */
    }
    /* ★ v4.62.0 需求3:特寫=背景全幅不動·人物群組等比放大(把特寫矩形映射回全畫布) */
    var _charOpen = '', _charClose = '', _pngVb = _vb;
    if(portrait && _pRect){
      _pngVb = '0 0 360 480';
      var _ps = 480 / _pRect.h;   /* 寬比 360/_pRect.w 與此相等(3:4 同比) */
      _charOpen = '<g transform="scale(' + _ps.toFixed(5) + ') translate(' + (-_pRect.x).toFixed(2) + ',' + (-_pRect.y).toFixed(2) + ')">';
      _charClose = '</g>';
    }
    /* ★★ v4.83.0 卡框 7:10:viewBox 改 350×500·人物(含特寫群組)再包一層卡框映射群組。
     *   背景層在卡框群組「外」→ 鋪滿整張卡(且特寫放大時背景不跟著放大·沿用 v4.62.0 設計)。 */
    _pngVb = '0 0 ' + _AV_CARD_W + ' ' + _AV_CARD_H;
    _charOpen = '<g transform="' + _AV_CARD_TF + '">' + _charOpen;
    _charClose = _charClose + '</g>';
    /* ★ v5.364.0 設計師作品(cfg.dsk = designShopItems 商品 id):整張 504×720 透明圖對齊人物框 tf,取代全部人物圖層;背景照常。
     *   圖還沒抓到(第一次/離線)→ 先畫原本造型,抓到後 _avDskRefreshAll 自動重畫(名片/預覽/戰鬥立繪)。 */
    var _dskSrc = null;
    try{ if(cfg.dsk && typeof window._avatarDskSrc === 'function') _dskSrc = window._avatarDskSrc(cfg.dsk); }catch(_eDsk){ _dskSrc = null; }
    /* ★ v5.458.0 職業立繪 / SR 職人立繪(cfg.jpi):設計師作品優先;沒有才看 jpi。同樣整張取代人物圖層,一律用少年人物框(不隨體型縮小)。 */
    if(!_dskSrc){
      try{ if(cfg.jpi && typeof window._avatarJobSrc === 'function'){ _dskSrc = window._avatarJobSrc(cfg.jpi); if(_dskSrc) tf = (typeof window._avatarJobTf === 'function' ? window._avatarJobTf(cfg.jpi, portrait, _pRect) : null) || AVATAR_IMG_TF[0]; } }catch(_eJpi){}
    }
    if(_dskSrc){
      _dskSrc = (window._lxpsPngAlt ? window._lxpsPngAlt(_dskSrc) : _dskSrc);   /* ★ v5.655.0 PNG 瘦身 */
      var _dskImg = '<image href="' + _dskSrc + '" xlink:href="' + _dskSrc + '" x="' + tf.x.toFixed(1) + '" y="' + tf.y.toFixed(1)
        + '" width="' + tf.w.toFixed(1) + '" height="' + tf.h.toFixed(1) + '" preserveAspectRatio="xMidYMid meet"/>';
      return '<svg viewBox="' + _pngVb + '" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" style="'
        + (sizeCss || 'width:100%;height:100%;') + 'display:block;">' + _bgLayer() + _charOpen + _dskImg + _charClose + '</svg>';
    }
    var png = ''
      + _bgLayer()   /* ★ v4.60.0 背景最底層(★ v4.62.0 特寫時不隨人物放大) */
      + _charOpen
      + _imgLayer(_pick(P.wing, cfg.wing).img, tf)
      + _imgLayer(capePng.bImg, tf)
      /* ★ v4.64.0 老師需求8:舊髮型層/眼眉鼻替換件/上衣·下衣·襪·鞋層 停止渲染
       *   (以「全顆頭 P.hairhead + 整身 P.outfit.body」取代;資料原地保留·舊寫法保留註解):
       * + (hideHead ? '' : _hairLayer(hairD.bImg))
       * + (hideBody ? '' : _pieceLayer(_pick(P.sock, cfg.sock).img, 'cloth'))
       * + (hideBody ? '' : _pieceLayer(_pick(P.shoe, cfg.sh).img, 'cloth'))
       * + (hideBody ? '' : _pieceLayer(_pick(P.btm, cfg.btm).img, 'cloth'))
       * + (hideBody ? '' : _pieceLayer(_pick(P.top, cfg.top).img, 'cloth'))
       * + (hideHead ? '' : _imgLayer(_avImgFor(_pick(P.brow, cfg.brow).img, cfg.body), tf))
       * + (hideHead ? '' : _imgLayer(_avImgFor(_pick(P.eye, cfg.eye).img, cfg.body), tf))
       * + (hideHead ? '' : _imgLayer(_avImgFor(_pick(P.nose, cfg.nose).img, cfg.body), tf))
       * + (hideHead ? '' : _hairLayer(hairD.fImg)) */
      + _imgLayer(_pick(P.tail, cfg.tail).img, tf)
      + baseLayers
      + _imgLayer(_pick(P.wrist, cfg.wrist).img, tf)
      + _imgLayer(capePng.fImg, tf)
      + _imgLayer(_pick(P.neck, cfg.neck).img, tf)
      + (hideHead ? '' : _ofsWrap('mouth', _imgLayer(_avImgFor(_pick(P.mouth, cfg.mouth).img, cfg.body), tf)))   /* ★ v4.64.0 嘴巴保留(選單九)+XY微調;整頭/整套時隱藏 */
      /* ★ v5.10.0 面具層移至眼鏡之上、頭戴之下(戴面具蓋過眼鏡屬合理),改 prop 引擎;
       *   舊全畫布件寫法保留備查(誤刪是大忌):_imgLayer(_pick(P.mask, cfg.mask).img, tf) */
      + _imgLayer(_avImgFor(earPng.img, cfg.body), tf)
      + _imgLayer(_pick(P.earring, cfg.earr).img, tf)
      + _imgLayer(_pick(P.horn, cfg.horn).img, tf)
      + _ofsWrap('macc', _avAccLayer(_pick(P.mouthacc, cfg.macc), 'macc'))   /* ★ v4.64.0 嘴部飾品(不因整頭件隱藏·口罩/奶嘴疊任何頭上)+XY微調+尺寸 */
      + _ofsWrap('gls', _avAccLayer(_pick(P.glasses, cfg.gls), 'gls'))   /* ★ v4.64.0 眼鏡改 prop 引擎(舊全畫布件自動相容)+XY微調+尺寸+鏡片雙版 */
      + _ofsWrap('mask', _avAccLayer(_pick(P.mask, cfg.mask), 'mask'))   /* ★ v5.10.0 動物面具(prop 引擎 mask 錨點·不因整頭件隱藏·蓋過眼鏡)+XY微調+尺寸 */
      + _ofsWrap('hat', _avAccLayer(_pick(P.hat, cfg.hat), 'hat'))   /* ★ v4.64.0 頭戴改 prop 引擎+XY微調+尺寸 */
      + _ofsWrap('held', _pick(P.held, cfg.held).prop ? _avAccLayer(_pick(P.held, cfg.held), 'held') : _imgLayer(_pick(P.held, cfg.held).img, tf))   /* ★ v4.64.0 手持+XY微調 */
      + _charClose;   /* ★ v4.62.0 特寫人物群組關閉 */
    return '<svg viewBox="' + _pngVb + '" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" style="'
      + (sizeCss || 'width:100%;height:100%;') + 'display:block;">' + png + '</svg>';
  }

  var bodySvg = bodyDef.svg;
  if(bodySvg && bodySvg.charAt(0) === '@') bodySvg = P.body[parseInt(bodySvg.slice(1),10)].svg;

  var hair = _pick(P.hair, cfg.hair);
  var earD = _pick(P.ear, cfg.ear);
  var capeD = _pick(P.cape, cfg.cape);

  /* 幼兒:身體區塊縮矮(頭不縮 → 更 Q);頭部下移與縮短的頸部相連
   * ★ v4.55.0 老師回報修正:原 translate(0,26) 頭浮在半空 —
   *   幾何:頸 y225 經 scale(0.9,0.72) 錨 y438 → y=(225-438)*0.72+438=284.6,
   *   頭需下移 ≈56(頭底 232+56=288 與頸 284.6 微疊 3px 自然銜接) */
  var bodyT = isKid ? ' transform="translate(180,438) scale(0.9,0.72) translate(-180,-438)"' : '';
  var headT = isKid ? ' transform="translate(0,56)"' : '';
  var backT = isKid ? ' transform="translate(180,420) scale(0.95,0.82) translate(-180,-420)"' : '';
  /* ★ v4.55.0 老師回報修正:髮型包覆 — 髮以臉心(180,152)為錨放大 7%,
   *   讓髮蓋住臉輪廓外緣(原本髮僅比臉寬 8px 視覺像浮貼) */
  var hairWrapOpen = '<g transform="translate(180,152) scale(1.07,1.05) translate(-180,-152)">';

  var s = '';
  /* 後層:翅 → 披風後 → 尾 → 後髮 */
  s += '<g'+backT+'>' + _fill(_pick(P.wing, cfg.wing).svg, sk, hc, ec)
     + _fill(capeD.b, sk, hc, ec)
     + _fill(_pick(P.tail, cfg.tail).svg, sk, hc, ec) + '</g>';
  s += '<g'+headT+'>' + hairWrapOpen + _fill(hair.b || '', sk, hc, ec) + '</g></g>';
  /* 身體組:體、鞋、下衣、上衣、手鐲、披風前領、項鍊 */
  s += '<g'+bodyT+'>' + _fill(bodySvg, sk, hc, ec)
     + _fill(_pick(P.shoe, cfg.sh).svg, sk, hc, ec)
     + _fill(_pick(P.btm, cfg.btm).svg, sk, hc, ec)
     + _fill(_pick(P.top, cfg.top).svg, sk, hc, ec)
     + _fill(_pick(P.wrist, cfg.wrist).svg, sk, hc, ec)
     + _fill(capeD.f, sk, hc, ec)
     + _fill(_pick(P.neck, cfg.neck).svg, sk, hc, ec) + '</g>';
  /* 頭部組:臉、側耳、五官、前髮、頂耳、角、眼鏡、帽 */
  var earSide = (earD.pos === 'side') ? earD.svg : P.ear[0].svg;
  var earTop  = (earD.pos === 'top')  ? earD.svg : '';
  s += '<g'+headT+'>' + _fill(earSide, sk, hc, ec)
     + _fill(_pick(P.face, cfg.face).svg, sk, hc, ec)
     + _fill(_pick(P.brow, cfg.brow).svg, sk, hc, ec)
     + _fill(_pick(P.eye, cfg.eye).svg, sk, hc, ec)
     + _fill(_pick(P.nose, cfg.nose).svg, sk, hc, ec)
     + _fill(_pick(P.mouth, cfg.mouth).svg, sk, hc, ec)
     + hairWrapOpen + _fill(hair.f || '', sk, hc, ec) + '</g>'
     + _fill(earTop, sk, hc, ec)
     + _fill(_pick(P.horn, cfg.horn).svg, sk, hc, ec)
     + _fill(_pick(P.glasses, cfg.gls).svg, sk, hc, ec)
     + _fill(_pick(P.hat, cfg.hat).svg, sk, hc, ec) + '</g>';
  /* 最前:手持物 */
  s += '<g'+bodyT+'>' + _fill(_pick(P.held, cfg.held).svg, sk, hc, ec) + '</g>';

  return '<svg viewBox="' + _vb + '" xmlns="http://www.w3.org/2000/svg" style="'
    + (sizeCss || 'width:100%;height:100%;') + 'display:block;">' + s + '</svg>';
};

/* ════════════════════════════════════════
 * 4. 解鎖判定(Phase 1:免費款開放;lock 款看 avatarCard.unlock 帳本)
 * ════════════════════════════════════════ */
/* ★★ v4.82.0(2026-07-23)顏色調整功能全面失效 — v4.79.0 回歸 BUG 根治(永久鐵律)
 *   【現象】造型工房點膚色／髮色／服裝配色,一律跳「🔒 還沒解鎖」,根本改不了顏色,
 *           且色票在畫面上顯示灰暗(被當未解鎖款渲染)。
 *   【根因】v4.79.0 讓 _avatarSetPart(cat,id) 開頭一律先跑 _avatarIsUnlocked(cat,id),
 *           但本函式第一行是 `var list = P[...]; if(!list) return false;` ——
 *           而「色票類／開關類」分類(skin/hairC/eyeC/browC/clothC/glsClear/q…)根本不是部件,
 *           值放在 AVATAR_PALETTES 或布林開關裡,P 底下沒有同名陣列 → list=undefined →
 *           一律 return false(判成未解鎖)→ 每次點擊都被攔截 → 整組顏色功能鎖死。
 *   【修法】非部件分類白名單,_avatarIsUnlocked 開頭直接早退 true。
 *   ★ 永久規則:任何「值存在 AVATAR_PALETTES 或布林開關、P 底下沒有同名陣列」的新分類,
 *     建立當下就要加進 _AV_NON_PART_CATS,否則整組功能會被靜默鎖死。
 *   ★ v4.83.0 已補入 hatC/glsC/maccC(飾品染色·批B)與 bgType/bgC(卡片背景型別/顏色)。 */
window._AV_NON_PART_CATS = { skin:1, hairC:1, eyeC:1, browC:1, clothC:1, glsClear:1, q:1,
                             hatC:1, glsC:1, maccC:1, bgType:1, bgC:1 };
/* ══ ★ 2026-12-24 老師「聖誕節系列…可以用在主遊戲造型工坊」節慶限定部件 lock:{t:'fest', f:節慶 id}
 *   ・活動期間(window._lxpsFest.active)人人可直接用;存檔時身上穿的那幾件寫進 unlock 帳本 ⇒ 活動後照樣可以穿。
 *   ・沒穿過的活動後變回 🔒,說明「活動期間開放,明年再來」。GM 不分日期都能用。
 *   ・圖還沒上傳:選單不列出、畫面不套用(不會出現沒有身體的人),上傳後不必改程式。帽子/手持的寬高比直接讀圖。 */
var _avFestImg = {};   /* 檔名 → 0 讀取中 / 1 有圖 / -1 沒圖 */
function _avFestActive(f){ try{ return !!(window._lxpsFest && window._lxpsFest.active(f)); }catch(_e){ return false; } }
function _avFestIs(it){ return !!(it && it.lock && it.lock.t === 'fest'); }
function _avFestFiles(it, bodyIdx){ return it.file || _avImgFor(it.body || it.img, bodyIdx) || ''; }
function _avFestProbe(it, bodyIdx, cb){
  var f = _avFestFiles(it, bodyIdx), im, u;
  if(!f) return -1;
  if(_avFestImg[f] !== undefined) return _avFestImg[f];
  _avFestImg[f] = 0;
  u = (it.file ? './' : AVATAR_IMG_BASE) + f + '?v=' + (window.AVATAR_DB_VERSION || '');
  im = new Image();
  im.onload = function(){ _avFestImg[f] = 1; if(it.prop && im.naturalHeight > 0) it.prop.ar = im.naturalWidth / im.naturalHeight; if(cb) cb(1); };
  im.onerror = function(){ _avFestImg[f] = -1; setTimeout(function(){ if(_avFestImg[f] === -1) delete _avFestImg[f]; }, 60000); if(cb) cb(-1); };   /* 可能只是斷線 ⇒ 一分鐘後可再試 */
  im.src = (window._lxpsPngAlt ? window._lxpsPngAlt(u) : u);
  return _avFestImg[f];
}
function _avFestById(list, id){ for(var i = 0; i < list.length; i++) if(list[i] && list[i].id === id) return list[i]; return null; }
var _avFestT = 0;
function _avFestRedraw(){   /* 多張一起回來只重畫一次 */
  if(_avFestT) return;
  _avFestT = setTimeout(function(){
    _avFestT = 0;
    try{ if(document.getElementById('_avatar-panel')){ _avRefreshPreview(); _avRenderOpts(); } }catch(_e){}
    try{ if(typeof window._avatarCardRerender === 'function') window._avatarCardRerender(); }catch(_e2){}
  }, 60);
}
/* 畫之前:身上的節慶部件若確定沒有圖 ⇒ 用副本把那一格拿掉(存檔不動) */
function _avFestGuard(cfg){
  var S = [['of', P.outfit], ['hat', P.hat], ['held', P.held], ['bg', P.bg]], i, it, out = cfg, k;
  for(i = 0; i < S.length; i++){
    it = (cfg[S[i][0]] | 0) ? _avFestById(S[i][1], cfg[S[i][0]] | 0) : null;
    if(!_avFestIs(it)) continue;
    if(_avFestProbe(it, cfg.body, _avFestRedraw) !== -1) continue;
    if(out === cfg){ out = {}; for(k in cfg) if(cfg.hasOwnProperty(k)) out[k] = cfg[k]; }
    out[S[i][0]] = 0;
  }
  return out;
}
/* 存檔時:活動中穿著的節慶部件記進帳本 */
function _avFestKeep(){
  try{
    var card = window._avatarLocalCard, cfg = card && card.cfg, S = [['outfit','of'], ['hat','hat'], ['held','held'], ['bg','bg']], i, it, key;
    if(!cfg) return;
    for(i = 0; i < S.length; i++){
      it = (cfg[S[i][1]] | 0) ? _avFestById(P[S[i][0]], cfg[S[i][1]] | 0) : null;
      if(!_avFestIs(it) || !_avFestActive(it.lock.f)) continue;
      key = S[i][0] + ':' + it.id; if(!card.unlock) card.unlock = [];
      if(card.unlock.indexOf(key) < 0) card.unlock.push(key);
    }
  }catch(_e){}
}
window._avatarIsUnlocked = function(cat, id){
  if(window._AV_NON_PART_CATS[cat]) return true;   /* ★ v4.82.0 色票/開關類永不做解鎖判定 */
  var list = P[{ gls:'glasses', sh:'shoe' }[cat] || cat]; if(!list) return false;   /* ★ v4.60.1 gls/sh 短名映射(同 _avRenderOpts 修正) */
  var item = null;
  for(var i=0;i<list.length;i++){ if(list[i].id === id){ item = list[i]; break; } }
  if(!item) return false;
  /* ★ v4.64.0 GM 上鎖通道:gameConfig/avatarLocks.locks['cat:id']=true → 玩家須有
   *   avatarCard.unlock 帳本(未來成就/購買/抽取入帳)才可用;管理員一律可選(測試) */
  var gmKey = cat + ':' + id;
  var gmLocked = !!(window._avatarGmLocks && window._avatarGmLocks[gmKey] === true);
  if(!item.lock && !gmLocked) return true;
  if(gmLocked && typeof window._isAdminUser === 'function' && window._isAdminUser()) return true;
  if(_avFestIs(item) && !gmLocked && (_avFestActive(item.lock.f) || (typeof window._isAdminUser === 'function' && window._isAdminUser()))) return true;   /* ★ 節慶限定 */
  var card = window._avatarLocalCard || {};
  var un = card.unlock || [];
  if(un.indexOf(gmKey) >= 0) return true;
  /* ★ v5.460.0 老師裁定「甲」(2026-11-27):日式和服(outfit:2)舊版從未發出(判定寫在不含八岐大蛇的區塊內),
   *   已有「斬龍勇者」獎章(jp_boss_yamata = 打倒過八岐大蛇,不分難度)的玩家一律補發。
   *   這裡先回 true,再用 setTimeout 正式入帳(避免在選單渲染迴圈裡重畫);入帳失敗下次判定會再補。 */
  if(gmKey === 'outfit:2'){
    try{
      if(window._gUserId && typeof _medals !== 'undefined' && _medals && _medals.jp_boss_yamata
         && typeof window._avatarGrantUnlock === 'function'){
        if(!window._avKimonoRetroT){
          window._avKimonoRetroT = setTimeout(function(){
            window._avKimonoRetroT = 0;
            try{ var _ad = window._avatarGrantUnlock(['outfit:2']); if(_ad && _ad.length) console.log('[v5.460.0] 斬龍勇者獎章補發日式和服'); }catch(_eg){}
          }, 0);
        }
        return true;
      }
    }catch(_eK){}
  }
  return false;
};

/* ════════════════════════════════════════════════════════════════════════
 * ★★ v4.79.0(2026-07-22)老師指示 — 部件解鎖條件表 + 玩家可預覽未解鎖部件(甲案)
 * ────────────────────────────────────────────────────────────────────────
 *   ①解鎖條件表 AVATAR_UNLOCK_HOW:key = 'cat:id'(與 _avatarIsUnlocked / GM 上鎖同一組鍵),
 *     值 = {p:精緻風說明, c:簡單風說明}(鐵律 1.232 雙版)。查無 key → 一律顯示「敬請期待」。
 *   ②玩家點未解鎖部件 → 直接套到身上預覽 + 彈出遊戲內小視窗說明解鎖方式(不是 alert)。
 *   ③甲案:預覽「不能儲存」——按「確認儲存」時 _avatarStripLocked() 自動把所有未解鎖的
 *     槽位還原成 0(沒有套未解鎖部件的狀態)後才寫檔,並提示玩家已還原。
 *     ★ 這是「驗證式還原」(掃描當前 cfg 逐槽重判),不靠追蹤旗標 → 舊存檔若殘留
 *       未解鎖部件也會被順手清乾淨,且任何進入預覽的路徑都涵蓋得到。
 *   ★★ 本版同時反轉 v4.66.0 決策4(原本 GM 上鎖款對非管理員完全隱藏)→ 一律顯示可預覽。
 * ════════════════════════════════════════════════════════════════════════ */
window.AVATAR_UNLOCK_HOW = {
  /* ── 主線劇情章節通關(七章七款)── */
  'gls:5':      { p:'完成主線劇情【序章・異世界的入口】即可獲得',     c:'打完主線「序章」就拿得到！' },
  'mouthacc:1': { p:'完成主線劇情【第一章・河堤上的初陣】即可獲得',   c:'打完主線「第一章」就拿得到！' },
  'hat:4':      { p:'完成主線劇情【第二章・異變的線索】即可獲得',     c:'打完主線「第二章」就拿得到！' },
  'mouthacc:3': { p:'完成主線劇情【第三章・褪色的茶園】即可獲得',     c:'打完主線「第三章」就拿得到！' },
  'mouthacc:6': { p:'完成主線劇情【第四章・被奪走的心】即可獲得',     c:'打完主線「第四章」就拿得到！' },
  'hat:5':      { p:'完成主線劇情【第五章・發酵魔王的陰謀】即可獲得', c:'打完主線「第五章」就拿得到！' },
  'mouthacc:8': { p:'完成主線劇情【第六章・吞噬色彩的黑暗】即可獲得', c:'打完主線「第六章」就拿得到！' },
  /* ── 日本關卡:八岐大蛇「我很會」難度通關 ── */
  'outfit:2':   { p:'以「我很會」難度打贏日本關卡最終 BOSS【八岐大蛇】即可獲得',
                  c:'用「我很會」難度打贏日本的八岐大蛇就拿得到！' },
  /* ── 埃及關卡:最終 BOSS「我很會」難度通關(四款魔法師服一次全開)── */
  'outfit:5':   { p:'以「我很會」難度打贏埃及關卡最終 BOSS【法老王・埃及豔后】即可獲得',
                  c:'用「我很會」難度打贏埃及的法老王和埃及豔后就拿得到！' },
  'outfit:9':   { p:'以「我很會」難度打贏埃及關卡最終 BOSS【法老王・埃及豔后】即可獲得',
                  c:'用「我很會」難度打贏埃及的法老王和埃及豔后就拿得到！' },
  'outfit:11':  { p:'以「我很會」難度打贏埃及關卡最終 BOSS【法老王・埃及豔后】即可獲得',
                  c:'用「我很會」難度打贏埃及的法老王和埃及豔后就拿得到！' },
  'outfit:13':  { p:'以「我很會」難度打贏埃及關卡最終 BOSS【法老王・埃及豔后】即可獲得',
                  c:'用「我很會」難度打贏埃及的法老王和埃及豔后就拿得到！' },
  /* ── ★ v5.10.0 動物面具 25 款:召喚水晶每抽 1% 隨機獲得未擁有款(帳本自動去重) ── */
  'mask:1':  { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:2':  { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:3':  { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:4':  { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:5':  { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:6':  { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:7':  { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:8':  { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:9':  { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:10': { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:11': { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:12': { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:13': { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:14': { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:15': { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:16': { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:17': { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:18': { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:19': { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:20': { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:21': { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:22': { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:23': { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:24': { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' },
  'mask:25': { p:'使用召喚水晶召喚時,每次有 1% 機率隨機獲得一款尚未擁有的動物面具', c:'用召喚水晶召喚,運氣好就會抽到動物面具喔！' }
};

/* ★★ v4.83.0 卡片背景解鎖說明:依 P.bg 的 grp/boss/stage/chap 欄位自動生成,
 *   新增背景只要在 P.bg 加一筆就自動有說明文字(不必再維護一張表)。 */
(function(){
  try{
    var _STAGE_N = { maokong:['貓空關卡','貓空'], japan:['日本關卡','日本'], egypt:['埃及關卡','埃及'] };
    var _CHAP_N = { prologue:['序章','序章'], ch1:['第一章','第一章'], ch2:['第二章','第二章'],
                    ch3:['第三章','第三章'], ch4:['第四章','第四章'], ch5:['第五章','第五章'], ch6:['第六章','第六章'] };
    for(var i = 0; i < P.bg.length; i++){
      var b = P.bg[i];
      if(!b || !b.lock) continue;
      var k = 'bg:' + b.id, o = null;
      if(b.grp === 'boss' && b.boss){
        o = { p:'以「我很會」難度打贏 BOSS【' + b.boss + '】即可獲得',
              c:'用「我很會」難度打贏【' + b.boss + '】就拿得到！' };
      } else if(b.grp === 'scene'){
        var sn = _STAGE_N[b.stage] || ['該關卡','這一關'];
        o = { p:'通關【' + sn[0] + '】時有 5% 機率獲得(每張各自擲一次)',
              c:'過【' + sn[1] + '】的關時，有小小機率拿到！' };
      } else if(b.grp === 'story'){
        var cn = _CHAP_N[b.chap] || ['該章節','這一章'];
        o = { p:'通關主線劇情【' + cn[0] + '】時有 5% 機率獲得(每張各自擲一次)',
              c:'打完主線【' + cn[1] + '】時，有小小機率拿到！' };
      } else if(b.lock.t === 'exchange'){
        o = { p:'用【鬥技之證】×20 到造型工房卡片背景頁兌換',
              c:'用鬥技之證 20 張換！' };
      } else if(b.lock.t === 'summon'){
        o = { p:'在【召喚星空】召喚時有 1% 機率獲得',
              c:'去召喚星空抽，有 1% 機率拿到！' };
      }
      if(o && !window.AVATAR_UNLOCK_HOW[k]) window.AVATAR_UNLOCK_HOW[k] = o;
    }
  }catch(_e){ try{ console.warn('[avatar] 背景解鎖說明生成失敗', _e); }catch(__){} }
})();

/* ══════════════════════════════════════════════════════
 * ★★ v4.83.0 卡片背景「四種解鎖管道」—— 全部實作在本檔(因為要讀 P.bg),
 *   index.html 只負責在對的時間點呼叫。回傳「本次新解鎖的背景名稱陣列」供提示。
 *   ★ 帳本沿用 avatarCard.unlock(key = 'bg:<id>'),與 _avatarIsUnlocked / GM 上鎖 /
 *     _avatarStripLocked 完全同一組鍵 → 不用新機制。
 * ══════════════════════════════════════════════════════ */
function _avBgName(b){ return _avT(b.n, b.ns); }
function _avBgGrantList(ids){
  var keys = [], names = [], i, b;
  for(i = 0; i < ids.length; i++){ keys.push('bg:' + ids[i]); }
  var added = [];
  try{ added = window._avatarGrantUnlock(keys) || []; }catch(_e){ return []; }
  for(i = 0; i < P.bg.length; i++){
    b = P.bg[i];
    if(added.indexOf('bg:' + b.id) >= 0) names.push(_avBgName(b));
  }
  return names;
}

/* ① BOSS「我很會」難度通關 → 解鎖該 BOSS 純背景(不限戰鬥評價·幂等)
 *   bossNames = 本場已倒下的 BOSS 名稱陣列(index.html 從 G.p2 拿) */
window._avatarBgUnlockOnBossWin = function(bossNames, difficulty){
  try{
    if(!bossNames || !bossNames.length) return [];
    if(!difficulty || String(difficulty).indexOf('我很會') < 0) return [];
    var ids = [], i, j, b;
    for(i = 0; i < P.bg.length; i++){
      b = P.bg[i];
      if(b.grp !== 'boss' || !b.boss) continue;
      for(j = 0; j < bossNames.length; j++){
        if(bossNames[j] === b.boss){ ids.push(b.id); break; }
      }
    }
    if(!ids.length) return [];
    return _avBgGrantList(ids);
  }catch(_e){ try{ console.warn('[avatar] BOSS 背景解鎖失敗', _e); }catch(__){} return []; }
};

/* ② 關卡通關 → 該關場景圖「每張各 5%」逐張擲(已拥有的不重擲) */
window._avatarBgUnlockOnStageClear = function(stageKey){
  try{
    if(!stageKey) return [];
    var ids = [], i, b;
    for(i = 0; i < P.bg.length; i++){
      b = P.bg[i];
      if(b.grp !== 'scene' || b.stage !== stageKey) continue;
      if(window._avatarIsUnlocked('bg', b.id)) continue;
      if(Math.random() < 0.05) ids.push(b.id);
    }
    if(!ids.length) return [];
    return _avBgGrantList(ids);
  }catch(_e){ return []; }
};

/* ③ 主線章節通關 → 該章劇情場景圖「每張各 5%」逐張擲 */
window._avatarBgUnlockOnChapterClear = function(chapId){
  try{
    if(!chapId) return [];
    var ids = [], i, b;
    for(i = 0; i < P.bg.length; i++){
      b = P.bg[i];
      if(b.grp !== 'story' || b.chap !== chapId) continue;
      if(window._avatarIsUnlocked('bg', b.id)) continue;
      if(Math.random() < 0.05) ids.push(b.id);
    }
    if(!ids.length) return [];
    return _avBgGrantList(ids);
  }catch(_e){ return []; }
};

/* ④ 召喚星空抽一次 → 1% 機率抽到一張未擁有的召喚星空背景 */
window._avatarBgUnlockOnSummon = function(){
  try{
    var pool = [], i, b;
    for(i = 0; i < P.bg.length; i++){
      b = P.bg[i];
      if(!b.lock || b.lock.t !== 'summon') continue;
      if(window._avatarIsUnlocked('bg', b.id)) continue;
      pool.push(b.id);
    }
    if(!pool.length) return [];
    if(Math.random() >= 0.01) return [];
    return _avBgGrantList([ pool[Math.floor(Math.random() * pool.length)] ]);
  }catch(_e){ return []; }
};

/* ⑥ ★ v5.10.0 動物面具:召喚水晶每抽 1% 機率獲得一款未擁有面具(比照④召喚背景前例;
 *   只從未擁有池隨機挑 → 天然不重複;25 款集滿後 pool 空 → 永不再中,機率不浪費也不誤發) */
window._avatarMaskUnlockOnSummon = function(){
  try{
    /* ★ v5.17.0 池擴充:除靜態面具外,動態造型配件(帽/眼鏡/面具/嘴飾·GM 後台上傳)
     *   凡 lock:{t:'summon'} 且未解鎖者一律入同一池·仍每抽 1% 中一款·index 呼叫點零改動。
     *   cat 座標系=解鎖帳本鍵(hat/gls/mask/mouthacc,與 _avatarIsUnlocked/選單一致)。 */
    var _CATS = [ ['mask','mask'], ['hat','hat'], ['gls','glasses'], ['mouthacc','mouthacc'] ];
    var pool = [], ci, i, m, cat, arr;
    for(ci = 0; ci < _CATS.length; ci++){
      cat = _CATS[ci][0]; arr = P[_CATS[ci][1]];
      if(!arr) continue;
      for(i = 0; i < arr.length; i++){
        m = arr[i];
        if(!m || m._ph) continue;
        if(!m.lock || m.lock.t !== 'summon') continue;
        if(window._avatarIsUnlocked(cat, m.id)) continue;
        pool.push({ cat: cat, it: m });
      }
    }
    if(!pool.length) return [];
    if(Math.random() >= 0.01) return [];
    var pk = pool[Math.floor(Math.random() * pool.length)];
    var added = [];
    try{ added = window._avatarGrantUnlock([pk.cat + ':' + pk.it.id]) || []; }catch(_eG){ return []; }
    if(added.length) return [ _avT(pk.it.n, pk.it.ns) ];
    return [];
  }catch(_e){ return []; }
};

/* ════════════════════════════════════════════════════════════════════════
 * ★★ v5.17.0 動態內容層・第二期:動態造型配件(GM 後台上傳→Firestore→全體玩家自動合併)
 * ────────────────────────────────────────────────────────────────────────
 *   設計要點(鐵律 1.235 造型版):
 *   ① id==index 不變量:選單寫入 it.id、_pick 按索引取值、解鎖帳本/GM上鎖/管理員預設
 *      皆以 'cat:id' 為鍵——四座標系靠「id 恰等於陣列索引」歸一(v4.89.0 bg 亂序即前車之鑑)。
 *      動態件 id 一律 = 200 + 分類序號(自 _index.avatarNext 單調配發·永不重用),
 *      合併時先把分類陣列補「佔位」到索引 200,再把動態件放進 index===id 槽位 → 恆成立。
 *   ② 佔位停用制(老師裁定題1甲):動態件永不從雲端清單移除,只能停用(off:1);
 *      停用件在此轉為佔位(無 img → 選單自動隱藏·穿戴中玩家渲染為空不破圖),
 *      索引永不位移 → 全校玩家 cfg 永不張冠李戴。
 *   ③ 冪等:每次呼叫先截回靜態段再重建動態區,重複呼叫/GM 停用即時反映。
 *   ④ 分類代碼 = 解鎖帳本 cat(hat/gls/mask/mouthacc);渲染錨點走既有 prop 引擎
 *      (_avAccLayer 四錨點),圖用 b64 dataURI(天然免 AVATAR_DB_VERSION 快取問題)。
 *   ⑤ 上傳後定位:老師在造型工房用既有「位置/尺寸調整→📌設為預設」逐款設定
 *      (mask 已納入變體鍵·每款獨立預設)。
 * ════════════════════════════════════════════════════════════════════════ */
var _DYN_AV_BASE = 200;   /* 動態區起始索引/最小 id(靜態各分類遠小於此·永不相撞) */
var _DYN_AV_PKEY = { hat:'hat', gls:'glasses', mask:'mask', mouthacc:'mouthacc' };   /* cat → P 陣列鍵 */
var _DYN_AV_PROPK = { hat:'hat', gls:'gls', mask:'mask', mouthacc:'macc' };          /* cat → prop 錨點 */
var _DYN_AV_STATIC_LEN = null;   /* 首次套用時記下各分類靜態段長度(冪等截斷基準) */
function _dynAvPh(idx){ return { id: idx, n:'', ns:'', lock:{t:'soon'}, _ph:1 }; }   /* 佔位件:無 img→選單隱藏·渲染空 */
window._dynAvatarApply = function(list){
  try{
    if(!window.AVATAR_PARTS) return 0;
    if(!Array.isArray(list)) list = [];
    var c, arr;
    if(!_DYN_AV_STATIC_LEN){
      _DYN_AV_STATIC_LEN = {};
      for(c in _DYN_AV_PKEY){
        arr = P[_DYN_AV_PKEY[c]];
        _DYN_AV_STATIC_LEN[c] = Math.min(arr ? arr.length : 0, _DYN_AV_BASE);
      }
    }
    /* 冪等重建:截回靜態段 → 佔位補到 200 */
    for(c in _DYN_AV_PKEY){
      arr = P[_DYN_AV_PKEY[c]];
      if(!arr) continue;
      arr.length = _DYN_AV_STATIC_LEN[c];
      while(arr.length < _DYN_AV_BASE){ arr.push(_dynAvPh(arr.length)); }
    }
    var sorted = list.slice().sort(function(a,b){ return ((a && a.id)|0) - ((b && b.id)|0); });
    var added = 0, i, d, pk, arr2, lk, item;
    for(i = 0; i < sorted.length; i++){
      d = sorted[i];
      if(!d || typeof d.id !== 'number' || d.id < _DYN_AV_BASE) continue;
      pk = _DYN_AV_PKEY[d.cat];
      if(!pk) continue;
      arr2 = P[pk];
      if(!arr2) continue;
      while(arr2.length < d.id){ arr2.push(_dynAvPh(arr2.length)); }   /* 補洞(理論不發生·防禦) */
      if(d.off || !d.b64){
        item = _dynAvPh(d.id);   /* 停用=佔位(選單隱藏·渲染空·索引不位移) */
      } else {
        lk = (d.lock === 'summon') ? { t:'summon' } : ((d.lock === 'soon') ? { t:'soon' } : null);
        item = { id: d.id, n: String(d.n || ''), ns: String(d.ns || d.n || ''), lock: lk,
                 img: 'dyn_' + d.cat + '_' + d.id, b64: String(d.b64),
                 prop: { k: _DYN_AV_PROPK[d.cat], ar: (typeof d.ar === 'number' && d.ar > 0) ? d.ar : 1.0 } };
        /* summon 鎖款註冊雙版解鎖說明(soon 不註冊=呼叫端自動顯示「敬請期待」) */
        if(lk && lk.t === 'summon'){
          try{
            if(window.AVATAR_UNLOCK_HOW){
              window.AVATAR_UNLOCK_HOW[d.cat + ':' + d.id] =
                { p:'使用召喚水晶召喚英雄時,有機會隨機獲得!', c:'抽英雄的時候有機會拿到喔!' };
            }
          }catch(_eH){}
        }
        added++;
      }
      if(arr2.length === d.id){ arr2.push(item); } else { arr2[d.id] = item; }
    }
    return added;
  }catch(_e){ console.warn('[動態配件] 套用失敗(不影響既有造型)', _e); return 0; }
};

/* ⑤ 鬥技之證 ×20 兌換鬥技場背景(扣點由 index.html 負責·此處只入帳) */
window._avatarBgArenaExchangeIds = function(){
  var ids = [], i, b;
  try{
    for(i = 0; i < P.bg.length; i++){
      b = P.bg[i];
      if(b.lock && b.lock.t === 'exchange') ids.push(b.id);
    }
  }catch(_e){}
  return ids;
};
window._avatarBgGrantByIds = function(ids){ return _avBgGrantList(ids || []); };

/* 解鎖說明查詢:查無 → null(呼叫端顯示「敬請期待」) */
window._avatarUnlockHow = function(cat, id){
  try{ var _fi = _avFestById(P[cat] || [], id); if(_avFestIs(_fi)) return { p:'聖誕節活動期間（12/25～1/10）可以直接穿。活動中穿過並按「確認儲存」的，活動結束後也能繼續穿；沒穿過的明年聖誕節再來喔！', c:'聖誕節的時候就能穿！那時候穿上存起來，之後也可以一直穿喔！' }; }catch(_ef){}
  try{ return window.AVATAR_UNLOCK_HOW[cat + ':' + id] || null; }catch(_e){ return null; }
};

/* ★ 解鎖入帳:寫進 avatarCard.unlock 帳本(隨 cfg 上雲·merge:true 免改 rules)
 *   keys 可傳單一字串或陣列;回傳「本次新解鎖」的 key 陣列(已有的不重複計) */
window._avatarGrantUnlock = function(keys){
  var added = [];
  try{
    if(!keys) return added;
    if(typeof keys === 'string') keys = [keys];
    /* ★ v4.80.0 共用平板保護:card 為空、或不是「當前登入者」那份 → 先依現在的 uid 重讀,
     *   避免把解鎖寫進上一位同學的造型檔(專案既有帳號污染防線同口徑)。 */
    var _nowUid = (window._gUserId || 'guest');
    if(!window._avatarLocalCard || !window._avatarLocalCard.cfg || window._avatarLocalCardUid !== _nowUid){
      try{ window._avatarLoadLocal(); }catch(_e0){}
    }
    var card = window._avatarLocalCard;
    if(!card) return added;
    if(!card.unlock) card.unlock = [];
    for(var i = 0; i < keys.length; i++){
      var k = keys[i];
      if(!k) continue;
      if(card.unlock.indexOf(k) < 0){ card.unlock.push(k); added.push(k); }
    }
    if(added.length){
      try{ window._avatarSaveLocal(); }catch(_e1){}
      /* 雲端 fire-and-forget(失敗有本機·下次儲存造型會補上去) */
      try{
        var pr = window._avatarSaveToCloud();
        if(pr && pr['catch']) pr['catch'](function(){});
      }catch(_e2){}
      /* 工房開著就即時重繪(剛解鎖的款式立刻變成可選) */
      try{ if(document.getElementById('_avatar-panel')){ _avRenderOpts(); } }catch(_e3){}
    }
  }catch(_e){ console.warn('[avatar] 解鎖入帳失敗', _e); }
  return added;
};

/* ★ 遊戲內小視窗:顯示這款部件的解鎖方式(不用 alert·雙版文案) */
window._avatarShowUnlockHow = function(cat, id, name){
  try{
    var old = document.getElementById('_av-unlock-how');
    if(old) old.remove();
    var how = window._avatarUnlockHow(cat, id);
    var body = how ? _avT(how.p, how.c)
                   : _avT('這款目前還沒開放取得方式，敬請期待！', '這個還不能拿，敬請期待喔！');
    var ov = document.createElement('div');
    ov.id = '_av-unlock-how';
    ov.style.cssText = 'position:fixed;inset:0;z-index:20050;display:flex;align-items:center;'
      + 'justify-content:center;background:rgba(0,0,10,0.72);padding:18px;'
      + 'font-family:"M PLUS Rounded 1c","Nunito",sans-serif;opacity:0;transition:opacity 0.25s;';
    ov.onclick = function(e){ if(e.target === ov) ov.remove(); };
    ov.innerHTML =
      '<div style="width:min(92vw,420px);background:linear-gradient(160deg,#241a4e,#15102c);'
      + 'border:2.5px solid rgba(255,200,110,0.7);border-radius:20px;overflow:hidden;'
      + 'box-shadow:0 10px 40px rgba(0,0,0,0.72),0 0 30px rgba(255,190,90,0.25);">'
      + '<div style="padding:11px 18px;background:linear-gradient(to right,rgba(150,100,40,0.55),rgba(120,60,160,0.55));'
      + 'font-size:18px;font-weight:900;color:#ffe9b8;letter-spacing:1px;">🔒 '
      + _avT('還沒解鎖', '還不能用') + '</div>'
      + '<div style="padding:18px 20px 20px;text-align:center;">'
      + '<div style="font-size:21px;font-weight:900;color:#ffd97a;letter-spacing:1px;margin-bottom:10px;">'
      + _avEsc(name || '') + '</div>'
      + '<div style="padding:13px 14px;background:rgba(0,0,10,0.4);border:1.5px solid rgba(255,210,140,0.4);'
      + 'border-radius:12px;font-size:16.5px;color:#ffe9cc;line-height:1.65;">' + _avEsc(body) + '</div>'
      + '<div style="margin-top:12px;font-size:14.5px;color:#9fd6ff;line-height:1.6;">👀 '
      + _avT('現在可以先穿上試看看效果，但儲存時會自動脫下來喔。',
             '可以先穿起來看看，不過存檔的時候會自動脫掉喔！') + '</div>'
      + '<button onclick="document.getElementById(\'_av-unlock-how\').remove()" '
      + 'style="margin-top:16px;padding:11px 38px;font-size:18px;font-weight:800;'
      + 'background:linear-gradient(135deg,rgba(180,100,40,0.85),rgba(220,140,60,0.85));'
      + 'border:2.5px solid rgba(255,220,150,0.85);color:#fff;border-radius:10px;cursor:pointer;'
      + 'font-family:inherit;letter-spacing:2px;">' + _avT('我知道了', '好！') + '</button>'
      + '</div></div>';
    document.body.appendChild(ov);
    requestAnimationFrame(function(){ ov.style.opacity = '1'; });
  }catch(_e){ console.warn('[avatar] 解鎖說明視窗失敗', _e); }
};

/* ★ 甲案:點未解鎖部件 → 直接套上身預覽 + 彈解鎖說明(儲存時會被 _avatarStripLocked 還原) */
window._avatarPreviewLocked = function(cat, id, name){
  try{ window._avatarSetPart(cat, id, true); }catch(_e){}
  try{ window._avatarShowUnlockHow(cat, id, name); }catch(_e2){}
};

/* ★ 甲案還原:掃描所有可上鎖槽位,凡是「目前選了但沒解鎖」的一律歸零(=沒有套未解鎖部件的狀態)
 *   回傳被還原的分類名稱陣列(供提示玩家);儲存路徑統一在 _avatarSaveToCloud 開頭呼叫。 */
window._avatarStripLocked = function(){
  var changed = [];
  try{
    var cfg = window._avatarLocalCard && window._avatarLocalCard.cfg;
    if(!cfg) return changed;
    var SLOTS = [['outfit','of','整套裝扮','整套衣服'], ['hairhead','hh','髮型','頭髮'],
                 ['hat','hat','頭戴','帽帽'], ['gls','gls','眼鏡','眼鏡'],
                 ['mask','mask','動物面具','動物面具'],   /* ★ v5.10.0 面具同走解鎖帳本+儲存驗證式還原 */
                 ['mouthacc','macc','嘴部飾品','嘴巴戴的'], ['mouth','mouth','嘴巴','嘴嘴'],
                 ['held','held','手持物品','拿的東西'],
                 ['bg','bg','卡片背景圖','背景圖']];   /* ★ v4.83.0 背景圖也走同一套解鎖帳本 */
    for(var i = 0; i < SLOTS.length; i++){
      var cat = SLOTS[i][0], key = SLOTS[i][1];
      var id = cfg[key] | 0;
      if(!id) continue;
      if(window._avatarIsUnlocked(cat, id)) continue;
      cfg[key] = 0;
      if(cat === 'outfit'){ cfg.ofHead = 0; cfg.full = 0; cfg.headf = 0; cfg.bodyf = 0; }
      if(cat === 'bg' && (cfg.bgType | 0) === 2){ cfg.bgType = 0; }   /* ★ v4.83.0 背景圖被脫掉 → 背景型退回純白(不留空白圖片型) */
      changed.push(_avT(SLOTS[i][2], SLOTS[i][3]));
    }
  }catch(_e){ console.warn('[avatar] 未解鎖還原失敗', _e); }
  return changed;
};

/* ★ v4.64.0 GM 上鎖資料(雲端 gameConfig/avatarLocks·僅 GM 可寫·登入者可讀·
 *   走 gameConfig 既有 rules 免新增條款):{ locks:{'cat:id':true,...}, updatedAt, updatedBy } */
/* ★★ v4.79.0(2026-07-22)老師指示 — 兩張 GM 雲端表「登入即載入 + 本機快取墊底」════════
 *   【原本的漏洞】GM 上鎖表(avatarLocks)與管理員部件預設表(avatarPartDefaults)
 *     只在「開造型工房」時 getDoc 拉一次,而且是純記憶體變數、不落地本機 → 後果:
 *     ① 玩家沒開過造型工房 → _avatarPartDefaults 為空 → _avEffPos 退回 [0,0,0] →
 *        📇冒險者名片視窗 / 好友面板名片縮圖網格 / 主線 set_card 演出
 *        全都「吃不到管理員設的預設位置與尺寸」,位置跑掉(老師實測回報)
 *     ② 重整頁面記憶體歸零,要再開一次工房才會回來
 *     ③ 開工房那一瞬間先用舊表渲染一次,約 0.3~1 秒空窗期被鎖住的款式會露出且可點
 *     ④ 離線/讀取失敗時兩張表皆空 = fail-open(全部視為未鎖、預設全失效)
 *   【修正三項】
 *     ① 啟動後偵測到 Firebase 就緒(登入完成)即主動拉一次,不必等玩家開工房
 *     ② 兩張表拉回即寫入 localStorage;啟動時先用快取墊底 → 重整立即有、離線也有
 *     ③ 快取墊底自然消掉開工房的空窗期;雲端拉回再覆蓋並重繪已開啟的工房
 *   ※ 成本:每位玩家每次登入多 2 次 gameConfig 讀取(一次性,不是輪詢)。 */
window._avatarCacheTables = function(){
  try{ localStorage.setItem('lxps_avatarGmLocks', JSON.stringify(window._avatarGmLocks || {})); }catch(_e1){}
  try{ localStorage.setItem('lxps_avatarPartDefaults', JSON.stringify(window._avatarPartDefaults || {})); }catch(_e2){}
  try{ localStorage.setItem('lxps_avatarPieceMeta', JSON.stringify(window._avatarPieceMeta || { names:{}, removed:{} })); }catch(_e3){}   /* ★ v4.95.0 命名/移除落地本機 */
};
window._avatarLoadTablesFromLS = function(){
  try{
    var a = localStorage.getItem('lxps_avatarGmLocks');
    if(a){ var oa = JSON.parse(a); if(oa && typeof oa === 'object') window._avatarGmLocks = oa; }
  }catch(_e1){}
  try{
    var b = localStorage.getItem('lxps_avatarPartDefaults');
    if(b){ var ob = JSON.parse(b); if(ob && typeof ob === 'object') window._avatarPartDefaults = ob; }
  }catch(_e2){}
  try{
    var c = localStorage.getItem('lxps_avatarPieceMeta');   /* ★ v4.95.0 */
    if(c){ var oc = JSON.parse(c); if(oc && typeof oc === 'object') window._avatarPieceMeta = { names: (oc.names || {}), removed: (oc.removed || {}) }; }
  }catch(_e3){}
};

window._avatarGmLocks = {};
window._avatarLoadGmLocks = function(){
  if(!window._fbDb || !window._fbFns){ return Promise.resolve(null); }
  try{
    var F = window._fbFns;
    return F.getDoc(F.doc(window._fbDb, 'gameConfig', 'avatarLocks')).then(function(snap){
      if(snap.exists()){
        var d = snap.data();
        window._avatarGmLocks = (d && d.locks) ? d.locks : {};
      }
      try{ window._avatarCacheTables(); }catch(_eC){}   /* ★ v4.79.0 落地本機(重整/離線墊底) */
      return window._avatarGmLocks;
    }).catch(function(){ return null; });
  }catch(_e){ return Promise.resolve(null); }
};
window._avatarGmToggleLock = function(cat, id){
  if(!(typeof window._isAdminUser === 'function' && window._isAdminUser())) return;
  var key = cat + ':' + id;
  if(!window._avatarGmLocks) window._avatarGmLocks = {};
  if(window._avatarGmLocks[key] === true){ delete window._avatarGmLocks[key]; }
  else { window._avatarGmLocks[key] = true; }
  try{
    if(window._fbDb && window._fbFns){
      var F = window._fbFns;
      F.setDoc(F.doc(window._fbDb, 'gameConfig', 'avatarLocks'),
        { locks: window._avatarGmLocks, updatedAt: Date.now(),
          updatedBy: ((window._fbUser && window._fbUser.email) || '') },
        { merge: false })['catch'](function(e){ console.warn('[avatar] 上鎖寫入失敗', e); });
    }
  }catch(_e){}
  try{ window._avatarCacheTables(); }catch(_eC){}   /* ★ v4.79.0 管理員本機快取同步落地 */
  try{ _avRenderOpts(); }catch(_e2){}
};

/* ★ v4.69.0 管理員部件預設(位置+尺寸)雲端通道(gameConfig/avatarPartDefaults·同 avatarLocks 模式·
 *   僅 GM 可寫·登入者可讀·走 gameConfig 既有 rules 免新增條款):
 *   { defaults:{'key':[dx,dy,尺寸%],...}, updatedAt, updatedBy }
 *   key = baseH/baseB/ofh/ofb/hh/hat/gls/mouth/macc/held(與 tab.adj 鍵一致) */
window._avatarPartDefaults = {};
window._avatarLoadPartDefaults = function(){
  if(!window._fbDb || !window._fbFns){ return Promise.resolve(null); }
  try{
    var F = window._fbFns;
    return F.getDoc(F.doc(window._fbDb, 'gameConfig', 'avatarPartDefaults')).then(function(snap){
      if(snap.exists()){
        var d = snap.data();
        window._avatarPartDefaults = (d && d.defaults) ? d.defaults : {};
      }
      try{ window._avatarCacheTables(); }catch(_eC){}   /* ★ v4.79.0 落地本機(重整/離線墊底) */
      return window._avatarPartDefaults;
    }).catch(function(){ return null; });
  }catch(_e){ return Promise.resolve(null); }
};
/* 管理員:把目前該部件的調整值設為全體玩家預設(寫雲端·同 avatarLocks setDoc) */
window._avatarSetPartDefault = function(key){
  if(!(typeof window._isAdminUser === 'function' && window._isAdminUser())) return;
  var cfg = window._avatarLocalCard.cfg;
  try{ if(window._avPartVarKey) key = window._avPartVarKey(cfg, key); }catch(_){}
  var p = (cfg.pos && cfg.pos[key]) || [0, 0, 0];
  if(!window._avatarPartDefaults) window._avatarPartDefaults = {};
  window._avatarPartDefaults[key] = [ (p[0]|0), (p[1]|0), (p.length > 2 ? (p[2]|0) : 0) ];
  try{
    if(window._fbDb && window._fbFns){
      var F = window._fbFns;
      F.setDoc(F.doc(window._fbDb, 'gameConfig', 'avatarPartDefaults'),
        { defaults: window._avatarPartDefaults, updatedAt: Date.now(),
          updatedBy: ((window._fbUser && window._fbUser.email) || '') },
        { merge: false })['catch'](function(e){ console.warn('[avatar] 預設寫入失敗', e); });
    }
  }catch(_e){}
  try{ window._avatarCacheTables(); }catch(_eC){}   /* ★ v4.79.0 管理員本機快取同步落地 */
  _avSfx('confirm');
  try{ _avRenderOpts(); }catch(_e2){}
};
/* 管理員:匯出目前全部預設 JSON(供日後寫進 avatar_db.js 永久保存·丙案) */
window._avatarExportPartDefaults = async function(){
  if(!(typeof window._isAdminUser === 'function' && window._isAdminUser())) return;
  var j = '';
  try{ j = JSON.stringify(window._avatarPartDefaults || {}); }catch(_e){ j = '{}'; }
  try{ console.log('[avatar] AVATAR_PART_DEFAULTS 匯出:\n' + j); }catch(_e2){}
  try{ (await window._lxpsPrompt(_avT('複製這段預設 JSON 交給開發者寫進程式永久保存:','複製這段給老師:'), j, { copy: true })); }catch(_e3){}
};
/* ── ★ v4.95.0(2026-07-25)造型部件「命名/移除」雲端通道(gameConfig/avatarPieceMeta·同 avatarLocks 模式·
 *   僅 GM 可寫·登入者可讀·走 gameConfig 既有 rules 免新增條款):
 *   { names:{'cat:id':'顯示名'}, removed:{'cat:id':true}, updatedAt, updatedBy }
 *   命名=覆蓋該款顯示名(雙版共用一名);移除(乙案:真的從清單移除)=該款自所有玩家選單消失,
 *   管理員仍在該分類最下方「已移除」區看得到並可「↩ 復原」(P 陣列資料/素材永留·誤刪是大忌·可逆) */
window._avatarPieceMeta = { names:{}, removed:{} };
window._avatarLoadPieceMeta = function(){
  if(!window._fbDb || !window._fbFns){ return Promise.resolve(null); }
  try{
    var F = window._fbFns;
    return F.getDoc(F.doc(window._fbDb, 'gameConfig', 'avatarPieceMeta')).then(function(snap){
      if(snap.exists()){
        var d = snap.data();
        window._avatarPieceMeta = { names: (d && d.names) ? d.names : {}, removed: (d && d.removed) ? d.removed : {} };
      }
      try{ window._avatarCacheTables(); }catch(_eC){}
      return window._avatarPieceMeta;
    }).catch(function(){ return null; });
  }catch(_e){ return Promise.resolve(null); }
};
function _avPieceKey(cat, id){ return cat + ':' + id; }
window._avatarPieceRemoved = function(cat, id){
  return !!(window._avatarPieceMeta && window._avatarPieceMeta.removed && window._avatarPieceMeta.removed[_avPieceKey(cat, id)] === true);
};
window._avatarPieceName = function(cat, id, fallback){
  try{
    var nm = window._avatarPieceMeta && window._avatarPieceMeta.names && window._avatarPieceMeta.names[_avPieceKey(cat, id)];
    if(nm && typeof nm === 'string' && nm.length){ return nm; }
  }catch(_e){}
  return fallback;
};
function _avWritePieceMeta(){
  try{
    if(window._fbDb && window._fbFns){
      var F = window._fbFns;
      F.setDoc(F.doc(window._fbDb, 'gameConfig', 'avatarPieceMeta'),
        { names: (window._avatarPieceMeta.names || {}), removed: (window._avatarPieceMeta.removed || {}),
          updatedAt: Date.now(), updatedBy: ((window._fbUser && window._fbUser.email) || '') },
        { merge: false })['catch'](function(e){ console.warn('[avatar] 部件命名/移除寫入失敗', e); });
    }
  }catch(_e){}
  try{ window._avatarCacheTables(); }catch(_eC){}
}
window._avatarGmRenamePiece = async function(cat, id){
  if(!(typeof window._isAdminUser === 'function' && window._isAdminUser())) return;
  if(!window._avatarPieceMeta) window._avatarPieceMeta = { names:{}, removed:{} };
  if(!window._avatarPieceMeta.names) window._avatarPieceMeta.names = {};
  var k = _avPieceKey(cat, id);
  var cur = window._avatarPieceMeta.names[k] || '';
  var nv = null;
  try{ nv = (await window._lxpsPrompt(_avT('輸入這款的新名稱(全體玩家都會看到;留空並按確定=還原內建名稱):','幫這個改名字(空白=用原本的):'), cur)); }catch(_e){ return; }
  if(nv === null) return;
  nv = ('' + nv).replace(/[<>]/g, '').slice(0, 20).replace(/^\s+|\s+$/g, '');
  if(nv){ window._avatarPieceMeta.names[k] = nv; }
  else { delete window._avatarPieceMeta.names[k]; }
  _avWritePieceMeta(); try{ _avSfx('confirm'); }catch(_eS){}
  try{ _avRenderOpts(); }catch(_e2){}
};
window._avatarGmRemovePiece = async function(cat, id){
  if(!(typeof window._isAdminUser === 'function' && window._isAdminUser())) return;
  var ok = false;
  try{ ok = (await window._lxpsConfirm(_avT('確定把這款從全體玩家的選單「移除」嗎?(之後可在該分類最下方「已移除」區復原)','確定移除這款嗎?可以再復原喔。'))); }catch(_e){ ok = true; }
  if(!ok) return;
  if(!window._avatarPieceMeta) window._avatarPieceMeta = { names:{}, removed:{} };
  if(!window._avatarPieceMeta.removed) window._avatarPieceMeta.removed = {};
  window._avatarPieceMeta.removed[_avPieceKey(cat, id)] = true;
  _avWritePieceMeta(); try{ _avSfx('confirm'); }catch(_eS){}
  try{ _avRenderOpts(); }catch(_e2){}
};
window._avatarGmRestorePiece = function(cat, id){
  if(!(typeof window._isAdminUser === 'function' && window._isAdminUser())) return;
  if(window._avatarPieceMeta && window._avatarPieceMeta.removed){ delete window._avatarPieceMeta.removed[_avPieceKey(cat, id)]; }
  _avWritePieceMeta(); try{ _avSfx('confirm'); }catch(_eS){}
  try{ _avRenderOpts(); }catch(_e2){}
};
/* ★ v4.69.0 部件有效位置/尺寸解析(單一真相·render 與 UI 皆走此):
 *   玩家「使用預設」(cfg.posDef[key]!==false·預設 true)→ 用管理員雲端預設 _avatarPartDefaults[key]
 *     (雲端未設 → fallback 玩家舊值或 [0,0,0]);
 *   玩家「自己調整」(cfg.posDef[key]===false)→ 用玩家 cfg.pos[key]。 */
/* ★ 部件預設「每個變體獨立」鍵(2026-07-21 修:不同髮型/套裝/飾品×體型各自獨立預設與微調·互不影響)
 *   槽位鍵 → 「槽#體型#變體id」;素體(baseH/baseB)只到體型;該槽未選變體只到體型;未知槽維持原鍵向下相容。
 *   單一真相:_avEffPos/設為預設/微調/使用預設 全走此鍵 → 換髮型/套裝/飾品各自記住自己的位置尺寸。 */
window._avPartVarKey = function(cfg, slot){
  try{
    if(!cfg || !slot) return slot;
    var body = (cfg.body != null ? cfg.body : 0);
    if(slot === 'baseH' || slot === 'baseB') return slot + '#' + body;
    var VARF = { ofh:'of', ofb:'of', hh:'hh', hat:'hat', gls:'gls', mouth:'mouth', macc:'macc', held:'held', mask:'mask' };   /* ★ v5.17.0 mask 納入變體鍵:動態配件每款面具獨立預設/微調(靜態舊值走 _avEffPos raw 鍵 fallback 相容) */
    var f = VARF[slot];
    if(!f) return slot;
    var v = cfg[f];
    if(v === undefined || v === null || v === '') return slot + '#' + body;
    return slot + '#' + body + '#' + v;
  }catch(_){ return slot; }
};
window._avEffPos = function(cfg, key){
  var _rawK = key;   /* ★ v5.17.0 raw 鍵 fallback:mask 新納入變體鍵後,玩家/管理員舊「mask」平鍵值仍讀得到(其餘槽同理=「無則玩家舊值」原始設計) */
  try{ if(window._avPartVarKey) key = window._avPartVarKey(cfg, key); }catch(_){}
  var _DFT = window._avatarPartDefaults || null;
  var def = (_DFT && (_DFT[key] || _DFT[_rawK])) || null;
  var useDef = !(cfg && cfg.posDef && cfg.posDef[key] === false);
  var _own = (cfg && cfg.pos && (cfg.pos[key] || cfg.pos[_rawK])) || null;
  if(useDef) return def || _own || [0, 0, 0];
  return _own || def || [0, 0, 0];
};

/* ════════════════════════════════════════
 * 5. 本機 + 雲端存取
 *    整包 avatarCard = { cfg, unlock, q(語錄idx), ver }
 *    雲端:players/{uid}.avatarCard(merge:true,照 representativeHero 模式)
 * ════════════════════════════════════════ */
function _avLsKey(){
  var uid = window._gUserId || 'guest';
  return 'lxps_avatarCard_' + uid;
}
window._avatarLocalCard = null;

window._avatarLoadLocal = function(){
  try{ window._avatarLocalCardUid = (window._gUserId || 'guest'); }catch(_eU){}   /* ★ v4.80.0 記錄本份 card 屬於哪個 uid */
  try{
    var raw = localStorage.getItem(_avLsKey());
    if(raw){ window._avatarLocalCard = JSON.parse(raw); }
  }catch(_e){ window._avatarLocalCard = null; }
  if(!window._avatarLocalCard || !window._avatarLocalCard.cfg){
    window._avatarLocalCard = { cfg: window._avatarDefaultCfg(), unlock: [], q: 0, ver: 1 };
  }
  /* ★ A2(2026-07-21) 主角覺醒持久化:從 avatarCard 載入覺醒旗標 → index.html _lxpsProtagAwakened()/
   *   _getHeroRarity 據此判主角 R(未覺醒)/SSR(已覺醒)。avatarCard 隨 cfg 上雲(merge:true)免改 rules。 */
  try{ window._protagAwakened = !!(window._avatarLocalCard && window._avatarLocalCard.protagAwakened); }catch(_e){}
  return window._avatarLocalCard;
};

window._avatarSaveLocal = function(){
  try{ localStorage.setItem(_avLsKey(), JSON.stringify(window._avatarLocalCard)); }catch(_e){}
};

/* 儲存造型 → 本機 + 雲端(單次寫入,無高頻;失敗僅提示不擋本機) */
window._avatarSaveToCloud = function(){
  /* ★ v4.79.0 甲案:未解鎖部件只能預覽不能儲存 → 存檔前一律還原(所有儲存路徑統一在此把關) */
  try{
    var _stripped = window._avatarStripLocked();
    window._avLastStripped = _stripped;
    if(_stripped && _stripped.length){
      try{ if(document.getElementById('_avatar-panel')){ _avRefreshPreview(); _avRenderOpts(); } }catch(_eR){}
    }
  }catch(_eS){ window._avLastStripped = []; }
  _avFestKeep();   /* ★ 節慶部件:活動中穿過就保留 */
  window._avatarSaveLocal();
  var uid = window._gUserId;
  if(!uid || !window._fbDb || !window._fbFns){ return Promise.resolve(false); }
  try{
    var F = window._fbFns;
    return F.setDoc(F.doc(window._fbDb, 'players', uid),
      { avatarCard: window._avatarLocalCard }, { merge: true })
      .then(function(){ return true; })
      .catch(function(e){ console.warn('[avatar] 雲端儲存失敗(本機已存)', e); return false; });
  }catch(e){ console.warn('[avatar] 雲端儲存例外(本機已存)', e); return Promise.resolve(false); }
};

/* ★ A2(2026-07-21) 主角覺醒旗標寫入 + 持久化(第六章 awaken_hero act 呼叫)
 *   設 window._protagAwakened 記憶體旗標 + avatarCard.protagAwakened 欄位 → 本機 + 雲端(隨 cfg 上雲免改 rules)。
 *   稀有度 R→SSR 立即生效(index.html _lxpsProtagAwakened/_getHeroRarity 讀 window._protagAwakened)。
 *   v 預設 true;傳 false 供未來重置回未覺醒使用。 */
window._lxpsSetProtagAwakened = function(v){
  var val = (v === false) ? false : true;
  try{ window._protagAwakened = val; }catch(_e){}
  try{
    if(!window._avatarLocalCard){ if(typeof window._avatarLoadLocal === 'function') window._avatarLoadLocal(); }
    if(window._avatarLocalCard){ window._avatarLocalCard.protagAwakened = val; }
  }catch(_e2){}
  try{ if(typeof window._avatarSaveToCloud === 'function') return window._avatarSaveToCloud(); }catch(_e3){}
  try{ if(typeof window._avatarSaveLocal === 'function') window._avatarSaveLocal(); }catch(_e4){}
  return Promise.resolve(false);
};

/* 從自己的 players 主檔拉雲端造型(跨裝置還原;面板開啟時呼叫一次) */
window._avatarPullFromCloud = function(){
  var uid = window._gUserId;
  if(!uid || !window._fbDb || !window._fbFns){ return Promise.resolve(null); }
  try{
    var F = window._fbFns;
    return F.getDoc(F.doc(window._fbDb, 'players', uid)).then(function(snap){
      if(snap.exists()){
        var d = snap.data();
        if(d && d.avatarCard && d.avatarCard.cfg){
          window._avatarLocalCard = d.avatarCard;
          window._avatarSaveLocal();
          /* ★ A2 主角覺醒持久化:雲端拉取後同步旗標(跨裝置還原覺醒狀態) */
          try{ window._protagAwakened = !!(d.avatarCard && d.avatarCard.protagAwakened); }catch(_e){}
          return d.avatarCard;
        }
      }
      return null;
    }).catch(function(){ return null; });
  }catch(_e){ return Promise.resolve(null); }
};

/* ════════════════════════════════════════
 * 6. 客製化面板 UI(全螢幕 overlay,仿好友面板模式)
 * ════════════════════════════════════════ */
/* ★ v4.57.0 — 老師指示:自訂角色簡化為三大類「換髮型/換臉/換身體」+ 名片語錄。
 *   服裝/配件/耳角翅尾/手持 頁籤停用(素材未達標);資料陣列與渲染邏輯保留未刪,
 *   舊八頁籤定義保留於下方註解,日後素材到位可直接復原。
 *   換臉頁只留 PNG 模式實際有作用的分類:眼睛(素材待補)/瞳色(染色可用)/
 *   眉毛顏色(染色可用)/嘴巴(素材待補);臉型/眉形/鼻子為純 SVG 款,PNG 模式
 *   下全是「繪製中」佔位框,先不顯示減少干擾。
 * 舊定義(v4.55.1):
 * var _AV_TABS = [
 *   { k:'bodyTab', p:'身體',   c:'身體',   cats:[['body','體型','體型'],['skin','膚色','皮膚顏色']] },
 *   { k:'faceTab', p:'臉部',   c:'臉臉',   cats:[['face','臉型','臉型'],['brow','眉毛','眉毛'],['browC','眉毛顏色','眉毛顏色'],['eye','眼睛','眼睛'],['eyeC','瞳孔顏色','眼睛顏色'],['nose','鼻子','鼻子'],['mouth','嘴巴','嘴巴']] },
 *   { k:'hairTab', p:'髮型',   c:'頭髮',   cats:[['hair','髮型','髮型'],['hairC','髮色','頭髮顏色']] },
 *   { k:'beastTab',p:'耳角翅尾', c:'變身',  cats:[['ear','耳朵','耳朵'],['horn','角','角角'],['wing','翅膀','翅膀'],['tail','尾巴','尾巴']] },
 *   { k:'wearTab', p:'服裝',   c:'衣服',   cats:[['top','上衣','上衣'],['btm','下褲(裙)','下褲(裙)'],['sock','襪子','襪襪'],['sh','鞋子','鞋鞋']] },
 *   { k:'accTab',  p:'配件',   c:'裝飾',   cats:[['hat','帽子','帽帽'],['gls','眼鏡','眼鏡'],['earring','耳環','耳環'],['mask','口罩','口罩'],['neck','項鍊','項鍊'],['wrist','手環','手環'],['cape','披風','披風']] },
 *   { k:'heldTab', p:'手持',   c:'拿的',   cats:[['held','手拿物品','拿什麼']] },
 *   { k:'cardTab', p:'名片',   c:'名片',   cats:[['q','名片語錄','名片的話']] }
 * ]; */
var _AV_TABS = [
  /* ★ v4.61.0 右側選單十項直式重排(老師 2026-07-18 指示·由上而下):
   *   一 換身體(體型獨立置頂)/二 隨機組合(act)/三 套裝(整套+整頭+整身)/四 膚色/
   *   五 表情+瞳色/六 髮型+髮色(髮型款式重新開放)/七 服裝+配色/八 手持(日後開放·wip)/
   *   九 背景/(名片語錄保留於此·非老師清單內·避免座右銘功能失聯·可隨時移除)/十 全部重置(act)
   *   act 項=按下直接執行動作不切頁;wip 項=顯示日後開放佔位 */
  /* ★ v4.64.0 老師定版「最終選單」十項(2026-07-20 需求8·由上而下):
   *   換身體/隨機變裝/整套裝扮+配色/髮型/膚色/髮色/頭戴/眼鏡/嘴巴/手持
   *   「+」相連者同一分頁;表情+眼睛、上衣/褲/鞋 頁籤移除(全顆頭+整身取代);
   *   背景/名片語錄暫移出選單(cfg.bg/q 照常渲染·資料保留可復原);
   *   全部重置改為標題列「重來」鈕(需求6 取消音效);adj=[[posKey,premium名,cute名],...] 位置微調(需求9) */
  { k:'bodyTab',   p:'換身體', c:'換身體', cats:[['body','體型(少年/少女/男童/女童)','體型']],
    adj:[['baseH','素體頭部位置','頭的位置'],['baseB','素體身體位置','身體的位置']] },
  { k:'randomAct', p:'隨機變裝', c:'隨機變裝', act:'random' },
  { k:'setTab',    p:'整套裝扮+配色', c:'套裝+顏色', cats:[['outfit','整套裝扮','整套裝扮'],['clothC','服裝配色','衣服顏色']],
    adj:[['ofh','套裝頭部位置','套裝頭位置'],['ofb','套裝身體位置','套裝身位置']] },
  { k:'jobTab',    p:'⚔️ 職業立繪', c:'⚔️ 職業造型', job:1 },   /* ★ v5.458.0 八職業帶動作立繪 + SR 職人立繪(擁有才可設),整張取代主角全身 */
  { k:'dsgTab',    p:'🎨 設計師作品', c:'🎨 設計師作品', dsg:1 },   /* ★ v5.364.0 同學在遊戲美術設計師畫、老師審核上架的角色皮膚(整張取代主角全身) */
  { k:'hairTab',   p:'髮型', c:'髮型', cats:[['hairhead','髮型(整頭更換)','換頭髮']],
    adj:[['hh','髮型頭部位置','頭髮位置']] },
  { k:'skinTab',   p:'膚色', c:'皮膚顏色', cats:[['skin','膚色','皮膚顏色']] },
  { k:'hairCTab',  p:'髮色', c:'頭髮顏色', cats:[['hairC','髮色','頭髮顏色']] },
  { k:'hatTab',    p:'頭戴', c:'戴頭上', cats:[['hat','頭戴(帽子)','帽帽'],['mask','動物面具','動物面具']],
    adj:[['hat','頭戴位置','帽帽位置'],['mask','面具位置','面具位置']] },   /* ★ v5.10.0 動物面具併入頭戴頁(老師 1乙) */
  { k:'glsTab',    p:'眼鏡', c:'眼鏡', cats:[['gls','眼鏡','眼鏡'],['glsClear','鏡片樣式','鏡片樣子']], adj:[['gls','眼鏡位置','眼鏡位置']] },
  { k:'mouthTab',  p:'嘴巴', c:'嘴巴', cats:[['mouth','嘴巴','嘴嘴'],['mouthacc','嘴部飾品','嘴巴戴的']],
    /* ★ v4.79.0 老師指示:移除「嘴巴位置」調整(沒有這項功能——P.mouth 只有 svg/_offImg,
     *   渲染抓的 .img 不存在,那排按鈕調的是畫不出來的圖層)。舊值保留:
     *   adj:[['mouth','嘴巴位置','嘴嘴位置'],['macc','嘴部飾品位置','嘴飾位置']] */
    adj:[['macc','嘴部飾品位置','嘴飾位置']] },
  { k:'heldTab',   p:'手持', c:'拿的', cats:[['held','手持物品','拿什麼']], adj:[['held','手持位置','拿的位置']] },
  /* ★★ v4.83.0 卡片背景(老師需求2/3)—— v4.61.0 曾移出選單的 bg 頁籤在此復活並擴充 */
  { k:'bgTab',     p:'卡片背景', c:'卡片背景',
    cats:[['bgType','背景樣式','背景樣式'],['bgC','漸層顏色','漸層顏色'],['bg','背景圖片','背景圖']] },
  /* ★ v4.78.0 老師 2026-07-22 需求2:手持之下新增「暱稱」項(act 不切頁·直接開既有 openNicknameModal 設定暱稱視窗) */
  { k:'nickAct',   p:'暱稱', c:'名字', act:'nick' }
];
/* ★ v4.61.0 舊十一項選單(v4.64.0 前·誤刪是大忌):
 * { k:'bodyTab',   p:'換身體', c:'換身體', cats:[['body','體型(少年/少女/男童/女童)','體型']] },
 * { k:'randomAct', p:'隨機組合', c:'隨機變裝', act:'random' },
 * { k:'setTab',    p:'套裝(頭+身體)', c:'套裝', cats:[['full','整套造型','整套裝扮'],['headfull','整頭造型','換頭頭'],['bodyfull','整身造型','換身體裝']] },
 * { k:'skinTab',   p:'膚色', c:'皮膚顏色', cats:[['skin','膚色','皮膚顏色']] },
 * { k:'faceTab',   p:'表情+瞳色', c:'表情+眼睛', cats:[['eye','眼睛','眼睛'],['eyeC','瞳孔顏色','眼睛顏色'],['mouth','嘴巴','嘴巴'],['gls','眼鏡','眼鏡'],['ear','耳朵','耳朵'],['browC','眉毛顏色','眉毛顏色']] },
 * { k:'hairTab',   p:'髮型+髮色', c:'頭髮', cats:[['hair','髮型','髮型'],['hairC','髮色','頭髮顏色']] },
 * { k:'wearTab',   p:'服裝+配色', c:'衣服', cats:[['top','上衣/套裝','衣服'],['btm','褲子','褲褲'],['sh','鞋子','鞋鞋'],['clothC','服裝配色','衣服顏色']] },
 * { k:'heldTab',   p:'手持(日後開放)', c:'拿的(日後開放)', wip:true },
 * { k:'bgTab',     p:'背景', c:'背景', cats:[['bg','背景','背景']] },
 * { k:'cardTab',   p:'名片語錄', c:'名片的話', cats:[['q','座右銘','名片的話']] },
 * { k:'resetAct',  p:'全部重置', c:'全部重來', act:'reset' } */
/* ★ v4.60.0 舊六頁籤(v4.61.0 前·誤刪是大忌):
 * styleTab 造型[full/headfull/bodyfull/clothC/bg] / hairTab 髮色[hairC] /
 * faceTab 換臉[eye/eyeC/mouth/gls/ear/browC] / bodyTab 換身體[body/skin/top/btm/sh] /
 * heldTab 手持[held] / cardTab 名片[q] */
/* ★ v4.58.1 舊頁籤(v4.60.0 前·髮型款式選單在此·誤刪是大忌):
 * { k:'hairTab', p:'換髮型', c:'換頭髮', cats:[['hair','髮型','髮型'],['hairC','髮色','頭髮顏色']] },
 * { k:'bodyTab', ... ['full','整套造型','整套裝扮'] 原在換身體分頁 ... } */
var _AV_CFG_KEY = { body:'body', skin:'skin', face:'face', brow:'brow', eye:'eye', eyeC:'eyeC',
  nose:'nose', mouth:'mouth', hair:'hair', hairC:'hairC', ear:'ear', horn:'horn', wing:'wing',
  tail:'tail', top:'top', btm:'btm', sh:'sh', hat:'hat', gls:'gls', neck:'neck', wrist:'wrist',
  cape:'cape', held:'held', q:'q',
  browC:'browC', earring:'earr', mask:'mask', sock:'sock',
  full:'full', headfull:'headf', bodyfull:'bodyf', bg:'bg', clothC:'clothC',   /* ★ v4.59.0 整套 / v4.60.0 整頭/整身/背景/服裝配色 */
  hairhead:'hh', outfit:'of', mouthacc:'macc', glsClear:'glsClear',
  bgType:'bgType', bgC:'bgC' };   /* ★ v4.83.0 卡片背景型別/漸層顏色 */   /* ★ v4.64.0 髮型整頭 / 套裝(頭+身) / 嘴部飾品 / 鏡片樣式 */
var _avCurTab = 0;

function _avEsc(t){
  return String(t).replace(/[<>&"']/g, function(c){
    return { '<':'&lt;', '>':'&gt;', '&':'&amp;', '"':'&quot;', "'":'&#39;' }[c];
  });
}

/* ★ v4.64.0 選單音效(老師需求6):
 *   select=點選任一模組選項(選擇模組.mp3)/ confirm=確認儲存(確認模組.mp3)/ cancel=重來(取消模組.mp3)
 *   音檔在 repo 根目錄·raw URL+?v= 破快取;都在點擊手勢內播放(iPad 授權安全);
 *   失敗靜默(不影響換裝流程) */
var _AV_SFX_BASE = 'https://raw.githubusercontent.com/clarebox123jp-art/LXPSGAME/main/';
var _AV_SFX_FILES = { select:'選擇模組.mp3', confirm:'確認模組.mp3', cancel:'取消模組.mp3' };
var _avSfxCache = {};
function _avSfx(kind){
  try{
    var f = _AV_SFX_FILES[kind]; if(!f) return;
    var a = _avSfxCache[kind];
    if(!a){
      a = new Audio(_AV_SFX_BASE + encodeURIComponent(f) + '?v=' + (window.AVATAR_DB_VERSION || ''));
      a.preload = 'auto';
      _avSfxCache[kind] = a;
    }
    try{ a.currentTime = 0; }catch(_e1){}
    var p = a.play();
    if(p && p['catch']) p['catch'](function(){});
  }catch(_e){}
}

window._avatarOpenPanel = function(){
  /* ★ v4.55.0 造型開關守門(雙保險;開關關閉時入口按鈕本身也會隱藏) */
  if(typeof window._avatarGateAllowed === 'function' && !window._avatarGateAllowed()){
    alert(_avT('主角造型功能測試中,即將開放,敬請期待!','主角打扮功能快開放了,再等等喔!'));
    return;
  }
  var old = document.getElementById('_avatar-panel');
  if(old) old.remove();
  window._avatarLoadLocal();

  var panel = document.createElement('div');
  panel.id = '_avatar-panel';
  panel.style.cssText = 'position:fixed;inset:0;z-index:19999;'
    + 'background:linear-gradient(160deg,#141028 0%,#1e1440 55%,#0e0a20 100%);'
    + 'display:flex;flex-direction:column;overflow:hidden;'
    + 'font-family:"M PLUS Rounded 1c","Nunito",sans-serif;';

  panel.innerHTML =
    '<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 20px;'
    + 'border-bottom:2px solid rgba(140,200,255,0.4);background:linear-gradient(to right,rgba(20,30,60,0.9),rgba(30,15,50,0.9));flex-wrap:wrap;gap:10px;">'
    + '<div>'
    + '<div style="font-size:clamp(22px,3vw,34px);font-weight:900;color:#8ad4ff;letter-spacing:2px;text-shadow:0 0 16px rgba(120,200,255,0.5);">'
    + _avT('👤 我的主角 — 造型工房','👤 我的主角 — 打扮小屋') + '</div>'
    + '<div style="font-size:clamp(12px,1.5vw,17px);font-weight:700;color:#bcd8ff;margin-top:4px;opacity:0.92;">'    /* ★ v4.69.0 需求一:紙娃娃說明 */
    + _avT('每個部位都像紙娃娃一樣，可以調整位置和尺寸哦！','每個部位都像紙娃娃，可以移動、變大變小哦！') + '</div>'
    + '</div>'
    + '<div style="display:flex;gap:8px;">'
    + '<button onclick="_avatarPreviewCard()" style="padding:9px 18px;font-size:15px;font-weight:800;background:rgba(255,180,80,0.22);border:2px solid rgba(255,200,100,0.75);color:#ffd97a;border-radius:10px;cursor:pointer;font-family:inherit;">📇 ' + _avT('名片預覽','看名片') + '</button>'
    /* ★ v4.64.0 需求6/8:全部重置改標題列「重來」鈕(按下即播取消音效→確認框);儲存鈕改「確認儲存」(播確認音效) */
    + '<button onclick="_avatarResetClick()" style="padding:9px 18px;font-size:15px;font-weight:800;background:rgba(200,60,60,0.2);border:2px solid rgba(230,100,100,0.65);color:#ff9a9a;border-radius:10px;cursor:pointer;font-family:inherit;">↩️ ' + _avT('重來','重來') + '</button>'
    + '<button id="_av-save-btn" onclick="_avatarSaveClick()" style="padding:9px 18px;font-size:15px;font-weight:800;background:rgba(80,200,120,0.25);border:2px solid rgba(100,230,150,0.8);color:#9effc0;border-radius:10px;cursor:pointer;font-family:inherit;">✅ ' + _avT('確認儲存','確認存好') + '</button>'
    + '<button onclick="window._avatarPanelClose()" style="padding:9px 18px;font-size:15px;font-weight:800;background:rgba(60,10,10,0.45);border:2px solid #e84040;color:#ff9a9a;border-radius:10px;cursor:pointer;font-family:inherit;">✕ ' + _avT('關閉','關掉') + '</button>'
    + '</div></div>'
    /* 主體:左預覽 + 右選單 */
    + '<div style="flex:1;display:flex;min-height:0;">'
    + '<div style="flex:0 0 46%;max-width:640px;display:flex;align-items:center;justify-content:center;padding:12px;background:radial-gradient(circle at 50% 42%,rgba(120,160,255,0.14),transparent 65%);">'
    /* ★ v4.61.0 需求2:預覽加 放大/縮小 鈕(放大=上半身特寫·看清瞳色·同名片/戰鬥卡構圖) */
    /* ★ v5.25.0 — iPad 直向溢出修正:舊 height:80vh 在直向 iPad(768×1024)= 819px,
     *   換算 7:10 寬 573px 遠超左欄 46%(約 353px),max-width:100% 只鎖寬、顯式 height 讓
     *   aspect-ratio 失效 → 人物變形/溢出。改 min(80vh,60vw):所有「橫向」iPad
     *   (1024/1180/1366 寬)取值仍= 80vh 行為零變更,只在直向自動縮到欄寬內。
     *   舊值保留備查(誤刪是大忌):height:80vh;max-height:80vh; */
    + '<div style="position:relative;height:min(80vh,60vw);max-height:min(80vh,60vw);aspect-ratio:7/10;width:auto;max-width:100%;">'
    + '<div id="_av-preview" style="width:100%;height:100%;"></div>'
    + '<button id="_av-zoom-btn" onclick="_avatarToggleZoom()" style="position:absolute;top:8px;right:8px;padding:8px 14px;font-size:14px;font-weight:800;background:rgba(30,40,80,0.7);border:2px solid rgba(140,200,255,0.6);color:#c9e4ff;border-radius:10px;cursor:pointer;font-family:inherit;">🔍 ' + _avT('放大','看特寫') + '</button>'
    + '</div></div>'
    /* ★ v4.61.0 需求1:右側選單改「由上而下」直式排列(選單欄+選項區左右並排) */
    + '<div style="flex:1;display:flex;flex-direction:row;min-width:0;border-left:1.5px solid rgba(140,200,255,0.25);">'
    + '<div id="_av-tabs" style="display:flex;flex-direction:column;gap:6px;padding:10px 8px;overflow-y:auto;flex:0 0 auto;width:clamp(150px,19vw,230px);border-right:1px solid rgba(140,200,255,0.18);"></div>'
    + '<div id="_av-opts" style="flex:1;overflow-y:auto;padding:6px 14px 20px;min-width:0;"></div>'
    + '</div></div>'
    + '<div style="padding:8px 20px;font-size:13px;color:#8899bb;border-top:1px solid rgba(140,200,255,0.2);background:rgba(0,0,10,0.4);">'
    + _avT('🔒 鎖定款式需達成成就、兌換或活動取得,敬請期待!','🔒 鎖住的款式,完成任務或兌換就拿得到囉!')
    + '</div>';

  /* ★ v4.62.0 需求2:自訂角色動態背景 — 全螢幕動態影片背景(自訂角色動態背景.mp4·
   *   作法同寵物小屋/鬥技場:z-index:-1 蓋面板漸層底圖·在正常流內容之下;
   *   muted autoplay+playsinline(iPad 穩定)·onloadeddata 淡入·onerror 靜默移除露出漸層底·
   *   brightness 壓暗確保右側選單文字可讀·隨面板關閉一併移除) */
  try{
    var _bgv = document.createElement('video');
    _bgv.autoplay = true; _bgv.loop = true; _bgv.muted = true; _bgv.playsInline = true;
    _bgv.setAttribute('playsinline',''); _bgv.setAttribute('muted','');
    _bgv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;'
      + 'z-index:-1;opacity:0;transition:opacity 0.5s;filter:brightness(0.55);pointer-events:none;';   /* ★ v4.64.0 轉場統一 0.5s(原 0.8s) */
    _bgv.src = 'https://raw.githubusercontent.com/clarebox123jp-art/LXPSGAME/main/'
      + encodeURIComponent('自訂角色動態背景.mp4') + '?v=' + (window.AVATAR_DB_VERSION || '');
    _bgv.onloadeddata = function(){ _bgv.style.opacity = '1'; try{ _bgv.play(); }catch(_e){} };
    _bgv.onerror = function(){ try{ _bgv.remove(); }catch(_e){} };
    /* ★ v4.64.0 — 老師 2026-07-20:背景動畫連續輪播加 0.5 秒淡出/淡入轉場(循環接點更自然):
     *   保留 loop=true 原生循環不中斷,僅在接點前 0.5 秒淡出(露出面板漸層底)、
     *   跳回開頭後 0.5 秒淡回;timeupdate 約每 250ms 觸發一次足以命中 0.5 秒窗;
     *   影片長度 <2 秒或讀不到 duration 時不套用(避免頻繁閃爍);整段 try-catch 防呆 */
    var _bgvFading = false;
    _bgv.ontimeupdate = function(){
      try{
        var _d = _bgv.duration;
        if(!_d || !isFinite(_d) || _d < 2) return;
        var _rem = _d - _bgv.currentTime;
        if(!_bgvFading && _rem <= 0.55){
          _bgvFading = true;
          _bgv.style.opacity = '0';
        } else if(_bgvFading && _bgv.currentTime < 1){
          _bgvFading = false;
          _bgv.style.opacity = '1';
        }
      }catch(_e){}
    };
    panel.insertBefore(_bgv, panel.firstChild);
  }catch(_e){}

  document.body.appendChild(panel);

  /* ★ v4.63.1 — 造型工房 BGM(老師 2026-07-20):進工房自動播 自訂角色名片.m4a,
   *   離開(_avatarPanelClose)淡出切回原場景 BGM。iPad 舊 Safari 首播保險:
   *   點擊授權內先以音量 0 同步 play 解鎖媒體元素,再交 bgmFadeTo 正常淡入流程。 */
  try{
    var _pb = document.getElementById('bgm-avatar-card');
    if(_pb && _pb.paused){
      var _pPrev = null;
      var _pAll = document.querySelectorAll('audio[id^="bgm-"]');
      for(var _ppi = 0; _ppi < _pAll.length; _ppi++){
        if(!_pAll[_ppi].paused && _pAll[_ppi].id !== 'bgm-avatar-card'){ _pPrev = _pAll[_ppi].id; break; }
      }
      window._avPanelPrevBgm = _pPrev;
      try{ _pb.volume = 0; var _pwp = _pb.play(); if(_pwp && _pwp['catch']) _pwp['catch'](function(){}); }catch(_eW2){}
      if(typeof bgmFadeTo === 'function'){ bgmFadeTo('bgm-avatar-card', 500); }
    }
  }catch(_eBgm){}
  _avRefreshPreview();
  _avRenderTabs();
  _avRenderOpts();

  /* 已登入 → 背景拉一次雲端(跨裝置還原;拉到才重繪) */
  window._avatarPullFromCloud().then(function(card){
    if(card && document.getElementById('_avatar-panel')){ _avRefreshPreview(); _avRenderOpts(); }
  });
  /* ★ v4.64.0 載入 GM 上鎖表(拉到才重繪選項區) */
  window._avatarLoadGmLocks().then(function(lk){
    if(lk && document.getElementById('_avatar-panel')){ _avRenderOpts(); }
  });
  /* ★ v4.69.0 載入管理員部件預設(位置/尺寸)·拉到才重繪(預覽+選項區皆吃預設) */
  window._avatarLoadPartDefaults().then(function(pd){
    if(pd && document.getElementById('_avatar-panel')){ try{ _avRefreshPreview(); }catch(_e){} _avRenderOpts(); }
  });
  /* ★ v4.95.0 載入部件命名/移除設定·拉到才重繪選項區 */
  window._avatarLoadPieceMeta().then(function(pm){
    if(pm && document.getElementById('_avatar-panel')){ _avRenderOpts(); }
  });
};

/* ★ v4.63.1 — 造型工房統一關閉:收面板 + 名片曲淡出切回原場景 BGM(關卡首頁= bgm-menu-01)。
 *   有記到原曲 → bgmFadeTo 淡回原曲;沒有原曲(進工房前是安靜的) → bgmStop 後交
 *   bgmEnsureSceneBgm 依目前可見場景補播正確 BGM(冒險選關頁可見= bgm-menu-01)。 */
window._avatarPanelClose = function(){
  var el = document.getElementById('_avatar-panel');
  if(el) el.remove();
  try{
    var _cb = document.getElementById('bgm-avatar-card');
    if(_cb && !_cb.paused){
      if(window._avPanelPrevBgm && typeof bgmFadeTo === 'function'){
        bgmFadeTo(window._avPanelPrevBgm, 500);
      } else {
        if(typeof bgmStop === 'function'){ try{ bgmStop(); }catch(_e1){} }
        if(typeof bgmEnsureSceneBgm === 'function'){ try{ bgmEnsureSceneBgm(); }catch(_e2){} }
      }
    }
  }catch(_e){}
  window._avPanelPrevBgm = null;
};

var _avZoom = false;   /* ★ v4.61.0 預覽 放大(上半身特寫)/縮小 狀態 */
function _avRefreshPreview(){
  var el = document.getElementById('_av-preview');
  if(el) el.innerHTML = window._avatarRenderSVG(window._avatarLocalCard.cfg, null, _avZoom);
}
window._avatarToggleZoom = function(){
  _avZoom = !_avZoom;
  var b = document.getElementById('_av-zoom-btn');
  if(b) b.textContent = _avZoom ? ('🔎 ' + _avT('縮小','看全身')) : ('🔍 ' + _avT('放大','看特寫'));
  _avRefreshPreview();
};

function _avRenderTabs(){
  var box = document.getElementById('_av-tabs'); if(!box) return;
  var h = '';
  for(var i=0;i<_AV_TABS.length;i++){
    var t = _AV_TABS[i], on = (i === _avCurTab);
    /* ★ v4.61.0 直式選單:act 項(隨機/重置)用醒目色·按下直接執行 */
    var sty;
    if(t.act === 'random'){
      sty = 'background:rgba(255,170,60,0.22);border:2px solid rgba(255,190,90,0.7);color:#ffd97a;';
    } else if(t.act === 'reset'){
      sty = 'background:rgba(200,60,60,0.2);border:2px solid rgba(230,100,100,0.65);color:#ff9a9a;';
    } else if(t.act === 'nick'){   /* ★ v4.78.0 暱稱項 */
      sty = 'background:rgba(120,200,255,0.2);border:2px solid rgba(140,215,255,0.7);color:#a8e4ff;';
    } else if(on){
      sty = 'background:rgba(120,180,255,0.3);border:2px solid #8ad4ff;color:#d4ecff;';
    } else {
      sty = 'background:rgba(60,70,110,0.25);border:2px solid rgba(120,140,190,0.4);color:#9aa8cc;';
    }
    var ico = (t.act === 'random') ? '🎲 ' : (t.act === 'reset') ? '↩️ ' : (t.act === 'nick') ? '✏️ ' : '';
    h += '<button onclick="_avatarSwitchTab('+i+')" style="padding:14px 12px;font-size:17.5px;font-weight:800;text-align:left;border-radius:10px;cursor:pointer;font-family:inherit;'
      + sty + '">' + ico + _avT(t.p, t.c) + '</button>';
  }
  box.innerHTML = h;
}
window._avatarSwitchTab = function(i){
  var t = _AV_TABS[i];
  if(t && t.act === 'random'){ window._avatarRandomize(); return; }   /* ★ v4.61.0 act 不切頁 */
  if(t && t.act === 'reset'){ window._avatarResetAll(); return; }
  /* ★ v4.78.0 暱稱:直接開既有設定暱稱視窗(index.html openNicknameModal·z29999 蓋在造型工房 z19999 之上·
   *   儲存走既有 _saveNickname 路徑=localStorage lxps_nickname_{uid} + 雲端,與名片暱稱同一份真相) */
  if(t && t.act === 'nick'){
    try{
      if(typeof window.openNicknameModal === 'function'){ window.openNicknameModal(); }
      else if(typeof window.bannerFX === 'function'){ window.bannerFX(null, _avT('暱稱設定尚未載入', '還不能改名字'), '#ff9a9a', 1600); }
    }catch(_e){ try{ console.warn('[avatar] 開啟暱稱視窗失敗', _e); }catch(__){} }
    return;
  }
  _avCurTab = i; _avRenderTabs(); _avRenderOpts();
};

/* ★ v4.61.0 需求1-二:隨機組合 — 在「當前體型」可用+已解鎖款式中亂數搭配;
 *   三種模式輪盤:整套 / 整頭+整身混搭 / 自由搭配(髮型+衣裝);顏色全隨機;體型/座右銘不動 */
function _avAvailIds(cat){
  var key = { gls:'glasses', sh:'shoe' }[cat] || cat;
  var list = P[key]; if(!list) return [0];
  var cfg = window._avatarLocalCard.cfg, out = [];
  for(var j=0;j<list.length;j++){
    var it = list[j];
    if(j !== 0 && cat !== 'bg'){
      /* ★ v4.64.0 套裝件用 head/body 欄位判定素材 */
      var _has = (cat === 'outfit')
        ? (_avImgFor(it.head, cfg.body) || _avImgFor(it.body, cfg.body))
        : (_avImgFor(it.img, cfg.body) || _avImgFor(it.fImg, cfg.body) || _avImgFor(it.bImg, cfg.body));
      if(!_has) continue;
    }
    if(!window._avatarIsUnlocked(cat, it.id)) continue;
    out.push(it.id);
  }
  return out.length ? out : [0];
}
function _avRndOf(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
/* ★ v4.61.0 舊隨機邏輯(v4.64.0 前·誤刪是大忌):
 * window._avatarRandomize = function(){
 *   var cfg = window._avatarLocalCard.cfg;
 *   var PAL = window.AVATAR_PALETTES;
 *   var mode = Math.floor(Math.random()*3);
 *   cfg.full = 0; cfg.headf = 0; cfg.bodyf = 0;
 *   if(mode === 0){
 *     var fl = _avAvailIds('full').filter(function(x){ return x !== 0; });
 *     if(fl.length){ cfg.full = _avRndOf(fl); }
 *     else mode = 1;
 *   }
 *   if(mode === 1){
 *     cfg.headf = _avRndOf(_avAvailIds('headfull'));
 *     cfg.bodyf = _avRndOf(_avAvailIds('bodyfull'));
 *   }
 *   if(mode === 2){
 *     cfg.hair = _avRndOf(_avAvailIds('hair'));
 *     cfg.top = _avRndOf(_avAvailIds('top'));
 *     cfg.btm = _avRndOf(_avAvailIds('btm'));
 *     cfg.sh = _avRndOf(_avAvailIds('sh'));
 *   }
 *   cfg.eye = _avRndOf(_avAvailIds('eye'));
 *   cfg.mouth = _avRndOf(_avAvailIds('mouth'));
 *   cfg.gls = (Math.random() < 0.25) ? _avRndOf(_avAvailIds('gls')) : 0;
 *   cfg.ear = (Math.random() < 0.25) ? _avRndOf(_avAvailIds('ear')) : 0;
 *   cfg.skin = Math.floor(Math.random()*PAL.skin.length);
 *   cfg.hairC = Math.floor(Math.random()*PAL.hair.length);
 *   cfg.eyeC = Math.floor(Math.random()*PAL.eye.length);
 *   cfg.browC = Math.floor(Math.random()*PAL.hair.length);
 *   cfg.clothC = Math.floor(Math.random()*PAL.cloth.length);
 *   cfg.bg = _avRndOf(_avAvailIds('bg'));
 *   _avRefreshPreview(); _avRenderOpts();
 * }; */
/* ★ v4.64.0 隨機變裝(新頭身系統):
 *   50% 整套模式=隨機套裝(頭+身一起·清髮型頭);50% 混搭模式=隨機髮型頭+機率配隨機套裝身;
 *   膚色/髮色/瞳色/服裝配色全隨機;體型/座右銘/背景/位置微調不動;舊 full/headf/bodyf 槽一律清 0 */
/* ★ v4.66.0 決策4:隨機變裝暫時關閉(部分套裝素材整理中,避免抽到未完成款)。
 *   日後素材補齊 → 改回 window._AV_RANDOM_OFF = false 一鍵重開,其餘邏輯完整保留。 */
window._AV_RANDOM_OFF = true;
window._avatarRandomize = function(){
  if(window._AV_RANDOM_OFF){
    try{ alert(_avT('🎲 隨機變裝整理中,暫時關閉,近期重新開放!','🎲 隨機變裝整理中,先關起來,很快就開放喔!')); }catch(_){}
    return;
  }
  var cfg = window._avatarLocalCard.cfg;
  var PAL = window.AVATAR_PALETTES;
  _avSfx('select');
  cfg.dsk = '';   /* ★ v5.364.0 隨機變裝 = 脫下設計師作品 */
  cfg.jpi = '';   /* ★ v5.458.0 隨機變裝 = 脫下職業立繪/SR職人立繪 */
  cfg.full = 0; cfg.headf = 0; cfg.bodyf = 0;
  var ofs = _avAvailIds('outfit').filter(function(x){ return x !== 0; });
  var hhs = _avAvailIds('hairhead').filter(function(x){ return x !== 0; });
  if(Math.random() < 0.5 && ofs.length){
    cfg.of = _avRndOf(ofs); cfg.ofHead = 1; cfg.hh = 0;
  } else {
    cfg.hh = hhs.length ? _avRndOf(hhs) : 0;
    cfg.ofHead = 0;
    cfg.of = (ofs.length && Math.random() < 0.7) ? _avRndOf(ofs) : 0;
  }
  cfg.mouth = 0;
  cfg.gls = (Math.random() < 0.25) ? _avRndOf(_avAvailIds('gls')) : 0;
  cfg.hat = (Math.random() < 0.3) ? _avRndOf(_avAvailIds('hat')) : 0;    /* ★ v4.64.0 頭飾 */
  cfg.macc = (Math.random() < 0.2) ? _avRndOf(_avAvailIds('mouthacc')) : 0;   /* ★ v4.64.0 嘴飾 */
  cfg.skin = (function(){
    var _pool = [];
    for(var _si = 0; _si < PAL.skin.length; _si++){ if(!window._avColorHidden('skin', _si)) _pool.push(_si); }
    return _pool.length ? _pool[Math.floor(Math.random()*_pool.length)] : 0;
  })();
  cfg.hairC = Math.floor(Math.random()*PAL.hair.length);
  cfg.eyeC = Math.floor(Math.random()*PAL.eye.length);
  cfg.clothC = Math.floor(Math.random()*PAL.cloth.length);
  _avRefreshPreview(); _avRenderOpts();
};

/* ★ v4.62.0 需求4:遊戲內建風格確認視窗(取代瀏覽器原生 confirm·樣式同造型工房/名片) */
function _avShowConfirm(title, msg, onOk){
  var old = document.getElementById('_av-confirm-modal');
  if(old) old.remove();
  var w = document.createElement('div');
  w.id = '_av-confirm-modal';
  w.style.cssText = 'position:fixed;inset:0;z-index:20005;display:flex;align-items:center;justify-content:center;'
    + 'background:rgba(0,0,10,0.72);font-family:"M PLUS Rounded 1c","Nunito",sans-serif;';
  w.innerHTML =
    '<div style="width:min(90vw,440px);background:linear-gradient(160deg,#20184a,#141028);'
    + 'border:2.5px solid rgba(140,200,255,0.65);border-radius:18px;padding:20px 24px;'
    + 'box-shadow:0 10px 40px rgba(0,0,0,0.7),0 0 30px rgba(120,180,255,0.25);">'
    + '<div style="font-size:19px;font-weight:900;color:#ffd97a;letter-spacing:1px;margin-bottom:10px;">' + _avEsc(title) + '</div>'
    + '<div style="font-size:15.5px;color:#d4ecff;line-height:1.65;">' + _avEsc(msg) + '</div>'
    + '<div style="display:flex;gap:10px;margin-top:18px;justify-content:flex-end;">'
    + '<button id="_av-cf-no" style="padding:10px 20px;font-size:15px;font-weight:800;background:rgba(60,70,110,0.35);'
    + 'border:2px solid rgba(140,160,210,0.6);color:#c9d4ee;border-radius:10px;cursor:pointer;font-family:inherit;">✖ ' + _avT('取消','不要') + '</button>'
    + '<button id="_av-cf-yes" style="padding:10px 20px;font-size:15px;font-weight:800;background:rgba(200,60,60,0.28);'
    + 'border:2px solid rgba(230,100,100,0.75);color:#ff9a9a;border-radius:10px;cursor:pointer;font-family:inherit;">✅ ' + _avT('確定','好') + '</button>'
    + '</div></div>';
  document.body.appendChild(w);
  w.onclick = function(e){ if(e.target === w) w.remove(); };
  var _no = document.getElementById('_av-cf-no');
  if(_no) _no.onclick = function(){ w.remove(); };
  var _yes = document.getElementById('_av-cf-yes');
  if(_yes) _yes.onclick = function(){ w.remove(); try{ if(typeof onOk === 'function') onOk(); }catch(_e){} };
}

/* ★ v4.61.0 需求1-十:全部重置 — 造型全部回預設;體型與座右銘保留(孩子的體型認同不動)
 * ★ v4.62.0 需求4:確認視窗由瀏覽器 confirm 改遊戲內建風格視窗 _avShowConfirm(舊寫法保留註解):
 *   if(!confirm(_avT('確定要把造型全部重置回預設嗎?(體型與座右銘會保留)','要把打扮全部變回原本的樣子嗎?(體型和名片的話會留著)'))) return; */
window._avatarResetAll = function(){
  _avShowConfirm(
    '↩️ ' + _avT('全部重置','全部重來'),
    _avT('確定要把造型全部重置回預設嗎?(體型與座右銘會保留)','要把打扮全部變回原本的樣子嗎?(體型和名片的話會留著)'),
    function(){
      var keepBody = window._avatarLocalCard.cfg.body | 0;
      var keepQ = window._avatarLocalCard.q;
      window._avatarLocalCard.cfg = window._avatarDefaultCfg();
      window._avatarLocalCard.cfg.body = keepBody;
      if(typeof keepQ === 'number') window._avatarLocalCard.q = keepQ;
      _avRefreshPreview(); _avRenderOpts();
    });
};

/* ★ v4.64.0 需求6:標題列「重來」鈕 — 按下即播「取消音效」,再開全部重置確認框 */
window._avatarResetClick = function(){
  _avSfx('cancel');
  window._avatarResetAll();
};

/* ★ v4.64.0 需求9:部件 XY 位置微調 — 每按 ±1px(預覽畫布座標)·上下限 ±100·存 cfg.pos[key]=[dx,dy]
 *   key:baseH 素體頭 / baseB 素體身 / hh 髮型頭 / ofh 套裝頭 / ofb 套裝身 /
 *       hat 頭戴 / gls 眼鏡 / mouth 嘴巴 / held 手持 */
window._avatarNudge = function(key, dx, dy){
  var cfg = window._avatarLocalCard.cfg;
  if(!cfg.pos) cfg.pos = {};
  if(!cfg.posDef) cfg.posDef = {};
  var _vk = (window._avPartVarKey ? window._avPartVarKey(cfg, key) : key);
  cfg.posDef[_vk] = false;   /* ★ v4.69.0 玩家動了→改用自訂(不再吃管理員預設) */
  var p = cfg.pos[_vk] || (window._avEffPos(cfg, key) || [0, 0, 0]).slice();   /* 從有效值起調(順接管理員預設) */
  var nx = (p[0]|0) + (dx|0), ny = (p[1]|0) + (dy|0);
  if(nx > 100) nx = 100; if(nx < -100) nx = -100;
  if(ny > 100) ny = 100; if(ny < -100) ny = -100;
  cfg.pos[_vk] = [nx, ny, (p.length > 2 ? (p[2]|0) : 0)];   /* ★ v4.64.0 第四輪:保留第三欄尺寸% */
  var ex = document.getElementById('_av-pos-' + key + '-x');
  var ey = document.getElementById('_av-pos-' + key + '-y');
  if(ex) ex.textContent = nx;
  if(ey) ey.textContent = ny;
  _avRefreshPreview();
};
/* ★ v4.64.0(第四輪)尺寸微調(每按 ±1%·上限 ±50%·存 cfg.pos[key][2])·★ v4.69.0 全部件可調(2乙) */
window._avatarNudgeSize = function(key, d){
  var cfg = window._avatarLocalCard.cfg;
  if(!cfg.pos) cfg.pos = {};
  if(!cfg.posDef) cfg.posDef = {};
  var _vk = (window._avPartVarKey ? window._avPartVarKey(cfg, key) : key);
  cfg.posDef[_vk] = false;   /* ★ v4.69.0 玩家動了→改用自訂 */
  var p = cfg.pos[_vk] || (window._avEffPos(cfg, key) || [0, 0, 0]).slice();
  var ns = (p.length > 2 ? (p[2]|0) : 0) + (d|0);
  if(ns > 50) ns = 50; if(ns < -50) ns = -50;
  cfg.pos[_vk] = [(p[0]|0), (p[1]|0), ns];
  var es = document.getElementById('_av-pos-' + key + '-s');
  if(es) es.textContent = (ns > 0 ? '+' : '') + ns;
  _avRefreshPreview();
};
/* ★ v4.69.0 回預設:把玩家自訂值重設為「管理員預設」(無雲端預設→[0,0,0]) */
window._avatarNudgeReset = function(key){
  var cfg = window._avatarLocalCard.cfg;
  if(!cfg.pos) cfg.pos = {};
  var _vk = (window._avPartVarKey ? window._avPartVarKey(cfg, key) : key);
  var d = (window._avatarPartDefaults && window._avatarPartDefaults[_vk]) || [0, 0, 0];
  cfg.pos[_vk] = [ (d[0]|0), (d[1]|0), (d.length > 2 ? (d[2]|0) : 0) ];
  var ex = document.getElementById('_av-pos-' + key + '-x');
  var ey = document.getElementById('_av-pos-' + key + '-y');
  var es = document.getElementById('_av-pos-' + key + '-s');
  if(ex) ex.textContent = (d[0]|0);
  if(ey) ey.textContent = (d[1]|0);
  if(es) es.textContent = ((d.length > 2 ? (d[2]|0) : 0) > 0 ? '+' : '') + (d.length > 2 ? (d[2]|0) : 0);
  _avSfx('cancel');
  _avRefreshPreview();
};
/* ★ v4.69.0 決定3乙:勾/取消「使用預設」— 勾=用管理員預設(鎖微調)·取消=自己調(從預設值起) */
window._avatarTogglePosDef = function(key){
  var cfg = window._avatarLocalCard.cfg;
  try{ if(window._avPartVarKey) key = window._avPartVarKey(cfg, key); }catch(_){}
  if(!cfg.posDef) cfg.posDef = {};
  var useDefNow = !(cfg.posDef[key] === false);
  if(useDefNow){
    cfg.posDef[key] = false;   /* 切成自己調:cfg.pos 從管理員預設值起(方便微調) */
    if(!cfg.pos) cfg.pos = {};
    if(!cfg.pos[key]){
      var d = (window._avatarPartDefaults && window._avatarPartDefaults[key]) || [0, 0, 0];
      cfg.pos[key] = [ (d[0]|0), (d[1]|0), (d.length > 2 ? (d[2]|0) : 0) ];
    }
  } else {
    cfg.posDef[key] = true;    /* 切回用預設 */
  }
  _avSfx('select');
  _avRefreshPreview();
  try{ _avRenderOpts(); }catch(_e){}
};

/* ════════════════════════════════════════
 * ★ v5.364.0(2026-11-08・老師「冒險模式的主角造型工坊可以套用玩家在設計師工作室通過老師審核的圖片。也可以購買其他玩家的圖片。
 *   商品價格由GM來定,價格也可以隨時修正調整。每件同名設計商品限購一次」;追問後:知識幣、給設計者分紅、整張取代主角全身)
 *   🎨 設計師作品頁:列出 designShopItems(kind=skin)→ 自己畫的免費穿、別人的用知識幣買(game_cloud.js window._dsgShop.buy)
 *   → 穿上 = cfg.dsk = 商品 id(按「確認儲存」才存);圖 = 商品文件 img(透明全身圖 data URL),快取在記憶體 + localStorage lxps_dsk_<id>。
 *   _avatarRenderSVG 看到 cfg.dsk 且圖已抓到 ⇒ 背景 + 這張圖(整張取代人物圖層)。
 * ════════════════════════════════════════ */
var _avDskMem = {}, _avDskBusy = {}, _avDsgState = null;
window._avatarDskSrc = function(id){
  if(!id) return null;
  if(_avDskMem[id]) return _avDskMem[id];
  try{ var v = localStorage.getItem('lxps_dsk_' + id); if(v && v.indexOf('data:image') === 0){ _avDskMem[id] = v; return v; } }catch(_e){}
  _avDskFetch(id);
  return null;
};
function _avDskPut(id, img){
  if(!id || !img || String(img).indexOf('data:image') !== 0) return false;
  _avDskMem[id] = img;
  try{ localStorage.setItem('lxps_dsk_' + id, img); }catch(_e){}
  return true;
}
function _avDskFetch(id){
  if(_avDskBusy[id] || !window._fbDb || !window._fbFns) return;
  _avDskBusy[id] = 1;
  try{
    var F = window._fbFns;
    F.getDoc(F.doc(window._fbDb, 'designShopItems', id)).then(function(snap){
      var o = snap.exists() ? (snap.data() || {}) : {};
      if(_avDskPut(id, o.img)) _avDskRefreshAll();
    })['catch'](function(){}).then(function(){ setTimeout(function(){ _avDskBusy[id] = 0; }, 30000); });
  }catch(_e){ _avDskBusy[id] = 0; }
}
function _avDskRefreshAll(){
  try{ if(document.getElementById('_avatar-panel')){ _avRefreshPreview(); } }catch(_e1){}
  try{ if(typeof window._avatarCardRerender === 'function') window._avatarCardRerender(); }catch(_e2){}
  try{ window._lxpsProtagPortraitSig = ''; if(typeof window._lxpsProtagPortraitRefresh === 'function') window._lxpsProtagPortraitRefresh(); }catch(_e3){}
}
window._avDskWear = function(id){
  var cfg = window._avatarLocalCard && window._avatarLocalCard.cfg; if(!cfg) return;
  if(id){
    var st = _avDsgState, it = null, i;
    if(st && st.items){ for(i = 0; i < st.items.length; i++){ if(st.items[i]._id === id) it = st.items[i]; } }
    if(!st || !st.owned || !st.owned[id]){ try{ alert(_avT('要先擁有這件作品才能穿喔!', '要先擁有這件才能穿喔!')); }catch(_){} return; }
    if(it) _avDskPut(id, it.img);
    if(!window._avatarDskSrc(id)){ try{ alert(_avT('這件作品的圖還沒準備好(請老師在設計師老師台「🛒 上架商品」補全身圖)', '這件的圖還沒準備好,請老師幫忙喔!')); }catch(_){} return; }
  }
  cfg.dsk = id || '';
  if(id) cfg.jpi = '';   /* ★ v5.458.0 穿設計師作品 = 脫下職業立繪 */
  _avSfx(id ? 'select' : 'cancel');
  try{ _avRefreshPreview(); }catch(_e){}
  try{ _avRenderOpts(); }catch(_e2){}
};
window._avDskBuy = function(id){
  var st = _avDsgState, it = null, i;
  if(!st || !window._dsgShop) return;
  for(i = 0; i < st.items.length; i++){ if(st.items[i]._id === id) it = st.items[i]; }
  if(!it) return;
  var price = (it.price && it.price.coin) | 0;
  var ask = _avT('確定用 💰 ' + price + ' 知識幣買下「' + it.title + '」(設計師 ' + (it.pen || '') + ')嗎?\n每件作品只能買一次,買了就可以一直穿。',
                 '要花 💰 ' + price + ' 知識幣買「' + it.title + '」嗎?\n每件只能買一次,買了就能一直穿喔!');
  var go = function(){
    st.busy = id; _avRenderOpts();
    window._dsgShop.buy(it, st.items, st.owned).then(function(r){
      st.busy = '';
      if(r && r.ok){ st.owned[id] = 'buy'; _avSfx('confirm'); _avDskPut(id, it.img); window._avDskWear(id);
        try{ alert(_avT('✅ 買好了!已經幫你穿上「' + it.title + '」,記得按「確認儲存」。', '✅ 買到了!已經幫你穿上,記得按「確認存好」喔!')); }catch(_){} }
      else { if(r && r.owned) st.owned[id] = 'buy'; try{ alert('⚠ ' + ((r && r.why) || '購買失敗')); }catch(_){} }
      _avRenderOpts();
    }, function(){ st.busy = ''; _avRenderOpts(); });
  };
  if(typeof window._customConfirm === 'function'){ window._customConfirm(ask, go); }
  else if(typeof _customConfirm === 'function'){ _customConfirm(ask, go); }
  else if(confirm(ask)) go();
};
function _avDsgOpts(box){
  var cfg = window._avatarLocalCard.cfg;
  if(!window._gUserId || !window._dsgShop){
    box.innerHTML = '<div style="padding:18px 16px;background:rgba(60,70,110,0.2);border:1.5px dashed rgba(150,170,220,0.5);border-radius:12px;color:#bcd0ff;font-size:16.5px;line-height:1.7;">🔑 '
      + _avT('登入帳號後,就能看到同學設計、老師審核通過的角色造型。', '登入以後就能看到同學畫的造型喔!') + '</div>';
    return;
  }
  var st = _avDsgState;
  if(!st || st.uid !== window._gUserId || (Date.now() - st.at > 120000 && !st.loading)){
    st = _avDsgState = { uid: window._gUserId, at: Date.now(), loading: true, items: [], owned: {}, busy: '' };
    box.innerHTML = '<div style="padding:18px;color:#bcd0ff;font-size:16.5px;">⏳ ' + _avT('讀取設計師作品中…', '正在找同學畫的造型…') + '</div>';
    window._dsgShop.listSkins().then(function(items){
      st.items = items || [];
      return window._dsgShop.myOwned(st.items).then(function(o){ st.owned = o || {}; });
    }).then(function(){ st.loading = false; if(_AV_TABS[_avCurTab] && _AV_TABS[_avCurTab].dsg) _avRenderOpts(); },
      function(e){ st.loading = false; st.err = (e && e.code) || 'err'; if(_AV_TABS[_avCurTab] && _AV_TABS[_avCurTab].dsg) _avRenderOpts(); });
    return;
  }
  if(st.loading){ box.innerHTML = '<div style="padding:18px;color:#bcd0ff;font-size:16.5px;">⏳ ' + _avT('讀取中…', '找找看…') + '</div>'; return; }
  var coins = (typeof window._knowledgeCoins === 'number') ? window._knowledgeCoins : 0, i, it, own, price, img, h = '';
  h += '<div style="padding:12px 14px;margin:2px 2px 12px;background:rgba(255,140,210,0.12);border:1.5px solid rgba(255,170,220,0.5);border-radius:12px;color:#ffe0f4;font-size:15px;line-height:1.7;">🎨 '
    + _avT('同學在「✏️ 遊戲美術設計師」親手畫、老師審核通過的角色造型。自己畫的免費穿;別人的作品用知識幣買(每件只能買一次),原設計者會拿到分紅。穿上後整個主角會換成這張圖,隨時可以換回原本造型。',
           '這些是同學自己畫、老師說 OK 的造型!自己畫的免費穿,同學的要用知識幣買(每件買一次),畫的同學也會拿到獎勵喔。穿上以後主角就變成這張圖,隨時可以換回來。')
    + '<div style="margin-top:6px;font-weight:800;color:#ffd97a;">💰 ' + _avT('你的知識幣:', '你有知識幣:') + coins + '</div></div>';
  if(cfg.dsk){
    h += '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 2px 12px;color:#ffd6f0;font-size:15.5px;">👕 ' + _avT('目前穿著設計師作品', '現在穿著同學設計的造型')
      + '<button onclick="window._avDskWear(\'\')" style="padding:7px 14px;font-size:15px;font-weight:800;border-radius:10px;border:2px solid rgba(255,190,230,0.8);background:rgba(255,140,210,0.22);color:#ffe0f4;cursor:pointer;font-family:inherit;">↩ ' + _avT('換回原本造型', '換回原本的樣子') + '</button></div>';
  }
  if(st.err) h += '<div style="color:#ffb0b0;font-size:15px;margin:0 2px 10px;">⚠ ' + _avT('讀取失敗,請稍後再開一次。', '讀不到,等一下再試試看。') + '</div>';
  if(st.owned && st.owned.__err) h += '<div style="color:#ffb0b0;font-size:14px;margin:0 2px 10px;">⚠ ' + _avT('購買紀錄讀不到(請老師確認設計師商店的規則已發布),暫時只能穿自己的作品。', '現在還不能買,請老師幫忙設定喔!') + '</div>';
  var list = [];
  for(i = 0; i < st.items.length; i++){ it = st.items[i]; if(it.on !== false || (st.owned && st.owned[it._id])) list.push(it); }
  if(!list.length){
    h += '<div style="padding:18px 16px;background:rgba(60,70,110,0.2);border:1.5px dashed rgba(150,170,220,0.5);border-radius:12px;color:#9aa8cc;font-size:16px;">🖌 '
      + _avT('還沒有上架的作品。到藝術村的「✏️ 遊戲美術設計師」畫一張角色皮膚,老師審核通過就會出現在這裡!', '還沒有作品喔!去藝術村的「✏️ 設計師」畫一張,老師說 OK 就會出現在這裡!') + '</div>';
    box.innerHTML = h; return;
  }
  h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;">';
  for(i = 0; i < list.length; i++){
    it = list[i]; own = st.owned && st.owned[it._id]; price = (it.price && it.price.coin) | 0; img = it.img || '';
    var on = (cfg.dsk === it._id), btn;
    if(own){
      btn = on ? '<div style="padding:7px;text-align:center;font-weight:900;color:#9effc0;">✅ ' + _avT('穿著中', '穿著中') + '</div>'
        : '<button onclick="window._avDskWear(\'' + it._id + '\')" style="width:100%;padding:8px;font-size:15px;font-weight:800;border-radius:9px;border:2px solid rgba(100,230,150,0.8);background:rgba(80,200,120,0.22);color:#c8ffd9;cursor:pointer;font-family:inherit;">👕 ' + _avT('穿上', '穿上') + '</button>';
    } else if(st.busy === it._id){
      btn = '<div style="padding:7px;text-align:center;color:#ffd97a;">⏳ ' + _avT('購買中…', '買買中…') + '</div>';
    } else {
      var poor = coins < price;
      btn = '<button onclick="window._avDskBuy(\'' + it._id + '\')"' + (poor ? ' disabled' : '') + ' style="width:100%;padding:8px;font-size:15px;font-weight:800;border-radius:9px;border:2px solid rgba(255,200,100,0.8);background:rgba(255,180,80,' + (poor ? '0.08' : '0.24') + ');color:' + (poor ? '#9a8a6a' : '#ffe2a8') + ';cursor:' + (poor ? 'default' : 'pointer') + ';font-family:inherit;">💰 ' + price + (poor ? ' ' + _avT('(不夠)', '(不夠)') : ' ' + _avT('購買', '買')) + '</button>';
    }
    h += '<div style="background:rgba(30,25,60,0.55);border:2px solid ' + (on ? '#9effc0' : 'rgba(150,140,220,0.45)') + ';border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:6px;">'
      + '<div style="aspect-ratio:7/10;background:rgba(255,255,255,0.92);border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden;">'
      + (img ? '<img src="' + img + '" alt="" style="max-width:100%;max-height:100%;">' : '<span style="color:#998;font-size:13px;">' + _avT('圖片準備中', '圖還在準備') + '</span>') + '</div>'
      + '<div style="font-weight:900;color:#fff;font-size:15.5px;line-height:1.3;">' + _avEscH(it.title || '') + '</div>'
      + '<div style="color:#bcb6e6;font-size:13px;">✏️ ' + _avEscH(it.pen || '') + (own === 'mine' ? ' ・ <b style="color:#9effc0;">' + _avT('我的作品', '我畫的') + '</b>' : (own ? ' ・ ' + _avT('已擁有', '已擁有') : '')) + (it.on === false ? ' ・ ' + _avT('已下架', '已下架') : '') + '</div>'
      + btn + '</div>';
  }
  h += '</div>';
  box.innerHTML = h;
}
/* ════════════════════════════════════════
 * ★ v5.458.0(2026-11-26・老師(陳祈宏)「故事冒險模式的主角造型工坊優化:新增八種不同髮型、體型、性別(四男四女)、武器的帶動作立繪圖片,
 *   每張有不同動作可以選,去除背景,美術風格同其他ssr英雄…SR職人系列英雄也新增成可以直接設成主角圖片的功能」;
 *   問答裁定:每人 4 個動作(共 32 張)、每職業一套專屬新服裝、SR 職人要擁有該英雄才能設定)
 *   ⚔️ 職業立繪頁:cfg.jpi = 'job_<職業id>_<動作1~4>' 或 'sr_<id>';圖 = avatar_parts/<jpi>.webp(504×720 透明,GPT 生成去背)。
 *   全體玩家免費;SR 職人每次渲染都再檢查一次擁有(沒擁有就畫原本造型,不會因換帳號/共用平板外流)。設計師作品(cfg.dsk)優先。
 * ════════════════════════════════════════ */
var AV_JOBS = [
  { id:'sword',  n:'大劍戰士',     c:'大劍戰士',   sx:'♂', w:'大劍' },
  { id:'knight', n:'大盾重裝騎士', c:'大盾騎士',   sx:'♀', w:'大盾' },
  { id:'archer', n:'弓箭手',       c:'弓箭手',     sx:'♀', w:'長弓' },
  { id:'mage',   n:'魔書法師',     c:'魔法師',     sx:'♂', w:'魔導書' },
  { id:'priest', n:'聖杖祭司',     c:'祭司',       sx:'♀', w:'長杖' },
  { id:'rogue',  n:'匕首刺客',     c:'刺客',       sx:'♂', w:'雙匕首' },
  { id:'summon', n:'寵物召喚師',   c:'召喚師',     sx:'♂', w:'召喚哨+小龍' },
  { id:'potion', n:'藥劑師',       c:'藥劑師',     sx:'♀', w:'燒瓶藥水' }
];
var AV_JOB_POSES = [['亮相','亮相'], ['攻擊','攻擊'], ['施展技能','放技能'], ['勝利','勝利']];
var AV_SR_PROTAG = [
  { id:'magicgirl', n:'魔法少女', sx:'♀' }, { id:'idol', n:'偶像歌手', sx:'♀' }, { id:'pastry', n:'點心師傅', sx:'♂' }, { id:'manga', n:'漫畫家', sx:'♀' },
  { id:'beauty', n:'美容師', sx:'♀' }, { id:'chef', n:'主廚', sx:'♂' }, { id:'astro', n:'太空人', sx:'♂' }
];
var _avJobPose = {};   /* 職業卡目前顯示的動作(只是預覽,不存檔) */
var _avJobAlt = {};    /* ★ v5.461.0 職業卡目前顯示的性別版本:0=原版、1=異性版(只是預覽,不存檔) */
function _avSrOwned(name){
  try{ return (typeof advGetUnlockedHeroes === 'function') && advGetUnlockedHeroes().indexOf(name) >= 0; }catch(_e){ return false; }
}
function _avJobUrl(key){ return AVATAR_IMG_BASE + key + '.webp?v=' + (key === 'job_mage_1' ? 'v5.461.0' : 'v5.458.0'); }   /* ★ v5.461.0 job_mage_1 重畫(同檔名覆蓋)⇒ 單張換版號破快取;其餘不動 */
/* ★ v5.459.0 職業/SR 立繪臉部對齊:每張圖「眼睛線 y」實測值(504×720 圖座標)。
 *   標準人物眼睛線 = AVATAR_HEAD_GEO[0].eyeY(74);依各圖眼睛高度算出平移+放大,
 *   讓所有立繪的臉都落在其它角色頭部的位置;名片/放大特寫共用同一個人物框,所以一起對齊。
 *   放大倍率上限 AV_JOB_SMAX;腳底最多放到名片底線內(AV_JOB_FEET)。 */
var AV_JOB_EYE = {
  job_sword_1:62, job_sword_2:228, job_sword_3:190, job_sword_4:78,
  job_knight_1:106, job_knight_2:215, job_knight_3:230, job_knight_4:118,
  job_archer_1:93, job_archer_2:195, job_archer_3:232, job_archer_4:125,
  job_mage_1:105, job_mage_2:110, job_mage_3:213, job_mage_4:110,
  job_priest_1:113, job_priest_2:116, job_priest_3:230, job_priest_4:162,
  job_rogue_1:85, job_rogue_2:218, job_rogue_3:126, job_rogue_4:95,
  job_summon_1:118, job_summon_2:158, job_summon_3:270, job_summon_4:152,
  job_potion_1:135, job_potion_2:197, job_potion_3:135, job_potion_4:140,
  sr_astro:100, sr_beauty:100, sr_chef:98, sr_idol:98, sr_magicgirl:138, sr_manga:170, sr_pastry:113,
  /* ★ v5.459.0 異性版(sr_<id>_alt):原圖是英雄的另一個性別版本,去背後同規格 */
  sr_magicgirl_alt:69, sr_idol_alt:83, sr_pastry_alt:148, sr_manga_alt:92, sr_beauty_alt:92, sr_chef_alt:133, sr_astro_alt:165,
  /* ★ v5.461.0 八職業異性版 job_<id>_alt_<1~4>(目測眼睛線,±8px;單張偏了只改這裡)。job_mage_1 已重畫(原本多一隻手),眼睛線不變 */
  job_sword_alt_1:118, job_sword_alt_2:148, job_sword_alt_3:158, job_sword_alt_4:118,
  job_knight_alt_1:103, job_knight_alt_2:175, job_knight_alt_3:172, job_knight_alt_4:105,
  job_archer_alt_1:75, job_archer_alt_2:148, job_archer_alt_3:140, job_archer_alt_4:105,
  job_mage_alt_1:150, job_mage_alt_2:155, job_mage_alt_3:152, job_mage_alt_4:156,
  job_priest_alt_1:102, job_priest_alt_2:152, job_priest_alt_3:150, job_priest_alt_4:148,
  job_rogue_alt_1:105, job_rogue_alt_2:148, job_rogue_alt_3:143, job_rogue_alt_4:118,
  job_summon_alt_1:160, job_summon_alt_2:160, job_summon_alt_3:160, job_summon_alt_4:150,
  job_potion_alt_1:100, job_potion_alt_2:150, job_potion_alt_3:95, job_potion_alt_4:90
};
var AV_JOB_PZ = 0.72, AV_JOB_PEYE = 112, AV_JOB_SMAX = 1.2, AV_JOB_FEET = 790, AV_JOB_FOOT_Y = 706;
/* ★ v5.634.0(2026-12-09・老師「造型工坊的職人系列放大版有位置過低的問題,全部檢查一起修好」)
 *   根因:SR 職人立繪特寫(名片/造型工房左預覽/戰鬥卡/圖鑑主角)一律把「眼睛線」放到 AV_JOB_PEYE,
 *   但 AV_JOB_EYE 的 SR 眼睛線是早期目測值,和現在的圖差很多(魔法少女異性版寫 69、實際臉在 113),
 *   臉被放到特寫框一半以下 → 頭頂空一大塊、身體被往下擠。另外特寫框會隨體型(幼兒)變,立繪卻固定用少年框,幼兒體型更歪。
 *   修法:AV_JOB_FACE = 程式自動偵測(膚色區塊+眼睛暗點,偵測程式與對照圖在工作串交接筆記 v5627_jobpos)的每張圖
 *   [臉中心 x, 臉中心 y, 臉高, 頭頂 y](504×720 圖座標;sr_manga 自動抓到胸口,改用放大量測值)。
 *   特寫時直接依「實際特寫框 pRect」擺:臉中心水平置中、垂直放在框高 AV_JOB_FC 處;頭頂(含帽子)至少留 AV_JOB_TOPM,
 *   不夠就把臉往下挪(最多到 AV_JOB_FCMAX),再不夠就等比縮小 → 頭永遠不被切。全身模式改用表裡的眼睛線推算。
 *   單張偏了只改這張表;新加 SR 立繪要補一筆。 */
var AV_JOB_FACE = {
  sr_astro:[236,116,53,30], sr_astro_alt:[233,105,81,35], sr_beauty:[279,123,45,34], sr_beauty_alt:[269,113,62,23],
  sr_chef:[242,142,41,65], sr_chef_alt:[300,121,63,48], sr_idol:[286,138,66,51], sr_idol_alt:[298,106,53,24],
  sr_magicgirl:[266,195,60,117], sr_magicgirl_alt:[268,113,56,26], sr_manga:[273,189,42,106], sr_manga_alt:[271,112,47,22],
  sr_pastry:[222,124,43,45], sr_pastry_alt:[249,159,78,35]
};
var AV_JOB_FS = 0.003428, AV_JOB_FC = 0.36, AV_JOB_FCMAX = 0.44, AV_JOB_TOPM = 0.03;
function _avJobFaceKey(key){ key = String(key || ''); return AV_JOB_FACE[key] ? key : ''; }
window._avatarJobTf = function(key, portrait, pRect){
  var fk = _avJobFaceKey(key), f = fk ? AV_JOB_FACE[fk] : null;
  if(f && portrait){
    var r = pRect || { x: 26.1 + 314.7 * 250 / 504 - 59.0, y: 29.6, w: 118.0, h: 157.4 };   /* 沒給特寫框 = 少年框 */
    var u = AV_JOB_FS * r.h, c = AV_JOB_FC, head = (f[1] - f[3]) * u / r.h;   /* head = 臉中心到頭頂佔框高比例 */
    if(c - head < AV_JOB_TOPM){
      c = Math.min(AV_JOB_FCMAX, AV_JOB_TOPM + head);
      if(c - head < AV_JOB_TOPM){ u *= (c - AV_JOB_TOPM) / head; }
    }
    return { x: r.x + r.w / 2 - f[0] * u, y: r.y + r.h * c - f[1] * u, w: 504 * u, h: 720 * u };
  }
  var e = AV_JOB_EYE[String(key || '')]; if(!e) return null;
  if(f) e = Math.round(f[1] - f[2] * 0.05);   /* 全身模式:眼睛線≈臉中心略上 */
  var b = AVATAR_IMG_TF[0], k = b.h / 720, eye0 = AVATAR_HEAD_GEO[0].eyeY;
  var sc = Math.min(AV_JOB_SMAX, (AV_JOB_FEET - eye0) / (AV_JOB_FOOT_Y - e));
  /* 特寫/名片:頭比標準角色大,縮小到 AV_JOB_PZ 倍,眼睛線往下放到 AV_JOB_PEYE,頭頂與帽子才不會被切 */
  if(portrait){ sc = AV_JOB_SMAX * AV_JOB_PZ; eye0 = AV_JOB_PEYE; }
  var w = b.w * sc, h = b.h * sc;
  return { x: b.x + b.w / 2 - w / 2, y: b.y + (eye0 - e * sc) * k, w: w, h: h };
};
window._avatarJobSrc = function(key){
  key = String(key || '');
  var m = /^job_([a-z]+?)(_alt)?_([1-4])$/.exec(key), i;   /* ★ v5.461.0 異性版 job_<id>_alt_<n> */
  if(m){ for(i = 0; i < AV_JOBS.length; i++){ if(AV_JOBS[i].id === m[1]) return _avJobUrl(key); } return null; }
  m = /^sr_([a-z]+)(_alt)?$/.exec(key);
  if(m){ for(i = 0; i < AV_SR_PROTAG.length; i++){ if(AV_SR_PROTAG[i].id === m[1]) return _avSrOwned(AV_SR_PROTAG[i].n) ? _avJobUrl(key) : null; } }
  return null;
};
window._avJobWear = function(key){
  var cfg = window._avatarLocalCard && window._avatarLocalCard.cfg; if(!cfg) return;
  if(key){
    var sm = /^sr_([a-z]+)(_alt)?$/.exec(key), i;
    if(sm){
      for(i = 0; i < AV_SR_PROTAG.length; i++){
        if(AV_SR_PROTAG[i].id === sm[1] && !_avSrOwned(AV_SR_PROTAG[i].n)){
          try{ alert(_avT('要先擁有「' + AV_SR_PROTAG[i].n + '」這位英雄,才能把他設成主角圖片喔!', '要先得到「' + AV_SR_PROTAG[i].n + '」才能用喔!')); }catch(_){} return;
        }
      }
    }
    if(!window._avatarJobSrc(key)) return;
    cfg.dsk = '';
  }
  cfg.jpi = key || '';
  _avSfx(key ? 'select' : 'cancel');
  try{ _avRefreshPreview(); }catch(_e){}
  try{ _avRenderOpts(); }catch(_e2){}
};
window._avJobPick = function(id, p){ _avJobPose[id] = p; window._avJobWear('job_' + id + (_avJobAlt[id] ? '_alt' : '') + '_' + p); };
/* ★ v5.461.0 切換職業卡的性別版本(只換預覽;按動作鈕才真的穿上) */
window._avJobSex = function(id, alt){ _avJobAlt[id] = alt ? 1 : 0; try{ _avRenderOpts(); }catch(_e){} };
function _avJobOpts(box){
  var cfg = window._avatarLocalCard.cfg, h = '', i, j, jb, cur = String(cfg.jpi || ''), btnCss;
  h += '<div style="padding:12px 14px;margin:2px 2px 12px;background:rgba(255,190,90,0.12);border:1.5px solid rgba(255,200,120,0.5);border-radius:12px;color:#ffe9c8;font-size:15px;line-height:1.7;">⚔️ '
    + _avT('八種職業主角,每個職業有男生、女生兩個版本,每個版本有 4 個動作可以選。穿上後整個主角會換成這張立繪(名片、隊伍、戰鬥都一樣),隨時可以換回原本造型。下面還有 SR 職人英雄,擁有那位英雄就能設成主角圖片。',
           '選一個職業、男生或女生版和動作,主角就會變成那個樣子!下面的 SR 職人,有抽到的英雄也可以變成主角喔。隨時都能換回來。') + '</div>';
  if(cur){
    h += '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 2px 12px;color:#ffe2b0;font-size:15.5px;">⚔️ ' + _avT('目前使用職業立繪', '現在是職業造型')
      + '<button onclick="window._avJobWear(\'\')" style="padding:7px 14px;font-size:15px;font-weight:800;border-radius:10px;border:2px solid rgba(255,210,140,0.8);background:rgba(255,180,80,0.22);color:#fff0d8;cursor:pointer;font-family:inherit;">↩ ' + _avT('換回原本造型', '換回原本的樣子') + '</button></div>';
  }
  if(cfg.dsk) h += '<div style="color:#ffc6ea;font-size:14.5px;margin:0 2px 10px;">🎨 ' + _avT('目前穿著設計師作品;選職業立繪會自動脫下設計師作品。', '你現在穿著同學設計的造型,選了職業就會換掉喔。') + '</div>';
  h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;">';
  for(i = 0; i < AV_JOBS.length; i++){
    jb = AV_JOBS[i];
    var on = cur.indexOf('job_' + jb.id + '_') === 0;
    var p = _avJobPose[jb.id] || (on ? parseInt(cur.slice(-1), 10) : 1) || 1;
    /* ★ v5.461.0 性別版本:預設看原版;正在穿異性版就顯示異性版;玩家按 ♂/♀ 鈕可切換預覽 */
    var alt = (_avJobAlt[jb.id] != null) ? _avJobAlt[jb.id] : ((on && cur.indexOf('_alt_') > 0) ? 1 : 0);
    var altK = alt ? '_alt' : '';
    var sxNow = alt ? (jb.sx === '♂' ? '♀' : '♂') : jb.sx, sxOth = (jb.sx === '♂' ? '♀' : '♂');
    var sexBtn = function(isAlt, sx){
      var act = (alt ? 1 : 0) === isAlt;
      return '<button onclick="window._avJobSex(\'' + jb.id + '\',' + isAlt + ')" style="padding:6px 2px;font-size:14px;font-weight:900;border-radius:8px;cursor:pointer;font-family:inherit;border:2px solid '
        + (act ? 'rgba(255,210,140,0.95);background:rgba(255,180,80,0.28);color:#fff0d8;' : 'rgba(150,140,220,0.5);background:rgba(80,70,140,0.25);color:#d6d0ff;') + '">' + sx + ' ' + (sx === '♂' ? _avT('男生版', '男生') : _avT('女生版', '女生')) + '</button>';
    };
    h += '<div style="background:rgba(30,25,60,0.55);border:2px solid ' + (on ? '#ffd27a' : 'rgba(150,140,220,0.45)') + ';border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:6px;">'
      + '<div style="aspect-ratio:7/10;background:radial-gradient(circle at 50% 40%,rgba(255,240,210,0.95),rgba(200,190,240,0.85));border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden;">'
      + '<img src="' + _avJobUrl('job_' + jb.id + altK + '_' + p) + '" alt="" loading="lazy" style="max-width:100%;max-height:100%;" onerror="this.style.visibility=\'hidden\'"></div>'
      + '<div style="font-weight:900;color:#fff;font-size:15.5px;line-height:1.3;">' + sxNow + ' ' + _avT(jb.n, jb.c) + '</div>'
      + '<div style="color:#bcb6e6;font-size:13px;">🗡 ' + jb.w + '</div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">' + sexBtn(0, jb.sx) + sexBtn(1, sxOth) + '</div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">';
    for(j = 1; j <= 4; j++){
      var sel = (cur === 'job_' + jb.id + altK + '_' + j);
      btnCss = 'padding:7px 2px;font-size:14px;font-weight:800;border-radius:8px;cursor:pointer;font-family:inherit;border:2px solid '
        + (sel ? '#9effc0;background:rgba(80,200,120,0.3);color:#d8ffe6;' : (p === j ? 'rgba(255,210,140,0.9);background:rgba(255,180,80,0.18);color:#ffe9c8;' : 'rgba(150,140,220,0.5);background:rgba(80,70,140,0.25);color:#d6d0ff;'));
      h += '<button onclick="window._avJobPick(\'' + jb.id + '\',' + j + ')" style="' + btnCss + '">' + (sel ? '✅ ' : '') + _avT(AV_JOB_POSES[j - 1][0], AV_JOB_POSES[j - 1][1]) + '</button>';
    }
    h += '</div></div>';
  }
  h += '</div>';
  h += '<div style="margin:16px 2px 8px;font-weight:900;color:#ffd97a;font-size:16px;">🌟 ' + _avT('SR 職人英雄(擁有才能設定・每位有兩種性別)', 'SR 職人(有抽到才能用・男女都有)') + '</div>';
  h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;">';
  for(i = 0; i < AV_SR_PROTAG.length * 2; i++){
    var sr = AV_SR_PROTAG[i >> 1], alt = (i & 1) === 1, key = 'sr_' + sr.id + (alt ? '_alt' : ''), own = _avSrOwned(sr.n), son = (cur === key), b;
    var sx = alt ? (sr.sx === '♂' ? '♀' : '♂') : sr.sx;   /* ★ v5.459.0 每位職人兩個性別版本 */
    if(son) b = '<div style="padding:7px;text-align:center;font-weight:900;color:#9effc0;">✅ ' + _avT('使用中', '使用中') + '</div>';
    else if(own) b = '<button onclick="window._avJobWear(\'' + key + '\')" style="width:100%;padding:8px;font-size:15px;font-weight:800;border-radius:9px;border:2px solid rgba(100,230,150,0.8);background:rgba(80,200,120,0.22);color:#c8ffd9;cursor:pointer;font-family:inherit;">👤 ' + _avT('設成主角', '變成他') + '</button>';
    else b = '<div style="padding:7px;text-align:center;color:#9a94c0;font-size:14px;">🔒 ' + _avT('尚未擁有', '還沒抽到') + '</div>';
    h += '<div style="background:rgba(30,25,60,0.55);border:2px solid ' + (son ? '#9effc0' : 'rgba(150,140,220,0.45)') + ';border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:6px;' + (own ? '' : 'opacity:0.6;') + '">'
      + '<div style="aspect-ratio:7/10;background:radial-gradient(circle at 50% 40%,rgba(255,240,210,0.95),rgba(200,190,240,0.85));border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden;">'
      + '<img src="' + _avJobUrl(key) + '" alt="" loading="lazy" style="max-width:100%;max-height:100%;' + (own ? '' : 'filter:grayscale(1) brightness(0.7);') + '" onerror="this.style.visibility=\'hidden\'"></div>'
      + '<div style="font-weight:900;color:#fff;font-size:15.5px;">' + sx + ' ' + sr.n + (alt ? _avT('(異性版)', '(異性版)') : '') + '</div>' + b + '</div>';
  }
  h += '</div>';
  box.innerHTML = h;
}
function _avEscH(t){ return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function _avRenderOpts(){
  var box = document.getElementById('_av-opts'); if(!box) return;
  var tab = _AV_TABS[_avCurTab];
  if(tab && tab.dsg){ _avDsgOpts(box); return; }   /* ★ v5.364.0 🎨 設計師作品頁 */
  if(tab && tab.job){ _avJobOpts(box); return; }   /* ★ v5.458.0 ⚔️ 職業立繪頁 */
  /* ★ v4.61.0 wip 頁(手持·日後開放)與 act/無 cats 防呆 */
  if(tab && (tab.wip || !tab.cats)){
    box.innerHTML = '<div style="padding:18px 16px;background:rgba(60,70,110,0.2);border:1.5px dashed rgba(150,170,220,0.5);border-radius:12px;color:#9aa8cc;font-size:16.5px;">🔒 '
      + _avT('此功能日後開放,敬請期待!','這個功能之後才會開放,再等等喔!') + '</div>';
    return;
  }
  var cfg = window._avatarLocalCard.cfg;
  var pngMode = (window._AVATAR_PNG_MODE && _pick(P.body, cfg.body).img);
  var _wipHtml = '<div style="padding:14px 16px;background:rgba(60,70,110,0.2);border:1.5px dashed rgba(150,170,220,0.5);border-radius:12px;color:#9aa8cc;font-size:16px;">🎨 '
    + _avT('此類素材繪製中,之後的更新會陸續加入,敬請期待!','這類的圖還在畫,等更新就會有囉!') + '</div>';
  var h = '';
  /* ★ v5.364.0 正穿著設計師作品時,其他部件改了也看不到 → 提示並給「換回原本造型」 */
  if(cfg.dsk){
    h += '<div style="padding:12px 14px;margin:2px 2px 10px;background:rgba(255,120,200,0.14);border:2px dashed rgba(255,170,220,0.7);border-radius:12px;color:#ffd6f0;font-size:15.5px;line-height:1.6;">🎨 '
      + _avT('目前穿著設計師作品,這裡的部件要換回原本造型才看得到。', '你現在穿著同學設計的造型,要換回原本的樣子才看得到這些喔!')
      + ' <button onclick="window._avDskWear(\'\')" style="margin-left:6px;padding:6px 12px;font-size:14.5px;font-weight:800;border-radius:9px;border:2px solid rgba(255,190,230,0.8);background:rgba(255,140,210,0.22);color:#ffe0f4;cursor:pointer;font-family:inherit;">↩ ' + _avT('換回原本造型', '換回原本的樣子') + '</button></div>';
  }
  if(!cfg.dsk && cfg.jpi){   /* ★ v5.458.0 正使用職業立繪時同樣提示 */
    h += '<div style="padding:12px 14px;margin:2px 2px 10px;background:rgba(255,180,80,0.14);border:2px dashed rgba(255,210,140,0.7);border-radius:12px;color:#ffe9c8;font-size:15.5px;line-height:1.6;">⚔️ '
      + _avT('目前使用職業立繪,這裡的部件要換回原本造型才看得到。', '你現在是職業造型,要換回原本的樣子才看得到這些喔!')
      + ' <button onclick="window._avJobWear(\'\')" style="margin-left:6px;padding:6px 12px;font-size:14.5px;font-weight:800;border-radius:9px;border:2px solid rgba(255,210,140,0.8);background:rgba(255,180,80,0.22);color:#fff0d8;cursor:pointer;font-family:inherit;">↩ ' + _avT('換回原本造型', '換回原本的樣子') + '</button></div>';
  }
  /* ★★ v4.79.0 甲案提示條:目前身上有「還沒解鎖、只是預覽」的部件時,常駐提醒儲存會被脫下。
   *   用 _avatarStripLocked 同一組槽位定義逐槽重判(單一真相·不靠旗標)。 */
  try{
    var _LOCK_SLOTS = [['outfit','of','整套裝扮','整套衣服'], ['hairhead','hh','髮型','頭髮'],
                       ['hat','hat','頭戴','帽帽'], ['gls','gls','眼鏡','眼鏡'],
                       ['mask','mask','動物面具','動物面具'],   /* ★ v5.10.0 */
                       ['mouthacc','macc','嘴部飾品','嘴巴戴的'], ['mouth','mouth','嘴巴','嘴嘴'],
                       ['held','held','手持物品','拿的東西'],
                       ['bg','bg','卡片背景圖','背景圖']];   /* ★ v4.83.0 */
    var _prevNames = [];
    for(var _pi = 0; _pi < _LOCK_SLOTS.length; _pi++){
      var _pc = _LOCK_SLOTS[_pi][0], _pk = _LOCK_SLOTS[_pi][1];
      var _pid = cfg[_pk] | 0;
      if(_pid && !window._avatarIsUnlocked(_pc, _pid)){ _prevNames.push(_avT(_LOCK_SLOTS[_pi][2], _LOCK_SLOTS[_pi][3])); }
    }
    if(_prevNames.length){
      h += '<div style="padding:12px 14px;margin:2px 2px 10px;background:rgba(200,150,40,0.16);'
        + 'border:2px dashed rgba(255,200,110,0.7);border-radius:12px;color:#ffe0a0;font-size:15.5px;line-height:1.6;">👀 '
        + _avT('你正在試穿還沒解鎖的部件(' + _prevNames.join('、') + ')。可以先看效果，但按「確認儲存」時會自動脫下來喔！',
               '你正在試穿還沒拿到的東西(' + _prevNames.join('、') + ')。可以先看看，存檔的時候會自動脫掉喔!')
        + '</div>';
    }
  }catch(_ePv){}
  for(var c=0;c<tab.cats.length;c++){
    var cat = tab.cats[c][0], labP = tab.cats[c][1], labC = tab.cats[c][2];
    h += '<div style="font-size:19px;font-weight:900;color:#ffd97a;margin:14px 2px 8px;">' + _avT(labP, labC) + '</div>';
    /* ★ v4.64.0(第五輪)修2:穿著鎖髮套裝時,髮型頁頂端顯示提示 */
    if(cat === 'hairhead'){
      var _ofChk = _pick(P.outfit, cfg.of|0);
      if((cfg.of|0) > 0 && _ofChk && (_ofChk.lockHair || _ofIsWhole(_ofChk, cfg.body))){   /* ★ v4.78.0 整張式套裝亦鎖髮 */
        h += '<div style="padding:12px 14px;margin-bottom:8px;background:rgba(200,120,40,0.18);border:1.5px dashed rgba(255,190,90,0.6);border-radius:12px;color:#ffd97a;font-size:15.5px;">⚠ '
          + _avT('目前的套裝頭髮與服裝相連,暫不支援更換髮型;先換其他套裝即可更換。','現在這套衣服的頭髮跟衣服連在一起,先換別套衣服才能換髮型喔!') + '</div>';
      }
    }
    if(pngMode && cat === 'hairC' && !_avatarAnyHairImg()){
      /* 髮色:染色引擎已就緒,髮型素材加入後即生效 */
      h += '<div style="padding:10px 14px;margin-bottom:8px;background:rgba(60,70,110,0.2);border:1.5px dashed rgba(150,170,220,0.5);border-radius:12px;color:#9aa8cc;font-size:13.5px;">💡 '
        + _avT('髮色引擎已就緒:髮型素材加入後,選好的髮色會自動套用','選好頭髮顏色,等髮型的圖加進來就會變色囉!') + '</div>';
    }
    h += '<div style="display:flex;flex-wrap:wrap;gap:8px;">';
    /* ★★ v4.83.0 卡片背景樣式三選一 */
    if(cat === 'bgType'){
      var _btCur = cfg.bgType | 0;
      var _btOpts = [ [0,'純白底','白底'], [1,'左右漸層色(中間白)','兩邊有顏色'], [2,'背景圖片','放圖片'] ];
      for(var bti=0; bti<_btOpts.length; bti++){
        var _btSel = (_btCur === _btOpts[bti][0]);
        h += '<button onclick="_avatarSetPart(\'bgType\',' + _btOpts[bti][0] + ')" style="padding:13px 20px;font-size:17.5px;font-weight:800;border-radius:11px;cursor:pointer;font-family:inherit;'
          + (_btSel ? 'background:rgba(120,180,255,0.3);border:2px solid #8ad4ff;color:#d4ecff;box-shadow:0 0 10px rgba(120,200,255,0.4);'
                    : 'background:rgba(60,70,110,0.25);border:2px solid rgba(120,140,190,0.4);color:#c4d0ea;')
          + '">' + ['⬜ ','Ἲ8 ','Ὓc️ '][bti].replace('Ἲ8','ἰ8') + _avT(_btOpts[bti][1], _btOpts[bti][2]) + '</button>';
      }
      h += '</div><div style="font-size:14px;color:#8a97b8;margin:4px 2px 0;">Ὂ1 '
        + _avT('卡框固定 7:10，人物占卡片高度 80%；選「漸層」時中間白色會蓋滿人物左右邊緣，只有兩側細細的一條是你選的顏色。直接到「背景圖片」挑一張圖，會自動切換成圖片背景。',
               '卡片是直的，人在中間；選漸層的話，中間白白的，只有兩邊有顏色。想放風景圖就直接去「放圖片」挑一張，會自動幫你換過去。')
        + '</div><div style="display:none;">';
    } else if(cat === 'bgC'){
      /* 漸層顏色:只在選了漸層型才有意義(仍允許先選色再切型) */
      var _bcPal = window.AVATAR_PALETTES.cloth;
      for(var bci=0; bci<_bcPal.length; bci++){
        var _bcSel = ((cfg.bgC|0) === bci);
        h += '<button onclick="_avatarSetPart(\'bgC\',' + bci + ')" title="' + (bci===0 ? _avT('全白(等同純白底)','全白') : (_avT('顏色','顏色') + ' ' + (bci+1)))
          + '" style="width:56px;height:56px;border-radius:50%;cursor:pointer;background:' + _bcPal[bci] + ';'
          + 'border:' + (_bcSel ? '3.5px solid #8ad4ff;box-shadow:0 0 12px rgba(120,200,255,0.7);' : '2.5px solid rgba(255,255,255,0.35);') + '"></button>';
      }
    } else if(cat === 'skin' || cat === 'hairC' || cat === 'eyeC' || cat === 'browC' || cat === 'clothC'){
      var pal = (cat === 'skin') ? window.AVATAR_PALETTES.skin
              : (cat === 'eyeC') ? window.AVATAR_PALETTES.eye
              : (cat === 'clothC') ? window.AVATAR_PALETTES.cloth : window.AVATAR_PALETTES.hair;   /* ★ v4.60.0 服裝配色色票 */
      for(var i=0;i<pal.length;i++){
        if(window._avColorHidden && window._avColorHidden(cat, i)) continue;   /* ★ v4.82.0 隱藏色票不渲染(陣列原地保留·索引不位移) */
        var sel = (cfg[cat] === i || (!cfg[cat] && i === 0));
        var tt = (i === 0) ? _avT('原本的顏色','原本的顏色') : (_avT('色票','顏色') + ' ' + (i+1));
        h += '<button onclick="_avatarSetPart(\''+cat+'\','+i+')" title="'+tt
          + '" style="width:56px;height:56px;border-radius:50%;cursor:pointer;background:'+pal[i]+';position:relative;'
          + 'border:'+(sel?'3.5px solid #8ad4ff;box-shadow:0 0 12px rgba(120,200,255,0.7);':'2.5px solid rgba(255,255,255,0.35);')+'">'
          + (i === 0 ? '<span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:900;color:rgba(60,40,30,0.75);">原</span>' : '')
          + '</button>';
      }
    } else if(cat === 'glsClear'){
      /* ★ v4.64.0(第四輪)鏡片樣式開關:1=透明鏡片(顯示眼睛·預設)/ 0=白色鏡片(原圖);
       *   套用在所有雙版眼鏡(墨鏡單版不受影響) */
      var _gcCur = (cfg.glsClear !== 0) ? 1 : 0;
      var _gcOpts = [
        [1, '透明鏡片(顯示眼睛)', '看得到眼睛'],
        [0, '白色鏡片(原圖)', '白白鏡片']
      ];
      for(var gi=0; gi<_gcOpts.length; gi++){
        var _gcSel = (_gcCur === _gcOpts[gi][0]);
        h += '<button onclick="_avatarSetPart(\'glsClear\',' + _gcOpts[gi][0] + ')" style="padding:13px 20px;font-size:17.5px;font-weight:800;border-radius:11px;cursor:pointer;font-family:inherit;'
          + (_gcSel ? 'background:rgba(120,180,255,0.3);border:2px solid #8ad4ff;color:#d4ecff;box-shadow:0 0 10px rgba(120,200,255,0.4);'
                    : 'background:rgba(60,70,110,0.25);border:2px solid rgba(120,140,190,0.4);color:#c4d0ea;')
          + '">' + (_gcOpts[gi][0] === 1 ? '👀 ' : '⬜ ') + _avT(_gcOpts[gi][1], _gcOpts[gi][2]) + '</button>';
      }
    } else if(cat === 'q'){
      var qs = window.AVATAR_QUOTES;
      for(var qi=0;qi<qs.length;qi++){
        var qsel = (window._avatarLocalCard.q === qi);
        h += '<button onclick="_avatarSetQuote('+qi+')" style="padding:9px 14px;font-size:14px;font-weight:700;border-radius:10px;cursor:pointer;font-family:inherit;max-width:100%;text-align:left;'
          + (qsel ? 'background:rgba(255,180,80,0.28);border:2px solid #ffd97a;color:#ffe9b8;'
                  : 'background:rgba(60,70,110,0.25);border:2px solid rgba(120,140,190,0.4);color:#b8c4e0;')
          + '">💬 ' + _avEsc(qs[qi]) + '</button>';
      }
    } else {
      /* ★ v4.60.1 BUG根治(老師回報「只有少年體型」):頁籤 cats 用短名 gls/sh,
       *   但此處直接 P[cat] 查表(正確鍵=glasses/shoe)→ undefined.length THROW →
       *   「換臉」「換身體」整頁空白·體型選不到(v4.57 簡化頁籤即存在的原生 bug,
       *   對照 _AV_CFG_KEY 逆向補映射)+ 防呆:查無分類跳過不炸整頁 */
      var _CAT_PART_ALIAS = { gls:'glasses', sh:'shoe' };
      var list = P[_CAT_PART_ALIAS[cat] || cat];
      if(!list){ h += _wipHtml; continue; }
      var shown = 0;
      var _bgGrpSeen = {};   /* ★ v4.83.0 背景圖分群標題(free/boss/scene/special/story) */
      for(var j=0;j<list.length;j++){
        var it = list[j];
        /* ★ v4.83.0 背景圖選單:依 grp 欄位插入分群標題(學生一眼看懂怎麼拿) */
        if(cat === 'bg' && it.grp && !_bgGrpSeen[it.grp] && !(_avFestIs(it) && _avFestImg[it.file] !== 1)){
          _bgGrpSeen[it.grp] = 1;
          var _GT = { fest:   ['🎄 聖誕節限定(活動期間都能用)', '🎄 聖誕節才有'],
                      free:   ['⭐ 一開始就有', '⭐ 本來就有'],
                      boss:   ['ὀ9 BOSS 戰場(用「我很會」難度打贏該 BOSS 取得)', 'ὀ9 BOSS 場地(用「我很會」打贏它就有)'],
                      scene:  ['Ὗa️ 關卡場景(通關時每張各 5% 機率取得)', 'Ὗa️ 關卡場景(過關有小小機率拿到)'],
                      special:['✨ 特殊管道', '✨ 特別的'],
                      story:  ['Ὅ6 主線劇情場景(通關該章時每張各 5% 機率取得)', 'Ὅ6 主線劇情(過關有小小機率拿到)'] }[it.grp];
          if(_GT){
            h += '</div><div style="font-size:16px;font-weight:900;color:#8ad4ff;margin:14px 2px 6px;width:100%;">'
              + _avT(_GT[0], _GT[1]) + '</div><div style="display:flex;flex-wrap:wrap;gap:8px;">';
          }
        }
        if(_avFestIs(it) && _avFestProbe(it, cfg.body, _avFestRedraw) !== 1) continue;   /* ★ 節慶部件:圖還沒上傳就先不列出 */
        /* ★ PNG 模式:只顯示「當前體型」有素材的款式(fImg/img/bImg 支援四體型陣列,
         *   缺格為 null → 該體型自動隱藏);j===0 的預設款(素體內建外觀)永遠顯示 — v4.58.0 */
        if(pngMode && j !== 0 && cat !== 'bg'){   /* ★ v4.60.0 背景項用 file 欄位·不做素材過濾 */
          var _hasPiece = (cat === 'outfit')   /* ★ v4.64.0 套裝件用 head/body 欄位判定 */
            ? (_avImgFor(it.head, cfg.body) || _avImgFor(it.body, cfg.body))
            : (_avImgFor(it.img, cfg.body) || _avImgFor(it.fImg, cfg.body) || _avImgFor(it.bImg, cfg.body));
          if(!_hasPiece) continue;
        }
        shown++;
        var unlocked = window._avatarIsUnlocked(cat, it.id);
        var selP = (cfg[_AV_CFG_KEY[cat]] === it.id);
        var nm = window._avatarPieceName(cat, it.id, _avT(it.n, it.ns));   /* ★ v4.95.0 管理員命名覆蓋 */
        /* ★ v4.64.0 GM 上鎖通道:可上鎖分類 + 管理員在選項旁直接 🔓/🔒 切換;
         *   被 GM 鎖定的款式管理員仍可選(測試),名稱前顯示 🔒 提示鎖定中 */
        var _LOCKABLE = { outfit:1, hairhead:1, hat:1, gls:1, mouth:1, mouthacc:1, held:1, mask:1 };   /* ★ v5.10.0 面具可 GM 疊加上鎖 */
        var _isGm = (typeof window._isAdminUser === 'function' && window._isAdminUser());
        var _gmLk = !!(window._avatarGmLocks && window._avatarGmLocks[cat + ':' + it.id] === true);
        /* ★ v4.95.0 命名/移除(乙案):已移除款 → 玩家完全不顯示;管理員顯示灰色「已移除」+「↩ 復原」鈕 */
        var _RENAMEABLE = { hairhead:1, outfit:1 };
        var _rmv = !!(window._avatarPieceRemoved && window._avatarPieceRemoved(cat, it.id));
        if(_rmv && !_isGm){ shown--; continue; }
        if(_rmv && _isGm){
          h += '<div style="display:flex;gap:5px;align-items:center;opacity:0.9;">'
            + '<span style="padding:11px 16px;font-size:15.5px;border-radius:11px;background:rgba(70,50,50,0.45);border:2px dashed rgba(200,120,120,0.5);color:#e0b0b0;">🗑 ' + _avEsc(nm) + ' · ' + _avT('已移除','已刪掉') + '</span>'
            + '<button onclick="_avatarGmRestorePiece(\'' + cat + '\',' + it.id + ')" title="' + _avT('GM:把這款復原到清單','GM:復原這款') + '" style="padding:11px 12px;font-size:16px;border-radius:11px;cursor:pointer;font-family:inherit;background:rgba(60,110,70,0.3);border:2px solid rgba(110,210,140,0.6);color:#fff;">↩</button></div>';
          continue;
        }
        /* ★★ v4.79.0 老師指示:玩家今後可以「預覽」未解鎖的配件 → 反轉 v4.66.0 決策4。
         *   舊行為(保留備查·誤刪是大忌):GM 上鎖款對非管理員完全不顯示,連 🔒 鎖定預覽也隱藏 —
         *     if(_gmLk && !_isGm && !unlocked){ shown--; continue; }
         *   新行為:一律顯示,點下去直接套上身預覽並彈出「解鎖方式」小視窗;儲存時自動脫下。 */
        var _gmBtn = '';
        if(_isGm && _LOCKABLE[cat] && it.id !== 0){
          _gmBtn = '<button onclick="_avatarGmToggleLock(\'' + cat + '\',' + it.id + ')" title="'
            + _avT('GM:切換此款上鎖(鎖定=玩家須達成條件/兌換取得)','GM:切換上鎖')
            + '" style="padding:13px 11px;font-size:17px;border-radius:11px;cursor:pointer;font-family:inherit;'
            + (_gmLk ? 'background:rgba(200,60,60,0.3);border:2px solid rgba(230,100,100,0.75);'
                     : 'background:rgba(60,110,70,0.3);border:2px solid rgba(110,210,140,0.6);')
            + 'color:#fff;">' + (_gmLk ? '🔒' : '🔓') + '</button>';
        }
        /* ★ v4.79.0 GM 測試鈕:有解鎖條件(lock:{t:quest})且尚未入帳 → 「🎁」直接寫進 unlock 帳本,
         *   老師不必真的去通關就能驗證「解鎖後能不能正常穿上/儲存」。只有管理員看得到。 */
        if(_isGm && it.lock && (it.lock.t === 'quest' || it.lock.t === 'summon') && !unlocked){   /* ★ v5.10.0 summon 鎖款(面具/召喚背景)亦給 GM 測試鈕 */
          _gmBtn += '<button onclick="_avatarGrantUnlock(\'' + cat + ':' + it.id + '\')" title="'
            + _avT('GM:直接把這款入帳(測試用)', 'GM:直接給我這款')
            + '" style="padding:13px 11px;font-size:17px;border-radius:11px;cursor:pointer;font-family:inherit;'
            + 'background:rgba(150,110,40,0.32);border:2px solid rgba(255,200,110,0.7);color:#ffe9b8;">🎁</button>';
        }
        /* ★ v4.95.0 GM 命名/移除鈕(僅髮型 hairhead 與服裝 outfit·id0 預設款不可動·寫雲端全體套用) */
        if(_isGm && _RENAMEABLE[cat] && it.id !== 0){
          _gmBtn += '<button onclick="_avatarGmRenamePiece(\'' + cat + '\',' + it.id + ')" title="'
            + _avT('GM:幫這款改名稱(寫雲端·全體玩家套用)', 'GM:改名字')
            + '" style="padding:13px 11px;font-size:16px;border-radius:11px;cursor:pointer;font-family:inherit;'
            + 'background:rgba(60,90,140,0.32);border:2px solid rgba(130,180,255,0.6);color:#dce9ff;">' + '\u270f\ufe0f' + '</button>'
            + '<button onclick="_avatarGmRemovePiece(\'' + cat + '\',' + it.id + ')" title="'
            + _avT('GM:把這款從全體玩家清單移除(可在最下方復原)', 'GM:移除這款')
            + '" style="padding:13px 11px;font-size:16px;border-radius:11px;cursor:pointer;font-family:inherit;'
            + 'background:rgba(160,60,60,0.32);border:2px solid rgba(230,110,110,0.65);color:#ffdede;">\ud83d\uddd1\ufe0f</button>';
        }
        if(unlocked){
          h += '<button onclick="_avatarSetPart(\''+cat+'\','+it.id+')" style="padding:13px 20px;font-size:17.5px;font-weight:800;border-radius:11px;cursor:pointer;font-family:inherit;'
            + (selP ? 'background:rgba(120,180,255,0.3);border:2px solid #8ad4ff;color:#d4ecff;box-shadow:0 0 10px rgba(120,200,255,0.4);'
                    : 'background:rgba(60,70,110,0.25);border:2px solid rgba(120,140,190,0.4);color:#c4d0ea;')
            + '">' + (_gmLk ? '🔒 ' : '') + _avEsc(nm) + '</button>' + _gmBtn;
        } else {
          /* ★★ v4.79.0 未解鎖款:可點(套上身預覽 + 彈解鎖方式小視窗)·選中時邊框變金色標示「預覽中」
           *   舊行為保留備查:cursor:not-allowed 不可點,只有 title 提示。 */
          var _howT = window._avatarUnlockHow(cat, it.id);
          h += '<button onclick="_avatarPreviewLocked(\'' + cat + '\',' + it.id + ',\'' + _avEsc(nm).replace(/'/g, '&#39;') + '\')"'
            + ' title="' + (_howT ? _avEsc(_avT(_howT.p, _howT.c))
                                  : _avT('這款目前還沒開放取得方式,敬請期待!','這個還不能拿,敬請期待喔!'))
            + '" style="padding:13px 20px;font-size:17.5px;font-weight:800;border-radius:11px;cursor:pointer;font-family:inherit;'
            + (selP ? 'background:rgba(255,190,90,0.22);border:2px solid #ffc45a;color:#ffe9c0;box-shadow:0 0 10px rgba(255,190,90,0.4);'
                    : 'opacity:0.72;background:rgba(40,40,55,0.45);border:2px dashed rgba(180,170,200,0.55);color:#b8b0c8;')
            + '">🔒 ' + _avEsc(nm) + (selP ? (' · ' + _avT('預覽中', '試穿中')) : '') + '</button>' + _gmBtn;
        }
      }
      if(pngMode && shown === 0){ h += '</div>' + _wipHtml + '<div style="display:none;">'; }
    }
    h += '</div>';
  }
  /* ★ v4.64.0 需求9 位置微調 + ★ v4.69.0 全部件尺寸(2乙)+使用預設勾選(3乙)+管理員設為預設(1丙) */
  if(tab.adj && tab.adj.length){
    var _isGmAdj = (typeof window._isAdminUser === 'function' && window._isAdminUser());
    h += '<div style="font-size:19px;font-weight:900;color:#8ad4ff;margin:18px 2px 8px;">📐 '
      + _avT('位置/尺寸調整(像紙娃娃一樣移動、變大變小)','移動位置、變大變小(一次動 1 格)') + '</div>';
    if(_isGmAdj){
      h += '<div style="margin:4px 2px 10px;padding:9px 12px;background:rgba(120,60,160,0.18);border:1.5px dashed rgba(200,160,255,0.55);border-radius:10px;color:#e2c8ff;font-size:14px;line-height:1.5;">🛠 '
        + _avT('管理員:取消勾「使用預設」→ 調整 → 按「📌設為預設」即設定為全體玩家的預設(寫雲端·全體登入即套用)。','管理員:調好按📌設為預設。')
        + '<br><button onclick="_avatarExportPartDefaults()" style="margin-top:6px;padding:6px 12px;font-size:13px;font-weight:800;border-radius:8px;cursor:pointer;font-family:inherit;background:rgba(60,70,110,0.4);border:1.5px solid rgba(180,160,255,0.5);color:#d8ccff;">📤 匯出全部預設 JSON</button></div>';
    }
    var _abS = 'padding:12px 16px;font-size:18px;font-weight:900;border-radius:10px;cursor:pointer;font-family:inherit;'
      + 'background:rgba(60,70,110,0.3);border:2px solid rgba(140,200,255,0.5);color:#c9e4ff;';
    for(var ai=0; ai<tab.adj.length; ai++){
      var ak = tab.adj[ai][0], alP = tab.adj[ai][1], alC = tab.adj[ai][2];
      var _eff = window._avEffPos(cfg, ak) || [0, 0, 0];
      var _vkUI = (window._avPartVarKey ? window._avPartVarKey(cfg, ak) : ak);
      var _useDef = !(cfg.posDef && cfg.posDef[_vkUI] === false);
      var _ex = _eff[0]|0, _ey = _eff[1]|0, _es = (_eff.length > 2 ? (_eff[2]|0) : 0);
      h += '<div style="margin:8px 0;padding:10px 12px;background:rgba(20,30,60,0.35);border:1.5px solid rgba(140,200,255,0.25);border-radius:12px;">'
        + '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:' + (_useDef ? '2' : '8') + 'px;">'
        + '<span style="font-size:16.5px;font-weight:800;color:#ffd97a;min-width:104px;">' + _avT(alP, alC) + '</span>'
        + '<label style="display:inline-flex;align-items:center;gap:6px;font-size:15px;font-weight:800;color:#bcd8ff;cursor:pointer;user-select:none;">'
        + '<input type="checkbox" ' + (_useDef ? 'checked' : '') + ' onclick="_avatarTogglePosDef(\'' + ak + '\')" style="width:20px;height:20px;cursor:pointer;"/> '
        + _avT('使用預設', '用預設') + '</label>'
        + '<span style="font-size:15px;color:#9aa8cc;">X:<span id="_av-pos-' + ak + '-x" style="display:inline-block;min-width:30px;text-align:center;color:#d4ecff;font-weight:800;font-size:16px;">' + _ex + '</span>'
        + ' Y:<span id="_av-pos-' + ak + '-y" style="display:inline-block;min-width:30px;text-align:center;color:#d4ecff;font-weight:800;font-size:16px;">' + _ey + '</span>'
        + ' ' + _avT('尺寸', '大小') + ':<span id="_av-pos-' + ak + '-s" style="display:inline-block;min-width:34px;text-align:center;color:#d4ecff;font-weight:800;font-size:16px;">' + (_es > 0 ? '+' : '') + _es + '</span>%</span>'
        + '</div>';
      if(_useDef){
        h += '<div style="font-size:14px;color:#8a97b8;padding:2px 0 0;">🔒 ' + _avT('目前使用預設值。取消勾選「使用預設」即可自己調整。', '現在用預設。把勾勾拿掉就能自己調囉!') + '</div>';
      } else {
        h += '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">'
          + '<button onclick="_avatarNudge(\'' + ak + '\',-1,0)" style="' + _abS + '">◀</button>'
          + '<button onclick="_avatarNudge(\'' + ak + '\',1,0)" style="' + _abS + '">▶</button>'
          + '<button onclick="_avatarNudge(\'' + ak + '\',0,-1)" style="' + _abS + '">▲</button>'
          + '<button onclick="_avatarNudge(\'' + ak + '\',0,1)" style="' + _abS + '">▼</button>'
          + '<button onclick="_avatarNudgeSize(\'' + ak + '\',-1)" style="' + _abS + '">➖</button>'
          + '<button onclick="_avatarNudgeSize(\'' + ak + '\',1)" style="' + _abS + '">➕</button>'
          + '<button onclick="_avatarNudgeReset(\'' + ak + '\')" style="' + _abS + 'color:#ff9a9a;border-color:rgba(230,100,100,0.6);">↺ ' + _avT('回預設', '回預設') + '</button>'
          + (_isGmAdj ? ('<button onclick="_avatarSetPartDefault(\'' + ak + '\')" style="' + _abS + 'color:#e2c8ff;border-color:rgba(200,160,255,0.7);background:rgba(120,60,160,0.25);">📌 ' + _avT('設為預設', '設為預設') + '</button>') : '')
          + '</div>';
      }
      h += '</div>';
    }
  }
  box.innerHTML = h;
}

/* ★ v4.64.0 需求4「更換」語意:
 *   選套裝 → 頭+身一起套(cfg.of+ofHead=1)·自動移除髮型頭(cfg.hh=0)·並清舊 full/headf/bodyf 槽
 *   選髮型 → 只換頭(cfg.hh)·移除套裝頭旗標(ofHead=0·套裝身保留)·並清舊 full/headf 槽
 *   其餘分類照舊;所有選項點擊播「選擇音效」(需求6) */
window._avatarSetPart = function(cat, id, _allowLocked){
  /* ★ v4.79.0 未解鎖款一律走 _avatarPreviewLocked(套上身預覽+彈解鎖說明);
   *   _allowLocked=true 由預覽端傳入,避免無限遞迴。 */
  try{
    if(!_allowLocked && id && !window._avatarIsUnlocked(cat, id)){
      var _lst = P[{ gls:'glasses', sh:'shoe' }[cat] || cat] || [];
      var _nm = '';
      for(var _li = 0; _li < _lst.length; _li++){ if(_lst[_li].id === id){ _nm = _avT(_lst[_li].n, _lst[_li].ns); break; } }
      window._avatarPreviewLocked(cat, id, _nm);
      return;
    }
  }catch(_eL){}
  var cfg = window._avatarLocalCard.cfg;
  if(cat === 'outfit'){
    cfg.of = id;
    cfg.ofHead = (id > 0) ? 1 : 0;
    /* ★ v4.86.0 老師需求3:按「預設裝扮(素體)」時,頭部也一併回到預設素體頭
     *   (舊行為只脫衣服·頭上原本套的髮型整頭件會留著·視覺上沒有真的回到素體)。
     *   選其他套裝時仍照舊清掉髮型整頭件(套裝自帶頭)。 */
    cfg.hh = 0;
    cfg.full = 0; cfg.headf = 0; cfg.bodyf = 0;   /* 舊槽互斥清空(舊存檔換新裝即脫離舊件) */
  } else if(cat === 'bg'){
    /* ★★ v4.86.0 老師需求1:選了風景背景圖卻被純白/漸層蓋住 —— 根因是背景圖(cfg.bg)
     *   與背景樣式(cfg.bgType)是兩個獨立分頁,玩家在「背景圖片」選了圖,bgType 仍停在
     *   0(純白)或 1(漸層)→ _bgLayer 走不到 bt===2 的圖片分支,畫面永遠是純色。
     *   修法:選到有效背景圖就自動切成圖片型;把背景圖脫掉(id=0)且目前是圖片型 →
     *   退回純白(不留空白圖片型)。玩家仍可到「背景樣式」手動切回純白/漸層。 */
    cfg.bg = id;
    if(id > 0){ cfg.bgType = 2; }
    else if((cfg.bgType | 0) === 2){ cfg.bgType = 0; }
  } else if(cat === 'bgC'){
    /* ★ v4.86.0 同上對稱處理:在「純白」狀態下點漸層顏色 → 自動切成漸層型(不然點了沒反應);
     *   目前是圖片型則只記住顏色不動背景(避免手滑點色票就把選好的風景圖蓋掉)。 */
    cfg.bgC = id;
    if((cfg.bgType | 0) === 0 && id > 0){ cfg.bgType = 1; }
  } else if(cat === 'hairhead'){
    /* ★ v4.64.0(第五輪)修2:藍洋裝/閃電魔法裝原髮蓋住衣服(裁切困難)→ 穿著中暫不提供更換髮型 */
    var _ofNow = _pick(P.outfit, cfg.of|0);
    if(id > 0 && (cfg.of|0) > 0 && _ofNow && (_ofNow.lockHair || _ofIsWhole(_ofNow, cfg.body))){   /* ★ v4.78.0 整張式套裝亦鎖髮 */
      alert(_avT('此套裝的頭髮與服裝相連,暫不支援更換髮型(先換其他套裝再換髮型喔)',
                 '這套衣服的頭髮跟衣服連在一起,先不能換髮型;先換別套衣服再換喔!'));
      return;
    }
    cfg.hh = id;
    if(id > 0){ cfg.ofHead = 0; }
    cfg.full = 0; cfg.headf = 0;
  } else {
    cfg[_AV_CFG_KEY[cat]] = id;
  }
  _avSfx('select');
  _avRefreshPreview(); _avRenderOpts();
};
window._avatarSetQuote = function(i){
  window._avatarLocalCard.q = i;
  _avSfx('select');   /* ★ v4.64.0 需求6 */
  _avRenderOpts();
};

/* ★ v4.55.1 — 是否已有任何髮型素材(供髮色提示判斷) */
function _avatarAnyHairImg(){
  for(var i=0;i<P.hair.length;i++){
    if(P.hair[i].fImg || P.hair[i].bImg) return true;
  }
  return false;
}

window._avatarSaveClick = function(){
  _avSfx('confirm');   /* ★ v4.64.0 需求6:確認音效 */
  /* ★ v4.83.0 儲存造型後立即重刷「主角英雄立繪」(hero_db.js 的 HERO_IMGS)，
   *   讓圖鑑/戰鬥卡/編組馬上看到新造型。函式不存在就静默跳過。 */
  try{ if(typeof window._lxpsProtagPortraitRefresh === 'function') window._lxpsProtagPortraitRefresh(); }catch(_ePp){}
  var btn = document.getElementById('_av-save-btn');
  if(btn){ btn.disabled = true; btn.textContent = '⏳ ' + _avT('儲存中…','存檔中…'); }
  window._avatarSaveToCloud().then(function(ok){
    if(!btn) return;
    /* ★ v4.79.0 甲案:若存檔前把未解鎖預覽脫掉了,明確告訴玩家(不然會以為存壞了) */
    var _sp = window._avLastStripped;
    if(_sp && _sp.length){
      try{ alert(_avT('還沒解鎖的部件不能儲存,已經幫你脫下來囉(' + _sp.join('、') + ')。完成解鎖條件後就能永久穿上!',
                      '還沒解鎖的東西不能存,已經幫你脫下來了(' + _sp.join('、') + ')。拿到之後就能一直穿囉!')); }catch(_eA){}
      window._avLastStripped = [];
    }
    btn.textContent = ok ? ('✅ ' + _avT('已儲存!','存好了!')) : ('✅ ' + _avT('已存本機(雲端稍後重試)','先存在平板上囉'));
    setTimeout(function(){
      if(btn){ btn.disabled = false; btn.textContent = '✅ ' + _avT('確認儲存','確認存好'); }   /* ★ v4.64.0 新標籤 */
    }, 1800);
  });
};

/* ════════════════════════════════════════
 * 7. 名片(自己預覽 / 好友查看共用)
 *    data = { name(顯示名), card(avatarCard) }
 * ════════════════════════════════════════ */
window._avatarOpenCard = function(name, card){
  var old = document.getElementById('_avatar-card-modal');
  if(old) old.remove();
  card = (card && card.cfg) ? card : { cfg: window._avatarDefaultCfg(), q: 0 };
  /* ★ v4.55.1 記住參數:body 染色完成後可重繪名片 */
  window._avLastCardArgs = [name, card];
  var qi = (typeof card.q === 'number' && card.q >= 0 && card.q < window.AVATAR_QUOTES.length) ? card.q : 0;

  var wrap = document.createElement('div');
  wrap.id = '_avatar-card-modal';
  wrap.style.cssText = 'position:fixed;inset:0;z-index:20001;display:flex;align-items:center;justify-content:center;background:rgba(0,0,10,0.72);font-family:"M PLUS Rounded 1c","Nunito",sans-serif;';
  wrap.onclick = function(e){ if(e.target === wrap) window._avatarCardClose(); };   /* ★ v4.62.0 走統一關閉(還原 BGM) */
  wrap.innerHTML =
    '<div style="width:min(92vw,380px);background:linear-gradient(160deg,#20184a,#141028);border:2.5px solid rgba(140,200,255,0.65);border-radius:20px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,0.7),0 0 30px rgba(120,180,255,0.25);">'
    + '<div style="padding:10px 18px;background:linear-gradient(to right,rgba(60,90,180,0.55),rgba(120,60,180,0.55));display:flex;justify-content:space-between;align-items:center;">'
    + '<span style="font-size:17px;font-weight:900;color:#d4ecff;letter-spacing:1px;">📇 ' + _avT('冒險者名片','冒險名片') + '</span>'
    + '<button onclick="_avatarCardClose()" style="background:none;border:none;color:#ff9a9a;font-size:20px;font-weight:900;cursor:pointer;font-family:inherit;">✕</button></div>'   /* ★ v4.62.0 統一關閉(還原 BGM) */
    + '<div style="display:flex;align-items:center;justify-content:center;padding:10px;background:radial-gradient(circle at 50% 40%,rgba(120,160,255,0.16),transparent 70%);">'
    + '<div style="width:220px;aspect-ratio:7/10;">' + window._avatarRenderSVG(card.cfg, null, true) + '</div></div>'   /* ★ v4.61.0 名片=上半身特寫(戰鬥卡片預覽圖) */
    + '<div style="padding:4px 20px 18px;text-align:center;">'
    + '<div style="font-size:21px;font-weight:900;color:#ffe9b8;letter-spacing:1px;">' + _avEsc(name || _avT('神秘旅人','神祕人')) + '</div>'
    + '<div style="font-size:13px;color:#8ad4ff;font-weight:800;margin-top:2px;">' + _avT('✦ 異界旅人 ✦','✦ 從別的世界來的 ✦') + '</div>'
    + '<div style="margin-top:10px;padding:10px 12px;background:rgba(0,0,10,0.4);border:1.5px solid rgba(255,210,140,0.4);border-radius:12px;font-size:14.5px;color:#ffe9cc;line-height:1.5;">💬 ' + _avEsc(window.AVATAR_QUOTES[qi]) + '</div>'
    + '</div></div>';
  document.body.appendChild(wrap);

  /* ★ v4.62.0 需求1:名片專屬 BGM(自訂角色名片.m4a·audio#bgm-avatar-card 在 index.html 註冊):
   *   開名片 → 記住原本在播的 BGM → bgmFadeTo 切入名片曲;關名片(_avatarCardClose)→ 淡回原曲。
   *   染色重繪 _avatarCardRerender 走 old.remove() 直接重開 → 名片曲已在播即跳過不重起(不斷音)。 */
  try{
    var _cb = document.getElementById('bgm-avatar-card');
    if(_cb && typeof bgmFadeTo === 'function' && _cb.paused){
      var _prev = null;
      var _all = document.querySelectorAll('audio[id^="bgm-"]');
      for(var _bi = 0; _bi < _all.length; _bi++){
        if(!_all[_bi].paused && _all[_bi].id !== 'bgm-avatar-card'){ _prev = _all[_bi].id; break; }
      }
      window._avCardPrevBgm = _prev;
      window._avCardStartedBgm = true;   /* ★ v4.63.1 — 名片曲由本次開名片啟動(關名片才需還原) */
      try{ _cb.volume = 0; var _pw = _cb.play(); if(_pw && _pw['catch']) _pw['catch'](function(){}); }catch(_eW){}   /* ★ v4.63.1 — iPad 首播解鎖:點擊授權內先同步 play */
      bgmFadeTo('bgm-avatar-card', 500);
    } else {
      window._avCardStartedBgm = false;  /* ★ v4.63.1 — 工房曲已在播,名片不接管 BGM */
    }
  }catch(_e){}
};

/* ★ v4.62.0 — 名片統一關閉:收視窗 + BGM 淡回原曲(原本沒在播 BGM 則直接停) */
window._avatarCardClose = function(){
  var el = document.getElementById('_avatar-card-modal');
  if(el) el.remove();
  try{
    var _cb = document.getElementById('bgm-avatar-card');
    if(_cb && !_cb.paused && window._avCardStartedBgm){   /* ★ v4.63.1 — 只有名片自己啟動的曲才由名片收尾(工房曲在播時不誤停) */
      if(window._avCardPrevBgm && typeof bgmFadeTo === 'function'){ bgmFadeTo(window._avCardPrevBgm, 500); }
      else if(typeof bgmStop === 'function'){ bgmStop(); }
    }
  }catch(_e){}
  window._avCardPrevBgm = null;
  window._avCardStartedBgm = false;
};

window._avatarPreviewCard = function(){
  var uid = window._gUserId || '';
  var name = '';
  try{ name = localStorage.getItem('lxps_nickname_' + uid) || ''; }catch(_e){}
  window._avatarOpenCard(name || _avT('我的主角','我的主角'), window._avatarLocalCard);
};

/* ★ v4.55.1 — 染色完成後,名片若開著就用同參數重繪(拿到染後圖) */
window._avatarCardRerender = function(){
  try{
    if(document.getElementById('_avatar-card-modal') && window._avLastCardArgs){
      window._avatarOpenCard(window._avLastCardArgs[0], window._avLastCardArgs[1]);
    }
  }catch(_e){}
};

/* 好友名單用:傳入好友 players doc(fd)與顯示名 → 開名片 */
window._avatarOpenFriendCard = function(label, fd){
  /* ★ v4.55.0 造型開關守門(雙保險;好友卡片 📇 按鈕本身已條件渲染) */
  if(typeof window._avatarGateAllowed === 'function' && !window._avatarGateAllowed()){
    alert(_avT('冒險者名片功能測試中,即將開放,敬請期待!','名片功能快開放了,再等等喔!'));
    return;
  }
  var card = (fd && fd.avatarCard && fd.avatarCard.cfg) ? fd.avatarCard : null;
  if(!card){
    window._avatarOpenCard(label, null);
    return;
  }
  window._avatarOpenCard(label, card);
};

/* ════════════════════════════════════════
 * 8. 開放開關 _AVATAR_ADMIN_ONLY(單一開關;v5.19.0 起 false = 全員可見,改 true 則僅管理員)
 *    - 入口按鈕(#adv-avatar-btn)靜態 HTML 預設 display:none,
 *      由 _avatarRefreshEntryVisibility 於登入後依開關判定是否顯示
 *    - 好友卡片 📇 按鈕:渲染時同開關判定(index.html _renderFriendPanelImpl 內)
 *    - _avatarOpenPanel / _avatarOpenFriendCard 開頭雙保險守門
 * ════════════════════════════════════════ */
/* ★ v5.19.0(2026-08-08·老師指示)—— 自訂主角系統隨主線劇情「正式開放」:閘門改 false,全員可見。
 *   (主線序章會開造型工房,兩系統為一體,依 v4.86.0 設計兩旗標同輪切換)
 *   連動全自動:關卡頁 👤 我的主角鈕/好友 📇 名片鈕全員顯示、遊戲指引「我的主角」章自動出現。
 *   舊值備查(誤刪是大忌):window._AVATAR_ADMIN_ONLY = true; */
window._AVATAR_ADMIN_ONLY = false;

window._avatarGateAllowed = function(){
  if(window._AVATAR_ADMIN_ONLY !== true) return true;
  return (typeof window._isAdminUser === 'function' && window._isAdminUser());
};

window._avatarRefreshEntryVisibility = function(){
  try{
    var btn = document.getElementById('adv-avatar-btn');
    if(!btn) return;
    btn.style.display = window._avatarGateAllowed() ? '' : 'none';
  }catch(_e){}
};

/* 登入後 _isAdminUser 才可用 → 啟動後輪詢 30 秒內判定(20 次 × 1.5s) */
(function(){
  var n = 0;
  var t = setInterval(function(){
    n++;
    try{ window._avatarRefreshEntryVisibility(); }catch(_e){}
    if(n >= 20) clearInterval(t);
  }, 1500);
})();

/* 啟動時載一次本機資料(供名片/未來主線使用) */
try{ window._avatarLoadLocal(); }catch(_e){}

/* ★★ v4.79.0 需求2 修正①③ — 兩張 GM 雲端表:啟動先用本機快取墊底,登入完成後主動拉一次雲端。
 *   這樣「沒開過造型工房」的玩家(名片/好友名片牆/主線 set_card)也吃得到管理員設的預設位置與尺寸,
 *   同時消掉開工房那 0.3~1 秒的上鎖空窗期。拉回後若工房正開著 → 立即重繪預覽與選項區。 */
try{ window._avatarLoadTablesFromLS(); }catch(_e){}

window._avatarBootSyncTables = function(){
  if(!window._fbDb || !window._fbFns) return Promise.resolve(false);
  var jobs = [];
  try{ jobs.push(window._avatarLoadGmLocks()); }catch(_e1){}
  try{ jobs.push(window._avatarLoadPartDefaults()); }catch(_e2){}
  try{ jobs.push(window._avatarLoadPieceMeta()); }catch(_e3){}   /* ★ v4.95.0 */
  return Promise.all(jobs).then(function(){
    try{ window._avatarCacheTables(); }catch(_eC){}
    /* 工房正開著才重繪(名片/好友牆是開啟當下才渲染,拉回時通常還沒開,不必動) */
    try{
      if(document.getElementById('_avatar-panel')){
        try{ _avRefreshPreview(); }catch(_eR){}
        try{ _avRenderOpts(); }catch(_eO){}
      }
    }catch(_e3){}
    return true;
  })['catch'](function(){ return false; });
};

/* 等 Firebase 就緒(登入完成)→ 拉一次即停;30 秒內判定(20 次 × 1.5s,與入口顯示輪詢同節奏) */
(function(){
  var n = 0, fired = false;
  var t = setInterval(function(){
    n++;
    if(!fired && window._fbDb && window._fbFns){
      fired = true;
      try{ window._avatarBootSyncTables(); }catch(_e){}
      clearInterval(t);
      return;
    }
    if(n >= 20) clearInterval(t);
  }, 1500);
})();

/* ★ v4.64.2 素體/部件圖快取自清(根治頑固快取):同名覆蓋素材後即使圖 URL 帶 ?v= 破快取,
   個別裝置的 Service Worker ASSET_CACHE 仍可能頑固命中舊圖(v4.64.1 事件:boy/kidboy 舊素體卡快取·
   girl/kidgirl 恰為新圖 → 只有一半更新)。本段在 avatar_db 版本升級時,主動刪除 ASSET_CACHE 內所有
   avatar_parts 圖條目,強制下次重抓最新素材(不再依賴 SW/CDN 是否尊重 query 當 cache key)。
   用 localStorage 標記本版已清·不重複·caches 不存在或失敗一律靜默(舊 iPad Safari 相容) */
try{
  if(typeof caches !== 'undefined' && caches.keys){
    var _apVer = window.AVATAR_DB_VERSION || '';
    var _apKey = 'lxps_avatar_asset_purged_ver';
    var _apLast = null;
    try{ _apLast = localStorage.getItem(_apKey); }catch(_e){}
    if(_apLast !== _apVer){
      caches.keys().then(function(_names){
        var _jobs = [];
        _names.forEach(function(_cn){
          if(_cn.indexOf('assets') === -1) return;   /* 只動 ASSET_CACHE(lxps-assets-*)·不碰 SHELL_CACHE */
          _jobs.push(caches.open(_cn).then(function(_cache){
            return _cache.keys().then(function(_reqs){
              _reqs.forEach(function(_req){
                if(_req && _req.url && _req.url.indexOf('avatar_parts/') !== -1){
                  _cache.delete(_req);   /* 刪所有素體/頭飾/髮型/套裝/眼鏡等部件圖快取條目 */
                }
              });
            });
          }));
        });
        return Promise.all(_jobs);
      }).then(function(){
        try{ localStorage.setItem(_apKey, _apVer); }catch(_e){}
      }).catch(function(){});
    }
  }
}catch(_e){}

})();
