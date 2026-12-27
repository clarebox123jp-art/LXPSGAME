/* 七世界場景互動。只跟遊戲更新時鐘走，存檔保留寒度與下一次天候，足跡不入檔。 */
window.RealmWeather=(()=>{
 const hazards={
  desert:['飛沙','按住防禦，擋住飛沙'],
  jungle:['毒霧','走出毒霧，避免持續中毒'],
  cave:['落石','離開落石圈或舉盾'],
  volcano:['火泉','走出火泉或跳起閃避'],
  ocean:['渦流','避開漩渦或騰空'],
  castle:['咒印','離開咒印或舉盾保住能量'],
  glacier:['寒霜','使用火屬性技能消寒']
 }
 let session=null,view=null
 function current(s){
  if(!s||s.tut||s.dead||s.ended||s.won||!hazards[s.tree]||window.__dk8In?.()){session=null;view=null;return null}
  if(session!==s||view.key!==s.tree){
   session=s
   view={key:s.tree,tracks:[],slow:0,blind:0,freeze:0,status:'',hint:'',now:0}
   if(s.climate?.key!==s.tree)s.climate={key:s.tree,meter:0,warm:0,wait:12,warn:0,active:0,zone:null}
   Object.assign(view,s.climate)
  }
  return s.climate
 }
 function mark(h,k,t){
  if(!h.st[k]||h.st[k].t<=0)h.st[k]={realm:true,t,max:t}
 }
 function chip(h,p){
  const hp=h.hp
  if(hp>1)h.hp=Math.max(1,hp-Math.max(1,Math.round(h.mh*p)))
 }
 function cold(s,h,w,dt,immune){
  w.warm=Math.max(0,w.warm-dt)
  if(h.st.freeze?.realm){
   w.meter=100
   w.tick-=dt
   if(w.tick<=0){if(!immune)chip(h,.035);w.tick+=.5}
   return
  }
  if(w.meter>=100){w.meter=0;w.warm=4}
  if(w.warm||immune)return
  w.meter=Math.min(100,w.meter+dt*3.4)
  if(w.meter>=100){
   if(h.st.freeze){w.meter=99;return}
   mark(h,'freeze',3)
   w.tick=.48
   s.guard=0;s.chant=null;s.chg=null
  }
 }
 function step(s,h,dt,immune=false){
  const w=current(s)
  if(!w||!h?.alive||dt<=0)return
  view.now+=dt
  view.status=view.hint=''
  const key=w.key
  if(key==='glacier'){
   cold(s,h,w,dt,immune)
   view.freeze=h.st.freeze?.realm?h.st.freeze.t:0
   view.slow=w.meter>0?w.meter*.004:0
   view.status=view.freeze?'凍結':w.warm?'暖身':'積寒'
   view.hint=view.freeze?'連點攻擊，掙脫冰封':w.warm?'寒氣已消':hazards[key][1]
  }else{
   if(key==='desert'){
    const a=view.tracks
    for(const p of a)p.t-=dt
    while(a.length&&a[0].t<=0)a.shift()
    /* ★ 12-20 老師「所有沙地都要有小人走路的小腳印，隨時間依序慢慢淡去」：全隊每個角色各自留腳印(自己操作的＋隊友)，留 7 秒、後 5 秒慢慢變淡 */
    const who=[{id:'me',x:s.x,y:s.y,mv:s.moving,air:s.air||s.fly,face:s.face}].concat(window.RealmFeetList?window.RealmFeetList():[])
    const LAST=view.lastFoot||(view.lastFoot={})
    for(const q of who){
     if(q.air||!q.mv)continue
     const l=LAST[q.id]
     if(l&&Math.hypot(q.x-l.x,q.y-l.y)<=26)continue
     if(window.RealmSandAt&&!window.RealmSandAt(q.x,q.y)){LAST[q.id]={x:q.x,y:q.y};continue}
     const f={x:q.x,y:q.y,t:7,face:q.face||1,id:q.id};a.push(f);LAST[q.id]=f
    }
    if(a.length>160)a.splice(0,a.length-160)
   }
   if(w.warn>0){
    w.warn=Math.max(0,w.warn-dt)
    if(!w.warn){w.active=3;w.once=false;w.tick=0}
   }else if(w.active>0){
    w.active=Math.max(0,w.active-dt)
    if(!w.active){w.zone=null;w.wait=key==='desert'?23:16}
   }else if((w.wait-=dt)<=0){
    w.warn=2.6
    if(key!=='desert')w.zone={x:s.x,y:s.y,r:key==='cave'?86:106}
   }
   const inZone=!w.zone||Math.hypot(s.x-w.zone.x,s.y-w.zone.y)<=w.zone.r
   if(w.active&&!w.once&&inZone&&!immune){
    const air=s.fly>0||s.air>0
    switch(key){
     case 'desert':
      if(!s.guard)mark(h,'blind',3)
      break
     case 'jungle':
      w.tick-=dt
      if(w.tick<=0){chip(h,.03);w.tick+=.75}
      break
     case 'cave':
      if(!s.guard){mark(h,'stun',.85);chip(h,.04)}
      break
     case 'volcano':
      if(!air)chip(h,.1)
      break
     case 'ocean':
      if(!air)mark(h,'slow',2.5)
      break
     case 'castle':
      if(!s.guard)s.en=Math.max(0,s.en-2)
      break
    }
    if(key!=='jungle')w.once=true
   }
   view.blind=h.st.blind?.realm?h.st.blind.t:0
   view.slow=h.st.slow?.realm?h.st.slow.t:0
   view.status=view.blind?'失明':view.slow?'緩速':h.st.stun?.realm?'暈眩':w.warn||w.active?hazards[key][0]:''
   view.hint=w.warn||w.active&&!w.once?hazards[key][1]:''
  }
  Object.assign(view,w)
 }
 function warm(s){
  if(s?.tree!=='glacier'||!current(s))return
  const w=s.climate
  w.meter=0;w.warm=6
  for(const h of s.team)if(h.st.freeze?.realm)delete h.st.freeze
  Object.assign(view,{meter:0,slow:0,freeze:0,status:'暖身',hint:'寒氣已消'})
 }
 function tap(s,h){
  const f=h.st.freeze
  if(s.tree!=='glacier'||!f?.realm)return false
  f.t=Math.max(0,f.t-.45)
  if(f.t<=0)delete h.st.freeze
  return true
 }
 function speed(s){return s?.tree==='glacier'?1-.004*(s.climate?.meter||0):1}
 return {step,tap,warm,speed,state:()=>view}
})()
