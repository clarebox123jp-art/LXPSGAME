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
function cnt(dir,k,n){var o=stat[dir][k]||(stat[dir][k]=[0,0]);o[0]+=n;o[1]++}

/* ---------- 畫面外框 ---------- */
var css=document.createElement('style');css.textContent=
'#mpUI{position:fixed;inset:0;z-index:99990;background:rgba(14,22,14,.93);display:flex;align-items:center;justify-content:center;font-family:"M PLUS Rounded 1c","Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif;color:#3b2a10}'+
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
'#mpUI .tag{display:inline-block;border-radius:7px;padding:0 7px;font-size:12px;font-weight:800;color:#fff;background:#888}#mpUI .tag.ok{background:#2c8a4a}#mpUI .tag.dupT{background:#d3261e}#mpUI .tag.ai{background:#6a6fb3}#mpUI .tag.cap{background:#e8862a}'+
'#mpUI .why{color:#b3261e;font-weight:800}#mpUI .hint{color:#7a6a4a;font-size:13px}#mpUI .err{color:#b3261e;font-weight:800;min-height:1.3em}'+
'#mpUI .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(116px,1fr));gap:6px;max-height:52vh;overflow:auto;margin:8px 0}'+
'#mpUI .hb{border:2px solid #c9b27a;border-radius:9px;background:#fff;font:inherit;padding:5px 3px;cursor:pointer;font-weight:700}#mpUI .hb.used{background:#ffe3df;border-color:#d3261e}#mpUI .hb.cur{background:#dff3e2;border-color:#2c8a4a}'+
'#mpUI table{border-collapse:collapse;width:100%}#mpUI td,#mpUI th{border-bottom:1px solid #f0e3bd;padding:5px 8px;text-align:center}#mpUI td.hi{background:#dff3e2;font-weight:900;color:#1f5a30}'+
'#mpUI .code{font-size:34px;font-weight:900;letter-spacing:5px;color:#b3261e;user-select:all}'+
'#mpHud{position:fixed;left:8px;bottom:56px;z-index:99980;background:rgba(0,0,0,.55);color:#fff;font:700 12px/1.5 system-ui,sans-serif;padding:3px 8px;border-radius:8px;pointer-events:none;white-space:pre}';
document.head.appendChild(css);
var ui=document.createElement('div');ui.id='mpUI';document.body.appendChild(ui);
function setHtml(h){ui.style.display='flex';ui.innerHTML='<div class="w">'+h+'</div>'}
function hideUi(){ui.style.display='none';ui.innerHTML=''}
function nickGet(){try{return localStorage.getItem('mp_nick')||''}catch(e){return ''}}
function nickSet(v){try{localStorage.setItem('mp_nick',v)}catch(e){}}
function sprite(k){return '<div class="sp" style="background-image:url(img/h_'+esc(k)+'_walk.webp)"></div>'}

/* ---------- 首頁：開房／加入 ---------- */
function home(err){view='home';
  if(N.mode==='off'){setHtml('<h2>🌐 連線遊玩</h2><p>連線功能還沒開放。</p><div class="row"><button class="b w2" id="mpX">回單人試玩</button></div>');$('mpX').onclick=quitToSolo;return}
  setHtml('<h2>🌐 連線遊玩（試玩版）</h2>'+
   '<p class="hint">最多 4 個人一起走同一座迷宮。這一版先做到「一起走動」，還沒有怪物和戰鬥。'+(N.mode==='dev'?'<br>本機開發模式：連的是這台電腦上的假資料庫。':'')+'</p>'+
   '<div class="row">暱稱 <input id="mpNick" maxlength="6" size="8" value="'+esc(nickGet())+'" placeholder="最多 6 個字"></div>'+
   '<div class="row"><button class="b" id="mpNew">開新房間</button><span>或</span><input id="mpCode" inputmode="numeric" maxlength="6" size="7" placeholder="房號"><button class="b" id="mpJoin">加入</button></div>'+
   '<div class="err" id="mpErr">'+esc(err||'')+'</div><div class="row"><button class="b w2" id="mpX">回單人試玩</button></div>');
  $('mpNew').onclick=function(){go(create)};$('mpJoin').onclick=function(){go(join)};$('mpX').onclick=quitToSolo;
  $('mpCode').onkeydown=function(e){e.stopPropagation();if(e.key==='Enter')go(join)};$('mpNick').onkeydown=function(e){e.stopPropagation()}}
