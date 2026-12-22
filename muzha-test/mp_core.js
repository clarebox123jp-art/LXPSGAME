/* 迷宮試玩版・連線核心（A-小：登入、GM 判斷、連線設定）
   ● 這個檔案只有「需要連線／登入的頁面」才載入（目前只有 gm.html）。單人試玩（index.html、game.html）不載入它，維持免登入。
   ● 永遠不定義 window._mzBridge；不讀寫 Firestore；不碰 players（學生正式存檔）；不搶登入權（不會把任何人踢下線）。
   ● 試玩版自己開一個獨立命名的 Firebase 連線 mzTest：登入狀態跟主遊戲分開存放，在這裡登入／登出不影響主遊戲分頁。
   ● 所有資料只放即時資料庫的 mz 開頭區塊（mzCfg、mzAdmins、mzCfgLog、mzCodes、mzRooms、mzLogs）。
   ● GM 名單不寫在檔案裡：規則用 mzAdmins/{帳號編號} 判斷，只能從 Firebase 後台加。這個檔案裡沒有任何信箱。
   ● LIVE=false 時，正式網站上完全不會載入 Firebase、不會連線（等老師發布規則、說可以開才改 true）。
     本機開發（127.0.0.1／localhost）一律連本機的假資料庫 /__db，不碰正式雲端。 */
