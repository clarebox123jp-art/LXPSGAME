/* ★ 12-20 老師：每個玩家都由系統配一個 UID(好友碼)，可以加好友、邀請好友；存檔放雲端，換裝置用「好友碼＋搬家密碼」接回；之後轉正式版繼續用。
   ● 茶館「跟朋友連線」不再跳出茶館，改在茶館裡開大視窗：邀請好友過來／加入好友房間／好友列表(參照主遊戲)。
   ● 主遊戲登入的玩家：好友碼和搬家密碼跟著主帳號存(換平板自動接回)，主遊戲的好友直接出現在名單裡可以邀請。
   ● 雲端只用即時資料庫(mp_core.js 的 mzTest 連線)，路徑全部 mz 開頭：
       mzPid/{好友碼}={a:這台的雲端身分,t,s}  只有擁有者讀得到；換裝置要拿得出搬家密碼才能接走
       mzPidKey/{好友碼}=搬家密碼                誰都讀不到(只拿來比對)
       mzMe/{雲端身分}=好友碼                    我是哪個好友碼
       mzSave/{好友碼}={t,v}                      訪客存檔(只有擁有者讀寫)
       mzPres/{好友碼}={t,o,n,r}                  上線狀態(只有把我加為好友的人讀得到)
       mzFriend/{我}/{好友}=稱呼代號              好友名單
       mzFReq/{對方}/{我}={t,n}                   好友申請
       mzInv/{對方}/{我}={t,c,n}                  連線邀請(只能邀請把我加為好友的人)
       mzMain/{主遊戲帳號}=好友碼                 主遊戲好友找得到我
   ● 不放任何真實姓名、信箱；稱呼一律用代號(~xxxx，mz_name.js 解回文字)。 */