function quitToSolo(){location.href=location.href.replace(/([?&])mp=1(&|$)/,function(m,a,b){return b?a:''})}
function myNick(){var v=($('mpNick')?$('mpNick').value:nickGet()).trim().slice(0,6);if(!v)v='玩家'+Math.floor(Math.random()*90+10);nickSet(v);return v}
function go(fn){if(busy)return;busy=true;var nick=myNick(),codeIn=$('mpCode')?$('mpCode').value.trim():'';$('mpErr').textContent='連線中…';
  N.ready().then(function(){return N.user()||N.signIn('anon')}).then(function(){return N.netCfg()}).then(function(c){if(!c.cloud)throw fail('連線房間還沒開放（GM 還沒寫入連線設定）');cfg=c.cfg;return fn(nick,codeIn)})
   .then(function(){busy=false},function(e){busy=false;home(e&&e.mpMsg?e.mpMsg:'沒有成功：'+(e&&e.message||e))})}
function fail(m){var e=new Error(m);e.mpMsg=m;return e}
function firstHero(used){var own=G.owned();for(var i=0;i<own.length;i++)if(used.indexOf(own[i])<0)return own[i];return own[0]}
function cardOf(k){var c=G.card(k);return {k:c.k,lv:c.lv,hp:Math.round(c.hp),atk:Math.round(c.atk),sp:Math.round(c.sp),spd:Math.round(c.spd)}}

function create(nick){if(cfg.pause)throw fail('現在暫停開新房，請稍後再試');if(cfg.needLogin&&N.user().anon)throw fail('現在只開放登入的人開房');
  var uid=N.user().uid,i=0;
  function trySlot(){if(i>=cfg.maxRooms)throw fail('目前房間滿了，請稍後再試');var s=String(i++);
    return N.get('mzRooms/'+s+'/meta').then(function(m){if(m&&m.st!=='end'&&m.exp>Date.now())return trySlot();
      var c=String(Math.floor(100000+Math.random()*900000)),up={};
      up['mzRooms/'+s+'/meta']={code:c,host:uid,t0:N.ts(),exp:Date.now()+(cfg.maxMin-1)*60000,st:'wait',ring:1};
      return N.update(up).then(function(){var u2={};u2['mzCodes/'+c]=s;u2['mzRooms/'+s+'/seats/1']=uid;u2['mzRooms/'+s+'/nick/1']=nick;u2['mzRooms/'+s+'/card/1']=JSON.stringify(Object.assign(cardOf(firstHero([])),{r:0}));
        return N.update(u2)}).then(function(){enter(s,c,1)},function(){return trySlot()})})}
  return trySlot()}
function join(nick,c){if(!/^\d{6}$/.test(c))throw fail('房號是 6 個數字');var uid=N.user().uid;
  return N.get('mzCodes/'+c).then(function(s){if(s==null)throw fail('找不到這個房號');
    return N.get('mzRooms/'+s+'/meta').then(function(m){if(!m||m.code!==c||m.exp<Date.now()||m.st==='end')throw fail('這間房已經關了');if(m.st!=='wait')throw fail('這間房已經出發了，不能中途加入');
      if(cfg.needLogin&&N.user().anon)throw fail('這間房只開放登入的人加入');var n=1;
      function trySeat(){n++;if(n>cfg.perRoom)throw fail('這間房已經滿了');var up={};up['mzRooms/'+s+'/seats/'+n]=uid;up['mzRooms/'+s+'/nick/'+n]=nick;up['mzRooms/'+s+'/card/'+n]=JSON.stringify(Object.assign(cardOf(firstHero([])),{r:0}));
        return N.update(up).then(function(){enter(s,c,n)},function(){return trySeat()})}
      return trySeat()})})}

/* ---------- 等候室 ---------- */
function enter(s,c,n){slot=s;code=c;mySeat=n;view='lobby';pick=null;cmp=null;
  offs.push(N.on('mzRooms/'+s,onRoom,function(){leaveLocal('你已經不在這間房了')}))}
