// 只保存控制選單的值。隊伍、倉庫、貨幣和副本進度走各自原有的流程。
;(function(){
 const defaults={knowledge:true,kbN:3,difficulty:1,sAuto:1,sFollow:true,sSkill:true,sIntro:true,sTalk:true,sAssist:false,sAmb:true,sTele:true,
  snd:true,sMsg:false,sDmg:true,sHeal:true,voiceOff:false,fxOff:false,autoFs:true,bgmVol:100,sfxVol:100,
  lite:'auto',view:'',phrases:Array(12).fill(0)}
 const details='blur fade loot grass wind particles water preview danger colors impact slow ping rescue status report steps allyTalk autoAtk'.split(' ')
 for(const k of details)defaults[k]=true
 function clean(o){
  const data={}
  for(const k of Object.keys(defaults)){
   const v=o?.[k]
   if(typeof defaults[k]==='boolean'&&typeof v==='boolean'||
     k==='sAuto'&&[0,1,2].includes(v)||
     (k==='difficulty'||k==='kbN')&&[1,2,3].includes(v)||
     (k==='bgmVol'||k==='sfxVol')&&Number.isInteger(v)&&v>=0&&v<=100||
     k==='lite'&&['auto','on','off'].includes(v)||
     k==='view'&&['2D','3D'].includes(v))data[k]=v
   if(k==='phrases'&&Array.isArray(v)&&v.length===12&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=3))data[k]=v.slice()
  }
  return data
 }
 const account=window.MZTrialAccount||(parent!==window&&parent.MZTrialAccount)
 function storage(){try{return parent.MZPrefs?parent.localStorage:localStorage}catch{return localStorage}}
 function read(k){try{return storage().getItem(k)}catch{return null}}
 function guest(){
  let o={}
  try{o=JSON.parse(read('mzT_mzrg')||'{}')||{}}catch{}
  const old={...o,...o.detail,autoFs:read('mzT_autofs')!=='0',view:read('mzT_mz_view_choice_1'),lite:read('lxps_lite_pref'),
   sSkill:o.skn,sFollow:o.folAuto,sAuto:o.auto,sAssist:o.assist,sTalk:o.sSay}
  for(const k in defaults)if(typeof defaults[k]==='boolean'&&[0,1].includes(old[k]))old[k]=!!old[k]
  return clean(old)
 }
 let values,apply
 const key='mzPrefs_v1_guest'
 function refresh(){
  let saved={}
  try{saved=clean(JSON.parse((account?account.get('mzPrefs'):read(key))||'{}'))}catch{}
  values={...defaults,...(account?{}:guest()),...saved}
  apply?.(values)
  window.dispatchEvent(new Event('mz-pref-refresh'))
 }
 function set(k,v){
  const patch=clean({[k]:v})
  if(!Object.hasOwn(patch,k)||account&&!account.valid())return false
  const next={...values,...patch},raw=JSON.stringify(clean(next))
  try{
   if(account)account.set('mzPrefs',raw)
   else storage().setItem(key,raw)
  }catch{return false}
  values=next;return true
 }
 window.MZPrefs={set,get:k=>values[k],refresh,
  note:()=>account?'設定隨迷宮帳號進度同步':'公開試玩設定只存在這台裝置',
  bind(fn){apply=fn;apply(values)},guest:()=>!account}
 window.addEventListener('mz-account-ready',refresh)
 refresh()
})()
