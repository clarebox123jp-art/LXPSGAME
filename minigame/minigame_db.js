/* ★ v1.45.0(2026-09-14・老師需求「十二星神在小遊戲中的天賦與爆發技能」＋「本關推薦」)—
 *   ①MG_HEROES 追加十二星神 12 筆(64→76),立繪沿用主程式 repo 根目錄的「XX星神_場景.jpg」(實查 HTTP 200,零新素材);
 *     爆發 GIF 暫時沿用既有素材(主程式 BURST_GIF_DB 這 12 隻本來就沒有專屬 GIF,詳交付說明)。
 *   ②新增 window.MG_REC 關卡↔能力適配表,供選角頁「⭐ 本關推薦」計分,全部 76 隻一起吃這張表。
 *   對應 minigame_index.html v1.145.0、minigame_sw.js v1.114.0。 */
/* ============================================================================
 * minigame_db.js — 「小英雄小遊戲」小學堂資料表  v1.42.0(2026-09-12)
 * ★ v1.42.0(2026-09-12・老師自行設計,指定給神槍手)— reactclear→reactdodgeonmiss(危機反射,
 *   算數大進擊每回合第1次打中錯誤目標可完全閃過反擊),對應判定邏輯在 minigame_index.html v1.89.0。
 * ★ v1.41.0(2026-09-12・老師自行設計4種天賦)— 死神(reactclear→reactslowstart死亡凝視)、
 *   巫女(hintclear→mapclear5神樂淨路)、網路駭客(mazetrap→mazephase破解穿牆)、
 *   風術士(m3merge→m3healoncombo元素治癒),對應判定邏輯在 minigame_index.html v1.88.0。
 * ★ v1.40.0(2026-09-12・老師需求「重複但數值不同的天賦,弱的全部換成全新效果」)—
 *   mistakeshield/streakbonus/headstart/trapimmune/scoreboost 五個天賦家族,各家族只留數值最高
 *   的1隻英雄(麻吉喵‧Nico/鳳凰/布奶鳥獸‧埃及豔后/熔岩巨人‧紅色玩家/幽幽)維持原樣,其餘20隻英雄
 *   的 tr 欄位全部換成全新機制(counterup/damagecap/shieldstack/drainoncorrect/atkonstreak/
 *   lifestealoncorrect/twinbonus/atkstack/lowhpboost/passiveheal/stealbuffoncorrect/
 *   weakenoncorrect/hintonce2/dmgoncorrect/illusiononcorrect/starttimebonus/dodgechance/
 *   burstscorebonus/lowhpscoreup/speedstrike),對應的文案與引擎判定邏輯在 minigame_index.html
 *   v1.87.0(mgApplyTrait/mgTraitText 與各消費點)。
 * ★ v1.39.0(2026-09-10・老師需求「青炎龍王祭附加效果修改」)—
 *   青炎龍王 eff2 由 regenpoison3x5(與魔界花使‧朱玥共用,雙方各3回合緩慢回血/中毒)改為
 *   專屬的 healdrain3:使用當下立即幫自己補 10 HP、扣對手 3 格爆發充能;魔界花使‧朱玥維持
 *   原本 regenpoison3x5 不動。healdrain3 的判定邏輯(mgEff2Text/mgApplyEff2)在 index.html v1.70.0。
 * ★ v1.38.0(2026-09-09・老師需求「布奶鳥獸/水狐/牛魔王/超鬼神王第二效果修正」)—
 *   布奶鳥獸 healatk:v 由 0(未使用,固定扣15)改 20(改吃 e.v);水狐 revive 由被動(爆發槽滿才生效)改為
 *   主動(施放當下補自己10HP扣對手10HP,再開3回合復活保護窗),v 維持20(復活回血量);牛魔王 bleed:6
 *   改 bleedcounter2:5(易傷+反擊合併成一種效果,固定2次,不吃全域EFF2_N);超鬼神王 bleed:6 改
 *   poison5x6:6(易傷改中毒,固定5回合)。四種新/改效果的判定邏輯在 index.html v1.65.2
 *   (mgEff2Text/mgApplyEff2/mgTryRevive/mgTickRegenPoison/MG_STATUS_DEFS),本檔僅改資料值。
 * ★ v1.37.0(2026-09-09・老師需求「四隻護盾角色+三隻控場角色第二效果改版」)—
 *   牛魔王 shield:2→bleed:6(易傷3回合)／麻吉喵‧Nico shield:2→healnow:20(立即恢復自己20HP)／
 *   神槍手 shield:2→truedmg:20(直接扣對手20HP,無視護盾)／操偶師 shield:2 維持不變。
 *   網路駭客 heal:5→thorn:0(受到不利狀態時反彈給對手+回血5)／電腦老師 heal:8→immune:0(解除並免疫不利狀態
 *   3回合)／魔術師 drain:2→silence:10(扣對手10HP+對手3回合無法普通攻擊)。五種新 eff2 型別的實際判定邏輯
 *   全在 index.html v1.55.0(mgApplyEff2/mgEff2ApplyBad/mgBattleHit),本檔僅改資料值。
 * ★ v1.36.0(老師裁定2-5:新增seal/confuse/revive三型第二效果):
 *   孫悟空 charge→confuse(狂亂=魅惑攻擊自己)、姜子牙 drain→seal(封印技能天賦→封印爆發技能)、
 *   喚龍使‧蜜鶴林 bleed→confuse(魅惑)、水狐 heal→revive(復活→滿槽重生HP20)、
 *   埃及豔后 drain→confuse(魅惑);機制實作在 index.html mgApplyEff2/mgBattleHit/mgBattleCheckKO。
 * ★ v1.35.0(老師需求「小遊戲64隻角色技能平衡」):
 *   ①電磁鐵單元「電磁鐵怎麼做?」簡單風問法跟答案不符(問法問方法卻選答案本身),改「漆包線繞鐵釘、接上電池,
 *     做成了什麼?」;已掃描全庫確認僅此一題有此邏輯問題。
 *   ②MG_HEROES.eff2 調整:牛魔王/麻吉喵‧Nico/神槍手(另3隻shd職能)由 dmgred/heal/bleed 改為 shield:2,
 *     4隻shd職能英雄全數配shield,職能與第二效果一致(裁定甲);drain/charge 兩型 v 值全數統一為 2
 *     (原v:1的9隻:孫悟空/幽魂暗狐/鋁合金暴龍/蚩尤/貓人族長/大天狗/科技生化人/地府酋長/我的豚豚)。
 * ★ v1.33.1(老師截圖回報):台灣飛飛飛(map)嘉義題簡單風問法「嘉義最有名的小吃是?」跟點地圖答題機制
 *   對不起來(答案該是地名不是小吃名),改為「哪個城市的火雞肉飯最有名?」;掃過其餘 65 題確認無同型問題。
 * ★ v1.33.0(老師需求):MG_HEROES 64 隻補 eff2:{t,v}(逐英雄爆發第二效果,依主程式 BURST_DB 真實爆發技能
 *   特色分配 heal/dmgred/bleed/drain/shield/charge 六種機制,64 筆全不同);MG_BURST_DEF 只留 4 型基礎效果文案。
 * ★ v1.32.1(老師需求):MG_HEROES 64 隻補 pos(逐英雄立繪裁切位置,取自主程式 HERO_IMG_POS)/full(無資料
 *   者改完整顯示不裁切)兩欄位;MG_BURST_DEF 四型爆發文案改寫(各追加第二效果+攻擊型直接傷害改版+易傷術語訂正)。
 * ★ v1.26.0(2026-09-07):版號同步(資料未改)
 * ★ v1.12.0:版號同步(資料未改)
 * ★ v1.11.0(老師需求・英文版):15 款 name/story/goal/how/hint 加 en、subjectEn/tagEn/skillsEn、籃子 nen(含 _B_BURN/_B_HEATCOND/_B_MAGNET)、MG_CR_UNITS 加 gEn/sEn/uEn;動物特徵二選一 167 題 qen/oen/wen 全翻;其餘題目英文欄位待補(退回中文)
 * ★ v1.10.4(老師):每款加 tag(科目小標籤:自然科學/社會/數學/本土語/音樂/環境教育/跨領域),首頁卡片左上角顯示
 * ★ v1.10.3(老師:專注模式各關只收相關單元、每關 ≥50 題):①五下「空氣與燃燒/生鏽」50 題(回收 44 + 天氣助燃 bins 6)全部移到保溫魔法師(熱與燃燒相關)②四下「水的移動」50 題自秤重小老闆移到天氣小偵探(水相關)③特有種大冒險補五下「動物」26 題(沿用 species 圖)⇒ 各關相關單元:天氣{6a1 52,4b3 50}/石頭{6a3 50,4b4 50}/特有種{5b3 53}/保溫{6a2 60,5b1 50}/聽音{5b4 52}/回收{6a4 50}/動物二選一{5b3 99};其餘 8 關(地圖/時光/秤重/俗諺/排排站/連連看/算數/迷宮)在專注模式一律遮罩
 * ★ v1.10.2:版號同步(本檔內容未改)
 * ★ v1.10.1(老師看圖):排排站 name.f「順序排排站」、story 雙版改為順序題內容(原製茶師傅文案);版號 bump 讓 ?v= 與 SW cache 失效(v1.10.0 兩次交付同版號 ⇒ 老師裝置抓到舊 db 沒有 MG_CR_UNITS,勾選視窗空白)
 * ★ v1.10.0(老師需求・專注課堂複習):①所有課堂複習題加 cr:'鍵'(對照表 window.MG_CR_UNITS,9 個單元:4b3 水的移動/4b4 地表/5b1 空氣與燃燒生鏽/5b3 動物/5b4 聲音/6a1 天氣/6a2 熱/6a3 大地/6a4 電磁鐵;含迷宮 18 組 variants)②新增 146 題純文字課堂題(不需新圖):水的移動 48、電磁鐵 37、空氣與燃燒/生鏽 39、地表 10、聲音 8、天氣 4 ⇒ 每單元 ≥50 題
 * ★ v1.10.0:題庫稽核修正 —— 6 題「字少版」題幹與選項不符(石板屋/八部合音/保溫瓶真空/礫岩顆粒/921 震度/紅耳龜)、鯊魚卵生題改鴕鳥、音樂小精靈停用 1 題生鏽題、浮石 4 題移除凝灰岩配圖(rock_r10)
 * ★ v1.9.8(老師:「排排站小達人題目和內容不符,標題說排順序、內容都在比大小」):排排站改為真正的「先後順序」題 ①停用 gen:'order'(數字/單位/時間比大小即時生成器,函式保留不呼叫)②原 10 組比大小手寫題以註解停用(動物體型/時間單位/重量單位/數字/分數/水溫/長度/海拔/錢幣/長度單位)③新增 64 組順序題:急救安全(滅火器拉瞄壓掃/燙傷沖脫泡蓋送/火場逃生/119 報案/救溺/流鼻血/擦傷/過馬路/走失/CPR)、生活技能(刷牙/洗衣/煮水餃/蛋炒飯/洗碗/三明治/公車/捷運/借書/寄信/投票/紙飛機/洗澡/睡前/購物/種豆)、自然(雞/蚊/蠶/蟬/人生階段/消化/呼吸/稻米/食物鏈/沉積岩/春秋節氣/影子/外行星/傳粉結果/颱風警報)、歷史(台灣史六事件/交通工具/台灣交通建設/錢的演變/通訊/照明/朝代/文字載體/世界大事)、節日(農曆/國定假日/西洋節日/過年/學期)、地理路線(縱貫線/高鐵北段南段/東部幹線/文湖線/阿里山鐵路/南→北城市/西→東地形)、語文體育(音階/注音/天干/生肖/英文字母/書信/故事/作文/科學方法/解題/賽跑/運動流程/跳遠/上台/學校一天);subject/goal 雙版文案改跨領域;pick 5→6
 * ★ v1.9.7(老師裁定丁):課堂複習題全面進小遊戲 ①混入選擇題:天氣 48/保溫 50/石頭 90(六上大地+四下地表)/特有種 27/動物二分法 73/聽音坊 45/回收 8/秤重 2 ②新分類題組(每題 bins 覆寫):保溫「導熱好/隔熱好」10、回收「磁鐵吸/不吸」10、天氣「助燃/不助燃」6、動物「卵生胎生/恆溫變溫/變態」26 ③迷宮 6 關各 +2 組(共 12);算數大進擊 how 文案更新
 * ★ v1.9.6:迷宮探險 6 關各 +4 組跨領域題組(共 24 組):光/顏料三原色、傳統節日、二十四節氣、哺乳/昆蟲/卵生/兩生類、根菜/開花植物/導電水溶液/固體、酸/鹼/中性水溶液/磁鐵、燃燒三要素/滅火/行星/原住民族、熱良導體/回收/台灣水果/夜市小吃;subject 改跨領域
 * ★ v1.9.5:版號同步(本檔內容未改)
 * ★ v1.9.4:版號同步(本檔內容未改)
 * ★ v1.9.3:俗諺翻牌 → 連連看(老師裁定):第 12 款名稱/圖示/story/goal/how/skills 雙版文案改寫、rounds 與 MG_GEN.match 的回合標題「翻牌配對」→「連連看」;pairs 資料與引擎鍵 match 不動
 * ★ v1.9.2:版號同步(本檔內容未改;缺圖名單誤記根治在 index.html)
 * ★ v1.9.1:秤重 8 張題圖(webp)掛接:12 舊題副檔名改 .webp、24 題依題型補 pic、MG_GEN.scale 八題型各配固定圖(SCP);俗諺 8 張題圖(pv04/05/06/07/09/13 + 新編 pv37 少年袂曉想 / pv38 三分天註定)+ 翻牌卡背 proverb_mc_back.webp;pv01 食果子拜樹頭;天氣關 v1.7.0 分類題 11 題掛 weather_w13~w18/w20~w24.webp(w19 未生);排排站 teaorder_t01~t13(製茶 6 步/太陽 5 位/河流上游 2 站)改 .webp;聽音坊 8 張 music_mu_*(speaker/up/down/same/high/low 由 index.html MG_PIC_MAP/播放鈕引用;penta 掛五聲音階題、count 掛生成數音題)
 * ★ v1.9.0(老師裁定「丙」):每題可覆寫 engine:'quiz' ⇒ 石頭 +51 / 保溫 +50 / 天氣 +50 / 特有種 +51 / 回收 +50「科學小博士」選擇題混入分類關(題圖沿用既有 r/h/w/s/回收物 圖);寵物調色整款移除 → 新款「動物特徵二分法」(id animal,68 題,題圖沿用 12 張特有種圖 + 26 隻真實動物寵物圖(★優化③:由寵物去背 png 縮成 420px WebP 放 minigame/img/animal_<slug>.webp,每張約 20KB;pic 自帶副檔名時 mgPicUrl 不補 .png))
 * ★ v1.9.0(老師裁定「甲・各關 +50」第 1 批):MG_GEN 即時生成器(秤重 40 題/局、聽音坊 36 題/局、翻牌 12 回合/局自 70 句俗諺池、排排站 20 組/局數字/單位/時間序列)
 * ★ v1.9.0 第 3 批:時光機 +51(hi01~12 依主題)/地圖 +54(18 縣市各 3)/俗諺解謎 +61(取自翻牌池)/排排站 +30 手寫序列/迷宮 6 關各 +5 組 variants(共 7 組)
 * ★ v1.7.0(老師:「不用新圖就能加題的關卡至少三倍題目、每局隨機分配;關卡名更活潑」):天氣36/石頭39/特有種36/保溫36/地圖38/時光機36/秤重36/俗諺36/回收30/排排站17/翻牌9,各設 pick;迷宮每關 +2 組 variants;15 款名稱雙版重取
 * ★ v1.6.1(老師:「有括弧會暗示正解的選項要修」):時光機 4 題、俗諺 12 題選項去括弧、四個選項長度拉平(正解不再是唯一最長/唯一有括弧)
 * ★ v1.6.0(老師):算數大進擊六回合改 ops 即時生成(加→加減→加減乘→加減乘除→+小數→+分數,無寫死題、取消雙倍);聽音坊 15→30 題並 pick:14 每局隨機抽
 * ★ v1.4.0(老師四點):第 9 款聽音坊新增 song/play/score/rhythm 四種題型(6 舊 + 9 新 = 15 題,seq 支援音名字串);
 *   第 13 款改名「算數大進擊」(id 不動)+ 六回合 54 對算式零重複 + good 條目 {t,hard:true} 高難度雙倍;題目 sec 可覆寫倒數。
 * ★ v1.3.1(老師:「俗諺題重複」「真空題答案不唯一」):第 8 款 f 改「台灣俗諺解謎」、第 12 款改「俗諺翻牌配對」+換縮圖+換掉 4 句重複俗諺;
 *   全表題目歧義／事實校正:heat h07(鍍銀→輻射)、rock r12(砂岩→石英岩)、recycle 鋁箔包(→紙類)、map 基隆(去掉「最北端」)、weather w05/w06 敘述補明確。
 * ★ v1.3.1 追加(老師):15 款縮圖全部不重複(weather→玉山頂／species→阿里山／recycle→力行操場);
 *   步道迷宮 3 關 5×5 → 6 關 6×6(每關 3 正解 3 陷阱、hint 雙版、time 150),圖由 mazegen2.py 驗證有解。
 * ★ v1.3.0(老師裁定 1甲):每款新增 bgm 欄位(對映 index.html 的 <audio id>);
 *   另新增 amb(橫幅環境 GIF)與題目層級的選用 img(作答後解說卡顯示的圖,目前 8 題有圖;沒有就不顯示)。
 * ★ v1.3.0 追加(老師:「圖片全部生成中,先預留圖片掛接」):
 *   新欄位 pic(⚠ 與 img 不同:img 是 repo 既有 jpg 照片的檔名;pic 是「素材需求清單」的檔名主體,
 *   對應 minigame/img/<pic>.png,老師生成好上傳即自動顯示,缺檔時 onerror 隱藏、版面退回純文字)。
 *   掛接點:bins[].pic(籃子/桶子)、items[].pic(拖曳物/分類題卡)、questions[].pic(題卡插圖)、
 *   tasks[].pic(地圖答對地標)、rounds[].pic[](排序卡逐張)。迷宮標記/翻牌卡背/知識幣/童謠選項/吉祥物
 *   由 index.html 依文字對照表自動掛(見 MG_PIC_MAP),不必在此逐筆填。
 *   背景圖不另加欄位,直接由 thumb 同一張圖(jpg 瘦身版)當整頁背景,圖只下載一次。
 * ★ 本檔只有資料,沒有任何遊戲邏輯 —— 十個引擎全在 index.html。
 *   要加下一款,只要在 MG_GAMES 陣列尾端再 push 一筆資料即可。
 * ★ v1.1.0 新增六款(老師需求「太單調了,不要又是只有選擇題」):
 *     drag  木柵回收大隊   — 用手指把卡片拖進籃子
 *     order 貓空製茶工坊   — 排出正確的先後順序
 *     match 台灣俗諺配對   — 記憶翻牌
 *     react 知識幣大暴走   — 答案從天上掉下來(老師指定 A)
 *     maze  指南宮步道迷宮 — 走過不能再走(老師指定 B)
 *     paint 英雄調色工坊   — 拖顏料上色(老師指定 C)
 *   另外 15 款全部補上 diff(難度星)/skills(核心能力)/thumb(代表縮圖)/story(關卡主題)。
 * ⚠ 改迷宮地圖後,務必重跑可解性驗證 —— 手寫地圖很容易做出無解關卡,
 *   而且畫面上完全看不出來,學生只會一直重走(本輪初稿前兩關就是無解)。
 * ★ 鐵律 1.232:每一段解說文字都同時具備 s(簡單風·低年級) 與 f(精緻風·完整) 兩版,
 *   玩家可在右上角「字」鈕即時切換,兩版在建立時就一起寫好,不是事後補。
 * ★ 全 ES5 寫法(var / function / 字串相加),舊 iPad Safari 直接跑,無 ?. 無樣板字串。
 * ★ 主題:全部圍繞木柵(文山區)與台灣的人文與自然。
 * ============================================================================ */
(function(){
'use strict';

/* ── 引擎說明 ───────────────────────────────────────────────
 * sort : 分類衝刺 —— 卡片一張張出現,拖不動就用點的,點進正確的籃子。
 * quiz : 情境選擇 —— 一題四選一,答完給解說。
 * map  : 地圖點位 —— 在台灣輪廓 SVG 上點出指定地點。
 * ear  : 聽音辨曲 —— Web Audio 即時合成五聲音階,不需要任何音檔。
 * ────────────────────────────────────────────────────────── */

/* ══════════════════════════════════════════════════════════════════════════
 * ★ v1.9.0 即時題目生成器 window.MG_GEN(老師裁定「甲」:各關 +50 題、減少重複感)
 *   秤重/聽音坊改「固定題庫 + 每局即時生成」:startGame 時 poolOf() 會把 MG_GEN[x.gen]() 回傳的
 *   題目與資料表原題合併後再打亂抽 pick 題 ⇒ 同一款每局題目幾乎不重複。
 *   ⚠ 純 ES5(舊 iPad);所有玩家可見文字皆 s/f 雙版(鐵律 1.232);生成題永遠只有一個正解。
 * ══════════════════════════════════════════════════════════════════════════ */
window.MG_GEN = {};
(function(){
  function ri(a, b){ return a + Math.floor(Math.random() * (b - a + 1)); }
  function pk(arr){ return arr[Math.floor(Math.random() * arr.length)]; }
  function shuf(a){ var i, j, t; for(i = a.length - 1; i > 0; i--){ j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fmt(n){ return (Math.round(n * 100) / 100) + ''; }
  /* 四個選項:正解 + 三個不重複的干擾值(同單位),回傳 {o, a} */
  function opts(ans, cands, unit){
    var pool = [], i, seen = {}, o = [];
    seen[fmt(ans)] = true;
    for(i = 0; i < cands.length; i++){
      var v = cands[i];
      if(v > 0 && !seen[fmt(v)]){ seen[fmt(v)] = true; pool.push(v); }
    }
    shuf(pool);
    o = [ans].concat(pool.slice(0, 3));
    while(o.length < 4){ var extra = ans + o.length * (ans > 100 ? 50 : 1); if(!seen[fmt(extra)]){ seen[fmt(extra)] = true; o.push(extra); } else { extra += 1; } }
    shuf(o);
    var out = [], a = 0;
    for(i = 0; i < o.length; i++){ if(o[i] === ans) a = i; out.push(fmt(o[i]) + ' ' + unit); }
    return { o: out, a: a };
  }
  var TEAS = ['鐵觀音', '包種茶', '高山茶', '東方美人', '紅茶', '烏龍茶'];
  var WHO  = ['客人', '阿嬤', '隔壁的叔叔', '林老師', '觀光客', '媽媽'];
  /* ── 秤重小老闆(台斤 / 兩 / 公克 / 價錢) ── */
  window.MG_GEN.scale = function(){
    var qs = [], i, t, w, n, g, p, x, r;
    /* ★ v1.9.1 八種題型各配固定題圖(webp) */
    var SCP = ['scale_sc_scale.webp', 'scale_sc_weight_1jin.webp', 'scale_sc_tea_can.webp', 'scale_sc_digital.webp', 'scale_sc_bill.webp', 'scale_sc_tea_pack.webp', 'scale_sc_coin.webp', 'scale_sc_shop.webp'];
    for(i = 0; i < 40; i++){
      t = pk(TEAS); w = pk(WHO);
      switch(i % 8){
        case 0:   /* 台斤 → 公克 */
          n = pk([1, 2, 3, 4, 5, 1.5, 2.5]); g = n * 600; r = opts(g, [g + 100, g - 100, n * 500, n * 1000, g + 300, g - 300], '公克');
          qs.push({ pic: SCP[i % 8], q: { s: n + ' 台斤的' + t + '是幾公克?', f: w + '買 ' + n + ' 台斤' + t + ',請問是多少公克?' }, o: r.o, a: r.a,
            why: { s: '1 台斤 600,' + n + ' 台斤就是 ' + g + '。', f: '600 × ' + n + ' = ' + g + ' 公克。記得台斤不是公斤,1 台斤只有 600 公克。' } });
          break;
        case 1:   /* 兩 → 公克(偶數兩,結果整數) */
          n = pk([2, 4, 6, 8, 10, 12, 16]); g = n * 37.5; r = opts(g, [n * 40, n * 35, g + 50, g - 50, n * 50, n * 30], '公克');
          qs.push({ pic: SCP[i % 8], q: { s: n + ' 兩是幾公克?', f: '茶行秤出 ' + n + ' 兩' + t + ',等於多少公克?' }, o: r.o, a: r.a,
            why: { s: '1 兩是 37.5 公克,' + n + ' 兩就是 ' + g + '。', f: '37.5 × ' + n + ' = ' + g + ' 公克;也可以想成 ' + n + ' 兩 = ' + n + '/16 台斤 = 600 × ' + n + ' ÷ 16。' } });
          break;
        case 2:   /* 公克 → 台斤 */
          n = pk([1, 2, 3, 0.5, 1.5, 2.5, 4]); g = n * 600; r = opts(n, [n + 0.5, n - 0.5, n + 1, n * 2, g / 1000, n - 1], '台斤');
          qs.push({ pic: SCP[i % 8], q: { s: g + ' 公克是幾台斤?', f: g + ' 公克的' + t + '等於多少台斤?' }, o: r.o, a: r.a,
            why: { s: g + ' 除以 600 就是 ' + n + '。', f: g + ' ÷ 600 = ' + n + ' 台斤。' } });
          break;
        case 3:   /* 公克 → 兩 */
          n = pk([2, 4, 6, 8, 10, 12]); g = n * 37.5; r = opts(n, [n + 2, n - 2, n + 4, n * 2, n / 2, n + 1], '兩');
          qs.push({ pic: SCP[i % 8], q: { s: g + ' 公克是幾兩?', f: '秤上顯示 ' + g + ' 公克,換算成台制是幾兩?' }, o: r.o, a: r.a,
            why: { s: g + ' 除以 37.5 等於 ' + n + '。', f: g + ' ÷ 37.5 = ' + n + ' 兩;也可以先看 ' + g + ' 是 600 的幾分之幾,再乘以 16。' } });
          break;
        case 4:   /* 總價:每台斤 P 元 × n 台斤 */
          p = pk([300, 400, 500, 600, 800, 1000, 1200, 1500]); n = pk([2, 3, 4, 5]); g = p * n; r = opts(g, [g + p, g - p, p * (n + 1), p * (n - 1) , g + 100, g - 100], '元');
          qs.push({ pic: SCP[i % 8], q: { s: t + ' 1 台斤 ' + p + ' 元,買 ' + n + ' 台斤要多少錢?', f: t + '每台斤 ' + p + ' 元,' + w + '購買 ' + n + ' 台斤應付多少錢?' }, o: r.o, a: r.a,
            why: { s: p + ' 乘 ' + n + ' 等於 ' + g + '。', f: '單價 × 數量:' + p + ' × ' + n + ' = ' + g + ' 元。' } });
          break;
        case 5:   /* 半斤 / 4 兩 / 12 兩 的價錢(每台斤 P 元) */
          p = pk([400, 800, 1200, 1600, 2000, 2400]); x = pk([[8, '8 兩', 2], [4, '4 兩', 4], [12, '12 兩', 4 / 3]]);
          g = Math.round(p * x[0] / 16); r = opts(g, [p / 2, p / 4, p, g + 100, g - 100, p * 3 / 4], '元');
          qs.push({ pic: SCP[i % 8], q: { s: t + ' 1 台斤 ' + p + ' 元,買 ' + x[1] + '要多少錢?', f: t + '每台斤 ' + p + ' 元,購買 ' + x[1] + '應付多少錢?' }, o: r.o, a: r.a,
            why: { s: x[1] + '是 16 兩的 ' + x[0] + '/16,所以是 ' + g + ' 元。', f: p + ' × ' + x[0] + ' ÷ 16 = ' + g + ' 元(' + x[1] + ' = ' + x[0] + '/16 台斤)。' } });
          break;
        case 6:   /* 找零 */
          g = pk([350, 480, 620, 750, 830, 960, 1150, 1380]); p = (g > 1000) ? 2000 : 1000; n = p - g; r = opts(n, [n + 100, n - 100, n + 50, n - 50, p - g + 200, g - (p - g)], '元');
          qs.push({ pic: SCP[i % 8], q: { s: '買茶花了 ' + g + ' 元,付 ' + p + ' 元要找多少?', f: w + '買' + t + '共 ' + g + ' 元,付了 ' + p + ' 元,老闆應找回多少錢?' }, o: r.o, a: r.a,
            why: { s: p + ' 減 ' + g + ' 等於 ' + n + '。', f: '找零 = 付的錢 − 售價 = ' + p + ' − ' + g + ' = ' + n + ' 元。' } });
          break;
        default:  /* 秤到 g 公克,要湊到 1 台斤還差幾公克 */
          g = pk([150, 200, 250, 350, 400, 450, 500, 550]); n = 600 - g; r = opts(n, [1000 - g, n + 100, n - 100, g, n + 50, n - 50], '公克');
          qs.push({ pic: SCP[i % 8], q: { s: '秤上是 ' + g + ' 公克,要湊到 1 台斤還差幾公克?', f: '秤上顯示 ' + g + ' 公克,' + w + '要買 1 台斤,還要再加多少公克?' }, o: r.o, a: r.a,
            why: { s: '600 減 ' + g + ' 等於 ' + n + '。', f: '1 台斤 = 600 公克,600 − ' + g + ' = ' + n + ' 公克。' } });
      }
    }
    return qs;
  };
  /* ── 童謠聽音小精靈(高低 / 走向 / 同音 / 數音 / 彈回來 / 拍子) ── */
  var NOTES = [['do', 'Do', 262], ['re', 'Re', 294], ['mi', 'Mi', 330], ['fa', 'Fa', 349], ['sol', 'Sol', 392], ['la', 'La', 440], ['si', 'Si', 494], ['do2', '高音Do', 523]];
  function nm(i){ return NOTES[i][1]; }
  function names(idx){ var s = [], i; for(i = 0; i < idx.length; i++) s.push(nm(idx[i])); return s.join('–'); }
  function keys(idx){ var s = [], i; for(i = 0; i < idx.length; i++) s.push(NOTES[idx[i]][0]); return s; }
  window.MG_GEN.music = function(){
    var qs = [], i, a, b, c, d, seq, k, dir, up;
    for(i = 0; i < 36; i++){
      switch(i % 6){
        case 0:   /* 高低 */
          a = ri(0, 7); do{ b = ri(0, 7); }while(Math.abs(b - a) < 2); up = b > a;
          qs.push({ type: 'hilo', q: { s: '第二個音比第一個音高還是低?', f: '請聆聽兩個音,判斷第二個音相對於第一個音是高還是低。' }, seq: [NOTES[a][2], NOTES[b][2]], o: ['比較高', '比較低'], a: up ? 0 : 1,
            why: { s: '第二個音比較' + (up ? '高' : '低') + '。', f: '從 ' + nm(a) + '(' + NOTES[a][2] + 'Hz)到 ' + nm(b) + '(' + NOTES[b][2] + 'Hz),頻率變' + (up ? '大 ⇒ 音變高' : '小 ⇒ 音變低') + '。' } });
          break;
        case 1:   /* 走向:上/下/一樣 */
          dir = ri(0, 2);
          if(dir === 2){ a = ri(0, 7); seq = [a, a, a]; }
          else{ a = dir === 0 ? ri(0, 4) : ri(3, 7); d = pk([1, 1, 2]); seq = dir === 0 ? [a, a + d, a + d + d] : [a, a - d, a - d - d]; if(seq[2] < 0 || seq[2] > 7){ d = 1; seq = dir === 0 ? [a, a + 1, a + 2] : [a, a - 1, a - 2]; } }
          qs.push({ type: 'dir', q: { s: '這三個音是往上還是往下?', f: '這段旋律的走向是上行、下行,還是同音重複?' }, seq: [NOTES[seq[0]][2], NOTES[seq[1]][2], NOTES[seq[2]][2]], o: ['往上爬', '往下走', '一直一樣'], a: dir,
            why: { s: dir === 2 ? '三個音都一樣高。' : (dir === 0 ? '一個比一個高,往上爬。' : '一個比一個低,往下走。'), f: names(seq) + (dir === 2 ? ' 同一個音重複三次,沒有高低變化。' : (dir === 0 ? ' 逐步上行,每一步都比前一個高。' : ' 逐步下行,每一步都比前一個低。')) } });
          break;
        case 2:   /* 同音? */
          a = ri(0, 7); k = ri(0, 1);
          if(k === 0) b = a; else{ b = a + pk([1, -1, 2, -2]); if(b < 0 || b > 7) b = a + (b < 0 ? 1 : -1); }
          qs.push({ type: 'same', q: { s: '這兩個音一樣嗎?', f: '請判斷兩音是否同高。' }, seq: [NOTES[a][2], NOTES[b][2]], o: ['完全一樣', '不一樣'], a: (a === b) ? 0 : 1,
            why: { s: (a === b) ? '兩個音一模一樣。' : (Math.abs(a - b) === 1 ? '差一點點,不一樣。' : '不一樣,聽得出高低差。'), f: (a === b) ? nm(a) + ' 重複兩次,頻率相同 ⇒ 同音。' : nm(a) + '(' + NOTES[a][2] + 'Hz)與 ' + nm(b) + '(' + NOTES[b][2] + 'Hz)' + (Math.abs(a - b) === 1 ? '是相鄰音,最難分辨;多聽幾次就抓得到。' : '相差兩個音,仔細聽高低就分得出來。') } });
          break;
        case 3:   /* 數音 2~5 */
          c = ri(2, 5); seq = []; for(k = 0; k < c; k++) seq.push(ri(0, 7));
          qs.push({ type: 'count', pic: 'music_mu_count.webp', q: { s: '你聽到幾個音?', f: '請數一數這段旋律共有幾個音。' }, seq: (function(){ var s = [], j; for(j = 0; j < seq.length; j++) s.push(NOTES[seq[j]][2]); return s; })(), o: ['2 個', '3 個', '4 個', '5 個'], a: c - 2,
            why: { s: c + ' 個音。', f: names(seq) + ' 共 ' + c + ' 個音;同一個音重複出現也要算。' } });
          break;
        case 4:   /* 彈回來 3~4 音 */
          c = ri(3, 4); seq = []; for(k = 0; k < c; k++) seq.push(ri(0, 7));
          qs.push({ type: 'play', sec: 40 + c * 5, q: { s: '聽完,用小動物琴鍵彈回來!(' + c + ' 個音)', f: '聆聽 ' + c + ' 個音,再用琴鍵依同樣順序彈出來。' }, notes: keys(seq), gap: 0.62,
            why: { s: names(seq) + ',你記住了嗎?', f: '正確順序是 ' + names(seq) + ';先聽出「往上或往下」,再記住每一步跳多遠,就不會彈錯。' } });
          break;
        default:  /* 拍子 4~6 下 */
          var pat = [], j, tot = 0, sym = '';
          c = ri(4, 6);
          for(j = 0; j < c; j++){ var v = (j > 0 && pat[j - 1] === 0.5 && (j % 2 === 1)) ? 0.5 : pk([1, 1, 0.5, 2]); if(v === 0.5 && j === c - 1) v = 1; pat.push(v); }
          for(j = 0; j < pat.length; j++){ sym += (pat[j] === 2 ? '𝅗𝅥' : (pat[j] === 1 ? '♩' : '♪')) + ' '; tot += pat[j]; }
          qs.push({ type: 'rhythm', sec: 45, q: { s: '聽鼓聲,敲出一樣的拍子!(' + c + ' 下)', f: '聆聽鼓聲節奏(' + c + ' 下),用同樣的拍子敲鼓:' + sym.replace(/ $/, '') + '。' }, pattern: pat, bpm: pk([88, 92, 100]),
            why: { s: '♩ 一拍、♪ 半拍、𝅗𝅥 兩拍,聽長短!', f: '這組節奏 ' + sym.replace(/ $/, '') + ' 共 ' + fmt(tot) + ' 拍;訣竅是先在心裡數拍,再把半拍塞進去。' } });
      }
    }
    return qs;
  };
  /* ── 俗諺翻牌翻翻樂:從俗諺池隨機組回合 ── */
  window.MG_GEN.match = function(x){
    var all = [], i, j, out = [];
    for(i = 0; i < (x.pool || []).length; i++) all.push(x.pool[i]);   /* 只用有「意思」的池句;原 9 回合仍以原貌參與抽題 */
    if(all.length < 4) return out;
    var TITLES = [['把成對的俗諺連起來!', '連連看:把同一句俗諺的上半句和下半句連起來。'], ['再來一組,加油!', '再一組俗諺連連看,先點左邊再點右邊。'], ['最後一組,全部連對!', '最後一組俗諺連連看,一次都不錯就是滿分。']];   /* ★ v1.9.3 翻牌 → 連連看文案 */
    for(i = 0; i < 12; i++){
      var bag = shuf(all.slice()).slice(0, 4), pairs = [], fs = [], t = TITLES[i % 3];
      for(j = 0; j < bag.length; j++){ pairs.push([bag[j][0], bag[j][1]]); if(bag[j][2]) fs.push('「' + bag[j][0] + bag[j][1] + '」' + bag[j][2]); }
      out.push({ q: { s: t[0], f: t[1] }, pairs: pairs,
        why: { s: '這些都是阿公阿嬤常說的台灣話喔!', f: fs.length ? fs.join(';') + '。' : '把上下半句連起來唸一遍,記住它的意思。' } });
    }
    return out;
  };
  /* ── 貓空製茶排排站:每局即時生成數字/單位/時間排序 ──
     ★ v1.9.8 老師:「排排站是排先後順序,不是比大小」⇒ 第 11 款已取消 gen:'order',本函式保留但不再被呼叫(誤刪是大忌) */
  window.MG_GEN.order = function(){
    var out = [], i, k, arr, seen, v, kind;
    function uniq(n, lo, hi, step){ var a = [], u = {}, t, guard = 0; while(a.length < n && guard++ < 500){ t = lo + Math.floor(Math.random() * ((hi - lo) / step + 1)) * step; t = Math.round(t * 100) / 100; if(!u[t]){ u[t] = 1; a.push(t); } } return a; }
    function two(n){ return (n < 10 ? '0' : '') + n; }
    for(i = 0; i < 20; i++){
      kind = i % 8;
      if(kind === 0){ arr = uniq(5, 1, 99, 1).sort(function(a, b){ return a - b; });
        out.push({ q: { s: '數字從小排到大!', f: '把這五個數字由小到大排列。' }, seq: arr.map(String), why: { s: '從最小的 ' + arr[0] + ' 排到最大的 ' + arr[4] + '。', f: '由小到大:' + arr.join(' < ') + '。' } }); }
      else if(kind === 1){ arr = uniq(5, 100, 999, 1).sort(function(a, b){ return b - a; });
        out.push({ q: { s: '數字從大排到小!', f: '把這五個三位數由大到小排列。' }, seq: arr.map(String), why: { s: '從最大的 ' + arr[0] + ' 排到最小的 ' + arr[4] + '。', f: '三位數先比百位,再比十位、個位:' + arr.join(' > ') + '。' } }); }
      else if(kind === 2){ arr = uniq(4, 0.1, 9.9, 0.1).sort(function(a, b){ return a - b; });
        out.push({ q: { s: '小數從小排到大!', f: '把這四個小數由小到大排列。' }, seq: arr.map(String), why: { s: '先看整數,再看小數點後面。', f: '由小到大:' + arr.join(' < ') + ';整數相同時比小數位。' } }); }
      else if(kind === 3){ var d = [5, 6, 8, 10][Math.floor(Math.random() * 4)];   /* 分母 ≥5 才湊得出 4 個不同分子 */ arr = uniq(4, 1, d - 1, 1).sort(function(a, b){ return a - b; });
        out.push({ q: { s: '分數從小排到大!', f: '把這四個分母相同的分數由小到大排列。' }, seq: arr.map(function(n){ return n + '/' + d; }), why: { s: '分母一樣,分子越小分數越小。', f: '分母都是 ' + d + ',直接比分子:' + arr.map(function(n){ return n + '/' + d; }).join(' < ') + '。' } }); }
      else if(kind === 4){ var cm = uniq(2, 5, 90, 5), m = uniq(2, 2, 9, 1); arr = [{ v: cm[0], t: cm[0] + ' 公分' }, { v: cm[1], t: cm[1] + ' 公分' }, { v: m[0] * 100, t: m[0] + ' 公尺' }, { v: m[1] * 100, t: m[1] + ' 公尺' }, { v: 100000, t: '1 公里' }].sort(function(a, b){ return a.v - b.v; });
        out.push({ q: { s: '長度從短排到長!', f: '把這些長度由短到長排列(注意單位不同)。' }, seq: arr.map(function(x){ return x.t; }), why: { s: '先換成一樣的單位再比。', f: '1 公尺 = 100 公分、1 公里 = 1000 公尺;換算後:' + arr.map(function(x){ return x.t; }).join(' < ') + '。' } }); }
      else if(kind === 5){ var g = uniq(2, 50, 550, 50); arr = [{ v: g[0], t: g[0] + ' 公克' }, { v: g[1], t: g[1] + ' 公克' }, { v: 600, t: '1 台斤' }, { v: 1000, t: '1 公斤' }, { v: 1200, t: '2 台斤' }].sort(function(a, b){ return a.v - b.v; });
        out.push({ q: { s: '重量從輕排到重!', f: '把這些重量由輕到重排列(1 台斤 = 600 公克)。' }, seq: arr.map(function(x){ return x.t; }), why: { s: '1 台斤 600 公克、1 公斤 1000 公克。', f: '換成公克比:' + arr.map(function(x){ return x.t + '(' + x.v + ' g)'; }).join(' < ') + '。' } }); }
      else if(kind === 6){ var hh = uniq(5, 6, 21, 1).sort(function(a, b){ return a - b; }), mm = [0, 15, 30, 45];
        arr = hh.map(function(h){ return two(h) + ':' + two(mm[Math.floor(Math.random() * 4)]); });
        out.push({ q: { s: '時間從早排到晚!', f: '把這五個時刻(24 小時制)由早到晚排列。' }, seq: arr, why: { s: '先比小時,再比分鐘。', f: '24 小時制由早到晚:' + arr.join(' → ') + '。' } }); }
      else { var mo = uniq(5, 1, 12, 1).sort(function(a, b){ return a - b; });
        out.push({ q: { s: '月份從早排到晚!', f: '把這五個月份由一年的早到晚排列。' }, seq: mo.map(function(n){ return n + ' 月'; }), why: { s: '一月最早,十二月最晚。', f: '一年從一月到十二月:' + mo.map(function(n){ return n + ' 月'; }).join(' → ') + '。' } }); }
    }
    return out;
  };
})();


/* ★ v1.9.7(老師裁定丁・二)分類題組共用籃子定義(每題以 bins 欄位覆寫關卡籃子;index.html mgBins) */
var _B_HEATCOND = [ { id: 'good', n: '導熱好', nen: 'Conducts heat', e: '🔥' }, { id: 'bad', n: '隔熱好', nen: 'Insulates', e: '🧊' } ];
var _B_MAGNET   = [ { id: 'yes', n: '磁鐵吸得住', nen: 'Magnet sticks', e: '🧲' }, { id: 'no', n: '吸不住', nen: 'Does not stick', e: '🚫' } ];
var _B_BURN     = [ { id: 'yes', n: '會助燃', nen: 'Helps burning', e: '🔥' }, { id: 'no', n: '不助燃', nen: 'Does not help burning', e: '💨' } ];
/* ★ v1.10.0(老師需求)— 課堂複習題「年級/科目/單元」對照表(題目帶 cr:'鍵' ⇒ 專注課堂複習模式優先出題 + 題卡角落小標籤)
   新增單元只要在這裡加一行,index.html 的勾選視窗會自動長出來;順序 = 勾選視窗顯示順序。 */
window.MG_CR_UNITS = {
  '4b3': { g: '四下', s: '自然', u: '水的移動(連通管/虹吸/毛細)', gEn: 'G4-2', sEn: 'Science', uEn: 'Water movement (siphon, capillary)' },
  '4b4': { g: '四下', s: '自然', u: '地表的變化', gEn: 'G4-2', sEn: 'Science', uEn: 'Changing land' },
  '5b1': { g: '五下', s: '自然', u: '空氣與燃燒(含生鏽)', gEn: 'G5-2', sEn: 'Science', uEn: 'Air and burning (rust)' },
  '5b3': { g: '五下', s: '自然', u: '動物世界', gEn: 'G5-2', sEn: 'Science', uEn: 'Animals' },
  '5b4': { g: '五下', s: '自然', u: '聲音', gEn: 'G5-2', sEn: 'Science', uEn: 'Sound' },
  '6a1': { g: '六上', s: '自然', u: '天氣的變化', gEn: 'G6-1', sEn: 'Science', uEn: 'Weather' },
  '6a2': { g: '六上', s: '自然', u: '熱', gEn: 'G6-1', sEn: 'Science', uEn: 'Heat' },
  '6a3': { g: '六上', s: '自然', u: '大地的變動', gEn: 'G6-1', sEn: 'Science', uEn: 'Moving earth' },
  '6a4': { g: '六上', s: '自然', u: '電磁鐵', gEn: 'G6-1', sEn: 'Science', uEn: 'Electromagnets' }
};

window.MG_GAMES = [

/* ══ 1 ══ 貓空天氣觀測站 ══════════════════════════ 自然·天氣 ══ */
{
  id: 'weather',
  tag: '自然科學', tagEn: 'Science',   /* ★ v1.10.4 老師:關卡卡片左上角科目小標籤 */
  icon: '🌦',
  color: '#4f9ed9',
  subject: '自然 · 天氣與氣候', subjectEn: 'Science · Weather',
  name: { s: '天氣小偵探', f: '貓空天氣大偵探', en: 'Weather Detective' },   /* ★ v1.7.0 老師:關卡名稱重新設計得更活潑(原 s「貓空天氣站」f「貓空天氣觀測站」) */
  diff: 2,
  skills: ['觀察', '閱讀理解'], skillsEn: ['Observe', 'Reading'],
  thumb: '玉山頂.png',   /* ★ v1.3.1 老師:「所有題目的縮圖不重複」—— 原與製茶工坊同圖,改主程式玉山關卡圖(玉山頂.jpg 已驗 200) */
  bgm: 'bgm-battle-01',   /* ★ v1.30.0 老師需求:15 款各換不同戰鬥曲,依文化適宜性挑選—貓空天氣小偵探(Taiwan科普)配 Q戰鬥音樂01(原 bgm-adv-scene 貓空冒險) */   /* ★ v1.3.0 遊戲中 BGM(index.html 的 <audio id>,沿用主程式既有曲) */
  amb: '茶葉飛舞.gif',   /* ★ v1.3.0 題卡橫幅上的環境動態 GIF(沿用主程式素材,已驗 200) */
  story: {
    s: '天氣觀測站的紀錄卡被風吹亂了,幫忙分類回去。',
    f: '貓空纜車站旁的小小氣象站,牆上釘著一疊觀測紀錄卡。看懂卡片描述的現象,判斷它屬於哪一種天氣系統。',
    en: 'The weather station cards got mixed up by the wind. Help sort them!'   /* ★ v1.11.0 英文版 */
  },
  goal: {
    s: '看天氣現象,猜出是哪一種天氣。',
    f: '認識台灣常見的天氣現象與成因,能由「看到的樣子」反推「背後的天氣系統」。',
    en: 'Look at the weather and guess which weather type it is.'   /* ★ v1.11.0 英文版 */
  },
  how: {
    s: '中間會出現一張天氣卡,點下面正確的籃子。',
    f: '畫面中央會出現一張天氣觀測卡,請在 12 秒內點選它所屬的天氣類型;答對加分並累積連擊,答錯會告訴你為什麼。',
    en: 'A weather card appears in the middle. Tap the correct basket below.'   /* ★ v1.11.0 英文版 */
  },
  engine: 'sort',
  pick: 15,   /* ★ v1.29.0 戰鬥模式:每局抽 15 題(KO=答對 10,留 5 題容錯)(原 pick:12) ｜ ★ v1.7.0 題庫擴充後每局隨機抽 12 題(每次玩到的不同) */
  time: 12,
  bins: [
    { id: 'fog',     n: '起霧', nen: 'Fog',     e: '🌫', pic: 'weather_bin_fog' },
    { id: 'typhoon', n: '颱風', nen: 'Typhoon',     e: '🌀', pic: 'weather_bin_typhoon' },
    { id: 'plum',    n: '梅雨', nen: 'Plum rain',     e: '🌧', pic: 'weather_bin_plum' },
    { id: 'ne',      n: '東北季風', nen: 'NE monsoon', e: '🍃', pic: 'weather_bin_ne' }
  ],
  items: [
    /* ★ v1.9.0 老師裁定「丙・各關 +50」第 2 批:以下 50 題為「科學小博士」選擇題(engine:'quiz' 每題覆寫引擎,與分類題同局交錯出現),題圖全部沿用本關既有 w01~w09 圖 */
    { engine: 'quiz', sec: 20, pic: 'weather_w01', q: { s: '霧是什麼做的?', f: '霧的組成是?' , en: 'What is fog made of?' }, o: ['懸浮在空中的小水滴', '灰塵', '水蒸氣本身', '煙'], oen: ['Tiny water droplets suspended in the air', 'Dust', 'Water vapour itself', 'Smoke'], a: 0,
      why: { s: '霧是很多小水珠飄在空中。', f: '空氣中的水蒸氣遇冷凝結成極小的水滴,懸浮在近地面就叫霧;水蒸氣本身是看不見的。', en: 'Water vapour in the air condenses into extremely tiny droplets when it meets cool air, and when this happens close to the ground, it\'s called fog — water vapour itself is invisible.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w01', q: { s: '霧通常什麼時候最多?', f: '貓空的霧最常出現在?' , en: 'When is fog usually thickest?' }, o: ['傍晚', '清晨', '中午', '下午'], oen: ['Evening', 'Early morning', 'Noon', 'Afternoon'], a: 1,
      why: { s: '清晨最涼,最容易起霧。', f: '夜間地面散熱降溫,清晨溫度最低,水氣最容易凝結成霧;太陽出來後氣溫上升霧就散了。', en: 'The ground radiates away heat overnight, so early morning is coolest and moisture condenses into fog most easily; once the sun comes out, the temperature rises and the fog clears.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w01', q: { s: '霧和雲有什麼不同?', f: '霧與雲的差別是?' , en: 'What\'s the difference between fog and clouds?' }, o: ['位置不同,成分一樣', '成分不同,位置一樣', '雲比較重,霧比較輕', '霧比較熱,雲比較冷'], oen: ['Same thing, different location', 'Different composition, same location', 'Clouds are heavier, fog is lighter', 'Fog is hotter, clouds are colder'], a: 0,
      why: { s: '一樣的東西,在地面叫霧、在天上叫雲。', f: '霧和雲都是懸浮的小水滴,貼近地面叫霧,在高空就叫雲。', en: 'Fog and clouds are the same thing — suspended water droplets — just called fog near the ground and clouds high in the sky.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w01', q: { s: '山路上突然看不清楚前面,開車的人應該?', f: '行車時能見度突然變差,正確做法是?' , en: 'You are driving and suddenly can\'t see far ahead. What should you do?' }, o: ['停在馬路中間等', '把車燈全部關掉', '打開車燈放慢速度', '按喇叭加速通過'], oen: ['Stop in the middle of the road', 'Turn all the lights off', 'Turn the lights on and slow down', 'Honk and speed up'], a: 2,
      why: { s: '開燈、放慢速度。', f: '起霧會降低能見度,要打開霧燈和頭燈、放慢速度、拉長車距,才有時間反應。', en: 'Turn on your lights and slow down. Fog makes it hard to see, so use fog lights, drive slowly and keep your distance.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w02', q: { s: '颱風的中心叫什麼?', f: '颱風中心風雨較弱的區域稱為?' , en: 'What is the centre of a typhoon called?' }, o: ['颱風眼', '颱風心', '颱風口', '颱風洞'], oen: ['The eye', 'The typhoon heart', 'The typhoon mouth', 'The typhoon hole'], a: 0,
      why: { s: '中間那個洞叫颱風眼。', f: '颱風眼直徑約數十公里,風雨微弱、甚至出太陽;眼牆則是風雨最強的地方。', en: 'The typhoon\'s eye is tens of kilometres across, with weak wind and rain — sometimes even sunshine; the eyewall around it has the strongest wind and rain.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w02', q: { s: '颱風在海上是怎麼長大的?', f: '颱風獲得能量的來源是?' , en: 'How does a typhoon grow bigger over the ocean?' }, o: ['陸地的熱', '火山', '月亮', '溫暖海水的水氣'], oen: ['Heat from land', 'Volcanoes', 'The moon', 'Moisture from warm seawater'], a: 3,
      why: { s: '溫暖的海水給颱風力量。', f: '海面溫度高於約 26°C 時,大量水氣蒸發上升凝結放熱,推動颱風增強;登陸後沒有海水補給就減弱。', en: 'When sea surface temperature exceeds about 26°C, huge amounts of moisture evaporate, rise, and condense, releasing heat that powers the typhoon — once it makes landfall and loses that supply, it weakens.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w02', q: { s: '台灣的颱風季主要在?', f: '台灣颱風最多的月份是?' , en: 'When is Taiwan\'s typhoon season mainly?' }, o: ['11~12 月', '7~9 月', '4~5 月', '1~3 月'], oen: ['November–December', 'July–September', 'April–May', 'January–March'], a: 1,
      why: { s: '夏天到初秋最多。', f: '夏末秋初海水最溫暖,颱風生成最多,7~9 月是台灣颱風季。', en: 'The most typhoons form when seawater is warmest, from late summer to early autumn — July to September is Taiwan\'s typhoon season.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w02', q: { s: '颱風的風是怎麼轉的?', f: '北半球颱風的旋轉方向是?' , en: 'Which way does a typhoon\'s wind spin?' }, o: ['逆時針', '順時針', '不轉', '隨便轉'], oen: ['Counterclockwise', 'Clockwise', 'It doesn\'t spin', 'Randomly'], a: 0,
      why: { s: '北半球颱風逆時針轉。', f: '受地球自轉影響,北半球低氣壓(颱風)以逆時針方向旋轉。', en: 'Due to Earth\'s rotation, low-pressure systems (typhoons) in the Northern Hemisphere spin counterclockwise.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w02', q: { s: '颱風來之前應該?', f: '颱風來臨前正確的防颱準備是?' , en: 'What should you do before a typhoon arrives?' }, o: ['去山上看風景', '去海邊看浪', '固定門窗、儲水儲糧', '打開窗戶通風'], oen: ['Go admire the scenery in the mountains', 'Go watch the waves at the beach', 'Secure doors and windows, and stock up on water and food', 'Open windows for ventilation'], a: 2,
      why: { s: '關好門窗、準備食物和水。', f: '防颱:關窗、收陽台盆栽、儲水、準備手電筒;颱風天絕對不能到海邊或山區。', en: 'Typhoon prep: close windows, bring in balcony plants, store water, and prepare a flashlight — never go to the beach or mountains during a typhoon.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w03', q: { s: '衣服曬不乾是因為?', f: '梅雨季衣服很難晾乾,是因為?' , en: 'Why won\'t clothes dry?' }, o: ['衣服太厚', '空氣濕度太高', '沒有風', '太陽太大'], oen: ['The clothes are too thick', 'The air humidity is too high', 'There\'s no wind', 'The sun is too strong'], a: 1,
      why: { s: '空氣裡水太多,衣服的水蒸發不掉。', f: '空氣濕度高時,水分不容易蒸發;要加快蒸發可以用電風扇吹、除濕機或烘衣機。', en: 'When there\'s too much moisture in the air, water can\'t evaporate easily from clothes; a fan, dehumidifier, or dryer can speed up evaporation.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w03', q: { s: '衣服變乾是水去哪了?', f: '溼衣服變乾,水?' , en: 'When clothes dry, where does the water go?' }, o: ['流到地上', '變成冰', '蒸發到空氣中', '被布吃掉'], oen: ['It runs onto the ground', 'It turns to ice', 'It evaporates into the air', 'The fabric absorbs it'], a: 2,
      why: { s: '水變成水蒸氣飛到空氣裡。', f: '水從液態變成氣態叫蒸發,不必燒開就會慢慢發生;溫度高、風大、濕度低都會加快。', en: 'Water turning from liquid to gas is called evaporation, which happens gradually without needing to boil — heat, wind, and low humidity all speed it up.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w03', q: { s: '梅雨季什麼時候?', f: '台灣的梅雨季大約在?' , en: 'When is plum rain season?' }, o: ['1~2 月', '8~9 月', '11~12 月', '5~6 月'], oen: ['January–February', 'August–September', 'November–December', 'May–June'], a: 3,
      why: { s: '五、六月。', f: '梅雨季約在 5 月中到 6 月中,冷暖空氣交會形成滯留鋒面,連日陰雨。', en: 'Plum rain season runs roughly mid-May to mid-June, when cold and warm air meet and form a stationary front, bringing days of grey, rainy weather.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w03', q: { s: '梅雨的雨是怎麼形成的?', f: '梅雨季連日下雨的原因是?' , en: 'How does plum rain form?' }, o: ['火山噴發的水氣落下來', '月亮引力把海水吸上去', '颱風連續來了好幾個', '冷暖空氣交會的鋒面停留'], oen: ['Moisture from a volcanic eruption falling', 'The moon\'s gravity pulling up seawater', 'Several typhoons arriving in a row', 'A stalled front where cold and warm air meet'], a: 3,
      why: { s: '冷空氣和暖空氣在台灣上空打架。', f: '來自北方的冷空氣和南方的暖濕空氣相遇形成鋒面,鋒面移動很慢,雨就下不停。', en: 'Cold air and warm air \'fight it out\' over Taiwan\'s skies. Cold air from the north meets warm, moist air from the south and forms a front — since the front moves very slowly, the rain doesn\'t stop.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w04', q: { s: '冬天的冷風從哪裡來?', f: '台灣冬季的東北季風來自?' , en: 'Where does winter\'s cold wind come from?' }, o: ['太平洋中央', '北方的大陸冷高壓', '赤道', '南極'], oen: ['The middle of the Pacific', 'A continental cold high to the north', 'The equator', 'Antarctica'], a: 1,
      why: { s: '從北邊很冷的大陸吹過來。', f: '冬天西伯利亞、蒙古一帶形成冷高壓,冷空氣向南吹到台灣,就是東北季風。', en: 'In winter, a cold high pressure system forms around Siberia and Mongolia, and cold air blows south to Taiwan — this is the northeast monsoon.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w04', q: { s: '冷天為什麼哈氣會看到白煙?', f: '冬天呼出的氣看得見,是因為?' , en: 'Why can you see white \'smoke\' when you breathe out in cold weather?' }, o: ['呼出的是霧', '口中的水氣遇冷凝結', '空氣變白', '嘴巴有煙'], oen: ['What you exhale is fog', 'Moisture in your breath condenses in the cold air', 'The air turns white', 'There\'s smoke in your mouth'], a: 1,
      why: { s: '嘴裡的水氣碰到冷空氣變小水珠。', f: '呼出的氣溫暖潮濕,遇到冷空氣立刻凝結成小水滴,和霧的原理一樣。', en: 'The moisture in your breath meets the cold air and instantly condenses into tiny droplets — the same principle as fog.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w04', q: { s: '穿羽絨外套保暖是因為?', f: '羽絨外套能保暖的原因是?' , en: 'Why does a down jacket keep you warm?' }, o: ['羽絨本身會一直發熱', '羽絨很重壓住身體', '羽絨是黑色會吸熱', '羽絨留住空氣不傳熱'], oen: ['The down constantly generates its own heat', 'The down is heavy and presses down on your body', 'The down is black and absorbs heat', 'The down traps air, which doesn\'t conduct heat'], a: 3,
      why: { s: '羽絨蓬蓬的裡面都是空氣。', f: '空氣是熱的不良導體,羽絨困住的靜止空氣把身體的熱留住。', en: 'Air is a poor conductor of heat, and the still air trapped by the down keeps your body heat from escaping.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w04', q: { s: '寒流是什麼?', f: '氣象上的「寒流」是指?' , en: 'What is a cold snap?' }, o: ['冬天來的小型颱風', '特別強的冷空氣南下', '從海裡來的冷的海流', '台灣冬天下的雪'], oen: ['A small typhoon that comes in winter', 'An especially strong mass of cold air moving south', 'A cold ocean current', 'Snow falling in Taiwan in winter'], a: 1,
      why: { s: '很強很強的冷空氣。', f: '寒流是東北季風季裡特別強的冷空氣,台北氣溫可降到 10°C 以下。', en: 'A cold snap is an unusually powerful surge of cold air during the northeast monsoon season, which can drop Taipei\'s temperature below 10°C.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w05', q: { s: '葉子上的露水是怎麼來的?', f: '清晨葉面上的露水是怎麼形成的?' , en: 'How does dew form on leaves?' }, o: ['植物半夜從葉子吐出水', '夜晚水氣遇冷凝結在葉上', '葉子晚上運動流的汗', '半夜偷偷下過一場小雨'], oen: ['Plants release water from their leaves at midnight', 'Moisture in the night air condenses on the leaves as it cools', 'Leaves \'sweat\' from moving at night', 'A light rain secretly fell overnight'], a: 1,
      why: { s: '晚上變冷,水氣變成水珠停在葉子上。', f: '夜間葉面散熱降溫,空氣中的水蒸氣遇冷凝結在葉面上成為露水。', en: 'It gets cold at night, and moisture turns into droplets that settle on the leaves. Leaves radiate heat and cool overnight, so water vapour in the air condenses onto the leaf surface as dew.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w05', q: { s: '露和霧哪裡不一樣?', f: '露水和霧的差別在?' , en: 'What\'s the difference between dew and fog?' }, o: ['霧是水,露是冰', '露是熱的', '凝結的位置不同', '成分不同'], oen: ['Fog is water, dew is ice', 'Dew is warm', 'They condense in different locations', 'They have different compositions'], a: 2,
      why: { s: '露停在東西上,霧飄在空中。', f: '兩者都是水氣遇冷凝結,附著在物體表面叫露,懸浮空中叫霧。', en: 'Both form when moisture condenses due to cooling; condensing on a surface is called dew, while condensing while suspended in the air is called fog.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w05', q: { s: '露水太陽出來就不見了,是因為?', f: '露水在日出後消失,是因為?' , en: 'Why does dew disappear once the sun comes out?' }, o: ['受熱蒸發了', '變成霜', '流到土裡', '被葉子喝掉'], oen: ['It evaporates from the heat', 'It turns into frost', 'It seeps into the soil', 'The leaves drink it'], a: 0,
      why: { s: '太陽把露水曬成水蒸氣。', f: '氣溫上升,液態的露水重新蒸發成看不見的水蒸氣。', en: 'As the temperature rises, the liquid dew evaporates back into invisible water vapour.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w05', q: { s: '水氣變成小水滴的過程叫?', f: '水蒸氣遇冷變成液態水的過程稱為?' , en: 'What is it called when water vapour turns into tiny droplets?' }, o: ['凝結', '沸騰', '蒸發', '融化'], oen: ['Condensation', 'Boiling', 'Evaporation', 'Melting'], a: 0,
      why: { s: '變回水叫凝結。', f: '凝結是氣態→液態;蒸發是液態→氣態;兩者是水循環中互相相反的過程。', en: 'Turning back into water is called condensation; evaporation is liquid turning into gas — they\'re opposite processes in the water cycle.' } },
    { engine: 'quiz', sec: 20, q: { s: '土石流最常在什麼時候發生?', f: '土石流最容易發生的時機是?' , en: 'When are mudslides most likely to happen?' }, o: ['颱風或豪雨後', '下雪', '晴天', '冬天乾季'], oen: ['After a typhoon or heavy rain', 'When it snows', 'On a sunny day', 'During winter\'s dry season'], a: 0,
      why: { s: '下大雨的時候。', f: '大量雨水滲入山坡土石,土石變重變滑,沿溪谷沖下來就是土石流。', en: 'When heavy rain occurs. Large amounts of rainwater seep into hillside soil and rock, making it heavier and slicker, and it rushes down the valley as a mudslide.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w06', q: { s: '山坡上種樹可以?', f: '山坡地種樹對防止土石流的幫助是?' , en: 'What can planting trees on a hillside do?' }, o: ['擋住風', '樹根抓住土壤', '讓山變重', '吸收雨水變成雲'], oen: ['Block the wind', 'Tree roots hold the soil in place', 'Make the mountain heavier', 'Absorb rainwater and turn it into clouds'], a: 1,
      why: { s: '樹根像手一樣抓住泥土。', f: '樹根固定土壤、樹葉減緩雨水衝擊,砍光森林的山坡最容易崩塌。', en: 'Tree roots hold soil in place like hands; leaves also soften the impact of rain — deforested hillsides are the most prone to collapse.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w06', q: { s: '看到土石流警告標誌要?', f: '遇到土石流警戒時的正確做法是?' , en: 'What should you do if you see a mudslide warning sign?' }, o: ['繼續在溪邊玩水就好', '趕快躲到橋下面等', '往高處遠離溪谷避難', '躲到溪邊的大石頭後'], oen: ['Just keep playing in the stream', 'Quickly hide under a bridge and wait', 'Head to high ground away from the valley', 'Hide behind a big rock by the stream'], a: 2,
      why: { s: '往高處跑,遠離溪谷。', f: '土石流沿溪谷往下衝,要往兩側高處避難,不能往下游跑。', en: 'Run to high ground, away from the valley. Mudslides rush down valleys, so you should escape to higher ground on the sides, never run downstream.' } },
    { engine: 'quiz', sec: 20, q: { s: '哪一種天氣最可能引發土石流?', f: '下列天氣中最可能造成土石流的是?' , en: 'Which weather is most likely to trigger a mudslide?' }, o: ['起霧', '晴天', '東北季風', '颱風'], oen: ['Fog', 'Sunny weather', 'Northeast monsoon', 'Typhoon'], a: 3,
      why: { s: '颱風雨最大。', f: '颱風短時間帶來超大雨量,是台灣土石流最主要的原因。', en: 'Typhoon rain is the heaviest. Typhoons bring extreme rainfall in a short time, the main cause of mudslides in Taiwan.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w07', q: { s: '雨是怎麼形成的?', f: '雨滴形成的過程是?' , en: 'How does rain form?' }, o: ['風把海面的水吹到天上', '雲裡的小水滴變大掉下來', '雲破了一個洞水漏下來', '海浪太大把水噴到空中'], oen: ['Wind blows seawater up into the sky', 'Tiny droplets in a cloud grow bigger and fall', 'A hole breaks open in a cloud and water leaks out', 'Huge waves spray water into the air'], a: 1,
      why: { s: '雲裡的小水珠越來越大就掉下來。', f: '雲中小水滴互相碰撞合併,重到空氣托不住就落下成雨。', en: 'Tiny droplets in a cloud collide and merge, getting bigger and bigger until they\'re too heavy for the air to hold up, and fall as rain.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w07', q: { s: '雨水最後會到哪裡?', f: '落到地面的雨水最後大多流向?' , en: 'Where does rainwater eventually end up?' }, o: ['火山', '月亮', '消失', '河川和海洋'], oen: ['A volcano', 'The moon', 'It disappears', 'Rivers and the ocean'], a: 3,
      why: { s: '流進河裡再到大海。', f: '雨水匯集成溪流、河川,流入海洋,再蒸發回到天空,這就是水循環。', en: 'It flows into rivers, then to the sea. Rainwater gathers into streams and rivers, flows to the ocean, then evaporates back into the sky — this is the water cycle.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w07', q: { s: '雨天出門帶傘,傘上的水回家後?', f: '濕雨傘放在家裡一段時間會變乾,是因為?' , en: 'You bring an umbrella out on a rainy day — what happens to the water on it once you\'re home?' }, o: ['水蒸發了', '水結冰', '水被傘吸收', '水流到地板'], oen: ['The water evaporates', 'The water freezes', 'The umbrella absorbs the water', 'The water drips onto the floor'], a: 0,
      why: { s: '水慢慢蒸發到空氣裡。', f: '雨傘上的水在室溫下慢慢蒸發成水蒸氣,所以傘會乾。', en: 'The water on the umbrella slowly evaporates at room temperature into water vapour, which is why the umbrella dries out.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w07', q: { s: '水循環的動力來自?', f: '讓水不斷循環的能量主要來自?' , en: 'Where does the energy for the water cycle come from?' }, o: ['風', '地震', '太陽', '月亮'], oen: ['Wind', 'Earthquakes', 'The sun', 'The moon'], a: 2,
      why: { s: '太陽把水曬成水蒸氣。', f: '太陽的熱讓海水、河水蒸發上升,凝結成雲再降雨,循環不停。', en: 'The sun\'s heat evaporates water from the sea and rivers, which rises, condenses into clouds, and falls as rain — cycling endlessly.' } },
    { engine: 'quiz', sec: 20, q: { s: '溫度計顯示 13°C,出門怎麼穿最剛好?', f: '氣溫 13°C 時,最合適的穿著是?' , en: 'The thermometer reads 13°C. What should you wear to go out?' }, o: ['背心和短褲', '短袖和涼鞋', '長袖加外套', '泳衣和泳帽'], oen: ['A vest and shorts', 'A T-shirt and sandals', 'Long sleeves and a jacket', 'A swimsuit and swim cap'], a: 2,
      why: { s: '13 度,要穿外套。', f: '°C 是攝氏溫度單位;水結冰 0°C、水沸騰 100°C、人體約 37°C,13°C 算涼冷。', en: '°C is the Celsius temperature unit; water freezes at 0°C, boils at 100°C, and the human body is about 37°C — 13°C counts as cool to cold.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w08', q: { s: '溫度計裡的液體為什麼會升降?', f: '溫度計靠什麼原理量溫度?' , en: 'Why does the liquid in a thermometer rise and fall?' }, o: ['液體變重', '液體熱脹冷縮', '液體會爬', '磁力'], oen: ['The liquid gets heavier', 'The liquid expands with heat and contracts with cold', 'The liquid can climb', 'Magnetism'], a: 1,
      why: { s: '熱了膨脹往上,冷了收縮往下。', f: '溫度計裡的液體受熱體積變大沿細管上升,遇冷收縮下降。', en: 'The liquid in a thermometer expands and rises up the narrow tube when heated, and contracts and falls when cooled.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w08', q: { s: '水在幾度會結冰?', f: '水結冰的溫度是?' , en: 'At what temperature does water freeze?' }, o: ['10 度', '100 度', '37 度', '0 度'], oen: ['10 degrees', '100 degrees', '37 degrees', '0 degrees'], a: 3,
      why: { s: '0 度結冰。', f: '純水在 0°C 結冰(凝固),100°C 沸騰。', en: 'Pure water freezes (solidifies) at 0°C and boils at 100°C.' } },
    { engine: 'quiz', sec: 20, q: { s: '氣溫都是 13 度,哪一種地方讓人覺得最冷?', f: '同樣 13°C,人在哪一種環境中感覺最冷?' , en: 'It is 13°C everywhere. Where do you feel the coldest?' }, o: ['空氣乾燥的地方', '每個地方都一樣', '空氣潮濕的地方', '有太陽的地方'], oen: ['Where the air is dry', 'It feels the same everywhere', 'Where the air is damp', 'Where the sun shines'], a: 2,
      why: { s: '濕濕的更冷。', f: '水傳熱比空氣快,潮濕空氣更快帶走身體的熱,所以北部冬天的濕冷特別難受。', en: 'Water conducts heat faster than air, so humid air carries body heat away faster — that\'s why northern Taiwan\'s wet winter cold feels especially harsh.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w09', q: { s: '雲是什麼做的?', f: '雲的組成是?' , en: 'What are clouds made of?' }, o: ['小水滴或小冰晶', '水蒸氣本身', '煙', '棉花'], oen: ['Tiny water droplets or ice crystals', 'Water vapour itself', 'Smoke', 'Cotton'], a: 0,
      why: { s: '雲是很多小水珠聚在一起。', f: '水蒸氣上升遇冷凝結成小水滴或冰晶,聚在一起就是雲。', en: 'Water vapour rises, cools, and condenses into tiny droplets or ice crystals, which gather together to form clouds.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w09', q: { s: '雲為什麼會飄在天上不掉下來?', f: '雲能浮在空中,是因為?' , en: 'Why do clouds float in the sky instead of falling?' }, o: ['雲本身是氣體沒有重量', '雲有看不見的小翅膀', '水滴非常小,空氣托得住', '雲很輕比空氣還要輕'], oen: ['Clouds are gas with no weight', 'Clouds have invisible little wings', 'The droplets are so tiny that air can hold them up', 'Clouds are lighter than air'], a: 2,
      why: { s: '水珠小到空氣可以托住。', f: '雲的水滴非常微小,下落速度極慢,上升氣流就能托住;水滴變大變重才會掉下來成雨。', en: 'Cloud droplets are extremely tiny, falling very slowly, so rising air currents can hold them up — only once droplets grow bigger and heavier do they fall as rain.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w09', q: { s: '山上為什麼比較容易碰到雲?', f: '高山上常常「走進雲裡」,是因為?' , en: 'Why do mountains encounter clouds more easily?' }, o: ['雲怕平地', '山比較冷雲喜歡', '山會製造雲', '山高,雲的高度就在附近'], oen: ['Clouds are afraid of flat land', 'Mountains are colder, so clouds like it there', 'Mountains create clouds', 'Mountains are tall enough to be at cloud height'], a: 3,
      why: { s: '山夠高就碰到雲了。', f: '雲在一定高度形成,山夠高就直接進入雲層,這時對山上的人來說就是霧。', en: 'Clouds form at a certain altitude, and a tall enough mountain reaches right into the cloud layer — which, for people on the mountain, feels like fog.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w09', q: { s: '空氣上升會?', f: '空氣上升到高空溫度會?' , en: 'What happens when air rises?' }, o: ['不變', '變熱', '變冷', '變成水'], oen: ['No change', 'It heats up', 'It cools down', 'It turns into water'], a: 2,
      why: { s: '越高越冷。', f: '高度越高氣壓越低,空氣膨脹降溫,水氣就容易凝結成雲。', en: 'The higher up, the colder. Higher altitude means lower air pressure, so the air expands and cools, making moisture condense into clouds more easily.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w01', q: { s: '地面附近的空氣為什麼晚上會變冷?', f: '夜晚地面降溫是因為?' , en: 'Why does the air near the ground cool down at night?' }, o: ['地面吸熱', '風把熱吹走', '月亮很冷', '地面把熱輻射到天空'], oen: ['The ground absorbs heat', 'Wind blows the heat away', 'The moon is cold', 'The ground radiates heat out into the sky'], a: 3,
      why: { s: '地面把白天的熱放掉了。', f: '沒有太陽的夜晚,地面持續向外輻射熱量,溫度下降,這叫輻射冷卻,是清晨起霧的原因。', en: 'The ground releases the day\'s heat. Without sunlight at night, the ground continuously radiates heat outward and cools — called radiative cooling, and the cause of morning fog.' } },
    { engine: 'quiz', sec: 20, q: { s: '想知道教室裡的水氣多不多,要看哪一種儀器?', f: '想知道空氣中水氣的多寡,要使用哪一種儀器?' , en: 'You want to know how much moisture is in the classroom air. Which instrument do you check?' }, o: ['風向計', '雨量計', '溫度計', '濕度計'], oen: ['A wind vane', 'A rain gauge', 'A thermometer', 'A hygrometer'], a: 3,
      why: { s: '濕度計。', f: '濕度計量空氣中水氣多寡;溫度計量溫度、雨量計量雨量、風向計量風向。', en: 'A hygrometer measures how much moisture is in the air; a thermometer measures temperature, a rain gauge measures rainfall, and a wind vane measures wind direction.' } },
    { engine: 'quiz', sec: 20, q: { s: '想知道昨天天上落下多少毫米的水,要看哪一種儀器?', f: '刻度單位是「毫米」、放在空曠處收集天上落水的儀器是?' , en: 'You want to know how many millimetres of water fell from the sky yesterday. Which instrument do you check?' }, o: ['濕度計', '雨量計', '氣壓計', '溫度計'], oen: ['A hygrometer', 'A rain gauge', 'A barometer', 'A thermometer'], a: 1,
      why: { s: '雨量計。', f: '雨量計收集雨水量深度,單位毫米;一天超過 200 毫米就是豪雨。', en: 'A rain gauge collects the depth of rainfall, measured in millimetres; over 200mm in a day counts as heavy rain.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w04', q: { s: '風是怎麼形成的?', f: '風的形成原因是?' , en: 'How does wind form?' }, o: ['空氣從高氣壓流向低氣壓', '地球轉動把空氣甩出去', '雲在天上飄推動了空氣', '樹木一直搖動推動空氣'], oen: ['Air flows from high pressure to low pressure', 'Earth\'s rotation flings air outward', 'Clouds drifting in the sky push the air', 'Trees swaying constantly push the air'], a: 0,
      why: { s: '空氣從壓力大的地方流到壓力小的地方。', f: '氣壓差讓空氣流動就是風;差越大風越強。', en: 'Air flows from areas of higher pressure to lower pressure — that\'s wind; the bigger the pressure difference, the stronger the wind.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w04', q: { s: '冬天北部下雨、南部晴天的原因?', f: '東北季風時北部濕冷、中南部乾晴,是因為?' , en: 'Why does it rain in the north but stay sunny in the south during winter?' }, o: ['中央山脈擋住水氣', '南部比較熱', '北部靠海', '南部沒有雲'], oen: ['The Central Mountain Range blocks the moisture', 'The south is hotter', 'The north is near the sea', 'The south has no clouds'], a: 0,
      why: { s: '山把水氣擋在北邊。', f: '東北季風帶來的水氣在迎風面(北部、東北部)被山脈抬升成雨,翻過山的空氣乾燥,背風面晴朗。', en: 'The mountains block moisture on the north side. Moisture from the northeast monsoon is lifted into rain on the windward side (north, northeast); the air that crosses the mountains is dry, so the leeward side stays clear.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w02', q: { s: '颱風警報分成哪兩種?', f: '氣象署發布的颱風警報有?' , en: 'What are the two types of typhoon warnings?' }, o: ['白天警報和夜間警報', '強風警報和大雨警報', '紅色警報和黃色警報', '海上警報和陸上警報'], oen: ['Daytime and night-time warnings', 'Strong wind and heavy rain warnings', 'Red and yellow warnings', 'Sea and land warnings'], a: 3,
      why: { s: '海上警報、陸上警報。', f: '海上警報:暴風圈 24 小時內可能影響海面;陸上警報:18 小時內可能影響陸地。', en: 'A sea warning means the storm circle could affect the ocean within 24 hours; a land warning means it could affect land within 18 hours.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w07', q: { s: '夏天的雷陣雨,最常在一天中的什麼時候下?', f: '夏天地面被曬熱後形成的雷陣雨,最常出現在?' , en: 'At what time of day do summer thunderstorms happen most often?' }, o: ['清晨', '深夜', '下午', '中午前'], oen: ['Early morning', 'Late at night', 'Afternoon', 'Before noon'], a: 2,
      why: { s: '下午最熱之後。', f: '夏天地面被曬熱,熱空氣上升形成積雨雲,下午就下雷陣雨,一小時左右就停。', en: 'After the hottest part of the afternoon. In summer, the ground heats up, warm air rises and forms cumulonimbus clouds, and a thunderstorm hits in the afternoon, usually stopping within about an hour.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w09', q: { s: '雲會依高度和形狀分類,像棉花糖的雲叫?', f: '一朵朵像棉花的雲稱為?' , en: 'Clouds are classified by height and shape — what\'s the cotton-candy-like cloud called?' }, o: ['雨雲', '層雲', '積雲', '卷雲'], oen: ['Nimbus', 'Stratus', 'Cumulus', 'Cirrus'], a: 2,
      why: { s: '棉花糖的雲叫積雲。', f: '積雲是晴天常見的塊狀雲;層雲像一整片灰幕;卷雲是高空像羽毛的雲。', en: 'The cotton-candy-like cloud is called cumulus — a common blocky cloud on sunny days; stratus looks like a grey sheet, and cirrus are wispy, feather-like high clouds.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w05', q: { s: '清晨草地濕濕的但沒有下雨,是?', f: '沒下雨但清晨草地是濕的,原因是?' , en: 'The grass is wet in the early morning, but it didn\'t rain — what is it?' }, o: ['露水', '雪', '霜', '噴水器'], oen: ['Dew', 'Snow', 'Frost', 'A sprinkler'], a: 0,
      why: { s: '那是露水。', f: '夜間降溫水氣凝結在草上成露;如果溫度低於 0°C 會直接結成霜。', en: 'That\'s dew. Overnight cooling condenses moisture on the grass as dew; if the temperature drops below 0°C, it forms frost directly instead.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w08', q: { s: '冬天山上白白的一層不是雪,是?', f: '氣溫接近 0°C 的清晨,草地上白白的冰晶是?' , en: 'The white layer on the mountains in winter isn\'t snow — what is it?' }, o: ['雹', '露', '霜', '霧'], oen: ['Hail', 'Dew', 'Frost', 'Fog'], a: 2,
      why: { s: '那是霜。', f: '霜是水氣直接凝結成冰晶附著在物體上,台灣高山冬天清晨常見。', en: 'That\'s frost. Frost forms when water vapour condenses directly into ice crystals on a surface — common on Taiwan\'s high mountains on winter mornings.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w06', q: { s: '為什麼不能在河床上露營?', f: '山區溪谷河床不適合紮營的原因是?' , en: 'Why shouldn\'t you camp on a riverbed?' }, o: ['河谷裡的風太大會吹倒', '河邊晚上有很多蚊子', '上游下雨溪水會突然暴漲', '河床的石頭太硬睡不著'], oen: ['The valley wind is too strong and could blow you over', 'There are lots of mosquitoes by the river at night', 'Rain upstream can cause the stream to suddenly surge', 'The riverbed rocks are too hard to sleep on'], a: 2,
      why: { s: '上游下雨,水會突然衝下來。', f: '山區午後雷陣雨或颱風時,即使下游沒下雨,溪水也可能瞬間暴漲。', en: 'If it rains upstream, water can rush down suddenly. Even if it\'s not raining downstream, an afternoon thunderstorm or typhoon in the mountains can cause a stream to surge in an instant.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w02', q: { s: '颱風登陸後為什麼變弱?', f: '颱風進入陸地後減弱的原因是?' , en: 'Why does a typhoon weaken after making landfall?' }, o: ['被台灣的高山壓扁了', '風都從颱風眼跑掉了', '轉了太久颱風累了', '失去溫暖海水的能量'], oen: ['It gets flattened by Taiwan\'s high mountains', 'All its wind escapes through the eye', 'It\'s been spinning too long and gets tired', 'It loses the energy from warm seawater'], a: 3,
      why: { s: '沒有海水給它力量。', f: '颱風靠海面水氣供給能量,登陸後補給中斷,加上地形摩擦,強度迅速減弱。', en: 'A typhoon relies on moisture from the sea surface for energy — once it makes landfall, that supply is cut off, and combined with friction from the terrain, its strength drops quickly.' } },
    { engine: 'quiz', sec: 20, pic: 'weather_w03', q: { s: '除濕機是怎麼把水收集起來的?', f: '除濕機能把空氣中的水抽出來,原理是?' , en: 'How does a dehumidifier collect water?' }, o: ['用風吹走', '把水燒掉', '把水吸進海綿', '讓空氣遇冷凝結成水'], oen: ['By blowing it away with a fan', 'By boiling the water away', 'By absorbing it into a sponge', 'By letting the air condense into water when it meets something cold'], a: 3,
      why: { s: '空氣碰到冷的管子,水氣就變成水滴。', f: '除濕機內有冷卻管,空氣經過時水氣凝結成水滴流進水箱,和冰飲杯外的水珠原理相同。', en: 'Air meets a cold pipe inside, and the moisture condenses into droplets. A dehumidifier has a cooling coil inside — as air passes over it, moisture condenses into droplets that flow into a water tank, the same principle as the droplets that form on the outside of a cold drink.' } },
    { t: '清晨的貓空纜車站沒有風也沒有下雨,可是十公尺外的樹完全看不見。', ten: 'At the Maokong Gondola station in early morning there is no wind and no rain, yet you can\'t see a tree ten metres away.', b: 'fog',
      why: { s: '山上晚上變冷,水氣就變成小水滴,這就是霧。',
             f: '山區夜間輻射冷卻,近地面空氣降到露點以下,水氣凝結成懸浮小水滴 ⇒ 霧。貓空海拔約 300 公尺又多茶園水氣,清晨最常見。', en: 'The mountain cools down at night and moisture turns into tiny water droplets — that\'s fog. Air near the ground cools below the dew point in the mountains overnight, condensing moisture into suspended droplets — this is fog. Maokong, at about 300m elevation with lots of moisture from the tea gardens, sees it most often in early morning.' } },
    { t: '八月的收音機說:海面上有個不停旋轉的低氣壓,中心附近的風速每秒 45 公尺。', ten: 'On the radio in August: a spinning low-pressure system is out at sea, with winds of 45 metres per second near its centre.', b: 'typhoon',
      why: { s: '會旋轉、有中心、風又很大,就是颱風。',
             f: '颱風是很強的熱帶低氣壓,雲系繞著中心旋轉,近中心風速越大強度越強;台灣颱風季集中在 7～9 月。', en: 'It spins, has a centre, and the wind is very strong — that is a typhoon. A typhoon is a powerful tropical low whose clouds spin around its centre. Taiwan\'s typhoon season is mainly July to September.' } },
    { t: '五月中旬,一連下了快兩個星期的雨,衣服都晾不乾。', ten: 'In mid-May, it rained for almost two straight weeks — nothing would dry.', pic: 'weather_w03', b: 'plum',
      why: { s: '五、六月一直下雨,那是梅雨。',
             f: '五月中至六月中,冷暖空氣在台灣上空交會形成滯留鋒面,同一區域連日陰雨 ⇒ 梅雨季,是台灣重要的水庫進水期。', en: 'Rain that won\'t stop in May and June — that\'s the plum rains. From mid-May to mid-June, cold and warm air masses meet over Taiwan forming a stationary front, bringing days of grey, rainy weather to the same area — the plum rain season, an important time for reservoirs to refill.' } },
    { t: '十一月的木柵又濕又冷,山區斷斷續續飄雨,同一天的高雄卻出太陽。', ten: 'In November, Muzha is cold and damp with on-and-off drizzle, while Kaohsiung is sunny on the same day.', pic: 'weather_w04', b: 'ne',
      why: { s: '秋天冬天從東北邊吹來的冷風。',
             f: '入秋後大陸冷高壓南下,風向轉東北;迎風面的北部與東北部濕冷多雨,背風面的中南部反而乾燥。', en: 'Cold wind blowing in from the northeast in autumn and winter. After autumn begins, a continental cold high pressure system moves south and the wind shifts to the northeast; the windward north and northeast get cold and wet, while the leeward central and south stay dry.' } },
    /* ★ v1.3.1 原文只講露水,學生很難聯想到「起霧」桶 → 加入白霧描述,答案唯一 */
    { t: '清晨茶樹葉子上結滿露水,近處的茶園看得到,遠處的房子卻看不清楚,太陽一出來就恢復了。', ten: 'At dawn the tea leaves are covered in dew. You can see the tea plants nearby but not the houses far away — until the sun comes out.', pic: 'weather_w05', b: 'fog',
      why: { s: '晚上冷,水氣變成小水珠停在葉子上。',
             f: '露與霧成因相同(降溫到露點),差別在凝結位置:貼在物體表面叫露、懸浮空中叫霧。', en: 'It\'s cold at night, so moisture turns into tiny droplets sitting on the leaves. Dew and fog form the same way (cooling to the dew point) — the difference is where it condenses: on a surface, it\'s dew; suspended in the air, it\'s fog.' } },
    /* ★ v1.3.1 原文「豪雨+停班課」梅雨也可能 → 加入「陸上警報」(颱風專有),答案唯一 */
    { t: '九月的新聞說:明天會有強風和豪雨,山區要小心土石流。', ten: 'The news in September says: strong winds and very heavy rain tomorrow, so watch for mudslides in the mountains.', pic: 'weather_w06', b: 'typhoon',
      why: { s: '強風加豪雨、要小心土石流,是颱風。',
             f: '颱風帶來短時強降雨,是台灣土石流最主要的觸發原因;文山區山坡地在颱風期間屬需注意區域。', en: 'Strong wind, very heavy rain and mudslide danger — that is a typhoon. Typhoons bring intense rain in a short time, the main trigger for mudslides in Taiwan.' } },
    { t: '六月的早上出門帶傘,傍晚回家傘還是濕的,整個星期都這樣。', ten: 'On a June morning you bring an umbrella out, and it\'s still wet when you get home in the evening — the same all week.', pic: 'weather_w07', b: 'plum',
      why: { s: '六月一直下不停的雨。',
             f: '滯留鋒的特徵是「移動很慢」,所以同一地區會連日降雨,和午後雷陣雨的「一小時就停」明顯不同。', en: 'Rain in June that just won\'t stop. A stationary front\'s defining trait is moving very slowly, so the same area gets rain day after day — quite different from an afternoon thunderstorm that stops within an hour.' } },
    { t: '一月的木柵,連續好幾天氣溫只有 13 度,又下毛毛雨。', ten: 'In January in Muzha, the temperature stays at just 13°C for several days straight, with drizzle too.', pic: 'weather_w08', b: 'ne',
      why: { s: '冬天又濕又冷的風。',
             f: '東北季風影響下,北部冬季常出現低溫伴隨綿綿細雨的「濕冷」型態,和寒流的「乾冷」不同。', en: 'Cold, wet wind in winter. Under the influence of the northeast monsoon, northern Taiwan often sees low temperatures with continuous light rain in winter — a \'wet cold\' pattern, different from the \'dry cold\' of a cold snap.' } },
    { t: '搭纜車到山上,對面的山突然不見了,手伸出去沾到好多細細的小水珠。', ten: 'Riding the gondola up the mountain, the hills across the valley suddenly disappear, and your hand gets covered in tiny water droplets.', b: 'fog',
      why: { s: '我們走進雲裡面,那就是霧。',
             f: '霧其實就是接觸地面的雲。同一團水滴,在高空叫雲、在地面叫霧,物理上完全相同。', en: 'We walked right into a cloud, so that\'s fog. Fog is really just a cloud that touches the ground. The same mass of water droplets is called a cloud up high and fog at ground level — physically identical.' } },
    { t: '七月的某一天,整晚風大到窗戶一直響,早上出門看到路樹倒了好幾棵。', ten: 'One day in July, the wind rattled the windows all night, and in the morning several roadside trees had been knocked down.', pic: 'weather_w10', b: 'typhoon',
      why: { s: '風大到樹倒,那是颱風。',
             f: '颱風的破壞力主要來自持續強風與陣風;風力達 7 級以上就會造成行道樹倒伏。', en: 'Wind strong enough to topple trees — that\'s a typhoon. A typhoon\'s destructive power mainly comes from sustained strong winds and gusts; wind force of level 7 or above can knock over street trees.' } },
    { t: '五月底雨下個不停,家裡的牆壁會「流汗」,除濕機一直在跑。', ten: 'At the end of May it keeps raining, the walls at home \'sweat\', and the dehumidifier never stops.', pic: 'weather_w11', b: 'plum',
      why: { s: '梅雨的時候空氣裡水很多。',
             f: '梅雨季相對濕度常達 90% 以上,暖濕空氣碰到較冷的牆面凝結成水膜,就是俗稱的「反潮」。', en: 'There\'s a lot of moisture in the air during plum rain season. Relative humidity often exceeds 90% during plum rain season — warm, humid air condenses into a film of water on cooler walls, commonly called \'wall sweating.\'' } },
    { t: '十二月的同一天,台北一直下雨,台中卻是大晴天。', ten: 'On the same December day, it rained all day in Taipei while Taichung had bright sunshine.', pic: 'weather_w12', b: 'ne',
      why: { s: '東北風吹來,北部下雨、中南部晴天。',
             f: '中央山脈把東北季風的水氣攔在迎風面(北部、東北部),背風面(中南部)下沉增溫轉晴 ⇒ 這就是地形雨與雨影效應。', en: 'The northeast wind blows in, bringing rain to the north while the centre and south stay sunny. The Central Mountain Range blocks the northeast monsoon\'s moisture on the windward side (north, northeast), while the leeward side (centre, south) warms as it descends and clears up — this is orographic rain and the rain shadow effect.' } },
    { t: '清晨開車上山,路標要靠得很近才看得到,司機打開車燈慢慢開。', ten: 'Driving up the mountain at dawn, you can only read the road signs when you are very close, so the driver turns on the lights and slows down.', b: 'fog',
      why: { s: "白霧讓人看不清楚,要開霧燈。", f: "霧是懸浮在空氣中的小水滴,會擋住視線;霧燈是黃色低角度的光,比較能穿透霧氣。", en: 'White mist makes it hard to see, so you need fog lights. Fog is tiny water droplets suspended in the air that block your view; fog lights are low-angle yellow lights that cut through mist better.' } },
    { t: '早上沒有風,遠處的山變成一層一層的剪影,看不到細節,中午就看清楚了。', ten: 'On a windless morning, the distant mountains are only layered outlines with no detail. By noon you can see them clearly.', b: 'fog',
      why: { s: "霧把山蓋住了。", f: "山谷裡的霧氣讓遠處景物模糊成剪影,是山區清晨的常見景色。", en: 'The fog covers the mountain. Fog in mountain valleys blurs distant scenery into silhouettes — a common early-morning mountain sight.' } },
    { t: '天亮沒多久,空氣濕濕涼涼的,沒有下雨,對面的大樓卻只看得到模糊的影子。', ten: 'Shortly after dawn the air is cool and damp. It isn\'t raining, but the building across the street is only a blurry shape.', b: 'fog',
      why: { s: '空氣裡有很多小水滴,擋住了視線。', f: '清晨地面最冷,靠近地面的水氣凝結成懸浮的小水滴,就是霧;沒有下雨也會看不清楚。', en: 'Many tiny water droplets in the air block your view. The ground is coldest at dawn, so moisture near it condenses into floating droplets — fog.' } },
    { t: '纜車開到半山腰,窗外的風景全部不見了,玻璃上沾滿小水珠,可是沒有下雨。', ten: 'Halfway up the mountain, the view from the gondola disappears and the glass is covered in tiny droplets, but it isn\'t raining.', b: 'fog',
      why: { s: "山上的霧其實就是雲。", f: "雲和霧本質相同,都是懸浮的小水滴;在山上碰到雲,就叫做霧。", en: 'The fog on the mountain is really just a cloud. Clouds and fog are essentially the same thing — suspended water droplets; encountering a cloud on a mountain is called fog.' } },
    { t: '茶園一大早什麼都看不清楚,等太陽把地面曬暖,景色又清楚了。', ten: 'Early in the morning you can hardly see anything in the tea garden. Once the sun warms the ground, the view is clear again.', b: 'fog',
      why: { s: "太陽把霧曬散了。", f: "日出後氣溫上升,小水滴重新蒸發成看不見的水氣,霧就散了。", en: 'The sun burned the fog away. After sunrise, the temperature rises and the tiny droplets evaporate back into invisible vapour, so the fog clears.' } },
    { t: '冬天沒有風的早晨,河邊和田裡迷迷濛濛,遠處的房子只看得到屋頂。', ten: 'On a windless winter morning, the riverside and fields look dim and blurry, and only the rooftops of distant houses can be seen.', b: 'fog',
      why: { s: "低窪有水的地方最容易起霧。", f: "夜間地面降溫,靠近水面的濕空氣達到露點,就在低處形成霧。", en: 'Low, wet areas are the most prone to fog. The ground cools at night, and moist air near the water reaches the dew point, forming fog in low-lying spots.' } },
    { t: '八月底,海上的風浪一小時比一小時大,漁船趕快回港,離島的船全部停開。', ten: 'At the end of August, the wind and waves at sea grow stronger every hour. Fishing boats hurry back to port and all ferries stop.', b: 'typhoon',
      why: { s: '颱風靠近時風浪會越來越大,船要回港。', f: '颱風的暴風圈接近時,海上風浪先變大;漁船回港、離島停航是標準作法。八月正是台灣的颱風季。', en: 'As a typhoon gets closer, the wind and waves grow, so boats return to port. August is in the middle of Taiwan\'s typhoon season.' } },
    { t: '九月的新聞說明天停止上班上課,大家開始檢查窗戶有沒有關好。', ten: 'In September the news says work and school are cancelled tomorrow, and everyone checks that their windows are shut tight.', b: 'typhoon',
      why: { s: "颱風假!要先做好防颱準備。", f: "颱風假由各縣市依風雨預報宣布;關窗、收陽台盆栽、準備手電筒是基本的防颱步驟。", en: 'A typhoon day off! Time to prepare for the typhoon. Typhoon days off are announced by each city and county based on wind and rain forecasts; closing windows, bringing in balcony plants, and preparing flashlights are basic typhoon prep steps.' } },
    { t: '八月的某一天,超市的泡麵和麵包被搶購一空,大家還買了手電筒和電池。', ten: 'One day in August, the instant noodles and bread at the supermarket sell out, and people also buy flashlights and batteries.', b: 'typhoon',
      why: { s: "颱風前大家會囤糧食。", f: "颱風可能造成停電、停水或無法出門,所以前一天大家會先買好食物。", en: 'People stock up on food before a typhoon. A typhoon may cause power or water outages, or make it impossible to go out, so people buy food in advance.' } },
    { t: '狂風暴雨突然停了,天空還露出一點藍;過了半小時,強風又從相反的方向吹來。', ten: 'The fierce wind and rain suddenly stop and a bit of blue sky appears. Half an hour later, strong wind blows again from the opposite direction.', b: 'typhoon',
      why: { s: "颱風眼裡反而很平靜。", f: "颱風中心的「眼」風雨微弱,但眼牆通過後另一半的強風雨馬上又來,不能出門。", en: 'Inside the eye of a typhoon, it\'s surprisingly calm. Wind and rain are weak in the typhoon\'s \'eye,\' but once the eyewall passes, strong winds and rain return immediately from the other side — you still shouldn\'t go outside.' } },
    { t: '暑假的早上,路上到處是被吹斷的樹枝和落葉,招牌也歪了。', ten: 'One morning in the summer holiday, broken branches and leaves are all over the road, and a sign has been bent crooked.', pic: 'weather_w23.webp', b: 'typhoon',
      why: { s: "颱風的強風把樹吹壞了。", f: "颱風風速可達每秒 30 公尺以上,足以吹斷樹枝、掀翻招牌;過後要小心掉落物。", en: 'The typhoon\'s strong winds damaged the trees. Typhoon winds can reach over 30 metres per second, strong enough to snap branches and flip over signs — watch for falling debris afterward.' } },
    { t: '暑假的海邊,浪打得比人還高,警察拉起封鎖線不讓人靠近。', ten: 'At the beach in the summer holiday, the waves are taller than a person, and police have put up barriers to keep people away.', pic: 'weather_w24.webp', b: 'typhoon',
      why: { s: "颱風的浪很大很危險。", f: "颱風帶來的長浪會比颱風本身早一兩天到達,看似天氣還好時海邊就已經很危險。", en: 'Typhoon waves are huge and dangerous. Swells brought by a typhoon can arrive one or two days before the storm itself, so the coast can already be dangerous even while the weather still looks fine.' } },
    { t: '五月底,雨已經連下十天,操場都是積水,體育課一直在教室上。', ten: 'At the end of May it has rained for ten days in a row. The playground is flooded and PE lessons are held in the classroom.', b: 'plum',
      why: { s: '五、六月連續下很多天的雨,就是梅雨。', f: '梅雨季約在五月中到六月中,正是梅子成熟的時候,所以叫「梅雨」。', en: 'Many days of rain in a row in May and June — that is the plum rain. The season runs from about mid-May to mid-June, when plums ripen, which gives it its name.' } },
    { t: '五、六月時,冷空氣和暖空氣在台灣上空誰也推不動誰,每天都是陰天加雨。', ten: 'In May and June, cold air and warm air meet over Taiwan and neither can push the other away, so every day is grey and rainy.', b: 'plum',
      why: { s: "鋒面停著不動,雨就下不停。", f: "梅雨是冷暖空氣交會的鋒面在台灣附近滯留造成的,所以會連下好幾天。", en: 'The front stays put, so the rain won\'t stop. Plum rain is caused by a front — where cold and warm air meet — stalling near Taiwan, so it rains for days in a row.' } },
    { t: '六月的天氣又悶又濕,好幾天沒看到太陽,牆角長出黑黑的黴菌。', ten: 'In June the weather is stuffy and damp. There has been no sun for days, and black mould grows in the corner of the wall.', b: 'plum',
      why: { s: "濕氣重,黴菌就長出來。", f: "梅雨季相對濕度常超過 85%,黴菌最愛這種又熱又濕的環境。", en: 'Heavy moisture makes mould grow. Relative humidity often exceeds 85% during the plum rain season — mould loves this hot, damp environment.' } },
    { t: '五月底,早上是小雨,中午變大雨,下午又變小雨,整個星期都這樣。', ten: 'At the end of May, light rain in the morning turns heavy by noon and light again in the afternoon — the same all week.', b: 'plum',
      why: { s: "梅雨季雨會斷斷續續一直下。", f: "梅雨的雨勢忽大忽小、時間長,和颱風短時間的狂風暴雨不同。", en: 'During plum rain season, the rain keeps coming on and off. Plum rain intensity varies from light to heavy over a long stretch of time, unlike a typhoon\'s short burst of fierce wind and rain.' } },
    { t: '六月初,雨下個不停,衣服曬不乾,媽媽把烘衣機開了一整天。', ten: 'In early June it won\'t stop raining and nothing will dry, so Mum runs the clothes dryer all day.', b: 'plum',
      why: { s: "太濕了衣服曬不乾。", f: "連續多日陰雨、濕度高,衣服很難自然晾乾,是梅雨季家家戶戶的困擾。", en: 'It\'s too humid for clothes to dry. Days of continuous rain and high humidity make it hard to air-dry clothes naturally — a common household headache during plum rain season.' } },
    { t: "六月初,台北和高雄同時都在下雨,不只北部下。", ten: 'In early June, it\'s raining in both Taipei and Kaohsiung at the same time, not just in the north.', b: 'plum',
      why: { s: "梅雨是全台灣一起下的雨。", f: "梅雨鋒面橫跨整個台灣,南北都會下雨;東北季風的雨則主要在北部、東北部。", en: 'Plum rain falls across all of Taiwan at once. The plum rain front stretches across the whole island, so both north and south get rain; northeast monsoon rain, by contrast, mainly falls in the north and northeast.' } },
    { t: "十二月的早上,騎腳踏車上學臉被冷風吹得刺刺的。", ten: 'On a December morning, biking to school, the cold wind stings your face.', b: 'ne',
      why: { s: "冬天的冷風從東北邊來。", f: "東北季風是冬季從西伯利亞、蒙古吹來的冷空氣,經過海面帶來濕冷。", en: 'The winter cold wind comes from the northeast. The northeast monsoon is cold air blowing from Siberia and Mongolia in winter, picking up moisture as it crosses the sea.' } },
    { t: "冬天基隆和宜蘭幾乎天天下雨,台南卻常常是晴天。", ten: 'In winter, Keelung and Yilan get rain almost every day, while Tainan is often sunny.', b: 'ne',
      why: { s: "北邊迎風面下雨,南邊晴天。", f: "東北季風在迎風面(北部、東北部)抬升成雨,背風面(中南部)乾燥晴朗。", en: 'The windward north gets rain, the leeward south stays sunny. The northeast monsoon rises and produces rain on the windward side (north, northeast), while the leeward side (centre, south) stays dry and clear.' } },
    { t: "新竹的冬天風特別大,大家叫它「風城」。", ten: 'Hsinchu\'s winter winds are especially strong — everyone calls it the \'Wind City.\'', b: 'ne',
      why: { s: "東北季風讓新竹風很大。", f: "新竹沿海地形平坦,東北季風長驅直入,冬季風速常居全台前幾名。", en: 'The northeast monsoon makes Hsinchu very windy. Hsinchu\'s flat coastal terrain lets the northeast monsoon blow straight through, giving it some of the strongest winter winds in Taiwan.' } },
    { t: '一月的氣象報告說,明天早上平地只有 8 度,出門要戴手套和圍巾。', ten: 'The weather report in January says it will be only 8°C on the plains tomorrow morning, so wear gloves and a scarf.', b: 'ne',
      why: { s: "寒流是冬天很強的冷空氣。", f: "寒流是東北季風季節裡特別強的冷空氣南下,台北清晨可降到 10 度以下。", en: 'A cold snap is an especially strong cold air mass in winter. A cold snap is an unusually powerful surge of cold air during the northeast monsoon season, which can drop Taipei\'s early-morning temperature below 10°C.' } },
    { t: "一月連續好幾天飄毛毛雨,雨傘一直收不起來。", ten: 'Drizzle falls for days straight in January, and umbrellas never seem to get put away.', b: 'ne',
      why: { s: "東北季風帶來連綿細雨。", f: "東北季風的雨多為細小綿長的毛毛雨,和梅雨的大雨、颱風的暴雨不同。", en: 'The northeast monsoon brings continuous light rain. Rain from the northeast monsoon is mostly fine, long-lasting drizzle, different from the heavy rain of plum season or the downpours of a typhoon.' } },
    { t: "十一月開始,早晚變涼,大家把長袖衣服拿出來穿。", ten: 'Starting in November, mornings and evenings turn cool, and everyone brings out their long sleeves.', b: 'ne',
      why: { s: "東北季風一來天氣就轉涼。", f: "每年十月底、十一月起東北季風開始增強,是台灣進入冬季的訊號。", en: 'As soon as the northeast monsoon arrives, the weather turns cool. The northeast monsoon starts strengthening from late October or November each year — a signal that winter is arriving in Taiwan.' } },
    /* ★ v1.9.7(老師裁定丁)一・六上自然第一單元「天氣」課堂複習 48 題混入(扣除看圖題) */
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '大氣中的水,大部分是以哪一種狀態存在?', f: '大氣中的水，大部分是以哪一種狀態存在？' , en: 'In what state does most of the water in the atmosphere exist?' }, o: ['氣態的水蒸氣', '液態的小水滴', '固態的冰晶', '固態的雪花'], oen: ['Gaseous water vapour', 'Liquid droplets', 'Solid ice crystals', 'Solid snowflakes'], a: 0, why: { s: '答案是「氣態的水蒸氣」。', f: '正確答案是「氣態的水蒸氣」。', en: 'The answer is \'Gaseous water vapour\'.' } }   /* 複習#3501 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '空氣中的水蒸氣遇冷,附著在灰塵等微小顆粒上變成小水滴,飄浮在高空中,稱為什麼?', f: '空氣中的水蒸氣遇冷，附著在灰塵等微小顆粒上變成小水滴，飄浮在高空中，稱為什麼？' , en: 'Water vapour in the air condenses onto tiny particles like dust when it cools, floating high in the sky — what\'s this called?' }, o: ['雲', '霧', '露', '霜'], oen: ['Cloud', 'Fog', 'Dew', 'Frost'], a: 0, why: { s: '答案是「雲」。', f: '正確答案是「雲」。', en: 'The answer is \'Cloud\'.' } }   /* 複習#3502 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '同樣是水蒸氣遇冷凝結成的小水滴,飄在地面附近的稱為什麼?', f: '同樣是水蒸氣遇冷凝結成的小水滴，飄在地面附近的稱為什麼？' , en: 'The same kind of droplet formed by cooling water vapour, but floating near the ground — what\'s this called?' }, o: ['雲', '霧', '雹', '雪'], oen: ['Cloud', 'Fog', 'Hail', 'Snow'], a: 1, why: { s: '答案是「霧」。', f: '正確答案是「霧」。', en: 'The answer is \'Fog\'.' } }   /* 複習#3503 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_w09.png', q: { s: '雲和霧最主要的差別是什麼?', f: '雲和霧最主要的差別是什麼？' , en: 'What\'s the main difference between clouds and fog?' }, o: ['組成的物質完全不同', '顏色不同', '形成與飄浮的高度不同', '一個是水、一個是空氣'], oen: ['Completely different composition', 'Different colour', 'Different altitude of formation and floating', 'One is water, the other is air'], a: 2, why: { s: '答案是「形成與飄浮的高度不同」。', f: '正確答案是「形成與飄浮的高度不同」。', en: 'The answer is \'Different altitude of formation and floating\'.' } }   /* 複習#3504 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '地球上的水,絕大部分存在於哪裡?', f: '地球上的水，絕大部分存在於哪裡？' , en: 'Where does the vast majority of Earth\'s water exist?' }, o: ['湖泊', '大氣', '地下', '海洋'], oen: ['Lakes', 'The atmosphere', 'Underground', 'The ocean'], a: 3, why: { s: '答案是「海洋」。', f: '正確答案是「海洋」。', en: 'The answer is \'The ocean\'.' } }   /* 複習#3505 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '哪一個「不是」地球上水存在的場所?', f: '下列何者「不是」地球上水存在的場所？' , en: 'Which of these is NOT a place where water exists on Earth?' }, o: ['太陽的表面', '大氣', '海洋', '地下'], oen: ['The sun\'s surface', 'The atmosphere', 'The ocean', 'Underground'], a: 0, why: { s: '答案是「太陽的表面」。', f: '正確答案是「太陽的表面」。', en: 'The answer is \'The sun\'s surface\'.' } }   /* 複習#3506 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '氣溫較低且高於0℃時,空氣中的水蒸氣附著在物體表面凝結成小水滴,稱為什麼?', f: '氣溫較低且高於0℃時，空氣中的水蒸氣附著在物體表面凝結成小水滴，稱為什麼？' , en: 'At a low temperature above 0°C, water vapour condenses onto an object\'s surface as droplets — what\'s this called?' }, o: ['霜', '雹', '雪', '露'], oen: ['Frost', 'Hail', 'Snow', 'Dew'], a: 3, why: { s: '答案是「露」。', f: '正確答案是「露」。', en: 'The answer is \'Dew\'.' } }   /* 複習#3507 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '氣溫低於0℃時,空氣中的水蒸氣附著在物體表面直接變成冰晶,稱為什麼?', f: '氣溫低於0℃時，空氣中的水蒸氣附著在物體表面直接變成冰晶，稱為什麼？' , en: 'At a temperature below 0°C, water vapour turns directly into ice crystals on an object\'s surface — what\'s this called?' }, o: ['露', '霧', '霜', '雨'], oen: ['Dew', 'Fog', 'Frost', 'Rain'], a: 2, why: { s: '答案是「霜」。', f: '正確答案是「霜」。', en: 'The answer is \'Frost\'.' } }   /* 複習#3508 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_w15.webp', q: { s: '露和霜形成時最主要的差別在於什麼?', f: '露和霜形成時最主要的差別在於什麼？' , en: 'What\'s the main difference between how dew and frost form?' }, o: ['氣溫是否低於0℃', '風速的大小', '有沒有下雨', '白天還是晚上'], oen: ['Whether the temperature is below 0°C', 'Wind speed', 'Whether it\'s raining', 'Day or night'], a: 0, why: { s: '答案是「氣溫是否低於0℃」。', f: '正確答案是「氣溫是否低於0℃」。', en: 'The answer is \'Whether the temperature is below 0°C\'.' } }   /* 複習#3509 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_w15.webp', q: { s: '清晨草葉上出現一顆顆小水珠,這是什麼現象?', f: '清晨草葉上出現一顆顆小水珠，這是什麼現象？' , en: 'Tiny droplets appear on grass blades in the early morning — what phenomenon is this?' }, o: ['霜', '雹', '雨', '露'], oen: ['Frost', 'Hail', 'Rain', 'Dew'], a: 3, why: { s: '答案是「露」。', f: '正確答案是「露」。', en: 'The answer is \'Dew\'.' } }   /* 複習#3510 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_w13.webp', q: { s: '模擬「霧」的實驗中,會在容器上方放入什麼來降低溫度?', f: '模擬「霧」的實驗中，通常會在容器上方放入什麼來降低溫度？' , en: 'In a \'fog\' simulation experiment, what\'s placed above the container to lower the temperature?' }, o: ['熱水', '乾沙', '冰塊', '食鹽水'], oen: ['Hot water', 'Dry sand', 'Ice cubes', 'Salt water'], a: 2, why: { s: '答案是「冰塊」。', f: '正確答案是「冰塊」。', en: 'The answer is \'Ice cubes\'.' } }   /* 複習#3511 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '雲中的小水滴不斷聚集變大,重到空氣托不住而落下,就形成什麼?', f: '雲中的小水滴不斷聚集變大，重到空氣托不住而落下，就形成什麼？' , en: 'Tiny droplets in a cloud keep gathering and growing until they\'re too heavy for the air to hold up and fall — what does this form?' }, o: ['霧', '雨', '露', '霜'], oen: ['Fog', 'Rain', 'Dew', 'Frost'], a: 1, why: { s: '答案是「雨」。', f: '正確答案是「雨」。', en: 'The answer is \'Rain\'.' } }   /* 複習#3512 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '高空中的冰晶聚集後落下,沿途沒有融化就到達地面,會形成什麼?', f: '高空中的冰晶聚集後落下，沿途沒有融化就到達地面，會形成什麼？' , en: 'Ice crystals high in the sky gather and fall, reaching the ground without melting along the way — what does this form?' }, o: ['雨', '雪', '露', '霧'], oen: ['Rain', 'Snow', 'Dew', 'Fog'], a: 1, why: { s: '答案是「雪」。', f: '正確答案是「雪」。', en: 'The answer is \'Snow\'.' } }   /* 複習#3513 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '在有強烈上升氣流的雲中反覆結凍、變大後落下的冰塊,稱為什麼?', f: '在有強烈上升氣流的雲中反覆結凍、變大後落下的冰塊，稱為什麼？' , en: 'Ice repeatedly freezes and grows bigger in a cloud with strong updrafts before falling — what\'s this called?' }, o: ['霜', '雪', '露', '雹'], oen: ['Frost', 'Snow', 'Dew', 'Hail'], a: 3, why: { s: '答案是「雹」。', f: '正確答案是「雹」。', en: 'The answer is \'Hail\'.' } }   /* 複習#3514 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_w18.webp', q: { s: '雨、雪、雹、露、霜的共同來源是什麼?', f: '雨、雪、雹、露、霜的共同來源是什麼？' , en: 'What is the common source of rain, snow, hail, dew, and frost?' }, o: ['地底的岩漿', '太陽射出的光線', '土壤裡的礦物', '空氣中的水蒸氣'], oen: ['Underground magma', 'Light rays from the sun', 'Minerals in the soil', 'Water vapour in the air'], a: 3, why: { s: '答案是「空氣中的水蒸氣」。', f: '正確答案是「空氣中的水蒸氣」。', en: 'The answer is \'Water vapour in the air\'.' } }   /* 複習#3515 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_w03.png', q: { s: '自然界的水循環中,海洋或湖泊表面的水變成水蒸氣的過程稱為什麼?', f: '自然界的水循環中，海洋或湖泊表面的水變成水蒸氣的過程稱為什麼？' , en: 'In the natural water cycle, what is it called when water from the surface of the ocean or a lake turns into water vapour?' }, o: ['蒸發', '凝結', '降水', '風化'], oen: ['Evaporation', 'Condensation', 'Precipitation', 'Weathering'], a: 0, why: { s: '答案是「蒸發」。', f: '正確答案是「蒸發」。', en: 'The answer is \'Evaporation\'.' } }   /* 複習#3516 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_w16.webp', q: { s: '水循環中,水蒸氣在高空遇冷變成小水滴或冰晶的過程稱為什麼?', f: '水循環中，水蒸氣在高空遇冷變成小水滴或冰晶的過程稱為什麼？' , en: 'In the water cycle, what is it called when water vapour cools high in the sky and turns into tiny droplets or ice crystals?' }, o: ['凝結', '蒸發', '溶解', '侵蝕'], oen: ['Condensation', 'Evaporation', 'Dissolving', 'Erosion'], a: 0, why: { s: '答案是「凝結」。', f: '正確答案是「凝結」。', en: 'The answer is \'Condensation\'.' } }   /* 複習#3517 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '降到地面的水,主要透過什麼方式回到海洋?', f: '降到地面的水，主要透過什麼方式回到海洋？' , en: 'How does water that falls to the ground mainly return to the ocean?' }, o: ['地表水與地下水的流動', '直接蒸發變成雲', '被植物吃掉', '滲入地心的岩漿'], oen: ['The flow of surface water and groundwater', 'Evaporating directly into clouds', 'Being eaten by plants', 'Seeping into magma at Earth\'s core'], a: 0, why: { s: '答案是「地表水與地下水的流動」。', f: '正確答案是「地表水與地下水的流動」。', en: 'The answer is \'The flow of surface water and groundwater\'.' } }   /* 複習#3518 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '水循環,哪一個說法正確?', f: '關於水循環，下列敘述何者正確？' , en: 'Which statement about the water cycle is correct?' }, o: ['水用完之後就永遠消失了', '只有海水會參與水循環', '水循環只在夏天才會發生', '水會不斷改變形態，在自然界中循環'], oen: ['Once water is used up, it disappears forever', 'Only seawater takes part in the water cycle', 'The water cycle only happens in summer', 'Water constantly changes form, cycling through nature'], a: 3, why: { s: '答案是「水會不斷改變形態，在自然界中循環」。', f: '正確答案是「水會不斷改變形態，在自然界中循環」。', en: 'The answer is \'Water constantly changes form, cycling through nature\'.' } }   /* 複習#3519 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '冬天時,房間玻璃窗的內側出現水珠,主要原因是什麼?', f: '冬天時，房間玻璃窗的內側出現水珠，主要原因是什麼？' , en: 'In winter, droplets appear on the inside of a room\'s glass window — what\'s the main reason?' }, o: ['窗戶的縫隙在漏水', '玻璃受熱融化了', '外面的雨滲進玻璃裡', '室內的水蒸氣遇冷凝結'], oen: ['Water is leaking through a gap in the window', 'The glass melted from heat', 'Rain outside seeped through the glass', 'Indoor water vapour condensed when it met the cold glass'], a: 3, why: { s: '答案是「室內的水蒸氣遇冷凝結」。', f: '正確答案是「室內的水蒸氣遇冷凝結」。', en: 'The answer is \'Indoor water vapour condensed when it met the cold glass\'.' } }   /* 複習#3520 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '從太空往下拍地球的照片,氣象主播常用它說明天氣,這叫什麼?', f: '氣象主播常用一種從太空拍攝地球的影像來說明天氣,這種影像稱為什麼?' , en: 'Weather presenters often show a picture of Earth taken from space. What is it called?' }, o: ['衛星雲圖', '地面天氣圖', '等高線圖', '地質圖'], oen: ['A satellite cloud image', 'A surface weather map', 'A contour map', 'A geological map'], a: 0, why: { s: '答案是「衛星雲圖」。', f: '正確答案是「衛星雲圖」。', en: 'The answer is \'A satellite cloud image\'.' } }   /* 複習#3521 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '地面天氣圖上有一圈一圈的曲線,同一條線上的地點,什麼是相同的?', f: '地面天氣圖上有一圈一圈的曲線，同一條線上的各個地點，哪一項數值相同？' , en: 'A surface weather map has many curved lines. What is the same at every place along one line?' }, o: ['高度', '氣壓', '溫度', '濕度'], oen: ['Height', 'Air pressure', 'Temperature', 'Humidity'], a: 1, why: { s: '這種線叫「等壓線」。', f: '這種曲線稱為「等壓線」,同一條線上的氣壓都相同;線越密集,風越強。', en: 'These lines are called isobars. Air pressure is the same all along one line; the closer the lines, the stronger the wind.' } }   /* 複習#3522 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '天氣圖上代表高氣壓的英文字母是哪一個?', f: '天氣圖上代表高氣壓的英文字母是哪一個？' , en: 'Which letter represents high pressure on a weather map?' }, o: ['L', 'T', 'S', 'H'], oen: ['L', 'T', 'S', 'H'], a: 3, why: { s: '答案是「H」。', f: '正確答案是「H」。', en: 'The answer is \'H\'.' } }   /* 複習#3523 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '天氣圖上代表低氣壓的英文字母是哪一個?', f: '天氣圖上代表低氣壓的英文字母是哪一個？' , en: 'Which letter represents low pressure on a weather map?' }, o: ['H', 'W', 'L', 'C'], oen: ['H', 'W', 'L', 'C'], a: 2, why: { s: '答案是「L」。', f: '正確答案是「L」。', en: 'The answer is \'L\'.' } }   /* 複習#3524 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '地面天氣圖上,等壓線分布越密集,代表當地的什麼情形?', f: '地面天氣圖上，等壓線分布越密集，通常代表當地的什麼情形？' , en: 'On a surface weather map, what does it mean when isobars are packed closely together in an area?' }, o: ['氣溫越高', '風越強', '雲量越少', '濕度越低'], oen: ['The temperature is higher there', 'The wind is stronger there', 'There are fewer clouds there', 'The humidity is lower there'], a: 1, why: { s: '答案是「風越強」。', f: '正確答案是「風越強」。', en: 'The answer is \'The wind is stronger there\'.' } }   /* 複習#3525 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '高氣壓籠罩的地區,天氣會如何?', f: '高氣壓籠罩的地區，天氣通常會如何？' , en: 'What\'s the weather usually like in an area under high pressure?' }, o: ['連日陰雨綿綿', '一定颳颱風', '一定會下雪', '比較晴朗穩定'], oen: ['Grey and rainy for days', 'Definitely stormy with a typhoon', 'Definitely snowing', 'Fairly clear and stable'], a: 3, why: { s: '答案是「比較晴朗穩定」。', f: '正確答案是「比較晴朗穩定」。', en: 'The answer is \'Fairly clear and stable\'.' } }   /* 複習#3526 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '低氣壓經過的地區,天氣會如何?', f: '低氣壓經過的地區，天氣通常會如何？' , en: 'What\'s the weather usually like in an area a low-pressure system passes through?' }, o: ['雲量增多、容易下雨', '晴朗又乾燥', '完全沒有風', '氣溫必定降到0℃以下'], oen: ['More clouds and likely rain', 'Clear and dry', 'No wind at all', 'The temperature must drop below 0°C'], a: 0, why: { s: '答案是「雲量增多、容易下雨」。', f: '正確答案是「雲量增多、容易下雨」。', en: 'The answer is \'More clouds and likely rain\'.' } }   /* 複習#3527 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '冷空氣推向暖空氣,兩者交會的界面稱為什麼?', f: '冷空氣推向暖空氣，兩者交會的界面稱為什麼？' , en: 'Cold air pushes toward warm air — what is the boundary where they meet called?' }, o: ['冷鋒', '暖鋒', '滯留鋒', '高氣壓'], oen: ['Cold front', 'Warm front', 'Stationary front', 'High pressure'], a: 0, why: { s: '答案是「冷鋒」。', f: '正確答案是「冷鋒」。', en: 'The answer is \'Cold front\'.' } }   /* 複習#3528 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '冷鋒通過臺灣之後,天氣會有什麼變化?', f: '冷鋒通過臺灣之後，天氣通常會有什麼變化？' , en: 'What weather change happens after a cold front passes through Taiwan?' }, o: ['氣溫上升，變得悶熱', '氣溫下降，轉為較乾冷的天氣', '天氣完全沒有變化', '立刻在平地下雪'], oen: ['Temperature rises, becoming muggy', 'Temperature drops, turning drier and colder', 'No change in weather at all', 'It immediately snows at low elevation'], a: 1, why: { s: '答案是「氣溫下降，轉為較乾冷的天氣」。', f: '正確答案是「氣溫下降，轉為較乾冷的天氣」。', en: 'The answer is \'Temperature drops, turning drier and colder\'.' } }   /* 複習#3529 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '冷、暖空氣勢力相當,鋒面在臺灣附近來回徘徊而帶來連日降雨,這是哪一種鋒面?', f: '冷、暖空氣勢力相當，鋒面在臺灣附近來回徘徊而帶來連日降雨，這是哪一種鋒面？' , en: 'Cold and warm air are evenly matched, and a front lingers back and forth near Taiwan, bringing days of rain — what kind of front is this?' }, o: ['冷鋒', '滯留鋒', '暖鋒', '颱風眼'], oen: ['Cold front', 'Stationary front', 'Warm front', 'Typhoon eye'], a: 1, why: { s: '答案是「滯留鋒」。', f: '正確答案是「滯留鋒」。', en: 'The answer is \'Stationary front\'.' } }   /* 複習#3530 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_bin_plum.png', q: { s: '臺灣的「梅雨」主要和哪一種鋒面有關?', f: '臺灣的「梅雨」主要和哪一種鋒面有關？' , en: 'Taiwan\'s \'plum rain\' is mainly associated with which kind of front?' }, o: ['暖鋒', '冷鋒', '滯留鋒', '高氣壓'], oen: ['Warm front', 'Cold front', 'Stationary front', 'High pressure'], a: 2, why: { s: '答案是「滯留鋒」。', f: '正確答案是「滯留鋒」。', en: 'The answer is \'Stationary front\'.' } }   /* 複習#3531 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '想知道明天會不會下雨,最適合查詢哪一個?', f: '想知道明天會不會下雨，最適合查詢下列哪一項？' , en: 'What\'s the best source to check if you want to know whether it will rain tomorrow?' }, o: ['中央氣象署發布的天氣預報', '地質分布圖', '星座運勢', '捷運路線圖'], oen: ['The weather forecast from the Central Weather Administration', 'A geological distribution map', 'Horoscope predictions', 'An MRT route map'], a: 0, why: { s: '答案是「中央氣象署發布的天氣預報」。', f: '正確答案是「中央氣象署發布的天氣預報」。', en: 'The answer is \'The weather forecast from the Central Weather Administration\'.' } }   /* 複習#3532 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '哪一個「不是」地面天氣圖上常見的符號?', f: '下列哪一項「不是」地面天氣圖上常見的符號？' , en: 'Which of these is NOT a common symbol on a surface weather map?' }, o: ['岩層的走向', '高氣壓', '鋒面', '颱風'], oen: ['Rock strata orientation', 'High pressure', 'A front', 'A typhoon'], a: 0, why: { s: '答案是「岩層的走向」。', f: '正確答案是「岩層的走向」。', en: 'The answer is \'Rock strata orientation\'.' } }   /* 複習#3535 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_w22.webp', q: { s: '颱風主要生成於什麼樣的海域?', f: '颱風主要生成於什麼樣的海域？' , en: 'What kind of ocean waters do typhoons mainly form over?' }, o: ['寒冷的極地海洋', '內陸的沙漠地帶', '高山上的湖泊', '溫暖的熱帶海洋'], oen: ['Cold polar oceans', 'Inland desert areas', 'High-mountain lakes', 'Warm tropical oceans'], a: 3, why: { s: '答案是「溫暖的熱帶海洋」。', f: '正確答案是「溫暖的熱帶海洋」。', en: 'The answer is \'Warm tropical oceans\'.' } }   /* 複習#3536 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '颱風中心風力微弱、天氣相對穩定的區域,稱為什麼?', f: '颱風中心風力微弱、天氣相對穩定的區域，稱為什麼？' , en: 'What is the area at a typhoon\'s centre called, where winds are weak and the weather is relatively calm?' }, o: ['暴風圈', '颱風尾', '颱風眼', '外圍環流'], oen: ['The storm circle', 'The tail', 'The eye', 'The outer rain bands'], a: 2, why: { s: '答案是「颱風眼」。', f: '正確答案是「颱風眼」。', en: 'The answer is \'The eye\'.' } }   /* 複習#3537 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '在北半球,颱風的雲系旋轉方向是哪一種?', f: '在北半球，颱風的雲系旋轉方向是哪一種？' , en: 'In the Northern Hemisphere, which way does a typhoon\'s cloud system rotate?' }, o: ['順時針方向', '上下垂直翻滾', '逆時針方向', '完全不旋轉'], oen: ['Clockwise', 'Rolling up and down vertically', 'Counterclockwise', 'It doesn\'t rotate at all'], a: 2, why: { s: '答案是「逆時針方向」。', f: '正確答案是「逆時針方向」。', en: 'The answer is \'Counterclockwise\'.' } }   /* 複習#3538 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '氣象主播用一張圖說明颱風昨天在哪裡、明天可能到哪裡,這是哪一種圖?', f: '用來說明颱風昨天在哪裡、明天可能到哪裡的圖，稱為什麼？' , en: 'A weather presenter shows where a typhoon was yesterday and where it may be tomorrow. What kind of chart is this?' }, o: ['衛星雲圖', '颱風路徑圖', '颱風剖面圖', '等高線圖'], oen: ['A satellite cloud image', 'A typhoon track map', 'A typhoon cross-section', 'A contour map'], a: 1, why: { s: '答案是「颱風路徑圖」。', f: '正確答案是「颱風路徑圖」。', en: 'The answer is \'A typhoon track map\'.' } }   /* 複習#3539 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_w02.png', q: { s: '中央氣象署發布「陸上颱風警報」,代表什麼意思?', f: '中央氣象署發布「陸上颱風警報」，代表什麼意思？' , en: 'What does it mean when the Central Weather Administration issues a \'land typhoon warning\'?' }, o: ['颱風的暴風圈可能侵襲陸地', '颱風已經在陸地上消失', '只有海上的船隻需要注意', '陸地上一定會停止上班上課'], oen: ['The storm circle may strike land', 'The typhoon has died out over land', 'Only ships at sea need to pay attention', 'Work and school on land will definitely be cancelled'], a: 0, why: { s: '答案是「颱風的暴風圈可能侵襲陸地」。', f: '正確答案是「颱風的暴風圈可能侵襲陸地」。', en: 'The answer is \'The typhoon\'s storm circle may strike land\'.' } }   /* 複習#3540 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_w23.webp', q: { s: '颱風帶來的災害中,哪一個最常見?', f: '颱風帶來的災害中，下列何者最常見？' , en: 'Which disaster from a typhoon is most common?' }, o: ['地震', '強風與豪雨造成的災情', '火山爆發', '沙塵暴'], oen: ['Earthquakes', 'Damage from strong winds and heavy rain', 'Volcanic eruptions', 'Sandstorms'], a: 1, why: { s: '答案是「強風與豪雨造成的災情」。', f: '正確答案是「強風與豪雨造成的災情」。', en: 'The answer is \'Damage from strong winds and heavy rain\'.' } }   /* 複習#3541 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_w21.webp', q: { s: '颱風來臨前的防颱準備,哪一個最恰當?', f: '颱風來臨前的防颱準備，下列何者最恰當？' , en: 'Which is the most appropriate typhoon preparation before it arrives?' }, o: ['到海邊觀賞大浪', '準備飲水、手電筒並檢查固定門窗', '上山看風景', '把所有窗戶全部打開'], oen: ['Go watch the big waves at the beach', 'Prepare drinking water and a flashlight, and check that doors and windows are secured', 'Go admire the scenery in the mountains', 'Open all the windows'], a: 1, why: { s: '答案是「準備飲水、手電筒並檢查固定門窗」。', f: '正確答案是「準備飲水、手電筒並檢查固定門窗」。', en: 'The answer is \'Prepare drinking water and a flashlight, and check that doors and windows are secured\'.' } }   /* 複習#3542 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_w24.webp', q: { s: '颱風帶來豪雨後,山區最容易發生的災害是什麼?', f: '颱風帶來豪雨後，山區最容易發生的災害是什麼？' , en: 'After a typhoon brings heavy rain, what disaster is most likely in mountain areas?' }, o: ['沙塵暴', '火山噴發', '海嘯', '土石流'], oen: ['Sandstorm', 'Volcanic eruption', 'Tsunami', 'Mudslide'], a: 3, why: { s: '答案是「土石流」。', f: '正確答案是「土石流」。', en: 'The answer is \'Mudslide\'.' } }   /* 複習#3543 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_w22.webp', q: { s: '颱風雖然常帶來災害,但對臺灣也有什麼好處?', f: '颱風雖然常帶來災害，但對臺灣也有什麼好處？' , en: 'Although typhoons often bring disasters, what benefit do they also bring to Taiwan?' }, o: ['讓地震變少', '使土壤變得更堅硬', '補充水庫的水量，紓解缺水', '讓氣溫長期上升'], oen: ['Fewer earthquakes', 'Making soil harder', 'Replenishing reservoirs and easing water shortages', 'Long-term temperature rise'], a: 2, why: { s: '答案是「補充水庫的水量，紓解缺水」。', f: '正確答案是「補充水庫的水量，紓解缺水」。', en: 'The answer is \'Replenishing reservoirs and easing water shortages\'.' } }   /* 複習#3544 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_w22.webp', q: { s: '颱風資訊中的「暴風圈」是指什麼範圍?', f: '颱風資訊中的「暴風圈」是指什麼範圍？' , en: 'In typhoon information, what does the \'storm circle\' refer to?' }, o: ['只要有下雨的範圍', '只要有雲的範圍', '平均風速達到一定強度的範圍', '有閃電出現的範圍'], oen: ['Wherever it\'s raining', 'Wherever there are clouds', 'The area where average wind speed reaches a certain strength', 'Wherever lightning appears'], a: 2, why: { s: '答案是「平均風速達到一定強度的範圍」。', f: '正確答案是「平均風速達到一定強度的範圍」。', en: 'The answer is \'The area where average wind speed reaches a certain strength\'.' } }   /* 複習#3545 */,
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '要查詢過去的颱風資料進行探究,最可靠的來源是什麼?', f: '要查詢過去的颱風資料進行探究，最可靠的來源是什麼？' , en: 'What\'s the most reliable source for researching past typhoon data?' }, o: ['網路謠言群組', '同學之間的猜測', '中央氣象署的官方網站', '漫畫書上的情節'], oen: ['Online rumour groups', 'Guesses among classmates', 'The Central Weather Administration\'s official website', 'Scenes from a comic book'], a: 2, why: { s: '答案是「中央氣象署的官方網站」。', f: '正確答案是「中央氣象署的官方網站」。', en: 'The answer is \'The Central Weather Administration\'s official website\'.' } }   /* 複習#3546 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_w20.webp', q: { s: '颱風警報發布時,最安全的做法是什麼?', f: '颱風警報發布時，最安全的做法是什麼？' , en: 'What\'s the safest thing to do when a typhoon warning is issued?' }, o: ['到河邊觀察水位上升', '騎腳踏車出門兜風', '待在室內並隨時留意官方消息', '到海邊玩水'], oen: ['Watch the water level rise by the river', 'Go biking outside', 'Stay indoors and keep an eye on official updates', 'Go play in the water at the beach'], a: 2, why: { s: '答案是「待在室內並隨時留意官方消息」。', f: '正確答案是「待在室內並隨時留意官方消息」。', en: 'The answer is \'Stay indoors and keep an eye on official updates\'.' } }   /* 複習#3547 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_w22.webp', q: { s: '颱風,哪一個「錯誤」?', f: '下列關於颱風的敘述，何者「錯誤」？' , en: 'Which statement about typhoons is incorrect?' }, o: ['颱風生成在溫暖的海面上', '颱風一定會從臺灣正中央通過', '颱風中心有颱風眼', '颱風會帶來強風豪雨'], oen: ['Typhoons form over warm ocean surfaces', 'A typhoon always passes right through the centre of Taiwan', 'A typhoon has an eye at its centre', 'Typhoons bring strong winds and heavy rain'], a: 1, why: { s: '答案是「颱風一定會從臺灣正中央通過」。', f: '正確答案是「颱風一定會從臺灣正中央通過」。', en: 'The answer is \'A typhoon always passes right through the centre of Taiwan\'.' } }   /* 複習#3548 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_w22.webp', q: { s: '為什麼颱風登陸後,強度常常會逐漸減弱?', f: '為什麼颱風登陸後，強度常常會逐漸減弱？' , en: 'Why does a typhoon\'s strength often gradually weaken after making landfall?' }, o: ['因為陸地上的溫度比較低', '因為失去溫暖海水提供的水氣', '因為房子把風擋住了', '因為地球暫時停止自轉'], oen: ['Because the land temperature is lower', 'Because it loses the moisture supplied by warm seawater', 'Because houses block the wind', 'Because Earth temporarily stops rotating'], a: 1, why: { s: '答案是「因為失去溫暖海水提供的水氣」。', f: '正確答案是「因為失去溫暖海水提供的水氣」。', en: 'The answer is \'Because it loses the moisture supplied by warm seawater\'.' } }   /* 複習#3549 */,
    { cr: '6a1', engine: 'quiz', sec: 20, pic: 'weather_w17.webp', q: { s: '綜合本單元,造成天氣多樣變化最關鍵的物質是什麼?', f: '綜合本單元，造成天氣多樣變化最關鍵的物質是什麼？' , en: 'Bringing this unit together, what substance is the key to all this weather variety?' }, o: ['岩石', '金屬', '水', '塑膠'], oen: ['Rock', 'Metal', 'Water', 'Plastic'], a: 2, why: { s: '答案是「水」。', f: '正確答案是「水」。', en: 'The answer is \'Water\'.' } }   /* 複習#3550 */,
    /* ★ v1.10.0(老師需求 2:每單元至少 50 題,不需新圖)— 六上「天氣」補 4 題(cr:'6a1') */
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '一天中氣溫最高通常在?', f: '一天中氣溫最高的時刻通常是?' , en: 'When is the temperature usually highest during the day?' }, o: ['下午兩點左右', '中午十二點', '早上六點', '半夜'], oen: ['Around 2pm', 'Noon', '6am', 'Midnight'], a: 0, why: { s: '下午兩點最熱。', f: '地面吸熱後再把熱傳給空氣,所以最高溫在午後。', en: 'Around 2pm — the ground absorbs heat and then passes it to the air, so the highest temperature comes in the afternoon.' } },
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '氣象報告說「北風」,風是怎麼吹的?', f: '氣象報告中的「北風」,代表風怎麼吹?' , en: 'The weather report says \'north wind\'. How is the wind blowing?' }, o: ['由北往南吹', '由南往北吹', '由東往西吹', '由西往東吹'], oen: ['From north to south', 'From south to north', 'From east to west', 'From west to east'], a: 0, why: { s: '風從北邊吹來。', f: '風的名字是看它「從哪裡來」:北風從北方來,往南方吹。', en: 'It blows from the north toward the south. A wind is named for where it comes from.' } },
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '屋頂上的箭頭一直轉,指出空氣從哪邊吹來,這是哪一種儀器?', f: '想知道風是從哪一個方位吹來,要使用哪一種儀器?' , en: 'An arrow on the roof turns to show where the air is blowing from. Which instrument is it?' }, o: ['風向計', '風速計', '氣壓計', '雨量計'], oen: ['A wind vane', 'An anemometer', 'A barometer', 'A rain gauge'], a: 0, why: { s: '風向計。', f: '風向計的箭頭指向風吹來的方向。', en: 'A wind vane — its arrow points toward the direction the wind is blowing from.' } },
    { cr: '6a1', engine: 'quiz', sec: 20, q: { s: '三個小杯子被吹得一直轉,轉越快代表風越強,這是哪一種儀器?', f: '有三個風杯,轉得越快代表風越強的儀器是?' , en: 'Three little cups spin in the wind — the faster they spin, the stronger the wind. Which instrument is it?' }, o: ['風速計', '風向計', '氣壓計', '雨量計'], oen: ['An anemometer', 'A wind vane', 'A barometer', 'A rain gauge'], a: 0, why: { s: '風速計。', f: '風速計的風杯轉越快風越強。', en: 'An anemometer — the faster its cups spin, the stronger the wind.' } },
    /* ★ v1.10.3(老師:專注模式各關只收「相關單元」)— 四下「水的移動」50 題自秤重小老闆移入(水相關) */
    /* ★ v1.9.7(老師裁定丁)一・四下第三單元虹吸高度計算 2 題混入 */
    { cr: '4b3', engine: 'quiz', sec: 40, q: { s: '想要利用虹吸現象將水族箱內的水全部換掉,已知出水口離地100公分,則水族箱的底部至少是距離地面多少公分?', f: '想要利用虹吸現象將水族箱內的水全部換掉，已知出水口離地100公分，則水族箱的底部至少是距離地面多少公分？' , en: 'To empty an aquarium completely using a siphon, given the outlet is 100cm off the ground, how far off the ground must the tank\'s bottom be, at minimum?' }, o: ['75公分', '85公分', '95公分', '105公分'], oen: ['75cm', '85cm', '95cm', '105cm'], a: 3, why: { s: '答案是「105公分」。', f: '正確答案是「105公分」。', en: 'The answer is \'105cm\'.' } }   /* 複習#34626 */,
    { cr: '4b3', engine: 'quiz', sec: 40, q: { s: '京京家裡的水族箱髒了,想要利用虹吸現象幫水族箱換水,已知水族箱的水面距離地面60公分,當軟水管的出水口離地面幾公分時水族箱內的水會全部流出來?', f: '京京家裡的水族箱髒了，想要利用虹吸現象幫水族箱換水，已知水族箱的水面距離地面60公分，當軟水管的出水口離地面幾公分時水族箱內的水會全部流出來？' , en: 'Jingjing\'s home aquarium is dirty and she wants to use a siphon to change the water. The water surface is 60cm off the ground — at what height must the outlet of the soft tube be for all the water to flow out?' }, o: ['70公分', '65公分', '60公分', '55公分'], oen: ['70cm', '65cm', '60cm', '55cm'], a: 3, why: { s: '答案是「55公分」。', f: '正確答案是「55公分」。', en: 'The answer is \'55cm\'.' } }   /* 複習#34642 */,
    /* ★ v1.10.0(老師需求 2:每單元至少 50 題,不需新圖)— 四下第三單元「水的移動」48 題(連通管/虹吸/毛細/表面張力/水壓)(cr:'4b3') */
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '水往哪裡流?', f: '在沒有外力的情況下,水會往哪個方向流動?' , en: 'Which way does water flow?' }, o: ['往高處', '往低處', '停在原地', '往旁邊繞'], oen: ['Toward higher ground', 'Toward lower ground', 'It stays in place', 'It goes sideways'], a: 1, why: { s: '水往低處流。', f: '受地心引力影響,水總是由高處往低處流。', en: 'Water flows toward lower ground.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '兩個連在一起的容器裝水,水面會?', f: '兩個底部相通的容器裝水靜止後,水面高度會?' , en: 'Two connected containers hold water — what happens to the water surfaces?' }, o: ['一樣高', '左邊高', '右邊高', '隨便'], oen: ['They\'re the same height', 'The left is higher', 'The right is higher', 'It\'s random'], a: 0, why: { s: '連通管的水面一樣高。', f: '連通管原理:底部相通的容器靜止時,各管水面高度相同。', en: 'In connected vessels, the water surfaces are the same height.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '茶壺的壺嘴和壺身水面?', f: '茶壺裝水靜止時,壺嘴裡的水面和壺身裡的水面?' , en: 'What about the water levels in a teapot\'s spout and its body?' }, o: ['一樣高', '壺嘴高', '壺身高', '看壺大小'], oen: ['The same height', 'The spout is higher', 'The body is higher', 'Depends on the pot\'s size'], a: 0, why: { s: '壺嘴和壺身相通,水面一樣高。', f: '茶壺是連通管的應用,壺嘴與壺身水面等高。', en: 'The spout and body are connected, so the water surfaces are the same height.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '哪一個不是連通管的應用?', f: '下列何者「不是」連通管原理的應用?' , en: 'Which of these is NOT an application of connected vessels?' }, o: ['茶壺', '水塔供水', '水位計', '電風扇'], oen: ['A teapot', 'Water tower supply', 'A water level gauge', 'An electric fan'], a: 3, why: { s: '電風扇跟水沒關係。', f: '茶壺、水塔、鍋爐水位計都利用連通管;電風扇與水無關。', en: 'An electric fan has nothing to do with water.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '水塔為什麼要蓋在高處?', f: '住家的水塔通常放在屋頂高處,原因是?' , en: 'Why is a water tower built up high?' }, o: ['讓水往低處流到各樓層', '比較好看', '怕被偷', '方便曬太陽'], oen: ['So water flows down to each floor on its own', 'It looks nicer', 'To prevent theft', 'For sun exposure'], a: 0, why: { s: '水塔高,水才會自己流下來。', f: '利用水往低處流與連通管原理,高處水塔的水能流到較低的水龍頭。', en: 'A tall water tower lets water flow down on its own.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '連通管裡的水面高度和管子粗細有關嗎?', f: '連通管中各管的水面高度是否會因管子粗細不同而改變?' , en: 'Does the water level in connected vessels depend on the pipe\'s width?' }, o: ['沒關係,一樣高', '粗的高', '細的高', '粗的低'], oen: ['No, it\'s the same height regardless', 'The wider one is higher', 'The narrower one is higher', 'The wider one is lower'], a: 0, why: { s: '不管粗細,水面一樣高。', f: '連通管靜止時水面等高,與管徑粗細、形狀無關。', en: 'Regardless of width, the water level is the same.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '用軟管把高處水箱的水引到低處,這叫?', f: '利用軟管將高處容器的水越過邊緣引到低處,這種現象稱為?' , en: 'Using a soft tube to draw water from a high tank down to a lower spot — what\'s this called?' }, o: ['虹吸現象', '毛細現象', '蒸發現象', '溶解現象'], oen: ['Siphoning', 'Capillary action', 'Evaporation', 'Dissolving'], a: 0, why: { s: '這是虹吸。', f: '虹吸現象:水先越過高點,再流到比水面低的出口。', en: 'This is siphoning.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '虹吸要成功,出水口要?', f: '虹吸現象要持續進行,出水口必須?' , en: 'For a siphon to work, where must the outlet be?' }, o: ['比水面低', '比水面高', '和水面一樣高', '在水裡'], oen: ['Lower than the water surface', 'Higher than the water surface', 'The same height as the water surface', 'Underwater'], a: 0, why: { s: '出水口要比水面低。', f: '出水口低於容器水面,水才會持續流出。', en: 'The outlet must be lower than the water surface.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '虹吸開始前管子裡要?', f: '要讓虹吸現象開始,軟管內必須先?' , en: 'Before a siphon starts, what must be true of the tube?' }, o: ['裝滿水', '是空的', '綁起來', '加熱'], oen: ['It must be full of water', 'It must be empty', 'It must be tied up', 'It must be heated'], a: 0, why: { s: '管子先裝滿水。', f: '管內先充滿水(排掉空氣),放到低處水才會自動流。', en: 'The tube must first be filled with water.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '虹吸時水流到什麼時候會停?', f: '虹吸現象進行中,水會流到什麼時候停止?' , en: 'When does the water flow stop during siphoning?' }, o: ['容器水面低於出水口', '水變熱', '管子變長', '永遠不停'], oen: ['When the container\'s water level drops below the outlet', 'When the water gets hot', 'When the tube gets longer', 'It never stops'], a: 0, why: { s: '水面低於出水口就停了。', f: '當容器內水面降到與出水口同高或更低,虹吸就停止。', en: 'It stops once the water level drops below the outlet.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '用裝滿水的軟管,把水族箱的水引到地上的水桶,這是利用?', f: '用裝滿水的軟管,把水族箱的髒水引到地上的水桶,利用的是?' , en: 'A tube filled with water carries aquarium water down to a bucket on the floor. What is this using?' }, o: ['虹吸現象', '毛細現象', '熱脹冷縮', '浮力'], oen: ['Siphoning', 'Capillary action', 'Thermal expansion and contraction', 'Buoyancy'], a: 0, why: { s: '用虹吸換水。', f: '水族箱換水是虹吸的常見應用。', en: 'Water changes use siphoning.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '虹吸出水口放得越低,水流?', f: '其他條件相同時,虹吸的出水口放得越低,水流會?' , en: 'The lower the siphon\'s outlet is placed, the water flow becomes?' }, o: ['越快', '越慢', '一樣', '停止'], oen: ['Faster', 'Slower', 'The same', 'It stops'], a: 0, why: { s: '出口越低流越快。', f: '出水口與水面高度差越大,虹吸水流越快。', en: 'The lower the outlet, the faster the flow.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '哪一個是虹吸的應用?', f: '下列何者是虹吸現象的應用?' , en: 'Which of these is an application of siphoning?' }, o: ['馬桶沖水', '茶壺倒水', '毛巾吸水', '水塔供水'], oen: ['Toilet flushing', 'Pouring from a teapot', 'A towel absorbing water', 'Water tower supply'], a: 0, why: { s: '馬桶用虹吸把水吸走。', f: '馬桶的彎管利用虹吸把水和污物一次抽走。', en: 'A toilet uses siphoning to flush water away.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '紙巾的一角碰到水,水會自己慢慢往上爬,這叫?', f: '紙巾的一角碰到水,水會沿著紙巾慢慢往上移動,這種現象稱為?' , en: 'One corner of a paper towel touches water, and the water slowly climbs up by itself. What is this called?' }, o: ['毛細現象', '虹吸現象', '蒸發', '凝結'], oen: ['Capillary action', 'Siphoning', 'Evaporation', 'Condensation'], a: 0, why: { s: '這是毛細現象。', f: '毛細現象:水沿著細小的縫隙移動,可以往上爬。', en: 'This is capillary action.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '哪一種材料最容易發生毛細現象?', f: '下列哪一種材料最容易讓水發生毛細現象?' , en: 'Which material shows capillary action most easily?' }, o: ['紙巾', '玻璃片', '塑膠板', '鐵片'], oen: ['Paper towel', 'A glass sheet', 'A plastic sheet', 'An iron sheet'], a: 0, why: { s: '紙巾縫隙多,水會爬上去。', f: '有細小孔隙的材料(紙巾、棉布)容易發生毛細現象。', en: 'Paper towel has lots of tiny gaps, so water climbs up it.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '酒精燈的燈芯是利用?', f: '酒精燈的燈芯能把酒精一直送到火焰處,利用的是?' , en: 'What does an alcohol lamp\'s wick rely on?' }, o: ['毛細現象', '虹吸現象', '浮力', '對流'], oen: ['Capillary action', 'Siphoning', 'Buoyancy', 'Convection'], a: 0, why: { s: '燈芯靠毛細吸酒精。', f: '棉線燈芯的細縫讓酒精沿著往上爬。', en: 'The wick draws up alcohol through capillary action.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '毛筆沾墨汁能吸很多墨,是因為?', f: '毛筆能吸住很多墨汁,主要是因為?' , en: 'Why can a writing brush hold so much ink?' }, o: ['墨汁會進到筆毛間的小縫隙', '筆毛會把墨汁溶解', '墨汁碰到筆毛會變重', '筆桿裡面是空心的'], oen: ['Ink moves into the tiny gaps between the bristles', 'The bristles dissolve the ink', 'Ink gets heavier when it touches the bristles', 'The handle is hollow'], a: 0, why: { s: '筆毛縫隙吸墨。', f: '毛筆的細毛之間縫隙很小,墨汁靠毛細現象被吸住。', en: 'The tiny gaps between the bristles draw in the ink — this is capillary action.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '植物的水怎麼從根到葉子?', f: '植物體內的水分能從根部往上送到葉子,和哪一種現象有關?' , en: 'How does water in a plant travel from the roots to the leaves?' }, o: ['毛細現象', '虹吸現象', '溶解', '燃燒'], oen: ['Capillary action', 'Siphoning', 'Dissolving', 'Combustion'], a: 0, why: { s: '水沿著細管往上爬。', f: '植物導管很細,水靠毛細現象與蒸散作用往上輸送。', en: 'Water climbs up through narrow tubes.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '把兩張紙巾放進水裡,哪張水爬得高?', f: '把一張直立、一張捲成細管的紙巾同時放進水,水會?' , en: 'Put two paper towels in water — which one does the water climb higher on?' }, o: ['都會往上爬', '只有直立的爬', '只有捲的爬', '都不會'], oen: ['Both climb up', 'Only the upright one climbs', 'Only the rolled-up one climbs', 'Neither climbs'], a: 0, why: { s: '都會爬上去。', f: '只要有細縫,水都會因毛細現象往上移動。', en: 'Both will climb up.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '縫隙越細,毛細現象讓水爬得?', f: '毛細管越細,水面上升的高度會?' , en: 'The finer the gap, the higher capillary action lets water climb?' }, o: ['越高', '越低', '一樣', '不會上升'], oen: ['Higher', 'Lower', 'The same', 'It won\'t climb at all'], a: 0, why: { s: '越細爬越高。', f: '毛細管越細,水上升得越高。', en: 'Finer gaps let it climb higher.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '哪一個不是毛細現象?', f: '下列何者「不是」毛細現象?' , en: 'Which of these is NOT capillary action?' }, o: ['用軟管把魚缸水吸出來', '毛巾吸水', '方糖吸咖啡', '土壤把水吸上來'], oen: ['Using a soft tube to draw water out of a fish tank', 'A towel absorbing water', 'A sugar cube absorbing coffee', 'Soil drawing up water'], a: 0, why: { s: '吸魚缸水是虹吸。', f: '軟管抽水是虹吸;其他是水沿縫隙移動的毛細現象。', en: 'Drawing water out of a fish tank with a tube is siphoning.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '下雨後土壤裡的水會往上?', f: '乾燥的土壤放在淺水盤中,一段時間後土壤上層會變濕,這是?' , en: 'After it rains, water in the soil moves in which direction?' }, o: ['毛細現象', '虹吸現象', '蒸發', '下雨'], oen: ['Capillary action', 'Siphoning', 'Evaporation', 'Rain'], a: 0, why: { s: '土壤縫隙把水吸上來。', f: '土壤顆粒間有細縫,水靠毛細現象往上移動。', en: 'Gaps in the soil draw the water upward.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '水面上的水黽為什麼不會沉?', f: '水黽能站在水面上不下沉,主要因為水有?' , en: 'Why doesn\'t a water strider sink on the water\'s surface?' }, o: ['表面張力', '浮力最大', '很硬', '很冷'], oen: ['Surface tension', 'Maximum buoyancy', 'It\'s very hard', 'It\'s very cold'], a: 0, why: { s: '水面像有一層薄膜。', f: '水的表面張力像一層薄膜,能撐住很輕的水黽。', en: 'The water\'s surface is like a thin film.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '杯子裝水裝到滿出邊緣一點卻不溢,是?', f: '水杯裝滿後水面可以略高於杯口而不溢出,是因為?' , en: 'Why can a cup be filled slightly above its rim without overflowing?' }, o: ['表面張力', '水很黏', '杯子會吸水', '空氣壓住'], oen: ['Surface tension', 'The water is sticky', 'The cup absorbs water', 'Air pressure holds it down'], a: 0, why: { s: '表面張力撐住水。', f: '水分子互相拉住,形成表面張力。', en: 'Surface tension holds the water up.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '水滴在葉子上圓圓的,是因為?', f: '水滴在葉面上會縮成圓球狀,主要原因是?' , en: 'Why does a water droplet on a leaf form a round shape?' }, o: ['表面張力', '葉子很滑', '水很重', '風吹'], oen: ['Surface tension', 'The leaf is slippery', 'The water is heavy', 'The wind'], a: 0, why: { s: '表面張力讓水滴變圓。', f: '表面張力讓水滴盡量縮成球形。', en: 'Surface tension pulls the droplet into a round shape.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '在水裡加洗碗精,表面張力會?', f: '在水中加入洗碗精後,水的表面張力會?' , en: 'What happens to surface tension when you add dish soap to water?' }, o: ['變小', '變大', '不變', '消失變冰'], oen: ['It decreases', 'It increases', 'It stays the same', 'It disappears and turns to ice'], a: 0, why: { s: '洗碗精讓表面張力變小。', f: '清潔劑會降低水的表面張力,所以水黽會沉、泡泡能形成。', en: 'Dish soap decreases the surface tension.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '把迴紋針輕輕放在水面能浮,是靠?', f: '小心把迴紋針平放在水面上,它能浮著是因為?' , en: 'What lets a paper clip float when gently placed on the water\'s surface?' }, o: ['表面張力', '迴紋針比水輕', '水很深', '磁力'], oen: ['Surface tension', 'The paper clip is lighter than water', 'The water is deep', 'Magnetism'], a: 0, why: { s: '表面張力撐住。', f: '迴紋針比水重,但表面張力能撐住它。', en: 'Surface tension holds it up.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '水滿的杯子放入硬幣,水面?', f: '裝滿水的杯子慢慢放入幾枚硬幣,水面會?' , en: 'Drop coins into a full cup of water — what happens to the water\'s surface?' }, o: ['先鼓起才溢出', '馬上溢出', '下降', '不變'], oen: ['It bulges up before overflowing', 'It overflows immediately', 'It goes down', 'No change'], a: 0, why: { s: '水面會鼓起一下。', f: '表面張力讓水面先鼓起,超過極限才溢出。', en: 'The surface bulges up for a while first.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '水管上端和下端誰的水壓大?', f: '裝滿水的直立水管,底部的水壓比上端?' , en: 'Which has greater water pressure, the top or bottom of a water pipe?' }, o: ['大', '小', '一樣', '沒有水壓'], oen: ['Greater', 'Smaller', 'The same', 'No water pressure'], a: 0, why: { s: '越深壓力越大。', f: '水越深,上方的水越多,水壓越大。', en: 'The deeper it is, the greater the pressure.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '水桶側面戳三個洞,哪個噴最遠?', f: '水桶側面上、中、下各戳一個洞,哪個洞的水噴得最遠?' , en: 'Poke three holes in the side of a bucket — which one sprays water the farthest?' }, o: ['最下面的', '最上面的', '中間的', '都一樣'], oen: ['The bottom one', 'The top one', 'The middle one', 'All the same'], a: 0, why: { s: '最下面噴最遠。', f: '越深處水壓越大,噴出的水越遠。', en: 'The bottom one sprays the farthest.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '水塔越高,水龍頭的水?', f: '水塔放得越高,樓下水龍頭流出的水會?' , en: 'The higher a water tower, the water from the tap becomes?' }, o: ['越強', '越弱', '一樣', '流不出來'], oen: ['Stronger', 'Weaker', 'The same', 'It won\'t flow out at all'], a: 0, why: { s: '水塔越高水越強。', f: '高度差越大水壓越大,水流越強。', en: 'The higher the tower, the stronger the flow.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '潛水越深耳朵越痛,是因為?', f: '潛水時越往深處,耳朵越不舒服,原因是?' , en: 'Why do your ears hurt more the deeper you dive?' }, o: ['水壓越大', '水越冷', '水越鹹', '光線越少'], oen: ['Water pressure increases with depth', 'The water gets colder', 'The water gets saltier', 'There\'s less light'], a: 0, why: { s: '越深水壓越大。', f: '水深增加,水壓變大,壓在耳膜上。', en: 'The deeper it is, the greater the water pressure.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '水壩的牆為什麼下面比較厚?', f: '水壩的壩體通常下面比上面厚,原因是?' , en: 'Why is a dam\'s wall thicker at the bottom?' }, o: ['下面水壓大', '下面比較冷', '方便走路', '比較好看'], oen: ['Water pressure is greatest at the bottom', 'It\'s colder at the bottom', 'For easier walking', 'It looks nicer'], a: 0, why: { s: '下面水壓最大。', f: '壩底承受最大的水壓,所以做得最厚。', en: 'Water pressure is greatest at the bottom.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '水會不會被壓縮?', f: '用力壓針筒裡的水,水的體積會?' , en: 'Can water be compressed?' }, o: ['幾乎不變', '變小很多', '變大', '變成冰'], oen: ['Barely at all', 'It shrinks a lot', 'It expands', 'It turns to ice'], a: 0, why: { s: '水幾乎壓不縮。', f: '液體幾乎不能被壓縮,所以能用來傳送力量。', en: 'Water can barely be compressed at all.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '裝水的針筒推一邊,另一邊會?', f: '兩支針筒用水管連接並裝滿水,推其中一支,另一支會?' , en: 'Two syringes filled with water are connected — push one, and the other will?' }, o: ['被推出來', '不動', '縮進去', '裂開'], oen: ['Get pushed out', 'Not move', 'Retract', 'Crack'], a: 0, why: { s: '另一支會被推出來。', f: '水不能壓縮,壓力會傳到另一端。', en: 'The other one gets pushed out.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '挖土機的手臂靠什麼推動?', f: '挖土機、千斤頂能舉起很重的東西,主要是利用?' , en: 'What powers the arm of an excavator?' }, o: ['液壓', '虹吸', '毛細', '浮力'], oen: ['Hydraulic pressure', 'Siphoning', 'Capillary action', 'Buoyancy'], a: 0, why: { s: '用液壓。', f: '液體不可壓縮,能把壓力傳到遠處推動機械。', en: 'It uses hydraulic pressure.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '水面靜止時是什麼形狀?', f: '不管容器怎麼斜,靜止的水面總是?' , en: 'What shape is still water\'s surface?' }, o: ['水平的', '斜的', '彎的', '隨容器'], oen: ['Flat and level', 'Slanted', 'Curved', 'Depends on the container'], a: 0, why: { s: '水面永遠是平的。', f: '靜止的水面保持水平,不隨容器傾斜。', en: 'A still water surface is always flat and level.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '水平儀裡的氣泡在中間表示?', f: '水平儀的氣泡停在正中間,代表?' , en: 'What does it mean when a spirit level\'s bubble sits in the middle?' }, o: ['桌面是平的', '桌面斜了', '水太多', '有風'], oen: ['The surface is level', 'The surface is tilted', 'There\'s too much water', 'There\'s wind'], a: 0, why: { s: '氣泡在中間就是平的。', f: '水平儀利用水面保持水平的原理檢查平整度。', en: 'The bubble in the middle means it\'s level.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '用透明水管量兩處是否等高,是?', f: '工人用一條裝水的透明軟管量兩邊牆是否一樣高,利用?' , en: 'Using a clear water tube to measure whether two points are the same height — what principle is this?' }, o: ['連通管原理', '虹吸現象', '毛細現象', '表面張力'], oen: ['Connected vessels', 'Siphoning', 'Capillary action', 'Surface tension'], a: 0, why: { s: '連通管兩端水面一樣高。', f: '軟管兩端水面等高,可以在遠處量水平。', en: 'The water level at both ends of connected vessels is the same.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '噴水池的水為什麼能噴那麼高?', f: '高處水源接到噴水池,水柱能噴得高,是因為?' , en: 'Why can a fountain shoot water so high?' }, o: ['水源在高處水壓大', '水很熱', '風吹', '水很輕'], oen: ['The water source is high up, giving high pressure', 'The water is hot', 'The wind blows it', 'The water is light'], a: 0, why: { s: '水源越高噴越高。', f: '連通管原理:水柱最高可接近水源的高度。', en: 'The higher the source, the higher it can spray.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '水從高處流下能推動?', f: '水從高處流下的力量可以推動?' , en: 'What can water flowing down from a height drive?' }, o: ['水車', '太陽', '月亮', '風箏'], oen: ['A waterwheel', 'The sun', 'The moon', 'A kite'], a: 0, why: { s: '可以推水車。', f: '水往低處流的能量能推動水車、水力發電。', en: 'It can drive a waterwheel.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '水力發電是利用?', f: '水力發電廠利用水的什麼來發電?' , en: 'What does hydroelectric power make use of?' }, o: ['從高處流下的力量', '水的味道', '水的顏色', '水的溫度'], oen: ['The force of water flowing down from a height', 'The taste of water', 'The colour of water', 'The temperature of water'], a: 0, why: { s: '水往下流的力量。', f: '水位差產生的水流推動渦輪發電。', en: 'The force of water flowing downhill.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '軟管吸水時如果管子中間有空氣?', f: '虹吸時軟管中間有一段空氣,會怎麼樣?' , en: 'What happens if there\'s a pocket of air in the middle of the tube during siphoning?' }, o: ['水流可能中斷', '流更快', '沒差', '變熱'], oen: ['The water flow may break', 'It flows faster', 'It makes no difference', 'It gets hot'], a: 0, why: { s: '有空氣水會斷。', f: '空氣進入管內會讓水柱斷開,虹吸停止。', en: 'Air in the tube can break the water column and stop the siphon.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '虹吸能不能把水吸到比水面高的地方一直流?', f: '虹吸能否讓水持續流到比原水面更高的出口?' , en: 'Can a siphon make water flow continuously to a point higher than the original water surface?' }, o: ['不能', '可以', '要看管子顏色', '要看水溫'], oen: ['No', 'Yes', 'Depends on the tube\'s colour', 'Depends on the water temperature'], a: 0, why: { s: '不能,出口一定要低。', f: '出口高於水面時水不會持續流出。', en: 'No — the outlet must always be lower.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '哪一個是「水往低處流」的應用?', f: '下列何者是利用「水往低處流」的設計?' , en: 'Which of these is an application of \'water flowing to lower ground\'?' }, o: ['屋頂的排水管', '電燈', '時鐘', '磁鐵'], oen: ['A roof drainpipe', 'A light bulb', 'A clock', 'A magnet'], a: 0, why: { s: '排水管把雨水導到低處。', f: '排水管、水溝都利用水往低處流。', en: 'A drainpipe channels rainwater to a lower spot.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '紙巾一端泡水,另一端放空杯,過一陣子?', f: '把紙巾一端放進裝水的杯子,另一端放進空杯,一段時間後?' , en: 'One end of a paper towel is soaked in water, the other end in an empty cup — what happens after a while?' }, o: ['空杯出現水', '紙巾變乾', '水杯水變多', '沒變化'], oen: ['Water appears in the empty cup', 'The paper towel dries out', 'The water cup has more water', 'No change'], a: 0, why: { s: '水會爬過去。', f: '毛細現象讓水沿紙巾移動到另一杯。', en: 'The water climbs across.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '哪一種土壤毛細現象最明顯?', f: '顆粒越細的土壤,毛細現象讓水上升得?' , en: 'In which kind of soil is capillary action most noticeable?' }, o: ['越高', '越低', '一樣', '不會上升'], oen: ['Higher', 'Lower', 'The same', 'It won\'t rise at all'], a: 0, why: { s: '顆粒細,縫隙小,爬得高。', f: '縫隙越細,水上升越高。', en: 'Finer particles mean smaller gaps, so water climbs higher.' } },
    { cr: '4b3', engine: 'quiz', sec: 20, q: { s: '漏斗裡的水一次倒太多會?', f: '水倒進漏斗太快時,水流不下去,原因是?' , en: 'What happens if you pour water into a funnel too fast all at once?' }, o: ['瓶內空氣出不來', '水太重', '漏斗太小', '水太冷'], oen: ['Air inside the bottle can\'t escape', 'The water is too heavy', 'The funnel is too small', 'The water is too cold'], a: 0, why: { s: '空氣被水堵住。', f: '瓶內空氣要出來水才進得去,所以要慢慢倒。', en: 'The air gets trapped by the water.' } },
  ]
},

/* ══ 2 ══ 指南溪石頭鑑定所 ══════════════════════════ 自然·地球科學 ══ */
{
  id: 'rock',
  tag: '自然科學', tagEn: 'Science',   /* ★ v1.10.4 老師:關卡卡片左上角科目小標籤 */
  icon: '🪨',
  color: '#a9834b',
  subject: '自然 · 地球科學', subjectEn: 'Science · Earth',
  name: { s: '石頭鑑定王', f: '指南溪石頭鑑定王', en: 'Rock Expert' },   /* ★ v1.7.0 老師:關卡名稱重新設計得更活潑(原 s「指南溪石頭」f「指南溪石頭鑑定所」) */
  diff: 3,
  skills: ['觀察', '分類'], skillsEn: ['Observe', 'Sort'],
  thumb: '景美溪河堤(精美版).png',
  bgm: 'bgm-taiwan-boss-yushan',   /* ★ v1.30.0 老師需求:15 款各換不同戰鬥曲,依文化適宜性挑選—台灣岩石地質(玉山/澎湖/金門)配玉山戰鬥BGM(原 bgm-taiwan-cutscene) */   /* ★ v1.3.0 遊戲中 BGM(index.html 的 <audio id>,沿用主程式既有曲) */
  amb: '泡泡升起.gif',   /* ★ v1.3.0 題卡橫幅上的環境動態 GIF(沿用主程式素材,已驗 200) */
  story: {
    s: '在指南溪撿到好多石頭,它們是怎麼形成的?',
    f: '指南溪的溪床上散落著各式各樣的石頭。每一顆都記錄著一段地球的歷史 —— 從外觀與紋理判斷它的身世。',
    en: 'So many rocks in Zhinan Creek! How were they made?'   /* ★ v1.11.0 英文版 */
  },
  goal: {
    s: '看石頭的樣子,分出三種岩石。',
    f: '由岩石的外觀特徵判斷成因,認識火成岩／沉積岩／變質岩三大類,並知道木柵一帶主要屬於哪一類。',
    en: 'Look at a rock and sort it into three rock types.'   /* ★ v1.11.0 英文版 */
  },
  how: {
    s: '看石頭的描述,點出它是哪一類。',
    f: '每張鑑定卡描述一顆石頭的顏色、顆粒、紋理與產地,請在時限內判斷它的分類;答錯會說明關鍵線索在哪一句。',
    en: 'Read the rock card and tap its type.'   /* ★ v1.11.0 英文版 */
  },
  engine: 'sort',
  pick: 15,   /* ★ v1.29.0 戰鬥模式:每局抽 15 題(KO=答對 10,留 5 題容錯)(原 pick:12) ｜ ★ v1.7.0 題庫擴充後每局隨機抽 12 題(每次玩到的不同) */
  time: 14,
  bins: [
    { id: 'ig',  n: '火成岩', nen: 'Igneous', e: '🌋', pic: 'rock_bin_ig' },
    { id: 'sed', n: '沉積岩', nen: 'Sedimentary', e: '🏖', pic: 'rock_bin_sed' },
    { id: 'met', n: '變質岩', nen: 'Metamorphic', e: '💎', pic: 'rock_bin_met' }
  ],
  items: [
    /* ★ v1.9.0 老師裁定「丙・各關 +50」:以下 51 題為「科學小博士」選擇題(engine:'quiz' 每題覆寫引擎,與分類題同局交錯出現),題圖全部沿用本關既有 r01~r12 圖 */
    { engine: 'quiz', sec: 20, pic: 'rock_r01', q: { s: '砂岩是怎麼形成的?', f: '砂岩的形成過程是?' , en: 'How does sandstone form?' }, o: ['砂粒堆積壓實', '岩漿冷卻', '高溫高壓變化', '火山噴發'], oen: ['Sand grains settling and being compacted', 'Magma cooling', 'Transformation under high heat and pressure', 'Volcanic eruption'], a: 0,
      why: { s: '一粒一粒的砂被壓得緊緊的。', f: '河流把砂粒帶到河口或海底,一層一層堆積,經過很長時間被壓實、膠結成砂岩,屬於沉積岩。', en: 'Rivers carry sand grains to a river mouth or seabed, where they pile up layer by layer and are compacted and cemented into sandstone over a long time — a sedimentary rock.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r01', q: { s: '砂岩用手摸起來像什麼?', f: '砂岩的觸感最接近?' , en: 'What does sandstone feel like to the touch?' }, o: ['做成透明的玻璃', '砂紙', '做成洗手的肥皂', '海綿'], oen: ['Like clear glass', 'Like sandpaper', 'Like hand soap', 'Like a sponge'], a: 1,
      why: { s: '粗粗的,因為裡面都是砂粒。', f: '砂岩由砂粒組成,表面粗糙;這是野外辨認砂岩最簡單的方法。', en: 'Sandstone is made of sand grains, so its surface feels rough — the simplest way to identify it in the field.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r01', q: { s: '砂岩放到水裡會怎樣?', f: '砂岩通常有什麼特性?' , en: 'What happens if you put sandstone in water?' }, o: ['會慢慢吸水', '會溶化', '會浮起來', '完全不吸水'], oen: ['It slowly absorbs water', 'It dissolves', 'It floats', 'It absorbs no water at all'], a: 0,
      why: { s: '砂粒間有小縫隙會吸水。', f: '砂岩顆粒之間有孔隙,能儲存水,所以砂岩層常常是地下水的「水庫」。', en: 'There are tiny gaps between sandstone\'s grains that can store water, which is why sandstone layers are often natural groundwater reservoirs.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r01', q: { s: '指南溪裡的砂岩為什麼邊角圓圓的?', f: '溪裡的石頭大多圓滑,是因為?' , en: 'Why are the sandstone rocks in Zhinan Creek so rounded at the edges?' }, o: ['被太陽曬的', '被動物咬的', '被水沖磨過', '本來就是圓的'], oen: ['Sun-dried', 'Bitten by animals', 'Worn smooth by water', 'They were always round'], a: 2,
      why: { s: '石頭在水裡滾來滾去磨圓了。', f: '流水搬運石頭時互相碰撞磨擦,尖角慢慢磨掉,離上游越遠的石頭越圓,這叫「磨圓」。', en: 'As flowing water carries rocks along, they knock and rub against each other, gradually wearing away sharp edges — the farther from upstream, the rounder the rocks get, a process called \'rounding.\'' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r02', q: { s: '頁岩為什麼可以一片一片剝開?', f: '頁岩呈薄片狀的原因是?' , en: 'Why can shale be peeled apart sheet by sheet?' }, o: ['岩漿一層層流出', '被風吹裂', '泥土一層層堆積', '被人切的'], oen: ['Layers of lava flowing out', 'Cracked apart by wind', 'Layers of mud settling one on another', 'Cut by people'], a: 2,
      why: { s: '它是一層一層泥巴壓成的。', f: '頁岩由很細的泥、黏土一層層沉積壓實而成,層與層之間容易分開,所以像書頁。', en: 'Shale forms from very fine mud and clay settling layer by layer and compacting — the layers separate easily, giving it a book-page-like structure.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r02', q: { s: '頁岩的顆粒比砂岩?', f: '頁岩和砂岩比較,顆粒大小?' , en: 'How do shale\'s grains compare to sandstone\'s?' }, o: ['沒有顆粒', '更粗大', '一樣大', '更細小'], oen: ['Shale has no grains', 'Coarser', 'The same size', 'Finer'], a: 3,
      why: { s: '頁岩是泥巴做的,顆粒很細。', f: '沉積岩依顆粒大小分:礫岩(最粗)→砂岩→頁岩(最細),顆粒越細代表沉積時水流越平靜。', en: 'Sedimentary rocks are ranked by grain size: conglomerate (coarsest) → sandstone → shale (finest); the finer the grains, the calmer the water was when they settled.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r02', q: { s: '頁岩裡有時會找到什麼?', f: '細緻的頁岩層裡常可以發現?' , en: 'What is sometimes found inside shale?' }, o: ['金塊', '化石', '鑽石', '磁鐵'], oen: ['Gold nuggets', 'Fossils', 'Diamonds', 'Magnets'], a: 1,
      why: { s: '泥巴裡埋到的生物會變化石。', f: '頁岩沉積在平靜的水底,生物遺骸容易被泥完整包住,是最常發現化石的岩石之一。', en: 'Shale settles in calm water at the bottom, so remains of living things easily get completely enveloped by mud — one of the rocks where fossils are found most often.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r03', q: { s: '玄武岩上的小洞是怎麼來的?', f: '玄武岩表面的氣孔是怎麼形成的?' , en: 'How do the tiny holes on basalt form?' }, o: ['被蟲咬的', '人工鑽的', '被水滴穿的', '岩漿裡的氣體跑出來'], oen: ['Bugs bit into it', 'Drilled by people', 'Dripped through by water', 'Gas escaping from the lava'], a: 3,
      why: { s: '岩漿冷卻時氣泡留下的洞。', f: '岩漿噴出地表時壓力變小,裡面的氣體像汽水開瓶一樣冒泡,岩漿冷卻後泡泡就留成氣孔。', en: 'When lava erupts onto the surface, pressure drops and the gas inside bubbles out, like opening a soda bottle — once the lava cools, the bubbles remain as holes.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r03', q: { s: '玄武岩是在哪裡冷卻形成的?', f: '玄武岩屬於哪一種火成岩?' , en: 'Where does basalt cool to form?' }, o: ['地底深處慢慢冷卻', '海水裡沉積', '高山上風化', '地表噴發後快速冷卻'], oen: ['Slowly, deep underground', 'Deposited in seawater', 'Weathered on high mountains', 'Rapidly, after erupting onto the surface'], a: 3,
      why: { s: '岩漿噴到地面很快就冷了。', f: '玄武岩是「噴出岩」,岩漿流到地表快速冷卻,結晶來不及長大,所以顆粒很細、顏色深。', en: 'Basalt is an \'extrusive\' rock — lava flowing onto the surface cools quickly, so crystals have no time to grow, leaving it fine-grained and dark-coloured.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r03', q: { s: '台灣哪裡看得到很多玄武岩?', f: '台灣以玄武岩地形聞名的地方是?' , en: 'Where in Taiwan can you see a lot of basalt?' }, o: ['日月潭', '澎湖', '墾丁', '阿里山'], oen: ['Sun Moon Lake', 'Penghu', 'Kenting', 'Alishan'], a: 1,
      why: { s: '澎湖的柱狀玄武岩很有名。', f: '澎湖群島幾乎都是玄武岩,岩漿冷卻收縮形成一根根六角形的「柱狀節理」。', en: 'Penghu\'s columnar basalt is famous — the Penghu Islands are almost entirely basalt, formed into hexagonal columns when the lava cooled and contracted.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r04', q: { s: '大理岩是哪一種岩石變來的?', f: '大理岩的「原岩」是?' , en: 'What rock does marble transform from?' }, o: ['石灰岩', '花崗岩', '砂岩', '頁岩'], oen: ['Limestone', 'Granite', 'Sandstone', 'Shale'], a: 0,
      why: { s: '石灰岩被高溫高壓變成大理岩。', f: '石灰岩埋到地底受高溫高壓,重新結晶就變成大理岩,屬於變質岩;花蓮太魯閣的大理岩就是這樣來的。', en: 'Limestone recrystallises into marble under high heat and pressure — a metamorphic rock; Taroko Gorge\'s marble in Hualien formed this way.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r04', q: { s: '大理岩滴到醋會怎樣?', f: '在大理岩上滴一滴醋,會?' , en: 'What happens if you drip vinegar on marble?' }, o: ['沒反應', '冒小泡泡', '著火', '變黑'], oen: ['No reaction', 'It fizzes a little', 'It catches fire', 'It turns black'], a: 1,
      why: { s: '會嘶嘶冒泡。', f: '大理岩主要成分是碳酸鈣,遇到酸會產生二氧化碳氣泡;酸雨也會慢慢腐蝕大理石雕像。', en: 'Marble\'s main component is calcium carbonate, which produces carbon dioxide bubbles when it meets an acid — acid rain also slowly erodes marble statues.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r04', q: { s: '大理岩常被拿來做什麼?', f: '大理岩最常見的用途是?' , en: 'What is marble commonly used for?' }, o: ['肥料', '地板和雕像', '寫字的筆', '當燒火的燃料'], oen: ['Fertiliser', 'Flooring and statues', 'Writing pens', 'Fuel for fires'], a: 1,
      why: { s: '亮亮的大理石地板。', f: '大理岩質地細、可磨得很光滑,常用來做建築石材和雕刻;台灣的大理岩產在花蓮。', en: 'Marble is fine-grained and can be polished to a high shine, so it\'s often used as building stone and for carving — Taiwan\'s marble comes from Hualien.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r05', q: { s: '片麻岩的條紋是怎麼來的?', f: '片麻岩黑白相間的條紋是怎麼形成的?' , en: 'How do gneiss\'s stripes form?' }, o: ['小蟲慢慢鑽出來的', '河水一直沖出來的', '古人用顏料畫上去的', '地底高溫高壓擠出來的'], oen: ['Slowly bored out by insects', 'Carved out by river water', 'Painted on by ancient people', 'Squeezed out by high heat and pressure underground'], a: 3,
      why: { s: '被地底的力量擠出條紋。', f: '岩石埋在地下受到擠壓和高溫,礦物重新排列成一層一層的「葉理」,這是變質岩的特徵。', en: 'When rock is buried and subjected to pressure and high heat, minerals rearrange into layered \'foliation\' — a defining feature of metamorphic rock.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r05', q: { s: '片麻岩的條紋為什麼是彎的?', f: '片麻岩的條紋常常彎曲,代表?' , en: 'Why are gneiss\'s stripes wavy?' }, o: ['是流水造成的', '岩石曾被擠壓變形', '本來就這樣', '被人折彎'], oen: ['Caused by flowing water', 'The rock was once squeezed and deformed', 'It was always like that', 'Bent by people'], a: 1,
      why: { s: '岩石在地底像麵團一樣被擠彎了。', f: '高溫下岩石會像黏土一樣慢慢變形,地殼擠壓時條紋就跟著彎曲成褶皺。', en: 'Under high heat, rock can slowly deform like clay — when the crust squeezes it, the stripes bend into folds.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r06', q: { s: '花崗岩為什麼顆粒這麼大?', f: '花崗岩的礦物顆粒明顯、粗大,是因為?' , en: 'Why are granite\'s grains so large?' }, o: ['被太陽曬的', '在地底慢慢冷卻', '在地表快速冷卻', '被水泡大'], oen: ['Sun-dried', 'Cooled slowly underground', 'Cooled quickly at the surface', 'Swollen by soaking in water'], a: 1,
      why: { s: '冷得慢,結晶才有時間長大。', f: '花崗岩是「深成岩」,岩漿在地底深處經過很長時間慢慢冷卻,礦物結晶有時間長大。', en: 'Granite is an \'intrusive\' rock — magma cools very slowly deep underground over a long time, giving mineral crystals time to grow large.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r06', q: { s: '花崗岩裡亮亮透明的顆粒是什麼?', f: '花崗岩中透明或灰白的玻璃狀顆粒是?' , en: 'What are the shiny, transparent grains in granite?' }, o: ['鹽', '做成透明的玻璃', '石英', '冰'], oen: ['Salt', 'Clear glass', 'Quartz', 'Ice'], a: 2,
      why: { s: '那是石英。', f: '花崗岩主要由石英(透明)、長石(白或粉紅)、雲母(黑亮薄片)組成。', en: 'Granite is mainly made of quartz (clear), feldspar (white or pink), and mica (shiny black flakes).' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r06', q: { s: '花崗岩常拿來做什麼?', f: '花崗岩的常見用途是?' , en: 'What is granite commonly used for?' }, o: ['做成洗手的肥皂', '做成透明的玻璃', '當燒火的燃料', '蓋房子、做石碑'], oen: ['Making hand soap', 'Making clear glass', 'Fuel for fires', 'Building construction and gravestones'], a: 3,
      why: { s: '又硬又耐磨,很適合蓋房子。', f: '花崗岩堅硬耐風化,常做為地磚、外牆、墓碑,金門就有很多花崗岩。', en: 'Granite is hard and weather-resistant, often used for floor tiles, exterior walls, and gravestones — Kinmen has a lot of granite.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r07', q: { s: '化石是怎麼形成的?', f: '化石形成的過程是?' , en: 'How do fossils form?' }, o: ['石頭自己慢慢長出來的', '生物被泥砂埋住變成石頭', '生物死掉後自己變硬的', '古代動物把石頭刻出來的'], oen: ['Rocks slowly grow on their own', 'Living things get buried in mud and sand and turn to stone', 'Living things harden on their own after death', 'Ancient animals carved them out of rock'], a: 1,
      why: { s: '生物死後被泥砂埋住,很久很久變成石頭。', f: '生物遺骸被沉積物快速掩埋,經過幾百萬年礦物取代了原本的成分,就成為化石。', en: 'When remains of living things are quickly buried by sediment, minerals gradually replace the original material over millions of years, becoming a fossil.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r07', q: { s: '化石通常在哪一種岩石裡?', f: '最常發現化石的岩石種類是?' , en: 'Which kind of rock are fossils usually found in?' }, o: ['火成岩', '三種一樣多', '變質岩', '沉積岩'], oen: ['Igneous rock', 'Equally in all three', 'Metamorphic rock', 'Sedimentary rock'], a: 3,
      why: { s: '沉積岩是泥砂堆的,才埋得住生物。', f: '火成岩太熱會燒掉遺骸,變質岩的高溫高壓會把化石破壞,只有沉積岩能保存化石。', en: 'Igneous rock\'s heat would burn away remains, and metamorphic rock\'s heat and pressure would destroy a fossil — only sedimentary rock can preserve them.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r07', q: { s: '貝殼化石出現在山上,代表什麼?', f: '在高山上找到貝殼化石,說明?' , en: 'Finding a shell fossil on a mountain — what does that show?' }, o: ['貝殼會飛', '有人搬上去的', '這裡以前是海底', '貝殼會爬山'], oen: ['Shells can fly', 'Someone carried it up there', 'This area used to be under the sea', 'Shells can climb mountains'], a: 2,
      why: { s: '這裡以前在海裡!', f: '台灣的山是海底沉積層被地殼運動抬升起來的,所以山上也能找到海洋生物化石。', en: 'Taiwan\'s mountains formed when seabed sediment layers were uplifted by tectonic movement, which is why marine fossils can be found on mountains too.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r07', q: { s: '化石能告訴我們什麼?', f: '研究化石可以知道?' , en: 'What can fossils tell us?' }, o: ['以前住過什麼生物', '石頭的價錢', '明天的天氣', '地震什麼時候來'], oen: ['What creatures used to live here', 'The price of the rock', 'Tomorrow\'s weather', 'When an earthquake will hit'], a: 0,
      why: { s: '知道以前有什麼生物。', f: '化石是地球歷史的紀錄,能告訴我們過去的生物長什麼樣、住在什麼環境。', en: 'Fossils are a record of Earth\'s history — they tell us what past living things looked like and what environment they lived in.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r08', q: { s: '板岩以前拿來做什麼?', f: '台灣原住民常用板岩來?' , en: 'What was slate once used for?' }, o: ['做武器', '當食物', '蓋石板屋', '做衣服'], oen: ['Making weapons', 'As food', 'Building slate houses', 'Making clothing'], a: 2,
      why: { s: '排灣族、魯凱族的石板屋。', f: '板岩容易剝成平整的薄板,排灣族和魯凱族用來蓋石板屋、鋪地和做屋頂。', en: 'Slate splits easily into flat, thin slabs, which the Paiwan and Rukai peoples used to build slate houses, floors, and roofs.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r08', q: { s: '板岩是哪一種岩石變來的?', f: '板岩的原岩是?' , en: 'What rock does slate transform from?' }, o: ['玄武岩', '頁岩', '花崗岩', '石灰岩'], oen: ['Basalt', 'Shale', 'Granite', 'Limestone'], a: 1,
      why: { s: '頁岩被壓得更緊就變板岩。', f: '頁岩受到擠壓和輕微變質變成板岩,更硬、更不容易碎,屬於變質岩。', en: 'Shale under further compression and light metamorphism becomes slate — harder and less prone to crumbling, a metamorphic rock.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r08', q: { s: '板岩摸起來為什麼滑滑的?', f: '板岩表面光滑是因為?' , en: 'Why does slate feel so smooth?' }, o: ['塗了蠟', '礦物排得很整齊', '上面有油', '被水沖過'], oen: ['It\'s coated in wax', 'Its minerals are lined up very neatly', 'There\'s oil on it', 'It\'s been worn by water'], a: 1,
      why: { s: '礦物一片片排得很整齊。', f: '變質作用讓細小的雲母礦物平行排列,剝開的面就很平滑,適合做硯台。', en: 'Metamorphism aligns slate\'s tiny mica minerals in parallel, so the split surface is very smooth — good for making inkstones.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r09', q: { s: '礫岩裡的圓石頭說明了什麼?', f: '礫岩中圓滑的石子告訴我們?' , en: 'What do the round pebbles in conglomerate tell us?' }, o: ['石頭是圓的比較好', '人放進去的', '石頭曾被水搬運磨圓', '是動物的蛋'], oen: ['Round rocks are just better', 'Someone put them in there', 'The rocks were once carried and rounded by water', 'They\'re animal eggs'], a: 2,
      why: { s: '圓石頭是被水滾圓的。', f: '礫岩由被流水磨圓的礫石和砂泥膠結而成,代表這裡以前是河床或海邊。', en: 'Conglomerate is made of pebbles rounded by flowing water, cemented together with sand and mud — showing this was once a riverbed or seashore.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r09', q: { s: '礫岩、砂岩、頁岩,誰的顆粒最大?' /* ★ v1.10.0 稽核修正 */, f: '礫岩、砂岩、頁岩中,顆粒最大的是?', en: 'Among conglomerate, sandstone, and shale, which has the largest grains?' }, o: ['一樣大', '礫岩', '頁岩', '砂岩'], oen: ['All the same', 'Conglomerate', 'Shale', 'Sandstone'], a: 1,
      why: { s: '礫岩的石頭最大顆。', f: '沉積岩顆粒由大到小:礫岩(>2 公釐)、砂岩、頁岩(泥)。', en: 'Sedimentary rock grains from largest to smallest: conglomerate (>2mm), sandstone, then shale (mud).' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r09', q: { s: '礫岩的石頭是被什麼黏在一起的?', f: '礫岩裡把礫石黏住的東西是?' , en: 'What cements the rocks together in conglomerate?' }, o: ['水泥', '膠水', '冰', '泥砂和礦物'], oen: ['Cement', 'Glue', 'Ice', 'Sand, mud, and minerals'], a: 3,
      why: { s: '泥砂被壓緊當膠水。', f: '礫石之間的泥砂經過長時間壓實,礦物在縫隙中結晶,把石頭「膠結」在一起。', en: 'Sand and mud between the pebbles get compacted over a long time, and minerals crystallise in the gaps, \'cementing\' the rocks together.' } },
    { engine: 'quiz', sec: 20, /* pic: 'rock_r10', ★ v1.10.0 稽核:r10 是凝灰岩,浮石題不配圖 */ q: { s: '浮石為什麼能浮在水上?', f: '浮石可以浮在水面,是因為?' , en: 'Why can pumice float on water?' }, o: ['它很小', '它是塑膠', '裡面有很多小氣孔', '它有翅膀'], oen: ['It\'s very small', 'It\'s plastic', 'It\'s full of tiny holes inside', 'It has wings'], a: 2,
      why: { s: '裡面充滿氣孔,比水輕。', f: '浮石是岩漿裡的氣體快速冒泡後冷卻的,氣孔比石頭本身還多,所以密度比水小。', en: 'Pumice forms when gas in lava rapidly bubbles and then cools — it has more holes than solid rock, making its density lower than water.' } },
    { engine: 'quiz', sec: 20, /* pic: 'rock_r10', ★ v1.10.0 稽核:r10 是凝灰岩,浮石題不配圖 */ q: { s: '浮石和玄武岩都有氣孔,它們是哪一類?', f: '浮石和玄武岩同屬於?' , en: 'Pumice and basalt both have holes — what category are they?' }, o: ['沉積岩', '火成岩', '變質岩', '化石'], oen: ['Sedimentary rock', 'Igneous rock', 'Metamorphic rock', 'Fossils'], a: 1,
      why: { s: '都是火山岩漿冷卻的火成岩。', f: '有氣孔的岩石通常是岩漿噴出地表快速冷卻形成的噴出岩,屬火成岩。', en: 'Rocks with holes are usually extrusive rock formed when lava erupts onto the surface and cools quickly — a type of igneous rock.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r10', q: { s: '陽明山是什麼樣的山?', f: '陽明山的火山岩告訴我們陽明山是?' , en: 'What kind of mountain is Yangmingshan?' }, o: ['火山', '珊瑚礁堆的山', '人工堆的山', '沉積岩形成的山'], oen: ['A volcano', 'A mountain built from coral reef', 'An artificial mound', 'A mountain formed from sedimentary rock'], a: 0,
      why: { s: '陽明山是火山喔!', f: '大屯火山群是台灣北部的火山,現在還有溫泉和噴氣孔,說明地下仍有熱。', en: 'The Datun volcano group is a volcanic area in northern Taiwan, still with hot springs and fumaroles today, showing there\'s still heat underground.' } },
    { engine: 'quiz', sec: 20, /* pic: 'rock_r10', ★ v1.10.0 稽核:r10 是凝灰岩,浮石題不配圖 */ q: { s: '浮石常被拿來做什麼?', f: '浮石在生活中的用途是?' , en: 'What is pumice commonly used for?' }, o: ['做肥料', '做玻璃', '當燃料', '磨腳皮、去角質'], oen: ['Making fertiliser', 'Making glass', 'As fuel', 'Exfoliating rough skin on feet'], a: 3,
      why: { s: '浮石可以磨腳。', f: '浮石粗糙多孔又輕,適合做磨砂用品。', en: 'Pumice is rough, porous, and light, making it good for use as an abrasive.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r11', q: { s: '煤是怎麼來的?', f: '煤炭的形成過程是?' , en: 'How does coal form?' }, o: ['古代動物的骨頭變成', '普通石頭被火燒焦', '古代植物埋在地下變成', '火山岩漿冷卻變成'], oen: ['From ancient animal bones', 'Ordinary rock scorched by fire', 'Ancient plants buried underground', 'Cooled volcanic magma'], a: 2,
      why: { s: '很久以前的樹被埋在地下變成煤。', f: '大量古代植物死後被埋在沼澤,經過幾千萬年的高壓與高溫變成煤,所以也算一種「化石燃料」。', en: 'Huge amounts of ancient plants died and were buried in swamps, and over tens of millions of years of high pressure and heat turned into coal — which is why it counts as a \'fossil fuel.\'' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r11', q: { s: '煤最常被拿來做什麼?', f: '煤的主要用途是?' , en: 'What is coal most commonly used for?' }, o: ['蓋房子', '做首飾', '燃燒發電', '做玻璃'], oen: ['Building construction', 'Making jewellery', 'Burning to generate electricity', 'Making glass'], a: 2,
      why: { s: '煤可以燒,用來發電。', f: '煤是燃料,燃燒放出的熱可以發電,但也會排放二氧化碳。', en: 'Coal is a fuel — burning it releases heat that can generate electricity, though it also emits carbon dioxide.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r11', q: { s: '台灣以前哪裡挖煤?', f: '台灣早期的煤礦區在?' , en: 'Where in Taiwan used to be mined for coal?' }, o: ['澎湖', '平溪、瑞芳', '阿里山', '墾丁'], oen: ['Penghu', 'Pingxi and Ruifang', 'Alishan', 'Kenting'], a: 1,
      why: { s: '平溪、瑞芳以前很多煤礦。', f: '台灣北部平溪、瑞芳、猴硐一帶曾是重要煤礦區,現在留下礦坑遺址和老街。', en: 'Pingxi, Ruifang, and Houtong in northern Taiwan were once important coal mining areas — old mine sites and historic streets remain there today.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r12', q: { s: '石英岩是什麼變來的?', f: '石英岩的原岩是?' , en: 'What does quartzite transform from?' }, o: ['頁岩', '石灰岩', '玄武岩', '砂岩'], oen: ['Shale', 'Limestone', 'Basalt', 'Sandstone'], a: 3,
      why: { s: '砂岩壓緊變成石英岩。', f: '砂岩主要成分是石英砂,經高溫高壓重新結晶就變成石英岩,比砂岩硬很多。', en: 'Sandstone, mainly composed of quartz sand, recrystallises under high heat and pressure into quartzite — much harder than sandstone.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r12', q: { s: '石英和玻璃比,誰比較硬?', f: '石英與玻璃的硬度比較?' , en: 'Between quartz and glass, which is harder?' }, o: ['一樣硬', '石英比較硬', '玻璃比較硬', '都很軟'], oen: ['Equally hard', 'Quartz is harder', 'Glass is harder', 'Both are very soft'], a: 1,
      why: { s: '石英可以刮玻璃。', f: '石英硬度 7,玻璃約 5.5,石英能在玻璃上劃出痕跡;硬度是辨認礦物的方法之一。', en: 'Quartz has a hardness of 7, glass about 5.5, so quartz can scratch glass — hardness is one way to identify minerals.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r12', q: { s: '石英岩的顆粒為什麼看不清楚?', f: '石英岩和砂岩比,顆粒?' , en: 'Why can\'t you make out individual grains in quartzite?' }, o: ['顆粒重新結晶連在一起', '顆粒被水溶掉', '顆粒不見了', '顆粒變成泥'], oen: ['The grains recrystallised and fused together', 'The grains dissolved in water', 'The grains disappeared', 'The grains turned to mud'], a: 0,
      why: { s: '顆粒黏成一整塊了。', f: '變質作用讓石英顆粒重新結晶、緊密相連,所以不像砂岩摸得到一粒一粒的砂。', en: 'Metamorphism causes quartz grains to recrystallise and bond tightly together, so unlike sandstone, you can\'t feel individual grains of sand.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r06', q: { s: '火成岩是怎麼形成的?', f: '火成岩的定義是?' , en: 'How does igneous rock form?' }, o: ['泥砂一層一層堆積', '岩石受熱壓變化', '生物遺骸堆積', '岩漿冷卻凝固'], oen: ['Sand and mud settling layer by layer', 'Rock changed by heat and pressure', 'Remains of living things piling up', 'Magma cooling and solidifying'], a: 3,
      why: { s: '岩漿冷了就變成火成岩。', f: '地底的岩漿或噴出的熔岩冷卻凝固形成火成岩,如花崗岩、玄武岩。', en: 'Magma underground or lava on the surface cools and solidifies to form igneous rock, such as granite or basalt.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r05', q: { s: '變質岩是怎麼形成的?', f: '變質岩的定義是?' , en: 'How does metamorphic rock form?' }, o: ['火山噴出岩漿冷卻', '岩石被高溫高壓改變', '泥砂一層一層堆積', '岩漿冷卻'], oen: ['Volcanic lava cooling', 'Rock transformed by high heat and pressure', 'Sand and mud settling layer by layer', 'Magma cooling'], a: 1,
      why: { s: '原本的石頭被高溫高壓「改造」了。', f: '任何岩石埋到地底受高溫高壓,礦物重新排列或結晶,就成為變質岩,如大理岩、板岩、片麻岩。', en: 'When any rock is buried and subjected to high heat and pressure, its minerals rearrange or recrystallise, becoming metamorphic rock, such as marble, slate, or gneiss.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r09', q: { s: '沉積岩是怎麼形成的?', f: '沉積岩的定義是?' , en: 'How does sedimentary rock form?' }, o: ['火山噴出岩漿冷卻', '岩漿冷卻', '岩石受熱變化', '泥砂石礫堆積壓實'], oen: ['Volcanic lava cooling', 'Magma cooling', 'Rock changed by heat', 'Sand and gravel piling up and compacting'], a: 3,
      why: { s: '一層一層泥砂壓成的石頭。', f: '風化侵蝕產生的泥砂被水搬運、沉積、壓實膠結後形成沉積岩,通常有明顯的層理。', en: 'Sand and mud produced by weathering and erosion get carried by water, deposited, compacted, and cemented into sedimentary rock, usually with clear layering.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r02', q: { s: '沉積岩一層一層的樣子叫什麼?', f: '沉積岩一層一層的構造稱為?' , en: 'What is it called when sedimentary rock forms in distinct layers?' }, o: ['層理', '氣孔', '葉理', '結晶'], oen: ['Bedding', 'Vesicles (gas holes)', 'Foliation', 'Crystallisation'], a: 0,
      why: { s: '一層一層的叫層理。', f: '每一次沉積就形成一層,層理是沉積岩最重要的特徵;火成岩通常沒有層理。', en: 'Each depositional event forms one layer — bedding is sedimentary rock\'s most important feature; igneous rock usually has no bedding.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r01', q: { s: '石頭裂開、變小的過程叫什麼?', f: '大石頭因為溫度變化、植物根撐開而崩解的作用是?' , en: 'What is it called when rock cracks and breaks down into smaller pieces?' }, o: ['風化', '變質', '結晶', '沉積'], oen: ['Weathering', 'Metamorphism', 'Crystallisation', 'Deposition'], a: 0,
      why: { s: '石頭慢慢碎掉叫風化。', f: '風化是岩石在原地被破壞的作用:日夜溫差、水結冰、植物根、酸雨都會讓石頭裂開。', en: 'Weathering is when rock breaks down in place — day-night temperature swings, freezing water, plant roots, and acid rain can all crack rock apart.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r09', q: { s: '碎石被水或風帶走的過程叫什麼?', f: '把風化後的碎屑搬走的作用是?' , en: 'What is it called when rock fragments get carried away by water or wind?' }, o: ['沉積', '侵蝕搬運', '結晶', '變質'], oen: ['Deposition', 'Erosion and transport', 'Crystallisation', 'Metamorphism'], a: 1,
      why: { s: '被水沖走叫侵蝕。', f: '流水、風、冰川把碎屑帶走叫侵蝕與搬運,最後在低處沉積,這就是岩石循環的一部分。', en: 'Flowing water, wind, and glaciers carrying away fragments is called erosion and transport — eventually settling somewhere lower, part of the rock cycle.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r03', q: { s: '地球內部的岩漿溫度大約?', f: '岩漿的溫度大約有多高?' , en: 'About how hot is magma deep inside the Earth?' }, o: ['約 30 度', '約 1000 度', '約 0 度', '約 100 度'], oen: ['About 30 degrees', 'About 1000 degrees', 'About 0 degrees', 'About 100 degrees'], a: 1,
      why: { s: '比燒開水熱好多倍。', f: '岩漿溫度約 700~1200°C,遠高於水的沸點 100°C,所以能把石頭熔化。', en: 'Magma is about 700–1200°C, far hotter than water\'s boiling point of 100°C, which is why it can melt rock.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r04', q: { s: '台灣的大理岩產在哪裡?', f: '台灣最著名的大理岩產地是?' , en: 'Where does Taiwan\'s marble come from?' }, o: ['高雄', '花蓮太魯閣', '澎湖', '台北木柵'], oen: ['Kaohsiung', 'Taroko Gorge, Hualien', 'Penghu', 'Muzha, Taipei'], a: 1,
      why: { s: '太魯閣峽谷就是大理岩切出來的。', f: '太魯閣的峽谷是立霧溪切穿大理岩層形成,大理岩硬又不易崩塌,才有這麼陡的峽谷。', en: 'Taroko Gorge formed when the Liwu River cut through a marble layer — marble is hard and resists collapse, which is how such a steep gorge could form.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r08', q: { s: '板岩、片麻岩、大理岩的共同點?', f: '板岩、片麻岩、大理岩都屬於?' , en: 'What do slate, gneiss, and marble have in common?' }, o: ['化石', '變質岩', '火成岩', '沉積岩'], oen: ['Fossils', 'Metamorphic rock', 'Igneous rock', 'Sedimentary rock'], a: 1,
      why: { s: '都是被高溫高壓改造過的。', f: '三者都是變質岩:板岩來自頁岩、大理岩來自石灰岩、片麻岩來自花崗岩或沉積岩。', en: 'All three are metamorphic rocks: slate comes from shale, marble from limestone, and gneiss from granite or sedimentary rock.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r07', q: { s: '怎麼分辨石頭是不是沉積岩?', f: '下列哪個線索最能判斷岩石是沉積岩?' , en: 'How do you tell if a rock is sedimentary?' }, o: ['顆粒很大又閃亮', '有層理或化石', '有氣孔', '有彎曲條紋'], oen: ['Large, shiny grains', 'It has bedding or fossils', 'It has gas holes', 'It has wavy stripes'], a: 1,
      why: { s: '有一層一層或化石的就是沉積岩。', f: '層理與化石是沉積岩的專屬特徵;氣孔屬噴出岩、大顆結晶屬深成岩、彎曲葉理屬變質岩。', en: 'Bedding and fossils are exclusive features of sedimentary rock; gas holes belong to extrusive rock, large crystals to intrusive rock, and wavy foliation to metamorphic rock.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r11', q: { s: '煤、石油、天然氣都是古代生物埋在地底變成的,叫做?', f: '煤、石油、天然氣統稱?' , en: 'Coal, petroleum and natural gas formed from ancient living things buried underground. What are they called?' }, o: ['綠能', '核能', '化石燃料', '風能'], oen: ['Green energy', 'Nuclear energy', 'Fossil fuels', 'Wind energy'], a: 2,
      why: { s: '它們都是古代生物變的。', f: '化石燃料來自幾千萬年前的生物遺骸,用完就沒有了,燃燒也會造成空氣污染與暖化。', en: 'Fossil fuels come from the remains of living things tens of millions of years old — once used up, they\'re gone, and burning them causes air pollution and warming.' } },
    { engine: 'quiz', sec: 20, /* pic: 'rock_r10', ★ v1.10.0 稽核:r10 是凝灰岩,浮石題不配圖 */ q: { s: '哪一種石頭放進水裡會浮起來?', f: '下列哪種岩石密度小到能浮在水上?' , en: 'Which kind of rock floats when put in water?' }, o: ['大理岩', '花崗岩', '砂岩', '浮石'], oen: ['Marble', 'Granite', 'Sandstone', 'Pumice'], a: 3,
      why: { s: '只有浮石會浮。', f: '浮石氣孔極多,整體密度比水小;其他岩石密度都比水大,會沉下去。', en: 'Only pumice floats — it has so many holes that its overall density is lower than water; other rocks are denser than water and sink.' } },
    { engine: 'quiz', sec: 20, pic: 'rock_r12', q: { s: '哪一種岩石最硬?', f: '下列岩石中硬度最高的是?' , en: 'Which kind of rock is the hardest?' }, o: ['石英岩', '煤', '砂岩', '頁岩'], oen: ['Quartzite', 'Coal', 'Sandstone', 'Shale'], a: 0,
      why: { s: '石英岩硬到可以刮玻璃。', f: '石英岩幾乎全是石英,硬度 7;頁岩、砂岩、煤都容易被刮傷或碎裂。', en: 'Quartzite is almost entirely quartz, with a hardness of 7 — hard enough to scratch glass; shale, sandstone and coal all scratch or crumble easily.' } }
,
    { t: '在指南溪撿到:灰黃色、摸起來粗粗像砂紙,能看到一顆顆小砂粒。', ten: 'Found in Zhinan Creek: greyish-yellow, feels rough like sandpaper, with visible tiny grains of sand.', pic: 'rock_r01', b: 'sed',
      why: { s: '一顆顆砂子黏起來,是砂岩,屬於沉積岩。',
             f: '砂岩。木柵、貓空一帶屬於中新世沉積岩層,以砂岩與頁岩互層為主,這也是這裡山坡容易滑動的原因之一。', en: 'Sandstone. The Muzha and Maokong area sits on Miocene sedimentary rock layers, mainly alternating sandstone and shale — one reason the hillsides here slide easily.' } },
    { t: '深灰色,可以像書頁一樣一片一片剝開,很薄。', ten: 'Dark grey, splits apart into thin sheets like pages of a book.', pic: 'rock_r02', b: 'sed',
      why: { s: '一片片剝開的是頁岩,也是沉積岩。',
             f: '頁岩。由極細的泥質顆粒壓實而成,具明顯頁理(可沿層面剝離),常與砂岩互層出現。', en: 'Shale. Formed from very fine mud particles compacted together, with clear layering that lets it split along its planes — often found alternating with sandstone.' } },
    { t: '黑色、很緻密,表面有很多小氣孔,是從火山岩漿冷卻來的。', ten: 'Black, very dense, with lots of tiny holes on the surface, cooled from volcanic lava.', pic: 'rock_r03', b: 'ig',
      why: { s: '岩漿冷掉變成的石頭。',
             f: '玄武岩。岩漿噴出地表快速冷卻,氣體逸散留下氣孔;澎湖的柱狀玄武岩是台灣最著名的例子。', en: 'Basalt. Lava erupting onto the surface cools quickly, and escaping gas leaves behind the holes — Penghu\'s columnar basalt is Taiwan\'s most famous example.' } },
    { t: '白色帶灰、亮晶晶,花蓮很多,拿來做地板和雕像。', ten: 'White with grey, shiny, common in Hualien, used for flooring and statues.', pic: 'rock_r04', b: 'met',
      why: { s: '亮亮的大理石,是被壓出來的。',
             f: '大理岩。由石灰岩受高溫高壓再結晶而成,太魯閣峽谷就是大理岩被立霧溪下切形成的。', en: 'Marble. Formed when limestone recrystallises under high heat and pressure — Taroko Gorge is marble carved out by the Liwu River.' } },
    { t: '有黑白相間的條紋,一層一層彎彎曲曲的。', ten: 'Has black-and-white stripes, layered and wavy.', pic: 'rock_r05', b: 'met',
      why: { s: '有彎彎條紋的,是變質岩。',
             f: '片麻岩。變質過程中礦物依壓力方向重新排列成明暗相間的帶狀構造,稱為片麻構造。', en: 'Gneiss. During metamorphism, minerals rearrange along the direction of pressure into alternating light and dark bands, called gneissic banding.' } },
    { t: '灰白色,可以看到亮亮的長石和石英顆粒,顆粒很大很清楚。', ten: 'Grey-white, with visible shiny feldspar and quartz grains, the grains are large and clear.', pic: 'rock_r06', b: 'ig',
      why: { s: '顆粒大大的,是慢慢冷掉的火成岩。',
             f: '花崗岩。岩漿在地底深處緩慢冷卻,礦物有充分時間長大 ⇒ 顆粒粗大;金門的花崗岩最有名。', en: 'Granite. Magma cools slowly deep underground, giving minerals plenty of time to grow — this makes the grains coarse; Kinmen\'s granite is especially well known.' } },
    { t: '裡面有貝殼和樹葉的印子。', ten: 'Has imprints of shells and leaves inside.', pic: 'rock_r07', b: 'sed',
      why: { s: '有化石的都是沉積岩。',
             f: '化石只可能保存在沉積岩中 —— 火成岩的高溫與變質岩的高壓都會破壞生物遺骸。這是判斷分類最強的單一線索。', en: 'Fossils can only be preserved in sedimentary rock — the heat of igneous rock and the pressure of metamorphic rock would destroy the remains. This is the single strongest clue for sorting.' } },
    { t: '摸起來滑滑的,呈板狀,以前拿來當屋瓦和硯台。', ten: 'Feels smooth, in flat slabs, once used for roof tiles and inkstones.', pic: 'rock_r08', b: 'met',
      why: { s: '滑滑的板岩,是變質岩。',
             f: '板岩。由頁岩受輕度變質形成,具板狀劈理;台灣中央山脈東翼廣泛分布,原住民石板屋即取材於此。', en: 'Slate. Formed from shale under light metamorphism, with slaty cleavage — widely found on the eastern side of Taiwan\'s Central Mountain Range, used by Indigenous peoples for slate houses.' } },
    { t: '在河邊撿到的,由許多大小不同的圓石頭被泥砂黏在一起。', ten: 'Picked up by the river: many round pebbles of different sizes stuck together by mud and sand.', pic: 'rock_r09', b: 'sed',
      why: { s: '好多小石頭黏成一顆,是沉積岩。',
             f: '礫岩。圓潤的礫石代表經過長距離搬運,再被細粒基質膠結;是判斷古河道位置的重要線索。', en: 'Conglomerate. Rounded pebbles show they were transported a long distance before being cemented together by fine matrix — an important clue for locating ancient river channels.' } },
    { t: '陽明山上看到的,淺灰色,是火山噴發後冷卻堆積形成的。', ten: 'Seen on Yangmingshan, light grey, formed from cooled volcanic eruption deposits.', pic: 'rock_r10', b: 'ig',
      why: { s: '火山噴出來的。',
             f: '安山岩。大屯火山群的主要岩石,矽含量介於玄武岩與花崗岩之間,台灣北部火山地形多由它組成。', en: 'Andesite. The main rock of the Datun volcano group, with silica content between basalt and granite — much of northern Taiwan\'s volcanic terrain is made of it.' } },
    { t: '烏黑發亮,可以拿來寫字,是古代植物埋在地下變成的。', ten: 'Shiny black, can be used for writing, formed from ancient plants buried underground.', pic: 'rock_r11', b: 'sed',
      why: { s: '古代植物變成的煤。',
             f: '煤。屬生物成因的沉積岩;台北盆地南緣(含文山、深坑一帶)日治時期曾有小規模採煤活動。', en: 'Coal. A biologically-formed sedimentary rock; there was small-scale coal mining in the southern Taipei Basin (including Wenshan and Shenkeng) during the Japanese colonial era.' } },
    /* ★ v1.3.1 原文寫「石灰岩變來」是大理岩(r04 已有),與圖 rock_r12 石英岩不符 → 改成砂岩→石英岩 */
    { t: '整塊石頭幾乎都是石英,亮晶晶又很硬,是砂岩被高溫高壓變來的。', ten: 'Almost the whole rock is quartz, shiny and very hard, formed when sandstone is transformed by high heat and pressure.', pic: 'rock_r12', b: 'met',
      why: { s: '砂岩變身後的樣子。',
             f: '石英岩。判準:「由什麼變來的」比「看起來像什麼」更關鍵 —— 砂岩→石英岩、石灰岩→大理岩,原岩 + 高溫高壓 = 變質岩。', en: 'Quartzite. The key test is \'what did it transform from\' rather than \'what does it look like\' — sandstone becomes quartzite, limestone becomes marble: original rock + heat and pressure = metamorphic rock.' } },
    { t: "白色或灰色,滴一點醋會冒泡泡,墾丁很多。", ten: 'White or grey, fizzes when you drip on vinegar, common in Kenting.', b: 'sed',
      why: { s: "石灰岩,遇酸會冒泡。", f: "石灰岩由海裡的貝殼、珊瑚碎屑堆積而成,主要成分碳酸鈣遇酸會產生二氧化碳氣泡。", en: 'Limestone forms from shell and coral fragments deposited in the sea; its main component, calcium carbonate, produces carbon dioxide bubbles when it meets acid.' } },
    { t: "灰灰軟軟的泥巴變硬,下雨就被沖出一條條溝,高雄月世界看得到。", ten: 'Grey, soft mud that\'s hardened, gets carved into gullies by rain, seen at Kaohsiung\'s Moon World.', b: 'sed',
      why: { s: "泥岩,月世界的石頭。", f: "泥岩由細泥堆積壓實而成,質地鬆軟、容易被雨水侵蝕成惡地地形。", en: 'Mudstone forms from fine mud compacted together; it\'s soft and easily eroded by rain into badland terrain.' } },
    { t: "摸起來有很多小洞和珊瑚形狀,以前是海裡的珊瑚礁。", ten: 'Feels full of little holes and coral shapes, used to be coral reef in the sea.', b: 'sed',
      why: { s: "珊瑚礁岩,珊瑚變成的石頭。", f: "珊瑚死後的骨骼堆積、膠結,就變成珊瑚礁岩,是生物成因的沉積岩。", en: 'After coral dies, its skeleton piles up and cements together into coral reef rock — a biologically-formed sedimentary rock.' } },
    { t: "白色帶點透明,嚐起來是鹹的,古代海水乾掉留下的。", ten: 'White with a bit of transparency, tastes salty, left behind when ancient seawater dried up.', b: 'sed',
      why: { s: "岩鹽,是鹹的!", f: "海水蒸發後鹽分結晶堆積形成岩鹽,屬於化學沉積岩。", en: 'Rock salt forms when seawater evaporates and salt crystallises and accumulates — a chemical sedimentary rock.' } },
    { t: "一層淺一層深交錯,每一層都是不同時間沉下來的沙和泥。", ten: 'Alternating light and dark layers, each layer being sand and mud that settled at a different time.', b: 'sed',
      why: { s: "一層一層是沉積的記號。", f: "砂岩與頁岩互層記錄了海水深淺變化,每一層就是一段時間的堆積。", en: 'Alternating sandstone and shale layers record changes in sea depth over time — each layer is one period\'s worth of deposits.' } },
    { t: "白白軟軟的,可以用指甲刮出粉,拿來做石膏板。", ten: 'White and soft, you can scrape powder off it with a fingernail, used to make gypsum board.', b: 'sed',
      why: { s: "石膏,很軟可以刮。", f: "石膏是海水蒸發沉積的礦物岩,硬度很低,建築石膏板就是它做的。", en: 'Gypsum is a mineral rock deposited from evaporating seawater, very low in hardness — the gypsum board used in construction is made from it.' } },
    { t: "灰黑色,可以看到白色小斑點,陽明山、大屯山都是這種石頭。", ten: 'Grey-black with visible white specks, this is the rock found at Yangmingshan and Datunshan.', b: 'ig',
      why: { s: "安山岩,陽明山的火山岩。", f: "大屯火山群噴發的岩漿冷卻成安山岩,含白色長石斑晶,是台灣北部最常見的火成岩。", en: 'The lava erupted by the Datun volcano group cooled into andesite, containing white feldspar phenocrysts — the most common igneous rock in northern Taiwan.' } },
    { t: "黑得像玻璃、又亮又光滑,敲破的邊緣很鋒利。", ten: 'Black like glass, shiny and smooth, with sharp edges when broken.', b: 'ig',
      why: { s: "黑曜岩,像黑色玻璃。", f: "岩漿快速冷卻沒時間長出結晶就成了天然玻璃,古人拿它做刀刃和箭頭。", en: 'When lava cools too fast for crystals to form, it becomes natural glass — ancient people used it to make blades and arrowheads.' } },
    { t: "灰白色、輕得可以浮在水上,上面滿滿都是氣孔。", ten: 'Grey-white, light enough to float on water, completely covered in holes.', b: 'ig',
      why: { s: "浮石,會浮在水上的石頭。", f: "岩漿噴出時大量氣體膨脹,冷卻後留下無數氣孔,密度比水小所以能浮。", en: 'As lava erupts, a huge amount of gas expands, leaving countless holes once it cools — the density is lower than water, so it floats.' } },
    { t: "紅黑色、粗粗多孔,像烤焦的麵包,火山口附近很多。", ten: 'Reddish-black, rough and full of holes, like burnt bread, common near volcanic craters.', b: 'ig',
      why: { s: "火山渣,岩漿噴出來的碎塊。", f: "火山噴發時噴出的岩漿碎塊快速冷卻,形成多孔的火山渣。", en: 'Chunks of lava blasted out during an eruption cool quickly, forming porous volcanic scoria.' } },
    { t: "深黑色、顆粒粗大,是岩漿在地底慢慢冷卻的。", ten: 'Dark black, coarse-grained, formed from magma cooling slowly underground.', b: 'ig',
      why: { s: "輝長岩,地底慢慢長出大顆粒。", f: "岩漿在地下深處緩慢冷卻,礦物有時間長大,顆粒粗大的深色岩石就是輝長岩。", en: 'Magma cooling slowly deep underground gives minerals time to grow — a coarse-grained dark rock like this is gabbro.' } },
    { t: "澎湖海邊一根一根六角形的石柱,是岩漿冷卻收縮裂開的。", ten: 'Hexagonal stone pillars standing in rows on Penghu\'s coast, formed when cooling lava contracted and cracked.', b: 'ig',
      why: { s: "澎湖的玄武岩柱。", f: "岩漿冷卻收縮形成六角柱狀節理;澎湖的柱狀玄武岩是台灣最著名的火成岩景觀。", en: 'Cooling lava contracts and forms hexagonal columnar joints — Penghu\'s columnar basalt is Taiwan\'s most famous igneous landscape.' } },
    { t: "綠色帶黑色花紋,像蛇皮一樣,花蓮很多。", ten: 'Green with black patterns, like snakeskin, common in Hualien.', b: 'met',
      why: { s: "蛇紋岩,花紋像蛇皮。", f: "橄欖岩在高溫高壓與水作用下變質成蛇紋岩,花蓮是台灣主要產地。", en: 'Peridotite metamorphoses into serpentinite under high heat, pressure, and water — Hualien is Taiwan\'s main source.' } },
    { t: "一片一片閃閃發亮,像撒了亮粉,可以剝下薄片。", ten: 'Sparkles sheet by sheet, like it\'s been sprinkled with glitter, splits into thin flakes.', b: 'met',
      why: { s: "雲母片岩,會閃亮亮。", f: "泥質岩石變質後長出大量雲母,排成薄片狀,反光非常明亮。", en: 'When mudstone-type rock metamorphoses, it grows a lot of mica arranged in thin sheets, giving it a very reflective shine.' } },
    { t: "翠綠色半透明,花蓮豐田出產,可以做成玉飾。", ten: 'Translucent emerald green, produced in Fengtian, Hualien, made into jade jewellery.', b: 'met',
      why: { s: "台灣玉,花蓮出產的寶石。", f: "台灣玉(閃玉)是蛇紋岩接觸變質形成的,1960 年代花蓮豐田曾是世界重要產地。", en: 'Taiwan jade (nephrite) forms from contact metamorphism of serpentinite — Fengtian, Hualien was once a major world source in the 1960s.' } },
    { t: "比板岩更亮一點,表面有絲綢般的光澤,還是可以剝成片。", ten: 'A bit shinier than slate, with a silky lustre on the surface, still splits into sheets.', b: 'met',
      why: { s: "千枚岩,比板岩再亮一點。", f: "板岩繼續變質,雲母長得更大,表面出現絲絹光澤,就成了千枚岩。", en: 'As slate continues to metamorphose, its mica grows larger and a silky sheen appears on the surface — this becomes phyllite.' } },
    { t: "深綠到黑色、有細長的針狀結晶,中央山脈東側常見。", ten: 'Dark green to black, with long needle-like crystals, common on the eastern side of the Central Mountain Range.', b: 'met',
      why: { s: "角閃岩,有針狀結晶。", f: "基性岩石(如玄武岩)高溫高壓變質後形成角閃岩,礦物呈細長柱狀。", en: 'Basic rock (like basalt) metamorphosed under heat and pressure forms amphibolite, with minerals in long, slender columns.' } },
    { t: "太魯閣峽谷兩側高高的白色岩壁,被立霧溪切出深谷。", ten: 'The tall white cliffs on either side of Taroko Gorge, cut into a deep valley by the Liwu River.', b: 'met',
      why: { s: "太魯閣的大理岩峭壁。", f: "太魯閣峽谷的岩壁是大理岩,由古代石灰岩在造山運動中變質而成,質地堅硬才能形成陡峭峽谷。", en: 'The cliffs of Taroko Gorge are marble, formed when ancient limestone metamorphosed during mountain-building — its hardness is what allows such a steep gorge to form.' } },
    { t: "粉紅色或紅棕色、一顆顆亮晶晶的長石,金門的老房子牆壁常見。", ten: 'The granite of Kinmen, pink or reddish-brown, with shiny individual feldspar grains, common on the walls of old houses there.', b: 'ig',
      why: { s: "金門的花崗岩。", f: "金門島大部分是花崗岩,岩漿在地底慢慢冷卻,長石、石英、雲母顆粒都很大。", en: 'Most of Kinmen island is granite; magma cooling slowly underground let the feldspar, quartz, and mica grains grow large.' } },
    { t: "像一顆顆綠色小玻璃珠聚在一起,是地球深處帶上來的。", ten: 'Looks like clusters of tiny green glass beads, brought up from deep within the Earth.', b: 'ig',
      why: { s: "橄欖岩,綠色的深處岩石。", f: "橄欖岩來自地函,含大量綠色的橄欖石,是火成岩中最「深」的一種。", en: 'Peridotite comes from the mantle and contains a lot of green olivine — the \'deepest\' kind of igneous rock.' } },
    { t: "很細很緻密的淺色岩石,表面有像流水一樣的紋路。", ten: 'A fine, dense, pale-coloured rock with flow-like patterns on the surface.', b: 'ig',
      why: { s: "流紋岩,有流動紋路。", f: "黏稠的岩漿流動時形成條紋,快速冷卻後留在岩石表面,就是流紋岩。", en: 'As thick, sticky lava flows, it forms streaky patterns that get frozen in place when it cools quickly — this is rhyolite.' } },
    { t: "河邊撿到淡黃色的石頭,拿去磚窯燒過就變成紅磚。", ten: 'A pale yellow stone found by the river that turns into red brick after being fired in a kiln.', b: 'sed',
      why: { s: "黏土岩是燒磚的原料。", f: "黏土沉積壓實成黏土岩,含鐵的黏土燒過後氧化就變成紅色的磚。", en: 'Clay compacts into claystone, and iron-bearing clay turns red once fired, becoming brick.' } },
    { t: "灰白色、很細膩,在黑板上一畫就留下白線。", ten: 'Grey-white and very fine, leaves a white line when you draw with it on a blackboard.', b: 'sed',
      why: { s: "白堊,粉筆的原料。", f: "白堊是細小海生浮游生物殼堆積成的石灰岩,質地鬆軟,以前拿來做粉筆。", en: 'Chalk is a limestone formed from the shells of tiny marine plankton, soft enough to once be used for making chalk sticks.' } },
    { t: "裡面可以看到一整層小小的螺、貝殼,是古代海底的地層。", ten: 'A whole layer of tiny snails and shells visible inside, an ancient seabed layer.', b: 'sed',
      why: { s: "貝殼層,古代海底的紀錄。", f: "大量貝殼堆積膠結成貝殼灰岩,顯示這裡以前是淺海。", en: 'A shell layer formed from huge numbers of shells cemented together into shelly limestone, showing this was once shallow sea.' } },
    { t: "灰綠色、有一條條像蛇一樣扭來扭去的花紋,被磨亮後很漂亮。", ten: 'Grey-green with wavy, snake-like patterns, looks beautiful once polished.', b: 'met',
      why: { s: "蛇紋岩打磨後很漂亮。", f: "蛇紋岩因花紋像蛇皮得名,花蓮用它做成花瓶、石雕等工藝品。", en: 'Serpentinite is named for its snakeskin-like pattern — Hualien uses it to craft vases, carvings and other artworks.' } },
    { t: "黑白相間的粗條紋像斑馬,是花崗岩被壓扁擠出來的紋路。", ten: 'Black-and-white zebra-like stripes, the pattern squeezed out when granite is compressed.', b: 'met',
      why: { s: "片麻岩的斑馬條紋。", f: "花崗岩在高溫高壓下礦物重新排列,深淺色礦物分層就形成片麻岩。", en: 'Under high heat and pressure, granite\'s minerals rearrange, and the light and dark minerals separate into layers, forming gneiss.' } },
    { t: "很硬、亮晶晶、幾乎全是石英,河床上被水磨成圓圓的白石頭。", ten: 'Very hard, shiny, almost entirely quartz, worn into round white stones by water in the riverbed.', b: 'met',
      why: { s: "石英岩很硬又亮。", f: "石英岩由砂岩變質而成,硬度高,常在河床形成白色圓礫。", en: 'Quartzite forms from metamorphosed sandstone, is very hard, and often shows up as round white pebbles in riverbeds.' } },
    /* ★ v1.9.7(老師裁定丁)一・六上第三單元「大地」50 題 + 四下第四單元「地表」40 題混入 */
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '流水把河床與河岸的岩石、土壤刮除、破壞的作用,稱為什麼?', f: '流水把河床與河岸的岩石、土壤刮除、破壞的作用，稱為什麼？' , en: 'What is it called when flowing water scrapes away and breaks down rock and soil in a riverbed and along its banks?' }, o: ['堆積作用', '搬運作用', '侵蝕作用', '凝結作用'], oen: ['Deposition', 'Transport', 'Erosion', 'Condensation'], a: 2, why: { s: '答案是「侵蝕作用」。', f: '正確答案是「侵蝕作用」。', en: 'The answer is \'Erosion\'.' } }   /* 複習#3601 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '流水把被侵蝕下來的砂石帶往下游的作用,稱為什麼?', f: '流水把被侵蝕下來的砂石帶往下游的作用，稱為什麼？' , en: 'What is it called when flowing water carries eroded sand and rock downstream?' }, o: ['侵蝕作用', '搬運作用', '堆積作用', '風化作用'], oen: ['Erosion', 'Transport', 'Deposition', 'Weathering'], a: 1, why: { s: '答案是「搬運作用」。', f: '正確答案是「搬運作用」。', en: 'The answer is \'Transport\'.' } }   /* 複習#3602 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '水流速度變慢時,攜帶的砂石沉積下來,這種作用稱為什麼?', f: '水流速度變慢時，攜帶的砂石沉積下來，這種作用稱為什麼？' , en: 'When water flow slows down and the sand and rock it\'s carrying settles out, what is this called?' }, o: ['侵蝕作用', '搬運作用', '蒸發作用', '堆積作用'], oen: ['Erosion', 'Transport', 'Evaporation', 'Deposition'], a: 3, why: { s: '答案是「堆積作用」。', f: '正確答案是「堆積作用」。', en: 'The answer is \'Deposition\'.' } }   /* 複習#3603 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '改變地表形貌最重要的力量是什麼?', f: '改變地表形貌最重要的力量是什麼？' , en: 'What is the most powerful force that reshapes Earth\'s surface?' }, o: ['月亮', '星星', '河流', '彩虹'], oen: ['The moon', 'Stars', 'Rivers', 'Rainbows'], a: 2, why: { s: '答案是「河流」。', f: '正確答案是「河流」。', en: 'The answer is \'Rivers\'.' } }   /* 複習#3604 */,
    { cr: '6a3', engine: 'quiz', sec: 20, pic: 'teaorder_t12.webp', q: { s: '河流上游因為坡度陡、流速快,最明顯的是哪一種作用?', f: '河流上游因為坡度陡、流速快，最明顯的是哪一種作用？' , en: 'A river\'s upper reaches have steep slopes and fast flow — which process is most noticeable there?' }, o: ['堆積作用', '侵蝕作用', '蒸發作用', '凝結作用'], oen: ['Deposition', 'Erosion', 'Evaporation', 'Condensation'], a: 1, why: { s: '答案是「侵蝕作用」。', f: '正確答案是「侵蝕作用」。', en: 'The answer is \'Erosion\'.' } }   /* 複習#3605 */,
    { cr: '6a3', engine: 'quiz', sec: 20, pic: 'teaorder_t13.webp', q: { s: '河流下游因為坡度緩、流速慢,最明顯的是哪一種作用?', f: '河流下游因為坡度緩、流速慢，最明顯的是哪一種作用？' , en: 'A river\'s lower reaches have gentle slopes and slow flow — which process is most noticeable there?' }, o: ['侵蝕作用', '堆積作用', '風化作用', '蒸發作用'], oen: ['Erosion', 'Deposition', 'Weathering', 'Evaporation'], a: 1, why: { s: '答案是「堆積作用」。', f: '正確答案是「堆積作用」。', en: 'The answer is \'Deposition\'.' } }   /* 複習#3606 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '河流上游常見的地形是哪一種?', f: '河流上游常見的地形是下列哪一種？' , en: 'What landform is commonly found in a river\'s upper reaches?' }, o: ['三角洲', 'V 形谷', '氾濫平原', '沙洲'], oen: ['A delta', 'A V-shaped valley', 'A floodplain', 'A sandbar'], a: 1, why: { s: '答案是「V 形谷」。', f: '正確答案是「V 形谷」。', en: 'The answer is \'A V-shaped valley\'.' } }   /* 複習#3607 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '河流出海口附近,由泥沙長期堆積形成的地形是什麼?', f: '河流出海口附近，由泥沙長期堆積形成的地形是什麼？' , en: 'What landform forms near a river mouth from long-term sediment deposition?' }, o: ['峽谷', '瀑布', '壺穴', '三角洲'], oen: ['A canyon', 'A waterfall', 'A pothole', 'A delta'], a: 3, why: { s: '答案是「三角洲」。', f: '正確答案是「三角洲」。', en: 'The answer is \'A delta\'.' } }   /* 複習#3608 */,
    { cr: '6a3', engine: 'quiz', sec: 20, pic: 'teaorder_t13.webp', q: { s: '比較河流上游與下游的石頭,下游的石頭有什麼特徵?', f: '比較河流上游與下游的石頭，下游的石頭通常有什麼特徵？' , en: 'Comparing rocks from a river\'s upstream and downstream reaches, what\'s true of the downstream rocks?' }, o: ['顆粒比較小而且圓滑', '顆粒比較大而且尖銳', '和上游完全相同', '大多是方形的'], oen: ['Smaller and more rounded', 'Larger and sharper', 'Exactly the same as upstream', 'Mostly square-shaped'], a: 0, why: { s: '答案是「顆粒比較小而且圓滑」。', f: '正確答案是「顆粒比較小而且圓滑」。', en: 'The answer is \'Smaller and more rounded\'.' } }   /* 複習#3609 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '河床上的石頭被水帶著滾動、互相碰撞磨損,最後會變得怎麼樣?', f: '河床上的石頭被水帶著滾動、互相碰撞磨損，最後會變得怎麼樣？' , en: 'Rocks in a riverbed get rolled along and knock against each other — what do they eventually become?' }, o: ['越來越尖銳', '變成中空的', '越來越圓滑', '體積越來越大'], oen: ['Sharper and sharper', 'Hollow', 'Rounder and rounder', 'Bigger and bigger'], a: 2, why: { s: '答案是「越來越圓滑」。', f: '正確答案是「越來越圓滑」。', en: 'The answer is \'Rounder and rounder\'.' } }   /* 複習#3610 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '河水在河床的凹洞中夾帶砂石不斷旋轉磨蝕,久了會形成什麼地形?', f: '河水在河床的凹洞中夾帶砂石不斷旋轉磨蝕，久了會形成什麼地形？' , en: 'River water carrying sand and rock keeps swirling in a hollow in the riverbed — what landform does this eventually create?' }, o: ['壺穴', '三角洲', '沙洲', '沖積扇'], oen: ['A pothole', 'A delta', 'A sandbar', 'An alluvial fan'], a: 0, why: { s: '答案是「壺穴」。', f: '正確答案是「壺穴」。', en: 'The answer is \'A pothole\'.' } }   /* 複習#3611 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '河流從高處急速落下所形成的地形是什麼?', f: '河流從高處急速落下所形成的地形是什麼？' , en: 'What landform forms when a river drops suddenly from a great height?' }, o: ['瀑布', '曲流', '沙洲', '平原'], oen: ['A waterfall', 'A meander', 'A sandbar', 'A plain'], a: 0, why: { s: '答案是「瀑布」。', f: '正確答案是「瀑布」。', en: 'The answer is \'A waterfall\'.' } }   /* 複習#3612 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '在彎曲的河道中,水流較快、侵蝕比較強的是哪一側?', f: '在彎曲的河道中，水流較快、侵蝕比較強的是哪一側？' , en: 'In a winding river channel, which side has faster flow and stronger erosion?' }, o: ['凹岸', '凸岸', '河床正中央', '兩岸完全一樣'], oen: ['The cut bank (concave side)', 'The point bar (convex side)', 'Right in the middle of the riverbed', 'Both sides are exactly the same'], a: 0, why: { s: '答案是「凹岸」。', f: '正確答案是「凹岸」。', en: 'The answer is \'The cut bank (concave side)\'.' } }   /* 複習#3613 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '在彎曲的河道中,水流較慢、容易堆積砂石的是哪一側?', f: '在彎曲的河道中，水流較慢、容易堆積砂石的是哪一側？' , en: 'In a winding river channel, which side has slower flow where sand and rock tend to deposit?' }, o: ['凹岸', '凸岸', '出海口', '上游源頭'], oen: ['The cut bank (concave side)', 'The point bar (convex side)', 'The river mouth', 'The upstream source'], a: 1, why: { s: '答案是「凸岸」。', f: '正確答案是「凸岸」。', en: 'The answer is \'The point bar (convex side)\'.' } }   /* 複習#3614 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '在河道彎曲的地方,房屋比較適合蓋在哪一側才安全?', f: '在河道彎曲的地方，房屋比較適合蓋在哪一側才安全？' , en: 'Along a winding stretch of river, which side is safer to build a house on?' }, o: ['凸岸', '凹岸', '河道正中央', '河床上'], oen: ['The point bar (convex side)', 'The cut bank (concave side)', 'Right in the middle of the channel', 'On the riverbed itself'], a: 0, why: { s: '答案是「凸岸」。', f: '正確答案是「凸岸」。', en: 'The answer is \'The point bar (convex side)\'.' } }   /* 複習#3615 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '做「流水作用」的模擬實驗時,把沙盤的坡度變陡,水流會怎麼樣?', f: '做「流水作用」的模擬實驗時，把沙盤的坡度變陡，水流會怎麼樣？' , en: 'In a simulation experiment on \'the action of flowing water,\' if you steepen the slope of the sand tray, what happens to the water flow?' }, o: ['流速變慢，堆積更多', '完全不會流動', '流速變快，侵蝕更明顯', '會往高處逆流'], oen: ['It slows down and deposits more', 'It doesn\'t flow at all', 'It speeds up and erosion becomes more obvious', 'It flows backward uphill'], a: 2, why: { s: '答案是「流速變快，侵蝕更明顯」。', f: '正確答案是「流速變快，侵蝕更明顯」。', en: 'The answer is \'It speeds up and erosion becomes more obvious\'.' } }   /* 複習#3616 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '河流中游常見、蜿蜒彎曲的河道稱為什麼?', f: '河流中游常見、蜿蜒彎曲的河道稱為什麼？' , en: 'What is the winding, meandering river channel commonly seen in a river\'s middle reaches called?' }, o: ['曲流', '峽谷', '海蝕洞', '河階'], oen: ['A meander', 'A canyon', 'A sea cave', 'A river terrace'], a: 0, why: { s: '答案是「曲流」。', f: '正確答案是「曲流」。', en: 'The answer is \'A meander\'.' } }   /* 複習#3617 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '河流流出山谷後因流速變慢,在山腳堆積成扇形的地形是什麼?', f: '河流流出山谷後因流速變慢，在山腳堆積成扇形的地形是什麼？' , en: 'What fan-shaped landform forms at the foot of a mountain when a river slows down after leaving a valley?' }, o: ['沖積扇', '海蝕平台', '壺穴', 'V 形谷'], oen: ['An alluvial fan', 'A wave-cut platform', 'A pothole', 'A V-shaped valley'], a: 0, why: { s: '答案是「沖積扇」。', f: '正確答案是「沖積扇」。', en: 'The answer is \'An alluvial fan\'.' } }   /* 複習#3618 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '海浪不斷拍打海崖底部,把岩石掏空後形成的地形是什麼?', f: '海浪不斷拍打海崖底部，把岩石掏空後形成的地形是什麼？' , en: 'Waves constantly battering the base of a sea cliff hollow out the rock — what landform does this create?' }, o: ['沙洲', '三角洲', '海蝕洞', '沖積扇'], oen: ['A sandbar', 'A delta', 'A sea cave', 'An alluvial fan'], a: 2, why: { s: '答案是「海蝕洞」。', f: '正確答案是「海蝕洞」。', en: 'The answer is \'A sea cave\'.' } }   /* 複習#3619 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '海浪長期沖刷,在岸邊留下平平的一大片石頭,退潮時才看得到,這叫什麼?', f: '海浪長期沖刷，在岸邊留下一大片平坦的石頭，退潮時才露出水面，這種地形稱為什麼？' , en: 'Waves wear the shore into a wide, flat area of rock that shows only at low tide. What is it called?' }, o: ['海蝕平台', '沙丘', '曲流', '河階'], oen: ['A wave-cut platform', 'A sand dune', 'A meander', 'A river terrace'], a: 0, why: { s: '答案是「海蝕平台」。', f: '正確答案是「海蝕平台」。', en: 'The answer is \'A wave-cut platform\'.' } }   /* 複習#3620 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '海岸邊被海水侵蝕之後殘留下來、孤立聳立的岩柱稱為什麼?', f: '海岸邊被海水侵蝕之後殘留下來、孤立聳立的岩柱稱為什麼？' , en: 'What is the isolated, standing rock pillar left behind after coastal erosion called?' }, o: ['海蝕洞', '沙洲', '潟湖', '海蝕柱'], oen: ['A sea cave', 'A sandbar', 'A lagoon', 'A sea stack'], a: 3, why: { s: '答案是「海蝕柱」。', f: '正確答案是「海蝕柱」。', en: 'The answer is \'A sea stack\'.' } }   /* 複習#3621 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '由海浪與海流搬運砂粒堆積而成的海岸地形是什麼?', f: '由海浪與海流搬運砂粒堆積而成的海岸地形是什麼？' , en: 'What coastal landform forms when waves and currents carry and deposit sand grains?' }, o: ['海蝕崖', '海蝕洞', '峽谷', '沙灘'], oen: ['A sea cliff', 'A sea cave', 'A canyon', 'A beach'], a: 3, why: { s: '答案是「沙灘」。', f: '正確答案是「沙灘」。', en: 'The answer is \'A beach\'.' } }   /* 複習#3622 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '向海中突出的陸地稱為什麼?', f: '向海中突出的陸地稱為什麼？' , en: 'What is a piece of land that juts out into the sea called?' }, o: ['灣澳', '岬角', '沙洲', '河階'], oen: ['A bay', 'A headland (cape)', 'A sandbar', 'A river terrace'], a: 1, why: { s: '答案是「岬角」。', f: '正確答案是「岬角」。', en: 'The answer is \'A headland (cape)\'.' } }   /* 複習#3623 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '海岸地形的形成,是哪些作用長期進行的結果?', f: '海岸地形的形成，主要是哪些作用長期進行的結果？' , en: 'Coastal landforms form as the long-term result of which processes?' }, o: ['海水的侵蝕、搬運與堆積', '火山不斷噴發', '地震反覆搖晃', '人類的建築工程'], oen: ['Erosion, transport, and deposition by seawater', 'Continuous volcanic eruptions', 'Repeated earthquake shaking', 'Human construction work'], a: 0, why: { s: '答案是「海水的侵蝕、搬運與堆積」。', f: '正確答案是「海水的侵蝕、搬運與堆積」。', en: 'The answer is \'Erosion, transport, and deposition by seawater\'.' } }   /* 複習#3624 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '哪一個「不是」流水作用造成的地形?', f: '下列何者「不是」流水作用造成的地形？' , en: 'Which of these is NOT a landform created by flowing water?' }, o: ['火山口', '峽谷', '三角洲', '曲流'], oen: ['A volcanic crater', 'A canyon', 'A delta', 'A meander'], a: 0, why: { s: '答案是「火山口」。', f: '正確答案是「火山口」。', en: 'The answer is \'A volcanic crater\'.' } }   /* 複習#3625 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '岩石依照形成的原因,可以分成哪三大類?', f: '岩石依照形成的原因，可以分成哪三大類？' , en: 'Based on how they form, rocks can be divided into which three major categories?' }, o: ['硬岩、軟岩、中岩', '大岩、中岩、小岩', '火成岩、沉積岩、變質岩', '黑岩、白岩、紅岩'], oen: ['Hard rock, soft rock, medium rock', 'Big rock, medium rock, small rock', 'Igneous, sedimentary, and metamorphic rock', 'Black rock, white rock, red rock'], a: 2, why: { s: '答案是「火成岩、沉積岩、變質岩」。', f: '正確答案是「火成岩、沉積岩、變質岩」。', en: 'The answer is \'Igneous, sedimentary, and metamorphic rock\'.' } }   /* 複習#3626 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '岩漿冷卻凝固後形成的岩石屬於哪一類?', f: '岩漿冷卻凝固後形成的岩石屬於哪一類？' , en: 'Which category does rock formed from cooled, solidified magma belong to?' }, o: ['沉積岩', '變質岩', '化石', '火成岩'], oen: ['Sedimentary rock', 'Metamorphic rock', 'Fossil', 'Igneous rock'], a: 3, why: { s: '答案是「火成岩」。', f: '正確答案是「火成岩」。', en: 'The answer is \'Igneous rock\'.' } }   /* 複習#3627 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '砂、泥等碎屑一層層堆積並膠結而成的岩石屬於哪一類?', f: '砂、泥等碎屑一層層堆積並膠結而成的岩石屬於哪一類？' , en: 'Which category does rock formed from layers of sand, mud, and other fragments settling and cementing together belong to?' }, o: ['沉積岩', '火成岩', '變質岩', '礦物'], oen: ['Sedimentary rock', 'Igneous rock', 'Metamorphic rock', 'Mineral'], a: 0, why: { s: '答案是「沉積岩」。', f: '正確答案是「沉積岩」。', en: 'The answer is \'Sedimentary rock\'.' } }   /* 複習#3628 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '岩石在地底受到高溫、高壓而改變性質後形成的岩石屬於哪一類?', f: '岩石在地底受到高溫、高壓而改變性質後形成的岩石屬於哪一類？' , en: 'Which category does rock formed when its properties change under high heat and pressure underground belong to?' }, o: ['火成岩', '變質岩', '沉積岩', '土壤'], oen: ['Igneous rock', 'Metamorphic rock', 'Sedimentary rock', 'Soil'], a: 1, why: { s: '答案是「變質岩」。', f: '正確答案是「變質岩」。', en: 'The answer is \'Metamorphic rock\'.' } }   /* 複習#3629 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '哪一個是常見的火成岩?', f: '下列何者是常見的火成岩？' , en: 'Which of these is a common igneous rock?' }, o: ['砂岩', '頁岩', '花崗岩', '大理岩'], oen: ['Sandstone', 'Shale', 'Granite', 'Marble'], a: 2, why: { s: '答案是「花崗岩」。', f: '正確答案是「花崗岩」。', en: 'The answer is \'Granite\'.' } }   /* 複習#3630 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '哪一個是常見的沉積岩?', f: '下列何者是常見的沉積岩？' , en: 'Which of these is a common sedimentary rock?' }, o: ['安山岩', '大理岩', '砂岩', '片岩'], oen: ['Andesite', 'Marble', 'Sandstone', 'Schist'], a: 2, why: { s: '答案是「砂岩」。', f: '正確答案是「砂岩」。', en: 'The answer is \'Sandstone\'.' } }   /* 複習#3631 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '石灰岩受到高溫、高壓作用後,會變成哪一種岩石?', f: '石灰岩受到高溫、高壓作用後，會變成哪一種岩石？' , en: 'What does limestone turn into under high heat and pressure?' }, o: ['花崗岩', '砂岩', '大理岩', '頁岩'], oen: ['Granite', 'Sandstone', 'Marble', 'Shale'], a: 2, why: { s: '答案是「大理岩」。', f: '正確答案是「大理岩」。', en: 'The answer is \'Marble\'.' } }   /* 複習#3632 */,
    { cr: '6a3', engine: 'quiz', sec: 20, pic: 'rock_r12.png', q: { s: '岩石是由什麼組成的?', f: '岩石主要是由什麼組成的？' , en: 'What is rock mainly made of?' }, o: ['塑膠', '礦物', '金屬棒', '玻璃纖維'], oen: ['Plastic', 'Minerals', 'Metal rods', 'Fibreglass'], a: 1, why: { s: '答案是「礦物」。', f: '正確答案是「礦物」。', en: 'The answer is \'Minerals\'.' } }   /* 複習#3633 */,
    { cr: '6a3', engine: 'quiz', sec: 20, pic: 'rock_r05.png', q: { s: '哪一個「不是」用來辨認礦物的特徵?', f: '下列何者「不是」用來辨認礦物的特徵？' , en: 'Which of these is NOT used to identify a mineral?' }, o: ['顏色', '硬度', '條痕', '採集當天的天氣'], oen: ['Colour', 'Hardness', 'Streak', 'The weather on the day it was collected'], a: 3, why: { s: '答案是「採集當天的天氣」。', f: '正確答案是「採集當天的天氣」。', en: 'The answer is \'The weather on the day it was collected\'.' } }   /* 複習#3634 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '把礦物在白色瓷板上摩擦所留下的粉末顏色,稱為什麼?', f: '把礦物在白色瓷板上摩擦所留下的粉末顏色，稱為什麼？' , en: 'What is it called when you rub a mineral on a white porcelain plate and look at the colour of the powder left behind?' }, o: ['光澤', '條痕', '硬度', '結晶'], oen: ['Lustre', 'Streak', 'Hardness', 'Crystallisation'], a: 1, why: { s: '答案是「條痕」。', f: '正確答案是「條痕」。', en: 'The answer is \'Streak\'.' } }   /* 複習#3635 */,
    { cr: '6a3', engine: 'quiz', sec: 20, pic: 'rock_r06.png', q: { s: '兩種礦物互相刻畫時,能在對方表面留下刮痕的那一個,代表什麼?', f: '兩種礦物互相刻畫時，能在對方表面留下刮痕的那一個，代表什麼？' , en: 'When two minerals are scratched against each other, the one that leaves a scratch on the other\'s surface — what does this show?' }, o: ['硬度比較小', '顏色比較深', '重量比較輕', '硬度比較大'], oen: ['It has lower hardness', 'It has a darker colour', 'It\'s lighter in weight', 'It has higher hardness'], a: 3, why: { s: '答案是「硬度比較大」。', f: '正確答案是「硬度比較大」。', en: 'The answer is \'It has higher hardness\'.' } }   /* 複習#3636 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '哪一種礦物常被用來製作鉛筆芯?', f: '下列哪一種礦物常被用來製作鉛筆芯？' , en: 'Which mineral is commonly used to make pencil lead?' }, o: ['石英', '方解石', '長石', '石墨'], oen: ['Quartz', 'Calcite', 'Feldspar', 'Graphite'], a: 3, why: { s: '答案是「石墨」。', f: '正確答案是「石墨」。', en: 'The answer is \'Graphite\'.' } }   /* 複習#3637 */,
    { cr: '6a3', engine: 'quiz', sec: 20, pic: 'rock_r04.png', q: { s: '大理岩常被用來做建築地板與雕像,主要原因是什麼?', f: '大理岩常被用來做建築地板與雕像，主要原因是什麼？' , en: 'Marble is often used for building floors and statues — what\'s the main reason?' }, o: ['質地鬆軟很好挖', '質地緻密而且花紋美觀', '本身會發光', '具有很強的磁性'], oen: ['It\'s soft and easy to dig', 'It\'s dense with a beautiful pattern', 'It glows on its own', 'It\'s strongly magnetic'], a: 1, why: { s: '答案是「質地緻密而且花紋美觀」。', f: '正確答案是「質地緻密而且花紋美觀」。', en: 'The answer is \'It\'s dense with a beautiful pattern\'.' } }   /* 複習#3638 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '岩石受到風吹、日曬、雨淋或生物作用而崩解、碎裂,稱為什麼?', f: '岩石受到風吹、日曬、雨淋或生物作用而崩解、碎裂，稱為什麼？' , en: 'What is it called when rock breaks down and crumbles from wind, sun, rain, or the action of living things?' }, o: ['搬運作用', '堆積作用', '風化作用', '凝結作用'], oen: ['Transport', 'Deposition', 'Weathering', 'Condensation'], a: 2, why: { s: '答案是「風化作用」。', f: '正確答案是「風化作用」。', en: 'The answer is \'Weathering\'.' } }   /* 複習#3639 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '植物的根長進岩石縫隙中,把岩石撐裂,這屬於哪一種作用?', f: '植物的根長進岩石縫隙中，把岩石撐裂，這屬於哪一種作用？' , en: 'A plant\'s roots grow into a crack in a rock and split it apart — what kind of process is this?' }, o: ['火山作用', '生物造成的風化', '地震作用', '堆積作用'], oen: ['Volcanic action', 'Weathering caused by living things', 'Earthquake action', 'Deposition'], a: 1, why: { s: '答案是「生物造成的風化」。', f: '正確答案是「生物造成的風化」。', en: 'The answer is \'Weathering caused by living things\'.' } }   /* 複習#3640 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '土壤是由什麼組成的?', f: '土壤主要是由什麼組成的？' , en: 'What is soil made of?' }, o: ['純水與空氣', '塑膠與金屬碎片', '尚未冷卻的岩漿', '岩石風化後的碎屑與生物遺骸分解的物質'], oen: ['Pure water and air', 'Plastic and metal fragments', 'Magma that hasn\'t cooled yet', 'Weathered rock fragments and decomposed remains of living things'], a: 3, why: { s: '答案是「岩石風化後的碎屑與生物遺骸分解的物質」。', f: '正確答案是「岩石風化後的碎屑與生物遺骸分解的物質」。', en: 'The answer is \'Weathered rock fragments and decomposed remains of living things\'.' } }   /* 複習#3641 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '土壤,哪一個正確?', f: '下列關於土壤的敘述，何者正確？' , en: 'Which statement about soil is correct?' }, o: ['土壤是工廠人工製造的', '土壤裡完全沒有空氣', '動物與植物的生存都需要土壤', '土壤只要一天就能形成'], oen: ['Soil is manufactured in factories', 'Soil has no air in it at all', 'Both animals and plants need soil to survive', 'Soil can form in just one day'], a: 2, why: { s: '答案是「動物與植物的生存都需要土壤」。', f: '正確答案是「動物與植物的生存都需要土壤」。', en: 'The answer is \'Both animals and plants need soil to survive\'.' } }   /* 複習#3642 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '保存在地層中的古代生物遺骸或生活痕跡,稱為什麼?', f: '保存在地層中的古代生物遺骸或生活痕跡，稱為什麼？' , en: 'What is it called when ancient remains of living things or traces of their activity are preserved in rock layers?' }, o: ['化石', '礦物', '岩漿', '土壤'], oen: ['A fossil', 'A mineral', 'Magma', 'Soil'], a: 0, why: { s: '答案是「化石」。', f: '正確答案是「化石」。', en: 'The answer is \'A fossil\'.' } }   /* 複習#3643 */,
    { cr: '6a3', engine: 'quiz', sec: 20, pic: 'rock_r07.png', q: { s: '研究化石對我們最大的幫助是什麼?', f: '研究化石對我們最大的幫助是什麼？' , en: 'What is the biggest benefit of studying fossils?' }, o: ['認識古代生物的樣貌與當時的環境', '預測明天的天氣', '製造電力', '測量氣壓變化'], oen: ['Understanding what ancient creatures looked like and their environment at the time', 'Predicting tomorrow\'s weather', 'Generating electricity', 'Measuring changes in air pressure'], a: 0, why: { s: '答案是「認識古代生物的樣貌與當時的環境」。', f: '正確答案是「認識古代生物的樣貌與當時的環境」。', en: 'The answer is \'Understanding what ancient creatures looked like and their environment at the time\'.' } }   /* 複習#3644 */,
    { cr: '6a3', engine: 'quiz', sec: 20, pic: 'rock_r07.png', q: { s: '在高山上發現海洋生物的化石,最合理的解釋是什麼?', f: '在高山上發現海洋生物的化石，最合理的解釋是什麼？' , en: 'Finding a marine fossil high in the mountains — what\'s the most reasonable explanation?' }, o: ['海洋生物會自己爬上山', '一定是有人把化石搬上去', '這裡的地層曾經在海裡，後來被抬升', '化石自己會移動位置'], oen: ['Marine creatures can climb mountains on their own', 'Someone must have carried the fossil up there', 'This rock layer was once under the sea and was later uplifted', 'Fossils can move on their own'], a: 2, why: { s: '答案是「這裡的地層曾經在海裡，後來被抬升」。', f: '正確答案是「這裡的地層曾經在海裡，後來被抬升」。', en: 'The answer is \'This rock layer was once under the sea and was later uplifted\'.' } }   /* 複習#3645 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '岩石與礦物在生活中的應用,哪一個說法正確?', f: '關於岩石與礦物在生活中的應用，下列敘述何者正確？' , en: 'Which statement about the everyday uses of rocks and minerals is correct?' }, o: ['岩石完全沒有任何用途', '花崗岩常被用來做建築的石材', '礦物只能拿來觀賞', '所有岩石都非常輕'], oen: ['Rock has absolutely no use at all', 'Granite is often used as building stone', 'Minerals can only be looked at, not used', 'All rocks are very light'], a: 1, why: { s: '答案是「花崗岩常被用來做建築的石材」。', f: '正確答案是「花崗岩常被用來做建築的石材」。', en: 'The answer is \'Granite is often used as building stone\'.' } }   /* 複習#3646 */,
    { cr: '6a3', engine: 'quiz', sec: 20, q: { s: '自然景觀與環境一旦被改變或破壞,會怎麼樣?', f: '自然景觀與環境一旦被改變或破壞，通常會怎麼樣？' , en: 'Once a natural landscape or environment is changed or damaged, what usually happens?' }, o: ['一天之內就能復原', '完全不會受到影響', '會自動變得更漂亮', '極難恢復原狀'], oen: ['It can recover within a day', 'It\'s completely unaffected', 'It automatically becomes more beautiful', 'It\'s extremely hard to restore to its original state'], a: 3, why: { s: '答案是「極難恢復原狀」。', f: '正確答案是「極難恢復原狀」。', en: 'The answer is \'It\'s extremely hard to restore to its original state\'.' } }   /* 複習#3647 */,
    { cr: '6a3', engine: 'quiz', sec: 20, pic: 'teaorder_t13.webp', q: { s: '到河邊或海邊進行戶外觀察時,最重要的原則是什麼?', f: '到河邊或海邊進行戶外觀察時，最重要的原則是什麼？' , en: 'What\'s the most important principle when observing outdoors by a river or the sea?' }, o: ['盡量帶走越多石頭越好', '在岩石上刻字留念', '把垃圾直接留在原地', '注意自身安全，並且不隨意破壞環境'], oen: ['Take home as many rocks as possible', 'Carve your name into the rocks as a keepsake', 'Leave your trash right where you are', 'Stay safe, and don\'t damage the environment carelessly'], a: 3, why: { s: '答案是「注意自身安全，並且不隨意破壞環境」。', f: '正確答案是「注意自身安全，並且不隨意破壞環境」。', en: 'The answer is \'Stay safe, and don\'t damage the environment carelessly\'.' } }   /* 複習#3648 */,
    { cr: '6a3', engine: 'quiz', sec: 20, pic: 'teaorder_t12.webp', q: { s: '河流的侵蝕、搬運、堆積三種作用,主要受什麼因素影響最大?', f: '河流的侵蝕、搬運、堆積三種作用，主要受什麼因素影響最大？' , en: 'Of a river\'s three processes — erosion, transport, and deposition — what factor influences them most?' }, o: ['河水的顏色', '水流的速度', '岸邊花草的多寡', '天空的雲量'], oen: ['The colour of the water', 'The speed of the flow', 'How much vegetation lines the banks', 'How many clouds are in the sky'], a: 1, why: { s: '答案是「水流的速度」。', f: '正確答案是「水流的速度」。', en: 'The answer is \'The speed of the flow\'.' } }   /* 複習#3649 */,
    { cr: '6a3', engine: 'quiz', sec: 20, pic: 'history_hi02.png', q: { s: '綜合本單元,「大地會不斷變動」最主要的原因是什麼?', f: '綜合本單元，「大地會不斷變動」最主要的原因是什麼？' , en: 'Bringing this unit together, what\'s the main reason \'the land is constantly changing\'?' }, o: ['地表從來不會改變', '只有人類才能改變地表', '岩石本身會自己長大', '流水、風和波浪等作用長期改變地表'], oen: ['The surface never changes at all', 'Only humans can change the land\'s surface', 'Rocks grow on their own', 'Long-term processes like flowing water, wind, and waves reshape the land\'s surface'], a: 3, why: { s: '答案是「流水、風和波浪等作用長期改變地表」。', f: '正確答案是「流水、風和波浪等作用長期改變地表」。', en: 'The answer is \'Long-term processes like flowing water, wind, and waves reshape the land\'s surface\'.' } }   /* 複習#3650 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '如何減少地震造成的生命財產損失?', f: '如何減少地震造成的生命財產損失？' , en: 'How can you reduce loss of life and property from an earthquake?' }, o: ['地震時再找安全避難處就好了', '地震時儘速躲在窗戶邊', '正在使用時，要關閉瓦斯開關', '地震後不必聽從指示疏散'], oen: ['Just find a safe place to shelter once the quake hits', 'Rush to hide by a window during the quake', 'Turn off the gas valve if it\'s currently in use', 'No need to follow evacuation instructions after a quake'], a: 2, why: { s: '答案是「正在使用時，要關閉瓦斯開關」。', f: '正確答案是「正在使用時，要關閉瓦斯開關」。', en: 'The answer is \'turn off the gas valve if it\'s currently in use\'.' } }   /* 複習#34647 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '砍伐森林,並將山坡地開發為民宿後可能會造成什麼影響?', f: '砍伐森林，並將山坡地開發為民宿後可能會造成什麼影響？' , en: 'What impact might come from clearing forest and developing hillside land into guesthouses?' }, o: ['原本住在這裡的動物失去居住地', '山坡地的水土保持功能變強', '土石流的可能性降低', '吸引許多候鳥飛來棲息'], oen: ['Animals that lived there lose their habitat', 'Slope water and soil conservation gets stronger', 'The chance of a landslide decreases', 'It attracts many migratory birds to roost there'], a: 0, why: { s: '答案是「原本住在這裡的動物失去居住地」。', f: '正確答案是「原本住在這裡的動物失去居住地」。', en: 'The answer is \'animals that lived there lose their habitat\'.' } }   /* 複習#34648 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '地震報告資料裡不會包含哪一個?', f: '地震報告資料裡不會包含下列哪一項？' , en: 'Which of these would NOT be included in an earthquake report?' }, o: ['時間', '日期', '震央', '氣溫'], oen: ['Time', 'Date', 'Epicentre', 'Air temperature'], a: 3, why: { s: '答案是「氣溫」。', f: '正確答案是「氣溫」。', en: 'The answer is \'air temperature\'.' } }   /* 複習#34649 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '為了減少地震時受到的損失,平時可以做好什麼準備?', f: '為了減少地震時受到的損失，平時可以做好什麼準備？' , en: 'What preparation can you make ahead of time to reduce earthquake losses?' }, o: ['加強在地震時的安全防護觀念', '將室內的家具固定好', '易碎物品或重物不要放在高處', '以上皆是'], oen: ['Strengthening your earthquake safety awareness', 'Anchoring furniture in your home', 'Not keeping fragile or heavy items up high', 'All of the above'], a: 3, why: { s: '答案是「以上皆是」。', f: '正確答案是「以上皆是」。', en: 'The answer is \'all of the above\'.' } }   /* 複習#34650 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '小惠利用土堆和澆水器模擬下雨的情形澆水器的水量多寡對土堆有什麼影響?', f: '小惠利用土堆和澆水器模擬下雨的情形。請問澆水器的水量多寡對土堆有什麼影響？' , en: 'Hui uses a soil mound and a watering can to simulate rain — how does the amount of water affect the soil mound?' }, o: ['水量愈多，泥沙流失愈多', '水量愈多，土堆會變得愈高', '水量愈少，泥沙流失愈多', '不管水量多寡，對土堆都不會造成影響'], oen: ['More water means more soil and sand washed away', 'More water means the mound gets taller', 'Less water means more soil and sand washed away', 'No matter the amount of water, the mound is unaffected'], a: 0, why: { s: '答案是「水量愈多，泥沙流失愈多」。', f: '正確答案是「水量愈多，泥沙流失愈多」。', en: 'The answer is \'more water means more soil and sand washed away\'.' } }   /* 複習#34651 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '怎麼做可以避免土石流發生?', f: '怎麼做可以避免土石流發生？' , en: 'What can be done to prevent landslides and mudslides?' }, o: ['開墾山坡地', '減少開墾山坡地', '傾倒廢水', '搭乘大眾運輸工具'], oen: ['Clear more hillside land', 'Clear less hillside land', 'Dump wastewater', 'Take public transportation'], a: 1, why: { s: '答案是「減少開墾山坡地」。', f: '正確答案是「減少開墾山坡地」。', en: 'The answer is \'clear less hillside land\'.' } }   /* 複習#34652 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '查看地震報告資料時,不會有哪一個?', f: '查看地震報告資料時，不會有下列哪一項？' , en: 'Which of these would NOT appear when checking earthquake report data?' }, o: ['降雨量', '地震深度', '各地最大震度', '震央位置'], oen: ['Rainfall amount', 'Earthquake depth', 'Maximum intensity in each area', 'Epicentre location'], a: 0, why: { s: '答案是「降雨量」。', f: '正確答案是「降雨量」。', en: 'The answer is \'rainfall amount\'.' } }   /* 複習#34653 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '地震造成的災害很可怕,因此平時可以做好哪些準備呢?', f: '地震造成的災害很可怕，因此平時可以做好哪些準備呢？' , en: 'Earthquake damage is frightening — what preparations can be made ahead of time?' }, o: ['加強自己及家人在地震時的安全防護要領', '室內的家具固定好，桌上不要放重的或易碎的物品', '東西隨時歸位，避免地震發生時阻礙逃生動線', '以上皆是'], oen: ['Strengthening earthquake safety know-how for yourself and family', 'Anchoring indoor furniture, keeping heavy or fragile items off tables', 'Keeping things put away to avoid blocking escape routes during a quake', 'All of the above'], a: 3, why: { s: '答案是「以上皆是」。', f: '正確答案是「以上皆是」。', en: 'The answer is \'all of the above\'.' } }   /* 複習#34654 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '地表環境,哪一個錯誤?', f: '關於地表環境的敘述，下列哪一項錯誤？' , en: 'Which statement about the surface environment is incorrect?' }, o: ['地表環境中只有生物存在', '某些地方會有茂盛的森林', '人類可能會在地表上興建房子', '在某些地表環境中，會發現溪流通過'], oen: ['Only living things exist in the surface environment', 'Some places have lush forests', 'Humans may build houses on the land surface', 'Some surface environments have streams running through them'], a: 0, why: { s: '答案是「地表環境中只有生物存在」。', f: '正確答案是「地表環境中只有生物存在」。', en: 'The answer is \'only living things exist in the surface environment\'.' } }   /* 複習#34655 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '用手觸摸物質時,哪一種感覺最細緻?', f: '用手觸摸下列物質時，哪一種感覺最細緻？' , en: 'Which of these feels the finest to the touch?' }, o: ['礫石', '砂', '土壤', '岩石'], oen: ['Gravel', 'Sand', 'Soil', 'Rock'], a: 2, why: { s: '答案是「土壤」。', f: '正確答案是「土壤」。', en: 'The answer is \'soil\'.' } }   /* 複習#34656 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '地震過後,小易家裡的牆壁上出現了裂縫,他應該怎麼辦?', f: '地震過後，小易家裡的牆壁上出現了裂縫，請問他應該怎麼辦？' , en: 'After an earthquake, Yi finds a crack in the wall at home — what should he do?' }, o: ['這是歷史的痕跡，應該要留下來當作紀念', '只要下雨天時，牆壁不會漏水就沒關係', '請專業人士來檢修', '用油漆粉刷一下就可以了'], oen: ['It\'s a mark of history, so it should be kept as a memento', 'As long as the wall doesn\'t leak when it rains, it\'s fine', 'Have a professional come inspect and repair it', 'Just paint over it and it\'ll be fine'], a: 2, why: { s: '答案是「請專業人士來檢修」。', f: '正確答案是「請專業人士來檢修」。', en: 'The answer is \'have a professional come inspect and repair it\'.' } }   /* 複習#34657 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '動物和牠適合的生活環境,配對哪一個錯誤?', f: '關於動物和牠適合的生活環境，下列配對哪一項錯誤？' , en: 'Which pairing of an animal with its suitable habitat is incorrect?' }, o: ['臺灣長鬃山羊：山地', '石虎：丘陵', '珠頸斑鳩：平原', '梅花鹿：河川'], oen: ['Formosan serow: mountains', 'Leopard cat: hills', 'Spotted dove: plains', 'Sika deer: rivers'], a: 3, why: { s: '答案是「梅花鹿：河川」。', f: '正確答案是「梅花鹿：河川」。', en: 'The answer is \'sika deer: rivers\'.' } }   /* 複習#34659 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '雨水對地表產生的影響,哪一個說法錯誤?', f: '關於雨水對地表產生的影響，下列哪一項敘述錯誤？' , en: 'Which statement about rainwater\'s effect on the land surface is incorrect?' }, o: ['雨水擁有搬運地表物質的能力', '顆粒愈小的物質，愈容易被雨水搬動', '雨量愈大時，物質因被雨水沖刷而移動的速度愈慢', '當環境因雨水作用而產生新樣貌後，會暫時趨於穩定'], oen: ['Rainwater can transport material on the surface', 'Smaller particles are more easily moved by rainwater', 'The heavier the rain, the slower material moves when washed by it', 'Once rain reshapes an environment, it tends to settle into stability for a while'], a: 2, why: { s: '答案是「雨量愈大時，物質因被雨水沖刷而移動的速度愈慢」。', f: '正確答案是「雨量愈大時，物質因被雨水沖刷而移動的速度愈慢」。', en: 'The answer is \'the heavier the rain, the slower material moves when washed by it\'.' } }   /* 複習#34662 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '平常應該做什麼準備以降低地震導致的災害?', f: '平常應該做什麼準備以降低地震導致的災害？' , en: 'What preparation should be made regularly to reduce earthquake damage?' }, o: ['增加圖書館的藏書', '設置藝術走廊', '開闢有機菜園', '固定易掉落的物品'], oen: ['Adding more books to the library', 'Setting up an art corridor', 'Starting an organic vegetable garden', 'Anchoring items that could easily fall'], a: 3, why: { s: '答案是「固定易掉落的物品」。', f: '正確答案是「固定易掉落的物品」。', en: 'The answer is \'anchoring items that could easily fall\'.' } }   /* 複習#34663 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '哪個地形高低起伏最小,適合珠頸斑鳩和梅花鹿生存?', f: '下列哪個地形高低起伏最小，適合珠頸斑鳩和梅花鹿生存？' , en: 'Which landform has the least variation in elevation, suitable for spotted doves and sika deer to live?' }, o: ['台地', '盆地', '丘陵', '平原'], oen: ['Tableland', 'Basin', 'Hills', 'Plain'], a: 3, why: { s: '答案是「平原」。', f: '正確答案是「平原」。', en: 'The answer is \'plain\'.' } }   /* 複習#34664 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '地震報告中不會看到哪項訊息?', f: '地震報告中不會看到哪項訊息？' , en: 'Which piece of information would NOT appear in an earthquake report?' }, o: ['當時氣溫', '震央位置', '發生日期', '各地最大震度'], oen: ['The temperature at the time', 'Epicentre location', 'Date it occurred', 'Maximum intensity in each area'], a: 0, why: { s: '答案是「當時氣溫」。', f: '正確答案是「當時氣溫」。', en: 'The answer is \'the temperature at the time\'.' } }   /* 複習#34666 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '臺灣有些河川具有流速快且坡度陡的特性,哪一種動物會生活在這種河川中?', f: '臺灣有些河川具有流速快且坡度陡的特性，哪一種動物通常會生活在這種河川中？' , en: 'Some of Taiwan\'s rivers flow fast on steep slopes — which animal lives in rivers like these?' }, o: ['珠頸斑鳩', '梅花鹿', '馬口魚', '臺灣長鬃山羊'], oen: ['Spotted dove', 'Sika deer', 'Zacco fish', 'Formosan serow'], a: 2, why: { s: '答案是「馬口魚」。', f: '正確答案是「馬口魚」。', en: 'The answer is \'zacco fish\'.' } }   /* 複習#34667 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '在「雨水大小對地表的影響」的實驗中,當澆在土堆上方的水量變大時,會產生什麼現象?', f: '在「雨水大小對地表的影響」的實驗中，當澆在土堆上方的水量變大時，會產生什麼現象？' , en: 'In the \'effect of rainfall amount on the land surface\' experiment, what happens when you increase the water poured onto the soil mound?' }, o: ['有較大的物質被搬走', '土堆不再出現溝紋', '土堆變得乾乾的', '土堆高度變高'], oen: ['Larger material gets washed away', 'Grooves stop appearing on the mound', 'The mound gets drier', 'The mound\'s height increases'], a: 0, why: { s: '答案是「有較大的物質被搬走」。', f: '正確答案是「有較大的物質被搬走」。', en: 'The answer is \'larger material gets washed away\'.' } }   /* 複習#34668 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '進行「雨水大小對地表的影響」實驗時,如果將水量加大,會發生什麼現象?', f: '進行「雨水大小對地表的影響」實驗時，如果將水量加大，會發生什麼現象？' , en: 'In the \'effect of rainfall amount on the land surface\' experiment, what happens if you increase the water amount?' }, o: ['土堆的高度變高', '土堆變得比較乾', '被沖下來的物質顆粒變大', '土堆慢慢恢復成澆水前的樣子'], oen: ['The mound\'s height increases', 'The mound becomes drier', 'The washed-away material has larger grains', 'The mound slowly returns to its pre-watering shape'], a: 2, why: { s: '答案是「被沖下來的物質顆粒變大」。', f: '正確答案是「被沖下來的物質顆粒變大」。', en: 'The answer is \'the washed-away material has larger grains\'.' } }   /* 複習#34669 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '臺灣有許多不同類型的地形,這些地形,哪一個正確?', f: '臺灣有許多不同類型的地形，關於這些地形的敘述，下列哪一項正確？' , en: 'Taiwan has many different types of terrain — which statement is correct?' }, o: ['在臺灣看不到台地地形', '嘉南平原是臺灣面積最大的平原', '臺灣第一高峰是火炎山', '玉山位於苗栗，屬於丘陵地形'], oen: ['Tableland terrain can\'t be found in Taiwan', 'The Chianan Plain is Taiwan\'s largest plain', 'Huoyan Mountain is Taiwan\'s tallest peak', 'Yushan is in Miaoli and counts as hill terrain'], a: 1, why: { s: '答案是「嘉南平原是臺灣面積最大的平原」。', f: '正確答案是「嘉南平原是臺灣面積最大的平原」。', en: 'The answer is \'the Chianan Plain is Taiwan\'s largest plain\'.' } }   /* 複習#34670 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '地震哪一個錯誤?', f: '下列關於地震的敘述哪一項錯誤？' , en: 'Which statement about earthquakes is incorrect?' }, o: ['地震雖然是天災，但是以目前科技可以非常準確的預測', '在地震報告中，可以看到地震發生的時間和日期', '想要知道地震的相關資料，可以在中央氣象署的網站上查到', '地震時要拿物品保護頭部和頸部，避免被掉落的物品擊中'], oen: ['Although a natural disaster, current technology can predict earthquakes very accurately', 'Earthquake reports show the time and date it occurred', 'You can find earthquake data on the Central Weather Administration\'s website', 'Cover your head and neck with something during a quake to avoid falling debris'], a: 0, why: { s: '答案是「地震雖然是天災，但是以目前科技可以非常準確的預測」。', f: '正確答案是「地震雖然是天災，但是以目前科技可以非常準確的預測」。', en: 'The answer is \'although a natural disaster, current technology can predict earthquakes very accurately\'.' } }   /* 複習#34673 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '地震發生時,不會發生哪一種現象?', f: '地震發生時，不會發生下列哪一種現象？' , en: 'Which of these would NOT happen during an earthquake?' }, o: ['懸掛物搖晃', '房屋搖動', '水庫蓄水量增加', '牆壁產生裂縫'], oen: ['Hanging objects swinging', 'Buildings shaking', 'Reservoir water levels rising', 'Cracks appearing in walls'], a: 2, why: { s: '答案是「水庫蓄水量增加」。', f: '正確答案是「水庫蓄水量增加」。', en: 'The answer is \'reservoir water levels rising\'.' } }   /* 複習#34674 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '想知道「下大雨」和「下小雨」對土堆有什麼不同,做實驗時要改變哪一項?', f: '想比較「下大雨」和「下小雨」對土堆的影響，做實驗時必須改變哪一項？' , en: 'You want to compare how heavy rain and light rain change a soil mound. What must you change in the experiment?' }, o: ['土堆的特性', '澆水的多少', '實驗的地點', '土堆的高度'], oen: ['The properties of the soil mound', 'How much water is poured', 'The location of the experiment', 'The height of the soil mound'], a: 1, why: { s: '答案是「澆水的多少」。', f: '一次只改變一項：澆水多代表大雨、澆水少代表小雨，其他條件都要相同。', en: 'The answer is \'how much water is poured\'. Change only one thing at a time and keep the rest the same.' } }   /* 複習#34675 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '位於苗栗的火炎山屬於什麼地形呢?', f: '位於苗栗的火炎山屬於什麼地形呢？' , en: 'What kind of terrain is Huoyan Mountain in Miaoli?' }, o: ['盆地', '山地', '丘陵', '台地'], oen: ['Basin', 'Mountain', 'Hills', 'Tableland'], a: 2, why: { s: '答案是「丘陵」。', f: '正確答案是「丘陵」。', en: 'The answer is \'hills\'.' } }   /* 複習#34676 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '小豪在土堆上持續澆水,模擬下雨的情況哪一個說法錯誤?', f: '小豪在土堆上持續澆水，模擬下雨的情況。下列哪一項敘述錯誤？' , en: 'Hao keeps pouring water onto a soil mound to simulate rain — which statement is incorrect?' }, o: ['土堆的顏色變深了', '土堆上出現像河流一樣的溝紋', '土堆的高度漸漸變矮了', '愈大的泥土或砂石會被水搬運到愈遠的地方'], oen: ['The colour of the mound gets darker', 'River-like grooves appear on the mound', 'The mound\'s height gradually gets shorter', 'The bigger the soil or gravel, the farther it gets carried by the water'], a: 3, why: { s: '答案是「愈大的泥土或砂石會被水搬運到愈遠的地方」。', f: '正確答案是「愈大的泥土或砂石會被水搬運到愈遠的地方」。', en: 'The answer is \'the bigger the soil or gravel, the farther it gets carried by the water\'.' } }   /* 複習#34677 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '哪一種動物生活在地勢平緩的平原?', f: '下列哪一種動物通常生活在地勢平緩的平原？' , en: 'Which animal lives on flat, gently sloping plains?' }, o: ['臺灣水鹿', '珠頸斑鳩', '斯文豪氏赤蛙', '臺灣長鬃山羊'], oen: ['Formosan sambar deer', 'Spotted dove', 'Swinhoe\'s frog', 'Formosan serow'], a: 1, why: { s: '答案是「珠頸斑鳩」。', f: '正確答案是「珠頸斑鳩」。', en: 'The answer is \'spotted dove\'.' } }   /* 複習#34678 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '哪項是地震可能帶來的災害?', f: '下列哪項是地震可能帶來的災害？' , en: 'Which of these is a disaster an earthquake might cause?' }, o: ['地表隆起', '高處物品掉落', '橋梁斷裂', '以上都有可能'], oen: ['Ground uplift', 'Objects falling from height', 'Bridges collapsing', 'All of the above are possible'], a: 3, why: { s: '答案是「以上都有可能」。', f: '正確答案是「以上都有可能」。', en: 'The answer is \'all of the above are possible\'.' } }   /* 複習#34679 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '民國88年9月21日,臺灣中部發生強烈地震,震央在南投。哪一個地方感覺到的震度可能最小?' /* ★ v1.10.0 稽核修正 */, f: '民國88年9月21日時，臺灣中部發生強烈地震，震央位置在南投。請問下列哪一個地方所感覺到的震度可能最小？', en: 'On September 21, 1999, a powerful earthquake struck central Taiwan with its epicentre in Nantou — where would the felt intensity likely be smallest?' }, o: ['南投', '雲林', '嘉義', '澎湖'], oen: ['Nantou', 'Yunlin', 'Chiayi', 'Penghu'], a: 3, why: { s: '答案是「澎湖」。', f: '正確答案是「澎湖」。', en: "The answer is 'Penghu'." } }   /* 複習#34681 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '土壤的顆粒很小,如果想要仔細觀察土壤,選用哪一種工具比較適合?', f: '土壤的顆粒很小，如果想要仔細觀察土壤，選用哪一種工具比較適合？' , en: 'Soil particles are very small — which tool is best for observing soil closely?' }, o: ['溫度計', '量筒', '望遠鏡', '放大鏡'], oen: ['A thermometer', 'A graduated cylinder', 'A telescope', 'A magnifying glass'], a: 3, why: { s: '答案是「放大鏡」。', f: '正確答案是「放大鏡」。', en: 'The answer is \'a magnifying glass\'.' } }   /* 複習#34682 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '當地震發生時,如果只有在靜止時才能感受到微小搖晃,代表地震的震度可能是多少?', f: '當地震發生時，如果只有在靜止時才能感受到微小搖晃，代表地震的震度可能是多少？' , en: 'If an earthquake can only be felt as a slight shake while standing still, what intensity level is it likely to be?' }, o: ['1級', '4級', '5弱', '6強'], oen: ['Level 1', 'Level 4', 'Level 5-weak', 'Level 6-strong'], a: 0, why: { s: '答案是「1級」。', f: '正確答案是「1級」。', en: 'The answer is \'Level 1\'.' } }   /* 複習#34683 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '哪一種動物適合生活在河川裡?', f: '下列哪一種動物適合生活在河川裡？' , en: 'Which animal is suited to living in a river?' }, o: ['臺灣水鹿', '石虎', '梅花鹿', '拉氏清溪蟹'], oen: ['Formosan sambar deer', 'Leopard cat', 'Sika deer', 'Candidiopotamon crab'], a: 3, why: { s: '答案是「拉氏清溪蟹」。', f: '正確答案是「拉氏清溪蟹」。', en: 'The answer is \'Candidiopotamon crab\'.' } }   /* 複習#34684 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '在「雨水大小對地表的影響」實驗中,使用澆水器澆水的主要目的是什麼?', f: '在「雨水大小對地表的影響」實驗中，使用澆水器澆水的主要目的是什麼？' , en: 'In the \'effect of rainfall amount on the land surface\' experiment, what\'s the main purpose of using a watering can?' }, o: ['模擬下雨的情形', '讓泥土溶解在水中', '減少土堆中的雜質', '增加土壤的黏性'], oen: ['To simulate rainfall', 'To dissolve the soil in water', 'To reduce impurities in the soil mound', 'To increase the soil\'s stickiness'], a: 0, why: { s: '答案是「模擬下雨的情形」。', f: '正確答案是「模擬下雨的情形」。', en: 'The answer is \'to simulate rainfall\'.' } }   /* 複習#34685 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '砂、土壤和礫石的顆粒大小不同,如果從小到大排列的話,順序應該是怎樣的?', f: '砂、土壤和礫石的顆粒大小不同，如果從小到大排列的話，順序應該是怎樣的？' , en: 'Sand, soil, and gravel differ in grain size — arranged from smallest to largest, what\'s the order?' }, o: ['砂→土壤→礫石', '土壤→礫石→砂', '土壤→砂→礫石', '礫石→砂→土壤'], oen: ['Sand → soil → gravel', 'Soil → gravel → sand', 'Soil → sand → gravel', 'Gravel → sand → soil'], a: 2, why: { s: '答案是「土壤→砂→礫石」。', f: '正確答案是「土壤→砂→礫石」。', en: 'The answer is \'soil → sand → gravel\'.' } }   /* 複習#34686 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '怎麼做才能預防山坡上發生土石流?', f: '怎麼做才能預防山坡上發生土石流？' , en: 'What can be done to prevent mudslides on hillsides?' }, o: ['多開墾山坡地', '多種植樹木', '多養殖動物', '將房子蓋在山坡上'], oen: ['Clear more hillside land', 'Plant more trees', 'Raise more livestock', 'Build houses on the hillside'], a: 1, why: { s: '答案是「多種植樹木」。', f: '正確答案是「多種植樹木」。', en: 'The answer is \'plant more trees\'.' } }   /* 複習#34687 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '小易收集礫石、砂和土壤,並將它們堆成土堆來模擬山丘,當他用澆水器往土堆澆水時,不會發現什麼現象?', f: '小易收集礫石、砂和土壤，並將它們堆成土堆來模擬山丘，當他用澆水器往土堆澆水時，不會發現什麼現象？' , en: 'Yi collects gravel, sand, and soil, piles them into a mound to simulate a hill — when he waters the mound, which of these would he NOT observe?' }, o: ['土堆上出現水流過的溝紋', '顆粒較小的物質被搬運到較遠的地方', '被沖走的物質會堆積在土堆下方', '土堆的高度逐漸變高'], oen: ['Grooves where water flowed appear on the mound', 'Smaller particles get carried farther away', 'Washed-away material piles up at the bottom of the mound', 'The mound\'s height gradually increases'], a: 3, why: { s: '答案是「土堆的高度逐漸變高」。', f: '正確答案是「土堆的高度逐漸變高」。', en: 'The answer is \'the mound\'s height gradually increases\'.' } }   /* 複習#34688 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '土壤、砂和礫石都是構成地表的物質,哪一種物質的顆粒最大?', f: '土壤、砂和礫石都是構成地表的物質，哪一種物質的顆粒通常最大？' , en: 'Soil, sand, and gravel all make up the land surface — which has the largest grains?' }, o: ['土壤', '砂', '礫石', '這三種物質的顆粒通常一樣大'], oen: ['Soil', 'Sand', 'Gravel', 'All three are usually the same size'], a: 2, why: { s: '答案是「礫石」。', f: '正確答案是「礫石」。', en: 'The answer is \'gravel\'.' } }   /* 複習#34690 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '平原哪一個錯誤?', f: '下列關於平原的敘述哪一項錯誤？' , en: 'Which statement about plains is incorrect?' }, o: ['地勢高低起伏較小', '高度通常超過1000公尺', '臺灣面積最大的平原是嘉南平原', '梅花鹿是適合生活在平原的動物'], oen: ['They have little variation in elevation', 'Their elevation is usually over 1000 metres', 'Taiwan\'s largest plain is the Chianan Plain', 'Sika deer are an animal suited to living on plains'], a: 1, why: { s: '答案是「高度通常超過1000公尺」。', f: '正確答案是「高度通常超過1000公尺」。', en: 'The answer is \'their elevation is usually over 1000 metres\'.' } }   /* 複習#34691 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '如果希望減少地震造成的生命財產損失,哪一種做法不適當?', f: '如果希望減少地震造成的生命財產損失，下列哪一種做法不適當？' , en: 'If you want to reduce loss of life and property from earthquakes, which approach is inappropriate?' }, o: ['地震時在安全處避難', '地震後不必聽從緊急計畫人員的指示疏散', '地震前要準備緊急避難包和家庭防災卡', '地震後請技師來檢修房屋'], oen: ['Take shelter in a safe spot during a quake', 'No need to follow the instructions of emergency personnel after a quake', 'Prepare an emergency kit and family disaster plan card before a quake', 'Have a technician inspect and repair the house after a quake'], a: 1, why: { s: '答案是「地震後不必聽從緊急計畫人員的指示疏散」。', f: '正確答案是「地震後不必聽從緊急計畫人員的指示疏散」。', en: 'The answer is \'no need to follow the instructions of emergency personnel after a quake\'.' } }   /* 複習#34692 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '地震發生後,小智發現房間的牆壁出現了裂縫,他應該怎麼做?', f: '地震發生後，小智發現房間的牆壁出現了裂縫，他應該怎麼做？' , en: 'After an earthquake, Zhi finds a crack in his bedroom wall — what should he do?' }, o: ['用膠帶貼住裂縫', '把海報貼在上面', '請廠商來檢修', '假裝沒看到就好'], oen: ['Cover the crack with tape', 'Stick a poster over it', 'Have a contractor come inspect and repair it', 'Just pretend not to notice'], a: 2, why: { s: '答案是「請廠商來檢修」。', f: '正確答案是「請廠商來檢修」。', en: 'The answer is \'have a contractor come inspect and repair it\'.' } }   /* 複習#34693 */,
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '小惠用澆水器在土堆上澆水,澆水器的水量多寡對土堆有什麼影響?', f: '小惠用澆水器在土堆上澆水，請問澆水器的水量多寡對土堆有什麼影響？' , en: 'Hui waters a soil mound with a watering can — how does the amount of water affect the mound?' }, o: ['水量愈多，砂石流失愈多', '水量愈多，土堆會變得愈高', '水量愈少，砂石流失愈多', '不管水量多寡，對土堆都不會造成影響'], oen: ['More water means more sand and rock washed away', 'More water means the mound gets taller', 'Less water means more sand and rock washed away', 'No matter the amount of water, the mound is unaffected'], a: 0, why: { s: '答案是「水量愈多，砂石流失愈多」。', f: '正確答案是「水量愈多，砂石流失愈多」。', en: 'The answer is \'more water means more sand and rock washed away\'.' } }   /* 複習#34694 */,
    /* ★ v1.10.0(老師需求 2:每單元至少 50 題,不需新圖)— 四下「地表」補 10 題(cr:'4b4') */
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '地形起伏最小、地勢平坦的是?', f: '哪一種地形地勢平坦、高低起伏最小?' , en: 'Which terrain has the least variation in elevation and is the flattest?' }, o: ['平原', '山地', '丘陵', '盆地'], oen: ['Plain', 'Mountain', 'Hills', 'Basin'], a: 0, why: { s: '平原最平。', f: '平原地勢平坦,適合農耕與居住。', en: 'A plain is the flattest.' } },
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '四周高、中間低的地形?', f: '四周被山環繞、中間較低的地形是?' , en: 'What is the terrain called that\'s high all around with a low middle?' }, o: ['盆地', '平原', '台地', '丘陵'], oen: ['Basin', 'Plain', 'Tableland', 'Hills'], a: 0, why: { s: '像盆子一樣。', f: '台北盆地就是例子。', en: 'It\'s like a basin (bowl shape).' } },
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '頂部平坦、四周陡的地形?', f: '頂部平坦、周圍陡峭較高的地形是?' , en: 'What is the terrain called that\'s flat on top with steep sides all around?' }, o: ['台地', '盆地', '平原', '山地'], oen: ['Tableland', 'Basin', 'Plain', 'Mountain'], a: 0, why: { s: '像桌子一樣。', f: '林口台地、大肚台地是例子。', en: 'It\'s like a table.' } },
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '台灣最高的山?', f: '臺灣最高的山是?' , en: 'What is Taiwan\'s tallest mountain?' }, o: ['玉山', '雪山', '阿里山', '合歡山'], oen: ['Yushan', 'Snow Mountain', 'Alishan', 'Hehuan Mountain'], a: 0, why: { s: '玉山最高。', f: '玉山主峰約 3952 公尺。', en: 'Yushan is the tallest.' } },
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '地震時在教室要?', f: '地震發生時在教室裡最正確的做法是?' , en: 'What should you do in the classroom during an earthquake?' }, o: ['躲在桌子下保護頭頸', '跑到窗邊', '搭電梯逃', '站在門口大叫'], oen: ['Hide under a desk to protect your head and neck', 'Run to a window', 'Escape using the elevator', 'Stand at the door and shout'], a: 0, why: { s: '趴下、掩護、穩住。', f: '趴下、掩護、穩住是地震保命三步驟。', en: 'Drop, cover, and hold on.' } },
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '地震後要?', f: '地震停止後,應該?' , en: 'What should you do after an earthquake?' }, o: ['聽從指示到空曠處', '躲在牆邊', '繼續上課不理', '搭電梯下樓'], oen: ['Follow instructions to an open area', 'Hide by a wall', 'Keep having class as normal', 'Take the elevator downstairs'], a: 0, why: { s: '到空曠處。', f: '地震後有餘震,聽從指示疏散到空曠處。', en: 'Go to an open area.' } },
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '震央是?', f: '「震央」指的是?' , en: 'What is the epicentre?' }, o: ['震源正上方的地面位置', '地震最大的城市', '地震的時間', '地震的深度'], oen: ['The point on the ground directly above the earthquake\'s focus', 'The city with the biggest earthquake', 'The time of the earthquake', 'The depth of the earthquake'], a: 0, why: { s: '震源正上方。', f: '震央是震源在地表的投影點。', en: 'Directly above the focus.' } },
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '河流把泥沙帶到下游,慢慢堆成又平又大的土地,這叫?', f: '河流把泥沙帶到下游堆積,形成又平又大的土地,稱為?' , en: 'A river carries mud and sand downstream and slowly builds wide, flat land. What is it called?' }, o: ['沖積平原', '高山', '台地', '盆地'], oen: ['An alluvial plain', 'A high mountain', 'A tableland', 'A basin'], a: 0, why: { s: '沖積形成。', f: '嘉南平原就是沖積平原。', en: 'Formed by alluvial deposits.' } },
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '雨水對土堆的影響,顆粒小的?', f: '雨水沖刷土堆時,哪一種顆粒最容易被沖走?' , en: 'How does rainwater affect a soil mound — what about small particles?' }, o: ['土壤', '礫石', '大石頭', '都一樣'], oen: ['Soil', 'Gravel', 'Large rocks', 'All the same'], a: 0, why: { s: '越小越容易沖走。', f: '顆粒小的物質最容易被水搬運。', en: 'The smaller it is, the more easily it\'s washed away.' } },
    { cr: '4b4', engine: 'quiz', sec: 20, q: { s: '山坡地種樹可以?', f: '在山坡地種植樹木的好處是?' , en: 'What can planting trees on hillsides do?' }, o: ['樹根抓住土壤減少土石流', '讓山變高', '讓雨變少', '讓地震變少'], oen: ['Tree roots hold the soil, reducing mudslides', 'Make the mountain taller', 'Make it rain less', 'Make earthquakes less frequent'], a: 0, why: { s: '樹根抓土。', f: '植被保護水土,減少沖刷。', en: 'Tree roots hold the soil.' } },
  ]
},

/* ══ 3 ══ 台灣特有種圖鑑 ══════════════════════════ 自然·生態保育 ══ */
{
  id: 'species',
  tag: '自然科學', tagEn: 'Science',   /* ★ v1.10.4 老師:關卡卡片左上角科目小標籤 */
  icon: '🐦',
  color: '#3f9d6d',
  subject: '自然 · 生態與保育', subjectEn: 'Science · Ecology',
  name: { s: '特有種大冒險', f: '台灣特有種大冒險', en: 'Native Species Adventure' },   /* ★ v1.7.0 老師:關卡名稱重新設計得更活潑(原 s「台灣特有種」f「台灣特有種圖鑑」) */
  diff: 3,
  skills: ['觀察', '分類'], skillsEn: ['Observe', 'Sort'],
  thumb: '阿里山.png',   /* ★ v1.3.1 縮圖去重:原與步道迷宮同圖,改主程式阿里山關卡圖(阿里山.jpg 已驗 200) */
  bgm: 'bgm-battle-03',   /* ★ v1.30.0 老師需求:15 款各換不同戰鬥曲,依文化適宜性挑選—台灣特有種生態配戰鬥03(原 bgm-pet-house 寵物小屋) */   /* ★ v1.3.0 遊戲中 BGM(index.html 的 <audio id>,沿用主程式既有曲) */
  amb: '動物大軍.gif',   /* ★ v1.3.0 題卡橫幅上的環境動態 GIF(沿用主程式素材,已驗 200) */
  story: {
    s: '步道上遇到好多動植物,哪些是台灣才有的?',
    f: '樟湖步道的解說牌前,你遇見了許多生物。分辨牠們是台灣特有種、原生種,還是不該出現在這裡的外來入侵種。',
    en: 'You meet many animals on the trail. Which ones live only in Taiwan?'   /* ★ v1.11.0 英文版 */
  },
  goal: {
    s: '分出台灣特有的動物和外來種。',
    f: '認識台灣特有種、一般原生種與外來入侵種的差別,理解外來種對本土生態的威脅。',
    en: 'Sort Taiwan endemic animals, native animals and invasive species.'   /* ★ v1.11.0 英文版 */
  },
  how: {
    s: '看動物介紹,點出牠是哪一種。',
    f: '每張圖鑑卡描述一種生物的分布與特徵,請判斷它屬於「台灣特有種」「台灣原生種」或「外來入侵種」。',
    en: 'Read the animal card and tap which kind it is.'   /* ★ v1.11.0 英文版 */
  },
  engine: 'sort',
  pick: 15,   /* ★ v1.29.0 戰鬥模式:每局抽 15 題(KO=答對 10,留 5 題容錯)(原 pick:12) ｜ ★ v1.7.0 題庫擴充後每局隨機抽 12 題(每次玩到的不同) */
  time: 13,
  bins: [
    { id: 'endemic', n: '台灣特有種', nen: 'Taiwan endemic', e: '🏝', pic: 'species_bin_endemic' },
    { id: 'native',  n: '台灣原生種', nen: 'Taiwan native', e: '🌿', pic: 'species_bin_native' },
    { id: 'alien',   n: '外來入侵種', nen: 'Invasive species', e: '⚠', pic: 'species_bin_alien' }
  ],
  items: [
    /* ★ v1.9.0 老師裁定「丙・各關 +50」第 2 批:以下 51 題為「科學小博士」選擇題(engine:'quiz' 每題覆寫引擎,與分類題同局交錯出現),題圖全部沿用本關既有 s01~s12 圖 */
    { engine: 'quiz', sec: 20, pic: 'species_s01', q: { s: '台灣藍鵲是哪一類動物?', f: '台灣藍鵲屬於?' , en: 'What kind of animal is the Taiwan blue magpie?' }, o: ['鳥類', '兩生類', '爬蟲類', '哺乳類'], oen: ['Bird', 'Amphibian', 'Reptile', 'Mammal'], a: 0,
      why: { s: '有羽毛會飛,是鳥。', f: '台灣藍鵲是雀形目鴉科的鳥,全世界只有台灣有,是台灣特有種。', en: 'The Taiwan blue magpie is a bird in the crow family, found wild only in Taiwan — an endemic species.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s01', q: { s: '「特有種」是什麼意思?', f: '「台灣特有種」指的是?' , en: 'What does \'endemic species\' mean?' }, o: ['只有台灣才有的生物', '台灣最多的生物', '從外國來的生物', '台灣最漂亮的生物'], oen: ['A living thing found only in Taiwan', 'The most common living thing in Taiwan', 'A living thing that came from abroad', 'The most beautiful living thing in Taiwan'], a: 0,
      why: { s: '全世界只有台灣有。', f: '特有種是只分布在某一地區、其他地方自然狀態下沒有的物種;台灣因為是海島,特有種特別多。', en: 'An endemic species is one that occurs naturally only in a particular region and nowhere else. Being an island, Taiwan has an especially high number of endemic species.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s01', q: { s: '台灣藍鵲喜歡怎麼生活?', f: '台灣藍鵲的社會行為特徵是?' , en: 'How does the Taiwan blue magpie like to live?' }, o: ['冬眠', '一輩子只有一隻', '成群活動,一起育雛', '單獨生活'], oen: ['It hibernates', 'It stays alone its whole life', 'In flocks, raising chicks together', 'Living solo'], a: 2,
      why: { s: '一群一起帶小孩。', f: '台灣藍鵲有「幫手制度」,上一窩的哥哥姊姊會幫忙餵養弟妹,是很特別的合作育雛。', en: 'The Taiwan blue magpie has a \'helper\' system — older siblings from a previous brood help feed the younger chicks, a special form of cooperative breeding.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s01', q: { s: '台灣藍鵲吃什麼?', f: '台灣藍鵲的食性是?' , en: 'What does the Taiwan blue magpie eat?' }, o: ['只吃花蜜和露水', '只吃嫩草和樹葉', '雜食,果實昆蟲都吃', '只吃溪裡的小魚小蝦'], oen: ['Only nectar and dew', 'Only tender grass and leaves', 'It\'s omnivorous, eating fruit and insects', 'Only small fish and shrimp from streams'], a: 2,
      why: { s: '什麼都吃。', f: '藍鵲是雜食性,會吃木瓜、昆蟲、蜥蜴甚至小鳥,在校園附近也看得到。', en: 'Blue magpies are omnivores — they eat papaya, insects, lizards, and even small birds, and can be seen even near school grounds.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s02', q: { s: '櫻花鉤吻鮭住在哪裡?', f: '櫻花鉤吻鮭生活在?' , en: 'Where does the Formosan landlocked salmon live?' }, o: ['溫泉', '池塘', '高山的冷溪', '海裡'], oen: ['Hot springs', 'Ponds', 'Cold high-mountain streams', 'The ocean'], a: 2,
      why: { s: '住在很冷很乾淨的高山溪流。', f: '櫻花鉤吻鮭只住在雪霸的七家灣溪,水溫要低於 17°C,是冰河時期留下的「陸封型」鮭魚。', en: 'The Formosan landlocked salmon lives only in Chichiawan Stream in Shei-Pa, where the water must stay below 17°C — it\'s a landlocked salmon left over from the ice age.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s02', q: { s: '櫻花鉤吻鮭為什麼叫「國寶魚」?', f: '櫻花鉤吻鮭被稱為國寶魚的原因是?' , en: 'Why is the Formosan landlocked salmon called the \'national treasure fish\'?' }, o: ['身上的顏色像國旗', '是台灣最好吃的魚', '只有台灣有而且很稀少', '是台灣體型最大的魚'], oen: ['Its colours look like the flag', 'It\'s Taiwan\'s tastiest fish', 'It exists only in Taiwan and is very rare', 'It\'s Taiwan\'s biggest fish'], a: 2,
      why: { s: '全世界只有台灣有,數量又很少。', f: '櫻花鉤吻鮭是台灣特有亞種,棲地只剩幾條溪流,曾經只剩幾百隻,受到嚴格保育。', en: 'It\'s an endemic subspecies whose habitat is down to just a few streams — once down to only a few hundred fish, it\'s now under strict protection.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s02', q: { s: '櫻花鉤吻鮭為什麼不能住在溫暖的水?', f: '水溫升高對櫻花鉤吻鮭的影響是?' , en: 'Why can\'t the Formosan landlocked salmon live in warm water?' }, o: ['顏色變紅', '長得更快', '無法生存', '變得更多'], oen: ['Its colour turns red', 'It grows faster', 'It can\'t survive', 'It multiplies more'], a: 2,
      why: { s: '水太熱牠會死掉。', f: '鮭魚是冷水魚,水溫超過 17°C 就不適合;全球暖化與水庫、農業破壞都是威脅。', en: 'Salmon are a cold-water fish — anything above 17°C is unsuitable. Global warming and habitat damage from dams and farming both threaten it.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s03', q: { s: '紅耳龜是從哪裡來的?', f: '紅耳龜(巴西龜)的原產地是?' , en: 'Where does the red-eared slider come from?' }, o: ['美洲', '非洲', '台灣', '日本'], oen: ['The Americas', 'Africa', 'Taiwan', 'Japan'], a: 0,
      why: { s: '從美洲來的外來種。', f: '紅耳龜原產北美,因為當寵物被大量引進,棄養後在台灣野外大量繁殖。', en: 'The red-eared slider is originally from North America, imported heavily as a pet, and now breeds widely in the wild in Taiwan after being abandoned.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s03', q: { s: '紅耳龜為什麼對台灣的烏龜不好?', f: '紅耳龜對台灣原生龜類的影響是?' , en: 'Why is the red-eared slider bad for Taiwan\'s native turtles?' }, o: ['沒有影響', '搶食物和地盤', '變成牠們的朋友', '幫牠們找食物'], oen: ['No effect at all', 'It takes their food and territory', 'It becomes their friend', 'It helps them find food'], a: 1,
      why: { s: '搶走食物和住的地方。', f: '外來種適應力強、繁殖快,會和原生的斑龜、柴棺龜競爭,讓本土龜越來越少。', en: 'This invasive species adapts easily and breeds fast, competing with native turtles like the Chinese pond turtle and yellow pond turtle, causing native populations to decline.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s03', q: { s: '養的寵物不想養了應該?', f: '飼養的動物不想養時,正確做法是?' , en: 'What should you do if you no longer want to keep a pet?' }, o: ['直接丟在路邊就好', '送給願意養的人或收容所', '放到公園池塘裡養', '放到山上讓牠自由'], oen: ['Just leave it by the roadside', 'Give it to someone willing to take it, or a shelter', 'Release it into a park pond', 'Release it into the mountains to be free'], a: 1,
      why: { s: '不可以放生,要找人接手。', f: '棄養是外來種入侵的主因;放生看似善良,其實會破壞生態、也可能讓寵物死亡。', en: 'Abandoning pets is a leading cause of invasive species — \'releasing\' animals may seem kind, but it actually damages the ecosystem and can even kill the pet.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s04', q: { s: '福壽螺是從哪裡來的?', f: '福壽螺的原產地是?' , en: 'Where does the apple snail come from?' }, o: ['歐洲', '南美洲', '日本', '台灣'], oen: ['Europe', 'South America', 'Japan', 'Taiwan'], a: 1,
      why: { s: '從南美洲引進來的。', f: '福壽螺 1980 年代從南美洲引進台灣想當食用螺,結果沒人吃,逃到田裡變成大害。', en: 'The apple snail was introduced to Taiwan from South America in the 1980s.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s04', q: { s: '福壽螺對農田的危害是?', f: '福壽螺在水田裡會?' , en: 'What harm does the apple snail cause to farmland?' }, o: ['吃害蟲', '幫忙除草', '讓稻子長更好', '啃食秧苗'], oen: ['Eats pests', 'Helps weed', 'Makes rice grow better', 'Eats up the rice seedlings'], a: 3,
      why: { s: '把剛種的稻苗吃光。', f: '福壽螺食量大,專吃剛插的秧苗,農民每年損失很大,要靠撿螺、摘卵塊防治。', en: 'The apple snail has a huge appetite and specifically targets newly planted rice seedlings, causing major losses for farmers each year — controlled by picking off snails and egg clusters.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s04', q: { s: '看到粉紅色的卵塊可以?', f: '對付福壽螺卵塊的正確方式是?' , en: 'What should you do if you see a cluster of pink eggs?' }, o: ['放著不管等牠孵化', '摘下來丟進水裡或壓碎', '帶回家用水養起來', '幫牠塗上保護的顏料'], oen: ['Leave it alone until it hatches', 'Pick it off and drop it in water, or crush it', 'Bring it home and raise it in water', 'Paint it a protective colour'], a: 1,
      why: { s: '把卵塊弄到水裡就孵不出來。', f: '福壽螺卵必須在水面上才能孵化,摘下丟入水中就會死亡,這是最簡單的防治法。', en: 'Apple snail eggs must stay above the waterline to hatch — dropping them into water kills them, the simplest way to control them.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s05', q: { s: '藍腹鷴是哪一類動物?', f: '藍腹鷴屬於?' , en: 'What kind of animal is Swinhoe\'s pheasant?' }, o: ['魚類', '鳥類', '爬蟲類', '哺乳類'], oen: ['Fish', 'Bird', 'Reptile', 'Mammal'], a: 1,
      why: { s: '有羽毛,是鳥。', f: '藍腹鷴是雉科鳥類,雄鳥藍黑色有白色背羽,是台灣特有種。', en: 'Swinhoe\'s pheasant is a pheasant-family bird — the male is blue-black with white back feathers, and it\'s an endemic species.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s05', q: { s: '藍腹鷴住在哪裡?', f: '藍腹鷴的棲地是?' , en: 'Where does Swinhoe\'s pheasant live?' }, o: ['中低海拔森林', '海邊', '高山湖泊', '都市公園'], oen: ['Low-to-mid-elevation forest', 'Coastline', 'High-mountain lakes', 'City parks'], a: 0,
      why: { s: '住在山上的森林裡。', f: '藍腹鷴住在海拔 300~2300 公尺的闊葉林,清晨傍晚在林道上覓食。', en: 'Swinhoe\'s pheasant lives in broadleaf forest between 300 and 2300 metres elevation, foraging along forest trails at dawn and dusk.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s05', q: { s: '藍腹鷴公鳥和母鳥誰比較漂亮?', f: '藍腹鷴雌雄外形差異是?' , en: 'Between male and female Swinhoe\'s pheasants, which is more colourful?' }, o: ['公鳥母鳥都是褐色', '公鳥鮮豔,母鳥褐色', '母鳥鮮豔,公鳥褐色', '公鳥母鳥一樣鮮豔'], oen: ['Both are brown', 'The male is bright, the female is brown', 'The female is bright, the male is brown', 'Both are equally bright'], a: 1,
      why: { s: '公鳥漂亮,母鳥樸素。', f: '雄鳥鮮豔用來求偶,雌鳥褐色是保護色,方便在地面孵蛋時不被發現。', en: 'The male\'s bright colours are for attracting a mate; the female\'s brown is a camouflage colour that keeps her hidden while incubating eggs on the ground.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s06', q: { s: '樹蛙為什麼要住在潮濕的地方?', f: '樹蛙需要潮濕環境,是因為?' , en: 'Why do tree frogs need to live somewhere damp?' }, o: ['牠每天都要喝很多水', '皮膚要濕才能呼吸', '牠最喜歡天天洗澡', '牠很怕曬到太陽'], oen: ['They need to drink a lot of water every day', 'Their skin needs to stay moist to breathe', 'They just love bathing every day', 'They\'re afraid of sunlight'], a: 1,
      why: { s: '皮膚乾掉就不能呼吸了。', f: '兩生類皮膚能幫助呼吸,但必須濕潤;乾燥會讓牠們脫水死亡。', en: 'Amphibian skin helps with breathing, but it has to stay moist — drying out can dehydrate them to death.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s06', q: { s: '樹蛙的腳趾有什麼特別?', f: '樹蛙的腳趾末端有?' , en: 'What\'s special about a tree frog\'s toes?' }, o: ['爪子', '吸盤', '蹼很大', '羽毛'], oen: ['Claws', 'Suction pads', 'Big webbing', 'Feathers'], a: 1,
      why: { s: '有吸盤可以爬樹。', f: '樹蛙趾端有吸盤狀的趾墊,能吸附在葉子和樹幹上。', en: 'Tree frogs have suction-pad-like toe tips that let them cling to leaves and tree trunks.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s06', q: { s: '樹蛙在哪裡產卵?', f: '台灣的樹蛙通常把卵產在?' , en: 'Where do tree frogs lay their eggs?' }, o: ['土裡深處', '沙灘', '樹洞高處乾燥的地方', '水邊或水上方的植物'], oen: ['Deep underground', 'On the beach', 'High up in a dry tree hollow', 'Near water or on plants above the water'], a: 3,
      why: { s: '卵要靠近水,蝌蚪才能掉進水裡。', f: '兩生類的卵沒有殼會乾掉,必須產在水中或水邊;有些樹蛙會做泡沫巢包住卵。', en: 'Amphibian eggs have no shell and would dry out, so they must be laid in or near water — some tree frogs even build foam nests to protect their eggs.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s06', q: { s: '青蛙冬天在做什麼?', f: '台灣的青蛙冬天大多?' , en: 'What do frogs do during winter?' }, o: ['在雪地玩', '躲起來不太活動', '飛到南方', '變成蝌蚪'], oen: ['Play in the snow', 'Hide away and stay mostly still', 'Fly south', 'Turn into tadpoles'], a: 1,
      why: { s: '太冷就躲起來休息。', f: '青蛙是變溫動物,冬天低溫時代謝變慢,躲在土裡或落葉下不太活動。', en: 'Frogs are cold-blooded, so their metabolism slows in cold weather and they hide under soil or fallen leaves, staying mostly inactive.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s07', q: { s: '綠鬣蜥是從哪裡來的?', f: '綠鬣蜥的原產地是?' , en: 'Where does the green iguana come from?' }, o: ['澳洲', '台灣', '日本', '中南美洲'], oen: ['Australia', 'Taiwan', 'Japan', 'Central and South America'], a: 3,
      why: { s: '從中南美洲來的。', f: '綠鬣蜥原產中南美洲,被當寵物引進後棄養,在南台灣野外大量繁殖。', en: 'The green iguana is originally from Central and South America, imported as a pet, and now breeds heavily in the wild in southern Taiwan after being abandoned.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s07', q: { s: '綠鬣蜥吃什麼?', f: '綠鬣蜥的食性主要是?' , en: 'What does the green iguana eat?' }, o: ['魚', '植物', '肉', '昆蟲'], oen: ['Fish', 'Plants', 'Meat', 'Insects'], a: 1,
      why: { s: '牠愛吃葉子和農作物。', f: '綠鬣蜥是草食性,會吃農民的葉菜和水果,還會挖洞破壞堤防。', en: 'The green iguana is herbivorous — it eats farmers\' leafy vegetables and fruit, and also digs burrows that damage embankments.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s07', q: { s: '綠鬣蜥怎麼躲避敵人?', f: '綠鬣蜥遇到危險時會?' , en: 'How does the green iguana escape from predators?' }, o: ['跳進水裡游走', '裝死', '飛走', '變色'], oen: ['Jumps into water and swims away', 'Plays dead', 'Flies away', 'Changes colour'], a: 0,
      why: { s: '牠很會游泳。', f: '綠鬣蜥常住在河邊的樹上,一有危險就跳進水裡潛游逃走。', en: 'Green iguanas often live in trees near rivers — at the first sign of danger, they jump into the water and swim away underwater.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s07', q: { s: '為什麼冬天有時綠鬣蜥會從樹上掉下來?', f: '寒流時綠鬣蜥掉落的原因是?' , en: 'Why do green iguanas sometimes fall out of trees in winter?' }, o: ['被路過的鳥推下來', '太冷身體僵硬動不了', '牠在樹上睡著了', '樹枝被牠壓斷了'], oen: ['Pushed down by a passing bird', 'Too cold, their bodies go stiff', 'They fell asleep in the tree', 'The branch snapped under their weight'], a: 1,
      why: { s: '牠是變溫動物,太冷就動不了。', f: '綠鬣蜥是變溫動物,氣溫低於 10°C 身體就僵硬,抓不住樹枝。', en: 'Green iguanas are cold-blooded — below about 10°C their bodies go stiff and they can no longer grip the branch.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s08', q: { s: '台灣黑熊胸前有什麼記號?', f: '台灣黑熊的特徵是?' , en: 'What marking does the Formosan black bear have on its chest?' }, o: ['頭上有角', '胸前 V 字白毛', '尾巴很長', '全身白色'], oen: ['Horns on its head', 'A white V-shape on its chest', 'A very long tail', 'All-white fur'], a: 1,
      why: { s: '胸前有 V 字白毛。', f: '台灣黑熊胸前有 V 字形(或新月形)白斑,所以又叫「月熊」。', en: 'The Formosan black bear has a white V-shaped (or crescent-shaped) patch on its chest, earning it the nickname \'moon bear.\'' } },
    { engine: 'quiz', sec: 20, pic: 'species_s08', q: { s: '台灣黑熊吃什麼?', f: '台灣黑熊的食性是?' , en: 'What does the Formosan black bear eat?' }, o: ['雜食,以植物為主', '只吃魚', '只吃肉', '只吃竹子'], oen: ['Omnivorous, mostly plants', 'Only fish', 'Only meat', 'Only bamboo'], a: 0,
      why: { s: '什麼都吃,最愛果實。', f: '黑熊是雜食性,吃果實、嫩葉、昆蟲、蜂蜜,偶爾吃動物屍體。', en: 'Black bears are omnivores, eating fruit, tender leaves, insects and honey, and occasionally animal carcasses.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s08', q: { s: '台灣黑熊會冬眠嗎?', f: '台灣黑熊冬天的習性是?' , en: 'Does the Formosan black bear hibernate?' }, o: ['冬天毛會全部變白色', '整個冬天都在睡覺', '不會完全冬眠,仍會活動', '冬天會飛到南方去'], oen: ['Its fur turns completely white in winter', 'It sleeps the whole winter', 'It doesn\'t fully hibernate, and stays somewhat active', 'It flies south in winter'], a: 2,
      why: { s: '台灣冬天不夠冷,牠不用一直睡。', f: '台灣氣候溫暖,黑熊冬天會減少活動但不像寒帶的熊那樣長期冬眠。', en: 'Taiwan\'s climate is mild, so black bears reduce activity in winter but don\'t go into the long hibernation that bears in colder regions do.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s08', q: { s: '在山上遇到黑熊要?', f: '山上遇到黑熊的正確做法是?' , en: 'What should you do if you meet a black bear in the mountains?' }, o: ['餵牠食物', '跑過去拍照', '大叫嚇牠', '保持距離慢慢退開'], oen: ['Feed it', 'Run over and take a photo', 'Shout to scare it', 'Keep your distance and slowly back away'], a: 3,
      why: { s: '不要靠近,慢慢退開。', f: '絕不餵食、不接近;黑熊怕人,通常會自己離開;餵食會讓牠習慣靠近人類而發生危險。', en: 'Never feed it or approach it — bears are afraid of people and will usually leave on their own; feeding them makes them used to approaching humans, which is dangerous.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s09', q: { s: '麻雀為什麼常在人的旁邊?', f: '麻雀常出現在住家附近,是因為?' , en: 'Why are sparrows often found near people?' }, o: ['人的環境有食物和巢位', '牠們都是人養大的', '牠們很喜歡人的味道', '牠們很害怕大森林'], oen: ['Human environments have food and nesting spots', 'They were all raised by people', 'They just love the smell of people', 'They\'re afraid of big forests'], a: 0,
      why: { s: '人的家附近有得吃又有地方住。', f: '麻雀是「伴人鳥」,吃穀粒和昆蟲,在屋簷縫隙築巢,很能適應都市。', en: 'Sparrows are \'human companion birds\' — they eat grain and insects, nest in gaps under eaves, and adapt very well to cities.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s09', q: { s: '麻雀是台灣特有種嗎?', f: '麻雀在台灣屬於?' , en: 'Is the sparrow an endemic species of Taiwan?' }, o: ['原生種', '特有種', '外來入侵種', '瀕危物種'], oen: ['Native species', 'Endemic species', 'Invasive species', 'Endangered species'], a: 0,
      why: { s: '台灣本來就有,但別的地方也有。', f: '麻雀分布在亞洲各地,台灣本來就有,所以是原生種,但不是特有種。', en: 'Sparrows are found across Asia — they\'ve always been in Taiwan, so they\'re native, but not endemic.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s09', q: { s: '「原生種」和「特有種」差在哪?', f: '原生種與特有種的差別是?' , en: 'What\'s the difference between \'native\' and \'endemic\'?' }, o: ['兩個名詞完全沒差別', '原生種的體型比較大隻', '原生種別的地方也有', '特有種是從外國來的'], oen: ['The two terms mean exactly the same thing', 'Native species are physically bigger', 'Native species also exist elsewhere', 'Endemic species came from abroad'], a: 2,
      why: { s: '原生種別的國家也有,特有種只有台灣有。', f: '原生種是自然分布在台灣的物種;其中只有台灣才有的才叫特有種。', en: 'A native species occurs naturally in Taiwan too, but so does it elsewhere; only a species found nowhere else counts as endemic.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s10', q: { s: '吳郭魚是怎麼來台灣的?', f: '吳郭魚被引進台灣的原因是?' , en: 'How did tilapia arrive in Taiwan?' }, o: ['當食用魚養殖', '意外飄來', '當寵物', '本來就有'], oen: ['Farmed as a food fish', 'Drifted in by accident', 'Kept as a pet', 'It was already here'], a: 0,
      why: { s: '人帶進來養來吃的。', f: '吳郭魚 1946 年由吳振輝、郭啟彰從南洋帶回,所以叫「吳郭魚」,是重要的養殖魚。', en: 'Tilapia were brought back in 1946 by Wu Zhenhui and Guo Qizhang from Southeast Asia — hence its Chinese name \'Wu-Guo fish\' — and became an important farmed fish.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s10', q: { s: '吳郭魚跑到河裡會怎樣?', f: '吳郭魚在台灣溪流大量繁殖,會?' , en: 'What happens when tilapia get into rivers?' }, o: ['讓水變乾淨', '排擠原生魚類', '變成保育類', '幫忙清理河川'], oen: ['The water becomes cleaner', 'They crowd out native fish', 'They become a protected species', 'They help clean up the river'], a: 1,
      why: { s: '搶走原生魚的空間。', f: '吳郭魚適應力強、繁殖快,連污染的水都能活,會和原生魚爭食物和棲地。', en: 'Tilapia are highly adaptable and breed fast, surviving even in polluted water, and compete with native fish for food and habitat.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s10', q: { s: '哪一種魚是台灣原生的?', f: '下列何者是台灣原生溪魚?' , en: 'Which of these fish is native to Taiwan?' }, o: ['琵琶鼠魚', '錦鯉', '吳郭魚', '石𩼣'], oen: ['Sailfin catfish', 'Koi', 'Tilapia', 'Stone loach'], a: 3,
      why: { s: '台灣石𩼣是溪裡本來就有的。', f: '台灣石𩼣、粗首鱲、台灣馬口魚是常見原生溪魚;吳郭魚、琵琶鼠、錦鯉都是外來種。', en: 'The Taiwan stone loach, spotted barbel, and Formosan zacco are common native stream fish; tilapia, sailfin catfish, and koi are all introduced species.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s11', q: { s: '螢火蟲為什麼會發光?', f: '螢火蟲發光的目的是?' , en: 'Why do fireflies glow?' }, o: ['取暖', '求偶溝通', '照路', '嚇敵人'], oen: ['To keep warm', 'To communicate for mating', 'To light the way', 'To scare off enemies'], a: 1,
      why: { s: '用光找另一半。', f: '螢火蟲腹部末端的發光器發出冷光,不同種類有不同閃法,用來吸引配偶。', en: 'A firefly\'s light organ, at the tip of its abdomen, produces cold light — different species flash in different patterns to attract a mate.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s11', q: { s: '螢火蟲的幼蟲吃什麼?', f: '台灣常見的黑翅螢,幼蟲住在陸地吃?' , en: 'What do firefly larvae eat?' }, o: ['蝸牛', '葉子', '花蜜', '泥土'], oen: ['Snails', 'Leaves', 'Nectar', 'Soil'], a: 0,
      why: { s: '幼蟲吃蝸牛。', f: '陸生螢火蟲幼蟲吃蝸牛、蛞蝓;水生種類(如黃緣螢)幼蟲吃水中的螺類。', en: 'Land-dwelling firefly larvae eat snails and slugs; aquatic species (like the yellow-margined firefly) eat freshwater snails as larvae.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s11', q: { s: '哪裡看得到螢火蟲?', f: '螢火蟲最需要的環境是?' , en: 'Where can you see fireflies?' }, o: ['明亮又熱鬧的大公園', '無光害又乾淨的溪邊', '晚上燈很多的停車場', '車很多的都市馬路邊'], oen: ['A bright, bustling big park', 'A clean stream with no light pollution', 'A parking lot with lots of lights at night', 'A busy city street'], a: 1,
      why: { s: '要暗暗的、乾淨的地方。', f: '螢火蟲需要無光害、無農藥、潮濕的環境,是環境好壞的指標生物;木柵、貓空 4~5 月看得到。', en: 'Fireflies need a dark, clean, pollution-free environment — they\'re a good indicator of environmental quality. Muzha and Maokong have sightings in April and May.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s11', q: { s: '螢火蟲的光是熱的嗎?', f: '螢火蟲發出的光屬於?' , en: 'Is a firefly\'s light hot?' }, o: ['冷光,幾乎不發熱', '紅外線', '很燙的光', '電燈'], oen: ['Cold light, giving off almost no heat', 'Infrared light', 'Very hot light', 'Electric light'], a: 0,
      why: { s: '是不會燙的冷光。', f: '螢火蟲靠體內化學反應發光,能量幾乎全變成光,是效率極高的「冷光」。', en: 'Fireflies produce light through a chemical reaction in their bodies, converting nearly all the energy into light — an extremely efficient \'cold light.\'' } },
    { engine: 'quiz', sec: 20, pic: 'species_s12', q: { s: '水獺是哪一類動物?', f: '水獺屬於?' , en: 'What kind of animal is an otter?' }, o: ['兩生類', '魚類', '爬蟲類', '哺乳類'], oen: ['Amphibian', 'Fish', 'Reptile', 'Mammal'], a: 3,
      why: { s: '有毛、胎生、餵奶,是哺乳類。', f: '水獺是食肉目鼬科的哺乳動物,雖然常在水裡但用肺呼吸。', en: 'Otters are mammals in the weasel family — though they spend a lot of time in water, they breathe with lungs.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s12', q: { s: '台灣哪裡還有野生水獺?', f: '台灣目前野生歐亞水獺的分布地是?' , en: 'Where in Taiwan can you still find wild otters?' }, o: ['金門', '高雄', '花蓮', '台北'], oen: ['Kinmen', 'Kaohsiung', 'Hualien', 'Taipei'], a: 0,
      why: { s: '只剩金門還有。', f: '台灣本島的水獺已多年沒有紀錄,目前只有金門還有約 200 隻,是瀕臨絕種保育類。', en: 'There have been no records of otters on mainland Taiwan for years — only Kinmen still has about 200, and they\'re critically endangered.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s12', q: { s: '水獺吃什麼?', f: '水獺的主要食物是?' , en: 'What do otters eat?' }, o: ['昆蟲', '水果', '魚、蝦、蟹', '水草'], oen: ['Insects', 'Fruit', 'Fish, shrimp, and crabs', 'Water plants'], a: 2,
      why: { s: '水裡的魚蝦。', f: '水獺是肉食性,靠靈敏的鬍鬚在水中偵測魚蝦位置。', en: 'Otters are carnivorous, using sensitive whiskers to detect fish and shrimp underwater.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s12', q: { s: '水獺的毛有什麼功能?', f: '水獺濃密的毛可以?' , en: 'What is the function of an otter\'s fur?' }, o: ['儲存食物', '變色', '飛行', '防水保暖'], oen: ['Storing food', 'Changing colour', 'Flying', 'Waterproofing and insulation'], a: 3,
      why: { s: '防水又保暖。', f: '水獺的毛非常密,毛間留住空氣,潛水時皮膚不會濕,能在冷水中保持體溫。', en: 'An otter\'s fur is extremely dense, trapping air between the strands — this keeps its skin dry underwater and holds in body heat in cold water.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s03', q: { s: '外來種為什麼會變「入侵種」?', f: '外來種變成入侵種,通常是因為?' , en: 'Why does an introduced species turn into an \'invasive\' one?' }, o: ['牠們大部分都會飛', '人類一直餵牠們吃', '牠們本來就比較兇', '新環境沒有天敵繁殖快'], oen: ['Most of them can fly', 'Humans keep feeding them', 'They were already fierce to begin with', 'No predators in the new environment let them breed unchecked'], a: 3,
      why: { s: '沒有天敵管牠,就越來越多。', f: '外來種在原產地有天敵和疾病控制,到了新環境沒有天敵、適應力又強,就會大量繁殖。', en: 'In its original habitat, an introduced species has predators and diseases keeping it in check — in a new environment with no predators and strong adaptability, it can breed out of control.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s04', q: { s: '下列哪一個是外來入侵種?', f: '下列生物中屬於外來入侵種的是?' , en: 'Which of these is an invasive species in Taiwan?' }, o: ['台灣黑熊', '台灣藍鵲', '櫻花鉤吻鮭', '福壽螺'], oen: ['Formosan black bear', 'Taiwan blue magpie', 'Formosan landlocked salmon', 'Apple snail'], a: 3,
      why: { s: '福壽螺是從南美洲來的。', f: '福壽螺、紅耳龜、綠鬣蜥、吳郭魚、埃及聖䴉都是台灣的外來入侵種。', en: 'The apple snail, red-eared slider, green iguana, tilapia, and sacred ibis are all invasive species in Taiwan.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s08', q: { s: '下列哪一個是台灣特有種?', f: '下列生物中屬於台灣特有種的是?' , en: 'Which of these is an endemic species of Taiwan?' }, o: ['胸前有 V 字白毛的黑熊', '紅耳龜', '吳郭魚', '麻雀'], oen: ['The black bear with a white V on its chest', 'Red-eared slider', 'Tilapia', 'Sparrow'], a: 0,
      why: { s: '台灣黑熊全世界只有台灣有。', f: '台灣黑熊、台灣藍鵲、櫻花鉤吻鮭、藍腹鷴、台灣獼猴都是台灣特有種(或特有亞種)。', en: 'The Formosan black bear exists nowhere else in the world but Taiwan. The Taiwan blue magpie, Formosan landlocked salmon, Swinhoe\'s pheasant, and Formosan macaque are all endemic species (or subspecies) too.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s02', q: { s: '食物鏈裡吃植物的動物叫?', f: '在食物鏈中,吃植物的動物稱為?' , en: 'What are plant-eating animals in a food chain called?' }, o: ['生產者', '初級消費者', '高級消費者', '分解者'], oen: ['Producers', 'Primary consumers', 'Top consumers', 'Decomposers'], a: 1,
      why: { s: '吃草的是第一級消費者。', f: '植物是生產者;吃植物的動物是初級消費者;吃動物的是次級或高級消費者。', en: 'Plants are producers; animals that eat plants are primary consumers; animals that eat other animals are secondary or top consumers.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s01', q: { s: '食物鏈裡的「生產者」是?', f: '生態系中的生產者是?' , en: 'What is a \'producer\' in a food chain?' }, o: ['老鷹', '蚯蚓', '植物', '青蛙'], oen: ['An eagle', 'An earthworm', 'A plant', 'A frog'], a: 2,
      why: { s: '植物會自己做食物。', f: '植物用光合作用製造養分,是食物鏈的起點;動物都要靠吃別的生物獲得能量。', en: 'Plants make their own nutrients through photosynthesis, making them the starting point of the food chain — all animals get energy by eating other living things.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s06', q: { s: '蝌蚪變青蛙的過程叫什麼?', f: '蝌蚪長成青蛙的過程稱為?' , en: 'What is the process of a tadpole turning into a frog called?' }, o: ['變態', '蛻皮', '遷徙', '冬眠'], oen: ['Metamorphosis', 'Moulting', 'Migration', 'Hibernation'], a: 0,
      why: { s: '樣子完全變了叫變態。', f: '兩生類和許多昆蟲都會變態:幼體和成體外形、呼吸方式都不同。', en: 'Amphibians and many insects undergo metamorphosis — the young and adult forms look different and breathe differently.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s09', q: { s: '鳥類的骨頭有什麼特點?', f: '鳥類能飛,和骨頭的特點有關,牠們的骨頭?' , en: 'What\'s special about a bird\'s bones?' }, o: ['沒有骨頭', '中空又輕', '是軟的', '很重'], oen: ['It has no bones', 'Hollow and light', 'Soft', 'Very heavy'], a: 1,
      why: { s: '骨頭中空很輕才飛得起來。', f: '鳥類骨骼中空、輕巧堅固,加上羽毛與強壯的胸肌,才能飛行。', en: 'A bird\'s bones are hollow, light yet sturdy — combined with feathers and strong chest muscles, this is what makes flight possible.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s05', q: { s: '保育類動物是什麼意思?', f: '「保育類野生動物」表示?' , en: 'What does it mean for an animal to be a \'protected species\'?' }, o: ['從外國進口的動物', '受法律保護不能抓不能養', '可以自由買賣的動物', '數量非常多的動物'], oen: ['An animal imported from abroad', 'Protected by law — can\'t be caught or kept', 'An animal that can be freely bought and sold', 'An animal that exists in huge numbers'], a: 1,
      why: { s: '法律保護,不能抓不能養。', f: '台灣黑熊、藍腹鷴、櫻花鉤吻鮭等都是保育類,捕捉、飼養、買賣都違法。', en: 'The Formosan black bear, Swinhoe\'s pheasant, and Formosan landlocked salmon are all protected species — catching, keeping, or trading them is illegal.' } },
    { engine: 'quiz', sec: 20, pic: 'species_s10', q: { s: '要保護原生生物,我們可以?', f: '保護本土生態最直接的做法是?' , en: 'What can we do to protect native wildlife?' }, o: ['抓外來種回家養', '多放生', '不棄養、不放生外來種', '餵野生動物'], oen: ['Catch invasive species to keep as pets', 'Release more animals into the wild', 'Don\'t abandon pets or release invasive species', 'Feed wild animals'], a: 2,
      why: { s: '不放生、不棄養。', f: '不棄養寵物、不放生、不餵食野生動物、不破壞棲地,是每個人都做得到的保育行動。', en: 'Not abandoning pets, not releasing animals, not feeding wildlife, and not destroying habitats are all conservation actions anyone can take.' } },
    { t: '藍色長尾巴的大鳥,叫聲很吵,只有台灣有,是「長尾山娘」。', ten: 'A big blue bird with a long tail and a loud call, found only in Taiwan — the \'long-tailed mountain lady.\'', pic: 'species_s01', b: 'endemic',
      why: { s: '台灣藍鵲只有台灣才有。',
             f: '台灣藍鵲(長尾山娘)是台灣特有種,全世界只分布於台灣;木柵、貓空一帶的低海拔次生林常見。', en: 'The Taiwan blue magpie lives wild only in Taiwan — it\'s common in low-elevation secondary forest around Muzha and Maokong.' }, img: '台灣藍鵲.jpg' },
    { t: '住在雪霸七家灣溪,是冰河時期留下來的鮭魚,國寶魚。', ten: 'Lives in Shei-Pa\'s Chichiawan Stream — a salmon left over from the ice age, Taiwan\'s \'national treasure fish.\'', pic: 'species_s02', b: 'endemic',
      why: { s: '櫻花鉤吻鮭是台灣國寶魚。',
             f: '台灣櫻花鉤吻鮭是冰河孑遺物種,全球唯一的陸封型鮭魚族群之一,列為瀕臨絕種保育類。', en: 'The Formosan landlocked salmon is an ice-age relic species, one of the world\'s only landlocked salmon populations, and is listed as critically endangered.' }, img: '櫻花鉤吻鮭.jpg' },
    { t: '從南美洲被人放生的大烏龜,背上有紅色斑塊,把本土烏龜擠走了。', ten: 'A large turtle released from South America, with red patches on its head — it\'s crowding out native turtles.', pic: 'species_s03', b: 'alien',
      why: { s: '紅耳龜是別的國家來的。',
             f: '巴西龜(紅耳龜)因棄養放生大量入侵,搶食與棲地競爭導致本土的柴棺龜、金龜族群下降。', en: 'The red-eared slider was widely released or abandoned as an unwanted pet, and competes for food and habitat, causing native turtle populations to decline.' } },
    { t: '會在稻田裡產下粉紅色卵塊,吃秧苗,農夫很頭痛。', ten: 'Lays pink egg clusters in rice paddies and eats the seedlings — a real headache for farmers.', pic: 'species_s04', b: 'alien',
      why: { s: '福壽螺會吃掉稻子。',
             f: '福壽螺原產南美,1979 年引入養殖後逸出,鮮豔粉紅卵塊是辨識特徵,已成水稻主要害螺。', en: 'The apple snail, originally from South America, escaped from farms after being introduced in 1979. Its bright pink egg clusters are the giveaway, and it\'s now a major pest of rice paddies.' } },
    { t: '黑白相間的大型鳥,在台灣的山區森林走來走去,雄鳥有紅色臉。', ten: 'A large black-and-white bird that walks through Taiwan\'s mountain forests — the male has a red face.', pic: 'species_s05', b: 'endemic',
      why: { s: '藍腹鷴只有台灣有。',
             f: '藍腹鷴為台灣特有種雉科鳥類,雄鳥具白色背斑與紅色肉垂,分布於中低海拔原始林。', en: 'Swinhoe\'s pheasant is a species found only in Taiwan. The male has white back markings and red wattles, and lives in low-to-mid-elevation old-growth forest.' } },
    { t: '會呱呱叫的大青蛙,原本住在台灣的池塘和水田,是本地的蛙。', ten: 'A big croaking frog that has always lived in Taiwan\'s ponds and paddies — a local frog.', pic: 'species_s06', b: 'native',
      why: { s: '本來就住在台灣的青蛙。',
             f: '如貢德氏赤蛙等原生蛙類:原生種在台灣自然分布,但其他地區也有 ⇒ 不算「特有」。「原生」與「特有」的差別在於是否只有台灣有。', en: 'Native frogs like the Gunther\'s frog occur naturally in Taiwan, but also elsewhere — so they\'re \'native\' but not \'endemic.\' The difference between the two is whether a species exists anywhere else.' } },
    { t: '從中南美洲來的大蜥蜴,在南部繁殖很多,會吃本土小動物。', ten: 'A large lizard from Central and South America, breeding fast in the south and eating native small animals.', pic: 'species_s07', b: 'alien',
      why: { s: '綠鬣蜥是外來的。',
             f: '綠鬣蜥因寵物棄養在南部野化,啃食農作並掘穴破壞堤防,已列入移除對象。', en: 'The green iguana went feral in southern Taiwan after being abandoned as a pet — it eats crops and burrows into embankments, and is now targeted for removal.' } },
    { t: '台灣唯一的本土熊,胸口有白色 V 字形。', ten: 'Taiwan\'s only native bear, with a white V-shape on its chest.', pic: 'species_s08', b: 'endemic',
      why: { s: '台灣黑熊胸口有 V。',
             f: '台灣黑熊為亞洲黑熊的台灣特有亞種,胸前白色 V 字斑是辨識特徵,屬瀕臨絕種保育類。', en: 'The Formosan black bear is an endemic subspecies of the Asian black bear. The white V-shaped chest patch is its telltale feature, and it\'s critically endangered.' }, img: '台灣黑熊.jpg' },
    { t: '常在校園和公園看到的麻雀,台灣有,別的國家也很多。', ten: 'A sparrow often seen on school grounds and in parks — found in Taiwan, but common in many other countries too.', pic: 'species_s09', b: 'native',
      why: { s: '麻雀到處都有,不是台灣才有。',
             f: '麻雀廣布歐亞大陸,在台灣屬原生留鳥但非特有種;判斷關鍵永遠是「別的地方有沒有」。', en: 'Sparrows are widespread across Europe and Asia — in Taiwan they\'re a native resident bird, but not an endemic species. The key question is always: does it exist elsewhere too?' } },
    { t: '從非洲來的大魚,在河裡到處都是,把本土魚類吃光。', ten: 'A large fish from Africa, now found everywhere in rivers, eating up the native fish.', pic: 'species_s10', b: 'alien',
      why: { s: '吳郭魚是外來的。',
             f: '慈鯛科的口孵魚(俗稱吳郭魚)引入養殖後逸入河川,適應力強、繁殖快,是台灣河川優勢外來魚種。', en: 'Tilapia (a mouth-brooding cichlid) escaped into rivers after being farmed for food. It\'s highly adaptable and breeds fast, making it a dominant invasive fish in Taiwan\'s rivers.' } },
    { t: '會在夜裡發光的小昆蟲,台灣山區溪邊很常見,水質乾淨才有。', ten: 'A small insect that glows at night, common by mountain streams in Taiwan — only where the water is clean.', pic: 'species_s11', b: 'native',
      why: { s: '螢火蟲喜歡乾淨的水。',
             f: '螢火蟲(如黑翅螢)為原生種,對水質與光害敏感,是常用的環境指標生物;文山區山區近年有復育成果。', en: 'Fireflies (like the black-winged firefly) are native species, sensitive to water quality and light pollution, and are often used as an environmental indicator — Wenshan District has had some recovery success in recent years.' } },
    { t: '會用石頭砸開貝殼的水獺,現在台灣本島已經看不到了,只剩金門。', ten: 'An otter that cracks open shells with a rock — it\'s vanished from mainland Taiwan and now survives only on Kinmen.', pic: 'species_s12', b: 'native',
      why: { s: '歐亞水獺台灣本島已經沒有了。',
             f: '歐亞水獺為原生種(非特有),因棲地破壞台灣本島族群已滅絕,僅金門尚有穩定族群 —— 提醒我們原生種一樣會消失。', en: 'The Eurasian otter is a native (not endemic) species. Habitat destruction wiped it out on mainland Taiwan, leaving only a stable population on Kinmen — a reminder that even native species can disappear.' } },
    { t: "台灣山區最常見的猴子,尾巴長、全身灰褐色,只有台灣才有。", ten: 'Taiwan\'s most common mountain monkey, with a long tail and grey-brown fur, found only in Taiwan.', b: 'endemic',
      why: { s: "台灣獼猴是台灣特有種。", f: "台灣獼猴是台灣唯一的原生猴類,也是特有種;在山區步道常見,不可餵食。", en: 'The Formosan macaque is Taiwan\'s only native monkey and also an endemic species — commonly seen on mountain trails. Please don\'t feed them.' } },
    { t: "藍黑色帶白色斑點的大型雉雞,住在高山森林,雄鳥很華麗。", ten: 'A large blue-black pheasant with white spots, living in high-mountain forest — the male is especially striking.', b: 'endemic',
      why: { s: "帝雉,高山的漂亮雉雞。", f: "帝雉是台灣特有種,棲息海拔 2000 公尺以上,千元鈔票上就有它。", en: 'The Mikado pheasant is endemic to Taiwan, living above 2000 metres elevation — it\'s even pictured on the NT$1000 bill.' } },
    { t: "溪邊藍紫色的鳥,叫聲像腳踏車煞車的尖銳聲。", ten: 'A blue-purple bird by the stream, with a call like squeaky bicycle brakes.', b: 'endemic',
      why: { s: "台灣紫嘯鶇,叫聲很尖。", f: "台灣紫嘯鶇是特有種,常在山區溪流邊活動,鳴聲高亢刺耳。", en: 'The Taiwan whistling thrush is an endemic species often seen along mountain streams, known for its sharp, piercing call.' } },
    { t: "綠色小樹蛙,眼睛旁邊到身側有金色線,腹側有黑點,只在台灣。", ten: 'A small green tree frog with a gold line from its eye to its side and black spots on its belly, found only in Taiwan.', b: 'endemic',
      why: { s: "莫氏樹蛙是台灣特有的。", f: "莫氏樹蛙是台灣特有種樹蛙,秋冬繁殖,叫聲像「呱-阿-阿」。", en: 'Moltrecht\'s tree frog is an endemic tree frog that breeds in autumn and winter, with a call like \'gwa-ah-ah.\'' } },
    { t: "住在高山岩壁的羊,黑褐色、角短短的,跳岩壁很厲害。", ten: 'A goat living on high mountain cliffs, dark brown with short horns, amazing at climbing rock faces.', b: 'endemic',
      why: { s: "台灣長鬃山羊,台灣才有。", f: "台灣長鬃山羊是台灣特有種,擅長在陡峭岩壁上行走,全身深褐色。", en: 'The Formosan serow is an endemic species, expert at walking steep cliff faces, with dark brown fur all over.' } },
    { t: "頭上有一撮翹起來的羽冠,成群在山區樹上吵鬧的小鳥。", ten: 'A small bird with a tuft of feathers standing up on its head, noisily flocking in mountain trees.', b: 'endemic',
      why: { s: "冠羽畫眉,頭上有小帽子。", f: "冠羽畫眉是台灣特有種,常成群活動,會用羽冠溝通。", en: 'The Taiwan yuhina is an endemic species that usually moves in flocks and uses its crest to communicate.' } },
    { t: "翠綠色帶著白色斑紋的樹蛙,住在嘉義一帶的竹林和果園。", ten: 'A bright green tree frog with white markings, living in the bamboo groves and orchards around Chiayi.', b: 'endemic',
      why: { s: "諸羅樹蛙,嘉義的寶貝。", f: "諸羅樹蛙以嘉義舊名「諸羅」命名,是台灣特有種,棲地因開發而縮小,是保育類。", en: 'The Chulou tree frog is named after Chiayi\'s old name \'Chulou.\' It\'s an endemic and protected species whose habitat has shrunk due to development.' } },
    { t: "身上有紅、黃、藍、綠、黑五種顏色的鳥,會在樹幹上啄洞,叫聲像敲木魚。", ten: 'A bird with red, yellow, blue, green and black feathers that pecks holes in tree trunks, with a call like a wooden fish drum.', b: 'endemic',
      why: { s: "五色鳥,台灣特有的花和尚。", f: "五色鳥(台灣擬啄木)是台灣特有種,外號「花和尚」,會在枯木上啄洞築巢。", en: 'The Taiwan barbet is an endemic species nicknamed the \'flower monk\' — it pecks nesting holes into dead wood.' } },
    { t: "身體有豹紋、耳後有白斑的小型野貓,苗栗淺山還看得到。", ten: 'A small wild cat with leopard-like spots and white patches behind its ears, still seen in the lowlands of Miaoli.', b: 'native',
      why: { s: "石虎是台灣原生的野貓。", f: "石虎是台灣原生種,並非特有種(亞洲各地也有);全台估計不到一千隻,是瀕臨絕種保育類。", en: 'The leopard cat is a native (not endemic) species found across Asia. With fewer than a thousand estimated left in Taiwan, it\'s critically endangered.' } },
    { t: "全身覆滿鱗片,遇到危險會捲成一顆球,愛吃螞蟻。", ten: 'Covered entirely in scales, curls into a ball when threatened, and loves eating ants.', b: 'native',
      why: { s: "穿山甲,台灣本來就有。", f: "台灣穿山甲是原生種,以螞蟻與白蟻為食;因盜獵與犬隻攻擊而需要保育。", en: 'The Formosan pangolin is a native species that feeds on ants and termites — it needs protection due to poaching and dog attacks.' } },
    { t: "夜間出沒、鼻子到額頭有一條白線,會爬樹吃水果的小動物。", ten: 'A nocturnal little animal with a white stripe from nose to forehead, that climbs trees to eat fruit.', b: 'native',
      why: { s: "白鼻心,台灣原生的果子狸。", f: "白鼻心(果子狸)是台灣原生種,分布廣,夜行性,以果實為主食。", en: 'The masked palm civet is a widespread native species, nocturnal, and mainly eats fruit.' } },
    { t: "頭上有像耳朵一樣的羽毛的貓頭鷹,校園樹林晚上會聽到「不-不-」叫聲。", ten: 'An owl with feather tufts like ears, heard going \'hoo-hoo\' in school woods at night.', b: 'native',
      why: { s: "領角鴞,校園常見的貓頭鷹。", f: "領角鴞是台灣常見的原生貓頭鷹,適應力強,都市公園也有。", en: 'The collared scops owl is a common native owl in Taiwan, highly adaptable and even found in city parks.' } },
    { t: "每年冬天從北方飛來台南七股過冬,嘴巴像湯匙的白色大鳥。", ten: 'A big white bird with a spoon-shaped bill that flies south from the north every winter to Qigu, Tainan.', b: 'native',
      why: { s: "黑面琵鷺,冬天來台灣過冬。", f: "黑面琵鷺是全球瀕危鳥類,台灣是它最重要的度冬地之一;牠不是特有種,是候鳥。", en: 'The black-faced spoonbill is a globally endangered bird, and Taiwan is one of its most important wintering sites — it\'s not endemic, but a migratory bird.' } },
    { t: "頭頂白色、身體灰綠色,校園裡最常聽到「巧克力-巧克力」叫聲的鳥。", ten: 'A bird with a white head and grey-green body, whose \'chirp-chirp\' call is the most common sound on school grounds.', b: 'native',
      why: { s: "白頭翁,校園常見。", f: "白頭翁是台灣原生留鳥,分布華南到台灣,並非台灣獨有。", en: 'The light-vented bulbul is a native resident bird found from southern China to Taiwan — not unique to Taiwan.' } },
    { t: "尾巴很長、身體灰褐帶黑色的大鳥,叫聲「嘎嘎」,常在校園樹上跳來跳去。", ten: 'A large bird with a long tail and grey-brown-black body, calling \'gah-gah,\' often hopping around school trees.', b: 'native',
      why: { s: "樹鵲,台灣原生的鴉科鳥。", f: "樹鵲是原生種,亞洲多地都有;食性雜,適應都市綠地。", en: 'The grey treepie is a native species also found across much of Asia — an omnivore well-adapted to urban green spaces.' } },
    { t: "海裡的大龜,背甲綠褐色,會回到出生的沙灘產卵,小琉球看得到。", ten: 'A big sea turtle with a greenish-brown shell that returns to the beach where it hatched to lay eggs — seen at Xiaoliuqiu.', b: 'native',
      why: { s: "綠蠵龜,台灣原生的海龜。", f: "綠蠵龜分布全球熱帶海域,是原生種而非特有種;台灣澎湖望安、小琉球是重要棲地。", en: 'The green sea turtle is native but not endemic, found throughout the world\'s tropical oceans — Wangan and Xiaoliuqiu are important nesting habitats in Taiwan.' } },
    { t: "白色大鳥、黑色長嘴往下彎,原本住在非洲,現在西部濕地到處都是。", ten: 'A big white bird with a long curved black bill, originally from Africa, now found all over the western wetlands.', b: 'alien',
      why: { s: "埃及聖䴉是從非洲來的外來種。", f: "埃及聖䴉 1980 年代從動物園逸出,現已擴散全台西部,搶走本土鳥類的棲地與食物。", en: 'The sacred ibis escaped from a zoo in the 1980s and has since spread across western Taiwan, crowding out native birds\' habitat and food.' } },
    { t: "腿上有斑紋的樹蛙,叫聲很大,從東南亞來,把本土樹蛙擠走。", ten: 'A tree frog with striped legs and a loud call, from Southeast Asia, crowding out native tree frogs.', b: 'alien',
      why: { s: "斑腿樹蛙是入侵的外來種。", f: "斑腿樹蛙隨進口植物來台,繁殖力強,會與本土的布氏樹蛙競爭。", en: 'The spot-legged tree frog is a highly fertile invasive species that competes with the native brown tree frog.' } },
    { t: "身體會變色、喉部有橘紅色的小蜥蜴,嘉義花蓮都有,吃掉本土蜥蜴。", ten: 'A small lizard that changes colour, with an orange throat, found in Chiayi and Hualien, eating native lizards.', b: 'alien',
      why: { s: "沙氏變色蜥,外來入侵種。", f: "沙氏變色蜥原產古巴,隨園藝植物來台,繁殖快、競爭力強。", en: 'The brown anole is originally from Cuba, arrived with imported garden plants, and breeds quickly with strong competitive ability.' } },
    { t: "長得超快的藤蔓,爬滿整棵樹把樹蓋住,被叫做「綠癌」。", ten: 'An extremely fast-growing vine that covers whole trees, nicknamed \'green cancer.\'', b: 'alien',
      why: { s: "小花蔓澤蘭是植物界的入侵者。", f: "小花蔓澤蘭來自中南美洲,一年可長數公尺,會覆蓋並勒死其他植物。", en: 'Mile-a-minute vine comes from Central and South America and can grow several metres in a year, smothering and choking other plants.' } },
    { t: "水面上一整片紫色花的水草,長太多會把池塘塞滿。", ten: 'A floating water plant with a whole surface of purple flowers, that can clog a pond if it grows too much.', b: 'alien',
      why: { s: "布袋蓮,水面上的外來種。", f: "布袋蓮原產南美洲,繁殖極快,會遮蔽水面讓水中缺氧,影響本土水生生物。", en: 'Water hyacinth, originally from South America, breeds extremely fast and can block sunlight from the water, depriving native aquatic life of oxygen.' } },
    { t: "被踩到會很痛的紅色螞蟻,巢像一堆土,從美洲來。", ten: 'A red ant from the Americas that hurts a lot if you step on it, with a mound-like nest.', b: 'alien',
      why: { s: "紅火蟻,會咬人的外來種。", f: "紅火蟻 2003 年入侵台灣,叮咬會紅腫刺痛,也會危害農業與本土昆蟲。", en: 'The red imported fire ant invaded Taiwan in 2003 — its sting causes painful swelling, and it also harms agriculture and native insects.' } },
    { t: "水族箱常見的「垃圾魚」,被放到河裡後把河底的藻類與魚卵吃光。", ten: 'A common \'trash fish\' in aquariums that, once released into rivers, eats up the algae and fish eggs on the riverbed.', b: 'alien',
      why: { s: "琵琶鼠魚,河裡的清道夫變成災害。", f: "琵琶鼠魚原產南美洲,被棄養後在台灣河川大量繁殖,破壞河床生態。", en: 'The sailfin catfish, originally from South America, breeds heavily in Taiwan\'s rivers after being released, damaging the riverbed ecosystem.' } },
    { t: "黑色帶白尾巴的鳥,會學人講話,原本是寵物,現在公園路邊一大群。", ten: 'A black bird with a white tail that can mimic human speech — once a pet, now flocking in parks and along roads.', b: 'alien',
      why: { s: "白尾八哥是逸出的外來種。", f: "白尾八哥原產東南亞,寵物逸出後在都市大量繁殖,搶走本土八哥的地盤。", en: 'The crested myna, originally from Southeast Asia, escaped from captivity and now breeds heavily in cities, crowding out native mynas.' } },
    /* ★ v1.9.7(老師裁定丁)一・五下第三單元「動物」特有種/保育/外來/行為類 27 題混入 */
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s17', q: { s: '東方環頸鴴出現「擬傷行為」的主要目的是?', f: '東方環頸鴴出現「擬傷行為」的主要目的是？' , en: 'What is the main purpose of the killdeer\'s \'broken-wing display\'?' }, o: ['練習跳舞', '吸引天敵注意以保護幼鳥', '尋找食物', '吸引配偶'], oen: ['Practising dance moves', 'Drawing predator attention to protect chicks', 'Looking for food', 'Attracting a mate'], a: 1, why: { s: '答案是「吸引天敵注意以保護幼鳥」。', f: '正確答案是「吸引天敵注意以保護幼鳥」。', en: 'Drawing predator attention to protect chicks.' } }   /* 複習#9110 */,
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s13', q: { s: '黑面琵鷺每年秋、冬飛到臺灣,春天又飛回北方,這種行為稱為什麼?', f: '黑面琵鷺每年秋、冬飛到臺灣，春天又飛回北方，這種行為稱為什麼？' , en: 'Black-faced spoonbills fly to Taiwan every autumn and winter, then fly back north in spring. What is this behaviour called?' }, o: ['避敵', '覓食', '遷移', '育幼'], oen: ['Avoiding predators', 'Foraging', 'Migration', 'Raising young'], a: 2, why: { s: '答案是「遷移」。', f: '正確答案是「遷移」。', en: 'Migration.' } }   /* 複習#9118 */,
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s23', q: { s: '哪種動物利用「保護色」來避敵或覓食?', f: '哪種動物利用「保護色」來避敵或覓食？' , en: 'Which animal uses \'camouflage\' to avoid predators or to hunt?' }, o: ['枯葉蝶', '穿山甲', '河豚', '刺蝟'], oen: ['Orange oakleaf butterfly', 'Pangolin', 'Pufferfish', 'Hedgehog'], a: 0, why: { s: '答案是「枯葉蝶」。', f: '正確答案是「枯葉蝶」。', en: 'Orange oakleaf butterfly.' } }   /* 複習#9119 */,
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s14', q: { s: '穿山甲遇到危險會縮成球狀,是利用身體什麼構造?', f: '穿山甲遇到危險會縮成球狀，是利用身體什麼構造？' , en: 'A pangolin curls into a ball when threatened, using what body structure?' }, o: ['刺', '堅硬的外殼與鱗片', '臭氣', '毒液'], oen: ['Spines', 'Hard shell-like scales', 'A foul smell', 'Venom'], a: 1, why: { s: '答案是「堅硬的外殼與鱗片」。', f: '正確答案是「堅硬的外殼與鱗片」。', en: 'Hard shell-like scales.' } }   /* 複習#9127 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '螢火蟲在夜晚發光的主要目的是?', f: '螢火蟲在夜晚發光的主要目的是？' , en: 'What is the main purpose of a firefly glowing at night?' }, o: ['照亮前方的路', '嚇阻天敵', '傳達位置訊息以進行求偶', '幫助植物傳粉'], oen: ['Lighting the path ahead', 'Scaring off predators', 'Signalling its location for mating', 'Helping pollinate plants'], a: 2, why: { s: '答案是「傳達位置訊息以進行求偶」。', f: '正確答案是「傳達位置訊息以進行求偶」。', en: 'Signalling its location for mating.' } }   /* 複習#9135 */,
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s18', q: { s: '「艾氏樹蛙」特殊的育幼行為是什麼?', f: '「艾氏樹蛙」特殊的育幼行為是什麼？' , en: 'What is the special parental care behaviour of the Farmer\'s tree frog?' }, o: ['雄蛙背卵', '雌蛙定時回竹筒產卵供蝌蚪食用', '將小蛙藏在口中', '訓練小蛙跳躍'], oen: ['The male carries the eggs on his back', 'The female returns to the bamboo tube regularly to lay unfertilised eggs for the tadpoles to eat', 'She hides the young frogs in her mouth', 'Training young frogs to jump'], a: 1, why: { s: '答案是「雌蛙定時回竹筒產卵供蝌蚪食用」。', f: '正確答案是「雌蛙定時回竹筒產卵供蝌蚪食用」。', en: 'The female returns to the bamboo tube regularly to lay unfertilised eggs for the tadpoles to eat.' } }   /* 複習#9139 */,
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s19', q: { s: '雄負子蟲會將卵背在背上直到孵化,這屬於哪種行為?', f: '雄負子蟲會將卵背在背上直到孵化，這屬於哪種行為？' , en: 'A male giant water bug carries eggs on his back until they hatch — what kind of behaviour is this?' }, o: ['社會性行為', '育幼行為', '覓食行為', '遷移行為'], oen: ['Social behaviour', 'Parental care', 'Foraging behaviour', 'Migratory behaviour'], a: 1, why: { s: '答案是「育幼行為」。', f: '正確答案是「育幼行為」。', en: 'Parental care.' } }   /* 複習#9140 */,
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s21', q: { s: '哪一種動物會利用「擬態」或「保護色」,讓體色與樹葉相似來幫助獵食?', f: '哪一種動物會利用「擬態」或「保護色」，讓體色與樹葉相似來幫助獵食？' , en: 'Which animal uses \'mimicry\' or \'camouflage,\' matching its body colour to leaves to help it hunt?' }, o: ['變色龍', '穿山甲', '河豚', '斑馬'], oen: ['Chameleon', 'Pangolin', 'Pufferfish', 'Zebra'], a: 0, why: { s: '答案是「變色龍」。', f: '正確答案是「變色龍」。', en: 'Chameleon.' } }   /* 複習#9142 */,
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s20', q: { s: '紫斑蝶與黑面琵鷺隨季節改變生活地點,這屬於什麼行為?', f: '紫斑蝶與黑面琵鷺隨季節改變生活地點，這屬於什麼行為？' , en: 'Purple milkweed butterflies and black-faced spoonbills change location with the seasons — what behaviour is this?' }, o: ['社會性行為', '遷移行為', '威嚇行為', '育幼行為'], oen: ['Social behaviour', 'Migratory behaviour', 'Threat display', 'Parental care'], a: 1, why: { s: '答案是「遷移行為」。', f: '正確答案是「遷移行為」。', en: 'Migratory behaviour.' } }   /* 複習#9145 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一個活動能展現「珍愛生命、愛護自然」的素養?', f: '下列哪一項活動能展現「珍愛生命、愛護自然」的素養？' , en: 'Which activity shows the value of \'cherishing life and caring for nature\'?' }, o: ['隨意餵食野生動物', '觀賞動物但不干擾其生活', '帶走森林裡的幼鳥飼養', '破壞蜂巢'], oen: ['Feeding wild animals as you please', 'Watching animals without disturbing their lives', 'Taking chicks from the forest to raise', 'Destroying a beehive'], a: 1, why: { s: '答案是「觀賞動物但不干擾其生活」。', f: '正確答案是「觀賞動物但不干擾其生活」。', en: 'Watching animals without disturbing their lives.' } }   /* 複習#9150 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「冬眠」的動物是?', f: '「冬眠」的動物是?' , en: 'Which animals \'hibernate\'?' }, o: ['馬、牛', '熊、青蛙、刺蝟、烏龜', '蝴蝶、蜜蜂', '雞、鴨'], oen: ['Horses, cattle', 'Bears, frogs, hedgehogs, turtles', 'Butterflies, bees', 'Chickens, ducks'], a: 1, why: { s: '答案是「熊、青蛙、刺蝟、烏龜」。', f: '正確答案是「熊、青蛙、刺蝟、烏龜」。', en: 'Bears, frogs, hedgehogs, turtles.' } }   /* 複習#9442 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「保護色」可以幫助動物?', f: '「保護色」可以幫助動物?' , en: 'What does \'camouflage\' help an animal do?' }, o: ['讓動物變高大', '避開敵人或捕捉獵物', '讓動物變漂亮', '完全沒用'], oen: ['Grow taller', 'Avoid enemies or catch prey', 'Look prettier', 'Nothing at all'], a: 1, why: { s: '答案是「避開敵人或捕捉獵物」。', f: '正確答案是「避開敵人或捕捉獵物」。', en: 'Avoid enemies or catch prey.' } }   /* 複習#9444 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一種動物有「保護色」?', f: '下列哪一種動物有「保護色」?' , en: 'Which animal has \'camouflage\'?' }, o: ['石頭', '桌椅', '向日葵', '變色龍、竹節蟲'], oen: ['A rock', 'A table and chair', 'A sunflower', 'A chameleon, a stick insect'], a: 3, why: { s: '答案是「變色龍、竹節蟲」。', f: '正確答案是「變色龍、竹節蟲」。', en: 'A chameleon, a stick insect.' } }   /* 複習#9445 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一個是「臺灣特有種」動物?', f: '下列哪一個是「臺灣特有種」動物?' , en: 'Which of these is an animal \'endemic to Taiwan\'?' }, o: ['櫻花鉤吻鮭', '袋鼠', '獅子', '北極熊'], oen: ['Landlocked salmon', 'Kangaroo', 'Lion', 'Polar bear'], a: 0, why: { s: '答案是「櫻花鉤吻鮭」。', f: '櫻花鉤吻鮭只生活在臺灣的高山溪流；臺灣黑熊、臺灣藍鵲也是臺灣特有的動物。', en: 'The answer is \'Landlocked salmon\'. The Formosan landlocked salmon lives only in Taiwan\'s high mountain streams.' } }   /* 複習#9456 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「臺灣黑熊」最明顯的特徵?', f: '「臺灣黑熊」最明顯的特徵?' , en: 'What is the most obvious feature of the \'Formosan black bear\'?' }, o: ['胸前 V 字型白毛', '兩個尾巴', '藍色羽毛', '全身白色'], oen: ['A white V-shape on its chest', 'Two tails', 'Blue feathers', 'All-white fur'], a: 0, why: { s: '答案是「胸前 V 字型白毛」。', f: '正確答案是「胸前 V 字型白毛」。', en: 'A white V-shape on its chest.' } }   /* 複習#9457 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「臺灣藍鵲」是?', f: '「臺灣藍鵲」是?' , en: 'The \'Taiwan blue magpie\' is?' }, o: ['外來種', '海鳥', '只有這座島上才有的鳥', '夜行性昆蟲'], oen: ['An introduced species', 'A seabird', 'A bird found only on this island', 'A nocturnal insect'], a: 2, why: { s: '臺灣藍鵲是臺灣特有的鳥類。', f: '臺灣藍鵲是臺灣特有種，全世界只有臺灣才有。', en: 'The Taiwan blue magpie is found only in Taiwan.' } }   /* 複習#9458 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「櫻花鉤吻鮭」是?', f: '「櫻花鉤吻鮭」是?' , en: 'The \'Formosan landlocked salmon\' is?' }, o: ['熱帶魚', '外來魚', '海洋魚', '臺灣特有的冷水鮭魚'], oen: ['A tropical fish', 'An introduced fish', 'An ocean fish', 'A cold-water salmon found only in Taiwan'], a: 3, why: { s: '答案是「臺灣特有的冷水鮭魚」。', f: '正確答案是「臺灣特有的冷水鮭魚」。', en: 'A cold-water salmon found only in Taiwan.' } }   /* 複習#9459 */,
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s15', q: { s: '「石虎」是?', f: '「石虎」是?' , en: 'The \'leopard cat\' is?' }, o: ['外來種', '臺灣保育類野生小型貓科動物', '獅子', '家貓'], oen: ['An introduced species', 'A protected small wild cat native to Taiwan', 'A lion', 'A house cat'], a: 1, why: { s: '答案是「臺灣保育類野生小型貓科動物」。', f: '正確答案是「臺灣保育類野生小型貓科動物」。', en: 'A protected small wild cat native to Taiwan.' } }   /* 複習#9460 */,
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s16', q: { s: '「梅花鹿」在臺灣經歷過?', f: '「梅花鹿」在臺灣經歷過?' , en: 'What has the \'sika deer\' experienced in Taiwan?' }, o: ['海洋動物', '從未存在', '曾經野外滅絕、後來復育', '外來種'], oen: ['It\'s a marine animal', 'It never existed here', 'It went extinct in the wild and was later reintroduced', 'It\'s an introduced species'], a: 2, why: { s: '答案是「曾經野外滅絕、後來復育」。', f: '正確答案是「曾經野外滅絕、後來復育」。', en: 'It went extinct in the wild and was later reintroduced.' } }   /* 複習#9461 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一個是「保育類」動物?', f: '下列哪一個是「保育類」動物?' , en: 'Which of these is a \'protected\' animal?' }, o: ['家貓', '臺灣黑熊、石虎、穿山甲、梅花鹿', '家犬', '雞'], oen: ['A house cat', 'Formosan black bear, leopard cat, pangolin, sika deer', 'A pet dog', 'A chicken'], a: 1, why: { s: '答案是「臺灣黑熊、石虎、穿山甲、梅花鹿」。', f: '正確答案是「臺灣黑熊、石虎、穿山甲、梅花鹿」。', en: 'Formosan black bear, leopard cat, pangolin, sika deer.' } }   /* 複習#9462 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「外來種」對臺灣生態的影響?', f: '「外來種」對臺灣生態的影響?' , en: 'What is the impact of \'introduced species\' on Taiwan\'s ecology?' }, o: ['讓動物更多', '威脅本土物種、破壞生態平衡', '讓植物長更好', '讓水更乾淨'], oen: ['More animals overall', 'Threatening native species and disrupting ecological balance', 'Making plants grow better', 'Making the water cleaner'], a: 1, why: { s: '答案是「威脅本土物種、破壞生態平衡」。', f: '正確答案是「威脅本土物種、破壞生態平衡」。', en: 'Threatening native species and disrupting ecological balance.' } }   /* 複習#9463 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一個是「外來種」?', f: '下列哪一個是「外來種」?' , en: 'Which of these is an \'introduced species\'?' }, o: ['臺灣藍鵲', '臺灣黑熊', '紅火蟻、福壽螺、緬甸蟒', '梅花鹿'], oen: ['Taiwan blue magpie', 'Formosan black bear', 'Red imported fire ant, apple snail, Burmese python', 'Sika deer'], a: 2, why: { s: '答案是「紅火蟻、福壽螺、緬甸蟒」。', f: '正確答案是「紅火蟻、福壽螺、緬甸蟒」。', en: 'Red imported fire ant, apple snail, Burmese python.' } }   /* 複習#9464 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「食物鏈」中,動物彼此關係是?', f: '「食物鏈」中,動物彼此關係是?' , en: 'In a \'food chain,\' how are animals related to each other?' }, o: ['毫無關聯', '彼此忽略', '環環相扣、互相影響', '完全獨立'], oen: ['No connection at all', 'They ignore each other', 'Linked together, affecting one another', 'Completely independent'], a: 2, why: { s: '答案是「環環相扣、互相影響」。', f: '正確答案是「環環相扣、互相影響」。', en: 'Linked together, affecting one another.' } }   /* 複習#9465 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「食物網」是?', f: '「食物網」是?' , en: 'What is a \'food web\'?' }, o: ['多條食物鏈交織形成的關係', '只有一種動物', '毫無關聯', '單一一條線'], oen: ['The interlinked relationships of many food chains', 'Just one kind of animal', 'No connection at all', 'A single straight line'], a: 0, why: { s: '答案是「多條食物鏈交織形成的關係」。', f: '正確答案是「多條食物鏈交織形成的關係」。', en: 'The interlinked relationships of many food chains.' } }   /* 複習#9466 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '保護「棲息地」的重要性?', f: '保護「棲息地」的重要性?' , en: 'Why is protecting \'habitat\' important?' }, o: ['讓動物變多', '讓動物有家、生態平衡才能維持', '可以任意破壞', '沒影響'], oen: ['It makes more animals', 'It gives animals a home, keeping the ecosystem in balance', 'It\'s fine to destroy it however you like', 'No impact at all'], a: 1, why: { s: '答案是「讓動物有家、生態平衡才能維持」。', f: '正確答案是「讓動物有家、生態平衡才能維持」。', en: 'It gives animals a home, keeping the ecosystem in balance.' } }   /* 複習#9467 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '看到受傷的野生動物應該?', f: '看到受傷的野生動物應該?' , en: 'What should you do if you see an injured wild animal?' }, o: ['拍照後離開', '自己帶回家養', '通報相關保育單位', '嚇牠跑掉'], oen: ['Take a photo and leave', 'Take it home and raise it yourself', 'Report it to the relevant conservation authority', 'Scare it away'], a: 2, why: { s: '答案是「通報相關保育單位」。', f: '正確答案是「通報相關保育單位」。', en: 'Report it to the relevant conservation authority.' } }   /* 複習#9469 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一個展現「珍愛生命、愛護自然」?', f: '下列哪一個展現「珍愛生命、愛護自然」?' , en: 'Which of these shows \'cherishing life and caring for nature\'?' }, o: ['破壞蜂巢', '隨意餵食野生動物', '帶走幼鳥', '不打擾、不餵食、不丟垃圾'], oen: ['Destroying a beehive', 'Feeding wild animals as you please', 'Taking away chicks', 'Not disturbing, not feeding, not littering'], a: 3, why: { s: '答案是「不打擾、不餵食、不丟垃圾」。', f: '正確答案是「不打擾、不餵食、不丟垃圾」。', en: 'Not disturbing, not feeding, not littering.' } },   /* 複習#9470 */
    /* ★ v1.10.3(老師:專注模式每關 ≥50 題)— 五下「動物」補 26 題(用既有 species_s01~s12 圖,不需新圖) */
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s02', q: { s: '哪一種動物住在高山溪流?', f: '下列哪一種動物生活在高山的冷水溪流中?' , en: 'Which animal lives in high-mountain streams?' }, o: ['櫻花鉤吻鮭', '吳郭魚', '綠鬣蜥', '紅耳龜'], oen: ['Formosan landlocked salmon', 'Tilapia', 'Green iguana', 'Red-eared slider'], a: 0, why: { s: '櫻花鉤吻鮭住在七家灣溪。', f: '櫻花鉤吻鮭需要 17 度以下的冷水,只住在高山溪流。', en: 'The Formosan landlocked salmon lives in Chichiawan Stream. It needs water below 17°C, so it lives only in high-mountain streams.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s08', q: { s: '台灣黑熊住在哪裡?', f: '台灣黑熊主要生活在什麼環境?' , en: 'Where does the Formosan black bear live?' }, o: ['中高海拔森林', '海邊沙灘', '都市公園', '稻田'], oen: ['Mid-to-high elevation forest', 'Beaches', 'City parks', 'Rice paddies'], a: 0, why: { s: '住在山區森林。', f: '台灣黑熊分布在中央山脈中高海拔森林。', en: 'It lives in the forest. The Formosan black bear is found in mid-to-high elevation forest across the Central Mountain Range.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '動物要有「棲息地」才能?', f: '動物的棲息地提供牠什麼?' , en: 'What must an animal have a \'habitat\' for?' }, o: ['食物、水和躲藏的地方', '門票', '電力', '玩具'], oen: ['Food, water, and a place to hide', 'A ticket', 'Electricity', 'Toys'], a: 0, why: { s: '吃、喝、躲都在棲地。', f: '棲息地提供食物、水源與庇護,是生存的基礎。', en: 'Eating, drinking, and hiding all happen in a habitat. A habitat provides food, water, and shelter — the basis for survival.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '外來種進到台灣後如果沒有天敵會?', f: '外來種到了新環境如果缺少天敵,通常會?' , en: 'If an introduced species has no predators after arriving in Taiwan, what happens?' }, o: ['大量繁殖排擠本土生物', '很快死掉', '變成特有種', '變成植物'], oen: ['It breeds heavily, crowding out native life', 'It dies out quickly', 'It becomes an endemic species', 'It turns into a plant'], a: 0, why: { s: '沒天敵就一直生。', f: '缺乏天敵與競爭者,外來種容易大量繁殖成入侵種。', en: 'With no predators, it just keeps multiplying. Without predators or competitors, introduced species can breed rapidly and become invasive.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s04', q: { s: '福壽螺最愛吃?', f: '福壽螺在稻田裡最愛吃什麼?' , en: 'What does the apple snail love to eat most?' }, o: ['秧苗', '石頭', '泥土', '蚊子'], oen: ['Rice seedlings', 'Rocks', 'Soil', 'Mosquitoes'], a: 0, why: { s: '吃秧苗害農夫。', f: '福壽螺啃食秧苗,造成農損。', en: 'It eats seedlings, harming farmers. Apple snails eat rice seedlings, causing crop losses.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s03', q: { s: '紅耳龜為什麼會出現在台灣的池塘?', f: '紅耳龜原產美洲,為什麼台灣的池塘到處都有?' , en: 'Why does the red-eared slider show up in Taiwan\'s ponds?' }, o: ['被人放生或棄養', '自己游過來', '本來就有', '被鳥帶來'], oen: ['Released or abandoned by people', 'It swam over on its own', 'It was always there', 'Birds brought it'], a: 0, why: { s: '被人放生。', f: '寵物棄養與放生是外來種入侵的主因。', en: 'People released it. Pet abandonment and release are the main causes of invasive species.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s07', q: { s: '看到綠鬣蜥可以?', f: '在野外看到綠鬣蜥,正確做法是?' , en: 'What should you do if you see a green iguana?' }, o: ['通報相關單位', '抓回家養', '餵牠吃東西', '放生到別的地方'], oen: ['Report it to the relevant authority', 'Catch it and keep it as a pet', 'Feed it', 'Release it somewhere else'], a: 0, why: { s: '通報處理。', f: '外來入侵種由主管機關移除,勿自行放生或飼養。', en: 'Report it for handling. Invasive species are removed by the responsible authority — don\'t release or keep them yourself.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s11', q: { s: '螢火蟲需要什麼環境?', f: '要看到很多螢火蟲,環境必須?' , en: 'What environment does a firefly need?' }, o: ['水乾淨、沒有光害', '很多路燈', '很多汽車', '水很髒'], oen: ['Clean water and no light pollution', 'Lots of street lights', 'Lots of cars', 'Very dirty water'], a: 0, why: { s: '乾淨、沒光害。', f: '螢火蟲幼蟲需要乾淨水域,成蟲需要黑暗才能求偶。', en: 'Clean, with no light pollution. Firefly larvae need clean water, and the adults need darkness to find mates.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s12', q: { s: '水獺為什麼在台灣本島消失?', f: '歐亞水獺在台灣本島幾乎消失,主要原因是?' , en: 'Why has the otter disappeared from mainland Taiwan?' }, o: ['棲地被破壞、水污染', '牠們搬去日本', '冬天太冷', '被貓吃掉'], oen: ['Habitat destruction and water pollution', 'They moved to Japan', 'Winter was too cold', 'Cats ate them'], a: 0, why: { s: '棲地破壞。', f: '河川整治與污染讓水獺失去棲地,現只剩金門。', en: 'Habitat destruction. River channelisation and pollution have destroyed the otter\'s habitat — now only Kinmen still has them.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s05', q: { s: '藍腹鷴被列為?', f: '藍腹鷴是台灣的?' , en: 'What is Swinhoe\'s pheasant classified as?' }, o: ['保育類特有種', '外來種', '家禽', '海鳥'], oen: ['A protected endemic species', 'An introduced species', 'Poultry', 'A seabird'], a: 0, why: { s: '保育類特有種。', f: '藍腹鷴是台灣特有種,受法律保護。', en: 'A protected endemic species. Swinhoe\'s pheasant is endemic to Taiwan and protected by law.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s01', q: { s: '台灣藍鵲會一起養小孩,這叫?', f: '台灣藍鵲的家族成員會一起照顧幼鳥,這種行為是?' , en: 'Taiwan blue magpies raise chicks together — what is this called?' }, o: ['合作育幼', '冬眠', '遷移', '擬態'], oen: ['Cooperative breeding', 'Hibernation', 'Migration', 'Mimicry'], a: 0, why: { s: '一起帶小孩。', f: '台灣藍鵲有「幫手」協助親鳥育雛,是社會性行為。', en: 'Raising chicks together. Taiwan blue magpies have \'helpers\' assisting the parents in raising chicks — a social behaviour.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s06', q: { s: '樹蛙晚上叫是為了?', f: '雄樹蛙夜晚大聲鳴叫,主要目的是?' , en: 'Why do tree frogs call at night?' }, o: ['求偶', '嚇人', '練習唱歌', '叫太陽起床'], oen: ['To attract a mate', 'To scare people', 'To practise singing', 'To wake up the sun'], a: 0, why: { s: '求偶。', f: '雄蛙以叫聲吸引雌蛙。', en: 'To attract a mate. Male frogs use their call to attract females.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s09', q: { s: '麻雀為什麼冬天膨起羽毛?', f: '冬天麻雀常把羽毛膨起來,是為了?' , en: 'Why do sparrows fluff up their feathers in winter?' }, o: ['保暖', '變好看', '飛更快', '嚇敵人'], oen: ['To stay warm', 'To look nicer', 'To fly faster', 'To scare off enemies'], a: 0, why: { s: '保暖。', f: '羽毛間的空氣能留住體溫。', en: 'To stay warm. Air trapped between the feathers holds in body heat.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s22', q: { s: '哪一種是台灣特有種?', f: '下列哪一種動物是台灣特有種?' , en: 'Which of these is endemic to Taiwan?' }, o: ['木柵山區常見的獼猴', '麻雀', '紅耳龜', '吳郭魚'], oen: ['The macaque often seen in the Muzha hills', 'Sparrow', 'Red-eared slider', 'Tilapia'], a: 0, why: { s: '台灣獼猴只有台灣有。', f: '台灣獼猴是台灣特有種靈長類。', en: 'The Formosan macaque exists only in Taiwan. It\'s an endemic primate species.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s09', q: { s: '哪一種是原生種但不是特有種?', f: '下列哪一種動物是台灣原生種,但不是特有種?' , en: 'Which of these is native but not endemic?' }, o: ['麻雀', '台灣黑熊', '台灣藍鵲', '櫻花鉤吻鮭'], oen: ['Sparrow', 'Formosan black bear', 'Taiwan blue magpie', 'Formosan landlocked salmon'], a: 0, why: { s: '麻雀別的國家也有。', f: '原生種指自然分布在台灣,不一定只有台灣有。', en: 'Sparrows exist in other countries too. \'Native\' means naturally occurring in Taiwan — not necessarily found only here.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s07', q: { s: '哪一種是外來入侵種?', f: '下列何者是外來入侵種?' , en: 'Which of these is an invasive species?' }, o: ['綠鬣蜥', '台灣黑熊', '藍腹鷴', '螢火蟲'], oen: ['Green iguana', 'Formosan black bear', 'Swinhoe\'s pheasant', 'Firefly'], a: 0, why: { s: '綠鬣蜥從中南美來。', f: '綠鬣蜥是外來入侵種,危害南部生態。', en: 'The green iguana comes from Central and South America. It\'s an invasive species harming southern Taiwan\'s ecology.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '保育類動物可以養嗎?', f: '保育類野生動物可以抓回家養嗎?' , en: 'Can you keep a protected animal as a pet?' }, o: ['不可以,違法', '可以', '只有假日可以', '抓小的可以'], oen: ['No, it\'s illegal', 'Yes', 'Only on holidays', 'Yes if it\'s a young one'], a: 0, why: { s: '不可以。', f: '野生動物保育法禁止獵捕、飼養保育類。', en: 'No. The Wildlife Conservation Act prohibits hunting or keeping protected species.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s10', q: { s: '放生外來魚到河裡會?', f: '把外來魚種放生到河川,會造成?' , en: 'What happens if you release introduced fish into a river?' }, o: ['排擠本土魚類', '河水變乾淨', '本土魚變多', '沒有影響'], oen: ['It crowds out native fish', 'The water gets cleaner', 'Native fish increase', 'No effect at all'], a: 0, why: { s: '排擠本土魚。', f: '放生外來種破壞生態平衡。', en: 'It crowds out native fish. Releasing introduced species disrupts ecological balance.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '動物冬天躲起來不動叫?', f: '部分動物冬天躲起來、幾乎不活動,這種行為叫?' , en: 'What is it called when an animal hides away and stays still in winter?' }, o: ['冬眠', '遷移', '擬態', '育幼'], oen: ['Hibernation', 'Migration', 'Mimicry', 'Parental care'], a: 0, why: { s: '冬眠。', f: '冬眠可減少能量消耗,度過寒冷缺食的冬天。', en: 'Hibernation. Hibernating reduces energy use to survive the cold, food-scarce winter.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '候鳥秋天飛來台灣是?', f: '黑面琵鷺秋天飛到台灣過冬,是哪種行為?' , en: 'What is it called when migratory birds fly to Taiwan in autumn?' }, o: ['遷移', '冬眠', '擬態', '威嚇'], oen: ['Migration', 'Hibernation', 'Mimicry', 'Threat display'], a: 0, why: { s: '遷移。', f: '候鳥隨季節長距離移動稱為遷移。', en: 'Migration. Long-distance seasonal movement by animals is called migration.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '動物身體顏色像環境叫?', f: '動物體色與環境相似、不易被發現,稱為?' , en: 'What is it called when an animal\'s body colour matches its environment?' }, o: ['保護色', '遷移', '冬眠', '變態'], oen: ['Camouflage', 'Migration', 'Hibernation', 'Metamorphosis'], a: 0, why: { s: '保護色。', f: '保護色幫助避敵或捕食。', en: 'Camouflage. Camouflage helps an animal avoid predators or catch prey.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '食物鏈中吃草的動物叫?', f: '食物鏈中以植物為食的動物稱為?' , en: 'What are plant-eating animals in a food chain called?' }, o: ['初級消費者', '生產者', '分解者', '高級消費者'], oen: ['Primary consumers', 'Producers', 'Decomposers', 'Top consumers'], a: 0, why: { s: '初級消費者。', f: '植物是生產者,草食動物是初級消費者。', en: 'Primary consumers. Plants are producers; herbivores are primary consumers.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一種是分解者?', f: '食物鏈中的「分解者」例如?' , en: 'Which of these are decomposers?' }, o: ['細菌、真菌', '老鷹', '草', '兔子'], oen: ['Bacteria and fungi', 'Eagles', 'Grass', 'Rabbits'], a: 0, why: { s: '細菌和真菌。', f: '分解者把動植物遺骸分解回土壤。', en: 'Bacteria and fungi. Decomposers break down the remains of plants and animals back into the soil.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s08', q: { s: '台灣黑熊遇到人會?', f: '野生台灣黑熊遇到人通常會?' , en: 'What does a Formosan black bear usually do when it meets a person?' }, o: ['躲開', '主動攻擊', '跟人玩', '要食物'], oen: ['Avoid them', 'Attack on its own', 'Play with them', 'Ask for food'], a: 0, why: { s: '通常躲開。', f: '黑熊怕人,保持距離即可;不要餵食。', en: 'Usually avoids them. Bears are afraid of people — just keep your distance, and don\'t feed them.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '要幫助本土生物,最好的做法?', f: '保護台灣本土生物,最有效的做法是?' , en: 'What\'s the best way to help native wildlife?' }, o: ['保護棲地、不放生外來種', '多抓幾隻回家養', '餵野生動物', '把外來種放到山上'], oen: ['Protect habitat, don\'t release introduced species', 'Catch a few more to keep as pets', 'Feed wild animals', 'Release introduced species into the mountains'], a: 0, why: { s: '護棲地、不放生。', f: '保護棲息地與杜絕外來種入侵是關鍵。', en: 'Protect habitat, don\'t release animals. Protecting habitat and stopping the spread of invasive species are key.' } },
    { cr: '5b3', engine: 'quiz', sec: 20, pic: 'species_s06', q: { s: '哪一種動物是兩生類?', f: '下列哪一種動物是兩生類?' , en: 'Which of these animals is an amphibian?' }, o: ['樹蛙', '綠鬣蜥', '紅耳龜', '麻雀'], oen: ['Tree frog', 'Green iguana', 'Red-eared slider', 'Sparrow'], a: 0, why: { s: '樹蛙是兩生類。', f: '蛙類幼體用鰓呼吸、成體用肺,是兩生類。', en: 'The tree frog is an amphibian. Frogs breathe with gills as larvae and lungs as adults, making them amphibians.' } },
  ]
},

/* ══ 4 ══ 貓空茶壺保溫術 ══════════════════════════ 自然·物理(熱) ══ */
{
  id: 'heat',
  tag: '自然科學', tagEn: 'Science',   /* ★ v1.10.4 老師:關卡卡片左上角科目小標籤 */
  icon: '🍵',
  color: '#c98b3a',
  subject: '自然 · 熱的傳播', subjectEn: 'Science · Heat',
  name: { s: '保溫魔法師', f: '貓空茶壺保溫魔法', en: 'Heat Wizard' },   /* ★ v1.7.0 老師:關卡名稱重新設計得更活潑(原 s「貓空茶壺」f「貓空茶壺保溫術」) */
  diff: 2,
  skills: ['閱讀理解', '觀察'], skillsEn: ['Reading', 'Observe'],
  thumb: '貓空茶園.png',
  bgm: 'bgm-battle-04',   /* ★ v1.30.0 老師需求:15 款各換不同戰鬥曲,依文化適宜性挑選—熱的傳播一般科學配戰鬥04(原 bgm-adv-scene) */   /* ★ v1.3.0 遊戲中 BGM(index.html 的 <audio id>,沿用主程式既有曲) */
  amb: '茶葉飛舞.gif',   /* ★ v1.3.0 題卡橫幅上的環境動態 GIF(沿用主程式素材,已驗 200) */
  story: {
    s: '泡茶的時候,熱是怎麼跑的?',
    f: '茶館裡熱氣蒸騰。同樣是「變熱」,背後的原理卻不一樣 —— 判斷每個現象屬於傳導、對流,還是輻射。',
    en: 'When we make tea, how does heat move?'   /* ★ v1.11.0 英文版 */
  },
  goal: {
    s: '分出熱是怎麼跑的:傳導、對流、輻射。',
    f: '在泡茶的真實情境中辨認熱傳播三種方式,並理解保溫與散熱的日常應用。',
    en: 'Sort how heat moves: conduction, convection or radiation.'   /* ★ v1.11.0 英文版 */
  },
  how: {
    s: '看情境卡,點出熱是用哪種方式跑的。',
    f: '每張情境卡描述貓空茶館裡的一個現象,請判斷主要的熱傳播方式;答錯會指出判斷的關鍵字。',
    en: 'Read the card and tap how the heat moves.'   /* ★ v1.11.0 英文版 */
  },
  engine: 'sort',
  pick: 15,   /* ★ v1.29.0 戰鬥模式:每局抽 15 題(KO=答對 10,留 5 題容錯)(原 pick:12) ｜ ★ v1.7.0 題庫擴充後每局隨機抽 12 題(每次玩到的不同) */
  time: 12,
  bins: [
    { id: 'cond', n: '傳導', nen: 'Conduction', e: '🥄', pic: 'heat_bin_cond' },
    { id: 'conv', n: '對流', nen: 'Convection', e: '♨', pic: 'heat_bin_conv' },
    { id: 'rad',  n: '輻射', nen: 'Radiation', e: '☀', pic: 'heat_bin_rad' }
  ],
  items: [
    /* ★ v1.9.0 老師裁定「丙・各關 +50」:以下 50 題為「科學小博士」選擇題(engine:'quiz' 每題覆寫引擎,與分類題同局交錯出現),題圖全部沿用本關既有 h01~h12 圖 */
    { engine: 'quiz', sec: 20, pic: 'heat_h01', q: { s: '金屬湯匙為什麼會變燙?', f: '金屬湯匙放進熱茶,握把很快變燙,是因為?' , en: 'Why does a metal spoon get hot?' }, o: ['金屬容易傳熱', '茶會爬上來', '金屬會吸水', '湯匙會發熱'], oen: ['Metal conducts heat easily', 'Tea climbs up the spoon', 'Metal absorbs water', 'The spoon generates its own heat'], a: 0,
      why: { s: '金屬是熱的好朋友,傳熱很快。', f: '金屬是熱的良導體,熱由茶→湯匙尖→握把一路傳過去,這就是傳導。', en: 'Metal is a good conductor of heat — heat travels from the tea to the spoon\'s tip and up to the handle, which is conduction.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h01', q: { s: '哪一種湯匙握把最不燙?', f: '同樣放在熱茶裡,哪種材質的湯匙握把最不燙手?' , en: 'Which spoon handle stays coolest?' }, o: ['鐵', '木頭', '鋁', '銅'], oen: ['Iron', 'Wood', 'Aluminium', 'Copper'], a: 1,
      why: { s: '木頭不容易傳熱。', f: '木頭、塑膠是熱的不良導體(絕熱體),金屬是良導體;所以鍋鏟、湯勺常做木柄或塑膠柄。', en: 'Wood and plastic are poor conductors (insulators), while metal is a good conductor — that\'s why spatulas and ladles often have wooden or plastic handles.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h02', q: { s: '茶壺冒出的白煙是什麼?', f: '茶壺口冒出的「白煙」其實是?' , en: 'What is the white mist coming out of a teapot?' }, o: ['水蒸氣', '空氣', '煙', '小水滴'], oen: ['Water vapour', 'Air', 'Smoke', 'Tiny water droplets'], a: 3,
      why: { s: '是水氣變成的小水珠。', f: '水蒸氣本身看不見,它遇到冷空氣凝結成小水滴才變成看得見的白色「煙」。', en: 'Water vapour itself is invisible — it becomes visible \'mist\' only after condensing into tiny droplets when it meets cooler air.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h02', q: { s: '水燒開時溫度大約幾度?', f: '在平地,水沸騰的溫度大約是?' , en: 'About what temperature does water reach when it boils?' }, o: ['50 度', '約 100 度', '37 度', '200 度'], oen: ['50 degrees', 'About 100 degrees', '37 degrees', '200 degrees'], a: 1,
      why: { s: '水滾了就是 100 度。', f: '一大氣壓下水的沸點是 100°C,沸騰後繼續加熱溫度也不會再升高。', en: 'At normal atmospheric pressure, water boils at 100°C, and its temperature won\'t rise further even with more heat.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h02', q: { s: '水加熱後變成什麼?', f: '水受熱到沸點會變成?' , en: 'What does water turn into when heated?' }, o: ['冰', '空氣', '水蒸氣', '油'], oen: ['Ice', 'Air', 'Water vapour', 'Oil'], a: 2,
      why: { s: '水變成水蒸氣飛走。', f: '水有固態(冰)、液態(水)、氣態(水蒸氣)三態,加熱讓水變成水蒸氣叫蒸發或沸騰。', en: 'Water has three states — solid (ice), liquid (water), and gas (water vapour); heating water into vapour is called evaporation or boiling.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h03', q: { s: '炭火爐的火為什麼是紅色的?', f: '炭燒得很旺時發出紅光,代表?' , en: 'Why does a charcoal fire glow red?' }, o: ['快熄了', '溫度很低', '有水', '溫度很高'], oen: ['It\'s about to go out', 'The temperature is very low', 'There\'s water in it', 'The temperature is very high'], a: 3,
      why: { s: '越熱越亮越紅。', f: '物體溫度很高時會發光,炭火約 700~1000°C 發紅光,更熱會發白光。', en: 'Objects glow when very hot — burning charcoal glows red at about 700–1000°C, and glows white when even hotter.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h03', q: { s: '炭燒完剩下什麼?', f: '木炭燃燒後剩下的是?' , en: 'What\'s left after charcoal finishes burning?' }, o: ['冰', '灰', '水', '新的木炭'], oen: ['Ice', 'Ash', 'Water', 'New charcoal'], a: 1,
      why: { s: '燒完剩下灰。', f: '燃燒需要燃料、空氣(氧氣)和溫度三個條件;木炭燒完剩下不能再燒的灰燼。', en: 'Burning needs fuel, air (oxygen), and heat; after charcoal burns, what\'s left is ash that can\'t burn any further.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h03', q: { s: '要讓炭火燒得更旺,可以?', f: '想讓炭火更旺,正確做法是?' , en: 'What can make a charcoal fire burn hotter?' }, o: ['澆水', '蓋起來', '放冰塊', '搧風給它空氣'], oen: ['Pour on water', 'Cover it up', 'Add ice cubes', 'Fan it for more air'], a: 3,
      why: { s: '搧風給它氧氣。', f: '燃燒需要氧氣,搧風增加空氣流通,火就更旺;蓋住或澆水會讓火熄滅。', en: 'Burning needs oxygen — fanning it increases airflow and makes the fire stronger; covering it or pouring water on it would put it out.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h04', q: { s: '陶瓷杯的把手為什麼不燙?', f: '陶瓷杯把手可以直接握,是因為?' , en: 'Why doesn\'t a ceramic cup\'s handle get hot?' }, o: ['茶不熱', '陶瓷傳熱慢', '陶瓷會吸熱', '把手裡有冰'], oen: ['The tea isn\'t hot', 'Ceramic conducts heat slowly', 'Ceramic absorbs heat', 'There\'s ice inside the handle'], a: 1,
      why: { s: '陶瓷傳熱很慢。', f: '陶瓷是熱的不良導體,熱從杯身傳到把手很慢,所以把手不燙。', en: 'Ceramic is a poor conductor, so heat travels from the cup body to the handle very slowly, keeping it cool.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h04', q: { s: '熱茶放久了會怎樣?', f: '熱茶放在桌上一段時間後?' , en: 'What happens if hot tea sits out for a while?' }, o: ['溫度一直不變', '慢慢結成冰', '越放越熱', '變涼,和房間一樣'], oen: ['The temperature never changes', 'It slowly freezes', 'It keeps getting hotter', 'It cools down to room temperature'], a: 3,
      why: { s: '熱會跑到空氣裡,茶就涼了。', f: '熱會從高溫物體流向低溫的環境,直到兩者溫度相同,這叫熱平衡。', en: 'Heat flows from a hot object to its cooler surroundings until both reach the same temperature — this is called thermal equilibrium.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h04', q: { s: '茶杯外面為什麼會「流汗」?', f: '裝冰飲的杯子外面會出現水珠,是因為?' , en: 'Why does the outside of a cup \'sweat\'?' }, o: ['水從杯子裡滲出來', '空氣的水氣遇冷凝結', '杯子破了在漏水', '杯子真的會流汗'], oen: ['Water is seeping out from inside', 'Water vapour in the air condenses when it hits the cold surface', 'The cup is cracked and leaking', 'Cups really do sweat'], a: 1,
      why: { s: '空氣裡的水氣碰到冰冰的杯子變成水珠。', f: '空氣中看不見的水蒸氣遇到冷的杯壁,降溫凝結成小水滴,和露水的原理一樣。', en: 'Invisible water vapour in the air cools and condenses into droplets when it touches the cold cup wall — the same principle as morning dew.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h05', q: { s: '太陽的熱是怎麼到地球的?', f: '太陽把熱傳到地球的方式是?' , en: 'How does the sun\'s heat reach Earth?' }, o: ['對流', '傳導', '靠風吹', '輻射'], oen: ['Convection', 'Conduction', 'Carried by wind', 'Radiation'], a: 3,
      why: { s: '太空沒有空氣,只能用輻射。', f: '太陽和地球之間是真空,沒有物質能傳導或對流,熱只能靠輻射(光)傳過來。', en: 'There\'s a vacuum between the sun and Earth with nothing to conduct or convect heat, so it can only travel by radiation (light).' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h05', q: { s: '深色和淺色衣服,哪個曬太陽比較熱?', f: '夏天穿哪種顏色的衣服曬太陽最熱?' , en: 'Between dark and light clothing, which gets hotter in the sun?' }, o: ['黑色', '白色', '淺藍', '淺黃'], oen: ['Black', 'White', 'Light blue', 'Light yellow'], a: 0,
      why: { s: '深色吸熱多。', f: '深色物體吸收較多輻射熱,淺色反射較多,所以夏天穿淺色比較涼。', en: 'Dark objects absorb more radiant heat, while light colours reflect more — that\'s why light colours feel cooler in summer.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h05', q: { s: '植物需要太陽做什麼?', f: '植物利用陽光進行?' , en: 'What do plants use sunlight for?' }, o: ['曬太陽睡午覺', '用陽光來喝水', '讓葉子長出毛', '光合作用做養分'], oen: ['Sunbathing and napping', 'Drinking with light', 'Growing fuzz on their leaves', 'Photosynthesis to make nutrients'], a: 3,
      why: { s: '植物用陽光做食物。', f: '植物用葉子裡的葉綠素吸收光能,把水和二氧化碳變成養分和氧氣,叫光合作用。', en: 'Plants use chlorophyll in their leaves to absorb light energy, turning water and carbon dioxide into nutrients and oxygen — this is photosynthesis.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h06', q: { s: '冷氣為什麼裝在高處?', f: '冷氣機裝在房間上方,是因為?' , en: 'Why are air conditioners installed high on the wall?' }, o: ['高處比較涼', '冷氣比較輕', '冷空氣會往下沉', '方便清洗'], oen: ['It\'s cooler up high', 'AC units are lighter up there', 'Cold air sinks downward', 'It\'s easier to clean'], a: 2,
      why: { s: '冷空氣重,會往下降。', f: '冷空氣密度大往下沉、熱空氣往上升,冷氣裝高處才能讓冷空氣流遍全室,這是對流。', en: 'Cold air is denser and sinks, while warm air rises — mounting the AC high lets the cold air circulate through the whole room, which is convection.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h06', q: { s: '暖氣應該裝在哪裡最有效?', f: '要讓暖氣最快讓整個房間變暖,應裝在?' , en: 'Where is the most effective place to install a heater?' }, o: ['天花板', '櫃子裡', '靠近地面', '窗戶外'], oen: ['The ceiling', 'Inside a cabinet', 'Near the floor', 'Outside the window'], a: 2,
      why: { s: '熱空氣會往上升。', f: '熱空氣上升,暖氣放低處,熱空氣升起後冷空氣下沉補位,形成循環。', en: 'Warm air rises, so placing the heater low lets warm air rise while cooler air sinks to take its place, creating a circulation.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h06', q: { s: '吹電風扇為什麼覺得涼?', f: '電風扇吹出來的風並不冷,人卻覺得涼,是因為?' , en: 'Why does a fan make you feel cool?' }, o: ['風有冰', '風扇會製冷', '風是冷的', '風帶走皮膚的汗和熱'], oen: ['The wind contains ice', 'The fan makes cold air', 'The wind itself is cold', 'The wind carries away sweat and heat from your skin'], a: 3,
      why: { s: '風讓汗水蒸發帶走熱。', f: '風加快皮膚汗水蒸發,蒸發會吸熱,所以感覺涼;風本身溫度和房間一樣。', en: 'The moving air speeds up sweat evaporation on your skin, and evaporation absorbs heat, making you feel cool — the air itself is the same temperature as the room.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h07', q: { s: '保溫瓶的內壁為什麼做成鏡面?', f: '保溫瓶內壁鍍成銀色像鏡子,目的是?' , en: 'Why is the inside of a thermos made mirror-like?' }, o: ['這樣比較好看', '省錢', '防鏽', '反射熱輻射'], oen: ['It just looks nicer', 'To save money', 'To prevent rust', 'To reflect heat radiation'], a: 3,
      why: { s: '像鏡子一樣把熱反射回去。', f: '鏡面能反射輻射熱,讓熱不容易從瓶內輻射出去(或從外面輻射進來)。', en: 'The mirrored surface reflects radiant heat, making it harder for heat to radiate out of the thermos (or in from outside).' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h07', q: { s: '保溫瓶兩層瓶壁中間抽真空,是為了擋住?' /* ★ v1.10.0 稽核修正 */, f: '保溫瓶兩層瓶壁之間抽成真空,是為了阻擋?', en: 'The thermos has a vacuum between its two walls to block what?' }, o: ['光線', '傳導和對流', '輻射', '聲音'], oen: ['Light', 'Conduction and convection', 'Radiation', 'Sound'], a: 1,
      why: { s: '沒有空氣,熱就傳不過去。', f: '真空沒有物質,熱無法靠傳導或對流通過;鏡面則負責擋輻射,三種方式都被擋住。', en: "With no air, heat can't get through. A vacuum has no medium for conduction or convection to travel through; the mirrored surface handles radiation, so a thermos blocks all three transfer methods." } },
    { engine: 'quiz', sec: 20, pic: 'heat_h07', q: { s: '保溫瓶裝冰水,過了一節課會怎樣?', f: '保溫瓶裝冰水,幾小時後打開來會是?' , en: 'You put ice water in a thermos. What is it like after one lesson?' }, o: ['冰水很快變熱', '冰水全部不見', '還是冰冰的', '整瓶結成硬硬的冰'], oen: ['It gets hot quickly', 'All the water disappears', 'It is still ice-cold', 'It freezes solid'], a: 2,
      why: { s: '可以!它是「不讓熱進出」。', f: '保溫瓶的原理是阻止熱的傳遞,熱進不去也出不來,所以熱水保熱、冰水保冷。', en: 'Yes! A thermos works by blocking heat transfer in either direction — heat can\'t get in or out, so it keeps hot drinks hot and cold drinks cold.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h08', q: { s: '鐵鍋炒茶,鍋子為什麼很快就熱?', f: '鐵鍋很快變熱是因為鐵?' , en: 'Why does an iron pan heat up so quickly when frying tea?' }, o: ['很輕', '會吸油', '保麗龍自己會發熱', '是熱的良導體'], oen: ['It\'s very light', 'It absorbs oil', 'Styrofoam generates its own heat', 'It\'s a good conductor of heat'], a: 3,
      why: { s: '鐵傳熱很快。', f: '金屬是熱的良導體,爐火的熱迅速傳遍整個鍋子,這就是為什麼鍋子多用金屬做。', en: 'Metal is a good conductor, so heat from the stove spreads quickly through the whole pan — this is why pans are usually made of metal.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h08', q: { s: '鍋子的把手常用什麼材質?', f: '為了不燙手,鍋柄多用?' , en: 'What material is a pot\'s handle usually made of?' }, o: ['銅', '木頭或塑膠', '鐵', '鋁'], oen: ['Copper', 'Wood or plastic', 'Iron', 'Aluminium'], a: 1,
      why: { s: '木頭和塑膠不傳熱。', f: '木頭和塑膠是絕熱體,熱不容易傳過去,所以鍋柄用這些材料。', en: 'Wood and plastic are insulators that don\'t conduct heat easily, which is why they\'re used for pot handles.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h08', q: { s: '茶葉炒過會變乾,是因為?', f: '炒茶讓茶葉變乾,是因為水?' , en: 'Why do tea leaves dry out after being pan-fried?' }, o: ['被鍋子吸走', '變成油', '跑到空氣裡再回來', '受熱蒸發了'], oen: ['The pan absorbs it', 'It turns into oil', 'It goes into the air and comes back', 'The water evaporates from the heat'], a: 3,
      why: { s: '水被熱蒸發掉了。', f: '加熱讓茶葉裡的水變成水蒸氣散失,茶葉才能長期保存不發霉。', en: 'Heating turns the water inside the leaves into vapour that escapes, which is what lets the tea be stored long-term without going mouldy.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h09', q: { s: '為什麼看到遠處燈火卻不覺得暖?', f: '遠處的燈火看得見卻感覺不到熱,因為?' , en: 'Why can you see a distant light but not feel any warmth from it?' }, o: ['眼睛看不到熱', '風把熱吹走', '燈不會發熱', '距離太遠輻射熱很少'], oen: ['Eyes can\'t see heat', 'Wind blows the heat away', 'The light doesn\'t generate heat', 'At a distance, very little radiant heat reaches you'], a: 3,
      why: { s: '太遠了,熱到不了。', f: '輻射熱隨距離變遠快速減弱,遠處的光看得到,但傳到身上的熱已經很少。', en: 'Radiant heat weakens quickly with distance — you can still see the light from far away, but very little heat actually reaches you.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h09', q: { s: '冬天登山為什麼要穿很多層?', f: '登山穿多層衣服比穿一件厚的更暖,因為?' , en: 'Why wear many layers when hiking in winter?' }, o: ['衣服間的空氣能絕熱', '可以流汗', '衣服多比較重', '這樣比較好看'], oen: ['The air trapped between layers insulates you', 'So you can sweat', 'More clothes weigh more', 'It looks nicer'], a: 0,
      why: { s: '衣服之間的空氣幫忙擋住熱跑掉。', f: '空氣是熱的不良導體,每層衣服之間留住的空氣像保溫層,把體溫留在身體附近。', en: 'Air is a poor conductor — the air trapped between each layer of clothing acts like an insulating layer, keeping body heat close to you.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h09', q: { s: '羽絨衣為什麼暖?', f: '羽絨衣保暖的原因是羽絨?' , en: 'Why is a down jacket so warm?' }, o: ['很重', '留住很多空氣', '保麗龍自己會發熱', '會吸太陽'], oen: ['It\'s heavy', 'It traps a lot of air', 'Styrofoam inside generates its own heat', 'It absorbs sunlight'], a: 1,
      why: { s: '羽絨蓬蓬的裡面都是空氣。', f: '羽絨的蓬鬆結構困住大量靜止空氣,阻止熱傳導和對流,所以特別暖。', en: 'Down\'s fluffy structure traps a large amount of still air, blocking both conduction and convection, making it especially warm.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h10', q: { s: '杯子裡上面熱、下面涼,是因為?', f: '熱水倒進杯子後上熱下涼,是因為?' , en: 'Why is the top of a cup hotter and the bottom cooler?' }, o: ['水會自己分開', '杯子上面比較熱', '熱水比較重', '熱水比較輕往上浮'], oen: ['Water separates on its own', 'The top of the cup is hotter', 'Hot water is heavier', 'Hot water is lighter and floats up'], a: 3,
      why: { s: '熱水輕會浮上去。', f: '水受熱膨脹密度變小往上升,冷水密度大在下面,這就是液體的對流。', en: 'Water expands and becomes less dense when heated, so it rises, while cooler, denser water stays at the bottom — this is convection in liquids.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h10', q: { s: '燒開水時鍋底的水會?', f: '加熱鍋底,底部的水受熱後會?' , en: 'When boiling water, what happens to the water at the bottom of the pot?' }, o: ['停在底部', '變成冰', '往上升', '往旁邊跑'], oen: ['It stays at the bottom', 'It turns to ice', 'It rises upward', 'It moves to the side'], a: 2,
      why: { s: '熱水往上跑,冷水往下補。', f: '底部的水受熱變輕上升、上面的冷水下沉補位,不斷循環讓整鍋水變熱,這是對流。', en: 'Water at the bottom heats up, becomes lighter, and rises, while cooler water sinks to take its place — this continuous cycle heats the whole pot through convection.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h10', q: { s: '想讓整杯水均勻變熱,應該從哪裡加熱?', f: '加熱一杯水,從哪裡加熱最有效?' , en: 'To heat a cup of water evenly, where should you apply the heat?' }, o: ['不用加熱', '側邊', '上面', '底部'], oen: ['No need to heat it', 'The side', 'The top', 'The bottom'], a: 3,
      why: { s: '從底部加熱,水會自己循環。', f: '從底部加熱能引起對流讓熱平均分布;從上面加熱,熱水停在上面,下面的水很難變熱。', en: 'Heating from the bottom triggers convection that spreads heat evenly; heating from the top leaves the hot water on top and the water below stays cold.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h11', q: { s: '木頭桌墊為什麼能保護桌子?', f: '把熱茶壺放在木墊上,桌子不會燙壞,因為木頭?' , en: 'Why does a wooden coaster protect the table?' }, o: ['會變冷', '會吸熱', '傳熱慢', '很硬'], oen: ['It gets cold', 'It absorbs heat', 'It conducts heat slowly', 'It\'s very hard'], a: 2,
      why: { s: '木頭不容易讓熱過去。', f: '木頭是絕熱體,熱從茶壺傳到桌面的速度變慢,桌面不會被燙壞。', en: 'Wood is an insulator, so it slows down heat travelling from the teapot to the table, protecting the tabletop from damage.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h11', q: { s: '下列哪個是熱的良導體?', f: '哪一種材料最容易傳熱?' , en: 'Which of these is a good conductor of heat?' }, o: ['木頭', '保麗龍', '鐵', '塑膠'], oen: ['Wood', 'Styrofoam', 'Iron', 'Plastic'], a: 2,
      why: { s: '金屬最會傳熱。', f: '金屬(鐵、銅、鋁)是熱的良導體;木頭、塑膠、保麗龍、空氣是不良導體。', en: 'Metals (iron, copper, aluminium) are good conductors of heat; wood, plastic, and styrofoam are poor conductors.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h11', q: { s: '保麗龍便當盒為什麼能保溫?', f: '保麗龍能保溫是因為裡面?' , en: 'Why does a styrofoam lunchbox keep food warm?' }, o: ['裡面充滿不傳熱的氣泡', '因為它是白色的', '保麗龍自己會發熱', '因為做得很厚'], oen: ['It\'s full of tiny bubbles that don\'t conduct heat', 'Because it\'s white', 'Styrofoam generates its own heat', 'Because it\'s made thick'], a: 0,
      why: { s: '裡面都是小氣泡。', f: '保麗龍內部有無數小氣泡,空氣是絕熱體,熱很難通過。', en: 'Styrofoam contains countless tiny air bubbles, and air is an insulator, so heat has a hard time passing through.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h12', q: { s: '手放在燈泡旁不碰到也覺得熱,是哪一種傳熱?', f: '燈泡的熱不用接觸就傳到手上,這是?' , en: 'Feeling heat from a light bulb without touching it — what kind of heat transfer is this?' }, o: ['對流', '傳導', '輻射', '蒸發'], oen: ['Convection', 'Conduction', 'Radiation', 'Evaporation'], a: 2,
      why: { s: '不用碰到就傳熱,是輻射。', f: '燈泡發出的光和紅外線直接照到手上,這是輻射,不需要任何介質。', en: 'Heat transferring without any contact is radiation — the bulb\'s light and infrared rays shine directly onto your hand, needing no medium at all.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h12', q: { s: '燈泡除了發光還會?', f: '傳統燈泡通電時除了發光還會?' , en: 'Besides giving off light, what else does a light bulb do?' }, o: ['發熱', '變冷', '冒水', '變重'], oen: ['Give off heat', 'Get cold', 'Produce water', 'Get heavier'], a: 0,
      why: { s: '燈泡摸起來會燙。', f: '傳統燈泡大部分電能變成熱,只有一小部分變成光,所以很燙;LED 燈比較不燙、比較省電。', en: 'A traditional bulb turns most of its electrical energy into heat and only a little into light, which is why it gets so hot — LEDs run cooler and use less energy.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h12', q: { s: 'LED 燈比傳統燈泡?', f: 'LED 燈和傳統燈泡比較?' , en: 'How do LED bulbs compare to traditional bulbs?' }, o: ['較省電、較不燙', '完全一樣', '比較燙手', '比較浪費電'], oen: ['More energy-efficient and cooler', 'Exactly the same', 'Hotter to the touch', 'More wasteful of electricity'], a: 0,
      why: { s: 'LED 省電又不燙。', f: 'LED 把電能大多轉成光,浪費成熱的少,所以省電、壽命長。', en: 'LEDs convert most of their electricity into light rather than wasted heat, making them energy-efficient and long-lasting.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h01', q: { s: '溫度計是用什麼原理量溫度?', f: '玻璃溫度計裡的液體遇熱會?' , en: 'What principle does a thermometer use to measure temperature?' }, o: ['變色', '蒸發', '膨脹上升', '縮小下降'], oen: ['Colour change', 'Evaporation', 'Expansion and rising', 'Shrinking and falling'], a: 2,
      why: { s: '熱脹冷縮,液體往上升。', f: '液體受熱體積變大(熱脹),沿細管上升;遇冷收縮下降,刻度就是溫度。', en: 'Liquid expands when heated (thermal expansion) and rises up the narrow tube; it contracts and falls when cooled — the scale reads off the temperature.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h02', q: { s: '鐵軌之間為什麼要留縫隙?', f: '鐵軌接縫處留一點空隙,是為了?' , en: 'Why do railway tracks have gaps between them?' }, o: ['讓鐵軌熱天膨脹用', '方便以後拆掉', '這樣比較好看', '可以省一點鐵'], oen: ['To let the rails expand in hot weather', 'To make them easy to remove later', 'Just for looks', 'To save a little steel'], a: 0,
      why: { s: '熱的時候鐵會變長。', f: '金屬熱脹冷縮,夏天鐵軌變長,沒留縫隙會擠彎變形。', en: 'Metal expands when heated and contracts when cooled — in summer the rails get longer, and without gaps they\'d buckle and warp.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h04', q: { s: '瓶蓋轉不開,用熱水沖一沖就能開,為什麼?', f: '金屬瓶蓋泡熱水後容易轉開,是因為?' , en: 'Why does running hot water over a stuck bottle cap help loosen it?' }, o: ['蓋子變軟', '瓶子變小', '金屬受熱膨脹變大', '熱水潤滑'], oen: ['The cap gets softer', 'The bottle shrinks', 'The metal expands from heat', 'Hot water lubricates it'], a: 2,
      why: { s: '蓋子熱了變大一點點。', f: '金屬熱脹冷縮比玻璃明顯,蓋子受熱膨脹得比瓶口多,就鬆開了。', en: 'Metal expands and contracts with temperature more noticeably than glass — the cap expands more than the bottle rim, loosening its grip.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h05', q: { s: '人的正常體溫大約幾度?', f: '人體正常體溫大約是?' , en: 'About what is a normal human body temperature?' }, o: ['50 度', '37 度', '25 度', '約 100 度'], oen: ['50 degrees', '37 degrees', '25 degrees', 'About 100 degrees'], a: 1,
      why: { s: '大約 37 度。', f: '人是恆溫動物,體溫維持約 36~37°C;發燒是身體對抗病菌的反應。', en: 'Humans are warm-blooded, keeping a body temperature of about 36–37°C; a fever is the body\'s response to fighting off germs.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h10', q: { s: '冰塊放進水裡會怎樣?', f: '冰塊放進常溫水中會?' , en: 'What happens when you put an ice cube in water?' }, o: ['沉到底', '變熱水', '變更大', '吸熱融化成水'], oen: ['It sinks to the bottom', 'It turns into hot water', 'It grows bigger', 'It absorbs heat and melts into water'], a: 3,
      why: { s: '冰吸熱變成水。', f: '熱從溫度高的水流向溫度低的冰,冰吸熱融化,水的溫度則降低。', en: 'Heat flows from the warmer water to the colder ice, so the ice absorbs heat and melts, while the water\'s temperature drops.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h10', q: { s: '水結冰時體積會?', f: '水變成冰時,體積會?' , en: 'What happens to water\'s volume when it freezes?' }, o: ['消失', '不變', '變小', '變大'], oen: ['It disappears', 'It stays the same', 'It shrinks', 'It expands'], a: 3,
      why: { s: '水結冰會變大,所以瓶子會脹破。', f: '水是少數結冰時體積變大的物質,所以裝滿水的瓶子放冷凍會裂開,冰也會浮在水上。', en: 'Water is one of the few substances that expands when it freezes, which is why a full bottle can crack in the freezer, and why ice floats on water.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h06', q: { s: '熱空氣往上升,可以做什麼?', f: '利用「熱空氣上升」原理的東西是?' , en: 'What can rising hot air be used for?' }, o: ['風車', '風箏', '天燈', '雨傘'], oen: ['A windmill', 'A kite', 'A sky lantern', 'An umbrella'], a: 2,
      why: { s: '天燈裡的熱空氣讓它飛起來。', f: '平溪天燈底部點火,裡面的空氣受熱變輕,整個天燈就浮起來,和熱氣球一樣。', en: 'A Pingxi sky lantern is lit from below — the air inside heats up, becomes lighter, and lifts the whole lantern, just like a hot air balloon.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h03', q: { s: '哪一種傳熱需要靠物質直接接觸?', f: '必須「碰到」才能傳熱的方式是?' , en: 'Which kind of heat transfer needs direct contact between materials?' }, o: ['傳導', '輻射', '對流', '都不用'], oen: ['Conduction', 'Radiation', 'Convection', 'None of them'], a: 0,
      why: { s: '傳導要碰到。', f: '傳導是熱在接觸的物體之間傳遞;對流靠流體流動;輻射連接觸和介質都不需要。', en: 'Conduction transfers heat between objects in contact; convection relies on moving fluid; radiation needs neither contact nor a medium.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h07', q: { s: '哪一種傳熱在真空中也能進行?', f: '太空中沒有空氣,仍能傳熱的方式是?' , en: 'Which kind of heat transfer can happen even in a vacuum?' }, o: ['輻射', '傳導', '都不能', '對流'], oen: ['Radiation', 'Conduction', 'Neither can', 'Convection'], a: 0,
      why: { s: '只有輻射不用空氣。', f: '輻射以電磁波(光)傳熱,不需要介質;太陽的熱就是這樣穿過太空來到地球。', en: 'Only radiation transfers heat as electromagnetic waves (light) with no medium needed — this is how the sun\'s heat crosses space to reach Earth.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h08', q: { s: '哪一種傳熱主要發生在液體和氣體?', f: '靠「流動」把熱帶走的傳熱方式是?' , en: 'Which kind of heat transfer mainly happens in liquids and gases?' }, o: ['傳導', '燃燒', '對流', '輻射'], oen: ['Conduction', 'Combustion', 'Convection', 'Radiation'], a: 2,
      why: { s: '水和空氣流動叫對流。', f: '對流發生在液體或氣體:受熱部分變輕上升、冷的下沉,形成循環。', en: 'Convection happens in liquids or gases: the heated part becomes lighter and rises while the cooler part sinks, forming a circulation.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h09', q: { s: '冬天摸鐵欄杆比木頭欄杆冷,為什麼?', f: '同樣溫度的鐵和木頭,摸起來鐵比較冷,因為?' , en: 'Why does a metal railing feel colder than a wooden one in winter?' }, o: ['鐵溫度比較低', '鐵把手上的熱快速帶走', '鐵裡有冰', '木頭會發熱'], oen: ['The metal is actually colder', 'Metal quickly carries heat away from your hand', 'There\'s ice inside the metal', 'Wood generates its own heat'], a: 1,
      why: { s: '鐵傳熱快,手的熱一下就被吸走。', f: '兩者溫度其實一樣,但鐵是良導體,快速把手的熱帶走,所以感覺特別冷。', en: 'They\'re actually the same temperature, but metal is a good conductor and quickly draws heat away from your hand, making it feel especially cold.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h11', q: { s: '哪一組全部都是絕熱體?', f: '下列哪一組材料都是熱的不良導體?' , en: 'Which group are all insulators?' }, o: ['木頭、塑膠、空氣', '鐵、銅、鋁', '銅、塑膠、鋁', '鐵、木頭、水'], oen: ['Wood, plastic, air', 'Iron, copper, aluminium', 'Copper, plastic, aluminium', 'Iron, wood, water'], a: 0,
      why: { s: '木頭、塑膠、空氣都不傳熱。', f: '絕熱體(不良導體):木頭、塑膠、保麗龍、羽毛、空氣;良導體:各種金屬。', en: 'Insulators (poor conductors): wood, plastic, styrofoam, feathers, air; good conductors: all kinds of metal.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h02', q: { s: '溼衣服曬乾,水去哪了?', f: '溼衣服曬乾後,水?' , en: 'When wet clothes dry in the air, where does the water go?' }, o: ['被衣服吃掉', '蒸發到空氣裡', '變成鹽', '流到地上'], oen: ['The clothes absorb it', 'It evaporates into the air', 'It turns into salt', 'It drips onto the ground'], a: 1,
      why: { s: '水變成水蒸氣飛走。', f: '水不用燒開也會慢慢蒸發,溫度越高、風越大、越乾燥,蒸發越快。', en: 'Water evaporates gradually even without boiling — the higher the temperature, the stronger the wind, and the drier the air, the faster it evaporates.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h12', q: { s: '微波爐加熱食物是靠?', f: '微波爐讓食物變熱的方式是?' , en: 'How does a microwave oven heat food?' }, o: ['讓食物裡的水振動發熱', '用熱空氣吹熱食物', '靠鍋子把熱傳進去', '爐子裡面有小火'], oen: ['It makes the water in the food vibrate and heat up', 'It blows hot air onto the food', 'The pot conducts heat in', 'There\'s a small flame inside'], a: 0,
      why: { s: '微波讓食物裡的水搖來搖去變熱。', f: '微波使食物中的水分子高速振動摩擦生熱,所以沒有水分的東西加不熱,金屬更不能放進去。', en: 'Microwaves make water molecules in the food vibrate rapidly, generating heat through friction — that\'s why anything without water won\'t heat up, and metal should never go inside.' } },
    { engine: 'quiz', sec: 20, pic: 'heat_h05', q: { s: '屋頂上黑黑的集熱板,不用電也不用瓦斯,水就變熱了,靠的是?', f: '屋頂上的集熱板不用電也不用瓦斯就能把水加熱,靠的是?' , en: 'Dark panels on the roof heat water without electricity or gas. What do they use?' }, o: ['雨水的溫度', '風的力量', '太陽的輻射熱', '屋頂的重量'], oen: ['The temperature of rain', 'The power of wind', 'The sun\'s radiant heat', 'The weight of the roof'], a: 2,
      why: { s: '太陽曬熱水。', f: '集熱板是深色的,吸收太陽輻射把水加熱,是乾淨的再生能源。', en: 'The dark-coloured collector panel absorbs solar radiation to heat the water — a clean, renewable energy source.' } }
,
    { t: '不鏽鋼茶匙放在熱茶裡,過一下子握著的地方也變燙了。', ten: 'A stainless steel teaspoon left in hot tea gets hot to hold after a while.', pic: 'heat_h01', b: 'cond',
      why: { s: '熱沿著金屬爬過來。',
             f: '傳導:物體直接接觸,熱由高溫端沿材料傳到低溫端。金屬是良導體,所以茶匙很快就燙手。', en: 'Conduction: objects in direct contact let heat travel from the hot end to the cool end along the material. Metal is a good conductor, so the spoon quickly gets hot.' } },
    { t: '掀開茶壺蓋,看到白色的水氣一直往上飄。', ten: 'Lifting the teapot lid, you see white mist drifting upward.', pic: 'heat_h02', b: 'conv',
      why: { s: '熱空氣會往上跑。',
             f: '對流:液體或氣體受熱後密度變小上升、冷的下沉,形成循環;燒開水時整壺水會滾也是同樣道理。', en: 'Convection: heated liquid or gas becomes less dense and rises while cooler parts sink, forming a circulation — this is also why a whole pot of water boils evenly.' } },
    { t: '站在炭火爐前面,還沒碰到就覺得臉熱熱的。', ten: 'Standing in front of a charcoal stove, your face feels warm before you even touch it.', pic: 'heat_h03', b: 'rad',
      why: { s: '沒碰到也會熱,那是輻射。',
             f: '輻射:以電磁波傳遞,不需要介質。「沒有接觸、也不靠空氣流動」就是判斷輻射的關鍵。', en: 'Radiation: heat travels as electromagnetic waves without needing a medium. \'No contact, and not carried by moving air\' is the key sign of radiation.' } },
    { t: '陶瓷茶杯的把手不燙手,可以直接拿。', ten: 'A ceramic teacup\'s handle doesn\'t get hot, so you can hold it directly.', pic: 'heat_h04', b: 'cond',
      why: { s: '陶瓷不容易把熱傳過來。',
             f: '陶瓷是熱的不良導體,傳導速率低,所以把手升溫慢;這正是茶具用陶瓷的原因之一。', en: 'Ceramic is a poor conductor, so heat spreads through it slowly, keeping the handle cool — one reason ceramic is used for tea sets.' } },
    { t: '太陽曬在茶園上,茶葉表面變得溫溫的。', ten: 'Sunlight falls on the tea garden and the leaves grow warm to the touch.', pic: 'heat_h05', b: 'rad',
      why: { s: '太陽的熱直接照過來。',
             f: '太陽與地球之間是真空,熱只能靠輻射傳遞 —— 這是輻射最經典的例子。', en: 'There\'s a vacuum between the sun and Earth, so heat can only travel by radiation — the classic example of this heat transfer method.' } },
    { t: '冷氣裝在房間的上面,整個房間才會涼。', ten: 'Air conditioners are installed high on the wall so the whole room gets cool.', pic: 'heat_h06', b: 'conv',
      why: { s: '冷空氣會往下沉。',
             f: '對流:冷空氣密度大會下沉、熱空氣上升,冷氣裝高處才能帶動全室循環;暖氣則相反要裝低處。', en: 'Convection: cold air is denser and sinks, while warm air rises, so an AC unit mounted high can drive circulation through the whole room; heaters work the opposite way and go low.' } },
    /* ★ v1.3.1 老師:原題「中間抽成真空」傳導與對流都是對的,單選題不能兩個答案 → 改問鍍銀內壁,唯一答案輻射 */
    { t: '保溫瓶的內壁鍍成銀色亮亮的,像鏡子一樣。', ten: 'The inside of a thermos is plated with a shiny, mirror-like silver coating.', pic: 'heat_h07', b: 'rad',
      why: { s: '亮亮的內壁把熱反射回去。',
             f: '輻射:鍍銀的鏡面會把熱輻射反射回瓶內。保溫瓶其實一次擋掉三種傳熱 —— 中間的真空層切斷傳導與對流(兩者都需要介質),鍍銀內壁再反射輻射。', en: 'Radiation: the silvered, mirror-like surface reflects heat radiation back inside. A thermos actually blocks all three types of heat transfer at once — the vacuum layer cuts off conduction and convection (both need a medium), and the silvered lining reflects radiation.' }, img: '保溫瓶.png' },
    { t: '用鐵鍋炒茶葉,鍋子燙,茶葉也跟著變熱。', ten: 'Stir-frying tea leaves in an iron pan, both the pan and the leaves get hot together.', pic: 'heat_h08', b: 'cond',
      why: { s: '鍋子碰到茶葉就把熱給它。',
             f: '傳導:炒菁工序靠鍋壁與茶葉直接接觸傳熱,溫度控制決定茶的香氣。', en: 'Conduction: the fixing step relies on direct contact between the pan and the leaves — temperature control shapes the tea\'s aroma.' } },
    { t: '冬天在貓空山上,看到遠處的燈火,但一點都感覺不到暖。', ten: 'Up on Maokong mountain in winter, you can see distant lights but feel no warmth from them at all.', pic: 'heat_h09', b: 'rad',
      why: { s: '太遠了,熱就散掉了。',
             f: '輻射強度隨距離平方遞減;能看到光不代表能接收到足夠熱量。', en: 'Radiation intensity falls off with the square of distance — seeing the light doesn\'t mean you\'re receiving enough heat from it.' } },
    { t: '茶湯倒進杯子後,上面的比較燙,下面的比較涼。', ten: 'After pouring tea into a cup, the top is hotter and the bottom is cooler.', pic: 'heat_h10', b: 'conv',
      why: { s: '燙的水浮在上面。',
             f: '對流:高溫液體密度較小浮於上層,形成溫度分層;所以品茶前要輕輕搖勻。', en: 'Convection: hotter liquid is less dense and floats to the top, creating temperature layers — that\'s why you should gently swirl tea before tasting it.' } },
    { t: '木頭桌墊放在茶壺下面,桌子就不會被燙壞。', ten: 'Putting a wooden coaster under the teapot keeps the table from getting damaged by the heat.', pic: 'heat_h11', b: 'cond',
      why: { s: '木頭不容易讓熱通過。',
             f: '木材導熱係數低,阻斷茶壺與桌面的傳導路徑;隔熱墊的功能就是製造一段「難傳導」的區域。', en: 'Wood has low thermal conductivity, blocking the conduction path between the teapot and the table — a heat mat works by creating a zone that resists conduction.' } },
    { t: '把手放在燈泡旁邊(沒有碰到),覺得熱熱的。', ten: 'Holding your hand near a light bulb (without touching it), it feels warm.', pic: 'heat_h12', b: 'rad',
      why: { s: '沒碰到也會熱。',
             f: '白熾燈泡約 90% 的電能以熱輻射形式散出;和炭火爐是同一原理。', en: 'About 90% of an incandescent bulb\'s electrical energy radiates out as heat — the same principle as a charcoal stove.' } },
    { t: "鐵湯匙放進熱湯,一下子握的地方就燙了。", ten: 'Putting an iron spoon into hot soup, the part you hold gets hot quickly.', b: 'cond',
      why: { s: "熱沿著金屬爬上來。", f: "傳導:金屬導熱快,熱從湯匙頭沿金屬傳到握柄。", en: 'Conduction: metal conducts heat fast, carrying it from the spoon\'s tip along the metal to the handle.' } },
    { t: "夏天赤腳走在沙灘上,腳底被燙到跳起來。", ten: 'Walking barefoot on the beach in summer, your feet get so hot you jump.', b: 'cond',
      why: { s: "腳碰到熱沙子,熱直接傳過來。", f: "傳導:腳底與熱沙直接接觸,熱由高溫沙傳到低溫的腳。", en: 'Conduction: your feet are in direct contact with the hot sand, and heat flows from the hot sand into your cooler feet.' } },
    { t: "把冰塊握在手心,手很快就冰冰的。", ten: 'Holding an ice cube in your palm, your hand quickly feels cold.', b: 'cond',
      why: { s: "手的熱傳給冰塊,手就變冷。", f: "傳導:熱由溫度高的手傳向溫度低的冰塊,手因失去熱而覺得冷。", en: 'Conduction: heat flows from your warmer hand into the colder ice, and your hand feels cold because it\'s losing heat.' } },
    { t: "熨斗壓在衣服上,皺皺的地方就被燙平了。", ten: 'Pressing an iron onto clothes smooths out the wrinkles.', b: 'cond',
      why: { s: "熨斗直接碰到布,把熱傳過去。", f: "傳導:熨斗底板與布料接觸,熱直接傳入纖維使其軟化。", en: 'Conduction: the iron\'s hot plate touches the fabric directly, and the heat softens the fibres.' } },
    { t: "鍋鏟的把手是木頭做的,炒菜時握著不會燙。", ten: 'A spatula\'s handle is made of wood, so it doesn\'t get hot while cooking.', b: 'cond',
      why: { s: "木頭傳熱慢,所以不燙手。", f: "傳導:木材是不良導體,熱很難沿著它傳到手上。", en: 'Conduction: wood is a poor conductor, so heat has trouble travelling along it to your hand.' } },
    { t: "冬天摸公園的金屬欄杆好冰,摸木頭椅子卻沒那麼冷。", ten: 'In winter, a metal park railing feels much colder to the touch than a wooden bench.', b: 'cond',
      why: { s: "金屬把手的熱帶走得比較快。", f: "傳導:兩者溫度其實一樣,但金屬導熱快,快速帶走手的熱量所以感覺更冷。", en: 'Conduction: they\'re actually the same temperature, but metal conducts heat away from your hand much faster, making it feel colder.' } },
    { t: "熱氣球裡的空氣被加熱後,整顆氣球就飄起來了。", ten: 'The air inside a hot air balloon heats up and the whole balloon lifts off.', b: 'conv',
      why: { s: "熱空氣比較輕會往上升。", f: "對流:空氣受熱膨脹、密度變小而上升,帶著氣球一起升空。", en: 'Convection: heated air expands and becomes less dense, so it rises, lifting the balloon along with it.' } },
    { t: "煮火鍋時,鍋底的湯先熱,整鍋湯慢慢翻滾起來。", ten: 'Cooking hot pot, the soup at the bottom heats first, and the whole pot slowly starts to bubble.', b: 'conv',
      why: { s: "下面熱的湯往上跑、上面冷的往下沉。", f: "對流:鍋底加熱的湯上升、表面較冷的湯下沉,形成循環把整鍋煮熱。", en: 'Convection: hot soup at the bottom rises while cooler soup on top sinks, forming a circulation that heats the whole pot.' } },
    { t: "開電風扇吹,雖然溫度沒變,但覺得涼多了。", ten: 'Turning on a fan doesn\'t change the temperature, but it feels much cooler.', b: 'conv',
      why: { s: "風把身邊的熱空氣吹走。", f: "對流(強制對流):風扇加速空氣流動,帶走皮膚附近的熱空氣與汗水。", en: 'Convection (forced convection): the fan speeds up air movement, carrying away the warm air and sweat near your skin.' } },
    { t: "煙從煙囪一直往上飄,不會往下掉。", ten: 'Smoke from a chimney always drifts upward, never downward.', b: 'conv',
      why: { s: "熱的煙往上升。", f: "對流:燃燒產生的熱氣體密度小,自然上升。", en: 'Convection: hot combustion gases are less dense, so they naturally rise.' } },
    { t: "打開冰箱門,感覺冷氣是往腳邊流下來的。", ten: 'Opening the fridge door, you can feel the cold air flowing down toward your feet.', b: 'conv',
      why: { s: "冷空氣重,會往下沉。", f: "對流:冰箱內的冷空氣密度大,開門時沿著下方流出來。", en: 'Convection: the cold air inside the fridge is denser, so it flows out along the bottom when the door opens.' } },
    { t: "洗熱水澡時,浴室天花板附近最熱、地面附近比較涼。", ten: 'Taking a hot shower, the area near the bathroom ceiling feels hottest, while it\'s cooler near the floor.', b: 'conv',
      why: { s: "熱的水蒸氣都跑到上面去了。", f: "對流:熱空氣與水蒸氣上升聚集在上方,形成上熱下冷的分層。", en: 'Convection: hot air and steam rise and gather near the top, creating a layer that\'s hot above and cool below.' } },
    { t: "把被子拿到陽台曬一曬,收回來時暖呼呼的。", ten: 'Airing a quilt out on the balcony, it feels warm when you bring it back in.', b: 'rad',
      why: { s: "太陽的熱直接照進被子。", f: "輻射:太陽的熱以電磁波傳到被子,不需要接觸也不需要空氣流動。", en: 'Radiation: the sun\'s heat reaches the quilt as electromagnetic waves, with no need for contact or moving air.' } },
    { t: "坐在電暖爐前面,面對暖爐的那一側身體比較熱。", ten: 'Sitting in front of an electric heater, the side facing the heater feels warmer.', b: 'rad',
      why: { s: "暖爐的熱直接照到身上。", f: "輻射:電暖爐的紅光就是熱輻射,照到哪裡哪裡就熱,背面照不到就比較涼。", en: 'Radiation: the red glow of an electric heater is heat radiation — wherever it shines feels warm, while the side facing away stays cooler.' } },
    { t: "屋頂的太陽能板在大晴天發電最多。", ten: 'Rooftop solar panels generate the most power on a bright sunny day.', b: 'rad',
      why: { s: "太陽的能量照到板子上。", f: "輻射:太陽的光與熱穿過真空與大氣照到太陽能板,被轉成電。", en: 'Radiation: the sun\'s light and heat cross the vacuum of space and the atmosphere to reach the panel, where it\'s converted into electricity.' } },
    { t: "手伸到營火旁邊(沒有碰到火),就覺得手掌熱熱的。", ten: 'Holding your hand near a campfire (without touching the flames), your palm feels warm.', b: 'rad',
      why: { s: "沒碰到火也會熱,是輻射。", f: "輻射:火焰發出的紅外線直接讓手變熱,與空氣流動無關。", en: 'Radiation: infrared light given off by the flames warms your hand directly, with no connection to moving air.' } },
    { t: "夏天穿黑色衣服比穿白色衣服更熱。", ten: 'Wearing black in summer feels hotter than wearing white.', b: 'rad',
      why: { s: "黑色會吸收更多太陽的熱。", f: "輻射:深色表面吸收較多太陽輻射,淺色會反射掉大部分。", en: 'Radiation: darker surfaces absorb more solar radiation, while lighter surfaces reflect most of it away.' } },
    { t: "汽車前擋風玻璃放銀色遮陽板,車內就比較不會那麼熱。", ten: 'Putting a silver sunshade on a car\'s windshield keeps the inside from getting as hot.', b: 'rad',
      why: { s: "銀色板把太陽光反射回去。", f: "輻射:銀色表面反射大部分太陽輻射,減少進入車內的熱。", en: 'Radiation: the silver surface reflects most of the solar radiation, reducing the heat that enters the car.' } },
    { t: "平底鍋放在瓦斯爐上,鍋子整個都熱了,連鍋邊也是。", ten: 'Placing a frying pan on a gas stove heats the whole pan, even the rim.', b: 'cond',
      why: { s: "熱在鍋子的金屬裡傳開。", f: "傳導:鍋底受熱後,熱沿金屬傳到整個鍋身。", en: 'Conduction: once the base is heated, the heat spreads through the metal to the entire pan.' } },
    { t: "冬天把暖暖包握在手裡,手就暖了。", ten: 'Holding a hand warmer in winter warms your hands right up.', b: 'cond',
      why: { s: "暖暖包碰到手,熱直接傳過來。", f: "傳導:暖暖包與手掌接觸,熱由高溫的包傳到手。", en: 'Conduction: the hand warmer touches your palm directly, and heat flows straight from the warm packet into your hand.' } },
    { t: "鍋子上蓋著蓋子,蒸氣在蓋子內側凝成水珠往下滴。", ten: 'With a lid on the pot, steam condenses into water droplets on the underside and drips down.', b: 'conv',
      why: { s: "熱蒸氣往上跑碰到蓋子。", f: "對流:水蒸氣上升碰到較冷的鍋蓋凝結,是熱氣體上升的證據。", en: 'Convection: rising steam meets the cooler lid and condenses — evidence of hot gas rising.' } },
    { t: "老鷹不用拍翅膀,靠著上升的熱氣流在天上盤旋。", ten: 'An eagle circles in the sky without flapping its wings, riding a rising current of warm air.', b: 'conv',
      why: { s: "熱空氣上升把老鷹托起來。", f: "對流:地面受熱後熱空氣上升形成上升氣流,老鷹借力滑翔。", en: 'Convection: sun-warmed ground heats the air above it, creating a rising air current the eagle glides on.' } },
    { t: "鐵匠把鐵燒到紅通通,站在旁邊就覺得臉很熱。", ten: 'A blacksmith heats iron until it glows red, and standing nearby you can feel your face grow hot.', b: 'rad',
      why: { s: "燒紅的鐵放出熱輻射。", f: "輻射:高溫物體發出大量紅外線,不必接觸就能感覺到熱。", en: 'Radiation: a very hot object gives off a lot of infrared light, letting you feel the heat without any contact.' } },
    { t: "在雪地裡曬太陽,穿黑衣服的人比穿白衣服的先覺得暖。", ten: 'Sunbathing on snow, someone wearing black feels warm sooner than someone wearing white.', b: 'rad',
      why: { s: "黑色吸熱快。", f: "輻射:深色吸收太陽輻射多,淺色反射多,所以夏天穿淺色比較涼。", en: 'Radiation: darker colours absorb more solar radiation while lighter colours reflect more of it — which is also why light colours feel cooler in summer.' } },
    /* ★ v1.9.7(老師裁定丁)一・六上自然第二單元「熱」課堂複習 50 題混入 */
    { cr: '6a2', engine: 'quiz', sec: 20, pic: 'weather_w08.png', q: { s: '溫度計中的液體受熱時,液柱會怎麼變化?', f: '溫度計中的液體受熱時，液柱會怎麼變化？' , en: 'When the liquid in a thermometer is heated, how does the liquid column change?' }, o: ['上升', '下降', '完全不動', '消失不見'], oen: ['Rises', 'Falls', 'Doesn\'t move at all', 'Disappears'], a: 0, why: { s: '答案是「上升」。', f: '正確答案是「上升」。', en: 'The answer is \'Rises\'.' } }   /* 複習#3551 */,
    { cr: '6a2', engine: 'quiz', sec: 20, pic: 'weather_w08.png', q: { s: '溫度計是利用液體的什麼性質製成的?', f: '溫度計是利用液體的什麼性質製成的？' , en: 'What property of liquid does a thermometer make use of?' }, o: ['熱脹冷縮', '導電性', '磁性', '溶解性'], oen: ['Thermal expansion and contraction', 'Electrical conductivity', 'Magnetism', 'Solubility'], a: 0, why: { s: '答案是「熱脹冷縮」。', f: '正確答案是「熱脹冷縮」。', en: 'The answer is \'Thermal expansion and contraction\'.' } }   /* 複習#3552 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '在裝水的燒瓶上插一根細管並加熱,細管中的水面會怎麼樣?', f: '在裝水的燒瓶上插一根細管並加熱，細管中的水面會怎麼樣？' , en: 'A flask of water has a thin tube inserted and is heated — what happens to the water level in the tube?' }, o: ['上升', '下降到瓶底', '先變成冰', '完全不變'], oen: ['It rises', 'It drops to the bottom of the flask', 'It turns to ice first', 'It doesn\'t change at all'], a: 0, why: { s: '答案是「上升」。', f: '正確答案是「上升」。', en: 'The answer is \'It rises\'.' } }   /* 複習#3553 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '哪一個「不是」熱脹冷縮造成的現象?', f: '下列何者「不是」熱脹冷縮造成的現象？' , en: 'Which of these is NOT caused by thermal expansion and contraction?' }, o: ['溫度計的液柱上升', '鐵軌之間要留伸縮縫', '凹陷的乒乓球泡熱水後恢復', '磁鐵吸住鐵釘'], oen: ['A thermometer\'s liquid column rising', 'Gaps left between railway tracks', 'A dented ping-pong ball popping back out in hot water', 'A magnet picking up an iron nail'], a: 3, why: { s: '答案是「磁鐵吸住鐵釘」。', f: '正確答案是「磁鐵吸住鐵釘」。', en: 'The answer is \'A magnet picking up an iron nail\'.' } }   /* 複習#3554 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '空氣受熱之後,體積會怎麼變化?', f: '空氣受熱之後，體積會怎麼變化？' , en: 'What happens to air\'s volume when it\'s heated?' }, o: ['變大', '變小', '完全不變', '直接變成液體'], oen: ['It grows bigger', 'It shrinks', 'It stays exactly the same', 'It turns straight into liquid'], a: 0, why: { s: '答案是「變大」。', f: '正確答案是「變大」。', en: 'The answer is \'It grows bigger\'.' } }   /* 複習#3555 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '在空瓶口套上氣球,再把瓶子泡進熱水中,氣球會怎麼樣?', f: '在空瓶口套上氣球，再把瓶子泡進熱水中，氣球會怎麼樣？' , en: 'A balloon is stretched over an empty bottle\'s mouth, and the bottle is placed in hot water — what happens to the balloon?' }, o: ['凹陷進瓶子裡', '立刻破掉', '鼓起來', '完全沒有變化'], oen: ['It caves into the bottle', 'It bursts immediately', 'It puffs up', 'Nothing changes at all'], a: 2, why: { s: '答案是「鼓起來」。', f: '正確答案是「鼓起來」。', en: 'The answer is \'It puffs up\'.' } }   /* 複習#3556 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '在空瓶口套上氣球,再把瓶子放進冰水中,氣球會怎麼樣?', f: '在空瓶口套上氣球，再把瓶子放進冰水中，氣球會怎麼樣？' , en: 'A balloon is stretched over an empty bottle\'s mouth, and the bottle is placed in ice water — what happens to the balloon?' }, o: ['鼓得更大', '飛走', '變成水', '往瓶子裡凹陷'], oen: ['It puffs up even more', 'It flies away', 'It turns into water', 'It caves into the bottle'], a: 3, why: { s: '答案是「往瓶子裡凹陷」。', f: '正確答案是「往瓶子裡凹陷」。', en: 'The answer is \'It caves into the bottle\'.' } }   /* 複習#3557 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '「銅球與銅環」實驗中,把原本剛好能通過銅環的銅球加熱後,會發現什麼?', f: '「銅球與銅環」實驗中，把原本剛好能通過銅環的銅球加熱後，會發現什麼？' , en: 'In the \'copper ball and ring\' experiment, a copper ball that used to just fit through a ring is heated — what happens?' }, o: ['銅球明顯變小', '銅球通不過銅環了', '銅環直接消失', '銅球變成液體'], oen: ['The ball clearly shrinks', 'The ball no longer fits through the ring', 'The ring disappears completely', 'The ball turns into liquid'], a: 1, why: { s: '答案是「銅球通不過銅環了」。', f: '正確答案是「銅球通不過銅環了」。', en: 'The answer is \'The ball no longer fits through the ring\'.' } }   /* 複習#3558 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '銅球與銅環的實驗主要說明了什麼?', f: '銅球與銅環的實驗主要說明了什麼？' , en: 'What does the copper ball and ring experiment mainly demonstrate?' }, o: ['固體的體積永遠不會改變', '銅可以導電', '固體也有熱脹冷縮的現象', '金屬都有磁性'], oen: ['A solid\'s volume never changes', 'Copper conducts electricity', 'Solids also expand and contract with temperature', 'All metals are magnetic'], a: 2, why: { s: '答案是「固體也有熱脹冷縮的現象」。', f: '正確答案是「固體也有熱脹冷縮的現象」。', en: 'The answer is \'Solids also expand and contract with temperature\'.' } }   /* 複習#3559 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '固體、液體、氣體三者當中,受熱後體積變化最明顯的是哪一種?', f: '固體、液體、氣體三者當中，受熱後體積變化最明顯的是哪一種？' , en: 'Among solids, liquids, and gases, which shows the most noticeable volume change when heated?' }, o: ['氣體', '液體', '固體', '三者完全一樣'], oen: ['Gas', 'Liquid', 'Solid', 'All three are the same'], a: 0, why: { s: '答案是「氣體」。', f: '正確答案是「氣體」。', en: 'The answer is \'Gas\'.' } }   /* 複習#3560 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '鐵軌之間要留下一小段縫隙,是為了什麼?', f: '鐵軌之間要留下一小段縫隙，主要是為了什麼？' , en: 'Why are small gaps left between railway tracks?' }, o: ['方便排掉雨水', '減少行車噪音', '節省鋼鐵材料', '讓鐵軌受熱膨脹時有伸展的空間'], oen: ['To let rainwater drain away', 'To reduce train noise', 'To save on steel', 'To leave room for the rails to expand when heated'], a: 3, why: { s: '答案是「讓鐵軌受熱膨脹時有伸展的空間」。', f: '正確答案是「讓鐵軌受熱膨脹時有伸展的空間」。', en: 'The answer is \'To leave room for the rails to expand when heated\'.' } }   /* 複習#3561 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '夏天時電線看起來比冬天下垂,原因是什麼?', f: '夏天時電線看起來比冬天下垂，原因是什麼？' , en: 'Why do power lines appear to sag more in summer than in winter?' }, o: ['鳥停在上面把它拉長', '電流變大把它壓下來', '電線受熱膨脹而變長', '電線吸水變重'], oen: ['Birds perch on them and stretch them out', 'More current flowing weighs them down', 'The wires expand and lengthen when heated', 'The wires absorb water and get heavier'], a: 2, why: { s: '答案是「電線受熱膨脹而變長」。', f: '正確答案是「電線受熱膨脹而變長」。', en: 'The answer is \'The wires expand and lengthen when heated\'.' } }   /* 複習#3562 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '玻璃瓶的金屬蓋轉不開時,用熱水沖瓶蓋會比較好開,原理是什麼?', f: '玻璃瓶的金屬蓋轉不開時，用熱水沖瓶蓋會比較好開，原理是什麼？' , en: 'Why does running hot water over a stuck metal bottle cap make it easier to open?' }, o: ['金屬瓶蓋受熱膨脹而變鬆', '熱水把瓶蓋融化了', '熱水增加了摩擦力', '熱水讓玻璃瓶變小'], oen: ['The metal cap expands and loosens from the heat', 'The hot water melts the cap', 'The hot water increases friction', 'The hot water shrinks the glass bottle'], a: 0, why: { s: '答案是「金屬瓶蓋受熱膨脹而變鬆」。', f: '正確答案是「金屬瓶蓋受熱膨脹而變鬆」。', en: 'The answer is \'The metal cap expands and loosens from the heat\'.' } }   /* 複習#3563 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '凹陷的乒乓球泡進熱水後會恢復原狀,是因為什麼?', f: '凹陷的乒乓球泡進熱水後會恢復原狀，是因為什麼？' , en: 'Why does a dented ping-pong ball pop back into shape in hot water?' }, o: ['熱水把球撐開', '塑膠被融化了', '球內的空氣受熱膨脹把凹陷撐開', '球把熱水吸了進去'], oen: ['The hot water pushes the ball open', 'The plastic melts', 'The air inside expands from the heat and pushes the dent out', 'The ball absorbs the hot water'], a: 2, why: { s: '答案是「球內的空氣受熱膨脹把凹陷撐開」。', f: '正確答案是「球內的空氣受熱膨脹把凹陷撐開」。', en: 'The answer is \'The air inside expands from the heat and pushes the dent out\'.' } }   /* 複習#3564 */,
    { cr: '6a2', engine: 'quiz', sec: 20, pic: 'weather_w08.png', q: { s: '把溫度計放進冰水中,液柱下降是因為液體有什麼變化?', f: '把溫度計放進冰水中，液柱下降是因為液體有什麼變化？' , en: 'A thermometer is placed in ice water and the liquid column drops — what change happened to the liquid?' }, o: ['遇冷收縮', '蒸發不見', '結成冰塊', '變得比較重'], oen: ['It contracted from the cold', 'It evaporated away', 'It froze solid', 'It became heavier'], a: 0, why: { s: '答案是「遇冷收縮」。', f: '正確答案是「遇冷收縮」。', en: 'The answer is \'It contracted from the cold\'.' } }   /* 複習#3565 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '使用酒精燈加熱時,正確的做法是什麼?', f: '使用酒精燈加熱時，正確的做法是什麼？' , en: 'What is the correct way to heat something with an alcohol lamp?' }, o: ['用燈帽蓋熄，不可以用嘴吹', '用嘴吹熄比較快', '直接用手捏熄', '直接潑水熄滅'], oen: ['Cover it with the cap to put it out, never blow it out', 'Blowing it out is faster', 'Pinch it out directly with your hand', 'Pour water on it to put it out'], a: 0, why: { s: '答案是「用燈帽蓋熄，不可以用嘴吹」。', f: '正確答案是「用燈帽蓋熄，不可以用嘴吹」。', en: 'The answer is \'Cover it with the cap to put it out, never blow it out\'.' } }   /* 複習#3566 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '進行加熱實驗時,最重要的安全原則是什麼?', f: '進行加熱實驗時，最重要的安全原則是什麼？' , en: 'What is the most important safety rule when doing a heating experiment?' }, o: ['動作越快越好', '身體靠得越近越好', '直接用手拿剛加熱過的器材', '依照步驟操作並做好防護'], oen: ['The faster your movements, the better', 'Get your body as close as possible', 'Pick up just-heated equipment with your bare hands', 'Follow the steps and use proper protection'], a: 3, why: { s: '答案是「依照步驟操作並做好防護」。', f: '正確答案是「依照步驟操作並做好防護」。', en: 'The answer is \'Follow the steps and use proper protection\'.' } }   /* 複習#3567 */,
    { cr: '6a2', engine: 'quiz', sec: 20, pic: 'heat_h01.png', q: { s: '熱會從哪裡傳到哪裡?', f: '熱會從哪裡傳到哪裡？' , en: 'Which direction does heat travel?' }, o: ['從低溫處傳到高溫處', '從高溫處傳到低溫處', '只在同溫度的物體間傳遞', '完全不會移動'], oen: ['From cold areas to hot areas', 'From hot areas to cold areas', 'Only between objects of the same temperature', 'It doesn\'t move at all'], a: 1, why: { s: '答案是「從高溫處傳到低溫處」。', f: '正確答案是「從高溫處傳到低溫處」。', en: 'The answer is \'From hot areas to cold areas\'.' } }   /* 複習#3568 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '熱沿著物體,由高溫處一路傳到低溫處的傳播方式稱為什麼?', f: '熱沿著物體，由高溫處一路傳到低溫處的傳播方式稱為什麼？' , en: 'What is it called when heat travels along an object from a hot area all the way to a cold area?' }, o: ['對流', '輻射', '蒸發', '傳導'], oen: ['Convection', 'Radiation', 'Evaporation', 'Conduction'], a: 3, why: { s: '答案是「傳導」。', f: '正確答案是「傳導」。', en: 'The answer is \'Conduction\'.' } }   /* 複習#3569 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '哪一種材料最容易傳導熱?', f: '下列哪一種材料最容易傳導熱？' , en: 'Which material conducts heat most easily?' }, o: ['木頭', '鐵', '塑膠', '棉布'], oen: ['Wood', 'Iron', 'Plastic', 'Cotton fabric'], a: 1, why: { s: '答案是「鐵」。', f: '正確答案是「鐵」。', en: 'The answer is \'Iron\'.' } }   /* 複習#3570 */,
    { cr: '6a2', engine: 'quiz', sec: 20, pic: 'heat_h04.png', q: { s: '茶壺的壺身常用金屬,握把卻用塑膠或木頭,主要原因是什麼?', f: '茶壺的壺身常用金屬，握把卻用塑膠或木頭，主要原因是什麼？' , en: 'A teapot\'s body is often metal, but the handle is plastic or wood — why?' }, o: ['塑膠和木頭比較貴', '金屬不能做成握把', '木頭比較重比較穩', '塑膠、木頭不容易傳熱，拿起來不燙手'], oen: ['Plastic and wood are more expensive', 'Metal can\'t be shaped into a handle', 'Wood is heavier and more stable', 'Plastic and wood conduct heat poorly, so they stay cool to hold'], a: 3, why: { s: '答案是「塑膠、木頭不容易傳熱，拿起來不燙手」。', f: '正確答案是「塑膠、木頭不容易傳熱，拿起來不燙手」。', en: 'The answer is \'Plastic and wood conduct heat poorly, so they stay cool to hold\'.' } }   /* 複習#3571 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '在鐵棒上等距離黏幾顆蠟燭,再加熱鐵棒的一端,蠟燭掉落的順序會是什麼?', f: '在鐵棒上等距離黏幾顆蠟燭，再加熱鐵棒的一端，蠟燭掉落的順序會是什麼？' , en: 'Candles are stuck at equal spacing along an iron rod, and one end is heated — in what order do they fall?' }, o: ['從最遠的一端先掉落', '全部同時掉落', '從靠近熱源的一端往遠處依序掉落', '完全不會掉落'], oen: ['The farthest one falls first', 'They all fall at the same time', 'They fall one by one starting from the end nearest the heat', 'None of them fall at all'], a: 2, why: { s: '答案是「從靠近熱源的一端往遠處依序掉落」。', f: '正確答案是「從靠近熱源的一端往遠處依序掉落」。', en: 'The answer is \'They fall one by one starting from the end nearest the heat\'.' } }   /* 複習#3572 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '液體或氣體受熱後上升、較冷的部分下降而循環流動,這種傳熱方式稱為什麼?', f: '液體或氣體受熱後上升、較冷的部分下降而循環流動，這種傳熱方式稱為什麼？' , en: 'What is it called when heated liquid or gas rises while the cooler part sinks, creating a circulation?' }, o: ['傳導', '對流', '輻射', '凝結'], oen: ['Conduction', 'Convection', 'Radiation', 'Condensation'], a: 1, why: { s: '答案是「對流」。', f: '正確答案是「對流」。', en: 'The answer is \'Convection\'.' } }   /* 複習#3573 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '加熱水槽底部時,水的流動情形是什麼?', f: '加熱水槽底部時，水的流動情形是什麼？' , en: 'When you heat the bottom of a water tank, how does the water flow?' }, o: ['熱水上升、冷水下降', '熱水下降、冷水上升', '水完全不流動', '水立刻結成冰'], oen: ['Hot water rises, cold water sinks', 'Hot water sinks, cold water rises', 'The water doesn\'t flow at all', 'The water freezes instantly'], a: 0, why: { s: '答案是「熱水上升、冷水下降」。', f: '正確答案是「熱水上升、冷水下降」。', en: 'The answer is \'Hot water rises, cold water sinks\'.' } }   /* 複習#3574 */,
    { cr: '6a2', engine: 'quiz', sec: 20, pic: 'heat_h06.png', q: { s: '冷氣機安裝在房間的高處,主要原因是什麼?', f: '冷氣機通常安裝在房間的高處，主要原因是什麼？' , en: 'Why are air conditioners installed high up in a room?' }, o: ['高處看起來比較美觀', '冷空氣會下沉，可以帶動全室的對流', '冷空氣會往上升', '因為插座都裝在高處'], oen: ['It just looks nicer up high', 'Cold air sinks, driving convection through the whole room', 'Cold air rises upward', 'That\'s just where the outlets happen to be'], a: 1, why: { s: '答案是「冷空氣會下沉，可以帶動全室的對流」。', f: '正確答案是「冷空氣會下沉，可以帶動全室的對流」。', en: 'The answer is \'Cold air sinks, driving convection through the whole room\'.' } }   /* 複習#3575 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '電暖器適合放在房間的低處,主要原因是什麼?', f: '電暖器適合放在房間的低處，主要原因是什麼？' , en: 'Why is an electric heater best placed low in a room?' }, o: ['熱空氣會往下沉', '低處比較不會被碰到', '低處比較省電', '熱空氣會上升，可以帶動全室變暖'], oen: ['Hot air sinks downward', 'It\'s less likely to get bumped down there', 'It saves more electricity down there', 'Hot air rises, driving warmth through the whole room'], a: 3, why: { s: '答案是「熱空氣會上升，可以帶動全室變暖」。', f: '正確答案是「熱空氣會上升，可以帶動全室變暖」。', en: 'The answer is \'Hot air rises, driving warmth through the whole room\'.' } }   /* 複習#3576 */,
    { cr: '6a2', engine: 'quiz', sec: 20, pic: 'heat_h12.png', q: { s: '不需要任何物質當作媒介就能傳遞熱的方式是什麼?', f: '不需要任何物質當作媒介就能傳遞熱的方式是什麼？' , en: 'Which way of transferring heat needs no medium at all?' }, o: ['傳導', '對流', '輻射', '蒸發'], oen: ['Conduction', 'Convection', 'Radiation', 'Evaporation'], a: 2, why: { s: '答案是「輻射」。', f: '正確答案是「輻射」。', en: 'The answer is \'Radiation\'.' } }   /* 複習#3577 */,
    { cr: '6a2', engine: 'quiz', sec: 20, pic: 'heat_h05.png', q: { s: '太陽的熱能夠穿過幾乎沒有空氣的太空到達地球,靠的是哪一種傳熱方式?', f: '太陽的熱能夠穿過幾乎沒有空氣的太空到達地球，靠的是哪一種傳熱方式？' , en: 'The sun\'s heat crosses the near-vacuum of space to reach Earth — by which method?' }, o: ['傳導', '對流', '燃燒', '輻射'], oen: ['Conduction', 'Convection', 'Combustion', 'Radiation'], a: 3, why: { s: '答案是「輻射」。', f: '正確答案是「輻射」。', en: 'The answer is \'Radiation\'.' } }   /* 複習#3578 */,
    { cr: '6a2', engine: 'quiz', sec: 20, pic: 'heat_h03.png', q: { s: '站在營火旁邊感覺到臉部發熱,是哪一種傳熱方式?', f: '站在營火旁邊感覺到臉部發熱，主要是哪一種傳熱方式？' , en: 'Feeling your face grow warm standing near a campfire — which kind of heat transfer is this?' }, o: ['傳導', '輻射', '對流', '蒸發'], oen: ['Conduction', 'Radiation', 'Convection', 'Evaporation'], a: 1, why: { s: '答案是「輻射」。', f: '正確答案是「輻射」。', en: 'The answer is \'Radiation\'.' } }   /* 複習#3579 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '哪一個是「傳導」的例子?', f: '下列何者是「傳導」的例子？' , en: 'Which of these is an example of \'conduction\'?' }, o: ['湯匙放在熱湯中，握柄漸漸變熱', '在太陽底下曬得發熱', '熱氣球受熱上升', '微波爐加熱食物'], oen: ['A spoon left in hot soup gradually heats up at the handle', 'Getting hot from standing in the sun', 'A hot air balloon rising when heated', 'A microwave heating food'], a: 0, why: { s: '答案是「湯匙放在熱湯中，握柄漸漸變熱」。', f: '正確答案是「湯匙放在熱湯中，握柄漸漸變熱」。', en: 'The answer is \'A spoon left in hot soup gradually heats up at the handle\'.' } }   /* 複習#3580 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '熱的傳播方式共有哪三種?', f: '熱的傳播方式共有哪三種？' , en: 'What are the three ways heat travels?' }, o: ['傳導、蒸發、凝結', '對流、燃燒、溶解', '傳導、對流、輻射', '輻射、磁力、電流'], oen: ['Conduction, evaporation, condensation', 'Convection, combustion, dissolving', 'Conduction, convection, radiation', 'Radiation, magnetism, electric current'], a: 2, why: { s: '答案是「傳導、對流、輻射」。', f: '正確答案是「傳導、對流、輻射」。', en: 'The answer is \'Conduction, convection, radiation\'.' } }   /* 複習#3581 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '冬天摸鐵欄杆會比摸木頭欄杆更覺得冰冷,主要原因是什麼?', f: '冬天摸鐵欄杆會比摸木頭欄杆更覺得冰冷，主要原因是什麼？' , en: 'Why does a metal railing feel colder to the touch in winter than a wooden one?' }, o: ['鐵的溫度比木頭低很多', '木頭本身會發熱', '鐵比較容易把手上的熱傳走', '鐵會吸收空氣中的水'], oen: ['Metal\'s temperature is much lower than wood\'s', 'Wood generates its own heat', 'Metal carries heat away from your hand more easily', 'Metal absorbs moisture from the air'], a: 2, why: { s: '答案是「鐵比較容易把手上的熱傳走」。', f: '正確答案是「鐵比較容易把手上的熱傳走」。', en: 'The answer is \'Metal carries heat away from your hand more easily\'.' } }   /* 複習#3582 */,
    { cr: '6a2', engine: 'quiz', sec: 20, pic: 'heat_h07.png', q: { s: '保溫瓶能夠長時間保溫,是因為它做了什麼?', f: '保溫瓶能夠長時間保溫，主要是因為它做了什麼？' , en: 'How does a thermos manage to keep things at temperature for so long?' }, o: ['瓶子本身會自動加熱', '同時減少熱的傳導、對流與輻射', '瓶內會產生電流', '瓶內裝了強力磁鐵'], oen: ['The bottle heats itself automatically', 'It reduces conduction, convection, and radiation all at once', 'It generates an electric current inside', 'It has a strong magnet inside'], a: 1, why: { s: '答案是「同時減少熱的傳導、對流與輻射」。', f: '正確答案是「同時減少熱的傳導、對流與輻射」。', en: 'The answer is \'It reduces conduction, convection, and radiation all at once\'.' } }   /* 複習#3583 */,
    { cr: '6a2', engine: 'quiz', sec: 20, pic: 'heat_h07.png', q: { s: '保溫瓶的內壁常鍍成亮亮的銀色,主要目的是什麼?', f: '保溫瓶的內壁常鍍成亮亮的銀色，主要目的是什麼？' , en: 'Why is the inside of a thermos often plated with shiny silver?' }, o: ['讓瓶子看起來漂亮', '反射輻射熱，減少熱散失', '增加瓶子的重量', '幫助瓶子導電'], oen: ['It just makes the bottle look nicer', 'To reflect radiant heat and reduce heat loss', 'To make the bottle heavier', 'To help the bottle conduct electricity'], a: 1, why: { s: '答案是「反射輻射熱，減少熱散失」。', f: '正確答案是「反射輻射熱，減少熱散失」。', en: 'The answer is \'To reflect radiant heat and reduce heat loss\'.' } }   /* 複習#3584 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '哪一種材料最適合用來保溫?', f: '下列哪一種材料最適合用來保溫？' , en: 'Which material is best suited for insulation?' }, o: ['鐵片', '發泡塑膠', '銅板', '鋁棒'], oen: ['Iron sheet', 'Foam plastic', 'Copper plate', 'Aluminium rod'], a: 1, why: { s: '答案是「發泡塑膠」。', f: '正確答案是「發泡塑膠」。', en: 'The answer is \'Foam plastic\'.' } }   /* 複習#3585 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '冬天穿羽絨衣很保暖,主要原因是什麼?', f: '冬天穿羽絨衣很保暖，主要原因是什麼？' , en: 'Why is a down jacket so warm in winter?' }, o: ['羽絨本身會發熱', '羽絨之間的空氣不容易傳熱', '羽絨很重可以壓住熱', '羽絨會反射陽光'], oen: ['The down itself generates heat', 'The air trapped between the down doesn\'t conduct heat easily', 'The down is heavy enough to trap heat', 'The down reflects sunlight'], a: 1, why: { s: '答案是「羽絨之間的空氣不容易傳熱」。', f: '正確答案是「羽絨之間的空氣不容易傳熱」。', en: 'The answer is \'The air trapped between the down doesn\'t conduct heat easily\'.' } }   /* 複習#3586 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '把熱食用鋁箔紙包起來,主要目的是什麼?', f: '把熱食用鋁箔紙包起來，主要目的是什麼？' , en: 'Why wrap hot food in aluminium foil?' }, o: ['讓食物快速變冷', '增加食物的熱量', '減少熱散失，讓食物保溫', '幫助食物發酵'], oen: ['To make the food cool down fast', 'To add more heat to the food', 'To reduce heat loss and keep the food warm', 'To help the food ferment'], a: 2, why: { s: '答案是「減少熱散失，讓食物保溫」。', f: '正確答案是「減少熱散失，讓食物保溫」。', en: 'The answer is \'To reduce heat loss and keep the food warm\'.' } }   /* 複習#3587 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '電腦和機車引擎上有許多薄片狀的散熱片,其設計原理是什麼?', f: '電腦和機車引擎上有許多薄片狀的散熱片，其設計原理是什麼？' , en: 'What\'s the design principle behind the thin cooling fins on computers and motorcycle engines?' }, o: ['增加機器的重量', '增加與空氣接觸的表面積，加快散熱', '讓外觀比較好看', '阻擋灰塵進入'], oen: ['To make the machine heavier', 'To increase surface area in contact with air, speeding up heat loss', 'To make it look nicer', 'To keep dust from getting in'], a: 1, why: { s: '答案是「增加與空氣接觸的表面積，加快散熱」。', f: '正確答案是「增加與空氣接觸的表面積，加快散熱」。', en: 'The answer is \'To increase surface area in contact with air, speeding up heat loss\'.' } }   /* 複習#3588 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '電風扇能幫助散熱,主要原因是什麼?', f: '電風扇能幫助散熱，主要原因是什麼？' , en: 'Why does an electric fan help dissipate heat?' }, o: ['吹出溫度很低的冷空氣', '直接降低空氣的溫度', '加速空氣流動，把熱帶走', '產生大量的輻射熱'], oen: ['It blows out very cold air', 'It directly lowers the air\'s temperature', 'It speeds up air movement, carrying heat away', 'It produces a lot of radiant heat'], a: 2, why: { s: '答案是「加速空氣流動，把熱帶走」。', f: '正確答案是「加速空氣流動，把熱帶走」。', en: 'The answer is \'It speeds up air movement, carrying heat away\'.' } }   /* 複習#3589 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '夏天穿淺色衣服比較涼爽,原因是什麼?', f: '夏天穿淺色衣服比較涼爽，原因是什麼？' , en: 'Why does wearing light-coloured clothing feel cooler in summer?' }, o: ['淺色的布料一定比較薄', '淺色本身會發出冷氣', '淺色比較能反射輻射熱', '淺色衣服比較輕'], oen: ['Light-coloured fabric must be thinner', 'Light colours give off their own cool air', 'Light colours reflect radiant heat better', 'Light-coloured clothes are lighter in weight'], a: 2, why: { s: '答案是「淺色比較能反射輻射熱」。', f: '正確答案是「淺色比較能反射輻射熱」。', en: 'The answer is \'Light colours reflect radiant heat better\'.' } }   /* 複習#3590 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '房屋屋頂加裝隔熱層或種植植物,主要目的是什麼?', f: '房屋屋頂加裝隔熱層或種植植物，主要目的是什麼？' , en: 'Why add insulation or plant greenery on a building\'s roof?' }, o: ['增加房子的重量', '幫助房子導電', '減少太陽的輻射熱進入室內', '讓屋頂變得更堅硬'], oen: ['To make the building heavier', 'To help the building conduct electricity', 'To reduce solar radiant heat entering indoors', 'To make the roof sturdier'], a: 2, why: { s: '答案是「減少太陽的輻射熱進入室內」。', f: '正確答案是「減少太陽的輻射熱進入室內」。', en: 'The answer is \'To reduce solar radiant heat entering indoors\'.' } }   /* 複習#3591 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '保冷袋用來裝冰品,主要的功能是什麼?', f: '保冷袋用來裝冰品，主要的功能是什麼？' , en: 'What is the main function of a cooler bag for carrying ice treats?' }, o: ['自己製造冷氣', '讓冰塊越變越多', '提供保存用的電力', '減少外界的熱傳進袋內'], oen: ['It generates its own cold air', 'It makes the ice grow bigger', 'It provides electricity for storage', 'It reduces outside heat getting into the bag'], a: 3, why: { s: '答案是「減少外界的熱傳進袋內」。', f: '正確答案是「減少外界的熱傳進袋內」。', en: 'The answer is \'It reduces outside heat getting into the bag\'.' } }   /* 複習#3592 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '哪一個屬於「散熱」的做法?', f: '下列何者屬於「散熱」的做法？' , en: 'Which of these counts as a way to \'dissipate\' heat?' }, o: ['在電腦上加裝風扇', '幫熱湯蓋上厚蓋子', '穿上厚外套', '用保溫杯裝熱水'], oen: ['Adding a fan to a computer', 'Covering hot soup with a thick lid', 'Wearing a thick coat', 'Storing hot water in an insulated cup'], a: 0, why: { s: '答案是「在電腦上加裝風扇」。', f: '正確答案是「在電腦上加裝風扇」。', en: 'The answer is \'Adding a fan to a computer\'.' } }   /* 複習#3593 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '哪一個屬於「保溫」的做法?', f: '下列何者屬於「保溫」的做法？' , en: 'Which of these counts as a way to \'retain\' heat?' }, o: ['打開電風扇對著吹', '把熱食攤開放在桌上', '把熱湯倒進金屬淺盤', '用棉被把熱水壺包起來'], oen: ['Turning a fan on and aiming it at something', 'Spreading hot food out on a table', 'Pouring hot soup into a shallow metal plate', 'Wrapping a kettle of hot water in a quilt'], a: 3, why: { s: '答案是「用棉被把熱水壺包起來」。', f: '正確答案是「用棉被把熱水壺包起來」。', en: 'The answer is \'Wrapping a kettle of hot water in a quilt\'.' } }   /* 複習#3594 */,
    { cr: '6a2', engine: 'quiz', sec: 20, pic: 'heat_h02.png', q: { s: '熱水放在室溫下會慢慢變涼,這是因為什麼?', f: '熱水放在室溫下會慢慢變涼，這是因為什麼？' , en: 'Why does hot water left at room temperature gradually cool down?' }, o: ['水自己憑空消失了', '熱從熱水傳到周圍較冷的空氣', '空氣的熱跑進水裡', '水全部變成了冰'], oen: ['The water disappears on its own', 'Heat travels from the hot water to the cooler air around it', 'Heat from the air moves into the water', 'All the water turns into ice'], a: 1, why: { s: '答案是「熱從熱水傳到周圍較冷的空氣」。', f: '正確答案是「熱從熱水傳到周圍較冷的空氣」。', en: 'The answer is \'Heat travels from the hot water to the cooler air around it\'.' } }   /* 複習#3595 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '大樓玻璃窗貼上隔熱紙,主要可以達到什麼效果?', f: '大樓玻璃窗貼上隔熱紙，主要可以達到什麼效果？' , en: 'What is the main effect of applying heat-insulating film to a building\'s windows?' }, o: ['阻擋部分太陽輻射熱進入室內', '讓室內完全看不到光', '增加室內的濕度', '替大樓產生電力'], oen: ['Blocking some solar radiant heat from entering indoors', 'Making the interior completely dark', 'Increasing indoor humidity', 'Generating electricity for the building'], a: 0, why: { s: '答案是「阻擋部分太陽輻射熱進入室內」。', f: '正確答案是「阻擋部分太陽輻射熱進入室內」。', en: 'The answer is \'Blocking some solar radiant heat from entering indoors\'.' } }   /* 複習#3596 */,
    { cr: '6a2', engine: 'quiz', sec: 20, pic: 'heat_h08.png', q: { s: '用金屬鍋煮湯時鍋子很快變熱,是利用金屬的什麼性質?', f: '用金屬鍋煮湯時鍋子很快變熱，是利用金屬的什麼性質？' , en: 'A metal pot heats up quickly when cooking soup — which property of metal is this using?' }, o: ['磁性', '透光性', '溶解性', '良好的導熱性'], oen: ['Magnetism', 'Transparency', 'Solubility', 'Good thermal conductivity'], a: 3, why: { s: '答案是「良好的導熱性」。', f: '正確答案是「良好的導熱性」。', en: 'The answer is \'Good thermal conductivity\'.' } }   /* 複習#3597 */,
    { cr: '6a2', engine: 'quiz', sec: 20, q: { s: '沙漠地區的傳統服裝多是寬鬆的長袍,主要好處是什麼?', f: '沙漠地區的傳統服裝多是寬鬆的長袍，主要好處是什麼？' , en: 'Traditional desert clothing is often a loose robe — what\'s the main benefit?' }, o: ['讓身體變得更熱', '減少陽光直接照射，又能讓空氣流動散熱', '方便攜帶更多行李', '增加身體的重量'], oen: ['It makes the body hotter', 'It reduces direct sunlight while letting air flow to cool the body', 'It\'s easier to carry more luggage', 'It adds more body weight'], a: 1, why: { s: '答案是「減少陽光直接照射，又能讓空氣流動散熱」。', f: '正確答案是「減少陽光直接照射，又能讓空氣流動散熱」。', en: 'The answer is \'It reduces direct sunlight while letting air flow to cool the body\'.' } }   /* 複習#3598 */,
    { cr: '6a2', engine: 'quiz', sec: 20, pic: 'heat_h10.png', q: { s: '想比較不同材質杯子的保溫效果,實驗中應該保持相同的條件是什麼?', f: '想比較不同材質杯子的保溫效果，實驗中應該保持相同的條件是什麼？' , en: 'To compare how well different cup materials retain heat, what should stay the same in the experiment?' }, o: ['熱水的量與起始溫度', '每個杯子的材質', '每次記錄的時間長短', '每個杯子放置的地點'], oen: ['The amount of hot water and its starting temperature', 'The material of each cup', 'How long each recording interval is', 'Where each cup is placed'], a: 0, why: { s: '答案是「熱水的量與起始溫度」。', f: '正確答案是「熱水的量與起始溫度」。', en: 'The answer is \'The amount of hot water and its starting temperature\'.' } }   /* 複習#3599 */,
    { cr: '6a2', engine: 'quiz', sec: 20, pic: 'heat_h07.png', q: { s: '綜合本單元,「保溫」與「散熱」共同運用的科學原理是什麼?', f: '綜合本單元，「保溫」與「散熱」共同運用的科學原理是什麼？' , en: 'Bringing this unit together, what scientific principle do both \'retaining heat\' and \'dissipating heat\' rely on?' }, o: ['控制電流的大小', '控制磁力的方向', '控制水的酸鹼性', '控制熱的傳導、對流與輻射'], oen: ['Controlling the size of an electric current', 'Controlling the direction of a magnetic force', 'Controlling the acidity of water', 'Controlling conduction, convection and radiation of heat'], a: 3, why: { s: '答案是「控制熱的傳導、對流與輻射」。', f: '正確答案是「控制熱的傳導、對流與輻射」。', en: 'The answer is \'Controlling conduction, convection and radiation of heat\'.' } }   /* 複習#3600 */,
    /* ★ v1.9.7(老師裁定丁)二・新分類題組「導熱好 vs 隔熱好」10 題(六上二單元;每題自帶 bins) */
    { cr: '6a2', t: '鐵鍋', ten: 'Iron pot', b: 'good', bins: _B_HEATCOND, pic: 'heat_h08', why: { s: '鐵很會傳熱,所以拿來煮東西。', f: '金屬是熱的良導體,鍋身用鐵、鋁、銅才能快速把爐火的熱傳給食物。', en: 'Iron conducts heat well, which is why it\'s used for cooking. Metal is a good conductor, so pots made of iron, aluminium or copper can quickly transfer heat from the stove to the food.' } },
    { cr: '6a2', t: '銅湯匙', ten: 'Copper spoon', b: 'good', bins: _B_HEATCOND, pic: 'heat_h01', why: { s: '銅傳熱超快,放熱湯很快就燙。', f: '銅是導熱最好的常見金屬之一,所以金屬湯匙放進熱茶握把很快變燙。', en: 'Copper conducts heat extremely fast, so it heats up quickly in hot soup. It\'s one of the best common metal conductors, which is why a metal spoon left in hot tea heats up fast.' } },
    { cr: '6a2', t: '鋁箔紙', ten: 'Aluminium foil', b: 'good', bins: _B_HEATCOND, why: { s: '鋁箔是金屬,很會傳熱。', f: '鋁箔紙是薄薄的鋁片,導熱快;烤東西時包鋁箔能讓熱均勻傳到食物。', en: 'Aluminium foil is metal and conducts heat well. As a thin sheet of aluminium, it heats up fast — wrapping food in foil when baking helps heat reach it evenly.' } },
    { cr: '6a2', t: '不鏽鋼杯', ten: 'Stainless steel cup', b: 'good', bins: _B_HEATCOND, why: { s: '鋼是鐵做的,傳熱快。', f: '不鏽鋼是含鐵的合金,導熱快,所以裝熱水的不鏽鋼杯外面會很燙。', en: 'Steel contains iron and conducts heat fast. Stainless steel is an iron-based alloy, so a stainless steel cup filled with hot water gets hot on the outside quickly.' } },
    { cr: '6a2', t: '銀湯匙', ten: 'Silver spoon', b: 'good', bins: _B_HEATCOND, why: { s: '銀是傳熱最好的金屬。', f: '銀的導熱能力在常見金屬中最好,所以銀器摸起來特別容易感到冷或熱。', en: 'Silver is the best conductor among common metals, so silverware feels especially quick to turn cold or hot to the touch.' } },
    { cr: '6a2', t: '木頭鍋柄', ten: 'Wooden pot handle', b: 'bad', bins: _B_HEATCOND, pic: 'heat_h11', why: { s: '木頭不傳熱,拿了不燙手。', f: '木頭是熱的不良導體(絕熱體),所以鍋鏟、湯勺的握柄常做成木頭的。', en: 'Wood doesn\'t conduct heat, so it stays comfortable to hold. Wood is a poor conductor (an insulator), which is why spatula and ladle handles are often made of it.' } },
    { cr: '6a2', t: '陶瓷杯', ten: 'Ceramic cup', b: 'bad', bins: _B_HEATCOND, pic: 'heat_h04', why: { s: '陶瓷傳熱慢,握杯子不燙。', f: '陶瓷導熱差,熱茶裝在陶瓷杯裡握把不會馬上燙手。', en: 'Ceramic conducts heat slowly, so the cup stays comfortable to hold. Ceramic is a poor conductor, so a ceramic cup filled with hot tea won\'t burn your hand right away.' } },
    { cr: '6a2', t: '保麗龍箱', ten: 'Styrofoam box', b: 'bad', bins: _B_HEATCOND, why: { s: '保麗龍裡面都是空氣,很保溫。', f: '保麗龍充滿小氣泡,空氣是很差的導熱體,所以拿來做保冷箱、外帶飯盒。', en: 'Styrofoam is full of air, which insulates well. It\'s packed with tiny air bubbles, and air is a poor conductor, which is why it\'s used for cooler boxes and takeout containers.' } },
    { cr: '6a2', t: '毛毯', ten: 'Wool blanket', b: 'bad', bins: _B_HEATCOND, why: { s: '毛毯留住空氣,不讓熱跑掉。', f: '毛毯的纖維間夾著大量空氣,傳熱慢,能把身體的熱留住。', en: 'A wool blanket traps air, keeping heat from escaping. Its fibres hold a lot of air between them, conducting heat slowly and keeping your body heat in.' } },
    { cr: '6a2', t: '塑膠把手', ten: 'Plastic handle', b: 'bad', bins: _B_HEATCOND, pic: 'heat_h04', why: { s: '塑膠不傳熱,握了不燙。', f: '塑膠是絕熱體,熱水壺、鍋子的把手用塑膠可以隔絕金屬傳來的熱。', en: 'Plastic doesn\'t conduct heat, so it stays comfortable to hold. Plastic is an insulator, so using it for kettle and pot handles blocks the heat coming from the metal.' } },
    /* ★ v1.10.3(老師:專注模式各關只收「相關單元」)— 五下「空氣與燃燒」助燃/不助燃 6 題自天氣小偵探移入(熱與燃燒相關) */
    /* ★ v1.9.7(老師裁定丁)二・新分類題組「會助燃 vs 不助燃」6 題(五下期中「空氣與燃燒」;每題自帶 bins) */
    { cr: '5b1', t: '氧氣', ten: 'Oxygen', b: 'yes', bins: _B_BURN, why: { s: '氧氣會幫忙燒,火會更旺。', f: '氧氣有助燃性:把火柴伸進裝滿氧氣的瓶子會燒得更旺,這是檢驗氧氣的方法。', en: 'Oxygen helps things burn, making a fire stronger. Oxygen supports combustion — dipping a lit match into a bottle full of oxygen makes it flare up, which is a way to test for oxygen.' } },
    { cr: '5b1', t: '空氣', ten: 'Air', b: 'yes', bins: _B_BURN, why: { s: '空氣裡有氧氣,所以會助燃。', f: '空氣中約五分之一是氧氣,蠟燭在空氣中能持續燃燒就是靠這些氧氣。', en: 'Air contains oxygen, so it supports combustion. About one-fifth of air is oxygen, and it\'s this oxygen that lets a candle keep burning in open air.' } },
    { cr: '5b1', t: '氮氣', ten: 'Nitrogen', b: 'no', bins: _B_BURN, why: { s: '氮氣不會燒也不幫忙燒。', f: '氮氣佔空氣約五分之四,不可燃也不助燃,所以拿來填充食品包裝保鮮。', en: 'Nitrogen neither burns nor supports burning. It makes up about four-fifths of air, and since it\'s neither flammable nor combustion-supporting, it\'s used to fill food packaging to keep it fresh.' } },
    { cr: '5b1', t: '二氧化碳', ten: 'Carbon dioxide', b: 'no', bins: _B_BURN, why: { s: '二氧化碳會讓火熄滅。', f: '二氧化碳不助燃且比空氣重,會沉在火焰周圍隔絕氧氣,所以滅火器裝的是它。', en: 'Carbon dioxide puts fires out. It doesn\'t support combustion and is heavier than air, so it settles around a flame and cuts off its oxygen — which is why fire extinguishers use it.' } },
    { cr: '5b1', t: '水蒸氣', ten: 'Water vapour', b: 'no', bins: _B_BURN, why: { s: '水蒸氣不會幫火燒。', f: '水蒸氣不助燃;澆水滅火除了降溫,產生的水蒸氣也會隔絕氧氣。', en: 'Water vapour doesn\'t help a fire burn. Besides cooling things down, pouring water on a fire also produces water vapour that helps cut off oxygen.' } },
    { cr: '5b1', t: '氦氣', ten: 'Helium', b: 'no', bins: _B_BURN, why: { s: '氦氣只會讓氣球飄,不助燃。', f: '氦氣是惰性氣體,不可燃也不助燃,所以氦氣球比氫氣球安全。', en: 'Helium just makes balloons float — it doesn\'t support combustion. It\'s an inert gas, neither flammable nor combustion-supporting, which is why helium balloons are safer than hydrogen ones.' } },
    /* ★ v1.10.3(老師:專注模式各關只收「相關單元」)— 五下「空氣與燃燒/生鏽」44 題自回收小英雄移入 */
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '鋼棉生鏽實驗中,哪一組鋼棉生鏽的速度會最快?', f: '鋼棉生鏽實驗中，哪一組鋼棉生鏽的速度會最快？' , en: 'In the steel wool rusting experiment, which group of steel wool rusts fastest?' }, o: ['乾燥的鋼棉', '沾水的鋼棉', '沾醋的鋼棉', '塗了油的鋼棉'], oen: ['Dry steel wool', 'Steel wool dampened with water', 'Steel wool dampened with vinegar', 'Steel wool coated with oil'], a: 2, why: { s: '答案是「沾醋的鋼棉」。', f: '正確答案是「沾醋的鋼棉」。', en: 'The answer is \'steel wool dampened with vinegar\'.' } }   /* 複習#9019 */,
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '鐵生鏽是因為鐵和空氣中的哪些物質產生作用?', f: '鐵生鏽主要是因為鐵和空氣中的哪些物質產生作用？' , en: 'Iron rusts because iron reacts with which substances in the air?' }, o: ['氮氣和二氧化碳', '氧氣和水', '氬氣和陽光', '二氧化碳和灰塵'], oen: ['Nitrogen and carbon dioxide', 'Oxygen and water', 'Argon and sunlight', 'Carbon dioxide and dust'], a: 1, why: { s: '答案是「氧氣和水」。', f: '正確答案是「氧氣和水」。', en: 'The answer is \'oxygen and water\'.' } }   /* 複習#9020 */,
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '哪一種防鏽方法是利用「隔絕空氣與水」的原理?', f: '下列哪一種防鏽方法是利用「隔絕空氣與水」的原理？' , en: 'Which rust-prevention method uses the principle of \'blocking out air and water\'?' }, o: ['在腳踏車鏈條塗油', '在鐵窗上塗油漆', '將鐵製品電鍍', '以上皆是'], oen: ['Oiling a bicycle chain', 'Painting an iron window', 'Electroplating an iron item', 'All of the above'], a: 3, why: { s: '答案是「以上皆是」。', f: '正確答案是「以上皆是」。', en: 'The answer is \'all of the above\'.' } }   /* 複習#9021 */,
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '「不鏽鋼」,哪一個正確?', f: '關於「不鏽鋼」的敘述，下列何者正確？' , en: 'Which statement about \'stainless steel\' is correct?' }, o: ['在鐵中加入其他金屬製成合金', '完全不需要保養', '是一種噴在鐵上面的油漆', '只要擦乾就不會生鏽'], oen: ['It\'s an alloy made by adding other metals to iron', 'It needs no maintenance at all', 'It\'s a type of paint sprayed onto iron', 'It won\'t rust as long as you dry it off'], a: 0, why: { s: '答案是「在鐵中加入其他金屬製成合金」。', f: '正確答案是「在鐵中加入其他金屬製成合金」。', en: 'The answer is \'it\'s an alloy made by adding other metals to iron\'.' } }   /* 複習#9022 */,
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '鋼棉生鏽實驗後,將點燃的線香放入生鏽鋼棉的廣口瓶中會熄滅,這代表生鏽過程消耗了什麼?', f: '鋼棉生鏽實驗後，將點燃的線香放入生鏽鋼棉的廣口瓶中會熄滅，這代表生鏽過程消耗了什麼？' , en: 'After the steel wool rusting experiment, a lit incense stick placed in the jar with the rusted steel wool goes out — what does this show was used up during rusting?' }, o: ['氧氣', '水蒸氣', '二氧化碳', '氮氣'], oen: ['Oxygen', 'Water vapour', 'Carbon dioxide', 'Nitrogen'], a: 0, why: { s: '答案是「氧氣」。', f: '正確答案是「氧氣」。', en: 'The answer is \'oxygen\'.' } }   /* 複習#9029 */,
    /* ★ v1.10.0(老師需求 2:每單元至少 50 題,不需新圖)— 五下「空氣與燃燒／生鏽」39 題(cr:'5b1') */
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '氧氣佔空氣的多少?', f: '空氣中氧氣大約佔多少?' , en: 'About how much of air is oxygen?' }, o: ['約五分之一', '約一半', '幾乎全部', '幾乎沒有'], oen: ['About one-fifth', 'About half', 'Almost all of it', 'Almost none of it'], a: 0, why: { s: '大約五分之一。', f: '空氣約 21% 是氧氣、78% 是氮氣。', en: 'About one-fifth.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '燃燒時把火熄滅最快的方法是?', f: '瓦斯爐上的鍋子起火,最快最安全的做法是?' , en: 'What\'s the fastest way to put out a fire while cooking?' }, o: ['蓋上鍋蓋並關火', '用水潑', '用嘴吹', '搧風'], oen: ['Cover with a lid and turn off the heat', 'Splash it with water', 'Blow on it', 'Fan it'], a: 0, why: { s: '蓋鍋蓋、關火。', f: '蓋鍋蓋隔絕氧氣、關火移除熱源。', en: 'Cover with a lid, turn off the heat.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '燃燒需要哪三個條件?', f: '燃燒的三要素是?' , en: 'What three conditions does burning require?' }, o: ['可燃物、助燃物、溫度到達燃點', '水、空氣、土', '火、光、熱', '木頭、紙、布'], oen: ['Fuel, an oxidiser, and reaching the ignition temperature', 'Water, air, and soil', 'Fire, light, and heat', 'Wood, paper, and cloth'], a: 0, why: { s: '可燃物、助燃物、燃點。', f: '三者缺一火就燒不起來。', en: 'Fuel, an oxidiser, and the ignition point.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '空氣裡幫助燃燒的氣體是?', f: '空氣中能幫助燃燒的氣體是?' , en: 'Which gas in the air supports combustion?' }, o: ['氧氣', '氮氣', '二氧化碳', '水蒸氣'], oen: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Water vapour'], a: 0, why: { s: '氧氣助燃。', f: '氧氣是助燃物,約占空氣五分之一。', en: 'Oxygen supports combustion.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '空氣裡最多的氣體是?', f: '空氣中含量最多的氣體是?' , en: 'Which gas is most abundant in the air?' }, o: ['氮氣', '氧氣', '二氧化碳', '氫氣'], oen: ['Nitrogen', 'Oxygen', 'Carbon dioxide', 'Hydrogen'], a: 0, why: { s: '氮氣最多。', f: '氮氣約占五分之四,氧氣約五分之一。', en: 'Nitrogen is the most abundant.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '燃燒後會產生?', f: '物質燃燒後常會產生哪一種氣體?' , en: 'What is produced after something burns?' }, o: ['二氧化碳', '氧氣', '氮氣', '氦氣'], oen: ['Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium'], a: 0, why: { s: '燒完會有二氧化碳。', f: '燃燒消耗氧氣、產生二氧化碳。', en: 'Carbon dioxide is produced after burning.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '怎麼檢驗二氧化碳?', f: '檢驗二氧化碳可以用?' , en: 'How do you test for carbon dioxide?' }, o: ['澄清石灰水變混濁', '線香變旺', '磁鐵吸引', '石蕊試紙'], oen: ['Clear limewater turns cloudy', 'A lit incense stick flares up', 'A magnet attracts it', 'Litmus paper'], a: 0, why: { s: '石灰水會變白濁。', f: '二氧化碳會讓澄清石灰水變混濁。', en: 'Limewater turns cloudy white.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '怎麼檢驗氧氣?', f: '檢驗瓶子裡是否是氧氣,可以?' , en: 'How do you test for oxygen?' }, o: ['把帶火星的線香放進去看會不會復燃', '滴石灰水', '用磁鐵', '加鹽'], oen: ['Put in a glowing (not flaming) incense stick and see if it reignites', 'Add a drop of limewater', 'Use a magnet', 'Add salt'], a: 0, why: { s: '線香會燒得更旺。', f: '氧氣助燃,帶火星的線香會復燃。', en: 'The incense stick will flare up brighter.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '蠟燭用杯子蓋住會?', f: '燃燒的蠟燭用玻璃杯罩住,一會兒後會?' , en: 'What happens if you cover a candle with a cup?' }, o: ['熄滅', '燒更旺', '變大', '變成兩根'], oen: ['It goes out', 'It burns brighter', 'It grows bigger', 'It splits into two'], a: 0, why: { s: '氧氣用完就熄了。', f: '杯內氧氣耗盡,蠟燭熄滅。', en: 'It goes out once the oxygen is used up.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '大杯子和小杯子罩蠟燭,哪個先熄?', f: '用大、小玻璃杯各罩住一根蠟燭,哪一根先熄滅?' , en: 'If you cover a candle with a big cup and another with a small cup, which goes out first?' }, o: ['小杯子那根', '大杯子那根', '同時', '都不熄'], oen: ['The one under the small cup', 'The one under the big cup', 'Both at the same time', 'Neither goes out'], a: 0, why: { s: '小杯空氣少先熄。', f: '杯子越小氧氣越少,越快熄滅。', en: 'The small cup has less air, so it goes out first.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '澆水滅火的原理?', f: '用水滅火主要是因為?' , en: 'What\'s the principle behind putting out a fire with water?' }, o: ['降低溫度到燃點以下', '水會燒', '水很重', '水有顏色'], oen: ['Lowering the temperature below the ignition point', 'Water itself burns', 'Water is heavy', 'Water has colour'], a: 0, why: { s: '水把溫度降下來。', f: '水吸熱降溫,並隔絕部分氧氣。', en: 'Water brings the temperature down.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '用溼毛毯蓋住火苗是?', f: '用溼毛毯蓋住小火,滅火原理是?' , en: 'What\'s happening when you smother a small flame with a wet blanket?' }, o: ['隔絕空氣(氧氣)', '加水', '增加溫度', '移走可燃物'], oen: ['Cutting off air (oxygen)', 'Adding water', 'Raising the temperature', 'Removing the fuel'], a: 0, why: { s: '蓋住就沒氧氣。', f: '隔絕助燃物氧氣可以滅火。', en: 'Covering it cuts off the oxygen.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '森林火災砍出防火線是?', f: '森林火災時砍出一條沒有樹的防火線,原理是?' , en: 'What\'s the purpose of clearing a firebreak during a forest fire?' }, o: ['移走可燃物', '降溫', '隔絕氧氣', '加水'], oen: ['Removing the fuel', 'Cooling things down', 'Cutting off oxygen', 'Adding water'], a: 0, why: { s: '沒有樹就燒不過去。', f: '移除可燃物,火無法延燒。', en: 'With no trees, the fire can\'t spread across.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '哪一個不是滅火方法?', f: '下列何者「不能」滅火?' , en: 'Which of these is NOT a way to put out a fire?' }, o: ['搧風給氧氣', '隔絕空氣', '降低溫度', '移除可燃物'], oen: ['Fanning it to add oxygen', 'Cutting off air', 'Lowering the temperature', 'Removing the fuel'], a: 0, why: { s: '搧風會更旺。', f: '供氧會助燃,不是滅火。', en: 'Fanning it just makes it burn stronger.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '油鍋起火不能澆水,因為?', f: '炒菜油鍋起火時不可以澆水,原因是?' , en: 'Why should you never pour water on an oil fire?' }, o: ['水會讓油噴濺火勢更大', '水太冷', '水太貴', '水會結冰'], oen: ['Water makes the oil splatter and the fire worse', 'Water is too cold', 'Water is too expensive', 'Water would freeze'], a: 0, why: { s: '水碰油會噴。', f: '水比油重,遇高溫油會爆濺,應蓋鍋蓋隔絕空氣。', en: 'Water hitting oil causes it to splatter.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '滅火器噴出的二氧化碳可以滅火,因為?', f: '二氧化碳滅火器能滅火,是因為二氧化碳?' , en: 'How does the carbon dioxide sprayed from a fire extinguisher put out fires?' }, o: ['不助燃且隔絕氧氣', '會燃燒', '很輕會飛走', '很熱'], oen: ['It doesn\'t support combustion and cuts off oxygen', 'It burns', 'It\'s light and flies away', 'It\'s very hot'], a: 0, why: { s: '二氧化碳不助燃。', f: '二氧化碳比空氣重,能蓋住火焰隔絕氧氣。', en: 'Carbon dioxide doesn\'t support combustion.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '火柴頭一擦就著火是因為?', f: '擦火柴時火柴頭馬上燃燒,是因為摩擦?' , en: 'Why does a match head catch fire the instant you strike it?' }, o: ['產生熱使溫度到達燃點', '產生水', '產生氧氣', '變成鐵'], oen: ['Friction generates heat that reaches the ignition temperature', 'It produces water', 'It produces oxygen', 'It turns into iron'], a: 0, why: { s: '摩擦生熱到燃點。', f: '摩擦生熱使火柴頭達到燃點。', en: 'Friction generates heat up to the ignition point.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '燃點是什麼?', f: '「燃點」指的是?' , en: 'What is the \'ignition point\'?' }, o: ['物質開始燃燒的最低溫度', '火的顏色', '火的大小', '水的溫度'], oen: ['The lowest temperature at which a substance starts to burn', 'The colour of a flame', 'The size of a fire', 'The temperature of water'], a: 0, why: { s: '開始燒的溫度。', f: '各物質燃點不同,紙的燃點比鐵低。', en: 'The temperature at which burning starts.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '哪一個是可燃物?', f: '下列何者是可燃物?' , en: 'Which of these is a fuel (flammable material)?' }, o: ['木頭', '石頭', '水', '沙子'], oen: ['Wood', 'Rock', 'Water', 'Sand'], a: 0, why: { s: '木頭會燒。', f: '木頭、紙、酒精都是可燃物。', en: 'Wood burns.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '哪一個不是可燃物?', f: '下列何者「不是」可燃物?' , en: 'Which of these is NOT a fuel?' }, o: ['玻璃', '紙', '酒精', '布'], oen: ['Glass', 'Paper', 'Alcohol', 'Cloth'], a: 0, why: { s: '玻璃不會燒。', f: '玻璃、石頭不可燃。', en: 'Glass doesn\'t burn.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '蠟燭燒的是什麼?', f: '蠟燭燃燒時,真正在燒的是?' , en: 'What is actually burning in a candle flame?' }, o: ['受熱融化又氣化的蠟', '棉線', '空氣', '杯子'], oen: ['Melted, vaporised wax', 'The cotton wick', 'The air', 'The cup'], a: 0, why: { s: '燒的是蠟氣。', f: '蠟受熱融化、氣化後燃燒,燭芯只是輸送蠟。', en: 'It\'s vaporised wax that burns.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '蠟燭火焰哪一層最熱?', f: '蠟燭火焰分成幾層,最熱的是?' , en: 'Which layer of a candle flame is hottest?' }, o: ['最外層', '最內層', '中間', '都一樣'], oen: ['The outermost layer', 'The innermost layer', 'The middle layer', 'All the same'], a: 0, why: { s: '外焰最熱。', f: '外焰與空氣接觸最多,燃燒完全,溫度最高。', en: 'The outer flame is hottest.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '木炭燒完剩下?', f: '木炭燃燒完之後剩下?' , en: 'What\'s left after charcoal finishes burning?' }, o: ['灰', '冰', '水', '鐵'], oen: ['Ash', 'Ice', 'Water', 'Iron'], a: 0, why: { s: '剩下灰。', f: '燃燒後留下不可燃的灰燼。', en: 'What\'s left is ash.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '用線香測試氣體,線香熄滅表示?', f: '把點燃的線香放進瓶子立刻熄滅,表示瓶內?' , en: 'If you test a gas with a lit incense stick and it goes out, what does that indicate?' }, o: ['缺少氧氣', '很多氧氣', '很熱', '有水'], oen: ['A lack of oxygen', 'Lots of oxygen', 'It\'s very hot', 'There\'s water present'], a: 0, why: { s: '沒有氧氣。', f: '線香熄滅代表不助燃或缺氧。', en: 'There\'s no oxygen.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '鐵生鏽需要什麼?', f: '鐵生鏽需要哪兩樣東西?' , en: 'What does iron need in order to rust?' }, o: ['水和氧氣', '光和聲音', '鹽和糖', '風和沙'], oen: ['Water and oxygen', 'Light and sound', 'Salt and sugar', 'Wind and sand'], a: 0, why: { s: '水加氧氣。', f: '鐵、水、氧氣同時存在才會生鏽。', en: 'Water plus oxygen.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '哪一種鐵釘最容易生鏽?', f: '下列哪一根鐵釘最容易生鏽?' , en: 'Which iron nail rusts fastest?' }, o: ['泡在鹽水裡的', '放在乾燥密封罐的', '塗油的', '完全泡在煮沸過的水且密封的'], oen: ['One soaked in salt water', 'One kept in a dry sealed jar', 'One coated in oil', 'One fully submerged in boiled, sealed water'], a: 0, why: { s: '鹽水最容易生鏽。', f: '鹽水加速生鏽;缺水或缺氧都不易生鏽。', en: 'Salt water makes it rust fastest.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '鐵鏽是什麼顏色?', f: '鐵鏽的顏色通常是?' , en: 'What colour is iron rust?' }, o: ['紅棕色', '綠色', '白色', '藍色'], oen: ['Reddish-brown', 'Green', 'White', 'Blue'], a: 0, why: { s: '紅棕色。', f: '鐵鏽是紅棕色的氧化物。', en: 'Reddish-brown.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '鐵生鏽後?', f: '鐵生鏽後,鐵的性質會?' , en: 'What happens to iron after it rusts?' }, o: ['變脆、容易碎', '變硬', '變成金', '變輕會飄'], oen: ['It becomes brittle and crumbles easily', 'It becomes harder', 'It turns into gold', 'It becomes light enough to float'], a: 0, why: { s: '生鏽會變脆。', f: '鏽會鬆散剝落,使鐵製品損壞。', en: 'Rusting makes it brittle.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '鋼棉生鏽時瓶內氧氣?', f: '鋼棉在密閉瓶內生鏽時,瓶內的氧氣會?' , en: 'What happens to the oxygen inside the jar as steel wool rusts?' }, o: ['減少', '增加', '不變', '變成氮氣'], oen: ['It decreases', 'It increases', 'It stays the same', 'It turns into nitrogen'], a: 0, why: { s: '生鏽用掉氧氣。', f: '生鏽是鐵和氧氣結合,氧氣減少。', en: 'Rusting uses up oxygen.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '防鏽最簡單的方法?', f: '防止鐵製品生鏽最簡單的方法是?' , en: 'What\'s the simplest way to prevent rust?' }, o: ['保持乾燥', '泡水', '撒鹽', '放外面淋雨'], oen: ['Keep it dry', 'Soak it in water', 'Sprinkle on salt', 'Leave it out in the rain'], a: 0, why: { s: '保持乾燥。', f: '沒有水就不容易生鏽。', en: 'Keep it dry.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '鐵欄杆塗油漆是為了?', f: '鐵欄杆塗油漆主要是?' , en: 'Why is an iron railing painted?' }, o: ['隔絕水和空氣防鏽', '漂亮而已', '變重', '導電'], oen: ['To block out water and air and prevent rust', 'Just to look nice', 'To make it heavier', 'To help it conduct electricity'], a: 0, why: { s: '隔絕水和氧氣。', f: '油漆把鐵和水、空氣隔開。', en: 'To block out water and oxygen.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '腳踏車鏈條塗油?', f: '腳踏車鏈條塗油,除了潤滑還可以?' , en: 'What\'s the point of oiling a bicycle chain?' }, o: ['防鏽', '增加重量', '變色', '發光'], oen: ['It prevents rust', 'It adds weight', 'It changes colour', 'It makes it glow'], a: 0, why: { s: '油可以防鏽。', f: '油膜隔絕水和空氣。', en: 'Oil also prevents rust.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '不鏽鋼為什麼不易生鏽?', f: '不鏽鋼不容易生鏽,是因為?' , en: 'Why doesn\'t stainless steel rust easily?' }, o: ['鐵裡加了鉻、鎳等金屬', '塗了油漆', '裡面沒有鐵', '很輕'], oen: ['Chromium, nickel and other metals are added to the iron', 'It\'s painted', 'There\'s no iron in it', 'It\'s very light'], a: 0, why: { s: '合金不易鏽。', f: '不鏽鋼是含鉻的合金,表面形成保護層。', en: 'The alloy resists rust.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '鍍鋅的鐵皮屋頂?', f: '鐵皮屋頂表面鍍一層鋅,是為了?' , en: 'What about a galvanised iron roof?' }, o: ['防鏽', '隔音', '變重', '發光'], oen: ['Prevents rust', 'Blocks sound', 'Makes it heavier', 'Makes it glow'], a: 0, why: { s: '鍍鋅防鏽。', f: '鋅層隔絕水和空氣,保護鐵。', en: 'Galvanising prevents rust.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '鐵製品泡在鹽水裡?', f: '鐵製品泡過海水或鹽水後?' , en: 'What happens to iron items soaked in salt water?' }, o: ['更容易生鏽', '不會生鏽', '變黃金', '變乾淨'], oen: ['They rust more easily', 'They won\'t rust', 'They turn into gold', 'They become cleaner'], a: 0, why: { s: '鹽水加速生鏽。', f: '鹽分讓生鏽更快,海邊鐵器容易鏽。', en: 'Salt water speeds up rusting.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '生鏽和燃燒的共同點?', f: '鐵生鏽和物體燃燒有什麼共同點?' , en: 'What do rusting and burning have in common?' }, o: ['都需要氧氣', '都會發光', '都很快', '都要用火'], oen: ['Both need oxygen', 'Both give off light', 'Both happen fast', 'Both need fire'], a: 0, why: { s: '都要氧氣。', f: '生鏽是慢慢的氧化,燃燒是快速的氧化。', en: 'Both need oxygen.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '氮氣拿來裝零食袋?', f: '零食包裝袋裡充填氮氣,是因為氮氣?' , en: 'Why is nitrogen used to fill snack bags?' }, o: ['不助燃也不會讓食物氧化', '很香', '很甜', '很重'], oen: ['It doesn\'t support combustion and won\'t oxidise the food', 'It smells nice', 'It tastes sweet', 'It\'s heavy'], a: 0, why: { s: '氮氣很安定。', f: '氮氣不活潑,能保鮮防壓。', en: 'Nitrogen is very stable.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '酒精燈熄滅要用?', f: '熄滅酒精燈正確的方法是?' , en: 'What should you use to put out an alcohol lamp?' }, o: ['用燈帽蓋住', '用嘴吹', '用手撥', '潑水'], oen: ['Cover it with the cap', 'Blow it out', 'Wave it out with your hand', 'Douse it with water'], a: 0, why: { s: '用燈帽蓋。', f: '蓋燈帽隔絕氧氣最安全。', en: 'Cover it with the cap.' } },
    { cr: '5b1', engine: 'quiz', sec: 20, q: { s: '實驗做燃燒時要注意?', f: '做燃燒實驗時最重要的安全注意事項是?' , en: 'What should you be careful of when doing a combustion experiment?' }, o: ['綁好頭髮、遠離易燃物、由老師指導', '動作快', '靠近看', '關窗戶'], oen: ['Tie back your hair, stay away from flammables, and follow the teacher\'s guidance', 'Move quickly', 'Look closely up close', 'Close the windows'], a: 0, why: { s: '注意安全。', f: '燃燒實驗要在通風處由師長指導。', en: 'Pay attention to safety.' } },
  ]
},

/* ══ 5 ══ 纜車出發・台灣地圖 ══════════════════════ 社會·地理 ══ */
{
  id: 'map',
  tag: '社會', tagEn: 'Social',   /* ★ v1.10.4 老師:關卡卡片左上角科目小標籤 */
  icon: '🚡',
  color: '#5b8fd6',
  subject: '社會 · 地理與方位', subjectEn: 'Social Studies · Geography',
  name: { s: '台灣飛飛飛', f: '纜車飛飛・台灣地圖挑戰', en: 'Fly Over Taiwan' },   /* ★ v1.7.0 老師:關卡名稱重新設計得更活潑(原 s「台灣地圖」f「纜車出發・台灣地圖」) */
  diff: 2,
  skills: ['空間方位', '記憶'], skillsEn: ['Space', 'Memory'],
  thumb: '台灣地圖.png',
  bgm: 'bgm-taiwan-boss',   /* ★ v1.30.0 老師需求:15 款各換不同戰鬥曲,依文化適宜性挑選—台灣縣市地理配台灣BOSS戰鬥BGM(原 bgm-home 台灣地圖) */   /* ★ v1.3.0 遊戲中 BGM(index.html 的 <audio id>,沿用主程式既有曲) */
  amb: '漣漪.gif',   /* ★ v1.3.0 題卡橫幅上的環境動態 GIF(沿用主程式素材,已驗 200) */
  story: {
    s: '從貓空出發,在台灣地圖上找地方!',
    f: '搭上纜車俯瞰台灣。題目說一個地方,你要在地圖上準確點出它的位置 —— 這是認識家鄉最基本的能力。',
    en: 'Start from Maokong and find places on the Taiwan map!'   /* ★ v1.11.0 英文版 */
  },
  goal: {
    s: '在台灣地圖上找到縣市的位置。',
    f: '建立台灣縣市的相對位置概念,並認識貓空纜車四站的順序與周邊地標。',
    en: 'Find cities and counties on the map of Taiwan.'   /* ★ v1.11.0 英文版 */
  },
  how: {
    s: '題目說一個地方,在地圖上點出來。',
    f: '畫面會出現簡化的台灣輪廓,依題目提示點選正確的縣市;點錯會顯示正確位置並說明相對方位。',
    en: 'Read the clue and tap the place on the map.'   /* ★ v1.11.0 英文版 */
  },
  engine: 'map',
  pick: 15,   /* ★ v1.29.0 戰鬥模式:每局抽 15 題(KO=答對 10,留 5 題容錯)(原 pick:12) ｜ ★ v1.7.0 題庫擴充後每局隨機抽 12 題(每次玩到的不同) */
  time: 15,
  spots: [
    /* ★ v1.16.0 老師「檢查中英文是否重疊,適度縮小文字」:新增 nen(英文縣市名)與 tier(英文標籤字級 1=最小 2=中 3=正常)。
       tier 依「與最近鄰居的距離 ÷ 英文字數」實測分級(北部/中部密集縣市字距最短 tier1;南部/東部/離島較疏 tier3),
       CSS 對應 .spotlbl-en1/2/3(見下方樣式),中文模式完全不受影響(仍是 .spotlbl 固定字級)。 */
    { id: 'keelung',  n: '基隆',   nen: 'Keelung',    tier: 2, x: 64,  y: 11 },   /* ★ v1.5.0 北部六點座標微調拉開間距(圓點 r 4.2→4.9 不重疊) */
    { id: 'taipei',   n: '台北',   nen: 'Taipei',     tier: 2, x: 57,  y: 19 },
    { id: 'newtaipei',n: '新北',   nen: 'New Taipei', tier: 1, x: 49,  y: 25 },
    { id: 'taoyuan',  n: '桃園',   nen: 'Taoyuan',    tier: 1, x: 41,  y: 32 },
    { id: 'hsinchu',  n: '新竹',   nen: 'Hsinchu',    tier: 1, x: 35,  y: 39 },
    { id: 'miaoli',   n: '苗栗',   nen: 'Miaoli',     tier: 2, x: 36,  y: 48 },
    { id: 'taichung', n: '台中',   nen: 'Taichung',   tier: 1, x: 43,  y: 55 },
    { id: 'changhua', n: '彰化',   nen: 'Changhua',   tier: 1, x: 31,  y: 62 },
    { id: 'nantou',   n: '南投',   nen: 'Nantou',     tier: 2, x: 46,  y: 64 },
    { id: 'yunlin',   n: '雲林',   nen: 'Yunlin',     tier: 2, x: 29,  y: 71 },
    { id: 'chiayi',   n: '嘉義',   nen: 'Chiayi',     tier: 2, x: 33,  y: 80 },
    { id: 'tainan',   n: '台南',   nen: 'Tainan',     tier: 2, x: 31,  y: 90 },
    { id: 'kaohsiung',n: '高雄',   nen: 'Kaohsiung',  tier: 2, x: 38,  y: 101 },
    { id: 'pingtung', n: '屏東',   nen: 'Pingtung',   tier: 2, x: 46,  y: 112 },
    { id: 'yilan',    n: '宜蘭',   nen: 'Yilan',      tier: 3, x: 64,  y: 31 },
    { id: 'hualien',  n: '花蓮',   nen: 'Hualien',    tier: 3, x: 60,  y: 62 },
    { id: 'taitung',  n: '台東',   nen: 'Taitung',    tier: 3, x: 55,  y: 96 },
    { id: 'penghu',   n: '澎湖',   nen: 'Penghu',     tier: 3, x: 11,  y: 82 }
  ],
  tasks: [
    /* ★ v1.9.0 第 3 批:以下 54 題(18 縣市各 3 題),12 個有地標圖的縣市沿用既有 map_lm_* 圖 */
    { a: 'keelung', pic: 'map_lm_keelung', q: { s: '台灣最北邊的港口城市,有廟口夜市。', f: '台灣北端的港都,以廟口夜市和和平島聞名的是?', en: 'The port city at Taiwan\'s northern tip, famous for its temple-square night market?' },
      why: { s: '基隆在台灣最北邊,港口很大。', f: '基隆港是台灣北部最重要的港口,冬天受東北季風影響,雨天特別多,有「雨港」之稱。', en: 'Keelung is at Taiwan\'s northernmost tip with a major port. Hit by the northeast monsoon, it rains constantly in winter, earning it the nickname \'Rain Port\'.' } },
    { a: 'keelung', pic: 'map_lm_keelung', q: { s: '東北季風來的時候,哪個城市最會下雨?', f: '台灣冬天雨日最多、有「雨港」之稱的是?', en: 'Which city gets the most rain when the northeast monsoon blows?' },
      why: { s: '基隆是雨港。', f: '基隆位於東北季風迎風面,一年有 200 多天下雨。', en: 'Keelung faces straight into the northeast monsoon and gets rain on over 200 days a year.' } },
    { a: 'keelung', pic: 'map_lm_keelung', q: { s: '野柳女王頭在哪個縣市附近?', f: '野柳地質公園的女王頭位於台灣北海岸,靠近哪個港市?', en: 'Which port city is Yehliu\'s Queen\'s Head rock near?' },
      why: { s: '野柳在基隆旁邊的新北萬里,離基隆很近。', f: '野柳位於新北市萬里區,緊鄰基隆,女王頭是海水和風侵蝕出來的蕈狀岩。', en: 'Yehliu is in Wanli, New Taipei, right next to Keelung. The Queen\'s Head is a mushroom rock carved by sea and wind erosion.' } },
    { a: 'taipei', pic: 'map_lm_taipei', q: { s: '台灣的首都在哪裡?', f: '中華民國中央政府所在的城市是?', en: 'Where is Taiwan\'s capital?' },
      why: { s: '台北是首都。', f: '總統府、行政院、立法院都在台北市。', en: 'Taipei is the capital — the Presidential Office, Executive Yuan and Legislative Yuan are all here.' } },
    { a: 'taipei', pic: 'map_lm_taipei', q: { s: '台北 101 在哪個城市?', f: '曾是世界最高樓的台北 101 位於?', en: 'Which city is Taipei 101 in?' },
      why: { s: '台北 101 在台北市信義區。', f: '台北 101 高 508 公尺,2004 年完工時是世界第一高樓。', en: 'Taipei 101 is in Taipei\'s Xinyi District. At 508 metres, it was the world\'s tallest building when completed in 2004.' } },
    { a: 'taipei', pic: 'map_lm_taipei', q: { s: '貓空纜車在哪個城市?', f: '貓空纜車與台北市立動物園位於?', en: 'Which city is the Maokong Gondola in?' },
      why: { s: '貓空在台北市文山區。', f: '貓空纜車從動物園站到貓空站,全程約 4 公里。', en: 'Maokong is in Taipei\'s Wenshan District. The gondola runs about 4 km from Taipei Zoo Station to Maokong Station.' } },
    { a: 'newtaipei', q: { s: '人口最多的直轄市,把台北市整個包起來。', f: '台灣人口最多、環繞台北市的直轄市是?', en: 'Taiwan\'s most populous city, which wraps all the way around Taipei?' },
      why: { s: '新北市把台北市包在中間。', f: '新北市人口約 400 萬,是台灣人口最多的城市,包圍整個台北市。', en: 'New Taipei, with about 4 million people, is Taiwan\'s most populous city and completely surrounds Taipei.' } },
    { a: 'newtaipei', q: { s: '淡水老街和紅毛城在哪個直轄市?', f: '淡水、九份、野柳都屬於哪個直轄市?', en: 'Which city are Danshui Old Street and Fort San Domingo in?' },
      why: { s: '都在新北市。', f: '淡水區、瑞芳區(九份)、萬里區(野柳)都屬新北市。', en: 'Danshui, Ruifang (Jiufen) and Wanli (Yehliu) are all districts of New Taipei.' } },
    { a: 'newtaipei', q: { s: '深坑豆腐、石碇、坪林這些木柵旁邊的地方屬於?', f: '木柵東邊的深坑、石碇、坪林屬於哪個直轄市?', en: 'Which city do Shenkeng, Shiding and Pinglin — right next to Muzha — belong to?' },
      why: { s: '深坑在新北市,就在木柵隔壁。', f: '木柵文山區的東邊緊鄰新北市深坑區,深坑以豆腐聞名。', en: 'Shenkeng, right next to Muzha, is in New Taipei and is famous for its tofu.' } },
    { a: 'taoyuan', q: { s: '台灣最大的國際機場在哪個城市?', f: '桃園國際機場位於?', en: 'Which city is Taiwan\'s biggest international airport in?' },
      why: { s: '桃園機場在桃園。', f: '桃園國際機場是台灣最大的機場,大部分國際航班從這裡起降。', en: 'Taoyuan International Airport is Taiwan\'s biggest airport, handling most international flights.' } },
    { a: 'taoyuan', q: { s: '台北往南,第一個碰到的直轄市?', f: '台北市、新北市以南的第一個直轄市是?', en: 'Heading south from Taipei, which city do you reach first?' },
      why: { s: '桃園在新北的南邊。', f: '桃園市 2014 年升格為直轄市,是台灣的工業重鎮。', en: 'Taoyuan, upgraded to a special municipality in 2014, is one of Taiwan\'s major industrial centres.' } },
    { a: 'taoyuan', q: { s: '石門水庫在哪個城市?', f: '供應北部用水的石門水庫位於?', en: 'Which city is Shimen Reservoir in?' },
      why: { s: '石門水庫在桃園。', f: '石門水庫位於桃園市大溪、龍潭一帶,提供桃園、新北的用水。', en: 'Shimen Reservoir sits between Daxi and Longtan in Taoyuan, supplying water to both Taoyuan and New Taipei.' } },
    { a: 'hsinchu', pic: 'map_lm_hsinchu', q: { s: '新竹米粉、貢丸是哪裡的名產?', f: '以米粉、貢丸聞名,又有科學園區的城市是?', en: 'Where are rice noodles and meatballs a local specialty, and there\'s also a science park?' },
      why: { s: '新竹。', f: '新竹因風大,適合曬米粉;新竹科學園區是台灣半導體重鎮。', en: 'Hsinchu\'s strong winds are perfect for drying rice noodles, and the Hsinchu Science Park is Taiwan\'s semiconductor hub.' } },
    { a: 'hsinchu', pic: 'map_lm_hsinchu', q: { s: '台灣的「矽谷」在哪裡?', f: '台灣最重要的科學園區、半導體產業中心在?', en: 'Where is Taiwan\'s \'Silicon Valley\'?' },
      why: { s: '新竹科學園區。', f: '台積電等公司總部在新竹科學園區,被稱為台灣矽谷。', en: 'TSMC and other major companies are headquartered at the Hsinchu Science Park, Taiwan\'s \'Silicon Valley\'.' } },
    { a: 'hsinchu', pic: 'map_lm_hsinchu', q: { s: '「風城」是哪個城市的別名?', f: '因為冬天風大而被稱為「風城」的是?', en: 'Which city\'s nickname is \'Wind City\' because of its strong winter winds?' },
      why: { s: '新竹風很大。', f: '新竹沿海平坦,東北季風長驅直入,冬天風速常居全台之冠。', en: 'Hsinchu\'s flat coastline lets the northeast monsoon blow straight through, giving it Taiwan\'s strongest winter winds.' } },
    { a: 'miaoli', q: { s: '大湖草莓、三義木雕在哪個縣?', f: '以草莓和木雕聞名,有很多客家人的縣是?', en: 'Which county is famous for strawberries and wood carving, with a large Hakka population?' },
      why: { s: '苗栗。', f: '苗栗大湖是草莓之鄉,三義以木雕聞名,客家人口比例很高。', en: 'Miaoli\'s Dahu is famous for strawberries, Sanyi for wood carving, and it has a large Hakka population.' } },
    { a: 'miaoli', q: { s: '新竹的南邊、台中的北邊是哪個縣?', f: '位於新竹與台中之間的縣是?', en: 'Which county lies between Hsinchu and Taichung?' },
      why: { s: '苗栗在中間。', f: '苗栗縣夾在新竹和台中之間,多丘陵地。', en: 'Miaoli, mostly hilly land, sits between Hsinchu and Taichung.' } },
    { a: 'miaoli', q: { s: '每年四、五月哪個縣的桐花最有名?', f: '客家桐花祭主要在哪個縣舉行?', en: 'Which county is best known for its tung blossoms every April and May?' },
      why: { s: '苗栗的油桐花很有名。', f: '油桐花四、五月開,像下雪一樣,苗栗是最主要的賞桐地區。', en: 'Tung blossoms bloom in April and May, covering the hills like snow — Miaoli is the best place to see them.' } },
    { a: 'taichung', pic: 'map_lm_taichung', q: { s: '太陽餅、鳳梨酥工廠是哪個城市的名產?', f: '以太陽餅聞名、台灣中部最大的直轄市是?', en: 'Which city is famous for sun cakes and is central Taiwan\'s biggest city?' },
      why: { s: '台中。', f: '台中是中部最大城市,人口第二多,太陽餅是知名伴手禮。', en: 'Taichung, central Taiwan\'s largest city with the second-highest population, is famous for its sun cakes.' } },
    { a: 'taichung', pic: 'map_lm_taichung', q: { s: '梨山和武陵農場在哪個直轄市?', f: '盛產高山水果的梨山屬於?', en: 'Which city are Lishan and Wuling Farm in?' },
      why: { s: '梨山在台中和平區。', f: '梨山位於台中市和平區,海拔約 2000 公尺,盛產水梨、蘋果和高山茶。', en: 'Lishan, in Taichung\'s Heping District, sits about 2000 metres up and grows pears, apples and high-mountain tea.' } },
    { a: 'taichung', pic: 'map_lm_taichung', q: { s: '台灣中部最大的港口?', f: '台中港位於哪個直轄市?', en: 'Which city has central Taiwan\'s biggest port?' },
      why: { s: '台中港在台中。', f: '台中港是台灣中部的國際商港,位於台中市梧棲區。', en: 'Taichung Port, central Taiwan\'s international commercial port, is in Wuqi District.' } },
    { a: 'changhua', q: { s: '八卦山大佛在哪個縣?', f: '八卦山大佛所在的縣是?', en: 'Which county is the Baguashan Buddha in?' },
      why: { s: '彰化。', f: '八卦山大佛高 22 公尺,是彰化的地標。', en: 'The 22-metre Baguashan Buddha is Changhua\'s landmark.' } },
    { a: 'changhua', q: { s: '「一府二鹿三艋舺」的鹿港在哪個縣?', f: '清代重要港口鹿港位於?', en: 'Which county is Lugang — the \'deer\' in the old saying \'first the capital, second Lugang, third Bangka\' — in?' },
      why: { s: '鹿港在彰化。', f: '鹿港曾是台灣第二大城,保留龍山寺、天后宮等古蹟和老街。', en: 'Lugang was once Taiwan\'s second-largest city and still has historic sites like Longshan Temple and Mazu Temple.' } },
    { a: 'changhua', q: { s: '台灣最重要的蔬菜產地之一,又有花卉的縣?', f: '以田尾花卉、溪湖葡萄聞名的縣是?', en: 'Which county is a major vegetable-growing area also known for flowers?' },
      why: { s: '彰化。', f: '彰化平原土地肥沃,田尾公路花園以花卉聞名,是台灣的菜園。', en: 'Changhua Plain\'s fertile soil makes it Taiwan\'s vegetable garden, and Tianwei is famous for its flower nurseries.' } },
    { a: 'nantou', pic: 'map_lm_nantou', q: { s: '日月潭在哪個縣?', f: '台灣最大的天然湖泊日月潭位於?', en: 'Which county is Sun Moon Lake in?' },
      why: { s: '日月潭在南投。', f: '日月潭位於南投縣魚池鄉,是邵族的故鄉。', en: 'Sun Moon Lake, in Nantou\'s Yuchi Township, is the homeland of the Thao people.' } },
    { a: 'nantou', pic: 'map_lm_nantou', q: { s: '台灣最高的山玉山,登山口在哪個縣?', f: '玉山主峰位於哪個縣?', en: 'Which county is Yushan, Taiwan\'s tallest mountain, in?' },
      why: { s: '玉山在南投(和嘉義交界)。', f: '玉山主峰 3952 公尺,位於南投縣信義鄉與嘉義縣、高雄市交界。', en: 'Yushan\'s main peak (3952 m) sits where Nantou\'s Xinyi Township meets Chiayi County and Kaohsiung.' } },
    { a: 'nantou', pic: 'map_lm_nantou', q: { s: '台灣地理中心碑在哪裡?', f: '台灣本島的地理中心位於哪個縣?', en: 'Which county holds the marker for the geographic centre of Taiwan?' },
      why: { s: '南投埔里。', f: '台灣地理中心碑在南投縣埔里鎮,南投是唯一不靠海的縣。', en: 'The marker for Taiwan\'s geographic centre is in Puli, Nantou — the only county with no coastline.' } },
    { a: 'yunlin', q: { s: '台灣最重要的稻米和蔬菜產地之一,有北港朝天宮的縣?', f: '北港朝天宮、古坑咖啡位於?', en: 'Which county, a major rice and vegetable producer, is home to Beigang Chaotian Temple?' },
      why: { s: '雲林。', f: '雲林縣是農業大縣,北港朝天宮是媽祖信仰中心,古坑以咖啡聞名。', en: 'Yunlin is a major farming county; Beigang Chaotian Temple is a hub of Mazu worship, and Gukeng is known for coffee.' } },
    { a: 'yunlin', q: { s: '濁水溪南邊、彰化的南邊是哪個縣?', f: '位於濁水溪以南、嘉義以北的縣是?', en: 'Which county lies south of the Zhuoshui River and south of Changhua?' },
      why: { s: '雲林。', f: '雲林縣北以濁水溪和彰化為界,南接嘉義。', en: 'Yunlin\'s northern border with Changhua is the Zhuoshui River, and it borders Chiayi to the south.' } },
    { a: 'yunlin', q: { s: '台灣最大的火力發電廠、六輕在哪個縣?', f: '台塑六輕工業區位於哪個縣的海邊?', en: 'Which county\'s coast is home to the Sixth Naphtha Cracker industrial complex?' },
      why: { s: '雲林麥寮。', f: '六輕位於雲林縣麥寮鄉,是台灣最大的石化工業區。', en: 'The Sixth Naphtha Cracker, Taiwan\'s biggest petrochemical complex, is in Mailiao, Yunlin.' } },
    { a: 'chiayi', q: { s: '阿里山在哪個縣?', f: '以日出、雲海、森林小火車聞名的阿里山位於?', en: 'Which county is Alishan, famous for its sunrise and forest railway, in?' },
      why: { s: '阿里山在嘉義。', f: '阿里山森林鐵路從嘉義市開到阿里山,是世界知名的高山鐵路。', en: 'The Alishan Forest Railway runs from Chiayi City up to Alishan — a world-famous mountain railway.' } },
    { a: 'chiayi', q: { s: '北回歸線經過哪個縣?', f: '北回歸線標誌塔位於嘉義和哪裡?', en: 'Which county does the Tropic of Cancer pass through?' },
      why: { s: '北回歸線經過嘉義。', f: '北回歸線通過嘉義縣水上鄉和花蓮,以南是熱帶、以北是副熱帶。', en: 'The Tropic of Cancer runs through Chiayi\'s Shuishang Township and Hualien, marking the line between tropical and subtropical climate.' } },
    { a: 'chiayi', q: { s: '哪個城市的火雞肉飯最有名?', f: '以火雞肉飯聞名的城市是?', en: 'Which city is famous for turkey rice?' },
      why: { s: '嘉義火雞肉飯。', f: '嘉義市的火雞肉飯全台聞名,嘉義縣有阿里山和東石漁港。', en: 'Chiayi City\'s turkey rice is famous islandwide; Chiayi County is home to Alishan and Dongshi Fishing Port.' } },
    { a: 'tainan', pic: 'map_lm_tainan', q: { s: '安平古堡、赤崁樓在哪裡?', f: '荷蘭人建的熱蘭遮城(安平古堡)位於?', en: 'Which city are Anping Fort and Chihkan Tower in?' },
      why: { s: '台南。', f: '台南是台灣最早開發的城市,古蹟最多,清代是台灣府所在地。', en: 'Tainan, Taiwan\'s earliest-developed city, has the most historic sites and was the seat of Taiwan Prefecture in the Qing era.' } },
    { a: 'tainan', pic: 'map_lm_tainan', q: { s: '台灣哪個城市有最多廟宇?', f: '廟宇數量最多、被稱為「府城」的是?', en: 'Which city has the most temples in Taiwan?' },
      why: { s: '台南府城。', f: '台南廟宇超過 1600 座,小吃如擔仔麵、碗粿也很有名。', en: 'Tainan has over 1600 temples, and its snacks like danzai noodles and steamed rice cakes are famous too.' } },
    { a: 'tainan', pic: 'map_lm_tainan', q: { s: '烏山頭水庫和嘉南大圳灌溉哪一帶?', f: '八田與一設計的嘉南大圳,水庫位於?', en: 'Which city are the Wushantou Reservoir and Chianan Canal in?' },
      why: { s: '烏山頭水庫在台南。', f: '烏山頭水庫位於台南市官田區,嘉南大圳灌溉嘉義、台南的平原。', en: 'Wushantou Reservoir is in Tainan\'s Guantian District; the Chianan Canal it feeds irrigates the plains of Chiayi and Tainan.' } },
    { a: 'kaohsiung', pic: 'map_lm_kaohsiung', q: { s: '台灣最大的港口在哪裡?', f: '台灣貨櫃吞吐量最大的港口是?', en: 'Where is Taiwan\'s biggest port?' },
      why: { s: '高雄港。', f: '高雄港是台灣第一大港,世界重要的貨櫃港。', en: 'Kaohsiung Port is Taiwan\'s biggest port and a major container port worldwide.' } },
    { a: 'kaohsiung', pic: 'map_lm_kaohsiung', q: { s: '愛河、駁二、蓮池潭在哪個城市?', f: '愛河流經哪個直轄市的市區?', en: 'Which city are the Love River, Pier-2 Art Center and Lotus Pond in?' },
      why: { s: '高雄。', f: '愛河、蓮池潭、駁二藝術特區都在高雄市。', en: 'The Love River, Lotus Pond and Pier-2 Art Center are all in Kaohsiung.' } },
    { a: 'kaohsiung', pic: 'map_lm_kaohsiung', q: { s: '南台灣最大的城市?', f: '台灣南部人口最多的直轄市是?', en: 'Which is southern Taiwan\'s biggest city?' },
      why: { s: '高雄。', f: '高雄市人口約 270 萬,是南部最大的城市和工業中心。', en: 'Kaohsiung, with about 2.7 million people, is southern Taiwan\'s largest city and industrial centre.' } },
    { a: 'pingtung', pic: 'map_lm_pingtung', q: { s: '墾丁在哪個縣?', f: '台灣最南端的鵝鑾鼻燈塔和墾丁國家公園位於?', en: 'Which county is Kenting in?' },
      why: { s: '屏東。', f: '墾丁國家公園位於屏東縣恆春半島,鵝鑾鼻是台灣最南點。', en: 'Kenting National Park is on Pingtung\'s Hengchun Peninsula; Eluanbi is Taiwan\'s southernmost point.' } },
    { a: 'pingtung', pic: 'map_lm_pingtung', q: { s: '台灣最大的離島小琉球屬於哪個縣?', f: '以綠蠵龜聞名的小琉球位於?', en: 'Which county does Xiaoliuqiu, Taiwan\'s largest outlying island, belong to?' },
      why: { s: '小琉球屬於屏東。', f: '小琉球是台灣唯一的珊瑚礁島,綠蠵龜很多,屬屏東縣琉球鄉。', en: 'Xiaoliuqiu, Taiwan\'s only coral reef island with plenty of green sea turtles, belongs to Pingtung\'s Liuqiu Township.' } },
    { a: 'pingtung', pic: 'map_lm_pingtung', q: { s: '黑鮪魚季在哪個縣的東港?', f: '東港黑鮪魚、屏東蓮霧的產地是?', en: 'Which county\'s Donggang holds the bluefin tuna festival?' },
      why: { s: '屏東。', f: '屏東東港每年 4~6 月有黑鮪魚季,屏東也是蓮霧、芒果的產地。', en: 'Pingtung\'s Donggang holds a bluefin tuna festival every April to June; Pingtung also grows wax apples and mangoes.' } },
    { a: 'yilan', pic: 'map_lm_yilan', q: { s: '童玩節、蘭陽平原在哪個縣?', f: '從台北開雪山隧道就到的縣是?', en: 'Which county has the Children\'s Folklore Festival and the Lanyang Plain?' },
      why: { s: '宜蘭。', f: '雪山隧道 2006 年通車,台北到宜蘭只要一小時,宜蘭童玩節每年夏天舉行。', en: 'The Xueshan Tunnel opened in 2006, cutting Taipei-to-Yilan travel to just an hour; Yilan\'s Children\'s Folklore Festival runs every summer.' } },
    { a: 'yilan', pic: 'map_lm_yilan', q: { s: '龜山島在哪個縣的外海?', f: '形狀像烏龜的龜山島位於哪個縣外海?', en: 'Off which county\'s coast is turtle-shaped Turtle Island?' },
      why: { s: '龜山島在宜蘭外海。', f: '龜山島是活火山島,宜蘭人叫它「龜山」,是宜蘭的象徵。', en: 'Turtle Island is an active volcanic island that locals call \'Turtle Mountain\' — a symbol of Yilan.' } },
    { a: 'yilan', pic: 'map_lm_yilan', q: { s: '東北季風時,和基隆一樣很會下雨的東北部縣是?', f: '台灣東北部、冬天多雨的縣是?', en: 'Which northeastern county, like Keelung, gets heavy rain from the northeast monsoon?' },
      why: { s: '宜蘭。', f: '宜蘭位於東北季風迎風面,冬天陰雨綿綿,有「竹風蘭雨」之說。', en: 'Yilan faces the northeast monsoon head-on, so winters are grey and rainy — as the saying goes, \'wind in Hsinchu, rain in Yilan\'.' } },
    { a: 'hualien', pic: 'map_lm_hualien', q: { s: '太魯閣國家公園在哪個縣?', f: '以大理岩峽谷聞名的太魯閣位於?', en: 'Which county is Taroko National Park in?' },
      why: { s: '花蓮。', f: '太魯閣峽谷是立霧溪切穿大理岩形成,位於花蓮縣。', en: 'Taroko Gorge, carved by the Liwu River cutting through marble, is in Hualien County.' } },
    { a: 'hualien', pic: 'map_lm_hualien', q: { s: '台灣面積最大的縣是?', f: '土地面積最大的縣是?', en: 'Which is Taiwan\'s largest county by area?' },
      why: { s: '花蓮縣最大。', f: '花蓮縣面積約 4629 平方公里,是台灣最大的縣,但人口很少。', en: 'Hualien, at about 4629 square kilometres, is Taiwan\'s largest county by area but has a small population.' } },
    { a: 'hualien', pic: 'map_lm_hualien', q: { s: '大理石和阿美族豐年祭在哪個縣最有名?', f: '盛產大理石、阿美族人口最多的縣是?', en: 'Which county is best known for marble and has the largest Amis population?' },
      why: { s: '花蓮。', f: '花蓮出產大理石,阿美族是花蓮人數最多的原住民族。', en: 'Hualien produces marble, and the Amis are its largest Indigenous group.' } },
    { a: 'taitung', pic: 'map_lm_taitung', q: { s: '蘭嶼、綠島在哪個縣的外海?', f: '達悟族居住的蘭嶼屬於哪個縣?', en: 'Off which county\'s coast are Orchid Island and Green Island?' },
      why: { s: '蘭嶼、綠島都是台東的。', f: '蘭嶼鄉、綠島鄉都屬台東縣。', en: 'Orchid Island Township and Green Island Township both belong to Taitung County.' } },
    { a: 'taitung', pic: 'map_lm_taitung', q: { s: '熱氣球嘉年華在哪個縣的鹿野?', f: '台灣熱氣球嘉年華在哪裡舉行?', en: 'Which county\'s Luye holds the hot air balloon festival?' },
      why: { s: '台東鹿野高台。', f: '台東鹿野高台每年夏天舉辦熱氣球嘉年華,台東也以釋迦聞名。', en: 'Taitung\'s Luye Highland holds a hot air balloon festival every summer; Taitung is also known for sugar apples.' } },
    { a: 'taitung', pic: 'map_lm_taitung', q: { s: '台灣本島東南邊、花蓮南邊的縣?', f: '位於花蓮以南、面向太平洋的縣是?', en: 'Which county lies southeast of the main island, south of Hualien?' },
      why: { s: '台東。', f: '台東縣位於台灣東南部,東臨太平洋,有海岸山脈和縱谷。', en: 'Taitung, in Taiwan\'s southeast, faces the Pacific and has both the Coastal Range and the Rift Valley.' } },
    { a: 'penghu', pic: 'map_lm_penghu', q: { s: '台灣有名的「風櫃」「雙心石滬」在哪裡?', f: '雙心石滬、跨海大橋位於?', en: 'Where are Taiwan\'s famous \'wind cabinet\' and heart-shaped stone weirs?' },
      why: { s: '澎湖。', f: '雙心石滬在澎湖七美,石滬是古人用石頭堆的捕魚陷阱。', en: 'The heart-shaped stone weirs are in Qimei, Penghu — ancient stone traps for catching fish.' } },
    { a: 'penghu', pic: 'map_lm_penghu', q: { s: '台灣海峽中的群島縣?', f: '位於台灣海峽、由 90 個島組成的縣是?', en: 'Which county is an archipelago in the Taiwan Strait made up of 90 islands?' },
      why: { s: '澎湖群島。', f: '澎湖有 90 個島嶼,以玄武岩地形和風大聞名。', en: 'Penghu\'s 90 islands are famous for their basalt landscape and strong winds.' } },
    { a: 'penghu', pic: 'map_lm_penghu', q: { s: '哪個縣冬天風最大、種不了高的樹?', f: '因冬天東北季風強而有「風島」之稱的離島是?', en: 'Which county has such strong winter winds that tall trees can\'t grow there?' },
      why: { s: '澎湖風超大。', f: '澎湖冬天東北季風強勁,居民用硓𥑮石(珊瑚礁石)砌牆擋風保護菜園。', en: 'Penghu\'s fierce winter winds led locals to build coral-stone walls to shelter their vegetable gardens.' } },
    { a: 'taipei', pic: 'map_lm_taipei',   q: { s: '我們的學校在哪個城市?', f: '力行國小位於文山區木柵,請點出所屬的直轄市。', en: 'Which city is our school in?' },
      why: { s: '木柵在台北市文山區。', f: '台北市位於台北盆地,文山區在市區南緣、緊鄰新北市新店與深坑。', en: 'Muzha is in Taipei\'s Wenshan District, on the southern edge of the Taipei Basin next to New Taipei\'s Xindian and Shenkeng.' } , img: '台北101.jpg' },
    { a: 'yilan', pic: 'map_lm_yilan',    q: { s: '從台北往東南,雪山隧道通到哪裡?', f: '國道五號雪山隧道穿過雪山山脈後抵達的縣是?', en: 'Heading southeast from Taipei, where does the Xueshan Tunnel come out?' },
      why: { s: '雪隧通到宜蘭。', f: '雪山隧道全長 12.9 公里,大幅縮短台北到宜蘭的車程,是台灣最長的公路隧道。', en: 'The 12.9 km Xueshan Tunnel, Taiwan\'s longest road tunnel, greatly shortened the drive from Taipei to Yilan.' } },
    { a: 'hualien', pic: 'map_lm_hualien',  q: { s: '太魯閣峽谷在哪裡?', f: '立霧溪切穿大理岩形成的太魯閣峽谷位於哪一縣?', en: 'Which county is Taroko Gorge in?' },
      why: { s: '太魯閣在花蓮。', f: '花蓮位於台灣東部,面積為全台之最;太魯閣峽谷是板塊抬升與河流下切共同作用的成果。', en: 'Hualien, on Taiwan\'s east coast, is the largest county by area; Taroko Gorge formed from tectonic uplift combined with river erosion.' } },
    { a: 'penghu', pic: 'map_lm_penghu',   q: { s: '哪裡是很多小島組成、有柱狀玄武岩?', f: '由約 90 個島嶼組成、以柱狀玄武岩地景聞名的縣是?', en: 'Which county is made up of many small islands with columnar basalt?' },
      why: { s: '澎湖在台灣西邊的海上。', f: '澎湖群島位於台灣海峽,玄武岩來自約 1700 萬年前的海底火山噴發。', en: 'The Penghu Islands sit in the Taiwan Strait; their basalt formed from undersea volcanic eruptions about 17 million years ago.' } },
    { a: 'nantou', pic: 'map_lm_nantou',   q: { s: '哪一個縣完全沒有靠海?', f: '台灣本島唯一不臨海的縣是?', en: 'Which county is completely landlocked?' },
      why: { s: '南投在中間,碰不到海。', f: '南投縣是台灣唯一的內陸縣,日月潭與合歡山都在境內。', en: 'Nantou is Taiwan\'s only landlocked county, home to both Sun Moon Lake and Hehuan Mountain.' } , img: '日月潭.jpg' },
    { a: 'kaohsiung', pic: 'map_lm_kaohsiung',q: { s: '台灣南部最大的港口城市?', f: '擁有台灣第一大港、位於西南部的直轄市是?', en: 'Which is southern Taiwan\'s biggest port city?' },
      why: { s: '高雄有很大的港口。', f: '高雄港為台灣最大貨櫃港,高雄市於 2010 年與原高雄縣合併。', en: 'Kaohsiung Port is Taiwan\'s biggest container port; Kaohsiung City merged with the former Kaohsiung County in 2010.' } },
    { a: 'taitung', pic: 'map_lm_taitung',  q: { s: '搭火車往東南邊最遠的縣,綠島在它外海。', f: '綠島與蘭嶼隸屬於哪一個縣?', en: 'Which is the farthest county southeast by train, with Green Island off its coast?' },
      why: { s: '台東在東南邊。', f: '台東縣位於花東縱谷南段,轄有綠島鄉與蘭嶼鄉兩個離島鄉。', en: 'Taitung sits at the southern end of the Huadong Valley and governs the outlying Green Island and Orchid Island townships.' } , img: '蘭嶼.jpg' },
    { a: 'hsinchu', pic: 'map_lm_hsinchu',  q: { s: '有很多科技公司、風很大的城市?', f: '以科學園區與「風城」之稱聞名的縣市是?', en: 'Which city has many tech companies and very strong winds?' },
      why: { s: '新竹風很大。', f: '新竹因地形與東北季風產生強勁的九降風,同時是台灣半導體產業重鎮。', en: 'Hsinchu\'s terrain and the northeast monsoon combine to create its famous strong winds, and it\'s also Taiwan\'s semiconductor hub.' } },
    { a: 'tainan', pic: 'map_lm_tainan',   q: { s: '台灣最早的城市,有很多古蹟。', f: '荷蘭時期即為政經中心、古蹟密度最高的直轄市是?', en: 'Taiwan\'s oldest city, with many historic sites?' },
      why: { s: '台南很古老。', f: '台南自 17 世紀即為台灣政治中心,赤崁樓、安平古堡皆位於此。', en: 'Tainan has been Taiwan\'s political centre since the 17th century, home to both Chihkan Tower and Anping Fort.' } },
    { a: 'keelung', pic: 'map_lm_keelung',  q: { s: '台北北邊的港口,常常下雨。', f: '位於台灣北部海岸、有「雨港」之稱的港口城市是?', en: 'The port city north of Taipei that often gets rain?' }   /* ★ v1.3.1 原「本島最北端」是新北富貴角,修正 */,
      why: { s: '基隆很常下雨。', f: '基隆位於東北季風迎風面,年降雨日數居全台之冠。', en: 'Keelung faces the northeast monsoon head-on and has more rainy days per year than anywhere else in Taiwan.' } },
    { a: 'taichung', pic: 'map_lm_taichung', q: { s: '台灣中部最大的城市。', f: '位於台中盆地、人口居全台第二的直轄市是?', en: 'Central Taiwan\'s biggest city?' },
      why: { s: '台中在中間偏西。', f: '台中市位於中部,氣候相對乾爽,舊稱大墩。', en: 'Taichung, in central Taiwan, has a relatively dry climate and was once called Dadun.' } , img: '台中鳳梨酥工廠.jpg' },
    { a: 'pingtung', pic: 'map_lm_pingtung', q: { s: '台灣最南邊的縣,有墾丁。', f: '國境之南、墾丁國家公園所在的縣是?', en: 'Taiwan\'s southernmost county, home to Kenting?' },
      why: { s: '屏東在最下面。', f: '屏東縣最南端的鵝鑾鼻是台灣本島最南點,屬熱帶季風氣候。', en: 'Pingtung\'s southern tip, Eluanbi, is the southernmost point of mainland Taiwan and has a tropical monsoon climate.' } },
    { a: 'taipei', q: { s: "台北 101 大樓在哪個城市?", f: "高 508 公尺、曾是世界第一高樓的台北 101 位於哪個直轄市?", en: 'Which city is the 508-metre Taipei 101 tower in?' },
      why: { s: "台北101在台北市信義區。", f: "台北 101 位於台北市信義區,2004 年落成時是世界最高樓。", en: 'Taipei 101 is in Xinyi District. When it was completed in 2004, it was the world\'s tallest building.' } },
    { a: 'taipei', q: { s: "總統府在哪個城市?", f: "中華民國總統府所在的直轄市是?", en: 'Which city is the Presidential Office Building in?' },
      why: { s: "總統府在台北市。", f: "總統府位於台北市中正區,建築建於日治時期,原為台灣總督府。", en: 'The Presidential Office is in Taipei\'s Zhongzheng District. It was built during the Japanese colonial era as the Office of the Governor-General.' } },
    { a: 'newtaipei', q: { s: "九份老街在哪裡?", f: "以山城夜景與芋圓聞名的九份老街隸屬哪個直轄市?", en: 'Which city is Jiufen Old Street in?' },
      why: { s: "九份在新北市瑞芳區。", f: "九份位於新北市瑞芳區,早年因採金而興盛,現為知名觀光老街。", en: 'Jiufen is in New Taipei\'s Ruifang District. It boomed from gold mining and is now a popular old-street tourist spot.' } },
    { a: 'newtaipei', q: { s: "淡水老街和紅毛城在哪個縣市?", f: "淡水河出海口的淡水老街、紅毛城位於哪個直轄市?", en: 'Which city are Danshui Old Street and Fort San Domingo in?' },
      why: { s: "淡水在新北市。", f: "淡水區屬新北市,紅毛城是西班牙、荷蘭人留下的古堡。", en: 'Danshui is a district of New Taipei; Fort San Domingo was left behind by the Spanish and Dutch.' } },
    { a: 'taoyuan', q: { s: "台灣最大的國際機場在哪裡?", f: "台灣最主要的國際機場——桃園國際機場位於哪個直轄市?", en: 'Where is Taiwan\'s main international airport?' },
      why: { s: "桃園機場在桃園市。", f: "桃園國際機場位於桃園市大園區,是台灣對外的主要空中門戶。", en: 'Taoyuan International Airport, in Dayuan District, is Taiwan\'s main gateway to the world.' } },
    { a: 'taoyuan', q: { s: "大溪老街和大溪豆干在哪個縣市?", f: "以豆干與巴洛克式街屋聞名的大溪老街位於?", en: 'Which city is Daxi Old Street, famous for dried tofu, in?' },
      why: { s: "大溪在桃園市。", f: "大溪區屬桃園市,老街建築是日治時期留下的巴洛克風格牌樓。", en: 'Daxi is a district of Taoyuan; its old street\'s baroque facades date from the Japanese colonial era.' } },
    { a: 'hsinchu', q: { s: "貢丸和米粉最有名的城市是?", f: "以貢丸、米粉聞名,又稱「風城」的縣市是?", en: 'Which city is best known for meatballs and rice noodles?' },
      why: { s: "新竹的貢丸和米粉很有名。", f: "新竹的強風有助於曬米粉,貢丸與米粉是當地名產。", en: 'Hsinchu\'s strong winds help dry rice noodles, making both meatballs and noodles local specialties.' } },
    { a: 'miaoli', q: { s: "三義木雕、大湖草莓在哪個縣?", f: "以三義木雕與大湖草莓聞名的縣是?", en: 'Which county is known for wood carving and strawberries?' },
      why: { s: "苗栗有木雕和草莓。", f: "三義與大湖都在苗栗縣,分別以木雕產業與草莓觀光農業聞名。", en: 'Sanyi and Dahu, both in Miaoli, are known for wood carving and strawberry farming respectively.' } },
    { a: 'taichung', q: { s: "逢甲夜市在哪個城市?", f: "全台知名的逢甲夜市位於哪個直轄市?", en: 'Which city is Fengjia Night Market in?' },
      why: { s: "逢甲夜市在台中市。", f: "逢甲夜市位於台中市西屯區逢甲大學旁,是台灣最大的夜市之一。", en: 'Fengjia Night Market, next to Feng Chia University in Taichung\'s Xitun District, is one of Taiwan\'s biggest night markets.' } },
    { a: 'changhua', q: { s: "八卦山大佛在哪個縣?", f: "坐在八卦山上俯瞰市區的大佛位於哪個縣?", en: 'Which county is the Baguashan Buddha in?' },
      why: { s: "八卦山大佛在彰化。", f: "八卦山大佛位於彰化市,高約 22 公尺,是彰化的地標。", en: 'The 22-metre Baguashan Buddha in Changhua City is the county\'s landmark.' } },
    { a: 'changhua', q: { s: "鹿港老街和鹿港天后宮在哪個縣?", f: "「一府二鹿三艋舺」的「鹿」——鹿港位於哪個縣?", en: 'Which county is Lugang Old Street and its Mazu Temple in?' },
      why: { s: "鹿港在彰化縣。", f: "鹿港鎮屬彰化縣,清代是台灣中部最重要的港口。", en: 'Lugang, a town in Changhua County, was central Taiwan\'s most important port during the Qing dynasty.' } },
    { a: 'nantou', q: { s: "清境農場和綿羊秀在哪個縣?", f: "高山上的清境農場、綿羊秀位於哪個縣?", en: 'Which county is Cingjing Farm and its sheep show in?' },
      why: { s: "清境農場在南投縣。", f: "清境農場位於南投縣仁愛鄉,海拔約 1700 公尺,以綿羊與高山景觀聞名。", en: 'Cingjing Farm, in Nantou\'s Ren\'ai Township at about 1700 metres, is famous for its sheep and mountain scenery.' } },
    { a: 'yunlin', q: { s: "北港朝天宮在哪個縣?", f: "台灣媽祖信仰重鎮之一的北港朝天宮位於哪個縣?", en: 'Which county is Beigang Chaotian Temple in?' },
      why: { s: "北港在雲林縣。", f: "北港鎮屬雲林縣,朝天宮建於清朝,每年媽祖遶境非常熱鬧。", en: 'Beigang is a town in Yunlin County; its Chaotian Temple, built in the Qing dynasty, holds a lively Mazu procession every year.' } },
    { a: 'yunlin', q: { s: "台灣最重要的蔬菜產地之一、被稱為「農業首都」的縣是?", f: "供應全台大量蔬菜與稻米、被稱為農業大縣的是?", en: 'Which county, known as the \'farming capital\', supplies a huge share of Taiwan\'s vegetables and rice?' },
      why: { s: "雲林是農業大縣。", f: "雲林縣平原廣大,蔬菜、稻米、花生產量都居全台前列。", en: 'Yunlin\'s broad plains produce some of Taiwan\'s highest yields of vegetables, rice and peanuts.' } },
    { a: 'chiayi', q: { s: "阿里山看日出和森林小火車在哪個縣?", f: "以日出、雲海與森林鐵路聞名的阿里山位於哪個縣?", en: 'Which county is Alishan, famous for sunrise views and its forest railway, in?' },
      why: { s: "阿里山在嘉義縣。", f: "阿里山位於嘉義縣,森林鐵路是日治時期為運木材建造的。", en: 'Alishan is in Chiayi County; its forest railway was built during the Japanese colonial era to transport timber.' } },
    { a: 'tainan', q: { s: "安平古堡在哪個城市?", f: "荷蘭人建造、原名熱蘭遮城的安平古堡位於?", en: 'Which city is Anping Fort in?' },
      why: { s: "安平古堡在台南市。", f: "安平古堡位於台南市安平區,是荷蘭東印度公司 1624 年起興建的城堡。", en: 'Anping Fort, in Tainan\'s Anping District, was built by the Dutch East India Company starting in 1624.' } },
    { a: 'tainan', q: { s: "牛肉湯和擔仔麵最有名的城市是?", f: "以牛肉湯、擔仔麵、碗粿等小吃聞名的「美食之都」是?", en: 'Which city is the \'food capital\', famous for beef soup and danzai noodles?' },
      why: { s: "台南是美食之都。", f: "台南保留許多百年老店,小吃文化聞名全台。", en: 'Tainan has kept many century-old shops, and its snack food culture is famous islandwide.' } },
    { a: 'kaohsiung', q: { s: "愛河和駁二藝術特區在哪個城市?", f: "流過市區的愛河與舊倉庫改造的駁二藝術特區位於?", en: 'Which city are the Love River and Pier-2 Art Center in?' },
      why: { s: "愛河在高雄市。", f: "愛河貫穿高雄市區,駁二藝術特區由舊港區倉庫改造而成。", en: 'The Love River runs through downtown Kaohsiung; the Pier-2 Art Center was converted from old port warehouses.' } },
    { a: 'kaohsiung', q: { s: "蓮池潭的龍虎塔在哪個城市?", f: "從龍口進、虎口出的龍虎塔位於哪個直轄市?", en: 'Which city is the Dragon and Tiger Pagodas at Lotus Pond in?' },
      why: { s: "龍虎塔在高雄左營。", f: "龍虎塔位於高雄市左營區蓮池潭畔,是著名地標。", en: 'The Dragon and Tiger Pagodas, beside Lotus Pond in Kaohsiung\'s Zuoying District, are a famous landmark.' } },
    { a: 'pingtung', q: { s: "小琉球屬於哪個縣?", f: "以綠蠵龜聞名的離島小琉球隸屬哪個縣?", en: 'Which county does Xiaoliuqiu belong to?' },
      why: { s: "小琉球屬於屏東縣。", f: "小琉球(琉球鄉)屬屏東縣,是台灣唯一的珊瑚礁離島。", en: 'Xiaoliuqiu (Liuqiu Township) belongs to Pingtung County and is Taiwan\'s only coral reef outlying island.' } },
    { a: 'yilan', q: { s: "冬山河童玩節在哪個縣?", f: "每年夏天舉辦國際童玩節的冬山河位於哪個縣?", en: 'Which county is Dongshan River, home to the Children\'s Folklore Festival, in?' },
      why: { s: "童玩節在宜蘭。", f: "宜蘭國際童玩節在冬山河親水公園舉辦,是台灣夏天最受歡迎的親子活動之一。", en: 'Yilan\'s International Children\'s Folklore Festival is held at Dongshan River Water Park, one of Taiwan\'s most popular summer family events.' } },
    { a: 'yilan', q: { s: "龜山島在哪個縣的外海?", f: "形狀像烏龜、有海底溫泉的龜山島隸屬哪個縣?", en: 'Off which county\'s coast is Turtle Island?' },
      why: { s: "龜山島在宜蘭外海。", f: "龜山島位於宜蘭頭城外海,是活火山島,島邊海水因海底溫泉而變色。", en: 'Turtle Island, off Yilan\'s Toucheng coast, is an active volcanic island where undersea hot springs colour the surrounding water.' } },
    { a: 'hualien', q: { s: "七星潭的礫石海灘在哪個縣?", f: "以鵝卵石海灘和清澈海水聞名的七星潭位於?", en: 'Which county is Qixingtan\'s pebble beach in?' },
      why: { s: "七星潭在花蓮。", f: "七星潭位於花蓮市北邊,月牙形的礫石海灘面對太平洋。", en: 'Qixingtan, north of Hualien City, has a crescent-shaped pebble beach facing the Pacific.' } },
    { a: 'taitung', q: { s: "熱氣球嘉年華在哪個縣?", f: "每年夏天在鹿野高台舉辦熱氣球嘉年華的縣是?", en: 'Which county holds the hot air balloon festival every summer?' },
      why: { s: "熱氣球在台東鹿野。", f: "台東鹿野高台每年 7~8 月舉辦熱氣球嘉年華。", en: 'Taitung\'s Luye Highland holds its hot air balloon festival every July and August.' } },
    { a: 'penghu', q: { s: "雙心石滬在哪個縣?", f: "漁民用石頭堆成、形狀像兩顆心的石滬在哪個離島縣?", en: 'Which outlying-island county are the heart-shaped stone weirs in?' },
      why: { s: "雙心石滬在澎湖七美。", f: "雙心石滬位於澎湖七美,是古老的捕魚陷阱,退潮時魚困在石滬裡。", en: 'The heart-shaped stone weirs in Qimei, Penghu, are ancient fish traps — at low tide, fish get stranded inside them.' } },
    { a: 'keelung', q: { s: "廟口夜市和和平島在哪個城市?", f: "以廟口夜市和和平島地質公園聞名的港口城市是?", en: 'Which city are the temple-square night market and Heping Island in?' },
      why: { s: "廟口夜市在基隆。", f: "基隆廟口夜市圍繞奠濟宮,和平島有海蝕地形與豆腐岩。", en: 'Keelung\'s Miaokou Night Market surrounds Dianji Temple; Heping Island has sea-eroded rock formations, including \'tofu rocks\'.' } }
  ]
},

/* ══ 6 ══ 木柵・台灣時光機 ══════════════════════════ 社會·歷史 ══ */
{
  id: 'history',
  tag: '社會', tagEn: 'Social',   /* ★ v1.10.4 老師:關卡卡片左上角科目小標籤 */
  icon: '🏯',
  color: '#9a6bbf',
  subject: '社會 · 歷史與文化資產', subjectEn: 'Social Studies · History',
  name: { s: '時光小旅人', f: '木柵時光機大旅行', en: 'Time Traveler' },   /* ★ v1.7.0 老師:關卡名稱重新設計得更活潑(原 s「台灣時光機」f「木柵・台灣時光機」) */
  diff: 3,
  skills: ['閱讀理解', '記憶'], skillsEn: ['Reading', 'Memory'],
  thumb: '日月潭.png',
  bgm: 'bgm-taiwan-boss-2',   /* ★ v1.30.0 老師需求:15 款各換不同戰鬥曲,依文化適宜性挑選—台灣歷史文化資產(荷治/明鄭/清代/日治)配台灣BOSS戰鬥BGM2(原 bgm-taiwan-cutscene) */   /* ★ v1.3.0 遊戲中 BGM(index.html 的 <audio id>,沿用主程式既有曲) */
  amb: '時空穿梭.gif',   /* ★ v1.3.0 題卡橫幅上的環境動態 GIF(沿用主程式素材,已驗 200) */
  story: {
    s: '坐上時光機,回到台灣的過去。',
    f: '台灣時光機啟動了。從荷蘭人、鄭成功到日治時期,每一站都有一段故事等你回答。',
    en: 'Hop in the time machine and visit Taiwan\'s past.'   /* ★ v1.11.0 英文版 */
  },
  goal: {
    s: '認識木柵和台灣的老故事。',
    f: '認識木柵地名由來、指南宮等在地文化資產,以及台灣歷史的重要分期。',
    en: 'Learn old stories of Muzha and Taiwan.'   /* ★ v1.11.0 英文版 */
  },
  how: {
    s: '看題目,選出正確的答案。',
    f: '每題四個選項,選完會說明答案背後的歷史脈絡;答錯不扣分,但會中斷連擊。',
    en: 'Read the question and pick the right answer.'   /* ★ v1.11.0 英文版 */
  },
  engine: 'quiz',
  pick: 15,   /* ★ v1.29.0 戰鬥模式:每局抽 15 題(KO=答對 10,留 5 題容錯)(原 pick:12) ｜ ★ v1.7.0 題庫擴充後每局隨機抽 12 題(每次玩到的不同) */
  time: 20,
  questions: [
    /* ★ v1.9.0 老師裁定「丙」第 3 批(各關 +50):以下 51 題,題圖依主題沿用既有 hi01~hi12 */
    { pic: 'history_hi01', q: { s: '木柵以前的柵欄是用什麼做的?', f: '「木柵」地名中的柵欄材質是?' , en: 'What was the fence in \'Muzha\' (wooden fence) made of?' }, o: ['鐵', '木頭', '竹子', '石頭'], oen: ['Iron', 'Wood', 'Bamboo', 'Stone'], a: 1,
      why: { s: '用木頭圍起來的柵欄。', f: '清代漢人入墾時以木材設柵防禦,地名由此而來。', en: 'Qing-dynasty Han settlers built a wooden fence for defence — that\'s where the name comes from.' } },
    { pic: 'history_hi01', q: { s: '木柵在台北市的哪一區?', f: '木柵屬於台北市的?' , en: 'Which district of Taipei is Muzha in?' }, o: ['大安區', '文山區', '中山區', '士林區'], oen: ['Da\'an District', 'Wenshan District', 'Zhongshan District', 'Shilin District'], a: 1,
      why: { s: '木柵在文山區。', f: '文山區包含木柵與景美,是台北市最南邊的行政區。', en: 'Wenshan District, which includes Muzha and Jingmei, is Taipei\'s southernmost district.' } },
    { pic: 'history_hi01', q: { s: '文山區的「文山」名字怎麼來的?', f: '「文山」之名源自清代的?' , en: 'Where does the name \'Wenshan\' come from?' }, o: ['文山堡(拳山堡改名)', '一座叫文山的山', '文具店很多', '一位姓文的人'], oen: ['Wenshan Precinct (renamed from Quanshan)', 'A mountain called Wenshan', 'Lots of stationery shops', 'A person named Wen'], a: 0,
      why: { s: '以前這裡叫拳山堡,後來改叫文山。', f: '清代這一帶屬「拳山堡」,日治時期因「拳山」不雅改稱「文山」,沿用至今。', en: 'This area was called Quanshan Precinct in the Qing dynasty; during Japanese rule it was renamed Wenshan since \'Quanshan\' sounded unrefined, and the name has stuck ever since.' } },
    { pic: 'history_hi01', q: { s: '木柵最早開墾的人主要來自哪裡?', f: '清代來木柵開墾的漢人多來自?' , en: 'Where were most of the Han settlers who first cleared land in Muzha from?' }, o: ['福建泉州、漳州', '浙江杭州、寧波', '江蘇南京、蘇州', '廣東潮州、梅州'], oen: ['Quanzhou and Zhangzhou, Fujian', 'Hangzhou and Ningbo, Zhejiang', 'Nanjing and Suzhou, Jiangsu', 'Chaozhou and Meizhou, Guangdong'], a: 0,
      why: { s: '大多是福建來的。', f: '清代渡海來台的移民以福建泉州、漳州人最多,木柵也不例外。', en: 'Most Qing-era migrants who crossed to Taiwan came from Quanzhou and Zhangzhou in Fujian, and Muzha was no exception.' } },
    { pic: 'history_hi01', q: { s: '木柵最早的居民是誰?', f: '漢人來之前,木柵一帶的原住民是?' , en: 'Who were Muzha\'s earliest residents?' }, o: ['蘭嶼的達悟族', '東部的阿美族', '平埔族凱達格蘭族', '高山族布農族'], oen: ['The Tao (Yami) people of Orchid Island', 'The Amis of eastern Taiwan', 'The Ketagalan, a Pingpu (plains) people', 'The Bunun, a highland people'], a: 2,
      why: { s: '原本住著平埔族。', f: '台北盆地原是凱達格蘭族等平埔族的生活範圍,漢人入墾後逐漸融合。', en: 'The Taipei Basin was originally home to Pingpu (plains Indigenous) peoples like the Ketagalan, who gradually blended with Han settlers over time.' } },
    { pic: 'history_hi02', q: { s: '貓空的「壺穴」是怎麼來的?', f: '貓空的壺穴地形是怎麼形成的?' , en: 'How did Maokong\'s potholes form?' }, o: ['古代的人用工具鑿的', '以前的貓用爪子挖的', '火山噴發時炸出來的', '溪水帶砂石旋轉磨出來'], oen: ['Ancient people carved them with tools', 'Old-time cats dug them with their claws', 'Blasted out by a volcanic eruption', 'Stream water spun sand and gravel to grind them out'], a: 3,
      why: { s: '水和石頭在河床轉圈圈磨出洞。', f: '溪水挾帶砂石在河床凹處打轉,長時間侵蝕出圓形的壺穴,台語叫「皺空」(ㄋㄧㄠ ㄎㄤ),後來寫成貓空。', en: 'Stream water carrying sand and gravel spun in hollows of the riverbed, slowly grinding out round potholes — called \'niauw-khang\' in Taiwanese, later written as \'Maokong\'.' } },
    { pic: 'history_hi02', q: { s: '貓空在哪一條溪附近?', f: '貓空壺穴地形位於哪條溪的上游?' , en: 'Which stream is Maokong near?' }, o: ['濁水溪', '指南溪', '淡水河', '基隆河'], oen: ['Zhuoshui River', 'Zhinan Creek', 'Danshui River', 'Keelung River'], a: 1,
      why: { s: '指南溪。', f: '指南溪源自貓空一帶山區,流入景美溪,再匯入新店溪、淡水河。', en: 'Zhinan Creek starts in the hills around Maokong and flows into Jingmei Creek, which then joins the Xindian River and the Danshui River.' } },
    { pic: 'history_hi02', q: { s: '貓空最有名的產業是?', f: '貓空地區最具代表性的產業是?' , en: 'What is Maokong best known for producing?' }, o: ['鹽', '稻米', '礦', '茶'], oen: ['Salt', 'Rice', 'Ore', 'Tea'], a: 3,
      why: { s: '貓空到處是茶園和茶館。', f: '貓空海拔約 300 公尺、多雲霧,適合種茶,清末就以鐵觀音聞名。', en: 'At about 300 metres elevation and often misty, Maokong is ideal for growing tea, and has been famous for tieguanyin since the late Qing dynasty.' } },
    { pic: 'history_hi02', q: { s: '貓空的地名和動物有關嗎?', f: '「貓空」的名稱其實來自?' , en: 'Does Maokong\'s name have anything to do with cats?' }, o: ['真的有很多貓', '養貓的人', '台語形容坑洞的詞', '貓形狀的山'], oen: ['Yes, there really were lots of cats', 'A person who kept cats', 'A Taiwanese word describing hollows', 'A mountain shaped like a cat'], a: 2,
      why: { s: '不是貓,是「凹凹的洞」。', f: '「貓空」是台語「皺空」的音譯,指河床上一個個凹洞,和貓沒有關係。', en: '\'Maokong\' is a transliteration of the Taiwanese word for hollows in the riverbed — it has nothing to do with cats.' } },
    { pic: 'history_hi03', q: { s: '指南宮又叫什麼?', f: '指南宮民間俗稱?' , en: 'What is Zhinan Temple also commonly called?' }, o: ['孔廟', '媽祖廟', '仙公廟', '城隍廟'], oen: ['Confucius Temple', 'Mazu Temple', 'Temple of the Immortal', 'City God Temple'], a: 2,
      why: { s: '大家叫它仙公廟。', f: '指南宮主祀呂洞賓(孚佑帝君),民間稱「仙公」,所以又叫仙公廟。', en: 'Zhinan Temple\'s main deity is Lü Dongbin, popularly called \'the Immortal,\' so people also call it the Temple of the Immortal.' } },
    { pic: 'history_hi03', q: { s: '指南宮建於哪個時代?', f: '指南宮創建於?' , en: 'When was Zhinan Temple founded?' }, o: ['清代(1890 年)', '民國 80 年', '日治後期', '荷蘭時期'], oen: ['Qing dynasty (1890)', '1991 (Republic year 80)', 'Late Japanese colonial era', 'Dutch era'], a: 0,
      why: { s: '清朝末年蓋的。', f: '指南宮創建於清光緒 16 年(1890 年),已有一百多年歷史。', en: 'Zhinan Temple was founded in the 16th year of the Guangxu reign (1890), over a century ago.' } },
    { pic: 'history_hi03', q: { s: '指南宮前的長長石階叫什麼?', f: '從山下走到指南宮的石階步道稱為?' , en: 'What is the long stone staircase leading up to Zhinan Temple called?' }, o: ['仙人道', '貓空步道', '指南宮千階步道', '天梯'], oen: ['Immortal\'s Path', 'Maokong Trail', 'Zhinan Temple\'s Thousand Steps', 'Sky Ladder'], a: 2,
      why: { s: '有一千多階的步道。', f: '指南宮步道從政大附近上山,約 1200 多階,以前信徒都是走上去的。', en: 'The trail climbs from near NCCU with over 1200 steps — worshippers used to walk the whole way up.' } },
    { pic: 'history_hi03', q: { s: '指南宮供奉的呂洞賓是?', f: '呂洞賓在民間信仰中屬於?' , en: 'Who is Lü Dongbin, the deity enshrined at Zhinan Temple?' }, o: ['八仙之一', '媽祖的弟子', '土地公', '關公'], oen: ['One of the Eight Immortals', 'A disciple of Mazu', 'The Earth God', 'Guan Gong'], a: 0,
      why: { s: '八仙裡的呂洞賓。', f: '呂洞賓是道教八仙之一,傳說會幫人治病、保平安。', en: 'Lü Dongbin is one of the Eight Immortals of Taoism, said to heal the sick and protect people from harm.' } },
    { pic: 'history_hi04', q: { s: '鐵觀音茶是哪一種茶?', f: '鐵觀音屬於?' , en: 'What kind of tea is tieguanyin?' }, o: ['完全發酵的紅茶', '部分發酵的烏龍茶', '加了花瓣的花茶', '完全不發酵的綠茶'], oen: ['Fully-fermented black tea', 'Partially-fermented oolong tea', 'Flower-scented tea', 'Fully unfermented green tea'], a: 1,
      why: { s: '它是烏龍茶的一種。', f: '鐵觀音是部分發酵、重烘焙的烏龍茶,茶湯偏紅褐、有炭焙香。', en: 'Tieguanyin is a partially-fermented, heavily-roasted oolong, giving it a reddish-brown liquor and a charcoal-roast aroma.' } },
    { pic: 'history_hi04', q: { s: '貓空鐵觀音茶樹是誰帶來的?', f: '木柵鐵觀音的茶苗最早來自?' , en: 'Who brought tieguanyin tea plants to Maokong?' }, o: ['荷蘭人帶來', '台灣原生', '日本人帶來', '清末從福建安溪引進'], oen: ['Brought by the Dutch', 'Native to Taiwan', 'Brought by the Japanese', 'Introduced from Anxi, Fujian, in the late Qing dynasty'], a: 3,
      why: { s: '從福建安溪帶過來的。', f: '清光緒年間,張迺妙等人從福建安溪引進鐵觀音茶苗,種在貓空一帶。', en: 'During the Guangxu reign, Zhang Naimiao and others brought tieguanyin seedlings from Anxi, Fujian, and planted them around Maokong.' } },
    { pic: 'history_hi04', q: { s: '茶葉採下來第一步要做什麼?', f: '製茶的第一道工序是?' , en: 'What\'s the first step after picking tea leaves?' }, o: ['萎凋,先曬乾水分', '烘焙,用火烤香', '揉捻,把葉子搓成條', '包裝,裝進茶罐'], oen: ['Withering — drying out some moisture in the sun', 'Roasting to add aroma with heat', 'Rolling the leaves into strips', 'Packaging into tea tins'], a: 0,
      why: { s: '先曬一曬讓水分減少。', f: '採下的茶菁先日光萎凋讓水分散失、開始發酵,才進入後續工序。', en: 'Freshly picked leaves are first sun-withered to lose moisture and begin fermenting, before moving on to later steps.' } },
    { pic: 'history_hi04', q: { s: '台灣哪裡以高山茶有名?', f: '台灣高山茶的著名產地是?' , en: 'Where in Taiwan is high-mountain tea famous?' }, o: ['台北市區', '澎湖', '木柵', '阿里山、梨山'], oen: ['Downtown Taipei', 'Penghu', 'Muzha', 'Alishan and Lishan'], a: 3,
      why: { s: '阿里山和梨山。', f: '海拔 1000 公尺以上的茶園日夜溫差大,茶葉甘甜,阿里山、梨山最有名。', en: 'Tea gardens above 1000 metres have big day-night temperature swings, making the leaves sweeter — Alishan and Lishan are the most famous.' } },
    { pic: 'history_hi05', q: { s: '荷蘭人在台灣蓋的城堡是?', f: '荷蘭時期在台南興建的城堡是?' , en: 'Which fort did the Dutch build in Taiwan?' }, o: ['淡水紅毛城(西班牙人建)', '熱蘭遮城(安平古堡)', '台北府城(北門一帶)', '億載金城(清朝建)'], oen: ['Fort San Domingo, Danshui (built by the Spanish)', 'Fort Zeelandia (Anping Fort)', 'Taipei City Wall (near North Gate)', 'Yi Zai Jin Cheng (built by the Qing)'], a: 1,
      why: { s: '安平古堡以前叫熱蘭遮城。', f: '1624 年荷蘭人在大員(安平)築熱蘭遮城,今稱安平古堡;赤崁樓是普羅民遮城。', en: 'In 1624 the Dutch built Fort Zeelandia at Tayouan (Anping) — known today as Anping Fort; Chihkan Tower was Fort Provintia.' } },
    { pic: 'history_hi05', q: { s: '把荷蘭人趕出台灣的是誰?', f: '1662 年打敗荷蘭人、進入台灣的是?' , en: 'Who drove the Dutch out of Taiwan?' }, o: ['劉銘傳', '施琅', '鄭成功', '鄭經'], oen: ['Liu Mingchuan', 'Shi Lang', 'Koxinga (Zheng Chenggong)', 'Zheng Jing'], a: 2,
      why: { s: '鄭成功。', f: '鄭成功 1661 年率軍圍攻熱蘭遮城,1662 年荷蘭人投降離台。', en: 'Koxinga besieged Fort Zeelandia starting in 1661, and the Dutch surrendered and left in 1662.' } },
    { pic: 'history_hi05', q: { s: '荷蘭人來台灣主要為了?', f: '荷蘭東印度公司來台的主要目的是?' , en: 'Why did the Dutch mainly come to Taiwan?' }, o: ['做貿易賺錢', '種稻', '傳教', '蓋學校'], oen: ['To trade and make money', 'To grow rice', 'To spread religion', 'To build schools'], a: 0,
      why: { s: '為了做生意。', f: '荷蘭人以台灣為轉口貿易據點,買賣鹿皮、糖、絲綢等商品。', en: 'The Dutch used Taiwan as a trading post, dealing in deer hides, sugar, silk and other goods.' } },
    { pic: 'history_hi05', q: { s: '北台灣的紅毛城是誰蓋的?', f: '淡水紅毛城最早由哪一國人興建?' , en: 'Who first built Fort San Domingo in northern Taiwan?' }, o: ['西班牙人', '荷蘭人', '英國人', '日本人'], oen: ['The Spanish', 'The Dutch', 'The British', 'The Japanese'], a: 0,
      why: { s: '西班牙人先蓋的。', f: '1628 年西班牙人在淡水建聖多明哥城,後來荷蘭人重建,漢人稱「紅毛城」。', en: 'The Spanish built Fort San Domingo at Danshui in 1628; the Dutch later rebuilt it, and Han settlers called it the \'Red-Haired Fort\'.' } },
    { pic: 'history_hi06', q: { s: '日治時期哪一年開始?', f: '台灣進入日治時期的年份是?' , en: 'When did Taiwan\'s Japanese colonial era begin?' }, o: ['1911 年', '1895 年', '1945 年', '1624 年'], oen: ['1911', '1895', '1945', '1624'], a: 1,
      why: { s: '1895 年。', f: '清朝甲午戰爭戰敗,1895 年簽訂馬關條約把台灣割讓給日本。', en: 'After the Qing dynasty lost the First Sino-Japanese War, the 1895 Treaty of Shimonoseki ceded Taiwan to Japan.' } },
    { pic: 'history_hi06', q: { s: '日治時期台灣有什麼建設?', f: '日治時期台灣完成的重大建設是?' , en: 'What major project was completed during Japanese rule?' }, o: ['貓空纜車', '捷運', '高鐵', '縱貫鐵路'], oen: ['Maokong Gondola', 'The MRT', 'High-speed rail', 'The trunk-line railway'], a: 3,
      why: { s: '縱貫鐵路。', f: '1908 年基隆到高雄的縱貫鐵路全線通車,南北交通從十幾天縮短到一天。', en: 'The Keelung-to-Kaohsiung trunk railway opened fully in 1908, cutting north-south travel from over ten days to just one.' } },
    { pic: 'history_hi06', q: { s: '日治時期蓋的水庫是?', f: '日治時期由八田與一設計的水利工程是?' , en: 'Which reservoir project was designed during the Japanese era?' }, o: ['石門水庫與桃園大圳', '翡翠水庫與新店溪堰', '烏山頭水庫與嘉南大圳', '曾文水庫與曾文溪堰'], oen: ['Shimen Reservoir and Taoyuan Canal', 'Feicui Reservoir and the Xindian River weir', 'Wushantou Reservoir and the Chianan Canal', 'Zengwen Reservoir and the Zengwen River weir'], a: 2,
      why: { s: '嘉南大圳。', f: '八田與一設計的嘉南大圳 1930 年完工,讓嘉南平原變成大穀倉。', en: 'Engineer Hatta Yoichi\'s Chianan Canal was completed in 1930, turning the Chianan Plain into a great granary.' } },
    { pic: 'history_hi06', q: { s: '日治時期結束於哪一年?', f: '日本統治台灣結束、二戰結束的年份是?' , en: 'When did the Japanese colonial era end?' }, o: ['1949 年', '1911 年', '1945 年', '1895 年'], oen: ['1949', '1911', '1945', '1895'], a: 2,
      why: { s: '1945 年。', f: '1945 年日本戰敗投降,台灣結束 50 年的日治時期。', en: 'Japan surrendered in 1945, ending 50 years of colonial rule over Taiwan.' } },
    { pic: 'history_hi07', q: { s: '台北城有幾座城門?', f: '清代台北城原本有幾座城門?' , en: 'How many gates did Taipei City originally have?' }, o: ['3 座', '5 座', '1 座', '8 座'], oen: ['3', '5', '1', '8'], a: 1,
      why: { s: '五座門。', f: '台北城 1884 年完工,有北門、東門、西門、南門、小南門五座,西門已拆除。', en: 'Completed in 1884, Taipei City had five gates — North, East, West, South and Little South — though the West Gate has since been demolished.' } },
    { pic: 'history_hi07', q: { s: '北門的正式名稱是?', f: '台北城北門的正式名稱是?' , en: 'What is the North Gate\'s official name?' }, o: ['承恩門', '景福門', '麗正門', '寶成門'], oen: ['Chengen Gate', 'Jingfu Gate', 'Lizheng Gate', 'Baocheng Gate'], a: 0,
      why: { s: '北門叫承恩門。', f: '承恩門面向北方、面向清朝皇帝所在的方向,有「承受皇恩」之意。', en: '\'Chengen Gate\' faces north, toward the Qing emperor, and means \'receiving imperial grace\'.' } },
    { pic: 'history_hi07', q: { s: '台北城是哪個朝代蓋的?', f: '台北城牆建於?' , en: 'Which dynasty built the Taipei City walls?' }, o: ['荷蘭時期', '民國', '日治時期', '清代'], oen: ['Dutch era', 'Republic of China era', 'Japanese colonial era', 'Qing dynasty'], a: 3,
      why: { s: '清朝。', f: '台北城 1882 年動工、1884 年完工,是清代台灣最後建的城池。', en: 'Construction began in 1882 and finished in 1884 — Taipei City was the last walled city built in Qing-era Taiwan.' } },
    { pic: 'history_hi07', q: { s: '北門為什麼是「一級古蹟」?', f: '北門被列為國定古蹟的原因是?' , en: 'Why is the North Gate a national historic monument?' }, o: ['唯一保存原貌的城門', '最漂亮的城門', '最大的城門', '最新的城門'], oen: ['The only gate kept in its original form', 'The prettiest gate', 'The biggest gate', 'The newest gate'], a: 0,
      why: { s: '只有它保留原本的樣子。', f: '其他城門在日治或戰後被改建,只有北門維持清代原貌,非常珍貴。', en: 'The other gates were rebuilt during Japanese rule or afterward — only the North Gate has kept its original Qing-era appearance, making it especially precious.' } },
    { pic: 'history_hi08', q: { s: '以前景美溪上運送什麼?', f: '清代景美溪的船隻主要運送?' , en: 'What did boats on the Jingmei Creek carry in the past?' }, o: ['石油、汽油、瓦斯桶', '電腦、手機、電視機', '茶葉、木炭、農產品', '汽車、機車、腳踏車'], oen: ['Oil, gasoline, gas canisters', 'Computers, phones, TVs', 'Tea, charcoal, farm produce', 'Cars, motorcycles, bicycles'], a: 2,
      why: { s: '茶葉和農產品。', f: '景美溪是木柵、深坑對外的水路,茶葉、木炭、大菁靠小船運到艋舺、大稻埕。', en: 'Jingmei Creek was the water route out of Muzha and Shenkeng; small boats carried tea, charcoal and indigo dye to Bangka and Dadaocheng.' } },
    { pic: 'history_hi08', q: { s: '景美溪流到哪裡?', f: '景美溪匯入哪條河?' , en: 'Where does Jingmei Creek flow into?' }, o: ['新店溪', '大漢溪', '基隆河', '淡水河直接入海'], oen: ['Xindian River', 'Dahan River', 'Keelung River', 'Straight out to sea via the Danshui River'], a: 0,
      why: { s: '流進新店溪。', f: '景美溪在景美匯入新店溪,新店溪再與大漢溪合流成淡水河。', en: 'Jingmei Creek joins the Xindian River at Jingmei, which then merges with the Dahan River to form the Danshui River.' } },
    { pic: 'history_hi08', q: { s: '「景美」地名的由來?', f: '「景美」原本叫什麼?' , en: 'Where does the name \'Jingmei\' come from?' }, o: ['梘尾,水梘的尾端', '風景很美的地方', '景色美麗的意思', '井美,有一口美井'], oen: ['\'Jianwei\' — the end of a water flume', 'A place with beautiful scenery', 'Simply means \'beautiful view\'', '\'Jingmei\' — a fine well'], a: 0,
      why: { s: '以前叫梘尾。', f: '清代瑠公圳的水梘(引水木槽)尾端在這裡,叫「梘尾」,後來改成好聽的「景美」。', en: 'This was once called \'Jianwei\' — the end of the wooden water flume of the Qing-era Liugong Canal — later changed to the nicer-sounding \'Jingmei\'.' } },
    { pic: 'history_hi08', q: { s: '瑠公圳是什麼?', f: '清代台北的「瑠公圳」是?' , en: 'What is the Liugong Canal in Qing-era Taipei?' }, o: ['廟', '灌溉水圳', '城牆', '道路'], oen: ['A temple', 'An irrigation canal', 'A city wall', 'A road'], a: 1,
      why: { s: '引水灌溉的水溝。', f: '郭錫瑠在乾隆年間開鑿瑠公圳,把新店溪的水引到台北盆地灌溉農田。', en: 'Guo Xiliu dug the Liugong Canal during the Qianlong reign to channel water from the Xindian River to irrigate farmland in the Taipei Basin.' } },
    { pic: 'history_hi09', q: { s: '「一府二鹿三艋舺」的「府」是哪裡?', f: '清代諺語中的「一府」指?' , en: 'In the saying \'first the capital, second Lugang, third Bangka,\' where is \'the capital\'?' }, o: ['台中', '台北', '高雄', '台南'], oen: ['Taichung', 'Taipei', 'Kaohsiung', 'Tainan'], a: 3,
      why: { s: '台南是台灣府。', f: '清代台灣府設在台南,是政治中心,所以排第一。', en: 'Qing-era Taiwan Prefecture was seated in Tainan, the political centre, so it came first.' } },
    { pic: 'history_hi09', q: { s: '「二鹿」是哪裡?', f: '「一府二鹿三艋舺」的鹿指?' , en: 'Where is the \'Lugang\' (deer) in that saying?' }, o: ['鹿谷', '鹿港', '鹿林', '鹿野'], oen: ['Lugu', 'Lugang', 'Lulin', 'Luye'], a: 1,
      why: { s: '彰化鹿港。', f: '鹿港是清代中部最大的港口,商船往來福建,非常繁榮。', en: 'Lugang in Changhua was central Taiwan\'s biggest port in the Qing dynasty, bustling with trading ships to and from Fujian.' } },
    { pic: 'history_hi09', q: { s: '艋舺為什麼叫這個名字?', f: '「艋舺」地名的由來是?' , en: 'Why is Bangka called that?' }, o: ['平埔族語的獨木舟', '日本人取的', '有很多船廠', '艋和舺兩個人'], oen: ['A Pingpu word for canoe', 'Named by the Japanese', 'Lots of shipyards were here', 'Two people named Meng and Xia'], a: 0,
      why: { s: '平埔族叫獨木舟「Vanka」。', f: '凱達格蘭族划獨木舟到此交易,獨木舟叫 Vanka,漢人音譯為艋舺,今稱萬華。', en: 'Ketagalan traders paddled canoes here to trade; their word for canoe was \'Vanka,\' which Han settlers transliterated as \'Bangka\' — today\'s Wanhua.' } },
    { pic: 'history_hi09', q: { s: '艋舺最有名的廟是?', f: '艋舺最著名的古廟是?' , en: 'What is Bangka\'s most famous temple?' }, o: ['龍山寺', '行天宮', '保安宮', '指南宮'], oen: ['Longshan Temple', 'Xingtian Temple', 'Bao\'an Temple', 'Zhinan Temple'], a: 0,
      why: { s: '艋舺龍山寺。', f: '龍山寺 1738 年創建,是台北最古老的廟宇之一。', en: 'Longshan Temple, founded in 1738, is one of Taipei\'s oldest temples.' } },
    { pic: 'history_hi09', q: { s: '大稻埕以前以什麼出名?', f: '清末大稻埕最重要的產業是?' , en: 'What was Dadaocheng once famous for?' }, o: ['煉鋼', '採煤', '造船', '茶葉出口'], oen: ['Steel smelting', 'Coal mining', 'Shipbuilding', 'Tea export'], a: 3,
      why: { s: '茶葉外銷。', f: '清末大稻埕是台灣茶葉加工與外銷中心,洋行林立,「福爾摩沙烏龍茶」賣到全世界。', en: 'In the late Qing dynasty, Dadaocheng was Taiwan\'s centre for processing and exporting tea, lined with foreign trading houses selling \'Formosa Oolong\' worldwide.' } },
    { pic: 'history_hi10', q: { s: '貓空纜車哪一年通車?', f: '貓空纜車正式營運的年份是?' , en: 'What year did the Maokong Gondola open?' }, o: ['2017 年', '2007 年', '2000 年', '1997 年'], oen: ['2017', '2007', '2000', '1997'], a: 1,
      why: { s: '2007 年。', f: '貓空纜車 2007 年 7 月 4 日通車,連接動物園到貓空。', en: 'The Maokong Gondola opened on July 4, 2007, connecting Taipei Zoo to Maokong.' } },
    { pic: 'history_hi10', q: { s: '貓空纜車有幾個可以上下車的站?', f: '貓空纜車的營運車站共?' , en: 'How many stations does the Maokong Gondola have?' }, o: ['2 站', '4 站', '10 站', '6 站'], oen: ['2 stations', '4 stations', '10 stations', '6 stations'], a: 1,
      why: { s: '四站。', f: '動物園站、動物園南站、指南宮站、貓空站,全長約 4 公里。', en: 'Taipei Zoo, Zoo South, Zhinan Temple and Maokong stations — about 4 km in total.' } },
    { pic: 'history_hi10', q: { s: '貓空纜車的「水晶車廂」特別在哪?', f: '貓空纜車水晶車廂的特點是?' , en: 'What\'s special about the Maokong Gondola\'s \'crystal cabin\'?' }, o: ['晚上整台會發光', '可以離開鋼纜飛行', '是唯一有冷氣的車廂', '地板透明看得到下面'], oen: ['It glows all over at night', 'It can fly off the cable', 'It\'s the only air-conditioned cabin', 'Its floor is transparent so you can see below'], a: 3,
      why: { s: '地板是透明的!', f: '水晶車廂地板為強化玻璃,可以直接看到腳下的山林。', en: 'The crystal cabin has a tempered-glass floor, so you can look straight down at the forest below.' } },
    { pic: 'history_hi10', q: { s: '貓空纜車是哪種交通工具?', f: '貓空纜車屬於?' , en: 'What kind of transport is the Maokong Gondola?' }, o: ['公車', '空中纜車', '捷運', '火車'], oen: ['A bus', 'An aerial cable car', 'The MRT', 'A train'], a: 1,
      why: { s: '在空中的纜車。', f: '纜車靠鋼纜牽引車廂在空中移動,適合山區,比開路對環境影響小。', en: 'A cable pulls the cabins through the air — well suited to mountainous terrain, and gentler on the environment than building a road.' } },
    { pic: 'history_hi11', q: { s: '台灣人口最多的原住民族是?', f: '台灣原住民族中人數最多的是?' , en: 'Which is Taiwan\'s most populous Indigenous people?' }, o: ['泰雅族', '達悟族', '排灣族', '阿美族'], oen: ['Atayal', 'Tao', 'Paiwan', 'Amis'], a: 3,
      why: { s: '阿美族。', f: '阿美族約 22 萬人,主要在花蓮、台東;第二多是排灣族。', en: 'The Amis number about 220,000, living mainly in Hualien and Taitung; the Paiwan are second most numerous.' } },
    { pic: 'history_hi11', q: { s: '住在蘭嶼的原住民族是?', f: '蘭嶼的原住民族是?' , en: 'Which Indigenous people lives on Orchid Island?' }, o: ['達悟族', '阿美族', '泰雅族', '賽夏族'], oen: ['Tao', 'Amis', 'Atayal', 'Saisiyat'], a: 0,
      why: { s: '達悟族。', f: '達悟族(雅美族)住在蘭嶼,以飛魚文化和拼板舟聞名。', en: 'The Tao (Yami) live on Orchid Island, famous for their flying-fish culture and plank canoes.' } },
    { pic: 'history_hi11', q: { s: '排灣族和魯凱族的傳統房子是?' /* ★ v1.10.0 稽核修正 */, f: '排灣族與魯凱族傳統的房屋是?', en: 'What is the traditional house of the Paiwan and Rukai?' }, o: ['冰屋', '竹屋', '高腳屋', '石板屋'], oen: ['Igloo', 'Bamboo hut', 'Stilt house', 'Slate-slab house'], a: 3,
      why: { s: '用板岩蓋的石板屋。', f: '排灣族、魯凱族用板岩堆砌石板屋,冬暖夏涼。', en: 'The Paiwan and Rukai build houses from stacked slate slabs, warm in winter and cool in summer.' } },
    { pic: 'history_hi11', q: { s: '以祖靈祭「矮靈祭」聞名的族群?', f: '每兩年舉行矮靈祭的原住民族是?' , en: 'Which people is famous for the Pas-taai (Short People) ritual?' }, o: ['阿美族', '布農族', '卑南族', '賽夏族'], oen: ['Amis', 'Bunun', 'Puyuma', 'Saisiyat'], a: 3,
      why: { s: '賽夏族。', f: '矮靈祭(巴斯達隘)是賽夏族最重要的祭典,在新竹、苗栗舉行。', en: 'The Pas-taai is the Saisiyat\'s most important ritual, held every two years in Hsinchu and Miaoli.' } },
    { pic: 'history_hi11', q: { s: '布農族最有名的音樂是?' /* ★ v1.10.0 稽核修正 */, f: '布農族最著名的音樂文化是?', en: 'What is the Bunun most famous for musically?' }, o: ['拼板舟', '石板屋', '八部合音', '豐年祭'], oen: ['Plank canoes', 'Slate houses', 'The Pasibutbut (eight-part harmony)', 'Harvest festival'], a: 2,
      why: { s: '布農族的八部合音。', f: '布農族的祈禱小米豐收歌,多聲部合唱聞名國際。', en: "The Bunun's \'prayer for a bountiful millet harvest\' song, sung in multiple harmonizing parts, is internationally famous." } },
    { pic: 'history_hi12', q: { s: '古蹟為什麼要保護?', f: '保存古蹟最重要的原因是?' , en: 'Why should historic sites be protected?' }, o: ['因為它很舊', '它記錄了歷史和文化', '可以拆掉蓋大樓', '可以賣錢'], oen: ['Because they\'re old', 'They record history and culture', 'They can be torn down for buildings', 'They can be sold for money'], a: 1,
      why: { s: '古蹟是歷史的證據。', f: '古蹟讓後代看見過去人的生活與技術,拆掉就永遠不見了。', en: 'Historic sites let later generations see how people lived and what they built — once torn down, they\'re gone forever.' } },
    { pic: 'history_hi12', q: { s: '下列哪一個是木柵的文化資產?', f: '文山區的文化資產包括?' , en: 'Which of these is a cultural asset of Muzha?' }, o: ['紅毛城', '赤崁樓', '安平古堡', '指南宮'], oen: ['Fort San Domingo', 'Chihkan Tower', 'Anping Fort', 'Zhinan Temple'], a: 3,
      why: { s: '指南宮在木柵。', f: '指南宮是文山區重要的宗教與歷史建築;安平古堡、赤崁樓在台南,紅毛城在淡水。', en: 'Zhinan Temple is an important religious and historic building in Wenshan District; Anping Fort and Chihkan Tower are in Tainan, Fort San Domingo in Danshui.' } },
    { pic: 'history_hi12', q: { s: '看到有人在古蹟牆上塗鴉應該?', f: '保護文化資產,看到破壞行為應該?' , en: 'If you see someone graffiti a historic site\'s wall, what should you do?' }, o: ['不理他', '跟著畫', '拍照上傳就好', '告訴大人或管理單位'], oen: ['Ignore it', 'Join in and draw too', 'Just take a photo and post it', 'Tell an adult or the site management'], a: 3,
      why: { s: '要告訴大人。', f: '文化資產受法律保護,破壞會受罰;每個人都是守護者。', en: 'Cultural assets are protected by law, and damaging them is punishable — everyone is a guardian of them.' } },
    { pic: 'history_hi12', q: { s: '無形文化資產是什麼?', f: '「無形文化資產」指的是?' , en: 'What is \'intangible cultural heritage\'?' }, o: ['古井、古碑、古城牆', '老房子、老街、老廟', '古蹟裡面的老家具', '技藝、祭典、語言等'], oen: ['Old wells, steles, and city walls', 'Old houses, streets, and temples', 'Old furniture inside a historic site', 'Skills, rituals, languages, and the like'], a: 3,
      why: { s: '看不見摸不到但很重要的傳統。', f: '像布袋戲、矮靈祭、原住民語言都是無形文化資產,靠人一代代傳下去。', en: 'Traditions you can\'t see or touch but that still matter deeply — like glove puppetry, the Pas-taai ritual, or Indigenous languages, all passed down generation to generation.' } },
    { pic: 'history_hi01', q: { s: '「木柵」這個地名是怎麼來的?', f: '文山區「木柵」的地名由來,最普遍的說法是什麼?' , en: 'Where does the place name \'Muzha\' come from?' },
      o: ['以前種很多木瓜', '先民用木頭做柵欄防禦', '有一座木頭做的橋', '古代養馬的柵欄'], oen: ['Many papaya trees once grew here', 'Settlers built a wooden fence for defence', 'There was a wooden bridge', 'An ancient horse pen'],
      a: 1,
      why: { s: '以前的人用木頭圍柵欄保護自己。',
             f: '清代漢人入墾景美溪流域時,為防範衝突而以木材設置柵欄聚落防禦,「木柵」因此得名。', en: 'When Qing-era Han settlers cleared land along Jingmei Creek, they built a wooden palisade around their settlement for defence — hence the name \'Muzha\' (wooden fence).' } },
    { pic: 'history_hi02', q: { s: '貓空的「貓」跟貓咪有關嗎?', f: '「貓空」地名的由來與下列何者有關?' , en: 'Does the \'cat\' in \'Maokong\' have anything to do with actual cats?' },
      o: ['以前山上住了很多野貓', '溪床岩石被水侵蝕出許多壺穴', '一位養貓的員外在這裡出名', '從遠處看山的形狀像一隻貓'], oen: ['Lots of wild cats once lived on the hill', 'Streambed rocks eroded into many potholes', 'A landlord famous for keeping cats lived here', 'From a distance the mountain looks like a cat'],   /* ★ v1.6.1 選項長度拉平,不暗示正解 */
      a: 1,
      why: { s: '石頭上被水鑽出很多洞,台語叫「皺空」。',
             f: '貓空源自台語「𡳞空」/「皺空」,形容溪床壺穴凹凸不平的樣子,與貓咪無關。壺穴由渦流挾帶砂石鑽磨而成。', en: '\'Maokong\' comes from the Taiwanese words describing a bumpy, pothole-covered streambed — nothing to do with cats. The potholes formed from swirling water carrying sand and gravel.' } },
    { pic: 'history_hi03', q: { s: '指南宮主要拜哪一位神明?', f: '木柵指南宮的主祀神明是?' , en: 'Who is the main deity worshipped at Zhinan Temple?' },
      o: ['媽祖林默娘', '關聖帝君關羽', '孚佑帝君呂洞賓', '福德正神土地公'], oen: ['Mazu (Lin Moniang)', 'Guan Yu, the Sacred Lord Guan', 'Lü Dongbin, Fuyou Dijun', 'Tudigong, the Earth God'],   /* ★ v1.6.1 去括弧、四個選項都寫全名 */
      a: 2,
      why: { s: '指南宮拜呂洞賓。',
             f: '指南宮創建於 1890 年,主祀八仙之一的孚佑帝君呂洞賓,是台灣重要的道教聖地。', en: 'Founded in 1890, Zhinan Temple\'s main deity is Lü Dongbin (Fuyou Dijun), one of the Eight Immortals — an important Taoist site in Taiwan.' } },
    { pic: 'history_hi04', q: { s: '貓空最有名的茶葉是哪一種?', f: '貓空茶區最具代表性的茶種是?' , en: 'Which tea is Maokong best known for?' },
      o: ['鐵觀音', '東方美人', '日月潭紅茶', '高山烏龍'], oen: ['Tieguanyin', 'Oriental Beauty', 'Sun Moon Lake black tea', 'High-mountain oolong'],
      a: 0,
      why: { s: '貓空的鐵觀音很有名。',
             f: '木柵鐵觀音於清末由張迺妙自安溪引種,以「正欉鐵觀音」聞名,是台北市唯一具規模的茶產區。', en: 'Muzha\'s tieguanyin, introduced from Anxi by Zhang Naimiao in the late Qing dynasty, is famous as \'authentic tieguanyin\' — Taipei\'s only large-scale tea-growing area.' } },
    { pic: 'history_hi05', q: { s: '荷蘭人來台灣是哪個時候?', f: '荷蘭東印度公司在台灣南部建立據點約在哪個世紀?' , en: 'When did the Dutch come to Taiwan?' },
      o: ['15 世紀', '17 世紀', '19 世紀', '20 世紀'], oen: ['15th century', '17th century', '19th century', '20th century'],
      a: 1,
      why: { s: '大約 400 年前。',
             f: '1624 年荷蘭人在大員(今台南安平)建熱蘭遮城,開啟台灣有系統的文字記載時期。', en: 'In 1624 the Dutch built Fort Zeelandia at Tayouan (today\'s Anping, Tainan), starting Taiwan\'s era of systematic written records.' } },
    { pic: 'history_hi06', q: { s: '台灣被日本統治了大約多久?', f: '日治時期(1895–1945)大約持續多久?' , en: 'About how long was Taiwan under Japanese rule?' },
      o: ['20 年', '50 年', '100 年', '200 年'], oen: ['20 years', '50 years', '100 years', '200 years'],
      a: 1,
      why: { s: '大約 50 年。',
             f: '1895 年馬關條約至 1945 年,共 50 年;台灣的鐵路、水利、公共衛生體系多在此時期奠基。', en: 'From the 1895 Treaty of Shimonoseki to 1945 — 50 years, during which much of Taiwan\'s rail, water and public health systems were first built.' } },
    { pic: 'history_hi07', q: { s: '台北最早的城牆,現在還看得到什麼?', f: '清代台北城的城牆已拆除,今日仍保存的城門是?' , en: 'Taipei\'s old city walls are gone — what remains today?' },
      o: ['城門和城牆全部都拆光了', '北門等四座城門保留下來', '只剩下一段城牆沒有城門', '整座搬到故宮裡收藏'], oen: ['Every gate and wall was torn down', 'North Gate and three other gates survive', 'Only a stretch of wall remains, no gates', 'The whole thing was moved into the National Palace Museum'],   /* ★ v1.6.1 去括弧、長度拉平 */
      a: 1,
      why: { s: '還留下四座城門。',
             f: '台北城牆於日治初期拆除闢為三線路(今中山南路等),僅存北門、東門、南門、小南門;其中北門保存最完整。', en: 'The city walls were torn down in the early Japanese era to build boulevards (today\'s Zhongshan S. Road, etc.); only the North, East, South and Little South Gates survive, with the North Gate the best preserved.' } },
    { pic: 'history_hi08', q: { s: '景美溪以前有什麼重要用途?', f: '清代景美溪對木柵、深坑一帶最重要的功能是?' , en: 'What important role did Jingmei Creek once play?' },
      o: ['提供水力給磨坊發電', '運送茶葉等貨物的水路', '大規模養殖魚蝦的漁場', '只用來灌溉稻田不做別的'], oen: ['Powering watermills for electricity', 'A water route for shipping goods like tea', 'A large-scale fish and shrimp farm', 'Only used for irrigating rice paddies'],   /* ★ v1.6.1 長度拉平 */
      a: 1,
      why: { s: '以前用船運茶葉。',
             f: '鐵路與公路普及前,景美溪是文山地區茶葉、大菁(染料)外運至艋舺、大稻埕的重要水運路線。', en: 'Before railways and roads spread, Jingmei Creek was the key water route for shipping tea and indigo dye from the Wenshan area out to Bangka and Dadaocheng.' } },
    { pic: 'history_hi09', q: { s: '「一府二鹿三艋舺」的「艋舺」在哪裡?', f: '清代諺語「一府二鹿三艋舺」中的艋舺,今日位於?' , en: 'Where is \'Bangka\' from that saying located today?' },
      o: ['台南', '彰化鹿港', '台北萬華', '基隆'], oen: ['Tainan', 'Lugang, Changhua', 'Wanhua, Taipei', 'Keelung'],
      a: 2,
      why: { s: '艋舺就是現在的萬華。',
             f: '艋舺為台北開發最早的商港聚落,今台北市萬華區;地名源自平埔族語「獨木舟」。', en: 'Bangka was Taipei\'s earliest trading-port settlement — today\'s Wanhua District; the name comes from a Pingpu word for canoe.' } },
    { pic: 'history_hi10', q: { s: '貓空纜車是哪一年開始營運的?', f: '貓空纜車正式通車的年份是?' , en: 'What year did the Maokong Gondola begin operating?' },
      o: ['1997 年', '2007 年', '2017 年', '2020 年'], oen: ['1997', '2007', '2017', '2020'],
      a: 1,
      why: { s: '2007 年開始載客。',
             f: '貓空纜車 2007 年 7 月通車,全長約 4.03 公里,設有動物園站、動物園內站、指南宮站、貓空站四站。', en: 'The Maokong Gondola opened in July 2007, running about 4.03 km with four stations: Taipei Zoo, Zoo Inner, Zhinan Temple and Maokong.' } },
    { pic: 'history_hi11', q: { s: '台灣的原住民族大約有幾族?', f: '目前中央政府認定的台灣原住民族有幾族?' , en: 'About how many Indigenous peoples does Taiwan have?' },
      o: ['4 族', '9 族', '16 族', '30 族'], oen: ['4', '9', '16', '30'],
      a: 2,
      why: { s: '現在有 16 族。',
             f: '自 2014 年拉阿魯哇族、卡那卡那富族獲認定後,目前為 16 族;人數最多的是阿美族。', en: 'After the Hla\'alua and Kanakanavu were officially recognised in 2014, the count reached 16; the Amis are the most numerous.' } },
    { pic: 'history_hi12', q: { s: '古蹟為什麼要保存?', f: '文化資產保存最主要的意義是?' , en: 'Why should historic sites be preserved?' },
      o: ['因為比較好賣', '讓後代看見自己從哪裡來', '因為老東西比較貴', '為了拍照好看'], oen: ['Because they sell better', 'So future generations can see where they came from', 'Because old things are worth more', 'So they look good in photos'],
      a: 1,
      why: { s: '讓我們知道自己是從哪裡來的。',
             f: '文化資產是集體記憶的實體證據;《文化資產保存法》的核心精神是保障世代之間的文化延續權。', en: 'Cultural heritage is physical evidence of a shared memory; the whole point of Taiwan\'s Cultural Heritage Preservation Act is to protect that continuity across generations.' } },
    { q: { s: "台灣最高的山是哪一座?", f: "台灣最高峰、海拔 3952 公尺的是?" , en: 'Which is Taiwan\'s tallest mountain?' },
      o: ["雪山", "玉山", "合歡山", "阿里山"], oen: ['Snow Mountain', 'Yushan', 'Hehuan Mountain', 'Alishan'],
      a: 1,
      why: { s: "玉山,3952 公尺。", f: "玉山是東北亞第一高峰,雪山第二(3886 公尺)。", en: 'Yushan, at 3952 m, is the tallest peak in Northeast Asia; Snow Mountain (3886 m) is second.' } },
    { q: { s: "木柵動物園最有名的中國動物是?", f: "台北市立動物園最受歡迎、來自中國的動物是?" , en: 'What\'s Muzha Zoo\'s most famous animal from China?' },
      o: ["無尾熊", "企鵝", "大貓熊", "長頸鹿"], oen: ['Koala', 'Penguin', 'Giant panda', 'Giraffe'],
      a: 2,
      why: { s: "大貓熊團團圓圓。", f: "2008 年大貓熊團團、圓圓來到木柵,後來生下圓仔、圓寶。", en: 'Giant pandas Tuan Tuan and Yuan Yuan arrived at Muzha in 2008, later giving birth to Yuan Zai and Yuan Bao.' } },
    { q: { s: "台灣最長的河是?", f: "全長約 186 公里、台灣最長的河川是?" , en: 'Which is Taiwan\'s longest river?' },
      o: ["淡水河", "高屏溪", "濁水溪", "曾文溪"], oen: ['Danshui River', 'Gaoping River', 'Zhuoshui River', 'Zengwen River'],
      a: 2,
      why: { s: "濁水溪最長。", f: "濁水溪從中央山脈流到彰化雲林之間的海,河水含大量泥沙所以混濁。", en: 'The Zhuoshui River runs from the Central Mountain Range to the sea between Changhua and Yunlin, carrying so much silt that its water runs muddy.' } },
    { q: { s: "哪一條捷運可以到木柵動物園?", f: "台北捷運哪一條路線的終點站是動物園站?" , en: 'Which MRT line goes to Muzha Zoo?' },
      o: ["板南線", "文湖線", "淡水信義線", "松山新店線"], oen: ['Bannan Line', 'Wenhu Line', 'Tamsui-Xinyi Line', 'Songshan-Xindian Line'],
      a: 1,
      why: { s: "文湖線到動物園。", f: "文湖線(棕線)從南港展覽館到動物園,是台灣第一條中運量捷運,1996 年通車。", en: 'The Wenhu (Brown) Line runs from Nangang Exhibition Center to Taipei Zoo — Taiwan\'s first medium-capacity MRT line, opened in 1996.' } },
    { q: { s: "台灣第一座國家公園是?", f: "1984 年成立、台灣最早的國家公園是?" , en: 'Which was Taiwan\'s first national park?' },
      o: ["玉山國家公園", "太魯閣國家公園", "墾丁國家公園", "陽明山國家公園"], oen: ['Yushan National Park', 'Taroko National Park', 'Kenting National Park', 'Yangmingshan National Park'],
      a: 2,
      why: { s: "墾丁國家公園最早。", f: "墾丁國家公園 1984 年成立,是台灣第一座,也是唯一同時有陸地與海洋的國家公園之一。", en: 'Kenting National Park, established in 1984, was Taiwan\'s first — and one of the few with both land and marine areas.' } },
    { q: { s: "台灣人數最多的原住民族是?", f: "目前人口最多的台灣原住民族是?" , en: 'Which is Taiwan\'s most populous Indigenous people?' },
      o: ["泰雅族", "排灣族", "阿美族", "布農族"], oen: ['Atayal', 'Paiwan', 'Amis', 'Bunun'],
      a: 2,
      why: { s: "阿美族人最多。", f: "阿美族約 22 萬人,主要分布在花蓮、台東,以豐年祭聞名。", en: 'The Amis number about 220,000, living mainly in Hualien and Taitung and famous for their harvest festival.' } },
    { q: { s: "日本統治台灣時蓋的「台灣總督府」,現在是?", f: "日治時期的台灣總督府建築今天用作?" , en: 'What is the Japanese-era Office of the Governor-General used for today?' },
      o: ["台北車站", "總統府", "故宮博物院", "台大醫院"], oen: ['Taipei Main Station', 'The Presidential Office Building', 'National Palace Museum', 'National Taiwan University Hospital'],
      a: 1,
      why: { s: "現在是總統府。", f: "總督府 1919 年落成,戰後改為總統府,是國定古蹟。", en: 'Completed in 1919, it became the Presidential Office Building after the war and is now a national historic monument.' } },
    { q: { s: "台灣光復(結束日本統治)是哪一年?", f: "日本在第二次世界大戰戰敗、台灣脫離日治的年份是?" , en: 'What year did Japanese rule of Taiwan end?' },
      o: ["1911 年", "1945 年", "1949 年", "1987 年"], oen: ['1911', '1945', '1949', '1987'],
      a: 1,
      why: { s: "1945 年。", f: "1945 年日本投降,結束 50 年統治;1949 年則是中華民國政府遷台。", en: 'Japan surrendered in 1945, ending 50 years of rule; 1949 was when the ROC government relocated to Taiwan.' } },
    { q: { s: "921 大地震發生在哪一年?", f: "造成重大災情的集集大地震發生於?" , en: 'What year did the 921 Earthquake happen?' },
      o: ["1989 年", "1995 年", "1999 年", "2009 年"], oen: ['1989', '1995', '1999', '2009'],
      a: 2,
      why: { s: "1999 年 9 月 21 日。", f: "921 地震規模 7.3,震央在南投集集,是台灣戰後最嚴重的地震。", en: 'On September 21, 1999, magnitude 7.3, centred in Jiji, Nantou — Taiwan\'s most devastating earthquake since the war.' } },
    { q: { s: "台灣最大的天然湖是?", f: "位於南投、台灣最大的天然湖泊是?" , en: 'Which is Taiwan\'s largest natural lake?' },
      o: ["日月潭", "澄清湖", "龜山島", "翠峰湖"], oen: ['Sun Moon Lake', 'Chengqing Lake', 'Turtle Island', 'Cuifeng Lake'],
      a: 0,
      why: { s: "日月潭。", f: "日月潭在南投魚池鄉,原為天然湖,日治時期築壩後變得更大。", en: 'Sun Moon Lake in Nantou\'s Yuchi Township was originally a natural lake, enlarged by a dam built during the Japanese era.' } },
    { q: { s: "「一府二鹿三艋舺」的「府」是指哪裡?", f: "清代台灣三大城「府、鹿、艋舺」中的「府城」是今日的?" , en: 'Where is \'the capital\' from \'first the capital, second Lugang, third Bangka\' today?' },
      o: ["台北", "台南", "台中", "彰化"], oen: ['Taipei', 'Tainan', 'Taichung', 'Changhua'],
      a: 1,
      why: { s: "府城就是台南。", f: "台南是清代台灣府所在地,所以叫府城;鹿=鹿港、艋舺=萬華。", en: 'Tainan was the seat of Qing-era Taiwan Prefecture, hence \'the capital\'; \'Lugang\' is Lugang, and \'Bangka\' is Wanhua.' } },
    { q: { s: "元宵節放天燈最有名的地方是?", f: "每年元宵節以放天燈聞名的新北小鎮是?" , en: 'Which town is famous for releasing sky lanterns at the Lantern Festival?' },
      o: ["九份", "淡水", "平溪", "烏來"], oen: ['Jiufen', 'Danshui', 'Pingxi', 'Wulai'],
      a: 2,
      why: { s: "平溪天燈。", f: "平溪早年居民用天燈報平安,現在成為元宵節最有名的活動。", en: 'Pingxi residents once used sky lanterns to signal that all was safe; it\'s now the most famous Lantern Festival event.' } },
    { q: { s: "貓空纜車總共有幾個站?", f: "貓空纜車從動物園站到貓空站,共有幾站?" , en: 'How many stations does the Maokong Gondola have in total?' },
      o: ["3 站", "4 站", "5 站", "6 站"], oen: ['3 stations', '4 stations', '5 stations', '6 stations'],
      a: 1,
      why: { s: "4 站。", f: "動物園站、動物園南站、指南宮站、貓空站,共 4 站、全長約 4 公里。", en: 'Taipei Zoo, Zoo South, Zhinan Temple and Maokong stations — 4 in total, about 4 km long.' } },
    { q: { s: "荷蘭人在台南蓋的城堡,現在叫做?", f: "荷蘭東印度公司 1624 年在台南建造的熱蘭遮城,今天稱為?" , en: 'What is the Dutch East India Company\'s 1624 Fort Zeelandia called today?' },
      o: ["赤崁樓", "安平古堡", "億載金城", "紅毛城"], oen: ['Chihkan Tower', 'Anping Fort', 'Yi Zai Jin Cheng', 'Fort San Domingo'],
      a: 1,
      why: { s: "安平古堡。", f: "熱蘭遮城就是今天的安平古堡;赤崁樓是荷蘭人的普羅民遮城。", en: 'Fort Zeelandia is today\'s Anping Fort; Chihkan Tower was the Dutch\'s Fort Provintia.' } },
    { q: { s: "鄭成功趕走荷蘭人是哪一年?", f: "鄭成功攻下熱蘭遮城、結束荷蘭統治的年份是?" , en: 'What year did Koxinga drive out the Dutch?' },
      o: ["1624 年", "1662 年", "1683 年", "1895 年"], oen: ['1624', '1662', '1683', '1895'],
      a: 1,
      why: { s: "1662 年。", f: "荷蘭 1624 年來台,1662 年被鄭成功趕走,共統治 38 年。", en: 'The Dutch arrived in 1624 and were driven out by Koxinga in 1662 — 38 years of rule in total.' } },
    { q: { s: "景美溪流進哪一條大河?", f: "流經木柵、景美的景美溪最後匯入?" , en: 'Which major river does Jingmei Creek flow into?' },
      o: ["基隆河", "大漢溪", "新店溪", "淡水河"], oen: ['Keelung River', 'Dahan River', 'Xindian River', 'Danshui River'],
      a: 2,
      why: { s: "景美溪流進新店溪。", f: "景美溪在景美與新店交界匯入新店溪,新店溪再與大漢溪合成淡水河。", en: 'Jingmei Creek joins the Xindian River at the Jingmei-Xindian border; the Xindian River then merges with the Dahan River to form the Danshui River.' } },
    { q: { s: "台灣最南端的燈塔是?", f: "位於台灣本島最南端、被稱為「東亞之光」的燈塔是?" , en: 'Which lighthouse marks Taiwan\'s southernmost point?' },
      o: ["富貴角燈塔", "三貂角燈塔", "鵝鑾鼻燈塔", "白沙岬燈塔"], oen: ['Fugui Cape Lighthouse', 'Sandiao Cape Lighthouse', 'Eluanbi Lighthouse', 'Baishajia Lighthouse'],
      a: 2,
      why: { s: "鵝鑾鼻燈塔。", f: "鵝鑾鼻燈塔在屏東恆春,1883 年建成,是台灣光力最強的燈塔。", en: 'Eluanbi Lighthouse in Hengchun, Pingtung, built in 1883, is Taiwan\'s most powerful lighthouse.' } },
    { q: { s: "端午節要吃什麼?", f: "農曆五月五日端午節的應景食物是?" , en: 'What do people eat at the Dragon Boat Festival?' },
      o: ["月餅", "湯圓", "粽子", "年糕"], oen: ['Mooncakes', 'Sweet rice balls', 'Sticky rice dumplings (zongzi)', 'Nian gao (rice cake)'],
      a: 2,
      why: { s: "端午吃粽子。", f: "端午節吃粽子、划龍舟,傳說是為了紀念詩人屈原。", en: 'On the Dragon Boat Festival, people eat zongzi and race dragon boats, said to commemorate the poet Qu Yuan.' } },
    { q: { s: "台灣第一條鐵路是誰蓋的?", f: "清朝末年在台灣興建基隆到新竹鐵路的巡撫是?" , en: 'Who built Taiwan\'s first railway?' },
      o: ["劉銘傳", "沈葆楨", "鄭成功", "施琅"], oen: ['Liu Mingchuan', 'Shen Baozhen', 'Koxinga', 'Shi Lang'],
      a: 0,
      why: { s: "劉銘傳蓋的。", f: "劉銘傳 1887 年開始興建台灣第一條鐵路,1893 年通到新竹。", en: 'Liu Mingchuan began building Taiwan\'s first railway in 1887, reaching Hsinchu by 1893.' } },
    { q: { s: "木柵動物園是從哪裡搬來的?", f: "台北市立動物園 1986 年搬到木柵之前,原本在?" , en: 'Where did Muzha Zoo move from?' },
      o: ["圓山", "北投", "士林", "板橋"], oen: ['Yuanshan', 'Beitou', 'Shilin', 'Banqiao'],
      a: 0,
      why: { s: "從圓山搬來的。", f: "圓山動物園 1914 年成立,因空間不足於 1986 年遷到木柵現址。", en: 'Yuanshan Zoo opened in 1914 and, running out of space, relocated to its current Muzha site in 1986.' } },
    { q: { s: "台灣的鈔票上有帝雉和櫻花鉤吻鮭,分別在哪兩張?", f: "新台幣哪兩種面額的鈔票背面印有帝雉與櫻花鉤吻鮭?" , en: 'Which two banknotes feature the Mikado pheasant and the Formosan landlocked salmon?' },
      o: ["100 元和 500 元", "500 元和 1000 元", "1000 元和 2000 元", "200 元和 2000 元"], oen: ['NT$100 and NT$500', 'NT$500 and NT$1000', 'NT$1000 and NT$2000', 'NT$200 and NT$2000'],
      a: 2,
      why: { s: "1000 元帝雉、2000 元鮭魚。", f: "一千元鈔背面是帝雉與玉山,兩千元鈔背面是櫻花鉤吻鮭與南湖大山。", en: 'The back of the NT$1000 bill shows the Mikado pheasant and Yushan; the NT$2000 bill shows the Formosan landlocked salmon and Nanhu Mountain.' } },
    { q: { s: "清朝時期,木柵和深坑一帶最主要的農產是?", f: "清代木柵、深坑山區種植的主要經濟作物是?" , en: 'What was the main crop in Qing-era Muzha and Shenkeng?' },
      o: ["稻米", "茶葉", "香蕉", "甘蔗"], oen: ['Rice', 'Tea', 'Bananas', 'Sugarcane'],
      a: 1,
      why: { s: "是茶葉。", f: "清代北台灣山區大量種茶外銷,茶葉沿景美溪、淡水河運到大稻埕出口。", en: 'In the Qing dynasty, the hills of northern Taiwan grew large amounts of tea for export, shipped down Jingmei Creek and the Danshui River to Dadaocheng.' } },
    { q: { s: "台北市立動物園位於哪個行政區?", f: "木柵動物園所在的台北市行政區是?" , en: 'Which Taipei district is the zoo in?' },
      o: ["大安區", "中正區", "文山區", "信義區"], oen: ['Da\'an District', 'Zhongzheng District', 'Wenshan District', 'Xinyi District'],
      a: 2,
      why: { s: "文山區。", f: "文山區由舊木柵區與景美區合併而成,動物園、貓空、政治大學都在這裡。", en: 'Wenshan District was formed by merging the old Muzha and Jingmei districts; the zoo, Maokong and NCCU are all here.' } },
    { q: { s: "台灣有幾個直轄市?", f: "目前台灣的直轄市共有幾個?" , en: 'How many special municipalities does Taiwan have?' },
      o: ["4 個", "5 個", "6 個", "7 個"], oen: ['4', '5', '6', '7'],
      a: 2,
      why: { s: "6 個。", f: "台北、新北、桃園、台中、台南、高雄六都。", en: 'Six: Taipei, New Taipei, Taoyuan, Taichung, Tainan and Kaohsiung.' } }
  ]
},

/* ══ 7 ══ 自然教室・元素消消樂 ══════════════════════════ 益智·消除反應 ══ */
/* ★ v1.42.0(老師需求 2026-09-09)— 主題與玩法全面重作:原「木柵茶行秤重換算」(id:'scale',quiz引擎,24題單位換算)
   整批下架換掉,id 改用新的 'elemmatch' 避免跟舊排行榜資料混在一起;舊 24 題題庫「先隱藏保留」,
   完整原文備份在本檔 window.MG_GAMES 陣列關閉之後的 window.MG_RESERVED_SCALE_QUIZ(不在 MG_GAMES 內,不會被選單抓到,
   純粹保留供老師之後決定要挪去哪一款關卡再說)。
   新玩法:5×5 棋盤七元素,拖一顆寶石 10 秒內沿路徑連續交換相鄰格,橫/直 3 連以上消除,
   掉落補齊後再連鎖算 combo;消 3/4/5 顆基礎傷害 10/12/15,combo 每層 +10%(上限100%)疊加在該層傷害上;
   沒有消除(含逾時未動)⇒ 玩家受到對手固定傷害(既有戰鬥模型答錯分支)。 */
{
  id: 'elemmatch',
  tag: '益智', tagEn: 'Puzzle',   /* ★ v1.10.4 老師:關卡卡片左上角科目小標籤 */
  icon: '💎',
  color: '#5a9ad9',
  subject: '益智 · 反應與觀察', subjectEn: 'Puzzle · Pattern & Reaction',
  name: { s: '元素消消樂', f: '自然教室・元素消消樂', en: 'Element Match' },
  diff: 3,
  skills: ['觀察力', '手眼協調'], skillsEn: ['Observation', 'Hand-eye coordination'],
  thumb: '自然教室.png',   /* ★ v1.42.0 老師裁定:落點視覺改成自然教室(元素選擇頁)風格,取代原本茶行/秤子意象 */
  bgm: 'bgm-arena-battle-01',   /* 沿用原本這個關卡位置的戰鬥曲,不重挑 */
  amb: '數位數字飛舞.gif',
  story: {
    s: '排開元素寶石,湊出三個一樣的就會消失!',
    f: '自然教室的元素選擇頁裡,七種元素的能量寶石整齊排列著。拖一顆,滑動它,湊出三顆同元素連成一線就會發光消失。',
    en: 'Line up matching element gems in the nature classroom to clear them.'
  },
  goal: {
    s: '練習觀察與快速反應。',
    f: '在限時中觀察棋盤,練習快速找出可以連成一線的元素組合,並抓住連鎖消除的節奏。',
    en: 'Practice quick observation and reaction under time pressure.'
  },
  how: {
    s: '拖一顆寶石,滑到旁邊交換位置,湊出 3 個以上同元素連線就會消除。',
    f: '每回合 10 秒:選一顆寶石拖曳(可連續滑過多格,不限格數),放開後判定橫排或直排是否有 3 個以上同元素連成一線;有就消除、掉落、補齊,補齊後又剛好連成一線會繼續連鎖(combo)。',
    en: 'Drag a gem to swap with a neighbor; matching 3+ in a row or column clears them.'
  },
  engine: 'match3',
  rounds: [ {} ],   /* ★ 佔位用:match3 是連續型玩法,盤面由 _M3 自行管理,不吃逐題題庫 */
  hint: { s: '橫排、直排都可以,斜線不算喔!', f: '只認橫排或直排連續 3 個以上同元素,斜線不算數。' }
},


/* ══ 8 ══ 台灣俗諺解謎 ══════════════════════════ 語文·本土語 ══ */
{
  id: 'proverb',
  tag: '本土語', tagEn: 'Taiwanese',   /* ★ v1.10.4 老師:關卡卡片左上角科目小標籤 */
  icon: '🗣',
  color: '#c4634f',
  subject: '語文 · 本土語言與生活智慧', subjectEn: 'Language · Taiwanese',
  name: { s: '俗諺解謎王', f: '阿嬤的俗諺解謎王', en: 'Proverb Puzzle' },   /* ★ v1.7.0 老師:關卡名稱重新設計得更活潑(原 s「台灣俗諺」f「台灣俗諺解謎」) */
  diff: 2,
  skills: ['閱讀理解'], skillsEn: ['Reading'],
  thumb: '三峽老街.png',
  bgm: 'bgm-battle-02',   /* ★ v1.30.0 老師需求:15 款各換不同戰鬥曲,依文化適宜性挑選—台灣本土語俗諺配 Q戰鬥音樂02(原 bgm-avatar-card) */   /* ★ v1.3.0 遊戲中 BGM(index.html 的 <audio id>,沿用主程式既有曲) */
  amb: '花瓣飛起.gif',   /* ★ v1.3.0 題卡橫幅上的環境動態 GIF(沿用主程式素材,已驗 200) */
  story: {
    s: '阿嬤說的台灣話是什麼意思?',
    f: '老街的長輩隨口說出一句俗諺。這些話裡藏著台灣人的生活智慧,你聽得懂幾句?',
    en: 'What does Grandma\'s Taiwanese saying mean?'   /* ★ v1.11.0 英文版 */
  },
  goal: {
    s: '知道台灣俗諺在說什麼。',
    f: '理解台灣閩南語俗諺的字面意義與引申道理,體會其中的農漁生活經驗與價值觀。',
    en: 'Learn what Taiwanese proverbs mean.'   /* ★ v1.11.0 英文版 */
  },
  how: {
    s: '看一句俗諺,選出它的意思。',
    f: '每題呈現一句台灣俗諺,請選出最貼近的解釋;答案會補充這句話的生活背景。',
    en: 'Read a proverb and pick its meaning.'   /* ★ v1.11.0 英文版 */
  },
  engine: 'quiz',
  pick: 15,   /* ★ v1.29.0 戰鬥模式:每局抽 15 題(KO=答對 10,留 5 題容錯)(原 pick:12) ｜ ★ v1.7.0 題庫擴充後每局隨機抽 12 題(每次玩到的不同) */
  time: 20,
  questions: [
    /* ★ v1.9.0 第 3 批:以下 61 題取自翻牌俗諺池(選項為完整等長句,干擾項刻意字面直譯) */
    { q: { s: '「好酒沉甕底」是什麼意思?', f: '「好酒沉甕底」這句俗諺的意思是?' , en: 'What does \'好酒沉甕底\' mean?' }, o: ['酒放太久會壞掉', '先喝的酒比較好喝', '好酒要放在最下面', '好東西留在最後面'], oen: ['Wine spoils if stored too long', 'The first wine poured tastes best', 'Good wine should be kept at the bottom', 'The best is saved for last'], a: 3,
      why: { s: '好東西留在最後面。', f: '「好酒沉甕底」:好東西留在最後面。', en: '\'好酒沉甕底\': the best is saved for last.' } },
    { q: { s: '「食飯皇帝大」是什麼意思?', f: '「食飯皇帝大」這句俗諺的意思是?' , en: 'What does \'食飯皇帝大\' mean?' }, o: ['吃飯要坐在最前面', '吃飯的時候最重要', '皇帝吃的飯最好吃', '吃飯要吃很多才行'], oen: ['You should sit at the front to eat', 'Nothing should interrupt mealtime', 'The emperor\'s food tastes the best', 'You must eat a lot at meals'], a: 1,
      why: { s: '吃飯的時候最重要。', f: '「食飯皇帝大」:吃飯的時候最重要。', en: '\'食飯皇帝大\': nothing should interrupt mealtime — it comes first.' } },
    { q: { s: '「千金買厝萬金買厝邊」是什麼意思?', f: '「千金買厝萬金買厝邊」這句俗諺的意思是?' , en: 'What does \'千金買厝萬金買厝邊\' mean?' }, o: ['鄰居都很有錢才好', '房子要買最貴的才好', '好鄰居比房子更難得', '買房子要花很多錢'], oen: ['It\'s good if all your neighbours are rich', 'You should buy the most expensive house', 'A good neighbour is harder to find than a good house', 'Buying a house costs a lot of money'], a: 2,
      why: { s: '好鄰居比房子更難得。', f: '「千金買厝萬金買厝邊」:好鄰居比房子更難得。', en: '\'千金買厝萬金買厝邊\': a good neighbour is harder to find than a good house.' } },
    { q: { s: '「醫生驚治嗽土水驚抓漏」是什麼意思?', f: '「醫生驚治嗽土水驚抓漏」這句俗諺的意思是?' , en: 'What does \'醫生驚治嗽土水驚抓漏\' mean?' }, o: ['每一行都有最難的事', '咳嗽和漏水都很嚴重', '醫生和工人都很怕水', '生病要找工人來修'], oen: ['Coughs and leaks are both very serious', 'Every profession has its hardest challenge', 'Doctors and builders are both afraid of water', 'See a builder if you\'re sick'], a: 0,
      why: { s: '每一行都有最難的事。', f: '「醫生驚治嗽土水驚抓漏」:每一行都有最難的事。', en: '\'醫生驚治嗽土水驚抓漏\': every profession has its own hardest challenge.' } },
    { pic: 'proverb_pv38.webp', q: { s: '「三分天註定七分靠拍拚」是什麼意思?', f: '「三分天註定七分靠拍拚」這句俗諺的意思是?' , en: 'What does \'三分天註定七分靠拍拚\' mean?' }, o: ['命運已經決定好了', '運氣佔了大部分', '努力比運氣更重要', '只要拚三分就夠了'], oen: ['Fate is already decided', 'Luck makes up most of your success', 'Hard work matters more than luck', 'Trying just 30% is enough'], a: 2,
      why: { s: '努力比運氣更重要。', f: '「三分天註定七分靠拍拚」:努力比運氣更重要。', en: '\'三分天註定七分靠拍拚\': hard work matters more than luck.' } },
    { q: { s: '「人情留一線日後好相見」是什麼意思?', f: '「人情留一線日後好相見」這句俗諺的意思是?' , en: 'What does \'人情留一線日後好相見\' mean?' }, o: ['以後見面要留一線', '人情像線一樣很細', '做人要留餘地才好相處', '見面時要帶一條線'], oen: ['Leave a thread behind when you meet again', 'Kindness is as thin as a thread', 'Leave room for goodwill so you can meet again comfortably', 'Bring a piece of thread when you meet'], a: 2,
      why: { s: '做人要留餘地才好相處。', f: '「人情留一線日後好相見」:做人要留餘地才好相處。', en: '\'人情留一線日後好相見\': leave room for goodwill so future meetings stay comfortable.' } },
    { q: { s: '「我食鹽較濟你食米」是什麼意思?', f: '「我食鹽較濟你食米」這句俗諺的意思是?' , en: 'What does \'我食鹽較濟你食米\' mean?' }, o: ['你吃米比我吃得多', '我比較喜歡吃鹹的', '鹽和米都要吃得多', '我的經驗比你多'], oen: ['You\'ve eaten more rice than I have', 'I just prefer salty food', 'You should eat plenty of both salt and rice', 'I have more life experience than you'], a: 3,
      why: { s: '我的經驗比你多。', f: '「我食鹽較濟你食米」:我的經驗比你多。', en: '\'我食鹽較濟你食米\' (I\'ve eaten more salt than you\'ve eaten rice): I have more experience than you.' } },
    { q: { s: '「目睭花花匏仔看做菜瓜」是什麼意思?', f: '「目睭花花匏仔看做菜瓜」這句俗諺的意思是?' , en: 'What does \'目睭花花匏仔看做菜瓜\' mean?' }, o: ['匏仔和菜瓜長得一樣', '看到花就想到菜瓜', '看走眼把東西看錯了', '眼睛花了要去看醫生'], oen: ['A gourd and a loofah look the same', 'Seeing a flower reminds you of a loofah', 'Your eyes played tricks and you mistook one thing for another', 'Blurry eyes mean you should see a doctor'], a: 2,
      why: { s: '看走眼把東西看錯了。', f: '「目睭花花匏仔看做菜瓜」:看走眼把東西看錯了。', en: '\'目睭花花匏仔看做菜瓜\': your eyes played tricks and you mistook one thing for another.' } },
    { q: { s: '「頭過身就過」是什麼意思?', f: '「頭過身就過」這句俗諺的意思是?' , en: 'What does \'頭過身就過\' mean?' }, o: ['開頭最難,過了就順利', '走路要頭先走過去', '頭要先過身體才能過', '過去的事就讓它過去'], oen: ['The start is hardest — once past it, the rest is easy', 'When walking, your head goes first', 'The head must pass before the body can', 'Let bygones be bygones'], a: 0,
      why: { s: '開頭最難,過了就順利。', f: '「頭過身就過」:開頭最難,過了就順利。', en: '\'頭過身就過\': the start is hardest — once past it, the rest goes smoothly.' } },
    { q: { s: '「樹頭徛予在毋驚樹尾做風颱」是什麼意思?', f: '「樹頭徛予在毋驚樹尾做風颱」這句俗諺的意思是?' , en: 'What does \'樹頭徛予在毋驚樹尾做風颱\' mean?' }, o: ['樹尾比樹頭更重要', '颱風來時要抱住樹頭', '根基穩就不怕風雨', '樹要種在風大的地方'], oen: ['The treetop matters more than the roots', 'Hug the trunk when a typhoon comes', 'A strong foundation isn\'t afraid of storms', 'Trees should be planted in windy places'], a: 2,
      why: { s: '根基穩就不怕風雨。', f: '「樹頭徛予在毋驚樹尾做風颱」:根基穩就不怕風雨。', en: '\'樹頭徛予在毋驚樹尾做風颱\': a strong foundation isn\'t afraid of storms.' } },
    { pic: 'proverb_pv37.webp', q: { s: '「少年袂曉想食老毋成樣」是什麼意思?', f: '「少年袂曉想食老毋成樣」這句俗諺的意思是?' , en: 'What does \'少年袂曉想食老毋成樣\' mean?' }, o: ['年輕人想得比老人少', '老人比較不會想事情', '少年不用想太多', '年輕不努力老了會後悔'], oen: ['Young people think less than old people', 'Old people think less than young people', 'The young don\'t need to think much', 'If you don\'t work hard when young, you\'ll regret it when old'], a: 3,
      why: { s: '年輕不努力老了會後悔。', f: '「少年袂曉想食老毋成樣」:年輕不努力老了會後悔。', en: '\'少年袂曉想食老毋成樣\': if you don\'t work hard when young, you\'ll regret it when old.' } },
    { q: { s: '「田無溝水無流」是什麼意思?', f: '「田無溝水無流」這句俗諺的意思是?' , en: 'What does \'田無溝水無流\' mean?' }, o: ['水溝裡的水不會流', '田裡一定要挖水溝', '彼此不相干不往來', '沒有水田就種不成'], oen: ['Water in a ditch never flows', 'Every rice paddy must have a ditch', 'Two parties have no dealings with each other', 'Without a paddy, you can\'t grow rice'], a: 2,
      why: { s: '彼此不相干不往來。', f: '「田無溝水無流」:彼此不相干不往來。', en: '\'田無溝水無流\': the two sides have nothing to do with each other.' } },
    { q: { s: '「一日徙栽三日徛黃」是什麼意思?', f: '「一日徙栽三日徛黃」這句俗諺的意思是?' , en: 'What does \'一日徙栽三日徛黃\' mean?' }, o: ['種樹要挑黃色的土', '植物一天就能長好', '常換環境很難安定', '移植三天就會變黃'], oen: ['You should pick yellow soil for planting trees', 'A plant can grow fully in one day', 'Constantly changing environments makes it hard to settle', 'Transplants turn yellow after three days'], a: 2,
      why: { s: '常換環境很難安定。', f: '「一日徙栽三日徛黃」:常換環境很難安定。', en: '\'一日徙栽三日徛黃\': constantly changing environments makes it hard to settle.' } },
    { q: { s: '「早起三日當一工」是什麼意思?', f: '「早起三日當一工」這句俗諺的意思是?' , en: 'What does \'早起三日當一工\' mean?' }, o: ['三天只要工作一天', '上班要早起三天', '早起三天等於一天', '早起可以多做很多事'], oen: ['Three days of work becomes just one', 'Get up early for three days at work', 'Rising early for three days equals one whole day', 'Rising early lets you get much more done'], a: 3,
      why: { s: '早起可以多做很多事。', f: '「早起三日當一工」:早起可以多做很多事。', en: '\'早起三日當一工\': rising early lets you get much more done.' } },
    { q: { s: '「家己種一欉較贏看別人」是什麼意思?', f: '「家己種一欉較贏看別人」這句俗諺的意思是?' , en: 'What does \'家己種一欉較贏看別人\' mean?' }, o: ['自己動手比羨慕別人實在', '自己種的樹比較好看', '看別人種樹很有趣', '種一棵樹就贏過別人'], oen: ['Doing it yourself beats envying others', 'A tree you plant yourself looks nicer', 'Watching others plant trees is fun', 'Planting one tree beats everyone else'], a: 0,
      why: { s: '自己動手比羨慕別人實在。', f: '「家己種一欉較贏看別人」:自己動手比羨慕別人實在。', en: '\'家己種一欉較贏看別人\': doing it yourself is more worthwhile than envying others.' } },
    { q: { s: '「在家日日好出外朝朝難」是什麼意思?', f: '「在家日日好出外朝朝難」這句俗諺的意思是?' , en: 'What does \'在家日日好出外朝朝難\' mean?' }, o: ['每天待在家裡最好', '早上出門比較困難', '在家方便出門處處難', '出門每天早上都很難'], oen: ['Staying home every day is best', 'Mornings are harder to leave the house', 'Home is easy, but everywhere away from home is hard', 'Going out every morning is hard'], a: 2,
      why: { s: '在家方便出門處處難。', f: '「在家日日好出外朝朝難」:在家方便出門處處難。', en: '\'在家日日好出外朝朝難\': home is easy, but everywhere away from home is hard.' } },
    { q: { s: '「惡馬惡人騎」是什麼意思?', f: '「惡馬惡人騎」這句俗諺的意思是?' , en: 'What does \'惡馬惡人騎\' mean?' }, o: ['兇的馬不能騎', '壞馬只有壞人會騎', '再兇的人也有人治得了', '騎馬的人都很兇'], oen: ['A fierce horse shouldn\'t be ridden', 'Only bad people ride bad horses', 'However fierce someone is, someone can always handle them', 'People who ride horses are all fierce'], a: 2,
      why: { s: '再兇的人也有人治得了。', f: '「惡馬惡人騎」:再兇的人也有人治得了。', en: '\'惡馬惡人騎\': however fierce someone is, there\'s always someone who can handle them.' } },
    { q: { s: '「猛虎袂當拄猴群」是什麼意思?', f: '「猛虎袂當拄猴群」這句俗諺的意思是?' , en: 'What does \'猛虎袂當拄猴群\' mean?' }, o: ['猴子比老虎厲害', '老虎不喜歡猴子', '老虎打不過猴子', '再厲害也敵不過一大群'], oen: ['Monkeys are stronger than tigers', 'Tigers dislike monkeys', 'A tiger can\'t beat a monkey', 'However strong you are, you can\'t beat a whole crowd'], a: 3,
      why: { s: '再厲害也敵不過一大群。', f: '「猛虎袂當拄猴群」:再厲害也敵不過一大群。', en: '\'猛虎袂當拄猴群\': however strong you are, you can\'t beat a whole crowd.' } },
    { q: { s: '「一句話三斤六重」是什麼意思?', f: '「一句話三斤六重」這句俗諺的意思是?' , en: 'What does \'一句話三斤六重\' mean?' }, o: ['說話要說三斤六', '一句話很重說不出口', '話說得越多越重', '說話有份量要謹慎'], oen: ['Words should weigh exactly 3.6 catty', 'A word can be too heavy to say', 'The more you talk, the heavier it gets', 'Words carry weight, so speak carefully'], a: 3,
      why: { s: '說話有份量要謹慎。', f: '「一句話三斤六重」:說話有份量要謹慎。', en: '\'一句話三斤六重\': words carry weight, so speak carefully.' } },
    { q: { s: '「天無絕人之路」是什麼意思?', f: '「天無絕人之路」這句俗諺的意思是?' , en: 'What does \'天無絕人之路\' mean?' }, o: ['人走的路不會斷', '天上沒有路可以走', '再困難也有辦法', '老天不會幫忙人'], oen: ['A road for people never breaks', 'There are no roads in the sky', 'However hard things get, there\'s always a way', 'Heaven never helps people'], a: 2,
      why: { s: '再困難也有辦法。', f: '「天無絕人之路」:再困難也有辦法。', en: '\'天無絕人之路\': however hard things get, there\'s always a way.' } },
    { q: { s: '「細空毋補大空叫苦」是什麼意思?', f: '「細空毋補大空叫苦」這句俗諺的意思是?' , en: 'What does \'細空毋補大空叫苦\' mean?' }, o: ['小洞不用補大洞才要', '補洞的時候會很痛苦', '大洞比小洞更難補', '小問題不處理會變大麻煩'], oen: ['Don\'t bother patching small holes, only big ones', 'Patching holes is a painful job', 'Big holes are harder to patch than small ones', 'Ignoring small problems lets them grow into big trouble'], a: 3,
      why: { s: '小問題不處理會變大麻煩。', f: '「細空毋補大空叫苦」:小問題不處理會變大麻煩。', en: '\'細空毋補大空叫苦\': ignoring small problems lets them grow into big trouble.' } },
    { q: { s: '「一年換二十四個頭家」是什麼意思?', f: '「一年換二十四個頭家」這句俗諺的意思是?' , en: 'What does \'一年換二十四個頭家\' mean?' }, o: ['老闆一年換二十四次', '一直換工作做不長久', '一年要換很多衣服', '一年有二十四個節氣'], oen: ['Your boss changes 24 times a year', 'Constantly switching jobs never leads anywhere lasting', 'You should change clothes many times a year', 'There are 24 solar terms in a year'], a: 1,
      why: { s: '一直換工作做不長久。', f: '「一年換二十四個頭家」:一直換工作做不長久。', en: '\'一年換二十四個頭家\': constantly switching jobs never leads anywhere lasting.' } },
    { q: { s: '「好心予雷唚」是什麼意思?', f: '「好心予雷唚」這句俗諺的意思是?' , en: 'What does \'好心予雷唚\' mean?' }, o: ['好人會被雷打到', '打雷的時候要親吻', '好心卻沒有好報', '做好事會遇到打雷'], oen: ['Good people get struck by lightning', 'You should kiss during thunder', 'A kind heart goes unrewarded', 'Doing good deeds brings thunderstorms'], a: 2,
      why: { s: '好心卻沒有好報。', f: '「好心予雷唚」:好心卻沒有好報。', en: '\'好心予雷唚\': a kind heart sometimes goes unrewarded.' } },
    { q: { s: '「圓人會扁扁人會圓」是什麼意思?', f: '「圓人會扁扁人會圓」這句俗諺的意思是?' , en: 'What does \'圓人會扁扁人會圓\' mean?' }, o: ['世事會變窮富會互換', '圓的人會變扁', '胖的人會變瘦', '人的臉會變形'], oen: ['Fortunes change — rich and poor can swap places', 'Round people will become flat', 'Fat people will become thin', 'People\'s faces can change shape'], a: 0,
      why: { s: '世事會變窮富會互換。', f: '「圓人會扁扁人會圓」:世事會變窮富會互換。', en: '\'圓人會扁扁人會圓\': fortunes change — rich and poor can swap places over time.' } },
    { q: { s: '「鴨母裝金也是扁喙」是什麼意思?', f: '「鴨母裝金也是扁喙」這句俗諺的意思是?' , en: 'What does \'鴨母裝金也是扁喙\' mean?' }, o: ['外表打扮本質不變', '鴨子戴金子很好看', '母鴨比公鴨有錢', '鴨子的嘴巴是金色'], oen: ['Dressing up doesn\'t change what\'s underneath', 'A duck decked in gold looks lovely', 'Female ducks are richer than males', 'A duck\'s beak is golden'], a: 0,
      why: { s: '外表打扮本質不變。', f: '「鴨母裝金也是扁喙」:外表打扮本質不變。', en: '\'鴨母裝金也是扁喙\': dressing something up doesn\'t change its true nature.' } },
    { q: { s: '「六月芥菜假有心」是什麼意思?', f: '「六月芥菜假有心」這句俗諺的意思是?' , en: 'What does \'六月芥菜假有心\' mean?' }, o: ['假裝關心不是真心', '六月的芥菜很好吃', '芥菜要在六月種', '芥菜六月才有心'], oen: ['Pretending to care isn\'t the same as truly caring', 'Mustard greens in June taste great', 'Mustard greens should be planted in June', 'Mustard greens only \'have a heart\' in June'], a: 0,
      why: { s: '假裝關心不是真心。', f: '「六月芥菜假有心」:假裝關心不是真心。', en: '\'六月芥菜假有心\': pretending to care isn\'t the same as truly caring.' } },
    { q: { s: '「空喙哺舌」是什麼意思?', f: '「空喙哺舌」這句俗諺的意思是?' , en: 'What does \'空喙哺舌\' mean?' }, o: ['光說不做', '嘴巴張開沒有舌頭', '舌頭要慢慢嚼', '嘴巴空空沒東西吃'], oen: ['All talk, no action', 'An open mouth with no tongue', 'You should chew your tongue slowly', 'An empty mouth with nothing to eat'], a: 0,
      why: { s: '光說不做。', f: '「空喙哺舌」:光說不做。', en: '\'空喙哺舌\': all talk, no action.' } },
    { q: { s: '「一時風駛一時船」是什麼意思?', f: '「一時風駛一時船」這句俗諺的意思是?' , en: 'What does \'一時風駛一時船\' mean?' }, o: ['看情況隨機應變', '開船要等風來', '風一吹船就會開', '一小時只能開一艘船'], oen: ['Adapt to the situation as it changes', 'A boat needs to wait for wind', 'Wind alone can make a boat sail', 'Only one boat can sail per hour'], a: 0,
      why: { s: '看情況隨機應變。', f: '「一時風駛一時船」:看情況隨機應變。', en: '\'一時風駛一時船\': adapt your approach as the situation changes.' } },
    { q: { s: '「三代粒積一代開空」是什麼意思?', f: '「三代粒積一代開空」這句俗諺的意思是?' , en: 'What does \'三代粒積一代開空\' mean?' }, o: ['三代人住在一起', '一代人只能存一點', '三代人一起存錢', '辛苦積蓄被敗家子花光'], oen: ['Three generations live together', 'Each generation can only save a little', 'Three generations save money together', 'A wastrel squanders what three generations saved'], a: 3,
      why: { s: '辛苦積蓄被敗家子花光。', f: '「三代粒積一代開空」:辛苦積蓄被敗家子花光。', en: '\'三代粒積一代開空\': a wastrel can squander in one generation what took three generations to save.' } },
    { q: { s: '「井水毋犯河水」是什麼意思?', f: '「井水毋犯河水」這句俗諺的意思是?' , en: 'What does \'井水毋犯河水\' mean?' }, o: ['井水不可以倒進河裡', '各管各的互不干涉', '河水比井水乾淨', '井水和河水不一樣'], oen: ['Well water shouldn\'t be poured into a river', 'Each keeps to their own business without interfering', 'River water is cleaner than well water', 'Well water and river water are different'], a: 1,
      why: { s: '各管各的互不干涉。', f: '「井水毋犯河水」:各管各的互不干涉。', en: '\'井水毋犯河水\': each side minds its own business and doesn\'t interfere with the other.' } },
    { q: { s: '「一粒米百粒汗」是什麼意思?', f: '「一粒米百粒汗」這句俗諺的意思是?' , en: 'What does \'一粒米百粒汗\' mean?' }, o: ['一粒米可以流一百滴汗', '吃米飯會流很多汗', '米要曬很久才會乾', '珍惜食物得來不易'], oen: ['One grain of rice can produce a hundred drops of sweat', 'Eating rice makes you sweat a lot', 'Rice must be dried in the sun for a long time', 'Cherish food, since it\'s hard-won'], a: 3,
      why: { s: '珍惜食物得來不易。', f: '「一粒米百粒汗」:珍惜食物得來不易。', en: '\'一粒米百粒汗\': cherish food, because it\'s hard-won.' } },
    { q: { s: '「大目新娘看無灶」是什麼意思?', f: '「大目新娘看無灶」這句俗諺的意思是?' , en: 'What does \'大目新娘看無灶\' mean?' }, o: ['東西在眼前卻找不到', '新娘看不到廚房', '大眼睛的人看不遠', '新娘的眼睛很大'], oen: ['Something right in front of you can still go unnoticed', 'A bride can\'t see the kitchen', 'People with big eyes can\'t see far', 'The bride has very big eyes'], a: 0,
      why: { s: '東西在眼前卻找不到。', f: '「大目新娘看無灶」:東西在眼前卻找不到。', en: '\'大目新娘看無灶\': something right in front of you can still go completely unnoticed.' } },
    { q: { s: '「頭燒燒尾冷冷」是什麼意思?', f: '「頭燒燒尾冷冷」這句俗諺的意思是?' , en: 'What does \'頭燒燒尾冷冷\' mean?' }, o: ['發燒的時候腳會冷', '頭很熱腳很冷', '虎頭蛇尾沒有堅持', '頭髮燙了尾巴冷了'], oen: ['A fever makes your feet cold', 'Your head is hot and your feet are cold', 'Starting strong then losing all follow-through', 'Curling hair heats the ends and cools the tips'], a: 2,
      why: { s: '虎頭蛇尾沒有堅持。', f: '「頭燒燒尾冷冷」:虎頭蛇尾沒有堅持。', en: '\'頭燒燒尾冷冷\': starting strong but losing all follow-through, like a tiger\'s head and a snake\'s tail.' } },
    { q: { s: '「人比人氣死人」是什麼意思?', f: '「人比人氣死人」這句俗諺的意思是?' , en: 'What does \'人比人氣死人\' mean?' }, o: ['比賽輸了會生氣', '人多的地方會生氣', '跟別人比較只會生氣', '人和人比賽會很累'], oen: ['Losing a competition makes you angry', 'Crowded places make people angry', 'Comparing yourself to others only brings frustration', 'Competing with others is exhausting'], a: 2,
      why: { s: '跟別人比較只會生氣。', f: '「人比人氣死人」:跟別人比較只會生氣。', en: '\'人比人氣死人\': comparing yourself to others only brings frustration.' } },
    { q: { s: '「好狗毋擋路」是什麼意思?', f: '「好狗毋擋路」這句俗諺的意思是?' , en: 'What does \'好狗毋擋路\' mean?' }, o: ['好人不會擋別人的路', '路上不能養狗', '狗不可以在路上', '好狗會幫忙擋路'], oen: ['A good person doesn\'t block others\' way', 'Dogs aren\'t allowed on the road', 'No dogs allowed on the street', 'A good dog will help block the road'], a: 0,
      why: { s: '好人不會擋別人的路。', f: '「好狗毋擋路」:好人不會擋別人的路。', en: '\'好狗毋擋路\': a good, decent person doesn\'t get in others\' way.' } },
    { q: { s: '「一步一跤印」是什麼意思?', f: '「一步一跤印」這句俗諺的意思是?' , en: 'What does \'一步一跤印\' mean?' }, o: ['走路要看腳印', '做事踏實一步一步來', '一步只能踩一個印', '走路會留下腳印'], oen: ['Watch your footprints as you walk', 'Working steadily, one solid step at a time', 'Only one footprint per step', 'Walking leaves footprints behind'], a: 1,
      why: { s: '做事踏實一步一步來。', f: '「一步一跤印」:做事踏實一步一步來。', en: '\'一步一跤印\': working steadily, one solid step at a time.' } },
    { q: { s: '「樹大分枝」是什麼意思?', f: '「樹大分枝」這句俗諺的意思是?' , en: 'What does \'樹大分枝\' mean?' }, o: ['大樹的樹枝很多', '樹長大要砍樹枝', '孩子長大各自成家', '樹枝要分開種'], oen: ['A big tree has many branches', 'Big trees need their branches cut', 'Children grow up and start their own families', 'Branches should be planted separately'], a: 2,
      why: { s: '孩子長大各自成家。', f: '「樹大分枝」:孩子長大各自成家。', en: '\'樹大分枝\': as children grow up, they start their own separate families.' } },
    { q: { s: '「飼老鼠咬布袋」是什麼意思?', f: '「飼老鼠咬布袋」這句俗諺的意思是?' , en: 'What does \'飼老鼠咬布袋\' mean?' }, o: ['老鼠會咬破袋子', '養老鼠要用布袋', '養了對自己有害的人', '布袋裡有老鼠'], oen: ['Mice will chew through a sack', 'You need a sack to raise mice', 'Someone you helped turns around and harms you', 'There are mice inside the sack'], a: 2,
      why: { s: '養了對自己有害的人。', f: '「飼老鼠咬布袋」:養了對自己有害的人。', en: '\'飼老鼠咬布袋\': you helped raise someone who then turns around and harms you.' } },
    { q: { s: '「見笑轉受氣」是什麼意思?', f: '「見笑轉受氣」這句俗諺的意思是?' , en: 'What does \'見笑轉受氣\' mean?' }, o: ['笑一笑就不生氣了', '因丟臉而生氣', '看到笑話會生氣', '被笑的人會受傷'], oen: ['A laugh makes anger disappear', 'Getting angry out of embarrassment', 'Hearing a joke makes you angry', 'Being laughed at causes injury'], a: 1,
      why: { s: '因丟臉而生氣。', f: '「見笑轉受氣」:因丟臉而生氣。', en: '\'見笑轉受氣\': getting angry as a cover for embarrassment.' } },
    { q: { s: '「龜跤趖出來」是什麼意思?', f: '「龜跤趖出來」這句俗諺的意思是?' , en: 'What does \'龜跤趖出來\' mean?' }, o: ['烏龜要曬太陽', '烏龜的腳伸出來', '露出馬腳被發現', '烏龜走得很慢'], oen: ['A turtle needs to sunbathe', 'A turtle\'s legs stick out', 'The truth comes out and the trick is exposed', 'Turtles walk very slowly'], a: 2,
      why: { s: '露出馬腳被發現。', f: '「龜跤趖出來」:露出馬腳被發現。', en: '\'龜跤趖出來\': the truth comes out and the deception is exposed.' } },
    { q: { s: '「有喙講別人無喙講家己」是什麼意思?', f: '「有喙講別人無喙講家己」這句俗諺的意思是?' , en: 'What does \'有喙講別人無喙講家己\' mean?' }, o: ['只會說別人不檢討自己', '嘴巴只能說別人的事', '說話要說給別人聽', '不可以說自己的事'], oen: ['Only criticising others, never reflecting on yourself', 'A mouth can only talk about others', 'You should only speak to others', 'You\'re not allowed to talk about yourself'], a: 0,
      why: { s: '只會說別人不檢討自己。', f: '「有喙講別人無喙講家己」:只會說別人不檢討自己。', en: '\'有喙講別人無喙講家己\': quick to criticise others, but never reflecting on yourself.' } },
    { q: { s: '「食碗內說碗外」是什麼意思?', f: '「食碗內說碗外」這句俗諺的意思是?' , en: 'What does \'食碗內說碗外\' mean?' }, o: ['受人照顧卻幫外人', '吃完碗裡再吃碗外', '碗裡碗外都要吃', '吃飯要看碗外面'], oen: ['Being cared for, yet helping outsiders instead', 'Finishing what\'s in the bowl before eating outside', 'You must eat everything in and around the bowl', 'You should look outside the bowl while eating'], a: 0,
      why: { s: '受人照顧卻幫外人。', f: '「食碗內說碗外」:受人照顧卻幫外人。', en: '\'食碗內說碗外\': being cared for by someone, yet siding with outsiders instead.' } },
    { q: { s: '「加減趁較袂散」是什麼意思?', f: '「加減趁較袂散」這句俗諺的意思是?' , en: 'What does \'加減趁較袂散\' mean?' }, o: ['賺錢要會算加減', '多賺錢就會分散', '加減法要學好', '多少賺一點才不會窮'], oen: ['Earning money requires knowing addition and subtraction', 'Earning more money spreads it out', 'You should study addition and subtraction well', 'Earning at least a little keeps you from poverty'], a: 3,
      why: { s: '多少賺一點才不會窮。', f: '「加減趁較袂散」:多少賺一點才不會窮。', en: '\'加減趁較袂散\': earning at least a little, however small, keeps you from poverty.' } },
    { q: { s: '「拍狗看主人」是什麼意思?', f: '「拍狗看主人」這句俗諺的意思是?' , en: 'What does \'拍狗看主人\' mean?' }, o: ['狗會看主人的臉色', '處罰前先想想他的靠山', '打狗要讓主人看到', '主人要看好狗'], oen: ['A dog reads its owner\'s mood', 'Think about who\'s backing someone before punishing them', 'You must let the owner see you hit the dog', 'An owner should watch their dog closely'], a: 1,
      why: { s: '處罰前先想想他的靠山。', f: '「拍狗看主人」:處罰前先想想他的靠山。', en: '\'拍狗看主人\': think about who\'s backing someone before you punish them.' } },
    { q: { s: '「賣茶講茶芳賣花講花紅」是什麼意思?', f: '「賣茶講茶芳賣花講花紅」這句俗諺的意思是?' , en: 'What does \'賣茶講茶芳賣花講花紅\' mean?' }, o: ['賣東西要大聲講', '人都說自己的東西最好', '賣茶的人也賣花', '茶很香花很紅'], oen: ['You should sell things loudly', 'Everyone says their own goods are the best', 'A tea seller also sells flowers', 'Tea is fragrant and flowers are red'], a: 1,
      why: { s: '人都說自己的東西最好。', f: '「賣茶講茶芳賣花講花紅」:人都說自己的東西最好。', en: '\'賣茶講茶芳賣花講花紅\': everyone claims their own goods are the best.' } },
    { q: { s: '「手抱孩兒才知父母時」是什麼意思?', f: '「手抱孩兒才知父母時」這句俗諺的意思是?' , en: 'What does \'手抱孩兒才知父母時\' mean?' }, o: ['抱孩子的手會很酸', '當了父母才懂父母辛苦', '抱小孩的時候要看時間', '小孩要父母抱才會睡'], oen: ['Holding a baby makes your arms sore', 'Only after becoming a parent do you understand how hard it is', 'You should check the time while holding a baby', 'Babies only sleep when held by a parent'], a: 1,
      why: { s: '當了父母才懂父母辛苦。', f: '「手抱孩兒才知父母時」:當了父母才懂父母辛苦。', en: '\'手抱孩兒才知父母時\': only after becoming a parent do you truly understand how hard parenting is.' } },
    { q: { s: '「天頂天公地下母舅公」是什麼意思?', f: '「天頂天公地下母舅公」這句俗諺的意思是?' , en: 'What does \'天頂天公地下母舅公\' mean?' }, o: ['舅舅在家族地位很重要', '舅舅住在地下室', '天公是舅舅的爸爸', '天上有天公地下有舅舅'], oen: ['An uncle\'s role in the family carries real weight', 'The maternal uncle lives in the basement', 'The Sky God is the uncle\'s father', 'There\'s a sky god above and an uncle below'], a: 0,
      why: { s: '舅舅在家族地位很重要。', f: '「天頂天公地下母舅公」:舅舅在家族地位很重要。', en: '\'天頂天公地下母舅公\': a maternal uncle\'s role in the family carries real weight.' } },
    { q: { s: '「寧做雞頭毋做牛尾」是什麼意思?', f: '「寧做雞頭毋做牛尾」這句俗諺的意思是?' , en: 'What does \'寧做雞頭毋做牛尾\' mean?' }, o: ['雞頭比牛尾巴還要好吃', '雞的頭比牛的尾巴還要大', '寧當小團體的頭不當大團體的尾', '牛尾巴不可以拿來煮湯'], oen: ['A chicken\'s head tastes better than an ox\'s tail', 'A chicken\'s head is bigger than an ox\'s tail', 'Better to lead a small group than follow at the back of a big one', 'Ox tail shouldn\'t be used for soup'], a: 2,
      why: { s: '寧當小團體領導不當大團體跟班。', f: '「寧做雞頭毋做牛尾」:寧當小團體領導不當大團體跟班。', en: '\'寧做雞頭毋做牛尾\': better to lead a small group than trail behind in a big one.' } },
    { q: { s: '「有借有還再借不難」是什麼意思?', f: '「有借有還再借不難」這句俗諺的意思是?' , en: 'What does \'有借有還再借不難\' mean?' }, o: ['借了就不用再借', '還東西比借東西難', '借東西要準時還', '借東西不用還也可以'], oen: ['Once you borrow, you never need to again', 'Returning things is harder than borrowing them', 'Return what you borrow, and borrowing again is easy', 'Borrowed things don\'t need to be returned'], a: 2,
      why: { s: '借東西要準時還。', f: '「有借有還再借不難」:借東西要準時還。', en: '\'有借有還再借不難\': return what you borrow on time, and borrowing again won\'t be hard.' } },
    { q: { s: '「三跤貓笑一目狗」是什麼意思?', f: '「三跤貓笑一目狗」這句俗諺的意思是?' , en: 'What does \'三跤貓笑一目狗\' mean?' }, o: ['一隻眼的狗很好笑', '三隻腳的貓會笑', '自己不怎樣還笑別人', '貓和狗在互相笑'], oen: ['A one-eyed dog is very funny', 'A three-legged cat will laugh', 'Someone flawed still mocks someone else\'s flaws', 'The cat and dog are laughing at each other'], a: 2,
      why: { s: '自己不怎樣還笑別人。', f: '「三跤貓笑一目狗」:自己不怎樣還笑別人。', en: '\'三跤貓笑一目狗\': someone with their own flaws still mocks someone else\'s.' } },
    { q: { s: '「死鴨仔硬喙桮」是什麼意思?', f: '「死鴨仔硬喙桮」這句俗諺的意思是?' , en: 'What does \'死鴨仔硬喙桮\' mean?' }, o: ['明明錯了死不認錯', '死掉的鴨子嘴巴硬', '鴨子死了要煮硬一點', '鴨子的嘴很硬'], oen: ['Refusing to admit fault even when clearly wrong', 'A dead duck\'s beak is hard', 'Cook a dead duck until it\'s firm', 'A duck\'s beak is naturally hard'], a: 0,
      why: { s: '明明錯了死不認錯。', f: '「死鴨仔硬喙桮」:明明錯了死不認錯。', en: '\'死鴨仔硬喙桮\': stubbornly refusing to admit fault, even when clearly wrong.' } },
    { q: { s: '「心肝較大牛肺」是什麼意思?', f: '「心肝較大牛肺」這句俗諺的意思是?' , en: 'What does \'心肝較大牛肺\' mean?' }, o: ['心肝和牛肺都很好吃', '心臟比牛的肺還大', '太貪心了', '牛的肺很大'], oen: ['Both liver and ox lung taste great', 'A heart bigger than an ox\'s lungs', 'Being far too greedy', 'An ox\'s lungs are huge'], a: 2,
      why: { s: '太貪心了。', f: '「心肝較大牛肺」:太貪心了。', en: '\'心肝較大牛肺\': being far too greedy.' } },
    { q: { s: '「舉頭三尺有神明」是什麼意思?', f: '「舉頭三尺有神明」這句俗諺的意思是?' , en: 'What does \'舉頭三尺有神明\' mean?' }, o: ['頭上三尺有一個神像', '神明住在三尺高的地方', '抬頭就可以看到神', '做壞事天上都看得到'], oen: ['There\'s a statue three feet above your head', 'Gods live three feet up in the sky', 'Look up and you\'ll see a god', 'Wrongdoing is always seen from above'], a: 3,
      why: { s: '做壞事天上都看得到。', f: '「舉頭三尺有神明」:做壞事天上都看得到。', en: '\'舉頭三尺有神明\': wrongdoing is always seen from above, so act with integrity.' } },
    { q: { s: '「春天後母面」是什麼意思?', f: '「春天後母面」這句俗諺的意思是?' , en: 'What does \'春天後母面\' mean?' }, o: ['春天要對後母好', '春天後母會生氣', '後母的臉像春天', '春天天氣說變就變'], oen: ['Be kind to your stepmother in spring', 'A stepmother gets angry in spring', 'A stepmother\'s face looks like spring', 'Spring weather changes as fast as moods'], a: 3,
      why: { s: '春天天氣說變就變。', f: '「春天後母面」:春天天氣說變就變。', en: '\'春天後母面\': spring weather changes as fast as moods, unpredictable and quick to turn.' } },
    { q: { s: '「白紙寫烏字」是什麼意思?', f: '「白紙寫烏字」這句俗諺的意思是?' , en: 'What does \'白紙寫烏字\' mean?' }, o: ['白紙寫字會變黑', '寫字要用黑色的筆', '白紙上只能寫黑字', '白紙黑字說話要算數'], oen: ['Writing on white paper turns it black', 'Only black pens should be used for writing', 'Only black characters can go on white paper', 'Once it\'s in writing, you must keep your word'], a: 3,
      why: { s: '白紙黑字說話要算數。', f: '「白紙寫烏字」:白紙黑字說話要算數。', en: '\'白紙寫烏字\': once it\'s in writing, you must keep your word.' } },
    { q: { s: '「骨力食栗貧惰吞瀾」是什麼意思?', f: '「骨力食栗貧惰吞瀾」這句俗諺的意思是?' , en: 'What does \'骨力食栗貧惰吞瀾\' mean?' }, o: ['吃栗子要用力', '努力的人吃栗子', '勤勞有得吃懶惰只能流口水', '懶惰的人會流口水'], oen: ['Eating chestnuts takes effort', 'Hardworking people eat chestnuts', 'Work hard and you\'ll eat well; be lazy and you\'ll only drool', 'Lazy people drool a lot'], a: 2,
      why: { s: '勤勞有得吃懶惰只能流口水。', f: '「骨力食栗貧惰吞瀾」:勤勞有得吃懶惰只能流口水。', en: '\'骨力食栗貧惰吞瀾\': work hard and you\'ll eat well; be lazy and you\'ll only drool.' } },
    { q: { s: '「相分食有賰相搶食無份」是什麼意思?', f: '「相分食有賰相搶食無份」這句俗諺的意思是?' , en: 'What does \'相分食有賰相搶食無份\' mean?' }, o: ['分享夠吃搶食反而沒份', '分食物要分很多份', '一起吃飯會剩很多', '搶食物的人吃最多'], oen: ['Sharing leaves plenty, but grabbing leaves nothing', 'Food should be divided into many portions', 'Eating together always leaves leftovers', 'Whoever grabs first eats the most'], a: 0,
      why: { s: '分享夠吃搶食反而沒份。', f: '「相分食有賰相搶食無份」:分享夠吃搶食反而沒份。', en: '\'相分食有賰相搶食無份\': sharing leaves plenty for everyone, but grabbing leaves some with nothing.' } },
    { q: { s: '「學好三年學歹三日」是什麼意思?', f: '「學好三年學歹三日」這句俗諺的意思是?' , en: 'What does \'學好三年學歹三日\' mean?' }, o: ['學壞要三年', '三天就能學會', '學好很久學壞很快', '讀書要讀三年'], oen: ['Learning bad habits takes three years', 'You can learn anything in three days', 'Good habits take years to build, bad ones form in days', 'You should study for three years'], a: 2,
      why: { s: '學好很久學壞很快。', f: '「學好三年學歹三日」:學好很久學壞很快。', en: '\'學好三年學歹三日\': good habits take years to build, but bad ones form in just days.' } },
    { q: { s: '「無風無搖倒大欉樹」是什麼意思?', f: '「無風無搖倒大欉樹」這句俗諺的意思是?' , en: 'What does \'無風無搖倒大欉樹\' mean?' }, o: ['沒有風樹就會倒', '沒徵兆卻突然出事', '大樹不會被風吹倒', '大樹倒了沒有聲音'], oen: ['A tree falls without wind blowing', 'Trouble strikes suddenly with no warning', 'Big trees never fall in the wind', 'A falling tree makes no sound'], a: 1,
      why: { s: '沒徵兆卻突然出事。', f: '「無風無搖倒大欉樹」:沒徵兆卻突然出事。', en: '\'無風無搖倒大欉樹\': trouble can strike suddenly, with no warning at all.' } },
    { q: { s: '「頂厝教囝下厝囝乖」是什麼意思?', f: '「頂厝教囝下厝囝乖」這句俗諺的意思是?' , en: 'What does \'頂厝教囝下厝囝乖\' mean?' }, o: ['看別人被教訓自己學乖', '教小孩要在樓上教', '樓上教小孩樓下聽得到', '樓下的小孩比較乖'], oen: ['Seeing others get scolded teaches you to behave', 'Children should be taught upstairs', 'Scolding upstairs can be heard downstairs', 'Children downstairs behave better'], a: 0,
      why: { s: '看別人被教訓自己學乖。', f: '「頂厝教囝下厝囝乖」:看別人被教訓自己學乖。', en: '\'頂厝教囝下厝囝乖\': seeing someone else get scolded teaches you to behave yourself.' } },
    { q: { s: '「神仙拍鼓有時錯跤步踏差啥人無」是什麼意思?', f: '「神仙拍鼓有時錯跤步踏差啥人無」這句俗諺的意思是?' , en: 'What does \'神仙拍鼓有時錯跤步踏差啥人無\' mean?' }, o: ['神仙不會打鼓', '走路踩錯步會跌倒', '神仙打鼓會打錯拍子', '連神仙都會出錯誰能不犯錯'], oen: ['Even immortals can\'t play the drum', 'Missing a step makes you trip', 'Even immortals sometimes drum off-beat', 'Even immortals make mistakes — who among us doesn\'t?'], a: 3,
      why: { s: '連神仙都會出錯誰能不犯錯。', f: '「神仙拍鼓有時錯跤步踏差啥人無」:連神仙都會出錯誰能不犯錯。', en: '\'神仙拍鼓有時錯跤步踏差啥人無\': even immortals make mistakes — so who among us never does?' } },
    { pic: 'proverb_pv01.webp', q: { s: '「食果子拜樹頭」是什麼意思?', f: '「食果子拜樹頭」這句俗諺的意思是?' , en: 'What does \'食果子拜樹頭\' mean?' },
      o: ['吃水果前要記得洗乾淨手', '要感謝幫助過你的人', '要多種樹才有果子可以吃', '拜拜的時候要準備水果供品'], oen: ['Wash your hands before eating fruit', 'Show gratitude to those who helped you', 'Plant more trees to have fruit to eat', 'Prepare fruit as an offering when worshipping'],
      a: 1,
      why: { s: '要記得謝謝幫助你的人。', f: '吃果實時要感念結果的那棵樹 ⇒ 飲水思源、感恩本源。常用來提醒不忘父母師長之恩。', en: 'When you eat fruit, remember the tree that grew it — a reminder to stay grateful to the source, often used for parents\' and teachers\' kindness.' } },
    { pic: 'proverb_pv02', q: { s: '「一枝草一點露」在說什麼?', f: '「一枝草,一點露」表達的是?' , en: 'What does \'一枝草一點露\' mean?' },
      o: ['每天早上草上都會有露水', '每個人都有活下去的機會', '種花種草要記得早上澆水', '小草只要有水就長得很快'], oen: ['Grass gets dew every morning', 'Everyone has a chance to survive', 'Remember to water your plants in the morning', 'Grass grows fast with just a little water'],
      a: 1,
      why: { s: '每個人都有自己的路可以走。', f: '再小的草也分得到一滴露水 ⇒ 天無絕人之路,鼓勵處境艱難的人不要放棄。', en: 'Even the smallest blade of grass gets its own drop of dew — encouraging those in hardship not to give up, since heaven never blocks every path.' } },
    { pic: 'proverb_pv03', q: { s: '「近水知魚性,近山識鳥音」呢?', f: '「近水知魚性,近山識鳥音」說明什麼道理?' , en: 'What does \'近水知魚性,近山識鳥音\' mean?' },
      o: ['住在山上比住在水邊更好', '常常接觸自然就會了解', '魚和鳥都是很聰明的動物', '住在水邊的人一定要學游泳'], oen: ['Living in the mountains beats living by the water', 'Understanding comes from staying close to something', 'Fish and birds are both very smart animals', 'People who live by water must learn to swim'],
      a: 1,
      why: { s: '常常接觸就會懂。', f: '長期身處其中自然熟悉其規律 ⇒ 強調實地經驗的價值,與「紙上得來終覺淺」相通。', en: 'Staying near something for a long time naturally builds understanding of it — valuing hands-on experience over knowledge from books alone.' } },
    { pic: 'proverb_pv04.webp', q: { s: '「甘願做牛,毋驚無犁通拖」?', f: '「甘願做牛,毋驚無犁通拖」的意思是?' , en: 'What does \'甘願做牛,毋驚無犁通拖\' mean?' },
      o: ['牛是全農場最辛苦的動物', '肯努力就不怕沒有工作做', '想種田就一定要先養一頭牛', '犁田是農事裡最困難的一項'], oen: ['The ox is the hardest-working animal on the farm', 'If you\'re willing to work hard, there\'ll always be work for you', 'You need an ox before you can farm', 'Ploughing is the hardest farm task'],
      a: 1,
      why: { s: '肯做就不怕沒事做。', f: '只要願意吃苦,不必擔心沒有機會 ⇒ 傳統農業社會對勤勉的高度肯定。', en: 'As long as you\'re willing to endure hard work, there\'s no need to fear a lack of opportunity — a strong endorsement of diligence from traditional farming society.' } },
    { pic: 'proverb_pv05.webp', q: { s: '「三年一閏,好歹照輪」?', f: '「三年一閏,好歹照輪」表達的觀念是?' , en: 'What does \'三年一閏,好歹照輪\' mean?' },
      o: ['每三年就應該搬一次家', '運氣有好有壞會輪流來', '閏年是非常特別的一年', '要常常看日曆才不會忘記日子'], oen: ['You should move house every three years', 'Good and bad luck take turns coming around', 'A leap year is very special', 'You should check the calendar often'],
      a: 1,
      why: { s: '運氣會輪流,不會一直壞。', f: '農曆約三年一閏 ⇒ 順逆境如節氣般輪替,勸人低潮時保持希望。', en: 'The lunar calendar adds a leap month roughly every three years — fortune rises and falls like the seasons, urging people to stay hopeful during hard times.' } },
    { pic: 'proverb_pv06.webp', q: { s: '「有食有行氣,有燒香有保庇」?', f: '「有食有行氣,有燒香有保庇」的意思是?' , en: 'What does \'有食有行氣,有燒香有保庇\' mean?' },
      o: ['多吃飯身體才會健康有力氣', '有付出就一定會有效果', '拜拜燒的香味道很好聞', '生病的時候一定要乖乖吃藥'], oen: ['Eating more makes you healthier', 'Effort put in brings results', 'Incense smoke smells nice during worship', 'You must take medicine obediently when sick'],
      a: 1,
      why: { s: '有做就會有效果。', f: '吃藥才會有藥效、燒香才會得庇佑 ⇒ 強調行動與結果之間的因果關係。', en: 'Medicine only works if you take it, and incense only brings blessing if you burn it — emphasising the connection between action and outcome.' } },
    { pic: 'proverb_pv07.webp', q: { s: '「囡仔人有耳無喙」?', f: '「囡仔人有耳無喙」是在提醒小孩什麼?' , en: 'What does \'囡仔人有耳無喙\' mean?' },
      o: ['小孩子的嘴巴長得比較小', '大人說話時多聽少插嘴', '小孩子要好好保護耳朵', '大人講話時小孩不可以吃東西'], oen: ['Children\'s mouths are smaller', 'Children should listen more and interrupt less when adults speak', 'Children should protect their ears carefully', 'Children can\'t eat while adults talk'],
      a: 1,
      why: { s: '大人講話的時候多聽一點。', f: '傳統對兒童的教養觀。今日多半理解為:先聽懂再回應,而不是不准表達意見。', en: 'A traditional view on raising children. Today it\'s understood more as: listen and understand before responding, not as forbidding children to speak up.' } },
    { pic: 'proverb_pv08', q: { s: '「拍虎掠賊也著親兄弟」?', f: '「拍虎掠賊也著親兄弟」強調的是?' , en: 'What does \'拍虎掠賊也著親兄弟\' mean?' },
      o: ['老虎是非常可怕的動物', '遇到大事的時候家人最可靠', '想打老虎要先學好武功', '看到小偷不要自己去抓'], oen: ['Tigers are terrifying animals', 'Family is who you can rely on when big trouble hits', 'You need good martial arts to fight a tiger', 'Don\'t chase a thief alone if you spot one'],
      a: 1,
      why: { s: '遇到困難時家人最可靠。', f: '面對危難時,能並肩而立的往往是至親 ⇒ 重視家族互助的傳統價值。', en: 'In times of danger, it\'s often your closest kin who stand beside you — valuing family solidarity as a traditional virtue.' } },
    { pic: 'proverb_pv09.webp', q: { s: '「未曾學行,先學飛」?', f: '「未曾學行,先學飛」在批評什麼?' , en: 'What does \'未曾學行,先學飛\' mean?' },
      o: ['飛的速度永遠比走路快', '基礎沒打好就想做難的事', '會飛的鳥比人類還要厲害', '要多運動身體才會好'], oen: ['Flying is always faster than walking', 'Attempting something hard before mastering the basics', 'Birds that fly are more impressive than humans', 'You should exercise more to stay healthy'],
      a: 1,
      why: { s: '還不會走就想飛。', f: '譏諷躐等躁進、跳過基本功;與「一步一腳印」相對。', en: 'A mocking phrase for rushing ahead before laying the groundwork — the opposite of steady, step-by-step progress.' } },
    { pic: 'proverb_pv10', q: { s: '「一人一家代,公媽隨人祀」?', f: '「一人一家代,公媽隨人祀」的意思是?' , en: 'What does \'一人一家代,公媽隨人祀\' mean?' },
      o: ['每一家都一定要拜自己的祖先', '每個家庭有自己的事不必干涉別人', '祖先是家裡最重要的長輩', '長大以後要常常回家陪家人'], oen: ['Every family must worship its own ancestors', 'Each family has its own affairs — don\'t interfere with others\'', 'Ancestors are the most important elders in a family', 'You should visit family often once grown up'],
      a: 1,
      why: { s: '每一家有每一家的事。', f: '各家自有各家的處境與作法 ⇒ 勸人尊重界線,不要過度介入他人家務。', en: 'Every household has its own circumstances and ways of doing things — urging people to respect boundaries and not meddle in others\' family matters.' } },
    { pic: 'proverb_pv11', q: { s: '「山頂無好叫,山跤無好應」?', f: '「山頂無好叫,山跤無好應」比喻什麼?' , en: 'What does \'山頂無好叫,山跤無好應\' mean?' },
      o: ['在山上不可以大聲說話吵到別人', '自己態度不好別人回應也不會好', '爬山很累所以要先休息再喊', '在山上喊話一定會聽到回音'], oen: ['Loud talking isn\'t allowed on a mountain', 'How you treat others is how they\'ll treat you back', 'Climbing is tiring, so rest before shouting', 'Shouting on a mountain always gets an echo'],
      a: 1,
      why: { s: '你怎麼對人,人就怎麼對你。', f: '山上喊得不好聽,山下自然回得難聽 ⇒ 人際互動的回饋原則,近似「敬人者人恆敬之」。', en: 'Shout something unpleasant from the mountaintop, and you\'ll get an unpleasant reply from below — the principle of reciprocity in relationships, similar to \'respect others and they\'ll respect you.\'' } },
    { pic: 'proverb_pv12', q: { s: '「歹竹出好筍」?', f: '「歹竹出好筍」用來形容?' , en: 'What does \'歹竹出好筍\' mean?' },
      o: ['長壞的竹子做出來的筍不好吃', '平凡的家庭出了優秀的孩子', '好的竹筍在市場上賣得很貴', '想吃到好筍就要先種好竹子'], oen: ['Bad bamboo makes bad-tasting shoots', 'An ordinary family produces an outstanding child', 'Good bamboo shoots sell for a high price', 'You need good bamboo to get good shoots'],
      a: 1,
      why: { s: '普通的家庭生出很棒的孩子。', f: '出身平凡卻表現傑出;提醒我們不以家世論斷一個人的可能性。', en: 'Coming from humble origins yet turning out exceptional — a reminder not to judge someone\'s potential by their family background.' } },
    { pic: 'proverb_pv13.webp', q: { s: "「食人一口,還人一斗」是什麼意思?", f: "「食人一口,還人一斗」這句俗諺的意思是?" , en: 'What does \'食人一口,還人一斗\' mean?' },
      o: ["別人請客一口就要還一斗米", "受人一點恩惠要加倍回報", "吃飯的時候不可以吃太多", "借東西的人一定要準時歸還"], oen: ['A single treat must be repaid with a whole bushel of rice', 'Repay a small kindness many times over', 'You shouldn\'t eat too much at a meal', 'Borrowed things must always be returned on time'],
      a: 1,
      why: { s: "受人恩惠要加倍回報。", f: "受人一口之恩,回報一斗之情 ⇒ 知恩圖報、加倍感謝。", en: 'Repay a mouthful of kindness with a bushel in return — showing gratitude by giving back many times over.' } },
    { q: { s: "「大樹蔭厝邊」在說什麼?", f: "「大樹蔭厝邊」表達的意思是?" , en: 'What does \'大樹蔭厝邊\' mean?' },
      o: ["大樹會擋住鄰居家的陽光", "有能力的人會照顧身邊的人", "蓋房子旁邊一定要種大樹", "樹太大會把房子壓壞掉"], oen: ['A big tree blocks the neighbour\'s sunlight', 'Someone capable will look out for those around them', 'You must plant a big tree beside your house', 'A tree too large will damage the house'],
      a: 1,
      why: { s: "有能力的人會照顧身邊的人。", f: "大樹的樹蔭讓鄰居也能乘涼 ⇒ 有成就的人會庇護鄉里親友。", en: 'A big tree\'s shade lets the neighbours enjoy some coolness too — a successful person will look out for their community and loved ones.' } },
    { q: { s: "「田螺含水過冬」是什麼意思?", f: "「田螺含水過冬」比喻什麼?" , en: 'What does \'田螺含水過冬\' mean?' },
      o: ["田螺冬天會躲進泥土裡面睡覺", "忍耐一下,等待好時機再出頭", "冬天的時候要多喝一點水", "過冬要準備足夠的糧食"], oen: ['Snails burrow into mud to sleep in winter', 'Be patient and wait for the right moment', 'Drink more water in winter', 'You must stock enough food for winter'],
      a: 1,
      why: { s: "忍耐一下等待好時機。", f: "田螺靠含著一口水撐過冬天 ⇒ 處境困難時先忍耐,等機會來。", en: 'A river snail survives winter by holding a mouthful of water — endure hardship quietly and wait for your opportunity.' } },
    { q: { s: "「一暝全頭路,天光無半步」?", f: "「一暝全頭路,天光無半步」在批評什麼?" , en: 'What does \'一暝全頭路,天光無半步\' mean?' },
      o: ["晚上想了很多計畫,早上一件都沒做", "晚上工作到很晚,早上會爬不起來", "晚上迷路了,天亮才找到路回家", "晚上要早睡,白天才有力氣走路"], oen: ['Planning all night, but doing nothing the next morning', 'Working late means you can\'t get up in the morning', 'Getting lost at night and finding the way home at dawn', 'Sleep early at night so you have energy to walk by day'],
      a: 0,
      why: { s: "只會想不會做。", f: "整夜想了一堆辦法,天亮一步都沒做 ⇒ 空想而不行動。", en: 'Spending all night dreaming up plans, then doing nothing at all once morning comes — all talk and thought, no action.' } },
    { q: { s: "「掠龜走鱉」是什麼意思?", f: "「掠龜走鱉」比喻什麼情況?" , en: 'What does \'掠龜走鱉\' mean?' },
      o: ["抓到烏龜卻讓鱉跑掉,顧此失彼", "烏龜和鱉都很會跑,很難抓到", "抓烏龜的時候要小心不要被咬", "想抓什麼就要專心只抓一種"], oen: ['Catch the turtle but let the terrapin escape — you can\'t have both', 'Both turtles and terrapins are hard to catch', 'Be careful not to get bitten catching a turtle', 'Focus on catching just one kind of animal'],
      a: 0,
      why: { s: "顧了這個丟了那個。", f: "抓住烏龜卻讓鱉跑了 ⇒ 顧此失彼,兩頭都想要結果丟了一頭。", en: 'You catch the turtle but the terrapin gets away — trying to grab two things at once and ending up losing one.' } },
    { q: { s: "「鴨仔聽雷」在形容什麼?", f: "「鴨仔聽雷」用來形容什麼樣的人?" , en: 'What does \'鴨仔聽雷\' mean?' },
      o: ["鴨子聽到打雷聲會嚇得亂跑", "完全聽不懂別人在說什麼", "聽到很大的聲音就會很害怕", "很喜歡在下雨天出來散步"], oen: ['A duck panics and runs at the sound of thunder', 'Someone who has absolutely no idea what\'s being said', 'Loud noises always frighten people', 'Someone who loves walking in the rain'],
      a: 1,
      why: { s: "完全聽不懂。", f: "鴨子聽雷聲毫無反應、一臉茫然 ⇒ 形容人聽不懂、無法理解。", en: 'A duck hearing thunder shows no reaction at all, just a blank look — describing someone who\'s completely lost and doesn\'t understand.' } },
    { q: { s: "「一粒田螺煮九碗湯」?", f: "「一粒田螺煮九碗湯」是在說什麼?" , en: 'What does \'一粒田螺煮九碗湯\' mean?' },
      o: ["田螺湯要煮很久才會好喝", "一顆田螺可以煮出很多碗湯", "東西太少,分給太多人根本不夠", "煮湯的時候一定要放田螺"], oen: ['River snail soup needs a long time to taste good', 'One snail can make many bowls of soup', 'There\'s simply not enough to go around so many people', 'Soup always needs a snail in it'],
      a: 2,
      why: { s: "東西太少,稀釋到沒味道。", f: "一顆田螺煮九碗湯,湯裡根本沒有味道 ⇒ 資源太少卻要分太多,或太吝嗇。", en: 'One snail boiled into nine bowls of soup, leaving no flavour at all — too little to share among too many, or being overly stingy.' } },
    { q: { s: "「膨風水雞刣無肉」是什麼意思?", f: "「膨風水雞刣無肉」用來形容誰?" , en: 'What does \'膨風水雞刣無肉\' mean?' },
      o: ["青蛙的肉很少,不值得殺來吃", "愛吹牛的人其實沒有真本事", "水雞是一種很會游泳的動物", "殺雞之前要先把雞餵得很肥"], oen: ['Frogs have so little meat they\'re not worth cooking', 'A boastful person actually has no real skill', 'A water frog is a great swimmer', 'Chickens must be fattened before being killed'],
      a: 1,
      why: { s: "愛吹牛的人沒有真本事。", f: "青蛙(水雞)鼓起肚子看起來很大,殺了卻沒肉 ⇒ 誇大不實、虛有其表。", en: 'A frog puffs up its belly to look big, but there\'s no meat once you cut it open — all bluster with nothing real behind it.' } },
    { q: { s: "「惦惦食三碗公」?", f: "「惦惦食三碗公」形容什麼樣的人?" , en: 'What does \'惦惦食三碗公\' mean?' },
      o: ["吃飯的時候不可以一直講話", "不出聲卻默默做很多或得很多好處", "吃太多會肚子痛所以要小心一點", "很會吃飯的人身體一定會很好"], oen: ['You shouldn\'t talk while eating', 'Quietly getting a lot done or gaining a lot, without saying a word', 'Overeating causes stomach aches, so be careful', 'A big eater is always healthy'],
      a: 1,
      why: { s: "不吭聲卻做得很多。", f: "安安靜靜卻吃掉三大碗 ⇒ 不聲不響地做很多事或占很多好處。", en: 'Quietly, without a word, someone puts away three big bowls — describing someone who quietly accomplishes a lot or gains a lot of benefit unnoticed.' } },
    { q: { s: "「無魚,蝦也好」是什麼意思?", f: "「無魚,蝦也好」表達什麼想法?" , en: 'What does \'無魚,蝦也好\' mean?' },
      o: ["蝦子比魚更好吃更有營養", "有總比沒有好,將就一下也可以", "釣不到魚就改去抓蝦子", "魚和蝦要一起煮才會好吃"], oen: ['Shrimp tastes better and is more nutritious than fish', 'Something is better than nothing — you make do', 'If you can\'t catch fish, go catch shrimp instead', 'Fish and shrimp should be cooked together'],
      a: 1,
      why: { s: "有總比沒有好。", f: "沒有魚,有蝦也不錯 ⇒ 退而求其次、知足。", en: 'If there\'s no fish, shrimp will do — settling for second best, and being content with what you have.' } },
    { q: { s: "「講一個影,生一個囝」在說什麼?", f: "「講一個影,生一個囝」批評什麼行為?" , en: 'What does \'講一個影,生一個囝\' mean?' },
      o: ["看到影子就以為有小孩", "聽到一點就誇大成一大堆事", "講話的時候要看著對方的眼睛", "小孩子聽故事都很有想像力"], oen: ['Seeing a shadow makes you think of a baby', 'A tiny detail gets exaggerated into a whole story', 'You should make eye contact while speaking', 'Children have vivid imaginations when hearing stories'],
      a: 1,
      why: { s: "聽到一點就誇大很多。", f: "只講一個影子,他就生出一個孩子 ⇒ 捕風捉影、以訛傳訛。", en: 'Mention just a shadow, and someone spins it into a whole child — describing rumours that grow wildly out of nothing.' } },
    { q: { s: "「好額人,乞食命」?", f: "「好額人,乞食命」形容什麼樣的人?" , en: 'What does \'好額人,乞食命\' mean?' },
      o: ["有錢人常常會遇到乞丐", "有錢卻捨不得花,過得像乞丐", "乞丐以前都是有錢人", "有錢人要多幫助窮人"], oen: ['Rich people often run into beggars', 'Rich yet too stingy to spend, living like a beggar', 'Beggars used to all be rich', 'Rich people should help the poor more'],
      a: 1,
      why: { s: "有錢卻捨不得花。", f: "有錢人卻過乞丐般的生活 ⇒ 過度節省、不懂享受。", en: 'Rich, yet living like a beggar because they can\'t bear to spend — describing extreme stinginess and an inability to enjoy life.' } },
    { q: { s: "「打斷手骨顛倒勇」是什麼意思?", f: "「打斷手骨顛倒勇」表達的精神是?" , en: 'What does \'打斷手骨顛倒勇\' mean?' },
      o: ["手骨斷掉要趕快去看醫生", "遇到挫折之後反而變得更堅強", "打架的時候手會很容易受傷", "手骨很硬的人打起來很厲害"], oen: ['See a doctor right away if you break a bone', 'Setbacks can actually make you stronger', 'Arms break easily in a fight', 'People with hard bones fight well'],
      a: 1,
      why: { s: "受挫後反而更堅強。", f: "骨折癒合後更堅固 ⇒ 挫折會讓人更強大,勉勵不要怕失敗。", en: 'A broken bone heals stronger than before — setbacks can make a person tougher, encouraging people not to fear failure.' } },
    { q: { s: "「有一好,無兩好」?", f: "「有一好,無兩好」在說什麼道理?" , en: 'What does \'有一好,無兩好\' mean?' },
      o: ["一個人只能有一個好朋友", "不可能什麼好處都占到,要懂得取捨", "做好一件事就不要再做第二件", "好東西只能買一個不能買兩個"], oen: ['A person can only have one best friend', 'You can\'t have every advantage — you have to choose', 'Once you do one thing well, don\'t try a second', 'You can only buy one of a good item, never two'],
      a: 1,
      why: { s: "不可能什麼都好。", f: "有一項好就沒有另一項好 ⇒ 世事難兩全,要接受取捨。", en: 'Having one advantage often means giving up another — you can\'t have it all, so accept that trade-offs are part of life.' } },
    { q: { s: "「入虎口,無死也烏拗」是什麼意思?", f: "「入虎口,無死也烏拗」比喻什麼?" , en: 'What does \'入虎口,無死也烏拗\' mean?' },
      o: ["老虎的嘴巴又黑又臭很可怕", "遇到危險很難毫髮無傷地脫身", "去動物園不可以靠近老虎", "被老虎咬到會變成黑色的"], oen: ['A tiger\'s mouth is dark, smelly and terrifying', 'It\'s hard to walk away unscathed from real danger', 'Don\'t get close to tigers at the zoo', 'Being bitten by a tiger turns you black'],
      a: 1,
      why: { s: "陷入危險很難全身而退。", f: "進了虎口就算沒死也會傷得很重 ⇒ 落入險境必受損失,提醒遠離危險。", en: 'Enter a tiger\'s mouth and even if you survive, you\'ll be badly hurt — falling into real danger always costs you something, so stay away from it.' } },
    { q: { s: "「食米毋知米價」?", f: "「食米毋知米價」形容什麼樣的人?" , en: 'What does \'食米毋知米價\' mean?' },
      o: ["吃飯不用付錢的人最幸福", "不知道生活辛苦、不懂人間疾苦", "米價每天都在變,很難知道", "買米之前要先問清楚價錢"], oen: ['Free meals make people the happiest', 'Someone who doesn\'t know life\'s hardships', 'Rice prices change daily and are hard to track', 'Ask the price before buying rice'],
      a: 1,
      why: { s: "不知道生活的辛苦。", f: "天天吃飯卻不知道米多少錢 ⇒ 不懂柴米油鹽的辛苦,養尊處優。", en: 'Eating rice every day without knowing what it costs — describing someone sheltered, who has never known hardship.' } },
    { q: { s: "「乞食趕廟公」是什麼意思?", f: "「乞食趕廟公」比喻什麼?" , en: 'What does \'乞食趕廟公\' mean?' },
      o: ["乞丐在廟裡不可以趕走廟公", "客人反過來趕走主人,反客為主", "廟公要對乞丐好一點", "廟裡不可以讓乞丐住"], oen: ['Beggars aren\'t allowed to chase off a temple keeper', 'A guest turns around and drives out the host', 'Temple keepers should treat beggars kindly', 'Beggars aren\'t allowed to stay in temples'],
      a: 1,
      why: { s: "反客為主。", f: "借住廟裡的乞丐反過來趕走廟公 ⇒ 喧賓奪主、忘恩負義。", en: 'A beggar who\'s been sheltering in a temple turns around and drives out the temple keeper — a guest usurping the host\'s place, biting the hand that fed them.' } },
    { q: { s: "「講人人到,講鬼鬼到」?", f: "「講人人到,講鬼鬼到」是什麼意思?" , en: 'What does \'講人人到,講鬼鬼到\' mean?' },
      o: ["說到鬼的時候鬼真的會出現", "正在講某人,那個人就剛好來了", "晚上不可以講鬼故事", "講話要小心不可以講別人壞話"], oen: ['Mentioning ghosts makes them actually appear', 'You\'re talking about someone, and they show up right then', 'Never tell ghost stories at night', 'Be careful never to speak ill of others'],
      a: 1,
      why: { s: "說誰誰就出現。", f: "剛提到某人,他就出現 ⇒ 說曹操曹操到。", en: 'Just mention someone, and they show up right on cue — \'speak of the devil.\'' } },
    { q: { s: "「軟土深掘」是什麼意思?", f: "「軟土深掘」批評什麼行為?" , en: 'What does \'軟土深掘\' mean?' },
      o: ["軟的土地要挖得深一點才穩固", "看人好欺負就一直欺負他", "挖土的時候要選鬆軟的地方", "土太軟不能蓋房子"], oen: ['Soft soil should be dug deeper for stability', 'Push harder on someone who\'s easy to push around', 'Choose soft ground when digging', 'Soil too soft can\'t support a house'],
      a: 1,
      why: { s: "欺負好欺負的人。", f: "土鬆軟就一直往下挖 ⇒ 見人善良好欺就得寸進尺。", en: 'Soft soil keeps getting dug deeper and deeper — someone who\'s kind and easy to bully keeps getting taken advantage of, more and more.' } },
    { q: { s: "「拍鐵趁熱」是什麼意思?", f: "「拍鐵趁熱」提醒我們什麼?" , en: 'What does \'拍鐵趁熱\' mean?' },
      o: ["打鐵的時候一定要記得戴手套保護", "做事要把握時機,機會好時趕快做", "鐵燒得越熱越容易被敲壞不能用", "天氣很熱的時候不可以在外面打鐵"], oen: ['Always wear gloves when forging iron', 'Seize the moment and act while conditions are right', 'Hotter iron breaks more easily when struck', 'Never forge iron outdoors on a hot day'],
      a: 1,
      why: { s: "把握時機趕快做。", f: "鐵燒紅時才好敲打成形 ⇒ 抓住時機、一鼓作氣。", en: 'Iron can only be shaped while it\'s glowing hot — seize the moment and push through while the timing is right.' } },
    { q: { s: "「頂港有名聲,下港有出名」?", f: "「頂港有名聲,下港有出名」形容什麼?" , en: 'What does \'頂港有名聲,下港有出名\' mean?' },
      o: ["北部和南部的港口都很大", "名聲響亮,到處都有人知道", "住在港口的人比較有名", "要常常搬家才會出名"], oen: ['Both northern and southern ports are large', 'Famous everywhere, known far and wide', 'People who live near ports are more famous', 'You must move often to become famous'],
      a: 1,
      why: { s: "名聲很響亮。", f: "北部(頂港)南部(下港)都聽過他 ⇒ 聞名全台、家喻戶曉。", en: 'Known in the north (upper port) and the south (lower port) alike — famous across the whole island, a household name.' } },
    { q: { s: "「無牛駛馬」是什麼意思?", f: "「無牛駛馬」表達什麼態度?" , en: 'What does \'無牛駛馬\' mean?' },
      o: ["沒有牛的時候就要去買馬", "沒有最合適的就用替代品將就", "馬比牛更適合用來耕田", "養牛和養馬一樣辛苦"], oen: ['Buy a horse if you don\'t have an ox', 'Make do with a substitute when the ideal isn\'t available', 'A horse suits farming better than an ox', 'Raising oxen and horses is equally hard'],
      a: 1,
      why: { s: "沒有最好的就用替代品。", f: "沒牛耕田就用馬 ⇒ 沒有理想條件時,用手邊的資源湊合著用。", en: 'No ox to plough with? Use a horse instead — when the ideal option isn\'t available, make do with whatever\'s on hand.' } },
    { q: { s: "「大隻雞慢啼」在說什麼?", f: "「大隻雞慢啼」用來鼓勵什麼樣的人?" , en: 'What does \'大隻雞慢啼\' mean?' },
      o: ["大公雞每天都很晚才起來叫", "比較晚才表現出才華的人,大器晚成", "雞長得太大就不會叫了", "早起的雞才會有東西吃"], oen: ['A big rooster always wakes up late', 'Someone whose talent shows later blooms impressively in the end', 'A rooster stops crowing once it grows too big', 'Early-rising chickens get the food'],
      a: 1,
      why: { s: "大器晚成。", f: "大公雞比較晚才會啼叫 ⇒ 有些人成就來得晚,但不代表不好。", en: 'A big rooster crows later than the rest — some people\'s achievements come later in life, but that\'s no sign they\'re any less capable.' } },
    { q: { s: "「一個錢,打二十四個結」?", f: "「一個錢,打二十四個結」形容什麼樣的人?" , en: 'What does \'一個錢,打二十四個結\' mean?' },
      o: ["一塊錢可以買二十四個結", "非常節儉,一分錢都捨不得花", "打結的時候要打得很緊", "以前的錢是用繩子綁起來的"], oen: ['One coin can buy twenty-four knots', 'Extremely thrifty, unwilling to spend even a single coin', 'Knots must be tied very tight', 'Old coins used to be tied together with string'],
      a: 1,
      why: { s: "非常節儉(甚至小氣)。", f: "一枚錢幣綑了二十四個結才捨得拿出來 ⇒ 極度吝嗇或極省。", en: 'A single coin wrapped in twenty-four knots before they\'re willing to spend it — describing extreme frugality, or even outright stinginess.' } }
  ]
},

/* ══ 9 ══ 台灣童謠聽音坊 ══════════════════════════ 藝術·音樂 ══ */
{
  id: 'music',
  tag: '音樂', tagEn: 'Music',   /* ★ v1.10.4 老師:關卡卡片左上角科目小標籤 */
  icon: '🎵',
  color: '#7c6bd6',
  subject: '藝術 · 音樂聽力', subjectEn: 'Arts · Listening',
  name: { s: '音樂小精靈', f: '童謠聽音小精靈', en: 'Music Sprite' },   /* ★ v1.7.0 老師:關卡名稱重新設計得更活潑(原 s「童謠聽音坊」f「台灣童謠聽音坊」) */
  diff: 4,
  skills: ['音感', '節奏'], skillsEn: ['Pitch', 'Rhythm'],   /* ★ v1.4.0 加入演奏／拍子 */
  thumb: '力行走廊.png',
  bgm: 'bgm-arena-battle-02',   /* ★ v1.30.0 老師需求:15 款各換不同戰鬥曲,依文化適宜性挑選—音樂聽力無特定文化配鬥技場戰鬥BGM02(原 bgm-avatar-card) */   /* ★ v1.3.0 遊戲中 BGM(index.html 的 <audio id>,沿用主程式既有曲) */
  amb: '舞動音符.gif',   /* ★ v1.3.0 題卡橫幅上的環境動態 GIF(沿用主程式素材,已驗 200) */
  story: {
    s: '用耳朵聽,再用小動物琴鍵彈回來!',
    f: '音樂教室的直笛聲飄出走廊。閉上眼睛仔細聽 —— 這段旋律是往上爬還是往下走?聽完能不能用小動物琴鍵彈回來?能不能敲出一樣的拍子?',
    en: 'Listen with your ears, then play it back on the animal keys!'   /* ★ v1.11.0 英文版 */
  },
  goal: {
    s: '聽出高低、彈出旋律、敲出拍子。',
    f: '透過台灣童謠與經典兒歌訓練音高辨別、短旋律記憶與模仿(聽音演奏)、節奏模仿,並認識唱名(Do Re Mi)與音名(C D E)的對應。',
    en: 'Hear high and low, play a tune, tap a rhythm.'   /* ★ v1.11.0 英文版 */
  },
  how: {
    s: '聽聲音選答案;有琴鍵就彈回來、有鼓就敲拍子。',
    f: '點「▶ 播放」聆聽(可重聽,不扣分)。選擇題直接選;「演奏題」聽完用 8 個小動物琴鍵依序彈回來(琴鍵上有唱名＋音名,勾選框可隱藏);「簡譜題」照上方簡譜的順序彈;「拍子題」聽鼓聲後用同樣的節奏敲鼓,快慢不拘、節奏要一樣。',
    en: 'Listen and choose. Play back on the keys, or tap the drum.'   /* ★ v1.11.0 英文版 */
  },
  engine: 'ear',
  gen: 'music',   /* ★ v1.9.0 每局另即時生成 36 題(高低/走向/同音/數音/彈回來/拍子,MG_GEN.music)與原題合併後抽 pick */
  time: 30,   /* 選擇題;演奏／拍子題各自用 sec 覆寫 */
  pick: 15,   /* ★ v1.29.0 戰鬥模式:每局抽 15 題(原 pick:14) ｜ ★ v1.6.0 題庫 30 題,每局隨機抽 14 題(每次玩到的不一樣) */
  questions: [
    /* ── 舊題型:選擇題(v1.4.0 保留 6 題) ── */
    { type: 'hilo', q: { s: '第二個音比第一個音高還是低?', f: '請聆聽兩個音,判斷第二個音相對於第一個音是高還是低。' , en: 'Is the second note higher or lower than the first?' },
      seq: [262, 392], o: ['比較高', '比較低'], oen: ['Higher', 'Lower'], a: 0,
      why: { s: '第二個音比較高。', f: '從 Do(262Hz)到 Sol(392Hz),頻率變大 ⇒ 音變高。頻率越高,聲音聽起來越尖。', en: 'From Do (262Hz) to Sol (392Hz), the frequency goes up, so the pitch goes up too. The higher the frequency, the higher-pitched a sound sounds.' } },
    { type: 'dir',  q: { s: '這三個音是往上還是往下?', f: '這段旋律的走向是上行還是下行?' , en: 'Are these three notes going up or down?' },
      seq: [262, 294, 330], o: ['往上爬', '往下走', '一直一樣'], oen: ['Going up', 'Going down', 'Staying the same'], a: 0,
      why: { s: '一個比一個高,往上爬。', f: 'Do–Re–Mi 逐步上行(級進),每一步都比前一個高。', en: 'Do–Re–Mi climbs step by step — each note is higher than the one before.' } },
    { type: 'same', q: { s: '這兩個音一樣嗎?', f: '請判斷兩音是否同高。' , en: 'Are these two notes the same?' },
      seq: [330, 349], o: ['一樣', '不一樣'], oen: ['Same', 'Different'], a: 1,
      why: { s: '差一點點,不一樣。', f: 'Mi(330Hz)與 Fa(349Hz)只差半音,是最難分辨的相鄰音;多聽幾次就抓得到。', en: 'Mi (330Hz) and Fa (349Hz) are only a semitone apart — the hardest neighbouring notes to tell apart. Listen a few more times and you\'ll get it.' } },
    { type: 'count',q: { s: '你聽到幾個音?', f: '請數一數這段旋律共有幾個音。' , en: 'How many notes did you hear?' },
      seq: [262, 330, 392, 330], o: ['2 個', '3 個', '4 個', '5 個'], oen: ['2', '3', '4', '5'], a: 2,
      why: { s: '四個音。', f: 'Do–Mi–Sol–Mi 共四個音;數音要注意「同一個音重複出現」也要算。', en: 'Do–Mi–Sol–Mi is four notes — when counting, remember to count a repeated note again each time it appears.' } },
    { pic: 'music_mu_penta.webp', type: 'penta',q: { s: '這五個音是台灣童謠常用的音階嗎?', f: '這段音階是五聲音階嗎?' , en: 'Is this the five-note scale common in Taiwanese folk songs?' },
      seq: [262, 294, 330, 392, 440], o: ['是,五聲音階', '不是,少了兩個音'], oen: ['Yes, it\'s the pentatonic scale', 'No, it\'s missing two notes'], a: 0,
      why: { s: '這是五聲音階,台灣童謠很常用。', f: 'Do–Re–Mi–Sol–La 即五聲音階(宮商角徵羽),沒有 Fa 與 Si;〈丟丟銅仔〉〈天黑黑〉等台灣童謠多以此為基礎。', en: 'Do–Re–Mi–Sol–La is the pentatonic scale — no Fa or Si. Many Taiwanese folk songs, like \'Diu Diu Dong-a\' and \'Dark Sky,\' are built on it.' } },
    { type: 'hilo', q: { s: '第二個音比較高還是低?', f: '請判斷第二個音的相對高低。' , en: 'Is the second note higher or lower?' },
      seq: [523, 262], o: ['比較高', '比較低'], oen: ['Higher', 'Lower'], a: 1,
      why: { s: '低很多。', f: '高音 Do(523Hz)到中音 Do(262Hz)頻率剛好差一半,兩者相距八度 —— 聽起來像「同一個音」但高低不同。', en: 'High Do (523Hz) down to middle Do (262Hz) is exactly half the frequency — an octave apart. They sound like \'the same note\' but at different pitches.' } },
    /* ── ★ v1.4.0 新題型 ──
       song   = 聽旋律猜歌名(選擇題;seq 用音名字串)
       play   = 聽音演奏:聽完用琴鍵依序彈回來(notes = 正解)
       score  = 經典旋律:看簡譜照順序彈(title + notes;不判拍子)
       rhythm = 模仿拍子:pattern 各拍長度(1=一拍 ♩、0.5=半拍 ♪、2=兩拍),bpm 播放速度
       ⚠ sec 覆寫每題倒數;琴鍵圖 music_key_do…do2、鼓 music_drum 預留掛接(未上傳退 emoji) */
    { type: 'song', sec: 30, q: { s: '這是哪一首歌?', f: '聆聽這段旋律,選出它是哪一首經典兒歌。' , en: 'Which song is this?' },
      seq: ['mi', 'mi', 'fa', 'sol', 'sol', 'fa', 'mi', 're'], gap: 0.5,
      o: ['歡樂頌', '小星星', '兩隻老虎', '小蜜蜂'], oen: ['Ode to Joy', 'Twinkle Twinkle Little Star', 'Two Tigers', 'Little Bee'], a: 0,
      why: { s: '是貝多芬的〈歡樂頌〉!', f: '〈歡樂頌〉Mi–Mi–Fa–Sol–Sol–Fa–Mi–Re,出自貝多芬第九號交響曲第四樂章,旋律以級進(一步一步走)為主。', en: 'It\'s Beethoven\'s \'Ode to Joy\'! Mi–Mi–Fa–Sol–Sol–Fa–Mi–Re, from the fourth movement of his Ninth Symphony, moves mostly in steps.' } },
    { type: 'song', sec: 30, q: { s: '這是哪一首歌?', f: '聆聽這段旋律,選出它是哪一首經典兒歌。' , en: 'Which song is this?' },
      seq: ['sol', 'mi', 'mi', 'fa', 're', 're'], gap: 0.5,
      o: ['小星星', '小蜜蜂', '生日快樂', '歡樂頌'], oen: ['Twinkle Twinkle Little Star', 'Little Bee', 'Happy Birthday', 'Ode to Joy'], a: 1,
      why: { s: '是〈小蜜蜂〉!', f: '〈小蜜蜂〉Sol–Mi–Mi–Fa–Re–Re,開頭 Sol 往下跳到 Mi 再重複,很好認。', en: 'It\'s \'Little Bee\'! Sol–Mi–Mi–Fa–Re–Re — it starts with Sol jumping down to Mi and repeating, easy to recognise.' } },
    { type: 'play', sec: 45, q: { s: '聽完,用小動物琴鍵彈回來!', f: '聆聽三個音,再用琴鍵依同樣順序彈出來。' , en: 'Listen, then play it back on the animal keys!' },
      notes: ['do', 'mi', 'sol'], gap: 0.62,
      why: { s: 'Do–Mi–Sol,像爬樓梯一次跳兩格。', f: 'Do–Mi–Sol 是 C 大三和弦的三個音(C–E–G),一起彈會很和諧;分開聽是「跳進」上行。', en: 'Do–Mi–Sol are the three notes of the C major chord (C–E–G) — they sound harmonious played together, and rising by leaps when played separately.' } },
    { type: 'play', sec: 50, q: { s: '聽完,彈回來!(四個音)', f: '聆聽四個音,再用琴鍵依同樣順序彈出來。' , en: 'Listen, then play it back! (4 notes)' },
      notes: ['sol', 'fa', 'mi', 're'], gap: 0.62,
      why: { s: 'Sol–Fa–Mi–Re,一路往下走。', f: '級進下行(一步一步往下),每個音都比前一個低;聽的時候注意「往下」的感覺就不會彈錯方向。', en: 'Stepping down one note at a time — each note is lower than the last. Listen for that \'going down\' feeling and you won\'t play it backwards.' } },
    { type: 'play', sec: 55, q: { s: '聽完,彈回來!(四個音,有重複)', f: '聆聽四個音(其中有音重複),再用琴鍵依同樣順序彈出來。' , en: 'Listen, then play it back! (4 notes, with a repeat)' },
      notes: ['do', 'do', 'sol', 'la'], gap: 0.62,
      why: { s: '這是〈小星星〉的開頭喔!', f: 'Do–Do–Sol–La 正是〈小星星〉的前四個音;重複的音要按兩次。', en: 'This is the opening of \'Twinkle Twinkle Little Star\'! Do–Do–Sol–La are its first four notes — press a repeated note twice.' } },
    { type: 'score', sec: 60, title: '小星星', q: { s: '看簡譜,把〈小星星〉彈出來!', f: '照著上方簡譜的順序按琴鍵,彈出〈小星星〉的第一句(只看順序,不看拍子)。' , en: 'Read the sheet music and play \'Twinkle Twinkle Little Star\'!' },
      notes: ['do', 'do', 'sol', 'sol', 'la', 'la', 'sol'], gap: 0.5,
      why: { s: '你會彈〈小星星〉了!', f: '〈小星星〉第一句 Do–Do–Sol–Sol–La–La–Sol(C–C–G–G–A–A–G);唱名 Do Re Mi 對應音名 C D E,琴鍵上兩種都有。', en: 'You can play \'Twinkle Twinkle Little Star\' now! Its first line is Do–Do–Sol–Sol–La–La–Sol (C–C–G–G–A–A–G) — solfège (Do Re Mi) and letter names (C D E) are both shown on the keys.' } },
    { type: 'score', sec: 60, title: '兩隻老虎', q: { s: '看簡譜,把〈兩隻老虎〉彈出來!', f: '照著上方簡譜的順序按琴鍵,彈出〈兩隻老虎〉的第一句(只看順序,不看拍子)。' , en: 'Read the sheet music and play \'Two Tigers\'!' },
      notes: ['do', 're', 'mi', 'do', 'do', 're', 'mi', 'do'], gap: 0.5,
      why: { s: '兩隻老虎跑得快~', f: '〈兩隻老虎〉Do–Re–Mi–Do 重複兩次,原曲是法國兒歌〈Frère Jacques〉,是最常用來認識 Do Re Mi 的旋律。', en: '\'Two Tigers\' repeats Do–Re–Mi–Do twice; the original tune is the French song \'Frère Jacques,\' often used to teach Do Re Mi.' } },
    { type: 'rhythm', sec: 40, q: { s: '聽鼓聲,敲出一樣的拍子!', f: '聆聽鼓聲節奏(五下),用同樣的拍子敲鼓:♩ ♩ ♪♪ ♩。' , en: 'Listen to the drum, then tap the same rhythm!' },
      pattern: [1, 1, 0.5, 0.5, 1], bpm: 92,
      why: { s: '中間兩下要快一點,是半拍。', f: '♩ 是一拍、♪ 是半拍;兩個 ♪ 合起來等於一個 ♩。這種「噠 噠 噠噠 噠」是兒歌最常見的節奏型。', en: 'A quarter note (♩) is one beat, an eighth note (♪) is half a beat — two eighth notes together equal one quarter note. This \'ta ta ta-ta ta\' pattern is the most common rhythm in children\'s songs.' } },
    { type: 'rhythm', sec: 45, q: { s: '再來一組拍子!(六下)', f: '聆聽鼓聲節奏(六下),用同樣的拍子敲鼓:♪♪ ♩ ♪♪ ♩。' , en: 'Another rhythm! (6 beats)' },
      pattern: [0.5, 0.5, 1, 0.5, 0.5, 1], bpm: 100,
      why: { s: '快快慢、快快慢。', f: '♪♪♩ 重複兩次;抓節奏的訣竅是先在心裡數「1、2、3、4」,再把半拍塞進去。', en: 'Fast-fast-slow, fast-fast-slow. ♪♪♩ repeats twice; the trick is to count \'1, 2, 3, 4\' in your head first, then fit the half-beats in.' } },
    /* ── ★ v1.6.0 擴充(老師:「再增加更多音符、拍子、曲調」)── */
    { type: 'song', sec: 30, q: { s: '這是哪一首歌?', f: '聆聽這段旋律,選出它是哪一首經典兒歌。' , en: 'Which song is this?' },
      seq: ['do', 'do', 'sol', 'sol', 'la', 'la', 'sol'], gap: 0.5,
      o: ['兩隻老虎', '小星星', '生日快樂', '小蜜蜂'], oen: ['Two Tigers', 'Twinkle Twinkle Little Star', 'Happy Birthday', 'Little Bee'], a: 1,
      why: { s: '是〈小星星〉!', f: '〈小星星〉Do–Do–Sol–Sol–La–La–Sol,原曲是法國民謠,莫札特也用它寫過變奏曲。', en: 'It\'s \'Twinkle Twinkle Little Star\'! Do–Do–Sol–Sol–La–La–Sol — the original is a French folk tune, and Mozart even wrote variations on it.' } },
    { type: 'song', sec: 30, q: { s: '這是哪一首歌?', f: '聆聽這段旋律,選出它是哪一首經典兒歌。' , en: 'Which song is this?' },
      seq: ['do', 're', 'mi', 'do', 'do', 're', 'mi', 'do'], gap: 0.45,
      o: ['歡樂頌', '小蜜蜂', '兩隻老虎', '生日快樂'], oen: ['Ode to Joy', 'Little Bee', 'Two Tigers', 'Happy Birthday'], a: 2,
      why: { s: '是〈兩隻老虎〉!', f: '〈兩隻老虎〉Do–Re–Mi–Do 重複兩次;同一句唱兩遍是兒歌最常見的結構。', en: 'It\'s \'Two Tigers\'! Do–Re–Mi–Do repeats twice — singing the same line twice is the most common structure in children\'s songs.' } },
    { type: 'song', sec: 30, q: { s: '這是哪一首歌?', f: '聆聽這段旋律,選出它是哪一首經典兒歌。' , en: 'Which song is this?' },
      seq: ['sol', 'sol', 'la', 'sol', 'do2', 'si'], gap: 0.5,
      o: ['小星星', '生日快樂', '歡樂頌', '兩隻老虎'], oen: ['Twinkle Twinkle Little Star', 'Happy Birthday', 'Ode to Joy', 'Two Tigers'], a: 1,
      why: { s: '是〈生日快樂〉!', f: '〈生日快樂〉Sol–Sol–La–Sol–Do–Si,開頭兩個 Sol 一短一長,是全世界最多人會唱的歌。', en: 'It\'s \'Happy Birthday\'! Sol–Sol–La–Sol–Do–Si — the opening two Sols, one short and one long, make it the most-sung song in the world.' } },
    { type: 'play', sec: 45, q: { s: '聽完,彈回來!(三個音)', f: '聆聽三個音,再用琴鍵依同樣順序彈出來。' , en: 'Listen, then play it back! (3 notes)' },
      notes: ['mi', 'sol', 'do2'], gap: 0.62,
      why: { s: 'Mi–Sol–Do,往上跳。', f: 'Mi–Sol–高音Do 三個音都往上,而且是跳著上去(跳進),最後一個是高音 Do。', en: 'Mi–Sol–high Do all rise, and by leaps rather than steps — the last note is a high Do.' } },
    { type: 'play', sec: 50, q: { s: '聽完,彈回來!(四個音)', f: '聆聽四個音,再用琴鍵依同樣順序彈出來。' , en: 'Listen, then play it back! (4 notes)' },
      notes: ['re', 'fa', 'la', 'fa'], gap: 0.62,
      why: { s: 'Re–Fa–La–Fa,上去再下來。', f: '前三個音一路往上跳,最後回到 Fa;聽到「回頭」的感覺就知道最後一個音不是新的。', en: 'The first three notes leap upward, then it returns to Fa — that sense of \'turning back\' tells you the last note isn\'t a new one.' } },
    { type: 'play', sec: 55, q: { s: '聽完,彈回來!(五個音)', f: '聆聽五個音,再用琴鍵依同樣順序彈出來。' , en: 'Listen, then play it back! (5 notes)' },
      notes: ['do', 're', 'mi', 'fa', 'sol'], gap: 0.58,
      why: { s: 'Do Re Mi Fa Sol,一格一格往上。', f: '五個音級進上行,像走樓梯;這是音階的前半段(C 大調)。', en: 'Do Re Mi Fa Sol climb step by step, like walking up stairs — the first half of the C major scale.' } },
    { type: 'play', sec: 55, q: { s: '聽完,彈回來!(五個音,有下行)', f: '聆聽五個音,再用琴鍵依同樣順序彈出來。' , en: 'Listen, then play it back! (5 notes, with a descent)' },
      notes: ['sol', 'mi', 'do', 'mi', 'sol'], gap: 0.58,
      why: { s: 'Sol–Mi–Do–Mi–Sol,下去再上來。', f: '先跳著往下到 Do,再對稱地跳回 Sol;注意方向的轉折點在中間的 Do。', en: 'It leaps down to Do, then mirrors back up to Sol — the turning point is the Do right in the middle.' } },
    { type: 'play', sec: 60, q: { s: '聽完,彈回來!(六個音)', f: '聆聽六個音(含重複),再用琴鍵依同樣順序彈出來。' , en: 'Listen, then play it back! (6 notes, with a repeat)' },
      notes: ['mi', 'mi', 'fa', 'sol', 'sol', 'fa'], gap: 0.55,
      why: { s: '這是〈歡樂頌〉的開頭!', f: 'Mi–Mi–Fa–Sol–Sol–Fa 是〈歡樂頌〉前六個音;重複的音要按兩次。', en: 'This is the opening of \'Ode to Joy\'! Mi–Mi–Fa–Sol–Sol–Fa are its first six notes — press a repeated note twice.' } },
    { type: 'score', sec: 60, title: '小蜜蜂', q: { s: '看簡譜,把〈小蜜蜂〉彈出來!', f: '照著上方簡譜的順序按琴鍵,彈出〈小蜜蜂〉的第一句(只看順序,不看拍子)。' , en: 'Read the sheet music and play \'Little Bee\'!' },
      notes: ['sol', 'mi', 'mi', 'fa', 're', 're', 'do', 're', 'mi', 'fa', 'sol', 'sol', 'sol'], gap: 0.45,
      why: { s: '嗡嗡嗡,嗡嗡嗡~', f: '〈小蜜蜂〉第一句 Sol–Mi–Mi–Fa–Re–Re–Do–Re–Mi–Fa–Sol–Sol–Sol,是德國兒歌,最後三個 Sol 一樣長。', en: 'Buzz buzz buzz~ \'Little Bee\'s\' first line is Sol–Mi–Mi–Fa–Re–Re–Do–Re–Mi–Fa–Sol–Sol–Sol — a German children\'s song, with the last three Sols all the same length.' } },
    { type: 'score', sec: 60, title: '歡樂頌', q: { s: '看簡譜,把〈歡樂頌〉彈出來!', f: '照著上方簡譜的順序按琴鍵,彈出〈歡樂頌〉的第一句(只看順序,不看拍子)。' , en: 'Read the sheet music and play \'Ode to Joy\'!' },
      notes: ['mi', 'mi', 'fa', 'sol', 'sol', 'fa', 'mi', 're', 'do', 'do', 're', 'mi'], gap: 0.45,
      why: { s: '貝多芬的〈歡樂頌〉!', f: '〈歡樂頌〉Mi–Mi–Fa–Sol–Sol–Fa–Mi–Re–Do–Do–Re–Mi,全部都是級進(相鄰的音),所以很好彈。', en: 'Beethoven\'s \'Ode to Joy\'! Every note moves by step to its neighbour, which makes it easy to play.' } },
    { type: 'score', sec: 60, title: '生日快樂', q: { s: '看簡譜,把〈生日快樂〉彈出來!', f: '照著上方簡譜的順序按琴鍵,彈出〈生日快樂〉的第一句(只看順序,不看拍子)。' , en: 'Read the sheet music and play \'Happy Birthday\'!' },
      notes: ['sol', 'sol', 'la', 'sol', 'do2', 'si'], gap: 0.5,
      why: { s: '祝你生日快樂~', f: '〈生日快樂〉Sol–Sol–La–Sol–Do–Si;最後由高音 Do 落到 Si,是這首歌最有味道的地方。', en: 'Happy birthday to you~ Sol–Sol–La–Sol–high Do–Si — the drop from the high Do down to Si is the most distinctive part of the tune.' } },
    { type: 'rhythm', sec: 40, q: { s: '聽鼓聲,敲出一樣的拍子!(四下)', f: '聆聽鼓聲節奏(四下),用同樣的拍子敲鼓:♩ ♩ ♩ ♩。' , en: 'Listen to the drum, then tap the same rhythm! (4 beats)' },
      pattern: [1, 1, 1, 1], bpm: 90,
      why: { s: '四下一樣長,穩穩的。', f: '四拍都是 ♩,像走路一樣平均;這是最基本的四四拍。', en: 'All four beats are the same length, steady like walking — the most basic 4/4 time.' } },
    { type: 'rhythm', sec: 45, q: { s: '再來一組拍子!(五下)', f: '聆聽鼓聲節奏(五下),用同樣的拍子敲鼓:♩ ♪♪ ♩ ♩。' , en: 'Another rhythm! (5 beats)' },
      pattern: [1, 0.5, 0.5, 1, 1], bpm: 92,
      why: { s: '第二、三下快一點。', f: '中間的兩個 ♪ 合起來是一拍;先數「1、2、3、4」再把半拍塞進去。', en: 'The 2nd and 3rd beats come a bit faster. The two eighth notes together make one beat — count \'1, 2, 3, 4\' first, then fit the half-beats in.' } },
    { type: 'rhythm', sec: 45, q: { s: '再來一組拍子!(有長拍)', f: '聆聽鼓聲節奏(四下),用同樣的拍子敲鼓:𝅗𝅥 ♩ ♩ 𝅗𝅥。' , en: 'Another rhythm! (with a long beat)' },
      pattern: [2, 1, 1, 2], bpm: 96,
      why: { s: '長長、短短、長長。', f: '𝅗𝅥 是兩拍,要等一下再敲下一下;長短交錯的節奏最容易搶拍,慢慢來。', en: 'Long, short-short, long. A half note (𝅗𝅥) is two beats — wait a moment before the next hit. Mixed long-short rhythms are the easiest to rush, so take your time.' } },
    { type: 'rhythm', sec: 50, q: { s: '再來一組拍子!(七下)', f: '聆聽鼓聲節奏(七下),用同樣的拍子敲鼓:♩ ♪♪ ♪♪ ♩ ♩。' , en: 'Another rhythm! (7 beats)' },
      pattern: [1, 0.5, 0.5, 0.5, 0.5, 1, 1], bpm: 96,
      why: { s: '中間四下快、頭尾慢。', f: '四個半拍連在一起是「噠噠噠噠」,前後各一個一拍;數的時候把它想成「1、2和、3和、4」。', en: 'Four fast beats in the middle, slow at the start and end. Four eighth notes together sound like \'ta-ta-ta-ta,\' with one full beat before and after — count it as \'1, 2-and, 3-and, 4\'.' } },
    /* ★ v1.9.7(老師裁定丁)一・五下第四單元「聲音」樂理/響度/分貝/噪音類 45 題混入(選擇題,無音檔) */
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '物體振動「大」時,發出的聲音會如何?', f: '物體振動「大」時，發出的聲音會如何？' , en: 'Louder vibrations produce what kind of sound?' }, o: ['較高', '較小', '較大', '較低'], oen: ['Higher', 'Softer', 'Louder', 'Lower'], a: 2, why: { s: '答案是「較大」。', f: '正確答案是「較大」。', en: 'Louder' } }   /* 複習#9203 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '聲音的高低在科學上稱為什麼?', f: '聲音的高低在科學上稱為什麼？' , en: 'What is the scientific term for how high or low a sound is?' }, o: ['音量', '響度', '音調', '音色'], oen: ['Volume', 'Loudness', 'Pitch', 'Timbre'], a: 2, why: { s: '答案是「音調」。', f: '正確答案是「音調」。', en: 'Pitch' } }   /* 複習#9204 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '敲擊鐵琴時,哪一種琴鍵發出的音調較「高」?', f: '敲擊鐵琴時，哪一種琴鍵發出的音調較「高」？' , en: 'On a glockenspiel, which keys produce a higher pitch?' }, o: ['較長的琴鍵', '較厚的琴鍵', '較短的琴鍵', '較寬的琴鍵'], oen: ['Longer keys', 'Thicker keys', 'Shorter keys', 'Wider keys'], a: 2, why: { s: '答案是「較短的琴鍵」。', f: '正確答案是「較短的琴鍵」。', en: 'Shorter keys' } }   /* 複習#9205 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '吹奏直笛時,是什麼東西振動產生聲音?', f: '吹奏直笛時，是什麼東西振動產生聲音？' , en: 'When you blow a recorder, what vibrates to make the sound?' }, o: ['笛子的外殼', '吹口', '空氣柱', '手指頭'], oen: ['The recorder\'s outer shell', 'The mouthpiece', 'The column of air', 'Your fingers'], a: 2, why: { s: '答案是「空氣柱」。', f: '正確答案是「空氣柱」。', en: 'The column of air' } }   /* 複習#9208 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '「噪音」的定義,哪一個較準確?', f: '關於「噪音」的定義，下列何者較準確？' , en: 'Which is the most accurate definition of \'noise\'?' }, o: ['只要是音樂就不是噪音', '聽起來吵雜刺耳、影響生活安寧的聲音', '分貝數低於 10 的聲音', '只有施工聲才是噪音'], oen: ['Anything that\'s music isn\'t noise', 'A harsh sound that disturbs peace and daily life', 'Any sound under 10 decibels', 'Only construction sounds count as noise'], a: 1, why: { s: '答案是「聽起來吵雜刺耳、影響生活安寧的聲音」。', f: '正確答案是「聽起來吵雜刺耳、影響生活安寧的聲音」。', en: 'A harsh sound that disturbs peace and daily life' } }   /* 複習#9212 */,
    { cr: '5b4', engine: 'quiz', sec: 20, pic: 'music_mu_speaker.webp', q: { s: '長期處於多少分貝以上的環境,可能會使聽力受損?', f: '長期處於多少分貝以上的環境，可能會使聽力受損？' , en: 'Above how many decibels can long-term exposure damage your hearing?' }, o: ['30', '50', '85', '10'], oen: ['30', '50', '85', '10'], a: 2, why: { s: '答案是「85」。', f: '正確答案是「85」。', en: '85' } }   /* 複習#9214 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '哪一個不是防治噪音的方法?', f: '下列哪一項不是防治噪音的方法？' , en: 'Which is NOT a way to control noise?' }, o: ['安裝氣密窗', '戴隔音耳罩', '道路旁架設隔音牆', '加強室內的燈光'], oen: ['Installing airtight windows', 'Wearing noise-cancelling earmuffs', 'Building a soundproof wall by the road', 'Adding brighter lights indoors'], a: 3, why: { s: '答案是「加強室內的燈光」。', f: '正確答案是「加強室內的燈光」。', en: 'Adding brighter lights indoors' } }   /* 複習#9215 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '聲音在傳播過程中碰到障礙物反射回來的現象稱為什麼?', f: '聲音在傳播過程中碰到障礙物反射回來的現象稱為什麼？' , en: 'What is it called when sound bounces back after hitting an obstacle?' }, o: ['超音波', '回聲', '噪音', '音色'], oen: ['Ultrasound', 'Echo', 'Noise', 'Timbre'], a: 1, why: { s: '答案是「回聲」。', f: '正確答案是「回聲」。', en: 'Echo' } }   /* 複習#9217 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '敲擊裝水的玻璃杯,水量愈多,敲出的音調會?', f: '敲擊裝水的玻璃杯，水量愈多，敲出的音調會？' , en: 'Tapping a glass filled with water — the more water, the pitch becomes?' }, o: ['愈高', '愈低', '不變', '消失'], oen: ['Higher', 'Lower', 'Unchanged', 'Silent'], a: 1, why: { s: '答案是「愈低」。', f: '正確答案是「愈低」。', en: 'Lower' } }   /* 複習#9222 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '人聲的產生,是靠哪個部位振動?', f: '關於人聲的產生，主要是靠哪個部位振動？' , en: 'What vibrates to produce the human voice?' }, o: ['嘴唇', '牙齒', '聲帶', '舌頭'], oen: ['Lips', 'Teeth', 'Vocal cords', 'Tongue'], a: 2, why: { s: '答案是「聲帶」。', f: '正確答案是「聲帶」。', en: 'Vocal cords' } }   /* 複習#9223 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '噪音防治,哪項做法不恰當?', f: '關於噪音防治，下列哪項做法不恰當？' , en: 'Which is NOT a good noise-control habit?' }, o: ['在室內輕聲細語', '搬動椅子用拉的', '晚間不彈奏樂器', '樂器加裝消音器'], oen: ['Speaking softly indoors', 'Dragging chairs across the floor', 'Not playing instruments at night', 'Adding a mute to an instrument'], a: 1, why: { s: '答案是「搬動椅子用拉的」。', f: '正確答案是「搬動椅子用拉的」。', en: 'Dragging chairs across the floor' } }   /* 複習#9228 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '醫生使用的「超音波檢查儀」是模仿哪種動物的本領?', f: '醫生使用的「超音波檢查儀」是模仿哪種動物的本領？' , en: 'A doctor\'s ultrasound machine imitates which animal\'s ability?' }, o: ['螞蟻', '蝙蝠', '老虎', '蝴蝶'], oen: ['Ants', 'Bats', 'Tigers', 'Butterflies'], a: 1, why: { s: '答案是「蝙蝠」。', f: '正確答案是「蝙蝠」。', en: 'Bats' } }   /* 複習#9230 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '想要測量物體振動的大小,可以觀察哪種現象?', f: '想要測量物體振動的大小，可以觀察下列哪種現象？' , en: 'What can you observe to measure how big a vibration is?' }, o: ['撥彈弦的速度', '敲鼓時鼓面上綠豆跳動的高度', '笛子的長度', '樂器的顏色'], oen: ['How fast you pluck a string', 'How high mung beans bounce on a drumhead', 'The length of a flute', 'The colour of an instrument'], a: 1, why: { s: '答案是「敲鼓時鼓面上綠豆跳動的高度」。', f: '正確答案是「敲鼓時鼓面上綠豆跳動的高度」。', en: 'How high mung beans bounce on a drumhead' } }   /* 複習#9231 */,
    { cr: '5b4', engine: 'quiz', sec: 20, pic: 'music_mu_speaker.webp', q: { s: '聲音在傳遞過程中,如果振動幅度愈大,分貝計顯示的數值會?', f: '聲音在傳遞過程中，如果振動幅度愈大，分貝計顯示的數值會？' , en: 'As vibration amplitude increases, what happens to the decibel reading?' }, o: ['愈小', '愈大', '不變', '變為零'], oen: ['It gets smaller', 'It gets bigger', 'It stays the same', 'It drops to zero'], a: 1, why: { s: '答案是「愈大」。', f: '正確答案是「愈大」。', en: 'It gets bigger' } }   /* 複習#9232 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '哪一個因素不會直接影響弦樂器發出聲音的高低?', f: '下列哪一項因素不會直接影響弦樂器發出聲音的高低？' , en: 'Which factor does NOT directly affect the pitch of a string instrument?' }, o: ['弦的粗細', '弦的長短', '彈奏者的力氣大小', '弦的鬆緊'], oen: ['String thickness', 'String length', 'How hard the player plucks', 'String tension'], a: 2, why: { s: '答案是「彈奏者的力氣大小」。', f: '正確答案是「彈奏者的力氣大小」。', en: 'How hard the player plucks' } }   /* 複習#9235 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '管樂器的發聲原理是利用哪種東西的振動?', f: '管樂器的發聲原理主要是利用下列哪種東西的振動？' , en: 'How do wind instruments produce sound?' }, o: ['吹口的木片', '笛管內的空氣柱', '使用者的喉嚨', '外部的空氣'], oen: ['A wooden reed in the mouthpiece', 'Vibration of the air column inside the tube', 'The player\'s throat', 'Outside air'], a: 1, why: { s: '答案是「笛管內的空氣柱」。', f: '正確答案是「笛管內的空氣柱」。', en: 'Vibration of the air column inside the tube' } }   /* 複習#9237 */,
    { cr: '5b4', engine: 'quiz', sec: 20, pic: 'music_mu_same.webp', q: { s: '「音色」,哪一個正確?', f: '關於「音色」的敘述，哪一項正確？' , en: 'Which statement about \'timbre\' is correct?' }, o: ['只有樂器有音色', '每個人聲音聽起來不同是因為音色不同', '音色可以用分貝計測量', '音色是指聲音的大小'], oen: ['Only instruments have timbre', 'Everyone\'s voice sounds different because of timbre', 'Timbre can be measured with a decibel meter', 'Timbre refers to how loud a sound is'], a: 1, why: { s: '答案是「每個人聲音聽起來不同是因為音色不同」。', f: '正確答案是「每個人聲音聽起來不同是因為音色不同」。', en: 'Everyone\'s voice sounds different because of timbre' } }   /* 複習#9238 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '根據噪音管制法,判定噪音的主要依據是什麼?', f: '根據噪音管制法，判定噪音的主要依據是什麼？' , en: 'Under Taiwan\'s Noise Control Act, what mainly determines whether something is noise?' }, o: ['聲音的好聽程度', '音量的大小', '演奏者的心情', '聽眾的人數'], oen: ['How pleasant the sound is', 'How loud it is', 'The performer\'s mood', 'How many people are listening'], a: 1, why: { s: '答案是「音量的大小」。', f: '正確答案是「音量的大小」。', en: 'How loud it is' } }   /* 複習#9240 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '長期處於 85 分貝以上的環境,對身體最大的危害是什麼?', f: '長期處於 85 分貝以上的環境，對身體最大的危害是什麼？' , en: 'What is the biggest health risk of long-term exposure above 85 decibels?' }, o: ['體重增加', '聽力受損', '視力模糊', '手腳冰冷'], oen: ['Weight gain', 'Hearing damage', 'Blurry vision', 'Cold hands and feet'], a: 1, why: { s: '答案是「聽力受損」。', f: '正確答案是「聽力受損」。', en: 'Hearing damage' } }   /* 複習#9241 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '哪種設施最能減少高速公路行車噪音對附近居民的影響?', f: '下列哪種設施最能減少高速公路行車噪音對附近居民的影響？' , en: 'Which structure best reduces the impact of highway traffic noise on nearby residents?' }, o: ['路燈', '隔音牆', '測速照相機', '交通標誌'], oen: ['Street lights', 'A soundproof wall', 'Speed cameras', 'Traffic signs'], a: 1, why: { s: '答案是「隔音牆」。', f: '正確答案是「隔音牆」。', en: 'A soundproof wall' } }   /* 複習#9243 */,
    // ★ v1.10.0 稽核:非「聲音」單元題(生鏽實驗)混入音樂小精靈,停用(原題保留如下)
    // { engine: 'quiz', sec: 20, q: { s: '在「空氣與生鏽」實驗中,若將鋼棉放在充滿二氧化碳的瓶中,生鏽速度會?', f: '在「空氣與生鏽」實驗中，若將鋼棉放在充滿二氧化碳的瓶中，生鏽速度會？' }, o: ['變快', '變慢或不生鏽', '爆炸', '不變'], a: 1, why: { s: '答案是「變慢或不生鏽」。', f: '正確答案是「變慢或不生鏽」。' } }   /* 複習#9244 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '哪一種做法能產生「回聲」?', f: '下列哪一種做法能產生「回聲」？' , en: 'Which of these produces an echo?' }, o: ['對著空曠的山谷大喊', '在被窩裡說話', '走在布毯上', '對著海綿說話'], oen: ['Shouting into an open canyon', 'Talking under a blanket', 'Walking on a carpet', 'Talking to a sponge'], a: 0, why: { s: '答案是「對著空曠的山谷大喊」。', f: '正確答案是「對著空曠的山谷大喊」。', en: 'Shouting into an open canyon' } }   /* 複習#9246 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '醫用超音波是利用聲波的哪種特性來觀察身體內部?', f: '醫用超音波是利用聲波的哪種特性來觀察身體內部？' , en: 'What property of sound waves does medical ultrasound use to see inside the body?' }, o: ['吸收', '反射', '擴張', '變色'], oen: ['Absorption', 'Reflection', 'Expansion', 'Colour change'], a: 1, why: { s: '答案是「反射」。', f: '正確答案是「反射」。', en: 'Reflection' } }   /* 複習#9247 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '聲音可以在什麼介質中傳播?', f: '聲音可以在什麼介質中傳播?' , en: 'Through which media can sound travel?' }, o: ['只能在電視', '空氣、水、固體', '真空', '只能在電腦'], oen: ['Only through a TV', 'Air, water, and solids', 'A vacuum', 'Only through a computer'], a: 1, why: { s: '答案是「空氣、水、固體」。', f: '正確答案是「空氣、水、固體」。', en: 'Air, water, and solids' } }   /* 複習#9472 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '聲音在「真空」中可以傳播嗎?', f: '聲音在「真空」中可以傳播嗎?' , en: 'Can sound travel through a vacuum?' }, o: ['比空氣快', '可以', '不可以', '比水快'], oen: ['Faster than in air', 'Yes', 'No', 'Faster than in water'], a: 2, why: { s: '答案是「不可以」。', f: '正確答案是「不可以」。', en: 'No' } }   /* 複習#9473 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '「響度」是指?', f: '「響度」是指?' , en: 'What does \'loudness\' refer to?' }, o: ['聲音的高低', '聲音的大小', '聲音的種類', '聲音的時間'], oen: ['How high or low a sound is', 'How big or small a sound is', 'The type of sound', 'The duration of a sound'], a: 1, why: { s: '答案是「聲音的大小」。', f: '正確答案是「聲音的大小」。', en: 'How big or small a sound is' } }   /* 複習#9474 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '「音調」是指?', f: '「音調」是指?' , en: 'What does \'pitch\' refer to?' }, o: ['聲音的高低', '聲音的時間', '聲音的大小', '聲音的種類'], oen: ['How high or low a sound is', 'The duration of a sound', 'How big or small a sound is', 'The type of sound'], a: 0, why: { s: '答案是「聲音的高低」。', f: '正確答案是「聲音的高低」。', en: 'How high or low a sound is' } }   /* 複習#9475 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '「音色」是指?', f: '「音色」是指?' , en: 'What does \'timbre\' refer to?' }, o: ['聲音的特性', '聲音的時間', '聲音的高低', '聲音的大小'], oen: ['The character of a sound', 'The duration of a sound', 'How high or low a sound is', 'How big or small a sound is'], a: 0, why: { s: '答案是「聲音的特性」。', f: '正確答案是「聲音的特性」。', en: 'The character of a sound' } }   /* 複習#9476 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '物體振動越「劇烈」,聲音?', f: '物體振動越「劇烈」,聲音?' , en: 'The more violently something vibrates, the sound becomes?' }, o: ['越大聲', '完全沒聲音', '越小聲', '音調變高'], oen: ['Louder', 'Completely silent', 'Softer', 'Higher-pitched'], a: 0, why: { s: '答案是「越大聲」。', f: '正確答案是「越大聲」。', en: 'Louder' } }   /* 複習#9478 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '物體振動「越快」,聲音?', f: '物體振動「越快」,聲音?' , en: 'The faster something vibrates, the sound becomes?' }, o: ['完全沒聲', '音調越高', '音調越低', '響度變大'], oen: ['Completely silent', 'Higher-pitched', 'Lower-pitched', 'Louder'], a: 1, why: { s: '答案是「音調越高」。', f: '正確答案是「音調越高」。', en: 'Higher-pitched' } }   /* 複習#9479 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '哪一個聲音「音調最高」?', f: '下列哪一個聲音「音調最高」?' , en: 'Which sound has the \'highest pitch\'?' }, o: ['雷聲', '短笛、口哨', '大提琴、低音號', '鼓聲'], oen: ['Thunder', 'A piccolo or a whistle', 'Cello or tuba', 'A drum'], a: 1, why: { s: '答案是「短笛、口哨」。', f: '正確答案是「短笛、口哨」。', en: 'A piccolo or a whistle' } }   /* 複習#9487 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '哪一個聲音「音調最低」?', f: '下列哪一個聲音「音調最低」?' , en: 'Which sound has the \'lowest pitch\'?' }, o: ['鈴聲', '大提琴、低音號', '口哨', '短笛'], oen: ['A bell', 'Cello or tuba', 'A whistle', 'A piccolo'], a: 1, why: { s: '答案是「大提琴、低音號」。', f: '正確答案是「大提琴、低音號」。', en: 'Cello or tuba' } }   /* 複習#9488 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '「噪音」會造成?', f: '「噪音」會造成?' , en: 'What can \'noise\' cause?' }, o: ['完全沒影響', '讓人更專注', '讓人變聰明', '聽覺疲勞、心情煩躁、聽力受損'], oen: ['No effect at all', 'Better focus', 'Increased intelligence', 'Ear fatigue, irritability, and hearing damage'], a: 3, why: { s: '答案是「聽覺疲勞、心情煩躁、聽力受損」。', f: '正確答案是「聽覺疲勞、心情煩躁、聽力受損」。', en: 'Ear fatigue, irritability, and hearing damage' } }   /* 複習#9489 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '防護「噪音」傷害可以?', f: '防護「噪音」傷害可以?' , en: 'How can you protect against noise damage?' }, o: ['戴耳塞、遠離噪音源、降低音量', '用力捂耳', '貼近喇叭', '把音量開更大'], oen: ['Wear earplugs, stay away from the noise, lower the volume', 'Cover your ears hard', 'Get close to the speaker', 'Turn the volume up more'], a: 0, why: { s: '答案是「戴耳塞、遠離噪音源、降低音量」。', f: '正確答案是「戴耳塞、遠離噪音源、降低音量」。', en: 'Wear earplugs, stay away from the noise, lower the volume' } }   /* 複習#9490 */,
    { cr: '5b4', engine: 'quiz', sec: 20, pic: 'music_mu_speaker.webp', q: { s: '「耳機」音量太大會?', f: '「耳機」音量太大會?' , en: 'What happens if headphone volume is too loud?' }, o: ['讓眼睛變亮', '讓耳朵變敏銳', '傷害聽力', '完全沒影響'], oen: ['Your eyes get brighter', 'Your ears get sharper', 'It damages your hearing', 'No effect at all'], a: 2, why: { s: '答案是「傷害聽力」。', f: '正確答案是「傷害聽力」。', en: 'It damages your hearing' } }   /* 複習#9491 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '聲音透過「空氣」傳播時是?', f: '聲音透過「空氣」傳播時是?' , en: 'How does sound travel through \'air\'?' }, o: ['電線傳輸', '空氣分子振動傳遞', '風吹過去', '光線傳遞'], oen: ['Through electrical wires', 'By vibrating air molecules', 'Carried by the wind', 'Carried by light'], a: 1, why: { s: '答案是「空氣分子振動傳遞」。', f: '正確答案是「空氣分子振動傳遞」。', en: 'By vibrating air molecules' } }   /* 複習#9492 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '「我們的耳朵」最主要的器官是?', f: '「我們的耳朵」最主要的器官是?' , en: 'What is the main organ of \'our ears\'?' }, o: ['眼睛', '嘴巴', '耳膜', '鼻子'], oen: ['Eyes', 'Mouth', 'Eardrum', 'Nose'], a: 2, why: { s: '答案是「耳膜」。', f: '正確答案是「耳膜」。', en: 'Eardrum' } }   /* 複習#9493 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '「耳膜」會接收聲音?', f: '「耳膜」會接收聲音?' , en: 'How does the \'eardrum\' receive sound?' }, o: ['產生振動,傳到內耳', '把聲音變強', '完全不動', '把聲音擋住'], oen: ['It vibrates and passes the signal to the inner ear', 'It amplifies the sound', 'It stays completely still', 'It blocks the sound'], a: 0, why: { s: '答案是「產生振動,傳到內耳」。', f: '正確答案是「產生振動,傳到內耳」。', en: 'It vibrates and passes the signal to the inner ear' } }   /* 複習#9494 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '哪一個是「保護聽力」的好習慣?', f: '下列哪一個是「保護聽力」的好習慣?' , en: 'Which is a good habit for \'protecting your hearing\'?' }, o: ['近距離聽喇叭', '音量適中、定時休息、避免過大噪音', '用力捂耳', '整天戴耳機高音量'], oen: ['Listening to speakers up close', 'Moderate volume, regular breaks, avoiding loud noise', 'Covering your ears hard', 'Wearing headphones at high volume all day'], a: 1, why: { s: '答案是「音量適中、定時休息、避免過大噪音」。', f: '正確答案是「音量適中、定時休息、避免過大噪音」。', en: 'Moderate volume, regular breaks, avoiding loud noise' } }   /* 複習#9495 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '聲音在哪種介質中傳播「最快」?', f: '聲音在哪種介質中傳播「最快」?' , en: 'In which medium does sound travel \'fastest\'?' }, o: ['真空', '液體', '固體', '氣體'], oen: ['A vacuum', 'Liquid', 'Solid', 'Gas'], a: 2, why: { s: '答案是「固體」。', f: '正確答案是「固體」。', en: 'Solid' } }   /* 複習#9496 */,
    { cr: '5b4', engine: 'quiz', sec: 20, pic: 'music_mu_speaker.webp', q: { s: '聲音在「空氣中」的傳播速度大約?', f: '聲音在「空氣中」的傳播速度大約?' , en: 'About how fast does sound travel \'through air\'?' }, o: ['每秒 340 公尺', '每秒 30 萬公里', '每秒 5000 公尺', '每秒 1500 公尺'], oen: ['340 metres per second', '300,000 km per second', '5,000 metres per second', '1,500 metres per second'], a: 0, why: { s: '答案是「每秒 340 公尺」。', f: '正確答案是「每秒 340 公尺」。', en: '340 metres per second' } }   /* 複習#9497 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '哪一種介質聲音傳播「最慢」?', f: '下列哪一種介質聲音傳播「最慢」?' , en: 'In which medium does sound travel \'slowest\'?' }, o: ['水', '鋼鐵', '木頭', '空氣'], oen: ['Water', 'Steel', 'Wood', 'Air'], a: 3, why: { s: '答案是「空氣」。', f: '正確答案是「空氣」。', en: 'Air' } }   /* 複習#9498 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '「絃越長」音調會?', f: '「絃越長」音調會?' , en: '\'The longer a string,\' the pitch becomes?' }, o: ['響度變大', '越高', '完全沒變', '越低'], oen: ['Louder', 'Higher', 'Unchanged', 'Lower'], a: 3, why: { s: '答案是「越低」。', f: '正確答案是「越低」。', en: 'Lower' } }   /* 複習#9503 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '「絃越短」音調會?', f: '「絃越短」音調會?' , en: '\'The shorter a string,\' the pitch becomes?' }, o: ['越低', '越高', '完全沒變', '響度變大'], oen: ['Lower', 'Higher', 'Unchanged', 'Louder'], a: 1, why: { s: '答案是「越高」。', f: '正確答案是「越高」。', en: 'Higher' } }   /* 複習#9504 */,
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '「絃越粗」音調會?', f: '「絃越粗」音調會?' , en: '\'The thicker a string,\' the pitch becomes?' }, o: ['越低', '越高', '完全沒變', '響度變大'], oen: ['Lower', 'Higher', 'Unchanged', 'Louder'], a: 0, why: { s: '答案是「越低」。', f: '正確答案是「越低」。', en: 'Lower' } }   /* 複習#9505 */,
    /* ★ v1.10.0(老師需求 2:每單元至少 50 題,不需新圖)— 五下「聲音」補 8 題(cr:'5b4') */
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '聲音是怎麼產生的?', f: '聲音是由什麼產生的?' , en: 'How is sound produced?' }, o: ['物體振動', '物體發光', '物體變熱', '物體變色'], oen: ['Vibration of an object', 'An object glowing', 'An object heating up', 'An object changing colour'], a: 0, why: { s: '振動就有聲音。', f: '一切聲音都來自物體振動。', en: 'Vibration of an object' } },
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '用手按住敲響的鐘會?', f: '敲響的鐘用手按住後,聲音會?' , en: 'What happens if you hold a ringing bell with your hand?' }, o: ['立刻停止', '更大聲', '變高', '不變'], oen: ['It stops immediately', 'It gets louder', 'It gets higher-pitched', 'No change'], a: 0, why: { s: '振動停,聲音停。', f: '按住使振動停止,聲音就消失。', en: 'It stops immediately' } },
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '太空中聽得到聲音嗎?', f: '太空人在太空中直接交談能聽到聲音嗎?' , en: 'Can you hear sound in outer space?' }, o: ['不能,太空是真空', '可以', '只有白天可以', '要大聲才可以'], oen: ['No, space is a vacuum', 'Yes', 'Only in daytime', 'Only if it\'s loud enough'], a: 0, why: { s: '真空不能傳聲。', f: '聲音需要介質,真空無法傳播。', en: 'No, space is a vacuum' } },
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '敲桌子把耳朵貼在桌面?', f: '把耳朵貼在桌面聽同學敲桌子,聲音會?' , en: 'What happens when you tap a desk with your ear pressed against it?' }, o: ['更清楚', '聽不到', '變小', '變高'], oen: ['It\'s clearer', 'You can\'t hear it', 'It gets softer', 'It gets higher'], a: 0, why: { s: '固體傳聲好。', f: '聲音在固體中傳播效果比空氣好。', en: 'It\'s clearer' } },
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '量聲音大小的單位?', f: '聲音大小的單位是?' , en: 'What is the unit for measuring loudness?' }, o: ['分貝', '公尺', '公斤', '度'], oen: ['Decibel', 'Metre', 'Kilogram', 'Degree'], a: 0, why: { s: '分貝。', f: '分貝(dB)是響度單位。', en: 'Decibel' } },
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '弦繃得越緊,音調?', f: '吉他弦轉緊時,音調會?' , en: 'The tighter a string is stretched, the pitch?' }, o: ['越高', '越低', '不變', '消失'], oen: ['Higher', 'Lower', 'Unchanged', 'Silent'], a: 0, why: { s: '越緊越高。', f: '弦越緊振動越快,音調越高。', en: 'Higher' } },
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '鼓面敲越用力?', f: '敲鼓時越用力,聲音會?' , en: 'The harder you hit a drumhead, the sound?' }, o: ['越大聲', '音調越高', '越小聲', '不變'], oen: ['Louder', 'Higher-pitched', 'Softer', 'Unchanged'], a: 0, why: { s: '用力就大聲。', f: '振動幅度越大響度越大。', en: 'Louder' } },
    { cr: '5b4', engine: 'quiz', sec: 20, q: { s: '吹瓶口,瓶內水越多?', f: '吹瓶口發聲,瓶內水越多,音調?' , en: 'Blowing across a bottle top — the more water inside, the pitch?' }, o: ['越高', '越低', '不變', '消失'], oen: ['Higher', 'Lower', 'Unchanged', 'Silent'], a: 0, why: { s: '水多空氣柱短,音高。', f: '空氣柱越短振動越快,音調越高。', en: 'Higher' } },
  ]
},

/* ══ 10 ══ 電與磁的研究室 ══════════════════════ 自然·電磁學 ══ */
{
  id: 'recycle',
  tag: '自然科學', tagEn: 'Science',   /* ★ v1.10.4 老師:關卡卡片左上角科目小標籤 */
  icon: '🧲',
  color: '#4fbf7d',
  subject: '自然 · 磁鐵與電流', subjectEn: 'Science · Magnets & Current',
  name: { s: '電與磁的研究室', f: '電與磁的研究室', en: 'Electricity & Magnetism Lab' },   /* ★ v1.62.0 老師需求:整關改成磁鐵/電流主題,原「回收小英雄」改名 */
  diff: 2,
  skills: ['分類', '觀察'], skillsEn: ['Sort', 'Observe'],
  thumb: '力行操場.png',   /* ★ v1.3.1 縮圖去重:原與童謠聽音坊同圖,改主程式力行操場(力行操場.jpg 已驗 200) */
  bgm: 'bgm-arena-battle-03',   /* ★ v1.30.0 老師需求:15 款各換不同戰鬥曲,依文化適宜性挑選—配鬥技場戰鬥BGM03(原 bgm-play) */   /* ★ v1.3.0 遊戲中 BGM(index.html 的 <audio id>,沿用主程式既有曲) */
  amb: '花草搖曳.gif',   /* ★ v1.3.0 題卡橫幅上的環境動態 GIF(沿用主程式素材,已驗 200) */
  story: {
    s: '力行國小的科學研究室裡,擺滿了磁鐵和電池!',
    f: '力行國小的自然科學研究室裡,桌上擺滿了磁鐵、迴紋針、電池與漆包線。判斷哪些東西會被磁鐵吸住,認識電流和磁力之間的關係。',
    en: 'The science lab at Lixing Elementary is full of magnets and batteries!'   /* ★ v1.11.0 英文版 */
  },
  goal: {
    s: '判斷東西會不會被磁鐵吸住。',
    f: '認識磁鐵的性質、電流的磁效應,以及電磁鐵在生活中的應用。',
    en: 'Work out whether things are attracted to a magnet.'   /* ★ v1.11.0 英文版 */
  },
  how: {
    s: '用手指把中間的東西拖到正確的籃子。',
    f: '中間會出現一樣物品,用手指把它拖進下方「磁鐵吸得住」或「吸不住」的籃子。拖到一半放開會自動彈回來,不算答錯。',
    en: 'Drag the item in the middle to the correct bin.'   /* ★ v1.11.0 英文版 */
  },
  engine: 'drag',
  pick: 15,   /* ★ v1.29.0 戰鬥模式:每局抽 15 題(原 pick:10) ｜ ★ v1.7.0 題庫擴充後每局隨機抽 10 題(每次玩到的不同) */
  time: 15,
  bins: _B_MAGNET,   /* ★ v1.62.0 — 改成磁鐵吸得住/吸不住(原本 4 個回收桶隨回收題目一起移到迷宮) */
  items: [
    /* ★ v1.62.0(老師需求「木柵回收小英雄整題改成磁鐵、電流相關單元,回收相關題目移到迷宮探險」)—
       原本本關混合「50題回收科學quiz+30題回收拖曳分類」與「40題電磁鐵quiz+10題磁鐵拖曳」共130題;
       回收相關的80題已整批移到迷宮探險(maze)當新關卡題組(3組共18格答案,部分格子換成回收物照片);
       本關現在只保留原本就已存在、六上自然第四單元「電磁鐵」的50題(40 quiz+10 drag,cr:'6a4'),
       改為本關唯一內容,關卡改名「電與磁的研究室」、bins 改成磁鐵吸得住/吸不住(_B_MAGNET)。 */
    /* ★ v1.9.7(老師裁定丁)一・六上第四單元電磁鐵回收應用 + 五下期中生鏽/防鏽 共 8 題混入 */
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '哪一個是電磁鐵在生活中的應用?', f: '下列哪一項是電磁鐵在生活中的應用？' , en: 'Which is an example of an electromagnet used in daily life?' }, o: ['回收場吊起廢鐵的大吊車', '玻璃杯', '木製椅子', '棉被'], oen: ['The big crane that lifts scrap iron at a recycling yard', 'A glass cup', 'A wooden chair', 'A quilt'], a: 0, why: { s: '答案是「回收場吊起廢鐵的大吊車」。', f: '吊車下面裝的是電磁鐵：通電就吸住廢鐵，斷電就放下來。', en: 'The crane at the recycling yard. It has an electromagnet: power on to lift the iron, power off to drop it.' } }   /* 複習#3683 */,
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '電磁鐵在資源回收廠可以用來做什麼?', f: '電磁鐵在資源回收廠可以用來做什麼？' , en: 'What can an electromagnet be used for at a recycling facility?' }, o: ['把玻璃吸起來', '把紙張吸起來', '把鐵類金屬吸起來進行分類', '把塑膠吸起來'], oen: ['Picking up glass', 'Picking up paper', 'Picking up and sorting steel/iron metal', 'Picking up plastic'], a: 2, why: { s: '答案是「把鐵類金屬吸起來進行分類」。', f: '正確答案是「把鐵類金屬吸起來進行分類」。', en: 'Picking up and sorting steel/iron metal.' } }   /* 複習#3693 */,
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '哪一種物品「不會」被磁鐵吸引?', f: '下列哪一種物品「不會」被磁鐵吸引？' , en: 'Which item is NOT attracted to a magnet?' }, o: ['鐵釘', '迴紋針', '鐵片', '鋁製湯匙'], oen: ['An iron nail', 'A paper clip', 'An iron sheet', 'An aluminium spoon'], a: 3, why: { s: '答案是「鋁製湯匙」。', f: '正確答案是「鋁製湯匙」。', en: 'An aluminium spoon.' } }   /* 複習#3659 */,
    /* ★ v1.10.0(老師需求 2:每單元至少 50 題,不需新圖)— 六上第四單元「電磁鐵」37 題(cr:'6a4') */
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '磁鐵切成兩半會?', f: '把一根條形磁鐵從中間切成兩半,會變成?' , en: 'What happens if you cut a magnet in half?' }, o: ['兩塊各有 N、S 極的磁鐵', '一塊只有 N、一塊只有 S', '磁力消失', '變成鐵'], oen: ['You get two magnets, each with an N and S pole', 'One piece has only N, the other only S', 'The magnetism disappears', 'It turns into iron'], a: 0, why: { s: '兩塊都有兩極。', f: '磁鐵不管切幾次,每一段都有 N、S 兩極。', en: 'No matter how many times you cut a magnet, every piece still has both an N and an S pole.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '電磁鐵吸起迴紋針後要放下,怎麼做?', f: '想讓電磁鐵放下吸住的迴紋針,最簡單的方法是?' , en: 'How do you get an electromagnet to release a paper clip it\'s holding?' }, o: ['切斷電流', '搖一搖', '加熱', '換一顆電池'], oen: ['Cut the current', 'Shake it', 'Heat it', 'Swap the battery'], a: 0, why: { s: '斷電就放開。', f: '電磁鐵斷電磁性消失,迴紋針自然掉落。', en: 'When the current is cut, the electromagnet loses its magnetism and the paper clip simply falls off.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '磁鐵哪裡磁力最強?', f: '條形磁鐵磁力最強的部位在?' , en: 'Where is a magnet\'s pull strongest?' }, o: ['兩端(磁極)', '中間', '背面', '到處一樣'], oen: ['The two ends (the poles)', 'The middle', 'The back', 'The same everywhere'], a: 0, why: { s: '兩端最強。', f: '磁極在磁鐵兩端,吸鐵粉最多。', en: 'The poles are at the two ends of a magnet, where it picks up the most iron filings.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '磁鐵有幾個磁極?', f: '一塊磁鐵有幾個磁極?' , en: 'How many magnetic poles does a magnet have?' }, o: ['2 個', '1 個', '3 個', '4 個'], oen: ['2', '1', '3', '4'], a: 0, why: { s: 'N 極和 S 極。', f: '磁鐵一定有 N、S 兩極,切成兩半各自仍有兩極。', en: 'A magnet always has both an N pole and an S pole — even cut in half, each piece still has both.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '同名磁極靠近會?', f: '兩塊磁鐵的 N 極互相靠近會?' , en: 'What happens when two like poles come near each other?' }, o: ['互相排斥', '互相吸引', '不動', '變熱'], oen: ['They repel each other', 'They attract each other', 'Nothing happens', 'They heat up'], a: 0, why: { s: '同極相斥。', f: '同名磁極相斥,異名磁極相吸。', en: 'Like poles repel, unlike poles attract.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: 'N 極和 S 極靠近會?', f: '磁鐵的 N 極靠近另一塊的 S 極會?' , en: 'What happens when an N pole and an S pole come near each other?' }, o: ['互相吸引', '互相排斥', '不動', '消磁'], oen: ['They attract each other', 'They repel each other', 'Nothing happens', 'The magnetism disappears'], a: 0, why: { s: '異極相吸。', f: '異名磁極相吸。', en: 'Unlike poles attract each other.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '指南針的針是?', f: '指南針的指針其實是一根?' , en: 'What is the needle of a compass?' }, o: ['小磁鐵', '鐵釘', '銅絲', '塑膠'], oen: ['A tiny magnet', 'An iron nail', 'A copper wire', 'Plastic'], a: 0, why: { s: '指針是磁鐵。', f: '指南針的磁針受地磁影響指向南北。', en: 'A compass needle is affected by Earth\'s magnetic field and points north-south.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '指南針的 N 極指向?', f: '指南針靜止時,N 極指向?' , en: 'Which direction does a compass\'s N pole point?' }, o: ['北方', '南方', '東方', '西方'], oen: ['North', 'South', 'East', 'West'], a: 0, why: { s: 'N 指北。', f: '地球像大磁鐵,磁針 N 極指向北方。', en: 'Earth acts like a giant magnet, and a compass needle\'s N pole points north.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '哪一種東西磁鐵吸不住?', f: '下列何者磁鐵吸不住?' , en: 'Which of these will a magnet NOT pick up?' }, o: ['銅幣', '鐵釘', '迴紋針', '鐵剪刀'], oen: ['A copper coin', 'An iron nail', 'A paper clip', 'Iron scissors'], a: 0, why: { s: '銅不會被吸。', f: '磁鐵吸鐵、鈷、鎳;銅、鋁不是磁性材料。', en: 'A magnet attracts iron, cobalt and nickel — copper and aluminium are not magnetic materials.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '鐵釘被磁鐵摩擦後會?', f: '用磁鐵同方向摩擦鐵釘多次,鐵釘會?' , en: 'What happens to an iron nail after you rub it with a magnet many times?' }, o: ['變成暫時的磁鐵', '融化', '變銅', '生鏽'], oen: ['It temporarily becomes a magnet', 'It melts', 'It turns into copper', 'It rusts'], a: 0, why: { s: '鐵釘變磁鐵了。', f: '鐵釘被磁化後暫時有磁性,可吸迴紋針。', en: 'Once magnetised, the nail temporarily has magnetism and can pick up paper clips.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '鐵釘磁化後能吸幾根迴紋針,代表?', f: '磁化的鐵釘能吸住越多迴紋針,代表?' , en: 'The more paper clips a magnetised nail can pick up, the more it shows?' }, o: ['磁力越強', '鐵釘越長', '迴紋針越輕', '天氣越熱'], oen: ['The stronger the magnetic force', 'The longer the nail', 'The lighter the paper clips', 'The hotter the weather'], a: 0, why: { s: '吸越多磁力越強。', f: '吸引迴紋針的數量可比較磁力大小。', en: 'The number of paper clips it can attract lets you compare how strong the magnetic force is.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '把導線接上電池,附近的指南針?', f: '導線通電時,靠近導線的指南針會?' , en: 'What happens to a nearby compass when a wire is connected to a battery?' }, o: ['偏轉', '不動', '變熱', '消失'], oen: ['The needle deflects', 'Nothing happens', 'It heats up', 'It disappears'], a: 0, why: { s: '通電會讓指針偏轉。', f: '電流會產生磁場,這是電流的磁效應。', en: 'Electric current produces a magnetic field — this is the magnetic effect of current.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '電流會產生什麼?', f: '電流通過導線時,周圍會產生?' , en: 'What does electric current produce?' }, o: ['磁場', '光', '水', '聲音'], oen: ['A magnetic field', 'Light', 'Water', 'Sound'], a: 0, why: { s: '電流有磁效應。', f: '通電導線周圍有磁場,能讓磁針偏轉。', en: 'A current-carrying wire has a magnetic field around it, which can deflect a compass needle.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '漆包線繞鐵釘、接上電池,做成了什麼?', f: '把漆包線繞在鐵釘上並接上電池,就做成了?' , en: 'How do you make an electromagnet?' }, o: ['電磁鐵', '電池', '燈泡', '馬達'], oen: ['An electromagnet', 'A battery', 'A light bulb', 'A motor'], a: 0, why: { s: '這就是電磁鐵。', f: '線圈通電後鐵芯被磁化,成為電磁鐵。', en: 'Once the coil is powered, the iron core becomes magnetised, forming an electromagnet.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '電磁鐵和磁鐵最大的不同?', f: '電磁鐵和一般磁鐵最大的差別是?' , en: 'What\'s the biggest difference between an electromagnet and a regular magnet?' }, o: ['可以用電開關磁力', '比較重', '顏色不同', '不會吸鐵'], oen: ['Its magnetism can be switched on and off with electricity', 'It\'s heavier', 'It\'s a different colour', 'It doesn\'t attract iron'], a: 0, why: { s: '電磁鐵可以開關。', f: '通電才有磁性、斷電就消失,是電磁鐵的特點。', en: 'It only has magnetism while powered, and loses it the moment the current is cut — that\'s the defining feature of an electromagnet.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '電磁鐵斷電後?', f: '電磁鐵斷電後,吸住的迴紋針會?' , en: 'What happens to an electromagnet once the power is cut?' }, o: ['掉下來', '繼續吸住', '變多', '變熱'], oen: ['Whatever it\'s holding falls off', 'It keeps holding on', 'It picks up more', 'It heats up'], a: 0, why: { s: '斷電就沒磁力。', f: '電磁鐵磁性靠電流維持,斷電消失。', en: 'An electromagnet\'s magnetism depends on current — cut the power and it disappears.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '線圈繞得越多圈,電磁鐵?', f: '其他條件相同,線圈圈數越多,電磁鐵的磁力?' , en: 'The more turns of wire in the coil, the electromagnet becomes?' }, o: ['越強', '越弱', '一樣', '消失'], oen: ['Stronger', 'Weaker', 'The same', 'Nonexistent'], a: 0, why: { s: '圈數多磁力強。', f: '增加線圈圈數可增強電磁鐵磁力。', en: 'Adding more turns to the coil strengthens an electromagnet\'s pull.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '電池串聯越多顆,電磁鐵?', f: '串聯的電池越多顆(電流越大),電磁鐵磁力會?' , en: 'The more batteries connected in series, the electromagnet becomes?' }, o: ['越強', '越弱', '一樣', '反向'], oen: ['Stronger', 'Weaker', 'The same', 'Reversed'], a: 0, why: { s: '電流大磁力強。', f: '增加電流可增強電磁鐵磁力。', en: 'Increasing the current strengthens an electromagnet\'s pull.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '哪一個「不能」讓電磁鐵變強?', f: '下列哪一個做法「不能」增強電磁鐵的磁力?' , en: 'Which of these does NOT make an electromagnet stronger?' }, o: ['把鐵芯拿掉', '增加線圈圈數', '增加電池數', '鐵芯加粗'], oen: ['Removing the iron core', 'Adding more turns to the coil', 'Adding more batteries', 'Using a thicker iron core'], a: 0, why: { s: '沒鐵芯磁力變弱。', f: '鐵芯能集中磁力;拿掉鐵芯磁力變弱。', en: 'The iron core concentrates the magnetic field — removing it weakens the electromagnet.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '電磁鐵的鐵芯用什麼材料?', f: '製作電磁鐵時,鐵芯最適合用?' , en: 'What material is best for an electromagnet\'s core?' }, o: ['鐵釘', '塑膠棒', '木筷', '玻璃棒'], oen: ['An iron nail', 'A plastic rod', 'A wooden chopstick', 'A glass rod'], a: 0, why: { s: '要用鐵。', f: '鐵能被磁化,鐵芯讓磁力集中變強。', en: 'Iron can be magnetised, and an iron core concentrates and strengthens the magnetic field.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '電磁鐵有沒有 N、S 極?', f: '通電的電磁鐵有沒有磁極?' , en: 'Does a powered electromagnet have N and S poles?' }, o: ['有,兩端一 N 一 S', '沒有', '只有 N', '只有 S'], oen: ['Yes, one N and one S at the two ends', 'No', 'Only N', 'Only S'], a: 0, why: { s: '電磁鐵也有兩極。', f: '電磁鐵像磁鐵一樣有 N、S 極。', en: 'An electromagnet has N and S poles just like a regular magnet.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '把電池正負極反接,電磁鐵?', f: '把電磁鐵的電池正負極對調,會?' , en: 'What happens to an electromagnet if you reverse the battery\'s positive and negative terminals?' }, o: ['N、S 極對調', '磁力消失', '線圈燒掉', '沒有變化'], oen: ['The N and S poles swap', 'The magnetism disappears', 'The coil burns out', 'No change'], a: 0, why: { s: '磁極會反過來。', f: '電流方向改變,電磁鐵的磁極就對調。', en: 'Reversing the current\'s direction swaps the electromagnet\'s poles.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '漆包線為什麼要刮掉漆皮才接電池?', f: '漆包線兩端要先用砂紙磨掉漆皮,原因是?' , en: 'Why must the enamel coating be scraped off enamelled wire before connecting it to a battery?' }, o: ['漆皮不導電', '漆皮太重', '漆皮會生鏽', '比較好看'], oen: ['The enamel doesn\'t conduct electricity', 'The enamel is too heavy', 'The enamel rusts', 'It looks better'], a: 0, why: { s: '漆皮不導電。', f: '漆包線外層的絕緣漆不導電,磨掉才能通電。', en: 'The insulating enamel coating on the wire doesn\'t conduct electricity — it has to be scraped off first to let current flow.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '哪一個用到電磁鐵?', f: '下列何者利用電磁鐵?' , en: 'Which of these uses an electromagnet?' }, o: ['電鈴', '蠟燭', '木椅', '玻璃杯'], oen: ['An electric doorbell', 'A candle', 'A wooden chair', 'A glass cup'], a: 0, why: { s: '電鈴裡有電磁鐵。', f: '電鈴靠電磁鐵反覆吸放小鎚敲鈴。', en: 'A doorbell has an electromagnet inside that repeatedly pulls and releases a small hammer to ring the bell.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '回收場吊起廢鐵的大吊車靠?', f: '資源回收場用吊車吸起整堆廢鐵,靠的是?' , en: 'What does the big crane that lifts scrap metal at a recycling yard rely on?' }, o: ['電磁鐵', '膠水', '繩子', '風力'], oen: ['An electromagnet', 'Glue', 'A rope', 'Wind power'], a: 0, why: { s: '大電磁鐵吸鐵。', f: '電磁鐵通電吸起鐵、斷電放下,很方便。', en: 'An electromagnet picks up iron when powered and releases it when the power is cut — very convenient.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '電磁鐵比永久磁鐵方便的地方?', f: '回收場用電磁鐵而不用永久磁鐵,是因為?' , en: 'What makes an electromagnet more convenient than a permanent magnet?' }, o: ['斷電就能放下鐵', '比較便宜', '比較輕', '比較漂亮'], oen: ['It can drop what it\'s holding just by cutting the power', 'It\'s cheaper', 'It\'s lighter', 'It looks nicer'], a: 0, why: { s: '斷電就放開。', f: '可以用開關控制吸放,是電磁鐵的優點。', en: 'Being able to switch the pull on and off is the electromagnet\'s key advantage.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '馬達轉動靠?', f: '馬達能轉動,主要靠?' , en: 'What makes a motor spin?' }, o: ['電流與磁力的作用', '水的推動', '風的推動', '彈簧'], oen: ['The interaction of current and magnetism', 'Water pushing it', 'Wind pushing it', 'A spring'], a: 0, why: { s: '靠電和磁。', f: '馬達利用電流磁效應與磁鐵的作用力轉動。', en: 'A motor spins using the magnetic effect of current together with the force from a magnet.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '哪一個家電裡有馬達?', f: '下列哪一項家電裡面有馬達?' , en: 'Which home appliance has a motor inside?' }, o: ['電風扇', '電鍋', '電燈', '電熱毯'], oen: ['An electric fan', 'A rice cooker', 'A light bulb', 'An electric blanket'], a: 0, why: { s: '電風扇要轉,靠馬達。', f: '電風扇、洗衣機、果汁機都有馬達。', en: 'An electric fan needs to spin, which requires a motor — so do washing machines and blenders.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '磁浮列車能浮起來是靠?', f: '磁浮列車能離開軌道浮起來,是利用?' , en: 'What lets a maglev train float?' }, o: ['磁力', '水的浮力', '空氣', '彈簧'], oen: ['Magnetic force', 'Buoyancy from water', 'Air', 'A spring'], a: 0, why: { s: '用磁力浮起來。', f: '磁浮列車利用同極相斥或吸引讓車身浮起。', en: 'A maglev train uses the repulsion or attraction between like or unlike poles to lift the train off the track.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '電磁鐵一直通電會?', f: '電磁鐵長時間通電,線圈可能會?' , en: 'What happens if an electromagnet stays powered for a long time?' }, o: ['發熱', '結冰', '變重', '變輕'], oen: ['It heats up', 'It freezes', 'It gets heavier', 'It gets lighter'], a: 0, why: { s: '會發熱,不要一直通電。', f: '電流通過導線會產生熱,實驗時要間歇通電。', en: 'Current flowing through a wire generates heat, so during experiments you should only power it in short bursts.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '電池用久了,電磁鐵磁力?', f: '電池電力快用完時,電磁鐵的磁力會?' , en: 'As a battery wears down, an electromagnet\'s pull?' }, o: ['變弱', '變強', '不變', '反向'], oen: ['Gets weaker', 'Gets stronger', 'Stays the same', 'Reverses'], a: 0, why: { s: '電變小磁力變弱。', f: '電流變小,磁力跟著變弱。', en: 'As the current gets smaller, the magnetic force gets weaker along with it.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '哪一個是磁鐵的應用?', f: '下列哪一項是磁鐵在生活中的應用?' , en: 'Which of these is an application of magnets?' }, o: ['冰箱門條', '蠟燭', '雨傘', '木梯'], oen: ['The magnetic strip on a fridge door', 'A candle', 'An umbrella', 'A wooden ladder'], a: 0, why: { s: '冰箱門有磁條。', f: '冰箱門的磁條能把門吸緊。', en: 'The magnetic strip on a fridge door seals the door shut.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '鐵粉撒在磁鐵旁會?', f: '把鐵粉撒在磁鐵周圍的紙上,鐵粉會?' , en: 'What happens if you sprinkle iron filings near a magnet?' }, o: ['排成線條', '不動', '融化', '變銅'], oen: ['They arrange into lines', 'They don\'t move', 'They melt', 'They turn into copper'], a: 0, why: { s: '排出磁力線。', f: '鐵粉會沿著磁場排列,顯示磁力線。', en: 'Iron filings line up along the magnetic field, revealing the field lines.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '磁鐵隔著紙能不能吸迴紋針?', f: '磁鐵隔著一張紙還能吸住迴紋針嗎?' , en: 'Can a magnet pick up a paper clip through a sheet of paper?' }, o: ['可以', '不可以', '要看紙的顏色', '只有下雨天可以'], oen: ['Yes', 'No', 'It depends on the paper\'s colour', 'Only on rainy days'], a: 0, why: { s: '磁力可以穿過紙。', f: '磁力能穿透紙、塑膠等非磁性材料。', en: 'Magnetic force can pass through non-magnetic materials like paper and plastic.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '磁鐵掉到地上敲太多次會?', f: '磁鐵常常摔或敲打,磁力會?' , en: 'What happens if a magnet gets dropped or knocked around a lot?' }, o: ['變弱', '變強', '不變', '變成電'], oen: ['It weakens', 'It strengthens', 'No change', 'It turns into electricity'], a: 0, why: { s: '摔會失去磁性。', f: '撞擊、高溫都會讓磁鐵磁力減弱。', en: 'Impact and high heat both weaken a magnet\'s strength.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '電磁鐵線圈用什麼材料?', f: '製作電磁鐵的線圈通常用?' , en: 'What material is used for an electromagnet\'s coil?' }, o: ['漆包銅線', '棉線', '塑膠繩', '鐵絲'], oen: ['Enamelled copper wire', 'Cotton thread', 'Plastic rope', 'Iron wire'], a: 0, why: { s: '用漆包線。', f: '銅導電好,外層漆絕緣,適合繞線圈。', en: 'Copper conducts well, and the enamel coating insulates it — good for winding a coil.' } },
    { cr: '6a4', engine: 'quiz', sec: 20, q: { s: '哪一個實驗證明電流有磁效應?', f: '下列哪一個實驗可證明「電流會產生磁場」?' , en: 'Which experiment proves that current has a magnetic effect?' }, o: ['通電導線讓指南針偏轉', '冰塊融化', '鹽溶在水裡', '燈泡發光'], oen: ['A powered wire deflects a compass needle', 'Ice melting', 'Salt dissolving in water', 'A light bulb glowing'], a: 0, why: { s: '通電讓磁針偏轉。', f: '奧斯特發現通電導線能使磁針偏轉。', en: 'Oersted discovered that a current-carrying wire could deflect a compass needle.' } },
    /* ★ v1.9.7(老師裁定丁)二・新分類題組「磁鐵吸得住 vs 吸不住」10 題(六上四單元;拖曳到籃子;每題自帶 bins) */
    { cr: '6a4', t: '鐵釘', ten: 'Iron nail', b: 'yes', bins: _B_MAGNET, why: { s: '鐵釘是鐵做的,磁鐵一靠近就吸住。', f: '磁鐵能吸引鐵、鈷、鎳等磁性材料,鐵釘含鐵所以吸得住。', en: 'Iron nails are made of iron, so they stick to a magnet as soon as it gets close. Magnets attract magnetic materials like iron, cobalt and nickel.' } },
    { cr: '6a4', t: '迴紋針', ten: 'Paper clip', b: 'yes', bins: _B_MAGNET, why: { s: '迴紋針是鐵絲,吸得住。', f: '迴紋針由鋼絲(含鐵)製成,是實驗中測試磁力最常用的材料。', en: 'Paper clips are made of steel wire (which contains iron), so they stick — they\'re the most common test material for magnetic force experiments.' } },
    { cr: '6a4', t: '鋼棉', ten: 'Steel wool', b: 'yes', bins: _B_MAGNET, why: { s: '鋼棉是細細的鐵絲,吸得住。', f: '鋼棉是鋼(含鐵)刷成的細絲,會被磁鐵吸引,也會生鏽。', en: 'Steel wool is fine strands of steel (which contains iron) — it\'s attracted to magnets, and it also rusts.' } },
    { cr: '6a4', t: '鐵罐', ten: 'Steel can', b: 'yes', bins: _B_MAGNET, pic: 'recycle_tin_can', why: { s: '鐵罐含鐵,磁鐵吸得住。', f: '回收場用電磁鐵把鐵罐從一堆垃圾裡吸出來分類,就是利用這個性質。', en: 'Steel cans contain iron, so a magnet sticks to them. Recycling facilities use electromagnets to pull steel cans out of a pile of trash — that\'s exactly this property in action.' } },
    { cr: '6a4', t: '鐵剪刀', ten: 'Steel scissors', b: 'yes', bins: _B_MAGNET, why: { s: '剪刀的刀片是鋼,吸得住。', f: '剪刀刀片是鋼製(含鐵),所以磁鐵能吸住。', en: 'Scissor blades are made of steel (which contains iron), so a magnet can pick them up.' } },
    { cr: '6a4', t: '鋁罐', ten: 'Aluminium can', b: 'no', bins: _B_MAGNET, pic: 'recycle_soda_can', why: { s: '鋁罐是金屬,但磁鐵吸不住。', f: '鋁不是磁性材料,所以回收場用磁鐵吸走鐵罐後,剩下的鋁罐要另外分。', en: 'Aluminium cans are metal, but a magnet won\'t stick to them. Aluminium isn\'t a magnetic material, so after a recycling facility pulls out the steel cans with a magnet, the remaining aluminium cans have to be sorted separately.' } },
    { cr: '6a4', t: '銅線', ten: 'Copper wire', b: 'no', bins: _B_MAGNET, why: { s: '銅是金屬,但不會被磁鐵吸。', f: '銅不是磁性材料;電線用銅是因為導電好,不是因為會被吸。', en: 'Copper is a metal, but it\'s not attracted to magnets. Wires are made of copper because it conducts electricity well — not because it\'s magnetic.' } },
    { cr: '6a4', t: '塑膠尺', ten: 'Plastic ruler', b: 'no', bins: _B_MAGNET, why: { s: '塑膠不是金屬,當然吸不住。', f: '磁鐵只吸磁性材料,塑膠完全不受磁力影響。', en: 'Plastic isn\'t a metal, so of course a magnet won\'t stick to it. Magnets only attract magnetic materials — plastic is completely unaffected.' } },
    { cr: '6a4', t: '玻璃杯', ten: 'Glass cup', b: 'no', bins: _B_MAGNET, why: { s: '玻璃不會被磁鐵吸。', f: '玻璃是非金屬,不含鐵,磁鐵吸不住。', en: 'Glass isn\'t attracted to magnets. It\'s a non-metal that contains no iron, so a magnet can\'t pick it up.' } },
    { cr: '6a4', t: '木筷子', ten: 'Wooden chopstick', b: 'no', bins: _B_MAGNET, why: { s: '木頭不會被磁鐵吸。', f: '木頭是非金屬材料,不受磁鐵吸引。', en: 'Wood isn\'t attracted to magnets. It\'s a non-metal material and unaffected by magnetic force.' } }
  ]
},

/* ══ 11 ══ 貓空製茶工坊 ════════════════════════ 社會·在地產業 ══ */
{
  id: 'teaorder',
  tag: '跨領域', tagEn: 'Cross-subject',   /* ★ v1.10.4 老師:關卡卡片左上角科目小標籤 */
  icon: '🍃',
  color: '#7fd8a0',
  subject: '跨領域 · 先後順序', subjectEn: 'Cross-subject · Sequence',   /* ★ v1.9.8 老師:改為真正的順序題(原「社會 · 在地產業」) */
  name: { s: '排排站小達人', f: '順序排排站', en: 'Put in Order' },   /* ★ v1.10.1 老師:名稱貼近關卡內容(原 f「貓空製茶排排站」);★ v1.7.0 老師:關卡名稱重新設計得更活潑(原 s「貓空製茶工坊」f「貓空製茶工坊」) */
  diff: 3,
  skills: ['順序概念', '閱讀理解'], skillsEn: ['Sequence', 'Reading'],
  thumb: '貓空茶園(精美版).png',
  bgm: 'bgm-battle-05',   /* ★ v1.30.0 老師需求:15 款各換不同戰鬥曲,依文化適宜性挑選—跨領域先後順序(急救/生活技能,取材貓空製茶)配戰鬥05(原 bgm-adv-scene) */   /* ★ v1.3.0 遊戲中 BGM(index.html 的 <audio id>,沿用主程式既有曲) */
  amb: '茶葉飛舞.gif',   /* ★ v1.3.0 題卡橫幅上的環境動態 GIF(沿用主程式素材,已驗 200) */
  story: {
    s: '每件事都有先後順序,把卡片排對吧!',   /* ★ v1.10.1 老師:說明貼近關卡內容(原「茶師傅要考考你:茶葉是怎麼做出來的?」) */
    f: '滅火器怎麼用、燙傷怎麼處理、火車站由北到南、節日誰先誰後……生活、自然、歷史、地理裡的每件事都有先後順序。把打亂的卡片排回正確的順序吧!',   /* ★ v1.10.1(原「貓空的老茶師傅正在教你做鐵觀音。製茶的每一步都有先後,順序錯了茶就毀了 —— 把卡片排成正確的順序吧。」) */
    en: 'Everything has an order. Put the cards in the right order!'   /* ★ v1.11.0 英文版 */
  },
  goal: {
    s: '把做事的步驟、發生的先後排對順序。',   /* ★ v1.9.8(原「把事情排成正確的先後順序。」) */
    f: '練習「先做什麼、再做什麼」:急救安全步驟、生活技能流程、自然現象與生物成長、歷史事件、節日與路線的先後順序,建立流程與時序概念。',   /* ★ v1.9.8(原「認識台灣在地產業與自然現象的先後順序,建立「流程」與「時序」的概念。」) */
    en: 'Put steps and events in the right order.'   /* ★ v1.11.0 英文版 */
  },
  how: {
    s: '照順序點下面的卡片,排滿了就按確認。',
    f: '下方會出現打亂的卡片,依照你認為正確的順序一張一張點選,填滿上方格子後按「就是這個順序」。點錯可以按「收回一張」。',
    en: 'Tap the cards in order. When all slots are full, tap confirm.'   /* ★ v1.11.0 英文版 */
  },
  engine: 'order',
  /* gen: 'order', */   /* ★ v1.9.8 老師:比大小不是順序題 ⇒ 停用即時生成器(原 ★ v1.9.0 每局即時生成 20 組數字/單位/時間排序(MG_GEN.order)與原題合併後抽 pick) */
  pick: 15,   /* ★ v1.29.0 戰鬥模式:每回合排對=1 命中,每局抽 15 回合(原 pick:6) ｜ ★ v1.9.8 手寫順序題擴充到 100+ 組,每局抽 6(原 ★ v1.7.0 pick:5) */
  time: 30,   /* ★ v1.29.0 戰鬥模式:回合數增加,每回合 45→30 秒 */
  rounds: [
    /* ★ v1.9.0 第 3 批:以下 30 組手寫序列(無圖);另有 MG_GEN.order 每局即時生成 20 組數字/單位/時間序列 */
    { q: { s: '青蛙是怎麼長大的?', f: '把青蛙的生長階段排出正確順序。' , en: 'How does a frog grow up?' }, seq: ['卵', '蝌蚪', '長出後腳', '長出前腳', '青蛙'], seqen: ['Egg', 'Tadpole', 'Grows hind legs', 'Grows front legs', 'Frog'],
      why: { s: '從卵到蝌蚪,先長後腳再長前腳。', f: '青蛙的變態:卵→蝌蚪(有尾用鰓)→先長後腳→再長前腳、尾巴縮短→成蛙用肺呼吸。', en: 'A frog\'s metamorphosis: egg → tadpole (has a tail, breathes with gills) → grows hind legs first → then front legs, tail shortens → adult frog breathes with lungs.' } },
    { q: { s: '水循環怎麼轉?', f: '把水循環的過程排出順序。' , en: 'How does the water cycle work?' }, seq: ['太陽曬海水', '水蒸氣上升', '變成雲', '下雨', '流回大海'], seqen: ['Sun heats seawater', 'Water vapour rises', 'Turns into clouds', 'Rain falls', 'Flows back to the sea'],
      why: { s: '曬→升→雲→雨→回海。', f: '蒸發→上升遇冷凝結成雲→降水→地表逕流回到海洋,不斷循環。', en: 'Evaporation → rises and cools into clouds → precipitation → surface runoff flows back to the ocean, cycling endlessly.' } },
    { q: { s: '月亮的圓缺怎麼變?', f: '把月相從新月開始排出順序。' , en: 'How does the moon\'s shape change?' }, seq: ['新月', '上弦月', '滿月', '下弦月'], seqen: ['New moon', 'First quarter', 'Full moon', 'Last quarter'],
      why: { s: '從看不見到圓再到半圓。', f: '月相週期約 29.5 天:新月→眉月→上弦月→滿月→下弦月→殘月→新月。', en: 'The lunar cycle is about 29.5 days: new moon → crescent → first quarter → full moon → last quarter → old crescent → new moon.' } },
    { q: { s: '種菜要怎麼做?', f: '把種菜的步驟排出正確順序。' , en: 'What are the steps to grow vegetables?' }, seq: ['翻土', '播種', '澆水', '發芽', '採收'], seqen: ['Till the soil', 'Sow seeds', 'Water', 'Sprout', 'Harvest'],
      why: { s: '先鬆土再種。', f: '翻土讓土壤鬆軟透氣,播種後澆水保濕,發芽長大後才能採收。', en: 'Tilling loosens the soil for air; after sowing, water to keep it moist; once it sprouts and grows, you can harvest.' } },
    { q: { s: '颱風來了怎麼辦?', f: '把颱風來臨前後的正確順序排出來。' , en: 'What should you do when a typhoon is coming?' }, seq: ['看氣象預報', '關窗儲水', '待在家裡', '颱風過後檢查環境'], seqen: ['Check the weather forecast', 'Close windows and store water', 'Stay home', 'Check the surroundings after the typhoon'],
      why: { s: '先看預報、準備,再待在家。', f: '防颱順序:注意預報→做好準備→颱風期間不外出→過後注意掉落物和積水。', en: 'Typhoon prep order: watch the forecast → get ready → stay indoors during the typhoon → check for fallen debris and flooding afterward.' } },
    { q: { s: '蝴蝶的一生?', f: '把蝴蝶的生活史排出順序。' , en: 'What is a butterfly\'s life cycle?' }, seq: ['卵', '幼蟲', '蛹', '成蟲'], seqen: ['Egg', 'Larva', 'Pupa', 'Adult'],
      why: { s: '卵變毛毛蟲再變蛹最後變蝴蝶。', f: '蝴蝶是完全變態昆蟲:卵→幼蟲(毛毛蟲)→蛹→成蟲。', en: 'Butterflies undergo complete metamorphosis: egg → larva (caterpillar) → pupa → adult.' } },
    { q: { s: '一天的時間怎麼排?', f: '把一天的時段依先後排出來。' , en: 'How is a day divided into periods?' }, seq: ['清晨', '上午', '中午', '下午', '傍晚', '晚上'], seqen: ['Early morning', 'Morning', 'Noon', 'Afternoon', 'Evening', 'Night'],
      why: { s: '太陽出來到太陽下山。', f: '清晨日出→上午→中午太陽最高→下午→傍晚日落→晚上。', en: 'From sunrise to sunset: early morning → morning → noon (sun highest) → afternoon → evening (sunset) → night.' } },
    /* ★ v1.9.8 老師:「標題是排順序,內容都在比大小」⇒ 以下 5 組比大小題停用(保留不刪)
    { q: { s: '從小到大的動物?', f: '把這些動物依體型從小排到大。' }, seq: ['螞蟻', '麻雀', '貓', '梅花鹿', '台灣黑熊'],
      why: { s: '螞蟻最小,黑熊最大。', f: '螞蟻約 0.5 公分、麻雀 14 公分、貓 50 公分、梅花鹿 1 公尺多、黑熊可達 1.7 公尺。' } },
    { q: { s: '時間單位從短到長?', f: '把時間單位由短到長排列。' }, seq: ['秒', '分', '小時', '天', '星期', '月'],
      why: { s: '60 秒=1 分,60 分=1 小時。', f: '秒→分→時→日→週→月→年,每個單位都比前一個長。' } },
    { q: { s: '重量單位從輕到重?', f: '把重量單位由輕到重排列。' }, seq: ['公克', '兩', '台斤', '公斤', '公噸'],
      why: { s: '1 兩=37.5 公克,1 公噸=1000 公斤。', f: '公克 < 兩(37.5 g)< 台斤(600 g)< 公斤(1000 g)< 公噸(1000 kg)。' } },
    { q: { s: '數字從小到大?', f: '把這些數字由小到大排列。' }, seq: ['0.5', '1', '1.5', '2', '10'],
      why: { s: '0.5 是一半,最小。', f: '0.5 < 1 < 1.5 < 2 < 10。' } },
    { q: { s: '分數從小到大?', f: '把這些分數由小到大排列。' }, seq: ['1/4', '1/2', '3/4', '1'],
      why: { s: '四分之一最小,1 最大。', f: '同樣切成四份:1/4 < 2/4(=1/2)< 3/4 < 4/4(=1)。' } },
    ★ v1.9.8 停用區結束 */
    { q: { s: '洗手的步驟?', f: '把正確洗手的步驟排出來。' , en: 'What are the steps for washing your hands?' }, seq: ['開水龍頭沖濕', '抹肥皂搓 20 秒', '沖乾淨', '關水龍頭', '擦乾'], seqen: ['Turn on the tap and wet your hands', 'Lather soap and scrub for 20 seconds', 'Rinse clean', 'Turn off the tap', 'Dry your hands'],
      why: { s: '濕、搓、沖、關、擦。', f: '正確洗手五步驟:濕、搓、沖、捧、擦,搓洗至少 20 秒。', en: 'The correct handwashing steps: wet, lather, rinse, turn off, dry — scrub for at least 20 seconds.' } },
    { q: { s: '地震來了怎麼做?', f: '把地震時的正確動作排出順序。' , en: 'What should you do during an earthquake?' }, seq: ['趴下', '掩護躲桌下', '穩住抓桌腳', '搖晃停止再離開'], seqen: ['Drop', 'Take cover under a desk', 'Hold on to a desk leg', 'Leave once the shaking stops'],
      why: { s: '趴下、掩護、穩住。', f: '地震三步驟「趴下、掩護、穩住」,等搖晃停止再往空曠處避難。', en: 'The three earthquake steps are \'drop, cover, hold on\' — wait until the shaking stops before heading somewhere open.' } },
    { q: { s: '台灣的四大城市由北到南?', f: '把這些城市依地理位置由北到南排列。' , en: 'Taiwan\'s four major cities from north to south?' }, seq: ['基隆', '台北', '台中', '高雄'], seqen: ['Keelung', 'Taipei', 'Taichung', 'Kaohsiung'],
      why: { s: '基隆最北,高雄最南。', f: '基隆在最北端,往南依序是台北、台中,高雄在南部。', en: 'Keelung is farthest north, followed south by Taipei, then Taichung, with Kaohsiung in the south.' } },
    { q: { s: '台灣的縣市由北到南?', f: '把這些縣市依位置由北到南排列。' , en: 'Taiwan\'s counties and cities from north to south?' }, seq: ['新竹', '苗栗', '彰化', '嘉義', '屏東'], seqen: ['Hsinchu', 'Miaoli', 'Changhua', 'Chiayi', 'Pingtung'],
      why: { s: '新竹在北,屏東在南。', f: '沿西部由北往南:新竹→苗栗→(台中)→彰化→(雲林)→嘉義→(台南、高雄)→屏東。', en: 'Hsinchu is in the north, Pingtung in the south.' } },
    { q: { s: '貓空的一天怎麼玩?', f: '把貓空一日遊的行程依時間排出來。' , en: 'How do you spend a day at Maokong?' }, seq: ['搭纜車上山', '參觀指南宮', '茶園散步', '喝茶吃晚餐', '搭纜車下山'], seqen: ['Ride the gondola up', 'Visit Zhinan Temple', 'Walk through the tea gardens', 'Have tea and dinner', 'Ride the gondola down'],
      why: { s: '早上上山,晚上下山。', f: '貓空纜車早上開始營運,參觀指南宮、走茶園步道,傍晚到茶館看夜景再下山。', en: 'Take the gondola up in the morning, visit Zhinan Temple, walk the tea garden trails, enjoy tea and the evening view at a teahouse, then ride down.' } },
    { q: { s: '泡麵的步驟?', f: '把泡泡麵的步驟排出來。' , en: 'What are the steps for making instant noodles?' }, seq: ['燒開水', '打開麵碗放調味料', '倒入熱水', '蓋上等 3 分鐘', '攪拌開動'], seqen: ['Boil water', 'Open the cup and add seasoning', 'Pour in hot water', 'Cover and wait 3 minutes', 'Stir and eat'],
      why: { s: '先燒水,最後才吃。', f: '要先有熱水,倒入後蓋上悶 3 分鐘讓麵軟化。', en: 'You need hot water first; after pouring it in, cover and let it sit for 3 minutes so the noodles soften.' } },
    { q: { s: '一年的月份?', f: '把這些月份由早到晚排列。' , en: 'The months of the year?' }, seq: ['一月', '四月', '七月', '十月', '十二月'], seqen: ['January', 'April', 'July', 'October', 'December'],
      why: { s: '一月最早,十二月最晚。', f: '一年從一月開始到十二月結束。', en: 'The year starts in January and ends in December.' } },
    { q: { s: '台灣的節日順序?', f: '把台灣一年中的節日依時間排列。' , en: 'The order of Taiwanese festivals?' }, seq: ['春節', '清明節', '端午節', '中秋節', '聖誕節'], seqen: ['Lunar New Year', 'Tomb Sweeping Day', 'Dragon Boat Festival', 'Mid-Autumn Festival', 'Christmas'],
      why: { s: '過年在最前面。', f: '春節(農曆一月)→清明(四月初)→端午(農曆五月)→中秋(農曆八月)→聖誕(十二月)。', en: 'Lunar New Year (lunar January) → Tomb Sweeping Day (early April) → Dragon Boat Festival (lunar May) → Mid-Autumn Festival (lunar August) → Christmas (December).' } },
    { q: { s: '太陽系由內到外?', f: '把這些行星依離太陽由近到遠排列。' , en: 'The solar system from inside out?' }, seq: ['水星', '金星', '地球', '火星', '木星'], seqen: ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter'],
      why: { s: '水金地火木。', f: '太陽系八大行星:水星、金星、地球、火星、木星、土星、天王星、海王星。', en: 'The eight planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.' } },
    /* ★ v1.9.8 停用(比大小)
    { q: { s: '從冷到熱的水?', f: '把水依溫度由低到高排列。' }, seq: ['冰塊 0 度', '冷水 10 度', '溫水 40 度', '熱水 80 度', '沸水 100 度'],
      why: { s: '0 度最冷,100 度沸騰。', f: '水在 0°C 結冰、100°C 沸騰,人的洗澡水約 40°C。' } },
    */
    { q: { s: '植物的部位由下到上?', f: '把植物的部位從地下往上排列。' , en: 'Plant parts from bottom to top?' }, seq: ['根', '莖', '葉', '花', '果實'], seqen: ['Root', 'Stem', 'Leaf', 'Flower', 'Fruit'],
      why: { s: '根在土裡,果實在最上面開花後才有。', f: '根吸水、莖運輸、葉行光合作用、開花後結果。', en: 'The root absorbs water, the stem transports it, the leaves photosynthesise, and after flowering comes fruit.' } },
    { q: { s: '台灣的歷史時期?', f: '把台灣的歷史時期依先後排列。' , en: 'Taiwan\'s historical periods?' }, seq: ['原住民時期', '荷蘭時期', '鄭氏時期', '清朝時期', '日治時期', '民國'], seqen: ['Indigenous period', 'Dutch period', 'Zheng era', 'Qing dynasty', 'Japanese colonial era', 'Republic era'],
      why: { s: '荷蘭→鄭成功→清朝→日本→現在。', f: '原住民最早,1624 荷蘭來,1662 鄭成功,1683 清朝,1895 日治,1945 民國。', en: 'Indigenous peoples were here first; the Dutch arrived in 1624, Koxinga in 1662, the Qing in 1683, Japan in 1895, and the present era began in 1945.' } },
    /* ★ v1.9.8 停用(比大小)
    { q: { s: '長度由短到長?', f: '把這些長度由短到長排列。' }, seq: ['一根手指', '一本書', '一張桌子', '一間教室', '一座操場'],
      why: { s: '手指最短,操場最長。', f: '手指約 7 公分、書 25 公分、桌子 1 公尺、教室 8 公尺、操場 200 公尺。' } },
    */
    { q: { s: '搭纜車的步驟?', f: '把搭乘貓空纜車的步驟排出來。' , en: 'What are the steps to ride the gondola?' }, seq: ['買票', '排隊', '刷卡進站', '上車坐好', '到站下車'], seqen: ['Buy a ticket', 'Line up', 'Tap in at the gate', 'Sit down on board', 'Get off at your stop'],
      why: { s: '買票、排隊、進站、上車、下車。', f: '搭纜車先購票或刷悠遊卡,依序排隊,車廂停穩後上車,到站再下車。', en: 'Buy a ticket or tap your card, line up in order, board once the cabin stops, and get off at your destination.' } },
    /* ★ v1.9.8 停用(比大小)
    { q: { s: '海拔由低到高?', f: '把這些地方依海拔由低到高排列。' }, seq: ['台北盆地', '貓空', '陽明山', '合歡山', '玉山'],
      why: { s: '台北最低,玉山最高。', f: '台北盆地約 10 公尺、貓空 300 公尺、陽明山七星山 1120 公尺、合歡山 3400 公尺、玉山 3952 公尺。' } },
    */
    { q: { s: '回收紙變成新紙的過程?', f: '把紙回收再製的過程排出順序。' , en: 'How does recycled paper become new paper?' }, seq: ['回收舊紙', '打成紙漿', '去除雜質', '抄成紙張', '裁切包裝'], seqen: ['Collect old paper', 'Pulp it', 'Remove impurities', 'Form it into sheets', 'Cut and package'],
      why: { s: '舊紙變漿再變新紙。', f: '回收紙泡水打成漿,過濾墨水雜質後重新抄紙、乾燥、裁切。', en: 'Old paper is soaked and pulped, filtered to remove ink and impurities, then formed into new sheets, dried, and cut.' } },
    { q: { s: '一週的日子?', f: '把一週的日子依順序排列。' , en: 'The days of the week?' }, seq: ['星期一', '星期二', '星期三', '星期四', '星期五'], seqen: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      why: { s: '一到五上學日。', f: '一週七天從星期一開始,星期六、日是週末。', en: 'The week has seven days starting Monday; Saturday and Sunday are the weekend.' } },
    { q: { s: '垃圾分類的順序?', f: '把丟垃圾前該做的事排出順序。' , en: 'What\'s the order for sorting trash for recycling?' }, seq: ['分辨材質', '沖洗乾淨', '壓扁', '投入正確的桶子'], seqen: ['Identify the material', 'Rinse it clean', 'Flatten it', 'Put it in the right bin'],
      why: { s: '先看是什麼,再洗、壓、丟。', f: '先判斷材質,清洗避免污染,壓扁省空間,再放進正確的回收桶。', en: 'First figure out the material, wash it to avoid contamination, flatten it to save space, then put it in the correct bin.' } },
    { q: { s: '製茶的順序是什麼?', f: '把烏龍茶的製作流程排出正確順序。' , en: 'What is the order for making tea?' },
      seq: ['採茶菁', '日光萎凋', '室內靜置', '殺菁', '揉捻', '乾燥'], seqen: ['Pick the tea leaves', 'Sun-wither them', 'Rest indoors', 'Fix (heat to stop fermentation)', 'Roll', 'Dry'],
        pic: ['teaorder_t01.webp', 'teaorder_t02.webp', 'teaorder_t03.webp', 'teaorder_t04.webp', 'teaorder_t05.webp', 'teaorder_t06.webp'],
      why: { s: '摘下來→曬→放著→炒熟→揉→烘乾。',
             f: '烏龍茶屬部分發酵茶:萎凋與靜置讓茶葉緩慢發酵產生香氣,殺菁用高溫停止發酵固定風味,揉捻塑形並讓茶汁附著,最後乾燥才能長期保存。', en: 'Oolong tea is partially fermented: withering and resting let the leaves slowly ferment and develop aroma; fixing with high heat locks in the flavour; rolling shapes the leaves and coats them in tea juice; drying preserves them for the long term.' } },
    { q: { s: '一天當中太陽的位置怎麼走?', f: '把太陽一天的位置依時間排序。' , en: 'How does the sun\'s position change during the day?' },
      seq: ['東方地平線', '東南方天空', '正上方最高', '西南方天空', '西方落下'], seqen: ['Eastern horizon', 'Southeast sky', 'Directly overhead', 'Southwest sky', 'Sets in the west'],
        pic: ['teaorder_t07.webp', 'teaorder_t08.webp', 'teaorder_t09.webp', 'teaorder_t10.webp', 'teaorder_t11.webp'],
      why: { s: '太陽從東邊出來,中午最高,西邊下山。',
             f: '地球由西向東自轉,故太陽視運動由東向西。正午時太陽仰角最高、影子最短,這也是古人立竿測影定時的原理。', en: 'Earth rotates west to east, so the sun appears to move east to west. At noon the sun is highest and shadows are shortest.' } },
    { q: { s: '水從山上到大海會經過哪裡?', f: '把指南溪的水流路徑由上游排到下游。' , en: 'What does water pass through on its way from the mountains to the sea?' },
      seq: ['指南溪上游', '景美溪', '新店溪', '淡水河', '台灣海峽'], seqen: ['Upper Zhinan Creek', 'Jingmei Creek', 'Xindian River', 'Danshui River', 'Taiwan Strait'],
        pic: ['teaorder_t12.webp', 'teaorder_t13.webp', 'teaorder_t14', 'teaorder_t15', 'teaorder_t16'],
      why: { s: '小溪流進大河,大河流進海。',
             f: '指南溪是景美溪支流,景美溪匯入新店溪,新店溪與大漢溪在江子翠匯合成淡水河,最後於淡水出海。這是木柵地區完整的水系脈絡。', en: 'Zhinan Creek is a tributary of Jingmei Creek, which joins the Xindian River; the Xindian and Dahan Rivers merge into the Danshui River, which flows out to sea.' } },
    { q: { s: '種一棵樹要先做什麼?', f: '把植物從種子到結果的順序排出來。' , en: 'What comes first when planting a tree?' },
      seq: ['種子', '發芽', '長出葉子', '開花', '結果'], seqen: ['Seed', 'Sprout', 'Grows leaves', 'Flowers', 'Bears fruit'],
        pic: ['teaorder_t17', 'teaorder_t18', 'teaorder_t19', 'teaorder_t20', 'teaorder_t21'],
      why: { s: '種子先發芽,長大才會開花結果。',
             f: '這是被子植物的生活史。開花後經授粉與受精,子房發育成果實、胚珠發育成種子,完成一個世代循環。', en: 'This is the life cycle of a flowering plant. After pollination and fertilisation, the ovary develops into fruit and the ovule becomes a seed.' } },
    { q: { s: '一年的季節怎麼排?', f: '把台灣一年的節氣依時間先後排序。' , en: 'How do the seasons of the year go?' },
      seq: ['立春', '清明', '夏至', '中秋', '冬至'], seqen: ['Start of Spring', 'Tomb Sweeping', 'Summer Solstice', 'Mid-Autumn', 'Winter Solstice'],
        pic: ['teaorder_t22', 'teaorder_t23', 'teaorder_t24', 'teaorder_t25', 'teaorder_t26'],
      why: { s: '春天→清明→夏天→中秋→冬天。',
             f: '二十四節氣依太陽在黃道上的位置劃分。夏至白晝最長、冬至白晝最短,清明在春季、中秋在秋季,是台灣重要的民俗節日。', en: 'The solar terms are divided by the sun\'s position on the ecliptic. Summer Solstice has the longest day, Winter Solstice the shortest.' } },
    { q: { s: "植物是怎麼長大的?", f: "把植物的生長過程排出正確順序。" , en: 'How does a plant grow up?' },
      seq: ["播種", "發芽", "長出葉子", "開花", "結果"], seqen: ['Sow the seed', 'Sprout', 'Grows leaves', 'Flowers', 'Bears fruit'],
      why: { s: "種子→芽→葉→花→果。", f: "種子吸水後發芽,長出葉子行光合作用,再開花、結果、產生新的種子。", en: 'Seed → sprout → leaf → flower → fruit. After absorbing water the seed sprouts, leaves grow for photosynthesis, then it flowers and fruits, producing new seeds.' } },
    { q: { s: "蝴蝶是怎麼變成的?", f: "把蝴蝶的一生排出正確順序。" , en: 'How does a butterfly form?' },
      seq: ["卵", "毛毛蟲", "蛹", "蝴蝶"], seqen: ['Egg', 'Caterpillar', 'Pupa', 'Butterfly'],
      why: { s: "卵→毛毛蟲→蛹→蝴蝶。", f: "蝴蝶是完全變態的昆蟲:卵孵出幼蟲(毛毛蟲),吃飽後結蛹,最後羽化成蝴蝶。", en: 'Butterflies are complete-metamorphosis insects: the egg hatches into a larva (caterpillar), which pupates, and finally emerges as a butterfly.' } },
    { q: { s: "一天的作息怎麼排?", f: "把小學生一天的作息依時間排序。" , en: 'How does a student\'s day go?' },
      seq: ["起床刷牙", "到學校上課", "吃午餐", "放學回家", "洗澡睡覺"], seqen: ['Wake up and brush teeth', 'Go to school', 'Eat lunch', 'Go home after school', 'Bathe and go to bed'],
      why: { s: "早上到晚上。", f: "規律的作息從早上起床開始,到晚上洗澡睡覺結束。", en: 'A regular routine starts with waking up in the morning and ends with bathing and sleeping at night.' } },
    { q: { s: "水加熱會怎麼變?", f: "把水在加熱過程中的三態變化依序排列。" , en: 'How does water change when heated?' },
      seq: ["冰塊", "冰水", "溫水", "熱水", "水蒸氣"], seqen: ['Ice', 'Ice water', 'Warm water', 'Hot water', 'Water vapour'],
      why: { s: "冰→水→水蒸氣。", f: "冰(固體)吸熱融化成水(液體),繼續加熱到 100°C 沸騰成水蒸氣(氣體)。", en: 'Ice (solid) absorbs heat and melts into water (liquid); heating further to 100°C makes it boil into water vapour (gas).' } },
    /* ★ v1.9.8 停用(比大小)
    { q: { s: "錢幣從小排到大!", f: "把新台幣的錢幣與鈔票由面額小排到大。" },
      seq: ["1 元", "5 元", "10 元", "50 元", "100 元", "500 元"],
      why: { s: "1→5→10→50→100→500。", f: "硬幣有 1、5、10、50 元,鈔票從 100 元起;排錢要看數字大小。" } },
    */
    { q: { s: "一年的四季怎麼輪?", f: "從春天開始,把四季依序排列。" , en: 'How do the four seasons cycle?' },
      seq: ["春天", "夏天", "秋天", "冬天"], seqen: ['Spring', 'Summer', 'Autumn', 'Winter'],
      why: { s: "春夏秋冬。", f: "台灣春天約 3~5 月、夏天 6~8 月、秋天 9~11 月、冬天 12~2 月。", en: 'In Taiwan, spring runs roughly March to May, summer June to August, autumn September to November, and winter December to February.' } },
    /* ★ v1.9.8 停用(比大小)
    { q: { s: "長度單位從小排到大!", f: "把長度單位由小到大排列。" },
      seq: ["公釐", "公分", "公尺", "公里"],
      why: { s: "公釐<公分<公尺<公里。", f: "10 公釐 = 1 公分、100 公分 = 1 公尺、1000 公尺 = 1 公里。" } },
    */
    { q: { s: "怎麼用電鍋煮飯?", f: "把用電鍋煮飯的步驟排出正確順序。" , en: 'How do you cook rice in a rice cooker?' },
      seq: ["洗米", "加水", "按下開關", "燜 10 分鐘", "盛飯"], seqen: ['Wash the rice', 'Add water', 'Press the switch', 'Let it steam for 10 minutes', 'Serve'],
      why: { s: "洗→加水→煮→燜→盛。", f: "米洗乾淨後加適量水,按下開關煮熟,跳起後燜一下讓飯更好吃,再盛起來。", en: 'Wash the rice, add the right amount of water, cook it, then let it steam a bit longer for better texture before serving.' } },
    { q: { s: "貓空纜車從山下到山上的站是?", f: "把貓空纜車 4 個車站由山下往山上排序。" , en: 'What are the Maokong Gondola stations from bottom to top?' },
      seq: ["動物園站", "動物園南站", "指南宮站", "貓空站"], seqen: ['Taipei Zoo station', 'Zoo South station', 'Zhinan Temple station', 'Maokong station'],
      why: { s: "動物園→動物園南→指南宮→貓空。", f: "貓空纜車 2007 年通車,從動物園站出發,經動物園南站、指南宮站,終點是貓空站。", en: 'The Maokong Gondola opened in 2007, starting from Taipei Zoo station, through Zoo South and Zhinan Temple, ending at Maokong.' } },
    { q: { s: "台灣的歷史是怎麼走的?", f: "把台灣的歷史時期由早到晚排序。" , en: 'How did Taiwan\'s history unfold?' },
      seq: ["荷蘭統治", "清朝統治", "日本統治", "中華民國"], seqen: ['Dutch rule', 'Qing rule', 'Japanese rule', 'Republic of China'],
      why: { s: "荷蘭→清朝→日本→民國。", f: "荷蘭 1624~1662、(明鄭 1662~1683)、清朝 1683~1895、日本 1895~1945、之後是中華民國。", en: 'Dutch 1624–1662, (Zheng era 1662–1683), Qing 1683–1895, Japan 1895–1945, then the Republic of China.' } },
    { q: { s: "怎麼泡一壺好茶?", f: "把泡茶的步驟排出正確順序。" , en: 'What are the steps for brewing a good pot of tea?' },
      seq: ["燒開水", "溫壺", "放茶葉", "沖熱水", "倒出茶湯"], seqen: ['Boil water', 'Warm the pot', 'Add tea leaves', 'Pour in hot water', 'Pour out the tea'],
      why: { s: "燒水→溫壺→茶葉→沖水→倒茶。", f: "先燒水、用熱水溫壺讓壺不會吸走溫度,放入茶葉沖水,泡好後倒出茶湯品嚐。", en: 'Boil the water first, warm the pot with hot water so it doesn\'t draw away heat, add the leaves and pour in water, then pour out and enjoy.' } },
    { q: { s: "回收物要怎麼處理?", f: "把家裡做資源回收的步驤排出正確順序。" , en: 'What\'s the process for handling recyclables at home?' },
      seq: ["分類", "沖洗乾淨", "壓扁", "投入回收桶", "交給回收車"], seqen: ['Sort', 'Rinse clean', 'Flatten', 'Put in the recycling bin', 'Hand to the recycling truck'],
      why: { s: "分類→洗→壓扁→投桶→回收車。", f: "先分類再清洗、壓扁省空間,投入正確的回收桶,最後由回收車載到回收場。", en: 'Sort first, then wash and flatten to save space, put it in the right bin, and the recycling truck takes it to the facility.' } },
    /* ★ v1.9.8 老師:「改成真正的排列事物順序」⇒ 以下 64 組先後順序題(無圖;s/f 雙版 鐵律 1.232) */
    /* ── 急救與安全 ── */
    { q: { s: '滅火器怎麼用?', f: '把使用滅火器的四個步驟排出正確順序。' , en: 'How do you use a fire extinguisher?' }, seq: ['拉開安全插梢', '瞄準火源底部', '壓下握把', '左右掃射'], seqen: ['Pull the safety pin', 'Aim at the base of the fire', 'Squeeze the handle', 'Sweep side to side'],
      why: { s: '拉、瞄、壓、掃。', f: '滅火器口訣「拉瞄壓掃」:拉出插梢、瞄準火苗底部(不是火焰上方)、壓下握把、左右掃射;站在距火 2~3 公尺、背對出口的位置。', en: 'Fire extinguisher steps \'pull, aim, squeeze, sweep\': pull the pin, aim at the base of the flame (not the top), squeeze the handle, sweep side to side, standing 2–3 metres away with your back to the exit.' } },
    { q: { s: '燙傷了怎麼辦?', f: '把燙傷急救的五個步驟排出正確順序。' , en: 'What should you do for a burn injury?' }, seq: ['沖冷水 15 分鐘', '小心脫掉衣物', '泡在冷水裡', '蓋上乾淨的布', '送去看醫生'], seqen: ['Rinse with cold water for 15 minutes', 'Carefully remove clothing', 'Soak in cold water', 'Cover with a clean cloth', 'Go see a doctor'],
      why: { s: '沖、脫、泡、蓋、送。', f: '燙傷口訣「沖脫泡蓋送」:先用流動冷水沖降溫,再脫去衣物(黏住就不硬拉),泡冷水,蓋上乾淨布避免感染,最後送醫;不可以塗牙膏、醬油。', en: 'The burn first-aid steps \'rinse, remove, soak, cover, send\': rinse with cold running water first, remove clothing (don\'t force it if stuck), soak in cold water, cover with clean cloth to prevent infection, then get medical help — never apply toothpaste or soy sauce.' } },
    { q: { s: '火災時怎麼逃生?', f: '把火場逃生的步驟排出正確順序。' , en: 'How do you escape a fire?' }, seq: ['聽到警報保持鎮定', '摸門把確認不燙', '用濕毛巾掩口鼻', '壓低身體走樓梯', '到集合點報到'], seqen: ['Stay calm when you hear the alarm', 'Touch the doorknob to check it\'s not hot', 'Cover your nose and mouth with a wet towel', 'Stay low and use the stairs', 'Report to the meeting point'],
      why: { s: '不慌張、低姿勢、走樓梯不搭電梯。', f: '濃煙往上飄,壓低身體較能呼吸;門把發燙代表門外有火,不能開門;絕不搭電梯;逃出後到集合點清點人數,不再回頭拿東西。', en: 'Smoke rises, so staying low helps you breathe; a hot doorknob means fire is on the other side, so don\'t open it; never use the elevator; once outside, gather at the meeting point and don\'t go back for belongings.' } },
    { q: { s: '怎麼打 119 求救?', f: '把撥打 119 報案的步驟排出正確順序。' , en: 'How do you call 119 for help?' }, seq: ['先確認自己安全', '撥打 119', '說清楚地點', '說明發生什麼事', '不掛電話聽指示'], seqen: ['Make sure you\'re safe first', 'Dial 119', 'State the location clearly', 'Explain what happened', 'Stay on the line and follow instructions'],
      why: { s: '先保護自己,再打電話說地點。', f: '報案先講地址,萬一電話中斷消防隊也知道要去哪;接著說明狀況、有幾個人受傷,聽從接線人員指示再掛電話。', en: 'Give the address first, so the fire department knows where to go even if the call drops; then explain the situation and how many are injured, and follow the operator\'s instructions before hanging up.' } },
    { q: { s: '有人溺水了怎麼辦?', f: '把救溺的正確步驟排出順序。' , en: 'What should you do if someone is drowning?' }, seq: ['大聲呼救', '打 119 或找救生員', '伸出長竿讓他抓', '拋出救生圈', '等待救援不下水'], seqen: ['Shout loudly for help', 'Call 119 or find a lifeguard', 'Hold out a long pole for them to grab', 'Throw a life ring', 'Wait for rescue, don\'t go in yourself'],
      why: { s: '叫叫伸拋划,不要自己跳下水。', f: '救溺五步「叫叫伸拋划」:大聲叫、叫人報案、伸竿、拋浮具、划船靠近;不會游泳救人的小朋友,自己下水最危險。', en: 'The five rescue steps are \'shout, call, reach, throw, row\' — never jump in yourself if you can\'t swim well enough to help.' } },
    { q: { s: '流鼻血了怎麼辦?', f: '把流鼻血的正確處理步驟排出順序。' , en: 'What should you do for a nosebleed?' }, seq: ['坐下頭稍微往前低', '捏住鼻翼', '張口呼吸壓 10 分鐘', '冰敷鼻樑', '沒止血就看醫生'], seqen: ['Sit down and lean your head slightly forward', 'Pinch your nostrils', 'Breathe through your mouth and hold for 10 minutes', 'Ice the bridge of your nose', 'See a doctor if it doesn\'t stop'],
      why: { s: '低頭、捏鼻子、壓 10 分鐘。', f: '頭往前低可避免血流進喉嚨;捏的是鼻翼軟骨不是鼻骨,持續壓 10 分鐘不要一直放開檢查;冰敷幫助血管收縮。', en: 'Leaning forward keeps blood from running down your throat; pinch the soft cartilage, not the nose bone, and hold for a full 10 minutes without checking early; icing helps constrict blood vessels.' } },
    { q: { s: '跌倒擦傷怎麼處理?', f: '把擦傷的處理步驟排出正確順序。' , en: 'How do you treat a scrape from a fall?' }, seq: ['用清水沖掉泥沙', '用生理食鹽水清潔', '擦上藥膏', '貼 OK 繃或紗布', '每天換藥觀察'], seqen: ['Rinse off dirt with clean water', 'Clean with saline solution', 'Apply ointment', 'Cover with a bandage or gauze', 'Change the dressing daily and monitor it'],
      why: { s: '沖乾淨、消毒、擦藥、包起來。', f: '傷口先沖掉髒東西再消毒,避免細菌感染;若紅腫、化膿或發燒要就醫。', en: 'Rinse the wound clean before disinfecting to prevent bacterial infection; see a doctor if it becomes red, swollen, oozing, or feverish.' } },
    { q: { s: '怎麼安全過馬路?', f: '把過馬路的步驟排出正確順序。' , en: 'How do you cross the street safely?' }, seq: ['在路口停下來', '等紅綠燈變綠', '左右看確認沒車', '舉手走斑馬線', '快步走到對面'], seqen: ['Stop at the intersection', 'Wait for the light to turn green', 'Look both ways to make sure it\'s clear', 'Raise your hand and use the crosswalk', 'Walk briskly across'],
      why: { s: '停、看、聽,再走斑馬線。', f: '綠燈也要確認車子真的停了才走;過馬路不奔跑、不滑手機;走到一半變紅燈要加快走完,不可折返。', en: 'Even on green, make sure cars have actually stopped before walking; don\'t run or look at your phone; if the light turns red halfway, speed up rather than turning back.' } },
    { q: { s: '走失了怎麼辦?', f: '把和家人走失時的正確做法排出順序。' , en: 'What should you do if you get separated from your family?' }, seq: ['停在原地不亂跑', '找警察或店員幫忙', '說出爸媽的電話', '在原地等家人來'], seqen: ['Stay where you are, don\'t wander', 'Find a police officer or shop staff to help', 'Say your parents\' phone number', 'Wait there for your family'],
      why: { s: '不亂跑,找穿制服的人幫忙。', f: '停在原地最容易被找到;向警察、店員或帶小孩的家長求助,說出家人姓名和電話;不跟陌生人離開。', en: 'Staying put makes you easiest to find; ask a police officer, shop staff, or a parent with kids for help, and give your family\'s name and number — never leave with a stranger.' } },
    { q: { s: '有人倒下沒反應怎麼辦?', f: '把急救的基本流程排出正確順序。' , en: 'What\'s the basic process if someone collapses and isn\'t responding?' }, seq: ['確認對方沒反應', '叫人打 119 拿 AED', '雙手在胸口中央用力壓', '打開 AED 照指示做', '持續到救護車來'], seqen: ['Check that they\'re unresponsive', 'Have someone call 119 and get an AED', 'Push hard on the centre of the chest with both hands', 'Turn on the AED and follow its instructions', 'Continue until the ambulance arrives'],
      why: { s: '叫、叫、壓、電。', f: '叫(確認意識)→叫(求救、拿 AED)→C(胸外按壓,每分鐘 100~120 下)→D(AED 去顫);小學生也能學會使用 AED。', en: 'Call (check responsiveness) → call (get help and an AED) → C (chest compressions, 100–120 per minute) → D (AED defibrillation); even elementary students can learn to use an AED.' } },
    { q: { s: '颱風警報怎麼一步步來?', f: '把颱風來襲的警報流程排出正確順序。' , en: 'How does a typhoon warning unfold step by step?' }, seq: ['海上颱風警報', '陸上颱風警報', '宣布停班停課', '颱風登陸', '警報解除'], seqen: ['Sea typhoon warning', 'Land typhoon warning', 'Schools and work suspended', 'Typhoon makes landfall', 'Warning lifted'],
      why: { s: '海警→陸警→停課→登陸→解除。', f: '氣象署先發海上警報,颱風接近陸地再發陸上警報,縣市政府決定停班課,颱風離開後解除警報。', en: 'The weather bureau issues a sea warning first, then a land warning as it nears the coast; local governments decide on suspensions, and the warning is lifted once the typhoon passes.' } },
    /* ── 生活技能 ── */
    { q: { s: '怎麼刷牙?', f: '把正確刷牙的步驟排出順序。' , en: 'How do you brush your teeth?' }, seq: ['牙刷沾濕擠牙膏', '每一面刷 2 分鐘', '漱口吐掉泡沫', '洗淨牙刷放好'], seqen: ['Wet the brush and apply toothpaste', 'Brush each surface for 2 minutes', 'Rinse and spit out the foam', 'Rinse the brush and put it away'],
      why: { s: '沾濕、刷、漱口、洗刷子。', f: '每次刷牙至少 2 分鐘,牙刷斜 45 度小幅刷,牙齒內外側和咬合面都要刷到;早晚各一次,牙刷 3 個月更換。', en: 'Brush for at least 2 minutes each time, at a 45-degree angle with small strokes, covering the inside, outside, and chewing surfaces — twice a day, replacing the brush every 3 months.' } },
    { q: { s: '衣服怎麼洗?', f: '把洗衣服的步驟排出正確順序。' , en: 'How do you wash clothes?' }, seq: ['把衣服分類', '放進洗衣機', '倒入洗衣精', '啟動洗衣', '晾曬衣服', '摺好收進衣櫃'], seqen: ['Sort the clothes', 'Put them in the washing machine', 'Add detergent', 'Start the wash', 'Hang them to dry', 'Fold and put them away'],
      why: { s: '分類→洗→晾→摺。', f: '深淺色分開洗避免染色;洗衣精不是越多越好;洗完趕快晾避免發臭;摺好收納才不會皺。', en: 'Wash light and dark colours separately to avoid colour bleeding; more detergent isn\'t always better; hang clothes quickly after washing to prevent odour; fold them to avoid wrinkles.' } },
    { q: { s: '水餃怎麼煮?', f: '把煮水餃的步驟排出正確順序。' , en: 'How do you cook dumplings?' }, seq: ['燒一鍋滾水', '放入水餃', '水滾後加一碗冷水', '水餃浮起就撈起', '沾醬享用'], seqen: ['Boil a pot of water', 'Add the dumplings', 'Add a bowl of cold water once it boils again', 'Scoop them out once they float', 'Enjoy with dipping sauce'],
      why: { s: '水滾→下餃子→浮起來就熟了。', f: '加冷水可以讓外皮不破、內餡熟透;水餃浮起代表熟了,撈起瀝乾再吃。', en: 'Adding cold water keeps the skins from breaking while the filling cooks through; dumplings floating means they\'re done — scoop them out and drain.' } },
    { q: { s: '蛋炒飯怎麼做?', f: '把做蛋炒飯的步驟排出正確順序。' , en: 'How do you make egg fried rice?' }, seq: ['熱鍋倒油', '打蛋下鍋炒散', '倒入白飯拌炒', '加鹽和醬油', '盛盤撒蔥花'], seqen: ['Heat the pan and add oil', 'Crack in the eggs and scramble', 'Add the rice and stir-fry', 'Add salt and soy sauce', 'Plate and sprinkle with scallions'],
      why: { s: '油→蛋→飯→調味→盛盤。', f: '用隔夜飯比較不黏;先炒蛋再加飯,飯粒才會粒粒分明;調味放最後才不會過鹹。', en: 'Day-old rice works better since it\'s less sticky; scramble the eggs before adding rice so the grains stay separate; season last so it doesn\'t turn too salty.' } },
    { q: { s: '碗怎麼洗?', f: '把洗碗的步驟排出正確順序。' , en: 'How do you wash dishes?' }, seq: ['刮掉剩菜廚餘', '先用水沖一遍', '抹洗碗精刷洗', '清水沖乾淨', '放到架上瀝乾'], seqen: ['Scrape off leftover food', 'Rinse with water first', 'Scrub with dish soap', 'Rinse clean with water', 'Place on the rack to dry'],
      why: { s: '刮→沖→刷→沖→晾。', f: '先清廚餘才不會堵住水管;油膩的碗用溫水更好洗;沖到沒有滑滑的泡泡才算乾淨。', en: 'Scraping off food first keeps the drain from clogging; greasy dishes wash better with warm water; rinse until there\'s no more slippery soap film.' } },
    { q: { s: '三明治怎麼做?', f: '把做三明治的步驟排出正確順序。' , en: 'How do you make a sandwich?' }, seq: ['準備兩片吐司', '抹上美乃滋', '放上火腿小黃瓜', '蓋上另一片吐司', '對切裝進餐盒'], seqen: ['Get two slices of bread', 'Spread on mayonnaise', 'Add ham and cucumber', 'Top with the other slice', 'Cut it and pack it in a lunchbox'],
      why: { s: '吐司→抹醬→放料→蓋起來→切。', f: '做料理前先洗手;餡料放中間比較不會掉出來;對角切成三角形更好拿。', en: 'Wash your hands before preparing food; putting the filling in the middle keeps it from falling out; cutting diagonally into triangles makes it easier to hold.' } },
    { q: { s: '怎麼搭公車?', f: '把搭公車的步驟排出正確順序。' , en: 'How do you ride a bus?' }, seq: ['在站牌等公車', '上車刷悠遊卡', '坐好或抓緊扶手', '到站前按下車鈴', '下車再刷一次卡'], seqen: ['Wait at the bus stop', 'Tap your card when boarding', 'Sit down or hold the rail', 'Press the stop bell before your stop', 'Tap your card again when getting off'],
      why: { s: '等→刷卡上車→抓好→按鈴→下車刷卡。', f: '台北公車上下車都要刷卡才不會被多扣錢;車子行進中要抓穩;提前一站按鈴,司機才來得及停。', en: 'In Taipei you must tap your card both boarding and alighting or you\'ll be overcharged; hold on while the bus is moving; press the bell one stop early so the driver has time to stop.' } },
    { q: { s: '怎麼搭捷運?', f: '把搭捷運的步驟排出正確順序。' , en: 'How do you ride the MRT?' }, seq: ['刷卡進閘門', '站在月台線後排隊', '先下後上進車廂', '到站下車', '刷卡出閘門'], seqen: ['Tap in at the gate', 'Line up behind the platform line', 'Let passengers exit before boarding', 'Get off at your stop', 'Tap out at the gate'],
      why: { s: '刷進去→排隊→先下後上→下車→刷出來。', f: '捷運車廂內不能飲食;讓車上的人先下車再上車;站穩扶好、博愛座禮讓需要的人。', en: 'No eating or drinking on MRT trains; let passengers off before you board; hold on securely, and give up priority seats to those who need them.' } },
    { q: { s: '圖書館怎麼借書?', f: '把到圖書館借書的流程排出正確順序。' , en: 'What\'s the process for borrowing a book from the library?' }, seq: ['在書架找想看的書', '到櫃台刷借書證', '把書帶回家看', '期限內還書'], seqen: ['Find a book you want on the shelf', 'Scan your library card at the counter', 'Take the book home to read', 'Return it by the due date'],
      why: { s: '找書→借→看→還。', f: '一般借期 2 到 4 週;逾期會罰款或暫停借閱;還書前檢查有沒有畫到或弄壞。', en: 'The usual loan period is 2 to 4 weeks; late returns incur a fine or a borrowing suspension; check for damage or marks before returning.' } },
    { q: { s: '信怎麼寄?', f: '把寄一封信的流程排出正確順序。' , en: 'What\'s the process for mailing a letter?' }, seq: ['寫好信紙', '放進信封封好', '寫地址貼郵票', '投進郵筒', '郵差送到收件人'], seqen: ['Write the letter', 'Put it in an envelope and seal it', 'Write the address and stick on a stamp', 'Drop it in a mailbox', 'The postal worker delivers it to the recipient'],
      why: { s: '寫→裝→貼郵票→投郵筒。', f: '信封上收件人寫中間、寄件人寫左上角;郵票貼右上角;紅色郵筒寄限時和航空信,綠色寄平信。', en: 'Write the recipient in the middle of the envelope and the sender in the top left; the stamp goes in the top right corner; red mailboxes are for express and airmail, green ones for regular mail.' } },
    { q: { s: '投票怎麼投?', f: '把投票的流程排出正確順序。' , en: 'What\'s the process for voting?' }, seq: ['出示身分證領票', '進圈票處圈選', '把選票摺好', '投進票匭'], seqen: ['Show ID and get your ballot', 'Go to the booth and mark your choice', 'Fold the ballot', 'Put it in the ballot box'],
      why: { s: '領票→圈選→摺好→投票匭。', f: '年滿 18 歲可以投票;圈選只能用投票所的印章;摺好才投,不可以拍照公開自己的選票。', en: 'You must be 18 or older to vote; you can only mark your choice with the official stamp at the polling station; fold the ballot before dropping it in — never photograph or show your vote publicly.' } },
    { q: { s: '紙飛機怎麼摺?', f: '把摺紙飛機的步驟排出正確順序。' , en: 'How do you fold a paper airplane?' }, seq: ['紙對摺出中線', '兩角摺向中線', '斜邊再摺向中線', '沿中線對摺', '摺出兩邊機翼'], seqen: ['Fold the paper in half to make a centre crease', 'Fold both corners to the centre', 'Fold the slanted edges to the centre again', 'Fold along the centre line', 'Fold out the wings'],
      why: { s: '對摺→摺角→再摺→對摺→翅膀。', f: '每一步都對齊、壓平摺線,飛機才會飛得直;機翼兩邊要一樣大才不會偏。', en: 'Line up and press each crease flat at every step so the plane flies straight; make sure both wings are the same size so it doesn\'t veer.' } },
    { q: { s: '洗澡的順序?', f: '把洗澡的步驟排出正確順序。' , en: 'What\'s the order for taking a bath?' }, seq: ['把身體沖濕', '抹肥皂搓洗全身', '沖乾淨泡沫', '用毛巾擦乾', '穿衣服吹頭髮'], seqen: ['Wet your whole body', 'Lather soap and scrub all over', 'Rinse off the suds', 'Dry off with a towel', 'Get dressed and dry your hair'],
      why: { s: '沖濕→搓→沖→擦乾→穿衣。', f: '耳後、脖子、腳趾縫都要洗到;水溫約 40 度;擦乾再穿衣服才不會著涼。', en: 'Don\'t forget behind the ears, the neck, and between the toes; water temperature around 40°C; dry off before dressing to avoid catching a chill.' } },
    { q: { s: '睡覺前要做什麼?', f: '把睡前的準備依先後排出來。' , en: 'What do you do before bed?' }, seq: ['寫完功課整理書包', '洗澡刷牙', '關掉電視和平板', '上床關燈睡覺'], seqen: ['Finish homework and pack your bag', 'Bathe and brush your teeth', 'Turn off the TV and tablet', 'Get in bed, turn off the lights, and sleep'],
      why: { s: '整理→洗澡→關螢幕→睡覺。', f: '睡前一小時不看螢幕比較好入睡;小學生每天要睡 9 到 11 小時。', en: 'Avoiding screens an hour before bed helps you fall asleep faster; elementary students should sleep 9 to 11 hours a night.' } },
    { q: { s: '去便利商店買東西?', f: '把到商店購物的流程排出正確順序。' , en: 'What\'s the process for shopping at a convenience store?' }, seq: ['挑選商品', '排隊結帳', '付錢', '拿發票和找零', '把東西帶回家'], seqen: ['Pick out items', 'Line up to pay', 'Pay', 'Take your receipt and change', 'Bring your things home'],
      why: { s: '挑→排隊→付錢→拿發票。', f: '結帳排隊守秩序;付錢後檢查找零和發票;統一發票可以對獎。', en: 'Line up in order at checkout; check your change and receipt after paying — official receipts can even win you a lottery prize.' } },
    { q: { s: '怎麼種綠豆?', f: '把種綠豆觀察發芽的步驟排出順序。' , en: 'How do you grow mung beans?' }, seq: ['把豆子泡水一晚', '放在濕棉花上', '每天澆水觀察', '長出根和芽', '移到土裡種'], seqen: ['Soak the beans overnight', 'Place them on damp cotton', 'Water and observe daily', 'Roots and shoots grow', 'Transplant into soil'],
      why: { s: '泡水→濕棉花→澆水→發芽→種土裡。', f: '綠豆泡水後種皮吸水膨脹,1~2 天先冒出根,再長出芽和葉;根總是比芽先長。', en: 'After soaking, the seed coat absorbs water and swells; a root appears first within 1–2 days, then a shoot and leaves — the root always grows before the shoot.' } },
    /* ── 自然與生物 ── */
    { q: { s: '雞是怎麼長大的?', f: '把雞的生命循環排出正確順序。' , en: 'How does a chicken grow up?' }, seq: ['雞蛋', '母雞孵蛋 21 天', '小雞破殼', '長成母雞', '母雞生蛋'], seqen: ['An egg', 'The hen incubates it for 21 days', 'The chick hatches', 'Grows into a hen', 'The hen lays eggs'],
      why: { s: '蛋→小雞→母雞→再生蛋。', f: '受精的雞蛋約 21 天孵化;小雞約 5 個月長成成雞開始生蛋,完成一個循環。', en: 'A fertilised egg takes about 21 days to hatch; the chick grows into an adult in about 5 months and begins laying eggs, completing the cycle.' } },
    { q: { s: '蚊子是怎麼變的?', f: '把蚊子的生活史排出正確順序。' , en: 'How does a mosquito develop?' }, seq: ['卵', '孑孓', '蛹', '成蚊'], seqen: ['Egg', 'Wriggler (larva)', 'Pupa', 'Adult mosquito'],
      why: { s: '卵→孑孓→蛹→蚊子。', f: '蚊子是完全變態:卵產在水面,幼蟲叫孑孓,蛹也在水中,羽化後飛走;清除積水就能消滅孑孓。', en: 'Mosquitoes undergo complete metamorphosis: eggs are laid on water, the larva is called a wriggler, the pupa is also aquatic, and the adult flies off after emerging — clearing standing water gets rid of wrigglers.' } },
    { q: { s: '蠶寶寶的一生?', f: '把蠶的生活史排出正確順序。' , en: 'What is a silkworm\'s life cycle?' }, seq: ['卵', '蠶寶寶', '吐絲結繭', '蛹', '蠶蛾'], seqen: ['Egg', 'Silkworm', 'Spins a cocoon', 'Pupa', 'Silk moth'],
      why: { s: '卵→蠶→繭→蛾。', f: '蠶吃桑葉、蛻皮 4 次後吐絲結繭,繭裡變成蛹,約 2 週羽化成蠶蛾,交配產卵後死亡。', en: 'The silkworm eats mulberry leaves, moults four times, then spins a cocoon; inside it becomes a pupa, and after about two weeks emerges as a moth, which mates, lays eggs, and dies.' } },
    { q: { s: '蟬的一生?', f: '把蟬的生活史排出正確順序。' , en: 'What is a cicada\'s life cycle?' }, seq: ['卵', '若蟲鑽進土裡', '爬出來脫殼', '成蟲鳴叫'], seqen: ['Egg', 'Nymph burrows underground', 'Climbs out and moults', 'Adult sings'],
      why: { s: '卵→若蟲→脫殼→成蟲。', f: '蟬是不完全變態,沒有蛹期:卵孵化後若蟲鑽入土中吸樹根汁液好幾年,爬出來脫殼羽化成蟬。', en: 'Cicadas undergo incomplete metamorphosis with no pupal stage: after hatching, the nymph burrows underground and feeds on root sap for years before climbing out and moulting into an adult.' } },
    { q: { s: '人是怎麼長大變老的?', f: '把人的成長階段排出正確順序。' , en: 'How do humans grow and age?' }, seq: ['嬰兒', '幼兒', '兒童', '青少年', '成年人', '老年人'], seqen: ['Infant', 'Toddler', 'Child', 'Teenager', 'Adult', 'Elderly'],
      why: { s: '從小寶寶到老爺爺。', f: '0~1 歲嬰兒、學齡前幼兒、小學階段兒童、國高中青少年、成年、65 歲以上老年。', en: 'Infant (0–1 year), preschool toddler, school-age child, teenager, adult, and elderly (65+).' } },
    { q: { s: '食物吃下去經過哪裡?', f: '把食物在消化道經過的器官依序排列。' , en: 'Where does food go after you eat it?' }, seq: ['嘴巴', '食道', '胃', '小腸', '大腸', '肛門'], seqen: ['Mouth', 'Oesophagus', 'Stomach', 'Small intestine', 'Large intestine', 'Anus'],
      why: { s: '嘴→食道→胃→小腸→大腸。', f: '食物在口中嚼碎,經食道到胃消化,在小腸吸收養分,大腸吸收水分後形成糞便排出。', en: 'Food is chewed in the mouth, digested in the stomach after passing through the oesophagus, nutrients are absorbed in the small intestine, and water is absorbed in the large intestine before waste is expelled.' } },
    { q: { s: '空氣吸進去經過哪裡?', f: '把吸氣時空氣經過的器官依序排列。' , en: 'Where does air go when you breathe in?' }, seq: ['鼻子', '氣管', '支氣管', '肺'], seqen: ['Nose', 'Trachea', 'Bronchi', 'Lungs'],
      why: { s: '鼻→氣管→肺。', f: '空氣從鼻腔進入,經氣管、支氣管進到肺泡,在肺泡進行氣體交換。', en: 'Air enters through the nose, passes through the trachea and bronchi, and reaches the alveoli in the lungs where gas exchange happens.' } },
    { q: { s: '白飯是怎麼來的?', f: '把稻米從田裡到餐桌的過程排出順序。' , en: 'How does rice get to the table?' }, seq: ['插秧', '稻子抽穗', '稻穗變黃', '收割', '碾米去殼', '煮成白飯'], seqen: ['Transplant seedlings', 'Rice plants form heads', 'Heads turn golden', 'Harvest', 'Mill to remove husks', 'Cook into rice'],
      why: { s: '插秧→長大→變黃→收割→碾米。', f: '台灣一年可種兩期稻;稻穀碾去外殼是糙米,再去米糠就是白米。', en: 'Taiwan can grow two rice crops a year; milling removes the husk to make brown rice, and removing the bran further makes white rice.' } },
    { q: { s: '誰吃誰?', f: '把這條食物鏈從生產者開始依序排列。' , en: 'Who eats whom?' }, seq: ['草', '蚱蜢', '青蛙', '蛇', '老鷹'], seqen: ['Grass', 'Grasshopper', 'Frog', 'Snake', 'Eagle'],
      why: { s: '草被蚱蜢吃,蚱蜢被青蛙吃……', f: '食物鏈由生產者(草)開始,能量往消費者傳遞:草→蚱蜢→青蛙→蛇→老鷹,老鷹是最高級消費者。', en: 'A food chain starts with a producer (grass), and energy passes up: grass → grasshopper → frog → snake → eagle, the top consumer.' } },
    { q: { s: '沉積岩是怎麼形成的?', f: '把沉積岩的形成過程排出正確順序。' , en: 'How does sedimentary rock form?' }, seq: ['岩石風化碎裂', '被水沖走搬運', '沉積在河口海底', '層層堆積壓實', '變成沉積岩'], seqen: ['Rock weathers and breaks apart', 'Washed away and carried by water', 'Deposited at a river mouth or seabed', 'Piles up layer by layer and compacts', 'Becomes sedimentary rock'],
      why: { s: '碎掉→沖走→堆起來→壓成岩石。', f: '風化→侵蝕搬運→沉積→壓密膠結,經過很長的時間才形成沉積岩,裡面可能含化石。', en: 'Weathering → erosion and transport → deposition → compaction and cementation, over a very long time forming sedimentary rock, which may contain fossils.' } },
    { q: { s: '春天的節氣怎麼排?', f: '把春季六個節氣依時間先後排列。' , en: 'How do the spring solar terms go?' }, seq: ['立春', '雨水', '驚蟄', '春分', '清明', '穀雨'], seqen: ['Start of Spring', 'Rain Water', 'Awakening of Insects', 'Spring Equinox', 'Tomb Sweeping', 'Grain Rain'],
      why: { s: '立春是一年第一個節氣。', f: '春季六個節氣:立春→雨水→驚蟄→春分→清明→穀雨,每個相隔約 15 天。', en: 'The six spring solar terms, each about 15 days apart: Start of Spring → Rain Water → Awakening of Insects → Spring Equinox → Tomb Sweeping → Grain Rain.' } },
    { q: { s: '秋天的節氣怎麼排?', f: '把秋季六個節氣依時間先後排列。' , en: 'How do the autumn solar terms go?' }, seq: ['立秋', '處暑', '白露', '秋分', '寒露', '霜降'], seqen: ['Start of Autumn', 'End of Heat', 'White Dew', 'Autumn Equinox', 'Cold Dew', 'Frost\'s Descent'],
      why: { s: '立秋開始到霜降。', f: '秋季六個節氣:立秋→處暑→白露→秋分→寒露→霜降;秋分這天晝夜等長。', en: 'The six autumn solar terms: Start of Autumn → End of Heat → White Dew → Autumn Equinox → Cold Dew → Frost\'s Descent; day and night are equal on the Autumn Equinox.' } },
    { q: { s: '影子一天怎麼變?', f: '把影子在一天中的變化依時間排序。' , en: 'How does a shadow change during the day?' }, seq: ['早上影子長朝西', '上午影子變短', '中午影子最短', '下午影子變長', '傍晚影子長朝東'], seqen: ['Long shadow facing west in the morning', 'Shadow shortens through the morning', 'Shortest shadow at noon', 'Shadow lengthens in the afternoon', 'Long shadow facing east in the evening'],
      why: { s: '中午影子最短。', f: '太陽在東邊影子就在西邊;太陽越高影子越短,正午最短;傍晚太陽在西,影子朝東拉長。', en: 'When the sun is in the east, the shadow falls west; the higher the sun, the shorter the shadow, shortest at noon; by evening the sun is in the west and the shadow stretches east.' } },
    { q: { s: '外面的行星怎麼排?', f: '把太陽系外側四顆行星依離太陽由近到遠排列。' , en: 'The outer planets in order?' }, seq: ['木星', '土星', '天王星', '海王星'], seqen: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'],
      why: { s: '木土天海。', f: '太陽系八大行星由近到遠:水金地火木土天海;木星最大,海王星最遠。', en: 'The eight planets from nearest to farthest: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune — Jupiter is the largest, Neptune the farthest.' } },
    { q: { s: '花怎麼變成果實?', f: '把開花到結果的過程排出正確順序。' , en: 'How does a flower become fruit?' }, seq: ['蜜蜂傳花粉', '花受精', '花瓣凋落', '子房長成果實', '果實裡有種子'], seqen: ['Bees carry pollen', 'The flower is fertilised', 'The petals fall', 'The ovary grows into fruit', 'The fruit contains seeds'],
      why: { s: '傳粉→受精→結果→種子。', f: '昆蟲傳粉後花完成受精,花瓣凋謝,子房發育成果實,胚珠變成種子。', en: 'After insects pollinate the flower, fertilisation occurs, the petals wither, the ovary develops into fruit, and the ovules become seeds.' } },
    /* ── 歷史 ── */
    { q: { s: '台灣發生過的大事?', f: '把台灣歷史上的大事依先後排列。' , en: 'Major events in Taiwan\'s history?' }, seq: ['荷蘭人來台灣', '鄭成功趕走荷蘭人', '清朝統治台灣', '割讓給日本', '台灣光復', '解除戒嚴'], seqen: ['The Dutch arrive in Taiwan', 'Koxinga drives out the Dutch', 'The Qing rule Taiwan', 'Ceded to Japan', 'Taiwan\'s retrocession', 'Martial law lifted'],
      why: { s: '荷蘭→鄭成功→清朝→日本→光復→解嚴。', f: '1624 荷蘭據台、1662 鄭成功驅荷、1683 清領、1895 甲午戰後割日、1945 光復、1987 解嚴。', en: '1624 Dutch occupation, 1662 Koxinga expels the Dutch, 1683 Qing rule, 1895 ceded to Japan after the First Sino-Japanese War, 1945 retrocession, 1987 martial law lifted.' } },
    { q: { s: '交通工具誰先發明?', f: '把交通工具依發明先後排列。' , en: 'Which transportation was invented first?' }, seq: ['馬車', '蒸汽火車', '汽車', '飛機', '太空船'], seqen: ['Horse-drawn carriage', 'Steam train', 'Automobile', 'Airplane', 'Spacecraft'],
      why: { s: '馬車最早,太空船最新。', f: '蒸汽火車 1804 年、汽車 1886 年、萊特兄弟飛機 1903 年、1961 年太空船首次載人上太空。', en: 'The steam train (1804), automobile (1886), the Wright brothers\' airplane (1903), and the first crewed spaceflight (1961).' } },
    { q: { s: '台灣的交通建設誰先蓋好?', f: '把台灣重要交通建設依通車先後排列。' , en: 'Which of Taiwan\'s transport infrastructure was completed first?' }, seq: ['縱貫鐵路', '中山高速公路', '台北捷運', '台灣高鐵', '貓空纜車'], seqen: ['Trunk-line railway', 'Sun Yat-sen Freeway', 'Taipei MRT', 'Taiwan High Speed Rail', 'Maokong Gondola'],
      why: { s: '鐵路→高速公路→捷運→高鐵→貓纜。', f: '縱貫鐵路 1908 年全線通車、中山高 1978 年、台北捷運木柵線 1996 年、高鐵 2007 年 1 月、貓空纜車 2007 年 7 月。', en: 'The trunk railway opened fully in 1908, the Sun Yat-sen Freeway in 1978, the Taipei MRT\'s Muzha Line in 1996, high speed rail in January 2007, and the Maokong Gondola in July 2007.' } },
    { q: { s: '錢是怎麼演變的?', f: '把人類使用貨幣的方式依出現先後排列。' , en: 'How has money evolved?' }, seq: ['以物易物', '貝殼當錢', '金屬錢幣', '紙鈔', '信用卡', '手機支付'], seqen: ['Bartering goods', 'Shells as currency', 'Metal coins', 'Paper money', 'Credit cards', 'Mobile payment'],
      why: { s: '換東西→貝殼→錢幣→鈔票→刷卡→手機。', f: '最早人們用物品互換;後來用貝殼、金屬鑄幣;紙鈔輕便;現在有信用卡、悠遊卡和行動支付。', en: 'People first traded goods directly, then used shells and cast metal coins; paper money was lighter to carry, and now we have credit cards, transit cards, and mobile payment.' } },
    { q: { s: '傳訊息的方法怎麼演變?', f: '把通訊方式依出現先後排列。' , en: 'How have ways of sending messages evolved?' }, seq: ['烽火', '寫信託人送', '電報', '電話', '手機', '網路視訊'], seqen: ['Beacon fires', 'Letters carried by messenger', 'Telegraph', 'Telephone', 'Mobile phone', 'Video calls over the internet'],
      why: { s: '烽火→信→電報→電話→手機。', f: '古代用烽火傳警訊、郵驛送信;1837 年電報、1876 年電話、1973 年手機,現在可以隨時視訊通話。', en: 'Ancient times used beacon fires for warnings and postal riders for letters; the telegraph came in 1837, the telephone in 1876, mobile phones in 1973, and now we can video call anytime.' } },
    { q: { s: '照明工具怎麼演變?', f: '把人類的照明工具依出現先後排列。' , en: 'How have lighting tools evolved?' }, seq: ['營火', '火把', '油燈', '電燈泡', 'LED 燈'], seqen: ['Campfire', 'Torch', 'Oil lamp', 'Light bulb', 'LED light'],
      why: { s: '火→火把→油燈→電燈→LED。', f: '人類先用火照明,再有火把與油燈;1879 年愛迪生改良電燈泡;LED 更省電、壽命更長。', en: 'Humans first used fire for light, then torches and oil lamps; Edison improved the light bulb in 1879; LEDs are even more energy-efficient and longer-lasting.' } },
    { q: { s: '中國朝代怎麼排?', f: '把這些中國朝代依先後排列。' , en: 'Chinese dynasties in order?' }, seq: ['秦朝', '漢朝', '唐朝', '宋朝', '明朝', '清朝'], seqen: ['Qin dynasty', 'Han dynasty', 'Tang dynasty', 'Song dynasty', 'Ming dynasty', 'Qing dynasty'],
      why: { s: '秦漢唐宋明清。', f: '秦(西元前 221 年統一)→漢→(魏晉南北朝、隋)→唐→宋→(元)→明→清,清朝 1912 年結束。', en: 'Qin (unified in 221 BCE) → Han → (Wei-Jin-Northern-Southern dynasties, Sui) → Tang → Song → (Yuan) → Ming → Qing, which ended in 1912.' } },
    { q: { s: '古人怎麼記錄文字?', f: '把文字的記錄方式依出現先後排列。' , en: 'How did ancient people record writing?' }, seq: ['結繩記事', '甲骨文', '竹簡', '紙', '印刷術', '電腦打字'], seqen: ['Knot-tying records', 'Oracle bone script', 'Bamboo slips', 'Paper', 'Printing', 'Computer typing'],
      why: { s: '繩子→甲骨→竹簡→紙→印刷→電腦。', f: '古人結繩記事;商朝刻甲骨文;竹簡;東漢蔡倫改良造紙;宋朝畢昇活字印刷;現代用電腦。', en: 'Ancient people tied knots to record things; the Shang dynasty carved oracle bones; bamboo slips followed; Cai Lun improved papermaking in the Han dynasty; Bi Sheng invented movable type in the Song; today we use computers.' } },
    { q: { s: '世界大事誰先發生?', f: '把這些世界大事依先後排列。' , en: 'Which world event happened first?' }, seq: ['哥倫布到美洲', '萊特兄弟飛上天', '人類登陸月球', '網際網路普及'], seqen: ['Columbus reaches the Americas', 'The Wright brothers fly', 'Humans land on the moon', 'The internet becomes widespread'],
      why: { s: '航海→飛機→登月→網路。', f: '1492 年哥倫布抵達美洲、1903 年飛機首飛、1969 年阿波羅 11 號登月、1990 年代網際網路普及。', en: 'Columbus reached the Americas in 1492, the first airplane flight was in 1903, Apollo 11 landed on the moon in 1969, and the internet became widespread in the 1990s.' } },
    /* ── 節日與時序 ── */
    { q: { s: '農曆節日怎麼排?', f: '把農曆節日依一年中的先後排列。' , en: 'The order of lunar calendar festivals?' }, seq: ['春節', '元宵節', '端午節', '七夕', '中秋節', '重陽節'], seqen: ['Lunar New Year', 'Lantern Festival', 'Dragon Boat Festival', 'Qixi (Chinese Valentine\'s Day)', 'Mid-Autumn Festival', 'Double Ninth Festival'],
      why: { s: '過年→元宵→端午→七夕→中秋→重陽。', f: '農曆一月一日春節、一月十五元宵、五月五端午、七月七七夕、八月十五中秋、九月九重陽。', en: 'Lunar New Year (lunar Jan 1) → Lantern Festival (Jan 15) → Dragon Boat Festival (May 5) → Qixi (July 7) → Mid-Autumn Festival (Aug 15) → Double Ninth Festival (Sept 9).' } },
    { q: { s: '放假的日子怎麼排?', f: '把國定假日依一年中的先後排列。' , en: 'The order of Taiwan\'s public holidays?' }, seq: ['元旦', '和平紀念日', '兒童節', '端午節', '中秋節', '國慶日'], seqen: ['New Year\'s Day', 'Peace Memorial Day', 'Children\'s Day', 'Dragon Boat Festival', 'Mid-Autumn Festival', 'National Day'],
      why: { s: '1/1→2/28→4/4→端午→中秋→10/10。', f: '元旦 1 月 1 日、和平紀念日 2 月 28 日、兒童節 4 月 4 日、端午農曆五月五、中秋農曆八月十五、國慶日 10 月 10 日。', en: 'New Year\'s Day (Jan 1), Peace Memorial Day (Feb 28), Children\'s Day (Apr 4), Dragon Boat Festival (lunar May 5), Mid-Autumn Festival (lunar Aug 15), National Day (Oct 10).' } },
    { q: { s: '西洋節日怎麼排?', f: '把這些節日依一年中的先後排列。' , en: 'The order of Western holidays?' }, seq: ['元旦', '情人節', '母親節', '父親節', '萬聖節', '聖誕節'], seqen: ['New Year\'s Day', 'Valentine\'s Day', 'Mother\'s Day', 'Father\'s Day', 'Halloween', 'Christmas'],
      why: { s: '1 月→2 月→5 月→8 月→10 月→12 月。', f: '元旦 1/1、情人節 2/14、母親節 5 月第二個星期日、父親節 8/8、萬聖節 10/31、聖誕節 12/25。', en: 'New Year\'s Day (Jan 1), Valentine\'s Day (Feb 14), Mother\'s Day (2nd Sunday of May), Father\'s Day (Aug 8), Halloween (Oct 31), Christmas (Dec 25).' } },
    { q: { s: '過年要做的事怎麼排?', f: '把過農曆年的活動依先後排列。' , en: 'What order do Lunar New Year activities happen in?' }, seq: ['大掃除', '除夕吃年夜飯', '領紅包', '初一拜年', '元宵節吃湯圓'], seqen: ['Deep cleaning the house', 'New Year\'s Eve dinner', 'Getting a red envelope', 'New Year\'s Day greetings', 'Eating rice balls at the Lantern Festival'],
      why: { s: '大掃除→年夜飯→紅包→拜年→元宵。', f: '年前大掃除除舊布新;除夕圍爐、發壓歲錢;初一拜年;正月十五元宵節提燈籠吃湯圓,年才算過完。', en: 'Deep cleaning before the new year sweeps out the old; the family gathers for New Year\'s Eve dinner and lucky money is given; New Year\'s Day is for greetings; the Lantern Festival on the 15th, with lanterns and rice balls, marks the end of the celebrations.' } },
    { q: { s: '一個學期怎麼過?', f: '把一學期的重要日子依先後排列。' , en: 'How does a school semester go?' }, seq: ['開學', '期中考', '期末考', '結業式', '放假'], seqen: ['Start of term', 'Midterm exams', 'Final exams', 'Closing ceremony', 'Break'],
      why: { s: '開學→期中→期末→結業→放假。', f: '一學期約 20 週,期中考在第 9~10 週,期末考在第 18~20 週,結業式後開始放寒假或暑假。', en: 'A semester runs about 20 weeks, with midterms around weeks 9–10 and finals around weeks 18–20, followed by the closing ceremony and winter or summer break.' } },
    { q: { s: '上學的一天怎麼排?', f: '把小學生在學校的一天依時間排序。' , en: 'How does a school day go?' }, seq: ['到校放書包', '早自習', '升旗朝會', '上課', '午餐午休', '放學'], seqen: ['Arrive and put down your bag', 'Morning self-study', 'Flag-raising assembly', 'Classes', 'Lunch and nap time', 'Dismissal'],
      why: { s: '到校→早自習→朝會→上課→午餐→放學。', f: '小學的一天:到校→早自習→朝會(通常週一)→上課→午餐午休→下午課程→放學。', en: 'An elementary school day: arrival → morning self-study → assembly (usually Monday) → classes → lunch and nap → afternoon classes → dismissal.' } },
    /* ── 地理與路線 ── */
    { q: { s: '火車站由北到南?', f: '把西部縱貫線的車站由北往南排列。' , en: 'Train stations from north to south?' }, seq: ['基隆', '台北', '新竹', '台中', '台南', '高雄'], seqen: ['Keelung', 'Taipei', 'Hsinchu', 'Taichung', 'Tainan', 'Kaohsiung'],
      why: { s: '基隆最北,高雄最南。', f: '西部縱貫鐵路由北往南:基隆→台北→桃園→新竹→苗栗→台中→彰化→雲林→嘉義→台南→高雄。', en: 'The western trunk line from north to south: Keelung → Taipei → Taoyuan → Hsinchu → Miaoli → Taichung → Changhua → Yunlin → Chiayi → Tainan → Kaohsiung.' } },
    { q: { s: '高鐵站由北到南(北段)?', f: '把高鐵北段車站由北往南排列。' , en: 'High speed rail stations north to south (northern section)?' }, seq: ['南港', '台北', '板橋', '桃園', '新竹', '台中'], seqen: ['Nangang', 'Taipei', 'Banqiao', 'Taoyuan', 'Hsinchu', 'Taichung'],
      why: { s: '南港是起點。', f: '高鐵 12 站由北到南:南港、台北、板橋、桃園、新竹、苗栗、台中、彰化、雲林、嘉義、台南、左營。', en: 'The 12 HSR stations north to south: Nangang, Taipei, Banqiao, Taoyuan, Hsinchu, Miaoli, Taichung, Changhua, Yunlin, Chiayi, Tainan, Zuoying.' } },
    { q: { s: '高鐵站由北到南(南段)?', f: '把高鐵南段車站由北往南排列。' , en: 'High speed rail stations north to south (southern section)?' }, seq: ['台中', '彰化', '雲林', '嘉義', '台南', '左營'], seqen: ['Taichung', 'Changhua', 'Yunlin', 'Chiayi', 'Tainan', 'Zuoying'],
      why: { s: '台中往南到左營。', f: '高鐵南段由北到南:台中→彰化→雲林→嘉義→台南→左營,左營站在高雄。', en: 'The southern HSR section north to south: Taichung → Changhua → Yunlin → Chiayi → Tainan → Zuoying, which is in Kaohsiung.' } },
    { q: { s: '東部的火車站由北到南?', f: '把東部幹線的車站由北往南排列。' , en: 'Eastern railway stations from north to south?' }, seq: ['宜蘭', '蘇澳', '花蓮', '玉里', '台東'], seqen: ['Yilan', 'Suao', 'Hualien', 'Yuli', 'Taitung'],
      why: { s: '宜蘭在北,台東在南。', f: '東部幹線由北往南:宜蘭→蘇澳→花蓮→玉里→台東,再接南迴線到屏東枋寮。', en: 'The eastern trunk line north to south: Yilan → Suao → Hualien → Yuli → Taitung, then connecting south to Fangliao, Pingtung.' } },
    { q: { s: '文湖線從動物園出發經過哪些站?', f: '把捷運文湖線南端的車站由起點依序排列。' , en: 'Which stations does the Wenhu Line pass through from the zoo?' }, seq: ['動物園', '木柵', '萬芳社區', '萬芳醫院', '辛亥', '麟光'], seqen: ['Taipei Zoo', 'Muzha', 'Wanfang Community', 'Wanfang Hospital', 'Xinhai', 'Linguang'],
      why: { s: '動物園是起點。', f: '文湖線南端從動物園站出發:動物園→木柵→萬芳社區→萬芳醫院→辛亥→麟光→六張犁→科技大樓→大安……終點南港展覽館。', en: 'The Wenhu Line\'s southern end starts at Taipei Zoo: Zoo → Muzha → Wanfang Community → Wanfang Hospital → Xinhai → Linguang → Liuzhangli → Technology Building → Da\'an... ending at Nangang Exhibition Center.' } },
    { q: { s: '阿里山小火車從山下到山上?', f: '把阿里山森林鐵路的車站由山下往山上排列。' , en: 'The Alishan Forest Railway from the bottom to the top?' }, seq: ['嘉義', '竹崎', '奮起湖', '阿里山'], seqen: ['Chiayi', 'Zhuqi', 'Fenqihu', 'Alishan'],
      why: { s: '嘉義在山下,阿里山在山上。', f: '阿里山森林鐵路從海拔 30 公尺的嘉義出發,經竹崎、獨立山、奮起湖,爬到 2216 公尺的阿里山。', en: 'The Alishan Forest Railway starts from Chiayi at 30 metres elevation, passing Zhuqi and Fenqihu, climbing to Alishan at 2216 metres.' } },
    { q: { s: '城市由南到北?', f: '把這些城市依地理位置由南往北排列。' , en: 'Cities from south to north?' }, seq: ['屏東', '高雄', '台南', '台中', '新竹', '台北'], seqen: ['Pingtung', 'Kaohsiung', 'Tainan', 'Taichung', 'Hsinchu', 'Taipei'],
      why: { s: '屏東最南,台北最北。', f: '由南往北:屏東→高雄→台南→(嘉義、雲林、彰化)→台中→(苗栗)→新竹→(桃園)→台北。', en: 'From south to north: Pingtung → Kaohsiung → Tainan → (Chiayi, Yunlin, Changhua) → Taichung → (Miaoli) → Hsinchu → (Taoyuan) → Taipei.' } },
    { q: { s: '台灣從西邊走到東邊會經過?', f: '把台灣的地形由西往東排列。' , en: 'What do you pass crossing Taiwan from west to east?' }, seq: ['台灣海峽', '西部平原', '丘陵台地', '中央山脈', '東部海岸', '太平洋'], seqen: ['Taiwan Strait', 'Western plains', 'Hills and tablelands', 'Central Mountain Range', 'Eastern coast', 'Pacific Ocean'],
      why: { s: '西邊是海峽,東邊是太平洋。', f: '台灣地形西低東高:西部沿海平原→丘陵台地→中央山脈→東部縱谷與海岸山脈→太平洋。', en: 'Taiwan\'s terrain is low in the west and high in the east: coastal plains → hills and tablelands → Central Mountain Range → eastern rift valley and coastal range → Pacific Ocean.' } },
    /* ── 語文、音樂、體育 ── */
    { q: { s: '音階怎麼唱?', f: '把音階由低到高依序排列。' , en: 'How do you sing the musical scale?' }, seq: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La'], seqen: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La'],
      why: { s: 'Do Re Mi Fa Sol La Si。', f: '七個唱名由低到高:Do→Re→Mi→Fa→Sol→La→Si,再回到高音 Do。', en: 'The seven solfège syllables from low to high: Do → Re → Mi → Fa → Sol → La → Ti, then back to high Do.' } },
    { q: { s: '注音符號怎麼排?', f: '把注音符號依課本的順序排列。' , en: 'How is the Bopomofo alphabet ordered?' }, seq: ['ㄅ', 'ㄆ', 'ㄇ', 'ㄈ', 'ㄉ', 'ㄊ'], seqen: ['ㄅ (b)', 'ㄆ (p)', 'ㄇ (m)', 'ㄈ (f)', 'ㄉ (d)', 'ㄊ (t)'],
      why: { s: 'ㄅㄆㄇㄈㄉㄊ。', f: '注音符號 37 個,開頭順序是ㄅㄆㄇㄈ、ㄉㄊㄋㄌ、ㄍㄎㄏ……', en: 'There are 37 Bopomofo symbols, starting with ㄅㄆㄇㄈ, then ㄉㄊㄋㄌ, then ㄍㄎㄏ...' } },
    { q: { s: '天干怎麼排?', f: '把十天干的前六個依序排列。' , en: 'How are the Heavenly Stems ordered?' }, seq: ['甲', '乙', '丙', '丁', '戊', '己'], seqen: ['Jiǎ', 'Yǐ', 'Bǐng', 'Dīng', 'Wù', 'Jǐ'],
      why: { s: '甲乙丙丁戊己。', f: '十天干:甲乙丙丁戊己庚辛壬癸,和十二地支搭配成六十甲子,用來記年月日。', en: 'The ten Heavenly Stems: Jiǎ Yǐ Bǐng Dīng Wù Jǐ Gēng Xīn Rén Guǐ, paired with the twelve Earthly Branches to form a 60-year cycle used to record dates.' } },
    { q: { s: '十二生肖怎麼排?', f: '把十二生肖的前六個依序排列。' , en: 'How are the twelve zodiac animals ordered?' }, seq: ['鼠', '牛', '虎', '兔', '龍', '蛇'], seqen: ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake'],
      why: { s: '鼠牛虎兔龍蛇。', f: '十二生肖:鼠牛虎兔龍蛇馬羊猴雞狗豬;傳說老鼠躲在牛背上,搶到第一名。', en: 'The twelve zodiac animals: Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Goat, Monkey, Rooster, Dog, Pig — legend says the rat hitched a ride on the ox\'s back to win first place.' } },
    { q: { s: '英文字母怎麼排?', f: '把英文字母依序排列。' , en: 'How is the English alphabet ordered?' }, seq: ['A', 'B', 'C', 'D', 'E', 'F'], seqen: ['A', 'B', 'C', 'D', 'E', 'F'],
      why: { s: 'ABCDEF。', f: '英文有 26 個字母,大小寫都要會;A 是第一個,Z 是最後一個。', en: 'English has 26 letters, in both uppercase and lowercase — A is first, Z is last.' } },
    { q: { s: '寫信的格式怎麼排?', f: '把一封信的各部分依書寫順序排列。' , en: 'How is a letter\'s format ordered?' }, seq: ['稱呼', '問候語', '正文', '祝福語', '署名和日期'], seqen: ['Salutation', 'Greeting', 'Body', 'Closing wishes', 'Signature and date'],
      why: { s: '稱呼→問候→內容→祝福→簽名。', f: '書信格式:開頭稱呼(親愛的老師)、問候語、正文、結尾祝福語(敬祝 平安)、署名和日期。', en: 'Letter format: opening salutation (Dear Teacher), a greeting line, the body, closing wishes, then signature and date.' } },
    { q: { s: '故事怎麼說?', f: '把故事的結構依序排列。' , en: 'How is a story structured?' }, seq: ['開頭', '發展', '高潮', '結局'], seqen: ['Beginning', 'Rising action', 'Climax', 'Resolution'],
      why: { s: '起承轉合。', f: '故事的結構:開頭介紹人物和場景,發展時遇到問題,高潮最緊張,結局解決問題。', en: 'A story\'s structure: the beginning introduces characters and setting, rising action brings a problem, the climax is the most tense moment, and the resolution solves the problem.' } },
    { q: { s: '作文怎麼寫?', f: '把寫作文的步驟排出正確順序。' , en: 'What are the steps for writing an essay?' }, seq: ['看懂題目', '想主題列大綱', '寫草稿', '修改錯字句子', '工整謄寫'], seqen: ['Understand the prompt', 'Brainstorm a theme and outline', 'Write a draft', 'Fix typos and sentences', 'Write it out neatly'],
      why: { s: '審題→大綱→草稿→修改→謄寫。', f: '先想清楚要寫什麼再動筆;寫完檢查錯字和標點;最後謄寫到稿紙上。', en: 'Think clearly about what you want to say before writing; check for typos and punctuation after finishing; then copy it neatly onto the final paper.' } },
    { q: { s: '做實驗的步驟?', f: '把科學探究的步驟排出正確順序。' , en: 'What are the steps of a science experiment?' }, seq: ['提出問題', '提出假設', '設計實驗', '觀察記錄', '得到結論'], seqen: ['Ask a question', 'Make a hypothesis', 'Design the experiment', 'Observe and record', 'Draw a conclusion'],
      why: { s: '問→猜→做→看→結論。', f: '科學探究:提出問題→假設→實驗驗證→記錄結果→歸納結論;結論和假設不同也很正常。', en: 'Scientific inquiry: ask a question → hypothesise → test with an experiment → record results → draw a conclusion; it\'s fine if the conclusion differs from the hypothesis.' } },
    { q: { s: '數學應用題怎麼解?', f: '把解數學應用題的步驟排出正確順序。' , en: 'How do you solve a math word problem?' }, seq: ['讀懂題目', '找出已知和要求', '列出算式', '計算答案', '檢查合不合理'], seqen: ['Read and understand the problem', 'Identify what\'s given and what\'s asked', 'Write the equation', 'Calculate the answer', 'Check if it makes sense'],
      why: { s: '讀題→列式→計算→檢查。', f: '解題四步驟:看懂題意、列式、計算、驗算檢查,答案要記得加單位。', en: 'Four steps to solving a problem: understand it, set up the equation, calculate, and check your work — remember to include units in your answer.' } },
    { q: { s: '賽跑的口令怎麼排?', f: '把短跑比賽的流程排出正確順序。' , en: 'What are the commands for a running race?' }, seq: ['各就位', '預備', '鳴槍起跑', '全力衝刺', '衝過終點線'], seqen: ['On your marks', 'Get set', 'Gun fires, start running', 'Sprint at full speed', 'Cross the finish line'],
      why: { s: '各就位、預備、跑!', f: '田徑短跑口令:各就位→預備→槍響起跑;衝線後不要立刻停下,慢慢減速。', en: 'Track race commands: \'on your marks, get set, go!\' Don\'t stop suddenly after crossing the line — slow down gradually.' } },
    { q: { s: '運動的流程怎麼排?', f: '把安全運動的流程排出正確順序。' , en: 'What\'s the process for exercising safely?' }, seq: ['暖身操', '正式運動', '緩和伸展', '補充水分', '洗澡換衣服'], seqen: ['Warm-up exercises', 'The main workout', 'Cool-down stretches', 'Rehydrate', 'Shower and change clothes'],
      why: { s: '暖身→運動→收操→喝水。', f: '暖身讓肌肉準備好,避免受傷;運動後緩和伸展減少痠痛;流汗後要補充水分。', en: 'Warming up prepares your muscles and prevents injury; cooling down afterward reduces soreness; rehydrate after sweating.' } },
    { q: { s: '跳遠怎麼跳?', f: '把急行跳遠的動作排出正確順序。' , en: 'How do you do a long jump?' }, seq: ['助跑', '踏板起跳', '空中屈膝', '雙腳落地', '身體往前不後坐'], seqen: ['Run-up', 'Take off from the board', 'Tuck your knees in the air', 'Land on both feet', 'Lean forward, not back'],
      why: { s: '助跑→起跳→落地。', f: '跳遠要注意起跳角度;落地時雙腳併攏、身體往前,往後坐會把成績量短。', en: 'Pay attention to your takeoff angle; land with feet together and lean forward — leaning back on landing shortens your measured distance.' } },
    { q: { s: '上台報告怎麼準備?', f: '把上台報告的流程排出正確順序。' , en: 'How do you prepare for a presentation?' }, seq: ['準備資料投影片', '練習說幾遍', '上台問好自我介紹', '清楚說明內容', '回答問題並道謝'], seqen: ['Prepare materials and slides', 'Practise a few times', 'Greet the audience and introduce yourself', 'Explain the content clearly', 'Answer questions and say thank you'],
      why: { s: '準備→練習→上台→說明→道謝。', f: '練習時計時;上台先問好、看著聽眾、聲音清楚;結束時說謝謝並回答提問。', en: 'Time yourself while practising; greet the audience, make eye contact, and speak clearly; finish by thanking them and answering questions.' } }
  ]
},

/* ══ 12 ══ 俗諺翻牌配對 ════════════════════════════ 語文·俗諺 ══ */
{
  /* ⚠ id 不可與第 8 款「台灣俗諺」(quiz·id:'proverb')相同 ——
     MG.best 是以 id 為鍵,撞名會讓兩款遊戲共用同一筆最佳成績、互相覆蓋,
     而且雲端 minigameScores 也是照 id 存,一旦寫進去就分不開了。 */
  id: 'proverb_match',
  tag: '本土語', tagEn: 'Taiwanese',   /* ★ v1.10.4 老師:關卡卡片左上角科目小標籤 */
  icon: '🔗',   /* ★ v1.9.3 翻牌 → 連連看(原 🀄) */
  color: '#f2a83c',
  subject: '語文 · 台灣俗諺', subjectEn: 'Language · Taiwanese',
  name: { s: '俗諺連連看', f: '俗諺連連看配對', en: 'Proverb Match' },   /* ★ v1.9.3 老師裁定改連連看(原 v1.7.0 s「俗諺翻翻樂」f「俗諺翻牌翻翻樂」) */   /* ★ v1.7.0 老師:關卡名稱重新設計得更活潑(原 s「俗諺翻牌」f「俗諺翻牌配對」) */
  diff: 3,
  skills: ['閱讀理解', '語文'], skillsEn: ['Reading', 'Language'],   /* ★ v1.9.3 不再考記憶 */
  thumb: '彰化老街.png',
  bgm: 'bgm-play',   /* ★ v1.30.0 老師需求:15 款各換不同戰鬥曲,依文化適宜性挑選—台灣俗諺連連看配知識王問答(原 bgm-avatar-card) */   /* ★ v1.3.0 遊戲中 BGM(index.html 的 <audio id>,沿用主程式既有曲) */
  amb: '花瓣飛起.gif',   /* ★ v1.3.0 題卡橫幅上的環境動態 GIF(沿用主程式素材,已驗 200) */
  story: {
    s: '阿嬤說的話,你記得幾句?',
    f: '老街的茶桌上,阿嬤一句一句念著台灣俗諺。她只念上半句,下半句要你自己接 —— 把左邊的上半句和右邊的下半句連起來。',
    en: 'How many of Grandma\'s sayings do you remember?'   /* ★ v1.11.0 英文版 */
  },
  goal: {
    s: '把上半句和下半句配成一對。',
    f: '認識台灣常用俗諺的完整句子與寓意,練習從語意與押韻判斷上下句的搭配。',
    en: 'Match the first half and second half of a proverb.'   /* ★ v1.11.0 英文版 */
  },
  how: {
    s: '先點左邊,再點右邊,連對就變綠!',
    f: '左邊是上半句、右邊是下半句。先點左邊一張,再點右邊你覺得相配的那張;連對會變綠並畫一條線,連錯會紅一下讓你重選。四對全連完就結算,一次都不錯就是滿分。',
    en: 'Tap left, then tap right. A match turns green!'   /* ★ v1.11.0 英文版 */
  },
  engine: 'match',
  pick: 3,   /* ★ v1.29.0 戰鬥模式:逐配對判定(連對 NPC−10、連錯玩家−10),3 回合×4 對=12 命中格,維持 3 ｜ ★ v1.7.0 題庫擴充後每局隨機抽 3 題(每次玩到的不同) */
  time: 90,
  /* ★ v1.9.0 老師裁定「甲・各關 +50」:俗諺池 70 句(上半|下半|意思),MG_GEN.match 每局從池隨機組 12 回合(每回合 4 對),再與原回合合併抽 pick */
  gen: 'match',
  pool: [
    ['好酒', '沉甕底', '好的東西留在最後面,要有耐心'],
    ['燒瓷的食缺', '織蓆的睏椅', '做那一行的人,自己反而用不到好東西'],
    ['食飯', '皇帝大', '吃飯的時候最重要,別打擾'],
    ['千金買厝', '萬金買厝邊', '好鄰居比房子更難得'],
    ['醫生驚治嗽', '土水驚抓漏', '每一行都有最難處理的事'],
    ['三分天註定', '七分靠拍拚', '運氣只佔一小部分,努力才是重點'],
    ['人情留一線', '日後好相見', '做人要留餘地,以後才好相處'],
    ['也著箠', '也著糜', '教小孩要有處罰也要有疼愛'],
    ['我食鹽', '較濟你食米', '我的經驗比你多很多'],
    ['目睭花花', '匏仔看做菜瓜', '看走眼,把東西看錯了'],
    ['頭過', '身就過', '開頭最難,過了就順利了'],
    ['龍交龍', '鳳交鳳', '什麼樣的人就交什麼樣的朋友'],
    ['樹頭徛予在', '毋驚樹尾做風颱', '根基站得穩,就不怕外面的風雨'],
    ['少年袂曉想', '食老毋成樣', '年輕時不努力,老了就會後悔'],
    ['田無溝', '水無流', '彼此沒有關係、不相往來'],
    ['一日徙栽', '三日徛黃', '常常換環境,很難安定下來'],
    ['食少有滋味', '食濟無趣味', '東西少一點反而珍貴,太多就沒意思'],
    ['早起三日', '當一工', '早起三天,就多出一天的時間'],
    ['家己種一欉', '較贏看別人', '自己動手做,比羨慕別人實在'],
    ['在家日日好', '出外朝朝難', '在家什麼都方便,出門在外處處難'],
    ['惡馬', '惡人騎', '再兇的人也有人治得了他'],
    ['猛虎', '袂當拄猴群', '再厲害的人也敵不過一大群人'],
    ['一句話', '三斤六重', '說出口的話很有份量,要謹慎'],
    ['天無', '絕人之路', '再困難也一定有辦法'],
    ['熟似', '賣無好價', '跟熟人做生意,反而賣不到好價錢'],
    ['生食都無夠', '哪有通曝乾', '連現在都不夠用了,哪能存起來'],
    ['細空毋補', '大空叫苦', '小問題不處理,變成大麻煩才後悔'],
    ['一年換', '二十四個頭家', '一直換工作,做什麼都不長久'],
    ['好心', '予雷唚', '一片好心卻沒有好報'],
    ['圓人會扁', '扁人會圓', '世事會變化,富的會窮、窮的也會富'],
    ['鴨母裝金', '也是扁喙', '外表再怎麼打扮,本質不會變'],
    ['六月芥菜', '假有心', '假裝關心,其實不是真心'],
    ['空喙', '哺舌', '光用嘴巴說,沒有實際行動'],
    ['一時風', '駛一時船', '看情況隨機應變'],
    ['三代粒積', '一代開空', '三代辛苦存的錢,一個敗家子就花光'],
    ['井水', '毋犯河水', '各管各的,互不干涉'],
    ['人牽毋行', '鬼牽溜溜走', '好話不聽,壞話一叫就跟著走'],
    ['一粒米', '百粒汗', '每一粒米都是農夫的汗水,要珍惜'],
    ['大目新娘', '看無灶', '東西明明在眼前卻找不到'],
    ['頭燒燒', '尾冷冷', '開始很熱情,後來就沒勁了'],
    ['人比人', '氣死人', '老是跟別人比較,只會讓自己生氣'],
    ['好狗', '毋擋路', '好人不會擋住別人的路'],
    ['一步', '一跤印', '做事踏實,一步一步來'],
    ['樹大', '分枝', '孩子長大了就各自成家'],
    ['飼老鼠', '咬布袋', '養了對自己有害的人'],
    ['見笑', '轉受氣', '因為丟臉反而生氣'],
    ['頂司管下司', '鋤頭管畚箕', '一層管一層,誰都有人管'],
    ['龜跤', '趖出來', '露出馬腳,秘密被發現了'],
    ['有喙講別人', '無喙講家己', '只會說別人的不是,不檢討自己'],
    ['食碗內', '說碗外', '受人照顧卻幫外人說話'],
    ['加減趁', '較袂散', '多少賺一點,才不會窮'],
    ['拍狗', '看主人', '要處罰人之前,先想想他的靠山'],
    ['賣茶講茶芳', '賣花講花紅', '人都會說自己的東西最好'],
    ['手抱孩兒', '才知父母時', '自己當了父母,才懂父母的辛苦'],
    ['天頂天公', '地下母舅公', '舅舅在家族裡的地位很重要'],
    ['寧做雞頭', '毋做牛尾', '寧願當小團體的領導,也不當大團體的跟班'],
    ['有借有還', '再借不難', '借東西要準時還,下次才借得到'],
    ['三跤貓', '笑一目狗', '自己也不怎麼樣,還笑別人'],
    ['死鴨仔', '硬喙桮', '明明錯了還死不承認'],
    ['心肝', '較大牛肺', '太貪心了'],
    ['舉頭三尺', '有神明', '做壞事天上都看得到'],
    ['春天', '後母面', '春天的天氣像後母的臉,說變就變'],
    ['白紙', '寫烏字', '白紙黑字,說話要算數'],
    ['骨力食栗', '貧惰吞瀾', '勤勞的人有得吃,懶惰的人只能流口水'],
    ['相分食有賰', '相搶食無份', '願意分享大家都夠吃,搶著吃反而沒得吃'],
    ['學好三年', '學歹三日', '學好的要很久,學壞的很快'],
    ['無風無搖', '倒大欉樹', '沒有徵兆卻突然出事'],
    ['頂厝教囝', '下厝囝乖', '看到別人被教訓,自己就學乖了'],
    ['得失土地公', '飼無雞', '得罪了地方上的重要人物,事情就難辦'],
    ['神仙拍鼓有時錯', '跤步踏差啥人無', '連神仙都會出錯,誰能不犯錯']
  ],
  rounds: [
    { q: { s: '把成對的俗諺找出來!', f: '連連看:把同一句俗諺的上半句和下半句連起來。', en: 'Find the matching Taiwanese sayings!' },
      pairs: [
        ['一樣米', '飼百樣人'],   /* ★ v1.3.1 原「一枝草一點露」「吃果子拜樹頭」與第 8 款解謎重複,換句 */
        ['好天著存', '雨來糧'],
        ['做牛著拖', '做人著磨'],
        ['近廟', '欺神']
      ],
      why: { s: '這些都是阿公阿嬤常說的台灣話喔!',
             f: '「一樣米飼百樣人」說同樣環境會養出各種不同個性的人;「好天著存雨來糧」教人平時就要儲蓄、未雨綢繆;「做牛著拖,做人著磨」說人生本就要努力;「近廟欺神」指太熟悉反而不懂珍惜。',
             en: "These are things grandparents often say in Taiwanese! \"The same rice feeds a hundred kinds of people\" means the same environment raises very different personalities; \"Store grain on sunny days for rainy ones\" teaches saving ahead of need; \"An ox must pull, a person must strive\" means life takes effort; \"Too close to the temple, you stop respecting the gods\" means familiarity can breed carelessness." } },
    { q: { s: '再來一組,加油!', f: '第二組俗諺配對,難度稍高。', en: 'Another set — you can do it!' },
      pairs: [
        ['戲棚下', '徛久人的'],
        ['花無百日紅', '人無千日好'],
        ['有量', '才有福'],
        ['惜花連盆', '惜囝連孫']   /* ★ v1.3.1 原「三年一閏好歹照輪」與第 8 款重複,換句 */
      ],
      why: { s: '這些話都在說做人的道理。',
             f: '「戲棚下徛久人的」指堅持到最後才是贏家;「花無百日紅」提醒盛極必衰;「有量才有福」說度量大的人有福氣;「惜花連盆,惜囝連孫」形容愛屋及烏、疼孩子連孫子一起疼。',
             en: "These sayings are about how to live well. \"Whoever stands longest under the stage wins\" means persistence pays off; \"No flower blooms for a hundred days\" warns that nothing stays at its peak forever; \"Only the generous are blessed\"; \"Love the flower, love the pot too\" means real love for someone extends to their whole family." } },
    { q: { s: '最後一組!', f: '第三組俗諺配對。', en: 'The last set!' },
      pairs: [
        ['三日無餾', '爬上樹'],   /* ★ v1.3.1 原「一人一家代公媽隨人祀」與第 8 款重複,換句 */
        ['食緊', '挵破碗'],
        ['敢做敢當', '毋通牽拖'],
        ['細漢偷挽匏', '大漢偷牽牛']
      ],
      why: { s: '小時候的習慣長大很難改喔!',
             f: '「細漢偷挽匏,大漢偷牽牛」是最著名的家教俗諺,強調小惡不改終成大過;「三日無餾,爬上樹」說學過的東西三天不複習就會忘光;「食緊挵破碗」即欲速則不達;「敢做敢當,毋通牽拖」教人負責、不推卸。',
             en: "Childhood habits are hard to change once you grow up! \"Steal a gourd as a child, steal an ox as an adult\" is the most famous saying about fixing small faults before they grow into big ones; \"Skip review for three days and it climbs a tree\" means skills fade fast without practice; \"Eat too fast and you break the bowl\" means haste makes waste; \"Own up to what you do, don't make excuses.\"" } },
    { q: { s: "再來一組俗諺配對!", f: "連連看:把同一句俗諺的上半句和下半句連起來。", en: "One more set of proverb matching!" },
      pairs: [["一兼二顧", "摸蜊仔兼洗褲"], ["生雞卵無", "放雞屎有"], ["人兩腳", "錢四腳"], ["龜笑鱉", "無尾"]],
      why: { s: "這些話都很有畫面喔!", f: "「一兼二顧,摸蜊仔兼洗褲」一舉兩得;「生雞卵無,放雞屎有」沒貢獻只會製造麻煩;「人兩腳,錢四腳」錢很難追;「龜笑鱉無尾」五十步笑百步。",
      en: "These sayings paint a vivid picture! \"Catch clams while washing your pants\" means killing two birds with one stone; \"Lays no eggs but makes a mess\" describes someone who contributes nothing but causes trouble; \"People have two legs, money has four\" means money is always hard to catch up to; \"The turtle laughs at the turtle with no tail\" is the pot calling the kettle black." } },
    { q: { s: "再來一組俗諺配對!", f: "連連看:把同一句俗諺的上半句和下半句連起來。", en: "One more set of proverb matching!" },
      pairs: [["未食五月粽", "破裘毋甘放"], ["三人共五目", "日後無長短腳話"], ["有樣看樣", "無樣家己想"], ["贏贏筊", "搏到輸"]],
      why: { s: "生活裡的小道理。", f: "「未食五月粽,破裘毋甘放」端午前天氣還會冷;「三人共五目,日後無長短腳話」事前講清楚事後不抱怨;「有樣看樣,無樣家己想」有榜樣就學、沒有就自己想;「贏贏筊搏到輸」該收手不收手。",
      en: "Small wisdom for everyday life. \"Don't put away your coat before the Dragon Boat rice dumplings\" means it can still turn cold; \"Three people, five eyes watching — no arguing afterward\" means agree clearly up front so no one complains later; \"Follow the example if there is one, work it out yourself if not\"; \"Keep gambling while you're winning until you lose it all\" warns against not knowing when to stop." } },
    { q: { s: "再來一組俗諺配對!", f: "連連看:把同一句俗諺的上半句和下半句連起來。", en: "One more set of proverb matching!" },
      pairs: [["天公", "疼憨人"], ["慢牛", "厚屎尿"], ["家和", "萬事興"], ["一支喙", "糊瘰瘰"]],
      why: { s: "做人做事的智慧。", f: "「天公疼憨人」老天眷顧老實人;「慢牛厚屎尿」拖拖拉拉藉口多;「家和萬事興」家庭和睦事事順;「一支喙糊瘰瘰」只會出嘴不會做。",
      en: "Wisdom for how to live and work. \"Heaven favors the honest fool\" means the sincere are looked after; \"A slow ox always has excuses\" describes someone who stalls with reasons; \"A harmonious family thrives in everything\"; \"All mouth, no hands\" describes someone who only talks and never does the work." } },
    { q: { s: "再來一組俗諺配對!", f: "連連看:把同一句俗諺的上半句和下半句連起來。", en: "One more set of proverb matching!" },
      pairs: [["近山剉無柴", "近溪擔無水"], ["歹歹馬", "也有一步踢"], ["人若衰", "種匏仔生菜瓜"], ["乞食", "也有三年好運"]],
      why: { s: "運氣和努力都很重要。", f: "「近山剉無柴,近溪擔無水」身邊有資源卻不會用;「歹歹馬也有一步踢」再差的人也有專長;「人若衰,種匏仔生菜瓜」倒楣時事事不順;「乞食也有三年好運」每個人都會遇到好運。",
      en: "Both luck and effort matter. \"Near the mountain but no firewood, near the river but no water\" means having resources close by yet failing to use them; \"Even a bad horse can land one good kick\" means everyone has some talent; \"When luck turns bad, even gourd seeds grow into loofahs\" describes when nothing goes right; \"Even a beggar has three good years\" means good luck comes to everyone eventually." } },
    { q: { s: "再來一組俗諺配對!", f: "連連看:把同一句俗諺的上半句和下半句連起來。", en: "One more set of proverb matching!" },
      pairs: [["一人主張", "不如兩人思量"], ["嚴官府", "出厚賊"], ["錢無兩個", "袂響"], ["好話一句", "三冬暖"]],
      why: { s: "一起想辦法比較好。", f: "「一人主張,不如兩人思量」商量勝過獨斷;「嚴官府出厚賊」管太嚴反而出更多問題;「錢無兩個袂響」一個銅板不會響,吵架是兩邊的事;「好話一句三冬暖」一句好話讓人溫暖很久。",
      en: "Working things out together beats deciding alone. \"One person's plan is never as good as two people thinking together\" means two heads are better than one; \"A too-strict government breeds more thieves\" warns that being overly harsh can backfire; \"One coin alone makes no sound\" means it takes two sides to make a quarrel; \"One kind word keeps you warm for three winters.\"" } },
    { q: { s: "再來一組俗諺配對!", f: "連連看:把同一句俗諺的上半句和下半句連起來。", en: "One more set of proverb matching!" },
      pairs: [["做雞著筅", "做人著反"], ["牛牽到北京", "猶原是牛"], ["會曉偷食", "袂曉拭喙"], ["一年培墓", "一年少人"]],
      why: { s: "要肯做、要用心。", f: "「做雞著筅,做人著反」做人要勤勞翻身;「牛牽到北京猶原是牛」本性難改;「會曉偷食,袂曉拭喙」做了壞事不會掩飾;「一年培墓,一年少人」感嘆親人一年年變少,要珍惜。",
      en: "Effort and sincerity matter. \"A chicken must scratch, a person must strive\" means hard work is essential; \"Lead an ox all the way to Beijing and it's still an ox\" means a person's true nature never changes; \"Knows how to steal a bite but not how to wipe the mouth\" describes doing wrong without covering your tracks; \"Tending the family graves, there are fewer people each year\" is a reminder to cherish loved ones while you can." } }
  ]
},

/* ══ 13 ══ 算數大進擊 ════════════════════════════ 數學·心算 ══ */
/* 老師指定 A:「天上掉下許多候選答案,點擊正確答案加分,點到錯的扣分。」
   ★ v1.4.0(老師:改名「算數大進擊」、點擊改射擊、題目增加且不重複、較難題發光雙倍、答錯爆炸炸掉附近):
     - id 維持 'coinrush'(MG.best 與雲端 minigameScores 以 id 為鍵,改 id 會讓既有成績斷開);
     - good 條目可為字串或 { t:'算式', hard:true }:hard = 金框發光、命中算 2 分;
     - 六回合 good/bad 全部字串不重複(建置腳本驗證);
     - 誤擊爆炸與射擊特效在 index.html 引擎 G。 */
{
  id: 'coinrush',
  tag: '數學', tagEn: 'Math',   /* ★ v1.10.4 老師:關卡卡片左上角科目小標籤 */
  icon: '🎯',
  color: '#f2a83c',
  subject: '數學 · 心算與判斷', subjectEn: 'Math · Mental math',
  name: { s: '算數大進擊', f: '算數大進擊!', en: 'Math Blast' },   /* ★ v1.7.0 老師:關卡名稱重新設計得更活潑(原 s「算數大進擊」f「算數大進擊」) */
  diff: 4,
  skills: ['反應', '心算'], skillsEn: ['Reflex', 'Mental math'],
  thumb: '不可思議超商.png',
  bgm: 'bgm-king-challenge-2',   /* ★ v1.30.0 老師需求:15 款各換不同戰鬥曲,依文化適宜性挑選—心算判斷無特定文化配知識王問答第二軌(原 bgm-shop) */   /* ★ v1.3.0 遊戲中 BGM(index.html 的 <audio id>,沿用主程式既有曲) */
  amb: '鑽石.gif',   /* ★ v1.3.0 題卡橫幅上的環境動態 GIF(沿用主程式素材,已驗 200) */
  story: {
    s: '算式從天上掉下來,瞄準算對的射下去!',
    f: '不可思議超商的招牌被風吹翻,寫著算式的知識幣像雨一樣灑下來。你手上有一把光彈砲 —— 只射「算對」的算式;射到算錯的會爆炸,把附近的幣都炸掉!',
    en: 'Sums fall from the sky. Shoot only the correct ones!'   /* ★ v1.11.0 英文版 */
  },
  goal: {
    s: '快速算出對錯,只射對的。',
    f: '在時間壓力下快速判斷算式正誤,由加法逐關進到減、乘、除、小數、分數,訓練心算速度與抑制衝動(看到就射)的專注力。',
    en: 'Quickly tell right from wrong and shoot only the right ones.'   /* ★ v1.11.0 英文版 */
  },
  how: {
    s: '點算式就會射出紅色射線!射對放煙火、射錯會爆炸。',   /* ★ v1.9.7 */
    f: '算式不斷從上方落下,點選它就從底部射出紅色射線。射中「算得對」的加 1 分,還會放煙火把旁邊算錯的一起炸掉(對的不會被炸);射到算錯的會爆炸,連同附近的算式(包括對的)一起炸掉,還會扣分。沒射到的不扣分,放心讓它掉走。六關由加法一路到分數,題目每次都不一樣。',
    en: 'Tap a sum to shoot a red beam! Right ones give fireworks, wrong ones explode.'   /* ★ v1.11.0 英文版 */
  },
  engine: 'react',
  time: 26,
  /* ★ v1.6.0 老師:六關依序 加法→加減→加減乘→加減乘除→+小數→+分數;每關題目即時隨機生成(index.html _reactGen),
     本回合不重複;取消雙倍發光。ops 鍵值:add/sub/mul/div/dec/frac。 */
  rounds: [
    { q: { s: '第一關:射下算對的加法!', f: '第一關:加法。射中結果正確的算式,錯的不要碰。', en: 'Round 1: Shoot the correct addition sums!' },   /* ★ v1.13.0 英文版 */
      sec: 30, need: 3, /* ★ v1.83.0(老師需求「每回合給30秒,共射擊3次(無論正確或錯誤)就結束」,取代 v1.82.0 的 sec:60/need:15)— need 現在的單位是「總出手次數」不分對錯(見 index.html _reactHit/_reactFinish 的改動),不是「正確次數」;老師六回合「依照原本設計不同難度」指的是 ops(運算子組合由淺入深),與 sec/need 這兩個數字無關,六回合這兩個數字統一。 */ ops: ['add'],
      tip: { s: '只射對的!', f: '算錯的不要射,會爆炸扣分', en: 'Only shoot the correct ones!' },
      why: { s: '個位加起來超過 10 要進位。', f: '兩位數加法先算個位,滿十進一;例如 47+35:7+5=12 進一位,4+3+1=8 ⇒ 82。', en: "When the ones digits add to more than 10, carry the extra 1." } },
    { q: { s: '第二關:加法＋減法!', f: '第二關:加法與減法混合,注意進位與退位。', en: 'Round 2: Addition and subtraction!' },
      sec: 30, need: 3, /* ★ v1.83.0(老師需求「每回合給30秒,共射擊3次(無論正確或錯誤)就結束」,取代 v1.82.0 的 sec:60/need:15)— need 現在的單位是「總出手次數」不分對錯(見 index.html _reactHit/_reactFinish 的改動),不是「正確次數」;老師六回合「依照原本設計不同難度」指的是 ops(運算子組合由淺入深),與 sec/need 這兩個數字無關,六回合這兩個數字統一。 */ ops: ['add', 'sub'],
      tip: { s: '看清楚是加還是減', f: '先看符號,再算個位', en: 'Watch the sign — plus or minus?' },
      why: { s: '減法個位不夠減要向十位借。', f: '52−18:個位 2 不夠減 8,向十位借 1 變 12−8=4,十位 4−1=3 ⇒ 34。', en: 'When the ones digit is not enough to subtract, borrow 1 from the tens.' } },
    { q: { s: '第三關:加、減、乘!', f: '第三關:加減乘混合,乘法口訣要反射出來。', en: 'Round 3: Add, subtract, multiply!' },
      sec: 30, need: 3, /* ★ v1.83.0(老師需求「每回合給30秒,共射擊3次(無論正確或錯誤)就結束」,取代 v1.82.0 的 sec:60/need:15)— need 現在的單位是「總出手次數」不分對錯(見 index.html _reactHit/_reactFinish 的改動),不是「正確次數」;老師六回合「依照原本設計不同難度」指的是 ops(運算子組合由淺入深),與 sec/need 這兩個數字無關,六回合這兩個數字統一。 */ ops: ['add', 'sub', 'mul'],
      tip: { s: '乘法口訣要熟', f: '看到 6×7 直接反射 42', en: 'Know your times tables!' },
      why: { s: '乘法口訣背熟,判斷就快。', f: '乘法口訣熟練後判斷正誤比重算快很多;兩位數乘一位數可以拆開:12×6 = 10×6 + 2×6 = 72。', en: 'Know your multiplication facts well and you can judge faster than recalculating.' } },
    { q: { s: '第四關:加減乘除全上!', f: '第四關:四則運算全部登場,除法想成乘法反過來。', en: 'Round 4: All four operations!' },
      sec: 30, need: 3, /* ★ v1.83.0(老師需求「每回合給30秒,共射擊3次(無論正確或錯誤)就結束」,取代 v1.82.0 的 sec:60/need:15)— need 現在的單位是「總出手次數」不分對錯(見 index.html _reactHit/_reactFinish 的改動),不是「正確次數」;老師六回合「依照原本設計不同難度」指的是 ops(運算子組合由淺入深),與 sec/need 這兩個數字無關,六回合這兩個數字統一。 */ ops: ['add', 'sub', 'mul', 'div'],
      tip: { s: '除法想成「幾個幾」', f: '45÷5 想成 5 乘幾等於 45', en: 'Think of division as "how many groups of".' },
      why: { s: '除法就是乘法反過來。', f: '45÷5 想成「5 乘幾等於 45」;超過九九乘法先湊整數:96÷8 → 80÷8=10,再 16÷8=2,合起來 12。', en: 'Division is just multiplication in reverse.' } },
    { q: { s: '第五關:加上小數!', f: '第五關:四則運算加入小數,小數點要對齊。', en: 'Round 5: Add decimals!' },
      sec: 30, need: 3, /* ★ v1.83.0(老師需求「每回合給30秒,共射擊3次(無論正確或錯誤)就結束」,取代 v1.82.0 的 sec:60/need:15)— need 現在的單位是「總出手次數」不分對錯(見 index.html _reactHit/_reactFinish 的改動),不是「正確次數」;老師六回合「依照原本設計不同難度」指的是 ops(運算子組合由淺入深),與 sec/need 這兩個數字無關,六回合這兩個數字統一。 */ ops: ['add', 'sub', 'mul', 'div', 'dec'],
      tip: { s: '小數點對齊再算', f: '小數加減要對齊小數點', en: 'Line up the decimal points first.' },
      why: { s: '小數加減要把小數點對齊。', f: '小數加減先對齊小數點再像整數一樣算;小數乘整數先當整數算,最後再點回小數點(2.5×3:25×3=75 → 7.5)。', en: 'Line up the decimal points before adding or subtracting.' } },
    { q: { s: '第六關:加上分數!', f: '第六關:四則運算加入分數,等值分數與分數比大小。', en: 'Round 6: Add fractions!' },
      sec: 180, need: 9999, /* ★ v1.83.0(老師需求「第六回合沒有射擊次數上限,直到任一方倒下」,取代 v1.82.0 的 need:15)— need 給極大值(9999)當「事實上沒有出手次數上限」;sec 給 180 秒當保底安全網(避免真的卡住開發環境),正常情況下這個安全網幾乎用不到——真正的結束交給既有、完全獨立運作的 HP 歸零判定(mgBattleHit→mgBattleCheckKO→mgBattleEnd),打到任一方倒下當場結束,不看這裡的秒數或次數。 */ ops: ['add', 'sub', 'mul', 'div', 'frac'],
      tip: { s: '分母越大一份越小', f: '等值分數=分子分母同乘一數', en: 'The bigger the denominator, the smaller each piece.' },
      why: { s: '分母越大,一份反而越小喔!', f: '等值分數是分子分母同乘(或同除)一個數:1/2 = 2/4 = 3/6;比大小要通分或交叉相乘:1/2 vs 1/3 → 1×3 > 1×2,所以 1/2 較大。3/8 = 0.375。', en: 'The bigger the denominator, the smaller each piece is!' } }
  ]
},

/* ══ 14 ══ 指南宮步道迷宮 ══════════════════════ 社會·方位判讀 ══ */
/* 老師指定 B:「走過的地方不能再走且要經過正確答案。」
   地圖用字串一行一列:S 起點 / G 終點 / # 牆 / . 空地 / 字母=答案格(查 marks)
   ★ v1.3.1(老師:「難度太低、內容太單調、提示要加強」):
     - 3 關 5×5 → 6 關 6×6,每關 3 正解 + 3 陷阱,牆 8~11 格;
     - 六張圖全部由 /home/claude/work/gen/mazegen2.py 搜尋+驗證:有解(踩完 3 正解、不踩陷阱、不重複走)、
       必走路徑比最短路徑多 4~8 步(一定要繞)、解法數 11→3 遞減(越後面越難);
     - 正解／陷阱格在踩到之前**長得一模一樣**(v1.3.0 之前金框=正解、紅框=陷阱,等於直接公布答案);
     - 每關新增 hint(雙版),配合 index.html 的「💡 提示」鈕:第一下顯示文字提示、第二下亮一格正解 3 秒。
   ⚠ 手寫地圖極容易做出無解關卡,改圖後務必重跑 mazegen2.py 的 solve() 驗證。 */
{
  id: 'maze',
  tag: '跨領域', tagEn: 'Cross-subject',   /* ★ v1.10.4 老師:關卡卡片左上角科目小標籤 */
  icon: '🗿',
  color: '#c9a227',
  subject: '跨領域 · 地理×自然×節日', subjectEn: 'Cross-subject · Geography×Science×Festivals',   /* ★ v1.9.6 題組擴充為跨領域(原「社會 · 台灣地理」) */
  name: { s: '迷宮探險王', f: '指南宮步道迷宮探險', en: 'Maze Explorer' },   /* ★ v1.7.0 老師:關卡名稱重新設計得更活潑(原 s「指南宮步道迷宮」f「指南宮步道迷宮」) */
  diff: 5,
  skills: ['邏輯推理', '空間方位'], skillsEn: ['Logic', 'Space'],
  thumb: '樟湖步道(精美版).png',
  bgm: 'bgm-boss-02',   /* ★ v1.30.0 老師需求:15 款各換不同戰鬥曲,依文化適宜性挑選—跨國地理(台/日/韓/泰/埃及/世界河川山岳)不專屬單一文化,配中性 BOSS戰02(原 bgm-adv-march) */   /* ★ v1.3.0 遊戲中 BGM(index.html 的 <audio id>,沿用主程式既有曲) */
  amb: '秋天楓葉飄落.gif',   /* ★ v1.3.0 題卡橫幅上的環境動態 GIF(沿用主程式素材,已驗 200) */
  story: {
    s: '走上指南宮的階梯,別走回頭路!',
    f: '一千多階的指南宮步道在濃霧中分岔了。石燈籠上刻著題目,只有踩過寫著正確答案的石板才能通行 —— 而且走過的石板會沉下去,回不了頭。',
    en: 'Climb the Zhinan Temple steps. No going back!'   /* ★ v1.11.0 英文版 */
  },
  goal: {
    s: '一邊走迷宮一邊挑出正確答案。',
    f: '在有限的路徑選擇中同時處理「走法規劃」與「知識判斷」,訓練前瞻思考:走這一步之前,要先想到後面還走不走得通。',
    en: 'Walk the maze and step on the correct answers.'   /* ★ v1.11.0 英文版 */
  },
  how: {
    s: '點旁邊白框的格子往前走,走過的不能再走。要踩到 3 個正確答案才能到終點🏁;石板上的字看起來都一樣,要自己判斷對不對!卡住可以按💡提示或↺重走。',
    f: '從 🚩 出發,每次只能走到上下左右相鄰的格子(白框標示可走)。走過的格子會沉下去不能再走,所以要先想好路線。每關有 3 個正確答案和 3 個陷阱,踩到之前長得一樣;必須踩過全部正確答案才能走進 🏁(答案還沒收齊時終點會請你繼續走),踩到陷阱會扣分但還能繼續。「💡 提示」第一下給文字線索、第二下亮出一個正確答案;走不通時按「↺ 重走這一關」。',
    en: 'Tap a white-framed tile to move. You cannot step back. Step on 3 correct answers to reach 🏁. Use 💡 for a hint or ↺ to restart.'   /* ★ v1.11.0 英文版 */
  },
  engine: 'maze',
  time: 150,
  levels: [
    { q: { s: '踩過 3 個「台灣的縣市」再到終點!', f: '第一關:只有台灣的縣市是正確答案,踩過全部 3 個再走到終點。', en: 'Step on 3 counties and cities in Taiwan to reach the finish!' },
      rows: ['#S##.#',
             '...f#.',
             '.be#..',
             'c.....',
             '##da..',
             '..#..G'],
      marks: {
        a: { t:'南投', ten:'Nantou', ok:true  },
        b: { t:'花蓮', ten:'Hualien', ok:true  },
        c: { t:'雲林', ten:'Yunlin', ok:true  },
        d: { t:'北海道', ten:'Hokkaido', ok:false },
        e: { t:'首爾', ten:'Seoul', ok:false },
        f: { t:'曼谷', ten:'Bangkok', ok:false }
      },
      /* ★ v1.7.0 每關另備 2 組替代題組(marks+why),startGame 隨機挑原組或替代組 ⇒ 每次玩內容不同;地圖與提示沿用 */
      variants: [
      /* ★ v1.9.7(老師裁定丁・三)第 5 批 +2 組:課堂複習(六上電磁/五下動物/四下水與地表/五下期中/機關王)*/
      { cr: '6a4', q: { s: '踩過 3 個「會被磁鐵吸的」再到終點!', f: '會被磁鐵吸的東西:踩過 3 個再走到終點。', en: 'Step on 3 things a magnet attracts to reach the finish!' },
        marks: { a:{t:'鐵釘', ten:'iron nail',ok:true}, b:{t:'迴紋針', ten:'paper clip',ok:true}, c:{t:'鋼棉', ten:'steel wool',ok:true}, d:{t:'鋁湯匙', ten:'aluminium spoon',ok:false}, e:{t:'銅線', ten:'copper wire',ok:false}, f:{t:'塑膠尺', ten:'plastic ruler',ok:false} },
        hint: { s: '只有含「鐵」的東西才會被吸!', f: '提示:磁鐵吸鐵、鈷、鎳;鋁、銅是金屬但不含鐵,塑膠更不會。', en: 'Only things containing iron get pulled by a magnet!' },
        why: { s: '鐵釘、迴紋針、鋼棉含鐵。', f: '磁鐵只吸引磁性材料(鐵、鈷、鎳);鋁湯匙、銅線雖是金屬卻不會被吸,塑膠尺不是金屬。', en: 'Iron nails, paper clips and steel wool contain iron. Aluminium and copper are metals but don\'t contain iron, and plastic isn\'t a metal at all.' } },
      { cr: '6a4', q: { s: '踩過 3 個「電磁鐵的應用」再到終點!', f: '生活中用到電磁鐵或馬達的東西:踩過 3 個再走到終點。', en: 'Step on 3 things that use electromagnets to reach the finish!' },
        marks: { a:{t:'電鈴', ten:'electric bell',ok:true}, b:{t:'馬達', ten:'motor',ok:true}, c:{t:'磁浮列車', ten:'maglev train',ok:true}, d:{t:'鉛筆', ten:'pencil',ok:false}, e:{t:'木椅', ten:'wooden chair',ok:false}, f:{t:'玻璃杯', ten:'glass cup',ok:false} },
        hint: { s: '會動、會響、要插電的東西,裡面常有電磁鐵!', f: '提示:電鈴靠電磁鐵反覆吸放、馬達靠電流與磁力轉動、磁浮列車靠磁力浮起;鉛筆、木椅、玻璃杯不用電。', en: 'Things that move, buzz, or plug in often have an electromagnet inside!' },
        why: { s: '電鈴、馬達、磁浮列車用到電磁鐵。', f: '電鈴利用電磁鐵通電斷電反覆敲擊,電動機(馬達)靠電流與磁場交互作用轉動,磁浮列車靠磁力吸引與排斥懸浮前進;鉛筆、木椅、玻璃杯與電磁無關。', en: 'Doorbells, motors and maglev trains all use electromagnets. Pencils, wooden chairs and glass cups have nothing to do with electromagnetism.' } },
      /* ★ v1.9.6(老師 2026-09-06)第 4 批 +4 組「跨領域題組」:自帶 q/hint/why(startGame 的 variant 覆蓋機制 v1.7.0 已支援),地圖 rows 沿用 */
      { q: { s: '踩過 3 個「光的三原色」再到終點!', f: '光的三原色:紅、綠、藍。踩過這 3 個顏色再走到終點。', en: 'Step on the 3 primary colours of light to reach the finish!' },
        marks: { a:{t:'紅光', ten:'red light',ok:true}, b:{t:'綠光', ten:'green light',ok:true}, c:{t:'藍光', ten:'blue light',ok:true}, d:{t:'黃光', ten:'yellow light',ok:false}, e:{t:'紫光', ten:'purple light',ok:false}, f:{t:'白光', ten:'white light',ok:false} },
        hint: { s: '電視和手機螢幕就是靠這三種光混出所有顏色!', f: '提示:光的三原色是紅(R)、綠(G)、藍(B),三種光加在一起會變成白光;黃光、紫光、白光都是混合出來的。', en: 'TV and phone screens mix just these three colours of light to make every colour!' },
        why: { s: '紅、綠、藍三種光混合成所有顏色。', f: '光的三原色是紅、綠、藍(RGB),螢幕上每個小點都由這三色組成;紅+綠=黃、紅+藍=紫(洋紅)、三色全加=白,所以黃、紫、白都不是原色。', en: 'Red, green and blue mix together to make every colour of light. Yellow, purple and white are all made by mixing two or more of the primary colours.' } },
      { q: { s: '踩過 3 個「顏料的三原色」再到終點!', f: '顏料的三原色:紅、黃、藍。踩過這 3 個顏色再走到終點。', en: 'Step on the 3 primary colours of paint to reach the finish!' },
        marks: { a:{t:'紅色', ten:'red',ok:true}, b:{t:'黃色', ten:'yellow',ok:true}, c:{t:'藍色', ten:'blue',ok:true}, d:{t:'綠色', ten:'green',ok:false}, e:{t:'橙色', ten:'orange',ok:false}, f:{t:'紫色', ten:'purple',ok:false} },
        hint: { s: '畫圖用的顏料,哪三種顏色沒辦法用別的顏色調出來?', f: '提示:美術課的顏料三原色是紅、黃、藍;綠、橙、紫都是兩種原色調出來的「二次色」。', en: 'Which three paint colours can\'t be mixed from any other colours?' },
        why: { s: '紅、黃、藍是調不出來的顏料原色。', f: '顏料(色料)三原色是紅、黃、藍:紅+黃=橙、黃+藍=綠、紅+藍=紫,所以綠、橙、紫是混色來的;印刷更精確的說法是洋紅、黃、青。', en: 'Red, yellow and blue are paint\'s primary colours — they can\'t be mixed from anything else. Green, orange and purple are all made by mixing two primary colours together.' } },
      { q: { s: '踩過 3 個「台灣的傳統節日」再到終點!', f: '台灣的傳統節日:踩過 3 個再走到終點,外國的節日不算。', en: 'Step on 3 traditional Taiwanese festivals to reach the finish!' },
        marks: { a:{t:'端午節', ten:'Dragon Boat Festival',ok:true}, b:{t:'中秋節', ten:'Mid-Autumn Festival',ok:true}, c:{t:'春節', ten:'Lunar New Year',ok:true}, d:{t:'萬聖節', ten:'Halloween',ok:false}, e:{t:'感恩節', ten:'Thanksgiving',ok:false}, f:{t:'聖誕節', ten:'Christmas',ok:false} },
        hint: { s: '跟著農曆過的節日才是台灣傳統節日喔!', f: '提示:端午、中秋、春節都依農曆計算,是華人傳統節日;萬聖節、感恩節、聖誕節來自西方國家。', en: 'Only festivals that follow the lunar calendar count as traditional Taiwanese festivals!' },
        why: { s: '端午、中秋、春節是台灣傳統節日。', f: '端午節(農曆五月初五)划龍舟吃粽子、中秋節(八月十五)賞月吃月餅、春節(正月初一)過年;萬聖節、感恩節、聖誕節是西方節日。', en: 'Dragon Boat Festival, Mid-Autumn Festival and Lunar New Year are traditional Taiwanese festivals. Halloween, Thanksgiving and Christmas all come from Western countries.' } },
      { q: { s: '踩過 3 個「二十四節氣」再到終點!', f: '二十四節氣:踩過 3 個節氣再走到終點,一般節日不算。', en: 'Step on 3 of the 24 solar terms to reach the finish!' },
        marks: { a:{t:'立春', ten:'Start of Spring',ok:true}, b:{t:'夏至', ten:'Summer Solstice',ok:true}, c:{t:'冬至', ten:'Winter Solstice',ok:true}, d:{t:'元宵', ten:'Lantern Festival',ok:false}, e:{t:'端午', ten:'Dragon Boat Festival',ok:false}, f:{t:'中秋', ten:'Mid-Autumn Festival',ok:false} },
        hint: { s: '節氣是古人看太陽位置定的,一年有 24 個;有「節」字的節日不是節氣。', f: '提示:立春、夏至、冬至是二十四節氣;元宵、端午、中秋是節日,不是節氣。', en: 'Solar terms mark the sun\'s position through the year — there are 24 of them. Ordinary festivals don\'t count!' },
        why: { s: '立春、夏至、冬至是節氣。', f: '二十四節氣依太陽在黃道的位置劃分,用來指導農事;立春是一年之始、夏至白天最長、冬至白天最短。元宵、端午、中秋則是農曆節日。', en: 'Start of Spring, Summer Solstice and Winter Solstice are solar terms. Lantern Festival, Dragon Boat Festival and Mid-Autumn Festival are lunar calendar festivals, not solar terms.' } },
      /* ★ v1.9.0 第 3 批 +5 組 */
      { marks: { a: { t:'新竹', ten:'Hsinchu', ok: true }, b: { t:'台南', ten:'Tainan', ok: true }, c: { t:'宜蘭', ten:'Yilan', ok: true }, d: { t:'大阪', ten:'Osaka', ok: false }, e: { t:'上海', ten:'Shanghai', ok: false }, f: { t:'馬尼拉', ten:'Manila', ok: false } },
        why: { s: '新竹、台南、宜蘭是台灣的縣市。', f: '新竹市、台南市、宜蘭縣都在台灣;大阪在日本、上海在中國、馬尼拉是菲律賓首都。', en: 'Hsinchu, Tainan and Yilan are correct; Osaka, Shanghai and Manila are not.' } },
      { marks: { a: { t:'高雄', ten:'Kaohsiung', ok: true }, b: { t:'花蓮', ten:'Hualien', ok: true }, c: { t:'桃園', ten:'Taoyuan', ok: true }, d: { t:'京都', ten:'Kyoto', ok: false }, e: { t:'釜山', ten:'Busan', ok: false }, f: { t:'河內', ten:'Hanoi', ok: false } },
        why: { s: '高雄、花蓮、桃園是台灣的縣市。', f: '高雄市、桃園市是直轄市,花蓮是縣;京都、釜山、河內分別在日本、韓國、越南。', en: 'Kaohsiung, Hualien and Taoyuan are correct; Kyoto, Busan and Hanoi are not.' } },
      { marks: { a: { t:'台東', ten:'Taitung', ok: true }, b: { t:'彰化', ten:'Changhua', ok: true }, c: { t:'新北', ten:'New Taipei', ok: true }, d: { t:'沖繩', ten:'Okinawa', ok: false }, e: { t:'吉隆坡', ten:'Kuala Lumpur', ok: false }, f: { t:'雅加達', ten:'Jakarta', ok: false } },
        why: { s: '台東、彰化、新北都在台灣。', f: '台東縣、彰化縣、新北市是台灣行政區;沖繩是日本的縣,吉隆坡、雅加達是馬來西亞與印尼首都。', en: 'Taitung, Changhua and New Taipei are correct; Okinawa, Kuala Lumpur and Jakarta are not.' } },
      { marks: { a: { t:'澎湖', ten:'Penghu', ok: true }, b: { t:'雲林', ten:'Yunlin', ok: true }, c: { t:'苗栗', ten:'Miaoli', ok: true }, d: { t:'廣州', ten:'Guangzhou', ok: false }, e: { t:'曼谷', ten:'Bangkok', ok: false }, f: { t:'東京', ten:'Tokyo', ok: false } },
        why: { s: '澎湖、雲林、苗栗是台灣的縣。', f: '澎湖縣、雲林縣、苗栗縣皆屬台灣;廣州在中國、曼谷在泰國、東京是日本首都。', en: 'Penghu, Yunlin and Miaoli are correct; Guangzhou, Bangkok and Tokyo are not.' } },
      { marks: { a: { t:'基隆', ten:'Keelung', ok: true }, b: { t:'嘉義', ten:'Chiayi', ok: true }, c: { t:'南投', ten:'Nantou', ok: true }, d: { t:'香港', ten:'Hong Kong', ok: false }, e: { t:'名古屋', ten:'Nagoya', ok: false }, f: { t:'新德里', ten:'New Delhi', ok: false } },
        why: { s: '基隆、嘉義、南投是台灣的縣市。', f: '基隆市、嘉義市、南投縣在台灣;香港是中國特別行政區,名古屋在日本,新德里是印度首都。', en: 'Keelung, Chiayi and Nantou are correct; Hong Kong, Nagoya and New Delhi are not.' } },

        { marks: { a:{t:"台中", ten:'Taichung',ok:true}, b:{t:"嘉義", ten:'Chiayi',ok:true}, c:{t:"屏東", ten:'Pingtung',ok:true}, d:{t:"東京", ten:'Tokyo',ok:false}, e:{t:"香港", ten:'Hong Kong',ok:false}, f:{t:"新加坡", ten:'Singapore',ok:false} },
          why: { s: "台中、嘉義、屏東是台灣的縣市。", f: "台中是直轄市、嘉義與屏東是縣;東京在日本、香港與新加坡都不是台灣的行政區。", en: 'Taichung, Chiayi and Pingtung are correct; Tokyo, Hong Kong and Singapore are not.' } },
        { marks: { a:{t:"基隆", ten:'Keelung',ok:true}, b:{t:"苗栗", ten:'Miaoli',ok:true}, c:{t:"台東", ten:'Taitung',ok:true}, d:{t:"上海", ten:'Shanghai',ok:false}, e:{t:"馬尼拉", ten:'Manila',ok:false}, f:{t:"雪梨", ten:'Sydney',ok:false} },
          why: { s: "基隆、苗栗、台東都在台灣。", f: "基隆是市、苗栗與台東是縣;上海在中國、馬尼拉在菲律賓、雪梨在澳洲。", en: 'Keelung, Miaoli and Taitung are correct; Shanghai, Manila and Sydney are not.' } },
      /* ★ v1.62.0(老師需求「回收相關的題目移到迷宮探險,答案格子可放回收物的圖片」)—
         原本「回收小英雄」關卡的 30 題拖曳分類題(紙/塑膠/金屬/一般垃圾)挑 3 組移到這裡當新題組,
         挑的都是本來就帶 pic 的 10 個回收物(素材已驗證存在,不用新上傳圖);mark.pic 指定後
         renderMaze 會直接顯示照片,不再只靠 mgPicByText 文字對照表推。 */
      { q: { s: '踩過 3 個「紙類回收」再到終點!', f: '紙類回收:踩過 3 個屬於紙類回收的東西再走到終點。', en: 'Step on 3 things that belong in paper recycling to reach the finish!' },
        marks: { a:{t:'鋁箔包', ten:'Juice box', pic:'recycle_juice_pack', ok:true}, b:{t:'筆記本', ten:'Notebook', pic:'recycle_notebook', ok:true}, c:{t:'紙箱', ten:'Cardboard box', pic:'recycle_cardboard', ok:true}, d:{t:'寶特瓶', ten:'PET bottle', pic:'recycle_pet_bottle', ok:false}, e:{t:'鐵罐', ten:'Steel can', pic:'recycle_tin_can', ok:false}, f:{t:'用過的衛生紙', ten:'Used tissue', pic:'recycle_tissue', ok:false} },
        hint: { s: '鋁箔包和紙箱都算紙類,但衛生紙不能回收喔!', f: '提示:紙箱、筆記本是紙類;鋁箔包內層雖有塑膠膜仍歸紙容器一起回收;寶特瓶是塑膠、鐵罐是金屬、用過的衛生紙纖維太短不能回收。', en: 'Cardboard and notebooks are paper -- but used tissue can not be recycled!' },
        why: { s: '鋁箔包、筆記本、紙箱是紙類回收。', f: '鋁箔包(紙容器)、筆記本、紙箱都屬紙類回收;寶特瓶是塑膠、鐵罐是金屬,用過的衛生紙纖維短且已受污染,不能回收。', en: 'Juice boxes, notebooks and cardboard boxes are all paper recycling. PET bottles are plastic, steel cans are metal, and used tissue can not be recycled at all.' } },
      { q: { s: '踩過 3 個「塑膠類回收」再到終點!', f: '塑膠類回收:踩過 3 個屬於塑膠類回收的東西再走到終點。', en: 'Step on 3 things that belong in plastic recycling to reach the finish!' },
        marks: { a:{t:'寶特瓶', ten:'PET bottle', pic:'recycle_pet_bottle', ok:true}, b:{t:'洗髮精瓶', ten:'Shampoo bottle', pic:'recycle_shampoo', ok:true}, c:{t:'塑膠吸管', ten:'Plastic straw', pic:'recycle_straw', ok:true}, d:{t:'筆記本', ten:'Notebook', pic:'recycle_notebook', ok:false}, e:{t:'鋁罐', ten:'Aluminium can', pic:'recycle_soda_can', ok:false}, f:{t:'破陶瓷碗', ten:'Broken ceramic bowl', pic:'recycle_broken_bowl', ok:false} },
        hint: { s: '瓶瓶罐罐先看材質,不是塑膠的就不算喔!', f: '提示:寶特瓶、洗髮精瓶、吸管都是塑膠;筆記本是紙、鋁罐是金屬、陶瓷碗燒製後不能回收。', en: 'Check the material first -- anything not plastic does not count!' },
        why: { s: '寶特瓶、洗髮精瓶、吸管是塑膠類回收。', f: '寶特瓶(PET)、洗髮精瓶(HDPE)、塑膠吸管都是塑膠類;筆記本是紙類、鋁罐是金屬類,陶瓷碗燒製後無法再熔化重製,只能當一般垃圾。', en: 'PET bottles, shampoo bottles and plastic straws are all plastic recycling. Notebooks are paper, aluminium cans are metal, and a broken ceramic bowl can not be recycled at all.' } },
      { q: { s: '踩過 3 個「可以回收(不是一般垃圾)」再到終點!', f: '哪些東西可以回收:踩過 3 個可回收物再走到終點,一般垃圾不算。', en: 'Step on 3 things that can be recycled (not regular trash) to reach the finish!' },
        marks: { a:{t:'鐵罐', ten:'Steel can', pic:'recycle_tin_can', ok:true}, b:{t:'鋁罐', ten:'Aluminium can', pic:'recycle_soda_can', ok:true}, c:{t:'紙箱', ten:'Cardboard box', pic:'recycle_cardboard', ok:true}, d:{t:'用過的衛生紙', ten:'Used tissue', pic:'recycle_tissue', ok:false}, e:{t:'破陶瓷碗', ten:'Broken ceramic bowl', pic:'recycle_broken_bowl', ok:false}, f:{t:'嚼過的口香糖', ten:'Chewed gum', ok:false} },
        hint: { s: '金屬和紙箱可以回收,但衛生紙、陶瓷碗、口香糖都不行!', f: '提示:鐵罐、鋁罐是金屬,紙箱是紙類,都可以回收;衛生紙纖維太短、陶瓷碗燒製後不能熔化重製、口香糖是合成膠,三者都只能當一般垃圾。', en: 'Metal cans and cardboard can be recycled -- but tissue, ceramic and gum can not!' },
        why: { s: '鐵罐、鋁罐、紙箱可以回收。', f: '鐵罐、鋁罐屬金屬類回收,紙箱屬紙類回收;用過的衛生紙、破陶瓷碗、嚼過的口香糖都不能回收,只能丟一般垃圾。', en: 'Steel cans, aluminium cans and cardboard boxes can all be recycled. Used tissue, broken ceramic and chewed gum all belong in regular trash.' } }
      ],
      hint: { s: '台灣有 22 個縣市,外國的城市和地區不算喔!', f: '提示:台灣共有 6 個直轄市、13 個縣、3 個市。北海道在日本、首爾在韓國、曼谷在泰國,都是外國的地名。', en: 'Taiwan has 22 counties and cities — foreign cities don\'t count!' },
      why: { s: '南投、花蓮、雲林是台灣的縣。',
             f: '南投是台灣唯一不靠海的縣;花蓮是面積最大的縣;雲林以農業聞名。北海道在日本、首爾在韓國、曼谷在泰國,都不是台灣的行政區。', en: 'Nantou, Hualien and Yunlin are counties in Taiwan. Hokkaido is in Japan, Seoul is in Korea, and Bangkok is in Thailand — none of them are in Taiwan.' } },
    { q: { s: '踩過 3 個「台灣特有種」再到終點!', f: '第二關:只有台灣特有種是正確答案。', en: 'Step on 3 species found only in Taiwan to reach the finish!' },
      rows: ['S#..b.',
             '....a.',
             'e#c.fd',
             '......',
             '#...#G',
             '.##.##'],
      marks: {
        a: { t:'台灣藍鵲', ten:'Taiwan blue magpie', ok:true  },
        b: { t:'櫻花鉤吻鮭', ten:'Formosan landlocked salmon', ok:true },
        c: { t:'台灣黑熊', ten:'Formosan black bear', ok:true },
        d: { t:'埃及聖䴉', ten:'sacred ibis', ok:false },
        e: { t:'綠鬣蜥', ten:'green iguana', ok:false },
        f: { t:'福壽螺', ten:'apple snail', ok:false }
      },
      /* ★ v1.7.0 每關另備 2 組替代題組(marks+why),startGame 隨機挑原組或替代組 ⇒ 每次玩內容不同;地圖與提示沿用 */
      variants: [
      /* ★ v1.9.7(老師裁定丁・三)第 5 批 +2 組:課堂複習(六上電磁/五下動物/四下水與地表/五下期中/機關王)*/
      { cr: '6a4', q: { s: '踩過 3 個「讓電磁鐵變強的方法」再到終點!', f: '讓電磁鐵磁力變強的方法:踩過 3 個再走到終點。', en: 'Step on 3 ways to make an electromagnet stronger to reach the finish!' },
        marks: { a:{t:'多加電池', ten:'add more batteries',ok:true}, b:{t:'多繞幾圈', ten:'coil more loops',ok:true}, c:{t:'加鐵芯', ten:'add an iron core',ok:true}, d:{t:'換線圈顏色', ten:'change the wire colour',ok:false}, e:{t:'把電池拿掉', ten:'remove the battery',ok:false}, f:{t:'換更長的桌子', ten:'use a longer table',ok:false} },
        hint: { s: '電流越大、圈數越多、有鐵芯,磁力就越強!', f: '提示:增加串聯電池數量、增加線圈圈數、放入鐵芯都能增強磁力;外皮顏色、桌子長度無關,拿掉電池就沒磁性。', en: 'More current, more coils, and an iron core all make the magnetic force stronger!' },
        why: { s: '加電池、加圈數、加鐵芯。', f: '電磁鐵磁力大小取決於電流大小、線圈圈數與有無鐵芯;和導線顏色無關,斷電後幾乎失去磁性。', en: 'Adding batteries, adding more coils, and adding an iron core all strengthen an electromagnet. The wire\'s colour and the table\'s length make no difference, and removing the battery kills the magnetism.' } },
      { cr: '5b3', q: { s: '踩過 3 個「會冬眠的動物」再到終點!', f: '會冬眠的動物:踩過 3 個再走到終點。', en: 'Step on 3 animals that hibernate to reach the finish!' },
        marks: { a:{t:'熊', ten:'bear',ok:true}, b:{t:'青蛙', ten:'frog',ok:true}, c:{t:'烏龜', ten:'turtle',ok:true}, d:{t:'麻雀', ten:'sparrow',ok:false}, e:{t:'台灣獼猴', ten:'Formosan macaque',ok:false}, f:{t:'鯨魚', ten:'whale',ok:false} },
        hint: { s: '冬天太冷、沒東西吃,就躲起來睡到春天!', f: '提示:熊、青蛙、烏龜冬天會冬眠;麻雀、獼猴、鯨魚冬天照常活動。', en: 'When winter is too cold and there\'s nothing to eat, some animals hide away and sleep until spring!' },
        why: { s: '熊、青蛙、烏龜會冬眠。', f: '冬眠是動物在寒冷季節降低代謝、減少活動的行為;變溫的青蛙、烏龜與熊都會冬眠,麻雀、獼猴、鯨魚則不會。', en: 'Bears, frogs and turtles all hibernate. Sparrows, Formosan macaques and whales stay active all winter.' } },
      /* ★ v1.9.6(老師 2026-09-06)第 4 批 +4 組「跨領域題組」:自帶 q/hint/why(startGame 的 variant 覆蓋機制 v1.7.0 已支援),地圖 rows 沿用 */
      { cr: '5b3', q: { s: '踩過 3 個「哺乳類動物」再到終點!', f: '哺乳類:用乳汁哺育幼獸的動物。踩過 3 個再走到終點。', en: 'Step on 3 mammals to reach the finish!' },
        marks: { a:{t:'鯨魚', ten:'whale',ok:true}, b:{t:'蝙蝠', ten:'bat',ok:true}, c:{t:'台灣黑熊', ten:'Formosan black bear',ok:true}, d:{t:'企鵝', ten:'penguin',ok:false}, e:{t:'鯊魚', ten:'shark',ok:false}, f:{t:'青蛙', ten:'frog',ok:false} },
        hint: { s: '會生寶寶還會餵奶的就是哺乳類,住在海裡、會飛的也可能是喔!', f: '提示:鯨魚住海裡、蝙蝠會飛,但牠們都是胎生又哺乳,是哺乳類;企鵝是鳥類、鯊魚是魚類、青蛙是兩生類。', en: 'Animals that give birth to live young and feed them milk are mammals — even ones that live in the sea or fly!' },
        why: { s: '鯨魚、蝙蝠、黑熊都會餵奶。', f: '哺乳類特徵:胎生、哺乳、恆溫、有毛髮。鯨魚不是魚、蝙蝠不是鳥,都是哺乳類;企鵝會下蛋是鳥類,鯊魚用鰓呼吸是魚類,青蛙是兩生類。', en: 'Whales, bats and the Formosan black bear all give birth to live young and nurse them, so they\'re mammals. Penguins lay eggs and are birds, sharks breathe with gills and are fish, and frogs are amphibians.' } },
      { cr: '5b3', q: { s: '踩過 3 個「昆蟲」再到終點!', f: '昆蟲:身體分頭、胸、腹三節,有 6 隻腳。踩過 3 個再走到終點。', en: 'Step on 3 insects to reach the finish!' },
        marks: { a:{t:'螞蟻', ten:'ant',ok:true}, b:{t:'蝴蝶', ten:'butterfly',ok:true}, c:{t:'蜜蜂', ten:'bee',ok:true}, d:{t:'蜘蛛', ten:'spider',ok:false}, e:{t:'蜈蚣', ten:'centipede',ok:false}, f:{t:'蝸牛', ten:'snail',ok:false} },
        hint: { s: '數一數腳:剛好 6 隻腳的才是昆蟲!', f: '提示:昆蟲一定是 6 隻腳、身體三節;蜘蛛 8 隻腳、蜈蚣幾十隻腳、蝸牛沒有腳,都不是昆蟲。', en: 'Count the legs — exactly 6 legs means it\'s an insect!' },
        why: { s: '螞蟻、蝴蝶、蜜蜂都是 6 隻腳。', f: '昆蟲的定義:頭胸腹三節、三對(6 隻)腳、多數有翅膀。蜘蛛屬蛛形綱(8 腳)、蜈蚣屬多足類、蝸牛是軟體動物。', en: 'Ants, butterflies and bees all have 6 legs. Spiders have 8 legs, centipedes have dozens, and snails have no legs at all — none of them are insects.' } },
      { cr: '5b3', q: { s: '踩過 3 個「卵生動物」再到終點!', f: '卵生動物:用「下蛋」繁殖的動物。踩過 3 個再走到終點。', en: 'Step on 3 egg-laying animals to reach the finish!' },
        marks: { a:{t:'母雞', ten:'hen',ok:true}, b:{t:'烏龜', ten:'turtle',ok:true}, c:{t:'鮭魚', ten:'salmon',ok:true}, d:{t:'台灣獼猴', ten:'Formosan macaque',ok:false}, e:{t:'梅花鹿', ten:'sika deer',ok:false}, f:{t:'海豚', ten:'dolphin',ok:false} },
        hint: { s: '會下蛋的才算!想想牠是從蛋裡孵出來,還是媽媽直接生出來的?', f: '提示:雞是鳥類、烏龜是爬蟲類、鮭魚是魚類,都下蛋;獼猴、梅花鹿、海豚是哺乳類,直接生小寶寶(胎生)。', en: 'Think about whether it hatches from an egg, or is born directly from its mother!' },
        why: { s: '雞、烏龜、鮭魚都會下蛋。', f: '卵生=在體外由蛋孵化(鳥類、爬蟲類、魚類、兩生類、昆蟲大多如此);胎生=在母體內發育後出生(大多數哺乳類,海豚也是哺乳類)。', en: 'Hens, turtles and salmon all lay eggs. Formosan macaques, sika deer and dolphins are mammals that give birth to live young.' } },
      { cr: '5b3', q: { s: '踩過 3 個「兩生類動物」再到終點!', f: '兩生類:小時候在水裡用鰓呼吸、長大用肺呼吸。踩過 3 個再走到終點。', en: 'Step on 3 amphibians to reach the finish!' },
        marks: { a:{t:'青蛙', ten:'frog',ok:true}, b:{t:'蟾蜍', ten:'toad',ok:true}, c:{t:'山椒魚', ten:'salamander',ok:true}, d:{t:'壁虎', ten:'gecko',ok:false}, e:{t:'烏龜', ten:'turtle',ok:false}, f:{t:'蛇', ten:'snake',ok:false} },
        hint: { s: '小時候是蝌蚪、住水裡,長大才上岸的動物!', f: '提示:青蛙、蟾蜍、山椒魚幼體都在水中生活(蝌蚪);壁虎、烏龜、蛇是爬蟲類,一出生就用肺呼吸。', en: 'Animals that start life as tadpoles living in water, then move onto land as adults!' },
        why: { s: '青蛙、蟾蜍、山椒魚是兩生類。', f: '兩生類幼體用鰓、成體用肺與皮膚呼吸,皮膚濕滑要靠近水;山椒魚雖然名字有「魚」,其實是兩生類。壁虎、烏龜、蛇皮膚有鱗片、卵有殼,是爬蟲類。', en: 'Frogs, toads and salamanders are all amphibians. Geckos, turtles and snakes are reptiles — they breathe with lungs from the moment they hatch.' } },
      /* ★ v1.9.0 第 3 批 +5 組 */
      { marks: { a: { t:'藍腹鷴', ten:'Swinhoe\'s pheasant', ok: true }, b: { t:'台灣獼猴', ten:'Formosan macaque', ok: true }, c: { t:'帝雉', ten:'Mikado pheasant', ok: true }, d: { t:'紅耳龜', ten:'red-eared slider', ok: false }, e: { t:'吳郭魚', ten:'tilapia', ok: false }, f: { t:'白尾八哥', ten:'crested myna', ok: false } },
        why: { s: '藍腹鷴、獼猴、帝雉是台灣特有種。', f: '三者全世界只有台灣有;紅耳龜、吳郭魚、白尾八哥都是外來種。', en: 'Swinhoe\'s pheasant, Formosan macaque and Mikado pheasant live wild only in Taiwan. The red-eared slider, tilapia and crested myna are all introduced species.' } },
      { marks: { a: { t:'台灣紫嘯鶇', ten:'Taiwan whistling thrush', ok: true }, b: { t:'莫氏樹蛙', ten:'Moltrecht\'s tree frog', ok: true }, c: { t:'台灣長鬃山羊', ten:'Formosan serow', ok: true }, d: { t:'斑腿樹蛙', ten:'spot-legged tree frog', ok: false }, e: { t:'沙氏變色蜥', ten:'brown anole', ok: false }, f: { t:'布袋蓮', ten:'water hyacinth', ok: false } },
        why: { s: '紫嘯鶇、莫氏樹蛙、長鬃山羊是特有種。', f: '三者是台灣特有種;斑腿樹蛙、沙氏變色蜥、布袋蓮都是外來入侵種。', en: 'The Taiwan whistling thrush, Moltrecht\'s tree frog and Formosan serow are all endemic to Taiwan. The spot-legged tree frog, brown anole and water hyacinth are all invasive species.' } },
      { marks: { a: { t:'冠羽畫眉', ten:'Taiwan yuhina', ok: true }, b: { t:'諸羅樹蛙', ten:'Chulou tree frog', ok: true }, c: { t:'五色鳥', ten:'Taiwan barbet', ok: true }, d: { t:'埃及聖䴉', ten:'sacred ibis', ok: false }, e: { t:'紅火蟻', ten:'red imported fire ant', ok: false }, f: { t:'琵琶鼠魚', ten:'sailfin catfish', ok: false } },
        why: { s: '冠羽畫眉、諸羅樹蛙、五色鳥是特有種。', f: '三者為台灣特有種;埃及聖䴉、紅火蟻、琵琶鼠魚都是外來入侵種。', en: 'Taiwan yuhina, Chulou tree frog and Taiwan barbet are correct; sacred ibis, red imported fire ant and sailfin catfish are not.' } },
      { marks: { a: { t:'台灣藍鵲', ten:'Taiwan blue magpie', ok: true }, b: { t:'櫻花鉤吻鮭', ten:'Formosan landlocked salmon', ok: true }, c: { t:'台灣黑熊', ten:'Formosan black bear', ok: true }, d: { t:'小花蔓澤蘭', ten:'mile-a-minute vine', ok: false }, e: { t:'綠鬣蜥', ten:'green iguana', ok: false }, f: { t:'福壽螺', ten:'apple snail', ok: false } },
        why: { s: '藍鵲、鮭魚、黑熊是台灣特有種。', f: '三者為台灣代表性特有種;小花蔓澤蘭、綠鬣蜥、福壽螺是外來入侵種。', en: 'Taiwan blue magpie, Formosan landlocked salmon and Formosan black bear are correct; mile-a-minute vine, green iguana and apple snail are not.' } },
      { marks: { a: { t:'帝雉', ten:'Mikado pheasant', ok: true }, b: { t:'台灣獼猴', ten:'Formosan macaque', ok: true }, c: { t:'冠羽畫眉', ten:'Taiwan yuhina', ok: true }, d: { t:'麻雀', ten:'sparrow', ok: false }, e: { t:'白頭翁', ten:'light-vented bulbul', ok: false }, f: { t:'石虎', ten:'leopard cat', ok: false } },
        why: { s: '帝雉、獼猴、冠羽畫眉是特有種。', f: '三者只有台灣有;麻雀、白頭翁、石虎是台灣原生種,但別的地方也有,不算特有種。', en: 'Mikado pheasant, Formosan macaque and Taiwan yuhina are correct; sparrow, light-vented bulbul and leopard cat are not.' } },

        { marks: { a:{t:"帝雉", ten:'Mikado pheasant',ok:true}, b:{t:"台灣獼猴", ten:'Formosan macaque',ok:true}, c:{t:"莫氏樹蛙", ten:'Moltrecht\'s tree frog',ok:true}, d:{t:"綠鬣蜥", ten:'green iguana',ok:false}, e:{t:"紅火蟻", ten:'red imported fire ant',ok:false}, f:{t:"斑腿樹蛙", ten:'spot-legged tree frog',ok:false} },
          why: { s: "帝雉、台灣獼猴、莫氏樹蛙只有台灣有。", f: "三種都是台灣特有種;綠鬣蜥、紅火蟻、斑腿樹蛙是外來入侵種。", en: 'The Mikado pheasant, Formosan macaque and Moltrecht\'s tree frog live wild only in Taiwan. The green iguana, red imported fire ant and spot-legged tree frog are all invasive species.' } },
        { marks: { a:{t:"五色鳥", ten:'Taiwan barbet',ok:true}, b:{t:"諸羅樹蛙", ten:'Chulou tree frog',ok:true}, c:{t:"台灣長鬃山羊", ten:'Formosan serow',ok:true}, d:{t:"吳郭魚", ten:'tilapia',ok:false}, e:{t:"沙氏變色蜥", ten:'brown anole',ok:false}, f:{t:"布袋蓮", ten:'water hyacinth',ok:false} },
          why: { s: "五色鳥、諸羅樹蛙、長鬃山羊是台灣特有種。", f: "三者皆特有種;吳郭魚、沙氏變色蜥、布袋蓮都是外來種。", en: 'Taiwan barbet, Chulou tree frog and Formosan serow are correct; tilapia, brown anole and water hyacinth are not.' } }
      ],
      hint: { s: '「特有種」是全世界只有台灣才有的動物;名字有外國地名的要小心!', f: '提示:特有種=野生族群只分布在台灣。名字裡有「埃及」的當然不是;綠鬣蜥和福壽螺是從國外來的外來入侵種。', en: '\'Endemic species\' means animals found in the wild nowhere else on Earth but Taiwan — watch out for names with foreign places in them!' },
      why: { s: '藍鵲、櫻花鉤吻鮭、黑熊只有台灣才有。',
             f: '台灣藍鵲、櫻花鉤吻鮭、台灣黑熊都是台灣特有種(全世界只在台灣有野生族群)。埃及聖䴉、綠鬣蜥、福壽螺是外來入侵種,會排擠本土生物。', en: 'The Taiwan blue magpie, Formosan landlocked salmon and Formosan black bear live wild only in Taiwan. The sacred ibis, green iguana and apple snail are all invasive species from elsewhere.' } },
    { q: { s: '踩過 3 個「木柵有的地方」再到終點!', f: '第三關:只有木柵(文山區)真的有的地點是正確答案。', en: 'Step on 3 places actually in Muzha to reach the finish!' },
      rows: ['#S.b.#',
             '.fe#.#',
             '##d...',
             '...c##',
             'a.##..',
             '....G.'],
      marks: {
        a: { t:'貓空纜車', ten:'Maokong Gondola', ok:true  },
        b: { t:'指南宮', ten:'Zhinan Temple', ok:true  },
        c: { t:'動物園', ten:'Taipei Zoo', ok:true  },
        d: { t:'安平古堡', ten:'Anping Fort', ok:false },
        e: { t:'日月潭', ten:'Sun Moon Lake', ok:false },
        f: { t:'台北101', ten:'Taipei 101', ok:false }
      },
      /* ★ v1.7.0 每關另備 2 組替代題組(marks+why),startGame 隨機挑原組或替代組 ⇒ 每次玩內容不同;地圖與提示沿用 */
      variants: [
      /* ★ v1.9.7(老師裁定丁・三)第 5 批 +2 組:課堂複習(六上電磁/五下動物/四下水與地表/五下期中/機關王)*/
      { cr: '4b3', q: { s: '踩過 3 個「會發生毛細現象的材料」再到終點!', f: '水會沿著它往上爬(毛細現象)的材料:踩過 3 個再走到終點。', en: 'Step on 3 materials that show capillary action to reach the finish!' },
        marks: { a:{t:'衛生紙', ten:'tissue paper',ok:true}, b:{t:'棉線', ten:'cotton thread',ok:true}, c:{t:'餐巾紙', ten:'napkin',ok:true}, d:{t:'鐵尺', ten:'metal ruler',ok:false}, e:{t:'塑膠片', ten:'plastic sheet',ok:false}, f:{t:'鋁箔紙', ten:'aluminium foil',ok:false} },
        hint: { s: '有很多細小縫隙的東西,水才爬得上去!', f: '提示:衛生紙、棉線、餐巾紙有細小縫隙,水會沿縫隙上升;鐵尺、塑膠片、鋁箔紙表面光滑沒有縫隙。', en: 'Water can only climb up materials with lots of tiny gaps!' },
        why: { s: '衛生紙、棉線、餐巾紙會吸水。', f: '毛細現象發生在細小的縫隙中(紙的纖維、布的細線);金屬和塑膠表面沒有縫隙,水不會沿著爬。', en: 'Tissue paper, cotton thread and napkins all have tiny gaps for water to climb through. Metal rulers, plastic sheets and aluminium foil have smooth surfaces with no gaps.' } },
      { cr: '4b3', q: { s: '踩過 3 個「虹吸或連通管的應用」再到終點!', f: '用到虹吸現象或連通管原理的東西:踩過 3 個再走到終點。', en: 'Step on 3 things that use siphons or connected vessels to reach the finish!' },
        marks: { a:{t:'熱水瓶水位窗', ten:'thermos water-level window',ok:true}, b:{t:'水族箱換水管', ten:'aquarium siphon tube',ok:true}, c:{t:'洗手臺彎管', ten:'sink U-bend pipe',ok:true}, d:{t:'吸管', ten:'drinking straw',ok:false}, e:{t:'浮板', ten:'kickboard',ok:false}, f:{t:'擴香瓶', ten:'reed diffuser',ok:false} },
        hint: { s: '水管裡的水會自己跑、或兩邊水面一樣高的,就是這兩個原理!', f: '提示:熱水瓶外側水位窗(連通管)、用水管幫水族箱換水(虹吸)、洗手臺 U 形彎管(連通管存水);吸管靠吸力、浮板靠浮力、擴香瓶靠毛細與擴散。', en: 'If water moves by itself through a tube, or two water levels stay equal, it\'s one of these two principles!' },
        why: { s: '水位窗、換水管、彎管都是。', f: '連通管原理:相連的容器靜止時水面一樣高(熱水瓶水位窗、U 形存水彎);虹吸現象:充滿水的水管出水口低於水面,水會自動流出(水族箱換水)。', en: 'The thermos water-level window, the aquarium siphon tube and the sink\'s U-bend pipe all use these principles. Straws use suction, kickboards use buoyancy, and reed diffusers use capillary action and diffusion.' } },
      /* ★ v1.9.6(老師 2026-09-06)第 4 批 +4 組「跨領域題組」:自帶 q/hint/why(startGame 的 variant 覆蓋機制 v1.7.0 已支援),地圖 rows 沿用 */
      { q: { s: '踩過 3 個「我們吃「根」的蔬菜」再到終點!', f: '吃「根」的蔬菜:踩過 3 個再走到終點。', en: 'Step on 3 vegetables where we eat the root to reach the finish!' },
        marks: { a:{t:'紅蘿蔔', ten:'carrot',ok:true}, b:{t:'白蘿蔔', ten:'daikon radish',ok:true}, c:{t:'地瓜', ten:'sweet potato',ok:true}, d:{t:'高麗菜', ten:'cabbage',ok:false}, e:{t:'花椰菜', ten:'cauliflower',ok:false}, f:{t:'番茄', ten:'tomato',ok:false} },
        hint: { s: '埋在土裡、往下長、吃的部分是根的蔬菜!', f: '提示:紅蘿蔔、白蘿蔔、地瓜可食部位是根;高麗菜吃葉、花椰菜吃花、番茄吃果實。', en: 'Vegetables buried underground that grow downward, where the part we eat is the root!' },
        why: { s: '紅蘿蔔、白蘿蔔、地瓜吃的是根。', f: '植物六大器官:根、莖、葉、花、果實、種子。紅蘿蔔與白蘿蔔是主根膨大、地瓜是塊根;高麗菜是葉、花椰菜是花蕾、番茄是果實。', en: 'Carrots, daikon radish and sweet potato are all roots that we eat. Cabbage is a leaf, cauliflower is a flower, and tomato is a fruit.' } },
      { q: { s: '踩過 3 個「會開花的植物」再到終點!', f: '會開花的植物(開花植物):踩過 3 個再走到終點。', en: 'Step on 3 flowering plants to reach the finish!' },
        marks: { a:{t:'杜鵑花', ten:'azalea',ok:true}, b:{t:'稻子', ten:'rice plant',ok:true}, c:{t:'玉蘭花', ten:'white champaca',ok:true}, d:{t:'蕨類', ten:'ferns',ok:false}, e:{t:'苔蘚', ten:'moss',ok:false}, f:{t:'海帶', ten:'kelp',ok:false} },
        hint: { s: '會開花結種子的植物才算,稻子也會開小小的花喔!', f: '提示:杜鵑、稻子、玉蘭都會開花結種子(開花植物);蕨類與苔蘚靠孢子繁殖,海帶是藻類,都不開花。', en: 'Only plants that flower and produce seeds count — rice plants have tiny flowers too!' },
        why: { s: '杜鵑、稻子、玉蘭都會開花。', f: '開花植物用花授粉、結果實與種子;稻子的花很小但確實會開花。蕨類、苔蘚是孢子植物,海帶屬藻類,三者都沒有花。', en: 'Azaleas, rice plants and white champaca all flower and produce seeds. Ferns and moss reproduce with spores, and kelp is an alga — none of them flower.' } },
      { q: { s: '踩過 3 個「會導電的水溶液」再到終點!', f: '會導電的水溶液:踩過 3 個再走到終點。', en: 'Step on 3 solutions that conduct electricity to reach the finish!' },
        marks: { a:{t:'食鹽水', ten:'salt water',ok:true}, b:{t:'醋', ten:'vinegar',ok:true}, c:{t:'檸檬汁', ten:'lemon juice',ok:true}, d:{t:'糖水', ten:'sugar water',ok:false}, e:{t:'酒精', ten:'alcohol',ok:false}, f:{t:'蒸餾水', ten:'distilled water',ok:false} },
        hint: { s: '裡面溶了鹽、酸、鹼的水才會導電;糖水不會喔!', f: '提示:食鹽水、醋(酸)、檸檬汁(酸)溶液中有離子,會導電;糖水、酒精水溶液、蒸餾水沒有離子,不導電。', en: 'Water with salt, acid or base dissolved in it conducts electricity — sugar water doesn\'t!' },
        why: { s: '鹽水、醋、檸檬汁會導電。', f: '水溶液導電要靠溶質解離出的離子:食鹽(氯化鈉)、醋酸、檸檬酸都會解離;糖與酒精溶在水中不解離,蒸餾水幾乎沒有離子,所以不導電。', en: 'Salt water, vinegar and lemon juice all conduct electricity. Sugar water, alcohol solution and distilled water have no ions, so they don\'t conduct.' } },
      { q: { s: '踩過 3 個「固體」再到終點!', f: '固體:有固定形狀和體積的東西。踩過 3 個再走到終點。', en: 'Step on 3 solids to reach the finish!' },
        marks: { a:{t:'冰塊', ten:'ice cube',ok:true}, b:{t:'石頭', ten:'rock',ok:true}, c:{t:'木頭', ten:'wood',ok:true}, d:{t:'牛奶', ten:'milk',ok:false}, e:{t:'空氣', ten:'air',ok:false}, f:{t:'水蒸氣', ten:'water vapour',ok:false} },
        hint: { s: '放著不會流動、不會散開,有固定形狀的才是固體!', f: '提示:冰塊、石頭、木頭有固定形狀是固體;牛奶是液體,空氣、水蒸氣是氣體。', en: 'Things that don\'t flow or spread out, with a fixed shape, are solids!' },
        why: { s: '冰、石頭、木頭是固體。', f: '物質三態:固體有固定形狀與體積(冰、石頭、木頭);液體有固定體積但形狀隨容器(牛奶);氣體形狀體積都不固定(空氣、水蒸氣)。冰和水蒸氣都是水,只是狀態不同。', en: 'Ice cubes, rocks and wood are all solids. Milk is a liquid, and air and water vapour are gases.' } },
      /* ★ v1.9.0 第 3 批 +5 組 */
      { marks: { a: { t:'政治大學', ten:'NCCU', ok: true }, b: { t:'指南溪', ten:'Zhinan Creek', ok: true }, c: { t:'木柵市場', ten:'Muzha Market', ok: true }, d: { t:'太魯閣', ten:'Taroko Gorge', ok: false }, e: { t:'阿里山', ten:'Alishan', ok: false }, f: { t:'墾丁', ten:'Kenting', ok: false } },
        why: { s: '政大、指南溪、木柵市場都在木柵。', f: '三者位於文山區木柵;太魯閣在花蓮、阿里山在嘉義、墾丁在屏東。', en: 'NCCU, Zhinan Creek and Muzha Market are correct; Taroko Gorge, Alishan and Kenting are not.' } },
      { marks: { a: { t:'貓空茶園', ten:'Maokong tea garden', ok: true }, b: { t:'力行國小', ten:'Lixing Elementary', ok: true }, c: { t:'木柵動物園', ten:'Muzha (Taipei) Zoo', ok: true }, d: { t:'日月潭', ten:'Sun Moon Lake', ok: false }, e: { t:'野柳', ten:'Yehliu', ok: false }, f: { t:'鹿港', ten:'Lugang', ok: false } },
        why: { s: '茶園、力行國小、動物園都在木柵。', f: '三者在木柵;日月潭在南投、野柳在新北萬里、鹿港在彰化。', en: 'Maokong tea garden, Lixing Elementary and Muzha (Taipei) Zoo are correct; Sun Moon Lake, Yehliu and Lugang are not.' } },
      { marks: { a: { t:'指南宮', ten:'Zhinan Temple', ok: true }, b: { t:'景美溪', ten:'Jingmei Creek', ok: true }, c: { t:'貓空纜車', ten:'Maokong Gondola', ok: true }, d: { t:'淡水老街', ten:'Danshui Old Street', ok: false }, e: { t:'九份', ten:'Jiufen', ok: false }, f: { t:'北門', ten:'North Gate', ok: false } },
        why: { s: '指南宮、景美溪、纜車都在木柵。', f: '三者位於文山區;淡水老街、九份在新北,北門在台北市中正區。', en: 'Zhinan Temple, Jingmei Creek and Maokong Gondola are correct; Danshui Old Street, Jiufen and North Gate are not.' } },
      { marks: { a: { t:'樟山寺', ten:'Zhangshan Temple', ok: true }, b: { t:'木柵老街', ten:'Muzha Old Street', ok: true }, c: { t:'指南國小', ten:'Zhinan Elementary', ok: true }, d: { t:'安平古堡', ten:'Anping Fort', ok: false }, e: { t:'赤崁樓', ten:'Chikan Tower', ok: false }, f: { t:'龍山寺', ten:'Longshan Temple', ok: false } },
        why: { s: '樟山寺、木柵老街、指南國小都在木柵。', f: '三者在文山區木柵;安平古堡、赤崁樓在台南,龍山寺在萬華。', en: 'Zhangshan Temple, Muzha Old Street and Zhinan Elementary are correct; Anping Fort, Chikan Tower and Longshan Temple are not.' } },
      { marks: { a: { t:'動物園站', ten:'Taipei Zoo Station', ok: true }, b: { t:'貓空站', ten:'Maokong Station', ok: true }, c: { t:'指南宮站', ten:'Zhinan Temple Station', ok: true }, d: { t:'台北車站', ten:'Taipei Main Station', ok: false }, e: { t:'西門站', ten:'Ximen Station', ok: false }, f: { t:'士林站', ten:'Shilin Station', ok: false } },
        why: { s: '這三站都是貓空纜車的站。', f: '貓空纜車四站:動物園、動物園南、指南宮、貓空;台北車站、西門、士林是捷運站。', en: 'Taipei Zoo Station, Maokong Station and Zhinan Temple Station are correct; Taipei Main Station, Ximen Station and Shilin Station are not.' } },

        { marks: { a:{t:"貓空茶園", ten:'Maokong tea garden',ok:true}, b:{t:"景美溪", ten:'Jingmei Creek',ok:true}, c:{t:"力行國小", ten:'Lixing Elementary',ok:true}, d:{t:"阿里山", ten:'Alishan',ok:false}, e:{t:"太魯閣", ten:'Taroko Gorge',ok:false}, f:{t:"墾丁", ten:'Kenting',ok:false} },
          why: { s: "貓空、景美溪、力行國小都在木柵。", f: "三者都在文山區木柵;阿里山在嘉義、太魯閣在花蓮、墾丁在屏東。", en: 'Maokong tea garden, Jingmei Creek and Lixing Elementary are correct; Alishan, Taroko Gorge and Kenting are not.' } },
        { marks: { a:{t:"政治大學", ten:'NCCU',ok:true}, b:{t:"木柵市場", ten:'Muzha Market',ok:true}, c:{t:"指南溪", ten:'Zhinan Creek',ok:true}, d:{t:"九份老街", ten:'Jiufen Old Street',ok:false}, e:{t:"日月潭", ten:'Sun Moon Lake',ok:false}, f:{t:"鹿港", ten:'Lugang',ok:false} },
          why: { s: "政大、木柵市場、指南溪都在木柵。", f: "政大、木柵市場、指南溪位於文山區;九份在新北、日月潭在南投、鹿港在彰化。", en: 'NCCU, Muzha Market and Zhinan Creek are correct; Jiufen Old Street, Sun Moon Lake and Lugang are not.' } }
      ],
      hint: { s: '想想從學校出發,走路或搭公車就到得了的地方!', f: '提示:木柵在台北市文山區。台北101 雖然在台北,卻是信義區;安平古堡在台南、日月潭在南投。', en: 'Think of places you could walk or take a bus to from school!' },
      why: { s: '纜車、指南宮、動物園都在木柵。',
             f: '貓空纜車、指南宮、台北市立動物園都位於台北市文山區。台北101 在信義區;安平古堡在台南、日月潭在南投,離木柵很遠。', en: 'The Maokong Gondola, Zhinan Temple and Taipei Zoo are all in Muzha. Anping Fort is in Tainan and Sun Moon Lake is in Nantou — both far from Muzha.' } },
    { q: { s: '踩過 3 個「台灣的離島」再到終點!', f: '第四關:只有屬於台灣的離島是正確答案。', en: 'Step on 3 outlying islands of Taiwan to reach the finish!' },
      rows: ['S..e..',
             '....b.',
             'a.#.#.',
             '#.f.d.',
             '..##.c',
             '.##.G#'],
      marks: {
        a: { t:'綠島', ten:'Green Island', ok:true  },
        b: { t:'蘭嶼', ten:'Orchid Island', ok:true  },
        c: { t:'澎湖', ten:'Penghu', ok:true  },
        d: { t:'沖繩', ten:'Okinawa', ok:false },
        e: { t:'濟州島', ten:'Jeju', ok:false },
        f: { t:'夏威夷', ten:'Hawaii', ok:false }
      },
      /* ★ v1.7.0 每關另備 2 組替代題組(marks+why),startGame 隨機挑原組或替代組 ⇒ 每次玩內容不同;地圖與提示沿用 */
      variants: [
      /* ★ v1.9.7(老師裁定丁・三)第 5 批 +2 組:課堂複習(六上電磁/五下動物/四下水與地表/五下期中/機關王)*/
      { cr: '5b1', q: { s: '踩過 3 個「防止生鏽的方法」再到終點!', f: '可以防止鐵生鏽的方法:踩過 3 個再走到終點。', en: 'Step on 3 ways to stop iron from rusting to reach the finish!' },
        marks: { a:{t:'上油漆', ten:'paint it',ok:true}, b:{t:'塗油', ten:'oil it',ok:true}, c:{t:'鍍鋅', ten:'galvanise it',ok:true}, d:{t:'泡在水裡', ten:'soak it in water',ok:false}, e:{t:'沾醋', ten:'dip it in vinegar',ok:false}, f:{t:'放戶外淋雨', ten:'leave it out in the rain',ok:false} },
        hint: { s: '不讓鐵碰到水和空氣,就不會生鏽!', f: '提示:上漆、塗油、鍍鋅都是隔絕空氣與水;泡水、沾醋、淋雨反而讓鐵更快生鏽。', en: 'Keep iron away from water and air, and it won\'t rust!' },
        why: { s: '上漆、塗油、鍍鋅隔絕水和空氣。', f: '鐵生鏽需要氧氣和水;油漆、油、鋅層把鐵包起來隔絕兩者;實驗中沾醋的鋼棉生鏽最快,泡水、淋雨都會加速生鏽。', en: 'Painting, oiling and galvanising all keep air and water away from iron. Soaking it in water, dipping it in vinegar, or leaving it out in the rain all make iron rust faster.' } },
      { cr: '4b4', q: { s: '踩過 3 個「住在平原的動物」再到終點!', f: '住在地勢平緩平原的動物:踩過 3 個再走到終點。', en: 'Step on 3 animals that live on the plains to reach the finish!' },
        marks: { a:{t:'梅花鹿', ten:'sika deer',ok:true}, b:{t:'珠頸斑鳩', ten:'spotted dove',ok:true}, c:{t:'麻雀', ten:'sparrow',ok:true}, d:{t:'馬口魚', ten:'zacco fish',ok:false}, e:{t:'拉氏清溪蟹', ten:'Candidiopotamon crab',ok:false}, f:{t:'櫻花鉤吻鮭', ten:'Formosan landlocked salmon',ok:false} },
        hint: { s: '平原是平平的陸地;住在溪裡的動物不算!', f: '提示:梅花鹿、珠頸斑鳩、麻雀生活在平原草地與樹林;馬口魚、拉氏清溪蟹住在溪流,櫻花鉤吻鮭住在高山冷溪。', en: 'Plains are flat land — animals living in streams don\'t count!' },
        why: { s: '梅花鹿、斑鳩、麻雀住平原。', f: '平原地勢平緩,適合梅花鹿、珠頸斑鳩、麻雀;馬口魚、清溪蟹是河川動物,櫻花鉤吻鮭生活在大甲溪上游冷水。', en: 'Sika deer, spotted doves and sparrows live on flat plains and in woods. Zacco fish and stream crabs live in streams, and the Formosan landlocked salmon lives in cold mountain streams.' } },
      /* ★ v1.9.6(老師 2026-09-06)第 4 批 +4 組「跨領域題組」:自帶 q/hint/why(startGame 的 variant 覆蓋機制 v1.7.0 已支援),地圖 rows 沿用 */
      { q: { s: '踩過 3 個「酸性的水溶液」再到終點!', f: '酸性水溶液:會讓藍色石蕊試紙變紅。踩過 3 個再走到終點。', en: 'Step on 3 acidic solutions to reach the finish!' },
        marks: { a:{t:'檸檬汁', ten:'lemon juice',ok:true}, b:{t:'醋', ten:'vinegar',ok:true}, c:{t:'汽水', ten:'soda',ok:true}, d:{t:'肥皂水', ten:'soapy water',ok:false}, e:{t:'小蘇打水', ten:'baking soda solution',ok:false}, f:{t:'石灰水', ten:'limewater',ok:false} },
        hint: { s: '嚐起來酸酸的東西,大多是酸性!', f: '提示:檸檬汁、醋、汽水(含碳酸)是酸性;肥皂水、小蘇打水、石灰水是鹼性。', en: 'Things that taste sour are usually acidic!' },
        why: { s: '檸檬汁、醋、汽水是酸性。', f: '酸性溶液使藍色石蕊試紙變紅、pH 小於 7:檸檬汁(檸檬酸)、醋(醋酸)、汽水(碳酸);肥皂水、小蘇打水、石灰水則使紅色石蕊變藍,是鹼性。', en: 'Lemon juice, vinegar and soda are all acidic. Soapy water, baking soda solution and limewater are all basic (alkaline).' } },
      { q: { s: '踩過 3 個「鹼性的水溶液」再到終點!', f: '鹼性水溶液:會讓紅色石蕊試紙變藍。踩過 3 個再走到終點。', en: 'Step on 3 basic (alkaline) solutions to reach the finish!' },
        marks: { a:{t:'肥皂水', ten:'soapy water',ok:true}, b:{t:'小蘇打水', ten:'baking soda solution',ok:true}, c:{t:'石灰水', ten:'limewater',ok:true}, d:{t:'檸檬汁', ten:'lemon juice',ok:false}, e:{t:'醋', ten:'vinegar',ok:false}, f:{t:'柳橙汁', ten:'orange juice',ok:false} },
        hint: { s: '摸起來滑滑的、洗東西用的,大多是鹼性!', f: '提示:肥皂水、小蘇打水、石灰水是鹼性;檸檬汁、醋、柳橙汁都酸酸的,是酸性。', en: 'Things that feel slippery, or that you use for cleaning, are usually basic!' },
        why: { s: '肥皂水、小蘇打水、石灰水是鹼性。', f: '鹼性溶液使紅色石蕊試紙變藍、pH 大於 7,常見於清潔用品(肥皂)、小蘇打、石灰水;檸檬汁、醋、柳橙汁含酸,是酸性。', en: 'Soapy water, baking soda solution and limewater are all basic. Lemon juice, vinegar and orange juice are all sour, so they\'re acidic.' } },
      { q: { s: '踩過 3 個「中性的水溶液」再到終點!', f: '中性水溶液:石蕊試紙不變色。踩過 3 個再走到終點。', en: 'Step on 3 neutral solutions to reach the finish!' },
        marks: { a:{t:'食鹽水', ten:'salt water',ok:true}, b:{t:'糖水', ten:'sugar water',ok:true}, c:{t:'純水', ten:'pure water',ok:true}, d:{t:'醋', ten:'vinegar',ok:false}, e:{t:'肥皂水', ten:'soapy water',ok:false}, f:{t:'檸檬汁', ten:'lemon juice',ok:false} },
        hint: { s: '不酸也不鹼,試紙放進去不會變色的!', f: '提示:食鹽水、糖水、純水是中性;醋和檸檬汁是酸性、肥皂水是鹼性。', en: 'Not acidic, not basic — litmus paper doesn\'t change colour in these!' },
        why: { s: '鹽水、糖水、純水是中性。', f: '中性溶液 pH 約等於 7,紅、藍石蕊試紙都不變色:食鹽水、糖水、純水;醋、檸檬汁酸性,肥皂水鹼性。注意:食鹽水中性但會導電,糖水中性且不導電。', en: 'Salt water, sugar water and pure water are all neutral. Vinegar and lemon juice are acidic, and soapy water is basic.' } },
      { cr: '6a4', q: { s: '踩過 3 個「磁鐵吸得住的東西」再到終點!', f: '磁鐵吸得住的東西:踩過 3 個再走到終點。', en: 'Step on 3 things a magnet can pick up to reach the finish!' },
        marks: { a:{t:'鐵釘', ten:'iron nail',ok:true}, b:{t:'迴紋針', ten:'paper clip',ok:true}, c:{t:'鋼湯匙', ten:'steel spoon',ok:true}, d:{t:'鋁罐', ten:'aluminium can',ok:false}, e:{t:'銅線', ten:'copper wire',ok:false}, f:{t:'塑膠尺', ten:'plastic ruler',ok:false} },
        hint: { s: '磁鐵只吸「鐵」做的東西,不是所有金屬都吸得住!', f: '提示:鐵釘、迴紋針、鋼湯匙含鐵,磁鐵吸得住;鋁罐、銅線是金屬但不含鐵,塑膠尺不是金屬,都吸不住。', en: 'Magnets only attract things made of iron — not every metal!' },
        why: { s: '鐵釘、迴紋針、鋼湯匙含鐵。', f: '磁鐵能吸引鐵、鈷、鎳等磁性材料;鋼是含鐵的合金所以會吸。鋁、銅雖是金屬卻不是磁性材料,塑膠更不是。', en: 'Iron nails, paper clips and steel spoons all contain iron. Aluminium cans and copper wire are metals but not magnetic, and plastic rulers aren\'t metal at all.' } },
      /* ★ v1.9.0 第 3 批 +5 組 */
      { marks: { a: { t:'小琉球', ten:'Xiaoliuqiu', ok: true }, b: { t:'龜山島', ten:'Turtle Island', ok: true }, c: { t:'金門', ten:'Kinmen', ok: true }, d: { t:'關島', ten:'Guam', ok: false }, e: { t:'石垣島', ten:'Ishigaki', ok: false }, f: { t:'峇里島', ten:'Bali', ok: false } },
        why: { s: '小琉球、龜山島、金門是台灣的離島。', f: '三者屬台灣;關島是美國屬地,石垣島在日本,峇里島在印尼。', en: 'Xiaoliuqiu, Turtle Island and Kinmen are correct; Guam, Ishigaki and Bali are not.' } },
      { marks: { a: { t:'馬祖', ten:'Matsu', ok: true }, b: { t:'七美', ten:'Qimei', ok: true }, c: { t:'基隆嶼', ten:'Keelung Islet', ok: true }, d: { t:'普吉島', ten:'Phuket', ok: false }, e: { t:'長灘島', ten:'Boracay', ok: false }, f: { t:'濟州島', ten:'Jeju', ok: false } },
        why: { s: '馬祖、七美、基隆嶼是台灣的離島。', f: '馬祖屬連江縣、七美屬澎湖、基隆嶼在基隆外海;普吉島、長灘島、濟州島分屬泰國、菲律賓、韓國。', en: 'Matsu, Qimei and Keelung Islet are correct; Phuket, Boracay and Jeju are not.' } },
      { marks: { a: { t:'綠島', ten:'Green Island', ok: true }, b: { t:'望安', ten:'Wangan', ok: true }, c: { t:'龜山島', ten:'Turtle Island', ok: true }, d: { t:'夏威夷', ten:'Hawaii', ok: false }, e: { t:'沖繩', ten:'Okinawa', ok: false }, f: { t:'關島', ten:'Guam', ok: false } },
        why: { s: '綠島、望安、龜山島是台灣的離島。', f: '綠島屬台東、望安屬澎湖、龜山島屬宜蘭;夏威夷、關島是美國,沖繩是日本。', en: 'Green Island, Wangan and Turtle Island are correct; Hawaii, Okinawa and Guam are not.' } },
      { marks: { a: { t:'蘭嶼', ten:'Orchid Island', ok: true }, b: { t:'金門', ten:'Kinmen', ok: true }, c: { t:'澎湖', ten:'Penghu', ok: true }, d: { t:'馬爾地夫', ten:'Maldives', ok: false }, e: { t:'塞班島', ten:'Saipan', ok: false }, f: { t:'宮古島', ten:'Miyako Island', ok: false } },
        why: { s: '蘭嶼、金門、澎湖是台灣的離島。', f: '蘭嶼屬台東,金門、澎湖各自是縣;馬爾地夫是國家,塞班島屬美國,宮古島屬日本。', en: 'Orchid Island, Kinmen and Penghu are correct; Maldives, Saipan and Miyako Island are not.' } },
      { marks: { a: { t:'東引', ten:'Dongyin', ok: true }, b: { t:'吉貝', ten:'Jibei', ok: true }, c: { t:'小琉球', ten:'Xiaoliuqiu', ok: true }, d: { t:'巴里島', ten:'Bali', ok: false }, e: { t:'石垣島', ten:'Ishigaki', ok: false }, f: { t:'海南島', ten:'Hainan', ok: false } },
        why: { s: '東引、吉貝、小琉球是台灣的離島。', f: '東引屬連江縣馬祖,吉貝屬澎湖,小琉球屬屏東;巴里島、石垣島、海南島不是台灣的。', en: 'Dongyin, Jibei and Xiaoliuqiu are correct; Bali, Ishigaki and Hainan are not.' } },

        { marks: { a:{t:"金門", ten:'Kinmen',ok:true}, b:{t:"馬祖", ten:'Matsu',ok:true}, c:{t:"小琉球", ten:'Xiaoliuqiu',ok:true}, d:{t:"關島", ten:'Guam',ok:false}, e:{t:"峇里島", ten:'Bali',ok:false}, f:{t:"普吉島", ten:'Phuket',ok:false} },
          why: { s: "金門、馬祖、小琉球是台灣的離島。", f: "金門、馬祖屬中華民國福建省,小琉球屬屏東;關島、峇里島、普吉島是外國島嶼。", en: 'Kinmen, Matsu and Xiaoliuqiu are correct; Guam, Bali and Phuket are not.' } },
        { marks: { a:{t:"龜山島", ten:'Turtle Island',ok:true}, b:{t:"七美", ten:'Qimei',ok:true}, c:{t:"綠島", ten:'Green Island',ok:true}, d:{t:"石垣島", ten:'Ishigaki',ok:false}, e:{t:"塞班島", ten:'Saipan',ok:false}, f:{t:"馬爾地夫", ten:'Maldives',ok:false} },
          why: { s: "龜山島、七美、綠島是台灣的離島。", f: "龜山島屬宜蘭、七美屬澎湖、綠島屬台東;石垣島在日本、塞班島在美國、馬爾地夫是印度洋國家。", en: 'Turtle Island, Qimei and Green Island are correct; Ishigaki, Saipan and Maldives are not.' } }
      ],
      hint: { s: '台灣的離島不用護照就能去!哪些是外國的島?', f: '提示:離島=台灣本島以外、屬於台灣的島。沖繩是日本、濟州島是韓國、夏威夷是美國,去這些地方都要出國。', en: 'You don\'t need a passport to visit Taiwan\'s outlying islands! Which of these are foreign?' },
      why: { s: '綠島、蘭嶼、澎湖都是台灣的離島。',
             f: '綠島與蘭嶼屬台東縣,澎湖是一個縣、由約 90 個島組成。沖繩屬日本、濟州島屬韓國、夏威夷屬美國。', en: 'Green Island, Orchid Island and Penghu are all outlying islands of Taiwan. Okinawa belongs to Japan, Jeju to Korea, and Hawaii to the USA.' } },
    { q: { s: '踩過 3 座「台灣的高山」再到終點!', f: '第五關:只有位於台灣的高山是正確答案。', en: 'Step on 3 high mountains in Taiwan to reach the finish!' },
      rows: ['S.##..',
             'd.f...',
             '#.#a#.',
             'c.#.#.',
             'b.#.eG',
             '....##'],
      marks: {
        a: { t:'玉山', ten:'Yushan', ok:true  },
        b: { t:'雪山', ten:'Snow Mtn', ok:true  },
        c: { t:'合歡山', ten:'Hehuan Mtn', ok:true  },
        d: { t:'富士山', ten:'Mt Fuji', ok:false },
        e: { t:'聖母峰', ten:'Mt Everest', ok:false },
        f: { t:'阿爾卑斯山', ten:'Alps', ok:false }
      },
      /* ★ v1.7.0 每關另備 2 組替代題組(marks+why),startGame 隨機挑原組或替代組 ⇒ 每次玩內容不同;地圖與提示沿用 */
      variants: [
      /* ★ v1.9.7(老師裁定丁・三)第 5 批 +2 組:課堂複習(六上電磁/五下動物/四下水與地表/五下期中/機關王)*/
      { cr: '5b1', q: { s: '踩過 3 個「滅火的原理」再到終點!', f: '正確的滅火做法:踩過 3 個再走到終點。', en: 'Step on 3 correct ways to put out a fire to reach the finish!' },
        marks: { a:{t:'蓋上鍋蓋', ten:'cover with a lid',ok:true}, b:{t:'澆水降溫', ten:'pour water to cool it',ok:true}, c:{t:'開闢防火線', ten:'clear a firebreak',ok:true}, d:{t:'用嘴吹大火', ten:'blow on the fire',ok:false}, e:{t:'丟紙進去', ten:'throw in paper',ok:false}, f:{t:'電器起火用水潑', ten:'douse an electrical fire with water',ok:false} },
        hint: { s: '滅火就是拿掉燃燒三要素之一;電器起火不能用水!', f: '提示:蓋鍋蓋隔絕氧氣、澆水降低溫度、防火線移除可燃物;對大火吹氣會送更多氧氣,丟紙是加可燃物,電器火用水會觸電。', en: 'Firefighting means removing one of the three things fire needs — never use water on an electrical fire!' },
        why: { s: '蓋鍋蓋、澆水、防火線是對的。', f: '滅火原理:隔絕助燃物(蓋鍋蓋)、降低溫度(澆水)、移除可燃物(防火線)。電器起火要先斷電,絕不能潑水。', en: 'Covering with a lid, pouring water, and clearing a firebreak are all correct. Blowing on a fire adds more oxygen, throwing in paper adds more fuel, and dousing an electrical fire with water can cause electric shock.' } },
      { q: { s: '踩過 3 個「簡單機械」再到終點!', f: '屬於簡單機械的東西:踩過 3 個再走到終點。', en: 'Step on 3 simple machines to reach the finish!' },
        marks: { a:{t:'斜面', ten:'inclined plane',ok:true}, b:{t:'槓桿', ten:'lever',ok:true}, c:{t:'滑輪', ten:'pulley',ok:true}, d:{t:'電池', ten:'battery',ok:false}, e:{t:'電線', ten:'wire',ok:false}, f:{t:'燈泡', ten:'light bulb',ok:false} },
        hint: { s: '能省力或改變方向、不用電的工具,就是簡單機械!', f: '提示:斜面、槓桿、滑輪、輪軸是簡單機械;電池、電線、燈泡是電路元件。', en: 'Tools that save effort or change the direction of a force, without using electricity, are simple machines!' },
        why: { s: '斜面、槓桿、滑輪是簡單機械。', f: '簡單機械靠力學原理省力或改變施力方向:斜面(滑梯)、槓桿(翹翹板)、滑輪(升旗桿);電池、電線、燈泡屬於電路,不是機械。', en: 'The inclined plane, lever and pulley are all simple machines. Batteries, wires and light bulbs are electrical parts, not machines.' } },
      /* ★ v1.9.6(老師 2026-09-06)第 4 批 +4 組「跨領域題組」:自帶 q/hint/why(startGame 的 variant 覆蓋機制 v1.7.0 已支援),地圖 rows 沿用 */
      { cr: '5b1', q: { s: '踩過 3 個「燃燒的三要素」再到終點!', f: '燃燒三要素:可燃物、助燃物(氧氣)、溫度到達燃點。踩過 3 個再走到終點。', en: 'Step on the 3 things fire needs to burn to reach the finish!' },
        marks: { a:{t:'可燃物', ten:'fuel',ok:true}, b:{t:'氧氣', ten:'oxygen',ok:true}, c:{t:'燃點', ten:'ignition point',ok:true}, d:{t:'水', ten:'water',ok:false}, e:{t:'沙子', ten:'sand',ok:false}, f:{t:'二氧化碳', ten:'carbon dioxide',ok:false} },
        hint: { s: '要有東西燒、有氧氣、夠熱,火才燒得起來;水和沙子是用來滅火的!', f: '提示:燃燒需要可燃物、助燃物(氧氣)、溫度達到燃點,三者缺一不可;水、沙子、二氧化碳都是拿來滅火的。', en: 'Fire needs something to burn, oxygen, and enough heat; water and sand are for putting fires out!' },
        why: { s: '可燃物、氧氣、燃點缺一不可。', f: '燃燒三要素:可燃物(木頭、紙)、助燃物(空氣中的氧氣)、溫度達燃點。滅火就是拿掉其中一個:澆水降溫、沙子或二氧化碳隔絕氧氣。', en: 'Fuel, oxygen and reaching the ignition point are all needed for burning. Water, sand and carbon dioxide are all used to put fires out.' } },
      { cr: '5b1', q: { s: '踩過 3 個「可以用來滅火的東西」再到終點!', f: '可以滅火的東西:踩過 3 個再走到終點。', en: 'Step on 3 things that can put out a fire to reach the finish!' },
        marks: { a:{t:'水', ten:'water',ok:true}, b:{t:'沙子', ten:'sand',ok:true}, c:{t:'濕棉被', ten:'a wet blanket',ok:true}, d:{t:'汽油', ten:'gasoline',ok:false}, e:{t:'酒精', ten:'alcohol',ok:false}, f:{t:'紙張', ten:'paper',ok:false} },
        hint: { s: '能把火弄冷、或把氧氣蓋住的東西才能滅火;會燒的東西丟進去只會更旺!', f: '提示:水降溫、沙子與濕棉被隔絕氧氣,都能滅火;汽油、酒精、紙張是可燃物,會助長火勢。', en: 'Things that cool the fire down, or cut off its oxygen, can put it out — throwing in something flammable only makes it worse!' },
        why: { s: '水、沙子、濕棉被能滅火。', f: '滅火原理是移除燃燒三要素之一:水降低溫度到燃點以下,沙子和濕棉被隔絕氧氣。汽油、酒精、紙張都是可燃物,絕對不能拿來滅火。', en: 'Water, sand and a wet blanket can all put out a fire. Gasoline, alcohol and paper are all fuel — never use them to fight a fire.' } },
      { q: { s: '踩過 3 個「太陽系的行星」再到終點!', f: '太陽系的行星:繞著太陽轉的大天體。踩過 3 個再走到終點。', en: 'Step on 3 planets of the solar system to reach the finish!' },
        marks: { a:{t:'火星', ten:'Mars',ok:true}, b:{t:'木星', ten:'Jupiter',ok:true}, c:{t:'土星', ten:'Saturn',ok:true}, d:{t:'月亮', ten:'the Moon',ok:false}, e:{t:'太陽', ten:'the Sun',ok:false}, f:{t:'北極星', ten:'the North Star',ok:false} },
        hint: { s: '行星是繞著太陽轉的;月亮繞地球、太陽和北極星會自己發光,都不是行星!', f: '提示:火星、木星、土星是太陽系八大行星;月亮是地球的衛星,太陽和北極星是會發光的恆星。', en: 'Planets orbit the sun; the Moon orbits Earth, and the Sun and North Star shine on their own — none of them are planets!' },
        why: { s: '火星、木星、土星是行星。', f: '太陽系八大行星:水、金、地、火、木、土、天王、海王。行星本身不發光、繞恆星公轉;月亮是衛星、太陽與北極星是恆星。', en: 'Mars, Jupiter and Saturn are all planets in the solar system. The Moon is a satellite, and the Sun and the North Star are stars that shine on their own.' } },
      { q: { s: '踩過 3 個「台灣的原住民族」再到終點!', f: '台灣的原住民族:踩過 3 個再走到終點。', en: 'Step on 3 Indigenous peoples of Taiwan to reach the finish!' },
        marks: { a:{t:'阿美族', ten:'Amis',ok:true}, b:{t:'泰雅族', ten:'Atayal',ok:true}, c:{t:'布農族', ten:'Bunun',ok:true}, d:{t:'毛利族', ten:'Māori',ok:false}, e:{t:'因紐特族', ten:'Inuit',ok:false}, f:{t:'苗族', ten:'Miao',ok:false} },
        hint: { s: '台灣政府認定的原住民族有 16 族,外國的族群不算喔!', f: '提示:阿美族、泰雅族、布農族是台灣原住民族;毛利族在紐西蘭、因紐特族在北極圈、苗族主要在中國西南。', en: 'Taiwan\'s government recognises 16 Indigenous peoples — foreign ethnic groups don\'t count!' },
        why: { s: '阿美、泰雅、布農是台灣原住民族。', f: '台灣現有 16 個政府認定的原住民族,阿美族人數最多、泰雅族分布北部山區、布農族以八部合音聞名;毛利族(紐西蘭)、因紐特族(加拿大等北極地區)、苗族(中國)都不是台灣原住民族。', en: 'The Amis, Atayal and Bunun are all Indigenous peoples of Taiwan. The Māori (New Zealand), Inuit (the Arctic) and Miao (China) are not Taiwanese Indigenous peoples.' } },
      /* ★ v1.9.0 第 3 批 +5 組 */
      { marks: { a: { t:'南湖大山', ten:'Nanhu Mtn', ok: true }, b: { t:'大霸尖山', ten:'Dabajian Mtn', ok: true }, c: { t:'北大武山', ten:'Beidawu Mtn', ok: true }, d: { t:'白朗峰', ten:'Mont Blanc', ok: false }, e: { t:'乞力馬札羅山', ten:'Kilimanjaro', ok: false }, f: { t:'洛磯山', ten:'Rockies', ok: false } },
        why: { s: '這三座都是台灣的高山。', f: '南湖大山、大霸尖山、北大武山都是台灣百岳;白朗峰在歐洲、乞力馬札羅在非洲、洛磯山在北美。', en: 'Nanhu Mtn, Dabajian Mtn and Beidawu Mtn are correct; Mont Blanc, Kilimanjaro and Rockies are not.' } },
      { marks: { a: { t:'秀姑巒山', ten:'Xiuguluan Mtn', ok: true }, b: { t:'奇萊山', ten:'Qilai Mtn', ok: true }, c: { t:'七星山', ten:'Qixing Mtn', ok: true }, d: { t:'富士山', ten:'Mt Fuji', ok: false }, e: { t:'喜馬拉雅山', ten:'Himalayas', ok: false }, f: { t:'安地斯山', ten:'Andes', ok: false } },
        why: { s: '秀姑巒山、奇萊山、七星山是台灣的山。', f: '秀姑巒山是中央山脈最高峰、奇萊山在花蓮南投交界、七星山是台北最高峰;其他三座在國外。', en: 'Xiuguluan Mtn, Qilai Mtn and Qixing Mtn are correct; Mt Fuji, Himalayas and Andes are not.' } },
      { marks: { a: { t:'玉山', ten:'Yushan', ok: true }, b: { t:'合歡山', ten:'Hehuan Mtn', ok: true }, c: { t:'阿里山', ten:'Alishan', ok: true }, d: { t:'富士山', ten:'Mt Fuji', ok: false }, e: { t:'泰山', ten:'Mt Tai', ok: false }, f: { t:'落磯山', ten:'Rockies', ok: false } },
        why: { s: '玉山、合歡山、阿里山都在台灣。', f: '玉山 3952 公尺是台灣最高峰,合歡山在南投花蓮交界,阿里山在嘉義;富士山、泰山、落磯山在國外。', en: 'Yushan, Hehuan Mtn and Alishan are correct; Mt Fuji, Mt Tai and Rockies are not.' } },
      { marks: { a: { t:'雪山', ten:'Snow Mtn', ok: true }, b: { t:'大武山', ten:'Dawu Mtn', ok: true }, c: { t:'陽明山', ten:'Yangmingshan', ok: true }, d: { t:'聖母峰', ten:'Mt Everest', ok: false }, e: { t:'K2 峰', ten:'K2', ok: false }, f: { t:'阿爾卑斯山', ten:'Alps', ok: false } },
        why: { s: '雪山、大武山、陽明山都在台灣。', f: '雪山 3886 公尺是台灣第二高峰,大武山在屏東台東交界,陽明山在台北;其他在國外。', en: 'Snow Mtn, Dawu Mtn and Yangmingshan are correct; Mt Everest, K2 and Alps are not.' } },
      { marks: { a: { t:'大霸尖山', ten:'Dabajian Mtn', ok: true }, b: { t:'向陽山', ten:'Xiangyang Mtn', ok: true }, c: { t:'太平山', ten:'Taiping Mtn', ok: true }, d: { t:'白頭山', ten:'Mt Baekdu', ok: false }, e: { t:'玉龍雪山', ten:'Jade Dragon Snow Mtn', ok: false }, f: { t:'黃山', ten:'Huangshan', ok: false } },
        why: { s: '大霸尖山、向陽山、太平山都在台灣。', f: '大霸尖山在新竹苗栗交界,向陽山在台東,太平山在宜蘭;白頭山、玉龍雪山、黃山在國外。', en: 'Dabajian Mtn, Xiangyang Mtn and Taiping Mtn are correct; Mt Baekdu, Jade Dragon Snow Mtn and Huangshan are not.' } },

        { marks: { a:{t:"南湖大山", ten:'Nanhu Mtn',ok:true}, b:{t:"大霸尖山", ten:'Dabajian Mtn',ok:true}, c:{t:"秀姑巒山", ten:'Xiuguluan Mtn',ok:true}, d:{t:"白朗峰", ten:'Mont Blanc',ok:false}, e:{t:"乞力馬札羅山", ten:'Kilimanjaro',ok:false}, f:{t:"落磯山", ten:'Rockies',ok:false} },
          why: { s: "三座都是台灣百岳。", f: "南湖大山、大霸尖山、秀姑巒山都是台灣百岳;白朗峰在歐洲、乞力馬札羅山在非洲、落磯山在北美。", en: 'Nanhu Mtn, Dabajian Mtn and Xiuguluan Mtn are correct; Mont Blanc, Kilimanjaro and Rockies are not.' } },
        { marks: { a:{t:"北大武山", ten:'Beidawu Mtn',ok:true}, b:{t:"奇萊山", ten:'Qilai Mtn',ok:true}, c:{t:"陽明山", ten:'Yangmingshan',ok:true}, d:{t:"白頭山", ten:'Mt Baekdu',ok:false}, e:{t:"泰山", ten:'Mt Tai',ok:false}, f:{t:"黃山", ten:'Huangshan',ok:false} },
          why: { s: "北大武山、奇萊山、陽明山在台灣。", f: "北大武山在屏東、奇萊山在花蓮南投交界、陽明山在台北;白頭山在中韓邊界、泰山與黃山在中國。", en: 'Beidawu Mtn, Qilai Mtn and Yangmingshan are correct; Mt Baekdu, Mt Tai and Huangshan are not.' } }
      ],
      hint: { s: '台灣最高的山是玉山(3952 公尺),還有很多 3000 公尺以上的高山!', f: '提示:台灣有 200 多座 3000 公尺以上的高山。富士山在日本、聖母峰在喜馬拉雅山脈(尼泊爾與中國邊界)、阿爾卑斯山在歐洲。', en: 'Taiwan has over 200 mountains taller than 3000 metres!' },
      why: { s: '玉山、雪山、合歡山都在台灣。',
             f: '玉山(3952 m)是東北亞第一高峰,雪山是台灣第二高峰,合歡山是最容易到達的高山、冬天會下雪。富士山在日本、聖母峰在尼泊爾與中國邊界、阿爾卑斯山在歐洲。', en: 'Yushan, Snow Mountain and Hehuan Mountain are all in Taiwan. Mt Fuji is in Japan, Mt Everest sits on the Nepal-China border, and the Alps are in Europe.' } },
    { q: { s: '踩過 3 條「台灣的河川」再到終點!', f: '第六關:只有流經台灣的河川是正確答案。', en: 'Step on 3 rivers in Taiwan to reach the finish!' },
      rows: ['S.c.##',
             '.#.df.',
             '......',
             'b##a..',
             '.....#',
             '.##eG#'],
      marks: {
        a: { t:'淡水河', ten:'Danshui River', ok:true  },
        b: { t:'濁水溪', ten:'Zhuoshui River', ok:true  },
        c: { t:'景美溪', ten:'Jingmei Creek', ok:true  },
        d: { t:'長江', ten:'Yangtze River', ok:false },
        e: { t:'尼羅河', ten:'Nile', ok:false },
        f: { t:'亞馬遜河', ten:'Amazon', ok:false }
      },
      /* ★ v1.7.0 每關另備 2 組替代題組(marks+why),startGame 隨機挑原組或替代組 ⇒ 每次玩內容不同;地圖與提示沿用 */
      variants: [
      /* ★ v1.9.7(老師裁定丁・三)第 5 批 +2 組:課堂複習(六上電磁/五下動物/四下水與地表/五下期中/機關王)*/
      { q: { s: '踩過 3 個「觀星用得到的」再到終點!', f: '觀星時用得到的東西或方法:踩過 3 個再走到終點。', en: 'Step on 3 things useful for stargazing to reach the finish!' },
        marks: { a:{t:'北斗七星', ten:'Big Dipper',ok:true}, b:{t:'星座盤', ten:'star wheel',ok:true}, c:{t:'紅色手電筒', ten:'red flashlight',ok:true}, d:{t:'壞掉的指北針', ten:'broken compass',ok:false}, e:{t:'大樓燈光', ten:'city lights',ok:false}, f:{t:'太陽眼鏡', ten:'sunglasses',ok:false} },
        hint: { s: '晚上找北極星要靠北斗七星,手電筒要套紅玻璃紙!', f: '提示:北斗七星勺口延長五倍找北極星、星座盤對照星空、紅光手電筒不影響夜視;都市燈光是光害,太陽眼鏡只會更暗。', en: 'At night, find the North Star using the Big Dipper, and cover your flashlight with red cellophane!' },
        why: { s: '北斗七星、星座盤、紅光手電筒。', f: '找北極星:把北斗七星勺口兩顆星連線延長約 5 倍;星座盤對照日期時間看星空;手電筒套紅色玻璃紙保護眼睛對暗光的適應。', en: 'The Big Dipper, a star wheel and a red flashlight are all useful for stargazing. City lights cause light pollution, and sunglasses just make things darker.' } },
      { cr: '4b4', q: { s: '踩過 3 個「地震前的準備」再到終點!', f: '地震前平時可以做的準備:踩過 3 個再走到終點。', en: 'Step on 3 things you can do to prepare for an earthquake to reach the finish!' },
        marks: { a:{t:'固定櫃子', ten:'anchor the cabinets',ok:true}, b:{t:'準備緊急包', ten:'pack an emergency bag',ok:true}, c:{t:'熟記逃生路線', ten:'memorise the escape route',ok:true}, d:{t:'重物放高處', ten:'put heavy things on high shelves',ok:false}, e:{t:'堵住逃生門', ten:'block the exit door',ok:false}, f:{t:'不管裂縫', ten:'ignore the cracks',ok:false} },
        hint: { s: '重的東西放低、逃生路要通、緊急包要備好!', f: '提示:固定易倒的家具、準備緊急避難包、熟悉逃生路線;重物放高處會砸到人,堵住門逃不出去,牆裂縫要請專家檢修。', en: 'Keep heavy things low, keep escape routes clear, and have an emergency bag ready!' },
        why: { s: '固定櫃子、緊急包、逃生路線。', f: '地震防災三件事:固定高大家具、準備水糧手電筒等緊急包、規劃逃生路線;重物應放低處,通道保持暢通,地震後牆壁裂縫要請專業人士檢修。', en: 'Anchoring cabinets, packing an emergency bag, and memorising the escape route are all correct. Heavy objects on high shelves can fall on people, blocking the exit traps you inside, and wall cracks should be checked by a professional.' } },
      /* ★ v1.9.6(老師 2026-09-06)第 4 批 +4 組「跨領域題組」:自帶 q/hint/why(startGame 的 variant 覆蓋機制 v1.7.0 已支援),地圖 rows 沿用 */
      { cr: '6a2', q: { s: '踩過 3 個「容易傳熱的材料」再到終點!', f: '容易傳熱的材料(熱的良導體):踩過 3 個再走到終點。', en: 'Step on 3 materials that conduct heat well to reach the finish!' },
        marks: { a:{t:'鐵', ten:'iron',ok:true}, b:{t:'銅', ten:'copper',ok:true}, c:{t:'鋁', ten:'aluminium',ok:true}, d:{t:'木頭', ten:'wood',ok:false}, e:{t:'塑膠', ten:'plastic',ok:false}, f:{t:'保麗龍', ten:'styrofoam',ok:false} },
        hint: { s: '鍋子都用金屬做,因為金屬很會傳熱;鍋柄用木頭或塑膠才不燙手!', f: '提示:鐵、銅、鋁是金屬,熱的良導體;木頭、塑膠、保麗龍傳熱慢,是隔熱材料。', en: 'Pots are made of metal because metal conducts heat so well; handles are wood or plastic so they don\'t burn your hand!' },
        why: { s: '鐵、銅、鋁很會傳熱。', f: '金屬(鐵、銅、鋁)導熱快,所以鍋身用金屬;木頭、塑膠、保麗龍導熱慢,用來做鍋柄、保溫杯、保冷箱。', en: 'Iron, copper and aluminium are all good conductors of heat. Wood, plastic and styrofoam conduct heat slowly, so they\'re used as insulators.' } },
      { q: { s: '踩過 3 個「可以資源回收的東西」再到終點!', f: '可以資源回收的東西:踩過 3 個再走到終點。', en: 'Step on 3 things that can be recycled to reach the finish!' },
        marks: { a:{t:'寶特瓶', ten:'PET bottle',ok:true}, b:{t:'鋁罐', ten:'aluminium can',ok:true}, c:{t:'紙箱', ten:'cardboard box',ok:true}, d:{t:'用過衛生紙', ten:'used tissue',ok:false}, e:{t:'破陶瓷碗', ten:'broken ceramic bowl',ok:false}, f:{t:'塑膠吸管', ten:'plastic straw',ok:false} },
        hint: { s: '能再做成新東西的才回收;髒掉的、陶瓷、吸管都是一般垃圾!', f: '提示:寶特瓶、鋁罐、紙箱分別是塑膠、金屬、紙類回收;用過的衛生紙、陶瓷碗、吸管屬一般垃圾。', en: 'Only things that can be made into something new get recycled — dirty items, ceramics and straws are all regular trash!' },
        why: { s: '寶特瓶、鋁罐、紙箱可回收。', f: '寶特瓶(塑膠類)、鋁罐(金屬類)、紙箱(紙類)都能回收再製;用過的衛生紙已污染、陶瓷不屬回收類、吸管太小不易回收,都丟一般垃圾。', en: 'PET bottles, aluminium cans and cardboard boxes can all be recycled and remade. Used tissue is contaminated, ceramic isn\'t a recycling category, and straws are too small to recycle easily — all regular trash.' } },
      { q: { s: '踩過 3 個「台灣盛產的水果」再到終點!', f: '台灣盛產的水果:踩過 3 個再走到終點。', en: 'Step on 3 fruits that Taiwan grows a lot of to reach the finish!' },
        marks: { a:{t:'芒果', ten:'mango',ok:true}, b:{t:'鳳梨', ten:'pineapple',ok:true}, c:{t:'釋迦', ten:'sugar apple',ok:true}, d:{t:'櫻桃', ten:'cherry',ok:false}, e:{t:'奇異果', ten:'kiwifruit',ok:false}, f:{t:'藍莓', ten:'blueberry',ok:false} },
        hint: { s: '台灣是水果王國,想想夏天常吃到的本土水果!', f: '提示:芒果(台南玉井)、鳳梨(屏東、嘉義)、釋迦(台東)是台灣名產;櫻桃、奇異果、藍莓多為進口。', en: 'Taiwan is a fruit kingdom — think of local fruit you eat a lot in summer!' },
        why: { s: '芒果、鳳梨、釋迦是台灣水果。', f: '台灣氣候溫暖適合熱帶、亞熱帶水果:玉井芒果、關廟鳳梨、台東釋迦都是名產;櫻桃(美國、日本)、奇異果(紐西蘭)、藍莓多從溫帶國家進口。', en: 'Mango, pineapple and sugar apple are all well-known Taiwanese specialties. Cherries, kiwifruit and blueberries are mostly imported from temperate countries.' } },
      { q: { s: '踩過 3 個「台灣夜市小吃」再到終點!', f: '台灣夜市小吃:踩過 3 個再走到終點。', en: 'Step on 3 Taiwanese night market snacks to reach the finish!' },
        marks: { a:{t:'蚵仔煎', ten:'oyster omelette',ok:true}, b:{t:'珍珠奶茶', ten:'bubble tea',ok:true}, c:{t:'滷肉飯', ten:'braised pork rice',ok:true}, d:{t:'壽司', ten:'sushi',ok:false}, e:{t:'披薩', ten:'pizza',ok:false}, f:{t:'漢堡', ten:'hamburger',ok:false} },
        hint: { s: '從台灣發明、夜市一定有的小吃!', f: '提示:蚵仔煎、珍珠奶茶、滷肉飯是台灣代表小吃;壽司來自日本、披薩來自義大利、漢堡來自美國。', en: 'Snacks invented in Taiwan that you\'ll always find at a night market!' },
        why: { s: '蚵仔煎、珍奶、滷肉飯是台灣小吃。', f: '蚵仔煎是台灣夜市經典、珍珠奶茶 1980 年代在台灣發明、滷肉飯是台灣家常飯;壽司、披薩、漢堡分別源自日本、義大利、美國。', en: 'Oyster omelette, bubble tea and braised pork rice are all classic Taiwanese snacks. Sushi, pizza and hamburgers come from Japan, Italy and the USA.' } },
      /* ★ v1.9.0 第 3 批 +5 組 */
      { marks: { a: { t:'高屏溪', ten:'Gaoping River', ok: true }, b: { t:'曾文溪', ten:'Zengwen River', ok: true }, c: { t:'大甲溪', ten:'Dajia River', ok: true }, d: { t:'黃河', ten:'Yellow River', ok: false }, e: { t:'多瑙河', ten:'Danube', ok: false }, f: { t:'密西西比河', ten:'Mississippi', ok: false } },
        why: { s: '高屏溪、曾文溪、大甲溪是台灣的河川。', f: '高屏溪是台灣流域最大的河,曾文溪在台南,大甲溪在台中;黃河、多瑙河、密西西比河在國外。', en: 'Gaoping River, Zengwen River and Dajia River are correct; Yellow River, Danube and Mississippi are not.' } },
      { marks: { a: { t:'新店溪', ten:'Xindian Creek', ok: true }, b: { t:'指南溪', ten:'Zhinan Creek', ok: true }, c: { t:'基隆河', ten:'Keelung River', ok: true }, d: { t:'泰晤士河', ten:'Thames', ok: false }, e: { t:'恆河', ten:'Ganges', ok: false }, f: { t:'湄公河', ten:'Mekong', ok: false } },
        why: { s: '新店溪、指南溪、基隆河都在台灣。', f: '三條溪都屬淡水河水系;泰晤士河在英國、恆河在印度、湄公河在中南半島。', en: 'Xindian Creek, Zhinan Creek and Keelung River are correct; Thames, Ganges and Mekong are not.' } },
      { marks: { a: { t:'秀姑巒溪', ten:'Xiuguluan River', ok: true }, b: { t:'立霧溪', ten:'Liwu River', ok: true }, c: { t:'蘭陽溪', ten:'Lanyang River', ok: true }, d: { t:'萊茵河', ten:'Rhine', ok: false }, e: { t:'塞納河', ten:'Seine', ok: false }, f: { t:'剛果河', ten:'Congo River', ok: false } },
        why: { s: '秀姑巒溪、立霧溪、蘭陽溪都在台灣。', f: '秀姑巒溪、立霧溪在花蓮,蘭陽溪在宜蘭;萊茵河、塞納河在歐洲,剛果河在非洲。', en: 'Xiuguluan River, Liwu River and Lanyang River are correct; Rhine, Seine and Congo River are not.' } },
      { marks: { a: { t:'淡水河', ten:'Danshui River', ok: true }, b: { t:'濁水溪', ten:'Zhuoshui River', ok: true }, c: { t:'高屏溪', ten:'Gaoping River', ok: true }, d: { t:'尼羅河', ten:'Nile', ok: false }, e: { t:'長江', ten:'Yangtze River', ok: false }, f: { t:'亞馬遜河', ten:'Amazon', ok: false } },
        why: { s: '淡水河、濁水溪、高屏溪是台灣三大河川。', f: '淡水河在北部、濁水溪是台灣最長河川、高屏溪流域最大;尼羅河、長江、亞馬遜河是世界三大長河。', en: 'Danshui River, Zhuoshui River and Gaoping River are correct; Nile, Yangtze River and Amazon are not.' } },
      { marks: { a: { t:'大漢溪', ten:'Dahan Creek', ok: true }, b: { t:'烏溪', ten:'Wu River', ok: true }, c: { t:'八掌溪', ten:'Bazhang River', ok: true }, d: { t:'珠江', ten:'Pearl River', ok: false }, e: { t:'湄南河', ten:'Chao Phraya River', ok: false }, f: { t:'尼日河', ten:'Niger River', ok: false } },
        why: { s: '大漢溪、烏溪、八掌溪都在台灣。', f: '大漢溪屬淡水河水系,烏溪在台中彰化,八掌溪在嘉義台南交界;珠江在中國、湄南河在泰國。', en: 'Dahan Creek, Wu River and Bazhang River are correct; Pearl River, Chao Phraya River and Niger River are not.' } },

        { marks: { a:{t:"高屏溪", ten:'Gaoping River',ok:true}, b:{t:"曾文溪", ten:'Zengwen River',ok:true}, c:{t:"大甲溪", ten:'Dajia River',ok:true}, d:{t:"多瑙河", ten:'Danube',ok:false}, e:{t:"密西西比河", ten:'Mississippi',ok:false}, f:{t:"恆河", ten:'Ganges',ok:false} },
          why: { s: "高屏溪、曾文溪、大甲溪是台灣的河。", f: "三條都是台灣主要河川;多瑙河在歐洲、密西西比河在北美、恆河在印度。", en: 'Gaoping River, Zengwen River and Dajia River are correct; Danube, Mississippi and Ganges are not.' } },
        { marks: { a:{t:"新店溪", ten:'Xindian Creek',ok:true}, b:{t:"基隆河", ten:'Keelung River',ok:true}, c:{t:"秀姑巒溪", ten:'Xiuguluan River',ok:true}, d:{t:"萊茵河", ten:'Rhine',ok:false}, e:{t:"黃河", ten:'Yellow River',ok:false}, f:{t:"湄公河", ten:'Mekong',ok:false} },
          why: { s: "新店溪、基隆河、秀姑巒溪在台灣。", f: "新店溪與基隆河是淡水河支流,秀姑巒溪在花蓮;萊茵河在歐洲、黃河在中國、湄公河在東南亞。", en: 'Xindian Creek, Keelung River and Xiuguluan River are correct; Rhine, Yellow River and Mekong are not.' } }
      ],
      hint: { s: '學校旁邊就有一條河喔!世界有名的大河都不在台灣。', f: '提示:台灣的河川多半叫「某某溪」或「某某河」,而且都不長;長江在中國、尼羅河在非洲、亞馬遜河在南美洲,都是世界級的大河。', en: 'There\'s probably a river right by your school! The world\'s famous rivers are not in Taiwan.' },
      why: { s: '淡水河、濁水溪、景美溪都在台灣。',
             f: '景美溪流過木柵,注入新店溪、再匯入淡水河;濁水溪是台灣最長的河。長江在中國、尼羅河在非洲、亞馬遜河在南美洲。', en: 'The Danshui River, Zhuoshui River and Jingmei Creek are all in Taiwan. The Yangtze is in China, the Nile is in Africa, and the Amazon is in South America.' } }
  ]
},

/* ══ 15 ══ 動物特徵二分法(老師 2026-09-06 裁定「丙」:原「寵物調色小畫家」整款移除,改為本款;id 改 animal 不沿用 paint,舊調色成績自然作廢) ══ 自然·動物 ══ */
{
  id: 'animal',
  tag: '自然科學', tagEn: 'Science',   /* ★ v1.10.4 老師:關卡卡片左上角科目小標籤 */
  icon: '🐾',
  color: '#e07bc0',
  subject: '自然 · 動物的特徵與分類', subjectEn: 'Science · Animal traits',
  name: { s: '動物特徵二選一', f: '動物特徵二分法大挑戰', en: 'Animal Sorting' },
  diff: 2,
  skills: ['觀察', '分類推理'], skillsEn: ['Observe', 'Sort'],
  thumb: '寵物小屋.png',
  bgm: 'bgm-boss-01',   /* ★ v1.30.0 老師需求:15 款各換不同戰鬥曲,依文化適宜性挑選—動物特徵通識無特定文化,配奇幻貓怪BOSS戰BGM(原 bgm-summon) */
  amb: '動物大軍.gif',
  story: {
    s: '小英雄的動物朋友排隊來了,看圖說出牠的特徵!',
    f: '小英雄的寵物和台灣的野生動物排成一列。每一隻都藏著一個「分類線索」:卵生還是胎生?羽毛還是鱗片?用鰓還是用肺?答對就能把牠放進正確的家族。',
    en: 'The animal friends are lining up. Look and say their traits!'   /* ★ v1.11.0 英文版 */
  },
  goal: {
    s: '學會用「二選一」的方法分辨動物是哪一類。',
    f: '練習二分法檢索:用「有沒有脊椎、卵生或胎生、體表覆蓋物、呼吸器官、恆溫或變溫」等關鍵特徵,把動物歸入哺乳類、鳥類、爬蟲類、兩生類、魚類或昆蟲等類別。',
    en: 'Learn to sort animals with yes-or-no questions.'   /* ★ v1.11.0 英文版 */
  },
  how: {
    s: '看圖,兩個答案選一個。',
    f: '畫面出現一隻動物和一個特徵問題,只有兩個選項,請在 20 秒內選出正確的一個;答對加分並累積連擊,答錯會告訴你這一類動物的特徵。',
    en: 'Look at the picture and pick one of two answers.'   /* ★ v1.11.0 英文版 */
  },
  engine: 'quiz',
  pick: 15,   /* ★ v1.29.0 戰鬥模式:每局抽 15 題(KO=答對 10,留 5 題容錯)(原 pick:12) ｜ 題庫 68 題,每局隨機抽 12 題 */
  time: 20,
  /* ★ v1.9.0 優化⑤:口訣改為「答錯才顯示」(hintOnWrong),不再掛在題目上等於送答案 */
  hintOnWrong: { s: '想一想:有羽毛=鳥、有鱗片=魚或爬蟲、皮膚濕=兩生、有毛+喝奶=哺乳', f: '二分法線索:羽毛→鳥類;毛髮+胎生+哺乳→哺乳類;乾鱗片+卵生→爬蟲類;濕皮膚+蝌蚪→兩生類;鰓+鱗片→魚類;6 隻腳→昆蟲', en: 'Clues: feathers = bird; fur + milk = mammal; dry scales + eggs = reptile; wet skin + tadpole = amphibian; gills + scales = fish; 6 legs = insect' },
  questions: [
    { pic: 'species_s08', q: { s: '台灣黑熊是怎麼生寶寶的?', f: '台灣黑熊的繁殖方式是?' }, qen: 'How does the Formosan black bear have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 1,
      why: { s: '黑熊媽媽直接生出小熊,是胎生。', f: '哺乳類的特徵之一是胎生:小熊在媽媽肚子裡長大後出生,再喝母乳長大。' }, wen: 'Mother bears give birth to cubs. That is live birth.' },
    { pic: 'species_s08', q: { s: '台灣黑熊身上長的是什麼?', f: '台灣黑熊的體表覆蓋物是?' }, qen: 'What covers the Formosan black bear\'s body?', o: ['毛', '羽毛'], oen: ['Fur', 'Feathers'], a: 0,
      why: { s: '黑熊全身都是黑色的毛。', f: '哺乳類體表有毛髮,可以保暖;羽毛是鳥類才有的。' }, wen: 'Bears are covered in black fur.' },
    { pic: 'species_s08', q: { s: '台灣黑熊有脊椎嗎?', f: '台灣黑熊屬於脊椎動物還是無脊椎動物?' }, qen: 'Does the Formosan black bear have a backbone?', o: ['沒有脊椎', '有脊椎'], oen: ['No backbone', 'Has a backbone'], a: 1,
      why: { s: '熊摸得到背上的脊椎骨。', f: '哺乳類、鳥類、爬蟲類、兩生類、魚類都是脊椎動物,身體裡有一條脊椎骨支撐。' }, wen: 'You can feel the spine along a bear\'s back.' },
    { pic: 'species_s01', q: { s: '台灣藍鵲是怎麼生寶寶的?', f: '台灣藍鵲的繁殖方式是?' }, qen: 'How does the Taiwan blue magpie have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 0,
      why: { s: '鳥都是生蛋的,是卵生。', f: '鳥類全部卵生:在巢裡下蛋、孵蛋,雛鳥破殼而出。' }, wen: 'All birds lay eggs.' },
    { pic: 'species_s01', q: { s: '台灣藍鵲身上長的是什麼?', f: '台灣藍鵲的體表覆蓋物是?' }, qen: 'What covers the Taiwan blue magpie\'s body?', o: ['羽毛', '鱗片'], oen: ['Feathers', 'Scales'], a: 0,
      why: { s: '鳥身上是羽毛。', f: '羽毛是鳥類獨有的特徵,能保暖、防水,也讓牠們飛行。' }, wen: 'Birds are covered in feathers.' },
    { pic: 'species_s01', q: { s: '台灣藍鵲的體溫會跟著天氣變嗎?', f: '台灣藍鵲是恆溫動物還是變溫動物?' }, qen: 'Does the Taiwan blue magpie\'s body temperature change with the weather?', o: ['變溫', '恆溫'], oen: ['Cold-blooded', 'Warm-blooded'], a: 1,
      why: { s: '鳥和我們一樣,體溫一直差不多。', f: '鳥類和哺乳類是恆溫動物,不管冷熱體溫都維持穩定;爬蟲、兩生、魚類是變溫動物。' }, wen: 'Birds keep a steady body temperature, like us.' },
    { pic: 'species_s02', q: { s: '櫻花鉤吻鮭用什麼呼吸?', f: '櫻花鉤吻鮭在水中的呼吸器官是?' }, qen: 'How does the Formosan landlocked salmon breathe?', o: ['肺', '鰓'], oen: ['Lungs', 'Gills'], a: 1,
      why: { s: '魚用鰓在水裡呼吸。', f: '魚類用鰓把水中的氧氣吸進身體,離開水就沒辦法呼吸。' }, wen: 'Fish breathe underwater with gills.' },
    { pic: 'species_s02', q: { s: '櫻花鉤吻鮭身上長的是什麼?', f: '櫻花鉤吻鮭的體表覆蓋物是?' }, qen: 'What covers the salmon\'s body?', o: ['鱗片', '毛'], oen: ['Scales', 'Fur'], a: 0,
      why: { s: '魚身上是一片一片的鱗片。', f: '魚類體表有鱗片和黏液,可以保護身體、減少游泳阻力。' }, wen: 'Fish are covered in scales.' },
    { pic: 'species_s02', q: { s: '櫻花鉤吻鮭是怎麼生寶寶的?', f: '櫻花鉤吻鮭的繁殖方式是?' }, qen: 'How does the salmon have babies?', o: ['胎生', '卵生'], oen: ['Live birth', 'Lays eggs'], a: 1,
      why: { s: '魚媽媽在溪底產卵。', f: '大多數魚類卵生:秋天母魚在乾淨的礫石溪床產卵,小魚從卵孵出。' }, wen: 'The mother fish lays eggs on the stream bed.' },
    { pic: 'species_s03', q: { s: '紅耳龜身上長的是什麼?', f: '紅耳龜(巴西龜)的體表覆蓋物是?' }, qen: 'What covers the red-eared slider turtle?', o: ['羽毛', '硬殼和鱗片'], oen: ['Feathers', 'Hard shell and scales'], a: 1,
      why: { s: '烏龜有硬硬的殼。', f: '爬蟲類體表是乾燥的鱗片或甲殼,烏龜的殼就是特化的骨頭和角質板。' }, wen: 'Turtles have a hard shell.' },
    { pic: 'species_s03', q: { s: '紅耳龜是怎麼生寶寶的?', f: '紅耳龜的繁殖方式是?' }, qen: 'How does the red-eared slider have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 0,
      why: { s: '烏龜會在沙土裡下蛋。', f: '爬蟲類大多卵生,母龜把蛋埋在岸邊的土裡,靠陽光的溫度孵化。' }, wen: 'Turtles lay eggs in the sand.' },
    { pic: 'species_s03', q: { s: '紅耳龜要曬太陽才有力氣動,牠是?' /* ★ v1.10.0 稽核修正 */, f: '紅耳龜常爬上岸曬太陽,是因為牠是?' }, qen: 'The red-eared slider needs sunshine to move. It is a…', o: ['恆溫動物', '變溫動物'], oen: ['Warm-blooded animal', 'Cold-blooded animal'], a: 1,
      why: { s: '牠要靠太陽把身體曬暖。', f: '爬蟲類是變溫動物,體溫隨環境改變,所以要曬太陽提高體溫才能活動。' }, wen: 'It warms its body in the sun.' },
    { pic: 'species_s04', q: { s: '福壽螺有脊椎嗎?', f: '福壽螺屬於脊椎動物還是無脊椎動物?' }, qen: 'Does the apple snail have a backbone?', o: ['沒有脊椎', '有脊椎'], oen: ['No backbone', 'Has a backbone'], a: 0,
      why: { s: '螺的身體軟軟的,沒有骨頭。', f: '福壽螺是軟體動物,身體柔軟、靠硬殼保護,是無脊椎動物。' }, wen: 'A snail\'s body is soft with no bones.' },
    { pic: 'species_s04', q: { s: '圖中粉紅色的一團是什麼?', f: '福壽螺在水邊植物上留下的粉紅色團塊是?' }, qen: 'What is the pink cluster in the picture?', o: ['花', '卵'], oen: ['Flowers', 'Eggs'], a: 1,
      why: { s: '那是福壽螺的蛋!', f: '福壽螺把粉紅色的卵塊產在水面上方的植物莖上,一次幾百顆;看到可以幫忙清除。' }, wen: 'Those are apple snail eggs!' },
    { pic: 'species_s05', q: { s: '藍腹鷴是怎麼生寶寶的?', f: '藍腹鷴的繁殖方式是?' }, qen: 'How does the Swinhoe\'s pheasant have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 0,
      why: { s: '鳥都是生蛋的。', f: '藍腹鷴是台灣特有的雉雞,母鳥在地面築巢下蛋、孵蛋。' }, wen: 'All birds lay eggs.' },
    { pic: 'species_s05', q: { s: '藍腹鷴有翅膀,牠是哪一類?', f: '藍腹鷴有羽毛和翅膀,牠屬於?' }, qen: 'The Swinhoe\'s pheasant has wings. What group is it?', o: ['哺乳類', '鳥類'], oen: ['Mammal', 'Bird'], a: 1,
      why: { s: '有羽毛的都是鳥。', f: '羽毛是鳥類的關鍵特徵;藍腹鷴雖然多在地上走,還是會飛。' }, wen: 'Animals with feathers are birds.' },
    { pic: 'species_s06', q: { s: '樹蛙小時候長什麼樣?', f: '樹蛙的幼體是?' }, qen: 'What does a tree frog look like when it is young?', o: ['蝌蚪', '小青蛙'], oen: ['Tadpole', 'Small frog'], a: 0,
      why: { s: '青蛙小時候是蝌蚪,有尾巴沒有腳。', f: '兩生類會「變態」:卵→蝌蚪(用鰓呼吸)→長出腳、尾巴消失→成蛙(用肺和皮膚呼吸)。' }, wen: 'Baby frogs are tadpoles with tails and no legs.' },
    { pic: 'species_s06', q: { s: '樹蛙的皮膚是怎樣的?', f: '樹蛙的體表特徵是?' }, qen: 'What is a tree frog\'s skin like?', o: ['濕濕滑滑', '乾燥有鱗片'], oen: ['Wet and slippery', 'Dry with scales'], a: 0,
      why: { s: '青蛙皮膚要保持濕濕的。', f: '兩生類皮膚薄而濕潤,可以幫忙呼吸;皮膚乾掉就會有危險,所以牠們住在潮濕的地方。' }, wen: 'Frog skin must stay wet.' },
    { pic: 'species_s06', q: { s: '樹蛙是怎麼生寶寶的?', f: '樹蛙的繁殖方式是?' }, qen: 'How does the tree frog have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 0,
      why: { s: '青蛙在水裡產卵。', f: '兩生類卵生,卵沒有硬殼,必須產在水中或潮濕的地方。' }, wen: 'Frogs lay eggs in water.' },
    { pic: 'species_s07', q: { s: '綠鬣蜥身上長的是什麼?', f: '綠鬣蜥的體表覆蓋物是?' }, qen: 'What covers the green iguana\'s body?', o: ['鱗片', '毛'], oen: ['Scales', 'Fur'], a: 0,
      why: { s: '蜥蜴身上是乾乾的鱗片。', f: '爬蟲類體表有乾燥的角質鱗片,可以防止水分散失,所以能住在乾燥的地方。' }, wen: 'Lizards have dry scales.' },
    { pic: 'species_s07', q: { s: '綠鬣蜥的體溫會跟著天氣變嗎?', f: '綠鬣蜥是恆溫動物還是變溫動物?' }, qen: 'Does the green iguana\'s body temperature change with the weather?', o: ['變溫', '恆溫'], oen: ['Cold-blooded', 'Warm-blooded'], a: 0,
      why: { s: '天氣冷牠就動不了。', f: '爬蟲類是變溫動物;台灣冬天寒流時,野外的綠鬣蜥會因為太冷而從樹上掉下來。' }, wen: 'When it is cold, it cannot move.' },
    { pic: 'species_s07', q: { s: '綠鬣蜥是怎麼生寶寶的?', f: '綠鬣蜥的繁殖方式是?' }, qen: 'How does the green iguana have babies?', o: ['胎生', '卵生'], oen: ['Live birth', 'Lays eggs'], a: 1,
      why: { s: '蜥蜴會下蛋。', f: '綠鬣蜥一次可產數十顆蛋,埋在土裡孵化,這也是牠在台灣野外快速增加的原因。' }, wen: 'Lizards lay eggs.' },
    { pic: 'species_s09', q: { s: '麻雀身上長的是什麼?', f: '麻雀的體表覆蓋物是?' }, qen: 'What covers the sparrow\'s body?', o: ['羽毛', '毛'], oen: ['Feathers', 'Fur'], a: 0,
      why: { s: '鳥身上是羽毛。', f: '羽毛輕又保暖,鳥類靠羽毛飛行和保持體溫。' }, wen: 'Birds are covered in feathers.' },
    { pic: 'species_s09', q: { s: '麻雀是怎麼生寶寶的?', f: '麻雀的繁殖方式是?' }, qen: 'How does the sparrow have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 0,
      why: { s: '麻雀在屋簷下築巢下蛋。', f: '鳥類全部卵生;麻雀常在屋簷縫隙築巢,一窩約 4~6 顆蛋。' }, wen: 'Sparrows build nests under roofs and lay eggs.' },
    { pic: 'species_s09', q: { s: '麻雀有牙齒嗎?', f: '鳥類的嘴巴特徵是?' }, qen: 'Does a sparrow have teeth?', o: ['有一排小牙齒', '沒有牙齒,只有喙'], oen: ['A row of small teeth', 'No teeth, only a beak'], a: 1,
      why: { s: '鳥用硬硬的嘴巴啄東西。', f: '鳥類沒有牙齒,用角質的喙啄食;麻雀的喙短而粗,適合吃種子。' }, wen: 'Birds peck with a hard beak.' },
    { pic: 'species_s10', q: { s: '吳郭魚用什麼呼吸?', f: '吳郭魚的呼吸器官是?' }, qen: 'How does the tilapia breathe?', o: ['肺', '鰓'], oen: ['Lungs', 'Gills'], a: 1,
      why: { s: '魚用鰓呼吸。', f: '魚類用鰓呼吸,鰓蓋一開一合就是在把水送過鰓。' }, wen: 'Fish breathe with gills.' },
    { pic: 'species_s10', q: { s: '吳郭魚的體溫會跟著水溫變嗎?', f: '吳郭魚是恆溫動物還是變溫動物?' }, qen: 'Does the tilapia\'s body temperature change with the water?', o: ['變溫', '恆溫'], oen: ['Cold-blooded', 'Warm-blooded'], a: 0,
      why: { s: '水多冷魚就多冷。', f: '魚類是變溫動物,體溫跟著水溫改變。' }, wen: 'The fish is as cold as the water.' },
    { pic: 'species_s11', q: { s: '螢火蟲有幾隻腳?', f: '螢火蟲是昆蟲,昆蟲的腳有幾隻?' }, qen: 'How many legs does a firefly have?', o: ['8 隻', '6 隻'], oen: ['8 legs', '6 legs'], a: 1,
      why: { s: '昆蟲都是 6 隻腳。', f: '昆蟲的特徵:身體分頭、胸、腹三節,胸部有 6 隻腳,大多有翅膀;8 隻腳的是蜘蛛。' }, wen: 'All insects have 6 legs.' },
    { pic: 'species_s11', q: { s: '螢火蟲有脊椎嗎?', f: '螢火蟲屬於脊椎動物還是無脊椎動物?' }, qen: 'Does a firefly have a backbone?', o: ['沒有脊椎', '有脊椎'], oen: ['No backbone', 'Has a backbone'], a: 0,
      why: { s: '昆蟲身體裡沒有脊椎骨。', f: '昆蟲是無脊椎動物,靠外面硬硬的外骨骼保護身體。' }, wen: 'Insects have no backbone.' },
    { pic: 'species_s11', q: { s: '螢火蟲小時候長得像爸媽嗎?', f: '螢火蟲的幼蟲和成蟲外形?' }, qen: 'Does a young firefly look like its parents?', o: ['不像,要經過變態', '一模一樣'], oen: ['No, it changes shape', 'Exactly the same'], a: 0,
      why: { s: '幼蟲像小毛毛蟲,長大才有翅膀。', f: '螢火蟲是完全變態的昆蟲:卵→幼蟲→蛹→成蟲,幼蟲住在水邊吃螺類。' }, wen: 'The larva looks like a little worm. It gets wings when grown.' },
    { pic: 'species_s12', q: { s: '水獺是怎麼生寶寶的?', f: '水獺的繁殖方式是?' }, qen: 'How does the otter have babies?', o: ['胎生', '卵生'], oen: ['Live birth', 'Lays eggs'], a: 0,
      why: { s: '水獺媽媽直接生小水獺。', f: '水獺是哺乳類,胎生、哺乳,身上有毛。' }, wen: 'Mother otters give birth to pups.' },
    { pic: 'species_s12', q: { s: '水獺會游泳,牠用什麼呼吸?', f: '水獺常在水中活動,牠的呼吸器官是?' }, qen: 'The otter can swim. How does it breathe?', o: ['肺', '鰓'], oen: ['Lungs', 'Gills'], a: 0,
      why: { s: '水獺要浮上來換氣。', f: '哺乳類用肺呼吸,水獺潛水後一定要浮出水面吸氣;用鰓呼吸的是魚。' }, wen: 'Otters come up for air.' },
    { pic: 'species_s12', q: { s: '水獺身上長的是什麼?', f: '水獺的體表覆蓋物是?' }, qen: 'What covers the otter\'s body?', o: ['鱗片', '毛'], oen: ['Scales', 'Fur'], a: 1,
      why: { s: '水獺有防水的毛。', f: '哺乳類體表有毛;水獺的毛特別密,能把水隔開保暖。' }, wen: 'Otters have waterproof fur.' },
    { pic: 'animal_turtle.webp', q: { s: '綠蠵龜用什麼呼吸?', f: '綠蠵龜一直住在海裡,牠的呼吸器官是?' }, qen: 'How does the green sea turtle breathe?', o: ['肺', '鰓'], oen: ['Lungs', 'Gills'], a: 0,
      why: { s: '海龜要浮上來換氣。', f: '海龜是爬蟲類,用肺呼吸,潛水一段時間就要浮出水面。' }, wen: 'Sea turtles come up for air.' },
    { pic: 'animal_turtle.webp', q: { s: '綠蠵龜在哪裡下蛋?', f: '綠蠵龜的繁殖方式是?' }, qen: 'Where does the green sea turtle lay eggs?', o: ['在海裡生小龜', '上岸在沙灘下蛋'], oen: ['Gives birth in the sea', 'On the beach in the sand'], a: 1,
      why: { s: '龜媽媽晚上爬上沙灘挖洞下蛋。', f: '綠蠵龜卵生,母龜回到出生的沙灘產卵;小龜孵出後自己爬回大海。' }, wen: 'The mother crawls onto the beach at night and digs a nest.' },
    { pic: 'animal_sikadeer.webp', q: { s: '梅花鹿是怎麼生寶寶的?', f: '梅花鹿的繁殖方式是?' }, qen: 'How does the sika deer have babies?', o: ['胎生', '卵生'], oen: ['Live birth', 'Lays eggs'], a: 0,
      why: { s: '鹿媽媽直接生小鹿。', f: '梅花鹿是哺乳類,胎生、哺乳;小鹿出生沒多久就能站起來。' }, wen: 'Mother deer give birth to fawns.' },
    { pic: 'animal_sikadeer.webp', q: { s: '梅花鹿吃什麼?', f: '梅花鹿的食性是?' }, qen: 'What does the sika deer eat?', o: ['吃植物', '吃肉'], oen: ['Plants', 'Meat'], a: 0,
      why: { s: '鹿吃草和樹葉。', f: '梅花鹿是草食動物,牙齒平平的適合磨碎草葉。' }, wen: 'Deer eat grass and leaves.' },
    { pic: 'animal_horseshoecrab.webp', q: { s: '鱟有脊椎嗎?', f: '鱟屬於脊椎動物還是無脊椎動物?' }, qen: 'Does the horseshoe crab have a backbone?', o: ['有脊椎', '沒有脊椎'], oen: ['Has a backbone', 'No backbone'], a: 1,
      why: { s: '鱟的硬殼在外面,裡面沒有脊椎骨。', f: '鱟是節肢動物,靠外骨骼保護,是無脊椎動物;牠的樣子四億年幾乎沒變,被叫做「活化石」。' }, wen: 'Its hard shell is outside; there is no backbone inside.' },
    { pic: 'animal_horseshoecrab.webp', q: { s: '鱟的血是什麼顏色?', f: '鱟的血液顏色是?' }, qen: 'What color is horseshoe crab blood?', o: ['紅色', '藍色'], oen: ['Red', 'Blue'], a: 1,
      why: { s: '鱟的血是藍色的!', f: '鱟的血液含銅,遇到氧氣呈藍色;人類的血含鐵所以是紅色。' }, wen: 'Horseshoe crab blood is blue!' },
    { pic: 'animal_bulbul.webp', q: { s: '白頭翁是怎麼生寶寶的?', f: '白頭翁的繁殖方式是?' }, qen: 'How does the Chinese bulbul have babies?', o: ['胎生', '卵生'], oen: ['Live birth', 'Lays eggs'], a: 1,
      why: { s: '鳥都是生蛋的。', f: '鳥類全部卵生;白頭翁春天在樹上築碗形的巢下蛋。' }, wen: 'All birds lay eggs.' },
    { pic: 'animal_barbet.webp', q: { s: '五色鳥用什麼做窩?', f: '五色鳥的築巢方式是?' }, qen: 'How does the Taiwan barbet make its nest?', o: ['在樹幹上啄洞', '用樹枝堆巢'], oen: ['Pecks a hole in a tree trunk', 'Piles up twigs'], a: 0,
      why: { s: '牠像啄木鳥一樣在樹上鑿洞。', f: '五色鳥會用粗壯的喙在枯木上鑿出樹洞當巢,所以叫「花和尚」的牠也是森林裡的木匠。' }, wen: 'It digs a hole in a tree like a woodpecker.' },
    { pic: 'animal_macaque.webp', q: { s: '台灣獼猴是怎麼生寶寶的?', f: '台灣獼猴的繁殖方式是?' }, qen: 'How does the Formosan macaque have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 1,
      why: { s: '猴媽媽直接生小猴子,還會抱著餵奶。', f: '台灣獼猴是哺乳類,胎生、哺乳,小猴子會抓著媽媽的肚子。' }, wen: 'Mother monkeys give birth and feed their babies milk.' },
    { pic: 'animal_macaque.webp', q: { s: '台灣獼猴的體溫會跟著天氣變嗎?', f: '台灣獼猴是恆溫動物還是變溫動物?' }, qen: 'Does the macaque\'s body temperature change with the weather?', o: ['恆溫', '變溫'], oen: ['Warm-blooded', 'Cold-blooded'], a: 0,
      why: { s: '猴子跟人一樣體溫固定。', f: '哺乳類是恆溫動物,靠毛髮保暖、流汗或喘氣散熱,體溫維持穩定。' }, wen: 'Monkeys keep a steady body temperature like people.' },
    { pic: 'animal_salamander.webp', q: { s: '大山椒魚是魚嗎?', f: '日本大山椒魚雖然叫「魚」,牠其實是?' }, qen: 'Is the giant salamander a fish?', o: ['魚類', '兩生類'], oen: ['Fish', 'Amphibian'], a: 1,
      why: { s: '牠有四隻腳,是兩生類!', f: '大山椒魚是世界最大的兩生類,皮膚濕潤、有四肢,幼體用鰓、成體主要用皮膚呼吸。' }, wen: 'It has four legs. It is an amphibian!' },
    { pic: 'animal_salamander.webp', q: { s: '大山椒魚的皮膚是怎樣的?', f: '大山椒魚的體表特徵是?' }, qen: 'What is the giant salamander\'s skin like?', o: ['濕濕滑滑', '乾燥有鱗片'], oen: ['Wet and slippery', 'Dry with scales'], a: 0,
      why: { s: '兩生類皮膚都是濕的。', f: '兩生類皮膚必須保持濕潤才能幫助呼吸,所以牠們一輩子離不開水邊。' }, wen: 'Amphibians have wet skin.' },
    { pic: 'animal_moonbear.webp', q: { s: '月輪熊冬天在做什麼?', f: '月輪熊(亞洲黑熊)冬天的習性是?' }, qen: 'What does the moon bear do in winter?', o: ['遷徙到南方', '冬眠'], oen: ['Migrates south', 'Hibernates'], a: 1,
      why: { s: '熊冬天會躲起來睡覺。', f: '月輪熊在秋天吃很多儲存脂肪,冬天躲進樹洞冬眠;遷徙是候鳥的習性。' }, wen: 'Bears hide and sleep in winter.' },
    { pic: 'animal_panda.webp', q: { s: '熊貓是怎麼生寶寶的?', f: '熊貓的繁殖方式是?' }, qen: 'How does the giant panda have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 1,
      why: { s: '熊貓媽媽直接生小熊貓,剛出生粉紅色小小的。', f: '熊貓是哺乳類,胎生、哺乳;新生兒只有 100 多公克。' }, wen: 'Mother pandas give birth to tiny pink cubs.' },
    { pic: 'animal_panda.webp', q: { s: '熊貓主要吃什麼?', f: '熊貓的主要食物是?' }, qen: 'What does the giant panda mainly eat?', o: ['竹子', '肉'], oen: ['Bamboo', 'Meat'], a: 0,
      why: { s: '熊貓一天吃好多竹子。', f: '熊貓雖然屬於食肉目,但 99% 的食物是竹子,每天要吃十幾公斤。' }, wen: 'Pandas eat lots of bamboo every day.' },
    { pic: 'animal_stoat.webp', q: { s: '白鼬冬天為什麼變白色?', f: '白鼬冬天毛色變白的作用是?' }, qen: 'Why does the stoat turn white in winter?', o: ['在雪地裡保護自己', '因為太冷'], oen: ['To hide in the snow', 'Because it is cold'], a: 0,
      why: { s: '白色在雪地裡不容易被發現。', f: '白鼬夏天棕色、冬天白色,是保護色:和環境一樣的顏色可以躲過天敵、也方便偷偷靠近獵物。' }, wen: 'White is hard to see in the snow.' },
    { pic: 'animal_leopardcat.webp', q: { s: '石虎是怎麼生寶寶的?', f: '石虎的繁殖方式是?' }, qen: 'How does the leopard cat have babies?', o: ['胎生', '卵生'], oen: ['Live birth', 'Lays eggs'], a: 0,
      why: { s: '石虎媽媽直接生小石虎。', f: '石虎是哺乳類,胎生、哺乳;牠是台灣僅存的原生貓科動物。' }, wen: 'Mother leopard cats give birth to kittens.' },
    { pic: 'animal_leopardcat.webp', q: { s: '石虎吃什麼?', f: '石虎的食性是?' }, qen: 'What does the leopard cat eat?', o: ['吃肉', '吃植物'], oen: ['Meat', 'Plants'], a: 0,
      why: { s: '石虎抓老鼠、小鳥來吃。', f: '石虎是肉食動物,有尖銳的犬齒和爪子,主要獵捕老鼠、鳥和昆蟲。' }, wen: 'It hunts mice and small birds.' },
    { pic: 'animal_pheasant.webp', q: { s: '綠雉身上長的是什麼?', f: '綠雉的體表覆蓋物是?' }, qen: 'What covers the green pheasant\'s body?', o: ['羽毛', '毛'], oen: ['Feathers', 'Fur'], a: 0,
      why: { s: '牠是鳥,身上是羽毛。', f: '綠雉是日本國鳥,雄鳥羽毛綠色有金屬光澤;羽毛是鳥類獨有的特徵。' }, wen: 'It is a bird, so it has feathers.' },
    { pic: 'animal_kingfisher.webp', q: { s: '翠鳥怎麼抓魚?', f: '翠鳥的捕食方式是?' }, qen: 'How does the kingfisher catch fish?', o: ['衝進水裡用嘴夾魚', '用腳抓魚'], oen: ['Dives into the water and grabs with its beak', 'Grabs with its feet'], a: 0,
      why: { s: '牠像箭一樣衝進水裡。', f: '翠鳥在枝頭觀察,看到魚就俯衝入水,用又長又尖的喙夾住魚;牠的喙就是抓魚工具。' }, wen: 'It dives into the water like an arrow.' },
    { pic: 'animal_koi.webp', q: { s: '錦鯉用什麼呼吸?', f: '錦鯉的呼吸器官是?' }, qen: 'How does the koi breathe?', o: ['鰓', '肺'], oen: ['Gills', 'Lungs'], a: 0,
      why: { s: '魚用鰓呼吸。', f: '魚類用鰓呼吸;錦鯉張嘴不是在喝水,是把水送過鰓。' }, wen: 'Fish breathe with gills.' },
    { pic: 'animal_koi.webp', q: { s: '錦鯉是怎麼生寶寶的?', f: '錦鯉的繁殖方式是?' }, qen: 'How does the koi have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 0,
      why: { s: '魚會產卵。', f: '錦鯉卵生,一次產下數萬顆黏在水草上的卵。' }, wen: 'Fish lay eggs.' },
    { pic: 'animal_snowmonkey.webp', q: { s: '雪猴身上長的是什麼?', f: '雪猴(日本獼猴)的體表覆蓋物是?' }, qen: 'What covers the snow monkey\'s body?', o: ['羽毛', '毛'], oen: ['Feathers', 'Fur'], a: 1,
      why: { s: '猴子全身是毛。', f: '哺乳類體表有毛;雪猴的毛又厚又長,能在下雪的地方生活。' }, wen: 'Monkeys are covered in fur.' },
    { pic: 'animal_nightheron.webp', q: { s: '黑冠麻鷺最愛吃什麼?', f: '黑冠麻鷺在草地上常常抓的食物是?' }, qen: 'What does the Malayan night heron love to eat?', o: ['蚯蚓', '果子'], oen: ['Earthworms', 'Fruit'], a: 0,
      why: { s: '牠站在草地上等蚯蚓出來。', f: '黑冠麻鷺常在校園草地上「定格」不動,發現蚯蚓就用長喙拉出來吃。' }, wen: 'It stands on the grass waiting for worms.' },
    { pic: 'animal_tsushimacat.webp', q: { s: '對馬山貓是怎麼生寶寶的?', f: '對馬山貓的繁殖方式是?' }, qen: 'How does the Tsushima leopard cat have babies?', o: ['胎生', '卵生'], oen: ['Live birth', 'Lays eggs'], a: 0,
      why: { s: '貓媽媽直接生小貓。', f: '貓科動物是哺乳類,胎生、哺乳。' }, wen: 'Mother cats give birth to kittens.' },
    { pic: 'animal_naradeer.webp', q: { s: '鹿的角每年會怎樣?', f: '公鹿的角有什麼特別?' }, qen: 'What happens to a deer\'s antlers every year?', o: ['每年會掉再長新的', '一輩子只長一次'], oen: ['They fall off and grow again', 'They grow only once'], a: 0,
      why: { s: '鹿角每年掉一次再長。', f: '鹿角是骨質,雄鹿每年脫落再重新長出;牛角是角質,一輩子不換。' }, wen: 'Antlers drop once a year and grow back.' },
    { pic: 'animal_dog.webp', q: { s: '狗是怎麼生寶寶的?', f: '狗的繁殖方式是?' }, qen: 'How does a dog have babies?', o: ['胎生', '卵生'], oen: ['Live birth', 'Lays eggs'], a: 0,
      why: { s: '狗媽媽直接生小狗,還會餵奶。', f: '狗是哺乳類,胎生、哺乳,體表有毛。' }, wen: 'Mother dogs give birth and feed puppies milk.' },
    { pic: 'animal_rabbit.webp', q: { s: '兔子吃什麼?', f: '兔子的食性是?' }, qen: 'What does a rabbit eat?', o: ['吃植物', '吃肉'], oen: ['Plants', 'Meat'], a: 0,
      why: { s: '兔子吃草和紅蘿蔔。', f: '兔子是草食動物,門牙會一直生長,要靠啃東西磨牙。' }, wen: 'Rabbits eat grass and carrots.' },
    { pic: 'animal_toad.webp', q: { s: '蟾蜍小時候長什麼樣?', f: '蟾蜍的幼體是?' }, qen: 'What does a toad look like when it is young?', o: ['小蟾蜍', '蝌蚪'], oen: ['Small toad', 'Tadpole'], a: 1,
      why: { s: '蟾蜍小時候也是蝌蚪。', f: '蟾蜍和青蛙一樣是兩生類,幼體是蝌蚪,經過變態才長成四隻腳的成體。' }, wen: 'Toads start as tadpoles too.' },
    { pic: 'animal_crane.webp', q: { s: '丹頂鶴是怎麼生寶寶的?', f: '丹頂鶴的繁殖方式是?' }, qen: 'How does the red-crowned crane have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 0,
      why: { s: '鳥都是生蛋的。', f: '丹頂鶴在濕地築巢下蛋,爸媽輪流孵蛋約一個月。' }, wen: 'All birds lay eggs.' },
    { pic: 'animal_ibis.webp', q: { s: '埃及聖䴉身上長的是什麼?', f: '埃及聖䴉的體表覆蓋物是?' }, qen: 'What covers the sacred ibis?', o: ['羽毛', '毛'], oen: ['Feathers', 'Fur'], a: 0,
      why: { s: '牠是鳥,身上是羽毛。', f: '埃及聖䴉是鳥類;牠在台灣是外來入侵種,長長彎彎的喙用來在泥地裡找食物。' }, wen: 'It is a bird, so it has feathers.' },
    { pic: 'animal_hawk.webp', q: { s: '老鷹用什麼抓獵物?', f: '猛禽捕食的主要工具是?' }, qen: 'What does an eagle use to catch prey?', o: ['翅膀', '尖銳的爪子'], oen: ['Wings', 'Sharp claws'], a: 1,
      why: { s: '老鷹的腳爪又尖又有力。', f: '猛禽有鉤狀的喙和銳利的爪,先用爪抓住獵物再用喙撕開。' }, wen: 'Eagle claws are sharp and strong.' },
    { pic: 'animal_jackal.webp', q: { s: '胡狼是怎麼生寶寶的?', f: '胡狼(犬科)的繁殖方式是?' }, qen: 'How does the jackal have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 1,
      why: { s: '胡狼跟狗一樣直接生小寶寶。', f: '犬科動物是哺乳類,胎生、哺乳,體表有毛。' }, wen: 'Jackals give birth like dogs.' },
    { pic: 'animal_scarab.webp', q: { s: '糞金龜有幾隻腳?', f: '糞金龜(聖甲蟲)是昆蟲,腳有幾隻?' }, qen: 'How many legs does a dung beetle have?', o: ['6 隻', '8 隻'], oen: ['6 legs', '8 legs'], a: 0,
      why: { s: '昆蟲都是 6 隻腳。', f: '昆蟲的腳一定是 6 隻,長在胸部;糞金龜會把糞便滾成球當食物和育兒室。' }, wen: 'All insects have 6 legs.' },
    { pic: 'animal_scarab.webp', q: { s: '糞金龜有脊椎嗎?', f: '糞金龜屬於脊椎動物還是無脊椎動物?' }, qen: 'Does a dung beetle have a backbone?', o: ['沒有脊椎', '有脊椎'], oen: ['No backbone', 'Has a backbone'], a: 0,
      why: { s: '昆蟲身體裡沒有脊椎骨。', f: '昆蟲是無脊椎動物,靠堅硬的外骨骼保護身體。' }, wen: 'Insects have no backbone.' },
    /* ★ v1.9.7(老師裁定丁)一・五下第三單元「動物」分類/運動/繁殖類 73 題混入(四選項) */
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '人類手臂運動,哪一個正確?', f: '關於人類手臂運動的敘述，哪一項正確？' }, qen: 'Which is correct about how the human arm moves?', o: ['只要有肌肉就能動', '彎曲時內側肌肉舒張', '伸直時外側肌肉收縮', '骨骼會主動收縮帶動肌肉'], oen: ['Muscles alone can move it', 'The inner muscle relaxes when bending', 'The outer muscle contracts when straightening', 'Bones contract to pull muscles'], a: 2, why: { s: '答案是「伸直時外側肌肉收縮」。', f: '正確答案是「伸直時外側肌肉收縮」。' }, wen: 'The outer muscle contracts to straighten the arm.' }   /* 複習#9101 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一種動物的運動器官是「鰭」?', f: '哪一種動物的運動器官主要是「鰭」？' }, qen: 'Which animal moves with fins?', o: ['鴨子', '魚', '候鳥', '蜘蛛'], oen: ['Duck', 'Fish', 'Migrating bird', 'Spider'], a: 1, why: { s: '答案是「魚」。', f: '正確答案是「魚」。' }, wen: 'Fish swim with fins.' }   /* 複習#9102 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '蚯蚓沒有骨骼,牠是靠什麼方式在土裡活動?', f: '蚯蚓沒有骨骼，牠主要是靠什麼方式在土裡活動？' }, qen: 'Earthworms have no bones. How do they move in soil?', o: ['腹足', '翅膀', '肌肉與剛毛', '八隻腕'], oen: ['Foot', 'Wings', 'Muscles and bristles', 'Eight arms'], a: 2, why: { s: '答案是「肌肉與剛毛」。', f: '正確答案是「肌肉與剛毛」。' }, wen: 'They use muscles and tiny bristles.' }   /* 複習#9103 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '人體骨骼與骨骼的連接處稱為什麼?', f: '人體骨骼與骨骼的連接處稱為什麼？' }, qen: 'What do we call the place where two bones meet?', o: ['關節', '肌肉', '韌帶', '纖維'], oen: ['Joint', 'Muscle', 'Ligament', 'Fiber'], a: 0, why: { s: '答案是「關節」。', f: '正確答案是「關節」。' }, wen: 'Bones meet at joints.' }   /* 複習#9104 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '動物「求偶」,哪一個錯誤?', f: '關於動物「求偶」的敘述，哪一項錯誤？' }, qen: 'Which is WRONG about courtship?', o: ['為了吸引異性', '為了繁衍後代', '每一種動物求偶方式都一樣', '螢火蟲會利用發光求偶'], oen: ['It attracts a mate', 'It is for having offspring', 'Every animal courts the same way', 'Fireflies glow to court'], a: 2, why: { s: '答案是「每一種動物求偶方式都一樣」。', f: '正確答案是「每一種動物求偶方式都一樣」。' }, wen: 'Different animals court in different ways.' }   /* 複習#9105 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '雄孔雀展開鮮豔的尾羽是為了什麼?', f: '雄孔雀展開鮮豔的尾羽是為了什麼？' }, qen: 'Why does a male peacock spread its bright tail?', o: ['嚇跑敵人', '捕食獵物', '吸引雌孔雀', '準備飛行'], oen: ['To scare enemies', 'To catch prey', 'To attract a female', 'To get ready to fly'], a: 2, why: { s: '答案是「吸引雌孔雀」。', f: '正確答案是「吸引雌孔雀」。' }, wen: 'It is to attract a female peacock.' }   /* 複習#9106 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「卵生動物」胚胎發育所需的養分主要來源為何?', f: '「卵生動物」胚胎發育所需的養分主要來源為何？' }, qen: 'Where do egg-laying babies get their food?', o: ['母體的血液', '卵黃與蛋白', '胎盤', '外界的水分'], oen: ['Mother\'s blood', 'Yolk and egg white', 'Placenta', 'Water outside'], a: 1, why: { s: '答案是「卵黃與蛋白」。', f: '正確答案是「卵黃與蛋白」。' }, wen: 'The yolk and egg white feed the embryo.' }   /* 複習#9107 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「胎生動物」的特徵,哪一個正確?', f: '關於「胎生動物」的特徵，哪一項正確？' }, qen: 'Which is correct about live-birth animals?', o: ['小寶寶在母體外孵化', '小寶寶產出時已有完整形體', '一次產下的數量通常比卵生多', '胚胎由卵黃提供養分'], oen: ['Babies hatch outside the mother', 'Babies are born fully formed', 'They have more babies than egg-layers', 'The yolk feeds the embryo'], a: 1, why: { s: '答案是「小寶寶產出時已有完整形體」。', f: '正確答案是「小寶寶產出時已有完整形體」。' }, wen: 'Live-birth babies are born fully formed.' }   /* 複習#9108 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一種動物具有「育兒袋」來保護幼兒?', f: '哪一種動物具有「育兒袋」來保護幼兒？' }, qen: 'Which animal has a pouch to protect its baby?', o: ['狗', '鱷魚', '袋鼠', '負子蟲'], oen: ['Dog', 'Crocodile', 'Kangaroo', 'Giant water bug'], a: 2, why: { s: '答案是「袋鼠」。', f: '正確答案是「袋鼠」。' }, wen: 'Kangaroos carry babies in a pouch.' }   /* 複習#9109 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「社會性的行為」,哪種動物的描述正確?', f: '關於「社會性的行為」，哪種動物的描述正確？' }, qen: 'Which is a correct example of social behavior?', o: ['蜜蜂各有分工，共同生活', '鬥魚成群生活互相幫忙', '蜘蛛會合作織網', '變色龍會群體打獵'], oen: ['Bees share jobs and live together', 'Fighting fish live in groups and help each other', 'Spiders weave webs together', 'Chameleons hunt in groups'], a: 0, why: { s: '答案是「蜜蜂各有分工，共同生活」。', f: '正確答案是「蜜蜂各有分工，共同生活」。' }, wen: 'Bees live together and share the work.' }   /* 複習#9111 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '蜜蜂家族中,負責「產卵」的是誰?', f: '蜜蜂家族中，負責「產卵」的是誰？' }, qen: 'In a bee family, who lays the eggs?', o: ['雄蜂', '工蜂', '蜂后', '偵查蜂'], oen: ['Drone', 'Worker bee', 'Queen bee', 'Scout bee'], a: 2, why: { s: '答案是「蜂后」。', f: '正確答案是「蜂后」。' }, wen: 'The queen lays the eggs.' }   /* 複習#9112 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '動物「傳遞訊息」的方式,哪一個錯誤?', f: '關於動物「傳遞訊息」的方式，哪一項錯誤？' }, qen: 'Which is WRONG about how animals send messages?', o: ['蜜蜂會跳舞', '海豚靠聲音溝通', '螞蟻會留下氣味', '所有的動物都靠語言溝通'], oen: ['Bees dance', 'Dolphins use sound', 'Ants leave scent', 'All animals use language'], a: 3, why: { s: '答案是「所有的動物都靠語言溝通」。', f: '正確答案是「所有的動物都靠語言溝通」。' }, wen: 'Not all animals use language.' }   /* 複習#9113 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一種特徵是由父母「遺傳」給子代的?', f: '下列哪一種特徵是由父母「遺傳」給子代的？' }, qen: 'Which trait is passed from parents to children?', o: ['疤痕', '雙眼皮', '染過的髮色', '騎腳踏車的技術'], oen: ['A scar', 'Double eyelids', 'Dyed hair color', 'Riding a bike'], a: 1, why: { s: '答案是「雙眼皮」。', f: '正確答案是「雙眼皮」。' }, wen: 'Double eyelids are inherited.' }   /* 複習#9114 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「二分法」分類動物,哪一個說法正確?', f: '關於「二分法」分類動物，下列敘述何者正確？' }, qen: 'Which is correct about sorting animals with a two-way key?', o: ['只能用腳的數量分類', '標準必須是「是與不是」或「有與沒有」', '每一層則分出三類', '只有科學家才能使用'], oen: ['Only by number of legs', 'Each question must be yes/no or has/has not', 'Each level splits into three', 'Only scientists can use it'], a: 1, why: { s: '答案是「標準必須是「是與不是」或「有與沒有」」。', f: '正確答案是「標準必須是「是與不是」或「有與沒有」」。' }, wen: 'Each step must be a yes-or-no question.' }   /* 複習#9115 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '變溫動物（外溫動物）在天冷時會怎麼做?', f: '變溫動物（外溫動物）在天冷時通常會怎麼做？' }, qen: 'What does a cold-blooded animal do when it is cold?', o: ['吹風散熱', '曬太陽增加體溫', '拼命流汗', '扇動耳朵'], oen: ['Blows air to cool down', 'Basks in the sun to warm up', 'Sweats a lot', 'Flaps its ears'], a: 1, why: { s: '答案是「曬太陽增加體溫」。', f: '正確答案是「曬太陽增加體溫」。' }, wen: 'It basks in the sun to warm up.' }   /* 複習#9116 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '恆溫動物（內溫動物）的散熱行為,哪項正確?', f: '關於恆溫動物（內溫動物）的散熱行為，哪項正確？' }, qen: 'Which is a correct way a warm-blooded animal cools down?', o: ['狗靠吐舌頭喘氣', '大象縮小耳朵', '烏龜躲進洞穴', '蛇在太陽下取暖'], oen: ['A dog pants with its tongue out', 'An elephant shrinks its ears', 'A turtle hides in a hole', 'A snake warms in the sun'], a: 0, why: { s: '答案是「狗靠吐舌頭喘氣」。', f: '正確答案是「狗靠吐舌頭喘氣」。' }, wen: 'Dogs pant to cool down.' }   /* 複習#9117 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '鬥魚看到鏡中的自己會展開鰓蓋,這是什麼行為?', f: '鬥魚看到鏡中的自己會展開鰓蓋，這是什麼行為？' }, qen: 'A fighting fish flares its gills at its mirror image. What behavior is this?', o: ['求偶行為', '威嚇或敵對行為', '社交行為', '覓食行為'], oen: ['Courtship', 'Threat or fighting', 'Social', 'Feeding'], a: 1, why: { s: '答案是「威嚇或敵對行為」。', f: '正確答案是「威嚇或敵對行為」。' }, wen: 'It is a threat display.' }   /* 複習#9120 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '肉食性動物的牙齒具有什麼特徵?', f: '肉食性動物的牙齒通常具有什麼特徵？' }, qen: 'What are a meat-eater\'s teeth like?', o: ['臼齒發達平整', '犬齒長而尖銳', '沒有門齒', '牙齒數量極少'], oen: ['Big flat molars', 'Long sharp canines', 'No front teeth', 'Very few teeth'], a: 1, why: { s: '答案是「犬齒長而尖銳」。', f: '正確答案是「犬齒長而尖銳」。' }, wen: 'Meat-eaters have long sharp canines.' }   /* 複習#9121 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一種動物是「雜食性」的?', f: '哪一種動物是「雜食性」的？' }, qen: 'Which animal is an omnivore (eats both)?', o: ['獅子', '斑馬', '人類', '鯊魚'], oen: ['Lion', 'Zebra', 'Human', 'Shark'], a: 2, why: { s: '答案是「人類」。', f: '正確答案是「人類」。' }, wen: 'Humans eat both plants and meat.' }   /* 複習#9122 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '變色龍利用什麼器官來捕捉昆蟲?', f: '變色龍利用什麼器官來捕捉昆蟲？' }, qen: 'What does a chameleon use to catch insects?', o: ['爪子', '翅膀', '具黏性的長舌頭', '尾巴'], oen: ['Claws', 'Wings', 'Long sticky tongue', 'Tail'], a: 2, why: { s: '答案是「具黏性的長舌頭」。', f: '正確答案是「具黏性的長舌頭」。' }, wen: 'It shoots out a long sticky tongue.' }   /* 複習#9123 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「胎兒在母體子宮內發育,透過臍帶吸收養分」,這是描述哪類動物?', f: '「胎兒在母體子宮內發育，透過臍帶吸收養分」，這是描述哪類動物？' }, qen: 'A baby grows inside the womb and gets food through the cord. Which type is this?', o: ['卵生', '胎生', '卵胎生', '無性生殖'], oen: ['Egg-laying', 'Live birth', 'Egg hatched inside', 'No mating'], a: 1, why: { s: '答案是「胎生」。', f: '正確答案是「胎生」。' }, wen: 'That is live birth.' }   /* 複習#9124 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一個不是育幼行為?', f: '下列哪一項不是育幼行為？' }, qen: 'Which is NOT caring for young?', o: ['鳥類餵食雛鳥', '獅子訓練小獅子打獵', '狗媽媽分泌乳汁', '雄孔雀開屏'], oen: ['Birds feeding chicks', 'Lions teaching cubs to hunt', 'Mother dog making milk', 'Peacock spreading its tail'], a: 3, why: { s: '答案是「雄孔雀開屏」。', f: '正確答案是「雄孔雀開屏」。' }, wen: 'The peacock\'s tail is for courtship.' }   /* 複習#9125 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '動物行為與環境適應,哪項錯誤?', f: '關於動物行為與環境適應，哪項錯誤？' }, qen: 'Which is WRONG about animal behavior?', o: ['紫斑蝶會南下度冬', '螞蟻分工可增加生存機會', '鯨魚利用腮在水中呼吸', '貓在黑暗中瞳孔會放大'], oen: ['Purple crow butterflies fly south for winter', 'Ants share work to survive', 'Whales breathe with gills', 'Cat pupils widen in the dark'], a: 2, why: { s: '答案是「鯨魚利用腮在水中呼吸」。', f: '正確答案是「鯨魚利用腮在水中呼吸」。' }, wen: 'Whales breathe with lungs, not gills.' }   /* 複習#9126 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「回聲定位」,哪種動物具備此能力?', f: '關於「回聲定位」，下列哪種動物具備此能力？' }, qen: 'Which animal uses echolocation?', o: ['蚯蚓', '蝙蝠', '蝸牛', '蝴蝶'], oen: ['Earthworm', 'Bat', 'Snail', 'Butterfly'], a: 1, why: { s: '答案是「蝙蝠」。', f: '正確答案是「蝙蝠」。' }, wen: 'Bats find their way with sound.' }   /* 複習#9128 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '人類消化系統中,主要負責吸收養分的器官是?', f: '人類消化系統中，主要負責吸收養分的器官是？' }, qen: 'Which organ absorbs most nutrients in humans?', o: ['胃', '食道', '小腸', '大腸'], oen: ['Stomach', 'Esophagus', 'Small intestine', 'Large intestine'], a: 2, why: { s: '答案是「小腸」。', f: '正確答案是「小腸」。' }, wen: 'The small intestine absorbs nutrients.' }   /* 複習#9129 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '親代與子代,哪項正確?', f: '關於親代與子代的敘述，哪項正確？' }, qen: 'Which is correct about parents and offspring?', o: ['子代一定跟父親長得一模一樣', '子代與親代間只有相似性沒有相異性', '子代會繼承親代所有的性狀', '受精卵是由精子與卵子結合而成'], oen: ['Children look exactly like the father', 'There are only similarities, no differences', 'Children get every trait', 'A fertilized egg is sperm plus egg'], a: 3, why: { s: '答案是「受精卵是由精子與卵子結合而成」。', f: '正確答案是「受精卵是由精子與卵子結合而成」。' }, wen: 'A fertilized egg forms when sperm and egg join.' }   /* 複習#9130 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「肌肉收縮與舒張」的原理,哪一個說法正確?', f: '關於「肌肉收縮與舒張」的原理，下列敘述何者正確？' }, qen: 'Which is correct about muscles?', o: ['肌肉只能推動骨骼', '手臂彎曲時，外側肌肉會隆起', '運動是肌肉牽動骨骼與關節的結果', '骨骼可以自己彎曲'], oen: ['Muscles only push bones', 'The outer arm muscle bulges when bending', 'Movement is muscles pulling bones at joints', 'Bones bend by themselves'], a: 2, why: { s: '答案是「運動是肌肉牽動骨骼與關節的結果」。', f: '正確答案是「運動是肌肉牽動骨骼與關節的結果」。' }, wen: 'Muscles pull bones at the joints to move.' }   /* 複習#9131 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一種動物具備「外骨骼」,且會利用六隻腳行走?', f: '哪一種動物具備「外骨骼」，且會利用六隻腳行走？' }, qen: 'Which animal has an exoskeleton and walks on six legs?', o: ['章魚', '獨角仙', '蚯蚓', '蝸牛'], oen: ['Octopus', 'Rhinoceros beetle', 'Earthworm', 'Snail'], a: 1, why: { s: '答案是「獨角仙」。', f: '正確答案是「獨角仙」。' }, wen: 'The rhinoceros beetle is an insect.' }   /* 複習#9132 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '蝸牛能緩慢移動,是利用身體哪個構造的肌肉收縮與舒張?', f: '蝸牛能緩慢移動，主要是利用身體哪個構造的肌肉收縮與舒張？' }, qen: 'What part does a snail use to move slowly?', o: ['腹足', '剛毛', '腕足', '翅膀'], oen: ['Foot', 'Bristles', 'Arms', 'Wings'], a: 0, why: { s: '答案是「腹足」。', f: '正確答案是「腹足」。' }, wen: 'The snail glides on its foot.' }   /* 複習#9133 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '動物求偶行為,哪一個正確?', f: '關於動物求偶行為的敘述，哪一項正確？' }, qen: 'Which is correct about courtship?', o: ['只有雄性動物會發出求偶訊號', '臺灣獼猴求偶時，雌猴會主動為猴王理毛', '所有鳥類都靠鮮豔羽毛求偶', '聲音求偶效果最差'], oen: ['Only males send signals', 'Female macaques groom the leader male', 'All birds use bright feathers', 'Sound works worst'], a: 1, why: { s: '答案是「臺灣獼猴求偶時，雌猴會主動為猴王理毛」。', f: '正確答案是「臺灣獼猴求偶時，雌猴會主動為猴王理毛」。' }, wen: 'Female macaques groom the leader to court.' }   /* 複習#9134 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一個是「卵生動物」胚胎發育的場所?', f: '下列何者是「卵生動物」胚胎發育的場所？' }, qen: 'Where does an egg-laying animal\'s embryo grow?', o: ['子宮', '輸卵管', '母體外的卵內', '育兒袋'], oen: ['Womb', 'Oviduct', 'Inside the egg, outside the mother', 'Pouch'], a: 2, why: { s: '答案是「母體外的卵內」。', f: '正確答案是「母體外的卵內」。' }, wen: 'It grows inside the egg.' }   /* 複習#9136 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '胎生動物的胚胎與母體之間,透過什麼構造來輸送養分與氧氣?', f: '胎生動物的胚胎與母體之間，透過什麼構造來輸送養分與氧氣？' }, qen: 'What carries food and oxygen from mother to baby in live-birth animals?', o: ['卵黃', '臍帶', '氣孔', '剛毛'], oen: ['Yolk', 'Umbilical cord', 'Air hole', 'Bristles'], a: 1, why: { s: '答案是「臍帶」。', f: '正確答案是「臍帶」。' }, wen: 'The umbilical cord.' }   /* 複習#9137 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '為什麼卵生動物一次產卵的數量比胎生動物多?', f: '為什麼卵生動物一次產卵的數量通常比胎生動物多？' }, qen: 'Why do egg-layers lay more eggs than live-birth animals have babies?', o: ['為了好玩', '卵在環境中存活率較低，增加數量可提高後代生存機率', '因為卵比較小，母體裝得下', '為了提供其他動物食物'], oen: ['For fun', 'Eggs are more likely to die, so more eggs help survival', 'Eggs are small so they fit', 'To feed other animals'], a: 1, why: { s: '答案是「卵在環境中存活率較低，增加數量可提高後代生存機率」。', f: '正確答案是「卵在環境中存活率較低，增加數量可提高後代生存機率」。' }, wen: 'More eggs means more chances to survive.' }   /* 複習#9138 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「二分法」分類,哪一組標準最不適合?', f: '關於「二分法」分類，下列哪一組標準最不適合？' }, qen: 'Which is the WORST rule for a two-way key?', o: ['會不會飛', '有沒有脊椎', '長得可不可愛', '是不是卵生'], oen: ['Can it fly', 'Has a backbone', 'Is it cute', 'Lays eggs'], a: 2, why: { s: '答案是「長得可不可愛」。', f: '正確答案是「長得可不可愛」。' }, wen: 'Cute is an opinion, not a fact.' }   /* 複習#9141 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「恆溫動物（內溫動物）」的體溫調節,哪項說法正確?', f: '關於「恆溫動物（內溫動物）」的體溫調節，哪項敘述正確？' }, qen: 'Which is correct about warm-blooded animals?', o: ['體溫隨環境大幅度改變', '透過身體內部產生的熱量來維持體溫', '只有兩生類是恆溫動物', '天冷時必須曬太陽才能動'], oen: ['Temperature changes a lot with the weather', 'They make heat inside to keep warm', 'Only amphibians are warm-blooded', 'They must sun to move'], a: 1, why: { s: '答案是「透過身體內部產生的熱量來維持體溫」。', f: '正確答案是「透過身體內部產生的熱量來維持體溫」。' }, wen: 'They make their own body heat.' }   /* 複習#9143 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '蛇、龜等爬蟲類屬於變溫動物,當天氣太熱時,牠們會怎麼做?', f: '蛇、龜等爬蟲類屬於變溫動物，當天氣太熱時，牠們會怎麼做？' }, qen: 'What do snakes and turtles do when it is too hot?', o: ['躲在石頭下或洞穴中', '拼命跑動', '扇動耳朵', '脫掉外殼'], oen: ['Hide under rocks or in holes', 'Run around', 'Flap ears', 'Take off their shell'], a: 0, why: { s: '答案是「躲在石頭下或洞穴中」。', f: '正確答案是「躲在石頭下或洞穴中」。' }, wen: 'They hide in the shade.' }   /* 複習#9144 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「社會性行為」的特徵,哪一個正確?', f: '關於「社會性行為」的特徵，下列何者正確？' }, qen: 'Which is correct about social behavior?', o: ['每隻個體都做同樣的工作', '群體生活、分工合作以適應環境', '只有人類有這種行為', '主要是為了單打獨鬥'], oen: ['Everyone does the same job', 'Live in groups and share work', 'Only humans do it', 'It is for fighting alone'], a: 1, why: { s: '答案是「群體生活、分工合作以適應環境」。', f: '正確答案是「群體生活、分工合作以適應環境」。' }, wen: 'Groups share the work to survive.' }   /* 複習#9146 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '偵查蜂找到花蜜後,回巢跳「圓形舞」代表什麼訊息?', f: '偵查蜂找到花蜜後，回巢跳「圓形舞」代表什麼訊息？' }, qen: 'A scout bee dances in a circle. What does it mean?', o: ['蜜源在遠處', '蜜源在附近', '有敵人來襲', '準備分家'], oen: ['Flowers are far', 'Flowers are near', 'Enemy coming', 'Time to split the hive'], a: 1, why: { s: '答案是「蜜源在附近」。', f: '正確答案是「蜜源在附近」。' }, wen: 'A round dance means flowers are close.' }   /* 複習#9147 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一個人類的特徵,是受遺傳影響的?', f: '下列哪一項人類的特徵，主要是受遺傳影響的？' }, qen: 'Which human trait is inherited?', o: ['說話的語言', '耳垂的分離與不分離', '運動習慣', '皮鞋的大小'], oen: ['Language you speak', 'Attached or free earlobes', 'Exercise habits', 'Shoe size'], a: 1, why: { s: '答案是「耳垂的分離與不分離」。', f: '正確答案是「耳垂的分離與不分離」。' }, wen: 'Earlobe shape is inherited.' }   /* 複習#9148 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '動物齒式的觀察,臼齒發達且平整的動物是什麼食性?', f: '關於動物齒式的觀察，臼齒發達且平整的動物通常是什麼食性？' }, qen: 'An animal with big flat molars eats what?', o: ['肉食性', '草食性', '腐食性', '寄生性'], oen: ['Meat', 'Plants', 'Dead animals', 'Lives on a host'], a: 1, why: { s: '答案是「草食性」。', f: '正確答案是「草食性」。' }, wen: 'Flat molars grind plants.' }   /* 複習#9149 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一種動物用「翅膀」飛行?', f: '下列哪一種動物用「翅膀」飛行?' }, qen: 'Which animal flies with wings?', o: ['蜥蜴', '魚', '蚯蚓', '鴿子'], oen: ['Lizard', 'Fish', 'Earthworm', 'Pigeon'], a: 3, why: { s: '答案是「鴿子」。', f: '正確答案是「鴿子」。' }, wen: 'Pigeons fly with wings.' }   /* 複習#9421 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一種動物用「鰭」游泳?', f: '下列哪一種動物用「鰭」游泳?' }, qen: 'Which animal swims with fins?', o: ['鯉魚', '麻雀', '螞蟻', '兔子'], oen: ['Carp', 'Sparrow', 'Ant', 'Rabbit'], a: 0, why: { s: '答案是「鯉魚」。', f: '正確答案是「鯉魚」。' }, wen: 'Carp swim with fins.' }   /* 複習#9422 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一種動物用「四肢」奔跑?', f: '下列哪一種動物用「四肢」奔跑?' }, qen: 'Which animal runs on four legs?', o: ['魚', '馬', '蝸牛', '鳥'], oen: ['Fish', 'Horse', 'Snail', 'Bird'], a: 1, why: { s: '答案是「馬」。', f: '正確答案是「馬」。' }, wen: 'Horses run on four legs.' }   /* 複習#9423 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一種動物用「爬」的方式移動?', f: '下列哪一種動物用「爬」的方式移動?' }, qen: 'Which animals crawl?', o: ['魚、鯨', '馬、牛', '鳥、雞', '蜥蜴、蛇'], oen: ['Fish, whale', 'Horse, cow', 'Bird, chicken', 'Lizard, snake'], a: 3, why: { s: '答案是「蜥蜴、蛇」。', f: '正確答案是「蜥蜴、蛇」。' }, wen: 'Lizards and snakes crawl.' }   /* 複習#9424 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一個是「哺乳類」?', f: '下列哪一個是「哺乳類」?' }, qen: 'Which group are mammals?', o: ['鳥、雞、鴨', '魚、蝦、蟹', '蛇、青蛙、蜥蜴', '狗、貓、兔子'], oen: ['Bird, chicken, duck', 'Fish, shrimp, crab', 'Snake, frog, lizard', 'Dog, cat, rabbit'], a: 3, why: { s: '答案是「狗、貓、兔子」。', f: '正確答案是「狗、貓、兔子」。' }, wen: 'Dogs, cats and rabbits are mammals.' }   /* 複習#9425 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一個是「兩棲類」?', f: '下列哪一個是「兩棲類」?' }, qen: 'Which group are amphibians?', o: ['魚、蝦', '鳥、雞', '青蛙、蟾蜍', '蛇、蜥蜴'], oen: ['Fish, shrimp', 'Bird, chicken', 'Frog, toad', 'Snake, lizard'], a: 2, why: { s: '答案是「青蛙、蟾蜍」。', f: '正確答案是「青蛙、蟾蜍」。' }, wen: 'Frogs and toads are amphibians.' }   /* 複習#9426 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一個是「爬蟲類」?', f: '下列哪一個是「爬蟲類」?' }, qen: 'Which group are reptiles?', o: ['鳥、雞', '青蛙、蟾蜍', '魚、蝦', '蛇、蜥蜴、烏龜'], oen: ['Bird, chicken', 'Frog, toad', 'Fish, shrimp', 'Snake, lizard, turtle'], a: 3, why: { s: '答案是「蛇、蜥蜴、烏龜」。', f: '正確答案是「蛇、蜥蜴、烏龜」。' }, wen: 'Snakes, lizards and turtles are reptiles.' }   /* 複習#9427 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一個是「鳥類」共同特徵?', f: '下列哪一個是「鳥類」共同特徵?' }, qen: 'What do all birds share?', o: ['胎生、有毛', '鱗片、卵生', '身體覆蓋羽毛、卵生', '皮膚光滑、卵生'], oen: ['Live birth, fur', 'Scales, eggs', 'Feathers, eggs', 'Smooth skin, eggs'], a: 2, why: { s: '答案是「身體覆蓋羽毛、卵生」。', f: '正確答案是「身體覆蓋羽毛、卵生」。' }, wen: 'Birds have feathers and lay eggs.' }   /* 複習#9428 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一個是「魚類」共同特徵?', f: '下列哪一個是「魚類」共同特徵?' }, qen: 'What do all fish share?', o: ['用肺呼吸', '在陸地行走', '身體覆蓋鱗片、用鰓呼吸', '身體有毛'], oen: ['Breathe with lungs', 'Walk on land', 'Scales and gills', 'Have fur'], a: 2, why: { s: '答案是「身體覆蓋鱗片、用鰓呼吸」。', f: '正確答案是「身體覆蓋鱗片、用鰓呼吸」。' }, wen: 'Fish have scales and gills.' }   /* 複習#9429 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「企鵝」雖然不會飛,但牠仍是?', f: '「企鵝」雖然不會飛,但牠仍是?' }, qen: 'Penguins cannot fly, but they are still…', o: ['鳥類', '魚類', '哺乳類', '爬蟲類'], oen: ['Birds', 'Fish', 'Mammals', 'Reptiles'], a: 0, why: { s: '答案是「鳥類」。', f: '正確答案是「鳥類」。' }, wen: 'Penguins are birds.' }   /* 複習#9430 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「鯨魚」雖然住在海裡,但是?', f: '「鯨魚」雖然住在海裡,但是?' }, qen: 'Whales live in the sea, but they are…', o: ['哺乳類', '魚類', '兩棲類', '爬蟲類'], oen: ['Mammals', 'Fish', 'Amphibians', 'Reptiles'], a: 0, why: { s: '答案是「哺乳類」。', f: '正確答案是「哺乳類」。' }, wen: 'Whales are mammals.' }   /* 複習#9431 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「海豚」是哪一類動物?', f: '「海豚」是哪一類動物?' }, qen: 'What group is a dolphin?', o: ['兩棲類', '魚類', '哺乳類', '爬蟲類'], oen: ['Amphibian', 'Fish', 'Mammal', 'Reptile'], a: 2, why: { s: '答案是「哺乳類」。', f: '正確答案是「哺乳類」。' }, wen: 'Dolphins are mammals.' }   /* 複習#9432 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「蝙蝠」雖然會飛,但是?', f: '「蝙蝠」雖然會飛,但是?' }, qen: 'Bats can fly, but they are…', o: ['哺乳類', '鳥類', '昆蟲', '兩棲類'], oen: ['Mammals', 'Birds', 'Insects', 'Amphibians'], a: 0, why: { s: '答案是「哺乳類」。', f: '正確答案是「哺乳類」。' }, wen: 'Bats are mammals.' }   /* 複習#9433 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「昆蟲」共同特徵是?', f: '「昆蟲」共同特徵是?' }, qen: 'What do all insects share?', o: ['完全沒腳', '八隻腳', '四隻腳', '六隻腳、身體分頭胸腹三部分'], oen: ['No legs', 'Eight legs', 'Four legs', 'Six legs, body in three parts'], a: 3, why: { s: '答案是「六隻腳、身體分頭胸腹三部分」。', f: '正確答案是「六隻腳、身體分頭胸腹三部分」。' }, wen: 'Insects have six legs and three body parts.' }   /* 複習#9434 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「蜘蛛」屬於哪一類?', f: '「蜘蛛」屬於哪一類?' }, qen: 'What group is a spider?', o: ['昆蟲', '節肢動物', '哺乳類', '鳥類'], oen: ['Insect', 'Arthropod', 'Mammal', 'Bird'], a: 1, why: { s: '答案是「節肢動物」。', f: '正確答案是「節肢動物」。' }, wen: 'Spiders are arthropods, not insects.' }   /* 複習#9435 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「鳥的骨頭」為了減輕重量,是?', f: '「鳥的骨頭」為了減輕重量,通常是?' }, qen: 'Bird bones are light because they are…', o: ['沒有骨頭', '充滿水', '實心的', '中空的'], oen: ['Missing', 'Full of water', 'Solid', 'Hollow'], a: 3, why: { s: '答案是「中空的」。', f: '正確答案是「中空的」。' }, wen: 'Bird bones are hollow.' }   /* 複習#9436 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「魚的鰭」分為哪些主要種類?', f: '「魚的鰭」分為哪些主要種類?' }, qen: 'What are the main kinds of fish fins?', o: ['毛、爪', '翅膀、腳', '胸鰭、腹鰭、背鰭、尾鰭、臀鰭', '腳、尾巴'], oen: ['Fur, claws', 'Wings, legs', 'Pectoral, pelvic, dorsal, tail, anal', 'Legs, tail'], a: 2, why: { s: '答案是「胸鰭、腹鰭、背鰭、尾鰭、臀鰭」。', f: '正確答案是「胸鰭、腹鰭、背鰭、尾鰭、臀鰭」。' }, wen: 'Pectoral, pelvic, dorsal, tail and anal fins.' }   /* 複習#9437 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「青蛙的成長」過程?', f: '「青蛙的成長」過程?' }, qen: 'How does a frog grow?', o: ['種子 → 花', '蛋 → 雞', '卵 → 幼蟲 → 成蟲', '卵 → 蝌蚪 → 青蛙'], oen: ['Seed → flower', 'Egg → chicken', 'Egg → larva → adult', 'Egg → tadpole → frog'], a: 3, why: { s: '答案是「卵 → 蝌蚪 → 青蛙」。', f: '正確答案是「卵 → 蝌蚪 → 青蛙」。' }, wen: 'Egg → tadpole → frog.' }   /* 複習#9438 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「蝴蝶的成長」過程?', f: '「蝴蝶的成長」過程?' }, qen: 'How does a butterfly grow?', o: ['蛋 → 雞', '卵 → 蝌蚪 → 蛙', '種子 → 花', '卵 → 幼蟲 → 蛹 → 成蟲'], oen: ['Egg → chicken', 'Egg → tadpole → frog', 'Seed → flower', 'Egg → larva → pupa → adult'], a: 3, why: { s: '答案是「卵 → 幼蟲 → 蛹 → 成蟲」。', f: '正確答案是「卵 → 幼蟲 → 蛹 → 成蟲」。' }, wen: 'Egg → caterpillar → pupa → butterfly.' }   /* 複習#9439 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一個是「卵生」動物?', f: '下列哪一個是「卵生」動物?' }, qen: 'Which group lays eggs?', o: ['狗、貓、牛、人', '雞、鴨、烏龜、魚', '馬、羊、豬', '猴、鹿、兔'], oen: ['Dog, cat, cow, human', 'Chicken, duck, turtle, fish', 'Horse, sheep, pig', 'Monkey, deer, rabbit'], a: 1, why: { s: '答案是「雞、鴨、烏龜、魚」。', f: '正確答案是「雞、鴨、烏龜、魚」。' }, wen: 'Chickens, ducks, turtles and fish lay eggs.' }   /* 複習#9440 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一個是「胎生」動物?', f: '下列哪一個是「胎生」動物?' }, qen: 'Which group has live birth?', o: ['狗、貓、人、牛', '蝴蝶、蜜蜂', '魚、蝦、蟹', '雞、鴨、鳥'], oen: ['Dog, cat, human, cow', 'Butterfly, bee', 'Fish, shrimp, crab', 'Chicken, duck, bird'], a: 0, why: { s: '答案是「狗、貓、人、牛」。', f: '正確答案是「狗、貓、人、牛」。' }, wen: 'Dogs, cats, humans and cows give live birth.' }   /* 複習#9441 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「夜行性動物」例如?', f: '「夜行性動物」例如?' }, qen: 'Which are night animals?', o: ['貓頭鷹、蝙蝠、貓', '蝴蝶、蜜蜂', '向日葵', '麻雀、雞'], oen: ['Owl, bat, cat', 'Butterfly, bee', 'Sunflower', 'Sparrow, chicken'], a: 0, why: { s: '答案是「貓頭鷹、蝙蝠、貓」。', f: '正確答案是「貓頭鷹、蝙蝠、貓」。' }, wen: 'Owls, bats and cats are active at night.' }   /* 複習#9443 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '鳥類的呼吸系統有什麼特殊?', f: '鳥類的呼吸系統有什麼特殊?' }, qen: 'What is special about how birds breathe?', o: ['用鰓呼吸', '有氣囊輔助呼吸,效率高', '完全不呼吸', '用皮膚呼吸'], oen: ['Gills', 'Air sacs help them breathe well', 'They do not breathe', 'Skin'], a: 1, why: { s: '答案是「有氣囊輔助呼吸,效率高」。', f: '正確答案是「有氣囊輔助呼吸,效率高」。' }, wen: 'Air sacs make bird breathing very efficient.' }   /* 複習#9446 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '魚的「側線」功能是?', f: '魚的「側線」功能是?' }, qen: 'What does a fish\'s lateral line do?', o: ['繁殖', '感受水流變化', '呼吸', '游泳'], oen: ['Breeding', 'Feels water movement', 'Breathing', 'Swimming'], a: 1, why: { s: '答案是「感受水流變化」。', f: '正確答案是「感受水流變化」。' }, wen: 'It senses changes in the water.' }   /* 複習#9447 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「鯊魚」雖然是魚類,但是?', f: '「鯊魚」雖然是魚類,但是?' }, qen: 'Sharks are fish, but they are…', o: ['軟骨魚類', '兩棲類', '硬骨魚', '哺乳類'], oen: ['Cartilage fish', 'Amphibians', 'Bony fish', 'Mammals'], a: 0, why: { s: '答案是「軟骨魚類」。', f: '正確答案是「軟骨魚類」。' }, wen: 'Sharks have a skeleton of cartilage.' }   /* 複習#9448 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '蛇怎麼前進?', f: '蛇怎麼前進?' }, qen: 'How does a snake move forward?', o: ['用翅膀', '靠肌肉與腹部鱗片配合', '用四肢', '完全不動'], oen: ['Wings', 'Muscles and belly scales', 'Four legs', 'It does not move'], a: 1, why: { s: '答案是「靠肌肉與腹部鱗片配合」。', f: '正確答案是「靠肌肉與腹部鱗片配合」。' }, wen: 'Muscles and belly scales push it along.' }   /* 複習#9449 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「蜂巢」中,工蜂是?', f: '「蜂巢」中,工蜂是?' }, qen: 'In a beehive, worker bees are…', o: ['雄性、繁殖', '雌性、負責覓食築巢', '雛蜂', '蜂王'], oen: ['Males that breed', 'Females that gather food and build', 'Baby bees', 'The queen'], a: 1, why: { s: '答案是「雌性、負責覓食築巢」。', f: '正確答案是「雌性、負責覓食築巢」。' }, wen: 'Workers are females that gather food and build.' }   /* 複習#9450 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「蟻群」中,蟻后的工作是?', f: '「蟻群」中,蟻后的工作是?' }, qen: 'In an ant colony, what is the queen\'s job?', o: ['專門繁殖、產卵', '守衛', '外出覓食', '築巢'], oen: ['Laying eggs', 'Guarding', 'Finding food', 'Building'], a: 0, why: { s: '答案是「專門繁殖、產卵」。', f: '正確答案是「專門繁殖、產卵」。' }, wen: 'The queen lays the eggs.' }   /* 複習#9451 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一個動物有「外骨骼」?', f: '下列哪一個動物有「外骨骼」?' }, qen: 'Which animals have an exoskeleton?', o: ['鳥類', '哺乳類', '昆蟲、甲殼類', '魚類'], oen: ['Birds', 'Mammals', 'Insects, crabs and shrimp', 'Fish'], a: 2, why: { s: '答案是「昆蟲、甲殼類」。', f: '正確答案是「昆蟲、甲殼類」。' }, wen: 'Insects and crustaceans have hard outer shells.' }   /* 複習#9452 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「蛻皮」是哪一類動物的成長過程?', f: '「蛻皮」是哪一類動物的成長過程?' }, qen: 'Which animals molt (shed skin) as they grow?', o: ['哺乳類', '鳥類', '昆蟲、蛇、蝦蟹等', '魚類'], oen: ['Mammals', 'Birds', 'Insects, snakes, shrimp and crabs', 'Fish'], a: 2, why: { s: '答案是「昆蟲、蛇、蝦蟹等」。', f: '正確答案是「昆蟲、蛇、蝦蟹等」。' }, wen: 'Insects, snakes and crustaceans shed their skin.' }   /* 複習#9453 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「完全變態」昆蟲的成長階段?', f: '「完全變態」昆蟲的成長階段?' }, qen: 'What are the stages of complete metamorphosis?', o: ['卵 → 幼蟲 → 蛹 → 成蟲', '卵 → 幼蟲 → 成蟲(沒蛹)', '永遠不變', '完全相同'], oen: ['Egg → larva → pupa → adult', 'Egg → larva → adult (no pupa)', 'Never changes', 'All the same'], a: 0, why: { s: '答案是「卵 → 幼蟲 → 蛹 → 成蟲」。', f: '正確答案是「卵 → 幼蟲 → 蛹 → 成蟲」。' }, wen: 'Egg → larva → pupa → adult.' }   /* 複習#9454 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '「不完全變態」昆蟲例如?', f: '「不完全變態」昆蟲例如?' }, qen: 'Which insects have incomplete metamorphosis?', o: ['甲蟲', '蜜蜂', '蝴蝶', '蝗蟲、蟑螂'], oen: ['Beetle', 'Bee', 'Butterfly', 'Grasshopper, cockroach'], a: 3, why: { s: '答案是「蝗蟲、蟑螂」。', f: '正確答案是「蝗蟲、蟑螂」。' }, wen: 'Grasshoppers and cockroaches have no pupa stage.' }   /* 複習#9455 */,
    { cr: '5b3', engine: 'quiz', sec: 20, q: { s: '哪一種行為「不」會傷害動物?', f: '下列哪一種行為「不」會傷害動物?' }, qen: 'Which does NOT harm animals?', o: ['遠遠觀察並做紀錄', '用手抓野鳥', '餵食野生動物', '帶幼鳥回家'], oen: ['Watch from far away and take notes', 'Grab wild birds', 'Feed wild animals', 'Take baby birds home'], a: 0, why: { s: '答案是「遠遠觀察並做紀錄」。', f: '正確答案是「遠遠觀察並做紀錄」。' }, wen: 'Watch from a distance and take notes.' }   /* 複習#9468 */,
    /* ★ v1.9.7(老師裁定丁)二・新二選一題組:卵生/胎生 10、恆溫/變溫 10、完全/不完全變態 6(五下三單元) */
    { cr: '5b3', q: { s: '蝙蝠是怎麼生寶寶的?', f: '蝙蝠的繁殖方式是?' }, qen: 'How do bats have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 1, why: { s: '蝙蝠會飛,但牠是直接生寶寶的哺乳類。', f: '蝙蝠是哺乳類:胎生、哺乳,是唯一會真正飛行的哺乳動物。' }, wen: 'Bats fly, but they are mammals with live birth.' },
    { cr: '5b3', q: { s: '企鵝是怎麼生寶寶的?', f: '企鵝的繁殖方式是?' }, qen: 'How do penguins have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 0, why: { s: '企鵝是鳥,會下蛋。', f: '企鵝不會飛,但有羽毛、卵生,是鳥類。' }, wen: 'Penguins are birds and lay eggs.' },
    { cr: '5b3', q: { s: '海豚是怎麼生寶寶的?', f: '海豚的繁殖方式是?' }, qen: 'How do dolphins have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 1, why: { s: '海豚是哺乳類,直接生小海豚。', f: '海豚住在海裡卻用肺呼吸、胎生哺乳,是哺乳類。' }, wen: 'Dolphins are mammals with live birth.' },
    { cr: '5b3', pic: 'species_s03', q: { s: '烏龜是怎麼生寶寶的?', f: '烏龜的繁殖方式是?' }, qen: 'How do turtles have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 0, why: { s: '烏龜會在沙裡下蛋。', f: '爬蟲類大多卵生,母龜把蛋埋在沙土裡靠陽光孵化。' }, wen: 'Turtles lay eggs in the sand.' },
    { cr: '5b3', q: { s: '鴕鳥是怎麼生寶寶的?', f: '鴕鳥的繁殖方式是?' }, qen: 'How do ostriches have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 0, why: { s: '鴕鳥是鳥類,會下很大的蛋。', f: '鴕鳥是鳥類,所有鳥類都是卵生;鴕鳥蛋是現存最大的鳥蛋。' }, wen: 'Ostriches are birds and lay very big eggs.' },   /* ★ v1.10.0 稽核:原「鯊魚」多數為卵胎生,對小學生易混淆,改鴕鳥(原:鯊魚是怎麼生寶寶的?/卵生) */
    { cr: '5b3', q: { s: '袋鼠是怎麼生寶寶的?', f: '袋鼠的繁殖方式是?' }, qen: 'How do kangaroos have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 1, why: { s: '袋鼠寶寶出生後爬進育兒袋喝奶。', f: '袋鼠是有袋類哺乳動物,胎生但幼獸很小,出生後在育兒袋裡繼續發育。' }, wen: 'Baby kangaroos crawl into the pouch to drink milk.' },
    { cr: '5b3', q: { s: '鴨子是怎麼生寶寶的?', f: '鴨子的繁殖方式是?' }, qen: 'How do ducks have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 0, why: { s: '鴨子會下蛋。', f: '鳥類全部卵生,鴨蛋孵化約 28 天。' }, wen: 'Ducks lay eggs.' },
    { cr: '5b3', pic: 'animal_macaque.webp', q: { s: '台灣獼猴是怎麼生寶寶的?', f: '台灣獼猴的繁殖方式是?' }, qen: 'How do Formosan macaques have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 1, why: { s: '猴子和人一樣是胎生。', f: '台灣獼猴是靈長類哺乳動物,一胎通常生一隻。' }, wen: 'Monkeys have live birth like people.' },
    { cr: '5b3', pic: 'species_s02', q: { s: '鮭魚是怎麼生寶寶的?', f: '鮭魚的繁殖方式是?' }, qen: 'How do salmon have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 0, why: { s: '鮭魚在溪底產卵。', f: '魚類大多卵生,櫻花鉤吻鮭秋天在礫石溪床產卵。' }, wen: 'Salmon lay eggs on the stream bed.' },
    { cr: '5b3', q: { s: '鯨魚是怎麼生寶寶的?', f: '鯨魚的繁殖方式是?' }, qen: 'How do whales have babies?', o: ['卵生', '胎生'], oen: ['Lays eggs', 'Live birth'], a: 1, why: { s: '鯨魚媽媽直接生小鯨魚,還會餵奶。', f: '鯨魚是海裡的哺乳類:胎生、哺乳、用肺呼吸。' }, wen: 'Mother whales give birth and feed milk.' },
    { cr: '5b3', pic: 'species_s01', q: { s: '台灣藍鵲的體溫會跟著天氣變嗎?', f: '台灣藍鵲是恆溫動物還是變溫動物?' }, qen: 'Does the Taiwan blue magpie\'s temperature change with the weather?', o: ['恆溫', '變溫'], oen: ['Warm-blooded', 'Cold-blooded'], a: 0, why: { s: '鳥的體溫一直差不多。', f: '鳥類與哺乳類是恆溫(內溫)動物,靠身體產熱維持體溫。' }, wen: 'Birds keep a steady body temperature.' },
    { cr: '5b3', pic: 'species_s07', q: { s: '綠鬣蜥的體溫會跟著天氣變嗎?', f: '綠鬣蜥是恆溫動物還是變溫動物?' }, qen: 'Does the green iguana\'s temperature change with the weather?', o: ['恆溫', '變溫'], oen: ['Warm-blooded', 'Cold-blooded'], a: 1, why: { s: '天氣冷牠就動不了。', f: '爬蟲類是變溫(外溫)動物,寒流來時綠鬣蜥會凍到掉下樹。' }, wen: 'When it is cold, it cannot move.' },
    { cr: '5b3', pic: 'species_s06', q: { s: '青蛙的體溫會跟著天氣變嗎?', f: '青蛙是恆溫動物還是變溫動物?' }, qen: 'Does a frog\'s temperature change with the weather?', o: ['恆溫', '變溫'], oen: ['Warm-blooded', 'Cold-blooded'], a: 1, why: { s: '青蛙冬天會躲起來冬眠。', f: '兩生類是變溫動物,天冷時代謝變慢、會冬眠。' }, wen: 'Frogs hibernate in winter.' },
    { cr: '5b3', q: { s: '狗的體溫會跟著天氣變嗎?', f: '狗是恆溫動物還是變溫動物?' }, qen: 'Does a dog\'s temperature change with the weather?', o: ['恆溫', '變溫'], oen: ['Warm-blooded', 'Cold-blooded'], a: 0, why: { s: '狗天熱會吐舌頭散熱,體溫不變。', f: '哺乳類是恆溫動物,狗靠喘氣散熱維持體溫。' }, wen: 'Dogs pant to cool down; their temperature stays the same.' },
    { cr: '5b3', q: { s: '蛇的體溫會跟著天氣變嗎?', f: '蛇是恆溫動物還是變溫動物?' }, qen: 'Does a snake\'s temperature change with the weather?', o: ['恆溫', '變溫'], oen: ['Warm-blooded', 'Cold-blooded'], a: 1, why: { s: '蛇要曬太陽才有力氣。', f: '爬蟲類是變溫動物,清晨常曬太陽提高體溫。' }, wen: 'Snakes need sun to get energy.' },
    { cr: '5b3', pic: 'species_s09', q: { s: '麻雀的體溫會跟著天氣變嗎?', f: '麻雀是恆溫動物還是變溫動物?' }, qen: 'Does a sparrow\'s temperature change with the weather?', o: ['恆溫', '變溫'], oen: ['Warm-blooded', 'Cold-blooded'], a: 0, why: { s: '麻雀冬天會膨起羽毛保暖,體溫不變。', f: '鳥類恆溫,天冷時蓬鬆羽毛留住空氣保暖。' }, wen: 'Sparrows fluff up feathers to stay warm.' },
    { cr: '5b3', pic: 'species_s10', q: { s: '吳郭魚的體溫會跟著天氣變嗎?', f: '吳郭魚是恆溫動物還是變溫動物?' }, qen: 'Does a tilapia\'s temperature change with the weather?', o: ['恆溫', '變溫'], oen: ['Warm-blooded', 'Cold-blooded'], a: 1, why: { s: '魚的體溫跟水溫一樣。', f: '魚類是變溫動物,體溫隨水溫改變。' }, wen: 'A fish is as warm as the water.' },
    { cr: '5b3', pic: 'species_s08', q: { s: '台灣黑熊的體溫會跟著天氣變嗎?', f: '台灣黑熊是恆溫動物還是變溫動物?' }, qen: 'Does the Formosan black bear\'s temperature change with the weather?', o: ['恆溫', '變溫'], oen: ['Warm-blooded', 'Cold-blooded'], a: 0, why: { s: '黑熊是哺乳類,體溫穩定。', f: '哺乳類恆溫;台灣黑熊冬天會減少活動但體溫維持穩定。' }, wen: 'Bears are mammals with a steady temperature.' },
    { cr: '5b3', pic: 'species_s03', q: { s: '紅耳龜的體溫會跟著天氣變嗎?', f: '紅耳龜是恆溫動物還是變溫動物?' }, qen: 'Does the red-eared slider\'s temperature change with the weather?', o: ['恆溫', '變溫'], oen: ['Warm-blooded', 'Cold-blooded'], a: 1, why: { s: '烏龜要上岸曬太陽。', f: '爬蟲類變溫,紅耳龜常爬上石頭曬太陽提高體溫。' }, wen: 'Turtles bask on shore to warm up.' },
    { cr: '5b3', q: { s: '人類的體溫會跟著天氣變嗎?', f: '人類是恆溫動物還是變溫動物?' }, qen: 'Does a human\'s temperature change with the weather?', o: ['恆溫', '變溫'], oen: ['Warm-blooded', 'Cold-blooded'], a: 0, why: { s: '人的體溫大約 37 度。', f: '人是哺乳類,恆溫約 37 度,發燒或失溫都是異常。' }, wen: 'People stay around 37°C.' },
    { cr: '5b3', q: { s: '蝴蝶長大的過程有沒有「蛹」?', f: '蝴蝶的變態方式是?' }, qen: 'Does a butterfly have a pupa stage?', o: ['完全變態', '不完全變態'], oen: ['Complete metamorphosis', 'Incomplete metamorphosis'], a: 0, why: { s: '蝴蝶:卵→毛毛蟲→蛹→蝴蝶,有蛹。', f: '完全變態經過卵、幼蟲、蛹、成蟲四階段,幼蟲和成蟲長得完全不同。' }, wen: 'Egg → caterpillar → pupa → butterfly. Yes, a pupa.' },
    { cr: '5b3', q: { s: '蝗蟲長大的過程有沒有「蛹」?', f: '蝗蟲的變態方式是?' }, qen: 'Does a grasshopper have a pupa stage?', o: ['完全變態', '不完全變態'], oen: ['Complete metamorphosis', 'Incomplete metamorphosis'], a: 1, why: { s: '小蝗蟲長得像大蝗蟲,只是沒翅膀。', f: '不完全變態沒有蛹期:卵→若蟲→成蟲,若蟲外形像成蟲。' }, wen: 'Young grasshoppers look like adults without wings.' },
    { cr: '5b3', q: { s: '蟑螂長大的過程有沒有「蛹」?', f: '蟑螂的變態方式是?' }, qen: 'Does a cockroach have a pupa stage?', o: ['完全變態', '不完全變態'], oen: ['Complete metamorphosis', 'Incomplete metamorphosis'], a: 1, why: { s: '小蟑螂就是縮小版的大蟑螂。', f: '蟑螂是不完全變態,若蟲脫皮多次長大,沒有蛹。' }, wen: 'A young cockroach is a mini adult.' },
    { cr: '5b3', q: { s: '獨角仙長大的過程有沒有「蛹」?', f: '獨角仙的變態方式是?' }, qen: 'Does a rhinoceros beetle have a pupa stage?', o: ['完全變態', '不完全變態'], oen: ['Complete metamorphosis', 'Incomplete metamorphosis'], a: 0, why: { s: '獨角仙小時候是雞母蟲,會結蛹。', f: '甲蟲類完全變態:卵→幼蟲(雞母蟲)→蛹→成蟲。' }, wen: 'Its grub turns into a pupa.' },
    { cr: '5b3', q: { s: '蜜蜂長大的過程有沒有「蛹」?', f: '蜜蜂的變態方式是?' }, qen: 'Does a bee have a pupa stage?', o: ['完全變態', '不完全變態'], oen: ['Complete metamorphosis', 'Incomplete metamorphosis'], a: 0, why: { s: '蜜蜂在蜂巢裡結蛹。', f: '蜜蜂完全變態,幼蟲在巢房中化蛹再羽化。' }, wen: 'Bees pupate inside the hive.' },
    { cr: '5b3', q: { s: '蟬長大的過程有沒有「蛹」?', f: '蟬的變態方式是?' }, qen: 'Does a cicada have a pupa stage?', o: ['完全變態', '不完全變態'], oen: ['Complete metamorphosis', 'Incomplete metamorphosis'], a: 1, why: { s: '蟬的若蟲在土裡長大,沒有蛹。', f: '蟬是不完全變態:若蟲在地下生活多年,爬上樹脫殼直接變成蟬。' }, wen: 'Cicada nymphs grow underground with no pupa.' }
  ]
}
];

/* ══════════════════════════════════════════════════════════════════════════
 * ★ v1.42.0(老師裁定 2026-09-09)保留區 — 原「木柵茶行秤重換算」quiz 完整資料
 * 「先隱藏保留」:本區塊不在 window.MG_GAMES 陣列內,不會被選單抓到、不會被玩到,
 * 純粹保存舊 24 題題庫原文,供之後老師決定要挪去哪一款關卡使用時取用,不要因為看起來沒用到就刪掉。
 * ══════════════════════════════════════════════════════════════════════════ */
window.MG_RESERVED_SCALE_QUIZ = {
  id: 'scale',
  tag: '數學', tagEn: 'Math',   /* ★ v1.10.4 老師:關卡卡片左上角科目小標籤 */
  icon: '⚖',
  color: '#d98b3f',
  subject: '數學 · 量與實測', subjectEn: 'Math · Measurement',
  name: { s: '秤重小老闆', f: '木柵茶行秤重小老闆', en: 'Tea Shop Boss' },   /* ★ v1.7.0 老師:關卡名稱重新設計得更活潑(原 s「茶行秤重」f「木柵茶行秤重換算」) */
  diff: 3,
  skills: ['心算', '邏輯推理'], skillsEn: ['Mental math', 'Logic'],
  thumb: '深坑老街.png',
  bgm: 'bgm-arena-battle-01',   /* ★ v1.30.0 老師需求:15 款各換不同戰鬥曲,依文化適宜性挑選—量與實測無特定文化配鬥技場戰鬥BGM01(原 bgm-shop) */   /* ★ v1.3.0 遊戲中 BGM(index.html 的 <audio id>,沿用主程式既有曲) */
  amb: '數位數字飛舞.gif',   /* ★ v1.3.0 題卡橫幅上的環境動態 GIF(沿用主程式素材,已驗 200) */
  story: {
    s: '茶行的秤壞了,幫老闆算一算。',
    f: '深坑老街的茶行裡,客人來買茶。單價、重量、找錢 —— 每一題都是生活裡真正會用到的數學。',
    en: 'The tea shop scale is broken. Help the boss do the math.'   /* ★ v1.11.0 英文版 */
  },
  goal: {
    s: '學會台斤、兩和公克的換算。',
    f: '在買賣茶葉的真實情境中練習台制與公制的單位換算,並處理總價與找零的兩步驟計算。',
    en: 'Learn to change between Taiwan catty, tael and grams.'   /* ★ v1.11.0 英文版 */
  },
  how: {
    s: '算出答案,點正確的數字。',
    f: '每題描述一次茶行交易,請完成單位換算或金額計算;提示區永遠顯示「1 台斤 = 16 兩 = 600 公克」。',
    en: 'Work out the answer and tap the right number.'   /* ★ v1.11.0 英文版 */
  },
  engine: 'quiz',
  pick: 15,   /* ★ v1.29.0 戰鬥模式:每局抽 15 題(KO=答對 10,留 5 題容錯)(原 pick:12) ｜ ★ v1.7.0 題庫擴充後每局隨機抽 12 題(每次玩到的不同) */
  gen: 'scale',   /* ★ v1.9.0 每局另即時生成 40 題(MG_GEN.scale)與原題合併後抽 pick */
  time: 30,
  hint: { s: '1 台斤 = 16 兩 = 600 公克', f: '換算基準:1 台斤 = 16 兩 = 600 公克;1 兩 = 37.5 公克' },
  questions: [
    { pic: 'scale_sc_scale.webp', q: { s: '半台斤的茶葉是幾公克?', f: '客人買半台斤鐵觀音,請問是多少公克?',  en: 'How many grams is half a catty of tea?' },
      o: ['300 公克', '400 公克', '500 公克', '600 公克'], oen: ['300 g', '400 g', '500 g', '600 g'], a: 0,
      why: { s: '600 的一半是 300。', f: '600 × 1/2 = 300 公克。台斤與公斤不同,1 台斤只有 600 公克。' , en: 'Half of 600 is 300.'} },
    { pic: 'scale_sc_digital.webp', q: { s: '4 兩是幾公克?', f: '茶行秤出 4 兩茶葉,約等於多少公克?',  en: 'How many grams is 4 tael?' },
      o: ['100 公克', '150 公克', '200 公克', '250 公克'], oen: ['100 g', '150 g', '200 g', '250 g'], a: 1,
      why: { s: '1 兩是 37.5 公克,4 兩就是 150。', f: '37.5 × 4 = 150 公克。也可以想成 4 兩 = 1/4 台斤 = 600 ÷ 4 = 150。' , en: '1 tael is 37.5 g, so 4 tael is 150 g.'} },
    { pic: 'scale_sc_tea_pack.webp', q: { s: '1 台斤茶葉 1200 元,買 8 兩要多少錢?', f: '鐵觀音每台斤 1200 元,購買 8 兩應付多少?',  en: 'Tea is NT$1200 per catty. How much for 8 tael?' },
      o: ['400 元', '600 元', '800 元', '1200 元'], oen: ['NT$400', 'NT$600', 'NT$800', 'NT$1200'], a: 1,
      why: { s: '8 兩是半斤,所以是一半的錢。', f: '8 兩 = 16 兩的一半 = 半台斤 ⇒ 1200 ÷ 2 = 600 元。' , en: '8 tael is half a catty, so it costs half the price.'} },
    { pic: 'scale_sc_tea_can.webp', q: { s: '900 公克是幾台斤?', f: '900 公克的茶葉等於多少台斤?',  en: 'How many catty is 900 grams?' },
      o: ['1 台斤', '1.5 台斤', '2 台斤', '0.9 台斤'], oen: ['1 catty', '1.5 catty', '2 catty', '0.9 catty'], a: 1,
      why: { s: '600 加 300,就是一斤半。', f: '900 ÷ 600 = 1.5 台斤,也就是 1 台斤又 8 兩。' , en: '600 + 300 makes one and a half catty.'} },
    { pic: 'scale_sc_coin.webp', q: { s: '2 兩茶葉裝一包,1 台斤可以裝幾包?', f: '每包裝 2 兩,1 台斤茶葉可分裝成幾包?',  en: 'Each bag holds 2 tael of tea. How many bags from 1 catty?' },
      o: ['4 包', '6 包', '8 包', '16 包'], oen: ['4 bags', '6 bags', '8 bags', '16 bags'], a: 2,
      why: { s: '16 除以 2 等於 8。', f: '16 兩 ÷ 2 兩 = 8 包。' , en: '16 divided by 2 is 8.'} },
    { pic: 'scale_sc_bill.webp', q: { s: '買 2 台斤,老闆算 2400 元,1 台斤多少錢?', f: '購買 2 台斤共 2400 元,單價為每台斤多少?',  en: '2 catty costs NT$2400. What is the price per catty?' },
      o: ['600 元', '1000 元', '1200 元', '2400 元'], oen: ['NT$600', 'NT$1000', 'NT$1200', 'NT$2400'], a: 2,
      why: { s: '2400 除以 2。', f: '2400 ÷ 2 = 1200 元/台斤。' , en: '2400 divided by 2.'} },
    { pic: 'scale_sc_weight_1jin.webp', q: { s: '1.2 公斤是幾台斤?', f: '1.2 公斤(1200 公克)等於多少台斤?',  en: 'How many catty is 1.2 kilograms?' },
      o: ['1 台斤', '1.2 台斤', '2 台斤', '2.4 台斤'], oen: ['1 catty', '1.2 catty', '2 catty', '2.4 catty'], a: 2,
      why: { s: '1200 除以 600 等於 2。', f: '1200 ÷ 600 = 2 台斤。注意「公斤 ≠ 台斤」,1 公斤約等於 1.67 台斤。' , en: '1200 divided by 600 is 2.'} },
    { pic: 'scale_sc_shop.webp', q: { s: '拿 1000 元買 4 兩 300 元的茶,找多少?', f: '購買 4 兩(300 元),支付 1000 元,應找回多少?',  en: 'You pay NT$1000 for 4 tael of tea that costs NT$300. How much change?' },
      o: ['600 元', '700 元', '300 元', '400 元'], oen: ['NT$600', 'NT$700', 'NT$300', 'NT$400'], a: 1,
      why: { s: '1000 減 300。', f: '1000 − 300 = 700 元。' , en: '1000 minus 300.'} },
    { pic: 'scale_sc_scale.webp', q: { s: '3 包 2 兩的茶,總共幾兩?', f: '購買 3 包各 2 兩的茶葉,合計多少兩?',  en: '3 bags of tea, 2 tael each. How many tael in total?' },
      o: ['5 兩', '6 兩', '8 兩', '12 兩'], oen: ['5 tael', '6 tael', '8 tael', '12 tael'], a: 1,
      why: { s: '2 加 2 加 2。', f: '2 × 3 = 6 兩(合 225 公克)。' , en: '2 + 2 + 2.'} },
    { pic: 'scale_sc_digital.webp', q: { s: '半斤茶要 600 元,一斤要多少?', f: '半台斤售價 600 元,則一台斤售價為?',  en: 'Half a catty of tea costs NT$600. How much for one catty?' },
      o: ['600 元', '900 元', '1200 元', '1800 元'], oen: ['NT$600', 'NT$900', 'NT$1200', 'NT$1800'], a: 2,
      why: { s: '半斤的兩倍。', f: '600 × 2 = 1200 元。' , en: 'Double the price of half a catty.'} },
    { pic: 'scale_sc_tea_pack.webp', q: { s: '150 公克是幾兩?', f: '150 公克的茶葉等於多少兩?',  en: 'How many tael is 150 grams?' },
      o: ['2 兩', '3 兩', '4 兩', '6 兩'], oen: ['2 tael', '3 tael', '4 tael', '6 tael'], a: 2,
      why: { s: '150 除以 37.5 等於 4。', f: '150 ÷ 37.5 = 4 兩,也就是四分之一台斤。' , en: '150 divided by 37.5 is 4.'} },
    { pic: 'scale_sc_tea_can.webp', q: { s: '買 1 台斤送 2 兩,總共拿到幾兩?', f: '促銷「買一台斤送二兩」,顧客實得多少兩?',  en: 'Buy 1 catty, get 2 tael free. How many tael do you get in total?' },
      o: ['16 兩', '18 兩', '20 兩', '32 兩'], oen: ['16 tael', '18 tael', '20 tael', '32 tael'], a: 1,
      why: { s: '16 加 2。', f: '16 + 2 = 18 兩(合 675 公克)。' , en: '16 + 2.'} },
    { pic: 'scale_sc_scale.webp', q: { s: "2 台斤是幾公克?", f: "客人買 2 台斤茶葉,共多少公克?",  en: 'How many grams is 2 catty?' },
      o: ["600 公克", "1000 公克", "1200 公克", "2000 公克"], oen: ['600 g', '1000 g', '1200 g', '2000 g'],
      a: 2,
      why: { s: "600×2=1200。", f: "1 台斤 = 600 公克,2 台斤 = 1200 公克。" , en: '600 × 2 = 1200.'} },
    { pic: 'scale_sc_digital.webp', q: { s: "3 兩是幾公克?", f: "3 兩茶葉約等於多少公克?",  en: 'How many grams is 3 tael?' },
      o: ["100 公克", "112.5 公克", "120 公克", "150 公克"], oen: ['100 g', '112.5 g', '120 g', '150 g'],
      a: 1,
      why: { s: "37.5×3=112.5。", f: "1 兩 = 37.5 公克(600÷16),3 兩 = 112.5 公克。" , en: '37.5 × 3 = 112.5.'} },
    { pic: 'scale_sc_digital.webp', q: { s: "6 兩是幾公克?", f: "茶行秤出 6 兩,約等於多少公克?",  en: 'How many grams is 6 tael?' },
      o: ["180 公克", "200 公克", "225 公克", "240 公克"], oen: ['180 g', '200 g', '225 g', '240 g'],
      a: 2,
      why: { s: "37.5×6=225。", f: "6 兩 = 37.5 × 6 = 225 公克。" , en: '37.5 × 6 = 225.'} },
    { pic: 'scale_sc_digital.webp', q: { s: "8 兩是幾公克?", f: "半台斤(8 兩)茶葉等於多少公克?",  en: 'How many grams is 8 tael?' },
      o: ["250 公克", "300 公克", "400 公克", "480 公克"], oen: ['250 g', '300 g', '400 g', '480 g'],
      a: 1,
      why: { s: "8 兩就是半斤 300 公克。", f: "16 兩 = 1 台斤 = 600 公克,8 兩 = 300 公克。" , en: '8 tael is half a catty, which is 300 g.'} },
    { pic: 'scale_sc_digital.webp', q: { s: "12 兩是幾公克?", f: "12 兩茶葉等於多少公克?",  en: 'How many grams is 12 tael?' },
      o: ["360 公克", "400 公克", "450 公克", "600 公克"], oen: ['360 g', '400 g', '450 g', '600 g'],
      a: 2,
      why: { s: "37.5×12=450。", f: "12 兩 = 3/4 台斤 = 450 公克。" , en: '37.5 × 12 = 450.'} },
    { pic: 'scale_sc_bill.webp', q: { s: "1 台斤 1500 元,買半斤要多少?", f: "鐵觀音每台斤 1500 元,購買半台斤應付?",  en: 'Tea is NT$1500 per catty. How much for half a catty?' },
      o: ["500 元", "600 元", "750 元", "1000 元"], oen: ['NT$500', 'NT$600', 'NT$750', 'NT$1000'],
      a: 2,
      why: { s: "1500 的一半 750。", f: "半台斤 = 1500 ÷ 2 = 750 元。" , en: 'Half of 1500 is 750.'} },
    { pic: 'scale_sc_coin.webp', q: { s: "1 台斤 800 元,買 4 兩要多少?", f: "每台斤 800 元的茶葉,買 4 兩應付多少?",  en: 'Tea is NT$800 per catty. How much for 4 tael?' },
      o: ["100 元", "200 元", "300 元", "400 元"], oen: ['NT$100', 'NT$200', 'NT$300', 'NT$400'],
      a: 1,
      why: { s: "4 兩是 1/4 斤,800÷4=200。", f: "4 兩 = 1/4 台斤,800 × 1/4 = 200 元。" , en: '4 tael is 1/4 catty; 800 ÷ 4 = 200.'} },
    { pic: 'scale_sc_bill.webp', q: { s: "每斤 900 元,買 3 台斤要多少?", f: "每台斤 900 元,購買 3 台斤共多少元?",  en: 'Tea is NT$900 per catty. How much for 3 catty?' },
      o: ["1800 元", "2400 元", "2700 元", "3000 元"], oen: ['NT$1800', 'NT$2400', 'NT$2700', 'NT$3000'],
      a: 2,
      why: { s: "900×3=2700。", f: "900 × 3 = 2700 元。" , en: '900 × 3 = 2700.'} },
    { pic: 'scale_sc_scale.webp', q: { s: "2400 公克是幾台斤?", f: "2400 公克的茶葉等於多少台斤?",  en: 'How many catty is 2400 grams?' },
      o: ["2 台斤", "3 台斤", "4 台斤", "6 台斤"], oen: ['2 catty', '3 catty', '4 catty', '6 catty'],
      a: 2,
      why: { s: "2400÷600=4。", f: "2400 ÷ 600 = 4 台斤。" , en: '2400 ÷ 600 = 4.'} },
    { pic: 'scale_sc_digital.webp', q: { s: "300 公克是幾兩?", f: "300 公克的茶葉等於多少兩?",  en: 'How many tael is 300 grams?' },
      o: ["5 兩", "6 兩", "8 兩", "10 兩"], oen: ['5 tael', '6 tael', '8 tael', '10 tael'],
      a: 2,
      why: { s: "300 是半斤,半斤 8 兩。", f: "300 ÷ 37.5 = 8 兩。" , en: '300 g is half a catty, which is 8 tael.'} },
    { pic: 'scale_sc_tea_can.webp', q: { s: "3 台斤是幾兩?", f: "3 台斤茶葉等於多少兩?",  en: 'How many tael is 3 catty?' },
      o: ["30 兩", "36 兩", "48 兩", "60 兩"], oen: ['30 tael', '36 tael', '48 tael', '60 tael'],
      a: 2,
      why: { s: "16×3=48。", f: "1 台斤 = 16 兩,3 台斤 = 48 兩。" , en: '16 × 3 = 48.'} },
    { pic: 'scale_sc_weight_1jin.webp', q: { s: "1 公斤比 1 台斤多幾公克?", f: "1 公斤(1000 公克)比 1 台斤(600 公克)多多少?",  en: 'How many more grams is 1 kilogram than 1 catty?' },
      o: ["300 公克", "400 公克", "500 公克", "600 公克"], oen: ['300 g', '400 g', '500 g', '600 g'],
      a: 1,
      why: { s: "1000−600=400。", f: "1000 − 600 = 400 公克。" , en: '1000 − 600 = 400.'} },
    { pic: 'scale_sc_shop.webp', q: { s: "拿 500 元買 150 元的茶,找多少?", f: "支付 500 元購買 150 元(4 兩)茶葉,應找回?",  en: 'You pay NT$500 for tea that costs NT$150. How much change?' },
      o: ["250 元", "300 元", "350 元", "400 元"], oen: ['NT$250', 'NT$300', 'NT$350', 'NT$400'],
      a: 2,
      why: { s: "500−150=350。", f: "500 − 150 = 350 元。" , en: '500 − 150 = 350.'} },
    { pic: 'scale_sc_tea_pack.webp', q: { s: "一包裝 4 兩,1 台斤可以裝幾包?", f: "每包 4 兩,1 台斤茶葉可分裝成幾包?",  en: 'Each bag holds 4 tael. How many bags from 1 catty?' },
      o: ["3 包", "4 包", "6 包", "8 包"], oen: ['3 bags', '4 bags', '6 bags', '8 bags'],
      a: 1,
      why: { s: "16÷4=4。", f: "16 兩 ÷ 4 兩 = 4 包。" , en: '16 ÷ 4 = 4.'} },
    { pic: 'scale_sc_tea_pack.webp', q: { s: "5 包各 3 兩,總共幾兩?", f: "購買 5 包各 3 兩的茶葉,合計多少兩?",  en: '5 bags, 3 tael each. How many tael in total?' },
      o: ["8 兩", "12 兩", "15 兩", "18 兩"], oen: ['8 tael', '12 tael', '15 tael', '18 tael'],
      a: 2,
      why: { s: "3×5=15。", f: "3 × 5 = 15 兩(不到 1 台斤)。" , en: '3 × 5 = 15.'} },
    { pic: 'scale_sc_coin.webp', q: { s: "1 台斤 1600 元,1 兩多少錢?", f: "每台斤 1600 元的茶葉,每兩售價是?",  en: 'Tea is NT$1600 per catty. How much per tael?' },
      o: ["50 元", "80 元", "100 元", "160 元"], oen: ['NT$50', 'NT$80', 'NT$100', 'NT$160'],
      a: 2,
      why: { s: "1600÷16=100。", f: "1 台斤 = 16 兩,1600 ÷ 16 = 100 元。" , en: '1600 ÷ 16 = 100.'} },
    { pic: 'scale_sc_weight_1jin.webp', q: { s: "1.8 公斤是幾台斤?", f: "1.8 公斤(1800 公克)等於多少台斤?",  en: 'How many catty is 1.8 kilograms?' },
      o: ["1.8 台斤", "2 台斤", "3 台斤", "4 台斤"], oen: ['1.8 catty', '2 catty', '3 catty', '4 catty'],
      a: 2,
      why: { s: "1800÷600=3。", f: "1.8 公斤 = 1800 公克 = 3 台斤。" , en: '1800 ÷ 600 = 3.'} },
    { pic: 'scale_sc_tea_can.webp', q: { s: "買 1 台斤送 4 兩,總共拿到幾兩?", f: "促銷「買一台斤送四兩」,顧客共得多少兩?",  en: 'Buy 1 catty, get 4 tael free. How many tael in total?' },
      o: ["16 兩", "18 兩", "20 兩", "24 兩"], oen: ['16 tael', '18 tael', '20 tael', '24 tael'],
      a: 2,
      why: { s: "16+4=20。", f: "16 兩 + 4 兩 = 20 兩(1 台斤 4 兩)。" , en: '16 + 4 = 20.'} },
    { pic: 'scale_sc_bill.webp', q: { s: "半斤 200 元,1 斤多少錢?", f: "半台斤售價 200 元,一台斤售價為?",  en: 'Half a catty costs NT$200. How much for one catty?' },
      o: ["200 元", "300 元", "400 元", "600 元"], oen: ['NT$200', 'NT$300', 'NT$400', 'NT$600'],
      a: 2,
      why: { s: "200×2=400。", f: "一台斤是半台斤的兩倍,200 × 2 = 400 元。" , en: '200 × 2 = 400.'} },
    { pic: 'scale_sc_digital.webp', q: { s: "75 公克是幾兩?", f: "75 公克的茶葉等於多少兩?",  en: 'How many tael is 75 grams?' },
      o: ["1 兩", "2 兩", "3 兩", "4 兩"], oen: ['1 tael', '2 tael', '3 tael', '4 tael'],
      a: 1,
      why: { s: "37.5×2=75。", f: "75 ÷ 37.5 = 2 兩。" , en: '37.5 × 2 = 75.'} },
    { pic: 'scale_sc_coin.webp', q: { s: "1200 元一台斤,買 12 兩要多少?", f: "每台斤 1200 元,購買 12 兩應付多少?",  en: 'Tea is NT$1200 per catty. How much for 12 tael?' },
      o: ["600 元", "800 元", "900 元", "1000 元"], oen: ['NT$600', 'NT$800', 'NT$900', 'NT$1000'],
      a: 2,
      why: { s: "12 兩是 3/4 斤,1200×3/4=900。", f: "12 兩 = 3/4 台斤,1200 × 0.75 = 900 元。" , en: '12 tael is 3/4 catty; 1200 × 3/4 = 900.'} },
    { pic: 'scale_sc_weight_1jin.webp', q: { s: "3 台斤的茶葉重幾公斤?", f: "3 台斤(1800 公克)換成公斤是?",  en: 'How many kilograms is 3 catty of tea?' },
      o: ["1.2 公斤", "1.5 公斤", "1.8 公斤", "3 公斤"], oen: ['1.2 kg', '1.5 kg', '1.8 kg', '3 kg'],
      a: 2,
      why: { s: "1800 公克=1.8 公斤。", f: "3 × 600 = 1800 公克 = 1.8 公斤。" , en: '1800 grams is 1.8 kg.'} },
    { pic: 'scale_sc_weight_1jin.webp', q: { s: "1 台斤和 1 公斤,哪個重?", f: "1 台斤(600 公克)與 1 公斤(1000 公克)相比?",  en: 'Which is heavier: 1 catty or 1 kilogram?' },
      o: ["1 台斤比較重", "1 公斤比較重", "一樣重", "要看茶葉種類"], oen: ['1 catty is heavier', '1 kilogram is heavier', 'They are the same', 'It depends on the tea'],
      a: 1,
      why: { s: "1 公斤比較重。", f: "1 公斤 = 1000 公克 > 1 台斤 = 600 公克。" , en: '1 kilogram is heavier.'} },
    { pic: 'scale_sc_tea_pack.webp', q: { s: "買 2 包各半斤,總共幾公克?", f: "購買 2 包各半台斤的茶葉,合計多少公克?",  en: 'Buy 2 bags, each half a catty. How many grams in total?' },
      o: ["300 公克", "450 公克", "600 公克", "900 公克"], oen: ['300 g', '450 g', '600 g', '900 g'],
      a: 2,
      why: { s: "300×2=600。", f: "半台斤 = 300 公克,兩包 = 600 公克 = 1 台斤。" , en: '300 × 2 = 600.'} },
  ]
};

/* ── 資料表自檢(只在 console 提示,不影響遊戲)────────────── */
try {
  var _n = window.MG_GAMES.length, i, g, _ids = {}, _bad = 0;
  /* 各引擎的題目陣列放在哪個欄位 —— 要與 index.html 的 _POOL_FIELD 保持一致 */
  var _POOL = { sort:'items', quiz:'questions', map:'tasks', ear:'questions',
                drag:'items', order:'rounds', match:'rounds',
                react:'rounds', maze:'levels', paint:'pics',
                colorq:'qs',   /* ★ v1.3.0 寵物調色工坊(區塊比例) */
                match3:'rounds' };   /* ★ v1.42.0 元素消消樂:連續型玩法,佔位用 */
  for (i = 0; i < _n; i++) {
    g = window.MG_GAMES[i];
    /* ★ v1.9.0 優化⑤:陣列「空洞」防護 —— 陣列字面量裡多一個逗號就會出現 undefined 元素,
       抽到就 renderQuiz 崩潰(v1.9.0 開發期實際踩到)。這裡一律 filter 掉並 warn,遊戲不會壞。 */
    (function(gg){
      var fs = ['items','questions','tasks','rounds','qs','levels','pool'], f, k, arr, clean, holes = 0;
      for(k = 0; k < fs.length; k++){
        f = fs[k]; arr = gg[f];
        if(!arr || !arr.length) continue;
        clean = []; for(var z = 0; z < arr.length; z++){ if(arr[z]) clean.push(arr[z]); else holes++; }
        if(clean.length !== arr.length) gg[f] = clean;
        if(f === 'levels'){ for(var lv = 0; lv < clean.length; lv++){ if(clean[lv].variants){ var vv = []; for(var y = 0; y < clean[lv].variants.length; y++){ if(clean[lv].variants[y]) vv.push(clean[lv].variants[y]); else holes++; } clean[lv].variants = vv; } } }
      }
      if(holes){ console.warn('[MG_DB] ' + gg.id + ' 陣列有 ' + holes + ' 個空洞(多逗號?),已自動略過'); }
    })(g);
    if (!g.name || !g.name.s || !g.name.f) { console.warn('[MG_DB] 缺雙版名稱:', g.id); _bad++; }
    if (!g.goal || !g.goal.s || !g.goal.f) { console.warn('[MG_DB] 缺雙版學習目標:', g.id); _bad++; }
    if (!g.how  || !g.how.s  || !g.how.f ) { console.warn('[MG_DB] 缺雙版玩法說明:', g.id); _bad++; }
    /* ★★ id 撞名是會「靜靜壞掉」的那種錯:兩款遊戲共用同一筆 MG.best,
       成績互相覆蓋,而且雲端 minigameScores 寫進去之後就分不開了。
       開發時撞過一次(翻牌配對誤用了 quiz 版的 'proverb'),所以這裡永久設防。 */
    if (_ids[g.id]) { console.error('[MG_DB] ★ id 重複(會導致成績互相覆蓋):', g.id); _bad++; }
    _ids[g.id] = 1;
    /* 題目陣列不能是空的,否則開場就會當掉 */
    var _f = _POOL[g.engine];
    if (!_f) { console.warn('[MG_DB] 未知引擎:', g.id, g.engine); _bad++; }
    else if (!g[_f] || !g[_f].length) { console.warn('[MG_DB] 題目陣列是空的:', g.id, '應填', _f); _bad++; }
    /* 選單顯示用欄位(v1.1.0 新增) */
    if (!g.diff)   console.warn('[MG_DB] 缺難度星 diff:', g.id);
    if (!g.skills || !g.skills.length) console.warn('[MG_DB] 缺核心能力 skills:', g.id);
    /* 迷宮:必須有起點與終點,且每一關至少要有一個「正確答案」格 */
    if (g.engine === 'maze' && g.levels) {
      for (var k = 0; k < g.levels.length; k++) {
        var lv = g.levels[k], all = lv.rows.join(''), okN = 0, mk;
        if (all.indexOf('S') < 0) { console.error('[MG_DB] 迷宮缺起點 S:', g.id, k); _bad++; }
        if (all.indexOf('G') < 0) { console.error('[MG_DB] 迷宮缺終點 G:', g.id, k); _bad++; }
        for (mk in lv.marks) { if (lv.marks[mk] && lv.marks[mk].ok) okN++; }
        if (!okN) { console.error('[MG_DB] 迷宮沒有任何正確答案格:', g.id, k); _bad++; }
        /* 每一列長度要一樣,不然格子會排歪 */
        for (var r = 1; r < lv.rows.length; r++) {
          if (lv.rows[r].length !== lv.rows[0].length) {
            console.error('[MG_DB] 迷宮各列長度不一致:', g.id, k, '第', r, '列'); _bad++;
          }
        }
      }
    }
    /* 調色(v1.3.0 colorq):每題正解必須在四個選項裡,且要有 bars 才畫得出比例 */
    if (g.engine === 'colorq' && g.qs) {
      for (var p = 0; p < g.qs.length; p++) {
        var cq = g.qs[p];
        if (!cq.opts || cq.opts.indexOf(cq.a) < 0) { console.error('[MG_DB] 調色題正解不在選項裡:', g.id, p); _bad++; }
        if (!cq.bars || !cq.bars.length) { console.error('[MG_DB] 調色題缺 bars:', g.id, p); _bad++; }
      }
    }
  }
  console.log('[MG_DB] 資料表載入完成,共', _n, '款' + (_bad ? (' ⚠ 發現 ' + _bad + ' 項問題') : ' ✓'));
} catch (e) { console.warn('[MG_DB] 自檢例外', e); }

})();

/* ══════════════════════════════════════════════════════════════════════
 * ★ v1.29.0(老師需求 2026-09-08)— 小遊戲「英雄卡 VS NPC」戰鬥模式資料層
 *   MG_HEROES:由主程式 hero_db.js 以腳本抽出的精簡表(name/立繪/職能/爆發名/爆發 GIF+音效+tint+dur),
 *   小遊戲鐵律「不引用主程式任何 JS」⇒ 這裡是複本,主程式新增英雄後需重跑 gen_mg_heroes.js(驗證腳本包)。
 *   cls 對應主程式 HERO_PRIMARY_CLASS:dmg→atk(攻擊型)/heal→heal(回復型)/tank→shd(護盾型)/ctrl→ctrl(控場型);
 *   other 依 HERO_CATEGORIES_OVERRIDE 副分類判(有 heal→回復、有 ctrl→控場、其餘攻擊)(老師裁定「乙」)。
 *   img/gif 為相對 raw 根目錄的路徑(已 encodeURIComponent);以 http 開頭者為完整網址。gif 為空 ⇒ 用 MG_BURST_DEF[cls].gif 通用特效。
 *   全部 64 隻(老師裁定:只收 SSR 英雄,不含 UR/SR/R;來源主程式 SUMMON_RARE_HEROES 扣除 _RARITY_UR_HEROES)立繪與 GIF 皆已 curl -I 驗證 200(2026-09-08)。 */
window.MG_HERO_BASE = 'https://raw.githubusercontent.com/clarebox123jp-art/LXPSGAME/main/';
/* v1.667.0 角色資料。答題雙方沿用共同血量，四維只供角色展示。 */
window.MG_SEVEN = [
 ['mona','墨娜','dark','ctrl',[54,5,25,16],'預言之眼','偽善關心','紅蓮業火','詛咒之眼','首次普通受擊減 6，反擊加 3','詛咒追擊 19，封住一次出手','hover'],
 ['solfall','太陽系・殞','light','atk',[53,4,28,15],'星軌迴避','太陽權杖・改','仙后座黑洞','太陽系大爆炸','出手集行星，滿 3 顆下次普通受擊減 4','消耗行星，每顆追擊 4','fly'],
 ['voidgod','墮落戰神・虛空型態','dark','atk',[48,28,4,20],'虛空反擊','虛空之刃','虛空之主','死亡虛空','受擊後反擊加 2，出手疊印至 3','自損 4（保留 1），每印殘影追擊 5','dash'],
 ['striker','足球隊員','wind','shd',[53,19,4,24],'高速奔馳','防守','傳球','決殺射門','每兩次出手傳球，下次加 3','射門追擊 12，下一次出手加 4','dribble'],
 ['hexdoll','殺人娃娃','dark','atk',[50,27,4,19],'吞血','亂刀','背刺','斷頭','每題怨念加 1，滿 5 時出手回 1','消耗怨念，每層加 2，敵血量不逾三成再加 4','bounce'],
 ['locklord','暗影將軍','dark','ctrl',[55,4,24,17],'幽影分身','暗影突襲','奪魂','不祥之力','每三次出手鎖鏈使敵下次傷害減 4','幽火追擊 18，帶鎖再加 4，束縛一次','hover'],
 ['mooncap','菇火明月','fire','heal',[56,4,25,15],'火靈守護','占星火射','魔火吸燃','復血燃射','半血以下首次獲得 8 點盾','吸取 6 點生命，禁療時不回血','tiny']
].map(function(r){
 // 專屬效果由英雄 id 觸發，開場只為玩家套用容錯。菇火明月另有護盾及回血。
 var id=r[0], n=r[1], guard=id==='mooncap'?20:40;
 return {id:id,n:n,el:r[2],cls:r[3],stats:r[4],skills:r.slice(6,9),bn:r[8],move:r[11],
   img:encodeURIComponent(n)+'.webp',pos:'25%',dur:2400,sfx:[['sfx-normalatk',0.7]],
   tint:({fire:'#fa542433',wind:'#42ceaa33',light:'#ffd74533'})[r[2]] || '#924dc533',
   tr:{t:'mistakeshield',v:guard,name:r[5],text:r[9]+'。玩家答錯受擊減傷 '+guard+'%（不含每回合固定扣血）'},eff2:{t:id,text:r[10]}};
});
// 答題卡片的動作容器高 128%，底部外移 10%。保留正方形格與原位移，
// 在格內等比縮放七位的圖，空中角色另留懸浮與翻滾的上方空間。
(function fitSevenBattleSprites(){
 if(typeof document==='undefined'||!document.head||document.getElementById('mg-seven-frame'))return;
 var style=document.createElement('style');
 style.id='mg-seven-frame';
 style.textContent=window.MG_SEVEN.map(function(h){
  var air=h.move==='fly'||h.move==='hover';
  var size=air?61:67,top=air?41:26;
  var selector='#mgbattle .bw:not(.img) .bw-sp[style*="muzha/img/h_'+h.id+'_';
  return selector+'"]{position:relative;width:'+size+'%;height:'+size+'%;left:'+((100-size)/2)+'%;top:'+top+'%;}'+
    (air?selector+'roll.webp"]{top:46%;}':'');
 }).join('\n');
 document.head.appendChild(style);
})();
window.MG_HEROES = [
  { n:'哪吒', cls:'atk', img:'%E5%93%AA%E5%90%92.webp', bn:'三頭六臂‧蓮華滅世', gif:'%E5%A4%9A%E7%81%AB%E7%90%83%E5%B0%84%E7%B7%9A.gif', sfx:[['sfx-explode',1],['sfx-burst',0.85],['sfx-crit',0.7]], tint:'rgba(255,90,40,0.22)', dur:2470 , pos:'20%' , eff2:{t:'multihit',v:0}, tr:{t:'secondchance',v:100} },
  { n:'孫悟空', cls:'atk', img:'%E5%AD%AB%E6%82%9F%E7%A9%BA.webp', bn:'大鬧天宮', gif:'%E9%BE%8D%E6%8D%B2%E9%A2%A8.gif', sfx:[['sfx-punch',1],['sfx-explode',0.85],['sfx-powerup',0.7]], tint:'rgba(255,215,120,0.20)', dur:1440 , pos:'20%' , eff2:{t:'dodgechance3',v:0}, tr:{t:'randomvariant'} },
  { n:'關羽', cls:'atk', img:'%E9%97%9C%E7%BE%BD.webp', bn:'青龍偃月‧武聖降臨', gif:'%E5%88%80%E5%85%89.gif', sfx:[['sfx-sword',1],['sfx-crit',0.85]], tint:'rgba(120,255,180,0.20)', dur:2400 , pos:'18%' , eff2:{t:'critboost3',v:0}, tr:{t:'autoclear',v:25} },
  { n:'姜子牙', cls:'ctrl', img:'%E5%A7%9C%E5%AD%90%E7%89%99.webp', bn:'封神台‧眾神歸位', gif:'%E6%8C%81%E7%BA%8C%E7%A5%9E%E8%81%96%E5%85%89%E8%8A%92.gif', sfx:[['sfx-athena-burst',1]], tint:'rgba(255,216,102,0.20)' , pos:'20%' , eff2:{t:'seal',v:3}, tr:{t:'hintonce2',v:1} },
  { n:'牛魔王', cls:'shd', img:'%E7%89%9B%E9%AD%94%E7%8E%8B.webp', bn:'牛魔真火・焚天蹄', gif:'%E5%9C%B0%E7%81%AB%E7%88%86%E7%82%B8.gif', sfx:[['sfx-explode',1],['sfx-punch',0.85]], tint:'rgba(255,110,40,0.22)', dur:2000 , pos:'18%' , eff2:{t:'bleedcounter2',v:5}, tr:{t:'damagecap',v:6} },   /* ★v1.65.2老師需求改版:易傷+反擊合併,固定2次/各5點 */
  { n:'呂布', cls:'atk', img:'%E5%91%82%E5%B8%83.webp', bn:'無雙・戟舞八方', gif:'%E8%BF%85%E9%9B%B7%E4%B8%8D%E5%8F%8A%E6%8E%A9%E8%80%B3%E7%9A%84%E6%94%BB%E6%93%8A.gif', sfx:[['sfx-sword',1],['sfx-crit',0.8]], tint:'rgba(150,255,190,0.20)', dur:2000 , pos:'18%' , eff2:{t:'lowhp_dmgup',v:0}, tr:{t:'lowhpboost',v:25,m:50} },
  { n:'蚩尤', cls:'atk', img:'%E8%9A%A9%E5%B0%A4.webp', bn:'涿鹿風暴', gif:'%E4%B8%89%E9%81%93%E5%9C%B0%E8%A3%82.gif', sfx:[['sfx-explode',1],['sfx-burst',0.8]], tint:'rgba(210,170,90,0.22)', dur:2000 , pos:'18%' , eff2:{t:'counter',v:10}, tr:{t:'counterup',v:3,m:10} },
  { n:'諸葛亮', cls:'atk', img:'%E8%AB%B8%E8%91%9B%E4%BA%AE.webp', bn:'借東風・火燒赤壁', gif:'%E5%A4%AA%E9%99%BD%E7%81%AB%E7%90%83.gif', sfx:[['sfx-explode',1],['sfx-powerup',0.75]], tint:'rgba(255,140,60,0.22)', dur:2000 , pos:'20%' , eff2:{t:'seal',v:0}, tr:{t:'starttimebonus',v:8} },
  { n:'喚龍使‧蜜鶴林', cls:'atk', img:'%E5%96%9A%E9%BE%8D%E4%BD%BF_%E8%9C%9C%E9%B6%B4%E6%9E%97.png', bn:'魂芳雲魄', gif:'%E5%8F%AC%E5%96%9A.gif', sfx:[['sfx-summon-reveal',1],['sfx-aso-burst',0.9],['sfx-explode',0.6]], tint:'rgba(125,249,255,0.18)' , full:true , eff2:{t:'confuse',v:3}, tr:{t:'shieldstack',v:3,m:2} },
  { n:'熔岩巨人', cls:'atk', img:'%E7%86%94%E5%B2%A9%E5%B7%A8%E4%BA%BA.png', bn:'火山之怒', gif:'%E5%9C%B0%E7%81%AB%E7%88%86%E7%82%B8.gif', sfx:[['sfx-earthquake',1],['sfx-explode',0.9]], tint:'rgba(255,72,0,0.20)', dur:910 , pos:'22%' , eff2:{t:'poison3x5',v:0}, tr:{t:'trapimmune',v:100} },
  { n:'炎火超少女', cls:'atk', img:'%E7%82%8E%E7%81%AB%E8%B6%85%E5%B0%91%E5%A5%B3.png', bn:'火神附體', gif:'%E7%A5%9E%E6%9C%A8%E5%BE%A9%E4%BB%87%E4%B9%8B%E7%81%AB.gif', sfx:[['sfx-explode',0.9]], tint:'rgba(255,72,0,0.22)', dur:910 , pos:'22%' , eff2:{t:'undying3',v:0}, tr:{t:'hintclear',v:1} },
  { n:'幽魂暗狐', cls:'atk', img:'%E5%B9%BD%E9%AD%82%E6%9A%97%E7%8B%90.webp', bn:'靈魂交換', gif:'%E7%B4%AB%E5%85%89%E7%B1%A0%E7%BD%A9%E5%90%B8%E6%94%B6.gif', sfx:[['sfx-darkorb-burst',1],['sfx-youyou-burst',0.85]], tint:'rgba(153,102,255,0.22)', dur:1120 , pos:'26%' , eff2:{t:'swaphp',v:0}, tr:{t:'mazetrap',v:1} },   /* ★v1.78.0老師需求「重新設計15關卡有幫助的第二效果」原 timebonus(v7)改派 mazetrap */
  { n:'麻吉喵‧Nico', cls:'shd', img:'%E9%BA%BB%E5%90%89%E5%96%B5Nico.webp', bn:'怎麼樣?看看我的厲害!', gif:'%E7%94%9F%E6%B0%A3%E7%9A%84%E5%B8%83%E4%B8%81%E5%A5%B6%E8%8C%B6.gif', sfx:[['sfx-punch',1],['sfx-crit',0.85]], tint:'rgba(255,158,196,0.22)', dur:900 , pos:'40%' , eff2:{t:'healnow',v:20}, tr:{t:'mistakeshield',v:70} },
  { n:'貓人族長', cls:'atk', img:'%E8%B2%93%E4%BA%BA%E6%97%8F%E9%95%B7.png', bn:'上級元素精靈‧引爆', gif:'%E6%91%A9%E5%A4%A9%E7%88%86%E7%A0%B4%E7%85%99%E7%81%AB%E7%A5%AD.gif', sfx:[['sfx-explode',1],['sfx-burst',0.85]], tint:'rgba(140,190,255,0.22)' , pos:'18%' , eff2:{t:'noatk2dmg',v:0}, tr:{t:'secondchance',v:100} },
  { n:'拘留者', cls:'atk', img:'%E6%8B%98%E7%95%99%E8%80%85.png', bn:'時空罰罪‧天手力', gif:'%E6%99%82%E7%A9%BA%E7%A9%BF%E6%A2%AD.gif', sfx:[['sfx-detain-burst',1]], tint:'rgba(124,77,255,0.22)', dur:450 , pos:'25%' , eff2:{t:'chargelock3',v:0}, tr:{t:'mazetrap',v:1} },   /* ★v1.78.0老師需求「重新設計15關卡有幫助的第二效果」原 scoreboost(v30)改派 mazetrap */
  { n:'御雲使‧沐雲雪', cls:'heal', img:'%E5%BE%A1%E9%9B%B2%E4%BD%BF_%E6%B2%90%E9%9B%B2%E9%9B%AA.png', bn:'霞蔚雲蒸', gif:'%E5%A4%A7%E5%BC%B7%E5%8C%96.gif', sfx:[['sfx-goddess',0.9],['sfx-heal',0.95]], tint:'rgba(180,225,255,0.18)', dur:910 , pos:'22%' , eff2:{t:'reflectheal3',v:0}, tr:{t:'healoncorrect',v:5,p:50} },
  { n:'科學發明家', cls:'heal', img:'%E7%A7%91%E5%AD%B8%E7%99%BC%E6%98%8E%E5%AE%B6.png', bn:'醫學界的發明奇蹟', gif:'%E5%9F%BA%E5%9B%A0%E7%B5%90%E6%A7%8B.gif', sfx:[['sfx-goddess',0.9],['sfx-heal',0.95]], tint:'rgba(120,220,160,0.20)', dur:2730 , pos:'28%' , eff2:{t:'potion15',v:0}, tr:{t:'healoncorrect',v:5,p:50} },
  { n:'電腦老師', cls:'ctrl', img:'%E9%9B%BB%E8%85%A6%E8%80%81%E5%B8%AB.png', bn:'系統還原', gif:'%E6%95%B8%E4%BD%8D%E4%BB%A3%E7%A2%BC.gif', sfx:[['sfx-powerdown',0.85],['sfx-powerup',1]], tint:'rgba(80,180,255,0.16)', dur:1600 , pos:'28%' , eff2:{t:'immune',v:0}, tr:{t:'mazetrap',v:1} },   /* ★v1.78.0老師需求「重新設計15關卡有幫助的第二效果」原 streakbonus(v5,m8)改派 mazetrap,湊滿4位 */
  { n:'魔術師', cls:'ctrl', img:'%E9%AD%94%E8%A1%93%E5%B8%AB.png', bn:'禁錮牢籠', gif:'%E7%A6%81%E9%8C%AE.gif', sfx:[['sfx-imprison-burst',1]], tint:'rgba(140,80,200,0.20)' , pos:'25%' , eff2:{t:'silence',v:10}, tr:{t:'illusiononcorrect',v:40} },
  { n:'聖冥法師', cls:'atk', img:'%E8%81%96%E5%86%A5%E6%B3%95%E5%B8%AB.png', bn:'聖光與暗影的調停', gif:'%E6%AD%BB%E7%A5%9E%E4%B9%8B%E9%90%AE.gif', sfx:[['sfx-ko',1],['sfx-shoot',0.85],['sfx-heal',0.7]], tint:'rgba(150,90,220,0.20)' , pos:'25%' , eff2:{t:'cleanseheal15',v:0}, tr:{t:'timeoncorrect',v:5,p:50} },
  { n:'大刀勇士', cls:'atk', img:'%E5%A4%A7%E5%88%80%E5%8B%87%E5%A3%AB.png', bn:'奧義‧勇士大刀滅絕斬', gif:'%E5%8A%8D%E7%A5%9E%E9%80%A3%E6%96%AC.gif', sfx:[['sfx-sword',1],['sfx-crit',0.9]], tint:'rgba(255,150,60,0.16)' , pos:'12%' , eff2:{t:'heal',v:5}, tr:{t:'timeoncorrect',v:5,p:50} },
  { n:'巫女', cls:'heal', img:'%E5%B7%AB%E5%A5%B3LV20.png', bn:'神樂舞', gif:'', sfx:[] , pos:'20%' , eff2:{t:'cleansebleed6',v:0}, tr:{t:'mapclear5',v:5} },   /* ★v1.78.0老師需求「重新設計15關卡有幫助的第二效果」原天賦 headstart(v2)改派 hintclear,湊滿4位供選擇 ｜ ★v1.81.0老師需求「原始Q版的日本關卡英雄全部換成LV20的精緻版圖片」:img 由 Q巫女(縮圖).png 改主程式 LV20 立繪;原 full:true(contain 完整顯示)是 v1.31.0 為「主程式沒有裁切位置資料的英雄」設的權宜作法,LV20 是正規直式立繪、臉在上方 ⇒ 改回 pos 裁切與其餘英雄一致 ｜ ★v1.88.0老師自行設計:改派 mapclear5(神樂淨路,台灣地圖每題自動刪5個錯誤地點) */
  { n:'大天狗', cls:'atk', img:'%E5%A4%A7%E5%A4%A9%E7%8B%97LV20.png', bn:'神威風獵', gif:'%E7%A5%9E%E5%A8%81%E9%A2%A8%E7%8D%B5.gif', sfx:[['sfx-tengu-strike',1]], tint:'rgba(170,220,255,0.18)' , pos:'18%' , eff2:{t:'breakdef3',v:0}, tr:{t:'speedstrike',v:1} },   /* ★v1.81.0 同上:改 LV20 精緻版立繪 + pos 裁切,移除 full:true */
  { n:'酒吞童子', cls:'atk', img:'%E9%85%92%E5%90%9E%E7%AB%A5%E5%AD%90LV20.png', bn:'鬼王酒宴', gif:'%E9%AC%BC%E7%8E%8B%E9%A5%97%E5%AE%B4.gif', sfx:[['sfx-explode',1],['sfx-punch',0.9],['sfx-heal',0.7]], tint:'rgba(255,100,60,0.18)' , pos:'17%' , eff2:{t:'lifesteal3',v:0}, tr:{t:'lifestealoncorrect',v:35,m:8} },   /* ★v1.81.0 同上:改 LV20 精緻版立繪 + pos 裁切,移除 full:true */
  { n:'玉藻前', cls:'atk', img:'%E7%8E%89%E8%97%BB%E5%89%8DLV20.png', bn:'禍世邪魅', gif:'%E7%A6%8D%E4%B8%96%E9%82%AA%E9%AD%85.gif', sfx:[['sfx-fantasy',1],['sfx-fantasy',0.9],['sfx-explode',0.6]], tint:'rgba(255,150,80,0.18)' , pos:'18%' , eff2:{t:'blindseal3',v:0}, tr:{t:'hintclear',v:1} },   /* ★v1.81.0 同上:改 LV20 精緻版立繪 + pos 裁切,移除 full:true */
  { n:'窮奇', cls:'atk', img:'%E7%AA%AE%E5%A5%87.png', bn:'召喚上古四凶獸', gif:'%E5%8F%AC%E5%96%9A%E4%B8%8A%E5%8F%A4%E5%9B%9B%E5%87%B6%E7%8D%B8.gif', sfx:[['sfx-qiongqi-burst',1]], tint:'rgba(180,40,40,0.22)', dur:2400 , pos:'57%' , eff2:{t:'bleed',v:6}, tr:{t:'atkonstreak',v:3,m:8} },
  { n:'科技生化人', cls:'atk', img:'%E7%94%9F%E5%8C%96%E4%BA%BA.png', bn:'輻射核砲', gif:'%E8%BC%BB%E5%B0%84%E6%A0%B8%E7%A0%B2.gif', sfx:[['sfx-gunshot-big',1],['sfx-explode',0.95],['sfx-burst',0.7]], tint:'rgba(180,220,40,0.22)', dur:2400 , full:true , eff2:{t:'weaken3',v:0}, tr:{t:'weakenoncorrect',v:35} },
  { n:'鋁合金暴龍', cls:'atk', img:'%E9%8B%81%E5%90%88%E9%87%91%E6%9A%B4%E9%BE%8D.png', bn:'死神龍王登場', gif:'%E6%AD%BB%E7%A5%9E%E4%B9%8B%E9%90%AE.gif', sfx:[['sfx-ko',1],['sfx-sword',0.85]], tint:'rgba(200,0,50,0.18)' , full:true , eff2:{t:'stealcharge1',v:0}, tr:{t:'drainoncorrect',v:40} },
  { n:'超鬼神王', cls:'ctrl', img:'%E8%B6%85%E9%AC%BC%E7%A5%9E%E7%8E%8B.png', bn:'大嘴吸入', gif:'https://github.com/clarebox123jp-art/LXPSGAME/raw/main/%E5%90%B8%E5%85%A5%E6%BC%A9%E6%B8%A6%E9%96%80.gif', sfx:[['sfx-fantasy',1],['sfx-powerup',0.8]], tint:'rgba(50,255,200,0.12)' , full:true , eff2:{t:'poison5x6',v:6}, tr:{t:'dmgoncorrect',v:30,m:6} },   /* ★v1.65.2老師需求改版:易傷改中毒,5回合每回合6滴血 */
  { n:'雙星姊妹', cls:'heal', img:'%E9%9B%99%E6%98%9F%E5%A7%8A%E5%A6%B9.png', bn:'同生共死', gif:'https://github.com/clarebox123jp-art/LXPSGAME/raw/main/%E9%87%91%E8%89%B2%E9%96%83%E5%85%89%E7%82%B8%E9%96%8B.gif', sfx:[['sfx-explode',1],['sfx-powerup',0.8]], tint:'rgba(255,220,80,0.22)' , pos:'50%' , eff2:{t:'averagehp',v:0}, tr:{t:'twinbonus',v:1,m:15} },
  { n:'暗魔將·血', cls:'atk', img:'%E6%9A%97%E9%AD%94%E5%B0%87_%E8%A1%80.png', bn:'血劍·爆破', gif:'%E9%A3%9B%E5%8A%8D.gif', sfx:[['sfx-explode',0.9],['sfx-crit',0.85]], tint:'rgba(180,30,30,0.20)' , full:true , eff2:{t:'fullimmune2',v:0}, tr:{t:'dodgechance',v:20} },
  { n:'死靈法師', cls:'heal', img:'5%E5%B9%B42%E7%8F%AD%E8%A8%B1%E5%90%8C%E5%AD%B8%E8%A8%AD%E8%A8%88%20%E6%AD%BB%E9%9D%88%E6%B3%95%E5%B8%AB.png', bn:'亡靈怨念一擊', gif:'%E9%9D%88%E9%AD%82%E6%94%B6%E5%89%B2.gif', sfx:[['sfx-summon-smoke',1],['sfx-explode',0.85],['sfx-heal',0.8]], tint:'rgba(180,180,220,0.22)' , pos:'25%' , eff2:{t:'lifesteal3',v:0}, tr:{t:'chargeoncorrect',v:1,p:50} },
  { n:'布奶鳥獸', cls:'heal', img:'%E5%B8%83%E4%B8%81%E5%A5%B6%E8%8C%B6%E7%8D%B8.png', bn:'生氣的布丁&奶茶', gif:'', sfx:[] , pos:'45%' , eff2:{t:'healatk',v:20}, tr:{t:'headstart',v:2} },   /* ★v1.65.2老師需求改版:扣血由固定15改20 */
  { n:'炸彈客', cls:'atk', img:'%E7%82%B8%E5%BD%88%E5%AE%A2.png', bn:'超級大爆炸', gif:'%E5%85%AB%E9%BE%8D%E9%A0%AD%E6%BB%85%E4%B8%96.gif', sfx:[['sfx-explode',1],['sfx-burst',0.9],['sfx-powerup',0.7]], tint:'rgba(255,100,40,0.22)', dur:2400 , pos:'15%' , eff2:{t:'shieldbreak',v:0}, tr:{t:'burstscorebonus',v:80} },
  { n:'紅色玩家', cls:'atk', img:'%E7%B4%85%E8%89%B2%E7%8E%A9%E5%AE%B6.png', bn:'超頻爆發', gif:'%E6%95%B8%E4%BD%8D%E6%95%B8%E5%AD%97%E9%A3%9B%E8%88%9E.gif', sfx:[['sfx-powerup',1],['sfx-fantasy',0.85],['sfx-burst',0.9]], tint:'rgba(255,40,40,0.22)', dur:2400 , pos:'18%' , eff2:{t:'halfreflect3',v:0}, tr:{t:'trapimmune',v:100} },
  { n:'地府酋長', cls:'atk', img:'%E5%9C%B0%E5%BA%9C%E9%85%8B%E9%95%B7.png', bn:'刀山火海', gif:'%E7%A5%9E%E9%AC%BC%E7%9B%A1%E6%BB%85.gif', sfx:[['sfx-burst',1],['sfx-explode',0.9],['sfx-fantasy',0.7]], tint:'rgba(120,0,40,0.25)', dur:2400 , pos:'12%' , eff2:{t:'noatk2',v:0}, tr:{t:'atkstack',v:5,m:6} },
  { n:'救醫馬', cls:'heal', img:'%E6%95%91%E9%86%AB%E9%A6%AC.png', bn:'救救昏倒夥', gif:'%E6%95%91%E6%95%91%E6%98%8F%E5%80%92%E5%A4%A5.gif', sfx:[['sfx-heal',1],['sfx-powerup',0.85]], tint:'rgba(255,220,180,0.22)', dur:2400 , pos:'35%' , eff2:{t:'maxhp20heal20',v:0}, tr:{t:'secondchance',v:100} },
  { n:'水狐', cls:'heal', img:'%E6%B0%B4%E7%8B%90.png', bn:'萬流歸宗·神龍降臨', gif:'%E6%B0%B4%E9%BE%8D%E6%94%BB%E6%93%8A.gif', sfx:[['sfx-fantasy',0.85],['sfx-heal',0.7]], tint:'rgba(80,180,255,0.22)', dur:2400 , pos:'25%' , eff2:{t:'revive',v:20}, tr:{t:'passiveheal',v:3} },
  { n:'米鈴', cls:'heal', img:'%E5%A5%B3%E5%83%95%E8%B2%93%20%E7%B1%B3%E9%88%B4.png', bn:'夢幻的茶會', gif:'%E6%B3%A1%E5%A5%BD%E4%B8%80%E6%9D%AF%E8%8C%B6.gif', sfx:[['sfx-heal',1],['sfx-gentle',0.9],['sfx-fantasy',0.7]], tint:'rgba(255,200,230,0.22)', dur:800 , pos:'25%' , eff2:{t:'cleansethorndmg3',v:0}, tr:{t:'m3merge',v:1} },   /* ★v1.78.0老師需求「重新設計15關卡有幫助的第二效果」原 mistakeshield(v75)改派 m3merge */
  { n:'學霸(轉學生)', cls:'atk', img:'%E8%BD%89%E5%AD%B8%E7%94%9F%E5%AD%B8%E9%9C%B8.png', bn:'壓力轉移', gif:'%E8%81%9A%E6%B0%A3.gif', sfx:[['sfx-powerup',1],['sfx-burst',0.9],['sfx-fantasy',0.7]], tint:'rgba(180,200,255,0.22)', dur:2400 , pos:'22%' , eff2:{t:'dmgbank3',v:0}, tr:{t:'timebonus',v:9} },
  { n:'天神宙斯', cls:'atk', img:'%E5%AE%99%E6%96%AF.png', bn:'天降雷罰', gif:'%E5%A4%A9%E9%9B%B7.gif', sfx:[['sfx-thunder-fury',1]], tint:'rgba(220,255,80,0.20)', dur:2400 , pos:'18%' , eff2:{t:'jam2seal',v:0}, tr:{t:'chargeoncorrect',v:1,p:50} },
  { n:'維京海盜船長', cls:'atk', img:'%E7%B6%AD%E4%BA%AC%E6%B5%B7%E7%9B%9C%E8%88%B9%E9%95%B7.png', bn:'海盜威能', gif:'%E9%AC%BC%E7%8E%8B%E9%A5%97%E5%AE%B4.gif', sfx:[['sfx-explode',1],['sfx-gunshot-big',0.9],['sfx-powerup',0.7]], tint:'rgba(80,40,180,0.22)', dur:1600 , pos:'15%' , eff2:{t:'stealbuff',v:0}, tr:{t:'stealbuffoncorrect',v:35} },
  { n:'武器精靈', cls:'atk', img:'%E6%AD%A6%E5%99%A8%E7%B2%BE%E9%9D%88.png', bn:'銀齒迴力鏢旋風', gif:'%E9%BE%8D%E6%8D%B2%E9%A2%A8.gif', sfx:[['sfx-sword',1],['sfx-crit',0.85],['sfx-powerup',0.7]], tint:'rgba(200,220,255,0.18)', dur:1440 , pos:'30%' , eff2:{t:'charge',v:2}, tr:{t:'chargeoncorrect',v:1,p:50} },
  { n:'神槍手', cls:'shd', img:'%E7%A5%9E%E6%A7%8D%E6%89%8B.png', bn:'火焰神槍', gif:'%E5%8D%83%E5%B9%B4%E7%99%BC%E9%85%B5%E6%A0%B8%E7%88%86.gif', sfx:[['sfx-gunshot-big',1],['sfx-explode',0.95],['sfx-gunshot-big',0.9],['sfx-explode',0.85],['sfx-gunshot-big',0.8],['sfx-explode',0.75]], tint:'rgba(255,80,30,0.22)', dur:2400 , pos:'25%' , eff2:{t:'truedmg',v:20}, tr:{t:'reactdodgeonmiss',v:1} },   /* ★v1.78.0老師需求「重新設計15關卡有幫助的第二效果」原 headstart(v4)改派 reactclear(神槍手精準狙擊,主題契合) ｜ ★v1.89.0老師自行設計:改派 reactdodgeonmiss(危機反射,每回合第1次打中錯誤目標可完全閃過反擊) */
  { n:'火柴人', cls:'atk', img:'%E7%81%AB%E6%9F%B4%E4%BA%BA.png', bn:'燃燒自己,照亮別人', gif:'', sfx:[] , pos:'25%' , eff2:{t:'revive',v:20}, tr:{t:'lowhpscoreup',v:30} },
  { n:'青炎龍王', cls:'heal', img:'%E9%9D%92%E7%82%8E%E9%BE%8D%E7%8E%8B.png', bn:'青炎之舞', gif:'', sfx:[] , pos:'15%' , eff2:{t:'healdrain3',v:0}, tr:{t:'m3merge',v:1} },   /* ★v1.78.0老師需求「重新設計15關卡有幫助的第二效果」原 trapimmune(v25)改派 m3merge ｜ ★ v1.39.0(老師需求「青炎龍王祭附加效果修改」)— 由原本與魔界花使‧朱玥共用的 regenpoison3x5 改成專屬的 healdrain3(自己補10HP+扣對手3格爆發充能),判定邏輯見 index.html v1.70.0 mgApplyEff2/mgEff2Text */
  { n:'鳳凰', cls:'atk', img:'%E9%B3%B3%E5%87%B0.png', bn:'神炎之翼', gif:'%E5%A4%9A%E7%81%AB%E7%90%83%E5%B0%84%E7%B7%9A.gif', sfx:[['sfx-explode',0.85],['sfx-burst',0.7]], tint:'rgba(255,80,20,0.22)', dur:2470 , pos:'25%' , eff2:{t:'phoenix',v:0}, tr:{t:'streakbonus',v:3,m:50} },
  { n:'操偶師', cls:'shd', img:'%E6%93%8D%E5%81%B6%E5%B8%AB.png', bn:'魁儡城牆', gif:'%E9%91%BD%E7%9F%B3.gif', sfx:[['sfx-powerup',0.85]], tint:'rgba(180,200,255,0.25)', dur:2400 , pos:'25%' , eff2:{t:'shield',v:2}, tr:{t:'hintclear',v:1} },
  { n:'菇女', cls:'heal', img:'%E8%8F%87%E5%A5%B3.png', bn:'天女散花菇', gif:'%E5%BD%A9%E8%89%B2%E6%98%9F%E6%98%9F.gif', sfx:[['sfx-heal',0.85]], tint:'rgba(255,153,204,0.22)', dur:2400 , pos:'25%' , eff2:{t:'heal20dmgup3',v:0}, tr:{t:'healoncorrect',v:5,p:50} },   /* ★v1.78.0老師需求「重新設計15關卡有幫助的第二效果」原 secondchance(v50)改派 healoncorrect(菇女治療型,主題契合) */
  { n:'小丑', cls:'ctrl', img:'%E5%B0%8F%E4%B8%91.png', bn:'致命笑氣罐', gif:'%E7%85%99%E9%9C%A7%E7%88%86%E9%96%8B.gif', sfx:[['sfx-explode',1],['sfx-burst',0.7]], tint:'rgba(170,68,255,0.22)', dur:2400 , pos:'25%' , eff2:{t:'drain',v:2}, tr:{t:'chargeoncorrect',v:1,p:50} },
  { n:'美人魚‧角角', cls:'atk', img:'%E7%BE%8E%E4%BA%BA%E9%AD%9A_%E8%A7%92%E8%A7%92.png', bn:'百萬水箭共鳴曲', gif:'%E8%90%AC%E9%8F%A1%E6%98%A0%E8%99%9B%E7%8D%84.gif', sfx:[['sfx-heal',0.7]], tint:'rgba(60,170,255,0.22)', dur:2600 , pos:'15%' , eff2:{t:'immune',v:0}, tr:{t:'timeoncorrect',v:5,p:50} },
  { n:'火爆女', cls:'atk', img:'%E7%81%AB%E7%88%86%E5%A5%B3%E5%AD%A9.png', bn:'三刀射擊', gif:'%E4%B8%89%E9%81%93%E5%9C%B0%E8%A3%82.gif', sfx:[['sfx-sword',1],['sfx-crit',0.7]], tint:'rgba(255,80,40,0.22)', dur:840 , pos:'20%' , eff2:{t:'truedmg',v:20}, tr:{t:'reactclear',v:1,p:50} },   /* ★v1.78.0老師需求「重新設計15關卡有幫助的第二效果」原 streakbonus(v1,m3)改派 reactclear */
  { n:'幽幽', cls:'atk', img:'%E5%B9%BD%E5%B9%BD.png', bn:'惡夢遊魂', gif:'%E6%AD%BB%E4%BA%A1%E5%AE%A3%E5%91%8A.gif', sfx:[['sfx-youyou-burst',1]], tint:'rgba(120,60,180,0.24)' , pos:'40%' , eff2:{t:'noatk2lifesteal',v:0}, tr:{t:'scoreboost',v:50} },
  { n:'網路駭客', cls:'ctrl', img:'%E7%B6%B2%E8%B7%AF%E9%A7%AD%E5%AE%A2.png', bn:'超極密檔案GET!', gif:'%E9%A7%AD%E5%AE%A2%E7%A8%8B%E5%BC%8F%E7%A2%BC.gif', sfx:[['sfx-burst',1],['sfx-crit',0.8],['sfx-heal',0.6]], tint:'rgba(60,220,120,0.20)' , pos:'15%' , eff2:{t:'thorn',v:0}, tr:{t:'mazephase',v:1} },   /* ★v1.78.0老師需求「重新設計15關卡有幫助的第二效果」原 headstart(v5)改派 mazetrap ｜ ★v1.88.0老師自行設計:改派 mazephase(破解穿牆,整場限1次可穿越迷宮牆壁) */
  { n:'風術士', cls:'heal', img:'%E9%A2%A8%E8%A1%93%E5%A3%AB.png', bn:'風之脈動', gif:'', sfx:[] , pos:'10%' , eff2:{t:'dodge2heal10',v:0}, tr:{t:'m3healoncombo',v:50,m:2} },   /* ★v1.78.0老師需求「重新設計15關卡有幫助的第二效果」原 timebonus(v6)改派 m3merge ｜ ★v1.88.0老師自行設計:改派 m3healoncombo(元素治癒,每組消除50%機率回復消除顆數×2點HP) */
  { n:'我的豚豚', cls:'atk', img:'%E6%88%91%E7%9A%84%E8%B1%9A%E8%B1%9A.png', bn:'超可愛暴擊', gif:'%E6%9A%88%E7%9C%A9.gif', sfx:[['sfx-crit',1],['sfx-punch',0.9],['sfx-cantmove',0.85]], tint:'rgba(120,200,255,0.18)' , pos:'25%' , eff2:{t:'shield',v:2}, tr:{t:'healoncorrect',v:5,p:50} },   /* ★v1.78.0老師需求「重新設計15關卡有幫助的第二效果」原 mistakeshield(v50)改派 healoncorrect */
  { n:'雅典娜', cls:'heal', img:'%E9%9B%85%E5%85%B8%E5%A8%9C.png', bn:'戰爭女神的權威', gif:'%E6%8C%81%E7%BA%8C%E7%A5%9E%E8%81%96%E5%85%89%E8%8A%92.gif', sfx:[['sfx-athena-burst',1]], tint:'rgba(255,216,102,0.20)' , pos:'18%' , eff2:{t:'dmgimmune3',v:0}, tr:{t:'timeoncorrect',v:5,p:50} },
  { n:'阿蘇火山龍王', cls:'atk', img:'%E9%98%BF%E8%98%87%E7%81%AB%E5%B1%B1%E9%BE%8D%E7%8E%8B.png', bn:'超光速衝擊波', gif:'%E8%BC%BB%E5%B0%84%E6%A0%B8%E7%A0%B2.gif', sfx:[['sfx-aso-burst',1]], tint:'rgba(255,90,40,0.22)' , pos:'15%' , eff2:{t:'selfcost1030',v:0}, tr:{t:'timeoncorrect',v:5,p:50} },
  { n:'死神', cls:'atk', img:'%E6%AD%BB%E7%A5%9E.png', bn:'死亡審判', gif:'%E6%AD%BB%E7%A5%9E%E4%B9%8B%E9%90%AE.gif', sfx:[['sfx-ko',1],['sfx-sword',0.85]], tint:'rgba(180,0,40,0.22)' , pos:'25%' , eff2:{t:'executelow15',v:0}, tr:{t:'reactslowstart',v:10,m:50} },   /* ★v1.78.0老師需求「重新設計15關卡有幫助的第二效果」原 mistakeshield(v60)改派 reactclear(死神精準審判,主題契合) ｜ ★v1.88.0老師自行設計:改派 reactslowstart(死亡凝視,回合開始前10秒目標掉落變慢) */
  { n:'地獄將軍', cls:'atk', img:'%E5%9C%B0%E7%8D%84%E5%B0%87%E8%BB%8D.png', bn:'死亡怒火', gif:'%E7%88%86%E7%82%B8%E7%85%99%E9%9C%A72.gif', sfx:[], tint:'rgba(170,0,0,0.20)', dur:2900 , pos:'25%' , eff2:{t:'regen5x6',v:0}, tr:{t:'healoncorrect',v:5,p:50} },
  { n:'魔界花使‧朱玥', cls:'heal', img:'%E9%AD%94%E7%95%8C%E8%8A%B1%E4%BD%BF_%E6%9C%B1%E7%8E%A5.png', bn:'百花盛開', gif:'%E8%8A%B1%E8%8D%89%E6%90%96%E6%9B%B3.gif', sfx:[['sfx-heal',0.85]], tint:'rgba(136,221,102,0.22)', dur:2400 , pos:'15%' , eff2:{t:'regenpoison3x5',v:0}, tr:{t:'m3merge',v:1} },   /* ★v1.78.0老師需求「重新設計15關卡有幫助的第二效果」原 scoreboost(v20)改派 m3merge,湊滿4位 */
  { n:'小鬼貓與兔', cls:'atk', img:'%E5%B0%8F%E9%AC%BC%E8%B2%93%E5%85%94.png', bn:'貓兔齊抓咬', gif:'%E5%88%80%E5%85%89.gif', sfx:[['sfx-sword',1],['sfx-crit',0.7]], tint:'rgba(255,220,140,0.22)', dur:2400 , pos:'40%' , eff2:{t:'poison5x5',v:0}, tr:{t:'reactclear',v:1,p:50} },   /* ★v1.78.0老師需求「重新設計15關卡有幫助的第二效果」原 scoreboost(v30)改派 reactclear,湊滿4位 */
  { n:'法老王', cls:'atk', img:'%E6%B3%95%E8%80%81%E7%8E%8BBOSS.png', bn:'太陽神的審判', gif:'%E5%A4%AA%E9%99%BD%E7%81%AB%E7%90%83.gif', sfx:[['sfx-pharaoh-burst',1]], tint:'rgba(255,204,68,0.20)' , full:true , eff2:{t:'siphon15',v:0}, tr:{t:'chargeoncorrect',v:1,p:50} },
  { n:'埃及豔后', cls:'ctrl', img:'%E5%9F%83%E5%8F%8A%E8%B1%94%E5%90%8E.png', bn:'尼羅河的詛咒', gif:'%E6%B7%B1%E6%B5%B7%E5%A4%A7%E6%BC%A9%E6%B8%A6.gif', sfx:[['sfx-cleopatra-burst',1]], tint:'rgba(60,110,170,0.20)' , full:true , eff2:{t:'confuse',v:3}, tr:{t:'headstart',v:2} },
  { n:'牡羊星神', cls:'atk', img:'%E7%89%A1%E7%BE%8A%E6%98%9F%E7%A5%9E_%E5%A0%B4%E6%99%AF.jpg', bn:'牡羊終焉斬', gif:'%E5%A4%9A%E7%81%AB%E7%90%83%E5%B0%84%E7%B7%9A.gif', sfx:[['sfx-burst',1],['sfx-powerup',0.7]], tint:'rgba(255,110,40,0.22)', dur:2400 , pos:'20%' , eff2:{t:'breakdef3',v:0}, tr:{t:'reactclear',v:1,p:100} },
  { n:'金牛星神', cls:'shd', img:'%E9%87%91%E7%89%9B%E6%98%9F%E7%A5%9E_%E5%A0%B4%E6%99%AF.jpg', bn:'大地審判', gif:'%E9%BE%8D%E6%8D%B2%E9%A2%A8.gif', sfx:[['sfx-burst',1],['sfx-powerup',0.7]], tint:'rgba(210,170,90,0.22)', dur:2400 , pos:'20%' , eff2:{t:'immune',v:0}, tr:{t:'mistakeshield',v:50} },
  { n:'雙子星神', cls:'ctrl', img:'%E9%9B%99%E5%AD%90%E6%98%9F%E7%A5%9E_%E5%A0%B4%E6%99%AF.jpg', bn:'星命輪迴', gif:'%E6%B7%B1%E6%B5%B7%E5%A4%A7%E6%BC%A9%E6%B8%A6.gif', sfx:[['sfx-burst',1],['sfx-powerup',0.7]], tint:'rgba(153,102,255,0.22)', dur:2400 , pos:'20%' , eff2:{t:'pausepick5',v:0}, tr:{t:'twinbonus',v:1} },
  { n:'巨蟹星神', cls:'heal', img:'%E5%B7%A8%E8%9F%B9%E6%98%9F%E7%A5%9E_%E5%A0%B4%E6%99%AF.jpg', bn:'深海母巢', gif:'%E6%B7%B1%E6%B5%B7%E5%A4%A7%E6%BC%A9%E6%B8%A6.gif', sfx:[['sfx-burst',1],['sfx-powerup',0.7]], tint:'rgba(80,180,255,0.22)', dur:2400 , pos:'20%' , eff2:{t:'heal10dr3',v:10}, tr:{t:'earsolfa',v:1} },
  { n:'獅子星神', cls:'atk', img:'%E7%8D%85%E5%AD%90%E6%98%9F%E7%A5%9E_%E5%A0%B4%E6%99%AF.jpg', bn:'太陽王座', gif:'%E5%A4%AA%E9%99%BD%E7%81%AB%E7%90%83.gif', sfx:[['sfx-burst',1],['sfx-powerup',0.7]], tint:'rgba(255,216,102,0.20)', dur:2400 , pos:'20%' , eff2:{t:'multihit',v:0}, tr:{t:'m3merge',v:1} },
  { n:'處女星神', cls:'heal', img:'%E8%99%95%E5%A5%B3%E6%98%9F%E7%A5%9E_%E5%A0%B4%E6%99%AF.jpg', bn:'處女豐穰頌', gif:'%E8%8C%B6%E8%91%89%E9%A3%9B%E8%88%9E.gif', sfx:[['sfx-burst',1],['sfx-powerup',0.7]], tint:'rgba(180,255,200,0.20)', dur:2400 , pos:'20%' , eff2:{t:'cleanseheal15',v:15}, tr:{t:'orderends',v:1} },
  { n:'天秤星神', cls:'ctrl', img:'%E5%A4%A9%E7%A7%A4%E6%98%9F%E7%A5%9E_%E5%A0%B4%E6%99%AF.jpg', bn:'至公審判', gif:'%E9%BE%8D%E6%8D%B2%E9%A2%A8.gif', sfx:[['sfx-burst',1],['sfx-powerup',0.7]], tint:'rgba(255,220,140,0.22)', dur:2400 , pos:'20%' , eff2:{t:'averagehp',v:0}, tr:{t:'hintclear',v:1} },
  { n:'天蠍星神', cls:'atk', img:'%E5%A4%A9%E8%A0%8D%E6%98%9F%E7%A5%9E_%E5%A0%B4%E6%99%AF.jpg', bn:'星蠍絕殺', gif:'%E6%B7%B1%E6%B5%B7%E5%A4%A7%E6%BC%A9%E6%B8%A6.gif', sfx:[['sfx-burst',1],['sfx-powerup',0.7]], tint:'rgba(120,0,40,0.25)', dur:2400 , pos:'20%' , eff2:{t:'poison5x6',v:6}, tr:{t:'trapimmune',v:40} },
  { n:'射手星神', cls:'atk', img:'%E5%B0%84%E6%89%8B%E6%98%9F%E7%A5%9E_%E5%A0%B4%E6%99%AF.jpg', bn:'天穹裂空・萬矢歸墟', gif:'%E5%A4%9A%E7%81%AB%E7%90%83%E5%B0%84%E7%B7%9A.gif', sfx:[['sfx-burst',1],['sfx-powerup',0.7]], tint:'rgba(255,150,60,0.16)', dur:2400 , pos:'20%' , eff2:{t:'critboost3',v:0}, tr:{t:'mapclear5',v:5} },
  { n:'摩羯星神', cls:'shd', img:'%E6%91%A9%E7%BE%AF%E6%98%9F%E7%A5%9E_%E5%A0%B4%E6%99%AF.jpg', bn:'千仞崩岩', gif:'%E9%BE%8D%E6%8D%B2%E9%A2%A8.gif', sfx:[['sfx-burst',1],['sfx-powerup',0.7]], tint:'rgba(180,180,220,0.22)', dur:2400 , pos:'20%' , eff2:{t:'thorn',v:0}, tr:{t:'streakbonus',v:3,m:25} },
  { n:'水瓶星神', cls:'ctrl', img:'%E6%B0%B4%E7%93%B6%E6%98%9F%E7%A5%9E_%E5%A0%B4%E6%99%AF.jpg', bn:'星海覆滅・時代革新', gif:'%E6%B7%B1%E6%B5%B7%E5%A4%A7%E6%BC%A9%E6%B8%A6.gif', sfx:[['sfx-burst',1],['sfx-powerup',0.7]], tint:'rgba(125,249,255,0.18)', dur:2400 , pos:'20%' , eff2:{t:'noheal2',v:0}, tr:{t:'weakenoncorrect',v:3,p:50} },
  { n:'雙魚星神', cls:'ctrl', img:'%E9%9B%99%E9%AD%9A%E6%98%9F%E7%A5%9E_%E5%A0%B4%E6%99%AF.jpg', bn:'雙生幻滅・鏡海沉淪', gif:'%E6%B7%B1%E6%B5%B7%E5%A4%A7%E6%BC%A9%E6%B8%A6.gif', sfx:[['sfx-burst',1],['sfx-powerup',0.7]], tint:'rgba(170,220,255,0.18)', dur:2400 , pos:'20%' , eff2:{t:'halfreflect3',v:0}, tr:{t:'illusiononcorrect',v:1,p:35} },
  /* ★ v1.407.0(老師 2026-10-24「甲」:照設計書做)— 主程式《繪卷新章》七位新 SSR 收錄(76→83 隻);
     設計書 Project Knowledge claude/繪卷新章SSR_小遊戲天賦技能設計書.md。每人 1 種全新天賦 tr + 1 種全新爆發第二效果 eff2,
     與冒險模式同一個招牌概念;立繪=主程式 repo 根目錄「<名>.webp」(唐三藏/豬八戒/沙悟淨隨冒險包 v5.295.0 一起上傳),爆發 GIF 全部沿用小遊戲已在用的檔(零上傳)。 */
  { n:'楊戩', cls:'atk', img:'%E6%A5%8A%E6%88%A9.webp', bn:'劈山救母・開天神斧', gif:'%E5%A4%A9%E9%9B%B7.gif', sfx:[['sfx-burst',1],['sfx-crit',0.8]], tint:'rgba(255,242,168,0.22)', dur:2400 , pos:'20%' , eff2:{t:'negateburst',v:0}, tr:{t:'eyeflash',v:3,m:600} },
  { n:'劉備', cls:'heal', img:'%E5%8A%89%E5%82%99.webp', bn:'桃園結義・三英同心', gif:'%E8%8A%B1%E8%8D%89%E6%90%96%E6%9B%B3.gif', sfx:[['sfx-burst',1],['sfx-powerup',0.7]], tint:'rgba(255,170,200,0.22)', dur:2400 , pos:'20%' , eff2:{t:'overhealshield',v:30}, tr:{t:'comfortmiss',v:2,m:3} },
  { n:'張飛', cls:'atk', img:'%E5%BC%B5%E9%A3%9B.webp', bn:'喝斷長坂橋', gif:'%E4%B8%89%E9%81%93%E5%9C%B0%E8%A3%82.gif', sfx:[['sfx-explode',1],['sfx-burst',0.8]], tint:'rgba(170,40,30,0.24)', dur:2400 , pos:'20%' , eff2:{t:'multiblock',v:40}, tr:{t:'timeoutguard',v:2,m:5} },
  { n:'趙雲', cls:'atk', img:'%E8%B6%99%E9%9B%B2.webp', bn:'單騎救主・長坂龍吟', gif:'%E5%8A%8D%E7%A5%9E%E9%80%A3%E6%96%AC.gif', sfx:[['sfx-sword',1],['sfx-crit',0.8]], tint:'rgba(220,235,255,0.22)', dur:2400 , pos:'20%' , eff2:{t:'rescuedash',v:25}, tr:{t:'streakautoclear',v:7} },
  { n:'唐三藏', cls:'heal', img:'%E5%94%90%E4%B8%89%E8%97%8F.webp', bn:'西天取經・萬佛朝宗', gif:'%E6%8C%81%E7%BA%8C%E7%A5%9E%E8%81%96%E5%85%89%E8%8A%92.gif', sfx:[['sfx-burst',1],['sfx-powerup',0.7]], tint:'rgba(255,224,120,0.22)', dur:2400 , pos:'20%' , eff2:{t:'tightband',v:6}, tr:{t:'calmtime',v:15} },
  { n:'豬八戒', cls:'shd', img:'%E8%B1%AC%E5%85%AB%E6%88%92.webp', bn:'天蓬元帥・銀河翻浪', gif:'%E6%B0%B4%E9%BE%8D%E6%94%BB%E6%93%8A.gif', sfx:[['sfx-burst',1],['sfx-powerup',0.7]], tint:'rgba(255,170,200,0.20)', dur:2400 , pos:'20%' , eff2:{t:'bellyslam',v:12}, tr:{t:'buns',v:35,m:2} },
  { n:'沙悟淨', cls:'ctrl', img:'%E6%B2%99%E6%82%9F%E6%B7%A8.webp', bn:'流沙河・降妖九珠', gif:'%E6%B7%B1%E6%B5%B7%E5%A4%A7%E6%BC%A9%E6%B8%A6.gif', sfx:[['sfx-burst',1],['sfx-powerup',0.7]], tint:'rgba(180,150,80,0.22)', dur:2400 , pos:'20%' , eff2:{t:'cleanseconvert',v:10}, tr:{t:'debuffcarry',v:50,m:4} }
].concat(window.MG_SEVEN);

/* ══════════════════════════════════════════════════════════════════════════
 * ★ v1.45.0(2026-09-14・老師需求「英雄選擇頁追加『本關推薦』排序」)— 關卡 ↔ 能力適配表
 *
 * 【怎麼用】minigame_index.html 的 mgRecScore(hero, gameId) 讀這張表算分:
 *     主場天賦 100 / 副場天賦 50 / 該關吃得到的第二效果 30 / 職能相符 10
 *   ⚠ 刻意讓**全部 76 隻**一起吃這張表,不是只推十二星神 —— 否則選角頁會變成
 *     「新英雄置頂」的廣告牆,舊英雄永遠被壓在下面。
 *
 * 【欄位】
 *   tr    : 該關「主場」天賦(100 分),通常是只對這個引擎生效的關卡專屬天賦
 *   tr2   : 該關「副場」天賦(50 分),對這關有幫助但不是專屬
 *   eff2  : 該關吃得到的爆發第二效果(30 分)
 *   why   : 推薦理由短語(顯示在卡片右上角徽章,務必短,iPad 上一行放得下)
 * ⚠ 沒列到的關卡=不推薦任何人(選角頁的「本關推薦」分類會顯示「這一關沒有特別推薦的英雄」)。
 * ══════════════════════════════════════════════════════════════════════════ */
window.MG_REC = {
  coinrush:      { tr:['reactclear','streakautoclear'], tr2:['speedstrike','reactdodgeonmiss','timebonus'], eff2:['multihit','critboost3','truedmg'],           why:'算數關開場清錯誤答案' },
  maze:          { tr:['mazetrap','trapimmune','mazephase','eyeflash'], tr2:['hintclear'],                  eff2:['dmgimmune3','shield','heal10dr3'],            why:'迷宮陷阱剋星' },
  scale:         { tr:['m3merge','m3healoncombo','buns'], tr2:['streakbonus'],                          eff2:['multihit','heal','shield'],                   why:'消消樂連鎖加成' },
  map:           { tr:['mapclear5'],         tr2:['hintclear','hintonce2'],                      eff2:['seal','noheal2'],                             why:'地圖開場點亮地名' },
  music:         { tr:['earsolfa','calmtime'], tr2:['hintclear','timebonus'],                      eff2:['heal10dr3','dmgimmune3'],                     why:'聽音直接看唱名' },
  teaorder:      { tr:['orderends','debuffcarry'], tr2:['hintonce2','timebonus'],                      eff2:['cleanseheal15','shield'],                     why:'排排站頭尾先定位' },
  proverb_match: { tr:['twinbonus'],         tr2:['streakbonus','timebonus'],                    eff2:['pausepick5','charge'],                        why:'翻牌配對加成' },
  species:       { tr:['hintclear','autoclear'], tr2:['hintonce2','illusiononcorrect'],          eff2:['averagehp','seal'],                           why:'三選一自動排除錯項' },
  rock:          { tr:['streakbonus'],       tr2:['scoreboost','mistakeshield'],                 eff2:['thorn','dmgimmune3','immune'],                why:'連對加成最吃香' },
  heat:          { tr:['mistakeshield'],     tr2:['healoncorrect','passiveheal'],                eff2:['immune','shield','dmgimmune3'],               why:'答錯傷害減半' },
  recycle:       { tr:['weakenoncorrect'],   tr2:['dmgoncorrect','chargeoncorrect'],             eff2:['noheal2','weaken3','seal'],                   why:'答對就削弱對手' },
  history:       { tr:['illusiononcorrect','timeoutguard'], tr2:['hintclear','stealbuffoncorrect'],             eff2:['halfreflect3','confuse'],                     why:'答對機率閃避攻擊' },
  weather:       { tr:['hintclear'],         tr2:['timeoncorrect','autoclear'],                  eff2:['averagehp','heal'],                           why:'選擇題自動排除錯項' },
  proverb:       { tr:['hintonce2','comfortmiss'], tr2:['hintclear','streakbonus'],                    eff2:['charge','heal'],                              why:'首題直接排除兩個錯項' },
  animal:        { tr:['mistakeshield'],     tr2:['hintclear','healoncorrect'],                  eff2:['shield','heal','immune'],                     why:'二分法答錯不怕' }
};
/* ★ v1.33.0(老師需求「讓64張SSR的額外技能效果都不一樣,根據他們原本大對抗中的爆發技能設計」)—
   4 型的「第二效果」不再是全 cls 共用同一組,改成逐英雄的 eff2 資料(見 MG_HEROES 每筆的 eff2:{t,v}),
   依照每隻英雄在大對抗裡真正的爆發技能特色設計(例如呂布 8 連擊出血→bleed、操偶師傀儡城牆→shield、
   武器精靈回能量→charge、姜子牙封印技能天賦爆發→drain、酒吞童子回自身HP→heal…),64 隻各自不同。
   下面 MG_BURST_DEF 只保留「基礎效果」(4 型共用的主要動作:回復+30/護盾×3/攻擊直接傷害/控場暫停10秒),
   第二效果文字由 mgEff2Text(h,isNpc) 依 eff2 動態產生,顯示時基礎+第二效果文字接在一起。
   eff2 六種類型:heal(自己出手回血)/dmgred(受傷減半)/bleed(對手易傷)/drain(對手爆發條倒退)/
   shield(護盾格數+N)/charge(自己爆發條立刻前進N格)。實作在 mgBattleBurst/mgBattleNpcBurst/mgBattleHit。 */
window.MG_BURST_DEF = {
  heal: { icon:'💚', name:{ s:'回復型', f:'回復型', en:'Healer' }, gif:'%E6%8C%81%E7%BA%8C%E7%A5%9E%E8%81%96%E5%85%89%E8%8A%92.gif', tint:'rgba(120,255,160,0.22)',
          p:{ s:'自己的血補回 30!', f:'使自己的 HP 恢復 30', en:'Restore 30 of your own HP' },
          npc:{ s:'對手把血補回 30', f:'對手 HP 恢復 30', en:'Opponent restores 30 HP' } },
  shd:  { icon:'🛡', name:{ s:'護盾型', f:'護盾型', en:'Guardian' }, gif:'%E9%87%91%E8%89%B2%E5%85%89%E5%9C%88.gif', tint:'rgba(120,200,255,0.22)',
          p:{ s:'接下來答錯 3 次都不會扣血!', f:'使自己免疫接下來 3 次答錯的傷害', en:'Block your next 3 wrong answers' },
          npc:{ s:'對手接下來 3 次不會被你打到', f:'對手免疫你接下來 3 次答對的傷害', en:"Opponent blocks your next 3 hits" } },
  atk:  { icon:'⚔', name:{ s:'攻擊型', f:'攻擊型', en:'Attacker' }, gif:'%E5%88%80%E5%85%89.gif', tint:'rgba(255,120,80,0.22)',
          p:{ s:'把 3 個錯的答案打掉,還直接扣對手 20 滴血!', f:'立即刪除 3 個錯誤答案,並直接對對手造成 20 點傷害', en:'Instantly remove 3 wrong answers and deal 20 direct damage' },   /* ★ v1.68.0(老師裁定)— 10→20,與 NPC 對稱;舊文案備查:「把 3 個錯的答案打掉,還直接扣對手 10 滴血!」/「立即刪除 3 個錯誤答案,並直接對對手造成 10 點傷害」/'Instantly remove 3 wrong answers and deal 10 direct damage' */
          npc:{ s:'對手直接打你 20 滴血!', f:'對手立即對你造成 20 點傷害', en:'Opponent deals 20 direct damage' } },
  ctrl: { icon:'⏳', name:{ s:'控場型', f:'控場型', en:'Controller' }, gif:'%E9%BE%8D%E6%8D%B2%E9%A2%A8.gif', tint:'rgba(200,160,255,0.22)',
          p:{ s:'倒數停 10 秒!', f:'使闖關計時器暫停 10 秒', en:'Pause the timer for 10 seconds' },
          npc:{ s:'對手偷走你 10 秒', f:'對手使你的倒數減少 10 秒', en:'Opponent steals 10 seconds from your timer' } }
};
