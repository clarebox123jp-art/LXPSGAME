(() => {
const courses=window.MZPracticeCourses;
function plan(id){
 return Object.hasOwn(courses,id)?courses[id].steps:[]
}
function promptFor(s,touch){
 const key={atk:'點攻擊或按 J',heavy:'按住攻擊或 J',s1:'按 E',s2:'按 R',bu:'按 Q'}
 const tap={atk:'點攻擊',heavy:'按住攻擊',s1:'點「技能一」鈕',s2:'點「技能二」鈕',bu:'點「爆發」鈕'}
 const verb=(touch?tap:key)[s.action]
 return (verb?verb+'，':'')+s.hint
}
function skillHint(id,s,tp){
 let d='';try{if(['s1','s2','bu'].includes(s.action)&&s.skill===s.action)d=(HD[id]&&HD[id][s.skill]&&HD[id][s.skill].d)||''}catch(e){}
 if(!d)return tp&&s.touch||s.hint
 return (tp?{s1:'點「技能一」鈕，',s2:'點「技能二」鈕，',bu:'點「爆發」鈕，'}:{s1:'按 E，',s2:'按 R，',bu:'按 Q，'})[s.action]+String(d).replace(/[。.]$/,'')+'。'
}
function button(id){
 return plan(id).length?'<button type="button" data-practice="'+id+'" style="display:block;margin:.5em auto;width:min(95%,16em);padding:.35em .6em;border:3px solid #ae6817;border-radius:1em;background:linear-gradient(#fff5b6,#ffbf37);box-shadow:0 4px #98510d;color:#492803;font-size:clamp(17px,1.45vw,26px);font-weight:900">▶ 試玩訓練</button>':''
}
/* ★ T1218fb 接了搖桿：提示裡的鍵盤／點畫面說法換成目前手把的按鈕(含玩家自訂) */
function pad(){try{return window.MZPracticePad?.()||null}catch(e){return null}}
function padText(t,P){
 const b=id=>'【'+P.k(id)+'】'
 return String(t||'')
  .replace(/按住攻擊或 J/g,()=>'按住'+b('atk')).replace(/點攻擊或按 J/g,()=>'按'+b('atk'))
  .replace(/按住防禦或 L/g,()=>'按住'+b('guard')).replace(/點翻滾或按 Shift/g,()=>'按'+b('roll')).replace(/點跳或按空白鍵/g,()=>'按'+b('jump'))
  .replace(/按 E(?![A-Za-z])/g,()=>'按'+b('s1')).replace(/按 R(?![A-Za-z])/g,()=>'按'+b('s2')).replace(/按 Q(?![A-Za-z])/g,()=>'按'+b('bu'))
}
function mount(parent,id,{prepare,leave}){
 const steps=plan(id);if(!steps.length)throw Error('Unlisted hero')
 const panel=document.createElement('aside')
 panel.id='mzTrainTasks'
 panel.innerHTML='<style>.altar-training :is(#topR,#pauseB,#svB,#endB,#evtTag,#helpB,#ustB,#bagB,#inv,.qs,#wqV,#qbtip,#invBl,#bSit,#emoB,#setB,#bugB,#mini,#bGT,#bGY,#bAct){display:none!important}.altar-training.touch #ctlB{display:none!important}html body.altar-training #bSit,html body.altar-training.touch #bSit{display:none!important}#mzTrainTasks{position:absolute;right:1%;top:7%;width:min(31%,24em);max-height:62%;overflow:auto;z-index:45;padding:.65em;color:white;background:#171633eb;border:2px solid #ffda88;border-radius:16px;font:bold clamp(18px,1.38vw,28px)/1.4 sans-serif;box-sizing:border-box}#mzTrainTasks summary{color:#ffdc82;cursor:pointer}#mzTrainTasks p{background:#ffedb5;color:#412139;padding:.5em;border-radius:10px;margin:.4em 0}#mzTrainTasks button{border:0;border-radius:9px;padding:.45em;background:#ffd778;color:#432315;font:inherit}#mzTrainTasks .ok{color:#8df4c9}#mzTrainTasks .now{color:#ffde77}@media(max-height:520px),(max-width:750px){#mzTrainTasks{width:min(49%,320px);top:2%;max-height:55%;font-size:16px}}</style><details><summary></summary><div></div></details><p role="status"></p><button id="mzTrainAck">知道了</button> <button id="mzTrainExit">離開訓練</button>'
 parent.append(panel)
 const [ack,exit]=panel.querySelectorAll('button')
 panel.querySelector('details').open=innerWidth>750&&innerHeight>520
 let i=0,closed=false,gpNow=''
 function draw(){text();if(steps[i])prepare(steps[i])}
 function text(){
 const s=steps[i],gp=pad();gpNow=gp?[gp.ok,...['atk','guard','roll','jump','s1','s2','bu'].map(gp.k)].join():''
 panel.querySelector('summary').textContent=courses[id].name+' 訓練 '+i+' / '+steps.length
 panel.querySelector('div').innerHTML=steps.map((x,j)=>'<div class="'+(j<i?'ok':j===i?'now':'')+'">'+(j<i?'✓ ':j===i?'▶ ':'○ ')+x.title+'</div>').join('')
 const tp=!gp&&document.body.classList.contains("touch"),h0=s?(courses[id].practice?skillHint(id,s,tp):promptFor(s,tp)):"",hint=gp?padText(h0,gp):h0   /* R/SR 課程自己寫好鍵盤／觸控兩種說法；放技能的步驟改用迷宮圖鑑的技能說明(已換成秒) */
 panel.querySelector('p').textContent='小天使　'+(s?s.title+'　'+hint:'全數完成！可以繼續自由練習。')
  if(s){
 const guide=panel.querySelector('p')
 const sprite=document.createElement('span')
 sprite.style.cssText='float:left;width:3em;aspect-ratio:119/150;background:url(../muzha-test/img/npc_angel_fly.webp) 0 0/400% auto no-repeat;margin-right:.4em'
 guide.prepend(sprite)
 if(s.chant)guide.append(' 請等詠唱完成。')
 if(s.note)guide.append(' '+(gp?padText(s.note,gp):s.note))
 }
 ack.hidden=i!==0
 ack.textContent='知道了'+(gp?'（'+gp.ok+'）':'')
 exit.textContent='離開訓練'+(gp?'（'+gp.menu+'）':'')
 }
 function notify(event){if(closed||!steps[i]||steps[i].event!==event)return false;i++;draw();if(!steps[i])prepare(null);return true}
 const tm=setInterval(()=>{const gp=pad(),k=gp?[gp.ok,...['atk','guard','roll','jump','s1','s2','bu'].map(gp.k)].join():'';if(k!==gpNow)text()},600)
 function dispose(){closed=true;clearInterval(tm);panel.remove()}
 ack.onclick=()=>notify('ack')
 exit.onclick=()=>{dispose();leave()}
 for(const type of ['pointerdown','pointerup','click','touchstart','touchend'])panel.addEventListener(type,e=>e.stopPropagation())
 draw();return {notify,dispose}
}
window.MZPracticeUI={plan,button,mount}
})();
