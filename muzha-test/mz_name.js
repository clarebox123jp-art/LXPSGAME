/* ★ 試玩版：玩家「稱呼」(2026-12-14 老師：「首次進入茶館時老伯會問玩家怎麼稱呼，只能從兩組形容詞+名詞組合 (直接用主遊戲的那套)。」)
   ● 詞庫照抄主遊戲 game_adv.js 的 _NICK_ADJ／_NICK_NOUN(迷宮是獨立頁面，呼叫不到主遊戲的函式；由 dev 腳本從 game_adv.js 抽出來，內容與順序完全一致)。
     限定稱號(_NICK_ADJ_SPECIAL／_NICK_NOUN_SPECIAL，要獎章才能選)在試玩版不能選，但主遊戲已經取了限定稱號的玩家帶進來照樣顯示。
   ● 不能自由輸入文字。主遊戲沒有改名次數限制，這裡也沒有。
   ● 從主遊戲進入的帳號經父頁驗證後才能載入與同步；訪客只用本機稱呼。
   ● 連線時傳的是代號(~ 加 4 個字，例如 ~0c1f)，不是文字；別台收到不是代號的東西一律顯示「冒險者」，所以改不出不當文字。 */
(function(){'use strict';
var ADJ=["勇敢的","聰明的","快樂的","神秘的","閃亮的","溫柔的","活潑的","冷靜的","熱情的","機靈的","可愛的","帥氣的","優雅的","強壯的","靈巧的","搞怪的","呆萌的","霸氣的","善良的","努力的","超級的","無敵的","傳說的","隱藏的","閃電的","彩虹的","星光的","月光的","火焰的","冰雪的","高貴的","驕傲的","沒自信的","大膽的","有個性的","奇妙的","裝笨的","貪吃的","貪玩的","愛睡的","笑咪咪的","淚汪汪的","慢熱的","稚氣的","放鬆的","怕生的"],NOUN=["英雄","勇士","騎士","魔法師","冒險家","探險家","學者","忍者","武士","獵人","守護者","戰士","巫師","弓手","劍客","貓咪","熊貓","小龍","獨角獸","鳳凰","星星","彗星","閃電","海浪","寶石","水晶","彩虹","小男孩","小女孩","小可愛","小寶寶","帥哥","美女","學霸","偶像","小幫手","明星","小畫家","舞蹈家","演員","汪星人","喵星人","小鼠","小鴨","小草","小花","小樹","石頭","小弟弟","小妹妹","大哥哥","大姊姊","學長","學姊","學弟","學妹","前輩","晚輩","班長","副班長","風紀股長","學藝股長","衛生股長","打飯班長","小老師","王子","公主","國王","女王","魔女","精靈","仙子","小矮人","美人魚","天使","惡龍","樵夫","牧羊人","麵包師","魔鏡","小紅帽","灰姑娘","白雪公主","人魚","妖精","小狐狸","小兔子","大野狼","小熊","長頸鹿","企鵝","無尾熊","刺蝟","小象","火鳳凰","台灣黑熊","藍鵲","石虎","梅花鹿","飛鼠","穿山甲","山豬","帝雉","綠蠵龜","雲豹"],ADJ_S=["屠龍的","不敗的","傳奇的","榮耀的","至尊的","黃金的","鑽石的","王者的","殿堂的","冠軍的"],NOUN_S=["救世主","屠龍者","冠軍","大師","霸主","神話","學神","榮譽生","傳奇","王者"];
var ADJ_ALL=ADJ.concat(ADJ_S),NOUN_ALL=NOUN.concat(NOUN_S),KEY='mzt_name',ANON='冒險者';
function split(s){s=String(s||'').replace(/\s*#\d+$/,'').trim();for(var i=0;i<ADJ_ALL.length;i++){var a=ADJ_ALL[i];if(s.indexOf(a)===0){var j=NOUN_ALL.indexOf(s.slice(a.length));if(j>=0)return [i,j]}}return null}
function ok(s){return !!split(s)}
function b36(n){n=n.toString(36);return n.length<2?'0'+n:n}
function enc(s){var p=split(s);return p?'~'+b36(p[0])+b36(p[1]):''}
function dec(c){c=String(c||'');if(!/^~[0-9a-z]{4}$/.test(c))return ANON;var a=ADJ_ALL[parseInt(c.slice(1,3),36)],n=NOUN_ALL[parseInt(c.slice(3,5),36)];return a&&n?a+n:ANON}
function account(){try{return parent!==window&&parent.MZTrialAccount||null}catch(_){return null}}
function session(){
 const link=account()
 if(!link)return null
 try{
  if(!link.valid())return null
  const host=window.top,uid=host._fbUser?.uid
  if(!uid||host._gUserId!==uid)return null
  const valid=()=>{try{return account()===link&&link.valid()&&host._gUserId===uid&&host._fbUser?.uid===uid}catch(_){return false}}
  // 初次載入時主遊戲可能尚未帶入稱呼。不可把隨機組合當成玩家要求改名。
  const raw=host._playerNickname
  const name=typeof raw==='string'&&ok(raw)?raw:''
  return {valid,host,name,keepOnly:!name}
 }catch(_){return null}
}
function main(){
 if(account()){const s=session();return s?.name||(s?.keepOnly?ANON:'')}
 try{var b=parent&&parent!==window&&parent._mzBridge;if(b&&b.info){var i=b.info();if(i&&i.login&&ok(i.name))return String(i.name).replace(/\s*#\d+$/,'').trim()}}catch(e){}return ''
}
/* ★ 12-23 公開試玩版自己登入的帳號(mz_account.js 的 __mzPubAcct)：上一層沒有主遊戲，稱呼照訪客的作法自己選，存在帳號的迷宮紀錄(mzt_name 欄)。
   修正前這種帳號不會出現取名視窗、茶館導覽也不會接著跑，稱呼永遠是「冒險者」。 */
function pub(){try{return !!(account()&&parent.__mzPubAcct)}catch(_){return false}}
let greeted=false
/* ★ 老師 12-25「我登入帳號的暱稱沒有繼承到我主遊戲的」：公開版登入帳號時，直接沿用主遊戲的暱稱(蓋掉以前在這裡自己取的)，存進帳號迷宮紀錄(mzt_name)，斷線也看得到。
   只收詞庫裡的稱呼(含限定稱號)；主遊戲的名字是真名或沒取過 ⇒ 不用、不顯示、不存，照舊在這裡自己選。只讀主遊戲，不會改到主遊戲。 */
let mainNm='',mainAc=null,mainRe=0
/* ★ T1218gf 帳號紀錄比暱稱晚讀到時，舊稱呼會蓋回來 ⇒ 讀到主遊戲暱稱後一律以它為準，並補寫進帳號紀錄 */
function mainKeep(a){mainAc=a;let i=0;const go=()=>{if(account()!==a||!a.valid())return;try{if(localStorage.getItem(KEY)!==mainNm)localStorage.setItem(KEY,mainNm)}catch(_){}if(++i<6)setTimeout(go,1500)};go()}
function mainPull(){
 if(!pub())return
 const a=account();if(typeof a.mainWait!=='function')return
 a.mainWait().then(()=>{
  if(account()!==a||!a.valid())return
  const r=a.mainOwn();if(r&&r.st==='err'&&!mainRe&&a.mainRetry){mainRe=1;setTimeout(()=>{a.mainRetry();mainPull()},4000);return}
  const n=String(r&&r.name||'').replace(/^\d{4,5}\s*/,'').replace(/\s*[(（].*$/,'').replace(/\s*#\d+$/,'').trim()
  if(!ok(n))return
  mainNm=n;mainKeep(a)
  try{window.dispatchEvent(new Event('mzname'))}catch(_){}
 }).catch(()=>{})
}
function get(){var m=main();if(mainNm&&pub()&&account()===mainAc)return mainNm;if(m||account()&&!pub())return m;try{var v=localStorage.getItem(KEY)||'';return ok(v)?v:''}catch(e){return ''}}
function set(a,n){if(account()&&!pub()||ADJ.indexOf(a)<0||NOUN.indexOf(n)<0)return false;try{localStorage.setItem(KEY,a+n)}catch(e){}try{window.dispatchEvent(new Event('mzname'))}catch(e){}return true}
/* ★ 12-23 老師「iPad 進茶館第一次問暱稱，按確認無效」根因：從主遊戲登入進來改稱呼時，這裡呼叫主遊戲的 _mzSaveNickname，
   但主遊戲沒有這個函式 ⇒ 每次都失敗，只在上面換一行小字，看起來就像按了沒反應。
   主遊戲有提供就用它；沒有就照主遊戲自己改暱稱(_saveNickname)的同一條路：記在本機＋主遊戲畫面＋雲端 displayName。
   只收一般詞庫的字；限定稱號只有「本來就在用的那個字」可以保留。 */
async function saveMain(user,a,n){
 const host=user.host,nick=a+n
 if(typeof host._mzSaveNickname==='function')return host._mzSaveNickname(a,n,user.valid)
 const uid=host._fbUser?.uid,cur=split(user.name)
 if(!uid||!user.valid())return null
 if(ADJ.indexOf(a)<0&&!(cur&&ADJ_ALL[cur[0]]===a))return null
 if(NOUN.indexOf(n)<0&&!(cur&&NOUN_ALL[cur[1]]===n))return null
 const email=String(host._fbUser.email||'').toLowerCase()
 try{host.localStorage.setItem('lxps_nickname_'+uid,nick)}catch(_){}
 host._playerNickname=nick
 try{
  const shown=typeof host._formatPlayerDisplayName==='function'?host._formatPlayerDisplayName(nick,email):nick
  for(const id of ['google-name','adv-user-name']){const el=host.document.getElementById(id);if(el)el.textContent=shown}
 }catch(_){}
 let synced=false
 for(let i=0;i<2&&!synced&&user.valid();i++){
  if(i)await new Promise(resolve=>setTimeout(resolve,1500))
  try{if(typeof host._fbSave==='function')synced=!!await host._fbSave(uid,{displayName:nick,email})}catch(_){}
 }
 try{if(typeof host._loadRepHeroBar==='function')host._loadRepHeroBar()}catch(_){}
 return {name:nick,synced}
}
var css=0;
function ask(cb,o){o=o||{};
 if(!o.change&&!o._w&&pub()){const a=account();if(a.mainOwn&&a.mainWait&&a.mainOwn().st==='wait'){   /* 主遊戲暱稱還在讀：等讀完再決定要不要問 */
  a.mainWait().catch(()=>{}).then(()=>setTimeout(()=>{const g=get();if(g){if(cb)cb(g)}else ask(cb,Object.assign({_w:1},o))},0));return}}
 var old=document.getElementById('mzNm');if(old)old.remove();
 if(!css){css=1;var st=document.createElement('style');st.textContent='#mzNm{position:fixed;inset:0;z-index:99995;display:flex;align-items:flex-end;justify-content:center;background:rgba(8,10,24,.28);padding:0 8px 10px;box-sizing:border-box;font-family:inherit}'
 +'#mzNm .bx{width:min(680px,100%);background:#fffaf0;border:3px solid #c9a35a;border-radius:18px;box-shadow:0 8px 24px rgba(0,0,0,.4);padding:10px 14px;box-sizing:border-box;color:#3a2a10}'
 +'#mzNm .tk{display:flex;gap:10px;align-items:center}#mzNm .tk img{width:56px;height:56px;object-fit:contain;flex:none}#mzNm .tk p{margin:0;font-size:16px;line-height:1.45}#mzNm .tk b{color:#8a5a12}#mzNm .tk p.er{color:#b3261e;font-weight:800;background:#ffe9e4;border-radius:8px;padding:2px 8px;animation:mzNmEr .35s}@keyframes mzNmEr{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}#mzNm button{touch-action:manipulation;-webkit-tap-highlight-color:transparent}'
 +'#mzNm .rw{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:8px}#mzNm select{font:inherit;font-size:17px;min-height:44px;padding:0 8px;border-radius:10px;border:2px solid #c9a35a;background:#fff;color:#3a2a10;max-width:46%}'
 +'#mzNm .pv{font-size:19px;font-weight:900;color:#1f6a3a;min-width:9em;text-align:center}#mzNm button{font:inherit;font-size:16px;font-weight:800;min-height:44px;padding:0 16px;border-radius:12px;border:2px solid #c9a35a;background:#fff3cf;color:#5a3d10;cursor:pointer}#mzNm button.go{background:linear-gradient(#ffe27a,#ffc93c);border-color:#b8860b}'
 +'@media (max-height:480px){#mzNm{padding-bottom:4px}#mzNm .bx{padding:6px 10px}#mzNm .tk img{width:40px;height:40px}#mzNm .tk p{font-size:13.5px}#mzNm .rw{margin-top:5px;gap:6px}#mzNm select,#mzNm button{min-height:36px;font-size:14.5px}#mzNm .pv{font-size:16px;min-width:8em}}';document.head.appendChild(st)}
 const link=account(),user=session()
 if(link&&!user&&!pub())return
 const adj=ADJ.slice(),noun=NOUN.slice(),cur=split(get())||[Math.floor(Math.random()*adj.length),Math.floor(Math.random()*noun.length)]
 if(user){
  if(cur[0]>=ADJ.length){adj.push(ADJ_ALL[cur[0]]);cur[0]=adj.length-1}
  if(cur[1]>=NOUN.length){noun.push(NOUN_ALL[cur[1]]);cur[1]=noun.length-1}
 }else{
  if(cur[0]>=ADJ.length)cur[0]=0
  if(cur[1]>=NOUN.length)cur[1]=0
 }
 var d=document.createElement('div');d.id='mzNm';
 d.innerHTML='<div class="bx"><div class="tk"><img alt="" src="img/o_farmer.webp" onerror="this.remove()"><p><b>茶老伯</b>：'+(o.change?'想換個稱呼嗎？慢慢挑。':'歡迎光臨！年輕人，我該怎麼稱呼你呢？')+'</p></div>'
 +'<div class="rw"><select id="mzNmA" aria-label="形容詞">'+adj.map(function(a,i){return '<option value="'+i+'"'+(i===cur[0]?' selected':'')+'>'+a+'</option>'}).join('')+'</select><select id="mzNmN" aria-label="名詞">'+noun.map(function(a,i){return '<option value="'+i+'"'+(i===cur[1]?' selected':'')+'>'+a+'</option>'}).join('')+'</select></div>'
 +'<div class="rw"><span class="pv" id="mzNmP"></span><button type="button" id="mzNmR">🎲 隨機</button>'+(o.change?'<button type="button" id="mzNmX">取消</button>':'')+'<button type="button" class="go" id="mzNmOk">就叫這個</button></div></div>';
 document.body.appendChild(d);var A=d.querySelector('#mzNmA'),N=d.querySelector('#mzNmN'),P=d.querySelector('#mzNmP');
 const msg=d.querySelector('.tk p')
 /* 按了沒成功一定要看得出來：紅字＋晃一下(以前只換一行同色小字，容易以為按鈕壞了) */
 function warn(t){msg.textContent=t;msg.classList.remove('er');void msg.offsetWidth;msg.classList.add('er')}
 function note(t){msg.classList.remove('er');msg.textContent=t}
 /* 螢幕鍵盤或雙指放大讓看得到的範圍變小時，視窗跟著縮進看得到的範圍(按鈕不會跑到畫面外)；平常完全不動 */
 const vv=window.visualViewport
 function fitVV(){
  if(!d.isConnected){try{vv.removeEventListener('resize',fitVV);vv.removeEventListener('scroll',fitVV)}catch(_){}return}
  const cut=vv.height<innerHeight-2||vv.width<innerWidth-2||vv.offsetTop>1||vv.offsetLeft>1,st=d.style
  if(cut){st.inset='auto';st.left=vv.offsetLeft+'px';st.top=vv.offsetTop+'px';st.width=vv.width+'px';st.height=vv.height+'px'}
  else st.inset=st.left=st.top=st.width=st.height=''
 }
 if(vv&&vv.addEventListener){vv.addEventListener('resize',fitVV);vv.addEventListener('scroll',fitVV);fitVV()}
 if(user)msg.textContent='茶老伯：'+(user.name?'歡迎你，'+user.name+'！':'可以直接沿用主遊戲稱呼。')+'改名也會同步到主遊戲。'
 // 主遊戲預設稱呼可能含個資，保留原值但不傳給其他玩家。
 if(user?.keepOnly){
  for(const select of [A,N])select.add(new Option('沿用原稱呼','',true,true),0)
 }
 function pv(){
  if(user?.keepOnly&&(!A.value||!N.value)){P.textContent='沿用主遊戲稱呼';return}
  const nick=adj[+A.value]+noun[+N.value];P.textContent=user&&enc(nick)===enc(user.name)?user.name:nick
 }
 A.onchange=N.onchange=function(){
  if(user?.keepOnly){
   const other=this===A?N:A
   if(!this.value)other.value=''
   else if(!other.value)other.value='0'
  }
  pv()
 };pv();
 ['keydown','keyup','keypress','pointerdown','mousedown','touchstart','click','wheel'].forEach(function(t){d.addEventListener(t,function(e){e.stopPropagation()})});
 d.querySelector('#mzNmR').onclick=function(){A.value=Math.floor(Math.random()*ADJ.length);N.value=Math.floor(Math.random()*NOUN.length);pv()};
 var x=d.querySelector('#mzNmX');if(x)x.onclick=function(){d.remove();if(cb)cb('')};
 const confirm=d.querySelector('#mzNmOk')
 /* 平板手指點：瀏覽器沒送出 click(被別的觸控程式取消、手指稍微滑動)時，手指放開 0.18 秒後自己補一次。
    ★ 12-23 判斷改成「同一根手指在這顆鈕按下又放開、移動不超過 40px」；原本用畫面座標反查元素，視窗有放大(zoom)時 iPad 可能查不到這顆鈕。
    舊瀏覽器沒有 pointer 事件就用 touchend。click 與補點 0.35 秒內只算一次。 */
 let press=null,tapFallback,lastGo=0
 const tapSoon=()=>{clearTimeout(tapFallback);tapFallback=setTimeout(()=>{if(d.isConnected&&!confirm.disabled)confirm.click()},180)}
 confirm.style.touchAction='manipulation'
 confirm.onpointerdown=e=>{if(e.isPrimary&&e.button===0)press={id:e.pointerId,x:e.screenX,y:e.screenY}}
 confirm.onpointercancel=()=>{press=null}
 confirm.onpointerup=e=>{
  const p=press
  press=null
  if(p&&p.id===e.pointerId&&Math.hypot(e.screenX-p.x,e.screenY-p.y)<=40)tapSoon()
 }
 if(!window.PointerEvent)confirm.addEventListener('touchend',e=>{if(e.changedTouches&&e.changedTouches.length===1)tapSoon()},{passive:true})
 confirm.onclick=async function(){
  clearTimeout(tapFallback)
  if(confirm.disabled||!d.isConnected)return
  const now=Date.now()
  if(now-lastGo<350)return
  lastGo=now
  if(link!==account()||user&&!user.valid()){warn('登入已變更，請重新進入茶館。');return}
  if(user?.keepOnly&&!A.value&&!N.value)return finish(main()||ANON)
  const a=adj[+A.value],n=noun[+N.value]
  if(!a||!n){warn('請先從兩個選單各選一個詞，再按「就叫這個」。');return}
  let nm=a+n
  if(user){
   const current=main()
   if(nm===current||user.name&&enc(nm)===enc(user.name))return finish(current||ANON)
   else{
    const disable=flag=>d.querySelectorAll('button,select').forEach(el=>el.disabled=flag)
    disable(true);note('正在更新主遊戲暱稱…')
    let result,timer
    try{
     result=await Promise.race([saveMain(user,a,n),new Promise(resolve=>{
      timer=setTimeout(()=>resolve({timeout:true}),12000)
     })])
    }catch(_){}finally{clearTimeout(timer)}
    if(!d.isConnected)return
    disable(false)
    if(!user.valid()){warn('登入已變更，請重新進入茶館。');return}
    if(result?.timeout){
     if(user.host._playerNickname===nm)result={name:nm,synced:false}
     else{warn('同步等待過久，請再按一次「就叫這個」。');return}
    }
    if(result?.name!==nm){warn('這個稱呼沒有換成功，請再按一次；還是不行就重新進入茶館。');return}
    window.dispatchEvent(new Event('mzname'))
    if(!result.synced){
     note('已在本機改名，雲端尚未同步。請稍後再試。')
     confirm.textContent='知道了'
     confirm.onclick=()=>{if(user.valid())finish(nm)}
     d.querySelectorAll('select,#mzNmR').forEach(el=>el.disabled=true)
     if(x)x.hidden=true
     return
    }
   }
   greeted=true
  }else if(!set(a,n)){warn('這個稱呼存不起來，請重新進入茶館再試一次。');return}
  finish(nm)
 }
 function finish(nm){if(!d.isConnected)return;greeted=true;/* ★ T1218m 老師 12-18「一直被問玩家暱稱」：從主遊戲進來，打過招呼記在帳號迷宮存檔；借用帳號模式本來不用的 mzt_name 欄(舊版也認得，不會讀檔失敗)，下次不再跳 */try{if(account()&&!pub()&&!ok(localStorage.getItem(KEY)))localStorage.setItem(KEY,'#greeted')}catch(_){}d.remove();if(cb)cb(nm)}
}
function need(cb){var g=get();if(g){if(cb)cb(g);return}ask(cb)}
mainPull();try{if(parent!==window)parent.addEventListener('mz-account-ready',()=>{if(!mainNm)mainPull()})}catch(_){}
window.__mzName={ADJ:ADJ,NOUN:NOUN,get:get,set:set,ok:ok,enc:enc,dec:dec,ask:ask,need:need,linked:function(){var a=account();try{if(a&&parent.__mzPubAcct)return false}catch(_){}return !!a},   /* ★ T1218dw 公開版自己登入的帳號紀錄不算「主遊戲連結」(登入／登出鈕要照常顯示) */welcome:function(){if(!session()||greeted)return false;try{var v=localStorage.getItem(KEY);if(v==='#greeted'||ok(v))return false}catch(_){}return true},fixed:function(){return pub()?!!mainNm:account()?!session():!!main()},code:function(){return enc(get())},setFull:function(s){var p=split(s);return !!p&&set(ADJ[p[0]],NOUN[p[1]])},ANON:ANON};
})();