(function(){
'use strict';
if(window.MZSocial)return;
var MPF=/[?&]mp=1(&|$)/.test(location.search);
var ACC=null,FORMAL=false,MAINUID='',MAINW=null;
try{if(parent!==window){ACC=parent.MZTrialAccount||null;var b0=parent._mzBridge,i0=b0&&b0.info&&b0.info();if(i0&&i0.mzf&&!i0.trial){FORMAL=true;MAINUID=String(i0.uid||'')}
  if(ACC){try{MAINW=parent.parent;MAINUID=String(MAINW._gUserId||'')}catch(e){MAINW=null}}}}catch(e){}
var GUEST=!ACC&&!FORMAL;
var AL='23456789ABCDEFGHJKLMNPQRSTUVWXYZ',RE=/^[2-9A-HJ-NP-Z]{8}$/;
var ONLINE_MS=6*60000,BEAT_MS=120000,INV_TTL=180000,SAVE_MAX=400000;
var SKIP={mz_pid:1,mz_pidk:1,mz_cloudH:1,mz_cloudT:1,mzExitLog:1};

function rnd(n){var a=new Uint32Array(n);crypto.getRandomValues(a);var s='';for(var i=0;i<n;i++)s+=AL[a[i]%32];return s}
function fmt(p){return p?p.slice(0,4)+'-'+p.slice(4):''}
function norm(s){return String(s||'').toUpperCase().replace(/[－—–\s-]/g,'').replace(/[^0-9A-Z]/g,'')}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function lg(k){try{return localStorage.getItem(k)}catch(e){return null}}
function ls(k,v){try{if(v==null||v==='')localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}
function NM(){return window.__mzName}
function myCode(){try{var n=NM();return n?n.enc(n.get()||''):''}catch(e){return ''}}
function nameOf(c){try{var n=NM();var t=n&&c?n.dec(c):'';return t||'冒險者'}catch(e){return '冒險者'}}
function denied(e){return /permission|denied/i.test(String((e&&(e.code||e.message))||e))}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)+':'+s.length}
function ago(t){var s=Math.max(0,Math.floor((now()-t)/1000));if(s<60)return '剛剛';if(s<3600)return Math.floor(s/60)+' 分鐘前';if(s<86400)return Math.floor(s/3600)+' 小時前';return Math.floor(s/86400)+' 天前'}
function toast(m,ms){try{var A=window.__mzTeaApi;if(A&&A.toast){A.toast(m,ms||2200);return}}catch(e){}var d=document.createElement('div');d.className='mzSocToast';d.textContent=m;document.body.appendChild(d);setTimeout(function(){d.remove()},ms||2200)}

var N=null,me='',pid='',st='off',bootP=null,offs=[],presOffs={},emitT=0;
var friends={},reqs={},invs={},pres={},mainList=[],mainPid={},room='',lastSave=0,saveT=0,beatT=0,errMsg='';
function now(){return N&&N.now?N.now():Date.now()}

/* ---------- 連線核心：單人茶館才自己載入；連線模式(?mp=1)由 game.html 載入，這裡只等它 ---------- */
function loadCore(){
  if(window.MZNet)return Promise.resolve(window.MZNet);
  if(MPF)return new Promise(function(res,rej){var n=0,t=setInterval(function(){if(window.MZNet){clearInterval(t);res(window.MZNet)}else if(++n>150){clearInterval(t);rej(new Error('core'))}},200)});
  return new Promise(function(res,rej){var e=document.createElement('script');e.src='../muzha-test/mp_core.js?v='+encodeURIComponent(window.MZ_TEST_VER||'');
    e.onload=function(){window.MZNet?res(window.MZNet):rej(new Error('core'))};e.onerror=function(){rej(new Error('core'))};document.head.appendChild(e)})
}
function boot(){
  if(bootP)return bootP;st='boot';emit();
  bootP=loadCore().then(function(n){N=n;if(N.mode==='off')throw new Error('off');return N.ready()})
   .then(function(){return N.user()||N.signIn('anon')})
   .then(function(u){if(!u||!u.uid)throw new Error('auth');me=u.uid;return ensurePid()})
   .then(function(){st='on';errMsg='';listen();beat();if(GUEST)saveSoon(4000);if(MAINUID)mainLink();emit();return pid},
     function(e){st='err';bootP=null;var s=String((e&&(e.code||e.message))||e);
       errMsg=s==='off'?'連線功能還沒開放':denied(e)?'雲端還沒開放好友功能(老師還沒貼上新規則)':/operation-not-allowed|admin-restricted/i.test(s)?'雲端還沒開放訪客登入':'連不上雲端，請檢查網路';emit();throw e});
  return bootP
}
/* 好友碼：這台記得的好友碼還是我的就沿用；被別台用搬家密碼接走了就換新的(訪客的進度也一起清掉，避免同一份東西變兩份) */
function ensurePid(){
  var p=lg('mz_pid')||'',k=lg('mz_pidk')||'';
  if(!RE.test(p)||!RE.test(k))return fresh();
  return N.get('mzPid/'+p).then(function(v){return !!(v&&v.a===me)},function(){return false}).then(function(mine){
    if(mine){pid=p;return N.get('mzMe/'+me).then(function(v){if(v!==p){var u={};u['mzMe/'+me]=p;return N.update(u)}},function(){})}
    var u={};u['mzPid/'+p]={a:me,t:N.ts(),s:k};u['mzMe/'+me]=p;
    return N.update(u).then(function(){pid=p},function(e){if(!denied(e))throw e;return lost()})})
}
function fresh(){var p=rnd(8),k=rnd(8),u={};u['mzPid/'+p]={a:me,t:N.ts(),s:k};u['mzPidKey/'+p]=k;u['mzMe/'+me]=p;
  return N.update(u).then(function(){ls('mz_pid',p);ls('mz_pidk',k);pid=p})}
function lost(){
  ls('mz_pid','');ls('mz_pidk','');
  if(GUEST){wipeLocal();setTimeout(function(){toast('你的冒險進度已經搬到另一台裝置了，這台裝置從新的冒險者開始。',6000)},800)}
  return fresh().then(function(){if(GUEST)setTimeout(function(){location.reload()},2500)})
}
function wipeLocal(){var ks=[];try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf('mzT_')===0&&k!=='mzT_mzPrefs')ks.push(k.slice(4))}}catch(e){}ks.forEach(function(k){ls(k,'')})}

/* ---------- 訪客存檔放雲端(老師 12-20 選甲)：內容沒變就不寫；離開茶館、切到別的畫面、每 3 分鐘檢查一次 ---------- */
function snap(){var o={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(!k||k.indexOf('mzT_')!==0)continue;var n=k.slice(4);if(SKIP[n])continue;var v=window.__mzRaw?window.__mzRaw(k):null;if(v!=null)o[n]=v}}catch(e){}return JSON.stringify(o)}
function saveNow(force){
  if(!GUEST||st!=='on'||!pid)return Promise.resolve(false);
  var v=snap();if(v.length>SAVE_MAX){errMsg='存檔太大，暫時沒放上雲端';emit();return Promise.resolve(false)}
  var h=hash(v);if(!force&&h===lg('mz_cloudH'))return Promise.resolve(true);
  var u={};u['mzSave/'+pid]={t:N.ts(),v:v};
  return N.update(u).then(function(){ls('mz_cloudH',h);ls('mz_cloudT',String(Date.now()));lastSave=Date.now();emit();return true},
    function(e){if(denied(e))return N.get('mzPid/'+pid).then(function(r){if(!r||r.a!==me)return lost().then(function(){return false});return false},function(){return lost().then(function(){return false})});return false})
}
function saveSoon(ms){clearTimeout(saveT);saveT=setTimeout(function(){saveNow()},ms||1500)}
setInterval(function(){if(st==='on')saveNow()},180000);
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'&&st==='on')saveNow()});
addEventListener('pagehide',function(){if(st==='on')saveNow()});

