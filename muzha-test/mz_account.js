// 主遊戲內的試玩進度獨立存放(帳號雲端 players/{uid}/saves/muzhaTrial)。
// ★ T1218dw 老師 12-22「主遊戲登入A帳號玩了迷宮的記錄，到開放測試版登入A帳號卻沒有變成這個紀錄(還是裝置端的B紀錄)」→ 老師選「改用帳號紀錄」：
//   公開試玩版在茶館按「登入」後，同一份帳號雲端紀錄(和從主遊戲進來的同一份)；沒登入照舊用這台裝置的紀錄。
//   ・裝置紀錄(mzT_ 開頭)完全不動、不上傳：登入時改讀帳號那份，登出後回到裝置那份(共用平板不會混到別人)。
//   ・登入／登出都會整頁重新載入來切換(切換前先把帳號進度同步完)。
;(function(){
 const fromMain=parent!==window&&new URLSearchParams(location.search).get('from')==='main'
 const pub=!fromMain&&parent===window
 if(!fromMain&&!pub)return
 const host=fromMain?parent:null
 let uid=fromMain?host._gUserId:'',F=fromMain?host._fbFns:null,db=fromMain?host._fbDb:null,net=null
 const QL=fromMain?'回主遊戲':'重新整理'
 const names=new Set(('mzrg mzQuestionOrder mzt_wh mzt_save mzlv_guest mzsave_guest mzlog_guest mzrg_week mzrg_daily mzrg_dream mzrg_story mzrg_gd mzrg_growSeen mzrg_tut mzrg_seeds2 mzrg_tree mz-review-book mzPrefs mp_nick mzt_name mzt_acc mzrg_bossDex mz_pid mz_pidk mzt_sigseen mz_mpLastHero mzDefTeam2').split(' '))   // ★ 12-20 存檔稽核：看過的核心玩法介紹、連線上次用的英雄、預設隊伍旗標也跟帳號走
 if(pub)names.delete('mzt_acc')   /* 公開版「登入過」記號留在裝置，下次開才知道要不要載入登入程式 */
 let prefix='',key=''
 function setUid(u){uid=u;prefix='mazeTrial.v1.'+encodeURIComponent(uid)+'.';key=prefix+(crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16)).join('-'))}
 if(fromMain)setUid(uid)
 let ref,active=false,rev=0,state={},dirty=false,timer,writing,blocked=false,issue='',lastRemote=null
 const mask=document.createElement('dialog'),msg=document.createElement('p'),tools=document.createElement('div')
 mask.id='mzAccountGate'
 mask.style.cssText='max-width:min(85vw,620px);color:white;background:#122942;border:3px solid #ffdb7a;border-radius:18px;padding:1.1em;font:bold clamp(16px,2vw,30px)/1.5 system-ui;text-align:center'
 mask.append(msg,tools);mask.oncancel=e=>e.preventDefault();document.body.append(mask)
 const badge=document.createElement('button')
 badge.style.cssText='position:fixed;top:6px;left:50%;transform:translateX(-50%);z-index:999999;background:#153541;color:#fff6bd;border:1px solid #fbd573;border-radius:999px;padding:5px 12px;font:bold 16px system-ui'
 badge.hidden=true;document.body.append(badge)
 function gate(text,choices=[]){
  msg.textContent=text;tools.replaceChildren()
  for(const [label,fn] of choices){const b=document.createElement('button');b.textContent=label;b.style.cssText='margin:5px;padding:.45em .8em;border-radius:12px;font:inherit;background:#ffdc75;color:#392400';b.onclick=fn;tools.append(b)}
  if(!mask.open)mask.showModal()
 }
 function same(){
  if(pub){const u=net&&net.user();return !!uid&&!!u&&!u.anon&&u.uid===uid}
  return !!uid&&host._gUserId===uid&&host._fbAuth?.currentUser?.uid===uid&&host._memoryOwnerUid===uid&&host._dataReadyForUid===uid&&host._progressLoaded===true&&
   !host._lxpsAcctSwitchBlock&&!host._kickedFromSession&&!host._authoritativeReloadTriggered&&!host._lxpsStaleBlocked&&!host._lxpsTabYielded
 }
 function valid(){return active&&!blocked&&same()}
 function requireOwner(){if(!same())throw Error('owner')}
 function quit(){if(fromMain)host._mzClose?.();else location.reload()}
 // ★ T1218r 老師 12-18「Firebase 每天讀寫 2 萬筆內」：進度改成最多每 60 秒同步一次（原本約 1 秒），
 //   離開迷宮、切到別的畫面、關頁、恢復連線時立刻同步；未同步的部分一直留在本機，下次進來自動補上。
 //   四人連線走即時資料庫(mp_core.js)，不受影響。
 const SYNC_MS=60000
 function report(){
  badge.hidden=!issue
  badge.textContent=issue||'☁ 正在同步迷宮進度'
 }
 function check(data){
  if(!data||data.ownerUid!==uid||data.version!==1||!Number.isSafeInteger(data.rev)||data.rev<0||typeof data.payload!=='string')throw Error('invalid')
  const v=JSON.parse(data.payload)
  if(!v||Array.isArray(v)||typeof v!=='object')throw Error('invalid')
  for(const k of Object.keys(v)){
   if(!names.has(k)||typeof v[k]!=='string')throw Error('invalid')
   if(['mzPrefs','mzrg','mzt_wh','mzt_save','mzlv_guest','mzsave_guest','mzrg_week','mzrg_daily'].includes(k)){
    const x=JSON.parse(v[k]);if(!x||typeof x!=='object'||Array.isArray(x))throw Error('invalid')
   }
  }
  return v
 }
 function envelope(){return {ownerUid:uid,version:1,rev,payload:JSON.stringify(state)}}
 function remember(){
  try{localStorage.setItem(key,JSON.stringify(envelope()));return true}
  catch{issue='本機空間不足，請等待雲端同步';report();return false}
 }
 function change(k,v){
  if(!names.has(k)||!valid())throw Error('owner')
  if((state[k]??null)===v)return
  if(v===null)delete state[k];else state[k]=String(v)
  dirty=true;remember();report()
  if(!timer)timer=setTimeout(flush,SYNC_MS)
 }
 function conflict(){
  blocked=true
  gate('另一台裝置有更新的迷宮進度。這份進度已另留在本機，沒有覆寫雲端。請'+QL+'後重新進入。',[[QL,quit]])
 }
 async function flush(){
  clearTimeout(timer);timer=null
  if(writing)return writing
  if(!valid()||!dirty)return valid()
  writing=(async()=>{
   try{
    while(dirty&&valid()){
     const d=envelope();check(d)
     if(new TextEncoder().encode(d.payload).length>960000)throw Error('size')
     const next=await F.runTransaction(db,async tx=>{
      requireOwner()
      const snap=await tx.get(ref)
      requireOwner()
      const old=snap.exists()?snap.data():null
      if(old)check(old)
      if((old?.rev||0)!==d.rev){
       if(old?.payload===d.payload)return old.rev
       throw Error('conflict')
      }
      tx.set(ref,{...d,rev:d.rev+1})
      return d.rev+1
     })
     requireOwner();rev=next;dirty=JSON.stringify(state)!==d.payload
     if(dirty)remember();else localStorage.removeItem(key)
     issue='';report()
    }
    return valid()&&!dirty
   }catch(e){
    if(e.message==='conflict')conflict()
    issue=e.message==='size'?'迷宮存檔過大，尚未同步':'尚未同步，點此重試'
    report();return false
   }
  })()
  try{return await writing}finally{writing=null}
 }
 async function finish(fn){
  if(!dirty||await flush()){if(valid()&&!dirty)fn();return}
  if(!blocked)gate('迷宮進度還沒同步完成，請先不要換裝置。',[['重試',()=>{mask.close();finish(fn)}],['留在這裡',()=>mask.close()]])
 }
 function enter(){
  active=true;blocked=false;mask.close()
  window.dispatchEvent(new Event('mz-account-ready'))
  if(dirty)flush()
 }
 async function open(){
  gate('正在讀取帳號的迷宮進度…',[[QL,quit]])
  try{
   requireOwner()
   // 若瀏覽器停用本機暫存，不能退回原本的公開試玩存檔。
   localStorage.setItem(key+'.probe','1')
   localStorage.removeItem(key+'.probe')
   ref=F.doc(db,'players',uid,'saves','muzhaTrial')
   const snap=await F.getDocFromServer(ref)
   requireOwner()
   lastRemote=snap.exists()?snap.data():null
   state=lastRemote?check(lastRemote):{}
   rev=lastRemote?.rev||0
   const waiting=[]
   for(const k of Object.keys(localStorage).filter(k=>k.startsWith(prefix))){
    const d=JSON.parse(localStorage.getItem(k));check(d)
    if(d.payload===lastRemote?.payload){localStorage.removeItem(k);continue}
    waiting.push({k,d})
   }
   if(waiting.length===1&&waiting[0].d.rev===rev){
    const {k,d}=waiting[0];state=check(d);dirty=true
    if(!remember())throw Error('local')
    if(k!==key)localStorage.removeItem(k)
   }else if(waiting.length){
    gate('這台裝置有未同步的不同版本。已保留本機副本，不會自動覆寫雲端。',[['使用雲端版本',enter],[QL,quit]])
    return
   }
   enter()
  }catch{
   gate('無法確認帳號或讀取迷宮雲端存檔。為保護進度，沒有改用訪客存檔。',[['重新讀取',open],[QL,quit]].concat(pub?[['登出、改用這台裝置的紀錄',pubOut]]:[]))
  }
 }
 // ★ 12-23 存檔防護：進度讀好之後帳號一瞬間對不上時，以前「讀取」會回空的(null)，遊戲可能把空倉庫當真、等帳號恢復後寫回雲端。
 //   改成：一發現帳號對不上就整個鎖住(之後不讀也不寫，要重新整理)，讀取直接丟出錯誤、絕不回空的。
 //   只是「另一台有更新」被擋住時(帳號沒變)，讀取照樣回這次已經讀進來的內容，不回空的。
 function lose(){
  if(blocked)return
  blocked=true
  document.getElementById('frame')?.remove()
  gate(fromMain?'登入帳號已變更，請回主遊戲重新進入。':'登入帳號已變更，請重新整理。',[[QL,quit]])
 }
 function read(k){
  if(!names.has(k))return null
  if(!active)return null   /* 還沒讀好：遊戲還沒開始(首頁會等)，寫入一律被擋 */
  if(!same()){lose();throw Error('owner')}
  return state[k]??null
 }
 /* ★ 12-23 老師「帳號在主遊戲有資料的，不管從哪裡進來都只能選已擁有的」(免費招募券)：
    公開版登入後，唯讀讀一次這個帳號的主遊戲主檔 players/{uid}(規則本來就允許本人讀)，拿主遊戲已擁有的英雄名單(unlockedHeroes)。
    st：wait 還在讀／ok 讀到了(has＝主遊戲有英雄資料、list＝名單)／err 讀不到(離線、逾時…)。讀不到時用這台裝置上次讀到的(只存名單，鍵 mzMainOwn.帳號)；
    連上次的都沒有就是 err——不可以當成「沒有主遊戲資料」。只讀不寫，不動主遊戲存檔。從主遊戲進來的不走這裡(直接問主遊戲)。 */
 let mainSt={st:'wait'},mainBusy=null
 function mainOwn(){return mainSt.st==='ok'?{st:'ok',has:mainSt.has,list:mainSt.list.slice(),cached:!!mainSt.cached,name:mainSt.name||''}:{st:mainSt.st}}
 function mainFetch(){
  if(!pub||!F||!db||!uid)return Promise.resolve(mainOwn())
  if(mainBusy)return mainBusy
  const who=uid,ck='mzMainOwn.'+encodeURIComponent(who)
  if(mainSt.st!=='ok')mainSt={st:'wait'}
  mainBusy=(async()=>{
   try{
    const snap=await Promise.race([F.getDocFromServer(F.doc(db,'players',who)),new Promise((_,j)=>setTimeout(()=>j(Error('timeout')),12000))])
    if(who!==uid)return mainOwn()
    const d=snap.exists()?snap.data():null
    let list=[]
    if(d){if(Array.isArray(d.unlockedHeroes))list=d.unlockedHeroes;else if(typeof d.unlockedHeroes_s==='string'){try{const x=JSON.parse(d.unlockedHeroes_s);if(Array.isArray(x))list=x}catch(_){}}}
    list=list.filter(n=>typeof n==='string'&&n).slice(0,2000)
    /* ★ 老師 12-25「登入帳號的暱稱沒有繼承主遊戲」：同一份主檔順便讀 displayName(只讀；是不是詞庫裡的稱呼由 mz_name.js 判斷，不是就不用、不顯示) */
    /* ★ T1218gf 老師 12-28「直接點開放測試版，茶館的暱稱沒有同步主遊戲」：主遊戲顯示的是「這台裝置上取的暱稱」優先、雲端名字其次，這裡照同樣順序 */
    let name='';try{name=localStorage.getItem('lxps_nickname_'+who)||''}catch(_){}
    if(!name&&d&&typeof d.displayName==='string')name=d.displayName
    name=String(name).slice(0,60)
    mainSt={st:'ok',has:list.length>0,list,name}
    try{localStorage.setItem(ck,JSON.stringify({t:Date.now(),has:mainSt.has,list,name}))}catch(_){}
   }catch(e){
    if(who!==uid)return mainOwn()
    let c=null;try{c=JSON.parse(localStorage.getItem(ck)||'null')}catch(_){}
    if(c&&Array.isArray(c.list))mainSt={st:'ok',has:!!c.has,list:c.list.filter(n=>typeof n==='string'),name:typeof c.name==='string'?c.name:'',cached:true}
    else if(mainSt.st!=='ok')mainSt={st:'err'}
   }
   return mainOwn()
  })()
  mainBusy.finally(()=>{mainBusy=null})
  return mainBusy
 }
 const api={valid,has:k=>names.has(k),get:read,set:change,flush,finish,mainOwn,mainRetry:mainFetch,mainWait:()=>mainBusy||Promise.resolve(mainOwn())}
 if(fromMain)window.MZTrialAccount=api
 badge.onclick=()=>flush()
 addEventListener('online',flush)
 addEventListener('pagehide',flush)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
 addEventListener('beforeunload',()=>{if(dirty)flush()})   /* 本機已有副本，關頁不再跳確認框 */
 setInterval(()=>{if(active&&!blocked&&!same())lose()},500)
 /* 公開版：登入／登出後整頁重新載入切換紀錄(茶館呼叫) */
 async function pubOut(){try{mask.close()}catch(_){}try{await net.signOut()}catch(_){}location.reload()}
 if(pub){
  window.__mzPubAcct={
   /* 登入成功：重新載入，改用帳號紀錄 */
   loggedIn(){location.reload()},
   /* 登出前：帳號進度先同步完(同步不了也沒關係，本機副本下次登入會補上) */
   async beforeOut(){if(active&&dirty){try{await Promise.race([flush(),new Promise(r=>setTimeout(r,8000))])}catch(_){}}},
   loggedOut(){location.reload()}
  }
  let flag=false;try{flag=localStorage.getItem('mzT_mzt_acc')==='1'}catch(_){}
  if(!flag)return   /* 沒登入過：裝置紀錄(跟以前一樣) */
  window.__mzAcctPending=true
  const device=()=>{window.__mzAcctPending=false;window.dispatchEvent(new Event('mz-account-ready'))}
  const s=document.createElement('script');s.src='mp_core.js?v=T1218ef';
  s.onerror=device
  s.onload=async()=>{
   try{
    net=window.MZNet
    if(!net||net.mode!=='live'&&!window.__mzAcctDevOK)return device()
    await Promise.race([net.ready(),new Promise((_,j)=>setTimeout(()=>j(Error('timeout')),12000))])
    const u=net.user()
    if(!u||u.anon)return device()
    const fs=await net.firestore()
    F=fs.F;db=fs.db;setUid(u.uid)
    mainFetch()
    window.MZTrialAccount=api
    window.__mzAcctPending=false
    open()
   }catch(e){
    /* 登入過但現在讀不到登入狀態(沒網路等)：不能偷偷改用裝置紀錄(怕寫錯份)，請玩家選 */
    gate('目前無法確認登入狀態，帳號的迷宮紀錄讀不到。',[['重新整理',()=>location.reload()],['登出、改用這台裝置的紀錄',async()=>{try{localStorage.removeItem('mzT_mzt_acc')}catch(_){}if(net)return pubOut();location.reload()}]])
   }
  }
  document.head.appendChild(s)
  return
 }
 open()
})()