function leaveLocal(m){offs.forEach(function(f){try{f()}catch(e){}});offs=[];slot=null;room=null;mySeat=0;if(!started)home(m)}
function parse(s){try{return JSON.parse(s)||{}}catch(e){return {}}}
function humans(r){var a=[];for(var i=1;i<=4;i++)if(r.seats&&r.seats[i])a.push(i);return a}
function capSeat(r){for(var i=1;i<=4;i++)if(r.seats&&r.seats[i]===r.meta.host)return i;return humans(r)[0]||1}
/* 空位由誰選／誰操控：3 人→隊長；2 人→號碼小的空位歸隊長、號碼大的歸另一位；1 人→全部歸他 */
function chooser(r,seat){var hs=humans(r),em=[1,2,3,4].filter(function(i){return hs.indexOf(i)<0}),cap=capSeat(r);if(em.indexOf(seat)<0)return 0;
  if(hs.length<=1)return hs[0]||0;if(hs.length===3)return cap;var other=hs.filter(function(i){return i!==cap})[0];return em.indexOf(seat)===0?cap:other}
function seatCard(r,seat){var hs=humans(r);if(hs.indexOf(seat)>=0)return parse(r.card&&r.card[seat]);var ch=chooser(r,seat),c=parse(r.card&&r.card[ch]);return (c.ai&&c.ai[seat])||null}
function seatName(r,seat){return humans(r).indexOf(seat)>=0?((r.nick&&r.nick[seat])||('玩家'+seat)):'電腦隊友'}
function dupMap(r){var m={};for(var i=1;i<=4;i++){var c=seatCard(r,i);if(c&&c.k)(m[c.k]=m[c.k]||[]).push(i)}return m}
function whyNot(r){var m=dupMap(r),k,i;for(i=1;i<=4;i++){var c=seatCard(r,i);if(!c||!c.k)return '還有位置沒選好角色'}
  for(k in m)if(m[k].length>1)return G.name(k)+'重複了：'+m[k].map(function(s){return seatName(r,s)+'('+s+'P)'}).join('、');
  var cap=capSeat(r),hs=humans(r);for(i=0;i<hs.length;i++)if(hs[i]!==cap&&!parse(r.card[hs[i]]).r)return '還在等 '+seatName(r,hs[i])+' 準備';return ''}
function writeMyCard(c){var up={};up['mzRooms/'+slot+'/card/'+mySeat]=JSON.stringify(c);return N.update(up).catch(function(){})}
/* 我負責的電腦隊友：沒選的自動補一位沒人用的；不歸我的清掉 */
function fixMyAi(r){var c=parse(r.card&&r.card[mySeat]);if(!c.k)return false;var ai=c.ai||{},ch=false,used=[],i,s;
  for(i=1;i<=4;i++){var sc=seatCard(r,i);if(sc&&sc.k)used.push(sc.k)}
  for(s in ai)if(chooser(r,+s)!==mySeat){delete ai[s];ch=true}
  /* 系統自動補的(a:1)如果撞到別人選的角色，自動讓開換一位；玩家親手選的不動(照規則標示重複，讓隊伍自己商量) */
  for(i=1;i<=4;i++)if(chooser(r,i)===mySeat&&ai[i]&&ai[i].a&&used.filter(function(x){return x===ai[i].k}).length>1){used.splice(used.indexOf(ai[i].k),1);delete ai[i]}
  for(i=1;i<=4;i++)if(chooser(r,i)===mySeat&&!ai[i]){var k=firstHero(used);ai[i]=cardOf(k);ai[i].a=1;used.push(k);ch=true}
  if(ch){c.ai=ai;if(!Object.keys(ai).length)delete c.ai;writeMyCard(c)}return ch}
function onRoom(r){room=r;if(started)return;
  if(!r||!r.meta||!r.seats||r.seats[mySeat]!==N.user().uid){return leaveLocal(r&&r.meta&&r.meta.st==='end'?'房間已經關閉':'你已經不在這間房了')}
  if(r.meta.st==='end')return leaveLocal('隊長關閉了房間');
  if(r.meta.st==='play'&&r.meta.cfg)return startGame(r);
  if(fixMyAi(r))return;
  if(pick)return renderPick();if(cmp)return renderCmp();renderLobby()}
