/* ★ 聖誕活動專屬關卡「聖誕老人消失的世界」(老師 2026-12-24)
   入口:冒險畫面「開始整隊」下方 #fxs-enter-btn(季外、總開關沒開 ⇒ 不出現;GM 隨時可試玩)。
   一關流程:劇情 → 願望偵探(3 位孩子,每關一種變化) → 劇情 → 精靈戰鬥(借主線實戰 window._msExt) → 和好劇情 → 獎勵。
   開關:window._lxpsFest(節慶活動引擎)cfg('xmas').stage = { on, openAll, st:{1:'auto'|'on'|'off',…} };引擎不存在 ⇒ 當活動沒開。
   進度:players/{uid}.festStage.<季號>(_fbFestStageRead/_fbFestStageWrite);訪客只留在這台的 localStorage。
   發獎:先存檔確認 → 雲端登記(festSt_<季號>_s<關>／festStAll_<季號>／每日 festStRe) → _lxpsFest.grant → 再存檔。只認登入 uid。
   GM 試玩:不寫進度、不登記、不發獎、題目不計入獎章(q._noRec)。 */
(function(){
  'use strict';
  var W = window, FEST = 'xmas', SRC = '聖誕活動關卡', DAY = 86400000;
  if(W._fxs) return;

  /* ═════════ 一、禮物庫(順序＝fest/xmas/gifts.webp 的格子,不可換) ═════════
     特徵:e用電 d手作 o戶外 w怕潮 f怕摔 p放口袋 s有聲音 W木頭 c布或毛線 g金屬 P紙 b穿戴 l學習創作 x動身體 t吃喝 n天黑用 k輪子 m一起玩 */
  var GIFTS = [
    ['train','木頭小火車','dwWk','我想讓它載著小石頭，在房間裡環遊世界。'],
    ['puzzle','星空拼圖','dwP','我想和家人一片一片，把星空拼回來。'],
    ['scarf','毛線圍巾','dcb','等公車的時候好冷，圍上它就不怕風了。'],
    ['bear','泰迪熊','dc','晚上睡覺前，我想有個朋友聽我說悄悄話。'],
    ['scope','天文望遠鏡','foln','我想看清楚月亮上的坑洞。'],
    ['book','繪本故事書','wPl','我想每天晚上讀一頁給弟弟妹妹聽。'],
    ['pencils','彩色鉛筆','Wl','我想把今天看到的顏色都畫下來。'],
    ['ball','足球','oxm','下課的時候，我想找大家一起踢球。'],
    ['rope','跳繩','ox','我想每天練習，直到能連跳一百下。'],
    ['harmonica','口琴','gpsl','放在口袋裡，走到哪裡都能吹一首歌。'],
    ['guitar','木吉他','Wwfsl','我想彈一首歌，謝謝照顧我的人。'],
    ['musicbox','音樂盒','Wwfs','轉一轉就會唱歌，好像有人陪著我。'],
    ['mug','陶土馬克杯','dft','我想用它泡熱可可，慢慢喝完。'],
    ['globe','雪花水晶球','f','搖一搖就下雪，我想把冬天放在桌上。'],
    ['board','桌遊棋盤','Pwm','下雨天，全家可以圍在一起玩。'],
    ['blocks','彩色積木','Wlm','我想蓋一座大家都住得下的城堡。'],
    ['kite','風箏','dowPx','我想讓它替我看看高高的雲。'],
    ['bike','腳踏車','ogxk','我想自己騎車去看奶奶。'],
    ['compass','指南針','ogpl','去爬山的時候，我想幫大家找方向。'],
    ['torch','手電筒','epn','停電的時候，我可以照亮大家的路。'],
    ['rccar','遙控車','ewk','我想幫它設計一條彎彎的賽道。'],
    ['keyboard','電子琴','ewsl','我想練好一首曲子，在班上表演。'],
    ['camera','相機','ewfl','我想把重要的人都拍下來，永遠記得。'],
    ['ginger','薑餅屋','dwft','我想和朋友一人分一塊屋頂。'],
    ['choco','巧克力禮盒','dwt','我想分給班上每一位同學。'],
    ['candle','手作蠟燭','dfn','停電的晚上，全家可以圍著它說故事。'],
    ['plant','小盆栽種植組','l','我想看著小種子一天一天長大。'],
    ['raincoat','雨衣','ob','穿上它，下雨天也能去踩水窪。'],
    ['skates','溜冰鞋','ogbx','湖面結冰了，我想和姊姊一起溜冰。'],
    ['gloves','毛線手套','dcpb','堆雪人的時候，手就不會凍僵了。'],
    ['copter','竹蜻蜓','dop','輕輕一搓就飛上天，我想和爺爺比賽。'],
    ['lamp','小夜燈','ewfn','有它亮著，半夜起床就不怕黑了。'],
    ['puppet','手偶','dcm','我想演一齣戲，逗大家笑。'],
    ['magnifier','放大鏡','fpl','我想看看螞蟻搬家的時候在忙什麼。'],
    ['bottle','環保水壺','gt','帶著它，就不用再買瓶裝水了。'],
    ['diary','手帳日記本','dwPl','我想把謝謝和開心的事都寫下來。']
  ].map(function(r, i){ return { i:i, id:r[0], n:r[1], a:r[2], why:r[3] }; });
  function gift(id){ for(var i = 0; i < GIFTS.length; i++) if(GIFTS[i].id === id) return GIFTS[i]; return null; }
  function has(g, k){ return g.a.indexOf(k) >= 0; }

  /* 特徵:q 問題、s 線索短句、y/n 孩子回答(是/不是)、ry/rn 房間線索(可靠) */
  var ATTR = {
    e:{ q:'它要用電嗎？', s:'要用電', y:'它要插電或裝電池才會動。', n:'它不用電，省電又環保。', ry:'書桌上放著一盒充電電池。', rn:'房間的插座都蓋起來了，用不到電。' },
    d:{ q:'可以自己動手做嗎？', s:'自己做得出來', y:'只要有材料，在家就能親手做。', n:'這個很難自己做，要請工廠或師傅做。', ry:'牆上貼著一張「手作計畫表」。', rn:'抽屜裡夾著一張店家的介紹單。' },
    o:{ q:'主要在戶外用嗎？', s:'在戶外用', y:'帶到外面用最棒了。', n:'我大多會在屋子裡用它。', ry:'門口擺好了外出的鞋子。', rn:'窗邊鋪了一塊軟軟的地毯，是在屋裡用的。' },
    w:{ q:'它怕水、怕潮濕嗎？', s:'怕潮濕', y:'千萬不能碰到水，要放在乾乾的地方。', n:'沾到一點水沒關係，擦乾就好。', ry:'櫃子裡放了一包乾燥劑。', rn:'洗手台旁邊留了一個位置給它，不怕潮。' },
    f:{ q:'它很怕摔嗎？', s:'怕摔', y:'要輕輕拿、輕輕放，摔到會壞掉。', n:'不小心掉到地上也不容易壞。', ry:'層架上墊了一塊厚厚的軟布。', rn:'地上有個大籃子，丟進去也沒關係。' },
    p:{ q:'放得進口袋嗎？', s:'放得進口袋', y:'小小的，放口袋剛剛好。', n:'口袋太小了，裝不下它。', ry:'外套口袋特別縫大了一點。', rn:'房間清出了一塊不小的位置。' },
    s:{ q:'它會發出聲音嗎？', s:'會發出聲音', y:'會喔，聲音很好聽。', n:'它安安靜靜的。', ry:'牆上貼著一張「晚上九點後請小聲」。', rn:'桌上寫著「我喜歡安靜的東西」。' },
    W:{ q:'主要是木頭做的嗎？', s:'主要是木頭', y:'摸得到木頭的紋路。', n:'它主要不是木頭做的。', ry:'筆記本上寫著「木頭的味道真好聞」。', rn:'清單上的「木頭」被畫掉了。' },
    c:{ q:'是布或毛線做的嗎？', s:'布或毛線做的', y:'摸起來軟軟的，很溫暖。', n:'它不是布，也不是毛線。', ry:'椅子上掛著一小塊軟布樣本。', rn:'針線盒收在櫃子最上面，用不到。' },
    g:{ q:'主要是金屬做的嗎？', s:'主要是金屬', y:'有亮亮、涼涼的金屬。', n:'它主要不是金屬做的。', ry:'桌上有一塊擦金屬用的布。', rn:'磁鐵靠近清單上的圖，一點也吸不住：不是金屬。' },
    P:{ q:'主要是紙做的嗎？', s:'主要是紙', y:'主要是用紙做的，要小心別撕破。', n:'它主要不是紙做的。', ry:'桌上留著一小片厚紙的邊邊。', rn:'紙張回收箱貼著「跟這次的禮物無關」。' },
    b:{ q:'是穿戴在身上的嗎？', s:'穿戴在身上', y:'要穿上或戴上才有用。', n:'它不是拿來穿戴的。', ry:'鏡子前面貼著身高和手腳的尺寸。', rn:'衣櫃上寫著「衣服夠穿了，謝謝」。' },
    l:{ q:'可以拿來學習或創作嗎？', s:'可以學習或創作', y:'用它可以學到新東西，或做出作品。', n:'它主要不是拿來學習的。', ry:'牆上貼滿了作品和觀察紀錄。', rn:'月曆上寫著「放假要好好休息」。' },
    x:{ q:'用的時候身體會動嗎？', s:'會動到身體', y:'會動來動去，流好多汗。', n:'不用跑跑跳跳。', ry:'門後掛著運動毛巾。', rn:'桌邊放了一張舒服的椅子，坐著就能用。' },
    t:{ q:'和吃的、喝的有關嗎？', s:'和吃喝有關', y:'嘿嘿，和吃的、喝的有關係。', n:'和吃的、喝的沒關係。', ry:'餐桌旁邊畫了一顆愛心。', rn:'紙條上寫著「不是吃的，也不是喝的」。' },
    n:{ q:'天黑的時候特別有用嗎？', s:'天黑時有用', y:'天越黑，它越有用。', n:'白天、晚上都一樣用。', ry:'床頭畫著月亮和星星。', rn:'窗簾總是拉開的，白天用就很好。' },
    k:{ q:'它有輪子嗎？', s:'有輪子', y:'有，輪子會轉呀轉。', n:'它沒有輪子。', ry:'地板上用膠帶貼了一條小路。', rn:'地板上寫著「這裡不能滾東西」。' },
    m:{ q:'適合和別人一起玩嗎？', s:'適合一起玩', y:'人多一起玩最有趣。', n:'自己一個人用也剛剛好。', ry:'門上掛著「歡迎來我家玩」的牌子。', rn:'角落有一張只坐得下一個人的小椅子。' }
  };
  var AKEYS = Object.keys(ATTR);

  /* ═════════ 二、孩子(順序＝kids.webp 由左到右 5 關、由上到下 3 位) ═════════ */
  var KIDS = [
    [['小芸',1,'（小聲）嗯……','（輕輕搖頭）不是……','你們……怎麼知道我想要什麼？'], ['阿樂',0,'答對囉！','哈哈，不是不是！','太神了吧！你們會讀心術嗎？'], ['安安',1,'沒錯，因為','我想過了，不是喔。','推理得很有條理，我給你們一百分！']],
    [['悠真',0,'……對。','……不太對。','謝謝，我會慢慢把它做好。'], ['小雪',1,'嘻嘻，對呀！','不是啦！','我已經幫它取好名字了！'], ['陸斗',0,'對，就是這樣。','不對，再想想。','可以啊，你們很厲害嘛。']],
    [['亞辛',0,'是的，','不是，','修一修就能用，不用買新的，太好了！'], ['萊拉',1,'好問題！答案是「是」。','記者筆記：答案是「不是」。','這個故事，我要說給全班聽！'], ['奧馬爾',0,'對！對！','不對！不對！','哇！我也要學怎麼把它裝回去！']],
    [['艾瑪',1,'是的，我查過清單了。','不是喔，清單上沒有這一項。','我會幫它留一個整齊的位置。'], ['盧卡斯',0,'嗯嗯！','嗯……不是耶。','太好了，我可以和大家一起分享！'], ['諾亞',0,'你抓到重點了。','差一點點，不是。','漂亮的推理。這局算你們贏。']],
    [['艾諾',1,'是。','不是。','……謝謝你們，聽見了我的願望。'], ['埃利亞斯',0,'嗯……是。','咦……不是。','今天的星星一定特別亮。'], ['莉維',1,'是～','不是～','我要唱一首歌謝謝你們！']]
  ];
  var STAGES = [
    { t:'平溪小鎮', c:'台灣', mode:'願望偵探', tip:'問問題、翻掉不可能的禮物，找出孩子的心願。', elf:'貪心精靈', at:[17, 68], bg:'fest/xmas/st1.webp', fb:'九份老街.webp',
      rw:[['coins',1500],['summon_crystal',3]] },
    { t:'北海道雪鄉', c:'日本', mode:'禮物工坊', tip:'猜出心願後，挑對材料、排好步驟，親手把禮物做出來。', elf:'浪費精靈', at:[21, 29], bg:'fest/xmas/st2.webp', fb:'日本關卡首頁背景.webp',
      rw:[['skill_upgrade_book',3],['summon_crystal',3]] },
    { t:'尼羅河畔', c:'埃及', mode:'修一修', tip:'孩子想要修好舊玩具。找出壞掉的地方，選對修理的方法。', elf:'亂拆精靈', at:[50, 48], bg:'fest/xmas/st3.webp', fb:'埃及冒險第一關 沙漠.webp',
      rw:[['hero_exp_book_premium',2],['summon_crystal',3]] },
    { t:'聖誕市集', c:'德國', mode:'包裝大師', tip:'把禮物穩穩放進雪橇箱：怕壓的放上面，怕潮的離雪遠一點。', elf:'抱怨精靈', at:[80, 68], bg:'fest/xmas/st4.webp', fb:'選隊友背景.webp',
      rw:[['treasure_exp_scroll',5],['summon_crystal',3]] },
    { t:'聖誕老人村', c:'芬蘭', mode:'誰說了實話', tip:'三位小精靈幫忙傳話，可是有一位總是說反話。先找出他是誰！', elf:'遺忘精靈王', at:[81, 30], bg:'fest/xmas/st5.webp', fb:'召喚星空(精美版).webp',
      rw:[['burst_upgrade_fruit',1],['summon_crystal',5],['coins',3000]] }
  ];
  var ITEM_NAME = { coins:'知識幣', summon_crystal:'召喚水晶', skill_upgrade_book:'技能升級書', hero_exp_book_premium:'豪華典藏經驗書', treasure_exp_scroll:'至寶經驗卷軸', burst_upgrade_fruit:'超越極限果實', summon_ticket_xmas_courier:'SSR 聖誕快遞員召喚卷' };
  var ITEM_IMG = { coins:'minigame/img/coinrush_coin_gold.webp' };
  var RE_RW = [['coins', 2000]], HARD_RW = [['coins', 30000]], HARD_UP = [['coins', 20000]], HARD_UP_T = Date.parse('2026-12-25T09:40:00+08:00');       // 重玩每天前 3 次(五關合計)／挑戰難度每關每季一次
  var ALL_ITEM = [['summon_ticket_xmas_courier', 1]];
  var LETTER = ['願望，不一定是最貴的那一個，', '而是有人願意花時間做的那一個。', '壞掉的東西，也一直在等，', '等有人把它好好抱起來。', '沿著極光往北走，來遺忘之島找我。——爺爺'];

  /* ═════════ 三、五種變化的資料 ═════════ */
  // 禮物工坊:m=要用的 3 樣材料、x=不可以混進干擾的材料、s=步驟(正確順序)
  var CRAFT = {
    train:{ m:['木塊','圓木輪','細木棒'], s:['畫好車身和輪子的形狀','請大人幫忙鋸下木塊','用砂紙把邊角磨圓','裝上輪軸和輪子'] },
    puzzle:{ m:['厚紙板','星空圖案紙','白膠'], s:['把圖案紙貼在厚紙板上','壓平，等白膠全乾','在背面畫出拼圖線','沿著線剪成一片一片'] },
    scarf:{ m:['毛線球','棒針','流蘇毛線'], s:['在棒針上起好第一排針','一排一排往上織','織到夠長後收針','兩端綁上流蘇'] },
    bear:{ m:['絨毛布','人造棉','鈕扣眼睛'], x:['碎花布'], s:['照紙型剪下絨毛布','把布縫起來，留一個小洞','從小洞塞進人造棉','縫好小洞，再縫上眼睛'] },
    mug:{ m:['陶土','清水','釉藥'], s:['把陶土揉勻，趕出空氣','捏出杯身，接上把手','陰乾後，送進窯裡燒','塗上釉藥，再燒一次'] },
    kite:{ m:['細竹條','薄棉紙','長線軸'], x:['竹片','細木棒'], s:['把竹條綁成十字骨架','貼上薄棉紙','黏上長長的尾巴','綁好線，到空曠處試飛'] },
    ginger:{ m:['麵粉','薑粉','糖霜'], s:['把麵粉和薑粉揉成麵團','擀平，切出牆和屋頂','請大人幫忙放進烤箱烤','放涼後，用糖霜黏起來'] },
    choco:{ m:['可可塊','模型','乾淨紙盒'], x:['蠟塊'], s:['把可可塊切小塊','隔著熱水慢慢融化','倒進模型，輕敲出氣泡','冷卻變硬，脫模裝盒'] },
    candle:{ m:['蠟塊','棉線燭芯','玻璃罐'], s:['把燭芯固定在罐子中間','請大人隔水把蠟融化','慢慢把蠟倒進罐子','完全變硬後，修短燭芯'] },
    gloves:{ m:['毛線球','短棒針','縫針'], x:['棒針'], s:['量一量手掌的大小','從手腕開始往上織','分開織出五根手指','收針，把線頭藏好'] },
    copter:{ m:['竹片','細竹柄','砂紙'], x:['細竹條','細木棒','圓木輪'], s:['把竹片削成薄薄的葉片','兩邊削出相反的斜面','在正中間鑽一個小洞','插上竹柄，轉轉看平不平衡'] },
    puppet:{ m:['碎花布','鈕扣','針線'], x:['縫針','絨毛布','鈕扣眼睛'], s:['照著手的大小畫紙型','剪下兩片一樣的布','沿著邊縫合，底下留開口','翻回正面，縫上五官'] },
    diary:{ m:['一疊白紙','布書皮','麻線'], s:['把白紙對摺成一疊','在摺線上打出小洞','用麻線把紙縫在一起','包上布書皮'] }
  };
  // 修一修:s=孩子說的狀況、p=檢查部位[名稱,看到什麼](第一個＝壞的,顯示時會打亂)、f=正確修法、w=不好的做法、t=學到什麼
  var REPAIR = {
    train:{ s:'小火車推起來歪歪的，還會嘎嘎叫。', p:[['車輪','有一個輪子的輪軸鬆掉了'],['車身','木頭好好的，沒有裂開'],['煙囪','黏得很牢'],['掛鉤','三節車廂都勾得住']], f:'重新固定輪軸，再上一點油', w:['把其他輪子也拔掉','整台丟掉，買新的'], t:'轉動的地方上一點油，就能減少摩擦。' },
    bear:{ s:'小熊的手垂下來了，看起來好累。', p:[['手臂縫線','縫線裂開，棉花跑出來了'],['眼睛','兩顆鈕扣都很牢'],['耳朵','軟軟的，沒有破'],['蝴蝶結','有點灰塵，拍一拍就好']], f:'塞回棉花，用針線縫好', w:['把棉花全部拿出來','用訂書機釘起來'], t:'小破洞早點補，就不會越裂越大。' },
    book:{ s:'故事唸到一半，有一頁掉下來了。', p:[['內頁','有一頁從書背鬆脫了'],['封面','沒有破，只有一點指紋'],['書角','有保護套，沒有折到'],['書名頁','字都很清楚']], f:'用修補膠帶把書頁貼回去', w:['把那一頁丟掉','用強力膠塗滿整本書'], t:'書也能修補，修好就能傳給下一個人看。' },
    guitar:{ s:'彈到最細的那條，沒有聲音。', p:[['琴弦','最細的那條弦斷了'],['琴身','木頭沒有裂開'],['琴頭','旋鈕轉得動'],['背帶','扣得很牢']], f:'換上一條新的琴弦', w:['把其他弦也剪斷','用繩子代替琴弦'], t:'只換壞掉的零件，整把吉他就能再唱歌。' },
    musicbox:{ s:'轉了發條，小鳥卻不跳舞。', p:[['齒輪','卡了一團灰塵和線頭'],['發條鑰匙','轉起來正常'],['蓋子','可以打開關上'],['小鳥','站得很穩，沒有斷']], f:'用小刷子清灰塵，再上一點油', w:['倒水進去沖一沖','用力敲盒子'], t:'齒輪怕灰塵，定期清潔就能轉很久。' },
    board:{ s:'每次打開棋盤，中間都會分開。', p:[['中間摺線','紙板裂開了一半'],['棋子','一個也沒少'],['骰子','六面都看得清楚'],['說明書','折得很整齊']], f:'在背面貼上布膠帶補強', w:['把棋盤剪成兩半','泡水讓紙黏回去'], t:'在背面補強，正面還是漂漂亮亮。' },
    kite:{ s:'風箏飛起來，一直打轉。', p:[['竹骨','左邊的竹條折斷了'],['紙面','沒有破洞'],['線軸','線沒有打結'],['尾巴','兩邊一樣長']], f:'換一根一樣長的竹條綁好', w:['把紙面多戳幾個洞','改用很重的鐵棒'], t:'左右一樣重、一樣長，風箏才飛得穩。' },
    bike:{ s:'騎起來好重，輪子扁扁的。', p:[['輪胎','被小刺刺了一個洞'],['煞車','按下去停得住'],['鏈條','有上油，轉得很順'],['鈴鐺','叮鈴鈴，聲音很響']], f:'拔掉小刺，貼上補胎片再打氣', w:['直接這樣繼續騎','整台丟掉，買新的'], t:'補一個小洞，就能救回一台腳踏車。' },
    torch:{ s:'手電筒打不開，按了也沒反應。', p:[['電池接點','有一點生鏽，電過不去'],['燈泡','沒有破，也沒有變黑'],['開關','按起來喀喀響，正常'],['外殼','沒有裂開']], f:'取出電池，請大人把接點擦乾淨', w:['泡在水裡洗一洗','拿去火上烤一烤'], t:'很久不用時先取出電池，接點就不容易生鏽。' },
    rccar:{ s:'遙控車會叫，可是不會往前跑。', p:[['後輪','輪軸纏滿了頭髮'],['電池','電量是滿的'],['天線','沒有斷'],['外殼','有刮痕，但不影響']], f:'關掉電源，把頭髮清乾淨', w:['開著電源用手去拉','加更多電池'], t:'修理會動的東西，一定要先關電源。' },
    skates:{ s:'溜冰鞋穿起來鬆鬆的，會晃。', p:[['鞋帶','磨斷了一條'],['冰刀','很直，也沒有生鏽'],['鞋底','黏得很牢'],['鞋墊','乾淨又乾燥']], f:'換上一條新的鞋帶綁好', w:['不綁鞋帶直接溜','用膠帶把腳黏住'], t:'出發前先檢查裝備，是保護自己的方法。' },
    puppet:{ s:'狐狸看不到路了，少了一隻眼睛。', p:[['眼睛','掉了一顆鈕扣'],['嘴巴','縫線很整齊'],['身體','布沒有破'],['尾巴','毛茸茸的，很牢']], f:'找一顆差不多大的鈕扣縫上', w:['把另一隻也拆掉','用奇異筆塗滿整張臉'], t:'舊衣服的鈕扣留下來，就是很好的零件。' },
    raincoat:{ s:'下雨時，肩膀總是濕濕的。', p:[['肩膀','有一個小破洞'],['鈕扣','每一顆都扣得住'],['帽子','繩子很好拉'],['袖子','沒有破']], f:'擦乾後，貼上防水補丁', w:['在洞旁邊再剪一刀','用衛生紙塞住'], t:'用對材料修補，雨衣就能繼續擋雨。' },
    lamp:{ s:'小夜燈有時亮、有時不亮。', p:[['電線','外皮破了，看得到裡面'],['燈罩','有點灰塵，沒有裂'],['底座','站得很穩'],['開關','按起來正常']], f:'馬上拔掉插頭，請大人修理', w:['用手摸摸看破掉的地方','繼續用，不要管它'], t:'電線破了很危險，先停止使用，再請大人處理。' }
  };
  // 環保包裝:o=環保選擇、w=不好的
  var WRAP = [
    { q:'最後要選外層的包裝。哪一種最環保？', o:'可以重複使用的布巾', w:['三層塑膠盒加亮片','一次就丟的保麗龍'], t:'布巾拆下來洗一洗，下次還能再用。' },
    { q:'禮物旁邊有空隙，會晃來晃去。塞什麼好？', o:'揉成團的舊報紙', w:['一大袋新的塑膠泡泡','易碎的玻璃珠'], t:'舊報紙可以緩衝，用完還能再回收。' },
    { q:'盒子要貼上名字，怎麼做最好？', o:'用回收紙卡寫一句祝福', w:['貼滿五十張亮面貼紙','包上一圈又一圈膠帶'], t:'少用膠帶和亮面貼紙，紙盒才方便回收。' },
    { q:'要用什麼盒子來裝比較好？', o:'大小剛好的舊紙箱', w:['比禮物大十倍的新盒子','盒子裡再放五個盒子'], t:'大小剛好、重複使用，就不會過度包裝。' }
  ];
  var LIARS = ['鈴鈴', '松果', '糖霜'];

  /* ═════════ 四、壞精靈(只在這個關卡出現的敵人;不列進圖鑑) ═════════ */
  var ELF = {
    '搗蛋小精靈':{ img:'elf0', fb:'管狐', st:{ hp:900, atk:16, sp:18, spd:20, exp:12 }, emoji:'🧝',
      s1:['搗蛋雪球', 1, '丟出一顆雪球！以特技值 90% 對 1 名對手造成水屬性傷害，30% 機率使其速度下降 1 回合。', { dmg:{ s:'sp', p:90, t:'one', e:'water' }, foe:[{ st:'spddown', d:1, ch:30 }], banner:'搗蛋雪球！' }],
      s2:['偷笑亂撞', 2, '一邊偷笑一邊撞過來！以攻擊值 130% 對 1 名對手造成傷害。', { dmg:{ s:'atk', p:130, t:'one' }, banner:'偷笑亂撞！' }],
      tr:['調皮搗蛋', '跟在大精靈身邊搗蛋。其實很想和大家一起玩。'] },
    '貪心精靈':{ img:'elf1', fb:'金角大王', el:'earth', hm:1, st:{ hp:4200, atk:28, sp:30, spd:22, exp:60 }, emoji:'🧝',
      s1:['通通都是我的', 2, '把大家的東西抱走！以特技值 110% 對 1 名對手造成土屬性傷害。', { dmg:{ s:'sp', p:110, t:'one', e:'earth' }, banner:'通通都是我的！' }],
      s2:['大布袋甩甩', 3, '甩動裝滿東西的大布袋！以攻擊值 85% 對全體對手造成土屬性傷害。', { dmg:{ s:'atk', p:85, t:'all', e:'earth' }, banner:'大布袋甩甩！' }],
      tr:['什麼都想要', '每回合開始時搶走我方 1 點能量（最多藏 3 點）。被打中就會掉出來，還給我方。'],
      how:'每回合會搶走 1 點能量，藏在布袋裡。打中他，能量就會掉出來還給我們！', sad:'我以前什麼都沒有，所以好怕東西會不見……', star:0 },
    '浪費精靈':{ img:'elf2', fb:'銀角大王', el:'water', hm:1, st:{ hp:4300, atk:28, sp:31, spd:24, exp:64 }, emoji:'🧝',
      s1:['用一次就丟', 2, '東西用一次就丟過來！以特技值 65% 對 1 名對手連續造成 2 次水屬性傷害。', { dmg:{ s:'sp', p:65, t:'one', h:2, e:'water' }, banner:'用一次就丟！' }],
      s2:['垃圾大風雪', 3, '丟掉的東西變成風雪！以特技值 85% 對全體對手造成水屬性傷害。', { dmg:{ s:'sp', p:85, t:'all', e:'water' }, banner:'垃圾大風雪！' }],
      tr:['丟丟丟', '每回合開始時丟掉我方 1 張物品卡。打中他，或等到下一回合，卡片就會回來。'],
      how:'每回合會丟掉我們 1 張物品卡。別擔心，打中他就能馬上撿回來！', sad:'大家用完我做的東西就丟掉，我以為東西本來就該丟掉……' },
    '亂拆精靈':{ img:'elf3', fb:'茨木童子', el:'fire', hm:1, st:{ hp:4500, atk:32, sp:28, spd:23, exp:68 }, emoji:'🧝',
      s1:['拆開看看', 2, '拿著大扳手拆拆拆！以攻擊值 100% 對 1 名對手造成火屬性傷害，並「破防」2 回合。', { dmg:{ s:'atk', p:100, t:'one', e:'fire' }, foe:[{ st:'breakDef', d:2 }], banner:'拆開看看！' }],
      s2:['零件滿天飛', 3, '拆下來的零件到處飛！以攻擊值 80% 對全體對手造成火屬性傷害，40% 機率「破防」1 回合。', { dmg:{ s:'atk', p:80, t:'all', e:'fire' }, foe:[{ st:'breakDef', d:1, ch:40 }], banner:'零件滿天飛！' }],
      tr:['亂拆一通', '攻擊會讓對手「破防」。被治療的英雄等於「修好了」，破防會馬上解除。'],
      how:'他的攻擊會讓英雄「破防」。治療英雄，就像把東西修好，破防會馬上消失！', sad:'我只是想知道裡面長什麼樣子，可是我不會裝回去……' },
    '抱怨精靈':{ img:'elf4', fb:'星熊童子', el:'wind', hm:1, st:{ hp:4700, atk:30, sp:33, spd:25, exp:72 }, emoji:'🧝',
      s1:['這個不好那個不要', 2, '一直碎碎唸！以特技值 115% 對 1 名對手造成風屬性傷害。', { dmg:{ s:'sp', p:115, t:'one', e:'wind' }, banner:'這個不好，那個不要！' }],
      s2:['抱怨大合唱', 3, '唉聲嘆氣變成一陣狂風！以特技值 88% 對全體對手造成風屬性傷害。', { dmg:{ s:'sp', p:88, t:'all', e:'wind' }, banner:'抱怨大合唱！' }],
      tr:['嘆氣傳染', '每回合開始時讓我方更沒勁（傷害 −8%，最多 −24%）。每次有英雄被治療或答對題目，他的心情會變好；心情好 3 次就會變弱 2 回合。'],
      how:'他的嘆氣會讓大家沒勁，傷害變少。治療隊友或答對題目，他的心情就會變好；好 3 次他就會變弱！', sad:'如果先說不喜歡，就不用怕別人不喜歡我……' },
    '遺忘精靈王':{ img:'elf5', fb:'殺生石分身', el:'dark', hm:1, st:{ hp:5600, atk:34, sp:36, spd:26, exp:90 }, emoji:'👑',
      s1:['記憶迷霧', 2, '冷冷的霧遮住了回憶！以特技值 120% 對 1 名對手造成暗屬性傷害。', { dmg:{ s:'sp', p:120, t:'one', e:'dark' }, banner:'記憶迷霧！' }],
      s2:['被遺忘的玩具們', 3, '沒有人記得的玩具一起哭泣！以特技值 92% 對全體對手造成暗屬性傷害。', { dmg:{ s:'sp', p:92, t:'all', e:'dark' }, banner:'被遺忘的玩具們！' }],
      tr:['你是誰呀', '每 2 回合讓 1 名英雄被「遺忘」1 回合，不能行動。只要答對 1 題，大家就會想起他。'],
      how:'每 2 回合會讓 1 名英雄被「遺忘」，那一回合不能行動。答對題目，大家就能馬上想起他！', sad:'被丟掉、被忘記的玩具，難過全都聚在一起……就變成了我。' }
  };

  /* ═════════ 五、劇情 ═════════ */
  var H = '__hero', N = '__narr', X = '聖誕快遞員', SC = '聖誕老人';
  function L(who, text, sfx){ var o = { who:who, text:text }; if(sfx) o.sfx = sfx; return o; }
  function elfKing(n){ return STAGES[n - 1].elf; }
  /* 第二版(老師 12-24「前面懸疑又多一點搞笑,最後溫馨」):線索＝敲門聲與舊鈕扣、圓圓的印子、只有去的腳印、空白的第一行、針線盒與棉線,結局全部交代 */
  var STORY = {
    pro:[{ img:'home', bgm:'bgm-menu-01', lines:[
      L(N, '平安夜，半夜十二點。大家在家裡睡得正香。'),
      L(N, '叩。叩。叩。', 'sfx-ok'),
      L('小劇團員', '（坐起來）這個時間敲門……一定是很重要的角色！'),
      L('籃球隊員', '我去開！……咦？門外沒有人。地上只有一顆舊鈕扣。'),
      L('程式設計師', '沒有人，門卻響了。這不合理。我最不喜歡不合理。'),
      L(N, '咚！這一次，聲音是從煙囪裡傳來的——', 'sfx-summon-smoke'),
      L(X, '唉唷……請問，這裡的門鈴，為什麼裝在煙囪裡面？'),
      L('小劇團員', '從天而降！這個登場我給九十九分。扣一分，因為你坐在我的枕頭上。'),
      L(X, '對不起！可是……剛才敲門的不是我。我是用掉的。'),
      L(X, '我是聖誕快遞員，聖誕老人是我爺爺。今年……爺爺不見了。'),
      L(X, '他只留下一封信：「我去找『第一個被忘記的願望』。別擔心，請相信孩子們的心。」'),
      L('電腦繪圖師', '信角有一個圓圓的印子。不是手印，也不是鞋印……'),
      L('動物學家', '我看過好多種腳印，就是沒有這一種。'),
      L(X, '我只好幫爺爺送禮物。可是第一件，我就送進別人家的魚缸裡了。'),
      L(H, '我們陪你一起去！'),
      L(X, '真的嗎？太好了！雪橇就停在屋頂……啊，停到隔壁的屋頂了。'),
      L(N, '籃球隊員把舊鈕扣收進口袋。敲門的到底是誰，還沒有人知道。') ] }],
    end:[{ img:'island', bgm:'bgm-menu-02', lines:[
      L(N, '極光的盡頭，有一座小島。島上放滿了被丟掉、被忘記的玩具。'),
      L(X, '爺爺！你知不知道，我掉進煙囪有多痛！'),
      L(SC, '呵呵，你來了。我就知道，你們聽得見。'),
      L(N, '爺爺腿上坐著一隻很舊的小熊。左手剛剛縫好，胸口少了一顆鈕扣。'),
      L('籃球隊員', '等一下……是不是這一顆？'),
      L(N, '鈕扣放上去，剛剛好。小熊舉起圓圓的手，敲了三下：叩、叩、叩。'),
      L('動物學家', '原來那天晚上敲門的就是你。你在找人幫忙。'),
      L(SC, '他走了好遠的路，來告訴我一個願望：「我想再被抱一次。」'),
      L(SC, '這就是「第一個被忘記的願望」。清單第一行空著，因為玩具不會寫字。'),
      L(X, '所以那些腳印，才會只有去，沒有回來……'),
      L('遺忘精靈王', '因為我們以為，已經沒有家可以回去了。'),
      L('祭司', '現在有了。玩具都修好了，我們送它們去新的家吧。'),
      L(X, '爺爺，我懂了。要先聽，再送。'),
      L(N, '那天晚上，雪橇來來回回，載了好多好多趟。'),
      L('貪心精靈', '給你！原來分享出去，心裡反而滿滿的。'),
      L('抱怨精靈', '那個……謝謝。我很喜歡。（小聲）這次沒有「可是」。'),
      L(N, '小熊呢？他被一個孩子緊緊抱著，一起睡著了。'),
      L(X, '謝謝你們陪我走到這裡。這是我和爺爺準備的禮物，請收下！'),
      L(H, '謝謝你！也謝謝每一個，把東西好好用、好好修的人。') ] }]
  };
  var ST_LINES = [
    { a:[
      L(N, '台灣，平溪小鎮。夜裡的小火車站，一個人也沒有。'),
      L(X, '清單上說，這裡有三位孩子、三個願望。其他的字……被我的熱可可滴到了。'),
      L('程式設計師', '沒關係。問問題，把不可能的禮物一個一個刪掉。這就叫除錯。'),
      L(X, '每問一次，會用掉一片雪花。省著點用喔！'),
      L('弦樂團員', '噓。鐵軌那邊有腳步聲。很輕，音高是 Re。'),
      L('籃球隊員', '哪有人？只有天燈啦。……應該只有天燈吧？') ],
      b:[
      L(X, '三個願望都找到了！咦，禮物怎麼自己在走路？'),
      L('小劇團員', '禮物沒有腳。是下面那個大布袋有腳！'),
      L('貪心精靈', '嘿嘿！這個我要，那個我也要！連你們剛才說的「咦」，我也要！'),
      L('籃球隊員', '那個要怎麼裝啦！') ],
      c:[
      L('貪心精靈', '嗚……我以前什麼都沒有，所以好怕東西會不見。'),
      L('籃球隊員', '可是你兩隻手都抱滿了，別人要怎麼傳球給你？'),
      L('貪心精靈', '……接不到。而且，手好痠。'),
      L(X, '那就和我們一起送吧！你負責背，我負責……盡量不要迷路。'),
      L(N, '布袋底下黏著一張紙片，上面寫著：「願望，不一定是最貴的那一個，」'),
      L('貪心精靈', '這張不是搶的！是在鐵軌旁邊撿到的。那裡有一排小腳印。'),
      L('動物學家', '圓圓的，和信上的印子一樣。可是……只有去的，沒有回來的。'),
      L('弦樂團員', '腳印在月台邊停了。最後一班車，往北邊開走了。') ] },
    { a:[
      L(N, '日本，北海道。大雪蓋住了村子，聖誕工坊的門卻開著。'),
      L(X, '爺爺？……沒有人。可是桌上的熱可可，還在冒煙！'),
      L('田徑隊員', '（已經在屋頂）樓上我找過了！屋頂也找過了！你們好慢喔！'),
      L('電腦繪圖師', '灰塵上有一塊方方的空位。有人拿走了針線盒。'),
      L(X, '還有，清單的第一行是空白的。爺爺從來不會漏掉任何一個人。'),
      L('弦樂團員', '孩子們還在等。他們想要「親手做的」禮物，我們先動手吧。'),
      L(X, '好！不過先說喔，我上次烤的餅乾，被爺爺拿去擋門了。') ],
      b:[
      L(X, '做好了！雖然有點歪歪的，可是它好像在對我笑。'),
      L('浪費精靈', '哈！用一次就丟掉啦！我一條手帕，只擦一根手指！'),
      L('田徑隊員', '丟東西的速度……居然比我還快。'),
      L('田徑隊員', '不對！這是大家花了好多時間做的，不能丟！') ],
      c:[
      L('浪費精靈', '大家用完我做的東西就丟掉。我想，如果我先丟，就不會難過了。'),
      L('動物學家', '你做的第一件東西，還記得嗎？'),
      L('浪費精靈', '……藍色的小木馬，左邊耳朵歪歪的。其實，我每一個都記得。'),
      L(X, '藍色小木馬？它在我的床頭！我每天都跟它說晚安！'),
      L('浪費精靈', '真、真的嗎？嗚哇——（擤鼻涕）……這條手帕，我會洗乾淨。'),
      L(N, '手帕裡掉出一張紙片：「而是有人願意花時間做的那一個。」'),
      L('電腦繪圖師', '針線盒的空位旁邊有一張字條：「線用完了。聽說尼羅河邊的棉線最好。」'),
      L(X, '是爺爺的字！可是……字條上，也蓋著那個圓圓的印子。') ] },
    { a:[
      L(N, '埃及，尼羅河畔。夕陽把河水照得金光閃閃。'),
      L(X, '這裡的孩子說，他們不要新的，想把心愛的舊東西修好。'),
      L('科展小組', '報告！賣棉線的老闆說，昨晚來了一位白鬍子客人！'),
      L(X, '白鬍子！是爺爺！'),
      L('科展小組', '還有一位，矮矮的、毛茸茸的，從頭到尾只會點頭。'),
      L('劍士', '……會走路的枕頭？'),
      L('科展小組', '先記下來，等一下再研究！修東西也一樣：先找出壞在哪裡，再想怎麼修。') ],
      b:[
      L(X, '修好了！他們抱著舊玩具，笑得比拿到新的還開心。'),
      L('亂拆精靈', '修好了？太棒了，又可以拆了！喀啦、喀啦！'),
      L('科展小組', '住手！那顆螺絲，我們找了二十分鐘！'),
      L('亂拆精靈', '你的劍好漂亮，裡面長什麼樣子？'),
      L('劍士', '裡面，也是劍。') ],
      c:[
      L('亂拆精靈', '我只是想知道裡面長什麼樣子，可是我不會裝回去……'),
      L('科展小組', '想知道，就是科學家的第一步！拆的時候照順序放，就裝得回去。'),
      L('亂拆精靈', '真的嗎？那我先把這把劍裝回去。'),
      L('劍士', '……你什麼時候拆的？'),
      L(N, '工具箱底下有一張紙片，上面寫著：「壞掉的東西，也一直在等，」'),
      L('亂拆精靈', '對了，那個毛茸茸的客人，左手破了，棉花都跑出來了。'),
      L('亂拆精靈', '白鬍子爺爺抱著他，一直說：「快好了，快好了。」'),
      L('動物學家', '圓圓的腳印，身體裡是棉花……我好像猜到了。可是，怎麼可能呢？') ] },
    { a:[
      L(N, '德國，聖誕市集。小木屋的燈亮著，鐘聲響到第十一下，忽然停了。'),
      L(X, '這一站最忙！猜完願望，還要把禮物裝進雪橇箱。'),
      L('守衛', '怕壓的放上面，怕潮的離雪遠一點。我昨天寫在日記裡了。'),
      L('直笛團員', '包裝不要太多層。拆完剩下一堆垃圾，不好看。'),
      L('祭司', '你們有沒有發現……市集裡有好多人，忘了自己要買什麼。'),
      L(X, '我剛才也是。爺爺的臉，我想了好一下，才想起來。') ],
      b:[
      L(X, '每一件都放得剛剛好，雪橇可以出發了！'),
      L('抱怨精靈', '唉——箱子太方，雪太白，你們又太有精神……'),
      L('直笛團員', '箱子的部分，我同意。'),
      L('祭司', '你收到禮物的時候，心裡是什麼感覺呢？'),
      L('抱怨精靈', '……不知道。沒有人送過我。') ],
      c:[
      L('抱怨精靈', '如果先說不喜歡，就不用怕別人不喜歡我……'),
      L('祭司', '你可以先說謝謝，再慢慢說你的想法。我們會聽的。'),
      L('守衛', '這條圍巾給你。我自己織的，有一個洞……我也寫進日記了。'),
      L('抱怨精靈', '……謝、謝謝。這個洞，剛好可以把手放進去。好暖。'),
      L(N, '圍巾裡夾著一張紙片：「等有人把它好好抱起來。」'),
      L('動物學家', '壞掉的、一直在等的、想被抱起來的……腳印的主人，是玩具！'),
      L('直笛團員', '鈕扣、棉花、針線、圓圓的手。每一個音，都對上了。'),
      L(X, '所以那天晚上來敲門的，是一個想找人幫忙的玩具……') ] },
    { a:[
      L(N, '芬蘭，聖誕老人村。極光很亮，村子裡卻一點聲音也沒有。'),
      L(X, '大家，我回來了！……你們怎麼都不說話？'),
      L(N, '村裡的小精靈歪著頭看他：「請問，你是誰？」'),
      L('刺客', '是這片霧。它在偷走大家的記憶。跟緊，別走散。'),
      L(X, '我是聖誕……聖誕……咦？我是來做什麼的？'),
      L('火法師', '發什麼呆！你就是掉進煙囪、把禮物送進魚缸的那個！我們都記得！'),
      L(X, '……對！謝謝你！有三位小精靈願意幫忙傳話。'),
      L(X, '可是要小心，其中一位中了魔法，總是說反話！') ],
      b:[
      L(X, '找到了！就算有人說反話，我們還是聽見了真正的願望。'),
      L('遺忘精靈王', '願望？過完聖誕節，你們就會忘記。每一年，都是這樣。'),
      L('火法師', '霧就是你放的吧！看我把它……等等。你在哭嗎？'),
      L('遺忘精靈王', '……那就讓你們也嘗嘗看，被忘記的感覺。') ],
      c:[
      L('遺忘精靈王', '被丟掉、被忘記的玩具，難過全都聚在一起……就變成了我。'),
      L(X, '對不起。我們沒有聽見你。'),
      L('火法師', '手給我。你的手好冰。……我的火，不只會燒東西。'),
      L('小劇團員', '從今天開始，我們會記得你。你叫什麼名字？'),
      L('遺忘精靈王', '名字……已經好久，沒有人問我了。'),
      L(N, '霧散了。最後一張紙片落在手心：「沿著極光往北走，來遺忘之島找我。——爺爺」'),
      L('刺客', '你們看雪地。所有的小腳印，都往那邊走。'),
      L(X, '爺爺！我們現在就去！') ] }
  ];

  /* ═════════ 六、共用小工具 ═════════ */
  var S = { cloud:{}, mem:{}, run:null, B:null, trial:false };
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); }
  function uid(){ return W._gUserId || ''; }
  function isGM(){ try{ return typeof W._isAdminUser === 'function' && !!W._isAdminUser(); }catch(_){ return false; } }
  function F(){ return W._lxpsFest || null; }
  function sfx(k, v){ try{ if(typeof playSfx === 'function') playSfx(k, v || 0.5); }catch(_){} }
  function fsnd(k, rate){ try{ var f = F(); if(f && f.snd) f.snd(k, rate); }catch(_){} }   // 節慶音效表在 lxps_festival.js(檔案、音量都在那裡調)
  function bgm(id){ try{ if(typeof bgmFadeTo === 'function') bgmFadeTo(id, 700); }catch(_){} }
  function rnd(n){ return Math.floor(Math.random() * n); }
  function pickOne(a){ return a[rnd(a.length)]; }
  function shuf(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function nowMs(){ try{ if(typeof W._lxpsNow === 'function') return W._lxpsNow(); }catch(_){} return Date.now(); }
  function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  function el(html){ var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function toast(t, c, ms){ try{ if(typeof _showInGameToast === 'function'){ _showInGameToast(t, c || '#ffe066', ms || 2600); return; } }catch(_){} }

  /* 圖:有就用,沒有就退回現有的(記在 ART) */
  var ART = {}, ART_LIST = {
    btn:['fest/xmas/btn_stage.webp', ''], map:['fest/xmas/map.webp', '墜星四晶的星環之夜.webp'], home:['fest/xmas/home.webp', '寵物小屋.webp'], island:['fest/xmas/island.webp', 'fest/xmas/st5.webp'],
    kids:['fest/xmas/kids.webp', ''], gifts:['fest/xmas/gifts.webp', ''], santa:['fest/xmas/santa.webp', ''], courier:['聖誕快遞員_去背.webp', ''], ticket:['fest/xmas/ticket_courier.webp', 'items/item_summon_ticket_ssr.webp']
  };
  STAGES.forEach(function(s, i){ ART_LIST['st' + (i + 1)] = [s.bg, s.fb]; });
  for(var _e = 0; _e <= 5; _e++) ART_LIST['elf' + _e] = ['fest/xmas/elf' + _e + '.webp', '']; ART_LIST.elf0b = ['fest/xmas/elf0b.webp', 'fest/xmas/elf0.webp']; ART_LIST.elf0c = ['fest/xmas/elf0c.webp', 'fest/xmas/elf0.webp'];   // 第 5 關松果、糖霜
  var _artP = {};
  function probe(k){
    if(_artP[k]) return _artP[k];
    return (_artP[k] = new Promise(function(res){
      var im = new Image(), p = ART_LIST[k];
      im.onload = function(){ ART[k] = { src:p[0], w:im.naturalWidth, h:im.naturalHeight, ok:true, im:im }; res(ART[k]); };
      im.onerror = function(){ ART[k] = { src:p[1], ok:false }; delete _artP[k]; res(ART[k]); };
      im.src = './' + encodeURI(p[0]);
    }));
  }
  function artUrl(k){ var a = ART[k] || { src: ART_LIST[k][1] }; return a.src ? './' + encodeURI(a.src) : ''; }
  function loadArt(){
    return Promise.all(Object.keys(ART_LIST).map(probe)).then(function(){
      var c = W._scNpcArt = W._scNpcArt || {};
      /* 對話立繪只取上半身(整張站姿會浮在對話框上面、臉也太小):x,y,w,h=取原圖的哪一塊(比例),z=裁完大約幾個頭高 */
      function put(nm, k, x, y, w, h, z){
        var a = ART[k]; if(!a || !a.ok || c[nm]) return;
        try{ var cv = document.createElement('canvas'), W0 = Math.round(a.w * w), H0 = Math.round(a.h * h), r = Math.min(1, 640 / W0); cv.width = W0 * r; cv.height = H0 * r;
          cv.getContext('2d').drawImage(a.im, a.w * x, a.h * y, W0, H0, 0, 0, cv.width, cv.height);
          c[nm] = { src:cv.toDataURL('image/webp', .9), w:cv.width, h:cv.height, z:z };
        }catch(_){ c[nm] = { src:'./' + encodeURI(a.src), w:a.w, h:a.h, z:z * 1.6 }; }
      }
      put(X, 'courier', .244, .02, .742, .326, 2.5); put(SC, 'santa', 0, 0, 1, .56, 2.6);
      Object.keys(ELF).forEach(function(n){ put(n, ELF[n].img, 0, 0, 1, n === '遺忘精靈王' ? .56 : .62, n === '遺忘精靈王' ? 2.9 : 2.1); });
      regElves();
    });
  }
  function spr(k, cols, rows, i, cls, box){                        // 大圖的一格(SVG 視窗:等比例、不變形、不另外切檔)
    var a = ART[k]; if(!a || !a.ok) return '';
var w = a.w / cols, h = a.h / rows, b = box || [0, 0, 1], z = b[2];             // box=只取格子裡的一塊[左,上,邊長比例]
    return '<svg class="' + (cls || 'sp') + '" viewBox="0 0 ' + w * z + ' ' + h * z + '"><svg width="' + w * z + '" height="' + h * z + '" viewBox="' + ((i % cols) + b[0]) * w + ' ' + (Math.floor(i / cols) + b[1]) * h + ' ' + w * z + ' ' + h * z + '"><image href="./' + encodeURI(a.src) + '" width="' + a.w + '" height="' + a.h + '"/></svg></svg>';
  }
  function giftPic(g, cls){ return spr('gifts', 6, 6, g.i, cls) || '<div class="' + (cls || 'sp') + ' nopic"><img src="./items/item_summon_ticket_ssr.webp" alt=""></div>'; }
  function kidPic(st, k){ return spr('kids', 5, 3, k * 5 + st, 'kp', [.15, .02, .7]) || '<div class="kp"><img src="./avatar_parts/body_head_' + (KIDS[st][k][1] ? 'kidgirl' : 'kidboy') + '.png" alt=""></div>'; }
  function itemPic(id){ return id === 'summon_ticket_xmas_courier' ? artUrl('ticket') : './' + (ITEM_IMG[id] || 'items/item_' + id + '.webp'); }
  function itemsHtml(list){ return '<div class="rw">' + list.map(function(x){ return '<div class="ri"><img src="' + itemPic(x[0]) + '" alt=""><span>' + ITEM_NAME[x[0]] + ' ×' + x[1] + '</span></div>'; }).join('') + '</div>'; }

  /* ═════════ 七、開放判定與進度 ═════════ */
  function season(){ var f = F(); try{ return f ? f.season(FEST) : ''; }catch(_){ return ''; } }
  function stageCfg(){ var f = F(), c = null; try{ c = f && f.cfg(FEST); }catch(_){} return (c && c.stage) || { on:false, st:{} }; }
  /* 對學生開放嗎:日期、總開關、起算日、英雄是否齊了、逐關開關全部由節慶引擎 stageOpen 判斷;至少開一關才出現入口 */
  function dateOpen(n){ var f = F(); try{ return !!(f && f.stageOpen(FEST, n)); }catch(_){ return false; } }
  function liveOn(){ return [1,2,3,4,5].some(dateOpen); }
  function sw(n){ return (stageCfg().st || {})[n] || 'auto'; }
  function openLabel(n){                                       // 「12/27 開放」
    try{ var f = F(), t = Math.floor((nowMs() + 8 * 3600000) / DAY) - f.stageDay(FEST) + n, d = new Date(t * DAY); return (d.getUTCMonth() + 1) + '/' + d.getUTCDate() + ' 開放'; }catch(_){ return '還沒開放'; }
  }
  function gk(){ return 'lxps_festst_guest_' + season(); }
  function prog(){                                             // 目前這個人的進度(記憶體)
    if(S.trial) return S.mem._gm || (S.mem._gm = { c:{}, b:{} });
    var u = uid(), k = (u || 'guest') + '|' + season();
    if(!S.mem[k]){ var o = null; if(!u){ try{ o = JSON.parse(localStorage.getItem(gk()) || 'null'); }catch(_){} } S.mem[k] = o || { c:{}, b:{} }; }
    var p = S.mem[k]; p.c = p.c || {}; p.b = p.b || {}; return p;
  }
  function cloud(){ return S.cloud[uid() + '|' + season()] || null; }
  async function loadProg(){
    var u = uid(), sea = season(); if(!u || S.trial || !sea) return true;
    if(typeof W._fbFestStageRead !== 'function') return false;
    var r = await W._fbFestStageRead(sea);
    if(uid() !== u || !r || r.error) return false;
    var p = prog(), q = r.pr || {};
    [1,2,3,4,5].forEach(function(n){
      if((q.c && q.c[n]) || r.got[n]) p.c[n] = p.c[n] || (q.c && q.c[n]) || 1;
      if(q.b && q.b[n] && better(q.b[n], p.b[n])) p.b[n] = q.b[n];
    });
    if(q.p) p.p = 1; if(q.e) p.e = 1;
    if(q.h) p.h = Object.assign({}, q.h, p.h || {});
    S.cloud[u + '|' + sea] = { got:r.got || {}, hard:r.hard || {}, hardAt:r.hardAt || {}, hardUp:r.hardUp || {}, all:!!r.all };
    return true;
  }
  async function saveProg(){
    if(S.trial) return;
    var u = uid(), p = prog();
    if(!u){ try{ localStorage.setItem(gk(), JSON.stringify(p)); }catch(_){} return; }
    var ok = false; try{ if(typeof W._fbFestStageWrite === 'function') ok = (await W._fbFestStageWrite(u, season(), JSON.parse(JSON.stringify(p)))) !== false; }catch(_){}
    (S.dirty = S.dirty || {})[u] = !ok;                         // 沒寫上去 ⇒ 下次補領前先重寫
  }
  function better(a, b){ return !b || a[0] > b[0] || (a[0] === b[0] && (a[1] > b[1] || (a[1] === b[1] && a[2] < b[2]))); }
  function cleared(n){ return !!prog().c[n]; }
  function canPlay(n){                                         // '' = 可以;否則回原因
    if(S.trial) return '';
    if(!liveOn()) return '活動現在沒有開放';
    if(!dateOpen(n)) return sw(n) === 'off' ? '老師準備中' : openLabel(n);
    if(n > 1 && !cleared(n - 1) && sw(n - 1) !== 'off') return '先完成第 ' + (n - 1) + ' 關';
    return '';
  }

  /* ═════════ 八、發獎(先存檔 → 雲端登記 → 發 → 再存檔) ═════════ */
  var _busy = false;
  function reason(why){ return { soon:'道具準備中，之後打開這裡會自動補領', full:'背包放不下了，整理後再打開這裡補領', wait:'資料還在載入，等一下再試', switched:'帳號已經切換，沒有領取' }[why] || '雲端還沒確認成功，沒有領取，等一下再試'; }
  async function claim(name, key, items){                       // 回傳 {ok,got} / {already} / {err:文字}
    var u = uid(), f = F(), its = items.map(function(x){ return { id:x[0], n:x[1] }; });
    if(S.trial) return { err:'GM 試玩不發獎' };
    if(!u) return { err:'登入後才能領獎勵' };
    if(!f || typeof f.grant !== 'function' || typeof W._lxpsClaim !== 'function' || typeof gameCloudSave !== 'function') return { err:reason('') };
    if(W._progressLoaded !== true) return { err:reason('wait') };
    var why = typeof f.canGrant === 'function' ? f.canGrant(its) : ''; if(why) return { err:reason(why), why:why };
    var ok = false; try{ ok = await gameCloudSave(); }catch(_){}
    if(uid() !== u) return { err:reason('switched') };
    if(ok !== true) return { err:reason('save') };
    var r = await W._lxpsClaim(name, key);
    if(uid() !== u && r && r.ok === true) ((S.iou = S.iou || {})[u] = S.iou[u] || []).push(its);     // 剛登記好就換帳號:這個人在同一頁再登入時補發(只記在記憶體)
    if(uid() !== u) return { err:reason('switched') };
    if(r && r.already) return { already:true };
    if(!r || r.ok !== true) return { err:reason('net') };
    var g = f.grant(u, its, SRC);
    if(!g || !g.ok) try{ console.warn('[聖誕關卡] 已登記但沒有全部發出', name, key, g && g.reason); }catch(_){}
    try{ if(typeof W._lxpsSaveNow === 'function') await W._lxpsSaveNow(12000); else await gameCloudSave(); }catch(_){}
    return { ok:true, got:(g && g.got) || [] };
  }
  async function claimFirst(n){
    var r = await claim('festSt', season() + '_s' + n, STAGES[n - 1].rw), c = cloud();
    if((r.ok || r.already) && c) c.got[n] = 1;
    return r;
  }
  /* 挑戰難度:每關每季一次,額外知識幣 30000(老師 12-25 難度提高後由 10000 調高;雲端登記 festStHard,領過就不會再發) */
  async function claimHard(n){
    var r = await claim('festStHard', season() + '_s' + n, HARD_RW), c = cloud();
    if((r.ok || r.already) && c) c.hard[n] = 1;
    return r;
  }
  /* ★ v5.885.0(老師 12-25「補」)挑戰首勝獎勵由 1 萬提高到 3 萬之前(12/25 09:40 新版上線)就領過的人,每關補 2 萬;看雲端登記時間判斷,另外登記 festStHardUp,每關只補一次 */
  function needUp(n){ var c = cloud(), t = c && c.hardAt ? +c.hardAt[n] || 0 : 0; return !!(t > 0 && t < HARD_UP_T && !(c.hardUp && c.hardUp[n])); }
  async function claimUp(n){
    var r = await claim('festStHardUp', season() + '_s' + n, HARD_UP), c = cloud();
    if((r.ok || r.already) && c) (c.hardUp = c.hardUp || {})[n] = 1;
    return r;
  }
  /* ★ v5.883.0(老師 12-24)第一次看完序幕劇情 ⇒ 送傳說至寶「聖誕襪」(每人一件,雲端登記);當下沒連上,下次打開地圖再補 */
  async function claimSock(){
    var f = F(), id = 'xmas_stocking'; if(!f || typeof f.giveGift !== 'function') return;
    if(S.trial){ if(S.mem.sock) return; S.mem.sock = 1; return sockShow(id, 'GM 試玩預覽：學生第一次看完序幕劇情時，會得到這件至寶'); }
    if(!uid()) return;
    var r = await f.giveGift(FEST);
    if(r.ok) await sockShow(id, '聖誕節活動的特別禮物，已經放進你的至寶圖鑑，快讓英雄戴上吧！');
    else if(r.err) console.warn('[聖誕關卡] 聖誕襪還沒發出', r.err);
  }
  function sockShow(id, txt){
    return new Promise(function(res){
      try{ _showTaiwanTreasureGrantedModal(id, txt); sfx('sfx-summon-reveal', .6); }catch(x){ console.warn('[聖誕關卡] 聖誕襪', x); }
      (function w(){ if(document.getElementById('taiwan-treasure-granted-modal') && S.ov) setTimeout(w, 200); else res(); })();
    });
  }
  /* 聖誕襪戴在「自己這場的隊員」身上時,打聖誕關卡得經驗:答對一題 +5、打贏 +10(和台灣關 BOSS 戰同樣的算法) */
  function sockExp(n, why){
    try{
      if(S.trial || !uid()) return 0;
      var t = _getTaiwanTreasureRecord('xmas_stocking'); if(!t || !t.equippedTo || t.lv >= TAIWAN_TREASURE_MAX_LV) return 0;
      if(!((S.B && S.B.sock) || (G.p1 || []).some(function(h){ return h && h.name === t.equippedTo && h._treasureEff && h._treasureEff.buffStrongUp; }))) return 0;
      _addTaiwanTreasureExp('xmas_stocking', n); if(why) log('🧦 聖誕襪得到 ' + n + ' 點經驗（' + why + '）'); return n;
    }catch(x){ console.warn('[聖誕關卡] 聖誕襪經驗', x); return 0; }
  }
  async function claimAll(){
    var c = cloud(); if(!c || c.all) return { already:true };
    for(var n = 1; n <= 5; n++) if(!c.got[n]) return { err:'五關的首通獎勵都領到後，就會送出召喚卷' };
    var r = await claim('festStAll', season(), ALL_ITEM);
    if(r.ok || r.already) c.all = true;
    return r;
  }
  /* ★ v5.881.0(老師 12-24「不會讓玩家重複洗」)當場重新對伺服器時間:遊戲開著時改平板日期,也不能多拿「每天前 3 次」或提早開關卡 */
  async function clockOk(once){
    if(typeof W._lxpsSyncServerTime !== 'function') return false;
    try{ return (await W._lxpsSyncServerTime(true)) === true || (!once && (await W._lxpsSyncServerTime(true)) === true); }catch(_){ return false; }
  }
  async function claimReplay(){
    if(S.trial) return { err:'GM 試玩不發獎' }; if(!uid()) return { err:'登入後才能領獎勵' };
    var u0 = uid(); if(!await clockOk()) return { err:'還沒確認到正確時間，這次沒有領取，等一下再試' };
    if(uid() !== u0) return { err:reason('switched') };
    if(!liveOn()) return { err:'活動現在沒有開放，這次沒有重玩獎勵' };
    var d = new Date(nowMs() + 8 * 3600000).toISOString().slice(0, 10).replace(/-/g, ''), k = uid() + d, m = S.re = S.re || {};
    for(var i = (m[k] || 0) + 1; i <= 3; i++){
      var r = await claim('festStRe', season() + '_' + d + '_' + i, RE_RW);
      if(r.ok || r.already) m[k] = i;
      if(!r.already) { r.left = 3 - i; return r; }
    }
    return { already:true };
  }
  /* 有獎勵還沒領到 ⇒ 在這台記一筆「下次登入再試」(只是提醒去問雲端;領不領得到一律看雲端進度與登記,活動剛結束也能補) */
  function pendKey(u){ return 'lxps_festst_pend_' + u; }
  function pend(on){ try{ if(!uid()) return; if(on) localStorage.setItem(pendKey(uid()), season()); else localStorage.removeItem(pendKey(uid())); }catch(_){} }
  function all5(){ return [1,2,3,4,5].every(cleared); }
  function owed(){ var c = cloud(), p = prog(); return !c || !!(S.iou && S.iou[uid()]) || [1,2,3,4,5].some(function(k){ return (cleared(k) && !c.got[k]) || ((p.h || {})[k] && !c.hard[k]) || needUp(k); }) || (all5() && !c.all); }
  var _late = { u:'', at:0, n:0 };                              // 登入後問一次;沒連上就每分鐘再試,最多 5 次
  async function lateCheck(){
    var u = uid(); if(!u){ _late.u = ''; return; }
    if(_late.u !== u) _late = { u:u, at:0, n:0 };
    if(_late.n >= 5 || Date.now() < _late.at || _busy || S.ov || S.B || isGM() || W._progressLoaded !== true || !season()) return;
    _late.n++; _late.at = Date.now() + 60000;
    try{ if(localStorage.getItem(pendKey(u)) !== season()) return; }catch(_){ return; }
    S.trial = false; if(await loadProg() && uid() === u && !S.ov) await catchUp();
  }
  /* 打開地圖時,把「已通關但還沒登記到」的補上(看雲端進度與雲端記號,不看本機) */
  async function catchUp(){
    if(_busy || S.trial || !uid() || !cloud()) return; _busy = true;
    var u = uid(), got = [];
    try{ var c = cloud(), p = prog(), sw0 = function(){ return uid() !== u; };                // 途中換帳號 ⇒ 立刻停,不碰新帳號的東西
      if(S.dirty && S.dirty[u]) await saveProg();
      var io = S.iou && S.iou[u];
      if(io && io.length && await gameCloudSave() === true && !sw0()){
        delete S.iou[u]; io.forEach(function(its){ F().grant(u, its, SRC); its.forEach(function(x){ got.push([x.id, x.n]); }); });
        try{ if(typeof W._lxpsSaveNow === 'function') await W._lxpsSaveNow(12000); else await gameCloudSave(); }catch(_){}
      }
      for(var n = 1; n <= 5 && !sw0(); n++) if(p.c[n] && !c.got[n]){ var r = await claimFirst(n); if(r.ok) got = got.concat(STAGES[n - 1].rw); else if(r.err) break; }
      for(var m = 1; m <= 5 && !sw0(); m++) if((p.h || {})[m] && !c.hard[m]){ var r2 = await claimHard(m); if(r2.ok) got = got.concat(HARD_RW); else if(r2.err) break; }
      for(var v = 1; v <= 5 && !sw0(); v++) if(needUp(v)){ var r3 = await claimUp(v); if(r3.ok) got = got.concat(HARD_UP); else if(r3.err) break; }
      if(!sw0() && all5()){ var a = await claimAll(); if(a.ok) got = got.concat(ALL_ITEM); }            // 五關都通關就該有召喚卷(結局看到一半關掉遊戲也補得到)
      if(!sw0()) pend(owed());
    }finally{ _busy = false; }
    if(uid() !== u || !got.length) return;
    fsnd('coin'); if(S.ov) await dialog('補領獎勵', itemsHtml(got), ['收下']); else toast('補領聖誕關卡獎勵：' + got.map(function(x){ return ITEM_NAME[x[0]] + ' ×' + x[1]; }).join('、'), '#9fffc0', 5000);
  }

  /* ═════════ 九、畫面底 ═════════ */
  function css(){
    if(document.getElementById('fxs-css')) return;
    var st = document.createElement('style'); st.id = 'fxs-css';
    var O = '#mainstory-fest ', P = '#mainstory-fest';
    st.textContent = [
      P + '{position:fixed;inset:0;z-index:9795;background:#0b1a2c center/cover no-repeat;color:#fff;font-family:"M PLUS Rounded 1c","Nunito","Noto Sans TC",sans-serif;font-size:clamp(18px,2.5vh,24px);line-height:1.4;overflow:hidden;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);box-sizing:border-box}',
      P + '::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,14,30,.55),rgba(6,14,30,.28) 40%,rgba(6,14,30,.6))}',
      O + '*{box-sizing:border-box}', O + '.pg{position:relative;width:100%;height:100%;display:flex;flex-direction:column;padding:clamp(6px,1.2vh,14px) clamp(8px,1.4vw,22px);gap:clamp(5px,1vh,12px)}',
      O + '.top{display:flex;align-items:center;gap:14px;flex:none}', O + '.top h1{flex:1;margin:0;font-size:clamp(22px,4.2vh,40px);font-weight:900;color:#fff3cf;text-shadow:0 2px 0 #6b1420,0 0 16px rgba(255,190,90,.6);line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      O + '.b{border:3px solid #ffe6a6;border-radius:16px;background:linear-gradient(180deg,#d8374a,#9c1c30);color:#fff;font:inherit;font-weight:900;font-size:clamp(22px,2.9vh,28px);padding:clamp(6px,1vh,12px) clamp(16px,2vw,28px);min-height:48px;cursor:pointer;touch-action:manipulation;box-shadow:0 4px 0 #5d0d1b;white-space:nowrap}',
      O + '.b:active{transform:translateY(3px);box-shadow:0 1px 0 #5d0d1b}', O + '.b[disabled]{filter:grayscale(.8) brightness(.75);cursor:default}',
      O + '.b.g{background:linear-gradient(180deg,#2f9b68,#17633f);box-shadow:0 4px 0 #0c3a25}', O + '.b.y{background:linear-gradient(180deg,#ffd970,#eda02b);color:#4a2100;box-shadow:0 4px 0 #9a5d10}', O + '.b.n{background:rgba(20,34,60,.85);border-color:#a9c3e8;box-shadow:0 4px 0 #0b1830}',
      O + '.tag{display:inline-block;background:#ffd970;color:#4a2100;font-weight:900;border-radius:10px;padding:2px 12px;font-size:18px;white-space:nowrap}',
      O + '.fxcard{background:rgba(255,250,238,.96);color:#3b2314;border:3px solid #e0b45c;border-radius:20px;box-shadow:0 6px 20px rgba(0,0,0,.4)}',
      /* 地圖 */
      O + '.mp{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(100%,177.78vh);aspect-ratio:16/9;max-height:100%;background:center/100% 100% no-repeat;border-radius:18px}', O + '.mpg{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:clamp(6px,1.2vh,14px) clamp(8px,1.4vw,22px);pointer-events:none}', O + '.mpg button{pointer-events:auto}',
      O + '.sc{position:absolute;width:23%;height:30%;transform:translate(-50%,-50%);border:0;background:none;padding:0;cursor:pointer;color:#fff;font:inherit;touch-action:manipulation;display:flex;align-items:flex-end;justify-content:center}', O + '.sc .tx{position:relative;min-width:88%;padding:4px 10px 5px 26px;border:3px solid #ffe6a6;border-radius:14px;background:linear-gradient(180deg,rgba(150,26,42,.95),rgba(86,12,24,.95));line-height:1.2;text-align:center;box-shadow:0 4px 12px rgba(0,0,0,.55);transform:translateY(28%)}', O + '.sc .tx b{display:block;font-size:clamp(18px,2.8vh,26px);white-space:nowrap}', O + '.sc .tx i{font-style:normal;font-size:clamp(18px,2.2vh,20px);color:#ffe3a3;display:block;white-space:nowrap}',
      O + '.sc u{text-decoration:none}', O + '.sc.lk .tx{border-color:#9aa6bd;background:rgba(38,48,70,.94)}', O + '.sc.lk::before{content:"";position:absolute;inset:-4% 4% 8%;border-radius:50%;background:radial-gradient(closest-side,rgba(8,14,34,.82),rgba(8,14,34,.55) 60%,transparent)}', O + '.sc.nx .tx{animation:fxsP .8s infinite alternate;box-shadow:0 0 18px 5px #ffd970}', O + '.sc .no{position:absolute;left:-14px;top:-18px;width:38px;height:38px;border-radius:50%;background:#fff3cf;color:#7d1420;font-weight:900;font-size:23px;line-height:38px;box-shadow:0 2px 6px rgba(0,0,0,.5)}',
      O + '.sc .stp{position:absolute;right:-8px;top:-20px;background:#17633f;border:2px solid #d9ffe9;border-radius:10px;font-weight:900;font-size:18px;padding:0 8px}', O + '.stars{color:#ffd23f;letter-spacing:2px;font-size:clamp(20px,3vh,28px);text-shadow:0 1px 2px #000}', O + '.stars s{color:rgba(255,255,255,.35);text-decoration:none}',
      O + '.let{flex:none;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;justify-content:center;font-weight:800;color:#fff3cf;text-shadow:0 2px 4px #000;font-size:clamp(18px,2.4vh,22px)}', O + '.let span{background:rgba(255,246,220,.94);color:#5a3517;border-radius:8px;padding:1px 10px;text-shadow:none}', O + '.let span.q{background:rgba(16,28,60,.82);color:#dfe8f7;box-shadow:inset 0 0 0 2px rgba(223,232,247,.45)}',
      /* 對話框 */
      O + '.dl{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(4,8,20,.66);padding:10px}', O + '.db{width:min(100%,780px);max-height:100%;overflow-y:auto;padding:clamp(12px,2.4vh,28px) clamp(16px,2.6vw,36px);text-align:center;-webkit-overflow-scrolling:touch}',
      O + '.db h2{margin:0 0 8px;font-size:clamp(24px,4vh,36px);font-weight:900;color:#a01c30;line-height:1.25}', O + '.db p{margin:6px 0;font-weight:700}', O + '.bs{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:clamp(8px,1.8vh,18px)}',
      O + '.rw{display:flex;flex-wrap:wrap;gap:10px 18px;justify-content:center;margin:8px 0}', O + '.ri{display:flex;flex-direction:column;align-items:center;font-weight:900;font-size:clamp(18px,2.4vh,22px)}', O + '.ri img{height:clamp(56px,10vh,92px);object-fit:contain}',
      O + '.db>.big,' + O + '.fix>.big{margin:0 auto}', O + '.opt{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}', O + '.opt button{border:3px solid #d9b46a;background:#fff;color:#3b2314;border-radius:14px;font:inherit;font-weight:800;font-size:clamp(20px,2.8vh,25px);min-height:clamp(50px,8.6vh,74px);padding:6px 12px;cursor:pointer;touch-action:manipulation}', O + '.opt.c1{grid-template-columns:1fr}', O + '.opt button.ok{background:#c9f3d6;border-color:#1f8f55}', O + '.opt button.no{background:#ffd9d5;border-color:#c23a3a}', O + '.why{margin-top:10px;padding:8px 14px;border-radius:12px;background:#fff2cc;font-weight:700;text-align:left}',
      /* 偵探 */
      O + '.det{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1.36fr) minmax(320px,1fr);gap:clamp(6px,1vw,16px)}',
      O + '.gd{display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(3,1fr);gap:clamp(5px,.9vh,11px);min-height:0}',
      O + '.gc{position:relative;border:3px solid #e0b45c;border-radius:16px;background:linear-gradient(180deg,#fffdf6,#f7e6c4);color:#3b2314;cursor:pointer;display:flex;flex-direction:column;align-items:center;min-height:0;min-width:0;padding:2px;font:inherit;touch-action:manipulation;transition:transform .18s}',
      O + '.gc .gp{flex:1;min-height:0;width:100%;pointer-events:none}', O + '.nopic{display:flex;align-items:center;justify-content:center}', O + '.nopic img{width:60%;height:60%;object-fit:contain;opacity:.75}', O + '.gc b{font-size:clamp(18px,2.3vh,22px);line-height:1.12;padding-bottom:2px}',
      O + '.gc.off{background:linear-gradient(160deg,#8c1a2c,#560d1a);border-color:#b9874a;color:#e8bfa0;transform:scale(.94)}', O + '.gc.off .gp{filter:grayscale(1) brightness(.5);opacity:.5}', O + '.gc.off .inf{visibility:hidden}', O + '.gc.out{filter:grayscale(1);opacity:.55}',
      O + '.gc .inf{position:absolute;right:0;top:0;width:44px;height:40px;border:0;background:none;padding:0;cursor:pointer}', O + '.gc .inf::before{content:"?";display:block;width:32px;height:32px;margin:3px 3px 0 auto;border-radius:50%;background:#17633f;color:#fff;font-weight:900;font-size:21px;line-height:32px}',
      P + '.guess .gc:not(.off):not(.out){box-shadow:0 0 0 4px #ffd970,0 0 18px #ffd970;animation:fxsP 1s infinite alternate}', '@keyframes fxsP{to{transform:scale(1.03)}}',
      O + '.sd{display:flex;flex-direction:column;gap:clamp(5px,.9vh,10px);min-height:0}', O + '.kd{flex:none;display:flex;gap:10px;align-items:center;padding:4px 12px 4px 6px}', O + '.kp{flex:none;width:clamp(66px,21vh,230px);aspect-ratio:1}', O + '.kp img{width:100%;height:100%;object-fit:contain}', O + '.kd .sy{flex:1;font-weight:800;min-width:0;font-size:clamp(21px,3.3vh,28px);line-height:1.3}', O + '.kd .sy b{color:#a01c30;display:block}',
      O + '.fl{flex:none;display:flex;align-items:center;gap:8px;font-weight:900;font-size:clamp(20px,2.8vh,26px);color:#e7f6ff;text-shadow:0 2px 3px #000}', O + '.fl .sn{font-size:clamp(22px,3.4vh,32px);color:#bfeaff;letter-spacing:1px}',
      O + '.qs{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:6px;padding:6px;border-radius:16px;background:rgba(8,18,38,.72)}', O + '.q{flex:none;display:flex;justify-content:space-between;gap:8px;align-items:center;border:2px solid #8fb6e0;border-radius:12px;background:#17304f;color:#fff;font:inherit;font-weight:800;font-size:clamp(20px,3.2vh,27px);line-height:1.22;min-height:46px;padding:4px 12px;text-align:left;cursor:pointer;touch-action:manipulation}', O + '.q em{font-style:normal;flex:none;border-radius:8px;padding:0 9px;font-weight:900;background:#ffd970;color:#4a2100}', O + '.q em.y{background:#2f9b68;color:#fff}', O + '.q em.n{background:#c7374a;color:#fff}', O + '.q em.r{background:#7a86a0;color:#fff}', O + '.q.rm{border-color:#ffd970;background:#4a3414;cursor:default}',
      O + '.sb{flex:none;display:grid;grid-template-columns:1fr 1fr;gap:8px}', O + '.sb .b{padding:6px 6px;font-size:clamp(20px,2.7vh,26px)}',
      /* 工坊、修理 */
      O + '.wk{flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;padding:clamp(8px,1.6vh,18px)}', O + '.wk h3{margin:0;text-align:center;font-size:clamp(22px,3.2vh,30px);color:#a01c30;line-height:1.25}', O + '.row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}',
      O + '.chip{border:3px solid #c9964a;border-radius:14px;background:#fff;color:#3b2314;font:inherit;font-weight:900;font-size:clamp(20px,2.8vh,25px);min-height:50px;padding:6px 18px;cursor:grab;touch-action:none}', O + '.chip.on{visibility:hidden}', O + '.slot{border:3px dashed #b98c4c;border-radius:14px;min-height:clamp(46px,8vh,64px);display:flex;align-items:center;gap:10px;padding:4px 12px;font-weight:900;font-size:clamp(20px,2.8vh,25px);background:rgba(255,255,255,.55);min-width:min(200px,28%);cursor:pointer;justify-content:center}', O + '.slot.f{border-style:solid;background:#fff}', O + '.slot.bad{border-color:#d33;background:#ffdcd8}', O + '.slot.good{border-color:#1f8f55;background:#d5f6e0}',
      O + '.wk2{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:14px;align-content:center}', O + '.wk2 .col{display:flex;flex-direction:column;gap:8px;justify-content:center}', O + '.wk2 .slot{justify-content:flex-start;text-align:left}', O + '.num{flex:none;width:36px;height:36px;border-radius:50%;background:#a01c30;color:#fff;text-align:center;line-height:36px}',
      O + '.big{width:clamp(110px,28vh,250px);aspect-ratio:1;position:relative;flex:none}', O + '.fix{flex:1;min-height:0;display:flex;gap:20px;align-items:center;justify-content:center}', O + '.fix .opt{flex:1;max-width:620px;margin:0}', O + '.dot{position:absolute;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;border:4px solid #fff;background:#ffb52e;color:#4a2100;font-weight:900;font-size:24px;padding:0;cursor:pointer;opacity:.4;touch-action:manipulation}', O + '.dot.on{opacity:1;box-shadow:0 0 0 6px rgba(255,200,60,.5);animation:fxsP .5s infinite alternate}', O + '.dot.ok{background:#2f9b68;color:#fff;opacity:.9}',
      /* 裝箱 */
      O + '.pk{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:14px}', O + '.bx{position:relative;align-self:center;justify-self:center;border:8px solid #8a5426;border-radius:14px;background:#f1d9ae;box-shadow:inset 0 0 0 3px #c08a4c,0 10px 24px rgba(0,0,0,.5)}', O + '.bx .cl{position:absolute;border:1px dashed rgba(120,70,20,.35)}', O + '.bx .snw{position:absolute;left:-8px;right:-8px;top:100%;margin-top:8px;text-align:center;border-radius:12px;background:linear-gradient(180deg,#fff,#cfe9ff);color:#1d4a78;font-weight:900;font-size:18px;line-height:28px}',
      O + '.pc{position:absolute;border:3px solid #a8672a;border-radius:12px;background:linear-gradient(160deg,#fffdf5,#ffe9bd);display:flex;align-items:center;justify-content:center;touch-action:none;cursor:grab;color:#3b2314}', O + '.pc .gp{width:96%;height:92%;pointer-events:none}', O + '.pc.bad{border-color:#e02b2b;box-shadow:0 0 0 4px rgba(255,60,60,.6)}', O + '.pc .mk{position:absolute;left:0;bottom:0;border-radius:8px;font-size:18px;font-weight:900;line-height:1.15;padding:1px 6px;color:#fff;background:#b3541e}', O + '.pc .mk.w{background:#2068a8;left:auto;right:0}', O + '.tray{position:relative;min-height:0;border-radius:16px;background:rgba(8,18,38,.62)}',
      /* 說反話 */
      O + '.el3{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:10px 0}', O + '.e3{padding:10px;border-radius:16px;border:3px solid #d9b46a;background:#fff;font-weight:800;display:flex;flex-direction:column;align-items:center;gap:6px;color:#3b2314;font-size:clamp(19px,2.6vh,23px)}', O + '.e3 img{height:clamp(50px,13vh,120px);object-fit:contain}', O + '.e3 b{color:#17633f}',
      O + '.coach{position:absolute;z-index:20;left:50%;bottom:14px;transform:translateX(-50%);width:min(92%,760px);padding:8px 18px;font-weight:800;text-align:center;border-color:#2f9b68}', '.fxs-gh{position:fixed!important;z-index:9999;pointer-events:none;margin:0!important;opacity:.92;transform:scale(1.05)}',
      'body.fxs-on #log-toggle-btn,body.fxs-on #adv-battle-help-fab{display:none!important}',
      '#fxs-enter-btn{width:100%;min-height:74px;margin-top:8px;margin-bottom:8px;padding:8px 14px;border:4px solid #ffe6a6;border-radius:16px;background:linear-gradient(135deg,#c42a3e,#7d1420 55%,#17633f);color:#fff;font-family:inherit;font-size:30px;font-weight:900;letter-spacing:2px;cursor:pointer;text-shadow:0 2px 3px #000,0 0 10px rgba(0,0,0,.6);box-shadow:0 4px 18px rgba(196,42,62,.55);background-size:cover;background-position:center;line-height:1.25}', '#fxs-enter-btn.art{border:0;box-shadow:none;background-color:transparent;background-size:100% 100%;padding:14px 5% 14px 33%;min-height:112px;font-size:clamp(24px,2.5vw,32px)}', '#fxs-enter-btn small{font-size:20px;color:#ffe9ad;letter-spacing:0;margin-left:8px;white-space:nowrap}',
      /* 新版冒險首頁(#advB):放在看得到的「開始整隊」正下方;入口出現時「開始整隊」縮一點往上讓位,活動沒開 ⇒ 版面完全不變 */
      '#advB.fxs-has .advB-go{transform:scale(calc(var(--k) * .78));bottom:calc(var(--rowB) + var(--rowH) + 14px + 124px * var(--k))}',
      '#advB #fxs-enter-btn{position:absolute;right:41px;bottom:calc(var(--rowB) + var(--rowH) + 14px);width:374px;height:112px;min-height:0;margin:0;box-sizing:border-box;padding:6px 16px 6px 132px;font-size:35px;line-height:1.12;letter-spacing:1px;transform-origin:100% 100%;transform:scale(var(--k));pointer-events:auto;touch-action:manipulation;white-space:nowrap}',
      '#advB #fxs-enter-btn small{position:absolute;left:4px;top:-8px;margin:0;padding:2px 12px;border-radius:12px;background:#ffd970;color:#4a2100;text-shadow:none;font-size:27px;line-height:1.15}', 'body.gc-short #advB #fxs-enter-btn{font-size:46px;line-height:1.05;letter-spacing:0;padding:4px 10px 4px 128px}',
      'body.gc-tall #adventure-overlay.advB.advB-pn #advB #fxs-enter-btn,#adventure-overlay.advB.advB-pn-ms #advB #fxs-enter-btn{display:none!important}',
      /* ★ 修一修、說反話:平板以上把圖和選項放大,不留一大片空白 */
      '@media (min-height:600px){' + O + '.fix>.big{width:min(44vh,36vw)}' + O + '.fix .opt{max-width:760px;gap:16px}' + O + '.fix .opt button{font-size:clamp(22px,3.3vh,34px);min-height:clamp(64px,13vh,132px)}' + O + '.el3{gap:clamp(12px,1.6vw,26px);width:100%}' + O + '.e3{padding:clamp(10px,2.4vh,28px) 10px;gap:clamp(6px,1.4vh,16px);font-size:clamp(20px,3vh,32px)}' + O + '.e3 img{height:clamp(90px,24vh,270px)}' + '}',
      /* ★ 電腦大螢幕(1920×1080、投影):原本字級上限是給平板的,整體再放大約 1.2 倍 */
      '@media (min-width:1500px) and (min-height:820px){' + P + '{font-size:28px}' + O + '.top h1{font-size:48px}' + O + '.b{font-size:33px;padding:12px 32px}' + O + '.db{width:min(100%,1040px)}' + O + '.fix .opt{max-width:940px}' + O + '.db h2{font-size:44px}' + O + '.db p{margin:10px 0}' + O + '.ri{font-size:27px}' + O + '.ri img{height:120px}' + O + '.opt button{font-size:30px;min-height:88px}' + O + '.let{font-size:27px}' + O + '.sc .tx b{font-size:32px}' + O + '.sc .tx i{font-size:25px}' + O + '.sc .no{width:48px;height:48px;line-height:48px;font-size:29px}' + O + '.sc .tx{padding-left:36px}' + O + '.sc .stp{font-size:23px}' + O + '.gc b{font-size:27px}' + O + '.q{font-size:36px;min-height:66px;padding:5px 16px}' + O + '.kd .sy{font-size:36px}' + O + '.fl{font-size:36px}' + O + '.sb .b{font-size:36px}' + O + '.wk h3{font-size:37px}' + O + '.chip{font-size:31px;min-height:62px}' + O + '.slot{font-size:31px;min-height:76px}' + O + '.num{width:46px;height:46px;line-height:46px}' + O + '.pc .mk{font-size:23px}' + O + '.tag{font-size:23px}' + O + '.coach{width:min(92%,1000px)}' + '}',
      /* 直立平板:地圖較小,地名縮一點才不會壓到編號 */
      '@media (orientation:portrait){' + O + '.kd{flex-direction:column;gap:2px;padding:6px 10px;text-align:center}' + O + '.kd .sy{flex:none;font-size:22px}' + O + '.kp{width:min(20vh,30vw)}' + O + '.det{grid-template-columns:minmax(0,1.2fr) minmax(320px,1fr)}' + O + '.sc .tx b{font-size:clamp(16px,2.35vw,22px)}' + O + '.sc .tx i{font-size:clamp(16px,2.2vw,19px)}' + O + '.sc .no{width:30px;height:30px;line-height:30px;font-size:19px;left:-8px;top:-22px}' + O + '.fix{flex-direction:column}' + O + '.fix .opt{width:100%;flex:none}' + O + '.fix>.big{width:min(38vh,60vw)}' + '}',
      '@media (max-height:480px){' + P + '{font-size:18px;line-height:1.28}' + O + '.top h1{font-size:22px}' + O + '.gd{grid-template-columns:repeat(6,1fr);grid-template-rows:repeat(2,1fr)}' + O + '.det{grid-template-columns:minmax(0,1.75fr) minmax(280px,1fr)}' + O + '.gc b{letter-spacing:-.05em}' + O + '.b{min-height:44px;padding:3px 14px;font-size:22px}' + O + '.sb .b{font-size:20px;min-height:42px;padding:2px 4px}' + O + '.kp{width:66px}' + O + '.kd .sy{font-size:19px;line-height:1.25}' + O + '.q{font-size:19px;min-height:38px;padding:1px 10px}' + O + '.qs{padding:4px;gap:4px}' + O + '.chip{min-height:40px;font-size:19px;padding:2px 12px}' + O + '.slot{min-height:40px;font-size:19px;padding:1px 10px}' + O + '.wk{gap:6px;padding:6px 12px}' + O + '.fl .t{display:none}' + O + '.sc .tx{padding:2px 16px 3px 22px}' + O + '.sc u{display:none}' + O + '.opt button{min-height:46px;font-size:19px}' + O + '.dl{padding:4px}' + O + '.db{padding:8px 18px;width:min(100%,820px)}}'
    ].join('\n');
    document.head.appendChild(st);
  }
  function openOv(){
    css(); if(S.ov && S.ov.isConnected) return S.ov;
    var o = S.ov = document.createElement('div'); o.id = 'mainstory-fest'; o.dataset.lxpsNoPczoom = '1';   /* 大螢幕字級由下面 CSS 自己放大;整窗 zoom 會讓拖曳零件的座標跑掉 */ document.body.appendChild(o); return o;
  }
  function page(bg, html){
    var o = openOv(); document.body.classList.add('fxs-on'); o.className = ''; o.style.display = ''; o.style.background = '';
    o.style.backgroundImage = 'url("' + artUrl(bg) + '")';
    o.innerHTML = '<div class="pg">' + html + '</div>'; return o;
  }
  function $(q){ return S.ov ? S.ov.querySelector(q) : null; }
  function $$(q){ return S.ov ? Array.prototype.slice.call(S.ov.querySelectorAll(q)) : []; }
  function closeOv(){
    if(S.ov){ S.ov.remove(); S.ov = null; } S.run = null; document.body.classList.remove('fxs-on');
    try{ W._msExt && W._msExt.endScene(); }catch(_){}
    bgm('bgm-adv-scene');
  }
  /* 訊息框;回傳按了第幾顆 */
  function dialog(title, html, btns, onReady){
    return new Promise(function(res){
      if(!S.ov) return res(-1);
      var d = el('<div class="dl"><div class="db fxcard"><h2>' + title + '</h2>' + html + (btns && btns.length ? '<div class="bs">' + btns.map(function(b, i){ return '<button class="b ' + (i ? 'n' : 'g') + '" data-i="' + i + '">' + b + '</button>'; }).join('') + '</div>' : '') + '</div></div>');
      S.ov.appendChild(d);
      var done = function(i){ d.remove(); res(i); };
      Array.prototype.forEach.call(d.querySelectorAll('.bs [data-i]'), function(b){ b.onclick = function(){ sfx('sfx-sel', .5); done(+b.getAttribute('data-i')); }; });
      if(onReady) onReady(d, done);
    });
  }
  function gmTag(){ return S.trial ? '<span class="tag">GM 試玩</span>' : ''; }
  function starHtml(n){ var h = '<span class="stars">'; for(var i = 1; i <= 3; i++) h += i <= n ? '★' : '<s>★</s>'; return h + '</span>'; }
  function clock(s){ return Math.floor(s / 60) + ' 分 ' + (s % 60) + ' 秒'; }

  /* 拖放:down 在 e 上,移動超過 8px 才算拖(給 drop(x,y));否則當點一下(tap) */
  function drag(e, tap, drop){
    e.addEventListener('pointerdown', function(ev){
      if(ev.button) return; ev.preventDefault();
      var x0 = ev.clientX, y0 = ev.clientY, r = e.getBoundingClientRect(), gh = null, id = ev.pointerId;
      function mv(m){
        if(m.pointerId !== id) return;
        if(!gh){ if(Math.abs(m.clientX - x0) + Math.abs(m.clientY - y0) < 8) return;
          gh = e.cloneNode(true); gh.classList.add('fxs-gh'); gh.style.width = r.width + 'px'; gh.style.height = r.height + 'px'; S.ov.appendChild(gh); e.style.opacity = '.3'; }
        gh.style.left = (r.left + m.clientX - x0) + 'px'; gh.style.top = (r.top + m.clientY - y0) + 'px';
      }
      function up(m){
        if(m.pointerId !== id) return;
        document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
        e.style.opacity = ''; if(gh) gh.remove();
        if(m.type === 'pointercancel') return;
        if(gh) drop(m.clientX, m.clientY, r.left + m.clientX - x0, r.top + m.clientY - y0); else tap();
      }
      document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    });
  }
  function under(x, y, sel){ var e = document.elementFromPoint(x, y); return e && e.closest ? e.closest(sel) : null; }

  /* 劇情:一段接一段播完 */
  function story(scenes){
    return new Promise(function(res){
      var X0 = W._msExt; if(!X0){ res(); return; }
      var i = 0;
      (function step(){
        if(i >= scenes.length){ X0.endScene(); res(); return; }
        var s = scenes[i++], a = ART[s.img] || {};
        X0.playScene({ img: a.src || (ART_LIST[s.img] || ['', ''])[1], bgm: s.bgm, lines: s.lines }, step);
      })();
    });
  }
  function stScene(n, part, bg){ return story([{ img:'st' + n, bgm:bg, lines:ST_LINES[n - 1][part] }]); }

  /* ═════════ 十、地圖 ═════════ */
  async function open(){
    if(S.B && !advOn()) dropBattle();                            // 剛按「重新開始／離開戰場」就馬上再進來
    if(S.ov && S.ov.isConnected) return;
    S.trial = isGM();
    if(!S.trial && !liveOn()){ toast('聖誕活動關卡現在沒有開放'); syncBtn(); return; }
    if(!W._msExt || !W.FEST_XMAS_QUIZ){ toast('聖誕關卡還沒下載完，請稍後再試'); return; }
    openOv(); page('map', '<div class="top"><h1>聖誕老人消失的世界</h1></div><div class="map" style="display:flex;justify-content:center;font-size:28px;font-weight:900">雪橇準備中……</div>');
    sfx('sfx-confirm2', .5); try{ F().preSnd(); }catch(_){} bgm(mapBgm());
    var u = uid(), rd = await Promise.all([loadProg(), loadArt(), S.trial ? true : clockOk(1)]);
    if(!S.ov) return;
    if(uid() !== u){ closeOv(); return; }
    if(!S.trial && !liveOn()){ closeOv(); toast('聖誕活動關卡現在沒有開放'); syncBtn(); return; }     // 對完伺服器時間才知道其實還沒開
    if(!S.trial && u && !rd[0]){
      var a = await dialog('還沒連上雲端', '<p>讀不到你的關卡進度。為了不弄亂紀錄，請再試一次。</p>', ['再試一次', '離開']);
      closeOv(); if(a === 0) open(); return;
    }
    if(!prog().p){ await story(STORY.pro); if(!S.ov) return; prog().p = 1; saveProg(); bgm(mapBgm()); }
    map(); await claimSock(); if(!S.ov) return; await catchUp();
    if(S.ov && !S.B && !S.run && !S.trial && uid() === u && all5() && !prog().e){ await ending(false); if(S.ov){ bgm(mapBgm()); map(); } }   // 上次結局沒看完
  }
  /* 五關戰鬥曲(老師 2026-12-24 指定 Suno 聖誕緊湊活潑版):檔案放進 fest/xmas/ 後把檔名填進 BTL_BGM 就會輪流用;還沒有檔案時照舊用原本的頭目曲 */
  var BTL_BGM = ['bgm_battle1.mp3', 'bgm_battle2.mp3'];
  /* ★ v5.881.0 五國關卡曲(老師 2026-12-24:各國聖誕風格、保留原版主旋律):有檔名就播聖誕版,空字串 ⇒ 播那個國家原本的曲子 */
  var STG_BGM = ['bgm_stage1.mp3', 'bgm_stage2.mp3', 'bgm_stage3.mp3', 'bgm_stage4.mp3', 'bgm_stage5.mp3'], STG_OLD = ['bgm-taiwan-intro', 'bgm-japan-menu', 'bgm-egypt-menu', 'bgm-treasure-gallery', 'bgm-menu-02'];
  function stageBgm(n){
    var f = STG_BGM[n - 1]; if(!f) return STG_OLD[n - 1];
    var id = 'bgm-fxs-stage-' + n;
    if(!document.getElementById(id)){ var a = document.createElement('audio'); a.id = id; a.preload = 'none'; a.loop = true; a.src = './fest/xmas/' + f; document.body.appendChild(a); }
    return id;
  }
  function battleBgm(n){
    if(!BTL_BGM.length) return ['bgm-boss-01', 'bgm-japan-boss', 'bgm-egypt-boss', 'bgm-boss-02', 'bgm-boss-darkorb'][n - 1];
    var i = (n - 1) % BTL_BGM.length, id = 'bgm-fxs-battle-' + i;
    if(!document.getElementById(id)){ var a = document.createElement('audio'); a.id = id; a.preload = 'none'; a.loop = true; a.src = './fest/xmas/' + BTL_BGM[i]; document.body.appendChild(a); }
    return id;
  }
  function mapBgm(){ try{ var b = W._lxpsFestBgm && W._lxpsFestBgm(); if(b) return b; }catch(_){} return 'bgm-menu-01'; }
  function map(){
    S.run = null; var p = prog(), c = cloud();
    var h = '<div class="top"><h1>聖誕老人消失的世界</h1>' + gmTag() + '<button class="b n" data-a="story">再看劇情</button><button class="b" data-a="x">離開</button></div>', isl = '', nx = true;
    STAGES.forEach(function(s, i){
      var n = i + 1, why = canPlay(n), b = p.b[n], go = !why && !cleared(n) && nx; if(go) nx = false;
      isl += '<button class="sc' + (why ? ' lk' : '') + (go ? ' nx' : '') + '" data-n="' + n + '" style="left:' + s.at[0] + '%;top:' + s.at[1] + '%"><div class="tx"><span class="no">' + n + '</span>' + (cleared(n) ? '<span class="stp">通關</span>' : '') +
        '<b><u>' + s.c + '・</u>' + s.t + '</b>' + (why ? '<i>' + why + '</i>' : (b ? starHtml(b[0]) : '<i>' + s.mode + '</i>')) + '</div></button>';
    });
    h = '<div class="mp" style="background-image:url(&quot;' + artUrl('map') + '&quot;)">' + isl + '</div><div class="mpg">' + h + '<div class="let">爺爺的信：' + LETTER.map(function(t, i){ return cleared(i + 1) ? '<span>' + t + '</span>' : '<span class="q">？？？</span>'; }).join('') + '</div></div>';
    page('map', h).style.background = 'linear-gradient(#0a1240,#1b2f86)';
    $('[data-a=x]').onclick = function(){ sfx('sfx-cancel', .5); closeOv(); };
    $('[data-a=story]').onclick = async function(){
      var bt = ['序幕']; if(p.e || S.trial) bt.push('結局'); bt.push('返回');
      var k = await dialog('再看一次劇情', '<p>想看哪一段呢？</p>', bt);
      if(k < 0 || k === bt.length - 1) return;
      if(bt[k] === '結局') await ending(true); else await story(STORY.pro);
      if(S.ov){ bgm(mapBgm()); map(); }
    };
    $$('.sc').forEach(function(b){ b.onclick = function(){ stageCard(+b.getAttribute('data-n')); }; });
    if(!S.trial && uid() && [1,2,3,4,5].every(cleared) && !p.e){ ending(false).then(function(){ if(S.ov){ bgm(mapBgm()); map(); } }); }
    void c;
  }
  async function stageCard(n){
    var why = canPlay(n), s = STAGES[n - 1], b = prog().b[n], c = cloud(), first = !cleared(n), pend = S.pend && S.pend[n] && S.pend[n].uid === uid() && S.pend[n];
    if(why){ sfx('sfx-cancel', .4); dialog('第 ' + n + ' 關 ' + s.t, '<p>' + why + '</p>', ['知道了']); return; }
    sfx('sfx-sel', .5);
    var h = '<p><b>' + s.mode + '</b>：' + s.tip + '</p>' + (b ? '<p>最佳紀錄　<span style="color:#d08a00">' + '★'.repeat(b[0]) + '</span>　剩下 ' + b[1] + ' 片雪花　' + clock(b[2]) + '</p>' : '')
      + (S.trial ? '<p>GM 試玩：不寫進度、不發獎，題目也不計入獎章。</p>' : first || (c && !c.got[n]) ? '<p>第一次通關可以得到</p>' + itemsHtml(s.rw) + (uid() ? '' : '<p>登入後才能領獎勵喔！</p>') : '<p>每天前 3 次重玩通關，各得知識幣 2000（五關合計）。挑戰難度第一次獲勝，' + (c && c.hard[n] ? '這一關已經領過囉。' : '再多得知識幣 30000（每關只能領一次）！') + '</p>');
    var bt = pend ? ['直接挑戰精靈', '重新開始', '返回'] : first ? ['出發！', '返回'] : ['看劇情玩', '略過劇情', '返回'];
    var k = await dialog('第 ' + n + ' 關　' + s.c + '・' + s.t, h, bt);
    if(k < 0 || k === bt.length - 1) return;
    if(canPlay(n)){ map(); return; }                          // 剛好被關掉
    if(pend && k === 0){ S.run = pend; prefight(n); return; }
    run(n, !first && !pend && k === 1);
  }

  /* ═════════ 十一、一關的流程 ═════════ */
  async function run(n, skip){
    var R = S.run = { n:n, skip:skip, kids:[], fl:0, miss:0, t0:Date.now(), used:{}, gifts:[], uid:uid() };
    function dead(){ return S.run !== R || !S.ov; }
    if(!skip){ await stScene(n, 'a', stageBgm(n)); if(dead()) return; }
    bgm(stageBgm(n));
    for(var k = 0; k < 3; k++){
      var r = await detective(R, k); if(dead() || !r) return;
      R.fl += r.left; R.miss += r.miss; R.gifts.push(r.g);
      if(n === 2){ R.miss += await workshop(r.g, k, n); if(dead()) return; }
      if(n === 3){ R.miss += await repair(r.g, k, n); if(dead()) return; }
    }
    if(n === 4){ R.miss += await packing(R); if(dead()) return; }
    R.sec = Math.round((Date.now() - R.t0) / 1000);
    R.star = R.miss <= 1 && R.fl >= 4 ? 3 : R.miss <= 4 ? 2 : 1;
    for(var z = 0; z < R.star; z++) setTimeout(fsnd, 120 + z * 190, 'snow', .8 + z * .14);
    await dialog('願望都找到了！', '<p style="color:#e09a00;font-size:44px;line-height:1">' + '★'.repeat(R.star) + '</p><p>剩下 ' + R.fl + ' 片雪花　用時 ' + clock(R.sec) + '</p><p>' + (R.star === 3 ? '推理得太漂亮了！戰鬥開始時，全隊得到護盾和 1 點能量。' : R.star === 2 ? '做得很好！戰鬥開始時，多 1 點能量。' : '願望都送到了！戰鬥開始時，全隊得到小護盾。') + '</p>', ['繼續']);
    if(dead()) return;
    if(!skip){ await stScene(n, 'b', stageBgm(n)); if(dead()) return; }
    prefight(n);
  }

  /* ── 願望偵探:出題(保證分得出來、而且用聰明的問法 5 片雪花以內一定問得到) ── */
  function depth(set, qs, lim){
    if(set.length <= 1) return 0; if(lim <= 0) return 99;
    var best = 99, c = qs.map(function(q){ return [q, Math.abs(set.length / 2 - set.filter(function(g){ return has(g, q); }).length)]; }).sort(function(a, b){ return a[1] - b[1]; });
    for(var i = 0; i < Math.min(5, c.length); i++){
      var q = c[i][0], y = set.filter(function(g){ return has(g, q); }); if(!y.length || y.length === set.length) continue;
      var z = set.filter(function(g){ return !has(g, q); });
      var d = 1 + Math.max(depth(y, qs, best - 2 < lim - 1 ? best - 2 : lim - 1), depth(z, qs, best - 2 < lim - 1 ? best - 2 : lim - 1));
      if(d < best) best = d; if(best <= Math.ceil(Math.log(set.length) / Math.LN2)) break;
    }
    return best;
  }
  function makeCase(n, used){
    var pool = GIFTS, tgt = GIFTS.filter(function(g){ return !used[g.id] && (n === 2 ? CRAFT[g.id] : n === 3 ? REPAIR[g.id] : true); });
    for(var t = 0; t < 400; t++){
      var g = pickOne(tgt), set = shuf([g].concat(shuf(pool.filter(function(x){ return x !== g; })).slice(0, 11)));
      var use = AKEYS.filter(function(k){ var c = set.filter(function(x){ return has(x, k); }).length; return c >= 2 && c <= 10; });
      if(use.length < 9) continue;
      var qs = shuf(use).slice(0, 9), sig = {};
      set.forEach(function(x){ sig[qs.map(function(k){ return has(x, k) ? 1 : 0; }).join('')] = 1; });
      if(Object.keys(sig).length !== 12 || depth(set, qs, 5) > 5) continue;
      return { g:g, set:set, qs:qs, extra:AKEYS.filter(function(k){ return qs.indexOf(k) < 0; }) };
    }
    return null;
  }
  /* 誰說反話:三句互相指認,正好一位說反話時只有一種可能 */
  function makeLiar(){
    for(var t = 0; t < 500; t++){
      var says = [0, 1, 2].map(function(i){ var o = [0, 1, 2].filter(function(x){ return x !== i; }); return { who:pickOne(o), liar:Math.random() < .5 }; });
      var ok = [0, 1, 2].filter(function(L0){ return says.every(function(s, i){ var truth = (s.who === L0) === s.liar; return i === L0 ? !truth : truth; }); });
      if(ok.length === 1) return { says:says, liar:ok[0] };
    }
    return { says:[{ who:1, liar:true }, { who:2, liar:false }, { who:0, liar:true }], liar:1 };
  }
  /* 出題:沒答對過的優先,這一輪不重複。★ v5.883.0 老師 12-24:六成聖誕(典故/特色/藝術)、二成五各國節慶、其餘才是做禮物與愛惜物品;每關只出自己那 60 題 */
  var QG = { H:0, S:0, A:0, T:0, W:1 };
  function quizFor(n, ids){
    function pool(f){ return W.FEST_XMAS_QUIZ.filter(function(q){ return q._st === n && !ids[q.id] && (!f || f(q)); }); }
    var x = Math.random(), g = x < .6 ? 0 : x < .85 ? 1 : 2, all = pool(function(q){ var c = QG[q._cat]; return (c === undefined ? 2 : c) === g; });
    if(!all.length) all = pool();
    if(!all.length){ Object.keys(ids).forEach(function(k){ delete ids[k]; }); all = pool(); }
    try{ if(typeof W._lxpsQUnseen === 'function') all = W._lxpsQUnseen(all); }catch(_){}
    var q = pickOne(all); ids[q.id] = 1; return q;
  }
  var _asked = {};
  function askQuiz(n){
    var q = quizFor(n, _asked), right = q.options['ABCD'.indexOf(q.answer)], op = shuf(q.options);
    return dialog('知識題', '<p style="font-size:clamp(21px,3.1vh,28px)">' + esc(q.question) + '</p><div class="opt">' + op.map(function(o, i){ return '<button data-o="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div><div class="ft"></div>', null, function(d, done){
      Array.prototype.forEach.call(d.querySelectorAll('[data-o]'), function(b){
        b.onclick = function(){
          if(d._d) return; d._d = 1; var ok = op[+b.getAttribute('data-o')] === right;
          Array.prototype.forEach.call(d.querySelectorAll('[data-o]'), function(x){ x.disabled = true; if(op[+x.getAttribute('data-o')] === right) x.className = 'ok'; else if(x === b) x.className = 'no'; });
          sfx(ok ? 'sfx-quiz-correct' : 'sfx-quiz-wrong', .6);
          if(!S.trial) try{ W._quizAcc && W._quizAcc.record(q, ok, 'battle'); }catch(_){}
          d.querySelector('.ft').innerHTML = '<div class="why"><b>' + (ok ? '答對了！' : '答案是「' + esc(right) + '」。') + '</b>' + esc(q._examWhy) + '</div><div class="bs"><button class="b g">知道了</button></div>';
          var nx = d.querySelector('.ft .b'); nx.onclick = function(){ done(ok); }; try{ nx.scrollIntoView({ block:'end' }); }catch(_){}
        };
      });
    });
  }
  function kidPrefix(R, k, yes){ return KIDS[R.n - 1][k][yes ? 2 : 3]; }

  async function detective(R, k){
    var n = R.n, kid = KIDS[n - 1][k], C = makeCase(n, R.used); R.used[C.g.id] = 1;
    var T = R.cur = { C:C, left:5, miss:0, off:{}, out:{}, clue:[], ask:{}, quiz:0, guess:false, warn:false, liar:null };
    if(n === 5){ T.liar = makeLiar(); if(!(await liarPuzzle(R, k, T))) return null; }
    return new Promise(function(res){
      T.res = res;
      page('st' + n, '<div class="top"><h1>' + STAGES[n - 1].t + '　' + kid[0] + '的願望 ' + (k + 1) + '/3</h1>' + gmTag() + '<button class="b n" data-a="x">離開</button></div>' +
        '<div class="det"><div class="gd"></div><div class="sd"><div class="kd fxcard">' + kidPic(n - 1, k) + '<div class="sy"><b>' + kid[0] + '</b><span></span></div></div>' +
        '<div class="fl"><span class="sn"></span><span class="t">問一個問題用 1 片</span></div><div class="qs"></div>' +
        '<div class="sb"><button class="b y" data-a="quiz"></button><button class="b g" data-a="guess"></button></div></div></div>');
      say('我心裡有一個願望。問問我吧！');
      draw(R, k, T);
      $('[data-a=x]').onclick = function(){ quit(); };
      $('[data-a=quiz]').onclick = function(){ doQuiz(R, k, T); };
      $('[data-a=guess]').onclick = function(){ T.guess = !T.guess; sfx('sfx-sel', .5); draw(R, k, T); };
      if(n === 1 && k === 0 && !R.skip) coach(['先在右邊選一個問題問孩子。', '聽完回答，點一下「不可能」的禮物，把它翻過去。', '想知道禮物的特徵，就點右上角的問號。', '剩下一個時，按「我猜到了」，再點那個禮物！']);
    });
  }
  function coach(list){
    var i = 0, c = el('<div class="coach fxcard"></div>'); if(!S.ov) return; S.ov.appendChild(c);
    (function show(){ if(i >= list.length){ c.remove(); return; } c.innerHTML = '<span></span> <button class="b g" style="min-height:44px;padding:2px 18px;margin-left:10px">' + (i === list.length - 1 ? '開始' : '下一步') + '</button>'; c.firstChild.textContent = list[i]; c.querySelector('button').onclick = function(){ i++; sfx('sfx-sel', .4); show(); }; })();
  }
  function say(t){ var e = $('.kd .sy span'); if(e) e.textContent = t; }
  async function quit(){ var k = await dialog('要離開這一關嗎？', '<p>這一次的解謎進度不會保留。</p>', ['繼續玩', '離開']); if(k === 1){ bgm(mapBgm()); map(); } }
  function draw(R, k, T){
    if(!S.ov) return;
    var C = T.C, g = $('.gd'), alive = C.set.filter(function(x){ return !T.off[x.id] && !T.out[x.id]; });
    S.ov.className = T.guess ? 'guess' : '';
    g.innerHTML = C.set.map(function(x, i){ return '<div class="gc' + (T.off[x.id] ? ' off' : '') + (T.out[x.id] ? ' out' : '') + '" data-i="' + i + '">' + giftPic(x, 'gp') + '<b>' + x.n + '</b><button class="inf" aria-label="特徵"></button></div>'; }).join('');
    $$('.gc').forEach(function(e){
      var x = C.set[+e.getAttribute('data-i')];
      e.onclick = function(ev){ if(ev.target.className === 'inf') return info(x, C); tapGift(R, k, T, x); };
    });
    $('.fl .sn').textContent = '❄'.repeat(T.left) || '沒有雪花了';
    $('.qs').innerHTML = C.qs.map(function(q){
      var a = T.ask[q], m = a ? (a.blur ? '<em class="r">？？？</em>' : '<em class="' + (a.v ? 'y' : 'n') + '">' + (T.liar ? LIARS[a.by] + '說' : '') + (a.v ? '是' : '不是') + '</em>') : '<em>❄1</em>';
      return '<button class="q" data-q="' + q + '">' + ATTR[q].q + m + '</button>';
    }).join('') + T.clue.map(function(c){ return '<div class="q rm">' + (c.blur ? '房間線索　？？？' : ATTR[c.k].s + '<em class="' + (c.v ? 'y' : 'n') + '">' + (c.v ? '是' : '不是') + '</em>') + '</div>'; }).reverse().join('');
    $$('.qs [data-q]').forEach(function(b){ b.onclick = function(){ ask(R, k, T, b.getAttribute('data-q')); }; });
    var qb = $('[data-a=quiz]'); qb.textContent = T.quiz >= 5 ? '知識題用完了' : '知識題 ' + (5 - T.quiz) + ' 題'; qb.disabled = T.quiz >= 5;
    var gb = $('[data-a=guess]'); gb.textContent = T.guess ? '再想一下' : '我猜到了！'; if(alive.length === 1 && !T.guess) gb.style.boxShadow = '0 0 0 5px #ffd970,0 0 24px #ffd970';
  }
  function info(x, C){
    sfx('sfx-sel', .4);
    dialog(x.n, '<div style="display:flex;gap:18px;align-items:center;justify-content:center;flex-wrap:wrap">' + giftPic(x, 'big') + '<div style="text-align:left;font-weight:800;display:grid;grid-template-columns:auto auto;gap:2px 18px">' + C.qs.map(function(q){ return '<span>' + ATTR[q].s + '</span><span style="color:' + (has(x, q) ? '#17803f' : '#b0303c') + '">' + (has(x, q) ? '是' : '不是') + '</span>'; }).join('') + C.extra.filter(function(q){ return has(x, q); }).map(function(q){ return '<span>' + ATTR[q].s + '</span><span style="color:#17803f">是</span>'; }).join('') + '</div></div>', ['知道了']);
  }
  function ask(R, k, T, q){
    var a = T.ask[q], real = has(T.C.g, q);
    if(a && !a.blur){ say(sayText(R, k, T, q, a)); return; }
    if(T.left <= 0){ sfx('sfx-cancel', .4); say('雪花用完了。答一題知識題，就能再得到一片！'); return; }
    T.left--; var by = T.liar ? rnd(3) : -1, v = T.liar && by === T.liar.liar ? !real : real;
    T.ask[q] = { v:v, by:by }; fsnd('ask', v ? 1.1 : .9);
    say(sayText(R, k, T, q, T.ask[q])); draw(R, k, T);
  }
  function sayText(R, k, T, q, a){ return (T.liar ? LIARS[a.by] + '傳話說：' : kidPrefix(R, k, a.v)) + (a.v ? ATTR[q].y : ATTR[q].n); }
  async function doQuiz(R, k, T){
    if(T.quiz >= 5) return; T.quiz++;
    var ok = await askQuiz(R.n); if(S.run !== R || !S.ov) return;
    if(ok){
      T.left++;
      var bl = T.clue.concat(Object.keys(T.ask).map(function(q){ return T.ask[q]; })).filter(function(c){ return c.blur; })[0], txt = '得到 1 片雪花！'; fsnd('snow');
      if(bl){ bl.blur = false; txt += '模糊的線索也看清楚了！'; }
      var alive = T.C.set.filter(function(x){ return !T.off[x.id] && !T.out[x.id]; }), known = {}; T.clue.forEach(function(c){ known[c.k] = 1; });
      var cand = T.C.extra.concat(T.C.qs.filter(function(q){ return !T.ask[q]; })).filter(function(q){ return !known[q]; });
      cand.sort(function(a, b){ function sc(q){ var y = alive.filter(function(x){ return has(x, q); }).length; return Math.min(y, alive.length - y); } return sc(b) - sc(a); });
      if(cand[0]){ var v = has(T.C.g, cand[0]); T.clue.push({ k:cand[0], v:v }); txt += '還在房間裡發現：' + (v ? ATTR[cand[0]].ry : ATTR[cand[0]].rn); }
      say(txt);
    } else {
      var all = T.clue.concat(Object.keys(T.ask).map(function(q){ return T.ask[q]; })).filter(function(c){ return !c.blur; });
      if(all.length){ fsnd('blur'); pickOne(all).blur = true; say('哎呀，搗蛋小精靈把一條線索弄模糊了！答對下一題就能看清楚。'); } else say('沒關係，答案記起來，下一題再加油！');
    }
    draw(R, k, T);
  }
  async function tapGift(R, k, T, x){
    if(T.out[x.id]) return;
    if(T.guess){
      if(T.off[x.id]) return;
      if((await dialog('就是這個嗎？', giftPic(x, 'big') + '<p style="font-size:28px">' + x.n + '</p>', ['就是它！', '再想想'])) !== 0) return;
      if(S.run !== R) return;
      if(x === T.C.g){
        fsnd('wish');
        var kd = KIDS[R.n - 1][k];
        await dialog('猜對了！', '<div style="display:flex;gap:14px;align-items:center;justify-content:center">' + kidPic(R.n - 1, k) + giftPic(x, 'big') + '</div><p style="font-size:26px"><b>' + kd[0] + '</b>：' + kd[4] + '</p><p>「' + x.why + '」</p>', ['繼續'], function(d){ var b = d.querySelector('.big'); if(b) b.style.width = 'clamp(90px,20vh,170px)'; });
        T.res({ g:x, left:T.left, miss:T.miss }); return;
      }
      T.miss++; T.out[x.id] = 1; T.guess = false; if(T.left > 0) T.left--; sfx('sfx-quiz-wrong', .5);
      say('謝謝你！不過，不是' + x.n + '。再看看線索，好嗎？'); draw(R, k, T); return;
    }
    if(!T.off[x.id] && x === T.C.g && !T.warn){
      T.warn = true; sfx('sfx-cancel', .4);
      if((await dialog('等一下……', '<p>孩子聽到你要翻掉「' + x.n + '」，眼睛眨了一下。</p><p>要不要再對照一次線索？</p>', ['再想想', '還是翻掉'])) !== 1) return;
    }
    T.off[x.id] = !T.off[x.id]; sfx('sfx-kansatsu-flip', .5); draw(R, k, T);
  }

  /* ── ⑤ 誰說了實話 ── */
  async function liarPuzzle(R, k, T){
    var Z = T.liar, kid = KIDS[4][k];
    page('st5', '<div class="top"><h1>聖誕老人村　' + kid[0] + '的願望 ' + (k + 1) + '/3</h1>' + gmTag() + '<button class="b n" data-a="x">離開</button></div><div class="wk fxcard"><h3>三位小精靈幫忙傳話，其中正好一位只說反話。是誰呢？</h3><div class="el3" style="margin-top:auto">' +
      Z.says.map(function(s, i){ return '<div class="e3"><img src="' + (artUrl(['elf0', 'elf0b', 'elf0c'][i]) || './' + encodeURI('管狐.webp')) + '" alt=""><b>' + LIARS[i] + '</b><span>「' + LIARS[s.who] + (s.liar ? '說的是反話。' : '說的是真話。') + '」</span><button class="b" data-l="' + i + '">這位說反話</button></div>'; }).join('') + '</div><p class="hint" style="text-align:center;margin:0 0 auto;font-weight:800">先假設一位說反話，再看看另外兩位說的話對不對得起來。</p></div>');
    return new Promise(function(res){
      $('[data-a=x]').onclick = quit;
      $$('[data-l]').forEach(function(b){ b.onclick = async function(){
        var i = +b.getAttribute('data-l');
        if(i === Z.liar){ fsnd('idea'); await dialog('找到了！', '<p>說反話的是<b>' + LIARS[i] + '</b>。</p><p>等一下這位說「是」，其實是「不是」；說「不是」，其實是「是」。</p>', ['記住了']); res(S.run === R); }
        else { T.miss++; if(T.left > 3) T.left--; b.disabled = true; sfx('sfx-quiz-wrong', .5);
          var bad = Z.says.map(function(s, j){ var truth = (s.who === i) === s.liar; return (j === i) === truth ? j : -1; }).filter(function(j){ return j >= 0; })[0];
          $('.hint').innerHTML = '如果' + LIARS[i] + '說反話，' + LIARS[bad] + '說的話就' + (bad === i ? '變成真的了' : '不對了') + '，所以不是' + LIARS[i] + '。'; }
      }; });
    });
  }

  /* ── ② 禮物工坊 ── */
  async function workshop(g, k, n){
    var c = CRAFT[g.id], miss = 0, bads = [];
    Object.keys(CRAFT).forEach(function(o){ if(o !== g.id) CRAFT[o].m.forEach(function(m){ if(c.m.indexOf(m) < 0 && (c.x || []).indexOf(m) < 0 && bads.indexOf(m) < 0) bads.push(m); }); });
    var mats = shuf(c.m.concat(shuf(bads).slice(0, 3)));
    var top = '<div class="top"><h1>禮物工坊　' + g.n + '</h1>' + gmTag() + '</div>';
    miss += await fill(top, '選出要用的 3 樣材料，拖到工作台上', mats, c.m, false, g);
    if(!S.ov || !S.run) return miss;
    miss += await fill(top, '把步驟拖成正確的順序', shuf(c.s), c.s, true, g);
    if(!S.ov || !S.run) return miss;
    fsnd('made');
    await dialog(g.n + '完成了！', giftPic(g, 'big') + '<p>花時間親手做的禮物，世界上只有這一個。</p>', ['送給' + KIDS[n - 1][k][0]]);
    return miss;
  }
  function fill(top, title, opts, want, ordered, g){           // 把選項放進格子;ordered=順序也要對
    return new Promise(function(res){
      var put = want.map(function(){ return -1; }), miss = 0;
      var slot = want.map(function(_, i){ return '<div class="slot" data-s="' + i + '">' + (ordered ? '<span class="num">' + (i + 1) + '</span>' : '') + '<span class="v"></span></div>'; }).join(''),
          chip = opts.map(function(o, i){ return '<div class="chip" data-c="' + i + '">' + o + '</div>'; }).join('');
      page('st2', top + '<div class="wk fxcard"><h3>' + title + '</h3>' + (ordered ? '<div class="wk2"><div class="col">' + slot + '</div><div class="col">' + chip + '</div></div>'
        : '<div class="fix" style="flex-direction:column;gap:14px">' + giftPic(g, 'big') + '<div class="row" style="width:100%">' + slot + '</div><div class="row">' + chip + '</div></div>') + '<div class="bs" style="margin:0"><button class="b g" data-a="ok">完成</button></div></div>');
      function sync(){
        $$('.slot').forEach(function(s, i){ s.querySelector('.v').textContent = put[i] >= 0 ? opts[put[i]] : ''; s.className = 'slot' + (put[i] >= 0 ? ' f' : ''); });
        $$('.chip').forEach(function(c, i){ c.classList.toggle('on', put.indexOf(i) >= 0); });
        $('[data-a=ok]').disabled = put.indexOf(-1) >= 0;
      }
      function place(i, s){ var o = put.indexOf(i); if(o >= 0) put[o] = put[s]; put[s] = i; fsnd('put', 1 + s * .08); sync(); }
      $$('.chip').forEach(function(c, i){ drag(c, function(){ var s = put.indexOf(-1); if(s >= 0) place(i, s); }, function(x, y){ var s = under(x, y, '.slot'); if(s) place(i, +s.getAttribute('data-s')); }); });
      $$('.slot').forEach(function(s, i){ s.style.touchAction = 'none'; drag(s, function(){ if(put[i] >= 0){ put[i] = -1; fsnd('take'); sync(); } }, function(x, y){ if(put[i] < 0) return; var t = under(x, y, '.slot'); if(t) place(put[i], +t.getAttribute('data-s')); else { put[i] = -1; fsnd('take'); sync(); } }); });
      sync();
      $('[data-a=ok]').onclick = function(){
        var bad = put.map(function(p, i){ return ordered ? opts[p] !== want[i] : want.indexOf(opts[p]) < 0; });
        $$('.slot').forEach(function(s, i){ s.classList.add(bad[i] ? 'bad' : 'good'); });
        if(bad.indexOf(true) < 0){ fsnd('good'); setTimeout(function(){ res(miss); }, 700); return; }
        miss++; fsnd('err'); $('.wk h3').textContent = ordered ? '紅色的步驟放錯位置了，再換換看' : '紅色的材料用不到，再換一個';
        setTimeout(function(){ if(!S.ov || !$('.slot')) return; bad.forEach(function(b, i){ if(b) put[i] = -1; }); sync(); }, 900);
      };
    });
  }

  /* ── ③ 修一修 ── */
  async function repair(g, k, n){
    var r = REPAIR[g.id], miss = 0, kid = KIDS[n - 1][k][0], parts = shuf(r.p), seen = {};
    var top = '<div class="top"><h1>修一修　' + kid + '的' + g.n + '</h1>' + gmTag() + '</div>';
    await new Promise(function(res){
      page('st3', top + '<div class="wk fxcard"><h3>' + kid + '：「' + r.s + '」<br>檢查每個地方，找出壞掉的部位</h3><div class="fix">' + giftPic(g, 'big') + '<div class="opt">' + parts.map(function(p, i){ return '<button data-p="' + i + '">檢查' + p[0] + '</button>'; }).join('') + '</div></div><div class="bs" style="margin:0"><button class="b g" data-a="fix" disabled>壞的是這裡</button></div></div>');
      var cur = -1;
      $$('[data-p]').forEach(function(b){ b.onclick = function(){ cur = +b.getAttribute('data-p'); seen[cur] = 1; fsnd('look', 1 + cur * .06); $$('[data-p]').forEach(function(x, i){ x.className = i === cur ? 'ok' : ''; if(seen[i]) x.innerHTML = '<b>' + parts[i][0] + '</b><br>' + parts[i][1]; }); $('[data-a=fix]').disabled = false; $('[data-a=fix]').textContent = '壞的是「' + parts[cur][0] + '」'; }; });
      $('[data-a=fix]').onclick = function(){ if(parts[cur] === r.p[0]){ fsnd('idea'); res(); } else { miss++; fsnd('err'); $('.wk h3').textContent = parts[cur][0] + '看起來沒有問題。再檢查別的地方吧！'; } };
    });
    if(!S.ov || !S.run) return miss;
    await choose('要怎麼修「' + r.p[0][0] + '」呢？', r.f, r.w, function(){ miss++; }, '這樣反而會更糟，或是太浪費了。再想想！');
    if(!S.ov || !S.run) return miss;
    await new Promise(function(res){                            // 動手修:照順序點亮點
      page('st3', top + '<div class="wk fxcard"><h3>' + (g.id === 'lamp' || g.id === 'torch' ? '請大人一起修！' : '動手修理！') + '照順序點亮起來的地方</h3><div class="fix"><div class="big" style="width:min(48vh,360px)"></div></div></div>');
      var bx = $('.big'), pts = [[22, 24], [74, 20], [82, 66], [46, 84], [48, 48]], i = 0; bx.innerHTML = giftPic(g, 'big');
      bx.firstChild.style.cssText += ';width:100%;height:100%';
      pts = shuf(pts); pts.forEach(function(p, j){ var d = el('<button class="dot" style="left:' + p[0] + '%;top:' + p[1] + '%">' + (j + 1) + '</button>'); bx.appendChild(d); d.onclick = function(){ if(j !== i) return; d.className = 'dot ok'; i++; fsnd('fix', .92 + i * .05); if(i >= pts.length){ sfx('sfx-heal', .6); setTimeout(res, 500); } else lit(); }; });
      function lit(){ bx.querySelectorAll('.dot')[i].className = 'dot on'; } lit();
    });
    if(!S.ov || !S.run) return miss;
    await dialog('修好了！', '<p style="font-size:26px">' + r.f + '。</p><p>' + r.t + '</p>', ['還給' + kid]);
    return miss;
  }
  function choose(title, ok, bad, onMiss, hint, tip){
    var op = shuf([ok].concat(bad));
    return dialog(title, '<div class="opt c1">' + op.map(function(o, i){ return '<button data-o="' + i + '">' + o + '</button>'; }).join('') + '</div><div class="ft"></div>', null, function(d, done){
      Array.prototype.forEach.call(d.querySelectorAll('[data-o]'), function(b){ b.onclick = function(){
        if(op[+b.getAttribute('data-o')] === ok){ b.className = 'ok'; fsnd('good'); Array.prototype.forEach.call(d.querySelectorAll('[data-o]'), function(x){ x.disabled = true; }); if(tip) d.querySelector('.ft').innerHTML = '<div class="why">' + tip + '</div>'; setTimeout(function(){ done(0); }, tip ? 2200 : 700); }
        else { b.className = 'no'; b.disabled = true; onMiss(); fsnd('err'); d.querySelector('.ft').innerHTML = '<div class="why">' + hint + '</div>'; }
      }; });
    });
  }

  /* ── ④ 包裝大師:先把箱子切成幾塊當「標準答案」,再反推哪些禮物可以怕壓/怕潮 ⇒ 一定有解 ── */
  var BW = 6, BH = 4;
  function makePack(own){
    for(var t = 0; t < 4000; t++){
      var rs = [{ x:0, y:0, w:BW, h:BH }];
      while(rs.length < 6){
        rs.sort(function(a, b){ return b.w * b.h - a.w * a.h; }); var r = rs[0], v = r.w > 1 && (r.h === 1 || Math.random() < .5 || r.w > 3);
        if(v){ var c = 1 + rnd(r.w - 1); rs.splice(0, 1, { x:r.x, y:r.y, w:c, h:r.h }, { x:r.x + c, y:r.y, w:r.w - c, h:r.h }); }
        else if(r.h > 1){ var e = 1 + rnd(r.h - 1); rs.splice(0, 1, { x:r.x, y:r.y, w:r.w, h:e }, { x:r.x, y:r.y + e, w:r.w, h:r.h - e }); } else break;
      }
      if(rs.length !== 6 || rs.some(function(r){ return r.w * r.h > 6 || Math.max(r.w, r.h) > 4; }) || rs.filter(function(r){ return r.w * r.h === 1; }).length > 1) continue;
      rs = shuf(rs); var ps = rs.slice(0, 5 + rnd(2));
      var gs = own.concat(shuf(GIFTS.filter(function(g){ return own.indexOf(g) < 0; })).slice(0, ps.length - 3));
      ps.forEach(function(p, i){ p.g = gs[i]; p.f = has(gs[i], 'f'); p.d = has(gs[i], 'w'); });
      var nf = ps.filter(function(p){ return p.f; }).length, nw = ps.filter(function(p){ return p.d; }).length;
      if((nf + nw < 2 && t < 3000) || packBad(ps).length) continue;
      return ps.map(function(p){ var rot = Math.random() < .5; return { g:p.g, f:p.f, d:p.d, w:rot ? p.h : p.w, h:rot ? p.w : p.h, x:-1, y:-1, sol:{ x:p.x, y:p.y, w:p.w, h:p.h } }; });
    }
    return null;
  }
  /* 違規的東西:怕壓的上面有東西;怕潮的碰到最下面一排(貼著雪) */
  function packBad(ps){
    return ps.filter(function(p){
      if(p.d && p.y + p.h >= BH) return true;
      return p.f && ps.some(function(o){ return o !== p && o.y < p.y && o.x < p.x + p.w && p.x < o.x + o.w; });
    });
  }
  function packFit(ps, p, x, y){ return x >= 0 && y >= 0 && x + p.w <= BW && y + p.h <= BH && !ps.some(function(o){ return o !== p && o.x >= 0 && x < o.x + o.w && o.x < x + p.w && y < o.y + o.h && o.y < y + p.h; }); }
  async function packing(R){
    var ps = makePack(R.gifts), miss = 0;
    if(!ps) return 0;
    await new Promise(function(res){
      page('st4', '<div class="top"><h1>包裝大師　雪橇出發前</h1>' + gmTag() + '<button class="b g" data-a="ok">裝好了！</button></div><div class="let" style="color:#fff">拖進箱子，點一下可以旋轉。<b style="color:#ffb98a">怕壓</b>的上面不能放東西；<b style="color:#9fd4ff">怕潮</b>的不能放最下面一排。</div><div class="pk"><div style="display:flex;align-items:center;justify-content:center;padding-bottom:38px;min-width:0;min-height:0" class="bw"><div class="bx"><div class="snw">雪</div></div></div><div class="tray"></div></div>');
      var bw = $('.bw'), bx = $('.bx'), tr = $('.tray'), u = 0, cl = [];
      for(var i = 0; i < BW * BH; i++){ cl.push(el('<div class="cl"></div>')); bx.appendChild(cl[i]); }
      function size(){                                            // 依目前畫面算一格多大(轉螢幕、改大小時重算)
        bx.style.width = bx.style.height = '0'; var r = bw.getBoundingClientRect();
        u = Math.floor(Math.min((r.width - 20) / BW, (r.height - 60) / BH, W.innerHeight > 1000 ? 170 : 130)); bx.style.width = u * BW + 16 + 'px'; bx.style.height = u * BH + 16 + 'px';
        cl.forEach(function(e, i){ e.style.cssText = 'left:' + (i % BW) * u + 'px;top:' + Math.floor(i / BW) * u + 'px;width:' + u + 'px;height:' + u + 'px'; });
      }
      function rs(){ if(!bw.isConnected){ W.removeEventListener('resize', rs); return; } size(); lay(); }
      W.addEventListener('resize', rs); size();
      ps.forEach(function(p){
        p.e = el('<div class="pc">' + giftPic(p.g, 'gp') + (p.f ? '<span class="mk">怕壓</span>' : '') + (p.d ? '<span class="mk w">怕潮</span>' : '') + '</div>');
        drag(p.e, function(){ var w = p.w; p.w = p.h; p.h = w; if(p.x >= 0 && !packFit(ps, p, p.x, p.y)) p.x = -1; fsnd('turn'); lay(); },
          function(x, y, lx, ly){ var b = bx.getBoundingClientRect(), gx = Math.round((lx - b.left - 8) / u), gy = Math.round((ly - b.top - 8) / u);
            if(packFit(ps, p, gx, gy)){ p.x = gx; p.y = gy; fsnd('put'); } else { p.x = -1; fsnd('take'); } lay(); });
      });
      function lay(){
        var bad = packBad(ps.filter(function(p){ return p.x >= 0; })), x = 6, y = 6, hh = 0, tw = tr.clientWidth, th = tr.clientHeight, out = ps.filter(function(p){ return p.x < 0; });
        var s = u; while(s > 18 && !fits(s)) s -= 2;
        function fits(s){ var x = 6, y = 6, hh = 0; for(var i = 0; i < out.length; i++){ var w = out[i].w * s, h = out[i].h * s; if(x + w > tw - 4){ x = 6; y += hh + 6; hh = 0; } if(y + h > th - 4) return false; x += w + 6; hh = Math.max(hh, h); } return true; }
        ps.forEach(function(p){
          var z = p.x >= 0 ? u : s; p.e.style.width = p.w * z + 'px'; p.e.style.height = p.h * z + 'px'; p.e.classList.toggle('bad', bad.indexOf(p) >= 0);
          if(p.x >= 0){ if(p.e.parentNode !== bx) bx.appendChild(p.e); p.e.style.left = p.x * u + 'px'; p.e.style.top = p.y * u + 'px'; }
          else { if(p.e.parentNode !== tr) tr.appendChild(p.e); if(x + p.w * s > tw - 4){ x = 6; y += hh + 6; hh = 0; } p.e.style.left = x + 'px'; p.e.style.top = y + 'px'; x += p.w * s + 6; hh = Math.max(hh, p.h * s); }
        });
        $('[data-a=ok]').disabled = out.length > 0;
      }
      lay(); R.pack = ps; R.lay = lay;
      $('[data-a=ok]').onclick = function(){ var b = packBad(ps); if(!b.length){ fsnd('pack'); res(); return; } miss++; fsnd('err'); $('.let').innerHTML = b[0].d && b[0].y + b[0].h >= BH ? '「' + b[0].g.n + '」怕潮，不能貼著下面的雪。往上移一點吧！' : '「' + b[0].g.n + '」怕壓，上面不能放別的東西。'; };
    });
    if(!S.ov || !S.run) return miss;
    var w = pickOne(WRAP); await choose(w.q, w.o, w.w, function(){ miss++; }, '這樣會多出好多垃圾。有沒有能再用一次的東西呢？', w.t);
    return miss;
  }

  /* ═════════ 十二、戰鬥 ═════════ */
  function regElves(){
    Object.keys(ELF).forEach(function(n){
      var e = ELF[n], a = ART[e.img], im = a && a.ok ? './' + encodeURI(a.src) : (typeof HERO_IMGS !== 'undefined' && HERO_IMGS[e.fb]) || './' + encodeURI(e.fb + '.webp');
      function hid(o, v){ if(o) Object.defineProperty(o, n, { value:v, enumerable:false, configurable:true, writable:true }); }   // 不可列舉 ⇒ 圖鑑、召喚、名單都看不到
      try{
        hid(HERO_IMGS, im); hid(AVATARS, e.emoji);
        if(e._reg) return; e._reg = 1;
        hid(HERO_DB, { hp:e.st.hp, atk:e.st.atk, sp:e.st.sp, spd:e.st.spd, exp:e.st.exp, s1:{ n:e.s1[0], c:e.s1[1], d:e.s1[2], fd:e.s1[2], sd:e.s1[2] }, s2:{ n:e.s2[0], c:e.s2[1], d:e.s2[2], fd:e.s2[2], sd:e.s2[2] } });
        hid(HERO_TRAIT, { name:e.tr[0], icon:'🎄', desc:e.tr[1], fd:e.tr[1], sd:e.tr[1] });
        if(W._CN2 && W._CN2.skillMap){ W._CN2.skillMap[e.s1[0]] = { who:n, slot:'s1', fx:e.s1[3] }; W._CN2.skillMap[e.s2[0]] = { who:n, slot:'s2', fx:e.s2[3] }; }
        if(e.hm && W._ELITE_ENEMY_NAMES) W._ELITE_ENEMY_NAMES.add(n);
      }catch(x){ console.warn('[聖誕關卡] 精靈登錄', n, x); }
    });
  }
  /* 敵人強度(主線星級口徑):看這一隊建好之後真正的攻擊力與血量(含等級、裝備、至寶),一般隊伍都能過 */
  /* ★ 12-25(老師「挑戰版的聖誕活動關卡太簡單了 把強度調到跟台灣第三關一樣」)挑戰難度:不看隊伍,固定成台灣第三章《部族傳說》的平均星級(★9),
     並和冒險關一樣吃「8～10 星 BOSS 強化」(def.tier);王的血量不再另外乘 HPM。 */
  /* 挑戰難度的頭目登記成「真 BOSS」:血量份量、鎖血反擊、秒殺保護、答錯扣血都和台灣關的王一樣;兩隻小精靈當菁英(台灣關也是一王兩菁英,血量與傷害的分配才會相同)。一般難度維持原樣(不登記) */
  function trueBoss(nm, y){ try{ if(y) _ZEUS_TRUE_BOSSES.add(nm); else _ZEUS_TRUE_BOSSES.delete(nm); var m = '搗蛋小精靈'; if(W._ELITE_ENEMY_NAMES && !(ELF[m] && ELF[m].hm)){ if(y) W._ELITE_ENEMY_NAMES.add(m); else W._ELITE_ENEMY_NAMES.delete(m); } }catch(x){ console.warn('[聖誕關卡] BOSS 登記', x); } }
  function starHard(){
    var T = (W._LXPS_STAR_SCORE && W._LXPS_STAR_SCORE.taiwan) || {}, k = Object.keys(T).filter(function(x){ return x.indexOf('twi_') === 0; }), s = k.reduce(function(a, x){ return a + T[x]; }, 0) / (k.length || 1) || 9.73;
    var d = 1; try{ d = ADV_CONFIDENCE_HP_MULT[String(_advPlayerDifficulty || '').split('（')[0]] || 1; }catch(_){}
    return s - Math.log(d) / Math.LN2;                                                  // 先扣掉冒險難度會再加的星,活動關沒有選難度
  }
  function starOf(n, p1, hard){
    if(hard) return starHard();
    var A = 0, H0 = 0; (p1 || []).forEach(function(h){ if(h){ A += Math.max(+h.atk || 0, +h.sp || 0); H0 += +h.curHp || +h.hp || 0; } });
    var pw = Math.sqrt(Math.max(.3, A / 70) * Math.max(.3, H0 / 340));                // 1 = 四位沒練過的英雄
    return Math.round((Math.max(1.4, Math.min(7.2, 3.6 + 2.2 * Math.log(pw) / Math.LN2)) + (n - 1) * 0.12) * 100) / 100;
  }
  async function prefight(n){
    var R = S.run, s = STAGES[n - 1], e = ELF[s.elf], hard = false;
    page('st' + n, '');
    var again = S.trial || cleared(n), im = artUrl(e.img) || ((typeof HERO_IMGS !== 'undefined' && HERO_IMGS[s.elf]) || '');
    fsnd(n === 5 ? 'king' : 'elf', n === 5 ? 1 : .9 + n * .06);
    var k = await dialog(s.elf + '出現了！', '<img src="' + im + '" alt="" style="height:clamp(100px,26vh,240px);max-width:90%;object-fit:contain"><p style="font-size:clamp(20px,2.8vh,25px)">' + e.how + '</p>' + (again ? '<p style="font-size:clamp(18px,2.5vh,22px)">挑戰難度是 ★' + Math.floor(starHard()) + '，和台灣第三關一樣強。請帶練好的隊伍！' + (cloud() && cloud().hard[n] ? '挑戰獎勵已經領過囉。' : '第一次挑戰成功可得知識幣 30000（每關只能領一次）。') + '</p>' : ''), again ? ['選隊伍（一般）', '選隊伍（挑戰）', '先離開'] : ['選隊伍', '先離開']);
    if(S.run !== R || !S.ov) return;
    if(k < 0 || k === (again ? 2 : 1)){ (S.pend = S.pend || {})[n] = R; bgm(mapBgm()); map(); return; }
    hard = again && k === 1; R.hard = hard;
    var key = 'fest_xmas_' + n, host = el('<div style="position:fixed;inset:0;z-index:9860;display:flex;align-items:center;justify-content:center;background:rgba(6,10,26,.86)"></div>'); host.id = 'mainstory-fest-pick';
    var team = { heroes:['主角', '劍士', '祭司', '火法師'], elems:['light', 'fire', 'grass', 'fire'], exp:0, freePick:true, protagFb:'小劇團員', pickTitle:'挑戰' + s.elf + '・自己選隊伍', bgm:battleBgm(n), bg:(ART['st' + n] && ART['st' + n].src) || s.fb };
    var def = { team:team, star:1, tier:hard, enemies:function(p1){ trueBoss(s.elf, hard); def.star = starOf(n, p1, hard); R.lvStar = def.star; var el0 = ['water', 'fire', 'grass', 'earth', 'dark'][n - 1]; return [{ name:'搗蛋小精靈', element:el0, sbHpMul:hard ? 0.82 : undefined }, { name:s.elf, element:e.el, isMainBoss:true, sbHpMul:hard ? 0.76 : HPM[n - 1] }, { name:'搗蛋小精靈', element:e.el, sbHpMul:hard ? 0.82 : undefined }]; }, done:function(win, fail){ battleEnd(R, win, fail); } };
    W._msExt.battle(key, def); document.body.appendChild(host);
    host.addEventListener('click', function(ev){ if(ev.target === host){ host.remove(); prefight(n); } });
    W._msExt.pick(host, key, function(){ host.remove(); R.key = key; fight(R, def); });
  }
  var HPM = [1.6, 1.65, 1.7, 1.75, 1.9];                      // 頭目血量倍率:讓每一位精靈的招牌花樣至少看得到兩三次
  function fight(R, def){
    W._msExt.battle(R.key, def);
    hooks();
    S.B = { n:R.n, boss:STAGES[R.n - 1].elf, pocket:0, drop:null, tired:0, mood:0, weak:0, forgot:null, star:R.star, hard:R.hard, ids:{} };
    try{ W._msExt.endScene(); }catch(_){}
    document.body.classList.remove('fxs-on');
    W._msExt.start(R.key);
    var B = S.B, tries = 0, tm = setInterval(function(){                          // 等戰場好了再給開場幫助
      if(S.B !== B || ++tries > 60){ clearInterval(tm); return; }
      if(!W._msRealBattleActive || !G || !G.p1 || !G.p1.length || !G.activeChar || G.p1.concat(G.p2).indexOf(G.activeChar) < 0) return;
      clearInterval(tm); B.sock = G.p1.some(function(h){ return h && h._treasureEff && h._treasureEff.buffStrongUp; });
      try{
        if(B.star >= 2 && G.energy) G.energy.p1 = Math.min(G.energyMax || 10, (G.energy.p1 || 0) + 1);
        if(B.star !== 2) G.p1.forEach(function(h){ if(h && h.curHp > 0) W._cn2ApplyBuff(h, { b:'shield', pct:B.star === 3 ? 15 : 8 }); });
        log('🎄 願望偵探的好成績幫了大忙：' + (B.star === 3 ? '全隊護盾、能量 +1！' : B.star === 2 ? '能量 +1！' : '全隊得到小護盾！'));
        log('🎄 ' + B.boss + '：' + ELF[B.boss].tr[1]);
      }catch(x){ console.warn('[聖誕關卡] 開場幫助', x); }
    }, 300);
  }
  function on(){ return S.B && W._msRealBattleActive === true; }
  function boss(){ return S.B && (G.p2 || []).filter(function(h){ return h && h.name === S.B.boss && h.curHp > 0; })[0]; }
  function say2(h, t, c){ try{ bannerFX(h, t, c || '#ffe08a', 1300); }catch(_){} }
  var _hk = false;
  function hooks(){
    if(_hk) return; _hk = true;
    var nr = W.nextRound, dd = W.doDmg, dh = W.doHeal, oa = W._lxqOnAnswer;
    W.nextRound = function(){ if(on()) try{ onRound(); }catch(x){ console.warn('[聖誕關卡] 回合', x); }
      var r = nr.apply(this, arguments);
      if(on() && S.B.n === 5) try{ forget(); }catch(x){ console.warn('[聖誕關卡] 遺忘', x); }
      if(on() && S.B.n === 2) try{ dropCard(); }catch(x){ console.warn('[聖誕關卡] 丟卡', x); }     // 等這一回合的新卡發完再丟
      return r; };
    W.doDmg = function(t, raw, o){
      if(!on() || !t || !(raw > 0) || !o || !o.actor) return dd.apply(this, arguments);
      var B = S.B, foe = o.actor.side === 'p2';
      if(B.n === 4){ if(!foe && t.side === 'p2') raw *= (1 - B.tired * .08) * (B.weak > 0 && t.name === B.boss ? 1.3 : 1); else if(foe && B.weak > 0 && o.actor.name === B.boss) raw *= .6; raw = Math.max(1, Math.round(raw)); }
      var r = dd.call(this, t, raw, o);
      try{ if(!foe && t.name === B.boss && t.side === 'p2') onHit(t); }catch(_){}
      return r;
    };
    W.doHeal = function(t, amt){
      var r = dh.apply(this, arguments);
      try{ if(on() && t && t.side === 'p1' && amt > 0){ var B = S.B;
        if(B.n === 3 && hasStatus(t, 'breakDef')){ clearStatus(t, ['breakDef']); fsnd('fix'); log('🔧 [' + t.name + '] 修好了，破防解除！'); say2(t, '修好了！', '#9fffc0'); renderCard(t); }
        if(B.n === 4) mood();
      } }catch(_){}
      return r;
    };
    W._lxqOnAnswer = function(ok){
      try{ if(on() && ok){ sockExp(5, '答對題目'); if(S.B.n === 4) mood(); if(S.B.n === 5) recall(true); } }catch(_){}
      return oa ? oa.apply(this, arguments) : undefined;
    };
    var ds = W.doSurrender;                                        // 按「放棄」⇒ 回這一關的「再試一次」,不要跳回冒險首頁
    W.doSurrender = function(){
      if(!on()) return ds.apply(this, arguments);
      try{ var o = document.getElementById('surrender-overlay'); if(o) o.style.display = 'none'; G.pendingTarget = null; if(typeof clearTurnTimer === 'function') clearTurnTimer(); }catch(_){}
      ['_aiWatchdog', '_deadlockWatchdog', '_execSkillGuard', '_quizDeadlockWatchdog', '_advRoundQuizTimeout'].forEach(function(k){ if(W[k]){ clearTimeout(W[k]); W[k] = null; } });
      W._advRoundQuizPending = false; W._gamePaused = false;
      W._msExt.abort();
    };
    W._fxsPickQ = function(){
      if(!on()) return null;
      var q = quizFor(S.B.n, S.B.ids), c = {}; for(var k in q) c[k] = q[k];
      c.options = q.options.slice(); if(S.trial) c._noRec = true; return c;
    };
  }
  function onRound(){
    var B = S.B, b = boss(); if(!b) return;
    var live = (G.p1 || []).filter(function(h){ return h && h.curHp > 0; });
    if(B.n === 1 && B.pocket < 3 && G.energy && G.energy.p1 > 0){ G.energy.p1--; B.pocket++; fsnd('steal'); log('💰 [貪心精靈] 搶走了 1 點能量！（布袋裡有 ' + B.pocket + ' 點，打中他就會還回來）'); say2(b, '能量是我的！'); }
    if(B.n === 4){
      if(B.weak > 0){ B.weak--; if(!B.weak) log('😮‍💨 [抱怨精靈] 又開始抱怨了……'); }
      else if(B.tired < 3){ B.tired++; fsnd('sigh', 1.06 - B.tired * .06); log('😮‍💨 [抱怨精靈] 嘆了好大一口氣！我方傷害 −' + B.tired * 8 + '%。'); say2(b, '唉——好無聊喔'); }
    }
  }
  function forget(){                                            // 要等這一回合的狀態倒數跑完才加,不然一加上去就被扣掉
    var B = S.B, b = boss(); if(!b) return;
    B.forgot = null; B.rd = (B.rd || 0) + 1; if(B.rd % 2 !== 1) return;
    var live = (G.p1 || []).filter(function(h){ return h && h.curHp > 0; }), can = live.filter(function(h){ return !hasStatus(h, 'stun') && !h.acted && h !== G.activeChar; });
    if(live.length < 2 || !can.length) return;
    var h = pickOne(can); addStatus(h, 'stun', 1); if(!hasStatus(h, 'stun')) return;
    B.forgot = h; log('🌫 [' + h.name + '] 被「遺忘」了！這一回合不能行動。答對題目，大家就會想起他！'); say2(h, '被遺忘了……', '#c9b6ff'); renderCard(h);
  }
  function dropCard(){
    var B = S.B, b = boss(); if(!b) return;
    give(); var idx = (G.inv || []).map(function(x, i){ return x ? i : -1; }).filter(function(i){ return i >= 0; });
    if(idx.length){ var i = pickOne(idx); B.drop = G.inv[i]; G.inv[i] = null; renderItems(); fsnd('toss'); log('🗑 [浪費精靈] 丟掉了 1 張物品卡！打中他就能撿回來。'); say2(b, '用不到，丟掉！'); }
  }
  function onHit(b){
    var B = S.B;
    if(B.n === 1 && B.pocket > 0){ var k = b.curHp > 0 ? 1 : B.pocket; B.pocket -= k; G.energy.p1 = Math.min(G.energyMax || 10, (G.energy.p1 || 0) + k); log('✨ 布袋掉出 ' + k + ' 點能量，還給我方！'); fsnd('back'); say2(b, '啊！我的能量！'); }
    if(B.n === 2 && B.drop){ give(); say2(b, '卡片掉出來了！'); }
  }
  function give(){ var B = S.B; if(!B.drop) return; var i = G.inv.indexOf(null); if(i < 0) i = G.inv.findIndex(function(x){ return !x; }); if(i >= 0){ G.inv[i] = B.drop; fsnd('pick'); log('🎴 撿回剛才被丟掉的物品卡！'); renderItems(); } B.drop = null; }
  function mood(){ var B = S.B, b = boss(); if(!b || B.weak > 0) return; B.mood++; if(B.mood >= 3){ B.mood = 0; B.weak = 2; B.tired = 0; fsnd('happy'); log('😊 [抱怨精靈] 心情變好了！接下來 2 回合，他變弱了，大家也恢復精神！'); say2(b, '其實……還不錯嘛', '#ffb8d2'); } else if(!B.mt || Date.now() - B.mt > 900){ B.mt = Date.now(); fsnd('smile', .95 + B.mood * .08); log('🙂 [抱怨精靈] 心情好了一點（' + B.mood + '/3）'); } }
  function recall(show){ var h = S.B.forgot; if(!h || h.curHp <= 0) return; S.B.forgot = null; clearStatus(h, ['stun']); renderCard(h); if(show){ fsnd('idea'); log('💡 大家想起 [' + h.name + '] 了！可以行動了！'); say2(h, '我回來了！', '#9fffc0'); } }

  /* ═════════ 十三、戰鬥結算 ═════════ */
  async function battleEnd(R, win, fail){
    var sx = win && !fail && R.uid === uid() ? sockExp(10) : 0;
    S.B = null; var n = R.n, s = STAGES[n - 1];
    if(!S.ov){ try{ W._msExt.clear(); }catch(_){} return; }
    S.ov.style.display = ''; page('st' + n, '');
    if(R.uid !== uid()){ W._msExt.clear(); await dialog('帳號已經切換', '<p>這一場不會記錄。</p>', ['知道了']); closeOv(); return; }
    S.run = R;
    if(!win){
      fsnd('lose');
      var k = await dialog(fail ? '隊伍沒有準備好' : '這次沒能贏過' + s.elf, '<p>' + ELF[s.elf].how + '</p><p>輸了不會少任何東西。換個隊伍或再試一次吧！</p>', ['換隊伍再試', '先離開']);
      W._msExt.clear(); if(k === 0) prefight(n); else { (S.pend = S.pend || {})[n] = R; bgm(mapBgm()); map(); } return;
    }
    fsnd('win');
    try{ W._msExt.clear(); }catch(_){}
    if(S.pend) delete S.pend[n];
    if(!R.skip){ await stScene(n, 'c', stageBgm(n)); if(!S.ov) return; } else await dialog(s.elf + '和你們和好了', '<p>「' + ELF[s.elf].sad + '」</p><p>大家給了他一個大大的擁抱。</p>', ['繼續']);
    bgm(mapBgm()); page('st' + n, '');
    var p = prog(), rec = [R.star, R.fl, R.sec], isBest = better(rec, p.b[n]), first = !p.c[n], c = cloud(), needFirst = !S.trial && (first || (c && !c.got[n]));
    p.c[n] = p.c[n] || Date.now(); if(isBest) p.b[n] = rec;
    var hw = R.hard && !S.trial && !(p.h && p.h[n]); if(hw){ p.h = p.h || {}; p.h[n] = Date.now(); }
    if(first || isBest || hw) await saveProg();
    var h = '<p style="color:#e09a00;font-size:44px;line-height:1">' + '★'.repeat(R.star) + '</p><p>剩下 ' + R.fl + ' 片雪花　用時 ' + clock(R.sec) + (isBest && !first ? '　<b style="color:#c42a3e">新紀錄！</b>' : '') + (R.hard ? '　挑戰成功！' : '') + '</p>' + (sx ? '<p>🧦 聖誕襪得到 ' + sx + ' 點經驗</p>' : '') + (first || S.trial ? '<p>找到信的碎片：「' + LETTER[n - 1] + '」</p>' : '');
    if(S.trial){ await dialog('第 ' + n + ' 關通關！', h + '<p>GM 試玩：不發獎。學生第一次通關會得到</p>' + itemsHtml(s.rw), ['回地圖']); }
    else {
      if(uid() && (needFirst || R.hard)) pend(true); var d = el('<div class="dl"><div class="db fxcard"><h2>雪橇送禮中……</h2><p>正在向雲端確認獎勵</p></div></div>'); S.ov.appendChild(d); _busy = true;
      var r, rh = null; try{ r = needFirst ? await claimFirst(n) : await claimReplay(); if(R.hard && !(c && c.hard[n])) rh = await claimHard(n); }catch(x){ console.warn('[聖誕關卡] 領獎', x); r = r || { err:reason('net') }; } _busy = false; d.remove(); if(uid() === R.uid && uid()) pend(owed()); if(!S.ov) return;
      if(r.ok) sfx('sfx-medal-unlock', .6);
      await dialog('第 ' + n + ' 關通關！', h + (r.ok ? '<p>' + (needFirst ? '第一次通關獎勵' : '重玩獎勵（今天還有 ' + r.left + ' 次）') + '</p>' + itemsHtml(needFirst ? s.rw : RE_RW) : '<p>' + (r.already ? (needFirst ? '這一關的獎勵已經領過了。' : '今天的重玩獎勵都領完了，明天再來！') : r.err) + '</p>') + (!rh ? '' : rh.ok ? '<p>挑戰難度第一次獲勝，額外獎勵</p>' + itemsHtml(HARD_RW) : rh.err ? '<p>挑戰額外獎勵：' + rh.err + '</p>' : ''), ['回地圖']);
    }
    if(!S.ov) return;
    if(n === 5 && (S.trial || !p.e)) await ending(false);
    if(S.ov){ bgm(mapBgm()); map(); }
  }
  async function ending(review){
    await story(STORY.end); if(!S.ov) return;
    page('map', ''); var p = prog(), r = { already:true };
    if(!review && !S.trial){ p.e = 1; await saveProg(); if(!_busy){ _busy = true; try{ r = await claimAll(); }catch(_){ r = { err:reason('net') }; } _busy = false; } if(uid()) pend(owed()); if(!S.ov) return; }
    if(r.ok) sfx('sfx-summon-reveal', .6);
    await dialog('謝謝你，聽見了願望', '<img src="' + artUrl('ticket') + '" alt="" style="height:clamp(130px,34vh,300px);max-width:90%;object-fit:contain"><p style="font-size:clamp(22px,3.2vh,30px);font-weight:900;color:#a01c30">SSR 聖誕快遞員召喚卷 ×1</p><p>' +
      (S.trial ? 'GM 試玩：不發獎。學生五關全部通關會得到這張卷。' : r.ok ? '已經放進背包了！' : r.err && !uid() ? '登入後完成五關，就能得到這張卷。' : r.err ? r.err : '五關全部通關的禮物，已經送給你了。') + '</p><p>好好使用、好好保養，就是把心意留在身邊。</p>', ['謝謝！']);
  }

  /* ═════════ 十四、入口按鈕 ═════════ */
  function syncBtn(){
    var b = document.getElementById('fxs-enter-btn'), go = document.getElementById('advB-go');
    if(!b){ if(!go) return; b = el('<button id="fxs-enter-btn" type="button" style="display:none"></button>'); b.onclick = function(){ open(); }; }
    if(go && b.parentNode !== go.parentNode) go.parentNode.insertBefore(b, go.nextSibling);
    var gm = isGM(), show = gm || liveOn(), k = show ? (gm ? 'g' : 's') + (ART.btn && ART.btn.ok ? 1 : 0) : '';
    if(go) go.parentNode.classList.toggle('fxs-has', show);
    if(b._k === k) return; b._k = k; css();
    b.style.display = show ? 'block' : 'none'; if(!show) return;
    b.innerHTML = (ART.btn && ART.btn.ok ? '' : '🎄 ') + '聖誕老人<br>消失的世界' + (gm ? '<small>GM 試玩</small>' : '');
    if(ART.btn && ART.btn.ok) b.style.backgroundImage = 'url("' + artUrl('btn') + '")', b.className = 'art' + (gm ? ' gm' : ''); else if(!ART.btn) probe('btn').then(syncBtn);
  }
  /* 戰鬥中按「重新開始／離開戰場／結束遊戲」⇒ 遊戲自己清掉冒險旗標,這裡把關卡畫面也收乾淨 */
  function advOn(){ try{ return !!_adventureMode; }catch(_){ return true; } }
  function dropBattle(){                                        // 這一場作廢:不結算、不發獎;謎題成績留著,可以直接再挑戰
    var R = S.run, c = W._msBattleCtx; S.B = null; S.run = null; W._msRealBattleActive = false; if(c) c.settled = true;
    if(R && R.n) (S.pend = S.pend || {})[R.n] = R;
    if(S.ov){ S.ov.remove(); S.ov = null; } document.body.classList.remove('fxs-on'); try{ W._msExt.clear(); }catch(_){}
  }
  var _gone = 0;
  setInterval(function(){
    syncBtn(); lateCheck();
    if(!S.B || advOn()){ _gone = 0; return; }
    if(++_gone >= 4){ _gone = 0; dropBattle(); }
  }, 1500); W.addEventListener('lxps-fest-cfg', syncBtn);
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', syncBtn); else syncBtn();

  W._fxsOpen = open;
  W._fxs = { S:S, GIFTS:GIFTS, ATTR:ATTR, CRAFT:CRAFT, REPAIR:REPAIR, STAGES:STAGES, ELF:ELF, STORY:STORY, ST_LINES:ST_LINES, KIDS:KIDS, has:has, makeCase:makeCase, depth:depth, makeLiar:makeLiar, makePack:makePack, packBad:packBad, packFit:packFit, starOf:starOf,
    canPlay:canPlay, prog:prog, map:map, run:run, claimFirst:claimFirst, claimAll:claimAll, claimReplay:claimReplay, claimHard:claimHard, catchUp:catchUp, lateCheck:lateCheck, close:closeOv, battleEnd:battleEnd, prefight:prefight, syncBtn:syncBtn, HPM:HPM, regElves:regElves };
})();
