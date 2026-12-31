/* 迷宮試玩版・連線 B-1：開房、輸入房號、等候室選角（四位不可重複）、同一張地圖走動
   ● 只有網址帶 ?mp=1 時，game.html 才會載入這個檔（和 mp_core.js）。單人試玩不載入。
   ● 靠 game.html 的 window.__mzMP 接點跟引擎溝通；資料只走 MZNet（即時資料庫 mzRooms／mzCodes，或本機假資料庫）。
   ● 這一批只同步「走動」：沒有怪物、沒有戰鬥、不能切換角色、不寫單人存檔。電腦隊友由房主那台計算。
   ● 省流量：有動才送（位移 ≥3 點或狀態變了），站著每 2 秒報一次平安；座標取整數；電腦隊友跟房主的位置合併成同一筆。 */
(function(){
'use strict';
var N=window.MZNet,G=window.__mzMP;if(!N||!G||!G.on)return;
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var cfg=N.netDefaults(),slot=null,code='',mySeat=0,room=null,offs=[],started=false,busy=false,view='home',pick=null,cmp=null,msgT='';
var stat={up:{},dn:{},t0:0};
var INV=(location.search.match(/[?&]room=(\d{6})(&|$)/)||[])[1]||'';
/* ★ 12-20 茶館連線大視窗：mk=1 直接開新房(開好送出好友邀請)、aj=1 直接加入網址上的房號(加入好友房間／接受邀請)，只做一次 */
var AUTO=(location.search.match(/[?&](mk|aj)=1(&|$)/)||[])[1]||'';   /* 從邀請連結進來：網址帶著房號 */
var lat={n:0,avg:0,max:0,fail:0};   /* 延遲：我送出一筆資料到雲端回覆收到，花了幾毫秒 */
function latAdd(ms){lat.n++;lat.avg=lat.n===1?ms:lat.avg*.9+ms*.1;if(lat.n%200===0)lat.max=0;lat.max=Math.max(lat.max,ms)}
function cnt(dir,k,n){var o=stat[dir][k]||(stat[dir][k]=[0,0]);o[0]+=n;o[1]++}

/* ---------- 畫面外框 ---------- */
var css=document.createElement('style');css.textContent=
'#mpUI{position:fixed;inset:0;z-index:99990;background:rgba(14,22,14,.93);display:flex;align-items:center;justify-content:center;font-family:"Microsoft JhengHei UI","Microsoft JhengHei","PingFang TC","Noto Sans TC",system-ui,sans-serif;color:#3b2a10}'+
'#mpUI .w{width:min(940px,96vw);max-height:94vh;overflow:auto;background:linear-gradient(#fffdf5,#fff3d6);border:5px solid #f2b632;border-radius:18px;box-shadow:0 0 0 3px #8a5a12;padding:14px 16px}'+
'#mpUI h2{margin:0 0 8px;color:#1d3a6e;font-size:22px}#mpUI p{margin:6px 0}'+
'#mpUI .b{border:2px solid #8a5a12;border-radius:10px;background:#ffd54a;font:inherit;font-weight:800;padding:8px 16px;cursor:pointer;color:#3b2a10;font-size:16px}'+
'#mpUI .b.w2{background:#fff}#mpUI .b:disabled{opacity:.45;cursor:default;background:#ddd}#mpUI .b.go{background:#7ed36b;font-size:19px}'+
'#mpUI input{font:inherit;font-size:18px;font-weight:800;border:2px solid #8a5a12;border-radius:9px;padding:6px 8px;background:#fffbe8;text-align:center}'+
'#mpUI .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:8px 0}'+
'#mpUI .cards{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:10px 0}'+
'#mpUI .cd{position:relative;background:#fff;border:3px solid #e6cf95;border-radius:12px;padding:8px 6px;text-align:center;cursor:pointer;min-height:176px}'+
'#mpUI .cd.me{border-color:#2c8a4a;box-shadow:0 0 0 2px #bfe8c8}#mpUI .cd.dup{border-color:#d3261e;background:#fff0ee;box-shadow:0 0 0 3px #f5a9a3}'+
'#mpUI .cd .sp{width:96px;height:96px;margin:0 auto;background-repeat:no-repeat;background-size:384px auto;image-rendering:auto}'+
'#mpUI .cd .pn{font-weight:800;color:#1d3a6e}#mpUI .cd .hn{font-weight:800;font-size:17px}#mpUI .cd .lv{font-size:13px;color:#7a6a4a}'+
'#mpUI .tag{display:inline-block;border-radius:7px;padding:0 7px;font-size:13.5px;font-weight:800;color:#fff;background:#888}#mpUI .tag.ok{background:#2c8a4a}#mpUI .tag.dupT{background:#d3261e}#mpUI .tag.ai{background:#6a6fb3}#mpUI .tag.cap{background:#e8862a}#mpUI .tag.st_go{background:#e08a1a}#mpUI .tag.st_pick{background:#2f7fd0}#mpUI .tag.st_ok{background:#2c8a4a}#mpUI .tag.st_off{background:#a33}#mpUI .tag.st_tea{background:#5b6488}#mpUI .why.okk{color:#1f7a3a}'+
'#mpUI .why{color:#b3261e;font-weight:800}#mpUI .hint{color:#7a6a4a;font-size:14px}#mpUI .err{color:#b3261e;font-weight:800;min-height:1.3em}'+
'#mpUI .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(116px,1fr));gap:6px;max-height:52vh;overflow:auto;margin:8px 0}'+
'#mpUI .hb{border:2px solid #c9b27a;border-radius:9px;background:#fff;font:inherit;padding:4px 3px 5px;cursor:pointer;font-weight:700;display:flex;flex-direction:column;align-items:center;line-height:1.25}#mpUI .hb i.sp{display:block;width:48px;height:48px;background-repeat:no-repeat;background-size:192px 144px;background-position:0 0;pointer-events:none}#mpUI .hb .hint{font-size:13px}#mpUI .hb.used{background:#ffe3df;border-color:#d3261e}#mpUI .hb.cur{background:#dff3e2;border-color:#2c8a4a}'+
'#mpUI table{border-collapse:collapse;width:100%}#mpUI td,#mpUI th{border-bottom:1px solid #f0e3bd;padding:5px 8px;text-align:center}#mpUI td.hi{background:#dff3e2;font-weight:900;color:#1f5a30}'+
'#mpUI .inv{background:#e3f4ff;border:2px solid #4a90c2;border-radius:10px;padding:8px 10px;font-weight:800;color:#12456b}#mpUI .inv b{font-size:20px;color:#b3261e;letter-spacing:2px}'+
'#mpUI .code{font-size:34px;font-weight:900;letter-spacing:5px;color:#b3261e;user-select:all}'+
'#mpNet{position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:99995;background:#b3261e;color:#fff;font:700 17px/1.4 system-ui,sans-serif;padding:8px 18px;border-radius:12px;box-shadow:0 2px 10px rgba(0,0,0,.45);pointer-events:none;display:none;white-space:nowrap}'+
'#mpHud{position:fixed;left:8px;bottom:56px;z-index:99980;background:rgba(0,0,0,.55);color:#fff;font:700 13.5px/1.5 system-ui,sans-serif;padding:3px 8px;border-radius:8px;pointer-events:none;white-space:pre}body.touch #mpHud{left:52px;bottom:auto;top:204px;white-space:pre;max-width:46vw;overflow:hidden}';
document.head.appendChild(css);
var ui=document.createElement('div');ui.id='mpUI';document.body.appendChild(ui);
/* 只在連線入口透出父頁的秘林場景，加入房間後恢復遊戲畫面。 */
css.textContent+=`
html.mzFront #mzNm{z-index:100005;align-items:center;background:#051d2090}
html.mzFront #mzNm .bx{max-height:94vh;overflow:auto}
html.mzFront,html.mzFront body{background:transparent!important}
html.mzFront body>:not(#mpUI):not(#mzNm){visibility:hidden!important}
#mpUI.mpFront{background:#051d20a8;padding:10px;box-sizing:border-box}
#mpUI.mpFront .w{box-sizing:border-box;position:relative;width:min(92vw,38em);max-height:94vh;font-size:clamp(19px,min(1.56vw,2.9vh),40px);line-height:1.4;padding:1.15em 1.6em;border-radius:1em;text-align:center;border:.14em solid #ffe296;box-shadow:0 0 0 3px #8d592d,0 20px 70px #03191180;background:linear-gradient(#fffdf4,#fff2d2)}
#mpUI.mpFront h2{font-size:1.65em;color:#134e42;margin:0 0 .28em;line-height:1.2}
#mpUI.mpFront .hint{font-size:.85em;color:#68471f}
#mpUI.mpFront .row{justify-content:center;gap:.65em;margin:.68em 0}
#mpUI.mpFront .b,#mpUI.mpFront input{box-sizing:border-box;font-size:1em;padding:.38em .88em;min-height:2.45em;border-radius:.56em;border:2px solid #956123;box-shadow:0 .12em 0 #926129;font-weight:800}
#mpUI.mpFront .b{background:linear-gradient(#ffe888,#ffbf35)}
#mpUI.mpFront #mpNickE,#mpUI.mpFront .w2{font-size:.88em;background:#fffdf4;box-shadow:none}
#mpUI.mpFront #mpCode{width:8em;letter-spacing:.1em;user-select:text;background:white;box-shadow:inset 0 2px 4px #37241220}
#mpUI.mpFront #mpCode::placeholder{letter-spacing:0;color:#796e60}
#mpUI.mpFront #mpJoin{background:linear-gradient(#229675,#056750);border-color:#175540;box-shadow:0 .12em 0 #084e41;color:white}
#mpUI.mpFront #mpFind{width:100%;background:#e6f6ed;color:#165342;border-color:#429877;box-shadow:0 .1em 0 #246353}
#mpUI.mpFront .actions{max-width:26em;margin:auto}
#mpUI.mpFront .join{display:grid;grid-template-columns:auto auto minmax(0,1fr) auto;gap:.52em}
#mpUI.mpFront .join #mpCode{width:100%;min-width:0}
#mpUI.mpFront .err,#mpUI.mpFront .inv b{font-size:1em}
#mpUI.mpFront .err:empty{display:none}
#mpUI.mpFront .inv{font-size:.92em}
#mpUI.mpFront .row:last-child{margin-bottom:0}
#mpUI.mpFront .b:hover{filter:brightness(1.05)}
#mpUI.mpFront .b:active{transform:translateY(2px)}
#mpUI.mpFront .b:focus-visible,#mpUI.mpFront input:focus-visible{outline:3px solid #1579ae;outline-offset:3px}
@media(max-height:540px),(max-width:680px){
 #mpUI.mpFront .w{font-size:clamp(16px,4.6vh,20px);padding:.65em .9em}
 #mpUI.mpFront .row{margin:.46em 0}
 #mpUI.mpFront .b,#mpUI.mpFront input{padding:.3em .6em;min-height:2.2em}
 #mpUI.mpFront h2{font-size:1.35em}
}
@media(max-width:490px){
 #mpUI.mpFront .join{grid-template-columns:1fr auto}
 #mpUI.mpFront .join #mpNew{grid-column:span 2}
 #mpUI.mpFront .join span{display:none}
}
`;
function frontLayer(on){
  ui.classList.toggle('mpFront',on);
  var embedded=false;
  try{if(parent!==window&&typeof parent.__mzLobbyLayer==='function'){embedded=true;parent.__mzLobbyLayer(window,on)}}catch(e){}
  document.documentElement.classList.toggle('mzFront',on&&embedded)
}
function setHtml(h){
  ui.style.display='flex';ui.innerHTML='<div class="w">'+h+'</div>';
  frontLayer(view==='home');
  if(view==='home'){
    var card=ui.firstElementChild;card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-label','跟朋友連線');
    if(!$('mpX')){var back=document.createElement('button');back.id='mpX';back.className='b w2';back.textContent='返回首頁';back.onclick=quitToSolo;card.appendChild(back)}
    card.tabIndex=-1;card.focus({preventScroll:true})
  }
}
ui.addEventListener('keydown',function(e){
 if(view!=='home')return;
 if(e.key==='Escape'&&!busy){e.preventDefault();quitToSolo();return}
 if(e.key==='Tab'){
  var fields=ui.querySelectorAll('button:not(:disabled),input:not(:disabled)'),first=fields[0],last=fields[fields.length-1];
  if(e.shiftKey&&(e.target===first||e.target===ui.firstElementChild)){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&e.target===last){e.preventDefault();first.focus()}
 }
});
function hideUi(){frontLayer(false);ui.style.display='none';ui.innerHTML=''}
function nickGet(){try{return localStorage.getItem('mp_nick')||''}catch(e){return ''}}
function nickSet(v){try{localStorage.setItem('mp_nick',v)}catch(e){}}
function sprite(k){return '<div class="sp" style="background-image:url('+(typeof imU==='function'?imU('h_'+k+'_walk'):'../muzha-test/img/h_'+esc(k)+'_walk.webp')+')"></div>'}

/* ---------- 首頁：開房／加入 ---------- */
function home(err){view='home';
  /* ★ 12-14 老師：「教學關完成才能解鎖連線遊玩功能和種樹功能」——教學關還沒過：連線首頁只顯示上鎖說明，按鈕帶回單人(茶館→小天使→教學關)。邀請連結點進來也一樣。 */
  try{var TA=window.__mzTeaApi;if(TA&&TA.tutDone===false){setHtml('<h2>🔒 跟朋友連線</h2><p style="margin:4px 0"><img src="../muzha-test/img/npc_angel_bust.webp" alt="小天使" style="height:96px;width:auto"></p><p>小天使：「哼，教學關都還沒過，就想跟朋友連線？」</p><p><b>先完成新手教學關</b>，連線就會解鎖。到茶館找小天使，她會帶你去。</p><div class="row"><button class="b go w2" id="mpLockGo">去茶館找小天使</button></div>');$('mpLockGo').onclick=function(){try{if(parent!==window&&parent.__mzTutFirst){parent.__mzTutFirst();return}}catch(e){}quitToSolo()};return}}catch(e){}
  if(N.mode!=='off'&&!NM.get()){setHtml('<h2>🤝 跟朋友連線</h2><p>先讓茶老伯知道怎麼稱呼你。</p>');NM.ask(function(){home(err)});return}
  if(N.mode==='off'){setHtml('<h2>🤝 跟朋友連線</h2><p>連線功能還沒開放，老師開放後就能用。</p><div class="row"><button class="b w2" id="mpX">回單人試玩</button></div>');$('mpX').onclick=quitToSolo;return}
  setHtml('<h2>跟朋友連線</h2>'+
   '<p class="hint">最多 4 人 · 角色等級會保存'+((function(){try{return !!(window.MZTrialAccount||parent.MZTrialAccount)}catch(e){return false}})()?'到你的帳號':'在這台裝置(訪客)')+' · 連線場不發獎勵</p>'+
   (INV?'<p class="inv">受邀房號 <b>'+esc(INV)+'</b></p>':'')+
   '<div class="row">稱呼 <b id="mpNickT" style="color:#1f6a3a">'+esc(NM.get())+'</b>'+(NM.fixed()?'':'<button class="b" id="mpNickE">改稱呼</button>')+'</div>'+
   '<div class="actions"><div class="row join"><button class="b" id="mpNew">開新房間</button><span>或</span><input id="mpCode" inputmode="numeric" autocomplete="off" maxlength="6" aria-label="六位數房號" placeholder="六位數房號" value="'+esc(INV)+'"><button class="b" id="mpJoin">加入</button></div>'+
   '<div class="row"><button class="b" id="mpFind">搜尋開放的茶館</button></div></div>'+
   '<div class="err" role="status" id="mpErr">'+esc(err||'')+'</div><div class="row"><button class="b w2" id="mpX">返回首頁</button></div>');
  $('mpNew').onclick=function(){go(create)};$('mpJoin').onclick=function(){go(join)};
  if(AUTO&&!err){var au=AUTO;AUTO='';try{history.replaceState(null,'',location.href.replace(/([?&])(mk|aj)=1(&|$)/,function(m,a,b){return b?a:''}))}catch(e){}setTimeout(function(){if(au==='mk')go(create);else if(INV&&$('mpCode')){$('mpCode').value=INV;go(join)}},50)}
  else if(AUTO)AUTO='';$('mpX').onclick=quitToSolo;$('mpFind').onclick=function(){go(function(){return findOpen('')})};
  var codeBox=$('mpCode');
  function digits(s){return s.replace(/[０-９]/g,function(d){return String.fromCharCode(d.charCodeAt(0)-65248)}).replace(/[^0-9]/g,'')}
  codeBox.oninput=function(){this.value=digits(this.value).slice(0,6)};
  codeBox.onpaste=function(e){
   if(!e.clipboardData)return;
   const text=e.clipboardData.getData('text'),m=text.match(/[?&]room=(\d{6})(?:&|$)/);
   e.preventDefault();const value=m?m[1]:digits(text);
   this.value=value.length===6?value:'';
   $('mpErr').textContent=this.value?'':'請貼上六位數房號或邀請連結'
  };
  $('mpCode').onkeydown=function(e){if(e.key==='Tab'||e.key==='Escape')return;e.stopPropagation();if(e.key==='Enter')go(join)};if($('mpNickE'))$('mpNickE').onclick=function(){NM.ask(function(){home()},{change:1})}}
function quitToSolo(){try{if(parent!==window&&parent.__mzSolo){parent.__mzSolo();return}}catch(e){}location.href=location.href.replace(/([?&])room=\d*(&|$)/,function(m,a,b){return b?a:''}).replace(/([?&])mp=1(&|$)/,function(m,a,b){return b?a:''})}
/* ★ 12-14 老師：稱呼只能用「形容詞＋名詞」(mz_name.js，詞庫同主遊戲)，連線不再自由打暱稱。傳出去的是代號(~xxxx)，收到的一律用 NM.dec 解回文字；不是代號的顯示「冒險者」。 */
var NM=window.__mzName;
function myNick(){var c=NM.code();if(!c){NM.set(NM.ADJ[Math.floor(Math.random()*NM.ADJ.length)],NM.NOUN[Math.floor(Math.random()*NM.NOUN.length)]);c=NM.code()}return c}
/* 在房間裡改了稱呼：把自己座位的稱呼代號更新上去，別台馬上看得到 */
try{window.addEventListener('mzname',function(){try{if(slot&&mySeat&&room&&room.seats&&room.seats[mySeat]===N.user().uid){var u={};u['mzRooms/'+slot+'/nick/'+mySeat]=NM.code();N.update(u).catch(function(){})}}catch(e){}})}catch(e){}
function whoNames(w){return String(w||'').split('、').filter(Boolean).map(function(c){return NM.dec(c)})}
function go(fn,rjc){if(busy)return;var nick=myNick(),codeIn=rjc||($('mpCode')?$('mpCode').value.trim():'');
  if(fn===join&&!/^\d{6}$/.test(codeIn)){$('mpErr').textContent='請輸入六位數房號';$('mpCode').focus();return}
  busy=true;if($('mpErr'))$('mpErr').textContent='連線中…';
  var NONET='連不上雲端：請檢查網路再試一次（學校或公司的網路有時會擋住連線）';
  function limit(pr,ms){return new Promise(function(res,rej){var tm=setTimeout(function(){rej(fail(NONET))},ms);pr.then(function(v){clearTimeout(tm);res(v)},function(e){clearTimeout(tm);rej(e)})})}
  limit(N.ready(),15000).then(null,function(e){throw e&&e.mpMsg?e:fail(NONET)})
   .then(function(){return N.user()||limit(N.signIn('anon'),15000).then(null,function(e){var s=String((e&&(e.code||e.message))||e);if(e&&e.mpMsg)throw e;
      throw fail(/operation-not-allowed|admin-restricted/i.test(s)?'雲端還沒開放「訪客（匿名）登入」，請老師到 Firebase 後台打開':/network|timeout|unavailable/i.test(s)?NONET:'登入雲端沒有成功（'+s.slice(0,60)+'）')})})
   .then(function(){return limit(N.netCfg(),15000)}).then(function(c){
      if(!c.cloud)throw fail(c.why==='denied'?'連線功能還沒開放：老師還沒在雲端貼上連線規則':c.why==='net'?NONET:'連線房間還沒開放（GM 還沒寫入連線設定）');cfg=c.cfg;return fn(nick,codeIn,c.slots)})
   .then(function(){busy=false},function(e){busy=false;var em=e&&e.mpMsg?e.mpMsg:'沒有成功：'+(e&&e.message||e);if(rjc)rjFail(em,e&&e.mpEnd?2:0);else if(e&&e.mpWait){rjCode=codeIn;rjSeat=0;rjT0=Date.now();rjQuiet=false;rjFail(em,0)}   /* ★ T1218ej 老師 12-23「不要卡太久，讓斷線的玩家可以快速回到連線隊伍」：手動打房號遇到座位還沒空出來，改成自動每 3 秒再試，座位一空出來就接回去 */else home(em)})}
function fail(m){var e=new Error(m);e.mpMsg=m;return e}
function failEnd(m){var e=fail(m);e.mpEnd=1;return e}   /* 房間真的不在了：自動重新加入不用再試 */
/* ★ 12-19 老師「玩家斷線再回遊戲茶館，要記住上次操作的角色」：記下這台最後操作的角色，開房／加入／回來接手時優先用它 */
function lastHeroSet(k){try{if(k)localStorage.setItem('mz_mpLastHero',k)}catch(e){}}
function prefHero(used){var k='';try{k=localStorage.getItem('mz_mpLastHero')||''}catch(e){}if(k&&G.owned().indexOf(k)>=0&&used.indexOf(k)<0)return k;return firstHero(used)}
function firstHero(used){var own=G.owned();for(var i=0;i<own.length;i++)if(used.indexOf(own[i])<0)return own[i];return own[0]}
function cardOf(k){var c=G.card(k);return {realm:G.realmProgress(),k:c.k,lv:c.lv,xp:c.xp,hp:Math.round(c.hp),atk:Math.round(c.atk),sp:Math.round(c.sp),spd:Math.round(c.spd),p:c.p}}

/* ★ 12-15 老師裁定：正式版連線和公開版分開房間。不改資料庫結構：正式模式的房號一律 9 開頭、公開版是 1～8 開頭；開房、輸入房號、找公開茶館都只認自己這一邊的房號。 */
var MPF=!!(window.__mzMode&&window.__mzMode.MZF_ON);var MPK=!!(window.__mzMode&&window.__mzMode.MPK_ON);   /* ★ T1218en 公開試玩版連線局也各自結算入庫：結算資料(rw)、出手次數照正式模式送 */function codeMine(c){return (String(c||'').charAt(0)==='9')===MPF}
async function create(nick,unused,slots){
 if(cfg.pause||!cfg.maxRooms)throw fail('目前暫停開新房，請稍後再試')
 if(cfg.needLogin&&N.user().anon)throw fail('現在只開放登入的人開房')
 const uid=N.user().uid,limit=cfg.maxRooms
 const card=JSON.stringify(Object.assign(cardOf(prefHero([])),{r:0,a:1}))
 let occupied=0,unavailable=0,problem=''
 for(let i=0;i<limit;i++){
  const s=String(i),p='mzRooms/'+s+'/',meta=p+'meta'
  if(slots&&slots[s]!==true){unavailable++;continue}
  let m
  try{m=await N.get(meta)}catch(e){throw fail('無法讀取房間狀態，請檢查網路或連線權限')}
  if(m&&m.st!=='end'&&m.exp>N.now()){occupied++;continue}
  const c=MPF?'9'+String(Math.floor(10000+Math.random()*90000)):String(Math.floor(100000+Math.random()*800000))
  let claimed=false
  try{
   await N.update({[meta]:{code:c,host:uid,t0:N.ts(),exp:N.now()+(cfg.maxMin-1)*60000,st:'wait',ring:Math.max(1,Math.min(3,window.MZPrefs?.get('difficulty')|0))}})
   claimed=true
   const clear={}
   for(let n=1;n<=4;n++)clear[p+'seats/'+n]=null
   await N.update(clear)
   if(m&&m.code&&m.code!==c)try{
    const key='mzCodes/'+m.code
    if(String(await N.get(key))===s)await N.update({[key]:null})
   }catch(e){}
   await N.update({['mzCodes/'+c]:s,[p+'seats/1']:uid,[p+'nick/1']:nick,[p+'card/1']:card})
  }catch(e){
   problem=/permission|denied/i.test(String(e?.code||e?.message||e))?'開房寫入遭拒，請 GM 檢查連線權限與開放名額':'開房未完成，請檢查網路後再試'
   if(claimed){
    // 房號及座位同一筆寫入。只回收本次確定尚未發出房號的預留名額。
    try{
     const current=await N.get(meta)
     if(current?.code===c&&current.host===uid&&current.st==='wait'&&current.exp>N.now()){
      const mapped=await N.get('mzCodes/'+c)
      if(String(mapped)===s)throw fail('房號已建立，請重新連線')
      await N.update({[meta]:Object.assign({},current,{st:'end'})})
     }
    }catch(err){throw fail(err.mpMsg||'開房中斷，未能確認名額已釋出，請 GM 檢查房間狀態')}
    throw fail(problem)
   }
   continue
  }
  enter(s,c,1);return
 }
 if(problem)throw fail(problem)
 if(unavailable)throw fail('目前有 '+unavailable+' 間尚未開放，請 GM 重新套用連線設定')
 throw fail('目前房間滿了（'+occupied+'／'+limit+' 間使用中），請稍後再試')
}
function join(nick,c){if(!/^\d{6}$/.test(c))throw fail('房號是 6 個數字，請再看一次');if(!codeMine(c))throw fail(MPF?'這是公開版的房號，正式版不能加入公開版的房間':'這是正式版的房號，公開版不能加入');var uid=N.user().uid;
  return N.get('mzCodes/'+c).then(function(s){if(s==null)throw failEnd('找不到這個房號：可能打錯了，或這間房已經關了');
    return N.get('mzRooms/'+s+'/meta').then(function(m){if(!m||m.code!==c||m.exp<N.now()||m.st==='end')throw failEnd('這間房已經關了，請跟朋友要新的房號');
      /* 我是不是已經在這間房裡(同一個瀏覽器重新整理，或開了第二個分頁)：讀得到座位表就代表我在裡面，直接回到原本的座位 */
      return N.get('mzRooms/'+s+'/seats').then(function(ss){for(var q=1;q<=4;q++)if(ss&&ss[q]===uid)return q;return 0},function(){return 0}).then(function(mine){
      if(mine){if(m.st==='play')late=true;   /* ★ 連線修正：迷宮進行中用同一個帳號再進來(另一個分頁／裝置、或斷線後回來)＝當成「重新連上」，先由電腦代打再把角色接回來，不會兩邊一起搶 */rjDone();enter(s,c,mine);return}
      /* ★ 12-19 老師「連線中到一半斷線出去要可以再用相同房號回來接手自己的角色」：同一台(同帳號)上面已經直接回座位；換裝置或座位已經清掉的，輸入房號就自動送出「回來接手」申請，隊長按同意後接手空出來的座位(通常就是自己原本的角色) */
      if(m.st==='play'){var cd=apCd();if(cd>0)throw fail('剛剛才申請過，再等 '+Math.ceil(cd/1000)+' 秒才能再送出');return applyTo(s,m,nick)}
      if(m.st!=='wait')throw fail('這間房已經出發了，不能中途加入');
      if(cfg.needLogin&&N.user().anon)throw fail('這間房只開放登入的人加入');var n=1;
      function trySeat(){n++;if(n>cfg.perRoom)throw fail('這間房已經滿了（最多 '+cfg.perRoom+' 人）');var up={};up['mzRooms/'+s+'/seats/'+n]=uid;up['mzRooms/'+s+'/nick/'+n]=nick;up['mzRooms/'+s+'/card/'+n]=JSON.stringify(Object.assign(cardOf(prefHero([])),{r:0,a:1}));
        return N.update(up).then(function(){enter(s,c,n)},function(){return trySeat()})}
      return trySeat()})})})}

/* ---------- 等候室 ---------- */
/* ★ T1218gf 老師 12-28「連線時直接跑到選題庫畫面，應該是先進茶館」：上一局留下的「走出門口／準備完成」記號沒清，回到連線茶館就被當成已經準備出發。進房第一次看到房間資料時先清掉；一局結束時也各自清掉 */
var freshIn=false;
function cardFresh(r){if(!freshIn||!r||!r.meta||r.meta.st!=='wait')return;freshIn=false;var c=parse(r.card&&r.card[mySeat]);if(!c.k||!(c.g||c.r))return;c.g=0;c.r=0;r.card[mySeat]=JSON.stringify(c);writeMyCard(c)}
function enter(s,c,n){freshIn=true;idleSince=Date.now();slot=s;code=c;mySeat=n;mySid=Math.floor(N.now()/100)%1e7||1;sidAt=0;dead=false;rjDone();try{window.MZSocial&&window.MZSocial.room(c)}catch(e){}view='lobby';pick=null;cmp=null;lobReset();try{sessionStorage.setItem('mp_room',JSON.stringify({s:s,c:c,n:n}))}catch(e){}
  offs.push(N.on('mzRooms/'+s,function(r){if(slot===s&&code===c&&!leaving)onRoom(r)},function(){if(slot===s&&code===c&&!leaving)leaveLocal('你已經不在這間房了')}))}
function invUrl(){var u=new URL('../index.html',location.href);u.search='?mzroom='+code;u.hash='';return u.href}   /* ★ 12-20 邀請連結改走主遊戲(登入後自動進房，等級存進帳號)；location 是 muzha-test/game.html，../index.html＝主遊戲 */
function leaveLocal(m,quiet){INV='';code='';seatU={};try{window.MZSocial&&window.MZSocial.room('')}catch(e){}try{sessionStorage.removeItem('mp_room');sessionStorage.removeItem('mp_play')}catch(e){}offs.forEach(function(f){try{f()}catch(e){}});offs=[];slot=null;room=null;mySeat=0;lobStop();if(!started&&!quiet)home(m)}
function parse(s){try{return JSON.parse(s)||{}}catch(e){return {}}}
function isAsk(r,i){return !!(r.seats&&r.seats[i]&&r.card&&r.card[i]&&String(r.card[i]).indexOf('"q":')>0&&parse(r.card[i]).q)}   /* 還在等同意的申請人：先佔一個座位，但不算隊員 */
function humans(r){var a=[];for(var i=1;i<=4;i++)if(r.seats&&r.seats[i]&&!isAsk(r,i))a.push(i);return a}
function capSeat(r){for(var i=1;i<=4;i++)if(r.seats&&r.seats[i]===r.meta.host)return i;return humans(r)[0]||1}
/* 空位由誰選／誰操控：3 人→隊長；2 人→號碼小的空位歸隊長、號碼大的歸另一位；1 人→全部歸他 */
function chooser(r,seat){var hs=humans(r),em=[1,2,3,4].filter(function(i){return hs.indexOf(i)<0}),cap=capSeat(r);if(em.indexOf(seat)<0)return 0;
  if(hs.length<=1)return hs[0]||0;if(hs.length===3)return cap;var other=hs.filter(function(i){return i!==cap})[0];return em.indexOf(seat)===0?cap:other}
function seatCard(r,seat){var hs=humans(r);if(hs.indexOf(seat)>=0)return parse(r.card&&r.card[seat]);var ch=chooser(r,seat),c=parse(r.card&&r.card[ch]);return (c.ai&&c.ai[seat])||null}
function seatName(r,seat){return humans(r).indexOf(seat)>=0?(r.nick&&r.nick[seat]?NM.dec(r.nick[seat]):('玩家'+seat)):'電腦隊友'}
function dupMap(r){var m={};for(var i=1;i<=4;i++){var c=seatCard(r,i);if(c&&c.k)(m[c.k]=m[c.k]||[]).push(i)}return m}
function whyNot(r){var m=dupMap(r),k,i;for(i=1;i<=4;i++){var c=seatCard(r,i);if(!c||!c.k)return '還有位置沒選好角色'}
  for(k in m)if(m[k].length>1)return G.name(k)+'重複了：'+m[k].map(function(s){return seatName(r,s)+'('+s+'P)'}).join('、');
  var cap=capSeat(r),hs=cHum(r),w1=[],w2=[];
  hs.forEach(function(s){var c=parse(r.card[s]);if(!(c.g||c.r))w1.push(seatName(r,s));else if(s!==cap&&!c.r)w2.push(seatName(r,s))});
  if(w1.length)return '還在等 '+w1.join('、')+' 走出茶館門口';if(w2.length)return '還在等 '+w2.join('、')+' 按「準備完成」';return ''}
/* ---------- 茶館大廳(老師 12-13)：開房／加入後先進冒險者茶館；走出門口＝準備出發；在線的人都準備出發→每台自動開編組畫面 ----------
   狀態都看雲端房間資料，不另外加欄位：card/座位 那一筆多兩個記號 g(走出門口)、r(準備完成)；茶館裡的位置走原本的位置封包 p/座位，
   內容是「9:x,y,方向,左右,走動,坐哪張椅子」(9 不是座位號，進迷宮後的程式會自動略過)，2 秒報一次平安＝也是「我還在線上」。
   6 秒沒消息＝斷線(列表標示)；20 秒沒消息＝不列入「大家都準備好了沒」的計算，不會卡住其他人。 */
var TEA=window.__mzTea,inTea=false,inForm=false,lobT=null,seenL={},pT={},lobSent='',lobSentAt=0,lobPend=false,lobLast='500,910,1,1,0,0',prevG={},rdySig='',roomSig='',cntSig='',capPrev=0,takeAt=0,myK='';
function lobReset(){cardWant=null;choosing=false;inTea=false;inForm=false;seenL={};pT={};lobSent='';lobSentAt=0;lobPend=false;prevG={};rdySig='';roomSig='';cntSig='';capPrev=0;takeAt=0;myK='';if(lobT)clearInterval(lobT);lobT=setInterval(lobTick,125)}
function lobStop(){choosing=false;try{G.groveMpClose?.()}catch(e){}G.roomFormation(null);if(lobT){clearInterval(lobT);lobT=null}teaHide();ASK={};askDraw()}
function online(s){return s===mySeat||performance.now()-(seenL[s]||0)<12000}   /* ★ 12-20 老師「朋友很容易斷線」：學校無線網路常卡幾秒，斷線判定 6→12 秒、移出座位 20→45 秒 */
function counted(s){return s===mySeat||performance.now()-(seenL[s]||0)<45000}
function cHum(r){return humans(r).filter(counted)}
function allGo(r){var hs=cHum(r);return hs.length>0&&hs.every(function(s){var c=parse(r.card&&r.card[s]);return !!(c.g||c.r)})}
function stOf(r,s){var c=parse(r.card&&r.card[s]);if(!online(s))return ['斷線','off'];if(s===capSeat(r)&&(c.g||c.r))return [whyNot(r)?'隊長・等大家':'隊長・選關卡中','ok'];if(c.r)return ['準備完成','ok'];if(c.g)return allGo(r)?['選英雄中','pick']:['準備出發','go'];return ['在茶館','tea']}
function roster(){var r=room;if(!r||!r.meta)return [];var cap=capSeat(r);return humans(r).map(function(s){var st=stOf(r,s),c=parse(r.card&&r.card[s]);return {seat:s,name:seatName(r,s),k:c.k||'sword',st:st[0],c:st[1],me:s===mySeat,cap:s===cap}})}
function teaNote(){var r=room;if(!r)return '';var me=parse(r.card&&r.card[mySeat]),w=cHum(r).filter(function(s){var c=parse(r.card[s]);return s!==mySeat&&!(c.g||c.r)}).map(function(s){return seatName(r,s)});
  if(me.g)return w.length?'🚩 你準備出發了！還在等 '+w.join('、')+' 走出門口（走回茶館可以取消）':'🚩 大家都準備出發了！';
  return humans(r).length>1&&!w.length?'🚩 隊友都準備出發了，就等你！往下走出門口':'🚩 往下走出門口，進入英雄召集'}
function teaShow(back){if(!TEA||!TEA.net||!room)return false;var me=parse(room.card[mySeat]);myK=me.k;TEA.net({code:code,hero:me.k,pickHero:pickTeaHero,go:onDoor,roster:roster,note:teaNote,roomTx:function(){return '👥 邀請／離開房間'},menu:roomMenu,open:function(){return room&&room.meta?{on:!!room.meta.open,can:capSeat(room)===mySeat}:null},setOpen:setOpen,find:function(){findOpen('')},actSet:lobActSet,actOn:function(f){lobActCb=f;lobActSent=''},act:function(){return room&&room.act||{}},mySeat:function(){return mySeat},nameOf:function(s){return seatName(room,s)},cardOf:function(s){return parse(room&&room.card&&room.card[s])}});
  if(!inTea){G.roomFormation(null);inTea=true;hideUi();try{G.hideTitle()}catch(e){}TEA.open(function(){});if(back)TEA.comeIn();for(var s=1;s<=4;s++)if(s!==mySeat)pT[s]=0}return true}
function teaHide(){if(!inTea)return;inTea=false;try{G.hideTitle();TEA.net(null);if(TEA.isOpen())TEA.leave()}catch(e){}}
function pickTeaHero(k){
 if(!room||!inTea||started||inForm||G.owned().indexOf(k)<0)return
 var old=parse(room.card[mySeat]);if(old.r||old.g)return
 var c=cardOf(k);if(old.ai)c.ai=old.ai;lastHeroSet(k)
 c.r=0;c.g=0;rdySig='';writeMyCard(c)
}
function onDoor(o){if(!room||started)return;var c=parse(room.card[mySeat]);if(!c.k)return;c.g=o?1:0;c.r=0;room.card[mySeat]=JSON.stringify(c);writeMyCard(c);
  G.toast(o?'🚩 先選英雄，等隊友到齊再出發':'↩ 回到茶館，取消準備出發',2400);lobEval()}
function copyInv(row,tx,err){var u=invUrl();row.style.display='flex';tx.value=u;tx.focus();tx.select();
  var ok=function(){err.textContent='✅ 邀請連結複製好了，貼給朋友就可以'},no=function(){try{if(document.execCommand('copy'))return ok()}catch(e){}err.textContent='請長按（或全選）上面那一行連結，自己複製'};
  try{navigator.clipboard.writeText(u).then(ok,no)}catch(e){no()}}
/* 所有正常離房路徑共用同一筆請求。房號與座位確認後才寫入，避免舊畫面清掉新房。 */
var leaving=null
function exitUpdates(r,p,n,last){
 var up={}
 up[p+'seats/'+n]=null;up[p+'nick/'+n]=null;up[p+'card/'+n]=null
 if(last){
  up[p+'meta']=Object.assign({},r.meta,{st:'end',open:null,who:null})
  up['mzCodes/'+r.meta.code]=null
 }
 return up
}
async function releaseLobby(s,c,n,uid){
 var path='mzRooms/'+s,p=path+'/',deadline=Date.now()+12500
 for(;;){
  var r=await N.get(path)
  if(!r||!r.meta||r.meta.code!==c||r.meta.st==='end'||!r.seats||r.seats[n]!==uid)return
  if(r.meta.st!=='wait')throw fail('房間已經出發，請從迷宮離開')
  var last=humans(r).every(function(i){return i===n})
  if(!last||r.meta.host===uid){
   await N.update(exitUpdates(r,p,n,last))
   return
  }
  // 原房主剛離開，沿用房間原有的接任時限，接任後重新核對有沒有新玩家。
  if(Date.now()>deadline)throw fail('房主交接尚未完成，請再按一次離開')
  var ms=8100+Math.max(+r.meta.t0||0,+((r.w||{}).t)||0)-N.now()
  if(ms>0){G.toast('房主交接中，完成後會自動關房',Math.min(ms,8000));await new Promise(function(ok){setTimeout(ok,Math.min(ms,8100))});continue}
  var change={};change[p+'meta/host']=uid;await N.update(change)
 }
}
function exitLobby(quiet){
 if(leaving)return leaving
 if(slot==null||!mySeat||started)return Promise.resolve()
 var s=slot,c=code,n=mySeat
 leaving=releaseLobby(s,c,n,N.user().uid).then(function(){
  if(slot===s&&code===c)leaveLocal('',quiet)
 },function(err){
  leaving=null
  if(slot===s&&code===c){
   G.toast(err.mpMsg||'離房尚未完成，請確認連線後再試',3200)
   if($('mpErr'))$('mpErr').textContent=err.mpMsg||'離房失敗，請再試一次'
   N.get('mzRooms/'+s).then(function(r){if(!leaving&&slot===s&&code===c)onRoom(r)}).catch(function(){})
  }
  throw err
 }).finally(function(){leaving=null})
 return leaving
}
function leaveRoom(){return exitLobby(false).catch(function(){})}
G.exitLobby=function(){return exitLobby(true)}
/* ---------- 開放搜尋、申請加入(老師 12-13) ----------
   「茶館大廳上方有房間碼，旁邊可勾選 開放搜尋，以及搜尋茶館的按鍵」「搜尋視窗顯示開放搜尋的茶館、裡面有哪些玩家、還有幾個空位，有空位就可以按申請進入」
   「茶館中的玩家會收到『玩家暱稱 希望可以加入一起冒險』，60 秒內確認是否同意」「若拒絕，申請的玩家收到『該茶館暫時無法加入』，30 秒內無法再重複送出申請」
   做法(不用改雲端規則)：
   ・開放搜尋＝隊長在房間的公開資料 meta 多寫 open:1 和 who:「暱稱、暱稱」(meta 本來就是登入的人都讀得到)。搜尋＝把每一間房的 meta 讀一遍(最多 20 間)。
   ・申請＝先照平常的方式佔一個座位，但自己的 card 多一個記號 q(申請編號)：有 q 的座位不算隊員(humans 會略過)，不會進茶館、不會被算進「大家準備好了沒」。
   ・同意／拒絕＝房裡任何一位把答案寫在自己的 card：ans:{座位:[申請編號,'y' 或 'n']}。申請人看到 y 就把 q 拿掉(正式成為隊員)，看到 n 或 60 秒沒人理就自己退掉座位。
   ・拒絕或逾時後申請人還賴著不走：隊長那台把那個座位清掉。 */
var late=false,askN=0,ASK={},askEl=null,whoSent='',apQ=0,apAt=0,apT=null,apWho='',AP_WAIT=60000,AP_CD=30000;
function whoTx(r){return humans(r).map(function(s){var c=r.nick&&r.nick[s];return /^~[0-9a-z]{4}$/.test(c||'')?c:'~zzzz'}).join('、')}
function setOpen(v){if(!room||!room.meta)return;if(capSeat(room)!==mySeat){G.toast('只有隊長可以改「開放搜尋」',2000);return}
  var up={},p='mzRooms/'+slot+'/meta/';up[p+'open']=v?1:null;up[p+'who']=v?whoTx(room):null;room.meta.open=v?1:null;whoSent=v?whoTx(room):'';
  N.update(up).then(function(){G.toast(v?'🔍 已開放搜尋：別人可以在「搜尋茶館」看到這間並申請加入':'已關閉開放搜尋',2600)},function(){room.meta.open=v?null:1;G.toast('沒有設定成功，請再試一次',2000)})}
function apCd(){var t=0;try{t=+sessionStorage.getItem('mp_apcd')||0}catch(e){}return Math.max(0,t-Date.now())}
/* 搜尋視窗 */
function findOpen(msg){var inRoom=!!(slot&&room&&view==='lobby'),nowS=slot;view=inRoom?'lobby':'find';
  setHtml('<h2>🔍 搜尋茶館</h2><p class="hint">這些是現在線上、有打開「開放搜尋」的茶館。按「申請進入」後，對方 60 秒內同意，你就會進到他們的茶館成為隊友。</p><div id="mpFL" style="max-height:46vh;overflow:auto"><p class="hint">搜尋中…</p></div><div class="err" id="mpErr">'+esc(msg||'')+'</div><div class="row"><button class="b" id="mpFR">🔄 重新整理</button><button class="b w2" id="mpFX">'+(inRoom?'回茶館':'返回')+'</button></div>');
  $('mpFR').onclick=function(){findOpen('')};$('mpFX').onclick=function(){if(apT){clearInterval(apT);apT=null}if(inRoom)hideUi();else home('')};
  var n=Math.max(1,cfg.maxRooms|0),got=[],left=n,i;
  function done(){if(--left>0)return;var L=$('mpFL');if(!L)return;got.sort(function(a,b){return a.s-b.s});
    if(!got.length){L.innerHTML='<p class="hint" style="text-align:center;margin:18px 0">現在沒有開放搜尋的茶館。<br>可以自己開一間新房間，在茶館上方勾選「開放搜尋」等別人來。</p>';return}
    L.innerHTML=got.map(function(g){var names=whoNames(g.m.who),c=names.length,free=Math.max(0,cfg.perRoom-c),play=g.m.st==='play';
      return '<div class="row" style="justify-content:space-between;border:2px solid #e6cf9a;border-radius:12px;padding:6px 10px;margin:5px 0;background:#fffaf0"><div style="text-align:left;min-width:0"><b>🍵 '+names.map(esc).join('、')+'</b><br><small>'+c+' 個人・'+(free?'還有 '+free+' 個空位':'已經滿了')+'・'+(play?'迷宮探索中':'在茶館準備中')+'</small></div><button class="b go mpAp" data-s="'+g.s+'"'+(free?'':' disabled')+'>'+(!free?'滿了':play?'申請中途加入':'申請進入')+'</button></div>'}).join('');
    [].forEach.call(L.querySelectorAll('.mpAp'),function(b){b.onclick=function(){var g=got.filter(function(x){return String(x.s)===b.dataset.s})[0];if(!g||busy)return;
        var cd=apCd();if(cd>0){$('mpErr').textContent='剛剛才申請過，再等 '+Math.ceil(cd/1000)+' 秒才能再送出申請';return}
        if(inRoom&&slot===nowS){if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='離開這間並申請';$('mpErr').textContent='申請加入別的茶館，要先離開現在這間房。再按一次就會離開並送出申請。';return}}
        busy=true;$('mpErr').textContent='送出申請中…';
        var pre=inRoom&&slot===nowS?leaveQuiet():Promise.resolve();
        pre.then(function(){return applyTo(g.s,g.m,myNick())}).then(function(){busy=false},function(e){busy=false;findOpen(e&&e.mpMsg?e.mpMsg:'沒有送出成功，請再試一次')})}})}
  for(i=0;i<n;i++)(function(s){N.get('mzRooms/'+s+'/meta').then(function(m){if(m&&m.open&&m.who&&codeMine(m.code)&&m.st!=='end'&&m.exp>N.now()&&String(s)!==String(nowS))got.push({s:String(s),m:m});done()},function(){done()})})(i)}
function leaveQuiet(){return exitLobby(true)}
/* 申請人這一邊 */
var ownC='',ownT0=0;
function applyTo(s,m,nick){if(m.st==='play'&&!G.routes().trees.some(t=>t[0]===(parse(m.cfg).route?.tree||'bamboo')))throw fail('請先解鎖這個幻境');var uid=N.user().uid,n=1,q=Math.floor(1000+Math.random()*9000);
  if(cfg.needLogin&&N.user().anon)throw fail('這間茶館只開放登入的人加入');
  /* ★ 連線修正：自動重新加入只坐回自己原本的座位(＝自己的角色)，不會去佔電腦隊友的位置 */
  var ord=[],oi=0,i2,own=m.st==='play'?snSeat(m,nick):0;if(own&&ownC!==m.code){ownC=m.code;ownT0=Date.now()}var ownW=own&&Date.now()-ownT0<45000;if(ownW)ord.push(own);else if(rjCode&&rjSeat>=1&&rjSeat<=4){ord.push(rjSeat);for(i2=1;i2<=cfg.perRoom;i2++)if(i2!==rjSeat)ord.push(i2)}else{for(i2=2;i2<=cfg.perRoom;i2++)ord.push(i2);if(m.st==='play')ord.push(1)}   /* ★ T1218ej 進行中的房：原本坐 1 號位(開房的人)斷線後也要能回來 */
  function trySeat(){n=ord[oi++];if(!n){var fe=fail(m.st==='play'?(own&&!ownW?'你的座位還有人在用：如果遊戲還開在別的分頁或另一台平板，請先把那邊關掉。這裡會自動再試，不用重打房號':'座位還沒空出來：隊長那台最慢約 15 秒會把你的座位空出來，這裡會自動再試，不用重打房號'):'這間茶館剛剛滿了，換一間試試');if(m.st==='play')fe.mpWait=1;throw fe}var up={},p='mzRooms/'+s+'/';up[p+'seats/'+n]=uid;up[p+'nick/'+n]=nick;up[p+'card/'+n]=JSON.stringify(Object.assign(cardOf(prefHero([])),{r:0,a:1,q:q}));
    return N.update(up).then(function(){applyWait(s,m.code,n,q,m.who)},function(){return trySeat()})}
  return trySeat()}
function applyWait(s,c,n,q,who){slot=s;code=c;mySeat=n;view='apply';apQ=q;apAt=Date.now();apWho=whoNames(who).join('、');room=null;
  setHtml('<h2>🍵 等對方同意…</h2><p style="font-size:17px;margin:10px 0">已經把申請送給 <b>'+esc(apWho)+'</b> 的茶館。</p><p class="hint">對方同意後，你會直接進到他們的茶館成為隊友。<br>還要等 <b id="mpApS">60</b> 秒；超過時間沒有回應，申請會自動取消。</p><div class="row"><button class="b w2" id="mpApX">取消申請</button></div>');
  $('mpApX').onclick=function(){applyEnd('',true)};
  if(rjCode){rjDraw('🔁 重新加入中…','已經送出「回來接手」，等隊長那台同意（通常幾秒就好）。','房號 '+c+'：會接回你原本的角色。');view='apply'}
  if(apT)clearInterval(apT);apT=setInterval(function(){var left=AP_WAIT-(Date.now()-apAt),e=$('mpApS');if(e)e.textContent=Math.max(0,Math.ceil(left/1000));if(left<=-2000)applyEnd('該茶館暫時無法加入')},250);
  offs.push(N.on('mzRooms/'+s,onApply,function(){applyEnd('該茶館暫時無法加入',false,true)}))}
function onApply(r){if(view==='applyIn'){room=r;if(r&&r.meta&&r.meta.st==='play'){var cc=parse(r.meta.cfg);if(cc.h&&cc.h[mySeat-1])applyIn(true)}return}
  if(view!=='apply')return;room=r;var uid=N.user().uid;
  if(!r||!r.meta||!r.seats||r.seats[mySeat]!==uid)return applyEnd('該茶館暫時無法加入',false,true);
  if(r.meta.st==='end')return applyEnd('該茶館暫時無法加入',true);
  for(var o=1;o<=4;o++){if(o===mySeat||!r.seats[o]||r.seats[o]!==r.meta.host)continue;var a=parse(r.card&&r.card[o]).ans;   /* ★ 12-20 只認隊長的同意(隊員不能自己放人進來) */if(a&&a[mySeat]&&a[mySeat][0]===apQ){if(a[mySeat][1]==='y')return applyOk(r);return applyEnd('該茶館暫時無法加入',false,false,true)}}}
function applyOk(r){if(apT){clearInterval(apT);apT=null}view='applyIn';var c=parse(r.card&&r.card[mySeat]);delete c.q;var play=r.meta.st==='play';
  if(play){setHtml('<h2>🎉 對方同意了！</h2><p style="font-size:17px;margin:10px 0">正在進入他們的迷宮…</p><p class="hint">你會用自己的英雄加入隊伍（英雄重複時，接手原本那位）。</p>');apT=setTimeout(function(){apT=null;if(view==='applyIn'){view='apply';applyEnd('進入迷宮沒有成功，請再申請一次',true)}},20000)}
  writeMyCard(c).then(function(){if(!play)applyIn(false)})}
function applyIn(play){if(view!=='applyIn')return;if(apT){clearTimeout(apT);clearInterval(apT);apT=null}var s=slot,cd=code,n=mySeat;view='lobby';offs.forEach(function(f){try{f()}catch(e){}});offs=[];hideUi();
  rjDone();if(play){try{sessionStorage.setItem('mp_play',cd+':'+n)}catch(e){}late=true}   /* 當成「重新連上」：先由電腦代打，等隊長把角色交給我 */
  enter(s,cd,n);G.toast(play?'🎉 中途加入！正在把角色接過來…':'🎉 對方同意了！歡迎加入茶館',3000)}
function applyEnd(msg,noCd,gone,rej){if(view!=='apply')return;view='find';if(apT){clearInterval(apT);apT=null}var s=slot,n=mySeat;
  offs.forEach(function(f){try{f()}catch(e){}});offs=[];slot=null;room=null;mySeat=0;
  if(!noCd){try{sessionStorage.setItem('mp_apcd',String(Date.now()+AP_CD))}catch(e){}}
  var nx=rjCode?function(){rjFail(rej?'隊長那台沒有同意這次的加入':'隊長那台還沒有回應（可能也在斷線中）',rej?1:0)}:function(){findOpen(msg?msg+(noCd?'':'（30 秒後才能再送出申請）'):'已取消申請')};
  if(gone||!s||!n)return nx();var up={},p='mzRooms/'+s+'/';up[p+'seats/'+n]=null;up[p+'nick/'+n]=null;up[p+'card/'+n]=null;N.update(up).then(nx,nx)}
/* 茶館裡的人這一邊：看到有人申請→跳出「○○ 希望可以加入一起冒險」，60 秒內按同意或拒絕 */
function askScan(r){var now=performance.now(),s,o;
  for(s=1;s<=4;s++){if(!isAsk(r,s)){if(ASK[s])delete ASK[s];continue}var q=parse(r.card[s]).q;
    if(!ASK[s]||ASK[s].q!==q){ASK[s]={q:q,at:now,name:r.nick&&r.nick[s]?NM.dec(r.nick[s]):'玩家',done:'',kick:0};if(started&&isHost&&((freed[s]&&goneNick[s]&&ASK[s].name===goneNick[s])||(hum[s-1]&&uid0[s]&&r.seats[s]===uid0[s])))(function(ss){setTimeout(function(){try{askAnswer(ss,'y');G.toast('🔁 '+ASK[ss].name+' 回來接手自己的角色',3000)}catch(e){}},300)})(s)}
    for(o=1;o<=4;o++){if(o===s||!r.seats[o]||isAsk(r,o))continue;var a=parse(r.card&&r.card[o]).ans;if(a&&a[s]&&a[s][0]===q&&!ASK[s].done){ASK[s].done=a[s][1];ASK[s].doneAt=now}}}
  var me=parse(r.card&&r.card[mySeat]);if(me.ans){var ch=false,k;for(k in me.ans)if(!isAsk(r,+k)||parse(r.card[k]).q!==me.ans[k][0]){delete me.ans[k];ch=true}
    if(ch){if(!Object.keys(me.ans).length)delete me.ans;r.card[mySeat]=JSON.stringify(me);writeMyCard(me)}}
  askDraw()}
function amCap(){return started?isHost:capSeat(room)===mySeat}
/* 出發之後：名片有變就看一下有沒有人申請；隊長那台把同意進來的人登記成真人(改 meta/cfg 的 h)，每台照著把那位電腦隊友改成由他操控 */
function lateScan(){if(!room||!started)return;try{askScan(room)}catch(e){}if(!isHost)return;for(var s=1;s<=4;s++)if(room.seats&&room.seats[s]&&seatReady(s)&&!isAsk(room,s)&&!hum[s-1]&&parse(room.card&&room.card[s]).k){var c=parse(room.meta.cfg),h=hum.slice();h[s-1]=1;c.h=h;c.m=mMap(h,c.m);if(c.v)delete c.v[s];var str=JSON.stringify(c),up={};up['mzRooms/'+slot+'/meta/cfg']=str;room.meta.cfg=str;N.update(up).catch(function(){});lateApply(s)}}
function lateApply(s){if(hum[s-1])return;hum[s-1]=1;mgr[s]=s;seen[s]=performance.now();on[s]=1;if(room&&room.seats&&room.seats[s])uid0[s]=room.seats[s];
  if(isHost){var H=ctl[s];if(H&&H!==s){ctl[s]=0;if(ctl[H]===0)ctl[H]=H}applyCtl()}
  if(s!==mySeat)G.toast('🙋 '+seatName(room,s)+' 中途加入了，接手 '+G.name(team[s-1]),3600)}
function askCur(){var now=performance.now();for(var s=1;s<=4;s++)if(ASK[s]&&!ASK[s].done&&now-ASK[s].at<AP_WAIT)return s;return 0}
function askAnswer(s,v){var a=ASK[s];if(!a||a.done||!room)return;a.done=v;a.doneAt=performance.now();var me=parse(room.card&&room.card[mySeat]);me.ans=me.ans||{};me.ans[s]=[a.q,v];room.card[mySeat]=JSON.stringify(me);writeMyCard(me);
  G.toast(v==='y'?'✅ 同意了！'+a.name+' 馬上就會進來':'已婉拒 '+a.name+' 的申請',2400);askDraw()}
function askDraw(){var s=askCur();if(!s){if(askEl)askEl.style.display='none';return}
  if(!askEl){askEl=document.createElement('div');askEl.id='mpAsk';askEl.style.cssText='position:fixed;left:50%;top:max(64px,12%);transform:translateX(-50%);z-index:99995;max-width:92vw;background:linear-gradient(#fffdf5,#fff3d6);border:4px solid #f2b632;border-radius:16px;box-shadow:0 0 0 3px #8a5a12,0 8px 24px rgba(0,0,0,.45);padding:10px 14px;text-align:center;color:#3b2a10;font-family:"Microsoft JhengHei UI","Microsoft JhengHei","PingFang TC","Noto Sans TC",system-ui,sans-serif';
    askEl.addEventListener('pointerdown',function(e){e.stopPropagation()});document.body.appendChild(askEl)}
  var a=ASK[s],left=Math.max(0,Math.ceil((AP_WAIT-(performance.now()-a.at))/1000));
  if(askEl.dataset.k!==s+'.'+a.q){askEl.dataset.k=s+'.'+a.q;askEl.innerHTML='<div style="font-size:17px;font-weight:800;margin-bottom:6px">🙋 <span id="mpAskN"></span> 希望可以加入一起冒險</div><div style="display:flex;gap:10px;justify-content:center;align-items:center"><button id="mpAskY" style="min-width:96px;min-height:46px;border-radius:12px;border:3px solid #2e7d32;background:linear-gradient(#b9f6a5,#6fd15a);font-weight:800;font-size:16px;cursor:pointer;font-family:inherit">同意</button><button id="mpAskN2" style="min-width:96px;min-height:46px;border-radius:12px;border:3px solid #9a6b3a;background:#fff;font-weight:800;font-size:16px;cursor:pointer;font-family:inherit">拒絕</button><span style="font-size:13px;color:#7a5a20">剩 <b id="mpAskS"></b> 秒</span></div>';
    askEl.querySelector('#mpAskN').textContent=a.name;askEl.querySelector('#mpAskY').onclick=function(){askAnswer(s,'y')};askEl.querySelector('#mpAskN2').onclick=function(){askAnswer(s,'n')};try{G.sfx&&G.sfx('sel')}catch(e){}}
  askEl.querySelector('#mpAskS').textContent=left;askEl.style.display='block'}
function askTick(){var now=performance.now(),s,any=false;for(s=1;s<=4;s++){var a=ASK[s];if(!a)continue;any=true;
    /* 60 秒沒人回答：當作拒絕(由隊長那台寫答案)；拒絕後 5 秒還佔著座位：隊長把座位清掉 */
    if(!a.done&&now-a.at>=AP_WAIT&&amCap())askAnswer(s,'n');
    if(a.done==='n'&&!a.kick&&now-(a.doneAt||now)>5000&&amCap()){a.kick=1;var up={};up['mzRooms/'+slot+'/seats/'+s]=null;(function(a){N.update(up).catch(function(){a.kick=0;a.doneAt=performance.now()})})(a)}}
  if(any||(askEl&&askEl.style.display!=='none'))askDraw()}
/* 在茶館裡點上方「房號」：看房號、複製邀請連結、離開房間 */
function roomMenu(){if(!room||started||inForm)return;var n=humans(room).length;
  setHtml('<h2>👥 連線房間</h2><div class="row">房號 <span class="code">'+esc(code)+'</span><button class="b" id="mpInv">📋 複製邀請連結</button>'+(window.MZSocial?'<button class="b go" id="mpFr">📨 邀請好友</button>':'')+'</div><div class="row" id="mpInvRow" style="display:none"><input id="mpInvTx" readonly style="flex:1;min-width:0;font-size:14px;text-align:left"></div>'+
    '<p class="hint">把房號或連結傳給朋友（最多 '+cfg.perRoom+' 人，不用登入）。現在房裡有 '+n+' 個人。<br>大家都逛完、走出茶館門口，就會一起選英雄出發。</p><div class="err" id="mpErr"></div>'+
    '<div class="row"><button class="b go" id="mpBack">回茶館</button><button class="b w2" id="mpLeave">'+(capSeat(room)===mySeat&&n<2?'關閉房間':'離開房間')+'</button></div>');
  $('mpInv').onclick=function(){copyInv($('mpInvRow'),$('mpInvTx'),$('mpErr'))};$('mpInvTx').onkeydown=function(e){e.stopPropagation()};
  if($('mpFr'))$('mpFr').onclick=function(){hideUi();window.MZSocial.open('inv')};
  $('mpBack').onclick=hideUi;$('mpLeave').onclick=leaveRoom}
function backToTea(){var c=parse(room.card[mySeat]);c.g=0;c.r=0;room.card[mySeat]=JSON.stringify(c);writeMyCard(c);pick=null;cmp=null;lobEval()}
/* 每 1/8 秒：送我的位置(或報平安)、看誰斷線了、隊長不見了就由座位最前面的人接手 */
/* ★ T1218ep 老師 12-23「茶館中的玩家之間也要能有互動選單，可以加好友和交易」：大廳裡每個人把自己的好友碼和交易狀態寫在自己的 act/<座位>(每人只能寫自己的；開局後這欄才給出手用，開局前的舊資料遊戲端會略過) */
var lobActQ=null,lobActSent='',lobActAt=0,lobActBusy=false,lobActCb=null;
function lobActSet(d){lobActQ='L'+String(d).slice(0,298);lobActPump()}
function lobActPump(){if(lobActBusy||lobActQ==null||started&&(!restPoint||actPending)||!slot||dead||leaving)return;var now=performance.now();if(now-lobActAt<140){setTimeout(lobActPump,150);return}var d=lobActQ;lobActQ=null;if(d===lobActSent)return;lobActBusy=true;lobActAt=now;var up={};up['mzRooms/'+slot+'/act/'+mySeat]={d:d,t:N.ts()};N.update(up).then(function(){lobActBusy=false;lobActSent=d;if(lobActQ!=null)lobActPump()},function(){lobActBusy=false;if(lobActQ==null)lobActQ=d;setTimeout(lobActPump,500)})}
function lobTick(){if(dead||leaving||started||!slot||!room||!room.meta||idleCheck())return;var now=performance.now();try{cardHeal(now)}catch(e){}
  if(inTea&&TEA.isOpen())lobLast=TEA.pkt();
  if(!lobPend){var d='9:'+lobLast;if(emoOut){if(now-emoOut.at>1500)emoOut=null;else d+='|E'+emoOut.i+'.'+emoOut.q}
    if((d!==lobSent&&now-lobSentAt>=110)||now-lobSentAt>2000){lobSent=d;lobSentAt=now;lobPend=true;var wd=d;if(now-sidAt>=1900){sidAt=now;wd='9:'+lobLast+'|7:'+mySid+d.slice(2+lobLast.length)}var up={};up['mzRooms/'+slot+'/p/'+mySeat]={d:wd,t:N.ts()};N.update(up).then(function(){lobPend=false;var t9=performance.now();if(t9-lobOkAt>6000)lobGapAt=t9;lobOkAt=t9},function(){lobPend=false;lobSent=''})}}
  var sg=humans(room).map(function(s){return s+(online(s)?'a':counted(s)?'b':'c')}).join('');if(sg!==cntSig){cntSig=sg;lobEval()}
  askTick();try{lobSweep(now)}catch(e){}
  var capIn=0,s;for(s=1;s<=4;s++)if(room.seats&&room.seats[s]===room.meta.host)capIn=s;
  if((!capIn||!counted(capIn))&&cHum(room)[0]===mySeat&&!taking&&now-takeAt>2500&&N.now()-(+room.meta.t0||0)>8500){taking=true;takeAt=now;var u2={};u2['mzRooms/'+slot+'/meta/host']=N.user().uid;N.update(u2).then(function(){taking=false},function(){taking=false})}}
function lobPos(r){var now=performance.now(),s;sidSee(r.p&&r.p[mySeat]);if(dead||!slot)return;for(s=1;s<=4;s++){if(s===mySeat)continue;var has=r.seats&&r.seats[s]&&!isAsk(r,s),o=r.p&&r.p[s];
    if(!has){if(seenL[s]!=null){delete seenL[s];delete pT[s];if(TEA&&TEA.peer)TEA.peer(s,null)}continue}
    if(seenL[s]==null)seenL[s]=now;
    if(o&&o.t!==pT[s]){if(pT[s]!=null&&pT[s]!==0||o.t>=(+r.meta.t0||0))seenL[s]=now;pT[s]=o.t;var d=String(o.d),m=/^9:([0-9,]+)/.exec(d);
      if(m&&inTea&&TEA.peer){var c=parse(r.card&&r.card[s]);TEA.peer(s,c.k||'sword',seatName(r,s),m[1])}
      var e=/\|E(\d{1,2})\.(\d{1,2})$/.exec(d);if(e&&emoIn[s]!==e[2]){emoIn[s]=e[2];try{if(window.__mzEmo&&inTea)window.__mzEmo.recv(s,'s'+s,+e[1])}catch(x){}}}
    if(inTea&&TEA.peer&&!online(s))TEA.peer(s,null)}}
/* 依照房間資料決定這台現在該看到什麼：茶館、還是編組畫面 */
function lobEval(){var r=room;if(!r||!r.meta||started||!slot)return;var me=parse(r.card&&r.card[mySeat]),ag=allGo(r),s,cap=capSeat(r);
  if(cap===mySeat&&r.meta.open){var who=whoTx(r);if(r.meta.who!==who&&whoSent!==who){whoSent=who;var uw={};uw['mzRooms/'+slot+'/meta/who']=who;N.update(uw).catch(function(){whoSent=''})}}
  if(capPrev&&cap!==capPrev){var tx=cap===mySeat?'原本的隊長離開了：現在由你當隊長':'原本的隊長離開了，隊長換成 '+seatName(r,cap)+'（'+cap+'P）';G.toast(tx,4200);if(inForm)msgT=tx}capPrev=cap;
  for(s=1;s<=4;s++){var hs=r.seats&&r.seats[s],c=parse(r.card&&r.card[s]),g=hs?((c.g||c.r)?1:0):-1;
    if(s!==mySeat&&inForm&&prevG[s]===1&&g===0)msgT=seatName(r,s)+' 回茶館了，等他再走出門口';
    if(s!==mySeat&&inForm&&prevG[s]>=0&&g===-1)msgT=(prevN[s]||(s+'P'))+' 離開了房間';
    prevG[s]=g;if(hs)prevN[s]=seatName(r,s)}
  if(me.r&&rdySig&&humans(r).join('')!==rdySig){me.r=0;r.card[mySeat]=JSON.stringify(me);writeMyCard(me);msgT='隊伍有變動，請再按一次「準備完成」'}
  if(!TEA||!TEA.net){if(me.k&&!me.g){me.g=1;r.card[mySeat]=JSON.stringify(me);writeMyCard(me)}inForm=true}
  else if(!me.g&&!me.r){inForm=false;pick=null;cmp=null;if(!inTea)teaShow(true);else if(myK!==me.k){teaShow();TEA.refresh()}}
  else if(!inForm){inForm=true;teaHide();pick=null;cmp=null;msgT=''}

  if(inForm){teaHide();if(cmp)renderCmp();else if(pick&&pick.settings)renderSettings();else renderLobby()}}
var prevN={};
/* ★ 12-19 老師「有人按準備好但是判定沒有準備好導致無法出發」：網路不穩時「準備完成」可能沒真的寫到雲端，自己畫面卻顯示已準備，隊長那台按出發時讀雲端判定沒準備。
   ⇒ 寫入失敗自動重試 3 次；已按準備完成的人每 4 秒到雲端核對一次，雲端沒有就再寫一次。 */
var cardWant=null,cardChkAt=0;
function writeMyCard(c,tries){c.realm=G.realmProgress();cardWant=JSON.stringify(c);var up={};up['mzRooms/'+slot+'/card/'+mySeat]=cardWant;tries=tries|0;
 return N.update(up).catch(function(){if(tries<3&&slot&&!started)setTimeout(function(){if(cardWant===up['mzRooms/'+slot+'/card/'+mySeat])writeMyCard(parse(cardWant),tries+1)},1500);else{msgT='網路不穩：你的「準備」狀態沒送出去，請再按一次';try{G.toast(msgT,3500)}catch(e){}}})}
function cardHeal(now){if(!inForm||started||!slot||!cardWant||now-cardChkAt<4000)return;cardChkAt=now;var want=parse(cardWant);if(!want.r)return;
 N.get('mzRooms/'+slot+'/card/'+mySeat).then(function(v){if(started||!cardWant)return;var cur=parse(v);if(!cur.r&&parse(cardWant).r){var up={};up['mzRooms/'+slot+'/card/'+mySeat]=cardWant;N.update(up).catch(function(){})}}).catch(function(){})}
/* 我負責的電腦隊友：沒選的自動補一位沒人用的；不歸我的清掉 */
function fixMyAi(r){var c=parse(r.card&&r.card[mySeat]);if(!c.k)return false;var ai=c.ai||{},ch=false,used=[],i,s;
  /* 我的英雄如果還是系統預設的(a:1)，又跟座位比我前面的人撞到：自動換一位沒人用的(大家一進茶館就不會全部同一位)。親手選過的不動 */
  if(c.a){var hs0=humans(r),tk=[],clash=false;hs0.forEach(function(q){if(q===mySeat)return;var k=parse(r.card&&r.card[q]).k;if(k){tk.push(k);if(q<mySeat&&k===c.k)clash=true}});
    if(clash){var nk=firstHero(tk);if(nk!==c.k){var n2=cardOf(nk);n2.a=1;n2.r=0;if(c.g)n2.g=1;if(c.ai)n2.ai=c.ai;writeMyCard(n2);return true}}}
  for(i=1;i<=4;i++){var sc=seatCard(r,i);if(sc&&sc.k)used.push(sc.k)}
  for(s in ai)if(chooser(r,+s)!==mySeat){delete ai[s];ch=true}
  /* 系統自動補的(a:1)如果撞到別人選的角色，自動讓開換一位；玩家親手選的不動(照規則標示重複，讓隊伍自己商量) */
  for(i=1;i<=4;i++)if(chooser(r,i)===mySeat&&ai[i]&&ai[i].a&&used.filter(function(x){return x===ai[i].k}).length>1){used.splice(used.indexOf(ai[i].k),1);delete ai[i]}
  for(i=1;i<=4;i++)if(chooser(r,i)===mySeat&&!ai[i]){var k=firstHero(used);ai[i]=cardOf(k);ai[i].a=1;used.push(k);ch=true}
  if(ch){c.ai=ai;if(!Object.keys(ai).length)delete c.ai;writeMyCard(c)}return ch}
var seatU={};   /* ★ 12-20 老師「東西歸誰」：開局後每個座位是誰(雲端身分)。同一個人斷線回來＝接回自己的東西；換成別人坐＝前一個人撿的裝備、口袋、沒選的祝福不給新來的人 */
function seatWatch(r){if(!started||!isHost||!r||!r.seats)return;for(var z=1;z<=4;z++){var u=r.seats[z]||'';if(u&&seatU[z]&&u!==seatU[z]){try{G.eng.seatNew(z)}catch(e){}try{pockets[z]=[null,null,null]}catch(e){}owedR[z]='';owed[z]=0;try{G.toast('🔄 '+z+'P 換人了：前一位玩家的東西保留給他本人，新的人用不了',2600)}catch(e){}}if(u)seatU[z]=u}}
function onRoom(r){room=r;try{seatWatch(r)}catch(e){}if(started){try{if(r&&r.meta&&r.meta.st==='wait'&&!isHost&&!backDone&&G.S&&!G.S.mpOver){backDone=true;overKeep();G.eng.over(false,false,null,1)}}catch(e){}return}
  if(!r||!r.meta||!r.seats||r.seats[mySeat]!==N.user().uid){return leaveLocal(r&&r.meta&&r.meta.st==='end'?'房間已經關閉':'你已經不在這間房了')}
  if(r.meta.st==='end')return leaveLocal('隊長關閉了房間');
  try{if(lobActCb)lobActCb(r.act||{},humans(r))}catch(e){}
  if(isAsk(r,mySeat)){var gp='mzRooms/'+slot+'/',gu={};gu[gp+'seats/'+mySeat]=null;gu[gp+'nick/'+mySeat]=null;gu[gp+'card/'+mySeat]=null;N.update(gu).catch(function(){});return leaveLocal('加入申請已經取消，請再申請一次')}
  if(r.meta.st==='play'&&r.meta.cfg)return startGame(r);
  cardFresh(r);
  askScan(r);
  if(fixMyAi(r))return;
  lobPos(r);var sg=JSON.stringify([r.meta,r.seats,r.nick,r.card]);if(sg===roomSig)return;roomSig=sg;   /* 只有位置在變的時候不重畫畫面 */
  lobEval()}
function renderSettings(){G.roomFormation(null);var r=room,cap=capSeat(r),iAmCap=cap===mySeat,dm=dupMap(r),why=whyNot(r),me=parse(r.card[mySeat]),h='';
  var sf=$('mpSeed'),sv=sf&&document.activeElement===sf?sf.value:null,ag=allGo(r);
  h+='<h2>🧭 房間設定與隊伍比較</h2><div class="row">房號 <span class="code">'+esc(code)+'</span><button class="b" id="mpInv">📋 複製邀請連結</button><span class="hint">把房號或連結傳給朋友（最多 '+cfg.perRoom+' 人，不用登入）</span></div><div class="row" id="mpInvRow" style="display:none"><input id="mpInvTx" readonly style="flex:1;min-width:0;font-size:14px;text-align:left"></div><div class="cards">';
  for(var i=1;i<=4;i++){var c=seatCard(r,i),hum=humans(r).indexOf(i)>=0,ch=chooser(r,i),dup=c&&c.k&&dm[c.k].length>1,rc=hum?parse(r.card[i]):null;
    h+='<div class="cd'+(i===mySeat?' me':'')+(dup?' dup':'')+'" data-seat="'+i+'"><div class="pn">'+i+'P　'+esc(seatName(r,i))+'</div>'+
      (c&&c.k?sprite(c.k)+'<div class="hn">'+esc(G.name(c.k))+'</div><div class="lv">Lv.'+(c.lv|0)+'　血 '+(c.hp|0)+'　攻 '+(c.atk|0)+'</div>':'<div class="sp"></div><div class="hn">還沒選</div>')+
      '<div>'+(i===cap?'<span class="tag cap">隊長</span> ':'')+(i===mySeat?'<span class="tag ok">我</span> ':'')+(!hum?'<span class="tag ai">電腦'+(ch?'・'+esc(seatName(r,ch))+'選':'')+'</span> ':'')+
      (hum?(function(st){return '<span class="tag st_'+st[1]+'" data-st="'+i+'">'+(i===cap&&st[1]==='pick'&&!whyNot(r)?'可以出發':st[0])+'</span> '})(stOf(r,i)):'')+(dup?'<span class="tag dupT">角色重複</span>':'')+'</div></div>'}
  h+='</div><div class="row">難度 '+[1,2,3].map(function(k){return '<button class="b '+((r.meta.ring||1)===k?'':'w2')+'" data-ring="'+k+'"'+(iAmCap?'':' disabled')+'>'+['','簡單','普通','困難'][k]+'</button>'}).join('')+(iAmCap?'':'<span class="hint">（隊長決定）</span>')+
     '　地圖 '+(iAmCap?'<input id="mpSeed" inputmode="numeric" maxlength="8" size="9" placeholder="隨機" value="'+(r.meta.seed>=1e7?r.meta.seed:'')+'"><button class="b w2" id="mpSeedR">🎲 隨機</button>':'<b id="mpSeedV">'+(r.meta.seed>=1e7?'編號 '+r.meta.seed:'🎲 隨機（出發時抽）')+'</b>')+'</div>';
  h+='<div class="row"><button class="b" id="mpPick">回英雄召集</button>'+
     (iAmCap?'<button class="b go" id="mpGo"'+(why?' disabled':'')+'>選擇種子與關卡</button>':'<button class="b '+(me.r?'w2':'go')+'" id="mpRdy"'+(ag||me.r?'':' disabled')+'>'+(me.r?'取消準備':'準備完成')+'</button>')+
     (TEA&&TEA.net?'<button class="b w2" id="mpTea">🍵 回茶館</button>':'')+'<button class="b w2" id="mpLeave">'+(iAmCap&&humans(r).length<2?'關閉房間':'離開房間')+'</button></div>';
  h+='<div class="why'+(why?'':' okk')+'" id="mpWhy">'+esc(why?(iAmCap?'還不能出發：':'')+why:(iAmCap?'大家都準備完成了，可以帶隊出發！':'大家都準備完成了，等隊長按「帶隊出發」'))+'</div><div class="err" id="mpErr">'+esc(msgT)+'</div>';
  h+='<p class="hint">四位英雄不能重複。點任何一張卡片可以看等級和能力；有紅框的是重複的角色，點下去可以並排比較、商量誰換。電腦隊友的角色由卡片上寫的那個人選。</p>';
  setHtml(h);msgT='';
  [].forEach.call(ui.querySelectorAll('.cd'),function(el){el.onclick=function(){var s=+el.getAttribute('data-seat'),c=seatCard(room,s);if(!c||!c.k){if(chooser(room,s)===mySeat||s===mySeat){pick={seat:s};renderPick()}return}
    var ds=dupMap(room)[c.k];cmp={seats:ds.length>1?ds:[s]};renderCmp()}});
  [].forEach.call(ui.querySelectorAll('[data-ring]'),function(b){b.onclick=function(){var m=Object.assign({},room.meta,{ring:+b.getAttribute('data-ring')}),up={};up['mzRooms/'+slot+'/meta/ring']=m.ring;room.meta=m;N.update(up).catch(function(){})   /* 只寫這一格：不會把剛改的別格蓋回去 */}});
  $('mpInv').onclick=function(){copyInv($('mpInvRow'),$('mpInvTx'),$('mpErr'))};
  $('mpInvTx').onkeydown=function(e){e.stopPropagation()};
  $('mpPick').onclick=function(){pick={seat:mySeat};renderPick()};
  if($('mpRdy'))$('mpRdy').onclick=function(){var c=parse(room.card[mySeat]);c.r=c.r?0:1;c.g=1;rdySig=c.r?humans(room).join(''):'';writeMyCard(c)};
  if($('mpTea'))$('mpTea').onclick=backToTea;
  if($('mpSeed')){var se=$('mpSeed'),setSeed=function(v){var m=Object.assign({},room.meta),up={};if(v)m.seed=v;else delete m.seed;up['mzRooms/'+slot+'/meta/seed']=v||null;room.meta=m;N.update(up).catch(function(){})};
    if(sv!=null){se.value=sv;se.focus()}se.onkeydown=function(e){e.stopPropagation();if(e.key==='Enter')se.blur()};
    se.onchange=function(){var v=se.value.replace(/\D/g,'');if(!v)return setSeed(0);v=+v;if(!(v>=1e7&&v<1e8)){$('mpErr').textContent='地圖編號是 8 個數字（第一個不是 0），空白就是隨機';return}setSeed(v)};
    $('mpSeedR').onclick=function(){se.value='';setSeed(0)}}
  if($('mpGo'))$('mpGo').onclick=depart;
  $('mpLeave').onclick=leaveRoom}
/* 換角色（自己的，或我負責的電腦隊友） */
function renderPick(){renderLobby(true)}
function renderLobby(reset){
 if(!room||started||!inForm)return
 if(choosing&&capSeat(room)===mySeat&&!whyNot(room))return
 choosing=false;try{G.groveMpClose?.()}catch(e){}
 var r=room,cap=capSeat(r),me=parse(r.card[mySeat]),dm=dupMap(r),why=whyNot(r),host=cap===mySeat
 function mine(s){return s===mySeat||chooser(room,s)===mySeat}
 if(!pick||!mine(pick.seat)){pick={seat:mySeat};reset=true}
 pick.settings=false
 var s=pick.seat
 var seats=[1,2,3,4].map(function(i){
  var c=seatCard(r,i)||{},ai=chooser(r,i)
  return {k:c.k,lv:c.lv|0,name:seatName(r,i),cap:i===cap,mine:mine(i),
   ready:!!(c.k&&(ai?parse(r.card[ai]).r||ai===cap&&parse(r.card[ai]).g:c.r||i===cap&&c.g)),dup:!!(c.k&&dm[c.k].length>1),status:ai?(mine(i)?'我選電腦':ai+'P選'):(i===mySeat?'我':stOf(r,i)[0])}
 })
 hideUi()
 G.roomFormation({seats:seats,target:s,code:code,reset:reset===true,
  action:host?'選擇種子與關卡':me.r?'取消準備':'準備完成',
  disabled:host?!!why:!me.r&&!allGo(r),
  message:msgT||(host?why||'全員到齊，可以出發！':me.r?(why||'大家都準備好了，等隊長 '+seatName(r,cap)+'（'+cap+'P）按「選擇種子與關卡」出發'):why||'按「準備完成」'),
  back:backToTea,
  settings:function(){pick.settings=true;renderSettings()},
  select:function(i){
   if(!mine(i)){G.roomFormation(null);cmp={seats:[i]};renderCmp();return}
   pick={seat:i};renderPick()
  },
  assign:function(k){
   if(!room||started||!mine(s)||G.owned().indexOf(k)<0)return
   var c=parse(room.card[mySeat])
   if(s===mySeat){var ai=c.ai;c=cardOf(k);if(ai)c.ai=ai}
   else{c.ai=c.ai||{};c.ai[s]=cardOf(k)}
   c.r=0;c.g=1;rdySig='';writeMyCard(c)
  },
  go:function(){
   if(!room||started)return
   if(capSeat(room)===mySeat){if(!whyNot(room))depart();return}
   var c=parse(room.card[mySeat])
   if(!c.r&&!allGo(room))return
   c.r=c.r?0:1;c.g=1;rdySig=c.r?humans(room).join(''):'';writeMyCard(c)
  }
 })
 msgT=''
}
/* 看能力／重複時並排比較 */
function renderCmp(){var r=room,ss=cmp.seats.filter(function(s){return seatCard(r,s)}),cs=ss.map(function(s){return seatCard(r,s)});if(!ss.length){cmp=null;return renderLobby()}
  var rows=[['等級','lv'],['血量','hp'],['攻擊','atk'],['特技','sp'],['速度','spd']],k0=cs[0].k,full=G.card(k0);
  var h='<h2>'+(ss.length>1?'角色重複：'+esc(G.name(k0))+'　並排比較':esc(seatName(r,ss[0]))+' 的 '+esc(G.name(k0)))+'</h2><table><tr><th></th>'+ss.map(function(s){return '<th>'+s+'P '+esc(seatName(r,s))+(humans(r).indexOf(s)<0?'<br><span class="hint">'+esc(seatName(r,chooser(r,s)))+' 選的</span>':'')+'</th>'}).join('')+'</tr>';
  rows.forEach(function(x){var mx=Math.max.apply(null,cs.map(function(c){return c[x[1]]|0}));h+='<tr><td>'+x[0]+'</td>'+cs.map(function(c){return '<td'+(ss.length>1&&(c[x[1]]|0)===mx?' class="hi"':'')+'>'+(c[x[1]]|0)+'</td>'}).join('')+'</tr>'});
  h+='<tr><td>技能</td><td colspan="'+ss.length+'">'+esc(full.s1||'')+'、'+esc(full.s2||'')+'　爆發：'+esc(full.bu||'')+'</td></tr></table>';
  h+='<p class="hint">'+(ss.length>1?'綠色＝比較高的那一邊。商量一下誰換角色吧！':'')+'裝備比較之後的版本再加。</p><div class="row">';
  var mine=ss.filter(function(s){return s===mySeat||chooser(r,s)===mySeat});
  mine.forEach(function(s){h+='<button class="b" data-sw="'+s+'">'+(s===mySeat?'我來換角色':'換 '+s+'P 電腦隊友的角色')+'</button>'});
  h+='<button class="b w2" id="mpBack">返回</button></div>';setHtml(h);
  $('mpBack').onclick=function(){cmp=null;renderLobby()};
  [].forEach.call(ui.querySelectorAll('[data-sw]'),function(b){b.onclick=function(){cmp=null;pick={seat:+b.getAttribute('data-sw')};renderPick()}})}
/* 隊長出發：按下去那一刻再向資料庫讀一次最新的，確認四位不同、大家都準備好 */
let choosing=false
function sharedRoutes(r,ring=2){
 const cleared=humans(r).map(i=>i===mySeat?G.realmProgress():(seatCard(r,i)?.realm|0))
 return G.routes(Math.min(G.realmProgress(),...cleared),ring)
}
function depart(){
 if(!room||busy||started||whyNot(room)||capSeat(room)!==mySeat)return
 choosing=true;G.roomFormation(null)
 /* ★ 12-19 老師「連線模式也要有選種子和題庫的頁面同單人模式」：改用單人的三步驟種子頁(科目與難度→探索設定→選擇種子)；舊的下拉表單留著當備援 */
 if(G.groveMp){hideUi();G.groveMp({trees:ring=>sharedRoutes(room,ring).trees,onBack:()=>{if(!busy){choosing=false;renderLobby()}},onStart:route=>{window.MZPrefs?.set('difficulty',route.ring);window.MZPrefs?.set('knowledge',route.knowledge);chooseStart(route)}});return}
 const opt=(v,t)=>'<option value="'+esc(v)+'">'+esc(t)+'</option>',r=sharedRoutes(room)
 setHtml('<h2>🌱 選擇種子與關卡</h2><div style="display:grid;gap:12px;text-align:left;max-width:520px;margin:auto">'+
 '<label>地圖種子　<input id="routeSeed" style="width:60%" placeholder="8 位數或 MZ 種子碼" value="'+(+room.meta.seed||'')+'"></label>'+
 '<button class="b" id="rollSeed">🎲 隨機產生種子</button>'+
 '<label>關卡　<select id="routeTree">'+opt('','全隊已解鎖的關卡')+r.trees.map(t=>opt(t[0],t[1])).join('')+'</select></label><small id="routeInfo"></small>'+
 '<label>難度　<select id="routeRing">'+[1,2,3].map(i=>opt(i,['','簡單','普通','困難'][i])).join('')+'</select></label>'+
 '<label><input type="checkbox" id="routeKnowledge" style="width:24px;height:24px;vertical-align:middle"> 知識戰 <small id="routeNotice"></small></label>'+
 '<label>科目　<select id="routeSub">'+r.subs.map(t=>opt(t,t)).join('')+'</select></label>'+
 '<div hidden id="reviewOpts">'+r.reviewSelect('routeExam',false)+'</div>'+
 '<label>石碑　<select id="routePuzzle">'+Object.keys(r.puzzles).map(k=>opt(k,r.puzzles[k])).join('')+'</select></label></div>'+
 '<p id="mpErr" class="err"></p><div class="row"><button class="b" id="routeBack">回編組</button><button class="b go" id="routeStart">確認種子並出發</button></div>')
 const field=$('routeSeed'),tree=$('routeTree'),knowledge=$('routeKnowledge')
 $('routeRing').value=room.meta.ring||1
 $('routeRing').onchange=()=>{
  const keep=tree.value
  r.trees=sharedRoutes(room,+$('routeRing').value).trees
  tree.innerHTML=opt('','全隊已解鎖的關卡')+r.trees.map(t=>opt(t[0],t[1])).join('')
  tree.value=keep
 }
 $('routeRing').onchange()
 knowledge.checked=window.MZPrefs?.get('knowledge')!==false
 knowledge.onchange=()=>{$('routeNotice').textContent=knowledge.checked?'':'會減少大量學習機會和獎勵'}
 knowledge.onchange()
 $('routeSub').onchange=()=>{$('reviewOpts').hidden=$('routeSub').value!=='考試複習'}
 ui.querySelectorAll('select').forEach(e=>e.style.cssText='font:inherit;padding:6px 12px;border-radius:10px')
 tree.onchange=()=>{$('routeInfo').textContent=r.trees.find(t=>t[0]===tree.value)?.[2]||''}
 field.oninput=()=>{const c=r.parse(field.value);if(c){tree.value=c.tree;tree.onchange();$('routeRing').value=c.ring;$('routeRing').onchange();$('routeSub').value=c.sub;$('routeSub').onchange();if(c.exam)$('routeExam').value=c.exam;$('routePuzzle').value=c.puz}}
 $('rollSeed').onclick=()=>{field.value=Math.floor(Math.random()*9e7)+1e7}
 $('routeBack').onclick=()=>{if(!busy){choosing=false;renderLobby()}}
 $('routeStart').onclick=()=>{
  const v=field.value.trim(),c=r.parse(v),seed=c?c.map:+v
  if(!/^[1-9][0-9]{7}$/.test(String(seed))||(!c&&!/^[1-9][0-9]{7}$/.test(v))){$('mpErr').textContent='請輸入有效的種子，或按「隨機產生種子」';return}
  if(c&&!r.trees.some(t=>t[0]===c.tree)){$('mpErr').textContent='這組種子還有隊員尚未解鎖';return}
  if(!tree.value){$('mpErr').textContent='請選擇要探索的關卡';return}
  window.MZPrefs?.set('difficulty',+$('routeRing').value)
  window.MZPrefs?.set('knowledge',knowledge.checked)
  chooseStart({seed,tree:tree.value,knowledge:knowledge.checked,ring:+$('routeRing').value,sub:$('routeSub').value,exam:$('routeSub').value==='考試複習'?$('routeExam').value:undefined,puz:$('routePuzzle').value,rew:c?.rew})
 }
}
function chooseStart(route){if(busy||!choosing)return;busy=true;
  N.get('mzRooms/'+slot).then(function(r){if(!choosing||!r||r.meta.code!==code||r.meta.st!=='wait'||r.meta.host!==N.user().uid)throw fail('房間或隊長已變動，請重新確認');var why=whyNot(r);if(why){busy=choosing=false;room=r;msgT='還不能出發（以雲端最新資料為準）：'+why;return renderLobby()}
    if(!sharedRoutes(r).trees.some(t=>t[0]===route.tree))throw fail('隊伍中還有人尚未解鎖這個幻境');
    var team=[],hum=[];for(var i=1;i<=4;i++){team.push(seatCard(r,i).k);hum.push(humans(r).indexOf(i)>=0?1:0)}
    var m=Object.assign({},r.meta,{st:'play',seed:route.seed,ring:route.ring,cfg:JSON.stringify({t:team,h:hum,hz:cfg.hz,route:route})}),up={};up['mzRooms/'+slot+'/meta']=m;
    /* ★ T1218ej 同一間房再出發第二局：先把上一局留在雲端的資料(世界訊號含「結束」、進度、背包)清掉，新的一局才不會一開始就被當成已結束 */
    var clr=function(k){var c={};c['mzRooms/'+slot+'/'+k]=null;return N.update(c).catch(function(){})};
    return Promise.all([clr('w'),clr('ev'),clr('bag')]).then(function(){return N.update(up)})}).then(()=>{busy=choosing=false}).catch(function(e){busy=choosing=false;msgT='出發失敗：'+(e&&e.message||e);if(room)renderLobby()})}

/* ---------- 進關：B-1 同圖走動 ＋ B-2 怪物與戰鬥(隊長那台算) ＋ B-3 飛行道具、斷線重連、隊長交接 ----------
   同步的資料(都盡量小、沒變就不送)：
   p/座位   我操控的角色位置(每秒 hz 次，沒動不送，2 秒報一次平安＝也是「我還在線上」的訊號)；隊長多帶電腦隊友的位置
   act/座位 出手(普攻/技能/爆發＋瞄準方向)和「我要換去操控某位電腦隊友」的請求；最近 4 筆，掉了一筆下一筆會補
   w        隊長才能寫：誰操控誰、誰在線上、四人血量能量、戰鬥區域、附近怪物(位置/血量/狀態)、地上預警、
            怪物飛行道具(只有發射那一刻)、地上掉落物、地圖變化(門)
   ev       隊長才能寫：很少變的進度(哪些怪已經打倒、鑰匙、BOSS 打完沒)，給「接手當隊長」的人用
   其餘(傷害計算、怪物行動、石碑、寶箱、商店)都只在隊長那台算，不上傳過程。 */
var team=[],hum=[],idxOf={},seatAt=[],buf={},lastT={},isHost=false,capS=1,hz=8,lastSent='',lastSendAt=0,pending=false,hud=null,tkr=null;
var ctl=[0,0,0,0,0],mgr=[0,0,0,0,0],myChar=0,downPos=null,downSaid=false,ghost=false,resumed=false;
var actQ=[],actSeq=0,actSeen={},actPending=false,actLastAt=0,actLastSent='';
var wLastAt=0,wPending=false,nidSeq=0,teles=[],teleId=0,deadList=[],prevRel={},tiles0=null,objN0=0,wSeenT=0,projQ=[],projId=0,giId=0;
var rost={},reps={},repSeen={},teleSeen={},projSeen={},wInfo={ens:0,bytes:0,n:0},secLast={},secAt={},eLast={},gApplied={};
var seen={},on=[1,1,1,1,1],lastW=0,taking=false,prog={killed:[],key:0,bossDone:0},evLast='',evPending=false,evAt=0,hostHidden=0,lastChk=0,lastSendTick=0;
var EST=['idle','nap','rec','running','suspended','wind'];
var gT0=0,expSaid=false;
/* ★ 連線修正(斷線回來不卡死)：KEEP＝真人斷線後座位替他保留多久(這段時間電腦代打，回來直接接手)；dead＝這個分頁已經停止送資料(座位沒了正在重新加入、或同帳號在別處接手)；
   uid0＝開局時每個座位是誰(同一個人回來坐自己的座位，隊長那台自動同意)；graceAt＝剛換隊長時給舊隊長的保留起算時間；mySid＝這個分頁的場次編號(越晚進房越大) */
var KEEP=15000/* ★ T1218fh2 老師 12-25「空位即時處理」30→15 秒 */ /* ★ T1218ej 3 分鐘→30 秒：斷線的人最慢 30 秒就能用房號接回自己的角色(30 秒內回來座位還在、直接接手) */,netDown=false,netTm=null,netEl=null,dead=false,rjOn=false,chkLostAt=0,failN=0,uid0={},graceAt={},goneUid={},mySid=0,sidAt=0;
var rjCode='',rjSeat=0,rjT0=0,rjTm=null,rjQuiet=false,RJ_MAX=240000,evHold=false;   /* gT0＝這間房開房的雲端時間：比它舊的資料是同一格房間上一局留下來的，一律不理 */
function startGame(r){if(!G.routes().trees.some(t=>t[0]===(parse(r.meta.cfg).route?.tree||'bamboo')))return leaveLocal('尚未解鎖此幻境');idleSince=Date.now();started=true;lobStop();var c=parse(r.meta.cfg);team=c.t;hum=c.h;hz=Math.max(5,Math.min(15,c.hz|0||8));isHost=r.meta.host===N.user().uid;capS=capSeat(r);gT0=+r.meta.t0||0;uid0={};graceAt={};failN=0;for(var u0=1;u0<=4;u0++)uid0[u0]=(r.seats&&r.seats[u0])||'';
  try{resumed=late||sessionStorage.getItem('mp_play')===code+':'+mySeat;sessionStorage.setItem('mp_play',code+':'+mySeat)}catch(e){}
  var me=mySeat-1,s;for(s=1;s<=4;s++){var j=s-1;idxOf[s]=j===me?0:(j<me?j+1:j);seatAt[idxOf[s]]=s}
  var hs=[],em=[];for(s=1;s<=4;s++)(hum[s-1]?hs:em).push(s);
  var cap0=hum[capS-1]?capS:hs[0];
  for(s=1;s<=4;s++){ctl[s]=hum[s-1]?s:0;mgr[s]=hum[s-1]?s:0}
  if(hs.length===3)mgr[em[0]]=cap0;else if(hs.length===2){mgr[em[0]]=cap0;mgr[em[1]]=hs[0]===cap0?hs[1]:hs[0]}else if(hs.length===1)em.forEach(function(e){mgr[e]=cap0});
  myChar=mySeat;if(resumed&&!isHost)ctl[mySeat]=0;
  var seat={},cards={};if(c.m)for(s=1;s<=4;s++)if(!hum[s-1]&&c.m[s])mgr[s]=c.m[s];seatK=seat;heroUid={};volDone={};vAt={};stale={};askU={};everVac=false;freed={};freedAt={};goneNick={};snSent='';snAt=0;for(s=1;s<=4;s++)if(!(r.seats&&r.seats[s]))stale[s]=(r.card&&r.card[s])||'';cfgV=c.v||null;for(s=1;s<=4;s++){heroUid[s]=hum[s-1]?uid0[s]:'';var cd=playCard(s)||seatCard(r,s)||{};seat[team[s-1]]=s;var o={L:cd.lv|0||1,xp:cd.xp,hp:+cd.hp||1,atk:+cd.atk||1,sp:+cd.sp||0,spd:+cd.spd||0};if(cd.p&&cd.p.length===4)o.p={vit:cd.p[0]|0,str:cd.p[1]|0,wis:cd.p[2]|0,agi:cd.p[3]|0};if(cd.g&&typeof cd.g==='object'&&JSON.stringify(cd.g).length<600)o.g=cd.g;if(cd.k===team[s-1])cards[team[s-1]]=o}
  offs.forEach(function(f){try{f()}catch(e){}});offs=[];hideUi();
  G.mine=k=>canOp(mySeat)(seat[k])
  G.publishStats=k=>{
   if(!G.mine(k)||!room?.card)return
   const c=parse(room.card[mySeat]),target=c.k===k?c:c.ai?.[seat[k]]
   if(!target||target.k!==k)return
   Object.assign(target,cardOf(k));room.card[mySeat]=JSON.stringify(c);writeMyCard(c)
  }
  G.start({team:team,me:me,route:c.route,seed:r.meta.seed,ring:r.meta.ring||1,host:isHost,seat:seat,cards:cards,resumed:resumed},function(){var S=G.S;
    tiles0=Array.prototype.slice.call(G.eng.tiles());objN0=G.eng.objs().length;
    applyCtl(true);G.tick=tick;G.sw=wantSwitch;G.act=onLocalAct;if(isHost)G.onTele=onTele;
    stat.t0=performance.now();lastW=stat.t0;
    offs.push(N.on('mzRooms/'+slot+'/p',onPos,lsErr));
    offs.push(N.on('mzRooms/'+slot+'/act',onActs,lsErr));
    offs.push(N.on('mzRooms/'+slot+'/w',onWorld,lsErr));
    offs.push(N.on('mzRooms/'+slot+'/ev',onEv,lsErr));
    offs.push(N.on('mzRooms/'+slot+'/bag',onBag,lsErr));G.code=code;
    if(MPK){rwStr='';actN=0;try{if(resumed)actN=+sessionStorage.getItem('mp_acts')||0;else sessionStorage.removeItem('mp_acts')}catch(e){}offs.push(N.on('mzRooms/'+slot+'/rw',onRw,function(){}));G.rwPut=rwPut;G.acts=function(){return actN};G.hums=function(){return room?humans(room).join(''):''}}
    offs.push(N.on('mzRooms/'+slot+'/seats',onSeats,lsErr));
    offs.push(N.on('mzRooms/'+slot+'/nick',function(nk){if(room)room.nick=nk||{}},function(){}));
    offs.push(N.on('mzRooms/'+slot+'/card',function(cd){if(room){room.card=cd||{};lateScan();try{cfgScan();myAiFill()}catch(e){}for(let i=1;i<=4;i++){const c=playCard(i)||seatCard(room,i);if(c?.k===team[i-1]&&!canOp(mySeat)(i))G.eng.applyPoints(c)}}},lsErr));
    offs.push(N.on('mzRooms/'+slot+'/meta',onMeta,function(){}));   /* meta 本來就人人可讀，這條斷了不代表座位沒了 */
    /* 計時用背景執行緒：分頁切到背景時，一般計時器會被瀏覽器拖慢到一秒一次，這個不會 */
    try{tkr=new Worker(URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},40)'],{type:'text/javascript'})));tkr.onmessage=pump;tkr.onerror=function(){tkr.terminate();setInterval(pump,40)}}catch(e){setInterval(pump,40)}
    document.addEventListener('visibilitychange',function(){if(!document.hidden&&isHost)G.toast('歡迎回來！你是隊長：畫面在背景時怪物照常行動，但會比較不順，盡量留在這個分頁',3600)});
    hud=document.createElement('div');hud.id='mpHud';document.body.appendChild(hud);setInterval(drawHud,1000);
    if(resumed&&isHost){bagReady=false;resumeTeamBag();
      /* ★ 連線修正：隊長重新整理／換分頁接手時，先把雲端的進度(打倒了誰、鑰匙、幻境幣、祝福)讀回來，讀到之前不送世界狀態。
         原本一進來就先送出「全新的進度」把雲端蓋掉(網路有延遲時幾乎每次都會)，結果怪物全部復活、幻境幣歸零 */
      evHold=true;var evN=0,evRd=function(){N.get('mzRooms/'+slot+'/ev').then(function(e){evHold=false;onEv(e);if(prog.m)mApply(prog.m,true);G.eng.takeover(prog);G.toast('重新連上了：你還是隊長。怪物回到原位（已經打倒的不會再出現）',4200)},function(){if(++evN<10&&!dead)setTimeout(evRd,800);else evHold=false})};evRd()}
    else G.toast(resumed?'重新連上了，正在把你的角色接回來…':'連線出發！房號 '+code+(isHost?'（你是隊長：怪物和戰鬥在你這台計算）':''),4200)})}
/* ===== ★ 連線修正：斷線回來不卡死 =====
   1. 我的座位不見了(離線太久被隊長那台空出來；雲端規則下會變成「讀不到」)：確認後記住房號、重新整理，進來自動送出「回來接手」(同一個座位＝自己的角色)，
      畫面一直寫著「重新加入中…」，有「重新加入」大按鈕和「改成自己玩」，不會默默卡住。
   2. 同一個帳號在別的分頁／裝置進同一間房：晚進來的接手，早的那邊停止送資料並顯示說明(一個帳號同時只在一個地方玩)。
   3. 自己這台網路斷了：顯示「你的網路斷了，重新連線中…」，不再說成隊友斷線。 */
function sidNewer(a,b){var d=(a-b+1e7)%1e7;return d>0&&d<5e6}
function sidSee(o){if(!o||dead||!mySid||!room||!room.seats)return;var m=/\|7:(\d{1,7})(?:\||$)/.exec(String(o.d));if(!m)return;var x=+m[1],u=N.user();
  if(x===mySid||!sidNewer(x,mySid)||!u||room.seats[mySeat]!==u.uid)return;taken()}
function taken(){if(dead)return;var T='同一個帳號已經在另一個分頁或裝置進了這間房，所以這裡先停下來（一個帳號同時只能在一個地方玩）。';
  if(!started){dead=true;leaveLocal('已在另一個分頁／裝置接手：'+T);return}
  dead=true;offs.forEach(function(f){try{f()}catch(e){}});offs=[];view='taken';try{G.toast('已在另一個分頁／裝置接手',3000)}catch(e){}
  setHtml('<h2>已在另一個分頁／裝置接手</h2><p style="font-size:17px;margin:10px 0">'+T+'</p><p class="hint">想改回這裡玩，按「改在這裡玩」，另一邊就會停下來。</p><div class="row"><button class="b go w2" id="mpTkR">改在這裡玩</button></div><div class="row"><button class="b w2" id="mpTkS">改成自己玩</button></div>');
  $('mpTkR').onclick=function(){location.reload()};$('mpTkS').onclick=function(){forget();quitToSolo()}}
function lsErr(){seatChk(true)}
function seatChk(force){var now=performance.now();if(!started||dead||rjOn||idleLeaving||expSaid||!slot||now-chkLostAt<(force?1500:5000))return;chkLostAt=now;var s=slot,n=mySeat,u=N.user();
  N.get('mzRooms/'+s+'/seats').then(function(ss){if(slot!==s||dead)return;if(!u||!ss||ss[n]!==u.uid)rjGo();else failN=0},
    function(e){if(slot!==s||dead)return;if(/permission|denied/i.test(String((e&&(e.code||e.message))||e)))rjGo()})}   /* 連不上(不是被擋)就先不動，等網路回來再確認 */
function rjGo(){if(rjOn||dead)return;rjOn=true;dead=true;var c=code,n=mySeat,ok=false;offs.forEach(function(f){try{f()}catch(e){}});offs=[];
  try{sessionStorage.setItem('mp_rj',JSON.stringify({c:c,n:n,at:Date.now()}));sessionStorage.setItem('mp_room',JSON.stringify({s:slot,c:c,n:n}));ok=true}catch(e){}
  rjCode=c;rjSeat=n;rjDraw('🔁 重新加入中…','你離線比較久，座位先交給電腦代打了。正在自動回到房號 '+c+' 接回你的角色…','');
  $('mpRjGo').onclick=function(){location.reload()};
  if(ok)setTimeout(function(){location.reload()},900)}
function rjKeys(){try{sessionStorage.removeItem('mp_rj')}catch(e){}}
function rjDone(){rjCode='';rjOn=false;if(rjTm){clearInterval(rjTm);rjTm=null}rjKeys()}
function rjDraw(h,msg,sub,more){view='rejoin';
  setHtml('<h2>'+h+'</h2><p style="font-size:17px;margin:10px 0">'+esc(msg)+'</p><p class="hint" id="mpRjS">'+esc(sub||'')+'</p><div class="row"><button class="b go w2" id="mpRjGo" style="font-size:20px;padding:12px 26px">重新加入</button></div><div class="row"><button class="b w2" id="mpRjSolo">改成自己玩</button>'+(more?'<button class="b w2" id="mpRjHome">回連線首頁</button>':'')+'</div>');
  $('mpRjGo').onclick=function(){rjT0=Date.now();rjTry()};$('mpRjSolo').onclick=rjQuit;
  if($('mpRjHome'))$('mpRjHome').onclick=function(){rjDone();forget();home('')}}
function rjBoot(c,n,quiet){rjCode=c;rjSeat=n;rjT0=Date.now();rjQuiet=!!quiet;rjTry()}
function rjTry(){if(!rjCode||busy)return;if(view==='apply'||view==='applyIn'){var e0=$('mpRjS');if(e0)e0.textContent='已經送出了，正在等隊長那台回應…';return}if(rjTm){clearInterval(rjTm);rjTm=null}
  rjDraw('🔁 重新加入中…','正在回到房號 '+rjCode+' 的迷宮，接回你原本的角色。','隊長那台會自動同意，通常幾秒就好。');go(join,rjCode)}
/* how：0＝等一下自動再試；1＝隊長拒絕(不再自動試，留按鈕)；2＝房間已經不在了 */
function rjFail(msg,how){if(!rjCode)return;busy=false;if(rjTm){clearInterval(rjTm);rjTm=null}
  if(how===2){var q=rjQuiet;rjDone();forget();return home(q?'':msg)}
  if(how===1||Date.now()-rjT0>RJ_MAX){rjDraw('😢 還沒接回去',msg,'可以按「重新加入」再試一次，或先自己玩。',true);return}
  var t1=Date.now()+Math.max(apCd()+400,3000);rjDraw('🔁 重新加入中…',msg,'');
  var tk=function(){var l=t1-Date.now(),e=$('mpRjS');if(e)e.textContent=Math.max(0,Math.ceil(l/1000))+' 秒後自動再試一次（也可以直接按「重新加入」）';if(l<=0){clearInterval(rjTm);rjTm=null;rjTry()}};rjTm=setInterval(tk,250);tk()}
function rjQuit(){var s=slot,n=mySeat,ap=view==='apply';rjDone();forget();
  if(ap&&s&&n){if(apT){clearInterval(apT);apT=null}view='find';var up={},p='mzRooms/'+s+'/';up[p+'seats/'+n]=null;up[p+'nick/'+n]=null;up[p+'card/'+n]=null;var qq=function(){quitToSolo()};N.update(up).then(qq,qq);setTimeout(qq,1500);return}
  quitToSolo()}
function netSet(up){
  if(up){if(netTm){clearTimeout(netTm);netTm=null}if(!netDown)return;netDown=false;if(netEl)netEl.style.display='none';
    var now=performance.now(),s;for(s=1;s<=4;s++){if(seen[s])seen[s]=now;if(seenL[s]!=null)seenL[s]=now}lastW=now;   /* 剛連回來：別人「多久沒出現」重新起算，不要一回來就把大家當成斷線 */
    try{G.toast('📶 網路恢復了',2200)}catch(e){}if(started)seatChk(true);return}
  if(netDown||netTm)return;netTm=setTimeout(function(){netTm=null;if(!slot||dead)return;netDown=true;
    if(!netEl){netEl=document.createElement('div');netEl.id='mpNet';document.body.appendChild(netEl)}netTxt();netEl.style.display='block'},2500)}
/* ★ 老師 12-23：連不上是因為伺服器人數滿了，就改顯示「伺服器擁擠」(mp_core.js 判斷) */
function netCrowd(){try{return !!(N.crowded&&N.crowded())}catch(e){return false}}
function netTxt(){if(netEl)netEl.textContent=netCrowd()?'🚦 伺服器擁擠，請稍後再試':'📡 你的網路斷了，重新連線中…'}
try{if(N.onCrowd)N.onCrowd(netTxt)}catch(e){}
try{if(N.onConn)N.onConn(netSet)}catch(e){}
addEventListener('offline',function(){netSet(false)});
addEventListener('online',function(){if(N.connected&&N.connected()===false)return;netSet(true)});
function forget(){try{sessionStorage.removeItem('mp_room');sessionStorage.removeItem('mp_play');sessionStorage.removeItem('mp_rj')}catch(e){}}
/* ★ T1218ej 老師 12-23「三人連線滅團後，1P 回茶館變成單人、2P 3P 沒有跟著回去」：
   以前一局結束＝整間房解散(每台各自回首頁)。改成：一局結束(過關／滅團／提早結束／時間到)後房間留著，隊長那台把房間改回「茶館等出發」，
   每台按結算畫面的按鈕都回到同一間連線茶館(同房號、同座位)，可以直接再出發。緊急關閉：window._mpNoBack=1 */
var backDone=false,ended=false;   /* ended＝這一局已經結束(停在結算畫面)：不再接手當隊長、不再清隊友的座位 */
function overKeep(){ended=true;if(window._mpNoBack||!code||!mySeat)return forget();try{var oc=parse(room&&room.card&&room.card[mySeat]);if(oc.k&&(oc.g||oc.r)){oc.g=0;oc.r=0;room.card[mySeat]=JSON.stringify(oc);writeMyCard(oc)}}catch(e){}try{sessionStorage.removeItem('mp_play');sessionStorage.removeItem('mp_rj');sessionStorage.setItem('mp_room',JSON.stringify({s:slot,c:code,n:mySeat}));sessionStorage.setItem('mp_back',JSON.stringify({c:code,at:Date.now()}))}catch(e){}}
function roomBack(){if(backDone||window._mpNoBack||!slot)return;backDone=true;var sl=slot,cd=code,n=0;
  (function go(){N.get('mzRooms/'+sl+'/meta').then(function(m){if(!m||m.code!==cd||m.st!=='play'||m.host!==N.user().uid)return;var k=Object.assign({},m,{st:'wait'});delete k.cfg;delete k.seed;delete k.open;delete k.who;delete k.sn;var up={};up['mzRooms/'+sl+'/meta']=k;return N.update(up)}).catch(function(){if(++n<4)setTimeout(go,1500)})})()}

let idleSince=Date.now(),idleLeaving=false,restPoint=null,IDLE_MS=300000
for(const ev of ['keydown','pointerdown','touchstart','wheel','pointermove'])window.addEventListener(ev,e=>{
 if(e.isTrusted&&(ev!=='pointermove'||e.buttons)){idleSince=Date.now();idleWarned=false}
},{capture:true,passive:true})
/* ★ 12-20 老師「朋友很容易斷線」：原本 5 分鐘沒「真的按鍵／點螢幕」就自動離隊——用搖桿玩(搖桿送的是程式按鍵，不算)、按住方向鍵一直走(連續按鍵不算)、在茶館等朋友，都會被當成閒置踢出。
   改成：搖桿、按住按鍵也算有在玩(game.html 寫 window.__mzActT)；閒置上限 5→10 分鐘，9 分鐘先跳提醒 */
let idleWarned=false
function idleCheck(){
 {const a=+window.__mzActT||0;if(a>idleSince){idleSince=a;idleWarned=false}}
 /* ★ 老師 12-25「連線模式掛機超過 5 分鐘自動踢出房間，角色顯示 AI代理，原本玩家連回來可以接手」：迷宮裡 5 分鐘(4 分鐘先提醒)；茶館等朋友維持 10 分鐘 */
 const lim=started?IDLE_MS:600000,sec=Date.now()-idleSince
 if(!idleLeaving&&room?.seats?.[mySeat]&&!idleWarned&&sec>lim-60000){idleWarned=true;try{G.toast(started?'⏰ 你已經 4 分鐘沒有操作，再 1 分鐘沒動就會被請出房間（角色交給 AI 代理）':'⏰ 你已經 9 分鐘沒有操作，再 1 分鐘沒動就會自動離開房間',6000)}catch(e){}}
 if(idleLeaving||!room?.seats?.[mySeat]||sec<=lim)return idleLeaving
 idleLeaving=true
 if(!started){exitLobby(false).finally(()=>{idleLeaving=false;idleSince=Date.now()});return true}
 const last=isHost&&humans(room).every(i=>i===mySeat),p='mzRooms/'+slot+'/'
 if(last){N.update(exitUpdates(room,p,mySeat,true)).then(()=>{forget();G.toast('已閒置超過 5 分鐘，離開隊伍',1800);setTimeout(quitToSolo,1800)},()=>{idleLeaving=false;idleSince=Date.now()-lim+6000});return true}
 const up={};up[p+'seats/'+mySeat]=null   /* 只清座位：名字和名片留著，隊友那邊才看得到「某某（AI代理）」，回來也接得回同一個角色 */
 N.update(up).then(kicked,()=>{idleLeaving=false;idleSince=Date.now()-lim+6000})
 return true
}
function kicked(){dead=true;var c=code,n=mySeat,s=slot;offs.forEach(function(f){try{f()}catch(e){}});offs=[];forget();view='kicked';
 setHtml('<h2>💤 掛機超過 5 分鐘</h2><p style="font-size:17px;margin:10px 0">系統先請你離開房間，你的角色交給 AI 代理繼續幫隊友。</p><p class="hint">回來了就按「回到隊伍」接回原本的角色。如果隊長已經讓新玩家補進來，就要重新申請加入。</p><div class="row"><button class="b go w2" id="mpKkR" style="font-size:20px;padding:12px 26px">回到隊伍</button></div><div class="row"><button class="b w2" id="mpKkS">改成自己玩</button></div>');
 $('mpKkR').onclick=function(){try{sessionStorage.setItem('mp_rj',JSON.stringify({c:c,n:n,at:Date.now()}));sessionStorage.setItem('mp_room',JSON.stringify({s:s,c:c,n:n}))}catch(e){}location.reload()};
 $('mpKkS').onclick=function(){forget();quitToSolo()}}
/* ★ 老師 12-25「玩家主動離開隊伍則立刻讓出空位」：先在名片上記「主動離開」，再清座位；隊長那台看到就把這個位置改成電腦隊友並請線上玩家補上自己的英雄 */
G.leaveRun=function(){if(!started||dead||idleLeaving||!slot||!room)return Promise.resolve(false);idleLeaving=true;var p='mzRooms/'+slot+'/',n=mySeat,fin=function(){dead=true;forget();setTimeout(quitToSolo,250);return true},bad=function(){idleLeaving=false;try{G.toast('離開沒有成功，請確認網路後再試一次',2600)}catch(e){}return false};
 if(isHost&&humans(room).every(function(i){return i===n}))return N.update(exitUpdates(room,p,n,true)).then(fin,bad);
 var c=parse(room.card&&room.card[n]);c.x=1;var u1={};u1[p+'card/'+n]=JSON.stringify(c);
 return N.update(u1).catch(function(){}).then(function(){var u2={};u2[p+'seats/'+n]=null;return N.update(u2)}).then(fin,bad)}
function setAway(s,cs){
 const S=G.S;if(!S||!s)return
 const old=away[s]
 if(old&&old!==cs){const h=S.team[idxOf[old]];if(h?.inTea){h.inTea=false;h.port=0}}
 away[s]=cs
 if(cs){
  const t=S.team[idxOf[cs]]
  if(t){t.inTea=true;t.port=1e12;t.net=1;if(t.ps)t.ps.moving=0}
 }
}
G.takeRest=function(){
 const S=G.S,t=S?.team[S.ai]
 if(!t?.alive||ghost||S.bt||S.boss||S.timeUp||restPoint||!TEA)return false
 restPoint={x:S.x,y:S.y,gh:S.gh};S.resting=t.k;S.chg=S.chant=null;S.guard=S.moving=0
 setAway(mySeat,myChar);lastSent='';viewShared(null)
 TEA.net(restNet(t.k));TEA.open(G.backFromRest);TEA.comeIn()
 G.toast('走到出口就能回原地，閒置超過 5 分鐘會離隊',3500)
 return true
}
/* ★ 12-20 老師「連線中回到茶館休息時，要回到原本跟隊友連線的房間」：休息的茶館就是這間房的茶館——左上角房號、隊友名單和他們現在在做什麼，
   一起回來休息的隊友看得到彼此走動、表情；走出門口回到隊伍原地 */
function restWho(s){for(var i=1;i<=4;i++)if(ctl[i]===s)return i;return away[s]||s}
function restRoster(){var r=room,S=G.S;if(!r||!S)return [];var cap=capS||capSeat(r);return humans(r).map(function(s){var cs=restWho(s),t=S.team[idxOf[cs]],me=s===mySeat,st=me?['休息中','tea']:away[s]?['在茶館休息','tea']:!r.seats[s]||!on[s]?['AI代理','off']:['探索中','ok'];return {seat:s,name:seatName(r,s),k:t&&t.k||'sword',st:st[0],c:st[1],me:me,cap:s===cap}})}
/* ★ T1218gf 老師 12-28「暫停回茶館休息一下，就沒有互動功能了」：休息的茶館接上和大廳同一套互動(加好友、交易)。
   通道沿用自己的 act/<座位>：休息中不會出手，欄位借來放「L1|好友碼|交易狀態」，迷宮裡的程式看不懂會略過；只和同樣在茶館休息的隊友互動，誰回迷宮了交易就取消。 */
var restActs={},restActAt=0;
function restPeers(){var a=[mySeat];for(var s=1;s<=4;s++)if(s!==mySeat&&away[s]&&on[s]&&room&&room.seats&&room.seats[s])a.push(s);return a}
function restActSee(){if(!restPoint||!lobActCb)return;restActAt=performance.now();var o={};restPeers().forEach(function(s){if(restActs[s])o[s]=restActs[s]});try{lobActCb(o,restPeers())}catch(e){}}
function restNet(k){return {actSet:lobActSet,actOn:function(f){lobActCb=f;lobActSent=''},act:function(){return {}},mySeat:function(){return mySeat},nameOf:function(s){return seatName(room,s)},cardOf:function(s){return playCard(restWho(s))||{k:team[restWho(s)-1]}},code:code,hero:k,pickHero:function(){G.toast('休息中不能換角色，回到迷宮再換',2200)},go:function(o){if(o&&TEA.exit)TEA.exit()},roster:restRoster,note:function(){return '🍵 休息中（房號 '+code+'）：走出門口就回到隊伍原地'},roomTx:function(){return '🍵 隊伍休息中・房號 '+code}}}
/* ★ 12-20 審查：小天使送回起點、BOSS 全倒退回門口時，真人隊友也一起被送過去(原本只有隊長和電腦隊友) */
G.bossDone=()=>!!prog.bossDone
/* BOSS 開戰前：每位真人隊友都要在迷宮裡、沒開視窗(斷線的由電腦代打，不擋) */
G.bossReady=function(){const out=[];if(!room)return out;for(let s=1;s<=4;s++){if(!hum[s-1]||s===mySeat||!room.seats?.[s]||!on[s])continue;const nm=seatName(room,s);if(away[s])out.push(nm+'（在茶館休息）');else if(busySeat[s])out.push(nm+'（開著視窗）')}return out}
G.regroup=function(){const S=G.S;if(!isHost||!S)return;for(let s=1;s<=4;s++){if(!hum[s-1]||s===mySeat||away[s])continue;let cs=0;for(let i=1;i<=4;i++)if(ctl[i]===s)cs=i;const t=cs&&S.team[idxOf[cs]];if(t&&t.ps)redirects[s]=[N.now(),Math.round(t.ps.x),Math.round(t.ps.y)]}fieldStamp=0}
G.backFromRest=function(){
 const S=G.S;if(!restPoint||!S)return
 try{TEA.net(null)}catch(e){}lobActCb=null;lobActQ=null;
 Object.assign(S,restPoint);restPoint=null;S.resting=null
 setAway(mySeat,0);lastSent='';applyCtl();G.eng.unrest()
}
function pump(){if(dead||idleCheck())return;var now=performance.now();if(restPoint&&now-restActAt>700)restActSee();try{G.eng.bg()}catch(e){}
  if(!netDown&&(failN>=4||(!isHost&&now-lastW>8000))&&now-chkLostAt>5000)seatChk();   /* 送不出去或一直收不到隊長：確認一下我的座位還在不在 */
  if(now-lastSendTick>=Math.max(80,1000/hz-5)){   /* 規則要求同一筆資料兩次寫入至少隔 60 毫秒，留一點餘裕 */lastSendTick=now;send()}flushActs();if(isHost){if(!evHold){sendWorld();sendEv()}}else if(now-lastChk>1000){lastChk=now;checkHost(now)}}

/* 誰操控誰：ctl[座位]＝正在操控這個角色的玩家座位，0＝電腦(隊長那台代打) */
function applyCtl(first){var S=G.S,s,mine=0;if(!S)return;for(s=1;s<=4;s++)if(ctl[s]===mySeat)mine=s;
  if(!mine){if(!ghost){ghost=true;buf[myChar]=[];lastSent=''}}
  else{var was=ghost;ghost=false;try{lastHeroSet(team[mine-1])}catch(e){}if(mine!==myChar||first||was){var ix=idxOf[mine];if(S.ai!==ix){G.eng.sw(ix);if(!first)G.toast('換成操控 '+mine+'P '+G.name(team[mine-1]),1800)}else if(was)G.toast('角色接回來了，可以繼續玩',2000);buf[mine]=[];if(mine!==myChar)buf[myChar]=[];myChar=mine;downPos=null;downSaid=false;lastSent=''}}
  for(s=1;s<=4;s++){var t=S.team[idxOf[s]];if(!t)continue;if(t.inTea){t.net=1;continue}if(s===myChar){t.net=0;continue}var n=isHost?(ctl[s]!==0?1:0):1;if(t.net!==n){t.net=n;buf[s]=[]}}}
function wantSwitch(i){var s=seatAt[i],S=G.S;if(!s||s===myChar||ghost)return;var t=S.team[i];
  if(hum[s-1]&&s!==mySeat)return G.toast('這是 '+seatName(room,s)+' 的角色，不能換過去',2200);
  if(s!==mySeat&&mgr[s]!==mySeat)return G.toast('這位電腦隊友由 '+seatName(room,mgr[s])+'（'+mgr[s]+'P）操控',2400);
  if(ctl[s]!==0)return;if(!t||!t.alive)return G.toast('這位隊友倒下了，不能換過去',2000);
  if(isHost)hostSwitch(mySeat,s);else pushAct(myChar,'S'+s)}
function hostSwitch(H,s){if(away[H])return false;var S=G.S,t=S.team[idxOf[s]];if(!(s>=1&&s<=4)||ctl[s]!==0||!t||!t.alive)return false;if(!(s===H||mgr[s]===H)||(hum[s-1]&&s!==H))return false;
  for(var o=1;o<=4;o++)if(ctl[o]===H)ctl[o]=0;ctl[s]=H;applyCtl();return true}

/* 表情符號：只送定型文編號 0～47 和一個流水號，附在自己的位置封包最後面(例 |E3.17)；選了之後連送 1.5 秒，收的人用流水號認同一個只顯示一次 */
var emoOut=null,emoSeq=0,emoIn={};
G.emo=function(i){if(!Number.isInteger(i))return false;if(!(i>=0&&i<48))return false;var now=performance.now();if(emoOut&&now-emoOut.at<900)return false;emoSeq=(emoSeq+1)%100;emoOut={i:i,q:emoSeq,at:now};return true};
function emoRead(s,d){var m=/\|E(\d{1,2})\.(\d{1,2})$/.exec(String(d));if(!m)return;if(emoIn[s]===m[2])return;emoIn[s]=m[2];var i=+m[1];if(!(i>=0&&i<48))return;var cs=s;for(var c=1;c<=4;c++)if(ctl[c]===s){cs=c;break}
  try{if(window.__mzEmo)window.__mzEmo.recv(s,idxOf[cs],i)}catch(e){}}
/* 位置 */
function pk(s,o){return s+':'+Math.round(o.x)+','+Math.round(o.y)+','+(o.face>0?1:0)+','+(o.dir|0)+','+(o.moving|0)+','+((o.roll>0?1:0)|(o.guard?2:0)|(o.air>0?4:0)|(o.fly>0?16:0)|(o.chg&&o.chg.t>=.18?o.chg.full?1572864:524288:0)|(o.air>0&&!(o.fly>0)?(o.j2?32:0)|Math.min(63,Math.max(1,Math.round(63*o.air/(o.airMax||.55))))<<6|Math.min(127,Math.max(0,Math.round(o.z||0)))<<12:0)|(s===myChar?prepState():0))}
function near3(a,b){var x=a.split('|'),y=b.split('|');if(x.length!==y.length)return false;for(var i=0;i<x.length;i++){var p=x[i].split(/[:,]/),q=y[i].split(/[:,]/);if(p[0]!==q[0]||Math.abs(p[1]-q[1])>=3||Math.abs(p[2]-q[2])>=3||p[3]!==q[3]||p[4]!==q[4]||p[5]!==q[5]||p[6]!==q[6])return false}return true}
function send(){var S=G.S;if(!S||!S.mp||pending)return;var d=ghost?'0':pk(myChar,S),now=performance.now(),s;if(netDown&&now-lastSendAt<1000)return;   /* 自己網路斷的時候不要一直重送 */
  if(isHost)for(s=1;s<=4;s++)if(ctl[s]===0&&s!==myChar){var t=S.team[idxOf[s]];if(t&&t.ps)d+='|'+pk(s,t.ps)}
  if(restPoint){d+='|8:'+myChar;try{if(TEA.isOpen()){var tk='|9:'+TEA.pkt();if(d.length+tk.length>90)d='0'+d.slice(d.indexOf('|'));d+=tk}}catch(e){}}   /* ★ T1218gf 茶館裡的位置用「9:」開頭：以前用字母 T，雲端規則只收數字和符號 ⇒ 休息中的人整筆位置都被退回，隊友看不到他、也沒有互動 */
  var d0=d;if(emoOut){if(now-emoOut.at>1500)emoOut=null;else d+='|E'+emoOut.i+'.'+emoOut.q}
  if(now-lastSendAt<2000&&(d===lastSent||(lastSent&&lastSent!=='0'&&d!=='0'&&near3(d,lastSent))))return;
  var keep=d===lastSent;lastSent=d;lastSendAt=now;pending=true;
  /* ★ 連線修正：每 2 秒左右在位置封包裡夾一次「場次編號」(|7:編號，放在表情前面；舊版會略過不認識的段落)。同一個帳號在別的分頁／裝置坐同一個座位時，靠它分出誰比較晚進來 */
  var wd=d;if(now-sidAt>=1900&&d.length<=90){sidAt=now;wd=d0+'|7:'+mySid+d.slice(d0.length)}
  var up={};up['mzRooms/'+slot+'/p/'+mySeat]={d:wd,t:N.ts()};cnt('up',keep?'平安':'位置',wd.length+24);var tS=now;
  N.update(up).then(function(){pending=false;failN=0;latAdd(performance.now()-tS)},function(){pending=false;lat.fail++;failN++;lastSent=''})}   /* 沒送成功(例如兩筆被網路擠在一起、被規則擋掉)：下一次重送 */
function onPos(p){if(!p)return;sidSee(p[mySeat]);if(dead)return;var now=performance.now();for(var s=1;s<=4;s++){var o=p[s];if(!o||s===mySeat||!Number.isFinite(o.t)||o.t<=(lastT[s]||0)||o.t<gT0)continue;lastT[s]=o.t;seen[s]=now;cnt('dn','位置',String(o.d).length+24);emoRead(s,o.d);
  const rest=Number(/\|8:([1-4])/.exec(o.d)?.[1]);if(room?.seats?.[s])setAway(s,rest&&ctl[rest]===s?rest:0);
  try{if(restPoint&&TEA.peer){const tp=/\|(?:9:|T)([0-9,]+)/.exec(o.d);if(rest&&tp){const t=G.S?.team[idxOf[rest]];TEA.peer(s,t&&t.k||'sword',seatName(room,s),tp[1])}else TEA.peer(s,null)}}catch(e){}
  String(o.d).split('|').forEach(function(en){var q=en.split(':'),cs=+q[0];if(!(cs>=1&&cs<=4)||(cs===myChar&&!ghost)||!q[1])return;if(!(ctl[cs]===s||(ctl[cs]===0&&s===capS)))return;
    var a=q[1].split(',');if(a.length<6||!Number.isFinite(+a[0])||!Number.isFinite(+a[1]))return;if(ctl[cs]===s)busySeat[s]=(+a[5]&8)!==0;var b=buf[cs]||(buf[cs]=[]),prev=b[b.length-1];
    if(prev&&(now-prev.at>750||Math.abs(+a[0]-prev.x)>400||Math.abs(+a[1]-prev.y)>400))b.length=0;
    b.push({at:now,x:+a[0],y:+a[1],f:+a[2]?1:-1,d:+a[3]|0,m:+a[4]|0,fl:+a[5]|0});if(b.length>12)b.shift()})}}
/* ===== ★ T1218fh2 老師 12-25「掛機／斷線＝AI代理、主動離開立刻讓位並補上線上玩家的英雄、新玩家進來換掉 AI代理、空位即時」=====
   隊長那台裁決，寫在房間設定(meta/cfg)：h＝哪幾個座位是真人、t＝四位英雄、m＝電腦隊友歸誰管、v＝這個座位正在等管理的人交出要補上的英雄(附一次性編號)。
   每台看到 cfg 變了就照做(applyCfg)：座位改成電腦隊友、換管理的人、把英雄換成新的(G.eng.swapHero)。 */
/* stale＝座位空著時留在上面的舊名片：新的人坐進來，要等他自己的名片到了才算數(座位和名片是分開送到的) */
var snSent='',snAt=0;function snTx(){var a=[];for(var z=1;z<=4;z++){var c=hum[z-1]&&room.nick&&room.nick[z];if(/^~[0-9a-z]{4}$/.test(c||'')&&!(room.seats[z]&&isAsk(room,z)))a.push(z+c)}return a.join(',')}
function snSeat(m,nick){var q=0,n=0;String(m&&m.sn||'').split(',').forEach(function(x){if(x.slice(1)===nick){n++;q=+x.charAt(0)}});return n===1&&q>=1&&q<=4?q:0}   /* ★ T1218gz meta/sn＝「座位＋暱稱代碼」(暱稱本來就公開在 who)：斷線回來的人知道自己是幾號座位，不會跑去坐電腦隊友的位置、變成要隊長按同意 */
var stale={},askU={};function seatReady(s){var k=!!(room&&room.seats&&room.seats[s]&&room.card&&room.card[s]&&room.card[s]!==stale[s]);if(k)stale[s]='';return k}   /* ★ T1218gz 新名片到過一次就算數：同一個人第二次斷線回來，名片內容跟上次一模一樣，會一直被當成舊名片，之後再斷線座位就不會清 */
var seatK=null,heroUid={},volDone={},vAt={},whoAt=0,cfgV=null,hostSeatsAt=0,lobIn={},lobOkAt=0,lobGapAt=0,LOB_KEEP=60000;
function cardStat(cd){var o={L:cd.lv|0||1,xp:cd.xp,hp:+cd.hp||1,atk:+cd.atk||1,sp:+cd.sp||0,spd:+cd.spd||0};if(cd.p&&cd.p.length===4)o.p={vit:cd.p[0]|0,str:cd.p[1]|0,wis:cd.p[2]|0,agi:cd.p[3]|0};if(cd.g&&typeof cd.g==='object'&&JSON.stringify(cd.g).length<600)o.g=cd.g;return o}
function playCard(s){var r=room,k=team[s-1],c,z;if(!r||!r.card||!k)return null;
  if(hum[s-1]){c=parse(r.card[s]);if(c.k===k)return c}
  if(mgr[s]){c=parse(r.card[mgr[s]]);if(c.ai&&c.ai[s]&&c.ai[s].k===k)return c.ai[s]}
  for(z=1;z<=4;z++){c=parse(r.card[z]);if(c.ai&&c.ai[s]&&c.ai[s].k===k)return c.ai[s]}
  c=parse(r.card[s]);return c.k===k?c:null}
function rawNick(s){return room&&room.nick&&room.nick[s]?NM.dec(room.nick[s]):(goneNick[s]||('玩家'+s))}
function onlineSeat(z){return !!(hum[z-1]&&room&&room.seats&&room.seats[z]&&!isAsk(room,z)&&(z===mySeat||on[z]))}
function whoPlay(skip){var a=[];for(var z=1;z<=4;z++)if(z!==skip&&onlineSeat(z)){var c=room.nick&&room.nick[z];a.push(/^~[0-9a-z]{4}$/.test(c||'')?c:'~zzzz')}return a.join('、')}
/* 1P 控 3P、2P 控 4P：管最少電腦隊友的線上玩家先接，一樣多就座位號碼小的 */
function pickMgr(c,skip){var best=0,bn=99;for(var z=1;z<=4;z++){if(z===skip||!c.h[z-1]||!onlineSeat(z))continue;var n=0;for(var q=1;q<=4;q++)if(!c.h[q-1]&&((c.m&&c.m[q])||mgr[q])===z)n++;if(n<bn){bn=n;best=z}}return best||mySeat}
function mMap(h,m0){var o={},n=0;for(var q=1;q<=4;q++)if(!h[q-1]){var z=(m0&&m0[q])||mgr[q];if(!z||!h[z-1])z=mySeat;o[q]=z;n++}return n?o:undefined}
function cfgEdit(fn){if(!isHost||!room||!room.meta)return;var c=parse(room.meta.cfg);if(!c.t)return;c.h=hum.slice();c.t=team.slice();fn(c);c.m=mMap(c.h,c.m);var str=JSON.stringify(c);if(str.length>1500||str===room.meta.cfg)return;room.meta.cfg=str;var up={};up['mzRooms/'+slot+'/meta/cfg']=str;N.update(up).catch(function(){});applyCfg(c)}
function vDrop(s){cfgEdit(function(c){if(c.v){delete c.v[s];if(!Object.keys(c.v).length)delete c.v}});delete vAt[s]}
function hostSeats(now){if(!isHost||ended||netDown||!room||!room.seats||!room.meta||now-stat.t0<8000||now-hostSeatsAt<500)return;hostSeatsAt=now;var s;
  for(s=1;s<=4;s++)if(hum[s-1]&&s!==mySeat&&!room.seats[s]&&!volDone[s]&&parse(room.card&&room.card[s]).x===1){volDone[s]=1;vAt[s]=now;(function(s){cfgEdit(function(c){c.h[s-1]=0;c.m=c.m||{};c.v=c.v||{};for(var q=1;q<=4;q++)if(q!==s&&!c.h[q-1]&&(c.m[q]||mgr[q])===s)c.m[q]=pickMgr(c,s);c.m[s]=pickMgr(c,s);c.v[s]=1+Math.floor(Math.random()*8999)})})(s)}
  var cc=parse(room.meta.cfg);if(cc.v)for(s=1;s<=4;s++)if(cc.v[s]){if(!vAt[s])vAt[s]=now;if(hum[s-1]||now-vAt[s]>12000)vDrop(s)}   /* 12 秒沒人交出英雄：原本那位留下來當電腦隊友 */
  if(room.meta.open&&now-whoAt>3000){whoAt=now;var w=whoPlay(0);if(w&&w!==room.meta.who&&w!==whoSent){whoSent=w;var uw={};uw['mzRooms/'+slot+'/meta/who']=w;room.meta.who=w;N.update(uw).catch(function(){whoSent=''})}}   /* 搜尋清單的人數只算真的在線上的人：斷線、掛機被請出去的不算，才不會明明有空位卻顯示滿了 */
  if(now-snAt>3000){snAt=now;var sn=snTx();if(sn&&sn!==room.meta.sn&&sn!==snSent){snSent=sn;var us={};us['mzRooms/'+slot+'/meta/sn']=sn;room.meta.sn=sn;N.update(us).catch(function(){snSent=''})}}
  /* 有真人座位空著(掛機被請出去、斷線)：暫時開放申請，原本的人才回得來、新朋友才補得進來；補滿後恢復原本的設定 */
  if(needOpen()&&!room.meta.open){var ou={},op='mzRooms/'+slot+'/meta/';ou[op+'open']=1;ou[op+'who']=whoPlay(0);room.meta.open=1;reopen=true;(function(m){N.update(ou).catch(function(){m.open=null})})(room.meta)}
  cfgScan()}
/* 這一局有人空出過位置(掛機、斷線、主動離開)：只要還有座位沒坐真人就開放申請(每一位都要隊長同意)，原本的人回得來、新朋友補得進來 */
var everVac=false;function needOpen(){if(!everVac||!room||!room.seats)return false;for(var z=1;z<=(cfg.perRoom|0||4);z++)if(z!==mySeat&&!room.seats[z])return true;return false}
function heroOk(k){try{return !!(k&&G.name(k))}catch(e){return false}}
function cfgScan(){if(!isHost||!started||!room||!room.meta||!room.seats||!G.S)return;var cc=parse(room.meta.cfg),s;
  for(s=1;s<=4;s++){
    if(cc.v&&cc.v[s]&&!hum[s-1]){var a=parse(room.card&&room.card[mgr[s]]).ai;a=a&&a[s];if(a&&a.nv===cc.v[s]){(function(s,k){cfgEdit(function(c){if(heroOk(k)&&c.t.indexOf(k)<0)c.t[s-1]=k;if(c.v){delete c.v[s];if(!Object.keys(c.v).length)delete c.v}})})(s,a.k||'');delete vAt[s];return}}
    var u=room.seats[s];if(u&&s!==mySeat&&seatReady(s)&&isAsk(room,s)){askU[s]=u;continue}if(u&&s!==mySeat&&hum[s-1]&&seatReady(s)&&askU[s]===u&&heroUid[s]!==u){var cd=parse(room.card&&room.card[s]);if(!cd.k)continue;heroUid[s]=u;
      if(cd.k!==team[s-1]&&team.indexOf(cd.k)<0&&heroOk(cd.k)){(function(s,k){cfgEdit(function(c){c.t[s-1]=k})})(s,cd.k);return}}}}
function applyCfg(c){if(!c||!c.h||!started||!G.S)return;var s,i,ch=false;
  for(s=1;s<=4;s++){if(c.h[s-1]&&!hum[s-1])lateApply(s);
    else if(!c.h[s-1]&&hum[s-1]&&s!==mySeat){var nm=rawNick(s);hum[s-1]=0;everVac=true;on[s]=0;uid0[s]='';heroUid[s]='';delete freed[s];delete goneNick[s];try{if(away[s])setAway(s,0)}catch(e){}for(i=1;i<=4;i++)if(ctl[i]===s)ctl[i]=0;ctl[s]=0;mgr[s]=0;ch=true;try{G.toast('🚪 '+nm+' 離開了隊伍，座位空出來了',3200)}catch(e){}}}
  if(c.m)for(s=1;s<=4;s++)if(!hum[s-1]&&c.m[s]&&mgr[s]!==c.m[s]){mgr[s]=c.m[s];ch=true}
  if(ch){try{applyCtl()}catch(e){}}
  cfgV=c.v||null;try{myAiFill()}catch(e){}
  if(c.t)for(s=1;s<=4;s++)if(c.t[s-1]&&c.t[s-1]!==team[s-1])doSwap(s,c.t[s-1])}
function doSwap(s,k){var old=team[s-1];team[s-1]=k;if(seatK){delete seatK[old];seatK[k]=s}var cd=playCard(s);
  try{G.eng.swapHero(s,k,cd&&cd.k===k?cardStat(cd):null)}catch(e){}
  try{if(s===mySeat){lastHeroSet(k);G.toast('🙋 你用自己的 '+G.name(k)+' 加入隊伍了',3200)}else if(hum[s-1])G.toast('🙋 '+rawNick(s)+' 帶著 '+G.name(k)+' 加入了',3600);else G.toast('🔁 '+(mgr[s]===mySeat?'你':rawNick(mgr[s]))+'的 '+G.name(k)+' 補上 '+s+'P 的位置',3600)}catch(e){}}
/* 自己等級第二高的英雄；已經在場上就往下順延，都不行才用最高的 */
function spareHero(used){var own=G.owned().slice(),lv={};own.forEach(function(k,i){try{lv[k]=(G.card(k).lv|0)*1000-i}catch(e){lv[k]=-i}});own.sort(function(a,b){return lv[b]-lv[a]});
  var free=own.filter(function(k){return team.indexOf(k)<0&&used.indexOf(k)<0});if(!free.length)return '';if(own[1]&&free.indexOf(own[1])>=0)return own[1];for(var i=2;i<own.length;i++)if(free.indexOf(own[i])>=0)return own[i];return free[0]}
function myAiFill(){if(!started||dead||!room||!room.card)return;var c=parse(room.card[mySeat]),ch=false,s,used=[],V=cfgV||{};if(!c.k||c.q||c.x)return;
  for(s=1;s<=4;s++)if(!V[s]&&!hum[s-1]&&mgr[s]===mySeat&&team[s-1]&&!(c.ai&&c.ai[s]&&c.ai[s].k===team[s-1])&&G.owned().indexOf(team[s-1])>=0){var b=cardOf(team[s-1]);delete b.realm;b.a=1;c.ai=c.ai||{};c.ai[s]=b;ch=true}
  for(s=1;s<=4;s++)if(V[s]&&!hum[s-1]&&mgr[s]===mySeat&&!(c.ai&&c.ai[s]&&c.ai[s].nv===V[s])){var k=spareHero(used),a=k?cardOf(k):{k:''};delete a.realm;a.a=1;a.nv=V[s];if(k)used.push(k);c.ai=c.ai||{};c.ai[s]=a;ch=true}
  if(!ch)return;if(JSON.stringify(c).length>590)for(s in c.ai)if(!V[s]&&!(mgr[s]===mySeat&&!hum[s-1]))delete c.ai[s];if(JSON.stringify(c).length>590)return;room.card[mySeat]=JSON.stringify(c);writeMyCard(c)}
/* 等候室：斷線(關機、當掉、網路斷)超過 1 分鐘的人，隊長那台把座位空出來，新朋友才進得來。自己這台剛斷過網路時不判斷別人 */
function lobSweep(now){if(started||!room||!room.seats||!room.meta||capSeat(room)!==mySeat||room.meta.host!==N.user().uid)return;if(now-lobOkAt>5000||now-lobGapAt<LOB_KEEP+5000)return;
  for(var s=1;s<=4;s++){var u=room.seats[s];if(!u||s===mySeat||isAsk(room,s)){delete lobIn[s];continue}if(!lobIn[s]||lobIn[s].u!==u)lobIn[s]={u:u,at:now,k:0};
    if(!lobIn[s].k&&now-Math.max(seenL[s]||0,lobIn[s].at)>LOB_KEEP){lobIn[s].k=1;var up={};up['mzRooms/'+slot+'/seats/'+s]=null;(function(o){N.update(up).catch(function(){o.k=0;o.at=performance.now()})})(lobIn[s]);try{G.toast(seatName(room,s)+' 斷線超過 1 分鐘，座位先空出來了',3000)}catch(e){}}}}
/* ★ 12-19 老師「玩家斷出去後，他的角色應該要 AI 代理，直到他連線回來」：出發後座位空了＝角色留在場上交給電腦(原本會被送回茶館)；在茶館休息中斷線的也拉回場上 */
function onSeats(seats){if(!room)return;room.seats=seats||{};for(let j=1;j<=4;j++)if(!room.seats[j]){stale[j]=(room.card&&room.card[j])||'';delete askU[j];if(started&&hum[j-1]&&j!==mySeat&&!freed[j]){everVac=true;freed[j]=2;goneNick[j]=goneNick[j]||rawNick(j)}}   /* ★ 掛機被請出去、主動清掉座位的也記成「空出來了」：不然新的人一坐進來，會被當成斷線很久馬上又清掉(補不進人的根因) */for(let j=1;j<=4;j++)if(freed[j]===1&&!room.seats[j])freed[j]=2;   /* 確定雲端座位已清空，之後再被補上才算「回來了」 */for(let j=1;j<=4;j++)if(hum[j-1]&&j!==mySeat&&!room.seats[j]){if(started){if(away[j])setAway(j,0);if(on[j]){on[j]=0;for(let i=1;i<=4;i++)if(ctl[i]===j)ctl[i]=0;try{applyCtl()}catch(e){}}}else setAway(j,j)}try{lateScan()}catch(e){}try{cfgScan()}catch(e){}if(!seats||seats[mySeat]!==N.user().uid)seatChk(true)}   /* ★ 連線修正：我的座位不見了(離線太久被空出來)→確認後自動重新加入，不再只跳一句話就卡住 */

/* ===== 幻境幣、商店、祝福全隊共用：買賣一律由隊長那台判定 =====
   隊友那台把要求(Q＋編號~動作~東西)跟出手放在同一個封包送出；隊長那台照順序一筆一筆處理，
   結果(每個座位最後一筆的編號和結果)跟「現在的錢、地圖點亮了沒、祝福累積、誰還有祝福沒選」一起放在世界狀態的 m 區塊。
   每台都記著這個 m 區塊，所以隊長換人時錢和已售出不會回到舊數字；編號不比上一筆大的要求一律不再處理，不會重複扣錢。 */
var shopReq=null,ackOf={},owed=[0,0,0,0,0],owedR=['','','','',''];   /* owedR：每個座位「還沒選的祝福」各是什麼稀有度(1 普通 2 稀有 3 傳說)，由隊長那台依事件決定，例 '12'＝先一個普通再一個稀有 */
/* 全隊共用背包：內容(消耗品、包包裡的裝備、每個座位身上穿的)由隊長那台寫在房間的 bag 這一格，有變才寫；每台照著顯示。
   背包鎖(老師 12-13)：打開物品包要先跟隊長那台拿鎖，同時間只有一個人能開；喝藥、穿脫裝備不用鎖，由隊長那台一筆一筆判定。 */
var bagLk={s:0,at:0},lkSeen=0,bagWant=false,bagStr='',bagPend=false,bagAt=0,bagReady=true,myLkAt=0,myLkWarn=false,actAt=0;
// 隊長連同整袋道具送出當趟幸運與至寶快照。隊員及重新連線的隊長只還原，不抽獎、不寫倉庫。
const treasureSources=['','杏花妖','幸運草・菁英','幸運草・小怪','BOSS 寶箱@1星','BOSS 寶箱@2星','BOSS 寶箱@3星']
function teamBag(){
 const raw=G.eng.bagGet(),S=G.S
 const drops=(S.treBag||[]).map(q=>[q.gid,q.id,Math.max(0,treasureSources.indexOf(q.src)),q.t,q.own|0,q.ou||''])   // ★ 12-20 至寶帶主人(座位＋帳號)，換隊長不影響持有權
 const luck=[S.luckStacks|0,S.luckStreak|0,S.treGot?1:0,S.treOk?1:0,S.treQ||'',drops]
 return raw.slice(0,-1)+',"luck":'+JSON.stringify(luck)+'}'
}
function restoreTeamBag(raw){
 const S=G.S
 if(!S)return
 let bag
 try{bag=JSON.parse(raw)}catch{return}
 if(!Array.isArray(bag?.i))return
 G.eng.bagSet(raw)
 bagStr=raw
 if(!Array.isArray(bag.luck))return
 const [stacks,streak,got,ok,q,drops]=bag.luck
 const uint=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
 if(!uint(stacks,30)||!uint(streak,2)||!uint(got,1)||!uint(ok,1)||
    typeof q!=='string'||! /^(?:\d{1,7}\/\d{1,7})?$/.test(q)||!Array.isArray(drops))return
 const defs=window.__mzTeaApi?.tre?.(),seenIds=new Set(),loot=[]
 for(const row of drops){
  if(!Array.isArray(row))return
  const [gid,id,src,t,own,ou]=row
  if(typeof gid!=='string'||!/^T[a-z0-9]+-[a-z0-9]{0,6}$/.test(gid)||!defs||
     typeof id!=='string'||!Object.hasOwn(defs,id)||!uint(src,treasureSources.length-1)||!uint(t,Number.MAX_SAFE_INTEGER))return
  if(seenIds.has(gid))continue
  seenIds.add(gid)
  loot.push({gid,id,n:defs[id].n,src:treasureSources[src],t,lv:1,exp:0,on:'',own:uint(own,4)?own:0,ou:typeof ou==='string'&&/^[A-Za-z0-9_-]{0,64}$/.test(ou)?ou:''})
 }
 Object.assign(S,{luckStacks:stacks,luckStreak:streak,treGot:got,treOk:ok,treQ:q,treBag:loot})
}
function resumeTeamBag(){
 N.get('mzRooms/'+slot+'/bag').then(function(b){
  if(!isHost||!G.S)return
  if(b&&b.t>=gT0)restoreTeamBag(String(b.d))
  bagReady=true
 },function(){
  // 沒讀到時不能拿空背包蓋掉原本快照。
  if(isHost&&G.S&&!bagReady)setTimeout(resumeTeamBag,1500)
 })
}
function mStr(){var o=G.eng.shopGet(),a=[],s;for(s=1;s<=4;s++)if(ackOf[s])a.push(s+','+ackOf[s].id+','+ackOf[s].c);return o.coins+'|'+o.map+'|'+owedR.slice(1).join('.')+'|'+o.bl+'|'+a.join(';')+'|'+(bagLk.s|0)+'|'+(o.gs||'')+'|'+(o.explored||0)+'|'+(o.teaRate||0)}   /* 第 7 格：兩位商人賣的裝備(各 4 件的編號＋已售出記號) */
function lockSeen(ls){if(ls===lkSeen)return;lkSeen=ls;
  if(G._bagOpen&&ls!==mySeat&&!(shopReq&&!shopReq.done))G.eng.bagClose('太久沒有操作，背包自動關上了（讓隊友也能用）');
  if(!ls&&bagWant){bagWant=false;G.toast('🎒 背包可以使用了',2400)}}
function mApply(v,all){var p=String(v).split('|'),s;if(p.length<5)return;
  String(p[4]).split(';').forEach(function(q){var a=q.split(',');if(+a[0]>=1&&+a[0]<=4&&+a[1])ackOf[+a[0]]={id:+a[1],c:a[2]||'n'}});
  var oo=String(p[2]).split('.');for(s=1;s<=4;s++){owedR[s]=String(oo[s-1]||'').replace(/[^123]/g,'').slice(0,9);owed[s]=owedR[s].length}
  if(all||!isHost)G.eng.shopSet({coins:+p[0]||0,map:+p[1]||0,bl:p[3]||'',gs:p[6]||'',explored:+p[7]||0,teaRate:+p[8]||0});
  var r=shopReq,k=ackOf[mySeat];if(r&&!r.done&&k&&k.id===r.id){r.done=1;r.cb(k.c)}
  else if(r&&r.done===2&&k&&k.id===r.id&&k.c==='ok'){r.done=1;var b=r.body.split('~');   /* 等太久以為沒成功，其實隊長那台有處理 */
    if(b[0]==='b'){G.toast('剛剛那一筆其實有買成，東西已經在全隊包包裡',3000);try{G.gotLate(b[1])}catch(e){}}}
  if(!all)lockSeen(+p[5]||0)}
/* 這個座位的人能不能操作某個座位的角色：自己的角色，或歸他管的電腦隊友(不能動別的玩家角色身上的裝備) */
function canOp(s){return function(cs){cs=+cs;return cs>=1&&cs<=4&&(cs===s||(!hum[cs-1]&&mgr[cs]===s))}}
/* 隊長那台：處理一筆要求，回傳結果代碼 */
function hostOp(s,q){var now=performance.now(),op=q[0]||'';
  if(op==='L'){if(q[1]==='1'){if(bagLk.s&&bagLk.s!==s)return 'k'+bagLk.s;bagLk={s:s,at:now};return 'ok'}if(bagLk.s===s)bagLk.s=0;return 'ok'}
  if(bagLk.s===s)bagLk.at=now;
  return G.eng.shop({seat:s,name:seatName(room,s),op:op,a:q[1]||'',b:q[2]||'',c:q[3]||'',owed:owed,owedR:owedR,can:canOp(s)})}
/* 我下一個要選的祝福是什麼稀有度(畫面顯示用；實際給幾級由隊長那台照它自己記的算) */
G.nextRar=function(){return +String(owedR[mySeat]||'').charAt(0)||1};
/* 隊長那台：某個事件要給某個座位一個祝福(rar 1 普通／2 稀有／3 傳說) */
G.blOwe=function(seat,rar){if(!isHost||!(seat>=1&&seat<=4))return false;rar=Math.max(1,Math.min(3,rar|0));if(owedR[seat].length>=9)return false;owedR[seat]+=String(rar);owed[seat]=owedR[seat].length;secLast.m='';return true};
/* 遊戲那邊要買／賣／用東西／穿脫裝備／開關背包時呼叫(每一台都走這裡，隊長那台直接判定) */
G.req=function(body,cb0){var now=performance.now(),cb=function(c){if(body==='L~1'){if(c==='ok'){myLkAt=now;myLkWarn=false}else if(c.charAt(0)==='k')bagWant=true}cb0(c)};
  if(G._bagOpen)myLkAt=now;
  if(isHost){var c=hostOp(mySeat,body.split('~'));secLast.m='';cb(c);return}
  if(body==='L~0'){pushAct(myChar,'QX');cb('ok');return}   /* 關背包＝放開鎖：不用等回覆，也不擋下一筆(例如緊接著喝藥) */
  if(shopReq&&!shopReq.done&&now-shopReq.at<8000){cb('busy');return}
  if(ghost){cb('n');return}
  shopReq={id:Math.round(N.now()),body:body,cb:cb,at:now,done:0,n:1};pushAct(myChar,'Q'+shopReq.id+'~'+body)};
G.nameOf=function(s){return seatName(room,s)};
G.uidOf=function(s){return room&&room.seats&&room.seats[s]||''};G.myUid=function(){try{return N.user().uid||''}catch(e){return ''}};G.mySeat=function(){return mySeat};
function shopTick(now){var r=shopReq;
  if(r&&!r.done){var age=now-r.at;if(age>8000){r.done=2;r.cb('t')}else if(age>2500*r.n){r.n++;pushAct(myChar,'Q'+r.id+'~'+r.body)}}   /* 沒收到回覆就再送一次(同一個編號，隊長那台不會算兩次) */
  var sec=(cfg&&cfg.bagLockSec||30)*1000;
  if(G._bagOpen){   /* 我開著背包：有在操作就定時跟隊長那台說「我還在用」；快到時間提醒一次 */
    if(actAt>myLkAt&&now-myLkAt>8000){myLkAt=now;myLkWarn=false;if(isHost){if(bagLk.s===mySeat)bagLk.at=now}else if(!r||r.done)G.req('L~1',function(){})}
    if(!myLkWarn&&now-myLkAt>sec-7000){myLkWarn=true;G.toast('⏳ 再不操作，背包幾秒後會自動關上（讓隊友也能用）',3000)}}
  if(isHost){if(bagLk.s&&(now-bagLk.at>sec||(bagLk.s!==mySeat&&on[bagLk.s]===0))){bagLk.s=0;secLast.m=''}lockSeen(bagLk.s|0);
    /* 背包內容有變就寫到房間的 bag 那一格 */
    if(bagReady&&!bagPend&&now-bagAt>300){bagAt=now;var s=teamBag();if(s!==bagStr){if(s.length>7900){if(!shopTick.big){shopTick.big=1;G.toast('包包裡的東西太多，隊友那邊可能看不到最新的內容：先賣掉或丟掉一些',4000)}}
        else{bagPend=true;var up={};up['mzRooms/'+slot+'/bag']={d:s,t:N.ts()};cnt('up','背包',s.length+24);N.update(up).then(function(){bagPend=false;bagStr=s},function(){bagPend=false;lat.fail++})}}}
    if(now-(shopTick.au||0)>5000){shopTick.au=now;try{if(G.eng.gearAudit())G.toast('⚠ 發現編號重複的裝備，先扣住標「待確認」，不能穿也不能帶走',4000)}catch(e){}}}}
/* ★ 12-15 主遊戲正式版連線獎勵：隊長那台把全隊獎勵數量寫在房間的 rw 這一格(有變才寫、最快 4 秒一次；結束時一定寫到成功為止)，隊員照這份結算。公開試玩版不會用到 */
var rwStr='',rwAt=0,rwPend=false,actN=0;
function rwPut(s,force,n){if(!MPK||!isHost||!slot||s===rwStr)return;var now=performance.now();if(rwPend||(!force&&now-rwAt<4000)){if(force&&(n|0)<20)setTimeout(function(){rwPut(s,true,(n|0)+1)},400);return}rwAt=now;rwPend=true;var up={};up['mzRooms/'+slot+'/rw']={d:s,t:N.ts()};
  /* ★ 12-20 防複製：結算那一筆跟「包包最後的內容」同一次寫上去，隊員分裝備時看到的一定是最後的包包 */
  if(force&&bagReady){try{var bs=teamBag();if(bs.length<=7900&&bs!==bagStr){up['mzRooms/'+slot+'/bag']={d:bs,t:N.ts()};bagStr=bs}}catch(e){}}
  N.update(up).then(function(){rwPend=false;rwStr=s},function(){rwPend=false;if(force&&(n|0)<20)setTimeout(function(){rwPut(s,true,(n|0)+1)},600)})}
function onRw(b){if(!b||!G.S||b.t<gT0||isHost)return;var d=String(b.d);setTimeout(function(){try{G.eng.rwSet(d)}catch(e){}},400)}   /* 等同一次寫上來的包包先套用，再分裝備 */
function onBag(b){if(!b||!G.S||b.t<gT0)return;if(isHost)return;cnt('dn','背包',String(b.d).length+24);restoreTeamBag(String(b.d))}
function hostShop(s,cs,k){if(k==='QX'){if(bagLk.s===s){bagLk.s=0;secLast.m=''}return}var q=k.slice(1).split('~'),id=+q[0];if(!id||!hum[s-1]||(ackOf[s]&&id<=ackOf[s].id))return;
  ackOf[s]={id:id,c:hostOp(s,q.slice(1))};secLast.m=''}
/* 裝備每一次轉手、變更：隊長那台寫一筆到這間房的紀錄(誰、哪一件、做了什麼、時間) */
G.onGLog=function(r){if(!isHost)return;try{var up={},o={k:'gear',code:code,w:r.w,gid:r.gid,n:r.n,src:r.src,by:r.by?seatName(room,r.by)+'('+r.by+'P)':'',to:r.to?seatName(room,r.to)+'('+r.to+'P)':''};
  up['mzLogs/'+N.newId()]={t:N.ts(),by:N.user().uid,slot:slot,d:JSON.stringify(o)};N.update(up).catch(function(){})}catch(e){}};
document.addEventListener('pointerdown',function(){actAt=performance.now()},true);document.addEventListener('keydown',function(){actAt=performance.now()},true);
/* 出手 */
// 合作訊號走既有出手通道，只允許預設短語與地圖座標。
G.ownerOf=cs=>ctl[cs]||0
G.playerSeat=s=>!!hum?.[s-1]
G.answering=()=>answerSeat||mySeat
const busySeat=[],pingAt=[]
function prepState(){
 const visible=$('modal')?.style.display==='flex'||!!$('mzSetW')
 return visible&&!shareInfo()&&!lastPanel&&!G.S?.orbS?.pick?8:0
}
G.partyStatus=cs=>{
 const s=ctl[cs]||cs
 if(!hum[s-1])return '電腦'
 if(!on[s]&&s!==mySeat||!room?.seats?.[s])return 'AI代理'
 if(away[s])return '茶館'
 if(!ctl[cs])return '電腦'
 if((isHost?G.S?.bt?.kb:remoteBattle)?.responder===s||G.S?.orbS?.pick?.i===idxOf[cs]||(isHost?quizNode&&answerSeat:sharedSeat)===s)return '答題'
 if(s===mySeat?prepState():busySeat[s])return '整備'
 return ''
}
function pingReceive(s,k,x,y){
 if(G.detail?.ping===false)return false
 const now=performance.now()
 if(!Number.isInteger(k)||k<0||k>4||!Number.isFinite(x+y)||x<0||y<0||x>50000||y>50000||now-(pingAt[s]??-2000)<950)return false
 pingAt[s]=now
 G.S.signal={s,k,x,y,until:now+7500}
 G.toast(s+'P　'+['集合','救我','發現寶箱','跟我走','地圖標記'][k],1800)
 return true
}
G.signal=(k,x,y)=>{
 if(!G.S||!started||G.S.mpOver||restPoint||G.quizPaused())return
 x=Math.round(x);y=Math.round(y)
 if(pingReceive(mySeat,k,x,y))pushAct(myChar,'P'+k,x,y)
}
function partyReport(S){
 return [1,2,3,4].map(i=>(S.contrib?.[i]||[0,0,0,0]).map(Math.round).join(',')).join(';')
}
function readReport(S,v){
 const a=v.split(';').map(r=>r.split(',').map(Number))
 if(a.length!==4||a.some(r=>r.length!==4||r.some(n=>!Number.isSafeInteger(n)||n<0)))return
 S.contrib={1:a[0],2:a[1],3:a[2],4:a[3]}
}
function pushAct(cs,k,dx,dy,packet){actQ.push((++actSeq)+':'+cs+':'+k+((dx||dy||packet)?':'+(dx||0)+':'+(dy||0):'')+(packet?':'+packet:''));if(actQ.length>4)actQ.shift()}
function onLocalAct(k,ai,fol,dx,dy,packet){if(G.quizPaused())return false;if(!fol){if(downPos||ghost)return false;pushAct(myChar,k,dx,dy,packet);if(MPK){actN++;try{sessionStorage.setItem('mp_acts',String(actN))}catch(e){}}return true}
  if(isHost){var s=seatAt[ai];if(s&&ctl[s]===0)pushAct(s,k,dx,dy,packet)}return true}
/* ===== 緊急救援(老師 12-13)：全部由隊長那台判定。隊友按救援→送「R座位」給隊長；隊長那台開始讀條(window.__mzRS.start)，
   再把「誰在救誰、讀了幾秒、誰還在虛弱」放進世界封包的 u 段，每台照著畫讀條和虛弱。 ===== */
var rescReq=0,rescMine=false;
G.resc=function(who){if(isHost||downPos||ghost||!G.S)return false;var s=seatAt[who];if(!s)return false;var now=performance.now();if(now-rescReq<600)return false;rescReq=now;pushAct(myChar,'R'+s);return true};
function hostResc(s,cs,ws){var S=G.S,R=window.__mzRS;if(!R||!S||!(ws>=1&&ws<=4)||!(cs>=1&&cs<=4)||ctl[cs]!==s)return;
  if(R.start(idxOf[ws],idxOf[cs])&&S.resc){S.resc._net=performance.now()+700}}   /* 別台的人剛停下來時，這台看到的位置還在滑到定點：前 0.7 秒讓起點跟著它，不會誤判成「移動了」 */
function rescStr(S){var r=S.resc,w=[],s;for(s=1;s<=4;s++){var t=S.team[idxOf[s]];w.push(t&&t.alive&&t.st&&t.st.weak?Math.ceil(t.st.weak.t):0)}
  return 'u'+(r&&seatAt[r.by]&&seatAt[r.who]?seatAt[r.by]+','+seatAt[r.who]+','+Math.round(r.t*10):'')+'/'+w.join(',')+'/'+Math.max(0,Math.round(((S.tstop||0)-G.time)*10))+','+Math.max(0,Math.ceil((S.tstopCd||0)-G.time))}   /* 第三段：時間暫停還剩幾秒(×10)、冷卻還剩幾秒＝各台的「全停」和冷卻都照隊長那台 */
function rescApply(v){var S=G.S,p=v.split('/'),a=p[0]?p[0].split(',').map(Number):null,w=(p[1]||'').split(','),s,old=S.resc,now=performance.now();
  if(a&&idxOf[a[0]]!=null&&idxOf[a[1]]!=null){var by=idxOf[a[0]],who=idxOf[a[1]],bp=by===S.ai?S:(S.team[by]&&S.team[by].ps)||S;
    if(old&&old.by===by&&old.who===who)old.t=a[2]/10;else S.resc={by:by,who:who,t:a[2]/10,x:bp.x,y:bp.y,hp:S.team[by]?S.team[by].hp:1};
    if(by===S.ai&&!rescMine){rescMine=true;G.toast('🚑 正在救援 '+G.name(S.team[who].k)+'，請站著不要動',2400)}
    else if(by!==S.ai&&now-rescReq<1500){rescReq=0;G.toast('已經有隊友在救援了（一次只能有一位）',2000)}}
  else{if(old){var wd=S.team[old.who];if(rescMine&&wd&&!wd.alive)setTimeout(function(){var S2=G.S;if(S2&&S2.team[old.who]&&!S2.team[old.who].alive)G.toast('救援中斷了，要從頭再來',1800)},500)}S.resc=null;rescMine=false}
  if(p[2]){var ts=p[2].split(','),tr=(+ts[0]||0)/10;if(tr>0){if(!(S.tstop>G.time))S.tstopOn=1;S.tstop=G.time+tr}else if(S.tstop>G.time+.25)S.tstop=G.time;S.tstopCd=G.time+(+ts[1]||0)}
  for(s=1;s<=4;s++){var t=S.team[idxOf[s]],n=+w[s-1]||0;if(!t||!t.st)continue;if(n>0){if(t.st.weak)t.st.weak.t=n;else t.st.weak={t:n,max:30}}else if(t.st.weak)delete t.st.weak}}
/* ===== 光之一擊(老師 12-14 晚)：光球位置、誰在回答、最近一次結果，放進世界封包的 o 段；作答的人用出手訊號 Oq(出了哪一題)／O1、O0(選了哪個、對或錯)回報隊長 ===== */
G.orbAct=function(k,a,b){pushAct(myChar,'O'+k,(a|0)+1,(b|0)+1)};
G.orbHum=function(){var r=[],c;for(c=1;c<=4;c++){var s=ctl[c];if(s&&(s===mySeat||on[s]!==0)&&idxOf[c]!=null)r.push(idxOf[c])}return r};
G.orbOn=function(i){var c=seatAt[i],s=c?ctl[c]:0;return !!(s&&(s===mySeat||on[s]!==0))};
G.orbName=function(i){var c=seatAt[i],s=c?ctl[c]:0;try{return s?seatName(room,s):''}catch(e){return ''}};
function orbStr(S){var tt=S.orbS,ob=tt&&tt.orbs&&tt.orbs[0],p=tt&&tt.pick,ls=tt&&tt.last;
  return 'o'+(ob?Math.round(ob.x)+','+Math.round(ob.y):'')+'/'+(p&&seatAt[p.i]?[seatAt[p.i],p.q,p.si,p.sel,p.res].join(','):'')+'/'+(ls&&seatAt[ls.i]?[ls.n,seatAt[ls.i],ls.ok,ls.d|0].join(','):'')}
function orbApply(v){var p=v.split('/'),a=p[0]?p[0].split(',').map(Number):null,b=p[1]?p[1].split(',').map(Number):null,c=p[2]?p[2].split(',').map(Number):null;
  G.eng.orbSet(a,b&&idxOf[b[0]]!=null?{i:idxOf[b[0]],q:b[1],si:b[2],sel:b[3],res:b[4]}:null,c&&idxOf[c[1]]!=null?{n:c[0],i:idxOf[c[1]],ok:c[2],d:c[3]|0}:null)}
function flushActs(){if(lobActBusy)return;if(actPending||!actQ.length||actQ[actQ.length-1]===actLastSent)return;var now=performance.now();if(now-actLastAt<90)return;var d=actQ.join(';');actLastSent=actQ[actQ.length-1];actLastAt=now;actPending=true;
  var up={};up['mzRooms/'+slot+'/act/'+mySeat]={d:d,t:N.ts()};cnt('up','出手',d.length+24);N.update(up).then(function(){actPending=false},function(){actPending=false;lat.fail++;actLastSent=''})}
function onActs(a){if(!a||!G.S)return;restActs=a;restActSee();for(var s=1;s<=4;s++){var o=a[s];if(!o||s===mySeat||o.t===actSeen['t'+s]||o.t<gT0)continue;actSeen['t'+s]=o.t;cnt('dn','出手',String(o.d).length+24);
  var first=actSeen[s]===undefined&&resumed;
  String(o.d).split(';').forEach(function(en){var q=en.split(':'),sq=+q[0],cs=+q[1],k=q[2]||'';if(k.charAt(0)==='Q')k=q.slice(2).join(':');   /* ★ 12-20 隊友要求(Q)本身可能含「:」(賣裝備 s~g:編號、賣素材 s~m:代號)，不可被切掉，否則隊友賣裝備/素材一律失敗 */if(!(sq>(actSeen[s]||0)))return;actSeen[s]=sq;if(first||away[s]||!room?.seats?.[s])return;
    if(/^P[0-4]$/.test(k)){if(N.now()-o.t<8000)pingReceive(s,+k[1],+(q[3]||0),+(q[4]||0));return}
    if(k[0]==='L'){
     const K=G.S.bt?.kb
     if(isHost&&K&&!K.done&&kbOwner(K)===s&&ctl[cs]===s){
      const [round,id,pick]=k.slice(1).split('~').map(Number)
      if(round===K.lockRound){if(pick)G.eng.kbPick(id,cs);else K.followId=Number.isSafeInteger(id)?id:0}
     }
     return
    }
    if(k[0]==='Y'){const a=k.slice(1).split('~');receiveAnswer(s,+a[0],+a[1]);return}
    if(k[0]==='I'){if(G.quizPaused()&&!/^(take|harv)~/.test(k.slice(1)))handleField(s,cs,k.slice(1));else if(!G.quizPaused())handleField(s,cs,k.slice(1));return}   /* ★ 12-20：共用視窗開著時也收下(排隊等視窗關) */
    if(G.quizPaused()&&k[0]!=='O')return
    if(k.charAt(0)==='S'){if(isHost)hostSwitch(s,+k.slice(1));return}
    if(k.charAt(0)==='Q'){if(isHost)hostShop(s,cs,k);return}
    if(k.charAt(0)==='R'){if(isHost)hostResc(s,cs,+k.slice(1));return}
    if(k.charAt(0)==='O'){if(isHost&&cs>=1&&cs<=4&&ctl[cs]===s)try{G.eng.orbMsg(idxOf[cs],k.slice(1),(+q[3]||0)-1,(+q[4]||0)-1)}catch(e){}return}
    if(!(cs>=1&&cs<=4)||cs===myChar||'a12bH34'.indexOf(k)<0||k.length!==1)return;if(!(ctl[cs]===s||(ctl[cs]===0&&s===capS)))return;
    G.eng.act(idxOf[cs],k,+q[3]||0,+q[4]||0,q[5])})}}

/* 隊長那台：把「世界現在的樣子」整理成一小段文字 */
function onTele(o){teles.push({id:++teleId,o:o,at:performance.now()})}
function prim(o,q){for(var k in o){var v=o[k];if(k.charAt(0)==='_'||k==='t'||k==='src')continue;if(typeof v==='number'||typeof v==='string'||typeof v==='boolean')q[k]=typeof v==='number'?Math.round(v*100)/100:v;
  else if(Array.isArray(v)&&v.length<=12)try{q[k]=JSON.parse(JSON.stringify(v,function(_,x){return typeof x==='number'?Math.round(x*10)/10:x}))}catch(e){}}return q}   /* 陣列(例如 BOSS 大招的安全區)也要帶，不然隊友那台畫不出來 */
// 只轉送題目和祝福的顯示資料，答案、事件處理與獎勵留在隊長端。
let sharedSeat=0,quizRev=0,quizNode=null,answerSeat=0,allowedNodes=[],remoteClick=false,lastPanel='',sharedAt=0
function canAnswer(s){
 return !!(s&&room?.seats?.[s]&&hum[s-1]&&!isAsk(room,s)&&!away[s]&&(s===mySeat||performance.now()-(seen[s]||stat.t0)<6500))
}
function shareInfo(){
 const box=$('mbox')
 if(!isHost||!started||!G.S||G.S.mpOver||G.S.orbS?.pick||!box||$('modal').style.display!=='flex')return null
 const node=box.querySelector('#qres,.pz,.bl,#bkY,#mq,#wqYes,#wqOk,#angGo,#cB,.rwc,.mpS,[data-mps]')   /* ★ 12-20 審查：知識戰結算、知識戰寶箱、小天使送回、BOSS 全倒 也給隊友看 */   /* ★ 12-19 老師「開啟寶箱的收穫視窗，隊友也要看得到」：.rwc＝寶箱/獎勵清單 */
 if(!node)return null
 return {box,node,quiz:!node.matches('.bl,#bkY,#wqYes,#wqOk,#angGo,#cB,.rwc,.mpS,[data-mps]')}
}
// 只凍結模擬。位置心跳、作答與隊長交接仍由 pump 處理。
G.quizPaused=()=>!!(started&&G.S&&!G.S.mpOver&&(isHost?shareInfo():lastPanel||(!restPoint&&panelRx?.parts.includes(null)&&performance.now()-(panelRx.at||0)<6000)||remoteBattle?.reading))
function eligible(){return [1,2,3,4].filter(s=>s!==mySeat&&canAnswer(s))}
function quizStep(){
 const info=shareInfo()
 if(!info){if(quizNode){quizNode=null;allowedNodes=[];answerSeat=0;$('mpAssign')?.remove()}return null}
 const {box,node}=info;let quiz=info.quiz
 /* ★ 12-20 審查：誰打開寶箱／謎題／NPC，就先由誰回答(原本一律隊長)；委託接受、小天使挑戰、營地選項也讓打開的人按 */
 if(node!==quizNode){quizNode=node;quizRev++;answerSeat=(opener&&performance.now()-opener[1]<4000&&canAnswer(opener[0]))?opener[0]:mySeat;opener=null;allowedNodes=[]}
 if(!canAnswer(answerSeat))answerSeat=mySeat
 if(!quiz&&answerSeat!==mySeat&&node.matches('#wqYes,#wqOk,#angGo,#cB,#bkY'))quiz=true
 const seats=eligible()
 const done=box.querySelector('#qok,#pzok')
 if(done)answerSeat=mySeat
 if(quiz&&!done&&!$('mpAssign')){
  const bar=document.createElement('div');bar.id='mpAssign';bar.className='row'
  box.prepend(bar)
 }
 const bar=$('mpAssign')
 if(bar&&done)bar.remove()
 else if(bar&&bar.dataset.sig!==[answerSeat,...seats].join()){
  bar.dataset.sig=[answerSeat,...seats].join()
  bar.innerHTML='<button class="mb" type="button">'+(answerSeat===mySeat?'指定隊友回答':'收回答題權 · '+answerSeat+'P 作答中')+'</button>'
  const b=bar.firstChild;b.disabled=!seats.length&&answerSeat===mySeat
  b.onclick=()=>{
   if(answerSeat!==mySeat){answerSeat=mySeat;quizRev++;quizStep();return}
   if(bar.children.length>1){while(bar.lastChild!==b)bar.lastChild.remove();return}
   eligible().forEach(s=>{let c=document.createElement('button');c.className='mb';c.textContent=s+'P '+seatName(room,s)
    c.onclick=()=>{if(!canAnswer(s))return;answerSeat=s;quizRev++;quizStep()};bar.appendChild(c)})
  }
 }
 const items=[...box.querySelectorAll('button,#pzg>div,.pz circle.spot')].filter(b=>!b.closest('#mpAssign')&&!['qHint','qok','pzok','blRe'].includes(b.id))
 if(items.length!==allowedNodes.length||items.some((b,i)=>b!==allowedNodes[i]))quizRev++
 allowedNodes=items
 const grid=box.querySelector('#pzg')
 const pic=box.querySelector('img.pic')?.getAttribute('src')
 const text=q=>box.querySelector(q)?.textContent.trim().slice(0,300)||''
 const ks=box.querySelector('#kstar small')?.textContent||'',rw=[...box.querySelectorAll('.rwc>*')].map(x=>x.innerText.replace(/\s+/g,' ').trim()).filter(Boolean).slice(0,14).map(t=>t.slice(0,90))   /* ★ 12-19 知識之星進度(例 1／3)也給隊友看 */
 const bp=box.classList.contains('blPicking')?(box.querySelector('.blc.blGo .blN')?.textContent||'').slice(0,30):''   /* ★ 12-19 隊長選好的祝福名稱，隊友那台播放大特效 */
 return {v:quizRev,s:answerSeat,q:quiz?1:0,ks,rw,bp,h:text('h2'),p:text('p:not(#mToast)')||text('.say'),t:text('.q,.qt'),f:text('#qres,.qans,#pzt,#pzn'),w:+(/repeat\((\d+)/.exec(grid?.style.gridTemplateColumns||'')?.[1]||0),pic,
 sv:(()=>{const g=box.querySelector('.pz svg');if(!g||!g.querySelector('circle.spot'))return 0;return {vb:g.getAttribute('viewBox')||'',p:[...g.querySelectorAll('path')].slice(0,12).map(p=>[(p.getAttribute('d')||'').slice(0,4000),p.getAttribute('fill')||'',p.getAttribute('stroke')||''])}})(),sq:box.querySelector('#pzpl')?.dataset.seq||'',
 a:items.map(b=>b instanceof SVGElement?['@'+b.getAttribute('cx')+','+b.getAttribute('cy'),0,0,/3fbf6a|63, 191, 106/.test(b.style.fill)?'o':/e0443a|224, 68, 58/.test(b.style.fill)?'x':0,0]:[(b.innerText.trim().replace(/\n?[✔✘][^\n]*$/,'').trim()||b.innerText.trim()).slice(0,175)||((b.style.backgroundColor==='rgb(93, 107, 78)')?'■':'·'),b.disabled?1:b.classList.contains('sel')||b.style.borderColor?'s':0,b.parentNode===grid?1:0,b.classList.contains('qa-ok')?(b.dataset.tg==='✔ 答對'?'O':'o'):b.classList.contains('qa-ng')?'x':0,b.classList.contains('blc')?(b.querySelector('.blArt img')?.getAttribute('src')||'')+'|'+((b.className.match(/\bt([agby])\b/)||[])[1]||'a'):0])}   /* ★ 12-19 老師「連線時隊友也要能看見選擇祝福的圖片」：第 5 欄＝祝福卡圖片|類型 */   /* ★ 12-19 老師「連線時作答，隊友看不到選了甚麼也不知道正確答案」：第 4 欄 O＝選了而且對、o＝正確答案、x＝選錯的 */
}
function receiveAnswer(s,v,i){
 if(!isHost||!canAnswer(s)||s!==answerSeat||s===mySeat||v!==quizRev||!shareInfo()?.quiz)return
 const b=allowedNodes[i]
 if(!b?.isConnected||b.disabled||!$('mbox').contains(b) )return
 remoteClick=true;quizRev++
 try{if(typeof b.click==='function')b.click();else b.dispatchEvent(new MouseEvent('click',{bubbles:true}))}finally{remoteClick=false}
}
window.addEventListener('click',e=>{
 if(isHost&&answerSeat&&answerSeat!==mySeat&&!remoteClick&&quizNode?.isConnected&&e.target.closest('#mbox')&&!e.target.closest('#mpAssign,#qHint,#qok,#pzok')){
  e.preventDefault();e.stopImmediatePropagation()
 }
},true)
window.addEventListener('keydown',e=>{
 if(isHost&&answerSeat&&answerSeat!==mySeat&&quizNode?.isConnected&&/^(Arrow|Key[WASD])/.test(e.code))e.stopImmediatePropagation()
},true)
let sqLast='',panelText='',panelParts=[],panelSeq=0,panelCursor=0,panelRx=null
function sendPanel(d,sec){
 const json=JSON.stringify(d)
 if(json.length<=1550){panelText='';sec('Y','Y'+json,1500);return}
 if(panelText!==json){
  panelText=json;panelSeq++;panelParts=[];panelCursor=0
  for(let i=0;i<json.length;i+=900)panelParts.push(json.slice(i,i+900))
 }
 const j=panelCursor++%panelParts.length
 sec('Y','Y'+JSON.stringify([panelSeq,j,panelParts.length,panelParts[j]]),1500)
}
function readPanel(d){
 if(!Array.isArray(d)){panelRx=null;viewShared(d);return}
 const [id,j,n,part]=d
 if(!Number.isInteger(n)||n<1||n>96||!Number.isInteger(j)||j<0||j>=n||typeof part!=='string')return
 if(panelRx?.id!==id)panelRx={id,parts:Array(n).fill(null),at:performance.now()}
 panelRx.parts[j]=part
 if(!panelRx.parts.includes(null))viewShared(JSON.parse(panelRx.parts.join('')))
}
let bpShown=''
function viewShared(d){
 sharedSeat=d?.q?d.s:0
 if(!d?.bp)bpShown=''
 else{if(d.bp!==bpShown){bpShown=d.bp;$('mpShared')?.remove();lastPanel='';const t=document.createElement('span');t.textContent=d.bp;try{G.eng.blGot?.('隊長選了祝福<b>'+t.innerHTML+'</b><span>全隊一起變強</span>')}catch(e){}}return}
 if(restPoint||!d||!d.v){$('mpShared')?.remove();lastPanel='';return}
 const signature=JSON.stringify(d)
 if(signature===lastPanel&&$('mpShared'))return
 lastPanel=signature
 let pane=$('mpShared')
 if(!pane){
  pane=document.createElement('section');pane.id='mpShared'
  pane.style.cssText='position:fixed;z-index:58;inset:0;display:grid;place-items:center;background:#07112290;padding:8px'
  document.body.appendChild(pane)
 }
 const active=d.q&&d.s===mySeat
 const card=document.createElement('div')
 card.style.cssText='background:#fff9eb;color:#152b42;border:3px solid #f4bf46;border-radius:22px;padding:16px;max-height:86vh;overflow:auto;width:min(570px,88vw);font:600 clamp(15px,2.2vh,21px)/1.45 system-ui;text-align:center;box-shadow:0 12px 44px #0006'
 const line=(tag,t)=>{if(t){let n=document.createElement(tag);n.style.margin='5px 0';n.textContent=t;card.appendChild(n)}}
 line('small',active?'✨ 隊長指定你回答':d.q?d.s+'P 作答中':d.rw?.length?'🎁 隊伍的收穫（隊長按確定後關閉）':'隊長選擇中')
 line('h3',d.h)
 if(d.ks&&/^\d+／\d+$/.test(d.ks)){const [a,b]=d.ks.split('／').map(Number);const n=document.createElement('div');n.style.cssText='margin:4px 0;font-size:1.5em;letter-spacing:4px;color:#f2b632;text-shadow:0 0 8px #ffe27a';n.textContent='★'.repeat(Math.min(a,b))+'☆'.repeat(Math.max(0,b-a));const t=document.createElement('small');t.style.cssText='display:block;font-size:.6em;color:#8a6a10;letter-spacing:0';t.textContent='知識之星 '+a+'／'+b+'（連續答對 '+b+' 題施展「知識就是力量」）';n.appendChild(t);card.appendChild(n)}
 line('div',d.p)
 if(d.pic&&/^\.\.\/minigame\/img\/[\w%.-]+\.(webp|jpg|png)$/i.test(d.pic)){let img=new Image();img.src=d.pic;img.style.maxHeight='18vh';card.appendChild(img)}
 line('h3',d.t)
 const grid=document.createElement('div');grid.style.cssText='display:grid;gap:4px;grid-template-columns:repeat('+Math.min(12,Math.max(1,d.w||1))+',minmax(0,1fr))'
 const who=d.s?(d.s===mySeat?'你':d.s+'P '+seatName(room,d.s)):'隊長'
 const bls=d.a.some(x=>x[4]);let blRow=null
 if(bls){blRow=document.createElement('div');blRow.style.cssText='display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:6px 0'}
 /* ★ 12-20 審查：地圖謎題(點地圖上的地點)隊友原本看不到也不能答；聽力謎題「再聽一次」只在隊長那台響 */
 let svgEl=null;const NS='http://www.w3.org/2000/svg';if(d.sv&&/^[\d.\s-]+$/.test(d.sv.vb||'')){svgEl=document.createElementNS(NS,'svg');svgEl.setAttribute('viewBox',d.sv.vb);svgEl.style.cssText='width:min(60vw,320px);max-height:46vh;display:block;margin:6px auto;background:#cfe8ff;border-radius:10px';(d.sv.p||[]).forEach(([pd,f,s])=>{if(!/^[MLHVCSQTAZmlhvcsqtaz\d\s.,-]+$/.test(pd||''))return;const p=document.createElementNS(NS,'path');p.setAttribute('d',pd);if(/^#[0-9a-f]{3,8}$/i.test(f))p.setAttribute('fill',f);if(/^#[0-9a-f]{3,8}$/i.test(s))p.setAttribute('stroke',s);svgEl.appendChild(p)});card.appendChild(svgEl)}
 if(d.sq&&d.sq!==sqLast){sqLast=d.sq;setTimeout(()=>G.eng.tones?.(d.sq),250)}
 d.a.forEach(([txt,dis,cell,mk,bl],i)=>{
  if(svgEl&&/^@[\d.]+,[\d.]+$/.test(txt)){const c=document.createElementNS(NS,'circle'),xy=txt.slice(1).split(',');c.setAttribute('cx',xy[0]);c.setAttribute('cy',xy[1]);c.setAttribute('r',mk?7.5:4.9);c.setAttribute('fill',mk==='o'||mk==='O'?'#3fbf6a':mk==='x'?'#e0443a':'#e0a020');c.setAttribute('stroke','#5a3a00');c.style.cursor=active?'pointer':'default';c.onclick=()=>{if(!active||lastPanel!==signature)return;pushAct(myChar,'Y'+d.v+'~'+i);flushActs()};svgEl.appendChild(c);return}
  const b=document.createElement('button');b.type='button';b.disabled=!active||dis===1;if(d.sq&&/再聽一次/.test(txt)){b.disabled=false;b.addEventListener('click',()=>G.eng.tones?.(d.sq))}
  if(bl){const [src,ty]=String(bl).split('|'),col={a:'#e2583e',g:'#3c9a5c',b:'#5a63d8',y:'#d49a12'}[ty]||'#e2583e';b.style.cssText='width:min(150px,27vw);border:3px solid '+col+';border-radius:14px;background:linear-gradient(#fff,#fff6e0);color:#19334a;padding:6px;font:inherit;font-size:.82em;white-space:pre-line;opacity:1';
   if(/^\.\.\/muzha-test\/img\/bless_\w+\.webp(\?v=\w+)?$/.test(src)){const im=new Image();im.src=src;im.alt='';im.style.cssText='display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;margin-bottom:4px';im.onerror=()=>im.remove();b.appendChild(im)}
   const t=document.createElement('div');t.textContent=txt;b.appendChild(t);b.onclick=()=>{if(!active||lastPanel!==signature)return;pushAct(myChar,'Y'+d.v+'~'+i);flushActs()};blRow.appendChild(b);if(!blRow.parentNode)card.appendChild(blRow);return}
  b.textContent=mk==='O'?'✔ '+txt+'\n（'+who+'選的・答對）':mk==='o'?'✔ '+txt+'\n（正確答案）':mk==='x'?'✘ '+txt+'\n（'+who+'選的・答錯）':txt
  b.style.cssText='margin:3px 0;display:block;width:100%;min-height:42px;font:inherit;white-space:pre-line;border:'+(mk?'3px':'2px')+' solid '+(mk==='x'?'#d9453a':mk?'#2e9e5a':active?'#339972':'#c8d5db')+';border-radius:10px;background:'+(mk==='x'?'#ffd6d1':mk?'#c4f0cf':dis===1?'#eef1f3':'white')+';color:'+(mk==='x'?'#8a1c12':mk?'#0d5a2a':'#19334a')+';font-weight:'+(mk?'900':'inherit')+';padding:6px;opacity:'+(dis===1&&!mk?'.75':'1')
  b.onclick=()=>{if(!active||lastPanel!==signature)return;pushAct(myChar,'Y'+d.v+'~'+i);flushActs()}
  if(cell){if(!grid.parentNode)card.appendChild(grid);grid.appendChild(b)}else card.appendChild(b)
 })
 if(Array.isArray(d.rw)&&d.rw.length){const L=document.createElement('div');L.style.cssText='margin:6px 0;text-align:left;display:grid;gap:4px';d.rw.forEach(t=>{const r=document.createElement('div');r.style.cssText='background:#fff;border:1px solid #e3c77a;border-radius:8px;padding:4px 8px;font-size:.92em';r.textContent=String(t);L.appendChild(r)});card.appendChild(L)}
 line('div',d.f);pane.replaceChildren(card)
}

let opener=null;const pendField={},pockets=Array.from({length:5},()=>[null,null,null]),redirects={},fieldLast={},away={},fieldChunks={}
let fieldParts=[],fieldRev=0,fieldPos=0,fieldStamp=0,fieldText='',lastMove='',nextUse=0
G.field=(k,x,y,token)=>{
 if(!started||isHost||away[mySeat]||ghost||!Number.isFinite(x+y)||!/^\w+$/.test(k))return
 const now=performance.now()
 if(k==='take'&&now<nextUse)return
 nextUse=now+200
 pushAct(myChar,'I'+k+'~'+Math.round(x)+'~'+Math.round(y)+(k==='harv'?'~'+token:''))
 flushActs()
}
function handleField(s,cs,msg){
 if(!isHost||!canAnswer(s)||ctl[cs]!==s||cs===myChar||!idxOf[cs])return
 const [kind,x,y,token]=msg.split('~'),now=performance.now()
 const key=s+':'+(kind==='take'?'pickup':'use')
 if(!Number.isFinite(+x+ +y)||now-(fieldLast[key]||0)<140)return
 fieldLast[key]=now
 /* ★ 12-20 審查：隊長那台開著視窗(背包、商店、編組…)時，隊友按寶箱/NPC/謎題/喝藥水原本直接沒反應；改成排隊，隊長視窗一關就幫他打開 */
 if(kind!=='take'&&kind!=='harv'&&kind!=='twok'&&G.eng.busy?.()){const fresh=!pendField[s];pendField[s]=[cs,msg,now];if(fresh)try{G.eng.say?.('⏳ '+seatName(room,s)+' 要用的東西排隊中：隊長的視窗關掉就會打開',2600)}catch(e){}return}
 const result=G.eng.fieldUse(idxOf[cs],kind,+x,+y,pockets[s],+token)
 if(Array.isArray(result))redirects[s]=[N.now(),...result]
 if(result){fieldStamp=0;sendWorld.gAt=0;secLast.i='';if(kind!=='take'&&kind!=='harv'&&kind!=='use'&&kind!=='drop')opener=[s,performance.now()]}
}
function fieldSync(now,sec){
 for(const ps in pendField){const q=pendField[ps];if(now-q[2]>15000){delete pendField[ps];continue}if(!G.eng.busy?.()&&!G.quizPaused()){delete pendField[ps];fieldLast[ps+':use']=0;fieldLast[ps+':pickup']=0;handleField(+ps,q[0],q[1]);break}}
 if(now-fieldStamp>400){
  fieldStamp=now
  const data=JSON.stringify([G.eng.fieldState(objN0),pockets,redirects,G.eng.partyXp()])
  if(data!==fieldText){
   fieldText=data;fieldRev++;fieldPos=0;fieldParts=[]
   for(let i=0;i<data.length;i+=940)fieldParts.push(data.slice(i,i+940))
  }
 }
 if(fieldParts.length){
  const i=fieldPos++%fieldParts.length
  sec('F','F'+JSON.stringify([fieldRev,i,fieldParts.length,fieldParts[i]]),3000)
 }
}
function readField(v){
 const [rev,i,n,chunk]=JSON.parse(v)
 if(!(n>=1&&n<=128&&i>=0&&i<n))return
 if(fieldChunks.rev!==rev){fieldChunks.rev=rev;fieldChunks.parts=Array(n).fill(null)}
 const a=fieldChunks.parts;a[i]=chunk
 if(a.includes(null))return
 const [state,bags,moves,xp]=JSON.parse(a.join(''))
 if(xp)G.eng.applyXp(xp)
 G.eng.fieldApply(objN0,state)
 for(let j=1;j<=4;j++)pockets[j]=bags[j]
 G.eng.pocket(pockets[mySeat])
 const move=moves[mySeat]
 if(move&&move[0]!==lastMove&&N.now()-move[0]<6000){lastMove=move[0];G.eng.moveTo(move[1],move[2])}
}
let kpSeen=-1,msgSeen=-1,freed={},freedAt={},goneNick={},reopen=false;G.remoteReading=()=>!!remoteBattle?.reading
let lockSerial=0,remoteBattle=null
G.sendLock=e=>{
 if(isHost||remoteBattle?.reading||remoteBattle?.responder!==mySeat||!remoteBattle.lockRound)return
 pushAct(myChar,'L'+remoteBattle.lockRound+'~'+(e?.nid||0));flushActs()
}
G.sendPick=e=>{
 if(isHost||remoteBattle?.responder!==mySeat||!remoteBattle.lockRound||!e?.nid)return false
 if(remoteBattle.reading){G.toast('先看題目！');return true}
 pushAct(myChar,'L'+remoteBattle.lockRound+'~'+e.nid+'~1');flushActs();return true
}
G.kbTarget=(K,local)=>{
 if(kbOwner(K)===mySeat)return local
 return K.followId?G.S.bt.ens.find(e=>e.nid===K.followId):null
}
function kbOwner(K){
 if(K.assignedQ!==K.cur||!canAnswer(K.responder)){
  K.assignedQ=K.cur;K.responder=mySeat;K.followId=0;K.lockRound=++lockSerial;G.eng.clearLock()
 }
 return K.responder
}
G.kbAllowed=(K,seat)=>ctl[seat]===kbOwner(K)
G.kbAssign=(K,el)=>{
 if(K.open)return
 const row=document.createElement('div')
 row.style.cssText='font-size:13px;color:#ffe698;pointer-events:auto'
 el.appendChild(row)
 if(!isHost){row.textContent=K.responder===mySeat?'✨ 隊長指定你回答，點選小怪頭上的正確答案':(K.responder||capS)+'P 作答中';return}
 const paint=()=>{
  const owner=kbOwner(K)
  row.replaceChildren();row.dataset.owner=String(owner);row.id='kbOwner'
  const add=(text,fn)=>{
   const b=document.createElement('button')
   b.type='button';b.textContent=text;b.style.cssText='font:inherit;color:inherit;background:#19354ec9;padding:4px 9px;border-radius:8px;border:1px solid #ffffff55'
   b.onclick=fn;row.appendChild(b)
  }
  const assign=s=>{K.responder=s;K.followId=0;K.lockRound=++lockSerial;G.eng.clearLock();delete secLast.K;paint()}
  if(owner!==mySeat)add(owner+'P 作答中 · 收回答題權',()=>assign(mySeat))
  else add('指定隊友回答',()=>{
   const a=eligible()
   if(!a.length){G.toast('目前沒有可指定的隊友');return}
   row.replaceChildren();a.forEach(s=>add(s+'P '+seatName(room,s),()=>{if(canAnswer(s))assign(s)}))
   add('取消',paint)
  })
 }
 paint()
}
function battleData(S){
 const K=S.bt?.kb
 if(!K?.cur||K.done)return null
 const {q,kind,n,multi}=K.cur
 const responder=kbOwner(K)
 if($('kbOwner')&&+$('kbOwner').dataset.owner!==responder)G.eng.battleLabel(K)
 return [{responder,reading:K.rd>0,rd:Math.ceil(K.rd||0),lockRound:K.lockRound,cur:{q,kind,n,multi,pic:K.cur.pic},boss:K.boss,open:K.open,n:K.n,qi:K.qi,pickedCount:K.pickedCount,ok:K.ok,bad:K.bad,t:Math.floor(K.t||0)},S.bt.ens.filter(e=>e.kbT&&e.hp>0).map(e=>[e.nid,e.kbT,e.kbX||0,e.kbG||0])]
}
let labels=null
function readBattle(data){
 if(remoteBattle?.lockRound!==data?.[0]?.lockRound)G.eng.clearLock()
 remoteBattle=data?.[0]||null
 labels=data?.[1]||null
 G.eng.battleLabel(data?.[0])
 for(const e of Object.values(reps))if(e)e.kbT=null
}
function applyLabels(){
 if(!labels)return
 for(const [id,text,x,g] of labels){
  const e=reps[id];if(!e)continue
  if(x&&!e.kbX)e.kbXt=G.time
  e.kbT=text;e.kbX=x;e.kbG=g
 }
}

let currentLoot=null,lastLootAt=0
G.sendLoot=(x,y,icons,coins)=>{currentLoot=[N.now(),x,y,icons,coins]}
function sendWorld(){var S=G.S;if(!S||wPending)return;var now=performance.now(),urg=teles.some(function(z){return !z.s})||G.eng.projs().some(function(p){return !p._n&&!p.vis});   /* 有新的預警或飛行道具：馬上送，不等固定間隔 */
  if(now-wLastAt<(urg?90:quizNode||shareInfo()?150:S.bt?190:400))return;
  var s,i,t,ps=[],out=[];
  /* 每一段「有變才送」，沒變的話隔一陣子補送一次(怕有人漏接) */
  function sec(k,str,keep){if(str!==secLast[k]||now-(secAt[k]||0)>keep){out.push(str);secLast[k]=str;secAt[k]=now}}
  /* 誰還在線上：6 秒沒收到平安訊號＝斷線，他操控的角色先交給電腦；回來了就還給他 */
  if(now-stat.t0>8000&&!netDown)for(s=1;s<=4;s++)if(hum[s-1]&&s!==mySeat){var onl=room?.seats?.[s]&&now-(seen[s]||stat.t0)<12000?1:0;
    if(onl!==on[s]){on[s]=onl;if(!onl){for(i=1;i<=4;i++)if(ctl[i]===s)ctl[i]=0;G.toast(seatName(room,s)+' 斷線了，角色交給 AI 代理',3000)}else G.toast(seatName(room,s)+' 回來了',2400);applyCtl()}
    if(onl&&ctl[s]===0&&ctl.indexOf(s,1)<0){ctl[s]=s;applyCtl()}}
  /* ★ 12-19 老師「再輸入相同房號可以進得來自己的角色，不會遇到滿人」：真人斷線超過 20 秒(不是在茶館休息)，隊長把座位空出來(角色照樣電腦代打)、暫時開放申請；
     他輸入同一個房號就會送出申請，名字一樣隊長自動同意，接回同一個座位＝自己的角色。座位補回來後恢復原本的開放設定 */
  /* ★ 連線修正：保留時間 45 秒→3 分鐘(KEEP)。平板切出去、鎖螢幕、Wi-Fi 斷一下，3 分鐘內回來座位都還在，直接接手；自己這台網路斷的時候不判斷別人 */
  try{hostSeats(now)}catch(e){}
  if(isHost&&!ended&&!netDown&&now-stat.t0>8000&&room?.seats){for(s=1;s<=4;s++)if(hum[s-1]&&s!==mySeat&&room.seats[s]&&!isAsk(room,s)&&(!freed[s]||freed[s]===1&&now-(freedAt[s]||0)>5000)&&now-Math.max(seen[s]||stat.t0,graceAt[s]||0)>KEEP){everVac=true;freed[s]=1;freedAt[s]=now;goneNick[s]=seatName(room,s);goneUid[s]=room.seats[s];var fu={},fp='mzRooms/'+slot+'/';fu[fp+'seats/'+s]=null;if(room.meta&&!room.meta.open){fu[fp+'meta/open']=1;fu[fp+'meta/who']=whoPlay(s);room.meta.open=1;reopen=true}(function(m,o){N.update(fu).catch(function(){if(o&&m)m.open=null})})(room.meta,fu[fp+'meta/open'])}
   /* ★ T1218gz 老師 12-30「斷線回房一直卡在等待重新連回」：①在休息茶館裡斷線的人以前永遠不清座位(!away) ②清座位那一筆沒送成功就再也不重試 ⇒ 他輸入房號永遠坐不進來。
      現在休息中的人也看平安訊號(2 秒一次)；5 秒後座位還在就重送；清掉之前人回來了就取消 */
   for(s=1;s<=4;s++)if(freed[s]===1&&room.seats[s]&&now-(seen[s]||0)<4000){delete freed[s];delete goneNick[s]}
   for(s=1;s<=4;s++)if(freed[s]===2&&room.seats[s]&&seatReady(s)&&!isAsk(room,s)){delete freed[s];delete goneNick[s];seen[s]=now}   /* 座位補回來：重新起算 20 秒，不然剛同意的人還沒送出第一個封包就又被清掉 */
   if(reopen&&!Object.keys(freed).length&&!needOpen()){reopen=false;var ru={};ru['mzRooms/'+slot+'/meta/open']=null;ru['mzRooms/'+slot+'/meta/who']=null;if(room.meta)room.meta.open=null;N.update(ru).catch(function(){})}}
  /* 倒下的人如果有自己管的電腦隊友還站著，自動換過去(和單人「倒下換人」一樣) */
  for(s=1;s<=4;s++)if(hum[s-1]){var cur=0;for(i=1;i<=4;i++)if(ctl[i]===s)cur=i;if(!cur||away[s])continue;t=S.team[idxOf[cur]];if(t&&!t.alive)for(i=1;i<=4;i++)if(mgr[i]===s&&ctl[i]===0&&S.team[idxOf[i]].alive){hostSwitch(s,i);break}}
  sec('c','c'+ctl.slice(1).join('')+'/'+on.slice(1).join('')+'/'+(document.hidden?1:0),2000);
  var tm=[];for(s=1;s<=4;s++){t=S.team[idxOf[s]];var extra7=G.forestNet?.(t);tm.push(Math.max(0,Math.round(t.hp))+','+Math.floor((t.en||0)*4)/4+','+(t.alive?1:0)+','+Math.ceil((t.cd&&t.cd.bu)||0)+','+(t.skyHits||0)+','+(t.st?.stun?.fall?Math.ceil(t.st.stun.t*10):0)+(t.netPush&&G.time*1000-t.netPush[0]<900?','+t.netPush.join(','):extra7?',,,':'')+(extra7?','+extra7:''));   /* 第 4 欄＝爆發冷卻剩幾秒(12-14：爆發要冷卻好＋能量滿，隊友那台的爆發鈕才顯示得準) */if(t.alive)ps.push(idxOf[s]===S.ai?S:t.ps)}sec('t','t'+tm.join(';'),2000);
  /* ★ 12-20 審查：英雄身上的狀態(暈眩、緩速、定身、燃燒、中毒、護盾、加速…)原本只在隊長那台，隊友被暈了照樣能走、也看不到圖示 */
  {const X={};for(s=1;s<=4;s++){const t=S.team[idxOf[s]];if(!t?.st)continue;const o={};for(const k in t.st){const v=t.st[k];if(!v||typeof v!=='object'||k==='n9float')continue;const q={};for(const f in v){const x=v[f];if(f.charAt(0)==='_'||f==='src')continue;if(typeof x==='number')q[f]=f==='t'?Math.ceil(x*2)/2:Math.round(x*100)/100;else if(typeof x==='string'||typeof x==='boolean')q[f]=x}if(q.t>0||q.t===undefined)o[k]=q}X[s]=o}sec('X','X'+JSON.stringify(X),2000)}
  if(S.resc&&S.resc._net){if(now<S.resc._net){var rb=S.team[S.resc.by];if(rb&&rb.ps){S.resc.x=rb.ps.x;S.resc.y=rb.ps.y}}else delete S.resc._net}
  sec('u',rescStr(S),1000);
  if(S.orbS)sec('o',orbStr(S),1000);
  if(S.tl!=null)sec('k','k'+Math.ceil(S.tl/5)*5,8000);
  {const e=S.boss,W=e&&e.hp>0&&e.twTrial&&e.state==='wind'&&e.nid?[e.nid,Math.ceil((e.wt||0)*10),Math.ceil((e.wtMax||0)*10),e.twPressed?1:0,e.twFirst?1:0,e.twHits|0,Math.round(e.twX||0),Math.round(e.twY||0)].join(','):'';sec('W','W'+W,2000)}   /* ★ 12-20 台灣王指令挑戰給隊友 */
  var B=S.bt;sec('b',B&&B.rc?'b'+[B.rc.x0,B.rc.y0,B.rc.x1,B.rc.y1,B.boss?1:0,Math.round((B.gp||B).x),Math.round((B.gp||B).y)].join(','):'b',2000);
  var rel={},ro=[],dy=[];S.ens.forEach(function(e){if(e.hp<=0||(e.hidden||e.hidden2)&&!e.dk8)return;var inB=B&&B.ens.indexOf(e)>=0,nr=inB;if(!nr)for(i=0;i<ps.length;i++)if(ps[i]&&Math.abs(ps[i].x-e.x)<760&&Math.abs(ps[i].y-e.y)<560){nr=true;break}if(!nr)return;
    if(!e.nid)e.nid=++nidSeq;rel[e.nid]=e;ro.push([e.nid,e.ty,e.el?1:0,e.mh,e.lv||1,e.afx||'',e.room|0,e.oi===undefined?'':e.oi].join(','));
    var ds=[e.nid,Math.round(e.x),Math.round(e.y),Math.max(1,Math.round(e.hp)),Math.max(0,EST.indexOf(e.state)),e.face>0?1:0,Object.keys(e.st||{}).join('.'),e.ty==='mimic'?(e.beg?'B':e.mimV?'M':Number.isFinite(e.flee)&&e.flee<1e8?Math.ceil(e.flee):'V')+(e.mimV?','+(e.mimBonus||0):''):e.skyLeft>0||e.skyHits||e.skyPhase||e.skyCd>0||e.st?.stun?.fall?[Math.ceil((e.skyLeft||0)*2),e.skyHits||0,e.skyPhase||0,e.st?.stun?.fall?Math.ceil(e.st.stun.t*10):0,Math.ceil(e.skyCd||0),e.skyCasts||0,e.state==='wind'&&e.skyLeft>0?(e.castN==='落雷'?1:e.castN==='雲露回春'?2:0):0,Math.ceil((e.wt||0)*10),Math.ceil((e.wtMax||0)*10)].join('.'):''].join(','),el=eLast[e.nid]||(eLast[e.nid]={s:'',at:0});
    /* 戰鬥中的怪有變就送；沒在戰鬥的怪(附近閒晃的)一秒送一次就好 */
    if((inB&&ds!==el.s)||now-el.at>1000){dy.push(ds);el.s=ds;el.at=now}});
  for(i in prevRel)if(!rel[i]&&prevRel[i].hp<=0)deadList.push({id:i,x:Math.round(prevRel[i].x),y:Math.round(prevRel[i].y),at:now});prevRel=rel;
  deadList=deadList.filter(function(d){return now-d.at<1500});deadList.forEach(function(d){dy.push([d.id,d.x,d.y,0,0,1,''].join(','))});
  if(currentLoot&&N.now()-currentLoot[0]<3600)sec('D','D'+JSON.stringify(currentLoot),1100)
  const shared=quizStep()
  sendPanel(shared,sec)
  {const ml=G.eng.msgNet?.();if(ml)sec('T','T'+JSON.stringify(ml),2500)}   /* ★ 12-19 隊長看得到的提示、頭上文字也給隊友 */
  {const st=G.eng.starNet?.();sec('s','s'+(st?st.join(','):''),1500);const kp=G.eng.kpEv?.();if(kp)sec('P','P'+kp.join(','),4000)}   /* ★ 12-19 老師「連線時隊友看不到知識之星」 */
  const battle=battleData(S)
  sec('K','K'+JSON.stringify(battle),1700)
  fieldSync(now,sec)
  var rs=ro.join(';');sec('r','r'+rs,2000);
  if(dy.length)out.push('e'+dy.join(';'));
  {const dk=G.eng.dkNet?.();if(dk)sec('q','q'+dk,3000)}   /* ★ 12-27 龍王戰：招式、部位、追蹤彈、漩渦、隱藏房機關 */
  teles=teles.filter(function(z){return now-z.at<700});if(teles.length)out.push('z'+teles.map(function(z){z.s=1;return JSON.stringify(prim(z.o,{i:z.id}))}).join('\t'));
  /* 怪物的飛行道具：只在「發射那一刻」記下起點和速度，之後每台自己讓它飛 */
  /* ★ 12-14：英雄射出去的也送(以前只送怪物的，隊友畫面看不到自己和別人射出去的子彈，只看得到傷害數字)。隊友那台只畫不算傷害。 */
  G.eng.projs().forEach(function(p){if(!p._n&&!p.vis){p._n=++projId;projQ.push({id:p._n,at:now,q:prim(p,{})})}});
  projQ=projQ.filter(function(z){return now-z.at<700||(!z.n&&now-z.at<1500)});   /* 還沒成功排進任何一包的，多留一下(最多 1.5 秒) */if(projQ.length)out.push('j'+projQ.map(function(z){z.q.i=z.id;z.q.g=Math.round(now-z.at);return JSON.stringify(z.q)}).join('\t'));
  var gi=G.eng.gis().map(function(g){if(!g.nid)g.nid=++giId;return g.nid+','+g.k+','+Math.round(g.x)+','+Math.round(g.y)});sec('i','i'+gi.join(';'),3000);   /* ★ 12-19 老師「連線時掉落的補品看不到或撿不起來」：清單空了也要照常送(每 3 秒 1 個字)。原本撿走後 secLast.i 被清成 ''、條件不成立，整段不再送，隊友畫面一直留著撿不起來的補品 */
  if(now-(sendWorld.gAt||0)>1000){sendWorld.gAt=now;var T=G.eng.tiles(),g=[];for(i=0;i<T.length;i++)if(T[i]!==tiles0[i])g.push(i+':'+T[i]);var ob=G.eng.objs(),og=[];for(i=0;i<objN0;i++)if(ob[i]&&ob[i].gone)og.push(i);sendWorld.g='g'+g.join(',')+'/'+og.join(',')
    var kd=(G.stash||[]).filter(function(e){return e.hp<=0||e._killed}).map(function(e){return e.oi});prog={killed:kd,key:S.key|0,bossDone:S.bossDone?1:0,m:mStr()}}
  if(sendWorld.g&&(sendWorld.g!=='g/'||secLast.g))sec('g',sendWorld.g,3000);
  sec('m','m'+mStr(),2500);if(MPK)rwPut(G.eng.rwGet(),false);
  if(S.dead||S.won||S.timeUp||now-(S.reportAt||0)>1000){S.reportAt=now;sec('J','J'+partyReport(S),4000)}
  /* ★ 12-20 老師「有的玩家連線時遊玩紀錄沒有被保存」：隊友的經驗原本夾在場地大包(F，切段、優先度低)裡，打完 BOSS 那一大筆常常還沒湊齊就結束了。
     改成獨立的小封包 L(四人經驗總數)，最優先、有變就送、1.5 秒補送；結束那一包一定附上最後的經驗 */
  {const lx='L'+JSON.stringify(G.eng.partyXp());if(S.dead||S.won||S.timeUp){if(out.every(function(z){return z.charAt(0)!=='L'}))out.push(lx);secLast.L=lx;secAt.L=now}else sec('L',lx,1500)}
  if(S.dead||S.won||S.timeUp){var xc=S.won&&!S.ended?'w':S.timeUp?'t':S.ended?'e':'d',xr='';if(MPK){try{if(!S.mpEnd)S.mpEnd=xc;if(!S.mpHs)S.mpHs=humans(room).join('')||String(mySeat);xr='|'+G.eng.rwGet()}catch(e){xr=''}}   /* ★ T1218en 結算資料夾在結束訊號裡送(不必另外開資料庫欄位) */out.push('x'+xc+xr);overKeep();if(!backDone)setTimeout(roomBack,1500)}
  if(!out.length)return;
  /* ★ 12-14 連線偶發不同步(掉落物隊友沒看到、彈道)的根因：這一包超過 2900 字時，以前是直接從尾巴切掉——
     飛行道具(j)、掉落物(i)、地形(g)剛好排在後面，就被切掉了，而且還被記成「已經送過」，要等下一次變化或 3 秒後才補。
     現在改成整段取捨：照重要順序挑(結束＞飛行道具＞預警＞掉落物＞怪物動態＞怪物名單＞地形＞幻境幣)，裝不下的整段留到下一包，並記成「還沒送」。 */
  var PR={L:-1,x:0,J:.1,Y:.2,K:.4,q:1.5,F:4.5,j:1,z:2,i:3,e:4,r:5,g:6,m:7},ord=out.slice().sort(function(a,b){return (PR[a.charAt(0)]===undefined?9:PR[a.charAt(0)])-(PR[b.charAt(0)]===undefined?9:PR[b.charAt(0)])}),len=0,ok={};
  ord.forEach(function(s,i){if(i===0||len+s.length+1<=2900){ok[s.charAt(0)]=1;len+=s.length+1}else{var k=s.charAt(0);delete secLast[k];delete secAt[k];if(k==='e')eLast={};wInfo.cut=(wInfo.cut||0)+1}});
  out=out.filter(function(s){return ok[s.charAt(0)]});if(ok.j)projQ.forEach(function(z){z.n=(z.n|0)+1});
  var d=out.join('\n');if(d.length>2900)d=d.slice(0,2900);
  wLastAt=now;wPending=true;wInfo.ens=dy.length;wInfo.bytes+=d.length+24;wInfo.n++;
  var up={};up['mzRooms/'+slot+'/w']={d:d,t:N.ts()};cnt('up','世界',d.length+24);N.update(up).then(function(){wPending=false},function(){wPending=false;lat.fail++;secLast={};eLast={}})}
function sendEv(){if(evPending)return;var now=performance.now();if(now-evAt<1500)return;var hd=prog.key+'/'+prog.bossDone+'/',tl='/'+(prog.m||''),d=hd+prog.killed.join(',').slice(0,Math.max(0,590-hd.length-tl.length))+tl;if(d===evLast)return;evLast=d;evAt=now;evPending=true;
  var up={};up['mzRooms/'+slot+'/ev']={d:d,t:N.ts()};cnt('up','進度',d.length+24);N.update(up).then(function(){evPending=false},function(){evPending=false;evLast=''})}
function onEv(e){if(!e||e.t<gT0||isHost&&evLast)return;var p=String(e.d||'').split('/');prog={key:+p[0]||0,bossDone:+p[1]||0,killed:p[2]?p[2].split(',').map(Number).filter(function(x){return x===x}):[],m:p[3]||''};if(!isHost)cnt('dn','進度',String(e.d).length+24)}

/* 隊友那台：照隊長傳來的樣子更新畫面 */
function onWorld(w){var S=G.S;if(!w||!S||!Number.isFinite(w.t)||w.t<=wSeenT||w.t<gT0)return;wSeenT=w.t;var now=performance.now();lastW=now;if(isHost)return;var d=String(w.d);cnt('dn','世界',d.length+24);wInfo.bytes+=d.length+24;wInfo.n++;
  d.split('\n').forEach(function(sec){var k=sec.charAt(0),v=sec.slice(1),i;
    if(k==='L'){try{G.eng.applyXp(JSON.parse(v))}catch(e){}return}
    if(k==='J'){readReport(S,v);return}
    if(k==='D'){
     try{
      const [at,x,y,icons,coins]=JSON.parse(v)
      if(at>lastLootAt&&Number.isFinite(x+y+at)&&Array.isArray(icons)){
       lastLootAt=at
       const urls=icons.filter(t=>/^(?:\.\.\/(?:muzha-test|muzha)\/)?img\/[\w\-./%]+\.(webp|png)$/i.test(t)&&!t.slice(3).includes('..')).slice(0,4)
       G.eng.lootFlight(x,y,urls,coins,Math.max(0,(N.now()-at)/1000))
      }
     }catch{}
     return
    }
    if(k==='Y'||k==='K'||k==='F'){
     try{if(k==='Y')readPanel(JSON.parse(v));else if(k==='K')readBattle(JSON.parse(v));else readField(v)}catch(e){console.warn('同步內容無法讀取',k,e)}return
    }
    if(k==='T'){try{const L=JSON.parse(v);if(Array.isArray(L)){const mx=L.reduce((m,a)=>Math.max(m,+a[0]||0),0);if(msgSeen<0)msgSeen=mx;else{L.forEach(a=>{if(+a[0]>msgSeen&&Array.isArray(a))try{G.eng.msgShow?.(a.slice(1))}catch(e){}});msgSeen=Math.max(msgSeen,mx)}}}catch(e){}return}
    if(k==='q'){try{G.eng.dkSet?.(JSON.parse(v))}catch(e){}return}
    if(k==='s'){const a=v?v.split(',').map(Number):null;G.eng.starSet?.(a&&a.every(Number.isFinite)?a:null);return}
    if(k==='P'){const [n,i]=v.split(',').map(Number);if(n>kpSeen){const first=kpSeen<0;kpSeen=n;if(!first||n===1)G.eng.kpowNet?.(i)}return}
    if(k==='m'){mApply(v);return}
    if(k==='u'){try{rescApply(v)}catch(e){}return}
    if(k==='o'){try{orbApply(v)}catch(e){}return}
    if(k==='c'){var pp=v.split('/'),ch=false;for(i=1;i<=4;i++){var n=+pp[0].charAt(i-1)||0;if(ctl[i]!==n){ctl[i]=n;ch=true}
        var o=pp[1]?+pp[1].charAt(i-1):1;if(o!==on[i]){on[i]=o;if(i!==mySeat&&hum[i-1])G.toast(seatName(room,i)+(o?' 回來了':' 斷線了，角色交給 AI 代理'),2600)}}
      var hh=+pp[2]||0;if(hh&&!hostHidden)G.toast('隊長把畫面切到背景了：怪物照常行動，但可能比較不順',3600);hostHidden=hh;if(ch||ghost)applyCtl()}
    else if(k==='t')v.split(';').forEach(function(q,j){var a=q.split(','),t=S.team[idxOf[j+1]];if(!t)return;if(a.length===14)G.forestRead?.(t,a.slice(9));t.skyHits=a[4]|0;if(a[6]&&t===S.team[S.ai]&&t.lastPush!==a[6]){t.lastPush=a[6];var px=+a[7],py=+a[8],len=Math.hypot(px,py);if(len>0&&len<=114)t.pushWave={x:px/len,y:py/len,left:len}}if(+a[5]>0){const p=t===S.team[S.ai]?S:t.ps;if(p){p.fly=p.z=p.air=p.roll=p.guard=0;p.chant=p.chg=null;p.gh=G.hAt(p.x,p.y-4)}if(t.st){delete t.st.n9float;t.st.stun={t:a[5]/10,max:2,fall:1}}}else if(t.st?.stun?.fall)delete t.st.stun;var al=a[2]==='1';if(t===S.team[S.ai]&&t.alive&&al&&+a[0]<t.hp-.5){try{G.eng.hurtNet?.(t,t.hp-+a[0])}catch(e){}}t.hp=Math.min(t.mh,+a[0]);t.en=+a[1];if(a[3]!==undefined&&t.cd){var bq=+a[3]||0;
 if(t._voiceCd===0&&bq>0&&!isHost)G.burstVoice?.(t)
 t._voiceCd=bq
 if(Math.abs((t.cd.bu||0)-bq)>1.5)t.cd.bu=bq}
      if(!!t.alive!==al){t.alive=al?1:0;if(al){t.st={};t._down=0}else t.hp=0;G.eng.hud()}})
    else if(k==='b'){if(!v){G.eng.btEnd();onWorld.bt=null}else{var a=v.split(',').map(Number);onWorld.bt={x0:a[0],y0:a[1],x1:a[2],y1:a[3]};onWorld.boss=a[4];onWorld.gp={x:a[5],y:a[6]}}}
    else if(k==='W'){S.ens.forEach(function(e){if(e.twNet){e.twNet=0;e.twTrial=0}});if(v){var a=v.split(',').map(Number),e=S.ens.find(function(x){return x.nid===a[0]});if(e){e.twNet=1;e.twTrial=1;e.wt=a[1]/10;e.wtMax=a[2]/10;e.twPressed=!!a[3];e.twFirst=!!a[4];e.twHits=a[5];e.twX=a[6];e.twY=a[7]}}}
    else if(k==='X'){try{const X=JSON.parse(v);for(const sk in X){const t=S.team[idxOf[sk]];if(!t)continue;t.st=t.st||{};const o=X[sk];for(const k2 in t.st){if(!(k2 in o)&&k2!=='n9float'&&!(k2==='stun'&&t.st.stun?.fall))delete t.st[k2]}for(const k2 in o)t.st[k2]=Object.assign(t.st[k2]&&typeof t.st[k2]==='object'?t.st[k2]:{},o[k2])}}catch(e){}}
    else if(k==='r'){rost={};if(v)v.split(';').forEach(function(q){var a=q.split(',');rost[a[0]]={ty:a[1],el:+a[2],mh:+a[3],lv:+a[4],afx:a[5],room:+a[6],oi:a[7]===''||a[7]===undefined?undefined:+a[7]}})}
    else if(k==='e')v.split(';').forEach(function(q){var a=q.split(','),id=a[0],e=reps[id],hp=+a[3];repSeen[id]=now;
      if(!e){if(hp<=0||!rost[id])return;var ri=rost[id];try{e=reps[id]=G.eng.spawn({ty:ri.ty,x:+a[1],y:+a[2],el:ri.el,room:ri.room,mh:ri.mh,hp:hp,lv:ri.lv,afx:ri.afx,oi:ri.oi})}catch(err){return}}
      e.nid=+id;if(hp<=0){G.eng.gone(e,true);delete reps[id];return}
      if(hp<e.hp){G.eng.txt(e.x+(Math.random()*20-10),e.y-e.d.h-6,String(Math.round(e.hp-hp)),'#fff');e.hurt=.18}e.hp=hp;e.tx=+a[1];e.ty2=+a[2];e.state=EST[+a[4]]||'idle';e.face=+a[5]?1:-1;
      if(e.ty==='mimic'){e.beg=a[7]==='B';e.mimV=e.beg||a[7]==='M';e.mimBonus=Math.min(3,Math.max(0,a[8]|0));e.flee=a[7]&&Number.isFinite(+a[7])?+a[7]:1e9}var st={};if(a[6])a[6].split('.').forEach(function(x){st[x]={t:9,v:1}});if(e.ty!=='mimic'){const f=(a[7]||'').split('.');e.skyLeft=(f[0]|0)/2;e.skyHits=f[1]|0;e.skyPhase=f[2]|0;e.skyCd=f[4]|0;e.skyCasts=f[5]|0;if(+f[6]){e.castN=+f[6]===1?'落雷':'雲露回春';e.wt=(f[7]|0)/10;e.wtMax=(f[8]|0)/10;e.skyCasting=1}else if(e.skyCasting){e.skyCasting=0;e.castN=null}if(+f[3])st.stun={t:f[3]/10,max:2,fall:1}}e.st=st})
    else if(k==='z')v.split('\t').forEach(function(q){var o=parse(q);if(!o.i||teleSeen[o.i])return;teleSeen[o.i]=1;delete o.i;G.eng.tele(o)})
    else if(k==='j')v.split('\t').forEach(function(q){var o=parse(q);if(!o.i||projSeen[o.i])return;projSeen[o.i]=1;var age=Math.min(.6,((o.g|0)+120)/1000);delete o.i;delete o.g;G.eng.proj(o,age)})
    else if(k==='i'){G.eng.gi(v?v.split(';').map(function(q){var a=q.split(',');return {id:a[0],k:a[1],x:+a[2],y:+a[3]}}):[])}
    else if(k==='g'){var p=v.split('/'),T=G.eng.tiles(),ob=G.eng.objs(),cur={};if(p[0])p[0].split(',').forEach(function(q){var a=q.split(':');cur[a[0]]=1;T[+a[0]]=+a[1]});for(i in gApplied)if(!cur[i])T[+i]=tiles0[+i];gApplied=cur;if(p[1])p[1].split(',').forEach(function(q){if(ob[+q])ob[+q].gone=1})}
    else if(k==='x'){if(restPoint)TEA.leave();viewShared(null);overKeep();var xc=String(v).charAt(0);if(String(v).length>2){try{G.eng.rwSet(String(v).slice(2))}catch(e){}}G.eng.over(xc==='w',xc==='t',null,xc==='e')}
    else if(k==='k'){S.tl=+v}});
  applyLabels()
  if(onWorld.bt&&!restPoint){if(S.bt&&!!S.bt.boss!==!!onWorld.boss)G.eng.btEnd();   /* 隊長那邊從一般戰鬥直接換成 BOSS 戰(或反過來)：這台的舊戰鬥先收掉，才會換成新的 */
    G.eng.btSet(onWorld.bt,onWorld.boss,onWorld.gp)}}

/* 隊長不見了(9 秒沒有任何世界訊號)：還在線上、座位號最小的人接手 */
function checkHost(now){if(ended||netDown||isHost||taking||now-stat.t0<10000||now-lastW<15000)return;
  for(var s=1;s<=4;s++){if(!hum[s-1]||s===capS)continue;if(s===mySeat)break;if(now-(seen[s]||0)<12000)return}
  taking=true;var up={};up['mzRooms/'+slot+'/meta/host']=N.user().uid;N.update(up).then(function(){taking=false},function(){taking=false;lastW=now-5000})}
function onMeta(m){if(!m||!room||!G.S)return;room.meta=m;try{applyCfg(parse(m.cfg))}catch(e){}var nc=0,s;for(s=1;s<=4;s++)if(room.seats&&room.seats[s]===m.host)nc=s;if(!nc||nc===capS)return;var old=capS;capS=nc;
  // 換隊長後，預警與飛行特效的序號會從頭開始。
  teleSeen={};projSeen={};busySeat[old]=false;
  for(s=1;s<=4;s++)if(ctl[s]===old||!ctl[s])buf[s]=[];
  viewShared(null);panelRx=null;remoteBattle=null;labels=null;G.eng.battleLabel(null);G.eng.clearLock();lastW=performance.now();
  for(s=1;s<=4;s++)if(!hum[s-1]&&mgr[s]===old)mgr[s]=nc;
  if(isHost&&nc!==mySeat){try{tkr&&tkr.terminate()}catch(e){}G.toast('連線中斷太久，隊長已經換人。重新連線中…',2500);setTimeout(function(){location.reload()},1200);return}
  if(nc===mySeat&&!isHost){isHost=true;quizNode=null;answerSeat=0;secLast={};secAt={};bagLk={s:0,at:0};if(shopReq&&!shopReq.done){shopReq.done=2;try{shopReq.cb('t')}catch(e){}}G.eng.takeover(prog);reps={};rost={};repSeen={};nidSeq=10000*mySeat;giId=10000*mySeat;prevRel={};secLast={};secAt={};eLast={};evLast='';onWorld.bt=null;G.onTele=onTele;
    on=[1,1,1,1,1];on[old]=0;seen[old]=0;graceAt[old]=performance.now();   /* ★ 連線修正：舊隊長的座位從現在起算保留時間(原本 seen=0 會被當成「很久沒出現」馬上清掉，他一回來就被踢回首頁) */for(s=1;s<=4;s++)if(ctl[s]===old)ctl[s]=0;applyCtl();G.toast('原本的隊長離線了：現在由你這台接手當隊長，怪物和戰鬥改在你這台計算',5000);return}
  for(s in reps)G.eng.gone(reps[s],false);reps={};rost={};G.eng.btEnd();onWorld.bt=null;G.toast('原本的隊長離線了，隊長換成 '+seatName(room,nc)+'（'+nc+'P）',4200)}

/* 每一格 */
function tick(dt){var S=G.S,now=performance.now(),nd=now-160,s;shopTick(now);if((askN=(askN+1)%10)===0)try{askTick()}catch(e){}
  for(s=1;s<=4;s++){if(s===myChar)continue;var t=S.team[idxOf[s]],b=buf[s];if(!t||t.inTea||!t.net||!t.ps||!b||!b.length)continue;
    var a=b[0],c=b[b.length-1],i;for(i=0;i<b.length-1;i++)if(b[i+1].at>=nd){a=b[i];c=b[i+1];break}
    var x,y,mv;if(nd<=a.at){x=a.x;y=a.y;mv=a.m}else if(nd>=c.at){x=c.x;y=c.y;mv=nd-c.at>300?0:c.m;a=c}else{var k=(nd-a.at)/(c.at-a.at);x=a.x+(c.x-a.x)*k;y=a.y+(c.y-a.y)*k;mv=c.m||(a.x!==c.x||a.y!==c.y?1:0)}
    if(Math.abs(x-t.ps.x)>400||Math.abs(y-t.ps.y)>400){x=c.x;y=c.y}
    var fl=a.fl|0,g0=t.ps.guard;if(mv){const ds=Math.hypot(x-t.ps.x,y-t.ps.y);if(ds<60)t.stride=((t.stride||0)+ds/(mv===2?21:19))%4}t.ps.x=x;t.ps.y=y;t.ps.face=c.f;t.ps.dir=c.d;t.ps.moving=mv;if((fl&1)&&!(t.ps.roll>0))t.netRollAt=G.time;t.ps.roll=fl&1?.1:0;t.ps.guard=fl&2?1:0;{const c=t.ps.chg;t.ps.chg=fl&524288?{t:fl&1048576?2:Math.min(1.99,(c?c.t:.18)+(dt||0)),full:fl&1048576?1:0,net:1}:null}if(t.ps.guard&&!g0)t.ps.guardT0=G.time;t.ps.fly=fl&16&&!t.st?.stun?.fall?1:0;const ticks=(fl>>6)&63;t.ps.j2=!!(fl&32&&fl&4&&!t.ps.fly);t.ps.airMax=t.ps.j2?.62:.55;t.ps.air=t.ps.fly?.3:fl&4?(ticks?t.ps.airMax*ticks/63:.2):0;t.ps.z=t.ps.fly?56:fl&4?(ticks?(fl>>12)&127:18):0;try{if(!(fl&4))t.ps.gh=G.hAt(x,y-4)}catch(e){}}
  if(!isHost&&S.resc)S.resc.t=Math.min(5,S.resc.t+dt);   /* 讀條在兩次封包之間自己往前走，畫面才順 */
  /* 我的角色暫時由電腦代打(剛重連、或斷線被判定離線)：畫面跟著它走，等隊長把控制權還我 */
  if(ghost){var gb=buf[myChar];if(gb&&gb.length){var gc=gb[gb.length-1];S.x=gc.x;S.y=gc.y;S.face=gc.f;S.dir=gc.d;S.moving=gc.m;try{S.gh=G.hAt(S.x,S.y-4)}catch(e){}}}
  /* 我操控的角色倒下：留在原地等隊友打贏(隊長那台會幫我換到我管的電腦隊友，如果有的話) */
  var me=S.team[S.ai];if(me&&!me.alive){if(!downPos){downPos={x:S.x,y:S.y};if(!downSaid){downSaid=true;G.toast('你倒下了！隊友打贏這場，你就會站起來',3200)}}S.x=downPos.x;S.y=downPos.y}else if(downPos){downPos=null;downSaid=false}
  if(S.mp===2){var id,e,kk=Math.min(1,dt*12);for(id in reps){e=reps[id];if(now-(repSeen[id]||0)>3500){G.eng.gone(e,false);delete reps[id];continue}
      if(e.tx!==undefined){if(Math.abs(e.tx-e.x)>300||Math.abs(e.ty2-e.y)>300){e.x=e.tx;e.y=e.ty2}else{e.x+=(e.tx-e.x)*kk;e.y+=(e.ty2-e.y)*kk}try{e.gh=G.hAt(e.x,e.y-4)}catch(er){}}if(e.hurt>0)e.hurt=Math.max(0,e.hurt-dt)}
    if(S.bt&&onWorld.bt)S.bt.ens=S.ens.filter(function(q){return q.hp>0})}}
function drawHud(){var now=performance.now(),sec=(now-stat.t0)/1000,u=0,d=0,k;for(k in stat.up)u+=stat.up[k][0];for(k in stat.dn)d+=stat.dn[k][0];
  var warn=netDown?(netCrowd()?'\n🚦 伺服器擁擠，請稍後再試':'\n📡 你的網路斷了，重新連線中…'):!isHost&&now-lastW>4000?'\n⚠ 收不到隊長的訊號（'+Math.round((now-lastW)/1000)+' 秒），怪物暫時不會動；超過 9 秒會自動換隊長':(hostHidden&&!isHost?'\n隊長的畫面在背景':'')+(ghost?'\n你的角色暫時由電腦操作，接回來中…':'');
  if(room&&room.meta&&room.meta.exp&&N.now()>room.meta.exp&&!expSaid){expSaid=true;forget();G.eng.over(false,false,'這間房的時間到了（每間房最長 '+cfg.maxMin+' 分鐘）。想繼續玩，請重新開一間房。')}
  var mo=document.getElementById('modal');hud.style.display=(mo&&mo.style.display==='flex'||document.getElementById('bugW'))?'none':'';   /* 開著視窗(選單、錯誤回報、過關)時先收起來，不蓋到視窗裡的字 */
  /* 手機、平板(觸控)：左下角是搖桿和按鈕，連線資訊縮成一行放在左邊「?」鈕旁邊，不擋操作 */
  if(window.__mzDock){try{window.__mzDock()}catch(e){}}
  else if(document.body.classList.contains('touch')){var tm=document.getElementById('team'),hb=document.getElementById('helpB'),tr=tm&&tm.getBoundingClientRect(),hr=hb&&hb.getBoundingClientRect(),
      top=Math.round((tr&&tr.height?tr.bottom:198)+6),lf=8;if(hr&&hr.width&&hr.top<top+26&&hr.bottom>top)lf=Math.round(hr.right+7);   /* 放在隊伍欄正下方；碰到「?」鈕就往右讓 */
    hud.style.top=top+'px';hud.style.left=lf+'px'}
  if(document.body.classList.contains('touch'))hud.textContent=mySeat+'P'+(isHost?'（隊長）':'')+(myChar!==mySeat?'→'+myChar+'P':'')+'　房號 '+code+'　延遲 '+(lat.n?Math.round(lat.avg)+' 毫秒':'—')+warn;
  else hud.textContent='連線 '+mySeat+'P'+(isHost?'（隊長）':'')+(myChar!==mySeat?'　操控 '+myChar+'P':'')+'　房號 '+code+'\n延遲 '+(lat.n?Math.round(lat.avg)+' 毫秒':'—')+'　上傳 '+Math.round(u/sec)+'　下載 '+Math.round(d/sec)+' B/秒'+warn}
/* 給錯誤回報用：一行寫清楚這場連線的狀況 */
G.info=function(){if(!started)return '連線：在'+(view==='lobby'?'等候室（房號 '+code+'、座位 '+mySeat+'P）':'連線首頁')+'　模式 '+N.mode;
  var now=performance.now(),hn=hum.filter(Boolean).length,onN=0,s;for(s=1;s<=4;s++)if(hum[s-1]&&(s===mySeat||on[s]))onN++;
  return '連線：房號 '+code+'　座位 '+mySeat+'P'+(isHost?'（隊長）':'（隊長是 '+capS+'P）')+'　人數 '+hn+' 人＋電腦 '+(4-hn)+'（在線 '+onN+'）　延遲 平均 '+Math.round(lat.avg)+'／最大 '+Math.round(lat.max)+' 毫秒（送失敗 '+lat.fail+' 次）'+(isHost?'':'　隊長訊號 '+(Math.round((now-lastW)/100)/10)+' 秒前')+'　誰操控誰 '+ctl.slice(1).join('')+'　模式 '+N.mode};
addEventListener('pagehide',function(e){
 if(e.persisted||leaving||slot==null||!mySeat||started||!room||room.meta.st!=='wait')return
 var last=humans(room).length===1&&room.meta.host===N.user().uid
 N.update(exitUpdates(room,'mzRooms/'+slot+'/',mySeat,last)).catch(function(){})
})
G.lobbyOn=function(){return !!slot&&!started};
window.__mp={ask:function(){var s=askCur();return {cur:s,name:s?ASK[s].name:'',all:JSON.parse(JSON.stringify(ASK)),view:view,cd:apCd()}},askAns:function(v){var s=askCur();if(s)askAnswer(s,v)},setOpen:function(v){setOpen(v)},find:function(){findOpen('')},apFast:function(w,c){AP_WAIT=w;AP_CD=c},keep:function(ms){if(ms>0)KEEP=ms;return KEEP},idle:function(ms){if(ms>0)IDLE_MS=ms;return IDLE_MS},lobKeep:function(ms){if(ms>0)LOB_KEEP=ms;return LOB_KEEP},idleAt:function(t){idleSince=t},team:function(){return {hu:JSON.stringify(heroUid),u0:JSON.stringify(uid0),team:team.slice(),hum:hum.slice(),mgr:mgr.slice(),cfg:room&&room.meta&&room.meta.cfg}},lob:function(){return {inTea:inTea,inForm:inForm,roster:roster(),allGo:room?allGo(room):false,cap:room&&room.meta?capSeat(room):0,seen:seenL,sent:lobSent,msg:msgT}},state:function(){return {view:view,slot:slot,code:code,seat:mySeat,started:started,isHost:isHost,room:room,idxOf:idxOf,stat:stat,buf:buf,ctl:ctl.slice(),mgr:mgr.slice(),myChar:myChar,reps:Object.keys(reps).length,wInfo:wInfo,down:!!downPos,ghost:ghost,on:on.slice(),capS:capS,prog:prog,resumed:resumed,netDown:netDown,dead:dead,rj:rjCode,sid:mySid,freed:Object.keys(freed).join(''),wAge:Math.round(performance.now()-lastW),rost:Object.keys(rost).length}},why:function(){return room?whyNot(room):''}};
home('');
/* 重新整理或斷線後再打開：如果這個分頁原本在一間「進行中」的房裡，直接接回去 */
(function(){var o=null,rj=null,wasPlay=false;try{o=JSON.parse(sessionStorage.getItem('mp_room')||'null');rj=JSON.parse(sessionStorage.getItem('mp_rj')||'null');wasPlay=!!o&&sessionStorage.getItem('mp_play')===o.c+':'+o.n}catch(e){}
  if(rj&&(!o||rj.c!==o.c||!(Date.now()-rj.at<600000)))rj=null;   /* 記號太舊、或房號對不上(中間去過別的地方)：不算 */
  if(!o||N.mode==='off')return;
  N.ready().then(function(){if(!N.user())throw 0;return N.netCfg()}).then(function(c){cfg=c.cfg;return N.get('mzRooms/'+o.s)}).then(function(r){
    var bk=null;try{bk=JSON.parse(sessionStorage.getItem('mp_back')||'null')}catch(e){}if(bk&&(bk.c!==o.c||!(Date.now()-bk.at<1800000)))bk=null;
    if(bk&&r&&r.meta&&r.meta.code===o.c&&r.seats&&r.seats[o.n]===N.user().uid&&r.meta.st!=='end'){   /* ★ T1218ej 一局結束後回同一間連線茶館 */
      var n=0,sl='mzRooms/'+o.s,inL=function(){try{sessionStorage.removeItem('mp_back')}catch(e){}var cu={};cu[sl+'/p/'+o.n]=null;N.update(cu).catch(function(){});var au={};au[sl+'/act/'+o.n]=null;N.update(au).catch(function(){});enter(o.s,o.c,o.n);try{G.toast('🍵 回到連線茶館（房號 '+o.c+'），隊友到齊就可以再出發',3200)}catch(e){}};
      if(r.meta.st==='wait')return inL();
      setHtml('<h2>🍵 回連線茶館中…</h2><p>正在等隊長那台把房號 '+esc(o.c)+' 的茶館準備好。</p>');
      return new Promise(function(res,rej){(function wait(){N.get(sl+'/meta').then(function(m){if(m&&m.st==='wait'&&m.code===o.c)return res(inL());if(++n>=10||!m||m.code!==o.c||m.st==='end'){try{sessionStorage.removeItem('mp_back')}catch(e){}rjCode='';return rej(0)}setTimeout(wait,1000)},function(){rej(0)})})()})}
    if(!r||!r.meta||r.meta.code!==o.c||r.meta.st!=='play'||!r.seats||r.seats[o.n]!==N.user().uid)throw 0;rjKeys();setHtml('<h2>重新連線中…</h2><p>正在回到房號 '+esc(o.c)+' 的迷宮。</p>');enter(o.s,o.c,o.n)}).catch(function(){
    /* ★ 連線修正：原本在「進行中」的房裡，但座位已經不是我的(離線太久被空出來，雲端規則下整間房讀不到)：不再默默清掉回首頁，改成自動用記住的房號重新加入 */
    if(/^\d{6}$/.test(String(o.c||''))&&(rj||wasPlay))return rjBoot(String(o.c),+o.n||0,!rj);
    try{sessionStorage.removeItem('mp_room');sessionStorage.removeItem('mp_play');sessionStorage.removeItem('mp_rj')}catch(e){}})})();
})();
