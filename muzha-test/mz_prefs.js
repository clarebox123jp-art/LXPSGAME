// 只保存控制選單的值。隊伍、倉庫、貨幣和副本進度走各自原有的流程。
;(function(){
 const defaults={knowledge:true,kStar:true,kOrb:true,kbN:3,difficulty:1,sAuto:2,autoV:2,sFollow:true,sSkill:true,sIntro:true,sTalk:true,sAssist:false,sAmb:true,sTele:true,
  chKeep:false,   /* ★ 使用者 12-30：詠唱唸滿後等放開才施展，預設關 */
  snd:true,sMsg:false,sDmg:true,sHeal:true,voiceOff:false,fxOff:false,fxEasy:false,autoFs:true,bgmVol:100,sfxVol:100,
  lite:'auto',view:'',phrases:Array(12).fill(0),keymap:{},padmap:{}}
 const details='blur fade loot grass wind particles water preview danger colors impact slow ping rescue status report steps allyTalk autoAtk autoAim fxMate'.split(' ')
 for(const k of details)defaults[k]=true
 function clean(o){
  /* ★ 12-20 老師「確認 AI 代理隊友的預設是自動放技能和爆發」：預設改成 2(自動放技能＋爆發)；舊紀錄還是舊預設 1 的，一次性改成 2(autoV 標記，之後玩家自己改的照存) */
  if(o&&o.autoV!==2){o={...o};if(o.sAuto===1||o.sAuto==null)o.sAuto=2}
  const data={autoV:2}
  for(const k of Object.keys(defaults)){
   const v=o?.[k]
   if(typeof defaults[k]==='boolean'&&typeof v==='boolean'||
     k==='sAuto'&&[0,1,2].includes(v)||
     (k==='difficulty'||k==='kbN')&&[1,2,3].includes(v)||
     (k==='bgmVol'||k==='sfxVol')&&Number.isInteger(v)&&v>=0&&v<=100||
     k==='lite'&&['auto','on','off'].includes(v)||
     k==='view'&&['2D','3D'].includes(v))data[k]=v
   /* ★ 12-19 老師「讓玩家可以自訂操控快捷鍵並儲存」：keymap＝{動作代號:按鍵代碼}，只存跟預設不同的；只收英數代號和合法按鍵名 */
   if(k==='keymap'&&v&&typeof v==='object'&&!Array.isArray(v)){const m={};for(const [a,c] of Object.entries(v))if(/^[a-zA-Z0-9]{1,12}$/.test(a)&&typeof c==='string'&&/^(Key[A-Z]|Digit\d|Numpad\d|Arrow(Up|Down|Left|Right)|Space|Tab|Enter|Backspace|CapsLock|(Shift|Control|Alt)(Left|Right)|Comma|Period|Slash|Semicolon|Quote|Bracket(Left|Right)|Backslash|Minus|Equal|Backquote|F([1-9]|1[0-2]))$/.test(c))m[a]=c;data[k]=m}
   /* ★ 12-19 老師「讓搖桿修改自訂快捷鍵時可以是組合鍵」：padmap＝{動作代號:'按鈕號' 或 '先按住的鈕+再按的鈕'}，'' ＝不指定 */
   if(k==='padmap'&&v&&typeof v==='object'&&!Array.isArray(v)){const m={};for(const [a,c] of Object.entries(v))if(/^[a-zA-Z0-9]{1,12}$/.test(a)&&typeof c==='string'&&/^(|\d{1,2}(\+\d{1,2})?)$/.test(c))m[a]=c;data[k]=m}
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
