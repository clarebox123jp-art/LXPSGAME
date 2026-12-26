/*
 * burst_voice_db.js — 爆發語音＋字幕資料表(★ v5.745.0 暫定・老師 12-11「爆發影片加語音、語音出現時影片下方顯示台詞;
 *   有日文就日文大字、中文翻譯在第二行」「所有語音都這樣做」「聲音設定可以開關語音」)
 *
 * 【一位英雄一筆】 '英雄名(=_BURST_VIDEO_DB 的鍵)': { 欄位: { file, ja, zh } }
 *   burst  = 原版爆發影片(_BURST_VIDEO_DB[名].url)播放時的語音
 *   skill  = 特定技能影片(_SKILL_VIDEO_DB[名].url,如魔劍姬「神魔滅斬」)播放時的語音
 *   alt    = 異性版影片(_BURST_VIDEO_DB[名].altUrl)播放時的語音(異性皮膚用異性聲音;沒填 ⇒ 異性版不出聲、不出字幕)
 *   skins  = { 皮膚id: {file,ja,zh} } 皮膚專屬影片(skinUrls)的語音;沒填該皮膚 ⇒ 沿用 burst
 *   file   = 語音檔(voice/burst/ 底下,mp3 24kHz 64k,長度 ≤ 3 秒)
 *   ja     = 日文台詞(說日文的英雄才填;有填 ⇒ 字幕第一行日文大字、第二行中文翻譯)
 *   zh     = 中文台詞/翻譯(只有 zh ⇒ 字幕只有一行中文大字)
 *   ja、zh 都空 ⇒ 只播聲音不出字幕(例如只有叫聲的角色)
 * 播放程式在 game_battle.js 的 window._lxpsBvVoice(爆發影片 _playBurstVideo、圖鑑欣賞 _codexPlayHeroAnim 共用);
 * 本檔只放資料,新增英雄語音 = 加一筆＋放 mp3,不用改程式。
 */