/* ---------- 換裝置：輸入舊裝置的好友碼＋搬家密碼，把進度搬過來(同時換一組新密碼，舊裝置就接不回去了) ---------- */
function moveIn(code,key){
  code=norm(code);key=norm(key);
  if(!RE.test(code))return Promise.reject(new Error('好友碼是 8 個英文字母和數字'));
  if(!RE.test(key))return Promise.reject(new Error('搬家密碼是 8 個英文字母和數字'));
  if(code===pid)return Promise.reject(new Error('這就是這台裝置現在的好友碼'));
  var nk=rnd(8),u={};u['mzPid/'+code]={a:me,t:N.ts(),s:key};u['mzPidKey/'+code]=nk;u['mzMe/'+me]=code;
  return N.update(u).then(null,function(e){throw new Error(denied(e)?'好友碼或搬家密碼不對':'連不上雲端，請再試一次')})
   .then(function(){return N.get('mzSave/'+code).then(null,function(){return null})})
   .then(function(sv){
     if(GUEST&&sv&&typeof sv.v==='string'){var o={};try{o=JSON.parse(sv.v)||{}}catch(e){}wipeLocal();Object.keys(o).forEach(function(k){if(!SKIP[k]&&typeof o[k]==='string')ls(k,o[k])});ls('mz_cloudH',hash(sv.v))}
     ls('mz_pid',code);ls('mz_pidk',nk);pid=code;   /* 先清再記：好友碼不能被清掉 */
     return !!sv})
}
function rekey(){var k=rnd(8),u={};u['mzPidKey/'+pid]=k;return N.update(u).then(function(){ls('mz_pidk',k);return k})}

/* ---------- 上線狀態 ---------- */
function presVal(o){return {t:N.ts(),o:o?1:0,n:myCode()||'',r:o&&/^\d{6}$/.test(room)?room:''}}
function beat(){if(st!=='on')return;clearTimeout(beatT);var u={};u['mzPres/'+pid]=presVal(true);N.update(u).catch(function(){});
  try{N.onDisc('mzPres/'+pid,presVal(false))}catch(e){}beatT=setTimeout(beat,BEAT_MS)}
addEventListener('pagehide',function(){if(st==='on'){try{var u={};u['mzPres/'+pid]=presVal(false);N.update(u)}catch(e){}}});

/* ---------- 監聽：好友名單、好友申請、連線邀請 ---------- */
function listen(){
  offs.forEach(function(f){try{f()}catch(e){}});offs=[];
  offs.push(N.on('mzFriend/'+pid,function(v){friends=v||{};syncPres();emit()},function(){}));
  offs.push(N.on('mzFReq/'+pid,function(v){reqs=v||{};emit()},function(){}));
  offs.push(N.on('mzInv/'+pid,function(v){invs=v||{};showInvites();emit()},function(){}));
}
function syncPres(){
  var want=win&&win.open?Object.keys(friends):[];
  Object.keys(presOffs).forEach(function(f){if(want.indexOf(f)<0){try{presOffs[f]()}catch(e){}delete presOffs[f];delete pres[f]}});
  want.forEach(function(f){if(!presOffs[f])presOffs[f]=N.on('mzPres/'+f,function(v){pres[f]=v||null;if(v&&v.n&&friends[f]!==v.n&&friends[f]!=null){var u={};u['mzFriend/'+pid+'/'+f]=v.n;N.update(u).catch(function(){})}paint()},function(){pres[f]=null;paint()})});
}
function online(f){var p=pres[f];return !!(p&&p.o===1&&now()-p.t<ONLINE_MS)}

/* ---------- 好友 ---------- */
function addByCode(c){c=norm(c);
  if(!RE.test(c))return Promise.reject(new Error('好友碼是 8 個英文字母和數字，例如 K7Q2-MX9P'));
  if(c===pid)return Promise.reject(new Error('這是你自己的好友碼'));
  if(friends[c]!=null)return Promise.reject(new Error('你們已經是好友了'));
  if(reqs[c])return accept(c);   /* 對方也申請過我：直接成為好友 */
  var u={};u['mzFReq/'+c+'/'+pid]={t:N.ts(),n:myCode()||''};
  return N.update(u).then(null,function(e){throw new Error(denied(e)?'找不到這個好友碼，請再看一次':'連不上雲端，請再試一次')})
}
function accept(f){var r=reqs[f]||{},u={};u['mzFriend/'+pid+'/'+f]=String(r.n||'');u['mzFriend/'+f+'/'+pid]=myCode()||'';u['mzFReq/'+pid+'/'+f]=null;return N.update(u)}
function refuse(f){var u={};u['mzFReq/'+pid+'/'+f]=null;return N.update(u)}
function unfriend(f){var u={};u['mzFriend/'+pid+'/'+f]=null;u['mzFriend/'+f+'/'+pid]=null;return N.update(u)}

