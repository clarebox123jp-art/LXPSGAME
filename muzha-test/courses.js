window.MZPracticeCourses={
  "sword": {
    "name": "劍士",
    "enemy": "goblin",
    "count": 1,
    "allies": [],
    "steps": [
      {
        "event": "ack",
        "title": "天賦・連斬",
        "hint": "技能或重擊命中有 30% 機會回復 1 能量，每 5 秒最多一次。點「知道了」開始。",
        "action": "ack"
      },
      {
        "event": "normalHit",
        "title": "普攻・劍斬",
        "hint": "揮劍擊中靠近的哥布林。",
        "action": "atk"
      },
      {
        "event": "heavyHit",
        "title": "重擊・蓄力斬",
        "hint": "蓄滿後放開，對準敵人重斬！",
        "action": "heavy"
      },
      {
        "event": "quickFourthHit",
        "title": "專屬・第四下快斬",
        "hint": "連按三下，看到「再按！」馬上補第四下。",
        "action": "atk",
        "reset": true
      },
      {
        "title": "S1・迅雷連斬",
        "hint": "衝向哥布林，連續斬擊三次。",
        "action": "s1",
        "event": "s1",
        "skill": "s1",
        "chant": false,
        "stationary": true,
        "hits": 3
      },
      {
        "title": "S2・刀背擊",
        "hint": "打掉敵人的增益，讓牠暈眩。",
        "action": "s2",
        "event": "s2",
        "skill": "s2",
        "chant": false,
        "stationary": true,
        "hits": 1,
        "status": "stun",
        "setup": "enemyBuff"
      },
      {
        "title": "爆發・劍神連斬",
        "hint": "連斬七次，最後一擊讓敵人暈眩。",
        "action": "bu",
        "event": "bu",
        "skill": "bu",
        "chant": true,
        "stationary": true,
        "hits": 7,
        "status": "stun"
      }
    ]
  },
  "priest": {
    "name": "祭司",
    "enemy": "shroom",
    "count": 1,
    "allies": [
      "sword",
      "archer",
      "fmage"
    ],
    "steps": [
      {
        "event": "ack",
        "title": "天賦・聖癒",
        "hint": "普攻有 60% 機會為血量最少的隊友回血 25%，每 3 秒最多一次。點「知道了」開始。",
        "action": "ack"
      },
      {
        "event": "normalHit",
        "title": "普攻・聖光",
        "hint": "讓聖光擊中毒孢菇魔。",
        "action": "atk"
      },
      {
        "event": "heavyHit",
        "title": "重擊・蓄力聖光",
        "hint": "蓄滿後放開，打出強力聖光。",
        "action": "heavy"
      },
      {
        "event": "holyOrbHealed",
        "title": "專屬・聖癒光球",
        "hint": "反覆攻擊，直到光球飛向血量最少的隊友。",
        "action": "atk",
        "reset": true,
        "setup": "allyHurt"
      },
      {
        "title": "S1・救贖神光",
        "hint": "救回倒下的隊友，讓他一段時間不受不利狀態。",
        "action": "s1",
        "event": "s1",
        "skill": "s1",
        "chant": false,
        "stationary": true,
        "revive": true,
        "setup": "allyDown"
      },
      {
        "title": "S2・治癒之風",
        "hint": "為全隊回血，清除毒孢帶來的中毒。",
        "action": "s2",
        "event": "s2",
        "skill": "s2",
        "chant": false,
        "stationary": true,
        "heal": true,
        "cleanse": true,
        "setup": "allyPoison"
      },
      {
        "title": "爆發・璀璨聖光",
        "hint": "救回倒下的隊友並治療全隊，一段時間抵抗不利狀態。",
        "action": "bu",
        "event": "bu",
        "skill": "bu",
        "chant": true,
        "stationary": true,
        "heal": true,
        "revive": true,
        "pure": true,
        "setup": "allyDown"
      }
    ]
  },
  "fmage": {
    "name": "火法師",
    "enemy": "vine",
    "count": 3,
    "allies": [],
    "steps": [
      {
        "event": "ack",
        "title": "天賦・焚滅",
        "hint": "普攻有 60% 機會消除敵人的增益。點「知道了」開始。",
        "action": "ack"
      },
      {
        "event": "normalHit",
        "title": "普攻・火彈",
        "hint": "用火彈打中草屬性的棘藤妖。",
        "action": "atk"
      },
      {
        "event": "heavyHit",
        "title": "重擊・大火球",
        "hint": "蓄滿後放開，射出大火球。",
        "action": "heavy"
      },
      {
        "event": "fireTrailCreated",
        "title": "專屬・火焰地板",
        "hint": "蓄滿後放開，火球沿路留下 3 秒火焰，遇水會熄滅。",
        "action": "heavy",
        "reset": true
      },
      {
        "title": "S1・火焰球",
        "hint": "火球命中後，會再追加一次必中傷害。",
        "action": "s1",
        "event": "s1",
        "skill": "s1",
        "chant": false,
        "stationary": true,
        "hits": 2,
        "pierce": true
      },
      {
        "title": "S2・地獄之火",
        "hint": "點燃聚在一起的棘藤妖，讓牠們持續燃燒。",
        "action": "s2",
        "event": "s2",
        "skill": "s2",
        "chant": false,
        "stationary": true,
        "hits": 3,
        "area": 3,
        "status": "burn"
      },
      {
        "title": "爆發・烈焰爆發",
        "hint": "讓範圍內的敵人分攤傷害，並陷入強力燃燒。",
        "action": "bu",
        "event": "bu",
        "skill": "bu",
        "chant": true,
        "stationary": true,
        "hits": 3,
        "area": 3,
        "status": "burn",
        "strong": true
      }
    ]
  },
  "archer": {
    "name": "神射手",
    "enemy": "stag",
    "count": 1,
    "allies": [],
    "steps": [
      {
        "event": "ack",
        "title": "天賦・伏擊",
        "hint": "普攻有 60% 機會在腳邊設陷阱，擋住下一次普攻。點「知道了」開始。",
        "action": "ack"
      },
      {
        "event": "normalHit",
        "title": "普攻・鎖定",
        "hint": "射中敵人，留意頭上的紅色準星。",
        "action": "atk"
      },
      {
        "event": "heavyHit",
        "title": "重擊・蓄力箭",
        "hint": "蓄滿後放開，射出強力一箭。",
        "action": "heavy"
      },
      {
        "event": "lockedArrowOverObstacle",
        "title": "專屬・鎖定拋射",
        "hint": "鎖定木欄對面的敵人，再射一箭越過木欄擊中牠。",
        "action": "atk",
        "reset": true,
        "setup": "obstacle",
        "stationary": true
      },
      {
        "title": "S1・瞄準射擊",
        "hint": "射出必中箭，穿透護盾、無敵和減傷。",
        "action": "s1",
        "event": "s1",
        "skill": "s1",
        "chant": false,
        "stationary": true,
        "hits": 1,
        "pierce": true,
        "setup": "enemyShield"
      },
      {
        "title": "S2・天羅地網",
        "hint": "用羅網困住小怪；對菁英和首領會改成額外傷害。",
        "action": "s2",
        "event": "s2",
        "skill": "s2",
        "chant": false,
        "stationary": true,
        "hits": 1,
        "retry": true,
        "status": "root"
      },
      {
        "title": "爆發・流星箭雨",
        "hint": "降下必中箭雨，有機會強力困住敵人；沒困住就再放一次。",
        "action": "bu",
        "event": "bu",
        "skill": "bu",
        "chant": true,
        "stationary": true,
        "hits": 1,
        "pierce": true,
        "retry": true,
        "status": "root"
      }
    ]
  }
};
// R / SR · isolated altar lessons
Object.assign(window.MZPracticeCourses,{
  bball: {name:"籃球隊員",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・接力","action":"ack","hint":"接力：全隊普攻 50% 機率暴擊，傷害 +50%。點「知道了」開始。","event":"ack","enemy":"shroom"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"bball-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"bball-2","check":["heavy"]},
    {"title":"專屬・三分線外","action":"s1","hint":"按 E，站在虛線外投進三分球","event":"bball-3","touch":"點「技能一」鈕，站在虛線外投進三分球","hold":false,"check":["far"],"setup":"far"},
    {"title":"S1・三分投射","action":"s1","hint":"按 E，特技250%傷害，暴擊時+2能量","event":"bball-4","skill":"s1","chant":false,"check":["hit"]},
    {"title":"S2・運球","action":"s2","hint":"按 R，友方全體普攻變2次（1回合）","event":"bball-5","skill":"s2","chant":false,"check":["+dribble"]},
    {"title":"爆發・絕殺灌籃","action":"bu","hint":"按 Q，特技750%必中無視有利1名對手，全隊速度提升2回合","event":"bball-6","skill":"bu","chant":true,"check":["hit","+haste"]}
  ]},
  flute: {name:"直笛團員",practice:{"count": 3, "allies": ["sword", "archer"]},steps:[
    {"title":"天賦・妙音","action":"ack","hint":"妙音：普攻 50% 機率使目標狂亂 1 回合。點「知道了」開始。","event":"ack","enemy":"vine"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"flute-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"flute-2","check":["heavy"]},
    {"title":"專屬・笛音震波","action":"heavy","hint":"按住攻擊或 J，讓同一道音波打中兩隻小怪","event":"flute-3","touch":"按住攻擊，讓同一道音波打中兩隻小怪","hold":false,"check":["wave"]},
    {"title":"S1・不熟練習曲","action":"s1","hint":"按 E，依特技70%傷害全體對手並附加「魔音」2回合","event":"flute-4","skill":"s1","chant":false,"check":["hit","-magic"]},
    {"title":"S2・餘音繞樑","action":"s2","hint":"按 R，使全體友方持續恢復5回合，同時使全體對手中毒5回合","event":"flute-5","skill":"s2","chant":false,"check":["+regen","-poison"]},
    {"title":"爆發・天籟之音","action":"bu","hint":"按 Q，特技600%全體分攤傷害+狂亂1回合，我方治療+持續恢復5回合","event":"flute-6","skill":"bu","chant":true,"check":["hit","-confuse","revive","+regen"],"setup":"allyDown"}
  ]},
  cg: {name:"電腦繪圖師",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・上色","action":"ack","hint":"上色：每 10 秒幫血最少的隊友加 50 護盾。點「知道了」開始。","event":"ack","enemy":"vine"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"cg-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"cg-2","check":["heavy"]},
    {"title":"專屬・畫出補給","action":"heavy","hint":"按住攻擊或 J，重擊畫出一件補給，沒出現就再試","event":"cg-3","touch":"按住攻擊，重擊畫出一件補給，沒出現就再試","hold":false,"check":["drop"]},
    {"title":"S1・圖層隱藏","action":"s1","hint":"按 E，使全體對手有利狀態失效1回合，再依特技造成傷害","event":"cg-4","skill":"s1","chant":false,"check":["hit","strip","-nobuff"],"setup":"enemyBuff"},
    {"title":"S2・色彩噴濺","action":"s2","hint":"按 R，友方全體獲得隨機有利狀態+50%效果（2回合）及20護盾","event":"cg-5","skill":"s2","chant":false,"check":["+shield"]},
    {"title":"爆發・萬物創生","action":"bu","hint":"按 Q，特技600%傷害全體平均分攤（必中），再抽3張物品卡","event":"cg-6","skill":"bu","chant":true,"check":["hit","drops"]}
  ]},
  violin: {name:"弦樂團員",practice:{"count": 1, "allies": ["sword", "archer"]},steps:[
    {"title":"天賦・流浪演奏","action":"ack","hint":"流浪演奏：詠唱時能以半速移動。弦音反彈：中不利狀態時 30% 反彈給附近敵人。點「知道了」開始。","event":"ack","enemy":"shroom"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"violin-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"violin-2","check":["heavy"]},
    {"title":"專屬・拉滿四段","action":"s1","hint":"按 E，按住直到詠唱結束，打出四段","event":"violin-3","touch":"點「技能一」鈕，按住直到詠唱結束，打出四段","hold":true,"check":["four"]},
    {"title":"S1・小星星變奏曲","action":"s1","hint":"按 E，特技30%傷害敵方全體3~4次，無視有利狀態","event":"violin-4","skill":"s1","chant":false,"check":["three"]},
    {"title":"S2・雙小提琴協奏曲","action":"s2","hint":"按 R，用特技恢復HP最低的2名友方（可復活）","event":"violin-5","skill":"s2","chant":false,"check":["revive","heal"],"setup":"allyDown allyHurt"},
    {"title":"爆發・流浪者之歌","action":"bu","hint":"按 Q，特技40%傷害全體3~5次（必中），並恢復我方全體HP（可復活）","event":"violin-6","skill":"bu","chant":true,"check":["three","revive"],"setup":"allyDown"}
  ]},
  coder: {name:"程式設計師",practice:{"count": 3, "allies": ["sword", "archer"]},steps:[
    {"title":"天賦・加成","action":"ack","hint":"加成：在隊伍裡時全隊攻擊、特技 +3。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"coder-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"coder-2","check":["heavy"]},
    {"title":"專屬・防火牆","action":"atk","hint":"點攻擊或按 J，開戰示範，讓防火牆擋下反擊","event":"coder-3","touch":"點攻擊，開戰示範，讓防火牆擋下反擊","hold":false,"check":["firewall"]},
    {"title":"S1・修改代碼","action":"s1","hint":"按 E，(被動)使用物品卡時，依卡片賣價×10對敵方1人造成傷害","event":"coder-4","skill":"s1","chant":false,"check":["hit","spent"],"setup":"item"},
    {"title":"S2・邏輯優化","action":"s2","hint":"按 R，清除友方1人所有不利狀態，每個狀態恢復20%HP，免疫2回合","event":"coder-5","skill":"s2","chant":false,"check":["selfclean","selfheal","+pure"],"setup":"selfPoison selfHurt"},
    {"title":"爆發・BUG修復","action":"bu","hint":"按 Q，不利轉有利+全體恢復50%HP(可復活)+2名對手無法行動","event":"coder-6","skill":"bu","chant":true,"check":["revive","-stun"],"setup":"allyDown"}
  ]},
  track: {name:"田徑隊員",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・疾走","action":"ack","hint":"疾走：放技能時 60% 機率換人冷卻歸零。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"track-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"track-2","check":["heavy"]},
    {"title":"專屬・跨欄","action":"move","hint":"連點兩次右方向並按住跑，自動跨過面前的小怪。","event":"track-3","touch":"連點兩次右方向並按住跑，自動跨過面前的小怪。","hold":false,"check":["hurdle"],"setup":"hurdle"},
    {"title":"S1・起跑衝刺","action":"move","hint":"向右移動，體驗起跑衝刺的加速效果。","event":"track-4","skill":"","chant":false,"check":["startDash"],"setup":"startDash"},
    {"title":"S2・接力傳遞","action":"s2","hint":"按 R，攻擊+速度×150%傷害1名敵人，下一位行動友方傷害/治療+50%","event":"track-5","skill":"s2","chant":false,"check":["hit","relay"]},
    {"title":"爆發・極速閃燃","action":"bu","hint":"按 Q，速度800%全體分攤傷害、獲得7能量、附加閃燃、再行動","event":"track-6","skill":"bu","chant":true,"check":["hit","+flash"]}
  ]},
  drama: {name:"小劇團員",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・吃苦","action":"ack","hint":"吃苦：受傷時 25% 機率變成回血。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"drama-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"drama-2","check":["heavy"]},
    {"title":"專屬・勝利姿勢","action":"heavy","hint":"按住攻擊或 J，重擊吸引小怪停下看你，沒擺姿勢就再試","event":"drama-3","touch":"按住攻擊，重擊吸引小怪停下看你，沒擺姿勢就再試","hold":false,"check":["pose"]},
    {"title":"S1・變臉戲法","action":"s1","hint":"按 E，先隨機附加有利狀態1回合，再用特技+攻擊+速度造成傷害","event":"drama-4","skill":"s1","chant":false,"check":["hit","bonus"]},
    {"title":"S2・舞台聚光燈","action":"s2","hint":"按 R，強迫1名敵人「被挑釁」只能攻擊施展者，並使其失明2回合","event":"drama-5","skill":"s2","chant":false,"check":["-blind","taunt"]},
    {"title":"爆發・謝幕掌聲","action":"bu","hint":"按 Q，依場上倒下(敵我雙方)人數×3恢復能量，再以當前能量提升全體攻擊和特技","event":"drama-6","skill":"bu","chant":true,"check":["+atkup"]}
  ]},
  zoo: {name:"動物學家",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・獸盟","action":"ack","hint":"獸盟：跟班傷害 ×2。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"zoo-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"zoo-2","check":["heavy"]},
    {"title":"專屬・動物委託","action":"atk","hint":"點攻擊或按 J，把魔物打到半血以下，確認已達捕捉門檻","event":"zoo-3","touch":"點攻擊，把魔物打到半血以下，確認已達捕捉門檻","hold":false,"check":["capture"],"setup":"capture"},
    {"title":"S1・動物召喚","action":"s1","hint":"按 E，用特技攻擊HP最低的敵方1~2次並召喚1隻寵物","event":"zoo-4","skill":"s1","chant":false,"check":["hit","pet"]},
    {"title":"S2・動物守護","action":"s2","hint":"按 R，2回合內友方全體的卡片、寵物和能量受到保護，每隻寵物為動物學家減傷10%","event":"zoo-5","skill":"s2","chant":false,"check":["+dr"]},
    {"title":"爆發・動物大軍","action":"bu","hint":"按 Q，呼喚4隻隨機寵物供全隊攜帶，並保護友方全體2回合","event":"zoo-6","skill":"bu","chant":true,"check":["pet"]}
  ]},
  xiaoli: {name:"小力",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・關心","action":"ack","hint":"關心：在隊上時全隊受到傷害 -15%；隊伍每放 1 次技能，30% 機率用特技 80% 治療血最少的隊友（冷卻 5 秒）。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"xiaoli-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"xiaoli-2","check":["heavy"]},
    {"title":"專屬・嗅出寶箱","action":"move","hint":"往右跟著黃色箭頭接近寶箱","event":"xiaoli-3","touch":"往右跟著黃色箭頭接近寶箱","hold":false,"check":["sniff"],"setup":"chest"},
    {"title":"S1・忠犬守護","action":"s1","hint":"按 E，1回合內友方受傷轉移50%給自己（HP至少1）","event":"xiaoli-4","skill":"s1","chant":false,"check":["+dr","+shield"]},
    {"title":"S2・愛護校犬","action":"s2","hint":"按 R，(被動)開場隱身10回合並每回合依特技恢復HP，時間到回去休息","event":"xiaoli-5","skill":"s2","chant":false,"check":["+invinc","selfheal"],"setup":"selfHurt"},
    {"title":"爆發・夾尾皺眉","action":"bu","hint":"按 Q，全體對手無法使用造成傷害的技能或物品（2回合）","event":"xiaoli-6","skill":"bu","chant":true,"check":["-weak"]}
  ]},
  kinder: {name:"幼兒園小孩",practice:{"count": 3, "allies": ["sword"]},steps:[
    {"title":"天賦・賣萌","action":"ack","hint":"賣萌：在隊上時全隊受到傷害 -10%。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"kinder-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"kinder-2","check":["heavy"]},
    {"title":"專屬・隊友掩護","action":"atk","hint":"點攻擊或按 J，觀察小怪有沒有改瞄準其他隊友","event":"kinder-3","touch":"點攻擊，觀察小怪有沒有改瞄準其他隊友","hold":false,"check":["cover"]},
    {"title":"S1・大聲啼哭","action":"s1","hint":"按 E，依敵人HP10%傷害全體，75%機率使其攻擊和特技-10%（2回合，不可堆疊）","event":"kinder-4","skill":"s1","chant":false,"check":["hit","-weak"]},
    {"title":"S2・午睡時間","action":"s2","hint":"按 R，(主動)自身進入睡眠最多4回合並獲得50護盾，睡眠期間每回合恢復25%HP","event":"kinder-5","skill":"s2","chant":false,"check":["+shield","+regen"]},
    {"title":"爆發・夢境時光","action":"bu","hint":"按 Q，睡眠中發動：HP10%傷害全體，攻擊和特技-25%持續1回合","event":"kinder-6","skill":"bu","chant":true,"check":["hit","-weak"]}
  ]},
  robo2: {name:"機關王雙人組",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・機關分析","action":"ack","hint":"機關分析：戰鬥中每 10 秒自動：拆掉範圍內全部敵人的 1 個有利狀態。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"robo2-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"robo2-2","check":["heavy"]},
    {"title":"專屬・機關彈簧","action":"heavy","hint":"按住攻擊或 J，在前方做出彈簧","event":"robo2-3","touch":"按住攻擊，在前方做出彈簧","hold":false,"check":["spring"]},
    {"title":"S1・機關連結","action":"s1","hint":"按 E，全隊受到傷害 -10% 2 回合","event":"robo2-4","skill":"s1","chant":false,"check":["+dr"]},
    {"title":"S2・重力加速攻擊","action":"s2","hint":"按 R，攻擊 300% 傷害 1 名敵人（無視護盾）","event":"robo2-5","skill":"s2","chant":false,"check":["hit"]},
    {"title":"爆發・霸王投石機","action":"bu","hint":"按 Q，用最大HP×100%對隨機目標造成4次傷害,必中且無視有利狀態;同時全體友方獲得「強力連結」2回合(不會被消除、奪取或交換)","event":"robo2-6","skill":"bu","chant":true,"check":["four","pierce","+dr"],"setup":"enemyShield"}
  ]},
  image: {name:"冰法師",practice:{"count": 3, "allies": []},steps:[
    {"title":"天賦・冰縛","action":"ack","hint":"冰縛：普攻 30% 機率讓敵人緩速 1 回合。點「知道了」開始。","event":"ack","enemy":"vine"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"image-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"image-2","check":["heavy"]},
    {"title":"專屬・重擊結冰","action":"heavy","hint":"按住攻擊或 J，重擊直到敵人結冰","event":"image-3","touch":"按住攻擊，重擊直到敵人結冰","hold":false,"check":["frozen"]},
    {"title":"S1・冰凍之矛","action":"s1","hint":"按 E，水屬性傷害1名對手並冰凍","event":"image-4","skill":"s1","chant":false,"check":["hit","-freeze"]},
    {"title":"S2・暴風雪","action":"s2","hint":"按 R，用特技70%水屬性傷害全體對手,有50%機率冰凍1回合","event":"image-5","skill":"s2","chant":false,"check":["hit","-freeze"]},
    {"title":"爆發・冰封末日","action":"bu","hint":"按 Q，特技800%全體分攤水屬性傷害並強力冰凍（無法免疫）","event":"image-6","skill":"bu","chant":true,"check":["hit","-freeze"]}
  ]},
  lmage: {name:"光法師",practice:{"count": 3, "allies": ["sword"]},steps:[
    {"title":"天賦・目眩","action":"ack","hint":"目眩：普攻 30% 機率讓敵人失明 1 回合。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"lmage-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"lmage-2","check":["heavy"]},
    {"title":"專屬・聖光","action":"heavy","hint":"按住攻擊或 J，讓聖光回復受傷隊友的生命，沒觸發就再試","event":"lmage-3","touch":"按住攻擊，讓聖光回復受傷隊友的生命，沒觸發就再試","hold":false,"check":["light"],"setup":"allyHurt"},
    {"title":"S1・日月同輝","action":"s1","hint":"按 E，光屬性傷害全體對手並治癒全隊","event":"lmage-4","skill":"s1","chant":false,"check":["hit","heal"],"setup":"allyHurt"},
    {"title":"S2・極限閃光","action":"s2","hint":"按 R，使3名對手命中率減半","event":"lmage-5","skill":"s2","chant":false,"check":["-blind"]},
    {"title":"爆發・審判光束","action":"bu","hint":"按 Q，特技600%全體分攤光屬性傷害並治癒全隊，附加強力失明","event":"lmage-6","skill":"bu","chant":true,"check":["hit","heal","-blind"],"setup":"allyHurt"}
  ]},
  thief: {name:"神偷",practice:{"count": 1, "allies": []},steps:[
    {"title":"天賦・順手","action":"ack","hint":"順手：普攻 25% 機率讓敵人有利失效 1 回合。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"thief-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"thief-2","check":["heavy"]},
    {"title":"專屬・順手牽羊","action":"heavy","hint":"按住攻擊或 J，從小怪身上偷取物品","event":"thief-3","touch":"按住攻擊，從小怪身上偷取物品","hold":false,"check":["steal"]},
    {"title":"S1・盜取","action":"s1","hint":"按 E，從對手身上偷取物品/寵物/狀態，追加該場掉落率+10%(乘算，最多3層)","event":"thief-4","skill":"s1","chant":false,"check":["hit","strip","+haste"],"setup":"enemyBuff"},
    {"title":"S2・急速閃躲","action":"s2","hint":"按 R，使速度較慢的對手命中率降至30%（2回合）","event":"thief-5","skill":"s2","chant":false,"check":["+evade"]},
    {"title":"爆發・俠盜飛梭","action":"bu","hint":"按 Q，自己速度+10，傷害1名對手並奪取能量/寵物/有利狀態(全部)/物品，追加該場掉落率+20%(乘算，最多2層)","event":"thief-6","skill":"bu","chant":true,"check":["hit","strip","+haste","+atkup"],"setup":"enemyBuff"}
  ]},
  bard: {name:"吟遊詩人",practice:{"count": 3, "allies": ["sword", "archer"]},steps:[
    {"title":"天賦・頌歌","action":"ack","hint":"頌歌：普攻 25% 機率幫全隊回 10% 血。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"bard-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"bard-2","check":["heavy"]},
    {"title":"專屬・搖籃曲","action":"heavy","hint":"按住攻擊或 J，讓小怪睡著，沒睡著就再試","event":"bard-3","touch":"按住攻擊，讓小怪睡著，沒睡著就再試","hold":false,"check":["lullaby"]},
    {"title":"S1・搖籃曲","action":"s1","hint":"按 E，使全體敵方陷入睡眠2回合","event":"bard-4","skill":"s1","chant":false,"check":["-sleep"]},
    {"title":"S2・天堂樂章","action":"s2","hint":"按 R，治癒全隊、復活1人並附加護盾","event":"bard-5","skill":"s2","chant":false,"check":["revive","+shield"],"setup":"allyDown"},
    {"title":"爆發・無盡長眠","action":"bu","hint":"按 Q，全體敵方強力睡眠，每回合全隊回血","event":"bard-6","skill":"bu","chant":true,"check":["-sleep","+regen"]}
  ]},
  dancer: {name:"舞者",practice:{"count": 3, "allies": []},steps:[
    {"title":"天賦・迷戀","action":"ack","hint":"迷戀：普攻 30% 機率讓敵人造成傷害 -25% 1 回合。點「知道了」開始。","event":"ack","enemy":"shroom"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"dancer-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"dancer-2","check":["heavy"]},
    {"title":"專屬・舞步魅惑","action":"heavy","hint":"按住攻擊或 J，讓最近的小怪轉向幫忙","event":"dancer-3","touch":"按住攻擊，讓最近的小怪轉向幫忙","hold":false,"check":["dance"]},
    {"title":"S1・熱情之舞","action":"s1","hint":"按 E，全隊傷害和治療量提升、技能消耗能量減半","event":"dancer-4","skill":"s1","chant":false,"check":["+atkup","+haste"]},
    {"title":"S2・魅惑之舞","action":"s2","hint":"按 R，使1名目標陷入「強力魅惑」狀態2回合","event":"dancer-5","skill":"s2","chant":false,"check":["-charm"]},
    {"title":"爆發・激戰之舞","action":"bu","hint":"按 Q，全隊強力增攻+省能、敵方增益失效","event":"dancer-6","skill":"bu","chant":true,"check":["+atkup","+haste","-nobuff"]}
  ]},
  astro: {name:"占星師",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・星語","action":"ack","hint":"星語：每 10 秒 40% 機率自己能量 +3。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"astro-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"astro-2","check":["heavy"]},
    {"title":"專屬・星光補能","action":"heavy","hint":"按住攻擊或 J，為能量最少的同伴回復能量","event":"astro-3","touch":"按住攻擊，為能量最少的同伴回復能量","hold":false,"check":["energy"],"setup":"energy"},
    {"title":"S1・命運塔羅牌","action":"s1","hint":"按 E，抽取物品卡並使用或賣出","event":"astro-4","skill":"s1","chant":false,"check":["card"],"setup":"allyHurt"},
    {"title":"S2・轉禍為福","action":"s2","hint":"按 R，消耗能量2+自身最大HP的30%(不足無法使用)，全隊受傷時各獲得2能量（1回合）","event":"astro-5","skill":"s2","chant":false,"check":["fortune"]},
    {"title":"爆發・星空祝福","action":"bu","hint":"按 Q，全隊技能不消耗能量（2回合）","event":"astro-6","skill":"bu","chant":true,"check":["starBless"]}
  ]},
  assn: {name:"刺客",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・劇毒","action":"ack","hint":"劇毒：普攻 60% 機率讓目標中毒 20 秒。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"assn-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"assn-2","check":["heavy"]},
    {"title":"專屬・暗影一擊","action":"atk","hint":"點攻擊或按 J，趁隱身打出加倍的第一擊","event":"assn-3","touch":"點攻擊，趁隱身打出加倍的第一擊","hold":false,"check":["hidden"],"setup":"stealth"},
    {"title":"S1・潛行暗殺","action":"s1","hint":"按 E，(特技+攻擊)×200%傷害並附加出血（-10%HP/回）","event":"assn-4","skill":"s1","chant":false,"check":["hit","-bleed"]},
    {"title":"S2・隱身療傷","action":"s2","hint":"按 R，隱身並恢復自身HP","event":"assn-5","skill":"s2","chant":false,"check":["hide","selfheal"],"setup":"selfHurt"},
    {"title":"爆發・死神之鐮","action":"bu","hint":"按 Q，(攻擊+特技)×400%傷害並隱形，強力出血（無法免疫）","event":"assn-6","skill":"bu","chant":true,"check":["hit","-bleed"]}
  ]},
  vamp: {name:"吸血鬼",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・噬血","action":"ack","hint":"噬血：普攻吸回造成傷害的 25%。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"vamp-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"vamp-2","check":["heavy"]},
    {"title":"專屬・夜行","action":"atk","hint":"點攻擊或按 J，在夜色中擊中敵人，體驗夜間加成","event":"vamp-3","touch":"點攻擊，在夜色中擊中敵人，體驗夜間加成","hold":false,"check":["night"],"setup":"night"},
    {"title":"S1・靈魂收割","action":"s1","hint":"按 E，處決HP未滿10%的對手","event":"vamp-4","skill":"s1","chant":false,"check":["hit","selfheal"],"setup":"selfHurt"},
    {"title":"S2・召喚蝙蝠群","action":"s2","hint":"按 R，隨機攻擊對手5次，每次特技50%固定傷害","event":"vamp-5","skill":"s2","chant":false,"check":["fixedFive","selfheal"],"setup":"selfHurt"},
    {"title":"爆發・鮮血契約","action":"bu","hint":"按 Q，全隊獲得「嗜血」2回合，傷害100%吸血，血量越低增傷越高","event":"vamp-6","skill":"bu","chant":true,"check":["blood"]}
  ]},
  tmage: {name:"雷法師",practice:{"count": 4, "allies": []},steps:[
    {"title":"天賦・雷鏈","action":"ack","hint":"雷鏈：普攻 25% 機率對附近全部敵人造成攻擊 100% 雷鏈傷害。點「知道了」開始。","event":"ack","enemy":"shroom"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"tmage-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"tmage-2","check":["heavy"]},
    {"title":"專屬・雨中導電","action":"atk","hint":"點攻擊或按 J，在雨中打中敵人，讓雷電傳向附近另一隻","event":"tmage-3","touch":"點攻擊，在雨中打中敵人，讓雷電傳向附近另一隻","hold":false,"check":["rain"],"setup":"rain"},
    {"title":"S1・連鎖閃電","action":"s1","hint":"按 E，彈跳風屬性傷害4～6次","event":"tmage-4","skill":"s1","chant":false,"check":["four"]},
    {"title":"S2・麻痺落雷","action":"s2","hint":"按 R，特技200%風屬性傷害1名對手並麻痺","event":"tmage-5","skill":"s2","chant":false,"check":["hit","-para"]},
    {"title":"爆發・怒雷狂襲","action":"bu","hint":"按 Q，彈跳風屬性傷害4次並強力麻痺（無法免疫）","event":"tmage-6","skill":"bu","chant":true,"check":["four","-para"]}
  ]},
  dmage: {name:"暗法師",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・封魔","action":"ack","hint":"封魔：普攻 30% 機率封印目標 10 秒。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"dmage-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"dmage-2","check":["heavy"]},
    {"title":"專屬・倒數印記","action":"s1","hint":"按 E，讓小怪頭上出現死亡倒數","event":"dmage-3","touch":"點「技能一」鈕，讓小怪頭上出現死亡倒數","hold":false,"check":["mark"]},
    {"title":"S1・死亡宣告","action":"s1","hint":"按 E，2回合後使目標剩1HP；對BOSS/菁英改為20%HP傷害+禁療(上限=Lv×50)","event":"dmage-4","skill":"s1","chant":false,"check":["doom"]},
    {"title":"S2・黑暗封印","action":"s2","hint":"按 R，全體對手70%封印技能1回合","event":"dmage-5","skill":"s2","chant":false,"check":["seal"]},
    {"title":"爆發・毀滅禁咒","action":"bu","hint":"按 Q，特技720%全體分攤＋280%集中傷害，必定強力封印＋強力禁療2回合","event":"dmage-6","skill":"bu","chant":true,"check":["two","seal","-noheal"]}
  ]},
  onmyo: {name:"陰陽師",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・替身","action":"ack","hint":"替身：有式神在場時，受到的傷害 40% 機率由式神代替承受。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"onmyo-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"onmyo-2","check":["heavy"]},
    {"title":"專屬・式神代受","action":"atk","hint":"點攻擊或按 J，請朱雀幫忙。反覆攻擊引出反擊，直到朱雀替身擋下攻擊","event":"onmyo-3","touch":"點攻擊，請朱雀幫忙。反覆攻擊引出反擊，直到朱雀替身擋下攻擊","hold":false,"check":["intercept"]},
    {"title":"S1・朱雀召喚","action":"s1","hint":"按 E，特技70%傷害敵全體+受療減少50%(2回合),並召喚朱雀式神(HP=陰陽師最大HP的50%)。朱雀存在時，友方受傷時立即用特技50%治療","event":"onmyo-4","skill":"s1","chant":false,"check":["hit","-burn","suzaku"]},
    {"title":"S2・青龍召喚","action":"s2","hint":"按 R，特技70%傷害敵全體+「易傷」承傷+25%(2回合),並召喚青龍式神(HP=陰陽師最大HP的50%)。青龍存在時，友方造成傷害時追加特技50%傷害","event":"onmyo-5","skill":"s2","chant":false,"check":["hit","-vuln","seiryu"]},
    {"title":"爆發・四聖降臨","action":"bu","hint":"按 Q，四聖獸齊出 30 秒（朱雀、青龍＋玄武減傷 30%＋白虎攻擊 +30%），水火風土 4 道特技 160% 範圍分攤，附加燃燒、緩速、易傷、減療","event":"onmyo-6","skill":"bu","chant":true,"check":["suzaku","seiryu","genbu","byakko"]}
  ]},
  guard: {name:"守衛",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・庇護","action":"ack","hint":"庇護：守衛在後排休息時，替上場的隊友分擔 30% 傷害。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"guard-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"guard-2","check":["heavy"]},
    {"title":"專屬・推盾","action":"guard","hint":"按住防禦或 L，防禦時向右前進，推開小怪","event":"guard-3","touch":"按住防禦，防禦時向右前進，推開小怪","hold":false,"check":["push"],"setup":"push"},
    {"title":"S1・挺身守護","action":"atk","hint":"點攻擊或按 J，觀察守衛把反擊傷害從 10 降到 7。沒發動就再試一次。","event":"guard-4","skill":"","chant":false,"check":["reduce"]},
    {"title":"S2・仁王挺立","action":"s2","hint":"按 R，進入「仁王」狀態1回合，代替所有隊友承受傷害，且受到的傷害減少50%","event":"guard-5","skill":"s2","chant":false,"check":["+dr","taunt"]},
    {"title":"爆發・最後之盾","action":"bu","hint":"按 Q，強制全體敵方攻擊自己，以特技減傷","event":"guard-6","skill":"bu","chant":true,"check":["+shield","+dr","taunt"]}
  ]},
  paladin: {name:"聖騎士",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・聖盾","action":"ack","hint":"聖盾：受到攻擊時 60% 機率格擋，傷害減少 50%。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"paladin-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"paladin-2","check":["heavy"]},
    {"title":"專屬・推盾","action":"guard","hint":"按住防禦或 L，防禦時向右前進，推開小怪","event":"paladin-3","touch":"按住防禦，防禦時向右前進，推開小怪","hold":false,"check":["push"],"setup":"push"},
    {"title":"S1・神聖鎚擊","action":"s1","hint":"按 E，傷害1敵20%HP（BOSS 5%，上限=Lv×50），不論命中與否恢復1友20%HP","event":"paladin-4","skill":"s1","chant":false,"check":["hit","heal"],"setup":"allyHurt"},
    {"title":"S2・聖殿領域","action":"s2","hint":"按 R，全隊減傷50%（2回合）","event":"paladin-5","skill":"s2","chant":false,"check":["+dr"]},
    {"title":"爆發・最終殿堂","action":"bu","hint":"按 Q，全隊無敵1回合並恢復40%HP","event":"paladin-6","skill":"bu","chant":true,"check":["+invinc","heal"],"setup":"allyHurt"}
  ]},
  samurai: {name:"武士",practice:{"count": 1, "allies": []},steps:[
    {"title":"天賦・追擊","action":"ack","hint":"追擊：在後排時，上場隊友普攻 30% 機率一起追砍攻擊 100%。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"samurai-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"samurai-2","check":["heavy"]},
    {"title":"專屬・看準時機","action":"guard","hint":"按住防禦或 L，看到「閃」就按翻滾反擊","event":"samurai-3","touch":"按住防禦，看到「閃」就按翻滾反擊","hold":false,"check":["parry"],"setup":"parry"},
    {"title":"S1・迴避反擊","action":"atk","hint":"點攻擊或按 J，引出反擊，直到成功迴避並反擊。沒發動就再試一次。","event":"samurai-4","skill":"","chant":false,"check":["riposte"]},
    {"title":"S2・崛起鬥志","action":"atk","hint":"點攻擊或按 J，觀察瀕死分身復起，恢復生命並提升攻擊。沒發動就再試一次。","event":"samurai-5","skill":"","chant":false,"check":["rise"]},
    {"title":"爆發・神鬼盡滅","action":"bu","hint":"按 Q，950%必中,溢出傷害轉移","event":"samurai-6","skill":"bu","chant":true,"check":["hit"]}
  ]},
  wood: {name:"木靈使",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・淨化","action":"ack","hint":"淨化：隊友中了不利狀態時，60% 機率立刻解除並用特技 50% 回血。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"wood-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"wood-2","check":["heavy"]},
    {"title":"專屬・守護小樹","action":"atk","hint":"點攻擊或按 J，命中後示範木靈使分身倒下，原地長出小樹","event":"wood-3","touch":"點攻擊，命中後示範木靈使分身倒下，原地長出小樹","hold":false,"check":["treeDemo"]},
    {"title":"S1・神之賜福","action":"s1","hint":"按 E，使1名友方HP上限+20%並完全治癒","event":"wood-4","skill":"s1","chant":false,"check":["growth"],"setup":"allyHurt"},
    {"title":"S2・獻祭的餘暉","action":"atk","hint":"點攻擊或按 J，讓木靈使分身示範倒下後救回隊友。","event":"wood-5","skill":"","chant":false,"check":["fallRevive"],"setup":"allyDown"},
    {"title":"爆發・神樹恩澤","action":"bu","hint":"按 Q，全隊「不倒再生」2回合（特技HP/回合）","event":"wood-6","skill":"bu","chant":true,"check":["+deathless","+regen"]}
  ]},
  smith: {name:"鐵匠",practice:{"count": 1, "allies": []},steps:[
    {"title":"天賦・工匠魂","action":"ack","hint":"工匠魂：在隊上時全隊造成傷害 +10%；受到致命傷時 20% 機率撐住剩 1 血。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"smith-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"smith-2","check":["heavy"]},
    {"title":"專屬・精煉","action":"s1","hint":"按 E，用武器精煉強化提高攻擊","event":"smith-3","touch":"點「技能一」鈕，用武器精煉強化提高攻擊","hold":false,"check":["+atkup"]},
    {"title":"S1・武器精煉強化","action":"s1","hint":"按 E，全隊攻擊 +20% 5 回合","event":"smith-4","skill":"s1","chant":false,"check":["+atkup"]},
    {"title":"S2・防具精煉強化","action":"s2","hint":"按 R，全隊受到傷害 -20% 5 回合","event":"smith-5","skill":"s2","chant":false,"check":["+dr"]},
    {"title":"爆發・裝備破壞奧義","action":"bu","hint":"按 Q，以攻擊的 650% 對 1 名對手造成傷害,必中且無視有利狀態,消除其全部有利狀態(含強力版),並使其造成傷害-30%、受到傷害+30% 持續 3 回合","event":"smith-6","skill":"bu","chant":true,"check":["hit","strip","-weak","-vuln"],"setup":"enemyBuff"}
  ]},
  detect: {name:"偵探",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・縝密推理","action":"ack","hint":"縝密推理：在隊上時打隊友的敵人 30% 機率有利失效 1 回合。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"detect-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"detect-2","check":["heavy"]},
    {"title":"專屬・推理寶箱","action":"move","hint":"跟著推理提示向右走近高台寶箱","event":"detect-3","touch":"跟著推理提示向右走近高台寶箱","hold":false,"check":["clue"],"setup":"clue"},
    {"title":"S1・察覺蛛絲馬跡","action":"atk","hint":"點攻擊或按 J，讓小怪反擊隊友，直到小怪無法獲得增益。沒發動就再試一次。","event":"detect-4","skill":"","chant":false,"check":["nullify"]},
    {"title":"S2・名偵探的凝視","action":"s2","hint":"按 R，1 名敵人50% 機率封印技能 2 回合","event":"detect-5","skill":"s2","chant":false,"check":["-magic"]},
    {"title":"爆發・犯人就是——你！","action":"bu","hint":"按 Q，消除 1 名目標的全部有利狀態(含強力版),使其受到友方全體當前 HP 總合的固定傷害(不暴擊、不受屬性、必中且無視天賦,對 BOSS 也有效),並陷入「認罪」1 回合(無法行動且受到傷害+100%)","event":"detect-6","skill":"bu","chant":true,"check":["hit","strip","-vuln"],"setup":"enemyBuff"}
  ]},
  alchboy: {name:"煉丹小藥童",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・藥童巧手","action":"ack","hint":"藥童巧手：在隊上時每 10 秒全隊回 3% 最大血量；普攻 25% 機率讓敵人中毒 2 回合。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"alchboy-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"alchboy-2","check":["heavy"]},
    {"title":"專屬・採藥","action":"move","hint":"沿著草地走，採滿五株讓毒藥丸命中","event":"alchboy-3","touch":"沿著草地走，採滿五株讓毒藥丸命中","hold":false,"check":["herb"],"setup":"grass"},
    {"title":"S1・百草採集","action":"wait","hint":"觀察受傷隊友，等百草採集生效並回復生命。","event":"alchboy-4","skill":"","chant":false,"check":["heal"],"setup":"allyHurt"},
    {"title":"S2・以毒攻毒","action":"atk","hint":"點攻擊或按 J，讓小怪中毒，沒中毒就再試。","event":"alchboy-5","skill":"","chant":false,"check":["poison"]},
    {"title":"爆發・神農百寶囊","action":"bu","hint":"按 Q，使丹藥盒中每一種「已持有」的丹藥各補充 1 顆(最多補到 3 顆),並使我方全體恢復 20% 最大 HP(可復活)、免疫所有異常狀態 2 回合","event":"alchboy-6","skill":"bu","chant":true,"check":["revive","+pure"],"setup":"allyDown"}
  ]},
  sheriff: {name:"警長",practice:{"count": 3, "allies": []},steps:[
    {"title":"天賦・制裁","action":"ack","hint":"制裁：普攻 30% 機率讓敵人緩速 1 回合。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"sheriff-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"sheriff-2","check":["heavy"]},
    {"title":"專屬・鳴槍示警","action":"atk","hint":"點攻擊或按 J，命中後重演開戰鳴槍，觀察敵人暈眩","event":"sheriff-3","touch":"點攻擊，命中後重演開戰鳴槍，觀察敵人暈眩","hold":false,"check":["warning"]},
    {"title":"S1・物品查封","action":"s1","hint":"按 E，封鎖全體對手物品卡","event":"sheriff-4","skill":"s1","chant":false,"check":["-magic"]},
    {"title":"S2・警示鳴槍","action":"s2","hint":"按 R，(被動)對手行動前有機率使其跳過","event":"sheriff-5","skill":"s2","chant":false,"check":["hit","-stun"]},
    {"title":"爆發・正義制裁","action":"bu","hint":"按 Q，封鎖對手物品，對手傷害全數反彈","event":"sheriff-6","skill":"bu","chant":true,"check":["-magic","+thorn"]}
  ]},
  alchem: {name:"煉金術師",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・煉化","action":"ack","hint":"煉化：在隊上時全隊受到的治療 +20%。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"alchem-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"alchem-2","check":["heavy"]},
    {"title":"專屬・轉換能量","action":"move","hint":"向右走，背包滿時讓道具轉為能量","event":"alchem-3","touch":"向右走，背包滿時讓道具轉為能量","hold":false,"check":["convert"],"setup":"convert"},
    {"title":"S1・道具複製","action":"s1","hint":"按 E，(被動)使用或販賣物品時消耗2能量，有機率保留","event":"alchem-4","skill":"s1","chant":false,"check":["heal","+shield"],"setup":"allyHurt"},
    {"title":"S2・賢者之石","action":"s2","hint":"按 R，完全治癒（可復活）並免疫1次倒下","event":"alchem-5","skill":"s2","chant":false,"check":["revive","+deathless"],"setup":"allyDown"},
    {"title":"爆發・真理之門","action":"bu","hint":"按 Q，立即抽3張物品卡，友方獲得「守恆」狀態2回合，使用物品後保留卡片","event":"alchem-6","skill":"bu","chant":true,"check":["heal","+atkup","+dr"],"setup":"allyHurt"}
  ]},
  monk: {name:"武鬥家",practice:{"count": 1, "allies": []},steps:[
    {"title":"天賦・死鬥","action":"ack","hint":"死鬥：受到致命傷時 30% 機率撐住剩 1 血並回 20% 血。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"monk-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"monk-2","check":["heavy"]},
    {"title":"專屬・金鐘震波","action":"guard","hint":"按住防禦或 L，讓金鐘響五次，震開附近小怪","event":"monk-3","touch":"按住防禦，讓金鐘響五次，震開附近小怪","hold":false,"check":["echo"],"setup":"echo"},
    {"title":"S1・金鐘罩","action":"s1","hint":"按 E，(被動)受傷時反彈相同傷害並用特技200%減傷","event":"monk-4","skill":"s1","chant":false,"check":["+n9ref","+dr"]},
    {"title":"S2・降龍伏虎拳","action":"s2","hint":"按 R，(攻擊+特技)的200%，無視有利狀態","event":"monk-5","skill":"s2","chant":false,"check":["hit","pierce"],"setup":"enemyShield"},
    {"title":"爆發・明鏡止水","action":"bu","hint":"按 Q，完全無敵2回合，攻擊翻倍，解除不利狀態","event":"monk-6","skill":"bu","chant":true,"check":["selfclean","+invinc","+atkup"],"setup":"selfPoison"}
  ]},
  strat: {name:"軍師",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・惑敵","action":"ack","hint":"惑敵：普攻 30% 機率讓敵人狂亂 1 回合。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"strat-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"strat-2","check":["heavy"]},
    {"title":"專屬・陣法","action":"atk","hint":"點攻擊或按 J，命中陣法中的敵人，體驗陣內增傷","event":"strat-3","touch":"點攻擊，命中陣法中的敵人，體驗陣內增傷","hold":false,"check":["formation"],"setup":"formation"},
    {"title":"S1・出奇制勝","action":"s1","hint":"按 E，立即抽3張戰場卡選1發動","event":"strat-4","skill":"s1","chant":false,"check":["+atkup","-slow"]},
    {"title":"S2・兵貴神速之計","action":"s2","hint":"按 R，為自己施加加速。","event":"strat-5","skill":"s2","chant":false,"check":["+n9haste"]},
    {"title":"爆發・逆轉神計","action":"bu","hint":"按 Q，交換雙方狀態+補能量+我方再行動+抽 6 戰場卡","event":"strat-6","skill":"bu","chant":true,"check":["strip","cleanse","+atkup","+haste"],"setup":"allyPoison enemyBuff"}
  ]},
  strong: {name:"大力士",practice:{"count": 1, "allies": []},steps:[
    {"title":"天賦・怒炎","action":"ack","hint":"怒炎：造成傷害 +25%（自己血量低於一半時）。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"strong-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，舉起小怪。","event":"strong-2","check":["lift"]},
    {"title":"專屬・舉起魔物","action":"heavy","hint":"按住攻擊或 J，再一次蓄滿，將手上的魔物扔出去。","event":"strong-3","touch":"按住攻擊，再一次蓄滿，將手上的魔物扔出去。","hold":false,"check":["throw"]},
    {"title":"S1・泰山壓頂","action":"s1","hint":"按 E，舉起小怪，等牠被丟出後受傷並暈眩。","event":"strong-4","skill":"s1","chant":false,"check":["impact"]},
    {"title":"S2・不動如山","action":"s2","hint":"按 R，(被動)免疫1次不利狀態，可再行動","event":"strong-5","skill":"s2","chant":false,"check":["selfclean","+pure"],"setup":"selfPoison"},
    {"title":"爆發・地球上投","action":"bu","hint":"按 Q，700%必中，強力昏迷2回合","event":"strong-6","skill":"bu","chant":true,"check":["hit","pierce","-stun"],"setup":"enemyShield"}
  ]},
  mortal: {name:"凡人",practice:{"count": 1, "allies": []},steps:[
    {"title":"天賦・節省","action":"ack","hint":"節省：被打時 30% 機率讓攻擊者緩速 1 回合；受到傷害 -10%。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"mortal-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"mortal-2","check":["heavy"]},
    {"title":"專屬・技能寶石","action":"atk","hint":"點攻擊或按 J，觀察英雄技能寶石的能量消耗少一格","event":"mortal-3","touch":"點攻擊，觀察英雄技能寶石的能量消耗少一格","hold":false,"check":["gem"]},
    {"title":"S1・以牙還牙","action":"atk","hint":"點攻擊或按 J，引出反擊，直到小怪緩速。沒發動就再試一次。","event":"mortal-4","skill":"","chant":false,"check":["retaliate"]},
    {"title":"S2・模仿","action":"s2","hint":"按 R，模仿任意角色1個技能","event":"mortal-5","skill":"s2","chant":false,"check":["hit","selfclean"],"setup":"selfPoison"},
    {"title":"爆發・臨摹大師","action":"bu","hint":"按 Q，模仿任意角色的極限爆發","event":"mortal-6","skill":"bu","chant":true,"check":["two","strip"],"setup":"enemyBuff"}
  ]},
  mech: {name:"機械師",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・觸電","action":"ack","hint":"觸電：被打時 30% 機率讓攻擊者麻痺 1 回合。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"mech-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"mech-2","check":["heavy"]},
    {"title":"專屬・反彈","action":"guard","hint":"按住防禦或 L，反彈遠方攻擊","event":"mech-3","touch":"按住防禦，反彈遠方攻擊","hold":false,"check":["bounce"],"setup":"bounce"},
    {"title":"S1・定時炸彈","action":"s1","hint":"按 E，目標下回合爆炸,固定值傷害,波及鄰近","event":"mech-4","skill":"s1","chant":false,"check":["hit"]},
    {"title":"S2・亂槍射擊","action":"s2","hint":"按 R，隨機攻擊4～6次","event":"mech-5","skill":"s2","chant":false,"check":["five"]},
    {"title":"爆發・負荷超載","action":"bu","hint":"按 Q，2回合我方傷害全累積並回血50%，結束後平均分給敵方","event":"mech-6","skill":"bu","chant":true,"check":["hit","heal"],"setup":"allyHurt"}
  ]},
  scholar: {name:"學者",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・奪能","action":"ack","hint":"奪能：造成傷害 +10%。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"scholar-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"scholar-2","check":["heavy"]},
    {"title":"專屬・溫故知新","action":"atk","hint":"點攻擊或按 J，引發示範元素反應，觀察溫故知新的加成","event":"scholar-3","touch":"點攻擊，引發示範元素反應，觀察溫故知新的加成","hold":false,"check":["fusion"],"setup":"fusion"},
    {"title":"S1・鑑往知來","action":"s1","hint":"按 E，(被動)友方受傷時立即雙倍特技反擊，之後可再行動","event":"scholar-4","skill":"s1","chant":false,"check":["hit","+thorn"]},
    {"title":"S2・歷史的教訓","action":"s2","hint":"按 R，消除對手有利狀態並造成傷害","event":"scholar-5","skill":"s2","chant":false,"check":["hit","strip"],"setup":"enemyBuff"},
    {"title":"爆發・元素智慧","action":"bu","hint":"按 Q，元素倍率必中傷害，50%轉為治療+奪一半能量","event":"scholar-6","skill":"bu","chant":true,"check":["hit","heal"],"setup":"allyHurt"}
  ]},
  timemage: {name:"時空法師",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・時封","action":"ack","hint":"時封：普攻 30% 機率讓敵人有利失效 1 回合。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"timemage-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"timemage-2","check":["heavy"]},
    {"title":"專屬・空中瞬移","action":"jump","hint":"點跳或按空白鍵，跳起後再按一次跳，瞬移到遠處","event":"timemage-3","touch":"點跳，跳起後再按一次跳，瞬移到遠處","hold":false,"check":["blink"]},
    {"title":"S1・時間暫停","action":"s1","hint":"按 E，讓全場時間暫停。","event":"timemage-4","skill":"s1","chant":false,"check":["stopClock"]},
    {"title":"S2・時間倒轉","action":"s2","hint":"按 R，回到上一回合剛開始的狀態,或在任意友方倒下時可選擇是否觸發","event":"timemage-5","skill":"s2","chant":false,"check":["heal","cleanse"],"setup":"allyHurt allyPoison"},
    {"title":"爆發・時間壓縮","action":"bu","hint":"按 Q，800%必中，倒下後3回合無法復活","event":"timemage-6","skill":"bu","chant":true,"check":["hit","pierce"],"setup":"enemyShield"}
  ]},
  mgirl: {name:"魔法少女",practice:{"count": 3, "allies": ["sword"]},steps:[
    {"title":"天賦・閃耀變身！","action":"ack","hint":"閃耀變身！：造成傷害 +20%。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"mgirl-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"mgirl-2","check":["heavy"]},
    {"title":"專屬・穩定詠唱","action":"s1","hint":"按 E，按住技能一開始詠唱，觀察身邊的魔法效果","event":"mgirl-3","touch":"點「技能一」鈕，按住技能一開始詠唱，觀察身邊的魔法效果","hold":true,"check":["chant"]},
    {"title":"S1・愛心光束","action":"s1","hint":"按 E，特技 260% 傷害 1 名敵人，失明 1 回合","event":"mgirl-4","skill":"s1","chant":false,"check":["hit","-blind"]},
    {"title":"S2・星之願","action":"s2","hint":"按 R，全隊回血（特技 100%），全隊解除全部不利狀態，全隊攻擊 +20% 2 回合","event":"mgirl-5","skill":"s2","chant":false,"check":["heal","cleanse","+atkup"],"setup":"allyHurt allyPoison"},
    {"title":"爆發・奇蹟・閃耀星光砲","action":"bu","hint":"按 Q，特技 650% 傷害 1 名敵人，失明 2 回合，自己攻擊 +20% 3 回合，自己得到護盾（最大血量 30%）","event":"mgirl-6","skill":"bu","chant":true,"check":["hit","-blind","+shield","+atkup"]}
  ]},
  idol: {name:"偶像歌手",practice:{"count": 3, "allies": ["sword"]},steps:[
    {"title":"天賦・粉絲應援團","action":"ack","hint":"粉絲應援團：戰鬥中每 10 秒自動：全隊攻擊 +10% 1 回合。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"idol-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，唱出應援歌。","event":"idol-2","check":["song"]},
    {"title":"專屬・應援歌聲","action":"heavy","hint":"按住攻擊或 J，唱歌讓小怪停下攻擊，沒觸發就再試","event":"idol-3","touch":"按住攻擊，唱歌讓小怪停下攻擊，沒觸發就再試","hold":false,"check":["sing"]},
    {"title":"S1・元氣應援歌","action":"s1","hint":"按 E，全隊回血（特技 40%），全隊攻擊 +20% 2 回合","event":"idol-4","skill":"s1","chant":false,"check":["heal","+atkup"],"setup":"allyHurt"},
    {"title":"S2・雙人合聲","action":"s2","hint":"按 R，全隊加速 2 回合，血最少的隊友攻擊 +30% 2 回合","event":"idol-5","skill":"s2","chant":false,"check":["+haste","+atkup"]},
    {"title":"爆發・巔峰演唱會","action":"bu","hint":"按 Q，全隊回血（特技 100%），全隊加速 3 回合，全隊攻擊 +30% 3 回合，範圍內全部敵人50% 機率魅惑 1 回合","event":"idol-6","skill":"bu","chant":true,"check":["heal","+haste","+atkup","-charm"],"setup":"allyHurt"}
  ]},
  pastry: {name:"點心師傅",practice:{"count": 1, "allies": ["sword", "archer"]},steps:[
    {"title":"天賦・甜蜜加成","action":"ack","hint":"甜蜜加成：在隊上時全隊受到的治療 +15%。點「知道了」開始。","event":"ack","enemy":"vine"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"pastry-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"pastry-2","check":["heavy"]},
    {"title":"專屬・蛋糕誘餌","action":"heavy","hint":"按住攻擊或 J，朝前方拋出蛋糕","event":"pastry-3","touch":"按住攻擊，朝前方拋出蛋糕","hold":false,"check":["cake"]},
    {"title":"S1・現烤馬卡龍","action":"s1","hint":"按 E，血最少的隊友回血（特技 180%），血最少的隊友解除 1 個不利狀態，血最少的隊友攻擊 +20% 2 回合","event":"pastry-4","skill":"s1","chant":false,"check":["heal","cleanse","+atkup"],"setup":"allyHurt allyPoison"},
    {"title":"S2・甜點融合","action":"s2","hint":"按 R，全隊回血（特技 80%），全隊持續回血 2 回合","event":"pastry-5","skill":"s2","chant":false,"check":["heal","+regen"],"setup":"allyHurt"},
    {"title":"爆發・夢幻甜點塔","action":"bu","hint":"按 Q，全隊回血（特技 150%）（倒下的也救回來），全隊持續回血 3 回合，全隊攻擊 +20% 2 回合","event":"pastry-6","skill":"bu","chant":true,"check":["revive","+regen","+atkup"],"setup":"allyDown"}
  ]},
  manga: {name:"漫畫家",practice:{"count": 3, "allies": ["sword"]},steps:[
    {"title":"天賦・分鏡預告","action":"ack","hint":"分鏡預告：戰鬥中每 10 秒自動：隨機 1 名敵人緩速 1 回合。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"manga-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"manga-2","check":["heavy"]},
    {"title":"專屬・散落草稿","action":"move","hint":"向右走撿回散落的草稿，增加迴避率","event":"manga-3","touch":"向右走撿回散落的草稿，增加迴避率","hold":false,"check":["paper"],"setup":"paper"},
    {"title":"S1・速寫定格","action":"s1","hint":"按 E，特技 220% 傷害 1 名敵人，80% 機率暈眩 1 回合","event":"manga-4","skill":"s1","chant":false,"check":["hit","-stun"]},
    {"title":"S2・名場面重現","action":"s2","hint":"按 R，特技 400% 傷害 1 名敵人，打 BOSS 傷害 ×0.5","event":"manga-5","skill":"s2","chant":false,"check":["hit"]},
    {"title":"爆發・完結篇・跨頁大格","action":"bu","hint":"按 Q，特技 800% 分攤傷害範圍內全部敵人，封印技能 2 回合","event":"manga-6","skill":"bu","chant":true,"check":["hit","-magic"]}
  ]},
  beauty: {name:"美容師",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・完美妝容","action":"ack","hint":"完美妝容：在隊上時每 10 秒給血最少的隊友護盾（最大血量 8%）。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"beauty-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"beauty-2","check":["heavy"]},
    {"title":"專屬・戰後補妝","action":"atk","hint":"點攻擊或按 J，命中後示範戰後補妝，讓受傷隊友回血、恢復能量","event":"beauty-3","touch":"點攻擊，命中後示範戰後補妝，讓受傷隊友回血、恢復能量","hold":false,"check":["makeup"],"setup":"makeup"},
    {"title":"S1・煥然一新","action":"s1","hint":"按 E，血最少的隊友解除全部不利狀態，血最少的隊友回血（特技 300%）","event":"beauty-4","skill":"s1","chant":false,"check":["heal","cleanse"],"setup":"allyHurt allyPoison"},
    {"title":"S2・色彩診斷","action":"s2","hint":"按 R，血最少的隊友回血（特技 120%），血最少的隊友攻擊 +25% 3 回合","event":"beauty-5","skill":"s2","chant":false,"check":["heal","+atkup"],"setup":"allyHurt"},
    {"title":"爆發・閃耀改造秀","action":"bu","hint":"按 Q，全隊回血（特技 120%），全隊解除全部不利狀態，全隊免疫不利 2 回合","event":"beauty-6","skill":"bu","chant":true,"check":["heal","cleanse","+pure"],"setup":"allyHurt allyPoison"}
  ]},
  chef: {name:"主廚",practice:{"count": 1, "allies": ["sword"]},steps:[
    {"title":"天賦・主廚的堅持","action":"ack","hint":"主廚的堅持：受到傷害 -20%。點「知道了」開始。","event":"ack","enemy":"vine"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"chef-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"chef-2","check":["heavy"]},
    {"title":"專屬・茶館烹飪","action":"atk","hint":"點攻擊或按 J，依下鍋順序練習，鹽（普攻）、蒜頭（重擊）、蔥花（普攻）、辣椒（重擊）","event":"chef-3","touch":"點攻擊，依下鍋順序練習，鹽（普攻）、蒜頭（重擊）、蔥花（普攻）、辣椒（重擊）","hold":false,"check":["order"],"setup":"order"},
    {"title":"S1・中華鐵鍋","action":"s1","hint":"按 E，自己得到護盾（攻擊 150%），自己受到傷害 -30% 2 回合","event":"chef-4","skill":"s1","chant":false,"check":["+shield","+dr"]},
    {"title":"S2・三道式套餐","action":"s2","hint":"按 R，全隊回血（特技 60%），全隊攻擊 +20% 2 回合","event":"chef-5","skill":"s2","chant":false,"check":["heal","+atkup"],"setup":"allyHurt"},
    {"title":"爆發・滿漢全席","action":"bu","hint":"按 Q，自己得到護盾（攻擊 300%），全隊得到護盾（攻擊 150%），全隊回 50% 最大血量","event":"chef-6","skill":"bu","chant":true,"check":["heal","+shield"],"setup":"allyHurt"}
  ]},
  astron: {name:"太空人",practice:{"count": 1, "allies": []},steps:[
    {"title":"天賦・太空訓練","action":"ack","hint":"太空訓練：15% 機率閃過攻擊；30% 機率擋掉不利狀態。點「知道了」開始。","event":"ack","enemy":"goblin"},
    {"title":"普攻","action":"atk","hint":"點攻擊或按 J，擊中面前的小怪。","event":"astron-1"},
    {"title":"重擊","action":"heavy","hint":"按住攻擊或 J，蓄滿後放開，擊中小怪。","event":"astron-2","check":["heavy"]},
    {"title":"專屬・無重力","action":"jump","hint":"點跳或按空白鍵，跳起來，在空中多飄一會","event":"astron-3","touch":"點跳，跳起來，在空中多飄一會","hold":false,"check":["float"]},
    {"title":"S1・無重力漂浮","action":"s1","hint":"按 E，讓周圍敵人飄向半空，失去控制。","event":"astron-4","skill":"s1","chant":false,"check":["gravity"]},
    {"title":"S2・重力反轉","action":"s2","hint":"按 R，讓自己飄起來。","event":"astron-5","skill":"s2","chant":false,"check":["+n9float"]},
    {"title":"爆發・流星雨墜落","action":"bu","hint":"按 Q，特技 140% 隨機打附近敵人 5 下","event":"astron-6","skill":"bu","chant":true,"check":["five"]}
  ]}
});