(function(){
'use strict';
var LIVE=true;   /* 連線總開關：true＝正式網站會連即時資料庫(只在按了「跟朋友連線」或開 GM 視窗時才載入)；要整個關掉改回 false */
var DB_URL='https://lxpsgame-default-rtdb.asia-southeast1.firebasedatabase.app';
var FB_VER='10.12.0',APP='mzTest';
/* 跟主遊戲同一個 Firebase 專案（網頁設定值本來就是公開的，主遊戲 game_cloud.js 也有同一份） */
var FB_CFG={apiKey:'AIzaSyDTsWozvDMoJyDhPmiYi1QZ31rlyy7fxZc',authDomain:'lxpsgame.firebaseapp.com',projectId:'lxpsgame',storageBucket:'lxpsgame.firebasestorage.app',messagingSenderId:'887017862215',appId:'1:887017862215:web:7f6248ec2e5684cf63ed62',databaseURL:DB_URL};

/* 連線設定：每一項的預設值與允許範圍（雲端規則也擋同樣的範圍；讀不到雲端時用這裡的預設值） */
var NET=[
 {k:'pause',n:'暫停開新房（總開關）',t:'b',def:false,tip:'打開＝不能再開新房；已經在玩的不受影響'},
 {k:'maxRooms',n:'最多同時幾間房',t:'i',def:10,min:0,max:20,u:'間'},
 {k:'perRoom',n:'每間房人數上限',t:'i',def:4,min:2,max:4,u:'人'},
 {k:'maxMin',n:'每間最長',t:'i',def:40,min:10,max:90,u:'分鐘'},
 {k:'idleMin',n:'沒人操作自動關',t:'i',def:5,min:1,max:15,u:'分鐘'},
 {k:'hz',n:'每秒同步次數',t:'i',def:8,min:5,max:15,u:'次',tip:'越高越順、流量越多；建議 8'},
 {k:'bagLockSec',n:'背包鎖多久沒操作自動放開',t:'i',def:30,min:10,max:120,u:'秒'},
 {k:'needLogin',n:'只准登入的人開房和加入',t:'b',def:false,tip:'關＝朋友不用登入，輸入房號就能加入'}
];
function netDefaults(){var o={};NET.forEach(function(f){o[f.k]=f.def});return o}
function netClean(src){var o=netDefaults();src=src||{};NET.forEach(function(f){var v=src[f.k];
  if(f.t==='b'){if(typeof v==='boolean')o[f.k]=v}
  else if(typeof v==='number'&&isFinite(v)&&v%1===0&&v>=f.min&&v<=f.max)o[f.k]=v});return o}

var host=location.hostname,isLocal=(host==='127.0.0.1'||host==='localhost'||host==='[::1]');
var mode=isLocal?'dev':(LIVE?'live':'off');
var user=null,authCbs=[],be=null;
/* ★ 連線修正：這台裝置跟雲端的連線通不通(Firebase 內建的 .info/connected)。mp.js 用它顯示「你的網路斷了」，不要誤說成隊友斷線 */
var connCbs=[],connV=null;
function connSet(v){v=!!v;if(v===connV)return;connV=v;connCbs.slice().forEach(function(f){try{f(v)}catch(e){}})}
/* ★ 老師 12-23「達到上限就顯示 伺服器擁擠，請稍後再試」：即時資料庫同時連線數滿了，新的連線會一直連不上。
   判斷方式：這台裝置有網路、資料庫的網址也碰得到，可是「正在等雲端資料」的狀態下連續 12 秒連不上 ⇒ 當成伺服器擁擠，畫面上方顯示提示；連上就自動收掉。
   (沒在等任何雲端資料時不算：那時候本來就可能沒有連線。) */
var crowdV=false,crowdCbs=[],crowdEl=null;
function crowdSet(v){v=!!v;if(v===crowdV)return;crowdV=v;
  try{if(v){if(!crowdEl){crowdEl=document.createElement('div');crowdEl.id='mzCrowd';crowdEl.setAttribute('role','status');crowdEl.textContent='🚦 伺服器擁擠，請稍後再試';
        crowdEl.style.cssText='position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:2147483000;padding:8px 18px;border-radius:14px;border:2px solid #ffd27a;background:rgba(60,24,8,.94);color:#fff3d0;font:800 17px/1.4 system-ui,"Microsoft JhengHei",sans-serif;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.35)'}
      (document.body||document.documentElement).appendChild(crowdEl);crowdEl.style.display='block'}else if(crowdEl)crowdEl.style.display='none'}catch(e){}
  crowdCbs.slice().forEach(function(f){try{f(v)}catch(e){}});try{dispatchEvent(new Event('mzcrowd'))}catch(e){}}
function crowdWatch(needFn,probe){var downAt=0,probeAt=0,busy=false;
  setInterval(function(){var now=Date.now();
    if(connV===true||(typeof navigator!=='undefined'&&navigator.onLine===false)||document.hidden||!needFn()){downAt=0;if(connV===true||navigator.onLine===false)crowdSet(false);return}
    if(!downAt)downAt=now;if(now-downAt<12000||busy||now-probeAt<15000)return;
    busy=true;probeAt=now;probe().then(function(ok){busy=false;if(connV===true)return;crowdSet(!!ok)},function(){busy=false;crowdSet(false)})},3000)}
function fire(){authCbs.slice().forEach(function(f){try{f(user)}catch(e){}})}

/* ---------- 本機假資料庫（開發用） ---------- */
function devBackend(){
  var KEY='mzdev_user';var es=null,esReady=null,cid='',subs={},sidN=0;
  try{var s=sessionStorage.getItem(KEY);if(s)user=JSON.parse(s)}catch(e){}
  function call(b){b.auth=user?{uid:user.uid,provider:user.anon?'anonymous':'google'}:null;
    return fetch('/__db',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()})}
  return {
    ready:Promise.resolve(),
    signIn:function(kind,devUid){var uid=devUid||(kind==='anon'?'anon_':'user_')+Math.random().toString(36).slice(2,8);
      user={uid:uid,anon:kind==='anon'};try{sessionStorage.setItem(KEY,JSON.stringify(user))}catch(e){}fire();return Promise.resolve(user)},
    signOut:function(){user=null;try{sessionStorage.removeItem(KEY)}catch(e){}fire();return Promise.resolve()},
    get:function(p){return call({op:'get',path:p}).then(function(r){if(!r.ok)throw new Error(r.err);return r.val})},
    update:function(u){return call({op:'write',updates:u}).then(function(r){if(!r.ok)throw new Error(r.err)})},
    /* 一個分頁只開一條監聽連線，所有訂閱共用(瀏覽器對同一個網站最多只給 6 條連線) */
    now:function(){return Date.now()},
    onDisc:function(){},   /* 本機假資料庫沒有「斷線時自動清掉」；上線狀態靠時間判斷 */
    on:function(p,cb,onErr){if(!es){cid=Math.random().toString(36).slice(2);es=new EventSource('/__db/stream?cid='+cid);
        esReady=new Promise(function(r){es.onopen=function(){connSet(true);r()}});es.onerror=function(){connSet(false)};es.onmessage=function(e){var m=JSON.parse(e.data),s=subs[m.sid];if(!s)return;if(m.denied){if(s.onErr)s.onErr(new Error('PERMISSION_DENIED'))}else s.cb(m.val)}}
      var sid='s'+(++sidN);subs[sid]={cb:cb,onErr:onErr};esReady.then(function(){if(subs[sid])call({op:'sub',cid:cid,sid:sid,path:p})});
      return function(){delete subs[sid];call({op:'unsub',cid:cid,sid:sid})}},
    TS:{'.sv':'timestamp'}
  };
}
/* ---------- 正式：Firebase 即時資料庫（LIVE=true 才會走到；規則發布前不啟用，尚未對正式資料庫測過） ----------
   ● 只用「即時資料庫」和「登入」兩個模組，沒有載入 Firestore，所以碰不到 players 和任何主遊戲資料。
   ● 用另一個名字(mzTest)開連線：登入狀態存在瀏覽器的另一格，跟主遊戲的登入互不影響(這裡登入/登出都不會動到主遊戲)。
   ● 讀寫的路徑全部是 mz 開頭(mzCfg、mzCodes、mzRooms…)，其他路徑雲端規則一律擋。 */
function liveBackend(){
  var M={},auth,db,off=0,subs=0,pend=0;
  function track(p){pend++;var d=function(){pend=Math.max(0,pend-1)};p.then(d,d);return p}
  var base='https://www.gstatic.com/firebasejs/'+FB_VER+'/';
  var ready=Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-database.js')]).then(function(m){
    M.app=m[0];M.auth=m[1];M.db=m[2];
    var app;try{app=M.app.getApp(APP)}catch(e){app=M.app.initializeApp(FB_CFG,APP)}
    auth=M.auth.getAuth(app);db=M.db.getDatabase(app,DB_URL);
    /* 這台裝置的時鐘跟雲端差多少（.info 是資料庫內建的，不受規則限制）：開房寫到期時間要用雲端的時間，不然裝置時鐘不準會被規則擋 */
    try{M.db.onValue(M.db.ref(db,'.info/serverTimeOffset'),function(s){off=+s.val()||0})}catch(e){}
    try{M.db.onValue(M.db.ref(db,'.info/connected'),function(s){connSet(s.val()===true);if(s.val()===true)crowdSet(false)})}catch(e){}
    try{crowdWatch(function(){return subs>0||pend>0},function(){return fetch(DB_URL+'/.json?shallow=true',{mode:'no-cors',cache:'no-store'}).then(function(){return true})})}catch(e){}
    return new Promise(function(res){var first=true;M.auth.onAuthStateChanged(auth,function(u){user=u?{uid:u.uid,anon:!!u.isAnonymous}:null;fire();if(first){first=false;res()}})});
  });
  return {
    ready:ready,
    signIn:function(kind){return ready.then(function(){
      if(kind==='anon')return M.auth.signInAnonymously(auth);
      var p=new M.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return M.auth.signInWithPopup(auth,p)}).then(function(){return user})},
    signOut:function(){return ready.then(function(){return M.auth.signOut(auth)})},   /* 只登出 mzTest 這個連線，不影響主遊戲 */
    get:function(p){return track(ready.then(function(){return M.db.get(M.db.ref(db,p))}).then(function(s){return s.val()}))},
    update:function(u){return track(ready.then(function(){return M.db.update(M.db.ref(db),u)}))},
    on:function(p,cb,onErr){var un=null,dead=false;subs++;ready.then(function(){if(dead)return;un=M.db.onValue(M.db.ref(db,p),function(s){cb(s.val())},function(e){if(onErr)onErr(e)})});
      return function(){if(!dead){dead=true;subs=Math.max(0,subs-1)}if(un)un()}},
    /* ★ 老師 12-23「安全備份還原做成只有 GM 能用的入口」：另外開一條暫時的登入(mzGmChk，只放在記憶體、不留在這台裝置)，
       跳 Google 視窗讓 GM 老師登入→查 mzAdmins 裡有沒有這個帳號→馬上登出並關掉。玩家原本在這台的訪客身分(mzTest)完全不動。 */
    gmPrep:function(){return ready},
    gmCheck:function(){return ready.then(function(){
      var a2=M.app.initializeApp(FB_CFG,'mzGmChk'+Date.now().toString(36)),au=M.auth.initializeAuth(a2,{persistence:M.auth.inMemoryPersistence,popupRedirectResolver:M.auth.browserPopupRedirectResolver});
      var p=new M.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
      var end=function(){try{M.auth.signOut(au).catch(function(){})}catch(e){}setTimeout(function(){try{M.app.deleteApp(a2).catch(function(){})}catch(e){}},1500)};
      return M.auth.signInWithPopup(au,p).then(function(c){return M.db.get(M.db.ref(M.db.getDatabase(a2,DB_URL),'mzAdmins/'+c.user.uid))}).then(function(s){end();return s.val()===true},function(e){end();throw e})})},
    now:function(){return Date.now()+off},
    /* 斷線時雲端自動做的事(好友上線狀態用)：v 給 null＝刪掉 */
    onDisc:function(p,v){return ready.then(function(){var d=M.db.onDisconnect(M.db.ref(db,p));return v==null?d.remove():d.set(v)})},
    get TS(){return M.db?M.db.serverTimestamp():null},
    /* ★ T1218dw 老師 12-22「公開試玩版登入後改用帳號紀錄」：只給 mz_account.js 讀寫自己那一份 players/{uid}/saves/muzhaTrial(雲端規則只准本人) */
    firestore:function(){return ready.then(function(){return import(base+'firebase-firestore.js')}).then(function(f){var app=M.app.getApp(APP);return {F:f,db:f.getFirestore(app)}})}
  };
}
if(mode==='dev')be=devBackend();else if(mode==='live')be=liveBackend();

