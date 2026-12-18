/* ===== 荒島好友參訪：即時同步（老師 2026-12-18「把迷宮茶館的玩家同步和表情快捷整套搬到荒島，在好友參訪中可以使用」）=====
   ● 跟迷宮茶館同一套做法：每人每秒最多約 8 次把自己的位置送到「即時資料庫」，別人收到後畫面上平滑走過去（有方向、有走路動作）。
     原本是每 15 秒寫一次一般資料庫（Firestore），小人一格一格跳，而且每次都算讀寫次數；即時資料庫不算每天 2 萬筆的讀寫額度。
   ● 只在「拜訪好友的島」時才連線；離開拜訪就斷線（不佔即時資料庫的同時連線數）。
   ● 伺服器擁擠：連線前先看「現在荒島參訪中的人數」（islOn），到達上限（islCfg/max，老師可在 Firebase 後台改，沒設定時 40 人）
     就顯示「目前伺服器擁擠，請稍後再試」，不進場。
   ● 即時資料庫讀不到（例如規則還沒發布、網路被擋）⇒ 自動退回原本的一般資料庫做法，拜訪照常能用。
   ● 送出的只有：區域代號、座標、面向、是否在走、表情編號（定型文只送編號，不能自由打字）；名字與造型在進場時送一次。
   ● 本機只存「表情定型文的選擇」，鍵名綁登入帳號編號（isl_emo_phr_<uid>），換帳號不會沿用別人的設定。
   路徑：islCfg/max、islOn/{uid}、islVisit/{島主uid}/p/{uid}（位置）、islVisit/{島主uid}/m/{uid}（名字＋造型） */
