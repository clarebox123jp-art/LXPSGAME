/* ★ 12-20 老師「新增不同類型的裝備『武器』：刀、劍、杖、棍、斧、槍、手鎗、火炮、鞭、書、球、鐮刀、弓箭、迴力鏢、鎚、彈弓、拳套、飛鏢、畫筆，每個種類各 10 把…
   每個英雄手上已經拿武器的限制可裝備武器類型，沒有拿武器的則根據技能/身分選配最多 3 種。倉庫、商店新增武器種類篩選。幫所有武器種類設計雙色小圖示(類似元素符號)」
   ● 武器＝主手(main)部位的裝備，多一個 wt(種類代號)／wtN(種類名稱)。原本主手的 12 件(掃把、菜刀…)沒有 wt，誰都能拿。
   ● 每種 10 把：前 3 把稀有、再 3 把史詩、再 3 把傳說、最後 1 把神話。數值比照原本主手裝備(稀有 3、史詩 6、傳說 8、神話 10＋副詞條)。
   ● 圖：GPT(Codex)生圖放 img/wpn/<itemId>.webp；還沒到的先用種類小圖示當暫用圖(MZ_WPN.has 記已到貨的)。
   ● MZ_WPN.allow[英雄代號]＝可拿的種類；沒列到的英雄不限制。
   ● 小圖示：每種一個 64×64 SVG，主色＋點綴色兩色、深色描邊(跟九元素符號同一套做法)，內嵌不用另外下載。 */
