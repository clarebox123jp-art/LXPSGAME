/* ============================================================================
 * 🏝 像素荒島求生記 — 資料表(minigame/minigame_island_db.js)
 * ============================================================================
 * ★ v1.149.0(2026-09-14・老師在「🎨 造型工房(GM)」調好後貼回聊天室的「📋 複製設定值」輸出)—
 *   D.LAYER_ADJ 全表改為老師這次微調過的值(髮型改為個別正/背/側三向專屬微調 @0/@1/@2,取代 v1.29.0 的全表 1/1/0/0 舊預設)；
 *   D.CREATE_DEFAULT 補上遺漏的 clothC:0 欄位(v1.138.0 新增的服裝染色欄位，舊表忘了加，匯出/寫入格式現在對齊)。
 *   對應 minigame_index.html v1.148.0(script src 的 ?v= 快取破壞字串同步 bump)。
 * ★ v1.28.0(2026-09-13・老師三項需求之①「先做劇情、豐富的主角內心對白(各種情境、反應,頭上對話泡泡)、豐富的操作互動音效」)—
 *   ①新增 D.MONO:主角內心話資料表,37 種情境共 100+ 句(每天/天氣/體力/背包/探索/採集/建造/成長/戰鬥/夜襲/地下層/朋友/離島),
 *     附冷卻 cool、停留時間 dur 與優先權 pri;index 端以 islMono(key) 在角色頭上冒泡泡(沿用 AP 泡泡同一套 DOM/CSS)。
 *   ②新增 D.SFX_MAP:30 種操作事件 → 既有 sfx id 的對照表(刻意只引用已存在的 54 支音效,不新增任何音檔 ⇒ 上傳即生效)。
 *   ③D.STORY 新增 chapters(8 段里程碑劇情,第一次達成才播、永不重播)與 notes(阿川的紙條 5 張,散落各區)。
 *   ④D.LAYER_ADJ 的 hair_boy_h1/h2/h3 依老師已上傳的新圖(刺蝟短髮/西瓜皮/捲毛蓬鬆)逐格重量,改回 1/1/0/0(舊值是舊髮型圖量的,會把新髮型縮小又上推)。
 *   對應 minigame_index.html v1.132.0。
 * ★ v1.27.0(2026-09-13・老師需求③)— 武器外觀分 5 階段(Lv1~4 / 5~9 / 10~14 / 15~19 / 20),新增 30 個 D.IMG.wp_* 圖鍵;全部選配,缺圖自動退回上一階、再缺退 emoji ⇒ 一張都還沒生成也不會壞。對應 minigame_index.html v1.131.0。
 * ★ v1.26.0(2026-09-13・老師:GM 要能調整頭髮和衣服的尺寸與座標,如同造型工房)— 新增 D.LAYER_ADJ:24 張分層造型圖各自的尺寸(sx/sy)與座標(dx/dy)修正值,並附一組用實際輪廓量測自動擬合出來的預設值(衣服 c1~c3 原本比基底身體大 1.3~1.6 倍把整顆頭吃掉、髮型假髮頭圍偏大且少女基底頭頂高 5px 導致瀏海壓到眼睛)。index 端 islLyGeo() 依本表換算 background-size/background-position,GM 可在「🎨 造型工房(GM)」即時微調並複製設定值回填本表。對應 minigame_index.html v1.128.0。
 * ★ v1.25.0(2026-09-13・老師七項:休息分頁/AP0泡泡/營地泡泡/存檔回饋/日曆/建造等待時間/武器20級)— 新增 BUILD_SECS(每棟建築的真實施工秒數)+ BUILD_SECS_DEFAULT;WEAPON_MAX_LV 5 → 20,新增 WEAPON_XP_NEED(每級所需熟練值)、WEAPON_XP_WIN(打贏一隻的基礎熟練值)、WEAPON_UP_TIER(五個階段的專屬升級素材,越後面越需要後期資源)。對應 minigame_index.html v1.125.0。
 * ★ v1.24.0(2026-09-13・老師四項:HUD 縮一行/視窗免捲動/採集題庫 200 題/創角圖層對齊)— D.QUIZ.gather 由 15 題擴充為 200 題(主題:採集各種有用的自然資源——植物構造與部位、種子傳播、樹木與木材、纖維與編織、水資源與淨水、岩石礦物與土壤、菇類與保存、海邊與潮間帶資源、台灣生態與物種、野外辨識、動物性資源、槓桿滑輪等省力原理、永續採集原則;不必與當前採集物有關)。出題順序控制在 minigame_index.html 的 islQuizPick:第一輪照本表順序 200 題不重複出完,第二輪起依 seed(uid|actId|輪次) 重新洗牌,選項每題即時打亂。對應 minigame_index.html v1.124.0。
 * ★ v1.23.0(2026-09-13・老師「繼續」)— DUNGEON.intro 改寫(地下層改回合制戰鬥,守墓石像共振題);其餘零改動。對應 minigame_index.html v1.122.0。
 * ★ v1.22.0(2026-09-13・老師四項:通關稽核/回合制遇敵戰鬥/多樣武器/圖片清單)— ①通關稽核:「🍃 大葉」全島沒有任何來源(帳篷/水桶架/床都要)→ 森林新增每日資源點「月桃葉叢」(gives leaf,node_bigleaf 圖選配)+ 沙灘林投採集附帶 +1 大葉(spawn.bonus)+ 森林撿取物加 leaf;②MON_BT(9 種魔物戰鬥數值/掉落)+ ENC(11 區踩地雷式遇敵點:每日 n 個、from 第幾天起、魔物池)+ BT(戰鬥常數:徒手攻擊/防禦/逃跑/智取/魔物成長/打贏科技點上限)+ STORY.firstBattle;③WEAPONS 6 種(棍棒/石斧 徒手可做;長槍/弓箭/錘/迴力鏢需製作台)各有 atk/def/甜蜜點寬度/先手/暴擊倍率/段數/暈眩率、製作藍圖 parts、升級材料 up,WEAPON_MAX_LV=5;QUIZ.weapon 8 題;④IMG 新增 bt_p_*(主角 5 態×2)/bt_m_*(9 魔物×5 態)/wp_*(6 武器)/node_bigleaf,全部選配缺圖自動退回。對應 minigame_index.html v1.121.0。
 * ★ v1.21.0(2026-09-13・老師四項)— ACTS.gather.n「採集植物」→「採集」;漂流木/礁岩碎石改用專屬圖鍵 node_drift/node_beachrock(island_node_drift.png/island_node_beachrock.png,缺圖退 emoji);7 道料理 ITEMS.img 接 res_d_<id>(island_res_d_*.png);12 種裝飾加 img:deco_<id>(island_deco_*.png);皆為選配,圖上傳即生效。
 * ★ v1.20.0(2026-09-13・老師七項)— ①SHOP.sell 品質倍率改 ★ ×1、★★ ×2、★★★ ×3(index islSellTake)③沙灘新增「漂流木」(gives wood)與「礁岩碎石」(gives stone)兩種每日資源點 + 撿取物加 wood/stone(遊戲初期營火要木 5 石 3,舊版沙灘只出纖維/野果,森林又要營火才開 → 死鎖)④AP 基礎 10、各活動 AP 不同(ACTS.ap:採集/捕魚/打撈/生火/烹飪/播種 1,伐木/採石/建造/馴養/鋪水道/研究/製作 2)+ AP_EXTRA 清單(上課/工程修復/地下層)⑤採集 QTE 依資源分輕/中/重(GATHER_FORCE:輕=野果/野菇/葉/草藥/種子/羽毛/貝殼/小石;重=木材/石頭/鐵礦/水晶/遺物;其餘中)⑥AP 用完的角色泡泡 TIRED_LINES
 * ★ v1.19.0(2026-09-13・老師六項)— ①島名詞庫擴充:ISLAND_ADJ 20→60、ISLAND_NOUN 18→60(60×60=3600 種組合,創角/改名改為兩個可捲動下拉選單+自由輸入) ②STAT_MAX 20→50、新增 SKILL_MAX=50(技能等級上限) ③IMG 表新增分層造型 24 張(膚色×4 基底身體 base_<body>_s0~3 / 髮型×4 hair_<body>_h0~3 / 服裝×4 cloth_<body>_c0~3,皆 768×384、6 欄×3 列 128px 格;缺圖自動退回既有整張 sheet),對應 minigame_index.html v1.116.0。
 * ★ v1.18.0(2026-09-13・老師兩批需求)— 11 區 SCENE.mask 依場景圖重建障礙(巨石/樹木/崖壁 '#',固定點強制可走,BFS 驗證 0 退步);ZONES.map 依 island_map_base.jpg 實圖重新標位。對應 minigame_index.html v1.115.0。
 * ★ v1.17.0(2026-09-12・老師「一先做」=好友營地唯讀畫面)— 名片公開欄位常數 COOP_BOARD_PUB/COOP_DECO_PUB(訪客參觀營地:看擺設、讀留言板、留言給島主)。對應 minigame_index.html v1.114.0。
 * ★ v1.16.0(2026-09-12・老師四項修正:主角外觀改用像素圖/移動左右鏡像反了/水域全面禁止進入/採集簡化+QTE放大圖/字體放大改用中黑體)— 重畫 valley 遮罩+8 個資源點位移,BFS 驗證 11 區全數可達;對應 minigame_index.html v1.109.0。
 * ★ v1.15.0(2026-09-12・老師三項:好友連線合作/無人島命名/記憶傳承檔案位置)— 無人島命名(ISLAND_ADJ×ISLAND_NOUN 隨機組合)常數;好友連線合作(拜訪好友的島/邀請來自己的島,最多 4 人,離線自動變 NPC)常數 COOP_MAX/COOP_HEARTBEAT_SEC/COOP_STALE_SEC/COOP_GONE_SEC。對應 minigame_index.html v1.108.0。
 * ★ v1.14.0(2026-09-12・老師「繼續完成荒島求生」)— 📋 營地留言板常數 BOARD_MAX/BOARD_TEXT_MAX + 📜 阿獺委託板 QUEST(perDay/pool 24 種含 need 條件與阿獺科學小語/hardGive/MS 里程碑/intro/thanks)。對應 minigame_index.html v1.107.0。
 * ★ v1.13.0(2026-09-12・老師「請繼續」,裁定 R=自由創角、S=訪客島獨立存檔不可匯入 已確認)— 好友信箱資料:MAIL_GIFT_ITEMS(可送資源白名單)、MAIL_QTY_MAX、MAIL_NOTE_MAX。對應 minigame_index.html v1.106.0。
 * ★ v1.12.0(2026-09-12・老師四項:場景懶載入/首頁完整安裝鈕/raid+raid2 輪流/帆船結局)— BUILDINGS.ship(最終目標,tech:30、needZone volcano、noUpgrade、final)、BUILD_ORDER +ship、IMG bld_ship/ending_sail、STORY.shipBuilt/endingHome、ENDING(結局文案與節奏)、LOG_MAX(回憶紀錄上限)。對應 minigame_index.html v1.105.0。
 * ★ v1.11.0(2026-09-12・老師「甲乙丙全做」)— 甲:MONSTERS 4→8(黏泥怪/火精/石化蛇/雷精,各綁科學概念,from=出現天數,每隻加 q 一題)、DEF_TOOLS 4→8、DEF_STAT_BONUS(四維加成)、DEF_BITE_HP、瞭望台 tower 建築;乙:DUNGEON(遺跡地下層 3 層+守墓石像 boss);丙:FRIEND_MAX/FRIEND_HELPERS/FRIEND_HIT_SEC、STORY.friendWatch/towerFirst;IMG +6、CODEX +5(57→62)。對應 minigame_index.html v1.104.0。
 * ★ v1.10.0(2026-09-12・老師「場景幫我壓縮成 JPG」)— 11 區場景 + 大島地圖 + 營地日/夜 共 14 張改讀 .jpg(全部無透明,品質 85,71 MB → 10 MB);mgPicUrl 自帶副檔名不補 .png。對應 minigame_index.html v1.102.0。
 * ★ v1.9.0(2026-09-12・第二批 35 張圖上線)— 依實際場景圖重校 5 區遮罩(river 淺水帶改貼畫中溪流+魚群池改到水上、rock 下半海域補 ~/深水 #、grass 小池塘、cave 依畫中洞室重繪、lake 淺水環擴到畫中湖岸);seed 圖接上。對應 minigame_index.html v1.101.0。
 * ★ v1.8.0(2026-09-12・老師三項需求)— WEATHER(晴/毛毛雨/颱風)、STORY.typhoon/rainFirst;台灣化:SCENE 各 label、ITEMS(野菇/小米/野菇湯/小米餅)、ANIMALS/ANIMAL_CARDS、CODEX 全部 57 筆重寫為台灣物種、阿獺改歐亞水獺、訓練師改陸蟹/台灣黑熊/領角鴞。對應 minigame_index.html v1.100.0。
 * ★ v1.7.0(2026-09-12・P4-b)— 新增 TRAINERS(四位動物訓練師)、QUIZ.train_dex/mov/pow/wit(各 5 題)、SCENE.<zone>.trainer、IMG.npc_*、圖鑑 +4。對應 minigame_index.html v1.99.0。
 * ★ v1.6.0(2026-09-12・P4-a)— 新增 SHOP(阿獺雜貨鋪買/賣表、擴格階梯價、每日特價)、CODEX/CODEX_CATS/CODEX_ALIAS/CODEX_PICK/CODEX_MS(自然圖鑑 53 筆)、
 *   3 種 shop:true 商店限定裝飾、IMG.npc_otter。對應 minigame_index.html v1.98.0。
 * ★ v1.0.0(2026-09-12・P1 骨架首版)— 對應 minigame_index.html v1.90.0。
 *   本檔只放「資料」:區域表／可行走遮罩／資源候選錨點／活動與題庫／建築表／起步風格模板／
 *   劇情與新手教學／素材檔名清單。所有邏輯在 minigame_index.html 的 isl* 函式群(window.ISL 狀態)。
 *   規格權威=《像素荒島求生記_設計書_v9.md》。ES5 only(小遊戲鐵律)。
 *   ⚠ 上傳順序:minigame_db.js → minigame_island_db.js(本檔)→ minigame_sw.js → minigame_index.html。
 * ---------------------------------------------------------------------------
 * 可行走遮罩(mask)規格(設計書 20.1):每區 32 欄 × 24 列字串,一格 = 64px(場景 2048×1536)。
 *   '#' 牆／不可走   '.' 可走   '~' 淺水(可走但慢 60%)
 * 資源候選錨點(spawn,設計書 25.2):{x,y} 格座標;候選數 ≥ 需要數 ×2;程式以 seed=hash(uid+day+zone)
 *   洗牌取 n 個、距離 < minGap 的跳過;生成結果不存雲端,只存當日已採索引 zones[id].daily.taken。
 * ============================================================================ */
window.ISL_DB = (function(){
  'use strict';

  var D = {};
  D.VER = 'v1.667.0';   /* ★ v1.567.0 補 21 個物品圖(頭目喚醒鈴、小昆蟲、19 種夥伴進化食材) */ void 'v1.566.0';   /* ★ v1.566.0 小木屋五張房間圖改 WebP(9.4MB→1.1MB,尺寸 1600×1000 不變) */ void 'v1.552.0';   /* ★ v1.552.0 本檔未改內容,只跟 sea_db(D.FG2 新通行格與前景)同步版號 */ void 'v1.548.0';   /* ★ v1.548.0 本檔未改內容,只跟 sea_db(進化食物尋寶掉率 25%)同步版號 */ void 'v1.547.0';   /* ★ v1.547.0 裝飾品製作配方 D.DRESS_COST */ void 'v1.544.0';   /* ★ v1.544.0 本檔未改內容,只跟 sea_db(D.FG 前景遮蔽)同步版號 */ void 'v1.542.0';   /* ★ v1.542.0 檔尾 D.DRESS_SLOTS/D.DRESS/D.DRESS_RULE(裝飾打扮)+公告 */ void 'v1.539.0';   /* ★ v1.539.0 進化食物小怪 10%、頭目 75% */ void 'v1.530.0';   /* ★ v1.530.0(2026-12-04・老師「荒島寵物進化分支」)— 本檔實質異動:檔尾 D.PET_EVO/PET_EVO_RULE/PET_EVO_PFX、D.DIET.nurse、19 種進化食物 D.ITEMS evo_*(賣 250)、幼年期圖 D.IMG bt_pet_<種類>_cub_<姿勢>、D.LOG 一筆 */   void 'v1.456.0';   /* ★ v1.456.0(2026-11-25・老師「飯桌坐下好怪」「坐的方向跟椅子不同,都要檢查修正」「物品包新增食物類標籤」)— 本檔實質異動:檔尾 D.DECO_ACT 修正(椅子朝左、長餐桌坐椅子+遮擋框 fcv、小木桌坐樹墩、書桌/梳妝台/風琴改站著互動)+ D.LOG 一筆 */
  void 'v1.455.0';   /* ★ v1.455.0(2026-11-24・老師「荒島新增飢餓值」)— 本檔實質異動:檔尾新增 D.HUNGER/HUNGER_STAGE/FOOD_GRP/FOOD_FULL/PET_NO_FOOD/DIET/PET_DIET、新物品 🐛 bug(ITEM_ORDER/SHOP.sell/4 區 pick)、D.SK_HUN_PATCH 改 10 個天賦節點效果與說明、D.LOG 一筆 */
  void 'v1.454.0';   /* ★ v1.454.0(2026-11-24・老師「主角與營地裝飾互動」)— 本檔實質異動:檔尾新增 D.DECO_ACT(營地裝飾互動表)+ 坐/躺動作圖 24 張圖鍵 + D.LOG 一筆 */
  void 'v1.399.0';   /* ★ v1.399.0(2026-10-18・老師「荒島求生新增尋寶系統」)— 本檔實質異動:檔尾新增 D.TREASURE(全部數字)/D.TREASURE_COL(11 件收藏品,同時登記為室內裝飾 D.DECOS)/D.TOOLS 自製羅盤(needZone:'cave')/D.IMG 24 張尋寶圖＋點擊星星.gif;D.STATS 四維、5 隻寵物天賦、4 件配件、2 件防具、水晶風鈴的說明文字補上尋寶效果;D.LOG 一筆。 */   void 'v1.396.0';   /* ★ v1.396.0(2026-10-13)— D.STATS 腳程說明補上「走路/奔跑速度最多 +50%、野外少遇到魔物最多 −50%」(公式在 index islMoveBonus/islEncDodge) */  void 'v1.394.0';   /* ★ v1.394.0(2026-10-12・老師「智取改成不再是相同的回答,把原本的提示改成隨機情境(依天氣、晝夜、現場環境),讓玩家選擇正確的措施才會成功造成傷害」)— 本檔實質異動:檔尾新增 D.WIT_ZT(區域→環境標籤)/D.WIT_ZT_N/D.WIT_CAT(弱點類別名)/D.WIT_SC(86 題情境);D.LOG 一筆。D.WIT_HINT 保留不再讀取。 */
  void 'v1.393.0';   /* ★ v1.393.0(2026-10-11・老師「魔物包含 boss 受到相同的智取傷害,每次減為上次的 50%」「智取威力取決於巧思,設計合理公式避免太強」)— 本檔實質異動:D.BT 新增 OUTWIT_ATK0/OUTWIT_ATK_WIT/OUTWIT_HP_WIT/OUTWIT_HP_CAP/OUTWIT_BOSS_HP/OUTWIT_DECAY;D.STATS 巧思說明加「智取威力」;D.LOG 一筆。公式在 index islBtWitDmg。 */
  void 'v1.392.0';   /* ★ v1.392.0(2026-10-09)— 本檔實質異動:D.BLD_DMG(設施損壞分級)+ D.LOG 一筆;外島/遠洋星域資料在 sea_db。 */
  void 'v1.391.0';   /* ★ v1.391.0(2026-10-09・老師「倉庫堆滿的材料堆在背包中,新增一鍵賣出背包普通材料」)— 本檔實質異動:新增 D.SHOP.bulkSell 清單 + D.LOG 一筆。 */
  void 'v1.390.0';   /* ★ v1.390.0(2026-10-08・老師「第六章之後確認沒問題就先開到第八章」)— 本檔實質異動:終章 c8 目標「營地擴建到 Lv4」改成「圖鑑收錄 50 種」(營地最高只有 Lv3,D.CAMP_MAX_LV=3,原目標永遠完成不了,學生會卡在終章、也接不上外島篇);D.LOG 一筆。第六~八章開關在 index(ISL_CH6_OPEN)。 */
  void 'v1.386.0';   /* ★ v1.386.0(2026-10-07)— 本檔實質異動:D.BOSS_RULE.reward 新增 hpRef:80(頭目貝幣/經驗按 HP 比例放大的基準);D.ACCS 新增 4 件外島島主配件(sea:1)+圖鍵;新增 D.ACC_UP(配件強化)、D.BOSS_RULE.grow(頭目重生成長);蛇鱗手鏡 ailResP 75→50;D.SHOP.bossWake 100→200 貝幣;檔尾 D.LOG */   void 'v1.385.0';   /* ★ v1.385.0(2026-10-07)— 本檔實質異動:新增 D.FRIEND_BT(好友隊友戰鬥技能:可帶的特殊指令白名單/計量/觸發門檻);檔尾 D.LOG */   void 'v1.384.0';   /* ★ v1.384.0 本檔未改(外島夥伴新機制在 index/sea_db) */   void 'v1.383.0';   /* ★ v1.383.0(2026-10-06)— 本檔只有檔尾 D.LOG(好友互動正式開放稽核;修法在 index) */   void 'v1.382.0';   /* ★ v1.382.0(2026-10-05)—本檔實質異動:D.LOG_MAX 150→300、新增 D.LOG_DAY_KEEP/D.LOG_SKIP、D.ENDING.pri 新增日誌排序用低分項;檔尾 D.LOG */   void 'v1.381.0';   /* ★ v1.381.0(2026-10-05)—本檔實質異動:BUILDINGS.ship.baseK=2(營地帆船基本尺寸 ×2);D.ENDING 新增 feel(島嶼回顧感性話語)/feelSec/recapMax;檔尾 D.LOG */   void 'v1.380.0';   /* ★ v1.380.0(2026-10-04)— 本檔實質異動:D.ENDING 新增 pri(回憶精選打分表)/keyBld/memMin/memMax,maxSlides 28→30;檔尾 D.LOG */   void 'v1.379.0';   /* ★ v1.379.0(2026-10-04)— 本檔實質異動:新增 D.MON_TYPHOON(颱風天野外不出現的 6 種魔物);檔尾 D.LOG */   void 'v1.378.0';   /* ★ v1.378.0(2026-10-04)— 本檔實質異動:D.QUIZ gather/chop/quarry/fish/trash 各 +50 題(檔尾 IIFE 接在原題庫後面);檔尾 D.LOG */   void 'v1.377.0';   /* ★ v1.377.0(2026-10-04)— 本檔實質異動:D.SCENE.cave.pick.items 加入 silk(蛛絲)×2;PET_CMDS.sandwind cd 3→4(老師「海鷗冷卻改成4」);檔尾 D.LOG */   void 'v1.376.0';   /* ★ v1.376.0(2026-10-04)— 本檔實質異動:PET_CMDS 基礎冷卻調整(doubleclaw 1→2、sweepbill 2→3、shellwall 4→3、glowlight 6→5、cloudpounce 4→3);冷卻縮減三處說明文字改「最多縮短一半」(公式在 index 的 islPetCmdCd);檔尾 D.LOG */   void 'v1.375.0';   /* ★ v1.375.0(2026-10-04)— 本檔實質異動:D.PET_XP 新增 bossPerLv:4(頭目戰寵物經驗隨頭目等級成長);D.BOSS_RULE.ap 2→1;D.ITEMS/ITEM_ORDER 新增 boss_wake;D.SHOP.bossWake;檔尾 D.LOG */   void 'v1.363.0';   /* ★ v1.363.0(2026-09-30)— 隨 index 同步(營地按住物件名稱牌+白色輪廓光暈;本檔只新增 D.LOG 一筆) */   /* ★ v1.362.0(2026-09-30)— 本檔實質異動:主角圖鍵髮型 h<4→h<6、新增 walk_{g}_h{n} 走路整張圖鍵(對應老師 sprites.rar 40 張);檔尾 D.LOG */
  void 'v1.361.0';   /* ★ v1.361.0(2026-09-30)— 本檔僅版號與 D.LOG(跑跳真圖總開關在 index) */
  void 'v1.360.0';   /* ★ v1.360.0(2026-09-29)— 本檔僅版號與 D.LOG(營地造景重設位置鈕在 index);與 v1.359.0 co-op 心跳異動同一包交付 */
  void 'v1.359.0';   /* ★ v1.359.0(2026-09-29・老師「乙」)— 本檔實質異動:拜訪好友島 co-op 心跳 COOP_HEARTBEAT_SEC 6→15(每人每分鐘 10→4 次寫入,25 人整節課互訪從約 1 萬次降到約 4 千次)、COOP_STALE_SEC 18→45(維持 3 次心跳沒到才判離線變 NPC),COOP_GONE_SEC 600 不動;檔尾 D.LOG。 */
  void 'v1.355.0';   /* ★ v1.355.0(2026-09-27・老師「戰鬥圖片:我生成手持六種武器的姿勢圖,你把武器對齊在手上」,甲乙)— 本檔實質異動:新增 D.BT_WP { grip(6 把道具圖握把點/朝向/大小,PCA 量測初值), anchor.default(8 列×4 格起始錨點,待老師用 🗡 武器工房拖好後貼回覆蓋) };檔尾 D.LOG。對應 index v1.355.0、sw v1.355.0。 */   void 'v1.354.0';   /* ★ v1.354.0(2026-09-27・老師「在我上傳新圖之前,把你可以做的修正先處理好」)— 本檔實質異動:D.LAYER_ADJ 八款 hair_* 共 32 組值改等比(sx=sy,dy 重算,見該表註解);檔尾 D.LOG 一筆。對應 index v1.354.0(跑步正/背面壓扁修正)、sw v1.354.0。 */   void 'v1.352.0';   /* ★ v1.352.0(2026-09-26)— 本檔實質異動:老師「蜂蜜太難取得」⇒ 虎頭蜂兵掉蜂蜜 30%→50%、新增 D.HONEY_CHOP_P=0.25(伐木機率附帶蜂蜜);檔尾 D.LOG。 */
  void 'v1.351.0';   /* ★ v1.351.0(2026-09-26)— 本檔僅版號與 D.LOG(戰鬥暫停環境音在 index) */
  void 'v1.350.0';   /* ★ v1.350.0(2026-09-26)— 本檔僅版號與 D.LOG(營地長按/出口位置都在 index) */
  void 'v1.349.0';   /* ★ v1.349.0(2026-09-26)— 本檔實質異動:ACTS.gather.qualityHint 改寫(原文「果實會壓爛」,採葉子/花時不合);檔尾 D.LOG。 */
  void 'v1.348.0';   /* ★ v1.348.0(2026-09-26)— 本檔實質異動:D.PET_PIC_MUL.firefly 0.8→0.4(螢火蟲圖片縮小 50%);檔尾 D.LOG。 */
  void 'v1.347.0';   /* ★ v1.347.0(2026-09-26)— 本檔實質異動:D.CABIN.charDoorK 0.75→0.5625(屋內主角縮小 25%)、spd 1.25→1.67(走路快慢不變);檔尾 D.LOG。 */
  void 'v1.346.0';   /* ★ v1.346.0(2026-09-26)— 本檔實質異動:後院圖到位,D.CABIN 後院 walk/門座標依實圖調整;檔尾 D.LOG。 */
  void 'v1.345.0';   /* ★ v1.345.0(2026-09-26)— 本檔實質異動:左右房間改回現有圖 cabin_room_l/r(取消 l2/r2),門座標/門高依現有圖實量;檔尾 D.LOG。 */
  void 'v1.344.0';   /* ★ v1.344.0(2026-09-26)— 本檔實質異動:D.CABIN 加 charDoorK/spd 與每間房 walk/doors/doorH(小木屋室內可走動、門檻換房間),後面房間改「後院」,新圖鍵 cabin_room_l2/r2/yard(新檔名,舊圖當退路);檔尾 D.LOG。 */
  void 'v1.343.0';   /* ★ v1.343.0(2026-09-25)— 本檔實質異動:圖鑑 CODEX 空 img 補齊(料理→ITEMS 物品圖、野外魔物→bt_m_<k>_idle、研究 tech_<id>/解謎 pz_<區> 先登記圖鍵待上傳)+ D.LOG。對應 minigame_index.html v1.343.0。 */
  void 'v1.342.0';   /* ★ v1.343.0 舊版號備查(原本是 D.VER 指派) */   /* ★ v1.342.0(2026-09-25)— 本檔實質異動:D.DECO_FRONT(50 件裝飾正面圖)+ 對應 D.IMG deco_<id>_front 與 DECOS[].front、D.SHOP.daily.decoLimit=1(今日裝飾每天限購 1 件)、D.LOG。對應 minigame_index.html v1.342.0。 */
  void 'v1.341.0';   /* ★ v1.342.0 舊版號備查(原本是 D.VER 指派) */   /* ★ v1.341.0(2026-09-25)— 本檔僅版號同步 + D.LOG 一筆(物品包格子版面在 index)。對應 minigame_index.html v1.341.0。 */
  void 'v1.340.0';   /* ★ v1.341.0 舊版號備查(原本是 D.VER 指派) */   /* ★ v1.340.0(2026-09-25)— 本檔實質異動:D.PET_CMDS.sweepbill sleepP 20→50;D.PETS.spoonbill 天賦改群棲警戒(tal hitRallyP/hitRallySpdP/hitRallyCd);D.PETS.firefly 天賦冷光改 darkAtkP 15+darkDodgeP 15;D.LOG。對應 minigame_index.html v1.340.0。 */
  void 'v1.339.0';   /* ★ v1.340.0 舊版號備查(原本是 D.VER 指派) */   /* ★ v1.339.0(2026-09-25)— 本檔實質異動:D.LEGEND.minPets 8→15(傳說夥伴調查解鎖門檻)+ D.LOG。對應 minigame_index.html v1.339.0。 */
  void 'v1.338.0';   /* ★ v1.339.0 舊版號備查(原本是 D.VER 指派) */   /* ★ v1.338.0(2026-09-25)— 本檔僅版號同步 + D.LOG 一筆(解謎點字級在 index)。對應 minigame_index.html v1.338.0。 */
  void 'v1.337.0';   /* ★ v1.338.0 舊版號備查(原本是 D.VER 指派) */   /* ★ v1.337.0(2026-09-25)— 本檔僅版號同步 + D.LOG 一筆(iPad 版面/選單音效/生火標籤全在 index)。對應 minigame_index.html v1.337.0。 */
  void 'v1.336.0';   /* ★ v1.337.0 舊版號備查(原本是 D.VER 指派) */   /* ★ v1.336.0(2026-09-25)— 本檔實質異動:檔尾 D.MAKE_FEE / D.makeFee / D.makeTotal(製作貝幣單一真相)、阿獺商店全表依三原則重算(買材料=賣價×3、買成品≥自製成本×1.5)、D.decoPrice 下限、夥伴裝備價/賣價重算、D.LOG。對應 minigame_index.html v1.336.0。 */
  void 'v1.335.0';   /* ★ v1.336.0 舊版號備查(原本是 D.VER 指派) */   /* ★ v1.335.0(2026-09-25)— 本檔實質異動:①天賦 4 節點補閃避/防禦效果(敏捷 dodgeMs、慢活節奏 dodgeGoodMs、強健 guardCutP、止血 guardHealP)②檔尾 D.COMFORT_RULE(舒適度上限 100、同種裝飾遞減)+ D.COMFORT_TIERS 覆寫 ③檔尾 D.BOSS_RULE.grd + D.BOSS_GRD(10 頭目大絕招・重壓技,HP 50%/20% 固定施放)④D.WIT_HINT(智取提示小視窗)⑤D.LOG。對應 minigame_index.html v1.335.0。 */
  /* ★ v1.334.0(2026-09-25)— 本檔實質異動:D.BOARD_PHRASES(20 句小語)/BOARD_PICK_MAX/MAIL_GIFT_MATS/MAIL_GIFT_MAT_MAX/MAIL_GIFT_ONE_MAX + D.LOG。對應 minigame_index.html v1.334.0。 */
  /* ★ v1.333.0(2026-09-25)— 本檔實質異動:D.DECOS +50(含小木屋 cabin)、D.DECO_PRICE/decoPrice/decoSell、D.DECO_TAB_OUT、D.CABIN、D.SHOP.daily、D.PET_GEAR_PRICE(賣出半價)、D.PET_GEAR_IMG(圖檔名修正)、蜂蜜小陶罐 eff 改 healP:30、D.NIGHT_GLOW.deco +4、D.LOG。 */   /* ★ v1.332.0(2026-09-25・老師「荒島已知BUG都修復」)— 本檔實質異動:D.CROPS 名稱/收成量撞鍵修正(n→harvest)、D.IMG 重複 ending_sail 鍵刪除(值相同零行為差異;本檔至此 ES5 嚴格解析零警告)、D.LOG 一筆。 */   /* ★ v1.331.0 */   /* ★ v1.331.0(2026-09-25・老師「根據企劃書完成新的寵物和寵物專用裝備」)— 本檔實質異動:D.PET_CMDS +3(cloudpounce/bluebite/scalepowder)、D.PETS +3 位 🌈 傳說夥伴(cloudleopard/bluering/swallowtail,legend:true、get.how:'legend')、D.PET_ORDER +3、D.PET_RECRUIT_LEGEND、檔尾新增 D.MON_ST(魔物中毒/混亂參數)/D.LEGEND(三條科學調查任務)/D.PET_GEAR(10 件夥伴裝備)/PET_GEAR_FLAT/PET_GEAR_CAP、D.SHOP.buy 台灣檫樹苗、D.CODEX +3、D.BT_FX 新招特效、D.LOG 一筆。 */   /* ★ v1.330.0(2026-09-24・老師「森林首次進入提示只顯示一次」)— 本檔資料零改動,只有版號同步;修法全在 index.html 端(改讀既有的 ISL.flags.forestTold 存檔旗標)。 */   /* ★ v1.329.0(2026-09-24・老師「荒島線上人數顯示在大地圖左上角」)— 本檔資料零改動,只有版號同步;新增的 #isl-map-online/islOnlineCountFetch/islOnlineCountPaint 全在 index.html 端,沿用既有 presences 心跳集合與 scene 欄位,沒有新增任何資料表。 */   /* ★ v1.328.0(2026-09-24・老師多項:煌翅/蝗翅護符逃跑率+30%/完美閃避判定太微小數值稽核調整/蝠后與深淵影魔地圖交換+數值互換/武器防具鑲嵌按鈕移到右上)— 本檔實質異動:acc_locust escAdd 15→30;acc_bat leechP 6→20+dodgeMs 40→500+zone lake→cave;acc_shadow zone cave→lake;D.AFFIX.feather dodgeMs 50→150;D.ARMOR_ROUTE.light 80→200/heavy -40→-100;acc_thunder dodgeMs 80→150;D.BOSSES batqueen/abyssshadow 兩隻 zone 與 lv/atk/spd/crit 整組互換+技能台詞場景敘述互換;D.CODEX 兩隻 where 欄位互換。UI 按鈕移位邏輯全在 index.html 端。 */   /* ★ v1.327.0(2026-09-24・老師兩項:戰鬥特殊指令面板浮動不推擠版面/大冠鷲石虎台灣藍鵲天賦技能修正)— 本檔實質異動:3 隻寵物的 tal 與對應 D.PET_CMDS 技能數值改寫(eagle critP 8→20;leopardcat lowHpAtkP 20→50+doubleclaw mul 0.75→1;bluemagpie perAllyAtkP→atkStackP:5/atkStackCapP:30+flockrush hits 3→4/mul 0.5→0.7/cd 2→4),其餘(特殊指令面板定位、islPetDmgMul、islBtPartyTalTick 疊加邏輯)全在 index.html 端。 */   /* ★ v1.326.0(2026-09-24・老師五項:傷害數字拋物線彈出/暴擊重擊音效/護盾淡藍色+不堆疊/配件戴上鈕移到右上)— 本檔資料零改動,只有版號同步;全部邏輯與 CSS 都在 index.html 端(islBtFloat/mgBattleFloat/islDmgArc/.shieldup/6 處護盾 Math.max 不堆疊/islAccOpen 的 .tr-btn+.cb.tr)。 */   /* ★ v1.325.0(2026-09-24・老師兩項:治療型寵物自動施展技能智能行動/戰鬥受傷數字補上護盾與減傷%)— 本檔資料零改動,只有版號同步與 D.LOG 新增一筆;兩項邏輯全在 index.html 端(islBtIsHealCmd/islBtHealNeeded、islBtHurtUnit 的 _islHurtInfo 與 islBtHurtFloatText/islBtHurtFloat)。 */   /* ★ v1.324.0(2026-09-24・老師三項:天賦節點確認視窗維持星盤背景/多段攻擊傷害數字間隔0.3秒/野外小憩改全隊回滿+解狀態每天限一次)— D.SK_CMDS.CMD_REST 資料改寫:d 說明改為「全隊體力全滿、解除所有不利狀態(每天限用 1 次)」,新增 once:'day' 旗標;其餘天賦星盤確認彈窗與多段攻擊間隔邏輯全在 index.html 端(islSkPop/islBtAllyBasic/islBtPetCmd/islCmdDayUsed/islCmdDayMark)。D.LOG 新增 v1.324.0。 */   /* ★ v1.323.0(2026-09-24・老師「把所有提升屬性可以做的事情都寫完整」「腳程改跟跑步、逃亡有關」)— D.STATS 每維新增 how[] 練法清單;D.MOV_TRAIN 新增;ACTS/SKILLS 的 fish→dex、tame/ranch→wit;D.LOG 新增 v1.323.0。 */   /* ★ v1.322.0(2026-09-24・老師「許多 iPad 學生在大地圖點沙灘進不去,但可以進營地」)— 本檔資料零改動,只有版號同步與 D.LOG 新增一筆;根治(傳送點進場即被彈回大地圖)全在 index.html 端 islEnterZone/islNearCheck。本包以 v1.321.0(寵物平衡)三檔為基底疊加。 */   /* ★ v1.321.0(2026-09-24・老師六項寵物天賦/技能平衡修正)— ①領角鴞天賦改 blindOnHitP:40(攻擊時40%使目標失明,命中-50%,1回合);②櫻花鉤吻鮭天賦改 atkHealLowP:15(普攻順便治隊上血量最低者)+downHealAllP:60(自己倒下時全隊回60%HP,可復活倒下夥伴),技能 clearstream 改 healAll:40+regenAll:10(立即40%+3回合每回合10%);③五色鳥天賦改 basicHits:2(普攻2次)+cdCutOnHit:1(受傷時技能冷卻-1),技能 drumecho 改 skillSeal+dmgDownP:30(敵方全體1回合不能放技能且傷害-30%);④莫氏樹蛙天賦 rainHealP 25→100,並新增超額治療轉護盾(regenOverflowShield);⑤梅花鹿技能 reviveherb 改 healRevive:80(治療兼復活合一);⑥櫻花鉤吻鮭、五色鳥商店解鎖價格 180/160→500。12 個新/改效果鍵(blindOnHitP/atkHealLowP/downHealAllP/basicHits/cdCutOnHit/skillSeal/dmgDownP/healRevive/regenOverflowShield)的消費點全在 index.html。 */   /* ★ v1.320.0(2026-09-23・老師「我沒看到馴獸的星盤節點」)— 內容與 v1.318.0 完全相同,只換版號:v1.317.0/v1.318.0 的本檔從未上傳到 GitHub(線上一直是 v1.316.0),index 的 ?v= 同步換成 v1.320.0 讓已經快取到舊內容的平板改抓新網址。 */   /* ★ v1.318.0(2026-09-23・老師三項)— ①螢火蟲圖片不符自然科學 → 本輪只交付重生圖片提示詞,檔名沿用不變;②新增 D.PET_PIC_MUL 寵物圖片顯示倍率(梅花鹿 1.2、石虎/海鷗小白 0.9、莫氏樹蛙/螢火蟲 0.8),index 端 islPetPicMul 讀取;③D.PET_CMDS.dewmist(莫氏樹蛙 露水迷霧)regenAll 6→15,dur 3、cd 4 維持,d 說明同步;D.LOG 新增一筆。 */   /* ★ v1.317.0(2026-09-23・老師「荒島的天賦星盤新增馴獸專精路線,主要提升所有寵物各項能力和技能強化」)— D.SK_GALAXY 新增第 9 條星域 beast(🐾 馴獸專精,ang:-90);D.SK_NODES 129→145:中央新核心「馴獸之心」(pr:300,pa:-90,免前置)+ 馴獸星域 15 顆(獸力/心有靈犀/獸體/馴獸基本功/🔀猛獸本能 vs 守護本能/狂野連擊/療癒羈絆/🌟羈絆守護/萬獸共鳴/👑萬獸之王 mat:boss_tusk×2);D.SK_TITLES 新增 T_BEAST「馴獸大師」;D.LOG 新增一筆。12 個新效果鍵(petHpP/petAtkP/petDefP/petSpdP/petCdCut/petGaugeP/petGaugeStart/petCritC/petCutP/petGuts/petSkDmgP/petSkSupP)的消費點全在 index.html。Node vm 全配對距離驗證:145 顆節點全域最短仍是既有的 79.8px(SK_CORE_HP↔SK_MED_PHM_L1),新節點彼此與鄰居最近 95px;id 無重複、req/reqAny 零懸空。 */   /* ★ v1.316.0(2026-09-23・老師「跑步側面角色要往影子貼近,尺寸再縮小25%」)— 本檔零改動,側面(row2)跑步新增的 _rjSide2(縮小25%)與 _rjShiftY(貼近陰影的向下位移,用 Node+sharp 逐圖實測 footY 算出)全在 index.html 端 islRjPaint(),這裡僅版號同步。 */   /* ★ v1.315.1(2026-09-23・老師「跑步腳底貼齊水平地平線」)— 本檔零改動,縮放錨點改用逐圖實測 footY 的邏輯全在 index.html 端(islFullRunCenter/islRjPaint),這裡僅版號同步。 */   /* ★ v1.315.0(2026-09-23・老師「奔跑的側面人物還是會忽大忽小,重新將八張側面跑步循環圖的角色尺寸高度調整成和正面一樣的高度」)— 本檔零改動,新增的 islFullRunHScale() 逐格身高校正邏輯全在 index.html 端,這裡僅版號同步。 */   /* ★ v1.314.1(2026-09-22・老師修正 v1.314.0 的 AP 上限加成倍率,本檔零改動,AP 公式與說明文字全在 index.html 端(`×5`→`×1`),這裡僅版號同步。 */   /* ★ v1.314.0(2026-09-22・老師在「🎨 造型工房(GM)」再調一次後貼回聊天室的「📋 複製設定值」輸出)— D.LAYER_ADJ 全表覆蓋,詳見上方該區塊註解(本輪重點:cloth_boy/girl_c1~c3 六款服裝首次補上真正調校過的方向專屬值;hair_boy_h2、hair_girl_h0、hair_girl_h2 三個髮型重調)。本輪隨附的 index.html 有五項改動(存入倉庫選單圖示文字選取模式再縮小/戰鬥中補顯示冒險等級/戰鬥指令按鈕再縮小避免換行/跑步圖側面再放大25%正面背面再放大10%/檢查八髮型戰鬥立繪裁切),與本檔 D.LAYER_ADJ 資料表異動各自獨立,詳見 index 端 changelog。 */   /* ★ v1.307.0(2026-09-22・老師「星盤的節點距離太近都疊在一起了,修正」)— 天賦星盤節點重疊根治,分兩層原因:①v1.300.0 為 59 段既有連結逐段插入中點填充節點時,把安全間距(原本約 90px)直接砍半到 ~45px(小於節點直徑 64px),全面重疊;本輪 D.SK_CANVAS 由 1640×1640/中心 820,820 放大為 3280×3280/中心 1640,1640,D.SK_NODES 全部 129 顆節點的 u/v(直角偏移)與 pr(極座標半徑,pa 角度不動)一律 ×2,把所有既有連結的間距等比例放大回 ~90px 安全值(129 顆節點跑完全配對最短距離模擬,確認全數 ≥64px 節點直徑不重疊)。②額外查出一個 v1.300.0 之前就存在、與這次疊圖無關的獨立座標巧合:「醫療/藥理」「特殊指令」「生活技藝」三條星域的固定角度(D.SK_GALAXY 的 ang:22.5°／67.5°／-112.5°)剛好各自等於「強健」「幸運」「敏捷」三顆中央核心節點的角度(pa),三條星域各自的第一顆節點(SK_MED_PHM_L1／SK_CMD_L1／SK_LIFE_L1,v:0)因此精確落在同一條射線上,原始半徑幾乎相同(230),三對節點幾乎完全疊在同一點(SK_CORE_HP↔SK_MED_PHM_L1、SK_CORE_SPD↔SK_LIFE_L1 距離 0,SK_CORE_LUCK↔SK_CMD_L1 僅 30px),×2 縮放並不會解決同一射線上的重疊,故另外把三顆核心節點半徑 pr 由 230→300(pa 角度不動),三條星域對應第一顆節點的 u 值改為 380(cmd 因原本間距較大改為 410),把三對節點在同一射線上的間距拉開到 70~130px、全數清出安全距離;三顆核心節點原本各自的兩個既有連結節點(SK_MED_BND_L1/CK_L1 offset v:±90 → ×2 為 v:±180)與下一段既有節點(u:460 起跳)完全不動,前置關係(req)與所有其餘節點座標一律未變。收尾以程式重新載入整份資料跑「129 顆節點兩兩配對」全配對最短距離模擬驗證:全域最短距離 79.8px(SK_CORE_HP↔SK_MED_PHM_L1),≥64px 節點直徑安全,且與既有星盤其餘路段 90px 上下的既定安全間距同一量級;129 顆節點座標邊界 448~2832px,在新 3280×3280 畫布內四邊各留有餘裕。⚠ 本輪僅資料表座標/半徑數值異動,節點連線關係(req/reqAny)、效果(eff)、名稱、描述文字全部不動;沒有實機 iPad/瀏覽器畫面可供這裡直接截圖比對,以上是跑完整座標模擬算出的數學驗證,建議老師實機打開「🌟 天賦星域」面板目視覆核一次。對應 minigame_index.html v1.307.0、minigame_sw.js SHELL 同步(index/sw 本身邏輯與 CSS 零改動,只有版號與 island_db 版本查詢字串同步以破快取)。 */   /* ★ v1.300.0(2026-09-21・老師「天賦星盤在既有節點與節點中間新增對應能力的新節點(最大HP/攻擊/防禦/速度/暴擊率/跑速/治療量/異常狀態抵抗+格擋率),四捨五入計入玩家素質,依各路線專精分配,每種能力最多20個節點(+20%)」＋追加「格擋率改成閃避減傷」＋「『更多說明』視窗中心新增目前點亮節點的狀態收益清單與已解鎖特殊指令清單」)— D.SK_NODES 70→129 節點:59 段既有連結(五條武器星域各 7 段×5=35、生活技藝 5 段、醫療三支線[止血/藥理/料理]各 4 段=12、特殊指令 7 段)逐段插入一顆對應能力節點,u/v 座標取原連結兩端中點(核心→第一顆節點的一端視為 u:0/v:0),原子節點的 req 改指向新節點、新節點的 req 指向原本的父節點,鏈路長度變長但前置關係與既有節點座標/星域配置全部不動。分配(依路線專精,9 種能力・每種節點數皆 ≤20 上限):🏹弓=暴擊率(critC)7 顆、🪵棍斧=攻擊(atkP)7 顆、🔨錘=最大體力(hpMaxP)7 顆、🔱長槍=防禦(defP)7 顆、🪃迴力鏢=速度(spdP)7 顆、🧺生活技藝=跑速(moveP)5 顆、🩹止血(醫療)=治療量(healP)4 顆、🍀藥理(醫療)=異常狀態抵抗(ailResP,新效果鍵)4 顆、🍲料理(醫療)=最大體力(hpMaxP)4 顆、🎯特殊指令=閃避減傷(dodgeCutP,新效果鍵,取代老師原提議的「格擋率」——本遊戲戰鬥系統沒有被動格擋機制,只有 QTE 計時的完美閃避)7 顆。加總各能力節點數(含原本就有效果的既有節點):atkP 8/critC 12/hpMaxP 12/defP 7/spdP 8/moveP 6/healP 4/ailResP 4/dodgeCutP 7,全數 ≤20。新節點命名依深度用羅馬數字 Ⅰ~Ⅴ(分歧處兩支各自延續同一階數字),不掛 wp(不限武器,跟既有 life/med 節點同口徑,只有本來就有 wp 的原節點維持限定);全數不帶 dep 欄位,不影響既有醫療三支線互通(SK_MED_LINK)的既有捷徑判定。⚠ 邏輯端(ailResP 併入 islAilRollZone/islAilDaily 的機率折扣公式共 3 處、dodgeCutP 併入 islBtDodgeApply 的「閃過一半」傷害再折算)與「更多說明」視窗新增 islSkBonusHtml() 兩個區塊(逐一讀目前已點亮節點的 d/cmd 效果文字組出清單,不另建第二份資料)全在 index.html 端,這裡僅資料表異動。 */   /* ★ v1.299.0(2026-09-21・老師「讓所有BOSS的HP提高至5倍」+ 隨 index 好友戰鬥造型/指令按鈕文字/長按說明泡泡三項)— D.BOSSES 10 隻地圖頭目的 hp 全部 80→400(×5);D.MON_BT 是靠 island_db 檔尾迴圈自動從 D.BOSSES 同步(D.MON_BT[b.k]={hp:b.hp,...}),改這裡的來源數字就會自動帶進實際戰鬥的 hpMax 計算(islMonMake 的 b.hp),不必再改任何 index.html 端的倍率邏輯。⚠ 範圍只動 10 隻現役地圖頭目;D.DUNGEON.boss 裡的舊版「守墓石像」(hp:80,地下層目前 D.DUNGEON.open=false 停用中)與 D.BOSSES_HIDDEN.guardian(hp:140,新版最強頭目,老師裁定尚未接線)兩個都是還沒上場的資料,這輪刻意不動,等老師要開放時再一併確認數值。其餘三項(好友戰鬥造型讀取/指令按鈕文字/長按說明泡泡)全在 index.html 端,這裡僅版號同步。 */   /* ★ v1.298.0(2026-09-21・老師回報「營地點擊設施、裝飾、右方選單,主角會自己往左上角移動到底」)— 本檔零改動,真因與修法全在 index.html 端 islLongTapBind()(缺守門的全域 mouseup 監聽讓主角/寵物長按開窗共用出口誤觸移動到座標 (0,0)),這裡僅版號同步。 */   /* ★ v1.297.0(2026-09-21・老師「天賦星盤『呼喚夥伴』效果改成完全恢復1名隊友的HP,名稱和說明也修正」)— D.SK_CMDS.CMD_CALL 的 d 從「20% 最大體力」改「完全恢復體力」,sci 一併改寫成呼應治療效果的說法;天賦節點 SK_CMD_6 的 d 同步改文字,並順手修正「(野外+戰鬥・⚡1)」的錯誤標示(CMD_CALL 自 v1.165.0 起就已經是戰鬥限定)。實際治療數值(20→100)在 index.html 端 islCmdUse 的 CMD_CALL 分支。 */   /* ★ v1.296.0(2026-09-21・老師「營地點設施走位改回長按走過去再開視窗」+「戰鬥圖片複查撤回誤判」)— 本檔零改動,兩項都在 index.html 端,這裡僅版號同步。 */   /* ★ v1.295.0(2026-09-21・老師「探險編組寵物休息中要改睡覺圖」)— 本檔零改動,休息中的寵物睡覺姿態(bt_pet_<key>_sleep,v1.257.0 就已登記+上傳好)改由 islPartyOpen/islPartyPick 呼叫 islPetPicHtml 時傳 pose:'sleep',邏輯全在 index.html 端,這裡僅版號同步。 */   /* ★ v1.294.0(2026-09-21・老師「生火QTE的吹改成搧風」+「各種行動要有2~3種反應台詞」)— D.MONO.lines/pri 新增 13 種活動 star3Xxx/critXxx 共 26 把鍵(採集/伐木/採石/捕魚/打撈/馴養/烹飪/播種/製作/研究/水道/生火/建造各 2~3 句),取代原本不分活動類型的通用 star3/crit(通用版保留當備援)。islQteBlow 的搧風文案全在 index.html 端。 */   /* ★ v1.293.0(2026-09-21・老師看圖「戰場急救」天賦彈窗只有空話沒有效果說明)— 本檔零改動,islSkTap() 補上 D.SK_CMDS 效果說明的邏輯全在 index.html 端,這裡僅版號同步。 */   /* ★ v1.292.0(2026-09-21・老師在「🎨 造型工房(GM)」再調一次後貼回「📋 複製設定值」)— D.LAYER_ADJ 全表覆蓋,詳見上方註解;D.CREATE_DEFAULT 這次貼回的值與上一版逐字相同,未變動。 */   /* ★ v1.291.0(2026-09-21・老師「確認跑步8張循環的圖有沒有實機問題」)— 本檔零改動,islFullRunCenter() 的 dy 置中誤判根治全在 index.html 端,這裡僅版號同步。 */   /* ★ v1.290.0(2026-09-21・老師「繼續」— 接續 v1.289.0 交接:把新增的效果鍵真正寫進節點資料)— D.SK_NODES 9 個效果鍵正式接上對應節點的 eff 欄位(依上一包交接的建議清單):SK_CORE_HP+defHpAdd1、SK_CORE_SPD+exploreP10、SK_LIFE_2+defSlowP15、SK_LIFE_3+buildFastP10/defWoodAdd1、SK_LIFE_4+defBiteCutP30、SK_LIFE_5+exploreP10、SK_LIFE_6+buildFastP15/costCutP15、SK_MED_BND_1+defBiteCutP25、SK_MED_CK_2+costCutP10;節點座標/前置關係/路線與總數一律未動,只加效果鍵與同步改寫 d 描述文字。 */   /* ★ v1.289.0(2026-09-21・老師「跑步8張循環/天賦新效果鍵」)— 本檔零改動,ISL_RUN_SKIP/islFullRunSeq/islFullRunCenter/islBuildSecs/islConsume/islDefStart/islDefBite/islExploreGain 全在 index.html 端,這裡僅版號同步。 */   /* ★ v1.288.0(2026-09-21・老師「洞穴這個位置過不去左邊,請重新檢驗所有地圖可移動區域和不可移動區域的合理性」)— 11 區可走遮罩全面重建,實際資料寫在**本檔檔尾的覆寫區**(那裡有完整的根因與做法說明);上方 v1.152.0 的舊遮罩刻意完整保留備查、不刪。資源點/解謎點/訓練師座標本輪一個都沒改,改由 index 端新增的 islSnapCell() 執行期自動吸附到最近可走格。 */   /* ★ v1.276.0 — 本檔實質異動只有 D.LOG 新增一筆(移動方式優化/存檔誤報修正/大地圖圖示放大);程式邏輯與 CSS 全在 index.html。 */   /* ★ v1.275.0 — 本檔實質異動三張新表:①D.NIGHT(夜間門檻 apUsedPct=0.5,index 的 islIsNight() 唯一讀這個值)②D.MON_NIGHT(夜行性魔物 8 隻:夜蝠/影魔/鼴鼠土匪/水蛭精/霧沼蛙/盲眼穴蛛/鍬形蟲騎士/古代遊魂;白天不抽、夜間才加碼出現,已逐區驗算白天每區仍有 2~4 種可抽)③D.NIGHT_GLOW(夜間發光物件,分 bld/deco/pet/node 四類);④D.LOG 新增一筆。程式邏輯與 CSS 全在 index.html。 */   /* ★ v1.274.0 — 本檔零改動(D.LOG 新增一筆);寵物打盹/休息確認/跑步音效邏輯全在 index.html。 */   /* ★ v1.273.0 — 本檔實質異動:①D.IMG 新登記 11 區夜晚場景圖鍵 zone_<區>_night(全部選配,圖檔 island_zone_<區>_night.jpg 尚未生成/上傳,沒圖不影響任何畫面;程式端 islZoneBgKey 在島上有時間系統前不會主動取用,先把鍵登記好讓完整下載清單與需求表口徑一致)②D.LOG 新增一筆(物品包/倉庫勾選方塊改右上角+顯示戰鬥效果)。 */   /* ★ v1.267.0 — 本檔實質異動只有 D.LOG 新增一筆(手機橫式版面救援);CSS 全在 index 端。 */   /* ★ v1.266.0 — 本檔實質異動只有 D.LOG 新增一筆(版號對版管道被 SW 2.5 秒逾時鍘掉的根治 + iPad 重整後被共用裝置守門誤登出成訪客的根治);程式邏輯全在 index 與 sw 端。 */   /* ★ v1.265.0 — 本檔實質異動只有 D.LOG 新增一筆(設施名稱點了才顯示且不隨縮放/側欄五顆兩裝置統一貼右緣圖示填滿);程式邏輯與 CSS 全在 index 端。 */   /* ★ v1.264.0 — 本檔實質異動只有 D.LOG 新增一筆(子選單疊圖根治／營地顯示倍率下限／設施名稱);程式邏輯與 CSS 全在 index 端。 */   /* ★ v1.263.0 — 本檔實質異動只有 D.LOG 新增一筆(攻擊 BAR 速度綁更新率的根治 + 戰術/自動兩顆鈕改同一排);程式邏輯全在 index 端。 */   /* ★ v1.262.0 — 本檔實質異動只有 D.LOG 新增一筆(營地走不動的迴圈根治 + iPad 頂部欄位 ☰ 收合);程式邏輯全在 index 端。 */   /* ★ v1.261.0 — 新增 D.BT_ITEM_CATS/D.BT_ITEMS(戰鬥道具欄:材料可吃/可丟)、D.LOG 一筆;程式邏輯在 index */   /* ★ v1.260.0 — 僅 D.LOG 新增一筆(戰術/自動手動鈕移到左下角);程式邏輯全在 index。 */   /* ★ v1.259.0 — 本檔實質異動只有 D.LOG 新增一筆(音樂音效卡頓根治/暴擊字亮色/營地主角尺寸/設施 U 型陰影/子選單加寬/好友鈕深色字);程式邏輯全在 index+sw 端。 */   /* ★ v1.258.0 — 本檔實質異動只有 D.LOG 新增一筆(QTE 精緻化/寵物技能計量表+自動手動/訪客模式登入引導);程式邏輯全在 index 端。 */   /* ★ v1.257.0(2026-09-18・老師回報「營地寵物走路/睡覺沒生效,圖片連結有誤嗎」,老師已上傳 32 張圖後複查)— 老師這次上傳的截圖顯示實際檔名是 island_pet_<key>_walk/sleep.png,比資料表原本登記的 island_bt_pet_<key>_walk/sleep.png 少了 bt_ 這一段;逐一 HTTP 查證,舊登記 32 張全 404、改成登記老師實際上傳的檔名後 32 張全部 200。只改 D.IMG 對應的檔名字串,鍵名(bt_pet_<key>_walk/_sleep)與 index 端所有消費點都不必動,一行修好全部 16 隻夥伴。 */   /* ★ v1.253.0(2026-09-18・老師「海灘上的貝殼每天要重生在海灘」)— 稽核 11 區的每日資源生成(spawn 專屬節點 vs pick 隨機小物池)後發現:貝殼(shell)全島只有「岩岸」(rock)有專屬的每日貝殼堆(spawn.shell,保證每天重生);沙灘(beach)跟湖泊(lake)的貝殼都只混在 pick 那個 4~6 件的隨機池子裡,跟其他 7~4 種東西搶同一個機率(權重只有 1/8~1/4),很多天整片沙灘可能一顆貝殼都沒有——這不是程式壞掉,是設計上「每種材料只有一個主產地、其他地方只是隨緣加碼」,但沙灘是最早開放的區域,學生一開局就需要貝殼(路燈裝飾要 1 顆、造好釣竿要 2 顆),讓最早的區域反而抽不到不合理。本輪新增沙灘專屬 spawn.shell(比照岩岸同一種寫法,每天固定重生最多 2 處貝殼堆,座標選在退潮沙地與海水交界處),pick 池子裡原本的 shell 保留不拿掉、純屬額外加碼。⚠ 稽核範圍內沒有發現其他「明明該天天重生卻沒有重生」的程式性 bug——islDailyFor()/islSpawnDaily() 這套每日重置機制本身是每區、每種資源一致套用的,湖泊(lake)目前是唯一還跟沙灘同樣狀況(貝殼只在 pick 池、沒有專屬節點)的區域,是否也要加專屬節點,請老師裁定。 */   /* ★ v1.246.0 — 本檔零改動,第六章敬請期待閘門(ISL_CH6_OPEN)全在 index 端,僅版號同步 */   /* ★ v1.245.0 — 主線新增第六~八章(時間倒轉之貝/r5 r6 兩次重大抉擇/場景變體圖鍵/四件抉擇裝飾/timeshell 物品)、第四章拿掉地下層目標、D.DUNGEON.open=false、D.BOSSES_HIDDEN.guardian 最強頭目資料(未接線) */   /* ★ v1.244.0 — 本檔僅 D.LOG 新增一筆與版號同步(營地方向盤/好友連結系統/造型工房開放/結算鈕位置全在 index 端) */   /* ★ v1.243.0 — 老師「寵物技能修正」:穿山甲/綠蠵龜/椰子蟹三隻坦克型天賦重寫(固定減傷 40~60%,綠蠵龜新增每回合自癒 15%)、梅花鹿天賦改「每回合解 1 不利狀態+全隊回 8%」、螢火蟲/鮭魚兩招治療技能倍率大幅提升並拉長冷卻補償、攻擊型與控場型技能冷卻微調做出差異化定位 */   /* ★ v1.242.0 — 海鷗小白技能改「海風祝禱」(敵方命中−25%+全隊回復20%)、魔物攻擊成長 0.23→0.16、16 隻寵物 HP/防禦成長 +12%、懸崖移除野豬並下修雷精攻擊 */   /* ★ v1.241.0 — 髮型逐格定位表全面重算(對齊第 1 格)、森林~懸崖新手難度重排、海鷗小白改治療型、台灣黑熊改仇恨坦 */ void 'v1.240.0';   /* ★ v1.240.0 — 戰鬥圖檔名對齊 island_battle_*、新增 D.BT_FX 特效表 */ void 'v1.239.0';   /* ★ v1.239.0 — 本檔本輪無資料異動(頭目一覽改版/營地奔跑卡速修正/寵物數值放大三項都在 index 端),僅隨 index/sw 版號同步;D.LOG 新增一筆。 */   /* ★ v1.234.0(2026-09-17・老師「重排主線劇情/教學/NPC 對白/劇情分支、20 種新魔物、材料重新規劃」)— 檔尾新增一大段覆寫:D.MAINLINE 6 章主線、D.ROUTES 4 組分支、D.SPEAKERS、D.MON_RACES/MON_RACE_OF、20 種 wild 魔物(MONSTERS/MON_BT/MON_SKILL/MON_TAG_OF/CODEX)、DEF_TOOLS +4、新素材 chitin/silk/gel/ash、各配方 cost 重排、分支專屬裝飾 8 件、D.LOG 一筆。 */   /* ★ v1.233.0(2026-09-17・老師「全髮型動作圖快生完(含選做戰鬥),你先繼續」)— 本檔實質異動:D.IMG 預先登記 8 髮型 × 3 種整張完整人物動作圖圖鍵 run_<body>_h<n>(768×384,6 欄×3 方向)、jump_<body>_h<n>(512×384,4 欄×3 方向)、bt_<body>_h<n>(512×1024,4 欄×8 動作,側面朝右);D.LOG 新增一筆。對應 index v1.233.0、sw v1.233.0(SHELL v1.199.0)。 */   /* ★ v1.232.0(2026-09-17・跑跳改完整人物圖只換頭、脖子對齊)— 本檔僅 D.LOG 更新與版號同步。對應 index v1.232.0、sw v1.232.0(SHELL v1.198.0)。 */   /* ★ v1.231.0(2026-09-17・老師「主角跑和跳的圖片套用」)— 本檔實質異動:D.IMG 登記 run_sheet_boy/girl、jump_sheet_boy/girl 四個圖鍵(island_run_sheet_<body>.png 4 欄×3 列、island_jump_sheet_<body>.png 3 欄×3 列,頭與上半身已去背);D.LOG 新增一筆。對應 index v1.231.0、sw v1.231.0(SHELL v1.197.0)。 */   /* ★ v1.230.0(2026-09-17・老師「繼續我說要做但還沒做的內容,例如營地寵物走路和睡覺圖片」)— 本檔實質異動:①D.IMG 登記 16 位夥伴 × walk/sleep 共 32 個選配圖鍵 bt_pet_<key>_walk/_sleep(上傳同名檔即自動換圖,不必改程式;沒上傳時 index 端用程式動畫做走路/睡覺姿態)②D.CODEX_CATS 新增「👑 地圖頭目」、D.CODEX 新增 10 隻頭目條目(id 與 D.BOSSES[].k 相同,打倒頭目時既有的 islCodexAdd(m.k) 自動收錄)③D.LOG 新增一筆。對應 index v1.230.0、sw v1.230.0(SHELL v1.196.0)。 */   /* ★ v1.229.0(2026-09-17・戰鬥系統優化 B5:天賦星盤重整)— 本檔實質異動:D.SK_CANVAS 1640×1640 放射狀 8 條星域(D.SK_GALAXY 帶 ang);D.SK_NODES 49→70 節點:五條武器星域各 8 節點(專屬機制→基本功→分歧二選一 grp→分歧延伸→關鍵主動技 reqAny→精通 mst+mat 頭目素材),新增生活技藝星域 6 節點(sweetP/qteSlowP/chopAdd/quarryAdd/fishAdd/actSecP/hurtCutP/craftStar 從武器星域搬過來),清掉 SK_CORE_HP/ATK/SPD 重複寫兩次的效果鍵;節點改 u/v 或 pr/pa 座標,載入時換算 x/y;D.SK_ACTS 補 focusUse/brk/brace/spread。對應 index v1.229.0、sw v1.229.0(SHELL v1.195.0)。 */   /* ★ v1.228.0(2026-09-17・戰鬥系統優化 B4:裝備)— 本檔實質異動:新增 D.WP_TYPES/D.MON_TAGS/D.TYPE_MUL/D.MON_TAG_OF/D.WP_INFO(武器類型與固有特性)、D.SOCKET/D.AFFIX(8 種詞條)、D.ARMOR_ROUTE/D.RES_TYPES/D.ARMOR_EXT(防具三路線與抗性)、兩件新輕甲 glidevest/stormcloak、D.ACCS(10 件頭目配件)、D.BT_SWAP;D.BT.MON_LV_HP 0.08→0.05、MON_LV_ATK 0.13→0.23;D.BOSS_RULE 新增 lvHp/lvAtk。對應 index v1.228.0、sw v1.228.0(SHELL v1.194.0)。 */   /* ★ v1.227.0(2026-09-17・老師「繼續」— 戰鬥系統優化 B3:十隻地圖頭目)— 本檔實質異動:新增 D.BOSSES(10 區頭目:數值/弱點工具/剋制武器/兩招技能/第二(三)階段/必殺技+掩護題)、D.BOSS_RULE(巢穴解鎖探索度、挑戰 AP、重生天數、韌性、隊伍 HP 縮放、獎勵、★2/★3)、D.bossByZone/D.bossByKey、10 種頭目核心素材物品、頭目 MON_BT 條目、bt_m_<頭目>_<6 態>/poi_lair_<區>/res_boss_ 系列、ui_boss 圖鍵。戰鬥流程在 index 端。對應 index v1.227.0、sw v1.227.0(SHELL v1.193.0)。 */   /* ★ v1.226.0(2026-09-17・老師「繼續。完美隔擋改成完美閃避」— 戰鬥系統優化 B2)— 本檔實質異動:新增 D.MON_SKILL(9 種魔物專屬技能+預告文字+應對提示)、D.BT.DODGE(完美閃避 QTE 判定時間)/WIT_CD(智取冷卻)/TACTICS(夥伴戰術三種)/COMBO(連攜攻擊)/METAL_ARMORS(導電鐵甲)、D.ELITE 詞綴新增「分裂」。戰鬥流程在 index 端。對應 index v1.226.0、sw v1.226.0(SHELL v1.192.0)。 */   /* ★ v1.225.0(2026-09-17・老師「照設計全部實作」— 戰鬥系統優化 B1:數值引擎)— 本檔實質異動:D.BT 魔物成長改 HP+12%/攻+10%/防+0.35/速+0.06 每級、隊伍縮放改 HP/攻倍率(ENC_LV_PER_ALLY 歸 0)、比例傷害常數 DMG_K、力氣攻擊/巧手暴擊係數;新增 D.ADV(冒險等級)、D.ELITE(精英怪)、4 種核心素材物品;D.ENC 區域等級重排(森林 3~7 … 火山 38~45);武器基礎攻擊與成長曲線、防具防禦重排(配合比例公式)、坦克型寵物 HP/防禦成長調整。對應 index v1.225.0、sw v1.225.0(SHELL v1.191.0)。 */   /* ★ v1.224.0(2026-09-17・老師「選單按鈕ICON改成圖為主字為輔」)— 本檔零改動,三組選單按鈕的 HTML 結構與 CSS 全在 index 端(islCampPaint/islSubOpen 與對應樣式),這裡僅同步版號。對應 index v1.224.0、sw v1.224.0(SHELL v1.190.0)。 */   /* ★ v1.223.0(2026-09-17・老師「重新計算戰鬥難度」)— 本檔實質異動:D.PARTY.TANK_COVER_P/TANK_CUT_P 下修、黑熊天賦 coverAddP 下修、D.BT.MON_LV_HP/MON_LV_ATK 微調、新增 D.BT.ENC_LV_PER_ALLY/ENC_EXTRA_MON_ALLY2/HP_LVUP_FLAT/PET_HP_LVUP_FLAT 四個常數、治療型三招(dewmist/glowlight/clearstream)回復量與冷卻調整;戰鬥引擎與 HP 複利改固定值的邏輯在 index 端(islHpLevelBonus/islPetLevelHpBonus/islBattleStart)。對應 index v1.223.0、sw v1.223.0(SHELL v1.189.0)。 */   /* ★ v1.222.0(2026-09-17・老師「烤魚改成某種容易取得可以生吃的果實」)— 本檔實質異動:berry(野果)由 cat:'food' 改 cat:'dish' 並補 eat:{hp:15,ap:0},比照既有 honey(蜂蜜)先例使其可直接生吃;贈送時機邏輯在 index 端 islPrologue()。對應 index v1.222.0、sw v1.222.0(SHELL v1.188.0)。 */   /* ★ v1.221.0(2026-09-17)— 本檔零改動(新增的「開局帶3個烤魚」是存檔預設值,寫在 index 端 islDefaultSave 裡,烤魚 d_fish 本來就已在 D.ITEMS/D.RECIPES 登記過,不必新增資料),僅版號同步。對應 index v1.221.0、sw v1.221.0(SHELL v1.187.0)。 */   /* ★ v1.220.0(2026-09-16・老師「字體改用冒險模式的圓體字+天賦星盤/戰鬥介面優化」)— 本檔零改動,字體堆疊順序/星盤與戰鬥介面漸層全在 index 端,這裡僅同步版號。對應 index v1.220.0、sw v1.220.0(SHELL v1.186.0)。 */
  void 'v1.219.0';   /* ★ v1.220.0 舊版號備查(原本是 D.VER 指派) */
  void 'v1.217.0';   /* ★ v1.219.0(2026-09-16・老師截圖「ui_bld 是不是檔名打錯」)— 確認不是打錯,是漏找到帶「2」的真實檔名:
   新增 ui_bld: 'island_ui_bld2.png'(HUD「🏗 設施 X/Y」藥丸圖示,與側欄「建造」按鈕用的 ui_build/island_ui_build.png 是兩張不同圖)。
   本輪視覺升級(.isl-card/.isl-recipe/.isl-store-item 等共用元件平塗改漸層)全在 index 端,本檔僅這一個圖鍵異動。
   對應 index v1.219.0、sw v1.219.0(SHELL v1.185.0)。 */
  void 'v1.217.0';   /* ★ v1.219.0 舊版號備查(原本是 D.VER 指派) */
  void 'v1.217.0';   /* ★ v1.217.0(2026-09-16・老師看圖「冒險模式寵物詳情卡色彩豐富,荒島面板也要這樣」)— 本檔零改動,配色與版面全在 index 端(見 islPetCardOpen/.isl-petinfo/.isl-ab 說明)，這裡僅同步版號。對應 index v1.217.0、sw v1.217.0(SHELL v1.183.0)。 */
  void 'v1.215.0';   /* ★ v1.217.0 舊版號備查(原本是 D.VER 指派) */
  void 'v1.215.0';   /* ★ v1.215.0(2026-09-16・老師「補完視窗開啟/關閉、製作、招募、餵食、親密度、技能升級、寵物升級…各種音效,比照冒險模式的邏輯來配置」)—
   本檔實質改動:D.SFX_MAP 三處——①menuOpen 音量 0.30→0.15(index 端補上呼叫點後,多數開窗前已經先播過 sfx-tap,降音量避免疊成兩聲刺耳);②menuClose 音量 0.25→0.20(index 端 islModalClose() 補上呼叫點,原本定義了 8 輪卻從未真正發聲);③新增 bond 鍵(['sfx-heal',0.25],親密度「階級」真的提升那一刻的音效,掛在戰鬥結算與每日一起出門,與送禮/餵食既有的 islHeartFx 音量做出區分)。稽核詳見 index v1.215.0 開頭註解;寵物升級音效(重用既有 levelUp 鍵)純 index 端改動,本檔零欄位異動。
   對應 index v1.215.0、sw v1.215.0(SHELL v1.181.0)。 */
  void 'v1.196.0';   /* ★ v1.215.0 舊版號備查(原本是 D.VER 指派) */
  void 'v1.196.0';   /* ★★ 舊 v1.196.0(2026-09-16・接續交接檔 PENDING 清單,六項全部做完+追加採集題庫擴充)★★ —
   本檔實質改動:①D.QUIZ.gather 由 200 題擴充為 300 題(新增 100 題,主題涵蓋植物構造/種子生理/樹木木材/纖維編織/野外找水/岩石礦物/菇類真菌/潮間帶/台灣特有種動物/野外安全/動物性資源/簡單機械/永續採集知識,逐題核對舊 200 題避免重複出題;既有的 islQuizPick 不重複輪替機制原本就是通用邏輯,300 題自動沿用,出完一輪才洗牌重來,選項每題即時打亂)。
   ②天賦「馴養率(tameP)」稽核:發現 tameP 其實還被 islActTame(畜欄馴養雞/羊/兔)讀取,並非死鍵,故保留不動;另在 SK_CORE_LUCK/SK_MED_PHM_1/SK_MED_CK_KEY 三節點新增 bondGainP(寵物親密度提升效率)效果鍵,寵物每次獲得親密度時乘上 (1+bondGainP/100),index 端接在 islPetFeed/islPetsGainAfterWin/islPetsDayTogether 三處;順手修正 SK_CORE_LUCK 原本 eff 裡 tameP:10 被誤寫兩次的筆誤。
   ③魔物平衡:MON_LV_HP 0.18→0.22、MON_LV_ATK 0.12→0.15(主角/寵物 HP 這幾輪陸續下修,魔物成長率跟著上修,重新對齊);D.ENC 全表 num 下限上限各調高一格(森林~山谷從 1~3 隻上修到 2~4 隻,遺跡/火山下限頂到既有上限 4 隻),解決「4 打 1 太沒難度」。⚠ 這兩項是依比例反推的估計值,未實際跑沙盤驗證,下一輪建議找時間驗證。
   其餘(戰鬥 UI/迴力鏢飛回動畫/弓箭音效特效/天賦星域 ✕ 按鈕修復)全在 index 端。
   對應 index v1.196.0、sw v1.196.0(SHELL v1.163.0)。 */
  void 'v1.195.0';   /* ★ v1.196.0 舊版號備查(原本是 D.VER 指派) */
  void 'v1.194.0';   /* ★ v1.195.0 舊版號備查(原本是 D.VER 指派) */
  /* ★ v1.194.0(2026-09-16・老師四項:①寵物圖片全面接上 ②玩家技能特效+技能名稱顯示 ③治療亮綠+粒子 ④委託報酬修正)—
   本檔零改動,全部改動在 index 端,本檔只同步版號。
   對應 index v1.194.0、sw v1.194.0(SHELL v1.161.0)。 */
  void 'v1.193.0';   /* ★ v1.194.0 舊版號備查(原本是 D.VER 指派) */
  /* ★ v1.193.0(2026-09-16・老師兩項:①寵物技能特效改集中效果線+暫時放大2秒 ②被打倒魔物特效改點擊星星)—
   本檔零改動,全部改動在 index 端(islBtFx 呼叫的特效鍵名 + 新增 islBtPetBig 放大函式),本檔只同步版號。
   對應 index v1.193.0、sw v1.193.0(SHELL v1.160.0)。 */
  void 'v1.192.0';   /* ★ v1.193.0 舊版號備查(原本是 D.VER 指派) */
  /* ★ v1.192.0(2026-09-16・老師四項:①夥伴圖鑑改版 ②16隻寵物Lv1基礎HP重調 ③主角/寵物升級HP+3% ④戰鬥指令按鈕再放大50%)—
   本檔實質改動:16 隻寵物的 D.PETS[].b.hp/g.hp 全面重調(坦克型120~140、其餘型別60~80,成長值等比例調整);其餘(圖鑑版面/HP升級加成/按鈕放大)全在 index 端。
   對應 index v1.192.0、sw v1.192.0(SHELL v1.159.0)。 */
  void 'v1.191.0';   /* ★ v1.192.0 舊版號備查(原本是 D.VER 指派) */
  /* ★ v1.191.0(2026-09-16・老師三項:①戰鬥開戰大字報 ②戰鬥音效加強+勝利音樂淡出 ③營地對話泡泡寬高比)—
   本檔零改動,全部改動在 index 端,本檔只同步版號。
   對應 index v1.191.0、sw v1.191.0(SHELL v1.158.0)。 */
  void 'v1.190.0';   /* ★ v1.191.0 舊版號備查(原本是 D.VER 指派) */
  /* ★ v1.190.0(2026-09-16・老師:採集品質小遊戲材料圖片擋住拉桿,移到最左邊)—
   本檔零改動,全部改動在 index 端(HTML 加 .isl-qte-main 包裝層 + CSS 改左右兩欄 flex 佈局),本檔只同步版號。
   對應 index v1.190.0、sw v1.190.0(SHELL v1.157.0)。 */
  void 'v1.189.0';   /* ★ v1.190.0 舊版號備查(原本是 D.VER 指派) */
  /* ★ v1.189.0(2026-09-16・老師兩項:①iPad 營地方向錯誤 ②天賦星域接近全螢幕+收合說明)—
   本檔零改動,兩項都是 index 端的邏輯/版面修正(_IS.campDir 分離、天賦星域 HTML 收合區),本檔只同步版號。
   對應 index v1.189.0、sw v1.189.0(SHELL v1.156.0)。 */
  void 'v1.188.0';   /* ★ v1.189.0 舊版號備查(原本是 D.VER 指派) */
  /* ★ v1.188.0(2026-09-16・老師三項:①野外奔跑/跳躍動作 ②跑跳圖片需求清單 ③加強野外突發戰鬥與進場音效)—
   本檔實質改動只有一處:D.SFX_MAP 新增 5 個事件鍵 run/jump/roar/battleEnter/guard,對照到 index 端新掛的 5 支既有音檔
   (跑.mp3/跳.mp3/魔獸叫聲.mp3/進入戰鬥畫面.mp3/守護.mp3,全部是 repo 根目錄本來就有、小遊戲端從沒接過的既有檔案,
   老師指示自己去 GitHub 找,刻意不新增任何音檔)。奔跑/跳躍的移動邏輯、按鈕、戰鬥音效呼叫點全部在 index 端,
   本檔照舊鐵則只改最上面這一行版號,不要往下疊指派。
   對應 index v1.188.0、sw v1.188.0(SHELL v1.155.0)。 */
  void 'v1.187.0';   /* ★ v1.188.0 舊版號備查(原本是 D.VER 指派) */
  /* ★ v1.187.0(2026-09-15・老師三項之①「荒島求生新增 10 種防具(由初階到高階)可以製作和裝備」)—
   新增 D.ARMORS(10 件,初階→高階)、D.armor()、10 個 D.IMG.am_* 圖鍵(全部選配,缺圖自動退回 emoji)。
   ⚠ 只有「一個防具欄位」(存檔 ISL.equip.armor),10 件都是全身裝、彼此互斥 —— 刻意不做頭/身/腳三欄:
     中低年級同時管三個欄位會搞混,而且分欄會讓每一階都要畫三張圖(30 張),與老師「一次 10 張」的需求不符。
   ⚠ 數值刻意壓低:魔物打人的公式是 `dmg = max(1, 魔物攻擊 − 玩家防禦)` 的**直接相減**,
     而魔物攻擊實跑範圍是森林 Lv4 約 8 → 火山 Lv31 約 41。防禦若照武器那種量級(20~30)寫,
     火山魔物會一律只打 1 點,整個戰鬥系統當場作廢。因此 def 只給 1→12(★3 品質 ×1.5 = 最高 18),
     搭配 cut(固定再減 N)與 ail(不良狀態機率減免 %),讓高階防具「明顯有感但不無敵」。
   ⚠ 品質 ★1~3 沿用製作 QTE 的結算星數(與武器同一條路徑),**刻意不做 Lv 升級**:
     武器升級靠「裝備著打贏魔物」累積熟練值,防具沒有對等的行為可以累積(被打?會鼓勵學生故意挨打),
     10 個階梯本身就是成長曲線。日後若要加,再另行裁定。
   ⚠ 美術原則同武器(老師既有指示):只能用島上採得到的素材,不可以出現鋼鐵鑄造/魔法發光那種不屬於這座島的東西。
   ★★ 順修一個潛伏很久的隱藏 bug:本檔的慣例是「每一輪在最上面新增一行 D.VER = 新版號」,
      但舊的那幾行 **D.VER 指派並沒有被移除、而且排在新的後面** ⇒ 後面覆蓋前面,
      執行期 `ISL_DB.VER` 實際上一直停在 **v1.180.0**(不是頂上那行寫的版號)。
      本輪實測才抓到(真 Chromium 讀 window.ISL_DB.VER 回傳 v1.180.0,與檔頭 v1.187.0 不符)。
      修法:把後面三行舊指派改成 `void '版號';`(合法 JS、零作用、版號字串仍留著備查),
      從此只有最上面這一行會生效。⚠ 往後新增版號一律只改最上面那一行,不要再往下疊指派。
   對應 index v1.187.0、sw v1.187.0(SHELL v1.154.0)。 */
  /* ★ v1.186.0(2026-09-15・老師 iPad 荒島求生⑦⑧⑨三項)本檔零改動,僅版號同步——全部改動都在 minigame_index.html(建造區域雙指縮放/營地選單縮短/對話泡泡橫式/大選單全螢幕/買賣按鈕放大與買東西數量步進器)。對應 index v1.186.0、sw v1.186.0(SHELL v1.153.0)。 */   void 'v1.185.0';   /* ★ v1.187.0 舊版號備查(原本是 D.VER 指派) */   /* ★ v1.185.0(2026-09-15・老師 iPad 荒島九項需求+追加兩項)— 本檔實質改動:①D.ENC 移除 beach(沙灘不會再觸發戰鬥,作為安全的初階採集點,GM 測試戰鬥鈕仍可手動觸發)。其餘(對話框/字體/SOS 位置/物品包放大/戰鬥音樂/QTE 版面/營地角色方向/材料顏色/資源圖示)全在 minigame_index.html,本檔僅版號同步。對應 index v1.185.0、sw v1.185.0(SHELL v1.152.0)。 */   void 'v1.184.0';   /* ★ v1.187.0 舊版號備查(原本是 D.VER 指派) */   /* ★ v1.182.0(2026-09-15・老師「荒島寵物加入條件改為送禮＋答題」)— 野外 10 隻夥伴(leopardcat/bluemagpie/eagle/pangolin/turtle/coconutcrab/treefrog/firefly/macaque/spoonbill)各自新增 food(喜歡的食物,一種生食材或料理)與 quiz(10 題自然知識題庫,答題時隨機抽 5 題);新增 D.PET_RECRUIT={quizPick:5,quizPass:4} 單一調整點;D.PET_BOND_GAIN 新增 levelUp:8(老師需求「寵物升級要加更多親密度」)。⚠ salmon(鮭魚)／barbet(五色鳥)兩隻是阿獺商店直接用貝幣換購,沒有「遇到」這個時刻,本輪刻意不動。 */   void 'v1.180.0';   /* ★ v1.187.0 舊版號備查(原本是 D.VER 指派) */   /* ★ v1.180.0(2026-09-15)D.LOG 新增一筆(自動更新上線);其餘零改動。⚠ 本輪的重點全在 minigame_sw.js 與 minigame_index.html:完整下載曾把網頁本體存進永不清除的島快取,害裝置從按下下載那一刻起就被凍結在當時的版本(老師卡在 v1.169.0 十輪的真因)。 */   /* ★ v1.179.0(2026-09-15)D.LOG 新增一筆(暫時只剩 GM 測試);其餘零改動。 */   /* ★ v1.178.0(2026-09-15)D.LOG 新增一筆(回營地不再卡載入、教學條讓開血條);其餘零改動。 */   /* ★ v1.177.0(2026-09-15)D.LOG 新增一筆(🆘 自救鈕與測試版告知);其餘零改動。 */   /* ★ v1.176.0(2026-09-15)D.LOG 新增一筆；其餘零改動。 */   /* ★ v1.175.0(2026-09-15)新增 D.LOG：學生看的更新日誌資料表（新增一版只要在最上面插一筆，index 端不必動）。 */   /* ★ v1.174.0(2026-09-15・對應 index v1.174.0：⚙ 版本/更新鈕、物品包圖示放大加名稱、清單圖示稽核)。本檔零改動,僅版號同步。 */   /* ★ v1.173.0(2026-09-15・對應 index v1.173.0：回營地卡住根治、大地圖 LOGO 移右下、採集 QTE 版面)。本檔零改動,僅版號同步。 */   /* ★ v1.172.0(2026-09-15・對應 index v1.172.0):D.IMG 新增 logo: 'island_logo.webp'(大地圖左下角去背 LOGO,選配)。其餘零改動。 */   /* ★ v1.171.0(2026-09-15・對應 index／sw v1.171.0:完整下載安裝後圖片音樂載入變慢的三個根因修正)。本檔零改動,僅版號同步。 */   /* ★ v1.170.0(2026-09-15・對應 index v1.170.0:HUD 資源項濃縮成倉庫圖示 🏚,點擊展開完整資源總覽)。本檔零改動——完整清單直接讀現成的 D.ITEM_ORDER／D.ITEMS,僅版號同步。 */   /* ★ v1.169.0(2026-09-15・對應 index v1.169.0:強制橫式提醒層 + 英雄選單右側版面重配)。本檔零改動,僅版號同步。 */   /* ★ v1.168.0(2026-09-15・對應 index v1.168.0:PC/iPad 版面溢出量測與修正)。本檔零改動,僅版號同步。 */   /* ★ v1.167.0(2026-09-15・死鍵稽核:「確認每個功能都有用」)— 🐾【最大一項】16 隻夥伴的天賦被動原本**只有文字沒有效果**(只有 4 隻是用 u.k==='bear' 這種硬寫,其餘 12 隻全是死鍵)。改成資料驅動:island_db 每隻帶 tal:{效果鍵:值},index 端只有 islPetTal(單位,鍵)／islPetTalAll／islPartyTal 三個出口,16 個效果鍵全部接上消費點——coverAddP 坦克代受機率(黑熊)、cutP 減傷(穿山甲)、thornP 反震(椰子蟹)、shieldP 護盾加成(綠蠵龜)、stunAddP 暈眩機率(獼猴)、sealAdd 封招延長(五色鳥)、healOutP 治療輸出(梅花鹿)、rainHealP 雨天治療(樹蛙)、lowHealP 半血治療(鮭魚)、perAllyAtkP 每多一位夥伴加攻(藍鵲)、lowHpAtkP 目標半血加攻(石虎)、firstDmgP 先手加傷(領角鴞)、critP 普攻暴擊(大冠鷲)、darkAtkP 暗處全隊攻擊(螢火蟲)、ctrlSpdP 控場成群加速(黑面琵鷺)、encAdd 野外多走幾步才遇敵(海鷗小白)。四隻原本寫不出效果的天賦文案一併改寫成寫得出來的(石虎夜襲→目標半血、螢火蟲命中→暗處攻擊、小白資源點→遇敵步數、領角鴞先手→隊友中第一個出手)。隊友普攻與專屬指令共用同一支 islPetAtk,天賦才不會只對其中一種生效。🔧 其餘死鍵:PET_XP.lose 補上消費點(打輸也給一點經驗,不讓學生白忙)、PET_BOND_GAIN.feed 補上「🍖 餵食」(圖鑑卡片,花一道料理換親密度;只吃料理不吃生食材)、PET_BOND_GAIN.dayTogether 補上(新的一天編組裡的夥伴親密度 +1)、PARTY.FRIEND_READONLY 接上真正的消費點(islPetsGainAfterWin 的跳過條件);PARTY_FRIEND.SNAP_ON/FIELDS 與 PET_XP.raid 三個無法有消費點的鍵直接移除。🧪 稽核器改成資料驅動(讀資料表現有欄位反查 index 消費點),重跑死鍵＝0。平衡沙盤重跑,曲線幾乎不變(遺跡 73→79%、火山 89→93%)。 */   /* ★ v1.166.0(2026-09-15・P4:步數遇敵 + 平衡稽核)— ①【老師需求⑤】野外遇敵改步數制 islEncStep():每走 D.ENC_STEP.min~max 步(15~30)隨機遭遇,戰後欠 safeSteps(8) 步才重新計數。「一步」＝踏進新格子(不是一幀也不是按一次鍵),慢走快走遇敵率才一樣;計數器只放 _IS 不寫存檔。舊的踩地雷式(islSpawnDaily 生成 _IS.mines + islMineCheck)整段保留但停用——只要 D.ENC_STEP 存在就不生成任何遇敵點,兩套並存會雙重觸發密到走不動;拿掉 D.ENC_STEP 即自動回到舊制。步數制的 mine 是合成物件(idx −1),islBattleEnd 只在 idx≥0 時才寫 daily.mines、islBattleClose 只在 idx≥0 時才刪 .isl-mine 元素。②【平衡稽核】沙盤跑 11 區 ×(0/1/2/3 位隊友)×150 場。第一輪發現滿編 100% 勝率且主角剩血 93~100%——根因不是等級太低而是**治療量壓過傷害**(草藥療傷 25%/cd2、露水治癒 20%/cd1 等於無限續航),改成 18%/cd3 與 15%/cd2;D.ENC 等級再上調一段(森林 4-7 … 遺跡 20-27、火山 24-31,沙灘維持不動因為那區還沒有隊友)。③【平衡】戰鬥中倒下的隊友當天不能再上場(rec.rest,明天自動歸隊;三條結束路徑勝/敗/逃都標記),編組頁顯示「💤 休息中」。刻意不做跨場扣血——「今天不能上場」對中低年級好懂,也不會逼他們一直跑回營地。調校後(寵物等級壓成主角的一半):早期 1 位隊友就穩、湖泊~山谷要 2~3 位、遺跡/火山滿編 73~89%,單人在中後段 0~11%——招募隊友從此是必要而不是裝飾。 */   /* ★ v1.165.0(2026-09-15・P3:UI 與招募)— 🐾 三個入口掛進 👤 角色子選單:**🧭 探險編組**(3 格,站位預覽由右到左＝前鋒到後排;選好友時整頁先跑 islFriendsRefresh 重抓名片＝老師裁定 2,借用版同場限一位、標明不可更改不會升級)、**📖 夥伴圖鑑**(16 隻卡片,已擁有顯示 Lv/親密度/四維/專屬指令/天賦/自然知識,未擁有顯示取得方式;商店款可直接用貝幣換)、**🎯 特殊指令**(裝設 3 格 + 已解鎖清單)。招募三條路:①訓練師課題通過後跳邀請(只有台灣黑熊/梅花鹿/領角鴞,陸蟹維持純訓練師)②海鷗小白在營火蓋好且森林解鎖後可邀請③野外馴養成功時擲 islPetWildRoll(機率讀 D.PETS[].get.p,並吃既有 tameP 天賦;刻意不另開資源點與圖片)。第一次取得會自動補進空的編組格(不然學生招募完還要再進一次編組頁,低年級最常見的回報就是「抓到了為什麼戰鬥沒出現」)。🎯 特殊指令:野外類掛在 🗺 探索子選單(沒裝就不出現,不放空按鈕)、戰鬥類每個各一顆按鈕插在動作列(每場各 1 次,用過變灰),AP 在 islCmdUse 統一扣;CMD_SCAN 進掃描模式(遇敵點現形+資源點金色光暈,只對當天那一區有效,islEnterZone 逐次 toggle 收掉)、CMD_QUICKPICK 下一次採集直接 ★★★(旗標一次性;刻意不寫進 note,note 在各活動分支會被覆蓋)、CMD_REST 野外回 30% 體力。island_db:CMD_CALL 由 both 改 battle(野外沒有隊友單位可治療,掛野外會變成按了沒反應的死按鈕)。 */   /* ★ v1.164.0(2026-09-15・P2:戰鬥引擎 1v1 → 組隊)— 🐾 主角+最多 3 位隊友 對 1~4 隻魔物。①引擎改「擴充」不「重寫」:_islBt.m 改成指向 _islBt.ms[mi] 的「目前鎖定目標」指標,既有 QTE/智取/絕招/包紮/流血/破防/反擊/不良狀態/地下層全部零改動照常運作;側別字串擴成 p/a0~a2/m0~m3('m'=目前目標的別名),$('isl-bt-'+side) 一律改走 islBtEl()。②回合順序 主角 → 隊友(依站位由前到後) → 魔物(逐隻);islBtMonTurn 改成驅動器,同一輪第一次呼叫先跑隊友,十幾處既有呼叫點一行都不用改。③站位:坦克 0 → 主角 1 → 攻擊 2 → 控場 3 → 治療 4,由 JS 依人數算 inline 座標;魔物依編號往右排。④魔物選目標依站位權重,坦克型可代替後排承受(TANK_COVER_P/TANK_CUT_P,台灣黑熊天賦再 +15%)。⑤隊友自動行動:冷卻好了放專屬指令,否則普通攻擊;16 招全部讀 D.PET_CMDS[].fx(本輪補上數值),支援 傷害/多段/全體/必中/暴擊加成/暈眩/單體與全體治療/解除不良狀態/護盾/攻防速全隊增益/代受/嘲諷/命中與速度減益/封暴擊/先手。⑥速度增減益換成迴避率(上限 25%),封招對沒有技能的魔物解釋成「打不出暴擊」,避免出現看不出差別的空效果。⑦勝利結算改整組逐隻結算(貝幣與掉落各一份,🔬 仍吃每日上限);上場寵物給經驗與親密度並自動升級(上限 50),借用版好友一律不寫回存檔(老師裁定 3)。⑧上方血條改成左右兩欄清單(沿用 .bt-hpbox 讓 iPad 放大覆寫繼續生效),點魔物那一列或舞台上的魔物即可換鎖定,換目標會清掉破防/防禦下降累積。⑨野外遇敵戰曲改播 D.BT.BGM_WILD(貓空小怪戰曲五選一),地下層與夜襲維持 raid/raid2。⑩進區域時隊伍未滿會提醒(D.ENC_TEAM_HINT,只提醒不擋人)。⑪island_db:16 招補 fx 數值;D.ENC 等級範圍沙盤實跑後全面下修(原 P1 訂到 Lv30~44,乘上每級 +18%HP/+12%攻再乘 4 隻會直接秒殺學生)。 */   /* ★ v1.163.0(2026-09-15・老師《寵物加入戰鬥／探險編組》需求 P1:資料層)— 🐾 新增 D.PET_TYPES(四型與站位 row)/D.PARTY(主角+3 隊友、坦克代受、借用版好友唯讀)/D.PARTY_FRIEND(每次開編組頁重抓快照)/D.PET_CMDS(16 個夥伴專屬指令)/D.PETS(4 位 NPC 夥伴 + 12 隻台灣寵物,各自 b 基礎值與 g 每級成長、天賦、取得方式、自然知識)/D.PET_ORDER/D.PET_LV(上限 50)/D.PET_XP/D.PET_BOND(親密度 5 階);🎯 天賦星域新增「特殊指令星域」(D.SK_CMDS 8 個指令 + SK_CMD_1~8 八個節點,座標全落在星圖右下方空白區,既有 41 個節點零更動;裝設上限 D.SK_CMD_SLOTS=3,使用消耗 ⚡AP);⚔ D.ENC 全表重排(num 每場 1~4 隻、lv 各區等級範圍)+ D.ENC_STEP(15~30 步遇敵,戰後 8 步安全)+ D.ENC_TEAM_HINT(隊伍未滿提醒門檻)+ D.BT.BGM_WILD(野外遇敵改播貓空小怪戰曲五選一);🖼 D.IMG 自動登記 96 張夥伴戰鬥立繪鍵 bt_pet_<key>_<6 態>(全部選配,缺圖退 idle→emoji)。⚠ 本輪純資料與存檔欄位,戰鬥引擎仍是 1v1,P2 才改寫。 */   /* ★ v1.162.0(2026-09-14・老師「效果要對島上各種玩法都有幫助，還要有提升寵物能力的」)— 29 個節點各自加一個「島上用」的第二效果與對應說明文字：QTE 指針變慢(qteSlowP)、甜蜜點擴大(sweetP)、走路速度(moveP)、每日 AP(apAdd)、砍樹/採石/捕魚產量(chopAdd/quarryAdd/fishAdd)、建造製作品質(craftStar)、失誤受傷減輕(hurtCutP)、採集作答時間(actSecP)，以及寵物三鍵 tameP/petYieldP/petFeedSaveP。節點數量、座標、前置關係全部不變（星圖版面零影響）。 */   /* ★ v1.161.0(2026-09-14・對應 index v1.161.0：🌟 天賦星域 index 端邏輯接上)。本檔零改動（SK_* 系列自 v1.150.0 就已備好），僅版號同步。 */   /* ★ v1.160.0(2026-09-14・對應 index v1.160.0：🤒 不良狀態 5 種 index 端邏輯接上)。本檔零改動（D.STATUS 系列自 v1.150.0 就已備好），僅版號同步。 */   /* ★ v1.159.0(2026-09-14・對應 index v1.159.0：載入效能根治——更新鈕不再清掉完整下載快取、素材改同源、SW 快取策略改版)。本檔零改動，僅版號同步。 */   /* ★ v1.158.0(2026-09-14・對應 index v1.158.0:NPC 名牌行高、敲釘子 6×6、採集/砲樹 QTE 拉桿與按鈕放大延長)。本檔零改動,僅版號同步。 */   /* ★ v1.157.0(2026-09-14・對應 index v1.157.0:營地走路動作模組共用化+尺寸依帳篷高度動態算、品質小遊戲版面重排、走路腳步聲不再誤當連續點擊)。本檔零改動,僅版號同步。 */   /* ★ v1.156.0(2026-09-14・選擇題錯誤選項加長 第 3 批 60 題):手法同前兩批。改寫後「唯一最長」比例 186/412(45%) → 126/412(31%)。剩 126 題續做。 */   /* ★ v1.155.0(2026-09-14・選擇題錯誤選項加長 第 2 批 50 題):手法同第 1 批(正確答案原文與 a 索引不動、每個錯誤選項顯示寬度 ≥ 正確答案、每個都是真的迷思概念不是填充字)。改寫後「唯一最長」比例 241/412(58%) → 186/412(45%)。剩 186 題分批續做。 */   /* ★ v1.154.0(2026-09-14・對應 index v1.154.0 角色能力浮窗說明改版):本檔零改動,僅版號同步。 */   /* ★ v1.153.0(2026-09-14・老師:「把所有選擇題的錯誤選項字數也加長(至少跟正確答案一樣長),避免玩家覺得每次選最長的就是正確答案,失去思考的教學目的」)— 第 1 批:落差最大的 50 題逐題改寫錯誤選項。原則:①正確答案原文與 a 索引完全不動 ②每個錯誤選項顯示寬度 ≥ 正確答案 ③必須是「真的有人會這樣想」的迷思概念,不是填充字。改寫後「正確答案是唯一最長」的比例 291/412(71%) → 241/412(58%)。⚠ 剩下 241 題分批續做,一輪 40~60 題。 */   /* ★ v1.152.0(2026-09-14・老師四項):①11 區 mask 全部依場景實圖逐格重建(比周圍暗多少判立體物、藍色判水域、火山另判岩漿;去雜點後 BFS 連通驗證,不可達的可走格一律封起來)。②229 個固定座標(各區 spawn pool/gullSpot/puzzle/訓練師 spot)吸附到最近的可走格,不再硬挖障礙格。③D.TRAINERS 四隻新增 sz(依真實體型比例的顯示高度 px,玩家 96px 為基準);黑熊/領角鴞站位挪到寬敞處。 */   /* ★ v1.151.0(2026-09-14・對應 index v1.151.0 營地設施搬移/鏡像 + 主角自由走動):本檔零改動,僅版號同步(index 的 ?v= 快取破壞字串一併 bump)。 */   /* ★ v1.150.0(2026-09-14・老師《戰鬥系統擴充設計規格 v1.0》第一輪:技能樹＋不良狀態):新增 D.SK_CANVAS/D.SK_GALAXY/D.SK_ACTS/D.SK_NODES(46 節點)/D.SK_MED_LINK/D.SK_TITLES/D.SK_RESPEC 與 D.STATUS/D.STATUS_ORDER/D.STATUS_ROLL(5 種不良狀態)。⚠ 本檔版號自 v1.30.0 起與 index 端 MG_VER 對不上(index 已走到 v1.149.0),本輪起直接對齊 index 版號,日後兩邊同號。台灣寵物 12 隻(規格書第四章)留待下一輪。 */   /* ★ v1.30.0(2026-09-13・老師「初始服裝力行運動服改名運動服」):D.CLOTHES[0].n 顯示名稱改「運動服」(圖檔名 cloth_*_c0 與資料鍵不變,舊存檔零影響)。 */   /* ★ v1.29.0(2026-09-13):20 個落在水域 '~' 的資源錯點全部移到緊鄰水邊的可走岸格(溪流 9、岩岸 3、湖泊 4、山谷 3、洞窟 1);根因是 v1.115.0 依場景圖重建遮罩後沒重跑可達性稽核。⚠ index 端 v1.133.0 另加了一道執行期可走格濾網(islSpawnDaily)當雙保險，下次重建遮罩再歸位一次也不會出現永遠採不到的點。 */   /* ★ v1.28.0(2026-09-13):內心話 D.MONO、操作音效 D.SFX_MAP、章節劇情 STORY.chapters/notes、少年髮型 LAYER_ADJ 重算。 */   /* ★ v1.27.0(2026-09-13):武器 6 種 × 5 階段外觀圖鍵 wp_*(Lv5/10/15/20 換圖)。 */   /* ★ v1.26.0(2026-09-13):分層造型微調表 D.LAYER_ADJ(GM 造型工房的預設值)。 */   /* ★ v1.25.0(2026-09-13):建築施工秒數 BUILD_SECS;武器上限 20 級 + 熟練值 + 分階段升級素材。 */   /* ★ v1.24.0(2026-09-13):採集題庫 15 → 200 題。 */   /* ★ v1.23.0(2026-09-13):地下層改回合制,DUNGEON.intro 改寫。 */   /* ★ v1.22.0(2026-09-13):回合制遇敵戰鬥(MON_BT/ENC/BT)+ 6 種武器(WEAPONS)+ 大葉來源(森林月桃葉叢/林投附帶)+ 戰鬥立繪 IMG 鍵。 */   /* ★ v1.21.0(2026-09-13):採集改名、漂流木/礁岩/料理/裝飾圖鍵。 */   /* ★ v1.20.0(2026-09-13):賣價倍率/沙灘木石/AP 10 與各活動 AP/採集輕中重/疲勞泡泡。 */   /* ★ v1.19.0(2026-09-13):島名 60×60、STAT_MAX/SKILL_MAX 50、分層造型 IMG 24 張。 */   /* ★ v1.18.0(2026-09-13):11 區遮罩重建 + 地標重標。 */   /* ★ v1.17.0(2026-09-12):好友營地唯讀畫面常數 COOP_BOARD_PUB/COOP_DECO_PUB。 */   /* ★ v1.16.0(2026-09-12・老師四項修正):重畫 valley 遮罩(石橋過河,水域真的不可走)+ river/rock/lake/cave 共 8 個資源點位移到岸上,全 11 區水域全面禁止進入後仍 100% 可達(BFS 驗證)。 */   /* ★ v1.15.0(2026-09-12):無人島命名(ISLAND_ADJ/ISLAND_NOUN)+好友連線合作資料常數(COOP_MAX/COOP_HEARTBEAT_SEC/COOP_STALE_SEC/COOP_GONE_SEC)。 */   /* ★ v1.14.0(2026-09-12):留言板 BOARD_* + 阿獺委託板 QUEST。 */   /* ★ v1.13.0(2026-09-12):好友信箱資料常數。 */   /* ★ v1.12.0(2026-09-12):帆船+結局+回憶紀錄資料。 */   /* ★ v1.11.0(2026-09-12):甲乙丙 — 8 魔物/瞭望台/地下層/好友守夜資料。 */   /* ★ v1.10.0(2026-09-12):14 張場景改 .jpg。 */   /* ★ v1.9.0(2026-09-12):遮罩重校 + seed 圖。 */   /* ★ v1.8.0(2026-09-12):WEATHER + 台灣化。 */   /* ★ v1.7.0(2026-09-12 P4-b):TRAINERS。 */   /* ★ v1.6.0(2026-09-12 P4-a):SHOP + CODEX。 */   /* ★ v1.5.0(2026-09-12 P3-c):11 區首次進入內心話(STORY.zoneIntro)、小白各區提示(STORY.gullZone);BGM 由 index 端 islBgm 控制 */   /* ★ v1.4.0(2026-09-12 P3-b):懸崖/山谷/遺跡/火山四區、製作台與工具(鐵斧/鐵鎬/好釣竿/藤籃)、草藥/蜂蜜/遺物物品、四區解謎點、製作題庫 */   /* ★ v1.3.0(2026-09-12 P3-a):湖泊/洞窟兩區、科技研究(火把/滑輪/水車/電路)、各區解謎點題組、鐵礦/水晶物品、研究題庫 */   /* ★ v1.2.0(2026-09-12 P2-b):烹飪/種植/畜牧/水利(Grid 引擎首用)資料、農田/畜欄/水道三棟、全建築 Lv1~5、營地 Lv1~3 擴建、裝飾與舒適度、料理/蛋/奶/穀物物品、四庫新題 */   /* ★ v1.1.0(2026-09-12 P2-a):溪流/岩岸/草原、捕魚/打撈/採石、水桶架/木筏/圍牆/火把、防衛戰資料 */
  D.SAVE_VER = 2;          /* ★ 發獎帳本第 0 批 1→2:多了 ISL.led(貝幣/科技點帳本),搬家見 islLedMigrate */ /* 存檔結構版本(缺欄位一律補預設值,絕不因存檔壞掉卡流程) */
  /* ══ ★ v1.175.0(老師:「老師更新內容時,會有更新日誌彈出」)══
     學生看的更新日誌。新增一版 = 在**最上面**插一筆就好,index 端不必動。
     ★ 寫法規則:寫「學生看得懂、跟他有關」的話(這裡是給小朋友看的,不是給工程用的);
       一筆 2~4 條、每條一句話,前面帶一個圖示。技術細節留在 index 的 MG_VER 註解裡。
     ⚠ v 必須與 index 的 MG_VER 同格式(vX.Y.Z):進場比對「比看過的還新就彈」用的是數值比較。
     ⚠ 只要有寫進這張表就會彈給學生看 ⇒ 純內部修正(不影響學生體感的)可以不必寫進來。 */
  D.LOG = [
    { v: 'v1.276.0', d: '2026-09-20', items: [
      '🕹【移動方式優化】野外和營地都拿掉了「跑步」按鈕,方向盤拖到外圈邊緣就會自動用跑步的速度移動(小小移動還是原本走路的速度);連續點地板兩下切換跑步的方式也保留。跳躍按鈕放大了,並且移到方向盤的右邊,更好按。',
      '☁【存檔更穩了】修好了按「存檔」有時候會誤報「沒有存成功」的問題:其實進度大多有存到,只是網路比較慢時舊版看門狗等太短就先跳出失敗視窗;現在會多等一下、多重試幾次才會真的顯示失敗。',
      '🗺【大地圖看得更清楚】大地圖上每個區域的圖示、名稱和怪物等級字都放大了一倍,更容易看清楚要去哪一區。'
    ] },
    { v: 'v1.274.0', d: '2026-09-20', items: [
      '😴 營地的寵物現在會不定時打個小盹(每分鐘有機率睡著一下下,再自己醒來繼續走動),更有生活感。',
      '🌙【按休息前會先問】要結束今天休息時,如果體力(AP)還沒用完,會先明確問你「真的要直接睡覺嗎」,不會不小心睡掉還沒用完的體力。',
      '💤【睡著的畫面】確認要睡覺後,營地的動物們會一起靜靜睡著,畫面慢慢暗下來再進入夜晚,不會突然切黑。',
      '👟【跑步音效】放開跑步鍵/按鈕的當下,跑步聲會立刻停止,不會再拖一段尾音。'
    ] },
    { v: 'v1.273.0', d: '2026-09-20', items: [
      '☑️ 回營地時「選取存入倉庫」和倉庫「取出放入物品袋」的勾選方塊改到每一格的右上角,不會再跟右下角的數量擠在一起。',
      '⚔ 物品包和倉庫裡的物品,現在會直接寫出它在戰鬥中的效果(例如回血多少、加攻擊幾回合),跟商店和戰鬥道具欄看到的是同一份資料。'
    ] },
    { v: 'v1.267.0', d: '2026-09-19', items: [
      '📱 用手機橫著玩的版面整個修好了:以前視窗裡的字和圖太大,一次只看得到一點點內容,按鈕常常被切在畫面外按不到;現在同一個視窗看得到的內容多了約 2~4 倍,商店、探索、休息這些選單不用捲動就全部看得到。',
      '🌿 採集、砍樹這些小遊戲的畫面在手機上不會再把「繼續」按鈕擠出畫面了。',
      '💡 平板(iPad)和電腦的版面完全沒有改變,還是原來的大小。'
    ] },
    { v: 'v1.260.0', d: '2026-09-18', items: [
      '⚔ 戰鬥畫面左側的「保守治療」戰術鈕跟「手動技能」自動/手動鈕,搬到左下角(你的回合訊息框下方),不再擋在隊友血條上。'
    ] },
    { v: 'v1.259.0', d: '2026-09-18', items: [
      '🔊 音樂和音效不再卡頓、延遲或突然斷掉:音效改成先解碼好放在記憶體裡,按下去立刻出聲;背景音樂進荒島就先準備好,換場景不用等;同一首歌也不會再每播幾秒就重新讀一次檔案。',
      '✨ 品質小遊戲的「暴擊」字改成亮色發光,在畫面上一眼就看得到。',
      '🏕 回到營地時主角和寵物忽然變超大的問題修好了:以前只要營地裡第一個設施被你放大過,主角就會跟著被放大同樣倍數。',
      '🔥 營火、火把這些設施圖片底下殘留的一圈灰色陰影清乾淨了。',
      '📋 角色/營地等子選單的黃色視窗加寬,左右兩排按鈕不會再被邊框切到。',
      '👥 好友名單裡「送禮／留言／移除」按鈕改成深色字,看得清楚了。'
    ] },
    { v: 'v1.258.0', d: '2026-09-18', items: [
      '✨ 採集、砍樹、生火、釣魚的品質小遊戲全面變漂亮:命中會彈出繽紛的字、暴擊有彩虹字和星星飛出來、拉桿會發光震動,三星極品的結算畫面還有金色光芒慶祝!',
      '⚔ 戰鬥新玩法:寵物技能改用「計量表」——每個角色行動一次,寵物的計量就會累積,存滿 100% 而且冷卻好了才能施展技能。快滿的時候寵物會發光提醒你!',
      '🤖 戰鬥左側新增「自動/手動」切換鈕:自動模式寵物存滿就自己放技能;手動模式由你決定什麼時候放——點寵物的圖或血條,再按「施展!」就能立刻出招,不會浪費你自己的行動。',
      '📋 戰術鈕搬到畫面左側玩家區,跟自動/手動鈕疊在一起,更好按。',
      '🔑 沒登入帳號時,進入荒島會先提醒你「現在是訪客模式」;想玩自己的進度,點畫面左上角的「👤 未登入帳號 🔑」就能登入、切換到你自己的島嶼!'
    ] },
    { v: 'v1.233.0', d: '2026-09-17', items: [
      '🏃 準備好迎接新的跑步、跳躍與戰鬥動作圖:每一種髮型都有自己的一套,髮色、膚色、衣服顏色會跟你捏的造型一樣。',
      '💇 女生髮型更新:「短髮」換成「妹妹頭單馬尾」,「自然長髮」換成「長直髮」。'
    ] },
    { v: 'v1.232.0', d: '2026-09-17', items: [
      '🏃 跑步和跳躍的身體換成完整的運動服人物,只把頭換成你自己捏的造型,脖子剛好接上,不會再看到身體缺一塊。'
    ] },
    { v: 'v1.231.0', d: '2026-09-17', items: [
      '🏃 主角奔跑有真正的跑步動作了!按住 👟 或雙擊地面跑起來試試看。',
      '🦘 跳躍也換成蹲下→騰空→落地的動作;頭髮、髮色、膚色、衣服顏色都跟你自己捏的造型一樣。'
    ] },
    { v: 'v1.230.0', d: '2026-09-17', items: [
      '🐾 營地裡的夥伴會一步一步走路了,晚上睡覺時會趴下來打呼。',
      '🎒 物品包滿了撿不下的東西,現在會掉在腳邊(今天之內都在),整理完物品包再走過去就能撿回來。',
      '📖 自然圖鑑新增「👑 地圖頭目」分類,打倒頭目就會收錄牠的自然小知識。'
    ] },
    { v: 'v1.229.0', d: '2026-09-17', items: [
      '🌟 天賦星盤重整!每種武器都有自己的招牌機制:弓「🎯專注」越射越準、棍斧「🪓破甲」越敲越脆、錘「🔋蓄力」防禦後一記重擊、長槍「🔱架槍」被打就反刺、迴力鏢「↪彈射」打到兩隻。',
      '🔀 每條武器星域中段要「二選一」走不同路線,最後的 👑 精通節點要用頭目素材才能點亮。砍樹、採石、QTE 這些生活加成集中到新的 🧺 生活技藝星域。',
      '🧙 因為星盤改版,武器星域的點數已經全部還給你,另外送一次免費洗點,重新規劃看看吧!'
    ] },
    { v: 'v1.228.0', d: '2026-09-17', items: [
      '⚔ 武器分成打擊/斬擊/穿刺/射擊/投擲,魔物有硬殼/軟體/飛行/元素屬性。血條旁出現「⬆剋制」就是選對武器了,打起來 +30%!',
      '🔁 戰鬥中可以換武器(換完這回合攻擊只剩一半);每種武器還有自己的特長,例如長槍會搶先刺打斷預告、迴力鏢第二下會彈到另一隻。',
      '💎 ★2 以上的武器或練到 Lv10 會開「鑲嵌槽」,用精英怪和頭目的核心素材鑲上詞條;🛡 防具分輕甲/中甲/重甲,還有寒冷、毒、燒燙、雷抗性。',
      '💍 第一次打倒各區頭目會得到專屬配件(以前打過的會自動補發)。魔物血量變少、攻擊變痛,戰鬥節奏更快了!'
    ] },
    { v: 'v1.227.0', d: '2026-09-17', items: [
      '👑 十個區域各有一隻「地圖頭目」!探索度到 80% 就會出現頭目巢穴,花 ⚡1 挑戰。',
      '🟨 頭目有黃色「韌性條」:用剋制牠的武器、智取選對工具、完美閃避都能削韌性,削光就「破韌」讓牠暈 2 回合、受傷 +50%。',
      '☠ 頭目會倒數放「必殺技」,答對自然題就能找到掩護;血量掉到一半還會變強、叫幫手。',
      '🎁 第一次打倒頭目:天賦點 +2、頭目核心素材 ×2、大量貝幣!打倒火山頭目後還能挑戰 ★2/★3 強化頭目。'
    ] },
    { v: 'v1.226.0', d: '2026-09-17', items: [
      '⚠ 魔物會先「預告」再放招式!看到頭上的 ⚠,可以用智取選對工具取消它,或把牠打暈打斷。',
      '✨ 新增「完美閃避」:魔物攻擊你時畫面會跳出「!」,越快點越好,點得夠快可以完全躲開!',
      '🧠 智取不再是一場一次,改成用完等 3 回合就能再用。',
      '📋 戰鬥右側可以切換夥伴戰術(全力進攻/保護主角/保守治療);寵物跟你打同一隻時還可能「連攜攻擊」。'
    ] },
    { v: 'v1.225.0', d: '2026-09-17', items: [
      '⚔ 戰鬥數值全面翻新:防禦改成「按比例減傷」,再高的攻擊也打不穿厚甲、再厚的甲也不會變無敵。',
      '⭐ 新增「冒險等級」:打贏戰鬥就能升級,體力、攻擊、防禦跟著成長。',
      '👑 野外偶爾會遇到金色名字的「精英怪」,比較強,但一定會掉核心素材。',
      '🗺 各區魔物等級重新排過,越後面的區域越有挑戰;營地裡的寵物也改成跟主角差不多大。'
    ] },
    { v: 'v1.195.0', d: '2026-09-16', items: [
      '⚔ 戰鬥畫面的 HP 條縮短了,點擊主角或隊友可以看到能力與狀態的小視窗。',
      '❤️ 主角和寵物的血量基礎值重新調整過,組隊戰鬥會比之前有挑戰性一點。',
      '🪃 迴力鏢攻擊的傷害數字改成兩段分開跳出來。'
    ] },
    { v: 'v1.194.0', d: '2026-09-16', items: [
      '🐾 探險編組、夥伴圖鑑、隊友選單等所有跟寵物有關的畫面,現在都會顯示寵物圖片。',
      '✨ 玩家使用絕招時也有集中效果線特效,而且玩家和寵物用招式時頭上都會顯示招式名稱。',
      '💚 治療的數字改成亮綠色,還會有綠色發光粒子飄起來。',
      '📜 委託報酬修正:現在交委託拿到的貝幣,保證比直接賣給阿獺商店更多!'
    ] },
    { v: 'v1.193.0', d: '2026-09-16', items: [
      '✨ 寵物使用技能時的特效改成集中效果線,而且施展技能的寵物圖片會暫時變大 2 秒。',
      '⭐ 打倒魔物時的特效改成點擊星星特效。'
    ] },
    { v: 'v1.192.0', d: '2026-09-16', items: [
      '📖 夥伴圖鑑改版,卡片變大變好看,依坦克/攻擊/控場/治療上色。',
      '❤️ 16 隻寵物的血量全面調高,坦克型寵物更耐打了。',
      '🎉 主角和寵物升級時,血量上限會額外多一點點(+3%)。',
      '⚔ 戰鬥下方的攻擊/防禦/逃跑等按鈕圖示和文字都變大了,更好按。'
    ] },
    { v: 'v1.191.0', d: '2026-09-16', items: [
      '⚔ 進入戰鬥時畫面中央會出現「開戰!」的大字。',
      '🔊 戰鬥中攻擊按下去的當下就會有音效(命中/暴擊/落空都不一樣),打贏還會播放勝利音樂,關掉結算視窗時音樂會慢慢淡出。',
      '💬 營地裡角色頭上說話的泡泡改成比較方正的形狀,長句子不會再被切掉看不完整。'
    ] },
    { v: 'v1.190.0', d: '2026-09-16', items: [
      '🍄 修好了採集時「品質小遊戲」材料圖片擋住拉桿的問題,材料圖片改放到最左邊,拉桿和按鈕不會再被蓋住。'
    ] },
    { v: 'v1.189.0', d: '2026-09-16', items: [
      '🏕 修好一個問題:在營地點地板走路時,角色面向偶爾會跑錯(尤其在 iPad 上),現在方向都對了。',
      '🌟 天賦星域改版:上面的說明文字精簡了,星圖看起來更大了,詳細規則收進「📖 更多說明」裡,要看再點開。'
    ] },
    { v: 'v1.188.0', d: '2026-09-16', items: [
      '🏃 野外新增奔跑動作!按住鍵盤 Shift 或畫面左下角 👟 鈕就能用比較快的速度移動。',
      '🦘 野外新增跳躍動作!按空白鍵或畫面左下角 🪽 鈕就能跳一下。',
      '🔊 加強了野外突然遇到魔物、以及進入戰鬥畫面時的音效,現在更有臨場感。'
    ] },
    { v: 'v1.187.0', d: '2026-09-15', items: [
      '🛡 新增 10 種防具!從葉編披肩一路到遺跡守護鎧,在 👤 角色 →「🛡 防具」就能製作和穿上,穿上之後被魔物打會痛很多。',
      '🌟 天賦星域改成接近全螢幕,可以用兩根手指放大縮小看星圖,右上角的 ✕ 一定看得到。',
      '🔧 修好一個玩到一半會突然跳出荒島、跑回小遊戲首頁的問題。'
    ] },
    { v: 'v1.184.0', d: '2026-09-15', items: [
      '👕 造型選項調整:服裝只保留運動服,探險背心裝/島民草編裝/海洋工作服拿掉了;髮型、髮色、膚色、服裝染色都還在,想換顏色照樣可以換。'
    ] },
    { v: 'v1.183.0', d: '2026-09-15', items: [
      '🏕 修好一個會讓整個遊戲當掉的大問題:先去野外走一趟、再按「回營地」時,畫面會整個沒反應。現在按下去馬上就到營地。',
      '🔄 更新變得更聰明了:以後只有真的改過的檔案才會重新下載,已經下載好的圖片、音樂、音效不會被刪掉,也不會重抓一次。'
    ] },
    { v: 'v1.182.0', d: '2026-09-15', items: [
      '🐾 野外遇到新夥伴的方式改了!現在要先送牠喜歡的食物,再答對幾題自然知識題,牠才會正式搬進營地。',
      '🍖 每天都可以送禮物給你的寵物夥伴,會冒愛心特效喔!',
      '🎉 帶寵物去打贏戰鬥、幫牠升級,都會讓你們更要好。'
    ] },
    { v: 'v1.180.0', d: '2026-09-15', items: [
      '🔄 遊戲會自己更新了!以後老師修好東西,你一進來就是最新版,不用再自己按更新。',
      '🐛 修好一個大問題:按過「完整下載」的平板,以前會卡在下載那一天的舊版本,不管怎麼重開都換不掉。',
      '💾 你辛苦下載的圖片和音樂全部保留,這次只會重新抓程式本身,不用再等一次 60~120MB。'
    ] },
    { v: 'v1.179.0', d: '2026-09-15', items: [
      '🔧 荒島求生暫時關起來整修,目前只有老師的帳號進得來測試。',
      '☁ GM 測試的島恢復存到自己的帳號雲端,好友／信箱／留言板也一起回來了。'
    ] },
    { v: 'v1.178.0', d: '2026-09-15', items: [
      '🏕 回營地不會再卡在「載入營地」了——按下去直接就進去,背景圖自己慢慢出現。',
      '📘 戰鬥的時候,上面的教學說明會讓開,不再擋住雙方的血條。'
    ] },
    { v: 'v1.177.0', d: '2026-09-15', items: [
      '🆘 畫面右下角多了一顆 🆘 鈕:卡住的時候按它,可以「存檔並回到營地」,不用關掉重開。',
      '📋 同一顆 🆘 也可以「回報錯誤給老師」——它會自動幫你抄好資訊,你只要寫一句發生什麼事再按複製。',
      '⚠ 提醒:現在是測試版,你的進度在正式推出的時候會全部清除喔!',
      '💾 已經登入的人按 💾 存檔,不會再誤報「沒有存成功」了。',
      '⚔ 戰鬥萬一卡住不動,20 秒後會自動把行動權還給你。'
    ] },
    { v: 'v1.176.0', d: '2026-09-15', items: [
      '🏕 回營地再也不會卡住：就算圖片一直載不出來，最多等 6 秒也會自動進去。',
      '▶ 載入畫面等超過 2.5 秒會出現「直接進去」，不想等就按它。'
    ] },
    { v: 'v1.175.0', d: '2026-09-15', items: [
      '🏝 荒島求生開放試玩囉!不用登入也可以直接玩。',
      '📱 測試期間進度只留在這台平板,換一台平板就是另一座島,也還不會記到你的帳號裡。',
      '📜 之後老師更新內容,一進來就會跳出這張「更新日誌」告訴你改了什麼。',
      '🔄 想知道自己玩的是哪一版:右上角 ⚙ 裡面有「版本」,有新版也可以從那裡更新。'
    ] },
    { v: 'v1.174.0', d: '2026-09-15', items: [
      '🎒 物品包的圖片變大了,而且每個東西下面都會寫名字,不用再猜那是什麼。',
      '🔍 各種清單裡的小圖片在 iPad 上也一起放大,看得更清楚。'
    ] },
    { v: 'v1.173.0', d: '2026-09-15', items: [
      '🏕 從野外回營地不會再卡很久、也不會突然跳出遊戲了。',
      '🎯 採集的「按住拉…放手」按鈕和長條移到畫面正中央,材料圖片放到左邊,比較好按。'
    ] }
  ];

  D.CELL = 64;             /* 一格 px */
  D.COLS = 32; D.ROWS = 24;

  /* ── 素材檔名(minigame/img/<file>.png;程式端缺圖一律 onerror 退回 emoji,可分批上傳) ── */
  D.IMG = {
    /* ★ v1.172.0 老師:大地圖左下角放遊戲 LOGO(去背圖)。副檔名寫在值裡 ⇒ mgPicUrl 照用,不會被自動補成 .png。
       選配:檔案還沒上傳時 index 端 onerror 會整塊收起來,畫面不會出現破圖。 */
    logo: 'island_logo.webp',
    /* ★ v1.676.0 野外可撿取資源 16 張(Codex 1219b 交件，Claude 驗收) */
    pick_berry: 'island_pick_berry.webp', pick_bug: 'island_pick_bug.webp', pick_crystal: 'island_pick_crystal.webp', pick_egg: 'island_pick_egg.webp', pick_feather: 'island_pick_feather.webp', pick_grain: 'island_pick_grain.webp', pick_leaf: 'island_pick_leaf.webp', pick_ore: 'island_pick_ore.webp', pick_pebble: 'island_pick_pebble.webp', pick_relic: 'island_pick_relic.webp', pick_seed: 'island_pick_seed.webp', pick_shell: 'island_pick_shell.webp', pick_silk: 'island_pick_silk.webp', pick_stone: 'island_pick_stone.webp', pick_trash: 'island_pick_trash.webp', pick_wood: 'island_pick_wood.webp',
    /* ★ P2-b(v1.2.0) */
    zone_cliff: 'island_zone_cliff.jpg', zone_valley: 'island_zone_valley.jpg', zone_ruins: 'island_zone_ruins.jpg', zone_volcano: 'island_zone_volcano.jpg', bld_bench_1: 'island_bld_bench.png', res_herb: 'island_res_herb.png', res_honey: 'island_res_honey.png', res_relic: 'island_res_relic.png', node_nest: 'island_node_nest.png', node_herb: 'island_node_herb.png', node_hive: 'island_node_hive.png', node_grain: 'island_node_grain.png', node_relic: 'island_node_relic.png', node_lava_rock: 'island_node_lava_rock.png',   /* ★ P3-b */
    zone_lake: 'island_zone_lake.jpg', zone_cave: 'island_zone_cave.jpg', res_ore: 'island_res_ore.png', res_crystal: 'island_res_crystal.png', node_lakefish: 'island_node_lakefish.png', node_lotus: 'island_node_lotus.png', node_ore: 'island_node_ore.png', node_crystal: 'island_node_crystal.png', node_glowshroom: 'island_node_glowshroom.png',   /* ★ P3-a */
    bld_farm_1: 'island_bld_farm.png', bld_farm_3: 'island_bld_farm_lv3.png', bld_pen_1: 'island_bld_pen.png', bld_pen_3: 'island_bld_pen_lv3.png', bld_canal_1: 'island_bld_canal.png',
    res_seed: 'island_res_seed.png', res_egg: 'island_res_egg.png', res_milk: 'island_res_milk.png', res_grain: 'island_res_grain.png',
    node_chicken: 'island_node_chicken.png', node_goat: 'island_node_goat.png', node_rabbit: 'island_node_rabbit.png',
    zone_river: 'island_zone_river.jpg', zone_rock: 'island_zone_rock.jpg', zone_grass: 'island_zone_grass.jpg',   /* ★ P2-a */
    bld_bucket_1: 'island_bld_bucket.png', bld_raft_1: 'island_bld_raft.png', bld_wall_1: 'island_bld_wall.png', bld_torch_1: 'island_bld_torch.png',
    res_fish: 'island_res_fish.png', res_trash: 'island_res_trash.png', res_reed: 'island_res_reed.png', res_water: 'island_res_water.png',
    node_fish: 'island_node_fish.png', node_reed: 'island_node_reed.png', node_pebble: 'island_node_pebble.png', node_stone: 'island_node_stone.png',
    node_trash: 'island_node_trash.png', node_shell: 'island_node_shell.png', node_seedgrass: 'island_node_seedgrass.png', node_fibergrass: 'island_node_fibergrass.png',
    camp_night: 'island_camp_night.jpg', mon_shadow: 'island_mon_shadow.png', mon_beetle: 'island_mon_beetle.png', mon_bat: 'island_mon_bat.png', mon_boar: 'island_mon_boar.png',
    mon_slime: 'island_mon_slime.png', mon_ember: 'island_mon_ember.png', mon_basilisk: 'island_mon_basilisk.png', mon_spark: 'island_mon_spark.png', mon_guardian: 'island_mon_guardian.png', bld_tower: 'island_bld_tower.png', bld_tower_1: 'island_bld_tower.png', bld_ship: 'island_bld_ship.png', bld_ship_1: 'island_bld_ship.png',   /* ★ v1.28.0(老師回報「建造－瞭望台和帆船的圖片缺失」)— 根因:程式一律用 `b.img + '_1'` 取 Lv1 圖(見 islCampBuildMenu / islCampPaint),但這兩棟當初只登記了不帶 _1 的鍵 ⇒ 查無 → 破圖。16 棟建築逐棟比對,只有這兩棟缺;圖檔本身在 repo(256×256 RGBA)完全正常,所以補鍵即可,不必重畫。 */ ending_sail: 'island_ending_sail.jpg',   /* ★ v1.12.0 帆船建築/結局揚帆圖(缺圖退 emoji) */   /* ★ v1.11.0 四魔物+守墓石像+瞭望台(缺圖退 emoji) */
    map:      'island_map_base.jpg',            /* 2048×1536 大島底圖 */
    zone_beach:  'island_zone_beach.jpg',       /* 2048×1536 區域場景 */
    zone_forest: 'island_zone_forest.jpg',
    camp:     'island_camp_day.jpg',            /* 1024×768 營地 */
    bld_campfire_1: 'island_bld_campfire.png', bld_campfire_3: 'island_bld_campfire_lv3.png',
    bld_tent_1:     'island_bld_tent.png',     bld_tent_3:     'island_bld_tent_lv3.png',
    bld_storage_1:  'island_bld_storage.png',  bld_storage_3:  'island_bld_storage_lv3.png',
    res_wood: 'island_res_wood.png', res_stone: 'island_res_stone.png', res_fiber: 'island_res_fiber.png',
    res_berry: 'island_res_berry.png', res_leaf: 'island_res_leaf.png', res_mushroom: 'island_res_mushroom.png',
    res_shell: 'island_res_shell.png', res_pebble: 'island_res_pebble.png', res_feather: 'island_res_feather.png',
    node_tree: 'island_node_tree.png', node_stump: 'island_node_stump.png',
    node_palm: 'island_node_palm.png', node_bush: 'island_node_bush.png', node_bush_empty: 'island_node_bush_empty.png',
    node_mushroom: 'island_node_mushroom.png',
    gull_normal: 'island_npc_gull_normal.png', gull_happy: 'island_npc_gull_happy.png', gull_worry: 'island_npc_gull_worry.png',
    ui_dialog: 'island_ui_dialog.png', ui_bag: 'island_ui_bag.png',
    /* ★ v1.216.0 老師回報「圖示明明有上傳卻一直說沒上傳」— 稽核 index 端 v1.202.0「按鈕/選單ICON全部先掛好」
       那輪新增的 48 個 ui_* 圖鍵,只有 ui_dialog/ui_bag 兩個真的登記進 D.IMG,其餘 46 個從頭到尾沒進這張表,
       所以 islIcoHtml 一律查無 → 顯示破圖佔位「圖片還沒上傳」,即使老師真的已經把檔案傳到 repo 也沒用
       (islImgUrl 連檔名字串都組不出來,根本不會發出那個 HTTP 請求)。逐一對 raw.githubusercontent 實測
       HTTP 200,47 個裡 46 個真的都在(檔名規則沿用既有 island_ui_<key>.png),只有 ui_bld 缺檔(自然退回 emoji)。 */
    ui_ail: 'island_ui_ail.png', ui_amb: 'island_ui_amb.png', ui_ambsfx: 'island_ui_ambsfx.png', ui_ap: 'island_ui_ap.png',
    ui_armor: 'island_ui_armor.png', ui_bgm: 'island_ui_bgm.png', ui_board: 'island_ui_board.png', ui_build: 'island_ui_build.png',
    ui_bld: 'island_ui_bld2.png',   /* ★ v1.219.0 老師截圖回報 repo 裡其實是 island_ui_bld2.png(多一個 2,不是 ui_build 的重複檔)——
       這不是命名錯誤,是兩張不同的圖:ui_build 是側欄「🔨 建造」按鈕圖示,ui_bld 是頂部 HUD「🏗 設施 X/Y」藥丸圖示,
       語意不同、本來就該各自一張。上一輪只搜了不帶 2 的 island_ui_bld.png(404)就判定沒上傳,漏找了真正存在的檔名。 */
    ui_camp: 'island_ui_camp.png', ui_camplv: 'island_ui_camplv.png', ui_char: 'island_ui_char.png', ui_pet: 'island_ui_pet.png', ui_pethouse: 'island_ui_pethouse.png', ui_petnews: 'island_ui_petnews.png', /* ★ v1.527.0 GPT 依現有畫風補:營地右側「夥伴」鈕、夥伴小屋、夥伴更新 */ ui_charstat: 'island_ui_charstat.png',
    ui_cmd: 'island_ui_cmd.png', ui_codex: 'island_ui_codex.png', ui_craft: 'island_ui_craft.png', ui_day: 'island_ui_day.png',
    ui_deco: 'island_ui_deco.png', ui_ending: 'island_ui_ending.png', ui_expand: 'island_ui_expand.png', ui_explore: 'island_ui_explore.png',
    ui_farm: 'island_ui_farm.png', ui_feast: 'island_ui_feast.png', ui_friends: 'island_ui_friends.png', ui_fullscreen: 'island_ui_fullscreen.png',
    ui_gear: 'island_ui_gear.png', ui_go: 'island_ui_go.png', ui_heal: 'island_ui_heal.png', ui_hp: 'island_ui_hp.png',
    ui_look: 'island_ui_look.png', ui_mail: 'island_ui_mail.png', ui_party: 'island_ui_party.png', ui_pen: 'island_ui_pen.png',
    ui_petdex: 'island_ui_petdex.png', ui_res: 'island_ui_res.png', ui_research: 'island_ui_research.png', ui_reset: 'island_ui_reset.png',
    ui_rest: 'island_ui_rest.png', ui_save: 'island_ui_save.png', ui_sfx: 'island_ui_sfx.png', ui_shell: 'island_ui_shell.png',
    ui_shop: 'island_ui_shop.png', ui_sleep: 'island_ui_sleep.png', ui_sos: 'island_ui_sos.png', ui_talent: 'island_ui_talent.png',
    ui_tower: 'island_ui_tower.png', ui_weapon: 'island_ui_weapon.png',
    sheet_boy: 'island_body_sheet_boy.png', sheet_girl: 'island_body_sheet_girl.png',
    /* ending_sail 已在上方登記(同一張 island_ending_sail.jpg,大地圖外圍海面底圖也共用它;★ v1.332.0 刪掉這裡重複的同名鍵,值完全相同、零行為差異) */
    /* ★ v1.21.0 選配(尚未上傳,缺圖退 emoji):沙灘漂流木/礁岩碎石資源點(192)、7 道料理(128)、12 種裝飾(128) */
    node_drift: 'island_node_drift.png', node_beachrock: 'island_node_beachrock.png',
    res_d_fish: 'island_res_d_fish.png', res_d_jam: 'island_res_d_jam.png', res_d_soup: 'island_res_d_soup.png', res_d_stew: 'island_res_d_stew.png', res_d_egg: 'island_res_d_egg.png', res_d_bread: 'island_res_d_bread.png', res_d_pudding: 'island_res_d_pudding.png',
    deco_pot: 'island_deco_pot.png', deco_fence: 'island_deco_fence.png', deco_lamp: 'island_deco_lamp.png', deco_rug: 'island_deco_rug.png', deco_chime: 'island_deco_chime.png', deco_flower: 'island_deco_flower.png', deco_table: 'island_deco_table.png', deco_bed: 'island_deco_bed.png', deco_statue: 'island_deco_statue.png', deco_koinobori: 'island_deco_koinobori.png', deco_mirror: 'island_deco_mirror.png', deco_vase: 'island_deco_vase.png'
  };
  /* ★ v1.19.0 分層造型(老師:主角造型新增 髮型/髮色/膚色/服裝)—— 每張 768×384、6 欄×3 列(正面/背面/側面朝右)、128px 格、角色置中、腳底貼格底:
   *   base_<boy|girl>_s0~s3  = 光頭基底身體(4 種膚色:淺/自然/小麥/深),只穿內搭背心短褲;
   *   hair_<boy|girl>_h0~h3  = 只有頭髮(短髮/雙馬尾/自然長髮/高馬尾),畫成中灰 #909090 帶明暗,髮色由 index 端 CSS filter 染色;
   *   cloth_<boy|girl>_c0~c3 = 只有衣服(力行運動服/探險背心裝/島民草編裝/海洋工作服)。
   *   三層同一張版面疊起來才對得齊,所以髮型/衣服要用「以基底身體圖為底圖加畫」的方式產出(見圖片提示詞清單)。任何一張缺圖 → index 端自動退回既有整張 sheet_boy/sheet_girl。 */
  (function(){ var bs = ['boy','girl'], i, j; for(i = 0; i < 2; i++){ for(j = 0; j < 4; j++){ D.IMG['base_' + bs[i] + '_s' + j] = 'island_body_base_' + bs[i] + '_s' + j + '.png'; D.IMG['hair_' + bs[i] + '_h' + j] = 'island_hair_' + bs[i] + '_h' + j + '.png'; } D.IMG['cloth_' + bs[i] + '_c0'] = 'island_cloth_' + bs[i] + '_c0.png'; } })();   /* ★ v1.184.0 服裝只剩運動服(c0)——探險背心裝/島民草編裝/海洋工作服(c1~c3)三款圖鍵整段刪除,不再登記、 不再進完整下載清單、也不會再嘗試載入(老師刪除這三套服裝的裁定,見 D.CLOTHES 同輪修改)。 */
  /* ★ v1.26.0 分層造型微調表(老師:GM 要能像造型工房那樣調整頭髮與衣服的尺寸和座標)——
   *   24 張分層圖是各自生成的,實際量測後發現彼此比例不一致:
   *     ·衣服 c1~c3 是照「比較高瘦的身體」畫的,整件比基底身體大 1.3~1.6 倍 ⇒ 領口畫到臉上,整顆頭被吃掉;
   *     ·頭髮假髮的頭圍比基底的頭大一圈,少女基底的頭又比少年高 5px(128 格座標) ⇒ 瀏海壓到眼睛。
   *   本表就是每一張圖各自的「尺寸(sx/sy)+座標(dx/dy)」修正值,由 index 端 islLyGeo() 換算成
   *   background-size / background-position(基準點:水平置中、腳底那條線),所以三層永遠對得齊、走路各幀也同步。
   *     sx/sy = 寬/高倍率(1 = 原圖大小);dx/dy = 顯示用 64px 座標系的位移(正 = 右/下,可到小數 0.5)。
   *   下面這組預設值是用 Python 量每張圖的實際輪廓(alpha>120)自動擬合出來的:
   *     ·衣服:領口高於基底下巴時 → 等比縮到「領口剛好落在脖子」;本來就畫對的(c0 力行運動服)維持 1.0 不動。
   *     ·頭髮:等比縮到髮量寬度 ≈ 頭寬 ×1.12,再把髮際線對到基底的頭頂上緣。
   *   GM 在遊戲裡用「🎨 造型工房(GM)」微調後按「📋 複製設定值」,把值貼回來就換掉這張表(本機暫存在 localStorage.isl_lyadj)。 */
  D.LAYER_ADJ = {
    /* ★ v1.292.0(2026-09-21・老師在「🎨 造型工房(GM)」再調一次後貼回聊天室的「📋 複製設定值」輸出)——
       全表覆蓋為這次微調過的值。本輪實際變動:①hair_boy_h2 正面/背面/側面三個方向專屬值全部重調
       ②hair_girl_h0 的 sx 從 1.240 微調成 1.190,並且**首次**補上正面/背面/側面三個方向專屬覆寫(舊表
       hair_girl_h0 只有共用值,沒有 @0/@1/@2)③hair_girl_h2 正面/背面/側面三個方向專屬值全部重調
       ④新增 bt_boy_h0/bt_boy_h1 兩把戰鬥立繪專屬微調鍵(舊表完全沒有 bt_ 開頭的鍵,這是戰鬥立繪
       隨分層造型即時換裝這項未完工事項的第一批資料,目前只做了少年 h0/h1 兩種髮型,h2/h3 與少女
       四種髮型都還沒有,套用時沒表可查會直接退回 sx:1,sy:1,dx:0,dy:0 不位移,不影響顯示)
       ⑤匯出格式這次連同 cloth_boy_c1~c3、cloth_girl_c1~c3 一起吐出來(GM 造型工房的匯出鈕看起來是
       固定跑 4 個服裝格,不管 D.CLOTHES 實際登記幾款),但這 6 把鍵的值全部是預設 {1,1,0,0}(沒有真的
       調過),而且 D.CLOTHES 目前只登記 c0(運動服,v1.184.0 老師裁定拿掉其餘三款),這幾把鍵不會被
       islLyAdj 查到、純粹是匯出格式帶出來的多餘資料,先照實寫入不影響任何顯示,之後老師若要恢復
       其他服裝款式,這裡已經先有(尚未調校過的)預設值可用。
       其餘沒被提到的鍵(hair_boy_h0/h1/h3、hair_girl_h1/h3、cloth_boy_c0、cloth_girl_c0)這次貼回來
       的值與上一版逐字比對完全相同,維持不動。 */
    cloth_boy_c0: { sx:1.000, sy:1.000, dx:0, dy:0 },
    cloth_boy_c1: { sx:0.730, sy:0.730, dx:-0.5, dy:0 },
    /* 正面 專屬 */ 'cloth_boy_c1@0': { sx:0.720, sy:0.720, dx:0, dy:0 },
    /* 側面 專屬 */ 'cloth_boy_c1@2': { dx:1 },
    cloth_boy_c2: { sx:1.000, sy:1.000, dx:0, dy:0 },
    /* 正面 專屬 */ 'cloth_boy_c2@0': { sx:0.760, sy:0.760 },
    /* 背面 專屬 */ 'cloth_boy_c2@1': { sx:0.760, sy:0.760 },
    /* 側面 專屬 */ 'cloth_boy_c2@2': { sx:0.780, sy:0.780 },
    cloth_boy_c3: { sx:1.000, sy:1.000, dx:0, dy:0 },
    /* 正面 專屬 */ 'cloth_boy_c3@0': { sx:0.660, sy:0.660 },
    /* 背面 專屬 */ 'cloth_boy_c3@1': { sx:0.650, sy:0.650 },
    /* 側面 專屬 */ 'cloth_boy_c3@2': { sx:0.600, sy:0.600 },
    /* ★ v1.354.0(2026-09-27・老師「在我上傳新圖之前,把你可以做的修正先處理好」)— 八款頭髮 24 組方向專屬值全部改成**等比**(sx=sy):
       逐格量測發現舊值最多 sx/sy 差到 30%(boy_h3 背面 1.19/1.54、girl_h3 側面 1.433/1.183、背面 0.923/0.813),頭髮被拉長或壓扁;
       新值取舊 sx×sy 的幾何平均(面積不變),dy 重算成「頭髮最上緣落在跟舊值同一個位置」,所以頭髮覆蓋範圍、頭頂位置都跟老師調過的一樣,
       只差在不再變形。老師之後在造型工房再調也沒問題(工房輸出會整表覆蓋)。等新的一體成形髮型圖上傳後,這整組 hair_* 就該歸零 {1,1,0,0}。 */
    hair_boy_h0: { sx:1.182, sy:1.182, dx:0, dy:4.8 },
    /* 正面 專屬 */ 'hair_boy_h0@0': { sx:1.182, sy:1.182, dx:0, dy:4.8 },
    /* 背面 專屬 */ 'hair_boy_h0@1': { sx:1.183, sy:1.183, dx:0, dy:4.2 },
    /* 側面 專屬 */ 'hair_boy_h0@2': { sx:1.235, sy:1.235, dx:-0.5, dy:7.8 },
    hair_boy_h1: { sx:1.264, sy:1.264, dx:0, dy:5.9 },
    /* 正面 專屬 */ 'hair_boy_h1@0': { sx:1.264, sy:1.264, dx:0, dy:5.9 },
    /* 背面 專屬 */ 'hair_boy_h1@1': { sx:1.325, sy:1.325, dx:0.5, dy:11.5 },
    /* 側面 專屬 */ 'hair_boy_h1@2': { sx:1.349, sy:1.349, dx:-1.5, dy:13.6 },
    hair_boy_h2: { sx:1.129, sy:1.129, dx:0.5, dy:3.1 },
    /* 正面 專屬 */ 'hair_boy_h2@0': { sx:1.129, sy:1.129, dx:0.5, dy:3.1 },
    /* 背面 專屬 */ 'hair_boy_h2@1': { sx:1.155, sy:1.155, dx:0, dy:5.6 },
    /* 側面 專屬 */ 'hair_boy_h2@2': { sx:1.179, sy:1.179, dx:-0.5, dy:7.6 },
    hair_boy_h3: { sx:1.215, sy:1.215, dx:0, dy:4.4 },
    /* 正面 專屬 */ 'hair_boy_h3@0': { sx:1.215, sy:1.215, dx:0, dy:4.4 },
    /* 背面 專屬 */ 'hair_boy_h3@1': { sx:1.354, sy:1.354, dx:0, dy:11.3 },
    /* 側面 專屬 */ 'hair_boy_h3@2': { sx:1.265, sy:1.265, dx:-0.5, dy:9.6 },
    bt_boy_h0: { sx:1.000, sy:1.080, dx:0, dy:0 },
    bt_boy_h1: { sx:1.000, sy:1.000, dx:0, dy:2 },
    cloth_girl_c0: { sx:1.000, sy:1.000, dx:0, dy:0 },
    /* 側面 專屬 */ 'cloth_girl_c0@2': { sy:1.000, dy:0 },
    cloth_girl_c1: { sx:1.000, sy:1.000, dx:0, dy:0 },
    /* 正面 專屬 */ 'cloth_girl_c1@0': { sx:0.800, sy:0.800 },
    /* 背面 專屬 */ 'cloth_girl_c1@1': { sx:0.800, sy:0.800 },
    /* 側面 專屬 */ 'cloth_girl_c1@2': { sx:0.800, sy:0.800 },
    cloth_girl_c2: { sx:1.000, sy:1.000, dx:0, dy:0 },
    /* 正面 專屬 */ 'cloth_girl_c2@0': { sx:0.800, sy:0.800 },
    /* 背面 專屬 */ 'cloth_girl_c2@1': { sx:0.800, sy:0.800 },
    /* 側面 專屬 */ 'cloth_girl_c2@2': { sx:0.800, sy:0.800, dx:-0.5 },
    cloth_girl_c3: { sx:1.000, sy:1.000, dx:0, dy:0 },
    /* 正面 專屬 */ 'cloth_girl_c3@0': { sx:0.660, sy:0.660 },
    /* 背面 專屬 */ 'cloth_girl_c3@1': { sx:0.660, sy:0.660 },
    /* 側面 專屬 */ 'cloth_girl_c3@2': { sx:0.650, sy:0.650, dx:0.5 },
    hair_girl_h0: { sx:1.601, sy:1.601, dx:0.5, dy:16.5 },
    /* 正面 專屬 */ 'hair_girl_h0@0': { sx:1.601, sy:1.601, dx:0.5, dy:16.5 },
    /* 背面 專屬 */ 'hair_girl_h0@1': { sx:1.624, sy:1.624, dx:0, dy:17.9 },
    /* 側面 專屬 */ 'hair_girl_h0@2': { sx:1.735, sy:1.735, dx:-2.5, dy:29.7 },
    hair_girl_h1: { sx:1.396, sy:1.396, dx:-0.5, dy:17.6 },
    /* 正面 專屬 */ 'hair_girl_h1@0': { sx:1.396, sy:1.396, dx:-0.5, dy:17.6 },
    /* 背面 專屬 */ 'hair_girl_h1@1': { sx:1.296, sy:1.296, dx:-0.5, dy:13.6 },
    /* 側面 專屬 */ 'hair_girl_h1@2': { sx:1.236, sy:1.236, dx:-5, dy:6.2 },
    hair_girl_h2: { sx:1.170, sy:1.170, dx:0, dy:0.8 },
    /* 正面 專屬 */ 'hair_girl_h2@0': { sx:1.170, sy:1.170, dx:0, dy:0.8 },
    /* 背面 專屬 */ 'hair_girl_h2@1': { sx:1.220, sy:1.220, dx:0.5, dy:-3.5 },
    /* 側面 專屬 */ 'hair_girl_h2@2': { sx:1.254, sy:1.254, dx:2.5, dy:1.3 },
    hair_girl_h3: { sx:1.093, sy:1.093, dx:2.5, dy:-5.3 },
    /* 正面 專屬 */ 'hair_girl_h3@0': { sx:1.093, sy:1.093, dx:2.5, dy:-5.3 },
    /* 背面 專屬 */ 'hair_girl_h3@1': { sx:0.866, sy:0.866, dx:0, dy:-13.4 },
    /* 側面 專屬 */ 'hair_girl_h3@2': { sx:1.302, sy:1.302, dx:-6.5, dy:10.3 }
  }
;   /* ★ v1.314.0(2026-09-22・老師在「🎨 造型工房(GM)」再調一次後貼回聊天室的「📋 複製設定值」輸出)——
       全表覆蓋為這次微調過的值,依老師原始貼上內容逐字寫入,未自行更動任何數字。本輪實際變動:
       ①cloth_boy_c1/c2/c3、cloth_girl_c1/c2/c3 六款服裝從上一版的預設值(1,1,0,0,尚未調過)
       全部補上真正調校過的縮放/位移值(c1~c3 這幾款服裝目前雖未在 D.CLOTHES 開放,但工房本身可以
       單獨預覽微調,老師這次一次把六款都調好貼回來,先照實寫入卡位,之後開放對應服裝時直接生效);
       ②hair_boy_h2 正面/背面/側面三個方向專屬值全部重調;③hair_girl_h0 基準值與三個方向專屬值
       全部重調;④hair_girl_h2 正面/背面/側面三個方向專屬值全部重調。其餘沒被提到的鍵(hair_boy_h0/
       h1/h3、hair_girl_h1/h3、cloth_boy_c0、cloth_girl_c0、bt_boy_h0/h1)這次貼回來的值與上一版
       逐字比對完全相同,維持不動。 */

  /* ══════════════════════════════════════════════════════════════════════════
   * ★ v1.236.0(2026-09-17・老師回報「妹妹頭單馬尾和長直髮表現頭髮自然晃動時的兩張圖片位置落差太大,
   *   導致頭髮表現出不自然的位移」)
   * 根因:分層造型系統(islLyGeo/islLyApply)每個「造型圖」只有**一組**整張圖的錨點修正(這裡的
   *   D.LAYER_ADJ,連同 GM 造型工房調的 @0/@1/@2 方向專屬值),套用時假設同一張圖裡 6 個走路格
   *   (col0~5)的頭髮相對錨點位置都一樣——但實際把 hair_girl_h0(妹妹頭單馬尾)/hair_girl_h2
   *   (長直髮)兩張新圖逐格量測髮型的像素重心才發現不是這樣:h2 側面(row2)第 6 格(col5)的
   *   重心比其他格子偏右快 8px(64px 顯示座標系),col0~col5 之間的落差遠比同一張圖裡其他格子彼此
   *   之間的落差大得多,動畫逐格輪播時頭髮就會突然「跳」一下,不是自然的左右晃動。
   * 修法:新增 D.LAYER_FRAME_ADJ,對**這兩張圖**額外補一組「每一格」的位移修正(單位與 dx/dy 同一個
   *   64px 顯示座標系),值 = 逐像素量測每格頭髮的重心、算出與該方向(正/背/側)六格平均重心的落差,
   *   取 60% 阻尼(只拉回一部分,保留一點自然晃動的味道,不是把六格全部拉去同一個點變成死板不動)。
   *   只對這兩把鍵生效,其餘髮型/衣服/基底完全不受影響。islLyAdj 新增第三個參數 col,原本兩處呼叫
   *   (islLyGeo/islLyApply)已經有 col 可以直接傳進來;其餘三處沒有 col 的呼叫(GM 工房靜態預覽、
   *   整張 sheet 模式)不受影響,維持原行為。 */
  /* ══ ★ v1.241.0(2026-09-18・老師「女生只有高馬尾是正常的,兩張圖片切換時位置很近,請把另外三種髮型再修改」)══
     重新逐像素量測四張少女頭髮圖(768×384 = 6 格 × 3 方向,每格 128px),這次量的不是整團頭髮的重心
     (那會被馬尾/長髮的擺動帶著跑,量到的是「頭髮在飄」而不是「圖畫歪了」),而是**頭顱帽區**——
     每一格從頭髮最上緣往下 32px(顯示座標 16px)那一塊的重心。那是貼在頭上的部分,理論上六格
     應該完全不動,所以它的落差就是生圖時真正的定位誤差。實測(顯示 px,同一個方向六格的最大落差):
       高馬尾 h3:x 0.1~0.2 / y 0.0   ← 老師說「正常」的那一款,六格幾乎完全對齊
       雙馬尾 h1:x 0.2~0.8 / y 0.3~0.6
       妹妹頭單馬尾 h0:x 2.6~3.7 / y 5.4~6.7
       長直髮 h2:x 6.1~8.6 / y 3.5~6.5   ← 最嚴重
     ⇒ 落差大到 5~8px(顯示座標,場景裡還會再被 zoom 1.3 與營地 ×2.2 放大)才會看到頭髮「跳」一下。
     修法:每一格補一組位移,把該格的頭顱帽拉到「該方向六格的中位數」(不是平均值——中位數不會被
     單一張畫歪的格子帶偏,其餘五格幾乎不必動),等於把 h0/h1/h2 拉到跟 h3 同一個水準。
     ⚠ 這次改成 100% 對齊、不再像 v1.236.0 留 60% 阻尼:老師要的就是「兩張圖位置很近」,
       頭髮的自然晃動本來就該由圖裡畫的髮絲負責,不該由整層頭髮平移出來。
     ⚠ 待機動畫是第 0/1 兩格每 700ms 互換(islSpFrame),所以老師說的「兩張動畫圖片」就是 col 0 與 col 1;
       這張表六格全補,走路(ISL_WALK_SEQ)輪到的格子也一起對齊。
     ⚠ h3(高馬尾)與少年四款(實測落差都 ≤1.1px)刻意不登記,維持原狀不動。
     ⚠ 值的單位是「未縮放的顯示 px」,islLyAdj 會再乘上該層目前的 sx/sy 才加進 dx/dy
       (造型工房把側面調到 sx 1.43 時,位移也要跟著放大 1.43 倍才抵得掉)。 */
  D.LAYER_FRAME_ADJ = {
    hair_girl_h0: [[[0.6,-0.8],[-2.5,-5.2],[-0.2,0.8],[-1.6,-3.3],[1.2,1.0],[0.2,1.5]], [[0.1,-0.5],[-0.1,-0.8],[-0.5,0],[-1.7,0],[1.8,4.3],[0.2,4.8]], [[-0.3,1.6],[1.0,1.7],[0.3,-1.0],[-0.6,-3.7],[1.3,0.9],[-1.3,-0.9]]],
    hair_girl_h1: [[[-0.1,-0.2],[0,0],[0,0.4],[0.1,0],[0.1,0],[0,-0.2]], [[-0.1,-0.1],[0,0.1],[0,0.2],[0.1,-0.1],[0,0.2],[0,-0.1]], [[0.5,-0.3],[0,-0.1],[-0.3,0.1],[0,0.1],[0.3,-0.1],[-0.2,0.1]]],
    hair_girl_h2: [[[3.6,0.5],[-0.2,0],[0.2,-0.1],[-1.5,-3.0],[4.1,0],[-2.1,0.6]], [[1.2,5.6],[3.4,0.3],[-0.2,-0.4],[-2.9,-0.3],[0.2,-0.9],[-3.7,2.1]], [[2.1,-0.7],[-2.3,4.8],[1.1,4.2],[-1.0,-0.2],[1.0,-0.7],[-6.4,0.2]]]
  };
  /* ══ ★ v1.355.0(2026-09-27・老師「戰鬥的圖片,我會生成手持六種武器的各種姿勢圖,你只要把六種武器正確的位置和角度對齊在主角手上就好」,裁定「甲乙」)══
     戰鬥立繪改成「姿勢圖(手做握持動作、手上沒武器)+ 程式執行期把 island_wp_<武器>.png 貼到手上」,6 武器只需一套姿勢圖。
     【grip】每把武器道具圖自己的「握把在哪、指向哪、多大」(只跟那張 512×512 道具圖有關,跟姿勢無關):
       gx/gy = 握把點在道具圖裡的位置(0~1 比例);ax = 道具圖裡武器指向的角度(度,0=朝右、順時針為正,現有 6 張全部畫成左下握把→右上尖端,約 -45°);
       sc = 顯示寬度佔一格(128px)的比例。初值由 PCA 主軸量測產生,弓的握把取在弓身中央。
     【anchor】每一格「手在哪、武器朝哪」:[x, y, rot, z, sc] —— x/y 手心位置(128px 一格的座標)、rot 武器指向角度(度,同上規則)、
       z 1=武器蓋在手前面/-1=藏在手後面、sc 額外倍率(選填,預設 1)。查表順序:圖裡藏的定位點(方案甲,見 index islFullWpMarks)>
       GM 武器工房本機覆寫 > 'bt_<body>_h<n>' > 'bt_<body>' > 'default'。8 列順序與戰鬥圖一致:idle/atk/skill/def/hit/stun/down/win,每列 4 格。
       ⚠ 下面 default 只是「大概在右手附近」的起始值,讓老師在 🗡 武器工房(GM)裡拖到正確位置後按「📋 複製設定值」貼回來覆蓋。
     【方案甲・圖裡藏定位點】老師若在姿勢圖每一格畫一顆純桃紅 #FF00FF(握把點)+ 一顆純青 #00FFFF(武器指向,離握把約 20px),
       程式載圖時自動量出 x/y/rot 並擦掉這兩顆點,優先於這張表;找不到點就退回這張表。 */
  D.BT_WP = {
    grip: {
      club:      { gx:0.227, gy:0.810, ax:-46.1, sc:0.43 },
      stoneaxe:  { gx:0.190, gy:0.789, ax:-43.8, sc:0.55 },
      spear:     { gx:0.204, gy:0.808, ax:-45.4, sc:0.77 },
      bow:       { gx:0.584, gy:0.570, ax:-44.1, sc:0.58 },
      hammer:    { gx:0.257, gy:0.794, ax:-47.2, sc:0.57 },
      boomerang: { gx:0.263, gy:0.867, ax:-43.2, sc:0.37 }
    },
    anchor: {
      'default': {
        idle:  [[82,80,-70,1],[82,81,-70,1],[82,80,-70,1],[82,79,-70,1]],
        atk:   [[70,66,-120,1],[92,64,-40,1],[100,74,10,1],[82,80,-70,1]],
        skill: [[66,58,-130,1],[96,60,-30,1],[104,72,15,1],[82,80,-70,1]],
        def:   [[74,70,-20,1],[74,72,-15,1],[74,70,-20,1],[74,70,-20,1]],
        hit:   [[86,84,-60,1],[90,86,-50,1],[86,84,-60,1],[86,84,-60,1]],
        stun:  [[84,86,-40,1],[88,88,-30,1],[84,86,-40,1],[84,86,-40,1]],
        down:  [[80,96,-20,1],[96,112,0,-1],[96,112,0,-1],[96,112,0,-1]],
        win:   [[76,50,-100,1],[74,46,-105,1],[76,50,-100,1],[76,50,-100,1]]
      }
    }
  };
  /* ★ v1.22.0 回合制戰鬥與武器(全部選配,缺圖自動退回:主角=既有 sprite 幀 + CSS 動作、魔物=既有 island_mon_<k>.png + CSS 動作、武器=emoji):
   *   bt_p_<boy|girl>_<idle|atk|hit|stun|down> = 主角戰鬥立繪 5 態(island_bt_p_boy_idle.png …,512×512 透明底、側面朝右、腳底貼底);
   *   bt_m_<魔物k>_<idle|atk|hit|stun|down>     = 9 種魔物(8 隻 + 守墓石像)戰鬥立繪 5 態(island_bt_m_shadow_idle.png …,512×512 透明底、側面朝左);
   *   wp_<武器id>                                = 6 種武器圖(island_wp_club.png …,256×256 透明底,品質★由程式加框色、等級由程式加角標);
   *   node_bigleaf                               = 森林月桃葉叢資源點(192)。 */
  D.IMG.node_bigleaf = 'island_node_bigleaf.png';
  (function(){ var st = ['idle','atk','hit','stun','down'], ms = ['shadow','beetle','bat','boar','slime','ember','basilisk','spark','guardian'], ws = ['club','spear','bow','hammer','boomerang','stoneaxe'], i, j;
    for(i = 0; i < st.length; i++){ D.IMG['bt_p_boy_' + st[i]] = 'island_bt_p_boy_' + st[i] + '.png'; D.IMG['bt_p_girl_' + st[i]] = 'island_bt_p_girl_' + st[i] + '.png'; for(j = 0; j < ms.length; j++){ D.IMG['bt_m_' + ms[j] + '_' + st[i]] = 'island_bt_m_' + ms[j] + '_' + st[i] + '.png'; } }
    for(i = 0; i < ws.length; i++){ D.IMG['wp_' + ws[i]] = 'island_wp_' + ws[i] + '.png'; } })();
  D.SKINS4 = [ { n:'淺', c:'#ffe3cf' }, { n:'自然', c:'#f5c9a5' }, { n:'小麥', c:'#d99e6f' }, { n:'深', c:'#8f5a38' } ];   /* 分層造型的 4 種膚色(對應 base_*_s0~s3;主程式 8 色膚色索引 ÷2 取整對應) */
  D.CLOTHES = [ { n:'運動服', e:'👕' } ];   /* ★ v1.184.0(老師:「探險背心裝、島民草編裝、海洋工作服都先刪除,只保留髮型/髮色/膚色/衣服染色」)—
    刪掉後 3 款,只留運動服(c0)。刻意不刪整個陣列(改成空的)：c0 這個索引其他地方(D.CREATE_DEFAULT.cloth、
    舊存檔 char.cloth 欄位、islClothIdx 顯示端出口)都預設吃 0,陣列只剩一格,索引仍然對得上,零連動風險。
    ★ v1.30.0 老師:初始服裝「力行運動服」改名「運動服」(圖檔名/資料鍵不變,只改顯示名稱) */

  /* ── 資源／物品定義 ── */
  D.ITEMS = {
    wood:     { n:'木材',   e:'🪵', img:'res_wood',     cat:'res' },
    stone:    { n:'石頭',   e:'🪨', img:'res_stone',    cat:'res' },
    fiber:    { n:'纖維',   e:'🌿', img:'res_fiber',    cat:'res' },
    leaf:     { n:'大葉',   e:'🍃', img:'res_leaf',     cat:'res' },
    berry:    { n:'野果',   e:'🍓', img:'res_berry',    cat:'dish', eat:{hp:15, ap:0} },   /* ★ v1.222.0 老師「烤魚改成某種容易取得可以生吃的果實」— 野果是全島最容易採到的食材(海灘/森林/草原等多區果叢皆有),比照下方蜂蜜(honey)的既有先例改標 cat:'dish' 使其「可直接生吃」不必先煮;cat:'dish' 只影響「能不能吃」(bag 詳情頁🍽吃鈕/倉庫列🍽吃鈕/戰鬥中🍖吃/營地聚餐/寵物餵食 五處消費點皆只讀 cat==='dish'),不影響採集/建造/烹飪材料需求(那些只認 id 不看 cat),D.RECIPES.d_jam 仍照舊吃 berry×3 做成野果醬。回復量與蜂蜜同(HP+15)——兩者都是「不煮直接吃」的生食材,沒理由野果比蜂蜜弱。 */
    mushroom: { n:'野菇',   e:'🍄', img:'res_mushroom', cat:'food' },
    shell:    { n:'貝殼',   e:'🐚', img:'res_shell',    cat:'misc' },
    pebble:   { n:'卵石',   e:'⚪', img:'res_pebble',   cat:'misc' },
    feather:  { n:'羽毛',   e:'🪶', img:'res_feather',  cat:'misc' },
    seed:     { n:'種子',   e:'🌰', img:'res_seed',     cat:'misc' },   /* ★ v1.9.0 接上已上傳的 island_res_seed.png */
    fish:     { n:'魚',     e:'🐟', img:'res_fish',     cat:'food' },   /* ★ P2 */
    trash:    { n:'海廢',   e:'♻', img:'res_trash',    cat:'res' },
    reed:     { n:'蘆葦',   e:'🎋', img:'res_reed',     cat:'res' },
    water:    { n:'淡水',   e:'💧', img:'res_water',    cat:'res' },
    /* ★ P2-b:畜牧產物、農作物、料理(cat:'dish' 可在物品包「🍽 吃」,eat={hp,ap};★★★ 效果 ×1.5) */
    egg:      { n:'蛋',     e:'🥚', img:'res_egg',      cat:'food' },
    milk:     { n:'羊奶',   e:'🥛', img:'res_milk',     cat:'food' },
    grain:    { n:'小米',   e:'🌾', img:'res_grain',    cat:'food' },
    d_fish:   { n:'烤魚',     e:'🐟', img:'res_d_fish', cat:'dish', eat:{hp:30, ap:0} },
    d_jam:    { n:'野果醬',   e:'🫙', img:'res_d_jam', cat:'dish', eat:{hp:10, ap:1} },
    d_soup:   { n:'野菇湯',   e:'🍲', img:'res_d_soup', cat:'dish', eat:{hp:40, ap:0} },
    d_stew:   { n:'鮮魚菇湯', e:'🥘', img:'res_d_stew', cat:'dish', eat:{hp:30, ap:1} },
    d_egg:    { n:'煎蛋',     e:'🍳', img:'res_d_egg', cat:'dish', eat:{hp:25, ap:0} },
    d_bread:  { n:'小米餅',   e:'🥞', img:'res_d_bread', cat:'dish', eat:{hp:20, ap:1} },
    d_pudding:{ n:'羊奶布丁', e:'🍮', img:'res_d_pudding', cat:'dish', eat:{hp:20, ap:2} },
    ore:      { n:'鐵礦',   e:'🟫', img:'res_ore',      cat:'res' },    /* ★ P3-a 洞窟採石產;電路研究材料 */
    crystal:  { n:'水晶',   e:'💎', img:'res_crystal',  cat:'misc' },
    herb:     { n:'草藥',   e:'🍀', img:'res_herb',     cat:'res' },    /* ★ P3-b 懸崖;治療替代材料 */
    honey:    { n:'蜂蜜',   e:'🍯', img:'res_honey',    cat:'dish', eat:{hp:15, ap:1} },   /* 山谷蜂巢;可直接吃 */
    relic:    { n:'遺物',   e:'🏺', img:'res_relic',    cat:'misc' },
    /* ★ v1.225.0 戰鬥優化 B1:精英怪必掉的核心素材(B4 武器詞條鑲嵌會用到;圖片選配,缺圖退 emoji) */
    core_ember:   { n:'火精核心', e:'🔴', img:'res_core_ember',   cat:'misc' },
    core_spark:   { n:'雷精核心', e:'🔵', img:'res_core_spark',   cat:'misc' },
    core_beetle:  { n:'鐵甲蟲殼', e:'⚫', img:'res_core_beetle',  cat:'misc' },
    herb_essence: { n:'草藥精華', e:'🧪', img:'res_herb_essence', cat:'misc' },
    boss_wake:    { n:'頭目喚醒鈴', e:'🔔', img:'res_boss_wake', cat:'misc' }   /* ★ v1.375.0 阿獺雜貨鋪每日限購 1 個(v1.386.0 起 200 貝幣,價格讀 D.SHOP.bossWake.shell);在沉睡中的頭目巢穴使用,立刻喚醒、可再次挑戰。缺圖退 emoji */
  };
  D.ITEM_ORDER = ['wood','stone','fiber','leaf','reed','trash','water','berry','mushroom','fish','egg','milk','grain','seed','shell','pebble','feather','d_fish','d_jam','d_soup','d_stew','d_egg','d_bread','d_pudding','ore','crystal','herb','honey','relic','core_ember','core_spark','core_beetle','herb_essence','boss_wake'];
  D.STACK = 20;                 /* 物品包每格堆疊上限 */
  D.BAG_CAP = 12;               /* 物品包 Lv1 格數 */
  D.STORE_CAP = { 1:99, 2:199, 3:399, 4:699, 5:999 };   /* 倉庫每種上限(隨倉庫 Lv) */

  /* ── 四維能力(第三十一章)與 8 個起步風格模板(31.2) ── */
  D.STATS = [
    /* ★ v1.323.0 老師「把所有提升屬性可以做的事情都寫完整」— 每一維新增 how[](能力頁點開說明時逐條列出「怎麼練」),
       內容必須跟 index 實際呼叫 islStatGain / 教練上課的地方一一對應(改練法時兩邊要一起改)。
       老師「提升腳程用捕魚和馴養非常不合理,修正成跟跑步、逃亡有關的行動」— 捕魚改練巧手、馴養改練巧思,
       腳程改由 D.MOV_TRAIN 三種行動練(野外奔跑距離/戰鬥逃跑/完美閃避)。 */
    { k:'dex', n:'巧手', e:'🖐', d:'拖曳類活動品質、甜蜜點寬度',
      how:[ '🌿採集、🔨建造(蓋好才算)、♻打撈海廢、🌱播種、🛠製作工具、🎣捕魚:每做完一次 +1 次練習', '🌾 營地農田收成:每收一次 +1 次練習', '🦀 陸蟹教練(岩岸):每週上一次課,3 題答對 2 題以上直接 +1' ] },
    { k:'mov', n:'腳程', e:'👣', d:'走路/奔跑速度(最多 +50%)、野外少遇到魔物(最多 −50%)、戰鬥逃跑成功率、完美閃避判定時間、夜襲每波多幾秒、限時活動時間',
      how:[ '🏃 在野外「雙擊奔跑」:每跑一段路 +1 次練習(每天最多 8 次)', '💨 戰鬥中按「逃跑」:逃掉了 +2 次練習、沒逃掉也 +1', '✨ 戰鬥中完美閃避魔物攻擊:+1 次練習(每場最多 2 次)', '🦌 梅花鹿教練(草原):每週上一次課,3 題答對 2 題以上直接 +1' ] },
    { k:'pow', n:'力氣', e:'💪', d:'敲打／採礦／伐木單擊量',
      how:[ '🪓伐木、⛏採石:每做完一次 +1 次練習', '⚔ 野外戰鬥打贏:每場 +1 次練習', '🐻 台灣黑熊師傅(森林):每週上一次課,3 題答對 2 題以上直接 +1' ] },
    { k:'wit', n:'巧思', e:'🧠', d:'拼圖／研究正確率、知識題提示、🧠 智取威力',
      how:[ '🔥生火、🍳烹飪、💧鋪水道(鋪好才算)、🔬科技研究(成功才算)、🐾馴養:每做完一次 +1 次練習', '🌙 夜襲防衛結束:+1 次練習', '🧩 區域解謎機關解開:+2 次練習', '🕳 地下層打倒魔物或答對題目:+1 次練習', '🧠 戰鬥「智取」選對工具、頭目題答對:各 +1 次練習', '🦉 領角鴞博士(溪流):每週上一次課,3 題答對 2 題以上直接 +1' ] }
  ];
  D.MOV_TRAIN = { RUN_PX: 4000, RUN_DAY_MAX: 8, ESC_OK: 2, ESC_FAIL: 1, DODGE: 1, DODGE_PER_BT: 2 };   /* ★ v1.323.0 腳程練法:野外奔跑每累積 RUN_PX 像素(基礎跑速約 300px/秒 ⇒ 約 13 秒)+1 次練習、每天上限 RUN_DAY_MAX 次;逃跑成功/失敗;完美閃避每場上限 */
  D.STYLES = [
    { id:'craft',   n:'巧手型', src:'電腦繪圖師', e:'🎨', s:{dex:4,mov:1,pow:1,wit:4}, d:'手很巧、腦袋也靈光,做東西特別精緻。' },
    { id:'think',   n:'巧思型', src:'程式設計師', e:'💻', s:{dex:2,mov:1,pow:1,wit:6}, d:'解謎和研究的高手,遇到機關一眼就懂。' },
    { id:'garden',  n:'園藝型', src:'弦樂團員',   e:'🎻', s:{dex:3,mov:2,pow:1,wit:4}, d:'細心又有耐心,適合照顧植物與採集。' },
    { id:'explore', n:'探險型', src:'小劇團員',   e:'🎭', s:{dex:2,mov:4,pow:1,wit:3}, d:'愛冒險、腳程快,島上哪裡都想去。' },
    { id:'runner',  n:'腳程型', src:'田徑隊員',   e:'🏃', s:{dex:1,mov:6,pow:2,wit:1}, d:'跑得飛快,限時活動總是來得及。' },
    { id:'balance', n:'均衡型', src:'直笛團員',   e:'🎵', s:{dex:2,mov:2,pow:2,wit:4}, d:'什麼都會一點,穩穩地慢慢變強。' },
    { id:'power',   n:'力氣型', src:'籃球隊員',   e:'🏀', s:{dex:1,mov:2,pow:6,wit:1}, d:'力氣超大,砍樹敲石頭一下就見效。' },
    { id:'eco',     n:'生態型', src:'動物學家',   e:'🔬', s:{dex:3,mov:2,pow:3,wit:2}, d:'懂動植物,採集時常有意外收穫。' }
  ];
  D.STAT_MAX = 50;      /* ★ v1.19.0 老師:四維上限 20 → 50 */
  D.SKILL_MAX = 50;     /* ★ v1.19.0 老師:生存技能等級上限 10 → 50(升級 EXP 仍 = 5×Lv;Lv3/5/7 里程碑效果不變,Lv10 以上只再加產量與甜蜜點,見 index islSkillGain/islSweetWidth) */
  D.STAT_XP_NEED = 8;   /* 用進廢退:對應維度累積 8 次活動 → +1(上限 STAT_MAX) */

  /* ── ★ v1.15.0 無人島命名(創角時隨機生成,可隨時改;形容詞+名詞組合) ── */
  /* ★ v1.19.0 老師:島名詞庫至少 50×50 —— 形容詞 70 × 名詞 62(自然/天象/神祕/可愛/海洋生物/尋寶/水果/方位…各種風格),創角與改名都用兩個可捲動下拉選單組合,也可自由輸入 */
  D.ISLAND_ADJ = ['翡翠','珊瑚','薄霧','椰風','琉璃','浪花','向陽','靜謐','潮汐','沙金','月光','風信','蜜柑','海風','星砂','潮聲','綠意','漣漪','日暮','晨曦','彩虹','流星','銀河','極光','曙光','火山','熔岩','迷霧','暴風','雷鳴','神祕','傳說','遠古','失落','隱藏','快樂','微笑','勇者','冒險','自由','貝殼','海龜','飛魚','鯨鯊','海豚','黑潮','碧波','湛藍','蔚藍','翠綠','夢幻','甜心','棉花糖','棒棒糖','蘋果','海盜','藏寶','龍骨','石像','守護','玫瑰','薰衣草','野莓','芒果','鳳梨','熱帶','南國','東風','北極星','太陽'];
  D.ISLAND_NOUN = ['小島','灣岸','礁島','群島','沙洲','海角','秘境','漂流島','岬角','港灣','棲地','浮島','岸線','潟湖','秘灘','歸帆島','燈塔島','漁村島','王國','樂園','天堂','家園','避風港','珊瑚礁','環礁','火山島','石灘','貝殼灣','龜島','鯨島','鷗島','蟹島','獺島','綠洲','花園','森林島','寶島','夢島','基地','營地','據點','前哨站','觀測站','星島','月島','日島','雲島','雨島','之丘','之嶼','之洲','之岬','之濱','海灣','漁港','燈塔','礁石灘','荒島','孤島','仙境','世界','海島'];
  D.ISLAND_NAME_MAX = 10;

  /* ── ★ v1.15.0 好友連線合作(拜訪好友的島/邀請好友來自己的島,一座島最多 4 人) ── */
  D.COOP_MAX = 4;              /* 同一座島最多同時容納玩家數(含島主) */
  D.COOP_HEARTBEAT_SEC = 15;   /* 在合作模式中每隔幾秒回報一次自己的位置 ★ v1.359.0 6→15:每次回報=1 次 Firestore 寫入,6 秒=每人每分鐘 10 次,25 人整節課互訪就吃掉半天免費寫入額度;15 秒降到每分鐘 4 次 */
  D.COOP_STALE_SEC = 45;       /* 超過幾秒沒回報 → 判定離線,自動變成留守的 NPC(並通知島主) ★ v1.359.0 18→45:隨心跳放寬,仍是「連續 3 次心跳沒到」才判離線 */
  D.COOP_GONE_SEC = 600;       /* 變成 NPC 後超過幾秒 → 任一在場玩家可把他清出島(釋放名額) */
  /* ★ v1.17.0 好友營地唯讀畫面:島主名片多發布 deco(裝飾位置)/board(留言板最新幾則)/comfort,訪客可「🏕 參觀營地」看擺設、讀留言板、留言給島主(走既有 mail 子集合 note,島主 📌 釘上才會出現在板上) */
  D.COOP_BOARD_PUB = 8;        /* 名片上公開的留言板則數(取最新 N 則;只含署名/內容/天數) */
  D.COOP_DECO_PUB = 40;        /* 名片上公開的裝飾數上限(避免名片文件過大) */

  /* ── 生存技能(P1 四種;Lv N→N+1 需 EXP = 5×N;每級基礎產量 +10%) ── */
  D.SKILLS = {
    gather: { n:'採集', e:'🌿', stat:'dex', lv3:'認得毒莓(自動標 ⚠)',  lv5:'正確目標微微發亮', lv7:'採集產量再 +1' },
    chop:   { n:'伐木', e:'🪓', stat:'pow', lv3:'年輪自動顯示',         lv5:'甜蜜點更寬',       lv7:'砍倒必多 1 木' },
    fire:   { n:'生火', e:'🔥', stat:'wit', lv3:'三要素框有提示',       lv5:'吹氣綠區更寬',     lv7:'生火必 ★★ 以上' },
    build:  { n:'建造', e:'🔨', stat:'dex', lv3:'藍圖部位有提示',       lv5:'釘子節奏放慢',     lv7:'升級材料 −20%' }
  };
  D.SKILL_XP_NEED = function(lv){ return 5 * lv; };
  /* ★ v1.20.0 老師:AP 基礎 10;各活動 AP 不同(ACTS[].ap);點 HUD 的 AP 藥丸顯示這份清單 */
  D.AP_BASE = 10;
  D.AP_EXTRA = [ { e:'🎓', n:'向訓練師上課', ap:1 }, { e:'🔧', n:'環境工程修復', ap:1 }, { e:'🕳', n:'遺跡地下層探索', ap:1 } ];
  /* ★ v1.20.0 老師:採集 QTE 輕/中/重位置不同 —— 輕(偏左,較快放手)/中(中間)/重(偏右,按較久);依資源決定 */
  D.GATHER_FORCE = { berry:'light', mushroom:'light', leaf:'light', herb:'light', seed:'light', feather:'light', shell:'light', pebble:'light', honey:'light',
                     wood:'heavy', stone:'heavy', ore:'heavy', crystal:'heavy', relic:'heavy' };
  D.GATHER_FORCE_UI = { light: { title:'🍃 輕輕摘', hint:'這種東西很脆弱——拉一下下就要放手!黃區在左邊(偏快),白色正中央=暴擊。', over:'太用力,弄壞了…', low:'還沒摘下來' },
                        mid:   { title:'👐 適中的力道', hint:'不快不慢——黃區在中間,白色正中央=暴擊。', over:'太用力了', low:'力道不夠' },
                        heavy: { title:'💪 用力拔起', hint:'這個很重——要按久一點!黃區在右邊(偏久),白色正中央=暴擊。', over:'太猛,扭到了…', low:'還拔不動' } };
  /* ★ v1.20.0 老師:AP 用完時角色頭上的泡泡,每 3 秒隨機換一句 */
  /* ══ ★ v1.28.0(2026-09-13・老師「一個匯出設定按鍵讓我可以給你修改玩家創角時預設的樣貌」)══
     D.CREATE_DEFAULT = 玩家第一次進創角畫面時,預覽上**預設長什麼樣**。
     ★ 這是「預設值」不是「鎖定值」:玩家仍可自由改體型/膚色/髮型/髮色/瞳色/服裝,只是一進去就已經是一個好看的組合,
       而不是像以前那樣固定 boy/skin1/h0/c0(白紙一張,很多小朋友直接按確定就走了)。
     ★ GM 在「🎨 造型工房(GM)」的「🧍 創角預設」分頁調好後按「📋 複製設定值」,會連同 LAYER_ADJ 一起輸出,
       老師把整段貼回聊天室,我寫進本表 ⇒ 全裝置生效。
     ⚠ 登入的學生仍會被 islCreateAutoApplyMain 以大對抗主角的造型覆蓋(那是老師更早的裁定,優先於本預設值);
       本表主要影響訪客、以及大對抗還沒捏過主角的學生。
     ⚠ 欄位值域:body 'boy'|'girl';skin 0~7(5 是隱藏色,會被自動跳過);hair/cloth 0~3;hairC 0~15;eyeC 0~11。 */
  D.CREATE_DEFAULT = { body:'boy', skin:1, hair:0, hairC:0, eyeC:0, cloth:0, clothC:0, style:'balance' };   /* ★ v1.149.0 補上 clothC:0(服裝染色,v1.138.0 新增欄位,舊表遺漏)——老師本輪貼回的「📋 複製設定值」輸出本就含這個欄位，一併補齊避免匯出/寫入格式對不齊。 */

  D.TIRED_LINES = ['好累…今天就先這樣吧。', '體力不支了…回去休息。', '時間過得好快,差不多該休息了。'];

  /* ══════════════════════════════════════════════════════════════════════════
   * ★ v1.28.0(2026-09-13・老師「先做劇情、豐富的主角內心對白(各種情境、反應,頭上對話泡泡)」)
   *   D.MONO = 主角內心話資料表。每個 key 是一種「情境」,程式在對應時機呼叫 islMono(key, ctx)
   *   讓角色頭上冒出對話泡泡(沿用 AP 泡泡同一套 DOM/CSS,不另開第二套)。
   *   ★ 設計原則(老師既有標準,沿用):
   *     ① 一律用「我」的內心話語氣,不是旁白、不是說明文字。
   *     ② 每句都帶一點自然科學觀察或生活感受,但不講課(講課有圖鑑和題目,泡泡只負責「有人味」)。
   *     ③ 每組至少 3 句,程式隨機挑且刻意避開上一次講過的那句(見 index 端 islMonoPick)。
   *     ④ 文字盡量短(泡泡限寬 150px 會換行),最長不超過約 24 個字。
   *   ⚠ 冷卻與優先權在 index 端處理(D.MONO.cool / D.MONO.pri),這裡只放文字。
   *   ⚠ 新增情境時:先在這裡加一組 key,再到 index 端對應的函式加一行 islMono。
   *     兩邊都要動,只加這裡不會有任何效果(刻意的:避免資料表偷偷長出沒人呼叫的死內容)。
   * ══════════════════════════════════════════════════════════════════════════ */
  D.MONO = {
    cool: 11000,         /* 全域最短間隔(毫秒):11 秒內不再冒第二顆泡泡,避免一直碎念 */
    dur:  5000,          /* 每顆泡泡停留時間(毫秒),與 AP 泡泡一致 */
    pri: {               /* 優先權:數字大的可以打斷正在顯示的低優先泡泡 */
      apZero:5, hpLow:5, bagFull:4, raidWarn:5, battleLose:4,
      crit:3, star3:3, levelUp:3, statUp:3, built:3, techDone:3, codex:2,
      wake:2, wxRain:1, wxTyphoon:3, wxSun:1, zoneAgain:1, idle:1,
      /* ★ v1.294.0 各活動專屬的 star3/crit 反應台詞,優先權比照原本的通用 star3/crit(=3),見下方 lines 的同名鍵 */
      star3Gather:3, star3Chop:3, star3Quarry:3, star3Fish:3, star3Trash:3, star3Tame:3, star3Cook:3, star3Plant:3, star3Craft:3, star3Research:3, star3Canal:3, star3Fire:3, star3Build:3,
      critGather:3, critChop:3, critQuarry:3, critFish:3, critTrash:3, critTame:3, critCook:3, critPlant:3, critCraft:3, critResearch:3, critCanal:3, critFire:3, critBuild:3
    },
    lines: {
      /* ── 每天 / 天氣 ── */
      wake:      ['睡飽了。今天要做什麼好呢?', '太陽出來了,島上的東西也長回來了。', '又是新的一天。昨天沒做完的,今天繼續。', '早安,我的島。'],
      wakeLate:  ['已經第 {day} 天了……我在這裡活了這麼久。', '第 {day} 天。我好像比剛來的時候厲害一點了。'],
      wxSun:     ['今天太陽好大,水分蒸發得快,要記得補水。', '晴天,影子好短——現在應該接近中午。', '天氣好,適合往遠一點的地方走走。'],
      wxRain:    ['下毛毛雨了。雨水會滲進土裡,植物會長得比較好。', '雨滴打在葉子上啪嗒啪嗒的,好好聽。', '下雨天路變滑了,走慢一點。'],
      wxTyphoon: ['風好大!颱風要來了,快回營地。', '雲一直往同一個方向捲……這是颱風的樣子。', '要把東西收好,不然會被吹走。'],
      /* ── 體力 / 行動力 / 背包 ── */
      apLow:     ['有點累了,剩下的力氣要用在重要的事上。', '手開始發抖……做完這件事就休息。', '快沒力氣了,再撐一下。'],
      apZero:    ['好累…今天就先這樣吧。', '力氣用完了,回去休息吧。', '身體在跟我說「夠了」。明天再來。'],
      hpLow:     ['受傷了……要先處理傷口才行。', '好痛。硬撐下去只會更糟。', '該找草藥了,不能再拖。'],
      bagFull:   ['背包塞不下了,得先回營地放東西。', '再撿就要掉出來了……先回去一趟。', '東西太多反而走不快。'],
      /* ── 探索 / 移動 ── */
      zoneAgain: ['又回到這裡了。上次沒注意到的地方,再看一次。', '同一個地方,不同的時間,看到的東西會不一樣。', '這裡我熟了。先去老地方看看。'],
      idle:      ['嗯……接下來要做什麼?', '先想一想再動,比較不會白跑。', '(深呼吸)海的味道。'],
      water:     ['水看起來很淺,其實不知道有多深——不能走進去。', '水裡的東西看起來比較近,那是光折射造成的。'],
      blocked:   ['過不去。要繞路。', '這裡被擋住了,換個方向試試。'],
      /* ── 採集與活動(通用備援,活動類型找不到專屬台詞時才會用到) ── */
      actStart:  ['好,專心。', '仔細看清楚再動手。', '老師說過:先觀察,再想辦法。'],
      crit:      ['剛剛那一下抓得剛剛好!', '找到施力的角度了!', '就是這個力道!'],
      star3:     ['這個品質超好!小心不要弄壞。', '哇,這是我做過最漂亮的一次。', '狀態完美!今天運氣不錯。'],
      actFail:   ['失敗了……再來一次。', '力氣用錯地方了。下次換個方式。', '沒關係,失敗也是在學。'],
      pick:      ['這個好像用得到,先收起來。', '撿到東西了!', '島上什麼都不能浪費。'],
      /* ── ★ v1.294.0 老師回報「生完火主角說『這個品質超好,小心不要弄壞』很奇怪」— 根因是 star3/crit 兩句內心話
         原本不分活動類型,通用文字帶著「採集/手拿東西」的語感(小心弄壞、我採過最漂亮的),套到生火/建造/研究這種
         不是拿在手上的活動就顯得答非所問。改成 13 種活動(採集/伐木/採石/捕魚/打撈/馴養/烹飪/播種/製作/研究/
         水道/生火/建造)各自 2~3 句專屬反應,islActResult 呼叫時改用 islMonoActKey('star3'/'crit', A.id) 先找
         專屬台詞、找不到才退回上面的通用版(理論上 13 種活動全部涵蓋,通用版變成純保險)。 */
      star3Gather:  ['這批品質超好,挑得真準!', '眼光不錯,選對地方了。', '這個大小剛剛好,可以收工了。'],
      critGather:   ['剛剛那一下抓得剛剛好!', '找到訣竅了,一次就對!'],
      star3Chop:    ['木紋很直,劈得又快又整齊!', '這塊木頭品質真好,以後就認這個記號。'],
      critChop:     ['順著紋路劈,一刀就斷!', '這一下用對力道了!'],
      star3Quarry:  ['石頭敲得又平整又漂亮!', '這塊石材看起來很堅固。'],
      critQuarry:   ['找到石頭的弱點,一敲就開!', '這一下敲得剛剛好!'],
      star3Fish:    ['釣到的這條真肥美!', '收線的時機抓得剛剛好。'],
      critFish:     ['魚一咬餌就立刻中鉤!', '收竿的瞬間抓得剛剛好!'],
      star3Trash:   ['撈到的東西保存得很完整!', '這趟打撈收穫不錯。'],
      critTrash:    ['一撈就撈到重點,運氣真好!', '這一下打撈得剛剛好!'],
      star3Tame:    ['牠好像很喜歡我,願意跟我回營地!', '牠一點都不怕我,親近得很自然。'],
      critTame:     ['牠一下子就放鬆下來了!', '靠近的時機抓得剛剛好!'],
      star3Cook:    ['火候抓得剛剛好,聞起來好香!', '這道料理做得很成功!'],
      critCook:     ['調味的時機抓得剛剛好!', '這一下火候抓得剛剛好!'],
      star3Plant:   ['種子種得又深又穩,應該會長得很好。', '土壤翻得剛剛好,種子有足夠的空間。'],
      critPlant:    ['找到最適合的位置種下去了!', '這一鏟翻得剛剛好!'],
      star3Craft:   ['零件組裝得又緊又牢固,做工真精細!', '這件做得很扎實,拿起來很順手。'],
      critCraft:    ['組裝的力道抓得剛剛好!', '這一敲敲得剛剛好!'],
      star3Research:['原理想通了,線路接得又快又準!', '這次研究進行得很順利。'],
      critResearch: ['靈光一閃,馬上就接通了!', '這個接點接得剛剛好!'],
      star3Canal:   ['水道挖得又直又深,水流一定很順暢。', '這段水道做得很扎實。'],
      critCanal:    ['一鏟就挖到最適合的深度!', '這一下挖得剛剛好!'],
      star3Fire:    ['火生得又快又穩,今晚不怕冷了!', '搧風的力道抓得剛剛好,火苗很旺!', '這把火生得真漂亮,能撐一整晚。'],
      critFire:     ['火種一下子就點著了!', '搧風的時機抓得剛剛好!'],
      star3Build:   ['地基打得又穩又牢固,蓋起來一定很堅固!', '這次施工做得很扎實。'],
      critBuild:    ['榫接的位置抓得剛剛好!', '這一下釘得剛剛好!'],
      /* ── 營地 / 建造 / 成長 ── */
      built:     ['蓋好了!營地又更像家了一點。', '自己蓋出來的東西,看著就有成就感。', '有了這個,以後方便多了。'],
      building:  ['還在施工……做東西本來就急不得。', '工程要時間。先去做別的吧。'],
      levelUp:   ['我好像變熟練了!', '做久了,手就記起來了。', '進步了!練什麼就會長什麼。'],
      statUp:    ['身體變得更靈活了。', '感覺力氣變大了一點。', '腦袋好像轉得比以前快。'],
      techDone:  ['原理弄懂了!可以動手做了。', '把科學變成工具,就是這種感覺。', '研究成功!'],
      codex:     ['又認識一種新的生物了,記到圖鑑裡。', '這個名字我以前只在課本上看過。', '島上的東西,一個一個記下來。'],
      comfort:   ['營地變得好舒服,晚上會睡得比較好。', '把家佈置得漂亮一點,心情也會好。'],
      /* ── 戰鬥 / 夜襲 / 地下層 ── */
      battleStart:['小心……有東西靠近了。', '不能硬碰硬,要用對方法。', '冷靜。想想它怕什麼。'],
      battleWin: ['贏了!用對工具真的比用力有效。', '呼……解決了。', '原來只要知道它的弱點就不可怕。'],
      battleLose:['撤退!活著才有下次。', '打不贏……先跑,回去想辦法。', '我還不夠強,要再準備一下。'],
      raidWarn:  ['今晚不太平靜……要準備好。', '瞭望台看到動靜了,趕快檢查營火。', '把工具放在手邊,晚上可能用得到。'],
      raidWin:   ['守住了!營火還亮著。', '大家平安。這一夜好長。', '只要準備夠,就不用怕。'],
      raidLose:  ['東西被搶走了……明天要把圍牆補起來。', '沒守住。下次要提早準備。'],
      dungeon:   ['地下好安靜,只有我的腳步聲。', '這裡的空氣比較悶,要快點。', '牆上的刻痕……以前有人來過。'],
      /* ── 人與朋友 ── */
      npcMeet:   ['島上還有其他生物,我不是一個人。', '牠好像不怕我。', '有人可以說說話,真好。'],
      mail:      ['有人寄東西給我!', '朋友記得我。好開心。', '收到禮物了,下次也要回禮。'],
      questDone: ['任務完成!阿獺應該會很高興。', '幫上忙的感覺不錯。'],
      trade:     ['貝幣又多了一點,存起來。', '有需要的東西再買就好,不要亂花。'],
      /* ── 目標 / 離島 ── */
      shipNear:  ['造船的材料快湊齊了……我真的可以回家。', '再一點點,就能出海了。'],
      shipDone:  ['船好了。但是……我好像也捨不得這座島。']
    }
  };

  /* ★ v1.28.0(老師「豐富的操作互動音效」)— D.SFX_MAP = 荒島操作事件 → 既有音效 id 對照表。
     ★ 刻意只引用**已存在**的 54 支 sfx(minigame_index.html 裡的 <audio id="sfx-…">),不新增任何音檔 ⇒ 上傳即生效、不必等老師生音效。
     格式:事件名: [音效 id, 音量]。音量一律偏小(0.2~0.5):荒島是長時間停留的模式,
     操作音太大聽久會煩,而且會蓋掉 BGM 與環境音(環境音是 v1.126.0 才特地加的)。
     ⚠ 新增事件請一併到 index 端呼叫 islSfx(事件名),只加這裡不會有聲音。 */
  D.SFX_MAP = {
    walk:      ['sfx-tap', 0.12],          /* 每走一格(已節流,連走時每 2 格才響一次) */
    menuOpen:  ['sfx-enter', 0.15],        /* ★ v1.215.0 開面板/視窗——音量由 0.30 降到 0.15:index 端 islModal/islPanel 打開前呼叫端幾乎都已經先播過一聲 sfx-tap(按鈕本身的點擊回饋),這聲只是疊上去的「輕輕一層」,不是取代 */
    menuClose: ['sfx-cancel', 0.20],       /* ★ v1.215.0 關視窗/取消——原本定義了卻從未被呼叫,islModalClose() 本輪起單一出口統一補上,音量調到 0.20 避免連續關窗太吵 */
    bond:      ['sfx-heal', 0.25],         /* ★ v1.215.0 親密度「階級」真的提升那一刻(戰鬥打贏/每日一起出門累積到下一階);送禮/餵食走的是 islHeartFx(飄愛心+同一支 sfx-heal),這裡音量刻意壓低一點,避免跟主要的愛心特效音量不一致 */
    select:    ['sfx-sel', 0.28],          /* 選單選項、分頁切換 */
    confirm:   ['sfx-confirm', 0.35],      /* 確定鈕 */
    deny:      ['sfx-ng', 0.30],           /* 材料不足/AP 不足/走不過去 */
    pick:      ['sfx-coin', 0.30],         /* 撿起地上的小東西 */
    bagIn:     ['sfx-ok', 0.26],           /* 收進物品包/倉庫 */
    gather:    ['sfx-tap', 0.30],          /* 採集每一下 */
    chop:      ['sfx-punch', 0.32],        /* 伐木/採石每一下 */
    crit:      ['sfx-crit', 0.45],         /* 暴擊 */
    star3:     ['sfx-summon-reveal', 0.40],/* 採到 ★★★ */
    build:     ['sfx-statup', 0.35],       /* 動工 */
    buildDone: ['sfx-medal', 0.45],        /* 完工 */
    fire:      ['sfx-powerup', 0.38],      /* 生火成功 */
    levelUp:   ['sfx-powerup', 0.42],      /* 技能/四維提升 */
    tech:      ['sfx-recharge', 0.38],     /* 研究完成 */
    codex:     ['sfx-passive', 0.33],      /* 圖鑑新收錄 */
    heal:      ['sfx-heal', 0.38],         /* 治療/吃東西回體力 */
    hurt:      ['sfx-normalatk', 0.35],    /* 受傷 */
    buy:       ['sfx-coin', 0.38],         /* 買賣成交 */
    quest:     ['sfx-applause', 0.35],     /* 委託完成 */
    mail:      ['sfx-gentle', 0.35],       /* 收到信 */
    save:      ['sfx-ok', 0.30],           /* 存檔成功 */
    saveFail:  ['sfx-ng', 0.35],           /* 存檔失敗 */
    dialog:    ['sfx-gentle', 0.22],       /* 對白翻頁 */
    bubble:    ['sfx-gentle', 0.16],       /* 內心話泡泡(很小聲,只是提醒有話) */
    newDay:    ['sfx-fantasy', 0.40],      /* 換日 */
    raid:      ['sfx-earthquake', 0.45],   /* 夜襲開始 */
    ending:    ['sfx-goddess', 0.50],      /* 帆船完成/結局 */
    run:       ['sfx-run', 0.30],          /* ★ v1.188.0 野外奔跑(每跑過幾格響一次,由 index 端 islTick 節流,不是每幀都響) */
    jump:      ['sfx-jump', 0.42],         /* ★ v1.188.0 野外跳躍(空白鍵/🪽 鈕,每次按下都是全新一跳,不節流) */
    roar:      ['sfx-roar', 0.42],         /* ★ v1.188.0 野外突發戰鬥:魔物跳出草叢那一瞬間,疊在既有 sfx-summon-smoke 之上加一聲吼叫 */
    battleEnter: ['sfx-battlescreen', 0.40] /* ★ v1.188.0 畫面真正切到戰鬥 UI(islBtOpen)那一刻,與上面「魔物跳出」是不同時間點 */
  };

  /* ── 11 區域(第三章)。P1 只有 beach/forest 有場景;其餘只在大島地圖顯示解鎖條件。 ── */
  /* ★ v1.18.0 老師:依 island_map_base.jpg 實圖重新辨識各區地標位置(%):沙灘=南岸沙灘、營地鈕=沙灘右上的空地(index 端)、森林=西側密林、草原=中央花草地、溪流=瀑布下的西北溪流、湖泊=中央湖、洞窟=西北岩壁洞口、懸崖=東側橙色台地、山谷=湖與台地之間的溪谷、岩岸=東北石拱與礁岩、遺跡=東北石柱遺跡、火山=北方火山 */
  D.ZONES = [
    { id:'beach',  n:'沙灘',  e:'🏖', order:1, unlock:{t:'start'},           unlockText:'起始',               map:{x:44,y:79}, p1:true },
    { id:'forest', n:'森林',  e:'🌲', order:2, unlock:{t:'bld', bld:'campfire'}, unlockText:'蓋好「營火」',   map:{x:24,y:47}, p1:true },
    { id:'grass',  n:'草原',  e:'🌾', order:3, unlock:{t:'explore', zone:'forest', pct:50}, unlockText:'森林探索 ≥50%', map:{x:50,y:50}, p1:true },   /* ★ P2 開放 */
    { id:'river',  n:'溪流',  e:'🏞', order:4, unlock:{t:'bld', bld:'bucket'}, unlockText:'蓋好「水桶架」',  map:{x:40,y:27}, p1:true },   /* ★ P2 開放 */
    { id:'rock',   n:'岩岸',  e:'🪨', order:5, unlock:{t:'bld', bld:'raft'},   unlockText:'蓋好「木筏」',    map:{x:87,y:27}, p1:true },   /* ★ P2 開放 */
    { id:'lake',   n:'湖泊',  e:'🏔', order:6, unlock:{t:'explore', zone:'river', pct:50}, unlockText:'溪流探索 ≥50%', map:{x:59,y:30}, p1:true },   /* ★ P3-a 開放 */
    { id:'cave',   n:'洞窟',  e:'🕳', order:7, unlock:{t:'tech', tech:'torch'}, unlockText:'研究科技「火把」',  map:{x:16,y:22}, p1:true },   /* ★ P3-a 開放 */
    { id:'cliff',  n:'懸崖',  e:'⛰', order:8, unlock:{t:'tech', tech:'pulley'}, unlockText:'研究科技「滑輪」', map:{x:78,y:48}, p1:true },   /* ★ P3-b 開放 */
    { id:'valley', n:'山谷',  e:'🌄', order:9, unlock:{t:'tech', tech:'wheel'}, unlockText:'研究科技「水車」',  map:{x:67,y:44}, p1:true },
    { id:'ruins',  n:'遺跡',  e:'🗿', order:10,unlock:{t:'tech', tech:'circuit'}, unlockText:'研究科技「電路」', map:{x:72,y:12}, p1:true },
    { id:'volcano',n:'火山',  e:'🌋', order:11,unlock:{t:'puzzle', zone:'ruins'}, unlockText:'解開遺跡機關', map:{x:50,y:9}, p1:true }
  ];
  D.zone = function(id){ var i; for(i=0;i<D.ZONES.length;i++){ if(D.ZONES[i].id===id) return D.ZONES[i]; } return null; };

  /* 場景資料(P1:beach / forest)。mask 32×24;spawn 為當日隨機重生;poi 為固定互動點(不重生)。 */
  D.SCENE = {};
  D.SCENE.beach = {
    bg:'zone_beach', bgColor:'#e9d8a6', waterColor:'#4aa3df',
    spawn0:{x:6,y:8},          /* 進場出生格 */
    exit:{x:31,y:8},           /* 右緣出口箭頭 → 大島地圖 */
    campGate:{x:2,y:10},       /* 左緣「回營地」入口 */
    mask:[   /* ★ v1.152.0 依場景實圖逐格重建:以「比周圍暗多少」判定立體物(樹冠/岩壁/建物)、藍色判定水域、火山另判岩漿;再去雜點 → BFS 連通驗證 → 不可達的可走格一律封起來。 */
      '################################',
      '###......##~#####~##.###~##~####',
      '##..........................####',
      '#....###......................##',
      '##...###......................~#',
      '##............................##',
      '##.............................#',
      '##.............................#',
      '##.....................##.......',
      '#.......##............###.....##',
      '#.......##............###.....##',
      '##............................##',
      '##............................##',
      '##............................##',
      '#..............................#',
      '#..............................#',
      '#.......................~......#',
      '#~~~~..~~~~~~~~~~~.~~...~....~~#',
      '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
      '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
      '###~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
      '######~~~~~~~~~~~~~~~~~~~~~#~~##',
      '#####~~~~~~~~~~~~~~~~~~~~~~#####',
      '################################'
    ],
    /* 每日隨機資源點(25.2) */
    spawn:{
      palm:  { n:4, minGap:2, act:'gather', node:'node_palm', e:'🌴', gives:'fiber', bonus:'leaf', label:'林投樹',   /* ★ v1.22.0 bonus:採集成功另附 +1(林投葉=大葉;大葉原本全島無來源) */
               pool:[{x:3,y:3},{x:10,y:2},{x:16,y:3},{x:22,y:2},{x:28,y:3},{x:4,y:12},{x:13,y:11},{x:26,y:12}] },
      bush:  { n:3, minGap:2, act:'gather', node:'node_bush', e:'🌳', gives:'berry', label:'構樹果叢',
               pool:[{x:8,y:5},{x:19,y:6},{x:25,y:8},{x:6,y:14},{x:17,y:14},{x:29,y:6}] },
      /* ★ v1.20.0 老師:遊戲初期拿不到木材/石頭(營火要木 5 石 3,森林又要營火才開)→ 沙灘岸邊每天有漂流木與礁岩碎石可採(重力道 QTE) */
      drift: { n:2, minGap:2, act:'gather', node:'node_drift', e:'🪵', gives:'wood', label:'漂流木',
               pool:[{x:5,y:13},{x:12,y:13},{x:20,y:13},{x:27,y:13}] },
      rocks: { n:2, minGap:2, act:'gather', node:'node_beachrock', e:'🪨', gives:'stone', label:'礁岩碎石',
               pool:[{x:12,y:6},{x:22,y:5},{x:15,y:10},{x:26,y:10}] },
      shell: { n:2, minGap:3, act:'gather', node:'node_shell', e:'🐚', gives:'shell', label:'貝殼堆',   /* ★ v1.253.0 老師「海灘上的貝殼每天要重生在海灘」— 沙灘原本沒有專屬的貝殼資源點,貝殼只混在下面 pick(可撿小物)那個 4~6 件的隨機池子裡,跟羽毛/礫石等其他 7 種東西搶同一個機率(權重只有 1/8),很多天可能整片沙灘一顆貝殼都撿不到。改成比照岩岸(rock)那顆專屬貝殼堆(spawn.shell)同一種寫法,每天固定重生最多 2 處貝殼堆(座標選在退潮沙地與海水交界處,合理);pick 池子裡原本的 shell 保留不拿掉,純屬額外加碼,不影響這顆新節點。 */
               pool:[{x:2,y:16},{x:11,y:16},{x:20,y:16},{x:29,y:16}] }
    },
    pick:{ n:[4,6], minGap:3, items:['shell','pebble','feather','berry','wood','stone','wood','stone'] },   /* ★ v1.20.0 沙灘上的樹枝(木材)與石頭也可撿 */
    gullSpot:{x:7,y:9}
  };
  D.SCENE.forest = {
    bg:'zone_forest', bgColor:'#7bb661', waterColor:'#4aa3df',
    spawn0:{x:2,y:12}, exit:{x:0,y:12}, campGate:null,
    mask:[   /* ★ v1.152.0 依場景實圖逐格重建:以「比周圍暗多少」判定立體物(樹冠/岩壁/建物)、藍色判定水域、火山另判岩漿;再去雜點 → BFS 連通驗證 → 不可達的可走格一律封起來。 */
      '################################',
      '#.....####################.....#',
      '#.....#########...########.##..#',
      '#...####..........#####....###.#',
      '#..####.............###....###.#',
      '#..###......................####',
      '#.............................##',
      '#.........####.................#',
      '#..##.....#####.........##...#.#',
      '#####......##...........##...#.#',
      '#...................###......#.#',
      '#...................###......###',
      '............###..............###',
      '#.###.......####.............###',
      '#.###.........##.............###',
      '#..#....##............#......###',
      '#.##....##.................#####',
      '#.###..........................#',
      '#..##......##..........###....##',
      '#..##......##......##..###....##',
      '#.......#..........##...###....#',
      '#.........................#....#',
      '#............###....#.....###..#',
      '################################'
    ],
    spawn:{
      tree:  { n:6, minGap:2, act:'chop', node:'node_tree', e:'🌲', gives:'wood', label:'樟樹',
               pool:[{x:6,y:5},{x:9,y:3},{x:14,y:5},{x:19,y:4},{x:26,y:4},{x:6,y:10},{x:16,y:11},{x:22,y:9},{x:28,y:11},{x:8,y:17},{x:15,y:18},{x:21,y:17}] },
      bush:  { n:3, minGap:2, act:'gather', node:'node_bush', e:'🌳', gives:'berry', label:'野果叢',
               pool:[{x:11,y:6},{x:24,y:14},{x:4,y:15},{x:18,y:14},{x:29,y:6},{x:12,y:20}] },
      mush:  { n:2, minGap:2, act:'gather', node:'node_mushroom', e:'🍄', gives:'mushroom', label:'野菇圈', chance:0.85,
               pool:[{x:3,y:7},{x:19,y:8},{x:29,y:17},{x:10,y:14},{x:26,y:19}] },
      /* ★ v1.22.0 通關稽核發現「🍃 大葉」全島沒有任何來源(帳篷 4/水桶架 3/床 3 都要大葉 → 溪流→湖泊→水道→水車→山谷整條鏈卡死)→ 森林每天長月桃葉叢;沙灘林投採集也附帶 +1 大葉(index islActResult bonus) */
      bigleaf:{ n:3, minGap:2, act:'gather', node:'node_bigleaf', e:'🍃', gives:'leaf', label:'月桃葉叢',
               pool:[{x:17,y:5},{x:26,y:7},{x:9,y:10},{x:25,y:10},{x:13,y:14},{x:18,y:17},{x:7,y:20},{x:22,y:20}] }
    },
    pick:{ n:[3,5], minGap:3, items:['feather','pebble','berry','seed','leaf'] },
    puzzle:{x:12,y:10, n:'年輪樹樁', e:'🪵'}   /* 解謎點(P3 才實作互動,P1 只顯示) */
  };
  /* ★ P2-a(v1.91.0):溪流／岩岸／草原三區。act 'fish'=捕魚、'trash'=打撈海廢、'quarry'=採石(沿用伐木 QTE 引擎) */
  D.SCENE.river = {
    bg:'zone_river', bgColor:'#8fbf6a', waterColor:'#3f8fd4',
    spawn0:{x:2,y:5}, exit:{x:0,y:5}, campGate:null,
    mask:[   /* ★ v1.152.0 依場景實圖逐格重建:以「比周圍暗多少」判定立體物(樹冠/岩壁/建物)、藍色判定水域、火山另判岩漿;再去雜點 → BFS 連通驗證 → 不可達的可走格一律封起來。 */
      '################################',
      '##...........#~~####.###....####',
      '#.....##...##~~~##...###....####',
      '#..#######.##~~~~#...##.....##.#',
      '#..##..###....~~##.............#',
      '...##.........~~##.........#...#',
      '#............#~~~#.....##..#####',
      '#.....####...#~~~#.....###..####',
      '###...####...##~~##....~~##....#',
      '####........###~~~#.....~~#....#',
      '####........##~~~~#...~..~~~####',
      '#..######......~~~#....~~#~~~~~#',
      '#...#####........~~~~....~~#~~~#',
      '###...........##...~..##.......#',
      '####.................###......##',
      '#........###.........###......##',
      '#........###...................#',
      '#.........###...........###....#',
      '#.........####..........########',
      '###.......####.##.......########',
      '###.........#####....#...#######',
      '####..###....####....#....######',
      '#####.#####...###....#.....#####',
      '################################'
    ],
    spawn:{
      fish:  { n:3, minGap:3, act:'fish', node:'node_fish', e:'🐟', gives:'fish', label:'石𩼣魚群',
               pool:[{x:12,y:1},{x:13,y:4},{x:12,y:7},{x:14,y:11},{x:22,y:7},{x:26,y:7},{x:23,y:12},{x:28,y:13}] },   /* ★ v1.29.0 原本 8 個裡有 7 個座標落在水域 '~'(v1.115.0 依場景圖重建遮罩後沒重跑稽核),小人走不到 ⇒ 全部移到緊鄰水邊的可走岸格 */
      reed:  { n:3, minGap:2, act:'gather', node:'node_reed', e:'🎋', gives:'reed', label:'蘆葦叢',
               pool:[{x:18,y:3},{x:14,y:12},{x:5,y:9},{x:27,y:8},{x:13,y:17},{x:22,y:19}] },   /* ★ v1.29.0 第 2、4 個原本在水域 '~' */
      pebble:{ n:2, minGap:2, act:'gather', node:'node_pebble', e:'⚪', gives:'pebble', label:'卵石灘',
               pool:[{x:6,y:4},{x:20,y:6},{x:4,y:18},{x:27,y:17}] }
    },
    pick:{ n:[3,5], minGap:3, items:['pebble','feather','seed','berry'] },
    puzzle:{x:13,y:11, n:'水車座', e:'⚙'}
  };
  D.SCENE.rock = {
    bg:'zone_rock', bgColor:'#9aa0a6', waterColor:'#2f7fc0',
    spawn0:{x:29,y:3}, exit:{x:31,y:4}, campGate:null,
    mask:[   /* ★ v1.152.0 依場景實圖逐格重建:以「比周圍暗多少」判定立體物(樹冠/岩壁/建物)、藍色判定水域、火山另判岩漿;再去雜點 → BFS 連通驗證 → 不可達的可走格一律封起來。 */
      '################################',
      '###~...###.........######~##.###',
      '####..................#####..###',
      '###..........##.........##....##',
      '#............##.................',
      '####...............###.......###',
      '####...............###.......###',
      '###................##.........##',
      '#......#......................##',
      '#......##......................#',
      '##~~~##....~~~.........####....#',
      '#####~~...~~~~#...~#...~~~~#...#',
      '#####~~....~~~#..#~~......~~..##',
      '#~~~~~~~#~..~~~.~#~~~#...~~~####',
      '##~~~~#~~#.#~~~~~~~~~~###~~~~~~#',
      '#~~~~~~~~~~~~~~~~~~~~~~~~~#~~~~#',
      '#~~~~~~~~~~~~~~~~~~~##~~####~~~#',
      '#~~~~~#~~~~~~~~~~~~~~~~~~####~~#',
      '#~~~~##~~~~~~~~~~~~~~~#~~~~#~~~#',
      '#~~~~~~~~~~~~#~~~~~~~~~~~~~~~~~#',
      '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
      '#~~~~~~~~~#~~~~~~~~~~~~~~~~~~~~#',
      '#~~~~~~~~~~~~~~~~~~~~~~###~~~~~#',
      '################################'
    ],
    spawn:{
      stone: { n:4, minGap:2, act:'quarry', node:'node_stone', e:'🪨', gives:'stone', label:'石堆',
               pool:[{x:7,y:3},{x:13,y:2},{x:20,y:4},{x:26,y:8},{x:8,y:8},{x:15,y:10},{x:22,y:11},{x:4,y:9}] },
      trash: { n:5, minGap:2, act:'trash', node:'node_trash', e:'🛍', gives:'trash', label:'海廢堆',
               pool:[{x:3,y:9},{x:10,y:14},{x:15,y:13},{x:20,y:11},{x:22,y:13},{x:28,y:12},{x:7,y:12},{x:25,y:12},{x:11,y:13},{x:16,y:12}] },   /* ★ v1.29.0 第 1、7、8 個原本在水域 '~'(岩岸下半是海) */
      shell: { n:2, minGap:3, act:'gather', node:'node_shell', e:'🐚', gives:'shell', label:'貝殼堆',
               pool:[{x:9,y:12},{x:27,y:10},{x:2,y:9},{x:16,y:11}] }
    },
    pick:{ n:[3,5], minGap:3, items:['shell','pebble','feather','trash'] },
    puzzle:{x:20,y:12, n:'潮池', e:'🦀'}
  };
  D.SCENE.grass = {
    bg:'zone_grass', bgColor:'#a9d46a', waterColor:'#4aa3df',
    spawn0:{x:2,y:12}, exit:{x:0,y:12}, campGate:null,
    mask:[   /* ★ v1.152.0 依場景實圖逐格重建:以「比周圍暗多少」判定立體物(樹冠/岩壁/建物)、藍色判定水域、火山另判岩漿;再去雜點 → BFS 連通驗證 → 不可達的可走格一律封起來。 */
      '################################',
      '#.................##...........#',
      '##................##...........#',
      '##.............................#',
      '##.............................#',
      '##.............................#',
      '##.............................#',
      '##.............................#',
      '##...............######........#',
      '##...............######........#',
      '#.................#####........#',
      '#..............................#',
      '...............................#',
      '##.............................#',
      '##.............................#',
      '##...######....................#',
      '#....#######...................#',
      '##....######...................#',
      '##.............................#',
      '##.............................#',
      '#..............................#',
      '#.##...........................#',
      '#######..####.....###..###.....#',
      '################################'
    ],
    spawn:{
      seedgrass: { n:4, minGap:2, act:'gather', node:'node_seedgrass', e:'🌾', gives:'seed', label:'咸豐草叢',
               pool:[{x:5,y:4},{x:12,y:3},{x:20,y:5},{x:27,y:3},{x:8,y:10},{x:15,y:12},{x:24,y:12},{x:10,y:18}] },
      berry: { n:2, minGap:2, act:'gather', node:'node_bush', e:'🌳', gives:'berry', label:'野果叢',
               pool:[{x:17,y:16},{x:26,y:18},{x:4,y:15},{x:22,y:7}] },
      fiber: { n:2, minGap:2, act:'gather', node:'node_fibergrass', e:'🌿', gives:'fiber', label:'月桃叢',
               pool:[{x:29,y:9},{x:7,y:7},{x:14,y:19},{x:19,y:3}] },
      /* ★ P2-b 畜牧:野生動物(act 'tame' 馴養;gives=動物代碼,結算進畜欄而非物品包) */
      chicken:{ n:1, minGap:3, act:'tame', node:'node_chicken', e:'🐔', gives:'chicken', label:'環頸雉', chance:0.8,
               pool:[{x:10,y:5},{x:23,y:14},{x:6,y:19},{x:27,y:6}] },
      goat:   { n:1, minGap:3, act:'tame', node:'node_goat', e:'🐐', gives:'goat', label:'長鬃山羊', chance:0.6,
               pool:[{x:17,y:4},{x:4,y:10},{x:25,y:16},{x:13,y:15}] },
      rabbit: { n:1, minGap:3, act:'tame', node:'node_rabbit', e:'🐇', gives:'rabbit', label:'台灣野兔', chance:0.7,
               pool:[{x:21,y:19},{x:9,y:13},{x:29,y:3},{x:16,y:9}] }
    },
    pick:{ n:[3,5], minGap:3, items:['feather','seed','berry','pebble'] },
    puzzle:{x:16,y:6, n:'風向草', e:'🍃'}
  };
  /* ★ P3-a(v1.3.0):湖泊(中央深水不可走,環湖淺水;釣魚=折射版)、洞窟(黑暗岩壁,需研究火把;鐵礦/水晶/發光蘑菇) */
  D.SCENE.lake = {
    bg:'zone_lake', bgColor:'#8fc27a', waterColor:'#3f8fd4', deepWater:'#1f5fa8',
    spawn0:{x:2,y:12}, exit:{x:0,y:12}, campGate:null,
    mask:[   /* ★ v1.152.0 依場景實圖逐格重建:以「比周圍暗多少」判定立體物(樹冠/岩壁/建物)、藍色判定水域、火山另判岩漿;再去雜點 → BFS 連通驗證 → 不可達的可走格一律封起來。 */
      '################################',
      '#######..###.......###~......~~#',
      '######..###........#######...~~#',
      '#######.###...........####..~~##',
      '#######............~........#~~#',
      '######..........~..~........#~~#',
      '#.##.......~~~~~~~~~~~~.......~#',
      '#.......~~~~~~~~~~~~~~~~~.....##',
      '#......~~~~~~~~~~~~~~~~~~.~....#',
      '#......~~~~~~~~~~~~~~~~~~~~....#',
      '#......~~~~~~~~~~~~~~~~~~~~~...#',
      '#.....~~~~~~~~~~~~~~~~~~~~~~~..#',
      '.......~~~~~~~~~~~~~~~~~~~~~...#',
      '##......~~~~~~~~~~~~~~~~~~~~...#',
      '##.##....~~~~~~~~~~~~~~~~~~.~..#',
      '#..###.......~~~~~~~~~~~~~#....#',
      '#...............~~~~~~~~~......#',
      '#............##..~~~~.........##',
      '#............##.............####',
      '#...#...#....##...~..........###',
      '#......#~........~~~#........~##',
      '#.....###...#.....~~~~#...~.####',
      '#..#..###...~.##..~~~##.##~###~#',
      '################################'
    ],
    spawn:{
      lakefish:{ n:3, minGap:3, act:'fish', node:'node_lakefish', e:'🐠', gives:'fish', label:'苦花魚', refract:true,
               pool:[{x:9,y:6},{x:21,y:5},{x:6,y:12},{x:28,y:12},{x:9,y:18},{x:22,y:18},{x:16,y:4},{x:16,y:19}] },   /* ★ v1.29.0 第 2、7 個原本在水域 '~' */
      lotus:  { n:3, minGap:2, act:'gather', node:'node_lotus', e:'🪷', gives:'seed', label:'台灣萍蓬草',
               pool:[{x:11,y:5},{x:20,y:5},{x:11,y:16},{x:21,y:17},{x:6,y:9},{x:26,y:16}] },   /* ★ v1.29.0 第 4 個原本在水域 '~' */
      reed:   { n:2, minGap:2, act:'gather', node:'node_reed', e:'🎋', gives:'reed', label:'蘆葦叢',
               pool:[{x:4,y:6},{x:27,y:4},{x:3,y:19},{x:28,y:19}] },
      pebble: { n:2, minGap:2, act:'gather', node:'node_pebble', e:'⚪', gives:'pebble', label:'卵石灘',
               pool:[{x:14,y:3},{x:17,y:19},{x:3,y:9},{x:29,y:15}] }   /* ★ v1.29.0 第 2 個原本在水域 '~' */
    },
    pick:{ n:[3,5], minGap:3, items:['pebble','feather','seed','shell'] },
    puzzle:{x:16,y:3, n:'湖心石碑', e:'🪨'}
  };
  D.SCENE.cave = {
    bg:'zone_cave', bgColor:'#3a3f4a', waterColor:'#2f6f9f', wallColor:'#1c1f27',
    spawn0:{x:29,y:20}, exit:{x:31,y:20}, campGate:null,
    mask:[   /* ★ v1.152.0 依場景實圖逐格重建:以「比周圍暗多少」判定立體物(樹冠/岩壁/建物)、藍色判定水域、火山另判岩漿;再去雜點 → BFS 連通驗證 → 不可達的可走格一律封起來。 */
      '################################',
      '#..........##.................##',
      '#..........##.................##',
      '#..........#####.....~..~.....##',
      '#.....##.....###..............##',
      '####..###..........##..........#',
      '####..####...~....#####..####..#',
      '#.....########...######..###...#',
      '#.....########...######........#',
      '#....#########.................#',
      '#...~~#~#####................~.#',
      '##~~~~~~########.......###.....#',
      '#~~~~~~~~~#######..##########..#',
      '#...~~~~~~#######..######...#..#',
      '#...~~~~~~~###.............#####',
      '#.#~~~~~~~###...........########',
      '#.####~~~~####..........######.#',
      '#..###~~.#####............###..#',
      '#...##.........................#',
      '#...................#.~........#',
      '#.........................##....',
      '#.........................###..#',
      '#........#..####..........###..#',
      '################################'
    ],
    spawn:{
      ore:    { n:4, minGap:2, act:'quarry', node:'node_ore', e:'🟫', gives:'ore', label:'鐵礦脈',
               pool:[{x:5,y:4},{x:11,y:6},{x:20,y:3},{x:24,y:5},{x:15,y:9},{x:26,y:11},{x:4,y:9},{x:17,y:15},{x:27,y:18},{x:21,y:19}] },
      crystal:{ n:2, minGap:3, act:'gather', node:'node_crystal', e:'💎', gives:'crystal', label:'水晶簇', chance:0.8,
               pool:[{x:9,y:5},{x:22,y:9},{x:19,y:14},{x:26,y:19},{x:5,y:19}] },
      glow:   { n:2, minGap:2, act:'gather', node:'node_glowshroom', e:'🍄', gives:'mushroom', label:'螢光蕈',
               pool:[{x:13,y:10},{x:16,y:11},{x:25,y:14},{x:5,y:8},{x:21,y:5}] }   /* ★ v1.29.0 第 4 個原本在洞窟水潭 '~' */
    },
    pick:{ n:[3,5], minGap:3, items:['pebble','stone','crystal','ore','silk','silk'] },   /* ★ v1.377.0 老師「洞穴中的地圖新增可以直接撿取的蜘蛛絲」— 地上撿取物加入蛛絲(silk 出現兩次 ⇒ 每個撿取點約 1/3 是蛛絲,每天 3~5 個點約 1~2 條);原本只有打盲眼穴蛛(60%)才掉,洞窟地圖上看不到蜘蛛絲 */
    puzzle:{x:8,y:17, n:'迴聲池', e:'🔊'}
  };
  /* ★ P3-b(v1.4.0):懸崖(三層台地、鳥巢/草藥/岩石)、山谷(蜿蜒溪+穀物/蜂巢/野果)、遺跡(石柱廣場+中央石室機關)、火山(中央熔岩湖不可走) */
  D.SCENE.cliff = {
    bg:'zone_cliff', bgColor:'#a08a6a', waterColor:'#3f8fd4', wallColor:'#5b4a3a',
    spawn0:{x:2,y:20}, exit:{x:0,y:20}, campGate:null,
    mask:[   /* ★ v1.152.0 依場景實圖逐格重建:以「比周圍暗多少」判定立體物(樹冠/岩壁/建物)、藍色判定水域、火山另判岩漿;再去雜點 → BFS 連通驗證 → 不可達的可走格一律封起來。 */
      '################################',
      '#~~~~~~##~#####~~##~~#~####~~#~#',
      '#~~~~~~################~###~~~##',
      '#~~~~~~#####################~~~#',
      '#~~~~~~#####################~~~#',
      '#~~~~~#####~##############~#~~~#',
      '#~~~~####.##~#######~##~~###~~~#',
      '#~~~~.###.##~###~###~##~~~~~~~~#',
      '#~~~#...........###~.##...#~~~~#',
      '##~~#......................~~~~#',
      '##~~#####...................~~~#',
      '#~~~########..##..........##~~~#',
      '#~~~~#~~#~#####~#########.#~~~~#',
      '#~~~~~~~~~#~~#~~~##~#~##~...~~~#',
      '##~##~~~~~~~~~~~~~~~~#~~~#..~~~#',
      '##~#######~~~.~~~.~~~~~###..#~~#',
      '#####...###........~...~....#~~#',
      '##..........................#~~#',
      '#..........................##~~#',
      '##.#####.......#########.##~~~~#',
      '...##~#~########~#~~~##~~#~~~#~#',
      '#.....~~~~~~#~#~~~~~~~~~~#~~~~~#',
      '#........~~~~#~~~~~~~~~~~~~~~~~#',
      '################################'
    ],
    spawn:{
      nest:  { n:2, minGap:3, act:'gather', node:'node_nest', e:'🪺', gives:'egg', label:'遊隼巢', pool:[{x:9,y:6},{x:20,y:8},{x:15,y:8},{x:9,y:7}] },
      herb:  { n:3, minGap:2, act:'gather', node:'node_herb', e:'🍀', gives:'herb', label:'崖邊艾草', pool:[{x:6,y:9},{x:20,y:11},{x:26,y:10},{x:12,y:11},{x:14,y:10}] },
      stone: { n:3, minGap:2, act:'quarry', node:'node_stone', e:'🪨', gives:'stone', label:'落石堆', pool:[{x:5,y:18},{x:14,y:19},{x:25,y:18},{x:20,y:18},{x:26,y:18}] },
      feather:{ n:2, minGap:2, act:'gather', node:'node_nest', e:'🪶', gives:'feather', label:'羽毛堆', pool:[{x:23,y:8},{x:11,y:8},{x:18,y:11}] }
    },
    pick:{ n:[3,5], minGap:3, items:['feather','stone','pebble','egg'] },
    puzzle:{x:24,y:10, n:'風之柱', e:'🗼'}
  };
  D.SCENE.valley = {   /* ★ v1.109.0 重畫遮罩:溪水改真的不可走,中間留兩座石橋(x=8/22)過河,入口/出口移到南岸乾地 */
    bg:'zone_valley', bgColor:'#9fcf7a', waterColor:'#3f8fd4',
    spawn0:{x:2,y:20}, exit:{x:0,y:20}, campGate:null,
    mask:[   /* ★ v1.152.0 依場景實圖逐格重建:以「比周圍暗多少」判定立體物(樹冠/岩壁/建物)、藍色判定水域、火山另判岩漿;再去雜點 → BFS 連通驗證 → 不可達的可走格一律封起來。 */
      '################################',
      '#......####.......##...........#',
      '#.....#####...#####...........##',
      '#.......###....###...#........~#',
      '#.......###..........#.......~~#',
      '#...#...#............#.......~~#',
      '#...#.....................###~##',
      '#..##.....................#~~~~#',
      '#..###............##...##..~#~~#',
      '#...###.....#....###...~~~~###~#',
      '#....##..#~~~.~~~~~~~~......####',
      '#....~...~~.....~..........#####',
      '#..........................##~~#',
      '#...........................#~~#',
      '##..............##.............#',
      '##....#.........##.............#',
      '##..###........................#',
      '#...###.....##.................#',
      '#....#......##......#..........#',
      '#....#.##...........#.......##.#',
      '....##.##.......#...###.....##~#',
      '#...##..........#....##..#######',
      '#........###....##.......#######',
      '################################'
    ],
    spawn:{
      grain: { n:3, minGap:2, act:'gather', node:'node_grain', e:'🌾', gives:'grain', label:'野生小米', pool:[{x:7,y:4},{x:22,y:5},{x:14,y:7},{x:26,y:8},{x:6,y:8}] },
      hive:  { n:2, minGap:3, act:'gather', node:'node_hive', e:'🐝', gives:'honey', label:'野蜂巢', chance:0.85, pool:[{x:16,y:4},{x:28,y:3},{x:3,y:5}] },
      berry: { n:3, minGap:2, act:'gather', node:'node_bush', e:'🍓', gives:'berry', label:'野果叢', pool:[{x:8,y:17},{x:20,y:16},{x:26,y:19},{x:12,y:20},{x:4,y:19}] },
      fish:  { n:2, minGap:3, act:'fish', node:'node_fish', e:'🐟', gives:'fish', label:'台灣石𩼣', pool:[{x:6,y:11},{x:20,y:9},{x:26,y:10},{x:12,y:13}] },   /* ★ v1.29.0 第 1、3、4 個原本在溪水 '~' */
      wood:  { n:2, minGap:3, act:'chop', node:'node_tree', e:'🌳', gives:'wood', label:'相思樹', pool:[{x:15,y:15},{x:24,y:15},{x:10,y:15}] }
    },
    pick:{ n:[3,5], minGap:3, items:['seed','berry','feather','grain'] },
    puzzle:{x:16,y:18, n:'磨坊遺址', e:'🎡'}
  };
  D.SCENE.ruins = {
    bg:'zone_ruins', bgColor:'#8f8f86', waterColor:'#3f8fd4', wallColor:'#5a5a52',
    spawn0:{x:16,y:22}, exit:{x:16,y:23}, campGate:null,
    mask:[   /* ★ v1.152.0 依場景實圖逐格重建:以「比周圍暗多少」判定立體物(樹冠/岩壁/建物)、藍色判定水域、火山另判岩漿;再去雜點 → BFS 連通驗證 → 不可達的可走格一律封起來。 */
      '################################',
      '######......####..#######....###',
      '######............###.###....###',
      '#######............#....#......#',
      '###.#####......................#',
      '#............................###',
      '#.......##...#########......####',
      '#.##....##..##########......#..#',
      '#.##........####.#####.........#',
      '#.#.........##......##........##',
      '#...........#.......##.......###',
      '#..##..##...#.......##......####',
      '#.###..##...#.......##......####',
      '###....##..##..................#',
      '#..........######.####.........#',
      '#.###......######.####......##.#',
      '#.###.......####...###......####',
      '#.###.........................##',
      '#.............................##',
      '#....##............##..........#',
      '#....###....#......##..#...###.#',
      '###..###...##..........#...###.#',
      '###...##...#..........##....##.#',
      '################.###############'
    ],
    spawn:{
      relic: { n:3, minGap:3, act:'gather', node:'node_relic', e:'🏺', gives:'relic', label:'陶片與石器', pool:[{x:6,y:5},{x:24,y:5},{x:6,y:17},{x:24,y:17},{x:16,y:5},{x:2,y:11}] },
      stone: { n:3, minGap:2, act:'quarry', node:'node_stone', e:'🪨', gives:'stone', label:'倒塌石柱', pool:[{x:9,y:9},{x:22,y:9},{x:9,y:13},{x:22,y:13},{x:28,y:2}] },
      crystal:{ n:1, minGap:3, act:'gather', node:'node_crystal', e:'💎', gives:'crystal', label:'祭壇水晶', chance:0.7, pool:[{x:16,y:20},{x:3,y:4},{x:29,y:19}] }
    },
    pick:{ n:[3,5], minGap:3, items:['stone','pebble','relic','crystal'] },
    puzzle:{x:16,y:11, n:'遺跡機關', e:'🗿'}
  };
  D.SCENE.volcano = {
    bg:'zone_volcano', bgColor:'#5a4038', waterColor:'#3f8fd4', wallColor:'#e8552a', deepWater:'#ff7a1a',
    spawn0:{x:16,y:22}, exit:{x:16,y:23}, campGate:null,
    mask:[   /* ★ v1.152.0 依場景實圖逐格重建:以「比周圍暗多少」判定立體物(樹冠/岩壁/建物)、藍色判定水域、火山另判岩漿;再去雜點 → BFS 連通驗證 → 不可達的可走格一律封起來。 */
      '################################',
      '################################',
      '################################',
      '################################',
      '#########....###################',
      '#########..#####################',
      '########..######################',
      '#######...######################',
      '#####...#################..#####',
      '#####...#################..#####',
      '#####...################....####',
      '#####...#################...####',
      '####......###############....###',
      '####.......##############...####',
      '######.....#####.####......#####',
      '######.......##............#####',
      '#######....................#####',
      '########..............##########',
      '#########.............##########',
      '###########...........##########',
      '############......##.###########',
      '##############....##############',
      '##############......############',
      '################.###############'
    ],
    spawn:{
      ore:   { n:3, minGap:3, act:'quarry', node:'node_ore', e:'🟫', gives:'ore', label:'火山鐵礦', pool:[{x:7,y:7},{x:26,y:8},{x:6,y:15},{x:26,y:16},{x:16,y:17}] },
      lava:  { n:3, minGap:2, act:'quarry', node:'node_lava_rock', e:'🌑', gives:'stone', label:'火山岩', pool:[{x:10,y:5},{x:25,y:8},{x:10,y:18},{x:21,y:18},{x:4,y:12},{x:28,y:12}] },
      crystal:{ n:2, minGap:3, act:'gather', node:'node_crystal', e:'💎', gives:'crystal', label:'火山水晶', pool:[{x:12,y:4},{x:7,y:16},{x:25,y:16},{x:16,y:20}] }
    },
    pick:{ n:[3,5], minGap:3, items:['stone','ore','crystal','pebble'] },
    puzzle:{x:16,y:16, n:'火山口觀測台', e:'🌋'}
  };

  /* ── 建築(第十二章 12.3;P1:營火／帳篷／倉庫,Lv1~2 可升) ── */
  /* ★ v1.25.0(2026-09-13・老師:所有建造的設施都需要真實等待時間)—— 每棟的施工秒數(真實時間,不是遊戲日)。
     設計原則:初期救命的營火最短(30 秒,學生不會卡住),日常設施 1~2 分,大型與解鎖用設施 3~5 分,最終目標帆船 10 分;
     升級 = 新建時間 × 0.6 × 目前等級(越高級蓋越久)。index.html 的 islBuildSecs 讀這張表,查不到就退回 DEFAULT。 */
  D.BUILD_SECS = { campfire:30, tent:90, storage:120, bucket:90, raft:150, wall:60, torch:90, farm:120, pen:150, bench:180, tower:240, canal:180, ship:600 };
  D.BUILD_SECS_DEFAULT = 90;
  D.BUILDINGS = {
    campfire: { n:'營火', e:'🔥', img:'bld_campfire', cost:{wood:5, stone:3, fiber:2},
                desc:'夜晚有光;蓋好後解鎖森林。', lvText:['夜晚有光','光圈 +20%','營火血 +1、可烹飪火候更寬','夜襲機率 −10%','營火血 +2、料理必 ★★ 以上'],
                parts:[ { k:'base', n:'底座', need:'stone', hint:'要能耐高溫、不會燒起來', e:'🪨' },
                        { k:'fuel', n:'燃料', need:'wood',  hint:'要是可燃物',           e:'🪵' },
                        { k:'tinder', n:'火種', need:'fiber', hint:'乾燥、細碎、最容易點燃', e:'🌿' } ] },
    tent:     { n:'帳篷', e:'⛺', img:'bld_tent', cost:{wood:10, fiber:8, leaf:4},
                desc:'休息與存檔的地方;Lv3 起明日 AP +1。', lvText:['存檔點','舒適 +2','明日 AP +1、舒適 +4','舒適 +6','明日 AP +2、舒適 +8'],
                parts:[ { k:'roof', n:'屋頂', need:'leaf',  hint:'要防水,雨水才不會滴進來', e:'🍃' },
                        { k:'pole', n:'支柱', need:'wood',  hint:'要夠硬,撐得住屋頂',     e:'🪵' },
                        { k:'bed',  n:'床墊', need:'fiber', hint:'要柔軟,躺起來才舒服',    e:'🌿' } ] },
    storage:  { n:'倉庫', e:'🏚', img:'bld_storage', cost:{wood:15, stone:5},
                desc:'每種資源上限 99;升級可放更多。', lvText:['每種 99','每種 199','每種 399','每種 699','每種 999'],
                parts:[ { k:'wall', n:'牆壁', need:'wood',  hint:'木板一片片排好', e:'🪵' },
                        { k:'floor', n:'地基', need:'stone', hint:'要重、要穩,不怕被風吹走', e:'🪨' } ] },
    /* ★ P2-a 新增四棟 */
    bucket:   { n:'水桶架', e:'🪣', img:'bld_bucket', cost:{wood:8, fiber:4, leaf:3},
                desc:'每天供應淡水;蓋好後解鎖溪流。', lvText:['淡水 5/日','淡水 8/日','淡水 11/日','淡水 14/日','淡水 17/日'],
                parts:[ { k:'frame', n:'支架', need:'wood', hint:'要硬,撐得住裝滿水的桶子', e:'🪵' },
                        { k:'body', n:'桶身', need:'leaf', hint:'要防水,水才不會漏光', e:'🍃' },
                        { k:'rope', n:'綁繩', need:'fiber', hint:'要韌,綁緊不鬆脫', e:'🌿' } ] },
    raft:     { n:'木筏', e:'🛶', img:'bld_raft', cost:{wood:20, fiber:10},
                desc:'能划到岩岸;蓋好後解鎖岩岸與打撈海廢。', lvText:['可到岩岸','更穩(海廢 +1)','海廢 +1','海廢 +2','海廢 +2、魚 +1'],
                parts:[ { k:'float', n:'浮筒', need:'wood', hint:'密度比水小才浮得起來', e:'🪵' },
                        { k:'tie', n:'綁繩', need:'fiber', hint:'把木頭一根根綁緊', e:'🌿' } ] },
    wall:     { n:'圍牆', e:'🧱', img:'bld_wall', cost:{stone:8, wood:4},
                desc:'夜襲時魔物變慢 20%。', lvText:['減速 20%','減速 30%','減速 40%','減速 50%','減速 60%'],
                parts:[ { k:'stack', n:'石牆', need:'stone', hint:'石頭交錯疊放才不會倒', e:'🪨' },
                        { k:'post', n:'木樁', need:'wood', hint:'插進土裡固定牆面', e:'🪵' } ] },
    torch:    { n:'火把', e:'🕯', img:'bld_torch', cost:{wood:3, fiber:2},
                desc:'光圈變大,影魔怕光不敢靠近(夜襲影魔減半)。', lvText:['光圈 1 格','光圈 1.5 格','影魔 −50%','影魔、夜蝠 −50%','夜襲少 1 隻/波'],
                parts:[ { k:'stick', n:'火把桿', need:'wood', hint:'一根直的木頭', e:'🪵' },
                        { k:'head', n:'火頭', need:'fiber', hint:'纖維纏繞,容易點燃', e:'🌿' } ] },
    /* ★ P2-b 新增三棟:農田(種植)、畜欄(畜牧)、水道(水利;建造改走 Grid 拼圖引擎 act:'canal',需溪流已解鎖) */
    farm:     { n:'農田', e:'🌱', img:'bld_farm', cost:{wood:6, stone:4, fiber:4},
                desc:'開墾田地種野果、穀物;每天要澆水(有水道自動澆)。', lvText:['2 塊田','3 塊田','4 塊田','5 塊田','6 塊田、收成 +1'],
                parts:[ { k:'soil', n:'翻土', need:'stone', hint:'先把石頭搬開,土才鬆', e:'🪨' },
                        { k:'fence', n:'田埂', need:'wood', hint:'圍起來,水才留得住', e:'🪵' },
                        { k:'mulch', n:'覆蓋', need:'fiber', hint:'蓋一層乾草,土不會太快乾', e:'🌿' } ] },
    pen:      { n:'畜欄', e:'🐔', img:'bld_pen', cost:{wood:12, fiber:6},
                desc:'關養馴服的動物;每天餵食就會生產蛋、奶、毛。', lvText:['養 2 隻','養 3 隻','養 4 隻','養 5 隻','養 6 隻、產量 +1'],
                parts:[ { k:'post', n:'欄杆', need:'wood', hint:'要夠高,動物才跳不出去', e:'🪵' },
                        { k:'nest', n:'窩', need:'fiber', hint:'柔軟保暖,動物才肯生蛋', e:'🌿' } ] },
    /* ★ P3-b 製作台:做工具(見 D.TOOLS);側欄「🛠 製作」 */
    bench:    { n:'製作台', e:'🛠', img:'bld_bench', cost:{wood:10, stone:6, fiber:4},
                desc:'做鐵斧、鐵鎬、好釣竿、藤籃;工具讓活動產量更多。', lvText:['可製作基本工具','製作品質 +1 ★','製作材料 −20%','工具耐用(暫無效果)','工具效果 +1'],
                parts:[ { k:'top', n:'台面', need:'wood', hint:'平整的厚木板', e:'🪵' },
                        { k:'anvil', n:'砧座', need:'stone', hint:'又重又硬,敲打不會晃', e:'🪨' },
                        { k:'strap', n:'固定帶', need:'fiber', hint:'綁住零件不會滑', e:'🌿' } ] },
    /* ★ v1.11.0 甲:瞭望台 — 休息前預告今晚夜襲(Lv1 有無、Lv2 種類與波數、Lv3 夜襲 −5%、Lv4 −10%、Lv5 第一波少 1 隻) */
    tower:    { n:'瞭望台', e:'🗼', img:'bld_tower', cost:{wood:14, stone:8, fiber:4},
                desc:'睡前先看看今晚有沒有魔物要來、來的是誰,好先準備工具。', lvText:['預告今晚有無夜襲','預告魔物種類與波數','夜襲機率 −5%','夜襲機率 −10%','第一波少 1 隻'],
                parts:[ { k:'leg', n:'高腳架', need:'wood', hint:'要高,才看得遠(視線不被擋住)', e:'🪵' },
                        { k:'base', n:'基座', need:'stone', hint:'又重又穩,風吹不倒', e:'🪨' },
                        { k:'ladder', n:'繩梯', need:'fiber', hint:'要韌,爬上去才安全', e:'🌿' } ] },
    /* ★ v1.12.0 最終目標:帆船 — 蓋好即達成離島條件並播放結局(K 甲:之後仍可留在島上家園模式);不可升級、需火山已解鎖+科技點 30 */
    ship:     { n:'帆船', e:'⛵', img:'bld_ship', baseK:2, cost:{wood:80, reed:30, fiber:40, ore:6, crystal:2}, tech:30, needZone:'volcano', noUpgrade:true, final:true,
                desc:'最終目標!造出能出海的帆船,就具備離開荒島的條件(也可以留下來繼續生活)。',
                lvText:['可以出海了'],
                parts:[ { k:'hull', n:'船身', need:'wood', hint:'密度比水小、又要夠硬,才浮得起來又撐得住', e:'🪵' },
                        { k:'sail', n:'船帆', need:'reed', hint:'編得密、又輕,才能兜住風', e:'🌾' },
                        { k:'rope', n:'帆索', need:'fiber', hint:'要韌,拉緊了帆才轉得動', e:'🌿' },
                        { k:'keel', n:'龍骨配重', need:'ore', hint:'又重又硬,放在船底才不會翻', e:'🟫' } ] },
    canal:    { n:'水道', e:'💧', img:'bld_canal', cost:{stone:10, reed:6, wood:4}, act:'canal', needZone:'river',
                desc:'把溪水引到營地:農田自動澆水、淡水 +3/日。(建造 = 水道拼圖)', lvText:['自動澆水、淡水 +3/日','淡水 +5/日','淡水 +7/日','淡水 +9/日','淡水 +12/日、作物快 1 天'],
                parts:[] }
  };
  D.BUILD_ORDER = ['campfire','tent','storage','bucket','raft','wall','torch','tower','farm','pen','canal','bench','ship'];   /* ★ v1.11.0 +tower;★ v1.12.0 +ship(最終目標) */
  D.BLD_MAX_LV = 5;
  D.BLD_MAX_LV_P1 = 5;   /* 舊名相容(P2-b 起全建築可升到 Lv5) */
  /* 營地 Lv1~3 擴建(第十二章):格數 9→12→16;cost 由「🏕 擴建」鈕消耗(tech=科技點) */
  D.CAMP_LV = {
    1:{grid:3, cols:3, rows:3, n:9,  ap:5, fireHp:3},
    2:{grid:4, cols:4, rows:3, n:12, ap:5, fireHp:4, cost:{wood:30, stone:15, fiber:10}},
    3:{grid:4, cols:4, rows:4, n:16, ap:5, fireHp:5, cost:{wood:60, stone:40, fiber:20}, tech:10}
  };
  D.CAMP_MAX_LV = 3;

  /* ── ★ P2-b 裝飾(第十五/二十二章):舒適度=各裝飾 comfort 總和 + 帳篷加成;可在營地自由拖曳擺放 ── */
  D.DECOS = [
    { id:'pot',    n:'盆栽',     e:'🪴', img:'deco_pot', comfort:2, cost:{fiber:2, seed:1},           d:'植物會行光合作用,還能讓人心情好。' },
    { id:'fence',  n:'小柵欄',   e:'🚧', img:'deco_fence', comfort:2, cost:{wood:3},                    d:'把營地圍出邊界。' },
    { id:'lamp',   n:'路燈',     e:'🏮', img:'deco_lamp', comfort:3, cost:{wood:2, fiber:1, shell:1},  d:'夜裡的一點光,像家。' },
    { id:'rug',    n:'地毯',     e:'🧶', img:'deco_rug', comfort:3, cost:{fiber:6},                   d:'纖維編織,踩起來不硌腳。' },
    { id:'chime',  n:'貝殼風鈴', e:'🐚', img:'deco_chime', comfort:3, cost:{shell:5, fiber:1},          d:'風吹過就叮叮響——聲音是振動傳來的。' },
    { id:'flower', n:'花圃',     e:'🌸', img:'deco_flower', comfort:3, cost:{seed:3, water:1},           d:'花吸引蜜蜂蝴蝶來傳粉。' },
    { id:'table',  n:'桌椅',     e:'🪑', img:'deco_table', comfort:4, cost:{wood:8},                    d:'終於可以好好坐著吃飯。' },
    { id:'bed',    n:'床',       e:'🛏', img:'deco_bed', comfort:5, cost:{wood:6, fiber:6, leaf:3},   d:'睡得好,明天才有力氣。' },
    { id:'statue', n:'貝殼雕像', e:'🗿', img:'deco_statue', comfort:5, cost:{stone:12, shell:8},         d:'島上的紀念碑。' }
  ];
  D.COMFORT_TIERS = [ { at:10, t:'睡覺多回 10 體力' }, { at:20, t:'明日 AP +1' }, { at:35, t:'夜襲機率 −10%' }, { at:50, t:'睡覺體力全滿' } ];

  /* ── 活動定義(第四章＋第十六章):knowledge(知識操作)＋quality(品質小遊戲) ── */
  D.ACTS = {
    gather: { n:'採集', e:'🌿', skill:'gather', stat:'dex', ap:1, sec:30, bgm:'bgm-play',
              qualityName:'輕輕摘', qualityHint:'長按拉扯,在黃區放手!太用力會把採到的東西扯壞。'   /* ★ v1.349.0 原文「果實會壓爛」,採到葉子/花時對不上 */ },
    chop:   { n:'伐木',     e:'🪓', skill:'chop',   stat:'pow', ap:2, sec:30, bgm:'bgm-play',
              qualityName:'連續三斧', qualityHint:'斧頭來回擺,在綠色甜蜜點時點下!三次綠區越來越窄。' },
    fire:   { n:'生火',     e:'🔥', skill:'fire',   stat:'wit', ap:1, sec:40, bgm:'bgm-play',
              qualityName:'吹氣', qualityHint:'火苗變小就點「吹」,吹太多會熄、太少會滅,維持在綠區 5 秒!' },
    build:  { n:'建造',     e:'🔨', skill:'build',  stat:'dex', ap:2, sec:40, bgm:'bgm-play',
              qualityName:'敲釘子', qualityHint:'釘子會依序閃,照順序快點敲完!' },
    /* ★ P2-a */
    fish:   { n:'捕魚',     e:'🎣', skill:'fish',   stat:'dex', ap:1,   /* ★ v1.323.0 老師「捕魚練腳程不合理」mov→dex(抓浮標時機靠手巧) */ sec:30, bgm:'bgm-play',
              qualityName:'拉竿', qualityHint:'魚上鉤了!按住往左右拖,把張力指針維持在中間 3 秒。' },
    trash:  { n:'打撈海廢', e:'♻', skill:'trash',  stat:'dex', ap:1, sec:35, bgm:'bgm-play',
              qualityName:'快分', qualityHint:'最後幾樣會漂得更快,全部分對就是 ★★★!' },
    quarry: { n:'採石',     e:'⛏', skill:'quarry', stat:'pow', ap:2, sec:30, bgm:'bgm-play',
              qualityName:'三鎬', qualityHint:'鎬子擺到綠色甜蜜點時敲下!三次綠區越來越窄。' }
  };
  D.SKILLS.fish   = { n:'捕魚', e:'🎣', stat:'dex', lv3:'浮標下沉窗口變長', lv5:'魚影提示', lv7:'折射位置畫虛線' };
  D.SKILLS.trash  = { n:'打撈', e:'♻', stat:'dex', lv3:'生物自動閃綠',     lv5:'漂流變慢',   lv7:'海廢產量 +1' };
  D.SKILLS.quarry = { n:'採石', e:'⛏', stat:'pow', lv3:'岩石種類自動顯示', lv5:'甜蜜點更寬', lv7:'採石必多 1 石' };
  D.SKILLS.defense= { n:'防衛', e:'⚔', stat:'wit', lv3:'魔物弱點提示',     lv5:'瞭望提前 1 秒', lv7:'營火多 1 血' };

  /* ══════════════ ★ P2-b(v1.2.0):烹飪／種植／畜牧／水利 ══════════════ */
  D.ACTS.cook  = { n:'烹飪',   e:'🍳', skill:'cook',  stat:'wit', ap:1, sec:35, bgm:'bgm-play',
                   qualityName:'翻面', qualityHint:'鍋子熱了!在綠色甜蜜點時翻面 3 次,太用力油會噴出來。' };
  D.ACTS.plant = { n:'播種',   e:'🌱', skill:'farm',  stat:'dex', ap:1, sec:30, bgm:'bgm-play',
                   qualityName:'埋種子', qualityHint:'長按把種子壓進土裡,在黃區放手:太淺會被鳥吃掉,太深發不了芽。' };
  D.ACTS.tame  = { n:'馴養',   e:'🐾', skill:'ranch', stat:'wit', ap:2,   /* ★ v1.323.0 老師「馴養練腳程不合理」mov→wit(分類動物習性靠巧思) */ sec:30, bgm:'bgm-play',
                   qualityName:'慢慢靠近', qualityHint:'長按慢慢靠近,在黃區放手伸手摸牠;太快會把牠嚇跑!' };
  D.ACTS.canal = { n:'鋪水道', e:'💧', skill:'water', stat:'wit', ap:2, sec:75, bgm:'bgm-play',
                   qualityName:'放水', qualityHint:'水道接通後放水!剩越多時間,水流越順,品質越高。' };
  D.SKILLS.cook  = { n:'烹飪', e:'🍳', stat:'wit', lv3:'火力提示',       lv5:'翻面甜蜜點更寬', lv7:'料理效果 +20%' };
  D.SKILLS.farm  = { n:'種植', e:'🌱', stat:'dex', lv3:'生長需求提示',   lv5:'收成 +1',        lv7:'作物快 1 天成熟' };
  D.SKILLS.ranch = { n:'畜牧', e:'🐾', stat:'wit', lv3:'分類提示',       lv5:'靠近黃區更寬',   lv7:'畜欄產量 +1' };
  D.SKILLS.water = { n:'水利', e:'💧', stat:'wit', lv3:'水道拼圖多 15 秒', lv5:'起點終點連線提示', lv7:'水道淡水 +2/日' };

  /* 烹飪:食譜(need=食材;heat=正確火力:low 小火慢煮/mid 中火/high 大火快烤;dish=產出料理) */
  D.HEAT_SLOTS = [ {k:'low', n:'小火慢煮', e:'🕯', d:'湯、醬:小火慢慢煮,不燒焦'}, {k:'mid', n:'中火', e:'🔥', d:'煎、烤:均勻受熱'}, {k:'high', n:'大火快炒', e:'🌋', d:'快炒:高溫短時間'} ];
  D.RECIPES = [
    { id:'d_fish',    n:'烤魚',     e:'🐟', need:{fish:1},                    heat:'mid',  why:'中火烤,魚肉才會由外到內慢慢熟——熱是從表面「傳導」進去的。' },
    { id:'d_jam',     n:'野果醬',   e:'🍯', need:{berry:3},                   heat:'low',  why:'小火慢煮讓水分慢慢蒸發,果醬變濃稠又不燒焦。' },
    { id:'d_soup',    n:'野菇湯',   e:'🍲', need:{mushroom:2, water:1},       heat:'low',  why:'湯要小火慢煮,水的沸點是 100°C,大火只會把水燒乾。' },
    { id:'d_stew',    n:'鮮魚菇湯', e:'🥘', need:{fish:1, mushroom:1, water:1}, heat:'low', why:'燉煮用小火,肉和菇的味道才會慢慢跑進湯裡(溶解)。' },
    { id:'d_egg',     n:'煎蛋',     e:'🍳', need:{egg:1},                     heat:'mid',  why:'蛋白遇熱會凝固(變性),中火最剛好。' },
    { id:'d_bread',   n:'小米餅',   e:'🥞', need:{grain:2, water:1},          heat:'mid',  why:'穀物磨碎加水揉成餅,中火烤到金黃——澱粉受熱會變香。' },
    { id:'d_pudding', n:'羊奶布丁', e:'🍮', need:{milk:1, egg:1},             heat:'low',  why:'奶和蛋要用小火慢慢加熱,溫度太高會結塊。' }
  ];

  /* 種植:作物(seed 種下 → days 天成熟;每天要澆水或有水道;harvest=基礎收成)
     ★ v1.332.0 修正:舊版名稱與收成量共用同一個鍵 n(n:'野果' 後面又寫 n:3),物件字面值後者蓋前者,
       所有顯示作物名稱的地方(種下提示/收成吐司/農田詳情/圖鑑取得方式)都顯示成「3」。收成量改名 harvest,消費點 index 收成與播種選單同步。 */
  D.CROPS = {
    berry: { n:'野果', e:'🍓', gives:'berry', days:3, harvest:3, stages:['🌱','🌿','🌳'] },
    grain: { n:'小米', e:'🌾', gives:'grain', days:4, harvest:3, stages:['🌱','🌿','🌾'] }
  };
  D.PLANT_BINS = [ {k:'need', n:'植物需要', e:'✅'}, {k:'no', n:'不需要', e:'❌'} ];
  D.PLANT_NEEDS = [
    { n:'陽光', e:'☀', how:'need', why:'葉子用陽光行光合作用製造養分' },
    { n:'水',   e:'💧', how:'need', why:'根吸水,運到全身' },
    { n:'空氣', e:'💨', how:'need', why:'光合作用要吸二氧化碳' },
    { n:'土壤', e:'🟫', how:'need', why:'土裡有礦物質養分,也讓根抓穩' },
    { n:'適當溫度', e:'🌡', how:'need', why:'太冷太熱種子都不發芽' },
    { n:'糖果', e:'🍬', how:'no',   why:'植物自己會做糖(光合作用),不用餵' },
    { n:'音樂', e:'🎵', how:'no',   why:'好聽,但植物沒有耳朵' },
    { n:'衣服', e:'👕', how:'no',   why:'植物不怕冷到要穿衣服,靠的是適合的溫度' },
    { n:'肉',   e:'🍖', how:'no',   why:'植物是生產者,不吃東西' }
  ];

  /* 畜牧:動物(cls 分類標籤;food=每日餵食物品;make=每日產物;n=數量) */
  D.ANIMALS = {   /* ★ v1.8.0 修 bug:產量欄 n 與名字欄 n 撞名(名字被蓋成數字),產量改為 out */
    chicken: { n:'環頸雉', e:'🐔', cls:['bird','egg'],      food:'seed',  make:'egg',   out:1, d:'鳥類:有羽毛、卵生,兩隻腳。' },
    goat:    { n:'長鬃山羊', e:'🐐', cls:['mammal','milk'], food:'fiber', make:'milk',  out:1, d:'哺乳類:有毛、胎生、喝奶長大。' },
    rabbit:  { n:'台灣野兔', e:'🐇', cls:['mammal'],        food:'berry', make:'fiber', out:2, d:'哺乳類:兔毛可以搓成纖維。' }
  };
  D.ANIMAL_CARDS = [
    { k:'chicken', n:'環頸雉', e:'🐔', cls:['bird','egg','feather','two'] },
    { k:'goat',    n:'長鬃山羊', e:'🐐', cls:['mammal','fur','four'] },
    { k:'rabbit',  n:'台灣野兔', e:'🐇', cls:['mammal','fur','four'] },
    { k:'gull',    n:'海鷗', e:'🕊', cls:['bird','egg','feather','two'] },
    { k:'frog',    n:'青蛙', e:'🐸', cls:['amph','egg','four'] },
    { k:'fish',    n:'魚',   e:'🐟', cls:['fish','egg','scale'] },
    { k:'snake',   n:'蛇',   e:'🐍', cls:['reptile','egg','scale'] },
    { k:'turtle',  n:'海龜', e:'🐢', cls:['reptile','egg','scale','four'] },
    { k:'butterfly', n:'蝴蝶', e:'🦋', cls:['insect','egg','six'] }
  ];
  D.TAME_TASKS = [
    { q:'哪些是「鳥類」?', tag:'bird',   why:'鳥類有羽毛、有喙、卵生,大多會飛。' },
    { q:'哪些是「哺乳類」?', tag:'mammal', why:'哺乳類有毛、胎生、用奶餵小寶寶。' },
    { q:'哪些動物是「卵生」(生蛋)?', tag:'egg', why:'鳥、魚、青蛙、爬蟲、昆蟲都生蛋;哺乳類直接生小寶寶。' },
    { q:'哪些動物身上有「鱗片」?', tag:'scale', why:'魚和爬蟲類身體外面有鱗片保護。' },
    { q:'哪些動物有「四隻腳」?', tag:'four', why:'哺乳類、爬蟲類、兩生類大多四隻腳;鳥兩隻,昆蟲六隻。' }
  ];

  /* 水利:水道拼圖(Grid 引擎首用):5×5,起點左上(溪流,高處)終點右下(農田,低處);管件 s=直管 c=彎管 */
  D.CANAL = { size:5, sec:75 };

  /* ══════════════ ★ P3-b(v1.4.0):製作台工具 ══════════════ */
  /* 工具(第十四章):cost=材料;parts=藍圖部位(Drag 引擎同建造);eff={act:+n} 產量加成;需製作台 */
  D.TOOLS = [
    { id:'basket',   n:'藤籃',   e:'🧺', cost:{fiber:8, reed:4},          eff:{gather:1}, d:'採集一次多裝一些。', parts:[ {k:'body', n:'籃身', need:'reed', hint:'蘆葦編織又輕又韌', e:'🎋'}, {k:'handle', n:'提把', need:'fiber', hint:'纖維搓成繩,才提得動', e:'🌿'} ] },
    { id:'ironaxe',  n:'鐵斧',   e:'🪓', cost:{ore:3, wood:3, fiber:2},   eff:{chop:2},   d:'鐵比石頭硬,伐木一次多 2 木。', parts:[ {k:'head', n:'斧頭', need:'ore', hint:'鐵硬又耐磨,能砍進木頭', e:'🟫'}, {k:'shaft', n:'斧柄', need:'wood', hint:'木頭有彈性、不導熱,握著舒服', e:'🪵'}, {k:'bind', n:'綁繩', need:'fiber', hint:'把斧頭綁牢在柄上', e:'🌿'} ] },
    { id:'ironpick', n:'鐵鎬',   e:'⛏', cost:{ore:3, wood:3, fiber:2},   eff:{quarry:2}, d:'尖尖的鐵頭敲碎岩石,採石多 2。', parts:[ {k:'head', n:'鎬頭', need:'ore', hint:'尖端受力面積小,壓力大,才敲得碎石頭', e:'🟫'}, {k:'shaft', n:'鎬柄', need:'wood', hint:'長柄=長槓桿,更省力', e:'🪵'}, {k:'bind', n:'綁繩', need:'fiber', hint:'綁緊不飛出去', e:'🌿'} ] },
    { id:'rod',      n:'好釣竿', e:'🎣', cost:{wood:4, fiber:6, shell:2}, eff:{fish:1},   d:'有彈性的竿子和結實的線,捕魚多 1 條。', parts:[ {k:'pole', n:'竿身', need:'wood', hint:'要有彈性,魚拉才不會斷', e:'🪵'}, {k:'line', n:'釣線', need:'fiber', hint:'細又韌', e:'🌿'}, {k:'hook', n:'魚鉤', need:'shell', hint:'貝殼磨尖當鉤', e:'🐚'} ] }
  ];
  D.tool = function(id){ var i; for(i=0;i<D.TOOLS.length;i++){ if(D.TOOLS[i].id===id) return D.TOOLS[i]; } return null; };
  D.ACTS.craft = { n:'製作工具', e:'🛠', skill:'craft', stat:'dex', ap:2, sec:40, bgm:'bgm-play',
                   qualityName:'敲打組裝', qualityHint:'零件依序閃,照順序敲!敲對越多工具越牢。' };
  D.SKILLS.craft = { n:'製作', e:'🛠', stat:'dex', lv3:'藍圖部位有提示', lv5:'組裝節奏放慢', lv7:'製作材料 −20%' };
  D.QUIZ = D.QUIZ || {};
  D.QUIZ.craft = [
    { q:'鐵斧比石斧好用,主要因為鐵?', o:['更硬更耐磨','其實鐵斧拿起來比石斧還輕','鐵斧本身會微微發出亮光','鐵斧做好之後完全不需要磨'], a:0, why:'鐵的硬度和韌性都比石頭好,刀口不容易崩掉。' },
    { q:'工具的握柄多用木頭,是因為木頭?', o:['不導熱、有彈性、輕','是所有材料裡摸起來最堅硬的','木頭碰到電流會直接把電導走','木頭一旦發熱就會馬上燙傷人'], a:0, why:'木頭是熱的不良導體、有彈性,握起來不燙也不震手。' },
    { q:'鎬子的頭要做得尖,是為了?', o:['受力面積小,壓力大','做得尖尖的,看起來比較威風好看','做得尖尖的,可以讓鎬頭變得比較輕','做得尖尖的,能讓木柄可以做得更長'], a:0, why:'同樣的力,面積越小壓力越大,越容易敲碎石頭。' },
    { q:'柄越長的鎚子越省力,是利用?', o:['槓桿原理','是利用了水裡的浮力','是利用了磁鐵的磁力','是利用了表面的摩擦力'], a:0, why:'長柄=施力臂長,同樣的力產生更大的力矩。' },
    { q:'鐵放久了會生鏽,是因為鐵和什麼作用?', o:['空氣中的氧和水','鐵放在木頭旁邊,兩者發生反應','鐵放在石頭旁邊,兩者發生反應','鐵長時間曬到太陽光,產生反應'], a:0, why:'鐵+氧+水 → 氧化鐵(鏽),乾燥或上油可以防鏽。' },
    { q:'釣線要用什麼材料?', o:['細但韌、不易斷','要挑又粗又硬的那種材質','要挑很脆、容易斷裂的材質','材質會吸水,拉起來變重的那種'], a:0, why:'韌性好的細線魚看不見又不會被拉斷。' },
    { q:'把鐵礦變成鐵,需要?', o:['高溫加熱(冶煉)','把鐵礦拿去泡在水裡就可以了','把鐵礦放在太陽底下曬乾就好','用力拿石頭把鐵礦敲碎就完成'], a:0, why:'高溫下用木炭把鐵礦裡的氧奪走,留下鐵。' },
    { q:'磨刀石讓斧頭變利,是靠?', o:['摩擦磨掉多餘的金屬','把斧頭放在火上加熱後變得鋒利','磨刀石本身帶有磁力吸住鐵屑','把斧頭泡在水裡讓刀刃變銳利'], a:0, why:'硬的磨石磨掉刀口的金屬,形成更薄的刃。' },
    { q:'藤籃用蘆葦編織,而不是用石頭做,因為?', o:['輕又有韌性','石頭太便宜','蘆葦會發光','石頭會壞'], a:0, why:'材料要依用途選:裝東西要輕、能彎。' },
    { q:'貝殼可以磨成魚鉤,是因為貝殼?', o:['硬而且能磨尖','貝殼摸起來其實相當柔軟','貝殼放進水裡會自己浮起來','貝殼放久了會慢慢溶解掉'], a:0, why:'貝殼主要成分是碳酸鈣,夠硬也能磨。' }
  ];

  /* ══════════════ ★ P3-a(v1.3.0):科技研究、各區解謎點 ══════════════ */
  /* 科技(第十三章):tech=科技點(夜襲守住 +5、解謎點也給),cost=材料;研究活動=2 題+零件接線拼圖(沿用水道 Grid 引擎);unlocks=解鎖區域 */
  D.TECHS = [
    { id:'torch',   n:'火把',   e:'🔦', tech:5,  cost:{wood:5, fiber:5, stone:2},        unlocks:'cave',   src:'🔥', dst:'🔦', d:'把火固定在棒子上,走到哪亮到哪——燃燒需要可燃物、助燃物、溫度。', pz:'把燃料、空氣、火種接起來' },
    { id:'pulley',  n:'滑輪',   e:'⚙',  tech:10, cost:{wood:10, fiber:8, stone:4},       unlocks:'cliff',  src:'💪', dst:'📦', d:'定滑輪改變施力方向,動滑輪省一半力;有了它就能爬上懸崖搬東西。', pz:'把繩子繞過滑輪接到重物' },
    { id:'wheel',   n:'水車',   e:'🎡', tech:15, cost:{wood:15, reed:8, stone:6},        unlocks:'valley', needBld:'canal', src:'🏞', dst:'🎡', d:'流水推動葉片,水車就轉——把水的能量變成轉動的能量。', pz:'把水流引到水車葉片' },
    { id:'circuit', n:'電路',   e:'💡', tech:20, cost:{ore:6, trash:6, crystal:2},       unlocks:'ruins',  src:'🔋', dst:'💡', d:'電池→導線→燈泡→回到電池,形成通路燈才會亮;鐵礦煉的鐵、海廢的金屬都能導電。', pz:'把電池、導線、燈泡接成通路' }
  ];
  D.tech = function(id){ var i; for(i=0;i<D.TECHS.length;i++){ if(D.TECHS[i].id===id) return D.TECHS[i]; } return null; };
  D.ACTS.research = { n:'科技研究', e:'🔬', skill:'research', stat:'wit', ap:2, sec:75, bgm:'bgm-play',
                      qualityName:'零件接線', qualityHint:'點零件轉方向,把起點接到終點!剩越多時間品質越高。' };
  D.SKILLS.research = { n:'研究', e:'🔬', stat:'wit', lv3:'接線拼圖多 15 秒', lv5:'研究材料 −20%', lv7:'研究成功科技點退還一半' };
  D.QUIZ = D.QUIZ || {};
  D.QUIZ.research = [
    { q:'用棍子撬起大石頭,棍子是哪一種簡單機械?', o:['槓桿','滑輪','斜面','輪軸'], a:0, why:'槓桿:支點、施力點、抗力點,支點靠近重物最省力。' },
    { q:'定滑輪最主要的作用是?', o:['改變施力的方向','能讓拉東西的力氣直接省一半','能讓被吊起的東西整個變輕','能讓拉動用的繩子變得更長'], a:0, why:'定滑輪不省力,但可以往下拉把東西往上提。' },
    { q:'動滑輪可以?', o:['省力','省時間','改變方向但不省力','讓重物消失'], a:0, why:'動滑輪跟著重物一起動,施力大約只要重量的一半。' },
    { q:'把重物推上斜坡比直接抬起來輕鬆,是因為?', o:['斜面省力','斜面讓東西變輕','斜面有魔法','斜面比較短'], a:0, why:'斜面越長越緩越省力,但要推的距離變長。' },
    { q:'燈泡要亮,電路必須?', o:['形成通路(接成一圈)','把電路的其中一段刻意切斷','只用一條電線接住燈泡就好','把整個電路泡進水裡才會亮'], a:0, why:'電流從電池正極經過燈泡回到負極,形成通路才會亮。' },
    { q:'下列哪一種材料可以導電?', o:['鐵釘','木筷','塑膠尺','橡皮擦'], a:0, why:'金屬是導體;木頭、塑膠、橡膠是絕緣體。' },
    { q:'水車轉動,是把什麼能量變成轉動?', o:['流水的動能','是水流嘩啦啦的聲音能量','是插在水車旁的電線供電','是太陽照射水面的光能量'], a:0, why:'流動的水推葉片,水的動能變成水車的動能。' },
    { q:'火把要一直燒,需要不斷補充?', o:['可燃物和空氣','需要不斷潑上大量的水才行','需要不斷疊上一顆顆的石頭','需要靠旁邊有人不斷發出聲音'], a:0, why:'燃燒三要素:可燃物、助燃物(氧氣)、達到燃點的溫度。' },
    { q:'開關的功能是?', o:['接通或切斷電路','開關的作用是讓電流變得更多','開關本身是用來儲存電力的','開關打開之後燈才會變得更亮'], a:0, why:'開關閉合電路接通、打開電路斷開。' },
    { q:'螺絲釘是哪一種簡單機械的變形?', o:['斜面','滑輪','槓桿','輪軸'], a:0, why:'螺紋是繞在圓柱上的斜面,轉一圈只前進一點,所以省力。' }
  ];
  /* 各區解謎點(POI puzzle):3 題全對才解開,獎勵貝幣+科技點;每區只能解一次(ISL.puzzles[zone]) */
  D.PUZZLES = {
    forest: { n:'年輪樹樁', e:'🪵', intro:'樹樁上一圈圈的紋路,好像在說這座森林的故事……', reward:{shell:5, tech:3}, qs:[
      { q:'樹樁上的年輪一圈代表?', o:['一年','一個月','一天','一片葉子'], a:0, why:'樹每年長一圈(春天長得快顏色淺、秋冬慢顏色深)。' },
      { q:'年輪特別窄的那幾年,代表?', o:['那幾年乾旱或寒冷,長得慢','那幾年的雨水下得特別特別多','那幾年樹整個進入休眠睡著了','那幾年這棵樹曾經被人砍過一次'], a:0, why:'環境不好,樹長得慢,年輪就窄。' },
      { q:'樹幹裡負責運水的部分在?', o:['靠近樹皮的外圈','是長在樹木最正中央的部分','是深深埋在土裡的樹根部分','是長在最外面、行光合作用的葉子'], a:0, why:'外圈的木質部把水往上送;正中央是老的心材。' } ] },
    river:  { n:'水車座', e:'⚙', intro:'岸邊有一個古老的木座,好像曾經裝過會轉的東西……', reward:{shell:5, tech:4}, qs:[
      { q:'水車要放在哪裡最會轉?', o:['水流最快的地方','放在水面完全平靜的水潭裡','直接把水車架設在岸上','放在整條溪流的最深處水底'], a:0, why:'流速快,推葉片的力量大。' },
      { q:'溪水從上游到下游,速度通常?', o:['上游快、下游慢','從上游到下游,速度其實完全一樣','反而是下游的水流速度比較快','溪水從上游到下游根本不會流動'], a:0, why:'上游坡度大水流急,下游平緩。' },
      { q:'溪流轉彎處,哪一邊被沖蝕得比較厲害?', o:['外側','內側','兩邊一樣','都不會'], a:0, why:'外側水流快,侵蝕;內側慢,堆積。' } ] },
    rock:   { n:'潮池', e:'🦀', intro:'退潮後岩石間留下一窪窪小水池,裡面躲著好多生物……', reward:{shell:8, tech:2}, qs:[
      { q:'潮汐(海水漲退)主要是誰引起的?', o:['月球的引力','是海邊吹起的風造成的現象','是海裡的魚群集體游動造成的','是海水溫度變化造成的現象'], a:0, why:'月球(和太陽)的引力拉動海水,一天約兩次漲退。' },
      { q:'潮池裡的寄居蟹殼是?', o:['撿來的空螺殼','其實是寄居蟹自己長出來的','是撿來的一顆普通石頭','是海邊常見的塑膠垃圾'], a:0, why:'寄居蟹腹部柔軟,借用死掉螺類的殼保護自己。' },
      { q:'海星、海膽屬於?', o:['棘皮動物','牠們其實是屬於魚類','牠們其實是屬於哺乳類','牠們其實是屬於植物'], a:0, why:'棘皮動物身體表面有棘刺,五輻射對稱。' } ] },
    grass:  { n:'風向草', e:'🍃', intro:'這叢草全部往同一邊倒,好像在告訴我什麼……', reward:{shell:5, tech:3}, qs:[
      { q:'草全部往東邊倒,表示風從哪裡吹來?', o:['西邊','東邊','上面','沒有風'], a:0, why:'風向是指風「來」的方向,西風吹向東。' },
      { q:'風是怎麼形成的?', o:['空氣由高壓流向低壓','是被搖動的樹木自己搖出來的','是海浪拍打岸邊產生出來的','是太陽自轉帶動空氣旋轉出來的'], a:0, why:'太陽把地面曬得不均勻,空氣冷熱不同、壓力不同就流動。' },
      { q:'蒲公英的種子靠什麼傳播?', o:['風','水','動物','自己爆開'], a:0, why:'種子有絨毛像降落傘,隨風飄走。' } ] },
    lake:   { n:'湖心石碑', e:'🪨', intro:'湖邊有塊刻著字的石碑,寫著:「看得見的魚,不在你看見的地方。」', reward:{shell:6, tech:4}, qs:[
      { q:'從岸上看水裡的魚,魚的真正位置比看到的?', o:['更深','更淺','一樣','在水面上'], a:0, why:'光從水進入空氣會折射,看起來的位置比實際淺。' },
      { q:'湖水為什麼看起來是藍色的?', o:['水吸收紅光、散射藍光,又映著天空','湖底其實沉著很多天然的藍色顏料粉末','湖裡的魚身上本來就長著藍色的鱗片','湖底鋪滿的石頭原本天生就是藍色的'], a:0, why:'水對紅光吸收較多,加上天空的反射。' },
      { q:'湖泊和溪流最大的不同是?', o:['湖水幾乎不流動','湖水其實是鹹的,和海水一樣','湖泊裡面其實完全沒有生物','湖水在晚上其實會微微發光'], a:0, why:'湖泊是靜水,水中的氧氣和溫度分層都不一樣。' } ] },
    cave:   { n:'迴聲池', e:'🔊', intro:'對著洞裡喊一聲,聲音竟然回來了好幾次……', reward:{shell:8, tech:5}, qs:[
      { q:'迴聲是因為聲音?', o:['被岩壁反射回來','是聲音跑得不夠快造成的現象','是聲音變成光線之後產生的','是聲音被水整個吸收掉造成的'], a:0, why:'聲波碰到硬的表面會反射,距離夠遠就聽得出來。' },
      { q:'聲音需要靠什麼傳播?', o:['空氣、水或固體(介質)','完全不需要靠任何東西幫忙傳播','只能靠光線,才有辦法傳播出去','只能在完全沒有空氣的真空裡傳播'], a:0, why:'聲音是振動,要有介質才能傳;真空中聽不到聲音。' },
      { q:'洞窟頂上像冰柱一樣往下長的石頭叫?', o:['鐘乳石','石筍','火山岩','水晶'], a:0, why:'含碳酸鈣的水滴慢慢沉積,往下長是鐘乳石、往上長是石筍。' } ] },
    /* ★ P3-b */
    cliff:  { n:'風之柱', e:'🗼', intro:'懸崖頂上立著一根石柱,風從縫裡呼呼地穿過……', reward:{shell:8, tech:5}, qs:[
      { q:'越高的地方空氣越?', o:['稀薄、氣壓越低','越往高處,空氣反而越濃密、氣壓越高','越往高處,空氣的狀態其實完全一樣','越往高處,氣溫反而會變得越熱'], a:0, why:'越高空氣越少,氣壓越低,所以爬高山會喘。' },
      { q:'用滑輪把東西吊上懸崖,繩子要繞過滑輪的哪裡?', o:['輪子的凹槽','要繞過滑輪正中央的輪軸','隨便繞在輪子旁邊哪裡都行','其實完全不需要繞過去'], a:0, why:'繩子在凹槽裡才不會滑出來。' },
      { q:'懸崖上的鳥為什麼把巢築在高處?', o:['避開天敵','比較暖','風景好','蛋會滾下去'], a:0, why:'高處掠食者不容易到達,蛋和雛鳥比較安全。' } ] },
    valley: { n:'磨坊遺址', e:'🎡', intro:'溪邊有座倒塌的磨坊,大石磨還在,只是水車不見了……', reward:{shell:8, tech:6}, qs:[
      { q:'磨坊用水車帶動石磨,是把水的能量變成?', o:['轉動(動能)','變成一閃一閃的光','變成轟隆隆的聲音','變成可以用的電力'], a:0, why:'水推葉片 → 軸轉動 → 石磨轉,能量轉換但總量不變。' },
      { q:'穀物要磨成粉才能做餅,磨的原理是?', o:['兩塊石頭摩擦把種子壓碎','把穀物拿去加熱,讓它整個融化','把穀物泡進水裡,讓它自己變軟','放著不管,穀物自己就會裂開來'], a:0, why:'摩擦與壓力把硬的種子碾碎,和牙齒嚼東西一樣。' },
      { q:'山谷裡溪水彎來彎去(曲流),是因為?', o:['流水侵蝕和堆積','是山谷裡吹起的風造成的','是路過的動物踩踏造成的','是太陽照射水面造成的'], a:0, why:'外側侵蝕、內側堆積,河道越彎越明顯。' } ] },
    ruins:  { n:'遺跡機關', e:'🗿', intro:'石室中央有一塊刻著閃電符號的石板,旁邊插著銅棒與水晶……好像是古人的電路!', reward:{shell:12, tech:8}, qs:[
      { q:'把銅棒接上,燈才亮,銅是?', o:['導體','絕緣體','磁鐵','燃料'], a:0, why:'金屬是導體;水晶(石英)不導電是絕緣體。' },
      { q:'電路裡電流的方向,一般規定從電池的?', o:['正極流向負極','負極流向正極','兩邊同時','沒有方向'], a:0, why:'習慣上電流由正極經外電路流回負極。' },
      { q:'兩顆燈泡串聯,拔掉一顆,另一顆會?', o:['熄滅','更亮','不變','閃爍'], a:0, why:'串聯只有一條路,斷了整個電路就斷。並聯才各走各的。' } ] },
    volcano:{ n:'火山口觀測台', e:'🌋', intro:'站在火山口邊,腳下的岩石還是溫的。這座島,原來是火山噴出來的……', reward:{shell:15, tech:10}, qs:[
      { q:'岩漿冷卻凝固後變成?', o:['火成岩','沉積岩','變質岩','沙子'], a:0, why:'岩漿或熔岩冷卻結晶形成火成岩,例如玄武岩。' },
      { q:'火山島是怎麼形成的?', o:['海底火山噴發堆高露出海面','退潮之後海水完全退開,露出島嶼','大風把沙子越吹越高,堆成了島','海裡的動物一點一點蓋出了島嶼'], a:0, why:'岩漿一次次噴出堆積,最後高出海面就成島。' },
      { q:'火山附近的土壤特別肥沃,是因為?', o:['火山灰含礦物質','是因為那裡的氣溫比較高','是因為那裡的水分特別多','是因為那裡沒有任何石頭'], a:0, why:'火山灰風化後釋放礦物質,植物長得好。' } ] }
  };

  /* ── 題庫(三~六年級隨機):烹飪(熱)、種植(植物)、馴養(動物)、水利(水) ── */
  D.QUIZ = D.QUIZ || {};
  D.QUIZ.cook = [
    { q:'鍋子放在火上,鍋底先熱,慢慢整個鍋子都熱了,這是?', o:['傳導','對流','輻射','蒸發'], a:0, why:'熱在固體裡一個粒子傳一個粒子,叫傳導。' },
    { q:'煮湯時,底下熱水往上、上面冷水往下,整鍋變熱,這是?', o:['對流','傳導','反射','凝固'], a:0, why:'液體和氣體靠上下流動傳熱,叫對流。' },
    { q:'站在營火旁邊不碰到火也覺得暖,是因為?', o:['輻射','傳導','對流','溶解'], a:0, why:'熱可以像光一樣直接射過來,叫輻射。' },
    { q:'一大氣壓下,水燒開的溫度大約是?', o:['100°C','50°C','200°C','0°C'], a:0, why:'水的沸點約 100°C,再加熱只會變成水蒸氣,不會更燙。' },
    { q:'哪一種材料最適合當鍋柄?', o:['木頭','選導熱又燙手的鐵來當鍋柄','選導熱又燙手的銅來當鍋柄','選導熱又燙手的鋁來當鍋柄'], a:0, why:'木頭是熱的不良導體,握著不燙手。' },
    { q:'煎蛋時透明的蛋白變白、變硬,是因為?', o:['蛋白質受熱變性凝固','是因為蛋白裡面的水分蒸發掉了','是因為加熱讓蛋白整個融化開來','是因為煎的時候有空氣跑進蛋裡'], a:0, why:'蛋白質受熱會改變結構,從液態變固態。' },
    { q:'把野果加熱煮成果醬,果醬越煮越稠是因為?', o:['水分蒸發變少','是因為裡面的糖分全部跑掉了','是因為果實在鍋裡越煮越大顆','是因為鍋子裡的溫度變得比較低'], a:0, why:'水變成水蒸氣跑掉,剩下的就變濃稠。' },
    { q:'食物要煮熟才吃,最主要是為了?', o:['殺死細菌和寄生蟲','煮熟之後可以讓食物的體積變大','煮熟之後可以增加食物的含水量','煮熟之後能讓食物的顏色變漂亮'], a:0, why:'高溫能殺死大部分的細菌與寄生蟲,才不會生病。' },
    { q:'鹽放進熱湯裡不見了,鹽去哪了?', o:['溶解在水裡','蒸發了','燒掉了','沉到鍋底變石頭'], a:0, why:'鹽溶解在水中,湯嚐起來是鹹的。' },
    { q:'哪一種火最適合煮湯?', o:['小火慢煮','大火猛燒','不用火','火越大越好'], a:0, why:'小火讓水保持微滾,味道慢慢釋出、不燒焦。' }
  ];
  D.QUIZ.plant = [
    { q:'植物製造養分的地方主要在?', o:['葉子','根','花','種子'], a:0, why:'葉子裡的葉綠素利用陽光、水和二氧化碳製造養分。' },
    { q:'種子發芽需要的三個條件是?', o:['水、空氣、適當溫度','需要陽光、糖分,還有肥料','需要輕柔的音樂、水和土壤','需要風、雨水,還有打雷'], a:0, why:'種子發芽不一定要陽光,但要水、空氣和適當溫度。' },
    { q:'植物的根主要負責?', o:['吸收水分和養分、固定植株','行光合作用,幫植物製造養分','負責開出花朵,然後再結出果實','讓植物能夠呼吸空氣中的氧氣'], a:0, why:'根像吸管一樣吸水,也像錨一樣抓住土壤。' },
    { q:'田裡的水從土壤到葉子,是靠哪個部位運送?', o:['莖','花','果實','種子'], a:0, why:'莖裡有維管束,像水管一樣把水往上送。' },
    { q:'種太密的作物長得不好,是因為?', o:['互相搶陽光、水和養分','是因為那塊田裡的土壤突然變多','是因為播下去的種子顆粒太大顆','純粹是因為澆的水澆得太多了'], a:0, why:'植物之間會競爭資源,太擠大家都長不好。' },
    { q:'早上澆水比中午澆水好,是因為?', o:['中午太熱水很快蒸發','是因為早上澆的水味道比較甜','是因為中午時間植物在睡午覺','是因為早上的土壤質地比較硬'], a:0, why:'中午太陽大,水還沒被吸收就蒸發了。' },
    { q:'一年生植物從種子到結種子,順序是?', o:['發芽→長葉→開花→結果','開花→發芽→結果→長葉','結果→發芽→開花→長葉','長葉→結果→發芽→開花'], a:0, why:'植物的生命週期:發芽、長葉、開花、結果、種子。' },
    { q:'花對植物來說最重要的功能是?', o:['傳粉、繁殖下一代','負責行光合作用,製造養分','負責從土壤裡吸收水分','負責把水分儲存在花瓣裡面'], a:0, why:'花是植物的繁殖器官,傳粉後才會結果、產生種子。' },
    { q:'穀物(像稻米、小麥)我們吃的是植物的哪個部位?', o:['種子','我們吃的其實是植物的根部','我們吃的其實是植物的葉子','我們吃的其實是植物的莖部'], a:0, why:'稻米、小麥、玉米都是植物的種子,裡面儲存了澱粉。' },
    { q:'把落葉、爛掉的野果埋進土裡,對田地有什麼好處?', o:['分解後變成養分(堆肥)','埋進去之後,會讓那塊土地變得很硬','埋進去之後,土裡的蟲會統統跑光光','埋進去之後,土壤最後會變成石頭'], a:0, why:'分解者(細菌、蚯蚓)把它們分解成植物能吸收的養分。' }
  ];
  D.QUIZ.tame = [
    { q:'哺乳類動物的共同特徵是?', o:['胎生、有毛、喝母乳','卵生、身上長著羽毛','身上有鱗片、屬於冷血動物','牠們的身體構造是六隻腳'], a:0, why:'哺乳類直接生小寶寶,用奶餵養,身上有毛。' },
    { q:'雞、海鷗這一類動物叫做?', o:['鳥類','哺乳類','爬蟲類','兩生類'], a:0, why:'鳥類有羽毛、有喙、卵生。' },
    { q:'兔子的門牙一直長,所以牠要?', o:['常常啃東西磨牙','乾脆整天都不要進食','大部分時間拿來睡覺','時常跳進水裡游泳'], a:0, why:'嚙齒類和兔子的門牙終生生長,要靠啃磨保持長度。' },
    { q:'山羊吃草,牠在食物鏈裡是?', o:['消費者','生產者','分解者','太陽'], a:0, why:'植物是生產者,吃植物的動物是消費者(初級)。' },
    { q:'青蛙小時候住在水裡用鰓呼吸,長大用肺,牠是?', o:['兩生類','魚類','爬蟲類','鳥類'], a:0, why:'兩生類一生經歷水陸兩種環境,會變態。' },
    { q:'動物身上的毛或羽毛,最主要的功能是?', o:['保暖','好看','發光','當食物'], a:0, why:'毛和羽毛留住空氣,減少熱散失。' },
    { q:'照顧家畜時,最基本要提供?', o:['食物、乾淨的水、安全的住所','手機和平板,讓牠們不會覺得無聊','各式各樣的玩具和好玩的遊戲','整天播放的音樂和明亮的燈光'], a:0, why:'動物和我們一樣需要吃、喝、住得安全。' },
    { q:'雞蛋的蛋殼是硬的,主要成分是?', o:['碳酸鈣','蛋殼的主要成分其實是鐵','蛋殼的主要成分其實是塑膠','蛋殼的主要成分其實是糖分'], a:0, why:'蛋殼含碳酸鈣,能保護裡面的小雞胚胎。' },
    { q:'馴養動物時要慢慢靠近,是因為?', o:['動物看到快速動作會以為是天敵','動物天生就喜歡慢吞吞的動作聲音','跑步靠近會先把自己累壞沒力氣','走太快會把地上的草踩壞,牠會生氣'], a:0, why:'突然的動作和聲音會觸發動物的逃跑本能。' },
    { q:'哪一種動物是「變溫動物」(體溫隨環境改變)?', o:['蛇','山羊','雞','兔子'], a:0, why:'爬蟲類、兩生類、魚類是變溫動物;鳥和哺乳類是恆溫。' }
  ];
  D.QUIZ.canal = [
    { q:'水總是往哪裡流?', o:['低處','高處','北邊','熱的地方'], a:0, why:'受重力影響,水從高處流向低處。' },
    { q:'要把溪水引到營地,水道的起點應該比終點?', o:['高','低','一樣高','沒差'], a:0, why:'起點高、終點低,水才會自己流過去。' },
    { q:'水道要轉彎時用彎管,直的地方用直管,這是在利用水的什麼特性?', o:['水會沿著容器流動,沒有固定形狀','水在管子裡其實是固體,所以要轉彎','水放著不會自己動,要靠管子推著走','水到了轉角會飛起來,要用彎管接住'], a:0, why:'液體沒有固定形狀,會順著管子的形狀流。' },
    { q:'水道的水從哪裡來?溪水最上游的源頭通常是?', o:['山上的雨水和地下水','其實源頭是從海裡逆流上來的海水','是有人特地搬上山的整箱瓶裝水','是接在山上牆邊裝設好的水龍頭'], a:0, why:'雨水落在山上匯集成溪流,最後流進海裡——這是水循環。' },
    { q:'兩根水管一粗一細,同樣時間內哪根流過的水比較多?', o:['粗的','細的','一樣','都不流'], a:0, why:'管子越粗,水流的通道越大,流量越大。' },
    { q:'水道漏水了,最可能的原因是?', o:['接口沒對好','是因為裡面流的水太乾淨了','是因為那幾天天氣太好了','是因為水道裡的水量太少了'], a:0, why:'管子接口沒接緊,水就從縫隙漏出去。' },
    { q:'古人用「水車」引水,是利用什麼力量轉動水車?', o:['水流的力量','是靠呼呼吹來的風力轉動','是靠接上電線來轉動的','是靠很多人一起出力推動'], a:0, why:'流動的水推動葉片,水車就會轉。' },
    { q:'農田引水太多,土裡沒有空氣,作物會?', o:['根爛掉','長更快','變甜','開更多花'], a:0, why:'根也要呼吸,泡在水裡太久會缺氧腐爛。' },
    { q:'水從溪流流到大海,再變成雲、下雨回到山上,叫做?', o:['水循環','食物鏈','光合作用','傳導'], a:0, why:'蒸發→凝結→降水,水在地球上不停循環。' },
    { q:'水道做好後,為什麼要用石頭砌邊?', o:['防止水把泥土沖走','因為石頭在晚上會發出微光','因為石頭本身具有吸水功能','石頭砌邊能讓流過的水變熱'], a:0, why:'流水會侵蝕鬆軟的土,硬的石頭能保護水道。' }
  ];

  /* 打撈海廢:漂來物與分類桶(重用 recycle 題材;生物要放回海裡) */
  D.TRASH_BINS = [ {k:'paper', n:'紙類', e:'📦'}, {k:'plastic', n:'塑膠', e:'🧴'}, {k:'metal', n:'金屬', e:'🥫'}, {k:'other', n:'一般', e:'🗑'}, {k:'life', n:'放回海裡', e:'🌊'} ];
  D.TRASH_ITEMS = [
    { n:'寶特瓶', e:'🧴', k:'plastic', why:'塑膠要幾百年才分解,一定要回收。' },
    { n:'鋁罐', e:'🥫', k:'metal', why:'鋁罐可以熔掉再做新罐子。' },
    { n:'泡水紙箱', e:'📦', k:'paper', why:'紙類回收可以少砍很多樹。' },
    { n:'塑膠袋', e:'🛍', k:'plastic', why:'塑膠袋在海裡像水母,海龜會誤食。' },
    { n:'玻璃瓶', e:'🍾', k:'other', why:'玻璃單獨回收,不和一般塑膠混。(這裡先歸一般)' },
    { n:'漁網碎片', e:'🕸', k:'other', why:'廢棄漁網會纏住海洋生物,叫「幽靈漁網」。' },
    { n:'鐵釘', e:'🔩', k:'metal', why:'鐵會生鏽,但仍可回收再利用。' },
    { n:'報紙', e:'📰', k:'paper', why:'紙類回收。' },
    { n:'海龜', e:'🐢', k:'life', why:'這是生物!輕輕放回海裡。' },
    { n:'水母', e:'🪼', k:'life', why:'水母是生物,不是塑膠袋,放回海裡。' },
    { n:'寄居蟹', e:'🦀', k:'life', why:'寄居蟹住在殼裡,放回岸邊。' },
    { n:'保麗龍', e:'⬜', k:'plastic', why:'保麗龍是塑膠的一種,會碎成小顆粒被魚吃掉。' }
  ];
  /* 防衛戰(第五章):魔物八種,各自對應正確工具;★ v1.11.0 每隻加 from(第幾天起出現)與 q(地下層/戰鬥一題) */
  D.MONSTERS = [
    { k:'shadow', n:'影魔', e:'👤', tool:'torch', from:1, hint:'怕光!用火把照它', why:'光讓影子消失(光與影)。',
      q:{ q:'影子會出現,是因為?', o:['光被物體擋住','物體會發黑光','空氣變黑','地上有洞'], a:0, why:'光沿直線前進,被擋住的地方就是影子。' } },
    { k:'beetle', n:'鐵甲蟲', e:'🪲', tool:'magnet', from:1, hint:'鐵做的!用磁鐵吸走', why:'磁鐵會吸鐵。',
      q:{ q:'下列哪一種會被磁鐵吸住?', o:['鐵釘','銅線','鋁罐','塑膠尺'], a:0, why:'磁鐵吸鐵、鈷、鎳;銅、鋁、塑膠都不會。' } },
    { k:'bat',    n:'夜蝠', e:'🦇', tool:'gong', from:1, hint:'怕吵!敲鑼趕走', why:'蝙蝠靠聲音(回聲)定位,巨響會干擾牠。',
      q:{ q:'蝙蝠在黑暗中飛不撞牆,是靠?', o:['發出聲音聽回聲','是靠一雙眼睛特別明亮看路','是靠鼻子聞味道辨認方向','是靠事先記熟整張地圖飛行'], a:0, why:'蝙蝠發出超音波,聽回聲判斷障礙物位置(回聲定位)。' } },
    { k:'boar',   n:'野豬', e:'🐗', tool:'fist', from:1, hint:'連點 3 下趕跑', why:'純反應!',
      q:{ q:'在山上遇到野豬,最安全的做法是?', o:['保持距離慢慢退開','直接跑過去伸手摸摸看牠','放聲大喊並追著牠跑過去','拿食物出來,試著餵牠吃'], a:0, why:'野生動物受驚會攻擊,遠離、不餵食最安全。' } },
    /* ★ v1.11.0 甲:新增四種魔物,各綁一個自然科學概念 */
    { k:'slime',  n:'黏泥怪', e:'🟢', tool:'salt', from:5, hint:'撒鹽!它會脫水', why:'鹽把水吸出來(滲透作用),黏泥就縮小了。',
      q:{ q:'蛞蝓被撒鹽會縮小,是因為?', o:['鹽把牠身體的水吸出來','撒上去的鹽,溫度其實非常燙','鹽粒接觸到身體之後會發出亮光','鹽碰到蛞蝓的身體會變成酸液'], a:0, why:'水會從鹽分低的地方流向鹽分高的地方(滲透),身體的水被吸走就脫水了。' } },
    { k:'ember',  n:'火精', e:'🔥', tool:'water', from:5, hint:'潑水!降溫又隔絕空氣', why:'水帶走熱、隔絕空氣,燃燒三要素少了兩個。',
      q:{ q:'燃燒需要三個條件,下列哪一個不是?', o:['水','可燃物','氧氣(空氣)','足夠的溫度'], a:0, why:'燃燒三要素=可燃物、助燃物(氧氣)、燃點溫度;水是用來滅火的。' } },
    { k:'basilisk', n:'石化蛇', e:'🐍', tool:'mirror', from:9, hint:'用鏡子把目光反射回去', why:'光遇到鏡面會反射(入射角=反射角)。',
      q:{ q:'鏡子能反射光,是因為鏡面?', o:['很光滑','很重','很冷','會發光'], a:0, why:'光滑的表面讓光整齊地反射回去(鏡面反射);粗糙表面則是漫反射。' } },
    { k:'spark',  n:'雷精', e:'⚡', tool:'glove', from:9, hint:'戴橡膠手套抓它!', why:'橡膠是絕緣體,電流過不去。',
      q:{ q:'電工戴橡膠手套工作,是因為橡膠是?', o:['絕緣體','橡膠其實是很好的導電材料','橡膠本身其實是一種磁鐵','橡膠其實可以拿來當作燃料'], a:0, why:'絕緣體(橡膠、塑膠、玻璃)不讓電流通過,可以保護人。' } }
  ];
  D.DEF_TOOLS = [ {k:'torch', n:'火把', e:'🔦'}, {k:'magnet', n:'磁鐵', e:'🧲'}, {k:'gong', n:'銅鑼', e:'🔔'}, {k:'fist', n:'趕跑', e:'👊'},
                  {k:'salt', n:'鹽', e:'🧂'}, {k:'water', n:'水桶', e:'💧'}, {k:'mirror', n:'鏡子', e:'🪞'}, {k:'glove', n:'橡膠手套', e:'🧤'} ];   /* ★ v1.11.0 四種新工具 */
  D.monster = function(k){ var i; for(i=0;i<D.MONSTERS.length;i++){ if(D.MONSTERS[i].k===k) return D.MONSTERS[i]; } return null; };
  D.defTool = function(k){ var i; for(i=0;i<D.DEF_TOOLS.length;i++){ if(D.DEF_TOOLS[i].k===k) return D.DEF_TOOLS[i]; } return null; };
  /* ★ v1.11.0 甲:四維對防衛戰的加成(門檻 8 / 14,說明文字給夜襲開場視窗用) */
  D.DEF_STAT_BONUS = {
    pow: { n:'力氣', e:'💪', t8:'野豬只要點 2 下', t14:'野豬只要點 1 下' },
    dex: { n:'巧手', e:'✋', t8:'魔物移動慢 10%', t14:'魔物移動慢 20%' },
    mov: { n:'腳程', e:'🏃', t8:'每波多 2 秒', t14:'每波多 4 秒' },
    wit: { n:'巧思', e:'💡', t8:'魔物頭上顯示提示', t14:'用錯工具也能讓魔物停 1 秒' }
  };
  D.DEF_BITE_HP = 5;   /* ★ v1.11.0 甲:魔物咬到營火時,守在旁邊的你也受傷 5;體力歸零 = 倒下,夜襲判輸 */
  /* ★ v1.11.0 乙:遺跡地下層(探索戰鬥=工具配對 + 一題,不是動作戰鬥;每天可下一次,遺跡機關解開後開放) */
  D.DUNGEON = {
    open: false,   /* ★ v1.245.0 老師:遺跡地下層暫不開放(index islDungeonOpen 讀這個旗標);守墓石像重新設計成最強頭目 → 見 D.BOSSES_HIDDEN.guardian */
    floors: 3, ap: 1, entry:{x:16, y:17, n:'地下入口', e:'🕳'},
    intro: ['石板下面有階梯,黑漆漆的……解開機關後,門真的開了。', '(地下層每天可以探一次。裡面的魔物比地面的強,是回合制戰鬥;帶好武器和料理,打不過就撤退。守墓石像會共振——答對牠的問題,開戰時牠會先暈一回合。)'],   /* ★ v1.22.0→v1.23.0 地下層改回合制 */
    floorNames: ['B1 石廊', 'B2 水晶室', 'B3 守墓者之間'],
    perFloor: [2, 2, 1],   /* 每層遇敵數(第 3 層 = 守墓者) */
    loot: [ {shell:4, relic:1}, {shell:6, crystal:1}, {shell:15, tech:6, crystal:2} ],
    boss: { k:'guardian', n:'守墓石像', e:'🗿', tool:'gong', hint:'石像會共振!敲鑼', why:'聲音是振動,大鑼的振動讓石像裂開(共振)。',
      qs:[ { q:'聲音是由什麼產生的?', o:['物體的振動','是光線照射之後產生的','是物體受熱之後產生的','是磁力吸引之後產生的'], a:0, why:'任何聲音都來自振動,振動停了聲音也停。' },
           { q:'敲鑼後用手按住鑼面,聲音會?', o:['馬上停','更大聲','變高音','不變'], a:0, why:'手按住讓振動停止,聲音就停了。' },
           { q:'聲音在哪裡傳得最快?', o:['固體(石頭)','聲音在空氣裡傳得最快','聲音在真空裡傳得最快','其實不管在哪裡傳都沒有差別'], a:0, why:'固體分子排得緊,振動傳得最快;真空沒有介質,聲音傳不出去。' } ] },
    clearStory: ['守墓石像碎成一堆石塊,牆上露出一幅壁畫:古人用銅棒、水晶和……閃電,點亮了整座遺跡。', '(原來這座島的祕密,是「電」。)']
  };
  /* ★ v1.11.0 丙:好友守夜(H 甲互加不需同意、I 甲不在線也守夜);名片 minigameIslandPublic/{uid},好友清單存在自己存檔 friends[] */
  /* ★ v1.12.0 結局(建造帆船後):回憶幻燈片 + 電影捲動字幕;字幕內容由 index 端依存檔生成,這裡放固定文案 */
  D.ENDING = {
    title: '像素荒島求生記', subtitle: '— 一段用自然課知識活下來的日子 —',
    opening: ['帆船造好了。', '在離開之前,讓我們回頭看看——', '這座島記得的每一天。'],
    slideSec: 3.6, fadeSec: 1.2, maxSlides: 30,   /* ★ v1.380.0 28→30(回憶改成精選生活里程碑,多留兩格) */
    /* ★ v1.380.0 老師「帆船後的回顧沒有從第一天開始;要多注重完成重要設施、第一次踏進場景、發現寵物、製作料理…等比較生活有意思的回顧點」
       回憶精選表:[文字開頭, 分數, 分組, 該組最多幾張];islLog 寫入時依此表打分,分數 ≥ memMin 的另外存進 ISL.mem(不受 LOG_MAX 150 筆輪替刪除,
       ⇒ 第一天的漂流/營地/營火永遠留得住);沒列在表上的(戰鬥掉落、每日戰鬥統計、生病、送禮留言、天賦…)分數 0,不會進回憶。
       開頭比對由上往下,先中先算——較長、較具體的開頭要排在前面。分組上限讓同一類不會洗版(例:踏進新區最多 8 張)。 */
    pri: [
      ['🏝 漂流', 100, 'start', 1], ['⛵ 帆船完成', 100, 'end', 1],
      ['🏕 在空地上設立營地', 92, 'camp', 2], ['🔥 第一次生起營火', 90, 'camp', 2],
      ['🐾', 86, 'pet', 6], ['🔍 第一次踏進', 80, 'zone', 8], ['🔍 探索了', 78, 'zone', 8],
      ['🍳 第一次做出', 76, 'cook', 5], ['🍳 做出了', 74, 'cook', 5], ['🍽 營地聚餐', 58, 'cook', 5],
      ['🏗 蓋好了', 70, 'build', 7], ['🏗 蓋了', 68, 'build', 7],
      ['👀 在', 72, 'petmeet', 4], ['🐣 第一次把', 66, 'tame', 3], ['🐣 養了', 64, 'tame', 3],
      ['🦦 認識了阿獺', 62, 'npc', 1], ['📷', 62, 'nature', 4], ['🦋', 60, 'nature', 4], ['🔭 觀察到', 56, 'nature', 4], ['🌱 種下', 55, 'nature', 4],
      ['🏆 第一次通關', 60, 'boss', 3], ['👑 打倒了地圖頭目', 50, 'boss', 3], ['🧩 解開了', 55, 'puzzle', 3],
      ['👥 和', 52, 'friend', 3], ['⛵ 出海前往', 50, 'sea', 2], ['📜 完成主線', 45, 'story', 3], ['🔀 做出選擇', 35, 'story', 3],
      ['📖 自然圖鑑收錄', 40, 'codex', 2], ['🌙 守住了夜襲', 36, 'raid', 1], ['🎓 跟', 30, 'train', 2], ['🔬 研究', 30, 'tech', 2],
      /* ★ v1.382.0 以下分數 < memMin(30):不進回憶幻燈片,只給「島上日誌」裁切時排先後(分數越低越先被刪,每天仍至少保留 3 件) */
      ['🆕 第一次遇到', 26, 'log', 0], ['🏅 委託里程碑', 24, 'log', 0], ['📜 完成阿獺', 20, 'log', 0], ['🕳 再次通關', 20, 'log', 0], ['💥', 18, 'log', 0], ['🤕', 18, 'log', 0],
      ['👋 邀請', 16, 'log', 0], ['🎬', 15, 'log', 0], ['🔔', 12, 'log', 0], ['🎁', 10, 'log', 0], ['💌', 10, 'log', 0], ['🎨', 10, 'log', 0], ['🤒', 8, 'log', 0], ['⚔ 第', 5, 'log', 0]
    ],
    keyBld: { tent: 8, storage: 6, bench: 8, farm: 8, pen: 8, tower: 6, raft: 6, canal: 6 },   /* 「🏗 蓋好了」重要設施加分(營火另有「第一次生起營火」) */
    memMin: 30, memMax: 300,   /* 分數 ≥ memMin 才存進 ISL.mem;ISL.mem 超過 memMax 時刪最低分(分數 100 的開頭/結尾永不刪) */
    /* ★ v1.381.0 老師「帆船後的島嶼回顧,每一段都多寫 1~2 句感性的話語,對島嶼生態的見解、動植物們的情感…增添依依不捨的感覺;
       回顧可以儲存起來隨時觀看,回顧時也要有音樂和相關圖片」。
       feelSec:有感性話語的投影片停留秒數(要讓學生讀得完);recapMax:最多收藏幾份回顧(第一份「帆船完成那天」永遠保留)。
       feel 內文 {n}=名稱;寵物/料理/馴養會先接資料表裡的科學小知識(PETS[].sci、RECIPES[].why、ANIMALS[].d),再接一句情感句。
       同一則回憶抽哪一句,用文字雜湊決定(每次重播都一樣,收藏下來的回顧則直接存當時的句子)。 */
    feelSec: 7.2, recapMax: 5,
    feel: {
      start: ['那天醒來,耳邊只有浪聲。我什麼都沒有,只有這片沙灘接住了我。', '漂流木、貝殼、林投樹——原來這座島早就準備好了,等我學會怎麼跟它一起生活。'],
      camp: {
        firstCamp: ['我在空地上插下第一根木樁。從那一刻起,這裡不再只是荒島,而是「我的營地」。', '晚上躺在草地上看星星,第一次覺得自己沒有那麼孤單。'],
        fire: ['火,是燃料、氧氣和熱度三個朋友一起出現時才有的禮物。', '看著火光在黑夜裡跳舞,我知道自己可以撐下去了。']
      },
      zone: {
        beach: ['林投和構樹用根緊緊抓住沙子,海浪每天送來漂流木與貝殼。', '沙灘一直默默照顧著每一個漂流到這裡的生命,包括我。'],
        forest: ['大樹用根抓住泥土、用樹冠留住雨水,整座島的溪水,其實都是從森林開始的。', '那些高高的樹,好像一直在替我遮住太陽。'],
        grass: ['草原上的花開了又謝,蝴蝶和蜜蜂替植物把花粉帶到遠方。', '風吹過草原時沙沙的聲音,我會記得很久很久。'],
        river: ['溪水越乾淨,魚蝦和水生昆蟲就越多——牠們是大自然的水質檢測員。', '每次蹲在溪邊喝水,都覺得島在輕聲對我說:慢慢來。'],
        rock: ['退潮後的潮間帶藏著螃蟹、海螺和藤壺,一天被海水淹沒兩次,又曬兩次太陽。', '浪花拍打岩石的聲音,是這座島最大聲的心跳。'],
        lake: ['湖泊像島的一面鏡子,水鳥在這裡停下翅膀,倒映著天空與山。', '我在湖邊坐過好多次,有時候什麼都不做,也覺得好安心。'],
        cave: ['洞窟裡沒有陽光,蝙蝠和蜘蛛卻安靜地生活著;一滴滴水要好幾千年才長成鐘乳石。', '舉著火把走進黑暗的那一刻,我第一次覺得自己長大了。'],
        cliff: ['崖頂風很大,只有根扎得很深的植物、會乘風滑翔的鳥,才待得住。', '站在崖邊往下看,才發現我走過的路,原來已經那麼長。'],
        valley: ['山谷把四面八方的雨水集合起來,水車一轉,就把大自然的力氣借給了我們。', '山谷裡的回音,好像把我的名字也留在了這座島上。'],
        ruins: ['很久以前,也有人在這裡生活。他們留下的石牆和機關,說著和我一樣的故事。', '原來我不是第一個愛上這座島的人,也不會是最後一個。'],
        volcano: ['熔岩冷卻變成岩石,這座島最早,就是火山一點一點「長」出來的。', '站在島的起點,我突然好捨不得離開它。']
      },
      bld: {
        campfire: '營火是營地的心臟,所有的故事都圍著它開始。',
        tent: '有了帳篷,下雨的夜晚也能好好睡一覺——原來「家」可以很小。',
        storage: '倉庫裡一格一格的材料,都是我一步一步在島上撿回來的。',
        bucket: '水桶架接住了雨水;水是生命之源,我比以前更懂得珍惜每一滴。',
        raft: '小木筏第一次浮起來的時候,我知道木頭比水輕,也知道自己能走得更遠。',
        wall: '一塊一塊疊起的圍牆,守住了營地,也守住了大家的家。',
        torch: '火把把黑夜照亮一小圈,剛好夠我看清回家的路。',
        farm: '種子埋進土裡,要陽光、水和耐心,才會長成一頓飯。',
        pen: '畜欄蓋好了,牠們也有了家。每天的照顧,換來一顆蛋、一杯奶的溫暖。',
        bench: '在製作台上敲敲打打,工具一件一件變好,我的手也越來越巧。',
        tower: '從瞭望台望出去,整座島的樹梢、溪流和海岸線都在腳下。',
        canal: '水順著水道流進田裡,我學會讓水「自己」去它該去的地方。'
      },
      bldTail: ['每一根木頭,都記得我流過的汗。', '回頭看,營地已經長成我當初不敢想像的樣子。', '島上的材料變成了房子,房子又變成了回憶。'],
      petTail: ['{n},謝謝你一路陪著我。下次再見,你會記得我嗎?', '我們一起打過仗、淋過雨、吃過同一頓飯——{n},你是我的家人。', '如果我出海了,{n},請替我好好守著這座島。', '{n}教會我:每一種生命,都有牠在這座島上的位置。'],
      petmeet: ['{n}遠遠看著我,好像在想:這個新來的,是朋友嗎?', '那天在草叢後面對上了{n}的眼睛,我們都愣住了好久。', '原來島上住著{n}。我放輕腳步,不想嚇到牠。'],
      cookTail: ['第一口吃下去,好像整座島都在對我說「辛苦了」。', '島上的食材,讓我學會了感謝每一次收穫。', '這道料理的味道,以後只要想起這座島,就會浮上舌尖。'],
      tameTail: ['我答應過牠,每天都會來餵牠。', '牠一開始很怕我,後來會主動靠過來。信任,是慢慢養出來的。'],
      nature: ['島上的每一種生物,都用自己的方式活著,也讓別的生命活下去。', '安靜地看著牠們,我才發現自己只是這座島上的一位客人。'],
      boss: ['那一戰真的好難,但我和夥伴們一起撐下來了。', '打倒牠之後,森林又恢復了安靜,好像整座島都鬆了一口氣。'],
      puzzle: ['古人留下的謎題,其實藏著自然課學過的道理。', '機關打開的那一聲「喀」,我到現在都還記得。'],
      friend: ['在這座島上,我不是一個人。', '有朋友在夜裡一起守營地,黑夜就沒那麼可怕了。'],
      story: ['這座島的故事,也慢慢變成了我的故事。', '每一個選擇,都讓我更懂得怎麼跟這座島相處。'],
      codex: ['圖鑑裡的每一頁,都是一次蹲下來仔細看的時刻。', '我認識的物種越多,就越捨不得這座島。'],
      raid: ['魔物來的那一晚,營火沒有熄,大家也都還在。', '守住營地以後,天亮的太陽好像特別溫暖。'],
      train: ['師父說:慢慢練,身體會記得。', '一次一次的練習,讓我變得更強,也更有勇氣。'],
      tech: ['研究成功的那一刻,我覺得自己像個小科學家。', '原來科學不只在課本裡,也在每天的生活裡。'],
      end: ['帆升起來了。風一吹,整艘船微微晃了一下——它真的能出海了。', '可是看著這座島的樹、溪流和朋友們,我突然好想再多留一下。']
    },
    creditsTail: ['島上的植物、動物與礦石　　全部是台灣的物種', '自然知識　　小學三～六年級自然科學', '美術風格　　HD-2D 像素風', '製作　　力行國小', '謝謝你,守護了這座島。', '(想留下來的話,島一直都在。)']
  };
  D.LOG_MAX = 300;   /* ★ v1.382.0 老師「荒島的日誌,上限改成 300 筆;改成每天都保留至少 3 件重要的事情,避免再清除前面的記錄」(原 150,滿了從最前面整筆刪) */
  D.LOG_DAY_KEEP = 3;   /* ★ v1.382.0 超過上限時:每一天依 ENDING.pri 分數保留最重要的 3 件,只刪各天「第 4 件以後、分數最低」的 */
  D.LOG_SKIP = ['🎒 戰鬥掉落', '🌟 天賦', '🧺 採集'];   /* ★ v1.382.0 老師「採集、掉落雜物、點天賦這些都不用記」:這些開頭的紀錄不寫進日誌,舊存檔裡的也清掉 */
  /* ★ v1.13.0 好友信箱:送物資限這幾種原始資源、單次數量上限、留言字數上限 */
  D.MAIL_GIFT_ITEMS = ['wood', 'stone', 'fiber', 'leaf', 'reed', 'pebble'];
  D.MAIL_QTY_MAX = 20;
  D.MAIL_NOTE_MAX = 40;
  /* ★ v1.334.0(2026-09-25・老師「留言板改成 20 種讚美與心情小語,選三句,不讓玩家輸入文字;每天最多留言一次(甲=全部對象合計一次,
     含寫自己的板);留言可按 + 附禮:可採集材料一次最多 5 個、可製作裝備 1 件、可製作料理 1 份」)
     BOARD_PHRASES:索引即編號,信件 text 只存「P:3,7,12」,收件端照本表顯示 ⇒ 繞過介面硬塞的文字也顯示不出來。
     ⚠ 只能在尾端新增、不可改順序或刪除(舊信件/舊板子存的是編號)。每句 ≤12 字,三句加兩個全形空白 ≤38 字 < 40(板子上限)。
     MAIL_GIFT_MATS:可採集材料白名單(不含海廢、魔物/頭目掉落、稀有素材)。料理白名單 = D.RECIPES 的 id(執行期推導,不重寫一份)。
     可製作裝備 = 🐾 夥伴裝備(沒戴在夥伴身上的);武器/防具不開放(每人每種只一把、存檔用位置索引、帶升級等級,送出去會讓裝備錯位)。 */
  D.BOARD_PHRASES = [
    '你的營地好漂亮!', '你好厲害喔!', '謝謝你的幫忙!', '一起加油吧!', '今天好開心!',
    '有你真好～', '你是最棒的夥伴!', '下次一起去探險!', '你的夥伴好可愛!', '做得太好了!',
    '辛苦了,休息一下吧', '早安,今天也要努力!', '晚安,做個好夢～', '好想你喔!', '你好會蓋房子!',
    '一起守護小島!', '今天有點累……', '我們是好朋友!', '加油,你一定可以!', '祝你天天快樂!'
  ];
  D.BOARD_PICK_MAX = 3;
  D.MAIL_GIFT_MATS = ['wood', 'stone', 'fiber', 'leaf', 'reed', 'ore', 'herb', 'water', 'pebble', 'feather', 'seed', 'shell',
                      'mushroom', 'fish', 'egg', 'milk', 'grain', 'berry', 'honey'];
  D.MAIL_GIFT_MAT_MAX = 5;    /* 材料一次最多 5 個 */
  D.MAIL_GIFT_ONE_MAX = 1;    /* 料理 / 夥伴裝備一次 1 */
  D.FRIEND_MAX = 5;
  D.FRIEND_HELPERS = 3;       /* 夜襲時最多 3 位好友小人在營火旁 */
  D.FRIEND_HIT_SEC = function(defLv){ return Math.max(3, 7 - 0.4 * (defLv || 1)); };   /* 好友每隔幾秒趕走一隻(防衛技能越高越快) */
  /* ★ v1.385.0 老師「好友在戰鬥中也要會施展天賦技能」(甲案:帶好友本人的技能)—
     好友發名片時,把「目前武器解鎖的 ✨ 絕招」與「裝設的 🎯 戰鬥類特殊指令」一起存進名片 bt 快照(bt.sk / bt.cmds);
     借用/協助好友上場後跟寵物一樣累積技能計量,滿了自動挑一招放,每招每場限 1 次(比照主角絕招每場 1 次)。
     CMDS:好友能帶進戰鬥的特殊指令白名單 — 煙霧彈 CMD_SMOKE 是「整隊立刻逃跑」,不能讓好友替玩家決定,刻意排除。
     GAUGE:每個角色行動累積多少計量(與寵物同 25);LOW_HP:隊伍有人體力低於這個比例才算「需要治療」。
     ACT_MUL:好友絕招傷害倍率(快照數值已經是本尊 80%,這裡維持 1 不再打折;要調強弱改這個數字即可)。 */
  D.FRIEND_BT = { CMDS: ['CMD_FIRSTAID', 'CMD_CALL', 'CMD_TRAP', 'CMD_RALLY'], GAUGE: 25, LOW_HP: 0.5, ACT_MUL: 1, RALLY_P: 25, RALLY_T: 3, FIRSTAID_P: 50, CALL_P: 100 };

  D.QUIZ = D.QUIZ || {};   /* ★ v1.1.0 提前宣告(P2 題庫先於 P1 題庫定義) */
  D.QUIZ.fish = [
    { q:'木頭做的浮標會浮在水上,是因為?', o:['木頭密度比水小','是因為那塊木頭特別重','是因為水的質地特別硬','是因為風一直在吹著它'], a:0, why:'密度比水小的東西會浮。' },
    { q:'看水裡的魚,牠真正的位置通常在看起來的?', o:['更深一點','更淺一點','一樣','旁邊'], a:0, why:'光從水進空氣會折射,看到的比實際淺。' },
    { q:'浮標突然猛沉,代表?', o:['魚咬餌了','風吹','水變深','浮標壞了'], a:0, why:'魚拉動魚餌,浮標才會被拉下去。' },
    { q:'魚用什麼呼吸?', o:['鰓','肺','皮膚','鰭'], a:0, why:'魚用鰓過濾水中的氧氣。' },
    { q:'魚身上的鰭主要用來?', o:['游泳與平衡','是用來呼吸,吸收水裡的氧氣','是用來進食,把食物送進嘴裡','是用來看東西,類似眼睛功能'], a:0, why:'尾鰭推進、胸鰭腹鰭控制方向與平衡。' },
    { q:'把石頭放進裝滿水的桶子,水會?', o:['溢出來','桶子裡的水反而會變少','桶子裡的水量完全不會改變','桶子裡的水會整個憑空消失'], a:0, why:'石頭佔了體積,水被排開。' },
    { q:'溪流上游的水流通常比下游?', o:['快','慢','一樣','不流動'], a:0, why:'坡度大,水流快。' },
    { q:'水從高處流向低處,是因為?', o:['重力','風','魚推','太陽'], a:0, why:'地球引力把水往下拉。' },
    { q:'在溪邊哪裡最容易看到魚?', o:['水流較緩、有遮蔽的地方','水流又急又猛的瀑布正下方','完全曬乾、沒有一滴水的石頭上','溪邊旁邊那些高高的樹上面'], a:0, why:'魚會躲在水流緩、有掩護的地方休息。' },
    { q:'哪一種動物「不是」魚?', o:['鯨魚','鯽魚','鱸魚','鰻魚'], a:0, why:'鯨魚是哺乳類,用肺呼吸。' }
  ];
  D.QUIZ.trash = [
    { q:'寶特瓶在海裡大約要多久才分解?', o:['幾百年','一星期','一年','一天'], a:0, why:'塑膠幾乎不會被自然分解。' },
    { q:'海龜為什麼會吃塑膠袋?', o:['以為是水母','喜歡塑膠','肚子餓什麼都吃','塑膠袋香'], a:0, why:'漂在水裡的塑膠袋外型很像水母。' },
    { q:'廢棄漁網對海洋生物的危害是?', o:['纏住動物','讓水變乾淨','提供食物','幫魚遮陽'], a:0, why:'幽靈漁網會纏住海龜、海豚。' },
    { q:'鋁罐屬於哪一類回收?', o:['金屬','紙類','塑膠','廚餘'], a:0, why:'鋁是金屬。' },
    { q:'回收的好處是?', o:['減少垃圾、節省資源','把東西拿去回收,垃圾反而會變多','回收的過程,反而會汙染到海洋','回收其實是一種很浪費電力的行為'], a:0, why:'回收再利用能少開採、少砍樹。' },
    { q:'塑膠碎成小顆粒後叫做?', o:['塑膠微粒','碎成小顆粒之後會變成細沙','碎成小顆粒之後會變成鹽粒','碎成小顆粒之後會變成珍珠'], a:0, why:'塑膠微粒會被魚吃下,最後回到人的餐桌。' },
    { q:'海邊撿到的海漂垃圾,很多來自?', o:['陸地上的河川與雨水沖下海','是海底火山噴發時一起噴出來的','是海裡的魚自己製造出來的','是從天上直接掉落到海面上的'], a:0, why:'陸地垃圾隨河川入海。' },
    { q:'減少海洋垃圾,最好的方法是?', o:['從源頭少用一次性塑膠','盡量多丟一些垃圾到海裡去','把垃圾統統埋進沙灘裡面','直接把垃圾丟進海裡處理掉'], a:0, why:'少用才是根本。' },
    { q:'紙類回收前應該?', o:['壓平、去除膠帶','要先整個拿去泡在水裡','直接一把火把它燒掉','撕成碎片之後丟進海裡'], a:0, why:'乾淨、壓平的紙才好回收。' },
    { q:'寶特瓶在荒島上可以再利用做?', o:['浮筒','火種','石頭','食物'], a:0, why:'密封的空瓶會浮,可以當浮筒。' }
  ];
  D.QUIZ.quarry = [
    { q:'岩石是由什麼組成的?', o:['礦物','水','木頭','空氣'], a:0, why:'岩石由一種或多種礦物組成。' },
    { q:'海邊的岩石被海浪打久了會?', o:['變圓變光滑','稜角反而會變得更尖銳','體積會漸漸變得越來越大','質地會漸漸變得越來越軟'], a:0, why:'海浪不斷磨蝕,稜角被磨圓。' },
    { q:'岩石一層一層堆疊的樣子,可能是?', o:['沉積岩','火成岩','鐵','冰'], a:0, why:'沉積物一層層堆積壓實形成沉積岩。' },
    { q:'岩漿冷卻後形成的岩石是?', o:['火成岩','沉積岩','沙','泥土'], a:0, why:'例如玄武岩、花崗岩。' },
    { q:'用鎬子敲石頭,握在鎬柄尾端比較?', o:['省力','費力','一樣','危險'], a:0, why:'槓桿原理:施力臂越長越省力。' },
    { q:'潮間帶指的是?', o:['漲潮淹沒、退潮露出的地方','整片海域裡海水最深的那個地方','沙灘上距離海水最遠的最上面','靠近海邊、地勢比較高的山坡地'], a:0, why:'漲退潮之間的區域,生物很多。' },
    { q:'退潮時岩石上的水窪叫?', o:['潮池','游泳池','水井','湖'], a:0, why:'潮池裡有螃蟹、海葵、小魚。' },
    { q:'石頭比木頭?', o:['硬且不會浮','質地比木頭還要軟一些','放到水裡會浮起來','碰到火會被點燃燃燒'], a:0, why:'岩石密度大又硬。' },
    { q:'硬的石頭適合當什麼?', o:['營火底座','拿來鋪成柔軟舒適的床墊','直接拿來蓋成整片屋頂','當作引火用的乾燥火種'], a:0, why:'耐熱又穩固。' },
    { q:'岩石經過風吹雨打慢慢碎裂叫?', o:['風化','融化','燃燒','蒸發'], a:0, why:'風化後的碎屑變成沙和土。' }
  ];
  D.QUIZ.defense = [
    { q:'影子是怎麼形成的?', o:['光被物體擋住','是因為那個物體自己在發光','是因為周圍的空氣突然變黑','是因為光線照到水面反射出來'], a:0, why:'光直線前進,被擋住的地方就是影子。' },
    { q:'磁鐵會吸哪一種東西?', o:['鐵釘','木頭','塑膠','紙'], a:0, why:'磁鐵吸鐵、鈷、鎳。' },
    { q:'蝙蝠在黑暗中怎麼找路?', o:['發出聲音聽回聲','靠一雙眼睛在黑暗中看清楚路','靠鼻子聞味道來辨認方向','靠手腳一路摸著牆壁前進'], a:0, why:'回聲定位。' },
    { q:'敲鑼的聲音是怎麼傳到耳朵的?', o:['靠空氣振動','是靠光線把聲音傳過來的','是靠水流把聲音帶過來的','是靠磁鐵吸引聲音過來的'], a:0, why:'聲音靠介質振動傳播。' }
  ];

  /* 採集:植物部位(知識操作用) */
  D.PLANT_PARTS = [
    { k:'root',  n:'根',   e:'🥕', d:'吸水、固定植物' },
    { k:'stem',  n:'莖',   e:'🎋', d:'運送水分養分、支撐' },
    { k:'leaf',  n:'葉',   e:'🍃', d:'行光合作用製造養分' },
    { k:'flower',n:'花',   e:'🌸', d:'繁殖器官,會結成果實' },
    { k:'fruit', n:'果實', e:'🍎', d:'保護種子,幫助傳播' },
    { k:'seed',  n:'種子', e:'🌰', d:'發芽長成新植物' }
  ];
  /* 採集任務模板:指令 + 正確部位(多選)+ 陷阱說明 */
  D.GATHER_TASKS = [
    { q:'採 3 個「果實」回去當糧食', ok:['fruit'], n:3, why:'果實裡面包著種子,很多果實可以吃。' },
    { q:'找出會「行光合作用」的部位,採 3 片', ok:['leaf'], n:3, why:'葉子有葉綠素,能用陽光製造養分。' },
    { q:'要拿來「編繩子」的纖維,採莖 3 條', ok:['stem'], n:3, why:'莖裡有纖維,可以撕成細條編織。' },
    { q:'想種新植物,要收集 3 個什麼?', ok:['seed'], n:3, why:'種子會發芽,長成新的植物。' },
    { q:'能「吸水、把植物固定在土裡」的部位,拔 2 個', ok:['root'], n:2, why:'根會往土裡長,吸收水分並固定植物。' },
    { q:'將來會結成果實的部位,採 2 朵', ok:['flower'], n:2, why:'花授粉後,子房會發育成果實。' }
  ];
  /* 種子傳播(進階拖曳題) */
  D.SEED_SPREAD = [
    { n:'蒲公英', e:'🌬', how:'wind',   why:'有毛毛的降落傘,靠風飄走。' },
    { n:'林投果', e:'🥥', how:'water',  why:'果實能浮在海上,順著洋流漂到別的海岸。' },
    { n:'鬼針草', e:'🌾', how:'animal', why:'有小勾子,黏在動物身上被帶走。' },
    { n:'楓樹翅果', e:'🍁', how:'wind', why:'像螺旋槳一樣旋轉,靠風飛遠。' },
    { n:'野莓',   e:'🍓', how:'animal', why:'被鳥吃掉後,種子隨糞便到別處發芽。' },
    { n:'蓮子',   e:'🪷', how:'water',  why:'蓮蓬會漂在水上,種子隨水流散開。' }
  ];
  D.SPREAD_BINS = [ {k:'wind', n:'風傳', e:'💨'}, {k:'water', n:'水傳', e:'💧'}, {k:'animal', n:'動物傳', e:'🐦'} ];

  /* 生火:三要素與滅火情境 */
  D.FIRE_ITEMS = [
    { k:'tinder', n:'火種(乾草)', e:'🌾', slot:'fuel',  why:'可燃物' },
    { k:'wood',   n:'木柴',       e:'🪵', slot:'fuel',  why:'可燃物' },
    { k:'air',    n:'扇風',       e:'🪭', slot:'air',   why:'助燃物(空氣中的氧氣)' },
    { k:'spark',  n:'摩擦生熱',   e:'✨', slot:'heat',  why:'溫度(達到燃點)' },
    { k:'stone',  n:'濕石頭',     e:'🪨', slot:null,    why:'不會燒,也不助燃' },
    { k:'water',  n:'一桶水',     e:'🪣', slot:null,    why:'降溫、隔絕空氣,是滅火用的' }
  ];
  D.FIRE_SLOTS = [ {k:'fuel', n:'可燃物', e:'🪵', d:'燒得起來的東西'}, {k:'air', n:'助燃物', e:'💨', d:'讓火持續燒的空氣'}, {k:'heat', n:'溫度', e:'🌡', d:'達到燃點的熱'} ];
  D.EXTINGUISH = [
    { q:'鍋子裡的油突然燒起來了!該怎麼辦?', o:['蓋上鍋蓋','倒水下去','用嘴吹'], a:0, why:'蓋鍋蓋隔絕空氣(助燃物);油鍋倒水會噴濺更危險。' },
    { q:'營火旁的乾草燒起來了,最快的方法?', o:['蓋沙子','搧風','再丟木頭'], a:0, why:'沙子把火和空氣隔開,火就熄了。' },
    { q:'想讓營火熄滅,最好移除哪一個?', o:['把燃料撥開分散','繼續對著火堆用力搧風','在火堆上面蓋一層乾葉子'], a:0, why:'沒有可燃物,火就燒不下去。' },
    { q:'紙和木頭,哪一個先燒起來?', o:['紙','木頭','一樣快'], a:0, why:'紙比較薄、燃點低,先達到燃點。' }
  ];

  /* ── 題庫(三～六年級自然,格式沿用 q/o/a/why;★ v1.24.0 老師:採集題庫擴充到 200 題,主題＝採集各種有用的自然資源,不必與當前採集物有關;出題順序由 minigame_index.html 的 islQuizPick 控制=第一輪照本表順序 200 題不重複出完,第二輪起依 seed(uid|actId|輪次) 重新洗牌,選項每題即時打亂) ── */
  D.QUIZ = D.QUIZ || {};   /* ★ v1.1.0 改為不覆蓋(上方已放 P2 題庫) */
  D.QUIZ.gather = [
    { q:'植物的哪個部位負責從土裡吸收水分?', o:['根','葉','花','果實'], a:0, why:'根上有細細的根毛,能把土壤裡的水和養分吸進來。' },
    { q:'葉子是綠色的,是因為含有什麼?', o:['葉綠素','是因為葉子裡面含有糖分','是因為葉子裡面含有鹽分','是因為葉子裡面含有水分'], a:0, why:'葉綠素會吸收陽光,是植物製造養分的關鍵。' },
    { q:'植物行光合作用需要陽光、水,還有什麼?', o:['二氧化碳','還需要空氣裡的氧氣才行','還需要空氣裡的氮氣才行','需要肥沃濕潤的泥土才行'], a:0, why:'植物吸收二氧化碳製造養分,同時放出氧氣。' },
    { q:'植物的莖主要的工作是什麼?', o:['運送水分與養分','負責行光合作用來製造養分','負責從土壤裡吸收各種水分','負責把種子傳播到別的地方'], a:0, why:'莖裡面有維管束,像水管一樣把水和養分送到全身。' },
    { q:'花最重要的功能是什麼?', o:['繁殖後代','行光合作用','吸收水分','儲存養分'], a:0, why:'花授粉之後才會結成果實和種子。' },
    { q:'果實最主要的功能是什麼?', o:['保護並幫助傳播種子','吸收土壤裡的水分和各種養分','行光合作用,製造氧氣供人呼吸','把植物整株牢牢固定在土地上'], a:0, why:'果實包住種子,還能吸引動物幫忙把種子帶到遠方。' },
    { q:'下列哪一種我們吃的是「根」?', o:['胡蘿蔔','蘋果','高麗菜','玉米'], a:0, why:'胡蘿蔔吃的是把養分儲存起來的根。' },
    { q:'下列哪一種我們吃的是「莖」?', o:['馬鈴薯','我們吃的其實是它的葉子部位','我們吃的其實是它的果實部位','我們吃的其實是它的種子部位'], a:0, why:'馬鈴薯是長在地下的塊莖,不是根。' },
    { q:'下列哪一種我們吃的是「葉」?', o:['高麗菜','我們吃的其實是它的根部','我們吃的其實是它的莖部','我們吃的其實是它的果實'], a:0, why:'高麗菜是一層一層包起來的葉子。' },
    { q:'下列哪一種我們吃的是「花」?', o:['花椰菜','我們吃的其實是它的嫩芽部位','我們吃的其實是它的鱗莖部位','我們吃的其實是它的根部'], a:0, why:'花椰菜吃的是還沒開的花苞。' },
    { q:'採集野菜時,為什麼不要把整株連根拔起?', o:['留下根就能再長出新葉,以後還採得到','根上面沾滿了泥土,清洗起來非常麻煩','根長得又深又硬,整株拔起來很不容易','根帶著苦味,連根一起煮起來會變難吃'], a:0, why:'留根等於留下明年的收成,這是永續採集的基本原則。' },
    { q:'植物的莖葉會朝哪個方向生長?', o:['朝向光源','背對光源','一律向下','隨機亂長'], a:0, why:'這叫向光性,能讓葉子接到更多陽光。' },
    { q:'仙人掌的葉子變成刺,主要是為了什麼?', o:['減少水分散失','嚇走動物','比較漂亮','加強光合作用'], a:0, why:'沙漠缺水,針狀的葉子蒸散面積小,可以省水。' },
    { q:'水生植物的葉子常常又大又扁,浮在水面上,主要是為了?', o:['接到更多陽光並幫助呼吸','純粹是為了讓葉子看起來比較好看','浮在水面上可以擋住水裡的魚群','讓整片葉子的重量變得比較重一些'], a:0, why:'浮葉能曬到太陽,葉子背面的氣孔也方便交換空氣。' },
    { q:'採集嫩葉當野菜,通常哪個部位最嫩?', o:['莖的頂端新長出來的芽','是最靠近地面的那一圈老葉','是已經開始轉黃的那些葉子','是已經開過花之後的枝條'], a:0, why:'頂芽是最近才長出來的,纖維還沒變硬。' },
    { q:'咸豐草(鬼針草)的種子靠什麼傳播?', o:['黏在動物身上被帶走','完全靠風,把種子輕輕吹到遠方','跟著雨水,順著水流漂到別處','成熟之後自己彈開,把種子彈出去'], a:0, why:'它的種子有倒鉤,會勾住毛髮和衣服。' },
    { q:'蒲公英的種子靠什麼傳播?', o:['風','水','動物','彈力'], a:0, why:'冠毛像小降落傘,風一吹就飄很遠。' },
    { q:'海邊的林投果能漂到別的島上,是因為?', o:['果實輕、外皮防水會浮','林投果本身相當有份量、非常重','林投果會像魚一樣自己游過去','林投果身上長著像鳥一樣的翅膀'], a:0, why:'靠海水傳播的果實通常纖維多、能浮又耐鹽。' },
    { q:'鳳仙花的種子成熟時會怎麼傳播?', o:['果莢彈開把種子彈出去','完全依靠風,把種子輕輕吹到遠方','跟著雨水一起,順著水流漂到別處','靠螞蟻一顆一顆把種子搬運到別處'], a:0, why:'這叫彈力傳播,碰一下就啪地彈開。' },
    { q:'被鳥吃掉的果實,種子最後通常會?', o:['隨糞便排出,落在別的地方發芽','留在鳥的胃裡,慢慢發芽長成小樹','進到鳥的身體以後就完全消失不見','被鳥的身體吸收,變成鳥身上的羽毛'], a:0, why:'很多種子外殼很硬,不會被消化,還會得到一份天然肥料。' },
    { q:'種子要發芽,一定需要的三個條件是?', o:['水、空氣、適當的溫度','需要陽光、肥料,還有微風','需要肥料、土壤,加上陽光','需要有風、有陽光和聲音'], a:0, why:'多數種子發芽不必見光,但一定要水、空氣和合適溫度。' },
    { q:'為什麼種子外面通常包著硬硬的外皮?', o:['保護裡面的胚,避免乾掉或受傷','外皮的主要作用是增加種子的重量','外皮可以讓種子吃起來味道更香甜','外皮能幫種子進行光合作用來生長'], a:0, why:'種皮是種子的盔甲,等條件合適才會裂開。' },
    { q:'採集種子留著來年種,最好挑什麼樣的?', o:['成熟飽滿、沒有蟲蛀的','外皮還很青綠、尚未成熟的種子','已經被蟲咬過一口的那些種子','挑選當中顆粒最小最輕的種子'], a:0, why:'飽滿的種子養分足,發芽率比較高。' },
    { q:'採下來的種子要保存,最好放在?', o:['陰涼乾燥的地方','潮濕悶熱的地方','泡在水裡','太陽下直曬'], a:0, why:'受潮會發霉,太熱會讓種子失去活力。' },
    { q:'在荒島上,同一片野菜地連續天天採光,最可能的後果是?', o:['這片野菜會越來越少甚至消失','這片野菜反而會因此長得更快更多','這片野菜的葉子會因此變得更大片','天天採光對這片野菜完全沒有影響'], a:0, why:'採集要輪流換地方,讓植物有時間恢復。' },
    { q:'樹幹橫切面一圈一圈的紋路叫什麼?', o:['年輪','樹皮','葉脈','根毛'], a:0, why:'溫帶樹木每年大約長一圈,數年輪就知道樹齡。' },
    { q:'年輪比較寬的那一年,通常代表?', o:['雨水和陽光充足,長得快','那一年的天氣特別非常寒冷','那一年完全都曬不到陽光','那一年這棵樹生了一場病'], a:0, why:'生長條件好的年份,木頭長得多,年輪就寬。' },
    { q:'木材可以浮在水面上,是因為?', o:['木材的密度比水小','是因為木材本身相當有份量','是因為木材質地非常堅硬','是因為木材帶有特別的顏色'], a:0, why:'密度比水小的東西就會浮起來,所以能做木筏。' },
    { q:'剛砍下來的「生材」不適合馬上拿來蓋房子,主要原因是?', o:['含水量高,乾了會收縮變形','生材的顏色不好看,蓋起來不美觀','生材摸起來很輕,結構強度不夠','生材本身完全沒辦法拿來當柴火燒'], a:0, why:'木材要先陰乾,等水分散掉尺寸才穩定。' },
    { q:'用斧頭砍樹時,手握在斧柄尾端比較省力,這是因為?', o:['施力臂變長,槓桿比較省力','握在尾端之後,斧頭本身會變得更重','握在尾端之後,木頭會突然變得比較軟','握在尾端之後,手臂的力氣會憑空變大'], a:0, why:'槓桿原理:施力臂越長越省力。' },
    { q:'砍樹前先在樹幹兩側各砍一個缺口,主要目的是?', o:['控制樹倒下的方向,比較安全','先砍缺口可以讓這棵樹長得更快一點','先砍缺口能增加最後能取得的木材量','先砍缺口能讓樹皮變得比較容易剝下'], a:0, why:'先下的缺口決定倒向,能避開人和建築。' },
    { q:'同樣粗細的木頭,「硬木」和「軟木」相比通常?', o:['硬木比較重、比較耐用','其實硬木摸起來反而比較輕','兩種木頭的性質完全一模一樣','軟木一定會比硬木更加耐用'], a:0, why:'硬木密度高,適合做工具柄和樑柱。' },
    { q:'樹皮對樹木最主要的功用是?', o:['保護樹幹、減少水分散失與病蟲害','進行光合作用,替整棵樹製造出養分','從空氣中吸收水分,再送到樹根那裡','撐住樹枝的重量,樹枝才不會被壓斷'], a:0, why:'樹皮像皮膚,環狀剝光一圈樹就會死。' },
    { q:'在森林裡撿拾「枯枝」當柴火,最大的好處是?', o:['不必砍活樹,而且枯枝比較乾好燒','枯枝拿在手上,比新砍的樹枝還要重','枯枝表面比較粗糙,看起來比較漂亮','枯枝摸起來有黏液,其實帶著一點毒'], a:0, why:'含水量低的乾柴才容易點燃、煙也少。' },
    { q:'木炭比木柴更適合長時間烹煮,主要是因為?', o:['木炭燃燒溫度穩定、煙少','木炭這種材料,價格通常比較便宜','木炭拿在手上,重量比木柴還要輕','木炭比木柴更耐燒,不會很快燒完'], a:0, why:'木材悶燒去掉水分和雜質後就變成木炭。' },
    { q:'竹子長得快又中空,最適合拿來做什麼?', o:['水管、容器與支架','拿來磨成一把鋒利的石斧','拿來當作釣魚用的鉛錘','拿來當成生火用的火種石'], a:0, why:'中空又輕又直,是最好用的天然管材。' },
    { q:'採收竹筍最好的時機是?', o:['剛冒出地面不久、還很嫩的時候','等它已經完全長成一根竹子之後','等到竹子已經開花結果以後再採收','要專門挑寒冷會下雪的季節去採收'], a:0, why:'冒出太久的筍纖維變老,就不好吃了。' },
    { q:'為什麼漂流木常常比新砍的木頭好點燃?', o:['它已經被太陽曬乾,含水量低','它裡面含有油脂,點火的時候比較滑','它是最近才被沖上岸的,材質比較新','它比一般木頭重,搬起來特別有份量'], a:0, why:'不過泡過海水的漂流木含鹽,燃燒會有刺鼻味。' },
    { q:'鋸木頭時,順著木紋鋸和橫著木紋鋸,哪一種比較費力?', o:['橫著木紋鋸比較費力','其實是順著木紋鋸比較費力','兩種鋸法花的力氣完全一樣','要看當天的天氣狀況才能決定'], a:0, why:'橫斷要切斷纖維,順紋只是把纖維分開。' },
    { q:'木頭要做成堅固的木板,通常會先?', o:['把樹幹鋸成板材再陰乾壓平','直接把整根木頭拿去泡在水裡','木頭還沒鋸開就先拿去用火燒','把整根木頭直接埋進土裡等待'], a:0, why:'陰乾能讓水分慢慢散失,比較不會裂開。' },
    { q:'植物的「纖維」主要存在哪個部位,可以拿來搓繩子?', o:['莖或葉的維管束部分','開得五顏六色、吸引昆蟲的花瓣','吃起來甜甜軟軟、多汁的果肉部分','包在種子最裡面那一層胚的部分'], a:0, why:'維管束的纖維長又韌,是天然繩索的來源。' },
    { q:'把植物纖維搓成繩子時,為什麼要「扭轉」再合股?', o:['扭轉增加摩擦力,合股後更不容易散開','扭轉之後繩子看起來比較整齊也比較好看','扭轉可以讓繩子變短,收納時比較方便','扭轉會把纖維裡的水擠出來,繩子就變輕'], a:0, why:'兩股反向合起來會互相咬住,強度大增。' },
    { q:'要取得長又韌的纖維,通常會把植物莖泡在水裡一段時間,這叫?', o:['泡製脫膠,讓不要的組織腐爛剝落','漂白,把莖裡的顏色泡到變淡變白','染色,讓水裡的顏色慢慢吃進纖維','發酵成酒,讓莖裡的糖分變成酒精'], a:0, why:'軟組織爛掉後,剩下的就是好用的長纖維。' },
    { q:'林投的長葉子最適合拿來做什麼?', o:['編織蓆子、籃子與屋頂','直接拿來當三餐吃的主食','曬乾當作生火用的火種','敲一敲拿來做石器工具'], a:0, why:'葉緣有刺要先去掉,曬軟後就很好編。' },
    { q:'編織前把植物葉子先曬到半乾,主要原因是?', o:['減少日後收縮,編好才不會鬆掉','曬過之後顏色會變深,編出來更好看','曬過之後重量會增加,編起來更牢固','曬過之後味道會變香,聞起來更好吃'], a:0, why:'太濕的材料乾掉會縮,編織品就會鬆散變形。' },
    { q:'月桃的葉子在台灣常被拿來做什麼?', o:['包粽子、鋪蒸籠','拿來搓成一條堅固耐用的繩子','曬乾之後拿去燒成木炭使用','切成小段拿來當作釣魚的餌'], a:0, why:'月桃葉有香氣又耐熱,是傳統的天然包材。' },
    { q:'香蕉的假莖剝開後,可以取得什麼有用的材料?', o:['長纖維,能搓成繩子','可以燒出品質很好、耐燒的木炭','可以刮出黏稠、能點火用的樹脂','可以取出白白的、能調味的鹽巴'], a:0, why:'蕉麻類的纖維強韌又耐水,常用來做繩索。' },
    { q:'要做一張能承重的吊床,繩子最重要的性質是?', o:['抗拉強度大、不易斷','顏色鮮豔','很有彈性會一直伸長','很細很輕'], a:0, why:'承重看的是拉不斷的能力,太會延伸反而危險。' },
    { q:'藤本植物(如黃藤)為什麼常被拿來編籃子?', o:['又長又柔軟,泡水後可以彎曲','質地非常堅硬,完全沒辦法彎曲','放著不用管,自己就會變成籃子形狀','帶有天然的毒性,可以順便防蟲蛀'], a:0, why:'藤條泡水變軟,乾了又硬,定型後很耐用。' },
    { q:'天然纖維做的繩子泡水後通常會?', o:['吸水變重,強度可能下降','泡了水之後,繩子反而會變得更輕','泡水前後,繩子的狀態完全不受影響','泡了水以後,繩子會自動變長兩倍'], a:0, why:'所以繩索用完要晾乾,才不會發霉腐爛。' },
    { q:'要判斷一條自製繩子夠不夠牢,最合理的做法是?', o:['先用比預期更大的力量測試一次','不管三七二十一,直接拿來吊起重物','光用眼睛看繩子的顏色深淺來判斷','湊近聞一聞繩子的味道來判斷牢不牢'], a:0, why:'先在安全的地方試拉,是使用前必要的檢查。' },
    { q:'植物染色時,常加入明礬等「媒染劑」,目的是?', o:['讓顏色更牢固不易褪色','讓染好的布變得比較厚實','讓染好的布聞起來很香','讓染好的布碰到火不會燒'], a:0, why:'媒染劑能幫助色素牢牢附著在纖維上。' },
    { q:'棉花可以紡紗,用的是植物的哪一部分?', o:['種子上的細毛','是埋在土裡吸收養分的根部','是進行光合作用的葉子部分','是包在最外層保護樹幹的皮'], a:0, why:'棉纖維其實是包在種子外面的表皮毛。' },
    { q:'採集樹皮纖維時,為什麼不可以整圈剝下來?', o:['環狀剝皮會切斷輸送管道,樹會枯死','剝一整圈之後,樹皮的切口會慢慢變黑','整圈剝下來的纖維會比較短,不好使用','整圈的傷口會散發氣味,把蟲子引過來'], a:0, why:'只縱向取一部分,樹才有機會癒合活下來。' },
    { q:'用葉子編成屋頂時,由下往上一層層疊,主要目的是?', o:['讓雨水順著層層往下流,不會滲進屋內','這樣排起來比較整齊,屋頂看起來比較美','這樣可以少用一些葉子,把材料省下來','這樣屋頂會變重,風再大也不會被吹跑'], a:0, why:'像魚鱗一樣重疊,才能真正防雨。' },
    { q:'下列哪一種材料最適合當「引火的火種」?', o:['乾燥的細草絮或棕櫚纖維','剛從樹上摘下來、還帶著水分的綠葉','外表濕答答、還沒曬乾的一片樹皮','隨手撿起的一顆普通石頭'], a:0, why:'火種要細、乾、鬆,才容易被火星點燃。' },
    { q:'要把粗的植物纖維變細變軟,常用的方法是?', o:['用木棒反覆敲打','把整把纖維丟進油裡浸泡','直接放進火堆裡烤一烤','在纖維表面均勻撒上一層鹽'], a:0, why:'敲打能把纖維束打散,變成可以搓捻的細絲。' },
    { q:'在野外撿到一段看起來很堅固的木頭,要做工具柄前應先?', o:['檢查有沒有裂縫或蟲蛀','什麼都不檢查,直接就拿來使用','先拿去泡在水裡整整一天','在木頭表面塗上厚厚的泥巴'], a:0, why:'有裂縫的木頭在出力時可能突然斷裂,很危險。' },
    { q:'為什麼取用樹脂(松脂)可以幫助生火?', o:['樹脂是可燃的油性物質,容易點燃又耐燒','樹脂其實是樹吸上來的水,沾濕了更好點','樹脂碰到火會先降低溫度,火才能燒得更久','樹脂本身不會燃燒,只是把火固定在木頭'], a:0, why:'松脂沾在火種上,即使有點潮濕也點得著。' },
    { q:'採集蘆葦或芒草的桿子,最適合做什麼?', o:['編蓆子、做箭桿或屋頂材料','打造斧頭的刃口,用來砍倒大樹','磨成鋒利的石刀,用來切割東西','彎成堅固的魚鉤,用來釣大魚'], a:0, why:'中空又直的桿子輕巧好加工。' },
    { q:'大片的葉子在野外最實用的用途之一是?', o:['當臨時容器或雨具','劈開曬乾之後拿來當柴火主力','撕成細條之後拿來當作繩索','敲一敲拿來當作石器的材料'], a:0, why:'厚而不易破的葉子折一折就能盛水。' },
    { q:'採集植物做材料時,先「少量試用」的理由是?', o:['確認材料合用,避免浪費一大片資源','這樣做會讓工作慢下來,比較不會太累','先試一點點可以增加難度,比較好玩','其實沒有理由,一次全部採完也一樣'], a:0, why:'先試再大量採,是野外資源管理的好習慣。' },
    { q:'下列哪一種情況最適合大量採收草類纖維?', o:['植株成熟、還沒開始腐爛時','選在草才剛剛冒出新芽的時候','選在草開花結果、快要枯黃腐爛時','特地挑颳風下大雨的那一天'], a:0, why:'成熟時纖維最長最強,腐爛後就沒有強度了。' },
    { q:'把繩子的末端用火稍微燒一下或綁緊,目的是?', o:['防止末端鬆散開來','燒過之後可以讓繩子變得更長','燒過之後會增加繩子的重量','燒過之後繩子的顏色會改變'], a:0, why:'收尾處理能大幅延長繩子的壽命。' },
    { q:'在森林裡採集時,背著寬口的籃子而不是袋子,好處是?', o:['東西不容易被壓壞,也方便隨手放進去','籃子比布袋輕很多,背起來完全不覺得重','籃子比布袋便宜,壞掉了也能隨時再編','籃子比布袋防水,下雨天裡面完全不會濕'], a:0, why:'硬殼的籃子能保護果實和嫩葉不被壓爛。' },
    { q:'為什麼採集到的材料最好分類存放?', o:['避免潮的乾的混在一起發霉,也好找','分類整齊之後,同樣的空間能放更多','分開放之後,材料的重量會變得比較輕','其實沒有必要,全部堆在一起也一樣'], a:0, why:'分類保存能大幅減少浪費。' },
    { q:'木頭的接合處用繩子綁時,「十字纏繞」比隨便繞好,因為?', o:['受力平均、比較不會鬆脫','纏成十字形,綁起來的速度比較快','纏成十字形,可以省下不少繩子','纏成十字形,看起來比較整齊好看'], a:0, why:'傳統的綁紮法是靠交叉纏繞把兩根木頭鎖住。' },
    { q:'要判斷一棵樹是不是已經枯死,最可靠的觀察是?', o:['樹皮剝落、樹枝乾脆易折且沒有新芽','樹幹長得特別粗,比旁邊的樹都還要粗','這棵樹長得非常高,高過周圍所有的樹','樹上的葉子還是綠的,而且長得很茂密'], a:0, why:'枯木適合當柴,但也可能不穩,砍伐要小心。' },
    { q:'下列哪一項是「可再生」的自然資源?', o:['樹木','石油','鐵礦','煤炭'], a:0, why:'樹木可以再種再長,礦物和化石燃料則用完就沒了。' },
    { q:'採集時遵守「只取需要的量」,最重要的理由是?', o:['讓資源有時間恢復,以後還能繼續採','這樣採起來比較累,才算是認真工作','留一點下來,別人就採不到自己贏了','其實沒有什麼理由,想採多少都可以'], a:0, why:'永續利用的核心就是不把資源一次用光。' },
    { q:'把採到的材料立刻做記號或記錄地點,好處是?', o:['下次能更快找到同樣的資源','做了記號之後,材料的數量會變多','做了記號之後,材料會變得比較輕','做記號單純只是好玩,沒有別的好處'], a:0, why:'野外記錄是很重要的科學習慣。' },
    { q:'在野外取水,下列哪一種來源通常最乾淨?', o:['山壁流出的泉水','靜止的水窪','靠近營地的水溝','海水'], a:0, why:'流動又剛從地下冒出的水,受污染的機會最小。' },
    { q:'野外取到的水即使看起來很清,為什麼還是要煮沸?', o:['清澈的水仍可能含有看不見的細菌','煮過的水喝起來比較順口也比較甘','水煮過以後會變甜,喝起來比較舒服','水煮過以後體積變多,可以喝比較久'], a:0, why:'微生物用肉眼看不見,加熱才能殺死。' },
    { q:'把水煮沸消毒,一般要維持沸騰多久比較保險?', o:['至少一分鐘以上','一秒就好','只要冒泡就關火','不用沸騰'], a:0, why:'持續沸騰才能確保大部分病原被殺死。' },
    { q:'用沙子、小石子和木炭層層堆疊做的簡易濾水器,木炭的作用是?', o:['吸附異味和部分雜質','木炭主要的作用是增加整體重量','木炭能讓濾出來的水變得更甜','木炭能把水裡所有細菌統統殺死'], a:0, why:'木炭表面有很多孔洞,能吸附雜質,但不能取代煮沸。' },
    { q:'簡易濾水器由上到下的順序,最合理的是?', o:['粗石子在上、細沙在下','細沙在上、粗石子在下','全部用細沙','全部用大石頭'], a:0, why:'先擋大顆粒再過濾細顆粒,濾層才不會馬上堵住。' },
    { q:'海水不能直接喝,主要原因是?', o:['鹽分太高,喝了反而更缺水','海水的溫度太冰,喝下去容易感冒','海水帶著濃濃的魚腥味,喝了會想吐','海水的顏色看起來不太對勁,不能喝'], a:0, why:'身體排掉多餘的鹽會用掉更多水分。' },
    { q:'利用太陽把海水變成淡水,靠的是什麼原理?', o:['蒸發後凝結,鹽留在原處','用細密的布把海水裡的鹽粒過濾掉','把海水放進冰塊裡冷凍讓鹽分離開','把海水拿去燃燒讓鹽分被燒掉不見'], a:0, why:'水會蒸發,鹽不會,這就是蒸餾。' },
    { q:'在地上挖坑、蓋透明布、中央壓一顆石頭的「太陽能蒸餾器」,水會?', o:['蒸發後在布上凝結,順著往中央滴下','直接蒸發到空氣裡不見,什麼也不剩','往下滲進土裡,被泥土整個都吸收掉','在布底下結成冰,等太陽下山才融化'], a:0, why:'溫差讓水氣在薄膜下方凝成水珠再集中滴落。' },
    { q:'清晨在葉子上收集露水,利用的是什麼現象?', o:['空氣中的水氣遇冷凝結','是植物在流汗,把水分排到葉子表面','是昨天晚上下的雨,還沒完全流走','是地底下的地下水,慢慢往上冒出'], a:0, why:'夜間地表降溫,水氣凝結成露。' },
    { q:'下雨時收集雨水,最合適的容器口形狀是?', o:['開口大而淺的容器','開口非常小的一支細長瓶子','整個完全密封起來的箱子','底部破了一個洞的舊桶子'], a:0, why:'承接面積越大,收到的雨水越多。' },
    { q:'竹筒剖半可以做成引水的水道,是利用竹子的什麼特性?', o:['中空且節與節之間不漏水','竹子拿在手上,比同樣粗的木頭還重','竹子在黑暗中會發出微微的亮光','竹子的莖裡含有讓人中毒的成分'], a:0, why:'去掉竹節就成了一條天然水管。' },
    { q:'要把水從高處引到低處,不需要任何動力,是因為?', o:['水會因重力往低處流','是因為水會自己找到路走','是因為水的重量比空氣還輕','是因為水本身帶有磁性'], a:0, why:'只要一路往下有坡度,水就會自己流。' },
    { q:'虹吸管能把水從容器裡引出來,前提是?', o:['出水口要比水面低','出水口要比水面高','管子要很短','水要很熱'], a:0, why:'靠高度差產生的壓力差把水抽出來。' },
    { q:'靠近河流的下游取水,通常比上游髒,原因是?', o:['沿途會匯入更多泥沙和污染','下游的水流量,其實比上游還要少','下游的水溫,通常會比上游還要冷','下游那一段河道,通常沒有魚可看'], a:0, why:'所以取水盡量往上游走。' },
    { q:'在營地附近挖井時,為什麼廁所要離水源很遠?', o:['避免污水滲入地下污染水源','廁所離得遠一點,走過去比較好走','廁所離得遠一點,附近會比較涼快','其實沒有特別的理由,純粹是習慣'], a:0, why:'污染物會隨地下水移動,距離是最基本的保護。' },
    { q:'水裡有泥沙時,先「靜置沉澱」再取上層的水,利用的是?', o:['泥沙比水重會沉到底部','泥沙放久了會自己慢慢蒸發','泥沙碰到水就會整個溶解掉','泥沙其實比水還輕,會浮起來'], a:0, why:'沉澱是過濾前很有效的第一步。' },
    { q:'野外的水如果有很重的異味或油光,應該?', o:['不要飲用,另找水源','先簡單煮一下,煮過就能喝','加一點鹽進去調味後再喝','用布隨便過濾一次就可以喝'], a:0, why:'煮沸殺得死細菌,卻去不掉化學污染。' },
    { q:'裝水的容器用完後倒扣晾乾,主要是為了?', o:['避免殘水滋生細菌與發霉','倒扣著晾乾,看起來比較整齊好看','倒扣晾乾之後,容器會變得更堅硬','倒扣晾乾可以順便增加容器的容量'], a:0, why:'保持乾燥是容器保養的關鍵。' },
    { q:'岩石依成因主要分成三大類,下列何者正確?', o:['火成岩、沉積岩、變質岩','黑岩、白岩、灰岩三大類','硬岩、軟岩、中岩三大類','海岩、山岩、河岩三大類'], a:0, why:'這是地球科學最基本的岩石分類。' },
    { q:'岩漿冷卻凝固形成的岩石叫什麼?', o:['火成岩','沉積岩','變質岩','化石岩'], a:0, why:'冷卻速度快慢會影響結晶顆粒的大小。' },
    { q:'由泥沙一層層堆積壓實形成的岩石是?', o:['沉積岩','火成岩','花崗岩','玄武岩'], a:0, why:'沉積岩常有明顯的層理,也最容易找到化石。' },
    { q:'化石最常在哪一類岩石中被發現?', o:['沉積岩','火成岩','變質岩','玻璃'], a:0, why:'只有慢慢堆積的環境才保得住生物遺骸。' },
    { q:'要把石頭敲成有鋒利邊緣的石器,最適合選哪一種石材?', o:['質地細密、敲擊會產生貝殼狀斷口的石頭','顆粒鬆散、用手一搓就會掉下沙的砂岩塊','摸起來軟軟的、曬乾之後就會裂開的泥球','表面已經風化、一敲就會層層剝落的石片'], a:0, why:'燧石之類的石材斷口鋒利,是石器時代的首選。' },
    { q:'敲擊石頭做石器時,一定要注意什麼安全事項?', o:['保護眼睛,避免碎片飛濺','要躲到光線很暗的地方進行敲擊','敲擊的時候絕對不可以戴手套','要對著旁邊的人練習瞄準敲擊'], a:0, why:'飛石碎片非常銳利,護目是第一要務。' },
    { q:'磨製石斧比敲製石斧更費工,但好處是?', o:['刀刃更平整耐用,不易崩裂','磨出來的石斧,拿在手上比較輕','磨製的步驟比敲製還要快、還省工','磨出來的石斧材料成本比較便宜'], a:0, why:'新石器時代的磨製技術讓工具壽命大幅延長。' },
    { q:'河床上的鵝卵石為什麼大多是圓的?', o:['被水流長期搬運磨去稜角','這種石頭本來天生長出來就是圓的','是被太陽長期曝曬之後曬成圓形','是被河裡的動物一顆一顆咬成圓形'], a:0, why:'搬運距離越遠,石頭通常越圓越小。' },
    { q:'要判斷兩種礦物誰比較硬,最簡單的野外方法是?', o:['互相刮刮看,刮傷對方的比較硬','放在手上比比看,比較重的那個比較硬','看顏色深淺,顏色比較深的那個比較硬','比大小,體積比較大的那一顆比較硬'], a:0, why:'這就是莫氏硬度的刮痕比較法。' },
    { q:'鐵礦石要變成可用的鐵,必須經過什麼過程?', o:['高溫冶煉把鐵從礦石中還原出來','用大量的水反覆沖洗,把泥沙洗乾淨','放在太陽底下曬乾,水分蒸發就好','用石頭把礦石敲碎,敲得夠細就能用'], a:0, why:'冶煉需要高溫和還原劑,通常是木炭。' },
    { q:'石灰岩遇到酸會冒泡,是因為產生了什麼氣體?', o:['二氧化碳','冒出來的其實是氧氣','冒出來的其實是氫氣','冒出來的其實是氮氣'], a:0, why:'碳酸鈣和酸反應會放出二氧化碳。' },
    { q:'鐘乳石和石筍是怎麼形成的?', o:['含碳酸鈣的水滴長年沉積','是地底下的火山噴發出來堆積的','是很久以前的人特地雕刻出來的','是洞裡的動物一點一點堆積出來的'], a:0, why:'一滴一滴累積上千年才長幾公分。' },
    { q:'玄武岩在台灣澎湖常見的特殊外形是?', o:['柱狀節理','常見的外形是一顆顆圓球狀','常見的外形是像樹枝一樣分岔','常見的外形是一片一片的薄片'], a:0, why:'熔岩冷卻收縮時裂開,形成六角柱。' },
    { q:'大理岩是由哪一種岩石變質而來?', o:['石灰岩','花崗岩','玄武岩','砂岩'], a:0, why:'高溫高壓讓石灰岩重新結晶就成了大理岩。' },
    { q:'台灣東部太魯閣峽谷主要的岩石是?', o:['大理岩','玄武岩','砂岩','頁岩'], a:0, why:'堅硬的大理岩加上河流下切,才形成深峻的峽谷。' },
    { q:'採集石材時挑選「沒有裂縫」的石頭,原因是?', o:['有裂縫的石頭受力時容易整塊碎掉','裂縫裡跑進水氣之後,石頭就會生鏽','有裂縫的石頭重量比較重,搬起來費力','裂縫會讓石頭的顏色看起來髒髒的'], a:0, why:'結構完整的石頭才安全耐用。' },
    { q:'石頭圍成的爐灶要避免使用溪邊「含水的石頭」,因為?', o:['內部水分受熱膨脹可能使石頭爆裂','石頭碰到火會先融化,流得到處都是','溪邊的石頭帶著腥味,加熱後會發臭','石頭裡的水被烤乾以後,整顆會變輕'], a:0, why:'封閉孔隙中的水變成蒸氣,壓力會把石頭崩開。' },
    { q:'砂子的主要成分通常是?', o:['石英','鐵','鹽','木頭'], a:0, why:'石英很硬又耐風化,所以在沙灘上大量留下來。' },
    { q:'黏土可以拿來做陶器,是因為它有什麼特性?', o:['加水後可塑,燒過之後變硬','黏土天生質地就非常堅硬耐用','黏土加水之後會微微發出亮光','黏土碰到水之後很快就會溶解'], a:0, why:'陶土在高溫下產生變化,永久定型。' },
    { q:'土壤中最適合植物生長的通常是?', o:['富含腐植質、排水又保水的壤土','顆粒粗大、水一澆就全部漏光的純沙','又細又黏、下過雨會積水的純黏土','幾乎都是小石子、不含養分的石礫'], a:0, why:'壤土兼具通氣、保水和養分。' },
    { q:'落葉堆積腐爛後變成腐植質,對土壤的好處是?', o:['增加養分並改善土壤結構','腐植質會讓整片土壤變得又乾又硬','腐植質會讓土壤變酸到無法耕種','其實腐植質對土壤沒有任何好處'], a:0, why:'分解者把落葉變成植物能吸收的養分。' },
    { q:'堆肥需要哪些條件才會順利分解?', o:['空氣、水分和適當溫度','要完全密封起來,不能透空氣','材料要保持完全乾燥的狀態','要把堆肥整個放進冰箱冷藏'], a:0, why:'好氧分解需要翻堆通氣,才不會發臭。' },
    { q:'蚯蚓對土壤最大的貢獻是?', o:['鑽洞讓土壤通氣,排遺又能增加養分','牠把土裡的害蟲和蟲卵全部吃得乾乾淨淨','牠在土裡呼吸時會製造氧氣給植物的根','牠能把空氣中的氮固定下來變成肥料'], a:0, why:'蚯蚓被稱為大地的犁。' },
    { q:'採集後把落葉鋪回地面(覆蓋),主要好處是?', o:['保濕、抑制雜草並慢慢補充養分','把土壓得更緊實,地面才不會鬆軟','吸引更多蟲子過來,土裡就熱鬧了','反射更多陽光,讓植物照到更多光'], a:0, why:'覆蓋層像替土壤蓋被子。' },
    { q:'野外採集菇類,最安全的原則是?', o:['不確定的一律不採不吃','要挑顏色鮮豔的才不能吃','只要被蟲咬過的就代表安全','只要拿去煮過就一定安全'], a:0, why:'有些劇毒菇煮不壞,也照樣有蟲吃。' },
    { q:'菇類在生態系中扮演的角色主要是?', o:['分解者,把枯枝落葉分解回土壤','生產者,靠著陽光自己製造養分','消費者,專門吃別的動物來維生','掠食者,會主動獵捕小型的昆蟲'], a:0, why:'真菌和細菌一起讓物質循環得以完成。' },
    { q:'菇類不能自己行光合作用,因為它?', o:['沒有葉綠素','是因為菇類完全沒有根部','是因為菇類體內缺乏水分','是因為菇類的體型太小了'], a:0, why:'所以真菌得靠分解現成的有機物過活。' },
    { q:'木耳、香菇這類真菌喜歡什麼環境?', o:['陰涼潮濕、有腐木的地方','整天曝曬在太陽下的乾燥岩石','鹹度很高、充滿鹽分的海水裡','又乾又熱、四處是沙子的沙漠'], a:0, why:'所以雨後的林下是尋找食用菌的時機。' },
    { q:'台灣的螢光蕈會發光,這種現象稱為?', o:['生物發光','光合作用','反射陽光','燃燒'], a:0, why:'體內的化學反應把化學能轉成光能。' },
    { q:'食物發霉了,最正確的處理是?', o:['整個丟棄不要吃','把發霉部分切掉吃剩下的','煮過再吃','曬乾再吃'], a:0, why:'看不見的菌絲和毒素早已擴散到整塊食物。' },
    { q:'把食物曬乾可以保存比較久,原因是?', o:['水分少,細菌和黴菌不容易繁殖','太陽底下曝曬,能把所有的蟲都曬死','曬乾之後的食物,重量反而會變重','食物曬乾以後,吃起來會變得比較甜'], a:0, why:'脫水是最古老也最有效的保存法之一。' },
    { q:'用鹽醃漬保存食物的原理是?', o:['高濃度的鹽讓微生物脫水而無法繁殖','鹽灑上去之後,會讓食物慢慢被加熱變熟','鹽可以把食物上所有的病毒都殺光光','鹽灑上去之後,會讓食物的含水量增加'], a:0, why:'滲透壓把微生物體內的水分吸走。' },
    { q:'海水曬鹽的原理是?', o:['水分蒸發後鹽結晶留下','鹽粒其實會自己慢慢浮上水面','鹽粒是被細密的布慢慢過濾出來','鹽粒本身比水重,會慢慢往下沉'], a:0, why:'日曬鹽田就是一層層的蒸發池。' },
    { q:'退潮時最適合到潮間帶採集,是因為?', o:['原本被海水覆蓋的地方露出來','退潮的時候海水比平常還要更深','退潮時海浪特別大,容易沖上東西','退潮時太陽比較熱,生物會跑出來'], a:0, why:'但一定要注意漲潮時間,避免被困住。' },
    { q:'在潮間帶採集時最重要的安全注意事項是?', o:['注意漲潮時間與腳下濕滑','穿著寬鬆的拖鞋走起來比較方便','一個人單獨去採集動作比較快','特地挑晚上出發,因為比較涼快'], a:0, why:'海邊意外多半發生在忽略潮汐的時候。' },
    { q:'海藻在海裡扮演的角色主要是?', o:['生產者,行光合作用並提供氧氣','分解者,把海裡的屍體分解乾淨','掠食者,會捕捉小魚和浮游生物','寄生者,吸附在大魚身上吸養分'], a:0, why:'海藻是海洋食物網的基礎之一。' },
    { q:'採海藻時把固定在岩石上的部分留下,好處是?', o:['它還能再長出新的藻體','留下固定的部分,比較容易採下來','留下固定的部分,吃起來比較好吃','留下固定的部分,搬起來比較輕鬆'], a:0, why:'只採上段等於留下再生的能力。' },
    { q:'在海邊撿到空的貝殼,最適合拿來做什麼?', o:['容器、刮刀或裝飾','劈開曬乾之後,拿來當柴火燒','磨得又細又長,拿來搓成繩子','敲碎磨成粉,拿來當水泥使用'], a:0, why:'貝殼邊緣磨利後是很好用的刮削工具。' },
    { q:'貝殼的主要成分和石灰岩相同,是?', o:['碳酸鈣','主要成分其實是鐵','主要成分其實是矽','主要成分其實是鹽'], a:0, why:'所以燒過的貝殼也能做成石灰。' },
    { q:'撿拾漂流木前要先檢查什麼?', o:['有沒有釘子、繩索或腐爛','先看看木頭的顏色深不深、好不好看','先湊近聞一聞木頭有沒有特別的味道','先量一量木頭的長度到底夠不夠用'], a:0, why:'海漂物常夾帶危險物品,處理要小心。' },
    { q:'海邊的沙灘地形常隨季節改變,主要的作用力是?', o:['海浪與潮流的搬運','是地底下發生地震所造成的','是各種動物在沙灘上挖洞造成的','是沙灘上的植物生長所造成的'], a:0, why:'冬夏浪況不同,沙灘會變胖變瘦。' },
    { q:'珊瑚礁看起來像石頭,其實是?', o:['珊瑚蟲分泌的碳酸鈣骨骼堆積而成','海底的岩漿冷卻凝固後形成的岩石','一種會開花結果、長在海裡的植物','很久以前的人在海底建造堆疊出來的'], a:0, why:'活珊瑚是動物,採集會破壞整個生態系。' },
    { q:'為什麼不應該採集活珊瑚?', o:['它生長極慢,是許多海洋生物的家','它非常重,搬運起來實在相當不方便','它會咬人,靠近的時候很容易受傷','它一點用處也沒有,撿回去也是浪費'], a:0, why:'珊瑚礁孕育了大約四分之一的海洋物種。' },
    { q:'在海邊撿到的東西沾了海水,使用前最好?', o:['用淡水沖洗並晾乾,避免鹽分腐蝕','直接拿來使用,沾到海水也沒有關係','繼續泡在海水裡,免得乾掉之後變脆','在表面塗上一層油,把海水鎖在裡面'], a:0, why:'殘留的鹽會加速金屬生鏽、也讓木頭發霉。' },
    { q:'台灣常見的陸蟹會在特定季節集體到海邊,主要是為了?', o:['把卵釋放到海裡繁殖','沿路尋找食物,順便換個環境','海邊比較涼,躲避炎熱的太陽','準備遷徙到比較溫暖的地方過冬'], a:0, why:'所以那段期間要特別避免干擾與路殺。' },
    { q:'採集海邊資源時遵守「不採小、不採懷卵」的原則,是為了?', o:['讓族群能持續繁衍','這樣採起來會比平常還要更順手','懷卵的個體吃起來反而比較美味','這樣做能讓帶回去的重量減輕一些'], a:0, why:'留下未成熟與懷卵個體,資源才不會枯竭。' },
    { q:'要在沙灘上找到淡水,最可能的地點是?', o:['靠近陸地、沙丘後方地勢較低處','海浪不停拍打、經常被打濕的地方','露出水面、佈滿礁石的岩岸地帶','整片沙灘裡地勢最高的那座沙丘頂'], a:0, why:'雨水下滲後會浮在較重的海水之上。' },
    { q:'海邊的植物常有厚厚的葉子或蠟質表面,是為了?', o:['減少水分散失並抵抗鹽分','厚厚的表面是特地用來吸引昆蟲','葉子變厚是為了增加整體的重量','讓葉子行光合作用的速度更快'], a:0, why:'這是耐鹽耐風的海濱植物典型構造。' },
    { q:'在礁岩上行走時穿防滑鞋,主要是因為?', o:['岩石上的藻類非常濕滑','礁岩被太陽曬過,摸起來非常燙','礁岩的質地偏軟,踩下去會凹陷','礁岩上常帶著一些讓人不舒服的毒'], a:0, why:'滑倒加上尖銳的礁岩,是常見的受傷原因。' },
    { q:'台灣特有的「台灣萍蓬草」生長在什麼環境?', o:['水池或濕地','是生長在高山上的岩壁縫隙','是生長在乾燥缺水的沙漠裡','是生長在鹹鹹的海水裡面'], a:0, why:'它是台灣特有的水生植物,對水質很敏感。' },
    { q:'台灣的「艾草」自古被拿來做什麼?', o:['驅蟲、做草仔粿與泡澡','是拿來釀酒時最主要的原料','曬乾之後拿來搓成一條條的繩子','敲一敲拿來當作石器的材料'], a:0, why:'端午掛艾草是台灣常見的民俗。' },
    { q:'台灣原住民常用的「小米」屬於哪一類作物?', o:['禾本科的穀類','是屬於豆類的一種農作物','是屬於根莖類的一種作物','是屬於水果類的一種作物'], a:0, why:'小米耐旱,是山田燒墾的重要作物。' },
    { q:'台灣的「構樹」樹皮自古被拿來做什麼?', o:['製作樹皮布','拿去燒成一塊塊的木炭','拿來當作釀酒的原料','敲一敲拿來做石器工具'], a:0, why:'南島民族的樹皮布文化和構樹關係密切。' },
    { q:'台灣的「樟樹」最有名的產物是?', o:['樟腦','橡膠','蜂蜜','棉花'], a:0, why:'日治時期台灣樟腦產量曾居世界第一。' },
    { q:'台灣的「月桃」屬於哪一類植物?', o:['薑科','禾本科','豆科','蕨類'], a:0, why:'月桃的葉鞘曬乾後可以編蓆編籃。' },
    { q:'台灣的「林投」常生長在什麼地方?', o:['海岸沙地','高山針葉林','水田','洞穴'], a:0, why:'它耐鹽耐風,是重要的海岸防風植物。' },
    { q:'台灣的「苦花魚」(鯝魚)喜歡生活在?', o:['乾淨清涼的溪流中上游','河流注入大海、鹹淡水交會的出海口','水流不動、堆滿爛泥巴的水池底部','水很深、光線很暗的湖泊最深處'], a:0, why:'牠會刮食石頭上的藻類,是溪流健康的指標。' },
    { q:'台灣的「環頸雉」主要在哪裡活動?', o:['草生地與農田','主要活動範圍是深深的海底','主要活動範圍是高山的雪地','主要活動範圍是密閉的樹洞裡'], a:0, why:'牠是台灣特有亞種,棲地減少讓數量下降。' },
    { q:'台灣的「長鬃山羊」是唯一的野生什麼動物?', o:['牛科動物','貓科動物','犬科動物','猴科動物'], a:0, why:'牠能在陡峭岩壁上行走,是台灣特有亞種。' },
    { q:'台灣的「領角鴞」屬於什麼鳥類?', o:['夜行性猛禽','水鳥','候鳥中的雁鴨','走禽'], a:0, why:'牠們晚上獵捕鼠類,是農田的好幫手。' },
    { q:'台灣的「歐亞水獺」目前主要分布在?', o:['金門','台北市區','蘭嶼','玉山山頂'], a:0, why:'台灣本島的水獺已幾乎消失,金門是最後據點。' },
    { q:'溪流中出現大量「藻類暴長」,通常代表?', o:['水中養分過多,可能受到污染','這條溪流的水質其實非常乾淨清澈','這條溪流目前的水溫太低,藻類喜歡','這條溪流的水流速度太快,藻類卡住'], a:0, why:'優養化會讓水中氧氣被耗盡。' },
    { q:'生態系中的「生產者」指的是?', o:['能自己製造養分的綠色植物與藻類','專門靠吃植物維生長大的草食性動物','負責把動植物屍體慢慢分解掉的細菌','會主動獵捕其他動物來吃的肉食動物'], a:0, why:'生產者是所有食物鏈的起點。' },
    { q:'食物鏈中,能量從一階傳到下一階時通常?', o:['大部分損失掉,只有少部分被利用','完全保留下來,一點一滴都不會減少','反而會增加,越上層的能量就越多','完全不會改變,每一階的能量都一樣'], a:0, why:'所以越上層的消費者數量越少。' },
    { q:'外來種入侵對本地生態最大的威脅是?', o:['競爭資源或捕食本地物種,破壞原有平衡','會讓島上的風景變得好看、物種更加豐富','會製造出比本地植物更多的氧氣給大家用','其實對本地原有的生態完全沒有任何影響'], a:0, why:'缺乏天敵的外來種常常大量繁殖。' },
    { q:'採集野外植物時發現是保育類,應該?', o:['不採集,只觀察或拍照記錄','反正只採一點點,應該沒什麼關係','看到就整片全部採光帶回營地','挖起來移植到自己的營地裡養'], a:0, why:'保育類動植物受法律保護,採集是違法的。' },
    { q:'生物多樣性越高的環境,通常?', o:['越穩定、越能承受環境變化','反而越容易在小小的變化下就崩潰','裡面能生存的生物種類反而越少','環境的健康狀況通常反而比較不好'], a:0, why:'多樣性像分散風險,環境抵抗力更強。' },
    { q:'在荒島上發現不認識的鮮豔漿果,應該?', o:['不要吃,先找確定可食的食物','看到紅色的漿果,就可以放心吃下','看到黃色的漿果,吃起來一定安全','漿果長得越漂亮,通常代表越安全'], a:0, why:'顏色和毒性沒有固定關係,不認識就不吃。' },
    { q:'野外辨識植物時,最可靠的做法是?', o:['綜合葉、莖、花、果與生長環境一起判斷','只要把葉子的形狀看清楚,就能完全確定是哪種','只要聞一聞味道,馬上就分辨得出來是哪一種','只要看清楚花和果實的顏色,就一定不會認錯'], a:0, why:'單一特徵常常會誤判成相似的有毒植物。' },
    { q:'觸摸到不認識的植物汁液後應該?', o:['盡快用清水沖洗,避免接觸眼睛','隨便用手抹一抹,擦掉就沒事了','放到嘴裡舔一舔,嚐嚐是什麼味道','塗抹在另一塊皮膚上,測試看看'], a:0, why:'有些植物汁液具刺激性,會造成灼傷或過敏。' },
    { q:'採集時穿長袖長褲的主要理由是?', o:['避免割傷、蟲咬與植物刺激','穿起來比較保暖,不容易著涼感冒','長袖長褲穿起來,看起來比較好看','長袖長褲的布料通常比較輕、透氣'], a:0, why:'適當的裝備是野外安全的第一層防護。' },
    { q:'搬開石頭或倒木採集時,正確的姿勢是?', o:['從遠離自己的一側掀開','直接把手伸進石頭底下的縫隙','把臉湊近貼著石頭仔細看','抬起腳直接把石頭踢開'], a:0, why:'把石頭當成盾牌,避免驚動底下的蛇或蜂。' },
    { q:'在森林中判斷方向,比較可靠的方式是?', o:['用指北針並搭配地形地圖','只憑樹幹上長的青苔位置來判斷','只看樹枝生長的方向來判斷','完全憑直覺感覺,用猜的決定'], a:0, why:'青苔只受濕度影響,不能當作可靠的方位指標。' },
    { q:'蜂蜜是蜜蜂由什麼製造的?', o:['花蜜','花粉','樹汁','露水'], a:0, why:'蜜蜂把花蜜帶回巢,經過酵素轉化和脫水才成蜜。' },
    { q:'蜂蜜能長期保存不腐壞,主要是因為?', o:['含水量低、糖分高,微生物不易生長','蜜蜂會在蜂蜜裡加入天然的防腐成分','蜂蜜採收之後都經過了高溫殺菌處理','只要把罐子密封好,放多久都不會壞'], a:0, why:'高糖環境的滲透壓讓細菌無法繁殖。' },
    { q:'採蜂蜜時用煙霧,原因是?', o:['煙會讓蜜蜂較不具攻擊性','煙霧噴過去可以直接殺死蜜蜂','煙霧的作用是讓蜂蜜變得更甜','煙霧主要是用來照亮蜂巢內部'], a:0, why:'但仍要穿防護裝備,不可徒手取蜜。' },
    { q:'蜜蜂對人類農業最大的貢獻是?', o:['幫農作物授粉','蜜蜂主要的貢獻是製造木材','蜜蜂主要的貢獻是吃掉雜草','蜜蜂主要的貢獻是幫忙鬆土'], a:0, why:'許多果樹的收成都依賴昆蟲授粉。' },
    { q:'鳥類的羽毛具有保暖效果,主要因為?', o:['羽絨中間困住了大量空氣','羽毛本身摸起來相當有份量、很重','羽毛的表面碰到熱源會自己發熱','羽毛表面帶著一層天然的油,防水'], a:0, why:'靜止的空氣是很好的隔熱層。' },
    { q:'採集鳥蛋是不被允許的行為,主要理由是?', o:['會直接減少野生鳥類的族群數量','野鳥的蛋腥味很重,其實一點都不好吃','鳥蛋又重又佔空間,帶回營地很麻煩','鳥蛋放不了幾天就會壞掉,帶回也浪費'], a:0, why:'許多野生鳥類受法律保護。' },
    { q:'動物的骨頭在野外可以拿來做什麼?', o:['磨成針、魚鉤或刮刀','劈成小段,拿來當柴火的主力','磨得細細長長,拿來搓成繩子','挖空之後,拿來盛裝水或食物'], a:0, why:'骨器堅韌好磨,是史前重要的工具材料。' },
    { q:'獸皮要變成耐用的皮革,必須經過什麼處理?', o:['刮除脂肪並鞣製','只要拿去曬乾就可以直接使用','直接拿去泡在鹹鹹的海水裡','拿去用火烤到表面焦黑就好'], a:0, why:'未鞣製的皮會腐爛發臭,乾了又硬又脆。' },
    { q:'在野外保存肉類,最實用的方法之一是?', o:['切薄片煙燻或曬成肉乾','直接整塊肉挖坑埋進土裡保存','把整塊肉泡在冰涼的溪水裡','切成一整塊放在太陽下曝曬'], a:0, why:'脫水加煙燻能同時抑制細菌和蟲。' },
    { q:'蛋白質來源在荒島上除了魚類,還可以考慮?', o:['貝類與可食用的昆蟲','撿拾河邊或海邊常見的普通石頭','採集各種植物寬大翠綠的葉子','直接舀一瓢鹹鹹的海水來補充'], a:0, why:'許多文化都把昆蟲當作重要蛋白質來源。' },
    { q:'釣魚時魚鉤上的「倒鉤」作用是?', o:['讓魚上鉤後不容易脫落','倒鉤的作用,是讓魚鉤變得比較重','倒鉤的作用,是讓魚鉤看起來比較亮','倒鉤的作用,是不讓魚感覺到痛'], a:0, why:'但也會讓放生的魚受傷較重。' },
    { q:'用陷阱捕獵時,每天檢查陷阱的原因是?', o:['避免動物長時間受苦,也免得獵物腐壞','每天去看比較好玩,順便在森林裡散步','每天去看陷阱會抓到更多獵物,數量變多','其實沒有理由,隔幾天再去看也完全一樣'], a:0, why:'負責任地使用陷阱是基本的野外倫理。' },
    { q:'槓桿原理中,支點越靠近重物,會?', o:['越省力','越費力','沒有差別','重物變重'], a:0, why:'撬動大石頭時,支點要盡量靠近石頭。' },
    { q:'用滑輪把重物往上拉,定滑輪的主要好處是?', o:['改變施力方向,可以往下拉','定滑輪可以讓拉起重物的力氣減半','定滑輪會讓被拉起的重物變得更重','定滑輪能讓拉繩子移動的距離變短'], a:0, why:'動滑輪才省力,定滑輪只改變方向。' },
    { q:'斜面(斜坡)可以幫忙搬重物,是因為?', o:['用比較小的力,走比較長的距離','東西放到斜坡上,重量就會變得比較輕','斜坡表面特別光滑,摩擦力完全消失','走上斜坡的時候,重力會突然消失不見'], a:0, why:'省力但不省功,這是機械的基本原則。' },
    { q:'在泥地上搬運重物時,底下墊圓木會比較輕鬆,因為?', o:['滾動摩擦力比滑動摩擦力小','圓木自己會推著整個物體往前走','東西墊上圓木之後,重量就會變輕','墊上圓木之後,下面的泥土會變硬'], a:0, why:'這也是輪子發明的原理。' },
    { q:'刀刃磨得越薄越利,是因為?', o:['受力面積變小,壓力變大','刀刃越磨越薄,整把刀會跟著變重','刀刃越磨越薄,刀身材質會變得比較軟','刀刃越磨越薄,切東西時的摩擦力變大'], a:0, why:'同樣的力集中在更小的面積,就更容易切開材料。' },
    { q:'在濕滑的地面搬運時,增加鞋底的粗糙度可以?', o:['增加摩擦力,比較不會滑倒','讓鞋子連同身體的重量一起減少','讓走路搬運的速度變得更快一些','反而讓鞋底和地面之間更容易打滑'], a:0, why:'摩擦力是我們能行走的關鍵。' },
    { q:'把採集到的重物背在背上而不是提在手上,好處是?', o:['重心靠近身體,比較省力也比較穩','揹在背上看起來比較帥氣、比較威風','揹在背上之後,東西的重量就會變輕','揹著走路的速度,會比提著快上許多'], a:0, why:'重心越靠近身體軸線,負擔越小。' },
    { q:'背負重物時,腰帶把重量轉移到臀部的好處是?', o:['讓強壯的腿部肌肉分擔,肩膀比較不痠','腰帶扣緊之後整個背包的重量就真的變輕','腰帶可以撐開背包,讓它多裝一些東西','腰帶讓背和背包留出空隙,背起來涼快'], a:0, why:'登山背包的腰帶就是為此設計。' },
    { q:'採集大量資源時,分成多趟搬運比一次搬完好,因為?', o:['降低受傷風險,也比較不會弄壞物品','多走幾趟比較好玩,路上還能看風景','分成幾趟其實比一次搬完還要快一些','分批搬可以省下時間,早一點回營地'], a:0, why:'安全比速度重要。' },
    { q:'在野外辨識可食植物,「少量試吃法」為什麼仍然危險?', o:['有些毒素少量就會造成嚴重傷害','一種一種慢慢試,要花掉非常多時間','每次都要先洗再試,步驟很多很麻煩','摘來摘去會把手弄得髒兮兮又黏黏的'], a:0, why:'所以最好的策略仍是只吃確定認識的植物。' },
    { q:'採集時記錄「日期與地點」,對以後最大的幫助是?', o:['掌握不同季節的資源分布','把日期地點寫上去,筆記本會變厚一點','記錄這些純粹是為了打發無聊的時間','記錄日期地點對以後完全沒有幫助'], a:0, why:'野外資源有明顯的季節性。' },
    { q:'很多果實在特定季節才成熟,這和什麼因素關係最大?', o:['日照長度與氣溫變化','和當地是否發生地震有很大關係','和天上月亮目前的形狀有關係','和當時吹的是哪個方向的風有關'], a:0, why:'植物靠環境訊號決定開花結果的時機。' },
    { q:'春天適合採集嫩芽野菜,主要因為?', o:['氣溫回升,植物大量長出新芽','春天是一年裡雨水下得最少的季節','春天白天最短、天黑得特別早','春天草叢裡的蟲子數量是最多的'], a:0, why:'季節決定了能採到什麼。' },
    { q:'下雨過後最適合採集哪一類資源?', o:['菇類等真菌','乾燥的火種','曬乾的海鹽','風乾的木材'], a:0, why:'潮濕的環境會讓菌類大量冒出。' },
    { q:'颱風過後海邊常出現大量漂流木,是因為?', o:['強風豪雨把山區的木頭沖到海裡再漂上岸','海邊的樹被風吹倒後自己走到沙灘上排好','海水裡的礦物質慢慢凝結成了木頭的樣子','海裡的動物把木頭一根一根搬到岸上堆著'], a:0, why:'颱風同時帶來資源與危險,撿拾要注意安全。' },
    { q:'為什麼許多地方規定禁漁期?', o:['讓魚類在繁殖季節能順利產卵','禁漁期主要是為了讓漁民多休息','禁漁期能讓附近的海水變得更乾淨','其實沒有什麼特別的原因,只是規定'], a:0, why:'保護繁殖期是資源永續的關鍵手段。' },
    { q:'「永續利用」自然資源的意思是?', o:['使用的速度不超過資源恢復的速度','盡量多採一些,趁還有的時候先拿到手','完全不去使用,讓資源自己留在原地','只給島上少數幾個人使用,別人不能拿'], a:0, why:'這樣資源才能一直用下去。' },
    { q:'回收利用海邊撿到的塑膠垃圾,對環境的意義是?', o:['減少污染並讓廢棄物變成有用的材料','把垃圾集中起來,島上的垃圾總量會變多','撿走塑膠之後,海水會變得比原來更鹹','做起來很辛苦,對環境其實沒什麼意義'], a:0, why:'海洋廢棄物是全球嚴重的環境問題。' },
    { q:'塑膠在自然環境中不易分解,會造成什麼問題?', o:['碎成微塑膠被生物吃下,進入食物鏈','很快就會爛掉,變成植物需要的肥料','混進土裡之後,會讓土壤變得更肥沃','泡在水裡久了,反而會把水質變乾淨'], a:0, why:'微塑膠最後可能回到人類的餐桌。' },
    { q:'在野外把果核或種子隨手留在原地,可能帶來的好處是?', o:['有機會長出新的植株','隨手留下會讓周圍地面變得又髒又亂','留在原地反而會吸引更多蚊蟲聚集','留在原地其實完全沒有任何好處'], a:0, why:'不過外來種的種子就不該隨意散播。' },
    { q:'採集工作結束後把營火完全澆熄,理由是?', o:['避免死灰復燃引起森林火災','把火澆熄之後,營火看起來比較好看','把火澆熄可以省下不少木柴不用燒','把火澆熄能讓周圍的地面變得比較涼'], a:0, why:'看不到火焰不代表沒有餘燼。' },
    { q:'在野外「無痕山林」的核心精神是?', o:['把帶去的東西帶回來,盡量不留下痕跡','盡量多採一些東西回去,才不會白跑一趟','在山上蓋一間小木屋,留下來當作紀念','在石頭或樹幹上刻字,證明自己來過這裡'], a:0, why:'尊重環境,讓下一個人看到同樣的美景。' },
    { q:'觀察一個地方能不能長期採集,最該注意的是?', o:['資源再生的速度與目前的數量','這個地方的風景漂不漂亮、好不好看','這個地方距離營地遠不遠、方不方便','這個地方有沒有樹蔭可以遮陽休息'], a:0, why:'先觀察再決定採多少,是負責任的採集。' },
    { q:'同一種植物在不同季節的「可用部位」可能不同,例如?', o:['春天採嫩芽,秋天採種子','不管哪個季節,永遠只能採根部','一整年當中只能採到花這個部位','規定只有在冬天才可以進行採集'], a:0, why:'了解植物的生活史,才能物盡其用。' },
    { q:'下列哪一種行為最符合永續採集的原則?', o:['分散在不同區域少量採集','把整片區域的資源一次採光','專挑最稀有難得的那幾種來採','連根一起拔起,方便一次帶走'], a:0, why:'分散採集能讓每塊區域都有恢復的時間。' },
    { q:'科學觀察記錄時,「畫圖」比只用文字描述的好處是?', o:['能記下形狀與比例等不易用文字說清楚的特徵','畫圖比寫字快得多,可以省下很多做記錄的時間','畫圖比較省紙,同一張紙能記下更多次的觀察結果','畫圖比寫字有趣得多,做記錄時比較不會覺得無聊'], a:0, why:'圖文並用是博物學家的傳統方法。' },
    { q:'竹筍其實是竹子的哪個部位提早採收?', o:['莖(嫩莖)','根(地下的根)','葉(嫩葉子)','花(花苞)'], a:0, why:'竹筍是竹子還沒長高的嫩莖,老了就會變成堅硬的竹竿。' },
    { q:'洋蔥可以吃的部分主要是植物的哪個構造?', o:['鱗莖(層層包住的葉基部)','根(長在土裡的粗壯主根)','花苞(還沒開放的花)','果實(裡面包著種子)'], a:0, why:'洋蔥是由層層肥厚的葉基部包成的鱗莖,不是根也不是果實。' },
    { q:'地瓜(甘藷)吃的部分是植物的哪個構造?', o:['塊根','塊莖','鱗莖','球莖'], a:0, why:'地瓜是根部膨大儲存養分形成的塊根,馬鈴薯才是塊莖。' },
    { q:'松樹、杉木這類「針葉樹」的葉子有什麼特徵?', o:['細長如針,表面有蠟質減少水分散失','葉片寬大扁平,方便吸收更多陽光','葉子在秋天一定會變紅然後落下','完全沒有葉綠素,靠莖行光合作用'], a:0, why:'針狀葉能減少水分蒸散,許多針葉樹能耐乾旱寒冷。' },
    { q:'台灣低海拔很多樹全年都不落葉,稱為什麼?', o:['常綠樹','落葉樹','針葉樹','蕨類植物'], a:0, why:'常綠樹的葉子分批汰換,所以整年看起來都是綠的。' },
    { q:'蕨類植物是靠什麼來繁殖後代,而不是種子?', o:['孢子','花粉','果實','鱗莖'], a:0, why:'蕨類葉背常有一點一點的孢子囊,成熟後會釋放孢子。' },
    { q:'觀察樹葉時,葉脈呈現一條主脈往兩側分支像羽毛狀,這種葉脈稱為?', o:['羽狀脈','平行脈','網狀輻射脈','沒有名稱的亂脈'], a:0, why:'榕樹、芒果葉常見羽狀脈,主脈粗直、側脈斜出。' },
    { q:'竹子、稻米這類植物的葉脈通常是什麼樣子?', o:['葉脈互相平行,不太分岔','葉脈像網子一樣交錯','完全看不到葉脈','只有一條葉脈貫穿全葉'], a:0, why:'單子葉植物(如竹、稻、玉米)葉脈多為平行脈。' },
    { q:'荸薺(馬蹄)可以吃的部分是植物的哪個構造?', o:['球莖','根','花苞','種子'], a:0, why:'荸薺是埋在泥裡儲存養分膨大的球莖,削皮後清脆可食。' },
    { q:'葉片上有許多微小的小孔,負責讓植物與外界交換氣體,叫做什麼?', o:['氣孔','根毛','導管','維管束'], a:0, why:'氣孔多半長在葉背,能開合來調節水分散失與氣體交換。' },
    { q:'有些種子需要先經過一段寒冷的冬天才會發芽,這種現象稱為什麼?', o:['需要「越冬」才能打破休眠','完全不需要任何特殊條件','只要曬過太陽就一定能發芽','只要泡過鹽水就一定能發芽'], a:0, why:'天然的低溫能刺激種子打破休眠,確保在對的季節發芽。' },
    { q:'有些植物的種子靠螞蟻搬運傳播,種子外面通常帶有螞蟻喜歡的什麼構造?', o:['油質體(像小點心一樣)','翅膀(讓種子乘風飛行)','鉤刺(能勾住動物毛皮)','絨毛(像蒲公英的冠毛)'], a:0, why:'螞蟻搬走種子取食油質體,順便幫忙把種子傳播到別的地方。' },
    { q:'像蘭花這類種子小小的、數量多達幾百萬顆的植物,主要靠什麼優勢提高存活機會?', o:['數量多,即使大部分沒發芽仍有機會存活','種子小,代表完全不需要陽光就能發芽','種子小,代表這種植物完全不會開花','種子小,代表這種植物只能活一年'], a:0, why:'「以量取勝」是很多植物面對高失敗率環境的生存策略。' },
    { q:'植物學上「果實」和「種子」的差別是?', o:['果實包住種子,種子在果實裡面','果實和種子其實是完全相同的東西','種子比果實大很多,果實比種子小很多','果實只出現在草本植物,種子只出現在木本植物'], a:0, why:'例如蘋果是果實,裡面的籽才是種子。' },
    { q:'有些種子能在土壤裡沉睡好幾年,等環境條件對了才發芽,這種機制稱為什麼?', o:['土壤種子庫','種子中毒','種子睡眠病','種子石化'], a:0, why:'土壤種子庫是森林能在火災或砍伐後自然恢復的重要原因之一。' },
    { q:'台灣二葉松的毬果種子上帶有一片翅膀,主要作用是什麼?', o:['讓種子飄浮滑翔,飛得更遠','讓種子變得更重,才能穩穩落地','讓種子可以防水,能夠浮在水面','讓種子擁有保護色,不被鳥發現'], a:0, why:'翅果構造能拉長飄浮的時間與距離,讓種子傳播得更遠。' },
    { q:'種子裡的胚乳或子葉儲存的養分,主要用途是什麼?', o:['提供幼苗發芽初期生長所需的養分','讓種子的顏色變得更加鮮豔','讓動物覺得種子比較好吃','讓種子變得比較容易被踩碎'], a:0, why:'發芽初期還沒有葉子行光合作用,必須先靠自己儲存的養分。' },
    { q:'颱風或土石流過後裸露的坡地,通常最先長出的是哪一類植物?', o:['先驅植物(如構樹、山黃麻等)','已經長得又高又粗壯的大樹','完全不會有任何植物生長','只有水生植物能夠存活'], a:0, why:'先驅植物生長快速、種子容易傳播,能率先在裸地立足,為後續植物創造陰涼環境。' },
    { q:'挑選要砍伐的樹木時,為什麼要避開還很年輕、正在開花結果的樹?', o:['讓牠繼續留著結種子,森林才能持續更新','年輕的樹木其實木質特別堅硬耐用','年輕的樹木其實根本沒有辦法燃燒','完全沒有任何理由,單純是傳統習慣'], a:0, why:'留著還在繁殖的樹,才能讓森林持續有新的種子來源。' },
    { q:'砍伐樹木時,為什麼盡量選擇「疏伐」(挑著砍)而不是整片砍光?', o:['讓森林保留樹冠遮蔭,土壤不容易流失','疏伐可以讓木材賣得比較貴','整片砍光比較省力氣、比較快','疏伐這樣做完全沒有任何差別'], a:0, why:'保留部分樹木能維持林地遮蔭與根系固土,避免土石崩塌。' },
    { q:'觀察一棵倒下的樹的根系範圍,大致可以推測什麼?', o:['原本樹冠與地下根系大致對應的範圍','這棵樹曾經被閃電打過幾次','這棵樹曾經在水裡泡過幾年','這棵樹的年紀等於樹皮的層數'], a:0, why:'樹根的分布範圍通常和樹冠差不多大,是樹木用來吸收水分養分與固定自身的構造。' },
    { q:'剛砍下來的生木拿來當柴火燒,常常會冒出很多濃煙,主要原因是什麼?', o:['含水量高,燃燒不完全容易冒濃煙','生木完全沒有辦法點燃','生木燒起來的溫度會太高太危險','生木一定帶有毒性,燒了對人不好'], a:0, why:'生木要先風乾降低含水量,才能燒得旺又減少濃煙。' },
    { q:'竹子生長速度非常快,做為建材與工具材料相對永續,主要原因是什麼?', o:['再生速度快,取用後很快就能恢復','竹子比鋼鐵還要堅固耐用','竹子完全不會被蟲蛀或腐爛','竹子燃燒後不會產生任何煙'], a:0, why:'竹子數月就能長成,是很永續的天然材料來源。' },
    { q:'樹木的「邊材」(靠近樹皮的部分)與「心材」(樹幹中心)相比,通常哪一部分比較不耐腐朽?', o:['邊材','心材','兩者一樣耐腐朽','樹根比樹幹都更耐腐朽'], a:0, why:'邊材含水分與養分較多,容易被蟲蛀或腐朽,心材較緻密耐用。' },
    { q:'砍一棵樹之前,判斷它倒下方向最重要是觀察什麼?', o:['樹幹傾斜方向與樹冠重心','樹皮的顏色深淺','樹葉的形狀大小','樹木旁邊的石頭多不多'], a:0, why:'樹會往重心偏的方向倒下,誤判方向很容易發生危險。' },
    { q:'把木材放進密閉空間、缺氧悶燒後可以做成木炭,這樣做的好處是?', o:['燃燒更耐久、煙較少、火力穩定','木炭比原本的木柴還要重很多','木炭完全不會產生任何灰燼','木炭燒起來的味道會比較香甜'], a:0, why:'缺氧悶燒去除了水分與雜質,木炭燃燒更持久穩定。' },
    { q:'五節芒(菅芒)的桿子曬乾後,傳統上常被拿來搭建什麼?', o:['蓋屋頂(菅草厝)或掃把','磨成粉末後當成食物吃','榨成汁液拿來當飲料喝','當作醫生使用的藥用麻醉劑'], a:0, why:'早期台灣民居屋頂常用菅芒草搭建,俗稱菅草厝。' },
    { q:'苧麻在台灣傳統上主要被用來做什麼?', o:['取莖皮纖維紡織成布料或繩線','當作餐桌上常吃的蔬菜','拿來榨成油用來炒菜吃','曬乾以後直接拿來當柴火燒'], a:0, why:'苧麻莖皮的纖維強韌,是重要的天然紡織原料。' },
    { q:'山棕的葉鞘纖維(棕毛)曬乾後,傳統上可以編成什麼雨具?', o:['蓑衣','斗笠','雨傘','雨鞋'], a:0, why:'山棕的棕毛纖維防水耐用,是早期農民遮雨的重要材料。' },
    { q:'黃藤除了莖可以拿來編織,它的「藤心」還可以做什麼?', o:['可以食用,是原住民傳統野菜','可以拿來當作天然染料','可以拿來當作藥用麻醉劑','完全不能食用,有毒'], a:0, why:'藤心口感清脆微苦,是台灣原住民常見的野菜料理。' },
    { q:'在野外把兩條繩子接長,常用哪一種繩結最合適?', o:['接繩結(平結或漁人結)','蝴蝶結','死結(綁緊就無法解開)','完全不打結,直接綁在一起'], a:0, why:'接繩結能牢固地把兩條繩子接長,且需要時還能解開重複使用。' },
    { q:'台灣苗栗一帶著名的「大甲藺草」編織工藝,取用的是藺草的哪個部位?', o:['三角形的莖','寬大的葉片','細小的根部','鮮豔的花朵'], a:0, why:'大甲藺草的三角形莖曬乾後柔軟堅韌,是編織草蓆草帽的傳統材料。' },
    { q:'把竹筒裝滿水放在火上加熱可以拿來煮水,竹子卻不容易被燒焦,主要是因為?', o:['筒內的水持續吸熱,竹壁溫度不會超過燃點','竹子本身完全不會被火燒著','竹子裡面天生有一層防火塗層','這種做法其實會讓竹筒馬上燒起來'], a:0, why:'水的沸點只有100°C,遠低於竹子的燃點,水持續吸熱能保護竹壁不被燒穿。' },
    { q:'野外找水時,若看到蘆葦、燈心草等喜歡潮濕環境的植物茂密叢生,可以推測什麼?', o:['這附近地下水位可能較高,值得挖掘找水','這裡的土壤一定完全沒有任何水分','這些植物本身有毒,要盡量遠離','這附近一定完全沒有任何動物出沒'], a:0, why:'某些「指示植物」偏好生長在水分充足的地方,能幫助判斷挖井找水的位置。' },
    { q:'把透明塑膠袋套在茂密的樹枝上綁緊袋口曬太陽,一段時間後袋子內側會出現水珠,這是利用植物的什麼作用收集水分?', o:['蒸散作用,水氣從葉片散出被袋子收集','光合作用,把二氧化碳轉變成水','根部吸水後直接從樹枝滲出來','這只是空氣中的濕氣,和植物沒有關係'], a:0, why:'植物葉片持續蒸散水氣,密封的袋子能把這些水氣收集凝結成水珠。' },
    { q:'下雨時收集雨水的容器,使用前最好先怎麼處理?', o:['清洗乾淨,避免藏污納垢','完全不用清洗直接使用','裝滿之後才需要清洗','用完之後才清洗一次就好'], a:0, why:'容器不乾淨會讓收集到的雨水也跟著被污染。' },
    { q:'人體如果長時間缺乏乾淨的水分,最先可能出現什麼狀況?', o:['脫水、頭暈、注意力不集中','皮膚馬上變得更有光澤','體重立刻明顯增加','視力突然變得更清楚'], a:0, why:'缺水會影響身體代謝與腦部運作,是野外求生的重要風險。' },
    { q:'某些竹節或植物莖節裡儲存的水,野外求生時可以怎麼利用?', o:['小心切開,收集裡面乾淨的水分','完全不能喝,一定要丟掉','一定要先加鹽巴調味才能喝','要先放在太陽下曬乾之後才能喝'], a:0, why:'某些植物莖節內含水分,是野外找水的方法之一,但仍要謹慎辨識植物種類。' },
    { q:'在乾涸的河床或溪谷地面挖一個坑,靜置一段時間後坑底可能滲出的是什麼?', o:['伏流水(滲透在地表下的水)','海水倒灌上來的鹹水','完全不會有任何水滲出來','融化的冰塊形成的水'], a:0, why:'看似乾涸的河床下方,水可能仍在礫石間緩慢流動,稱為伏流水。' },
    { q:'在野外若沒有塑膠水壺,下列哪一種天然材料最適合暫時拿來裝水?', o:['大片不透水的葉子捲成杯狀,或挖空的竹筒','一整把乾燥的稻草綁成束,放在地上盛水','一塊吸水性很強的苔蘚,直接拿來裝水','一片薄薄的樹葉平放在地面上盛水'], a:0, why:'不透水的大葉片或竹筒能暫時盛裝水分,是就地取材的簡易容器。' },
    { q:'岩石在原地因為溫度變化、水分侵入、植物根系等作用逐漸破碎,這個過程稱為什麼?', o:['風化作用','侵蝕作用','沉積作用','變質作用'], a:0, why:'風化是岩石在原地被分解破碎,侵蝕則是碎屑被外力搬走,兩者不同。' },
    { q:'燧石(硬度高的石英岩)自古常被拿來做什麼工具?', o:['敲擊生火或製作銳利石刃','磨成粉末當作食物','當作天然染料使用','完全沒有任何實際用途'], a:0, why:'燧石質地堅硬易碎出銳利邊緣,敲擊鐵器也能產生火花,是傳統重要的工具石材。' },
    { q:'從地表往下挖,土壤通常會呈現不同的層次,最上面養分最豐富的一層稱為?', o:['表土層','心土層','母岩層','地心層'], a:0, why:'表土層含有最多腐植質與微生物,是植物根系主要吸收養分的地方。' },
    { q:'黏土質地的土壤和沙質土壤相比,排水速度通常如何?', o:['黏土排水較慢,容易積水','黏土排水速度比沙土還要快很多','兩種土壤的排水速度完全一樣','黏土完全不會吸收任何水分'], a:0, why:'黏土顆粒細小、孔隙少,水分不容易往下滲透,容易造成積水。' },
    { q:'要更準確地分辨兩種顏色相近的礦物,除了硬度之外,還可以觀察什麼?', o:['條痕(在無釉瓷板上刮出的粉末顏色)','礦物摸起來的溫度(用手握著感覺冷熱)','礦物放在水裡會不會浮起來(觀察浮沉)','礦物聞起來的味道(用鼻子聞氣味)'], a:0, why:'條痕顏色比礦物表面顏色更穩定,是野外簡易辨識礦物的方法之一。' },
    { q:'同樣是火成岩,岩漿冷卻速度快(如噴出地表)和冷卻速度慢(在地底深處)相比,形成的礦物結晶顆粒通常有什麼差異?', o:['冷卻越慢,結晶顆粒越大','冷卻速度和結晶顆粒大小沒有關係','冷卻越快,結晶顆粒反而越大','冷卻速度只會影響岩石的顏色'], a:0, why:'冷卻速度快沒有足夠時間讓礦物結晶長大,所以顆粒細小;冷卻慢則相反。' },
    { q:'除了蚯蚓,土壤裡的馬陸、蟎蟲等小型生物對土壤生態有什麼共同貢獻?', o:['協助分解有機物,幫助養分循環','會把土壤裡的種子全部吃光','會讓植物的根部逐漸腐爛','對土壤生態幾乎沒有任何影響'], a:0, why:'土壤是一個充滿分解者的小型生態系,牠們共同促進物質循環。' },
    { q:'觀察一個地區土壤顏色偏紅,通常和什麼有關?', o:['含有較多的鐵氧化物','代表這裡完全沒有養分','代表這裡曾經下過血雨','土壤的溫度特別高'], a:0, why:'台灣許多紅土是鐵、鋁氧化物經過長期風化累積形成的。' },
    { q:'民間常有一種說法「顏色鮮豔的菇一定有毒,顏色普通的就安全」,這種說法正確嗎?', o:['不正確,顏色不能作為判斷是否有毒的依據','正確,顏色鮮豔的菇類全部有毒','正確,只要是白色的菇類就一定安全','正確,菇傘越大就代表越安全無毒'], a:0, why:'有些顏色樸素的菇類毒性很強,有些鮮豔的菇卻可以食用,不能單憑顏色判斷。' },
    { q:'我們平常看到的菇傘(子實體),其實只是整個真菌生物的一小部分,大部分的菌絲體生長在哪裡?', o:['土壤或腐木內部,肉眼不容易看到','完全長在菇傘的正上方','漂浮在空氣中到處都是','只存在菇傘表面的薄膜裡'], a:0, why:'子實體是真菌用來繁殖散播孢子的構造,大部分菌絲網路都藏在基質裡面。' },
    { q:'要更準確地分辨菇類種類,可以把菇傘放在紙上一段時間,觀察掉下來的什麼?', o:['孢子印(孢子掉落形成的圖案顏色)','菇傘融化後留下的水漬','菇柄斷裂後流出的汁液顏色','紙張被菇傘壓出的痕跡形狀'], a:0, why:'不同種類的菇類孢子顏色不同,孢子印是輔助辨識菇類的工具之一(但仍不能單靠這個判斷是否有毒)。' },
    { q:'煙燻可以幫助食物保存得更久,主要是利用煙裡的什麼成分?', o:['煙中的化合物能抑制微生物並幫助脫水','煙可以讓食物瞬間變得更甜','煙可以讓食物增加額外的養分','煙可以讓食物的顏色變得更白'], a:0, why:'煙燻過程既能烘乾食物,煙中的化合物也有一定的抑菌效果。' },
    { q:'把保存的食物分成一小份一小份包裝,而不是裝成一大包,主要好處是什麼?', o:['每次只取用一份,減少反覆開封接觸空氣','分裝之後食物的重量會憑空減少','分裝可以讓食物自動變得更美味','分裝完全沒有任何實際上的差別'], a:0, why:'減少反覆開封能降低食物接觸空氣與細菌的機會,延長其他部分的保存時間。' },
    { q:'有些真菌會和樹木的根形成「菌根」共生關係,對樹木有什麼幫助?', o:['幫助樹根吸收更多水分和礦物質','會讓樹根逐漸腐爛壞死','會讓樹木完全停止生長','和樹木的生長沒有任何關係'], a:0, why:'菌根真菌擴大了根系吸收養分的範圍,是森林生態系裡重要的互利共生關係。' },
    { q:'潮間帶是指海岸哪一段區域?', o:['漲潮會淹沒、退潮會露出的區域','永遠淹在海面下的深海區域','永遠露在海面上的陸地區域','完全沒有生物生存的區域'], a:0, why:'潮間帶隨著潮汐漲退而時而淹水時而露出,生物必須適應這種變化。' },
    { q:'退潮後在潮間帶翻開石頭尋找生物,離開前正確的做法是什麼?', o:['把石頭翻回原本的樣子','把石頭帶回家做紀念','把石頭疊得更高更顯眼','把石頭丟到岸上不用管'], a:0, why:'翻回石頭能保護底下依附生存的小生物,減少對棲地的破壞。' },
    { q:'退潮時許多潮間帶生物會躲進哪裡以保持濕潤,等待下次漲潮?', o:['石縫或濕潤的沙地裡','完全躲到最乾燥的岩石頂端','躲進最靠近步道的地方','牠們其實完全不需要躲藏'], a:0, why:'退潮時許多生物需要靠濕潤環境保持呼吸與水分,因此會鑽進石縫或濕沙裡等待漲潮。' },
    { q:'招潮蟹之所以叫這個名字,是因為牠的哪個特徵?', o:['其中一隻螯特別大,揮舞的樣子像在招手','牠會潛入水中大聲呼喚潮水上漲','只有退潮的時候,牠才會從洞裡出現','身體的顏色會隨著潮水的漲退而變化'], a:0, why:'公招潮蟹有一隻特別大的螯,揮舞的樣子像在招手求偶。' },
    { q:'海邊撿拾漂流木,常可以在木頭表面觀察到什麼痕跡?', o:['被海水侵蝕或藤壺、貝類附著的痕跡','木頭表面一定光滑如新','木頭裡面一定藏著魚卵','木頭比一般木材重,搬起來特別有份量'], a:0, why:'長期泡在海裡的木頭常有生物附著或海水侵蝕的痕跡,可作為判斷漂流時間長短的線索。' },
    { q:'紅樹林生長在河口與海岸交界處,對海岸生態最主要的貢獻是什麼?', o:['穩固海岸泥地並提供魚蝦棲息地','讓海水瞬間變得更加清澈','讓潮水漲退的速度變得更快','讓海邊的沙灘變得更加白淨'], a:0, why:'紅樹林盤根錯節的根系能固定泥灘,也是許多魚蝦蟹的育幼場所。' },
    { q:'撿拾海邊的貝殼時,發現裡面還住著活的寄居蟹,正確的做法是?', o:['把牠放回原本發現的地方','把牠帶回家當作紀念品','把牠倒出殼外觀察','把殼敲開看看裡面有什麼'], a:0, why:'寄居蟹需要貝殼保護身體,帶走等於奪走牠賴以維生的家。' },
    { q:'海邊常見的藤壺,牠固定在礁石上的方式主要靠什麼?', o:['分泌黏著劑把自己牢牢固定','用爪子緊緊抓住岩石','靠身體重量壓在石頭上','靠吸盤吸附在石頭表面'], a:0, why:'藤壺幼體會分泌一種強力黏著劑,把自己固定在礁石或船底上,終生不再移動。' },
    { q:'台灣藍鵲最明顯的外觀特徵是什麼?', o:['長長的藍色尾羽','全身雪白的羽毛','像貓頭鷹一樣的大眼睛','會像孔雀一樣開屏'], a:0, why:'台灣藍鵲有長長的藍色尾羽,是台灣特有種鳥類,俗稱長尾山娘。' },
    { q:'台灣獼猴在野外主要以什麼為食?', o:['果實、嫩葉等植物性食物為主','完全只吃肉類','只吃昆蟲不吃其他食物','完全不需要進食就能存活'], a:0, why:'台灣獼猴雜食但以植物性食物為主,偶爾也吃昆蟲小動物。' },
    { q:'台灣黑熊胸前常有一塊明顯的什麼形狀白色斑紋?', o:['V字形','O字形','S字形','X字形'], a:0, why:'胸前的白色V字紋是台灣黑熊最容易辨識的特徵之一。' },
    { q:'石虎是台灣瀕危的野生動物之一,牠面臨最大的生存威脅通常是什麼?', o:['棲地破碎化與道路交通事故','完全沒有天敵導致數量爆增','食物來源太過豐富','氣候太過寒冷不適合生存'], a:0, why:'道路開發切割棲地,石虎常在覓食時被車輛撞擊,是保育的重要議題。' },
    { q:'台灣特有種的定義是什麼?', o:['只分布在台灣、其他地方看不到的物種','所有生活在台灣這座島上的動物與植物','數量特別稀少而且很難被看見的動植物','特別受到人類喜愛而被當成寵物的動植物'], a:0, why:'特有種是演化過程中僅分布在特定地區、別處找不到的物種。' },
    { q:'五色鳥(台灣擬啄木)最特別的築巢方式是什麼?', o:['在枯樹幹上啄洞做巢','在地面上用樹枝堆疊鳥巢','完全不築巢,直接把蛋生在地上','借用別種鳥類留下的舊巢'], a:0, why:'五色鳥的嘴喙強而有力,能在枯木上鑿出樹洞當作巢穴。' },
    { q:'梅花鹿在台灣曾經一度在野外絕跡,後來復育成功主要放養在哪裡?', o:['墾丁國家公園社頂一帶','台北市的市中心','雪山山脈的最高峰','蘭嶼的海邊礁石區'], a:0, why:'墾丁社頂的梅花鹿復育計畫成功讓牠們重新在野外建立族群。' },
    { q:'穿山甲遇到危險時最主要的自我保護方式是什麼?', o:['把身體蜷縮成球狀','用尖銳的牙齒攻擊對方','快速逃跑躲進水裡','發出很大的吼叫聲嚇退對方'], a:0, why:'穿山甲全身覆蓋堅硬鱗片,蜷縮成球能保護柔軟的腹部。' },
    { q:'台灣有許多高山地形,從海邊到高山造就了豐富的什麼樣的生態特色?', o:['垂直分布的多樣氣候帶與生態系','完全單一而重複的植被景觀','四季氣候完全沒有任何變化','所有動植物種類都相同'], a:0, why:'從海邊到高山,溫度與降雨隨海拔變化,形成豐富的垂直生態帶。' },
    { q:'黑面琵鷺每年會飛到台灣度冬,牠最明顯的覓食方式是什麼?', o:['用扁平的嘴左右掃動尋找食物','用尖銳的嘴直接刺穿獵物','完全不需要覓食就能生存','只吃植物的果實與種子'], a:0, why:'黑面琵鷺的嘴像湯匙一樣扁平,在淺水中左右掃動濾食小魚蝦。' },
    { q:'在野外淋雨或泡水太久,如果出現身體發抖、意識模糊的狀況,可能是遇到了什麼危險?', o:['失溫','中暑','脫水','食物中毒'], a:0, why:'體溫過度流失會影響身體機能,野外遇雨要盡快保持乾燥保暖,避免失溫。' },
    { q:'野外辨識植物是否可以食用,最安全的原則是什麼?', o:['不確定就不採不吃,寧可謹慎','只要看起來像蔬菜就可以吃','聞起來沒有異味就代表安全','只要顏色鮮豔漂亮就可以吃'], a:0, why:'很多有毒植物外觀與可食植物相似,不確定時絕對不要嘗試。' },
    { q:'台灣山區常見的「咬人貓」葉片上布滿細刺,不小心碰到皮膚會有什麼反應?', o:['產生刺痛紅腫,像被蜜蜂叮到的感覺','完全不會有任何感覺,皮膚也沒有變化','皮膚會立刻變成藍色,而且一直不會退','傷口附近會長出一片又一片新的葉子'], a:0, why:'咬人貓的刺毛含有刺激性物質,碰觸後會引起明顯的刺痛感,野外行走要小心辨識避開。' },
    { q:'野外遇到虎頭蜂在附近飛舞盤旋時,正確的應對方式是什麼?', o:['保持冷靜,緩慢遠離蜂巢方向','立刻揮手驅趕蜂群','大聲尖叫並快速奔跑','原地不動,對著蜂巢丟石頭'], a:0, why:'劇烈動作或攻擊蜂巢容易激怒蜂群,緩慢遠離才是正確做法。' },
    { q:'觀察動物腳印可以幫助辨識牠的種類,通常需要注意什麼特徵?', o:['腳印形狀、大小與步伐間距','腳印旁邊的石頭顏色','腳印出現的時間是白天還是晚上','腳印附近有沒有樹木'], a:0, why:'不同動物的腳掌形狀、大小和行走間距都不一樣,是辨識的重要線索。' },
    { q:'野外走路時發現前方地面顏色特別深、看起來濕軟,應該怎麼做?', o:['提高警覺,可能是泥沼要小心繞行','直接大步踩踏過去','蹲下去仔細聞聞看是什麼味道','完全不用理會,加快腳步通過'], a:0, why:'深色濕軟的地面可能是泥沼或陷阱,貿然踩踏容易受困受傷。' },
    { q:'夜晚在野外活動時,為什麼要特別注意光線的使用?', o:['強光可能驚擾夜行性動物,也容易暴露位置','光線完全不會影響任何動物','光線越強,方向感就會越準確','光線只會浪費電力,沒有其他影響'], a:0, why:'夜行動物對光線敏感,適度使用光源才能兼顧安全與生態保育。' },
    { q:'在野外遇到不熟悉的水域要涉水而過,正確的做法是什麼?', o:['先確認水流速度與深度再決定要不要涉水','直接快速衝過去比較安全','閉著眼睛用最快的速度跑過去','完全不用觀察,跟著別人走就好'], a:0, why:'不熟悉的水域可能暗藏深坑或強勁水流,貿然涉水風險很高。' },
    { q:'圈養家禽下蛋時,通常會提供牠們什麼樣的環境,以提高產蛋意願?', o:['安靜、有遮蔽的鋪草窩巢','完全曝曬在陽光下的空地','經常吵鬧喧嘩的環境','完全沒有遮蔽的鐵籠子'], a:0, why:'安靜有遮蔽的環境能讓家禽感到安全,比較願意安心下蛋。' },
    { q:'畜養家禽時每天定時餵食,對牠們的產出(蛋/奶)有什麼幫助?', o:['規律的營養供給能維持穩定的產出','完全沒有任何影響','餵食次數越多,產量反而越少','餵食時間亂一點,產量反而更多'], a:0, why:'規律穩定的飲食能維持動物健康,有助於產蛋或產奶的穩定。' },
    { q:'釣魚時魚餌的選擇很重要,通常要挑選什麼樣的餌?', o:['接近該種魚類天然食物的餌料','顏色越鮮豔越好,和食物無關','只要夠重、能沉到水底就好','完全不需要考慮魚的習性'], a:0, why:'模擬魚類天然的食物來源,更容易吸引魚兒上鉤。' },
    { q:'設置陷阱誘捕野生動物時,選擇動物經常出沒的獸徑而不是隨便一處,理由是什麼?', o:['提高捕獲成功率,也減少無謂的破壞環境','獸徑上的地面比較硬,陷阱比較好固定','獸徑比較安全,不會有其他動物打擾','獸徑距離營地比較近,方便查看'], a:0, why:'在動物常走的路徑上設陷阱,能提高效率,不必為了碰運氣而到處破壞環境。' },
    { q:'家畜受傷或生病時,正確的處理原則是什麼?', o:['盡快隔離照顧,避免傳染給其他動物','完全不用理會,讓牠自行痊癒','立刻與健康的動物養在一起','傷口直接用泥土覆蓋就好'], a:0, why:'隔離照顧能避免疾病在畜群裡擴散,也讓生病的動物好好休養。' },
    { q:'母雞孵蛋期間需要保持環境溫度穩定,溫度忽冷忽熱最可能造成什麼後果?', o:['胚胎發育不良,孵化率下降','蛋殼顏色會變得更加鮮豔','母雞會因此變得更加溫馴','完全不會有任何影響'], a:0, why:'穩定的溫度是雛雞順利孵化的重要條件,溫差過大容易影響胚胎發育。' },
    { q:'撈捕溪魚或蝦類時,留下較小的個體不捕撈,主要用意是什麼?', o:['讓牠們有機會長大繁殖,維持資源永續','小的個體其實完全沒有營養','小的個體撈起來反而比較麻煩','小的個體其實不能拿來吃'], a:0, why:'保留幼小個體讓族群能持續繁衍,避免資源快速枯竭。' },
    { q:'家禽的蛋殼摸起來粗糙、帶有一層薄薄的角質層,這層構造主要的功能是什麼?', o:['阻隔外界細菌,保護蛋殼裡的胚胎','讓蛋殼的顏色變得比較深','讓蛋殼摸起來比較光滑','完全沒有任何實際功能'], a:0, why:'蛋殼表面的角質層能阻隔細菌與水分散失,保護裡面的胚胎發育。' },
    { q:'用扁擔挑重物時,把重物盡量靠近身體,主要目的是什麼?', o:['縮短力臂,讓肩膀比較省力','讓扁擔看起來比較平衡好看','讓重物比較不容易掉下來','完全沒有任何物理上的差別'], a:0, why:'重物越靠近支點(肩膀),施力所需的力量相對較小,比較省力。' },
    { q:'滑輪組合中,「動滑輪」跟著重物一起移動,主要的好處是什麼?', o:['能省力,只需要原本一半左右的力氣就能拉起重物','只能改變施力的方向,完全不會有省力的效果','動滑輪會讓被拉起的重物自動變得更重','整個動滑輪必須要接上電源才能夠運作'], a:0, why:'動滑輪會分擔一部分重量,搭配定滑輪使用時更省力。' },
    { q:'水井上用轆轤(有握把的輪軸)絞起水桶,比直接用手拉繩子省力,是因為運用了什麼原理?', o:['輪軸原理,加大握柄半徑更省力','轆轤會讓水桶自動變輕','轆轤會讓繩子變得更耐用','完全沒有任何物理原理,只是比較好看'], a:0, why:'輪軸半徑越大,以同樣力氣就能產生更大的轉動力矩,操作起來更省力。' },
    { q:'搬運重物時使用兩輪的手推車,和直接用手抬相比有什麼好處?', o:['分散並轉移部分重量,減輕手部負擔','物品被放上手推車就會變得比較輕','兩種搬運的方式完全沒有任何差別','會讓整段搬運需要走的距離變得更短'], a:0, why:'輪子能承擔部分重量並減少摩擦力,讓搬運工作更省力。' },
    { q:'斧頭或釘子這類前端尖細、後端寬厚的「楔形」工具,主要是利用什麼原理省力?', o:['把施力集中在小面積上,產生更大壓力劈開物體','把物體的重量平均分散到更大的面積上','讓使用者每次施力的距離變得比較短而省力','工具本身在使用時會自動變得更加銳利'], a:0, why:'楔形工具把力集中在窄小的刃口,同樣的力道能產生更大的壓力,更容易劈開或穿透物體。' },
    { q:'剪刀剪東西時,越靠近支點(轉軸)剪,施力效果通常會怎樣?', o:['比較省力,適合剪堅硬的東西','完全沒有差別,用的力氣都一樣','反而會比較費力,要用很大的力氣','會讓剪刀的刀刃變得比較鈍'], a:0, why:'靠近支點屬於省力臂較短的一端,能用較小的力量產生較大的剪切力。' },
    { q:'部落或農民有時會刻意保留結果特別多的「母樹」不砍伐,主要用意是什麼?', o:['讓牠繼續提供種子,維持森林更新的能力','母樹的木材品質其實比較差','母樹通常已經枯死,沒有利用價值','單純是因為母樹比較不好砍'], a:0, why:'保留優良母樹能確保未來世代有健康的種子來源,是重要的森林經營智慧。' },
    { q:'把採集區域分成好幾塊,今年採這一塊、明年採下一塊,輪流採集的方式稱為什麼?', o:['輪採(分區輪流休養)','搶採(看到就馬上全部採光)','獨採(只採集同一個地方)','棄採(乾脆放棄不去採集)'], a:0, why:'輪採能讓每塊區域都有足夠的時間恢復,是傳統智慧中常見的資源管理方式。' },
    { q:'一塊土地能夠長期供養的資源或人口數量上限,在生態學上稱為什麼?', o:['承載量','生產量','消費量','儲存量'], a:0, why:'超過承載量的過度利用,會讓資源難以恢復,甚至永久枯竭。' },
    { q:'採集食物時同時利用多種不同的植物與資源,而不是只依賴單一種類,主要好處是什麼?', o:['分散風險,某一種資源不足時還有其他選擇','這樣做會讓採集的時間變得更長','多種類混合在一起,味道反而會變差','完全沒有任何實際上的差別'], a:0, why:'依賴單一資源風險較高,善用多樣資源才是穩健的生存策略。' },
    { q:'部落耆老口耳相傳的採集知識(例如哪個季節該採什麼、哪裡不能採),對資源永續利用有什麼幫助?', o:['累積長期觀察的經驗,幫助後代做出正確判斷','這些知識通常是錯的,不值得參考','這些知識只是傳說故事,沒有實際用途','和資源永續完全沒有任何關係'], a:0, why:'傳統生態知識是長期觀察累積下來的智慧,是現代永續發展很重要的參考。' },
    { q:'如果某種資源被過度採集,數量掉到「族群無法自然恢復」的門檻以下,可能發生什麼結果?', o:['這種資源可能從此在當地消失,難以恢復','資源反而會突然加速增加','完全沒有任何影響,隔幾天就會恢復原狀','只要停止採集一天就能馬上恢復'], a:0, why:'過度利用可能讓資源跌破族群維持所需的最低數量,造成無法挽回的區域性滅絕。' }
  ];
  D.QUIZ.chop = [
    { q:'樹幹橫切面的一圈圈叫什麼?', o:['年輪','樹皮','葉脈','根毛'], a:0, why:'樹每年長一圈,數一數就知道樹幾歲。' },
    { q:'年輪比較寬的那一年,通常代表?', o:['雨水多、長得快','天氣很冷、長得慢','整年沒有太多陽光','樹木生了重病'], a:0, why:'環境好時樹長得快,年輪就寬。' },
    { q:'用斧頭砍樹時,握在斧柄「尾端」比較省力,這是因為?', o:['施力臂變長','握在尾端之後斧頭反而變重了','握在尾端之後木頭突然變軟了','握在尾端之後手臂力氣變大了'], a:0, why:'槓桿原理:施力臂越長越省力。' },
    { q:'木材容易浮在水上,是因為?', o:['密度比水小','是因為木材本身相當沉重','是因為木材質地非常堅硬','是因為木材帶有特別的顏色'], a:0, why:'木材密度小於水,所以會浮。' },
    { q:'下列哪一種材料最適合當支柱?', o:['木材','棉花','紙','葉子'], a:0, why:'木材硬又能承重。' },
    { q:'砍倒的樹要放在通風處曬乾,是為了?', o:['減少水分,比較好燒','曬乾之後,樹幹的顏色會變得翠綠','曬乾反而會讓年輪的圈數變多','放著曬乾之後,木頭反而會變重'], a:0, why:'濕木頭水分多,不容易燒著。' },
    { q:'樹皮的功用是?', o:['保護樹木','製造養分','吸水','開花'], a:0, why:'樹皮像皮膚,保護內部組織。' },
    { q:'一棵樹有 8 圈年輪,它大約幾歲?', o:['8 歲','4 歲','16 歲','80 歲'], a:0, why:'一年長一圈。' },
    { q:'用斧頭「劈」木頭,斧刃是哪一種簡單機械?', o:['斜面','滑輪','輪軸','彈簧'], a:0, why:'斧刃是楔子,屬於斜面的應用。' },
    { q:'木材燃燒後留下的灰,是原本的什麼變化?', o:['化學變化','物理變化','沒有變化','融化'], a:0, why:'燃燒產生新物質(灰、二氧化碳),是化學變化。' },
    { q:'樹木長高主要靠哪裡的細胞分裂?', o:['頂端的芽','樹根底部','樹皮外層','葉子'], a:0, why:'莖頂端的分生組織讓樹長高。' },
    { q:'乾燥的木材比濕木材?', o:['更輕','更重','一樣重','更綠'], a:0, why:'水分蒸發後重量減少。' },
    { q:'下列哪一個不是木材的特性?', o:['導電','可燃','能浮水','可加工'], a:0, why:'木材是絕緣體,不導電。' },
    { q:'森林裡的枯木倒下後會慢慢腐爛,是誰在分解?', o:['細菌與真菌','是在天上盤旋的老鷹負責分解','單純是被太陽曬到腐爛的','是被壓在下面的石頭分解的'], a:0, why:'分解者把枯木變回養分回到土壤。' },
    { q:'用槓桿撬石頭,支點應該放在哪裡比較省力?', o:['靠近石頭','靠近手','中間','不放支點'], a:0, why:'支點靠近重物,施力臂比抗力臂長,省力。' }
  ];
  D.QUIZ.fire = [
    { q:'燃燒需要的三個條件是?', o:['可燃物、助燃物、溫度達燃點','充足的水分、強勁的風力,加上光線','一堆木頭、石頭,再加上一些細沙','天上的太陽、月亮,再加上星星'], a:0, why:'缺一項火就燒不起來。' },
    { q:'空氣中幫助燃燒的氣體是?', o:['氧氣','二氧化碳','氮氣','水蒸氣'], a:0, why:'氧氣是助燃物。' },
    { q:'用鍋蓋蓋住著火的油鍋,是移除了哪個條件?', o:['助燃物(空氣)','移除的是鍋子裡的可燃物','移除的是周圍環境的溫度','移除掉的其實是那口鍋子'], a:0, why:'隔絕空氣就沒有氧氣。' },
    { q:'澆水滅火,主要是?', o:['降低溫度','增加可燃物','增加氧氣','讓火變大'], a:0, why:'水吸熱,使溫度降到燃點以下。' },
    { q:'紙的燃點比木頭?', o:['低','高','一樣','不能比'], a:0, why:'紙容易點燃,燃點較低。' },
    { q:'搧風可以讓火變旺,因為?', o:['補充氧氣','降溫','移除燃料','增加水分'], a:0, why:'風帶來更多空氣(氧氣)。' },
    { q:'蠟燭放進密閉的玻璃罐裡,不久會?', o:['熄滅','燒更旺','變藍','爆炸'], a:0, why:'罐內氧氣用完,火就熄了。' },
    { q:'酒精燈蓋上燈罩就熄了,原理是?', o:['隔絕空氣','降溫','燈芯壞了','酒精用完'], a:0, why:'蓋子隔絕氧氣。' },
    { q:'下列哪一個「不是」可燃物?', o:['石頭','木頭','紙','乾草'], a:0, why:'石頭不會燃燒。' },
    { q:'燃燒後火焰上方的空氣會?', o:['變熱上升','變冷下沉','不動','變成水'], a:0, why:'熱空氣密度小會上升(對流)。' },
    { q:'摩擦生火是利用摩擦產生?', o:['熱','水','氧氣','木頭'], a:0, why:'摩擦讓溫度升高到燃點。' },
    { q:'在荒島生火時,最容易點著的是?', o:['乾燥細碎的枯草','還帶著水分、濕答答的樹枝','搬不太動的一整顆大石頭','剛從樹上摘下的新鮮綠葉'], a:0, why:'乾細的東西燃點低、接觸空氣多。' },
    { q:'燒開水時,水滾了冒出的白煙是?', o:['小水滴','冒出來的白煙其實是小小的火苗','冒出來的白煙其實是純粹的空氣','冒出來的白煙其實是一點點的油'], a:0, why:'水蒸氣遇冷凝結成小水滴。' },
    { q:'金屬湯匙放在火上會燙手,熱的傳播方式是?', o:['傳導','對流','輻射','反射'], a:0, why:'固體靠傳導傳熱。' },
    { q:'離營火一段距離也覺得暖,主要是?', o:['輻射','傳導','對流','摩擦'], a:0, why:'火的熱以輻射方式傳到身上。' }
  ];
  D.QUIZ.build = [
    { q:'屋頂要用什麼材料,雨才不會漏進來?', o:['防水的大葉或獸皮','蓬鬆柔軟、一下雨就會濕透的棉花','薄薄一張、碰到水就會爛掉的紙','顆粒鬆散、雨一沖就會流走的沙子'], a:0, why:'防水材料能擋雨。' },
    { q:'支柱要選?', o:['硬的木材','軟的纖維','薄的葉子','細的草'], a:0, why:'支柱要承重,需要硬又直的材料。' },
    { q:'三角形的結構比四邊形?', o:['更穩固','更容易變形','一樣','更軟'], a:0, why:'三角形不易變形,常用在屋頂。' },
    { q:'底面積越大的東西?', o:['越不容易倒','底面積越大,反而越容易傾倒','底面積不管大小,穩定度都一樣','底面積越大,重量反而會越輕'], a:0, why:'底面積大、重心低比較穩。' },
    { q:'床墊要選?', o:['柔軟的纖維','堅硬的石頭','冰冷的金屬','尖銳的樹枝'], a:0, why:'柔軟材料躺起來才舒服。' },
    { q:'金屬鍋子比木頭碗更容易燙手,因為金屬?', o:['導熱快','導熱慢','很輕','會浮'], a:0, why:'金屬是熱的良導體。' },
    { q:'想讓帳篷不被風吹走,可以?', o:['用石頭壓住四角','把整座帳篷盡量架得高高的','把帳篷的支柱整個拿掉不用','改用一張紙來搭建帳篷'], a:0, why:'增加重量、固定底部。' },
    { q:'防水的材料有?', o:['塑膠布','選用吸水力很強的棉布來防水','選用薄薄一張紙來當防水材料','選用會吸水膨脹的海綿來防水'], a:0, why:'塑膠不吸水。' },
    { q:'砌石牆時,石頭要?', o:['交錯疊放','直直疊成一排','隨便丟','放在頂端'], a:0, why:'交錯疊放能分散重量,不易倒。' },
    { q:'哪一種材料能浮在水上,適合做浮筒?', o:['寶特瓶(密封)','隨手撿到的一顆普通石頭','敲下來的一塊沉重鐵塊','燒製過的一塊紅磚頭'], a:0, why:'密封的空瓶裡有空氣,密度小會浮。' },
    { q:'房子的地基要?', o:['平穩堅固','鬆軟','高低不平','用葉子鋪'], a:0, why:'地基不穩房子會歪。' },
    { q:'保暖的材料通常?', o:['蓬鬆、裡面有很多空氣','摸起來又薄又輕,幾乎沒有厚度','摸起來相當硬,而且不容易壓扁','材質本身很容易把熱量傳導出去'], a:0, why:'空氣是熱的不良導體,蓬鬆材料保暖。' },
    { q:'繩結要綁牢,纖維要?', o:['夠韌、不易斷','質地要脆,一拉就容易斷開','長度要短,越短越好綁緊','碰到熱就會整條融化掉'], a:0, why:'韌性好的纖維才拉得住。' },
    { q:'用滑輪把重物吊上屋頂,可以?', o:['改變施力方向','滑輪可以讓吊起的重物變輕','滑輪可以讓重物憑空消失不見','滑輪反而會讓重物的重量增加'], a:0, why:'定滑輪改變方向,動滑輪省力。' },
    { q:'房子的窗戶開在向陽面,好處是?', o:['採光與保暖','開在向陽面反而會讓屋內更冷','開在向陽面會讓屋內變得很暗','開在向陽面反而會把風擋住'], a:0, why:'陽光能照亮並溫暖室內。' }
  ];

  /* ── 劇情(主角內心話)與新手教學(可跳過) ── */
  D.STORY = {
    prologue: [
      '……好冷。我是躺在沙灘上嗎?',
      '海浪拍著我的腳。船呢?老師呢?大家呢?',
      '這裡是一座島。四周只有沙、樹,和很遠很遠的海。',
      '不能哭。自然課老師說過:「先觀察,再想辦法。」',
      '我要在這座島上活下去,然後,回家。'
    ],
    gullIntro: [
      '(一隻海鷗歪著頭看我。)',
      '「嘎!你醒啦?我是小白,這座島我最熟!」',
      '「先動一動,把地上閃閃發亮的東西撿起來吧。」'
    ],
    wake: '島上的東西又長回來了……新的一天,新的機會。',
    firstCamp: '這塊空地離海不遠,又有樹擋風——就把營地設在這裡吧。',
    friendWatch: '有朋友的小人在營火旁守夜,晚上安心多了。原來一起生活,就是這種感覺。',   /* ★ v1.11.0 丙 */
    shipBuilt: ['帆升起來了。風一吹,整艘船微微晃了一下——它真的能出海。', '回頭看看營地、田、還有那些朋友……原來我在這座島上,做了這麼多事。'],   /* ★ v1.12.0 */
    endingHome: '船就停在岸邊,想走的時候隨時可以走。今天,先回營地吧。',
    towerFirst: '從瞭望台看出去,整片草原都在腳下。原來看得高、看得遠,才能提早準備。',   /* ★ v1.11.0 甲 */
    fireLit: '火,燒起來了。有光、有暖,今晚不用怕了。',
    forestOpen: '有了營火,我敢往森林裡走了。那裡一定有木材。',
    /* ★ v1.5.0 每區第一次進入的內心話(自然課觀察 → 想辦法) */
    zoneIntro: {
      beach:  '沙子被太陽曬得好燙。海邊有林投樹、貝殼……這裡看起來像台灣的海邊。先找找能用的東西。',
      forest: '樹葉把光擋掉大半,地上涼涼的。這些樹,每一棵都好粗。',
      grass:  '風一吹,整片草像海浪一樣。遠遠好像有動物在動……',
      river:  '水聲!清澈的溪水從山上流下來——有淡水了,而且水裡有魚影。',
      rock:   '岩石上滿是海浪打上來的東西,有貝殼,也有……垃圾。海洋在求救。',
      lake:   '好安靜的湖。水面像鏡子,湖裡的魚看起來好近,伸手卻摸不到?',
      cave:   '洞裡涼涼的,岩壁上有一閃一閃的東西。沒有火把的話,這裡什麼都看不到。',
      cliff:  '風好大!站在崖邊往下看,海鷗在腳下飛。有滑輪才搬得動東西上來。',
      valley: '兩座山之間,溪流彎彎曲曲。這裡的土地比沙灘肥沃多了,還有蜜蜂的聲音。',
      ruins:  '石柱、雕刻、還有像電線一樣的銅條……以前有人住在這座島上?',
      volcano:'腳下的岩石是溫的。原來整座島,是火山從海底噴出來的。'
    },
    /* ══ ★ v1.28.0(2026-09-13・老師「先做劇情」)— 章節推進劇情 ══
       每一則在「第一次達成某個里程碑」時播一次(存檔 flags.st[key]=1,永不重播)。
       ★ 為什麼做成里程碑觸發而不是固定第幾天:荒島是自由進度,有人第 3 天就蓋好營火、有人第 10 天才蓋,
         用天數綁劇情一定會出現「還沒生火就先講火的事」這種錯亂。里程碑一定是玩家真的做到了才講。
       ⚠ 這是自寫版劇情,與《像素荒島求生記_劇情與新手教學腳本_v1.md》尚未合併(那份仍停在舊的「選 8 位英雄」設定)。
         老師日後提供正式腳本時,整段替換 D.STORY.chapters 即可,程式端不必改。 */
    chapters: {
      night1: [
        '天黑了。火光照在沙子上,一閃一閃的。',
        '我把腳縮起來,聽著海浪的聲音。',
        '原來一個人的時候,火會這麼重要。',
        '明天,我要去森林看看。'
      ],
      forest1: [
        '走進森林,聲音突然變小了。',
        '樹把陽光擋住,地上涼涼的,還有濕濕的味道。',
        '這些木頭,可以蓋房子、可以生火、可以做工具。',
        '我開始覺得——我不是在等人來救我,我是在這裡生活。'
      ],
      water1: [
        '終於找到淡水了。',
        '我用手捧起來喝了一口,冰冰的,好甜。',
        '人可以好幾天不吃東西,但是不能沒有水。',
        '我要想辦法把水引回營地。'
      ],
      food1: [
        '第一次自己煮出熱的東西。',
        '火的熱從鍋底傳上來,把食物煮熟——這就是熱傳導。',
        '熱熱的湯喝下去,整個人都活過來了。'
      ],
      raid1: [
        '半夜,營火旁邊有東西在動。',
        '我抓起手邊的工具,心臟跳得好快。',
        '……原來只要用對方法,牠們也沒那麼可怕。',
        '但是我知道,牠們明天還會再來。'
      ],
      ruins1: [
        '石柱上刻著我看不懂的圖案。',
        '有人在我之前,在這座島上生活過。',
        '他們後來去哪裡了?是回家了,還是……'
      ],
      friend1: [
        '有人來我的島了。',
        '我們一起走在沙灘上,什麼都沒說,但是好安心。',
        '原來「有人在」本身就是一件很重要的事。'
      ],
      shipStart: [
        '我把木頭一根一根排好。',
        '這是要載我回家的船。',
        '可是為什麼,想到要離開,心裡會有一點點捨不得?'
      ]
    },
    /* ★ 阿川的紙條:散落在島上各處的前人留言,解謎點/地下層/特定區域第一次抵達時發現。
       每張紙條講一點「怎麼在島上生活」的道理,也一點一點拼出前一位漂流者的故事。 */
    notes: {
      beach:  ['【破舊的紙條】', '「撿到這張紙的人:先找水,再找火,最後才找吃的。」', '「——阿川」'],
      forest: ['【夾在樹皮裡的紙條】', '「樹會告訴你風從哪裡來。葉子密的那一面是背風面。」', '「在背風面搭營地,晚上會暖很多。——阿川」'],
      cave:   ['【刻在岩壁上的字】', '「洞裡不要一個人待太久,空氣會變悶。」', '「火把如果變小,就是在叫你出去。——阿川」'],
      ruins:  ['【壓在石板下的紙條】', '「這裡的機關是用電路做的,通了才會動。」', '「我花了三十天才想通。你一定比我快。——阿川」'],
      volcano:['【燒焦一角的紙條】', '「山是熱的,不要靠太近。」', '「我要走了。如果你也想回家,就去把船做好。——阿川」']
    },
    gullZone: {
      grass:  '「嘎!草原上的動物膽子小,要慢慢靠近;先蓋畜欄才帶得回去。」',
      river:  '「嘎!溪水記得裝回營地,蓋了水道就不用天天提水。」',
      rock:   '「嘎!海廢分類要小心,分錯的話海邊會越來越髒。」',
      lake:   '「嘎!湖裡的魚看起來近,其實在更深的地方——光會轉彎!」',
      cave:   '「嘎!洞裡的鐵礦可以做鐵斧鐵鎬,先蓋製作台。」',
      ruins:  '「嘎!石室裡的機關解開,火山就會露出路來。」'
    }
  };
  D.TUTORIAL = [
    { id:'move',   t:'用左下角的搖桿,或直接點地板,走一走。', done:'moved' },
    { id:'pick',   t:'走到閃亮的小東西旁邊,它會自動撿起來。', done:'picked' },
    { id:'gather', t:'走到林投樹或構樹果叢旁,按右下角的「!」開始採集。', done:'acted' },
    { id:'camp',   t:'按上方「🏕 回營」,把東西放進營地。', done:'camped' },
    { id:'fire',   t:'在營地點一個空格,先蓋「營火」。', done:'campfire' },
    { id:'rest',   t:'AP 用完就按「🌙 休息」結束今天,明天資源會長回來。', done:'rested' }
  ];

  /* ══════════════════════════════════════════════════════════════════════════
   * ★ v1.6.0(2026-09-12 P4-a・老師「繼續」)— 🐚 貝幣商店(阿獺雜貨鋪)+ 📖 自然圖鑑
   *   商店(第二十九章 29.5,N 甲=貝幣獨立於主程式知識幣;O 甲=島民為擬人化小動物):
   *     buy  = 貝幣(+遺物/水晶/貝殼)換物品、物品包擴格、科技點、商店限定裝飾;每日一件特價(seed=uid+day)
   *     sell = 阿獺收購基準價(★★ ×1.5、★★★ ×2,四捨五入);先賣低品質、留好東西給玩家
   *   圖鑑(第二十九章 29.7):採集/伐木/捕魚/採石/打撈/馴養/撿取/解謎/研究/烹飪/擊退魔物 → 自動收錄,每筆一句自然知識;
   *     首次收錄 🐚+1,累積 10/20/30/40/50 筆各有里程碑獎勵(自動發放,存 codexMs)。
   * ══════════════════════════════════════════════════════════════════════════ */
  D.IMG.npc_otter = 'island_npc_otter.png';   /* 阿獺(256×256 去背,HD-2D 擬人化歐亞水獺老闆,圍裙+小算盤;★ v1.8.0 台灣化:金門的歐亞水獺,不是海獺) */
  D.SHOP = {
    npc: { n:'阿獺', e:'🦦', img:'npc_otter',
           hello: [ '歡迎光臨「阿獺雜貨鋪」!我是阿獺,從金門游過來的歐亞水獺,住在這座島好多年啦。',
                    '我們水獺最會用石頭敲貝殼——所以島上都用貝殼當錢,叫「貝幣」。',
                    '你採到用不完的東西可以賣給我,想要的東西也可以跟我換。',
                    '海廢我也收!回收再利用,比丟回海裡好多了。' ],
           tips:  [ '台灣只剩金門還有野生的歐亞水獺,大概不到 200 隻,要好好保護溪流。',
                    '貝殼是碳酸鈣做的,和蛋殼、石灰岩是親戚。',
                    '以前的人沒有錢,就用「以物易物」——你的魚換我的木材。',
                    '東西越少見就越貴,這叫「物以稀為貴」。',
                    '今天的特價品不一樣喔,每天都來看看!' ] },
    /* price:{shell,relic,crystal,shellItem} 全部都是「貨幣/材料」;give:{item,q,n}|{kind:'bagup'}|{kind:'tech',n}|{kind:'deco',deco} */
    buy: [
      { id:'seed3',   n:'種子 ×3',        e:'🌰', price:{shell:6},                 give:{item:'seed', q:1, n:3},    d:'一顆種子裡藏著一整棵植物的開始。' },
      { id:'water3',  n:'淡水 ×3',        e:'💧', price:{shell:5},                 give:{item:'water', q:1, n:3},   d:'阿獺用椰殼接雨水,乾淨又清涼。' },
      { id:'reed3',   n:'蘆葦 ×3',        e:'🎋', price:{shell:6},                 give:{item:'reed', q:1, n:3},    d:'又輕又韌,編籃子、鋪水道都好用。' },
      { id:'herb1',   n:'草藥 ×1',        e:'🍀', price:{shell:8},                 give:{item:'herb', q:2, n:1},    d:'阿獺曬過的草藥,受傷時治療只要一株。' },
      { id:'fish2',   n:'烤魚 ×1',        e:'🐟', price:{shell:10},                give:{item:'d_fish', q:2, n:1},  d:'阿獺親手烤的,回體力 30。' },
      { id:'soup1',   n:'野菇湯 ×1',      e:'🍲', price:{shell:12},                give:{item:'d_soup', q:2, n:1},  d:'熱湯是「對流」把熱帶到每一口。回體力 40。' },
      { id:'ore2',    n:'鐵礦 ×2',        e:'🟫', price:{shell:14},  needZone:'cave',   give:{item:'ore', q:1, n:2},     d:'洞窟才有的礦,做鐵斧鐵鎬要用。' },
      { id:'tech3',   n:'科技點 +3',      e:'🔬', price:{shell:12, crystal:1},     give:{kind:'tech', n:3},         d:'阿獺的舊筆記本——裡面畫滿了機關草圖。' },
      { id:'bagup',   n:'物品包擴格 +2',  e:'🎒', price:{},                        give:{kind:'bagup'},             d:'阿獺幫你多縫兩個口袋。(每次越縫越貴,最多 5 次)' },
      { id:'koi',     n:'鯉魚旗',         e:'🎏', price:{shell:20, shellItem:3},   give:{kind:'deco', deco:'koi'},  d:'風一吹就鼓起來——風是流動的空氣。' },
      { id:'mirror',  n:'貝殼鏡',         e:'🪞', price:{shell:30, crystal:2},     give:{kind:'deco', deco:'mirror'}, d:'水晶磨平了會反光,光遇到平面會「反射」。' },
      { id:'vase',    n:'古代花瓶',       e:'🏺', price:{shell:25, relic:2},       give:{kind:'deco', deco:'vase'}, d:'遺跡的人用黏土燒成陶器,燒過就不怕水。' }
    ],
    bagUp: { step:2, max:5, price:[15, 25, 40, 60, 85] },   /* 第 n 次擴格價(貝幣) */
    dailyOff: 0.3,                                          /* 每日特價 −30%(只算貝幣那一項) */
    bossWake: { shell:200, limit:1 },                       /* ★ v1.386.0 老師「喚醒鈴的價錢改成 200」(原 100;頭目獎勵 ×5 後 100 會變成穩賺);★ v1.375.0 頭目喚醒鈴:定價(固定,不打特價)、每人每天限購 limit 個;打倒過任一頭目後才上架 */
    sell: { wood:1, stone:1, fiber:1, leaf:1, reed:1, berry:1, mushroom:2, fish:2, shell:2, pebble:1, feather:2, seed:1, water:1,
            egg:2, milk:3, grain:2, trash:3, ore:4, crystal:8, relic:10, honey:3, herb:3,
            d_fish:4, d_jam:3, d_soup:5, d_stew:6, d_egg:4, d_bread:4, d_pudding:6 }
  };
  /* ★ v1.391.0 老師「倉庫堆滿的材料堆在背包中,新增一鍵賣出背包普通材料(容易採集大量取得的)」——
     物品包「💰 賣普通材料」只認這張清單裡的 ★ 品質;★★/★★★、倉庫裡的、料理與稀有材料一律不動。
     清單 = 阿獺收購價 1 貝幣的基礎採集物(採集一次就是一大把、倉庫最容易被塞滿的那幾種)。要增減直接改這裡。 */
  D.SHOP.bulkSell = ['wood', 'stone', 'fiber', 'leaf', 'reed', 'berry', 'pebble', 'seed', 'water'];
  /* ★ v1.392.0 老師「設施損壞低於 50 會導致舒適度下降,降至 20 是嚴重受損則無法使用,降至 0 會消失要重新建造
     (嚴重受損和消失都會使相關功能無法使用,包含到不了特定地圖)」— 門檻用耐久百分比(與耐久條同一把尺)。
     warnP:低於這個 % 每棟扣 comfortWarn 舒適度;brokenP:小於等於這個 % = 嚴重受損(功能停擺、相關地圖進不去),改扣 comfortBroken;
     0 = 倒塌消失,要重新建造。migP:更新當下舊存檔裡已經 ≤ brokenP 的設施,一次性拉到這個 %(避免一更新就整批倒塌/停擺)。 */
  D.BLD_DMG = { warnP:50, brokenP:20, comfortWarn:3, comfortBroken:5, migP:25 };
  /* 商店限定裝飾:shop:true → 裝飾面板不列入製作清單(cost 空),只能向阿獺購買 */
  D.DECOS.push({ id:'koi',    n:'鯉魚旗',   e:'🎏', img:'deco_koinobori', comfort:4, cost:{}, shop:true, d:'風一吹就鼓起來——風是流動的空氣。' });
  D.DECOS.push({ id:'mirror', n:'貝殼鏡',   e:'🪞', img:'deco_mirror', comfort:5, cost:{}, shop:true, d:'光遇到平滑的面會反射,所以照得到自己。' });
  D.DECOS.push({ id:'vase',   n:'古代花瓶', e:'🏺', img:'deco_vase', comfort:6, cost:{}, shop:true, d:'黏土燒過變成陶,不怕水也不會爛。' });

  /* ── 📖 自然圖鑑(29.7):id 對應 spawn 的 kind(別名見 CODEX_ALIAS)、撿取物品、puzzle 區、tech id、料理 id、魔物 k ── */
  D.CODEX_CATS = [
    { k:'plant',   n:'植物',       e:'🌿' },
    { k:'animal',  n:'動物',       e:'🐾' },
    { k:'earth',   n:'岩石與海洋', e:'⛏' },
    { k:'dish',    n:'料理',       e:'🍳' },
    { k:'tech',    n:'科技',       e:'🔬' },
    { k:'puzzle',  n:'島嶼謎題',   e:'🧩' },
    { k:'monster', n:'夜襲魔物',   e:'👾' },
    { k:'boss',    n:'地圖頭目',   e:'👑' }   /* ★ v1.230.0 */
  ];
  D.CODEX_ALIAS = { berry:'bush', wood:'tree', fiber:'fibergrass', lava:'lavarock', feather:'nest' };   /* spawn kind → codex id */
  D.CODEX_PICK  = { shell:'shell', pebble:'pebble', feather:'nest', berry:'bush' };                       /* 撿取物品 → codex id */
  D.CODEX = [
    /* ★ v1.8.0 老師需求③:島嶼以台灣附近地理環境為主,自然生態全部改為台灣物種 */
    /* 植物 */
    { id:'palm',       cat:'plant', n:'林投樹',     e:'🌴', img:'node_palm',      where:'沙灘',        d:'台灣海邊最常見的樹,葉緣有刺;果實像鳳梨,能浮在海上順洋流傳播,老一輩用葉子編草蓆和籃子。' },
    { id:'bush',       cat:'plant', n:'構樹果叢',   e:'🌳', img:'node_bush',      where:'沙灘/森林/草原/山谷', d:'構樹全台灣的荒地都有,夏天結橘紅色的甜果實;鳥和松鼠愛吃,順便把種子帶到遠方。' },
    { id:'mush',       cat:'plant', n:'野菇圈',     e:'🍄', img:'node_mushroom',  where:'森林',        d:'菇不是植物,是真菌,靠分解落葉枯木過活;台灣山區的木耳、香菇都是可食的,但不認識的野菇絕不能吃。' },
    { id:'tree',       cat:'plant', n:'樟樹',       e:'🌲', img:'node_tree',      where:'森林',        d:'台灣最有代表性的大樹,葉子搓一搓有香味;一百年前台灣的樟腦產量是世界第一。年輪一圈代表一年。' },
    { id:'reed',       cat:'plant', n:'蘆葦叢',     e:'🎋', img:'node_reed',      where:'溪流/湖泊',   d:'台灣河口濕地常見,莖空心又輕又韌;根能吸掉水裡多餘的養分,是天然的淨水器。' },
    { id:'seedgrass',  cat:'plant', n:'咸豐草叢',   e:'🌾', img:'node_seedgrass', where:'草原',        d:'台灣到處都是的野草,種子頂端有倒鉤,會黏在動物的毛和人的褲子上——靠「動物」傳播。' },
    { id:'fibergrass', cat:'plant', n:'月桃叢',     e:'🌿', img:'node_fibergrass', where:'草原',       d:'月桃葉可以包粽子,莖裡的纖維又長又結實,原住民用它編織草蓆和繩子。' },
    { id:'lotus',      cat:'plant', n:'台灣萍蓬草', e:'🪷', img:'node_lotus',     where:'湖泊',        d:'台灣特有種水生植物,開黃色小花,只剩桃園的少數埤塘還有;葉柄有氣孔把空氣送到水底的根。' },
    { id:'glow',       cat:'plant', n:'螢光蕈',     e:'🍄', img:'node_glowshroom', where:'洞窟',       d:'阿里山、溪頭的潮濕林地夜裡會發出綠光的小菇——是化學反應的「生物發光」,不是燙的光。' },
    { id:'herb',       cat:'plant', n:'艾草',       e:'🍀', img:'node_herb',      where:'懸崖',        d:'端午節掛在門口的草,葉背有白毛;台灣民間用來做草仔粿、驅蚊、泡藥浴。沒認清楚的植物千萬別亂吃。' },
    { id:'grain',      cat:'plant', n:'小米',       e:'🌾', img:'node_grain',     where:'山谷',        d:'台灣原住民最重要的傳統穀物,耐旱好種;我們吃的米、麥、小米都是「種子」,裡面的澱粉是幼苗的便當。' },
    /* 動物 */
    { id:'fish',       cat:'animal', n:'台灣石𩼣',   e:'🐟', img:'node_fish',     where:'溪流/山谷',   d:'台灣溪流最常見的魚,身上有七條黑色橫紋,俗稱「石斑」;魚用鰓呼吸水裡的氧氣,鰭是牠的槳和舵。' },
    { id:'lakefish',   cat:'animal', n:'苦花魚',     e:'🐠', img:'node_lakefish', where:'湖泊',        d:'台灣鏟頜魚,喜歡乾淨冰涼的水,啃石頭上的藻類時會翻身閃出銀光;看到的位置比實際淺,是光的折射。' },
    { id:'chicken',    cat:'animal', n:'環頸雉',     e:'🐔', img:'node_chicken',  where:'草原',        d:'台灣平地草原的野生雉雞,公鳥脖子有白環、尾巴很長;鳥類卵生、有羽毛、恆溫,牠不太會飛但跑很快。' },
    { id:'goat',       cat:'animal', n:'長鬃山羊',   e:'🐐', img:'node_goat',     where:'草原',        d:'台灣特有種,也是台灣唯一的野生牛科動物;蹄的邊緣像橡膠,能在很陡的岩壁上跳來跳去。哺乳類胎生、喝奶長大。' },
    { id:'rabbit',     cat:'animal', n:'台灣野兔',   e:'🐇', img:'node_rabbit',   where:'草原',        d:'台灣特有亞種,住在平地草叢,不挖洞而是躲在草窩裡;門牙一輩子都在長,所以要一直啃東西磨牙。' },
    { id:'nest',       cat:'animal', n:'遊隼巢',     e:'🪺', img:'node_nest',     where:'懸崖',        d:'台灣北海岸和東部的海崖上住著遊隼,俯衝時速可超過 300 公里,是世界上最快的動物;巢築在崖壁天敵爬不到。' },
    { id:'hive',       cat:'animal', n:'野蜂巢',     e:'🐝', img:'node_hive',     where:'山谷',        d:'台灣的野蜂(東方蜂)採龍眼、荔枝的花蜜,順便幫花傳粉;蜂巢是六角形,最省材料又最堅固。' },
    { id:'gull',       cat:'animal', n:'海鷗小白',   e:'🕊', img:'gull_normal',   where:'沙灘',        d:'每年冬天黑尾鷗會從日本、韓國飛到台灣北海岸過冬;翅膀長又窄,能乘著海風滑翔很久不用拍翅。' },
    { id:'otter',      cat:'animal', n:'水獺阿獺',   e:'🦦', img:'npc_otter',     where:'營地商店',    d:'歐亞水獺,台灣本島已經看不到,只剩金門的溪流和湖泊還有不到 200 隻;牠們會用石頭敲開貝殼,是會用工具的動物。' },
    /* 岩石與海洋 */
    { id:'stone',      cat:'earth', n:'珊瑚礁岩',   e:'🪨', img:'node_stone',    where:'岩岸/懸崖/遺跡', d:'台灣南部和東部海岸的岩石很多是珊瑚骨骼堆成的;岩石會被風、雨、海浪慢慢磨碎,這叫「風化」與「侵蝕」。' },
    { id:'pebble',     cat:'earth', n:'卵石',       e:'⚪', img:'node_pebble',   where:'溪流/湖泊',      d:'台灣的溪流又短又急,石頭被水沖來沖去互相碰撞,稜角磨掉就變圓圓的卵石,溪口常堆成一片礫石灘。' },
    { id:'shell',      cat:'earth', n:'貝殼',       e:'🐚', img:'node_shell',    where:'岩岸/沙灘',      d:'貝殼是軟體動物的家,主要成分是碳酸鈣,和蛋殼一樣;台灣的貝塚遺址證明幾千年前的人就靠撿貝為生。' },
    { id:'trash',      cat:'earth', n:'海廢',       e:'♻', img:'node_trash',    where:'岩岸',           d:'台灣海岸每年淨灘撿到最多的是塑膠瓶、保麗龍和漁網;塑膠要幾百年才分解,海龜會把塑膠袋當水母誤食。' },
    { id:'ore',        cat:'earth', n:'鐵礦脈',     e:'🟫', img:'node_ore',      where:'洞窟/火山',      d:'鐵藏在礦石裡要高溫才能煉出來;台灣金瓜石、九份以前是東亞最大的金礦和銅礦產地。磁鐵會被鐵礦吸住。' },
    { id:'crystal',    cat:'earth', n:'水晶簇',     e:'💎', img:'node_crystal',  where:'洞窟/遺跡/火山', d:'水晶是慢慢長出來的規則形狀,叫「結晶」;鹽和糖也會結晶。台灣花蓮的豐田以前出產玉石。' },
    { id:'lavarock',   cat:'earth', n:'火山岩',     e:'🌋', img:'node_lava_rock', where:'火山',          d:'岩漿冷卻變硬就是火成岩,小洞是氣泡跑掉留下的;台灣的大屯山、龜山島、蘭嶼、綠島都是火山造成的。' },
    { id:'relic',      cat:'earth', n:'陶片與石器', e:'🏺', img:'node_relic',    where:'遺跡',           d:'台灣的十三行、卑南、大坌坑遺址都挖出過幾千年前的陶片和石器;考古學家靠這些碎片認識台灣的過去。' },
    /* 料理 */
    { id:'d_fish',    cat:'dish', n:'烤魚',     e:'🐟', img:'', where:'營火烹飪', d:'熱從表面「傳導」進魚肉,由外到內慢慢熟。' },
    { id:'d_jam',     cat:'dish', n:'野果醬',   e:'🫙', img:'', where:'營火烹飪', d:'小火讓水慢慢蒸發,果醬變濃稠;糖多也能防腐。' },
    { id:'d_soup',    cat:'dish', n:'野菇湯',   e:'🍲', img:'', where:'營火烹飪', d:'湯裡的熱靠「對流」上下翻滾,整鍋一起熱。' },
    { id:'d_stew',    cat:'dish', n:'鮮魚菇湯', e:'🥘', img:'', where:'營火烹飪', d:'煮到 100°C 的沸點能殺死細菌,野外的水一定要煮開。' },
    { id:'d_egg',     cat:'dish', n:'煎蛋',     e:'🍳', img:'', where:'營火烹飪', d:'蛋白遇熱從透明變白,是蛋白質「變性」——變了就變不回去。' },
    { id:'d_bread',   cat:'dish', n:'小米餅',   e:'🥞', img:'', where:'營火烹飪', d:'小米磨成粉加水,澱粉遇熱糊化就變好消化;原住民的小米糕就是這樣做的。' },
    { id:'d_pudding', cat:'dish', n:'羊奶布丁', e:'🍮', img:'', where:'營火烹飪', d:'奶加熱後蛋白質凝固,冷卻就變成會晃的布丁。' },
    /* 科技 */
    { id:'torch',   cat:'tech', n:'火把',  e:'🔦', img:'', where:'科技研究', d:'燃燒三要素:可燃物、空氣(氧)、溫度,缺一不可。' },
    { id:'pulley',  cat:'tech', n:'滑輪',  e:'📦', img:'', where:'科技研究', d:'定滑輪改變施力方向,動滑輪能省一半力氣。' },
    { id:'wheel',   cat:'tech', n:'水車',  e:'🎡', img:'', where:'科技研究', d:'流動的水推動葉片——水的「動能」變成轉動的能量;台灣的溪流落差大,以前很多水車磨坊。' },
    { id:'circuit', cat:'tech', n:'電路',  e:'💡', img:'', where:'科技研究', d:'電要繞成一個閉合的圈才會流;金屬導電、塑膠不導電。' },
    /* 島嶼謎題 */
    { id:'pz_forest',  cat:'puzzle', n:'年輪樹樁',   e:'🪵', img:'', where:'森林', d:'年輪一圈一年;寬圈=雨水多的好年。' },
    { id:'pz_river',   cat:'puzzle', n:'水車座',     e:'⚙', img:'', where:'溪流', d:'水往低處流,落差越大推力越強。' },
    { id:'pz_rock',    cat:'puzzle', n:'潮池',       e:'🦀', img:'', where:'岩岸', d:'漲潮退潮是月亮的引力拉著海水造成的。' },
    { id:'pz_grass',   cat:'puzzle', n:'風向草',     e:'🍃', img:'', where:'草原', d:'草往同一邊倒,就知道這裡常吹哪個方向的風;台灣冬天吹東北季風、夏天吹西南季風。' },
    { id:'pz_lake',    cat:'puzzle', n:'湖心石碑',   e:'🪨', img:'', where:'湖泊', d:'光在水裡會折射,看到的東西位置會偏。' },
    { id:'pz_cave',    cat:'puzzle', n:'迴聲池',     e:'🔊', img:'', where:'洞窟', d:'聲音撞到硬牆會反彈回來,就是回聲。' },
    { id:'pz_cliff',   cat:'puzzle', n:'風之柱',     e:'🗼', img:'', where:'懸崖', d:'越高的地方空氣越稀薄、氣壓越低。' },
    { id:'pz_valley',  cat:'puzzle', n:'磨坊遺址',   e:'🎡', img:'', where:'山谷', d:'磨坊靠水車把水的能量變成磨穀子的力。' },
    { id:'pz_ruins',   cat:'puzzle', n:'遺跡機關',   e:'🗿', img:'', where:'遺跡', d:'金屬是導體,把電路接成圈機關才會動。' },
    { id:'pz_volcano', cat:'puzzle', n:'火山口觀測台', e:'🌋', img:'', where:'火山', d:'島是海底火山噴出的岩漿堆起來的;火山灰讓土地變肥沃。台灣的龜山島就是這樣誕生的。' },
    /* 夜襲魔物 */
    { id:'shadow', cat:'monster', n:'影魔',   e:'👤', img:'mon_shadow', where:'夜襲', d:'影子是光被擋住形成的;光一照,影子就不見了。' },
    { id:'beetle', cat:'monster', n:'鐵甲蟲', e:'🪲', img:'mon_beetle', where:'夜襲', d:'磁鐵只吸鐵、鈷、鎳這類金屬,不吸銅和鋁。' },
    { id:'bat',    cat:'monster', n:'夜蝠',   e:'🦇', img:'mon_bat',    where:'夜襲', d:'蝙蝠發出超音波、聽回聲來找路,巨響會干擾牠。台灣有 30 多種蝙蝠。' },
    { id:'boar',   cat:'monster', n:'野豬',   e:'🐗', img:'mon_boar',   where:'夜襲', d:'台灣野豬用鼻子拱土找食物,山上的農田常被牠翻;遇到牠要保持距離、慢慢退開。' },
    /* ★ v1.11.0 甲/乙 */
    { id:'slime',    cat:'monster', n:'黏泥怪', e:'🟢', img:'mon_slime',    where:'夜襲(第 5 天起)、遺跡地下層', d:'鹽會把水從細胞裡吸出來(滲透作用),所以蛞蝓、蝸牛遇到鹽會脫水。醃菜、鹹魚也是同一個原理。' },
    { id:'ember',    cat:'monster', n:'火精',   e:'🔥', img:'mon_ember',    where:'夜襲(第 5 天起)、遺跡地下層', d:'燃燒三要素:可燃物、氧氣、溫度。潑水同時降溫又隔絕空氣;油鍋起火不能潑水,要蓋鍋蓋。' },
    { id:'basilisk', cat:'monster', n:'石化蛇', e:'🐍', img:'mon_basilisk', where:'夜襲(第 9 天起)、遺跡地下層', d:'光遇到光滑表面會反射,入射角等於反射角;潛望鏡、後照鏡都靠這個原理。' },
    { id:'spark',    cat:'monster', n:'雷精',   e:'⚡', img:'mon_spark',    where:'夜襲(第 9 天起)、遺跡地下層', d:'金屬是導體、橡膠塑膠是絕緣體;電線外面包塑膠、電工戴橡膠手套,都是為了不讓電流過到人身上。' },
    { id:'guardian', cat:'monster', n:'守墓石像', e:'🗿', img:'mon_guardian', where:'遺跡地下層 B3', d:'聲音是振動;把振動的頻率對上物體本身的頻率會共振,古時候軍隊過橋要打散步伐就是怕共振。' }
  ];
  D.codex = function(id){ var i; for(i=0;i<D.CODEX.length;i++){ if(D.CODEX[i].id===id) return D.CODEX[i]; } return null; };
  D.CODEX_MS = [ { at:10, shell:10, tech:2 }, { at:20, shell:15, tech:3 }, { at:30, shell:20, tech:4 }, { at:40, shell:30, tech:5 }, { at:50, shell:50, tech:8 } ];

  /* ══════════════════════════════════════════════════════════════════════════
   * ★ v1.7.0(2026-09-12 P4-b・老師「繼續」)— 🐾 動物訓練師 NPC(第三十六章:向動物 NPC 學習可換取四維 +1,每位每週限 1 次;
   *   練的是「解法知識」不是純數值):四位島民各守一區,對話 → 上課 3 題(答對 ≥2 才算學會)→ 對應四維 +1(上限 STAT_MAX)+ 對應技能 EXP +5。
   *   週 = Math.floor((day-1)/7);存 ISL.train[id] = 上次受訓的週序。上課耗 1 AP。O 甲:擬人化小動物。
   * ══════════════════════════════════════════════════════════════════════════ */
  D.TRAINERS = [
    { id:'crab', n:'陸蟹教練',   e:'🦀', img:'npc_crab', sz:72,   /* ★ v1.152.0 顯示高度 px(玩家 96px 為基準):陸蟹比人小很多,取 0.75 倍 */ stat:'dex', skill:'fish',     zone:'rock',   spot:{x:24,y:6},
      hello:[ '喀嚓喀嚓!我是陸蟹教練,老家在墾丁的海岸林。看我這對鉗子——又準又穩,這就是「巧手」。', '巧手不是天生的,是練出來的:眼睛先看準,手再慢慢跟上。', '想學?我出三個問題,答對兩題,你的手就會更聽話。' ],
      lesson:'拖東西的時候,先看清楚要放的格子,再一次到位——手忙腳亂只會放錯。',
      d:'台灣墾丁的陸蟹平常住在海岸林裡,每年夏天滿月夜會集體下海產卵,過馬路時需要人幫忙護送。' },
    { id:'deer', n:'梅花鹿教練', e:'🦌', img:'npc_deer', sz:106,   /* ★ v1.152.0 顯示高度 px(玩家 96px 為基準):梅花鹿肩高與小學生相近,取 1.1 倍 */ stat:'mov', skill:'gather',   zone:'grass',  spot:{x:26,y:14},
      hello:[ '嗨,我是梅花鹿教練!我們梅花鹿曾經在台灣消失,後來在墾丁重新野放回來了。草原上沒有誰跑得過我。', '「腳程」靠的是節奏:呼吸、步伐、看路,三件事一起做。', '答對我兩題,你走路就會更輕快。' ],
      lesson:'走遠路要走「直線」和「乾地」——淺水會慢 60%,繞一點路反而快。',
      d:'台灣梅花鹿身上有白色梅花斑;野外族群曾在 1969 年絕跡,靠墾丁的復育計畫才重新回到草原上。' },
    { id:'bear', n:'台灣黑熊師傅',   e:'🐻', img:'npc_bear', sz:192,   /* ★ v1.152.0 顯示高度 px(玩家 96px 為基準):台灣黑熊站起來約小孩兩倍高,老師指定大 1 倍 ⇒ 2 倍 */ stat:'pow', skill:'chop',     zone:'forest', spot:{x:26,y:13},
      hello:[ '吼——別怕,我是台灣黑熊師傅,胸前這個 V 字是我的招牌。這片森林的樹我都認識。', '「力氣」不是硬拉,是用對地方:槓桿、節奏、還有休息。', '答對兩題,我教你怎麼一斧劈得更深。' ],
      lesson:'連點的時候「有節奏」比「拼命點」有效——每一下都用力,手很快就痠了。',
      d:'台灣黑熊胸前有 V 字白毛;牠們會爬樹、會游泳,冬天在樹洞裡休息,靠秋天吃下的脂肪過冬。' },
    { id:'owl',  n:'領角鴞博士', e:'🦉', img:'npc_owl', sz:72,   /* ★ v1.152.0 顯示高度 px(玩家 96px 為基準):領角鴞是小型貓頭鷹,取 0.75 倍(再小就不好點) */  stat:'wit', skill:'research', zone:'river',  spot:{x:6,y:15},
      hello:[ '咕——我是領角鴞博士,台灣最常見的貓頭鷹,溪邊這棵樹是我的圖書館。', '「巧思」就是自然課老師說的:先觀察,再推理,最後動手驗證。', '答對兩題,你的腦筋會更靈光。' ],
      lesson:'拼圖卡住時,先從「終點」往回推——路只有一條能通,先排除不可能的。',
      d:'貓頭鷹的頭能轉 270 度,羽毛邊緣像梳子,飛起來幾乎沒聲音;牠是夜行性,靠大眼睛和超靈敏的耳朵找獵物。' }
  ];
  D.trainer = function(id){ var i; for(i=0;i<D.TRAINERS.length;i++){ if(D.TRAINERS[i].id===id) return D.TRAINERS[i]; } return null; };
  D.TRAIN_NEED = 2;   /* 3 題答對 ≥2 才算學會 */
  D.QUIZ = D.QUIZ || {};
  D.QUIZ.train_dex = [
    { q:'用鑷子夾小東西時,為什麼要看著尖端?', o:['眼睛看準,手才知道要往哪動','鑷子的尖端會自己感應找到東西','看著手腕的動作,會夾得比較準','其實不用看,憑感覺夾也能夾到'], a:0, why:'手眼協調:眼睛給位置,手照著做。' },
    { q:'螃蟹夾東西用的「鉗子」是什麼構造?', o:['像鑷子一樣的槓桿','像吸盤一樣,靠吸力吸住東西','像漁網一樣,把東西整個網住','像釣魚鉤一樣,把東西勾住'], a:0, why:'鉗子是一種槓桿,支點在關節,省力又精準。' },
    { q:'把石頭疊高不倒,最重要的是?', o:['重心放在下面的石頭上方','挑選的每一顆石頭都要盡量圓','堆疊的動作要盡量快,越快越穩','故意用最小顆的石頭墊在最上面'], a:0, why:'重心落在支撐面內,東西就不會倒。' },
    { q:'穿針引線時線一直穿不過,該怎麼辦?', o:['把線頭捻尖、對準針孔慢慢穿','不管三七二十一,直接用力硬戳進去','閉上一隻眼睛,單眼瞄準去穿針孔','乾脆換一條更粗的線,比較好抓握'], a:0, why:'細小的動作要「慢而準」,力氣大沒有用。' },
    { q:'手的哪個部位讓我們能抓握東西?', o:['能和其他手指相對的大拇指','手掌上一條一條彎彎曲曲的紋路','手指最前端那一小片硬硬的指甲','連接手掌和手臂那一段的手腕骨頭'], a:0, why:'大拇指能「對掌」,所以人類能拿工具。' }
  ];
  D.QUIZ.train_mov = [
    { q:'跑步時為什麼要配合呼吸?', o:['肌肉需要氧氣才有力氣','配合呼吸據說能讓腳變得更長','憋著氣不呼吸反而能跑得更快','其實配合呼吸和跑步一點關係也沒有'], a:0, why:'肌肉活動要用氧氣,呼吸跟不上就會喘、沒力。' },
    { q:'鹿的蹄分成兩瓣,有什麼好處?', o:['抓地力強,跑在草地和坡上不打滑','分成兩瓣比較好看,同伴才認得出來','張開來像蹼一樣,可以在水裡游得快','可以像手一樣夾住東西,方便抓食物'], a:0, why:'兩瓣蹄能張開,增加接觸面、不易滑。' },
    { q:'走在淺水裡為什麼比走在沙地慢?', o:['水的阻力比空氣大','是因為水的溫度太冰冷了','是因為水裡剛好有魚游過','是因為沙地踩起來特別有彈性'], a:0, why:'液體的阻力大,腳要花更多力氣推開水。' },
    { q:'長跑選手跑到一半覺得累,最好的做法是?', o:['放慢速度、調整呼吸再繼續','立刻停下來坐在地上休息一陣子','憋住呼吸不喘氣,用力往前衝刺','一口氣灌下大量的水再繼續跑'], a:0, why:'調整節奏讓身體恢復,才能跑得更遠。' },
    { q:'動物的「骨骼」和「肌肉」誰負責讓身體動?', o:['肌肉收縮拉動骨頭','其實是骨頭自己在動','其實是靠皮膚在動','其實是靠血液在動'], a:0, why:'肌肉收縮拉動骨頭,關節當作轉軸。' }
  ];
  D.QUIZ.train_pow = [
    { q:'砍樹時斧頭要從哪個角度砍最有效?', o:['斜著砍,讓刀刃切進木紋','垂直對著樹幹,用力正對著砍下去','角度隨便都可以,亂砍也沒關係','只需要輕輕砍在樹皮表面就好'], a:0, why:'斜切能順著木頭纖維劈開,比直砍省力。' },
    { q:'用長棍撬大石頭,支點放哪裡最省力?', o:['靠近石頭那邊','支點放在靠近手握的那一端','支點放在整根長棍的正中間','根本不需要用到任何支點'], a:0, why:'槓桿:支點離重物越近、離施力越遠,越省力。' },
    { q:'搬重物時正確的姿勢是?', o:['蹲下、背打直、用腿的力量站起來','彎下腰、用背的力量把東西拉起來','用單手抓住,另外一隻手空出來扶著','一口氣用力甩,把東西整個甩到肩膀上'], a:0, why:'腿的肌肉最有力,背打直才不會受傷。' },
    { q:'黑熊胸前的白色 V 字有什麼用?', o:['是台灣黑熊的特徵,方便辨認','到了晚上會發亮,用來嚇走敵人','白色的毛特別厚,冬天可以保暖','只是好看的花紋,沒有特別用途'], a:0, why:'台灣黑熊的胸前 V 字是牠的身分證。' },
    { q:'連續用力敲東西,為什麼手會痠?', o:['肌肉一直收縮沒休息,累積疲勞','手臂裡的骨頭被震得越來越短了','手上的血液慢慢變少,不夠用了','手臂吸收了力量,所以整隻變重'], a:0, why:'肌肉需要休息恢復,有節奏地出力才持久。' }
  ];
  D.QUIZ.train_wit = [
    { q:'貓頭鷹飛起來幾乎沒聲音,是因為?', o:['羽毛邊緣像梳子,能打散氣流','貓頭鷹飛行的速度本來就非常緩慢','貓頭鷹的翅膀長得特別小又輕巧','晚上的森林本來就比較安靜沒聲音'], a:0, why:'特殊的羽毛結構減少空氣的擾動,所以安靜。' },
    { q:'自然課的「科學方法」第一步是?', o:['觀察','直接猜答案','先做實驗','問別人'], a:0, why:'先觀察現象,才能提出問題和假設。' },
    { q:'走迷宮時卡住了,聰明的做法是?', o:['從終點往回找,排除死路','乾脆閉上眼睛,隨便亂走看看','原地站著不動,等別人來帶路','把每一條岔路都各走一遍看看'], a:0, why:'逆推與排除法能大幅減少要試的路線。' },
    { q:'貓頭鷹的眼睛長在正前方,有什麼好處?', o:['能判斷距離(立體視覺)','讓牠不管白天晚上都看得比較遠','讓牠的眼睛在晚上會微微發亮','讓牠不用轉頭也能看到後面'], a:0, why:'兩眼視野重疊才能判斷遠近,適合抓獵物。' },
    { q:'做完實驗結果和猜的不一樣,應該?', o:['誠實記錄,想想為什麼','偷偷把記錄下來的數據改掉','這次的結果乾脆完全不要記錄','什麼都不管,直接再重新猜一次'], a:0, why:'錯的假設也是發現,科學就是這樣進步的。' }
  ];
  D.SCENE.rock.trainer = 'crab'; D.SCENE.grass.trainer = 'deer'; D.SCENE.forest.trainer = 'bear'; D.SCENE.river.trainer = 'owl';
  D.IMG.npc_crab = 'island_npc_crab.png'; D.IMG.npc_deer = 'island_npc_deer.png'; D.IMG.npc_bear = 'island_npc_bear.png'; D.IMG.npc_owl = 'island_npc_owl.png';
  D.CODEX.push({ id:'crab', cat:'animal', n:'陸蟹教練',   e:'🦀', img:'npc_crab', where:'岩岸', d:'墾丁的陸蟹住在海岸林,夏天滿月夜集體下海產卵,是台灣特有的生態奇景。' });
  D.CODEX.push({ id:'deer', cat:'animal', n:'梅花鹿教練', e:'🦌', img:'npc_deer', where:'草原', d:'台灣梅花鹿野外族群曾絕跡,靠墾丁復育重新回到草原;身上的白斑像梅花。' });
  D.CODEX.push({ id:'bear', cat:'animal', n:'台灣黑熊師傅', e:'🐻', img:'npc_bear', where:'森林', d:'台灣黑熊是台灣唯一的熊,胸前有 V 字白毛;野外只剩幾百隻,是瀕臨絕種的保育類。' });
  D.CODEX.push({ id:'owl',  cat:'animal', n:'領角鴞博士', e:'🦉', img:'npc_owl',  where:'溪流', d:'領角鴞是台灣都市和郊山最常見的貓頭鷹,晚上「嘓—嘓—」叫;羽毛像梳子,飛起來幾乎沒聲音。' });

  /* ══════════════════════════════════════════════════════════════════════════
   * ★ v1.8.0(2026-09-12・老師三項需求)— ①動態背景(邏輯在 index 的 islAmb*:雲影/水面反光與浪/風中飄葉花瓣/風紋/雨;資源點植物 CSS 搖曳)
   *   ②天氣系統 WEATHER:晴天/毛毛雨/颱風,每日由 seed(uid|day|wx)決定(第 1~2 天必晴、颱風不連兩天),影響動物出沒與植物生長
   *   ③台灣化:所有自然生態改為台灣物種(見 SCENE 各 label、ITEMS、ANIMALS、CODEX、訓練師/阿獺文案)
   * ══════════════════════════════════════════════════════════════════════════ */
  D.WEATHER = {
    sunny:   { n:'晴天',   e:'☀', p:0.6, wind:1,   tint:null,               d:'太陽很大,萬物照常生長。台灣夏天的晴天要記得補水、戴帽子。',
               fx:'動物照常出沒;農田要自己澆水。' },
    rain:    { n:'毛毛雨', e:'🌧', p:0.3, wind:1.4, tint:'rgba(60,80,120,.18)', d:'台灣一年有一半的日子在下雨,春天的梅雨、夏天的午後雷陣雨都是水氣遇冷凝結變成的。',
               fx:'雨水幫農田澆水;魚、菇多長 1 個;野生動物躲雨(出現機率減半);水桶架多接 3 淡水。' },
    typhoon: { n:'颱風',   e:'🌀', p:0.1, wind:3,   tint:'rgba(25,35,60,.38)', d:'颱風是熱帶海面上的巨大低氣壓,在北半球逆時針旋轉;台灣每年夏秋平均會遇到 3~4 個。狂風暴雨時千萬不要靠近海邊和溪流!',
               fx:'走路慢 20%;溪魚與野生動物全部躲起來;資源點少 30%;漂流物多 2 個;夜裡魔物也躲雨(不夜襲);過後農田可能倒伏、建築耐久 −10。' }
  };
  D.WEATHER_ORDER = ['sunny', 'rain', 'typhoon'];
  D.STORY.typhoon = [ '風好大……樹整棵在搖,雨是橫著打過來的。', '自然課說過:颱風是海上的巨大低氣壓,逆時針轉,中心叫颱風眼。', '今天不能去溪邊,也不能去海邊。先把營地的東西綁好。' ];
  D.STORY.rainFirst = '滴滴答答……是毛毛雨。雨水會幫我澆田,可是動物們都躲起來了。';

  /* ══════════════════════════════════════════════════════════════════════════
   * ★ v1.14.0(2026-09-12・老師「繼續完成荒島求生」)— 📋 營地留言板 + 📜 阿獺委託板
   *   留言板(第三十七章「營地留言板」常駐展示版):存 ISL.board=[{n,t,at,day,own}],上限 BOARD_MAX,自己寫的與好友信件「📌 釘上」的都留著,不即讀即刪。
   *   委託板(第二十九章 NPC 委託):每遊戲日 seed=hash(uid|day|quest) 抽 QUEST.perDay 張;前兩張只從 basic 池抽,第三張(困難)從全部可接池抽、數量 ×hardMul、
   *   額外給 hardGive 之一;報酬貝幣 = round(SHOP.sell 單價 × 數量 × rewardMul) + rewardFlat;完成存 ISL.quest={day,done:{id:1},total};累計里程碑 QUEST.MS。
   *   need:{zone}|{bld}|{any:[…]} 決定「玩家現在有辦法取得」才會抽到(避免抽到還沒開的區域的東西)。
   * ══════════════════════════════════════════════════════════════════════════ */
  D.BOARD_MAX = 20;
  D.BOARD_TEXT_MAX = 40;
  D.QUEST = {
    perDay: 3, hardMul: 1.5, rewardMul: 1.6, rewardFlat: 2,
    pool: [
      { item:'wood',     min:4, max:8, basic:true,  why:'阿獺想修補河邊的小木橋——木材輕又能浮在水上,是天然的建材。' },
      { item:'stone',    min:3, max:6, basic:true,  why:'水獺會用石頭當工具敲開貝殼,這是少數會用工具的哺乳類喔。' },
      { item:'fiber',    min:4, max:8, basic:true,  why:'林投葉的纖維又長又韌,阿獺想編一張新的漁網。' },
      { item:'leaf',     min:3, max:6, basic:true,  why:'大片的葉子可以包食物、擋雨,葉子上的蠟質層讓水珠會滾走。' },
      { item:'berry',    min:3, max:6, basic:true,  why:'構樹的果實鳥和松鼠都愛吃,吃下去再把種子帶到別處——這叫種子傳播。' },
      { item:'shell',    min:2, max:4, basic:true,  why:'貝殼是碳酸鈣做的,阿獺收集起來磨成貝幣。' },
      { item:'pebble',   min:3, max:6, basic:true,  why:'卵石被溪水滾了幾百年才變圓,阿獺想拿來鋪店門口。' },
      { item:'feather',  min:2, max:4, basic:true,  why:'羽毛中空又輕,鳥才飛得起來;阿獺拿來當筆寫帳本。' },
      { item:'fish',     min:2, max:4, basic:true,  why:'水獺一天要吃掉體重 15% 的魚!阿獺今天想吃鮮的。' },
      { item:'mushroom', min:2, max:4, need:{zone:'forest'}, why:'野菇不是植物是真菌,不會行光合作用,靠分解落葉長大。' },
      { item:'reed',     min:3, max:6, need:{zone:'river'},  why:'蘆葦的莖裡有空氣通道,長在水邊也不會悶死,拿來鋪水道最好。' },
      { item:'trash',    min:3, max:6, need:{zone:'rock'},   why:'阿獺會把海廢分類回收,塑膠在海裡幾百年都不會消失。' },
      { item:'seed',     min:2, max:4, need:{zone:'forest'}, why:'一顆種子裡有胚和養分,阿獺想在店後面種一小片田。' },
      { item:'egg',      min:2, max:3, need:{any:[{zone:'cliff'},{bld:'pen'}]}, why:'蛋殼有幾千個小氣孔讓小雞呼吸,阿獺想做煎蛋。' },
      { item:'milk',     min:1, max:3, need:{bld:'pen'},      why:'羊奶要煮過才安全,加熱能殺死細菌——這叫巴斯德殺菌法。' },
      { item:'grain',    min:2, max:4, need:{any:[{zone:'valley'},{bld:'farm'}]}, why:'小米很耐旱,是台灣原住民最早種的穀物之一。' },
      { item:'d_fish',   min:1, max:2, need:{bld:'campfire'}, why:'烤魚用的是「輻射」和「傳導」把熱送進魚肉裡。' },
      { item:'d_soup',   min:1, max:2, need:{bld:'campfire'}, why:'湯裡的熱靠「對流」上下翻滾,每一口都熱呼呼。' },
      { item:'d_jam',    min:1, max:2, need:{bld:'campfire'}, why:'果醬糖分高,細菌吸不到水就長不了,所以能放很久。' },
      { item:'ore',      min:2, max:4, need:{zone:'cave'},    why:'鐵礦要用高溫把氧拿掉才變成鐵,這叫還原反應。' },
      { item:'crystal',  min:1, max:2, need:{zone:'cave'},    why:'水晶是石英慢慢結晶成的,六角柱是它天生的形狀。' },
      { item:'herb',     min:1, max:3, need:{zone:'cliff'},   why:'艾草的葉子背面有白絨毛,能減少水分蒸發,才長得住懸崖。' },
      { item:'honey',    min:1, max:2, need:{zone:'valley'},  why:'蜜蜂用翅膀搧風把花蜜的水分蒸發掉,才變成濃濃的蜂蜜。' },
      { item:'relic',    min:1, max:1, need:{zone:'ruins'},   why:'遺物是古人留下的線索,阿獺想放在店裡當展示品。' }
    ],
    hardGive: [ { item:'seed', n:2 }, { item:'water', n:3 }, { kind:'tech', n:1 }, { item:'herb', n:1 }, { item:'d_soup', n:1 } ],
    MS: [ { at:5, shell:20 }, { at:15, shell:50 }, { at:30, shell:100 }, { at:50, shell:200 } ],
    intro: [ '這是我的「委託板」——島上大家有需要的東西都會貼在這裡。', '幫忙送來,我付貝幣;每天都會換新的三張委託。', '第三張比較難,但報酬也比較好,還會多送一樣東西喔!' ],
    thanks: [ '太好了,謝謝你!', '正是我要的!', '有你在這座島真好。', '這批品質不錯喔!' ]
  };

  /* ══════════════ ★ v1.22.0(2026-09-13・老師四項):回合制遇敵戰鬥 + 多樣武器 ══════════════ */
  /* 魔物戰鬥數值(基準=第 1 級,依區域 order 逐級成長:hp +18%/級、atk +12%/級;def/spd 固定)。fear=怕的工具(沿用 MONSTERS.tool,🧠 智取用) */
  D.MON_BT = {   /* ★ v1.225.0 B1 基礎攻擊全部 ×1.35(比例減傷後原數值在前期幾乎打不痛) */
    boar:     { hp:26, atk:8,  def:1, spd:6,  crit:10, drop:{ shell:[2,4], item:'fiber',   p:0.5 }, d:'橫衝直撞的野豬,皮厚但笨。' },
    beetle:   { hp:30, atk:7,  def:3, spd:3,  crit:5,  drop:{ shell:[2,4], item:'ore',     p:0.25 }, d:'鐵甲很硬,普通攻擊會被彈掉一些。' },
    slime:    { hp:22, atk:7,  def:0, spd:4,  crit:5,  drop:{ shell:[1,3], item:'water',   p:0.5 }, d:'軟軟的,打起來不痛不癢,但會黏住你。' },
    bat:      { hp:20, atk:9,  def:1, spd:9,  crit:15, drop:{ shell:[2,5], item:'feather', p:0.6 }, d:'飛得快,常常先手。' },
    shadow:   { hp:28, atk:11,  def:1, spd:7,  crit:15, drop:{ shell:[3,6], item:'crystal', p:0.2 }, d:'影子怪,怕光。' },
    ember:    { hp:32, atk:12,  def:2, spd:5,  crit:10, drop:{ shell:[3,6], item:'ore',     p:0.4 }, d:'火精,碰到會燙傷。' },
    basilisk: { hp:36, atk:11,  def:3, spd:5,  crit:20, drop:{ shell:[4,7], item:'relic',   p:0.3 }, d:'石化蛇,被牠瞪到會暈眩。' },
    spark:    { hp:30, atk:11, def:1, spd:10, crit:20, drop:{ shell:[4,7], item:'crystal', p:0.35 }, d:'雷精,又快又痛,偶爾會讓你觸電麻痺。', stunOnHitP:20 },   /* ★ v1.242.0 老師「其他照建議修改」— 攻擊 14→11:雷精是全野生魔物基礎攻擊最高的一隻(懸崖/遺跡同級距其餘魔物都在 10~13),下修到同級距上緣,仍保留高速/高爆擊/觸電麻痺的定位特色 */   /* ★ v1.213.0 老師「技能清單稽核:補齊麻痺/免疫不利狀態」— 稽核發現戰鬥系統裡魔物從來不會對玩家隊伍施加任何不利狀態(hitDownP/spdDownP/seal/stun 全部只有「玩家隊友打魔物」這個方向),導致就算補一個「免疫不利狀態」天賦也無事可防、變成死鍵。補這 20% 麻痺機率讓雷精真的會麻痺人,免疫天賦才有意義(見下方 D.PET_CMDS sandwind 的 immuneAll)。 */
    guardian: { hp:80, atk:16, def:4, spd:3,  crit:10, drop:{ shell:[10,15], item:'relic', p:1 },  d:'守墓石像。' }
  };
  /* 各區「踩地雷式」遇敵:每遊戲日依 seed 在可走格藏 n 個遇敵點(離出生/出口/資源點 ≥3 格),踩到就跳出魔物;from=第幾天起才有;lv=魔物等級(= 區域 order) */
  /* ★ v1.163.0 有了組隊系統(主角+3 隊友)之後,各區魔物的「數量」與「等級」全表重排。
     num:[最少,最多] = 一場戰鬥會出現幾隻(老師需求:較難的區域 2~4 隻,最多 4 隻);
     lv:[最低,最高]  = 該區魔物等級抽樣範圍。
     ⚠ v1.164.0 沙盤實跑後下修:MON_LV_HP 是每級 +18% HP、MON_LV_ATK 每級 +12% 攻擊,
       等級一拉到 30 幾,一隻魔物的 HP 就變成 7 倍、攻擊 5 倍,再乘上「一場 4 隻」,
       學生會在遺跡/火山被秒殺。現在的級距是舊版(等級＝區域 order,1~4)的約 3~4 倍,
       正好抵掉「一次要打 2~4 隻」,再由隊友把差距補回來。⚠ 這組數字要等老師實測再微調。
     n  = 舊的「踩地雷」隱藏遇敵點數量,P4 改成步數遇敵後這欄就會停用,先保留避免 P1 動到現行流程。 */
  D.ENC = {
    /* ★ v1.185.0 老師「沙灘上改成不會有戰鬥,作為安全的初階採集點」——
       islEncStep()(minigame_index.html)的判斷是 `E = db.ENC && db.ENC[_IS.zone]; if(!E) return false;`,
       單一出口:只要沙灘不在這張表裡,步數遇敵就永遠讀不到設定、永遠不會觸發戰鬥,不必額外加 if(zone!=='beach') 這種散落各處的例外。
       ⚠ 沙灘原本的舊踩地雷式遇敵(islSpawnDaily/islMineCheck)也共用同一張 D.ENC[zoneId] 讀值,一併停用,不會有漏網的舊制殘留。
       ⚠ GM 專用的「⚔ 測試戰鬥」鈕(islBtTest,非管理員看不到)仍可在沙灘手動觸發(E 讀不到時退回野豬/Lv1),
         這是刻意保留的 QA 工具,不影響學生看到的沙灘體驗。
       ⚠ D.ENC_TEAM_HINT 的 beach:0 維持不動(沙灘本來就不需要隊友提醒),不影響本次修改。 */
    /* ★ v1.241.0(老師「遊戲初期森林中小怪攻擊力太強了(主角 hp80 被打一下 25)。重新調整成合理的新手難度。
       後面地圖怪物升級可以漸漸有難度」)— 實算出 25 這個數字是怎麼來的:森林魔物等級 3~7,每級 +23% 攻擊
       (D.BT.MON_LV_ATK,v1.228.0 為了後期難度調上去的),Lv7 的虎頭蜂兵 = 9 ×(1+0.23×6) ≒ 21,再吃一次
       暴擊 ×1.5 就是 32;主角剛上島沒防具(防禦 0、比例減傷等於沒有)、HP 只有 80 ⇒ 一場 2~3 隻,兩回合就躺。
       ⇒ 前四區的「等級起點」整條往下拉、森林改成一次最多 2 隻,讓新手區真的像新手區;
         湖泊之後維持原本的坡度(只往前平移一到兩級),遺跡/火山完全不動,後期難度不變。
       修完的森林:Lv1~3,一下最痛 ≒ 11(暴擊 17),打滿 2 隻一回合約 20,HP80 撐得住 3~4 回合。 */
    forest:  { n:2, from:1,  mons:['boar','beetle'],              num:[1,2], lv:[1,3] },
    grass:   { n:2, from:1,  mons:['boar','slime'],               num:[2,3], lv:[3,6] },
    river:   { n:2, from:1,  mons:['slime','bat'],                num:[2,3], lv:[6,10] },
    rock:    { n:2, from:1,  mons:['beetle','slime'],             num:[2,3], lv:[10,14] },
    lake:    { n:3, from:1,  mons:['slime','bat'],                num:[3,4], lv:[14,19] },
    cave:    { n:3, from:1,  mons:['bat','shadow','beetle'],      num:[3,4], lv:[18,24] },
    cliff:   { n:3, from:1,  mons:['spark','harpy','rockslide'],  num:[3,4], lv:[23,29] },   /* ★ v1.242.0 野豬(boar,森林/草原就有)移出懸崖名單——懸崖三種原生魔物(雷精/風鳶妖/落石魔)已經足夠,不必混進其他區域的魔物 */
    valley:  { n:3, from:1,  mons:['ember','beetle'],             num:[3,4], lv:[28,33] },
    ruins:   { n:4, from:1,  mons:['shadow','basilisk','spark'],  num:[4,4], lv:[33,39] },
    volcano: { n:4, from:1,  mons:['ember','basilisk'],           num:[4,4], lv:[38,45] }
  };   /* ★ v1.196.0 老師需求「魔物數量再增加,小怪讓主角群四打一太沒難度了」— 每區 num 下限與上限都往上調一格(森林~山谷從「1~2/2~2/2~3/3~3」上修到「2~3/3~4」區間,遺跡/火山原本上限就是設計决定的 4,直接把下限也頂到 4,固定滿編)。維持不變的只有「最多 4 隻」這個既有的設計上限(v1.163.0 老師裁定④)。 */
  /* ★ v1.163.0 野外遇敵改「步數制」(老師需求 5):每走 min~max 步隨機遭遇一次;
     戰鬥結束後 safeSteps 步內不再觸發,避免剛打完原地又被纏上。P4 於 index 端 islTick 接上。 */
  D.ENC_STEP = { min:15, max:30, safeSteps:8 };
  /* ★ v1.163.0 隊伍未滿提醒:進入區域時若隊友數 < needFrom[zone] 就提醒去招募(只提醒,不擋人) */
  D.ENC_TEAM_HINT = { beach:0, forest:1, grass:1, river:1, rock:2, lake:2, cave:2, cliff:2, valley:3, ruins:3, volcano:3 };
  D.BT = {
    FIST_ATK: 4, BASE_DEF: 0, POW_ATK: 0.3, DEX_HIT: 0.6, MOV_SPD: 1, WIT_STUN: 14,   /* 徒手攻擊 4;力氣每點 +0.5 攻;巧手每點甜蜜點 +0.6%;巧思 ≥14 智取免答 */
    DEFEND_CUT: 0.5, DEFEND_HEAL: 3,          /* 🛡 防禦:下一次受傷減半 + 回 3 */
    ESCAPE_BASE: 40, ESCAPE_MOV: 2,           /* 🏃 逃跑成功率 = 40% + 腳程×2%(上限 90%) */
    OUTWIT_DMG: 12, OUTWIT_STUN: 1,           /* 🧠 智取:選對它怕的工具 → 固定傷害 + 暈 1 回合;選錯 → 被反擊 */
    MON_LV_HP: 0.05, MON_LV_ATK: 0.16, MON_LV_DEF: 0.35, MON_LV_SPD: 0.06,   /* ★ v1.242.0 老師「怪物升級時攻擊力提升幅度調降些」— 0.23→0.16(沙盤重跑:遺跡/火山滿編練好的隊伍勝率由 71~76%→86~91%,森林~山谷維持趨近全勝,不再有遺跡/火山斷崖式落差);頭目仍走 BOSS_RULE.lvAtk(0.13)不受影響 */   /* ★ v1.228.0 B4 沙盤校準:HP 0.08→0.05、攻擊 0.13→0.23(武器剋制/詞條/配件上線後,後期滿編回合 7~9→5~6、會操作滿編遺跡/火山 ≈91%、不操作 ≈71%);頭目另用 BOSS_RULE.lvHp/lvAtk 維持 B3 校準值 */   /* ★ v1.225.0 B1(沙盤校準後定案:HP 每級 +8%、攻擊 +13%,MON_BT 基礎攻擊全部 ×1.35):改比例傷害公式後,魔物防禦與速度也要隨等級成長(舊版 0~4 永遠不變,玩家攻擊每多 1 點就多打 1 點);HP/攻擊成長率同步放緩,區域等級改拉高到 45 */        /* 魔物每級成長;★ v1.223.0 老師「重新計算戰鬥難度,避免太沒難度或太困難」— 這輪終於真的跑了沙盤模擬(Python 重現主角/寵物/魔物三方數值與回合制傷害公式,11 區 ×0~3 位隊友 ×多種投資階段各 150 場):找到兩個真正的難度根因,不只是這裡的成長率——①主角/寵物「升級 HP +3%複利」(見 islHpLevelBonus/islPetLevelHpBonus)在高度投資時會讓 HP 膨脹到魔物完全追不上的量級;②坦克代受率與治療型全隊回血疊加,滿編組隊幾乎不會輸(即使拿掉複利也一樣)。三處(複利改固定值、坦克代受/減傷下修、新增隊伍人數難度縮放 ENC_LV_PER_ALLY)同輪一起處理後,魔物成長率本身只需要小幅上調(0.22→0.24、0.15→0.17,約 +10%)配合打底,不必再像上一輪那樣單靠這裡的數字硬扛整個難度落差。⚠ 沙盤模型仍有簡化(假設固定命中率/暴擊率,未模擬全部天賦與異常狀態交互),請老師實機驗收各區手感,尤其是隊伍滿編時是否仍偏鬆。 */
    ENC_LV_PER_ALLY: 0, PARTY_HP_PER_ALLY: 0.10, PARTY_ATK_PER_ALLY: 0.25, DMG_K: 60, DG_LV_BASE: 34, POW_ATK_CAP: 15, DEX_CRIT: 0.3,   /* ★ v1.225.0 B1:隊伍縮放改成「每位隊友魔物 HP×(1+0.10)、攻擊×(1+0.25)」(沙盤:加 HP 只會拖長回合,加攻擊才抵銷得了坦克+治療),不再加等級(加等級會讓 HP/攻擊/防禦一起非線性膨脹,難調);傷害=攻擊×DMG_K÷(DMG_K+防禦);地下層魔物等級基準 34;力氣攻擊加成上限 15;巧手每點暴擊率 +0.3% */                       /* ★ v1.223.0 新增:野外遇敵時,魔物等級額外 += 目前隊伍人數(0~3)×本值——隊伍越大,對手也跟著變強,不再是「只看區域、不看帶了幾個人」。0 位隊友(單人)完全不受影響,維持既有單人難度手感。 */
    ENC_EXTRA_MON_ALLY2: true,                /* ★ v1.223.0 新增:隊伍 ≥2 人時,魔物數量有機會 +1 隻(上限仍是 4 隻不變)——沙盤顯示光調等級還不夠讓「以多打少」的優勢被抵銷,需要數量也一起補。 */
    HP_LVUP_FLAT: 0, PET_HP_LVUP_FLAT: 2,   /* ★ v1.225.0 主角 HP 改由冒險等級決定(D.ADV),四維升級不再加 HP */     /* ★ v1.223.0 主角四維升級 / 寵物每升一級 的固定 HP 加成(見 index 端 islHpLevelBonus/islPetLevelHpBonus),取代原本的複利 3%。 */
    PLAYER_STUN_ON_CRIT: true,                /* 魔物暴擊 → 主角暈眩 1 回合 */
    TECH_PER_WIN: 1, TECH_DAY_CAP: 3,         /* 打贏 🔬+1(每天最多 3;補足科技點不足的通關鏈) */
    XP_WIN: 2, XP_LOSE: 1,                    /* 防衛技能 EXP */
    QTE_SPEED: 1.5,
    /* ★ v1.226.0 B2 完美閃避:魔物打到主角前跳「!」鈕。perfect 判定時間 = perfectMs + 腳程×movMs(上限 perfectMax);之後再給 goodMs 的「閃過一半」;被黏住時判定時間 ×slowMul */
    DODGE: { perfectMs:320, movMs:6, perfectMax:650, goodMs:350, goodMul:0.6, slowMul:0.7 },   /* 沙盤校準:閃避太強會讓會操作的單人也近乎不敗 */
    WIT_CD: 3,                                /* ★ v1.226.0 智取改冷卻制:用完之後隔 3 回合可再用(原本一場一次) */
    /* ★ v1.393.0 智取傷害公式(index islBtWitDmg,取代 v1.284.0 的「攻擊力×2 + 目標最大HP×20%」):
       傷害 = 攻擊力 ×(OUTWIT_ATK0 + 巧思×OUTWIT_ATK_WIT) + 目標最大HP × min(OUTWIT_HP_CAP, 巧思×OUTWIT_HP_WIT)×(頭目再 ×OUTWIT_BOSS_HP)
       同一隻魔物(含頭目)第 n 次被智取打中:再 ×OUTWIT_DECAY^(n−1)(第 1 次 100%、第 2 次 50%、第 3 次 25%…)。智取一樣無視防禦。
       巧思 1→攻擊×1.54、HP 0.15%;巧思 20→×2.3、3%;巧思 50→×3.5、7.5%(封頂);巧思 70→×4.3、7.5%。 */
    OUTWIT_ATK0: 1.5, OUTWIT_ATK_WIT: 0.04, OUTWIT_HP_WIT: 0.0015, OUTWIT_HP_CAP: 0.075, OUTWIT_BOSS_HP: 0.5, OUTWIT_DECAY: 0.5,
    TACTICS: {                                /* ★ v1.226.0 夥伴戰術(戰鬥中右側按鈕切換,記在 flags.btTactic) */
      atk:   { n:'全力進攻', e:'⚔', allyDmg:1.15, allyTaken:1.10, d:'夥伴傷害 +15%,但夥伴受傷 +10%。' },
      guard: { n:'保護主角', e:'🛡', allyDmg:0.90, heroTaken:0.85, coverAdd:25, d:'坦克更常替你擋、你受傷 −15%,夥伴傷害 −10%。' },
      heal:  { n:'保守治療', e:'💚', allyDmg:0.85, healMul:1.25, d:'治療量 +25%,夥伴傷害 −15%。' }
    },
    COMBO: { base:10, perBond:5, mul:0.5 },   /* ★ v1.226.0 連攜攻擊:寵物普攻打到「你這回合打過的同一隻」時,機率 base + 親密度階×perBond %,追加 mul 倍傷害 */
    METAL_ARMORS: ['oremail', 'relicguard'],  /* ★ v1.226.0 會導電的鐵甲(雷精連鎖閃電傷害 +50%) */                           /* 攻擊甜蜜點指針速度 */
    /* ★ v1.163.0 老師需求 6:野外遇敵戰鬥音樂改用大對抗「貓空關小怪戰鬥曲」,每次隨機輪播一首。
       這五支 <audio> 早就在 minigame_index.html 裡(與大對抗 BATTLE_BGM_LIST 同一組),零素材上傳。
       ⚠ 只換「野外遇敵」;遺跡地下層與夜襲防衛戰維持既有 raid/raid2 氣氛曲不動。 */
    BGM_WILD: ['bgm-battle-01', 'bgm-battle-02', 'bgm-battle-03', 'bgm-battle-04', 'bgm-battle-05'],
    lines: { open: ['有東西跳出來了!', '小心——是魔物!', '牠擋在路上……'], win: ['趕跑了!', '太棒了!', '這一區安全多了。'], lose: ['眼前一黑……', '……好痛,撐不住了。'], flee: ['溜掉了!', '先躲一下再說。'], fleeFail: ['沒逃掉!', '被追上了!'] }
  };
  /* ★ v1.225.0 戰鬥優化 B1 — 冒險等級(戰鬥經驗):主角 HP/基礎攻擊/基礎防禦改由這條成長,四維改負責手感(暴擊/速度/QTE)。
     xpNeed(lv)=Lv→Lv+1 需要的經驗;打贏每隻魔物 xpWin + 魔物等級×xpPerLv(精英 ×ELITE.XP_MUL);打輸拿 lose 比例。
     舊存檔遷移:依 battle.won × migrateWin 反推起始等級,上限 migrateCap。 */
  D.ADV = { MAX:50, HP_BASE:80, HP_LV:9, ATK_LV:0.6, DEF_LV:0.3, xpWin:3, xpPerLv:0.8, lose:0.2, migrateWin:25, migrateCap:35,
    xpNeed: function(lv){ return 10 + lv * 8; } };
  /* ★ v1.225.0 精英怪:野外遇敵每隻獨立擲 P;HP×HP_MUL 並帶一個詞綴;必掉核心素材(依魔物種類,其餘給草藥精華) */
  D.ELITE = { P:0.12, HP_MUL:1.8, XP_MUL:2,
    AFFIX: [ { k:'rage',  n:'狂暴', e:'💢', atkMul:1.3, d:'攻擊 ×1.3' },
             { k:'hard',  n:'堅硬', e:'🪨', defMul:2, defAdd:3, d:'防禦 ×2 再 +3' },
             { k:'swift', n:'迅捷', e:'💨', spdAdd:4, critAdd:10, d:'速度 +4、暴擊率 +10%' },
             { k:'leech', n:'吸血', e:'🩸', leechP:30, d:'打中目標時回復傷害的 30%' },
             { k:'split', n:'分裂', e:'🧬', splitAt:0.5, d:'血量掉到一半時分裂出一隻分身(場上最多 4 隻)' } ],   /* ★ v1.226.0 B2 補上分裂 */
    DROP: { ember:'core_ember', spark:'core_spark', beetle:'core_beetle' }, DROP_DEF:'herb_essence' };
  /* ★ v1.226.0 戰鬥優化 B2 — 魔物專屬技能。流程(index islBtMonSkill):輪到魔物時有 p% 機率「預告」(頭上 ⚠、紅光呼吸,這回合不攻擊),
     下一次輪到牠才真的放。預告期間:把牠打暈/弄睡 = 打斷;用對工具智取 = 取消;單體招式打主角時一樣會跳完美閃避。
     t: charge 單體重擊 / harden 自身防禦×defMul / sticky 單體+減速 / drain 單體+吸血 / vanish 自身隱身(攻擊 missP% 撲空)/
        burn 全體+燒燙傷 dot%/回合 / petrify 單體+暈 stun 回合 / chain 隨機 n2 人(穿鐵甲 +metalP%)/ quake 全體+stunP% 暈眩。cd = 放完之後隔幾次行動才可能再預告。 */
  D.MON_SKILL = {
    boar:     { t:'charge',  n:'衝撞',     e:'💢', p:45, cd:2, mul:2.2, tele:'壓低身體、前腳刨地——要衝過來了!', hint:'防禦減半、快點「!」閃避,或把牠打暈打斷。' },
    beetle:   { t:'harden',  n:'硬殼',     e:'🛡', p:40, cd:3, dur:2, defMul:2, tele:'把腳縮起來,甲殼閃著金屬光……', hint:'硬殼期間很難打痛;用 🧲 磁鐵智取可以取消,或先打別隻。' },
    slime:    { t:'sticky',  n:'黏住',     e:'🫧', p:45, cd:2, mul:1.0, slow:2, tele:'身體鼓起來,準備噴黏液!', hint:'被黏住 2 回合動作變慢、比較難閃避;🧂 鹽智取可以取消。' },
    bat:      { t:'drain',   n:'吸血',     e:'🩸', p:45, cd:2, mul:1.3, drainP:50, tele:'張開翅膀、露出尖牙……', hint:'打中會吸回一半的血;🔔 銅鑼智取可以取消,完美閃避就吸不到。' },
    shadow:   { t:'vanish',  n:'隱身',     e:'🌫', p:40, cd:3, dur:2, missP:40, tele:'身體越來越淡,快要看不見了……', hint:'隱身時攻擊有 40% 會撲空;🔦 火把智取可以取消。' },
    ember:    { t:'burn',    n:'燃燒',     e:'🔥', p:40, cd:3, mul:0.6, dot:5, dur:2, tele:'火焰越燒越旺,熱氣撲面而來!', hint:'全體受傷,再燒燙傷 2 回合(每回合 −5% 體力);💧 水桶智取可以取消。' },
    basilisk: { t:'petrify', n:'石化凝視', e:'👁', p:40, cd:3, mul:0.6, stun:2, tele:'眼睛開始發出灰白色的光……', hint:'被瞪到會石化 2 回合不能動;🪞 鏡子智取可以取消,完美閃避也躲得掉。' },
    spark:    { t:'chain',   n:'連鎖閃電', e:'⚡', p:40, cd:3, mul:0.8, n2:3, metalP:50, tele:'全身劈啪作響,電光越來越亮!', hint:'最多電到 3 個人,穿鐵甲的受傷 +50%(鐵是導體);🧤 橡膠手套智取可以取消。' },
    guardian: { t:'quake',   n:'震地',     e:'🌋', p:45, cd:2, mul:0.8, stunP:20, tele:'石像舉起雙臂,地面開始震動……', hint:'全體受傷,有機率被震暈;🔔 銅鑼智取可以取消。' }
  };

  /* ══ ★ v1.227.0 戰鬥優化 B3 — 地圖頭目 ══
     數值(沙盤校準):hp 基礎 80、防禦 4、攻擊 24×(1+0.10×區序)、成長沿用 MON_LV_*;隊伍縮放只加 HP(每位隊友 +30%),不加攻擊。
     skills 格式同 D.MON_SKILL(會預告);新 t:aoe 全體 / multi 隨機 n2 段可重複 / summon 叫 cnt 隻 k / heal 自身回 healP% / blind 全隊攻擊 40% 落空 dur 回合 / strip 清掉全隊增益。
     p2(HP ≤50%)/p3(HP ≤25%):atkMul/defMul/spdAdd、summon 叫 1 隻幫手、text 演出文字。
     ult 必殺:每 every 次行動開始倒數 cd 回合,倒數時跳出掩護題(答對傷害 ×cover);倒數期間破韌 = 打斷。
     weakWp 剋制武器(傷害 ×1.3、削韌 ×1.5);weakPets 剋制夥伴(傷害 ×1.5);core = 核心素材物品 id。 */
  D.BOSS_RULE = { lvHp:0.08, lvAtk:0.13, exploreNeed:80, ap:1,   /* ★ v1.375.0 老師「挑戰頭目改成需要 1 AP」(原 2;index 的挑戰/提示文字都讀 R.ap,免改) */ respawnDays:7, toughMax:100, hpPerAlly:0.30, brokenMul:1.5, brokenStun:2,
    tough:{ hero:10, crit:6, ally:4, cmd:6, wit:35, perfect:15, stunToTough:20 }, weakWpMul:1.3, weakWpTough:1.5, weakPetMul:1.5,
    stars:[ { n:'★1', lvAdd:0, coreMul:1 }, { n:'★2', lvAdd:8, coreMul:2 }, { n:'★3', lvAdd:16, coreMul:3 } ], starUnlock:'volcano',
    reward:{ firstPts:2, firstCore:2, core:1, shellFirst:[30,10], shell:[10,5], xpMul:6, hpRef:80 } };   /* ★ v1.386.0 老師「BOSS 的經驗值和貝幣要按照比例提升」— hpRef=這組獎勵數字當初校準時的頭目 HP(80);
       v1.299.0 頭目 HP 80→400(×5)後獎勵一直沒跟上。index 的 islBossRewardMul(b)=頭目 hp ÷ hpRef(現在 ×5),乘在 🐚 貝幣、主角冒險經驗、寵物頭目經驗三處;
       核心素材、首殺天賦點、配件不變。之後頭目 HP 再調,獎勵自動按同一比例跟著走;要單獨調獎勵就改 hpRef(數字越小獎勵越多)。 */
  D.BOSSES = [
    { zone:'forest', k:'boarking', n:'鐵牙山豬王', e:'🐗', lv:10, hp:400, atk:24, def:4, spd:6, crit:10, tool:'gong', weakWp:['hammer','club'], core:'boss_tusk',
      hint:'🔔 巨大的聲響會讓野生動物嚇得停下動作;錘和棍棒的重擊最能打亂牠。',
      skills:[ { t:'charge', n:'蓄力衝撞', e:'💢', p:45, cd:2, mul:2.4, tele:'前腳猛刨地面,鼻孔噴著白氣……', hint:'防禦、快點「!」閃避,或削光韌性打斷。' },
               { t:'summon', n:'呼喚小豬', e:'🐽', p:45, cd:3, k:'boar', cnt:1, tele:'仰頭發出長長的嚎叫……', hint:'會叫出一隻野豬幫忙;🔔 智取可以取消。' } ],
      p2:{ atkMul:1.2, summon:'boar', text:'鐵牙山豬王被激怒了!鬃毛全部豎起來!' },
      ult:{ n:'狂暴衝鋒', e:'🌪', every:5, cd:2, mul:2.2, cover:0.2, tele:'退到遠處、壓低身體——要朝整個隊伍撞過來了!',
        q:[ { q:'跑得很快的東西很難馬上停下來,是因為?', o:['慣性','磁力','浮力','摩擦力變大'], a:0, why:'物體會保持原本的運動狀態(慣性),越重越快越難停——所以衝過來時側身閃開最安全。' },
            { q:'野豬衝過來時,躲在哪裡最安全?', o:['粗大的樹幹後面','空曠的草地中間','跟牠正面對峙','趴在地上不動'], a:0, why:'粗樹幹能擋住衝撞的力量;空曠處沒有任何遮蔽。' } ] } },
    { zone:'grass', k:'locustking', n:'飛蝗之王', e:'🦗', lv:13, hp:400, atk:26, def:4, spd:9, crit:10, tool:'torch', weakWp:['bow','boomerang'], weakPets:['gull','owl','bluemagpie','eagle','spoonbill','barbet'], core:'boss_locustwing',
      hint:'🔦 煙和火光能驅散蟲群;鳥類夥伴是蝗蟲的天敵(食物鏈),傷害 ×1.5。',
      skills:[ { t:'multi', n:'蝗群遮天', e:'🦗', p:45, cd:2, mul:0.45, n2:6, tele:'翅膀嗡嗡作響,天空暗了下來……', hint:'會隨機咬 6 下;🔦 火把智取可以取消。' },
               { t:'strip', n:'啃食', e:'🍂', p:40, cd:3, mul:0.5, tele:'大顎喀喀作響,盯著大家身上的東西……', hint:'清掉全隊增益並造成傷害;先別急著放增益。' } ],
      p2:{ atkMul:1.2, spdAdd:2, summon:'boar', text:'飛蝗之王振翅狂舞,整片草原都在震動!' },
      ult:{ n:'飛蝗過境', e:'🌾', every:5, cd:2, mul:2.2, cover:0.2, tele:'成千上萬的蝗蟲聚成一大片黑雲……',
        q:[ { q:'蝗蟲大量增加時,吃蝗蟲的鳥類數量通常會?', o:['跟著增加','馬上消失','完全不變','變成吃草'], a:0, why:'食物變多,捕食者也跟著變多——這是食物鏈互相牽制的關係。' },
            { q:'在食物鏈中,吃植物的蝗蟲屬於?', o:['初級消費者','生產者','分解者','頂級掠食者'], a:0, why:'植物是生產者,直接吃植物的動物是初級消費者。' } ] } },
    { zone:'river', k:'mudking', n:'洪流泥王', e:'🌊', lv:17, hp:400, atk:29, def:4, spd:6, crit:10, tool:'salt', weakWp:['stoneaxe','spear'], core:'boss_mudheart',
      hint:'🧂 鹽會把水分吸出來(滲透作用);斬擊和穿刺對軟軟的泥巴最有效。',
      skills:[ { t:'sticky', n:'泥流吞噬', e:'🫧', p:45, cd:2, mul:1.4, slow:2, tele:'身體像漩渦一樣轉起來……', hint:'被吞到會變慢 2 回合;🧂 鹽智取可以取消。' },
               { t:'aoe', n:'暴漲', e:'🌊', p:40, cd:3, mul:0.8, slow:1, tele:'溪水突然往牠身上湧過來……', hint:'全體受傷並變慢 1 回合。' } ],
      p2:{ atkMul:1.2, summon:'slime', text:'洪流泥王分出一團泥怪,水位越漲越高!' },
      ult:{ n:'山洪暴發', e:'🌧', every:5, cd:2, mul:2.2, cover:0.2, tele:'上游傳來轟隆轟隆的聲音——大水要沖下來了!',
        q:[ { q:'山坡上種滿樹木,可以減少土石流,是因為?', o:['樹根抓住土壤','樹會吸走雨雲','樹葉會發熱','樹木會擋住太陽'], a:0, why:'樹根像網子一樣抓住土壤,雨水也會先被樹葉和落葉層緩衝——這就是水土保持。' },
            { q:'遇到溪水突然變混濁、水位上漲,應該?', o:['馬上往高處離開','留下來看熱鬧','下水把東西撿回來','在溪邊搭帳篷'], a:0, why:'溪水變濁上漲是山洪前兆,要立刻往高處移動。' } ] } },
    { zone:'rock', k:'crabking', n:'巨螯椰子蟹王', e:'🦀', lv:20, hp:400, atk:31, def:4, spd:5, crit:10, tool:'fist', weakWp:['hammer','club'], core:'boss_clawshell',
      hint:'👊 把牠翻過來!背甲朝下的蟹很難翻身;錘和棍棒的重擊能打碎硬殼。',
      skills:[ { t:'charge', n:'巨鉗夾擊', e:'🦀', p:45, cd:2, mul:2.0, dot:4, dur:2, tele:'兩隻大鉗子高高舉起……', hint:'單體重擊,還會流血 2 回合。' },
               { t:'harden', n:'換殼', e:'🐚', p:40, cd:3, dur:2, defMul:2, healP:15, tele:'縮進殼裡,殼縫冒出泡泡……', hint:'防禦 ×2 並回血 15%;👊 智取可以取消。' } ],
      p2:{ atkMul:1.5, defMul:0.5, text:'喀啦!巨螯椰子蟹王的殼碎了——攻擊變猛,但防禦大降!' },
      ult:{ n:'巨浪鉗擊', e:'🌊', every:5, cd:2, mul:2.2, cover:0.2, tele:'退到浪花裡,舉起雙鉗蓄力……',
        q:[ { q:'螃蟹、蝦子要長大,必須先?', o:['蛻殼','冬眠','換毛','開花'], a:0, why:'甲殼類的外殼不會長大,要脫掉舊殼長出新殼(蛻殼),剛蛻殼時最脆弱。' },
            { q:'椰子蟹和寄居蟹一樣,屬於哪一類動物?', o:['甲殼類','昆蟲','魚類','爬蟲類'], a:0, why:'有堅硬外骨骼、分節的腳和觸角,屬於節肢動物中的甲殼類。' } ] } },
    { zone:'cave', k:'batqueen', n:'霧湖蝠后', e:'🦇', lv:28, hp:400, atk:36, def:4, spd:8, crit:15, tool:'gong', weakWp:['bow','spear'], core:'boss_batfeather',   /* ★ v1.328.0 老師「蝠后出現在湖邊很奇怪,改成洞穴中,深淵影魔改成湖泊,雙方等級能力值隨地圖交換調整」— zone 與深淵影魔互換(lake↔cave 在區域難度序列裡剛好相鄰,直接互換兩者原本的 lv/atk/spd/crit 整組數值,不必重新演算;hp/def 兩隻本來就一樣不必動),原本鎖定「湖面/湖泊」的技能演出台詞同步跟著換到深淵影魔那邊,見下方 ult/skills tele 與 CODEX where。 */
      hint:'🔔 巨大的聲響會干擾回聲定位;弓箭和長槍能打到空中的牠。',
      skills:[ { t:'aoe', n:'超音波', e:'〰', p:40, cd:3, mul:0.5, stunP:45, tele:'張大嘴巴,耳朵開始嗡嗡作響……', hint:'全體受傷,有機率被震暈;🔔 智取可以取消。' },
               { t:'drain', n:'吸血', e:'🩸', p:45, cd:2, mul:1.5, drainP:50, tele:'在霧裡盤旋,盯上了一個目標……', hint:'打中會吸回一半的血;完美閃避就吸不到。' } ],
      p2:{ atkMul:1.2, summon:'bat', text:'霧湖蝠后召來了蝙蝠群!' },
      ult:{ n:'回聲風暴', e:'🌀', every:5, cd:2, mul:2.2, cover:0.2, tele:'洞穴迴盪起一圈圈回音,聲波越來越強……',
        q:[ { q:'蝙蝠在黑暗中飛行不會撞到東西,是靠?', o:['發出聲音聽回聲','眼睛會發光','聞氣味','記住地圖'], a:0, why:'蝙蝠發出超音波,聽回聲判斷前方障礙物的位置——這叫回聲定位。' },
            { q:'聲音碰到山壁彈回來,這種現象叫?', o:['回聲','折射','蒸發','共鳴'], a:0, why:'聲音遇到障礙物反射回來,就是回聲。' } ] } },
    { zone:'lake', k:'abyssshadow', n:'深淵影魔', e:'👤', lv:24, hp:400, atk:34, def:4, spd:9, crit:12, tool:'torch', weakWp:['boomerang','bow'], core:'boss_shadowgem',
      hint:'🔦 光沿直線前進,照得到的地方影子就會消失;迴力鏢和弓箭能打到躲在暗處的牠。',
      skills:[ { t:'blind', n:'熄燈', e:'🌑', p:40, cd:3, dur:2, mul:0.4, tele:'湖面的光一點一點被吸走……', hint:'全隊 2 回合攻擊有 40% 落空;🔦 智取可以取消。' },
               { t:'summon', n:'影分身', e:'👥', p:40, cd:3, k:'shadow', cnt:2, tele:'影子從水面浮起,變成好幾個……', hint:'會叫出 2 隻影魔。' } ],
      p2:{ atkMul:1.2, summon:'shadow', text:'深淵影魔的身影忽大忽小,四周越來越暗!' },
      ult:{ n:'深淵吞噬', e:'🕳', every:5, cd:2, mul:2.2, cover:0.2, tele:'整片湖面暗到伸手不見五指……',
        q:[ { q:'影子會出現,是因為?', o:['光沿直線前進被擋住','物體會發出黑光','空氣變黑','地上有洞'], a:0, why:'光沿直線前進,被不透光的物體擋住,後面照不到光的地方就是影子。' },
            { q:'手電筒離手越近,牆上的手影會?', o:['越大','越小','不變','消失'], a:0, why:'光源越靠近物體,擋住的光範圍越大,影子就越大。' } ] } },
    { zone:'cliff', k:'thunderbird', n:'雷鳴怪鳥', e:'⚡', lv:32, hp:400, atk:38, def:4, spd:9, crit:12, tool:'glove', weakWp:['bow','spear'], core:'boss_thunderplume',
      hint:'🧤 橡膠是絕緣體,電流過不去;穿鐵甲打牠會被電得更痛(鐵是導體)。',
      skills:[ { t:'chain', n:'落雷', e:'⚡', p:45, cd:2, mul:1.2, n2:3, metalP:50, tele:'雲層裡閃出一道道白光……', hint:'隨機劈 3 人,穿鐵甲 +50%;🧤 智取可以取消。' },
               { t:'aoe', n:'麻痺風暴', e:'🌩', p:40, cd:3, mul:0.6, stunP:30, tele:'羽毛一根根豎起來,劈啪作響……', hint:'全體受傷,有機率麻痺。' } ],
      p2:{ atkMul:1.2, summon:'spark', text:'雷鳴怪鳥召來了雷精,天空暗了下來!' },
      ult:{ n:'雷暴', e:'🌩', every:5, cd:2, mul:2.2, cover:0.2, tele:'整片雷雲往懸崖壓下來——要打大雷了!',
        q:[ { q:'打雷時,下列哪裡比較安全?', o:['蹲低遠離高處和大樹','站在空曠的山頂','躲在孤立的大樹下','手拿金屬棒子'], a:0, why:'閃電容易打中高處與尖端,空曠山頂和孤樹下最危險;蹲低遠離才安全。' },
            { q:'下列哪一種材料容易導電?', o:['鐵','橡膠','木頭','塑膠'], a:0, why:'金屬是導體,電流容易通過;橡膠、塑膠、乾木頭是絕緣體。' } ] } },
    { zone:'valley', k:'magmabeetle', n:'熔甲蟲王', e:'🔥', lv:36, hp:400, atk:41, def:4, spd:5, crit:10, tool:'water', weakWp:['hammer','club'], core:'boss_magmashell',
      hint:'💧 水能降溫,燒得通紅的外殼一冷就會變脆;錘和棍棒能敲碎外殼。',
      skills:[ { t:'aoe', n:'噴火', e:'🔥', p:45, cd:2, mul:0.7, dot:5, dur:2, tele:'甲殼縫隙越來越紅,冒出滾燙的蒸氣……', hint:'全體受傷並燒燙傷 2 回合;💧 智取可以取消。' },
               { t:'harden', n:'高溫外殼', e:'🛡', p:40, cd:3, dur:2, defMul:2, tele:'外殼燒得通紅發亮……', hint:'防禦 ×2;先打幫手或準備破韌。' } ],
      p2:{ atkMul:1.3, defMul:0.7, spdAdd:3, summon:'ember', text:'熔甲蟲王的外殼熔化了——速度變快、攻擊變猛!' },
      ult:{ n:'熔岩噴發', e:'🌋', every:5, cd:2, mul:2.2, cover:0.2, tele:'地面裂開,岩漿從牠腳下湧出來……',
        q:[ { q:'燒熱的玻璃杯突然倒冰水容易裂開,是因為?', o:['熱脹冷縮不平均','玻璃會融化','冰水太重','玻璃會吸水'], a:0, why:'溫度急速變化,外面收縮裡面還膨脹,受力不平均就會裂開(熱脹冷縮)。' },
            { q:'燃燒需要三個條件,下列哪一個不是?', o:['水','可燃物','氧氣','足夠的溫度'], a:0, why:'燃燒三要素是可燃物、助燃物(氧氣)、燃點溫度;水是用來降溫滅火的。' } ] } },
    { zone:'ruins', k:'gorgonqueen', n:'石化蛇后', e:'🐍', lv:42, hp:400, atk:43, def:4, spd:7, crit:15, tool:'mirror', weakWp:['stoneaxe','spear'], core:'boss_gorgonscale',
      hint:'🪞 光滑的鏡面會把光反射回去;斬擊和穿刺能打穿蛇鱗的縫隙。',
      skills:[ { t:'petrify', n:'石化凝視', e:'👁', p:45, cd:2, mul:0.8, stun:2, tele:'眼睛發出灰白色的光……', hint:'被瞪到石化 2 回合;🪞 智取可以取消,完美閃避也躲得掉。' },
               { t:'heal', n:'蛻皮', e:'🐍', p:35, cd:4, healP:20, tele:'身體扭動,舊皮開始裂開……', hint:'回復 20% 血量;趁現在集中火力,或用智取打斷。' } ],
      p2:{ atkMul:1.2, summon:'basilisk', text:'石化蛇后喚醒了守在石柱上的石化蛇!' },
      ult:{ n:'萬物石化', e:'🗿', every:5, cd:2, mul:1.8, stunP:40, cover:0.2, tele:'整座遺跡的石柱都亮起灰白色的光……',
        q:[ { q:'鏡子能把光反射回去,是因為鏡面?', o:['非常光滑','非常重','非常冷','會發光'], a:0, why:'光滑表面讓光整齊地反射(鏡面反射);粗糙表面則會漫反射。' },
            { q:'光線照到鏡子上,反射角會?', o:['等於入射角','是入射角的兩倍','永遠是 90 度','完全不固定'], a:0, why:'反射定律:入射角等於反射角。' } ] } },
    { zone:'volcano', k:'lavacolossus', n:'熔岩巨像', e:'🌋', lv:48, hp:400, atk:46, def:4, spd:4, crit:10, tool:'water', weakWp:['hammer'], core:'boss_lavaheart',
      hint:'💧 水讓熔岩快速冷卻變成脆硬的岩石,這時用錘一敲就碎。',
      skills:[ { t:'harden', n:'熔岩護甲', e:'🛡', p:40, cd:3, dur:2, defMul:2, healP:8, tele:'岩漿流過全身,凝成一層厚殼……', hint:'防禦 ×2 並回血;💧 智取可以取消。' },
               { t:'summon', n:'召喚火精', e:'🔥', p:40, cd:3, k:'ember', cnt:2, tele:'從火山口召來一團團火焰……', hint:'會叫出 2 隻火精。' } ],
      p2:{ atkMul:1.25, summon:'ember', text:'熔岩巨像怒吼,火山口開始噴發!' },
      p3:{ atkMul:1.2, defMul:0.5, text:'熔岩巨像胸口裂開——核心外露了!防禦大降!' },
      ult:{ n:'火山噴發', e:'🌋', every:5, cd:2, mul:2.4, cover:0.2, tele:'整座火山在震動,岩漿衝上天空——!',
        q:[ { q:'岩漿冷卻之後會變成?', o:['火成岩','沉積岩','珊瑚礁','沙子'], a:0, why:'岩漿冷卻凝固形成的岩石叫火成岩,例如玄武岩、安山岩。' },
            { q:'台灣的哪一座島是火山島?', o:['龜山島','小琉球','澎湖本島','綠島以外都不是'], a:0, why:'龜山島是台灣現在仍有活動跡象的火山島;小琉球是珊瑚礁島。' } ] } }
  ];
  D.bossByZone = function(z){ var i; for(i = 0; i < D.BOSSES.length; i++){ if(D.BOSSES[i].zone === z) return D.BOSSES[i]; } return null; };
  D.bossByKey = function(k){ var i; for(i = 0; i < D.BOSSES.length; i++){ if(D.BOSSES[i].k === k) return D.BOSSES[i]; } return null; };
  /* ★ v1.230.0 頭目圖鑑(B3 已知缺口):id = 頭目 key,打倒時戰鬥結算既有的 islCodexAdd(m.k) 自動收錄;舊存檔在開圖鑑時依 ISL.bosses[zone].kills 補登 */
  D.CODEX.push(
    { id:'boarking',     cat:'boss', n:'鐵牙山豬王',   e:'🐗', img:'bt_m_boarking_idle',     where:'森林巢穴', d:'台灣野豬的獠牙會一直長,靠互相摩擦磨尖。公豬的獠牙比母豬長,是打架和挖土的工具。' },
    { id:'locustking',   cat:'boss', n:'飛蝗之王',     e:'🦗', img:'bt_m_locustking_idle',   where:'草原巢穴', d:'蝗蟲平常獨居,數量太多、互相碰觸後會變成「群居型」,顏色變深、成群遷飛,一天能吃掉跟自己體重一樣多的植物。' },
    { id:'mudking',      cat:'boss', n:'洪流泥王',     e:'🌊', img:'bt_m_mudking_idle',      where:'溪流巢穴', d:'大雨時水流變快,能沖走的泥沙石頭就變多;水流慢下來,泥沙就沉積下來,這就是沖積平原形成的原因。' },
    { id:'crabking',     cat:'boss', n:'巨螯椰子蟹王', e:'🦀', img:'bt_m_crabking_idle',     where:'岩岸巢穴', d:'椰子蟹是陸地上最大的節肢動物,螯的夾力非常大;牠小時候住在海裡,長大後才上岸生活,在台灣是保育類。' },
    { id:'batqueen',     cat:'boss', n:'霧湖蝠后',     e:'🦇', img:'bt_m_batqueen_idle',     where:'洞窟巢穴', d:'蝙蝠是唯一真正會飛的哺乳類,翅膀其實是長長的手指撐開的皮膜;很多蝙蝠吃蚊子等害蟲,是人類的好幫手。' },
    { id:'abyssshadow',  cat:'boss', n:'深淵影魔',     e:'👤', img:'bt_m_abyssshadow_idle',  where:'湖泊巢穴', d:'光沿直線前進,被不透光的東西擋住就形成影子;光源越靠近物體,影子就越大。' },
    { id:'thunderbird',  cat:'boss', n:'雷鳴怪鳥',     e:'⚡', img:'bt_m_thunderbird_idle',  where:'懸崖巢穴', d:'閃電是雲裡累積的電一次放出來;光比聲音快很多,所以先看到閃電才聽到雷聲。數秒數再乘以 340 公尺,就知道閃電離你多遠。' },
    { id:'magmabeetle',  cat:'boss', n:'熔甲蟲王',     e:'🔥', img:'bt_m_magmabeetle_idle',  where:'山谷巢穴', d:'甲蟲的前翅變成硬硬的「翅鞘」保護身體,真正拿來飛的是藏在底下的薄薄後翅。' },
    { id:'gorgonqueen',  cat:'boss', n:'石化蛇后',     e:'🐍', img:'bt_m_gorgonqueen_idle',  where:'遺跡巢穴', d:'蛇沒有眼瞼,眼睛上蓋著一片透明鱗片,所以看起來「一直瞪著你」;蛇用舌頭收集空氣中的氣味分子來辨認方向。' },
    { id:'lavacolossus', cat:'boss', n:'熔岩巨像',     e:'🌋', img:'bt_m_lavacolossus_idle', where:'火山巢穴', d:'岩漿冷卻變成火成岩:在地表冷得快的是玄武岩(顆粒細),在地底慢慢冷的是花岡岩(顆粒粗)。台灣的澎湖就有很多玄武岩。' }
  );
  (function(){ var st = ['idle','atk','hit','stun','down','skill'], i, j, b;
    for(i = 0; i < D.BOSSES.length; i++){ b = D.BOSSES[i];
      D.MON_BT[b.k] = { hp:b.hp, atk:b.atk, def:b.def, spd:b.spd, crit:b.crit, drop:{ shell:[0,0], item:null, p:0 }, d:b.hint };
      for(j = 0; j < st.length; j++) D.IMG['bt_m_' + b.k + '_' + st[j]] = 'island_bt_m_' + b.k + '_' + st[j] + '.png';
      D.IMG['poi_lair_' + b.zone] = 'island_poi_lair_' + b.zone + '.png';
    }
    D.IMG.ui_boss = 'island_ui_boss.png';
    var cores = [['boss_tusk','鐵牙獠牙','🦷'],['boss_locustwing','蝗王翅翼','🪽'],['boss_mudheart','泥王之心','🟤'],['boss_clawshell','巨螯碎殼','🦀'],['boss_batfeather','蝠后之羽','🪶'],['boss_shadowgem','深淵影晶','🔮'],['boss_thunderplume','雷鳴羽','⚡'],['boss_magmashell','熔甲殼片','🟥'],['boss_gorgonscale','蛇后鱗','🐍'],['boss_lavaheart','巨像熔心','❤️‍🔥']];
    for(i = 0; i < cores.length; i++){ D.ITEMS[cores[i][0]] = { n:cores[i][1], e:cores[i][2], img:'res_' + cores[i][0], cat:'misc' }; D.IMG['res_' + cores[i][0]] = 'island_res_' + cores[i][0] + '.png'; D.ITEM_ORDER.push(cores[i][0]); }
  })();
  D.IMG.res_core_ember = 'island_res_core_ember.png';
  D.IMG.res_core_spark = 'island_res_core_spark.png';
  D.IMG.res_core_beetle = 'island_res_core_beetle.png';
  D.IMG.res_herb_essence = 'island_res_herb_essence.png';
  /* ★ v1.225.0 武器成長曲線放緩:攻擊 = 基礎 × (1 + WEAPON_LV_ATK×(Lv−1)) × (1 + WEAPON_Q_ATK×(★−1));Lv20★3 ≈ ×2.9(舊版 ×4.95) */
  D.WEAPON_LV_ATK = 0.07; D.WEAPON_Q_ATK = 0.125;
  /* 武器(第三批需求):6 種,各有 ★1~3 品質(製作 QTE 決定)與 Lv1~5(製作台升級)。
   * atk=基礎攻擊;zone=甜蜜點寬度倍率(長槍寬、錘窄);spd=先手加成;crit=暴擊倍率;hits=一回合命中次數(迴力鏢 2 段);first=必先手(弓);stunP=命中時暈眩機率%(錘);def=防禦
   * hand=true 不用製作台就能做(棍棒/石斧:初期沒蓋製作台也能自保);up=每升 1 級的材料(× 當前 Lv)
   * 攻擊 = round((atk × (1 + 0.25×(★−1)) × (1 + 0.2×(Lv−1))) + 力氣×POW_ATK) */
  /* ══ ★ v1.27.0(2026-09-13・老師需求③「武器每升到 5/10/15/20 級時更換圖片,使武器看起來更厲害(仍以島上的素材做出來為原則)」)══
     6 種武器 × 5 個外觀階段 = 30 張(全部選配,缺圖自動退回上一階、再缺退 emoji;檔名 island_wp_<id>[_t2..t5].png)。
       無階(Lv1~4)=剛做好的樣子 / _t2(Lv5~9) / _t3(Lv10~14) / _t4(Lv15~19) / _t5(Lv20 滿級)。
     ⚠ 美術原則(老師指定):**只能用島上採得到的素材**(木、石、纖維、貝殼、羽毛、蘆葦、鐵礦、水晶、遺物、草藥),
        不可以出現鋼鐵鑄造、魔法發光劍那種「不屬於這座島」的東西;越後期是「做工更講究、綁得更紮實、鑲嵌更多島上珍稀素材」。 */
  D.IMG.wp_club = 'island_wp_club.png';
  D.IMG.wp_club_t2 = 'island_wp_club_t2.png';
  D.IMG.wp_club_t3 = 'island_wp_club_t3.png';
  D.IMG.wp_club_t4 = 'island_wp_club_t4.png';
  D.IMG.wp_club_t5 = 'island_wp_club_t5.png';
  D.IMG.wp_stoneaxe = 'island_wp_stoneaxe.png';
  D.IMG.wp_stoneaxe_t2 = 'island_wp_stoneaxe_t2.png';
  D.IMG.wp_stoneaxe_t3 = 'island_wp_stoneaxe_t3.png';
  D.IMG.wp_stoneaxe_t4 = 'island_wp_stoneaxe_t4.png';
  D.IMG.wp_stoneaxe_t5 = 'island_wp_stoneaxe_t5.png';
  D.IMG.wp_spear = 'island_wp_spear.png';
  D.IMG.wp_spear_t2 = 'island_wp_spear_t2.png';
  D.IMG.wp_spear_t3 = 'island_wp_spear_t3.png';
  D.IMG.wp_spear_t4 = 'island_wp_spear_t4.png';
  D.IMG.wp_spear_t5 = 'island_wp_spear_t5.png';
  D.IMG.wp_bow = 'island_wp_bow.png';
  D.IMG.wp_bow_t2 = 'island_wp_bow_t2.png';
  D.IMG.wp_bow_t3 = 'island_wp_bow_t3.png';
  D.IMG.wp_bow_t4 = 'island_wp_bow_t4.png';
  D.IMG.wp_bow_t5 = 'island_wp_bow_t5.png';
  D.IMG.wp_hammer = 'island_wp_hammer.png';
  D.IMG.wp_hammer_t2 = 'island_wp_hammer_t2.png';
  D.IMG.wp_hammer_t3 = 'island_wp_hammer_t3.png';
  D.IMG.wp_hammer_t4 = 'island_wp_hammer_t4.png';
  D.IMG.wp_hammer_t5 = 'island_wp_hammer_t5.png';
  D.IMG.wp_boomerang = 'island_wp_boomerang.png';
  D.IMG.wp_boomerang_t2 = 'island_wp_boomerang_t2.png';
  D.IMG.wp_boomerang_t3 = 'island_wp_boomerang_t3.png';
  D.IMG.wp_boomerang_t4 = 'island_wp_boomerang_t4.png';
  D.IMG.wp_boomerang_t5 = 'island_wp_boomerang_t5.png';
  D.WEAPONS = [
    { id:'club',      n:'棍棒',   e:'🏏', img:'wp_club',      atk:8,  def:1, zone:1.0, spd:0, crit:1.5, hits:1, hand:true,  cost:{wood:4, fiber:2},              up:{wood:3, fiber:1},
      d:'最簡單的武器,一根硬木頭。',   sci:'木頭有彈性又不會太重,揮起來不震手。',
      parts:[ {k:'body', n:'棒身', need:'wood', hint:'又直又硬的木頭', e:'🪵'}, {k:'grip', n:'握把', need:'fiber', hint:'纏一圈纖維才不會滑手', e:'🌿'} ] },
    { id:'stoneaxe',  n:'石斧',   e:'🪓', img:'wp_stoneaxe',  atk:9,  def:0, zone:0.9, spd:0, crit:2.0, hits:1, hand:true,  cost:{stone:3, wood:3, fiber:2},     up:{stone:2, wood:2, fiber:1},
      d:'磨尖的石頭綁在木柄上,暴擊特別痛。', sci:'石頭磨出刃口,受力面積小→壓力大,砍得進去。',
      parts:[ {k:'head', n:'石刃', need:'stone', hint:'磨出刃口的硬石頭', e:'🪨'}, {k:'shaft', n:'斧柄', need:'wood', hint:'木柄是槓桿,越長越省力', e:'🪵'}, {k:'bind', n:'綁繩', need:'fiber', hint:'綁緊石刃不飛出去', e:'🌿'} ] },
    { id:'spear',     n:'長槍',   e:'🔱', img:'wp_spear',     atk:9,  def:1, zone:1.4, spd:1, crit:1.5, hits:1, hand:false, cost:{wood:6, stone:2, fiber:3},     up:{wood:3, stone:1, fiber:1},
      d:'又長又準,甜蜜點特別寬。',     sci:'長槍離魔物遠,也能先刺到——距離就是安全。',
      parts:[ {k:'shaft', n:'槍桿', need:'wood', hint:'長而直,才刺得遠', e:'🪵'}, {k:'tip', n:'槍尖', need:'stone', hint:'尖尖的,受力面積小', e:'🪨'}, {k:'bind', n:'綁繩', need:'fiber', hint:'把槍尖綁牢', e:'🌿'} ] },
    { id:'bow',       n:'弓箭',   e:'🏹', img:'wp_bow',       atk:8,  def:0, zone:1.0, spd:4, crit:1.8, hits:1, first:true, hand:false, cost:{wood:5, fiber:6, feather:2}, up:{wood:2, fiber:3, feather:1},
      d:'遠遠射過去,永遠先出手。',     sci:'拉弓把「彈性位能」存進弓身,放手變成箭的動能。',
      parts:[ {k:'limb', n:'弓身', need:'wood', hint:'要有彈性,彎了會彈回來', e:'🪵'}, {k:'string', n:'弓弦', need:'fiber', hint:'細又韌,拉緊不斷', e:'🌿'}, {k:'fletch', n:'箭羽', need:'feather', hint:'羽毛讓箭飛得直', e:'🪶'} ] },
    { id:'hammer',    n:'錘',     e:'🔨', img:'wp_hammer',    atk:12, def:2, zone:0.7, spd:-2, crit:1.5, hits:1, stunP:35, hand:false, cost:{stone:6, wood:4, fiber:2}, up:{stone:3, wood:2, fiber:1},
      d:'又重又慢,打中有機會把魔物打暈。', sci:'質量大、速度快 → 動量大,一錘下去魔物站不穩。',
      parts:[ {k:'head', n:'錘頭', need:'stone', hint:'又重又硬的大石頭', e:'🪨'}, {k:'shaft', n:'錘柄', need:'wood', hint:'長柄=長施力臂,更省力', e:'🪵'}, {k:'bind', n:'綁繩', need:'fiber', hint:'綁緊錘頭', e:'🌿'} ] },
    { id:'boomerang', n:'迴力鏢', e:'🪃', img:'wp_boomerang', atk:5,  def:0, zone:1.1, spd:2, crit:1.5, hits:2, hand:false, cost:{wood:5, fiber:2, shell:1},   up:{wood:3, fiber:1, shell:1},
      d:'丟出去打一下、飛回來再打一下(一回合兩段)。', sci:'彎彎的翼面像機翼,旋轉時產生升力才會轉一圈飛回來。',
      parts:[ {k:'wing', n:'翼身', need:'wood', hint:'兩片彎翼,像機翼一樣', e:'🪵'}, {k:'edge', n:'刃緣', need:'shell', hint:'貝殼磨利當刃', e:'🐚'}, {k:'grip', n:'握把', need:'fiber', hint:'纏纖維才好握', e:'🌿'} ] }
  ];
  /* ★ v1.25.0(2026-09-13・老師:所有武器也都能升級強化,最高 20 級,每次升級需要武器熟練值,裝備去打怪練功即可獲得,
     每次升級需要的素材都不同,升越高級需要越後期的資源)——
     熟練值:裝備著那把武器打贏魔物就會累積(islWeaponXpGain),存在武器實例的 xp 欄位,每把各自獨立。
     素材:武器本身的 up 表 × (1 + (Lv−1)×0.3) 為底,再依「升到第幾級」加上該階段的專屬素材(越後面越需要後期資源)。 */
  D.WEAPON_MAX_LV = 20;
  D.WEAPON_XP_NEED = function(lv){ return 3 + lv * 2; };   /* Lv→Lv+1 需要的熟練值:Lv1→2 要 5,Lv19→20 要 41,全程合計約 440 */
  D.WEAPON_XP_WIN = 3;                                     /* 打贏一隻魔物的基礎熟練值(再加魔物等級的一半) */
  D.WEAPON_UP_TIER = [                                     /* to = 升到第幾級為止適用;add = 該階段額外要的素材 */
    { to:4,  add:null,                                  n:'基礎強化',   d:'把原本的材料再補強一次就好。' },
    { to:8,  add:{ leaf:2, pebble:2 },                  n:'野外改良',   d:'加上大葉與小石子,握感與配重更好。' },
    { to:12, add:{ ore:2, shell:3 },                    n:'金屬補強',   d:'鑲上鐵礦與貝殼,硬度大幅提升。' },
    { to:16, add:{ crystal:1, trash:4 },                n:'工藝精修',   d:'水晶與回收的海廢材料做出精密配件。' },
    { to:20, add:{ relic:1, crystal:2, honey:1 },       n:'遺跡傳承',   d:'遺跡出土的遺物 + 水晶,只有跑過地下層才做得出來。' }
  ];
  D.weapon = function(id){ var i; for(i = 0; i < D.WEAPONS.length; i++){ if(D.WEAPONS[i].id === id) return D.WEAPONS[i]; } return null; };

  /* ══════════════════════════════════════════════════════════════════════════
   * ★ v1.187.0 — 🛡 防具(10 件,初階 → 高階)
   * ══════════════════════════════════════════════════════════════════════════
   * 【欄位】
   *   def  = 防禦力。魔物打人是 `dmg = max(1, 魔物攻擊 − 玩家防禦)` 直接相減 ⇒ 這個數字很敏感,不要隨手調大。
   *   cut  = 受傷時「再固定減 N 點」(與天賦 🛡 硬扛 dmgCut 同一個消費點,兩者相加)。
   *   spd  = 速度修正(負數 = 變慢)。速度在戰鬥裡決定迴避率與出手順序 ⇒ 重甲的代價。
   *   ail  = 🤒 不良狀態(蜂螫/蛇咬/燒燙傷/失溫/感染)觸發機率減免 %(0~100)。
   *   hand = true 不必蓋製作台就能做(前兩件:第一天沒有製作台也要有東西穿)。
   *   cost/parts = 與武器同一套製作流程(拖材料到零件 → 1 題知識題 → 敲打組裝,結算星數 = 品質 ★1~3)。
   *   sci  = 每一件都掛一句「為什麼這樣做才擋得住」的材料科學小知識(荒島的教育目的)。
   * 【平衡參考】魔物攻擊實跑值:森林 Lv4~7 約 8~10、湖泊 Lv12~17 約 13~17、遺跡 Lv20~27 約 24~32、
   *   火山 Lv24~31 約 30~41。防具 def 1→12(★3 ×1.5 = 最高 18)⇒ 前期減傷約 12%、火山約 30~45%,
   *   永遠不會出現「魔物只能打 1 點」的破格情況。
   * 【圖】island_am_<id>.png,全部**選配**:老師一張都還沒生成時,面板與角色狀態一律顯示 emoji,不會破圖。 */
  D.IMG.am_leafcloak    = 'island_am_leafcloak.png';
  D.IMG.am_reedvest     = 'island_am_reedvest.png';
  D.IMG.am_barkmail     = 'island_am_barkmail.png';
  D.IMG.am_shellplate   = 'island_am_shellplate.png';
  D.IMG.am_featherparka = 'island_am_featherparka.png';
  D.IMG.am_trashguard   = 'island_am_trashguard.png';
  D.IMG.am_pebblescale  = 'island_am_pebblescale.png';
  D.IMG.am_herbrobe     = 'island_am_herbrobe.png';
  D.IMG.am_oremail      = 'island_am_oremail.png';
  D.IMG.am_relicguard   = 'island_am_relicguard.png';
  D.ARMORS = [
    { id:'leafcloak', n:'葉編披肩', e:'🍃', img:'am_leafcloak', tier:1, def:3, cut:0, spd:0, ail:0, hand:true,
      cost:{ leaf:6, fiber:4 },
      d:'把大葉一片一片疊起來綁成披肩,樹枝刮不傷你。', sci:'葉子一層層疊著,撞擊的力量會分散到很多片上,單獨一片就不容易破。',
      parts:[ {k:'body', n:'披身', need:'leaf', hint:'大片又韌的月桃葉,要疊好幾層', e:'🍃'}, {k:'tie', n:'綁繩', need:'fiber', hint:'纖維搓成繩才綁得住', e:'🌿'} ] },
    { id:'reedvest', n:'草編背心', e:'🎋', img:'am_reedvest', tier:2, def:5, cut:0, spd:0, ail:0, hand:true,
      cost:{ reed:8, fiber:5 },
      d:'蘆葦一條一條編起來,又輕又透氣。', sci:'一根蘆葦很好折,編成交錯的網以後互相撐住,就很難折斷——這叫「編織結構」。',
      parts:[ {k:'weave', n:'編body', need:'reed', hint:'蘆葦要一橫一直交錯編', e:'🎋'}, {k:'tie', n:'肩帶', need:'fiber', hint:'搓成繩掛在肩膀上', e:'🌿'} ] },
    { id:'barkmail', n:'樹皮護甲', e:'🪵', img:'am_barkmail', tier:3, def:8, cut:0, spd:0, ail:0, hand:false,
      cost:{ wood:8, fiber:5, leaf:4 },
      d:'厚樹皮削成一片一片,綁在身上像龜殼。', sci:'硬的樹皮擋撞擊、裡面墊軟葉子吸震——硬外殼配軟內裡,是最省材料的護具做法。',
      parts:[ {k:'plate', n:'樹皮甲片', need:'wood', hint:'厚一點的樹皮才擋得住', e:'🪵'}, {k:'pad', n:'內襯', need:'leaf', hint:'墊在裡面吸收撞擊', e:'🍃'}, {k:'tie', n:'綁繩', need:'fiber', hint:'一片一片串起來', e:'🌿'} ] },
    { id:'shellplate', n:'貝殼胸甲', e:'🐚', img:'am_shellplate', tier:4, def:11, cut:1, spd:0, ail:0, hand:false,
      cost:{ shell:10, fiber:6, wood:5 },
      d:'大貝殼像鱗片一樣疊在胸口,又硬又滑。', sci:'貝殼是碳酸鈣做的,很硬;而且表面是弧形,攻擊會被「滑開」,不會正面吃下全部力量。',
      parts:[ {k:'scale', n:'貝甲片', need:'shell', hint:'挑大片、弧度漂亮的', e:'🐚'}, {k:'frame', n:'木骨架', need:'wood', hint:'撐住形狀不變形', e:'🪵'}, {k:'tie', n:'縫線', need:'fiber', hint:'把貝殼一片片縫上去', e:'🌿'} ] },
    { id:'featherparka', n:'羽絨保暖衣', e:'🪶', img:'am_featherparka', tier:5, def:14, cut:0, spd:0, ail:15, hand:false,
      cost:{ feather:10, fiber:8, reed:5 },
      d:'塞滿羽毛,山上再冷也不怕。', sci:'真正保暖的不是羽毛,是羽毛「困住的空氣」——空氣不太會傳熱,所以熱跑不掉。',
      parts:[ {k:'fill', n:'羽絨', need:'feather', hint:'蓬鬆的絨羽才困得住空氣', e:'🪶'}, {k:'shell', n:'外層', need:'reed', hint:'蘆葦纖維織成外層擋風', e:'🎋'}, {k:'sew', n:'縫線', need:'fiber', hint:'縫成一格一格,羽毛才不會全跑到下面', e:'🌿'} ] },
    { id:'trashguard', n:'海廢拼接甲', e:'♻', img:'am_trashguard', tier:6, def:17, cut:1, spd:0, ail:0, hand:false,
      cost:{ trash:12, fiber:8, pebble:6 },
      d:'海邊撿回來的塑膠片與浮球,洗乾淨剪一剪就是好護甲。', sci:'塑膠又輕又不吸水、還很耐撞;把垃圾變成裝備,海灘乾淨了、你也更安全。',
      parts:[ {k:'panel', n:'塑膠甲板', need:'trash', hint:'浮球剪開就是弧形甲片', e:'♻'}, {k:'stud', n:'卵石鉚釘', need:'pebble', hint:'小卵石當扣件固定', e:'⚪'}, {k:'tie', n:'綁帶', need:'fiber', hint:'穿孔綁起來', e:'🌿'} ] },
    { id:'pebblescale', n:'卵石鱗甲', e:'⚪', img:'am_pebblescale', tier:7, def:21, cut:2, spd:-1, ail:0, hand:false,
      cost:{ pebble:14, fiber:9, wood:6 },
      d:'扁卵石像魚鱗一樣層層疊疊,很重但很硬。', sci:'鱗片會互相重疊又各自能動,所以又擋得住又能彎腰——不過石頭很重,動作會慢一點。',
      parts:[ {k:'scale', n:'石鱗', need:'pebble', hint:'挑扁扁的,才疊得平', e:'⚪'}, {k:'back', n:'底板', need:'wood', hint:'木板當底,石頭才有地方黏', e:'🪵'}, {k:'sew', n:'串繩', need:'fiber', hint:'一排一排串起來', e:'🌿'} ] },
    { id:'herbrobe', n:'草藥護身衣', e:'🍀', img:'am_herbrobe', tier:8, def:24, cut:1, spd:0, ail:30, hand:false,
      cost:{ herb:12, fiber:10, leaf:6 },
      d:'織進驅蟲草藥,蟲不咬、傷口也不容易發炎。', sci:'很多植物會分泌氣味物質保護自己,人類把它做成防蚊與消毒用品——這叫「植物的化學防禦」。',
      parts:[ {k:'weave', n:'草藥襯裡', need:'herb', hint:'搗碎揉進布料裡', e:'🍀'}, {k:'cloth', n:'外衣', need:'fiber', hint:'纖維織成一整件', e:'🌿'}, {k:'hood', n:'葉帽兜', need:'leaf', hint:'遮頭遮脖子', e:'🍃'} ] },
    { id:'oremail', n:'鐵片鎖甲', e:'🟫', img:'am_oremail', tier:9, def:30, cut:3, spd:-2, ail:0, hand:false,
      cost:{ ore:10, fiber:10, wood:8 },
      d:'洞窟挖到的鐵礦敲成薄片,一片片串成整件,最硬也最重。', sci:'鐵比石頭硬,但整塊鐵不能彎;敲成小片串起來就能又硬又活動——這就是鎖子甲的道理。',
      parts:[ {k:'plate', n:'鐵甲片', need:'ore', hint:'敲扁、邊緣磨鈍不割手', e:'🟫'}, {k:'frame', n:'木背板', need:'wood', hint:'背後撐住重量', e:'🪵'}, {k:'link', n:'串繩', need:'fiber', hint:'每片都要串兩個孔才不會翻', e:'🌿'} ] },
    { id:'relicguard', n:'遺跡守護鎧', e:'🏺', img:'am_relicguard', tier:10, def:38, cut:4, spd:-1, ail:15, hand:false,
      cost:{ relic:2, crystal:3, ore:12, fiber:10 },
      d:'照著遺跡石像身上的紋路重做的一整套甲,島上做得出來最好的東西。', sci:'古人早就知道「哪裡該厚、哪裡要留活動空間」;照著遺物的做法做,比自己亂試快得多。',
      parts:[ {k:'core', n:'遺物紋章', need:'relic', hint:'地下層帶回來的遺物', e:'🏺'}, {k:'gem', n:'水晶扣', need:'crystal', hint:'水晶磨成扣件,又硬又不生鏽', e:'💎'}, {k:'plate', n:'鐵甲片', need:'ore', hint:'比鎖甲更講究的甲片', e:'🟫'}, {k:'sew', n:'串繩', need:'fiber', hint:'整件串起來', e:'🌿'} ] }
  ];
  D.ARMOR_QUAL = 0.125;   /* ★ v1.225.0 配合比例傷害公式,防禦數值放大到 3~38,品質加成改 ★3 = ×1.25(與武器同) */   /* 品質加成:def × (1 + 0.25 × (★ − 1));與武器同一條公式,★3 = ×1.5 */
  D.armor = function(id){ var i; for(i = 0; i < D.ARMORS.length; i++){ if(D.ARMORS[i].id === id) return D.ARMORS[i]; } return null; };

  /* ══════════════════════════════════════════════════════════════════════════
   * ★ v1.228.0 戰鬥優化 B4 — 裝備:武器類型剋制/武器固有特性/詞條鑲嵌/防具三路線+抗性/配件/戰鬥中換武器
   * ══════════════════════════════════════════════════════════════════════════
   * index 端出口(只准從這幾支讀,不要散讀本區資料):
   *   islBtTypeRel(m, w)  → 'strong' | 'weak' | ''(武器類型對魔物屬性)
   *   islWpTrait(w, key)  → 武器固有特性數值
   *   islAffixEff(key)    → 目前武器鑲嵌詞條加總
   *   islResist(k)        → 抗性 %(防具 res + 中甲路線 + 配件),夾在 −80~80
   *   islAccEff(key)      → 目前配件效果
   * ⚠ 本區註解嚴禁出現「星號+斜線」字樣(v1.227.0 教訓)。 */
  D.WP_TYPES = {
    blunt:  { n:'打擊', e:'🔨', d:'靠重量與衝擊力,震碎硬殼最有效。' },
    slash:  { n:'斬擊', e:'🪓', d:'刃口受力面積小,切開軟軟的身體最有效。' },
    pierce: { n:'穿刺', e:'🔱', d:'尖端集中力量,刺進柔軟的目標最深。' },
    shoot:  { n:'射擊', e:'🏹', d:'遠距離打到會飛的目標。' },
    throw:  { n:'投擲', e:'🪃', d:'旋轉飛行,打得到空中與沒有固定形體的目標。' }
  };
  /* 魔物屬性:strong = 被這些類型剋(傷害 ×TYPE_MUL.strong)、weak = 這些類型打牠吃虧(×TYPE_MUL.weak) */
  D.MON_TAGS = {
    hard: { n:'硬殼', e:'🐚', strong:['blunt'], weak:['slash','shoot'], sci:'硬殼能把刀刃和箭彈開,但重擊的震動會傳進殼裡。' },
    soft: { n:'軟體', e:'🫧', strong:['slash','pierce'], weak:['blunt','throw'], sci:'軟軟的身體會吸收衝擊力(像枕頭),但擋不住切和刺。' },
    fly:  { n:'飛行', e:'🪽', strong:['shoot','throw'], weak:['blunt'], sci:'會飛的目標要用遠距離武器;棍棒揮不到天上。' },
    elem: { n:'元素', e:'✨', strong:['blunt','throw'], weak:['pierce'], sci:'火焰、電光、影子沒有固定形體,槍尖一刺就穿過去;揮動的風壓反而能把它們打散。' }
  };
  D.TYPE_MUL = { strong:1.3, weak:0.8 };
  D.MON_TAG_OF = { boar:'', beetle:'hard', slime:'soft', bat:'fly', shadow:'elem', ember:'elem', basilisk:'soft', spark:'elem', guardian:'hard',
    boarking:'hard', locustking:'fly', mudking:'soft', crabking:'hard', batqueen:'fly', abyssshadow:'elem', thunderbird:'fly', magmabeetle:'hard', gorgonqueen:'soft', lavacolossus:'hard' };
  /* 武器類型與固有特性(徒手 = fist,算打擊) */
  D.WP_INFO = {
    fist:      { wt:'blunt' },
    club:      { wt:'blunt',  toughMul:1.5, tr:'削韌 +50%', d:'棍棒打頭目時削韌性 +50%。' },
    stoneaxe:  { wt:'slash',  critBleed:2,  tr:'暴擊附流血', d:'暴擊時讓目標流血 2 層。' },
    spear:     { wt:'pierce', preempt:0.6,  tr:'預告必先手', d:'魔物放出預告招式前,你會先刺一槍(60% 傷害)。' },
    bow:       { wt:'shoot',  aim:1.3,      tr:'精準瞄準',   d:'不會因為隱身或熄燈落空;打幫手/分身傷害 ×1.3。' },
    hammer:    { wt:'blunt',  toughMul:2.0, tr:'大量削韌',   d:'打頭目時削韌性 ×2。' },
    boomerang: { wt:'throw',  bounce:true,  tr:'彈射',       d:'第二段會彈到另一隻魔物身上(只有一隻時照打同一隻)。' }
  };
  /* ── 詞條/鑲嵌:★2 一格、★3 再一格、Lv10 一格、Lv20 一格(最多 4 格)。
     cost:核心素材(固定)+ boss 任選其一 ×1 + 貝幣。重新鑲嵌同一格 = 覆蓋舊詞條(再付一次)。
     eff 鍵:burnP 命中機率燒燙傷 / stunP 暈眩機率 / toughAdd 每次命中額外削韌 / defIgnP 無視防禦 % / hardDmgP 對硬殼加傷 %
            bleedP 命中機率流血 / spdAdd 速度 / dodgeMs 完美閃避判定毫秒 / lifeP 命中回血(最大 HP %,每回合一次)
            critC 暴擊率 / critMulAdd 暴擊倍率 / dmgP 傷害 % / weakBonusP 剋制時再加傷 % */
  D.SOCKET = { q2:1, q3:1, lv10:1, lv20:1, shell:20, burnDot:4, burnT:2 };
  D.AFFIX = [
    { k:'burn',     n:'灼熱',     e:'🔥', eff:{ burnP:25 },               cost:{ core_ember:2 },   boss:['boss_magmashell','boss_lavaheart'],               d:'命中 25% 讓目標燒燙傷 2 回合(每回合 −4% 最大 HP)。', sci:'高溫會破壞生物的細胞——所以燙傷要馬上用冷水沖。' },
    { k:'shock',    n:'帶電',     e:'⚡', eff:{ stunP:12, toughAdd:4 },   cost:{ core_spark:2 },   boss:['boss_thunderplume','boss_batfeather'],            d:'命中 12% 讓目標麻痺 1 回合;打頭目每次多削韌 4。', sci:'電流通過肌肉會讓肌肉不聽使喚地收縮,所以觸電會動不了。' },
    { k:'magnet',   n:'磁化',     e:'🧲', eff:{ defIgnP:20, hardDmgP:15 }, cost:{ core_beetle:2 },  boss:['boss_clawshell','boss_magmashell'],               d:'無視目標 20% 防禦;打硬殼魔物傷害 +15%。', sci:'磁鐵會吸住含鐵的東西——鐵甲蟲的殼裡有鐵,被磁化的武器更容易卡進去。' },
    { k:'serrate',  n:'鋸齒',     e:'🪚', eff:{ bleedP:30 },              cost:{ herb_essence:2 }, boss:['boss_tusk','boss_clawshell'],                     d:'命中 30% 讓目標流血 1 層。', sci:'鋸齒刃口一次切出好幾道小傷口,傷口越多越難止血。' },
    { k:'feather',  n:'輕羽',     e:'🪶', eff:{ spdAdd:3, dodgeMs:150 },  cost:{ herb_essence:2 }, boss:['boss_locustwing','boss_batfeather','boss_thunderplume'], d:'速度 +3,完美閃避判定時間 +0.15 秒。', sci:'東西越輕,同樣的力氣就能揮得越快(質量小、加速度大)。' },   /* ★ v1.328.0 老師「完美閃避判定+0.04秒太沒效果,檢查還有哪些這種太微小的數值一起合理調整」— 稽核全部 dodgeMs 來源後發現:完美閃避判定基礎時間是 320~650ms(D.BT.DODGE),舊版這些裝備加成只有 40~80ms(≈基礎值的 6~13%),幾乎感覺不到差異。本輪把「詞條/防具路線/頭目配件」這三種次要來源一起等比例拉高到有感的量級(50→150、80→200、-40→-100、80→150),蝠后耳墜(acc_bat)則照老師指定直接給 500(這格是頭目配件裡唯一的「主打」完美閃避效果,拉開跟其他次要來源的差距是刻意的)。 */
    { k:'herbcoat', n:'藥草塗層', e:'🌿', eff:{ lifeP:3 },                cost:{ herb_essence:3 }, boss:['boss_mudheart','boss_locustwing'],                d:'命中時回復 3% 最大體力(每回合一次)。', sci:'有些植物有消炎止痛的成分,古人會搗碎敷在傷口上。' },
    { k:'crystal',  n:'水晶聚焦', e:'💎', eff:{ critC:8, critMulAdd:0.2 }, cost:{ core_spark:2 },   boss:['boss_shadowgem','boss_gorgonscale'],              d:'暴擊率 +8%、暴擊傷害倍率 +0.2。', sci:'水晶能把光集中在一點(聚焦)——力量集中,威力就大。' },
    { k:'ancient',  n:'古紋',     e:'🏺', eff:{ dmgP:10, weakBonusP:10 },  cost:{ herb_essence:2 }, boss:['boss_gorgonscale','boss_lavaheart','boss_shadowgem'], d:'傷害 +10%;武器剋制目標時再 +10%。', sci:'遺跡的紋路記錄了古人一代代試出來的做法,照著做少走很多冤枉路。' }
  ];
  D.affix = function(k){ var i; for(i = 0; i < D.AFFIX.length; i++){ if(D.AFFIX[i].k === k) return D.AFFIX[i]; } return null; };
  /* ── 防具三路線+抗性。route:light 輕甲 / mid 中甲 / heavy 重甲;res:cold 寒冷 / poison 毒 / burn 燒燙 / thunder 雷(負數 = 弱點)。
     抗性出口 islResist:
       thunder → 連鎖閃電傷害 ×(1 − 抗性%),雷精觸電機率 ×(1 − 抗性%)(取代 v1.226.0 的 METAL_ARMORS +50%:鐵甲改成雷抗 −50)
       burn    → 燒燙傷有抗性% 機率不上身、燒燙傷每回合傷害 ×(1 − 抗性%);野外燒燙傷機率同樣打折
       poison  → 巨鉗流血等「傷口類」持續傷害同上;野外蜂螫/蛇咬/感染機率打折
       cold    → 黏住/泥流「變慢」有抗性% 機率不生效;野外失溫機率打折 */
  D.ARMOR_ROUTE = {
    light: { n:'輕甲', e:'🪶', dodgeMs:200, d:'穿起來輕快:完美閃避判定時間 +0.2 秒。' },
    mid:   { n:'中甲', e:'⚖', resAll:10, d:'攻守平衡:所有抗性 +10%。' },
    heavy: { n:'重甲', e:'🪨', counterMul:0.6, dodgeMs:-100, d:'又硬又重:完美閃避後一定順勢反擊(60% 傷害),但判定時間 −0.1 秒。' }
  };
  D.RES_TYPES = { cold:{ n:'寒冷', e:'❄' }, poison:{ n:'毒', e:'☠' }, burn:{ n:'燒燙', e:'🔥' }, thunder:{ n:'雷', e:'⚡' } };
  D.RES_CAP = 80;
  D.ARMOR_EXT = {
    leafcloak:    { route:'light', res:{} },
    reedvest:     { route:'light', res:{ cold:10 } },
    barkmail:     { route:'mid',   res:{ cold:10, burn:-10 } },
    shellplate:   { route:'heavy', res:{ burn:10 } },
    featherparka: { route:'light', res:{ cold:40 } },
    trashguard:   { route:'mid',   res:{ poison:15, thunder:15 } },
    pebblescale:  { route:'heavy', res:{ burn:20 } },
    herbrobe:     { route:'mid',   res:{ poison:40 } },
    oremail:      { route:'heavy', res:{ thunder:-50, cold:10 } },
    relicguard:   { route:'mid',   res:{ thunder:-50, burn:20, poison:15 } },
    glidevest:    { route:'light', res:{ cold:20 } },
    stormcloak:   { route:'light', res:{ thunder:40, cold:20 } }
  };
  /* 兩件新輕甲(補後期輕甲路線),圖片選配 */
  D.IMG.am_glidevest  = 'island_am_glidevest.png';
  D.IMG.am_stormcloak = 'island_am_stormcloak.png';
  D.ARMORS.push(
    { id:'glidevest', n:'滑翔輕裝', e:'🪁', img:'am_glidevest', tier:7, def:17, cut:0, spd:2, ail:0, hand:false,
      cost:{ feather:12, reed:8, fiber:8 },
      d:'羽毛與蘆葦做的貼身輕裝,跑跳特別靈活。', sci:'鳥的羽毛又輕又堅韌,中空的羽軸用最少的材料撐起最大的面積。',
      parts:[ {k:'wing', n:'羽片', need:'feather', hint:'一片片疊成輕盈的外層', e:'🪶'}, {k:'frame', n:'蘆葦骨', need:'reed', hint:'中空的蘆葦又輕又挺', e:'🎋'}, {k:'sew', n:'縫線', need:'fiber', hint:'縫得貼身才不會卡手卡腳', e:'🌿'} ] },
    { id:'stormcloak', n:'雷羽風衣', e:'🌩', img:'am_stormcloak', tier:10, def:30, cut:1, spd:3, ail:10, hand:false,
      cost:{ boss_thunderplume:1, feather:14, crystal:2, fiber:10 },
      d:'用雷鳴怪鳥掉下的羽毛做成的風衣,又輕又不導電。', sci:'羽毛和乾燥的纖維都是「絕緣體」,電流很難通過——所以穿它不怕雷擊。',
      parts:[ {k:'core', n:'雷鳴羽', need:'boss_thunderplume', hint:'頭目掉下的特別羽毛', e:'⚡'}, {k:'shell', n:'羽絨外層', need:'feather', hint:'層層疊起來擋風', e:'🪶'}, {k:'gem', n:'水晶扣', need:'crystal', hint:'不生鏽、不導電的扣件', e:'💎'}, {k:'sew', n:'縫線', need:'fiber', hint:'整件縫起來', e:'🌿'} ] }
  );
  D.ARMOR_TIER_ORDER = ['leafcloak','reedvest','barkmail','shellplate','featherparka','trashguard','pebblescale','glidevest','herbrobe','oremail','relicguard','stormcloak'];
  /* ── 配件(一格):擊敗各區頭目首次必得。舊存檔依 ISL.bosses[zone].kills 自動補發。
     eff 鍵:atkP / defP / hpP / spdAdd / critC / cut / toughP 削韌 % / escAdd 逃跑率 / leechP 普攻吸血 % / noMiss 不會因隱身熄燈落空
            dodgeMs / stunResP 暈眩抵抗 % / res:{} 抗性 */
  D.ACCS = [
    { id:'acc_tusk',    zone:'forest',  n:'鐵牙項鍊', e:'🦷', eff:{ atkP:8, toughP:20 },                      d:'攻擊 +8%、打頭目削韌 +20%。' },
    { id:'acc_locust',  zone:'grass',   n:'蝗翅護符', e:'🪽', eff:{ spdAdd:3, escAdd:30 },                    d:'速度 +3、逃跑成功率 +30%。' },   /* ★ v1.328.0 老師「煌翅護符(蝗翅護符)逃跑成功率改成+30%」15→30 */
    { id:'acc_mud',     zone:'river',   n:'泥心墜飾', e:'🟤', eff:{ hpP:8, res:{ poison:25, cold:25 } },      d:'體力上限 +8%、毒與寒冷抗性 +25%。' },
    { id:'acc_claw',    zone:'rock',    n:'巨螯手環', e:'🦀', eff:{ defP:10, cut:2 },                         d:'防禦 +10%、每次受傷再減 2。' },
    { id:'acc_bat',     zone:'cave',    n:'蝠后耳墜', e:'🦇', eff:{ leechP:20, dodgeMs:500 },                  d:'普攻吸血 20%、完美閃避判定 +0.5 秒。' },   /* ★ v1.328.0 老師「蝠后耳墜普攻吸血改成20%」6→20;「完美閃避判定+0.04秒太沒效果,改成+0.5秒」dodgeMs 40→500;zone 隨頭目蝠后一起從 lake 換成 cave(見 D.BOSSES 蝠后/深淵影魔地圖交換說明) */
    { id:'acc_shadow',  zone:'lake',    n:'影晶戒',   e:'🔮', eff:{ critC:8, noMiss:1 },                      d:'暴擊率 +8%、不會因隱身或熄燈落空。' },   /* ★ v1.328.0 zone 隨頭目深淵影魔一起從 cave 換成 lake */
    { id:'acc_thunder', zone:'cliff',   n:'雷羽髮飾', e:'⚡', eff:{ dodgeMs:150, res:{ thunder:40 } },       d:'完美閃避判定 +0.15 秒、雷抗性 +40%。' },   /* ★ v1.328.0 dodgeMs 80→150,同一輪稽核調整 */
    { id:'acc_magma',   zone:'valley',  n:'熔殼胸針', e:'🟥', eff:{ cut:3, res:{ burn:40 } },                 d:'每次受傷再減 3、燒燙抗性 +40%。' },
    { id:'acc_gorgon',  zone:'ruins',   n:'蛇鱗手鏡', e:'🪞', eff:{ stunResP:50, res:{ poison:25 } },        d:'50% 機率抵抗暈眩/石化、毒抗性 +25%。' },
    { id:'acc_colossus',zone:'volcano', n:'巨像之心', e:'❤‍🔥', eff:{ hpP:15, atkP:8, res:{ cold:10, poison:10, burn:10, thunder:10 } }, d:'體力上限 +15%、攻擊 +8%、全抗性 +10%。' }
  ];
  (function(){ var i; for(i = 0; i < D.ACCS.length; i++){ D.IMG[D.ACCS[i].id] = 'island_' + D.ACCS[i].id.replace('acc_', 'acc_') + '.png'; } })();
  D.acc = function(id){ var i; for(i = 0; i < D.ACCS.length; i++){ if(D.ACCS[i].id === id) return D.ACCS[i]; } return null; };
  D.accByZone = function(z){ var i; for(i = 0; i < D.ACCS.length; i++){ if(D.ACCS[i].zone === z) return D.ACCS[i]; } return null; };
  /* ★ v1.386.0 老師「所有的頭目第二次以後打倒可以強化該頭目的配件效果,每次強化+1級可以提升10%效果,最大+5級。但頭目每次重生都會提高3級(能力也會變強)」
     ACC_UP:配件強化。已經擁有該頭目的配件、再次打倒那隻頭目 → 配件 +1(上限 MAX);每級所有數值效果 ×(1+P%)。
       FLAG = 開關型(有/沒有,不放大);COUNT = 次數型(放大後無條件捨去,例如自動閃避 2 次 → +5 時 3 次)。
       抗性、減傷、異常抵抗原本就有上限(RES_CAP 80、cutP 60),放大後照樣被夾住。
     TXT:配件面板顯示「強化後實際數值」用的文字(顯示=實作;沒列的鍵只顯示描述原文)。
     BOSS_RULE.grow(在 D.BOSS_RULE 後面補上):頭目每被打倒一次,下次重生 +lv 級(能力隨等級變強),最多累積 max 次(=配件強化滿級那一次)。 */
  D.ACC_UP = { MAX: 5, P: 10, FLAG: ['noMiss'], COUNT: ['autoDodgeN'],
    CAP: { ailResP: 80, cutP: 60, res: 80 },   /* 強化後的上限,與遊戲原本的上限一致(異常抵抗 RES_CAP 80、熔殼胸針減傷 60、抗性 80),面板數字=實際效果 */
    TXT: { atkP: ['攻擊 +', '%'], defP: ['防禦 +', '%'], hpP: ['體力上限 +', '%'], toughP: ['打頭目削韌 +', '%'], spdAdd: ['速度 +', ''], escAdd: ['逃跑成功率 +', '%'], moveP: ['走路速度 +', '%'],
      gutsP: ['致命傷害時保留 1 體力 ', '%'], reflectP: ['傷害反彈 ', '%'], leechP: ['普攻吸血 ', '%'], dodgeMs: ['完美閃避判定 +', ' 毫秒'], critC: ['暴擊率 +', '%'], noMiss: ['不會因隱身或熄燈落空', ''],
      cutP: ['受到傷害 −', '%'], ailResP: ['抵抗不利狀態 ', '%'], skillP: ['絕招與戰鬥指令效果 +', '%'], apSaveP: ['使用 AP 時不消耗 ', '%'],
      shieldStartP: ['開戰護盾 最大體力 ', '%'], regenP: ['每回合恢復 最大體力 ', '%'], autoDodgeN: ['每場自動完美閃避 ', ' 次'], inkBlindP: ['普攻讓目標失明 ', '%'] },
    RES: { thunder: '雷抗性', burn: '燒燙抗性', cold: '寒冷抗性', poison: '毒抗性' } };
  D.BOSS_RULE.grow = { lv: 3, max: 5 };
  /* ★ v1.386.0 老師「外島的頭目也要掉落特殊功能配件」— 4 位島主各一件,首殺必得(走同一支 islAccGrant(zone));
     舊存檔打倒過島主的,islNormalize 依 ISL.bosses[zone].kills 自動補發(既有邏輯掃 D.ACCS,不必另寫)。
     每件都是本島配件沒有的新機制(index 消費點):
       shieldStartP 開戰時得到最大體力 N% 的護盾(islAccBtStart)・regenP 每回合開始恢復 N% 最大體力(islAccTurnRegen)
       autoDodgeN 每場戰鬥前 N 次被魔物攻擊自動完美閃避(islBtDodgeQte 開頭)・inkBlindP 普攻命中 N% 讓目標失明 1 回合、命中 −50%(islBtAffixOnHit)
     sea:1 = 外島配件:配件面板在「還沒拿到、而且這位玩家還不能出海」時不顯示(避免學生看到打不到的問號卡)。
     圖片選配:island_acc_mammoth / island_acc_treering / island_acc_windeye / island_acc_ink(.png,缺圖顯示 emoji)。 */
  D.ACCS.push(
    { id:'acc_mammoth',  zone:'ice_peak',     sea:1, n:'猛瑪冰牙', e:'🦣', eff:{ shieldStartP:25, res:{ cold:50 } }, d:'開戰時得到最大體力 25% 的護盾、寒冷抗性 +50%。',
      sci:'猛瑪象的長牙和厚厚的皮下脂肪,是牠們在冰河時期抵擋寒風與撞擊的「天然護甲」。' },
    { id:'acc_treering', zone:'jungle_giant', sea:1, n:'古樹年輪', e:'🌳', eff:{ regenP:6, hpP:10 },              d:'每回合開始恢復 6% 最大體力、體力上限 +10%。',
      sci:'樹幹每年長出一圈新的木頭,受傷的地方會慢慢被新長出來的組織包起來癒合。' },
    { id:'acc_windeye',  zone:'storm_eye',    sea:1, n:'風眼羅盤', e:'🌀', eff:{ autoDodgeN:2, spdAdd:5 },          d:'每場戰鬥前 2 次被魔物攻擊時自動完美閃避、速度 +5。',
      sci:'颱風中心的「颱風眼」風很小、天空甚至是晴的,周圍卻是最猛烈的眼牆——找到風眼,就找到了安全的地方。' },
    { id:'acc_ink',      zone:'deep_vent',    sea:1, n:'深淵墨囊', e:'🦑', eff:{ inkBlindP:30, critC:5 },           d:'普攻命中時 30% 機率讓目標失明 1 回合(命中 −50%)、暴擊率 +5%。',
      sci:'烏賊遇到危險會噴出墨汁,墨汁在水中散開形成一團黑霧,讓敵人看不清楚、趁機逃走。' }
  );
  D.IMG.acc_mammoth = 'island_acc_mammoth.png'; D.IMG.acc_treering = 'island_acc_treering.png'; D.IMG.acc_windeye = 'island_acc_windeye.png'; D.IMG.acc_ink = 'island_acc_ink.png';
  D.IMG.ui_acc = D.IMG.ui_acc || 'island_ui_acc.png';
  D.IMG.ui_socket = D.IMG.ui_socket || 'island_ui_socket.png';
  /* 戰鬥中換武器:本回合只剩半個回合(換完之後的攻擊/絕招傷害 ×mul;同一回合再換一次 = 回合結束) */
  D.BT_SWAP = { mul:0.5 };

  /* ══════════════════════════════════════════════════════════════════════════
   * ★ v1.150.0 — 🌟 天賦星域(技能樹)+ 🤒 不良狀態
   *   依《像素荒島求生記_戰鬥系統擴充_技能樹醫療寵物_設計規格 v1.0》實作。
   *   ⚠ 命名:規格書寫 ISL_SKILL_TREE_DEFS / ISL_STATUS_DEFS,本檔所有資料表都掛在 ISL_DB 的 D 底下,
   *     因此改為 D.SK_NODES / D.STATUS(對外就是 ISL_DB.SK_NODES),避免出現兩套命名慣例。
   *   ⚠ 節點效果一律走「效果鍵 eff:{key:值}」累加制,index 端只有 islSkEff(key) 一個消費點,
   *     日後加節點只要加資料、不必再改戰鬥程式。
   *   ⚠ wp 欄 = 只有裝備該武器時才生效(武器星域的節點);沒有 wp 欄 = 常駐。
   *     棍棒石斧星域吃 club 與 stoneaxe 兩把(老師裁定:它們共用一個星域)。
   *   ⚠ x/y = 星圖畫布座標(畫布 1240×1020,中央基礎星域在 (600,500) 附近),節點直徑 64。
   * ══════════════════════════════════════════════════════════════════════════ */
  D.SK_CANVAS = { w:3280, h:3280, cx:1640, cy:1640 };   /* ★ v1.229.0 B5:星圖改放射狀 8 條星域(每條沿 ang 角度往外長),畫布放大 */
  D.SK_GALAXY = [
    { k:'core',      n:'中央基礎星域',   e:'✨', c:'#ffd166' },
    { k:'bow',       n:'弓箭星域',       e:'🏹', c:'#7bed9f', ang:-67.5 },
    { k:'boomerang', n:'迴力鏢星域',     e:'🪃', c:'#f7b6cf', ang:-22.5 },
    { k:'med',       n:'醫療急救星域',   e:'🩹', c:'#ff7b7b', ang:22.5 },
    { k:'cmd',       n:'特殊指令星域',   e:'🎯', c:'#5fe0c0', ang:67.5 },   /* ★ v1.163.0 點亮後可到 👤 能力頁裝設,野外/戰鬥會多出按鈕(消耗 ⚡AP) */
    { k:'spear',     n:'長槍星域',       e:'🔱', c:'#5fb3d9', ang:112.5 },
    { k:'hammer',    n:'錘星域',         e:'🔨', c:'#c9a0ff', ang:157.5 },
    { k:'club',      n:'棍棒石斧星域',   e:'🪵', c:'#ff9f43', ang:-157.5 },
    { k:'life',      n:'生活技藝星域',   e:'🧺', c:'#ffe28a', ang:-112.5 },   /* ★ v1.229.0 B5 新增:生活效果集中 */
    { k:'beast',     n:'馴獸專精星域',   e:'🐾', c:'#e0b07a', ang:-90 }       /* ★ v1.317.0 老師「天賦星盤新增馴獸專精路線,主要提升所有寵物各項能力和技能強化」— 第 9 條星域,插在 弓箭(-67.5)與 生活技藝(-112.5)正中間的 -90 度(正上方)。這兩條鄰居在內圈只有 v:±124 寬,-90 度這條縫本來就空著;本星域節點 v 一律壓在 ±70 以內,Node 全配對距離驗證最短不低於既有全域最短 79.8px。 */
  ];
  /* ★ v1.229.0 B5 每條武器星域固定 8 節點:
       ①專屬機制(_1)→ ②基本功(_2)→ ③分歧二選一(_F1A / _F1B,同 grp 互斥)→ ④分歧延伸(_F2A / _F2B)
       → ⑤關鍵主動技(_KEY,reqAny:兩條分歧任一條走完即可)→ ⑥精通(_M,mst:true,點亮要付 mat 頭目素材;付過一次就記在 ISL.sk.paid,洗點後再點不必重付)。
     u/v = 沿星域方向的距離 / 垂直偏移,islDB 載入時一次換算成 x/y(中央星域用 pr/pa 極座標)。
     ⚠ 本區註解同樣嚴禁「星號+斜線」。 */
  D.SK_ACTS = {
    bow_volley:   { n:'連射',     e:'🏹', d:'連續射出 3 箭(每箭 60% 傷害,必中);專注每層再 +10%',              hits:3, mul:0.60, focusUse:10 },
    club_smash:   { n:'猛擊',     e:'🪵', d:'一記重擊 2.2 倍傷害,讓目標防禦 −30%,並疊 2 層破甲',             hits:1, mul:2.20, defDown:0.30, brk:2 },
    spear_combo:  { n:'突刺連環', e:'🔱', d:'貫穿 2 段(各 1.2 倍),讓目標流血 2 層,放完自動架槍',            hits:2, mul:1.20, bleed:2, brace:1 },
    hammer_quake: { n:'地裂重擊', e:'🔨', d:'1.8 倍傷害,必定擊暈 2 回合;蓄力層數也會加上去',                  hits:1, mul:1.80, stun:2 },
    boom_dance:   { n:'迴旋亂舞', e:'🪃', d:'迴力鏢橫掃 4 段(各 55% 傷害,必中),每段隨機打一隻魔物',          hits:4, mul:0.55, spread:1 }
  };
  /* 節點:id/g 星域/n 名稱/req 前置(全部要有)/reqAny 前置(任一)/grp 互斥分歧/u,v 或 pr,pa 座標/d 效果說明/eff 效果鍵/wp 限定武器/key 關鍵節點/act 主動技能/mst 精通/mat 精通素材/sci 小知識 */
  D.SK_NODES = [
    /* ── 中央基礎星域(無前置,一開始就能點)。B5:ATK 放正中央、其他三顆各自朝它們接出去的星域(HP→醫療、LUCK→特殊指令、SPD→生活技藝) ── */
    { id:'SK_CORE_ATK',  g:'core', n:'蠻力', e:'⚔',  req:[], pr:0,   pa:0,      d:'物理攻擊 +6%(五個武器星域都從這裡出發)', eff:{ atkP:6 } },
    { id:'SK_BOW_L1', g:'bow', req:['SK_CORE_ATK'], u:170, v:0, n:'銳眼Ⅰ', e:'🎯', d:'暴擊率 +1%', eff:{ critC:1 } },
    { id:'SK_CLUB_L1', g:'club', req:['SK_CORE_ATK'], u:170, v:0, n:'怪力Ⅰ', e:'💪', d:'物理攻擊 +1%', eff:{ atkP:1 } },
    { id:'SK_HAMMER_L1', g:'hammer', req:['SK_CORE_ATK'], u:170, v:0, n:'壯健Ⅰ', e:'💗', d:'最大體力 +1%', eff:{ hpMaxP:1 } },
    { id:'SK_SPEAR_L1', g:'spear', req:['SK_CORE_ATK'], u:170, v:0, n:'堅守Ⅰ', e:'🛡', d:'防禦 +1%', eff:{ defP:1 } },
    { id:'SK_BOOMERANG_L1', g:'boomerang', req:['SK_CORE_ATK'], u:170, v:0, n:'靈動Ⅰ', e:'🌀', d:'行動速度 +1%', eff:{ spdP:1 } },
    { id:'SK_CORE_HP',   g:'core', n:'強健', e:'💪', req:[], pr:300, pa:22.5,   d:'最大體力 +10%;每日 ⚡AP +1;夜襲營火血量 +1;🛡 防禦時受到的傷害再 −15%', eff:{ hpMaxP:10, apAdd:1, defHpAdd:1, guardCutP:15 } },
    { id:'SK_MED_BND_L1', g:'med', req:['SK_CORE_HP'], u:380, v:-180, n:'藥效Ⅰ', e:'💚', d:'治療/解毒效果 +1%', eff:{ healP:1 } },
    { id:'SK_MED_CK_L1', g:'med', req:['SK_CORE_HP'], u:380, v:180, n:'飽足Ⅰ', e:'🍚', d:'最大體力 +1%', eff:{ hpMaxP:1 } },
    { id:'SK_CORE_LUCK', g:'core', n:'幸運', e:'🍀', req:[], pr:300, pa:67.5,   d:'稀有掉落率 +5%;野生動物馴養成功率 +10%、寵物親密度提升效率 +10%', eff:{ luckP:5, tameP:10, bondGainP:10 } },
    { id:'SK_MED_PHM_L1', g:'med', req:['SK_CORE_LUCK'], u:380, v:0, n:'強身Ⅰ', e:'🧿', d:'島上不良狀態發生機率再減免 +1%;坐下休息每秒多回 1 點體力', eff:{ ailResP:1, restHp:1 } },
    { id:'SK_CMD_L1', g:'cmd', req:['SK_CORE_LUCK'], u:410, v:0, n:'警覺Ⅰ', e:'🥋', d:'閃避時額外減傷 +1%', eff:{ dodgeCutP:1 } },
    { id:'SK_CORE_SPD',  g:'core', n:'敏捷', e:'💨', req:[], pr:300, pa:-112.5, d:'行動速度 +5%;島上走路速度 +12%;探索度增加 +10%;💨 完美閃避判定 +0.1 秒', eff:{ spdP:5, moveP:12, exploreP:10, dodgeMs:100 } },
    { id:'SK_LIFE_L1', g:'life', req:['SK_CORE_SPD'], u:380, v:0, n:'健步Ⅰ', e:'👟', d:'島上走路速度 +1%', eff:{ moveP:1 } },
    /* ── 🏹 弓箭星域:🎯 專注層 ── */
    { id:'SK_BOW_1', g:'bow', wp:['bow'], n:'專注呼吸', e:'🎯', req:['SK_BOW_L1'], u:340, v:0, d:'命中時累積「🎯專注」1 層(上限 3):每層暴擊率 +4%、傷害 +3%;整回合落空專注就散掉', eff:{ focusOn:1 }, sci:'拉弓前先穩住呼吸,手才不會晃——專注靠的是身體放鬆,不是用力。' },
    { id:'SK_BOW_L2', g:'bow', req:['SK_BOW_1'], u:434.5, v:0, n:'銳眼Ⅱ', e:'🎯', d:'暴擊率 +1%', eff:{ critC:1 } },
    { id:'SK_BOW_2', g:'bow', wp:['bow'], n:'基本功', e:'🎯', req:['SK_BOW_L2'], u:530, v:0, d:'暴擊率 +5%、傷害 +5%', eff:{ critC:5, dmgP:5 } },
    { id:'SK_BOW_L3A', g:'bow', req:['SK_BOW_2'], u:624.5, v:-62, n:'銳眼Ⅲ', e:'🎯', d:'暴擊率 +1%', eff:{ critC:1 } },
    { id:'SK_BOW_L3B', g:'bow', req:['SK_BOW_2'], u:624.5, v:62, n:'銳眼Ⅲ', e:'🎯', d:'暴擊率 +1%', eff:{ critC:1 } },
    { id:'SK_BOW_F1A', g:'bow', wp:['bow'], grp:'bow_f', n:'屏息凝神', e:'🌬', req:['SK_BOW_L3A'], u:720, v:-124, d:'【分歧・二選一】專注上限 +2(最多 5 層),每層暴擊率再 +2%', eff:{ focusMax:2, focusCrit:2 } },
    { id:'SK_BOW_L4A', g:'bow', req:['SK_BOW_F1A'], u:814.5, v:-124, n:'銳眼Ⅳ', e:'🎯', d:'暴擊率 +1%', eff:{ critC:1 } },
    { id:'SK_BOW_F1B', g:'bow', wp:['bow'], grp:'bow_f', n:'快手連發', e:'⚡', req:['SK_BOW_L3B'], u:720, v:124, d:'【分歧・二選一】命中後 12% 機率不消耗這個回合;落空時專注只掉 1 層', eff:{ freeP:12, focusKeep:1 } },
    { id:'SK_BOW_L4B', g:'bow', req:['SK_BOW_F1B'], u:814.5, v:124, n:'銳眼Ⅳ', e:'🎯', d:'暴擊率 +1%', eff:{ critC:1 } },
    { id:'SK_BOW_F2A', g:'bow', wp:['bow'], n:'一擊必殺', e:'💥', req:['SK_BOW_L4A'], u:910, v:-124, d:'專注滿層時,下一箭命中必定暴擊、暴擊傷害再 +30%,射完專注歸零', eff:{ focusBurst:1 } },
    { id:'SK_BOW_F2B', g:'bow', wp:['bow'], n:'箭雨', e:'🌧', req:['SK_BOW_L4B'], u:910, v:124, d:'普通攻擊後 30% 機率多射一箭,打另一隻魔物(50% 傷害、必中)', eff:{ arrowP:30 } },
    { id:'SK_BOW_KEY', g:'bow', wp:['bow'], key:true, act:'bow_volley', n:'連射', e:'🌟', reqAny:['SK_BOW_F2A','SK_BOW_F2B'], u:1100, v:0, d:'★關鍵節點:解鎖絕招「連射」;專注每 1 層讓連射傷害 +10%(用掉全部專注)' },
    { id:'SK_BOW_L5', g:'bow', req:['SK_BOW_KEY'], u:1194.5, v:0, n:'銳眼Ⅴ', e:'🎯', d:'暴擊率 +1%', eff:{ critC:1 } },
    { id:'SK_BOW_M', g:'bow', wp:['bow'], mst:true, n:'鷹眼', e:'👑', req:['SK_BOW_L5'], mat:{ boss_batfeather:2 }, u:1290, v:0, d:'【精通】絕招每場可以用 2 次;開戰就有 1 層專注。需要頭目素材 🪶蝠后之羽 ×2(洗點後再點不必重付)', eff:{ actAdd:1, focusStart:1 }, sci:'老鷹的眼睛能看清幾百公尺外的小動物,因為牠視網膜上的感光細胞特別密。' },
    /* ── 🪵 棍棒石斧星域:🪓 破甲層 ── */
    { id:'SK_CLUB_1', g:'club', wp:['club','stoneaxe'], n:'破甲打擊', e:'🪓', req:['SK_CLUB_L1'], u:340, v:0, d:'攻擊命中時,讓目標疊 1 層「🪓破甲」(上限 3):每層防禦 −6%;破甲留在那隻魔物身上,換目標也不會消失', eff:{ brkOn:1 }, sci:'一直敲同一個地方,硬殼上的小裂縫會越來越大——這就是「疲勞破壞」。' },
    { id:'SK_CLUB_L2', g:'club', req:['SK_CLUB_1'], u:434.5, v:0, n:'怪力Ⅱ', e:'💪', d:'物理攻擊 +1%', eff:{ atkP:1 } },
    { id:'SK_CLUB_2', g:'club', wp:['club','stoneaxe'], n:'基本功', e:'🎯', req:['SK_CLUB_L2'], u:530, v:0, d:'暴擊率 +5%、傷害 +5%', eff:{ critC:5, dmgP:5 } },
    { id:'SK_CLUB_L3A', g:'club', req:['SK_CLUB_2'], u:624.5, v:-62, n:'怪力Ⅲ', e:'💪', d:'物理攻擊 +1%', eff:{ atkP:1 } },
    { id:'SK_CLUB_L3B', g:'club', req:['SK_CLUB_2'], u:624.5, v:62, n:'怪力Ⅲ', e:'💪', d:'物理攻擊 +1%', eff:{ atkP:1 } },
    { id:'SK_CLUB_F1A', g:'club', wp:['club','stoneaxe'], grp:'club_f', n:'重劈', e:'🪨', req:['SK_CLUB_L3A'], u:720, v:-124, d:'【分歧・二選一】破甲上限 +2(最多 5 層),每層再 −2%(滿層防禦 −40%)', eff:{ brkMax:2, brkDef:2 } },
    { id:'SK_CLUB_L4A', g:'club', req:['SK_CLUB_F1A'], u:814.5, v:-124, n:'怪力Ⅳ', e:'💪', d:'物理攻擊 +1%', eff:{ atkP:1 } },
    { id:'SK_CLUB_F1B', g:'club', wp:['club','stoneaxe'], grp:'club_f', n:'趁亂追擊', e:'💫', req:['SK_CLUB_L3B'], u:720, v:124, d:'【分歧・二選一】對暈眩中的目標傷害 +25%,而且每次多疊 1 層破甲', eff:{ vsStunP:25, brkStun:1 } },
    { id:'SK_CLUB_L4B', g:'club', req:['SK_CLUB_F1B'], u:814.5, v:124, n:'怪力Ⅳ', e:'💪', d:'物理攻擊 +1%', eff:{ atkP:1 } },
    { id:'SK_CLUB_F2A', g:'club', wp:['club','stoneaxe'], n:'碎甲', e:'💢', req:['SK_CLUB_L4A'], u:910, v:-124, d:'目標破甲疊滿時,你的傷害 +30%', eff:{ brkFullP:30 } },
    { id:'SK_CLUB_F2B', g:'club', wp:['club','stoneaxe'], n:'反擊', e:'🛡', req:['SK_CLUB_L4B'], u:910, v:124, d:'被魔物打中時 15% 機率立刻反擊(50% 傷害),反擊也會疊破甲', eff:{ counterP:15, brkCounter:1 } },
    { id:'SK_CLUB_KEY', g:'club', wp:['club','stoneaxe'], key:true, act:'club_smash', n:'猛擊', e:'🌟', reqAny:['SK_CLUB_F2A','SK_CLUB_F2B'], u:1100, v:0, d:'★關鍵節點:解鎖絕招「猛擊」;猛擊命中再疊 2 層破甲' },
    { id:'SK_CLUB_L5', g:'club', req:['SK_CLUB_KEY'], u:1194.5, v:0, n:'怪力Ⅴ', e:'💪', d:'物理攻擊 +1%', eff:{ atkP:1 } },
    { id:'SK_CLUB_M', g:'club', wp:['club','stoneaxe'], mst:true, n:'裂岩者', e:'👑', req:['SK_CLUB_L5'], mat:{ boss_magmashell:2 }, u:1290, v:0, d:'【精通】每隻魔物第一次被你打中就直接疊 2 層破甲;傷害 +8%。需要頭目素材 🟥熔甲殼片 ×2(洗點後再點不必重付)', eff:{ brkOpen:2, dmgP:8 }, sci:'岩石遇熱膨脹、遇冷收縮,反覆幾次就會裂開——這叫「熱脹冷縮造成的風化」。' },
    /* ── 🔨 錘星域:🔋 蓄力層 ── */
    { id:'SK_HAMMER_1', g:'hammer', wp:['hammer'], n:'蓄力架勢', e:'🔋', req:['SK_HAMMER_L1'], u:340, v:0, d:'按「🛡 防禦」時蓄 1 層「🔋蓄力」(上限 2):下一次攻擊或絕招每層傷害 +30%、擊暈機率 +8%,打出去就用掉', eff:{ chargeOn:1 }, sci:'把錘子舉高再落下,位能變成動能——舉得越高,打下去越重。' },
    { id:'SK_HAMMER_L2', g:'hammer', req:['SK_HAMMER_1'], u:434.5, v:0, n:'壯健Ⅱ', e:'💗', d:'最大體力 +1%', eff:{ hpMaxP:1 } },
    { id:'SK_HAMMER_2', g:'hammer', wp:['hammer'], n:'基本功', e:'🎯', req:['SK_HAMMER_L2'], u:530, v:0, d:'暴擊率 +5%、傷害 +5%', eff:{ critC:5, dmgP:5 } },
    { id:'SK_HAMMER_L3A', g:'hammer', req:['SK_HAMMER_2'], u:624.5, v:-62, n:'壯健Ⅲ', e:'💗', d:'最大體力 +1%', eff:{ hpMaxP:1 } },
    { id:'SK_HAMMER_L3B', g:'hammer', req:['SK_HAMMER_2'], u:624.5, v:62, n:'壯健Ⅲ', e:'💗', d:'最大體力 +1%', eff:{ hpMaxP:1 } },
    { id:'SK_HAMMER_F1A', g:'hammer', wp:['hammer'], grp:'hammer_f', n:'厚積薄發', e:'🏋', req:['SK_HAMMER_L3A'], u:720, v:-124, d:'【分歧・二選一】蓄力上限 +1(最多 3 層),每層傷害再 +10%', eff:{ chargeMax:1, chargeMul:10 } },
    { id:'SK_HAMMER_L4A', g:'hammer', req:['SK_HAMMER_F1A'], u:814.5, v:-124, n:'壯健Ⅳ', e:'💗', d:'最大體力 +1%', eff:{ hpMaxP:1 } },
    { id:'SK_HAMMER_F1B', g:'hammer', wp:['hammer'], grp:'hammer_f', n:'震盪', e:'😵', req:['SK_HAMMER_L3B'], u:720, v:124, d:'【分歧・二選一】擊暈機率 +12%;蓄力每層擊暈機率再 +6%', eff:{ stunAddP:12, chargeStun:6 }, sci:'重物撞擊會把能量變成震動傳出去。' },
    { id:'SK_HAMMER_L4B', g:'hammer', req:['SK_HAMMER_F1B'], u:814.5, v:124, n:'壯健Ⅳ', e:'💗', d:'最大體力 +1%', eff:{ hpMaxP:1 } },
    { id:'SK_HAMMER_F2A', g:'hammer', wp:['hammer'], n:'地鳴', e:'🌋', req:['SK_HAMMER_L4A'], u:910, v:-124, d:'蓄力滿層出手時,其他魔物也會受到 40% 傷害', eff:{ chargeSplash:40 } },
    { id:'SK_HAMMER_F2B', g:'hammer', wp:['hammer'], n:'硬扛', e:'🧱', req:['SK_HAMMER_L4B'], u:910, v:124, d:'每次受傷固定 −3;身上有蓄力時受傷再 −20%', eff:{ dmgCut:3, chargeGuard:20 } },
    { id:'SK_HAMMER_KEY', g:'hammer', wp:['hammer'], key:true, act:'hammer_quake', n:'地裂重擊', e:'🌟', reqAny:['SK_HAMMER_F2A','SK_HAMMER_F2B'], u:1100, v:0, d:'★關鍵節點:解鎖絕招「地裂重擊」;蓄力也會加在這一擊上' },
    { id:'SK_HAMMER_L5', g:'hammer', req:['SK_HAMMER_KEY'], u:1194.5, v:0, n:'壯健Ⅴ', e:'💗', d:'最大體力 +1%', eff:{ hpMaxP:1 } },
    { id:'SK_HAMMER_M', g:'hammer', wp:['hammer'], mst:true, n:'山崩', e:'👑', req:['SK_HAMMER_L5'], mat:{ boss_lavaheart:1 }, u:1290, v:0, d:'【精通】普通攻擊命中 25% 機率自動蓄 1 層;開戰就有 1 層蓄力。需要頭目素材 ❤️‍🔥巨像熔心 ×1(洗點後再點不必重付)', eff:{ chargeAutoP:25, chargeStart:1 }, sci:'山崩是因為坡上的土石重量大過摩擦力,一點點震動就讓整片滑下來。' },
    /* ── 🔱 長槍星域:🔱 架槍反擊 ── */
    { id:'SK_SPEAR_1', g:'spear', wp:['spear'], n:'架槍', e:'🔱', req:['SK_SPEAR_L1'], u:340, v:0, d:'按「🛡 防禦」時架起長槍:到你下一回合前,魔物普通攻擊打你,你一定反刺一下(50% 傷害)', eff:{ braceOn:1 }, sci:'長槍比對手的手臂長,先把槍尖對準對方,對方衝過來就等於自己撞上來。' },
    { id:'SK_SPEAR_L2', g:'spear', req:['SK_SPEAR_1'], u:434.5, v:0, n:'堅守Ⅱ', e:'🛡', d:'防禦 +1%', eff:{ defP:1 } },
    { id:'SK_SPEAR_2', g:'spear', wp:['spear'], n:'基本功', e:'🎯', req:['SK_SPEAR_L2'], u:530, v:0, d:'暴擊率 +5%、傷害 +5%', eff:{ critC:5, dmgP:5 } },
    { id:'SK_SPEAR_L3A', g:'spear', req:['SK_SPEAR_2'], u:624.5, v:-62, n:'堅守Ⅲ', e:'🛡', d:'防禦 +1%', eff:{ defP:1 } },
    { id:'SK_SPEAR_L3B', g:'spear', req:['SK_SPEAR_2'], u:624.5, v:62, n:'堅守Ⅲ', e:'🛡', d:'防禦 +1%', eff:{ defP:1 } },
    { id:'SK_SPEAR_F1A', g:'spear', wp:['spear'], grp:'spear_f', n:'以守代攻', e:'🛡', req:['SK_SPEAR_L3A'], u:720, v:-124, d:'【分歧・二選一】反刺傷害 +30%(變成 80%),而且反刺可以暴擊', eff:{ braceMul:30, braceCrit:1 } },
    { id:'SK_SPEAR_L4A', g:'spear', req:['SK_SPEAR_F1A'], u:814.5, v:-124, n:'堅守Ⅳ', e:'🛡', d:'防禦 +1%', eff:{ defP:1 } },
    { id:'SK_SPEAR_F1B', g:'spear', wp:['spear'], grp:'spear_f', n:'放血', e:'🩸', req:['SK_SPEAR_L3B'], u:720, v:124, d:'【分歧・二選一】普通攻擊與反刺命中時,讓目標流血 1 層(每回合 −2)', eff:{ bleedOn:1 } },
    { id:'SK_SPEAR_L4B', g:'spear', req:['SK_SPEAR_F1B'], u:814.5, v:124, n:'堅守Ⅳ', e:'🛡', d:'防禦 +1%', eff:{ defP:1 } },
    { id:'SK_SPEAR_F2A', g:'spear', wp:['spear'], n:'見招拆招', e:'👁', req:['SK_SPEAR_L4A'], u:910, v:-124, d:'完美閃避時也會順勢反刺(不必先架槍)', eff:{ braceDodge:1 } },
    { id:'SK_SPEAR_F2B', g:'spear', wp:['spear'], n:'先發制人', e:'🥇', req:['SK_SPEAR_L4B'], u:910, v:124, d:'每場戰鬥第一擊必定命中;對流血中的目標傷害 +15%', eff:{ firstHit:1, vsBleedP:15 } },
    { id:'SK_SPEAR_KEY', g:'spear', wp:['spear'], key:true, act:'spear_combo', n:'突刺連環', e:'🌟', reqAny:['SK_SPEAR_F2A','SK_SPEAR_F2B'], u:1100, v:0, d:'★關鍵節點:解鎖絕招「突刺連環」;放完之後自動架起長槍' },
    { id:'SK_SPEAR_L5', g:'spear', req:['SK_SPEAR_KEY'], u:1194.5, v:0, n:'堅守Ⅴ', e:'🛡', d:'防禦 +1%', eff:{ defP:1 } },
    { id:'SK_SPEAR_M', g:'spear', wp:['spear'], mst:true, n:'不動如山', e:'👑', req:['SK_SPEAR_L5'], mat:{ boss_thunderplume:2 }, u:1290, v:0, d:'【精通】架槍時受到的傷害 −30%;架槍多撐 1 回合。需要頭目素材 ⚡雷鳴羽 ×2(洗點後再點不必重付)', eff:{ braceCut:30, braceKeep:1 }, sci:'重心越低、腳站越開,身體越不容易被推倒——所以架槍要蹲低。' },
    /* ── 🪃 迴力鏢星域:↪ 彈射 ── */
    { id:'SK_BOOMERANG_1', g:'boomerang', wp:['boomerang'], n:'迴旋彈射', e:'↪', req:['SK_BOOMERANG_L1'], u:340, v:0, d:'迴力鏢第二段彈到另一隻魔物的那一下,傷害 +20%', eff:{ bounceMul:20 }, sci:'迴力鏢彎曲的翼形讓它一邊旋轉一邊繞回來。' },
    { id:'SK_BOOMERANG_L2', g:'boomerang', req:['SK_BOOMERANG_1'], u:434.5, v:0, n:'靈動Ⅱ', e:'🌀', d:'行動速度 +1%', eff:{ spdP:1 } },
    { id:'SK_BOOMERANG_2', g:'boomerang', wp:['boomerang'], n:'基本功', e:'🎯', req:['SK_BOOMERANG_L2'], u:530, v:0, d:'暴擊率 +5%、傷害 +5%', eff:{ critC:5, dmgP:5 } },
    { id:'SK_BOOMERANG_L3A', g:'boomerang', req:['SK_BOOMERANG_2'], u:624.5, v:-62, n:'靈動Ⅲ', e:'🌀', d:'行動速度 +1%', eff:{ spdP:1 } },
    { id:'SK_BOOMERANG_L3B', g:'boomerang', req:['SK_BOOMERANG_2'], u:624.5, v:62, n:'靈動Ⅲ', e:'🌀', d:'行動速度 +1%', eff:{ spdP:1 } },
    { id:'SK_BOOMERANG_F1A', g:'boomerang', wp:['boomerang'], grp:'boomerang_f', n:'雙迴旋', e:'🌀', req:['SK_BOOMERANG_L3A'], u:720, v:-124, d:'【分歧・二選一】一回合多丟 1 段', eff:{ hitsAdd:1 } },
    { id:'SK_BOOMERANG_L4A', g:'boomerang', req:['SK_BOOMERANG_F1A'], u:814.5, v:-124, n:'靈動Ⅳ', e:'🌀', d:'行動速度 +1%', eff:{ spdP:1 } },
    { id:'SK_BOOMERANG_F1B', g:'boomerang', wp:['boomerang'], grp:'boomerang_f', n:'精準迴旋', e:'🎯', req:['SK_BOOMERANG_L3B'], u:720, v:124, d:'【分歧・二選一】彈射傷害再 +30%,並且優先彈向血量最少的魔物', eff:{ bounceMul:30, bounceSmart:1 } },
    { id:'SK_BOOMERANG_L4B', g:'boomerang', req:['SK_BOOMERANG_F1B'], u:814.5, v:124, n:'靈動Ⅳ', e:'🌀', d:'行動速度 +1%', eff:{ spdP:1 } },
    { id:'SK_BOOMERANG_F2A', g:'boomerang', wp:['boomerang'], n:'追打', e:'💫', req:['SK_BOOMERANG_L4A'], u:910, v:-124, d:'對暈眩中的目標傷害 +20%;彈射命中 15% 機率把目標打暈', eff:{ vsStunP:20, bounceStunP:15 } },
    { id:'SK_BOOMERANG_F2B', g:'boomerang', wp:['boomerang'], n:'回收', e:'♻', req:['SK_BOOMERANG_L4B'], u:910, v:124, d:'命中後 25% 機率多賺 1 點武器熟練;彈射打倒魔物時回復 15% 體力', eff:{ xpBackP:25, bounceKillHeal:15 } },   /* ★ v1.288.0 老師「迴力鏢的『回收』打倒敵人恢復自己體力改成 15%」— 6→15(原本 6% 在中後期一場打下來幾乎感覺不到,而且這一節點的對照組「追打」是純傷害加成,回復量太低會讓分歧變成沒得選) */
    { id:'SK_BOOMERANG_KEY', g:'boomerang', wp:['boomerang'], key:true, act:'boom_dance', n:'迴旋亂舞', e:'🌟', reqAny:['SK_BOOMERANG_F2A','SK_BOOMERANG_F2B'], u:1100, v:0, d:'★關鍵節點:解鎖絕招「迴旋亂舞」' },
    { id:'SK_BOOMERANG_L5', g:'boomerang', req:['SK_BOOMERANG_KEY'], u:1194.5, v:0, n:'靈動Ⅴ', e:'🌀', d:'行動速度 +1%', eff:{ spdP:1 } },
    { id:'SK_BOOMERANG_M', g:'boomerang', wp:['boomerang'], mst:true, n:'旋風', e:'👑', req:['SK_BOOMERANG_L5'], mat:{ boss_shadowgem:2 }, u:1290, v:0, d:'【精通】第三段也會彈射(打第三隻魔物,沒有就打第二隻)。需要頭目素材 🔮深淵影晶 ×2(洗點後再點不必重付)', eff:{ bounceAdd:1 }, sci:'旋轉的東西會比較穩——陀螺、腳踏車輪子都是靠這個原理不倒。' },
    /* ── 🧺 中央・生活技藝星域(B5:原本散在各武器星域的生活效果全部搬到這裡,不必再為了砍樹去點某把武器) ── */
    { id:'SK_LIFE_1', g:'life', n:'巧手', e:'🖐', req:['SK_LIFE_L1'], u:460, v:0, d:'所有 QTE 甜蜜點 +8%(島上活動與戰鬥攻擊都算)', eff:{ sweetP:8 } },
    { id:'SK_LIFE_L2', g:'life', req:['SK_LIFE_1'], u:550, v:-62, n:'健步Ⅱ', e:'👟', d:'島上走路速度 +1%', eff:{ moveP:1 } },
    { id:'SK_LIFE_L3', g:'life', req:['SK_LIFE_1'], u:550, v:62, n:'健步Ⅱ', e:'👟', d:'島上走路速度 +1%', eff:{ moveP:1 } },
    { id:'SK_LIFE_2', g:'life', n:'慢活節奏', e:'🐢', req:['SK_LIFE_L2'], u:640, v:-124, d:'所有 QTE 指針變慢 12%;夜襲魔物爬行再慢 15%;戰鬥閃避鈕「閃過一半」的判定時間 +0.2 秒', eff:{ qteSlowP:12, defSlowP:15, dodgeGoodMs:200 } },
    { id:'SK_LIFE_L4', g:'life', req:['SK_LIFE_2'], u:730, v:-124, n:'健步Ⅲ', e:'👟', d:'島上走路速度 +1%', eff:{ moveP:1 } },
    { id:'SK_LIFE_3', g:'life', n:'伐木採石', e:'🪓', req:['SK_LIFE_L3'], u:640, v:124, d:'砍樹/採石 產量各 +1;建造速度 +10%;夜襲補血次數上限 +1', eff:{ chopAdd:1, quarryAdd:1, buildFastP:10, defWoodAdd:1 }, sci:'順著木頭纖維的方向劈,比橫著砍省力很多。' },
    { id:'SK_LIFE_L5', g:'life', req:['SK_LIFE_3'], u:730, v:124, n:'健步Ⅲ', e:'👟', d:'島上走路速度 +1%', eff:{ moveP:1 } },
    { id:'SK_LIFE_4', g:'life', n:'小心作業', e:'🧤', req:['SK_LIFE_L4'], u:820, v:-124, d:'島上活動失誤受傷 −30%;夜襲被咬扣血 −30%', eff:{ hurtCutP:30, defBiteCutP:30 } },
    { id:'SK_LIFE_5', g:'life', n:'漁獵好手', e:'🎣', req:['SK_LIFE_L5'], u:820, v:124, d:'捕魚產量 +1;採集作答時間 +8%;探索度增加 +10%', eff:{ fishAdd:1, actSecP:8, exploreP:10 } },
    { id:'SK_LIFE_6', g:'life', key:true, n:'匠心', e:'🌟', req:['SK_LIFE_4','SK_LIFE_5'], u:1000, v:0, d:'★建造/製作品質 ★ +1;QTE 甜蜜點再 +5%、指針再慢 10%;建造速度再 +15%、材料節省 15%', eff:{ craftStar:1, sweetP:5, qteSlowP:10, buildFastP:15, costCutP:15 }, sci:'熟能生巧:重複練習會讓大腦把動作變成「自動化」,不用想也做得準。' },
    { id:'SK_MED_BND_1',   g:'med', sub:'bnd', dep:1, n:'止血',     e:'🩹', req:['SK_MED_BND_L1'],     u:460, v:-180, d:'戰鬥中可止血:去除自己身上的流血/蜂螫；島上活動失誤受傷 −25%;夜襲被咬扣血再 −25%;🛡 按防禦時額外回復 5% 最大體力', eff:{ bleedCure:1, hurtCutP:25, defBiteCutP:25, guardHealP:5 } },
    { id:'SK_MED_BND_L2', g:'med', req:['SK_MED_BND_1'], u:550, v:-180, n:'藥效Ⅱ', e:'💚', d:'治療/解毒效果 +1%', eff:{ healP:1 } },
    { id:'SK_MED_BND_2',   g:'med', sub:'bnd', dep:2, n:'緊急包紮', e:'🧻', req:['SK_MED_BND_L2'],   u:640, v:-180, d:'每場戰鬥 1 次:立刻回復 30% 體力(不用藥草)', eff:{ bandageP:30, bandageN:1 } },
    { id:'SK_MED_BND_L3', g:'med', req:['SK_MED_BND_2'], u:730, v:-180, n:'藥效Ⅲ', e:'💚', d:'治療/解毒效果 +1%', eff:{ healP:1 } },
    { id:'SK_MED_BND_3',   g:'med', sub:'bnd', dep:3, n:'為隊友包紮', e:'🤝', req:['SK_MED_BND_L3'], u:820, v:-180, d:'緊急包紮改成治療「全隊」(主角+所有沒倒下的隊友);可用次數 +1、回復量 +10%', eff:{ bandageN:1, bandageP:10, allyBnd:1 } },   /* ★ v1.288.0 老師「為隊友包紮保留原本效果並將治療效果變為全體」— 次數+1/回復量+10% 兩個原效果一字未改,allyBnd 的意義由「多人連線用(單人只是數字大一點)」升級成真正的全體治療,index 端 islSkBandage 有對應分支;倒下的隊友不算在內(那是 🩹 戰場急救與 🧪 草藥精華的守備範圍) */
    { id:'SK_MED_BND_L4', g:'med', req:['SK_MED_BND_3'], u:910, v:-180, n:'藥效Ⅳ', e:'💚', d:'治療/解毒效果 +1%', eff:{ healP:1 } },
    { id:'SK_MED_BND_KEY', g:'med', sub:'bnd', dep:4, key:true, n:'不倒的意志', e:'🌟', req:['SK_MED_BND_L4'], u:1000, v:-180, d:'★關鍵節點:每場戰鬥 1 次,體力歸零時保留 1 點不算戰敗', eff:{ deathSave:1 } },
    { id:'SK_MED_PHM_1',   g:'med', sub:'phm', dep:1, n:'辨識野生藥草', e:'🍀', req:['SK_MED_PHM_L1'], u:460, v:0, d:'採集時 🍀草藥 掉落機率 +25%；野生動物馴養成功率 +15%、寵物親密度提升效率 +15%', eff:{ herbP:25, tameP:15, bondGainP:15 }, sci:'認得出植物才敢用——不認得的野草絕對不能亂吃。' },   /* ★ v1.196.0 新增 bondGainP,tameP 保留不動(見 SK_CORE_LUCK 註解) */
    { id:'SK_MED_PHM_L2', g:'med', req:['SK_MED_PHM_1'], u:550, v:0, n:'強身Ⅱ', e:'🧿', d:'島上不良狀態發生機率再減免 +1%;坐下休息每秒多回 1 點體力', eff:{ ailResP:1, restHp:1 } },
    { id:'SK_MED_PHM_2',   g:'med', sub:'phm', dep:2, n:'基礎解毒劑', e:'🧪', req:['SK_MED_PHM_L2'],   u:640, v:0, d:'可調配解毒劑,解除蛇咬中毒(需 🍀草藥 1)', eff:{ poisonCure:1 } },
    { id:'SK_MED_PHM_L3', g:'med', req:['SK_MED_PHM_2'], u:730, v:0, n:'強身Ⅲ', e:'🧿', d:'島上不良狀態發生機率再減免 +1%;坐下休息每秒多回 1 點體力', eff:{ ailResP:1, restHp:1 } },
    { id:'SK_MED_PHM_3',   g:'med', sub:'phm', dep:3, n:'毒素抗性',   e:'🛡', req:['SK_MED_PHM_L3'],   u:820, v:0, d:'中毒每回合傷害減半,惡化速度也減半；島上活動失誤受傷 −25%', eff:{ poisonResP:50, hurtCutP:25 } },
    { id:'SK_MED_PHM_L4', g:'med', req:['SK_MED_PHM_3'], u:910, v:0, n:'強身Ⅳ', e:'🧿', d:'島上不良狀態發生機率再減免 +1%;坐下休息每秒多回 1 點體力', eff:{ ailResP:1, restHp:1 } },
    { id:'SK_MED_PHM_KEY', g:'med', sub:'phm', dep:4, key:true, n:'進階解毒劑', e:'🌟', req:['SK_MED_PHM_L4'], u:1000, v:0, d:'★關鍵節點:一次解除身上所有不良狀態(每天 1 次,需 🍀草藥 1)', eff:{ cureAll:1 } },
    { id:'SK_MED_CK_1',   g:'med', sub:'ck', dep:1, n:'恢復料理',   e:'🍲', req:['SK_MED_CK_L1'],    u:460, v:180, d:'吃料理回復量 +20%,熱食可解除失溫；養的動物每日產出 +20%', eff:{ dishP:20, coldCure:1, petYieldP:20 } },
    { id:'SK_MED_CK_L2', g:'med', req:['SK_MED_CK_1'], u:550, v:180, n:'飽足Ⅱ', e:'🍚', d:'最大體力 +1%', eff:{ hpMaxP:1 } },
    { id:'SK_MED_CK_2',   g:'med', sub:'ck', dep:2, n:'保存食物',   e:'🫙', req:['SK_MED_CK_L2'],   u:640, v:180, d:'25% 機率吃了料理卻不消耗那一份；餵動物也有 25% 不消耗飼料;建造/製作材料節省 10%', eff:{ dishSaveP:25, petFeedSaveP:25, costCutP:10 }, sci:'曬乾、煙燻、加鹽都能讓食物不容易壞——因為細菌沒有水就長不起來。' },
    { id:'SK_MED_CK_L3', g:'med', req:['SK_MED_CK_2'], u:730, v:180, n:'飽足Ⅲ', e:'🍚', d:'最大體力 +1%', eff:{ hpMaxP:1 } },
    { id:'SK_MED_CK_3',   g:'med', sub:'ck', dep:3, n:'消除疲勞',   e:'⚡', req:['SK_MED_CK_L3'],   u:820, v:180, d:'每天第一次吃料理額外回復 ⚡AP 1；養的動物每日產出 +25%', eff:{ dishAp:1, petYieldP:25 } },
    { id:'SK_MED_CK_L4', g:'med', req:['SK_MED_CK_3'], u:910, v:180, n:'飽足Ⅳ', e:'🍚', d:'最大體力 +1%', eff:{ hpMaxP:1 } },
    { id:'SK_MED_CK_KEY', g:'med', sub:'ck', dep:4, key:true, n:'營地聚餐', e:'🌟', req:['SK_MED_CK_L4'], u:1000, v:180, d:'★多人連線用;在營地辦聚餐:今天攻擊 +10%(每天 1 次,需任一道料理)；養的動物每日產出 +25%、野生動物馴養成功率 +15%、寵物親密度提升效率 +15%', eff:{ feast:1, petYieldP:25, tameP:15, bondGainP:15 } },   /* ★ v1.196.0 新增 bondGainP,tameP 保留不動(見 SK_CORE_LUCK 註解) */
    /* ★ v1.163.0 ── 🎯 特殊指令星域(每個節點帶一個 cmd 鍵 → 對應 D.SK_CMDS;點亮 = 解鎖該指令,還要到能力頁裝設才會出現按鈕) ── */
    { id:'SK_CMD_1', g:'cmd', cmd:'CMD_SCAN',      n:'環境觀察', e:'🔍', req:['SK_CMD_L1'],           u:520, v:0, d:'解鎖特殊指令「🔍 環境觀察」(野外・⚡1)', eff:{}, sci:'先觀察再行動,是所有野外工作的第一步。' },
    { id:'SK_CMD_L2', g:'cmd', req:['SK_CMD_1'], u:610, v:-90, n:'警覺Ⅱ', e:'🥋', d:'閃避時額外減傷 +1%', eff:{ dodgeCutP:1 } },
    { id:'SK_CMD_L3', g:'cmd', req:['SK_CMD_1'], u:610, v:0, n:'警覺Ⅱ', e:'🥋', d:'閃避時額外減傷 +1%', eff:{ dodgeCutP:1 } },
    { id:'SK_CMD_L4', g:'cmd', req:['SK_CMD_1'], u:610, v:90, n:'警覺Ⅱ', e:'🥋', d:'閃避時額外減傷 +1%', eff:{ dodgeCutP:1 } },
    { id:'SK_CMD_2', g:'cmd', cmd:'CMD_FIRSTAID',  n:'戰場急救', e:'🩹', req:['SK_CMD_L2'],                u:700, v:-180, d:'解鎖特殊指令「🩹 戰場急救」(戰鬥・⚡2)', eff:{}, sci:'急救的順序是先止血、再保暖,最後才送醫。' },
    { id:'SK_CMD_L5', g:'cmd', req:['SK_CMD_2'], u:790, v:-180, n:'警覺Ⅲ', e:'🥋', d:'閃避時額外減傷 +1%', eff:{ dodgeCutP:1 } },
    { id:'SK_CMD_3', g:'cmd', cmd:'CMD_SMOKE',     n:'煙霧彈',   e:'💨', req:['SK_CMD_L3'],                u:700, v:0, d:'解鎖特殊指令「💨 煙霧彈」(戰鬥・⚡1)',   eff:{}, sci:'濃煙會遮住動物的視線與氣味,是很老的脫身方法。' },
    { id:'SK_CMD_L6', g:'cmd', req:['SK_CMD_3'], u:790, v:0, n:'警覺Ⅲ', e:'🥋', d:'閃避時額外減傷 +1%', eff:{ dodgeCutP:1 } },
    { id:'SK_CMD_4', g:'cmd', cmd:'CMD_QUICKPICK', n:'熟練採集', e:'🧺', req:['SK_CMD_L4'],                u:700, v:180, d:'解鎖特殊指令「🧺 熟練採集」(野外・⚡2)', eff:{}, sci:'熟練來自重複練習,動作會慢慢變成身體記得的事。' },
    { id:'SK_CMD_L7', g:'cmd', req:['SK_CMD_4'], u:790, v:180, n:'警覺Ⅲ', e:'🥋', d:'閃避時額外減傷 +1%', eff:{ dodgeCutP:1 } },
    { id:'SK_CMD_5', g:'cmd', cmd:'CMD_TRAP',      n:'佈設陷阱', e:'🪤', req:['SK_CMD_L5'],                u:880, v:-180, d:'解鎖特殊指令「🪤 佈設陷阱」(戰鬥・⚡2)', eff:{}, sci:'陷阱靠的是「位能一次放掉」,所以小小的繩子也能絆倒大東西。' },
    { id:'SK_CMD_6', g:'cmd', cmd:'CMD_CALL',      n:'呼喚夥伴', e:'📣', req:['SK_CMD_L6'],                u:880, v:0, d:'解鎖特殊指令「📣 呼喚夥伴」(戰鬥・⚡1)', eff:{}, sci:'夥伴聽到熟悉的呼喚聲會立刻放下戒心、全力照顧你,安心感能讓身體更快進入修復狀態。' },
    { id:'SK_CMD_7', g:'cmd', cmd:'CMD_RALLY',     n:'鼓舞號令', e:'⚡', req:['SK_CMD_L7'],                u:880, v:180, d:'解鎖特殊指令「⚡ 鼓舞號令」(戰鬥・⚡2)', eff:{}, sci:'一起喊口號會讓人動作更同步,這叫「節律同調」。' },
    { id:'SK_CMD_8', g:'cmd', cmd:'CMD_REST', key:true, n:'野外小憩', e:'🔥', req:['SK_CMD_6','SK_CMD_7'], u:1060, v:90, d:'★解鎖特殊指令「🔥 野外小憩」(野外・⚡3)', eff:{}, sci:'休息時身體會把血糖轉回肌肉裡的肝醣,這就是「恢復」。' },
    /* ★ v1.317.0 ── 🐾 馴獸專精星域(老師:主要提升所有寵物各項能力和技能強化) ──
       效果鍵全部是新鍵、只作用在「寵物」隊友(好友借用/協助角色不吃),index 端消費點:
       petHpP/petAtkP/petDefP/petSpdP → islPetStats(夥伴圖鑑、詳情卡、戰鬥單位同一個出口,顯示=實作);
       petCdCut → islPetStats 的 cdCut(與親密度減冷卻疊加,冷卻最少仍是 1 回合);
       petGaugeP/petGaugeStart → islBtGaugeTick / islBtMakeAllies(技能計量);petCritC → islBtAllyBasic;
       petCutP/petGuts → islBtHurtUnit;petSkDmgP → islBtPetCmd 傷害;petSkSupP → islPetHealMul + islBtShieldAll。
       路線:核心「馴獸之心」(免前置,跟其他四顆中央節點一樣一開始就能點)→ 獸力Ⅰ → 心有靈犀 → 獸體Ⅰ → 馴獸基本功
       → 🔀分歧二選一(猛獸本能/守護本能)→ 分歧延伸 → 🌟羈絆守護(任一條走完)→ 萬獸共鳴 → 👑萬獸之王(精通,🦷鐵牙獠牙 ×2)。
       ⚠ 本區註解同樣嚴禁「星號+斜線」。 */
    { id:'SK_CORE_BEAST', g:'core', n:'馴獸之心', e:'🐾', req:[], pr:300, pa:-90, d:'所有寵物最大體力/攻擊/防禦/速度 +3%;寵物親密度提升效率 +5%(馴獸專精星域從這裡出發)', eff:{ petHpP:3, petAtkP:3, petDefP:3, petSpdP:3, bondGainP:5 } },
    { id:'SK_BEAST_L1', g:'beast', req:['SK_CORE_BEAST'], u:400, v:0, n:'獸力Ⅰ', e:'💪', d:'寵物攻擊 +2%', eff:{ petAtkP:2 } },
    { id:'SK_BEAST_1', g:'beast', n:'心有靈犀', e:'💞', req:['SK_BEAST_L1'], u:495, v:0, d:'寵物技能計量累積速度 +20%(每次行動 +25% 變成 +30%);開戰時計量先有 25%', eff:{ petGaugeP:20, petGaugeStart:25 }, sci:'狗狗會看主人的眼神和手勢行動——長時間相處,動物會學會讀懂你的肢體語言。' },
    { id:'SK_BEAST_L2', g:'beast', req:['SK_BEAST_1'], u:590, v:0, n:'獸體Ⅰ', e:'💗', d:'寵物最大體力 +2%', eff:{ petHpP:2 } },
    { id:'SK_BEAST_2', g:'beast', n:'馴獸基本功', e:'🎯', req:['SK_BEAST_L2'], u:685, v:0, d:'寵物最大體力/攻擊/防禦/速度 各 +4%;寵物普通攻擊暴擊率 +5%', eff:{ petHpP:4, petAtkP:4, petDefP:4, petSpdP:4, petCritC:5 } },
    { id:'SK_BEAST_L3A', g:'beast', req:['SK_BEAST_2'], u:780, v:-60, n:'獸力Ⅱ', e:'💪', d:'寵物攻擊 +2%', eff:{ petAtkP:2 } },
    { id:'SK_BEAST_L3B', g:'beast', req:['SK_BEAST_2'], u:780, v:60, n:'獸甲Ⅰ', e:'🛡', d:'寵物防禦 +2%', eff:{ petDefP:2 } },
    { id:'SK_BEAST_F1A', g:'beast', grp:'beast_f', n:'猛獸本能', e:'🐯', req:['SK_BEAST_L3A'], u:875, v:-70, d:'【分歧・二選一】寵物攻擊 +8%、寵物普通攻擊暴擊率 +10%', eff:{ petAtkP:8, petCritC:10 }, sci:'石虎、大冠鷲這些掠食者靠的是瞬間爆發力,所以狩獵時一出手就要又快又準。' },
    { id:'SK_BEAST_L4A', g:'beast', req:['SK_BEAST_F1A'], u:970, v:-70, n:'獸速Ⅰ', e:'💨', d:'寵物速度 +2%', eff:{ petSpdP:2 } },
    { id:'SK_BEAST_F1B', g:'beast', grp:'beast_f', n:'守護本能', e:'🐢', req:['SK_BEAST_L3B'], u:875, v:70, d:'【分歧・二選一】寵物防禦 +8%、最大體力 +8%;寵物受到的傷害 −8%', eff:{ petDefP:8, petHpP:8, petCutP:8 }, sci:'穿山甲、烏龜遇到危險會把身體捲起來或縮進殼裡,用最硬的部位保護自己。' },
    { id:'SK_BEAST_L4B', g:'beast', req:['SK_BEAST_F1B'], u:970, v:70, n:'獸體Ⅱ', e:'💗', d:'寵物最大體力 +2%', eff:{ petHpP:2 } },
    { id:'SK_BEAST_F2A', g:'beast', n:'狂野連擊', e:'💥', req:['SK_BEAST_L4A'], u:1065, v:-70, d:'寵物專屬技能的傷害 +25%', eff:{ petSkDmgP:25 } },
    { id:'SK_BEAST_F2B', g:'beast', n:'療癒羈絆', e:'💚', req:['SK_BEAST_L4B'], u:1065, v:70, d:'寵物專屬技能的治療/復活/護盾/持續恢復量 +25%', eff:{ petSkSupP:25 } },
    { id:'SK_BEAST_KEY', g:'beast', key:true, n:'羈絆守護', e:'🌟', reqAny:['SK_BEAST_F2A','SK_BEAST_F2B'], u:1160, v:0, d:'★關鍵節點:每隻寵物每場戰鬥第一次被打倒時,會撐住保留 1 點體力;開戰時技能計量再多 25%', eff:{ petGuts:1, petGaugeStart:25 }, sci:'一起經歷過危險的夥伴會建立很深的信任,動物在保護重要的同伴時,常常能撐得比平常更久。' },
    { id:'SK_BEAST_L5', g:'beast', req:['SK_BEAST_KEY'], u:1255, v:0, n:'萬獸共鳴', e:'🎶', d:'寵物最大體力/攻擊/防禦/速度 各 +1%', eff:{ petHpP:1, petAtkP:1, petDefP:1, petSpdP:1 } },
    { id:'SK_BEAST_M', g:'beast', mst:true, n:'萬獸之王', e:'👑', req:['SK_BEAST_L5'], mat:{ boss_tusk:2 }, u:1350, v:0, d:'【精通】寵物專屬技能冷卻 −1 回合(最多縮短一半);所有寵物最大體力/攻擊/防禦/速度再 +5%。需要頭目素材 🦷鐵牙獠牙 ×2(洗點後再點不必重付)', eff:{ petCdCut:1, petHpP:5, petAtkP:5, petDefP:5, petSpdP:5 }, sci:'狼群、象群都有經驗豐富的領頭者,牠帶頭行動時,整群的合作會變得更有效率。' }
  ];
  /* ★ v1.229.0 B5 座標換算(u/v 沿星域角度、pr/pa 極座標)——index 端只讀 x/y,零改動 */
  (function(){ var C = D.SK_CANVAS, G = {}, i, g, n, a, cs, sn;
    for(i = 0; i < D.SK_GALAXY.length; i++) G[D.SK_GALAXY[i].k] = D.SK_GALAXY[i];
    for(i = 0; i < D.SK_NODES.length; i++){ n = D.SK_NODES[i];
      if(typeof n.pr === 'number'){ a = n.pa * Math.PI / 180; n.x = Math.round(C.cx + n.pr * Math.cos(a)); n.y = Math.round(C.cy + n.pr * Math.sin(a)); continue; }
      if(typeof n.u !== 'number') continue;
      g = G[n.g]; a = ((g && g.ang) || 0) * Math.PI / 180; cs = Math.cos(a); sn = Math.sin(a);
      n.x = Math.round(C.cx + n.u * cs - n.v * sn); n.y = Math.round(C.cy + n.u * sn + n.v * cs); }
  })();
  D.SK_MED_LINK = false;   /* ★ v1.323.0 老師看圖「幸運沒有點亮,後面節點不該開放;飽足還沒點,後面不該開放」— 舊設計的醫療星域「互通」(任一條醫療分支有點亮,其他分支同深度 dep 的節點就算前置達成)讓 藥效線一點亮,辨識野生藥草/恢復料理/保存食物…全部跳過前置直接變可點,違反 v1.311.0 老師定的「必須照路線依序走」。關掉互通,一律只看 req;舊存檔跳點的由 index islSkMigrateB7 退點。 */
  /* 關鍵節點頭銜(自動取得,可同時擁有多個,不鎖點法) */
  D.SK_TITLES = [
    { id:'T_GUARD',  n:'拓荒衛士',     e:'🛡', cond:'anyKey:SK_CLUB_KEY,SK_HAMMER_KEY', d:'防禦 +5%',        eff:{ defP:5 } },
    { id:'T_VAN',    n:'破陣前鋒',     e:'🔱', cond:'key:SK_SPEAR_KEY',                 d:'控場命中率 +10%', eff:{ stunAddP:10 } },
    { id:'T_HUNTER', n:'遊林獵人',     e:'🏹', cond:'key:SK_BOW_KEY',                   d:'暴擊傷害 +10%',   eff:{ critMulP:10 } },
    { id:'T_NIMBLE', n:'靈巧行者',     e:'🪃', cond:'key:SK_BOOMERANG_KEY',             d:'採集作答時間 +10%', eff:{ actSecP:10 } },
    { id:'T_MEDIC',  n:'戰場醫官',     e:'⚕', cond:'wpKeyAndMedKey',                   d:'治療/解毒效果 +15%', eff:{ healP:15 } },
    { id:'T_PIONEER',n:'拓荒者(全能)', e:'🌏', cond:'weapon2x3',                        d:'採集額外產出機率 +10%', eff:{ gatherP:10 } },
    { id:'T_BEAST',  n:'馴獸大師',     e:'🐾', cond:'key:SK_BEAST_KEY',                 d:'寵物親密度提升效率 +10%', eff:{ bondGainP:10 } }   /* ★ v1.317.0 馴獸專精星域關鍵節點頭銜 */
  ];
  /* 🧙 拜訪巫醫(重整天賦):阿獺雜貨鋪的服務;第 n 次洗點的貝幣價 = base + step×已洗次數(無次數上限) */
  D.SK_RESPEC = { base:30, step:20 };

  /* ── 🤒 不良狀態(觸發來源掛在既有分區/天氣,不另開觸發邏輯) ──
     days = 沒治療時自然衰退需要的天數(比一般恢復慢);dot = 戰鬥中每回合扣的體力。 */
  D.STATUS = {
    beesting:  { n:'蜂螫',     e:'🐝', days:2, d:'腫脹,瞄不準(甜蜜點縮小 25%)',      from:'森林/山谷採集意外', hitMul:0.75,          cure:['SK_MED_BND_1'], cureN:'止血包紮', sci:'蜂針會留下蟻酸,冰敷可以消腫止痛。' },
    snakebite: { n:'蛇咬中毒', e:'🐍', days:3, d:'每回合 −3 體力,拖越久越嚴重',      from:'森林/懸崖遭遇',     dot:3, worsen:true,   cure:['SK_MED_PHM_2'], cureN:'解毒劑', need:'herb', sci:'被蛇咬要記住牠的樣子、不要跑動,讓毒擴散得慢一點。' },
    burn:      { n:'燒燙傷',   e:'🔥', days:2, d:'每回合 −2 體力,速度 −20%',         from:'火山區',            dot:2, spdMul:0.8,    cure:['SK_MED_BND_2'], cureN:'緊急包紮', sci:'燙傷要「沖脫泡蓋送」,先用冷水沖十五分鐘。' },
    cold:      { n:'失溫',     e:'🥶', days:2, d:'攻擊/防禦/速度全部 −15%',          from:'颱風天沒做好保暖',  allMul:0.85,          cure:['SK_MED_CK_1'], cureN:'熱食', sci:'風會把體溫帶走,淋濕又吹風最容易失溫。' },
    infect:    { n:'感染',     e:'🦠', days:4, d:'每回合 −2 體力,治療效果打對折',    from:'外傷拖太久沒處理',  dot:2, healMul:0.5,   cure:['SK_MED_PHM_KEY'], cureN:'進階解毒劑', sci:'傷口一定要先洗乾淨,細菌繁殖起來比外傷本身更麻煩。' }
  };
  D.STATUS_ORDER = ['beesting', 'snakebite', 'burn', 'cold', 'infect'];
  /* 觸發機率(%);沒點到對應治療節點的玩家仍可靠自然衰退與商店藥品應急,不會被卡死 */
  D.STATUS_ROLL = {
    beesting:  { zones:['forest','valley'], p:15 },
    snakebite: { zones:['forest','cliff'],  p:12 },
    burn:      { zones:['volcano'],         p:20 },
    cold:      { p:30 },
    infect:    { p:35 }
  };
  /* ══════════════════════════════════════════════════════════════════════════
   * ★ v1.163.0 — 🐾 探險編組／夥伴／寵物 資料層(P1)
   *   老師需求(2026-09-15):寵物加入戰鬥,各自有等級/HP/攻/防/速/專屬指令,最高 50 級;
   *   探險編組 = 主角 + 3 位隊友(隊友可以是好友或寵物);初期 NPC 動物完成課題後可邀請入營成為隊友。
   *   ⚠ 本輪只落資料表與存檔欄位,戰鬥引擎(1v1 → 4v4)在 P2 改寫,UI 在 P3,步數遇敵在 P4。
   *   ⚠ 站位規則(老師指定):友軍最右側第一位 = 最前鋒。由前到後 =
   *      坦克型 → 主角 → 攻擊型 → 控場型 → 治療型(D.PARTY.ROW 就是這個順序的索引)。
   * ══════════════════════════════════════════════════════════════════════════ */
  D.PET_TYPES = {
    tank: { n:'坦克型', e:'🛡', row:0, d:'站在主角身前,優先代替隊友承受攻擊' },
    atk:  { n:'攻擊型', e:'⚔',  row:2, d:'站在主角身後、控場型之前' },
    ctrl: { n:'控場型', e:'✨', row:3, d:'站在主角身後' },
    heal: { n:'治療型', e:'💚', row:4, d:'站在隊伍最後面' }
  };
  D.PARTY = {
    MAX_ALLY: 3,                                   /* 主角 + 3 位隊友 */
    ROW: { tank:0, hero:1, atk:2, ctrl:3, heal:4 },/* 由前到後的站位索引(數字小 = 靠前鋒) */
    TANK_COVER_P: 40,                              /* 坦克型代替後排承受攻擊的機率(%);★ v1.223.0 老師「重新計算戰鬥難度,避免坦克補師組隊太沒難度」— 60%→40%,沙盤模擬顯示 60% 的代受率(尤其疊加黑熊天賦 +15%=75%)讓坦克幾乎攔下所有傷害,配合治療型全隊回血,四人滿編組隊近乎不會輸(詳見 MEMORY_HANDOFF 沙盤數據) */
    TANK_CUT_P: 15,                                /* 代受時自身再減傷(%);★ v1.223.0 30%→15%,原本「代受+再減傷 30%」兩層疊加讓坦克型承傷幾近可忽略 */
    FRIEND_READONLY: true                          /* ★ 老師裁定:借用版好友角色不可改屬性/裝備,也不會升級(消費點:islPetsGainAfterWin 的跳過條件) */
  };
  /* 借用版好友:每次開「探險編組」頁選定好友時,才向 minigameIslandPublic 重抓一次快照(老師裁定 2) */
  D.PARTY_FRIEND = { MAX:1 };   /* ★ v1.167.0 稽核:SNAP_ON/FIELDS 是兩個沒有消費點的死鍵(重抓時機寫死在 islPartyOpen、欄位由 islFriendCacheSet 決定),移除避免誤導 */

  /* ── 夥伴專屬指令(戰鬥中該夥伴自己的按鈕;cd = 冷卻回合數,0 = 每回合可用) ──
     ★ v1.164.0 每一招補上 fx 數值物件,index 端 islBtPetCmd 只認 fx 的欄位、不寫死任何一招的數字:
       hits/mul 段數與倍率・sure 必中・all 打全體・critAdd 這一擊暴擊率加成・stunP/stun 暈眩機率與回合・
       heal 單體治療(% 最大體力)・healAll 全隊治療・cure 解除一種不良狀態・shield 全隊護盾(% 最大體力)・
       defUpP/spdUpP 全隊增益・guard/cut 代受與減傷・taunt 強制敵方本回合只打自己・
       hitDownP/spdDownP/seal 敵方減益・first 這回合先手・dur 效果持續回合數。
     ★ v1.213.0 老師「技能清單稽核」新增六個欄位(逐一補進稽核發現真的缺失的機制,見當輪 changelog):
       revive 復活一位倒下的隊友(% 最大體力,吃 healOutP 天賦加成)・cureAll 解除全部不良狀態(cure 的全體版)・
       randHits 配合 hits>1 使用,每一段改成隨機挑一隻還活著的魔物(而不是固定打同一隻鎖定目標)・
       regenAll 全隊持續恢復(% 最大體力,施放當下就依 healOutP 天賦折算好存進 buff,之後每回合開頭自動觸發,
       dur 控制觸發幾回合)・sleepP/sleepDur 睡眠機率與回合數(跟 stunP 的差別是可以撐好幾回合,但只要挨打
       就會立刻醒來,不必等回合數用完)・immuneAll 全隊接下來 dur 回合內免疫敵方施加的不良狀態(麻痺/睡眠等;
       目前唯一會對玩家隊伍施加不利狀態的是雷精 spark 的 stunOnHitP,見 D.MON_BT)。 */
  D.PET_CMDS = {
    /* A 組:四位 NPC 夥伴 */
    guard:      { n:'守護',       e:'🛡', cd:2, fx:{ guard:1, cut:40, dur:1 }, d:'1 回合內代替任一隊友承受攻擊,並把傷害再減 40%' },
    reviveherb: { n:'還魂草藥',   e:'🌿', cd:6, fx:{ healRevive:80 }, d:'用秘藥搶救 1 名隊友,以 80% 最大體力治療(對象已倒下就直接復活)' },   /* ★ v1.321.0 老師「梅花鹿的技能修正:以80%HP治療1名隊友(可以復活)」— revive:35(只能復活)改成 healRevive:80(優先復活倒下的隊友,沒有倒下的人就補血量比例最低的那位,兩種情況共用同一顆技能鍵,見 index 端 islBtPetCmd 新的 f.healRevive 分支) */   /* ★ v1.243.0 cd 5→6,補償梅花鹿天賦改成「每回合自動解一種不良狀態+全隊回8%HP」後的額外每回合價值 */   /* ★ v1.213.0 老師「技能清單稽核:補齊復活」— 原本是 herbheal(單體治療 18%),跟隊上其他三位治療型夥伴(dewheal/glowlight/clearstream)的單體/全體治療重複度最高,改成全隊唯一的復活技能;⚠ 平衡風險:梅花鹿是最早期就能收服的 NPC 夥伴,復活技能偏後期向,换成她可能讓早期缺乏單體治療手段,需要老師實機驗收早期戰鬥難度是否變太高,不行的話可以考慮换成別隻夥伴帶這招。 */
    dive:       { n:'靜音俯衝',   e:'🦉', cd:2, fx:{ mul:1.8, first:1 }, d:'1.8 倍傷害,且這一回合必定先手' },
    sandwind:   { n:'海風祝禱',   e:'🕊', cd:4, fx:{ hitDownP:25, dur:2, healAll:20 }, d:'敵方全體命中率 −25%,持續 2 回合;同時為全隊回復 20% 最大體力' },   /* ★ v1.242.0 老師「小白的天賦已有每回合補最少血的隊友10%HP,技能改成降低敵方全體25%命中,同時恢復友方全體20%HP」— 沿用同一個鍵(sandwind)重新定義,原本疊加的 immuneAll 拿掉;⚠ 副作用:雷精(spark)stunOnHitP 麻痺隊友/主角原本唯一的解法就是這顆 immuneAll,拿掉後目前沒有任何機制能防雷精麻痺(見 D.LOG) */
    /* B 組:攻擊型 */
    doubleclaw: { n:'二段攻擊',   e:'🐾', cd:2, fx:{ hits:2, mul:1 }, d:'連續兩爪,每爪 100% 傷害' },   /* ★ v1.376.0 cd 1→2:冷卻 1 不吃任何縮減,等於每回合 2 倍傷害(每回合產出 2.0,是第二名領角鴞 0.9 的兩倍以上) */   /* ★ v1.327.0 老師「石虎技能二段攻擊修改:每爪100%傷害」— mul 0.75→1 */
    flockrush:  { n:'群飛突擊',   e:'🪶', cd:4, fx:{ hits:4, mul:0.7, sure:1, randHits:1 }, d:'四段掠擊,每段 70% 傷害,必中,且每段隨機攻擊一隻還活著的敵人' },   /* ★ v1.327.0 老師「台灣藍鵲技能四段掠擊修改:隨機攻擊四段,每段70%傷害,冷卻改成4回合」— hits 3→4、mul 0.5→0.7、cd 2→4 */
    talondive:  { n:'蒼鷹撲擊',   e:'🦅', cd:3, fx:{ mul:2.2, critAdd:30 }, d:'2.2 倍傷害,這一擊暴擊率 +30%' },
    /* B 組:坦克型 */
    curlguard:  { n:'鱗甲捲護',   e:'🦔', cd:4, fx:{ defUpP:40, dur:2 }, d:'全隊防禦 +40%,持續 2 回合' },   /* ★ v1.243.0 cd 3→4,補償穿山甲天賦鱗片護體 8%→40% 的大幅增強 */
    shellwall:  { n:'龜甲壁',     e:'🐢', cd:3, fx:{ shield:15 }, d:'給全隊一層護盾,各吸收 15% 最大體力的傷害' },   /* ★ v1.243.0 cd 3→4,補償綠蠵龜天賦改成「減傷60%+每回合自癒15%」後自身極難被打倒 */
    clawtaunt:  { n:'巨螯嘲諷',   e:'🦀', cd:3, fx:{ taunt:1, cut:50, dur:1 }, d:'這一回合敵方全體只能攻擊自己,自身減傷 50%' },   /* ★ v1.243.0 cd 2→3,補償椰子蟹天賦改成「減傷40%+反彈50%」後嘲諷抗性大幅提升 */
    /* B 組:治療型 */
    dewmist:    { n:'露水迷霧',   e:'💧', cd:4, fx:{ regenAll:15, dur:3 }, d:'化作一團水霧,全隊接下來 3 回合每回合恢復 15% 最大體力' },   /* ★ v1.318.0 老師「莫氏樹蛙的技能效果增強:3回合內每回恢復15%HP(冷卻4回合)」— regenAll 6→15、dur 3 與 cd 4 維持(本來就是老師指定值)。與其他治療招同口徑,實際量仍吃 islPetHealMul(施放者等級 ×0.91~1.3、夥伴戰術、雨天天賦 +25%、馴獸專精 petSkSupP)。 */   /* ★ v1.223.0 老師「重新計算戰鬥難度」— 8%/cd3→6%/cd4:沙盤顯示治療型的全隊持續回血量,疊上坦克代受後幾乎能完全抵銷魔物輸出,全隊幾乎不會輸;降低單次回復量並拉長冷卻,削弱但不砍斷這個機制。 */   /* ★ v1.213.0 老師「技能清單稽核:補齊持續恢復HP」— 原本是 dewheal(單體治療15%),跟梅花鹿的單體治療重複度最高,改成持續恢復(HoT),施放當下就把「濕潤皮膚」天賦(雨天/颱風+25%)折算進去存成固定值,之後每回合自動生效,天賦不會變成死鍵 */
    glowlight:  { n:'螢光普照',   e:'🌟', cd:5, fx:{ healAll:30, cureAll:1 }, d:'全隊回復 30% 最大體力,並解除全部不良狀態' },   /* ★ v1.243.0 老師「螢火蟲技能改:全隊恢復30%+解除不良狀態」— 8%→30%(明顯拉開與其他治療招的回復量級距,定位成「大招級單次爆發治療」),cd 4→6 補償倍增的回復量,避免變成每 4 回合就能全隊滿血的無腦解法。 */   /* ★ v1.223.0 老師「重新計算戰鬥難度」— 12%/cd3→8%/cd4,理由同 dewmist,解除異常狀態的附加效果不變。 */   /* ★ v1.213.0 老師「技能清單稽核:補齊解除全體不利狀態」— cure:1(只解一種)升級成 cureAll:1(全部解除),全隊治療的定位本來就該連帶把病都一起治好,不必留著只解一種的舊限制 */
    clearstream:{ n:'清流一躍',   e:'🐟', cd:6, fx:{ healAll:40, regenAll:10, spdUpP:20, dur:3 }, d:'化作一道清流,全隊立即恢復 40% 最大體力,接下來 3 回合每回合再恢復 10%,且速度 +20%' },   /* ★ v1.321.0 老師「櫻花鉤吻鮭技能修正:全隊立即恢復40%HP,接下來3回合內每回合恢復10%HP」— regenAll:15→10 並新增 healAll:40(立即單次全隊治療,與 regenAll 持續恢復同時生效,f.heal/f.healAll 與 f.regenAll 是各自獨立的 if 區塊,本來就能疊加);spdUpP/dur 沿用不動。 */   /* ★ v1.243.0 老師「櫻花鉤吻鮭技能改:全隊每回合回15%+速度+20%,持續3回合」— healAll(單次)改 regenAll(持續回合制,沿用既有 regenAll 引擎,施放當下折算 healOutP 天賦後每回合自動觸發),速度加成持續回合數同步拉到 3;cd 4→6 補償「持續 3 回合、每回合 15%」等於單場最多 45% 的高額總回復量。 */   /* ★ v1.223.0 老師「重新計算戰鬥難度」— 10%/cd3→7%/cd4,理由同上,速度加成不變。 */
    /* B 組:控場型 */
    throwstone: { n:'投石',       e:'🪨', cd:2, fx:{ mul:1.0, stunP:35, stun:1 }, d:'造成傷害,並有 35% 機率讓目標暈眩 1 回合' },   /* ★ v1.243 老師「攻擊型/控場型做平衡」— cd 1→2:疊上台灣獼猴天賦 stunAddP+10%(合計 45% 單體暈眩),cd1 等於每回合都能賭暈眩,拉到 cd2 讓三隻控場型的節奏落在同一個級距(macaque=高頻單體 CC、spoonbill=中頻範圍減速+睡眠、barbet=低頻範圍封招),不再是macaque一隻獨大。 */
    sweepbill:  { n:'橫掃扁嘴',   e:'🥄', cd:3, fx:{ all:1, mul:0.6, spdDownP:25, dur:2, sleepP:50, sleepDur:2 }, d:'敵方全體受到 60% 傷害,速度 −25% 持續 2 回合,且每隻各有 50% 機率陷入睡眠(最多 2 回合,挨打就會醒)' },   /* ★ v1.340.0 老師「黑面琵鷺技能造成的睡眠機率提高至50%」— sleepP 20→50;傷害/減速/睡眠回合不變(戴水晶風鈴 skillPowP 時照舊等比放大,封頂 100%) */   /* ★ v1.213.0 老師「技能清單稽核:補齊睡眠」— 原效果不動,額外疊加對命中目標的入睡機率(不像暈眩只撐 1 回合、也不需要額外挨打就能一路睡好幾輪,但只要受到任何攻擊就會立刻醒來,兩者定位不同) */
    drumecho:   { n:'啄木聲波',   e:'🥁', cd:3, fx:{ all:1, skillSeal:1, dmgDownP:30, dur:1 }, d:'敵方全體 1 回合內無法使用技能(只能普通攻擊),且造成的傷害降低 30%' },   /* ★ v1.321.0 老師「五色鳥的技能修正:敵方全體1回合內無法使用技能(只能普通攻擊)且造成的傷害降低30%」— seal(舊版對魔物只做到「打不出暴擊」的變通)改成真正的 skillSeal(讓 islBtMonSkill 這回合直接跳過,魔物只能普攻)+ dmgDownP:30(魔物這回合的傷害輸出 −30%),兩者都是新的 B.deb 鍵,消費點在 islBtMonSkill/islBtMonAct/islBtMonHitSeq。 */
    /* ★ v1.331.0 🌈 傳說夥伴專屬指令(企畫書《傳說夥伴與寵物裝備》老師定案 2026-09-24)。
       新 fx 鍵:poisonP/poisonDmgP/poisonDur(魔物中毒,每隻魔物自己回合開頭扣血;地圖頭目扣血減半)、
       confuseP/confuseDur(魔物混亂:出手改打自己的同伴,場上只剩自己就打自己;地圖頭目免疫,改成命中 −30%)。
       消費點全在 index 端 islBtPetCmd(施加)/islBtMonAct(結算)。 */
    cloudpounce: { n:'雲影撲擊',   e:'🐾', cd:3, fx:{ all:1, mul:1.1 }, d:'撲向敵方全體,每隻各受 110% 傷害' },   /* ★ v1.376.0 cd 4→3:全體傷害每敵每回合只有 0.28 倍,是攻擊型最低;同輪另有 螢光普照 6→5、龜甲壁 4→3(老師明確要 3)、橫掃扁嘴 2→3(睡眠+緩速近乎常駐) */
    bluebite:    { n:'藍環毒咬',   e:'💙', cd:3, fx:{ mul:1.0, poisonP:100, poisonDmgP:8, poisonDur:3 }, d:'造成 100% 傷害,並讓目標中毒 3 回合(每回合 −8% 最大體力;地圖頭目減半)' },
    scalepowder: { n:'迷幻鱗粉',   e:'✨', cd:4, fx:{ all:1, confuseP:65, confuseDur:2 }, d:'灑出鱗粉,敵方全體各有 65% 機率「混亂」2 回合(混亂的魔物會攻擊自己的同伴);地圖頭目不會混亂,改成命中 −30% 2 回合' }
  };

  /* ── 夥伴名冊(A 組 4 位 NPC + B 組 12 隻台灣寵物;共 16 位) ──
     b = Lv1 基礎值;g = 每升一級的成長值(小數,顯示時取整);cmd = 專屬指令;
     talent = 常駐天賦被動;get = 取得方式(npc=完成課題後邀請入營 / tame=野外馴養 / shop=阿獺雜貨鋪稀有換購);
     sci = 自然知識一句(夥伴圖鑑用,與既有自然圖鑑同一種口吻)。 */
  D.PETS = {
    /* ── A 組:四位 NPC 夥伴(完成各自課題後可邀請到營地居住) ── */
    gull:        { n:'海鷗小白',   e:'🕊', type:'heal', npc:true, sz:72,   /* ★ v1.241.0 老師:「海鷗小白天賦修正:每回合恢復 HP 最少的友方 10% HP。職能改成治療型。」— type 由 ctrl 改 heal(站位改到最後排、卡片配色改綠色、魔物選目標的權重也跟著變低,與其他治療型一致) */
                   b:{ hp:45, atk:6,  def:3, spd:9 }, g:{ hp:4.37, atk:0.6, def:0.39, spd:0.38 },
                   cmd:'sandwind',  talent:'銜草療傷:每回合自動恢復全隊 HP 最少的那一位 10% 體力(野外也還是會多走 5 步才遇敵)', tal:{ encAdd:5, healLowP:10 },   /* ★ v1.241.0 healLowP = 每回合開頭治療全隊血量比例最低的一位(含主角),數值是「那一位的最大 HP」的百分比;既有的 encAdd(領路人)保留,那是野外用的、與戰鬥天賦不衝突 */
                   get:{ how:'npc', quest:'gull_intro' },
                   sci:'黑尾鷗每年冬天從日本、韓國飛到台灣北海岸過冬,翅膀長又窄,能乘海風滑翔很久不用拍翅。' },
    bear:        { n:'台灣黑熊',   e:'🐻', type:'tank', npc:true, sz:192,
                   b:{ hp:90, atk:6,  def:5, spd:3 }, g:{ hp:8.4, atk:0.55, def:1.01, spd:0.14 },
                   cmd:'guard',     talent:'挺身而出:自己血量越滿越會被盯上(滿血 100%、快沒血 20%),而且受到的所有傷害都減少 30%', tal:{ aggroHpP:1, cutP:30 },   /* ★ v1.241.0 老師:「台灣黑熊的天賦修改:自身血量越高,成為攻擊目標的機率越高(100%~20%)。受到所有傷害減少 30%。」— 舊的 coverAddP(代受機率 +8%)整個由 aggroHpP 取代:aggroHpP 的單位不是機率點數,而是「開啟這個機制」的旗標,實際機率由自己目前的血量比例線性換算(100%→20%,見 index 端 islBtMonPickTarget);同時牠不再走 D.PARTY.TANK_COVER_P 那套「事後代受」,避免同一件事被算兩次。cutP 沿用穿山甲既有的減傷鍵(islBtHurtUnit 單一出口),不必新增程式分支 */
                   get:{ how:'npc', quest:'trainer_bear' },
                   sci:'台灣黑熊是台灣唯一的熊,胸前有 V 字白毛;野外只剩幾百隻,是瀕臨絕種的保育類。' },
    deer:        { n:'梅花鹿',     e:'🦌', type:'heal', npc:true, sz:106,
                   b:{ hp:60, atk:4,  def:2, spd:7 }, g:{ hp:5.94, atk:0.4,  def:0.34,  spd:0.3 },
                   cmd:'reviveherb',talent:'百草知識:每回合自動幫隊伍解除 1 個不利狀態,並恢復全隊 8% 最大體力', tal:{ tickCure1:1, tickHealAllP:8 },   /* ★ v1.243.0 老師「梅花鹿天賦改成:每回合自動解除隊友1個不利狀態+恢復全隊8%HP」— 取代原本的 healOutP(治療輸出+15%);解除不利狀態沿用既有 islAilCure 單一出口(跟 D.PET_CMDS 的 cure/cureAll 走同一套),恢復全隊走新的 islBtPartyTalTick(與 tal.selfRegenP 同一輪新增) */
                   get:{ how:'npc', quest:'trainer_deer' },
                   sci:'梅花鹿曾在台灣野外絕跡,靠人工復育才重新回到墾丁的草原上。' },   /* ★ v1.321.0 老師「梅花鹿的技能修正:以80%HP治療1名隊友(可以復活)」— cmd:reviveherb 的 fx 改用新的 healRevive 欄位,見 D.PET_CMDS.reviveherb */
    owl:         { n:'領角鴞',     e:'🦉', type:'atk',  npc:true, sz:72,
                   b:{ hp:55, atk:10, def:2, spd:8 }, g:{ hp:5.49, atk:1.05, def:0.28, spd:0.32 },
                   cmd:'dive',      talent:'夜盲突襲:對敵人造成傷害時,有 40% 機率使目標失明(命中 −50%)1 回合', tal:{ blindOnHitP:40 },   /* ★ v1.321.0 老師「領角鴞的天賦修正:對敵人造成傷害時有40%的機率使目標失明(命中-50%)1回合」— 取代原本的 firstDmgP(第一個出手傷害+12%) */
                   get:{ how:'npc', quest:'trainer_owl' },
                   sci:'領角鴞的飛羽邊緣有細細的鋸齒,能把氣流打散,飛起來幾乎沒有聲音。' },

    /* ── B 組:攻擊型 3 隻 ── */
    leopardcat:  { n:'石虎',       e:'🐆', type:'atk', sz:60,
                   b:{ hp:50, atk:10, def:2, spd:8 }, g:{ hp:4.93, atk:1.10, def:0.27, spd:0.34 },
                   cmd:'doubleclaw', talent:'夜行獵手:目標體力低於50%時,自己造成的傷害 +50%', tal:{ lowHpAtkP:50 },   /* ★ v1.327.0 老師「石虎天賦修正:目標HP低於50%時,自己造成的傷害+50%」— 20→50,且效果口徑從「攻擊力+20%」改成消費點端(islPetDmgMul)真正的「傷害+50%」 */
                   get:{ how:'tame', zone:'forest', p:22 },
                   sci:'石虎是台灣僅存的野生貓科動物,耳朵背面有白斑,住在淺山的草叢與果園附近。' ,
                   food:'fish', quiz:[
        { q:'石虎的耳朵背面有什麼特徵？', o:['白色斑點','黑色條紋','透明的毛','紅色斑點'], a:0, why:'石虎耳朵背面有白斑，是辨認牠的特徵之一。' },
        { q:'石虎主要住在哪種環境？', o:['高山上的寒帶針葉森林','淺山的草叢和果園附近','深海裡的珊瑚礁岩區','乾燥炎熱的沙漠地帶'], a:1, why:'石虎多棲息在淺山的草叢、果園與農地附近。' },
        { q:'石虎是台灣哪一類動物中僅存的野生成員？', o:['貓科','犬科','熊科','鹿科'], a:0, why:'石虎是台灣目前僅存的野生貓科動物。' },
        { q:'石虎最喜歡吃什麼？', o:['各種甜甜的水果','老鼠等小型動物','樹上的綠色葉子','海邊的新鮮海藻'], a:1, why:'石虎主要獵食老鼠等小型動物。' },
        { q:'石虎目前在台灣的族群狀況是？', o:['非常多，到處都是','瀕臨絕種的保育類動物','已經絕種了','是外來入侵種'], a:1, why:'石虎野外數量稀少，是瀕臨絕種的保育類動物。' },
        { q:'石虎最常在什麼時間活動？', o:['大白天','黃昏與夜間','正中午','完全不活動'], a:1, why:'石虎多在黃昏到夜間活動覓食。' },
        { q:'石虎最大的生存威脅是什麼？', o:['天敵太多','棲地破壞與道路車禍','食物太多吃太胖','氣候太冷'], a:1, why:'棲地被開發與道路車禍（路殺）是石虎最大的威脅。' },
        { q:'石虎和家貓最大的不同是什麼？', o:['石虎是野生動物，家貓是馴化的寵物','石虎不會爬樹，家貓才會爬樹','家貓有長長的尾巴，石虎沒有尾巴','只有家貓會吃肉，石虎只吃素食'], a:0, why:'石虎是野生動物，家貓是被人類長期馴化的寵物。' },
        { q:'苗栗、南投一帶保護石虎最重要的行動是什麼？', o:['多蓋幾條寬寬的道路','設置友善通道、減少路殺','多噴灑一些化學農藥','把石虎抓來當成寵物養'], a:1, why:'設置生態友善通道能減少石虎被車撞的機會。' },
        { q:'石虎的英文名字裡有哪個字，形容牠身上的花紋？', o:['Leopard（豹）','Tiger（虎）','Lion（獅）','Panda（熊貓）'], a:0, why:'石虎的英文 Leopard cat，取名自牠身上像豹一樣的斑點花紋。' }
      ] },
    bluemagpie:  { n:'台灣藍鵲',   e:'🐦', type:'atk', sz:55,
                   b:{ hp:45, atk:9,  def:2, spd:10 }, g:{ hp:4.37, atk:0.98, def:0.25, spd:0.40 },
                   cmd:'flockrush',  talent:'銳羽蓄能:每回合開始自己攻擊力 +5%,最多疊加至 +30%', tal:{ atkStackP:5, atkStackCapP:30 },   /* ★ v1.327.0 老師「台灣藍鵲天賦修正:每回合開始時自己攻擊力+5%,最多+30%」— 取代舊版「隊伍中每多一位夥伴+5%」的 perAllyAtkP,改成消費點端 islBtPartyTalTick 每回合開始疊加、islPetAtk 讀 u.atkStack 套用 */
                   get:{ how:'tame', zone:'grass', p:26 },
                   sci:'台灣藍鵲會「家族幫手」育雛,哥哥姊姊會一起幫忙餵弟弟妹妹,是台灣特有種。' ,
                   food:'berry', quiz:[
        { q:'台灣藍鵲最特別的育兒行為是什麼？', o:['父母自己單獨完成育雛的工作','哥哥姊姊會一起幫忙餵弟弟妹妹','把蛋丟給其他種類的鳥來孵','完全不照顧也不理會剛孵的幼鳥'], a:1, why:'台灣藍鵲有「家族幫手」行為，哥哥姊姊會協助餵養弟妹。' },
        { q:'台灣藍鵲是不是台灣特有種？', o:['是，只有台灣才有','不是，世界各地都有','是從國外引進的','是人工培育的品種'], a:0, why:'台灣藍鵲是台灣特有種，只在台灣才看得到。' },
        { q:'台灣藍鵲的尾羽有什麼特色？', o:['很短幾乎看不到','長長的，顏色鮮豔','是透明的','會發光'], a:1, why:'台灣藍鵲擁有長而鮮豔的尾羽，十分醒目。' },
        { q:'台灣藍鵲屬於什麼食性？', o:['只吃肉類，不吃植物','只吃植物，完全不吃肉類','雜食，水果和小動物都吃','完全不進食也不喝水'], a:2, why:'台灣藍鵲是雜食性，果實與小動物都吃。' },
        { q:'台灣藍鵲又被稱作什麼別名？', o:['長尾山娘','國寶魚','森林小飛俠','台灣雲豹'], a:0, why:'台灣藍鵲有「長尾山娘」的別名。' },
        { q:'台灣藍鵲通常以什麼方式群體行動？', o:['單獨行動，不合群','家族群體一起活動','只跟其他鳥種混群','只在夜間出現'], a:1, why:'台灣藍鵲習慣以家族群體方式共同活動。' },
        { q:'台灣藍鵲的羽毛主要是什麼顏色？', o:['全身都是雪白的羽毛','亮麗的藍色配黑色頭','從頭到腳都是黑色','羽毛整身呈現鮮紅色'], a:1, why:'台灣藍鵲羽色以鮮豔的藍色搭配黑色頭部為特徵。' },
        { q:'保護台灣藍鵲棲地最重要的是什麼？', o:['多砍伐森林','保留低海拔的森林環境','把牠們抓去動物園','噴大量農藥'], a:1, why:'保留低海拔森林環境，藍鵲才有地方築巢覓食。' },
        { q:'台灣藍鵲在保護幼鳥時會有什麼行為？', o:['完全不理會靠近的入侵者','會成群鳴叫、俯衝驅趕入侵者','立刻丟下鳥巢逃跑躲起來','把幼鳥藏到很深的地底下'], a:1, why:'台灣藍鵲會群體合作，鳴叫俯衝驅趕靠近巢的入侵者。' },
        { q:'台灣藍鵲主要棲息在台灣的什麼地區？', o:['低、中海拔山區森林','海邊的沙灘地帶','高山上的寒原地帶','都市裡的水泥地面'], a:0, why:'台灣藍鵲主要棲息在低、中海拔的山區森林。' }
      ] },
    eagle:       { n:'大冠鷲',     e:'🦅', type:'atk', sz:65,
                   b:{ hp:60, atk:11, def:3, spd:7 }, g:{ hp:6.05, atk:1.15, def:0.31, spd:0.28 },
                   cmd:'talondive',  talent:'高空視野:自己的普通攻擊有 20% 機率暴擊(1.5 倍)', tal:{ critP:20 },   /* ★ v1.327.0 老師「大冠鷲天賦修正:自己的普通攻擊暴擊率+20%」— 8→20 */
                   get:{ how:'tame', zone:'cliff', p:14 },
                   sci:'大冠鷲盤旋時會發出「呼——悠」的長鳴,靠上升氣流幾乎不用拍翅就能升高。' ,
                   food:'egg', quiz:[
        { q:'大冠鷲盤旋飛行時會發出什麼聲音？', o:['呼嚕呼嚕','呼——悠的長鳴','喵喵叫','完全不出聲'], a:1, why:'大冠鷲盤旋時常發出「呼——悠」的長鳴聲。' },
        { q:'大冠鷲主要靠什麼力量升高飛翔，而不太需要拍翅膀？', o:['噴射引擎','上升氣流','彈跳助跑','同伴推牠'], a:1, why:'大冠鷲善用上升氣流盤旋升高，省力飛行。' },
        { q:'大冠鷲最喜歡的主要食物是什麼？', o:['蛇類','海藻','樹葉','花蜜'], a:0, why:'大冠鷲以蛇類為主食，又稱蛇鵰。' },
        { q:'大冠鷲屬於哪一類鳥？', o:['游禽（常在水面游泳）','猛禽（掠食性鳥類）','鳴禽（擅長婉轉鳴唱）','家禽（人類飼養的鳥）'], a:1, why:'大冠鷲是掠食性的猛禽。' },
        { q:'大冠鷲的視力特色是什麼？', o:['視力很差，靠嗅覺獵食','視力極佳，能從高空發現獵物','完全看不見，只靠摸索飛行','只有在夜間才看得見東西'], a:1, why:'猛禽視力極佳，能在高空發現地面的獵物。' },
        { q:'大冠鷲喜歡棲息在什麼樣的環境？', o:['低海拔到中海拔的森林上空','深海底部很深的海水裡','炎熱乾燥的沙漠地區','都市馬路下的地下道'], a:0, why:'大冠鷲常出沒在低到中海拔的森林上空盤旋。' },
        { q:'大冠鷲的尾羽通常有什麼樣的花紋？', o:['純白色沒有花紋','有明顯的橫紋','全黑無紋','透明看不到'], a:1, why:'大冠鷲尾羽上有明顯的橫紋，是辨識特徵之一。' },
        { q:'大冠鷲屬於保育類動物，牠面臨的主要威脅是什麼？', o:['棲地開發與盜獵','天敵太少太安全','食物太多','氣候太熱'], a:0, why:'棲地開發與盜獵是大冠鷲面臨的主要威脅。' },
        { q:'大冠鷲又被稱作什麼別名？', o:['蛇鵰','國寶魚','長尾山娘','台灣雲豹'], a:0, why:'大冠鷲因主食蛇類，別名「蛇鵰」。' },
        { q:'大冠鷲飛行時常做出什麼特殊動作吸引人注意？', o:['低空快速直線飛行','定點盤旋、繞圈翱翔','倒著飛','貼著水面飛'], a:1, why:'大冠鷲常在空中定點盤旋繞圈，十分醒目。' }
      ] },

    /* ── B 組:坦克型 3 隻 ── */
    pangolin:    { n:'穿山甲',     e:'🦔', type:'tank', sz:55,
                   b:{ hp:90, atk:5,  def:5, spd:3 }, g:{ hp:8.4, atk:0.48, def:1.01, spd:0.15 },
                   cmd:'curlguard',  talent:'鱗片護體:自己受到的傷害固定再減 40%', tal:{ cutP:40 },   /* ★ v1.243.0 老師「穿山甲天賦:受傷固定-40%」— 8%→40% */
                   get:{ how:'tame', zone:'forest', p:16 },
                   sci:'穿山甲的鱗片和我們的指甲一樣是角蛋白,遇到危險會捲成一顆球保護柔軟的肚子。' ,
                   food:'honey', quiz:[
        { q:'穿山甲的鱗片主要成分和我們身上的什麼一樣？', o:['骨頭','指甲（角蛋白）','牙齒','頭髮的顏色'], a:1, why:'穿山甲的鱗片和人類的指甲一樣，都是角蛋白構成的。' },
        { q:'穿山甲遇到危險時會怎麼保護自己？', o:['立刻逃跑','捲成一顆球','噴出毒液','裝死不動'], a:1, why:'穿山甲遇險時會把身體捲成一顆球，用鱗片保護柔軟的腹部。' },
        { q:'穿山甲主要吃什麼食物？', o:['螞蟻和白蟻','大型哺乳動物','水果','魚類'], a:0, why:'穿山甲以螞蟻和白蟻為主食。' },
        { q:'穿山甲挖開蟻窩靠的是什麼？', o:['銳利的爪子','牙齒啃咬','噴水沖開','請其他動物幫忙'], a:0, why:'穿山甲用銳利的前爪挖開蟻窩。' },
        { q:'穿山甲的舌頭有什麼特色？', o:['很短很小，幾乎看不到','又細又長，方便伸進蟻穴','前端分岔，像蛇的舌頭','會隨環境變色的舌頭'], a:1, why:'穿山甲的舌頭又細又長，能伸進蟻穴舔食螞蟻。' },
        { q:'穿山甲是全世界走私最嚴重的哺乳動物之一，主要原因是什麼？', o:['肉和鱗片被非法交易','太可愛被當寵物','牠們主動接近人類','牠們會攻擊農作物'], a:0, why:'穿山甲的肉與鱗片遭到非法交易，是走私最嚴重的哺乳動物之一。' },
        { q:'穿山甲主要在什麼時候活動？', o:['大白天','夜間','正中午最活躍','完全不活動'], a:1, why:'穿山甲主要在夜間出來活動覓食。' },
        { q:'穿山甲沒有牙齒，牠如何磨碎食物？', o:['用胃裡的砂石磨碎','用舌頭嚼碎','直接吞下不用磨','用前爪先咬碎'], a:0, why:'穿山甲沒有牙齒，靠吞下的砂石在胃裡把食物磨碎。' },
        { q:'台灣穿山甲屬於什麼保育等級？', o:['普通動物，數量很多','珍貴稀有的保育類動物','外來入侵種','已經滅絕'], a:1, why:'台灣穿山甲是珍貴稀有的保育類動物。' },
        { q:'穿山甲的英文名字 pangolin 源自馬來語，意思和牠的什麼行為有關？', o:['「會捲起來的東西」','「跑得很快的動物」','「愛吃甜食的動物」','「會飛的動物」'], a:0, why:'pangolin 一詞源自馬來語，意思是「會捲起來的東西」，正好描述牠遇險捲成球的習性。' }
      ] },
    turtle:      { n:'綠蠵龜',     e:'🐢', type:'tank', sz:85,
                   b:{ hp:90, atk:4,  def:6, spd:2 }, g:{ hp:8.4, atk:0.42, def:1.06, spd:0.12 },
                   cmd:'shellwall',  talent:'龜甲護體:自己受到的傷害固定再減 60%,且每回合自動恢復自己 15% 最大體力', tal:{ cutP:60, selfRegenP:15 },   /* ★ v1.243.0 老師「綠蠵龜天賦:受傷固定-60%,每回合恢復自己15%HP」— 取代原本的 shieldP(護盾傳承+20%);selfRegenP 是本輪新增的天賦鍵,吃新的 islBtSelfRegenTick(單位自己每回合開頭回自己 HP,不影響隊友,與治療型的 healOutP/tickHealAllP 分開計算避免混淆) */
                   get:{ how:'tame', zone:'beach', p:12 },
                   sci:'綠蠵龜會回到自己出生的沙灘產卵;小海龜的性別是由沙子的溫度決定的。' ,
                   food:'mushroom', quiz:[
        { q:'母綠蠵龜產卵時有什麼特別的行為？', o:['隨便找個地方就下蛋','回到自己出生的沙灘產卵','留在海水裡直接產卵','把蛋含在嘴裡保護著'], a:1, why:'母綠蠵龜會回到自己出生的沙灘上岸產卵。' },
        { q:'小海龜的性別是由什麼決定的？', o:['媽媽的心情','沙子的溫度','爸爸媽媽的血型','月亮的形狀'], a:1, why:'綠蠵龜的性別由孵化時沙子的溫度決定。' },
        { q:'綠蠵龜主要吃什麼食物？', o:['海藻和海草','大型魚類','陸地上的果實','昆蟲'], a:0, why:'成年綠蠵龜主要以海藻、海草為食。' },
        { q:'為什麼海龜有時候會誤食海洋垃圾？', o:['垃圾很好吃','塑膠袋在水中很像水母','海龜喜歡收集垃圾','垃圾會發出聲音吸引牠'], a:1, why:'漂浮在水中的塑膠袋外觀很像水母，容易讓海龜誤食。' },
        { q:'綠蠵龜的名字「綠蠵」是因為什麼是綠色的？', o:['牠的殼是綠色的','牠體內脂肪偏綠色','牠的眼睛是綠色的','牠生活在綠色的海域'], a:1, why:'綠蠵龜體內脂肪偏綠色，因此得名，殼本身其實是褐色的。' },
        { q:'小海龜孵化後第一件事是做什麼？', o:['立刻潛入深海睡覺','爬向海邊、游向大海','回到蛋殼裡休息','等媽媽來帶路'], a:1, why:'小海龜孵化後會立刻爬向海邊，游向大海。' },
        { q:'綠蠵龜是保育類動物，牠面臨的威脅之一是什麼？', o:['沙灘光害讓小海龜迷失方向','天敵數量太少而沒有威脅','食物太多而長得太肥胖','海水變得太過乾淨清澈'], a:0, why:'沙灘上的人工光害會讓剛孵化的小海龜迷失爬向海洋的方向。' },
        { q:'綠蠵龜屬於什麼動物？', o:['哺乳類','爬蟲類','魚類','兩棲類'], a:1, why:'海龜屬於爬蟲類動物。' },
        { q:'成年綠蠵龜的體型有多大？', o:['比一般人的手掌還要小，只有幾公克重','殼長可達 1 公尺左右，體重上百公斤','和一隻小螞蟻差不多，體重不到一公克','和大象一樣龐大，體重有好幾噸重'], a:1, why:'成年綠蠵龜體型相當大，殼長可達 1 公尺左右。' },
        { q:'台灣哪些地方是知名的海龜產卵地？', o:['澎湖望安、小琉球','合歡山的高山草原','阿里山的檜木森林','日月潭的湖畔步道'], a:0, why:'澎湖望安與小琉球是台灣知名的海龜上岸產卵地點。' }
      ] },
    coconutcrab: { n:'椰子蟹',     e:'🦀', type:'tank', sz:55,
                   b:{ hp:90, atk:7,  def:4, spd:4 }, g:{ hp:8.62, atk:0.60, def:0.9, spd:0.18 },
                   cmd:'clawtaunt',  talent:'硬殼反震:自己受到的傷害固定再減 40%,並反彈 50% 傷害給攻擊者', tal:{ cutP:40, thornP:50 },   /* ★ v1.243.0 老師「椰子蟹天賦:受傷固定-40%,被打反彈50%傷害」— thornP 10%→50%,並新增 cutP:40(與其他兩隻坦克型統一都有固定減傷,椰子蟹的特色改成「減傷幅度三隻裡最低,但反震最兇」,配合牠自身攻擊力(atk 7)全坦克最高,適合逆推打消耗戰) */
                   get:{ how:'tame', zone:'rock', p:15 },
                   sci:'椰子蟹是世界上最大的陸生甲殼類,螯力大到能剝開椰子,但要三十年才長到成年。' ,
                   food:'d_jam', quiz:[
        { q:'椰子蟹是世界上最大的哪一類動物？', o:['陸生甲殼類','海洋哺乳類','昆蟲類','兩棲類'], a:0, why:'椰子蟹是世界上體型最大的陸生甲殼類動物。' },
        { q:'椰子蟹的螯力有多大？', o:['很弱，連紙都夾不破','大到能剝開堅硬的椰子殼','根本沒有螯','只能用來游泳'], a:1, why:'椰子蟹的螯力驚人，能剝開堅硬的椰子外殼。' },
        { q:'椰子蟹要花多久時間才會長成成年個體？', o:['一星期','一個月','大約三十年','一天'], a:2, why:'椰子蟹成長緩慢，要花大約三十年才會長成成年個體。' },
        { q:'椰子蟹的食性是什麼？', o:['只吃肉類，完全不吃植物','雜食性，熟軟的果實也愛吃','只喝水，完全不吃任何東西','只啃咬堅硬的石頭維生'], a:1, why:'椰子蟹是雜食性，熟軟的果實也是牠喜歡的食物。' },
        { q:'椰子蟹雖然住在陸地上，但牠的祖先來自哪裡？', o:['高山（常在雲霧裡的山頂生活）','海洋（牠是寄居蟹的近親）','沙漠（常躲在沙堆裡生活）','河流上游（牠是溪蝦的近親）'], a:1, why:'椰子蟹是寄居蟹的近親，祖先來自海洋。' },
        { q:'椰子蟹平常大多躲在哪裡休息？', o:['完全露天曝曬','躲在洞穴或石縫裡','漂浮在海面上','掛在樹枝上'], a:1, why:'椰子蟹白天多躲在洞穴或石縫裡避免曝曬與天敵。' },
        { q:'為什麼椰子蟹在台灣變得越來越少見？', o:['過度捕捉與棲地破壞','牠們自己搬到國外去了','食物太多長太胖','天敵太少'], a:0, why:'過度捕捉與棲地破壞使椰子蟹在台灣數量大幅減少。' },
        { q:'椰子蟹主要在什麼時候出來活動覓食？', o:['大白天','夜間','正中午','從不活動'], a:1, why:'椰子蟹通常在夜間出來活動覓食。' },
        { q:'椰子蟹身體最外層覆蓋著什麼保護自己？', o:['柔軟的皮膚（摸起來軟軟）','堅硬的外殼（甲殼）','厚厚的羽毛（像鳥類）','透明的黏液（滑滑的）'], a:1, why:'椰子蟹全身覆蓋堅硬的甲殼保護自己。' },
        { q:'台灣哪個離島以椰子蟹聞名，設有保護區？', o:['綠島','澎湖本島','金門','馬祖'], a:0, why:'綠島是台灣知名的椰子蟹棲地，設有保護措施。' }
      ] },

    /* ── B 組:治療型 3 隻 ── */
    treefrog:    { n:'莫氏樹蛙',   e:'🐸', type:'heal', sz:28,
                   b:{ hp:50, atk:4,  def:2, spd:7 }, g:{ hp:5.15, atk:0.38, def:0.31, spd:0.30 },
                   cmd:'dewmist',    talent:'濕潤皮膚:雨天或颱風天,自己的治療效果 +100%,且超過上限的治療量轉換為護盾', tal:{ rainHealP:100 },   /* ★ v1.321.0 老師「莫氏樹蛙的天賦修正:雨天或颱風天,自己的治療效果+100%,並且超過上限的治療量轉換為護盾」— rainHealP 25→100;超額轉護盾是新機制,見 index 端 islBtRegenTick 的 regenOverflowShield */
                   get:{ how:'tame', zone:'river', p:24 },
                   sci:'莫氏樹蛙腳趾末端有吸盤,能牢牢黏在葉片上;牠是台灣特有種,叫聲像「啾啾啾」。' ,
                   food:'herb', quiz:[
        { q:'莫氏樹蛙的腳趾末端有什麼構造，讓牠能黏在葉片上？', o:['小鉤子','吸盤','黏液腺','尖爪'], a:1, why:'莫氏樹蛙腳趾末端有吸盤，能牢牢黏在葉片上。' },
        { q:'莫氏樹蛙是不是台灣特有種？', o:['是，只有台灣才有','不是，全世界都有','是從國外引進的','是人工培育的'], a:0, why:'莫氏樹蛙是台灣特有種青蛙。' },
        { q:'莫氏樹蛙的叫聲聽起來像什麼？', o:['啾啾啾','汪汪汪','喵喵喵','嗡嗡嗡'], a:0, why:'莫氏樹蛙的叫聲聽起來像「啾啾啾」。' },
        { q:'青蛙皮膚有什麼特殊功能？', o:['可以呼吸，需要保持濕潤','完全防水而且完全不透氣','可以向外噴火攻擊敵人','會自動變色而且隱形'], a:0, why:'青蛙的皮膚能輔助呼吸，需要保持濕潤才能發揮作用。' },
        { q:'莫氏樹蛙主要棲息在什麼樣的環境？', o:['乾燥缺水的沙漠地區','潮濕的森林、溪流附近','深不見底的海底世界','高山上終年積雪處'], a:1, why:'莫氏樹蛙喜歡棲息在潮濕的森林與溪流附近。' },
        { q:'兩棲類動物的成長過程通常經歷什麼變化？', o:['蛋直接孵出成體，沒有變態','蝌蚪經過變態變成青蛙','一輩子都是蝌蚪','先變成鳥再變成蛙'], a:1, why:'兩棲類會從蝌蚪經過變態發育成青蛙。' },
        { q:'為什麼青蛙被稱為環境的「指標生物」？', o:['牠們皮膚敏感，環境污染會直接影響牠們','垃圾堆是牠們最喜歡吃的食物來源','牠們最擅長用泥巴和樹枝築出鳥巢','身體天生就能免疫所有的環境污染'], a:0, why:'青蛙皮膚敏感，環境一旦污染會很快反映在牠們的數量上。' },
        { q:'莫氏樹蛙主要在什麼時間活動、鳴叫？', o:['大白天','夜間','正中午','完全不叫'], a:1, why:'莫氏樹蛙主要在夜間活動並鳴叫求偶。' },
        { q:'青蛙主要吃什麼維生？', o:['樹葉','昆蟲等小動物','石頭','塑膠垃圾'], a:1, why:'青蛙主要以昆蟲等小動物為食。' },
        { q:'保護台灣特有種青蛙棲地，最重要的是什麼？', o:['多蓋水泥堤防','維護乾淨的溪流與森林環境','多噴農藥除蟲','把牠們全部抓進實驗室'], a:1, why:'乾淨的溪流與森林環境，是青蛙生存不可或缺的條件。' }
      ] },
    firefly:     { n:'螢火蟲',     e:'✨', type:'heal', sz:18,
                   b:{ hp:45, atk:3,  def:1, spd:9 }, g:{ hp:4.82, atk:0.32, def:0.22, spd:0.38 },
                   cmd:'glowlight',  talent:'冷光:在洞窟、地下層與夜晚這種昏暗的環境,全隊攻擊 +15%、迴避率 +15%', tal:{ darkAtkP:15, darkDodgeP:15 },   /* ★ v1.340.0 老師「在洞窟與夜晚等昏暗環境,全隊攻擊力/迴避率+15%」— 攻擊 8→15、新增迴避 darkDodgeP;昏暗條件改為 洞窟/地下層/夜晚(islIsNight),火山移出 */
                   get:{ how:'tame', zone:'cave', p:20 },
                   sci:'螢火蟲的光幾乎不發熱,叫做「冷光」;牠對光害和農藥很敏感,是環境好不好的指標。' ,
                   food:'water', quiz:[
        { q:'螢火蟲發出的光有什麼特色？', o:['非常燙，摸了會被燙傷','幾乎不發熱，叫做「冷光」','只有白天才會發光閃爍','是靠反射月亮的光芒'], a:1, why:'螢火蟲的光幾乎不發熱，稱為「冷光」。' },
        { q:'螢火蟲對什麼環境變化特別敏感，常被當作指標生物？', o:['光害和農藥','下雨天','颳風','滿月的夜晚'], a:0, why:'螢火蟲對光害與農藥非常敏感，是環境好壞的指標生物。' },
        { q:'螢火蟲幼蟲主要住在哪裡、吃什麼？', o:['生活在海水裡，專門吃小魚和小蝦','住在潮濕地或水邊，吃蝸牛等小動物','棲息在沙漠，以仙人掌的汁液為食','待在高高的樹梢，專門啃食樹葉'], a:1, why:'螢火蟲幼蟲多棲息在潮濕地或水邊，捕食蝸牛等小動物。' },
        { q:'螢火蟲發光主要是為了什麼？', o:['嚇跑天敵','求偶，吸引同伴','照亮前方的路','純粹好玩'], a:1, why:'螢火蟲發光主要用來求偶，吸引異性同伴。' },
        { q:'螢火蟲屬於哪一類昆蟲？', o:['甲蟲類','蝴蝶類','蜻蜓類','蜜蜂類'], a:0, why:'螢火蟲屬於甲蟲類昆蟲。' },
        { q:'螢火蟲最活躍的時間是什麼時候？', o:['大白天','傍晚到夜間','正中午','整天都一樣活躍'], a:1, why:'螢火蟲主要在傍晚到夜間活動發光。' },
        { q:'為什麼都市光害會影響螢火蟲？', o:['路燈太亮讓牠們找不到彼此發出的訊號','路燈散發的熱量太高，讓牠們太熱','光害會讓螢火蟲吃得太多而變得太胖','都市光害對螢火蟲完全沒有任何影響'], a:0, why:'過亮的路燈會干擾螢火蟲的發光訊號，讓牠們難以找到同伴。' },
        { q:'台灣賞螢的知名地點通常選在什麼樣的環境？', o:['水泥叢林的市中心','乾淨無光害的山區溪谷','高速公路旁','大型停車場'], a:1, why:'賞螢地點通常選在乾淨、少光害的山區溪谷。' },
        { q:'螢火蟲的一生要經過哪些階段？', o:['卵→幼蟲→蛹→成蟲','一出生就是成蟲','只有幼蟲和成蟲兩階段','永遠停留在幼蟲階段'], a:0, why:'螢火蟲一生經歷卵、幼蟲、蛹、成蟲四個階段。' },
        { q:'保護螢火蟲棲地最重要的做法是什麼？', o:['減少農藥使用、減少光害','在棲地周圍多裝一些路燈','多噴灑殺蟲劑消滅害蟲','把牠們抓去做成漂亮標本'], a:0, why:'減少農藥與光害，才能保留螢火蟲生存所需的乾淨環境。' }
      ] },
    salmon:      { n:'櫻花鉤吻鮭', e:'🐟', type:'heal', sz:35,
                   b:{ hp:55, atk:5,  def:3, spd:6 }, g:{ hp:5.71, atk:0.44, def:0.36, spd:0.26 },
                   cmd:'clearstream',talent:'力竭迴游:普通攻擊時恢復友方 HP 最低的隊友 15% HP;自己倒下時,使全隊恢復 60% HP(可復活倒下的夥伴)', tal:{ atkHealLowP:15, downHealAllP:60 },   /* ★ v1.321.0 老師「櫻花鉤吻鮭的天賦修正」— 取代原本的 lowHealP(自己半血+30%治療);atkHealLowP 消費點在 islBtAllyBasic(沿用既有 islBtHealOne),downHealAllP 消費點在 islBtHurtUnit(u.down 判定那一刻觸發) */
                   get:{ how:'shop', price:500 },   /* ★ v1.321.0 老師「櫻花鉤吻鮭和五色鳥的解鎖費用提高至500貝」— 180→500 */
                   sci:'櫻花鉤吻鮭是冰河時期留下來的「陸封型」鮭魚,只住在台灣高山的冷水溪流裡。' },

    /* ── B 組:控場型 3 隻 ── */
    macaque:     { n:'台灣獼猴',   e:'🐒', type:'ctrl', sz:70,
                   b:{ hp:50, atk:7,  def:3, spd:8 }, g:{ hp:5.15, atk:0.65, def:0.4, spd:0.34 },
                   cmd:'throwstone', talent:'手巧:自己造成暈眩的機率 +10%', tal:{ stunAddP:10 },
                   get:{ how:'tame', zone:'valley', p:18 },
                   sci:'台灣獼猴是台灣唯一的野生猴類,會用手挑食物、互相理毛,群體裡有清楚的階級。' ,
                   food:'grain', quiz:[
        { q:'台灣獼猴是台灣唯一的哪一類野生動物？', o:['野生猴類','野生熊類','野生鹿類','野生貓科動物'], a:0, why:'台灣獼猴是台灣唯一的野生猴類。' },
        { q:'台灣獼猴群體裡有什麼特別的社會結構？', o:['完全沒有階級，大家平等','有清楚的階級制度','每隻猴子都獨自生活','只有母猴會聚在一起'], a:1, why:'台灣獼猴群體內有清楚的階級制度。' },
        { q:'台灣獼猴之間常做什麼行為來增進感情？', o:['互相理毛','互相打架','各自躲起來','互相搶食物打鬥到底'], a:0, why:'互相理毛是台灣獼猴增進感情、清潔身體的重要行為。' },
        { q:'台灣獼猴的食性是什麼？', o:['只吃肉類，完全不吃植物','雜食性，水果、種子、昆蟲都吃','只啃食石頭，完全不吃別的','完全不進食，也不需要喝水'], a:1, why:'台灣獼猴是雜食性，水果、種子與昆蟲都吃。' },
        { q:'台灣獼猴用什麼方式取食？', o:['直接用嘴巴咬著食物就吃','靈活地用雙手挑選、剝食物','用長長的尾巴捲住食物','完全不會用手去拿東西'], a:1, why:'台灣獼猴擁有靈活的雙手，能挑選與剝除食物外皮。' },
        { q:'為什麼有些地區的台灣獼猴會搶食遊客的食物？', o:['牠們天生性情就特別兇猛凶悍','人類長期餵食讓牠們失去對人的戒心','野外的食物都被吃光了，牠們吃不到','人類身上的味道特別吸引牠們靠近'], a:1, why:'人類長期餵食會讓野生獼猴失去戒心，進而主動搶食。' },
        { q:'台灣獼猴主要棲息在什麼環境？', o:['低、中海拔山區森林','海邊的沙灘地帶','高山上的寒原地帶','都市裡的柏油馬路'], a:0, why:'台灣獼猴主要棲息在低、中海拔的山區森林。' },
        { q:'台灣獼猴的尾巴有什麼功能？', o:['對身體完全沒有任何作用','協助在樹林間爬行時保持平衡','用來向外噴出水柱攻擊','用來在漆黑的夜晚發出亮光'], a:1, why:'尾巴能協助台灣獼猴在樹林間移動時保持身體平衡。' },
        { q:'台灣獼猴目前在保育上被列為什麼等級？', o:['已經從地球上完全滅絕而消失不見','族群穩定，但仍受法律保護的野生動物','外來入侵的物種，必須全面撲殺','世界上數量最多的一種哺乳類動物'], a:1, why:'台灣獼猴族群目前算穩定，但仍是受法律保護的野生動物。' },
        { q:'遇到野生台灣獼猴時，正確的做法是什麼？', o:['主動拿出零食和水果餵食牠們','不要餵食、保持距離、不直視挑釁','一路追著牠們跑並且近距離拍照','直接搶走牠們手上拿著的食物'], a:1, why:'遇到野生獼猴應不餵食、保持距離，避免直視挑釁。' }
      ] },
    spoonbill:   { n:'黑面琵鷺',   e:'🥄', type:'ctrl', sz:80,
                   b:{ hp:55, atk:6,  def:3, spd:9 }, g:{ hp:5.71, atk:0.58, def:0.38, spd:0.36 },
                   cmd:'sweepbill',  talent:'群棲警戒:自己受到傷害時,有 40% 機率讓全隊速度 +50% 持續 1 回合,同時全隊技能冷卻縮短 1 回合(效果還在時不會再次觸發,不可疊加)', tal:{ hitRallyP:40, hitRallySpdP:50, hitRallyCd:1 },   /* ★ v1.340.0 老師改天賦:舊「群棲:隊伍中有其他控場型時全隊速度 +8%」(ctrlSpdP:8)整條換掉;index 端 islBtHurtUnit 觸發,buff 鍵 spdTalP 與技能的 spdUpP 分開計時 */
                   get:{ how:'tame', zone:'lake', p:15 },
                   sci:'黑面琵鷺會把扁扁的嘴伸進水裡左右掃,碰到魚蝦就合起來;全世界大部分都在台南過冬。' ,
                   food:'d_fish', quiz:[
        { q:'黑面琵鷺覓食時有什麼特別的動作？', o:['靜靜站在淺水中等魚游過來','把扁扁的嘴伸進水裡左右掃動','用尖尖的爪子直接去抓魚','整個身體潛到水底去捕魚'], a:1, why:'黑面琵鷺會把扁平的嘴伸進水中，左右來回掃動覓食。' },
        { q:'台灣哪個地區是黑面琵鷺重要的度冬棲地？', o:['台南沿海溼地','合歡山的高山草原','日月潭的湖畔步道','阿里山上的檜木林'], a:0, why:'台南沿海溼地是黑面琵鷺重要的度冬棲息地。' },
        { q:'黑面琵鷺的嘴巴形狀像什麼？', o:['尖尖的細錐子形狀','扁平的湯匙（琵琶）','彎彎的鉤子形狀','圓圓的球體形狀'], a:1, why:'黑面琵鷺的嘴巴扁平像湯匙，形狀近似琵琶，因此得名。' },
        { q:'黑面琵鷺主要吃什麼食物？', o:['魚、蝦等水中生物','樹上掉下來的樹葉','樹上結出的堅果','花朵裡的甜花蜜'], a:0, why:'黑面琵鷺主要以魚、蝦等水中生物為食。' },
        { q:'黑面琵鷺是候鳥還是留鳥？', o:['候鳥，會隨季節遷徙','留鳥，終年不移動','完全不會飛','只在陸地上生活'], a:0, why:'黑面琵鷺是候鳥，會隨季節南北遷徙。' },
        { q:'黑面琵鷺名字裡的「黑面」指的是什麼部位是黑色的？', o:['整個身體','臉部與嘴喙','翅膀尖端','腳掌'], a:1, why:'黑面琵鷺的臉部與嘴喙呈黑色，因此得名。' },
        { q:'保護黑面琵鷺棲地最重要的是什麼？', o:['填平沿海溼地蓋房子','維護沿海溼地的完整與乾淨','多開發魚塭抓光魚蝦','把所有的水鳥全都趕走'], a:1, why:'維護沿海溼地的完整與乾淨，是保護黑面琵鷺最重要的做法。' },
        { q:'黑面琵鷺曾經是瀕臨絕種的鳥類，經過保育後族群狀況如何？', o:['已經完全恢復到安全數量，不需再保育','仍是珍貴稀有的保育類，持續受到監測與保護','已經從地球上徹底滅絕了，再也看不到','數量多到氾濫成災，必須大量撲殺才行'], a:1, why:'黑面琵鷺仍是珍貴稀有的保育類鳥種，持續受到監測與保護。' },
        { q:'黑面琵鷺遷徙時通常會做什麼？', o:['單獨一隻默默飛行','成群結隊一起飛行遷徙','用走的移動，不會飛','躲在地底冬眠'], a:1, why:'黑面琵鷺遷徙時通常成群結隊一起飛行。' },
        { q:'全世界黑面琵鷺的數量曾經瀕危，國際上如何一起合作保護牠？', o:['各國各自為政互不往來','跨國進行同步普查與棲地保護合作','完全不需要國際合作','只靠台灣一個國家保護就夠'], a:1, why:'黑面琵鷺的保育需要跨國同步普查與棲地保護合作。' }
      ] },
    barbet:      { n:'五色鳥',     e:'🎨', type:'ctrl', sz:35,
                   b:{ hp:45, atk:6,  def:4, spd:7 }, g:{ hp:4.7, atk:0.56, def:0.45, spd:0.30 },
                   cmd:'drumecho',   talent:'鑿洞連擊:普通攻擊為 2 次;自己受到傷害時,技能冷卻縮短 1 回合', tal:{ basicHits:2, cdCutOnHit:1 },   /* ★ v1.321.0 老師「五色鳥的天賦修正」— 取代原本的 sealAdd(封招效果延長1回合);basicHits 消費點在 islBtAllyBasic,cdCutOnHit 消費點在 islBtHurtUnit */
                   get:{ how:'shop', price:500 },   /* ★ v1.321.0 老師「櫻花鉤吻鮭和五色鳥的解鎖費用提高至500貝」— 160→500 */
                   sci:'五色鳥會用嘴在枯木上鑿洞當巢,叫聲像敲木魚,所以被叫做「森林裡的花和尚」。' },

    /* ── 🌈 C 組:傳說夥伴 3 位(★ v1.331.0 企畫書《傳說夥伴與寵物裝備》老師定案 2026-09-24)──
       legend:true = 新分級標記(圖鑑/詳情卡顯示 🌈),不進任何野外遇敵池(islPetEncounterRoll 只挑 get.how==='tame')、
       不進阿獺商店;取得方式是各自一條「科學調查任務」(D.LEGEND,index 端 islLegend*)。
       基礎值與成長比同型夥伴高約 10~15%;招募問答改讀 D.PET_RECRUIT_LEGEND(10 題全考、答對 9 題)。
       天賦鍵一律寫在 tal,index 端不寫死(沿用 v1.164.0 慣例):
         splashP/splashMul + soloCritP/soloCritMul(雲豹:場上還有其他魔物才擲波及,只剩 1 隻才擲單體爆發,同一次普攻只會吃其中一種)、
         poisonOnHitP/poisonOnHitDur/poisonOnHitDmgP + blindWithPoison(藍環章魚:同一顆骰同時中毒+失明)、aggroCutP(被魔物點名的權重 −N%)、
         atkHealAllP(寬尾鳳蝶:普攻後全隊回 N%,與櫻花鉤吻鮭 atkHealLowP 同族的全體版)。 */
    cloudleopard:{ n:'台灣雲豹',   e:'🐆', type:'atk', sz:110, legend:true,
                   b:{ hp:58, atk:12, def:3, spd:9 }, g:{ hp:5.6, atk:1.25, def:0.32, spd:0.36 },
                   cmd:'cloudpounce', talent:'樹梢伏擊:自己的普通攻擊有 30% 機率波及其他所有魔物(各受 50% 傷害);場上只剩 1 隻魔物時,改成 50% 機率造成 2 倍傷害', tal:{ splashP:30, splashMul:50, soloCritP:50, soloCritMul:2 },
                   get:{ how:'legend', quest:'camera' },
                   sci:'台灣雲豹是台灣原生的大型貓科動物,身上有像雲朵的大斑塊,很會爬樹。2013 年學者調查多年都沒有找到,宣布在台灣野外滅絕。保護森林,就是保護還活著的動物。',
                   food:'egg', quiz:[
        { q:'台灣雲豹身上的斑紋看起來像什麼？', o:['像雲朵一樣的大斑塊','細細的直條紋','全身純黑沒有花紋','小小的圓點'], a:0, why:'雲豹身上有像雲朵的大塊斑紋，名字就是這樣來的。' },
        { q:'台灣雲豹特別擅長做什麼？', o:['爬樹','潛水','挖地洞','在沙漠奔跑'], a:0, why:'雲豹四肢粗壯、尾巴長，很會在樹上活動。' },
        { q:'2013 年學者宣布台灣雲豹的狀況是？', o:['在台灣野外滅絕','數量太多要控制','變成最常見的動物','搬到外國居住'], a:0, why:'學者用自動相機調查多年都沒有拍到，宣布台灣雲豹在野外滅絕。' },
        { q:'研究人員調查森林裡的野生動物，常用什麼不會打擾動物的工具？', o:['紅外線自動相機','大聲敲鑼','設陷阱抓起來','放鞭炮'], a:0, why:'自動相機架好就能自己拍照，人不用守在森林裡，也不會嚇到動物。' },
        { q:'紅外線自動相機是被什麼觸發拍照的？', o:['動物身體散發的熱','月亮照下來的光線','下雨時的滴答聲','風吹動樹葉的晃動'], a:0, why:'感應器偵測到動物體溫和周圍的溫度差，相機就會自己按快門。' },
        { q:'台灣雲豹屬於哪一科動物？', o:['貓科','犬科','熊科','鹿科'], a:0, why:'雲豹和石虎一樣，都是貓科動物。' },
        { q:'雲豹長長的尾巴主要幫助牠做什麼？', o:['在樹上保持平衡','在水中游泳划水','用力揮動嚇跑敵人','用來儲存許多食物'], a:0, why:'長尾巴像平衡桿，讓雲豹在樹枝上走得穩。' },
        { q:'森林裡的大型肉食動物消失了，代表什麼？', o:['食物鏈頂端出了問題，生態系可能不平衡','森林變得更安全，大家都不用再擔心','草食動物也一定會跟著全部消失不見','對整座森林的生態完全沒有任何影響'], a:0, why:'頂端掠食者會控制其他動物的數量，牠們消失常代表整個生態系出了問題。' },
        { q:'想保護還活著的野生動物，最重要的是？', o:['保護牠們生活的森林棲地','把牠們全部抓進動物園','多開道路方便觀察','在山上放生外來種'], a:0, why:'棲地還在，動物才有地方吃、住、長大。' },
        { q:'在魯凱族的傳說裡，雲豹扮演什麼角色？', o:['帶領祖先找到新家園的聖獸','偷偷吃掉農作物的壞蛋','從來沒有在故事中出現過','被族人當成家裡的寵物養'], a:0, why:'魯凱族傳說雲豹帶領祖先找到居住的地方，是族人非常敬重的動物。' }
      ] },
    bluering:    { n:'藍環章魚',   e:'🐙', type:'atk', sz:40, legend:true,
                   b:{ hp:46, atk:9, def:2, spd:10 }, g:{ hp:4.7, atk:1.00, def:0.26, spd:0.40 },
                   cmd:'bluebite', talent:'警戒藍環:普通攻擊時 35% 機率讓目標中毒 2 回合+失明 2 回合(失明時攻擊有一半會打偏);自己被魔物選為攻擊目標的機率 −75%', tal:{ poisonOnHitP:35, poisonOnHitDur:2, poisonOnHitDmgP:8, blindWithPoison:2, aggroCutP:75 },
                   get:{ how:'legend', quest:'tidepool' },
                   sci:'藍環章魚只有手掌大,生氣時身上的藍色圓環會一閃一閃,那是「警告色」。牠的唾液含有河豚毒素,毒性很強。台灣東北角、墾丁的潮池偶爾看得到——在海邊看到漂亮的小章魚,千萬不要用手碰!',
                   food:'fish', quiz:[
        { q:'藍環章魚生氣或受到驚嚇時，身上的藍色圓環會怎樣？', o:['一閃一閃變得更亮','完全消失不見蹤影','全部變成紅色圓環','整圈從身體上掉下來'], a:0, why:'牠會讓藍環快速閃爍，警告敵人不要靠近。' },
        { q:'藍環章魚身上這種鮮豔的顏色叫做什麼？', o:['警告色','保護色','偽裝色','婚姻色'], a:0, why:'用鮮豔顏色告訴敵人「我有毒，別惹我」，叫做警告色。' },
        { q:'藍環章魚的唾液裡含有哪一種強烈的毒素？', o:['河豚毒素','蜂毒','蛇毒','沒有任何毒'], a:0, why:'藍環章魚的唾液含有河豚毒素，毒性非常強。' },
        { q:'在潮池看到漂亮的小章魚，正確的做法是？', o:['保持距離觀察，不要用手碰','把牠抓起來帶回家去飼養','用手指輕輕戳戳看牠的反應','偷偷放進口袋裡帶著走'], a:0, why:'沒見過的海洋生物可能有毒，不用手碰是海邊最重要的安全規則。' },
        { q:'藍環章魚大約有多大？', o:['跟手掌差不多大','跟人一樣大','跟汽車一樣大','比螞蟻還小'], a:0, why:'藍環章魚體型很小，只有手掌大，所以常被人小看。' },
        { q:'章魚有幾隻腕足？', o:['8 隻','6 隻','10 隻','4 隻'], a:0, why:'章魚有 8 隻腕足，英文 octopus 的 octo 就是「八」。' },
        { q:'章魚屬於哪一類動物？', o:['軟體動物','魚類','甲殼類','哺乳類'], a:0, why:'章魚和貝類、烏賊一樣是軟體動物（頭足類）。' },
        { q:'台灣哪裡的潮池偶爾看得到藍環章魚？', o:['東北角、墾丁','合歡山','日月潭','台北盆地中央'], a:0, why:'藍環章魚住在溫暖的淺海礁岩，台灣東北角和墾丁的潮池偶爾看得到。' },
        { q:'章魚遇到危險時常用什麼方法逃走？', o:['噴出墨汁擋住敵人視線','裝死躺著不動等敵人走','大聲吼叫來嚇跑敵人','長出一對翅膀飛走'], a:0, why:'章魚會噴墨汁形成一團黑霧，趁敵人看不清楚時溜走。' },
        { q:'去潮池觀察生物，下列哪一個是好習慣？', o:['觀察完把翻開的石頭放回原位','把喜歡的生物帶回家去養','離開時把垃圾留在潮池裡','站在珊瑚上面拍紀念照'], a:0, why:'石頭底下是很多生物的家，看完放回原位，牠們才不會被太陽曬乾。' }
      ] },
    swallowtail: { n:'寬尾鳳蝶',   e:'🦋', type:'ctrl', sz:50, legend:true,
                   b:{ hp:44, atk:7, def:2, spd:11 }, g:{ hp:4.6, atk:0.62, def:0.30, spd:0.42 },
                   cmd:'scalepowder', talent:'蜜粉療癒:普通攻擊時恢復我方全體 10% 最大體力', tal:{ atkHealAllP:10 },
                   get:{ how:'legend', quest:'butterfly' },
                   sci:'寬尾鳳蝶是台灣特有的「國寶蝶」,後翅有寬寬的尾突。牠的幼蟲只吃台灣檫樹的葉子,檫樹變少,寬尾鳳蝶也跟著變少。蝴蝶翅膀上是一片片小鱗片,摸了會掉粉,所以看蝴蝶只用眼睛就好。',
                   food:'honey', quiz:[
        { q:'寬尾鳳蝶被大家稱作什麼？', o:['國寶蝶','國寶魚','國鳥','國花'], a:0, why:'寬尾鳳蝶是台灣特有又稀有的蝴蝶，被稱為「國寶蝶」。' },
        { q:'寬尾鳳蝶的幼蟲只吃哪一種植物的葉子？', o:['台灣檫樹','稻子','高麗菜','榕樹'], a:0, why:'寬尾鳳蝶幼蟲只吃台灣檫樹的葉子，沒有檫樹就長不大。' },
        { q:'寬尾鳳蝶的名字是怎麼來的？', o:['後翅有寬寬的尾突','身體特別寬','翅膀是方形的','尾巴會發光'], a:0, why:'牠的後翅有一段寬寬的尾突，所以叫「寬尾」鳳蝶。' },
        { q:'蝴蝶的一生要經過哪四個階段？', o:['卵→幼蟲→蛹→成蟲','卵→成蟲','幼蟲→成蟲→蛹→卵','蛹→卵→成蟲→幼蟲'], a:0, why:'蝴蝶從卵孵出幼蟲，幼蟲化蛹，最後羽化成蝴蝶。' },
        { q:'要經過卵、幼蟲、蛹、成蟲四個階段的昆蟲，叫做什麼？', o:['完全變態','不完全變態','沒有變態','冬眠'], a:0, why:'多了「蛹」這個階段，叫做完全變態；蝗蟲、蟬沒有蛹，是不完全變態。' },
        { q:'摸了蝴蝶翅膀，手上會沾到粉，那些粉其實是？', o:['翅膀上的小鱗片','花朵掉下來的花粉','空氣中飄來的灰塵','蝴蝶流出來的汗水'], a:0, why:'蝴蝶翅膀上覆蓋著一片片細小的鱗片，一摸就會掉。' },
        { q:'成蝶主要怎麼進食？', o:['用捲起來的口器吸花蜜','用牙齒啃咬樹皮吃','抓小蟲咬碎之後吃','把頭伸進海水來喝'], a:0, why:'蝴蝶的口器像一根捲起來的吸管，要吃時才伸直吸花蜜。' },
        { q:'為什麼寬尾鳳蝶變得越來越少？', o:['幼蟲的食草台灣檫樹變少了','牠們的天敵數量實在太少','氣候變得太冷不適合生活','牠們全部搬去國外居住'], a:0, why:'台灣檫樹被砍伐、棲地變少，寬尾鳳蝶的幼蟲就沒有東西吃。' },
        { q:'看到野外的蝴蝶，最好的欣賞方式是？', o:['只用眼睛看，不要抓或摸','抓起來做成漂亮的標本','用網子捕起來帶回家','拔掉翅膀來仔細觀察'], a:0, why:'翅膀鱗片掉了會影響飛行，只用眼睛欣賞對蝴蝶最友善。' },
        { q:'蝴蝶在花叢間飛來飛去，幫花朵做了什麼重要的事？', o:['幫忙傳播花粉','吃掉花瓣','把花弄枯','幫花澆水'], a:0, why:'蝴蝶吸花蜜時身上沾到花粉，帶到下一朵花，幫植物傳粉結果。' }
      ] }
  };
  D.PET_ORDER = ['bear','owl','gull','deer','leopardcat','bluemagpie','eagle','pangolin','turtle','coconutcrab','treefrog','firefly','salmon','macaque','spoonbill','barbet','cloudleopard','bluering','swallowtail'];   /* ★ v1.331.0 +3 位 🌈 傳說夥伴(放最後;下方 bt_pet_/walk/sleep 圖鍵迴圈會自動登記,圖片全部選配,缺圖退 emoji) */
  /* ★ v1.318.0 老師「梅花鹿圖片尺寸放大20%;石虎、海鷗小白縮小10%;莫氏樹蛙、螢火蟲縮小20%」— 寵物圖片顯示倍率(沒列的 = 1)。
     index 端只有兩個消費點:營地寵物容器邊長(islCampPetsPaint 的 _psz)與戰鬥隊友立繪框(islBtFigPos 的 sz),
     兩處都是改「框的寬高」不是疊 transform,腳底定位不動、影子(% 定位)自動跟著等比。
     夥伴圖鑑卡片/編組格這種「塞滿固定框」的小圖示刻意不吃,避免放大的梅花鹿被框裁掉。 */
  D.PET_PIC_MUL = { deer:1.2, leopardcat:0.9, gull:0.9, treefrog:0.8, firefly:0.4 };   /* ★ v1.348.0 老師「螢火蟲整體圖片縮小 50%」:0.8→0.4(index islPetPicMul 下限同步放寬到 0.3) */

  /* 夥伴等級:與主角同樣最高 50 級;升到 Lv n 所需經驗 = XP_BASE + XP_STEP×(n−1)。
     經驗只給「有上場」的夥伴(借用版好友角色永遠不給,見 D.PARTY.FRIEND_READONLY)。 */
  D.PET_LV = { MAX:50, XP_BASE:12, XP_STEP:8 };
  D.PET_XP = { win:6, lose:2, boss:20, bossPerLv:4 };   /* ★ v1.375.0 老師「荒島 boss 戰給寵物的經驗值太少」— 頭目戰寵物經驗 = boss + bossPerLv × 頭目等級(只算一份):山豬王 Lv10=60、泥王 Lv17=88、蟹王 Lv20=100、★3 再加 16 級 ≈ +64;對照寵物升級所需 12+8×(Lv-1)(Lv20=164)。 */   /* ★ v1.167.0 稽核:raid(夜襲)是死鍵——夜襲防衛戰沒有隊友單位,移除;lose 本輪補上消費點(打輸也給一點經驗,不讓學生白忙) */
  /* 親密度 5 階:靠餵食與同行累積,純加成不擋玩法 */
  D.PET_BOND = [
    { n:'陌生',   e:'🤍', need:0,   d:'剛加入,還在觀察你' },
    { n:'熟悉',   e:'💛', need:20,  d:'全能力 +3%' ,  mul:1.03 },
    { n:'信任',   e:'🧡', need:60,  d:'全能力 +6%' ,  mul:1.06 },
    { n:'親密',   e:'❤️', need:120, d:'全能力 +10%',  mul:1.10 },
    { n:'生死之交',e:'💖', need:220, d:'全能力 +15%,專屬指令冷卻 −1 回合(最多縮短一半)', mul:1.15, cdCut:1 }
  ];
  D.PET_BOND_GAIN = { feed:4, battle:2, levelUp:8, dayTogether:1, cap:999 };   /* ★ v1.167.0 稽核:feed 與 dayTogether 原本是死鍵,本輪補上消費點(圖鑑的「🍖 餵食」與每天同行 +1);★ v1.181.0 老師需求「寵物升級要加更多親密度」新增 levelUp(每升 1 級額外 +8,比單純打贏一場的 +2 多很多,鼓勵練等) */
  /* ★ v1.181.0(老師需求「寵物加入條件改為送禮＋答題」)— 野外招募新規則參數:
     每次遇到只抽 quizPick 題(10 題題庫隨機抽 5)、至少答對 quizPass 題才合格。
     ⚠ 單一調整點:老師日後想改難度(例如全問或門檻),只改這裡兩個數字,index 端零改動。 */
  D.PET_RECRUIT = { quizPick:5, quizPass:4 };
  D.PET_RECRUIT_LEGEND = { quizPick:10, quizPass:9, retryNextDay:1 };   /* ★ v1.331.0 🌈 傳說夥伴:10 題全考、答對 9 題;沒過不扣東西,當天不能再考(ISL.legend.quizDay) */

  /* ── 🎯 特殊指令(老師 2026-09-15 需求 5)──
     從天賦星域的「特殊指令星域」點亮後,到 👤 能力頁「裝設」;裝好的指令會在
     野外探索畫面 / 戰鬥畫面多出一顆按鈕。使用一律消耗 ⚡AP。
     where:'battle'=只在戰鬥中 / 'field'=只在野外探索 / 'both'=兩邊都有。
     ⚠ 這裡只有資料;index 端按鈕與效果在 P3 接上(與 islSkEff 同一套「效果鍵」思路)。 */
  D.SK_CMD_SLOTS = 3;
  D.SK_CMDS = {
    CMD_SCAN:      { n:'環境觀察', e:'🔍', ap:1, where:'field',  d:'當天一整天野外都不會遇到魔物;採集時 50% 機率不消耗採集點',   sci:'先觀察再行動,是所有野外工作的第一步。' },
    CMD_FIRSTAID:  { n:'戰場急救', e:'🩹', ap:2, where:'battle', d:'治療 1 名隊友 50% 最大體力;倒下的隊友也能直接救回來',                         sci:'急救的順序是先止血、再保暖,最後才送醫。' },
    CMD_SMOKE:     { n:'煙霧彈',   e:'💨', ap:1, where:'battle', d:'這一回合逃跑必定成功',                               sci:'濃煙會遮住動物的視線與氣味,是很老的脫身方法。' },
    CMD_QUICKPICK: { n:'熟練採集', e:'🧺', ap:2, where:'field',  d:'下一次採集免 QTE,直接判定 ★★★',                    sci:'熟練來自重複練習,動作會慢慢變成身體記得的事。' },
    CMD_TRAP:      { n:'佈設陷阱', e:'🪤', ap:2, where:'battle', d:'敵方全體暈眩 1 回合',                                sci:'陷阱靠的是「位能一次放掉」,所以小小的繩子也能絆倒大東西。' },
    CMD_CALL:      { n:'呼喚夥伴', e:'📣', ap:1, where:'battle', d:'讓體力最低的一位隊友立刻完全恢復體力',           sci:'夥伴聽到熟悉的呼喚聲會立刻放下戒心、全力照顧你,安心感能讓身體更快進入修復狀態。' },   /* ★ v1.297.0 老師「呼喚夥伴效果改成完全恢復1名隊友的HP」— 20% → 100%,d/sci 同步修正(sci 原本講「動物能分辨熟悉的聲音」跟治療效果搭不起來,改寫成能呼應「呼喚→全力照顧→加速恢復」這個因果的說法);★ v1.165.0 由 both 改 battle:野外沒有隊友單位可以治療(隊友每場戰鬥才建立),掛在野外會變成按了沒反應的死按鈕 */
    CMD_RALLY:     { n:'鼓舞號令', e:'⚡', ap:2, where:'battle', d:'全隊攻擊 +25%,持續 3 回合',                          sci:'一起喊口號會讓人動作更同步,這叫「節律同調」。' },
    CMD_REST:      { n:'野外小憩', e:'🔥', ap:3, where:'field', once:'day', d:'在野外原地生火休息,全隊(自己+隊友)體力全滿、解除所有不利狀態(每天限用 1 次)', sci:'休息時身體會把血糖轉回肌肉裡的肝醣,這就是「恢復」;充足的休息也是免疫系統對抗發炎、加速痊癒最重要的一步。' }   /* ★ v1.324.0 老師「天賦節點－野外小憩 效果改成 恢復全隊100%的HP並解除所有不利狀態(每天限用一次)」— 30%小補改成滿血+全解不良狀態的關鍵恢復手段,代價是每天只能用一次(ap 照舊 3);新增 once:'day' 通用旗標,index islCmdUse/islCmdField 讀這個旗標決定要不要擋用過的按鈕,以後其他指令要做「每天一次」直接比照掛這個欄位即可,不必再各自寫一顆專用旗標 */
  };

  /* ── 🐾 夥伴戰鬥立繪(16 位 × 6 態 = 96 張,全部選配;缺圖自動退回 idle,idle 也缺退 emoji) ──
     island_bt_pet_<key>_<態>.png,512×512 透明底、側面朝右(與主角同向,魔物才是朝左)、腳底貼底。
     ⚠ 圖片上傳後必須 bump MG_IMG_VER,否則 SW 的 cache-first 會讓裝置繼續吃舊快取。 */
  (function(){ var st = ['idle','atk','hit','stun','down','skill'], i, j, k;
    for(i = 0; i < D.PET_ORDER.length; i++){ k = D.PET_ORDER[i];
      for(j = 0; j < st.length; j++){ D.IMG['bt_pet_' + k + '_' + st[j]] = 'island_bt_pet_' + k + '_' + st[j] + '.png'; } } })();
  /* ★ v1.230.0 營地走路/睡覺姿態圖(32 張選配):island_bt_pet_<key>_walk.png / _sleep.png,規格同戰鬥立繪(512×512 透明底、側面朝右、腳底貼底)。
     index 端先探測檔案存不存在,有才用;沒有就沿用 idle 圖加程式動畫(走路上下晃、睡覺趴低呼吸),所以沒上傳也不會破圖。 */
  /* ★ v1.231.0 主角跑步/跳躍下半身 sheet(頭與上半身由 index 端疊回玩家自己的分層造型) */
  (function(){ var bs = ['boy','girl'], i, h, b; for(i = 0; i < 2; i++){ b = bs[i]; for(h = 0; h < 6; h++){ D.IMG['walk_' + b + '_h' + h] = 'island_walk_' + b + '_h' + h + '.png'; D.IMG['run_' + b + '_h' + h] = 'island_run_' + b + '_h' + h + '.png'; D.IMG['jump_' + b + '_h' + h] = 'island_jump_' + b + '_h' + h + '.png'; D.IMG['bt_' + b + '_h' + h] = 'island_battle_' + b + '_h' + h + '.png';   /* ★ v1.362.0 老師 2026-09-30 重生成 sprites.rar:髮型 4→6 種(h4/h5 新增)、新增走路整張圖 island_walk_*(512×384 4 欄);走/跑/跳全部 4 欄 3 列同基準 */   /* ★ v1.240.0 老師實際上傳的檔名是 island_battle_*(原本寫 island_bt_* 對不上,整張戰鬥圖一直沒套用) */ } } })();   /* ★ v1.233.0 全髮型整張動作圖(選配,沒上傳自動退回舊做法) */
  D.IMG.run_sheet_boy = 'island_run_sheet_boy.png'; D.IMG.run_sheet_girl = 'island_run_sheet_girl.png'; D.IMG.jump_sheet_boy = 'island_jump_sheet_boy.png'; D.IMG.jump_sheet_girl = 'island_jump_sheet_girl.png';
  (function(){ var i, k; for(i = 0; i < D.PET_ORDER.length; i++){ k = D.PET_ORDER[i]; D.IMG['bt_pet_' + k + '_walk'] = 'island_pet_' + k + '_walk.png'; D.IMG['bt_pet_' + k + '_sleep'] = 'island_pet_' + k + '_sleep.png'; } })();   /* ★ v1.257.0 老師回報「圖片連結有誤」實查:老師上傳的 32 張實際檔名是 island_pet_<key>_walk/sleep.png(少了 bt_ 這一段),跟原本資料表登記的 island_bt_pet_<key>_walk/sleep.png 對不上,逐一 HTTP 查證 32 張全部 404;改成登記真正上傳的檔名,實測 32 張全部 200。⚠ 只改檔名字串,D.IMG 的鍵名(bt_pet_<key>_walk/_sleep)完全不動,index 端 islCampPetRender/islPetPicHtml 等消費點不必跟著改,一行修好全部 16 隻。與 v1.240.0 主角戰鬥圖同一種坑(當時上傳檔名是 island_battle_* 不是資料表原寫的 island_bt_*),都是「登記檔名跟著老師實際上傳的來,不要反過來要老師改檔名配合資料表」。 */

  D.QUIZ = D.QUIZ || {};
  D.QUIZ.weapon = [
    { q:'拉開的弓把箭射出去,弓身裡存的是哪一種能量?', o:['彈性位能','存的其實是滾燙的熱能','存的其實是一閃一閃的光能','存的其實是嗡嗡作響的聲能'], a:0, why:'彎曲的弓身像壓縮的彈簧,存的是彈性位能,放手變成箭的動能。' },
    { q:'錘柄做得長一點,敲下去比較省力,是因為?', o:['施力臂變長(槓桿)','柄做長之後,整支錘子反而變輕了','柄做長之後,底下的石頭會變軟','柄做長之後,揮動的手臂突然變大'], a:0, why:'柄越長施力臂越長,同樣的力產生更大的力矩。' },
    { q:'石斧的刃要磨得薄,是為了?', o:['受力面積小,壓力大','刃磨薄之後,整把石斧會變得比較輕','刃磨得薄薄的,看起來比較好看','刃磨薄之後,石頭就不容易生鏽了'], a:0, why:'同樣的力,面積越小壓力越大,越容易砍進去。' },
    { q:'迴力鏢能飛回來,和飛機翅膀一樣靠?', o:['翼面產生升力','迴力鏢本身帶有天然的磁力','是靠地球引力把它拉轉回來','是靠丟出去時發出的聲音導引'], a:0, why:'彎翼旋轉時空氣流過產生升力,讓它轉彎飛回來。' },
    { q:'長槍比棍棒安全,主要因為?', o:['離魔物比較遠','是因為長槍拿起來比較輕','是因為長槍看起來比較亮眼','是因為長槍做得比棍棒還要短'], a:0, why:'武器越長,攻擊距離越遠,魔物碰不到你。' },
    { q:'箭尾要黏羽毛,是為了?', o:['讓箭飛得直','黏上羽毛是為了讓箭變得更重','黏上羽毛只是單純用來裝飾','黏上羽毛是為了讓箭發出亮光'], a:0, why:'羽毛像尾翼,穩定箭的方向不翻滾。' },
    { q:'錘子敲東西「動量」大,是因為?', o:['質量大又揮得快','錘頭本身的顏色比較深、比較暗','錘柄做得特別長,拿起來很長','錘子用久了之後,摸起來會發熱'], a:0, why:'動量=質量×速度,又重又快的錘頭衝擊力最大。' },
    { q:'木棒握把要纏一圈纖維,是為了?', o:['增加摩擦力不滑手','纏上去之後,整根木棒會變得比較重','纏上纖維,主要是讓木棒看起來漂亮','纏上纖維,可以順便防止蟲蛀木棒'], a:0, why:'粗糙的表面摩擦力大,握得住才揮得穩。' }
  ];
  D.STORY.firstBattle = ['什麼東西從草叢裡跳出來了!', '(遇到魔物時:⚔ 攻擊要在指針經過綠色甜蜜點時按下;🧠 智取是選出「牠怕什麼」;打不過就 🛡 防禦或 🏃 逃跑。)', '(受傷要回營地治療;體力歸零會倒下,魔物就在原地,明天再來報仇。)'];

  /* ── 結算文案 ── */
  D.STAR_TEXT = { 1:'還可以', 2:'不錯喔', 3:'完美!' };

  /* ══════════════════════════════════════════════════════════════════════════
   * ★ v1.234.0(2026-09-17・老師「重新安排荒島主線劇情、教學引導、NPC 對白和劇情分支(影響島嶼發展和變化);
   *   產生更豐富的各種族和特性的小怪 20 種(平均分布在各區域);重新規劃生產製造的材料和數量」)
   * 本段一律放在檔尾「覆寫」前面各表的欄位(後寫的蓋前寫的),前面的舊表內容保留當歷史參考。
   * ⚠ 本段註解同樣嚴禁出現「星號接斜線」字樣。
   * ══════════════════════════════════════════════════════════════════════════ */

  /* ── 一、主線世界觀(劇情聖經)──
     主角:力行國小學生,暑假參加「海洋小學堂」,搭研究船「小藍號」出海看鯨豚,遇上颱風外圍環流落海,漂到一座地圖上沒有的火山島。
     島上的秘密:很久以前住在島上的古人用「電之心」(遺跡深處的雷晶)點亮家園,後來電之心失控,古人坐船離開。
       三十年前,海洋研究員「阿川」也漂流到這裡,留下一張張紙條,最後造船回家。
     魔物:不是天生的壞東西,是島上的生物被「失衡之氣」影響而變樣——海廢、盜伐、地熱讓電之心越來越躁動,失衡之氣就越濃。
     主角的每個選擇(面海或背山、保育或開發、共存或守護、讓電之心沉睡或點亮營地)都會改變島嶼的樣子與之後的日子。 */
  D.STORY.prologue = [
    '……咳、咳。嘴巴裡都是海水的鹹味。',
    '昨天我們搭「小藍號」出海看鯨豚,天空突然變黑,浪一下子打上甲板——然後我就什麼都不記得了。',
    '眼前是一片沙灘、一排林投樹,還有好遠好遠的海平線。船不見了,老師和同學也不見了。',
    '不能慌。自然課老師說過:「先觀察,再想辦法。」',
    '好,第一步——看看這座島上有什麼。'
  ];
  D.STORY.gullIntro = [
    '(一隻灰白色的海鷗停在漂流木上,歪著頭打量我。)',
    '「嘎!又一個從海上漂來的人類!上一個是阿川,那是好久好久以前的事了。」',
    '「我是小白,黑尾鷗。冬天會飛來這裡過冬,這座島我最熟!」',
    '「肚子餓了吧?這幾顆野果給你。先把地上閃閃發亮的東西撿起來,天黑以前要生好火喔。」'
  ];
  D.STORY.firstCamp = '這塊空地背後有樹擋風、前面看得到海,就把營地設在這裡吧——小白說,阿川以前也在這附近搭過營。';
  D.STORY.fireLit = '火燒起來了。有光、有溫度,連海浪聲都沒那麼可怕了。';
  D.STORY.wake = '島上的植物又長回來了。新的一天,也是離回家更近的一天。';
  D.STORY.zoneIntro = {
    beach:  '沙子被太陽曬得好燙。林投樹、貝殼、漂流木……這裡跟台灣的海邊好像。',
    forest: '一走進樹林,溫度就降下來了。樹葉擋住陽光,地上鋪滿厚厚的落葉——這裡一定有很多木材。',
    grass:  '風一吹,整片草像綠色的海浪。遠遠有東西在草叢裡動,是環頸雉?還是魔物?',
    river:  '嘩啦啦——是溪水!清澈的水從山上流下來,石頭縫裡還有魚在游。有淡水,就活得下去。',
    rock:   '黑色的礁岩上卡滿了塑膠瓶和漁網。海浪一直把垃圾送上來……海洋在求救。',
    lake:   '好安靜的湖,水面像鏡子。湖裡的魚看起來好近,伸手卻撈不到——光在水裡轉彎了。',
    cave:   '洞口吹出涼涼的風。火把照到的岩壁上,一閃一閃的是水晶?還有好多小眼睛在黑暗裡盯著我。',
    cliff:  '風大到站不穩!往下看,海浪拍在崖底炸成白花。岩壁上有鳥巢,也有會飛的影子在盤旋。',
    valley: '兩座山之間的谷地又暖又濕,花開得到處都是,嗡嗡嗡的都是蜂。土好黑,一定很肥沃。',
    ruins:  '石柱上刻著閃電一樣的花紋,地上埋著生鏽的銅條。這裡以前住過人,而且他們懂「電」。',
    volcano:'腳底的石頭是溫的,空氣裡有硫磺味。原來整座島,是很久以前從海底噴出來的火山。'
  };
  D.STORY.gullZone = {
    forest: '「嘎!森林裡的魔物會從草叢跳出來,帶把武器再進去!蓋好帳篷才有地方好好睡。」',
    grass:  '「嘎!草原上的動物膽子小,慢慢靠近才帶得回去;先蓋畜欄喔。」',
    river:  '「嘎!溪流有淡水、有魚、有蘆葦。阿獺就住在下游,去跟牠打聲招呼吧!」',
    rock:   '「嘎!海廢要分類,分錯的話海邊會越來越髒,魔物也會越來越多。」',
    lake:   '「嘎!湖裡的魚看起來近,其實在更深的地方——光在水裡會轉彎!」',
    cave:   '「嘎!洞裡很暗,怕光的傢伙很多;鐵礦可以做鐵斧、鐵鎬和鎖甲。」',
    cliff:  '「嘎!懸崖的風很強,會飛的魔物喜歡從上面俯衝,抬頭注意!」',
    valley: '「嘎!山谷的花粉很多,會迷眼睛;穀子和蜂蜜是做好料理的材料。」',
    ruins:  '「嘎!遺跡裡的機關還會動,那些銅做的守衛……怕磁鐵嗎?」',
    volcano:'「嘎!這裡就是阿川最後來的地方。好熱,帶足水和料理再往前走。」'
  };
  D.STORY.notes = {
    beach:  ['【壓在漂流木下的紙條】', '「撿到這張紙的人:先找水,再找火,最後才找吃的。天黑前一定要有火。」', '「——阿川,漂到島上的第 1 天」'],
    forest: ['【夾在樹皮裡的紙條】', '「樹葉密的那一面通常是背風面。營地搭在背風處,晚上暖很多。」', '「倒下的樹比活著的樹好砍,也不傷森林。——阿川」'],
    grass:  ['【綁在草莖上的紙條】', '「草原的風永遠從同一邊吹來,看草倒的方向就知道。」', '「動物不是敵人,是鄰居。——阿川」'],
    river:  ['【塞在竹筒裡的紙條】', '「溪水要煮開再喝。有一隻水獺會用石頭敲貝殼,牠很聰明,也很愛做生意。」', '「——阿川」'],
    rock:   ['【包在塑膠袋裡的紙條】', '「我來的時候,這裡的海灘是乾淨的。」', '「垃圾越多,魔物越多——我懷疑這兩件事有關。——阿川」'],
    lake:   ['【刻在石碑背面的字】', '「湖水倒映著天空。我在這裡想了很久要不要回家。」', '「決定了:把船造好。——阿川」'],
    cave:   ['【刻在岩壁上的字】', '「洞裡不要一個人待太久,空氣會變悶。火把變小,就是在叫你出去。」', '「最深處的石頭會發出嗡嗡聲,像是在呼吸。——阿川」'],
    cliff:  ['【卡在鳥巢裡的紙條】', '「從崖頂看得到遺跡的石柱,柱子頂端偶爾會閃電。」', '「那不是天氣,是有東西在『充電』。——阿川」'],
    valley: ['【夾在磨坊木板間的紙條】', '「古人在這裡用水車磨小米、也用水車發電。」', '「他們懂得借自然的力量,也懂得還給自然。——阿川」'],
    ruins:  ['【壓在石板下的紙條】', '「遺跡的機關是電路,接通了門才會開。」', '「牆上的壁畫說:電之心失控的那天,古人全部坐船離開了。——阿川」'],
    volcano:['【燒焦一角的紙條】', '「我把電之心的碎片埋回火山口,島安靜了一點。」', '「我要回家了。如果你也想回家,就把船造好——但別忘了替這座島做點什麼。——阿川」']
  };
  /* 里程碑小劇情(既有觸發點不變,只換成新世界觀的台詞) */
  D.STORY.chapters = {
    night1: ['第一個晚上。營火劈啪作響,火光外面一片漆黑。', '海浪聲、蟲鳴聲,還有……草叢裡窸窸窣窣的聲音。', '小白縮在我旁邊的石頭上:「嘎,別怕,火光是島上最好的朋友。」', '明天,要去森林看看。'],
    forest1: ['森林裡好安靜,連自己的腳步聲都聽得見。', '樟樹的葉子搓一搓有股香味,地上的倒木長滿了野菇。', '這些木頭可以蓋房子、做工具、生火。', '我開始覺得——我不是在等人來救我,我是在這裡「生活」。'],
    water1: ['終於找到溪流了!', '我捧起一口水,想起阿川的紙條:「要煮開再喝。」', '人可以好幾天不吃東西,但是不能沒有水。', '如果能把水引回營地,就能種田了。'],
    food1: ['第一次自己煮出熱騰騰的東西。', '火的熱從鍋底傳上來,把食物由外到內煮熟——這就是熱傳導。', '吃下去的那一刻,好想哭。好想念媽媽煮的飯。'],
    raid1: ['半夜,營火外圍亮起一雙雙發光的眼睛。', '牠們身上冒著黑黑的霧——小白說,那叫「失衡之氣」。', '……原來只要用對方法,牠們也沒那麼可怕。', '可是,牠們原本是什麼樣子的?'],
    ruins1: ['石柱上刻著閃電、太陽、船的圖案。', '古人在這座島上生活過,而且懂得用電。', '他們為什麼離開?電之心,又是什麼?'],
    friend1: ['有人來我的島了!', '我們一起在沙灘上走,撿貝殼、看夕陽,什麼話都不用說。', '原來「不是一個人」這件事,比什麼都讓人安心。'],
    shipStart: ['我把木頭一根一根排好,這是要載我回家的船。', '小白在船頭跳來跳去:「嘎,真的要走了嗎?」', '想到要離開,心裡突然有一點點捨不得。']
  };

  /* ── 二、新手教學(沿用既有 6 個觸發點,文字改成更清楚的一步一步引導;教學結束後由「📜 主線」接手引導) ── */
  D.TUTORIAL = [
    { id:'move',   t:'① 走走看:用左下角搖桿,或直接點地板,角色就會走過去。', done:'moved' },
    { id:'pick',   t:'② 撿東西:地上閃閃發亮的小東西,走過去就會自動撿起來。', done:'picked' },
    { id:'gather', t:'③ 採集:走到林投樹、漂流木或礁岩旁邊,按右下角出現的「!」。', done:'acted' },
    { id:'camp',   t:'④ 回營地:按上方「🏕」,把營地設在空地上,東西可以放進倉庫。', done:'camped' },
    { id:'fire',   t:'⑤ 蓋營火:營地側欄「🏕 營地 → 🔨 建造」選營火,蓋好就能進森林。', done:'campfire' },
    { id:'rest',   t:'⑥ 休息:⚡AP 用完就按「🌙 休息 → 睡覺」,明天資源會長回來。之後看上方「📜」主線任務繼續!', done:'rested' }
  ];

  /* ── 三、NPC 對白(阿獺/訓練師開場台詞換成新世界觀;事實性知識保留) ── */
  D.SHOP.npc.hello = [
    '歡迎光臨「阿獺雜貨鋪」!我是阿獺,從金門的溪流游過來的歐亞水獺。',
    '我們水獺最會用石頭敲開貝殼,所以島上都拿貝殼當錢——叫「貝幣」。',
    '阿川以前也常來我這裡換東西,他說:「交易不是搶,是互相幫忙。」',
    '用不完的東西賣給我,缺的東西跟我換;海廢我也收,別讓它回到海裡!'
  ];
  D.SHOP.npc.tips = [
    '台灣只剩金門還有野生的歐亞水獺,大概不到 200 隻,溪流乾淨牠們才活得下去。',
    '貝殼是碳酸鈣做的,和蛋殼、石灰岩是親戚。',
    '魔物掉的甲殼片、蛛絲、黏液膠我都收,拿去做裝備很好用喔!',
    '東西越少見就越貴,這叫「物以稀為貴」。',
    '最近海邊的垃圾變多了,魔物也跟著變多……你有沒有覺得怪怪的?',
    '今天的特價品不一樣喔,每天都來看看!'
  ];
  (function(){
    var T = { crab:'喀嚓!漂流者,聽說你在找回家的路?先把手練穩,做船可是很精細的工作。',
              deer:'嗨!草原上的魔物越來越多了,跑得快才躲得開,也才救得了別人。',
              bear:'吼——小傢伙,砍樹要砍倒木,森林才長得回來。我教你用對力氣。',
              owl: '咕——魔物是「失衡」的生物。要解決問題,先觀察、再推理。' }, i, t;
    for(i = 0; i < D.TRAINERS.length; i++){ t = D.TRAINERS[i]; if(T[t.id] && t.hello && t.hello.length) t.hello[t.hello.length - 1] = T[t.id] + ' ' + t.hello[t.hello.length - 1]; }
  })();

  /* ── 四、📜 主線任務(6 章)──
     每章:start 開場劇情(segs)→ 目標 objs(全部達成自動完成)→ end 結尾劇情 → 獎勵 reward → choice 分支(影響島嶼發展)。
     劇情段落 seg = { s:說話者, l:[台詞], r:只在選過某分支時播 }。說話者:me 主角/gull 小白/otter 阿獺/crab deer bear owl 訓練師/note 阿川紙條。
     目標 t:cnt(counters)/flag/bld/zone/explore/tech/puzzle/pets/weapon/won/raid/boss/bossAny/adv/codex/dish/dungeon/train/quest/camplv/days。
     go = 「📍前往」按鈕會帶去的區域(已解鎖才出現)。 */
  D.MAINLINE = [
    { id:'c0', n:'序章・漂流者', e:'🌊', sum:'活過第一天:撿東西、採集、設營地、生起營火。',
      start: null,
      objs: [
        { t:'cnt', k:'picks', n:3, txt:'撿起 3 樣閃亮的東西', g:'在沙灘走一走,閃亮的小東西靠近就會自動撿起來。', go:'beach' },
        { t:'cnt', k:'acts', n:2, txt:'完成 2 次採集', g:'走到林投樹、構樹果叢、漂流木或礁岩旁,按右下角「!」。', go:'beach' },
        { t:'flag', k:'firstCamp', txt:'設立營地', g:'按上方「🏕」回營地,選一塊空地設營。' },
        { t:'bld', id:'campfire', txt:'蓋好營火', g:'營地側欄「🏕 營地 → 🔨 建造 → 營火」。動工後要等一小段時間才完工。' }
      ],
      end: [ { s:'gull', l:['「嘎!火生起來了,你比阿川還快!」', '「這座島很大:森林、草原、溪流、岩岸、湖泊……最裡面還有冒煙的火山。」', '「阿川在島上留了很多紙條。跟著紙條走,說不定就找得到回家的方法。」'] },
             { s:'me', l:['回家的方法……好,我一定要找到。'] } ],
      reward: { shell:10, items:{ wood:5, berry:3 } } },

    { id:'c1', n:'第一章・營火旁的約定', e:'🔥', sum:'走進森林、搭好帳篷、做出第一把武器,撐過第一個夜晚。',
      start: [ { s:'me', l:['營火照亮了營地,但火光外面還是一片黑。', '我得有個能好好睡覺的地方,也得有能保護自己的東西。'] },
               { s:'gull', l:['「嘎!森林裡有木材,但草叢裡也有被失衡之氣附身的魔物。」', '「帶把棍棒或石斧再進去!」'] } ],
      objs: [
        { t:'explore', id:'forest', n:30, txt:'森林探索度 30%', g:'在森林完成採集、伐木等活動,每次 +10%。', go:'forest' },
        { t:'bld', id:'tent', txt:'蓋好帳篷', g:'營地「🔨 建造 → 帳篷」,需要大葉(林投樹、月桃葉叢會附帶)。' },
        { t:'weapon', n:1, txt:'做出第一把武器', g:'「👤 角色 → 🗡 武器」,棍棒和石斧不用製作台就能做。' },
        { t:'won', n:1, txt:'打贏一場野外戰鬥', g:'在森林走動 15~30 步就會遇到魔物。打不贏就先逃跑。', go:'forest' },
        { t:'days', n:2, txt:'度過第一個夜晚', g:'AP 用完後按「🌙 休息 → 睡覺」。' }
      ],
      end: [ { s:'bear', l:['「吼——你就是新來的漂流者?打魔物的樣子還不錯。」', '「我是台灣黑熊師傅,這片森林歸我照顧。營地蓋在哪一邊,可是會影響你之後的日子。」'] },
             { s:'me', l:['營地要往海邊發展,還是往森林邊發展呢?'] } ],
      reward: { shell:15, tech:2 },
      choice: 'r1' },

    { id:'c2', n:'第二章・水與生命', e:'💧', sum:'找到淡水、認識阿獺、種田煮飯、交到第一個夥伴。',
      start: [ { s:'me', l:['喉嚨好乾……海水不能喝,一定要找到淡水。'] },
               { s:'gull', l:['「嘎!做一個水桶架,就能到上游的溪流去。」', '「溪流下游住著阿獺,牠什麼都賣,也什麼都收!」'] },
               { s:'gull', r:'r1a', l:['「營地面向大海,捕魚和撿海廢會很順手喔!」'] },
               { s:'gull', r:'r1b', l:['「營地靠著森林,木材和果子隨手可得!」'] } ],
      objs: [
        { t:'bld', id:'bucket', txt:'蓋好水桶架', g:'營地「🔨 建造 → 水桶架」,蓋好就能去溪流。' },
        { t:'zone', id:'river', txt:'抵達溪流', g:'打開 🗺 大地圖,點「🏞 溪流」。', go:'river' },
        { t:'quest', n:1, txt:'完成阿獺的 1 件委託', g:'營地側欄「🦦 商店 → 📜 委託」,交出指定材料就有貝幣。' },
        { t:'bld', id:'farm', txt:'蓋好農田', g:'營地「🔨 建造 → 農田」,種下的作物每天要澆水。' },
        { t:'dish', n:1, txt:'煮出第一道料理', g:'營地側欄「🏕 營地 → 🍳 烹飪」,烤魚最簡單。' },
        { t:'pets', n:1, txt:'交到第一位夥伴', g:'野外會遇到小動物:送牠喜歡的食物,再答對牠的知識題,就能邀請進營地。' }
      ],
      end: [ { s:'otter', l:['「嘿,漂流者!你的營地越來越像樣了。」', '「不過……最近上游的樹被砍了好多,溪水變得混混的。」', '「森林的樹要怎麼用,你想清楚了嗎?這可是會改變整座島的喔。」'] } ],
      reward: { shell:20, tech:3, items:{ seed:3 } },
      choice: 'r2' },

    { id:'c3', n:'第三章・島嶼的居民', e:'🐾', sum:'走遍草原與岩岸、守住夜襲、打倒森林頭目,弄清楚魔物從哪裡來。',
      start: [ { s:'me', l:['晚上來營地搗亂的魔物越來越多了。'] },
               { s:'owl', l:['「咕——牠們身上的黑霧,叫做『失衡之氣』。」', '「魔物原本都是島上的生物:野豬、甲蟲、蝙蝠……被黑霧附身才變了樣。」', '「想知道黑霧從哪裡來,就去更遠的地方觀察吧。」'] },
               { s:'otter', r:'r2a', l:['「你只撿倒木、還種回樹苗,森林的果子都長回來了,謝啦!」'] },
               { s:'otter', r:'r2b', l:['「營地蓋得好快……可是森林光禿禿的,動物都往草原跑了。」'] } ],
      objs: [
        { t:'zone', id:'grass', txt:'抵達草原', g:'森林探索度到 50% 就會開放。', go:'grass' },
        { t:'zone', id:'rock', txt:'抵達岩岸', g:'營地「🔨 建造 → 木筏」,划過去就是岩岸。', go:'rock' },
        { t:'pets', n:2, txt:'擁有 2 位夥伴', g:'到草原、溪流多走走,認識更多動物朋友。' },
        { t:'raid', n:1, txt:'守住一次夜襲', g:'第 3 天起晚上可能會有魔物來,用對的工具把牠們趕走。' },
        { t:'boss', id:'forest', txt:'打倒森林頭目「鐵牙山豬王」', g:'森林探索度 80% 後,巢穴會出現在森林深處。', go:'forest' },
        { t:'train', n:1, txt:'向訓練師上一堂課', g:'黑熊師傅在森林、梅花鹿在草原、陸蟹在岩岸、領角鴞在溪流。' }
      ],
      end: [ { s:'owl', l:['「咕——我觀察到了:垃圾越多、樹砍得越兇,失衡之氣就越濃。」', '「而黑霧最濃的地方,是島中央的遺跡。」', '「在那之前,你得決定:要怎麼面對這些魔物?」'] } ],
      reward: { shell:30, tech:5 },
      choice: 'r3' },

    { id:'c4', n:'第四章・深處的祕密', e:'🗿', sum:'點亮火把進洞窟、研究電路、解開遺跡機關,找到電之心。',
      start: [ { s:'note', l:['【阿川的紙條】', '「從崖頂看得到遺跡的石柱,柱子頂端偶爾會閃電。」', '「那不是天氣,是有東西在『充電』。」'] },
               { s:'me', l:['遺跡……電……一定跟魔物有關。'] },
               { s:'owl', r:'r3a', l:['「咕,你選擇和牠們共存。那就去找出讓牠們痛苦的根源吧。」'] },
               { s:'bear', r:'r3b', l:['「吼,你選擇守護營地。記住:守護不是趕盡殺絕,是讓大家都安全。」'] } ],
      objs: [
        { t:'tech', id:'torch', txt:'研究「火把」', g:'營地側欄「🏕 營地 → 🔬 研究」。科技點靠夜襲、解謎、戰鬥取得。' },
        { t:'explore', id:'cave', n:30, txt:'洞窟探索度 30%', g:'洞窟裡有鐵礦和水晶,也有怕光的魔物。', go:'cave' },
        { t:'tech', id:'circuit', txt:'研究「電路」', g:'要先研究滑輪、水車,再研究電路,才進得了遺跡。' },
        { t:'puzzle', id:'ruins', txt:'解開遺跡機關', g:'遺跡裡的「!」機關:把電路接通,門就會打開。', go:'ruins' },
        { t:'explore', id:'ruins', n:60, txt:'遺跡探索度 60%', g:'在遺跡完成活動、打倒魔物,慢慢把石柱之間的路走通。', go:'ruins' }   /* ★ v1.245.0 老師:遺跡地下層暫不開放 ⇒ 第四章不再要求通關地下層(舊存檔已通關的不受影響) */
      ],
      end: [ { s:'me', l:['機關接通的那一刻,遺跡中央的石台亮了起來,牆上的壁畫也跟著發光。', '古人把雷晶放在石台上,整座島的燈都亮了——直到有一天,雷晶越來越亮、越來越燙……', '石台上還留著一顆拳頭大的碎片,嗡嗡地發著光。這就是「電之心」。'] },
             { s:'gull', l:['「嘎……阿川那時候,是把碎片埋回火山口的。」', '「你要怎麼做?」'] } ],
      reward: { shell:40, tech:6, items:{ crystal:1 } },
      choice: 'r4' },

    { id:'c5', n:'第五章・回家的帆', e:'⛵', sum:'登上火山、變得夠強、把營地蓋好,造出回家的帆船。',
      start: [ { s:'note', l:['【燒焦一角的紙條】', '「我要回家了。如果你也想回家,就把船造好——但別忘了替這座島做點什麼。」'] },
               { s:'gull', l:['「嘎……你也要走了嗎?」', '「……沒關係!小白會幫你找最好的木頭!」'] },
               { s:'me', r:'r4a', l:['電之心在火山口安靜地睡著。島上的黑霧,好像淡了一點。'] },
               { s:'me', r:'r4b', l:['營地的燈亮得像星星。可是一到晚上,魔物也被燈光吸引過來了。'] } ],
      objs: [
        { t:'zone', id:'volcano', txt:'登上火山', g:'解開遺跡機關後,火山的路就會出現。', go:'volcano' },
        { t:'adv', n:20, txt:'冒險等級達到 Lv20', g:'打贏魔物就能累積冒險經驗。' },
        { t:'camplv', n:3, txt:'營地擴建到 Lv3', g:'營地側欄「🏕 營地 → 🏕 擴建」。' },
        { t:'bossAny', n:2, txt:'打倒任意 2 隻地圖頭目', g:'每一區探索度 80% 後都會出現頭目巢穴。' },
        { t:'flag', k:'shipBuilt', txt:'造好帆船', g:'營地「🔨 建造 → 帆船」,需要火山已解鎖與科技點。' }
      ],
      end: [ { s:'me', l:['帆升起來了。回頭看,營地、田、夥伴,還有一起守夜的朋友。'] },
             { s:'gull', r:'r1a', l:['「嘎!面海的營地,海風會記得你。」'] },
             { s:'gull', r:'r1b', l:['「嘎!森林邊的營地,黑熊師傅會幫你看著。」'] },
             { s:'otter', r:'r2a', l:['「你種下的樹苗已經長到我的肩膀那麼高了!森林會一直記得你。」'] },
             { s:'otter', r:'r2b', l:['「你用過的木材,我會種回樹苗還給森林的,放心。」'] },
             { s:'owl', r:'r3a', l:['「咕——草原上又能看到環頸雉和野兔了,牠們不再害怕人類。」'] },
             { s:'bear', r:'r3b', l:['「吼——營地是整座島最安全的地方,大家都會好好守著。」'] },
             { s:'gull', r:'r4a', l:['「電之心在火山口睡得好熟,島上的黑霧散了。」'] },
             { s:'crab', r:'r4b', l:['「喀嚓!營地的燈會一直亮著,等你哪天回來玩。」'] },
             { s:'me', l:['這座島教會我的,是「先觀察,再想辦法」,還有——替你生活的地方做點什麼。'] },
             { s:'gull', l:['「嘎……等一下!火山口那邊,有個東西在發光——好像在叫你。」'] } ],
      reward: { shell:50 } },

    /* ★ v1.245.0 老師「劇情腳本改成新版:做到火山之後、完成帆船、時間倒轉之貝、重大抉擇影響島的生態和變化」— 第六~八章 */
    { id:'c6', n:'第六章・時間倒轉之貝', e:'🐚', sum:'看完回憶,登上火山口,接下阿川留下的「時間倒轉之貝」。',
      start: [ { s:'me', l:['帆船已經造好了,可是我還沒真的離開。', '火山口那道光……去看看吧。'] },
               { s:'note', l:['【阿川的最後一張紙條】', '「這顆貝殼會把時間帶回去——回到島還來得及改變的那一刻。」', '「我沒有勇氣用它。你替我決定這座島的未來吧。」'] },
               { s:'gull', l:['「嘎——這是『時間倒轉之貝』!靠近耳朵聽,聽得到島在呼吸。」', '「阿川說,只要吹響它,島就會回到選擇的路口……但每一次選擇,島都會真的改變。」'] } ],
      give: { flags:{ timeShell:1 }, items:{ timeshell:1 } },
      objs: [
        { t:'flag', k:'endingSeen', txt:'看完帆船的回憶', g:'營地側欄「👤 角色 → 🎬 回憶」,看完整段回憶再回來。' },
        { t:'flag', k:'timeShell', txt:'接下時間倒轉之貝', g:'火山口的光——小白會帶你去。' },
        { t:'explore', id:'volcano', n:60, txt:'火山探索度 60%', g:'火山口邊緣走一圈,看清楚電之心留下的痕跡。', go:'volcano' },
        { t:'adv', n:25, txt:'冒險等級達到 Lv25', g:'島的變化會讓魔物更強,先把自己練起來。' }
      ],
      end: [ { s:'me', l:['我把貝殼貼在耳邊——真的聽得到:火山在低鳴,森林在沙沙作響,海在拍打岩岸。', '貝殼發燙了。時間,正在倒轉……'] },
             { s:'gull', l:['「嘎!第一個路口到了——火山口裡,電之心留下的餘熱正在往上冒!」', '「要引導它,還是封住它?這會決定火山和森林的樣子。」'] } ],
      reward: { shell:30, tech:4 },
      choice: 'r5' },

    { id:'c7', n:'第七章・島的抉擇', e:'🌍', sum:'時間再次倒轉——這次是海與地心的路口。',
      start: [ { s:'me', r:'r5a', l:['熔岩順著我挖的溝流進海裡,火山冷卻下來——山坡上鋪滿了肥沃的火山灰。', '……可是風把火星帶進了森林。'] },
               { s:'me', r:'r5b', l:['冰晶和水晶把火山口封住了,火山安靜得像睡著一樣。', '森林因為沒有火,長得比以前更茂密。'] },
               { s:'otter', l:['「嘿,貝殼又發亮了!這次是海那邊——潮水好像在等你的答案。」'] } ],
      objs: [
        { t:'route', id:'r5', txt:'做出火山的抉擇', g:'貝殼會在你準備好時再次響起(點上方 📜 就能回答)。' },
        { t:'zoneVarSeen', id:'volcano', txt:'親眼看看改變後的火山', g:'打開 🗺 大地圖,再去一次火山。', go:'volcano' },
        { t:'zoneVarSeen', id:'forest', txt:'親眼看看改變後的森林', g:'森林也跟著變了,去看看。', go:'forest' },
        { t:'pets', n:4, txt:'擁有 4 位夥伴', g:'島變了,動物們也在找新的家。' }
      ],
      end: [ { s:'gull', l:['「嘎……第二個路口:海潮之貝在叫,地心之貝也在叫。」', '「引海水進來,草原會變成濕地;往地心挖,洞窟會崩塌、露出更深的地方。」', '「這一次,也由你決定。」'] } ],
      reward: { shell:40, tech:6 },
      choice: 'r6' },

    { id:'c8', n:'終章・島的新樣貌', e:'🌈', sum:'走過每一個被你改變的地方,和島說再見——或者留下來。',
      start: [ { s:'me', r:'r6a', l:['海水漫過草原,退去之後留下一片濕地——黑面琵鷺成群飛來了。'] },
               { s:'me', r:'r6b', l:['洞窟深處轟隆一聲崩塌,塵土散去後,一條往更深處的通道露了出來。'] },
               { s:'owl', l:['「咕——時間倒轉之貝的力量用完了。從現在起,島會照著你的選擇,自己長下去。」'] } ],
      objs: [
        { t:'route', id:'r6', txt:'做出海與地心的抉擇', g:'貝殼會在你準備好時再次響起。' },
        { t:'zoneVarSeen', id:'grass', r:'r6a', txt:'走進變成濕地的草原', g:'打開 🗺 大地圖,再去一次草原。', go:'grass' },
        { t:'zoneVarSeen', id:'beach', r:'r6a', txt:'看看被潮水改變的沙灘', g:'沙灘也不一樣了。', go:'beach' },
        { t:'zoneVarSeen', id:'cave', r:'r6b', txt:'走進崩塌後的洞窟', g:'洞窟深處露出了新的通道(深層洞窟日後開放)。', go:'cave' },
        { t:'bossAny', n:4, txt:'打倒任意 4 隻地圖頭目', g:'島變強了,頭目也變強了——證明你能守護這座島。' },
        { t:'codex', n:50, txt:'圖鑑收錄 50 種', g:'島變了,動植物、礦物、料理、魔物都可能有新發現——「👤 角色 → 📖 圖鑑」看還缺哪些。' }   /* ★ v1.390.0 原本是 camplv n:4(營地擴建到 Lv4),但 D.CAMP_MAX_LV=3、沒有 Lv4 ⇒ 永遠完成不了;改成圖鑑 50 種(= D.CODEX_MS 最後一個里程碑) */
      ],
      end: [ { s:'gull', r:'r5a', l:['「嘎!火山灰讓田裡的作物長得又快又大!」'] },
             { s:'gull', r:'r5b', l:['「嘎!火山睡著了,晚上再也沒有紅光,星星好清楚。」'] },
             { s:'otter', r:'r6a', l:['「濕地裡魚蝦多到吃不完,水鳥都回來了!」'] },
             { s:'bear', r:'r6b', l:['「吼——洞窟底下那條通道,有股很老很老的氣息。守墓石像……牠還在下面。總有一天,你得下去看看。」'] },
             { s:'me', l:['島變成了我選擇的樣子。', '不管是留下來,還是揚帆回家——這座島都會記得,是我讓它變成這樣的。', '(主線完結!島一直都在,想留下來的話,隨時都能繼續生活。)'] } ],
      reward: { shell:80, tech:10, items:{ crystal:3 } } }
  ];
  /* ── 五、劇情分支(影響島嶼發展)──
     eff 效果鍵(index islRouteEff 讀取;名稱結尾 Mul 的是乘法,其餘加總):
       act_<活動>  該活動產量 +N(gather/chop/fish/quarry/trash)
       spawn_<區>  該區每天「採集類」資源點 +N(可為負)
       raidP       夜襲機率 +N 個百分點
       encAdd      野外遇敵要多走 N 步(負數=更常遇到)
       bondP       夥伴親密度獲得 +N%
       advXpP      冒險經驗 +N%
       woodMul     建造/升級的木材用量 ×
       researchMul 科技研究材料 ×
       shipTechCut 帆船需要的科技點 −N
     deco = 選完立刻擺進營地的專屬裝飾(島嶼外觀的改變);now = 選完立刻發生的變化(環境受損度 dmg{區:+/-})。 */
  D.ROUTES = {
    r1: { q:'營地要往哪個方向發展?', a:{
            k:'r1a', n:'🌊 面海而居', d:'營地重心放在海邊:曬魚架、浮球風鈴。', pro:'捕魚、打撈海廢產量 +1', con:'海風容易吹熄營火,夜襲機率 +5%',
            eff:{ act_fish:1, act_trash:1, raidP:5 }, deco:'r_buoy',
            reply:[ { s:'gull', l:['「嘎!面海好!以後我每天幫你看魚群!」'] } ] },
          b:{
            k:'r1b', n:'🌲 背山而居', d:'營地重心放在森林邊:柴堆、樹屋平台。', pro:'伐木、採集產量 +1', con:'離森林近,野外魔物更常找上門(遇敵步數 −2)',
            eff:{ act_chop:1, act_gather:1, encAdd:-2 }, deco:'r_woodpile',
            reply:[ { s:'bear', l:['「吼,好選擇。森林的東西,取用有度就好。」'] } ] } },
    r2: { q:'森林的樹要怎麼用?', a:{
            k:'r2a', n:'🌱 保育森林', d:'只撿倒木、砍一棵種一棵,讓森林慢慢長回來。', pro:'森林、草原每天多長採集點;夥伴親密度 +10%;全島環境受損 −20', con:'木材要自己慢慢存(沒有額外產量)',
            eff:{ spawn_forest:1, spawn_grass:1, bondP:10 }, deco:'r_sapling', now:{ dmgAll:-20 },
            reply:[ { s:'otter', l:['「好耶!溪水會變乾淨的,我去通知上游的朋友!」'] } ] },
          b:{
            k:'r2b', n:'🪓 開發營地', d:'大量伐木,先把營地蓋起來再說。', pro:'伐木產量 +2;建造與升級木材用量 −20%', con:'森林每天少長採集點,森林環境受損 +20',
            eff:{ act_chop:2, woodMul:0.8, spawn_forest:-1 }, deco:'r_lumber', now:{ dmg:{ forest:20 } },
            reply:[ { s:'otter', l:['「……好吧。木頭用完,記得種回去喔。」'] } ] } },
    r3: { q:'要怎麼面對被失衡之氣附身的魔物?', a:{
            k:'r3a', n:'🤝 共存', d:'找出讓牠們變樣的原因,能不打就不打。', pro:'夥伴親密度 +30%;野外遇敵步數 +5(比較少遇到)', con:'冒險經驗 −10%',
            eff:{ bondP:30, encAdd:5, advXpP:-10 }, deco:'r_petbed',
            reply:[ { s:'owl', l:['「咕——理解,是最難也最強的力量。」'] } ] },
          b:{
            k:'r3b', n:'🛡 守護營地', d:'加強巡邏與防衛,讓營地成為島上最安全的地方。', pro:'夜襲機率 −10%;冒險經驗 +20%', con:'野外遇敵步數 −3(更常遇到)',
            eff:{ raidP:-10, advXpP:20, encAdd:-3 }, deco:'r_banner',
            reply:[ { s:'bear', l:['「吼!好,我也會一起守著。」'] } ] } },
    r4: { q:'遺跡的「電之心」碎片要怎麼處理?', a:{
            k:'r4a', n:'🌋 讓它沉睡', d:'學阿川,把碎片埋回火山口,讓島嶼恢復平衡。', pro:'帆船需要的科技點 −10;夜襲機率 −5%', con:'營地沒有電燈可用',
            eff:{ shipTechCut:10, raidP:-5 }, deco:'r_stonelamp', now:{ dmgAll:-10 },
            reply:[ { s:'gull', l:['「嘎……島在呼吸,好像鬆了一口氣。」'] } ] },
          b:{
            k:'r4b', n:'💡 點亮營地', d:'把碎片接上電路,讓營地整晚亮著電燈。', pro:'營地多一盞電燈(舒適度 +12);科技研究材料 −20%', con:'燈光會吸引魔物,夜襲機率 +10%',
            eff:{ researchMul:0.8, raidP:10 }, deco:'r_elamp',
            reply:[ { s:'owl', l:['「咕——科技是工具,用對了是光,用錯了會燙手。小心使用。」'] } ] } },
    /* ★ v1.245.0 時間倒轉之貝的兩次重大抉擇(第六、七章):now.zoneVar 會把該區的場景圖換成 zone_<區>_<變體>(圖沒上傳就自動退回原圖) */
    r5: { q:'火山口裡電之心的餘熱正在往上冒,要怎麼辦?', a:{
            k:'r5a', n:'🌋 引導熔岩', d:'挖一條溝把熔岩引進海裡,讓火山「安全地」噴一次。', pro:'火山灰肥沃:採集產量 +1、採石產量 +2;火山、山谷每天多長採石點', con:'火星飄進森林引發森林大火:森林環境受損 +30、森林採集點 −1',
            eff:{ act_gather:1, act_quarry:2, spawn_volcano:1, spawn_valley:1, spawn_forest:-1 }, deco:'r_ash', now:{ dmg:{ forest:30 }, zoneVar:{ volcano:'erupt', forest:'fire' } },
            reply:[ { s:'gull', l:['「嘎——!火山噴了!熔岩流進海裡,冒出好大的白煙!」', '「……森林那邊,有火光。」'] } ] },
          b:{
            k:'r5b', n:'❄ 封印火山', d:'把水晶和溪水灌進火山口,讓火山冷卻沉睡。', pro:'森林復育:森林、草原每天多長採集點,夥伴親密度 +15%;全島環境受損 −20', con:'火山變得寒冷,採石、礦物產量 −1',
            eff:{ spawn_forest:1, spawn_grass:1, bondP:15, act_quarry:-1 }, deco:'r_ice', now:{ dmgAll:-20, zoneVar:{ volcano:'calm', forest:'lush' } },
            reply:[ { s:'gull', l:['「嘎……火山打了個呵欠,睡著了。」', '「森林好像鬆了一口氣,長得比以前更綠。」'] } ] } },
    r6: { q:'海潮之貝與地心之貝同時響起——要往哪裡去?', a:{
            k:'r6a', n:'🌊 引海入陸', d:'打開岩岸的礁石缺口,讓海水漫進草原,形成濕地。', pro:'草原變成濕地:捕魚產量 +2;黑面琵鷺、莫氏樹蛙親密度 +30%;夜襲機率 −5%', con:'草原採集產量 −1;沙灘被潮水改變',
            eff:{ act_fish:2, bondP:30, raidP:-5, act_gather:-1 }, deco:'r_wetland', now:{ zoneVar:{ grass:'wetland', beach:'flood' } },
            reply:[ { s:'otter', l:['「哇——海水進來了!草原變成一片濕地,水鳥都飛來了!」'] } ] },
          b:{
            k:'r6b', n:'⛰ 深入地心', d:'用地心之貝震開洞窟底部,尋找島嶼最深的祕密。', pro:'洞窟崩塌後露出新的「深層洞窟」通道(日後開放);礦物、水晶產量 +2;冒險經驗 +15%', con:'洞窟環境受損 +30;野外遇敵步數 −2',
            eff:{ act_quarry:2, advXpP:15, encAdd:-2 }, deco:'r_crystal', now:{ dmg:{ cave:30 }, zoneVar:{ cave:'collapse' }, flags:{ deepCave:1 } },
            reply:[ { s:'bear', l:['「吼——地在震!洞窟底下……露出一條通道。」', '「那底下有東西在等。時候到了,再下去。」'] } ] } }
  };
  /* ★ v1.245.0 抉擇專屬裝飾(四件)與時間倒轉之貝物品 */
  D.DECOS.push({ id:'r_ash',     n:'火山灰田', e:'🌋', img:'deco_r_ash',     comfort:4, cost:{}, shop:true, route:true, d:'火山灰鋪出來的一小塊田,黑黑的土最肥。' });
  D.DECOS.push({ id:'r_ice',     n:'冰封水晶', e:'❄',  img:'deco_r_ice',     comfort:5, cost:{}, shop:true, route:true, d:'封住火山口時多出來的一塊冰晶,永遠不會融化。' });
  D.DECOS.push({ id:'r_wetland', n:'濕地蘆葦', e:'🌾', img:'deco_r_wetland', comfort:4, cost:{}, shop:true, route:true, d:'從新濕地移來的蘆葦叢,水鳥喜歡停在上面。' });
  D.DECOS.push({ id:'r_crystal', n:'地心水晶', e:'💎', img:'deco_r_crystal', comfort:6, cost:{}, shop:true, route:true, d:'洞窟崩塌後撿到的大水晶,在夜裡微微發光。' });
  D.ITEMS.timeshell = { n:'時間倒轉之貝', e:'🐚', img:'res_timeshell', cat:'misc', d:'阿川留下的貝殼,靠近耳朵能聽到島在呼吸。' };
  D.ITEM_ORDER.push('timeshell');
  D.IMG.res_timeshell = 'island_res_timeshell.png';
  /* ★ v1.245.0 抉擇後的場景變體圖(全部選配,沒上傳自動退回原圖):zone_<區>_<變體> */
  D.IMG.zone_volcano_erupt = 'island_zone_volcano_erupt.jpg'; D.IMG.zone_volcano_calm = 'island_zone_volcano_calm.jpg';
  D.IMG.zone_forest_fire = 'island_zone_forest_fire.jpg';     D.IMG.zone_forest_lush = 'island_zone_forest_lush.jpg';
  D.IMG.zone_grass_wetland = 'island_zone_grass_wetland.jpg'; D.IMG.zone_beach_flood = 'island_zone_beach_flood.jpg';
  D.IMG.zone_cave_collapse = 'island_zone_cave_collapse.jpg'; D.IMG.zone_cave_deep = 'island_zone_cave_deep.jpg';
  /* ★ v1.273.0 老師「圖片生成需求再補上所有場景夜晚的景色」— 11 區夜晚版場景圖鍵(全部選配):island_zone_<區>_night.jpg,構圖與資源點位置同白天原圖,只改成夜色。
     ⚠ 目前島上沒有「時間」系統(白天/夜晚只有營地夜襲與休息畫面),這些鍵先登記好、完整下載列為選配(見 index islInstallUrls 的 opt 規則),日後接時間系統時 islZoneBgKey 讀 sc.bg+'_night' 即可,不必再改資料表。 */
  ['beach','forest','grass','river','rock','lake','cave','cliff','valley','ruins','volcano'].forEach(function(z){ D.IMG['zone_' + z + '_night'] = 'island_zone_' + z + '_night.jpg'; });
  D.IMG.deco_r_ash = 'island_deco_r_ash.png'; D.IMG.deco_r_ice = 'island_deco_r_ice.png'; D.IMG.deco_r_wetland = 'island_deco_r_wetland.png'; D.IMG.deco_r_crystal = 'island_deco_r_crystal.png';
  D.DECOS.push({ id:'r_buoy',      n:'浮球風鈴', e:'🎐', img:'deco_r_buoy',      comfort:3,  cost:{}, shop:true, route:true, d:'撿回來的浮球串成風鈴——海廢也能變成美麗的東西。' });
  D.DECOS.push({ id:'r_woodpile',  n:'柴堆',     e:'🪵', img:'deco_r_woodpile',  comfort:3,  cost:{}, shop:true, route:true, d:'木頭要先曬乾才好燒:水分蒸發了,燃點才容易到。' });
  D.DECOS.push({ id:'r_sapling',   n:'樟樹苗',   e:'🌱', img:'deco_r_sapling',   comfort:4,  cost:{}, shop:true, route:true, d:'砍一棵、種一棵,森林才砍不完——這叫「永續」。' });
  D.DECOS.push({ id:'r_lumber',    n:'木材堆',   e:'🪵', img:'deco_r_lumber',    comfort:2,  cost:{}, shop:true, route:true, d:'堆得整整齊齊的木材。用多少,記得種回多少。' });
  D.DECOS.push({ id:'r_petbed',    n:'動物窩',   e:'🧺', img:'deco_r_petbed',    comfort:4,  cost:{}, shop:true, route:true, d:'柔軟的乾草窩,野生動物也會偷偷來睡午覺。' });
  D.DECOS.push({ id:'r_banner',    n:'守護旗',   e:'🚩', img:'deco_r_banner',    comfort:3,  cost:{}, shop:true, route:true, d:'高高掛起的旗子,遠遠就看得見營地在哪裡。' });
  D.DECOS.push({ id:'r_stonelamp', n:'火山石燈', e:'🏮', img:'deco_r_stonelamp', comfort:4,  cost:{}, shop:true, route:true, d:'火山岩多孔又耐熱,拿來做燈座最適合。' });
  D.DECOS.push({ id:'r_elamp',     n:'電燈',     e:'💡', img:'deco_r_elamp',     comfort:12, cost:{}, shop:true, route:true, d:'電池、導線、燈泡接成通路,燈就亮了。' });
  D.SPEAKERS = {
    me:    { who:'me' },
    gull:  { who:'gull', mood:'happy' },
    otter: { who:'npc', img:'npc_otter', e:'🦦' },
    crab:  { who:'npc', img:'npc_crab', e:'🦀' },
    deer:  { who:'npc', img:'npc_deer', e:'🦌' },
    bear:  { who:'npc', img:'npc_bear', e:'🐻' },
    owl:   { who:'npc', img:'npc_owl', e:'🦉' },
    note:  { who:'npc', img:'', e:'📜' }
  };

  /* ── 六、👾 野外魔物擴充:20 種新魔物(10 個戰鬥區域各 2 種)+ 種族 + 特性 ──
     每隻 = MONSTERS(名字/怕的工具/題目,wild:true 只出現在野外戰鬥,不進夜襲與地下層)
          + MON_BT(數值、掉落、被動特性)+ MON_SKILL(會預告的招式,沿用既有 9 種招式機制)+ MON_TAG_OF(武器剋制屬性)+ CODEX(圖鑑)。
     被動特性(index islBtMonAct 開頭結算,islMonMake 帶進實例):
       regenP    每回合開始回復最大 HP 的 N%(植物會行光合作用、蠑螈會再生)
       enrageAt/enrageMul  HP 掉到 enrageAt 以下時攻擊 ×enrageMul(只觸發一次)
       stunOnHitP 普攻打中時 N% 讓目標麻痺(沿用雷精既有機制,吃雷抗性與免疫 buff)
     數值:基礎值與同區既有魔物同一級距(區域難度仍由 D.ENC 的等級與數量決定,沿用 B4 沙盤校準的成長率)。
     圖片全部選配:island_mon_<k>.png / island_bt_m_<k>_<idle|atk|hit|stun|down|skill>.png 目前未登記,戰鬥與圖鑑一律顯示 emoji。 */
  D.MON_RACES = {
    beast:     { n:'獸族',   e:'🐾', d:'有毛、胎生、喝奶長大的哺乳類,嗅覺和聽覺很靈敏。' },
    insect:    { n:'蟲族',   e:'🐛', d:'身體分節、有外骨骼;昆蟲六隻腳,蜘蛛八隻腳是蛛形綱。' },
    aquatic:   { n:'水族',   e:'🐟', d:'住在水裡的生物,用鰓或皮膚在水中呼吸。' },
    amphibian: { n:'兩棲族', e:'🐸', d:'小時候在水裡、長大能上岸,皮膚要保持濕潤。' },
    reptile:   { n:'爬蟲族', e:'🦎', d:'身上有鱗片、變溫動物,要曬太陽取暖。' },
    bird:      { n:'鳥族',   e:'🪶', d:'有羽毛、卵生、恆溫,骨頭中空所以很輕。' },
    soft:      { n:'軟體族', e:'🫧', d:'身體軟軟的沒有骨頭,怕乾、怕鹽。' },
    plant:     { n:'植物族', e:'🌿', d:'靠陽光行光合作用製造養分,被砍了還會再長。' },
    rock:      { n:'岩石族', e:'🪨', d:'由礦物組成,很硬但怕振動和熱脹冷縮。' },
    elem:      { n:'元素族', e:'✨', d:'火焰、電光這類沒有固定形體的能量。' },
    ghost:     { n:'幽魂族', e:'👻', d:'失衡之氣特別濃時出現的影子,怕光。' },
    construct: { n:'機關族', e:'⚙', d:'古人用金屬和齒輪做的機器,被失衡之氣重新啟動。' }
  };
  D.MON_RACE_OF = { boar:'beast', beetle:'insect', slime:'soft', bat:'beast', shadow:'ghost', ember:'elem', basilisk:'reptile', spark:'elem', guardian:'construct' };
  D.DEF_TOOLS.push({ k:'net', n:'捕網', e:'🥅' }, { k:'smoke', n:'煙燻', e:'💨' }, { k:'bait', n:'誘餌', e:'🍖' }, { k:'sickle', n:'鐮刀', e:'🌾' });
  D.ITEMS.chitin = { n:'甲殼片', e:'🦀', img:'res_chitin', cat:'misc' };
  D.ITEMS.silk   = { n:'蛛絲',   e:'🕸', img:'res_silk',   cat:'misc' };
  D.ITEMS.gel    = { n:'黏液膠', e:'🧴', img:'res_gel',    cat:'misc' };
  D.ITEMS.ash    = { n:'火山灰', e:'🌫', img:'res_ash',    cat:'misc' };
  D.ITEM_ORDER.push('chitin', 'silk', 'gel', 'ash');
  D.SHOP.sell.chitin = 3; D.SHOP.sell.silk = 4; D.SHOP.sell.gel = 3; D.SHOP.sell.ash = 5;
  D.MON_BT.slime.drop = { shell:[1,3], item:'gel', p:0.5 };
  D.MON_BT.ember.drop = { shell:[3,6], item:'ash', p:0.45 };

  (function(){
    var L = [
      /* ── 🌲 森林 ── */
      { k:'thornvine', n:'棘藤妖', e:'🌿', race:'plant', tag:'soft', tool:'sickle', zone:'森林',
        bt:{ hp:30, atk:7, def:2, spd:3, crit:5, regenP:6, drop:{ shell:[2,4], item:'fiber', p:0.6 }, d:'會動的帶刺藤蔓,被砍斷還會自己長回來。' },
        sk:{ t:'sticky', n:'藤蔓纏繞', e:'🌿', p:45, cd:2, mul:1.0, slow:2, tele:'藤蔓悄悄伸到腳邊……', hint:'被纏住會變慢 2 回合;🌾 鐮刀智取可以割斷。' },
        tr:'光合再生:每回合回復 6% 體力', hint:'莖被割斷就吸不到水!用鐮刀', why:'植物靠莖把根吸的水送到葉子,莖一斷就沒力了。',
        q:{ q:'植物的「莖」主要負責什麼?', o:['運送水分和養分','用來吸收陽光製造養分','用來吸收土裡的水分','用來開花結出果實'], a:0, why:'根吸水、莖運送、葉子行光合作用、花負責繁殖。' },
        cx:'【植物族・光合再生】失衡之氣附在藤蔓上變成的魔物。植物被砍掉一截還能長回來,是因為莖和根裡有會分裂的「生長點」。' },
      { k:'hornet', n:'虎頭蜂兵', e:'🐝', race:'insect', tag:'fly', tool:'smoke', zone:'森林',
        bt:{ hp:22, atk:7, def:1, spd:8, crit:10, drop:{ shell:[2,4], item:'honey', p:0.5 }, d:'成群巡邏的大黃蜂,尾針很毒。' },   /* ★ v1.241.0 新手難度:森林是第一個會戰鬥的區域,這隻原本攻擊 9、暴擊 15% 是全森林最痛的一隻(比野豬還高),下修到與野豬/鐵甲蟲同級距(攻擊 7、暴擊 10%) */
        sk:{ t:'burn', n:'群蜂毒針', e:'🐝', p:40, cd:3, mul:0.55, dot:5, dur:2, tele:'嗡嗡聲越來越大,整群蜂在頭上盤旋!', hint:'全體被螫、之後 2 回合持續掉血;💨 煙燻智取可以讓蜂群安靜下來。' },
        tr:'群體警戒:速度快,常常先出手', hint:'蜂怕煙!用煙燻', why:'煙會蓋住蜂群傳遞警報的氣味,蜂就不會集體攻擊。',
        q:{ q:'在山上遇到虎頭蜂在頭上盤旋,最好的做法是?', o:['放低身體、慢慢離開','趕快揮手把牠們統統打走','原地大聲尖叫並且快速跑開','拿樹枝去戳旁邊的蜂窩'], a:0, why:'揮打和尖叫會刺激蜂群;穿淺色衣服、慢慢離開最安全。' },
        cx:'【蟲族・群體警戒】台灣的虎頭蜂秋天最兇。蜂群靠「費洛蒙」氣味溝通,一隻被打,整群都會衝過來。' },
      /* ── 🌾 草原 ── */
      { k:'mantis', n:'螳螂劍士', e:'🦗', race:'insect', tag:'', tool:'net', zone:'草原',
        bt:{ hp:24, atk:10, def:1, spd:8, crit:20, drop:{ shell:[2,4], item:'chitin', p:0.5 }, d:'躲在草叢裡的綠色劍士,一出手就是雙刀。' },
        sk:{ t:'charge', n:'雙鐮斬', e:'🗡', p:45, cd:2, mul:2.0, tele:'兩把鐮刀高高舉起,身體跟草葉一樣綠……', hint:'單體重擊;🥅 捕網智取可以罩住牠。' },
        tr:'保護色埋伏:暴擊率特別高', hint:'網眼比身體小,用捕網罩住', why:'網子的洞比牠的身體小,牠就鑽不出來。',
        q:{ q:'螳螂身體是綠色的,主要好處是?', o:['躲在草叢裡不容易被發現','綠色的身體可以幫牠吸收陽光','綠色的身體可以讓牠跑得更快','綠色的身體可以讓牠發出光亮'], a:0, why:'和環境顏色相近叫「保護色」,既能躲天敵也能埋伏獵物。' },
        cx:'【蟲族・保護色】螳螂是肉食性昆蟲,會吃掉害蟲,是農夫的好幫手;牠的前腳像鐮刀,上面有尖刺勾住獵物。' },
      { k:'mole', n:'鼴鼠土匪', e:'🐭', race:'beast', tag:'', tool:'gong', zone:'草原',
        bt:{ hp:26, atk:8, def:2, spd:5, crit:10, drop:{ shell:[2,5], item:'seed', p:0.5 }, d:'戴著破帽子在地底挖洞的小土匪,專偷種子。' },
        sk:{ t:'vanish', n:'鑽地', e:'🕳', p:40, cd:3, dur:2, missP:50, tele:'爪子飛快地挖土,身體鑽進地裡了!', hint:'躲在地底時攻擊有一半會落空;🔔 銅鑼的振動會把牠嚇出來。' },
        tr:'地底潛行:躲起來時很難打中', hint:'靠振動感覺外面!敲鑼', why:'鼴鼠眼睛幾乎看不見,靠感覺地面的振動找路和躲避危險。',
        q:{ q:'鼴鼠住在地底,牠的前腳最適合做什麼?', o:['挖土','游泳','飛行','爬樹'], a:0, why:'身體構造會配合生活環境:鼴鼠的前腳又寬又有力,像兩把鏟子。' },
        cx:'【獸族・地底潛行】台灣鼴鼠住在中高海拔的土裡,吃蚯蚓;眼睛退化很小,但對振動非常敏感。' },
      /* ── 🏞 溪流 ── */
      { k:'mittencrab', n:'毛蟹武士', e:'🦀', race:'aquatic', tag:'hard', tool:'bait', zone:'溪流',
        bt:{ hp:32, atk:8, def:3, spd:4, crit:10, drop:{ shell:[2,5], item:'chitin', p:0.6 }, d:'鉗子上長著毛的溪流武士,殼超硬。' },
        sk:{ t:'harden', n:'舉鉗防禦', e:'🛡', p:40, cd:3, dur:2, defMul:2.2, tele:'兩隻大鉗子交叉擋在身前……', hint:'防禦大增 2 回合;🍖 誘餌能把牠的注意力引開。' },
        tr:'甲殼護身:防禦力高', hint:'牠忍不住食物的味道!丟誘餌', why:'毛蟹是雜食性,聞到食物會先去吃,就不擋你了。',
        q:{ q:'毛蟹秋天會從溪流游到哪裡產卵?', o:['河口和海裡','游到高山上的湖泊','爬到森林裡的樹上','鑽到洞窟裡的岩縫'], a:0, why:'台灣絨螯蟹(毛蟹)要到河口的鹹水區產卵,溪流中間蓋太多攔沙壩會擋住牠們的路。' },
        cx:'【水族・甲殼護身】台灣絨螯蟹,鉗子上有像毛的絨毛;螃蟹的殼是外骨骼,長大時要「脫殼」換一件新的。' },
      { k:'leech', n:'水蛭精', e:'🪱', race:'soft', tag:'soft', tool:'salt', zone:'溪流',
        bt:{ hp:22, atk:7, def:0, spd:5, crit:5, regenP:4, drop:{ shell:[1,3], item:'gel', p:0.6 }, d:'黏在石頭上的吸血怪,吸飽就變胖。' },
        sk:{ t:'drain', n:'吸血', e:'🩸', p:50, cd:2, mul:1.2, drainP:60, tele:'身體一伸一縮,吸盤張開了……', hint:'吸回大量體力;🧂 鹽讓牠脫水鬆口。' },
        tr:'吸血再生:每回合回復 4% 體力', hint:'撒鹽!牠會脫水鬆口', why:'鹽把水從牠身體裡吸出來(滲透作用)。',
        q:{ q:'被水蛭吸住,為什麼不要硬扯?', o:['口器可能斷在傷口裡','用力扯會讓水蛭變得更大','用力扯水蛭會讓牠發出電','用力扯會讓牠馬上消失不見'], a:0, why:'硬扯容易留下口器造成感染;撒鹽或等牠吸飽自然脫落。' },
        cx:'【軟體族・吸血再生】水蛭屬於環節動物,前後都有吸盤;以前的醫生還用水蛭幫病人吸掉瘀血。' },
      /* ── 🪨 岩岸 ── */
      { k:'urchin', n:'海膽刺球', e:'🦔', race:'aquatic', tag:'hard', tool:'glove', zone:'岩岸',
        bt:{ hp:30, atk:8, def:4, spd:2, crit:5, drop:{ shell:[2,5], item:'shell', p:0.6 }, d:'全身長刺、滾來滾去的紫色刺球。' },
        sk:{ t:'quake', n:'刺針爆散', e:'📍', p:40, cd:3, mul:0.7, stunP:0, tele:'全身的刺豎起來,一根根在發抖……', hint:'全體受傷;🧤 厚手套可以把牠抓起來丟回海裡。' },
        tr:'尖刺裝甲:防禦力高、動作慢', hint:'戴厚手套抓它', why:'厚手套讓刺的壓力分散,不會刺進皮膚。',
        q:{ q:'海膽身上的刺主要用來?', o:['保護自己不被吃掉','幫助自己在海裡游得更快','讓自己在夜裡發出光亮','專門用來吸收海水的鹽分'], a:0, why:'刺是防禦用的;海膽靠管足慢慢移動,吃石頭上的藻類。' },
        cx:'【水族・尖刺裝甲】海膽和海星是親戚(棘皮動物)。海膽太多會把海藻吃光變成「海藻荒漠」,要靠天敵維持平衡。' },
      { k:'jelly', n:'僧帽水母靈', e:'🎐', race:'aquatic', tag:'soft', tool:'net', zone:'岩岸',
        bt:{ hp:24, atk:9, def:0, spd:4, crit:10, stunOnHitP:15, drop:{ shell:[2,4], item:'gel', p:0.5 }, d:'漂在浪花裡的藍色氣囊,觸手會麻人。' },
        sk:{ t:'petrify', n:'麻痺觸手', e:'⚡', p:40, cd:3, mul:0.7, stun:1, tele:'長長的藍色觸手在水面下漂過來……', hint:'被纏到會麻痺 1 回合;🥅 捕網可以隔開觸手撈起來。' },
        tr:'刺絲胞:普攻 15% 讓人麻痺', hint:'不要徒手碰!用網子撈', why:'觸手上的刺絲胞一碰就發射毒刺,隔著網子才安全。',
        q:{ q:'在海邊看到擱淺的藍色水母,應該?', o:['不要碰,告訴大人','用手把牠撿起來觀察','用腳把牠踩破聽聲音','拿回家放進魚缸飼養'], a:0, why:'水母死了刺絲胞還是會螫人,看到就遠離。' },
        cx:'【水族・刺絲胞】僧帽水母其實是很多小生物組成的群體;夏天台灣東北角和澎湖偶爾會漂上岸。' },
      /* ── 🏔 湖泊 ── */
      { k:'snakehead', n:'魚虎', e:'🐊', race:'aquatic', tag:'', tool:'bait', zone:'湖泊',
        bt:{ hp:30, atk:11, def:1, spd:6, crit:15, enrageAt:0.5, enrageMul:1.35, drop:{ shell:[3,5], item:'fish', p:0.6 }, d:'從外地來的大魚,把湖裡的小魚都吃光了。' },
        sk:{ t:'charge', n:'猛咬', e:'🦷', p:45, cd:2, mul:2.1, tele:'水面突然鼓起一個大浪,牙齒閃了一下!', hint:'單體重擊;🍖 誘餌能引牠上鉤。' },
        tr:'入侵者的狂暴:體力剩一半時攻擊 ×1.35', hint:'牠什麼都吃!丟誘餌', why:'魚虎非常貪吃,看到誘餌一定會咬。',
        q:{ q:'「外來入侵種」為什麼會破壞生態?', o:['沒有天敵、吃光本地生物','外來的生物長得太漂亮了','外來生物的身體會發出光','牠們只會吃人類丟的垃圾'], a:0, why:'入侵種在新環境沒有天敵,數量暴增,把原本的生物擠走或吃光。' },
        cx:'【水族・入侵者】小盾鱧(魚虎)不是台灣原生魚,被放生到日月潭等湖泊後吃掉大量本土魚蝦。不隨便放生,就是保護生態。' },
      { k:'mistfrog', n:'霧沼蛙', e:'🐸', race:'amphibian', tag:'soft', tool:'salt', zone:'湖泊',
        bt:{ hp:26, atk:8, def:1, spd:6, crit:10, regenP:3, drop:{ shell:[2,4], item:'gel', p:0.5 }, d:'躲在湖霧裡的大青蛙,舌頭又長又黏。' },
        sk:{ t:'sticky', n:'黏舌', e:'👅', p:45, cd:2, mul:1.1, slow:2, tele:'鼓起喉嚨,舌頭準備彈出來!', hint:'被黏住會變慢 2 回合;🧂 鹽讓牠的皮膚脫水。' },
        tr:'濕潤皮膚:每回合回復 3% 體力', hint:'牠的皮膚怕鹽', why:'青蛙靠濕潤的皮膚呼吸,碰到鹽會脫水。',
        q:{ q:'青蛙的皮膚為什麼要保持濕潤?', o:['皮膚也能幫忙呼吸','濕濕的皮膚比較好看','濕濕的皮膚比較不會痛','濕濕的皮膚可以發出電'], a:0, why:'兩生類的皮膚可以交換氧氣,乾掉就沒辦法呼吸。' },
        cx:'【兩棲族・濕潤皮膚】青蛙從蝌蚪長成青蛙叫「變態」。台灣有 30 多種蛙,莫氏樹蛙、台北樹蛙都是特有種。' },
      /* ── 🕳 洞窟 ── */
      { k:'cavespider', n:'盲眼穴蛛', e:'🕷', race:'insect', tag:'', tool:'torch', zone:'洞窟',
        bt:{ hp:26, atk:10, def:1, spd:7, crit:15, drop:{ shell:[3,5], item:'silk', p:0.6 }, d:'洞頂垂下來的白色大蜘蛛,眼睛已經退化。' },
        sk:{ t:'petrify', n:'蛛絲綑綁', e:'🕸', p:40, cd:3, mul:0.6, stun:1, tele:'屁股翹起來,銀白的絲線在空中飛舞……', hint:'被綁住 1 回合不能動;🔦 火把一燒,蛛絲就斷了。' },
        tr:'黑暗適應:速度快、暴擊高', hint:'蛛絲怕火!用火把', why:'蛛絲是蛋白質做的,遇到高溫就熔斷縮起來。',
        q:{ q:'蜘蛛是昆蟲嗎?', o:['不是,蜘蛛有八隻腳','是,蜘蛛就是一種昆蟲','是,因為蜘蛛也有翅膀','不是,蜘蛛其實是魚類'], a:0, why:'昆蟲六隻腳、身體分頭胸腹三段;蜘蛛八隻腳、身體兩段,屬於蛛形綱。' },
        cx:'【蟲族・黑暗適應】住在洞窟深處的生物,眼睛常常退化、身體變白,因為黑暗中用不到;蛛絲比同樣粗的鋼絲還韌。' },
      { k:'golem', n:'晶石魔像', e:'💠', race:'rock', tag:'hard', tool:'gong', zone:'洞窟',
        bt:{ hp:40, atk:9, def:5, spd:2, crit:5, drop:{ shell:[3,6], item:'crystal', p:0.35 }, d:'水晶簇聚成的人形,一步一步走得很重。' },
        sk:{ t:'harden', n:'晶體硬化', e:'💎', p:40, cd:3, dur:2, defMul:2.5, tele:'全身的水晶越來越亮、越來越密……', hint:'防禦大增 2 回合;🔔 銅鑼的振動會讓晶體裂開。' },
        tr:'結晶裝甲:防禦力最高、動作最慢', hint:'晶體怕振動!敲鑼', why:'結晶排列很規則,特定的振動會沿著排列面裂開。',
        q:{ q:'鹽、糖、水晶都會形成規則的形狀,這叫?', o:['結晶','溶解','蒸發','燃燒'], a:0, why:'物質的粒子整齊排列就會長成規則的「結晶」。' },
        cx:'【岩石族・結晶裝甲】石英(水晶)是地殼裡很常見的礦物;把鹽水慢慢曬乾,也能看到方方的鹽結晶。' },
      /* ── ⛰ 懸崖 ── */
      { k:'harpy', n:'風鳶妖', e:'🦅', race:'bird', tag:'fly', tool:'net', zone:'懸崖',
        bt:{ hp:26, atk:12, def:1, spd:10, crit:15, drop:{ shell:[3,6], item:'feather', p:0.7 }, d:'乘著上升氣流盤旋的大鳥,俯衝又快又猛。' },
        sk:{ t:'charge', n:'高空俯衝', e:'🦅', p:45, cd:2, mul:2.4, tele:'影子從頭頂掠過,越飛越高……要衝下來了!', hint:'單體超重擊!快用「!」閃避;🥅 捕網可以在牠俯衝時罩住。' },
        tr:'乘風:速度全島最快之一', hint:'衝下來的那一刻張網', why:'俯衝時來不及轉彎,網子擋在路線上就逃不掉。',
        q:{ q:'老鷹可以在天上盤旋很久不拍翅膀,是利用?', o:['上升的熱氣流','翅膀裡的小馬達','天上有看不見的線','一直憋氣不呼吸'], a:0, why:'地面曬熱後熱空氣上升,大鳥張開翅膀乘著上升氣流就能滑翔。' },
        cx:'【鳥族・乘風】台灣每年秋天在墾丁可以看到上萬隻灰面鵟鷹過境,牠們就是利用上升氣流一路南飛。' },
      { k:'rockslide', n:'落石魔', e:'🗿', race:'rock', tag:'hard', tool:'water', zone:'懸崖',
        bt:{ hp:38, atk:10, def:4, spd:2, crit:5, drop:{ shell:[3,5], item:'stone', p:0.7 }, d:'崖壁上鬆動的大石頭聚成的怪物。' },
        sk:{ t:'quake', n:'崩落', e:'🪨', p:40, cd:3, mul:0.8, stunP:25, tele:'崖壁開始掉小石子,轟隆隆……', hint:'全體受傷,可能被震暈;💧 潑冷水讓石頭熱脹冷縮裂開。' },
        tr:'岩石身軀:體力多、防禦高', hint:'曬熱的石頭潑冷水會裂', why:'岩石受熱膨脹、遇冷收縮,反覆變化就會裂開(風化)。',
        q:{ q:'山上的岩石為什麼會慢慢碎掉?', o:['風吹日曬雨淋的風化作用','岩石本身很怕吵鬧的聲音','岩石晚上會自己偷偷移動','岩石被月亮的光線照碎了'], a:0, why:'溫度變化、水、植物的根,都會讓岩石慢慢崩解,叫「風化」。' },
        cx:'【岩石族・岩石身軀】颱風和地震後山區常有落石;岩石風化成的碎屑再加上生物分解物,就變成土壤。' },
      /* ── 🌄 山谷 ── */
      { k:'pollen', n:'花粉精', e:'🌼', race:'plant', tag:'elem', tool:'water', zone:'山谷',
        bt:{ hp:24, atk:9, def:1, spd:7, crit:10, regenP:5, drop:{ shell:[3,5], item:'herb', p:0.5 }, d:'黃澄澄的花粉聚成的小精靈,一飄就一大片。' },
        sk:{ t:'vanish', n:'花粉迷霧', e:'🌫', p:40, cd:3, dur:2, missP:45, tele:'抖一抖身體,黃色的粉霧散開了……', hint:'看不清楚時攻擊常常落空;💧 灑水讓花粉沉下去。' },
        tr:'光合再生:每回合回復 5% 體力', hint:'花粉遇水就飄不起來', why:'花粉吸水變重,就從空氣中沉降下來。',
        q:{ q:'很多花長得鮮豔又香,主要是為了?', o:['吸引昆蟲幫忙傳粉','讓人類拿去做成香水','嚇跑想吃葉子的動物','讓花可以開得比較久'], a:0, why:'蜂、蝶採蜜時身上沾到花粉,帶到別朵花上完成授粉。' },
        cx:'【植物族・傳粉】花粉是植物的「精子細胞」容器。風媒花(稻子、松樹)花粉又輕又多,蟲媒花花粉黏黏的。' },
      { k:'stag', n:'鍬形蟲騎士', e:'🪲', race:'insect', tag:'hard', tool:'bait', zone:'山谷',
        bt:{ hp:34, atk:11, def:3, spd:4, crit:10, enrageAt:0.5, enrageMul:1.3, drop:{ shell:[3,6], item:'chitin', p:0.6 }, d:'頭上兩把大顎像騎士的長矛。' },
        sk:{ t:'charge', n:'大顎夾擊', e:'✂', p:45, cd:2, mul:2.2, tele:'大顎張到最開,前腳用力抓地!', hint:'單體重擊;🍖 誘餌(熟透的水果)能把牠引開。' },
        tr:'鬥志:體力剩一半時攻擊 ×1.3', hint:'牠愛吃樹液和爛水果', why:'鍬形蟲成蟲喝樹液和熟透的果汁,聞到甜味就會過去。',
        q:{ q:'鍬形蟲從卵到成蟲,中間要經過?', o:['幼蟲和蛹','變成蝌蚪再變成蟲','直接從卵裡跳出成蟲','先變成蝴蝶再變回來'], a:0, why:'卵→幼蟲→蛹→成蟲,叫「完全變態」;蝴蝶、甲蟲都是。' },
        cx:'【蟲族・鬥志】台灣有 50 多種鍬形蟲,幼蟲在朽木裡吃木頭長大好幾年,成蟲只活幾個月。' },
      /* ── 🗿 遺跡 ── */
      { k:'clockwork', n:'發條守衛', e:'⚙', race:'construct', tag:'hard', tool:'magnet', zone:'遺跡',
        bt:{ hp:40, atk:12, def:5, spd:4, crit:5, stunOnHitP:10, drop:{ shell:[4,7], item:'ore', p:0.5 }, d:'古人用銅鐵齒輪做的巡邏守衛,喀啦喀啦地走著。' },
        sk:{ t:'harden', n:'齒輪鎖定', e:'⚙', p:40, cd:3, dur:2, defMul:2.2, tele:'齒輪越轉越快,外殼一片片合起來……', hint:'防禦大增 2 回合;🧲 磁鐵把鐵齒輪吸住卡死。' },
        tr:'電擊重拳:普攻 10% 讓人麻痺', hint:'鐵做的齒輪!用磁鐵', why:'磁鐵吸住鐵齒輪,齒輪轉不動,機器就停了。',
        q:{ q:'齒輪一個接一個轉動,是在傳遞什麼?', o:['力和動作','電和光','聲音和熱','水和空氣'], a:0, why:'大齒輪帶小齒輪轉得快、小帶大轉得有力,腳踏車和時鐘都用齒輪傳動。' },
        cx:'【機關族・電擊重拳】古代的機械鐘靠發條儲存能量、齒輪傳遞動作;把彈性位能慢慢放出來,指針就一格一格走。' },
      { k:'wraith', n:'古代遊魂', e:'👻', race:'ghost', tag:'elem', tool:'mirror', zone:'遺跡',
        bt:{ hp:28, atk:13, def:1, spd:8, crit:15, drop:{ shell:[4,7], item:'relic', p:0.25 }, d:'在石柱間飄來飄去的藍色影子,手上提著燈籠。' },
        sk:{ t:'vanish', n:'穿牆', e:'🌀', p:40, cd:3, dur:2, missP:50, tele:'身體變得透明,飄進石柱裡……', hint:'看不見時攻擊一半會落空;🪞 鏡子把光反射過去逼它現形。' },
        tr:'虛影:攻擊力高、身體脆弱', hint:'用鏡子把光照過去', why:'鏡子把光反射到暗處,影子就藏不住了。',
        q:{ q:'潛望鏡能從低處看到高處,是利用?', o:['鏡子反射光','透鏡放大光','光會轉彎繞過牆','眼睛會變長'], a:0, why:'兩面斜放的鏡子把光反射兩次,就能「繞過」障礙物看東西。' },
        cx:'【幽魂族・虛影】遺跡的影子其實是失衡之氣聚成的。光沿直線前進,擋住就成影子;反射光能把暗處照亮。' },
      /* ── 🌋 火山 ── */
      { k:'salamander', n:'熔岩蠑螈', e:'🦎', race:'amphibian', tag:'elem', tool:'water', zone:'火山',
        bt:{ hp:36, atk:13, def:3, spd:5, crit:10, regenP:5, drop:{ shell:[4,8], item:'ash', p:0.6 }, d:'在岩漿邊爬來爬去的紅色蠑螈,尾巴還冒著火。' },
        sk:{ t:'burn', n:'熔岩噴吐', e:'🔥', p:40, cd:3, mul:0.65, dot:5, dur:2, tele:'嘴巴裡的火光越來越亮!', hint:'全體受傷再燒燙傷 2 回合;💧 潑水降溫。' },
        tr:'斷尾再生:每回合回復 5% 體力', hint:'潑水!降溫又隔絕空氣', why:'水帶走熱量,溫度降到燃點以下火就滅了。',
        q:{ q:'蠑螈斷掉的腳和尾巴可以?', o:['重新長回來','變成另一隻蠑螈','發出很大的聲音','直接變成石頭'], a:0, why:'蠑螈有很強的「再生」能力,連部分內臟都能長回來,科學家一直在研究。' },
        cx:'【兩棲族・斷尾再生】台灣有 5 種山椒魚(蠑螈的親戚),全部是住在高山冷水邊的特有種,是冰河時期留下來的「活化石」。' },
      { k:'ashcrow', n:'灰燼鴉', e:'🐦', race:'bird', tag:'fly', tool:'mirror', zone:'火山',
        bt:{ hp:28, atk:14, def:1, spd:9, crit:20, drop:{ shell:[4,8], item:'ash', p:0.5 }, d:'羽毛沾滿火山灰的大烏鴉,很聰明也很記仇。' },
        sk:{ t:'drain', n:'灰燼啄食', e:'🪶', p:45, cd:2, mul:1.4, drainP:40, tele:'呱——!盯著你的眼睛,翅膀張開了。', hint:'打中會吸回體力;🪞 鏡子的反光會嚇跑牠。' },
        tr:'聰明記仇:速度快、暴擊高', hint:'烏鴉怕閃閃的反光', why:'突然晃動的反光讓鳥以為有危險,農夫用反光帶趕鳥也是這個道理。',
        q:{ q:'火山灰落在土地上,很久以後會讓土壤?', o:['變得肥沃','變成沙漠','變成冰塊','變成金子'], a:0, why:'火山灰含有很多礦物質,風化後變成養分豐富的土壤。' },
        cx:'【鳥族・聰明記仇】烏鴉是很聰明的鳥,會用樹枝當工具、還記得對牠不好的人。台灣常見的是巨嘴鴉。' }
    ];
    var i, m, q;
    for(i = 0; i < L.length; i++){
      m = L[i];
      D.MONSTERS.push({ k:m.k, n:m.n, e:m.e, tool:m.tool, from:1, wild:true, race:m.race, tr:m.tr, hint:m.hint, why:m.why, q:m.q });
      D.MON_BT[m.k] = m.bt;
      D.MON_SKILL[m.k] = m.sk;
      D.MON_TAG_OF[m.k] = m.tag;
      D.MON_RACE_OF[m.k] = m.race;
      D.CODEX.push({ id:m.k, cat:'monster', n:m.n, e:m.e, img:'', where:m.zone + '(野外)', d:m.cx + '(怕:' + D.defTool(m.tool).e + D.defTool(m.tool).n + ')' });
    }
    /* 既有 9 種魔物補上種族與特性說明(圖鑑用) */
    q = { boar:'橫衝直撞', beetle:'鐵甲', slime:'黏滑', bat:'回聲定位', shadow:'怕光', ember:'燃燒', basilisk:'石化凝視', spark:'導電麻痺', guardian:'共振' };
    for(i = 0; i < D.CODEX.length; i++){
      m = D.CODEX[i];
      if(m.cat === 'monster' && q[m.id] && D.MON_RACE_OF[m.id]){ m.d = '【' + D.MON_RACES[D.MON_RACE_OF[m.id]].n + '・' + q[m.id] + '】' + m.d; m.where = m.where.replace('夜襲', '夜襲/野外'); }
    }
  })();
  D.CODEX_CATS[6].n = '魔物';
  (function(){
    var M = {
      forest:  ['boar','beetle','thornvine','hornet'],
      grass:   ['boar','slime','mantis','mole'],
      river:   ['slime','bat','mittencrab','leech'],
      rock:    ['beetle','slime','urchin','jelly'],
      lake:    ['slime','bat','snakehead','mistfrog'],
      cave:    ['bat','shadow','beetle','cavespider','golem'],
      cliff:   ['spark','harpy','rockslide'],   /* ★ v1.242.0 移除野豬(森林/草原已有),同步稍早 D.ENC.cliff.mons 的初始值 */
      valley:  ['ember','beetle','pollen','stag'],
      ruins:   ['shadow','basilisk','spark','clockwork','wraith'],
      volcano: ['ember','basilisk','salamander','ashcrow']
    }, z;
    for(z in M){ if(M.hasOwnProperty(z) && D.ENC[z]) D.ENC[z].mons = M[z]; }
  })();

  /* ── 🌙 v1.275.0 夜間模式(老師「荒島每天的 AP 使用超過 50% 時,背景會切換成夜間模式,同時將部分夜行性魔物改成只在夜間出現」)──
     D.NIGHT.apUsedPct = 夜間門檻:當日已用 AP ÷ 當日 AP 上限 **超過**這個比例就入夜(0.5 = 超過一半)。
       ⚠ 是「已用比例」不是「剩餘比例」,index 端單一出口 islIsNight() 只讀這一個值,老師日後想改成
         三分之一或七成只要改這裡一個數字,程式端一行都不必動。
     D.MON_NIGHT = 夜行性魔物名單(key → 1)。刻意做成**獨立一張表**而不是在每一隻魔物物件裡加 night:true:
       ① 20 種野外魔物是在檔尾 IIFE 用 D.MONSTERS.push() 組出來的,逐隻加欄位要改 8~10 個地方;
       ② 這張表一眼就能看完「有哪幾隻只在晚上出現」,老師要增減只改這一行。
     【規則】白天 = 只抽「不在本表內」的魔物;夜間 = 全部都可能抽到(夜行性魔物是「加碼」不是「取代」)。
     【已驗證】每一區在白天都至少還剩 2 種魔物可抽,不會出現「白天走進某區完全不遇敵」:
       森林 4/4、草原 3/4、溪流 2/4、岩岸 4/4、湖泊 2/4、洞窟 2/5、懸崖 3/3、山谷 3/4、遺跡 3/5、火山 4/4。
     【挑選依據】取真實世界本來就夜行/趨暗的物種與意象:夜蝠、影魔、鼴鼠、水蛭、蛙、穴蛛、鍬形蟲、遊魂。 */
  D.NIGHT = { apUsedPct: 0.5 };
  D.MON_NIGHT = { bat:1, shadow:1, mole:1, leech:1, mistfrog:1, cavespider:1, stag:1, wraith:1 };
  /* ── ✨ v1.275.0 夜間發光物件(老師裁定③「夜間時所有可發光的物件或寵物都要添加發光效果」)──
     分四類,對應畫面上四種東西:
       bld  = 營地設施(ISL.camp.slots[].bld,鍵同 D.BUILDINGS)
       deco = 營地裝飾(ISL.camp.deco[].id,鍵同 D.DECOS)
       pet  = 營地夥伴(ISL.pets[].k,鍵同 D.PETS)
       node = 野外資源點的 kind(islSpawnDaily 產生的 n.kind)
     index 端只有 islNightGlowIs(類別, 鍵) 一個出口,四個產生 HTML 的地方各問一次、掛上 .nglow;
     .nglow 白天也在 DOM 上但沒有任何樣式(CSS 有 .isl-night 前綴),所以日夜切換不必重畫任何一層。
     ⚠ 增減發光物件只要改這張表,不必動程式;鍵打錯只是「那一項不發光」,不會壞畫面。 */
  D.NIGHT_GLOW = {
    bld:  ['campfire', 'torch', 'tower'],                              /* 營火/火把=明火;瞭望台夜間點燈守夜 */
    deco: ['lamp', 'stonelamp', 'elamp', 'r_stonelamp', 'r_elamp'],    /* 路燈與兩件劇情分支燈具 */
    pet:  ['firefly'],                                                 /* 螢火蟲 */
    node: ['glow', 'crystal', 'mush']                                  /* 夜光植物/水晶礦/菇類(夜間會發微光) */
  };

  /* ── 七、🔨 生產製造材料與數量重新規劃 ──
     原則:①每一階段只用「那時候已經拿得到」的材料(依區域解鎖順序:沙灘 → 森林 → 草原/溪流 → 岩岸/湖泊 → 洞窟 → 懸崖/山谷 → 遺跡/火山)
           ②每一階段都加入「該階段新區域的招牌材料」,讓每一區都有去的理由
           ③魔物掉落的四種新素材(甲殼片/黏液膠/蛛絲/火山灰)各自接到 2~4 個配方,打怪有用途,但數量都不大,不打怪也能靠商店/多跑幾趟補
           ④前期門檻降低(第一天一定蓋得起營火與武器)、後期總量不膨脹(帆船木材 80→60)
     材料來源:甲殼片=螳螂劍士(草原)/毛蟹武士(溪流)/鍬形蟲騎士(山谷);黏液膠=黏泥怪(草原~湖泊)/水蛭精(溪流)/僧帽水母靈(岩岸)/霧沼蛙(湖泊);
               蛛絲=盲眼穴蛛(洞窟);火山灰=火精(山谷/火山)/熔岩蠑螈/灰燼鴉(火山)。 */
  (function(){
    var B = D.BUILDINGS, W, A, T, i;
    /* 建築(升級 = 基礎 × 目標等級) */
    B.campfire.cost = { wood:4, stone:3, fiber:2 };
    B.torch.cost    = { wood:2, fiber:2 };
    B.tent.cost     = { wood:8, fiber:6, leaf:4 };
    B.storage.cost  = { wood:12, stone:6 };
    B.bucket.cost   = { wood:6, fiber:3, leaf:3 };
    B.wall.cost     = { stone:8, wood:4 };
    B.farm.cost     = { wood:6, stone:3, fiber:3, seed:2 };
    B.bench.cost    = { wood:10, stone:6, fiber:4 };
    B.pen.cost      = { wood:10, fiber:6, leaf:3 };
    B.raft.cost     = { wood:14, fiber:8, gel:2 };
    B.tower.cost    = { wood:12, stone:6, fiber:4, feather:2 };
    B.canal.cost    = { stone:10, reed:6, gel:2 };
    B.ship.cost     = { wood:60, reed:20, silk:8, gel:6, ore:6, crystal:2 };
    B.ship.parts    = [ { k:'hull', n:'船身', need:'wood', hint:'密度比水小、又要夠硬,才浮得起來又撐得住', e:'🪵' },
                        { k:'sail', n:'船帆', need:'reed', hint:'編得密、又輕,才能兜住風', e:'🎋' },
                        { k:'rope', n:'帆索', need:'silk', hint:'蛛絲比同樣粗的鋼絲還韌,拉緊了帆才轉得動', e:'🕸' },
                        { k:'caulk', n:'填縫', need:'gel', hint:'黏液膠塞住木板的縫隙,水才滲不進來', e:'🧴' },
                        { k:'keel', n:'龍骨配重', need:'ore', hint:'又重又硬,放在船底才不會翻(重心要低)', e:'🟫' } ];
    B.raft.parts    = [ { k:'float', n:'浮筒', need:'wood', hint:'密度比水小才浮得起來', e:'🪵' },
                        { k:'tie', n:'綁繩', need:'fiber', hint:'把木頭一根根綁緊', e:'🌿' },
                        { k:'seal', n:'防水', need:'gel', hint:'黏液膠塗在接縫,木頭才不會吸水變重', e:'🧴' } ];
    D.CAMP_LV[2].cost = { wood:24, stone:12, fiber:8 };
    D.CAMP_LV[3].cost = { wood:40, stone:30, chitin:6, silk:4 }; D.CAMP_LV[3].tech = 10;
    /* 工具 */
    T = D.tool('basket');   T.cost = { reed:6, fiber:6 };
    T = D.tool('rod');      T.cost = { wood:4, fiber:4, shell:2 };
    T = D.tool('ironaxe');  T.cost = { ore:3, wood:3, chitin:1 }; T.parts[2] = { k:'bind', n:'護套', need:'chitin', hint:'甲殼片包住接頭,又硬又不怕磨', e:'🦀' };
    T = D.tool('ironpick'); T.cost = { ore:3, wood:3, chitin:1 }; T.parts[2] = { k:'bind', n:'護套', need:'chitin', hint:'甲殼片包住接頭,敲擊時不會鬆', e:'🦀' };
    /* 科技 */
    D.tech('torch').cost   = { wood:5, fiber:4, stone:2 };
    D.tech('pulley').cost  = { wood:10, fiber:6, stone:4, chitin:2 };
    D.tech('wheel').cost   = { wood:12, reed:6, stone:6, gel:3 };
    D.tech('circuit').cost = { ore:6, trash:6, crystal:2 };
    /* 武器(製作 cost / 每級升級基礎 up) */
    W = D.weapon('club');      W.cost = { wood:3, fiber:1 };             W.up = { wood:2, fiber:1 };
    W = D.weapon('stoneaxe');  W.cost = { stone:2, wood:2, fiber:2 };    W.up = { stone:2, wood:1, fiber:1 };
    W = D.weapon('spear');     W.cost = { wood:5, stone:2, chitin:1 };   W.up = { wood:2, stone:1, fiber:1 };
    W.parts[2] = { k:'bind', n:'槍尖套', need:'chitin', hint:'甲殼片包住槍尖接頭,刺進去才不會斷', e:'🦀' };
    W = D.weapon('bow');       W.cost = { wood:4, fiber:4, feather:3 };  W.up = { wood:2, fiber:2, feather:1 };
    W = D.weapon('hammer');    W.cost = { stone:6, wood:3, fiber:2 };    W.up = { stone:3, wood:1, fiber:1 };
    W = D.weapon('boomerang'); W.cost = { wood:5, shell:2, fiber:2 };    W.up = { wood:2, shell:1, fiber:1 };
    D.WEAPON_UP_TIER = [
      { to:4,  add:null,                          n:'基礎強化', d:'把原本的材料再補強一次就好。' },
      { to:8,  add:{ pebble:2, feather:1 },       n:'野外改良', d:'卵石配重、羽毛平衡,握感更好。' },
      { to:12, add:{ ore:2, chitin:2 },           n:'甲殼補強', d:'鐵礦加上魔物的甲殼片,硬度大幅提升。' },
      { to:16, add:{ crystal:1, silk:2 },         n:'工藝精修', d:'水晶配重、蛛絲纏柄,又準又韌。' },
      { to:20, add:{ relic:1, crystal:1, ash:2 }, n:'火山鍛造', d:'遺物的紋路加上火山灰淬火,只有走到島嶼最深處才做得出來。' }
    ];
    /* 防具 */
    A = D.armor('leafcloak');    A.cost = { leaf:4, fiber:3 };
    A = D.armor('reedvest');     A.cost = { reed:6, fiber:4 };
    A = D.armor('barkmail');     A.cost = { wood:8, leaf:4, fiber:4 };
    A = D.armor('shellplate');   A.cost = { shell:8, chitin:3, fiber:4 };
    A.parts[1] = { k:'frame', n:'甲殼骨架', need:'chitin', hint:'甲殼片又輕又硬,撐住貝殼不變形', e:'🦀' };
    A = D.armor('featherparka'); A.cost = { feather:10, reed:5, fiber:6 };
    A = D.armor('trashguard');   A.cost = { trash:10, gel:3, pebble:4 };
    A.parts[2] = { k:'tie', n:'黏合', need:'gel', hint:'黏液膠把甲片黏牢,又防水', e:'🧴' };
    A = D.armor('pebblescale');  A.cost = { pebble:12, chitin:4, silk:2 };
    A.parts[1] = { k:'back', n:'甲殼底板', need:'chitin', hint:'甲殼片當底,石鱗才有地方固定', e:'🦀' }; A.parts[2] = { k:'sew', n:'蛛絲串線', need:'silk', hint:'蛛絲又細又韌,串石鱗不會斷', e:'🕸' };
    A = D.armor('herbrobe');     A.cost = { herb:10, silk:4, leaf:4 };
    A.parts[1] = { k:'cloth', n:'蛛絲外衣', need:'silk', hint:'蛛絲織成的布又輕又透氣', e:'🕸' };
    A = D.armor('oremail');      A.cost = { ore:10, silk:3, wood:6 };
    A.parts[2] = { k:'link', n:'蛛絲串繩', need:'silk', hint:'每片都要串兩個孔才不會翻', e:'🕸' };
    A = D.armor('relicguard');   A.cost = { relic:2, crystal:3, ore:10, ash:4 };
    A.parts[3] = { k:'sew', n:'火山灰淬火', need:'ash', hint:'高溫加上火山灰讓鐵片更硬', e:'🌫' };
    /* 裝飾(小調整:前期更容易擺出第一件) */
    for(i = 0; i < D.DECOS.length; i++){
      if(D.DECOS[i].id === 'rug')    D.DECOS[i].cost = { fiber:5 };
      if(D.DECOS[i].id === 'chime')  D.DECOS[i].cost = { shell:4, fiber:1 };
      if(D.DECOS[i].id === 'table')  D.DECOS[i].cost = { wood:6 };
      if(D.DECOS[i].id === 'bed')    D.DECOS[i].cost = { wood:6, fiber:4, leaf:3 };
      if(D.DECOS[i].id === 'statue') D.DECOS[i].cost = { stone:10, shell:6, chitin:2 };
    }
    /* 商店補上新素材(給不想打怪、或運氣不好的學生一條補貨的路) */
    D.SHOP.buy.splice(7, 0,
      { id:'gel2',    n:'黏液膠 ×2', e:'🧴', price:{shell:10}, needZone:'river', give:{item:'gel', q:1, n:2},    d:'阿獺從溪邊撿的黏液,曬乾就能當膠用。' },
      { id:'chitin2', n:'甲殼片 ×2', e:'🦀', price:{shell:10}, needZone:'grass', give:{item:'chitin', q:1, n:2}, d:'螃蟹和甲蟲脫下來的殼,又輕又硬。' },
      { id:'silk2',   n:'蛛絲 ×2',   e:'🕸', price:{shell:16}, needZone:'cave',  give:{item:'silk', q:1, n:2},   d:'洞窟入口收集的蛛絲,纏成一小捆。' });
  })();

  D.LOG.unshift({ v: 'v1.234.0', d: '2026-09-17', items: [
    '📜 全新主線任務:從「序章・漂流者」到「第五章・回家的帆」,點上方 📜 就知道下一步要做什麼、要去哪裡。',
    '🔀 劇情分支:面海或背山、保育或開發、共存或守護、讓電之心沉睡或點亮營地——你的選擇會改變島嶼和營地的樣子。',
    '👾 20 種新魔物:棘藤妖、虎頭蜂兵、毛蟹武士、晶石魔像、發條守衛……每一區都有不同種族和特性的新對手。',
    '🔨 材料重新規劃:前期更容易蓋出營火和武器;魔物會掉甲殼片、黏液膠、蛛絲、火山灰,拿來做裝備和帆船。'
  ] });
  D.LOG.unshift({ v: 'v1.235.0', d: '2026-09-17', items: [
    '🔄 修好「按了更新沒反應」:更新有時候按下去卡住不動,現在會自動多試一次,還是不行會提醒你重開 App。'
  ] });
  D.LOG.unshift({ v: 'v1.236.0', d: '2026-09-17', items: [
    '💇 修好頭髮走路時會突然跳一下的問題(妹妹頭單馬尾、長直髮這兩款):現在晃動起來更自然了。'
  ] });
  D.LOG.unshift({ v: 'v1.237.0', d: '2026-09-17', items: [
    '🏃 修好跑步、跳躍時人物會突然變小的問題。',
    '🦘 跳躍的高度和距離都提升了,能跳得更高、跳得更遠!',
    '📦 採集結算的「繼續」按鈕搬到視窗右下角,不會再擋住經驗值的訊息。'
  ] });
  D.LOG.unshift({ v: 'v1.238.0', d: '2026-09-17', items: [
    '🔲 選單按鈕全部改成方形大圖示,圖片和文字填滿整顆按鈕,看起來更清楚。',
    '🪟 按鈕變方形後,選單視窗改成剛好貼合按鈕大小,不會再有一大片用不到的空白背景。',
    '🏕 營地設施下方的黑色陰影拿掉了,圖示更乾淨。'
  ] });
  D.LOG.unshift({ v: 'v1.239.0', d: '2026-09-17', items: [
    '👑 頭目一覽改成跟夥伴圖鑑一樣的卡片畫面,更好看也更好認。',
    '🏃 修好營地角色偶爾會卡在奔跑速度回不去的問題。',
    '🐾 寵物能力視窗的 HP/攻擊/防禦/速度數字放大了,看得更清楚。'
  ] });

  /* ★ v1.240.0 預先登記「新內容」圖鍵(全部選配,沒上傳自動退回 emoji;上傳同名檔立即生效,新檔名不必 bump MG_IMG_VER)
     ①20 種野外新魔物戰鬥立繪 5 態 ②9 種基本魔物補 skill 態 ③4 種魔物素材 ④8 件劇情分支裝飾 */
  (function(){
    var st = ['idle','atk','hit','stun','down'], i, j, m, a = D.MONSTERS || [];
    for(i = 0; i < a.length; i++){ m = a[i]; if(!m || !m.wild) continue; for(j = 0; j < st.length; j++){ if(!D.IMG['bt_m_' + m.k + '_' + st[j]]) D.IMG['bt_m_' + m.k + '_' + st[j]] = 'island_bt_m_' + m.k + '_' + st[j] + '.png'; } }
    var base = ['boar','beetle','slime','bat','shadow','ember','basilisk','spark','guardian'];
    for(i = 0; i < base.length; i++){ if(!D.IMG['bt_m_' + base[i] + '_skill']) D.IMG['bt_m_' + base[i] + '_skill'] = 'island_bt_m_' + base[i] + '_skill.png'; }
    var res = ['chitin','silk','gel','ash'];
    for(i = 0; i < res.length; i++){ if(!D.IMG['res_' + res[i]]) D.IMG['res_' + res[i]] = 'island_res_' + res[i] + '.png'; }
    var dk = ['r_buoy','r_woodpile','r_sapling','r_lumber','r_petbed','r_banner','r_stonelamp','r_elamp'];
    for(i = 0; i < dk.length; i++){ if(!D.IMG['deco_' + dk[i]]) D.IMG['deco_' + dk[i]] = 'island_deco_' + dk[i] + '.png'; }
  })();

  /* ★ v1.240.0 戰鬥特效表(老師「從現有GIF特效和音效找到適合的給所有角色」)。GIF=repo 根目錄檔名、s=index 的 <audio id>;只改這張表就能換特效 */
  D.BT_FX = {"crit": {"t": "金色閃光炸開.gif"}, "weapon": {"fist": {"t": "點擊星星.gif", "s": "sfx-punch", "v": 0.35}, "club": {"t": "煙霧爆開.gif", "tz": 0.9}, "stoneaxe": {"t": "斬擊.gif", "s": "sfx-slash", "v": 0.4}, "spear": {"t": "刀光.gif"}, "bow": {"t": "閃亮.gif", "tz": 0.9}, "hammer": {"t": "護盾碎石.gif", "s": "sfx-crack", "v": 0.4}, "boomerang": {"t": "龍捲風.gif", "tz": 0.8}}, "act": {"bow_volley": {"c": "集氣.gif", "t": "流星箭雨.gif", "s": "sfx-rapidfire-gun", "v": 0.45}, "club_smash": {"c": "聚氣.gif", "t": "三道地裂.gif", "s": "sfx-earthquake", "v": 0.45}, "spear_combo": {"c": "集中效果線.gif", "t": "劍神連斬.gif", "s": "sfx-quad", "v": 0.45}, "hammer_quake": {"c": "聚氣.gif", "t": "爆炸地裂.gif", "s": "sfx-pharaoh-burst", "v": 0.45}, "boom_dance": {"c": "集中效果線.gif", "t": "龍捲風.gif", "s": "sfx-tengu-strike", "v": 0.45}}, "petCmd": {"guard": {"c": "最後之盾.gif", "s": "sfx-shield2"}, "reviveherb": {"c": "神樹恩澤.gif", "s": "sfx-pray"}, "dive": {"c": "集中效果線.gif", "t": "神威風獵.gif", "s": "sfx-wing"}, "sandwind": {"c": "龍捲風.gif", "t": "龍捲風.gif", "tz": 0.8, "s": "sfx-tengu-strike"}, "doubleclaw": {"t": "斬擊.gif", "s": "sfx-slash"}, "flockrush": {"c": "花瓣飛起.gif", "t": "飛劍擊地.gif", "s": "sfx-wing"}, "talondive": {"t": "迅雷不及掩耳的攻擊.gif", "s": "sfx-wing"}, "curlguard": {"c": "護盾碎石.gif", "s": "sfx-guard"}, "shellwall": {"c": "最後之盾.gif", "s": "sfx-shield2"}, "clawtaunt": {"c": "被嘲諷.gif", "s": "sfx-roar", "v": 0.35}, "dewmist": {"c": "水波漣漪.gif", "s": "sfx-heal"}, "glowlight": {"c": "持續神聖光芒.gif", "s": "sfx-goddess"}, "clearstream": {"c": "泡泡升起.gif", "s": "sfx-heal"}, "throwstone": {"t": "煙霧爆開.gif", "s": "sfx-punch"}, "sweepbill": {"c": "漣漪.gif", "t": "無盡長眠.gif", "tz": 0.8, "s": "sfx-cleopatra-burst", "v": 0.35}, "drumecho": {"c": "音符爆炸攻擊.gif", "t": "舞動音符.gif", "s": "sfx-imprison-burst"}}, "petAtk": {"gull": {"t": "點擊星星.gif"}, "bear": {"t": "斬擊.gif"}, "deer": {"t": "點擊星星.gif"}, "owl": {"t": "神威風獵.gif", "tz": 0.7}, "leopardcat": {"t": "斬擊.gif", "tz": 0.8}, "bluemagpie": {"t": "神威風獵.gif", "tz": 0.7}, "eagle": {"t": "斬擊.gif"}, "pangolin": {"t": "護盾碎石.gif", "tz": 0.7}, "turtle": {"t": "水波漣漪.gif", "tz": 0.7}, "coconutcrab": {"t": "斬擊.gif", "tz": 0.8}, "treefrog": {"t": "泡泡升起.gif", "tz": 0.7}, "firefly": {"t": "閃亮.gif", "tz": 0.7}, "salmon": {"t": "水球攻擊.gif", "tz": 0.7}, "macaque": {"t": "煙霧爆開.gif", "tz": 0.7}, "spoonbill": {"t": "漣漪.gif", "tz": 0.7}, "barbet": {"t": "舞動音符.gif", "tz": 0.7}, "def": {"t": "點擊星星.gif"}}, "monRace": {"boar": "beast", "beetle": "insect", "slime": "soft", "bat": "beast", "shadow": "ghost", "ember": "elem", "basilisk": "reptile", "spark": "elem", "guardian": "rock", "boarking": "beast", "locustking": "insect", "mudking": "soft", "crabking": "aquatic", "batqueen": "beast", "abyssshadow": "ghost", "thunderbird": "bird", "magmabeetle": "insect", "gorgonqueen": "reptile", "lavacolossus": "rock"}, "race": {"beast": {"t": "斬擊.gif"}, "insect": {"t": "刀光.gif", "tz": 0.8}, "aquatic": {"t": "水球攻擊.gif"}, "amphibian": {"t": "泡泡升起.gif"}, "reptile": {"t": "斬擊.gif", "tz": 0.9}, "bird": {"t": "神威風獵.gif", "s": "sfx-wing", "v": 0.35}, "soft": {"t": "泡泡升起.gif"}, "plant": {"t": "藤蔓攻擊.gif", "s": "sfx-vine", "v": 0.35}, "rock": {"t": "護盾碎石.gif", "s": "sfx-crack", "v": 0.35}, "elem": {"t": "火焰.gif"}, "ghost": {"t": "紫光籠罩吸收.gif", "s": "sfx-darkness", "v": 0.35}, "construct": {"t": "科幻變化.gif", "s": "sfx-vine", "v": 0.35}}, "mon": {"spark": {"t": "天雷.gif", "s": "sfx-thunder", "v": 0.35}, "thunderbird": {"t": "天雷.gif", "s": "sfx-thunder", "v": 0.35}, "ember": {"t": "火焰.gif", "s": "sfx-blast", "v": 0.3}, "salamander": {"t": "火焰.gif", "s": "sfx-blast", "v": 0.3}, "magmabeetle": {"t": "火焰.gif", "s": "sfx-blast", "v": 0.3}, "lavacolossus": {"t": "地火爆炸.gif", "s": "sfx-blast", "v": 0.35}, "hornet": {"t": "刀光.gif", "tz": 0.7}, "jelly": {"t": "天雷.gif", "tz": 0.8}, "clockwork": {"t": "科幻變化.gif", "s": "sfx-thunder", "v": 0.3}}, "monSkill": {"charge": {"c": "集中效果線.gif", "t": "爆炸煙霧2.gif", "s": "sfx-roar", "v": 0.4}, "harden": {"c": "最後之盾.gif", "s": "sfx-guard"}, "sticky": {"t": "禁錮.gif", "s": "sfx-imprison-burst"}, "drain": {"t": "紫光籠罩吸收.gif", "s": "sfx-youyou-burst"}, "vanish": {"c": "漩渦.gif", "s": "sfx-darkness"}, "burn": {"c": "烈焰爆發.gif", "t": "火焰.gif", "s": "sfx-blast"}, "petrify": {"c": "萬鏡映虛獄.gif", "t": "禁錮.gif", "s": "sfx-imprison-burst"}, "chain": {"c": "怒雷狂襲.gif", "t": "天雷.gif", "s": "sfx-thunder-fury"}, "quake": {"c": "爆炸地裂.gif", "t": "三道地裂.gif", "s": "sfx-earthquake"}, "aoe": {"c": "烈焰爆發.gif", "t": "爆炸煙霧2.gif", "s": "sfx-bomb-explode"}, "multi": {"t": "刀光.gif", "s": "sfx-quad"}, "summon": {"c": "召喚.gif", "s": "sfx-summon-smoke"}, "heal": {"c": "治療特效.gif", "s": "sfx-heal"}, "blind": {"c": "禍世邪魅.gif", "s": "sfx-darkness"}, "strip": {"c": "秋天楓葉飄落.gif", "s": "sfx-powerdown"}, "ult": {"c": "毀滅禁咒.gif", "t": "地火爆炸.gif", "s": "sfx-pharaoh-burst", "v": 0.5}}, "bossUlt": {"boarking": {"c": "聚氣.gif", "t": "玉山崩天裂.gif", "s": "sfx-earthquake", "v": 0.5}, "locustking": {"c": "動物大軍.gif", "t": "刀光.gif", "s": "sfx-quad", "v": 0.5}, "mudking": {"c": "深海大漩渦.gif", "t": "水龍攻擊.gif", "s": "sfx-cleopatra-burst", "v": 0.5}, "crabking": {"c": "聚氣.gif", "t": "爆炸地裂.gif", "s": "sfx-pharaoh-burst", "v": 0.5}, "batqueen": {"c": "鬼王饗宴.gif", "t": "紫光籠罩吸收.gif", "s": "sfx-youyou-burst", "v": 0.5}, "abyssshadow": {"c": "永恆藍染詛咒.gif", "t": "死亡宣告.gif", "s": "sfx-darkness", "v": 0.5}, "thunderbird": {"c": "怒雷狂襲.gif", "t": "天雷龍衝擊.gif", "s": "sfx-thunder-fury", "v": 0.5}, "magmabeetle": {"c": "烈焰爆發.gif", "t": "火雨.gif", "s": "sfx-blast", "v": 0.5}, "gorgonqueen": {"c": "萬鏡映虛獄.gif", "t": "禁錮.gif", "s": "sfx-imprison-burst", "v": 0.5}, "lavacolossus": {"c": "魔尊覺醒.gif", "t": "地火爆炸.gif", "s": "sfx-pharaoh-burst", "v": 0.55}}, "ev": {"guard": {"c": "最後之盾.gif", "cz": 0.9}, "dodge": {"c": "閃亮.gif", "s": "sfx-dodge2", "v": 0.35}, "outwit": {"c": "元素智慧.gif", "t": "真理之門.gif", "tz": 0.9, "s": "sfx-knowledge", "v": 0.4}, "heal": {"c": "治療特效.gif"}, "win": {"c": "彩色星星.gif", "cz": 1.3, "s": "sfx-fanfare", "v": 0.35}, "lose": {"c": "暈眩.gif", "s": "sfx-lose", "v": 0.4}, "monDown": {"c": "煙霧爆開.gif", "cz": 0.8}, "bossDown": {"c": "金色光輝爆散.gif", "cz": 1.4, "s": "sfx-bossdown", "v": 0.5}, "bossIntro": {"c": "魔尊覺醒.gif", "cz": 1.3, "s": "sfx-dragon", "v": 0.5}, "bossPhase": {"c": "魔尊覺醒.gif", "cz": 1.2, "s": "sfx-dragon", "v": 0.45}, "bossBreak": {"c": "護盾碎石.gif", "cz": 1.2, "s": "sfx-crack", "v": 0.5}, "ultCharge": {"c": "集氣.gif", "cz": 1.2, "s": "sfx-charge", "v": 0.45}}};
  D.LOG.unshift({ v: 'v1.240.0', d: '2026-09-18', items: [
    '⚔ 主角的戰鬥動作圖換上新的整套動作,連放絕招、防禦、勝利都有專屬動作。',
    '✨ 每種武器、絕招、夥伴技能、魔物和頭目的招式都有自己的特效和音效,戰鬥更熱鬧!',
    '🔲 選單按鈕全部改成大大的正方形圖示,名稱放在下面,更好按也更好認。',
    '🚶 營地走路恢復正常速度,不會再一下子衝過去;跳躍會真的跳起來,頭上奇怪的碎片也清掉了。',
    '🌟 天賦星盤改成全螢幕,直接按住拖曳就能移動查看;快速跳到放左邊、縮放放右下。'
  ] });
  /* ⚠ D.LOG 是 unshift(每次插到陣列最前面)⇒ 寫在原始碼「最後面」的那一筆才會排在最前面(見 v1.235.0 那次踩到的坑);新版一律加在這裡、加在所有舊 unshift 的下面。 */
  D.LOG.unshift({ v: 'v1.241.0', d: '2026-09-18', items: [
    '💇 妹妹頭單馬尾、雙馬尾、長直髮的頭髮不會再跳來跳去,跟高馬尾一樣穩穩貼在頭上了。',
    '🌲 森林的小怪變溫和了!剛上島不會再被一下打掉四分之一的血,越後面的地圖才會越難。',
    '🕊 海鷗小白變成治療型夥伴:每回合會幫血最少的隊友回 10% 體力。',
    '🐻 台灣黑熊改成「挺身而出」:血越滿越會被小怪盯上,而且受到的傷害通通少 30%。',
    '🏃 跑步動作看起來更有在跑了;點地板走路也不會再一直發出點擊聲。',
    '📦 完整下載過的圖片音樂被瀏覽器清掉時,現在會在背景自己補回來,不用整包重下載。',
    '👍 採集完成的「繼續」按鈕移到視窗外面了,不會再蓋住經驗值那一行字。',
    '🔇 打輸的音樂會在回到營地時停下來,不會一直放到你在營地走來走去。',
    '📋 營地右邊的五顆大選單不用再往下捲,一眼就看得到「休息」了。',
    '👆 營地和探索裡的按鈕按一下就會打開了,不用再連點好幾次。'
  ] });
  D.LOG.unshift({ v: 'v1.242.0', d: '2026-09-18', items: [
    '🕊 海鷗小白技能改成「海風祝禱」:讓敵人變得比較打不中(全體命中率下降),同時幫全隊回一些體力。',
    '⚔ 森林之外的怪物,等級越高攻擊力成長得比之前緩和一些,後期打起來不會突然變得非常難。',
    '🐾 16 隻夥伴升級時體力與防禦的成長也一起調整,讓牠們跟怪物的成長腳步更貼近。',
    '🏔 懸崖的野豬移到別的地方去了,雷精的攻擊力也調降了一些。'
  ] });
  /* ★ v1.245.0 老師「守墓石像位於遺跡地下層深處,重新設計成最強大的 BOSS,但暫不開放」—
     格式與 D.BOSSES 完全相同(hp/def/atk/tool/weakWp/skills/p2/p3/ult/core),等地下層開放時把它掛進 islDgEncounter 的 boss 分支
     (mine.boss 格式)即可,現在不會被任何程式讀到。定位:全島最強(Lv55,高於火山巨像 48),三階段,必殺「萬鈞共振」。 */
  D.BOSSES_HIDDEN = {
    guardian: { k:'guardian', n:'守墓石像・不朽之王', e:'🗿', zone:'ruins', lv:55, order:11, hp:140, def:7, atk:24 * 2.4, tool:'gong', weakWp:'hammer', weakPets:['barbet'],
      tags:['rock'], skills:[
        { t:'quake', n:'碎地重踏', mul:1.4, all:1, tele:'石像抬起巨足,地面裂開——全隊都會受傷!', hint:'用「防禦」或讓坦克型夥伴嘲諷' },
        { t:'petrify', n:'石化凝視', stunP:60, dur:1, tele:'石像的雙眼亮起灰光……被看到會石化一回合!', hint:'讓五色鳥封招,或搶在牠放出前削韌' } ],
      p2:{ at:0.5, atkMul:1.25, defMul:0.8, summon:{ k:'clockwork', n:2 }, text:'石像的裂縫裡爬出發條守衛!' },
      p3:{ at:0.25, atkMul:1.5, spdMul:1.3, text:'石像全身發出共振的嗡鳴,每一步都震得洞窟落石!' },
      ult:{ n:'萬鈞共振', every:4, cd:2, mul:2.6, cover:0.15, hint:'共振!敲鑼——用相同頻率的振動抵銷它', qs:[
        { q:'兩個相同頻率的振動疊在一起,可能發生什麼?', o:['互相抵銷或互相加強(干涉)','振動會全部直接消失不見','兩個振動會變成一道光線','兩個振動彼此完全沒有關係'], a:0, why:'同頻率的振動可以互相加強,也可以互相抵銷,這叫干涉。' },
        { q:'為什麼軍隊過橋時不能齊步走?', o:['怕引起橋的共振','怕腳步聲太吵鬧','怕大家走得太快','怕橋面會變得濕滑'], a:0, why:'齊步的頻率若和橋一樣,共振會讓橋劇烈搖晃。' } ] },
      core:'boss_guardcore', reward:{ firstPts:4, shell:[60, 20] },
      lore:'古人建造遺跡時,把守護的意志灌進了這座石像。它不是敵人——它只是還在等待,等一個能證明自己懂得「平衡」的人。' }
  };

  D.LOG.unshift({ v: 'v1.243.0', d: '2026-09-18', items: [
    '🛡 穿山甲、綠蠵龜、椰子蟹三隻坦克型夥伴的天賦大幅增強,減傷幅度都提升到 40~60%,綠蠵龜還多了每回合自癒。',
    '🦌 梅花鹿天賦改成每回合自動幫隊伍解除一個不良狀態,並恢復全隊 8% 體力。',
    '✨ 螢火蟲、櫻花鉤吻鮭兩招治療型技能大幅提升(螢火蟲全隊回 30%;鮭魚改成連續 3 回合每回合回 15%+加速),冷卻時間也一起拉長。',
    '🎯 攻擊型、控場型夥伴的技能冷卻做了微調,讓每一隻在探險和頭目戰裡都有自己專屬、別隻取代不了的用法。'
  ] });
  D.LOG.unshift({ v: 'v1.244.0', d: '2026-09-18', items: [
    '🕹 營地左下角多了一顆小方向盤,拖著它就能帶主角在營地走動(鍵盤、點地板走路都還在)。',
    '🔗 好友面板新增「連結大對抗好友」:一鍵把大對抗和荒島兩邊的好友合併,好友名字旁邊也會顯示 🟢 在線 / 🟡 剛離開 / ⚫ 離線。',
    '👋 探險編組選好友改成「邀請協助」:好友會用他島上的實力來當你的隊友 12 小時,同一位好友之後要休息 12 小時才能再邀。',
    '🎨 換造型正式開放給所有人!每 1 小時可以換 1 次,換完好友馬上看得到你的新造型。',
    '👍 品質小遊戲結算的「繼續」按鈕移到右邊,而且點畫面任何地方都可以直接關閉。'
  ] });
  D.LOG.unshift({ v: 'v1.245.0', d: '2026-09-18', items: [
    '🐾 夜襲時營地的夥伴會出來幫忙守營火(最多 3 隻)!長按夥伴可以拖到想守的地方,擋住經過的魔物 3 秒,之後夥伴會暈 5 秒——主要還是要靠你自己趕走魔物喔。',
    '📜 主線新增第六~八章:造好帆船之後,火山口出現「時間倒轉之貝」,兩次重大抉擇會真的改變島的樣子(火山爆發或沉睡、森林大火或復育、海水倒灌成濕地、洞窟崩塌露出深層通道)。',
    '🕳 遺跡地下層暫時封閉整修,第四章不再需要通關地下層;守墓石像正在變成全島最強的頭目,之後再開放。'
  ] });
  D.LOG.unshift({ v: 'v1.246.0', d: '2026-09-18', items: [
    '⛵ 帆船造好之後,主線會顯示「敬請期待」——接下來的「時間倒轉之貝」還在準備中,老師確認沒問題後就會開放。'
  ] });
  D.LOG.unshift({ v: 'v1.253.0', d: '2026-09-18', items: [
    '🐚 沙灘新增專屬的貝殼堆資源點,每天都會重新長出來,不用再靠運氣亂撿。'
  ] });
  D.LOG.unshift({ v: 'v1.257.0', d: '2026-09-18', items: [
    '🐾 營地裡的寵物現在會顯示真正的走路和睡覺圖片了。'
  ] });
  /* ══════════════════════════════════════════════════════════════════════════
   * ★ v1.261.0(2026-09-18・老師看圖「底部的 吃 指令改成 道具,可打開治療、攻擊、輔助等道具欄並使用;
   *   新增各種材料可以在戰鬥中直接拿來吃(治療、解狀態、附加有利狀態、復活…)、丟敵人(造成傷害和不利狀態)」)
   *   D.BT_ITEMS = 物品 id → 戰鬥中的用法。只有登記在這張表的物品才會出現在戰鬥「🎒 道具」欄。
   *   欄位:c = 分頁(heal 治療/atk 攻擊/sup 輔助);
   *        t = 對象(f 友方一位/fa 友方全體/fd 倒下的夥伴/e 敵方一隻/ea 敵方全體);
   *        hpP 回復最大體力 %、ap 主角 ⚡(只有吃的人是主角才加)、cure 解除不利狀態數(99=全部)、revive 復活回到 % 體力、
   *        regen 全隊每回合回 %(dur 回合)、immune 全隊免疫(dur 回合)、buff{atkUpP/defUpP/spdUpP} 全隊增益(dur 回合)、shieldP 護盾 %;
   *        mul 丟出去的威力(= 主角攻擊 × mul,吃對方防禦)、hits 段數、stunP 暈眩機率(頭目減半)、bleed 流血層、burnT 燒燙傷回合、
   *        deb{hitDownP/spdDownP} 敵方全體減益(dur 回合)、risk{p,hpP,txt} 有機率吃壞肚子;tip = 一句生活/自然小知識。
   *   ⚠ 效果說明文字由 index 端 islBtItemFxText() 依欄位自動產生——顯示跟實作永遠同一份,不會一邊改了另一邊忘記改。
   *   ⚠ 劇情/任務物品(時間倒轉之貝、遺物、頭目核心)刻意不登記,避免學生在戰鬥中誤丟。
   *   ⚠ 品質★★/★★★ 的物品:回復量與威力 ×1.2/×1.5(與營地吃料理同一套倍率)。
   * ══════════════════════════════════════════════════════════════════════════ */
  D.BT_ITEM_CATS = [
    { k:'heal', n:'治療', e:'💚' },
    { k:'atk',  n:'攻擊', e:'💥' },
    { k:'sup',  n:'輔助', e:'✨' }
  ];
  D.BT_ITEMS = {
    /* ── 💚 治療:吃下去 ── */
    berry:        { c:'heal', t:'f',  hpP:12,                           tip:'酸酸甜甜,補充水分和糖分。' },
    mushroom:     { c:'heal', t:'f',  hpP:14, risk:{ p:25, hpP:-6, txt:'野菇認不準,肚子痛!' }, tip:'野外的菇類很難分辨,亂吃有風險。' },
    milk:         { c:'heal', t:'f',  hpP:10, ap:1,                     tip:'羊奶有蛋白質,喝了比較有力氣。' },
    water:        { c:'heal', t:'f',  hpP:5,  cure:1,                   tip:'燙傷先用乾淨的冷水沖,沖脫泡蓋送。' },
    fiber:        { c:'heal', t:'f',  hpP:6,  cure:1,                   tip:'搓成布條綁緊傷口,簡單的包紮。' },
    honey:        { c:'heal', t:'f',  hpP:15, cure:1,                   tip:'蜂蜜很難壞掉,還有一點抗菌效果。' },
    herb:         { c:'heal', t:'f',  hpP:18, cure:1,                   tip:'嚼碎敷在傷口上,是島上的急救包。' },
    d_fish:       { c:'heal', t:'f',  hpP:25,                           tip:'烤熟的魚好消化又安全。' },
    d_jam:        { c:'heal', t:'f',  hpP:10, ap:1,                     tip:'果醬裡的糖能很快變成力氣。' },
    d_soup:       { c:'heal', t:'f',  hpP:35, cure:1,                   tip:'熱湯讓身體暖起來,也能對抗失溫。' },
    d_stew:       { c:'heal', t:'f',  hpP:25, regen:8, dur:3,           tip:'營養均衡的一鍋,吃完力氣慢慢回來。' },
    d_bread:      { c:'heal', t:'fa', hpP:12,                           tip:'掰開分給大家,一人一塊。' },
    d_pudding:    { c:'heal', t:'f',  hpP:20, cure:99, immune:1, dur:2, tip:'甜點讓心情變好,身體也跟著放鬆。' },
    herb_essence: { c:'heal', t:'fd', revive:50,                        tip:'濃縮的草藥精華,能讓倒下的夥伴重新站起來。' },
    /* ── 💥 攻擊:丟敵人 ── */
    pebble:       { c:'atk',  t:'e',  mul:0.45, hits:2,                 tip:'圓圓的卵石丟得又快又準。' },
    stone:        { c:'atk',  t:'e',  mul:0.9,  stunP:15,               tip:'石頭很重,砸中會頭暈。' },
    wood:         { c:'atk',  t:'e',  mul:0.8,  stunP:10,               tip:'木頭丟出去會旋轉,比較難閃。' },
    shell:        { c:'atk',  t:'e',  mul:0.6,  bleed:1,                tip:'碎貝殼的邊緣很銳利。' },
    chitin:       { c:'atk',  t:'e',  mul:0.75, bleed:2,                tip:'甲殼片又硬又尖。' },
    ore:          { c:'atk',  t:'e',  mul:1.2,  stunP:25,               tip:'鐵礦的密度大,同樣大小比石頭重。' },
    seed:         { c:'atk',  t:'ea', mul:0.3,                          tip:'撒一大把種子,打得到全部敵人。' },
    egg:          { c:'atk',  t:'e',  mul:0.3,  deb:{ hitDownP:20 }, dur:2, tip:'蛋液糊住眼睛,看不清楚。' },
    fish:         { c:'atk',  t:'e',  stunP:50,                         tip:'丟出一條魚當誘餌,牠會分心去吃。' },
    silk:         { c:'atk',  t:'e',  stunP:60,                         tip:'蛛絲又黏又韌,可以把牠纏住。' },
    gel:          { c:'atk',  t:'e',  mul:0.2,  deb:{ spdDownP:30 }, dur:2, tip:'黏液膠會讓腳步黏在地上。' },
    ash:          { c:'atk',  t:'ea', mul:0.2,  deb:{ hitDownP:30 }, dur:2, tip:'火山灰顆粒很細,飄進眼睛就看不見。' },
    core_ember:   { c:'atk',  t:'ea', mul:0.6,  burnT:3,                tip:'火精核心一碎,火焰四散。' },
    core_spark:   { c:'atk',  t:'ea', mul:0.8,  stunP:30,               tip:'雷精核心放電,電得大家發麻。' },
    /* ── ✨ 輔助:有利狀態 ── */
    leaf:         { c:'sup',  t:'f',  shieldP:12,                       tip:'大葉子擋在前面,當成盾牌。' },
    d_egg:        { c:'sup',  t:'f',  hpP:15, buff:{ atkUpP:15 }, dur:2, tip:'蛋白質是長肌肉的原料。' },
    feather:      { c:'sup',  t:'fa', buff:{ spdUpP:20 }, dur:2,        tip:'把羽毛插在身上,感覺自己變輕了。' },
    crystal:      { c:'sup',  t:'fa', shieldP:10,                       tip:'水晶反射光線,敵人看得眼花撩亂。' },
    core_beetle:  { c:'sup',  t:'fa', buff:{ defUpP:30 }, dur:3,        tip:'鐵甲蟲殼綁在身上,硬邦邦。' }
  };
  D.LOG.unshift({ v: 'v1.263.0', d: '2026-09-19', items: [
    '⚔ 修好「攻擊時的指針突然變超快」:指針的速度本來被綁在平板螢幕的更新率上,120Hz 的新平板會整整快一倍、難度完全不一樣。現在不管哪一台平板,指針速度都一樣(回到原本的手感)。',
    '🎛 戰鬥畫面左下角的「戰術」和「自動/手動技能」兩顆鈕改成並排在同一排(自動在左、戰術在右),不會再擋住中間的行動提示條。'
  ] });
  D.LOG.unshift({ v: 'v1.262.0', d: '2026-09-19', items: [
    '🏃 修好「在營地裡走不動」的老問題:平板切去別的 App 或鎖螢幕再回來以後,營地的動畫迴圈會整個停掉,結果按方向盤、按鍵盤、點地板都沒反應(點兩下只聽到跑步聲、人卻站在原地),跳躍也只會直直上下、看不到跳躍的圖。現在迴圈停掉會自動被救回來。',
    '📱 平板上方的資訊列一列就放得下,不必再左右滑:💾存檔、⚙設定、🆘回報、✕離開 四顆收進右上角新的「☰」選單;🏠營地等級和🏗設施數量併成同一顆(點開一樣看得到完整設施清單)。'
  ] });
  D.LOG.unshift({ v: 'v1.261.0', d: '2026-09-18', items: [
    '🖼 戰鬥畫面的背景改成這一區完整、不透明的原色場景圖,看得更清楚。',
    '🎒 戰鬥底部的「吃」改成「道具」:分成 💚治療、💥攻擊、✨輔助 三個分頁,很多材料都能在戰鬥中直接吃或丟向敵人(石頭砸暈、火山灰迷眼、蛛絲纏住、草藥精華復活夥伴…)。',
    '🔤 同一種魔物有好幾隻時,頭上和血條會顯示 A、B、C 代號,不會再搞混。',
    '💚 點我方的角色可以選成「支援目標」(綠色箭頭):緊急包紮、寵物手動施放的治療/復活、治療道具都會給他;再點一次才打開能力預覽。'
  ] });
  /* ★ v1.264.0 — 本檔慣例:新版一律用 D.LOG.unshift 插在最上面(上方那個 D.LOG 初值陣列不要動),最後 unshift 的才會是 LOG[0] */
  D.LOG.unshift({ v: 'v1.266.0', d: '2026-09-19', items: [
    '🔄 「有新版本」的提示終於會正常出現了:以前平板要跟學校網路問「現在最新是第幾版」,只給 2.5 秒,慢一點就當作「你已經是最新版」,所以按過完整下載的平板常常一直停在舊版本。現在不但時間放寬,問不到還會自動再問一次。',
    '🔔 一進荒島就會重新確認一次版本:如果真的有新版,畫面最上面那條黃色「有新版本」的條子會馬上亮出來,點它就能更新(以前常常整節課都不會亮)。',
    '👤 更新或重新整理之後不會再莫名其妙變成「訪客」了:以前平板只要自己重新整理一次(iPad 記憶體不夠時會自己重載),系統會誤以為是別人在用這台平板,就把你悄悄登出,進度就跑到訪客島去。現在同一台、同一個人重新整理會認得你;換人打開 App 時仍然會保護上一位同學的帳號,不會被別人接著玩。',
    '💬 萬一真的被自動登出,畫面會明白告訴你一聲,並提示點左上角「👤 未登入帳號 🔑」重新登入,不會再讓你莫名其妙。'
  ] });
  D.LOG.unshift({ v: 'v1.265.0', d: '2026-09-19', items: [
    '🏷 營地設施的名稱改成「點了才顯示」:點營火、火把等設施時,它頭上會浮出名稱與等級小牌子,一秒多後淡出,不再一直掛在畫面上;而且不管你把設施放大或縮小,名稱牌子都保持一樣大。',
    '🖼 右側選單(角色/營地/商店/探索/休息)在電腦和 iPad 上現在長得一模一樣:五顆方磚貼齊畫面右邊緣、永遠五顆都看得到,圖示也放大到接近填滿黃色方框(之前圖示只佔方框一半不到,是一條舊規則把內距算錯邊造成的)。'
  ] });
  D.LOG.unshift({ v: 'v1.264.0', d: '2026-09-19', items: [
    '📋 角色、營地這些子選單的按鈕不會再疊在一起了:以前換一台電腦、或把視窗調成不同大小時,按鈕會互相壓住看不清楚,現在每台機器都一樣整齊。',
    '🏕 營地裡的主角、夥伴和設施不會再因為換一台電腦就變得超小:不管螢幕多大、視窗多高,現在都是一樣的大小。',
    '🔥 營火、火把這些設施下面會顯示名稱和等級了,跟參觀好友營地看到的一樣。'
  ] });
  D.LOG.unshift({ v: 'v1.275.0', d: '2026-09-20', items: [
    '🌙 新增夜間模式!今天的體力(⚡AP)用掉超過一半,島上就會天黑,場景會變成夜晚的樣子。',
    '🦇 有些魔物只有晚上才會跑出來(夜蝠、影魔、鼴鼠土匪、水蛭精、霧沼蛙、盲眼穴蛛、鍬形蟲騎士、古代遊魂),白天走路不會遇到牠們。',
    '🐝 野外遇到魔物時跳出來的圖片修好了:虎頭蜂兵等 30 種魔物以前都只顯示表情符號,現在會正確顯示牠們的圖片。',
    '🎒 物品包和倉庫的「戰鬥效果」說明改成黑字白底,看得更清楚;數量 ×N 也移到圖片的正右邊,不會再跟勾選框擠在一起。'
  ] });
  return D;
})();

/* ============================================================================
 * ★ v1.288.0(2026-09-21・老師「洞穴這個位置過不去左邊,請重新檢驗所有地圖可移動區域和不可移動區域的合理性」)
 * —— 11 區可走遮罩全面重建(檔尾覆寫;上方 v1.152.0 的舊遮罩完整保留備查,不刪)。
 *
 * 【舊版為什麼錯】v1.152.0 的建法是「比周圍暗多少就算障礙物」。這在亮的場景可以用,但洞窟整張都是暗的,
 *   石板路反而被判成障礙物、左下角整片黑色岩壁反而被判成可走 ⇒ 老師回報的「過不去左邊」。
 *   同一個根因也讓懸崖最上層台地(有樓梯通上去)整片被封死。
 *
 * 【新建法】改成「正面認地面」:每一區依自己的地面顏色特徵(沙地/草地/石板/玄武岩…)逐像素判定,
 *   再按格子統計地面佔比;水域改用「B 明顯高於 R、且 B 不低於 G」判定,連溪流的流水、湖邊淺水、草原池塘都認得出來。
 *   最後跑一輪連通性修復:以 spawn0 為起點 BFS,孤島區塊改用「最像地面」的格子最低成本連回主體,
 *   零碎小塊(<4 格)直接封死;spawn0/exit/campGate 一定保持可走且一定連得到。
 *   火山(volcano)舊遮罩實測正確(玄武岩環可走、岩漿與岩屏封死),本輪刻意一格未動。
 *
 * ⚠ 資源點/解謎點/訓練師座標本輪**一個都沒改**——改由 index 端新增的 islSnapCell() 執行期自動
 *   吸附到最近的可走格(找不到就跳過這個點)。以後再重畫遮罩也不必再手動搬 200 多個座標。
 * ============================================================================ */
(function(){
  var D = window.ISL_DB; if(!D || !D.SCENE) return;
  var M = {};
  M.beach = [
    '################################',
    '####.....###########.#########~#',
    '###...#.....................####',
    '##...###......................##',
    '##....#.......................##',
    '##............................##',
    '#...............................',
    '##..............................',
    '##.....................#.....##.',
    '........#..............##.....##',
    '#........#.............#......##',
    '##............................##',
    '##............................##',
    '##.............................#',
    '...............................#',
    '~##################..##########~',
    '~~~~~~##~~~~~~~~~~~##~~#~####~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '###~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '####~#~~~~~~~~~~~~~~~~~~~~~#~~##',
    '#####~~~~~~~~~~~~~~~~~~~~~~#####',
    '#######~~~~~~~~~~~~~~~~~~~~#####'
  ];
  M.forest = [
    '#################....###########',
    '#################.##############',
    '###############.#.##############',
    '#########.####....##############',
    '########...###......####..######',
    '#######..#.........####...######',
    '#####.....................######',
    '#####..#..####............######',
    '#####....#####.........###.#####',
    '#####......##............#..####',
    '#.#..................###....####',
    '.........................#..####',
    '.#.##.......................####',
    '#####..#...##...............####',
    '#####.#.....................####',
    '#####.###...........#####..#####',
    '#####...###.......##..###.######',
    '######.................#########',
    '#####.....###........###########',
    '######.#######.....#############',
    '###############..###############',
    '################################',
    '################################',
    '################################'
  ];
  M.grass = [
    '....#########.###.##############',
    '.#........#...#...#####...######',
    '##......###......####.........##',
    '##............................##',
    '##.............................#',
    '##.............................#',
    '##.............................#',
    '##.............................#',
    '##...............######........#',
    '##...............#######.......#',
    '..................####.........#',
    '................................',
    '.#............................##',
    '##.............................#',
    '##.............................#',
    '##....~~~~......................',
    '##...~~~~~~#...................#',
    '##....#~~~~....................#',
    '##.............................#',
    '##.............................#',
    '###...........................##',
    '#######.........................',
    '#######..####.##..###..###.#####',
    '################################'
  ];
  M.river = [
    '###########...~#################',
    '##..####.#....~#################',
    '...#####.......~################',
    '.#.#######...~~~################',
    '...#....##....~~################',
    '....#.........~~################',
    '........#.....~~~###############',
    '#.....###.....~~~###############',
    '##.....##.....~~~######~~#######',
    '###.........#.~~~~####~#~~######',
    '####...........~~##~##~#~~~~####',
    '#..###.#.......~~##~~~.~~~~~~~##',
    '#....##.........~~~~~~...~~.~~~~',
    '##................~~~...........',
    '####.....#............##......#.',
    '####.....#..................####',
    '###.......##....................',
    '##........##.#...#......##..#..#',
    '###.#.....####..........########',
    '###........###.##...#...########',
    '###.........#####...#....#######',
    '####..#......#####.........#####',
    '#####..####...###..#........####',
    '######..####....#..#.##......###'
  ];
  M.rock = [
    '##########.......##########~~~##',
    '###########........#########.###',
    '#######..##...........#####..##.',
    '###.###................###......',
    '###.....#....###............###.',
    '####........#.......#........###',
    '####...............###.......###',
    '###.................#.......####',
    '###..###.#..................####',
    '##########..#.................##',
    '###~~###...###...##....####....#',
    '#####~~#..#~~~#...##..#~~~~##.##',
    '#####~~#.##~~~####~##.##~~~~#.##',
    '##~~~~~~####~~##~#~~~####~~~####',
    '##~~~~#~~###~~~~~~~~~~###~~~~~~#',
    '##~~~~#~~~~~~~~~~~~~~~~~~##~~~~~',
    '~~~#~~~~~~~~~~~~~~~~##~~#####~~~',
    '~~~~~##~~~~~~~~~~~~~~~~~~####~~~',
    '~~~~~###~~~~~~~~~~~~~~#~~~~#~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~##~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~'
  ];
  M.lake = [
    '############....###########..~~#',
    '##..##########.....#######...~~#',
    '##..#######........#######..##~#',
    '###..######..........#####..#~##',
    '###.###............#.....#.##~~#',
    '###.##......~~.~~~~~~.#....##~##',
    '.##....#..~~~~~~~~~~~~~~......~#',
    '.......#~~~~~~~~~~~~~~~~~~....#~',
    '#......~~~~~~~~~~~~~~~~~~~~~.##.',
    '##....~~~~~~~~~~~~~~~~~~~~~~....',
    '......~~~~~~~~~~~~~~~~~~~~~~~..#',
    '.....~~~~~~~~~~~~~~~~~~~~~~~~.##',
    '.#....~~~~~~~~~~~~~~~~~~~~~~~...',
    '.#.....~~~~~~~~~~~~~~~~~~~~~...#',
    '##.##..##~~~~~~~~~~~~~~~~~~~#.##',
    '##.###....~~~~~~~~~~~~~~~~~...##',
    '###..##......#~~~~~~~~~~~#~....#',
    '##......#....##.~~~~~~~~##..#...',
    '...#...##....##...~.....##.####.',
    '#.####..#.#...#...~......#.####.',
    '#....#.##..##....#~##....#.####.',
    '..##..####..#.....~~###.....###.',
    '.###..#####.#.##..#~~##.######..',
    '####.###########...~~~#########.'
  ];
  M.cave = [
    '########.##############.########',
    '###.......##########......######',
    '##.........#####...........#####',
    '##.........#####......#....#####',
    '####........####..#.........####',
    '#####.###....#.....##......#####',
    '####...####.......#####..#######',
    '##....########...######..##.####',
    '#....#########...#####.........#',
    '#....##########...#.#..........#',
    '##.#~~~~#######.........#.....##',
    '##~~~~~#########.......####....#',
    '##~~~~~~~########..#############',
    '#####~~~~########..#############',
    '####~~~~~~####.#......##########',
    '###~~~~~~~###..........#########',
    '######~~~~####.........#####...#',
    '######~~######.........#.##.....',
    '##############......#...........',
    '################....#..........#',
    '##########################......',
    '#############################...',
    '##############################..',
    '################################'
  ];
  M.cliff = [
    '~~~#.~~~~~##.~~~~~~~~~~~~~~~~~##',
    '~~~~..##.~##...~~#.~~#~#.##~~#~~',
    '~~~~~......#..........#~...~~##~',
    '~~~~~~~#...................#~~~~',
    '~~~~~~~#.##................#~~~#',
    '~~~~~~##..############.#####.~~#',
    '~~~~~####.################...~~~',
    '~~~~~.###..#~###~#######.....~#~',
    '~~~~#............###.......~~~##',
    '##~~#......................~~~#~',
    '~#~~####....................~~~~',
    '~~~~#######....#...........#~~~~',
    '#~~~##~~#################..#~~#~',
    '~#~~~~~~~~#~##~~#########...~~~~',
    '#####~#~~~~~#~~~~~~~~#~~~#..~~~~',
    '##~#..#.#.~~#.~~~~~~~..#.#...~~~',
    '###.......#........~#..#.....~~#',
    '##..........................#~~#',
    '............................#~~~',
    '.#.####..#.....##.######.####~~~',
    '......#######.################~~',
    '......##~~~####~~#~~~~~~##~#~~~~',
    '......~~~~~~~#~~~~~~#~~~~##~~~~#',
    '.#..~~~~~~~~~~~~~~~~~~~~~~~~~###'
  ];
  M.valley = [
    '.......###........##############',
    '.....######....#####..####..####',
    '.....######.#######...#.......##',
    '..#....####....#####.###..#...~~',
    '...#..#####.......##........#~~#',
    '#..######...#........#####...###',
    '.#..##.##.......#.........###~##',
    '...##.........#..........###~~~#',
    '#..###......#.....#....###~~#~~#',
    '~#...##....~~..#.###~~~~~~~###~#',
    '.....##..#~~~.~~~#~~~~#.##.#####',
    '....~~~~~~~...#.~~.......#.####~',
    '........#..#.........#.##..#####',
    '#..........#.........#....#.#~~#',
    '###.........#...##............#~',
    '##..#.##.........#.........#.##.',
    '###.###.#.................####..',
    '###.###..##.##..#...##.....#...#',
    '###..###..#####..........#.....#',
    '##...####.........#.#.......##..',
    '.#.#######.....##.#####..#.###~.',
    '...####....##...#######.######..',
    '#.####...###..########..####....',
    '########.############....##..###'
  ];
  M.ruins = [
    '#################..#############',
    '##~#####..######..##############',
    '##~~#####...###...#######..#####',
    '##~~~####...##....##....#...####',
    '#~~~~####...###...##...##..#####',
    '~~...##......##.............####',
    '....#...###.##########......####',
    '..###...###.###########.#...####',
    '..##...###..#############..#####',
    '...........###......###......###',
    '~###...............####.....####',
    '#####..##...#......####.#..#####',
    '#####..##..###.....######..#####',
    '####...##..##......####......###',
    '##.........######.#####.....####',
    '.####...#..######.#####.#..#####',
    '..###..###..####...###.###..####',
    '..###..................#.....###',
    '#.............................##',
    '.....##.#....#.....##..##.###...',
    '~....#####..###....###.########.',
    '~#...########...#......########.',
    '~~#...########.#......########..',
    '~~~##.##########.##...########..'
  ];
  M.volcano = [
    '################################',
    '################################',
    '################################',
    '################################',
    '#########....###################',
    '#########..#####################',
    '########..######################',
    '#######...######################',
    '#####...#################..#####',
    '#####...#################..#####',
    '#####...################....####',
    '#####...#################...####',
    '####......###############....###',
    '####.......##############...####',
    '######.....#####.####......#####',
    '######.......##............#####',
    '#######....................#####',
    '########..............##########',
    '#########.............##########',
    '###########...........##########',
    '############......##.###########',
    '##############....##############',
    '##############......############',
    '################.###############'
  ];
  for(var z in M){ if(M.hasOwnProperty(z) && D.SCENE[z]) D.SCENE[z].mask = M[z]; }
  D.LOG.unshift({ v: 'v1.288.0', d: '2026-09-21', items: [
    '🗺 全島 11 個地圖的「哪裡走得過、哪裡走不過」全部重新校正了。最明顯的是洞窟:以前明明是石板路卻走不過去、黑漆漆的岩壁反而走得進去,現在改成看得到的路就走得過。',
    '🏖 水邊不再踩得進去了:沙灘的浪花區、湖泊周圍的淺水、草原的小池塘以前可以踩上去像踩在水面上,現在都正確擋住了。',
    '⛰ 懸崖最上面那一層台地(有石階通上去的那個)以前整片走不進去,現在可以上去了。',
    '🌳 森林、山谷這些地圖以前可以走進樹冠裡面,現在樹林、岩壁都會正確擋住,走起來比較像真的地形。',
    '🌱 每日資源點、解謎點、動物訓練師如果剛好落在走不到的格子,會自動移到旁邊最近的可走格,不會再出現「看得到卻採不到」的點。',
    '👹 戰鬥時魔物終於會面向你了(之前是背對著你打)。頭目的圖片也放大成兩倍,看起來更有魄力。',
    '❤️ 雙方的體力數字(例如 158/217)改放在血條的正右邊,一眼就看得到,不必再往下找。',
    '🤖 戰鬥畫面左下角的「自動技能」和「戰術」兩顆鈕移到上面、主角血條和 VS 中間,不會再擋到下面的指令鈕。',
    '🏕 營地的設施和裝飾長按 1 秒就直接打開功能視窗,不必等主角走過去;而且在營地點任何地方都是「先移動」優先——不小心點到設施只要沒按滿 1 秒,主角照樣會走過去。',
    '🌙 夜襲時的提示訊息移到畫面最上方,不會再壓住下面的工具按鈕。',
    '💊 探險編組裡,今天受傷休息的夥伴會用紅字標出來,並多一顆「用草藥精華復活」的按鈕;不想用道具的話,明天牠一樣會自己好。',
    '🩹 天賦調整:「戰場急救」改成治療 1 名隊友 50% 體力(倒下的也能救回來)、「為隊友包紮」的治療變成全隊一起回、「環境觀察」改成當天野外都不會遇敵而且採集有一半機率不消耗採集點、迴力鏢「回收」打倒魔物的回血 6% → 15%。'
  ] });
  D.LOG.unshift({ v: 'v1.304.0', d: '2026-09-22', items: [
    '💇 修好跑步時頭髮會一塊一塊變色的問題,跑步、跳躍的髮色現在跟走路時一樣。',
    '🏃 側面跑步的動作變快一倍,看起來更像在跑;正面、背面維持原本速度。'
  ] });
  D.LOG.unshift({ v: 'v1.300.0', d: '2026-09-21', items: [
    '🌟 天賦星盤新增很多小節點!每個武器星域、生活技藝、醫療三條路線、特殊指令,節點與節點之間都多了一顆小節點,點亮就能拿到一點點固定加成(最大體力/攻擊/防禦/速度/暴擊率/跑速/治療量/異常狀態抵抗/閃避減傷),依每條路線的專長分配。',
    '🥋 特殊指令路線新增「閃避減傷」:一般閃避(沒點滿的那種)受到的傷害會再減少一些,完美閃避本來就是完全不受傷,不受影響。',
    '📖 天賦星盤「更多說明」視窗中間新增兩份清單:目前已經點亮的節點帶來哪些狀態收益、以及已經解鎖了哪些特殊指令,一次看清楚不用逐顆點開查。'
  ] });
  /* ★ v1.317.0 馴獸專精星域(本檔慣例:新版一律用檔尾 D.LOG.unshift,改上方初值陣列會被蓋掉) */
  D.LOG.unshift({ v: 'v1.317.0', d: '2026-09-23', items: [
    '🐾 天賦星盤新增第 9 條路線「馴獸專精星域」!在星盤正上方,從中央新的「馴獸之心」出發,一開始就能點。',
    '💪 一路點下去,所有寵物的體力、攻擊、防禦、速度都會變強;「心有靈犀」讓寵物技能計量集得更快,開戰就先有一截。',
    '🔀 中段二選一:🐯「猛獸本能」讓寵物更會打(攻擊+暴擊),🐢「守護本能」讓寵物更耐打(防禦+體力+減傷)。後面再接「狂野連擊」(技能傷害 +25%)或「療癒羈絆」(技能治療/護盾 +25%)。',
    '🌟 關鍵節點「羈絆守護」:每隻寵物每場戰鬥第一次被打倒時會咬牙撐住、保留 1 點體力;點亮還能拿到頭銜「🐾 馴獸大師」。',
    '👑 精通「萬獸之王」要用 🦷鐵牙獠牙 ×2(打倒森林的鐵牙山豬王取得):寵物技能冷卻 −1 回合,四項能力再 +5%。'
  ] });
  D.LOG.unshift({ v: 'v1.318.0', d: '2026-09-23', items: [
    '🐸 莫氏樹蛙的「露水迷霧」變強了:全隊接下來 3 回合,每回合恢復 15% 體力(原本 6%),冷卻一樣是 4 回合。',
    '📏 寵物大小重新調整,更接近真實比例:梅花鹿變大一點,石虎、海鷗小白稍微變小,莫氏樹蛙和螢火蟲再小一些(營地和戰鬥畫面)。'
  ] });
  D.LOG.unshift({ v: 'v1.321.0', d: '2026-09-24', items: [
    '🦉 領角鴞天賦改版:攻擊敵人時有 40% 機率讓對方「失明」,接下來 1 回合命中率 −50%。',
    '🐟 櫻花鉤吻鮭天賦改版:普通攻擊會順便治療隊上血量最低的隊友(15%);自己倒下時,拚盡全力讓全隊恢復 60% 體力(倒下的夥伴也能因此復活)。技能「清流一躍」加強:立刻回 40% 體力,接下來 3 回合再各回 10%。',
    '🎨 五色鳥天賦改版:普通攻擊變成連續 2 次;自己受傷時,技能冷卻會縮短 1 回合。技能「啄木聲波」加強:敵方全體 1 回合內無法使用技能(只能普通攻擊),而且這回合造成的傷害降低 30%。',
    '🐸 莫氏樹蛙天賦加強:雨天或颱風天的治療效果從 +25% 大幅提升到 +100%,而且超過血量上限的部分會轉換成護盾,不再浪費。',
    '🦌 梅花鹿技能「還魂草藥」改版:改成用 80% 最大體力治療 1 位隊友,對象如果已經倒下就直接復活(不再只能復活)。',
    '💰 櫻花鉤吻鮭、五色鳥的商店解鎖價格調整為 500 貝。'
  ] });
  D.LOG.unshift({ v: 'v1.322.0', d: '2026-09-24', items: [
    '🏖 修正:從傳送點回到大地圖後,同一天再點沙灘(或其他區域)會馬上被送回大地圖、進不去的問題。'
  ] });
  D.LOG.unshift({ v: 'v1.323.0', d: '2026-09-24', items: [
    '🧭 選隊友改成直接打開夥伴圖鑑,可以用類型(含好友)篩選、依等級/HP/攻擊/防禦/速度/親密度排序。',
    '💊 受傷休息的夥伴,名字下面就有小小的「復活」按鈕。',
    '🗺 大地圖每個區域名字旁邊會顯示探索度 %。',
    '👣 腳程改成靠「跑步、逃跑、完美閃避」來練;捕魚改練巧手、馴養改練巧思。能力頁點四維可以看到每一維的所有練法。',
    '🌟 修正天賦星盤:醫療星域一定要照連線依序點,不能再跳過前面的節點;之前跳著點的會退回點數。'
  ] });
  D.LOG.unshift({ v: 'v1.324.0', d: '2026-09-24', items: [
    '🌟 點天賦節點時,說明/確認視窗改成小視窗疊在星盤上面,星盤不會被整個蓋掉,關掉視窗也不用重新打開星盤。',
    '⚔ 戰鬥中連續多段攻擊(例如石虎的二段爪擊)的傷害數字,改成每段間隔 0.3 秒才跳出來,不會全部疊在一起看不清楚。',
    '🔥 天賦節點「野外小憩」大加強:改成全隊(自己+隊友)體力回滿、解除所有不利狀態、休息中的夥伴也能恢復精神,不過每天只能用 1 次。'
  ] });
  D.LOG.unshift({ v: 'v1.325.0', d: '2026-09-24', items: [
    '💊 治療型寵物(海鷗小白/梅花鹿/莫氏樹蛙/螢火蟲/櫻花鉤吻鮭)自動放技能改聰明一點:大家都健康的時候不會亂放,有人體力低於 70% 才治療、有人倒下優先復活、身上有不良狀態優先解除。',
    '⚔ 戰鬥受傷數字補上護盾/減傷資訊:被護盾擋掉一部分,會顯示「原本傷害(擋下多少)」;有減傷 %,會顯示「原本傷害(減傷多少 %)」,看得出真正扣了多少血。'
  ] });

  /* ══════════════════════════════════════════════════════════════════════════
   * ★ v1.331.0(2026-09-25・老師「根據企劃書完成新的寵物和寵物專用裝備」)
   *   企畫書《荒島求生｜傳說夥伴 ×3 ＋ 夥伴專用裝備 ×10》Phase 0 定案內容正式實作。
   *   index 端出口(只准從這幾支讀,不要散讀本區資料):
   *     islLegend*        → 三條科學調查任務(面板/換日判定/遭遇)
   *     islPetGearEff(u,k) → 戰鬥單位 u 身上夥伴裝備的效果值(已折品質加成)
   *     islPetGearStatEff(k,key) → 寵物鍵 k 的裝備效果(給 islPetStats 四維用)
   *   ⚠ 本區註解嚴禁出現「星號+斜線」字樣(v1.227.0 教訓)。
   * ══════════════════════════════════════════════════════════════════════════ */

  /* ── 魔物新狀態:中毒/混亂(傳說夥伴帶進來的新戰鬥機制)──
     poisonBossMul:地圖頭目中毒扣血倍率(減半);confuseBossHitDownP/Dur:頭目免疫混亂,改成命中下降 N% 持續 N 回合(走既有失明 blindT 那套「打偏」判定)。 */
  D.MON_ST = { poisonBossMul:0.5, confuseBossHitDownP:30, confuseBossDur:2 };

  /* ── 🌈 傳說夥伴調查任務 ──
     minPets:已招募夥伴數門檻;三條任務的進度全部存在 ISL.legend(雲端存檔,換裝置不重來)。 */
  D.LEGEND = {
    minPets: 15,   /* ★ v1.339.0 老師「傳說夥伴募集條件改成 已招募15位夥伴」— 8→15(一般夥伴共 16 位:4 NPC+10 馴養+2 商店,15 = 只差 1 位就全收)。index 端 islLegendOn/圖鑑取得方式/調查面板三處都讀這個值,單一真相只改這裡 */
    camera: { pet:'cloudleopard', n:'紅外線自動相機調查', e:'📷', tech:'circuit',
              item:{ n:'自動相機', e:'📷', cost:{ ore:3, crystal:1, core_spark:1, fiber:4 } },
              zones:['forest','cliff','valley'], p:8, pRain:12, meetZone:'cliff',
              d:'在森林、懸崖、山谷各架一台自動相機。每天換日時,每台相機有 8% 機率拍到雲豹(雨天 12%)。三區都拍到之後,下一個雨天進懸崖區就會遇到牠。',
              sci:'研究人員就是用紅外線自動相機調查野生動物——動物經過時,體溫觸發感應器,相機自己按快門,人不用守在森林裡。' },
    tidepool:{ pet:'bluering', n:'潮池安全觀察', e:'🪣', puzzle:'rock', boss:'rock', zone:'rock', p:6,
              d:'解開岩岸的「潮池」謎題並打倒巨螯椰子蟹王後,每天第一次在岩岸採集時,有 6% 機率在潮池發現藍環章魚。遇到時要選對做法!',
              sci:'在野外看到沒見過的海洋生物,不用手碰,是海邊最重要的安全規則。',
              choices:[ { k:'hand',   t:'✋ 用手抓起來', ok:false, r:'章魚身上的藍環突然一閃一閃——牠噴出一團墨汁逃走了!幸好沒被咬到。藍環章魚的毒很強,在海邊看到漂亮的小章魚,千萬不要用手碰。今天牠不會再出現了。' },
                        { k:'bucket', t:'🪣 用水桶連海水舀起來', ok:true, r:'你小心地連海水一起舀起來,完全沒有碰到牠。章魚在水桶裡慢慢放鬆下來。' },
                        { k:'watch',  t:'👀 保持距離先觀察', ok:true, r:'你蹲在旁邊靜靜觀察,章魚發現你沒有惡意,慢慢爬到你附近的石頭上。' } ] },
    butterfly:{ pet:'swallowtail', n:'種樹養蝶,看完整變態', e:'🌱', treeBoss:'valley', growDays:6, layP:25, stageDays:2,
              stages:[ { k:'egg', n:'卵', e:'🥚' }, { k:'larva', n:'幼蟲', e:'🐛' }, { k:'pupa', n:'蛹', e:'🫘' }, { k:'adult', n:'成蝶', e:'🦋' } ],
              pests:[ { n:'小鳥', e:'🐦' }, { n:'寄生蜂', e:'🐝' } ],
              d:'打倒山谷頭目「熔甲蟲王」後,阿獺會賣台灣檫樹苗。種在營地照顧 6 天長成大樹,之後每天 25% 機率有寬尾鳳蝶來產卵,接著依序看到卵→幼蟲→蛹→成蝶(每階段 2 天)。幼蟲期每天都要趕走一次天敵,漏掉一天就得重來。',
              sci:'蝴蝶是「完全變態」昆蟲,要經過卵、幼蟲、蛹、成蟲四個階段;毛毛蟲和蝴蝶長得完全不一樣,吃的東西也不同。' }
  };
  D.LEGEND_ORDER = ['camera', 'tidepool', 'butterfly'];

  /* 阿獺上架台灣檫樹苗(legendTree:只在打倒山谷頭目後、還沒種過樹、寬尾鳳蝶還沒加入時出現;只能買 1) */
  D.SHOP.buy.push({ id:'sassafras', n:'台灣檫樹苗', e:'🌱', price:{shell:60}, legendTree:true, give:{kind:'legendTree'},
                    d:'寬尾鳳蝶的幼蟲只吃台灣檫樹的葉子。種在營地照顧 6 天,就會長成讓蝴蝶產卵的大樹。' });

  /* 自然圖鑑:傳說夥伴加入時由既有 islPetGet→islCodexAdd(k) 自動收錄 */
  D.CODEX.push({ id:'cloudleopard', cat:'animal', n:'台灣雲豹', e:'🐆', img:'bt_pet_cloudleopard_idle', where:'懸崖(傳說)', d:'台灣原生的大型貓科動物,2013 年宣布在台灣野外滅絕;身上的雲狀斑塊是牠名字的由來。' });
  D.CODEX.push({ id:'bluering',     cat:'animal', n:'藍環章魚', e:'🐙', img:'bt_pet_bluering_idle',     where:'岩岸潮池(傳說)', d:'只有手掌大,藍環是警告色;唾液含河豚毒素,看到千萬不要用手碰。' });
  D.CODEX.push({ id:'swallowtail',  cat:'animal', n:'寬尾鳳蝶', e:'🦋', img:'bt_pet_swallowtail_idle',  where:'營地檫樹(傳說)', d:'台灣特有的國寶蝶,幼蟲只吃台灣檫樹葉,經過卵、幼蟲、蛹、成蟲的完全變態。' });

  /* ── 🐾 夥伴專用裝備 ×10 ──
     每位夥伴 1 件、裝備跟著夥伴走;沿用護甲的拖曳零件組裝(parts)+ ★ 品質(效果 ×(1 + D.ARMOR_QUAL × (★−1)))。
     hand:true = 不需要製作台;req.bosses = 必須打倒過這些區的地圖頭目才能製作(清單鎖灰並提示)。
     eff 效果鍵(index 端 islPetGearEff 單一出口):
       atkP/defP/hpP 四維%・spdAdd/defAdd 平加・critC 普攻暴擊率・dodgeAddP 被攻擊時額外迴避・regenP 每回合開頭回自身%
       ailResistP 不利狀態抗性(暈眩/麻痺/變慢/燒燙,上限 80)・cleanseOnce 每場第一次被施加不利狀態自動解除
       gaugeAddP 技能計量充能 +%・skillPowP 專屬指令 fx 數值 +%・cdCut 專屬指令冷卻 −N(最少 1)
       turnShieldP 每回合開頭給自身 N% 最大體力護盾・shieldRecvP 獲得護盾量 +%・bossDmgP 對地圖頭目傷害 +%
       gutsOnce 每場第一次被擊倒保留 1 體力・dmgHalfP 受到傷害時 N% 機率減半。
     FLAT 內的鍵是旗標/回合數,不吃品質加成。 */
  D.PET_GEAR_FLAT = { cleanseOnce:1, gutsOnce:1, cdCut:1 };
  D.PET_GEAR_CAP = { ailResistP:80, dodgeAddP:50, dmgHalfP:60, critC:60 };
  D.PET_GEAR = [
    { id:'pg_collar',  n:'纖維項圈',     e:'🌿', tier:1, hand:true, sell:8,
      cost:{ fiber:8, shell:5, pebble:3 }, eff:{ atkP:10, critC:20 }, d:'攻擊 +10%,普攻暴擊率 +20%',
      sci:'一根纖維很容易斷,搓成繩子後很多根一起出力,就很牢固;磨尖的卵石邊緣特別容易咬進縫隙。',
      parts:[ {k:'rope', n:'項圈繩', need:'fiber', hint:'纖維搓成繩,很多根一起出力才牢固', e:'🌿'}, {k:'clasp', n:'亮面貝扣', need:'shell', hint:'挑一片又亮又硬的貝殼當扣環', e:'🐚'}, {k:'spike', n:'尖角石片', need:'pebble', hint:'磨尖的卵石邊緣容易咬進縫隙', e:'⚪'} ] },
    { id:'pg_leafmail', n:'月桃葉貝甲',  e:'🍃', tier:1, hand:true, sell:8,
      cost:{ leaf:8, shell:6, fiber:4 }, eff:{ defP:10, ailResistP:20 }, d:'防禦 +10%,不利狀態抗性 +20%',
      sci:'葉子一層層疊起來,撞擊的力量會被分散;月桃葉本身有特殊香氣,古人也用它包粽子防潮防蟲。',
      parts:[ {k:'body', n:'葉甲', need:'leaf', hint:'大片的月桃葉一層層疊起來', e:'🍃'}, {k:'plate', n:'貝殼補強片', need:'shell', hint:'硬貝殼縫在最容易被咬的地方', e:'🐚'}, {k:'tie', n:'綁繩', need:'fiber', hint:'纖維搓成繩綁緊', e:'🌿'} ] },
    { id:'pg_featherring', n:'羽毛腳環', e:'🪶', tier:1, hand:true, sell:8,
      cost:{ feather:8, reed:6, fiber:3 }, eff:{ spdAdd:5, dodgeAddP:20 }, d:'速度 +5,被攻擊時迴避率 +20%',   /* ★ v1.333.0 老師採建議③:+10→+5(初階裝備,夥伴 Lv1 速度只有 2~11) */
      sci:'鳥的羽毛又輕又有空氣層,是大自然最輕的材料之一,戴上腳步特別輕盈。',
      parts:[ {k:'ring', n:'環圈', need:'reed', hint:'中空的蘆葦又輕又能彎成圈', e:'🎋'}, {k:'deco', n:'羽飾', need:'feather', hint:'最輕的材料就是羽毛', e:'🪶'}, {k:'tie', n:'綁繩', need:'fiber', hint:'把羽毛綁牢在環上', e:'🌿'} ] },
    { id:'pg_shellguard', n:'貝殼護片',  e:'🐚', tier:1, hand:true, sell:10,
      cost:{ shell:10, wood:6, water:2 }, eff:{ hpP:10, regenP:5 }, d:'最大體力 +10%,每回合恢復自身 5% 最大體力',
      sci:'貝殼是碳酸鈣做的,又硬又是弧形,攻擊會被「滑開」;潮濕的內襯能讓傷口好得比較快。',
      parts:[ {k:'plate', n:'貝甲片', need:'shell', hint:'弧形的貝殼能把攻擊滑開', e:'🐚'}, {k:'frame', n:'木框', need:'wood', hint:'撐住貝殼不變形', e:'🪵'}, {k:'wet', n:'保水層', need:'water', hint:'保持潮濕,傷口好得快', e:'💧'} ] },
    { id:'pg_honeyjar', n:'蜂蜜小陶罐',  e:'🍯', tier:2, hand:false, sell:25,
      cost:{ honey:5, stone:4, water:3, crystal:1 }, eff:{ healP:30, gaugeAddP:25 }, d:'使用治療技能時治療量 +30%,技能計量充能速度 +25%',   /* ★ v1.333.0 老師:regenP:10(每回合回自身 10%)→ healP:30(治療技能治療量 +30%;index islBtPetCmdFx 只放大 heal/healAll/healRevive/revive/regenAll) */
      sci:'蜂蜜的糖分很高、水分很少,細菌很難生長,所以放很久都不會壞,是最古老的天然「能量補給品」。',
      parts:[ {k:'jar', n:'陶罐', need:'stone', hint:'石頭磨粉加水捏成土罐', e:'🪨'}, {k:'fill', n:'蜂蜜', need:'honey', hint:'糖分高、不容易壞的能量', e:'🍯'}, {k:'chip', n:'共鳴晶片', need:'crystal', hint:'小小一片水晶嵌在罐口', e:'💎'} ] },
    { id:'pg_herbsachet', n:'草藥香包',  e:'🍀', tier:2, hand:false, sell:25,
      cost:{ herb:6, herb_essence:2, fiber:4 }, eff:{ cleanseOnce:1, ailResistP:40, healRecvP:25 }, d:'每場第一次被施加不利狀態時自動解除;不利狀態抗性 +40%;受到治療時恢復量 +25%',   /* ★ v1.333.0 老師新增 healRecvP:25(index islBtHealRecv) */
      sci:'有些植物有特殊氣味,能讓蟲子不想靠近,古人會做成香包帶在身上防蚊蟲、防疫病。',
      parts:[ {k:'bag', n:'布袋', need:'fiber', hint:'纖維織成小布袋', e:'🌿'}, {k:'herb', n:'藥草', need:'herb', hint:'曬乾的草藥氣味最濃', e:'🍀'}, {k:'ess', n:'精華', need:'herb_essence', hint:'濃縮的草藥精華滴幾滴', e:'🧪'} ] },
    { id:'pg_chime',   n:'水晶風鈴',     e:'💎', tier:2, hand:false, sell:30,
      cost:{ crystal:3, ore:3, core_spark:2 }, eff:{ cdCut:1, skillPowP:20 }, d:'專屬指令冷卻 −1 回合(最多縮短一半),技能效果 +20%',
      sci:'聲音是物體振動產生的,敲得越硬的東西,聲音越清脆;兩枚雷精核心互相共鳴,放大了那股力量。',
      parts:[ {k:'bell', n:'鈴身', need:'ore', hint:'鐵敲成薄薄的鈴身', e:'🟫'}, {k:'tongue', n:'鈴舌', need:'crystal', hint:'越硬的東西敲起來越清脆', e:'💎'}, {k:'core', n:'共鳴核', need:'core_spark', hint:'兩枚雷精核心互相共鳴', e:'🔵'} ] },
    { id:'pg_ember',   n:'火精護符',     e:'🔥', tier:2, hand:false, sell:35,
      cost:{ core_ember:3, relic:2, stone:5 }, eff:{ turnShieldP:10, shieldRecvP:25 }, d:'每回合開頭給自身 10% 最大體力的護盾,獲得的護盾量 +25%',
      sci:'石頭導熱慢,能把熱留住,所以古人用石頭圍住火堆;三枚火精核心疊起來,護盾更厚實。',
      parts:[ {k:'base', n:'石座', need:'stone', hint:'石頭導熱慢,把熱留住', e:'🪨'}, {k:'core', n:'火精', need:'core_ember', hint:'三枚火精核心疊起來', e:'🔴'}, {k:'rune', n:'古紋', need:'relic', hint:'照遺物上的紋路刻', e:'🏺'} ] },
    { id:'pg_fang',    n:'獸王之牙',     e:'🦷', tier:3, hand:false, sell:120,
      cost:{ boss_mudheart:1, boss_clawshell:2, boss_batfeather:1, boss_thunderplume:1, ore:5 }, req:{ bosses:['river','rock','cave','cliff'] },
      eff:{ atkP:15, spdAdd:10, critC:25, bossDmgP:15 }, d:'攻擊 +15%,速度 +10,普攻暴擊率 +25%,對地圖頭目傷害 +15%',
      sci:'肉食動物的犬齒又尖又長,是用來咬住獵物的工具;集齊洪流泥王、巨螯椰子蟹王、霧湖蝠后、雷鳴怪鳥四位頭目的素材,才做得出「集眾獸之力」的牙飾。',
      parts:[ {k:'claw', n:'主爪', need:'boss_clawshell', hint:'巨螯碎殼最堅硬', e:'🦀'}, {k:'inlay', n:'鑲件', need:'boss_mudheart', hint:'泥王之心、蝠后之羽、雷鳴羽鑲在一起', e:'🟤'}, {k:'chain', n:'鍊子', need:'ore', hint:'鐵鍊才撐得住重量', e:'🟫'} ] },
    { id:'pg_magma',   n:'熔心勇氣徽章', e:'🌋', tier:3, hand:false, sell:200,
      cost:{ boss_lavaheart:1, boss_gorgonscale:1, boss_shadowgem:1, crystal:3, relic:3 }, req:{ bosses:['ruins','lake','volcano'] },
      eff:{ hpP:15, defP:15, gutsOnce:1, dmgHalfP:30 }, d:'最大體力 +15%,防禦 +15%;每場第一次被擊倒時保留 1 體力;受到傷害時 30% 機率傷害減半',   /* ★ v1.333.0 老師採建議②:defAdd:10(固定)→ defP:15(%),最貴的裝備對坦克才划算 */
      sci:'火山熔岩冷卻後會變成堅硬的岩石,台灣的澎湖玄武岩就是這樣形成的;巨像熔心要先打倒石化蛇后、深淵影魔,最後在火山擊敗熔岩巨像才能集齊。',
      parts:[ {k:'base', n:'徽章底', need:'boss_gorgonscale', hint:'蛇后鱗和深淵影晶當底座', e:'🐍'}, {k:'heart', n:'心核', need:'boss_lavaheart', hint:'全島最強頭目的熔心', e:'❤️‍🔥'}, {k:'gem', n:'鑲嵌', need:'crystal', hint:'三顆水晶圍一圈', e:'💎'} ] }
  ];
  D.petGear = function(id){ var i; for(i = 0; i < D.PET_GEAR.length; i++){ if(D.PET_GEAR[i].id === id) return D.PET_GEAR[i]; } return null; };
  /* ★ v1.333.0 修正:老師上傳的檔名是 island_pgear_<英文名>.png,舊碼自動拼成 island_pg_<id>.png(如 island_pg_fang.png)全部 404 ⇒ 十件圖從未顯示。
     改成逐件對照表(2026-09-25 逐一對 GitHub raw 驗過 9 件 200;月桃葉貝甲 leafmail 尚未找到上傳檔,先預留此檔名) */
  D.PET_GEAR_IMG = { pg_collar:'collar', pg_leafmail:'leafmail', pg_featherring:'featherring', pg_shellguard:'shellguard', pg_honeyjar:'honeyjar',
                     pg_herbsachet:'herbsachet', pg_chime:'crystalchime', pg_ember:'emberamulet', pg_fang:'beastfang', pg_magma:'magmabadge' };
  (function(){ var i, g; for(i = 0; i < D.PET_GEAR.length; i++){ g = D.PET_GEAR[i]; D.IMG[g.id] = 'island_pgear_' + (D.PET_GEAR_IMG[g.id] || g.id) + '.png'; } })();   /* 圖片 512×512 透明底,缺圖退 emoji */
  D.IMG.ui_petgear = D.IMG.ui_petgear || 'island_ui_petgear.png';
  D.IMG.ui_legend = D.IMG.ui_legend || 'island_ui_legend.png';

  /* 戰鬥特效(沿用既有 GIF,零新素材) */
  if(D.BT_FX){
    D.BT_FX.petCmd = D.BT_FX.petCmd || {}; D.BT_FX.petAtk = D.BT_FX.petAtk || {};
    D.BT_FX.petCmd.cloudpounce = { c:'集中效果線.gif', t:'斬擊.gif', s:'sfx-slash' };
    D.BT_FX.petCmd.bluebite    = { t:'紫光籠罩吸收.gif', s:'sfx-darkness', v:0.35 };
    D.BT_FX.petCmd.scalepowder = { c:'花瓣飛起.gif', t:'閃亮.gif', s:'sfx-imprison-burst' };
    D.BT_FX.petAtk.cloudleopard = { t:'斬擊.gif' };
    D.BT_FX.petAtk.bluering     = { t:'水球攻擊.gif', tz:0.7 };
    D.BT_FX.petAtk.swallowtail  = { t:'閃亮.gif', tz:0.7 };
  }

  D.LOG.unshift({ v: 'v1.331.0', d: '2026-09-25', items: [
    '🌈 新增三位傳說夥伴:🐆 台灣雲豹(全體攻擊)、🐙 藍環章魚(中毒)、🦋 寬尾鳳蝶(讓魔物混亂打自己人)。招募夥伴滿 8 位後,到 🏕 營地 →「🌈 傳說夥伴調查」開始三條科學調查任務。',
    '📷 雲豹:做自動相機架在森林、懸崖、山谷;🪣 藍環章魚:岩岸潮池安全觀察;🌱 寬尾鳳蝶:種台灣檫樹,看卵→幼蟲→蛹→成蝶。傳說夥伴的問答是 10 題要答對 9 題。',
    '🐾 新增 10 件夥伴專用裝備:👤 角色 →「🐾 夥伴裝備」,用島上材料組裝,每位夥伴可以戴 1 件;後期的獸王之牙、熔心勇氣徽章要打倒多位地圖頭目才做得出來。',
    '⚔ 新戰鬥狀態:☠ 中毒(魔物每回合扣血)、💫 混亂(魔物攻擊自己的同伴);地圖頭目中毒減半、不會混亂(改成命中下降)。',
    '🦉 修正:領角鴞的「失明」天賦之前一直沒有真正生效,現在失明的魔物攻擊會有一半打偏。'
  ] });
  D.LOG.unshift({ v: 'v1.332.0', d: '2026-09-25', items: [
    '🌾 修正:農田作物的名字一直顯示成「3」(種下、收成、農田詳情都是),現在會正確顯示「野果」「小米」。',
    '💤 補回營地寵物「隨機打盹」:每分鐘每隻寵物有 33% 機率趴下來睡 1 分鐘,時間到自己醒來。'
  ] });

  /* ══════════════════════════════════════════════════════════════════════════
   * ★ v1.333.0(2026-09-25・老師五項+補充)— 阿獺每日商品輪替/每日裝飾/50 種新裝飾家具/小木屋室內四房間/縮放 20%~300%/前後圖層
   *   新欄位(全部選配,舊裝飾沒寫就吃預設):
   *     p   = 商店價(貝幣);賣出一律 floor(p/2)。舊裝飾的價寫在 D.DECO_PRICE。
   *     z   = 預設圖層 1~9(數字大的蓋住數字小的;主角與夥伴固定 10)。沒寫:設施 4、裝飾 5。
   *     sz  = 營地基礎大小倍率(1 = 舊裝飾的 56px 圖示);室內另夾上限 D.CABIN.furSzMax。
   *     out = 只能擺在戶外(水池/噴泉/樹…),不能搬進小木屋。
   *     uniq= 全島只能有 1 個(小木屋)。
   *     shop= 不能自己做,只能等阿獺「今日裝飾」上架(cost 空)。
   * ══════════════════════════════════════════════════════════════════════════ */
  D.DECO_PRICE = { pot:16, fence:16, lamp:24, rug:24, chime:24, flower:24, table:32, bed:40, statue:50,
                   koi:40, mirror:60, vase:70,
                   r_ash:40, r_ice:60, r_wetland:40, r_crystal:80, r_buoy:30, r_woodpile:30, r_sapling:40, r_lumber:20, r_petbed:40, r_banner:30, r_stonelamp:40, r_elamp:150 };
  D.DECO_DEF_Z = 5; D.BLD_DEF_Z = 4; D.CHAR_Z = 10;
  D.DECO_TAB_OUT = { fence:1, lamp:1, flower:1, chime:1, statue:1 };   /* 舊裝飾在裝飾面板歸「🌳 戶外」頁(沒有 out 旗標,仍可搬進小木屋) */
  D.DECO_SCALE_MIN = 0.2; D.DECO_SCALE_MAX = 3.0;
  D.decoPrice = function(id){ var i; for(i = 0; i < D.DECOS.length; i++){ if(D.DECOS[i].id === id) return D.DECOS[i].p || D.DECO_PRICE[id] || Math.max(10, (D.DECOS[i].comfort || 2) * 8); } return 10; };
  /* ★ v1.333.0 老師選「甲」:自己做得出來的東西(有 cost、非 shop),賣價 = min(半價, 材料回收價) ⇒ 做了再賣永遠不會賺。
     材料回收價 = Σ 材料數量 × 阿獺收購價(SHOP.sell);阿獺不收的稀有材料用 MAT_VAL 估值(只用來算這個上限,不能拿去賣)。 */
  D.MAT_VAL = { herb_essence:8, core_spark:15, core_ember:15,
                boss_mudheart:60, boss_clawshell:60, boss_batfeather:60, boss_thunderplume:60, boss_lavaheart:60, boss_gorgonscale:60, boss_shadowgem:60 };
  D.matValue = function(cost){ var k, v = 0, u; for(k in cost){ if(cost.hasOwnProperty(k)){ u = (D.SHOP.sell[k] != null) ? D.SHOP.sell[k] : (D.MAT_VAL[k] || 0); v += u * cost[k]; } } return v; };
  D.decoSell = function(id){ var i, d = null, half = Math.floor(D.decoPrice(id) / 2); for(i = 0; i < D.DECOS.length; i++){ if(D.DECOS[i].id === id){ d = D.DECOS[i]; break; } } if(d && !d.shop && d.cost){ var hasCost = false, k; for(k in d.cost){ if(d.cost.hasOwnProperty(k)) hasCost = true; } if(hasCost) return Math.max(1, Math.min(half, D.matValue(d.cost))); } return half; };
  /* ★ v1.333.0 老師「製作裝飾要花費 AP」:舒適 ≤3 ⚡1、≤6 ⚡2、更大 ⚡3;小木屋 ⚡5 */
  D.decoAp = function(id){ var i, d; if(id === 'cabin') return 5; for(i = 0; i < D.DECOS.length; i++){ if(D.DECOS[i].id === id){ d = D.DECOS[i]; return d.comfort <= 3 ? 1 : (d.comfort <= 6 ? 2 : 3); } } return 1; };

  /* ── 🌳 戶外 22 種(含小木屋)── */
  D.DECOS.push({ id:'cabin',     n:'小木屋',     e:'🏡', img:'deco_cabin',     comfort:10, p:320, z:4, sz:3.2, out:1, uniq:1, cost:{wood:40, stone:15, fiber:12, shell:10}, d:'木頭裡有很多小空隙藏著空氣,空氣不太會傳熱,所以木屋冬暖夏涼。點門口的「進入小木屋」可以進去擺家具。' });
  D.DECOS.push({ id:'pool',      n:'石砌水池',   e:'🟦', img:'deco_pool',      comfort:6,  p:90,  z:1, sz:2.2, out:1, cost:{stone:20, water:6},           d:'水池的水看起來比實際淺——光從水裡射出來時會「折射」偏轉。' });
  D.DECOS.push({ id:'fountain',  n:'貝殼噴泉',   e:'⛲', img:'deco_fountain',  comfort:8,  p:180, z:4, sz:2.0, out:1, shop:true, cost:{},              d:'水從高處流下來產生壓力,就能從低處的小孔噴上去。' });
  D.DECOS.push({ id:'lotuspond', n:'荷花池',     e:'🪷', img:'deco_lotuspond', comfort:6,  p:80,  z:1, sz:2.0, out:1, cost:{stone:10, water:8, seed:4},   d:'荷葉表面有細小的凸起,水珠滾一滾就帶走灰塵——叫「蓮葉效應」。' });
  D.DECOS.push({ id:'well',      n:'古井',       e:'🪣', img:'deco_well',      comfort:4,  p:60,  z:4, sz:1.6, out:1, cost:{stone:16, wood:6},            d:'雨水滲進土裡變成地下水,挖井就能把它打上來。' });
  D.DECOS.push({ id:'swing',     n:'樹下鞦韆',   e:'🌳', img:'deco_swing',     comfort:5,  p:60,  z:4, sz:2.0, out:1, cost:{wood:10, fiber:6},            d:'鞦韆是一種「擺」:繩子越長,來回一趟的時間越久。' });
  D.DECOS.push({ id:'hammock',   n:'吊床',       e:'🧶', img:'deco_hammock',   comfort:5,  p:55,  z:4, sz:1.8, out:1, cost:{fiber:12, wood:6},            d:'身體的重量被網子分散到很多條繩子上,躺起來就不痛。' });
  D.DECOS.push({ id:'stonepath', n:'石板步道',   e:'🪨', img:'deco_stonepath', comfort:2,  p:20,  z:1, sz:1.6, out:1, cost:{stone:8},                     d:'鋪了石板,下雨天走路就不會陷進泥巴裡。' });
  D.DECOS.push({ id:'woodbridge',n:'小木橋',     e:'🌉', img:'deco_woodbridge',comfort:3,  p:36,  z:2, sz:1.8, out:1, cost:{wood:12},                     d:'拱形的橋能把壓在上面的重量分散到兩端。' });
  D.DECOS.push({ id:'mailbox',   n:'木頭信箱',   e:'📮', img:'deco_mailbox',   comfort:2,  p:20,  z:5, sz:1.0, out:1, cost:{wood:5, shell:2},             d:'好友的信和禮物,就是從這裡來的。' });
  D.DECOS.push({ id:'scarecrow', n:'稻草人',     e:'🌾', img:'deco_scarecrow', comfort:3,  p:30,  z:5, sz:1.5, out:1, cost:{reed:8, wood:4, fiber:3},     d:'會隨風晃動的人形,讓小鳥以為有人在,不敢來偷吃種子。' });
  D.DECOS.push({ id:'birdhouse', n:'鳥屋',       e:'🐦', img:'deco_birdhouse', comfort:3,  p:30,  z:5, sz:1.3, out:1, cost:{wood:6, feather:2},           d:'洞口大小決定哪種鳥會住進來——太大的洞會被大鳥佔走。' });
  D.DECOS.push({ id:'logseat',   n:'圓木椅',     e:'🪵', img:'deco_logseat',   comfort:3,  p:24,  z:5, sz:1.1,         cost:{wood:8},                      d:'數一數木頭橫切面的年輪,就知道這棵樹活了幾年。' });
  D.DECOS.push({ id:'palm',      n:'椰子樹',     e:'🌴', img:'deco_palm',      comfort:4,  p:70,  z:5, sz:2.4, out:1, shop:true, cost:{},              d:'椰子殼裡有空氣又防水,能在海上漂好幾個月,漂到別的島發芽。' });
  D.DECOS.push({ id:'bamboo',    n:'竹叢',       e:'🎍', img:'deco_bamboo',    comfort:3,  p:30,  z:5, sz:2.0, out:1, cost:{reed:10, seed:2},             d:'竹子是草不是樹,有的一天就能長高好幾十公分。' });
  D.DECOS.push({ id:'lights',    n:'貝殼串燈',   e:'🎇', img:'deco_lights',    comfort:4,  p:45,  z:6, sz:1.8, out:1, cost:{shell:6, fiber:4, crystal:1},  d:'一顆顆小燈串在同一條線上,電流要一路流過每一顆。' });
  D.DECOS.push({ id:'sundial',   n:'日晷',       e:'🕰', img:'deco_sundial',   comfort:4,  p:45,  z:5, sz:1.3, out:1, cost:{stone:10, pebble:4},          d:'太陽在天空移動,影子跟著轉,看影子就知道幾點了。' });
  D.DECOS.push({ id:'windmill',  n:'小風車',     e:'🎡', img:'deco_windmill',  comfort:5,  p:60,  z:5, sz:2.0, out:1, cost:{wood:10, fiber:6, stone:4},   d:'風推動葉片旋轉,把風的能量變成轉動的能量。' });
  D.DECOS.push({ id:'flowerarch',n:'花拱門',     e:'💐', img:'deco_flowerarch',comfort:5,  p:55,  z:5, sz:2.0, out:1, cost:{wood:8, seed:4, fiber:4},     d:'爬藤植物會用捲鬚纏住支架,一路往上長去找陽光。' });
  D.DECOS.push({ id:'sandcastle',n:'沙堡',       e:'🏰', img:'deco_sandcastle',comfort:3,  p:40,  z:3, sz:1.6, out:1, shop:true, cost:{},              d:'乾沙堆不起來,加一點水,沙粒之間的水會把它們黏在一起。' });
  D.DECOS.push({ id:'picnic',    n:'野餐墊',     e:'🧺', img:'deco_picnic',    comfort:3,  p:24,  z:1, sz:1.6,         cost:{fiber:6},                     d:'格子布是經線和緯線一上一下交錯織成的。' });
  D.DECOS.push({ id:'telescope', n:'天文望遠鏡', e:'🔭', img:'deco_telescope', comfort:6,  p:150, z:5, sz:1.4,         shop:true, cost:{},              d:'兩片透鏡把遠方的光收集起來放大,月球上的坑洞都看得見。' });
  /* ── 🪑 室內家具 28 種(也可以擺在戶外)── */
  D.DECOS.push({ id:'sofa',      n:'藤編沙發',   e:'🛋', img:'deco_sofa',      comfort:5,  p:50,  z:5, sz:1.6, cost:{reed:10, fiber:6},             d:'藤條泡水變軟好彎,乾了之後就固定成形。' });
  D.DECOS.push({ id:'bookshelf', n:'書架',       e:'📚', img:'deco_bookshelf', comfort:4,  p:40,  z:4, sz:1.6, cost:{wood:10},                     d:'把漂流瓶裡撿到的書都排好,這裡就是島上的圖書館。' });
  D.DECOS.push({ id:'wardrobe',  n:'衣櫃',       e:'🚪', img:'deco_wardrobe',  comfort:4,  p:45,  z:4, sz:1.7, cost:{wood:12},                     d:'樟木會散發香氣,讓蠹蟲不敢靠近衣服。' });
  D.DECOS.push({ id:'dresser',   n:'梳妝台',     e:'🪞', img:'deco_dresser',   comfort:4,  p:45,  z:4, sz:1.4, cost:{wood:8, shell:4, crystal:1},  d:'水晶磨平當鏡子,光打在平滑的面上會反射回來。' });
  D.DECOS.push({ id:'desk',      n:'書桌',       e:'📝', img:'deco_desk',      comfort:3,  p:32,  z:5, sz:1.4, cost:{wood:8},                      d:'寫觀察日記的好地方:記下日期、天氣,還有看到什麼。' });
  D.DECOS.push({ id:'chair',     n:'木椅',       e:'🪑', img:'deco_chair',     comfort:2,  p:18,  z:6, sz:1.0, cost:{wood:4},                      d:'四隻腳一樣長才坐得穩——三隻腳的凳子在不平的地上反而更穩。' });
  D.DECOS.push({ id:'dining',    n:'長餐桌',     e:'🍽', img:'deco_dining',    comfort:4,  p:40,  z:5, sz:1.8, cost:{wood:10},                     d:'一起吃飯的人越多,桌子越要長。' });
  D.DECOS.push({ id:'stove',     n:'石爐灶',     e:'🍳', img:'deco_stove',     comfort:4,  p:50,  z:4, sz:1.4, cost:{stone:12, ore:2},             d:'石頭圍住火,熱不會一下子散掉,煮東西更省柴。' });
  D.DECOS.push({ id:'cupboard',  n:'碗櫃',       e:'🥣', img:'deco_cupboard',  comfort:3,  p:34,  z:4, sz:1.4, cost:{wood:8, stone:2},             d:'櫃門有細縫通風,碗盤才不會悶出霉味。' });
  D.DECOS.push({ id:'fireplace', n:'壁爐',       e:'🔥', img:'deco_fireplace', comfort:6,  p:70,  z:3, sz:1.8, cost:{stone:16, ore:2},             d:'熱空氣比較輕會往上跑,所以煙會自己從煙囪飄出去。' });
  D.DECOS.push({ id:'bunkbed',   n:'雙層床',     e:'🛏', img:'deco_bunkbed',   comfort:6,  p:60,  z:4, sz:1.8, cost:{wood:12, fiber:8, leaf:4},     d:'往上疊一層,同樣的地板面積就能睡兩個人。' });
  D.DECOS.push({ id:'rocker',    n:'搖椅',       e:'🪑', img:'deco_rocker',    comfort:4,  p:40,  z:5, sz:1.3, cost:{wood:8, fiber:3},             d:'椅腳是弧形的,重心一移動就會前後搖。' });
  D.DECOS.push({ id:'floorlamp', n:'立燈',       e:'🪔', img:'deco_floorlamp', comfort:3,  p:36,  z:6, sz:1.4, cost:{wood:3, shell:2, crystal:1},   d:'燈罩把光往下集中,看書時就不刺眼。' });
  D.DECOS.push({ id:'clock',     n:'掛鐘',       e:'🕰', img:'deco_clock',     comfort:3,  p:36,  z:7, sz:1.0, cost:{wood:4, ore:1, shell:2},       d:'鐘擺每擺一次的時間幾乎一樣,所以能拿來計時。' });
  D.DECOS.push({ id:'painting',  n:'島嶼風景畫', e:'🖼', img:'deco_painting',  comfort:4,  p:80,  z:7, sz:1.2, shop:true, cost:{},              d:'阿獺畫的——近的東西畫大、遠的東西畫小,畫就有了深度。' });
  D.DECOS.push({ id:'hangplant', n:'吊掛盆栽',   e:'🌿', img:'deco_hangplant', comfort:3,  p:26,  z:7, sz:1.1, cost:{fiber:4, seed:2},             d:'植物的莖會朝著有光的方向長,這叫「向光性」。' });
  D.DECOS.push({ id:'aquarium',  n:'小水族箱',   e:'🐠', img:'deco_aquarium',  comfort:6,  p:140, z:5, sz:1.4, shop:true, cost:{},              d:'水草行光合作用放出氧氣,小魚才能在裡面呼吸。' });
  D.DECOS.push({ id:'guitar',    n:'手作吉他',   e:'🎸', img:'deco_guitar',    comfort:4,  p:45,  z:6, sz:1.2, cost:{wood:6, fiber:4},             d:'弦越緊、越細,振動越快,聲音就越高。' });
  D.DECOS.push({ id:'organ',     n:'小風琴',     e:'🎹', img:'deco_organ',     comfort:6,  p:160, z:5, sz:1.6, shop:true, cost:{},              d:'踩踏板把空氣送進簧片,簧片振動就發出聲音。' });
  D.DECOS.push({ id:'globe',     n:'地球儀',     e:'🌍', img:'deco_globe',     comfort:5,  p:120, z:6, sz:1.1, shop:true, cost:{},              d:'地球儀的軸是斜的——地球自轉軸傾斜,才有春夏秋冬。' });
  D.DECOS.push({ id:'specimen',  n:'標本櫃',     e:'🦋', img:'deco_specimen',  comfort:5,  p:60,  z:4, sz:1.5, cost:{wood:8, crystal:1, shell:4},   d:'把撿到的貝殼、羽毛分門別類放好,就是一座小小的自然博物館。' });
  D.DECOS.push({ id:'roundrug',  n:'圓形編織毯', e:'🟠', img:'deco_roundrug',  comfort:3,  p:24,  z:1, sz:1.8, cost:{fiber:6},                     d:'從中心一圈一圈往外編,圓就越來越大。' });
  D.DECOS.push({ id:'cushion',   n:'羽毛坐墊',   e:'🟫', img:'deco_cushion',   comfort:3,  p:26,  z:5, sz:0.9, cost:{fiber:4, feather:2},           d:'羽毛之間藏著很多空氣,坐下去軟綿綿的。' });
  D.DECOS.push({ id:'curtain',   n:'窗簾',       e:'🪟', img:'deco_curtain',   comfort:3,  p:26,  z:6, sz:1.4, cost:{fiber:8},                     d:'厚的布會擋住光,早上才不會太早被曬醒。' });
  D.DECOS.push({ id:'basket',    n:'收納籃',     e:'🧺', img:'deco_basket',    comfort:2,  p:18,  z:5, sz:1.0, cost:{reed:6},                      d:'蘆葦中間是空心的,又輕又有彈性,很好編。' });
  D.DECOS.push({ id:'teaset',    n:'茶具組',     e:'🫖', img:'deco_teaset',    comfort:3,  p:30,  z:6, sz:0.9, cost:{stone:6, shell:2},             d:'台灣的高山茶很有名,泡茶的水溫會改變茶的味道。' });
  D.DECOS.push({ id:'plushbear', n:'黑熊玩偶',   e:'🧸', img:'deco_plushbear', comfort:5,  p:90,  z:6, sz:1.0, shop:true, cost:{},              d:'台灣黑熊胸前有 V 字白毛,是台灣最大的陸地哺乳動物。' });
  D.DECOS.push({ id:'screen',    n:'木框屏風',   e:'🎋', img:'deco_screen',    comfort:3,  p:34,  z:5, sz:1.6, cost:{wood:6, fiber:6},             d:'不用蓋牆,擺一座屏風就能把大房間分成兩區。' });
  (function(){ var i, d; for(i = 0; i < D.DECOS.length; i++){ d = D.DECOS[i]; if(d.img && !D.IMG[d.img]) D.IMG[d.img] = 'island_' + d.img + '.png'; } })();   /* 新裝飾圖選配(512×512 透明底),缺圖退 emoji */
  D.NIGHT_GLOW.deco.push('lights', 'floorlamp', 'fireplace', 'fountain');
  /* ── ★ v1.342.0 老師「家具旋轉角度多一個正面」──
     有列在這裡的裝飾,點開小選單的「🔄 轉向」會依序切換:側面(原圖)→ 側面翻轉 → 正面 → 回到側面;
     存檔欄位沿用 deco.f(0=側面、1=側面翻轉、2=正面),舊存檔 0/1 意義不變。
     正面圖檔名一律 island_deco_<id>_front.png(512×512 透明底);以後舊裝飾補了正面圖,把 id 加進這張表即可,程式不必改。
     ⚠ 沒列在表裡的裝飾維持原本「🔁 左右翻轉」兩段切換,不會切到一張不存在的正面圖。 */
  D.DECO_FRONT = ['aquarium', 'bamboo', 'basket', 'birdhouse', 'bookshelf', 'bunkbed', 'cabin', 'chair', 'clock', 'cupboard',
    'curtain', 'cushion', 'desk', 'dining', 'dresser', 'fireplace', 'floorlamp', 'flowerarch', 'fountain', 'globe',
    'guitar', 'hammock', 'hangplant', 'lights', 'logseat', 'lotuspond', 'mailbox', 'organ', 'painting', 'palm',
    'picnic', 'plushbear', 'pool', 'rocker', 'roundrug', 'sandcastle', 'scarecrow', 'screen', 'sofa', 'specimen',
    'stonepath', 'stove', 'sundial', 'swing', 'teaset', 'telescope', 'wardrobe', 'well', 'windmill', 'woodbridge'];
  (function(){ var i, j, id; for(i = 0; i < D.DECO_FRONT.length; i++){ id = D.DECO_FRONT[i];
      for(j = 0; j < D.DECOS.length; j++){ if(D.DECOS[j].id === id){ D.DECOS[j].front = 'deco_' + id + '_front'; D.IMG['deco_' + id + '_front'] = 'island_deco_' + id + '_front.png'; break; } } } })();

  /* ── 🏡 小木屋室內:左/中/右/後 四個房間,每間最多 20 件 ── */
  D.CABIN = {
    id: 'cabin', cap: 20, furSzMax: 1.8, furBaseH: 0.15,   /* 家具基礎高度 = 房間高 × furBaseH × min(sz, furSzMax) */
    /* ★ v1.344.0 老師「小木屋內也能操作主角移動」「角色身高 = 屋內房門高度的 75%」「後面房間改成後院」—
       座標一律是房間圖的百分比(x=左→右,y=上→下,y 指「腳底/門檻」所在高度):
       walk  = 可走地板梯形:y0~y1 上下界;y0 那條線的左右界 t0/t1,y1 那條線的左右界 b0/b1(中間線性內插)。
       doors = to(目標房間 k,'out'=出門)、x/y 門檻地板點(走進去就換房間)、bx/by/al 門標籤位置(al: l 靠左/r 靠右/c 置中)。
       doorH = 這張圖裡「房門」高度占房間高的比例;主角身高 = doorH × charDoorK(v1.344.0 訂 0.75,v1.347.0 老師要求再縮 25% ⇒ 0.5625)。
       img0/doorH0 = 新圖還沒上傳時退回的舊圖與舊圖的門高(新舊圖門的位置刻意設計成相同,座標共用)。
       以後換房間圖只要改這裡的數字,程式不必動。 */
    charDoorK: 0.5625, spd: 1.67,   /* ★ v1.347.0 老師「屋內主角太大,縮小 25%」:0.75 × 0.75 = 0.5625(身高 = 房門高 56.25%);
                                       spd = 每秒走幾個「主角身高」,身高變小後同步 1.25 ÷ 0.75 ≈ 1.67,在房間裡走路的實際快慢不變 */
    rooms: [
      { k:'c', n:'客廳',     e:'🏠', img:'cabin_room_c', doorH: 0.38,
        walk: { y0:36, y1:95, t0:15, t1:85, b0:3, b1:97 },
        doors: [ { to:'l', x:9, y:44, bx:1.5, by:26, al:'l' }, { to:'r', x:91, y:44, bx:98.5, by:26, al:'r' },
                 { to:'u', x:50, y:35, bx:50, by:17, al:'c' }, { to:'out', x:50, y:95, bx:50, by:95, al:'c' } ] },
      /* ★ v1.345.0 老師「左右房間已經有圖片不需要重新生成」— 改回直接用現有 island_cabin_room_l/r.png(不再走 l2/r2 新檔名);
         門位置與門高依現有圖實量:左房門在右牆 x 90~97.5%、y 14~46%(門高 0.32);右房門在左牆 x 2~9%、y 9~49%(門高 0.39),後牆底 42% */
      { k:'l', n:'左邊房間', e:'⬅', img:'cabin_room_l', doorH: 0.32,
        walk: { y0:40, y1:95, t0:15, t1:86, b0:3, b1:97 },
        doors: [ { to:'c', x:90, y:47, bx:98.5, by:30, al:'r' } ] },
      { k:'r', n:'右邊房間', e:'➡', img:'cabin_room_r', doorH: 0.39,
        walk: { y0:44, y1:95, t0:14, t1:86, b0:3, b1:97 },
        doors: [ { to:'c', x:9, y:49, bx:1.5, by:30, al:'l' } ] },
      { k:'u', n:'後院',     e:'🌳', img:'cabin_room_yard', doorH: 0.38, yard: true,   /* ★ yard:老師裁定「後院只能放戶外的裝飾」(out 或 DECO_TAB_OUT) */
        /* ★ v1.346.0 老師提供後院圖(island_cabin_room_yard.png,1600×1000):柵欄底/草地頂約 28% ⇒ walk.y0 34(再高主角頭會頂到房間上緣被裁);
           回屋台階在下方正中(寬 20~79%、頂 83%)⇒ 門檻 (50,92)、標籤放台階上 */
        walk: { y0:34, y1:95, t0:3, t1:97, b0:3, b1:97 },
        doors: [ { to:'c', x:50, y:92, bx:50, by:90, al:'c' } ] }
    ]
  };
  D.IMG.cabin_room_c = 'island_cabin_room_c.webp'; D.IMG.cabin_room_l = 'island_cabin_room_l.webp';
  D.IMG.cabin_room_r = 'island_cabin_room_r.webp'; D.IMG.cabin_room_u = 'island_cabin_room_u.webp';
  /* ★ v1.344.0 三張新房間圖用新檔名(不同名覆蓋,免 bump MG_IMG_FVER);沒上傳前左右房間退回舊圖、後院退回 CSS 草地底色 */
  D.IMG.cabin_room_yard = 'island_cabin_room_yard.webp';   /* ★ v1.345.0 l2/r2 取消(沿用現有左右房間圖),只剩後院待生圖 */

  /* ── 🦦 阿獺每日輪替 ── */
  D.SHOP.daily = { itemN: 6, gearChance: 0.10, decoLimit: 1 };   /* ★ v1.342.0 老師「雜貨店的每日家具限購 1 件」— decoLimit=今日裝飾每個遊戲日最多買幾件(存檔 ISL.shop.ddDay/ddN) */   /* 每天從材料/料理商品抽 6 樣上架;10% 機率其中 1 樣換成隨機夥伴裝備(只抽已達成頭目條件的) */
  /* 夥伴裝備商店價,賣出一律半價(覆寫 v1.331.0 的舊 sell 值) */
  D.PET_GEAR_PRICE = { pg_collar:60, pg_leafmail:60, pg_featherring:60, pg_shellguard:70, pg_honeyjar:160, pg_herbsachet:160, pg_chime:200, pg_ember:220, pg_fang:600, pg_magma:900 };
  (function(){ var i, g; for(i = 0; i < D.PET_GEAR.length; i++){ g = D.PET_GEAR[i]; if(D.PET_GEAR_PRICE[g.id]){ g.price = D.PET_GEAR_PRICE[g.id]; g.sell = Math.max(1, Math.min(Math.floor(g.price / 2), D.matValue(g.cost || {}))); } } })();   /* ★ v1.333.0 老師「夥伴裝備也改成甲」:min(半價, 材料回收價);商店賣的一律 ★1 */

  /* ── ★ v1.333.0 老師「所有主角配件效果修正」(只覆寫 eff/d,取得方式與圖不動)──
     新效果鍵(index 消費點):moveP 野外/營地走路速度%(islZone 移動、islCampWalkSpd)・gutsP 致命傷 N% 保留 1HP(islBtHurtUnit 主角分支)
       reflectP 反彈實際受到傷害 N%(islBtHeroReflect)・cutP 每次受傷 −N%(islBtHurtUnit)・ailResP 所有不利狀態抵抗 +N(islResRoll/暈眩石化)
       skillP 絕招傷害與戰鬥特殊指令效果 +N%(islHeroSkMul)・apSaveP 使用 AP 時 N% 不消耗(islApPay 單一出口) */
  (function(){ var E = {
      acc_tusk:     { eff:{ atkP:10, toughP:20 },                d:'攻擊 +10%、打頭目削韌 +20%。' },
      acc_locust:   { eff:{ spdAdd:5, escAdd:30, moveP:15 },     d:'速度 +5、逃跑成功率 +30%、走路速度 +15%。' },   /* 老師採建議①:+10→+5(魔物速度只有 2~10,+10 幾乎必定先手) */
      acc_mud:      { eff:{ hpP:10, gutsP:20 },                  d:'體力上限 +10%、受到致命傷害時 20% 機率保留 1 體力。' },
      acc_claw:     { eff:{ defP:10, reflectP:50 },              d:'防禦 +10%、把受到的傷害反彈 50% 給攻擊你的魔物。' },
      acc_shadow:   { eff:{ critC:10, noMiss:1 },                d:'暴擊率 +10%、不會因隱身或熄燈落空。' },
      acc_thunder:  { eff:{ dodgeMs:500, res:{ thunder:50 } },   d:'完美閃避判定 +0.5 秒、雷抗性 +50%。' },
      acc_magma:    { eff:{ cutP:25, res:{ burn:50 } },          d:'每次受到的傷害 −25%、燒燙抗性 +50%。' },
      acc_gorgon:   { eff:{ ailResP:50 },                        d:'50% 機率抵抗所有不利狀態(暈眩、石化、中毒、燒燙、寒冷、麻痺…)。' },   /* ★ v1.386.0 老師「蛇髮女王配件的異常抵抗基礎改成 50%」(原 75:強化 +1 就碰到上限 80,後面幾級沒作用;50 → +5 時 75,強化每級都有感) */
      acc_colossus: { eff:{ skillP:20, apSaveP:30 },             d:'絕招與戰鬥指令效果 +20%、使用 AP 時 30% 機率不消耗。' }
    }, i, a;
    for(i = 0; i < D.ACCS.length; i++){ a = D.ACCS[i]; if(E[a.id]){ a.eff = E[a.id].eff; a.d = E[a.id].d; } }
  })();

  D.LOG.unshift({ v: 'v1.333.0', d: '2026-09-25', items: [
    '🦦 阿獺雜貨鋪每天換貨:材料和料理每天只上架 6 樣,偶爾(10%)會出現一件夥伴裝備!每天還有一件「今日裝飾」。',
    '🪴 新增 50 種裝飾和家具:水池、噴泉、荷花池、鞦韆、風車、沙發、書架、壁爐、水族箱……所有裝飾都能賣給阿獺換一半的貝幣。',
    '🏡 小木屋:蓋好後點門口的「🚪 進入小木屋」,裡面有客廳和左、右、後共 4 個房間,每間可以擺 20 件家具。',
    '🔍 設施和裝飾可以縮到 20%、放到 300%;新增「圖層 1~9」:數字大的會蓋住數字小的,主角和夥伴永遠在最上面。',
    '🍖 修正:餵夥伴時按「取消」其實會吃掉物品包第一格的東西、還會加親密度。現在只有真的餵了料理才算,而且每隻夥伴每天只能餵 1 次。',
    '🍯 蜂蜜小陶罐改成:使用治療技能時治療量 +30%,技能計量充能速度 +25%。🐾 夥伴裝備的圖片現在會正確顯示了。',
    '🍀 草藥香包新增:受到治療時恢復量 +25%。🪴 製作裝飾現在要花 AP(大件的比較多);自己做得出來的裝飾和夥伴裝備,賣給阿獺的價錢不會超過材料的價錢。',
    '💍 主角配件全面加強:巨螯手環會反彈傷害、泥心墜飾有機會撐住 1 體力、蛇鱗手鏡抵抗所有不利狀態、巨像之心讓 AP 有機會不消耗……到 👤 角色 → 💍 配件 看看。'
  ] });
  D.LOG.unshift({ v: 'v1.334.0', d: '2026-09-25', items: [
    '💌 留言改成「選句子」:從 20 句讚美和心情小語裡選 1~3 句,不用打字。每天可以留言 1 次(寫自己的留言板、留給好友、留給島主都算)。',
    '🎁 留言時按「＋ 附上禮物」可以一起送禮:材料一次最多 5 個、料理 1 份、夥伴裝備 1 件。原本好友名單的「🎁送禮」按鈕併進「💌留言/送禮」。'
  ] });

  /* ★ v1.335.0 老師「重新調整目前的裝飾舒適度和上限,讓玩家適當擺設家具達到當前最高舒適度」
     max:舒適度上限(index 的 AP 公式 floor(min(舒適,100)/20) 本來就只算到 100,超過從來沒效果 ⇒ 直接封頂)。
     dupN/dupMul:同一種裝飾(營地+小木屋合計)第 1 件全額、第 2 件 × dupMul(至少 1 分)、第 dupN+1 件起 0 分。
     tent:帳篷 Lv0~5 加成(沿用舊值)。74 種裝飾各擺 1 件總和 306,帳篷 +8、小木屋 +10 ⇒ 約 20 種不同裝飾就能滿 100。
     COMFORT_TIERS 改成照實列出所有門檻(舊表只寫到 50,AP 每 20 點 +1 的隱藏加成從沒列出來)。上方 v1.94.0 舊表保留不刪。 */
  D.COMFORT_RULE = { max:100, dupN:2, dupMul:0.5, tent:[0, 0, 2, 4, 6, 8] };
  D.COMFORT_TIERS = [ { at:10, t:'睡覺多回 10 體力' }, { at:20, t:'明日 AP +2' }, { at:35, t:'夜襲機率 −10%' }, { at:40, t:'明日 AP +3' },
    { at:50, t:'睡覺體力全滿' }, { at:60, t:'明日 AP +4' }, { at:80, t:'明日 AP +5' }, { at:100, t:'明日 AP +6(最高舒適度)' } ];
  /* ★ v1.335.0 老師「荒島 BOSS 的 HP 在 50%、瀕死前固定施展大絕招(重壓技),要有大特效和音效」
     D.BOSS_RULE.grd:at 觸發門檻(HP 比例,各觸發一次;一刀跨兩個門檻只放一次)、guardMul 主角有防禦時在「防禦倍率」之外再 ×、
     allyMul 主角有防禦時夥伴受傷倍率(主角喊「趴下!」)、stunMul 主角暈眩中(沒辦法防禦)只被擦到的倍率、tough 扛住後反震削韌、chg 錘類扛住多蓄力。
     D.BOSS_GRD[頭目 key]:n/e 招名、aoe 1=全體 0=只打主角、t 沿用 MON_SKILL 型別(決定打中特效;chain=雷抗性、burn=燒燙)、mul 傷害倍率、
     stun/slow/dot+dur/blind/strip 沒扛住時的附加狀態、s 放出音效、tele 預告台詞、how 防禦的動作、sci 放完後的自然知識。
     規則(index islBtBossGrd):不跳閃避鈕、智取不能取消;破韌/暈眩只會延後;蓄勢期間其他攻擊不會用掉主角的防禦。 */
  D.BOSS_RULE.grd = { at:[0.5, 0.2], guardMul:0.6, allyMul:0.6, stunMul:0.6, tough:15, chg:1 };
  D.BOSS_GRD = {
    boarking:     { n:'連根掀地',   e:'🌋', aoe:1, t:'quake',  mul:1.5, stun:1,        s:'sfx-earthquake',       tele:'獠牙深深插進土裡,整片地面開始隆起……', how:'壓低重心站穩', sci:'野豬會用鼻子和獠牙翻土找根莖和蚯蚓(拱土),力氣大到能掀起一整片草皮。' },
    locustking:   { n:'蝗群過境',   e:'🦗', aoe:1, t:'multi',  mul:1.5, strip:1,       s:'sfx-wing',             tele:'四面八方的蝗蟲全都飛起來,天空一下子暗了……', how:'縮起身體護住頭臉', sci:'蝗蟲大量聚集時會變成成群遷飛的蟲雲,躲到哪裡都一樣,只能護住頭臉等牠們飛過。' },
    mudking:      { n:'土石流',     e:'🪨', aoe:1, t:'aoe',    mul:1.5, slow:2,        s:'sfx-cleopatra-burst',  tele:'上游傳來轟隆隆的聲音,溪水突然變得好混濁……', how:'抓緊大石頭穩住', sci:'土石流又快又廣,人跑不贏。溪水突然變混濁、傳出轟隆聲都是前兆,要提早往高處避難。' },
    crabking:     { n:'巨螯鉗碎',   e:'🦀', aoe:0, t:'charge', mul:2.8, dot:4, dur:2,  s:'sfx-crack',            tele:'巨螯張到最大,盯住了你……', how:'用武器卡住鉗口', sci:'椰子蟹的鉗力是甲殼類中數一數二的,被夾住就甩不開,只能用硬東西卡住鉗口。' },
    batqueen:     { n:'迴聲震爆',   e:'〰', aoe:1, t:'aoe',    mul:1.5, stun:1,        s:'sfx-detective-burst',  tele:'蝠后張大嘴巴,洞壁開始嗡嗡震動……', how:'摀住耳朵蹲低', sci:'聲音是振動,會在洞壁之間來回反射、從四面八方傳來,身體躲不開,只能摀住耳朵。' },
    abyssshadow:  { n:'暗潮吞沒',   e:'🕳', aoe:1, t:'blind',  mul:1.5, blind:2,       s:'sfx-darkness',         tele:'湖水開始打轉,黑色的浪一波波湧上岸……', how:'抓緊岸邊屏住氣', sci:'光在水中會被吸收,越深的地方越暗;被拖進深水前要抓緊岸邊、屏住呼吸。' },
    thunderbird:  { n:'天雷直擊',   e:'⚡', aoe:0, t:'chain',  mul:2.8, stun:1,        s:'sfx-thunder',          tele:'雷雲壓到頭頂,頭髮一根根豎了起來……', how:'雙腳併攏蹲低', sci:'閃電的速度極快,看到再閃絕對來不及;打雷時要雙腳併攏、蹲低身體,遠離高處和大樹。' },
    magmabeetle:  { n:'沸騰噴霧',   e:'♨', aoe:1, t:'burn',   mul:1.5, dot:5, dur:2,  s:'sfx-blast',            tele:'尾端冒出滾燙的白煙,發出啪啪的聲響……', how:'用防具擋住臉', sci:'步行蟲(放屁蟲)會把兩種化學物質在身體裡混合,噴出接近 100°C 的滾燙霧氣;霧一散開就躲不掉。' },
    gorgonqueen:  { n:'巨蟒絞纏',   e:'🐍', aoe:0, t:'charge', mul:2.8, dot:6, dur:2,  s:'sfx-vine',             tele:'長長的身體悄悄繞到你身後……', how:'繃緊身體撐住', sci:'蟒蛇沒有毒,是用身體一圈圈纏住獵物再慢慢勒緊;被纏住就逃不了,只能繃緊身體撐住。' },
    lavacolossus: { n:'火山碎屑流', e:'🌋', aoe:1, t:'burn',   mul:1.7, dot:5, dur:2,  s:'sfx-pharaoh-burst',    tele:'火山口噴出滾滾黑煙,沿著山坡衝下來……', how:'躲在盾牌後面', sci:'火山碎屑流是高溫氣體夾著火山灰和岩塊衝下山坡,時速可以超過 100 公里,人跑不贏,只能躲在堅固的掩蔽後面。' }
  };
  /* ★ v1.335.0 老師「智取點開時畫面上方顯示提示小視窗,不要太明白告知答案」— 每隻魔物一句引導式提問,不寫出工具名稱。
     key = 魔物 k(分身/精英同 k);沒有登記的用 _def。 */
  D.WIT_HINT = {
    _def:       '仔細看看牠的樣子和習性……牠最怕什麼呢?',
    shadow:     '影子是怎麼形成的?要是四周一下子全亮起來……?',
    beetle:     '鐵甲蟲的甲殼……會是鐵做的嗎?有什麼東西特別喜歡鐵?',
    bat:        '黑漆漆的洞裡,牠是怎麼「看」路的?那對大耳朵好像很靈敏……',
    boar:       '牠其實只是受了驚的動物……動作夠快,是不是就能把牠嚇跑?',
    slime:      '黏答答的身體裡好像全是水……有什麼能把水分吸出來?',
    ember:      '燃燒需要三個條件……少了其中一個會怎樣?',
    basilisk:   '牠的目光是一道光……光碰到什麼東西會被彈回去?',
    spark:      '電流很愛穿過某些材料,卻過不了另一些材料……',
    thornvine:  '藤蔓靠什麼把水從根送到葉子?那條「水管」斷了會怎樣?',
    hornet:     '蜂群靠「氣味」互相通知有敵人……要是聞不到了呢?',
    mantis:     '牠的前腳像鐮刀一樣鋒利,正面硬拚太危險……能不能把牠整隻罩住?',
    mole:       '牠的眼睛幾乎看不見,那牠是怎麼知道外面有動靜的?',
    mittencrab: '牠揮著大螯,嘴巴卻一直動個不停……是不是肚子餓了?',
    leech:      '軟軟的身體濕答答的,好像一碰就會縮起來……',
    urchin:     '全身都是刺,徒手碰一定會痛……怎樣才能讓刺刺不進皮膚?',
    jelly:      '千萬別讓皮膚碰到那些觸手……隔著什麼才安全?',
    snakehead:  '這隻外來的大魚什麼都想吞下肚……',
    mistfrog:   '青蛙的皮膚總是濕濕的,牠其實也靠皮膚呼吸……',
    cavespider: '蛛絲很堅韌,但它是蛋白質做的……蛋白質遇到高溫會怎樣?',
    golem:      '結晶排得整整齊齊……有沒有什麼「振動」能讓它沿著紋路裂開?',
    harpy:      '牠俯衝得太快,衝下來那一刻根本轉不了彎……',
    rockslide:  '曬了一整天的熱石頭,突然遇冷會怎樣?',
    pollen:     '花粉輕飄飄地浮在空中……怎樣才能讓它飄不起來?',
    stag:       '鍬形蟲長大以後喝什麼過活?聞到甜甜的味道……',
    clockwork:  '喀啦喀啦轉的齒輪,是用什麼金屬做的?',
    wraith:     '牠躲在光照不到的暗處……能不能把光「轉個彎」送過去?',
    salamander: '牠身上的火靠熱量撐著……把熱帶走會怎樣?',
    ashcrow:    '農夫在田裡掛亮晶晶的帶子,是為了嚇走誰?',
    guardian:   '石像全身硬梆梆……巨大的振動會讓它怎麼樣?',
    boarking:   '野生動物突然聽到好大的聲響,會有什麼反應?',
    locustking: '晚上的蟲子會繞著什麼打轉?蟲群又最怕什麼熱熱亮亮、會冒煙的東西?',
    mudking:    '泥巴王全身都是水和泥……把水分抽走,牠還撐得住嗎?',
    crabking:   '螃蟹要是被翻成背朝下……還爬得起來嗎?',
    batqueen:   '牠用聲音「看」世界……如果聲音被打亂了呢?',
    abyssshadow:'光沿直線前進,照得到的地方,影子就……?',
    thunderbird:'全身帶電,碰到就麻……有什麼材料電流過不去?',
    magmabeetle:'燒得通紅的外殼,要是突然冷下來會怎樣?',
    gorgonqueen:'她的目光能把人變成石頭……要是讓目光彈回她自己身上呢?',
    lavacolossus:'滾燙的熔岩冷卻之後,會變成什麼?又脆又硬……'
  };
  D.LOG.unshift({ v: 'v1.335.0', d: '2026-09-25', items: [
    '🛡❗ 地圖頭目血量掉到一半、還有快撐不住的時候,一定會放出「大絕招」!這招閃不掉,看到預告就按 🛡 防禦扛住——扛住還能震掉牠的韌性。',
    '🧠 智取時畫面上方會出現一句小提示,想一想牠怕什麼;智取選單開著時點別隻魔物,提示和選項會跟著換。',
    '😊 舒適度最高 100:同一種裝飾第 1 件全額、第 2 件算一半、第 3 件起不加分——多擺幾種不同的裝飾和家具,大約 20 種就能住到最舒服!點 🏠 看每一級的好處。',
    '🛡 天賦加強:「敏捷」完美閃避判定 +0.1 秒、「慢活節奏」閃過一半的判定 +0.2 秒、「強健」防禦時受傷再 −15%、「止血」按防禦多回 5% 體力。'
  ] });
  /* ══ ★ v1.336.0(2026-09-25・老師「製作所有的東西都要消耗適量的貝幣」「10×等級 + 材料賣價總和的 30%」「重新合理修正所有商品買賣價格」)══
     ① 製作費(單一真相,index 的 islMakeFee 直接呼叫 D.makeFee):
        費用 = per × 等級 + 材料價值(D.matValue,即賣價表)× rate,四捨五入、最少 1。
        等級:工具看 lv 表;防具/夥伴裝備看 tier;武器新做 1、升級=升級後等級;設施新建 1、升級=升級後等級;
              料理=食材種類數;裝飾=1+⌊(舒適度−1)/3⌋。
     ② 價格三原則(整張商店表依此重算,不再手寫數字):
        ・材料賣價(SHOP.sell)維持不變——它是全島的計價單位,委託報酬、回收價都以它為準;
        ・向阿獺「買材料」= 賣價 × 3(買比賣貴,採集才划算);
        ・向阿獺「買成品」(料理/裝飾/夥伴裝備)≥ 自己做的總成本(材料價值+製作費)× 1.5(自己做一定比較省);
        ・賣成品 = min(商店價一半, 材料回收價)(沿用 v1.333.0 裁定甲:做了再賣不能賺——現在多了製作費,更不可能賺)。 */
  D.MAKE_FEE = { per: 10, rate: 0.3, buyMatMul: 3, buyMadeMul: 1.5, lv: { basket: 1, rod: 1, ironaxe: 2, ironpick: 2 } };
  D.makeFee = function(cost, lv){ var c = {}, k; for(k in cost){ if(cost.hasOwnProperty(k) && k !== '_coin') c[k] = cost[k]; } return Math.max(1, Math.round(D.MAKE_FEE.per * Math.max(1, lv || 1) + D.matValue(c) * D.MAKE_FEE.rate)); };
  D.makeTotal = function(cost, lv){ return D.matValue(cost) + D.makeFee(cost, lv); };   /* 自己做的總成本 */
  (function(){
    var S = D.SHOP, M = D.MAKE_FEE, R = {}, i, b, it, n, g, _dp = D.decoPrice;
    function kinds(c){ var k, x = 0; for(k in c){ if(c.hasOwnProperty(k)) x++; } return x; }
    for(i = 0; i < D.RECIPES.length; i++) R[D.RECIPES[i].id] = D.RECIPES[i];
    for(i = 0; i < S.buy.length; i++){
      b = S.buy[i]; if(!b.give || !b.give.item || !b.price || !b.price.shell) continue;
      it = b.give.item; n = b.give.n || 1;
      if(R[it]) b.price.shell = Math.ceil(D.makeTotal(R[it].need, Math.max(1, kinds(R[it].need))) * M.buyMadeMul) * n;
      else b.price.shell = Math.max(1, Math.round(((S.sell[it] != null) ? S.sell[it] : 1) * M.buyMatMul * n));
    }
    D.decoPrice = function(id){
      var p = _dp(id), d = null, j;
      for(j = 0; j < D.DECOS.length; j++){ if(D.DECOS[j].id === id){ d = D.DECOS[j]; break; } }
      if(d && d.cost && kinds(d.cost)) p = Math.max(p, Math.ceil(D.makeTotal(d.cost, 1 + Math.floor(Math.max(0, (d.comfort || 1) - 1) / 3)) * M.buyMadeMul));
      return p;
    };
    for(i = 0; i < D.PET_GEAR.length; i++){
      g = D.PET_GEAR[i]; if(!g.cost) continue;
      g.price = Math.max(g.price || 0, Math.ceil(D.makeTotal(g.cost, g.tier || 1) * M.buyMadeMul));
      D.PET_GEAR_PRICE[g.id] = g.price;
      g.sell = Math.max(1, Math.min(Math.floor(g.price / 2), D.matValue(g.cost)));
    }
  })();
  D.LOG.unshift({ v: 'v1.336.0', d: '2026-09-25', items: [
    '🐚 現在製作東西都要花一點貝幣:工具、武器(含升級)、防具、夥伴裝備、裝飾家具、料理、蓋設施和升級設施。等級越高、用的材料越好,花的貝幣越多;按鈕上會寫要多少。',
    '🏪 阿獺雜貨鋪重新定價:買材料比自己採集貴(採集最划算),買現成的料理、裝飾、夥伴裝備也一定比自己做貴——自己動手做最省!',
    '☁ 存檔更穩:雲端太忙的時候,進度會先存在這台平板,過一會兒自動補存上去,不會再一直跳「沒有存成功」。'
  ] });
  D.LOG.unshift({ v: 'v1.337.0', d: '2026-09-25', items: [
    '🎒 iPad 物品包、選取存入的格子變精巧了,一次看得到更多東西;換造型的選項小圖也縮小,不再擠成一團。',
    '🍳 iPad 烹飪選單的料理圖和字放大了,材料看得更清楚。',
    '🏪 雜貨鋪「戰鬥效果」改成黑色字,更好閱讀;打開選單不會再多一聲嚇人的音效;營火點著時的 🔥 移到營火正上方。',
    '🔨 敲釘子的釘板改成橫 6 × 直 5,iPad 也看得到最下面那排亮起的釘子。'
  ] });
  D.LOG.unshift({ v: 'v1.338.0', d: '2026-09-25', items: [
    '🧩 島上的解謎點:題目字變大、更好讀;選項和「先不解」按鈕變精巧,畫面更清爽。'
  ] });
  D.LOG.unshift({ v: 'v1.339.0', d: '2026-09-25', items: [
    '🌈 傳說夥伴調查的開放條件改成「已招募 15 位夥伴」:先把島上的夥伴幾乎都交成朋友,阿獺才會把調查筆記交給你。'
  ] });
  D.LOG.unshift({ v: 'v1.340.0', d: '2026-09-25', items: [
    '🥄 黑面琵鷺:「橫掃扁嘴」讓魔物睡著的機率提高到 50%;新天賦「群棲警戒」——被打時有 40% 機率讓全隊速度 +50%(1 回合),還能讓大家的技能冷卻少 1 回合。',
    '✨ 螢火蟲:天賦「冷光」變強了!在洞窟、地下層和夜晚,全隊攻擊 +15%、迴避 +15%。'
  ] });
  D.LOG.unshift({ v: 'v1.341.0', d: '2026-09-25', items: [
    '🎒 iPad 的物品包和「選取存入」視窗:格子變小一點,一排四格都完整看得到,右邊不會再被切掉。'
  ] });
  D.LOG.unshift({ v: 'v1.342.0', d: '2026-09-25', items: [
    '🔄 50 種家具多了「正面」:點家具 →「🔄 轉向」,側面 → 反過來的側面 → 正面,輪流切換。',
    '🦦 阿獺的「今日裝飾」一天只賣 1 件,買了就等明天換新的。',
    '📖 自然圖鑑改成大卡片,圖和字都變大了;每一筆都寫出「可以拿到什麼材料」,還多了「🎒 資源材料」分頁,查每種材料在哪裡拿得到。'
  ] });
  /* ── ★ v1.343.0 老師「先修料理(圖鑑圖片)」+ 同類問題一併補齊 ──
     圖鑑 CODEX 有 41 筆 img:'' ⇒ 卡片只剩 emoji:
       ① 料理 7 道:圖其實早就有(物品圖 res_d_*,背包/烹飪都在用)⇒ 改指向 ITEMS[id].img。
       ② 野外魔物 20 隻(v1.2xx 新增那批):沒有 mon_<k> 小圖示,但戰鬥立繪 bt_m_<k>_idle 都在 ⇒ 改用立繪。
       ③ 研究 4 項 / 解謎 10 處:完全沒有圖 ⇒ 先登記圖鍵 tech_<id> / pz_<區>(檔名 island_tech_<id>.png / island_pz_<區>.png,
          老師照清單生圖上傳後自動顯示,程式不必再改);沒上傳前卡片照舊退回 emoji(onerror),完整下載列為選配(index 正則已加 tech|pz)。
     只補「目前是空字串」的,已經有圖鍵的一律不動。 */
  (function(){ var i, x, it;
    for(i = 0; i < D.CODEX.length; i++){ x = D.CODEX[i]; if(x.img) continue;
      if(x.cat === 'dish'){ it = D.ITEMS[x.id]; if(it && it.img) x.img = it.img; }
      else if(x.cat === 'monster'){ if(D.IMG['bt_m_' + x.id + '_idle']) x.img = 'bt_m_' + x.id + '_idle'; }
      else if(x.cat === 'tech'){ x.img = 'tech_' + x.id; D.IMG[x.img] = 'island_tech_' + x.id + '.png'; }
      else if(x.cat === 'puzzle'){ x.img = x.id; D.IMG[x.img] = 'island_' + x.id + '.png'; }
    } })();
  D.LOG.unshift({ v: 'v1.343.0', d: '2026-09-25', items: [
    '📖 自然圖鑑的料理和 20 種野外魔物現在都有圖片了(原本只有表情符號)。'
  ] });
  D.LOG.unshift({ v: 'v1.344.0', d: '2026-09-26', items: [
    '🏡 小木屋裡可以操作主角走來走去了(方向盤/鍵盤/點地板,點兩下用跑的),走進門就換房間,還有屋內腳步聲。',
    '🌳 小木屋的「後面房間」改成「後院」,後院只能放戶外的裝飾(水池、樹、柵欄這類),室內房間照舊放家具。',
    '🔬🧩 研究、解謎點和四件抉擇裝飾、時間倒轉之貝、洞窟深處場景都換上正式圖片了。'
  ] });
  D.LOG.unshift({ v: 'v1.345.0', d: '2026-09-26', items: [
    '🏡 修正小木屋左右房間都顯示成客廳的問題,現在每個房間都是自己的樣子。'
  ] });
  D.LOG.unshift({ v: 'v1.346.0', d: '2026-09-26', items: [
    '🌳 小木屋後院換上正式的草地圖,可以一路走到柵欄邊;從下方木台階走回屋內。'
  ] });
  D.LOG.unshift({ v: 'v1.347.0', d: '2026-09-26', items: [
    '🏡 修正小木屋客廳和左右房間的圖片有時不見、只剩一片咖啡色的問題。',
    '🧍 小木屋裡的主角縮小一點,房間看起來更寬敞(走路速度不變)。'
  ] });
  D.LOG.unshift({ v: 'v1.348.0', d: '2026-09-26', items: [
    '🏕 回到營地時,主角改站在營地正上方;正上方新增「🗺 前往大地圖」出口,點一下或走過去就能到大地圖。',
    '✨ 螢火蟲的圖片縮小一半,更像一隻小小的螢火蟲。'
  ] });
  D.LOG.unshift({ v: 'v1.349.0', d: '2026-09-26', items: [
    '📱 手機橫放時,戰鬥畫面不再被切掉或疊在一起:血條排成一橫排,指令鈕全部看得到。',
    '📱 手機上的天賦星域、營地選單、採集小遊戲與結算畫面也重新排版,按鈕不會再被擋住。'
  ] });
  D.LOG.unshift({ v: 'v1.350.0', d: '2026-09-26', items: [
    '👆 營地長按設施或裝飾,讀條滿了就直接打開選單,主角不用先走過去。',
    '🗺 「前往大地圖」出口移到營地最上方邊緣,主角沿著中間的小路往上走就能出發。'
  ] });
  D.LOG.unshift({ v: 'v1.351.0', d: '2026-09-26', items: [
    '⚔ 戰鬥時海浪聲、鳥叫蟲鳴等環境音會暫停,只聽得到戰鬥音樂和音效;打完自動恢復。'
  ] });
  /* ★ v1.352.0 老師「蜂蜜太難取得,讓伐木、打倒蜜蜂都可以機率得到蜂蜜」—
     伐木每次完成有這個機率多拿 1 罐蜂蜜(品質 = 這次伐木的星數;樹洞裡常有野蜂築巢);打倒虎頭蜂兵的掉落率在 MON_BT 內改 0.5。 */
  D.HONEY_CHOP_P = 0.25;
  D.LOG.unshift({ v: 'v1.352.0', d: '2026-09-26', items: [
    '🍯 蜂蜜變好拿了:伐木有機會在樹洞裡找到蜂蜜,打倒虎頭蜂兵掉蜂蜜的機率也提高到一半。'
  ] });
  D.LOG.unshift({ v: 'v1.354.0', d: '2026-09-27', items: [
    '💇 主角頭髮不再被拉長或壓扁(八種髮型都改成等比縮放),跑步時正面、背面的身體也不會再被擠扁。'
  ] });
  D.LOG.unshift({ v: 'v1.355.0', d: '2026-09-27', items: [
    '🗡 戰鬥時主角會真的把裝備中的武器拿在手上(棍棒、石斧、長槍、弓箭、錘、迴力鏢),換武器也會立刻換。位置還在調整中,看起來怪怪的請告訴老師。'
  ] });
  D.LOG.unshift({ v: 'v1.359.0', d: '2026-09-29', items: [
    '🧑‍🤝‍🧑 拜訪好友的島時,小人位置改成每 15 秒同步一次(原本 6 秒),讓伺服器不會太忙;好友暫時沒動靜要等 45 秒才會變成留守的小人。'
  ] });
  D.LOG.unshift({ v: 'v1.360.0', d: '2026-09-29', items: [
    '🏕 營地左上角新增「營地造景」按鈕:設施或裝飾不小心拖到畫面外點不到時,打開清單按「📍 重設位置」,它就會回到營地正中央,再拖到想放的地方就好。'
  ] });
  D.LOG.unshift({ v: 'v1.361.0', d: '2026-09-30', items: [
    '🏃 主角跑步和跳躍的圖片不再壓扁、不再忽大忽小,身高和腳底跟走路對齊;剛開始跑的那一瞬間也不會再閃出奇怪的身體。'
  ] });
  D.LOG.unshift({ v: 'v1.362.0', d: '2026-09-30', items: [
    '🧑‍🎨 主角全新畫風!走路、跑步、跳躍的圖全部重畫成同一套,不會再壓扁或忽大忽小。',
    '💇 髮型各多 2 種:少年「側分微長髮」「凌亂短髮」、少女「齊瀏海短髮」「雙麻花辮」,到「🎨 換造型」試試。'
  ] });
  D.LOG.unshift({ v: 'v1.363.0', d: '2026-09-30', items: [
    '✨ 在營地按住設施或裝飾時,它會亮起一圈白色光暈,頭上也會出現名字,一眼就知道自己點到哪一個;放開手就自動消失。小木屋裡的家具也一樣。'
  ] });
  D.LOG.unshift({ v: 'v1.375.0', d: '2026-10-04', items: [
    '🐾 打倒地圖頭目(山豬王、飛蝗之王等)和島主之後,出戰的夥伴會拿到大量經驗值,頭目等級越高拿得越多,不用再打很多場小怪才能幫夥伴升級。',
    '⚡ 挑戰地圖頭目從 2 點行動力降成 1 點。',
    '🔔 阿獺雜貨鋪新增「頭目喚醒鈴」(🐚100,每天限買 1 個,打倒過任一頭目後上架):頭目還在沉睡的時候,到牠的巢穴按「使用喚醒鈴」,就能馬上再挑戰一次,不用等 7 天。'
  ] });
  D.LOG.unshift({ v: 'v1.376.0', d: '2026-10-04', items: [
    '⏳ 夥伴技能冷卻調整:親密度「生死之交」、天賦「精通」、水晶風鈴三種縮短冷卻的效果還是可以疊加,但最多只能把冷卻縮短一半(例如 4 回合最短 2 回合),不會再變成每回合都能施放。',
    '📖 夥伴詳情卡現在會顯示你實際的技能冷卻,例如「冷卻 4 回合(你的縮減 −1 → 3)」。',
    '🐾 基礎冷卻調整:石虎二段攻擊 1→2、黑面琵鷺橫掃扁嘴 2→3、綠蠵龜龜甲壁 4→3、螢火蟲螢光普照 6→5、雲豹雲影撲擊 4→3。'
  ] });
  D.LOG.unshift({ v: 'v1.377.0', d: '2026-10-04', items: [
    '🕸 洞窟的地上現在也撿得到蛛絲了:每天洞窟裡的撿取點有機會出現 🕸,走過去就能直接撿,不用再專門打盲眼穴蛛。',
    '🕊 海鷗小白的技能「海風祝禱」冷卻從 3 回合改成 4 回合(全隊回血 + 敵方命中 −25% 的效果太划算了)。'
  ] });
  /* ★ v1.378.0(2026-10-04・老師「荒島採集時的問題重複性太高,所有種類採集都新增 50 題新題目」)— 野外五種採集各 +50 題:
     採集 gather(台灣野生植物辨識、有毒植物、植物生理)、伐木 chop(森林與木材、伐木安全、碳循環)、採石 quarry(礦物辨識、岩石與地形、採石安全)、
     捕魚 fish(魚的構造與生態、釣魚技巧與安全、永續漁業)、打撈海廢 trash(回收分類、塑膠微粒、淨灘安全、源頭減量)。
     一律接在原題庫後面(a:0 正解,出題時選項即時打亂);index 的 islQuizPick 在題庫變大時會先把新加的題目出完,再進入下一輪洗牌。
     與既有題目逐題用字詞相似度比對過,避免重複;正解選項與誘答選項長度刻意拉平,不讓「最長的就是答案」。 */
  (function(){
    var A = {
      gather: [
        {"q":"台灣野外常見的「姑婆芋」長得很像芋頭,為什麼不能吃?","o":["全株有毒,誤食會口腔腫痛","它的葉子太硬,根本咬不動","它只長在海裡,採不到","它的味道太甜,吃了會蛀牙"],"a":0,"why":"姑婆芋含草酸鈣針晶,誤食會讓嘴巴和喉嚨刺痛腫脹;採芋頭類植物一定要先分清楚。"},
        {"q":"「龍葵」的果實成熟時是黑紫色,還沒成熟的綠色果實為什麼不能吃?","o":["未成熟的果實含有毒的龍葵鹼","綠色果實會讓人的皮膚變綠","綠色果實太小,吃了也不會飽","綠色果實只有鳥可以消化"],"a":0,"why":"很多茄科植物未成熟時含龍葵鹼,成熟後含量才降低;不確定的野果就不要吃。"},
        {"q":"台灣原住民常吃的「過貓」是哪一類植物的嫩葉?","o":["蕨類","苔蘚","藻類","菇類"],"a":0,"why":"過貓是過溝菜蕨捲曲的嫩芽,蕨類嫩葉長出來時會像問號一樣捲著。"},
        {"q":"山蘇長在大樹上卻不會傷害大樹,這種生活方式叫?","o":["附生","寄生","捕食","競爭"],"a":0,"why":"附生植物只是借住在樹上接收陽光與雨水,不吸大樹的養分。"},
        {"q":"「刺蔥」的樹幹上長滿尖刺,對它自己最大的好處是?","o":["防止動物啃食樹皮和嫩葉","幫助它在晚上發出亮光","讓它的葉子吸到更多雨水","讓它的根長得更深更快"],"a":0,"why":"尖刺是植物的防禦構造,讓動物不敢靠近啃咬。"},
        {"q":"愛玉子(愛玉的種子)搓洗後,水會變成果凍狀,主要是因為種子裡有?","o":["果膠","澱粉","油脂","鹽分"],"a":0,"why":"愛玉子外層含有大量果膠,在水裡搓洗就會釋放出來並凝結成凍。"},
        {"q":"野生的桑椹顏色從紅色變成深紫黑色,通常表示?","o":["果實成熟、比較甜","果實已經發霉壞掉","果實被雨水染了色","果實裡長了蟲子"],"a":0,"why":"很多果實成熟時顏色變深、糖分增加,吸引動物來吃並幫忙傳播種子。"},
        {"q":"採集野生懸鉤子(野草莓)時要小心,因為它的莖上有?","o":["倒刺","毒液","黏液","電流"],"a":0,"why":"懸鉤子的莖和葉柄上有彎曲的小倒刺,採的時候容易刮傷手。"},
        {"q":"野薑花聞起來很香,它常常長在哪裡?","o":["溪邊潮濕的地方","乾燥的沙漠","終年結冰的高山","海底的沙地"],"a":0,"why":"野薑花喜歡潮濕、有水的環境,溪流兩岸和溝渠旁最常見。"},
        {"q":"車前草常長在人來人往的步道上,它的葉子貼著地面,好處是?","o":["被踩踏也不容易折斷","可以把路人絆倒","能吸收鞋子上的泥土","讓它長得比樹還高"],"a":0,"why":"車前草的葉子平貼地面、葉脈很有韌性,所以很耐踩。"},
        {"q":"馬齒莧的莖葉肥厚多汁,這種構造主要幫助它?","o":["儲存水分、耐乾旱","在水裡游泳","捕捉小蟲來吃","吸引鳥來築巢"],"a":0,"why":"肥厚的莖葉能存水,讓馬齒莧在大太陽和乾燥的地方也活得下去。"},
        {"q":"魚腥草的葉子揉一揉會有魚腥味,這種味道對它的作用最可能是?","o":["趕走想吃它的動物","吸引魚游過來","讓葉子變得更綠","幫助它在夜裡發光"],"a":0,"why":"很多植物會產生特別的氣味,讓草食動物或昆蟲不想吃它。"},
        {"q":"破布子(樹子)的果實常被拿來醃漬,醃漬能保存食物是因為?","o":["鹽分讓細菌難以生長","醃過的食物會自己發熱","醃過的食物重量變輕","醃過的食物會變成石頭"],"a":0,"why":"高鹽環境會把細菌細胞裡的水分拉出來,細菌就很難繁殖。"},
        {"q":"香蕉跟蘋果放在一起,香蕉會熟得比較快,這是因為水果會釋放?","o":["乙烯","氧氣","二氧化碳","氮氣"],"a":0,"why":"成熟的水果會放出乙烯氣體,乙烯會讓旁邊的水果加快成熟。"},
        {"q":"秋天有些樹葉會變黃變紅,主要是因為?","o":["葉綠素分解,其他色素露出來","樹葉被太陽曬到烤焦","樹葉吸收了土壤裡的油漆","樹葉沾到很多花粉"],"a":0,"why":"天冷時葉綠素慢慢分解,原本被綠色蓋住的黃色、紅色色素就顯現出來。"},
        {"q":"花朵顏色鮮豔、又有香味,主要是為了吸引誰?","o":["幫忙傳粉的昆蟲或鳥","想吃葉子的毛毛蟲","在附近築巢的螞蟻","路過的人類"],"a":0,"why":"鮮豔的花色和香氣是在吸引蜜蜂、蝴蝶、鳥等傳粉者。"},
        {"q":"夜晚才開花、花色常是白色的植物,大多靠誰傳粉?","o":["夜行性的蛾或蝙蝠","白天出沒的蜜蜂","海裡游來游去的魚","地底下鑽的蚯蚓"],"a":0,"why":"白色花在月光下比較顯眼,夜行的蛾和蝙蝠能找到它們。"},
        {"q":"玉米的鬚其實是什麼構造?","o":["雌花的花柱","果實的根","被風吹斷的葉子","蟲子吐的絲"],"a":0,"why":"每一根玉米鬚都連著一顆玉米粒,花粉落在鬚上,那顆玉米粒才會長出來。"},
        {"q":"草莓表面一顆顆小小的「點點」,其實是?","o":["真正的果實(瘦果)","草莓的皮膚毛細孔","草莓長出的小葉子","蟲產在表面的卵"],"a":0,"why":"草莓紅色多汁的部分是膨大的花托,表面的小點點才是真正的果實,裡面各有一顆種子。"},
        {"q":"鳳梨是由什麼長成的?","o":["很多朵小花一起長成的","一顆很大的種子","鳳梨樹的根","一片捲起來的葉子"],"a":0,"why":"鳳梨是許多小花的果實擠在一起長成的「聚合果」,表面每一格原本都是一朵花。"},
        {"q":"竹子開花之後,常會出現什麼現象?","o":["整片竹林一起枯死","竹子突然長成大樹","竹子變成會走路的竹筍","竹子葉子全部變藍"],"a":0,"why":"很多竹子好幾十年才開一次花,開花結果後成片的竹子會一起枯死,再由種子重新長出來。"},
        {"q":"含羞草的葉子被碰到就會合起來,主要原因是?","o":["葉枕細胞的水分快速流失","葉子突然長出肌肉","葉子被嚇到睡著","葉子裡的蟲子在推"],"a":0,"why":"葉柄基部的葉枕細胞受到刺激後水分迅速移動,葉片就垂下閉合。"},
        {"q":"豬籠草的「籠子」是由什麼變成的?","o":["葉子","花朵","根","果實"],"a":0,"why":"豬籠草的捕蟲籠是葉子特化而成,能分泌消化液分解掉進去的小蟲。"},
        {"q":"下列哪一種植物是用「走莖」在地上蔓延繁殖?","o":["草莓","玉米","稻子","向日葵"],"a":0,"why":"草莓會長出貼地的走莖,碰到土就生根長出新的小苗。"},
        {"q":"馬鈴薯放久了表皮變綠或發芽,為什麼不要吃?","o":["會產生有毒的龍葵鹼","會讓人變得很想睡覺","會讓牙齒變成綠色","營養會變成兩倍"],"a":0,"why":"馬鈴薯發芽和變綠的部位含龍葵鹼,吃多了會中毒。"},
        {"q":"向日葵的花盤小時候會跟著太陽轉,這種現象叫?","o":["向光性","向地性","向水性","向觸性"],"a":0,"why":"植物向著光生長的特性叫向光性,能讓葉子接收更多陽光。"},
        {"q":"植物的根總是往下長,主要是因為感受到?","o":["地心引力","月亮的光","風的方向","鳥的叫聲"],"a":0,"why":"根有向地性,會順著重力往下長,把植物固定住也找得到水。"},
        {"q":"把綠豆放在黑暗的地方長,豆芽會變得?","o":["又白又細長","又綠又粗短","變成紅色","完全不會長"],"a":0,"why":"沒有光就無法製造葉綠素,豆芽會變白,而且拚命往上長想找光。"},
        {"q":"採下來的空心菜插在水裡還能繼續活一陣子,主要因為莖能?","o":["吸水並長出新的根","自己製造泥土","在水裡行光合作用變成魚","把水變成養分給葉子"],"a":0,"why":"空心菜的莖節很容易長出不定根,所以插在水裡能活。"},
        {"q":"樹木最外層的樹皮如果被剝掉一整圈,樹會死掉,主要是因為?","o":["葉子做的養分送不到根","樹會冷到整棵結成冰","樹的年輪全部消失掉","樹會被大風整棵吹走"],"a":0,"why":"樹皮內側有負責運送養分的韌皮部,剝一整圈就切斷了養分輸送路線。"},
        {"q":"松樹的葉子細細長長像針一樣,好處是?","o":["減少水分散失","讓松鼠比較好拿","幫助它在水裡游泳","讓雨水全部流進樹幹"],"a":0,"why":"針葉表面積小、外層有蠟質,水分不容易散失,所以能在寒冷乾燥的地方生長。"},
        {"q":"台灣高山上的植物常常長得矮矮的、貼著地面,主要原因是?","o":["高山風大、溫度低","高山的土太甜","高山沒有任何陽光","高山的動物太愛爬樹"],"a":0,"why":"矮小貼地能避開強風、保住溫度,是高山植物的生存策略。"},
        {"q":"採集嫩芽時,只摘頂端的一小段,植物反而會長出更多分枝,這是因為?","o":["頂芽被摘掉後側芽開始生長","植物生氣了就會長更多","頂芽會跑到旁邊重新長","摘下來的嫩芽會自己長回去"],"a":0,"why":"頂芽會抑制側芽生長(頂芽優勢),摘掉頂芽後側芽就冒出來了。"},
        {"q":"觀察一片葉子,葉子表面亮亮的一層蠟質主要功用是?","o":["防止水分蒸發太快","讓葉子變得比較好吃","讓葉子可以導電","讓葉子在晚上發光"],"a":0,"why":"葉片表面的角質蠟層能減少水分散失,也能擋住一些病菌。"},
        {"q":"植物的根上通常有很多細細的根毛,主要是為了?","o":["增加吸收水分的面積","讓根長得比較漂亮","幫助根在土裡走路","讓蚯蚓有地方休息"],"a":0,"why":"根毛讓根和土壤接觸的面積大很多,吸水吸養分就更有效率。"},
        {"q":"「一年生」植物的意思是?","o":["一年內發芽、開花、結果然後死亡","每一年只會長高大約一公分","一年當中只能被人採集一次","每一年都要換一個新地方生長"],"a":0,"why":"一年生植物在一年裡走完一生,靠種子留下下一代。"},
        {"q":"許多野花在早上開、下午就合起來,這和什麼有關?","o":["光線和溫度的變化","風向一直改變","附近的人說話太吵","花朵覺得太累了"],"a":0,"why":"很多花對光和溫度很敏感,環境改變時花瓣細胞的生長速度不同,就開開合合。"},
        {"q":"為什麼採集水果時,要盡量保留果蒂(蒂頭)?","o":["比較不容易從傷口腐爛","果蒂可以讓水果變大","保留果蒂水果會發光","果蒂是水果最好吃的部分"],"a":0,"why":"果蒂拔掉會留下傷口,細菌和黴菌容易從那裡進去讓水果變壞。"},
        {"q":"把剛採的葉菜用濕布包起來放在陰涼處,主要是為了?","o":["減少水分流失、保持新鮮","讓葉菜繼續長大","讓葉菜變成另一種植物","讓葉菜的顏色變紅"],"a":0,"why":"葉菜採下後還會蒸散水分,保濕又陰涼能讓它比較不會枯萎。"},
        {"q":"野外看到一大片「同一種」外來植物長滿整片山坡,最可能的問題是?","o":["擠掉本地植物的生長空間","讓山坡變得比較漂亮所以沒問題","讓動物有更多種類的食物","讓土壤變得完全沒有水"],"a":0,"why":"外來種若沒有天敵就會大量蔓延,本地植物和依賴它們的動物都會受影響。"},
        {"q":"「小花蔓澤蘭」被稱為綠色殺手,主要是因為它會?","o":["爬滿其他植物、遮住陽光","把其他植物的根吃掉","在晚上偷偷搬家","讓附近的水變成鹹的"],"a":0,"why":"小花蔓澤蘭長得非常快,會覆蓋在其他植物上面,讓它們照不到光而死掉。"},
        {"q":"觀察植物時拿放大鏡看葉子背面,常常可以看到?","o":["小小的氣孔或蟲卵","很多小小的眼睛","發光的電線","一排排的牙齒"],"a":0,"why":"葉背通常氣孔比較多,也常有昆蟲在那裡產卵。"},
        {"q":"採集到的花瓣用重物壓平乾燥,可以做成?","o":["壓花標本","新的種子","可以吃的糖果","塑膠片"],"a":0,"why":"把花壓平吸乾水分,就能保存形狀和顏色,做成標本記錄。"},
        {"q":"製作植物標本時,在旁邊寫上採集日期與地點,最重要的目的是?","o":["讓之後的人知道它在哪裡、何時出現","讓整份標本看起來更整齊漂亮","讓標本變得比較重而不容易移動","讓標本放在桌上時不會被風吹走"],"a":0,"why":"標本加上時間地點,才是有科學價值的紀錄,可以比較不同年份的變化。"},
        {"q":"在野外摸到「咬人狗」或「咬人貓」被刺到後,下列哪個處理比較合適?","o":["用清水沖洗,不要搓揉","趕快用手大力搓揉","用口水塗在傷口上","用沙子用力磨掉"],"a":0,"why":"刺毛會釋放刺激物質,搓揉會讓刺毛更深入,先用水沖並盡快求助。"},
        {"q":"植物製造養分時會釋放出什麼氣體,讓動物可以呼吸?","o":["氧氣","氮氣","氦氣","一氧化碳"],"a":0,"why":"光合作用會吸收二氧化碳、放出氧氣。"},
        {"q":"森林被稱為「天然的水庫」,主要是因為?","o":["樹根和落葉層能讓雨水慢慢滲進地下","森林裡面藏著很多裝水的大水桶","樹木會把下的雨水全部喝得精光","森林會讓天空一直不停地下雨"],"a":0,"why":"落葉和土壤像海綿一樣吸住雨水再慢慢釋放,減少洪水也讓溪流常年有水。"},
        {"q":"苔蘚常長在潮濕陰暗的石頭上,它沒有真正的根,主要靠什麼吸水?","o":["整個植物體表面","頭頂上的花朵","身體裡的骨頭","長長的樹幹"],"a":0,"why":"苔蘚沒有維管束和真正的根,直接用身體表面吸收水分,所以喜歡潮濕環境。"},
        {"q":"看到一棵樹的樹幹北面長了比較多青苔,最可能的原因是?","o":["那一面比較陰涼潮濕","北邊的青苔比較愛往上爬","北面的樹皮比較好吃","青苔都在躲避月亮"],"a":0,"why":"背光的一面比較潮濕,青苔比較容易生長;但這只能當參考,不能完全拿來判斷方向。"},
        {"q":"為了讓同一片野地明年還有得採,採集果實時最好?","o":["留一些果實給動物和種子繁殖","把全部果實都採光帶走","把植物整株砍下來比較快","採不完的就踩爛"],"a":0,"why":"留下部分果實,動物有食物,種子也能散播長出新植物,資源才能長久。"}
      ],
      chop: [
        {"q":"樹木的年齡,除了數年輪之外,也可以從哪裡大概推測?","o":["樹幹的粗細","葉子的顏色","樹上的鳥巢數量","樹根的味道"],"a":0,"why":"同一種樹在相似環境下,通常越老樹幹越粗,但最準確的還是數年輪。"},
        {"q":"砍樹前要先觀察樹冠的傾斜方向,主要是為了?","o":["預測樹會往哪邊倒下","看樹上有沒有果子","算樹有幾片葉子","知道今天會不會下雨"],"a":0,"why":"樹通常會往樹冠比較重、傾斜的那一邊倒,事先判斷才能避開危險。"},
        {"q":"大樹快倒下時,伐木的人會大喊「倒樹了!」,目的是?","o":["提醒附近的人遠離","讓樹倒得比較慢","嚇走樹上的蟲","讓斧頭變得更利"],"a":0,"why":"倒下的大樹非常危險,先大聲提醒,確定附近沒人才安全。"},
        {"q":"斧頭的刀刃要定期磨利,原因是?","o":["刀刃越利,壓力越集中、越省力","磨過的斧頭會比較輕","鈍的斧頭比較不會生鏽","磨刀可以讓樹自己倒下"],"a":0,"why":"同樣的力量集中在越小的面積,壓力就越大,鋒利的刀刃更容易切進木頭。"},
        {"q":"斧頭用完沒擦乾就收起來,鐵做的斧刃很容易?","o":["生鏽","變成木頭","融化","變透明"],"a":0,"why":"鐵碰到水和空氣中的氧會慢慢氧化生鏽,用完擦乾、上點油可以保護它。"},
        {"q":"樹幹裡負責把根吸收的水往上送的組織叫?","o":["木質部","韌皮部","葉綠體","花粉管"],"a":0,"why":"木質部的導管把水和礦物質從根運到葉子;我們用的木材大多就是木質部。"},
        {"q":"為什麼有些樹的年輪一邊比較寬、一邊比較窄?","o":["兩側照到的陽光或受力不同","樹木會偷偷地一直轉圈圈","有一邊被蟲子啃食掉了","年輪會跟著月亮移動"],"a":0,"why":"向陽或受風、斜坡等因素讓樹幹兩側生長速度不同,年輪寬窄就不一樣。"},
        {"q":"熱帶地區四季溫度差不多的樹,年輪通常?","o":["比較不明顯","比較寬又清楚","一年會長十圈","完全是黑色的"],"a":0,"why":"年輪來自季節生長快慢的差異,四季變化小的地方,年輪就不明顯。"},
        {"q":"伐木後把樹枝修掉再搬運,主要好處是?","o":["比較好搬、不會卡住","木頭會變得比較重","樹枝會自己長回去","木頭會變成別的顏色"],"a":0,"why":"修掉樹枝後樹幹變成長條形,拖或扛都比較容易。"},
        {"q":"為什麼伐木要避開鳥類築巢、繁殖的季節?","o":["避免破壞鳥巢和幼鳥","因為鳥會幫忙砍樹","因為那時候樹比較硬","因為那時候斧頭會壞"],"a":0,"why":"繁殖季節砍樹會讓鳥巢和雛鳥受到傷害,也影響下一代。"},
        {"q":"濕的木頭比乾的木頭重很多,多出來的重量主要是?","o":["木頭裡的水","木頭裡的空氣","木頭裡的石頭","木頭裡的光"],"a":0,"why":"剛砍下的生材含水量很高,曬乾後水分蒸發就變輕了。"},
        {"q":"木頭曬乾的過程中會出現裂縫,主要原因是?","o":["外層乾得快、收縮比內層多","木頭被太陽直接曬到燒焦了","木頭裡面的蟲一直在敲打","木頭吸收了太多的水分"],"a":0,"why":"木材表面先乾先收縮,內外收縮不一致,就容易裂開。"},
        {"q":"把木頭堆起來曬乾時,中間要墊木條留縫隙,目的是?","o":["讓空氣流通、乾得均勻","讓木頭堆看起來更美觀","讓螞蟻有路可以爬過去","讓木頭自己慢慢發熱"],"a":0,"why":"有縫隙通風,水分才能從每一面散出去,也比較不會發霉。"},
        {"q":"下列哪一種木頭的特性最適合做船?","o":["質輕、耐水、不易腐爛","很重、一碰水就爛","會吸很多水的","很脆、一敲就碎"],"a":0,"why":"造船要輕才浮得高,也要耐得住長期泡水。"},
        {"q":"台灣早期常用來做家具的「檜木」,最大的特色之一是?","o":["有香氣而且不容易被蟲蛀","顏色是藍色的","會在晚上發光","摸起來是軟的像棉花"],"a":0,"why":"檜木含有芬多精等精油,有香味又能防蟲防腐,是很珍貴的木材。"},
        {"q":"被雷打過、樹幹中空的老樹,最可能變成什麼動物的家?","o":["貓頭鷹或松鼠","海裡的大鯨魚","沙灘上的海龜","池塘裡的小蝦子"],"a":0,"why":"樹洞是很多鳥類和小型哺乳動物的家,所以森林裡留一些老樹也很重要。"},
        {"q":"樹砍倒後留下的樹樁,有些會長出新芽,這種現象叫?","o":["萌櫱(萌芽更新)","光合作用(製造養分)","落葉(葉子掉落)","開花(長出花朵)"],"a":0,"why":"不少闊葉樹的根還活著,會從樹樁旁冒出新芽重新長成小樹。"},
        {"q":"用鋸子鋸木頭時,鋸齒左右交錯排列,主要好處是?","o":["鋸縫比鋸片寬,鋸子才不會卡住","鋸起來會發出好聽的音樂聲","讓鋸下來的木屑變成彩色的","讓整把鋸子變得比較輕巧"],"a":0,"why":"鋸齒交錯讓切出來的縫比鋸片稍寬,鋸片就不容易被木頭夾住。"},
        {"q":"兩個人一起拉大鋸子鋸大樹時,最重要的是?","o":["兩人節奏一致、輪流出力","兩人同時用力往自己拉","一個人推、一個人睡覺","越快越好不用看"],"a":0,"why":"雙人鋸要一推一拉配合節奏,才省力又安全。"},
        {"q":"砍樹時腳要站穩、兩腳分開,主要是為了?","o":["保持平衡、避免受傷","讓斧頭變得更重","讓樹倒得更快","讓地面不會震動"],"a":0,"why":"站穩重心才不會揮空或滑倒,斧頭也比較不會砍到自己。"},
        {"q":"斧頭揮下去時,視線應該看哪裡?","o":["看著要砍的位置","看著天空","看著自己的腳","閉上眼睛"],"a":0,"why":"眼睛盯著落點,手才知道往哪裡揮,才砍得準又安全。"},
        {"q":"樹木的「心材」顏色通常比較深,原因是?","o":["已經不輸送水分、累積了很多物質","被太陽從外面慢慢曬黑了","那是樹木生病腐爛的部位","下雨時雨水滲進去染色的"],"a":0,"why":"心材是比較老的木質部,不再運水,累積了樹脂、單寧等物質,顏色變深也更耐腐。"},
        {"q":"為什麼建造房屋時,常選擇比較耐腐的「心材」當柱子?","o":["不容易被蟲蛀和腐爛","心材比較好咬","心材會自己長高","心材比較容易燒起來"],"a":0,"why":"心材含有較多防腐物質,當支撐結構比較耐用。"},
        {"q":"一棵大樹的樹根範圍,通常大約有多大?","o":["和樹冠差不多寬,甚至更寬","只有一隻手掌那麼大","只有樹幹正下方一點點","根本沒有根"],"a":0,"why":"樹根常向四周延伸到和樹冠差不多寬,才能穩穩抓住土壤。"},
        {"q":"山坡上的樹被大量砍光,下大雨時最可能發生?","o":["土石流或山崩","山坡長出更多樹","雨水會變成雪","溪水會變乾淨"],"a":0,"why":"沒有樹根抓住土壤,大雨一沖,土石就容易崩落。"},
        {"q":"砍一棵樹之後再種回一棵樹苗,這個做法稱為?","o":["造林(植樹更新)","開墾(開發成農地)","伐光(全部砍光)","燃燒(放火燒掉)"],"a":0,"why":"砍多少就種回多少,森林資源才能一直使用下去。"},
        {"q":"一般來說,種下的樹苗要長成可以利用的大樹,需要?","o":["好幾年到幾十年","只要睡一個晚上","大約一個星期","大約一百分鐘"],"a":0,"why":"樹木生長很慢,所以砍樹要有計畫,不能只顧眼前。"},
        {"q":"樹皮厚又粗糙的樹,對抗森林小火災的能力通常?","o":["比較強","比較弱","完全沒有差別","會讓火更大"],"a":0,"why":"厚樹皮像隔熱衣,能保護裡面的形成層不被火燒死。"},
        {"q":"樹幹裡讓樹年年長粗的那一層薄薄組織叫?","o":["形成層","年輪","樹心","樹脂"],"a":0,"why":"形成層夾在木質部和韌皮部之間,往內長木材、往外長樹皮。"},
        {"q":"把斧頭的柄做得比較長,砍的時候會怎樣?","o":["揮動速度更快、力量更大","斧頭本身會變得比較輕","斧頭比較不容易損壞","對砍的效果完全沒有差別"],"a":0,"why":"柄越長,斧頭末端揮動的距離越長、速度越快,砍下去的力量也越大。"},
        {"q":"用楔子劈開木頭時,楔子越敲越深,木頭就會?","o":["被推開裂成兩半","變得更硬","長出新的樹枝","越來越重"],"a":0,"why":"楔子是斜面的應用,把往下的力量變成往兩側推開的力量。"},
        {"q":"木頭順著木紋劈開比較容易,主要原因是?","o":["木材纖維是一條條縱向排列","木紋是人們事先畫上去的","逆著劈會讓木頭生氣","木紋裡面藏著很多的水"],"a":0,"why":"木材纖維沿著樹幹方向排列,順著纖維劈只要把它們分開就好。"},
        {"q":"松樹被割傷後會流出黏黏的松脂,對松樹的用處是?","o":["封住傷口、防止病菌進入","讓松樹長出很多漂亮的花","讓松樹的樹幹變得更甜","幫松樹吸引鳥類飛來築巢"],"a":0,"why":"松脂像天然的OK繃,封住傷口並阻擋蟲子與病菌。"},
        {"q":"在森林裡找到的倒木上長滿青苔和菇,表示它?","o":["正在被分解、回歸土壤","是不久前才剛剛倒下的","永遠都不會腐爛分解","不久之後會再站起來"],"a":0,"why":"倒木被真菌、細菌與小蟲分解,養分慢慢回到土壤,是森林的循環。"},
        {"q":"留下部分枯倒木在森林裡,對生態的好處是?","o":["提供昆蟲、菇類和小動物棲息","讓整座森林看起來比較凌亂","阻止所有的動物通過森林","讓森林裡的樹木長得比較慢"],"a":0,"why":"枯倒木是很多生物的家與食物,也是養分回到土壤的過程。"},
        {"q":"伐木工作時戴手套,主要是為了?","o":["防止木刺和起水泡","讓手變得比較暖","讓斧頭看起來比較酷","讓樹比較好砍"],"a":0,"why":"粗糙的樹皮和木刺容易刮傷手,長時間握斧柄也會磨出水泡。"},
        {"q":"下列哪一種情況「不適合」去砍樹?","o":["颱風天風很大的時候","天氣晴朗的白天","有大人陪同時","工具準備齊全時"],"a":0,"why":"強風會讓樹倒的方向無法預測,樹枝也可能被吹斷砸下,非常危險。"},
        {"q":"一根木頭的一端放在地上、另一端抬起來,抬起那一端最省力的抓法是?","o":["抓在離地面最遠的末端","抓在最靠近地面的地方","抓在正中間","怎麼抓都一樣"],"a":0,"why":"木頭著地的那端像支點,手離支點越遠,施力臂越長越省力。"},
        {"q":"把大木頭放在圓木上推,可以輕鬆移動,是因為?","o":["滾動摩擦比滑動摩擦小","圓木會自己往前跑","木頭變輕了","地面會幫忙推"],"a":0,"why":"滾動時接觸面阻力比在地上拖小很多,古人就是這樣搬運巨石和大木頭。"},
        {"q":"樹木吸收二氧化碳、存進木頭裡,所以樹木對地球的好處是?","o":["減少空氣中的溫室氣體","讓空氣變得比較冷","讓天空變成綠色","製造更多的雨"],"a":0,"why":"樹木生長時把碳存進樹幹,森林是地球重要的「碳庫」。"},
        {"q":"燒木頭時會把存在木頭裡的碳變成什麼釋放出來?","o":["二氧化碳","氧氣","水銀","鹽巴"],"a":0,"why":"燃燒是木頭和氧氣反應,碳變成二氧化碳回到空氣中。"},
        {"q":"同樣重量的木材,下列哪一種用途能把碳「存」最久?","o":["做成房屋和家具","當成柴火直接燒掉","隨便丟在馬路旁","長期泡在水池裡"],"a":0,"why":"做成耐用的建材或家具,木頭裡的碳就能保存很多年不會釋放出來。"},
        {"q":"一棵樹的樹枝,通常越往上越?","o":["細","粗","重","硬"],"a":0,"why":"樹枝越往上越細越輕,樹才不會頭重腳輕被風吹倒。"},
        {"q":"竹子是草本植物還是木本植物?","o":["草本植物(禾本科)","木本植物(有堅硬樹幹)","不是植物(是一種動物)","是菇類(生長在潮濕處)"],"a":0,"why":"竹子雖然長得高又硬,其實是禾本科的草,所以它沒有年輪。"},
        {"q":"竹子沒有年輪,是因為它?","o":["莖不會一年一年長粗","長得太快來不及畫","年輪都藏在根裡","被人擦掉了"],"a":0,"why":"竹子長到一定粗細後就不再變粗,只會變硬,所以沒有年輪。"},
        {"q":"剛砍下來的竹子容易長蟲,傳統的處理方法常是?","o":["泡水或煙燻","塗上蜂蜜","放進冰箱","埋進沙裡"],"a":0,"why":"泡水能把竹子裡吸引蟲的糖分和澱粉去掉,煙燻也能防蟲。"},
        {"q":"樹上掛著的蜂巢,伐木前應該怎麼做?","o":["先避開那棵樹、找大人處理","直接拿起斧頭把蜂巢敲下來","撿起石頭用力朝蜂巢丟過去","爬到樹上去拿裡面的蜂蜜"],"a":0,"why":"驚擾蜂巢會被群蜂攻擊,非常危險,一定要避開。"},
        {"q":"木頭浮在水上時,通常會有一部分沉在水面下,沉下去的多寡和什麼有關?","o":["木頭的密度","木頭的顏色","木頭的形狀是不是好看","木頭有沒有名字"],"a":0,"why":"密度越接近水,沉下去的比例越多;密度很小的木頭浮得比較高。"},
        {"q":"砍樹的缺口通常砍成什麼形狀,樹才比較好控制倒的方向?","o":["V 字形的楔形缺口","圓形的洞","一條直直的細線","星星形狀"],"a":0,"why":"在倒的方向砍出楔形缺口,再從另一側鋸進去,樹就會順著缺口倒下。"},
        {"q":"森林裡只挑「生病或太擠」的樹砍掉,留下的樹會?","o":["得到更多陽光和空間,長得更好","會因為少了同伴全部跟著枯死","會慢慢變成竹子之類的植物","就會停止長大、維持原樣"],"a":0,"why":"適度疏伐減少競爭,留下的樹長得更健康,森林也更穩定。"}
      ],
      quarry: [
        {"q":"敲石頭時一定要戴護目鏡,主要是為了防止什麼?","o":["碎石噴進眼睛","石頭變得太重","石頭發出太大聲音","手指變成石頭"],"a":0,"why":"敲擊時石屑會高速飛出,眼睛受傷很難恢復。"},
        {"q":"花崗岩裡常看到一顆顆亮晶晶、像玻璃的礦物,通常是?","o":["石英","鹽巴","冰塊","糖"],"a":0,"why":"石英是常見的造岩礦物,透明或白色、很硬,花崗岩裡常有。"},
        {"q":"雲母這種礦物最大的特徵是?","o":["可以一片一片剝成薄片","放進水裡就會慢慢溶化","有很強的磁性會吸鐵","只要一碰就會變成粉末"],"a":0,"why":"雲母有完全的解理,可以剝成很薄、亮亮的片狀。"},
        {"q":"用磁鐵靠近一顆黑色礦石,礦石被吸住了,它最可能含有?","o":["鐵(磁鐵礦)","金(黃金礦石)","鹽(岩鹽礦石)","石英(水晶礦石)"],"a":0,"why":"磁鐵礦含大量鐵,有天然的磁性。"},
        {"q":"礦物的「條痕」是指?","o":["礦物在白色素燒板上刮出的粉末顏色","礦物表面一條條細細的裂縫","礦物被雨水沖刷留下的痕跡","礦物在太陽下照出來的影子"],"a":0,"why":"同一種礦物外表顏色可能不同,但條痕顏色通常固定,可用來辨識。"},
        {"q":"莫氏硬度表中,最硬的天然礦物是?","o":["鑽石","石膏","滑石","方解石"],"a":0,"why":"莫氏硬度 10 是鑽石,1 是滑石。"},
        {"q":"指甲可以刮出痕跡的礦物,硬度通常比較?","o":["低(很軟)","高(很硬)","剛好等於鑽石","沒有硬度"],"a":0,"why":"指甲硬度約 2.5,能被指甲刮傷的礦物都很軟,例如滑石、石膏。"},
        {"q":"大理石做的雕像放在戶外很多年後表面變粗糙,常見原因是?","o":["酸雨讓碳酸鈣慢慢溶解","雕像自己慢慢長大變粗","雕像被月光慢慢曬傷了","雕像被池裡的魚咬壞了"],"a":0,"why":"大理石主要成分是碳酸鈣,遇到酸性雨水會慢慢被溶蝕。"},
        {"q":"頁岩容易一層一層剝開,是因為它屬於?","o":["沉積岩","火成岩","變質岩中的大理岩","礦泉水"],"a":0,"why":"頁岩由細泥一層層沉積壓緊而成,所以有薄薄的層理。"},
        {"q":"在石頭裡找到貝殼化石,表示這塊地方很久以前可能是?","o":["海底","沙漠","火山口","冰河頂端"],"a":0,"why":"貝殼化石說明這些岩層是在海裡沉積形成,後來才被抬升到陸地。"},
        {"q":"岩石受到高溫高壓、但沒有熔化,改變成另一種岩石,叫做?","o":["變質岩","火成岩","沉積岩","隕石"],"a":0,"why":"像石灰岩變成大理岩、頁岩變成板岩,都是變質作用。"},
        {"q":"石灰岩地形常出現地下河和洞穴,主要是因為?","o":["石灰岩會被含二氧化碳的雨水慢慢溶解","石灰岩裡住著會挖洞的動物","石灰岩遇到太陽就會融化變形","石灰岩天生是空心、本來就有洞"],"a":0,"why":"雨水溶了二氧化碳變成弱酸,慢慢把石灰岩溶出地下河道和洞穴,這叫做喀斯特地形。"},
        {"q":"板岩常被拿來做屋頂或石板,主要是因為它?","o":["能劈成平整的薄片","會吸水變成海綿","很輕可以浮在水上","摸起來是熱的"],"a":0,"why":"板岩有很好的劈理,可以剝成平整的板片,台灣原住民的石板屋就常用板岩。"},
        {"q":"火山噴出的岩漿很快冷卻,形成的岩石顆粒通常?","o":["很細小,甚至像玻璃","大大的,一顆顆很明顯","全部是透明的","全部是金子"],"a":0,"why":"冷卻得太快,礦物來不及長大,所以顆粒細小;黑曜岩就像玻璃。"},
        {"q":"浮石可以浮在水上,是因為?","o":["裡面有很多氣孔","它是用木頭做的","它很冰","它會游泳"],"a":0,"why":"岩漿裡的氣體在冷卻時留下許多小孔,讓浮石密度比水小。"},
        {"q":"澎湖的玄武岩柱子常是幾邊形的柱狀?","o":["六邊形左右的多邊形","完美無缺的正圓形","只有三個角的三角形","尖尖的五角星星形"],"a":0,"why":"熔岩冷卻收縮時會裂成多邊形的柱狀節理,最常見的是六邊形附近。"},
        {"q":"敲石器時,用另一顆硬石頭打擊的技巧叫?","o":["打製(敲擊剝片)","研磨(用沙子磨光)","燒烤(用火慢慢烤)","冷凍(放進冰裡凍)"],"a":0,"why":"用石錘敲擊石核,剝下有鋒利邊緣的石片,這是最古老的石器製作方法。"},
        {"q":"用砂岩來磨刀子,是利用砂岩的什麼特性?","o":["表面粗糙、有顆粒","亮晶晶會發亮光","質地很軟可以捏","聞起來有淡淡香味"],"a":0,"why":"砂岩由砂粒膠結而成,表面粗糙,適合磨利工具。"},
        {"q":"把石頭放進火裡燒得很燙,再丟進冷水中,石頭常會?","o":["裂開","變成金子","長出草","變輕浮起來"],"a":0,"why":"熱脹冷縮太劇烈,石頭內外收縮不一致就會裂開;所以溪邊的濕石頭不要放進營火。"},
        {"q":"用來蓋石牆的石頭,最好挑什麼形狀?","o":["平整、方方的","圓滾滾的","尖尖的像針","空心的"],"a":0,"why":"平整的石頭疊起來接觸面大,比較穩;圓石頭容易滾落。"},
        {"q":"疊石牆時下面放大石頭、上面放小石頭,原因是?","o":["重心低比較穩","比較好看而已","上面的石頭會變大","大石頭會自己跑上去"],"a":0,"why":"把重的大石頭放底層,重心降低,牆就不容易倒。"},
        {"q":"礦石要煉出金屬,通常需要?","o":["很高的溫度","把礦石泡在糖水裡","把礦石放在陰涼處","把礦石磨成粉吃掉"],"a":0,"why":"煉鐵要上千度的高溫,把礦石裡的金屬還原出來。"},
        {"q":"銅和錫混合做成的合金叫?","o":["青銅","玻璃","陶土","塑膠"],"a":0,"why":"青銅比純銅更硬,古代人用青銅做工具和器皿。"},
        {"q":"鐵器時代比石器時代進步,主要是因為鐵器?","o":["更硬更耐用、能做更多工具","看起來比石頭更漂亮","可以自己在地上移動","價錢比石頭還要便宜"],"a":0,"why":"鐵製工具更堅固耐用,讓農耕和建築效率大幅提升。"},
        {"q":"黏土加熱燒製後變成陶器,這是哪一種變化?","o":["化學變化","物理變化(可以變回黏土)","只是形狀改變","沒有任何變化"],"a":0,"why":"黏土燒過後成分結構改變,不能再泡水變回黏土,所以是化學變化。"},
        {"q":"石灰岩洞穴裡的鐘乳石長得非常慢,大約?","o":["一百年才長幾公分","一天長一公尺","一小時長一公分","一秒長一公分"],"a":0,"why":"鐘乳石靠水滴裡的碳酸鈣慢慢沉積,長得極慢,所以不可以去折斷。"},
        {"q":"土石流常發生在什麼樣的情況?","o":["山坡陡、下大雨、土石鬆動","天氣晴朗、沒有風也沒有雨","地面結了冰、地勢很平坦","剛種好樹苗的平坦土地"],"a":0,"why":"大量雨水讓鬆散的土石失去摩擦力,沿著陡坡衝下來。"},
        {"q":"河流的上游、中游、下游,哪裡的石頭通常最大顆、最有稜角?","o":["上游","下游出海口","都一樣大","在海上"],"a":0,"why":"石頭被水沖下去的路上互相碰撞磨圓、變小,所以上游的石頭大又有稜角。"},
        {"q":"海邊沙灘的沙,很多其實來自?","o":["岩石被侵蝕成的小顆粒和貝殼碎片","颱風從天上帶下來的灰塵","海裡動物脫落的牙齒和骨頭","漂流木燒焦之後留下的炭粉"],"a":0,"why":"河流帶來的岩屑和海浪打碎的貝殼、珊瑚,堆積成沙灘。"},
        {"q":"風把沙子吹走、把岩石慢慢磨成奇怪形狀,叫做?","o":["風蝕","雨蝕","冰凍","光合作用"],"a":0,"why":"風帶著沙粒不斷撞擊岩石,形成蕈狀岩等風蝕地形。"},
        {"q":"野柳的「女王頭」是被什麼作用慢慢塑造出來的?","o":["海浪和風的侵蝕","人類用刀雕刻","火山噴發","地震裂開"],"a":0,"why":"野柳的砂岩被海水、風和雨長年侵蝕,形成蕈狀岩;它也會越來越細。"},
        {"q":"台灣的山為什麼一直在慢慢長高?","o":["板塊互相擠壓抬升","山會自己吃東西","山裡在種樹","雨水把山往上推"],"a":0,"why":"台灣位在菲律賓海板塊和歐亞板塊交界,板塊擠壓讓山脈持續抬升。"},
        {"q":"地震時如果在採石場或山邊,最安全的做法是?","o":["遠離山壁和石堆,到空曠處","躲到旁邊的大石頭下面","趕快爬到高高的石堆上","繼續留在原地敲打石頭"],"a":0,"why":"地震可能引起落石或崩塌,要盡快離開山壁和石堆。"},
        {"q":"化石通常是怎麼形成的?","o":["生物被泥沙掩埋,慢慢被礦物取代","生物死後自己慢慢變成了石頭","有人把石頭一刀一刀雕成動物","生物在太陽下曬太久就變硬"],"a":0,"why":"生物死後迅速被埋起來,經過很長時間礦物慢慢替換,就保存成化石。"},
        {"q":"挖到化石時,最正確的做法是?","o":["拍照記錄、通知專家","直接敲碎看裡面","拿去賣掉","丟回海裡"],"a":0,"why":"化石是重要的科學證據,保留原位並請專家處理才有研究價值。"},
        {"q":"煤炭是由什麼經過很久很久變成的?","o":["古代的植物","古代的石頭","海水","雪"],"a":0,"why":"古代大量植物被埋在地底,在高溫高壓下經過幾百萬年變成煤。"},
        {"q":"煤和石油被稱為「不可再生資源」,是因為?","o":["形成要幾百萬年,用完就沒有了","它們用完之後會自己再長出來","它們都是工廠裡的人做出來的","它們的數量永遠都用不完"],"a":0,"why":"形成速度遠遠比不上人類使用的速度,所以要節約使用。"},
        {"q":"水晶通常是哪一種礦物的漂亮結晶?","o":["石英","鹽","冰","鐵"],"a":0,"why":"水晶就是結晶很好的石英,常見六角柱狀。"},
        {"q":"礦物在適當的環境慢慢生長,會長出有規則形狀的?","o":["晶體","泡泡","羽毛","樹葉"],"a":0,"why":"礦物的原子規則排列,慢慢長大就形成有平面、稜角的晶體。"},
        {"q":"用鹽水慢慢蒸發,可以看到長出什麼形狀的鹽結晶?","o":["小小的立方體","圓球","星星","長條毛毛"],"a":0,"why":"食鹽(氯化鈉)的晶體是立方體,用放大鏡就能看到。"},
        {"q":"採石時石塊突然從高處滾落,下列哪個做法最安全?","o":["往側邊閃開,不要正對著往下跑","站在原地不動等石頭自己停","伸出雙手想用手把它接住","往石頭滾來的方向下坡跑"],"a":0,"why":"往下坡跑會跟石頭同方向,很容易被追上;往側邊閃避才安全。"},
        {"q":"敲大石頭時,先在石頭上找到裂縫再下手,好處是?","o":["比較省力也比較好控制裂開的方向","裂縫可以讓石頭發出好聽的聲音","沿著裂縫敲石頭會變得比較重","裂縫裡面通常藏著寶藏和金子"],"a":0,"why":"沿著原本的裂縫或紋理施力,石頭比較容易依照想要的方向裂開。"},
        {"q":"把楔子塞進石頭裂縫再敲,這是利用哪一種簡單機械?","o":["斜面(楔)","滑輪(繞著繩子)","輪軸(車輪與軸)","彈簧(可以伸縮)"],"a":0,"why":"楔子把往下敲的力量轉成往兩側推開的力量,能把大石頭劈開。"},
        {"q":"古時候人把乾燥的木楔塞進石縫裡再澆水,石頭會裂開,原因是?","o":["木頭吸水膨脹把石縫撐開","水會慢慢地溶掉石頭","木頭會長出根扎進石縫","水會讓石頭整個變軟"],"a":0,"why":"木頭吸水後體積變大,產生很大的推力,就能把石頭撐裂。"},
        {"q":"冬天水跑進岩石縫裡結冰,岩石會慢慢裂開,原因是?","o":["水結冰時體積會變大","冰會自己移動","冰會吃掉石頭","冰很冷所以石頭害怕"],"a":0,"why":"水結冰體積大約增加一成,反覆凍結融化就會把岩石撐裂,這也是風化。"},
        {"q":"火山附近的土壤常常很肥沃,原因是?","o":["火山灰含有很多礦物養分","火山會下肥料雨","火山附近有很多蚯蚓","火山的熱讓植物長很快"],"a":0,"why":"火山灰風化後提供鉀、磷等養分,所以火山附近常是好的農地。"},
        {"q":"溫泉的水為什麼是熱的?","o":["地底下的熱(地熱)加熱了地下水","白天太陽曬熱的水流進地底","有人在山的下面燒柴加熱","水自己會慢慢變熱冒出來"],"a":0,"why":"地下水在地底被岩漿或地熱加熱,再湧出地表成為溫泉。"},
        {"q":"溫泉附近常聞到像臭雞蛋的味道,那是?","o":["硫化氫氣體","花香","烤肉味","海水味"],"a":0,"why":"火山與溫泉常釋放含硫的氣體,硫化氫就是臭雞蛋味;濃度高時有毒,要遠離。"},
        {"q":"用石頭圍營火,石頭的作用不包括下列哪一項?","o":["讓火燒得比較冷","擋住火苗往外跑","讓鍋子放得穩","擋風保護火苗"],"a":0,"why":"石頭圈能防火、擋風、架鍋,但不會讓火變冷。"},
        {"q":"開採石頭和礦物之後,把坑洞填平並種回植物,稱為?","o":["復育","開發","倒垃圾","爆破"],"a":0,"why":"採完後進行環境復育,減少水土流失,讓動植物回來。"}
      ],
      fish: [
        {"q":"魚身體兩側有一條線叫「側線」,它的功用是?","o":["感覺水流和震動","幫忙消化食物","讓魚發光","讓魚可以呼吸空氣"],"a":0,"why":"側線能感受到水的流動和震動,魚靠它躲避敵人、在暗處游泳。"},
        {"q":"魚的「鰾」(魚泡)主要幫助魚?","o":["調整浮沉","看清楚東西","聽音樂","咬碎食物"],"a":0,"why":"魚鰾裡充氣多寡可以改變身體密度,讓魚停在想要的深度。"},
        {"q":"大部分魚身上的鱗片,主要功能是?","o":["保護身體","讓魚飛起來","幫魚找方向","讓魚變得很重"],"a":0,"why":"鱗片像盔甲一樣保護皮膚,減少受傷和感染。"},
        {"q":"數魚鱗上的年輪(輪紋)可以知道什麼?","o":["魚大概的年齡","魚喜歡吃什麼","魚的名字","魚會不會唱歌"],"a":0,"why":"魚鱗也會隨著季節生長快慢留下輪紋,和樹的年輪很像。"},
        {"q":"魚的鰓為什麼是紅色的?","o":["裡面有很多微血管","魚很害羞","被太陽曬紅","吃了紅色食物"],"a":0,"why":"鰓絲裡布滿微血管,血液在這裡從水中吸取氧氣。"},
        {"q":"魚離開水不久就會死掉,主要原因是?","o":["鰓塌下來黏在一起,無法吸到氧氣","岸上的空氣太冷,魚會被凍僵","魚的身體會曬乾變輕飄走","魚在空氣中會變得太重游不動"],"a":0,"why":"鰓在水中才能撐開吸氧,離水後鰓絲黏在一起,就無法呼吸。"},
        {"q":"鯊魚和一般魚最大的不同之一是牠的骨骼由什麼構成?","o":["軟骨","鐵","木頭","珊瑚"],"a":0,"why":"鯊魚是軟骨魚,骨骼由比較有彈性的軟骨組成。"},
        {"q":"海裡的魚鹹不鹹、淡水魚放進海水會怎樣?","o":["多半無法適應而死亡","會慢慢變成一條海魚","會長得比以前更大","會變成鹹鹹的魚乾"],"a":0,"why":"淡水魚的身體適應淡水的鹽度,突然到海水裡會大量失水。"},
        {"q":"鮭魚會從大海游回出生的河流產卵,這種行為叫?","o":["洄游","冬眠","蛻皮","築巢"],"a":0,"why":"鮭魚在海裡長大,再逆流回到出生的溪流產卵。"},
        {"q":"台灣的櫻花鉤吻鮭被稱為「國寶魚」,牠生活在?","o":["高山冰冷清澈的溪流","溫暖而遼闊的大海","又乾又熱的沙漠","城市裡的水溝渠道"],"a":0,"why":"櫻花鉤吻鮭是冰河時期留下來的陸封型鮭魚,只住在大甲溪上游的冷水溪流。"},
        {"q":"在溪流裡釣魚時,影子不要映在水面上,原因是?","o":["魚會看到影子被嚇跑","影子會讓水變冷","影子會讓魚鉤生鏽","影子會讓魚睡著"],"a":0,"why":"魚對頭上的影子很敏感,因為那可能是鳥等天敵。"},
        {"q":"釣魚時說話太大聲、腳步太重,魚容易跑走,主要因為?","o":["震動會傳到水裡","魚聽得懂人說話","水會變得太熱","魚討厭笑聲"],"a":0,"why":"聲音和腳步的震動能傳進水中,魚的側線很快就感覺到。"},
        {"q":"早晨和黃昏常是釣魚的好時機,主要是因為?","o":["魚比較常出來覓食","魚在中午都去上學","水在早上比較甜","那時候魚鉤比較利"],"a":0,"why":"光線較暗、水溫適中,許多魚會在清晨和傍晚活躍覓食。"},
        {"q":"在海邊釣魚時,「漲潮」常比「退潮」容易釣到魚,原因之一是?","o":["海水帶進食物,魚會跟著靠岸","漲潮時魚會長得特別大隻","漲潮時魚鉤會閃閃發光","漲潮時海面完全沒有浪"],"a":0,"why":"潮水上漲時把小生物帶到岸邊,魚也跟著靠近覓食。"},
        {"q":"月亮對海洋最明顯的影響是?","o":["造成漲潮和退潮","讓海水變成甜的","讓魚會發光","讓海浪停止"],"a":0,"why":"月球的引力拉動海水,形成每天的潮汐。"},
        {"q":"釣到太小的魚應該怎麼做?","o":["輕輕放回水裡","全部帶回家","丟在岸上","拿去餵鳥"],"a":0,"why":"放走小魚,讓牠長大繁殖,以後才會有更多魚。"},
        {"q":"把釣到的魚放回水裡前,手最好先沾濕,原因是?","o":["減少傷到魚身上的黏液保護層","讓魚變得比較容易被抓牢","讓自己的手變得比較乾淨","讓魚永遠記住你的味道"],"a":0,"why":"魚皮上的黏液能保護牠不被細菌感染,乾手摸容易破壞它。"},
        {"q":"魚身上滑滑的黏液,除了保護,還能幫助?","o":["減少在水中游泳的阻力","讓魚可以飛到空中去","讓魚在水裡發出聲音","讓魚的顏色隨時改變"],"a":0,"why":"黏液讓身體表面更光滑,游泳時阻力比較小。"},
        {"q":"魚的身體多半是流線形,主要好處是?","o":["在水中游得快又省力","比較好看","比較容易被抓","可以裝更多食物"],"a":0,"why":"流線形能減少水的阻力,船和潛艇也學習了這種形狀。"},
        {"q":"魚的背部顏色深、肚子顏色淺,這種保護色的好處是?","o":["從上面和下面看都不容易被發現","讓魚吃起來的味道比較好","讓魚在水裡可以游得比較快","讓魚在晚上也看得見東西"],"a":0,"why":"從上往下看,深色背部和深海融在一起;從下往上看,淺色肚子和明亮的水面融在一起。"},
        {"q":"比目魚的兩隻眼睛長在同一邊,這和牠的生活方式有關,牠通常?","o":["平躺在海底沙地上","在天空飛","在樹上休息","在沙漠裡走路"],"a":0,"why":"比目魚躺在海底,眼睛都在朝上的那一面,才能同時看清上方。"},
        {"q":"河豚遇到危險時會鼓起來,主要目的是?","o":["讓敵人吞不下、嚇跑敵人","讓自己慢慢浮到天空上","讓自己變得更加好吃","讓自己變成一顆石頭"],"a":0,"why":"吸水把身體撐大,很多河豚身上還有刺,讓敵人難以下口。"},
        {"q":"為什麼不能隨便吃河豚?","o":["很多河豚的內臟含劇毒","河豚太硬咬不動","河豚會在肚子裡游泳","河豚吃了會變胖"],"a":0,"why":"河豚毒素毒性非常強,只有專業處理過的才能食用。"},
        {"q":"小丑魚可以住在會螫人的海葵裡,這種互相幫忙的關係叫?","o":["共生","捕食","寄生","競爭"],"a":0,"why":"海葵保護小丑魚,小丑魚幫海葵清潔、引來食物,雙方都有好處。"},
        {"q":"彈塗魚可以在泥灘上跳來跳去,牠離開水還能呼吸,是因為?","o":["皮膚和嘴巴也能吸收氧氣","牠的背上長著一對翅膀","牠會隨身帶著小水桶","身體根本不需要任何氧氣"],"a":0,"why":"彈塗魚的皮膚和口腔能吸收空氣中的氧,但身體要保持濕潤。"},
        {"q":"鰻魚會從河流游到大海深處產卵,這和鮭魚的方向?","o":["剛好相反","完全一樣","都在天空產卵","都在樹上產卵"],"a":0,"why":"鮭魚從海回到河產卵,鰻魚則是從河游到海產卵。"},
        {"q":"用網子撈魚時,網目(網洞)不要太小,主要是為了?","o":["讓小魚可以逃走","讓網子比較輕","讓網子比較漂亮","讓大魚也逃走"],"a":0,"why":"網目夠大,小魚能穿過去繼續長大,魚群才能延續。"},
        {"q":"在溪流中用「蝦籠」捕蝦,蝦子進得去卻出不來,是因為入口?","o":["像漏斗一樣外寬內窄","是用磁鐵做的","有香味會麻醉牠們","會自己關起來"],"a":0,"why":"漏斗形的入口讓蝦子容易鑽進去,卻很難找到出口。"},
        {"q":"釣竿彎曲時能減少魚線被扯斷,是因為釣竿有?","o":["彈性,能吸收拉扯的力量","重量,能把魚直接壓住","顏色,能把魚嚇一跳","香味,能把魚吸引過來"],"a":0,"why":"有彈性的釣竿像彈簧,魚突然掙扎時能緩衝力量。"},
        {"q":"魚上鉤後拚命掙扎時,最好的做法是?","o":["放鬆一點,讓魚游一下再慢慢收","用盡全身力氣一口氣硬拉","立刻把手上的釣竿丟掉不管","馬上跳進水裡用雙手去抓魚"],"a":0,"why":"硬拉容易斷線,配合魚的力量慢慢收,等魚累了再拉上來。"},
        {"q":"魚線用透明的,主要是因為?","o":["在水中比較不容易被魚發現","透明的線價錢比較便宜","透明的線比較好打結綁緊","透明的線可以把電導給魚"],"a":0,"why":"透明的線在水中幾乎看不見,魚比較不會起疑。"},
        {"q":"釣魚時用活的小蟲當餌,通常比死的餌更有效,原因是?","o":["會動,比較吸引魚注意","味道比較香而且好聞","重量比較重而容易沉","外表比較漂亮而顯眼"],"a":0,"why":"很多魚會追逐會動的獵物,活餌的動作能吸引牠們。"},
        {"q":"魚被釣起來後如果不馬上吃,保存最好的方法是?","o":["放在陰涼處或冰起來,並取出內臟","整條放在大太陽下曬一整天","用棉被包起來保持溫暖","泡在溫溫的水裡讓它保濕"],"a":0,"why":"低溫能減緩細菌繁殖,內臟最容易腐敗,先取出可以保存比較久。"},
        {"q":"判斷一條魚新不新鮮,下列哪一點最可靠?","o":["眼睛清澈、鰓是鮮紅色","魚身摸起來乾乾硬硬的","魚身散發著很重的臭味","魚的眼睛混濁而且凹陷"],"a":0,"why":"新鮮的魚眼睛明亮飽滿、鰓色鮮紅、肉有彈性。"},
        {"q":"魚肉含有豐富的什麼營養,能幫助身體長肌肉?","o":["蛋白質","糖","鹽","纖維"],"a":0,"why":"魚是很好的蛋白質來源,也含有對腦部有益的油脂。"},
        {"q":"在湖邊看水裡的魚,用叉子往「看到的魚」正下方一點刺,比較容易刺中,是因為?","o":["光的折射讓魚看起來比較淺","魚被叉子嚇到會往下游","水一直在往下方流動","手上的叉子長度太短了"],"a":0,"why":"光從水進入空氣時會偏折,水中的東西看起來比實際位置淺。"},
        {"q":"陽光照到的淺水區,中午時魚常躲到深水或陰影下,原因是?","o":["淺水太熱,也容易被鳥發現","魚怕看到自己的影子","魚怕看到自己水中的影子","魚到了中午需要睡午覺"],"a":0,"why":"中午淺水溫度高、光線強,魚會到涼爽隱蔽的地方。"},
        {"q":"溪流裡的石頭底下常躲著什麼,是很多魚愛吃的食物?","o":["水生昆蟲的幼蟲","鳥類生下的鳥蛋","樹上掉下的松果","草叢中的小種子"],"a":0,"why":"石頭下的水生昆蟲幼蟲(像石蠶、蜉蝣稚蟲)是溪魚的重要食物。"},
        {"q":"溪裡有很多蜉蝣、石蠅的稚蟲,通常代表水質?","o":["乾淨","很髒","很鹹","很熱"],"a":0,"why":"這些稚蟲對汙染很敏感,數量多表示溪水乾淨,是「指標生物」。"},
        {"q":"大雨過後溪水變得混濁,釣魚通常會?","o":["比較難釣,魚看不到餌","比較好釣,魚都浮起來","完全一樣","魚會跳到岸上"],"a":0,"why":"混濁的水讓魚看不清楚,也會躲起來避開急流。"},
        {"q":"溪水暴漲時,絕對不可以做的事是?","o":["到溪邊釣魚或涉水","遠離溪邊到安全處","往地勢高的地方走","提醒身邊其他的人"],"a":0,"why":"暴漲的溪水流速快、水位上升很快,非常危險。"},
        {"q":"海邊釣魚遇到大浪拍上礁石時,最安全的做法是?","o":["立刻離開礁石往高處走","站到礁石的最前端去","背對著大海繼續釣魚","把腳上的鞋子脫掉"],"a":0,"why":"大浪可能把人捲進海裡,看到浪變大就要馬上撤退。"},
        {"q":"海水比淡水容易讓人浮起來,原因是?","o":["海水含鹽,密度比較大","海水比較熱","海水裡有很多魚在推","海水會吸住人"],"a":0,"why":"海水溶了鹽,密度比淡水大,浮力也比較大。"},
        {"q":"魚是用什麼器官「聽」聲音的?","o":["頭骨裡的內耳和側線","頭頂上的大耳朵","鰭","鱗片"],"a":0,"why":"魚沒有外耳,但有內耳和側線,可以感受聲波和震動。"},
        {"q":"大部分魚是冷血動物,意思是?","o":["體溫會跟著水溫改變","血是冰冷的藍色","永遠不會冷","只住在冰裡"],"a":0,"why":"變溫動物無法自己維持固定體溫,所以魚會依水溫選擇活動範圍。"},
        {"q":"冬天湖面結冰,湖底的魚還能活著,是因為?","o":["冰浮在上面,底下的水大約保持 4℃","魚會在湖底自己生火來取暖過冬","魚會鑽進冰塊的裡面去睡覺冬眠","魚會跳到岸上去曬太陽來取暖"],"a":0,"why":"水在 4℃ 時密度最大會沉到底,冰浮在上面像蓋子一樣保溫。"},
        {"q":"魚在水中靠什麼吸到氧氣?","o":["溶在水裡的氧氣","水分子裡的氫","水面上的陽光","水裡的鹽"],"a":0,"why":"鰓能把溶在水中的氧氣吸進血液,所以水中缺氧時魚會浮頭。"},
        {"q":"夏天池塘的魚常在清晨浮到水面「張嘴」,通常是因為?","o":["水中溶氧不夠","想看日出","想吃露水","在跟人打招呼"],"a":0,"why":"夜裡水生植物不行光合作用、還在消耗氧氣,清晨水中溶氧最低。"},
        {"q":"海洋裡的「食物鏈」最底層的生產者通常是?","o":["浮游植物(藻類)","凶猛的大型鯊魚","體型龐大的鯨魚","飛在海面的海鷗"],"a":0,"why":"浮游植物行光合作用製造養分,是海洋生態系的基礎。"},
        {"q":"為了讓海裡的魚永遠釣不完,很多地方設立「海洋保護區」,作用是?","o":["讓魚有地方安心繁殖長大","把海裡的魚全部抓起來關住","讓魚被改造成只供觀賞的魚","不讓海水在海裡自由流動"],"a":0,"why":"保護區內禁止捕撈,魚類長大繁殖後也會游到外面,周邊漁獲反而增加。"}
      ],
      trash: [
        {"q":"回收時常看到的三角形箭頭標誌,裡面的數字 1~7 代表什麼?","o":["塑膠的材質種類","可以用幾年","價格是幾塊錢","重量幾公斤"],"a":0,"why":"塑膠分類標誌裡的數字代表材質,例如 1 是 PET(寶特瓶)。"},
        {"q":"寶特瓶屬於幾號塑膠?","o":["1 號 PET","7 號其他類","5 號 PP","3 號 PVC"],"a":0,"why":"寶特瓶是 1 號 PET,回收後可以做成衣服纖維等產品。"},
        {"q":"寶特瓶回收前最好先怎麼處理?","o":["倒掉內容物、沖一下、壓扁","裝滿沙子讓它變重再丟","先放火把它燒過一遍","裝滿水讓它不會被風吹走"],"a":0,"why":"清空沖洗可以避免發臭,壓扁能節省回收空間。"},
        {"q":"用回收的寶特瓶可以做成下列哪一種東西?","o":["衣服的纖維布料","新鮮的水果","活的魚","真正的木頭"],"a":0,"why":"寶特瓶打碎熔融後可以抽成纖維,做成運動衣、背包等。"},
        {"q":"回收「鋁罐」最大的好處之一是?","o":["重新做鋁罐比用礦石煉鋁省很多能源","鋁罐回收後會被加工變成純金子","回收的鋁罐可以拿來當花盆種花","鋁罐一丟進海裡很快就會完全溶解"],"a":0,"why":"回收鋁再製造只需要從礦石冶煉約 5% 的能源。"},
        {"q":"鐵罐和鋁罐分開回收,可以用什麼工具快速分辨?","o":["磁鐵","放大鏡","溫度計","尺"],"a":0,"why":"鐵罐會被磁鐵吸住,鋁罐不會。"},
        {"q":"紙餐盒、紙杯內層常有一層什麼,所以不能跟一般紙類一起回收?","o":["防水的塑膠淋膜","閃亮亮的金粉","一層薄薄的鹽巴","殘留的甜果汁"],"a":0,"why":"淋膜紙要另外分類,回收廠會把紙和塑膠膜分開處理。"},
        {"q":"衛生紙用過之後應該?","o":["丟一般垃圾,不能回收","跟報紙一起回收","跟寶特瓶一起回收","沖進大海"],"a":0,"why":"衛生紙纖維很短又沾了髒汙,無法再做成紙。"},
        {"q":"玻璃瓶回收後可以?","o":["熔化重新做成新的玻璃製品","拿去熔化做成新的塑膠袋","打成紙漿做成新的紙張","磨成粉做成可以吃的食物"],"a":0,"why":"玻璃可以一再熔融重製,而且品質不太會變差。"},
        {"q":"廢電池為什麼不可以和一般垃圾一起丟?","o":["含有重金屬,會汙染土壤和水","電池丟進土裡會長出小植物","電池太輕會被風吹飛走","電池丟掉後會自己再充滿電"],"a":0,"why":"電池裡的汞、鎘、鉛等重金屬滲漏出來,對環境和生物都有害。"},
        {"q":"海邊撿到的「保麗龍」碎片最大的問題是?","o":["很輕會到處漂,又碎成小顆粒被動物吃下","泡在海水裡會開出白色的花","會讓附近的海水變得甜甜的","泡水幾天就會變成乾淨的沙子"],"a":0,"why":"保麗龍容易碎裂成小顆粒,魚和海鳥會誤食。"},
        {"q":"海鳥的肚子裡常被發現塑膠碎片,原因是?","o":["海鳥把塑膠誤當成食物","海鳥喜歡收集塑膠","海鳥用塑膠築巢","海鳥不會吃東西"],"a":0,"why":"漂在海面上的彩色塑膠片很像魚卵或小魚,海鳥會誤吃。"},
        {"q":"吸管和塑膠杯蓋常被海浪帶到沙灘,最好的減量方法是?","o":["自備環保杯、不用一次性吸管","用完飲料就隨手丟在沙灘上","每次都多拿幾根吸管備用","把用過的吸管埋進沙子裡"],"a":0,"why":"從源頭減少使用,比事後撿拾更有效。"},
        {"q":"所謂「一次性」塑膠產品,意思是?","o":["用過一次就丟掉的塑膠","可以用一百年的塑膠","只能在一個地方買","只有一個顏色"],"a":0,"why":"像塑膠袋、吸管、免洗餐具,通常只用幾分鐘就被丟掉。"},
        {"q":"「3R」是指減少使用、重複使用和什麼?","o":["回收再利用","重新購買","重新丟掉","重新包裝"],"a":0,"why":"3R:Reduce 減量、Reuse 重複使用、Recycle 回收。"},
        {"q":"下列哪一個做法屬於「重複使用」?","o":["用洗乾淨的玻璃罐裝東西","把玻璃罐丟進垃圾桶","把玻璃罐打破","每次都買新的玻璃罐"],"a":0,"why":"重複使用就是讓同一個東西多用幾次,不急著丟掉。"},
        {"q":"廢棄的漁網被稱為「幽靈漁網」,是因為?","o":["沒人管了還在海裡繼續纏住動物","漁網會在晚上發出幽幽的光","漁網會自己飄回漁港排隊","漁網是透明的所以人看不到"],"a":0,"why":"廢棄漁網在海裡漂流,持續纏住魚、海龜和海豹。"},
        {"q":"發現海龜被漁網纏住時,最正確的做法是?","o":["通報海巡或救援單位,不要自己硬拉","自己用力把漁網整個扯下來","把海龜抱回家裡養在浴缸","假裝沒看到,趕快離開不要管"],"a":0,"why":"自己硬拉可能傷到海龜,交給專業救援人員最安全。"},
        {"q":"淨灘時撿到針頭或玻璃碎片,應該?","o":["小心夾起、放進硬的容器","戴著手套直接用手撿起來","用腳把它踢回海裡去","把它們直接埋進沙子裡面"],"a":0,"why":"尖銳物品容易割傷人,要用工具夾取並裝在不會被刺破的容器裡。"},
        {"q":"淨灘時戴手套、穿鞋子,主要原因是?","o":["避免被尖銳物或髒東西弄傷","讓自己走得比較快比較輕鬆","讓撿起來的垃圾比較好看","讓腳下的沙子變得比較熱"],"a":0,"why":"沙灘上可能有玻璃、鐵釘、魚鉤,保護自己很重要。"},
        {"q":"淨灘時把垃圾分類並記錄種類,有什麼用處?","o":["知道垃圾從哪裡來,才能從源頭減少","記錄之後垃圾就會變得比較輕","記錄之後垃圾就會自己消失","記錄之後海浪就會慢慢變小"],"a":0,"why":"記錄數據能找出最常見的垃圾種類,作為改善政策的依據。"},
        {"q":"河川是很多海洋垃圾的來源,原因是?","o":["垃圾被雨水沖進河裡,再流到海","河川本身會自己不斷製造垃圾","海水會把垃圾往上吹到河裡","魚會把垃圾一路帶到河裡去"],"a":0,"why":"陸地上亂丟的垃圾,下雨時順著排水溝、河川最後進入海洋。"},
        {"q":"塑膠在陽光和海浪作用下,會慢慢變成?","o":["越來越小的塑膠碎片","全部變成乾淨的海水","變成細軟的沙子和貝殼","變成會長大的海藻"],"a":0,"why":"塑膠不會真正消失,只會碎成肉眼看不見的塑膠微粒。"},
        {"q":"塑膠微粒被小魚吃下,再被大魚吃掉,最後可能?","o":["沿著食物鏈進到人類的餐桌","變成魚身上閃亮的鱗片","被魚消化後變成活動能量","在魚肚子裡變回原本的石油"],"a":0,"why":"塑膠微粒和吸附的毒素會在食物鏈中累積。"},
        {"q":"洗衣服時,哪一種衣服比較容易釋放出塑膠微纖維?","o":["化學纖維(如聚酯纖維)衣服","用棉花織成的純棉衣服","用羊的毛織成的羊毛衣服","用麻的纖維織成的麻布衣服"],"a":0,"why":"聚酯纖維是塑膠做的,洗衣時會脫落細小纖維,經由廢水流進海洋。"},
        {"q":"「海漂垃圾」和「海廢」中,下列哪一種其實「不是」垃圾?","o":["被沖上岸的海藻","漂在海上的塑膠瓶","斷成小段的漁網碎片","被丟棄的打火機"],"a":0,"why":"海藻是自然的海洋生物,會分解成養分,不需要清除。"},
        {"q":"淨灘時看到擱淺的水母,正確的做法是?","o":["不要用手碰,牠可能還會螫人","趕快用手撿起來拿著玩","直接丟進垃圾袋一起帶走","用腳踩一踩看會不會破掉"],"a":0,"why":"就算擱淺死掉,水母的刺細胞仍可能螫人。"},
        {"q":"打火機常出現在海廢中,海鳥誤食後會?","o":["塞住胃、吃不下東西","長得更強壯有力量","學會對著天空噴火","飛得比以前更高更遠"],"a":0,"why":"不能消化的塑膠塞滿胃,海鳥會以為自己飽了而活活餓死。"},
        {"q":"海廢中的「浮球」(養殖用的保麗龍浮球),比較好的處理方式是?","o":["集中送回收、改用耐用材質","把它們切碎丟回海裡","拿去點火燒掉省得處理","留在沙灘上當作裝飾品"],"a":0,"why":"保麗龍浮球容易碎裂,集中回收並推廣耐用浮具才能減少汙染。"},
        {"q":"把回收物「洗乾淨再丟」的主要原因是?","o":["避免發臭長蟲,也讓回收品質更好","讓垃圾車可以開得比較快一點","讓回收物自己變成全新的東西","讓回收物變得比較重比較值錢"],"a":0,"why":"有食物殘渣的回收物會讓整批回收品質變差。"},
        {"q":"廚餘最適合怎麼處理?","o":["做成堆肥","丟進大海","和塑膠一起回收","燒成煙"],"a":0,"why":"廚餘是有機物,做成堆肥可以回到土壤當肥料。"},
        {"q":"在荒島上撿到的漁網浮球,可以再利用做成什麼?","o":["木筏的浮筒","新鮮的食物","火種","藥品"],"a":0,"why":"空心的浮球浮力大,綁在木筏下面能讓木筏浮得更穩。"},
        {"q":"在荒島上撿到的塑膠繩,經過清洗可以拿來?","o":["綁東西、修補工具","當作食物吃下肚","拿去點火燒成灰","直接丟回海裡漂走"],"a":0,"why":"結實的塑膠繩可以重複利用,減少再製造新的東西。"},
        {"q":"燒塑膠垃圾為什麼不好?","o":["會產生有毒的煙(如戴奧辛)","會讓塑膠變成閃亮的黃金","可以把塑膠完全徹底消滅","燒起來會有淡淡的香味"],"a":0,"why":"塑膠燃燒會釋放有毒氣體,吸進去危害健康,也汙染空氣。"},
        {"q":"「源頭減量」的意思是?","o":["一開始就少製造、少使用會變成垃圾的東西","垃圾桶裡的垃圾要先做好分類","把垃圾丟到離家遠一點的地方","把所有垃圾集中起來全部燒掉"],"a":0,"why":"最好的垃圾就是根本沒有產生出來的垃圾。"},
        {"q":"出門帶自己的水壺和餐具,最主要能減少什麼?","o":["一次性塑膠垃圾","錢包的重量","走路的時間","食物的味道"],"a":0,"why":"自備餐具和水壺,就不需要用免洗餐具和寶特瓶。"},
        {"q":"下列哪一種包裝方式產生的垃圾最少?","o":["用自備的袋子裝散裝商品","每個商品都用塑膠袋包","一個糖果包三層包裝","買小包裝一次買很多包"],"a":0,"why":"散裝搭配自備容器,幾乎不產生包裝垃圾。"},
        {"q":"海龜吃到塑膠袋後最可能發生什麼事?","o":["腸胃被堵住,無法進食","會游得比其他海龜更快","會長出一個全新的殼","會慢慢變成一隻水母"],"a":0,"why":"塑膠袋無法消化,會堵塞消化道,讓海龜生病甚至死亡。"},
        {"q":"為什麼海洋垃圾常常在某些海灣特別多?","o":["洋流和風把垃圾集中帶到那裡","那裡的人特別愛丟垃圾","垃圾會自己找地方住","那裡的魚會收集垃圾"],"a":0,"why":"洋流、風向和地形會讓漂浮垃圾集中堆積在特定海岸。"},
        {"q":"太平洋上有一大片垃圾聚集的區域,主要是因為?","o":["環流把垃圾困在中間轉圈圈","有人把那裡當垃圾場","有人故意把那裡當垃圾場","魚群會把垃圾一路搬過去"],"a":0,"why":"大洋環流像漩渦一樣,把漂流垃圾集中在中央區域。"},
        {"q":"海邊撿到「死掉的珊瑚碎片」和塑膠片,應該怎麼分?","o":["珊瑚碎片是自然物留在沙灘,塑膠要撿走","兩種都撿起來丟進同一個垃圾袋","兩種都留在沙灘上不要動","珊瑚碎片撿走、塑膠片留在沙灘"],"a":0,"why":"自然物會回到環境循環,人造垃圾才需要清除。"},
        {"q":"在海邊撿到看起來像化學藥品的桶子,應該?","o":["不要打開,通報相關單位","打開來聞聞看是什麼味道","全部倒進海裡讓海水稀釋","帶回家裡拿來當容器用"],"a":0,"why":"不明化學物質可能有毒或易燃,交給專業單位處理最安全。"},
        {"q":"回收的報紙可以做成?","o":["再生紙","玻璃","塑膠袋","鐵罐"],"a":0,"why":"紙漿再製可以做成再生紙、紙箱,減少砍樹。"},
        {"q":"回收 1 公噸的廢紙,最大的環保意義是?","o":["可以少砍很多棵樹","可以多種很多棵樹","可以讓紙變成金屬","可以讓報紙變得比較厚"],"a":0,"why":"用廢紙做再生紙,能減少對原木的需求。"},
        {"q":"用過的食用油不可以直接倒進水槽,原因是?","o":["會堵塞水管並汙染河川","油會讓水變得更乾淨","油會讓水管聞起來變香","油倒下去會自己慢慢消失"],"a":0,"why":"油脂會在管路凝固造成堵塞,流到河川也會汙染水質,可以回收做肥皂。"},
        {"q":"在荒島上,把海廢整理後回收再利用,同時也在幫助?","o":["減少汙染、保護海洋生物","讓島上變得更多垃圾","讓海浪變得更大更猛","讓天氣變得越來越熱"],"a":0,"why":"撿起的每一件垃圾,都少了一件傷害海洋生物的可能。"},
        {"q":"衣服穿不下了,下列哪一個做法最環保?","o":["捐給需要的人或改成其他用途","直接整件丟進一般垃圾桶","拿到空地上用火直接燒掉","整袋丟進河裡讓水沖走"],"a":0,"why":"讓物品繼續被使用,就是延長它的壽命、減少垃圾。"},
        {"q":"塑膠袋上標有「可分解」,丟進海裡也沒關係嗎?","o":["不行,很多需要特殊條件才分解","可以,放一天就會完全消失","可以,會被魚當成食物吃掉","可以,泡水後就會融成海水"],"a":0,"why":"許多可分解塑膠需要工業堆肥的高溫條件,在海裡仍然很難分解。"},
        {"q":"淨灘撿到的垃圾,最常見的通常是?","o":["塑膠瓶、瓶蓋、吸管等塑膠製品","別人掉在沙灘上的黃金首飾","被海浪沖上岸的活海星","從船上掉下來的新鮮水果"],"a":0,"why":"各地淨灘紀錄中,塑膠類幾乎都是數量最多的垃圾。"},
        {"q":"參加淨灘時,下列哪一件事「不應該」做?","o":["把撿到的寄居蟹貝殼帶回家","把垃圾分類並且記錄數量","隨時注意安全並戴上手套","把垃圾袋帶離開沙灘"],"a":0,"why":"寄居蟹需要貝殼當家,撿走空貝殼也會讓牠們找不到新家。"}
      ]
    }, k;
    for(k in A){ if(A.hasOwnProperty(k)) D.QUIZ[k] = (D.QUIZ[k] || []).concat(A[k]); }
  })();
  /* ★ v1.379.0(2026-10-04・老師「設定部分魔物不會在颱風天出現(洞穴中不受影響)」)— 颱風天(本島)野外不會遇到的魔物(key → 理由,理由給之後做圖鑑說明用)。
     消費點只有 index 的 islEncMonPool(遇敵池單一出口):洞窟與外島不套用;過濾後一隻都不剩就不過濾(安全網)。
     各區颱風白天仍會遇到:森林 野豬/鐵甲蟲/棘藤妖、草原 野豬/黏泥怪、懸崖 雷精/落石魔、山谷 鐵甲蟲、火山 石化蛇/熔岩蠑螈;其他區不受影響。 */
  D.MON_TYPHOON = {
    hornet: '颱風來之前,虎頭蜂會躲回蜂巢、把巢口守住',
    mantis: '昆蟲身體輕,強風大雨時會躲到葉子背面或草叢深處',
    pollen: '大雨會把空氣中的花粉打落、沖走',
    harpy: '鳥類在颱風天不會飛出來,強風會把牠們吹走',
    ashcrow: '烏鴉會躲進樹林深處避風雨',
    ember: '大雨會澆熄火——燃燒需要溫度,水會讓溫度降到燃點以下'
  };
  D.LOG.unshift({ v: 'v1.378.0', d: '2026-10-04', items: [
    '⛵ 外島篇主線來了!走完終章之後,阿川留下的漂流瓶會帶你出海:冰天雪地島、熱帶雨林島、狂風暴雨島、海底洞穴,一共 5 章新故事(外島開放後才會開始)。',
    '📚 採集、伐木、採石、捕魚、打撈海廢的知識題各多了 50 題,新題目會先出,比較不會一直遇到同一題。',
    '🎮 品質小遊戲多了 3 種玩法:⭕ 縮圈抓時機、👊 連打灌滿能量條、🧠 記住順序再點一次。採集、伐木、採石、捕魚會輪流出不同玩法,不會連續兩次一樣。',
    '⛈ 颱風天會下斜斜的傾盆大雨,閃電一閃就聽得到霹靂聲,遠處還會不時傳來轟隆隆的雷聲;毛毛雨、熱帶雨林島的午後雷陣雨和狂風暴雨島也都有新的雨聲和雷聲。'
  ] });
  D.LOG.unshift({ v: 'v1.379.0', d: '2026-10-04', items: [
    '🕳 洞窟裡不會再看到下雨和颳風了,外面的雨聲和雷聲也會變得悶悶的、小小聲。',
    '⛈ 在野外下雨或颱風時打架,戰鬥畫面也會下雨、打雷;打完回到野外,雨和雷也會繼續下(以前打完就停了)。',
    '🌀 颱風天有些魔物會躲起來:虎頭蜂兵、螳螂劍士、花粉精、風鳶妖、灰燼鴉、火精不會出現(洞窟裡照常)。'
  ] });
  D.LOG.unshift({ v: 'v1.380.0', d: '2026-10-04', items: [
    '⛵ 帆船完成後的回憶改版:一定從第一天漂流上岸開始播,依時間順序走到帆船完成。',
    '🎬 回憶會挑最有意思的生活時刻:設立營地、生起營火、蓋好重要設施、第一次踏進每個場景、遇見和收服夥伴、第一次做出每道料理、馴養動物…',
    '🗑 戰鬥掉落、每天戰鬥統計、生病、送禮這些瑣碎紀錄不會再塞進回憶裡。',
    '🐾 夥伴打贏魔物拿到的經驗值改成跟主角一樣:魔物等級越高,夥伴經驗越多(打外島 50 多級的魔物不會再只有 24 點)。'
  ] });
  D.LOG.unshift({ v: 'v1.381.0', d: '2026-10-05', items: [
    '⛵ 營地裡蓋好的帆船變成原本的兩倍大。',
    '🎬 帆船完成後的島嶼回顧:每一段都有一兩句心裡話,說說島上的生態和動植物朋友;每一段都有配圖,也有回憶音樂。',
    '📼 島嶼回顧會自動收藏起來,在「🎬 回憶」裡隨時都能再看一次。',
    '❄ 冰天雪地島的腳步聲改成跟本島一樣。'
  ] });
  D.LOG.unshift({ v: 'v1.382.0', d: '2026-10-05', items: [
    '📅 島上日誌可以記 300 筆了,而且每一天都會留下最重要的 3 件事,前面的日子不會再被清空。',
    '🧹 戰鬥掉落、點天賦這些小事不再寫進日誌。',
    '🔎 以前被清掉的重要紀錄(踏進新區域、蓋好設施、研究科技、夥伴加入、做出料理…)會自動找回來;找不到確切日子的會標「(補回)」。'
  ] });
  D.LOG.unshift({ v: 'v1.383.0', d: '2026-10-06', items: [
    '👥 好友功能正式開放:加好友、留言送禮、邀請好友當隊友、夜襲好友小人幫忙、拜訪好友的島。',
    '🚪 修正拜訪好友的島:有人沒按「離開」就直接關掉平板,名額會一直被佔住,最後變成「人滿了」進不去;現在會自動把離線的人清出去。'
  ] });
  D.LOG.unshift({ v: 'v1.385.0', d: '2026-10-07', items: [
    '🧑 好友隊友會放招了!好友上場後會帶著他自己的 ✨ 絕招和 🎯 戰鬥特殊指令(戰場急救、呼喚夥伴、佈設陷阱、鼓舞號令),技能計量滿了就自動施展,每招每場 1 次。',
    '💡 好友很聰明:有人倒下先救人、有人半血以下先治療,沒人受傷就不浪費治療招。',
    '🔄 好友要先用新版玩一下(名片會自動更新)才會帶上技能;已經在協助中的好友,用的是邀請當下的技能。'
  ] });
  D.LOG.unshift({ v: 'v1.386.0', d: '2026-10-07', items: [
    '🖼 修正玩到一半場景圖、資源點圖片突然不見:網路一時塞住讀不到的圖,現在會在背景自動重試,讀到就放回去;切回遊戲或網路恢復時會立刻再試一次。',
    '👑 頭目的經驗值和貝幣按照頭目血量的比例提高(頭目血量是以前的 5 倍,獎勵現在也是 5 倍),寵物從頭目拿到的經驗也一起提高。',
    '🦣 外島的 4 位島主也會掉落專屬配件:猛瑪冰牙(開戰護盾)、古樹年輪(每回合回血)、風眼羅盤(自動完美閃避)、深淵墨囊(讓魔物失明)。',
    '💍 第二次以後再打倒頭目,牠的配件會強化 +1,每級效果 +10%,最高 +5。',
    '🪞 蛇鱗手鏡的異常抵抗改成 50%(強化後最高 75%);🔔 頭目喚醒鈴改成 200 貝幣。',
    '📈 頭目每被打倒一次,重生時會 +3 級、變得更強(最多 +15 級),經驗也跟著變多。'
  ] });
  D.LOG.unshift({ v: 'v1.390.0', d: '2026-10-08', items: [
    '🐚 第六章「時間倒轉之貝」到終章「島的新樣貌」正式開放:造好帆船後,火山口的光會帶你走進新的故事,你的兩個選擇會真的改變火山、森林、草原和洞窟的樣子。',
    '📖 終章的目標「營地擴建到 Lv4」改成「圖鑑收錄 50 種」(營地最高只到 Lv3,原本的目標做不到)。'
  ] });
  D.LOG.unshift({ v: 'v1.392.0', d: '2026-10-09', items: [
    '🔧 營地設施的耐久條平常不再一直掛著;按住設施才會看到,耐久低於一半時才會一直顯示提醒你修理。',
    '⚠ 設施受損有後果了:耐久低於一半會讓舒適度下降;剩 20% 以下是「嚴重受損」,設施暫時不能用,靠它解鎖的地方也去不了(例如營火壞了進不了森林、帆船壞了不能出海);耐久歸零會倒塌,要重新建造。颱風和夜襲失敗都會扣耐久,記得修理!',
    '⛵ 出海和回航各要花 ⚡3,AP 不夠就不能出航。',
    '⛺ 天黑以後可以在外島紮營過夜,但每座島的夜晚都會傷身體(失溫、蚊蟲叮咬發燒、淋雨著涼、耳壓痛),穿那座島的環境裝備可以減半;隔天 AP 只回一半,而且一定要留 ⚡3 搭船回本島。',
    '🌊 天賦星盤新增「遠洋星域」:第一次出海後開放,有四座外島各自的抗性支線,點了還能直接治好露宿的病。'
  ] });
  D.LOG.unshift({ v: 'v1.391.0', d: '2026-10-09', items: [
    '💰 物品包新增「賣普通材料」:在營地打開物品包,一鍵把木頭、石頭、纖維、葉子、蘆葦、漿果、卵石、種子、淡水這些 ★ 普通材料賣給阿獺換貝幣。賣之前會列出清單和總價讓你確認;★★、★★★ 和倉庫裡的東西不會被賣掉。'
  ] });
  D.LOG.unshift({ v: 'v1.393.0', d: '2026-10-11', items: [
    '🧠 智取的威力改由「巧思」決定:巧思越高,智取傷害越大(攻擊力 ×1.5~4.3,再加上一點目標最大體力)。頭目體力很多,扣體力那部分只算一半。',
    '🔁 同一隻魔物(包含頭目)一直被智取會學乖:第 2 次只剩 50% 傷害、第 3 次 25%……一直用同一招會越來越沒效,記得搭配攻擊和夥伴。暈眩、取消招式、削韌性的效果不變。'
  ] });

  /* ══ ★ v1.394.0(2026-10-12・老師「智取改成不再是相同的回答,把原本的提示改成一個隨機情境(最好能依照天氣、晝夜、現場環境),讓玩家選擇正確的措施才會成功造成傷害」)══
     D.WIT_SC:智取情境題。每題 = 一段情境(t,{m}=魔物名)+ 4 個「做法」(o[0] 是正解,其餘 3 個是錯的;出題時打亂)+ 科學說明(why)。
     ⚠ 同一個工具在不同情境可能對、也可能錯(例:下雨天直接點火把會被澆熄),所以不能再背「牠怕什麼」。
     條件 c(全部要符合才會抽到;沒寫 = 不限):
       w:['sunny'|'rain'|'typhoon']  天氣(洞窟、海底算室內 'none',不吃天氣題)
       night:1 只在晚上 / 0 只在白天     dark:1 = 晚上或洞窟或海底(看不清楚的地方)
       tag:[...] 現場有其中一種環境      no:[...] 現場不能有這些環境
         環境 tag 由 D.WIT_ZT 依區域決定:cave 洞窟遺跡/water 水邊/hot 炎熱/cold 冰雪/under 海底/forest 森林/open 空曠
     g = 弱點類別(對應魔物原本的 tool,一隻魔物只抽自己類別的題);k = 只給這幾隻(同類別裡習性不同的分開寫)。
     抽題:index islWitPick(m) 先找全部符合的,避開這隻魔物上一題;巧思 ≥ D.BT.WIT_STUN(14)刪掉一個錯誤選項。
     夜襲防衛戰仍用原本固定工具(快速點擊玩法不變);遺跡地下層的「選工具」也改用本表。 */
  D.WIT_ZT = {
    cave:   ['cave', 'ruins'],
    water:  ['beach', 'river', 'rock', 'lake', 'ice_coast', 'jungle_mangrove', 'jungle_swamp', 'storm_reef', 'storm_wreck'],
    hot:    ['valley', 'volcano', 'deep_vent'],
    cold:   ['ice_coast', 'ice_taiga', 'ice_tundra', 'ice_glacier', 'ice_peak'],
    under:  ['deep_reef', 'deep_kelp', 'deep_wreck', 'deep_abyss', 'deep_vent'],
    forest: ['forest', 'jungle_floor', 'jungle_canopy', 'jungle_giant', 'ice_taiga'],
    open:   ['grass', 'cliff', 'beach', 'storm_moor', 'storm_colony', 'storm_eye', 'ice_tundra', 'ice_glacier', 'ice_peak']
  };
  D.WIT_ZT_N = { cave:'🕳 洞窟', water:'💧 水邊', hot:'🌋 炎熱', cold:'❄ 冰雪', under:'🌊 海底', forest:'🌲 森林', open:'🌾 空曠' };
  D.WIT_CAT = { torch:'怕光、怕熱', magnet:'鐵做的', gong:'對聲音和震動很敏感', fist:'容易受驚', salt:'身體裡都是水', water:'怕水',
                mirror:'怕被光照到', glove:'帶電或帶刺', net:'跑不快的身體', smoke:'靠氣味或氣流行動', bait:'很貪吃', sickle:'是植物' };
  D.WIT_SC = [
    /* ── 🔦 怕光、怕熱(影魔/穴蛛/霜狼/冰晶精/飛蝗之王/深淵影魔/猛瑪王)── */
    { id:'tc1', g:'torch', c:{ dark:1, no:['under'] }, t:'四周黑漆漆的,伸手不見五指。{m}貼著暗處,一點一點靠過來……',
      o:[ ['🔦','點起火把,把四周照亮'], ['🔔','用力敲鑼'], ['💧','往地上潑水'], ['🧂','撒一把鹽'] ], why:'光沿直線前進,四周一亮,躲在暗處的東西就無處可藏;野生動物也本能地怕火光。' },
    { id:'tc2', g:'torch', c:{ w:['rain','typhoon'] }, t:'雨下得好大!火把一點著就被雨水澆熄了,{m}趁機逼近……',
      o:[ ['🍃','用大葉子擋住雨,把火把護著再點'], ['🔦','不管雨,直接點火把衝過去'], ['💧','再往牠身上潑一桶水'], ['🥅','撒網'] ], why:'燃燒需要可燃物、氧氣和夠高的溫度;水會帶走熱,讓火熄掉。先擋住雨,火才燒得起來。' },
    { id:'tc3', g:'torch', c:{ w:['sunny'], night:0 }, t:'大太陽底下,{m}縮進大石頭的陰影裡,怎麼也不肯出來。',
      o:[ ['🪞','用鏡子把陽光反射進陰影裡'], ['🔔','在石頭外面敲鑼'], ['🧂','往陰影裡撒鹽'], ['🍖','丟一塊肉進去'] ], why:'鏡子能改變光前進的方向,把強烈的陽光(和熱)送進陰影裡,牠就躲不住了。' },
    { id:'tc4', g:'torch', c:{ tag:['cold'] }, t:'寒風刺骨,{m}身邊的地面結了一層厚厚的冰霜。',
      o:[ ['🔦','用火把的熱烤牠腳下的冰'], ['💧','往牠身上潑冷水'], ['🔔','敲鑼嚇牠'], ['🥅','撒網罩住牠'] ], why:'冰受熱超過 0°C 就融化成水;動物也本能地怕火的熱。潑冷水在冰天雪地裡只會結成更多冰。' },
    { id:'tc5', g:'torch', c:{ tag:['water'], night:1 }, t:'夜裡的水面黑得像墨汁,{m}的影子在倒影裡忽隱忽現。',
      o:[ ['🔦','把火把舉高,連水面一起照亮'], ['💧','往水面潑水'], ['🧂','往水裡撒鹽'], ['🍖','往水裡丟誘餌'] ], why:'平靜的水面像鏡子會反射光;火把一舉高,水上水下的影子都被照出來。' },
    { id:'tc6', g:'torch', k:['cavespider'], t:'{m}在洞口拉了一大片黏答答的蜘蛛網。',
      o:[ ['🔦','用火把把蛛網燒斷'], ['🧤','戴手套用手扯開'], ['💧','往網子潑水'], ['🧲','用磁鐵吸'] ], why:'蛛絲是蛋白質做的,遇到高溫就熔斷縮起來;用手扯只會越黏越緊。' },
    { id:'tc7', g:'torch', t:'{m}盯著你,好像在等你先犯錯……牠最受不了的是什麼?',
      o:[ ['🔦','點起火把逼近牠'], ['🧂','撒鹽'], ['🍖','丟誘餌'], ['🥅','撒網'] ], why:'這隻魔物怕光也怕熱,火把的光和熱會讓牠往後退。' },

    /* ── 🧲 鐵做的(鐵甲蟲/發條守衛/熱泉噴發精)── */
    { id:'mg1', g:'magnet', t:'{m}的身體閃著灰灰的金屬光,碰到石頭還會「鏗」一聲。',
      o:[ ['🧲','拿磁鐵吸住牠的鐵甲'], ['🧂','撒鹽'], ['🔦','用火把照牠'], ['🍖','丟誘餌'] ], why:'磁鐵會吸鐵,牠的鐵甲被吸住就動彈不得。' },
    { id:'mg2', g:'magnet', k:['beetle'], c:{ night:1, no:['cave'] }, t:'天黑了,{m}一直繞著亮亮的東西飛來飛去。',
      o:[ ['🔦','把火把插在遠處,引牠飛過去'], ['🧲','拿磁鐵追著牠跑'], ['🔔','敲鑼'], ['💧','潑水'] ], why:'很多甲蟲有「趨光性」,晚上會往亮處飛;把光放遠一點,牠就被引開了。' },
    { id:'mg3', g:'magnet', k:['clockwork'], t:'{m}身體裡的齒輪喀啦喀啦一直轉,關節縫看得一清二楚。',
      o:[ ['🪵','把粗樹枝卡進齒輪縫'], ['💧','往齒輪潑水'], ['🔔','敲鑼'], ['🍖','丟誘餌'] ], why:'齒輪靠一齒咬一齒傳動,卡住其中一顆,整台機器就停了。' },
    { id:'mg4', g:'magnet', c:{ w:['rain','typhoon'], no:['cave','under'] }, t:'雨水把{m}淋得溼答答,鐵殼開始冒出紅褐色的鏽斑。',
      o:[ ['🧲','用磁鐵吸住牠生鏽的鐵殼'], ['🔦','用火把把牠烤乾'], ['🧤','戴手套擦掉鏽'], ['🍖','丟誘餌'] ], why:'鐵生鏽是鐵和水、氧氣起的變化;鏽斑底下還是鐵,磁鐵照樣吸得住。' },
    { id:'mg5', g:'magnet', k:['ventember'], t:'海底噴口冒出黑黑的熱水,{m}從裡面一陣一陣地往外衝。',
      o:[ ['🧲','把磁鐵放在噴口,吸住含鐵的礦物'], ['🔦','點火把'], ['🧂','往噴口撒鹽'], ['🔔','敲鑼'] ], why:'熱泉噴出的水裡溶著很多鐵等金屬礦物;磁鐵把含鐵的礦物吸走,牠就散了。' },

    /* ── 🔔 對聲音和震動很敏感(夜蝠/鼴鼠/晶石魔像/暴雪鴞/凱門鱷/鐵牙山豬王/蝠后)── */
    { id:'gg1', g:'gong', t:'{m}好像不太靠眼睛,一直豎著耳朵、感覺四周的動靜。',
      o:[ ['🔔','用力敲鑼'], ['🔦','用火把照牠'], ['🧂','撒鹽'], ['🧤','戴手套抓'] ], why:'牠靠聲音或震動認路;突然的巨響會讓牠暈頭轉向。' },
    { id:'gg2', g:'gong', k:['bat','batqueen'], c:{ dark:1 }, t:'黑暗中,{m}飛得又快又準,一次都沒撞到牆。',
      o:[ ['🔔','敲鑼,打亂牠的回聲'], ['🔦','點火把照牠'], ['🪞','拿鏡子照牠'], ['💧','潑水'] ], why:'蝙蝠發出聲音,再聽反彈回來的回聲找路(回聲定位);巨響會蓋過回聲。' },
    { id:'gg3', g:'gong', k:['mole','golem','caiman','boarking'], c:{ w:['typhoon'] }, t:'颱風呼呼地吹,鑼聲一下就被風聲蓋過去了!{m}還在逼近。',
      o:[ ['🪨','用大石頭用力敲地面'], ['🔔','繼續更大力敲鑼'], ['🔦','點火把'], ['🍖','丟誘餌'] ], why:'聲音在固體裡傳得比在空氣裡又快又遠;敲地面的震動直接從地底傳到牠身上。' },
    { id:'gg4', g:'gong', k:['caiman'], c:{ tag:['water'] }, t:'{m}半個身體泡在水裡,只露出眼睛和鼻孔。',
      o:[ ['🌊','用力拍打水面'], ['🔦','用火把照水面'], ['🧂','往水裡撒鹽'], ['🧤','戴手套抓牠的嘴'] ], why:'鱷魚對水面的震動非常敏感,聲音在水裡也傳得很好;突然的大震動會讓牠縮回水裡。' },
    { id:'gg5', g:'gong', k:['mole','golem'], t:'{m}伏在地上,好像在「聽」地面的震動。',
      o:[ ['🪨','用石頭重重敲地面'], ['🪞','拿鏡子照牠'], ['💧','潑水'], ['🍖','丟誘餌'] ], why:'牠靠感覺地面的振動行動;一陣強烈的震動就讓牠搞不清方向(晶石的結晶也會沿著排列面震裂)。' },
    { id:'gg6', g:'gong', k:['blizzardowl'], c:{ tag:['cold'] }, t:'雪地好安靜,{m}歪著頭,在聽你的腳步聲。',
      o:[ ['🔔','用力敲鑼'], ['🔦','用火把照牠'], ['🥅','撒網'], ['🧂','撒鹽'] ], why:'貓頭鷹兩邊耳朵一高一低,靠聲音傳到兩耳的時間差找獵物;巨響會讓牠暈頭轉向。' },

    /* ── 👊 容易受驚(野豬/椰子蟹王)── */
    { id:'fs1', g:'fist', k:['boar'], t:'{m}低下頭、前腳刨地,準備直直朝你衝過來!',
      o:[ ['🌳','閃到大樹後面,讓牠撞上樹幹'], ['🏃','轉身直線往前跑'], ['🧂','撒鹽'], ['🪞','拿鏡子照牠'] ], why:'野豬衝刺速度很快,但很難急轉彎;躲到樹後面,牠就撞上樹幹暈頭轉向。' },
    { id:'fs2', g:'fist', t:'{m}其實也嚇了一大跳,正在猶豫要不要逃走。',
      o:[ ['👊','跺腳大喊,讓自己看起來更大'], ['🍖','丟食物餵牠'], ['🧂','撒鹽'], ['🥅','撒網'] ], why:'受驚的動物會判斷對手有多大;站穩、跺腳、大聲喊,牠就會選擇退開。餵野生動物會讓牠以後更常靠近人。' },
    { id:'fs3', g:'fist', k:['crabking'], c:{ w:['sunny'], night:0 }, t:'大太陽把沙灘曬得滾燙,{m}一直想躲回陰涼的石縫。',
      o:[ ['☀','擋住石縫,讓牠留在大太陽下'], ['💧','往牠身上潑水'], ['🍖','丟椰子給牠'], ['🔦','用火把照牠'] ], why:'椰子蟹用鰓呼吸,鰓要保持溼潤;在大太陽下一直曬,牠很快就沒力氣了。' },

    /* ── 🧂 身體裡都是水(黏泥怪/水蛭精/霧沼蛙/雪球怪/洪流泥王)── */
    { id:'sl1', g:'salt', c:{ w:['sunny'] }, t:'{m}的身體溼答答、軟趴趴的,一直滴水。',
      o:[ ['🧂','往牠身上撒鹽'], ['💧','往牠身上潑水'], ['🔔','敲鑼'], ['🧲','用磁鐵吸'] ], why:'鹽會把水從牠身體裡吸出來(滲透作用),牠就縮小了。潑水只會讓牠更有精神。' },
    { id:'sl2', g:'salt', c:{ w:['rain','typhoon'] }, t:'大雨一直下,撒下去的鹽粒馬上就被雨水沖走溶掉了。{m}越來越大……',
      o:[ ['🫙','把鹽溶成很濃的鹽水,往牠身上潑'], ['🧂','繼續撒鹽粒'], ['💧','往牠身上潑清水'], ['🔦','點火把'] ], why:'濃鹽水一樣能把水分吸出來(滲透作用),而且潑上去不會一下就被雨沖散。' },
    { id:'sl3', g:'salt', k:['slime','leech','mistfrog'], c:{ w:['sunny'], night:0, no:['cave'] }, t:'太陽好大,地面曬得發燙,{m}拼命想鑽回溼溼的陰影裡。',
      o:[ ['☀','擋住陰影,讓牠留在大太陽下'], ['💧','往地上灑水'], ['🌳','把牠趕進樹蔭'], ['🔔','敲鑼'] ], why:'太陽的熱讓水分蒸發;牠的身體(或皮膚)要保持溼潤,一直曬就會脫水。' },
    { id:'sl4', g:'salt', k:['snowball'], c:{ tag:['cold'] }, t:'{m}在冰面上滾來滾去,越滾越大!',
      o:[ ['🧂','在牠滾過的冰面上撒鹽'], ['💧','往冰面潑水'], ['🥅','撒網'], ['🔔','敲鑼'] ], why:'鹽讓冰的熔點變低,0°C 以下也會融化——冬天馬路上撒鹽就是這個道理。潑水只會結成更多冰。' },
    { id:'sl5', g:'salt', c:{ tag:['water'] }, t:'{m}一直往水邊爬,想泡進淡水裡補充水分。',
      o:[ ['🧂','在水邊撒一圈鹽,擋住牠的路'], ['💧','幫牠把水推過去'], ['🍖','在水邊放誘餌'], ['🔦','用火把照水面'] ], why:'鹽圈會從牠身上吸走水分(滲透作用),牠就不敢越過去。' },
    { id:'sl6', g:'salt', t:'{m}黏答答的身體裡,好像裝滿了水。',
      o:[ ['🧂','撒一把鹽在牠身上'], ['💧','潑水'], ['🔦','用火把照'], ['🧲','用磁鐵吸'] ], why:'鹽會把水從牠身體裡吸出來(滲透作用)。' },

    /* ── 💧 怕水:火類(火精/熔岩蠑螈/熔甲蟲王/熔岩巨像)── */
    { id:'wf1', g:'water', k:['ember','salamander','magmabeetle','lavacolossus'], t:'{m}全身冒著火,熱氣一陣一陣撲過來。',
      o:[ ['💧','往牠身上潑水'], ['💨','對牠用力搧風'], ['🔦','用火把對著牠'], ['🍖','丟誘餌'] ], why:'水會帶走熱、又隔絕空氣,燃燒三要素一下少了兩個。搧風反而送進更多氧氣,火會更旺。' },
    { id:'wf2', g:'water', k:['ember','salamander','magmabeetle','lavacolossus'], c:{ w:['rain','typhoon'], no:['cave','under'] }, t:'下雨了!雨滴打在{m}身上,嘶嘶地冒出白煙。',
      o:[ ['🌧','把牠引到沒有遮蔽的空地淋雨'], ['🕳','把牠引進岩洞裡'], ['🔦','點火把'], ['🧂','撒鹽'] ], why:'雨水不停帶走熱量,溫度降到燃點以下,火就熄了。躲進岩洞反而幫牠擋雨。' },
    { id:'wf3', g:'water', k:['ember','salamander','magmabeetle','lavacolossus'], c:{ tag:['hot'], w:['sunny'] }, t:'附近一滴水都沒有,水桶裡也空了!{m}腳下的火越燒越大。',
      o:[ ['🏜','用沙土蓋住牠腳下的火焰'], ['💨','用力搧風'], ['🔦','拿火把對著牠'], ['🧲','用磁鐵吸'] ], why:'沙土蓋上去會隔絕空氣,沒有氧氣火就燒不起來——野外滅火常用沙土。' },
    /* 💧 怕水:岩石類(落石魔/風蝕石像)── */
    { id:'wr1', g:'water', k:['rockslide','erodegolem'], c:{ w:['sunny'], night:0 }, t:'{m}被太陽曬了一整天,摸起來燙手。',
      o:[ ['💧','突然往牠身上潑冷水'], ['🔦','用火把再加熱'], ['🧲','用磁鐵吸'], ['🔔','敲鑼'] ], why:'岩石受熱膨脹、遇冷收縮;一下子變冷就會裂開,這就是「風化作用」。' },
    { id:'wr2', g:'water', k:['rockslide','erodegolem'], t:'{m}身上全是細細的裂縫,一碰就掉碎石。',
      o:[ ['💧','往裂縫裡灌水'], ['🧂','往裂縫撒鹽'], ['🍖','丟誘餌'], ['🪞','拿鏡子照'] ], why:'水滲進岩石裂縫,冷熱變化讓裂縫一次比一次大,岩石最後就碎了(風化)。' },
    /* 💧 怕水:粉末類(花粉精/毒孢菇魔)── */
    { id:'wp1', g:'water', k:['pollen','sporeshroom'], c:{ w:['typhoon'] }, t:'大風把{m}的粉末吹得滿天飛,眼睛都睜不開!',
      o:[ ['💧','往空中潑水,讓粉末吸水掉下來'], ['💨','對牠用力搧風'], ['🔦','點火把'], ['🍖','丟誘餌'] ], why:'粉末吸了水會變重,就從空氣中沉下來,飄不起來了。' },
    { id:'wp2', g:'water', k:['pollen','sporeshroom'], c:{ w:['rain'] }, t:'下著雨,{m}的粉末一飄出來,就被雨滴打溼掉到地上。',
      o:[ ['🏃','趁雨還在下,直接衝上去'], ['🕳','先躲進洞裡等雨停'], ['💨','搧風把粉吹散'], ['🧂','撒鹽'] ], why:'雨天空氣溼,粉末吸水變重飄不起來;雨一停,牠又能把粉末撒滿天了。' },
    { id:'wp3', g:'water', k:['pollen','sporeshroom'], t:'{m}抖了抖身體,一大片粉末飄了過來。',
      o:[ ['💧','往牠周圍潑水'], ['💨','搧風'], ['🔦','點火把'], ['🧲','用磁鐵吸'] ], why:'粉末吸水變重,就沒辦法在空氣中飄散。' },

    /* ── 🪞 怕被光照到:目光類(石化蛇/石化蛇后)── */
    { id:'mr1', g:'mirror', k:['basilisk','gorgonqueen'], t:'{m}的眼睛發出一道光,被照到的草一下子就變成了石頭!',
      o:[ ['🪞','舉起鏡子,讓光反射回牠身上'], ['🔦','用火把照牠的眼睛'], ['🧤','戴手套抓牠'], ['🍖','丟誘餌'] ], why:'光遇到鏡面會反射回去(入射角=反射角),牠的目光就打回自己身上。' },
    /* 🪞 幽影類(古代遊魂/極夜幽影/鹽霧幽靈)── */
    { id:'mr2', g:'mirror', k:['wraith','polarshade','saltghost'], c:{ w:['sunny'], night:0, no:['cave'] }, t:'白天的陽光很強,{m}縮在陰影裡飄來飄去。',
      o:[ ['🪞','用鏡子把陽光反射進陰影'], ['🔦','在大太陽下揮火把'], ['🔔','敲鑼'], ['🧂','撒鹽'] ], why:'鏡子能改變光前進的方向,把光送進暗處,影子就無處可躲。' },
    { id:'mr3', g:'mirror', k:['wraith','polarshade','saltghost'], c:{ dark:1, no:['under'] }, t:'四周一片漆黑,沒有任何光可以反射,{m}的身影越來越清楚……',
      o:[ ['🔦','點起火把照亮四周'], ['🪞','拿鏡子對著牠'], ['💧','潑水'], ['🥅','撒網'] ], why:'鏡子自己不會發光,只能反射光;黑暗裡要先有光源,影子才會消失。' },
    { id:'mr4', g:'mirror', k:['saltghost'], c:{ w:['rain','typhoon'] }, t:'海上起了濃霧,光一照進霧裡就散開了,{m}在霧中若隱若現。',
      o:[ ['🪞','用鏡子把光集中成一束照過去'], ['🔦','把火把到處亂揮'], ['💨','搧風'], ['🔔','敲鑼'] ], why:'霧裡的小水滴會讓光往四面八方散開;用鏡子把光集中成一束,才照得穿霧。' },
    { id:'mr8', g:'mirror', k:['wraith','polarshade','saltghost'], c:{ no:['cave','under'] }, t:'{m}的身影在陰暗的角落晃來晃去,一靠近就縮回暗處。',
      o:[ ['🪞','用鏡子把亮處的光反射進角落'], ['🧂','往角落撒鹽'], ['🔔','敲鑼'], ['🍖','丟誘餌'] ], why:'鏡子能把亮處的光送進暗處,影子就藏不住了。' },
    /* 🪞 鳥類(灰燼鴉)── */
    { id:'mr5', g:'mirror', k:['ashcrow'], c:{ night:0 }, t:'{m}在頭頂盤旋,隨時要俯衝下來啄人。',
      o:[ ['🪞','拿鏡子晃動,讓反光閃牠的眼'], ['🍖','丟食物給牠'], ['🧂','撒鹽'], ['💧','潑水'] ], why:'突然晃動的反光會讓鳥以為有危險;農夫在田裡掛反光帶趕鳥也是這個道理。' },
    { id:'mr6', g:'mirror', k:['ashcrow'], c:{ night:1 }, t:'天黑了,沒有陽光可以反射,{m}停在枯樹上盯著你。',
      o:[ ['🔔','用力敲鑼把牠嚇飛'], ['🪞','拿鏡子晃牠'], ['🍖','丟食物給牠'], ['🥅','往樹上撒網'] ], why:'晚上沒有光,鏡子派不上用場;突然的巨響一樣能讓鳥受驚飛走。' },
    /* 🪞 深海類(誘光鮟鱇/大王魷腕足/深淵大王魷)── */
    { id:'mr7', g:'mirror', k:['anglerlure','tentacle','giantsquid'], t:'深海一片漆黑,只看得到{m}身上一閃一閃的光。',
      o:[ ['🪞','用鏡子把牠的光反射回去'], ['🔦','點火把'], ['🔔','敲鑼'], ['🧂','撒鹽'] ], why:'深海沒有陽光,也點不了火;但鏡子能把牠自己發的光反射回去,照出牠藏在哪,還會讓一輩子住在黑暗裡的牠嚇一跳。' },

    /* ── 🧤 帶電(雷精/雷雲精/雷鳴怪鳥)── */
    { id:'gl1', g:'glove', k:['spark','thundercloud','thunderbird'], c:{ w:['rain','typhoon'] }, t:'雨水把地面全弄溼了,{m}身上的電劈哩啪啦地響。',
      o:[ ['🧤','戴上橡膠手套,站到乾燥的石頭上'], ['💧','往牠身上潑水'], ['🧲','拿鐵磁鐵碰牠'], ['🌳','躲到大樹下'] ], why:'橡膠不導電;水和金屬都會導電。打雷時躲在大樹下很危險,雷常打在高的東西上。' },
    { id:'gl2', g:'glove', k:['spark','thundercloud','thunderbird'], c:{ w:['sunny'] }, t:'天氣很乾,{m}的電一閃一閃,手邊只有樹枝和石頭。',
      o:[ ['🪵','用乾燥的木棍把牠挑開'], ['🧲','用金屬磁鐵碰牠'], ['💧','往牠身上潑水'], ['👊','徒手抓牠'] ], why:'乾燥的木頭幾乎不導電(是絕緣體),電流過不來;金屬和水都會導電。' },
    { id:'gl3', g:'glove', k:['spark','thundercloud','thunderbird'], t:'{m}身上滋滋作響,空氣裡有一股燒焦的味道。',
      o:[ ['🧤','戴上橡膠手套抓牠'], ['🧲','用磁鐵吸'], ['💧','潑水'], ['👊','徒手抓'] ], why:'橡膠是絕緣體,電流過不去。' },
    /* 🧤 帶刺/帶毒(海膽/箭毒蛙/寄居蟹/刺魨/獅子魚)── */
    { id:'gl4', g:'glove', k:['urchin','poisonfrog','stormcrab','puffer','lionfish'], t:'{m}全身是刺(或毒),看起來一碰就會受傷。',
      o:[ ['🧤','戴上厚手套再抓牠'], ['👊','趁牠不注意徒手抓'], ['🔔','敲鑼'], ['🧂','撒鹽'] ], why:'厚手套讓刺的壓力分散、毒也碰不到皮膚。' },
    { id:'gl5', g:'glove', k:['urchin','stormcrab','puffer','lionfish'], c:{ tag:['water','under'] }, t:'{m}躲進水裡的石縫,只露出一點點刺。',
      o:[ ['🥅','用網子把牠撈出來,手不要伸進去'], ['🧤','戴手套伸進石縫抓'], ['🔦','用火把照'], ['🍖','丟誘餌'] ], why:'看不清楚的石縫裡伸手最危險;用網子撈,手不用碰到刺。' },
    { id:'gl6', g:'glove', k:['poisonfrog'], c:{ tag:['forest'] }, t:'{m}鮮豔的皮膚在樹葉間閃閃發亮,好像在警告你。',
      o:[ ['🧤','戴上厚手套,隔著手套抓'], ['👊','用手指輕輕碰牠'], ['🍖','丟蟲子給牠'], ['💨','煙燻'] ], why:'鮮豔的顏色是「警戒色」,告訴別人「我有毒」;箭毒蛙的毒在皮膚上,隔著手套才安全。' },

    /* ── 🌾 是植物(棘藤妖/絞殺藤魔/氣根/絞殺巨木靈)── */
    { id:'sk1', g:'sickle', t:'{m}的藤蔓一圈一圈纏過來,越收越緊!',
      o:[ ['🌾','用鐮刀割斷藤蔓的莖'], ['🔔','敲鑼'], ['🪞','拿鏡子照'], ['🍖','丟誘餌'] ], why:'植物靠莖把根吸的水送到葉子;莖一斷,上半部就沒有水和養分可用。' },
    { id:'sk2', g:'sickle', k:['thornvine','stranglevine','treespirit'], c:{ w:['sunny'], night:0 }, t:'好幾天沒下雨了,{m}的根拼命往地底下的溼土裡鑽。',
      o:[ ['🧂','在牠的根旁邊撒鹽'], ['💧','幫牠的根澆水'], ['🔦','用火把照'], ['🔔','敲鑼'] ], why:'土裡的鹽太多,根不但吸不到水,水還會被吸出來(滲透作用),植物就會枯萎。' },
    { id:'sk3', g:'sickle', c:{ w:['rain','typhoon'] }, t:'雨水讓{m}吸飽了水,藤蔓又粗又有彈性,鐮刀一揮就滑開了。',
      o:[ ['🌾','先割最細最嫩的新芽'], ['🌾','對著最粗的老藤用力砍'], ['🧂','往雨裡撒鹽'], ['💧','再潑一桶水'] ], why:'新芽是植物正在長大的地方,組織最嫩、最好切斷;老藤吸飽水又韌又滑。' },

    /* ── 💨 靠氣味或氣流行動(虎頭蜂/行軍蟻/旋風妖/颶風元靈)── */
    { id:'sm1', g:'smoke', k:['hornet','armyant'], t:'{m}一邊靠近,一邊散發出一股奇怪的味道……更多同伴正循著味道趕過來!',
      o:[ ['💨','點起煙,蓋住牠們的氣味'], ['🔔','敲鑼'], ['👊','揮手亂打'], ['🍖','丟誘餌'] ], why:'牠們靠「費洛蒙」(氣味)傳遞警報、排隊;煙一蓋過氣味,牠們就亂成一團。揮手亂打會讓更多同伴衝過來。' },
    { id:'sm2', g:'smoke', k:['hornet','armyant'], c:{ w:['rain','typhoon'] }, t:'雨太大了,煙一冒出來就被打散!{m}還沿著氣味路線前進。',
      o:[ ['💧','往牠們的隊伍潑水,沖掉氣味路線'], ['💨','繼續點煙'], ['👊','揮手亂打'], ['🔦','點火把'] ], why:'螞蟻和蜂留在路上的費洛蒙會被水沖掉,牠們就找不到路、也收不到同伴的警報。' },
    { id:'sm3', g:'smoke', k:['whirlwind','hurricane'], t:'{m}捲起沙塵,轉得好快,看不出中心在哪裡。',
      o:[ ['💨','點起煙,看風往哪裡轉'], ['🔔','敲鑼'], ['🥅','撒網'], ['🧂','撒鹽'] ], why:'煙會跟著空氣流動,看出風怎麼轉,就能找到旋風的中心。' },
    { id:'sm4', g:'smoke', k:['whirlwind'], c:{ w:['sunny'], night:0 }, t:'今天沒什麼風,{m}卻在曬得發燙的空地上越轉越快。',
      o:[ ['💧','往發燙的地面潑水降溫'], ['🔦','點火把加熱'], ['🥅','撒網'], ['🔔','敲鑼'] ], why:'地面很燙時,熱空氣會往上衝、捲成小旋風;地面一降溫,熱空氣不再上升,旋風就散了。' },

    /* ── 🥅 跑不快的身體(螳螂/僧帽水母/風鳶妖/深海水母)── */
    { id:'nt1', g:'net', t:'{m}動作雖然靈活,但身體軟軟的,沒有什麼力氣掙脫。',
      o:[ ['🥅','撒網把牠罩住'], ['🧂','撒鹽'], ['🔔','敲鑼'], ['🧲','用磁鐵吸'] ], why:'網子的洞比牠的身體小,牠就鑽不出來。' },
    { id:'nt2', g:'net', k:['jelly','jellyghost'], t:'{m}透明的長觸手在水裡漂來漂去。',
      o:[ ['🥅','用網子撈,完全不用手碰'], ['👊','趁牠不注意徒手抓'], ['🍖','丟誘餌'], ['🔦','用火把照'] ], why:'觸手上的刺絲胞一碰就發射毒刺;隔著網子撈才安全。' },
    { id:'nt3', g:'net', k:['harpy'], t:'{m}在高空盤旋,突然收起翅膀,直直俯衝下來!',
      o:[ ['🥅','把網子架在牠俯衝的路線上'], ['🔦','往天上揮火把'], ['🧂','撒鹽'], ['🍖','丟誘餌'] ], why:'高速俯衝時很難轉彎,網子擋在路線上就逃不掉。' },
    { id:'nt4', g:'net', k:['mantis'], c:{ tag:['open','forest'] }, t:'{m}一動也不動,綠綠的身體跟草葉一模一樣。',
      o:[ ['🥅','看準牠的位置,撒網罩下去'], ['🔦','用火把照草叢'], ['💧','往草叢潑水'], ['🔔','敲鑼'] ], why:'這叫「保護色」:跟環境顏色一樣,敵人就不容易發現;仔細看出輪廓,再一網罩住。' },

    /* ── 🍖 很貪吃(毛蟹/魚虎/鍬形蟲/海象/食人魚/軍艦鳥/海鱔)── */
    { id:'bt1', g:'bait', k:['mittencrab','snakehead','piranha','moray'], t:'{m}在水裡游來游去,好像餓壞了。',
      o:[ ['🐟','丟一條小魚到遠處'], ['🍌','丟一根香蕉'], ['🧂','撒鹽'], ['🔔','敲鑼'] ], why:'牠們是吃肉的(毛蟹什麼都吃),聞到魚的味道就會游過去,不再擋你。' },
    { id:'bt2', g:'bait', k:['stag'], t:'{m}抱著樹幹,正在舔樹皮流出來的甜甜汁液。',
      o:[ ['🍌','放一根熟透的香蕉在遠處'], ['🐟','丟一條魚'], ['🧂','撒鹽'], ['💧','潑水'] ], why:'鍬形蟲成蟲喝樹液和熟透的果汁,聞到甜味就會過去。' },
    { id:'bt3', g:'bait', k:['walrus'], t:'{m}用長長的鬍鬚,在海底的泥沙裡摸來摸去。',
      o:[ ['🐚','把一袋蛤蜊丟到海底'], ['🍌','丟香蕉'], ['🔦','用火把照'], ['🥅','撒網'] ], why:'海象用敏感的鬍鬚在海底摸蛤蜊吃;有現成的食物,牠就不想打架了。' },
    { id:'bt4', g:'bait', k:['frigatethief'], t:'{m}在空中追著別的海鳥,想搶牠們嘴裡的魚。',
      o:[ ['🐟','把一條魚往空中拋'], ['🍌','往上丟香蕉'], ['🪞','拿鏡子照'], ['🧂','撒鹽'] ], why:'軍艦鳥常在空中搶別的海鳥的魚;有現成的魚可以搶,牠就轉移目標了。' },
    { id:'bt5', g:'bait', k:['moray','mittencrab'], c:{ night:1 }, t:'天黑了,{m}從石縫裡探出頭,開始出來找東西吃。',
      o:[ ['🐟','在石縫外放一條魚'], ['🔦','用火把照石縫'], ['👊','伸手進石縫抓'], ['🧂','撒鹽'] ], why:'牠們晚上比較活躍,會出來覓食;有食物就會被引開。伸手進石縫很危險。' },
    /* ── v1.394.0 補題(讓同一隻魔物在同一種環境也有 2 題以上可以輪)── */
    { id:'sm5', g:'smoke', k:['whirlwind','hurricane'], c:{ w:['typhoon'] }, t:'狂風從四面八方吹來,{m}的雲牆一圈一圈轉,只有正中間好像很安靜……',
      o:[ ['🌀','等雲牆過去,進到安靜的中心再出手'], ['💨','點煙(馬上被吹散)'], ['🏃','逆著狂風硬衝過去'], ['🥅','撒網'] ], why:'颱風眼是颱風正中心,風小、雲少、很安靜;四周的雲牆才是風雨最強的地方。' },
    { id:'sm6', g:'smoke', k:['whirlwind','hurricane'], c:{ w:['rain'] }, t:'雨絲被{m}捲成一圈一圈的,煙也點不起來。',
      o:[ ['👀','看雨絲怎麼轉,找出旋轉的中心'], ['💨','硬是點煙'], ['🔔','敲鑼'], ['🧂','撒鹽'] ], why:'雨絲和煙一樣會跟著空氣流動,看它怎麼轉,就知道中心在哪裡。' },
    { id:'sm7', g:'smoke', k:['whirlwind','hurricane'], c:{ night:1 }, t:'天黑了,看不見風,只聽到{m}呼呼地吹。',
      o:[ ['🍂','撒一把乾樹葉,看葉子往哪飛'], ['🔦','拿火把往風裡衝'], ['🔔','敲鑼'], ['🧂','撒鹽'] ], why:'輕輕的乾樹葉會跟著氣流走,看不見的風就「現形」了。' },
    { id:'sm8', g:'smoke', k:['hornet','armyant'], c:{ night:1 }, t:'天黑了,{m}和同伴都擠回巢裡休息。',
      o:[ ['💨','在巢外輕輕點煙'], ['👊','拿棍子敲巢'], ['🔦','拿火把湊近巢'], ['💧','往巢裡灌水'] ], why:'煙會蓋過警報的氣味,牠們就不會集體衝出來;養蜂人取蜂蜜時也會先噴煙。拿火靠近樹上的巢很容易引起火災。' },
    { id:'mr9', g:'mirror', k:['anglerlure','tentacle','giantsquid'], t:'{m}突然把身上的光全部關掉,四周變得一片漆黑。',
      o:[ ['🪞','等牠的光一亮起來,馬上反射回去'], ['🔦','點火把(水裡點不著)'], ['🔔','敲鑼'], ['🧂','撒鹽'] ], why:'鏡子自己不會發光,要有光才能反射;深海裡也點不了火,只能等牠自己發光。' },
    { id:'mr10', g:'mirror', k:['tentacle','giantsquid'], t:'{m}噴出一大團墨汁,海水變得黑濛濛的。',
      o:[ ['🏊','往旁邊游開,離開墨汁再出手'], ['🪞','對著墨汁照鏡子'], ['🧂','撒鹽'], ['🍖','丟誘餌'] ], why:'墨汁像一片煙幕,把光擋住;往旁邊游出墨汁的範圍,才看得清楚牠在哪。' },
    { id:'mr11', g:'mirror', k:['anglerlure'], t:'{m}頭上的小燈籠在你眼前晃啊晃,好想游過去看看……',
      o:[ ['🙈','別被燈光吸過去,繞到牠背後'], ['🫴','游過去摸摸那盞燈'], ['🔦','點火把'], ['🧂','撒鹽'] ], why:'鮟鱇用頭上發光的「誘餌」吸引小魚游過來,再一口吞下;不被騙,牠就沒辦法。' },
    { id:'mr12', g:'mirror', k:['basilisk','gorgonqueen'], c:{ dark:1 }, t:'黑暗中,只剩{m}的一雙眼睛在發光。',
      o:[ ['🪞','把鏡子擋在面前,讓目光彈回去'], ['👀','直直盯著牠的眼睛'], ['🔦','點火把照牠'], ['💧','潑水'] ], why:'光遇到鏡面會反射回去;牠的目光打回自己身上,自己就被石化了。' },
    { id:'mr13', g:'mirror', k:['basilisk','gorgonqueen'], c:{ w:['sunny'], night:0, no:['cave'] }, t:'陽光好刺眼,{m}瞇起眼睛,正在找你在哪裡。',
      o:[ ['🪞','用鏡子把陽光反射到牠的眼睛'], ['🙈','自己閉上眼睛衝過去'], ['🔔','敲鑼'], ['🥅','撒網'] ], why:'鏡子能把陽光轉向,強光照進眼睛會讓牠一時什麼都看不見。' },
    { id:'mr14', g:'mirror', k:['ashcrow'], c:{ w:['rain','typhoon'] }, t:'陰天沒有太陽,強風把{m}吹得飛不穩,一直往下掉。',
      o:[ ['🥅','趁牠被風吹低的時候撒網'], ['🪞','拿鏡子晃牠(沒有陽光)'], ['🍖','丟食物給牠'], ['🧂','撒鹽'] ], why:'沒有陽光,鏡子就反射不出亮光;強風讓鳥很難控制飛行,這時候最好抓。' },
    { id:'gg7', g:'gong', k:['bat','batqueen'], c:{ tag:['water'] }, t:'{m}貼著水面飛來飛去,在抓水面上的小蟲。',
      o:[ ['🥅','把網子張在水面上方'], ['🔦','拿火把照水面'], ['🧂','往水裡撒鹽'], ['🍖','丟一塊肉'] ], why:'蝙蝠常沿著固定的路線貼著水面抓蟲;網子擋在路線上,牠一衝就撞進網。' },
    { id:'gg8', g:'gong', k:['boarking'], t:'{m}一邊哼哼叫,一邊用獠牙翻土,越來越靠近營地。',
      o:[ ['🔔','突然敲鑼,用巨響嚇住牠'], ['🍖','丟食物給牠'], ['🧂','撒鹽'], ['🪞','拿鏡子照牠'] ], why:'突然的巨響會讓野生動物受驚停下;丟食物只會讓牠以後更常跑來找人。' },
    { id:'gg9', g:'gong', k:['guardian','golem'], t:'你的腳步聲一響,{m}身上的石頭就跟著微微震動。',
      o:[ ['🔔','照著牠震動的節奏,一下一下敲鑼'], ['🔔','用最快的速度亂敲一通'], ['💧','潑水'], ['🧲','用磁鐵吸'] ], why:'每樣東西都有自己容易跟著振動的節奏(頻率);照著那個節奏推,振動會越來越大,這叫「共振」。' },
    { id:'wr3', g:'water', k:['rockslide','erodegolem'], c:{ w:['typhoon'] }, t:'強風颳起沙子,劈哩啪啦地打在{m}身上。',
      o:[ ['🌬','把牠引到風口,讓風沙一直磨牠'], ['🧲','用磁鐵吸'], ['🔦','用火把烤'], ['🍖','丟誘餌'] ], why:'風帶著沙子不停摩擦岩石,會把岩石慢慢磨掉,這叫「風蝕作用」。' },
    { id:'wr4', g:'water', k:['rockslide','erodegolem'], c:{ night:1 }, t:'晚上變涼了,{m}被太陽曬了一整天的身體還熱熱的。',
      o:[ ['💧','趁牠還熱,潑冷水讓牠一下子變冷'], ['🔦','用火把繼續烤'], ['🧂','撒鹽'], ['🔔','敲鑼'] ], why:'熱的岩石突然變冷會收縮不均勻,裂縫就一下子變大了(風化)。' },
    { id:'wp4', g:'water', k:['pollen','sporeshroom'], c:{ night:1 }, t:'夜裡露水好重,{m}身上的粉末都沾滿了小水珠。',
      o:[ ['🏃','趁粉末溼答答飄不起來,馬上出手'], ['💨','搧風把露水吹乾'], ['🔦','用火把烤乾'], ['🧂','撒鹽'] ], why:'晚上氣溫下降,空氣中的水氣凝結成露水;粉末吸了水變重,就飄不起來。' },
    { id:'fs4', g:'fist', k:['crabking'], c:{ night:1 }, t:'天黑了,{m}爬出洞,舉著大螯到處找東西吃。',
      o:[ ['🔦','突然用火把照牠'], ['👊','伸手去抓牠的大螯'], ['🧂','撒鹽'], ['💧','潑水'] ], why:'椰子蟹晚上出來活動;突然的強光會讓牠嚇一跳縮回去。牠的螯力氣大到能夾碎椰子,千萬別用手抓。' },
    { id:'fs5', g:'fist', k:['crabking'], c:{ tag:['water'] }, t:'{m}在岩縫間橫著走,一下就鑽進石頭底下。',
      o:[ ['🪨','先搬石頭堵住其他出口,再把牠嚇出來'], ['👊','伸手進石縫抓'], ['🍖','往石縫丟食物'], ['🔔','敲鑼'] ], why:'把逃生的路先堵住,受驚的牠就只能從你想要的方向出來。' },
    { id:'mg6', g:'magnet', k:['beetle','clockwork'], c:{ dark:1 }, t:'黑暗中只聽到{m}的金屬腳「喀、喀、喀」地走過來。',
      o:[ ['🧲','朝聲音的方向放磁鐵,把牠吸住'], ['🍖','丟誘餌'], ['🧂','撒鹽'], ['🪞','拿鏡子照'] ], why:'看不見沒關係,磁鐵靠磁力吸鐵,不需要光。' },
    { id:'sk4', g:'sickle', t:'{m}的根緊緊抓住地面,不停把水往上送。',
      o:[ ['🌾','割斷靠近根部的主莖'], ['🍃','拔掉幾片葉子'], ['🔔','敲鑼'], ['🔦','用火把照'] ], why:'主莖就像植物的水管;水管一斷,上面的枝葉全都喝不到水。' },
    { id:'bt6', g:'bait', t:'{m}一直嗅來嗅去,肚子咕嚕咕嚕叫。',
      o:[ ['🍖','把誘餌丟到遠處'], ['🧂','撒鹽'], ['🔔','敲鑼'], ['🧲','用磁鐵吸'] ], why:'牠很貪吃,有食物就會先去吃,不擋你的路。' }
  ];

  D.LOG.unshift({ v: 'v1.394.0', d: '2026-10-12', items: [
    '🧠 智取改成「情境題」:每次會依照現在的天氣、白天晚上、所在地方(洞窟、水邊、冰雪、海底……)出一個情境,要選出最適合的做法才會成功。同一隻魔物,情境不同,答案也可能不同——例如下大雨時直接點火把會被澆熄。',
    '💡 巧思 14 以上,智取時會先幫你刪掉一個錯的做法;遺跡地下層選工具也改成情境題。'
  ] });

  /* ══════════════════════════════════════════════════════════════════════════
   * ★ v1.399.0(2026-10-18・老師「荒島求生新增尋寶系統」;設計書 Project Knowledge claude/荒島尋寶系統_設計書.md v1.1,A~D 全選甲)
   *   每張本島地圖藏 🟤 普通 + 🟣 稀有 寶藏;🧭 自製羅盤照《大對抗》寵物躲貓貓的方式探測(四段距離音效＋星星變色＋思考泡泡);
   *   挖到才扣 ⚡1(挖錯免費);按島上天數重置:第一次每區都有,之後只有隨機幾區重生;阿獺賣 🗺 藏寶圖。
   *   主角四維/寵物/裝備的尋寶效果一律掛在既有的上面(老師:不新增),全部數字集中在 D.TREASURE,調參只改這裡。
   *   程式在 minigame_index.html(搜尋 islTr)。外島(sea)與拜訪好友的島不放寶藏(裁定 D 甲)。
   * ══════════════════════════════════════════════════════════════════════════ */
  D.TREASURE = {
    unlockZone: 'cave',                  /* 裁定 C 甲:解鎖洞窟(有鐵礦)後才做得出羅盤 */
    diag: 2560,                          /* 本島場景 2048×1536 的對角線(px);距離一律 ÷ 這個數正規化 */
    tier4: [0.45, 0.25, 0.12],           /* 4 段:> 0.45 很遠 / ≤0.45 有點距離 / ≤0.25 有點近 / ≤0.12 非常近 */
    tier6: [0.45, 0.25, 0.12, 0.07, 0.045],   /* 6 段(蝠后耳墜/影晶戒):再多「很近」「幾乎在腳下」 */
    digR: 96,                            /* 挖掘半徑(px,約 1.5 格) */
    digRMaxP: 100,                       /* 挖掘半徑加成總上限 +100% */
    cdMs: 3000, cdMinMs: 1500,           /* 探測冷卻 3 秒,所有縮短加起來最低 1.5 秒 */
    cdQ: [0, 0, 300, 600],               /* 羅盤品質 ★/★★/★★★ 縮短 0/0.3/0.6 秒 */
    wit: { arrow: 14, both: 30 },        /* 巧思 ≥14 有方向箭頭;≥30 一次量兩個寶藏 */
    dexP: 1, dexMaxP: 40,                /* 巧手每點挖掘半徑 +1%,最多 +40% */
    powP: 1, powMaxP: 40,                /* 力氣每點稀有連打次數 −1%,最多 −40% */
    movMs: 20, movMaxMs: 1000,           /* 腳程每點冷卻 −0.02 秒,最多 −1 秒 */
    mashMaxCutP: 50,                     /* 稀有連打次數所有減免總上限 −50% */
    mash: { base: 14, perOrder: 2, sec: 6 },   /* 稀有寶藏連打:14 + 區域順序×2 下,6 秒內打完 */
    respawn: { nMin: 3, nMax: 5, rMin: 1, rMax: 2, pity: 3 },   /* 第二天起:普通 3~5 區、稀有 1~2 區;連續 3 天沒重生 ⇒ 第 4 天必定有普通 */
    keepGap: 2,                          /* 寶藏離傳送點/資源點/解謎點等至少 2 格 */
    pairGapP: 0.30,                      /* 同區普通與稀有至少相距 0.30 對角線(找不到位置時逐步放寬) */
    wxJam: { typhoon: 25 },              /* 颱風天探測 25% 訊號亂跳(閃電的電流會產生磁場干擾指針) */
    missTrashP: 15, missTrashArmorP: 40, /* 挖錯撿到海廢/卵石的機率;穿 ♻ 海廢拼接甲 40% */
    fragP: 30, fragNeed: 4,              /* 普通寶藏 30% 掉藏寶圖碎片;4 片合成古老藏寶圖 */
    oldR: 0.20,                          /* 古老藏寶圖:稀有寶藏所在的大圓圈半徑(對角線比例) */
    reward: {
      n: { shellBase: 10, shellPerOrder: 3, matKinds: [1, 2], matN: [1, 3], matQ: 2 },
      r: { shellBase: 40, shellPerOrder: 8, rare: ['crystal', 'relic', 'ore'], rareN: [1, 2], rareQ: 3, gearP: 10 }
    },
    crabP: 30,                           /* 椰子蟹「強盜蟹」:普通寶藏 30% 多一件材料 */
    relicArmorP: 40,                     /* 🏺 遺跡守護鎧:稀有寶藏 40% 多 1 個遺物 */
    mapPrice: 30,                        /* 🗺 藏寶圖(阿獺,每天限購 1 張,不吃每日特價) */
    otterPrize: { shell: 30, frag: 1 },  /* 阿獺的舊羅盤任務:挖到第一個寶藏的謝禮 */
    pet: {                               /* 只有編進探險隊伍才生效(野外效果,戰鬥天賦不變) */
      pangolin:    { digP: 50, mashCutP: 30, t: '🧭 野外・挖洞高手:挖掘範圍 +50%、稀有寶藏連打次數 −30%' },
      bluemagpie:  { t: '🧭 野外・藏食記憶:每進入一區,第一次探測不用冷卻,而且一定有方向箭頭' },
      eagle:       { t: '🧭 野外・高空視野:進到今天有寶藏的區域時會提醒你' },
      coconutcrab: { t: '🧭 野外・強盜蟹:挖到普通寶藏時 30% 多一件材料' },
      firefly:     { cdMs: 1000, t: '🧭 野外・冷光照路:夜晚和洞窟裡,探測冷卻 −1 秒' }
    },
    acc: {                               /* 配件(固定值,不隨配件強化等級成長) */
      acc_bat:     { tiers6: 1, t: '🧭 尋寶:回聲定位——距離提示 4 段變 6 段' },
      acc_claw:    { digP: 25, t: '🧭 尋寶:挖掘範圍 +25%' },
      acc_shadow:  { tiers6r: 1, t: '🧭 尋寶:探測稀有寶藏也有 6 段提示' },
      acc_windeye: { cdMs: 1000, noJam: 1, arrow: 1, t: '🧭 尋寶:探測冷卻 −1 秒、颱風天不受干擾、一定有方向箭頭' }
    },
    armor: {
      trashguard:  { t: '🧭 尋寶:挖錯地方撿到海廢的機率 15% → 40%' },
      relicguard:  { t: '🧭 尋寶:挖到稀有寶藏時 40% 多 1 個遺物' }
    },
    petGear: { pg_chime: { noJam: 1, t: '🧭 尋寶:戴著它的夥伴在隊上 ⇒ 颱風天羅盤不受干擾' } },
    tierTxt: {
      cute: ['💭 好像離很遠耶…', '💭 有一點點距離~', '💭 嗯…有點近了!', '💭 就在附近!超級近!', '💭 很近很近了!', '💭 幾乎就在腳下!挖挖看!'],
      prem: ['💭 距離很遠', '💭 還有一段距離', '💭 有點近了', '💭 非常近,就在附近', '💭 很近了', '💭 幾乎就在腳下']
    }
  };
  /* 自製羅盤:走既有「🛠 製作台」(拖零件 + 1 題 + 敲打組裝);浮針指南針是國小自然科的教材 */
  D.TOOLS.push({ id:'compass', n:'自製羅盤', e:'🧭', img:'res_compass', needZone:'cave', cost:{ ore:1, leaf:2, shell:2, water:1 }, eff:{},
    d:'把磁化的鐵針插在葉子上,放進裝水的貝殼裡,針就會自己轉向南北。拿著它到野外就能尋寶!',
    parts:[ {k:'needle', n:'指針', need:'ore',   hint:'鐵被磁石摩擦後會帶磁性,變成小磁鐵', e:'🟫'},
            {k:'float',  n:'浮片', need:'leaf',  hint:'葉子讓針浮在水面上,才轉得動',     e:'🍃'},
            {k:'bowl',   n:'水碗', need:'shell', hint:'凹凹的貝殼剛好裝一碗水',           e:'🐚'},
            {k:'water',  n:'水',   need:'water', hint:'針要浮在水上,摩擦力才夠小',       e:'💧'} ] });
  /* 寶藏收藏品:每區 1 件,該區第一次挖到稀有寶藏必得;是室內裝飾(小木屋可擺),不在每日商店與製作清單出現(shop/route) */
  D.TREASURE_COL = [
    { id:'col_bottle',     zone:'beach',   n:'漂流瓶',     e:'🍾', d:'洋流像海裡的大河,能把一個瓶子帶到幾千公里外的海岸。' },
    { id:'col_camphor',    zone:'forest',  n:'樟腦結晶',   e:'🧊', d:'樟樹提煉出的樟腦可以防蟲;一百多年前台灣是世界最大的樟腦產地。' },
    { id:'col_arrowhead',  zone:'grass',   n:'石器箭頭',   e:'🏹', d:'史前的人一片一片敲打石頭,把邊緣磨得又薄又利來打獵。' },
    { id:'col_goldsand',   zone:'river',   n:'砂金',       e:'✨', d:'金子密度很大,溪水沖刷時會沉在溪底的砂裡,所以用淘金盤搖一搖就能分出來。' },
    { id:'col_fossil',     zone:'rock',    n:'貝類化石',   e:'🐚', d:'貝殼被泥沙埋起來,經過幾百萬年,礦物慢慢取代原本的成分,就變成了石頭。' },
    { id:'col_paddle',     zone:'lake',    n:'獨木舟槳',   e:'🛶', d:'台灣原住民會把一整根大樹幹挖空做成獨木舟,再刻上族群的花紋。' },
    { id:'col_stalactite', zone:'cave',    n:'鐘乳石碎片', e:'🦴', d:'含碳酸鈣的水一滴一滴落下,幾千年才長出一小截鐘乳石,和貝殼、蛋殼是親戚。' },
    { id:'col_lamp',       zone:'cliff',   n:'老燈塔油燈', e:'🏮', d:'燈塔用一圈圈的透鏡把燈光聚在一起,讓很遠的船也看得到。' },
    { id:'col_gear',       zone:'valley',  n:'木齒輪',     e:'⚙', d:'兩個齒輪咬在一起,一個轉,另一個就會反方向轉——水車和時鐘都靠它傳遞力量。' },
    { id:'col_potsherd',   zone:'ruins',   n:'古陶片',     e:'🏺', d:'黏土經過高溫燒過變成陶,不怕水也不會爛,所以考古學家常挖到幾千年前的陶片。' },
    { id:'col_obsidian',   zone:'volcano', n:'黑曜石',     e:'🖤', d:'岩漿突然冷卻、來不及長出結晶,就變成像玻璃一樣光滑的火山玻璃。' }
  ];
  (function(){
    var i, c;
    for(i = 0; i < D.TREASURE_COL.length; i++){
      c = D.TREASURE_COL[i];
      D.IMG['deco_' + c.id] = 'island_deco_' + c.id + '.png';
      D.DECOS.push({ id: c.id, n: c.n, e: c.e, img: 'deco_' + c.id, comfort: 3, cost: {}, shop: true, route: true, tr: 1, uniq: true, d: '🧭 寶藏收藏品:' + c.d });
    }
    D.IMG.deco_trcase = 'island_deco_trcase.png';
    D.DECOS.push({ id: 'trcase', n: '寶藏展示櫃', e: '🗄', img: 'deco_trcase', comfort: 8, cost: {}, shop: true, route: true, tr: 1, uniq: true, d: '🧭 集滿 11 件寶藏收藏品的獎勵——用漂流木做的玻璃櫃,把一路上的發現好好收起來。' });
    var im = { ui_compass: 'island_ui_compass.png', ui_dig: 'island_ui_dig.png', res_compass: 'island_res_compass.png',
               res_tmap: 'island_res_tmap.png', res_tmap_old: 'island_res_tmap_old.png', res_tmap_frag: 'island_res_tmap_frag.png',
               tr_chest_n: 'island_tr_chest_n.png', tr_chest_r: 'island_tr_chest_r.png', tr_dust: 'island_tr_dust.png', tr_mound: 'island_tr_mound.png',
               ui_trmark_n: 'island_ui_trmark_n.png', ui_trmark_r: 'island_ui_trmark_r.png', tr_star: '點擊星星.gif' }, k;
    for(k in im){ if(im.hasOwnProperty(k)) D.IMG[k] = im[k]; }
  })();
  D.TREASURE.col = function(id){ var i; for(i = 0; i < D.TREASURE_COL.length; i++){ if(D.TREASURE_COL[i].id === id) return D.TREASURE_COL[i]; } return null; };
  D.TREASURE.colOf = function(zone){ var i; for(i = 0; i < D.TREASURE_COL.length; i++){ if(D.TREASURE_COL[i].zone === zone) return D.TREASURE_COL[i]; } return null; };
  /* 阿獺的舊羅盤(一次性小任務):①解鎖洞窟後第一次進雜貨鋪聽阿獺說 ②做出自製羅盤 ③挖到第一個寶藏 ⇒ 阿獺謝禮 */
  D.TREASURE.otterIntro = [
    '欸,你去過洞窟了?那你一定看到亮晶晶的鐵礦了吧!',
    '我年輕的時候有一個寶貝羅盤——一根磁化的鐵針插在葉子上,浮在貝殼裡的水上面,針就會自己轉向。',
    '我就是靠它,在這座島上挖到好多從海上漂來、被埋起來的寶藏。後來掉進溪裡,再也找不到了……',
    '你幫自己做一個吧!到 🛠 製作台,用鐵礦、大葉、貝殼和淡水就做得出來。',
    '拿著羅盤在野外按「🧭 探測」:聲音越急、星星越紅,就離寶藏越近。站到上面再按「🪏 挖掘」!',
    '每張地圖都藏著一個普通寶藏和一個稀有寶藏。第一次每區都有,之後每天只有幾區會再冒出來——想知道是哪幾區,來跟我買 🗺 藏寶圖。',
    '挖到第一個寶藏記得回來給我看看,我有謝禮給你!'
  ];
  D.TREASURE.otterThanks = [
    '哇!你真的挖到寶藏了!看到你拿著羅盤的樣子,好像看到年輕時候的我。',
    '這些給你當謝禮。對了,普通寶藏裡有時候會夾著「藏寶圖碎片」,集滿 4 片可以拼成古老藏寶圖,會畫出稀有寶藏大概在哪一帶喔!'
  ];

  /* 既有說明文字補上尋寶效果(四維、寵物天賦、配件、防具、夥伴裝備都看同一張 D.TREASURE 表;顯示 = 實作) */
  (function(){
    var T = D.TREASURE, i, s, k, a;
    var statAdd = { wit: '🧭 尋寶:巧思 14 以上探測有方向箭頭,30 以上一次量兩個寶藏',
                    dex: '🧭 尋寶:挖掘範圍每點 +1%(最多 +40%)',
                    pow: '🧭 尋寶:稀有寶藏連打次數每點 −1%(最多 −40%)',
                    mov: '🧭 尋寶:探測冷卻每點 −0.02 秒(最多 −1 秒)' };
    for(i = 0; i < D.STATS.length; i++){ s = D.STATS[i]; if(statAdd[s.k]) s.d = s.d + '、' + statAdd[s.k]; }
    for(k in T.pet){ if(T.pet.hasOwnProperty(k) && D.PETS[k]){ D.PETS[k].talent = D.PETS[k].talent + '(' + T.pet[k].t + ')'; } }
    for(k in T.acc){ if(T.acc.hasOwnProperty(k)){ a = D.acc(k); if(a) a.d = a.d + ' ' + T.acc[k].t; } }
    for(k in T.armor){ if(T.armor.hasOwnProperty(k)){ a = D.armor(k); if(a) a.d = a.d + ' ' + T.armor[k].t; } }
    for(k in T.petGear){ if(T.petGear.hasOwnProperty(k)){ a = D.petGear(k); if(a) a.d = a.d + ' ' + T.petGear[k].t; } }
  })();

  D.LOG.unshift({ v: 'v1.399.0', d: '2026-10-18', items: [
    '🧭【新功能:尋寶】解鎖洞窟之後去找阿獺,他會教你做「自製羅盤」(🛠 製作台)。每張地圖都藏著 🟤 普通寶藏和 🟣 稀有寶藏!',
    '🔊 拿著羅盤在野外按「🧭 探測」:聲音越急、星星越紅、泡泡說「非常近」,就離寶藏越近;走到上面按「🪏 挖掘」。挖到寶藏才扣 ⚡1,挖錯不扣。稀有寶藏埋得深,要連打挖出來。',
    '🗺 第一次每區都有寶藏,之後每天只有幾區會再冒出來;阿獺每天賣 1 張藏寶圖,會在大地圖標出今天哪幾區有寶藏。沒挖到的寶藏會留到明天。',
    '🏺 每區第一次挖到稀有寶藏會得到那一區的「收藏品」,可以擺進小木屋;集滿 11 件還有寶藏展示櫃!巧思、巧手、力氣、腳程,還有穿山甲、藍鵲、大冠鷲、椰子蟹、螢火蟲和幾件配件,都能幫你尋寶。'
  ] });

  /* ══ ★ v1.454.0(2026-11-24・老師「設計荒島求生的主角與營地裝飾互動的功能」— 設計書 claude/荒島營地裝飾互動_設計書.md v0.2)══
     D.DECO_ACT[裝飾 id] = 主角怎麼跟它互動:
       a   動作:sit 坐椅子 / lie 躺 / floor 席地坐 / play 撥弄 / reach 照顧・打開 / look 看一看 / polish 擦亮 / hug 抱 / light 開關燈 / walk 走過去自動(不停下)
       s/f 錨點 [面向, ax, ay]:s = 側面圖(f=0,f=1 時程式自動左右鏡像),f = 正面圖(f=2);面向 d 正面/u 背面/r 朝右/l 朝左;
           ax/ay = 主角腳底相對「裝飾顯示框中心」的位移,單位 = 裝飾顯示邊長(96px × sz × 玩家縮放)。2026-11-24 以合成圖逐件對過 19 件坐/躺裝飾。
       fx  裝飾特效:squash 壓一下 / rock 跟主角一起搖 / swingc 只搖主角 / sway 頂端為軸晃 / bend 底部為軸彎 / jiggle 抖一下 / wobble 搖一搖
       p   粒子:notes zzz water sparkle leaf steam heart fire bubble star wind sprout petal step
       st  每天第一次互動算一次四維練習(dex 巧手 / wit 巧思);坐/躺/席地坐不算練習,它的好處是休息回體力(老師裁定 Q1 丙:每秒 +1、不設上限)
       sleep 1 = 躺著可以「😴 睡到明天」,睡床比睡帳篷舒適度 +5(老師裁定 Q2 甲、Q1 丙)
     主角動作圖:island_sit_<body>_h<n> / island_lie_<body>_h<n>(512×384,4 欄×3 列,與 island_walk_* 同規格;席地坐用 lie 圖正面第 2~3 格)。
     play/reach/look/polish/hug/light 還沒有專屬動作圖(第二批),先用站立待機圖站在裝飾旁,只播裝飾特效與粒子。 */
  (function(){
    var b, h, k, S = ['l', 0.42, 0.42], A = {}, i, L;
    var bodies = ['boy', 'girl'], poses = ['sit', 'lie'];
    for(k = 0; k < poses.length; k++) for(b = 0; b < bodies.length; b++) for(h = 0; h < 6; h++) D.IMG[poses[k] + '_' + bodies[b] + '_h' + h] = 'island_' + poses[k] + '_' + bodies[b] + '_h' + h + '.png';
    /* 坐 */
    A.chair    = { a:'sit', fx:'squash', s:['r', 0.0, 0.45], f:['d', 0, 0.45] };
    A.table    = { a:'sit', s:['d', -0.25, 0.40] };
    A.logseat  = { a:'sit', s:['d', 0, 0.42], f:['d', 0, 0.42] };
    A.sofa     = { a:'sit', fx:'squash', s:['d', 0, 0.40], f:['d', 0, 0.40] };
    A.dining   = { a:'sit', s:['u', 0, 0.42], f:['u', 0, 0.42] };
    A.desk     = { a:'sit', s:['u', 0, 0.45], f:['u', 0, 0.45] };
    A.dresser  = { a:'sit', p:'sparkle', s:['u', 0, 0.45], f:['u', 0, 0.45] };
    A.organ    = { a:'sit', p:'notes', s:['u', 0, 0.45], f:['u', 0, 0.45] };
    A.rocker   = { a:'sit', fx:'rock', s:['l', -0.05, 0.42], f:['d', 0, 0.42] };
    A.swing    = { a:'sit', fx:'swingc', s:['d', 0.27, 0.33], f:['d', 0.27, 0.33] };
    /* 躺 */
    A.bed      = { a:'lie', fx:'squash', p:'zzz', sleep:1, s:['l', 0, 0.15] };
    A.bunkbed  = { a:'lie', p:'zzz', sleep:1, s:['r', 0, 0.30], f:['d', 0, 0.30] };
    A.hammock  = { a:'lie', fx:'swingc', p:'zzz', sleep:1, s:['r', 0, 0.05], f:['d', 0, 0.05] };
    /* 席地坐 */
    A.cushion  = { a:'floor', fx:'squash', s:['d', 0, 0.30], f:['d', 0, 0.30] };
    A.picnic   = { a:'floor', s:['d', 0, 0.25], f:['d', 0, 0.25] };
    A.rug      = { a:'floor', s:['d', 0, 0.25] };
    A.roundrug = { a:'floor', s:['d', 0, 0.20], f:['d', 0, 0.20] };
    A.pool     = { a:'floor', p:'water', s:['d', 0, 0.40], f:['d', 0, 0.40] };
    A.fountain = { a:'floor', p:'water', s:['d', 0, 0.40], f:['d', 0, 0.40] };
    /* 撥弄(巧手) */
    L = { guitar:['', 'notes'], chime:['sway', 'notes'], r_buoy:['sway', 'notes'], globe:['wobble', 'sparkle'], windmill:['wobble', 'wind'] };
    for(k in L){ if(L.hasOwnProperty(k)) A[k] = { a:'play', fx:L[k][0], p:L[k][1], st:'dex', s:S, f:S }; }
    /* 照顧植物(巧手) */
    L = { pot:['bend', 'leaf'], flower:['bend', 'petal'], hangplant:['sway', 'leaf'], bamboo:['bend', 'leaf'], palm:['bend', 'leaf'], r_sapling:['bend', 'sprout'], lotuspond:['', 'water'], r_wetland:['bend', 'leaf'], r_ash:['', 'sprout'], scarecrow:['wobble', 'leaf'] };
    for(k in L){ if(L.hasOwnProperty(k)) A[k] = { a:'reach', fx:L[k][0], p:L[k][1], st:'dex', t:'🌱 照顧', s:S, f:S }; }
    /* 打開・拿取(巧手) */
    L = { cupboard:'', wardrobe:'', basket:'', mailbox:'', curtain:'', bookshelf:'', well:'water', teaset:'steam', stove:'steam' };
    for(k in L){ if(L.hasOwnProperty(k)) A[k] = { a:'reach', fx:'jiggle', p:L[k], st:'dex', t:(k === 'well' ? '🪣 打水' : (k === 'teaset' ? '🫖 倒茶' : (k === 'stove' ? '🍳 顧爐火' : '🚪 打開看看'))), s:S, f:S }; }
    /* 觀察(巧思) */
    L = { telescope:'star', specimen:'sparkle', aquarium:'bubble', painting:'sparkle', mirror:'sparkle', sundial:'sparkle', clock:'', birdhouse:'leaf' };
    for(k in L){ if(L.hasOwnProperty(k)) A[k] = { a:'look', p:L[k], st:'wit', s:S, f:S }; }
    /* 擦亮・摸摸(巧思) */
    L = { statue:'', vase:'', r_crystal:'', r_ice:'', koi:'sway', r_banner:'sway' };
    for(k in L){ if(L.hasOwnProperty(k)) A[k] = { a:'polish', fx:L[k], p:'sparkle', st:'wit', s:S, f:S }; }
    A.plushbear = { a:'hug', fx:'squash', p:'heart', st:'wit', s:S, f:S };
    /* 開關燈(巧思;開/關狀態存在 deco.on) */
    L = { lamp:'', floorlamp:'', r_stonelamp:'', r_elamp:'', lights:'', fireplace:'fire' };
    for(k in L){ if(L.hasOwnProperty(k)) A[k] = { a:'light', p:L[k], st:'wit', s:S, f:S }; }
    /* 走過去自動 */
    A.stonepath = { a:'walk', p:'step' }; A.woodbridge = { a:'walk', p:'step' }; A.flowerarch = { a:'walk', p:'petal' };
    D.DECO_ACT = A;
    D.DECO_ACT_LABEL = { sit:'🪑 坐下', lie:'🛏 躺下', floor:'🧺 坐下來', play:'🎵 撥弄', reach:'🌱 照顧', look:'🔭 看一看', polish:'✨ 擦亮', hug:'🧸 抱抱', light:'💡 開關燈' };
    D.DECO_ACT_PT = { notes:'🎵', zzz:'💤', water:'💧', sparkle:'✨', leaf:'🍃', steam:'♨', heart:'❤', fire:'🔥', bubble:'🫧', star:'⭐', wind:'💨', sprout:'🌱', petal:'🌸', step:'👣' };
    D.DECO_ACT_REST = { sit:1, lie:1, floor:1 };   /* 會回體力的動作(🛋 休息自動找的也是這些) */
    D.DECO_ACT_HP_SEC = 2;      /* 休息中每秒回幾點體力(老師 2026-11-24:每秒 +1,不設上限;★ v1.493.0 老師 2026-12-01「提高回血速度至每秒回2」→ 2;天賦強身Ⅰ~Ⅳ 每階再 +1,見 eff.restHp / islRestHpSec) */
    D.DECO_BED_COMFORT = 5;     /* 從床上「睡到明天」時,當晚舒適度 +5 */
    D.DECO_ACT_NEAR = 9;        /* 走到裝飾錨點多近(營地 %)會冒互動泡泡 */
    D.PET_REST_MAX = 3;         /* ★ 22:09 老師「寵物陪伴休息也會一起恢復」— 最多幾位夥伴跑來陪休息(受傷的優先,再來是編組裡的;倒下的不來) */
    D.PET_REST_HP_PCT = 1;      /* ★ 22:43 老師「夥伴有跨場的血量」— 陪休息每秒回夥伴血量上限的幾 %(最少 1 點) */
    D.PET_WAKE_HP_PCT = 20;     /* 倒下的夥伴睡一覺(隔天)醒來剩上限的幾 %;之後靠休息回 */
    for(i = 0; i < D.DECOS.length; i++){ if(A[D.DECOS[i].id] && A[D.DECOS[i].id].a !== 'walk') D.DECOS[i].act = A[D.DECOS[i].id].a; }
  })();

  D.LOG.unshift({ v: 'v1.454.0', d: '2026-11-24', items: [
    '🪑【新功能:跟裝飾互動】走到椅子、沙發、床、吊床、坐墊旁邊,頭上會冒出泡泡,點一下就能坐下或躺下;長按裝飾,選單裡也多了一顆互動鈕。',
    '❤ 坐著或躺著休息時,每秒回 1 點體力!在「🌙 休息」裡按「🛋 坐下休息」,主角會自己走到最近的椅子或床。',
    '😴 躺在床、雙層床或吊床上,天黑以後可以直接「睡到明天」,而且睡床比睡帳篷更舒服(舒適度 +5)。',
    '🎸 吉他、風鈴、盆栽、望遠鏡、路燈……七十多件裝飾都能撥一撥、照顧、看一看或開關燈,每種每天第一次互動還能練習巧手或巧思!',
    '🏠 小木屋裡的家具也能坐、躺、互動了;🚪 參觀好友的營地時也可以走來走去,坐坐好友的椅子、躺躺好友的吊床。',
    '🐾 夥伴的體力會一直帶到下一場戰鬥了!受傷的夥伴會在你休息時跑過來陪你,一起慢慢回體力;倒下的夥伴要睡一覺到隔天才會醒來,醒來時體力很少,記得陪牠休息。',
    '🏝 參觀好友的營地時,看到的是好友自己的夥伴在走來走去。'
  ] });

  /* ══ ★ v1.455.0(2026-11-24・老師「荒島新增飢餓值」+ 23:13 裁定「招募時直接 +10」「照你建議(全甲)」「修改部分天賦星盤來減輕飢餓考驗」)══
     設計書:Project claude/荒島飢餓值_設計書.md。所有數字集中在這裡,index 端只讀不寫死。
     ・島上時鐘 = AP:只有花 AP、打仗、睡覺換日才會餓;真實時間不扣(放假回來不會餓扁)。
     ・飽足 <50%:全部戰鬥屬性(攻擊/防禦/速度/暴擊率)與移動速度依比率下降,上限 30%(裁定 A 甲)。最大 HP 不降(見 index 說明)。
     ・只有探險隊上的夥伴會餓(裁定 D 甲);餵食不再一天一次,改每天前 3 次才加親密度(裁定 G 甲);寵物可以吃生的材料(裁定 E 甲)。 */
  (function(){
    var i, k, n, P;
    D.HUNGER = {
      max: 100, start: 80, warnAt: [50, 20, 0],
      hero: { perAp: 7, perBattle: 2, perBoss: 5, sleep: 20, camp: 30 },    /* 一天約 10 AP×7 + 5 場×2 + 睡覺 20 ≈ 100 ⇒ 三餐各約 33 */
      pet:  { perAp: 5, perBattle: 3, perBoss: 6, sleep: 15, camp: 20 },    /* 一天約 80 ⇒ 兩餐最愛的食物剛好 */
      pen:  { from: 50, capP: 30, moveCapP: 30 },                           /* 降幅% = (from − 飽足) ÷ from × capP */
      qMul: [1, 1.1, 1.2],                                                  /* 料理 ★/★★/★★★ 飽足倍率 */
      favMul: 1.6, fullWarn: 95, petFullStop: 95,
      newbie: { floor: 50, days: 3 },                                       /* 前 3 天、還沒煮過第一道料理前:飽足最低 50(不會被罰) */
      cookN: [2, 3, 4],                                                     /* 裁定 B 甲:一鍋多份(★/★★/★★★ 份數) */
      bond: { fav: 8, ok: 3, perDay: 3, sad: [[0, 10], [30, 6], [50, 3]], streakMul: 2, zeroDay: 5, sulkBack: 10, recruitStart: 10 },   /* sad:[睡前飽足 < 門檻, 扣多少](由低往高找第一個符合的;0 = 剛好 0) */
      balanced: { groups: 3, wakeBonus: 10 }                                /* 裁定 C 甲:一天吃到 ≥3 類六大類 ⇒ 隔天起床飽足 +10 */
    };
    D.HUNGER_STAGE = [
      { min: 50, e: '🙂', n: '飽足',   c: 'ok' },
      { min: 30, e: '😕', n: '有點餓', c: 'mid' },
      { min: 10, e: '😣', n: '很餓',   c: 'low' },
      { min: 0,  e: '😵', n: '餓昏了', c: 'crit' }
    ];
    /* 六大類(衛福部每日飲食指南) */
    D.FOOD_GRP = { grain:'🌾 全榖雜糧', protein:'🐟 豆魚蛋肉', milk:'🥛 乳品', veg:'🥬 蔬菜', fruit:'🍎 水果', fat:'🥜 油脂與堅果' };
    /* 食物表:h = 主角飽足(0/沒有 = 主角不能拿來吃飽)、p = 寵物飽足、t = 食物標籤(寵物食性)、g = 六大類
       料理的寵物飽足沒寫就 = h;★ 品質倍率兩邊都吃。外島(sea_db)的食材/料理也寫在這裡,沒載入外島時就用不到。 */
    D.FOOD_FULL = {
      berry:{ h:8, p:15, t:['fruit'], g:['fruit'] },      honey:{ h:5, p:15, t:['nectar'] },
      milk:{ h:10, p:15, t:['milk'], g:['milk'] },         mushroom:{ h:6, p:15, t:['shroom'], g:['veg'] },
      fish:{ p:25, t:['fish'] }, egg:{ p:20, t:['egg'] }, grain:{ p:20, t:['grain'] }, herb:{ p:15, t:['leaf'] }, water:{ p:8, t:['water'] }, bug:{ p:25, t:['bug'] },
      d_jam:{ h:12, t:['fruit'], g:['fruit'] },            d_pudding:{ h:20, t:['milk','egg'], g:['milk'] },
      d_egg:{ h:22, t:['egg'], g:['protein'] },            d_fish:{ h:28, t:['fish'], g:['protein'] },
      d_soup:{ h:30, t:['shroom'], g:['veg'] },            d_bread:{ h:35, t:['grain'], g:['grain'] },
      d_stew:{ h:42, t:['fish','shroom'], g:['protein','veg'] },
      /* 外島 */
      krill:{ p:20, t:['fish'] }, urchin:{ p:25, t:['fish'] }, kelp:{ p:15, t:['leaf'] }, lichen:{ p:12, t:['leaf'] },
      cloudberry:{ h:8, p:15, t:['fruit'], g:['fruit'] }, coconut:{ h:8, p:15, t:['fruit'], g:['fruit'] }, banana:{ h:10, p:15, t:['fruit'], g:['fruit'] },
      nut:{ h:10, p:20, t:['nut'], g:['fat'] },            cactus:{ h:5, p:15, t:['leaf'], g:['veg'] },
      d_cocoa:{ h:20, t:['milk'], g:['milk'] },            d_krillsoup:{ h:30, t:['fish'], g:['protein'] },
      d_bananacoco:{ h:30, t:['fruit'], g:['fruit'] },     d_cactusjuice:{ h:10, t:['leaf'], g:['veg'] },
      d_kelpsoup:{ h:32, t:['fish','leaf'], g:['protein','veg'] }
    };
    /* 不能給動物吃的(教學點) */
    D.PET_NO_FOOD = { d_cocoa: '可可裡的「可可鹼」對很多動物有毒,巧克力、可可不能給動物吃!' };
    /* 食性:肉食/草食/雜食/吸食(吸食的蜜和水特別飽) */
    D.DIET = {
      carn: { n:'肉食', e:'🍖', t:['fish','egg','bug','milk'] },
      herb: { n:'草食', e:'🌿', t:['fruit','grain','shroom','leaf','nectar','nut'] },
      omni: { n:'雜食', e:'🍽', t:'*' },
      sip:  { n:'吸食', e:'💧', t:['nectar','water'], full:25 }
    };
    /* 每位夥伴的食性 d 與 ❤ 最愛 f(裁定 F 甲:招募送禮的食物直接當最愛;最愛一定會吃,就算不在食性裡)
       real:圖鑑補一句真實的主食(穿山甲/綠蠵龜/莫氏樹蛙的最愛沿用招募食物,但食性寫真實的) */
    D.PET_DIET = {
      gull:{ d:'omni', f:'fish' }, bear:{ d:'omni', f:'berry', real:'野外主要吃青剛櫟等殼斗科堅果和果實' }, deer:{ d:'herb', f:'herb', real:'吃嫩葉和青草' },
      owl:{ d:'carn', f:'bug', real:'晚上抓昆蟲、小老鼠' }, leopardcat:{ d:'carn', f:'fish', real:'主要抓老鼠、小鳥' }, bluemagpie:{ d:'omni', f:'berry' },
      eagle:{ d:'carn', f:'egg', real:'最愛抓蛇' }, pangolin:{ d:'carn', f:'honey', real:'真正的主食是螞蟻和白蟻' }, turtle:{ d:'herb', f:'mushroom', real:'真正的主食是海草和海藻' },
      coconutcrab:{ d:'omni', f:'d_jam', real:'會爬上樹吃椰子和果實' }, treefrog:{ d:'carn', f:'herb', real:'真正的主食是小昆蟲' }, firefly:{ d:'sip', f:'water', real:'成蟲只喝露水' },
      salmon:{ d:'carn', f:'bug', real:'吃溪裡的水生昆蟲' }, macaque:{ d:'omni', f:'grain' }, spoonbill:{ d:'carn', f:'d_fish', real:'用湯匙嘴在淺水裡撈魚蝦' },
      barbet:{ d:'omni', f:'berry', real:'最愛吃果實' }, cloudleopard:{ d:'carn', f:'egg' }, bluering:{ d:'carn', f:'fish', real:'主要吃小螃蟹' }, swallowtail:{ d:'sip', f:'honey', real:'成蝶吸花蜜' },
      /* 外島 12 位 */
      empenguin:{ d:'carn', f:'krill' }, snowyowl:{ d:'carn', f:'fish', real:'主要抓旅鼠' }, arcticfox:{ d:'omni', f:'cloudberry' },
      capybara:{ d:'herb', f:'banana', real:'主要吃水邊的青草' }, macaw:{ d:'herb', f:'nut', real:'強壯的鳥喙能咬開巴西堅果' }, jaguar:{ d:'carn', f:'fish' },
      puffin:{ d:'carn', f:'fish' }, tortoise:{ d:'herb', f:'cactus', real:'真的會吃仙人掌' }, albatross:{ d:'carn', f:'krill', real:'吃魷魚、魚和磷蝦' },
      sailfish:{ d:'carn', f:'fish', real:'追捕燈籠魚等小魚' }, seaotter:{ d:'carn', f:'urchin', real:'吃海膽,保護巨藻森林' }, isopod:{ d:'carn', f:'fish', real:'在深海吃沉下來的魚屍' }
    };
    /* 裁定 F 甲:新生食「🐛 小昆蟲」(森林/溪流/草原/山谷草叢可撿;領角鴞、櫻花鉤吻鮭的最愛)。圖片選配,沒圖顯示 emoji。 */
    D.ITEMS.bug = { n:'小昆蟲', e:'🐛', cat:'food' };
    if(D.ITEM_ORDER && D.ITEM_ORDER.indexOf('bug') < 0){ n = D.ITEM_ORDER.indexOf('egg'); D.ITEM_ORDER.splice(n >= 0 ? n + 1 : D.ITEM_ORDER.length, 0, 'bug'); }
    if(D.SHOP && D.SHOP.sell) D.SHOP.sell.bug = 1;
    P = ['forest', 'river', 'grass', 'valley'];
    for(i = 0; i < P.length; i++){ if(D.SCENE[P[i]] && D.SCENE[P[i]].pick && D.SCENE[P[i]].pick.items) D.SCENE[P[i]].pick.items.push('bug'); }
    /* 「修改部分天賦星盤來減輕飢餓考驗」— 只改既有節點的效果與說明,節點位置/連線/數量不變。
       新效果鍵:hunSlowP 主角餓得慢%、fullP 主角吃東西飽足 +%、hunPenCutP 餓肚子能力下降減少%(主角+夥伴)、
                petHunSlowP 夥伴餓得慢%、petFullP 夥伴吃東西飽足 +%、bondSadCutP 夥伴餓肚子少掉的親密度減少%。 */
    D.SK_HUN_PATCH = {
      SK_MED_CK_L1: { eff:{ hunSlowP:5 },  d:'最大體力 +1%;肚子餓得慢 5%' },
      SK_MED_CK_L2: { eff:{ hunSlowP:5 },  d:'最大體力 +1%;肚子餓得慢 5%' },
      SK_MED_CK_L3: { eff:{ hunSlowP:5 },  d:'最大體力 +1%;肚子餓得慢 5%' },
      SK_MED_CK_L4: { eff:{ hunSlowP:5 },  d:'最大體力 +1%;肚子餓得慢 5%' },
      SK_MED_CK_1:  { eff:{ fullP:15 },    d:'吃料理回復量 +20%,熱食可解除失溫;🍙 吃東西的飽足感 +15%;養的動物每日產出 +20%' },
      SK_MED_CK_3:  { eff:{ hunPenCutP:30 }, d:'每天第一次吃料理額外回復 ⚡AP 1;😕 餓肚子時能力下降減少 30%(主角和夥伴);養的動物每日產出 +25%' },
      SK_LIFE_4:    { eff:{ hunSlowP:10 }, d:'島上活動失誤受傷 −30%;夜襲被咬扣血 −30%;做事不慌不忙,肚子餓得慢 10%' },
      SK_CORE_BEAST:{ eff:{ petHunSlowP:10 }, d:'所有寵物最大體力/攻擊/防禦/速度 +3%;寵物親密度提升效率 +5%;🍖 隊上夥伴餓得慢 10%(馴獸專精星域從這裡出發)' },
      SK_BEAST_L5:  { eff:{ petFullP:20 }, d:'寵物最大體力/攻擊/防禦/速度 各 +1%;🍖 夥伴吃東西的飽足感 +20%' },
      SK_BEAST_KEY: { eff:{ bondSadCutP:50 }, d:'★關鍵節點:每隻寵物每場戰鬥第一次被打倒時,會撐住保留 1 點體力;開戰時技能計量再多 25%;夥伴餓肚子時少掉的親密度減半' }
    };
    for(i = 0; i < D.SK_NODES.length; i++){
      n = D.SK_NODES[i]; P = D.SK_HUN_PATCH[n.id]; if(!P) continue;
      if(!n.eff) n.eff = {};
      for(k in P.eff){ if(P.eff.hasOwnProperty(k)) n.eff[k] = (n.eff[k] || 0) + P.eff[k]; }
      n.d = P.d;
    }
  })();
  D.LOG.unshift({ v: 'v1.455.0', d: '2026-11-24', items: [
    '🍙【新功能:飽足度】HUD 多了一個 🍙 飽足度,吃飽是 100%。做事情、打仗、睡覺都會慢慢餓,一天吃三餐剛剛好!',
    '😕 飽足低於 50% 會肚子餓:攻擊、防禦、速度、暴擊率和走路速度都會變慢(最多 −30%),吃一頓就恢復。不同料理的飽足感不一樣,材料越多的越飽。',
    '🍳 煮一次料理可以做好幾份了:★ 2 份、★★ 3 份、★★★ 4 份!',
    '🥗 一天吃到 3 類以上的「六大類食物」,隔天起床飽足 +10%。',
    '🐾 隊上的夥伴也會餓!每位夥伴有自己的食性(肉食/草食/雜食/吸食)和 ❤ 最愛的食物,生的魚、蛋、野果也可以直接餵。吃最愛的食物最飽,親密度 +8!',
    '😢 讓夥伴一直餓肚子會減少親密度,親密度降到 0 的夥伴會鬧脾氣、不跟你出門;餵牠吃東西,親密度回到 10 就會和好。',
    '🐛 森林、溪流、草原、山谷的草叢裡可以撿到「小昆蟲」,是領角鴞和櫻花鉤吻鮭的最愛。',
    '🌟 天賦星盤的「飽足」「恢復料理」「消除疲勞」「小心作業」「馴獸之心」「萬獸共鳴」「羈絆守護」加上了減輕飢餓的效果。'
  ] });

  /* ══ ★ v1.456.0(2026-11-25・老師看圖「在飯桌坐下這樣好怪」「坐的方向跟椅子不同。都要檢查修正」)══
     19 件坐/躺/席地坐裝飾 × (原圖/左右翻轉/正面圖) 共 54 種組合用合成圖逐一檢查後修正:
     ・椅子(側面圖):椅背在右後方、座位朝左下 ⇒ 主角要朝左(原本 'r' 方向相反;翻轉時程式自動跟著鏡像)。
     ・長餐桌:原本錨點在桌子正中央、兩張椅子中間的地板上(站在桌前)。側面圖改坐在左前方那張椅子、朝右面向桌子;
       正面圖改坐在左前方椅子、背對鏡頭,並用 cv(遮擋框)把那張椅子的椅背疊在主角前面 ⇒ 只看到頭從椅背上露出來。
       cv / fcv = [x0, y0, x1, y1](裝飾顯示框比例;cv 給側面圖、fcv 給正面圖;翻轉時程式自動鏡像)。
     ・小木桌:原本坐在樹墩前面的地上,改坐在左邊樹墩上。
     ・書桌、梳妝台、風琴:圖上沒有椅子,坐下去像蹲在空氣裡 ⇒ 改成站在前面互動(看書 / 照鏡子 / 彈琴,每天第一次算練習),不再當作休息座位。
     其餘(搖椅、沙發、木樁椅、鞦韆、三種床、六種席地坐)合成圖檢查方向與位置正確,不動。 */
  (function(){
    var A = D.DECO_ACT, i;
    A.chair.s  = ['l', 0, 0.45];
    A.table.s  = ['d', -0.28, 0.24];
    A.dining   = { a:'sit', s:['r', -0.08, 0.30], f:['u', -0.18, 0.30], fcv:[0.17, 0.47, 0.47, 0.86] };
    A.desk     = { a:'look', p:'star', st:'wit', t:'📖 看書', s:['u', 0, 0.48], f:['u', 0, 0.48] };
    A.dresser  = { a:'look', p:'sparkle', st:'wit', t:'🪞 照鏡子', s:['u', 0, 0.48], f:['u', 0, 0.48] };
    A.organ    = { a:'play', p:'notes', st:'dex', t:'🎹 彈琴', s:['u', 0, 0.48], f:['u', 0, 0.48] };
    for(i = 0; i < D.DECOS.length; i++){ if(A[D.DECOS[i].id] && A[D.DECOS[i].id].a !== 'walk') D.DECOS[i].act = A[D.DECOS[i].id].a; }
  })();
  D.LOG.unshift({ v: 'v1.456.0', d: '2026-11-25', items: [
    '🪑 坐椅子的方向修好了:會背靠椅背、面向椅子前方坐下。',
    '🍽 長餐桌改成坐在椅子上吃飯(從後面看只會露出頭);書桌、梳妝台、風琴改成站在前面看書、照鏡子、彈琴。',
    '🍙 物品包多了「食物」分頁,可以一次找到所有能吃的東西;點食物還能直接選一位夥伴餵牠!'
  ] });
  /* ══ ★ v1.530.0(2026-12-04・老師「荒島寵物進化分支」;企畫 doc 老師 12/3~12/4 定案)══
     D.PET_EVO[種類] = {
       food: 進化食物 id(evo_<種類>)、zone: 掉落地圖、boss: 該地圖有頭目(沒有 ⇒ 尋寶 6%)、npcZone: NPC 夥伴野外出現的地圖
       cub: 幼年期食性 { d, f, real }(沒有 ⇒ 跟成年一樣)、cubSci: 幼年期生態介紹
       A/B: { n 進化名, main [兩項主打能力], tn/td 第二天賦名稱與說明, tal 第二天賦效果鍵, sk 新技能(戰鬥多一顆) }
     }
     條件:Lv40 + 親密度 100%(💖 生死之交)+ 吃 1 個進化食物。能力:基礎與成長 ×1.2,主打兩項再 ×1.15。
     舊存檔:沒有 rec.evo 一律是幼年期。圖片:幼年期 island_bt_pet_<種類>_cub_<姿勢>.png(D.IMG 鍵 bt_pet_<種類>_cub_<姿勢>)。 */
  D.PET_EVO_RULE = { lv:40, bond:4, statMul:1.2, mainMul:1.15, trP:3, trNoBossP:6, monP:10, bossP:75, sell:250 };   /* ★ v1.539.0 老師「提高打小怪和掉進化食物的機率至10%和75%」(原 2% / 35%) */
  D.DIET.nurse = { n:'喝奶', e:'🍼', t:['milk','water'], ids:['milk','water'], full:25 };
  D.PET_EVO = {
    bear: { food:'evo_bear', fn:'青剛櫟果實', fe:'🌰', zone:'forest', boss:1, npcZone:'forest',
      cub:{ d:'nurse', f:'milk', real:'小熊出生後喝母奶半年多,之後才跟媽媽學找果實' }, cubSci:'小黑熊冬天在樹洞或岩洞裡出生,剛出生只有幾百公克,會跟著媽媽生活一到兩年。',
      A:{ n:'玉山熊王', main:['hp','def'], tn:'王者體魄', td:'每回合開始恢復自己 10% 最大體力', tal:{ selfRegenP:10 },
          sk:{ n:'熊王咆哮', e:'🐻', cd:5, fx:{ taunt:1, cut:50, defUpP:30, dur:2 }, d:'敵方 2 回合只能打自己,自己受到的傷害 −50%,全隊防禦 +30%' } },
      B:{ n:'森林狂熊', main:['hp','atk'], tn:'狂熊之爪', td:'普通攻擊 25% 機率暴擊', tal:{ critP:25 },
          sk:{ n:'狂熊重擊', e:'🐾', cd:4, fx:{ mul:2.5, stunP:50, stun:1 }, d:'250% 傷害,50% 機率讓目標暈眩 1 回合' } } },
    owl: { food:'evo_owl', fn:'月光金龜', fe:'🪲', zone:'river', boss:1, npcZone:'river',
      cubSci:'領角鴞的雛鳥全身白色絨毛,爸媽會整晚抓昆蟲和小老鼠回巢餵牠,跟成鳥吃的一樣。',
      A:{ n:'夜影鴞', main:['atk','spd'], tn:'利爪', td:'普通攻擊 25% 機率暴擊', tal:{ critP:25 },
          sk:{ n:'月夜無聲', e:'🌙', cd:4, fx:{ first:1, all:1, mul:1.2, hitDownP:50, dur:2 }, d:'必定先手,敵方全體 120% 傷害,命中 −50% 持續 2 回合' } },
      B:{ n:'智慧長老鴞', main:['spd','def'], tn:'夜之守望', td:'昏暗環境全隊攻擊 +20%、迴避 +15%', tal:{ darkAtkP:20, darkDodgeP:15 },
          sk:{ n:'催眠之瞳', e:'👁', cd:4, fx:{ all:1, sleepP:70, sleepDur:2 }, d:'敵方全體各 70% 機率睡著 2 回合' } } },
    gull: { food:'evo_gull', fn:'潮汐銀魚', fe:'🐟', zone:'beach', boss:0, npcZone:'beach',
      cubSci:'海鷗雛鳥會啄爸媽嘴上的紅點,爸媽就把吞下的魚吐出來餵牠,吃的跟成鳥一樣是魚。',
      A:{ n:'海風守護鷗', main:['hp','spd'], tn:'海風輕拂', td:'每回合開始全隊恢復 6% 最大體力', tal:{ tickHealAllP:6 },
          sk:{ n:'颶風之翼', e:'🌀', cd:5, fx:{ healAll:35, shield:15 }, d:'全隊恢復 35% 體力,再加一層 15% 護盾' } },
      B:{ n:'風暴信天翁', main:['atk','spd'], tn:'乘風', td:'受到傷害時,技能冷卻 −1', tal:{ cdCutOnHit:1 },
          sk:{ n:'海嘯風暴', e:'🌊', cd:4, fx:{ all:1, mul:0.8, hitDownP:35, spdDownP:30, dur:2 }, d:'敵方全體 80% 傷害,命中 −35%、速度 −30% 持續 2 回合' } } },
    deer: { food:'evo_deer', fn:'百草嫩芽', fe:'🌿', zone:'grass', boss:1, npcZone:'grass',
      cub:{ d:'nurse', f:'milk', real:'小鹿出生後前幾個月以母奶為主' }, cubSci:'小梅花鹿身上的白斑比成鹿更明顯,出生後會躲在草叢裡,等媽媽回來餵奶。',
      A:{ n:'白角聖鹿', main:['hp','spd'], tn:'鹿鳴', td:'每回合開始治療血量最少的隊友 10% 最大體力', tal:{ healLowP:10 },
          sk:{ n:'聖角復甦', e:'✨', cd:6, fx:{ healAll:50, cureAll:1, immuneAll:1, dur:2 }, d:'全隊恢復 50% 體力、解除全部不良狀態,2 回合免疫不良狀態' } },
      B:{ n:'雄鹿戰角', main:['def','atk'], tn:'鹿角護體', td:'受到的傷害 −25%,被打時反彈 30% 傷害', tal:{ cutP:25, thornP:30 },
          sk:{ n:'鹿角衝撞', e:'🦌', cd:4, fx:{ mul:2, stunP:40, stun:1 }, d:'200% 傷害,40% 機率讓目標暈眩 1 回合' } } },
    leopardcat: { food:'evo_leopardcat', fn:'月夜溪魚', fe:'🐟', zone:'forest', boss:1,
      cub:{ d:'nurse', f:'milk', real:'小石虎約 2 個月大才開始吃媽媽帶回的獵物' }, cubSci:'小石虎出生時眼睛閉著,大約兩週才張開,會躲在樹洞或草堆裡等媽媽餵奶。',
      A:{ n:'山林影虎', main:['atk','spd'], tn:'影步', td:'普通攻擊 25% 機率暴擊', tal:{ critP:25 },
          sk:{ n:'影爪連斬', e:'🌑', cd:4, fx:{ hits:4, mul:0.9, randHits:1 }, d:'4 段攻擊,每段 90% 傷害,每段隨機打一隻敵人' } },
      B:{ n:'獵王石虎', main:['atk','hp'], tn:'一對一', td:'場上只剩 1 隻魔物時,普通攻擊 50% 機率造成 2 倍傷害', tal:{ soloCritP:50, soloCritMul:2 },
          sk:{ n:'致命撲殺', e:'🐆', cd:4, fx:{ mul:3, critAdd:50 }, d:'300% 傷害,這一擊暴擊率 +50%' } } },
    bluemagpie: { food:'evo_bluemagpie', fn:'山櫻果', fe:'🍒', zone:'grass', boss:1,
      cub:{ d:'carn', f:'bug', real:'雛鳥長身體需要蛋白質,爸媽和哥姊會一起抓昆蟲餵牠' }, cubSci:'台灣藍鵲會「合作生殖」:哥哥姊姊留在家裡幫忙餵弟弟妹妹,一家子一起顧巢。',
      A:{ n:'藍羽女王', main:['atk','hp'], tn:'家族警報', td:'受傷時 40% 機率全隊速度 +50%、技能冷卻 −1', tal:{ hitRallyP:40, hitRallySpdP:50, hitRallyCd:1 },
          sk:{ n:'家族群襲', e:'🪶', cd:5, fx:{ hits:6, mul:0.6, sure:1, randHits:1 }, d:'6 段必中攻擊,每段 60% 傷害,每段隨機打一隻敵人' } },
      B:{ n:'疾風藍鵲', main:['spd','atk'], tn:'連啄', td:'普通攻擊連續打 2 次', tal:{ basicHits:2 },
          sk:{ n:'長尾旋風', e:'💨', cd:4, fx:{ first:1, all:1, mul:0.8, spdDownP:40, dur:2 }, d:'必定先手,敵方全體 80% 傷害,速度 −40% 持續 2 回合' } } },
    eagle: { food:'evo_eagle', fn:'雲頂金蛋', fe:'🥚', zone:'cliff', boss:1,
      cubSci:'大冠鷲一次通常只生 1 顆蛋,爸媽輪流孵蛋,雛鳥吃的是爸媽抓回來的蛇和小動物。',
      A:{ n:'蒼穹鷲王', main:['atk','def'], tn:'獵殺本能', td:'目標體力低於 50% 時傷害 +40%', tal:{ lowHpAtkP:40 },
          sk:{ n:'天墜爪擊', e:'🦅', cd:5, fx:{ mul:3.2, sure:1, critAdd:40 }, d:'必中 320% 傷害,暴擊率 +40%' } },
      B:{ n:'盤旋蛇鵰', main:['atk','spd'], tn:'俯瞰', td:'普通攻擊 25% 機率波及其他魔物 50% 傷害', tal:{ splashP:25, splashMul:50 },
          sk:{ n:'疾風盤旋', e:'🌪', cd:4, fx:{ all:1, mul:1.3, hitDownP:20, dur:2 }, d:'敵方全體 130% 傷害,命中 −20% 持續 2 回合' } } },
    pangolin: { food:'evo_pangolin', fn:'白蟻蜜巢', fe:'🐜', zone:'forest', boss:1,
      cub:{ d:'nurse', f:'milk', real:'寶寶趴在媽媽尾巴上喝奶,約 3 個月才開始吃螞蟻' }, cubSci:'穿山甲寶寶的鱗片一開始軟軟的,出門時會趴在媽媽的尾巴上,一起去找螞蟻窩。',
      A:{ n:'鐵鱗甲王', main:['def','hp'], tn:'尖鱗', td:'被打時反彈 40% 傷害', tal:{ thornP:40 },
          sk:{ n:'鐵球滾壓', e:'⚙', cd:5, fx:{ all:1, mul:1, defUpP:40, dur:2 }, d:'敵方全體 100% 傷害,全隊防禦 +40% 持續 2 回合' } },
      B:{ n:'掘地守衛', main:['hp','spd'], tn:'地底休養', td:'每回合開始恢復自己 10% 最大體力', tal:{ selfRegenP:10 },
          sk:{ n:'地洞庇護', e:'🕳', cd:5, fx:{ shield:25, immuneAll:1, dur:1 }, d:'全隊 25% 護盾,1 回合免疫不良狀態' } } },
    turtle: { food:'evo_turtle', fn:'翡翠海草', fe:'🌱', zone:'beach', boss:0,
      cub:{ d:'omni', f:'fish', real:'小海龜在大海漂流時吃水母和小動物,長大回到近岸才改吃海草' }, cubSci:'小海龜在沙灘破殼後,會趁晚上朝著月光反射的海面爬去,之後在大海漂流好幾年。',
      A:{ n:'千年海龜', main:['hp','def'], tn:'海洋恩澤', td:'每回合開始全隊恢復 5% 最大體力', tal:{ tickHealAllP:5 },
          sk:{ n:'海神龜甲', e:'🐢', cd:5, fx:{ shield:25, regenAll:8, dur:3 }, d:'全隊 25% 護盾,接下來 3 回合每回合恢復 8% 體力' } },
      B:{ n:'怒濤戰龜', main:['def','atk'], tn:'硬甲反擊', td:'被打時反彈 40% 傷害', tal:{ thornP:40 },
          sk:{ n:'巨浪衝擊', e:'🌊', cd:4, fx:{ all:1, mul:1, spdDownP:30, dur:2 }, d:'敵方全體 100% 傷害,速度 −30% 持續 2 回合' } } },
    coconutcrab: { food:'evo_coconutcrab', fn:'金黃椰子', fe:'🥥', zone:'rock', boss:1,
      cub:{ d:'carn', f:'fish', real:'幼蟹在海邊撿食小動物和腐肉,還不會爬樹吃椰子' }, cubSci:'椰子蟹寶寶先在海裡漂流長大,上岸後會先借螺殼住,等殼變硬才搬出來。',
      A:{ n:'巨螯霸主', main:['atk','def'], tn:'重螯', td:'普通攻擊 20% 機率暴擊', tal:{ critP:20 },
          sk:{ n:'斷鋼巨螯', e:'🦀', cd:4, fx:{ mul:2.5, taunt:1, dur:1 }, d:'250% 傷害,這一回合敵方只能打自己' } },
      B:{ n:'鋼殼要塞', main:['hp','def'], tn:'堅殼再生', td:'每回合開始恢復自己 10% 最大體力', tal:{ selfRegenP:10 },
          sk:{ n:'鋼殼堡壘', e:'🛡', cd:5, fx:{ taunt:1, cut:70, dur:2 }, d:'敵方 2 回合只能打自己,自己受到的傷害 −70%' } } },
    treefrog: { food:'evo_treefrog', fn:'露珠蟋蟀', fe:'🦗', zone:'river', boss:1, cubN:'蝌蚪',
      cub:{ d:'herb', f:'herb', real:'蝌蚪在水裡刮食藻類' }, cubSci:'莫氏樹蛙把卵產在水邊的泡沫卵塊裡,孵出的蝌蚪掉進水裡長大,長出四隻腳後才上岸。',
      A:{ n:'雨林祈雨蛙', main:['hp','spd'], tn:'甘露', td:'每回合開始治療血量最少的隊友 8% 最大體力', tal:{ healLowP:8 },
          sk:{ n:'呼喚春雨', e:'🌧', cd:6, fx:{ healAll:25, regenAll:15, dur:3, rain:1 }, d:'全隊恢復 25% 體力,接下來 3 回合每回合恢復 15%(當作下雨,會觸發雨天天賦)' } },
      B:{ n:'毒彩樹蛙', main:['atk','spd'], tn:'毒皮', td:'普通攻擊 35% 機率讓目標中毒 2 回合', tal:{ poisonOnHitP:35, poisonOnHitDur:2, poisonOnHitDmgP:6 },
          sk:{ n:'毒霧瀰漫', e:'☠', cd:4, fx:{ all:1, poisonP:100, poisonDmgP:6, poisonDur:3, hitDownP:20, dur:2 }, d:'敵方全體中毒 3 回合(每回合 −6%),命中 −20%' } } },
    firefly: { food:'evo_firefly', fn:'晨曦露珠', fe:'💧', zone:'cave', boss:1, cubN:'幼蟲',
      cub:{ d:'carn', f:'bug', real:'幼蟲住在水邊,吃蝸牛和螺' }, cubSci:'螢火蟲的幼蟲也會發光!牠在水邊或潮濕的地上生活將近一年,才化蛹變成會飛的成蟲。',
      A:{ n:'星河螢后', main:['hp','spd'], tn:'微光', td:'每回合開始全隊恢復 6% 最大體力', tal:{ tickHealAllP:6 },
          sk:{ n:'星河降臨', e:'🌌', cd:6, fx:{ healAll:40, cureAll:1, immuneAll:1, dur:2 }, d:'全隊恢復 40% 體力、解除不良狀態,2 回合免疫不良狀態' } },
      B:{ n:'熾光螢衛', main:['atk','spd'], tn:'強光', td:'造成傷害時 40% 機率讓目標失明 1 回合', tal:{ blindOnHitP:40 },
          sk:{ n:'閃光爆裂', e:'💥', cd:4, fx:{ all:1, mul:0.8, hitDownP:50, dur:2 }, d:'敵方全體 80% 傷害,命中 −50% 持續 2 回合' } } },
    salmon: { food:'evo_salmon', fn:'清溪石蠅', fe:'🪰', zone:'river', boss:1, cubN:'幼鮭',
      cub:{ d:'carn', f:'bug', real:'魚苗吃水裡更小的浮游生物' }, cubSci:'櫻花鉤吻鮭的魚苗身上有一排「幼鮭斑」,躲在溪底石頭間長大,一輩子都住在冷冷的高山溪流。',
      A:{ n:'櫻花溪神', main:['hp','def'], tn:'清流淨化', td:'每回合開始解除隊伍 1 個不良狀態', tal:{ tickCure1:1 },
          sk:{ n:'逆流重生', e:'🌸', cd:8, fx:{ reviveAll:50, reviveP:100 }, d:'讓所有倒下的隊友復活,並恢復 50% 體力' } },
      B:{ n:'激流戰鮭', main:['atk','spd'], tn:'躍流連擊', td:'普通攻擊連續打 2 次', tal:{ basicHits:2 },
          sk:{ n:'激流衝刺', e:'🐟', cd:4, fx:{ first:1, hits:3, mul:1, spdUpP:30, dur:2 }, d:'必定先手,3 段 100% 傷害,全隊速度 +30% 持續 2 回合' } } },
    macaque: { food:'evo_macaque', fn:'金穗小米', fe:'🌾', zone:'valley', boss:1,
      cub:{ d:'nurse', f:'milk', real:'小猴抱在媽媽胸前喝奶將近一年' }, cubSci:'小獼猴出生後緊緊抱在媽媽胸前,猴群裡的阿姨們也會幫忙照顧牠、幫牠理毛。',
      A:{ n:'山林猴王', main:['atk','hp'], tn:'猴王威嚴', td:'普通攻擊連續打 2 次', tal:{ basicHits:2 },
          sk:{ n:'群猴亂石', e:'🪨', cd:4, fx:{ all:1, mul:0.7, stunP:35, stun:1 }, d:'敵方全體 70% 傷害,各 35% 機率暈眩 1 回合' } },
      B:{ n:'頑皮靈猴', main:['spd','def'], tn:'躲藏', td:'被魔物盯上的機率 −40%', tal:{ aggroCutP:40 },
          sk:{ n:'惡作劇', e:'🙈', cd:4, fx:{ all:1, confuseP:50, confuseDur:2 }, d:'敵方全體各 50% 機率混亂 2 回合' } } },
    spoonbill: { food:'evo_spoonbill', fn:'濕地鮮蝦', fe:'🦐', zone:'lake', boss:1,
      cubSci:'黑面琵鷺的雛鳥嘴巴一開始是短短直直的,長大才變成湯匙形;爸媽會把魚蝦吐出來餵牠。',
      A:{ n:'夢境琵鷺', main:['spd','hp'], tn:'安眠歌聲', td:'每回合開始治療血量最少的隊友 6% 最大體力', tal:{ healLowP:6 },
          sk:{ n:'濕地搖籃曲', e:'🎶', cd:5, fx:{ all:1, sleepP:80, sleepDur:3 }, d:'敵方全體各 80% 機率睡著 3 回合' } },
      B:{ n:'潮汐琵鷺', main:['spd','def'], tn:'潮汐恩惠', td:'每回合開始全隊恢復 5% 最大體力', tal:{ tickHealAllP:5 },
          sk:{ n:'潮汐舞步', e:'💃', cd:4, fx:{ spdUpP:40, healAll:15, dur:2 }, d:'全隊速度 +40% 持續 2 回合,並恢復 15% 體力' } } },
    barbet: { food:'evo_barbet', fn:'熟透榕果', fe:'🫐', zone:'forest', boss:1,
      cub:{ d:'carn', f:'bug', real:'雛鳥前期多吃昆蟲,長大後才以果實為主' }, cubSci:'五色鳥會在枯木上鑿洞當巢,雛鳥在樹洞裡長大,爸媽前期會抓很多昆蟲回來餵。',
      A:{ n:'五彩鼓手', main:['def','spd'], tn:'鼓聲震撼', td:'自己技能的暈眩機率 +20%', tal:{ stunAddP:20 },
          sk:{ n:'五色鼓陣', e:'🥁', cd:5, fx:{ all:1, skillSeal:1, dmgDownP:40, dur:2 }, d:'敵方全體 2 回合不能用技能,造成的傷害 −40%' } },
      B:{ n:'啄木戰鳥', main:['atk','spd'], tn:'尖喙', td:'普通攻擊 20% 機率暴擊', tal:{ critP:20 },
          sk:{ n:'破甲連啄', e:'🔨', cd:4, fx:{ hits:5, mul:0.6, critAdd:20 }, d:'5 段攻擊,每段 60% 傷害,暴擊率 +20%' } } },
    cloudleopard: { food:'evo_cloudleopard', fn:'雲霧山雞蛋', fe:'🥚', zone:'ruins', boss:1,
      cub:{ d:'nurse', f:'milk', real:'幼豹前幾個月靠母奶' }, cubSci:'雲豹寶寶身上的雲狀斑塊一開始是一團團黑斑,長大才慢慢連成雲朵的形狀。',
      A:{ n:'雲海霸王', main:['atk','hp'], tn:'霸氣', td:'目標體力低於 50% 時傷害 +40%', tal:{ lowHpAtkP:40 },
          sk:{ n:'雲霧千爪', e:'☁', cd:4, fx:{ all:1, hits:2, mul:0.9 }, d:'敵方全體連撲 2 次,每次 90% 傷害' } },
      B:{ n:'幻影雲豹', main:['spd','atk'], tn:'霧隱', td:'被魔物盯上的機率 −50%', tal:{ aggroCutP:50 },
          sk:{ n:'霧隱突襲', e:'🌫', cd:4, fx:{ first:1, sure:1, mul:3, critAdd:50 }, d:'必定先手、必中,300% 傷害,暴擊率 +50%' } } },
    bluering: { food:'evo_bluering', fn:'彩虹小蟹', fe:'🦀', zone:'rock', boss:1, cubN:'小章魚',
      cub:{ d:'carn', f:'fish', real:'小章魚吃更小的蝦類' }, cubSci:'藍環章魚媽媽會把卵抱在腕足間保護,寶寶孵出來時只有米粒大,一出生就有毒,要自己長大。',
      A:{ n:'深淵藍環', main:['atk','spd'], tn:'觸手亂舞', td:'普通攻擊 25% 機率波及其他魔物 50% 傷害', tal:{ splashP:25, splashMul:50 },
          sk:{ n:'劇毒觸手', e:'🐙', cd:4, fx:{ all:1, mul:0.6, poisonP:100, poisonDmgP:10, poisonDur:3 }, d:'敵方全體 60% 傷害並中毒 3 回合(每回合 −10%)' } },
      B:{ n:'墨幻章魚', main:['spd','def'], tn:'噴墨脫身', td:'受到傷害時,技能冷卻 −1', tal:{ cdCutOnHit:1 },
          sk:{ n:'墨汁煙幕', e:'🖤', cd:4, fx:{ all:1, hitDownP:50, confuseP:40, confuseDur:1, dur:2 }, d:'敵方全體命中 −50% 持續 2 回合,各 40% 機率混亂' } } },
    swallowtail: { food:'evo_swallowtail', fn:'檫樹花蜜', fe:'🌸', zone:'volcano', boss:1, cubN:'毛毛蟲',
      cub:{ d:'herb', f:'herb', real:'幼蟲只吃台灣檫樹的葉子' }, cubSci:'寬尾鳳蝶的幼蟲小時候長得像鳥糞,讓鳥不想吃牠;長大後化蛹,在春天羽化成蝶。',
      A:{ n:'鳳蝶仙子', main:['hp','spd'], tn:'花粉祝福', td:'每回合開始全隊恢復 6% 最大體力', tal:{ tickHealAllP:6 },
          sk:{ n:'花蜜甘霖', e:'🌺', cd:5, fx:{ healAll:35, regenAll:10, dur:3 }, d:'全隊恢復 35% 體力,接下來 3 回合每回合恢復 10%' } },
      B:{ n:'幻夢鳳蝶', main:['spd','atk'], tn:'鱗光', td:'造成傷害時 30% 機率讓目標失明 1 回合', tal:{ blindOnHitP:30 },
          sk:{ n:'萬蝶迷陣', e:'🦋', cd:5, fx:{ all:1, confuseP:85, confuseDur:2, sleepP:30, sleepDur:1 }, d:'敵方全體各 85% 機率混亂 2 回合、30% 機率睡著' } } }
  };
  D.PET_EVO_PFX = { gull:'gu', bear:'be', deer:'de', owl:'ow', leopardcat:'lc', bluemagpie:'bm', eagle:'ea', pangolin:'pa', turtle:'tu', coconutcrab:'cc', treefrog:'tf', firefly:'ff', salmon:'sa', macaque:'mq', spoonbill:'sb', barbet:'bb', cloudleopard:'cl', bluering:'br', swallowtail:'sw' };
  /* ══ ★ 毒蛇王(2026-12-24・老師「毒蛇王是荒島初始島的隱藏新SSR寵物,為他設計新任務。這隻定位是控制,有強力的中毒和麻痺技能效果,也有小蛇型態和成熟型態」)══
     六年級同學原創設計的 🌈 傳說夥伴(第 4 位)。完全比照 v1.331.0 三位傳說夥伴＋v1.530.0 進化分支的做法:
       ・D.PETS.snakeking(legend:true、hidden:true):定位控制;天賦「毒之身軀」;專屬指令「毒氣」。
       ・D.LEGEND.snake:隱藏任務「蛇王的足跡」(不在 D.LEGEND_ORDER、不需要 15 位夥伴;沒撿到第一個線索前調查面板完全看不到)。
       ・D.PET_EVO.snakeking:小蛇型態(幼年期)→ 成熟型態 A「劇毒蛇王」/ B「麻痺蛇王」,條件同其他夥伴(Lv40＋親密度 100%＋進化食物「月光蛇莓」)。
       ・專屬天賦/技能池在 index 端 ISL_PX(前綴 vk)。
     ★ 開關 D.SNAKE_ON:圖還沒到齊前是 false ⇒ 整隻不存在(不進名冊、圖鑑、任務、掉落),圖到齊把它改成 true 就開放。
       要的圖列在 Codex 交接資料夾「分工/毒蛇王_荒島SSR寵物_美術請求_1224_給Codex.md」。
     ⚠ 本區註解嚴禁出現「星號+斜線」字樣(v1.227.0 教訓)。 */
  D.SNAKE_ON = true;   /* ★ v1.699.0 圖到齊開放 */
  if(D.SNAKE_ON){ (function(){
    var K = 'snakeking', st = ['idle','atk','hit','stun','down','skill'], j;
    D.PET_CMDS.venomgas = { n:'毒氣', e:'☠', cd:4, fx:{ all:1, mul:0.4, poisonP:80, poisonDmgP:6, poisonDur:3 }, d:'噴出毒氣,敵方全體各受 40% 傷害,各有 80% 機率中毒 3 回合(每回合 −6% 最大體力;地圖頭目減半)' };
    D.PETS[K] = { n:'毒蛇王', e:'🐍', type:'ctrl', sz:96, legend:true, hidden:true,
                   dsg:{ cls:'6年4班', seat:6, name:'林同學', year:2026 },   /* ★ 老師 12-24：學生設計的夥伴，圖鑑要顯示設計者(只寫班級座號＋姓，顯示時用名冊補遮罩姓名)。以後學生設計的夥伴／魔物都加這個欄位 */
                   b:{ hp:50, atk:8, def:3, spd:9 }, g:{ hp:5.0, atk:0.70, def:0.32, spd:0.36 },
                   cmd:'venomgas', talent:'毒之身軀:普通攻擊時 50% 機率讓目標中毒 2 回合(每回合 −6% 最大體力;地圖頭目減半)', tal:{ poisonOnHitP:50, poisonOnHitDur:2, poisonOnHitDmgP:6 },
                   get:{ how:'legend', quest:'snake' },
                   sci:'毒蛇王是荒島傳說中的大蛇,由同學原創設計。真實世界裡,台灣常見的毒蛇有龜殼花、赤尾青竹絲、雨傘節、眼鏡蛇、百步蛇、鎖鏈蛇六種。蛇不會主動追人,在野外看到蛇:不要打、不要抓,保持距離慢慢後退就安全了。',
                   food:'egg', quiz:[
        { q:'在野外看到蛇,最安全的做法是?', o:['保持距離,慢慢後退','用手把牠抓起來','拿樹枝用力打牠','大叫著衝過去'], a:0, why:'蛇不會主動追人,只要保持距離、慢慢後退,牠就會自己離開。' },
        { q:'蛇為什麼要蛻皮?', o:['身體長大了,舊皮太緊','因為牠覺得太熱了','為了把皮送給朋友','因為皮被雨淋濕了'], a:0, why:'蛇的皮不會跟著長大,所以身體長大時要把舊皮整件脫掉,換上新的。' },
        { q:'蛇常常吐舌頭,是在做什麼?', o:['收集空氣中的氣味','向別的動物扮鬼臉','把身體的熱氣排掉','喝空氣裡的水氣'], a:0, why:'蛇用分岔的舌頭把氣味分子帶回嘴裡的「犁鼻器」,等於用舌頭聞味道。' },
        { q:'蛇是哪一類動物?', o:['爬蟲類','兩生類','魚類','昆蟲'], a:0, why:'蛇身上有鱗片、用肺呼吸、大多在陸地生蛋,是爬蟲類。' },
        { q:'蛇沒有腳,牠是怎麼前進的?', o:['用肚子的鱗片和肌肉推動','靠尾巴像螺旋槳一樣轉','吸一口氣讓身體飄起來','請別的動物背著牠走'], a:0, why:'蛇靠全身的肌肉收縮,加上腹部寬寬的鱗片抓住地面,就能向前滑行。' },
        { q:'萬一被蛇咬到,應該怎麼做?', o:['保持冷靜,記住蛇的樣子,趕快就醫','用嘴巴把毒吸出來','用刀子把傷口割開','跑步回家睡一覺'], a:0, why:'被蛇咬不可以用嘴吸、也不要割傷口;記住蛇的顏色和花紋,盡快到醫院打血清。' },
        { q:'蛇是「變溫動物」,這是什麼意思?', o:['體溫會跟著環境改變','身體永遠保持很燙','一年四季都在冬眠','身體會自己發光'], a:0, why:'蛇不能自己維持體溫,天氣冷就曬太陽取暖,太熱就躲到陰涼的地方。' },
        { q:'蛇在大自然裡有什麼重要的功能?', o:['吃老鼠,控制老鼠的數量','幫忙把花粉傳到別朵花','把落葉變成肥料','幫小鳥孵蛋'], a:0, why:'很多蛇以老鼠為食,有蛇在,老鼠就不會多到把農作物吃光。' },
        { q:'下面哪一種是台灣常見的毒蛇?', o:['雨傘節','綠蠵龜','莫氏樹蛙','石虎'], a:0, why:'雨傘節身上有一節黑、一節白的花紋,是台灣常見的六種毒蛇之一。' },
        { q:'蛇怎麼吃東西?', o:['把獵物整隻吞下去','用牙齒慢慢嚼碎','只喝獵物的汁','用舌頭把食物捲碎'], a:0, why:'蛇的下顎可以張得非常開,把獵物整隻吞下去,再慢慢消化。' } ] };
    if(D.PET_ORDER.indexOf(K) < 0) D.PET_ORDER.push(K);
    for(j = 0; j < st.length; j++) D.IMG['bt_pet_' + K + '_' + st[j]] = 'island_bt_pet_' + K + '_' + st[j] + '.png';
    D.IMG['bt_pet_' + K + '_walk'] = 'island_pet_' + K + '_walk.png'; D.IMG['bt_pet_' + K + '_sleep'] = 'island_pet_' + K + '_sleep.png';
    ['shed','trail','scale','egg'].forEach(function(x){ D.IMG['snake_' + x] = 'island_res_snake_' + x + '.png'; });
    D.CODEX.push({ id:K, cat:'animal', n:'毒蛇王', e:'🐍', img:'bt_pet_' + K + '_idle', where:'洞窟深處(隱藏傳說)', d:'荒島傳說中毒性最強的大蛇,由同學原創設計。牠教我們:看到蛇不打、不抓,保持距離慢慢後退。' });
    if(D.PET_DIET) D.PET_DIET[K] = { d:'carn', f:'egg', real:'蛇會吃老鼠、青蛙和鳥蛋,而且是整隻吞下去' };
    /* 隱藏任務「蛇王的足跡」:
       ①森林採集/砍樹時,每天第一次有 firstP% 機率撿到「巨大的蛇蛻」(任務這時才出現在調查面板)
       ②到草原、溪流、洞窟各找一個線索(每區每天第一次採集類活動有 clueP% 機率找到)
       ③三個線索找齊後,進洞窟就會遇到小蛇(一天一次),要選對做法;選錯牠會躲起來,隔天再來
       ④送牠愛吃的蛋 → 10 題答對 9 題(D.PET_RECRUIT_LEGEND)→ 以「小蛇型態」加入
       進度存 ISL.legend.snake(雲端存檔)。 */
    D.LEGEND.snake = { pet:K, hidden:true, n:'蛇王的足跡', e:'🐍', firstZone:'forest', firstP:25, clueP:40, meetZone:'cave',
      clues:[ { z:'grass', img:'snake_trail', n:'被壓平的草痕', e:'🌾', t:'草叢裡有一條彎彎曲曲、被壓平的痕跡,像是有什麼沒有腳的動物剛剛滑過去。', sci:'蛇沒有腳,靠腹部的鱗片和肌肉向前滑行,所以會在草地或沙地留下彎彎的痕跡。' },
              { z:'river', img:'snake_scale', n:'石頭上的鱗片', e:'💠', t:'溪邊溫暖的大石頭上,黏著幾片亮亮的鱗片。牠剛剛在這裡曬過太陽。', sci:'蛇是變溫動物,體溫跟著環境變,早上常常趴在石頭上曬太陽取暖。' },
              { z:'cave', img:'snake_egg', n:'空空的蛋殼', e:'🥚', t:'洞窟的角落有幾個軟軟的、已經破掉的蛋殼。有小蛇從這裡孵出來了!', sci:'大部分的蛇是卵生,蛇蛋的殼軟軟的像皮革,小蛇用嘴上的「卵齒」把殼劃破鑽出來。' } ],
      first:{ img:'snake_shed', n:'巨大的蛇蛻', e:'🐍', t:'樹根旁掛著一件半透明、比你的手臂還長的皮——是蛇蛻下來的皮!這麼大的蛇,島上的人都叫牠「毒蛇王」。', sci:'蛇的皮不會跟著長大,身體長大時要把舊皮整件脫掉,這叫「蛻皮」。' },
      d:'森林裡撿到的蛇蛻,是傳說中「毒蛇王」留下的。到草原、溪流、洞窟各找一個線索,三個都找到之後,到洞窟深處找牠。遇到時要選對做法!',
      sci:'在野外看到蛇:不要打、不要抓,保持距離慢慢後退。蛇不會主動追人。',
      choices:[ { k:'grab',  t:'✋ 伸手把牠抓起來', ok:false, r:'小蛇嚇得抬起頭「嘶——」了一聲,鑽進石縫不見了。幸好沒被咬到!在野外看到蛇,絕對不可以用手抓。今天牠不會再出來了。' },
                { k:'stick', t:'🪵 拿樹枝把牠趕走', ok:false, r:'小蛇被嚇到,一下子就鑽進石縫裡。蛇被打、被戳的時候才會咬人——看到蛇不要打牠。今天牠不會再出來了。' },
                { k:'back',  t:'🚶 保持距離,慢慢後退再觀察', ok:true, r:'你退後幾步蹲下來,安安靜靜地看。小蛇吐了吐舌頭聞一聞,發現你沒有惡意,慢慢爬了出來。' } ] };
    D.PET_EVO[K] = { food:'evo_snakeking', fn:'月光蛇莓', fe:'🍓', zone:'cave', boss:1, cubN:'小蛇',
      cub:{ d:'carn', f:'egg', real:'小蛇一孵出來就要自己找小昆蟲和小青蛙吃' }, cubSci:'小蛇從蛋裡鑽出來就會自己生活,蛇媽媽不會照顧牠。小蛇長得很快,第一年就要蛻好幾次皮。',
      A:{ n:'劇毒蛇王', main:['atk','spd'], tn:'腐蝕劇毒', td:'普通攻擊讓目標中毒時,每回合再多扣 4% 最大體力', tal:{ poisonOnHitDmgP:4 },
          sk:{ n:'死亡凝視', e:'👁', cd:5, fx:{ hits:2, randHits:1, mul:1.0, sure:1, poisonP:100, poisonEach:1, poisonDmgP:12, poisonDur:3 }, d:'盯住 2 個敵人(隨機),必中,各受 100% 傷害並中劇毒 3 回合(每回合 −12% 最大體力;地圖頭目減半)' } },
      B:{ n:'麻痺蛇王', main:['hp','def'], tn:'威嚇之眼', td:'自己技能的麻痺機率 +15%', tal:{ stunAddP:15 },
          sk:{ n:'蛇王纏殺', e:'🌀', cd:5, fx:{ mul:1.4, stunP:70, stun:2, stunN:'麻痺' }, d:'纏住 1 個敵人造成 140% 傷害,70% 機率讓牠麻痺 2 回合(不能行動)' } } };
    D.PET_EVO_PFX[K] = 'vk';
    if(D.BT_FX){
      D.BT_FX.petCmd = D.BT_FX.petCmd || {}; D.BT_FX.petAtk = D.BT_FX.petAtk || {};
      D.BT_FX.petCmd.venomgas = { t:'毒蛇王毒氣', s:'sfx-darkness', v:0.35 };   /* ★ v1.699.0 專屬特效 fx/isl/snakeking_*.webp(對照在 index 端 ISL_SHARED_FX) */
      D.BT_FX.petCmd.x_vk_evA = { t:'毒蛇王凝視', s:'sfx-darkness', v:0.35 };
      D.BT_FX.petCmd.x_vk_evB = { t:'毒蛇王毒液', s:'sfx-darkness', v:0.35 };
      D.BT_FX.petAtk[K] = { t:'毒蛇王毒牙', tz:0.7 };
    }
  })(); }

  (function(){
    var k, E, i, st = ['idle','atk','hit','skill','down','stun','walk','sleep'], id, pf, b;
    for(k in D.PET_EVO){
      if(!D.PET_EVO.hasOwnProperty(k)) continue;
      E = D.PET_EVO[k]; id = E.food; pf = D.PET_EVO_PFX[k];
      D.ITEMS[id] = { n:E.fn, e:E.fe, cat:'misc', evo:k, d:'🌟 ' + ((D.PETS[k] && D.PETS[k].n) || '') + '專用的進化食物:Lv' + D.PET_EVO_RULE.lv + '、親密度 100% 的' + ((D.PETS[k] && D.PETS[k].n) || '') + '吃了就能進化。' };
      if(D.ITEM_ORDER && D.ITEM_ORDER.indexOf(id) < 0) D.ITEM_ORDER.push(id);
      if(D.SHOP && D.SHOP.sell) D.SHOP.sell[id] = D.PET_EVO_RULE.sell;
      for(i = 0; i < st.length; i++) D.IMG['bt_pet_' + k + '_cub_' + st[i]] = 'island_bt_pet_' + k + '_cub_' + st[i] + '.png';
      for(b = 0; b < 2; b++){ E['AB'.charAt(b)].key = 'x_' + pf + '_ev' + 'AB'.charAt(b); }
    }
  })();
  D.LOG.unshift({ v: 'v1.530.0', d: '2026-12-04', items: [
    '🌟【新功能:夥伴進化】19 位夥伴都從「幼年期」開始長大!Lv40、親密度 100%(💖 生死之交)再吃下牠專用的「進化食物」,就能在夥伴卡按「🌟 進化」。',
    '🔀 進化有兩條路(A / B)可以選:能力全部 ×1.2、主打的兩項再加強,還會多一個天賦和一招全新技能(原本的天賦和技能都保留)。',
    '🍽 進化食物:尋寶 3%(沙灘 6%)、那張地圖的小怪 2%、頭目 35% 會掉,用不到可以賣 250 🐚。',
    '🍼 幼年期吃的東西跟長大不一樣:小熊、小鹿、小石虎、穿山甲寶寶、小獼猴、小雲豹要喝奶(羊奶或淡水);蝌蚪和毛毛蟲吃葉子;小藍鵲、小五色鳥吃小昆蟲……',
    '🐾 海鷗小白、台灣黑熊、梅花鹿、領角鴞也會在自己的地圖(沙灘、森林、草原、溪流)偶爾出現,送牠喜歡的食物就能多一隻。',
    '🦦 把「已進化而且親密度 100%」的夥伴送給阿獺照顧,阿獺一定會回送 1 個牠的進化食物。'
  ] });
  D.LOG.unshift({ v: 'v1.699.0', d: '2026-12-24', items: [
    '🐍【隱藏傳說夥伴】島上出現了奇怪的蛇蛻……在森林採集、砍樹時留意四周,說不定會發現新的調查任務「蛇王的足跡」!',
    '✏️【設計者】同學設計的夥伴,圖鑑會寫出是哪一班的同學設計的。'
  ] });
  D.LOG.unshift({ v: 'v1.700.0', d: '2026-12-24', items: [
    '🎉 得到新夥伴時,會出現全螢幕的介紹畫面:看牠表演招式,也看得到品級、職能、專屬指令、天賦、進化招式。',
    '🎨 自己設計的夥伴被採用的同學,登入營地就會自動收到自己設計的那隻夥伴。' ] });
  D.LOG.unshift({ v: 'v1.671.0', d: '2026-12-18', items: [
    '👫【好友參訪更即時】拜訪好友的島時,大家的小人會即時走動(看得到面向和走路動作),不會再一格一格跳;在營地裡也看得到彼此。',
    '😊【表情快捷】參訪中右邊多了表情鈕(電腦按 H),可以送出 12 種表情和一句話,頭上會冒出泡泡;長按可以換成自己喜歡的句子(每個帳號各自記住)。',
    '🌊 同時參訪的人太多時,會顯示「目前伺服器擁擠,請稍後再試」,等一下再按拜訪就好。'
  ] });

  /* ══ ★ v1.542.0(2026-12-05・老師「新增 30 種裝飾品和『裝飾打扮』功能」「尋寶可以挖出寵物進化道具、裝飾品」)══
     D.DRESS_SLOTS:9 個部位的預設位置。h=主角(64px 正面框的 %;x 置中,實測 walk_boy_h0:頭頂 y≈3%、頭最寬 y≈25~30%、脖子 y≈42%、腳 y≈92%),
       p=夥伴(框的 %;夥伴圖有的朝左有的朝右,所以預設放中間,學生再自己調)。x/y 是裝飾中心點,s=寬度佔框寬 %,bk=1 畫在角色後面(背部、尾巴)。
     D.DRESS:30 件裝飾品(收集制:拿到一件就能給主角和所有夥伴重複戴,同一部位一次戴一件)。圖檔 img/island_dress_<id>.png(透明背景),
       圖鍵 dress_<id> 已登記在 D.IMG(下方迴圈);缺圖時自動顯示 emoji。
     D.DRESS_RULE:尋寶掉落機率(%)、重複/全收集時改給的貝幣、尺寸範圍。 */
  D.DRESS_SLOTS = [
    { k:'head',  n:'頭頂', e:'👒', h:{ x:50, y:7,  s:48 }, p:{ x:52, y:14, s:30 } },
    { k:'eye',   n:'眼睛', e:'👓', h:{ x:50, y:27, s:40 }, p:{ x:52, y:30, s:22 } },
    { k:'mouth', n:'嘴咬', e:'🌹', h:{ x:56, y:37, s:24 }, p:{ x:52, y:44, s:18 } },
    { k:'neck',  n:'脖子', e:'📿', h:{ x:50, y:49, s:32 }, p:{ x:52, y:52, s:26 } },
    { k:'ear',   n:'耳朵', e:'🌺', h:{ x:27, y:28, s:16 }, p:{ x:38, y:18, s:14 } },
    { k:'wrist', n:'手腕/腳', e:'🧶', h:{ x:27, y:66, s:18 }, p:{ x:40, y:86, s:14 } },
    { k:'tail',  n:'尾巴', e:'🎀', h:{ x:50, y:78, s:22 }, p:{ x:14, y:56, s:18 }, bk:1 },
    { k:'back',  n:'背部', e:'🎒', h:{ x:50, y:56, s:60 }, p:{ x:50, y:34, s:40 }, bk:1 },
    { k:'waist', n:'腰部', e:'🌾', h:{ x:50, y:72, s:50 }, p:{ x:50, y:62, s:36 } }
  ];
  D.DRESS = [
    { id:'flowercrown', n:'花圈',       e:'💐', slot:'head' },
    { id:'strawhat',    n:'草帽',       e:'👒', slot:'head' },
    { id:'piratehat',   n:'海盜帽',     e:'🏴‍☠️', slot:'head' },
    { id:'shellcrown',  n:'貝殼王冠',   e:'👑', slot:'head' },
    { id:'bow',         n:'蝴蝶結',     e:'🎀', slot:'head' },
    { id:'starshades',  n:'星星墨鏡',   e:'🕶', slot:'eye' },
    { id:'goggles',     n:'潛水鏡',     e:'🤿', slot:'eye' },
    { id:'eyepatch',    n:'海盜眼罩',   e:'🏴', slot:'eye' },
    { id:'roundglass',  n:'圓眼鏡',     e:'👓', slot:'eye' },
    { id:'rose',        n:'玫瑰花',     e:'🌹', slot:'mouth' },
    { id:'driedfish',   n:'小魚乾',     e:'🐟', slot:'mouth' },
    { id:'bone',        n:'骨頭',       e:'🦴', slot:'mouth' },
    { id:'leaf',        n:'嫩葉',       e:'🍃', slot:'mouth' },
    { id:'shellneck',   n:'貝殼項鍊',   e:'🐚', slot:'neck' },
    { id:'scarf',       n:'領巾',       e:'🧣', slot:'neck' },
    { id:'bellcollar',  n:'鈴鐺項圈',   e:'🔔', slot:'neck' },
    { id:'lei',         n:'花環',       e:'🌼', slot:'neck' },
    { id:'hibiscus',    n:'扶桑花耳飾', e:'🌺', slot:'ear' },
    { id:'feather',     n:'羽毛',       e:'🪶', slot:'ear' },
    { id:'pearlring',   n:'珍珠耳環',   e:'⚪', slot:'ear' },
    { id:'braid',       n:'編織手環',   e:'🧶', slot:'wrist' },
    { id:'shellanklet', n:'貝殼腳環',   e:'🦪', slot:'wrist' },
    { id:'leafguard',   n:'葉片護腕',   e:'🍀', slot:'wrist' },
    { id:'tailbow',     n:'尾巴蝴蝶結', e:'🎀', slot:'tail' },
    { id:'tailbell',    n:'尾巴鈴鐺',   e:'🔔', slot:'tail' },
    { id:'backpack',    n:'小背包',     e:'🎒', slot:'back' },
    { id:'wings',       n:'小翅膀',     e:'🪽', slot:'back' },
    { id:'leafcape',    n:'葉子披風',   e:'🍂', slot:'back' },
    { id:'grassskirt',  n:'草裙',       e:'🌾', slot:'waist' },
    { id:'toolpouch',   n:'工具腰包',   e:'👝', slot:'waist' }
  ];
  D.DRESS_RULE = { trN:8, trR:30, dupShell:30, evoN:4, evoR:15, sMin:6, sMax:120, step:3, rotStep:15 };
  (function(){ for(var i = 0; i < D.DRESS.length; i++) D.IMG['dress_' + D.DRESS[i].id] = 'island_dress_' + D.DRESS[i].id + '.png'; })();   /* ★ v1.542.0 30 張裝飾品圖(ChatGPT 繪製,綠幕去背,最長邊 256px) */
  /* ★ v1.547.0(2026-12-05・老師「裝飾品可以製作,材料種類和數量要合理」)— 每件裝飾品的製作配方。
     原則:只用本島就採得到的材料(木/石/纖維/大葉/蘆葦/海廢/淡水/野果/魚/種子/貝殼/卵石/羽毛/鐵礦/水晶/草藥),
       小朋友不用先去外島或打頭目;花類用「種子+淡水」(跟花圃同一套)、金屬鈴鐺/眼鏡框用鐵礦、鏡片用水晶、布料用纖維+野果染色。
       便宜(嘴咬小物 3~5 份)→ 一般(8~12 份)→ 豪華(貝殼王冠/小翅膀/小背包 15~20 份,含水晶)。
     製作:要先蓋 🛠 製作台;即做即得,不花 AP(純外觀);跟製作工具一樣吃「巧手 Lv7 −20%」「製作台 Lv3 −20%」折扣。
     入口:裝飾打扮視窗點沒有的裝飾 → 下方出現配方與「🔨 製作」;製作台視窗多一顆「✨ 裝飾品製作」。 */
  D.DRESS_COST = {
    flowercrown:{ seed:4, fiber:3, leaf:2, water:1 },
    strawhat:   { reed:6, fiber:4 },
    piratehat:  { fiber:6, trash:4, feather:1 },
    shellcrown: { shell:10, pebble:4, crystal:1 },
    bow:        { fiber:5, berry:2 },
    starshades: { trash:4, crystal:1, berry:2 },
    goggles:    { trash:3, crystal:1, fiber:3 },
    eyepatch:   { fiber:4, leaf:3 },
    roundglass: { ore:2, crystal:2 },
    rose:       { seed:3, water:2, herb:1 },
    driedfish:  { fish:3, fiber:1 },
    bone:       { wood:3, stone:1 },
    leaf:       { leaf:2, water:1 },
    shellneck:  { shell:6, fiber:3 },
    scarf:      { fiber:8, berry:2 },
    bellcollar: { ore:3, fiber:4, pebble:1 },
    lei:        { seed:4, fiber:4, leaf:2, water:1 },
    hibiscus:   { seed:2, water:2, leaf:1 },
    feather:    { feather:3, fiber:1 },
    pearlring:  { shell:6, crystal:1, ore:1 },
    braid:      { fiber:6, reed:2 },
    shellanklet:{ shell:5, fiber:3 },
    leafguard:  { leaf:6, fiber:3 },
    tailbow:    { fiber:4, berry:1 },
    tailbell:   { ore:2, fiber:3, pebble:1 },
    backpack:   { fiber:10, leaf:4, wood:3 },
    wings:      { feather:12, fiber:4, wood:2 },
    leafcape:   { leaf:10, fiber:5 },
    grassskirt: { reed:6, fiber:6, leaf:2 },
    toolpouch:  { fiber:8, ore:2, wood:2 }
  };
  (function(){ for(var i = 0; i < D.DRESS.length; i++){ if(D.DRESS_COST[D.DRESS[i].id]) D.DRESS[i].cost = D.DRESS_COST[D.DRESS[i].id]; } })();
  D.dressDef = function(id){ for(var i = 0; i < D.DRESS.length; i++){ if(D.DRESS[i].id === id) return D.DRESS[i]; } return null; };
  D.dressSlot = function(k){ for(var i = 0; i < D.DRESS_SLOTS.length; i++){ if(D.DRESS_SLOTS[i].k === k) return D.DRESS_SLOTS[i]; } return null; };

})();

/* ★ v1.567.0(2026-12-07・老師「仔細檢查還有什麼物品沒有圖片,如果真沒有就一起畫」)
   清查 D.ITEMS 69 件:21 件沒有圖(只顯示 emoji)⇒ Gemini 繪製像素風道具圖、輪廓去背 128px,
   放 img/island_res_<id>.png。這裡統一補 img 鍵與 D.IMG 對照(原本已有 img 的不動)。 */
(function(){
  var D = window.ISL_DB; if(!D || !D.ITEMS || !D.IMG) return;
  var ks = ['boss_wake','bug','evo_bear','evo_owl','evo_gull','evo_deer','evo_leopardcat','evo_bluemagpie','evo_eagle','evo_pangolin','evo_turtle','evo_coconutcrab',
            'evo_treefrog','evo_firefly','evo_salmon','evo_macaque','evo_spoonbill','evo_barbet','evo_cloudleopard','evo_bluering','evo_swallowtail','evo_snakeking'], i, it;
  for(i = 0; i < ks.length; i++){
    it = D.ITEMS[ks[i]]; if(!it) continue;
    if(!it.img) it.img = 'res_' + ks[i];
    if(!D.IMG[it.img]) D.IMG[it.img] = 'island_res_' + ks[i] + '.png';
  }
})();

/* ★ 2026-12-24 老師「活動新增物件 聖誕帽(可以戴)、聖誕襪掛飾、槲寄生花圈、聖誕樹、雪人、雪橇、禮物堆、聖誕卡、聖誕節裝扮…荒島製作和阿獺商店每日商品額外新增聖誕節系列」
   fest:'xmas' = 節慶限定:只有活動期間能製作／上架(index islFestOn),季外已擁有的照樣可以擺放、收回、賣出;
   抽「今日裝飾」時一律跳過(不影響原本的抽選)。以後加別的節日:D.FEST_DECO 加一組、裝飾寫 fest:'<節日 id>' 即可。
   圖:img/island_deco_<id>.webp(側面)＋island_deco_<id>_front.webp(正面),512×512 透明底;正面缺圖會自動改用側面。 */
(function(){
  var D = window.ISL_DB; if(!D || !D.DECOS || !D.IMG) return;
  D.FEST_DECO = { xmas: { n:'聖誕節系列', e:'🎄', start:'12-25', end:'01-10', shopN:3, buyLimit:1,
    hi:'把用過的布、樹葉和木頭變成禮物,是最有心意的聖誕節。', shop:'每天 0:00 換 3 件,每件每天限購 1 個。' } };
  var L = [
    { id:'xmas_stocking', n:'聖誕襪掛飾', e:'🧦', comfort:3, p:30, z:5, sz:1.4, cost:{fiber:6, wood:2},           d:'破洞的襪子縫一縫、補一補,掛起來就是裝禮物的好地方——舊東西也有新用途。' },
    { id:'xmas_wreath',   n:'槲寄生花圈', e:'🌿', comfort:3, p:30, z:6, sz:1.3, cost:{leaf:5, berry:3, fiber:2},  d:'槲寄生長在別的樹上,從大樹那裡得到水分;冬天大樹落葉了,它還是綠色的。' },
    { id:'xmas_tree',     n:'聖誕樹',     e:'🎄', comfort:6, p:70, z:5, sz:2.4, cost:{wood:8, leaf:8, shell:3},   d:'冷杉的葉子細細尖尖、還有一層蠟,水分不容易跑掉,所以冬天也不落葉。裝飾收好,明年還能再用。' },
    { id:'xmas_snowman',  n:'雪人',       e:'⛄', comfort:4, p:45, z:5, sz:1.6, out:1, cost:{water:6, pebble:3, wood:2}, d:'雪裡藏著很多空氣,熱不容易傳進去,所以幫雪人圍圍巾,反而會融化得比較慢。' },
    { id:'xmas_sleigh',   n:'雪橇',       e:'🛷', comfort:6, p:75, z:4, sz:2.2, out:1, cost:{wood:12, fiber:4, shell:2}, d:'長長的滑板把重量分散開,摩擦力又小,在雪地上輕輕一拉就會滑。' },
    { id:'xmas_gifts',    n:'禮物堆',     e:'🎁', comfort:4, p:40, z:5, sz:1.5, cost:{fiber:4, leaf:4, wood:2},   d:'用布巾和樹葉包禮物,拆開後還能再用。收到禮物,記得好好說一聲謝謝。' },
    { id:'xmas_card',     n:'聖誕卡',     e:'💌', comfort:3, p:28, z:6, sz:1.1, cost:{leaf:4, berry:2, wood:1},   d:'一張卡片要剪、要畫、要寫,花掉的時間就是心意。把感謝的話寫下來,可以留很久。' },
    { id:'xmas_hat',      n:'聖誕帽架',   e:'🎅', comfort:3, p:32, z:5, sz:1.5, cost:{fiber:5, wood:3, feather:1}, d:'絨布的毛毛之間有很多空氣,戴在頭上才會暖。用完洗乾淨、曬乾再收,就能戴好多年。' },
    { id:'xmas_outfit',   n:'聖誕裝扮衣架', e:'🧥', comfort:4, p:48, z:4, sz:1.7, cost:{fiber:8, wood:4, feather:2}, d:'衣服掛起來通風,才不會悶出霉味。穿不下了別丟掉,送給需要的人,衣服會有第二個主人。' }
  ], i, k;
  for(i = 0; i < L.length; i++){
    k = 'deco_' + L[i].id; L[i].fest = 'xmas'; L[i].img = k; L[i].front = k + '_front';
    D.IMG[k] = 'island_' + k + '.webp'; D.IMG[k + '_front'] = 'island_' + k + '_front.webp';
    D.DECOS.push(L[i]);
  }
  if(D.NIGHT_GLOW && D.NIGHT_GLOW.deco) D.NIGHT_GLOW.deco.push('xmas_tree');
})();

ISL_DB.IMG.angle_boy_h0 = 'island_angle_boy_h0.webp';
ISL_DB.IMG.angle_boy = 'island_angle_boy.webp';
ISL_DB.IMG.angle_girl = 'island_angle_girl.webp';
ISL_DB.ANGLE_ANCHOR = {
 chair:['l',0,45,1,'r',0,45],table:['r',-30,29,1],logseat:['r',-5,18,1,'r',0,15],
 sofa:['r',-8,32,1,'r',-6,28],dining:['r',-10,31,1,'r',-18,30],
 desk:['l',39,45,0,'l',37,46],dresser:['l',38,46,0,'l',36,46],organ:['l',32,46,0,'l',32,46],
 rocker:['l',-6,43,1,'r',-3,37],swing:['r',21,39,1,'r',20,39],
 bed:['l',0,37,2],bunkbed:['r',-1,31,2,'r',0,27],hammock:['r',-2,23,2,'r',0,26],
 cushion:['r',-6,35,1,'r',-6,33],picnic:['r',-4,23,1,'r',-4,23],
 rug:['r',-5,31,1],roundrug:['r',-5,21,1,'r',-5,21],
 pool:['r',-6,13,1,'r',-5,15],fountain:['r',-5,43,1,'r',-5,43],
 guitar:['l',31,46,0,'l',29,43],chime:['l',40,48,0],r_buoy:['l',39,49,0],
 globe:['l',37,51,0,'l',38,51],windmill:['l',35,41,0,'l',31,42],
 pot:['l',47,49,3],flower:['l',53,50,3],hangplant:['l',46,49,3,'l',47,49],
 bamboo:['l',38,45,0,'l',33,45],palm:['l',24,45,0,'l',24,45],
 r_sapling:['l',47,49,3],lotuspond:['l',43,34,3,'l',40,32],
 r_wetland:['l',47,45,3],r_ash:['l',43,44,3],scarecrow:['l',32,47,0,'l',30,48],
 cupboard:['l',41,50,0,'l',42,50],wardrobe:['l',39,49,0,'l',39,50],
 basket:['l',48,48,3,'l',48,46],mailbox:['l',37,51,0,'l',35,50],
 curtain:['l',36,46,0,'l',37,46],bookshelf:['l',42,49,0,'l',42,49],
 well:['l',36,44,0,'l',35,44],teaset:['l',53,43,3,'l',55,43],
 stove:['l',43,47,0,'l',44,47],telescope:['l',34,43,0,'l',32,42],
 specimen:['l',43,48,0,'l',44,48],aquarium:['l',41,45,0,'l',41,45],
 painting:['l',42,48,0,'l',44,47],mirror:['l',38,47,0],sundial:['l',43,48,0,'l',42,47],
 clock:['l',38,49,0,'l',38,48],birdhouse:['l',32,50,0,'l',32,50],
 statue:['l',45,45,3],vase:['l',42,47,3],r_crystal:['l',46,45,3],r_ice:['l',47,45,3],
 koi:['l',31,49,0],r_banner:['l',27,48,0],plushbear:['l',36,48,3,'l',35,48],
 lamp:['l',34,47,0],floorlamp:['l',30,49,0,'l',30,49],r_stonelamp:['l',39,47,0],
 r_elamp:['l',27,48,0],lights:['l',40,42,0,'l',40,43],fireplace:['l',37,47,0,'l',37,46]
};

// 七位 SSR 的荒島支援。只取營地已通過選角檢查的角色，不建立寵物或好友存檔。
(function installIslandSupport(db){
  'use strict';
  if(!db || db.sevenSupport) return;
  /* ★ v1.668.0 只保留支援小人演出;戰鬥數值加成(攻擊/防禦/暴擊/速度/命中區)拿掉,荒島平衡照老師原設定 */
  const supportIds={mona:1,solfall:1,voidgod:1,striker:1,hexdoll:1,locklord:1,mooncap:1};
  function current(){
    if(typeof document==='undefined') return null;
    const root=document.getElementById('island-root');
    if(!root || !root.classList.contains('inbattle')) return null;
    const camp=document.getElementById('isl-camp-char'), hero=camp && camp._sevenHero;
    if(!hero || !Object.prototype.hasOwnProperty.call(supportIds,hero.id) ||
       !window.MG_SEVEN || window.MG_SEVEN.indexOf(hero)<0) return null;
    try{ return localStorage.getItem('_mgHero')===hero.n ? hero : null; }
    catch(e){ return null; }
  }
  db.sevenSupport=current;
  function watch(){
    const battle=document.getElementById('isl-battle'),root=document.getElementById('island-root');
    if(!battle || !root) return;
    let actor=null, motion=null;
    function mount(){
      const unit=document.getElementById('isl-bt-p'),h=current();
      if(actor){actor.remove();actor=null;}
      if(motion){motion.disconnect();motion=null;}
      if(!unit || !h || !battle.contains(unit)) return;
      actor=document.createElement('span');
      actor.className='isl-seven-support';
      actor.setAttribute('role','img');
      actor.setAttribute('aria-label',h.n+' 支援中');
      actor.style.cssText='position:absolute;pointer-events:none;left:-10%;bottom:1%;width:37%;aspect-ratio:1;background:transparent no-repeat;background-size:400% 300%;filter:drop-shadow(0 2px 2px #0008)';
      try{const _hk=window._heroSizeKey?window._heroSizeKey(h.id):1;if(_hk!==1){actor.style.transformOrigin='50% 100%';actor.style.scale=String(_hk);}}catch(_){}   /* ★ v1.681.0 老師英雄大小表(腳底為準) */
      unit.appendChild(actor);
      let previous='',anim;
      function pose(){
        const cls=unit.classList;
        const action=cls.contains('atk')?'atk':cls.contains('skill')?'chant':cls.contains('win')?'win':'walk';
        actor.hidden=cls.contains('down');
        if(previous===action)return;
        previous=action;
        if(!actor.hidden && (action==='atk'||action==='chant') && window.mgSevenLight)
          window.mgSevenLight(h,actor,action==='chant');
        actor.style.backgroundImage='url("../muzha/img/h_'+h.id+'_'+action+'.webp")';
        actor.style.backgroundPosition=action==='walk'||action==='chant'?'0% 100%':'0% 0%';
        if(anim)anim.cancel();
        if(actor.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
          anim=actor.animate([{backgroundPositionX:'0%'},{backgroundPositionX:'133.33333%'}],
            {duration:action==='walk'?850:440,easing:'steps(4)',iterations:action==='walk'?Infinity:1});
      }
      motion=new MutationObserver(pose);
      motion.observe(unit,{attributes:true,attributeFilter:['class']});
      pose();
    }
    const observer=new MutationObserver(mount);
    observer.observe(root,{attributes:true,attributeFilter:['class']});
    observer.observe(battle,{childList:true});
    mount();
  }
  if(typeof document!=='undefined' && typeof MutationObserver!=='undefined'){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch,{once:true});
    else watch();
  }
})(window.ISL_DB);
