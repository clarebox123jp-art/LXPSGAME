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
