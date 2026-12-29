/* skill_fx.js — 小英雄大對抗 技能／極限爆發 WebP 特效播放器（v5.492.0 起）
 * ★ 2026-11-30 老師裁定：34 支通用模板、80 支現有 GIF 重做 WebP、38 位極限爆發新畫，接進冒險模式（大對抗）。
 *   ・S1/S2：依「技能→模板→播放位置對照表」播模板 WebP，取代手寫粒子特效，原音效保留；沒有手寫特效的技能用模板預設音效。
 *   ・極限爆發：重做的 GIF 換成同名 WebP（播法不變）；38 位新畫的爆發不再播全螢幕 GIF，改依段落疊在戰場卡上（影片播完後）。
 *   ・WebP 讀不到／瀏覽器不支援 → 自動退回原本的 GIF 與粒子特效（不黑畫面、不卡回合）。
 * ★ ES5（之後小遊戲、荒島也會載入同一支）。素材在 repo 的 fx/tpl、fx/rm、fx/burst，同源相對路徑、走 SW 素材快取（永不刪）。
 */
(function(){
'use strict';
var D = {"SK":{"幼兒園小孩|大聲啼哭":["FAez"],"幼兒園小孩|午睡時間":["T22e1","T26s"],"動物學家|動物召喚":["F1e1","T33a1"],"動物學家|動物守護":["T29az"],"凡人|模仿":["T34s"],"占星師|命運塔羅牌":["T33s"],"占星師|轉禍為福":["T29az"],"軍師|出奇制勝":["T34s"],"軍師|兵貴神速之計":["T28a1"],"神偷|盜取":["T34s"],"神偷|急速閃躲":["T28s"],"吸血鬼|靈魂收割":["T17e1","T24s"],"吸血鬼|召喚蝙蝠群":["F1eh"],"陰陽師|朱雀召喚":["FAez","T33s"],"陰陽師|青龍召喚":["FAez","T33s"],"時空法師|時間暫停":["T21ez"],"時空法師|時間倒轉":["T34s"],"學者|歷史的教訓":["F1e1"],"木靈使|神之賜福":["T24a1"],"機械師|定時炸彈":["F1e1"],"機械師|亂槍射擊":["F1eh"],"大力士|泰山壓頂":["T11e1"],"守衛|仁王挺立":["T28s"],"刺客|潛行暗殺":["T17e1"],"刺客|隱身療傷":["T24s"],"舞者|熱情之舞":["T29az"],"舞者|魅惑之舞":["T22e1"],"劍士|迅雷連斬":["T09e1"],"劍士|刀背擊":["T19e1"],"祭司|救贖神光":["T31a1"],"祭司|治癒之風":["T25az"],"聖騎士|神聖鎚擊":["T15e1","T24a1"],"聖騎士|聖殿領域":["T29az"],"煉金術師|賢者之石":["T31a1"],"吟遊詩人|搖籃曲":["T22ez"],"吟遊詩人|天堂樂章":["T32az"],"火法師|火焰球":["T01e1"],"火法師|地獄之火":["T02ez"],"冰法師|冰凍之矛":["T05e1"],"冰法師|暴風雪":["T06ez"],"雷法師|連鎖閃電":["T09eh"],"雷法師|麻痺落雷":["T09e1"],"光法師|日月同輝":["T16ez","T25az"],"光法師|極限閃光":["T23e1"],"暗法師|死亡宣告":["T23e1"],"暗法師|黑暗封印":["T21e1"],"神射手|瞄準射擊":["F1e1"],"神射手|天羅地網":["F1e1"],"武鬥家|降龍伏虎拳":["F1e1"],"警長|物品查封":["T21ez"],"小力|忠犬守護":["T28s"],"籃球隊員|三分投射":["F1e1","T28s"],"籃球隊員|運球":["T29az"],"直笛團員|不熟練習曲":["FAez"],"直笛團員|餘音繞樑":["T23ez","T25az"],"田徑隊員|接力傳遞":["F1e1"],"電腦繪圖師|圖層隱藏":["FAez"],"電腦繪圖師|色彩噴濺":["T29az"],"程式設計師|邏輯優化":["T30a1"],"弦樂團員|小星星變奏曲":["T16ez"],"弦樂團員|雙小提琴協奏曲":["T31a1"],"小劇團員|變臉戲法":["F1e1","T28s"],"小劇團員|舞台聚光燈":["T23e1"],"巫女|神籤":["T24a1"],"巫女|破魔矢":["T15e1"],"大天狗|疾風團扇擊":["T07e1"],"大天狗|風捲殘雲":["T08ez"],"玉藻前|九尾狐火":["T01eh"],"玉藻前|妖狐幻惑":["FAez","T26s"],"酒吞童子|鬼力橫掃":["T18ez"],"酒吞童子|乾杯":["T25az"],"窮奇|巨爪攻擊":["F1e1",1],"窮奇|死亡之吼":["T18ez",1],"科技生化人|機械爪":["F1e1",1],"科技生化人|科技能量":["T25az",1],"鋁合金暴龍|超能衝鋒":["F1e1",1],"鋁合金暴龍|炸彈四重奏":["F1e1","T24a1",1],"超鬼神王|暗黑洞":["T18ez",1],"超鬼神王|鮮紅舌頭":["T23ez",1],"雙星姊妹|星手保護":["T31a1",1],"雙星姊妹|流星降雨":["T03e1",1],"暗魔將·血|血劍·防":["T29az",1],"暗魔將·血|血劍·攻":["T18ez",1],"死靈法師|冥佑":["T28s",1],"死靈法師|死者轉生":["T31a1",1],"布奶鳥獸|拆家":["FAez","T26s",1],"布奶鳥獸|布奶的保護":["T31a1",1],"炸彈客|炸彈投擲":["F1e1",1],"炸彈客|炸彈連續投擲":["F1e1",1],"紅色玩家|瞬殺":["F1e1",1],"紅色玩家|反域":["T29az",1],"地府酋長|支配鎖鍊":["F1e1",1],"地府酋長|血色風暴":["T18ez",1],"救醫馬|馬上救你一命":["T24a1",1],"救醫馬|等死不救":["T17e1",1],"水狐|水精靈合奏":["T03eh","T31a1",1],"水狐|蛟龍出海":["T04ez","T33s",1],"米鈴|鈴音淨化":["F1e1","T31a1",1],"米鈴|女僕們的整潔活動":["F1eh","T30az",1],"學霸(轉學生)|五科滿分考卷":["F1e1",1],"學霸(轉學生)|下課時光":["T25az",1],"天神宙斯|驚雷":["T09eh",1],"天神宙斯|雷鳴":["T09e1",1],"維京海盜船長|龍飛鳳舞火炮轟擊":["T01eh",1],"維京海盜船長|鎖定目標":["T23e1",1],"武器精靈|斧頭重擊":["F1e1"],"武器精靈|弓弩連射":["F1e1"],"神槍手|迴旋子彈":["T07e1"],"神槍手|多重掃射":["F1eh"],"火柴人|燃燒的火柴盒":["T01e1",1],"火柴人|保持正能量":["T32az",1],"青炎龍王|青炎爆破":["T02ez",1],"鳳凰|苦痛灼燒":["T01e1","T31s",1],"鳳凰|焚風淨滅":["T02ez",1],"操偶師|傀儡守護":["T27az",1],"操偶師|火箭拳":["T01e1",1],"菇女|滿血菇":["T31a1",1],"菇女|極限菇":["T28a1",1],"小丑|恐怖禮炮":["T01e1",1],"小丑|魔術大槌":["T17e1","T28s",1],"美人魚‧角角|水花":["T03e1",1],"美人魚‧角角|水箭之雨":["T04ez",1],"火爆女|一擊必殺":["F1e1",1],"火爆女|超級射線":["T04ez",1],"幽幽|惡鬼撲食":["F1e1",1],"幽幽|暗行":["T28s",1],"網路駭客|攻陷防火牆":["T23e1","T26s",1],"網路駭客|強化BUG":["T23ez",1],"死神|死亡連擊":["T17e1",1],"死神|死亡劈砍":["T17e1",1],"地獄將軍|捨命揮斬":["F1e1",1],"地獄將軍|將軍的守護":["T32az",1],"魔界花使‧朱玥|四季輪轉":["T29az",1],"魔界花使‧朱玥|寄生":["T23e1","T24a1",1],"小鬼貓與兔|烈日貓抓":["T15eh",1],"小鬼貓與兔|月影兔咬":["T17eh",1],"風術士|風恆之星":["T25az",1],"風術士|蝴蝶效應":["T29az",1],"我的豚豚|可愛攻攻攻攻攻擊":["F1e1",1],"機關王雙人組|機關連結":["T29az",1],"機關王雙人組|重力加速攻擊":["F1e1",1],"雅典娜|進攻號令":["F1e1",1],"雅典娜|新生的誕生":["T31a1",1],"阿蘇火山龍王|龍神分身術":["T25az",1],"阿蘇火山龍王|火山噴發":["T01e1",1],"主神奧汀|岡格尼爾的制裁":["F1e1",1],"主神奧汀|英靈殿的守望者":["T23ez",1],"究極神兵|破盾神槍":["F1e1","T28s",1],"究極神兵|神兵四連砲":["F1e1",1],"天照大神|日暮":["T29az",1],"天照大神|烈日":["T23ez","T29az",1],"月讀大神|弦月":["T17e1",1],"月讀大神|滿月":["T18ez",1],"媽祖|平浪":["T25az"],"媽祖|順風令":["T30az"],"鄭成功|破城砲":["T01e1"],"鄭成功|艦隊齊射":["T01e1"],"法老王|王權法杖":["T15e1",1],"法老王|黃沙風暴":["T16ez","T33s",1],"埃及豔后|魅惑之吻":["T17e1",1],"埃及豔后|蛇與蜜":["T25az",1],"喚龍使‧蜜鶴林|天青龍召喚":["F1eh","T33s",1],"喚龍使‧蜜鶴林|杳杳香魂":["T18ez",1],"鐵匠|武器精煉強化":["T29az",1],"鐵匠|防具精煉強化":["T29az",1],"偵探|名偵探的凝視":["T21e1",1],"魔法少女|愛心光束":["T15e1",1],"魔法少女|星之願":["T29az",1],"偶像歌手|元氣應援歌":["T25az",1],"偶像歌手|雙人合聲":["T28a1",1],"點心師傅|現烤馬卡龍":["T24a1",1],"點心師傅|甜點融合":["T34s",1],"漫畫家|速寫定格":["T17e1",1],"漫畫家|名場面重現":["T17e1",1],"美容師|煥然一新":["T24a1",1],"美容師|色彩診斷":["T24a1",1],"主廚|中華鐵鍋":["T26s",1],"主廚|三道式套餐":["T25az",1],"太空人|無重力漂浮":["T07e1",1],"太空人|重力反轉":["T28a1",1],"熔岩巨人|熔岩巨砲":["T11eh",1],"熔岩巨人|烈焰力場":["T26s",1],"拘留者|神刃之力":["F1e1",1],"科學發明家|即刻發明":["T28s",1],"電腦老師|螢幕廣播系統":["T19ez",1],"電腦老師|很難的五大任務攻擊":["F1eh",1],"御雲使‧沐雲雪|浮雲入夢":["T31a1",1],"魔術師|魔術閃光":["T17e1","T24s",1],"魔術師|表演魔術":["T19ez",1],"聖冥法師|死之轉刃":["T19e1",1],"聖冥法師|生與死的洗禮":["T18ez","T31a1",1],"大刀勇士|霸道裂地斬":["F1e1",1],"大刀勇士|勇士決勝之力":["F1eh","T24a1",1],"炎火超少女|怒火連環拳":["T01eh",1],"貓人族長|雷精靈風暴":["T09eh",1],"貓人族長|冰精靈守護":["T29az",1],"幽魂暗狐|殘影抓擊":["T17e1",1],"幽魂暗狐|魂飛魄散擊":["T17e1",1],"麻吉喵‧Nico|Nico保護你":["T26a1",1],"哪吒|風火輪‧連環踏":["T01e1",1],"哪吒|乾坤圈":["T02ez",1],"孫悟空|如意金箍棒":["T07eh",1],"孫悟空|七十二變":["T34s",1],"關羽|青龍斬":["T07e1",1],"關羽|單刀赴會":["T07e1",1],"姜子牙|打神鞭":["T15e1",1],"姜子牙|封神符詔":["T21ez",1],"牛魔王|混天霹靂":["T09e1",1],"牛魔王|牛魔真身":["T12ez","T28s",1],"呂布|方天畫戟":["T07e1",1],"呂布|轅門神射":["T07eh",1],"蚩尤|八十一神兵":["T12ez",1],"蚩尤|風伯雨師":["T04ez",1],"諸葛亮|八陣圖":["T02ez",1],"諸葛亮|諸葛連弩":["T01e1",1],"牡羊星神|五連奪魂斬":["T01e1",1],"牡羊星神|破甲斷擊":["T01e1",1],"金牛星神|巨盾衝擊":["T11e1",1],"金牛星神|仁王不動":["T28s",1],"雙子星神|逆位塔羅":["T23e1",1],"雙子星神|命運轉輪":["T34s",1],"巨蟹星神|潮聲搖籃曲":["T21ez",1],"巨蟹星神|巨蟹庇佑頌":["T32az",1],"獅子星神|烈日連鎖":["T01eh",1],"獅子星神|王座雷霆":["T01e1",1],"處女星神|豐收神光":["T31a1",1],"處女星神|淨土之風":["T25az",1],"天秤星神|天秤查封令":["T21ez",1],"天秤星神|秩序制裁":["T23e1",1],"天蠍星神|劇毒尾刺":["T03e1",1],"天蠍星神|暗影潛遁":["T24s",1],"射手星神|疾風連矢":["T01eh",1],"射手星神|貫心穿透箭":["T01eh",1],"摩羯星神|山嶽衝撞":["T11e1",1],"摩羯星神|龍岩逆鱗":["T28s",1],"水瓶星神|逆天封流":["T07e1",1],"水瓶星神|顛倒乾坤":["T23ez",1],"雙魚星神|迷幻月光":["T03e1",1],"雙魚星神|深淵幻光":["T23e1",1],"楊戩|天眼神光":["T15e1",1],"楊戩|神犬撲咬":["T15eh",1],"劉備|仁德之心":["T24a1",1],"劉備|雙股劍":["T13e1",1],"張飛|丈八蛇矛":["T11e1",1],"張飛|斷橋怒吼":["T28s",1],"趙雲|龍膽亮銀槍":["T07eh",1],"趙雲|七進七出":["T07e1","T28s",1],"唐三藏|緊箍真言":["T15e1",1],"唐三藏|慈悲普渡":["T25az",1],"豬八戒|九齒釘鈀":["T03e1",1],"豬八戒|天蓬吃飽飽":["T25az",1],"沙悟淨|降妖寶杖":["T11e1",1],"沙悟淨|流沙捲浪":["T04ez","T30s",1],"主角|三分投射":["F1e1","T28s"],"主角|變臉戲法":["F1e1","T28s"],"凡人|以牙還牙":["T34s"],"學者|鑑往知來":["T34s"],"木靈使|獻祭的餘暉":["T34s"],"大力士|不動如山":["T26s"],"守衛|挺身守護":["T26a1"],"煉金術師|道具複製":["T34s"],"警長|警示鳴槍":["T19e1"],"程式設計師|修改代碼":["F1e1"],"青炎龍王|炎之視線":["T28s",1],"麻吉喵‧Nico|喵的厲害":["T23ez"],"武士|迴避反擊":["T28s"],"武士|崛起鬥志":["T28s"],"武鬥家|金鐘罩":["T26s"],"煉丹小藥童|百草採集":["T34s",1],"煉丹小藥童|以毒攻毒":["T34s",1],"拘留者|空間果實":["T34s",1],"科學發明家|發明家的靈感":["T34s",1],"炎火超少女|不滅炎魂":["T34s",1],"凡人|以牙還牙·觸發":["F1e1"],"武士|迴避反擊·觸發":["T28s","F1e1"],"武士|崛起鬥志·觸發":["T28s",1],"學者|鑑往知來·觸發":["F1e1"],"木靈使|獻祭的餘暉·觸發":["F1e1"],"武鬥家|金鐘罩·觸發":["T26s","F1e1"],"小力|愛護校犬·觸發":["T26s",1],"田徑隊員|起跑衝刺·觸發":["T28s",1],"魔劍姬‧伊莉雅|魔皇鬥氣·觸發":["T26s"],"我的豚豚|回聲定位·觸發":["T28s"],"偵探|察覺蛛絲馬跡·觸發":["T21e1",1],"拘留者|空間果實·觸發":["T28s","F1e1"],"科學發明家|發明家的靈感·觸發":["T33s",1],"御雲使‧沐雲雪|軟軟的雲·觸發":["T26s","F1e1"],"炎火超少女|不滅炎魂·觸發":["T01e1"],"煉丹小藥童|以毒攻毒·觸發":["T26s"]},"TPL":{"T01":[1,1050],"T02":[2,1350],"T03":[1,1050],"T04":[2,1350],"T05":[1,1100],"T06":[2,1350],"T07":[1,1050],"T08":[2,1350],"T09":[1,1050],"T10":[2,1350],"T11":[1,1050],"T12":[2,1350],"T13":[1,1050],"T14":[2,1350],"T15":[1,1050],"T16":[2,1350],"T17":[1,1050],"T18":[2,1350],"T19":[1,1200],"T20":[1,1200],"T21":[1,1200],"T22":[1,1200],"T23":[1,1200],"T24":[1,1150],"T25":[2,1400],"T26":[1,1200],"T27":[2,1300],"T28":[1,1150],"T29":[2,1300],"T30":[1,1200],"T31":[1,1250],"T32":[2,1350],"T33":[1,1400],"T34":[1,1100]},"RM":{"真神滷肉飯":2000,"BUG修復":2000,"三道地裂":850,"俠盜飛梭":850,"元素智慧1":950,"冰封末日":650,"刀光":800,"劍神連斬":1250,"動物大軍":1150,"召喚":600,"召喚上古四凶獸":1200,"吸入漩渦門":950,"四聖降臨":1250,"地火爆炸":900,"地球上投":1350,"基因結構":1650,"多火球射線":1500,"大強化":700,"天籟之音":3050,"天雷":550,"太陽火球":1450,"審判光束":850,"怒雷狂襲":850,"持續神聖光芒":6050,"摩天爆破煙火祭":4050,"救救昏倒夥":950,"數位代碼":950,"數位數字飛舞":1650,"日月同輝":1050,"星空祝福":2250,"時空穿梭":450,"時間壓縮":1150,"最後之盾":950,"最終殿堂":2950,"極速閃燃":700,"正義制裁":1950,"死神之鐮":950,"毀滅禁咒":1050,"水龍攻擊":800,"治療特效":700,"泡好一杯茶":350,"泡泡升起":1700,"流星箭雨":1000,"流浪者之歌":1200,"深海大漩渦":950,"漣漪":4300,"火雨":1250,"烈焰爆發":1400,"煙霧爆開":1600,"爆炸地裂":600,"爆炸煙霧2":1200,"璀璨聖光":1050,"生氣的布丁奶茶":700,"真理之門":950,"神威風獵":750,"神木復仇之火":2750,"神樂舞":2400,"神樹恩澤":1100,"神鬼盡滅":500,"禁錮":1150,"禍世邪魅":1850,"紫光籠罩吸收":850,"聖十字光輝":800,"聚氣":1150,"舞動音符":1100,"花瓣飛起":1900,"花草搖曳":2400,"萬物創生":1050,"萬鏡映虛獄":2050,"謝幕掌聲":1200,"負荷超載":1050,"輻射核砲":3000,"逆轉神技":1150,"靈魂收割":2400,"音樂舞動":1150,"飛劍":2250,"駭客程式碼":3450,"鬼王饗宴":600,"魔尊覺醒":1550,"鮮血契約":800,"龍捲風":250},"BN":{"夾尾皺眉":[["B01_enemy_all","ta",1750]],"絕殺灌籃":[["B02_enemy_one","t1",1500],["B02_ally_all","aa",1450]],"無盡長眠":[["B03_enemy_all","ta",1900],["B03_ally_all","aa",1500]],"死神龍王登場":[["B04_enemy_all","ta",1900],["B04_ally_all","aa",1400]],"同生共死":[["B05_enemy_one_光星","t1",1200],["B05_enemy_all_暗星","ta",1750]],"超級大爆炸":[["B06_enemy_all","ta",2000]],"刀山火海":[["B07_enemy_all","ta",1850],["B07_enemy_one","t1",1400]],"海盜威能":[["B08_enemy_all","ta",1750],["B08_self","s",1400]],"火焰神槍":[["B09_enemy_hit","tm4",1000]],"魁儡城牆":[["B10_ally_all","aa",1900]],"百萬水箭共鳴曲":[["B11_enemy_hit","tm10",800],["B11_ally_all","aa",1550]],"惡夢遊魂":[["B12_enemy_all","ta",1850],["B12_ally_all","aa",1500]],"貓兔齊抓咬":[["B13_enemy_one","t1",1900]],"超可愛暴擊":[["B14_enemy_hit","tm2",1200]],"諸神的黃昏":[["B15_ally_all","aa",1400],["B15_enemy_all","ta",2000]],"究極神兵・天穹裂光":[["B16_enemy_all","ta",1900],["B16_ally_all","aa",1400]],"聖母護世":[["B17_ally_all","aa",1950],["B17_enemy_all","ta",1950]],"裝備破壞奧義":[["B18_enemy_one","t1",1750]],"犯人就是——你！":[["B19_enemy_one","t1",2000]],"神農百寶囊":[["B20_ally_all","aa",2100]],"奇蹟・閃耀星光砲":[["B21_enemy_one","t1",1850],["B21_self","s",1500]],"夢幻甜點塔":[["B22_ally_all","aa",2200]],"完結篇・跨頁大格":[["B23_enemy_all","ta",2100]],"霞蔚雲蒸":[["B24_ally_all","aa",2300]],"怎麼樣?看看我的厲害!":[["B25_enemy_one","t1",2600],["B25_self","s",1450]],"無雙・戟舞八方":[["B26_enemy_hit","tm8",1100]],"涿鹿風暴":[["B27_enemy_all","ta",2300]],"借東風・火燒赤壁":[["B28_enemy_all","ta",2300],["B28_ally_all","aa",2000]],"大地審判":[["B29_self","s",1900],["B29_ally_all","aa",1650]],"星命輪迴":[["B30_enemy_one","t1",2100],["B30_enemy_all","ta",1800]],"至公審判":[["B31_enemy_one","t1",2200],["B31_enemy_all","ta",1750],["B31_ally_all","aa",1350]],"星蠍絕殺":[["B32_enemy_one","t1",1950],["B32_enemy_all","ta",1900]],"天穹裂空・萬矢歸墟":[["B33_enemy_one","t1",2000],["B33_enemy_hit","tm3",750]],"千仞崩岩":[["B34_enemy_all","ta",2200],["B34_self","s",1650]],"星海覆滅・時代革新":[["B35_enemy_all","ta",2400]],"喝斷長坂橋":[["B36_enemy_all","ta",2200],["B36_self","s",1500]],"天界彩繪．毀滅與重生":[["B37_enemy_one","t1",2000],["B37_ally_all","aa",2400]],"異界之力":[["B38_self","s",1500],["B38_ally_hit","ah",1250]]},"SK2":["大聲啼哭","午睡時間","動物召喚","動物守護","模仿","命運塔羅牌","轉禍為福","出奇制勝","兵貴神速之計","盜取","急速閃躲","靈魂收割","召喚蝙蝠群","朱雀召喚","青龍召喚","時間暫停","時間倒轉","歷史的教訓","神之賜福","定時炸彈","亂槍射擊","泰山壓頂","仁王挺立","潛行暗殺","隱身療傷","熱情之舞","魅惑之舞","迅雷連斬","刀背擊","救贖神光","治癒之風","神聖鎚擊","聖殿領域","賢者之石","搖籃曲","天堂樂章","火焰球","地獄之火","冰凍之矛","暴風雪","連鎖閃電","麻痺落雷","日月同輝","極限閃光","死亡宣告","黑暗封印","瞄準射擊","天羅地網","降龍伏虎拳","物品查封","忠犬守護","運球","不熟練習曲","餘音繞樑","接力傳遞","圖層隱藏","色彩噴濺","邏輯優化","小星星變奏曲","雙小提琴協奏曲","舞台聚光燈","神籤","破魔矢","疾風團扇擊","風捲殘雲","九尾狐火","妖狐幻惑","鬼力橫掃","乾杯","巨爪攻擊","死亡之吼","機械爪","科技能量","超能衝鋒","炸彈四重奏","暗黑洞","鮮紅舌頭","星手保護","流星降雨","血劍·防","血劍·攻","冥佑","死者轉生","拆家","布奶的保護","炸彈投擲","炸彈連續投擲","瞬殺","反域","支配鎖鍊","血色風暴","馬上救你一命","等死不救","水精靈合奏","蛟龍出海","鈴音淨化","女僕們的整潔活動","五科滿分考卷","下課時光","驚雷","雷鳴","龍飛鳳舞火炮轟擊","鎖定目標","斧頭重擊","弓弩連射","迴旋子彈","多重掃射","燃燒的火柴盒","保持正能量","青炎爆破","苦痛灼燒","焚風淨滅","傀儡守護","火箭拳","滿血菇","極限菇","恐怖禮炮","魔術大槌","水花","水箭之雨","一擊必殺","超級射線","惡鬼撲食","暗行","攻陷防火牆","強化BUG","死亡連擊","死亡劈砍","捨命揮斬","將軍的守護","四季輪轉","寄生","烈日貓抓","月影兔咬","風恆之星","蝴蝶效應","可愛攻攻攻攻攻擊","機關連結","重力加速攻擊","進攻號令","新生的誕生","龍神分身術","火山噴發","岡格尼爾的制裁","英靈殿的守望者","破盾神槍","神兵四連砲","日暮","烈日","弦月","滿月","平浪","順風令","破城砲","艦隊齊射","王權法杖","黃沙風暴","魅惑之吻","蛇與蜜","天青龍召喚","杳杳香魂","武器精煉強化","防具精煉強化","名偵探的凝視","愛心光束","星之願","元氣應援歌","雙人合聲","現烤馬卡龍","甜點融合","速寫定格","名場面重現","煥然一新","色彩診斷","中華鐵鍋","三道式套餐","無重力漂浮","重力反轉","熔岩巨砲","烈焰力場","神刃之力","即刻發明","螢幕廣播系統","很難的五大任務攻擊","浮雲入夢","魔術閃光","表演魔術","死之轉刃","生與死的洗禮","霸道裂地斬","勇士決勝之力","怒火連環拳","雷精靈風暴","冰精靈守護","殘影抓擊","魂飛魄散擊","Nico保護你","風火輪‧連環踏","乾坤圈","如意金箍棒","七十二變","青龍斬","單刀赴會","打神鞭","封神符詔","混天霹靂","牛魔真身","方天畫戟","轅門神射","八十一神兵","風伯雨師","八陣圖","諸葛連弩","五連奪魂斬","破甲斷擊","巨盾衝擊","仁王不動","逆位塔羅","命運轉輪","潮聲搖籃曲","巨蟹庇佑頌","烈日連鎖","王座雷霆","豐收神光","淨土之風","天秤查封令","秩序制裁","劇毒尾刺","暗影潛遁","疾風連矢","貫心穿透箭","山嶽衝撞","龍岩逆鱗","逆天封流","顛倒乾坤","迷幻月光","深淵幻光","天眼神光","神犬撲咬","仁德之心","雙股劍","丈八蛇矛","斷橋怒吼","龍膽亮銀槍","七進七出","緊箍真言","慈悲普渡","九齒釘鈀","天蓬吃飽飽","降妖寶杖","流沙捲浪"]};
/* ★ v5.541.0 台灣部族傳說勇士 6 位 S1/S2 → 模板對照(玩家英雄要明列,不走 BOSS 自動對應) */
(function(){ var A = {"射日勇士・瓦旦|雙日之箭": ["T01eh", "T22e1"], "射日勇士・瓦旦|長征之路": ["T24s", "T28s"], "玉山取火獵人・比勇|銜火歸來": ["T25az", "T30az"], "玉山取火獵人・比勇|螃蟹斷蛇": ["T03e1", "T23e1"], "海岸守護勇士・馬耀|浪潮圍網": ["T04ez", "T23ez"], "海岸守護勇士・馬耀|芒草結": ["T27az"], "五年祭刺球手・拉瓦斯|連刺藤球": ["T07eh", "T23e1", "T29az"], "五年祭刺球手・拉瓦斯|竹竿高舉": ["T28s", "T26s"], "鬼湖百合公主・巴冷|鬼湖之霧": ["T27az", "T23ez"], "鬼湖百合公主・巴冷|蛇王之盾": ["T24a1", "T26a1"], "拼板舟飛魚勇士・希瑪拉歐|拼板舟衝浪": ["T03e1", "T26s"], "拼板舟飛魚勇士・希瑪拉歐|黑翅飛魚群": ["T03eh"]}; for(var k in A){ if(A.hasOwnProperty(k)) D.SK[k] = A[k]; } })();
/* ★ 學生設計 SSR 五位(5年4班)S1/S2 → 模板對照(與 game_battle.js CN2X 專屬畫布特效疊加) */
(function(){ var A = {"蒸氣龐克未來機械人|機械熱能劍（斬）": ["T01eh"], "蒸氣龐克未來機械人|機械熱能劍（刺）": ["T02e1"], "史萊姆人|黏住他": ["T13e1"], "史萊姆人|分身": ["T14s"], "科展小組|彩虹花計": ["T15ez"], "科展小組|獎狀太亮了！": ["T16e1"], "血紅戰甲|赤焰鐵拳": ["T01e1"], "血紅戰甲|血祭波動": ["T02eh"], "釘子手|釘子大炮": ["T11e1"], "釘子手|釘子手": ["T12e1"]}; for(var k in A){ if(A.hasOwnProperty(k)) D.SK[k] = A[k]; } })();
/* ★ hq/mainfx(老師 12-23 特效總檢查第 4 筆)對照表漏登的技能 → 補上最貼近內容的現成模板(不用新圖)。
   被動技能平常走「·觸發」鍵;這裡補的是「主動施放/直接呼叫」時用的鍵,兩邊都有才不會出現「沒有任何特效」。結尾的 1 = 這招沒有手寫音效,播模板預設音效。 */
(function(){ var A = {"御雲使‧沐雲雪|軟軟的雲": ["T26s"], "偵探|察覺蛛絲馬跡": ["T21e1", 1], "小力|愛護校犬": ["T24s"], "田徑隊員|起跑衝刺": ["T28s"],
  "我的豚豚|回聲定位": ["T26s"], "藝天使．克雷爾|七彩天使神光": ["T35a1"], "魔劍姬‧伊莉雅|神魔滅殺": ["T17e1", "T23e1"], "魔劍姬‧伊莉雅|魔皇鬥氣": ["T28s"],
  "寶箱怪|箱底抹油": ["T34s"], "行走的二宮尊德像|書卷疾走": ["T34s", 1], "仙人掌怪|針狀葉": ["T26s", 1], "仙人掌怪|針狀葉·觸發": ["T13e1"],
  "大小姐·蕾歐娜|千金一擲": ["T15e1"], "大小姐·蕾歐娜|大小姐的施捨": ["T25az"]};
  for(var k in A){ if(A.hasOwnProperty(k) && !D.SK[k]) D.SK[k] = A[k]; } })();
/* ★ hq/mainfx(第 5、16 筆)沒有爆發動畫層的七隻龍王、還在放大舊 GIF 的蕾歐娜 → 用現成模板組一套爆發動畫(疊在戰場卡上):
   先播該屬性的「全體」模板鋪滿敵方,再在每個被打到的人身上播對應狀態(燃燒/中毒/暈眩/冰凍/詛咒/封印)的模板。
   路徑以 tpl/ 開頭 = 從 fx/tpl 讀(不是 fx/burst);'th' = 每個被打到的人各播一次。 */
(function(){ var A = {
  "天崩之炎": [["tpl/T02", "ta", 1350], ["tpl/T23", "th", 1200]],
  "翠龍·萬藤絞殺": [["tpl/T14", "ta", 1350], ["tpl/T23", "th", 1200]],
  "天動地裂": [["tpl/T12", "ta", 1350], ["tpl/T19", "th", 1200]],
  "絕對零度·冰封終焉": [["tpl/T06", "ta", 1350], ["tpl/T20", "th", 1200]],
  "黃泉之門·萬魂歸冥": [["tpl/T18", "ta", 1350], ["tpl/T23", "th", 1200]],
  "高天原·神罰降世": [["tpl/T16", "ta", 1350], ["tpl/T21", "th", 1200]],
  "銀河崩壞·創世終焉": [["tpl/T18", "ta", 1350], ["tpl/T16", "ta", 1350], ["tpl/T19", "th", 1200]],
  "全部買下來！": [["tpl/T16", "ta", 1350], ["tpl/T25", "aa", 1400], ["tpl/T27", "aa", 1300]]};
  for(var k in A){ if(A.hasOwnProperty(k) && !D.BN[k]) D.BN[k] = A[k]; } })();
// 依英雄與技能配對，避免同名技能互相覆蓋。
for(const H of window._STU7?.heroes || []){
  const pair = {mona:['T13e1','T02e1'],solfall:['T11e1','T15ez'],voidgod:['T01eh','T02eh'],
    striker:['T14s','T14s'],hexdoll:['T01e1','T02eh'],locklord:['T13e1','T16e1'],mooncap:['T11e1','T02e1']}[H.id];
  D.SK[H.name+'|'+H.s1.n]=[pair[0]];
  D.SK[H.name+'|'+H.s2.n]=[pair[1]];
}
var FX = window.LXPS_FX = window.LXPS_FX || {};
FX.ver = 'v5.527.0';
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
/* ★ 12-25 新版手繪圖(Codex 12-23 主遊戲特效請求,已驗收):呼叫端照舊用原本的名字(tpl/T01、hit/H_ice…),只有「實際下載的檔」換成新檔名。
   學生裝置會永久快取舊圖,所以一律新檔名、舊檔保留(幻境迷宮自己讀 fx/tpl/T01 等舊檔,不受影響);新檔讀不到就退回舊檔一次。
   H_fire 的新版退件,維持原圖。 */
var V2 = {
  /* ★ v5.888.0 老師 12-25「比較 gif 和新特效,挑比較好看、符合角色的」:下面改用原 GIF 重新放大修邊的 _g 版(原本的補影格版有綠邊、殘影) */
  'rm/三道地裂':'rm/三道地裂_g',  'rm/俠盜飛梭':'rm/俠盜飛梭_g',  'rm/元素智慧1':'rm/元素智慧1_g',
  'rm/冰封末日':'rm/冰封末日_g',  'rm/刀光':'rm/刀光_g',  'rm/劍神連斬':'rm/劍神連斬_g',
  'rm/動物大軍':'rm/動物大軍_g',  'rm/召喚':'rm/召喚_g',  'rm/吸入漩渦門':'rm/吸入漩渦門_g',
  'rm/四聖降臨':'rm/四聖降臨_g',  'rm/天雷':'rm/天雷_g',  'rm/怒雷狂襲':'rm/怒雷狂襲_g',
  'rm/數位數字飛舞':'rm/數位數字飛舞_g',  'rm/星空祝福':'rm/星空祝福_g',  'rm/時空穿梭':'rm/時空穿梭_g',
  'rm/時間壓縮':'rm/時間壓縮_g',  'rm/正義制裁':'rm/正義制裁_g',  'rm/死神之鐮':'rm/死神之鐮_g',
  'rm/水龍攻擊':'rm/水龍攻擊_g',  'rm/泡好一杯茶':'rm/泡好一杯茶_g',  'rm/泡泡升起':'rm/泡泡升起_g',
  'rm/流星箭雨':'rm/流星箭雨_g',  'rm/流浪者之歌':'rm/流浪者之歌_g',
  'rm/煙霧爆開':'rm/煙霧爆開_g',  'rm/生氣的布丁奶茶':'rm/生氣的布丁奶茶_g',  'rm/神威風獵':'rm/神威風獵_g',
  'rm/神木復仇之火':'rm/神木復仇之火_g',  'rm/神樹恩澤':'rm/神樹恩澤_g',  'rm/神鬼盡滅':'rm/神鬼盡滅_g',
  'rm/紫光籠罩吸收':'rm/紫光籠罩吸收_g',  'rm/舞動音符':'rm/舞動音符_g',  'rm/花草搖曳':'rm/花草搖曳_g',
  'rm/鬼王饗宴':'rm/鬼王饗宴_g',  'rm/鮮血契約':'rm/鮮血契約_g',  'rm/龍捲風':'rm/龍捲風_g', 'rm/輻射核砲':'rm/輻射核砲_g', 'rm/真神滷肉飯':'rm/真神滷肉飯_g',
  /* GPT 舊特效重畫第一批 */ 'burst/B37_enemy_one':'burst/B37_enemy_one_v2', 'tpl/T28':'tpl/T28_v2', 'tpl/T23':'tpl/T23_v2', 'tpl/T34':'tpl/T34_v2', 'tpl/T24':'tpl/T24_v2', 'tpl/T26':'tpl/T26_v2', 'tpl/T17':'tpl/T17_v2', 'tpl/T31':'tpl/T31_v2', 'tpl/T07':'tpl/T07_v2', 'tpl/T33':'tpl/T33_v2', 'tpl/T03':'tpl/T03_v2', 'tpl/T19':'tpl/T19_v2', 'tpl/T30':'tpl/T30_v2', 'tpl/T04':'tpl/T04_v2', 'tpl/T02':'tpl/T02_v2',
  /* ★ v5.896.0 GPT 舊特效重畫第二批(12-27 審過 11 支) */ 'tpl/T05':'tpl/T05_v2', 'tpl/T09':'tpl/T09_v2', 'tpl/T12':'tpl/T12_v2', 'tpl/T13':'tpl/T13_v2', 'tpl/T20':'tpl/T20_v2', 'tpl/T22':'tpl/T22_v2', 'hit/H_dark':'hit/H_dark_v2', 'hit/H_wind':'hit/H_wind_v2', 'hit/H_slash':'hit/H_slash_v2', 'hit/P_burst':'hit/P_burst_v2', 'hit/R_ring':'hit/R_ring_v2',
 'tpl/T01':'tpl/T01_v2', 'tpl/T11':'tpl/T11_v2', 'tpl/T15':'tpl/T15_v2', 'tpl/T21':'tpl/T21_v2',
  'hit/H_earth':'hit/H_earth_v2', 'hit/H_grass':'hit/H_grass_v2', 'hit/H_ice':'hit/H_ice_v2', 'hit/H_light':'hit/H_light_v2',
  'hit/H_thunder':'hit/H_thunder_v2', 'hit/H_water':'hit/H_water_v2', 'hit/H_spark':'hit/H_spark_v2',
  'tpl/T35':'n4/clair_s1', 'tpl/T36':'n4/clair_s1_revive' };   /* T35/T36 = 藝天使「七彩天使神光」專屬(治療/救回倒下的隊友) 老師 12-25 */
D.TPL.T35 = D.TPL.T36 = [1, 1600]; (FX.extraPre = FX.extraPre || {})['藝天使．克雷爾'] = ['tpl/T36'];
/* ★ 12-25 老師「荒島、迷宮、主遊戲都通用新版視覺特效」:這張表是三個遊戲共用的新版名單(迷宮直接讀 FX.V2;小遊戲因為要能獨立執行,MG_LXFX.V2 放同一份,改這裡要一起改)。
   Codex 交新圖 → 審過 → 只要在表裡加一行「'rm/名稱':'rm/名稱_v2'」就會換。 */
FX.V2 = V2;
/* ★ v5.896.0 老師 12-27「像素版用在迷宮和荒島,主遊戲維持精細版」:像素版放 fx/px/。迷宮讀這張表(優先於 V2);荒島在 minigame_index.html 的 MG_LXFX_V2 放同一份,改這裡要一起改。 */
FX.PX = { 'tpl/T02':'px/tpl/T02', 'tpl/T03':'px/tpl/T03', 'tpl/T04':'px/tpl/T04', 'tpl/T05':'px/tpl/T05', 'tpl/T07':'px/tpl/T07', 'tpl/T09':'px/tpl/T09', 'tpl/T12':'px/tpl/T12', 'tpl/T13':'px/tpl/T13', 'tpl/T17':'px/tpl/T17', 'tpl/T19':'px/tpl/T19', 'tpl/T20':'px/tpl/T20', 'tpl/T22':'px/tpl/T22', 'tpl/T23':'px/tpl/T23', 'tpl/T24':'px/tpl/T24', 'tpl/T26':'px/tpl/T26', 'tpl/T28':'px/tpl/T28', 'tpl/T30':'px/tpl/T30', 'tpl/T31':'px/tpl/T31', 'tpl/T33':'px/tpl/T33', 'tpl/T34':'px/tpl/T34', 'burst/B37_enemy_one':'px/burst/B37_enemy_one' };
function grab(p){ return fetch(fileUrl(p), { credentials:'omit' }).then(function(r){ return (r && r.ok) ? r.blob() : null; }).then(function(b){ return b && b.size > 0 ? b : null; }, function(){ return null; }); }
function load(p, cb){
  if(_blob[p]){ cb(_blob[p]); return; }
  if(_bad[p]){ cb(null); return; }
  if(_wait[p]){ _wait[p].push(cb); return; }
  _wait[p] = [cb];
  var done = function(b){ var a = _wait[p] || []; delete _wait[p]; if(b) _blob[p] = b; else _bad[p] = 1; for(var i = 0; i < a.length; i++){ try{ a[i](b); }catch(e){} } };
  try{
    if(typeof fetch !== 'function'){ done(null); return; }
    grab(V2[p] || p).then(function(b){ return b || !V2[p] ? b : grab(p); }).then(done);
  }catch(e){ done(null); }
}
FX.load = load;

/* ── 畫面座標（#gc 設計座標 1920×1080，跟 cardRect 同一套） ── */
function layer(){ try{ if(typeof ensureFxLayer === 'function') ensureFxLayer(); }catch(e){} return document.getElementById('fx-layer'); }
function rectOf(h){ try{ return (typeof cardRect === 'function') ? cardRect(h) : null; }catch(e){ return null; } }
function sideRect(side){
  var gc = document.getElementById('gc'); if(!gc) return null;
  var RB = window._lxpsRect || function(e){ return e.getBoundingClientRect(); };   /* ★ v5.627.0 同一格畫面共用量測結果(game_battle.js) */
  var gr = RB(gc), sc = gr.width > 0 ? gr.width / 1920 : 1, L = 1e9, R = -1e9, B = -1e9, T = 1e9, n = 0, i, el, r;
  for(i = 0; i < 6; i++){
    el = document.getElementById('card-' + side + '-' + i); if(!el) continue;   /* ★ v5.627.0 藏起來的卡寬度是 0,下一行就會略過(原本多查 offsetParent 會逼瀏覽器重排) */
    r = RB(el); if(r.width <= 0) continue;
    L = Math.min(L, r.left); R = Math.max(R, r.right); B = Math.max(B, r.bottom); T = Math.min(T, r.top); n++;
  }
  if(!n) return null;
  return { x:((L + R) / 2 - gr.left) / sc, w:(R - L) / sc, bottom:(B - gr.top) / sc, top:(T - gr.top) / sc };
}
var _live = 0;
/* x,y = 中心；w = 寬；ms = 顯示時間 */
function show(p, x, y, w, ms, noCap, css, cap){
  if(off() || !p) return;
  if(!noCap){ try{ if(typeof _wbFxCapture === 'function' && typeof _wbFxShouldCapture === 'function' && _wbFxShouldCapture()) _wbFxCapture({ type:'lxpsFx', p:p, x:x, y:y, w:w, ms:ms, c:css || '' }); }catch(e){} }
  load(p, function(b){
    if(!b || _live >= (cap || 10)) return;
    var L = layer(); if(!L) return;
    var u = null; try{ u = URL.createObjectURL(b); }catch(e){ return; }
    var im = document.createElement('img'); _live++;
    im.className = 'lxps-wfx'; im.alt = '';
    im.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:auto;transform:translate(-50%,-50%);pointer-events:none;z-index:5;' + (css || '');
    im.src = u; L.appendChild(im);
    setTimeout(function(){ _live--; try{ im.src = ''; }catch(e){} if(im.parentNode) im.parentNode.removeChild(im); try{ URL.revokeObjectURL(u); }catch(e){} }, (ms || 1200) + 120);
  });
}
FX.replay = function(ev){ if(ev && ev.p) show(ev.p, ev.x, ev.y, ev.w, ev.ms, true, (typeof ev.c === 'string' && /^[a-z0-9\-:;().,% ]*$/i.test(ev.c)) ? ev.c : ''); };
var _cardBig = {};   /* 哪張卡剛播過大模板(技能/爆發):這段時間內不再疊小的命中火花 */
function onCard(p, h, ms, k){ var r = rectOf(h); if(r){ try{ _cardBig[h.side + '-' + h.pos] = Date.now(); }catch(e){} show(p, r.x, r.y, r.w * (k || 1.75), ms); } }
/* ★ hq/mainfx(老師 12-23「簡陋的都改」)技能以外的場合(護盾/普攻/命中/復活/天賦觸發…)共用:
   在一張卡(或畫面某一點)播一支「現成手繪圖」,取代以前手寫的圓點、細線、方框、文字符號。
   ・p = fx/ 底下的路徑(tpl/T26、hit/H_fire、ui/治療特效…);o.k 寬度=卡寬×k(預設 1.1,不超出卡片太多);o.ms 顯示時間
   ・o.hue 色相旋轉(度):同一支圖換顏色用(單一張小圖的 hue-rotate,不是模糊,成本低)
   ・o.light 輕量特效:畫面上已有 6 支(慢裝置 4 支)動畫、或這張卡剛播過大模板,就直接略過(不排隊)
   ・同一張卡同一支圖 o.gap(預設 260ms)內只播一次 ⇒ 連續多段命中不會疊一堆圖
   回傳 true = 這裡處理了(含「太忙所以略過」);false = 播不了(WebP 被關、圖讀不到),呼叫端自己退回舊畫法 */
var _cfLast = {}, _cfN = 0;
function _slow(){ try{ return !!((window._lxpsLiteOn && window._lxpsLiteOn()) || window._lxpsIsTablet); }catch(e){ return false; } }
function hueCss(o){ var c = ''; if(o && o.hue) c += 'filter:hue-rotate(' + Math.round(o.hue) + 'deg);'; if(o && o.z) c += 'z-index:' + (+o.z || 5) + ';'; if(o && o.clip) c += 'clip-path:' + o.clip + ';'; if(o && o.rot != null) c += 'transform:translate(-50%,-50%) rotate(' + Math.round(o.rot) + 'deg);'; return c; }   /* ★ 12-24 o.clip 只露出圖的一部分(聖誕夜爆發：好禮物／壞禮物分到兩隊) */
FX.sideRect = function(side){ return sideRect(side); };
FX.pointFx = function(p, x, y, w, o){
  o = o || {};
  if(off() || !p || _bad[p]) return false;
  var key = 'pt' + Math.round(x / 40) + '_' + Math.round(y / 40) + '|' + p, now = Date.now();
  if(_cfLast[key] && now - _cfLast[key] < (o.gap || 260)) return true;
  if(o.light && _live >= (_slow() ? 4 : 6)) return true;
  if(++_cfN > 400){ _cfLast = {}; _cfN = 0; }
  _cfLast[key] = now;
  show(p, x, y, w, o.ms || 700, false, hueCss(o), o.light ? 8 : 10);
  return true;
};
FX.cardFx = function(p, h, o){
  o = o || {};
  if(off() || !p || !h || _bad[p]) return false;
  var ck = h.side + '-' + h.pos, key = ck + '|' + p, now = Date.now();
  if(_cfLast[key] && now - _cfLast[key] < (o.gap || 260)) return true;
  if(o.light){
    if(_live >= (_slow() ? 4 : 6)) return true;
    if(_cardBig[ck] && now - _cardBig[ck] < 600) return true;
  }
  var r = rectOf(h); if(!r) return false;
  if(++_cfN > 400){ _cfLast = {}; _cfN = 0; }
  _cfLast[key] = now;
  if(o.big) _cardBig[ck] = now;
  show(p, r.x + (o.dx || 0) * r.w, r.y + (o.dy || 0) * r.h, r.w * (o.k || 1.1), o.ms || 1100, false, hueCss(o), o.light ? 8 : 10);
  return true;
};
FX.sideFx = function(p, side, ms){ if(off() || !p || _bad[p]) return false; onSide(p, side, ms || 1300); return true; };
/* 屬性 → 短版命中圖(從 T01～T17 單體模板剪出命中那 0.5 秒,fx/hit/H_*.webp) */
FX.hitFor = function(a){ return (a && ELT[a.element || a.elem]) ? 'hit/H_' + elemOf(a) : 'hit/H_slash'; };   /* ★ 12-25 沒有屬性的角色 → 白色刀光 */
FX.hitEl = function(el){ return ELT[el] ? 'hit/H_' + el : 'hit/H_spark'; };
/* 開戰後先把最常用的幾支抓好(一次一支,不搶頻寬) */
FX.preloadCommon = function(){ if(off()) return; var L = ['hit/H_spark', 'tpl/T26', 'hit/P_burst', 'hit/R_ring'], i; for(i = 0; i < L.length; i++) enqueue(L[i]); };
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
  if(_stuBy === a){ _stuBy = null; return true; }   /* ★ 12-25 同一招剛播了學生英雄專屬圖 → 不再疊通用模板 */
  var segs = D.SK[k], noCase = segs[segs.length - 1] === 1, i, t = 0;
  targets = targets || [];
  var opp = oppOf(a.side), en = [], al = [], seen = [];
  for(i = 0; i < targets.length; i++){ var x = targets[i]; if(!x || seen.indexOf(x) >= 0) continue; seen.push(x); if(x.side === opp) en.push(x); else if(x.side === a.side) al.push(x); }
  for(i = 0; i < segs.length; i++){
    if(segs[i] === 1) continue;
    (function(code, delay){
      var tp = code.slice(0, 3), ps = code.slice(3);
      if(tp.charAt(0) === 'F'){ var el = ELT[elemOf(a)]; ps = code.slice(2); tp = (code.charAt(1) === 'A') ? el[1] : el[0]; }
      if(tp === 'T35' && al[0] && !(al[0].curHp > 0)) tp = 'T36';   /* 藝天使救回倒下的隊友 */
      var info = D.TPL[tp] || [1, 1200], wide = info[0] === 2, ms = info[1], p = 'tpl/' + tp;
      setTimeout(function(){
        if(noCase) sfx(TSFX[tp]);
        var list = [], j;
        if(ps === 'e1'){ list = en.length ? [en[0]] : team(opp).slice(0, 1); }
        else if(ps === 'eh'){ list = en.length ? en : team(opp).slice(0, 1); }
        else if(ps === 'a1'){   /* ★ v5.902.0 老師 12-27「治療特效要放在被治療的目標身上」:一次幫兩位隊友的招兩位都播;沒帶對象的治療招改播在血最少的隊友身上(原本播在施放者身上) */
          list = al.length ? al : [a];
          if(!al.length && (tp === 'T24' || tp === 'T31')){ var lo = null, lr = 9; (tp === 'T31' && typeof G !== 'undefined' && G && G[a.side] ? G[a.side] : team(a.side)).forEach(function(q){ if(!q) return; var hr = Math.max(0, q.curHp || 0) / Math.max(1, q.hp || 1); if(hr < lr){ lr = hr; lo = q; } }); if(lo) list = [lo]; }
        }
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
/* ★ 12-25 學生原創英雄專屬手繪圖(fx/stu,Codex 12-23 請求第四項):取代 game_battle.js _CN2X.view 的畫布小圖(含表情符號鐵鎚／拳頭／齒輪字元)與暫用模板。
   f=檔名 ms=播放時間 k=卡寬倍率 w='each' 每個目標｜'one' 第一個目標｜'self' 自己｜'side' 對方全體(只打一人時改播在那人身上)
   snd=[音效, 音量, 延遲](沿用原本合成音效,延遲對到圖裡命中的那一格)。
   圖還沒下載好／讀不到／動畫關閉 ⇒ 整支照舊播原本的畫法,不會空白。兩支未採用、維持原本畫法:彩虹(星光帶方形底、兩端切齊)、相機(四角光暈在圖邊被切齊,鋪滿畫面看得到直線邊)。 */
var STU = {
  gearSlash:{ f:'gear_slash', ms:1050, k:1.9, w:'each', snd:[['gear', .8, 0], ['clang', .9, 200], ['hiss', .5, 300]] },
  steamVent:{ f:'steam_vent', ms:1100, k:1.8, w:'each', self:1, snd:[['hiss', 1, 0], ['gear', .6, 300]] },
  greatBlade:{ f:'great_blade', ms:1050, k:2.6, w:'one', snd:[['blade', 1, 100], ['squish', .7, 320]] },
  certificate:{ f:'certificate', ms:1100, k:2, w:'one', snd:[['ding', 1, 150]] },
  work:{ f:'work_show', ms:1100, k:1.9, w:'self', snd:[['ding', .8, 0], ['clap', .7, 200]] },
  redFist:{ f:'red_fist', ms:1050, k:1.9, w:'one', snd:[['punch', 1, 200], ['rumble', .4, 280]] },
  bloodWave:{ f:'blood_wave', ms:1300, k:3.2, w:'side', snd:[['rumble', 1, 0], ['punch', .8, 250], ['hiss', .4, 450]] },
  nails:{ f:'nails', ms:520, k:1.5, w:'each', snd:[] },
  hammer:{ f:'hammer', ms:1100, k:2.4, w:'one', snd:[['dong', 1, 330]] }
};
var STUPRE = { '蒸氣龐克未來機械人':['gearSlash', 'steamVent'], '史萊姆人':['greatBlade'], '科展小組':['certificate', 'work'], '血紅戰甲':['redFist', 'bloodWave'], '釘子手':['nails', 'hammer'] };
var _stuBy = null;
function stuPlay(V, key, a, ts, o){
  var s = STU[key], p = s && 'stu/' + s.f, i;
  if(!s || off() || V.fxOff()) return false;
  if(!_blob[p]){ load(p, function(){}); return false; }
  ts = (ts || []).filter(Boolean); o = o || {};
  var u = uniq(ts), snd = function(n, v, d){ if(V.snd) V.snd(n, v, d); }, n = +o.n || 0;
  if(s.w === 'self' ? !a : !u.length) return false;
  var on = function(h, k, d){ setTimeout(function(){ FX.cardFx(p, h, { k:k, ms:s.ms, big:1 }); }, d); };
  if(s.w === 'each'){ if(s.self && a) on(a, s.k, 0); for(i = 0; i < u.length && i < 6; i++) on(u[i], s.k, i * 90); }
  else if(s.w === 'one') on(u[0], s.k * (key === 'greatBlade' ? 1 + Math.min(n, 4) * 0.06 : 1), 0);   /* 合體的分身越多刀越大 */
  else if(s.w === 'self') on(a, s.k, 0);
  else { if(u.length > 1) onSide(p, u[0].side, s.ms); else on(u[0], s.k, 0); }
  for(i = 0; i < s.snd.length; i++) snd.apply(null, s.snd[i]);
  if(key === 'nails') for(i = 0; i < ts.length; i++){ snd('shot', .8, i * 120); snd('ting', .7, i * 120 + 180); }
  if(key === 'hammer'){
    for(i = 0; i < Math.min(n, 6); i++) snd('ting', .6, 450 + i * 70);
    try{ var g2 = document.getElementById('gc'); if(g2 && g2.animate) g2.animate([{ translate:'0px 0px' }, { translate:'-10px 8px' }, { translate:'9px -7px' }, { translate:'-6px 4px' }, { translate:'0px 0px' }], { duration:420, delay:350 });   /* 用 translate 屬性:#gc 本身有縮放用的 transform,直接動 transform 會讓整個畫面瞬間跳大 */ }catch(e){}
  }
  _stuBy = a; setTimeout(function(){ if(_stuBy === a) _stuBy = null; }, 0);
  return true;
}
function stuHook(){
  var V = window._CN2X && window._CN2X.view; if(!V || !V.play || V.play._stu) return;
  var old = V.play;
  V.play = function(key, a, ts, o){ var ok = false; try{ ok = stuPlay(V, key, a, ts, o); }catch(e){ try{ console.warn('[學生英雄特效 ' + key + ']', e); }catch(_){} } if(!ok) return old.apply(V, arguments); };
  V.play._stu = 1;
}
stuHook();   /* game_battle.js 先載入;萬一順序不同,下面每 3 秒的檢查會補接 */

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
  return (n && D.RM.hasOwnProperty(n)) ? fileUrl(V2['rm/' + n] || 'rm/' + n) : null;
};
FX.isNewBurst = function(bn){ return !off() && !!(bn && D.BN[bn]); };
/* ★ fxMerge 12-22(Codex 主遊戲特效整併,Claude 接線):原本沒有爆發動畫層的兩招補一層通用模板(模板從 fx/tpl 讀)。
   只播在「實際對象」身上:巔峰演唱會＝真的被魅惑的敵人、閃耀改造秀＝被換屬性的受益隊友;沒有對象就不播
   (不像候選預覽那樣預設敵方首位)。不加音效、不擋原本流程;壓力轉移、奇蹟・閃耀星光砲維持原版。 */
var BMK = { '巔峰演唱會':'T23', '閃耀改造秀':'T24' };
FX.burstRun = function(h, bd, side){
  if(!h) return;
  var st = [], o = team(oppOf(side || h.side)), i;
  for(i = 0; i < o.length; i++){ if(stunned(o[i])) st.push(o[i]); }
  S.run = { h:h, bn:bd && bd.n, side:side || h.side, hits:[], t:Date.now(), form:h._dualStarForm, st0:st, mk:[], mkDone:false };
  S.extra = [];
};
/* 爆發邏輯裡「真的生效」的那一刻呼叫(game_battle.js SR7 爆發):記下要播模板的對象 */
FX.noteBurstMark = function(bn, h){
  var r = S.run; if(!r || !h || !bn || !BMK[bn] || r.bn !== bn) return;
  if(r.mk.indexOf(h) < 0) r.mk.push(h);
};
function playMarks(bn, r){
  if(!r || r.mkDone) return;   /* 同一次施放只播一套 */
  r.mkDone = true;
  var tp = BMK[bn], ms = (D.TPL[tp] || [1, 1200])[1], list = r.mk.filter(alive), j;
  for(j = 0; j < list.length; j++){ (function(x, dj){ setTimeout(function(){ if(alive(x)) onCard('tpl/' + tp, x, ms); }, dj); })(list[j], j * 90); }
}
function burstMarks(bn){
  load('tpl/' + BMK[bn], function(){});
  var t0 = Date.now();
  (function wait(){
    var r = S.run;
    if(!(r && r.bn === bn && r.t >= t0 - 3000) && Date.now() - t0 < 1500){ setTimeout(wait, 50); return; }
    if(r && r.bn === bn) setTimeout(function(){ if(!off()) playMarks(bn, r); }, 160);
  })();
}
/* ★ hq/mainfx(老師 12-23 第 8 筆「太空、只有細線或小圓點」)這幾支全螢幕畫布爆發主體太單薄
   → 畫布照播,另外在戰場卡上疊一支現成手繪模板當主體(傷害播敵方、增益播我方);不加音效、不改時序。 */
var FSX = { '巨人夜襲':[['T17', 'th']], '毀滅禁咒':[['T18', 'ta']], '四聖降臨':[['T04', 'ta'], ['T12', 'ta']], '黑暗爆破':[['T18', 'ta']],
  '禁錮牢籠':[['T21', 't1']], '極速閃燃':[['T02', 'ta']], '流星箭雨':[['T16', 'ta']], '神樂舞':[['T25', 'aa']], '星空祝福':[['T29', 'aa']],
  '滔天大洪水':[['T04', 'ta']], '動物大軍':[['T27', 'aa']], '閃耀改造秀':[['T25', 'aa']] };
function fsExtra(bn){
  var segs = FSX[bn], i; if(!segs) return;
  for(i = 0; i < segs.length; i++) load('tpl/' + segs[i][0], function(){});
  var t0 = Date.now();
  (function wait(){
    var r = S.run;
    if(!(r && r.bn === bn && r.t >= t0 - 3000) && Date.now() - t0 < 1500){ setTimeout(wait, 50); return; }
    if(!(r && r.bn === bn) || r.fxDone) return; r.fxDone = true;
    var side = r.side || (r.h && r.h.side) || 'p1', opp = oppOf(side);
    for(var k = 0; k < segs.length; k++){ (function(sg, delay){ setTimeout(function(){
      if(off()) return;
      var p = 'tpl/' + sg[0], ms = (D.TPL[sg[0]] || [1, 1200])[1], who = sg[1], list, j;
      if(who === 'ta') onSide(p, opp, ms);
      else if(who === 'aa') onSide(p, side, ms);
      else { list = who === 't1' ? [mostHit(r.hits) || team(opp)[0]] : uniq(r.hits.filter(alive)); if(who === 'th' && !list.length) list = team(opp);
        for(j = 0; j < list.length; j++){ (function(x, dj){ setTimeout(function(){ if(alive(x)) onCard(p, x, ms); }, dj); })(list[j], j * 110); } }
    }, delay); })(segs[k], 260 + k * 650); }
  })();
}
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
  if(bn && FSX[bn] && !off() && !D.BN[bn]){ try{ fsExtra(bn); }catch(_eFx2){} }   /* ★ hq/mainfx 主體單薄的畫布爆發:疊一支手繪模板 */
  if(bn && BMK[bn] && !off()){
    try{ burstMarks(bn); }catch(_eMk){}
    /* ★ hq/mainfx(第 17 筆)閃耀改造秀原本把一張小圖放大 1.6 倍鋪滿全場(糊、蓋住大半戰場) → 不再播那張全螢幕圖,
       改成我方全體治療模板＋受益隊友身上的模板;音效照原表。 */
    if(bn === '閃耀改造秀'){ if(data && data.sfx){ for(var _i = 0; _i < data.sfx.length; _i++) sfx(data.sfx[_i], _i * 180); } return true; }
    return false;   /* ★ fxMerge 12-22:只補模板層,原本流程照走 */
  }
  if(!FX.isNewBurst(bn)) return false;
  var segs = D.BN[bn], i;
  for(i = 0; i < segs.length; i++) load(bnPath(segs[i][0]), function(){});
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
function bnPath(f){ return f.indexOf('tpl/') === 0 ? f : 'burst/' + f; }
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
        var p = bnPath(sg[0]), who = sg[1], ms = sg[2], j, list;
        if(p.indexOf('tpl/') === 0 && !(data && data.sfx)) sfx(TSFX[p.slice(4)]);   /* ★ hq/mainfx 借模板組的爆發:原表沒有音效的才播模板音效 */
        if(who === 'th'){ list = uniq(hits); if(!list.length) list = team(opp); for(j = 0; j < list.length; j++){ (function(x, dj){ setTimeout(function(){ if(alive(x)) onCard(p, x, ms); }, dj); })(list[j], j * 90); } }
        else if(who === 'ta'){ onSide(p, opp, ms); }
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
  try{ FX.preloadCommon(); enqueue(FX.hitFor(h)); }catch(e){}
  try{ var sp = STUPRE[h.name]; if(sp) for(j = 0; j < sp.length; j++) enqueue('stu/' + STU[sp[j]].f); }catch(e){}   /* ★ 12-25 學生原創英雄專屬圖 */
  try{ var xf = FX.extraPre && FX.extraPre[h.name]; if(xf) for(j = 0; j < xf.length; j++) enqueue(xf[j]); }catch(e){}   /* ★ 12-24 專屬特效(不在對照表)先抓好 */
  for(k in D.SK){ if(D.SK.hasOwnProperty(k) && k.indexOf(h.name + '|') === 0){ s = D.SK[k];
    for(j = 0; j < s.length; j++){ if(s[j] === 1) continue; if(s[j].charAt(0) === 'F'){ var el = ELT[elemOf(h)]; enqueue('tpl/' + (s[j].charAt(1) === 'A' ? el[1] : el[0])); } else enqueue('tpl/' + s[j].slice(0, 3)); } } }
  try{ var bd = (typeof BURST_DB !== 'undefined') ? BURST_DB[h.name] : null, bn = bd && bd.n;
    if(bn && FX.fsPreGlyphs) FX.fsPreGlyphs((typeof BURST_GIF_DB !== 'undefined' && BURST_GIF_DB[bn] && BURST_GIF_DB[bn].url) || '', bn);
    if(bn && FSX[bn]){ for(j = 0; j < FSX[bn].length; j++) enqueue('tpl/' + FSX[bn][j][0]); }
    if(bn && BMK[bn]) enqueue('tpl/' + BMK[bn]);
    else if(bn && D.BN[bn]){ for(j = 0; j < D.BN[bn].length; j++) enqueue(bnPath(D.BN[bn][j][0])); }
    else if(bn && typeof BURST_GIF_DB !== 'undefined' && BURST_GIF_DB[bn] && !(FX.fsHas && FX.fsHas(BURST_GIF_DB[bn].url, bn))){ var u = FX.webpFor(BURST_GIF_DB[bn].url, bn); if(u){ var m = u.match(/fx\/(rm\/[^?]+)\.webp$/); if(m) enqueue(decodeURIComponent(m[1])); } }
  }catch(e){}
};
setInterval(function(){
  try{
    stuHook();
    if(off() || typeof G === 'undefined' || !G) return;
    var a = (G.p1 || []).concat(G.p2 || []), i;
    for(i = 0; i < a.length; i++){ if(a[i] && a[i].name && !_pre['h:' + a[i].name + ':' + (a[i].element || '')]){ _pre['h:' + a[i].name + ':' + (a[i].element || '')] = 1; FX.preloadHero(a[i]); } }
  }catch(e){}
}, 3000);
})();

/* ════════ ★ v5.527.0 全螢幕爆發特效:繪製器 + 83 支配方 + 播放器(老師 2026-12-03 重繪) ════════ */
/* 全螢幕爆發特效繪製器(預覽頁與輸出 WebP 共用)。座標系固定 1920x1080,實際畫布自動縮放。 */
(function(root){
'use strict';
var W = 1920, H = 1080;
function rng(seed){ var s = seed >>> 0 || 1; return function(){ s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; }; }
function hash(str){ var h = 2166136261; for(var i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
function clamp(x, a, b){ return x < a ? a : (x > b ? b : x); }
function lerp(a, b, t){ return a + (b - a) * t; }
function ease(t){ t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
function easeIn(t){ t = clamp(t, 0, 1); return t * t; }
function bell(t){ t = clamp(t, 0, 1); return Math.sin(Math.PI * t); }
/* 進場快、尾段淡出的包絡 */
function env(t, a, b){ t = clamp(t, 0, 1); a = a == null ? 0.12 : a; b = b == null ? 0.3 : b; return t < a ? t / a : (t > 1 - b ? (1 - t) / b : 1); }
function hex(c){ c = c.replace('#', ''); if(c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2]; return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
function rgba(c, a){ var r = hex(c); return 'rgba(' + r[0] + ',' + r[1] + ',' + r[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
function pick(R, arr){ return arr[Math.floor(R() * arr.length) % arr.length]; }

/* ── 預先算好的發光貼圖(加快、而且邊緣乾淨) ── */
var _glowCache = {};
function glowSprite(color, core){
  var k = color + '|' + (core || 0);
  if(_glowCache[k]) return _glowCache[k];
  var c = document.createElement('canvas'); c.width = c.height = 128;
  var g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, core ? 'rgba(255,255,255,1)' : rgba(color, 1));
  gr.addColorStop(core ? 0.18 : 0.25, rgba(color, 0.95));
  gr.addColorStop(0.5, rgba(color, 0.35));
  gr.addColorStop(1, rgba(color, 0));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  _glowCache[k] = c; return c;
}
var _softCache = {};
function softSprite(color){
  if(_softCache[color]) return _softCache[color];
  var c = document.createElement('canvas'); c.width = c.height = 128;
  var g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, rgba(color, 1)); gr.addColorStop(0.6, rgba(color, 0.5)); gr.addColorStop(1, rgba(color, 0));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); _softCache[color] = c; return c;
}
function glow(g, x, y, r, color, a, core){ if(r <= 0.5 || a <= 0.003) return; g.globalAlpha = clamp(a, 0, 1); g.drawImage(glowSprite(color, core), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; }

/* ════════ 圖層種類(每個都是 function(g, t, E) ,t 為整體秒數) ════════ */
var L = {};

/* 粒子群:from 點或區域噴出 */
L.particles = function(o, R){
  var n = o.n || 80, P = [], i;
  for(i = 0; i < n; i++){
    var ang = (o.dir != null ? o.dir : 0) + (R() - 0.5) * (o.spread != null ? o.spread : Math.PI * 2);
    var sp = lerp(o.speed ? o.speed[0] : 200, o.speed ? o.speed[1] : 900, R());
    var x0 = o.area ? lerp(o.area[0], o.area[2], R()) : (o.x != null ? o.x : W / 2) + (R() - 0.5) * (o.jitter || 0);
    var y0 = o.area ? lerp(o.area[1], o.area[3], R()) : (o.y != null ? o.y : H / 2) + (R() - 0.5) * (o.jitter || 0);
    P.push({ x0:x0, y0:y0, vx:Math.cos(ang) * sp, vy:Math.sin(ang) * sp, t0:(o.t0 || 0) + R() * (o.stagger || 0.25),
      life:lerp(o.life ? o.life[0] : 0.5, o.life ? o.life[1] : 1.2, R()), r:lerp(o.size ? o.size[0] : 4, o.size ? o.size[1] : 12, R()),
      c:pick(R, o.colors), ph:R() * 6.28 });
  }
  return function(g, t){
    g.globalCompositeOperation = 'lighter';
    for(var i = 0; i < P.length; i++){
      var p = P[i], lt = t - p.t0; if(lt < 0 || lt > p.life) continue;
      var u = lt / p.life, dr = o.drag || 0.8, k = (1 - Math.exp(-dr * lt * 3)) / (dr * 3 || 1);
      var x = p.x0 + p.vx * k + (o.wave ? Math.sin(p.ph + lt * 6) * o.wave : 0), y = p.y0 + p.vy * k + 0.5 * (o.gravity || 0) * lt * lt;
      var a = (o.alpha || 1) * env(u, 0.08, 0.6) * (o.twinkle ? (0.6 + 0.4 * Math.sin(p.ph + lt * 25)) : 1);
      var r = p.r * (o.grow ? lerp(1, o.grow, u) : 1);
      if(o.trail){
        var px = p.x0 + p.vx * Math.max(0, k - o.trail), py = p.y0 + p.vy * Math.max(0, k - o.trail) + 0.5 * (o.gravity || 0) * Math.pow(Math.max(0, lt - o.trail), 2);
        g.strokeStyle = rgba(p.c, a * 0.75); g.lineWidth = r * 0.9; g.lineCap = 'round';
        g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke();
      }
      glow(g, x, y, r * 2.6, p.c, a * 0.8);
      if(o.core !== false) glow(g, x, y, r * 0.9, '#ffffff', a * 0.9);
    }
    g.globalCompositeOperation = 'source-over';
  };
};

/* 衝擊波環 */
L.ring = function(o){
  return function(g, t){
    var lt = t - (o.t0 || 0), d = o.dur || 0.8; if(lt < 0 || lt > d) return;
    var u = lt / d, r = lerp(o.r0 || 20, o.r1 || 900, ease(u)), a = (o.alpha || 1) * (1 - u);
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(o.x != null ? o.x : W / 2, o.y != null ? o.y : H / 2); g.scale(1, o.flat || 1);
    for(var k = 3; k >= 1; k--){ g.strokeStyle = rgba(k === 1 ? '#ffffff' : o.color, a * (k === 1 ? 0.9 : 0.35)); g.lineWidth = (o.w || 26) * k * (1 - u * 0.6) / (k === 1 ? 2.5 : 1); g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); }
    g.restore();
  };
};

/* 全畫面閃光 / 暗角 */
L.flash = function(o){
  return function(g, t){
    var lt = t - (o.t0 || 0), d = o.dur || 0.4; if(lt < 0 || lt > d) return;
    var a = (o.alpha || 0.6) * (1 - lt / d);
    if(!o.dark) a = Math.min(a, o.radial ? 0.5 : 0.26);   /* ★ hq/mainfx(老師 12-23 第 7 筆)整片閃光加上限:平塗最多兩成六、放射最多五成,閃的時候仍看得到角色與數字 */
    g.save(); g.globalCompositeOperation = o.dark ? 'source-over' : 'lighter';
    if(o.radial){ var gr = g.createRadialGradient(o.x || W / 2, o.y || H / 2, 0, o.x || W / 2, o.y || H / 2, W * 0.75); gr.addColorStop(0, rgba(o.color, a)); gr.addColorStop(1, rgba(o.color, 0)); g.fillStyle = gr; }
    else g.fillStyle = rgba(o.color, a);
    g.fillRect(0, 0, W, H); g.restore();
  };
};
L.vignette = function(o){
  return function(g, t){
    var a = Math.min(o.alpha || 0.55, 0.42) * env((t - (o.t0 || 0)) / (o.dur || 2), 0.1, 0.25); if(a <= 0) return;   /* ★ hq/mainfx 暗角上限四成(原 0.55～0.6 會把兩側的卡壓到看不清) */
    var gr = g.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, W * 0.7); gr.addColorStop(0, rgba(o.color || '#000000', 0)); gr.addColorStop(1, rgba(o.color || '#000000', a));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  };
};

/* 光柱(由上而下或由下而上) */
L.beam = function(o){
  return function(g, t){
    var lt = t - (o.t0 || 0), d = o.dur || 1; if(lt < 0 || lt > d) return;
    var u = lt / d, w = (o.w || 160) * (u < 0.15 ? ease(u / 0.15) : 1) * (1 - easeIn((u - 0.6) / 0.4) * (u > 0.6 ? 1 : 0));
    var x = o.x != null ? o.x : W / 2, top = o.top != null ? o.top : -50, bot = o.bot != null ? o.bot : H + 50;
    var len = (bot - top) * (o.grow ? ease(u / 0.2) : 1);
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, top); if(o.ang) g.rotate(o.ang);
    var a = o.alpha || 1, flick = 0.85 + 0.15 * Math.sin(lt * 40);
    [[2.4, 0.25, o.color], [1.2, 0.55, o.color], [0.45, 0.95, '#ffffff']].forEach(function(s){
      var gr = g.createLinearGradient(-w * s[0] / 2, 0, w * s[0] / 2, 0);
      gr.addColorStop(0, rgba(s[2], 0)); gr.addColorStop(0.5, rgba(s[2], s[1] * a * flick)); gr.addColorStop(1, rgba(s[2], 0));
      g.fillStyle = gr; g.fillRect(-w * s[0] / 2, 0, w * s[0], len);
    });
    g.restore();
  };
};

/* 閃電 */
L.bolt = function(o, R){
  var bolts = [], i, n = o.n || 6;
  for(i = 0; i < n; i++){
    var x = o.xs ? o.xs[i % o.xs.length] : lerp(o.xr ? o.xr[0] : 200, o.xr ? o.xr[1] : W - 200, R());
    var ty = o.ty != null ? o.ty : lerp(H * 0.55, H * 0.85, R());
    var pts = [[x + (R() - 0.5) * 200, -40]], segs = 14, j;
    for(j = 1; j <= segs; j++){ var yy = lerp(-40, ty, j / segs); pts.push([lerp(pts[0][0], x, j / segs) + (R() - 0.5) * 90, yy]); }
    var br = []; for(j = 3; j < segs - 2; j += 3){ if(R() < 0.6){ var b = [pts[j]], bx = pts[j][0], by = pts[j][1], dirx = R() < 0.5 ? -1 : 1; for(var m = 1; m < 5; m++){ bx += dirx * (20 + R() * 50); by += 30 + R() * 40; b.push([bx, by]); } br.push(b); } }
    bolts.push({ pts:pts, br:br, t0:(o.t0 || 0) + (o.gap != null ? o.gap * i : R() * (o.stagger || 0.6)), x:x, ty:ty });
  }
  function path(g, p){ g.beginPath(); g.moveTo(p[0][0], p[0][1]); for(var k = 1; k < p.length; k++) g.lineTo(p[k][0], p[k][1]); g.stroke(); }
  return function(g, t){
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
    for(var i = 0; i < bolts.length; i++){
      var b = bolts[i], lt = t - b.t0, d = o.life || 0.35; if(lt < 0 || lt > d) continue;
      var a = (1 - lt / d) * (Math.floor(lt * 30) % 2 ? 1 : 0.6);
      /* 主幹越往下越細，分岔和再分岔都收成尖點 */
      var T = root.FXE && root.FXE.taper;
      if(T && !b.sh){ b.sh = [34, 14, 5].map(function(w0){ var w = w0 * (o.thick || 1) * 1.35, P = T(b.pts, w * 0.55, 0, T(b.pts, w)); b.br.forEach(function(q, qi){ T(q, w * 0.62, 0, P); for(var z = 1; z < 4; z++){ var c = q[z], dx = q[z + 1][0] - c[0], dy = q[z + 1][1] - c[1], sd = (z + qi) % 2 ? 1 : -1; T([c, [c[0] + dx * 0.5 - sd * dy * 0.7, c[1] + dy * 0.6 + sd * dx * 0.5], [c[0] + dx * 0.7 - sd * dy * 1.5, c[1] + dy * 1.5 + sd * dx * 0.6]], w * 0.34, 0, P); } }); return P; }); }
      if(b.sh) [[0.18, o.color], [0.5, o.color], [1, '#ffffff']].forEach(function(s, k){ g.fillStyle = rgba(s[1], s[0] * a); g.fill(b.sh[k]); });
      else [[34, 0.18, o.color], [14, 0.5, o.color], [5, 1, '#ffffff']].forEach(function(s){ g.strokeStyle = rgba(s[2], s[1] * a); g.lineWidth = s[0] * (o.thick || 1); path(g, b.pts); g.lineWidth = s[0] * 0.5 * (o.thick || 1); b.br.forEach(function(q){ path(g, q); }); });
      glow(g, b.x, b.ty, 220 * (o.thick || 1), o.color, a * 0.8, true);
    }
    g.restore();
  };
};

/* 斬擊弧:兩端尖、中間粗的新月形刀光(不壓扁線寬) */
L.slash = function(o, R){
  var S = [], i, n = o.n || 3;
  for(i = 0; i < n; i++){
    S.push({ x:o.x != null ? o.x : lerp(W * 0.3, W * 0.7, R()), y:o.y != null ? o.y : lerp(H * 0.3, H * 0.7, R()), r:lerp(o.r ? o.r[0] : 350, o.r ? o.r[1] : 650, R()),
      rot:(o.rot != null ? o.rot : 0) + (o.rotJ != null ? (R() - 0.5) * o.rotJ : (R() - 0.5) * 2.4), t0:(o.t0 || 0) + i * (o.gap != null ? o.gap : 0.12), flip:R() < 0.5 });
  }
  function crescent(g, s, a0, a1, wmax, flat){
    var N = 40, k, pts = [], cr = Math.cos(s.rot), sr = Math.sin(s.rot), fl = s.flip ? -1 : 1;
    function P(an, rr){ var x = Math.cos(an) * rr, y = Math.sin(an) * rr * flat * fl; return [s.x + x * cr - y * sr, s.y + x * sr + y * cr]; }
    for(k = 0; k <= N; k++){ var u = k / N, an = lerp(a0, a1, u), w = wmax * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 0.8) * (u < 0.87 ? 1 : (1 - u) / 0.13 * 0.9 + 0.1); pts.push(P(an, s.r + w / 2)); }
    for(k = N; k >= 0; k--){ var u2 = k / N, an2 = lerp(a0, a1, u2), w2 = wmax * Math.pow(Math.sin(Math.PI * Math.min(1, u2 * 1.15)), 0.8) * (u2 < 0.87 ? 1 : (1 - u2) / 0.13 * 0.9 + 0.1); pts.push(P(an2, s.r - w2 / 2)); }
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for(k = 1; k < pts.length; k++) g.lineTo(pts[k][0], pts[k][1]); g.closePath(); g.fill();
  }
  return function(g, t){
    g.save(); g.globalCompositeOperation = 'lighter';
    for(var i = 0; i < S.length; i++){
      var s = S[i], lt = t - s.t0, d = o.life || 0.45; if(lt < 0 || lt > d) continue;
      var u = lt / d, sweep = (o.arc || 2.2), a0 = -sweep / 2, prog = ease(u / 0.4), a1 = a0 + sweep * prog, fade = 1 - easeIn((u - 0.35) / 0.65) * (u > 0.35 ? 1 : 0);
      var tail = Math.max(a0, a1 - sweep * 0.75), wm = 60 * (o.thick || 1), fl = o.flat || 0.42;
      g.fillStyle = rgba(o.color, 0.22 * fade); crescent(g, s, tail, a1, wm * 2.6, fl);
      g.fillStyle = rgba(o.color, 0.75 * fade); crescent(g, s, tail, a1, wm, fl);
      g.fillStyle = rgba('#ffffff', 0.95 * fade); crescent(g, s, tail + (a1 - tail) * 0.2, a1, wm * 0.4, fl);
    }
    g.restore();
  };
};

/* 地裂(帶岩漿/光的裂縫,從中心向外長;末端收尖、多層分岔。形狀由 fx_elements.js 的 FXE.crack 產生,主遊戲和迷宮都會載入;沒載到就略過這一層) */
L.crack = function(o, R){
  var cx = o.x != null ? o.x : W / 2, cy = o.y != null ? o.y : H * 0.78, K = null, sd = R() * 99 + 1;
  return function(g, t){
    var lt = t - (o.t0 || 0), d = o.dur || 1.6; if(lt < 0 || lt > d || !root.FXE || !root.FXE.crack) return;
    if(!K) K = root.FXE.crack(sd, { n:o.n || 7, len:o.len || [500, 900], w:(o.w || 16) * 1.15, flat:o.flat || 0.35, deep:2 });
    var u = lt / d, gp = Math.min(1, ease(u / 0.3) * 1.02), a = 1 - easeIn((u - 0.5) / 0.5) * (u > 0.5 ? 1 : 0), MUL = [1.6, 3, 0.85, 0.3];
    g.save(); g.translate(cx, cy);
    for(var pass = 0; pass < 4; pass++){
      g.globalCompositeOperation = pass === 0 ? 'source-over' : 'lighter';
      g.fillStyle = pass === 0 ? rgba(o.dark || '#1a0d05', 0.9 * a) : (pass === 1 ? rgba(o.color, 0.28 * a) : (pass === 2 ? rgba(o.color, 0.9 * a) : rgba('#fff6e0', a)));
      g.fill(K.at(gp, MUL[pass]));
      if(pass === 1) for(var i = 0; i < K.mains.length; i++){ var m = K.mains[i]; for(var k = 0; k < 7; k += 2) if(m.S[k] <= m.L * gp) glow(g, m.X[k], m.Y[k], m.w * (1 - m.S[k] / m.L) * 5, o.color, a * 0.35 * (0.7 + 0.3 * Math.sin(lt * 20 + k))); }
    }
    g.restore();
  };
};

/* 岩塊 / 碎片(實心多邊形,有亮面暗面) */
L.rocks = function(o, R){
  var K = [], i, n = o.n || 20;
  for(i = 0; i < n; i++){
    var pts = [], m = 6 + Math.floor(R() * 4), j, rr = lerp(o.size ? o.size[0] : 20, o.size ? o.size[1] : 70, R());
    for(j = 0; j < m; j++){ var an = j / m * Math.PI * 2, q = rr * lerp(0.65, 1.1, R()); pts.push([Math.cos(an) * q, Math.sin(an) * q]); }
    var ang = (o.dir != null ? o.dir : -Math.PI / 2) + (R() - 0.5) * (o.spread != null ? o.spread : 1.4), sp = lerp(o.speed ? o.speed[0] : 600, o.speed ? o.speed[1] : 1400, R());
    K.push({ pts:pts, r:rr, x0:o.area ? lerp(o.area[0], o.area[2], R()) : (o.x != null ? o.x : W / 2) + (R() - 0.5) * (o.jitter || 300), y0:o.area ? lerp(o.area[1], o.area[3], R()) : (o.y != null ? o.y : H * 0.8),
      vx:Math.cos(ang) * sp, vy:Math.sin(ang) * sp, rot:R() * 6, vr:(R() - 0.5) * 8, t0:(o.t0 || 0) + R() * (o.stagger || 0.3), life:lerp(0.9, 1.6, R()) * (o.lifeK || 1) });
  }
  return function(g, t){
    for(var i = 0; i < K.length; i++){
      var k = K[i], lt = t - k.t0; if(lt < 0 || lt > k.life) continue;
      var x = k.x0 + k.vx * lt, y = k.y0 + k.vy * lt + 0.5 * (o.gravity != null ? o.gravity : 2200) * lt * lt, a = env(lt / k.life, 0.05, 0.25);
      if(o.hot) glow(g, x, y, k.r * 2.6, o.hot, a * 0.6);
      g.save(); g.translate(x, y); g.rotate(k.rot + k.vr * lt); g.globalAlpha = a;
      g.beginPath(); g.moveTo(k.pts[0][0], k.pts[0][1]); for(var j = 1; j < k.pts.length; j++) g.lineTo(k.pts[j][0], k.pts[j][1]); g.closePath();
      var gr = g.createLinearGradient(-k.r, -k.r, k.r, k.r); gr.addColorStop(0, o.light || '#b08860'); gr.addColorStop(1, o.dark || '#3a2614');
      g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 3; g.stroke();
      if(o.hot){ g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(o.hot, 0.8); g.lineWidth = 2.5; g.stroke(); g.globalCompositeOperation = 'source-over'; }
      g.restore(); g.globalAlpha = 1;
    }
  };
};

/* 隕石 / 大火球 / 光彈:從起點飛到終點,帶尾焰 */
L.meteor = function(o, R){
  var M = [], i, n = o.n || 1;
  for(i = 0; i < n; i++){
    var tx = o.tx != null ? (Array.isArray(o.tx) ? o.tx[i % o.tx.length] : o.tx) : lerp(W * 0.2, W * 0.8, R()), ty = o.ty != null ? o.ty : lerp(H * 0.55, H * 0.8, R());
    var ang = o.ang != null ? o.ang : 1.0, dist = o.dist || 1500;
    M.push({ sx:tx - Math.cos(ang) * dist, sy:ty - Math.sin(ang) * dist, tx:tx, ty:ty, t0:(o.t0 || 0) + (o.gap != null ? o.gap * i : R() * (o.stagger || 0.5)), r:lerp(o.size ? o.size[0] : 60, o.size ? o.size[1] : 110, R()) });
  }
  return function(g, t){
    g.save(); g.globalCompositeOperation = 'lighter';
    for(var i = 0; i < M.length; i++){
      var m = M[i], lt = t - m.t0, d = o.fly || 0.5; if(lt < 0 || lt > d) continue;
      var u = easeIn(lt / d), x = lerp(m.sx, m.tx, u), y = lerp(m.sy, m.ty, u), dx = m.tx - m.sx, dy = m.ty - m.sy, L2 = Math.sqrt(dx * dx + dy * dy);
      for(var s = 0; s < 18; s++){ var b = s / 18, tr = (o.trail || 0.35); glow(g, x - dx / L2 * b * L2 * tr, y - dy / L2 * b * L2 * tr, m.r * (1.6 - b), pick(function(){ return (s * 0.37) % 1; }, o.colors || [o.color]), 0.55 * (1 - b)); }
      glow(g, x, y, m.r * 2.2, o.color, 0.9); glow(g, x, y, m.r * 0.9, '#ffffff', 1, true);
    }
    g.restore();
    if(o.rock){
      for(var j = 0; j < M.length; j++){
        var q = M[j], lt2 = t - q.t0, d2 = o.fly || 0.5; if(lt2 < 0 || lt2 > d2) continue;
        var u2 = easeIn(lt2 / d2), x2 = lerp(q.sx, q.tx, u2), y2 = lerp(q.sy, q.ty, u2);
        g.save(); g.translate(x2, y2); g.rotate(lt2 * 4); g.beginPath();
        for(var k = 0; k < 9; k++){ var an = k / 9 * 6.283, rr = q.r * 0.75 * (0.8 + 0.2 * Math.sin(k * 2.3 + j)); if(k) g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); else g.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); }
        g.closePath(); var gr = g.createRadialGradient(-q.r * 0.3, -q.r * 0.3, 2, 0, 0, q.r); gr.addColorStop(0, o.rock[0]); gr.addColorStop(1, o.rock[1]); g.fillStyle = gr; g.fill();
        g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(o.color, 0.9); g.lineWidth = 5; g.stroke(); g.restore();
      }
    }
  };
};

/* 放射光芒 */
L.rays = function(o, R){
  var n = o.n || 16, A = [], i; for(i = 0; i < n; i++) A.push({ a:i / n * Math.PI * 2 + R() * 0.2, w:lerp(0.03, 0.09, R()), l:lerp(0.7, 1.2, R()) });
  return function(g, t){
    var lt = t - (o.t0 || 0), d = o.dur || 1.5; if(lt < 0 || lt > d) return;
    var a = (o.alpha || 0.7) * env(lt / d, 0.15, 0.4), rot = lt * (o.spin || 0.3), Rr = (o.r || 1300) * ease(lt / d / 0.3);
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(o.x != null ? o.x : W / 2, o.y != null ? o.y : H / 2);
    for(var i = 0; i < A.length; i++){
      var r = A[i], an = r.a + rot, gr = g.createLinearGradient(0, 0, Math.cos(an) * Rr * r.l, Math.sin(an) * Rr * r.l);
      gr.addColorStop(0, rgba('#ffffff', a)); gr.addColorStop(0.25, rgba(o.color, a * 0.7)); gr.addColorStop(1, rgba(o.color, 0));
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, Rr * r.l, an - r.w, an + r.w); g.closePath(); g.fill();
    }
    glow(g, 0, 0, 260 * ease(lt / d / 0.2), o.color, a, true);
    g.restore();
  };
};

/* 漩渦 */
L.vortex = function(o, R){
  var n = o.n || 220, P = [], i; for(i = 0; i < n; i++) P.push({ r0:lerp(60, o.r || 700, Math.sqrt(R())), a0:(R() - 0.5) * (o.armSpread || 0.55), s:lerp(4, 11, R()), c:pick(R, o.colors), arm:Math.floor(R() * (o.arms || 3)), ph:R() });
  return function(g, t){
    var lt = t - (o.t0 || 0), d = o.dur || 2; if(lt < 0 || lt > d) return;
    var u = lt / d, A = env(u, 0.12, 0.3);
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(o.x != null ? o.x : W / 2, o.y != null ? o.y : H / 2); g.scale(1, o.flat || 0.55);
    for(var i = 0; i < P.length; i++){
      var p = P[i], rr = p.r0 * (o.inward ? lerp(1.15, 0.05, (u * 1.3 + p.ph) % 1) : 1) * ease(u / 0.2 + 0.2), an = p.a0 + lt * (o.spin || 3) * (300 / (rr + 120)) - Math.log(rr + 1) * (o.twist || 2.2) + p.arm * 6.283 / (o.arms || 3);
      var px = Math.cos(an) * rr, py = Math.sin(an) * rr, an2 = an - 0.12 * (300 / (rr + 120));
      g.strokeStyle = rgba(p.c, A * 0.45); g.lineWidth = p.s * 1.1; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.arc(0, 0, rr, an, an2, true); g.stroke();
      glow(g, px, py, p.s * 2.2 * (o.dot || 1.6), p.c, A * 0.8); glow(g, px, py, p.s * 0.7, '#ffffff', A * 0.7);
    }
    glow(g, 0, 0, 200, o.core || o.colors[0], A * 0.6, true);
    g.restore();
  };
};

/* 符號 / 文字 / 圖形飛舞(音符、數字、愛心、星星、花瓣、羽毛…) */
function drawShape(g, kind, s, col){
  g.fillStyle = col; g.strokeStyle = col;
  if(kind === 'star'){ g.beginPath(); for(var i = 0; i < 8; i++){ var r = i % 2 ? s * 0.22 : s; var an = i / 8 * 6.283 - 1.5708; if(i) g.lineTo(Math.cos(an) * r, Math.sin(an) * r); else g.moveTo(Math.cos(an) * r, Math.sin(an) * r); } g.closePath(); g.fill(); return; }
  if(kind === 'star5'){ g.beginPath(); for(var j = 0; j < 10; j++){ var r2 = j % 2 ? s * 0.42 : s; var a2 = j / 10 * 6.283 - 1.5708; if(j) g.lineTo(Math.cos(a2) * r2, Math.sin(a2) * r2); else g.moveTo(Math.cos(a2) * r2, Math.sin(a2) * r2); } g.closePath(); g.fill(); return; }
  if(kind === 'petal'){ g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * 0.75, -s * 0.2, 0, s); g.quadraticCurveTo(-s * 0.75, -s * 0.2, 0, -s); g.fill(); return; }
  if(kind === 'leaf'){ g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * 0.6, 0, 0, s); g.quadraticCurveTo(-s * 0.6, 0, 0, -s); g.fill(); g.strokeStyle = 'rgba(0,60,0,0.5)'; g.lineWidth = s * 0.08; g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s); g.stroke(); return; }
  if(kind === 'heart'){ g.beginPath(); g.moveTo(0, s * 0.35); g.bezierCurveTo(-s * 1.1, -s * 0.4, -s * 0.45, -s * 1.1, 0, -s * 0.45); g.bezierCurveTo(s * 0.45, -s * 1.1, s * 1.1, -s * 0.4, 0, s * 0.35); g.fill(); return; }
  if(kind === 'feather'){ g.beginPath(); g.ellipse(0, 0, s * 0.28, s, 0, 0, 6.283); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = s * 0.05; g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s * 1.2); g.stroke(); return; }
  if(kind === 'bubble'){ g.lineWidth = s * 0.12; g.beginPath(); g.arc(0, 0, s, 0, 6.283); g.stroke(); g.globalAlpha *= 0.25; g.fill(); g.globalAlpha *= 4; g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(-s * 0.35, -s * 0.35, s * 0.2, 0, 6.283); g.fill(); return; }
  if(kind === 'diamond'){ g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.62, 0); g.lineTo(0, s); g.lineTo(-s * 0.62, 0); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.62, 0); g.lineTo(0, 0); g.closePath(); g.fill(); return; }
  if(kind === 'sword'){ g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.09, -s * 0.75); g.lineTo(s * 0.09, s * 0.45); g.lineTo(-s * 0.09, s * 0.45); g.lineTo(-s * 0.09, -s * 0.75); g.closePath(); g.fill(); g.fillStyle = '#d9b44a'; g.fillRect(-s * 0.3, s * 0.45, s * 0.6, s * 0.08); g.fillStyle = '#6b3d1e'; g.fillRect(-s * 0.06, s * 0.53, s * 0.12, s * 0.32); return; }
  if(kind === 'arrow'){ g.lineWidth = s * 0.07; g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s); g.stroke(); g.beginPath(); g.moveTo(0, s * 1.15); g.lineTo(s * 0.2, s * 0.8); g.lineTo(-s * 0.2, s * 0.8); g.closePath(); g.fill(); return; }
  if(kind === 'card'){ g.fillStyle = '#fff8e8'; g.fillRect(-s * 0.6, -s * 0.85, s * 1.2, s * 1.7); g.strokeStyle = col; g.lineWidth = s * 0.08; g.strokeRect(-s * 0.5, -s * 0.75, s, s * 1.5); g.fillStyle = col; g.font = 'bold ' + (s * 0.8) + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♠', 0, 0); return; }
  if(kind === 'ring'){ g.lineWidth = s * 0.15; g.beginPath(); g.arc(0, 0, s, 0, 6.283); g.stroke(); return; }
  if(kind === 'paw'){ g.beginPath(); g.ellipse(0, s * 0.25, s * 0.45, s * 0.38, 0, 0, 6.283); g.fill(); [[-0.5, -0.35], [-0.17, -0.62], [0.17, -0.62], [0.5, -0.35]].forEach(function(q){ g.beginPath(); g.arc(q[0] * s, q[1] * s, s * 0.17, 0, 6.283); g.fill(); }); return; }
  /* 其他:當成文字 */
  g.font = '900 ' + (s * 1.6) + 'px "Noto Sans TC","Microsoft JhengHei",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(kind, 0, 0);
}
var _shapeCache = {};
function shapeSprite(kind, s, col){
  var b = Math.max(8, Math.round(s / 8) * 8), k = kind + '|' + b + '|' + col;
  if(_shapeCache[k]) return _shapeCache[k];
  var pad = Math.ceil(b * 1.9), c = document.createElement('canvas'); c.width = c.height = pad * 2;
  var g = c.getContext('2d'); g.translate(pad, pad); drawShape(g, kind, b, col);
  c._r = pad * s / b; _shapeCache[k] = c; return c;
}
/* ★ 12-25 表情符號／簡單圖形 → 手繪小圖(fx/ui/glyph_*_v1.webp)。用到才下載;還沒下載好或讀不到就照舊畫原本的符號。
   愛心／星星／羽毛原本是程式畫的圖形,只有整層都是相近顏色時才換圖(多色彩帶、黑羽毛保留原本上色)。
   🔨📌 在主遊戲由 lxfs_refine.js 改畫,走不到這裡;這兩張只當它載入失敗時的備援。幻境迷宮共用本檔但有自己的圖示,不啟用。 */