/* ---------- 主遊戲登入的玩家：主遊戲的好友直接帶進來 ---------- */
function mainLink(){if(!MAINUID||!/^[A-Za-z0-9_-]{6,64}$/.test(MAINUID))return;var u={};u['mzMain/'+MAINUID]=pid;N.update(u).catch(function(){});mainFriends()}
function mainFriends(){
  if(!MAINW)return;var L=[];try{L=MAINW.eval('typeof _friendList!=="undefined"&&Array.isArray(_friendList)?_friendList.map(function(f){return {uid:f&&f.uid,name:f&&f.name}}):[]')||[]}catch(e){L=[]}
  mainList=L.filter(function(f){return f&&f.uid&&/^[A-Za-z0-9_-]{6,64}$/.test(f.uid)}).slice(0,80);
  mainList.forEach(function(f){N.get('mzMain/'+f.uid).then(function(p){mainPid[f.uid]=RE.test(p||'')?p:'';
    if(mainPid[f.uid]&&mainPid[f.uid]!==pid&&friends[mainPid[f.uid]]==null){var u={};u['mzFriend/'+pid+'/'+mainPid[f.uid]]='';N.update(u).catch(function(){})}paint()},function(){})})
}
function mainName(f){for(var i=0;i<mainList.length;i++)if(mainPid[mainList[i].uid]===f)return mainList[i].name||'';return ''}

/* ---------- 房間：開房邀請、加入好友房間 ---------- */
function inRoom(){return MPF&&/^\d{6}$/.test(room)}
function goMp(q){try{['mp_room','mp_play','mp_run','mp_acts','mp_apcd'].forEach(function(k){sessionStorage.removeItem(k)})}catch(e){}
  var u=new URL(location.href);['room','mk','aj','mp'].forEach(function(k){u.searchParams.delete(k)});u.searchParams.set('mp','1');Object.keys(q||{}).forEach(function(k){u.searchParams.set(k,q[k])});u.searchParams.set('v',window.MZ_TEST_VER||'');
  saveNow().then(function(){location.assign(u.href)},function(){location.assign(u.href)})}
function inviteFriend(f){
  if(!online(f)){toast('對方現在不在線上');return}
  if(!inRoom()){var q=[];try{q=JSON.parse(sessionStorage.getItem('mzInvQ')||'[]')}catch(e){}if(q.indexOf(f)<0)q.push(f);try{sessionStorage.setItem('mzInvQ',JSON.stringify(q))}catch(e){}
    toast('先幫你開一間房，開好就送出邀請',1800);goMp({mk:'1'});return}
  sendInv(f).then(function(){toast('已邀請 '+nameOf(friends[f]),1600)},function(e){toast(denied(e)?'對方還沒把你加為好友，邀請送不出去':'邀請沒有送出，請再試一次')})
}
function sendInv(f){var u={};u['mzInv/'+f+'/'+pid]={t:N.ts(),c:room,n:myCode()||''};return N.update(u)}
function joinRoom(c){if(!/^\d{6}$/.test(c||''))return;if(inRoom()&&c===room){toast('你已經在這間房裡了');return}
  if(inRoom()&&!confirm('要離開現在的房間，去朋友的房間嗎？'))return;goMp({room:c,aj:'1'})}
/* mp.js 進房／離房時告訴這裡：上線狀態帶上房號，好友看得到可以加入；開房前排好的邀請現在送出 */
function setRoom(c){room=/^\d{6}$/.test(c||'')?c:'';if(st==='on')beat();
  if(room){var q=[];try{q=JSON.parse(sessionStorage.getItem('mzInvQ')||'[]')}catch(e){}try{sessionStorage.removeItem('mzInvQ')}catch(e){}
    var go=function(){q.forEach(function(f){if(RE.test(f))sendInv(f).then(function(){toast('已邀請 '+nameOf(friends[f]),1600)},function(){})})};if(q.length){if(st==='on')go();else boot().then(go,function(){})}}}

/* ---------- 收到邀請：茶館右上角跳出邀請卡(照龍王戰邀請卡)，3 分鐘內有效 ---------- */
var cardBox=null,seen={};
function showInvites(){
  if(!cardBox){cardBox=document.createElement('div');cardBox.id='mzSocInv';document.body.appendChild(cardBox)}
  var html='',n=0;Object.keys(invs).forEach(function(f){var v=invs[f];if(!v||!/^\d{6}$/.test(v.c||'')||now()-v.t>INV_TTL)return;if(inRoom()&&v.c===room)return;n++;
    html+='<div class="card" data-f="'+esc(f)+'"><b>📨 '+esc(nameOf(v.n||friends[f]))+'</b> 邀請你一起冒險！<span class="rc">房號 '+esc(v.c)+'</span><div class="r"><button class="ok" data-a="join">加入</button><button data-a="no">不要</button></div></div>'});
  cardBox.innerHTML=html;cardBox.style.display=n?'flex':'none';
  if(n&&!seen[html]){seen[html]=1;try{window.__mzTeaApi&&window.__mzTeaApi.sfx&&window.__mzTeaApi.sfx('popup')}catch(e){}}
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#mzSocInv button');if(!b)return;var f=b.closest('.card').dataset.f,v=invs[f]||{};
  var u={};u['mzInv/'+pid+'/'+f]=null;N.update(u).catch(function(){});if(b.dataset.a==='join')joinRoom(v.c)});
