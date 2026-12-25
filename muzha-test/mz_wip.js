/* ★ 12-23 新英雄「圖到齊才開放」總開關(老師 12-23：「圖到齊才開放，以後都記得讓 Codex 做完這些包含技能特效」)。
   新英雄的程式、技能、天賦、專屬玩法、圖鑑文字可以先做好並測試，但在這裡標 0 的英雄：
   編組名單、圖鑑全部英雄清單、解鎖／免費招募券、訓練名單、電腦隊友、連線選角一律不出現，舊存檔和網址也選不到(英雄資料根本不登記)。
   【開放步驟】①Codex 的動作圖、特效圖全部放進請求單寫的位置 ②把下面該英雄改成 1
     ③game.html 補身高倍率(BODY_H／SIZE_T)與眼睛位置(MZ_EYE)、index.html 首頁走路小人名單 ④總部把新圖與改過的 js 加進 pack-list、升版號。
   【測試】只有在自己電腦(127.0.0.1／localhost)而且測試程式先設 window.__mzWipDev=1 才會暫時打開，並改用暫代圖；正式網站上這個旗標沒有作用。 */
(function(){
 var OPEN={
  xmasboy:1,  /* ★ 12-24 聖誕快遞員(聖誕活動限定 SSR)：程式已做好；等動作圖(img/h_xmasboy_*.webp 12 張)與禮物圖(fx/xmas/*.webp)到齊才改 1 */
  leona:1,  /* 大小姐·蕾歐娜(SSR，主遊戲 v5.869.0)：Codex 動作圖 12 張(mazeArt1223/22)＋特效 9 張(27/leonaFX)到齊，老師 12-23「已全部生好，做進迷宮中」⇒ T1218et 開放 */
  /* ★ 12-24 四位學生原創 SSR(老師 12-24 設計定稿)：程式、技能、專屬玩法已做好；等 Codex 的動作圖與特效圖(請求單：分工/四位新英雄_迷宮動作圖與特效請求_1224_給Codex.md)到齊才改 1 */
  angking:0,   /* 天使王守護者(光・守護・會飛) */
  dartman:1,   /* 飛鏢客(雷・連擊・七星鏢匣) */
  luarmor:1,   /* 陸・戰甲型態(地・前排・複製人) */
  elfsup:1     /* 輔助精靈(草・補師・隨身藥瓶) */
 };
 var ART={xmasboy:1,dartman:1,luarmor:1,elfsup:1};   /* 正式圖已到齊(只是還沒開放)：測試時直接用正式圖，不用暫代圖 */
 var dev=false;
 try{dev=/^(127\.0\.0\.1|localhost)$/.test(location.hostname)&&window.__mzWipDev===1}catch(e){dev=false}
 window.MZ_WIP={
  list:OPEN,
  open:function(k){return !!(OPEN[k]===1||(dev&&Object.prototype.hasOwnProperty.call(OPEN,k)))},
  tmpArt:function(k){return OPEN[k]!==1&&dev&&!ART[k]}   /* 測試時用暫代圖(玩家看不到) */
 };
})();