var GPIC = { '⚙':'gear', '☁️':'cloud', '🐱':'cat', '🏆':'trophy', '📌':'pin', '🔨':'hammer', '💰':'coins', '🛡':'shield', '👻':'ghost', '💢':'angry', '☾':'moon', '♥':'heart', '♪':'note', '♩':'note', '♫':'notes', '♬':'notes' };
var GPIC_TINT = { heart:/^#ff[59]a[ce][80]/, star5:/^#ff(ff|[def])/, feather:/^#ff[f]/ }, GPIC_SHAPE = { heart:'heart', star5:'star', feather:'feather' };
var _gimg = {}, _gOn = true;
try{ _gOn = !/\/muzha/.test(location.pathname); }catch(e){ _gOn = false; }
function glyphPic(kind, colors){
  if(!_gOn) return null;
  var n = GPIC[kind], i;
  if(!n && GPIC_SHAPE[kind]){ for(i = 0; i < colors.length; i++) if(!GPIC_TINT[kind].test(colors[i])) return null; n = GPIC_SHAPE[kind]; }
  if(!n) return null;
  if(!_gimg[n]){ _gimg[n] = new Image(); _gimg[n].src = './fx/ui/glyph_' + n + '_v1.webp'; }
  return _gimg[n];
}
L.glyphs = function(o, R){
  var n = o.n || 40, P = [], i, pics = {};
  o.kinds.forEach(function(k){ pics[k] = glyphPic(k, o.colors); });
  for(i = 0; i < n; i++){
    var ang = (o.dir != null ? o.dir : -Math.PI / 2) + (R() - 0.5) * (o.spread != null ? o.spread : 0.8), sp = lerp(o.speed ? o.speed[0] : 150, o.speed ? o.speed[1] : 450, R());
    P.push({ k:pick(R, o.kinds), c:pick(R, o.colors), x0:o.area ? lerp(o.area[0], o.area[2], R()) : (o.x != null ? o.x : W / 2) + (R() - 0.5) * (o.jitter || 0), y0:o.area ? lerp(o.area[1], o.area[3], R()) : (o.y != null ? o.y : H / 2) + (R() - 0.5) * (o.jitter || 0),
      vx:Math.cos(ang) * sp, vy:Math.sin(ang) * sp, s:lerp(o.size ? o.size[0] : 20, o.size ? o.size[1] : 50, R()), rot:R() * 6.28, vr:(R() - 0.5) * (o.spin != null ? o.spin : 3), ph:R() * 6.28,
      t0:(o.t0 || 0) + R() * (o.stagger || 0.6), life:lerp(o.life ? o.life[0] : 0.9, o.life ? o.life[1] : 1.6, R()) });
  }
  return function(g, t){
    for(var i = 0; i < P.length; i++){
      var p = P[i], lt = t - p.t0; if(lt < 0 || lt > p.life) continue;
      var u = lt / p.life, x = p.x0 + p.vx * lt + (o.sway ? Math.sin(p.ph + lt * 3) * o.sway : 0), y = p.y0 + p.vy * lt + 0.5 * (o.gravity || 0) * lt * lt, a = env(u, 0.12, 0.35) * (o.alpha || 1);
      var sc = o.pop ? (u < 0.15 ? ease(u / 0.15) * 1.25 : lerp(1.25, 1, ease((u - 0.15) / 0.2))) : 1;
      if(o.halo !== false) glow(g, x, y, p.s * 2.2, p.c, a * 0.45);
      g.save(); g.translate(x, y); g.rotate(o.align != null ? Math.atan2(p.vy + (o.gravity || 0) * lt, p.vx) + o.align : (o.upright ? Math.sin(p.ph + lt * 2) * 0.25 : p.rot + p.vr * lt)); g.scale(sc * (o.flipX ? Math.cos(p.ph + lt * 5) : 1), sc); g.globalAlpha = a;
      var pic = pics[p.k], q = p.s * 1.1;
      if(pic && pic.complete && pic.naturalWidth) g.drawImage(pic, -q, -q, q * 2, q * 2);
      else { var spr = shapeSprite(p.k, p.s, p.c); g.drawImage(spr, -spr._r, -spr._r, spr._r * 2, spr._r * 2); }
      g.restore();
    }
  };
};

/* 煙霧(柔和團塊,正常疊色) */
L.smoke = function(o, R){
  var n = o.n || 30, P = [], i;
  for(i = 0; i < n; i++){ var ang = (o.dir != null ? o.dir : 0) + (R() - 0.5) * (o.spread != null ? o.spread : 6.28), sp = lerp(o.speed ? o.speed[0] : 80, o.speed ? o.speed[1] : 500, R());
    P.push({ x0:o.area ? lerp(o.area[0], o.area[2], R()) : (o.x != null ? o.x : W / 2), y0:o.area ? lerp(o.area[1], o.area[3], R()) : (o.y != null ? o.y : H * 0.75), vx:Math.cos(ang) * sp, vy:Math.sin(ang) * sp * (o.flat || 0.5), r:lerp(o.size ? o.size[0] : 80, o.size ? o.size[1] : 220, R()), t0:(o.t0 || 0) + R() * (o.stagger || 0.3), life:lerp(1, 1.8, R()), c:pick(R, o.colors) }); }
  /* ★ hq/mainfx 淺色霧(白/粉/淡藍)團數一多就會把戰場蓋成一片白 → 依團數把每一團調淡(12 團以內不變);深色爆炸煙不動 */
  var _thin = 1; try{ var _c0 = hex(o.colors[0]); if((_c0[0] * 0.3 + _c0[1] * 0.59 + _c0[2] * 0.11) > 130) _thin = Math.min(1, 12 / n); }catch(_eTh){}
  return function(g, t){
    for(var i = 0; i < P.length; i++){
      var p = P[i], lt = t - p.t0; if(lt < 0 || lt > p.life) continue;
      var u = lt / p.life, k = 1 - Math.exp(-2.5 * lt), x = p.x0 + p.vx * k / 2.5 * 2.5, y = p.y0 + p.vy * k + (o.rise || -60) * lt, r = p.r * lerp(0.5, 1.6, ease(u)), a = Math.min(o.alpha || 0.55, o.add ? 0.5 : 0.4) * env(u, 0.1, 0.6) * _thin;   /* ★ hq/mainfx 霧/煙加上限(疊很多團時再降),不再把整個戰場蓋成一片白 */
      g.globalCompositeOperation = o.add ? 'lighter' : 'source-over'; g.globalAlpha = clamp(a, 0, 1); g.drawImage(softSprite(p.c), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1;
    }
    g.globalCompositeOperation = 'source-over';
  };
};

/* 魔法陣 */
L.circle = function(o){
  return function(g, t){
    var lt = t - (o.t0 || 0), d = o.dur || 1.8; if(lt < 0 || lt > d) return;
    var u = lt / d, a = (o.alpha || 0.9) * env(u, 0.15, 0.3), R0 = (o.r || 420) * ease(u / 0.25);
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(o.x != null ? o.x : W / 2, o.y != null ? o.y : H / 2); g.scale(1, o.flat || 0.4); g.lineCap = 'round';
    var c = o.color;
    /* ★ hq/mainfx(老師 12-23 第 9 筆「細橢圓線圈」)法陣原本是 3～6px 的細線橢圓 → 改成有厚度的發光環:
       外層寬而淡的光暈＋中層色帶＋內層亮芯,中間再鋪一層淡淡的光,看起來是一圈發光的陣而不是線稿。只多幾筆描邊,不用模糊。 */
    function ring(r, w, al){
      if(r <= 1) return;
      g.strokeStyle = rgba(c, al * a * 0.13); g.lineWidth = w * 9; g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.stroke();
      g.strokeStyle = rgba(c, al * a * 0.3); g.lineWidth = w * 5; g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.stroke();
      g.strokeStyle = rgba(c, al * a * 0.6); g.lineWidth = w * 2.6; g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.stroke();
      g.strokeStyle = rgba('#ffffff', al * a * 0.9); g.lineWidth = w * 1.1; g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.stroke();
    }
    try{ glow(g, 0, 0, R0 * 1.05, c, a * 0.22); }catch(_eCg){}
    ring(R0, 8, 1); ring(R0 * 0.86, 4, 0.8); ring(R0 * 0.5, 5, 0.9);
    g.save(); g.rotate(lt * (o.spin || 0.8));
    var sides = o.sides || 6; g.strokeStyle = rgba(c, a); g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath();
    for(var i = 0; i <= sides; i++){ var an = (i * 2 % sides) / sides * 6.283 * (sides % 2 ? 1 : 1); var p = [Math.cos(i / sides * 6.283 * 2) * R0 * 0.86, Math.sin(i / sides * 6.283 * 2) * R0 * 0.86]; if(i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }
    g.stroke();
    if(o.runes){ g.font = 'bold ' + (R0 * 0.09) + 'px serif'; g.fillStyle = rgba('#ffffff', a); g.textAlign = 'center'; g.textBaseline = 'middle'; for(var k = 0; k < 16; k++){ var aa = k / 16 * 6.283; g.save(); g.translate(Math.cos(aa) * R0 * 0.93, Math.sin(aa) * R0 * 0.93); g.rotate(aa + 1.5708); g.fillText(o.runes[k % o.runes.length], 0, 0); g.restore(); } }
    g.restore(); g.restore();
  };
};

/* 波浪橫掃(水、聲波等):一條發光帶從一側掃到另一側 */
L.wave = function(o, R){
  return function(g, t){
    var lt = t - (o.t0 || 0), d = o.dur || 1.2; if(lt < 0 || lt > d) return;
    var u = lt / d, a = (o.alpha || 0.9) * env(u, 0.1, 0.35), y0 = o.y != null ? o.y : H * 0.7, amp = o.amp || 90, hgt = o.h || 320;
    var front = lerp(-W * 0.3, W * 1.3, ease(u)), dir = o.rtl ? -1 : 1;
    g.save(); if(o.rtl){ g.translate(W, 0); g.scale(-1, 1); } g.globalCompositeOperation = 'lighter';
    for(var layer = 0; layer < 3; layer++){
      g.beginPath(); g.moveTo(-50, H + 50);
      for(var x = -50; x <= W + 50; x += 20){ var behind = front - x; var hh = behind > 0 ? hgt * Math.min(1, behind / 500) * (layer === 0 ? 1 : (layer === 1 ? 0.75 : 0.45)) : 0; g.lineTo(x, y0 - hh + Math.sin(x / 140 + lt * 8 + layer) * amp * (hh / hgt)); }
      g.lineTo(W + 50, H + 50); g.closePath();
      var gr = g.createLinearGradient(0, y0 - hgt, 0, H); gr.addColorStop(0, rgba(layer === 2 ? '#ffffff' : o.color, a * (layer === 2 ? 0.5 : 0.35))); gr.addColorStop(1, rgba(o.color2 || o.color, a * 0.15));
      g.fillStyle = gr; g.fill();
    }
    g.restore();
  };
};

/* 大型剪影(山、龍、拳…):簡單向量路徑,淡入淡出+縮放 */
L.silhouette = function(o){
  return function(g, t){
    var lt = t - (o.t0 || 0), d = o.dur || 1.5; if(lt < 0 || lt > d) return;
    var u = lt / d, a = (o.alpha || 0.85) * env(u, 0.2, 0.35), s = lerp(o.s0 || 0.9, o.s1 || 1.05, ease(u));
    g.save(); g.translate(o.x != null ? o.x : W / 2, (o.y != null ? o.y : H / 2) + (o.dy || 0) * (1 - ease(u / 0.4))); g.scale(s, s); g.globalAlpha = a;
    if(o.rim){ g.shadowColor = o.rim; g.shadowBlur = 60; } o.draw(g, lt, u); g.restore(); g.globalAlpha = 1;
  };
};

/* 龍捲風:漏斗狀旋轉粒子 */
L.tornado = function(o, R){
  var n = o.n || 420, P = [], i; for(i = 0; i < n; i++) P.push({ h:R(), a:R() * 6.283, s:lerp(7, 16, R()), c:pick(R, o.colors), k:R() < (o.objFrac || 0) });
  return function(g, t){
    var lt = t - (o.t0 || 0), d = o.dur || 2; if(lt < 0 || lt > d) return;
    var A = env(lt / d, 0.15, 0.3), x0 = (o.x != null ? o.x : W / 2) + Math.sin(lt * 2) * (o.sway || 60), top = o.top != null ? o.top : -80, bot = o.bot != null ? o.bot : H * 0.95;
    g.save(); g.globalCompositeOperation = 'lighter';
    for(var i = 0; i < P.length; i++){
      var p = P[i], y = lerp(bot, top, p.h), rad = lerp(o.r0 || 60, o.r1 || 520, Math.pow(p.h, 1.3)) * ease(lt / 0.4), an = p.a + lt * (o.spin || 7) * (1.3 - p.h * 0.6);
      var x = x0 + Math.cos(an) * rad + Math.sin(p.h * 6 + lt * 3) * 30, z = Math.sin(an);
      if(p.k && o.obj){ g.globalCompositeOperation = 'source-over'; g.globalAlpha = A; g.fillStyle = o.obj; g.beginPath(); g.arc(x, y + z * rad * 0.15, p.s * 2.2, 0, 6.283); g.fill(); g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.arc(x - p.s * 0.6, y + z * rad * 0.15 - p.s * 0.6, p.s * 0.5, 0, 6.283); g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; continue; }
      glow(g, x, y + z * rad * 0.15, p.s * (2.4 + z), p.c, A * (0.5 + 0.35 * z));
    }
    g.restore();
  };
};
/* 雙螺旋(DNA) */
L.helix = function(o){
  return function(g, t){
    var lt = t - (o.t0 || 0), d = o.dur || 2; if(lt < 0 || lt > d) return;
    var A = env(lt / d, 0.15, 0.3), cy = o.y != null ? o.y : H / 2, amp = o.amp || 180, len = W * 1.1 * ease(lt / 0.6);
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate((W - len) / 2, cy); if(o.ang){ g.translate(len / 2, 0); g.rotate(o.ang); g.translate(-len / 2, 0); }
    for(var x = 0; x < len; x += 26){
      var ph = x / 140 + lt * 5, y1 = Math.sin(ph) * amp, y2 = -y1, z = Math.cos(ph);
      if(Math.floor(x / 26) % 2 === 0){ g.strokeStyle = rgba('#ffffff', A * 0.35); g.lineWidth = 4; g.beginPath(); g.moveTo(x, y1); g.lineTo(x, y2); g.stroke(); }
      glow(g, x, y1, 18 + z * 6, o.c1, A * (0.6 + 0.3 * z)); glow(g, x, y2, 18 - z * 6, o.c2, A * (0.6 - 0.3 * z));
      glow(g, x, y1, 6, '#ffffff', A * 0.8); glow(g, x, y2, 6, '#ffffff', A * 0.8);
    }
    g.restore();
  };
};
/* 蛇行光帶(水龍、緞帶、靈體):沿正弦路徑前進的光點串 */
L.serpent = function(o){
  return function(g, t){
    var lt = t - (o.t0 || 0), d = o.dur || 1.6; if(lt < 0 || lt > d) return;
    var A = env(lt / d, 0.1, 0.3), head = lerp(-0.25, 1.35, lt / d * (o.speed || 1)), seg = o.seg || 60, bodyLen = o.len || 0.45;
    g.save(); g.globalCompositeOperation = 'lighter';
    for(var i = seg; i >= 0; i--){
      var s = head - bodyLen * i / seg; if(s < -0.2 || s > 1.2) continue;
      var x = lerp(o.x0 != null ? o.x0 : -100, o.x1 != null ? o.x1 : W + 100, s), y = lerp(o.y0 != null ? o.y0 : H * 0.5, o.y1 != null ? o.y1 : H * 0.5, s) + Math.sin(s * (o.freq || 9) + lt * 4) * (o.amp || 160);
      var w = (o.w || 70) * (i === 0 ? 1.3 : (1 - i / seg * 0.75));
      glow(g, x, y, w * 2, o.color, A * 0.55); glow(g, x, y, w * 0.8, o.color2 || '#ffffff', A * 0.6);
      if(i === 0 && o.eyes){ glow(g, x + 20, y - 18, 16, o.eyes, A, true); glow(g, x + 20, y + 18, 16, o.eyes, A, true); }
    }
    g.restore();
  };
};
/* 地刺/冰柱/水晶:從地面竄出的尖錐 */
L.spikes = function(o, R){
  var n = o.n || 14, S = [], i; for(i = 0; i < n; i++) S.push({ x:lerp(o.xr ? o.xr[0] : 80, o.xr ? o.xr[1] : W - 80, (i + R() * 0.8) / n), h:lerp(o.h ? o.h[0] : 180, o.h ? o.h[1] : 460, R()), w:lerp(40, 90, R()), lean:(R() - 0.5) * 0.4, t0:(o.t0 || 0) + R() * (o.stagger || 0.35) });
  return function(g, t){
    for(var i = 0; i < S.length; i++){
      var s = S[i], lt = t - s.t0, d = o.life || 1.4; if(lt < 0 || lt > d) continue;
      var u = lt / d, hh = s.h * ease(u / 0.18), a = env(u, 0.02, 0.3), by = o.y != null ? o.y : H * 0.92;
      g.save(); g.translate(s.x, by); g.rotate(s.lean); g.globalAlpha = a;
      var gr = g.createLinearGradient(0, -hh, 0, 0); gr.addColorStop(0, o.c1 || '#ffffff'); gr.addColorStop(1, o.c2 || '#5ab0ff');
      g.fillStyle = gr; g.beginPath(); g.moveTo(-s.w / 2, 0); g.lineTo(0, -hh); g.lineTo(s.w / 2, 0); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -hh); g.lineTo(s.w / 2, 0); g.closePath(); g.fill();
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(o.edge || '#bfe6ff', 0.9); g.lineWidth = 3; g.beginPath(); g.moveTo(-s.w / 2, 0); g.lineTo(0, -hh); g.lineTo(s.w / 2, 0); g.stroke();
      g.restore(); g.globalAlpha = 1;
    }
  };
};
/* 六角護盾罩 */
L.hexdome = function(o){
  return function(g, t){
    var lt = t - (o.t0 || 0), d = o.dur || 2; if(lt < 0 || lt > d) return;
    var u = lt / d, A = (o.alpha || 0.9) * env(u, 0.12, 0.3), R0 = (o.r || 760) * ease(u / 0.25), cx = o.x != null ? o.x : W / 2, cy = o.y != null ? o.y : H * 0.92;
    g.save(); g.globalCompositeOperation = 'lighter'; g.beginPath(); g.ellipse(cx, cy, R0, R0 * 0.85, 0, Math.PI, 0); g.closePath(); g.clip();
    var gr = g.createRadialGradient(cx, cy, R0 * 0.2, cx, cy, R0); gr.addColorStop(0, rgba(o.color, 0.05 * A)); gr.addColorStop(0.85, rgba(o.color, 0.22 * A)); gr.addColorStop(1, rgba('#ffffff', 0.6 * A)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    var s = 56, hgt = s * Math.sqrt(3);
    for(var row = -1; row < H / hgt + 1; row++) for(var col = -1; col < W / (s * 1.5) + 1; col++){
      var x = col * s * 1.5, y = row * hgt + (col % 2 ? hgt / 2 : 0), dist = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy) / 0.72) / R0;
      var wave = Math.max(0, 1 - Math.abs(dist - ((lt * 0.9) % 1.2)) * 6);
      g.strokeStyle = rgba(o.color, A * (0.25 + 0.6 * wave)); g.lineWidth = 2.5 + wave * 3; g.beginPath();
      for(var k = 0; k < 6; k++){ var an = k / 6 * 6.283; var px = x + Math.cos(an) * s * 0.95, py = y + Math.sin(an) * s * 0.95; if(k) g.lineTo(px, py); else g.moveTo(px, py); } g.closePath(); g.stroke();
    }
    g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba('#ffffff', A); g.lineWidth = 6; g.beginPath(); g.ellipse(cx, cy, R0, R0 * 0.85, 0, Math.PI, 0); g.stroke(); g.restore();
  };
};
/* 速度線(放射或橫向) */
L.streaks = function(o, R){
  var n = o.n || 60, S = [], i; for(i = 0; i < n; i++) S.push({ y:R() * H, a:R() * 6.283, l:lerp(200, 700, R()), w:lerp(2, 7, R()), sp:lerp(1500, 3500, R()), t0:(o.t0 || 0) + R() * (o.stagger || 1), c:pick(R, o.colors) });
  return function(g, t){
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for(var i = 0; i < S.length; i++){
      var s = S[i], lt = t - s.t0, d = o.life || 0.45; if(lt < 0 || lt > d) continue;
      var a = (o.alpha || 0.8) * bell(lt / d), x1, y1, x2, y2;
      if(o.radial){ var r = lerp(1300, 120, lt / d); x1 = W / 2 + Math.cos(s.a) * r; y1 = H / 2 + Math.sin(s.a) * r; x2 = W / 2 + Math.cos(s.a) * (r + s.l); y2 = H / 2 + Math.sin(s.a) * (r + s.l); }
      else { var x = (o.rtl ? W + 200 - s.sp * lt : -200 + s.sp * lt); x1 = x; y1 = s.y; x2 = x + (o.rtl ? s.l : -s.l); y2 = s.y; }
      g.fillStyle = rgba(s.c, a); var sl = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / sl * s.w * 0.75, ny = (x2 - x1) / sl * s.w * 0.75, mx = lerp(x1, x2, 0.3), my = lerp(y1, y2, 0.3); g.beginPath(); g.moveTo(x1, y1); g.lineTo(mx + nx, my + ny); g.lineTo(x2, y2); g.lineTo(mx - nx, my - ny); g.closePath(); g.fill(); // 速度線兩端都尖
    }
    g.restore();
  };
};
/* 下雨(細線斜落) */
L.rain = function(o, R){
  var n = o.n || 160, P = [], i; for(i = 0; i < n; i++) P.push({ x:R() * (W + 400) - 200, y:R() * H, sp:lerp(1800, 2600, R()), l:lerp(40, 90, R()) });
  return function(g, t){
    var lt = t - (o.t0 || 0), d = o.dur || 2; if(lt < 0 || lt > d) return; var A = (o.alpha || 0.5) * env(lt / d, 0.1, 0.25);
    g.save(); g.strokeStyle = rgba(o.color || '#cfe6ff', A); g.lineWidth = 2.5; g.beginPath();
    for(var i = 0; i < P.length; i++){ var p = P[i], y = (p.y + p.sp * lt) % (H + 100) - 50, x = p.x - (y - p.y) * 0.18; g.moveTo(x, y); g.lineTo(x - p.l * 0.18, y - p.l); }
    g.stroke(); g.restore();
  };
};
/* 星座連線 */
L.constellation = function(o, R){
  var n = o.n || 14, P = [], i; for(i = 0; i < n; i++) P.push([lerp(200, W - 200, R()), lerp(80, H * 0.6, R())]);
  return function(g, t){
    var lt = t - (o.t0 || 0), d = o.dur || 2; if(lt < 0 || lt > d) return; var A = env(lt / d, 0.15, 0.3), prog = ease(lt / d / 0.6) * (P.length - 1);
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(o.color, A * 0.8); g.lineWidth = 3; g.beginPath(); g.moveTo(P[0][0], P[0][1]);
    for(var i = 1; i <= Math.floor(prog); i++) g.lineTo(P[i][0], P[i][1]);
    var f = prog % 1, k = Math.floor(prog); if(k + 1 < P.length) g.lineTo(lerp(P[k][0], P[k + 1][0], f), lerp(P[k][1], P[k + 1][1], f)); g.stroke();
    for(var j = 0; j <= Math.min(k + 1, P.length - 1); j++){ glow(g, P[j][0], P[j][1], 40, o.color, A, true); }
    g.restore();
  };
};
/* 光球軌道(繞中心旋轉的幾顆大光球) */
L.orbs = function(o){
  return function(g, t){
    var lt = t - (o.t0 || 0), d = o.dur || 2; if(lt < 0 || lt > d) return; var A = env(lt / d, 0.15, 0.3), n = o.colors.length, rr = (o.r || 380) * (o.collapse ? lerp(1, 0.05, easeIn(clamp((lt / d - 0.55) / 0.35, 0, 1))) : 1) * ease(lt / 0.5);
    g.save(); g.globalCompositeOperation = 'lighter';
    for(var i = 0; i < n; i++){ var an = i / n * 6.283 + lt * (o.spin || 2.5), x = (o.x != null ? o.x : W / 2) + Math.cos(an) * rr, y = (o.y != null ? o.y : H / 2) + Math.sin(an) * rr * (o.flat || 0.5);
      for(var k = 1; k < 10; k++){ var a2 = an - k * 0.06; glow(g, (o.x != null ? o.x : W / 2) + Math.cos(a2) * rr, (o.y != null ? o.y : H / 2) + Math.sin(a2) * rr * (o.flat || 0.5), (o.size || 70) * (1 - k / 12), o.colors[i], A * 0.25 * (1 - k / 10)); }
      glow(g, x, y, (o.size || 70) * 1.6, o.colors[i], A * 0.9); glow(g, x, y, (o.size || 70) * 0.55, '#ffffff', A, true); }
    g.restore();
  };
};

/* 畫面震動:回傳偏移(由 render 套用) */
function shakeAt(rec, t){
  var sx = 0, sy = 0; (rec.shake || []).forEach(function(s){ var lt = t - s[0]; if(lt < 0 || lt > s[1]) return; var k = s[2] * (1 - lt / s[1]); sx += Math.sin(lt * 90) * k; sy += Math.cos(lt * 77) * k; }); return [sx, sy];
}

/* ════════ 建立 / 繪製 ════════ */
function build(rec){
  var R = rng(hash(rec.id || 'x')), layers = [];
  rec.layers.forEach(function(spec){ var f = L[spec[0]]; if(!f) throw new Error('未知圖層 ' + spec[0]); layers.push(f(spec[1], R)); });
  return { rec:rec, layers:layers };
}
function draw(ctx, B, t, scale){
  var g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height);
  var sh = shakeAt(B.rec, t); g.setTransform(scale, 0, 0, scale, sh[0] * scale, sh[1] * scale);
  for(var i = 0; i < B.layers.length; i++) B.layers[i](g, t);
}
root.LXFS = { glyphPic:glyphPic, W:W, H:H, build:build, draw:draw, L:L, glow:glow, rgba:rgba, env:env, ease:ease, bell:bell, lerp:lerp };
try{ if(root.LXFS_REFINE) root.LXFS_REFINE(root.LXFS); }catch(e){}   /* ★ fxMerge 九種圖層改畫(共用 lxfs_refine.js;沒載入就維持原畫法) */
})(typeof window !== 'undefined' ? window : this);
/* 爆發特效配方(第 1 組):id = fx/fs 檔名(沿用原本 GIF/WebP 的名字) */
(function(root){
var W = 1920, H = 1080, PI = Math.PI;
function mountain(col1, col2, snow){
  return function(g){
    g.beginPath(); g.moveTo(-1100, 420); g.lineTo(-700, 120); g.lineTo(-520, 200); g.lineTo(-260, -160); g.lineTo(-120, -90); g.lineTo(0, -330); g.lineTo(140, -120); g.lineTo(300, -200); g.lineTo(560, 140); g.lineTo(760, 60); g.lineTo(1100, 420); g.closePath();
    var gr = g.createLinearGradient(0, -330, 0, 420); gr.addColorStop(0, col1); gr.addColorStop(1, col2); g.fillStyle = gr; g.fill();
    g.fillStyle = snow; g.beginPath(); g.moveTo(-90, -150); g.lineTo(0, -330); g.lineTo(100, -150); g.lineTo(50, -175); g.lineTo(10, -140); g.lineTo(-40, -180); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-330, -80); g.lineTo(-260, -160); g.lineTo(-180, -60); g.lineTo(-240, -85); g.closePath(); g.fill();
  };
}
root.LXFS_RECIPES = (root.LXFS_RECIPES || []).concat([
{ id:'玉山崩天裂', dur:2.6, shake:[[0.55, 0.5, 26], [1.05, 0.9, 34]], layers:[
  ['vignette', { color:'#1a0f06', alpha:0.55, dur:2.6 }],
  ['beam', { x:W / 2, top:-60, bot:H * 0.55, w:90, color:'#ffd27a', t0:0.05, dur:0.9, grow:true }],
  ['bolt', { n:4, xs:[W * 0.5, W * 0.42, W * 0.6, W * 0.33], ty:H * 0.3, color:'#ffcf6a', t0:0.05, gap:0.07, life:0.45, thick:0.8 }],
  ['flash', { color:'#3a2a14', t0:0.0, dur:2.4, alpha:0.35, dark:true }],
  ['silhouette', { y:H * 0.98, dy:520, t0:0.1, dur:2.4, s0:1.45, s1:1.6, alpha:0.95, rim:'#ffcf6a', draw:mountain('#7c9a86', '#24322a', '#f4fbff') }],
  ['beam', { x:W * 0.5, top:-60, bot:H * 0.42, w:420, color:'#ffcf6a', t0:0.12, dur:0.7, alpha:0.45 }],
  ['meteor', { n:7, tx:[W * 0.18, W * 0.34, W * 0.5, W * 0.64, W * 0.8, W * 0.26, W * 0.72], ty:H * 0.8, ang:1.25, dist:1300, t0:0.35, gap:0.09, fly:0.42, size:[55, 95], color:'#ff9a3a', colors:['#ffb347', '#ff7a2a', '#ffd27a'], trail:0.4, rock:['#c9a27a', '#4a3020'] }],
  ['flash', { color:'#ffd9a0', t0:0.78, dur:0.35, alpha:0.55 }],
  ['crack', { x:W / 2, y:H * 0.86, n:10, len:[700, 1150], color:'#ffa23a', dark:'#1e1006', w:30, t0:0.75, dur:1.75, flat:0.22 }],
  ['ring', { x:W / 2, y:H * 0.86, color:'#ffcf8a', t0:0.8, dur:0.8, r0:60, r1:1300, w:30, flat:0.3 }],
  ['rocks', { x:W / 2, y:H * 0.88, n:34, jitter:1400, size:[18, 62], speed:[700, 1500], spread:1.2, t0:0.8, stagger:0.45, light:'#b89470', dark:'#3b2817', hot:'#ff9a3a' }],
  ['smoke', { area:[0, H * 0.78, W, H * 0.95], n:34, colors:['#8a7458', '#6b5a46', '#a28c6c'], t0:0.85, stagger:0.4, size:[120, 280], speed:[60, 400], alpha:0.5, rise:-80 }],
  ['particles', { area:[0, H * 0.75, W, H * 0.95], n:140, colors:['#ffb347', '#ffd27a', '#ff7a2a'], dir:-PI / 2, spread:1.2, speed:[300, 1100], gravity:900, size:[3, 8], life:[0.6, 1.3], t0:0.85, stagger:0.5, trail:0.05 }]
]},
{ id:'刀光', dur:2.4, shake:[[0.3, 0.3, 14], [0.9, 0.35, 18]], layers:[
  ['vignette', { color:'#05060c', alpha:0.45, dur:2.4 }],
  ['slash', { n:5, color:'#7fd4ff', t0:0.1, gap:0.16, life:0.5, r:[420, 700], arc:2.4, thick:1.1 }],
  ['slash', { n:1, x:W / 2, y:H / 2, r:[900, 900], rot:-0.35, rotJ:0, color:'#ffffff', t0:0.95, life:0.6, arc:2.8, thick:1.8, flat:0.3 }],
  ['flash', { color:'#bfe8ff', t0:1.0, dur:0.3, alpha:0.5 }],
  ['particles', { x:W / 2, y:H / 2, n:160, jitter:600, colors:['#bfe8ff', '#7fd4ff', '#ffffff'], speed:[400, 1500], size:[2, 6], life:[0.3, 0.8], t0:0.15, stagger:1.0, trail:0.04 }]
]},
{ id:'天雷', dur:2.2, shake:[[0.2, 1.4, 16]], layers:[
  ['vignette', { color:'#050818', alpha:0.6, dur:2.2 }],
  ['bolt', { n:10, xr:[150, W - 150], color:'#8fc8ff', t0:0.1, stagger:1.2, life:0.32, thick:1.2 }],
  ['flash', { color:'#cfe6ff', t0:0.12, dur:0.18, alpha:0.55 }], ['flash', { color:'#cfe6ff', t0:0.62, dur:0.18, alpha:0.45 }], ['flash', { color:'#cfe6ff', t0:1.05, dur:0.2, alpha:0.5 }],
  ['particles', { area:[100, H * 0.55, W - 100, H * 0.85], n:180, colors:['#ffffff', '#8fc8ff', '#5aa0ff'], dir:-PI / 2, spread:2.4, speed:[200, 900], gravity:700, size:[2, 5], life:[0.3, 0.7], t0:0.15, stagger:1.3, trail:0.03 }]
]},
{ id:'太陽火球', dur:2.6, shake:[[1.2, 0.8, 24]], layers:[
  ['vignette', { color:'#200800', alpha:0.45, dur:2.6 }],
  ['rays', { x:W / 2, y:H * 0.28, n:22, color:'#ffb030', t0:0.0, dur:1.4, r:1400, spin:0.25, alpha:0.55 }],
  ['meteor', { n:1, tx:W / 2, ty:H * 0.72, ang:PI / 2, dist:500, t0:0.7, fly:0.5, size:[230, 230], color:'#ff9a20', colors:['#ffcf40', '#ff7a10'], trail:0.6 }],
  ['flash', { color:'#ffd27a', t0:1.18, dur:0.45, alpha:0.7, radial:true, x:W / 2, y:H * 0.72 }],
  ['ring', { x:W / 2, y:H * 0.74, color:'#ffb030', t0:1.2, dur:0.9, r0:80, r1:1400, w:40, flat:0.35 }],
  ['particles', { x:W / 2, y:H * 0.72, n:260, colors:['#ffd27a', '#ff9a20', '#ff5a10', '#ffffff'], speed:[400, 1800], size:[4, 11], life:[0.5, 1.2], t0:1.2, stagger:0.2, gravity:300, trail:0.05 }],
  ['smoke', { x:W / 2, y:H * 0.75, n:20, colors:['#ff8a30', '#ffb050'], add:true, t0:1.25, size:[150, 320], speed:[200, 700], alpha:0.35 }]
]},
{ id:'花瓣飛起', dur:2.6, layers:[
  ['flash', { color:'#ffb6d9', t0:0, dur:2.2, alpha:0.12, radial:true }],
  ['glyphs', { area:[-100, H * 0.7, W + 100, H + 80], n:110, kinds:['petal'], colors:['#ffc1de', '#ff8fc4', '#ffe3f0', '#ffd0e6'], dir:-PI / 2 - 0.25, spread:0.9, speed:[350, 800], size:[30, 62], spin:5, life:[1.4, 2.2], t0:0, stagger:0.8, sway:60, flipX:true, halo:false }],
  ['vortex', { x:W / 2, y:H * 0.55, n:200, r:850, colors:['#ffc1de', '#ffffff', '#ff8fc4'], dot:2.4, t0:0.3, dur:2.1, spin:2.2, flat:0.5 }],
  ['particles', { area:[0, 0, W, H], n:90, colors:['#ffffff', '#ffd6ea'], speed:[20, 80], size:[2, 5], life:[0.6, 1.4], t0:0.2, stagger:1.6, twinkle:true }]
]},
{ id:'漣漪', dur:2.6, layers:[
  ['vignette', { color:'#00121e', alpha:0.4, dur:2.6 }],
  ['ring', { x:W / 2, y:H * 0.7, color:'#6fe0ff', t0:0.0, dur:1.4, r0:30, r1:1100, w:18, flat:0.32 }],
  ['ring', { x:W / 2, y:H * 0.7, color:'#6fe0ff', t0:0.35, dur:1.4, r0:30, r1:1100, w:18, flat:0.32 }],
  ['ring', { x:W / 2, y:H * 0.7, color:'#a8f0ff', t0:0.7, dur:1.4, r0:30, r1:1100, w:18, flat:0.32 }],
  ['ring', { x:W / 2, y:H * 0.7, color:'#6fe0ff', t0:1.05, dur:1.4, r0:30, r1:1100, w:18, flat:0.32 }],
  ['glyphs', { x:W / 2, y:H * 0.7, jitter:900, n:40, kinds:['bubble'], colors:['#bff4ff', '#7fe2ff'], speed:[80, 260], size:[10, 28], t0:0.2, stagger:1.6, halo:false }],
  ['particles', { x:W / 2, y:H * 0.68, n:120, jitter:200, colors:['#e0fbff', '#6fe0ff'], dir:-PI / 2, spread:1.4, speed:[400, 1100], gravity:1400, size:[3, 8], life:[0.6, 1.1], t0:0.05, stagger:0.4 }]
]}
]);
})(typeof window !== 'undefined' ? window : this);
/* 爆發特效配方(第 2 組) */
(function(root){
var W = 1920, H = 1080, PI = Math.PI;
function boom(x, y, cols, t0, k, extra){
  k = k || 1;
  var L = [
    ['flash', { color:cols[0], t0:t0, dur:0.4, alpha:0.55, radial:true, x:x, y:y }],
    ['ring', { x:x, y:y, color:cols[1] || cols[0], t0:t0, dur:0.8, r0:40, r1:900 * k, w:28 * k, flat:0.5 }],
    ['particles', { x:x, y:y, n:Math.round(180 * k), colors:cols.concat(['#ffffff']), speed:[300 * k, 1500 * k], size:[3, 9], life:[0.4, 1.0], t0:t0, stagger:0.12, gravity:400, trail:0.04 }],
    ['smoke', { x:x, y:y, n:16, colors:cols, add:true, t0:t0 + 0.02, size:[120 * k, 280 * k], speed:[150, 600], alpha:0.35 }]
  ];
  return extra ? L.concat(extra) : L;
}
function vig(c, a, d){ return ['vignette', { color:c, alpha:a || 0.5, dur:d || 2.4 }]; }
function sparkle(cols, t0, d, n){ return ['particles', { area:[0, 0, W, H], n:n || 90, colors:cols, speed:[10, 60], size:[3, 7], life:[0.5, 1.2], t0:t0 || 0, stagger:d || 1.6, twinkle:true }]; }
var R2 = [
{ id:'花草搖曳', dur:2.6, layers:[
  ['flash', { color:'#9dffb0', t0:0, dur:2.4, alpha:0.1, radial:true, y:H * 0.8 }],
  ['wave', { y:H * 0.95, h:300, amp:40, color:'#5fe07a', color2:'#2a8a3a', t0:0, dur:2.4, alpha:0.7 }],
  ['glyphs', { area:[-50, H * 0.85, W + 50, H + 60], n:70, kinds:['leaf'], colors:['#6fe08a', '#3fbf5a', '#a8f0a0'], dir:-PI / 2, spread:0.7, speed:[300, 700], size:[26, 52], spin:3, life:[1.2, 2], t0:0.1, stagger:0.9, sway:50, halo:false }],
  ['glyphs', { area:[-50, H * 0.85, W + 50, H + 60], n:60, kinds:['petal'], colors:['#ffc1de', '#ffe680', '#ffffff', '#ff9ccb'], dir:-PI / 2, spread:0.9, speed:[350, 800], size:[22, 44], spin:5, life:[1.2, 2], t0:0.3, stagger:0.9, sway:60, flipX:true, halo:false }],
  sparkle(['#eaffd0', '#ffffff', '#ffe6f2'], 0.3, 1.8, 110)
]},
{ id:'萬鏡映虛獄', dur:2.6, shake:[[1.3, 0.5, 16]], layers:[
  vig('#100620', 0.6, 2.6),
  ['circle', { x:W / 2, y:H * 0.55, r:620, color:'#b48cff', t0:0, dur:2.4, flat:0.42, spin:0.6, sides:7, runes:['鏡', '虛', '獄', '映'] }],
  ['glyphs', { x:W / 2, y:H * 0.5, jitter:1600, n:46, kinds:['diamond'], colors:['#cfe8ff', '#b48cff', '#8ff0ff'], speed:[60, 180], size:[40, 90], spin:2, life:[1.2, 1.6], t0:0.1, stagger:0.5, pop:true }],
  ['flash', { color:'#e6d6ff', t0:1.3, dur:0.3, alpha:0.6 }],
  ['glyphs', { x:W / 2, y:H * 0.55, n:70, kinds:['diamond'], colors:['#ffffff', '#cfe8ff', '#b48cff'], dir:0, spread:6.28, speed:[600, 1600], size:[14, 36], spin:9, life:[0.6, 1], t0:1.3, stagger:0.1 }],
  ['ring', { x:W / 2, y:H * 0.55, color:'#b48cff', t0:1.3, dur:0.8, r0:60, r1:1300, w:30, flat:0.45 }]
]},
{ id:'多火球射線', dur:2.6, shake:[[0.6, 1.4, 14]], layers:[
  vig('#1a0500', 0.45, 2.6),
  ['meteor', { n:14, ty:H * 0.72, ang:0.45, dist:1700, t0:0.05, gap:0.1, fly:0.45, size:[45, 80], color:'#ff7a1a', colors:['#ffcf40', '#ff5a10'], trail:0.5 }],
  ['particles', { area:[100, H * 0.6, W - 100, H * 0.85], n:280, colors:['#ffcf40', '#ff7a1a', '#ff3a10', '#ffffff'], speed:[200, 1000], size:[4, 10], life:[0.4, 0.9], t0:0.5, stagger:1.4, gravity:500, trail:0.04 }],
  ['smoke', { area:[100, H * 0.65, W - 100, H * 0.85], n:26, colors:['#ff6a20', '#ffaa40'], add:true, t0:0.5, stagger:1.3, size:[110, 240], speed:[60, 300], alpha:0.3 }]
]},
{ id:'龍捲風', dur:2.6, shake:[[0.4, 1.8, 8]], layers:[
  vig('#06140e', 0.4, 2.6),
  ['tornado', { x:W / 2, n:320, colors:['#d8fff0', '#8fe8c8', '#ffffff'], t0:0, dur:2.5, spin:8, r0:70, r1:560, sway:120 }],
  ['streaks', { n:70, colors:['#d8fff0', '#ffffff'], t0:0.1, stagger:2.0, life:0.5, alpha:0.55 }],
  ['glyphs', { x:W / 2, y:H * 0.85, jitter:500, n:30, kinds:['leaf'], colors:['#8fe8a0', '#c8f0b0'], dir:-PI / 2, spread:2.4, speed:[400, 900], size:[20, 36], spin:12, life:[0.9, 1.5], t0:0.2, stagger:1.6, halo:false }],
  ['smoke', { area:[W * 0.3, H * 0.85, W * 0.7, H * 0.95], n:20, colors:['#cfe8d8', '#a8c8b8'], t0:0.2, stagger:1.5, size:[120, 260], speed:[200, 700], alpha:0.3 }]
]},
{ id:'持續神聖光芒', dur:3.0, layers:[
  ['flash', { color:'#fff2c0', t0:0, dur:2.9, alpha:0.18, radial:true, y:H * 0.2 }],
  ['rays', { x:W / 2, y:-60, n:18, color:'#ffe08a', t0:0, dur:2.9, r:1500, spin:0.08, alpha:0.5 }],
  ['beam', { x:W * 0.25, w:150, color:'#ffe9a0', t0:0.2, dur:2.4, alpha:0.7 }], ['beam', { x:W * 0.5, w:220, color:'#fff2c0', t0:0.05, dur:2.7, alpha:0.8 }], ['beam', { x:W * 0.75, w:150, color:'#ffe9a0', t0:0.35, dur:2.3, alpha:0.7 }],
  ['glyphs', { area:[0, -100, W, 0], n:40, kinds:['feather'], colors:['#ffffff', '#fff6d8'], dir:PI / 2, spread:0.4, speed:[120, 260], size:[22, 40], spin:1.5, life:[2, 2.8], t0:0, stagger:1.2, sway:80, halo:true }],
  sparkle(['#fff6d0', '#ffffff', '#ffe08a'], 0.2, 2.4, 140)
]},
{ id:'地火爆炸', dur:2.6, shake:[[0.5, 1.0, 26]], layers:[
  vig('#1a0400', 0.5, 2.6),
  ['crack', { x:W / 2, y:H * 0.86, n:9, len:[600, 1000], color:'#ff6a10', dark:'#1a0500', w:26, t0:0.05, dur:2.2, flat:0.24 }],
  ['beam', { x:W * 0.2, top:-50, bot:H * 0.9, w:170, color:'#ff5a10', t0:0.45, dur:1.1, alpha:0.85 }], ['beam', { x:W * 0.5, top:-50, bot:H * 0.9, w:240, color:'#ff7a20', t0:0.5, dur:1.2, alpha:0.9 }], ['beam', { x:W * 0.8, top:-50, bot:H * 0.9, w:170, color:'#ff5a10', t0:0.55, dur:1.1, alpha:0.85 }],
  ['particles', { area:[100, H * 0.8, W - 100, H * 0.92], n:320, colors:['#ffcf40', '#ff7a1a', '#ff3a10', '#ffffff'], dir:-PI / 2, spread:0.7, speed:[600, 1800], size:[4, 11], life:[0.6, 1.2], t0:0.45, stagger:0.6, gravity:600, trail:0.05 }],
  ['rocks', { x:W / 2, y:H * 0.9, jitter:1400, n:26, size:[16, 48], speed:[700, 1400], t0:0.5, stagger:0.4, light:'#7a4a30', dark:'#2a1008', hot:'#ff6a10' }],
  ['smoke', { area:[0, H * 0.75, W, H * 0.92], n:26, colors:['#3a2418', '#5a3020'], t0:0.6, stagger:0.6, size:[150, 300], speed:[60, 300], alpha:0.5, rise:-120 }]
]},
{ id:'召喚', dur:2.6, layers:[
  vig('#0a0618', 0.45, 2.6),
  ['circle', { x:W / 2, y:H * 0.82, r:620, color:'#7ad8ff', t0:0, dur:2.5, flat:0.32, spin:0.9, sides:5, runes:['召', '喚', '龍', '雲', '魄'] }],
  ['beam', { x:W / 2, top:-60, bot:H * 0.85, w:320, color:'#8fe0ff', t0:0.5, dur:1.7, alpha:0.85 }],
  ['particles', { area:[W * 0.3, H * 0.75, W * 0.7, H * 0.88], n:200, colors:['#bff0ff', '#7ad8ff', '#ffffff'], dir:-PI / 2, spread:0.3, speed:[300, 900], size:[3, 8], life:[0.8, 1.4], t0:0.4, stagger:1.3, wave:20 }],
  ['serpent', { x0:W * 0.5, x1:W * 0.5, y0:H * 1.1, y1:-H * 0.4, amp:180, freq:10, w:60, len:0.5, color:'#7ad8ff', color2:'#e0fbff', t0:0.6, dur:1.6, eyes:'#ffe066' }],
  ['flash', { color:'#d0f4ff', t0:0.55, dur:0.4, alpha:0.4 }]
]},
{ id:'神木復仇之火', dur:2.6, shake:[[0.7, 1.0, 14]], layers:[
  vig('#0e1400', 0.45, 2.6),
  ['particles', { area:[0, H * 0.85, W, H + 20], n:380, colors:['#ffcf40', '#ff7a1a', '#ff4a10', '#9cff4a'], dir:-PI / 2, spread:0.35, speed:[500, 1300], size:[6, 14], life:[0.7, 1.3], t0:0, stagger:1.8, wave:30, grow:0.4 }],
  ['glyphs', { area:[0, H * 0.8, W, H], n:45, kinds:['leaf'], colors:['#5fc04a', '#9cff4a', '#ffcf40'], dir:-PI / 2, spread:0.8, speed:[400, 900], size:[24, 44], spin:6, life:[1, 1.6], t0:0.2, stagger:1.4, halo:true }],
  ['beam', { x:W / 2, top:-50, bot:H, w:260, color:'#ff8a20', t0:0.6, dur:1.4, alpha:0.75 }],
  ['ring', { x:W / 2, y:H * 0.85, color:'#9cff4a', t0:0.65, dur:0.9, r0:60, r1:1200, w:30, flat:0.3 }]
]},
{ id:'紫光籠罩吸收', dur:2.6, layers:[
  vig('#12001e', 0.6, 2.6),
  ['vortex', { x:W / 2, y:H / 2, n:320, r:1000, colors:['#c47aff', '#8a3aff', '#ffffff', '#ff7ae8'], t0:0, dur:2.5, spin:2.8, flat:0.55, inward:true, dot:2.2 }],
  ['particles', { area:[0, 0, W, H], n:160, colors:['#d8a8ff', '#8a3aff'], speed:[20, 40], size:[4, 8], life:[1, 1.6], t0:0, stagger:1.2 }],
  ['flash', { color:'#c47aff', t0:1.7, dur:0.5, alpha:0.5, radial:true }],
  ['ring', { x:W / 2, y:H / 2, color:'#d8a8ff', t0:1.8, dur:0.7, r0:1100, r1:40, w:30, flat:0.6 }]
]},
{ id:'摩天爆破煙火祭', dur:3.2, shake:[[0.6, 2.2, 8]], layers:[
  ['flash', { color:'#1a0830', t0:0, dur:3.1, alpha:0.35, dark:true }],
  ['particles', { x:W * 0.25, y:H * 0.3, n:200, colors:['#ff5a7a', '#ffd040', '#ffffff'], speed:[200, 900], size:[4, 9], life:[0.8, 1.4], t0:0.3, stagger:0.05, gravity:350, trail:0.08, drag:1.4 }],
  ['particles', { x:W * 0.55, y:H * 0.2, n:240, colors:['#5ad8ff', '#a87aff', '#ffffff'], speed:[200, 1000], size:[4, 9], life:[0.8, 1.4], t0:0.7, stagger:0.05, gravity:350, trail:0.08, drag:1.4 }],
  ['particles', { x:W * 0.8, y:H * 0.35, n:200, colors:['#7aff8a', '#ffe060', '#ffffff'], speed:[200, 900], size:[4, 9], life:[0.8, 1.4], t0:1.05, stagger:0.05, gravity:350, trail:0.08, drag:1.4 }],
  ['particles', { x:W * 0.4, y:H * 0.42, n:240, colors:['#ff8a3a', '#ff4aa8', '#ffffff'], speed:[200, 1000], size:[4, 9], life:[0.8, 1.4], t0:1.4, stagger:0.05, gravity:350, trail:0.08, drag:1.4 }],
  ['particles', { x:W * 0.65, y:H * 0.28, n:280, colors:['#ffd040', '#ffffff', '#ff5a5a', '#5ad8ff'], speed:[300, 1200], size:[4, 10], life:[0.9, 1.5], t0:1.75, stagger:0.05, gravity:350, trail:0.08, drag:1.4 }],
  ['flash', { color:'#ffe6a0', t0:0.3, dur:0.25, alpha:0.3 }], ['flash', { color:'#a0e6ff', t0:0.7, dur:0.25, alpha:0.3 }], ['flash', { color:'#fff0a0', t0:1.75, dur:0.3, alpha:0.4 }],
  ['meteor', { n:5, tx:[W * 0.25, W * 0.55, W * 0.8, W * 0.4, W * 0.65], ty:H * 0.3, ang:PI / 2, dist:-800, t0:0.0, gap:0.37, fly:0.3, size:[14, 18], color:'#ffe6a0', trail:0.5 }]
]},
{ id:'時空穿梭', dur:2.4, layers:[
  vig('#000a1e', 0.55, 2.4),
  ['streaks', { n:120, radial:true, colors:['#8fd0ff', '#ffffff', '#c8a8ff'], t0:0, stagger:2.0, life:0.4, alpha:0.8 }],
  ['circle', { x:W / 2, y:H / 2, r:460, color:'#8fd0ff', t0:0.1, dur:2.2, flat:1, spin:-1.5, sides:12, runes:['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ', 'Ⅵ', 'Ⅶ', 'Ⅷ', 'Ⅸ', 'Ⅹ', 'Ⅺ', 'Ⅻ'] }],
  ['vortex', { x:W / 2, y:H / 2, n:200, r:600, colors:['#8fd0ff', '#c8a8ff', '#ffffff'], t0:0.2, dur:2.0, spin:5, flat:1, inward:true }],
  ['flash', { color:'#d8f0ff', t0:1.6, dur:0.4, alpha:0.6, radial:true }]
]},
{ id:'基因結構', dur:2.6, layers:[
  vig('#001410', 0.45, 2.6),
  ['helix', { y:H * 0.5, amp:200, c1:'#5affc8', c2:'#5ab4ff', t0:0, dur:2.5, ang:-0.25 }],
  ['glyphs', { area:[0, 0, W, H], n:30, kinds:['+'], colors:['#8affd0', '#ffffff'], speed:[20, 80], size:[24, 40], spin:1, life:[1, 1.6], t0:0.4, stagger:1.6, pop:true }],
  sparkle(['#c8fff0', '#ffffff'], 0.2, 2.0, 100),
  ['flash', { color:'#a8ffe0', t0:1.7, dur:0.5, alpha:0.35 }]
]},
{ id:'數位代碼', dur:2.6, layers:[
  vig('#001006', 0.55, 2.6),
  ['glyphs', { area:[0, -200, W, 0], n:200, kinds:['0', '1'], colors:['#5aff8a', '#2acf5a', '#c8ffd8'], dir:PI / 2, spread:0.02, speed:[500, 1000], size:[22, 40], spin:0, life:[1.2, 1.8], t0:0, stagger:1.2, halo:false, upright:true }],
  ['circle', { x:W / 2, y:H * 0.55, r:500, color:'#5aff8a', t0:0.4, dur:2.0, flat:0.45, spin:1, sides:4, runes:['0', '1', '{', '}'] }],
  ['flash', { color:'#a8ffc0', t0:1.4, dur:0.4, alpha:0.4 }],
  ['ring', { x:W / 2, y:H * 0.55, color:'#5aff8a', t0:1.4, dur:0.8, r0:50, r1:1300, w:24, flat:0.45 }]
]},
{ id:'禁錮', dur:2.6, shake:[[0.55, 0.4, 18]], layers:[
  vig('#0c0016', 0.6, 2.6),
  ['beam', { x:W * 0.12, top:-60, bot:H, w:70, color:'#b06aff', t0:0.3, dur:2.0, grow:true }], ['beam', { x:W * 0.3, top:-60, bot:H, w:70, color:'#b06aff', t0:0.36, dur:1.95, grow:true }], ['beam', { x:W * 0.5, top:-60, bot:H, w:70, color:'#b06aff', t0:0.42, dur:1.9, grow:true }], ['beam', { x:W * 0.7, top:-60, bot:H, w:70, color:'#b06aff', t0:0.48, dur:1.85, grow:true }], ['beam', { x:W * 0.88, top:-60, bot:H, w:70, color:'#b06aff', t0:0.54, dur:1.8, grow:true }],
  ['circle', { x:W / 2, y:H * 0.88, r:820, color:'#b06aff', t0:0, dur:2.5, flat:0.22, spin:0.6, sides:6, runes:['禁', '錮', '封', '印'] }],
  ['circle', { x:W / 2, y:H * 0.08, r:820, color:'#b06aff', t0:0.2, dur:2.3, flat:0.22, spin:-0.6, sides:6 }],
  ['particles', { area:[0, 0, W, H], n:120, colors:['#d8a8ff', '#ffffff'], speed:[20, 60], size:[3, 6], life:[0.6, 1.2], t0:0.6, stagger:1.6, twinkle:true }],
  ['flash', { color:'#d8a8ff', t0:0.55, dur:0.3, alpha:0.45 }]
]},
{ id:'死神之鐮', dur:2.4, shake:[[0.75, 0.4, 20]], layers:[
  vig('#06000c', 0.7, 2.4),
  ['smoke', { area:[0, H * 0.6, W, H], n:30, colors:['#1a0628', '#2a0a3a'], t0:0, stagger:0.8, size:[160, 320], speed:[40, 200], alpha:0.6 }],
  ['glyphs', { area:[0, H * 0.5, W, H], n:24, kinds:['●'], colors:['#a8ffd8', '#c8a8ff'], dir:-PI / 2, spread:0.4, speed:[150, 350], size:[14, 26], life:[1.2, 1.8], t0:0, stagger:1, sway:40 }],
  ['slash', { n:1, x:W * 0.5, y:H * 0.42, r:[1050, 1050], rot:0.25, rotJ:0, color:'#a060ff', t0:0.55, life:0.75, arc:2.6, thick:2.4, flat:0.38 }],
  ['slash', { n:1, x:W * 0.5, y:H * 0.42, r:[950, 950], rot:0.25, rotJ:0, color:'#40ffb0', t0:0.62, life:0.7, arc:2.4, thick:1.0, flat:0.38 }],
  ['flash', { color:'#c8a8ff', t0:0.78, dur:0.3, alpha:0.5 }],
  ['particles', { area:[0, H * 0.3, W, H * 0.6], n:200, colors:['#c8a8ff', '#a8ffd8', '#ffffff'], speed:[200, 800], size:[3, 7], life:[0.5, 1.0], t0:0.8, stagger:0.4, trail:0.04 }]
]},
{ id:'劍神連斬', dur:2.4, shake:[[0.2, 1.4, 12]], layers:[
  vig('#000814', 0.5, 2.4),
  ['slash', { n:10, color:'#9ae0ff', t0:0.05, gap:0.11, life:0.4, r:[380, 640], arc:2.2, thick:1.0 }],
  ['slash', { n:2, x:W / 2, y:H / 2, r:[950, 950], rotJ:0.4, rot:0.6, color:'#ffffff', t0:1.25, gap:0.1, life:0.55, arc:2.8, thick:1.6, flat:0.25 }],
  ['flash', { color:'#d0f0ff', t0:1.3, dur:0.3, alpha:0.55 }],
  ['particles', { x:W / 2, y:H / 2, n:220, jitter:900, colors:['#d0f0ff', '#9ae0ff', '#ffffff'], speed:[400, 1400], size:[2, 6], life:[0.3, 0.7], t0:0.1, stagger:1.5, trail:0.04 }]
]},
{ id:'地球上投', dur:2.6, shake:[[1.25, 0.9, 32]], layers:[
  vig('#120a00', 0.45, 2.6),
  ['meteor', { n:1, tx:W * 0.5, ty:H * 0.12, ang:PI / 2, dist:-1000, t0:0, fly:0.55, size:[220, 220], color:'#c89a5a', colors:['#e0c08a'], trail:0.25, rock:['#a8845a', '#3a2614'] }],
  ['meteor', { n:1, tx:W * 0.5, ty:H * 0.8, ang:PI / 2, dist:760, t0:0.75, fly:0.5, size:[260, 260], color:'#ff9a3a', colors:['#ffcf6a', '#ff7a2a'], trail:0.4, rock:['#b89470', '#3b2817'] }],
  ['flash', { color:'#ffd9a0', t0:1.24, dur:0.4, alpha:0.6 }]
].concat(boom(W / 2, H * 0.82, ['#ffb060', '#ff8a30'], 1.25, 1.3)).concat([
  ['crack', { x:W / 2, y:H * 0.86, n:9, len:[600, 1000], color:'#ffa23a', dark:'#1e1006', w:26, t0:1.25, dur:1.3, flat:0.22 }],
  ['rocks', { x:W / 2, y:H * 0.88, jitter:1000, n:30, size:[18, 58], speed:[700, 1500], t0:1.25, stagger:0.2, light:'#b89470', dark:'#3b2817' }]
])},
{ id:'輻射核砲', dur:2.6, shake:[[0.5, 1.4, 20]], layers:[
  vig('#061000', 0.55, 2.6),
  ['particles', { x:W * 0.08, y:H * 0.5, n:120, jitter:500, colors:['#d0ff5a', '#7aff3a'], speed:[200, 400], size:[3, 7], life:[0.4, 0.6], t0:0, stagger:0.4, dir:PI, spread:6.28 }],
  ['beam', { x:W * 0.0, top:H * 0.5, bot:W * 1.1 + H * 0.5, w:280, color:'#b8ff3a', t0:0.45, dur:1.6, ang:-PI / 2, grow:true }],
  ['beam', { x:W * 0.0, top:H * 0.5, bot:W * 1.1 + H * 0.5, w:110, color:'#ffffff', t0:0.5, dur:1.5, ang:-PI / 2, grow:true, alpha:0.8 }],
  ['flash', { color:'#e8ffa0', t0:0.5, dur:0.5, alpha:0.55 }],
  ['particles', { area:[0, H * 0.42, W, H * 0.58], n:300, colors:['#e8ffa0', '#b8ff3a', '#ffffff'], dir:0, spread:0.5, speed:[800, 2200], size:[3, 8], life:[0.3, 0.7], t0:0.5, stagger:1.4, trail:0.05 }],
  ['ring', { x:W * 0.85, y:H * 0.5, color:'#b8ff3a', t0:0.9, dur:0.9, r0:60, r1:1100, w:30, flat:0.7 }]
]},
{ id:'深海大漩渦', dur:2.6, layers:[
  vig('#000a1a', 0.6, 2.6),
  ['vortex', { x:W / 2, y:H * 0.58, n:380, r:1000, colors:['#3ab0ff', '#1a6aff', '#a8e8ff', '#ffffff'], t0:0, dur:2.5, spin:3.5, flat:0.45, inward:true, dot:2 }],
  ['glyphs', { x:W / 2, y:H * 0.6, jitter:1500, n:40, kinds:['bubble'], colors:['#bff4ff', '#7fd0ff'], speed:[80, 260], size:[12, 34], t0:0.2, stagger:1.8, halo:false }],
  ['wave', { y:H * 1.0, h:240, amp:60, color:'#3ab0ff', color2:'#0a3a8a', t0:0.3, dur:2.0, alpha:0.6 }]
]},
{ id:'謝幕掌聲', dur:2.8, layers:[
  ['flash', { color:'#0a0410', t0:0, dur:2.7, alpha:0.4, dark:true }],
  ['beam', { x:W * 0.3, top:-60, bot:H, w:300, color:'#fff0b0', t0:0.0, dur:2.6, ang:-0.25, alpha:0.6 }], ['beam', { x:W * 0.7, top:-60, bot:H, w:300, color:'#fff0b0', t0:0.1, dur:2.5, ang:0.25, alpha:0.6 }],
  ['glyphs', { area:[0, -100, W, 0], n:160, kinds:['■', '●', '▲'], colors:['#ff5a7a', '#ffd040', '#5ad8ff', '#7aff8a', '#c87aff', '#ffffff'], dir:PI / 2, spread:0.6, speed:[200, 450], size:[10, 18], spin:9, life:[2, 2.6], t0:0.2, stagger:1.0, sway:40, flipX:true, halo:false }],
  ['glyphs', { area:[W * 0.2, H * 0.3, W * 0.8, H * 0.7], n:20, kinds:['star5'], colors:['#ffe060', '#ffffff'], speed:[30, 100], size:[30, 60], spin:1, life:[0.8, 1.4], t0:0.5, stagger:1.6, pop:true }]
]},
{ id:'神威風獵', dur:2.4, shake:[[0.3, 1.2, 10]], layers:[
  vig('#001008', 0.45, 2.4),
  ['streaks', { n:110, colors:['#c8ffe8', '#ffffff', '#8affc8'], t0:0, stagger:1.8, life:0.4, alpha:0.7 }],
  ['slash', { n:7, color:'#5affb0', t0:0.2, gap:0.13, life:0.45, r:[450, 750], arc:2.0, thick:1.2, rot:-0.2, rotJ:0.8 }],
  ['glyphs', { area:[-100, 0, 0, H], n:50, kinds:['feather'], colors:['#ffffff', '#d8f0e0', '#2a2a2a'], dir:0, spread:0.4, speed:[700, 1300], size:[24, 44], spin:5, life:[1.2, 1.8], t0:0.1, stagger:1.4, halo:false }]
]},
{ id:'鬼王饗宴', dur:2.6, shake:[[1.0, 0.6, 14]], layers:[
  vig('#14000a', 0.65, 2.6),
  ['particles', { area:[0, H * 0.8, W, H + 20], n:260, colors:['#ff3a5a', '#a03aff', '#ff7a3a'], dir:-PI / 2, spread:0.35, speed:[400, 1000], size:[7, 15], life:[0.8, 1.4], t0:0, stagger:1.8, wave:40, grow:0.3 }],
  ['glyphs', { area:[W * 0.1, H * 0.4, W * 0.9, H * 0.8], n:16, kinds:['鬼', '酒', '宴'], colors:['#ff5a7a', '#c87aff'], speed:[30, 120], size:[50, 90], spin:0.5, life:[1, 1.6], t0:0.2, stagger:1.4, pop:true }],
  ['glyphs', { area:[0, H * 0.4, W, H], n:30, kinds:['●'], colors:['#7ad8ff', '#a8ffe8'], dir:-PI / 2, spread:0.6, speed:[100, 300], size:[12, 24], life:[1.2, 1.8], t0:0.1, stagger:1.4, sway:50 }],
  ['flash', { color:'#ff3a5a', t0:1.0, dur:0.4, alpha:0.4, radial:true }],
  ['ring', { x:W / 2, y:H * 0.75, color:'#ff3a5a', t0:1.0, dur:0.9, r0:60, r1:1300, w:30, flat:0.35 }]
]},
{ id:'禍世邪魅', dur:2.8, layers:[
  vig('#14001a', 0.6, 2.8),
  ['vortex', { x:W / 2, y:H * 0.55, n:300, r:950, colors:['#ff5ac8', '#c43aff', '#ffb0e8', '#ffffff'], t0:0, dur:2.7, spin:2.5, flat:0.55, arms:9, twist:2.4, dot:2.2 }],
  ['particles', { area:[0, H * 0.3, W, H], n:60, colors:['#7ad8ff', '#c8a8ff'], dir:-PI / 2, spread:0.5, speed:[80, 220], size:[14, 26], life:[1.2, 2.0], t0:0.1, stagger:1.6, wave:30 }],
  ['glyphs', { area:[0, 0, W, H], n:40, kinds:['heart'], colors:['#ff5ac8', '#ff9ae0'], speed:[30, 120], size:[22, 40], spin:1, life:[1, 1.6], t0:0.4, stagger:1.8, pop:true }],
  ['flash', { color:'#ff9ae0', t0:1.4, dur:0.4, alpha:0.4, radial:true }]
]},
{ id:'火雨', dur:2.8, shake:[[0.5, 2.0, 12]], layers:[
  vig('#1a0400', 0.55, 2.8),
  ['meteor', { n:26, ty:H * 0.75, ang:1.15, dist:1500, t0:0.0, stagger:1.9, fly:0.45, size:[35, 70], color:'#ff6a10', colors:['#ffcf40', '#ff4a10'], trail:0.45 }],
  ['particles', { area:[0, H * 0.65, W, H * 0.85], n:320, colors:['#ffcf40', '#ff7a1a', '#ff3a10'], dir:-PI / 2, spread:2, speed:[200, 900], size:[4, 9], life:[0.4, 0.9], t0:0.4, stagger:2.0, gravity:800, trail:0.04 }],
  ['smoke', { area:[0, H * 0.7, W, H * 0.9], n:30, colors:['#ff6a20', '#ffaa40'], add:true, t0:0.4, stagger:2.0, size:[100, 220], speed:[60, 300], alpha:0.3 }]
]},
{ id:'召喚上古四凶獸', dur:2.8, shake:[[1.0, 1.2, 16]], layers:[
  vig('#06000a', 0.7, 2.8),
  ['circle', { x:W / 2, y:H * 0.8, r:760, color:'#ff3a3a', t0:0, dur:2.7, flat:0.3, spin:0.8, sides:4, runes:['窮', '奇', '饕', '餮', '檮', '杌', '混', '沌'] }],
  ['beam', { x:W * 0.2, w:160, color:'#ff3a3a', t0:0.4, dur:2.0, grow:true }], ['beam', { x:W * 0.4, w:160, color:'#3a8aff', t0:0.55, dur:1.9, grow:true }], ['beam', { x:W * 0.6, w:160, color:'#3aff8a', t0:0.7, dur:1.8, grow:true }], ['beam', { x:W * 0.8, w:160, color:'#b03aff', t0:0.85, dur:1.7, grow:true }],
  ['smoke', { area:[0, H * 0.7, W, H], n:30, colors:['#1a0010', '#2a0a20'], t0:0.2, stagger:1.2, size:[160, 320], speed:[60, 300], alpha:0.6 }],
  ['flash', { color:'#ff5a5a', t0:1.0, dur:0.4, alpha:0.4 }],
  ['particles', { area:[0, H * 0.4, W, H], n:200, colors:['#ff5a5a', '#5a9aff', '#5aff9a', '#c05aff'], dir:-PI / 2, spread:1, speed:[300, 900], size:[4, 9], life:[0.6, 1.1], t0:1.0, stagger:1.2 }]
]},
{ id:'煙霧爆開', dur:2.6, layers:[
  ['smoke', { x:W / 2, y:H * 0.65, n:44, colors:['#9aff8a', '#ffb0e0', '#c8a8ff', '#ffe08a'], t0:0.05, stagger:0.4, size:[160, 340], speed:[300, 1100], alpha:0.6, rise:-40, flat:0.6 }],
  ['flash', { color:'#e8ffd8', t0:0.05, dur:0.35, alpha:0.45 }],
  ['glyphs', { x:W / 2, y:H * 0.6, jitter:1200, n:26, kinds:['哈', '嘻', '♪'], colors:['#ffe060', '#ff8ac8', '#9aff8a'], speed:[60, 200], size:[40, 70], spin:1.5, life:[1, 1.6], t0:0.3, stagger:1.4, pop:true }],
  sparkle(['#ffffff', '#ffe6f8'], 0.2, 1.8, 80)
]},
{ id:'魔尊覺醒', dur:2.8, shake:[[0.8, 1.2, 16]], layers:[
  vig('#14000a', 0.7, 2.8),
  ['rays', { x:W / 2, y:H * 0.55, n:20, color:'#ff2a5a', t0:0.2, dur:2.5, r:1500, spin:0.3, alpha:0.55 }],
  ['crack', { x:W / 2, y:H * 0.85, n:8, len:[600, 1000], color:'#ff2a5a', dark:'#100008', w:24, t0:0.6, dur:2.0, flat:0.25 }],
  ['particles', { area:[0, H * 0.4, W, H], n:320, colors:['#ff2a5a', '#a01aff', '#ff8aa8'], dir:-PI / 2, spread:0.4, speed:[300, 900], size:[4, 10], life:[0.8, 1.4], t0:0.1, stagger:2.0, wave:20 }],
  ['flash', { color:'#ff5a7a', t0:0.8, dur:0.4, alpha:0.45, radial:true }],
  ['ring', { x:W / 2, y:H * 0.55, color:'#ff2a5a', t0:0.8, dur:0.9, r0:60, r1:1300, w:34, flat:0.6 }]
]},
{ id:'駭客程式碼', dur:2.6, layers:[
  vig('#000a04', 0.6, 2.6),
  ['glyphs', { area:[0, -200, W, 0], n:170, kinds:['</>', '{ }', '0x', '01', 'if', '#', ';'], colors:['#5aff8a', '#2acf5a', '#c8ffd8'], dir:PI / 2, spread:0.02, speed:[400, 900], size:[18, 34], spin:0, life:[1.4, 2], t0:0, stagger:1.2, halo:false, upright:true }],
  ['glyphs', { x:W / 2, y:H * 0.5, n:1, kinds:['ACCESS GRANTED'], colors:['#a8ffc0'], speed:[0, 1], size:[70, 70], spin:0, life:[1.2, 1.2], t0:1.0, stagger:0, pop:true, upright:true }],
  ['flash', { color:'#a8ffc0', t0:1.0, dur:0.3, alpha:0.4 }],
  ['streaks', { n:40, colors:['#5aff8a', '#ffffff'], t0:0.9, stagger:0.6, life:0.3, alpha:0.6 }]
]},
{ id:'三道地裂', dur:2.4, shake:[[0.3, 1.2, 18]], layers:[
  vig('#100400', 0.45, 2.4),
  ['slash', { n:3, x:W / 2, y:H * 0.55, r:[900, 900], rot:0.5, rotJ:0.05, color:'#ff7a1a', t0:0.05, gap:0.14, life:0.5, arc:1.6, thick:1.1, flat:0.08 }],
  ['crack', { x:W * 0.3, y:H * 0.75, n:4, len:[500, 800], color:'#ff6a10', dark:'#1a0500', w:22, t0:0.3, dur:1.9, flat:0.3 }],
  ['crack', { x:W * 0.5, y:H * 0.8, n:4, len:[500, 800], color:'#ff6a10', dark:'#1a0500', w:22, t0:0.42, dur:1.8, flat:0.3 }],
  ['crack', { x:W * 0.7, y:H * 0.85, n:4, len:[500, 800], color:'#ff6a10', dark:'#1a0500', w:22, t0:0.54, dur:1.7, flat:0.3 }],
  ['particles', { area:[200, H * 0.7, W - 200, H * 0.9], n:260, colors:['#ffcf40', '#ff7a1a', '#ff3a10'], dir:-PI / 2, spread:1, speed:[400, 1200], size:[4, 9], life:[0.5, 1], t0:0.3, stagger:0.8, gravity:900, trail:0.04 }],
  ['smoke', { area:[0, H * 0.7, W, H * 0.92], n:24, colors:['#3a2418', '#5a3020'], t0:0.35, stagger:0.6, size:[120, 260], speed:[60, 260], alpha:0.45 }]
]},
{ id:'爆炸煙霧2', dur:2.6, shake:[[0.4, 1.0, 28]], layers:[
  vig('#140000', 0.6, 2.6),
  ['smoke', { x:W / 2, y:H * 0.68, n:40, colors:['#1a0a06', '#3a1408', '#2a0a04'], t0:0.4, stagger:0.3, size:[200, 380], speed:[300, 1000], alpha:0.7, rise:-100, flat:0.6 }]
].concat(boom(W / 2, H * 0.68, ['#ff3a10', '#ff8a20', '#ffcf40'], 0.4, 1.5)).concat([
  ['rocks', { x:W / 2, y:H * 0.7, jitter:300, n:24, size:[14, 40], speed:[800, 1600], spread:2.6, t0:0.4, stagger:0.15, light:'#5a2a1a', dark:'#1a0804', hot:'#ff5a10' }]
])},
{ id:'吸入漩渦門', dur:2.8, shake:[[0.3, 2.2, 8]], layers:[
  vig('#05000a', 0.6, 2.8),
  ['vortex', { x:W / 2, y:H * 0.5, n:380, r:1100, colors:['#7a3aff', '#3a1aaa', '#c8a8ff', '#ff5ac8'], t0:0, dur:2.7, spin:4, flat:0.75, inward:true, dot:2 }],
  ['ring', { x:W / 2, y:H * 0.5, color:'#c8a8ff', t0:0.2, dur:2.4, r0:340, r1:300, w:22, flat:0.75 }],
  ['streaks', { n:100, radial:true, colors:['#c8a8ff', '#ffffff'], t0:0.2, stagger:2.2, life:0.4, alpha:0.6 }],
  ['glyphs', { x:W / 2, y:H / 2, jitter:1900, n:24, kinds:['●', '■'], colors:['#888', '#aaa'], speed:[10, 30], size:[16, 30], spin:4, life:[1, 1.4], t0:0.3, stagger:1.5, halo:false }]
]},
{ id:'數位數字飛舞', dur:2.6, layers:[
  vig('#14000a', 0.5, 2.6),
  ['glyphs', { x:W / 2, y:H * 0.55, n:120, kinds:['0', '1', '7', '9', '3', 'F', 'A', '%'], colors:['#ff3a5a', '#5af0ff', '#ffffff'], dir:0, spread:6.28, speed:[300, 1000], size:[26, 56], spin:2, life:[0.8, 1.4], t0:0.1, stagger:1.6, pop:true }],
  ['streaks', { n:60, colors:['#ff3a5a', '#5af0ff'], t0:0.1, stagger:2.0, life:0.35, alpha:0.7 }],
  ['ring', { x:W / 2, y:H * 0.55, color:'#ff3a5a', t0:0.2, dur:0.8, r0:40, r1:1200, w:24, flat:0.5 }],
  ['ring', { x:W / 2, y:H * 0.55, color:'#5af0ff', t0:0.9, dur:0.8, r0:40, r1:1200, w:24, flat:0.5 }],
  ['flash', { color:'#ff8aa8', t0:0.9, dur:0.3, alpha:0.35 }]
]},
{ id:'救救昏倒夥', dur:2.6, layers:[
  ['flash', { color:'#c8ffd8', t0:0, dur:2.5, alpha:0.15, radial:true }],
  ['circle', { x:W / 2, y:H * 0.82, r:620, color:'#5aff9a', t0:0, dur:2.5, flat:0.3, spin:0.6, sides:4, runes:['+', '♥'] }],
  ['glyphs', { area:[0, H * 0.7, W, H], n:50, kinds:['+'], colors:['#5aff9a', '#ffffff', '#ff8aa8'], dir:-PI / 2, spread:0.3, speed:[200, 450], size:[34, 64], spin:0, life:[1.2, 1.8], t0:0.1, stagger:1.6, upright:true }],
  ['beam', { x:W / 2, top:-60, bot:H, w:360, color:'#a8ffc8', t0:0.4, dur:1.8, alpha:0.55 }],
  sparkle(['#e8ffe8', '#ffffff'], 0.3, 2.0, 110)
]},
{ id:'水龍攻擊', dur:2.6, shake:[[1.1, 0.8, 14]], layers:[
  vig('#000a18', 0.5, 2.6),
  ['serpent', { x0:-200, x1:W + 200, y0:H * 0.25, y1:H * 0.7, amp:200, freq:8, w:90, len:0.55, color:'#3ab0ff', color2:'#e0f8ff', t0:0.0, dur:1.6, eyes:'#ffe066' }],
  ['wave', { y:H * 0.98, h:380, amp:70, color:'#3ab0ff', color2:'#0a3a8a', t0:0.7, dur:1.8, alpha:0.75 }],
  ['particles', { area:[0, H * 0.55, W, H * 0.85], n:300, colors:['#e0f8ff', '#7fd0ff', '#ffffff'], dir:-PI / 2, spread:1.2, speed:[400, 1200], size:[3, 9], life:[0.6, 1.1], t0:0.8, stagger:1.3, gravity:1400 }],
  ['glyphs', { x:W / 2, y:H * 0.7, jitter:1500, n:30, kinds:['bubble'], colors:['#bff4ff', '#7fd0ff'], speed:[80, 260], size:[12, 30], t0:0.9, stagger:1.4, halo:false }]
]},
{ id:'泡好一杯茶', dur:2.8, layers:[
  ['flash', { color:'#fff0c8', t0:0, dur:2.7, alpha:0.15, radial:true }],
  ['smoke', { area:[W * 0.2, H * 0.7, W * 0.8, H * 0.95], n:30, colors:['#ffffff', '#f0f8e8'], add:true, t0:0, stagger:1.6, size:[100, 200], speed:[20, 80], alpha:0.25, rise:-260 }],
  ['glyphs', { area:[0, -80, W, 0], n:50, kinds:['leaf'], colors:['#8ac85a', '#b8e07a', '#6aa84a'], dir:PI / 2, spread:0.5, speed:[150, 300], size:[22, 40], spin:3, life:[2, 2.6], t0:0, stagger:1.2, sway:70, halo:false }],
  ['glyphs', { area:[0, 0, W, H], n:24, kinds:['♥', '♪'], colors:['#ffb0c8', '#ffd890'], speed:[30, 90], size:[30, 50], spin:0.5, life:[1, 1.6], t0:0.5, stagger:1.8, pop:true }],
  sparkle(['#fff6d0', '#ffffff'], 0.2, 2.2, 100)
]},
{ id:'聚氣', dur:2.4, layers:[
  vig('#000814', 0.5, 2.4),
  ['vortex', { x:W / 2, y:H * 0.55, n:260, r:1000, colors:['#8ad0ff', '#ffffff', '#ffe08a'], t0:0, dur:1.6, spin:2, flat:0.6, inward:true }],
  ['ring', { x:W / 2, y:H * 0.55, color:'#8ad0ff', t0:0.1, dur:0.7, r0:1100, r1:40, w:24, flat:0.6 }],
  ['ring', { x:W / 2, y:H * 0.55, color:'#8ad0ff', t0:0.6, dur:0.7, r0:1100, r1:40, w:24, flat:0.6 }],
  ['flash', { color:'#d8f0ff', t0:1.35, dur:0.4, alpha:0.55, radial:true, y:H * 0.55 }],
  ['ring', { x:W / 2, y:H * 0.55, color:'#ffe08a', t0:1.4, dur:0.8, r0:40, r1:1300, w:34, flat:0.6 }],
  ['particles', { x:W / 2, y:H * 0.55, n:200, colors:['#ffe08a', '#8ad0ff', '#ffffff'], speed:[400, 1500], size:[3, 8], life:[0.4, 0.9], t0:1.4, stagger:0.1, trail:0.05 }]
]},
{ id:'璀璨聖光', dur:2.6, layers:[
  ['flash', { color:'#fff6d8', t0:0, dur:2.5, alpha:0.2, radial:true }],
  ['rays', { x:W / 2, y:H * 0.45, n:28, color:'#ffe9a0', t0:0, dur:2.5, r:1500, spin:0.15, alpha:0.6 }],
  ['ring', { x:W / 2, y:H * 0.45, color:'#fff2c0', t0:0.4, dur:1.0, r0:40, r1:1300, w:30, flat:0.8 }],
  ['glyphs', { x:W / 2, y:H * 0.45, jitter:1500, n:40, kinds:['star'], colors:['#fff6d0', '#ffffff', '#ffe08a'], speed:[20, 80], size:[24, 54], spin:1, life:[0.7, 1.2], t0:0.3, stagger:1.8, pop:true }],
  sparkle(['#fff6d0', '#ffffff'], 0.2, 2.0, 140)
]},
{ id:'烈焰爆發', dur:2.4, shake:[[0.35, 0.9, 24]], layers:[
  vig('#1a0400', 0.5, 2.4)
].concat(boom(W / 2, H * 0.6, ['#ff7a1a', '#ff3a10', '#ffcf40'], 0.3, 1.6)).concat([
  ['particles', { area:[0, H * 0.85, W, H + 20], n:260, colors:['#ffcf40', '#ff7a1a', '#ff4a10'], dir:-PI / 2, spread:0.3, speed:[500, 1300], size:[6, 14], life:[0.6, 1.2], t0:0.3, stagger:1.4, wave:30, grow:0.4 }]
])},
{ id:'冰封末日', dur:2.6, shake:[[0.6, 0.8, 14]], layers:[
  vig('#001020', 0.55, 2.6),
  ['flash', { color:'#d8f4ff', t0:0, dur:2.5, alpha:0.18, radial:true }],
  ['spikes', { n:18, h:[220, 520], c1:'#ffffff', c2:'#5ab4ff', edge:'#d8f4ff', t0:0.4, stagger:0.4, life:1.9 }],
  ['glyphs', { area:[0, -100, W, 0], n:70, kinds:['diamond'], colors:['#e8f8ff', '#a8dcff', '#ffffff'], dir:PI / 2 + 0.2, spread:0.2, speed:[900, 1500], size:[18, 40], spin:4, life:[0.8, 1.2], t0:0, stagger:1.6, halo:true }],
  ['particles', { area:[0, 0, W, H], n:200, colors:['#ffffff', '#d8f4ff'], dir:PI / 2, spread:0.6, speed:[60, 200], size:[3, 7], life:[1, 2], t0:0, stagger:1.6 }],
  ['ring', { x:W / 2, y:H * 0.88, color:'#a8dcff', t0:0.45, dur:1.0, r0:40, r1:1400, w:30, flat:0.25 }]
]},
{ id:'怒雷狂襲', dur:2.4, shake:[[0.1, 1.8, 18]], layers:[
  vig('#0a0418', 0.65, 2.4),
  ['bolt', { n:14, xr:[100, W - 100], color:'#b48cff', t0:0.05, stagger:1.6, life:0.3, thick:1.3 }],
  ['bolt', { n:3, xs:[W * 0.5, W * 0.48, W * 0.52], ty:H * 0.8, color:'#ffffff', t0:1.2, gap:0.06, life:0.45, thick:2 }],
  ['flash', { color:'#e0d0ff', t0:0.1, dur:0.15, alpha:0.4 }], ['flash', { color:'#e0d0ff', t0:0.7, dur:0.15, alpha:0.4 }], ['flash', { color:'#ffffff', t0:1.22, dur:0.35, alpha:0.6 }],
  ['ring', { x:W / 2, y:H * 0.8, color:'#b48cff', t0:1.22, dur:0.8, r0:40, r1:1300, w:30, flat:0.35 }],
  ['particles', { area:[100, H * 0.6, W - 100, H * 0.85], n:220, colors:['#ffffff', '#b48cff', '#7aa0ff'], dir:-PI / 2, spread:2.4, speed:[200, 1000], gravity:700, size:[2, 6], life:[0.3, 0.7], t0:0.1, stagger:1.8, trail:0.03 }]
]},
{ id:'審判光束', dur:2.6, shake:[[0.5, 1.4, 12]], layers:[
  vig('#100c00', 0.45, 2.6),
  ['circle', { x:W / 2, y:H * 0.12, r:700, color:'#ffe08a', t0:0, dur:2.5, flat:0.25, spin:0.5, sides:8 }],
  ['beam', { x:W * 0.2, w:150, color:'#ffe9a0', t0:0.4, dur:1.0, grow:true }], ['beam', { x:W * 0.4, w:150, color:'#ffe9a0', t0:0.55, dur:1.0, grow:true }], ['beam', { x:W * 0.6, w:150, color:'#ffe9a0', t0:0.7, dur:1.0, grow:true }], ['beam', { x:W * 0.8, w:150, color:'#ffe9a0', t0:0.85, dur:1.0, grow:true }],
  ['beam', { x:W * 0.5, w:380, color:'#fff6d8', t0:1.3, dur:1.1, grow:true }],
  ['flash', { color:'#fff2c0', t0:1.3, dur:0.4, alpha:0.55 }],
  ['ring', { x:W / 2, y:H * 0.85, color:'#ffe08a', t0:1.35, dur:0.9, r0:60, r1:1300, w:30, flat:0.3 }],
  sparkle(['#fff6d0', '#ffffff'], 0.4, 2.0, 120)
]}
];
root.LXFS_RECIPES = (root.LXFS_RECIPES || []).concat(R2);
})(typeof window !== 'undefined' ? window : this);
/* 爆發特效配方(第 3 組) */
(function(root){
var W = 1920, H = 1080, PI = Math.PI;
function boom(x, y, cols, t0, k){
  k = k || 1;
  return [
    ['flash', { color:cols[0], t0:t0, dur:0.4, alpha:0.55, radial:true, x:x, y:y }],
    ['ring', { x:x, y:y, color:cols[1] || cols[0], t0:t0, dur:0.8, r0:40, r1:900 * k, w:28 * k, flat:0.5 }],
    ['particles', { x:x, y:y, n:Math.round(180 * k), colors:cols.concat(['#ffffff']), speed:[300 * k, 1500 * k], size:[3, 9], life:[0.4, 1.0], t0:t0, stagger:0.12, gravity:400, trail:0.04 }],
    ['smoke', { x:x, y:y, n:16, colors:cols, add:true, t0:t0 + 0.02, size:[120 * k, 280 * k], speed:[150, 600], alpha:0.35 }]
  ];
}
function vig(c, a, d){ return ['vignette', { color:c, alpha:a || 0.5, dur:d || 2.4 }]; }
function sparkle(cols, t0, d, n){ return ['particles', { area:[0, 0, W, H], n:n || 90, colors:cols, speed:[10, 60], size:[3, 7], life:[0.5, 1.2], t0:t0 || 0, stagger:d || 1.6, twinkle:true }]; }
function notes(cols, t0, n, k){ return ['glyphs', { area:[-50, H * 0.2, 0, H * 0.9], n:n || 50, kinds:k || ['♪', '♫', '♬', '♩'], colors:cols, dir:0, spread:0.5, speed:[500, 900], size:[36, 70], spin:0.5, life:[1.6, 2.4], t0:t0 || 0, stagger:1.4, sway:90, upright:true }]; }
var R3 = [
{ id:'毀滅禁咒', dur:2.6, shake:[[1.15, 1.0, 26]], layers:[
  vig('#08000e', 0.65, 2.6),
  ['circle', { x:W / 2, y:H * 0.6, r:720, color:'#9a3aff', t0:0, dur:1.4, flat:0.45, spin:2, sides:5, runes:['滅', '禁', '咒', '闇'] }],
  ['vortex', { x:W / 2, y:H * 0.6, n:200, r:900, colors:['#9a3aff', '#3a0a6a', '#ff3aa8'], t0:0, dur:1.3, spin:3, flat:0.45, inward:true }]
].concat(boom(W / 2, H * 0.6, ['#9a3aff', '#ff3aa8', '#5a1aff'], 1.15, 1.6)).concat([
  ['smoke', { x:W / 2, y:H * 0.65, n:30, colors:['#14001e', '#2a0a3a'], t0:1.2, stagger:0.3, size:[200, 360], speed:[300, 900], alpha:0.6 }]
])},
{ id:'流星箭雨', dur:2.6, shake:[[0.5, 1.6, 10]], layers:[
  vig('#000814', 0.5, 2.6),
  ['glyphs', { area:[0, -300, W * 1.1, -50], n:90, kinds:['arrow'], colors:['#cfe8ff', '#ffe08a', '#ffffff'], dir:PI / 2 + 0.2, spread:0.05, align:-PI / 2, speed:[1700, 2300], size:[50, 80], spin:0, life:[0.7, 0.9], t0:0.1, stagger:1.7, halo:true }],
  ['meteor', { n:12, ty:H * 0.8, ang:PI / 2 - 0.2, dist:1300, t0:0.1, stagger:1.7, fly:0.45, size:[16, 26], color:'#bfe0ff', trail:0.9 }],
  ['particles', { area:[100, H * 0.7, W - 100, H * 0.9], n:260, colors:['#ffffff', '#bfe0ff', '#ffe08a'], dir:-PI / 2, spread:2, speed:[200, 700], size:[2, 6], life:[0.3, 0.6], t0:0.5, stagger:1.7, gravity:900 }]
]},
{ id:'最終殿堂', dur:3.0, shake:[[1.4, 0.5, 14]], layers:[
  ['flash', { color:'#fff6d8', t0:0, dur:2.9, alpha:0.2, radial:true }],
  ['circle', { x:W / 2, y:H * 0.85, r:860, color:'#ffe08a', t0:0, dur:2.9, flat:0.25, spin:0.4, sides:8, runes:['聖', '騎', '士', '殿', '堂'] }],
  ['beam', { x:W * 0.1, w:110, color:'#fff2c0', t0:0.2, dur:2.6, grow:true }], ['beam', { x:W * 0.26, w:120, color:'#fff2c0', t0:0.3, dur:2.5, grow:true }], ['beam', { x:W * 0.42, w:130, color:'#fff2c0', t0:0.4, dur:2.4, grow:true }],
  ['beam', { x:W * 0.58, w:130, color:'#fff2c0', t0:0.4, dur:2.4, grow:true }], ['beam', { x:W * 0.74, w:120, color:'#fff2c0', t0:0.3, dur:2.5, grow:true }], ['beam', { x:W * 0.9, w:110, color:'#fff2c0', t0:0.2, dur:2.6, grow:true }],
  ['rays', { x:W / 2, y:H * 0.15, n:24, color:'#ffe08a', t0:0.9, dur:2.0, r:1400, spin:0.2, alpha:0.5 }],
  ['glyphs', { x:W / 2, y:H * 0.42, n:1, kinds:['star5'], colors:['#fff2a0'], speed:[0, 1], size:[150, 150], spin:0.6, life:[1.8, 1.8], t0:1.0, stagger:0, pop:true }],
  ['flash', { color:'#fff6d8', t0:1.4, dur:0.4, alpha:0.5 }],
  sparkle(['#fff6d0', '#ffffff'], 0.3, 2.4, 160)
]},
{ id:'BUG修復', dur:2.8, layers:[
  vig('#000a14', 0.55, 2.8),
  ['glyphs', { area:[0, -200, W, 0], n:130, kinds:['0', '1', '{', '}', ';', '</>'], colors:['#5ac8ff', '#a8e8ff', '#5aff8a'], dir:PI / 2, spread:0.02, speed:[400, 800], size:[22, 36], spin:0, life:[1.6, 2.2], t0:0, stagger:1.2, halo:false, upright:true }],
  ['glyphs', { x:W / 2, y:H * 0.5, jitter:1500, n:14, kinds:['BUG'], colors:['#ff5a5a'], speed:[20, 60], size:[40, 56], spin:0.4, life:[0.8, 1.0], t0:0.2, stagger:0.6, pop:true, upright:true }],
  ['glyphs', { x:W / 2, y:H * 0.5, jitter:1500, n:22, kinds:['✓'], colors:['#5aff8a', '#c8ffd8'], speed:[20, 80], size:[50, 80], spin:0, life:[1.0, 1.4], t0:1.1, stagger:0.8, pop:true, upright:true }],
  ['ring', { x:W / 2, y:H * 0.55, color:'#5aff8a', t0:1.1, dur:0.9, r0:40, r1:1300, w:28, flat:0.5 }],
  ['flash', { color:'#c8ffd8', t0:1.1, dur:0.35, alpha:0.4 }]
]},
{ id:'流浪者之歌', dur:2.8, layers:[
  vig('#0e0418', 0.5, 2.8),
  notes(['#c8a8ff', '#ff9ad8', '#ffffff'], 0, 55),
  ['serpent', { x0:-100, x1:W + 100, y0:H * 0.45, y1:H * 0.55, amp:120, freq:12, w:30, len:0.9, color:'#c8a8ff', color2:'#ffe6ff', t0:0, dur:2.2 }],
  ['serpent', { x0:-100, x1:W + 100, y0:H * 0.62, y1:H * 0.4, amp:90, freq:10, w:22, len:0.8, color:'#ff9ad8', color2:'#ffffff', t0:0.3, dur:2.2 }],
  sparkle(['#f0e0ff', '#ffffff'], 0.2, 2.2, 90)
]},
{ id:'天籟之音', dur:3.0, layers:[
  ['flash', { color:'#e0f4ff', t0:0, dur:2.9, alpha:0.14, radial:true }],
  ['ring', { x:W / 2, y:H * 0.55, color:'#8ad0ff', t0:0.0, dur:1.3, r0:40, r1:1300, w:16, flat:0.6 }], ['ring', { x:W / 2, y:H * 0.55, color:'#ffe08a', t0:0.45, dur:1.3, r0:40, r1:1300, w:16, flat:0.6 }],
  ['ring', { x:W / 2, y:H * 0.55, color:'#8ad0ff', t0:0.9, dur:1.3, r0:40, r1:1300, w:16, flat:0.6 }], ['ring', { x:W / 2, y:H * 0.55, color:'#ffe08a', t0:1.35, dur:1.3, r0:40, r1:1300, w:16, flat:0.6 }],
  ['glyphs', { x:W / 2, y:H * 0.55, n:60, kinds:['♪', '♫', '♬'], colors:['#8ad0ff', '#ffe08a', '#ffffff'], dir:0, spread:6.28, speed:[300, 700], size:[50, 90], spin:0.5, life:[1.4, 2.0], t0:0.1, stagger:2.0, upright:true }],
  ['glyphs', { area:[0, -80, W, 0], n:20, kinds:['feather'], colors:['#ffffff'], dir:PI / 2, spread:0.4, speed:[100, 220], size:[22, 36], spin:1.5, life:[2.2, 2.8], t0:0, stagger:1, sway:70 }],
  sparkle(['#ffffff', '#e0f4ff'], 0.2, 2.4, 100)
]},
{ id:'俠盜飛梭', dur:2.4, layers:[
  vig('#0a0610', 0.5, 2.4),
  ['streaks', { n:90, colors:['#ffd040', '#ffffff', '#c8a8ff'], t0:0, stagger:1.8, life:0.35, alpha:0.7 }],
  ['glyphs', { area:[-200, H * 0.2, -50, H * 0.8], n:40, kinds:['card'], colors:['#d02a4a', '#2a2a6a'], dir:0, spread:0.3, speed:[1400, 2000], size:[40, 60], spin:10, life:[1.0, 1.4], t0:0.05, stagger:1.3, halo:true }],
  ['glyphs', { area:[W * 0.2, H * 0.3, W * 0.8, H * 0.7], n:20, kinds:['💰', '◆'], colors:['#ffd040', '#ffffff'], speed:[50, 150], size:[30, 50], spin:2, life:[0.8, 1.2], t0:0.8, stagger:1.2, pop:true }]
]},
{ id:'真理之門', dur:3.0, shake:[[1.1, 0.6, 12]], layers:[
  vig('#0a0800', 0.6, 3.0),
  ['circle', { x:W / 2, y:H * 0.5, r:470, color:'#ffd27a', t0:0, dur:2.9, flat:1, spin:0.5, sides:7, runes:['真', '理', '門', '鍊', '金', '等', '價'] }],
  ['beam', { x:W * 0.5 - 300, top:-60, bot:H + 60, w:120, color:'#ffd27a', t0:0.3, dur:2.5, grow:true }], ['beam', { x:W * 0.5 + 300, top:-60, bot:H + 60, w:120, color:'#ffd27a', t0:0.3, dur:2.5, grow:true }],
  ['beam', { x:W * 0.5, top:-60, bot:H + 60, w:520, color:'#fff2c0', t0:1.1, dur:1.6, alpha:0.75 }],
  ['rays', { x:W / 2, y:H * 0.5, n:30, color:'#ffe08a', t0:1.1, dur:1.8, r:1400, spin:0.3, alpha:0.5 }],
  ['flash', { color:'#fff2c0', t0:1.1, dur:0.4, alpha:0.55 }],
  ['glyphs', { x:W / 2, y:H * 0.5, n:60, kinds:['◆', '●', '▲'], colors:['#ffd27a', '#ffffff'], dir:0, spread:6.28, speed:[200, 700], size:[10, 24], spin:3, life:[0.8, 1.4], t0:1.1, stagger:0.6 }]
]},
{ id:'逆轉神技', dur:2.8, layers:[
  vig('#000a14', 0.55, 2.8),
  ['circle', { x:W / 2, y:H * 0.55, r:620, color:'#8ad0ff', t0:0, dur:1.4, flat:0.5, spin:1.6, sides:8, runes:['計', '謀', '策', '略'] }],
  ['circle', { x:W / 2, y:H * 0.55, r:620, color:'#ffe08a', t0:1.2, dur:1.5, flat:0.5, spin:-2.4, sides:8, runes:['逆', '轉', '神', '計'] }],
  ['vortex', { x:W / 2, y:H * 0.55, n:220, r:800, colors:['#8ad0ff', '#ffffff'], t0:0, dur:1.3, spin:3, flat:0.5 }],
  ['vortex', { x:W / 2, y:H * 0.55, n:220, r:800, colors:['#ffe08a', '#ffffff'], t0:1.2, dur:1.5, spin:-4, flat:0.5 }],
  ['flash', { color:'#ffffff', t0:1.2, dur:0.3, alpha:0.55 }]
]},
{ id:'鮮血契約', dur:2.8, layers:[
  vig('#140004', 0.7, 2.8),
  ['circle', { x:W / 2, y:H * 0.8, r:700, color:'#ff1a3a', t0:0, dur:2.7, flat:0.3, spin:0.7, sides:5, runes:['血', '契', '約', '魂'] }],
  ['glyphs', { area:[0, -100, W, 0], n:60, kinds:['●'], colors:['#c00a2a', '#ff2a4a'], dir:PI / 2, spread:0.05, speed:[600, 1100], size:[10, 20], spin:0, life:[1, 1.5], t0:0.1, stagger:2.0, halo:true }],
  ['particles', { area:[0, H * 0.5, W, H], n:300, colors:['#ff1a3a', '#a0001a', '#ff8a9a'], dir:-PI / 2, spread:0.5, speed:[200, 700], size:[4, 10], life:[0.8, 1.4], t0:0.2, stagger:2.0, wave:30 }],
  ['flash', { color:'#ff3a5a', t0:1.2, dur:0.4, alpha:0.45, radial:true }],
  ['ring', { x:W / 2, y:H * 0.8, color:'#ff1a3a', t0:1.2, dur:0.9, r0:60, r1:1300, w:30, flat:0.3 }]
]},
{ id:'神鬼盡滅', dur:2.4, shake:[[0.95, 0.5, 26]], layers:[
  vig('#0a0004', 0.6, 2.4),
  ['glyphs', { area:[0, -100, W, 0], n:40, kinds:['petal'], colors:['#ffc1de', '#ffffff'], dir:PI / 2, spread:0.8, speed:[150, 300], size:[20, 34], spin:4, life:[2, 2.4], t0:0, stagger:0.8, sway:60, flipX:true, halo:false }],
  ['slash', { n:1, x:W / 2, y:H * 3.0, r:[2600, 2600], rot:-PI / 2, rotJ:0, color:'#ff3a3a', t0:0.7, life:0.7, arc:0.9, thick:2.6, flat:1 }],
  ['streaks', { n:40, colors:['#ffffff', '#ff8a8a'], t0:0.7, stagger:0.4, life:0.3, alpha:0.8 }],
  ['flash', { color:'#ffd0d0', t0:0.95, dur:0.4, alpha:0.6 }],
  ['particles', { area:[0, H * 0.42, W, H * 0.58], n:240, colors:['#ff5a5a', '#ffffff', '#ffc1de'], dir:-PI / 2, spread:3, speed:[200, 900], size:[3, 8], life:[0.5, 1], t0:0.95, stagger:0.3, gravity:500, trail:0.04 }]
]},
{ id:'神樹恩澤', dur:2.8, layers:[
  ['flash', { color:'#c8ffb0', t0:0, dur:2.7, alpha:0.16, radial:true, y:H * 0.3 }],
  ['rays', { x:W / 2, y:-80, n:16, color:'#b8ff8a', t0:0, dur:2.7, r:1500, spin:0.06, alpha:0.45 }],
  ['glyphs', { area:[0, -100, W, 0], n:70, kinds:['leaf'], colors:['#7ae05a', '#b8ff8a', '#5ac04a'], dir:PI / 2, spread:0.5, speed:[150, 320], size:[24, 44], spin:3, life:[2.2, 2.8], t0:0, stagger:1.0, sway:80, flipX:true, halo:true }],
  ['particles', { area:[0, H * 0.6, W, H], n:200, colors:['#e8ffd0', '#b8ff8a', '#ffffff'], dir:-PI / 2, spread:0.4, speed:[100, 300], size:[4, 9], life:[1.2, 2], t0:0.3, stagger:2.0, wave:30 }],
  sparkle(['#f0ffe0', '#ffffff'], 0.3, 2.2, 100)
]},
{ id:'時間壓縮', dur:2.6, layers:[
  vig('#0a0a00', 0.55, 2.6),
  ['circle', { x:W / 2, y:H / 2, r:480, color:'#ffd27a', t0:0, dur:2.5, flat:1, spin:3, sides:12, runes:['Ⅻ', 'Ⅲ', 'Ⅵ', 'Ⅸ'] }],
  ['ring', { x:W / 2, y:H / 2, color:'#ffd27a', t0:0.2, dur:0.6, r0:1200, r1:80, w:20, flat:1 }], ['ring', { x:W / 2, y:H / 2, color:'#ffd27a', t0:0.6, dur:0.6, r0:1200, r1:80, w:20, flat:1 }], ['ring', { x:W / 2, y:H / 2, color:'#ffd27a', t0:1.0, dur:0.6, r0:1200, r1:80, w:20, flat:1 }],
  ['streaks', { n:120, radial:true, colors:['#ffe08a', '#ffffff'], t0:0, stagger:1.8, life:0.35, alpha:0.7 }],
  ['flash', { color:'#fff2c0', t0:1.55, dur:0.4, alpha:0.55, radial:true }],
  ['particles', { x:W / 2, y:H / 2, n:200, colors:['#ffe08a', '#ffffff'], speed:[400, 1400], size:[3, 8], life:[0.4, 0.9], t0:1.55, stagger:0.1, trail:0.05 }]
]},
{ id:'元素智慧1', dur:2.8, layers:[
  vig('#06061a', 0.5, 2.8),
  ['circle', { x:W / 2, y:H * 0.55, r:560, color:'#c8d8ff', t0:0, dur:2.7, flat:0.5, spin:0.6, sides:4, runes:['火', '水', '風', '地'] }],
  ['orbs', { x:W / 2, y:H * 0.55, colors:['#ff5a2a', '#3aa8ff', '#5aff8a', '#ffd040'], r:420, size:70, t0:0.1, dur:2.6, spin:2.4, flat:0.5, collapse:true }],
  ['flash', { color:'#ffffff', t0:2.0, dur:0.4, alpha:0.55, radial:true, y:H * 0.55 }],
  ['particles', { x:W / 2, y:H * 0.55, n:220, colors:['#ff5a2a', '#3aa8ff', '#5aff8a', '#ffd040', '#ffffff'], speed:[400, 1400], size:[3, 8], life:[0.4, 0.8], t0:2.0, stagger:0.1, trail:0.05 }]
]},
{ id:'泡泡升起', dur:3.0, layers:[
  ['flash', { color:'#ffe6f8', t0:0, dur:2.9, alpha:0.14, radial:true }],
  ['glyphs', { area:[-50, H, W + 50, H + 100], n:80, kinds:['bubble'], colors:['#ffc8e8', '#c8e8ff', '#e8d8ff', '#fff0b0'], dir:-PI / 2, spread:0.3, speed:[250, 500], size:[24, 64], spin:0, life:[2.2, 2.8], t0:0, stagger:1.0, sway:60, halo:false }],
  ['glyphs', { area:[0, 0, W, H], n:30, kinds:['star5', '☾'], colors:['#fff0a0', '#ffffff'], speed:[10, 40], size:[24, 44], spin:0.6, life:[1, 1.6], t0:0.3, stagger:2.2, pop:true }],
  sparkle(['#ffffff', '#ffe6f8'], 0.2, 2.4, 100)
]},
{ id:'萬物創生', dur:2.8, layers:[
  vig('#0a0610', 0.4, 2.8),
  ['slash', { n:6, color:'#ff5a8a', t0:0.0, gap:0.12, life:0.6, r:[400, 700], arc:2.0, thick:1.4 }],
  ['slash', { n:6, color:'#5ad8ff', t0:0.06, gap:0.12, life:0.6, r:[400, 700], arc:2.0, thick:1.4 }],
  ['slash', { n:6, color:'#ffe05a', t0:0.12, gap:0.12, life:0.6, r:[400, 700], arc:2.0, thick:1.4 }],
  ['particles', { x:W / 2, y:H * 0.5, n:300, colors:['#ff5a8a', '#5ad8ff', '#ffe05a', '#7aff8a', '#c87aff'], speed:[300, 1300], size:[6, 14], life:[0.6, 1.2], t0:0.9, stagger:0.3, gravity:300, drag:1.2 }],
  ['glyphs', { x:W / 2, y:H * 0.5, jitter:1400, n:30, kinds:['star5', 'heart', 'leaf', 'petal'], colors:['#ff5a8a', '#5ad8ff', '#ffe05a', '#7aff8a'], speed:[30, 120], size:[30, 56], spin:1.5, life:[1, 1.6], t0:1.0, stagger:1.4, pop:true }],
  ['flash', { color:'#ffffff', t0:0.9, dur:0.3, alpha:0.45 }]
]},
{ id:'極速閃燃', dur:2.2, shake:[[0.35, 0.6, 14]], layers:[
  vig('#140400', 0.45, 2.2),
  ['streaks', { n:140, colors:['#ffcf40', '#ff7a1a', '#ffffff'], t0:0, stagger:1.2, life:0.3, alpha:0.85 }],
  ['beam', { x:0, top:H * 0.62, bot:W * 1.1 + H * 0.5, w:120, color:'#ff7a1a', t0:0.3, dur:1.3, ang:-PI / 2, grow:true }],
  ['particles', { area:[0, H * 0.55, W, H * 0.7], n:260, colors:['#ffcf40', '#ff7a1a', '#ff3a10'], dir:-PI / 2, spread:1, speed:[200, 900], size:[5, 12], life:[0.5, 1.0], t0:0.35, stagger:1.0, grow:0.4 }],
  ['flash', { color:'#ffd27a', t0:0.35, dur:0.3, alpha:0.45 }]
]},
{ id:'最後之盾', dur:2.8, shake:[[0.4, 0.3, 10]], layers:[
  ['flash', { color:'#d8f0ff', t0:0, dur:2.7, alpha:0.12, radial:true }],
  ['hexdome', { x:W / 2, y:H * 0.98, r:900, color:'#7ad0ff', t0:0.1, dur:2.6 }],
  ['glyphs', { x:W / 2, y:H * 0.45, n:1, kinds:['🛡'], colors:['#bfe8ff'], speed:[0, 1], size:[110, 110], spin:0, life:[1.6, 1.6], t0:0.3, stagger:0, pop:true, upright:true }],
  ['ring', { x:W / 2, y:H * 0.9, color:'#bfe8ff', t0:0.35, dur:0.9, r0:60, r1:1300, w:30, flat:0.3 }],
  sparkle(['#ffffff', '#bfe8ff'], 0.3, 2.2, 90)
]},
{ id:'舞動音符', dur:2.8, layers:[
  ['flash', { color:'#10061a', t0:0, dur:2.7, alpha:0.35, dark:true }],
  ['beam', { x:W * 0.25, top:-60, bot:H, w:260, color:'#ff5ac8', t0:0, dur:2.6, ang:-0.3, alpha:0.55 }], ['beam', { x:W * 0.5, top:-60, bot:H, w:260, color:'#5ad8ff', t0:0.15, dur:2.5, alpha:0.55 }], ['beam', { x:W * 0.75, top:-60, bot:H, w:260, color:'#ffe05a', t0:0.3, dur:2.4, ang:0.3, alpha:0.55 }],
  notes(['#ff5ac8', '#5ad8ff', '#ffe05a', '#ffffff'], 0, 60),
  ['glyphs', { area:[0, 0, W, H], n:40, kinds:['star'], colors:['#ffffff', '#ffe05a'], speed:[20, 80], size:[20, 40], spin:2, life:[0.6, 1.0], t0:0.2, stagger:2.2, pop:true }]
]},
{ id:'正義制裁', dur:2.6, shake:[[1.0, 0.5, 16]], layers:[
  vig('#000014', 0.5, 2.6),
  ['flash', { color:'#ff2a2a', t0:0.0, dur:0.25, alpha:0.3 }], ['flash', { color:'#2a5aff', t0:0.25, dur:0.25, alpha:0.3 }], ['flash', { color:'#ff2a2a', t0:0.5, dur:0.25, alpha:0.3 }], ['flash', { color:'#2a5aff', t0:0.75, dur:0.25, alpha:0.3 }],
  ['glyphs', { x:W / 2, y:H * 0.45, n:1, kinds:['star5'], colors:['#ffd040'], speed:[0, 1], size:[200, 200], spin:0.3, life:[1.6, 1.6], t0:0.2, stagger:0, pop:true }],
  ['rays', { x:W / 2, y:H * 0.45, n:20, color:'#ffd040', t0:0.3, dur:1.8, r:1300, spin:0.3, alpha:0.5 }],
  ['beam', { x:W / 2, w:300, color:'#fff2a0', t0:1.0, dur:1.2, grow:true }]
].concat(boom(W / 2, H * 0.8, ['#ffd040', '#ffffff'], 1.0, 1.2))},
{ id:'星空祝福', dur:3.0, layers:[
  ['flash', { color:'#0a0a30', t0:0, dur:2.9, alpha:0.45, dark:true }],
  ['constellation', { n:12, color:'#a8c8ff', t0:0.1, dur:2.8 }],
  ['glyphs', { area:[0, 0, W, H * 0.8], n:60, kinds:['star', 'star5'], colors:['#ffffff', '#fff0a0', '#a8c8ff'], speed:[5, 30], size:[14, 36], spin:0.5, life:[1.2, 2.0], t0:0, stagger:2.0, pop:true }],
  ['meteor', { n:5, ty:H * 0.6, ang:0.6, dist:1200, t0:0.3, stagger:2.0, fly:0.6, size:[14, 22], color:'#c8d8ff', trail:0.9 }],
  ['particles', { area:[0, H * 0.5, W, H], n:160, colors:['#c8d8ff', '#ffffff', '#ffe08a'], dir:-PI / 2, spread:0.3, speed:[80, 200], size:[3, 7], life:[1.2, 2.0], t0:0.5, stagger:2.0, twinkle:true }]
]},
{ id:'動物大軍', dur:2.6, shake:[[0.2, 2.2, 12]], layers:[
  vig('#0a0800', 0.4, 2.6),
  ['glyphs', { area:[-300, H * 0.55, -60, H * 0.95], n:70, kinds:['paw'], colors:['#8a5a3a', '#c8a070', '#5a3a20'], dir:0, spread:0.1, speed:[1100, 1500], size:[36, 60], spin:0, life:[1.6, 2.0], t0:0, stagger:1.2, upright:true, halo:false }],
  ['smoke', { area:[-100, H * 0.75, W, H * 0.98], n:40, colors:['#a08a6a', '#c8b090', '#8a7458'], t0:0.2, stagger:2.0, size:[120, 260], speed:[100, 400], dir:PI, spread:0.6, alpha:0.45 }],
  ['glyphs', { area:[0, H * 0.2, W, H * 0.6], n:16, kinds:['吼!', '嗷~', '咩'], colors:['#ffe08a', '#ffffff'], speed:[30, 100], size:[44, 70], spin:0.4, life:[0.8, 1.2], t0:0.4, stagger:1.8, pop:true, upright:true }]
]},
{ id:'負荷超載', dur:2.6, shake:[[0.2, 2.2, 14]], layers:[
  vig('#0a0600', 0.5, 2.6),
  ['bolt', { n:12, xr:[200, W - 200], ty:H * 0.75, color:'#ffcf40', t0:0.1, stagger:1.6, life:0.25, thick:0.8 }],
  ['glyphs', { x:W / 2, y:H * 0.5, jitter:1400, n:18, kinds:['⚙'], colors:['#c8c8d0', '#ffcf40'], speed:[20, 60], size:[50, 100], spin:4, life:[1.2, 1.8], t0:0, stagger:1.0, pop:true }],
  ['flash', { color:'#ff5a1a', t0:1.6, dur:0.4, alpha:0.4 }]
].concat(boom(W / 2, H * 0.6, ['#ffcf40', '#ff7a1a', '#ff3a10'], 1.6, 1.4))},
{ id:'四聖降臨', dur:3.0, shake:[[1.3, 0.5, 14]], layers:[
  vig('#06060e', 0.6, 3.0),
  ['circle', { x:W / 2, y:H * 0.6, r:700, color:'#ffffff', t0:0, dur:2.9, flat:0.42, spin:0.6, sides:4, runes:['青', '龍', '白', '虎', '朱', '雀', '玄', '武'] }],
  ['beam', { x:W * 0.15, w:180, color:'#3aff8a', t0:0.3, dur:2.4, grow:true }], ['beam', { x:W * 0.38, w:180, color:'#ffffff', t0:0.45, dur:2.3, grow:true }], ['beam', { x:W * 0.62, w:180, color:'#ff3a3a', t0:0.6, dur:2.2, grow:true }], ['beam', { x:W * 0.85, w:180, color:'#3a8aff', t0:0.75, dur:2.1, grow:true }],
  ['orbs', { x:W / 2, y:H * 0.6, colors:['#3aff8a', '#ffffff', '#ff3a3a', '#3a8aff'], r:560, size:60, t0:0.9, dur:2.0, spin:2, flat:0.42, collapse:true }],
  ['flash', { color:'#ffffff', t0:2.2, dur:0.4, alpha:0.5 }]
]},
{ id:'飛劍', dur:2.6, shake:[[0.6, 1.4, 12]], layers:[
  vig('#14000a', 0.6, 2.6),
  ['glyphs', { area:[0, -250, W, -60], n:36, kinds:['sword'], colors:['#ff3a4a', '#ffb0b8'], dir:PI / 2 + 0.15, spread:0.05, align:PI / 2, speed:[1600, 2000], size:[90, 130], spin:0, life:[0.7, 0.8], t0:0.1, stagger:1.5, halo:true }],
  ['particles', { area:[100, H * 0.7, W - 100, H * 0.9], n:300, colors:['#ff3a4a', '#ffffff', '#ff8a9a'], dir:-PI / 2, spread:2, speed:[200, 900], size:[3, 8], life:[0.4, 0.8], t0:0.5, stagger:1.5, gravity:800, trail:0.03 }],
  ['ring', { x:W / 2, y:H * 0.82, color:'#ff3a4a', t0:1.5, dur:0.8, r0:60, r1:1300, w:30, flat:0.3 }]
]},
{ id:'靈魂收割', dur:2.8, shake:[[1.4, 0.4, 16]], layers:[
  vig('#000a06', 0.65, 2.8),
  ['smoke', { area:[0, H * 0.7, W, H], n:24, colors:['#062a1a', '#0a1a2a'], t0:0, stagger:1, size:[160, 300], speed:[40, 200], alpha:0.6 }],
  ['glyphs', { area:[0, H * 0.6, W, H], n:30, kinds:['👻'], colors:['#a8ffd8'], dir:-PI / 2, spread:0.4, speed:[100, 260], size:[40, 64], spin:0.4, life:[1.4, 1.8], t0:0, stagger:1.2, sway:50, upright:true }],
  ['vortex', { x:W / 2, y:H * 0.4, n:200, r:800, colors:['#5affb0', '#a8ffd8', '#c8a8ff'], t0:0.6, dur:1.0, spin:3, flat:0.6, inward:true }],
  ['slash', { n:1, x:W / 2, y:H * 0.45, r:[900, 900], rot:-0.2, rotJ:0, color:'#5affb0', t0:1.4, life:0.7, arc:2.6, thick:2.2, flat:0.4 }],
  ['flash', { color:'#a8ffd8', t0:1.45, dur:0.35, alpha:0.5 }]
]},
{ id:'神樂舞', dur:3.0, layers:[
  ['flash', { color:'#fff0f0', t0:0, dur:2.9, alpha:0.12, radial:true }],
  ['circle', { x:W / 2, y:H * 0.82, r:640, color:'#ff5a5a', t0:0, dur:2.9, flat:0.3, spin:0.5, sides:5, runes:['神', '樂', '舞', '祓'] }],
  ['serpent', { x0:-100, x1:W + 100, y0:H * 0.35, y1:H * 0.6, amp:150, freq:10, w:26, len:0.7, color:'#ff3a4a', color2:'#ffffff', t0:0, dur:2.3 }],
  ['serpent', { x0:W + 100, x1:-100, y0:H * 0.6, y1:H * 0.35, amp:150, freq:10, w:26, len:0.7, color:'#ffffff', color2:'#ffd0d0', t0:0.3, dur:2.3 }],
  ['glyphs', { area:[0, -100, W, 0], n:60, kinds:['petal'], colors:['#ffc1de', '#ffffff', '#ff8aa8'], dir:PI / 2, spread:0.7, speed:[150, 300], size:[22, 40], spin:4, life:[2.2, 2.8], t0:0, stagger:1.0, sway:70, flipX:true, halo:false }],
  sparkle(['#fff0f0', '#ffffff', '#ffd0a0'], 0.2, 2.4, 110)
]},
{ id:'生氣的布丁奶茶', dur:2.6, shake:[[0.9, 0.6, 18]], layers:[
  vig('#140a00', 0.45, 2.6),
  ['glyphs', { x:W / 2, y:H * 0.5, jitter:1400, n:14, kinds:['💢'], colors:['#ff3a3a'], speed:[10, 40], size:[60, 100], spin:0.5, life:[0.7, 1.0], t0:0.0, stagger:0.8, pop:true }],
  ['meteor', { n:8, ty:H * 0.8, ang:1.1, dist:1300, t0:0.3, gap:0.1, fly:0.45, size:[60, 90], color:'#e8b860', colors:['#ffe08a', '#c88a3a'], trail:0.3 }]
].concat(boom(W / 2, H * 0.78, ['#e8b860', '#c88a3a', '#ffe08a'], 0.9, 1.3)).concat([
  ['glyphs', { x:W / 2, y:H * 0.75, n:60, kinds:['●'], colors:['#2a1a10', '#4a2a1a'], dir:-PI / 2, spread:2.6, speed:[600, 1400], size:[14, 24], spin:0, life:[0.8, 1.2], t0:0.9, stagger:0.2, gravity:1600, halo:false }]
])},
{ id:'真神滷肉飯', dur:2.8, shake:[[1.0, 0.6, 16]], layers:[
  vig('#140800', 0.5, 2.8),
  ['smoke', { area:[W * 0.2, H * 0.6, W * 0.8, H * 0.9], n:26, colors:['#ffffff', '#fff0e0'], add:true, t0:0, stagger:2.2, size:[100, 220], speed:[20, 80], alpha:0.25, rise:-300 }],
  ['meteor', { n:1, tx:W / 2, ty:H * 0.75, ang:PI / 2, dist:900, t0:0.4, fly:0.55, size:[200, 200], color:'#c86a2a', colors:['#e8a050', '#8a4a1a'], trail:0.4 }]
].concat(boom(W / 2, H * 0.78, ['#c86a2a', '#8a4a1a', '#ffd08a'], 0.95, 1.5)).concat([
  ['glyphs', { x:W / 2, y:H * 0.75, n:90, kinds:['●'], colors:['#fff8e8', '#ffffff'], dir:-PI / 2, spread:2.6, speed:[500, 1300], size:[6, 10], spin:0, life:[0.8, 1.2], t0:0.95, stagger:0.2, gravity:1500, halo:false }],
  ['glyphs', { x:W / 2, y:H * 0.75, n:30, kinds:['■'], colors:['#8a4a1a', '#5a2a0a'], dir:-PI / 2, spread:2.4, speed:[500, 1200], size:[16, 28], spin:6, life:[0.8, 1.2], t0:0.95, stagger:0.2, gravity:1500, halo:false }]
])},
{ id:'金黃糕點轟炸', dur:2.8, shake:[[0.5, 1.8, 14]], layers:[
  vig('#140a00', 0.45, 2.8),
  ['meteor', { n:12, ty:H * 0.78, ang:1.2, dist:1400, t0:0.0, stagger:1.6, fly:0.45, size:[50, 80], color:'#ffc040', colors:['#ffe08a', '#e8902a'], trail:0.35, rock:['#ffd890', '#b8701a'] }],
  ['particles', { area:[100, H * 0.65, W - 100, H * 0.85], n:320, colors:['#ffe08a', '#ffc040', '#e8902a', '#ffffff'], dir:-PI / 2, spread:2, speed:[200, 900], size:[4, 10], life:[0.4, 0.9], t0:0.4, stagger:1.8, gravity:800, trail:0.03 }],
  ['smoke', { area:[0, H * 0.7, W, H * 0.9], n:26, colors:['#ffc060', '#ffe0a0'], add:true, t0:0.45, stagger:1.8, size:[100, 220], speed:[60, 300], alpha:0.3 }]
]},
{ id:'千年發酵核爆', dur:3.0, shake:[[0.6, 1.4, 28]], layers:[
  vig('#060e00', 0.55, 3.0),
  ['flash', { color:'#d0ff8a', t0:0.6, dur:0.5, alpha:0.6, radial:true, y:H * 0.75 }],
  ['smoke', { x:W / 2, y:H * 0.85, n:36, colors:['#7a9a2a', '#a8c84a', '#5a7a1a'], t0:0.6, stagger:0.3, size:[200, 380], speed:[300, 1200], alpha:0.6, flat:0.35, rise:-40 }],
  ['smoke', { x:W / 2, y:H * 0.6, n:24, colors:['#9ac83a', '#c8e86a', '#6a8a2a'], t0:0.8, stagger:0.6, size:[160, 300], speed:[40, 200], alpha:0.55, rise:-380 }],
  ['ring', { x:W / 2, y:H * 0.85, color:'#c8ff5a', t0:0.65, dur:1.0, r0:60, r1:1400, w:40, flat:0.25 }],
  ['particles', { x:W / 2, y:H * 0.8, n:240, colors:['#c8ff5a', '#8aff3a', '#ffffff'], speed:[400, 1500], size:[4, 10], life:[0.5, 1.1], t0:0.6, stagger:0.15, gravity:500, trail:0.05 }],
  ['glyphs', { area:[0, H * 0.2, W, H * 0.7], n:20, kinds:['臭', '~'], colors:['#c8ff5a', '#8aff3a'], speed:[30, 100], size:[44, 70], spin:0.6, life:[0.9, 1.3], t0:1.0, stagger:1.6, pop:true }]
]},
{ id:'漩渦', dur:2.8, layers:[
  vig('#000612', 0.7, 2.8),
  ['vortex', { x:W / 2, y:H * 0.6, n:420, r:1100, colors:['#1a5aaa', '#3a8aff', '#0a2a5a', '#a8e0ff'], t0:0, dur:2.7, spin:3, flat:0.42, inward:true, arms:4, dot:2.2 }],
  ['serpent', { x0:W * 0.1, x1:W * 0.4, y0:H * 1.1, y1:H * 0.2, amp:120, freq:8, w:50, len:0.5, color:'#2a6a5a', color2:'#8affd0', t0:0.4, dur:1.6 }],
  ['serpent', { x0:W * 0.9, x1:W * 0.6, y0:H * 1.1, y1:H * 0.2, amp:120, freq:8, w:50, len:0.5, color:'#2a6a5a', color2:'#8affd0', t0:0.6, dur:1.6 }],
  ['glyphs', { x:W / 2, y:H * 0.6, jitter:1600, n:40, kinds:['bubble'], colors:['#bff4ff', '#7fd0ff'], speed:[80, 260], size:[12, 34], t0:0.2, stagger:2.0, halo:false }]
]},
{ id:'雷雨', dur:2.8, shake:[[0.3, 2.2, 14]], layers:[
  ['flash', { color:'#060a14', t0:0, dur:2.7, alpha:0.4, dark:true }],
  ['rain', { n:260, color:'#cfe6ff', t0:0, dur:2.7, alpha:0.55 }],
  ['bolt', { n:18, xr:[100, W - 100], color:'#a8c8ff', t0:0.2, stagger:2.2, life:0.32, thick:1.7 }],
  ['flash', { color:'#e0ecff', t0:0.25, dur:0.15, alpha:0.4 }], ['flash', { color:'#e0ecff', t0:0.95, dur:0.15, alpha:0.4 }], ['flash', { color:'#e0ecff', t0:1.6, dur:0.2, alpha:0.45 }],
  ['particles', { area:[0, H * 0.8, W, H], n:200, colors:['#cfe6ff', '#ffffff'], dir:-PI / 2, spread:1.6, speed:[100, 400], gravity:900, size:[2, 4], life:[0.3, 0.6], t0:0, stagger:2.4 }]
]},
{ id:'永恆藍染詛咒', dur:2.8, layers:[
  vig('#000418', 0.7, 2.8),
  ['smoke', { area:[0, H * 0.3, W, H], n:40, colors:['#0a1a6a', '#1a3aaa', '#0a0a3a'], t0:0, stagger:1.4, size:[180, 360], speed:[100, 400], alpha:0.6 }],
  ['circle', { x:W / 2, y:H * 0.6, r:700, color:'#3a6aff', t0:0.2, dur:2.5, flat:0.45, spin:0.8, sides:7, runes:['藍', '染', '詛', '咒', '憂'] }],
  ['particles', { area:[0, 0, W, H * 0.5], n:200, colors:['#3a6aff', '#8aa8ff', '#1a2a8a'], dir:PI / 2, spread:0.3, speed:[200, 500], size:[5, 11], life:[1, 1.6], t0:0.1, stagger:2.0 }],
  ['flash', { color:'#3a6aff', t0:1.3, dur:0.4, alpha:0.4, radial:true }],
  ['ring', { x:W / 2, y:H * 0.6, color:'#8aa8ff', t0:1.3, dur:0.9, r0:60, r1:1300, w:30, flat:0.45 }]
]},
{ id:'波霸珍珠龍捲風', dur:2.8, shake:[[0.3, 2.2, 8]], layers:[
  vig('#100800', 0.4, 2.8),
  ['tornado', { x:W / 2, n:420, colors:['#e8c89a', '#ffe8c8', '#ffffff'], t0:0, dur:2.7, spin:8, r0:80, r1:600, sway:140, objFrac:0.22, obj:'#2a1610' }],
  ['streaks', { n:60, colors:['#ffe8c8', '#ffffff'], t0:0.1, stagger:2.2, life:0.5, alpha:0.5 }],
  ['glyphs', { x:W / 2, y:H * 0.5, jitter:1500, n:30, kinds:['●'], colors:['#2a1610', '#3a2014'], speed:[600, 1200], dir:0, spread:6.28, size:[16, 26], spin:0, life:[0.8, 1.2], t0:0.5, stagger:2.0, halo:false }]
]},
{ id:'鑽石', dur:2.8, shake:[[1.4, 0.5, 14]], layers:[
  vig('#000a14', 0.6, 2.8),
  ['wave', { y:H * 0.98, h:200, amp:40, color:'#5ad8ff', color2:'#0a3a6a', t0:0, dur:2.7, alpha:0.5 }],
  ['glyphs', { x:W / 2, y:H * 0.5, jitter:1700, n:50, kinds:['diamond'], colors:['#e8fbff', '#8af0ff', '#c8a8ff'], speed:[30, 120], size:[40, 90], spin:1.5, life:[1.3, 1.6], t0:0.1, stagger:0.6, pop:true }],
  ['flash', { color:'#e0fbff', t0:1.4, dur:0.3, alpha:0.55 }],
  ['glyphs', { x:W / 2, y:H * 0.55, n:80, kinds:['diamond'], colors:['#ffffff', '#8af0ff', '#c8a8ff'], dir:0, spread:6.28, speed:[600, 1700], size:[14, 36], spin:9, life:[0.6, 1], t0:1.4, stagger:0.1 }],
  ['ring', { x:W / 2, y:H * 0.55, color:'#8af0ff', t0:1.4, dur:0.8, r0:60, r1:1300, w:30, flat:0.5 }]
]}
];
root.LXFS_RECIPES = (root.LXFS_RECIPES || []).concat(R3);
})(typeof window !== 'undefined' ? window : this);
/* 爆發特效配方(第 4 組)★ v5.541.0 台灣部族傳說:6 位勇士 + 6 個傳說試煉 BOSS(即時繪製全螢幕,不下載圖檔) */
(function(root){
var W = 1920, H = 1080, PI = Math.PI;
function vig(c, a, d){ return ['vignette', { color:c, alpha:a || 0.5, dur:d || 2.6 }]; }
function boom(x, y, cols, t0, k){
  k = k || 1;
  return [
    ['flash', { color:cols[0], t0:t0, dur:0.4, alpha:0.55, radial:true, x:x, y:y }],
    ['ring', { x:x, y:y, color:cols[1] || cols[0], t0:t0, dur:0.8, r0:40, r1:900 * k, w:28 * k, flat:0.5 }],
    ['particles', { x:x, y:y, n:Math.round(160 * k), colors:cols.concat(['#ffffff']), speed:[300 * k, 1400 * k], size:[3, 9], life:[0.4, 1.0], t0:t0, stagger:0.12, gravity:400, trail:0.04 }]
  ];
}
function sparkle(cols, t0, d, n){ return ['particles', { area:[0, 0, W, H], n:n || 90, colors:cols, speed:[10, 60], size:[3, 7], life:[0.5, 1.2], t0:t0 || 0, stagger:d || 1.6, twinkle:true }]; }
var R4 = [
/* ── 勇士 ── */
{ id:'射日・一箭化月', dur:2.8, shake:[[1.25, 0.6, 22]], layers:[
  vig('#1a0800', 0.5, 2.8),
  ['glow', null],
  ['rays', { x:W * 0.72, y:H * 0.22, n:20, color:'#ffb030', t0:0, dur:1.4, r:1300, spin:0.2, alpha:0.55 }],
  ['orbs', { x:W * 0.72, y:H * 0.22, r:90, colors:['#ff9a2a', '#ffd27a'], size:110, spin:1.2, t0:0, dur:1.3, flat:0.9 }],
  ['glyphs', { x:W * 0.12, y:H * 0.85, n:1, kinds:['arrow'], colors:['#fff2c0'], dir:-0.62, spread:0, speed:[1700, 1700], size:[120, 120], spin:0, life:[0.6, 0.6], t0:0.6, stagger:0, rotFollow:true }],
  ['streaks', { n:30, colors:['#ffe0a0', '#ffffff'], t0:0.6, stagger:0.6, life:0.4, alpha:0.5 }]
].concat(boom(W * 0.72, H * 0.22, ['#ff9a2a', '#ffd27a'], 1.2, 1.2)).concat([
  ['flash', { color:'#d8e4ff', t0:1.7, dur:1.1, alpha:0.35 }],
  ['orbs', { x:W * 0.72, y:H * 0.22, r:10, colors:['#e8f0ff'], size:150, spin:0.3, t0:1.7, dur:1.1, flat:1 }],
  sparkle(['#e8f0ff', '#fff6d0'], 1.6, 1.1, 120)
])},
{ id:'聖火回家', dur:2.8, shake:[[1.0, 0.6, 14]], layers:[
  vig('#140600', 0.5, 2.8),
  ['glyphs', { x:W * 0.15, y:H * 0.3, n:6, kinds:['feather'], colors:['#2a2a2a', '#d8342a'], dir:0.15, spread:0.3, speed:[700, 900], size:[40, 60], spin:2, life:[1.0, 1.2], t0:0, stagger:0.4, halo:false }],
  ['particles', { area:[0, H * 0.75, W, H], n:260, colors:['#ff7a2a', '#ffb347', '#ffd27a'], dir:-PI / 2, spread:0.6, speed:[200, 700], size:[4, 10], life:[0.6, 1.4], t0:0.5, stagger:1.6, trail:0.05 }],
  ['wave', { y:H * 1.02, h:320, amp:60, color:'#ff8a3a', color2:'#8a2a0a', t0:0.7, dur:1.8, alpha:0.65 }]
].concat(boom(W / 2, H * 0.62, ['#ff7a2a', '#ffd27a'], 1.0, 1.1)).concat([
  ['rays', { x:W / 2, y:H * 0.62, n:18, color:'#ffcf6a', t0:1.6, dur:1.1, r:1300, spin:0.15, alpha:0.4 }],
  ['particles', { area:[0, 0, W, H], n:120, colors:['#9be08a', '#d8ffb0'], dir:-PI / 2, spread:0.5, speed:[40, 140], size:[4, 8], life:[0.8, 1.2], t0:1.7, stagger:0.9, twinkle:true }]
])},
{ id:'全部落出擊', dur:2.8, shake:[[0.5, 1.8, 12]], layers:[
  vig('#001420', 0.45, 2.8),
  ['wave', { y:H * 0.98, h:280, amp:70, color:'#4ab8ff', color2:'#0a3a6a', t0:0, dur:2.7, alpha:0.6 }],
  ['slash', { n:6, color:'#9be0ff', t0:0.3, gap:0.16, life:0.45, r:[380, 640], arc:2.2, thick:1.0 }],
  ['glyphs', { area:[0, H * 0.9, W, H], n:18, kinds:['arrow'], colors:['#e0f6ff'], dir:-PI / 2, spread:0.5, speed:[1200, 1700], size:[50, 80], spin:0, life:[0.6, 0.9], t0:0.4, stagger:1.2, halo:false }],
  ['circle', { x:W / 2, y:H * 0.62, r:520, color:'#4ab8ff', t0:0.2, dur:2.4, flat:0.4, spin:0.6, sides:12 }]
].concat(boom(W / 2, H * 0.55, ['#4ab8ff', '#e0f6ff'], 1.6, 1.1))},
{ id:'福球高飛', dur:2.8, shake:[[1.3, 0.5, 18]], layers:[
  vig('#0a1000', 0.4, 2.8),
  ['beam', { x:W / 2, top:H * 0.2, bot:H, w:26, color:'#e8d8a0', t0:0.1, dur:1.6, grow:true }],
  ['orbs', { x:W / 2, y:H * 0.22, r:30, colors:['#ffe07a', '#ffb030', '#fff6d0'], size:80, spin:3, t0:0.1, dur:1.3, flat:1 }],
  ['streaks', { n:40, colors:['#c8ffb0', '#ffffff'], t0:0.2, stagger:1.0, life:0.4, alpha:0.45 }]
].concat(boom(W / 2, H * 0.22, ['#ffe07a', '#ffb030'], 1.25, 1.3)).concat([
  ['glyphs', { x:W / 2, y:H * 0.22, n:60, kinds:['star5'], colors:['#ffe07a', '#fff6d0', '#9be08a'], dir:PI / 2, spread:2.6, speed:[200, 700], size:[18, 36], spin:3, life:[1.0, 1.4], t0:1.3, stagger:0.3, gravity:300 }],
  sparkle(['#fff6d0', '#ffe07a'], 1.4, 1.2, 100)
])},
{ id:'鬼湖婚約', dur:3.0, layers:[
  vig('#0a0618', 0.55, 3.0),
  ['smoke', { area:[0, H * 0.4, W, H], n:36, colors:['#c8d8ff', '#e8e8ff', '#a8b8e8'], t0:0, stagger:1.4, size:[200, 380], speed:[60, 200], alpha:0.45 }],
  ['wave', { y:H * 0.96, h:220, amp:30, color:'#6a8aff', color2:'#1a2a6a', t0:0, dur:2.9, alpha:0.55 }],
  ['serpent', { x0:W * 0.2, x1:W * 0.8, y0:H * 1.1, y1:H * 0.2, amp:160, freq:8, w:46, len:0.5, color:'#c8a060', color2:'#fff0c8', t0:0.3, dur:1.8, eyes:'#ffe066' }],
  ['glyphs', { area:[0, -100, W, 0], n:50, kinds:['petal'], colors:['#ffffff', '#ffe8f4', '#ffd0e8'], dir:PI / 2, spread:0.6, speed:[120, 260], size:[22, 40], spin:1.5, life:[1.6, 2.2], t0:0.4, stagger:1.6, halo:false }],
  ['glyphs', { x:W / 2, y:H * 0.55, n:40, kinds:['diamond'], colors:['#ff6a6a', '#ffd04a', '#4ad0ff', '#9a6aff', '#5ae08a'], dir:0, spread:6.28, speed:[300, 900], size:[12, 24], spin:4, life:[0.8, 1.2], t0:1.7, stagger:0.2 }],
  ['ring', { x:W / 2, y:H * 0.6, color:'#ffd0e8', t0:1.7, dur:1.0, r0:60, r1:1200, w:26, flat:0.4 }],
  ['flash', { color:'#ffe8f4', t0:1.7, dur:0.4, alpha:0.4 }]
]},
{ id:'飛魚神之約', dur:2.8, shake:[[0.8, 1.2, 10]], layers:[
  vig('#000814', 0.55, 2.8),
  ['wave', { y:H * 0.92, h:340, amp:80, color:'#2a7aff', color2:'#001a4a', t0:0, dur:2.7, alpha:0.65 }],
  ['glyphs', { area:[0, H * 0.85, W, H], n:70, kinds:['leaf'], colors:['#1a1a2a', '#c8d8e8', '#3a4a6a'], dir:-PI / 2 + 0.4, spread:0.9, speed:[700, 1300], size:[24, 44], spin:0.5, life:[0.8, 1.2], t0:0.2, stagger:1.4, gravity:900, halo:false }],
  ['particles', { area:[0, H * 0.8, W, H], n:220, colors:['#bff4ff', '#ffffff', '#7fd0ff'], dir:-PI / 2, spread:1.2, speed:[200, 800], gravity:900, size:[3, 7], life:[0.5, 1.0], t0:0.2, stagger:1.6 }],
  ['orbs', { x:W / 2, y:H * 0.3, r:60, colors:['#1a1a2a', '#e8f0ff'], size:120, spin:1.4, t0:1.2, dur:1.5, flat:0.6 }],
  ['rays', { x:W / 2, y:H * 0.3, n:16, color:'#bff4ff', t0:1.4, dur:1.3, r:1300, spin:0.1, alpha:0.4 }],
  ['ring', { x:W / 2, y:H * 0.3, color:'#bff4ff', t0:1.4, dur:0.9, r0:60, r1:1300, w:26, flat:0.5 }]
]},
/* ── 傳說試煉 BOSS ── */
{ id:'雙日同天', dur:2.6, shake:[[0.8, 1.4, 12]], layers:[
  vig('#200800', 0.45, 2.6),
  ['flash', { color:'#ff7a1a', t0:0, dur:2.5, alpha:0.25 }],
  ['orbs', { x:W / 2, y:H * 0.25, r:300, colors:['#ff9a2a', '#ffd27a'], size:150, spin:1.0, t0:0, dur:2.5, flat:0.35 }],
  ['rays', { x:W / 2, y:H * 0.25, n:24, color:'#ffb030', t0:0.2, dur:2.2, r:1600, spin:0.25, alpha:0.5 }],
  ['particles', { area:[0, 0, W, H], n:220, colors:['#ff7a2a', '#ffb347'], dir:PI / 2, spread:0.4, speed:[200, 500], size:[4, 9], life:[0.8, 1.4], t0:0.6, stagger:1.6, trail:0.05 }],
  ['flash', { color:'#fff0c0', t0:1.4, dur:0.4, alpha:0.5 }]
]},
{ id:'滔天大洪水', dur:2.6, shake:[[0.6, 1.6, 14]], layers:[
  vig('#000a14', 0.5, 2.6),
  ['rain', { n:220, color:'#bfe0ff', t0:0, dur:2.5, alpha:0.45 }],
  ['serpent', { x0:W * 1.1, x1:-W * 0.1, y0:H * 0.7, y1:H * 0.5, amp:140, freq:9, w:70, len:0.55, color:'#3a6a4a', color2:'#9ad8a8', t0:0.1, dur:1.8, eyes:'#ffdd44' }],
  ['wave', { y:H * 0.88, h:520, amp:110, color:'#2a6aaa', color2:'#04203a', t0:0.4, dur:2.1, alpha:0.75 }],
  ['particles', { area:[0, H * 0.6, W, H], n:200, colors:['#bfe0ff', '#ffffff'], dir:-PI / 2, spread:1.4, speed:[200, 700], gravity:900, size:[3, 7], life:[0.5, 1.0], t0:0.6, stagger:1.6 }]
]},
{ id:'巨人夜襲', dur:2.6, shake:[[0.5, 0.3, 16], [1.1, 0.3, 18], [1.7, 0.3, 20]], layers:[
  vig('#05000a', 0.65, 2.6),
  ['smoke', { area:[0, H * 0.3, W, H], n:30, colors:['#2a0a3a', '#1a0a2a', '#3a1a4a'], t0:0, stagger:1.2, size:[200, 380], speed:[80, 300], alpha:0.55 }],
  ['glyphs', { area:[W * 0.1, H * 0.85, W * 0.9, H * 0.95], n:3, kinds:['paw'], colors:['#6a3aaa'], dir:0, spread:0, speed:[0, 0], size:[160, 200], spin:0, life:[1.6, 2.0], t0:0.5, stagger:1.2, pop:true }],
  ['slash', { n:4, color:'#b87aff', t0:0.5, gap:0.4, life:0.45, r:[420, 700], arc:2.2, thick:1.2 }],
  ['flash', { color:'#3a1a5a', t0:1.6, dur:0.6, alpha:0.4, radial:true }]
]},
{ id:'災禍滾滾', dur:2.6, shake:[[0.4, 1.8, 12]], layers:[
  vig('#0a0a00', 0.45, 2.6),
  ['tornado', { x:W / 2, n:360, colors:['#a89a6a', '#6a5a3a', '#d8c890'], t0:0, dur:2.5, spin:7, r0:80, r1:620, sway:160, objFrac:0.15, obj:'#4a3a1a' }],
  ['glyphs', { x:W / 2, y:H * 0.5, n:24, kinds:['ring'], colors:['#8a7a4a', '#5a4a2a'], dir:0, spread:6.28, speed:[400, 1000], size:[30, 60], spin:3, life:[0.8, 1.2], t0:0.6, stagger:1.4 }],
  ['streaks', { n:50, colors:['#d8c890', '#ffffff'], t0:0.1, stagger:2.0, life:0.5, alpha:0.4 }]
]},
{ id:'鬼湖大霧', dur:2.6, layers:[
  vig('#060a14', 0.55, 2.6),
  ['smoke', { area:[0, 0, W, H], n:60, colors:['#d8e0ff', '#a8b8d8', '#e8eef8'], t0:0, stagger:1.6, size:[260, 480], speed:[60, 220], alpha:0.6 }],
  ['flash', { color:'#d8e0ff', t0:0.6, dur:1.8, alpha:0.35 }],
  ['circle', { x:W / 2, y:H * 0.65, r:620, color:'#8aa8ff', t0:0.3, dur:2.2, flat:0.4, spin:0.4, sides:6 }],
  ['particles', { area:[0, 0, W, H], n:140, colors:['#ffffff', '#c8d8ff'], speed:[10, 50], size:[3, 6], life:[0.6, 1.2], t0:0.4, stagger:1.8, twinkle:true }]
]},
{ id:'怒海翻騰', dur:2.6, shake:[[0.4, 2.0, 16]], layers:[
  vig('#00040c', 0.6, 2.6),
  ['bolt', { n:6, xr:[200, W - 200], color:'#a8c8ff', t0:0.2, stagger:1.8, life:0.3, thick:1.4 }],
  ['wave', { y:H * 0.8, h:600, amp:140, color:'#1a4a8a', color2:'#000a1a', t0:0, dur:2.5, alpha:0.8 }],
  ['wave', { y:H * 0.95, h:360, amp:90, color:'#3a8aff', color2:'#04203a', t0:0.5, dur:2.0, alpha:0.6 }],
  ['vortex', { x:W / 2, y:H * 0.7, n:160, colors:['#bff4ff', '#3a8aff'], t0:0.4, dur:2.0, r:700, spin:3 }],
  ['particles', { area:[0, H * 0.5, W, H], n:220, colors:['#bff4ff', '#ffffff'], dir:-PI / 2, spread:1.4, speed:[300, 900], gravity:900, size:[3, 8], life:[0.5, 1.0], t0:0.5, stagger:1.6 }]
]}
];
R4.forEach(function(r){ r.layers = r.layers.filter(function(l){ return l && l[1]; }); });
root.LXFS_RECIPES = (root.LXFS_RECIPES || []).concat(R4);
})(typeof window !== 'undefined' ? window : this);
/* ★ 學生設計 SSR 五位(5年4班;老師 2026-12-09)爆發 5 支:即時繪製全螢幕配方(第 5 組)。爆發名 → 配方 id 對照在下方 BRM2。 */
(function(root){
var W = 1920, H = 1080, PI = Math.PI;
function vig(c, a, d){ return ['vignette', { color:c, alpha:a || 0.5, dur:d || 2.6 }]; }
function boom(x, y, cols, t0, k){
  k = k || 1;
  return [
    ['flash', { color:cols[0], t0:t0, dur:0.4, alpha:0.55, radial:true, x:x, y:y }],
    ['ring', { x:x, y:y, color:cols[1] || cols[0], t0:t0, dur:0.8, r0:40, r1:900 * k, w:28 * k, flat:0.5 }],
    ['particles', { x:x, y:y, n:Math.round(160 * k), colors:cols.concat(['#ffffff']), speed:[300 * k, 1400 * k], size:[3, 9], life:[0.4, 1.0], t0:t0, stagger:0.12, gravity:400, trail:0.04 }]
  ];
}
function sparkle(cols, t0, d, n){ return ['particles', { area:[0, 0, W, H], n:n || 90, colors:cols, speed:[10, 60], size:[3, 7], life:[0.5, 1.2], t0:t0 || 0, stagger:d || 1.6, twinkle:true }]; }
var R5 = [
/* 蒸氣龐克未來機械人:齒輪合體 → 蒸氣噴發 → 橘紅熱能巨斬 */
{ id:'機械神形態', dur:2.8, shake:[[1.3, 0.6, 22]], layers:[
  vig('#1a0c00', 0.5, 2.8),
  ['circle', { x:W / 2, y:H * 0.55, r:420, color:'#e0b040', t0:0, dur:1.4, flat:0.9, spin:1.2, sides:24 }],
  ['glyphs', { x:W / 2, y:H * 0.55, jitter:900, n:22, kinds:['⚙'], colors:['#d8a040', '#ffcf6a', '#b07a2a'], speed:[60, 240], size:[50, 120], spin:3, life:[0.9, 1.4], t0:0, stagger:0.8 }],
  ['smoke', { area:[0, H * 0.7, W, H], n:30, colors:['#e8e8ee', '#c8c8d0', '#a8a8b0'], t0:0.4, stagger:0.9, size:[140, 300], speed:[120, 420], alpha:0.45, rise:-120 }],
  ['slash', { n:2, color:'#ff7a2a', t0:1.15, gap:0.14, life:0.5, r:[520, 780], arc:2.4, thick:1.4 }]
].concat(boom(W / 2, H * 0.55, ['#ff8a2a', '#ffd27a'], 1.3, 1.2)).concat([
  ['rays', { x:W / 2, y:H * 0.55, n:16, color:'#ffcf6a', t0:1.6, dur:1.1, r:1300, spin:0.2, alpha:0.45 }],
  sparkle(['#ffd27a', '#ffffff'], 1.7, 1.0, 100)
])},
/* 史萊姆人:綠色黏液漩渦 → 分身合體 → 綠光大刀斜斬 */
{ id:'大刀揮砍', dur:2.6, shake:[[1.1, 0.5, 20]], layers:[
  vig('#001a04', 0.45, 2.6),
  ['vortex', { x:W / 2, y:H * 0.6, n:140, colors:['#7be87b', '#3cb043', '#c8ffb0'], t0:0, dur:1.1, r:700, spin:2.5 }],
  ['glyphs', { area:[0, H * 0.3, W, H], n:16, kinds:['bubble'], colors:['#9bf07a', '#5ad85a'], dir:-PI / 2, spread:1.2, speed:[200, 500], size:[40, 90], spin:0, life:[0.8, 1.2], t0:0.1, stagger:0.8 }],
  ['slash', { n:3, color:'#9bff9b', t0:0.95, gap:0.12, life:0.5, r:[600, 900], arc:2.6, thick:1.6 }],
  ['streaks', { n:26, colors:['#c8ffb0', '#ffffff'], t0:0.95, stagger:0.4, life:0.35, alpha:0.5 }]
].concat(boom(W / 2, H * 0.6, ['#5ad85a', '#c8ffb0'], 1.15, 1.1)).concat([
  ['particles', { x:W / 2, y:H * 0.6, n:120, colors:['#5ad85a', '#3cb043', '#9bf07a'], speed:[200, 900], size:[8, 18], life:[0.6, 1.1], t0:1.2, stagger:0.2, gravity:1200 }]
])},
/* 科展小組:彩虹 + 貓咪雲 → 喀嚓閃光燈 → 金色獎狀光芒與掌聲彩帶 */
{ id:'團隊合作獎', dur:2.8, shake:[], layers:[
  vig('#0a0820', 0.35, 2.8),
  ['circle', { x:W / 2, y:H * 0.95, r:820, color:'#ff6a6a', t0:0, dur:2.6, flat:1, spin:0, sides:64 }],
  ['circle', { x:W / 2, y:H * 0.95, r:760, color:'#ffd04a', t0:0.08, dur:2.5, flat:1, spin:0, sides:64 }],
  ['circle', { x:W / 2, y:H * 0.95, r:700, color:'#5ae08a', t0:0.16, dur:2.4, flat:1, spin:0, sides:64 }],
  ['circle', { x:W / 2, y:H * 0.95, r:640, color:'#4ad0ff', t0:0.24, dur:2.3, flat:1, spin:0, sides:64 }],
  ['circle', { x:W / 2, y:H * 0.95, r:580, color:'#c88aff', t0:0.32, dur:2.2, flat:1, spin:0, sides:64 }],
  ['glyphs', { area:[0, 0, W, H * 0.5], n:8, kinds:['☁️'], colors:['#ffffff'], speed:[20, 60], size:[90, 140], spin:0, life:[1.6, 2.2], t0:0.1, stagger:0.6, upright:true }],
  ['glyphs', { area:[0, 0, W, H * 0.6], n:6, kinds:['🐱'], colors:['#ffffff'], speed:[10, 40], size:[60, 90], spin:0.3, life:[1.2, 1.8], t0:0.4, stagger:0.8, pop:true, upright:true }],
  ['flash', { color:'#ffffff', t0:1.0, dur:0.35, alpha:0.9 }],
  ['glyphs', { x:W / 2, y:H * 0.45, n:1, kinds:['🏆'], colors:['#ffffff'], speed:[0, 0], size:[220, 220], spin:0, life:[1.6, 1.6], t0:1.05, stagger:0, pop:true, upright:true }],
  ['rays', { x:W / 2, y:H * 0.45, n:20, color:'#ffe07a', t0:1.05, dur:1.6, r:1300, spin:0.25, alpha:0.5 }],
  ['glyphs', { area:[0, -100, W, H * 0.2], n:70, kinds:['card', 'star5'], colors:['#ff6a6a', '#ffd04a', '#5ae08a', '#4ad0ff', '#c88aff'], dir:PI / 2, spread:0.6, speed:[200, 500], size:[16, 30], spin:5, life:[1.0, 1.6], t0:1.2, stagger:1.2 }],
  sparkle(['#fff6d0', '#ffffff'], 1.2, 1.5, 120)
]},
/* 血紅戰甲:尖刺翅膀張開 → 紅色雷光 → 血紅風暴 + 血雨落下 */
{ id:'血雨風暴', dur:2.8, shake:[[0.9, 1.2, 18]], layers:[
  vig('#200000', 0.6, 2.8),
  ['spikes', { x:W / 2, y:H * 0.55, n:14, color:'#a00018', t0:0, dur:1.2, len:[300, 600] }],
  ['bolt', { n:7, xr:[200, W - 200], color:'#ff3a3a', t0:0.3, stagger:1.4, life:0.3, thick:1.6 }],
  ['vortex', { x:W / 2, y:H * 0.55, n:180, colors:['#ff2a2a', '#a00018', '#ff8a8a'], t0:0.5, dur:1.6, r:800, spin:3 }],
  ['rain', { n:300, color:'#ff4a5a', t0:0.6, dur:2.2, alpha:0.6 }]
].concat(boom(W / 2, H * 0.55, ['#ff2a2a', '#ff8a6a'], 1.2, 1.3)).concat([
  ['flash', { color:'#ff3040', t0:1.6, dur:1.0, alpha:0.25 }]
])},
/* 釘子手:釘子雨落下 → 超大鐵鎚從天而降 → 地裂震波 */
{ id:'超大鐵鎚', dur:2.6, shake:[[1.2, 0.7, 28]], layers:[
  vig('#120a04', 0.5, 2.6),
  ['glyphs', { area:[W * 0.2, -120, W * 0.8, 0], n:18, kinds:['📌'], colors:['#ffffff'], dir:PI / 2, spread:0.2, speed:[1200, 1600], size:[50, 80], spin:0, life:[0.5, 0.7], t0:0, stagger:0.7 }],
  ['glyphs', { x:W / 2, y:-200, n:1, kinds:['🔨'], colors:['#ffffff'], dir:PI / 2, spread:0, speed:[1500, 1500], size:[360, 360], spin:0, life:[0.55, 0.55], t0:0.65, stagger:0 }],
  ['crack', { x:W / 2, y:H * 0.86, n:10, len:[700, 1150], color:'#ffb347', dark:'#1e1006', w:30, t0:1.15, dur:1.4, flat:0.22 }],
  ['rocks', { x:W / 2, y:H * 0.88, n:30, jitter:1400, size:[18, 60], speed:[700, 1500], spread:1.2, t0:1.2, stagger:0.4, light:'#b89470', dark:'#3b2817', hot:'#ffd27a' }],
  ['smoke', { area:[0, H * 0.78, W, H * 0.95], n:30, colors:['#8a7458', '#6b5a46', '#a28c6c'], t0:1.25, stagger:0.4, size:[120, 280], speed:[60, 400], alpha:0.5, rise:-80 }]
].concat(boom(W / 2, H * 0.8, ['#ffd27a', '#ffb347'], 1.15, 1.3))}
];
R5.forEach(function(r){ r.layers = r.layers.filter(function(l){ return l && l[1]; }); });
root.LXFS_RECIPES = (root.LXFS_RECIPES || []).concat(R5);
})(typeof window !== 'undefined' ? window : this);
/* ★ v5.527.0 全螢幕爆發特效播放器(LXFS 繪製器在上方):
   老師 2026-12-03「玉山 BOSS 爆發特效解析度很差、沒有全螢幕;沿用舊 GIF 轉 WebP 的爆發特效全部重繪」。
   這 83 支(fx/rm 重做版 + 台灣關 BOSS 原 GIF)改成「遊戲裡即時畫」:鋪滿整個戰鬥畫面、依螢幕解析度清晰繪製、不用下載任何圖檔。
   ・只接手 _showBurstGif 的全螢幕 GIF/WebP 那一段;38 位新畫爆發(fx/burst)、技能模板(fx/tpl)、卡片上的治療/神樹恩澤小特效都不動。
   ・動畫開關關閉、瀏覽器不支援 canvas、找不到配方 ⇒ 回 false,照舊播原本的 WebP/GIF。
   ・iPad:畫布解析度上限 1152 寬;前 6 格平均超過 40ms 會自動再降解析度,動畫照時間走,不會拖長。 */
