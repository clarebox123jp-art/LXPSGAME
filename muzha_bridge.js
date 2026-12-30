/* 小英雄大對抗 — 幻境迷宮連接層 muzha_bridge.js(v5.596.0)
   載入順序:game_adv.js、mainstory.js 之後(要用 BACKPACK_ITEM_DEF / SHOP_PRODUCTS / backpackAdd 等)。
   載入失敗只影響幻境迷宮(入口不出現),遊戲其餘照常。 */
// ════════════════════════════════════════════════════════════════════════════
// ★★★ v5.594.0 幻境迷宮(即時動作肉鴿,遊戲本體在 muzha/index.html)★★★
//   老師 2026-12-07:「做好後入口放在故事冒險模式的木柵關卡下方新增一個,目前只開放給 GM 測試。
//                    GM 選單有開關勾選是否開放給學生。」
//   ① 入口 #adv-muzha-btn(index.html 木柵防衛戰下方):GM 一律看得到;學生要等雲端開關打開才看得到。
//   ② 開關存 gameConfig/stageGates 的 muzhaOpen 欄位(沿用關卡閘門那份文件,GM 可寫、登入者可讀,免改規則)。
//      ⚠ 與其他關卡相反,這裡是 fail-closed:讀不到/沒有這個欄位 = 不開放(新功能寧可晚開,不可提早漏給學生)。
//   ③ 秘林種子 = 背包道具 mz_seed_1/2/3(★/★★/★★★,掉落比例 70/25/5);種下時自選題庫、解謎、獎勵(老師選甲案)。
//      來源:冒險小怪 3%、冒險 BOSS 10%、木柵防衛戰 BOSS 20%(都乘掉寶倍率)、迷宮內掉落;所有掉落合計每天最多 3 顆。
//      超商一顆 10,000 知識幣、每週限 5 顆。每天/每週次數都用雲端領取記號 _fbClaimEvent 計(換裝置、舊存檔都蓋不掉)。
//   ④ 每天前 3 局正式獎勵全額、之後減半(開局時用 _fbClaimEvent('mzRun') 拿號碼);同一局只入帳一次(_fbClaimEvent('mzPay')).
//   ⑤ 迷宮頁用同站 iframe 開,經 window._mzBridge 呼叫這裡的函式拿種子、入帳獎勵,不直接碰存檔。
// ════════════════════════════════════════════════════════════════════════════
(function(){
  var W = window;
  var MZ_VER = 'v5.852.0';   // ★ v5.789.0 開局出生點不再卡在牆裡 ｜ ★ v5.783.0 迷宮 102 位英雄全部開放 ｜ ★ v5.782.0 迷宮新手教學關第二版(可複習＋四角色練習＋暫停與箭頭指引) ｜ ★ v5.781.0 迷宮景物遮擋改依輪廓去背(只被竹葉/樹/石燈籠/石頭擋住) ｜ ★ v5.780.0 迷宮卡頓修正＋答題回饋＋任務表移位＋血條不被遮＋小攤賣出＋怪物面向＋高台跳上跳下＋採集物不可破壞＋自由探索進場畫面＋知識幣提高 ｜ ★ v5.775.0 迷宮爆發語音依造型分男女 ｜ ★ v5.774.0 迷宮成長素質＋99級＋重置藥水＋翻滾耐力金光＋BOSS不補傷害＋滅團退回＋裝備六格＋包包50格＋技能回合換秒＋領角鴞商人＋超商每週限購雲端記數 ｜ ★ v5.769.0 迷宮任務驚嘆號黃字深藍圓底 ｜ ★ v5.767.0 迷宮委託第二批(測量/鑑定/送信/安撫/拍照) ｜ ★ v5.754.0 教學卡門＋阿伯贈送＋鎖5秒＋外圍黑＋隊友普攻減半 ｜ ★ v5.752.0 迷宮介面精簡B第二批:探索戰鬥自動切換＋閒置變淡 ｜ ★ v5.751.0 迷宮爆發左上特寫一律用英雄原圖 ｜ ★ v5.748.0 迷宮爆發語音＋台詞字幕 ｜ ★ v5.746.0(原 v5.734.0) 每日委託進度/每週種子購買次數改成每個帳號一份 ｜ ★ v5.744.0 迷宮卡牌地圖＋寶箱怪 ｜ ★ v5.742.0 迷宮地圖區域照老師調整 ｜ ★ v5.741.0 迷宮元素特效第二批:水草土風光暗＋屬性連鎖 ｜ ★ v5.740.0 迷宮元素特效第一批:雷火冰 ｜ ★ v5.739.0 迷宮第五批:學生設計 SSR 五位 ｜ ★ v5.738.0 幻境迷宮遇敵開場演出＋介面精簡 B 第一批＋可愛大字＋幻境升級 HP 全滿 ｜★ v5.735.0 幻境迷宮小人圖第二批(7 張重畫＋媽祖受傷/勝利) ｜★ v5.732.0 迷宮委託任務｜v5.731.0｜★ v5.725.0 迷宮脫困鈕深字、小字調細(介面對比修正)｜v5.722.0 新手教學補強｜★ v5.719.0 迷宮第一批調整(種子 maxStar)｜v5.718.0 寶箱怪改版(閃避/逃跑/求饒考題)｜v5.717.0 種樹關卡 Q 版圖、古榕長成圖、路牌、新場景 s07/s08｜v5.716.0 可破壞點綴物件/小怪 60 秒重生/10 分鐘倒數＋暫停｜v5.713.0 種樹關卡(樹種/新魔物/絞殺巨木靈/詞綴/天氣/符文門/路牌)｜v5.712.0 幻境迷宮小人圖全檢修正(畫壞的格子重畫、去綠邊) ｜★ v5.711.0 素質點數 ptsGet/ptsSet、防禦護盾、隊伍詳情小人、省電特效｜v5.710.0 詠唱加成依等級(小 +50%／中 +100%／終極 +200%)｜v5.708.0(原 v5.706.0 被佔改號) 幻境迷宮腳下血條變細＋法師/輔助可詠唱＋詠唱三級(3/6/10 秒)符文光環演出＋媽祖頭身比例(老師 12-10) ｜★ v5.701.0 幻境迷宮新音效(雲端錄音＋第二代合成) ｜★ v5.700.0 幻境迷宮的幻境等級/補師隊平衡/名單共用 ｜★ v5.681.0 幻境迷宮iPad優化/隊伍詳情翻頁/換BGM ｜★ v5.678.0 幻境迷宮體驗版選難度/免登入連結/錯誤回報 ｜★ v5.675.0 幻境迷宮再補 26 位英雄受傷／頭暈／倒地／勝利動作圖 ｜★ v5.670.0 迷宮首頁/探索改播木柵防衛戰關卡曲(貓空冒險)、發現寶箱怪播寶箱怪BGM、回冒險首頁接回卡牌曲 ｜★ v5.669.0 迷宮英雄數值同步主遊戲 v5.666.0(8 位 UR＋大天狗) ｜★ v5.665.0 迷宮優先出沒答對過的題、正式版答題算進不重複答對題數 ｜★ v5.661.0 幻境迷宮翻滾/受傷/勝利動作圖、天照大神上場 ｜★ v5.658.0 幻境迷宮竹林樹後遮擋/房間交界漸層/出手與腳步音效 ｜★ v5.655.0 muzha/index.html 加 PNG 已刪備援(#lxps-png-gone)、背景圖改 .jpg ｜ ★ v5.652.0 迷宮星數難度照說明(老師 12-09) ｜★ v5.651.0 迷宮敵人攻擊預警區不蓋角色(老師 12-09) ｜★ v5.650.0 迷宮月讀大神改大頭 Q 版(走路/跑步/跳躍/出手/詠唱五張重畫，老師 12-09) ｜★ v5.649.0 迷宮卡頓修正(文字快取、畫面外不畫、爆發特寫預畫、HUD 沒變不重寫) ｜★ v5.636.0 試玩體驗版(老師 12-09：學生可玩、獎勵一律不發放、要告知學生) ｜★ v5.635.0 迷宮全英雄出手動作圖(普攻/技能)＋新「詠唱」動作圖(閉眼念咒、腳底氣流吹起頭髮衣服、依屬性腳底特效)、教學劇情四張 Q 版小人改高清(老師 12-09) ｜★ v5.632.0 小地圖標示玩家/小怪/BOSS/NPC/寶箱＋新手教學關 6 張場景圖＋角色擺設縮小(老師 12-09) ｜★ v5.622.0 迷宮劇情木靈使立繪＋友方腳底血條(老師 12-08) ｜★ v5.621.0 迷宮平衡(老師 12-08)：一關 5～8 分鐘、地圖 4×3、寶箱知識幣÷10、入帳上限 6 萬、楓之谷/RO 式好上手、遠程風箏 ｜★ v5.620.0 BOSS 只結算一次 ｜ ★ v5.618.0 寶箱知識幣 1000~30000、BOSS 三箱、入帳上限 40 萬、爆發眼睛特寫、第四批神射手/木靈使、介面放大 ｜ ★ v5.617.0 劇情/教學對白改逐字嗶嗶打字聲 ｜ ★ v5.615.0 迷宮大更新(難度/獎勵/裝備/任務/每日委託/四人詳情/耐力) ｜   // ★ v5.605.0(草稿) ★ v5.605.0 跟班 AI、存檔離開/結束探索/斷線續玩、角色依頭部大小縮放、迷宮怪物動作圖、BOSS 放大、介面改版 ｜   // ★ v5.604.0 迷宮地圖立體化(竹叢擋人、矮障礙/裂縫要跳、樹冠前景遮擋) ｜   // ★ v5.596.0 迷宮第一批 8 位英雄＋編組只放行已擁有＋已開放(_mzBridge.heroes)
  W._muzhaOpen = false;   // 雲端 gameConfig/stageGates.muzhaOpen === true 才對學生開放
  W._mzIsGM = function(){ try{ return typeof W._isAdminUser === 'function' && !!W._isAdminUser(); }catch(_){ return false; } };
  W._mzOpenForMe = function(){ return W._mzIsGM() || W._muzhaOpen === true; };
  // ★ 12-09 老師：「開放幻境迷宮的試玩體驗版讓學生試玩，體驗版中獲得的任何獎勵都不會發放(要告知學生)。」
  //   雲端 gameConfig/stageGates.muzhaTrial === true(且沒有正式開放)→ 學生看得到入口(標「🧪 試玩體驗版」)、可以玩，
  //   但這裡所有發東西的函式(入帳、種子、每日委託、教學幻境種子、扣種子、開局號碼)一律不做事；冒險關卡也不掉種子、超商不賣種子(仍看 _mzOpenForMe)。
  W._muzhaTrial = false;
  W._mzTrialOnly = function(){ return !W._mzIsGM() && W._muzhaOpen !== true && W._muzhaTrial === true; };
  // ★ 老師 12-14：「現在先把試玩關做到正式版主遊戲的關卡入口內。開放讓玩家體驗遊玩。目前體驗版先完全不發獎勵。」
  //   「體驗版」＝獨立試玩版 muzha-test/ 那一套(同一份檔案，不另外複製，之後修正兩邊自動同步)。
  //   ● 預設開放；GM 可在後台關掉(雲端 gameConfig/stageGates.muzhaTestOff === true 才關)。關卡閘門還沒讀到之前先不顯示(_muzhaTestKnown)。
  //   ● 體驗版完全不經過下面的 _mzBridge：muzha-test 的遊戲頁在自己的首頁框架裡，上一層不是主遊戲，拿不到 _mzBridge，
  //     所以入帳、種子、每日委託、答題紀錄…一個都呼叫不到；存檔只放在這台裝置的 mzT_ 開頭鍵，不寫玩家雲端存檔。
  W._muzhaTestOff = false; W._muzhaTestKnown = false;
  W._mzTestOn = function(){ return W._muzhaTestKnown === true && W._muzhaTestOff !== true; };
  W._mzHasOfficial = function(){ return W._mzOpenForMe() || W._mzTrialOnly(); };
  W._mzCanEnter = function(){ return W._mzHasOfficial() || W._mzTestOn(); };
  W._mzRefreshEntry = function(){
    try{
      var b = document.getElementById('adv-muzha-btn'); if(!b) return;
      var on = W._mzCanEnter(), trial = W._mzTrialOnly();
      b.style.display = on ? '' : 'none';
      var t = document.getElementById('adv-muzha-gmtag');
      if(t){
        var gmTest = on && W._muzhaOpen !== true && !trial;
        var tx = trial ? '🧪 試玩體驗版・獎勵不發放' : (W._mzIsGM() && W._muzhaTrial === true && W._muzhaOpen !== true ? '🧪 學生試玩體驗中' : '🔧 GM 測試中');
        var testOnly = on && W._mzTestOn();   // ★ 12-14 體驗版入口開著：點進去一律是試玩版
        if(testOnly) tx = '💰 賺知識幣的地方';
        if(t.textContent !== tx) t.textContent = tx;
        t.style.display = (gmTest || trial || testOnly) ? '' : 'none';
      }
      // ★ v5.605.0 有沒結束的探險(迷宮每 8 秒存在這台裝置)→ 入口顯示「⏸ 未完成・探索度 xx%」
      var sv = null;
      try{ sv = JSON.parse(localStorage.getItem('mzsave_' + (W._gUserId || 'guest')) || 'null'); }catch(_){}
      var rt = document.getElementById('adv-muzha-resume');
      if(sv && sv.seed && on && !W._mzTestOn()){   // ★ 12-14 體驗版入口開著時不顯示舊迷宮的「未完成的探險」
        if(!rt){ rt = document.createElement('span'); rt.id = 'adv-muzha-resume';
          rt.style.cssText = 'display:inline-block;margin-left:6px;padding:1px 10px;border-radius:999px;background:rgba(255,200,60,0.92);color:#3a2400;font-size:clamp(11px,1.2vw,15px);font-weight:900;white-space:nowrap;vertical-align:middle;animation:pulse 1.6s infinite;';
          b.appendChild(rt); }
        var txt = '⏸ 未完成的探險・探索度 ' + (Math.max(0, Math.min(100, Math.round(Number(sv.prog) || 0)))) + '%';
        if(rt.textContent !== txt) rt.textContent = txt;
        rt.style.display = '';
      } else if(rt) rt.style.display = 'none';
    }catch(_){}
  };
  setInterval(W._mzRefreshEntry, 1500);
  // ★ 12-14 GM 寫「體驗版入口」開關(只寫 muzhaTestOff,merge;true=關掉)→ Promise<bool>
  W._fbSetMuzhaTestOff = function(off){
    return new Promise(function(resolve){
      try{
        var F = W._fbFns;
        if(!(F && F.setDoc && F.doc && W._fbDb) || !W._mzIsGM()){ resolve(false); return; }
        F.setDoc(F.doc(W._fbDb, 'gameConfig', 'stageGates'), { muzhaTestOff: !!off, muzhaTestAt: Date.now() }, { merge: true })
          .then(function(){ W._muzhaTestOff = !!off; W._muzhaTestKnown = true; W._mzRefreshEntry(); resolve(true); })
          .catch(function(){ resolve(false); });
      }catch(_){ resolve(false); }
    });
  };
  // ★ 12-14 老師：「主遊戲也連接試玩版的gm選單。」只有 GM 能開；那一頁自己還會用雲端 mzAdmins 再檢查一次
  W._mzTestGm = function(){ try{ if(!W._mzIsGM()) return false; W.open('muzha-test/gm.html', '_blank'); return true; }catch(_){ return false; } };
  // ★ 12-20 老師「有的玩家連線時遊玩紀錄沒有被保存」：迷宮邀請連結改成 主遊戲網址?mzroom=房號，登入、讀完存檔後自動開迷宮並帶房號
  // (以前連結直接開公開試玩版＝訪客存檔，等級只存在那台裝置、不進帳號)
  (function(){
    var m=/[?&]mzroom=(\d{6})(&|$)/.exec(location.search); if(!m) return; var code=m[1];
    try{ var u=new URL(location.href); u.searchParams.delete('mzroom'); history.replaceState(null,'',u.pathname+u.search+u.hash); }catch(_){}
    var t0=Date.now(), said=0, timer=setInterval(function(){
      if(Date.now()-t0>600000){ clearInterval(timer); return; }
      if(document.getElementById('mz-overlay')) return;
      var u=W._gUserId;
      if(!u){ if(!said&&Date.now()-t0>4000){ said=1; try{ _showInGameToast('登入後會自動帶你進入朋友的幻境迷宮房間（房號 '+code+'）','#ffaa44',6000); }catch(_){} } return; }
      if(!W._mzTestOn||!W._mzTestOn()||W._fbAuth?.currentUser?.uid!==u||W._dataReadyForUid!==u||!W._progressLoaded) return;
      clearInterval(timer); W._mzTestOpen(0, code);
    },500);
  })();
  // ★ 12-14 開體驗版(muzha-test 首頁，同一份檔案)。進去前先說明「完全不發獎勵」
  // 同一分頁、同一帳號、同一次回茶館才接續，實際存檔另由迷宮核對。
  (function(){
    var rec;
    try{rec=JSON.parse(sessionStorage.getItem('mzAfterUpdate')||'null')}catch(_){}
    if(!rec||!Number.isSafeInteger(rec.stamp)||rec.stamp<=0)return;
    var timer=setInterval(function(){
      var u=W._gUserId;
      if(Date.now()-rec.time>600000 || (u&&u!==rec.uid) || document.getElementById('mz-overlay')){
        clearInterval(timer);sessionStorage.removeItem('mzAfterUpdate');return;
      }
      if(!u||!W._mzTestOn()||W._fbAuth?.currentUser?.uid!==u||W._memoryOwnerUid!==u||
         W._dataReadyForUid!==u||!W._progressLoaded||!W._lxpsNvSafe?.(u))return;
      clearInterval(timer);
      sessionStorage.removeItem('mzAfterUpdate');
      W._mzTestOpen(rec.stamp);
    },500);
  })();
  W._mzTestOpen = function(resumeStamp, joinRoom){
    try{
      if(!W._mzTestOn()) return;
      if(!W._gUserId && !W._mzIsGM()){ _showInGameToast('請先登入再進入幻境迷宮', '#ffaa44', 3000); return; }
      if(document.getElementById('mz-overlay')) return;
      var go = function(ok){
        if(!ok || document.getElementById('mz-overlay')) return;
        try{ if(typeof playSfx === 'function') playSfx('sfx-sel', 0.6); }catch(_){}
        try{ if(typeof bgmStop === 'function') bgmStop(); }catch(_){}
        var ov = document.createElement('div'); ov.id = 'mz-overlay'; ov.setAttribute('data-mz', 'test');
        ov.style.cssText = 'position:fixed;inset:0;z-index:30000;background:#0d1a12;';
        var fr = document.createElement('iframe'); fr.id = 'mz-frame'; fr.setAttribute('allow', 'autoplay; fullscreen');
        fr.style.cssText = 'border:0;width:100%;height:100%;display:block;';
        fr.src = 'muzha-test/index.html?from=main&v='+Date.now()+   /* ★ v5.849.0 老師 12-18「檢查主遊戲和開放測試版是否完全同步」：原本固定 v=T1217f，迷宮首頁可能吃到瀏覽器裡的舊檔(首頁再決定 game.html 版本)；改成每次開都拿最新首頁，和直接開試玩版一樣新 */ (Number.isSafeInteger(resumeStamp)&&resumeStamp>0?'&resumeUpdate='+resumeStamp:'')+(/^\d{6}$/.test(joinRoom||'')?'&room='+joinRoom:'');
        ov.appendChild(fr); document.body.appendChild(ov);
        try{ fr.focus(); }catch(_){}
      };
      // ★ 12-14 總部：從主遊戲進來只跳這一則(試玩版自己的「測試版說明」這時不再跳)。老師原話補充的那句和試玩版說明文字一致
      var msg = '💰 幻境迷宮——賺知識幣的地方（體驗版）\n\n💰 幻境有自己的錢包「幻境知識幣」：\n・探險結束時，賺到的知識幣和沒用完的幻境幣（×10）都存進幻境知識幣，在茶館買東西也是花這個。\n・在茶館點左上角的「幻境知識幣」，可以提領到主遊戲，也可以從主遊戲存進來。每天提領、存入各 3 次。\n・多人連線的場次目前還沒有知識幣。\n\n這是還在製作中的新版迷宮，內容還在調整，可能會遇到錯誤、數值也可能會變動。除了知識幣，迷宮裡的裝備、道具、至寶、英雄等級都留在迷宮裡，不會帶到主遊戲（換裝置登入同一個帳號也接得上）。\n\n🦸 目前無條件開放所有 R 和 SR 英雄；SSR、UR 英雄要用迷宮專用招募卷解鎖。\n🎟 用個人帳號登入、從主遊戲進來的玩家，有 4 張 SSR、1 張 UR 的「免費招募券」，可以用在主遊戲已經擁有的英雄上（選了就不能換）。\n　　怎麼用：進茶館後點左邊的角色頭像（出發前按「調整隊伍」、設定裡的「編組」也可以）打開「英雄召集」，點上鎖的英雄，右邊就會出現「🎟 免費招募券解鎖」按鈕。\n\n遇到問題請按「🐞 錯誤回報」告訴 GM 老師，謝謝你幫忙測試！';
      if(Number.isSafeInteger(resumeStamp)&&resumeStamp>0){go(true);return}
      if(/^\d{6}$/.test(joinRoom||'')) msg = '🤝 朋友邀請你一起玩幻境迷宮（房號 '+joinRoom+'）\n\n'+msg;
      /* ★ v5.915.0 老師 12-28「改成橫式，不用捲動就看到全部，增加以後不再顯示的按鈕」：三欄並排；按過「以後不再顯示」就直接進去
         (朋友邀請仍會問一句要不要加入)。關掉的紀錄在右上「存檔與教學 → 已關閉通知列表」可以恢復，並同步到雲端。 */
      var muted = false; try{ muted = !!(W._lxpsMute && W._lxpsMute.isOff('mzIntro')); }catch(_){}
      var invite = /^\d{6}$/.test(joinRoom||'');
      if(muted && !invite){ go(true); return; }
      try{ if(typeof W._lxpsConfirm === 'function'){
        if(muted){ W._lxpsConfirm('🤝 朋友邀請你一起玩幻境迷宮（房號 '+joinRoom+'）\n\n要加入嗎？', { okText:'加入' }).then(go); return; }
        var h = (invite ? '<div class="ld-foot" style="margin:0 0 .6em;color:#aef0c8;">🤝 朋友邀請你一起玩幻境迷宮（房號 '+joinRoom+'）</div>' : '')
          + '<div class="ld-cols">'
          + '<div><h4>💰 幻境知識幣（幻境自己的錢包）</h4>'
          + '<p>・探險結束時，賺到的知識幣和沒用完的幻境幣（×10）都存進幻境知識幣，在茶館買東西也是花這個。</p>'
          + '<p>・在茶館點左上角的「幻境知識幣」，可以提領到主遊戲，也可以從主遊戲存進來。每天提領、存入各 3 次。</p>'
          + '<p>・多人連線的場次目前還沒有知識幣。</p></div>'
          + '<div><h4>🧪 還在製作中的新版迷宮</h4>'
          + '<p>內容還在調整，可能會遇到錯誤、數值也可能會變動。</p>'
          + '<p>除了知識幣，迷宮裡的裝備、道具、至寶、英雄等級都留在迷宮裡，不會帶到主遊戲（換裝置登入同一個帳號也接得上）。</p>'
          + '<p>遇到問題請按「🐞 錯誤回報」告訴 GM 老師，謝謝你幫忙測試！</p></div>'
          + '<div><h4>🦸 英雄與免費招募券</h4>'
          + '<p>目前無條件開放所有 R 和 SR 英雄；SSR、UR 英雄要用迷宮專用招募卷解鎖。</p>'
          + '<p>🎟 用個人帳號登入、從主遊戲進來的玩家，有 4 張 SSR、1 張 UR 的「免費招募券」，可以用在主遊戲已經擁有的英雄上（選了就不能換）。</p>'
          + '<p>怎麼用：進茶館後點左邊的角色頭像（出發前按「調整隊伍」、設定裡的「編組」也可以）打開「英雄召集」，點上鎖的英雄，右邊就會出現「🎟 免費招募券解鎖」按鈕。</p></div>'
          + '</div>';
        W._lxpsConfirm(h, { html:true, wide:true, title:'💰 幻境迷宮——賺知識幣的地方（體驗版）', okText:(invite ? '加入' : '確定'), thirdText:'確定，以後不再顯示' }).then(function(r){
          if(r === 'never'){ try{ W._lxpsMute && W._lxpsMute.setOff('mzIntro'); }catch(_){} }
          go(!!r);
        });
        return;
      } }catch(_){}
      go(W.confirm(msg));
    }catch(e){ console.warn('[幻境迷宮] 體驗版開啟失敗', e); }
  };
  // ★ 12-09 GM 寫「試玩體驗版」開關(只寫 muzhaTrial,merge)→ Promise<bool>
  W._fbSetMuzhaTrial = function(on){
    return new Promise(function(resolve){
      try{
        var F = W._fbFns;
        if(!(F && F.setDoc && F.doc && W._fbDb) || !W._mzIsGM()){ resolve(false); return; }
        F.setDoc(F.doc(W._fbDb, 'gameConfig', 'stageGates'), { muzhaTrial: !!on, muzhaTrialAt: Date.now() }, { merge: true })
          .then(function(){ W._muzhaTrial = !!on; W._mzRefreshEntry(); resolve(true); })
          .catch(function(){ resolve(false); });
      }catch(_){ resolve(false); }
    });
  };
  // GM 寫開關(只寫 muzhaOpen 與時間/操作者,merge 不動其他關卡閘門欄位)→ Promise<bool>
  W._fbSetMuzhaOpen = function(on){
    return new Promise(function(resolve){
      try{
        var F = W._fbFns;
        if(!(F && F.setDoc && F.doc && W._fbDb) || !W._mzIsGM()){ resolve(false); return; }
        var by = '';
        try{ by = (W._fbAuth && W._fbAuth.currentUser && W._fbAuth.currentUser.email) || ''; }catch(_){}
        F.setDoc(F.doc(W._fbDb, 'gameConfig', 'stageGates'), { muzhaOpen: !!on, muzhaUpdatedAt: Date.now(), muzhaUpdatedBy: by }, { merge: true })
          .then(function(){ W._muzhaOpen = !!on; W._mzRefreshEntry(); resolve(true); })
          .catch(function(){ resolve(false); });
      }catch(_){ resolve(false); }
    });
  };

  // ── 秘林種子道具 ──
  var SEED_DESC = '幻境迷宮用的神奇種子。到冒險關卡「🌲 幻境迷宮」種下,可以自己選題庫、解謎類型、獎勵種類,一顆管整局。';
  try{
    if(typeof BACKPACK_ITEM_DEF !== 'undefined'){
      BACKPACK_ITEM_DEF['mz_seed_0'] = { name:'幻境種子', icon:'🌰', desc:'完成幻境迷宮新手教學得到的神奇種子。到「🌲 幻境迷宮」種下就會長出迷宮入口的大樹;一般難度,永遠不會用完。', type:'sell_only' };
      BACKPACK_ITEM_DEF['mz_seed_1'] = { name:'秘林種子 ★',     icon:'🌱', desc:SEED_DESC + '年輪 1 圈:一般難度。', type:'sell_only' };
      BACKPACK_ITEM_DEF['mz_seed_2'] = { name:'秘林種子 ★★',   icon:'🌿', desc:SEED_DESC + '年輪 2 圈:敵人血量 +25%,正式獎勵 +50%。', type:'sell_only' };
      BACKPACK_ITEM_DEF['mz_seed_3'] = { name:'秘林種子 ★★★', icon:'🌳', desc:SEED_DESC + '年輪 3 圈:敵人血量 +50%,正式獎勵 +100%。', type:'sell_only' };
    }
    if(typeof SHOP_PRODUCTS !== 'undefined' && !SHOP_PRODUCTS.some(function(p){ return p && p.id === 'mz_seed'; })){
      SHOP_PRODUCTS.push({ id:'mz_seed', name:'秘林種子(隨機年輪)', icon:'🌱',
        desc:'幻境迷宮用的種子,買到的年輪隨機:★ 70%、★★ 25%、★★★ 5%。種下時自己選題庫、解謎、獎勵。每週限購 5 顆(每週一早上 8 點重置)。',
        price:10000, stock:'每週5個', weeklyLimit:5 });
    }
    // ★ 老師 12-12「幻境能力重置藥水」:超商每瓶 1000、每週限購 10 瓶;買了進背包,在迷宮編組畫面或迷宮裡(非戰鬥)對一位英雄使用,
    //   把四項成長素質(體魄/力量/智慧/敏捷)全部退回未分配。背包裡點了不會用(sell_only、不能賣),只能到迷宮用。
    if(typeof BACKPACK_ITEM_DEF !== 'undefined'){
      BACKPACK_ITEM_DEF['mz_reset_potion'] = { name:'幻境能力重置藥水', icon:'🧪', desc:'幻境迷宮專用。到迷宮的編組畫面(或迷宮裡按 P 打開隊伍)對一位英雄使用,他的四項成長素質會全部退回未分配,可以重新加點。', type:'sell_only' };
    }
    if(typeof SHOP_PRODUCTS !== 'undefined' && !SHOP_PRODUCTS.some(function(p){ return p && p.id === 'mz_reset_potion'; })){
      SHOP_PRODUCTS.push({ id:'mz_reset_potion', name:'幻境能力重置藥水', icon:'🧪',
        desc:'幻境迷宮專用:把一位英雄的四項成長素質全部退回未分配,重新加點。到迷宮編組畫面使用。每週限購 10 瓶(每週一早上 8 點重置)。',
        price:1000, stock:'每週10個', weeklyLimit:10 });
    }
  }catch(_eDef){ console.warn('[幻境迷宮] 道具定義失敗', _eDef); }
  W._mzRollStar = function(){ var p = Math.random(); return p < 0.05 ? 3 : (p < 0.30 ? 2 : 1); };
  W._mzSeedCounts = function(){ var o = [0,0,0]; try{ for(var i = 1; i <= 3; i++) o[i-1] = backpackGet('mz_seed_' + i) || 0; }catch(_){} return o; };
  // 台灣日期(早上 8 點換日,與超商同口徑)/ 本週一日期
  //   台灣早上 8 點 = UTC 0 點 ⇒「早上 8 點換日」的台灣日期剛好就是 UTC 日期
  W._mzDayKey = function(){ try{ if(typeof W._lxpsGetGameDayKey === 'function'){ var k = W._lxpsGetGameDayKey(); if(k) return String(k).replace(/-/g, ''); } }catch(_){} return new Date().toISOString().slice(0, 10).replace(/-/g, ''); };
  W._mzWeekKey = function(){
    try{ if(typeof _getShopWeeklyKey === 'function'){ var k = _getShopWeeklyKey(); if(k) return String(k).replace(/[^0-9A-Za-z]/g, ''); } }catch(_){}
    var d = new Date(); var day = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() - day + 1);
    return d.toISOString().slice(0, 10).replace(/-/g, '');
  };
  // 依序領 name 的第 1..max 號,拿到就回號碼;全部已領回 0;雲端失敗回 -1
  async function _claimSlot(name, prefix, max, keepDays){
    if(typeof W._fbClaimEvent !== 'function') return -1;
    for(var i = 1; i <= max; i++){
      var r = await W._fbClaimEvent(name, prefix + '_' + i, keepDays);
      if(r && r.ok) return i;
      if(!r || r.error) return -1;
    }
    return 0;
  }
  W._mzSeedDropBusy = false;
  // 掉種子(冒險小怪/BOSS/迷宮內共用):每天最多 3 顆。回傳 Promise<star|0>
  W._mzGrantDropSeed = async function(srcLabel, maxStar){
    if(W._mzTrialOnly()) return 0;   // ★ 12-09 試玩體驗版不發種子
    var n = await _claimSlot('mzSeedDrop', W._mzDayKey(), 3, 3);
    if(n <= 0) return 0;
    var star = W._mzRollStar();
    if(maxStar >= 1 && maxStar < 3) star = Math.min(star, maxStar);   // ★ v5.719.0 迷宮非動腦來源最多 ★2(冒險關卡不傳 maxStar，照舊)
    try{ backpackAdd('mz_seed_' + star, 1, '秘林種子掉落-' + (srcLabel || '')); }catch(_){ return 0; }
    try{ if(typeof W.gameCloudSave === 'function') W.gameCloudSave(); }catch(_){}
    return star;
  };
  // 冒險關卡打贏後擲骰(kind:'mob'|'boss';mult=掉寶倍率)
  W._mzAdvSeedDrop = function(kind, mult){
    try{
      if(!W._mzOpenForMe()) return;
      var st = (typeof _adventureStage !== 'undefined') ? _adventureStage : '';
      if(!st || ['worldboss','mainstory','arena'].indexOf(st) >= 0) return;
      var m = Number(mult);
      if(!(m > 0)){
        m = ((typeof _advDropRateMult === 'function') ? _advDropRateMult() : 1)
          * ((typeof W._gameBlessingMult === 'function') ? W._gameBlessingMult() : 1);
      }
      var base = (kind === 'boss') ? (st === 'maokong' ? 0.20 : 0.10) : 0.03;
      if(Math.random() >= Math.min(0.95, base * m)) return;
      W._mzGrantDropSeed(kind === 'boss' ? 'BOSS' : '小怪').then(function(star){
        if(!star) return;
        var nm = ((typeof BACKPACK_ITEM_DEF !== 'undefined' && BACKPACK_ITEM_DEF['mz_seed_' + star]) || {}).name || '秘林種子';
        try{ setTimeout(function(){ _showInGameToast('🌱 撿到【' + nm + '】!可以到「幻境迷宮」種下', '#8fe39a', 3200); }, kind === 'boss' ? 2600 : 900); }catch(_){}
        try{ if(typeof log === 'function') log('🌱 掉落了【' + nm + '】×1!已放入背包。'); }catch(_){}
      });
    }catch(_e){ console.warn('[幻境迷宮] 種子掉落', _e); }
  };
  // 超商買種子(shopBuyItem 內 id==='mz_seed' 時呼叫):先拿雲端每週號碼,拿到幾顆就扣幾顆的錢
  W._mzShopBuy = async function(qty, unitPrice){
    var got = 0, stars = [];
    for(var i = 0; i < qty; i++){
      var n = await _claimSlot('mzSeedBuy', W._mzWeekKey(), 5, 10);
      if(n <= 0){ if(n < 0 && !got) return { error:true }; break; }
      got++;
    }
    if(!got) return { soldOut:true };
    _knowledgeCoins = Math.max(0, (_knowledgeCoins || 0) - unitPrice * got);
    try{ _logCoinTx(-unitPrice * got, '消費:商店-秘林種子×' + got); }catch(_){}
    for(var k = 0; k < got; k++){ var s = W._mzRollStar(); stars.push(s); backpackAdd('mz_seed_' + s, 1, '超商購買'); }
    return { ok:true, got:got, stars:stars };
  };

  // ── 開局號碼、獎勵入帳 ──
  var _runs = {};
  function _runsKey(){ return 'mzruns_' + (W._gUserId || 'guest'); }
  function _loadRuns(){ try{ return JSON.parse(localStorage.getItem(_runsKey()) || '{}') || {}; }catch(_){ return {}; } }
  function _storeRuns(o){ try{ localStorage.setItem(_runsKey(), JSON.stringify(o)); }catch(_){} }
  function _saveRun(id, R){ var o = _loadRuns(), now = Date.now();
    for(var k in o){ if(!o[k] || now - (o[k].t || 0) > 3 * 864e5) delete o[k]; }   // 只留 3 天內
    o[id] = { full: !!R.full, t: R.t, paid: false, gears: R.gears || {} }; _storeRuns(o); }
  // ★ 12-08 老師：迷宮寶箱掉冒險裝備(同名稱、圖、稀有度、能力)。裝備由這裡抽(主遊戲 GEAR_DB/詞條引擎)，登記在這局的開局號碼底下；
  //   一局結束最多選 1 件帶回，跟正式獎勵同一個雲端領取記號(一局一次、至少 2 分鐘、換裝置/重整不重複)。
  var MZ_GEAR_W = { wood:{ rare:90, epic:10 }, silver:{ rare:55, epic:40, legend:5 }, gold:{ epic:60, legend:35, mythic:5 }, boss:{ legend:80, mythic:20 } };
  var MZ_GEAR_MAX = 12;   // 一局最多登記 12 件
  function _mzRunGet(runId){
    var R = _runs[runId]; if(R) return R;
    var Rs = _loadRuns()[runId]; if(!Rs || Rs.paid) return null;
    R = _runs[runId] = { full: !!Rs.full, paid: false, t: Number(Rs.t) || Date.now(), gears: Rs.gears || {}, fromStore: true };
    return R;
  }
  function _mzGearFx(itemId, affixes){
    var d = GEAR_DB[itemId], fx = [], txt = [];
    (d.eff || []).forEach(function(e){ fx.push(Object.assign({}, e)); txt.push(_gearEffText(e, null)); });
    (affixes || []).forEach(function(af){
      var def = GEAR_AFFIX_POOL.find(function(a){ return a.id === af.id; }); if(!def) return;
      var e = Object.assign({}, def.eff); if(typeof def.dur === 'number') e.dur = def.dur; if(typeof af.v === 'number') e.v = af.v;
      fx.push(e); txt.push('◆ ' + _gearAffixText(af));
    });
    return { fx: fx, txt: txt };
  }
  function _mzGearPub(gid, G){
    var d = GEAR_DB[G.itemId], ra = GEAR_RARITY[d.r] || {}, si = GEAR_SLOT_INFO[d.slot] || {}, f = _mzGearFx(G.itemId, G.affixes);
    var img = ''; try{ if(d.img) img = new URL(_GEAR_IMG_BASE + encodeURIComponent(d.img) + '?v=' + _GEAR_IMG_VER, location.href).href; }catch(_){}
    return { gid: gid, itemId: G.itemId, n: d.n, icon: d.icon || '🛡', img: img, slot: d.slot, slotN: si.n || d.slot, r: d.r, rn: ra.name || '', color: ra.color || '#66ddff', fx: f.fx, adv: f.txt };
  }
  var RW_NAME = { kc:'知識幣', exp:'英雄經驗值之書', book:'技能升級書', forge:'研磨劑或洗鍊劑', fruit:'超越極限果實', treasure:'答題寶物', mimic:'寶箱怪金幣' };
  // ★ v5.665.0(老師 12-09「優先出現還沒做過的題目…幻境迷宮」)迷宮題目(muzha/index.html 的 QDB,270 題全部來自 ADV_QUIZ_DB)
  //   用「題目文字＋科目」找回主題庫的題目(有題號)⇒ ① 出題時沒答對過的先出 ② 正式版(PAY)答題記進答對率/不重複答對題數(2000 題 UR)。
  var _mzQMap = null;
  function _mzQFind(text, subj){
    try{
      if(!text || typeof ADV_QUIZ_DB === 'undefined' || !Array.isArray(ADV_QUIZ_DB)) return null;
      if(!_mzQMap){ _mzQMap = new Map(); ADV_QUIZ_DB.forEach(function(q){ if(!q || !q.question) return; var a = _mzQMap.get(q.question); if(!a){ a = []; _mzQMap.set(q.question, a); } a.push(q); }); }
      var a = _mzQMap.get(String(text)); if(!a || !a.length) return null;
      if(subj){ for(var i = 0; i < a.length; i++){ if(a[i].subject === subj) return a[i]; } }
      return a[0];
    }catch(_){ return null; }
  }
  // ★★ v5.872.0 老師 12-23「主遊戲補迷宮可扣知識幣」(迷宮蕾歐娜「要花真的幣」) ★★
  //   迷宮(同網域的 iframe)經 _mzBridge.kcGet／kcSpend 花主遊戲真正的知識幣；kcGive＝迷宮賺到的入帳(v5.873.0 開放，見 _kcGive)。
  //   kcSpend(數量, 原因, 操作編號) 規則：
  //   ・數量必須是 1～KC_SPEND_MAX 的整數；操作編號 8～40 個英數字或底線；要登入、存檔已載入、帳號沒有換人／被踢／分頁讓出、迷宮畫面開著、不是試玩體驗版。
  //   ・同一個操作編號只算一次：先在雲端登記編號(共用領獎關卡 _fbClaimEvent('mzKcSpend')，保留 14 天自動清掉，換裝置、重新整理都認得)，登記成功才扣。
  //   ・照主遊戲原本的做法扣(改 _knowledgeCoins＋記知識幣帳目 _logCoinTx)，馬上存檔並等雲端確認(_lxpsSaveNow)才回 {ok:true}；
  //     沒存好 ⇒ 把錢退回、回 {ok:false}，並把「已登記但還沒扣」記在這台裝置(lxps_mzkc_unpaid，最多 20 筆)，同一編號再送來時直接補扣，不會變成免費。
  //   ・餘額不夠 ⇒ 拒絕(不會扣成負數)。一次只處理一筆。
  // ★ v5.938.0 老師 12-28「放寬單筆購買上限」：3000 是防迷宮那邊算錯／出錯時一次扣掉一大筆(金額是學生裝置算的)，所以一般付款維持 3000 不動；
  //   只有茶老伯賣的研磨劑、洗鍊劑(每週各限 50 個，可以一次買好幾個)另外給一個上限：種類 'forge' 一筆最多 75,000(＝最貴的研磨劑 1500 × 每週 50 個)。
  //   迷宮要在 kcSpend 第 4 個參數明講種類才適用；沒講、或講了不認得的種類，一律照 3000。
  var KC_SPEND_MAX = 3000, KC_SPEND_KIND = { forge: 75000 }, _kcBusy = false, _kcPaid = {};
  // ★ v5.938.0 老師 12-28「加保護」(扣過款就自動補發)：扣成功的操作編號也記在這台裝置(lxps_mzkc_paid，最多 40 筆)。
  //   以前只記在記憶體，重新整理後同一個編號再送來，如果餘額已經不夠會先回「不夠」，幻境就不知道其實扣過了、東西補不回來。
  function _kcPaidLoad(){ try{ var o = JSON.parse(localStorage.getItem('lxps_mzkc_paid') || '{}'); return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {}; }catch(_){ return {}; } }
  function _kcPaidMark(pk){ _kcPaid[pk] = 1; try{ var o = _kcPaidLoad(); o[pk] = Date.now(); var ks = Object.keys(o).sort(function(a, b){ return o[a] - o[b]; }); while(ks.length > 40){ delete o[ks.shift()]; } localStorage.setItem('lxps_mzkc_paid', JSON.stringify(o)); }catch(_){} }
  function _kcSpendCap(kind){ return (typeof kind === 'string' && Object.prototype.hasOwnProperty.call(KC_SPEND_KIND, kind)) ? KC_SPEND_KIND[kind] : KC_SPEND_MAX; }
  function _kcOk(){
    try{
      var u = W._gUserId;
      if(!u || (W._mzTrialOnly() && !W._mzTestOn()) || W._progressLoaded !== true) return false;   // ★ v5.873.0 新版迷宮入口開著時，舊的「試玩體驗版」旗標不擋知識幣
      if(!document.getElementById('mz-overlay')) return false;
      if(W._fbAuth && W._fbAuth.currentUser && W._fbAuth.currentUser.uid !== u) return false;
      if(W._memoryOwnerUid !== undefined && W._memoryOwnerUid !== u) return false;
      if(W._dataReadyForUid !== undefined && W._dataReadyForUid !== u) return false;
      if(W._lxpsAcctSwitchBlock || W._kickedFromSession || W._authoritativeReloadTriggered || W._lxpsStaleBlocked || W._lxpsTabYielded) return false;
      return true;
    }catch(_){ return false; }
  }
  function _kcUnpaidLoad(){ try{ var o = JSON.parse(localStorage.getItem('lxps_mzkc_unpaid') || '{}'); return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {}; }catch(_){ return {}; } }
  function _kcUnpaidStore(o){ try{ var ks = Object.keys(o); while(ks.length > 20){ delete o[ks.shift()]; } localStorage.setItem('lxps_mzkc_unpaid', JSON.stringify(o)); }catch(_){} }
  async function _kcSpend(n, why, id, kind){
    try{
      if(typeof n !== 'number' || !Number.isSafeInteger(n) || n < 1 || n > _kcSpendCap(kind)) return { ok:false, reason:'amount' };
      if(typeof id !== 'string' || !/^[A-Za-z0-9_]{8,40}$/.test(id)) return { ok:false, reason:'id' };
      if(!_kcOk() || typeof W._fbClaimEvent !== 'function' || typeof W._lxpsSaveNow !== 'function') return { ok:false, reason:'state' };
      if(_kcBusy) return { ok:false, reason:'busy' };
      var uid = W._gUserId, pk = uid.slice(0, 12) + '|' + id;
      if(_kcPaid[pk] || _kcPaidLoad()[pk]){ _kcPaid[pk] = 1; return { ok:true, dup:true }; }
      _kcBusy = true;
      try{
        var un = _kcUnpaidLoad(), redo = un[pk] === n;
        if(!redo){
          if((Number(_knowledgeCoins) || 0) < n) return { ok:false, reason:'short' };
          var c = await W._fbClaimEvent('mzKcSpend', id, 14);
          if(c && c.already){ _kcPaidMark(pk); return { ok:true, dup:true }; }
          if(!(c && c.ok)) return { ok:false, reason:'claim' };
          if(W._gUserId !== uid || !_kcOk()){ un[pk] = n; _kcUnpaidStore(un); return { ok:false, reason:'switched' }; }
        }
        if((Number(_knowledgeCoins) || 0) < n){ un[pk] = n; _kcUnpaidStore(un); return { ok:false, reason:'short' }; }
        _knowledgeCoins = Math.max(0, (Number(_knowledgeCoins) || 0) - n);
        try{ _logCoinTx(-n, '消費:幻境迷宮-' + String(why || '').slice(0, 30)); }catch(_){}
        var saved = false;
        try{ saved = await W._lxpsSaveNow(12000); }catch(_s){ saved = false; }
        if(!saved){
          if(W._gUserId === uid){ _knowledgeCoins = (Number(_knowledgeCoins) || 0) + n; try{ _logCoinTx(n, '退回:幻境迷宮扣款沒存好'); }catch(_){} }
          un[pk] = n; _kcUnpaidStore(un);
          return { ok:false, reason:'save' };
        }
        if(un[pk] != null){ delete un[pk]; _kcUnpaidStore(un); }
        _kcPaidMark(pk);
        try{ if(typeof W._logActivity === 'function') W._logActivity('muzha', { kcSpend: n, op: id, why: String(why || '').slice(0, 40), kind: (typeof kind === 'string' && _kcSpendCap(kind) !== KC_SPEND_MAX) ? kind : '' }); }catch(_){}
        try{ _syncCoinsDisplay(); }catch(_){}
        return { ok:true };
      }finally{ _kcBusy = false; }
    }catch(e){ console.warn('[幻境迷宮] 知識幣扣款失敗', e); return { ok:false, reason:'error' }; }
  }
  // ★★ v5.873.0 老師 12-23「迷宮探險結束的幻境幣轉換成知識幣就直接入帳」「幻境迷宮簡單來說就是賺知識幣的地方」 ★★
  //   kcGive(編號, 數量, 原因, 種類)：迷宮賺到的直接加進主遊戲知識幣。種類 'run'＝一趟探險結算；其他＝賣東西、成就、信箱。
  //   ・同一個編號只入帳一次(_fbClaimEvent('mzKcGive')，保留 14 天)；雲端登記成功才加，加完馬上存檔。
  //   ・金額是學生裝置算的，所以主遊戲這邊設上限：每天前 3 趟全額、之後一半(老師原本的規則)；一趟最多 60,000；探險一天合計 100,000；賣東西等一天合計 30,000。
  //   ・今天用掉多少記在獎章統計 _medalStats.mzKcDay，和知識幣同一次存檔。一個只會變大的數字：天數×1e11＋趟數×1e9＋探險(十元)×1e4＋其他(十元)，合併各存檔槽取最大值也不會錯。
  var KC_RUN_MAX = 60000, KC_RUN_DAY = 100000, KC_ETC_DAY = 30000, KC_RUN_FULL = 3;
  function _kcToday(){
    try{ var k = String(W._lxpsGetGameDayKey() || '').replace(/\D/g, ''); if(k.length === 8) return Math.floor(Date.UTC(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6)) / 864e5); }catch(_){}
    return Math.floor((Date.now() + 8 * 3600e3) / 864e5);
  }
  function _kcDay(){
    var v = Math.floor(Number(typeof _medalStats !== 'undefined' && _medalStats && _medalStats.mzKcDay) || 0), d = Math.floor(v / 1e11), t = _kcToday();
    if(!(d >= t)) return { d:t, runs:0, run:0, etc:0 };
    v -= d * 1e11; var n = Math.floor(v / 1e9); v -= n * 1e9; var a = Math.floor(v / 1e4);
    return { d:d, runs:n, run:a * 10, etc:(v - a * 1e4) * 10 };
  }
  function _kcRoom(){ var o = _kcDay(); return { runs:o.runs, full:KC_RUN_FULL, run:Math.max(0, KC_RUN_DAY - o.run), etc:Math.max(0, KC_ETC_DAY - o.etc) }; }
  async function _kcGive(id, n, why, kind){
    try{
      if(typeof n !== 'number' || !Number.isSafeInteger(n) || n < 1 || n > 1e7) return { ok:false, reason:'amount' };
      if(typeof id !== 'string' || !/^[A-Za-z0-9_]{8,40}$/.test(id)) return { ok:false, reason:'id' };
      if(!_kcOk() || typeof W._fbClaimEvent !== 'function' || typeof W._lxpsSaveNow !== 'function' || typeof _medalStats === 'undefined' || !_medalStats) return { ok:false, reason:'state' };
      if(_kcBusy) return { ok:false, reason:'busy' };
      _kcBusy = true;
      try{
        var uid = W._gUserId, isRun = kind === 'run';
        var c = await W._fbClaimEvent('mzKcGive', id, 14);
        if(c && c.already) return { ok:true, dup:true, paid:0 };
        if(!(c && c.ok)) return { ok:false, reason:'claim' };
        if(W._gUserId !== uid || !_kcOk()) return { ok:true, paid:0, reason:'switched' };   // 登記後換了帳號：不加到別人身上
        var o = _kcDay(), half = isRun && o.runs >= KC_RUN_FULL;
        var want = isRun ? Math.min(KC_RUN_MAX, half ? Math.floor(n / 2) : n) : n;
        var pay = Math.max(0, Math.min(want, isRun ? KC_RUN_DAY - o.run : KC_ETC_DAY - o.etc));
        if(isRun){ o.runs = Math.min(99, o.runs + 1); o.run += pay; } else o.etc += pay;
        _medalStats.mzKcDay = o.d * 1e11 + o.runs * 1e9 + Math.ceil(o.run / 10) * 1e4 + Math.ceil(o.etc / 10);
        if(pay > 0) addKnowledgeCoins(pay, '收入:幻境迷宮-' + String(why || '').slice(0, 30));
        var saved = false;
        try{ saved = await W._lxpsSaveNow(12000); }catch(_s){ saved = false; }   // 沒存好也已經在這一頁的存檔裡，下一次自動存檔會帶上
        try{ if(typeof W._logActivity === 'function') W._logActivity('muzha', { kcGive: pay, ask: n, kind: isRun ? 'run' : 'etc', op: id, why: String(why || '').slice(0, 40) }); }catch(_){}
        try{ _syncCoinsDisplay(); }catch(_){}
        return { ok:true, paid:pay, half:half, capped:pay < want, saved:!!saved };
      }finally{ _kcBusy = false; }
    }catch(e){ console.warn('[幻境迷宮] 知識幣入帳失敗', e); return { ok:false, reason:'error' }; }
  }
  // ★★ v5.874.0 老師 12-23「工作台新增【轉換】分頁，可以把【幻境】洗鍊劑和【幻境】研磨劑轉換成主遊戲用的。1 天只能轉換 1 次，每次不限數量，可以兩個同時轉換，
  //    最多到幻境或是主遊戲的持有上限；確認兩邊數量增減正確，避免換裝置或共用平板複製」 ★★
  //   fgInfo()：主遊戲現在各有幾個、上限、今天換過了沒、累計換進來的總數(tg/tr)。
  //   fgGive(編號, 研磨劑數, 洗鍊劑數)：加進主遊戲背包。防複製三道：
  //   ・同一個編號只算一次(_fbClaimEvent('mzFgConv')，雲端登記、保留 14 天)：斷線重送不會加兩次。
  //   ・一天一次也是雲端登記(_fbClaimEvent('mzFgDay')，跟著帳號)：換平板、兩台同時按都只有一次成功。
  //   ・累計總數記在獎章統計 _medalStats.mzFgG／mzFgR(只增不減，各存檔槽合併取最大)：迷宮那邊拿它對帳，舊的迷宮存檔(別台平板)會被扣回已經換走的數量。
  //   背包滿了放不下的不算換成功(回傳實際加了幾個，迷宮只扣這麼多)。
  // ★ v5.875.0 老師 12-24「工作台的轉換新增【幻境】豪華經驗書轉換成主遊戲用的豪華經驗書，跟研磨、洗鍊劑一樣可以一起轉，也受限於每日 1 次」：
  //   第三種 x＝豪華典藏版經驗之書(hero_exp_book_premium)，累計數記在 _medalStats.mzFgX；和研磨劑、洗鍊劑共用同一個每日一次與同一個操作編號。
  var FG_IDS = { g:'gear_grind_agent', r:'gear_reroll_agent', x:'hero_exp_book_premium' };
  function _fgInfo(){
    if(!_kcOk() || typeof backpackGet !== 'function' || typeof _medalStats === 'undefined' || !_medalStats) return null;
    var mx = function(id){ try{ return Math.max(0, Math.floor(Number(W._bpMaxFor(id)) || 999)); }catch(_){ return 999; } };
    return { g: Math.max(0, Math.floor(Number(backpackGet(FG_IDS.g)) || 0)), r: Math.max(0, Math.floor(Number(backpackGet(FG_IDS.r)) || 0)), gMax: mx(FG_IDS.g), rMax: mx(FG_IDS.r),
             x: Math.max(0, Math.floor(Number(backpackGet(FG_IDS.x)) || 0)), xMax: mx(FG_IDS.x), tx: Math.floor(Number(_medalStats.mzFgX) || 0),
             done: Math.floor(Number(_medalStats.mzFgDay) || 0) >= _kcToday(), tg: Math.floor(Number(_medalStats.mzFgG) || 0), tr: Math.floor(Number(_medalStats.mzFgR) || 0) };
  }
  async function _fgGive(id, g, r, x){
    try{
      var okN = function(n){ return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 && n <= 999; };
      if(x === undefined || x === null) x = 0;
      if(!okN(g) || !okN(r) || !okN(x) || g + r + x < 1) return { ok:false, reason:'amount' };
      if(typeof id !== 'string' || !/^[A-Za-z0-9_]{8,40}$/.test(id)) return { ok:false, reason:'id' };
      if(!_kcOk() || typeof W._fbClaimEvent !== 'function' || typeof W._lxpsSaveNow !== 'function' || typeof backpackAdd !== 'function' || typeof _medalStats === 'undefined' || !_medalStats) return { ok:false, reason:'state' };
      if(_kcBusy) return { ok:false, reason:'busy' };
      _kcBusy = true;
      try{
        var uid = W._gUserId, day = _kcToday();
        var c = await W._fbClaimEvent('mzFgConv', id, 14);
        if(c && c.already) return { ok:true, dup:true, g:0, r:0, x:0, info:_fgInfo() };
        if(!(c && c.ok)) return { ok:false, reason:'claim' };
        if(W._gUserId !== uid || !_kcOk()) return { ok:true, g:0, r:0, x:0, reason:'switched', info:_fgInfo() };
        if(Math.floor(Number(_medalStats.mzFgDay) || 0) >= day) return { ok:true, g:0, r:0, x:0, reason:'day', info:_fgInfo() };
        var d = await W._fbClaimEvent('mzFgDay', 'd' + day, 3);
        if(d && d.already){ _medalStats.mzFgDay = day; return { ok:true, g:0, r:0, x:0, reason:'day', info:_fgInfo() }; }
        if(!(d && d.ok)) return { ok:true, g:0, r:0, x:0, reason:'net', info:_fgInfo() };
        if(W._gUserId !== uid || !_kcOk()) return { ok:true, g:0, r:0, x:0, reason:'switched', info:_fgInfo() };
        var pg = g > 0 ? Math.max(0, Math.floor(Number(backpackAdd(FG_IDS.g, g, '幻境迷宮轉換')) || 0)) : 0;
        var pr = r > 0 ? Math.max(0, Math.floor(Number(backpackAdd(FG_IDS.r, r, '幻境迷宮轉換')) || 0)) : 0;
        var px = x > 0 ? Math.max(0, Math.floor(Number(backpackAdd(FG_IDS.x, x, '幻境迷宮轉換')) || 0)) : 0;
        _medalStats.mzFgX = Math.floor(Number(_medalStats.mzFgX) || 0) + px;
        _medalStats.mzFgG = Math.floor(Number(_medalStats.mzFgG) || 0) + pg;
        _medalStats.mzFgR = Math.floor(Number(_medalStats.mzFgR) || 0) + pr;
        _medalStats.mzFgDay = day;
        var saved = false;
        try{ saved = await W._lxpsSaveNow(12000); }catch(_s){ saved = false; }
        try{ if(typeof W._logActivity === 'function') W._logActivity('muzha', { fgConv: 1, grind: pg, reroll: pr, expBook: px, askG: g, askR: r, askX: x, op: id }); }catch(_){}
        return { ok:true, g:pg, r:pr, x:px, saved:!!saved, info:_fgInfo() };
      }finally{ _kcBusy = false; }
    }catch(e){ console.warn('[幻境迷宮] 研磨劑/洗鍊劑轉換失敗', e); return { ok:false, reason:'error' }; }
  }
  // ★★ v5.907.0 老師 12-28「知識幣改名幻境知識幣，點了以後可以輸入要領多少去主遊戲，也可輸入要從主遊戲存多少進來。每天(真實時間)只能提領各3次」 ★★
  //   從這一版起，幻境自己有一個錢包(幻境知識幣，存在迷宮帳號紀錄)，和主遊戲知識幣分開；兩邊搬錢只走 kcXMove。
  //   kcXInfo()：主遊戲現在有多少、今天提領／存入各剩幾次、提領今天還能領多少、累計提領 o／累計存入 i、safe(主遊戲已確定存好)。
  //   kcXMove('out',數量)＝幻境 → 主遊戲；kcXMove('in',數量)＝主遊戲 → 幻境。
  //   ・一天各 3 次(台灣時間半夜 12 點換日)：次數記在獎章統計 mzKcXf，另外每一次都在雲端登記(_fbClaimEvent('mzKcXfer'))，換裝置、兩台同時按也不會超過。
  //   ・防複製：累計總數 _medalStats.mzKcOut／mzKcIn 只增不減，和知識幣同一次存檔；迷宮那邊只照「已經存好的累計總數」加減自己的錢包，斷線、舊存檔、重新整理都對得回來。
  //   ・金額是學生裝置算的 ⇒ 沿用原本每天入帳上限(探險 100,000＋賣東西 30,000)，提領一天合計最多 KC_X_DAY。
  //   ・提領不觸發冒險手帳等「賺到知識幣」加成(否則來回搬就會變多)；累計賺幣獎章只算淨增加的部分。
  var KC_X_N = 3, KC_X_DAY = KC_RUN_DAY + KC_ETC_DAY, _kcXDirty = false;
  function _kcXToday(){ return Math.floor(((typeof W._lxpsNow === 'function' ? W._lxpsNow() : Date.now()) + 8 * 3600e3) / 864e5); }
  function _kcXDay(){
    var v = Math.floor(Number(_medalStats.mzKcXf) || 0), d = Math.floor(v / 1e9), t = _kcXToday();
    if(!(d >= t)) return { d:t, on:0, in:0, amt:0 };
    v -= d * 1e9; var a = Math.floor(v / 1e8); v -= a * 1e8; var b = Math.floor(v / 1e7);
    return { d:d, on:a, in:b, amt:(v - b * 1e7) * 10 };
  }
  function _kcXStore(o){ _medalStats.mzKcXf = o.d * 1e9 + Math.min(9, o.on) * 1e8 + Math.min(9, o.in) * 1e7 + Math.ceil(o.amt / 10); }
  function _kcXInfo(){
    if(!_kcOk() || typeof _medalStats === 'undefined' || !_medalStats) return null;
    var o = _kcXDay();
    return { coins: Math.max(0, Math.floor(Number(_knowledgeCoins) || 0)), n: KC_X_N, outLeft: Math.max(0, KC_X_N - o.on), inLeft: Math.max(0, KC_X_N - o.in),
             room: Math.max(0, KC_X_DAY - o.amt), max: KC_X_DAY, o: Math.floor(Number(_medalStats.mzKcOut) || 0), i: Math.floor(Number(_medalStats.mzKcIn) || 0), safe: !_kcXDirty && !_kcBusy };
  }
  async function _kcXFlush(){   // 上次沒確定存好的，再存一次；存好才讓迷宮對帳
    if(!_kcXDirty || _kcBusy || !_kcOk()) return !_kcXDirty;
    _kcBusy = true; try{ if(await W._lxpsSaveNow(12000)) _kcXDirty = false; }catch(_){}finally{ _kcBusy = false; }
    return !_kcXDirty;
  }
  async function _kcXMove(dir, n){
    try{
      if(dir !== 'out' && dir !== 'in') return { ok:false, reason:'dir' };
      if(typeof n !== 'number' || !Number.isSafeInteger(n) || n < 1 || n > 1e8) return { ok:false, reason:'amount' };
      if(!_kcOk() || typeof W._fbClaimEvent !== 'function' || typeof W._lxpsSaveNow !== 'function' || typeof _medalStats === 'undefined' || !_medalStats) return { ok:false, reason:'state' };
      if(_kcBusy) return { ok:false, reason:'busy' };
      if(_kcXDirty) return { ok:false, reason:'unsaved' };
      _kcBusy = true;
      try{
        var uid = W._gUserId, out = dir === 'out', f = out ? 'on' : 'in', o = _kcXDay(), got = false;
        if(o[f] >= KC_X_N) return { ok:false, reason:'day' };
        if(out ? n > KC_X_DAY - o.amt : n > (Number(_knowledgeCoins) || 0)) return { ok:false, reason: out ? 'room' : 'short' };
        while(o[f] < KC_X_N && !got){
          var c = await W._fbClaimEvent('mzKcXfer', dir + o.d + '_' + (o[f] + 1), 3);
          if(c && c.already){ o[f]++; continue; }   // 別台裝置用掉的那一次
          if(!(c && c.ok)) return { ok:false, reason:'claim' };
          got = true;
        }
        if(W._gUserId !== uid || !_kcOk()) return { ok:false, reason:'switched' };
        if(!got){ _kcXStore(o); return { ok:false, reason:'day' }; }
        o[f]++; if(out) o.amt += n;
        if(!out && (Number(_knowledgeCoins) || 0) < n){ _kcXStore(o); return { ok:false, reason:'short' }; }
        _kcXStore(o);
        if(out){
          _knowledgeCoins = (Number(_knowledgeCoins) || 0) + n; _medalStats.mzKcOut = Math.floor(Number(_medalStats.mzKcOut) || 0) + n;
          var net = _medalStats.mzKcOut - Math.floor(Number(_medalStats.mzKcIn) || 0), best = Math.floor(Number(_medalStats.mzKcNet) || 0);
          if(net > best){ _medalStats.mzKcNet = net; _medalStats.totalCoinsEarned = (_medalStats.totalCoinsEarned || 0) + (net - best); }
        }else{
          _knowledgeCoins = Math.max(0, (Number(_knowledgeCoins) || 0) - n); _medalStats.mzKcIn = Math.floor(Number(_medalStats.mzKcIn) || 0) + n;
        }
        try{ _logCoinTx(out ? n : -n, out ? '收入:幻境知識幣提領' : '消費:存入幻境知識幣'); }catch(_){}
        _kcXDirty = true;
        try{ if(await W._lxpsSaveNow(12000)) _kcXDirty = false; }catch(_){}
        try{ if(typeof W._logActivity === 'function') W._logActivity('muzha', { kcXfer: dir, n: n, saved: !_kcXDirty }); }catch(_){}
        try{ _syncCoinsDisplay(); }catch(_){}
        return { ok:true, n:n, saved:!_kcXDirty };
      }finally{ _kcBusy = false; }
    }catch(e){ console.warn('[幻境迷宮] 知識幣搬移失敗', e); return { ok:false, reason:'error' }; }
  }
  W._mzBridge = {
    ver: MZ_VER,
    kcXOpen: true,
    kcXInfo: function(){ try{ return _kcXInfo(); }catch(_){ return null; } },
    kcXMove: function(dir, n){ return _kcXMove(dir, n); },
    kcXFlush: function(){ return _kcXFlush(); },
    // ★ v5.665.0 這題(題目文字＋科目)玩家答對過了嗎?(找不到主題庫題目或沒登入 ⇒ false)
    qSeen: function(text, subj){
      try{ var q = _mzQFind(text, subj); return !!(q && W._quizAcc && typeof W._quizAcc.seenHas === 'function' && W._quizAcc.seenHas(q)); }catch(_){ return false; }
    },
    // ★ v5.665.0 記錄迷宮作答(試玩體驗版不記;答錯也記答對率,答對才算不重複答對題數)
    qRecord: function(text, subj, ok){
      // ★ v5.876.0 老師 12-24「2000/4000/6000 答題獎章也算進迷宮的題目」：幻境迷宮已開放入帳(kcGiveOpen)就照記，不再因為是試玩階段而不記
      if(W._mzTrialOnly() && W._mzBridge.kcGiveOpen !== true) return false;
      if(!W._gUserId) return false;
      try{ var q = _mzQFind(text, subj); if(!q || !W._quizAcc || typeof W._quizAcc.record !== 'function') return false; W._quizAcc.record(q, !!ok, 'muzha'); return true; }catch(_){ return false; }
    },
    info: function(){
      var nm = '';
      try{ nm = (typeof _playerName !== 'undefined' && _playerName) || ''; }catch(_){}
      return { gm: W._mzIsGM(), open: W._muzhaOpen === true, trial: W._mzTrialOnly(), login: !!W._gUserId, seeds: W._mzSeedCounts(), name: nm, uid: W._gUserId || '', dream: (function(){ try{ return backpackGet('mz_seed_0') || 0; }catch(_){ return 0; } })() };
    },
    // 玩家擁有的英雄(主遊戲名稱陣列);迷宮編組只讓選「已擁有＋已做進迷宮」的英雄。讀不到回 [](不放行,不回 null 免得變成全部可選)
    heroes: function(){
      try{ var a = (typeof advGetUnlockedHeroes === 'function') ? advGetUnlockedHeroes() : []; return Array.isArray(a) ? a.slice() : []; }
      catch(_){ return []; }
    },
    // ★ v5.605.0 迷宮編組頁用玩家冒險模式目前的皮膚(HERO_IMGS 是 const,iframe 讀不到 → 由這裡轉交;回傳完整網址,讀不到回 '')
    heroImg: function(name){
      try{ var u = (typeof HERO_IMGS !== 'undefined' && HERO_IMGS && HERO_IMGS[name]) || ''; return u ? new URL(u, location.href).href : ''; }
      catch(_){ return ''; }
    },
    // ★ v5.748.0(老師 12-12「爆發技能語音也用在迷宮中」)爆發語音＋台詞:讀主遊戲 burst_voice_db.js 的同一份資料表;
    //   主遊戲「🗣️ 語音開關」關掉(_lxpsVoiceOff)或緊急關閉(_LXPS_BV_VOICE_OFF)⇒ 回 null = 語音和字幕一起不出。回 {url,ja,zh}
    voice: function(name){
      try{
        if(W._lxpsVoiceOff || W._LXPS_BV_VOICE_OFF) return null;
        var d = W._BURST_VOICE_DB && W._BURST_VOICE_DB[name], b = d && d.burst;
        /* ★ v5.775.0 依目前造型挑語音(老師 12-12「迷宮也分」:玉藻前原版男聲／LV20 造型女聲)：用主遊戲同一套 _bvUrlFor → _lxpsBvVoice.find;查不到照舊用 burst */
        try{ var u = (typeof W._bvUrlFor === 'function') ? W._bvUrlFor(name) : null, f = (u && W._lxpsBvVoice && W._lxpsBvVoice.find) ? W._lxpsBvVoice.find(u) : null; if(f && f.file) b = f; }catch(_e){}
        if(!b || !b.file) return null;
        return { url: new URL(b.file, location.href).href, ja: b.ja || '', zh: b.zh || '' };
      }catch(_){ return null; }
    },
    // ★ v5.605.0 爆發特寫用的非 Q 版圖:目前皮膚不是 Q 版就用皮膚圖,是 Q 版就用 LV20/LV10 非 Q 版原圖(_scCardOf)
    burstPic: function(name){
      try{
        var cur = (typeof HERO_IMGS !== 'undefined' && HERO_IMGS && HERO_IMGS[name]) || '';
        var bn = cur ? decodeURIComponent(String(cur).split('?')[0].split('/').pop()) : '';
        if(bn && !/Q|縮圖/.test(bn)) return new URL(cur, location.href).href;
        var c = (typeof W._scCardOf === 'function') ? W._scCardOf(name) : '';
        return c ? new URL(c, location.href).href : '';
      }catch(_){ return ''; }
    },
    // ★ v5.617.0 爆發三角特寫:主遊戲去背立繪＋臉部量測(hc 頭中心高度比、fh 整顆頭高比、x0/x1 腰上寬度範圍)
    facePic: function(name){
      try{
        var p = (typeof W._scPicOf === 'function') ? W._scPicOf(name) : null;
        if(!p || p.miss || !p.cut || !p.src || !p.fh) return null;
        return { src: new URL(p.src, location.href).href, hc: p.hc, fh: p.fh, x0: p.x0, x1: p.x1 };
      }catch(_){ return null; }
    },
    heroPos: function(name){
      try{ return (typeof getHeroThumbObjPos === 'function') ? (getHeroThumbObjPos(name) || '') : ''; }catch(_){ return ''; }
    },
    // ★ v5.605.0 新手教學完成:給一顆永久的「幻境種子」(只給一次,已有就不再給)
    tutDone: function(){
      if(W._mzTrialOnly()) return true;   // ★ 12-09 試玩體驗版：不發任何獎勵
      try{
        if((backpackGet('mz_seed_0') || 0) < 1){ backpackAdd('mz_seed_0', 1, '幻境迷宮新手教學完成'); if(typeof W.gameCloudSave === 'function') W.gameCloudSave(); }
        return true;
      }catch(_){ return false; }
    },
    useSeed: function(star){
      if(W._mzTrialOnly()) return false;   // ★ 12-09 試玩體驗版：不發任何獎勵
      star = Math.round(Number(star));
      if(!(star >= 1 && star <= 3)) return false;
      try{
        if((backpackGet('mz_seed_' + star) || 0) < 1) return false;
        backpackRemove('mz_seed_' + star, 1, '幻境迷宮種下');
        if(typeof W.gameCloudSave === 'function') W.gameCloudSave();
        return true;
      }catch(_){ return false; }
    },
    // ★ 12-08 每日委託：遊戲日(和主遊戲同一天的算法)；領獎走雲端每日記號 _fbClaimDaily(換裝置、重整都不會重複)
    day: function(){ try{ return W._mzDayKey(); }catch(_){ return ''; } },
    dailyClaim: async function(){
      if(W._mzTrialOnly()) return { error:true, trial:true };   // ★ 12-09 試玩體驗版：不發任何獎勵
      try{
        if(!W._gUserId || typeof W._fbClaimDaily !== 'function') return { error:true };
        var c = await W._fbClaimDaily('mzDaily', W._mzDayKey());
        if(c && c.already) return { already:true };
        if(!(c && c.ok)) return { error:true };
        // ★ v5.852.0 老師 12-19「完成每日委託要大量獎勵：知識幣 15000＋豪華典藏經驗書×3＋洗鍊劑/研磨劑各1」(原 知識幣 50＋技能升級書 1)
        addKnowledgeCoins(15000, '幻境迷宮每日委託');
        backpackAdd('hero_exp_book_premium', 3, '幻境迷宮每日委託');
        backpackAdd('gear_reroll_agent', 1, '幻境迷宮每日委託');
        backpackAdd('gear_grind_agent', 1, '幻境迷宮每日委託');
        try{ if(typeof W._logActivity === 'function') W._logActivity('muzha', { daily: W._mzDayKey(), kc: 15000, premium: 3, reroll: 1, grind: 1 }); }catch(_){}
        if(typeof W.gameCloudSave === 'function') W.gameCloudSave();
        try{ _syncCoinsDisplay(); }catch(_){}
        return { ok:true };
      }catch(e){ console.warn('[幻境迷宮] 每日委託領取失敗', e); return { error:true }; }
    },
    gearRoll: function(runId, tier){
      if(W._mzTrialOnly()) return null;   // ★ 12-09 試玩體驗版：不發任何獎勵
      try{
        if(typeof GEAR_DB === 'undefined' || typeof _gearRollAffixes !== 'function') return null;
        if(typeof W._gearAcqEnabled === 'function' && !W._gearAcqEnabled()) return null;
        var R = _mzRunGet(runId); if(!R || R.paid) return null;
        R.gears = R.gears || {}; if(Object.keys(R.gears).length >= MZ_GEAR_MAX) return null;
        var w = MZ_GEAR_W[tier] || MZ_GEAR_W.wood;
        var id = _gearRandomItemIdByRarity(_gearRollRarityW(w), null, null); if(!id || !GEAR_DB[id]) return null;
        var G = { itemId: id, affixes: _gearRollAffixes(id), tier: (MZ_GEAR_W[tier] ? tier : 'wood') };
        var gid = 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        R.gears[gid] = G;
        try{ var all = _loadRuns(); if(all[runId]){ all[runId].gears = R.gears; _storeRuns(all); } }catch(_){}
        return _mzGearPub(gid, G);
      }catch(e){ console.warn('[幻境迷宮] 抽裝備失敗', e); return null; }
    },
    startRun: async function(){
      if(W._mzTrialOnly()) return { error:true, trial:true };   // ★ 12-09 試玩體驗版：不發任何獎勵
      var id = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      var n = await _claimSlot('mzRun', W._mzDayKey(), 3, 3);
      _runs[id] = { full: n > 0, paid: false, t: Date.now() };
      _saveRun(id, _runs[id]);
      try{ if(typeof W._fbClaimEvent === 'function') await W._fbClaimEvent('mzRunId', id + '_' + (n > 0 ? 'F' : 'H'), 3); }catch(_){}
      return { runId: id, full: n > 0, n: n, offline: n < 0 };
    },
    gainSeed: async function(src, mx){ return await W._mzGrantDropSeed('迷宮-' + (src || ''), mx); },   // ★ v5.719.0 mx=最高星級(迷宮動腦來源 3、其他 2)
    // ★ v5.700.0 幻境等級(老師 12-10「C＋等級共用」):體驗版和正式版共用同一份,體驗版最高 20 級、正式 50 級。
    //   lvCap():這個玩家現在的等級上限;lvGet():雲端累計經驗 {英雄名:經驗};lvAdd(編號,{英雄名:經驗}):只增不減入帳
    lvCap: function(){ return W._mzTrialOnly() ? 20 : 99; },
    // ★ 12-12 幻境能力重置藥水:potGet() 背包有幾瓶;potUse(英雄名) 扣 1 瓶並等雲端存好 ⇒ {ok,left}。
    //   先扣再存:存檔沒確認成功就把藥水加回去並回 ok:false(迷宮不會重置),所以不會「沒扣到卻重置」;一次只處理一筆。
    potGet: function(){ try{ if(W._mzTrialOnly() || !W._gUserId) return 0; return backpackGet('mz_reset_potion') || 0; }catch(_){ return 0; } },
    potUse: async function(name){
      try{
        if(W._mzTrialOnly() || !W._gUserId || W._mzPotBusy) return { ok:false };
        if(W._progressLoaded === false) return { ok:false };
        if((backpackGet('mz_reset_potion') || 0) < 1) return { ok:false, reason:'none' };
        W._mzPotBusy = 1;
        var got = backpackRemove('mz_reset_potion', 1, '幻境能力重置-' + String(name || '').slice(0, 30));
        if(!(got >= 1)){ W._mzPotBusy = 0; return { ok:false }; }
        var saved = false;
        try{ saved = (typeof W._lxpsSaveNow === 'function') ? await W._lxpsSaveNow(12000) : (await W.gameCloudSave(), true); }catch(_s){ saved = false; }
        if(!saved){ try{ backpackAdd('mz_reset_potion', 1, '幻境能力重置失敗退回'); }catch(_r){} W._mzPotBusy = 0; return { ok:false, reason:'save' }; }
        W._mzPotBusy = 0;
        return { ok:true, left: backpackGet('mz_reset_potion') || 0 };
      }catch(_){ W._mzPotBusy = 0; return { ok:false }; }
    },   // ★ 12-12 老師：幻境最高 99 級
    lvGet: async function(){
      try{ if(!W._gUserId || !W._quizAcc || typeof W._quizAcc.mzLvRead !== 'function') return null; var r = await W._quizAcc.mzLvRead(); return r ? r.xp : null; }
      catch(_){ return null; }
    },
    // ★ v5.710.0 幻境素質點數分配(每升 1 級 1 點):ptsGet() ⇒ {p:{英雄名:{hp,atk,sp,spd}}, at} 或 null;ptsSet(p, at) 存雲端
    ptsGet: async function(){
      try{ if(!W._gUserId || !W._quizAcc || typeof W._quizAcc.mzLvRead !== 'function') return null; var r = await W._quizAcc.mzLvRead(); return (r && r.pts) ? { p: r.pts, at: r.ptsAt || 0 } : null; }
      catch(_){ return null; }
    },
    ptsSet: async function(p, at){
      try{ if(!W._gUserId || !W._quizAcc || typeof W._quizAcc.mzPtsSet !== 'function') return { ok:false }; return await W._quizAcc.mzPtsSet(p, at); }
      catch(_){ return { ok:false }; }
    },
    lvAdd: async function(id, gains){
      try{
        if(!W._gUserId || !W._quizAcc || typeof W._quizAcc.mzLvAdd !== 'function') return { ok:false };
        var cap = W._mzTrialOnly() ? 20 : 99, capXp = 10 * cap * (cap - 1);   // 累計經驗上限 = 升到上限等級需要的量
        return await W._quizAcc.mzLvAdd(id, gains, capXp);
      }catch(_){ return { ok:false }; }
    },
    // F:{kc,exp,book,forge,fruit,treasure,mimic} 已含年輪倍率;half:倒下保留一半
    finish: async function(runId, F, half, gid){
      if(W._mzTrialOnly()) return { error:true, reason:'trial' };   // ★ 12-09 試玩體驗版：不發任何獎勵
      var R = _runs[runId];
      if(!R){
        // ★ v5.605.0 斷線/重新整理後續玩：從這台裝置找回開局號碼，並向雲端確認它真的開過局(新登記成功＝沒開過＝不認)
        var Rs = _loadRuns()[runId];
        if(!Rs || Rs.paid) return { error:true, reason:'run' };
        var vf = (typeof W._fbClaimEvent === 'function') ? await W._fbClaimEvent('mzRunId', runId + '_' + (Rs.full ? 'F' : 'H'), 3) : { error:true };
        if(!vf || vf.error || vf.ok) return { error:true, reason:'run' };
        R = _runs[runId] = { full: !!Rs.full, paid: false, t: Number(Rs.t) || Date.now(), gears: Rs.gears || {}, fromStore: true };
      }
      if(R.paid) return { error:true, reason:'run' };
      if(Date.now() - R.t < 120000) return { error:true, reason:'short' };   // 一局至少 2 分鐘才入帳(防直接呼叫刷獎勵)
      R.paid = true;
      try{ var all = _loadRuns(); if(all[runId]){ all[runId].paid = true; _storeRuns(all); } }catch(_){}
      var c = await (typeof W._fbClaimEvent === 'function' ? W._fbClaimEvent('mzPay', runId, 7) : Promise.resolve({ error:true }));
      if(c && c.already) return { error:true, reason:'run' };   // ★ 12-08 獎-4：雲端說這局已領過 ⇒ 直接顯示「這局已經領過了」，不再叫學生截圖重試
      if(!(c && c.ok)){
        // ★ v5.605.0 主管檢查:雲端領取失敗(不是已領過)→ 退回未領,學生可以再按一次重試(_fbClaimEvent 以 runId 去重,重試安全)
        if(!c || c.error){ R.paid = false; try{ var al = _loadRuns(); if(al[runId]){ al[runId].paid = false; _storeRuns(al); } }catch(_){} }
        return { error:true, reason:'claim' };
      }
      var m = (R.full ? 1 : 0.5) * (half ? 0.5 : 1);
      function cap(v, mx){ v = Math.floor(Number(v) || 0); return Math.max(0, Math.min(mx, v)); }
      F = F || {};
      // ★ 12-08 獎-3：有拿到的道具打折後至少 1 個(四捨五入)，不會 1 個打折變 0；二星 ×1.5 也會進位
      function q(v){ v = Number(v) || 0; return v > 0 ? Math.max(1, Math.round(v * m)) : 0; }
      var kc = cap(Math.round((Number(F.kc) || 0) * m), 60000) + cap(q(F.treasure), 20) * 20 + cap(F.mimic, 10) * 30;
      var exp = cap(q(F.exp), 20), book = cap(q(F.book), 10), forge = cap(q(F.forge), 6), fruit = cap(q(F.fruit), 1);
      var out = [];
      try{
        if(kc > 0){ addKnowledgeCoins(kc, '幻境迷宮'); out.push({ icon:'🪙', name:'知識幣', n:kc }); }
        if(exp > 0){ backpackAdd('hero_exp_book', exp, '幻境迷宮'); out.push({ icon:'📗', name:'英雄經驗值之書', n:exp }); }
        if(book > 0){ backpackAdd('skill_upgrade_book', book, '幻境迷宮'); out.push({ icon:'📖', name:'技能升級書', n:book }); }
        for(var i = 0; i < forge; i++){
          var g = Math.random() < 0.5 ? ['gear_grind_agent','🧪','裝備研磨劑'] : ['gear_reroll_agent','🎲','裝備洗鍊劑'];
          backpackAdd(g[0], 1, '幻境迷宮'); out.push({ icon:g[1], name:g[2], n:1 });
        }
        if(fruit > 0){ backpackAdd('burst_upgrade_fruit', fruit, '幻境迷宮'); out.push({ icon:'🍑', name:'超越極限果實', n:fruit }); }
        // ★ 12-08 帶回 1 件裝備：只認這局登記過的；稀有度必須是那種寶箱抽得到的；重整後從本機找回的，詞條重抽(本機資料不可信)
        var gearNote = '';
        if(gid && R.gears && R.gears[gid] && typeof GEAR_DB !== 'undefined'){
          var G = R.gears[gid], gd = GEAR_DB[G.itemId], gw = MZ_GEAR_W[G.tier];
          if(gd && gw && gw[gd.r]){
            var af = R.fromStore ? _gearRollAffixes(G.itemId) : (G.affixes || []);
            var gu = _gearGrant(G.itemId, 'muzha', { noSave: true });
            if(gu){
              try{ W._gearData.instances[gu].affixes = af.map(function(a){ var o = { id: a.id }; if(typeof a.v === 'number') o.v = a.v; return o; }); }catch(_){}
              out.push({ icon: gd.icon || '🛡', name: ((GEAR_RARITY[gd.r] || {}).name || '') + '裝備・' + gd.n, n: 1, gear: 1 });
            } else gearNote = 'full';
          }
        }
        try{ var a2 = _loadRuns(); if(a2[runId]){ a2[runId] = { full: !!a2[runId].full, t: a2[runId].t, paid: true }; _storeRuns(a2); } }catch(_){}   // ★ v5.716.0 老師 12-11：結算後只留發獎記號備查，其餘(裝備清單)刪掉
        try{ if(typeof W._logActivity === 'function') W._logActivity('muzha', { run: runId, full: R.full, half: !!half, kc: kc, exp: exp, book: book, forge: forge, fruit: fruit, gear: (gid && R.gears && R.gears[gid]) ? R.gears[gid].itemId : '' }); }catch(_){}
        if(typeof W.gameCloudSave === 'function') W.gameCloudSave();
        try{ _syncCoinsDisplay(); }catch(_){}
      }catch(e){ console.warn('[幻境迷宮] 入帳失敗', e); }
      return { ok:true, full: R.full, items: out, gearNote: (typeof gearNote !== 'undefined' ? gearNote : '') };
    },
    // ★ v5.872.0 迷宮花主遊戲知識幣(說明在上面 _kcSpend)。kcGet：現在有多少(還不能用時回 null)。
    kcGet: function(){ try{ if(!_kcOk()) return null; return Math.max(0, Math.floor(Number(_knowledgeCoins) || 0)); }catch(_){ return null; } },
    kcSpend: function(n, why, id, kind){ return _kcSpend(n, why, id, kind); },
    kcSpendCap: function(kind){ return _kcSpendCap(kind); },   // ★ v5.938.0 這個種類一筆最多可以扣多少(迷宮用來決定一次最多買幾個)
    kcGiveOpen: true,   // ★ v5.873.0 開放入帳(說明在上面 _kcGive)
    kcRoom: function(){ try{ return _kcOk() ? _kcRoom() : null; }catch(_){ return null; } },
    kcGive: function(id, n, why, kind){ return _kcGive(id, n, why, kind); },
    // ★ v5.874.0 【幻境】研磨劑／洗鍊劑 轉成主遊戲用的(說明在上面 _fgGive)
    fgOpen: true,
    fgInfo: function(){ try{ return _fgInfo(); }catch(_){ return null; } },
    fgGive: function(id, g, r, x){ return _fgGive(id, g, r, x); },
    // ★ 12-09 老師：迷宮右上角「🐞 錯誤回報」→ 走主程式的錯誤回報(GM 後台錯誤回報區看得到)。回傳 Promise<bool>
    bugReport: function(text, ctx){
      if(typeof W._fbSubmitBugReport !== 'function') return Promise.resolve(false);
      var t = String(text || '').slice(0, 500);
      return W._fbSubmitBugReport({ content: '## 🌳 幻境迷宮錯誤回報' + (W._mzTrialOnly() ? '(試玩體驗版)' : '') + '\n\n' + t + '\n\n## 🌳 迷宮裡的狀況\n' + String(ctx || '').slice(0, 1500), page: 'muzha', categories: ['other'] })
        .then(function(){ return true; }, function(){ return false; });
    },
    close: function(){ W._mzClose(); }
  };

  // ── 開啟/關閉迷宮畫面 ──
  W._mzOpen = function(which){
    try{
      // ★ 老師 12-14：「點進主遊戲的幻境迷宮是直接開啟試玩版的茶館。原本就還沒開放沒有存檔問題。」
      //   老師 12-14 再補：「正式版主遊戲點了迷宮關卡也是先進迷宮專門的首頁。」→ 開的是 muzha-test 首頁，不直接跳進茶館。
      //   體驗版入口開著(預設)時，所有人(含 GM)點入口都直接開試玩版；GM 在後台把體驗版入口關掉，才回到原本的迷宮(舊 muzha/ 檔案保留不刪)。
      if(which !== 'official' && W._mzTestOn()){ W._mzTestOpen(); return; }
      if(which === 'official' && !W._mzHasOfficial()) return;
      if(!W._mzCanEnter()){ _showInGameToast('🌲 幻境迷宮還在準備中,敬請期待!', '#ffaa44', 3000); return; }
      if(!W._gUserId && !W._mzIsGM()){ _showInGameToast('請先登入再進入幻境迷宮', '#ffaa44', 3000); return; }
      if(document.getElementById('mz-overlay')) return;
      // ★ 12-09 試玩體驗版：進去前先告訴學生「拿到的獎勵都不會發放」，按「我知道了」才進入
      if(W._mzTrialOnly() && !W._mzTrialOk){
        var msg = '🧪 幻境迷宮【試玩體驗版】\n\n這是先給大家體驗的版本，在迷宮裡拿到的任何獎勵（知識幣、經驗書、技能書、裝備、秘林種子、每日委託…）都「不會」發放到你的帳號喔！\n\n只是先玩玩看、熟悉操作。準備好了就出發吧！';
        var go = function(ok){ if(!ok) return; W._mzTrialOk = true; W._mzOpen('official'); setTimeout(function(){ W._mzTrialOk = false; }, 1500); };
        try{ if(typeof W._lxpsConfirm === 'function'){ W._lxpsConfirm(msg).then(go); return; } }catch(_){}
        go(W.confirm(msg)); return;
      }
      try{ if(typeof playSfx === 'function') playSfx('sfx-sel', 0.6); }catch(_){}
      try{ if(typeof bgmStop === 'function') bgmStop(); }catch(_){}
      var ov = document.createElement('div');
      ov.id = 'mz-overlay';
      ov.style.cssText = 'position:fixed;inset:0;z-index:30000;background:#0d1a12;';
      var fr = document.createElement('iframe');
      fr.id = 'mz-frame';
      fr.setAttribute('allow', 'autoplay; fullscreen');
      fr.style.cssText = 'border:0;width:100%;height:100%;display:block;';
      fr.src = 'muzha/index.html?v=' + MZ_VER;
      ov.appendChild(fr);
      document.body.appendChild(ov);
      try{ fr.focus(); }catch(_){}
    }catch(e){ console.warn('[幻境迷宮] 開啟失敗', e); }
  };
  W._mzClose = function(){
    try{ var ov = document.getElementById('mz-overlay'); if(ov) ov.remove(); }catch(_){}
    try{ _syncCoinsDisplay(); }catch(_){}
    try{ if(W._advB && typeof W._advB.bgm === 'function' && W._advB.sel){ var _ao = document.getElementById('adventure-overlay'); if(_ao && _ao.style.display !== 'none') W._advB.bgm(); } }catch(_){}   // ★ v5.670.0 離開迷宮回冒險首頁 ⇒ 接回選取卡牌的 BGM
    try{ var _ac = W._mzAfterClose; W._mzAfterClose = null; if(typeof _ac === 'function') _ac(); }catch(_){}   // ★ v5.617.0 主線第八章:迷宮關掉後續播劇情
  };
})();
// ★★★ v5.594.0 幻境迷宮 END ★★★
;(window._LXPS_MOD_OK || (window._LXPS_MOD_OK = {}))['muzha_bridge.js'] = 1;
