/* skill_fx.js — 小英雄大對抗 技能／極限爆發 WebP 特效播放器（v5.492.0 起）
 * ★ 2026-11-30 老師裁定：34 支通用模板、80 支現有 GIF 重做 WebP、38 位極限爆發新畫，接進冒險模式（大對抗）。
 *   ・S1/S2：依「技能→模板→播放位置對照表」播模板 WebP，取代手寫粒子特效，原音效保留；沒有手寫特效的技能用模板預設音效。
 *   ・極限爆發：重做的 GIF 換成同名 WebP（播法不變）；38 位新畫的爆發不再播全螢幕 GIF，改依段落疊在戰場卡上（影片播完後）。
 *   ・WebP 讀不到／瀏覽器不支援 → 自動退回原本的 GIF 與粒子特效（不黑畫面、不卡回合）。
 * ★ ES5（之後小遊戲、荒島也會載入同一支）。素材在 repo 的 fx/tpl、fx/rm、fx/burst，同源相對路徑、走 SW 素材快取（永不刪）。
 */
(function(){
'use strict';
var D = {"SK":{"幼兒園小孩|大聲啼哭":["FAez"],"幼兒園小孩|午睡時間":["T22e1","T26s"],"動物學家|動物召喚":["F1e1","T33a1"],"動物學家|動物守護":["T29az"],"凡人|模仿":["T34s"],"占星師|命運塔羅牌":["T33s"],"占星師|轉禍為福":["T29az"],"軍師|出奇制勝":["T34s"],"軍師|兵貴神速之計":["T28a1"],"神偷|盜取":["T34s"],"神偷|急速閃躲":["T28s"],"吸血鬼|靈魂收割":["T17e1","T24s"],"吸血鬼|召喚蝙蝠群":["F1eh"],"陰陽師|朱雀召喚":["FAez","T33s"],"陰陽師|青龍召喚":["FAez","T33s"],"時空法師|時間暫停":["T21ez"],"時空法師|時間倒轉":["T34s"],"學者|歷史的教訓":["F1e1"],"木靈使|神之賜福":["T24a1"],"機械師|定時炸彈":["F1e1"],"機械師|亂槍射擊":["F1eh"],"大力士|泰山壓頂":["T11e1"],"守衛|仁王挺立":["T28s"],"刺客|潛行暗殺":["T17e1"],"刺客|隱身療傷":["T24s"],"舞者|熱情之舞":["T29az"],"舞者|魅惑之舞":["T22e1"],"劍士|迅雷連斬":["T09e1"],"劍士|刀背擊":["T19e1"],"祭司|救贖神光":["T31a1"],"祭司|治癒之風":["T25az"],"聖騎士|神聖鎚擊":["T15e1","T24a1"],"聖騎士|聖殿領域":["T29az"],"煉金術師|賢者之石":["T31a1"],"吟遊詩人|搖籃曲":["T22ez"],"吟遊詩人|天堂樂章":["T32az"],"火法師|火焰球":["T01e1"],"火法師|地獄之火":["T02ez"],"冰法師|冰凍之矛":["T05e1"],"冰法師|暴風雪":["T06ez"],"雷法師|連鎖閃電":["T09eh"],"雷法師|麻痺落雷":["T09e1"],"光法師|日月同輝":["T16ez","T25az"],"光法師|極限閃光":["T23e1"],"暗法師|死亡宣告":["T23e1"],"暗法師|黑暗封印":["T21e1"],"神射手|瞄準射擊":["F1e1"],"神射手|天羅地網":["F1e1"],"武鬥家|降龍伏虎拳":["F1e1"],"警長|物品查封":["T21ez"],"小力|忠犬守護":["T28s"],"籃球隊員|三分投射":["F1e1","T28s"],"籃球隊員|運球":["T29az"],"直笛團員|不熟練習曲":["FAez"],"直笛團員|餘音繞樑":["T23ez","T25az"],"田徑隊員|接力傳遞":["F1e1"],"電腦繪圖師|圖層隱藏":["FAez"],"電腦繪圖師|色彩噴濺":["T29az"],"程式設計師|邏輯優化":["T30a1"],"弦樂團員|小星星變奏曲":["T16ez"],"弦樂團員|雙小提琴協奏曲":["T31a1"],"小劇團員|變臉戲法":["F1e1","T28s"],"小劇團員|舞台聚光燈":["T23e1"],"巫女|神籤":["T24a1"],"巫女|破魔矢":["T15e1"],"大天狗|疾風團扇擊":["T07e1"],"大天狗|風捲殘雲":["T08ez"],"玉藻前|九尾狐火":["T01eh"],"玉藻前|妖狐幻惑":["FAez","T26s"],"酒吞童子|鬼力橫掃":["T18ez"],"酒吞童子|乾杯":["T25az"],"窮奇|巨爪攻擊":["F1e1",1],"窮奇|死亡之吼":["T18ez",1],"科技生化人|機械爪":["F1e1",1],"科技生化人|科技能量":["T25az",1],"鋁合金暴龍|超能衝鋒":["F1e1",1],"鋁合金暴龍|炸彈四重奏":["F1e1","T24a1",1],"超鬼神王|暗黑洞":["T18ez",1],"超鬼神王|鮮紅舌頭":["T23ez",1],"雙星姊妹|星手保護":["T31a1",1],"雙星姊妹|流星降雨":["T03e1",1],"暗魔將·血|血劍·防":["T29az",1],"暗魔將·血|血劍·攻":["T18ez",1],"死靈法師|冥佑":["T28s",1],"死靈法師|死者轉生":["T31a1",1],"布奶鳥獸|拆家":["FAez","T26s",1],"布奶鳥獸|布奶的保護":["T31a1",1],"炸彈客|炸彈投擲":["F1e1",1],"炸彈客|炸彈連續投擲":["F1e1",1],"紅色玩家|瞬殺":["F1e1",1],"紅色玩家|反域":["T29az",1],"地府酋長|支配鎖鍊":["F1e1",1],"地府酋長|血色風暴":["T18ez",1],"救醫馬|馬上救你一命":["T24a1",1],"救醫馬|等死不救":["T17e1",1],"水狐|水精靈合奏":["T03eh","T31a1",1],"水狐|蛟龍出海":["T04ez","T33s",1],"米鈴|鈴音淨化":["F1e1","T31a1",1],"米鈴|女僕們的整潔活動":["F1eh","T30az",1],"學霸(轉學生)|五科滿分考卷":["F1e1",1],"學霸(轉學生)|下課時光":["T25az",1],"天神宙斯|驚雷":["T09eh",1],"天神宙斯|雷鳴":["T09e1",1],"維京海盜船長|龍飛鳳舞火炮轟擊":["T01eh",1],"維京海盜船長|鎖定目標":["T23e1",1],"武器精靈|斧頭重擊":["F1e1"],"武器精靈|弓弩連射":["F1e1"],"神槍手|迴旋子彈":["T07e1"],"神槍手|多重掃射":["F1eh"],"火柴人|燃燒的火柴盒":["T01e1",1],"火柴人|保持正能量":["T32az",1],"青炎龍王|青炎爆破":["T02ez",1],"鳳凰|苦痛灼燒":["T01e1","T31s",1],"鳳凰|焚風淨滅":["T02ez",1],"操偶師|傀儡守護":["T27az",1],"操偶師|火箭拳":["T01e1",1],"菇女|滿血菇":["T31a1",1],"菇女|極限菇":["T28a1",1],"小丑|恐怖禮炮":["T01e1",1],"小丑|魔術大槌":["T17e1","T28s",1],"美人魚‧角角|水花":["T03e1",1],"美人魚‧角角|水箭之雨":["T04ez",1],"火爆女|一擊必殺":["F1e1",1],"火爆女|超級射線":["T04ez",1],"幽幽|惡鬼撲食":["F1e1",1],"幽幽|暗行":["T28s",1],"網路駭客|攻陷防火牆":["T23e1","T26s",1],"網路駭客|強化BUG":["T23ez",1],"死神|死亡連擊":["T17e1",1],"死神|死亡劈砍":["T17e1",1],"地獄將軍|捨命揮斬":["F1e1",1],"地獄將軍|將軍的守護":["T32az",1],"魔界花使‧朱玥|四季輪轉":["T29az",1],"魔界花使‧朱玥|寄生":["T23e1","T24a1",1],"小鬼貓與兔|烈日貓抓":["T15eh",1],"小鬼貓與兔|月影兔咬":["T17eh",1],"風術士|風恆之星":["T25az",1],"風術士|蝴蝶效應":["T29az",1],"我的豚豚|可愛攻攻攻攻攻擊":["F1e1",1],"機關王雙人組|機關連結":["T29az",1],"機關王雙人組|重力加速攻擊":["F1e1",1],"雅典娜|進攻號令":["F1e1",1],"雅典娜|新生的誕生":["T31a1",1],"阿蘇火山龍王|龍神分身術":["T25az",1],"阿蘇火山龍王|火山噴發":["T01e1",1],"主神奧汀|岡格尼爾的制裁":["F1e1",1],"主神奧汀|英靈殿的守望者":["T23ez",1],"究極神兵|破盾神槍":["F1e1","T28s",1],"究極神兵|神兵四連砲":["F1e1",1],"天照大神|日暮":["T29az",1],"天照大神|烈日":["T23ez","T29az",1],"月讀大神|弦月":["T17e1",1],"月讀大神|滿月":["T18ez",1],"媽祖|平浪":["T25az"],"媽祖|順風令":["T30az"],"鄭成功|破城砲":["T01e1"],"鄭成功|艦隊齊射":["T01e1"],"法老王|王權法杖":["T15e1",1],"法老王|黃沙風暴":["T16ez","T33s",1],"埃及豔后|魅惑之吻":["T17e1",1],"埃及豔后|蛇與蜜":["T25az",1],"喚龍使‧蜜鶴林|天青龍召喚":["F1eh","T33s",1],"喚龍使‧蜜鶴林|杳杳香魂":["T18ez",1],"鐵匠|武器精煉強化":["T29az",1],"鐵匠|防具精煉強化":["T29az",1],"偵探|名偵探的凝視":["T21e1",1],"魔法少女|愛心光束":["T15e1",1],"魔法少女|星之願":["T29az",1],"偶像歌手|元氣應援歌":["T25az",1],"偶像歌手|雙人合聲":["T28a1",1],"點心師傅|現烤馬卡龍":["T24a1",1],"點心師傅|甜點融合":["T34s",1],"漫畫家|速寫定格":["T17e1",1],"漫畫家|名場面重現":["T17e1",1],"美容師|煥然一新":["T24a1",1],"美容師|色彩診斷":["T24a1",1],"主廚|中華鐵鍋":["T26s",1],"主廚|三道式套餐":["T25az",1],"太空人|無重力漂浮":["T07e1",1],"太空人|重力反轉":["T28a1",1],"熔岩巨人|熔岩巨砲":["T11eh",1],"熔岩巨人|烈焰力場":["T26s",1],"拘留者|神刃之力":["F1e1",1],"科學發明家|即刻發明":["T28s",1],"電腦老師|螢幕廣播系統":["T19ez",1],"電腦老師|很難的五大任務攻擊":["F1eh",1],"御雲使‧沐雲雪|浮雲入夢":["T31a1",1],"魔術師|魔術閃光":["T17e1","T24s",1],"魔術師|表演魔術":["T19ez",1],"聖冥法師|死之轉刃":["T19e1",1],"聖冥法師|生與死的洗禮":["T18ez","T31a1",1],"大刀勇士|霸道裂地斬":["F1e1",1],"大刀勇士|勇士決勝之力":["F1eh","T24a1",1],"炎火超少女|怒火連環拳":["T01eh",1],"貓人族長|雷精靈風暴":["T09eh",1],"貓人族長|冰精靈守護":["T29az",1],"幽魂暗狐|殘影抓擊":["T17e1",1],"幽魂暗狐|魂飛魄散擊":["T17e1",1],"麻吉喵‧Nico|Nico保護你":["T26a1",1],"哪吒|風火輪‧連環踏":["T01e1",1],"哪吒|乾坤圈":["T02ez",1],"孫悟空|如意金箍棒":["T07eh",1],"孫悟空|七十二變":["T34s",1],"關羽|青龍斬":["T07e1",1],"關羽|單刀赴會":["T07e1",1],"姜子牙|打神鞭":["T15e1",1],"姜子牙|封神符詔":["T21ez",1],"牛魔王|混天霹靂":["T09e1",1],"牛魔王|牛魔真身":["T12ez","T28s",1],"呂布|方天畫戟":["T07e1",1],"呂布|轅門神射":["T07eh",1],"蚩尤|八十一神兵":["T12ez",1],"蚩尤|風伯雨師":["T04ez",1],"諸葛亮|八陣圖":["T02ez",1],"諸葛亮|諸葛連弩":["T01e1",1],"牡羊星神|五連奪魂斬":["T01e1",1],"牡羊星神|破甲斷擊":["T01e1",1],"金牛星神|巨盾衝擊":["T11e1",1],"金牛星神|仁王不動":["T28s",1],"雙子星神|逆位塔羅":["T23e1",1],"雙子星神|命運轉輪":["T34s",1],"巨蟹星神|潮聲搖籃曲":["T21ez",1],"巨蟹星神|巨蟹庇佑頌":["T32az",1],"獅子星神|烈日連鎖":["T01eh",1],"獅子星神|王座雷霆":["T01e1",1],"處女星神|豐收神光":["T31a1",1],"處女星神|淨土之風":["T25az",1],"天秤星神|天秤查封令":["T21ez",1],"天秤星神|秩序制裁":["T23e1",1],"天蠍星神|劇毒尾刺":["T03e1",1],"天蠍星神|暗影潛遁":["T24s",1],"射手星神|疾風連矢":["T01eh",1],"射手星神|貫心穿透箭":["T01eh",1],"摩羯星神|山嶽衝撞":["T11e1",1],"摩羯星神|龍岩逆鱗":["T28s",1],"水瓶星神|逆天封流":["T07e1",1],"水瓶星神|顛倒乾坤":["T23ez",1],"雙魚星神|迷幻月光":["T03e1",1],"雙魚星神|深淵幻光":["T23e1",1],"楊戩|天眼神光":["T15e1",1],"楊戩|神犬撲咬":["T15eh",1],"劉備|仁德之心":["T24a1",1],"劉備|雙股劍":["T13e1",1],"張飛|丈八蛇矛":["T11e1",1],"張飛|斷橋怒吼":["T28s",1],"趙雲|龍膽亮銀槍":["T07eh",1],"趙雲|七進七出":["T07e1","T28s",1],"唐三藏|緊箍真言":["T15e1",1],"唐三藏|慈悲普渡":["T25az",1],"豬八戒|九齒釘鈀":["T03e1",1],"豬八戒|天蓬吃飽飽":["T25az",1],"沙悟淨|降妖寶杖":["T11e1",1],"沙悟淨|流沙捲浪":["T04ez","T30s",1],"主角|三分投射":["F1e1","T28s"],"主角|變臉戲法":["F1e1","T28s"],"凡人|以牙還牙":["T34s"],"學者|鑑往知來":["T34s"],"木靈使|獻祭的餘暉":["T34s"],"大力士|不動如山":["T26s"],"守衛|挺身守護":["T26a1"],"煉金術師|道具複製":["T34s"],"警長|警示鳴槍":["T19e1"],"程式設計師|修改代碼":["F1e1"],"青炎龍王|炎之視線":["T28s",1],"麻吉喵‧Nico|喵的厲害":["T23ez"],"武士|迴避反擊":["T28s"],"武士|崛起鬥志":["T28s"],"武鬥家|金鐘罩":["T26s"],"煉丹小藥童|百草採集":["T34s",1],"煉丹小藥童|以毒攻毒":["T34s",1],"拘留者|空間果實":["T34s",1],"科學發明家|發明家的靈感":["T34s",1],"炎火超少女|不滅炎魂":["T34s",1],"凡人|以牙還牙·觸發":["F1e1"],"武士|迴避反擊·觸發":["T28s","F1e1"],"武士|崛起鬥志·觸發":["T28s",1],"學者|鑑往知來·觸發":["F1e1"],"木靈使|獻祭的餘暉·觸發":["F1e1"],"武鬥家|金鐘罩·觸發":["T26s","F1e1"],"小力|愛護校犬·觸發":["T26s",1],"田徑隊員|起跑衝刺·觸發":["T28s",1],"魔劍姬‧伊莉雅|魔皇鬥氣·觸發":["T26s"],"我的豚豚|回聲定位·觸發":["T28s"],"偵探|察覺蛛絲馬跡·觸發":["T21e1",1],"拘留者|空間果實·觸發":["T28s","F1e1"],"科學發明家|發明家的靈感·觸發":["T33s",1],"御雲使‧沐雲雪|軟軟的雲·觸發":["T26s","F1e1"],"炎火超少女|不滅炎魂·觸發":["T01e1"],"煉丹小藥童|以毒攻毒·觸發":["T26s"]},"TPL":{"T01":[1,1050],"T02":[2,1350],"T03":[1,1050],"T04":[2,1350],"T05":[1,1100],"T06":[2,1350],"T07":[1,1050],"T08":[2,1350],"T09":[1,1050],"T10":[2,1350],"T11":[1,1050],"T12":[2,1350],"T13":[1,1050],"T14":[2,1350],"T15":[1,1050],"T16":[2,1350],"T17":[1,1050],"T18":[2,1350],"T19":[1,1200],"T20":[1,1200],"T21":[1,1200],"T22":[1,1200],"T23":[1,1200],"T24":[1,1150],"T25":[2,1400],"T26":[1,1200],"T27":[2,1300],"T28":[1,1150],"T29":[2,1300],"T30":[1,1200],"T31":[1,1250],"T32":[2,1350],"T33":[1,1400],"T34":[1,1100]},"RM":{"BUG修復":2000,"三道地裂":850,"俠盜飛梭":850,"元素智慧1":950,"冰封末日":650,"刀光":800,"劍神連斬":1250,"動物大軍":1150,"召喚":600,"召喚上古四凶獸":1200,"吸入漩渦門":950,"四聖降臨":1250,"地火爆炸":900,"地球上投":1350,"基因結構":1650,"多火球射線":1500,"大強化":700,"天籟之音":3050,"天雷":550,"太陽火球":1450,"審判光束":850,"怒雷狂襲":850,"持續神聖光芒":6050,"摩天爆破煙火祭":4050,"救救昏倒夥":950,"數位代碼":950,"數位數字飛舞":1650,"日月同輝":1050,"星空祝福":2250,"時空穿梭":450,"時間壓縮":1150,"最後之盾":950,"最終殿堂":2950,"極速閃燃":700,"正義制裁":1950,"死神之鐮":950,"毀滅禁咒":1050,"水龍攻擊":800,"治療特效":700,"泡好一杯茶":350,"泡泡升起":1700,"流星箭雨":1000,"流浪者之歌":1200,"深海大漩渦":950,"漣漪":4300,"火雨":1250,"烈焰爆發":1400,"煙霧爆開":1600,"爆炸地裂":600,"爆炸煙霧2":1200,"璀璨聖光":1050,"生氣的布丁奶茶":700,"真理之門":950,"神威風獵":750,"神木復仇之火":2750,"神樂舞":2400,"神樹恩澤":1100,"神鬼盡滅":500,"禁錮":1150,"禍世邪魅":1850,"紫光籠罩吸收":850,"聖十字光輝":800,"聚氣":1150,"舞動音符":1100,"花瓣飛起":1900,"花草搖曳":2400,"萬物創生":1050,"萬鏡映虛獄":2050,"謝幕掌聲":1200,"負荷超載":1050,"輻射核砲":3000,"逆轉神技":1150,"靈魂收割":2400,"音樂舞動":1150,"飛劍":2250,"駭客程式碼":3450,"鬼王饗宴":600,"魔尊覺醒":1550,"鮮血契約":800,"龍捲風":250},"BN":{"夾尾皺眉":[["B01_enemy_all","ta",1750]],"絕殺灌籃":[["B02_enemy_one","t1",1500],["B02_ally_all","aa",1450]],"無盡長眠":[["B03_enemy_all","ta",1900],["B03_ally_all","aa",1500]],"死神龍王登場":[["B04_enemy_all","ta",1900],["B04_ally_all","aa",1400]],"同生共死":[["B05_enemy_one_光星","t1",1200],["B05_enemy_all_暗星","ta",1750]],"超級大爆炸":[["B06_enemy_all","ta",2000]],"刀山火海":[["B07_enemy_all","ta",1850],["B07_enemy_one","t1",1400]],"海盜威能":[["B08_enemy_all","ta",1750],["B08_self","s",1400]],"火焰神槍":[["B09_enemy_hit","tm4",1000]],"魁儡城牆":[["B10_ally_all","aa",1900]],"百萬水箭共鳴曲":[["B11_enemy_hit","tm10",800],["B11_ally_all","aa",1550]],"惡夢遊魂":[["B12_enemy_all","ta",1850],["B12_ally_all","aa",1500]],"貓兔齊抓咬":[["B13_enemy_one","t1",1900]],"超可愛暴擊":[["B14_enemy_hit","tm2",1200]],"諸神的黃昏":[["B15_ally_all","aa",1400],["B15_enemy_all","ta",2000]],"究極神兵・天穹裂光":[["B16_enemy_all","ta",1900],["B16_ally_all","aa",1400]],"聖母護世":[["B17_ally_all","aa",1950],["B17_enemy_all","ta",1950]],"裝備破壞奧義":[["B18_enemy_one","t1",1750]],"犯人就是——你！":[["B19_enemy_one","t1",2000]],"神農百寶囊":[["B20_ally_all","aa",2100]],"奇蹟・閃耀星光砲":[["B21_enemy_one","t1",1850],["B21_self","s",1500]],"夢幻甜點塔":[["B22_ally_all","aa",2200]],"完結篇・跨頁大格":[["B23_enemy_all","ta",2100]],"霞蔚雲蒸":[["B24_ally_all","aa",2300]],"怎麼樣?看看我的厲害!":[["B25_enemy_one","t1",2600],["B25_self","s",1450]],"無雙・戟舞八方":[["B26_enemy_hit","tm8",1100]],"涿鹿風暴":[["B27_enemy_all","ta",2300]],"借東風・火燒赤壁":[["B28_enemy_all","ta",2300],["B28_ally_all","aa",2000]],"大地審判":[["B29_self","s",1900],["B29_ally_all","aa",1650]],"星命輪迴":[["B30_enemy_one","t1",2100],["B30_enemy_all","ta",1800]],"至公審判":[["B31_enemy_one","t1",2200],["B31_enemy_all","ta",1750],["B31_ally_all","aa",1350]],"星蠍絕殺":[["B32_enemy_one","t1",1950],["B32_enemy_all","ta",1900]],"天穹裂空・萬矢歸墟":[["B33_enemy_one","t1",2000],["B33_enemy_hit","tm3",750]],"千仞崩岩":[["B34_enemy_all","ta",2200],["B34_self","s",1650]],"星海覆滅・時代革新":[["B35_enemy_all","ta",2400]],"喝斷長坂橋":[["B36_enemy_all","ta",2200],["B36_self","s",1500]],"天界彩繪．毀滅與重生":[["B37_enemy_one","t1",2000],["B37_ally_all","aa",2400]],"異界之力":[["B38_self","s",1500],["B38_ally_hit","ah",1250]]},"SK2":["大聲啼哭","午睡時間","動物召喚","動物守護","模仿","命運塔羅牌","轉禍為福","出奇制勝","兵貴神速之計","盜取","急速閃躲","靈魂收割","召喚蝙蝠群","朱雀召喚","青龍召喚","時間暫停","時間倒轉","歷史的教訓","神之賜福","定時炸彈","亂槍射擊","泰山壓頂","仁王挺立","潛行暗殺","隱身療傷","熱情之舞","魅惑之舞","迅雷連斬","刀背擊","救贖神光","治癒之風","神聖鎚擊","聖殿領域","賢者之石","搖籃曲","天堂樂章","火焰球","地獄之火","冰凍之矛","暴風雪","連鎖閃電","麻痺落雷","日月同輝","極限閃光","死亡宣告","黑暗封印","瞄準射擊","天羅地網","降龍伏虎拳","物品查封","忠犬守護","運球","不熟練習曲","餘音繞樑","接力傳遞","圖層隱藏","色彩噴濺","邏輯優化","小星星變奏曲","雙小提琴協奏曲","舞台聚光燈","神籤","破魔矢","疾風團扇擊","風捲殘雲","九尾狐火","妖狐幻惑","鬼力橫掃","乾杯","巨爪攻擊","死亡之吼","機械爪","科技能量","超能衝鋒","炸彈四重奏","暗黑洞","鮮紅舌頭","星手保護","流星降雨","血劍·防","血劍·攻","冥佑","死者轉生","拆家","布奶的保護","炸彈投擲","炸彈連續投擲","瞬殺","反域","支配鎖鍊","血色風暴","馬上救你一命","等死不救","水精靈合奏","蛟龍出海","鈴音淨化","女僕們的整潔活動","五科滿分考卷","下課時光","驚雷","雷鳴","龍飛鳳舞火炮轟擊","鎖定目標","斧頭重擊","弓弩連射","迴旋子彈","多重掃射","燃燒的火柴盒","保持正能量","青炎爆破","苦痛灼燒","焚風淨滅","傀儡守護","火箭拳","滿血菇","極限菇","恐怖禮炮","魔術大槌","水花","水箭之雨","一擊必殺","超級射線","惡鬼撲食","暗行","攻陷防火牆","強化BUG","死亡連擊","死亡劈砍","捨命揮斬","將軍的守護","四季輪轉","寄生","烈日貓抓","月影兔咬","風恆之星","蝴蝶效應","可愛攻攻攻攻攻擊","機關連結","重力加速攻擊","進攻號令","新生的誕生","龍神分身術","火山噴發","岡格尼爾的制裁","英靈殿的守望者","破盾神槍","神兵四連砲","日暮","烈日","弦月","滿月","平浪","順風令","破城砲","艦隊齊射","王權法杖","黃沙風暴","魅惑之吻","蛇與蜜","天青龍召喚","杳杳香魂","武器精煉強化","防具精煉強化","名偵探的凝視","愛心光束","星之願","元氣應援歌","雙人合聲","現烤馬卡龍","甜點融合","速寫定格","名場面重現","煥然一新","色彩診斷","中華鐵鍋","三道式套餐","無重力漂浮","重力反轉","熔岩巨砲","烈焰力場","神刃之力","即刻發明","螢幕廣播系統","很難的五大任務攻擊","浮雲入夢","魔術閃光","表演魔術","死之轉刃","生與死的洗禮","霸道裂地斬","勇士決勝之力","怒火連環拳","雷精靈風暴","冰精靈守護","殘影抓擊","魂飛魄散擊","Nico保護你","風火輪‧連環踏","乾坤圈","如意金箍棒","七十二變","青龍斬","單刀赴會","打神鞭","封神符詔","混天霹靂","牛魔真身","方天畫戟","轅門神射","八十一神兵","風伯雨師","八陣圖","諸葛連弩","五連奪魂斬","破甲斷擊","巨盾衝擊","仁王不動","逆位塔羅","命運轉輪","潮聲搖籃曲","巨蟹庇佑頌","烈日連鎖","王座雷霆","豐收神光","淨土之風","天秤查封令","秩序制裁","劇毒尾刺","暗影潛遁","疾風連矢","貫心穿透箭","山嶽衝撞","龍岩逆鱗","逆天封流","顛倒乾坤","迷幻月光","深淵幻光","天眼神光","神犬撲咬","仁德之心","雙股劍","丈八蛇矛","斷橋怒吼","龍膽亮銀槍","七進七出","緊箍真言","慈悲普渡","九齒釘鈀","天蓬吃飽飽","降妖寶杖","流沙捲浪"]};
var FX = window.LXPS_FX = window.LXPS_FX || {};
FX.ver = 'v5.502.0';
/* 爆發 GIF 表裡從來沒有對應 <audio> 的音效 id → 借最接近的現有音效（playSfx 找不到元素時才查這張表） */
window._LXPS_SFX_ALIAS = window._LXPS_SFX_ALIAS || {'sfx-fire':'sfx-explode','sfx-burn':'sfx-explode','sfx-shield':'sfx-guard','sfx-magic':'sfx-fantasy',
  'sfx-bell':'sfx-windchime','sfx-water':'sfx-cleopatra-burst','sfx-darkness':'sfx-darkorb-burst','sfx-attack':'sfx-normalatk','sfx-sword-slash':'sfx-sword'};
FX.base = './fx/';
var BRM = {'BUG修復':'BUG修復','流浪者之歌':'流浪者之歌','神樂舞':'神樂舞','天女散花菇':'花瓣飛起',
  /* ★ v5.497.0 故事冒險 BOSS 爆發:原 GIF 沒有重做版 → 借用最接近的現有 WebP */
  '焰尾九連擊':'烈焰爆發','千年絕美・傾城一笑':'花瓣飛起','雷部天尊・九天應元':'怒雷狂襲','鯤鵬變・吞天一擊':'璀璨聖光'};
/* 模板預設音效（只給「原本沒有手寫特效 case」的技能；有 case 的照原本音效） */
var TSFX = {T01:['sfx-explode',.6],T02:['sfx-explode',.7],T03:['sfx-cleopatra-burst',.4,1100],T04:['sfx-cleopatra-burst',.5,1300],
  T05:['sfx-ice1',.7],T06:['sfx-ice2',.7],T07:['sfx-tengu-strike',.55,1100],T08:['sfx-tengu-strike',.65,1300],T09:['sfx-paralysis-thunder',.6,1100],
  T10:['sfx-thunder-fury',.6,1300],T11:['sfx-earthquake',.55,1100],T12:['sfx-earthquake',.65,1300],T13:['sfx-wb-burst-grass',.5,1100],
  T14:['sfx-wb-burst-grass',.6,1300],T15:['sfx-goddess',.55],T16:['sfx-goddess',.65],T17:['sfx-darkorb-burst',.5,1100],T18:['sfx-darkorb-burst',.6,1300],
  T19:['sfx-cantmove',.7],T20:['sfx-ice1',.6],T21:['sfx-imprison-burst',.55,1200],T22:['sfx-fantasy',.6],T23:['sfx-powerdown',.6],
  T24:['sfx-heal',.6],T25:['sfx-heal',.7],T26:['sfx-guard',.6],T27:['sfx-guard',.7],T28:['sfx-powerup',.6],T29:['sfx-powerup',.7],
  T30:['sfx-windchime',.6],T31:['sfx-revive',.65],T32:['sfx-revive',.75],T33:['sfx-summon-smoke',.6],T34:['sfx-passive',.55]};
var ELT = {fire:['T01','T02'],water:['T03','T04'],ice:['T05','T06'],wind:['T07','T08'],thunder:['T09','T10'],earth:['T11','T12'],grass:['T13','T14'],light:['T15','T16'],dark:['T17','T18']};
var ICE = {'冰法師':1,'貓人族長':1}, THU = {'雷法師':1,'天神宙斯':1,'劍士':1,'牛魔王':1,'貓人族長':1};
/* 只靠技能名就能認出的技能（名字在對照表裡唯一） */
var SKN = {}; (function(){ var k, i; for(k in D.SK){ if(D.SK.hasOwnProperty(k)){ i = k.indexOf('|'); SKN[k.slice(i + 1)] = SKN.hasOwnProperty(k.slice(i + 1)) ? null : k; } } })();
/* ★ v5.497.0(老師 2026-11-30 22:24「故事冒險模式所有 BOSS 的技能和爆發技特效也都更新成新版,找現有的套用即可」)
   非玩家英雄(魔物/BOSS,含中國/日本/埃及 BOSS 版)的 S1/S2 對照表沒有的,開戰後第一次用到時依技能說明自動對應現有模板:
   傷害→該招屬性(SKILL_FORCE_ELEMENT,沒有就用施放者屬性)單體/全體/多段;控場→T19~T23;治療/護盾/增益/淨化/復活→T24~T32;召喚 T33;其他 T34。
   有手寫 case 的(AUTO_CASE)保留原音效,沒有的播模板音效。玩家英雄一律不動。 */
var AUTO_CASE = '連續貓爪功,睡覺功,杏林春霧,落英繽紛,筍之守護,筍之刺,一壺鐵觀音,一壺包種茶,花瓣飛刀,花粉迷眼,催眠之歌,俯衝搶奪,渾身一擊,土坑陷阱,鎖起來,弄壞你的玩具,讓你調皮,舔舔治療,黏液噴濺,石像護體,家神惡作劇,捉迷藏詛咒,八首齊噬,暗冰雷焰吐息,黑暗牢籠,黑暗光束'.split(',');
var AUTO_FIX = {'沙漠毒蠍|致命毒螫':['T17e1','T23e1'],'沙漠毒蠍|瞬間休眠':['T26s'],'青獅精|吞天巨口':['F1e1','T24s'],'貂蟬|連環計':['T25az','T29az'],
  '金光聖母|聖光庇佑':['T25az','T27az'],'杏花妖|杏林春霧':['T31a1','T26a1'],'水靈反魔・倒映女|映像撕裂':['T04ez','T22ez']};
var ELB = {fire:['T01','T02'],water:['T03','T04'],ice:['T05','T06'],wind:['T07','T08'],thunder:['T09','T10'],earth:['T11','T12'],grass:['T13','T14'],light:['T15','T16'],dark:['T17','T18']};
var _autoDone = false, _autoN = 0;
function autoPlayerSet(){
  var s = {}, L = [], i;
  try{ if(typeof ADMIN_ALL_HEROES !== 'undefined') L = L.concat(ADMIN_ALL_HEROES); }catch(e){}
  try{ if(typeof SUMMON_RARE_HEROES !== 'undefined') L = L.concat(SUMMON_RARE_HEROES); }catch(e){}
  try{ if(typeof _RARITY_UR_HEROES !== 'undefined') _RARITY_UR_HEROES.forEach(function(n){ L.push(n); }); }catch(e){}
  try{ if(typeof _RARITY_R_HEROES !== 'undefined') _RARITY_R_HEROES.forEach(function(n){ L.push(n); }); }catch(e){}
  for(i = 0; i < L.length; i++) s[L[i]] = 1;
  s['主角'] = 1;
  return s;
}
function autoDerive(sk, unitEl){
  var d = String(sk.d || ''), out = [], seen = {}, i;
  if(sk.p || /^[(（【]\s*(常駐)?被動/.test(d)) return null;
  var enemyAll = /全體(對手|敵)|敵全體|敵方全體|所有(對手|敵)|全體造成|對全體/.test(d);
  var allyAll = /友方全體|全隊|我方全體|全體友方|陣營/.test(d);
  var self = /自身|自己/.test(d) && !/友方|隊友/.test(d);
  var fe = null; try{ if(typeof SKILL_FORCE_ELEMENT !== 'undefined') fe = SKILL_FORCE_ELEMENT[sk.n]; }catch(e){}
  var E = ELB[fe || unitEl] || null;
  var heal = /恢復|治療|回復|HP\+/.test(d) && /友方|隊友|自身|自己|全隊|我方/.test(d);
  if(/傷害|重擊|撕咬|噬|攻擊\d+%|特技\d+%|特技×|攻擊×|HP剩|擊倒/.test(d) && !(heal && !/對手|敵/.test(d))){
    var multi = /隨機|\d+次|次傷害/.test(d) && !enemyAll;
    out.push(E ? (enemyAll ? E[1] + 'ez' : E[0] + (multi ? 'eh' : 'e1')) : (enemyAll ? 'FAez' : (multi ? 'F1eh' : 'F1e1')));
  }
  var CT = [[/暈眩|昏迷|麻痺/, 'T19'], [/冰凍/, 'T20'], [/封印|禁動|查封|無法使用|無法行動/, 'T21'], [/睡眠|催眠|魅惑|混亂|失明|強制普攻/, 'T22'],
    [/中毒|劇毒|易傷|緩速|速度-|無力|禁療|燃燒|出血|-\d+%|下降|減少.*能量|最後行動|奪取|詛咒/, 'T23']];
  if(/對手|敵/.test(d)){ for(i = 0; i < CT.length; i++){ if(CT[i][0].test(d)){ out.push(CT[i][1] + (enemyAll ? 'ez' : 'e1')); break; } } }
  var tA = allyAll ? 'az' : (self ? 's' : 'a1');
  if(/復活/.test(d)) out.push(allyAll ? 'T32az' : 'T31a1');
  else if(heal) out.push(allyAll ? 'T25az' : 'T24' + (self ? 's' : 'a1'));
  if(/護盾|減傷|無敵|迴避|免疫/.test(d.replace(/無視有利/g, ''))) out.push((allyAll ? 'T27' : 'T26') + tA);
  else if(/攻增|提升|增加|\+\d+%|強化|補充\d*能量|加速/.test(d) && /友方|全隊|自身|自己|陣營|我方/.test(d)) out.push((allyAll ? 'T29' : 'T28') + tA);
  if(/解除.*不利|淨化/.test(d)) out.push(allyAll ? 'T30az' : 'T30a1');
  if(/召喚|呼喚/.test(d)) out.push('T33s');
  if(!out.length) out.push('T34s');
  var r = []; for(i = 0; i < out.length && r.length < 3; i++){ if(!seen[out[i]]){ seen[out[i]] = 1; r.push(out[i]); } }
  return r;
}
function autoBuild(){
  if(_autoDone) return; _autoDone = true;
  try{
    var P = autoPlayerSet(), T = [], t, n, s, h, sk, k, r, sn;
    try{ if(typeof HERO_DB !== 'undefined') T.push([HERO_DB, 1]); }catch(e){}
    try{ if(typeof CHINA_BOSS_HERO_STATS !== 'undefined') T.push([CHINA_BOSS_HERO_STATS, 0]); }catch(e){}
    try{ if(typeof JP_BOSS_HERO_STATS !== 'undefined') T.push([JP_BOSS_HERO_STATS, 0]); }catch(e){}
    try{ if(typeof EGYPT_BOSS_HERO_STATS !== 'undefined') T.push([EGYPT_BOSS_HERO_STATS, 0]); }catch(e){}
    for(t = 0; t < T.length; t++){
      for(n in T[t][0]){
        if(!T[t][0].hasOwnProperty(n) || (T[t][1] && P[n])) continue;
        h = T[t][0][n];
        for(s = 1; s <= 2; s++){
          sk = h && h['s' + s]; if(!sk || !sk.n) continue;
          k = n + '|' + sk.n; if(D.SK[k]) continue;
          r = AUTO_FIX[k] ? AUTO_FIX[k].slice() : autoDerive(sk, h.element || h.elem);
          if(!r) continue;
          if(AUTO_CASE.indexOf(sk.n) < 0) r.push(1);
          D.SK[k] = r; _autoN++;
          sn = sk.n; if(!SKN.hasOwnProperty(sn)) SKN[sn] = k;
        }
      }
    }
  }catch(e){ try{ console.warn('[技能特效 BOSS 自動對應]', e); }catch(_){} }
}
FX.autoCount = function(){ autoBuild(); return _autoN; };

/* ── 能不能播 ── */
var _webp = null;
(function(){ try{ var im = new Image(); im.onload = function(){ _webp = (im.width > 0); }; im.onerror = function(){ _webp = false; };
  im.src = 'data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA=='; }catch(e){ _webp = false; } })();
function off(){
  try{ if(window._lxpsFxDisabled && window._lxpsFxDisabled()) return true; }catch(e){}
  return _webp === false || !!window._lxpsFxWebpOff;
}
FX.on = function(){ return !off(); };

/* ── 素材：一次抓成 Blob，之後每次播放各給一個 blob 網址（動畫才會從第一格開始） ── */
var _blob = {}, _wait = {}, _bad = {};
function fileUrl(p){ return FX.base + p.split('/').map(encodeURIComponent).join('/') + '.webp'; }
function load(p, cb){
  if(_blob[p]){ cb(_blob[p]); return; }
  if(_bad[p]){ cb(null); return; }
  if(_wait[p]){ _wait[p].push(cb); return; }
  _wait[p] = [cb];
  var done = function(b){ var a = _wait[p] || []; delete _wait[p]; if(b) _blob[p] = b; else _bad[p] = 1; for(var i = 0; i < a.length; i++){ try{ a[i](b); }catch(e){} } };
  try{
    if(typeof fetch !== 'function'){ done(null); return; }
    fetch(fileUrl(p), { credentials:'omit' }).then(function(r){ return (r && r.ok) ? r.blob() : null; }).then(function(b){ done(b && b.size > 0 ? b : null); }, function(){ done(null); });
  }catch(e){ done(null); }
}
FX.load = load;

/* ── 畫面座標（#gc 設計座標 1920×1080，跟 cardRect 同一套） ── */
function layer(){ try{ if(typeof ensureFxLayer === 'function') ensureFxLayer(); }catch(e){} return document.getElementById('fx-layer'); }
function rectOf(h){ try{ return (typeof cardRect === 'function') ? cardRect(h) : null; }catch(e){ return null; } }
function sideRect(side){
  var gc = document.getElementById('gc'); if(!gc) return null;
  var gr = gc.getBoundingClientRect(), sc = gr.width > 0 ? gr.width / 1920 : 1, L = 1e9, R = -1e9, B = -1e9, T = 1e9, n = 0, i, el, r;
  for(i = 0; i < 6; i++){
    el = document.getElementById('card-' + side + '-' + i); if(!el || !el.offsetParent) continue;
    r = el.getBoundingClientRect(); if(r.width <= 0) continue;
    L = Math.min(L, r.left); R = Math.max(R, r.right); B = Math.max(B, r.bottom); T = Math.min(T, r.top); n++;
  }
  if(!n) return null;
  return { x:((L + R) / 2 - gr.left) / sc, w:(R - L) / sc, bottom:(B - gr.top) / sc, top:(T - gr.top) / sc };
}
var _live = 0;
/* x,y = 中心；w = 寬；ms = 顯示時間 */
function show(p, x, y, w, ms, noCap){
  if(off() || !p) return;
  if(!noCap){ try{ if(typeof _wbFxCapture === 'function' && typeof _wbFxShouldCapture === 'function' && _wbFxShouldCapture()) _wbFxCapture({ type:'lxpsFx', p:p, x:x, y:y, w:w, ms:ms }); }catch(e){} }
  load(p, function(b){
    if(!b || _live >= 10) return;
    var L = layer(); if(!L) return;
    var u = null; try{ u = URL.createObjectURL(b); }catch(e){ return; }
    var im = document.createElement('img'); _live++;
    im.className = 'lxps-wfx'; im.alt = '';
    im.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:auto;transform:translate(-50%,-50%);pointer-events:none;z-index:5;';
    im.src = u; L.appendChild(im);
    setTimeout(function(){ _live--; try{ im.src = ''; }catch(e){} if(im.parentNode) im.parentNode.removeChild(im); try{ URL.revokeObjectURL(u); }catch(e){} }, (ms || 1200) + 120);
  });
}
FX.replay = function(ev){ if(ev && ev.p) show(ev.p, ev.x, ev.y, ev.w, ev.ms, true); };
function onCard(p, h, ms, k){ var r = rectOf(h); if(r) show(p, r.x, r.y, r.w * (k || 1.75), ms); }
function onSide(p, side, ms){
  var r = sideRect(side); if(!r) return;
  var w = Math.max(r.w, 900), hh = w / 2;
  show(p, r.x, r.bottom - hh * 0.34, w, ms);
}
function sfx(s, d){ if(!s) return; setTimeout(function(){ try{ if(typeof playSfx === 'function') playSfx(s[0], s[1], s[2]); }catch(e){} }, d || 0); }
function alive(h){ return h && h.curHp > 0; }
function team(side){ try{ return ((typeof G !== 'undefined' && G && G[side]) || []).filter(alive); }catch(e){ return []; } }
function oppOf(side){ return side === 'p1' ? 'p2' : 'p1'; }

/* ── S1 / S2 ── */
function elemOf(a){
  var e = a && (a.element || a.elem) || 'light';
  if(e === 'water' && ICE[a.name]) e = 'ice';
  if(e === 'wind' && THU[a.name]) e = 'thunder';
  return ELT[e] ? e : 'light';
}
function skillKey(name, a){
  if(!_autoDone) autoBuild();   /* ★ v5.497.0 BOSS/魔物技能自動對應(第一次查詢時建表) */
  var k = a && a.name ? a.name + '|' + name : null;
  if(k && D.SK[k]) return k;
  return SKN[name] || null;
}
FX.hasSkill = function(name, a){ return !off() && !!skillKey(name, a); };
/* ★ v5.502.0 被動技能「觸發當下」補播(老師 12-01「檢查所有英雄的技能還有缺新版 WebP 動畫特效的補完」):
   用獨立鍵「英雄|技能·觸發」,不跑原手寫 case(觸發處本來就有自己的音效/橫幅)、不影響待機時的自身特效。 */
FX.trig = function(name, a, targets){ try{ return FX.skill(name + '·觸發', a, targets || []); }catch(e){ return false; } };
/* ★ v5.497.0 BOSS/魔物技能:有些技能的程式分支沒有呼叫 playSkillFX(以前就沒有特效)。
   aiUseSkill 施放時先 FX.actBegin(a, 技能名);同一個同步流程裡被打/被上狀態/被治療的人記下來(FX.noteAct),
   120ms 後如果這招還沒播過 WebP(分支沒呼叫 playSkillFX),就用記下的目標補播。只對自動對應的 BOSS/魔物技能生效。 */
var ACT = null;
FX.actBegin = function(a, name){
  if(off() || !a || !name) return;
  var k = skillKey(name, a); if(!k || !_autoK(k)) return;
  var r = ACT = { a:a, n:name, live:true, played:false, en:[], al:[] };
  setTimeout(function(){ r.live = false; }, 0);
  setTimeout(function(){ if(ACT === r) ACT = null; if(!r.played){ try{ FX.skill(name, a, r.en.concat(r.al), r); }catch(e){} } }, 120);
};
var _PS = null;
function _autoK(k){ var n = k.slice(0, k.indexOf('|')); if(!_PS) _PS = autoPlayerSet(); return !_PS[n]; }
FX.noteAct = function(h){
  var r = ACT; if(!r || !r.live || !h || h === r.a) return;
  var L = (h.side === r.a.side) ? r.al : r.en; if(L.indexOf(h) < 0) L.push(h);
};
FX.skill = function(name, a, targets, _rec){
  if(off() || !a) return false;
  var k = skillKey(name, a); if(!k) return false;
  if(ACT && ACT.a === a && ACT.n === name) ACT.played = true;
  if(_rec) _rec.played = true;
  var segs = D.SK[k], noCase = segs[segs.length - 1] === 1, i, t = 0;
  targets = targets || [];
  var opp = oppOf(a.side), en = [], al = [], seen = [];
  for(i = 0; i < targets.length; i++){ var x = targets[i]; if(!x || seen.indexOf(x) >= 0) continue; seen.push(x); if(x.side === opp) en.push(x); else if(x.side === a.side) al.push(x); }
  for(i = 0; i < segs.length; i++){
    if(segs[i] === 1) continue;
    (function(code, delay){
      var tp = code.slice(0, 3), ps = code.slice(3);
      if(tp.charAt(0) === 'F'){ var el = ELT[elemOf(a)]; ps = code.slice(2); tp = (code.charAt(1) === 'A') ? el[1] : el[0]; }
      var info = D.TPL[tp] || [1, 1200], wide = info[0] === 2, ms = info[1], p = 'tpl/' + tp;
      setTimeout(function(){
        if(noCase) sfx(TSFX[tp]);
        var list = [], j;
        if(ps === 'e1'){ list = en.length ? [en[0]] : team(opp).slice(0, 1); }
        else if(ps === 'eh'){ list = en.length ? en : team(opp).slice(0, 1); }
        else if(ps === 'a1'){ list = al.length ? [al[0]] : [a]; }
        else if(ps === 's'){ list = [a]; }
        else if(ps === 'ez' || ps === 'az'){
          var sd = ps === 'ez' ? opp : a.side;
          if(wide){ onSide(p, sd, ms); return; }
          list = (ps === 'ez' ? (en.length ? en : team(opp)) : (al.length ? al : team(a.side)));
        }
        for(j = 0; j < list.length; j++){ (function(h, dj){ setTimeout(function(){ onCard(p, h, ms); }, dj); })(list[j], j * (ps === 'eh' ? 150 : 90)); }
      }, delay);
      t = delay;
    })(segs[i], i === 0 ? 0 : Math.max(450, ((D.TPL[segs[i - 1].charAt(0) === 'F' ? 'T01' : segs[i - 1].slice(0, 3)] || [1, 1000])[1]) * 0.55));
  }
  return true;
};
/* 手寫粒子特效「只在模板播放的那個技能 case 裡」暫停：case 內同步呼叫與它排的 setTimeout 都會被標記 */
var _sup = 0;
FX.sup = function(){ return _sup > 0; };
FX.runSuppressed = function(fn){
  var oST = window.setTimeout;
  var wrap = function(cb, ms){
    if(typeof cb !== 'function') return oST.apply(window, arguments);
    var args = Array.prototype.slice.call(arguments, 2);
    return oST(function(){ FX.runSuppressed(function(){ cb.apply(window, args); }); }, ms);
  };
  _sup++; window.setTimeout = wrap;
  try{ fn(); } finally { _sup--; if(window.setTimeout === wrap) window.setTimeout = oST; }
};

/* ── 極限爆發 ── */
var S = { run:null, extra:[] };
FX.webpFor = function(url, bn){
  if(off() || !url) return null;
  var n = null;
  if(bn && BRM[bn]) n = BRM[bn];
  else { try{ n = decodeURIComponent(String(url).split('?')[0].split('/').pop()).replace(/\.(gif|webp|png)$/i, ''); }catch(e){ return null; } }
  return (n && D.RM.hasOwnProperty(n)) ? fileUrl('rm/' + n) : null;
};
FX.isNewBurst = function(bn){ return !off() && !!(bn && D.BN[bn]); };
FX.burstRun = function(h, bd, side){
  if(!h) return;
  var st = [], o = team(oppOf(side || h.side)), i;
  for(i = 0; i < o.length; i++){ if(stunned(o[i])) st.push(o[i]); }
  S.run = { h:h, bn:bd && bd.n, side:side || h.side, hits:[], t:Date.now(), form:h._dualStarForm, st0:st };
  S.extra = [];
};
FX.noteHit = function(t, opts){
  var r = S.run; if(!r || !t) return;
  if(Date.now() - r.t > 8000){ S.run = null; return; }
  if(t.side === r.side) return;
  if(opts && opts.actor && opts.actor !== r.h) return;
  r.hits.push(t);
};
FX.noteExtra = function(h){ if(h) S.extra.push(h); };
function stunned(h){ var b = (h && h.buffs) || [], i; for(i = 0; i < b.length; i++){ if(b[i] && /stun|dizz|faint/i.test(String(b[i].type))) return true; } return false; }
/* _showBurstGif 開頭呼叫：新畫的爆發 → 自己播（回 true，原本全螢幕 GIF 不播） */
FX.burstGif = function(bn, data){
  if(!FX.isNewBurst(bn)) return false;
  var segs = D.BN[bn], i;
  for(i = 0; i < segs.length; i++) load('burst/' + segs[i][0], function(){});
  var t0 = Date.now();
  (function wait(){
    var r = S.run;
    if(!(r && r.bn === bn && r.t >= t0 - 3000) && Date.now() - t0 < 1500){ setTimeout(wait, 50); return; }
    setTimeout(function(){ playBurst(bn, data, (r && r.bn === bn) ? r : null); }, 160);
  })();
  return true;
};
/* 單體段：播在被打最多次的那位（指定目標通常被打兩次以上），同次數取先被打的 */
function mostHit(a){ var c = [], n = [], i, k, best = null, bn = 0; for(i = 0; i < a.length; i++){ k = c.indexOf(a[i]); if(k < 0){ c.push(a[i]); n.push(1); } else n[k]++; } for(i = 0; i < c.length; i++){ if(n[i] > bn){ bn = n[i]; best = c[i]; } } return best; }
function uniq(a){ var o = [], i; for(i = 0; i < a.length; i++){ if(a[i] && o.indexOf(a[i]) < 0) o.push(a[i]); } return o; }
function playBurst(bn, data, r){
  var segs = D.BN[bn], h = r && r.h, side = (r && r.side) || (h && h.side) || 'p1', opp = oppOf(side);
  var hits = r ? r.hits.filter(alive) : [], hitsAll = r ? r.hits : [], t = 0, i;
  if(bn === '同生共死'){ var light = !r || r.form !== 'dark'; segs = segs.filter(function(s){ return light ? /光星/.test(s[0]) : /暗星/.test(s[0]); }); }
  /* 音效：原本爆發 GIF 表上的音效組（主角另配） */
  if(bn === '異界之力'){ sfx(['sfx-detain-burst', .9, 1600]); }
  else if(data && data.sfx){ for(i = 0; i < data.sfx.length; i++) sfx(data.sfx[i], i * 180); }
  for(i = 0; i < segs.length; i++){
    (function(sg, delay, idx){
      setTimeout(function(){
        var p = 'burst/' + sg[0], who = sg[1], ms = sg[2], j, list;
        if(who === 'ta'){ onSide(p, opp, ms); }
        else if(who === 'aa'){ onSide(p, side, ms); }
        else if(who === 's'){ if(h) onCard(p, h, ms); }
        else if(who === 't1'){ var tg = mostHit(hitsAll) || team(opp)[0]; if(tg) onCard(p, tg, ms); }
        else if(who === 'ah'){
          if(bn === '異界之力') sfx(['sfx-recharge', .8]);
          list = team(side).filter(function(x){ return x !== h; });
          for(j = 0; j < list.length; j++) onCard(p, list[j], ms);
          for(j = 0; j < S.extra.length; j++){ (function(x){ setTimeout(function(){ onCard(p, x, ms); }, ms * 0.7); })(S.extra[j]); }
        }
        else if(who.slice(0, 2) === 'tm'){
          var n = +who.slice(2) || 1;
          list = hitsAll.slice();
          if(bn === '天穹裂空・萬矢歸墟'){ var u = uniq(list); list = u.slice(1, 4); n = list.length; }
          else if(!list.length) list = team(opp);
          var gap = n > 6 ? 150 : 280;
          for(j = 0; j < n && list.length; j++){ (function(x, dj){ setTimeout(function(){ onCard(p, x, ms); }, dj); })(list[j % list.length], j * gap); }
        }
      }, delay);
    })(segs[i], t, i);
    var nx = segs[i + 1]; if(!nx) break;
    var cur = segs[i], dur = cur[2];
    if(cur[1].slice(0, 2) === 'tm'){ var nn = +cur[1].slice(2) || 1; dur = (nn - 1) * (nn > 6 ? 150 : 280) + dur * 0.6; }
    t += Math.max(500, dur * 0.55);
  }
  /* 張飛：真的被暈眩的敵人再播通用「暈眩」模板 */
  if(bn === '喝斷長坂橋' && r){
    setTimeout(function(){ var o = team(opp), k; for(k = 0; k < o.length; k++){ if(stunned(o[k]) && r.st0.indexOf(o[k]) < 0) onCard('tpl/T19', o[k], (D.TPL.T19 || [1, 1200])[1]); } }, t + 900);
  }
}

/* ── 預先下載：每 3 秒看一次戰場上有哪些英雄，抓他們的模板與爆發（一次一支，不搶頻寬） ── */
var _pre = {}, _q = [], _qBusy = false;
function enqueue(p){ if(_pre[p]) return; _pre[p] = 1; _q.push(p); pump(); }
function pump(){
  if(_qBusy || !_q.length) return;
  try{ if(window._lxpsIsIOS && window._lxpsLastTapAt && Date.now() - window._lxpsLastTapAt < 3000){ setTimeout(pump, 1500); return; } }catch(e){}
  _qBusy = true; var p = _q.shift();
  load(p, function(){ _qBusy = false; setTimeout(pump, 120); });
}
FX.preloadHero = function(h){
  if(off() || !h || !h.name) return;
  var k, s, j;
  for(k in D.SK){ if(D.SK.hasOwnProperty(k) && k.indexOf(h.name + '|') === 0){ s = D.SK[k];
    for(j = 0; j < s.length; j++){ if(s[j] === 1) continue; if(s[j].charAt(0) === 'F'){ var el = ELT[elemOf(h)]; enqueue('tpl/' + (s[j].charAt(1) === 'A' ? el[1] : el[0])); } else enqueue('tpl/' + s[j].slice(0, 3)); } } }
  try{ var bd = (typeof BURST_DB !== 'undefined') ? BURST_DB[h.name] : null, bn = bd && bd.n;
    if(bn && D.BN[bn]){ for(j = 0; j < D.BN[bn].length; j++) enqueue('burst/' + D.BN[bn][j][0]); }
    else if(bn && typeof BURST_GIF_DB !== 'undefined' && BURST_GIF_DB[bn]){ var u = FX.webpFor(BURST_GIF_DB[bn].url, bn); if(u){ var m = u.match(/fx\/(rm\/[^?]+)\.webp$/); if(m) enqueue(decodeURIComponent(m[1])); } }
  }catch(e){}
};
setInterval(function(){
  try{
    if(off() || typeof G === 'undefined' || !G) return;
    var a = (G.p1 || []).concat(G.p2 || []), i;
    for(i = 0; i < a.length; i++){ if(a[i] && a[i].name && !_pre['h:' + a[i].name + ':' + (a[i].element || '')]){ _pre['h:' + a[i].name + ':' + (a[i].element || '')] = 1; FX.preloadHero(a[i]); } }
  }catch(e){}
}, 3000);
})();