(function(){
'use strict';
var FX = window.LXPS_FX = window.LXPS_FX || {};
var REC = {};
try{ (window.LXFS_RECIPES || []).forEach(function(r){ REC[r.id] = r; }); }catch(e){}
/* ★ 12-25 老師:「中元普渡・百燈夜行」「上吧！複製人」同一團煙霧,但不要飄笑聲字(哈、嘻、♪);其他用這個配方的招式不變 */
if(REC['煙霧爆開']) REC['煙霧爆開_無字'] = { id:'煙霧爆開_無字', dur:REC['煙霧爆開'].dur, layers:REC['煙霧爆開'].layers.filter(function(l){ return l[0] !== 'glyphs'; }) };
FX.fsVer = 'v5.527.0';
FX.fsCount = function(){ var n = 0, k; for(k in REC){ if(REC.hasOwnProperty(k)) n++; } return n; };
var BRM2 = {'中元普渡・百燈夜行':'煙霧爆開_無字','上吧！複製人':'煙霧爆開_無字','詛咒之眼':'永恆藍染詛咒','太陽系大爆炸':'雙日同天','死亡虛空':'飛劍','決殺射門':'福球高飛','斷頭':'大刀揮砍','不祥之力':'鬼湖大霧','復血燃射':'聖火回家',/* ★ 學生設計 SSR 五位 */ '機械神形態':'機械神形態','大刀揮砍':'大刀揮砍','團隊合作獎':'團隊合作獎','血雨風暴':'血雨風暴','超大鐵鎚':'超大鐵鎚','射日・一箭化月':'射日・一箭化月','聖火回家':'聖火回家','全部落出擊':'全部落出擊','福球高飛':'福球高飛','鬼湖婚約':'鬼湖婚約','飛魚神之約':'飛魚神之約','雙日同天':'雙日同天','滔天大洪水':'滔天大洪水','巨人夜襲':'巨人夜襲','災禍滾滾':'災禍滾滾','鬼湖大霧':'鬼湖大霧','怒海翻騰':'怒海翻騰',/* ★ v5.541.0 台灣部族傳說 */ 'BUG修復':'BUG修復','流浪者之歌':'流浪者之歌','神樂舞':'神樂舞','天女散花菇':'花瓣飛起','焰尾九連擊':'烈焰爆發','千年絕美・傾城一笑':'花瓣飛起','雷部天尊・九天應元':'怒雷狂襲','鯤鵬變・吞天一擊':'璀璨聖光'};
/* 由「爆發名 + 原本的 GIF 網址」找配方 id(規則同 webpFor:先看借用表,再用檔名) */
/* ★ v5.888.0 老師 12-25 看過比較頁親自選定:這些爆發用原 GIF 造型,其他一律維持即時繪製版(不要再改回去) ⇒ 改播 GIF 修邊版 */
var GOLD = {}; ["天降雷罰", "死亡審判", "死神之鐮", "奧義‧勇士大刀滅絕斬", "劍神連斬", "單騎救主・長坂龍吟", "神威風獵", "冰封末日", "怒雷狂襲", "雷部天尊・九天應元", "流星箭雨", "神鬼盡滅", "超光速衝擊波", "輻射核砲", "生氣的布丁&奶茶", "真神滷肉飯!"].forEach(function(n){ GOLD[n] = 1; });
FX.fsGold = GOLD;
FX.fsIdFor = function(url, bn){
  if(bn && GOLD[bn]) return null;
  try{
    if(window._lxpsFsOff || !window.LXFS) return null;
    if(bn && FX.isNewBurst && FX.isNewBurst(bn)) return null;
    var n = (bn && BRM2[bn]) || decodeURIComponent(String(url || '').split('?')[0].split('/').pop()).replace(/\.(gif|webp|png)$/i, '');
    return REC.hasOwnProperty(n) ? n : null;
  }catch(e){ return null; }
};
/* ★ 12-25 這位英雄的爆發配方會用到哪些手繪小圖,開戰後先抓好 */
FX.fsPreGlyphs = function(url, bn){
  var r = REC[FX.fsIdFor(url, bn)]; if(!r) return;
  r.layers.forEach(function(l){ if(l[0] === 'glyphs' && !/[🔨📌]/u.test(l[1].kinds[0])) l[1].kinds.forEach(function(k){ window.LXFS.glyphPic(k, l[1].colors); }); });
};
FX.fsHas = function(url, bn){ return !!FX.fsIdFor(url, bn); };
FX.fsDurMs = function(id){ var r = REC[id]; return r ? Math.round(r.dur * 1000) : 0; };
var _isIOS = false;
try{ _isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }catch(e){}
/* host 內放一張鋪滿的畫布播放配方 id;回傳 { stop:fn } 或 null */
FX.fsPlay = function(id, host){
  try{
    var rec = REC[id]; if(!rec || !host || !window.LXFS) return null;
    var cv = document.createElement('canvas');
    if(!cv.getContext) return null;
    var g = cv.getContext('2d'); if(!g) return null;
    var B = window.LXFS.build(rec);
    var rw = 1920; try{ var br = host.getBoundingClientRect(); if(br && br.width > 0) rw = br.width * (window.devicePixelRatio || 1); }catch(e){}
    var cap = _isIOS ? 1152 : 1600, w = Math.max(640, Math.min(cap, Math.round(rw)));
    function size(px){ cv.width = px; cv.height = Math.round(px * 9 / 16); }
    size(w);
    cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;opacity:.84;';   /* ★ fxMerge 全螢幕重繪 84% 不透明(老師 12-22 核准) */
    host.appendChild(cv);
    var t0 = 0, stopped = false, n = 0, cost = 0, dropped = false;
    function frame(ts){
      if(stopped || !cv.parentNode) return;
      if(!t0) t0 = ts;
      var t = (ts - t0) / 1000;
      if(t > rec.dur){ stop(); return; }
      var a = (window.performance && performance.now) ? performance.now() : Date.now();
      try{ window.LXFS.draw(g, B, t, cv.width / 1920); }catch(e){ stop(); return; }
      var b = (window.performance && performance.now) ? performance.now() : Date.now();
      if(n < 6){ cost += b - a; n++; if(n === 6 && !dropped && cost / 6 > 40){ dropped = true; size(Math.max(640, Math.round(cv.width * 0.7))); } }
      requestAnimationFrame(frame);
    }
    function stop(){ if(stopped) return; stopped = true; try{ g.clearRect(0, 0, cv.width, cv.height); cv.width = 1; cv.height = 1; }catch(e){} if(cv.parentNode) cv.parentNode.removeChild(cv); }
    requestAnimationFrame(frame);
    return { stop:stop, dur:rec.dur };
  }catch(e){ try{ console.warn('[全螢幕爆發特效]', e); }catch(_){} return null; }
};
})();