function renderLobby(){var r=room,cap=capSeat(r),iAmCap=cap===mySeat,dm=dupMap(r),why=whyNot(r),me=parse(r.card[mySeat]),h='';
  h+='<h2>🏕 等候室</h2><div class="row">房號 <span class="code">'+esc(code)+'</span><span class="hint">把房號告訴朋友，輸入就能加入（最多 '+cfg.perRoom+' 人）</span></div><div class="cards">';
  for(var i=1;i<=4;i++){var c=seatCard(r,i),hum=humans(r).indexOf(i)>=0,ch=chooser(r,i),dup=c&&c.k&&dm[c.k].length>1,rc=hum?parse(r.card[i]):null;
    h+='<div class="cd'+(i===mySeat?' me':'')+(dup?' dup':'')+'" data-seat="'+i+'"><div class="pn">'+i+'P　'+esc(seatName(r,i))+'</div>'+
      (c&&c.k?sprite(c.k)+'<div class="hn">'+esc(G.name(c.k))+'</div><div class="lv">Lv.'+(c.lv|0)+'　血 '+(c.hp|0)+'　攻 '+(c.atk|0)+'</div>':'<div class="sp"></div><div class="hn">還沒選</div>')+
      '<div>'+(i===cap?'<span class="tag cap">隊長</span> ':'')+(i===mySeat?'<span class="tag ok">我</span> ':'')+(!hum?'<span class="tag ai">電腦'+(ch?'・'+esc(seatName(r,ch))+'選':'')+'</span> ':'')+
      (hum&&i!==cap?(rc.r?'<span class="tag ok">準備好了</span> ':'<span class="tag">還沒準備</span> '):'')+(dup?'<span class="tag dupT">角色重複</span>':'')+'</div></div>'}
  h+='</div><div class="row">星級 '+[1,2,3].map(function(k){return '<button class="b '+((r.meta.ring||1)===k?'':'w2')+'" data-ring="'+k+'"'+(iAmCap?'':' disabled')+'>'+'★★★'.slice(0,k)+'</button>'}).join('')+(iAmCap?'':'<span class="hint">（隊長決定）</span>')+'</div>';
  h+='<div class="row"><button class="b" id="mpPick">換我的角色</button>'+
     (iAmCap?'<button class="b go" id="mpGo"'+(why?' disabled':'')+'>出發！</button>':'<button class="b '+(me.r?'w2':'go')+'" id="mpRdy">'+(me.r?'取消準備':'準備好了')+'</button>')+
     '<button class="b w2" id="mpLeave">'+(iAmCap?'關閉房間':'離開')+'</button></div>';
  h+='<div class="why" id="mpWhy">'+esc(why?(iAmCap?'還不能出發：':'')+why:(iAmCap?'可以出發了！':'等隊長按出發'))+'</div><div class="err" id="mpErr">'+esc(msgT)+'</div>';
  h+='<p class="hint">四位英雄不能重複。點任何一張卡片可以看等級和能力；有紅框的是重複的角色，點下去可以並排比較、商量誰換。電腦隊友的角色由卡片上寫的那個人選。</p>';
  setHtml(h);msgT='';
  [].forEach.call(ui.querySelectorAll('.cd'),function(el){el.onclick=function(){var s=+el.getAttribute('data-seat'),c=seatCard(room,s);if(!c||!c.k){if(chooser(room,s)===mySeat||s===mySeat){pick={seat:s};renderPick()}return}
    var ds=dupMap(room)[c.k];cmp={seats:ds.length>1?ds:[s]};renderCmp()}});
  [].forEach.call(ui.querySelectorAll('[data-ring]'),function(b){b.onclick=function(){var m=Object.assign({},room.meta,{ring:+b.getAttribute('data-ring')}),up={};up['mzRooms/'+slot+'/meta']=m;N.update(up).catch(function(){})}});
  $('mpPick').onclick=function(){pick={seat:mySeat};renderPick()};
  if($('mpRdy'))$('mpRdy').onclick=function(){var c=parse(room.card[mySeat]);c.r=c.r?0:1;writeMyCard(c)};
  if($('mpGo'))$('mpGo').onclick=depart;
  $('mpLeave').onclick=function(){var up={},p='mzRooms/'+slot+'/';
    if(capSeat(room)===mySeat){up[p+'meta']=Object.assign({},room.meta,{st:'end'});up['mzCodes/'+code]=null}
    else{up[p+'seats/'+mySeat]=null;up[p+'nick/'+mySeat]=null;up[p+'card/'+mySeat]=null}
    N.update(up).then(function(){leaveLocal('')},function(){leaveLocal('')})}}