function need(){if(!be)throw new Error('連線功能還沒開放')}
window.MZNet={
  mode:mode,NET:NET,netDefaults:netDefaults,netClean:netClean,
  ready:function(){return be?be.ready:Promise.resolve()},
  user:function(){return user},
  onAuth:function(f){authCbs.push(f);return function(){authCbs=authCbs.filter(function(x){return x!==f})}},
  signIn:function(kind,devUid){need();return be.signIn(kind||'google',devUid)},
  signOut:function(){need();return be.signOut()},
  get:function(p){need();return be.get(p)},
  update:function(u){need();return be.update(u)},
  on:function(p,cb,onErr){need();return be.on(p,cb,onErr)},
  ts:function(){need();return be.TS},
  onDisc:function(p,v){need();return Promise.resolve(be.onDisc(p,v)).catch(function(){})},
  now:function(){return be&&be.now?be.now():Date.now()},
  onConn:function(f){connCbs.push(f);if(connV!==null){try{f(connV)}catch(e){}}return function(){connCbs=connCbs.filter(function(x){return x!==f})}},
  connected:function(){return connV},
  crowded:function(){return crowdV},onCrowd:function(f){crowdCbs.push(f);return function(){crowdCbs=crowdCbs.filter(function(x){return x!==f})}},
  /* GM 老師當場登入確認(不動這台原本的身分)。本機測試：sessionStorage mzdev_gmchk=1 當成 GM */
  gmPrep:function(){return be&&be.gmPrep?be.gmPrep():Promise.resolve()},
  gmCheck:function(){if(!be)return Promise.resolve(false);if(be.gmCheck)return be.gmCheck();var ok=false;try{ok=sessionStorage.getItem('mzdev_gmchk')==='1'}catch(e){}return Promise.resolve(ok)},
  firestore:function(){return be&&be.firestore?be.firestore():Promise.reject(new Error('nofs'))},   /* ★ T1218dw 帳號迷宮存檔 */   /* 雲端的現在時間(毫秒) */
  /* 我是不是 GM：只讀自己那一筆；真正的權限由雲端規則擋，這裡只決定要不要顯示 GM 畫面 */
  isGM:function(){if(!be||!user||user.anon)return Promise.resolve(false);return be.get('mzAdmins/'+user.uid).then(function(v){return v===true},function(){return false})},
  /* 讀連線設定：讀不到就用內建預設值 */
  netCfg:function(){if(!be)return Promise.resolve({cfg:netDefaults(),cloud:false,ver:0});
    return be.get('mzCfg').then(function(c){return {cfg:netClean(c&&c.net),cloud:!!(c&&c.net),ver:(c&&c.ver)||0,slots:(c&&c.slots)||null,why:c&&c.net?'':'nocfg'}},
      /* why：為什麼讀不到——denied＝雲端規則還沒開放；net＝連不上雲端 */
      function(e){var s=String((e&&(e.code||e.message))||e);return {cfg:netDefaults(),cloud:false,ver:0,why:/permission|denied/i.test(s)?'denied':'net',err:s}})},
  newId:function(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
};
})();