(function(){
'use strict';
function B(){return window.__islB}
function IS(){return B().IS()}
var DB_URL='https://lxpsgame-default-rtdb.asia-southeast1.firebasedatabase.app';
var DEF_MAX=40,STALE=8000,SEND_MIN=110,KEEP=2000;
var db=null,owner='',uid='',on=false,offs=[],peers={},sendT=0,lastSent='',lastAt=0,pend=false,raf=0,lastFr=0,emoOut=null,emoSeq=0,css=false;

function sdk(){
  return B().sdk();
}
function conn(){
  return B().fb().then(function(fb){return sdk().then(function(){
    if(!db){db=fb.app.database(DB_URL)}
    try{db.goOnline()}catch(e){}
    return db})});
}
function timeout(p,ms){return Promise.race([p,new Promise(function(_,rej){setTimeout(function(){rej(new Error('timeout'))},ms)})])}

/* 進場前：連線、檢查擁擠、找出這座島上真的還在的人。
   回傳 Promise：{alive:{uid:1}}＝用即時同步；null＝退回舊做法；reject({code:'isl-busy'})＝伺服器擁擠 */
function open(ownerUid){
  if(!B()||!B().user())return Promise.resolve(null);
  var me=B().user().uid;
  return timeout(conn().then(function(d){
    return Promise.all([d.ref('islCfg/max').once('value'),d.ref('islOn').once('value'),d.ref('islVisit/'+ownerUid+'/p').once('value')]).then(function(r){
      var max=r[0].val(),now=Date.now(),n=0,alive={};
      max=(typeof max==='number'&&max>=0&&max<=100)?max:DEF_MAX;
      r[1].forEach(function(c){if(c.key!==me)n++});
      if(n>=max){var e=new Error('busy');e.code='isl-busy';throw e}
      r[2].forEach(function(c){var v=c.val()||{};if(c.key!==me&&typeof v.t==='number'&&now-v.t<45000)alive[c.key]=1});
      return {alive:alive};
    });
  }),9000).catch(function(e){
    if(e&&e.code==='isl-busy'){try{db.goOffline()}catch(x){}throw e}
    try{console.warn('[荒島即時同步] 連不上即時資料庫，改用原本做法',e&&e.message)}catch(x){}
    try{if(db)db.goOffline()}catch(x){}
    return null;
  });
}

function charPub(c){
  c=c||{};var o={},k;
  for(k in c){if(!c.hasOwnProperty(k))continue;var v=c[k];if(v==null||typeof v==='function')continue;o[k]=v}
  var s=JSON.stringify(o);return s.length<2500?s:JSON.stringify({body:c.body,skin:c.skin,hair:c.hair,hairC:c.hairC,eyeC:c.eyeC});
}
function myName(){var L=B().ISL(),u=B().user();return String((L&&L.char&&L.char.name)||(L&&L.name)||'訪客').slice(0,12)}

function start(ownerUid){
  if(!db||!B().user())return false;
  stop(true);
  owner=String(ownerUid);uid=B().user().uid;on=true;peers={};lastSent='';lastAt=0;pend=false;emoOut=null;
  injectCss();
  var base='islVisit/'+owner+'/',pRef=db.ref(base+'p/'+uid),mRef=db.ref(base+'m/'+uid),oRef=db.ref('islOn/'+uid);
  try{pRef.onDisconnect().remove();mRef.onDisconnect().remove();oRef.onDisconnect().remove()}catch(e){}
  oRef.set(firebase.database.ServerValue.TIMESTAMP).catch(function(){});
  mRef.set(JSON.stringify({n:myName(),c:charPub(B().ISL()&&B().ISL().char)})).catch(function(){});
  var hp=function(s){if(!on)return;var v=s.val()||{},k,seen={};for(k in v){if(k===uid||!v.hasOwnProperty(k))continue;seen[k]=1;gotPos(k,v[k])}for(k in peers)if(!seen[k])dropPeer(k)};
  var hm=function(s){if(!on)return;var v=s.val()||{},k,o;for(k in v){if(k===uid||!v.hasOwnProperty(k))continue;try{o=JSON.parse(v[k])}catch(e){continue}var P=peer(k);P.name=String(o.n||'好友').slice(0,12);P.char=o.c?safeParse(o.c):null;P.html=''}};
  var r1=db.ref(base+'p'),r2=db.ref(base+'m');r1.on('value',hp);r2.on('value',hm);
  offs.push(function(){r1.off('value',hp)},function(){r2.off('value',hm)});
  sendT=setInterval(tickSend,125);
  lastFr=performance.now();raf=requestAnimationFrame(frame);
  return true;
}
function safeParse(s){try{return typeof s==='string'?JSON.parse(s):s}catch(e){return null}}
function stop(quiet){
  if(!on&&!offs.length)return;
  on=false;clearInterval(sendT);sendT=0;cancelAnimationFrame(raf);raf=0;
  offs.forEach(function(f){try{f()}catch(e){}});offs=[];
  if(db&&owner&&uid){var u={};u['islVisit/'+owner+'/p/'+uid]=null;u['islVisit/'+owner+'/m/'+uid]=null;u['islOn/'+uid]=null;db.ref().update(u).catch(function(){}).then(function(){try{db.goOffline()}catch(e){}})}
  for(var k in peers)dropPeer(k);peers={};owner='';
}

/* ── 自己的位置 ── */
function myScene(){
  var _IS=B()&&IS();
  if(!_IS||!_IS.coop)return null;
  if(_IS.screen==='zone'&&_IS.zone)return {z:String(_IS.zone),x:Math.round(_IS.cx||0),y:Math.round(_IS.cy||0),d:_IS.dir||'d',m:_IS.moving?1:0};
  if(_IS.screen==='camp'){
    try{if(B().cabin())return {z:'__cabin',x:0,y:0,d:'d',m:0}}catch(e){}
    var p=null;try{p=B().campPos()}catch(e){}
    if(!p)return null;
    return {z:'__camp',x:Math.round(p.x*100),y:Math.round(p.y*100),d:_IS.campDir||'d',m:_IS.campWalk?1:0};
  }
  return {z:'__away',x:0,y:0,d:'d',m:0};
}
function tickSend(){
  if(!on||pend||!db)return;
  var s=myScene();if(!s)return;
  var now=performance.now(),d=s.z+'|'+s.x+'|'+s.y+'|'+s.d+'|'+s.m;
  if(emoOut){if(now-emoOut.at>1500)emoOut=null;else d+='|E'+emoOut.i+'.'+emoOut.q}
  if(!((d!==lastSent&&now-lastAt>=SEND_MIN)||now-lastAt>=KEEP))return;
  lastSent=d;lastAt=now;pend=true;
  db.ref('islVisit/'+owner+'/p/'+uid).set({d:d,t:firebase.database.ServerValue.TIMESTAMP}).then(function(){pend=false},function(){pend=false;lastSent=''});
}

/* ── 別人 ── */
function peer(k){return peers[k]||(peers[k]={k:k,name:'好友',char:null,tx:0,ty:0,x:null,y:null,z:'',d:'d',m:0,seen:0,emo:'',el:null,html:'',fk:''})}
var PKT=/^([^|]{1,40})\|(-?\d{1,6})\|(-?\d{1,6})\|([udlr])\|([01])(?:\|E(\d{1,2})\.(\d{1,2}))?$/;
function gotPos(k,v){
  if(!v||typeof v.d!=='string')return;
  var m=PKT.exec(v.d);if(!m)return;
  var P=peer(k),z=m[1],fresh=!P.seen;   /* 剛進場第一次收到的封包裡若帶著舊表情,不重播 */
  if(P.z!==z){P.x=null;P.z=z}
  P.tx=+m[2];P.ty=+m[3];P.d=m[4];P.m=+m[5];P.seen=Date.now();
  if(m[6]!=null&&P.emo!==m[7]){P.emo=m[7];if(!fresh){try{if(window.__islEmo)window.__islEmo.recv(k,'u:'+k,+m[6])}catch(e){}}}
}
function dropPeer(k){var P=peers[k];if(P&&P.el&&P.el.parentNode)P.el.parentNode.removeChild(P.el);delete peers[k]}
function myZ(){var s=myScene();return s?s.z:null}
function host(z){
  if(z==='__camp'){var c=document.getElementById('isl-camp-char');return c&&c.parentNode}
  if(z==='__cabin'||z==='__away')return null;
  return document.getElementById('isl-zone-map');
}
function frame(t){
  raf=requestAnimationFrame(frame);if(!on)return;
  var dt=Math.min(.1,(t-lastFr)/1000);lastFr=t;
  var z=myZ(),H=host(z),now=Date.now(),k,P;
  for(k in peers){
    P=peers[k];
    var show=!!H&&P.z===z&&now-P.seen<STALE;
    if(!show){if(P.el&&P.el.parentNode)P.el.parentNode.removeChild(P.el);continue}
    if(!P.el){P.el=document.createElement('div');P.el.className='isl-live-peer';P.el.setAttribute('data-u',k);P.el.innerHTML='<div class="pc"></div><span class="pn"></span>';P.fk='';P.nm=''}
    if(P.el.parentNode!==H)H.appendChild(P.el);
    if(P.nm!==P.name){P.nm=P.name;P.el.querySelector('.pn').textContent=P.name}
    if(P.x==null||Math.abs(P.tx-P.x)+Math.abs(P.ty-P.y)>(z==='__camp'?3000:400)){P.x=P.tx;P.y=P.ty}
    else{var a=Math.min(1,dt*12);P.x+=(P.tx-P.x)*a;P.y+=(P.ty-P.y)*a}
    var walking=P.m||Math.abs(P.tx-P.x)+Math.abs(P.ty-P.y)>(z==='__camp'?20:3);
    if(z==='__camp'){
      P.el.classList.add('camp');P.el.style.left=(P.x/100)+'%';P.el.style.bottom=(P.y/100)+'%';P.el.style.top='';
      var kk=IS().campCharK||1;P.el.style.transform='scale('+kk+')';
      P.el.style.zIndex=String(Math.round(1000-P.y/10));
    }else{
      P.el.classList.remove('camp');P.el.style.left=P.x+'px';P.el.style.top=P.y+'px';P.el.style.bottom='';P.el.style.transform='';P.el.style.zIndex='';
    }
    paint(P,walking);
  }
}
function paint(P,walking){
  var row=P.d==='u'?1:(P.d==='d'?0:2),col=walking?Math.floor(performance.now()/130)%4:1,fk=row+':'+col+':'+(P.char?1:0);
  if(fk===P.fk&&P.html)return;P.fk=fk;
  var c=P.char||{body:'boy',skin:0,hair:0,hairC:0,eyeC:0},h='';
  try{var fw=B().walk(c,row,col);h=fw?'<div class="isl-pixchar full">'+fw+'</div>':B().chibi(c,'idle')}catch(e){h='<span style="font-size:40px">🧑</span>'}
  P.html=h;var pc=P.el.querySelector('.pc');pc.innerHTML=h;pc.style.transform=P.d==='l'?'scaleX(-1)':'';
}
function injectCss(){
  if(css)return;css=true;var s=document.createElement('style');
  s.textContent='.isl-live-peer{position:absolute;width:64px;height:64px;margin-left:-32px;margin-top:-56px;transform-origin:50% 100%;pointer-events:none;z-index:4}'+
  '#isl-zone-map .isl-live-peer{transform:scale(1.5)}'+
  '.isl-live-peer.camp{margin-top:0;margin-bottom:0}'+
  '.isl-live-peer .pc{position:absolute;left:0;top:0;width:64px;height:64px;transform-origin:50% 50%}'+
  '.isl-live-peer .pn{position:absolute;left:50%;top:-14px;transform:translateX(-50%);white-space:nowrap;font:bold 10px system-ui;color:#fff;background:rgba(20,40,60,.78);border-radius:6px;padding:0 5px;line-height:14px}';
  document.head.appendChild(s);
}

/* ── 表情（isl_emote.js 呼叫）── */
function emo(code){if(!on)return false;if(!Number.isInteger(code)||code<0||code>=48)return false;emoSeq=(emoSeq+1)%100;emoOut={i:code,q:emoSeq,at:performance.now()};lastAt=0;return true}
function headPos(who){
  var el=null;
  if(who==='me'){el=document.getElementById(IS().screen==='camp'?'isl-camp-char':'isl-char')}
  else{var k=String(who).replace(/^u:/,''),P=peers[k];el=P&&P.el&&P.el.isConnected?P.el:null}
  if(!el)return null;var r=el.getBoundingClientRect();if(r.width<2)return null;
  return {x:r.left+r.width/2,y:r.top+r.height*.12};
}

window.IslLive={open:open,start:start,stop:stop,emo:emo,headPos:headPos,active:function(){var s=on&&myScene();return !!s&&s.z!=='__away'&&s.z!=='__cabin'},peers:function(){return peers},_dbg:function(){return {on:on,owner:owner,n:Object.keys(peers).length,last:lastSent}},_useDb:function(d){db=d}};   /* _useDb 只給本機測試換假資料庫 */
})();