/* 換角色（自己的，或我負責的電腦隊友） */
function renderPick(){var r=room,s=pick.seat,cur=seatCard(r,s),dm=dupMap(r),own=G.owned(),h='<h2>選角色：'+s+'P '+esc(seatName(r,s))+'</h2><p class="hint">紅色＝已經有人選了（選了會重複，要有一個人換掉才能出發）。換角後要重新按「準備好了」。</p><div class="grid">';
  own.forEach(function(k){var c=G.card(k),u=dm[k]&&dm[k].filter(function(x){return x!==s}).length;h+='<button class="hb'+(cur&&cur.k===k?' cur':u?' used':'')+'" data-k="'+esc(k)+'">'+esc(G.name(k))+'<br><span class="hint">'+esc(G.rar(k))+' Lv.'+c.lv+(u?'　已有人選':'')+'</span></button>'});
  h+='</div><div class="row"><button class="b w2" id="mpBack">返回</button></div>';setHtml(h);
  $('mpBack').onclick=function(){pick=null;renderLobby()};
  [].forEach.call(ui.querySelectorAll('.hb'),function(b){b.onclick=function(){var k=b.getAttribute('data-k'),c=parse(room.card[mySeat]);
    if(s===mySeat){var ai=c.ai;c=cardOf(k);c.r=0;if(ai)c.ai=ai}else{c.ai=c.ai||{};c.ai[s]=cardOf(k);c.r=0}
    pick=null;writeMyCard(c)}})}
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
function depart(){if(busy)return;busy=true;
  N.get('mzRooms/'+slot).then(function(r){busy=false;var why=whyNot(r);if(why){room=r;msgT='剛剛有人換了角色：'+why;return renderLobby()}
    var team=[],hum=[];for(var i=1;i<=4;i++){team.push(seatCard(r,i).k);hum.push(humans(r).indexOf(i)>=0?1:0)}
    var m=Object.assign({},r.meta,{st:'play',seed:Math.floor(Math.random()*9e7)+1e7,ring:r.meta.ring||1,cfg:JSON.stringify({t:team,h:hum,hz:cfg.hz})}),up={};up['mzRooms/'+slot+'/meta']=m;
    return N.update(up)}).catch(function(e){busy=false;msgT='出發失敗：'+(e&&e.message||e);if(room)renderLobby()})}

/* ---------- 進關：同一張地圖走動 ---------- */
var team=[],hum=[],idxOf={},buf={},lastT={},isHost=false,hz=8,sendTm=0,lastSent='',lastSendAt=0,pending=false,hud=null;
function startGame(r){started=true;var c=parse(r.meta.cfg);team=c.t;hum=c.h;hz=Math.max(5,Math.min(15,c.hz|0||8));isHost=r.meta.host===N.user().uid;
  var me=mySeat-1;for(var s=1;s<=4;s++){var j=s-1;idxOf[s]=j===me?0:(j<me?j+1:j)}
  offs.forEach(function(f){try{f()}catch(e){}});offs=[];hideUi();
  G.swMsg=function(i){for(var s=1;s<=4;s++)if(idxOf[s]===i)return hum[s-1]?'這是 '+seatName(room,s)+' 的角色':'連線版目前還不能切換去操作電腦隊友（之後開放）';return '連線中不能切換角色'};
  G.start({team:team,me:me,seed:r.meta.seed,ring:r.meta.ring||1},function(){var S=G.S;
    for(var s=1;s<=4;s++){if(s===mySeat)continue;var t=S.team[idxOf[s]];if(!t)continue;if(hum[s-1]||!isHost)t.net=1}
    G.tick=tick;stat.t0=performance.now();
    offs.push(N.on('mzRooms/'+slot+'/p',onPos,function(){}));
    offs.push(N.on('mzRooms/'+slot+'/seats',onSeats,function(){}));
    sendTm=setInterval(send,Math.round(1000/hz));
    hud=document.createElement('div');hud.id='mpHud';document.body.appendChild(hud);setInterval(drawHud,1000);
    G.toast('連線出發！房號 '+code+'（這一版先一起走走看，還沒有怪物）',3600)})}