setInterval(function(){if(st==='on'&&Object.keys(invs).length)showInvites()},15000);

/* ---------- 大視窗 ---------- */
var win=null,tab='list',mode='',busy=false;
function css(){if(document.getElementById('mzSocCss'))return;var s=document.createElement('style');s.id='mzSocCss';s.textContent=
 '#mzSoc{position:fixed;inset:0;z-index:99990;display:none;align-items:center;justify-content:center;background:rgba(8,18,30,.55);font-family:system-ui,"Microsoft JhengHei",sans-serif}'+
 '#mzSoc.on{display:flex}#mzSoc .box{position:relative;width:min(94vw,820px);max-height:92vh;display:flex;flex-direction:column;background:linear-gradient(180deg,#fff9e8,#f3e4bd);border:4px solid #c98d3a;border-radius:22px;box-shadow:0 10px 0 #7b4f1d,0 18px 40px rgba(0,0,0,.45);color:#3b2410;padding:14px 18px 12px}'+
 '#mzSoc h2{margin:0 0 6px;font-size:clamp(22px,3vw,30px);text-align:center}#mzSoc .x{position:absolute;right:10px;top:8px;width:46px;height:46px;border-radius:50%;border:3px solid #c98d3a;background:#fff3d2;font-size:22px;font-weight:900;color:#7b4f1d;cursor:pointer}'+
 '#mzSoc .me{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;justify-content:center;font-size:clamp(15px,2vw,19px);margin-bottom:8px}#mzSoc .code{font:900 clamp(18px,2.4vw,24px) ui-monospace,Consolas,monospace;letter-spacing:2px;background:#fff;border:2px dashed #c98d3a;border-radius:10px;padding:1px 10px;color:#1f5a7d}'+
 '#mzSoc button{font:inherit;cursor:pointer}#mzSoc .sb{border:2px solid #8fd3f4;background:linear-gradient(180deg,#3d8fbf,#1f5a7d);color:#fff;border-radius:12px;padding:6px 12px;font-weight:800;box-shadow:0 3px 0 #0e3348}#mzSoc .sb:active{transform:translateY(2px);box-shadow:0 1px 0 #0e3348}'+
 '#mzSoc .sb.g{background:linear-gradient(180deg,#5cbf5a,#2f8a35);border-color:#b8f0a4;box-shadow:0 3px 0 #1b5a1f}#mzSoc .sb.r{background:linear-gradient(180deg,#d96a5a,#a83a2e);border-color:#f6b3a8;box-shadow:0 3px 0 #6a1f17}#mzSoc .sb.w{background:#fff3d2;color:#7b4f1d;border-color:#c98d3a;box-shadow:0 3px 0 #a87430}'+
 '#mzSoc .sb:disabled{opacity:.45;cursor:default}#mzSoc .big{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px}#mzSoc .big .sb{font-size:clamp(18px,2.6vw,24px);padding:12px 8px}#mzSoc .big .sb.on{outline:4px solid #ffd54a}'+
 '#mzSoc .tabs{display:flex;gap:6px;flex-wrap:wrap;border-bottom:3px solid #c98d3a;padding-bottom:6px;margin-bottom:6px}#mzSoc .tabs button{border:2px solid #c98d3a;background:#fff3d2;color:#7b4f1d;border-radius:10px 10px 4px 4px;padding:5px 12px;font-weight:800;font-size:clamp(14px,1.8vw,17px)}#mzSoc .tabs button.on{background:#c98d3a;color:#fff}'+
 '#mzSoc .tabs i{display:inline-block;min-width:20px;margin-left:4px;padding:0 5px;border-radius:10px;background:#e33;color:#fff;font-style:normal;font-size:13px}'+
 '#mzSoc .body{overflow:auto;min-height:190px;max-height:46vh;padding:2px}#mzSoc .row{display:flex;align-items:center;gap:10px;padding:7px 8px;border-bottom:1px dashed #d8b97a;font-size:clamp(15px,1.9vw,18px)}#mzSoc .row .nm{flex:1;min-width:0}#mzSoc .row .nm b{display:block}#mzSoc .row .nm small{color:#8a6a40}'+
 '#mzSoc .dot{width:14px;height:14px;border-radius:50%;background:#aaa;flex:none}#mzSoc .dot.on{background:#3c3;box-shadow:0 0 6px #3c3}#mzSoc .dot.rm{background:#f90;box-shadow:0 0 6px #f90}'+
 '#mzSoc .tip{color:#7b5a30;font-size:clamp(14px,1.7vw,16px);margin:6px 2px;line-height:1.5}#mzSoc .in{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0}#mzSoc input{font:800 20px ui-monospace,Consolas,monospace;letter-spacing:2px;text-transform:uppercase;width:11em;padding:6px 10px;border:2px solid #c98d3a;border-radius:10px;background:#fff}'+
 '#mzSoc .msg{min-height:1.4em;text-align:center;color:#a33;font-weight:800;margin-top:6px}#mzSoc .sec{font-weight:900;margin:10px 0 2px;color:#7b4f1d}#mzSoc .empty{text-align:center;color:#8a6a40;padding:22px 6px;line-height:1.6}'+
 '#mzSocInv{position:fixed;left:50%;bottom:86px;transform:translateX(-50%);width:min(92vw,420px);z-index:99991;display:none;flex-direction:column;gap:8px;}#mzSocInv .card{background:linear-gradient(180deg,#fff9e8,#f3e4bd);border:3px solid #c98d3a;border-radius:16px;padding:10px 12px;box-shadow:0 6px 18px rgba(0,0,0,.35);font:16px/1.5 system-ui,"Microsoft JhengHei",sans-serif;color:#3b2410;animation:mzSocIn .35s ease-out}'+
 '#mzSocInv .rc{display:block;font:800 15px ui-monospace,Consolas,monospace;color:#1f5a7d}#mzSocInv .r{display:flex;gap:8px;margin-top:6px}#mzSocInv button{flex:1;border:2px solid #c98d3a;border-radius:10px;background:#fff3d2;color:#7b4f1d;font:800 17px system-ui;padding:6px}#mzSocInv button.ok{background:linear-gradient(180deg,#5cbf5a,#2f8a35);color:#fff;border-color:#b8f0a4}'+
 '@keyframes mzSocIn{from{transform:translateY(30px);opacity:0}to{transform:none;opacity:1}}.mzSocToast{position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:99999;background:rgba(20,30,40,.9);color:#fff;padding:10px 18px;border-radius:12px;font:800 17px system-ui}'+
 '#teaConnect[data-n]::after{content:attr(data-n);position:absolute;top:-6px;right:-6px;min-width:22px;height:22px;line-height:22px;border-radius:11px;background:#e33;color:#fff;font:900 14px system-ui;text-align:center;box-shadow:0 0 0 2px #fff}#teaConnect{position:relative}';
 document.head.appendChild(s)}