/* ════════ ★ v5.897.0 召喚物出場(老師 12-27「召喚技能要有出現召喚物，跟迷宮一樣」)════════
   圖＝迷宮同一套 Codex 手繪四方向走路圖(muzha-test/img/summons/sum_*_walk.webp，4 欄走路 × 4 列 前/後/左/右)。
   ①在場的召喚物(看英雄身上原本的欄位,不新增任何戰鬥狀態)：站在主人卡片肖像下緣兩側,原地走動;剛召喚時先在卡片中央放大登場再走到定位;
     血量變少會抖一下;離場淡出。電腦對手、連線同步過來的英雄一樣會顯示。
   ②一次性的召喚技能／爆發：LXPS_SUM.cast(招式名, 施放者, 目標)；③在場召喚物出手：LXPS_SUM.act(主人, 召喚物, 目標)。
   只負責畫面,不算傷害、不影響節奏;讀不到圖就什麼都不顯示。動畫關閉時只留靜止的在場召喚物。 */
(function(){
'use strict';
var ROOT = 'muzha-test/img/summons/sum_', VER = '?v=1225', SUM = window.LXPS_SUM = {};
var IM = {}, ST = {}, L = null;
function ready(id){ var o = IM[id]; if(!o){ o = IM[id] = { ok:false }; var im = new Image(); im.onload = function(){ o.ok = true; }; im.onerror = function(){ o.bad = true; }; im.src = ROOT + id + '_walk.webp' + VER; } return o.ok; }
function fxOn(){ try{ return !!(window.LXPS_FX && LXPS_FX.on && LXPS_FX.on()); }catch(e){ return true; } }
function css(){
  if(document.getElementById('lxsum-css')) return;
  var s = document.createElement('style'); s.id = 'lxsum-css';
  s.textContent = '#lxsum{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;z-index:20}'
    + '.lxsum{position:absolute;pointer-events:none;background-size:400% 400%;background-repeat:no-repeat;will-change:transform}'
    + '.lxsum-w{animation:lxsumW .8s steps(4) infinite}.lxsum-f{animation-duration:.42s}'
    + '@keyframes lxsumW{from{background-position-x:0}to{background-position-x:133.333%}}'
    + '.lxsum-self .tob-wk{position:absolute;left:0;bottom:0;width:100%;height:100%;background-repeat:no-repeat;pointer-events:none;opacity:.85;filter:saturate(.8) brightness(1.18) drop-shadow(0 0 5px #bfe8ff)}.lxsum-self .tob-wk-s{background-size:400% 300%}.lxsum-self .tob-wk-go{animation:lxTobWalk .72s steps(4) infinite}.lxsum-self .tob-wk-c{background-size:contain;background-position:center bottom}.lxsum-self .tob-wk-p{border-radius:50%;background-size:cover;background-position:center 18%}';
  document.head.appendChild(s);
}
function layer(){ var f = document.getElementById('field'); if(!f) return null; if(L && L.parentNode === f) return L; css(); L = document.createElement('div'); L.id = 'lxsum'; f.appendChild(L); ST = {}; return L; }
function card(h){ return (h && h.side !== undefined) ? document.getElementById('card-' + h.side + '-' + h.pos) : null; }
/* 卡片肖像框(#field 內的座標) */
function box(h){
  var f = document.getElementById('field'), c = card(h); if(!f || !c) return null;
  var e = c.querySelector('.card-illus-space') || c, RB = window._lxpsRect || function(x){ return x.getBoundingClientRect(); };
  var a = RB(f), b = e.getBoundingClientRect(); if(!(b.width > 0) || !(a.width > 0)) return null;
  var k = a.width / (f.offsetWidth || a.width);
  return { x:(b.left - a.left) / k, y:(b.top - a.top) / k, w:b.width / k, h:b.height / k };
}
function mk(id, S, row, h){
  var e = document.createElement('div'); e.style.width = e.style.height = S + 'px';
  if(id === '@self'){
    e.className = 'lxsum lxsum-self';
    var t = ''; try{ t = (h && window._lxTobWalk) ? window._lxTobWalk(h, fxOn()) : ''; }catch(x){}
    if(!t) return null; e.innerHTML = t;
  } else {
    if(!ready(id)) return null;
    e.className = 'lxsum' + (fxOn() ? ' lxsum-w' : '');
    e.style.backgroundImage = 'url("' + ROOT + id + '_walk.webp' + VER + '")'; face(e, row || 0);
  }
  return e;
}
function face(e, r){ e.style.backgroundPositionY = (r * 100 / 3) + '%'; }
function dirRow(dx, dy){ return Math.abs(dx) > Math.abs(dy) * 1.2 ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0); }

/* ── ① 在場 ── */
var EL = { fire:'fire_fairy', ice:'ice_fairy', thunder:'thunder_fairy' };
function held(h){
  var o = [], q, i, L2;
  if(!h || !(h.curHp > 0)) return o;
  if(h._dragonActive && (h._dragonHp || 0) > 0) o.push({ k:'dragon', id:h._dragonSupreme ? 'supreme_sky_dragon' : 'sky_dragon', hp:h._dragonHp, z:1.35 });
  if(h._moonActive && (h._moonHp || 0) > 0) o.push({ k:'moon', id:'moon_guard', hp:h._moonHp, z:1.1 });
  if((q = h._shikigamiZhuque) && q.hp > 0) o.push({ k:'zq', id:'zhuque', hp:q.hp });
  if((q = h._shikigamiQinglong) && q.hp > 0) o.push({ k:'ql', id:'qinglong', hp:q.hp });
  if((q = h._shikigamiXuanwuBaihu) && q.hp > 0){ o.push({ k:'xw', id:'xuanwu', hp:q.hp }); o.push({ k:'bh', id:'baihu', hp:q.hp }); }
  if(Array.isArray(h._catSprites)) for(i = 0; i < h._catSprites.length; i++){ q = h._catSprites[i]; if(q && q.hp > 0 && EL[q.el]) o.push({ k:'cat_' + q.el, id:EL[q.el], hp:q.hp }); }
  try{ L2 = window._CN2X && window._CN2X.state ? window._CN2X.state.clones(h) : []; for(i = 0; i < L2.length && i < 4; i++) o.push({ k:'cl' + i, id:h._cn2x && h._cn2x.clone && h._cn2x.clone.shadow ? 'shadow_clone' : (h.name === '史萊姆人' ? 'slime_clone' : '@self'), hp:L2[i].hp, z:L2[i].small ? .72 : 1.1 }); }catch(e){}
  try{ L2 = (h._n4 && h._n4.clones) || 0; for(i = 0; i < L2 && i < 4; i++) o.push({ k:'n4' + i, id:'@self', hp:1, z:1.25 }); }catch(e){}
  try{ if(h._cstWkMk && Array.isArray(h._cstWkMk.L) && (h.buffs || []).concat(h.status || []).some(function(b){ return b && b.type === '_cstWkMonkey'; })) for(i = 0; i < h._cstWkMk.L.length && i < 2; i++) o.push({ k:'wk' + i, id:'@self', hp:1, z:1.15 }); }catch(e){}
  try{ if(h._cstWfSp && Array.isArray(h._cstWfSp.L)) for(i = 0; i < h._cstWfSp.L.length && i < 2; i++) o.push({ k:'wf' + i, id:'water_drop', hp:1, z:.85 }); }catch(e){}
  return o.slice(0, 5);
}
/* 站位：肖像下緣左右兩側,中間留給英雄,最高不超過肖像的一半(不擋臉) */
var SLOT = { 1:[.84], 2:[.16, .84], 3:[.14, .86, .62], 4:[.13, .87, .37, .63], 5:[.11, .89, .31, .69, .5] };
function put(o, x, y, S){ o.x = x; o.y = y; o.S = S; o.el.style.left = (x - S / 2) + 'px'; o.el.style.top = (y - S * .94) + 'px'; }
function anim(e, kf, ms, ease){ try{ return e.animate(kf, { duration:ms, easing:ease || 'ease-out' }); }catch(x){ return null; } }
function fade(o){ var e = o.el; if(!e) return; if(o.busy > Date.now()){ var w = o.busy - Date.now(); o.busy = 0; setTimeout(fade, w, o); return; } var a = fxOn() ? anim(e, [{ opacity:1, transform:'none' }, { opacity:0, transform:'translateY(-14px) scale(.7)' }], 360) : null; var rm = function(){ if(e.parentNode) e.parentNode.removeChild(e); }; if(a){ a.onfinish = rm; setTimeout(rm, 700); } else rm(); }
function enter(o, b){   /* 剛召喚：先在卡片正中央放大登場,再縮小走到定位 */
  if(!fxOn()) return;
  var K = Math.min(2.3, b.w * .92 / o.S), dx = b.x + b.w / 2 - o.x, dy = b.y + b.h * .92 - o.y;
  o.el.style.transformOrigin = '50% 94%'; o.busy = Date.now() + 1500; o.el.style.zIndex = 3;
  anim(o.el, [{ opacity:0, transform:'translate(' + dx + 'px,' + (dy + 20) + 'px) scale(' + K * .4 + ')', offset:0 }, { opacity:1, transform:'translate(' + dx + 'px,' + dy + 'px) scale(' + K * 1.08 + ')', offset:.2 }, { opacity:1, transform:'translate(' + dx + 'px,' + dy + 'px) scale(' + K + ')', offset:.68 }, { opacity:1, transform:'none', offset:1 }], 1450, 'ease-in-out');
  setTimeout(function(){ o.el.style.zIndex = ''; }, 1460);
  try{ if(LXPS_FX.pointFx){ var c = cardOf(o.h); if(c) LXPS_FX.pointFx('hit/R_ring', c.x, c.y, c.w * 1.1, { ms:700, light:true }); } }catch(e){}
}
function cardOf(h){ try{ return cardRect(h); }catch(e){ return null; } }
function tick(){
  var a; try{ a = (typeof G !== 'undefined' && G) ? (G.p1 || []).concat(G.p2 || []) : []; }catch(e){ a = []; }
  var seen = {}, any = false, i, j;
  for(i = 0; i < a.length; i++){
    var h = a[i]; if(!h) continue;
    var hs = held(h); if(!hs.length) continue;
    var b = null, base = h.side + '-' + h.pos + '|' + h.name + '|', xs = SLOT[hs.length] || SLOT[5];
    for(j = 0; j < hs.length; j++){
      var s = hs[j], key = base + s.k, o = ST[key];
      if(o && o.id !== s.id){ fade(o); delete ST[key]; o = null; }
      if(!b){ if(!layer()) return; b = box(h); if(!b) break; }
      var S = Math.min(b.w * (hs.length > 3 ? .29 : hs.length > 2 ? .31 : .38) * (s.z || 1), b.h * .56), x = b.x + b.w * xs[j], y = b.y + b.h + 2;
      x = Math.max(b.x + S * .36, Math.min(b.x + b.w - S * .36, x));
      if(!o){
        var el = mk(s.id, S, 0, h); seen[key] = 1; any = true; if(!el) continue;
        o = ST[key] = { el:el, id:s.id, hp:s.hp, h:h }; put(o, x, y, S);
        L.appendChild(el); if(!SUM._quiet) enter(o, b);
      }
      seen[key] = 1; any = true; o.h = h;
      if(Math.abs(o.x - x) > 1 || Math.abs(o.y - y) > 1 || Math.abs(o.S - S) > 1){ o.el.style.width = o.el.style.height = S + 'px'; put(o, x, y, S); }
      if(s.hp < o.hp && fxOn() && !(o.busy > Date.now())) anim(o.el, [{ transform:'none' }, { transform:'translateX(-7px)' }, { transform:'translateX(7px)' }, { transform:'translateX(-4px)' }, { transform:'none' }], 320);
      o.hp = s.hp;
    }
  }
  for(var k in ST) if(!seen[k]){ fade(ST[k]); delete ST[k]; }
  clearTimeout(tick._t); tick._t = setTimeout(tick, any ? 220 : 500);
}
tick._t = setTimeout(tick, 1500);
SUM.tick = tick; SUM.held = held; SUM.state = function(){ return ST; };

/* ── ③ 在場召喚物出手：從站位衝向目標再回來(目標是隊友＝飛過去照顧) ── */
SUM.act = function(h, id, ts){
  try{
    if(!fxOn() || !h) return; ts = [].concat(ts || []).filter(Boolean); if(!ts.length) return;
    var base = h.side + '-' + h.pos + '|' + h.name + '|', o = null;
    for(var k in ST) if(k.indexOf(base) === 0 && (ST[k].id === id || (id === '*' && !(ST[k].busy > Date.now())))){ o = ST[k]; break; }
    if(!o || o.busy > Date.now()){ if(id !== '*') one(id, h, ts[0], {}); return; }
    var b = box(ts[0]); if(!b) return;
    var dx = b.x + b.w / 2 - o.x, dy = b.y + b.h * .95 - o.y, e = o.el;
    o.busy = Date.now() + 820; if(id !== '@self') face(e, dirRow(dx, dy)); e.classList.add('lxsum-f'); e.style.zIndex = 3; e.style.transformOrigin = '50% 94%';
    anim(e, [{ transform:'none', offset:0 }, { transform:'translate(' + dx * .97 + 'px,' + dy * .97 + 'px) scale(1.5)', offset:.42 }, { transform:'translate(' + dx + 'px,' + dy + 'px) scale(1.7)', offset:.55 }, { transform:'none', offset:1 }], 800, 'ease-in-out');
    setTimeout(function(){ face(e, 0); e.classList.remove('lxsum-f'); e.style.zIndex = ''; }, 810);
  }catch(x){}
};

/* ── ② 一次性召喚 ── */
var live = 0;
/* 一隻召喚物：在施放者身前冒出來 → 衝到目標身上 → 淡出。o.wide=整排橫掃 o.k=大小(卡寬倍) o.at=直接出現在目標身上 */
function one(id, a, t, o){
  if(live > 11 || !layer()) return; o = o || {};
  var A = box(a), B = t ? box(t) : null; if(!A && !B) return; if(!A) A = B; if(!B) B = A;
  var S = Math.min(300, A.w * (o.k || .62)), e = mk(id, S, 0, a); if(!e) return;
  var x0, y0, x1, y1;
  if(o.wide){ var R = side(t.side, S); if(!R) return; x0 = o.rev ? R.r : R.l; x1 = o.rev ? R.l : R.r; y0 = y1 = R.y + (o.dy || 0); }
  else if(o.at){ x0 = x1 = B.x + B.w * (o.fx == null ? .5 : o.fx); y0 = y1 = B.y + B.h; }
  else { x0 = A.x + A.w * (o.fx == null ? .5 : o.fx); y0 = A.y + A.h; x1 = B.x + B.w / 2; y1 = B.y + B.h * .97; if(A === B) y1 = y0; }
  var dx = x1 - x0, dy = y1 - y0, T = o.ms || 1150;
  e.style.left = (x0 - S / 2) + 'px'; e.style.top = (y0 - S * .94) + 'px'; e.style.zIndex = 5; e.style.transformOrigin = '50% 94%'; e.classList.add('lxsum-f');
  if(id !== '@self') face(e, (dx || dy) ? dirRow(dx, dy) : 0);
  L.appendChild(e); live++;
  var kf = o.wide
    ? [{ opacity:0, transform:'translate(0,0) scale(.8)' }, { opacity:1, transform:'translate(' + dx * .12 + 'px,-10px) scale(1)', offset:.14 }, { opacity:1, transform:'translate(' + dx * .5 + 'px,12px) scale(1.12)', offset:.5 }, { opacity:1, transform:'translate(' + dx * .88 + 'px,-10px) scale(1)', offset:.86 }, { opacity:0, transform:'translate(' + dx + 'px,0) scale(.8)' }]
    : o.at || !(dx || dy)
    ? [{ opacity:0, transform:'translateY(26px) scale(.3)' }, { opacity:1, transform:'translateY(-12px) scale(1.12)', offset:.22 }, { opacity:1, transform:'none', offset:.34 }, { opacity:1, transform:'translateY(-8px)', offset:.55 }, { opacity:1, transform:'none', offset:.78 }, { opacity:0, transform:'translateY(-26px) scale(.85)' }]
    : [{ opacity:0, transform:'translateY(18px) scale(.3)' }, { opacity:1, transform:'translateY(-8px) scale(1.1)', offset:.2 }, { opacity:1, transform:'none', offset:.36 }, { opacity:1, transform:'translate(' + dx + 'px,' + dy + 'px) scale(1.22)', offset:.66 }, { opacity:1, transform:'translate(' + dx * .97 + 'px,' + (dy * .97 - 8) + 'px) scale(1.05)', offset:.8 }, { opacity:0, transform:'translate(' + dx * .95 + 'px,' + dy * .95 + 'px) scale(.8)' }];
  var an = anim(e, kf, T, o.wide ? 'linear' : 'ease-in-out'), done = false, end = function(){ if(done) return; done = true; live--; if(e.parentNode) e.parentNode.removeChild(e); };
  if(an) an.onfinish = end; setTimeout(end, T + 300);
}
function side(sd, S){ var l = 1e9, r = -1e9, y = 0, i, b; for(i = 0; i < 6; i++){ b = box({ side:sd, pos:i }); if(!b) continue; l = Math.min(l, b.x); r = Math.max(r, b.x + b.w); y = b.y + b.h; } if(r < l) return null; return { l:l - S * .3, r:r + S * .3, y:y }; }
function alive(sd){ try{ return (G[sd] || []).filter(function(x){ return x && x.curHp > 0; }); }catch(e){ return []; } }
function low(L2){ return L2.slice().sort(function(p, q){ return p.curHp / p.hp - q.curHp / q.hp; })[0]; }
function seq(n, gap, f){ for(var i = 0; i < n; i++) setTimeout(f, i * gap, i); }
var pick = function(E, i){ return E[i % E.length]; };
var CAST = {
  '召喚蝙蝠群':function(a, E){ seq(5, 170, function(i){ one('bats', a, pick(E, i), { k:.6, fx:.2 + (i * .3) % .7 }); }); },
  '蛟龍出海':function(a, E){ seq(2, 480, function(i){ one('water_dragon', a, E[0], { wide:1, rev:i, k:1.25, ms:1300 }); }); },
  '水精靈合奏':function(a, E, A){ var t = low(A) || a; one('water_fairy', a, t, { fx:.2, k:.55 }); setTimeout(one, 220, 'water_fairy', a, pick(E, 0), { fx:.8, k:.55 }); setTimeout(one, 440, 'water_fairy', a, t, { fx:.5, k:.55 }); },
  '水之眷顧':function(a, E, A, T){ one('water_drop', a, T[0] || a, { k:.5 }); },
  '動物召喚':function(a, E){ one('dog', a, low(E), { k:.7 }); },
  '動物大軍':function(a, E, A){ A.forEach(function(h, i){ setTimeout(one, i * 140, i % 2 ? 'lion' : 'dog', a, h, { at:1, k:.75, ms:1600 }); }); },
  '女僕們的整潔活動':function(a, E, A){ A.forEach(function(h, i){ setTimeout(one, i * 140, 'maid', a, h, { at:1, k:.75, ms:1500 }); }); },
  '龍神分身術':function(a, E, A){ A.forEach(function(h, i){ setTimeout(one, i * 140, 'fire_dragonling', a, h, { at:1, k:.8, ms:1500 }); }); },
  '亡靈怨念一擊':function(a, E){ seq(Math.min(6, Math.max(3, E.length)), 150, function(i){ one('wraith', a, pick(E, i), { k:.7, fx:.2 + (i * .3) % .7 }); }); },
  '召喚上古四凶獸':function(a, E){ ['taotie', 'taowu', 'hundun', 'qiongqi'].forEach(function(id, i){ setTimeout(one, i * 230, id, a, pick(E, i), { k:1, ms:1400, fx:.15 + i * .23 }); }); },
  '萬流歸宗·神龍降臨':function(a, E){ one('water_king', a, E[Math.floor(E.length / 2)] || E[0], { at:1, k:1.6, ms:2000 }); },
  '上級元素精靈‧引爆':function(a, E){ var s = held(a).filter(function(x){ return /_fairy$/.test(x.id); }); s.forEach(function(x, i){ setTimeout(one, i * 160, x.id, a, pick(E, i), { k:.95, ms:1300, fx:.2 + i * .3 }); }); },
  '雷精靈風暴':function(a, E){ SUM.act(a, 'thunder_fairy', E[0]); },
  '冰精靈守護':function(a, E, A){ SUM.act(a, 'ice_fairy', low(A) || a); }
};
SUM.names = CAST;
SUM.pop = function(id, t){ if(fxOn()) one(id, t, t, { at:1, k:.7, ms:1200 }); };   /* 在某人身前冒出來一下(小鬼擋刀) */
var _last = {};
SUM.cast = function(name, a, ts){
  try{
    var f = CAST[name]; if(!f || !a || !fxOn()) return;
    var now = Date.now(), k = name + a.side + a.pos; if(_last[k] && now - _last[k] < 700) return; _last[k] = now;
    var E = alive(a.side === 'p1' ? 'p2' : 'p1'), T = [].concat(ts || []).filter(Boolean), te = T.filter(function(x){ return x.side !== a.side; });
    if(!E.length && !te.length) return; f(a, te.length ? te : E, alive(a.side), T);
  }catch(e){}
};
/* 有誰上場就先把他的召喚物圖抓好 */
var PRE = { '喚龍使‧蜜鶴林':['sky_dragon', 'supreme_sky_dragon'], '月讀大神':['moon_guard'], '陰陽師':['zhuque', 'qinglong', 'xuanwu', 'baihu'], '貓人族長':['fire_fairy', 'ice_fairy', 'thunder_fairy'], '史萊姆人':['slime_clone'], '水狐':['water_fairy', 'water_drop', 'water_dragon', 'water_king'], '吸血鬼':['bats'], '動物學家':['dog', 'lion'], '米鈴':['maid'], '死靈法師':['wraith'], '窮奇':['taotie', 'taowu', 'hundun', 'qiongqi'] };
setInterval(function(){ try{ if(typeof G === 'undefined' || !G) return; (G.p1 || []).concat(G.p2 || []).forEach(function(h){ if(!h || h._sumPre) return; Object.defineProperty(h, '_sumPre', { value:1, enumerable:false }); (PRE[h.name] || []).forEach(ready); if(h.name === '超鬼神王') ready('imp'); if([h.s1, h.s2].some(function(s){ return s && s.n === '龍神分身術'; })) ready('fire_dragonling'); if(h.name.indexOf('鎖') >= 0 || (window._CN2X && h._cn2x && h._cn2x.clone && h._cn2x.clone.shadow)) ready('shadow_clone'); }); }catch(e){} }, 2000);
})();