function pk(o){return Math.round(o.x)+','+Math.round(o.y)+','+(o.face>0?1:0)+','+(o.dir|0)+','+(o.moving|0)}
function send(){var S=G.S;if(!S||!S.mp||pending)return;var d=pk(S),now=performance.now();
  if(isHost)for(var s=1;s<=4;s++)if(!hum[s-1]){var t=S.team[idxOf[s]];if(t&&t.ps)d+='|'+s+':'+pk(t.ps)}
  if(d===lastSent&&now-lastSendAt<2000)return;
  if(d!==lastSent&&lastSent&&now-lastSendAt<2000){var a=d.split('|')[0].split(','),b=lastSent.split('|')[0].split(',');
    if(Math.abs(a[0]-b[0])<3&&Math.abs(a[1]-b[1])<3&&a[2]===b[2]&&a[3]===b[3]&&a[4]===b[4]&&d.split('|').slice(1).join()===lastSent.split('|').slice(1).join())return}
  var keep=d===lastSent;lastSent=d;lastSendAt=now;pending=true;var up={};up['mzRooms/'+slot+'/p/'+mySeat]={d:d,t:N.ts()};cnt('up',keep?'平安':'位置',d.length+24);
  N.update(up).then(function(){pending=false},function(){pending=false})}
function put(seat,a,now){var b=buf[seat]||(buf[seat]=[]);b.push({at:now,x:+a[0],y:+a[1],f:+a[2]?1:-1,d:+a[3]|0,m:+a[4]|0});if(b.length>12)b.shift()}
function onPos(p){if(!p)return;var now=performance.now();for(var s=1;s<=4;s++){var o=p[s];if(!o||s===mySeat||o.t===lastT[s])continue;lastT[s]=o.t;cnt('dn','位置',String(o.d).length+24);
  var parts=String(o.d).split('|');put(s,parts[0].split(','),now);
  for(var i=1;i<parts.length;i++){var q=parts[i].split(':'),as=+q[0];if(as>=1&&as<=4&&!hum[as-1]&&as!==mySeat&&room&&room.meta&&s===capSeat(room))put(as,q[1].split(','),now)}}}
function onSeats(seats){if(!room)return;var old=room.seats||{};for(var s=1;s<=4;s++)if(old[s]&&!(seats&&seats[s])&&s!==mySeat)G.toast(seatName(room,s)+' 離開了',2600);
  if(seats&&seats[mySeat]!==N.user().uid){G.toast('你已經離開這間房',3000)}}
/* 每一格：把別人的位置（晚 0.16 秒、滑順補間）寫進引擎的隊友 */
function tick(){var S=G.S,now=performance.now()-160;for(var s=1;s<=4;s++){if(s===mySeat)continue;var t=S.team[idxOf[s]],b=buf[s];if(!t||!t.net||!t.ps||!b||!b.length)continue;
  var a=b[0],c=b[b.length-1],i;for(i=0;i<b.length-1;i++)if(b[i+1].at>=now){a=b[i];c=b[i+1];break}
  var x,y,mv;if(now<=a.at){x=a.x;y=a.y;mv=a.m}else if(now>=c.at){x=c.x;y=c.y;mv=now-c.at>300?0:c.m;a=c}else{var k=(now-a.at)/(c.at-a.at);x=a.x+(c.x-a.x)*k;y=a.y+(c.y-a.y)*k;mv=c.m||1}
  if(Math.abs(x-t.ps.x)>400||Math.abs(y-t.ps.y)>400){x=c.x;y=c.y}
  t.ps.x=x;t.ps.y=y;t.ps.face=c.f;t.ps.dir=c.d;t.ps.moving=mv;t.ps.air=0;t.ps.z=0;t.ps.roll=0;try{t.ps.gh=G.hAt(x,y-4)}catch(e){}}}
function drawHud(){var sec=(performance.now()-stat.t0)/1000,u=0,d=0,k;for(k in stat.up)u+=stat.up[k][0];for(k in stat.dn)d+=stat.dn[k][0];
  hud.textContent='連線 '+mySeat+'P'+(isHost?'（隊長）':'')+'　房號 '+code+'\n上傳 '+Math.round(u/sec)+' B/秒　下載 '+Math.round(d/sec)+' B/秒'}
addEventListener('pagehide',function(){try{if(slot&&mySeat&&!started){var up={},p='mzRooms/'+slot+'/';up[p+'seats/'+mySeat]=null;up[p+'nick/'+mySeat]=null;up[p+'card/'+mySeat]=null;N.update(up)}}catch(e){}});

window.__mp={state:function(){return {view:view,slot:slot,code:code,seat:mySeat,started:started,isHost:isHost,room:room,idxOf:idxOf,stat:stat,buf:buf}},why:function(){return room?whyNot(room):''}};
home('');
})();