function build(){css();win=document.createElement('div');win.id='mzSoc';win.setAttribute('role','dialog');win.setAttribute('aria-label','跟朋友連線');
  win.innerHTML='<div class="box"><button class="x" aria-label="關閉">✕</button><h2>🤝 跟朋友連線</h2><div class="me"></div>'+
   '<div class="big"><button class="sb g" data-m="inv">📨 邀請好友過來</button><button class="sb" data-m="join">🚪 加入好友房間</button></div>'+
   '<div class="tabs"></div><div class="body"></div><div class="msg" role="status"></div></div>';
  document.body.appendChild(win);
  ['keydown','keyup','pointerdown','wheel'].forEach(function(t){win.addEventListener(t,function(e){if(t==='keydown'&&e.key==='Escape'){close();e.preventDefault()}e.stopPropagation()})});
  win.addEventListener('click',onClick);win.open=false}
function open(m){
  var A=window.__mzTeaApi;if(A&&A.tutDone===false){toast('先完成小天使的新手教學，再跟朋友連線',2200);return}
  if(!win)build();win.open=true;win.classList.add('on');mode=m||'';tab='list';msg('');paint();
  boot().then(function(){syncPres();if(MAINUID)mainFriends();paint()},function(){paint()})}
function close(){if(!win)return;win.open=false;win.classList.remove('on');mode='';syncPres()}
function msg(t){if(win)win.querySelector('.msg').textContent=t||''}
function paint(){
  if(!win||!win.open)return;
  var me_=win.querySelector('.me');
  if(st!=='on'){me_.innerHTML=st==='err'?'<span style="color:#a33">⚠️ '+esc(errMsg)+'</span> <button class="sb w" data-a="retry">再試一次</button>':'☁️ 正在連上雲端…';}
  else me_.innerHTML='我是 <b>'+esc(nameOf(myCode()))+'</b>　好友碼 <span class="code">'+fmt(pid)+'</span><button class="sb w" data-a="copy">複製</button>'+(inRoom()?'　<span>🏠 房號 <b>'+esc(room)+'</b></span>':'');
  win.querySelectorAll('.big .sb').forEach(function(b){b.classList.toggle('on',b.dataset.m===mode);b.disabled=st!=='on'});
  var nReq=Object.keys(reqs).length,tabs=[['list','好友 '+Object.keys(friends).length],['req','好友申請'+(nReq?'<i>'+nReq+'</i>':'')],['add','加好友'],['more',GUEST?'房號・搬家':'房號']];
  win.querySelector('.tabs').innerHTML=tabs.map(function(t){return '<button data-t="'+t[0]+'" class="'+(tab===t[0]?'on':'')+'">'+t[1]+'</button>'}).join('');
  var B=win.querySelector('.body');if(st!=='on'){B.innerHTML='<div class="empty">'+(st==='err'?'好友功能暫時用不了。<br>還是可以到「房號」用六位數房號跟朋友連線。':'稍等一下…')+'</div>';if(st==='err'&&tab==='more')B.innerHTML=moreHtml();return}
  B.innerHTML=tab==='list'?listHtml():tab==='req'?reqHtml():tab==='add'?addHtml():moreHtml()}
