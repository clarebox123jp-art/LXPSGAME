// 主遊戲內的試玩進度獨立存放。公開入口不建立雲端連線，也不匯入裝置共用進度。
;(function(){
 if(parent===window||new URLSearchParams(location.search).get('from')!=='main')return
 const host=parent,uid=host._gUserId,F=host._fbFns,db=host._fbDb
 const names=new Set(('mzrg mzQuestionOrder mzt_wh mzt_save mzlv_guest mzsave_guest mzlog_guest mzrg_week mzrg_daily mzrg_dream mzrg_story mzrg_gd mzrg_growSeen mzrg_tut mzrg_seeds2 mzrg_tree mz-review-book mzPrefs mp_nick mzt_name mzt_acc mzrg_bossDex mz_pid mz_pidk mzt_sigseen mz_mpLastHero mzDefTeam2').split(' '))   // ★ 12-20 存檔稽核：看過的核心玩法介紹、連線上次用的英雄、預設隊伍旗標也跟帳號走
 const prefix='mazeTrial.v1.'+encodeURIComponent(uid)+'.'
 const key=prefix+(crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16)).join('-'))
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
  return !!uid&&host._gUserId===uid&&host._fbAuth?.currentUser?.uid===uid&&host._memoryOwnerUid===uid&&host._dataReadyForUid===uid&&host._progressLoaded===true&&
   !host._lxpsAcctSwitchBlock&&!host._kickedFromSession&&!host._authoritativeReloadTriggered&&!host._lxpsStaleBlocked&&!host._lxpsTabYielded
 }
 function valid(){return active&&!blocked&&same()}
 function requireOwner(){if(!same())throw Error('owner')}
 function quit(){host._mzClose?.()}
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
  gate('另一台裝置有更新的迷宮進度。這份進度已另留在本機，沒有覆寫雲端。請回主遊戲後重新進入。',[['回主遊戲',quit]])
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
  gate('正在讀取帳號的迷宮進度…',[['回主遊戲',quit]])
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
    gate('這台裝置有未同步的不同版本。已保留本機副本，不會自動覆寫雲端。',[['使用雲端版本',enter],['回主遊戲',quit]])
    return
   }
   enter()
  }catch{
   gate('無法確認帳號或讀取迷宮雲端存檔。為保護進度，沒有改用訪客存檔。',[['重新讀取',open],['回主遊戲',quit]])
  }
 }
 window.MZTrialAccount={valid,has:k=>names.has(k),get:k=>valid()&&names.has(k)?state[k]??null:null,set:change,flush,finish}
 badge.onclick=()=>flush()
 addEventListener('online',flush)
 addEventListener('pagehide',flush)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
 addEventListener('beforeunload',()=>{if(dirty)flush()})   /* 本機已有副本，關頁不再跳確認框 */
 setInterval(()=>{if(active&&!blocked&&!same()){
  blocked=true
  document.getElementById('frame')?.remove()
  gate('登入帳號已變更，請回主遊戲重新進入。',[['回主遊戲',quit]])
 }},500)
 open()
})()