window._BURST_VOICE_DB = {
  /* ★ 12-24 聖誕快遞員：英文語音(老師指定)；ja 欄＝第一行大字，這裡放英文，第二行中文翻譯 */
  "聖誕快遞員": { burst:{ file:'voice/burst/xmasboy.mp3', ja:"Ho ho ho! Special delivery! Merry Christmas!", zh:"呵呵呵！特快禮物送到！聖誕快樂！" } },
  /* ★ 12-22 蕾歐娜(Codex 交件)：lead = 語音比影片先開始幾毫秒(影片延後起播，靜音/關語音時不延後)；
       at = 影片開始後第幾毫秒補播的音效(片內金幣聲，跟音效音量走，關語音也照播) */
  "大小姐·蕾歐娜": { burst:{ file:'voice/burst/leona.mp3', ja:"全部、買い占めますわ！　おーっほっほっほっほっ！", zh:"全部都買下來！哦～呵呵呵呵！", lead:367, at:[['sfx2/leona_burst.mp3',930]] } },
  "孫悟空": { burst:{ file:'voice/burst/wukong.mp3', ja:"", zh:"俺老孫來也！大鬧天宮！" } },
  "關羽": { burst:{ file:'voice/burst/guanyu.mp3', ja:"", zh:"斬！青龍偃月，武聖降臨！" } },
  "天照大神": { burst:{ file:'voice/burst/amaterasu.mp3', ja:"もう闇は怖くない――エイチュウ！", zh:"不用再怕黑暗了——永晝！" } },
  "藝天使．克雷爾": { burst:{ file:'voice/burst/ur1.mp3', ja:"描くよ！アマノイロドリ、ハカイとサイセイ！", zh:"我來畫！天界彩繪，毀滅與重生！" } },
  "魔劍姬‧伊莉雅": { burst:{ file:'voice/burst/ur2_v2.mp3', ja:"跪きなさい――マソンカクセイ！", zh:"跪下吧——魔尊覺醒！" }, skill:{ file:'voice/burst/iliya2_v2.mp3', ja:"シンマメツザン！", zh:"神魔滅斬！" } },   /* ★ 12-22 魔劍姬正式配音(Codex ILYA1222)：換新語音改檔名 _v2，避免同檔名吃到舊快取 */
  "主神奧汀": { burst:{ file:'voice/burst/ur3.mp3', ja:"我が後ろに立て――ラグナロク！", zh:"站到我身後——諸神的黃昏！" } },
  "究極神兵": { burst:{ file:'voice/burst/ur4.mp3', ja:"護りの決意――テンキュウレッコウ！", zh:"守護的決心——天穹裂光！" } },
  "月讀大神": { burst:{ file:'voice/burst/ur5.mp3', ja:"我が刃は外れぬ――トコヨ！", zh:"我的刀鋒從不落空——永夜！" } },
  "媽祖": { burst:{ file:'voice/burst/ur6.mp3', ja:"", zh:"別怕風浪！聖母護世！" } },
  "鄭成功": { burst:{ file:'voice/burst/ur7.mp3', ja:"", zh:"全軍出航！鹿耳門大捷！" } },
  "哪吒": { burst:{ file:'voice/burst/cn01.mp3', ja:"", zh:"風火輪，起！蓮華滅世！" } },
  "姜子牙": { burst:{ file:'voice/burst/cn02.mp3', ja:"", zh:"姜太公在此！封神台，眾神歸位！" } },
  "牛魔王": { burst:{ file:'voice/burst/cn03.mp3', ja:"", zh:"老牛來也！牛魔真火，焚天蹄！" } },
  "呂布": { burst:{ file:'voice/burst/cn04.mp3', ja:"", zh:"擋我者，敗！無雙，戟舞八方！" } },
  "蚩尤": { burst:{ file:'voice/burst/cn05.mp3', ja:"", zh:"我是戰爭本身！涿鹿風暴！" } },
  "諸葛亮": { burst:{ file:'voice/burst/cn06.mp3', ja:"", zh:"萬事俱備！借東風，火燒赤壁！" } },
  "楊戩": { burst:{ file:'voice/burst/cn07.mp3', ja:"", zh:"天眼之下，無所遁形！開天神斧！" } },
  "劉備": { burst:{ file:'voice/burst/cn08.mp3', ja:"", zh:"兄弟們！桃園結義，三英同心！" } },
  "張飛": { burst:{ file:'voice/burst/cn09.mp3', ja:"", zh:"燕人張翼德在此！喝斷長坂橋！" } },
  "趙雲": { burst:{ file:'voice/burst/cn10.mp3', ja:"", zh:"吾乃趙子龍！長坂龍吟！" } },
  "唐三藏": { burst:{ file:'voice/burst/cn11.mp3', ja:"", zh:"阿彌陀佛……萬佛朝宗。" } },
  "豬八戒": { burst:{ file:'voice/burst/cn12.mp3', ja:"", zh:"吃飽啦！天蓬元帥，銀河翻浪！" } },
  "沙悟淨": { burst:{ file:'voice/burst/cn13.mp3', ja:"", zh:"交給我吧！流沙河，降妖九珠！" } },
  "妲己": { burst:{ file:'voice/burst/cn14.mp3', ja:"", zh:"傾國傾城！九尾燎原！" } },
  "曹操": { burst:{ file:'voice/burst/cn15.mp3', ja:"", zh:"天下歸我！火燒烏巢！" } },
  // ★ v5.753.0 第 3 組日本 8 位(老師 12-12 試聽頁定案:爆發語音調整設定2.json)
  "大天狗": { burst:{ file:'voice/burst/jp01.mp3', ja:"魔を祓う――カムイ・フウリョウ！", zh:"驅除邪魔——神威風獵！" } },
  "玉藻前": { burst:{ file:'voice/burst/jp02m.mp3', ja:"ふふ、面白い――マガヨノジャミ！", zh:"呵呵，真有趣——禍世邪魅！" }, skins:{ tamamo_lv20:{ file:'voice/burst/jp02.mp3', ja:"ふふ、面白い――マガヨノジャミ！", zh:"呵呵，真有趣——禍世邪魅！" } } },   // ★ v5.775.0 原版影片是男生 ⇒ 男聲 jp02m(Algieba);LV20 造型影片是女生 ⇒ 沿用女聲 jp02(老師 12-12「玉藻前有分男生圖和女生圖,要兩個語音」)
  "酒吞童子": { burst:{ file:'voice/burst/jp03.mp3', ja:"さあ、宴だ！キオウシュエン！", zh:"來吧，開宴啦！鬼王酒宴！" } },
  "巫女": { burst:{ file:'voice/burst/jp04.mp3', ja:"神様、お守りください――カグラマイ！", zh:"神明啊，請保佑——神樂舞！" } },
  "阿蘇火山龍王": { burst:{ file:'voice/burst/jp05.mp3', ja:"燃え尽きろ！チョウコウソクショウゲキハ！", zh:"燃燒殆盡吧！超光速衝擊波！" } },
  "暗魔將·血": { burst:{ file:'voice/burst/jp06.mp3', ja:"流れ尽きよ――ケッケン・バクハ！", zh:"流盡最後一滴血吧——血劍·爆破！" } },
  "陰陽師": { burst:{ file:'voice/burst/jp07.mp3', ja:"天地に霊あり――シセイジュウ、コウリン！", zh:"天地有靈——四聖降臨！" } },
  "武士": { burst:{ file:'voice/burst/jp08.mp3', ja:"心、静かに――シンキジンメツ！", zh:"心，靜如止水——神鬼盡滅！" } },
  // ★ v5.766.0 第 4 組台灣部族傳說勇士 6 位(老師 12-12 試聽頁定案,說國語 ⇒ 只填 zh)
  "射日勇士・瓦旦": { burst:{ file:'voice/burst/tw01.mp3', ja:"", zh:"為了下一代！射日，一箭化月！" } },
  "玉山取火獵人・比勇": { burst:{ file:'voice/burst/tw02.mp3', ja:"", zh:"火在，家就在！聖火回家！" } },
  "海岸守護勇士・馬耀": { burst:{ file:'voice/burst/tw03.mp3', ja:"", zh:"一群人跑得遠！全部落出擊！" } },
  "五年祭刺球手・拉瓦斯": { burst:{ file:'voice/burst/tw04.mp3', ja:"", zh:"看準了！福球高飛！" } },
  "鬼湖百合公主・巴冷": { burst:{ file:'voice/burst/tw05.mp3', ja:"", zh:"我會守護大家！鬼湖婚約！" } },
  "拼板舟飛魚勇士・希瑪拉歐": { burst:{ file:'voice/burst/tw06.mp3', ja:"", zh:"敬畏大海！飛魚神之約！" } },
  // ★ 第 5 組希臘/埃及/北歐 5 位(老師 12-13 試聽頁定案;說日文)
  "天神宙斯": { burst:{ file:'voice/burst/we01.mp3', ja:"天神の怒りを知れ――アマクダル・ライバツ！", zh:"感受天神之怒——天降雷罰！" } },
  "雅典娜": { burst:{ file:'voice/burst/we02.mp3', ja:"全軍、進め――センソウメガミノケンイ！", zh:"全軍，進攻——戰爭女神的權威！" } },
  "法老王": { burst:{ file:'voice/burst/we03.mp3', ja:"太陽は沈まぬ――タイヨウシンノシンパン！", zh:"太陽永不落下——太陽神的審判！" } },
  "埃及豔后": { burst:{ file:'voice/burst/we04.mp3', ja:"ひれ伏しなさい――ナイルノノロイ！", zh:"臣服於我吧——尼羅河的詛咒！" } },
  "維京海盜船長": { burst:{ file:'voice/burst/we05.mp3', ja:"逃がすな、撃て！カイゾクイノウ！", zh:"別讓他跑，開火！海盜威能！" } },
  // ★ 第 6 組校園 14 位(老師 12-13 試聽頁定案;說國語 ⇒ 只填 zh)。LV10 換性別造型的影片用另一個聲音(sc??x)
  "電腦老師": { burst:{ file:'voice/burst/sc01.mp3', ja:"", zh:"先重新開機吧！系統還原！" } },
  "電腦繪圖師": { burst:{ file:'voice/burst/sc02.mp3', ja:"", zh:"再加一層顏色！萬物創生！" }, skins:{ graphic_boy_lv10:{ file:'voice/burst/sc02x.mp3', ja:"", zh:"再加一層顏色！萬物創生！" } } },
  "程式設計師": { burst:{ file:'voice/burst/sc03.mp3', ja:"", zh:"找到你了！BUG 修復！" } },
  "弦樂團員": { burst:{ file:'voice/burst/sc04.mp3', ja:"", zh:"聽，靈魂的語言！流浪者之歌！" }, skins:{ strings_girl_lv10:{ file:'voice/burst/sc04x.mp3', ja:"", zh:"聽，靈魂的語言！流浪者之歌！" } } },
  "小劇團員": { burst:{ file:'voice/burst/sc05.mp3', ja:"", zh:"人生如戲！謝幕掌聲！" }, skins:{ drama_boy_lv10:{ file:'voice/burst/sc05x.mp3', ja:"", zh:"人生如戲！謝幕掌聲！" } } },
  "田徑隊員": { burst:{ file:'voice/burst/sc06.mp3', ja:"", zh:"比昨天更快！極速閃燃！" }, skins:{ track_boy_lv10:{ file:'voice/burst/sc06x.mp3', ja:"", zh:"比昨天更快！極速閃燃！" } } },
  "直笛團員": { burst:{ file:'voice/burst/sc07.mp3', ja:"", zh:"再來一次！天籟之音！" }, skins:{ recorder_boy_lv10:{ file:'voice/burst/sc07x.mp3', ja:"", zh:"再來一次！天籟之音！" } } },
  "籃球隊員": { burst:{ file:'voice/burst/sc08.mp3', ja:"", zh:"Team work！絕殺灌籃！" }, skins:{ basket_girl_lv10:{ file:'voice/burst/sc08x.mp3', ja:"", zh:"Team work！絕殺灌籃！" } } },
  "動物學家": { burst:{ file:'voice/burst/sc09.mp3', ja:"", zh:"哇，好稀有！動物大軍！" } },
  "幼兒園小孩": { burst:{ file:'voice/burst/sc10.mp3', ja:"", zh:"蓋一個超高的塔！夢境時光！" }, skins:{ kid_girl_lv10:{ file:'voice/burst/sc10x.mp3', ja:"", zh:"蓋一個超高的塔！夢境時光！" } } },
  "救醫馬": { burst:{ file:'voice/burst/sc11.mp3', ja:"", zh:"馬醫生來囉！救救昏倒夥！" } },
  "學霸(轉學生)": { burst:{ file:'voice/burst/sc12.mp3', ja:"", zh:"五分鐘前就解開了！壓力轉移！" } },
  "火爆女": { burst:{ file:'voice/burst/sc13.mp3', ja:"", zh:"再講我就爆炸了喔！三刀射擊！" } },
  "科展小組": { burst:{ file:'voice/burst/sc14.mp3', ja:"", zh:"真知力行！團隊合作獎！" } },
  /* ★ v5.893.0 第 8 組後 3 位＋第 9 組生活職人 10 位(原版＋異性版各自配音)：老師 12-26 試聽定案 */
  "吟遊詩人": { burst:{ file:'voice/burst/sr24.mp3', ja:"この歌を君に――ハテナキネムリ。", zh:"這首歌獻給你——無盡長眠。" } },
  "警長": { burst:{ file:'voice/burst/sr25.mp3', ja:"ルールは私が決める！セイギセイサイ！", zh:"規矩由我說了算！正義制裁！" } },
  "軍師": { burst:{ file:'voice/burst/sr26.mp3', ja:"", zh:"一切早已料到！逆轉神計！" } },
  "偵探": { burst:{ file:'voice/burst/cj01.mp3', ja:"", zh:"謎題解開了！犯人就是——你！" }, alt:{ file:'voice/burst/cj01x.mp3', ja:"", zh:"謎題解開了！犯人就是——你！" } },
  "偶像歌手": { burst:{ file:'voice/burst/cj02.mp3', ja:"", zh:"大家一起來！巔峰演唱會！" }, alt:{ file:'voice/burst/cj02x.mp3', ja:"", zh:"大家一起來！巔峰演唱會！" } },
  "主廚": { burst:{ file:'voice/burst/cj03.mp3', ja:"", zh:"先過我這口鍋！滿漢全席！" }, alt:{ file:'voice/burst/cj03x.mp3', ja:"", zh:"先過我這口鍋！滿漢全席！" } },
  "美容師": { burst:{ file:'voice/burst/cj04.mp3', ja:"", zh:"交給我！閃耀改造秀！" }, alt:{ file:'voice/burst/cj04x.mp3', ja:"", zh:"交給我！閃耀改造秀！" } },
  "漫畫家": { burst:{ file:'voice/burst/cj05.mp3', ja:"", zh:"定格！完結篇，跨頁大格！" }, alt:{ file:'voice/burst/cj05x.mp3', ja:"", zh:"定格！完結篇，跨頁大格！" } },
  "太空人": { burst:{ file:'voice/burst/cj06.mp3', ja:"", zh:"三、二、一！流星雨墜落！" }, alt:{ file:'voice/burst/cj06x.mp3', ja:"", zh:"三、二、一！流星雨墜落！" } },
  "點心師傅": { burst:{ file:'voice/burst/cj07.mp3', ja:"", zh:"吃塊點心吧！夢幻甜點塔！" }, alt:{ file:'voice/burst/cj07x.mp3', ja:"", zh:"吃塊點心吧！夢幻甜點塔！" } },
  "煉丹小藥童": { burst:{ file:'voice/burst/cj08.mp3', ja:"", zh:"火候剛好！神農百寶囊！" }, alt:{ file:'voice/burst/cj08x.mp3', ja:"", zh:"火候剛好！神農百寶囊！" } },
  "魔法少女": { burst:{ file:'voice/burst/cj09.mp3', ja:"星の名のもとに！キセキ・ホシアカリホウ！", zh:"以星光之名！奇蹟・星光砲！" }, alt:{ file:'voice/burst/cj09x.mp3', ja:"星の名のもとに！キセキ・ホシアカリホウ！", zh:"以星光之名！奇蹟・星光砲！" } },
  "鐵匠": { burst:{ file:'voice/burst/cj10.mp3', ja:"全力で打つ！ソウビハカイオウギ！", zh:"全力敲打！裝備破壞奧義！" }, alt:{ file:'voice/burst/cj10x.mp3', ja:"全力で打つ！ソウビハカイオウギ！", zh:"全力敲打！裝備破壞奧義！" } },
  /* ★ v5.895.0 第 7 組十二星神(原版＋異性版)＋第 8 組異世界職業 23 位：老師 12-26 試聽定案(吸血鬼原版女童重做後定案) */
  "牡羊星神": { burst:{ file:'voice/burst/zo01.mp3', ja:"先陣は俺だ！ボヨウシュウエンザン！", zh:"第一個衝的是我！牡羊終焉斬！" }, alt:{ file:'voice/burst/zo01x.mp3', ja:"先陣は俺だ！ボヨウシュウエンザン！", zh:"第一個衝的是我！牡羊終焉斬！" } },
  "金牛星神": { burst:{ file:'voice/burst/zo02.mp3', ja:"後ろは任せろ！ダイチノシンパン！", zh:"後面交給我！大地審判！" }, alt:{ file:'voice/burst/zo02x.mp3', ja:"後ろは任せろ！ダイチノシンパン！", zh:"後面交給我！大地審判！" } },
  "雙子星神": { burst:{ file:'voice/burst/zo03.mp3', ja:"もう一度、いくよ？ホシノサダメ・リンネ！", zh:"再來一次喔？星命輪迴！" }, alt:{ file:'voice/burst/zo03x.mp3', ja:"もう一度、いくよ？ホシノサダメ・リンネ！", zh:"再來一次喔？星命輪迴！" } },
  "巨蟹星神": { burst:{ file:'voice/burst/zo04.mp3', ja:"大丈夫、殻の中へ――シンカイボソウ！", zh:"別怕，躲進殼裡——深海母巢！" }, alt:{ file:'voice/burst/zo04x.mp3', ja:"大丈夫、殻の中へ――シンカイボソウ！", zh:"別怕，躲進殼裡——深海母巢！" } },
  "獅子星神": { burst:{ file:'voice/burst/zo05.mp3', ja:"我に続け！タイヨウオウザ！", zh:"跟著我！太陽王座！" }, alt:{ file:'voice/burst/zo05x.mp3', ja:"我に続け！タイヨウオウザ！", zh:"跟著我！太陽王座！" } },
  "處女星神": { burst:{ file:'voice/burst/zo06.mp3', ja:"無駄は許さない――オトメホウジョウショウ！", zh:"不准浪費——乙女豐穰頌！" }, alt:{ file:'voice/burst/zo06x.mp3', ja:"無駄は許さない――オトメホウジョウショウ！", zh:"不准浪費——乙女豐穰頌！" } },
  "天秤星神": { burst:{ file:'voice/burst/zo07.mp3', ja:"公平にいこう――コウセイナル・シンパン！", zh:"公平一點——至公審判！" }, alt:{ file:'voice/burst/zo07x.mp3', ja:"公平にいこう――コウセイナル・シンパン！", zh:"公平一點——至公審判！" } },
  "天蠍星神": { burst:{ file:'voice/burst/zo08.mp3', ja:"もう逃げられない――ホシサソリ・ゼッサツ！", zh:"你已經逃不掉了——星蠍絕殺！" }, alt:{ file:'voice/burst/zo08x.mp3', ja:"もう逃げられない――ホシサソリ・ゼッサツ！", zh:"你已經逃不掉了——星蠍絕殺！" } },
  "射手星神": { burst:{ file:'voice/burst/zo09.mp3', ja:"放てば戻らぬ！テンキュウレックウ！", zh:"箭一離弦就不回頭！天穹裂空！" }, alt:{ file:'voice/burst/zo09x.mp3', ja:"放てば戻らぬ！テンキュウレックウ！", zh:"箭一離弦就不回頭！天穹裂空！" } },
  "摩羯星神": { burst:{ file:'voice/burst/zo10.mp3', ja:"一歩ずつ、頂へ――センジンノ・クズレイワ！", zh:"一步一步登頂——千仞崩岩！" }, alt:{ file:'voice/burst/zo10x.mp3', ja:"一歩ずつ、頂へ――センジンノ・クズレイワ！", zh:"一步一步登頂——千仞崩岩！" } },
  "水瓶星神": { burst:{ file:'voice/burst/zo11.mp3', ja:"古い秩序は終わりだ！ジダイカクシン！", zh:"舊秩序結束了！時代革新！" }, alt:{ file:'voice/burst/zo11x.mp3', ja:"古い秩序は終わりだ！ジダイカクシン！", zh:"舊秩序結束了！時代革新！" } },
  "雙魚星神": { burst:{ file:'voice/burst/zo12.mp3', ja:"夢か、現か――カガミノウミ、チンリン。", zh:"是夢，還是現實——鏡海沉淪。" }, alt:{ file:'voice/burst/zo12x.mp3', ja:"夢か、現か――カガミノウミ、チンリン。", zh:"是夢，還是現實——鏡海沉淪。" } },
  "劍士": { burst:{ file:'voice/burst/sr01.mp3', ja:"前へ斬るのみ！ツルギノカミ、レンザン！", zh:"只管往前砍！劍神連斬！" } },
  "祭司": { burst:{ file:'voice/burst/sr02.mp3', ja:"命を守ります――キラメク・セイナルヒカリ！", zh:"我會守護生命——璀璨聖光！" } },
  "刺客": { burst:{ file:'voice/burst/sr03.mp3', ja:"失敗はない――シニガミノカマ！", zh:"沒有失敗——死神之鐮！" }, skins:{ rogue_lv20:{ file:'voice/burst/sr03s.mp3', ja:"失敗はない――シニガミノカマ！", zh:"沒有失敗——死神之鐮！" } } },
  "雷法師": { burst:{ file:'voice/burst/sr04.mp3', ja:"へへっ、遅いよ！イカヅチ・キョウシュウ！", zh:"嘿嘿，太慢了！怒雷狂襲！" } },
  "吸血鬼": { burst:{ file:'voice/burst/sr05.mp3', ja:"退屈ね――センケツケイヤク！", zh:"真無聊——鮮血契約！" }, skins:{ vampire_lv20:{ file:'voice/burst/sr05s.mp3', ja:"退屈ね――センケツケイヤク！", zh:"真無聊——鮮血契約！" } } },
  "占星師": { burst:{ file:'voice/burst/sr06.mp3', ja:"星が告げている――ホシゾラノシュクフク！", zh:"星星已經預示——星空祝福！" } },
  "暗法師": { burst:{ file:'voice/burst/sr07.mp3', ja:"すべて掌の上――ハメツノキンジュ！", zh:"一切盡在掌握——毀滅禁咒！" } },
  "火法師": { burst:{ file:'voice/burst/sr08.mp3', ja:"燃えろ！レツエンバクハツ！", zh:"燃燒吧！烈焰爆發！" } },
  "冰法師": { burst:{ file:'voice/burst/sr09.mp3', ja:"計算通り――ヒョウフウマツジツ！", zh:"正如計算——冰封末日！" } },
  "煉金術師": { burst:{ file:'voice/burst/sr10.mp3', ja:"さあ、錬成よ！シンリノモン！", zh:"來，開始煉成！真理之門！" } },
  "時空法師": { burst:{ file:'voice/burst/sr11.mp3', ja:"もう見た未来よ――ジカンアッシュク！", zh:"這是我早就看過的未來——時間壓縮！" } },
  "大力士": { burst:{ file:'voice/burst/sr12.mp3', ja:"負けた覚えはない！チキュウウワナゲ！", zh:"我不記得輸過！地球上投！" } },
  "學者": { burst:{ file:'voice/burst/sr13.mp3', ja:"失敗こそ最高の師！ゲンソノチエ！", zh:"失敗才是最好的老師！元素智慧！" } },
  "神射手": { burst:{ file:'voice/burst/sr14.mp3', ja:"狙って、放つ！リュウセイセンウ！", zh:"瞄準，放！流星箭雨！" } },
  "舞者": { burst:{ file:'voice/burst/sr15.mp3', ja:"さあ、踊りましょう！ゲキセンノマイ！", zh:"來，一起跳舞吧！激戰之舞！" } },
  "光法師": { burst:{ file:'voice/burst/sr16.mp3', ja:"光ある限り！シンパンノヒカリ！", zh:"只要有光！審判光束！" } },
  "聖騎士": { burst:{ file:'voice/burst/sr17.mp3', ja:"弱き者を守る！サイゴノセイデン！", zh:"守護弱小！最終殿堂！" } },
  "武鬥家": { burst:{ file:'voice/burst/sr18.mp3', ja:"拳で語る！メイキョウシスイ！", zh:"用拳頭說話！明鏡止水！" } },
  "守衛": { burst:{ file:'voice/burst/sr19.mp3', ja:"ここは通さん！サイゴノタテ！", zh:"休想通過！最後之盾！" } },
  "神偷": { burst:{ file:'voice/burst/sr20.mp3', ja:"いただきっ！ギゾクノヒサ！", zh:"我收下啦！俠盜飛梭！" } },
  "機械師": { burst:{ file:'voice/burst/sr21.mp3', ja:"試してみよう！フカチョウサイ！", zh:"試了再說！負荷超載！" } },
  "木靈使": { burst:{ file:'voice/burst/sr22.mp3', ja:"森よ、力を――カミキノメグミ！", zh:"森林啊，借我力量——神樹恩澤！" }, skins:{ dryad_lv20:{ file:'voice/burst/sr22s.mp3', ja:"森よ、力を――カミキノメグミ！", zh:"森林啊，借我力量——神樹恩澤！" } } },
  "凡人": { burst:{ file:'voice/burst/sr23.mp3', ja:"凡人でも、やってやる！リンモタイシ！", zh:"就算是凡人也要拚！臨摹大師！" } }
};