function friendRows(filter){
  var ks=Object.keys(friends).filter(filter||function(){return true});
  ks.sort(function(a,b){var pa=pres[a],pb=pres[b],oa=online(a)?(pa.r?2:1):0,ob=online(b)?(pb.r?2:1):0;return ob-oa||((pb&&pb.t)||0)-((pa&&pa.t)||0)});
  return ks.map(function(f){var p=pres[f],on=online(f),rm=on&&p.r,mn=mainName(f);
    var st_=rm?'在房間裡・房號 '+p.r:on?'在線上':p&&p.t?'離線・'+ago(p.t):'離線';
    var act='';
    if(mode==='inv')act=on?(inRoom()&&p.r===room?'<span>已在房裡</span>':'<button class="sb g" data-a="inv" data-f="'+f+'">邀請</button>'):'<button class="sb" disabled>離線</button>';
    else if(mode==='join')act=rm?'<button class="sb g" data-a="join" data-f="'+f+'">加入</button>':'';
    else act=(rm?'<button class="sb g" data-a="join" data-f="'+f+'">加入</button>':on?'<button class="sb" data-a="inv" data-f="'+f+'">邀請</button>':'')+'<button class="sb w" data-a="del" data-f="'+f+'" title="刪除好友">✕</button>';
    return '<div class="row"><span class="dot'+(rm?' rm':on?' on':'')+'"></span><span class="nm"><b>'+esc(nameOf((p&&p.n)||friends[f]))+(mn?' <small>（'+esc(mn)+'）</small>':'')+'</b><small>'+fmt(f)+'・'+st_+'</small></span>'+act+'</div>'}).join('')}
function listHtml(){
  var head=mode==='inv'?'<p class="tip">📨 點「邀請」，朋友的畫面會跳出邀請卡。'+(inRoom()?'':'你還沒有房間，第一次邀請會先幫你開一間房。')+'</p>':mode==='join'?'<p class="tip">🚪 下面是「正在房間裡」的好友，點「加入」就進去。</p>':'';
  if(!Object.keys(friends).length)return head+'<div class="empty">還沒有好友。<br>到「加好友」輸入朋友的好友碼，或把你的好友碼 <b>'+fmt(pid)+'</b> 給朋友。</div>';
  var rows=friendRows(mode==='join'?function(f){return online(f)&&pres[f].r}:null);
  return head+(rows||'<div class="empty">'+(mode==='join'?'現在沒有好友開著房間。<br>可以按「📨 邀請好友過來」自己開一間。':'')+'</div>')}
function reqHtml(){var ks=Object.keys(reqs);if(!ks.length)return '<div class="empty">沒有新的好友申請。</div>';
  return ks.map(function(f){var r=reqs[f]||{};return '<div class="row"><span class="dot"></span><span class="nm"><b>'+esc(nameOf(r.n))+'</b><small>'+fmt(f)+'・'+(r.t?ago(r.t):'')+'</small></span><button class="sb g" data-a="ok" data-f="'+f+'">同意</button><button class="sb w" data-a="no" data-f="'+f+'">不要</button></div>'}).join('')}
function addHtml(){var h='<p class="tip">輸入朋友的 8 碼好友碼(在朋友的「跟朋友連線」視窗最上面)，對方同意後就成為好友。</p><div class="in"><input id="mzSocCode" maxlength="9" autocomplete="off" placeholder="K7Q2-MX9P" aria-label="好友碼"><button class="sb g" data-a="add">送出好友申請</button></div>';
  if(MAINUID){h+='<div class="sec">主遊戲的好友</div>';if(!mainList.length)h+='<p class="tip">主遊戲還沒有好友，或好友名單還在讀取。</p>';
    else h+=mainList.map(function(f){var p=mainPid[f.uid];return '<div class="row"><span class="dot'+(p&&online(p)?' on':'')+'"></span><span class="nm"><b>'+esc(f.name||'好友')+'</b><small>'+(p===undefined?'查詢中…':p?(friends[p]!=null?'已在好友列表':'已進過幻境'):'還沒進過幻境')+'</small></span></div>'}).join('')}
  return h}