(function(){
if(window.MZ_WPN)return;
/* 種類：[代號, 名稱, 主色, 點綴色, 描邊, 主屬性 atk/sp, 副詞條, 圖示路徑[[d, 0主色/1點綴/2只描線],...]] */
var T=[
 ['blade','刀','#BFE4FF','#D9822B','#1E3A5F','atk','crit',[['M50 5C59 18 42 40 27 47L20 40C34 32 45 20 50 5Z',0],['M20 40L27 47L14 60L7 53Z',1],['M15 39L28 52',2]]],
 ['sword','劍','#DDE8F5','#F2C230','#2B3A55','atk','allDmg',[['M32 3L38 11V40H26V11Z',0],['M15 40H49V47H15Z',1],['M29 47H35V56H29Z',1],['M32 55A4.5 4.5 0 1 1 31.9 55Z',1]]],
 ['staff','杖','#8E5A2B','#5FD9FF','#3A2410','sp','skDmg',[['M29.5 22H34.5V61H29.5Z',0],['M32 3A10 10 0 1 1 31.9 3Z',1],['M22 20Q32 28 42 20',2]]],
 ['rod','棍','#C98A3E','#E04848','#4A2A0C','atk','spd',[['M9 52L50 6L57 13L16 59Z',0],['M9 52L16 59L21 54L14 47Z',1],['M50 6L57 13L52 18L45 11Z',1]]],
 ['axe','斧','#A8B4C2','#8B5A2B','#26303A','atk','naDmg',[['M28 7H34V61H28Z',1],['M34 9C50 6 60 17 57 34C49 29 41 29 34 31Z',0],['M28 11C16 10 9 19 11 28C17 25 23 25 28 26Z',0]]],
 ['spear','槍','#C4CCD6','#E53935','#2A3340','atk','crit',[['M30 23H34V61H30Z',1],['M32 2L41 15L32 24L23 15Z',0],['M27 24H37L40 33H24Z',1]]],
 ['gun','手鎗','#6E7C8C','#C68A3A','#1C232B','atk','crit',[['M7 20H52V31H7Z',0],['M24 31H35L31 52H18Z',1],['M30 31Q32 40 26 40',2]]],
 ['cannon','火炮','#56636F','#C27A2C','#161C22','atk','allDmg',[['M9 38L45 14L55 28L19 50Z',0],['M44 13A8 8 0 1 1 56 29',2],['M26 46A10 10 0 1 1 25.9 46Z',1]]],
 ['whip','鞭','#A0522D','#F4C542','#3B1D0C','atk','skDmg',[['M6 56L17 45L22 50L11 61Z',1],['M20 47C40 30 9 19 33 10C46 5 58 14 52 25C48 31 41 27 44 22',2]]],
 ['book','書','#6A4BC4','#F4D35E','#22163F','sp','skDmg',[['M8 13Q21 6 32 13Q43 6 56 13V54Q43 47 32 54Q21 47 8 54Z',0],['M32 13V54',2],['M40 9H46V24L43 21L40 24Z',1]]],
 ['ball','球','#FF8A3D','#FFE6C9','#5A2200','sp','naDmg',[['M32 7A25 25 0 1 1 31.9 7Z',0],['M10 24Q32 34 54 24M10 40Q32 30 54 40',2],['M32 7Q22 32 32 57',2],['M38 12A6 4 -30 1 1 37.9 12Z',1]]],
 ['scythe','鐮刀','#A587E6','#5A4630','#1F1530','atk','crit',[['M17 61L40 6L45 8L22 63Z',1],['M41 6C58 7 62 25 57 36C52 21 44 15 33 15Z',0]]],
 ['bow','弓箭','#B5763A','#ECE4CF','#3F240C','atk','crit',[['M16 5C44 15 44 49 16 59L13 54C36 45 36 19 13 10Z',0],['M15 8L15 56',2],['M8 32H52',2],['M52 32L44 26V38Z',1],['M8 32L4 27V37Z',1]]],
 ['boomer','迴力鏢','#F0A63C','#C0392B','#5A3410','atk','skDmg',[['M10 44L29 11Q33 5 38 11L56 40Q58 49 49 46L34 21L21 49Q15 55 10 44Z',0],['M29 11Q33 5 38 11L35 17L32 17Z',1]]],
 ['hammer','鎚','#97A4B2','#A0522D','#232A31','atk','naDmg',[['M29 25H35V61H29Z',1],['M10 7H54V27H10Z',0],['M14 12H50',2]]],
 ['sling','彈弓','#8B5A2B','#E74C3C','#3A230E','atk','naDmg',[['M29 61V35L14 10L21 7L32 26L43 7L50 10L35 35V61Z',0],['M17 12Q32 34 47 12',2],['M32 22A5 5 0 1 1 31.9 22Z',1]]],
 ['fist','拳套','#E53935','#FFD54F','#5A0E0E','atk','naDmg',[['M15 30C15 17 23 12 31 12H44C53 12 55 21 53 30V43H15Z',0],['M15 43H53V56H15Z',1],['M27 12V27M38 12V27',2]]],
 ['dart','飛鏢','#B2BDCB','#E53935','#1F2833','atk','crit',[['M32 3L38 26L61 32L38 38L32 61L26 38L3 32L26 26Z',0],['M32 26A6 6 0 1 1 31.9 26Z',1]]],
 ['brush','畫筆','#3E7BFA','#FF4FA3','#14285A','sp','allDmg',[['M45 3L54 12L27 39L18 30Z',0],['M18 30L27 39C23 49 14 57 5 59C7 50 11 38 18 30Z',1],['M31 26L40 35',2]]]
];
var NAMES={
 blade:['練習木刀','柴刀','竹刀','鋼柳葉刀','斬月彎刀','疾風太刀','赤炎大刀','雷切長刀','霜月寒刀','星斬・天光太刀'],
 sword:['練習木劍','青銅短劍','鐵劍','騎士長劍','寒冰劍','疾雷劍','聖光劍','龍鱗劍','星辰聖劍','創世之劍'],
 staff:['樹枝杖','橡木法杖','學徒魔杖','水晶法杖','月光杖','火焰權杖','世界樹之杖','星辰權杖','雷霆神杖','萬象智慧杖'],
 rod:['掃把柄','竹棍','齊眉棍','鐵頭棍','三節棍','降魔寶棍','如意長棍','盤龍棍','雲紋鐵棒','定海神棍'],
 axe:['伐木小斧','石斧','鐵手斧','雙刃戰斧','寒霜斧','熔岩斧','雷鳴巨斧','開山神斧','龍首戰斧','劈天巨斧'],
 spear:['竹槍','木矛','鐵尖槍','紅纓槍','銀龍槍','三叉戟','破軍長戟','疾風騎槍','雷神之矛','天穹神槍'],
 gun:['水槍','玩具手槍','泡泡槍','左輪手槍','雙管手槍','蒸汽手銃','雷射光槍','星光魔銃','黃金左輪','銀河粒子槍'],
 cannon:['紙箱炮','煙火筒','小鐵炮','青銅火炮','蒸汽加農炮','臼炮','龍口火炮','雷擊炮','海神巨炮','天穹要塞炮'],
 whip:['跳繩','藤鞭','皮鞭','九節鞭','荊棘鞭','雷光鞭','火龍鞭','星鍊長鞭','封神金鞭','銀河星鍊'],
 book:['作業簿','圖鑑百科','魔法入門書','大字典','星象圖錄','元素魔典','古代卷軸書','智者之書','禁咒大典','萬象全知書'],
 ball:['躲避球','皮球','排球','籃球','足球','火焰流星球','雷電彈力球','冰晶球','黃金獎盃球','星核能量球'],
 scythe:['割草鐮刀','稻穗鐮','鐵鐮刀','月牙鐮','幽影鐮','血月鐮','冥河鐮刀','星蝕鐮','死神巨鐮','終焉之鐮'],
 bow:['竹弓','木弓','獵人短弓','長弓','複合弓','疾風弓','精靈長弓','射日神弓','星辰之弓','天穹萬矢弓'],
 boomer:['紙迴力鏢','木製迴力鏢','竹迴力鏢','鐵迴力鏢','疾風迴力鏢','銀齒迴力鏢','月輪鏢','雙月迴旋刃','烈日迴旋輪','星環迴旋刃'],
 hammer:['玩具槌','木槌','石錘','鍛造鎚','大木鎚','雷鳴戰鎚','熔岩鍛鎚','巨人戰鎚','聖光審判鎚','震天神鎚'],
 sling:['樹叉彈弓','橡皮筋彈弓','竹彈弓','獵人彈弓','鋼架彈弓','火石彈弓','雷光彈弓','流星彈弓','精靈彈弓','星墜彈弓'],
 fist:['拳擊手套','布手綁','皮拳套','鐵拳套','虎爪拳套','熔岩拳套','雷霆鐵拳','龍爪拳套','金剛拳套','破天神拳'],
 dart:['紙飛鏢','竹飛鏢','鐵飛鏢','苦無','手裡劍','毒刺飛針','風車手裡劍','影月飛刃','雷光飛鏢','千影飛刃'],
 brush:['蠟筆','水彩筆','毛筆','油畫筆','彩虹畫筆','墨龍毛筆','星光畫筆','夢境調色筆','創世彩筆','萬象神筆']
};
var RA={rare:['稀有','#66ddff'],epic:['史詩','#aa66ff'],legend:['傳說','#ffaa44'],mythic:['神話','#ff44ff']};
var RR=['rare','rare','rare','epic','epic','epic','legend','legend','legend','mythic'];
/* 數值：[主屬性, 副詞條, 第三詞條(爆擊或所有傷害)] */
var VAL=[[3,0,0],[2,4,0],[4,0,0],[6,6,0],[5,8,0],[7,4,0],[8,7,0],[8,5,5],[9,6,0],[10,9,8]];
var C={},SVG={},list=[];
T.forEach(function(t){
 var k=t[0];C[k]={n:t[1],main:t[2],acc:t[3],dark:t[4]};
 SVG[k]='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256">'+t[7].map(function(p){
  return p[1]===2?'<path d="'+p[0]+'" fill="none" stroke="'+t[4]+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
   :'<path d="'+p[0]+'" fill="'+(p[1]?t[3]:t[2])+'" stroke="'+t[4]+'" stroke-width="2.2" stroke-linejoin="round"/>'}).join('')+'</svg>';
 NAMES[k].forEach(function(n,i){
  var r=RR[i],v=VAL[i],fx=[{k:t[5],v:v[0]}];if(v[1])fx.push({k:t[6],v:v[1]});if(v[2]){var k3=t[5]==='sp'?(t[6]==='allDmg'?'skDmg':'allDmg'):(t[6]==='crit'?'allDmg':'crit');fx.push({k:k3,v:v[2]})}
  list.push({itemId:'w_'+k+'_'+i,n:n,icon:'⚔️',wt:k,wtN:t[1],slot:'main',slotN:'主手',r:r,rn:RA[r][0],color:RA[r][1],fx:fx});
 });
});
/* 159 位英雄可拿的武器種類(12-20 看英雄圖判斷：手上拿武器的只給那一種；沒拿的依技能/身分給 1～3 種) */
var ALLOW={"sword":["sword"],"bball":["ball"],"flute":["staff","rod","dart"],"cg":["brush"],"violin":["bow","whip","staff"],"coder":["book","gun","sling"],"twin":["staff","book","ball"],"drama":["whip","sword","dart"],"nerd":["book"],"zoo":["whip","sling","boomer"],"mjj":["sword"],"track":["spear","dart","boomer"],"miko":["bow","staff","dart"],"tengu":["boomer","staff","rod"],"fmage":["staff","book","ball"],"priest":["staff","book","hammer"],"guard":["spear"],"assn":["blade","dart"],"angel":["brush"],"ugod":["spear"],"odin":["spear"],"mazu":["staff","book","whip"],"zcg":["sword"],"ama":["staff","ball","book"],"tsuk":["staff"],"onmyo":["book","dart","staff"],"xue":["blade"],"tamamo":["ball","whip","staff"],"hellg":["blade"],"redp":["dart","sword","gun"],"vamp":["scythe","whip","dart"],"tmage":["staff","whip","book"],"astro":["staff"],"shuten":["rod"],"dmage":["staff","book","scythe"],"qiongqi":["fist"],"samurai":["blade"],"archer":["bow"],"wood":["staff"],"steam":["sword"],"slimeman":["blade"],"sci":["book","sling","ball"],"crimson":["fist"],"nail":["cannon","hammer"],"dragcall":["staff","whip","book"],"lava":["fist","hammer","cannon"],"flamegirl":["fist","ball","staff"],"ghostfox":["fist","dart"],"nico":["ball","fist"],"catchief":["staff","book","dart"],"detainer":["sword"],"cloud":["staff","ball","boomer"],"inventor":["gun","sling","book"],"itteach":["book","gun","sling"],"smith":["hammer"],"detect":["gun","book","dart"],"alchboy":["sling","staff","book"],"magician":["staff"],"holynec":["scythe","staff"],"blade":["blade"],"paladin":["hammer"],"image":["staff"],"lmage":["staff","book","ball"],"thief":["dart","blade","boomer"],"bard":["bow","book","dart"],"dancer":["whip","boomer","dart"],"sheriff":["gun"],"alchem":["book","ball","staff"],"monk":["fist"],"strat":["book","staff","boomer"],"strong":["axe"],"mortal":["brush","sling","rod"],"mech":["cannon","hammer","gun"],"scholar":["book"],"timemage":["staff","book","ball"],"xiaoli":["fist"],"kinder":["ball","sling"],"cyborg":["fist","cannon"],"trex":["fist","cannon"],"oniking":["fist","ball"],"necro":["staff","scythe","book"],"bunai":["sling","ball"],"bomber":["cannon","ball","fist"],"hadesch":["whip","scythe","staff"],"medhorse":["dart","ball"],"wfox":["ball"],"milin":["rod","boomer"],"viking":["blade","cannon","axe"],"zeus":["staff"],"wspirit":["axe","boomer"],"gunner":["gun"],"match":["dart","rod"],"bluedragon":["ball"],"phoenix":["dart","ball"],"puppet":["whip","staff"],"shroomgirl":["ball","sling","staff"],"clown":["cannon"],"mermaid":["bow"],"hotgirl":["dart","blade"],"youyou":["ball","whip"],"hacker":["gun","book"],"windmage":["staff"],"dolphin":["ball"],"robo2":["fist","sling","ball"],"athena":["spear"],"aso":["ball","fist"],"reaper":["scythe"],"zhuyue":["whip","staff"],"catbunny":["staff"],"nezha":["spear"],"wukong":["rod"],"guanyu":["blade"],"jiang":["rod"],"zhuge":["book","staff","dart"],"aries":["sword"],"taurus":["hammer"],"gemini":["sword"],"cancer":["staff"],"leo":["sword"],"virgo":["staff"],"libra":["sword","staff","book"],"scorpio":["whip","fist","dart"],"sagit":["bow"],"capri":["spear"],"aquar":["ball","staff"],"pisces":["whip","ball","staff"],"yangjian":["spear"],"liubei":["sword"],"zhangfei":["spear"],"zhaoyun":["spear"],"tangseng":["staff"],"bajie":["rod"],"wujing":["rod"],"watan":["bow"],"biyung":["bow","spear","blade"],"mayaw":["spear"],"lavas":["spear"],"baleng":["whip","staff"],"simalao":["spear","rod"],"mgirl":["staff"],"idol":["rod","ball"],"pastry":["hammer","rod","ball"],"manga":["brush"],"beauty":["brush"],"chef":["blade","hammer"],"astron":["gun","hammer"],"pharaoh":["staff"],"cleo":["whip","staff","dart"],"bullking":["rod"],"lubu":["spear"],"chiyou":["axe"],"protag":["sword","ball","book"],"mona":["staff","book"],"solfall":["staff"],"voidgod":["blade"],"striker":["ball","fist"],"hexdoll":["blade"],"locklord":["whip","staff","dart"],"mooncap":["staff","ball"],"leona":["dart","sling","ball"],"xmasboy":["staff","sling","ball"],"angking":["sword","spear"],"dartman":["dart","boomer","blade"],"luarmor":["sword","blade","hammer"],"elfsup":["staff","book","sling"]};
var URI={};
function uri(k){if(!SVG[k])return '';return URI[k]||(URI[k]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(SVG[k]))}
/* 已經有 GPT 正式圖的武器(itemId)：到貨後加進來就會改用 img/wpn/<itemId>.webp */
var HAS={};list.forEach(function(g){HAS[g.itemId]=1});   /* ★ 12-20 GPT 正式圖 190 張全部到貨(19 類×10，img/wpn/<itemId>.webp，512 透明) */
function art(g){if(!g||!g.wt)return '';if(HAS[g.itemId])return '../muzha-test/img/wpn/'+g.itemId+'.webp';return uri(g.wt)}
function html(k,o){o=o||{};if(!SVG[k])return '';var s=o.size||'1.1em';
 return '<img class="wpI'+(o.cls?' '+o.cls:'')+'" src="'+uri(k)+'" alt="'+C[k].n+'" title="'+C[k].n+'" style="width:'+s+';height:'+s+';vertical-align:-.18em;object-fit:contain">'}
window.MZ_WPN={T:T.map(function(t){return t[0]}),C:C,SVG:SVG,list:list,uri:uri,art:art,html:html,HAS:HAS,allow:ALLOW};
})();