function moreHtml(){
  var h='<div class="sec">用六位數房號</div><p class="tip">朋友還不是你的好友，也可以用房號一起玩。</p><div class="in"><button class="sb" data-a="mphome">🔢 輸入房號／開新房間</button>'+(inRoom()?'<button class="sb w" data-a="copyroom">複製房號 '+esc(room)+'</button>':'')+'</div>';
  if(GUEST&&st==='on'){
    h+='<div class="sec">☁️ 雲端存檔</div><p class="tip">你的冒險進度會自動存到雲端'+(lastSave||lg('mz_cloudT')?'（上次 '+ago(lastSave||+lg('mz_cloudT'))+'）':'')+'。</p><div class="in"><button class="sb w" data-a="savenow">現在存一次</button></div>';
    h+='<div class="sec">📦 換裝置</div><p class="tip">要換到別台裝置玩：在新裝置輸入這台的<b>好友碼</b>和<b>搬家密碼</b>。搬過去以後，這台裝置會從新的冒險者開始。<br>搬家密碼不要給別人看。</p>'+
      '<div class="in"><button class="sb w" data-a="showkey">'+(showKey?'搬家密碼 <b style="font-family:ui-monospace,Consolas,monospace;letter-spacing:2px">'+fmt(lg('mz_pidk')||'')+'</b>':'👁 顯示搬家密碼')+'</button><button class="sb w" data-a="rekey">換一組密碼</button></div>'+
      '<div class="sec">從舊裝置搬過來</div><div class="in"><input id="mzSocMvC" maxlength="9" autocomplete="off" placeholder="舊的好友碼" aria-label="舊裝置的好友碼"><input id="mzSocMvK" maxlength="9" autocomplete="off" placeholder="搬家密碼" aria-label="搬家密碼"><button class="sb r" data-a="movein">搬過來</button></div>'}
  return h}
var showKey=false;
function onClick(e){
  var t=e.target.closest('button');if(!t)return;
  if(t.classList.contains('x')){close();return}
  if(t.dataset.t){tab=t.dataset.t;msg('');paint();return}
  if(t.dataset.m){mode=mode===t.dataset.m?'':t.dataset.m;tab='list';msg('');paint();return}
  var a=t.dataset.a,f=t.dataset.f;if(!a||busy)return;
  var run=function(p,ok){busy=true;msg('');p.then(function(v){busy=false;if(ok)msg(typeof ok==='function'?ok(v):ok);paint()},function(err){busy=false;msg(err&&err.message&&!/permission|denied/i.test(err.message)?err.message:'沒有成功，請再試一次');paint()})};
  if(a==='retry'){bootP=null;boot().then(paint,paint);paint();return}
  if(a==='copy'){copy(fmt(pid),'已複製好友碼 '+fmt(pid));return}
  if(a==='copyroom'){copy(room,'已複製房號 '+room);return}
  if(a==='inv'){inviteFriend(f);return}
  if(a==='join'){var p=pres[f];if(p&&p.r)joinRoom(p.r);return}
  if(a==='del'){if(confirm('要把「'+nameOf(friends[f])+'」從好友列表刪掉嗎？'))run(unfriend(f),'已刪除');return}
  if(a==='ok'){run(accept(f),'你們成為好友了！');return}
  if(a==='no'){run(refuse(f));return}
  if(a==='add'){var c=win.querySelector('#mzSocCode').value;run(addByCode(c),'已送出好友申請，等對方同意');return}
  if(a==='mphome'){goMp({});return}
  if(a==='savenow'){run(saveNow(true),function(ok){return ok?'已存到雲端':'沒有存成功'});return}
  if(a==='showkey'){showKey=!showKey;paint();return}
  if(a==='rekey'){if(confirm('換一組新的搬家密碼？舊的密碼就不能用了。'))run(rekey().then(function(){showKey=true}),'已換新密碼');return}
  if(a==='movein'){var c2=win.querySelector('#mzSocMvC').value,k2=win.querySelector('#mzSocMvK').value;
    if(!confirm('把舊裝置的進度搬到這台？\n這台裝置現在的進度會被換掉，舊裝置會變成新的冒險者。'))return;
    run(saveNow().then(function(){return moveIn(c2,k2)}).then(function(){toast('搬家完成！重新進入遊戲…',2500);setTimeout(function(){location.reload()},1800)}),'搬家完成');return}
}
function copy(s,ok){var done=function(){toast(ok,1500)};try{navigator.clipboard.writeText(s).then(done,function(){prompt('請複製',s)})}catch(e){prompt('請複製',s)}}
function emit(){clearTimeout(emitT);emitT=setTimeout(function(){paint();var b=document.getElementById('teaConnect'),n=Object.keys(reqs).length;if(b){if(n)b.dataset.n=n;else delete b.dataset.n}},30)}

window.MZSocial={
  boot:function(){return boot().catch(function(){})},open:open,close:close,isOpen:function(){return !!(win&&win.open)},
  room:setRoom,saveSoon:saveSoon,saveNow:saveNow,
  pid:function(){return pid},me:function(){return me},state:function(){return st},guest:GUEST,
  _dbg:function(){return {pid:pid,me:me,st:st,friends:friends,reqs:reqs,invs:invs,pres:pres,room:room,err:errMsg}}
};
})();
