/* 迷宮「控制選單」(老師 12-13：迷宮右上角新增控制選單，音樂音量、音效音量、全螢幕、語音、動畫...等比照主遊戲和這裡共通的)
   這個檔只負責畫選單，首頁(index.html)和迷宮(game.html)共用同一個畫面；真正讀寫設定由呼叫的那一頁給的 host 處理：
     host.get(k) / host.set(k,v)：k＝snd(全部聲音 true/false)、bgmVol / sfxVol(0～100，跟主遊戲 settings.bgmVol / sfxVol 同格式)、
                                   voiceOff / fxOff(true＝關，跟主遊戲 settings.voiceOff / fxOff 同格式)、lite('auto'/'on'/'off'，跟主遊戲 lxps_lite_pref 同一個鍵)
     host.fs()＝{ok:這台裝置能不能全螢幕,on:現在是不是全螢幕}、host.fsToggle()、host.note＝標題下面那行小字、host.test(k)＝放開拉桿時試聽、host.onClose()
   設定只存在這台裝置，不寫進玩家的雲端存檔；連線時每個人的設定只影響自己。 */
(function(){
var CSS='#mzSetW{position:fixed;inset:0;z-index:100100;background:rgba(5,10,8,.72);display:flex;align-items:center;justify-content:center;padding:8px;touch-action:auto;font-family:system-ui,"Noto Sans TC","Microsoft JhengHei",sans-serif}'
+'#mzSetW .mzs-p{box-sizing:border-box;width:min(520px,96vw);max-height:96vh;overflow:auto;background:#14212e;border:3px solid #f0c060;border-radius:16px;padding:12px 14px;color:#fff;box-shadow:0 8px 30px rgba(0,0,0,.6)}'
+'#mzSetW h3{margin:0 0 2px;font-size:20px;color:#ffe066;text-align:center;font-weight:900}'
+'#mzSetW .mzs-n{font-size:13px;color:#cfe0ff;text-align:center;margin:0 0 8px;min-height:1em}'
+'#mzSetW .mzs-s{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.07);border-radius:10px;padding:6px 10px;margin:0 0 8px}'
+'#mzSetW .mzs-s b{flex:0 0 auto;font-size:16px;font-weight:800;white-space:nowrap}'
+'#mzSetW .mzs-s input{flex:1 1 auto;min-width:0;height:32px;accent-color:#f0c060;touch-action:pan-y}'
+'#mzSetW .mzs-s i{flex:0 0 3.2em;text-align:right;font-style:normal;font-size:16px;font-weight:900;color:#ffe066}'
+'#mzSetW .mzs-s.off{opacity:.45}'
+'#mzSetW .mzs-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}'
+'#mzSetW .mzs-g button{min-height:46px;border-radius:10px;border:2px solid #5b6f86;background:#1d3145;color:#fff;font-size:15px;font-weight:800;padding:4px 6px;cursor:pointer;line-height:1.25;font-family:inherit}'
+'#mzSetW .mzs-g button small{display:block;font-size:11px;font-weight:500;color:#b9c8da}'
+'#mzSetW .mzs-g button.on{border-color:#3ec87a;background:#17402b}'
+'#mzSetW .mzs-g button.no{opacity:.5;cursor:default}'
+'#mzSetW .mzs-g .mzs-x{grid-column:1/-1;min-height:42px;border-color:#f0c060;background:#5a4410;color:#ffe9a8;font-size:17px}'
+'@media (max-height:430px){#mzSetW .mzs-p{width:min(640px,96vw);padding:8px 12px}#mzSetW h3{font-size:17px}#mzSetW .mzs-n{font-size:12px;margin-bottom:5px}#mzSetW .mzs-s{margin-bottom:5px;padding:3px 10px}#mzSetW .mzs-g{grid-template-columns:1fr 1fr 1fr;gap:6px}#mzSetW .mzs-g button{min-height:44px;font-size:14px}}';
CSS+=`
#mzSetW .mzs-p{display:flex;flex-direction:column;width:min(630px,96vw);max-height:95dvh;overflow:hidden;background:linear-gradient(145deg,#1d3652,#101c32);border:1px solid #d4aa5c;padding:14px}
#mzSetW .mzs-nav{display:flex;gap:4px;padding:6px 0 10px}
#mzSetW .mzs-nav button,#mzSetW .mzs-x{font:700 16px system-ui;color:#d8e7ff;cursor:pointer;min-height:42px;border:1px solid #476383;background:#152742;border-radius:10px;flex:1;padding:4px}
#mzSetW .mzs-nav [aria-pressed=true],#mzSetW .mzs-x{background:linear-gradient(#ffe5a2,#dfb563);color:#16243a;border-color:#ffedbc}
#mzSetW .mzs-x{margin-top:10px;flex:none}
#mzSetW .mzs-list{min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:2px}
#mzSetW .mzs-g button{min-height:52px;border-width:1px;background:#192c46;color:#c6d4ed;font-size:15px}
#mzSetW .mzs-g button.on{background:#17444d;border-color:#57b9af;color:#e1fffa}
#mzSetW .mzs-g button small{font-size:12px;margin-top:3px}
#mzSetW{padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left))}
#mzSetW .mzs-p{max-height:100%;box-sizing:border-box}
@media(pointer:coarse){#mzSetW .mzs-s input,#mzSetW .mzs-nav button,#mzSetW .mzs-x,#mzSetW .mzs-g button[data-k]{min-height:44px}}
#mzSetW [hidden]{display:none!important}
#mzSetW .mzs-km{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#mzSetW .mzs-km .r{display:flex;align-items:center;gap:6px;background:rgba(120,80,20,.08);border:1px solid rgba(120,80,20,.18);border-radius:10px;padding:4px 6px 4px 10px;min-height:44px}
#mzSetW .mzs-km .r span{flex:1;font-size:15px;font-weight:800;color:#4a2a00!important;-webkit-text-stroke:0!important;text-shadow:none!important}
#mzSetW .mzs-km .r button{min-width:84px;min-height:36px;border-radius:8px;border:1px solid #6d86a6;background:#0f1e33;color:#ffe9a8;font:800 15px system-ui;cursor:pointer}
#mzSetW .mzs-km .r button.ch{border-color:#2e9e8f;background:#14524a;color:#bff9ef}
#mzSetW .mzs-km .r button.wait{background:#5a4410;border-color:#ffe066;color:#fff;animation:mzsBl 1s infinite}
@keyframes mzsBl{50%{opacity:.6}}
#mzSetW .mzs-kmh{grid-column:1/-1;font-size:13px;color:#6b4a20!important;-webkit-text-stroke:0!important;text-shadow:none!important;line-height:1.5;margin:0 0 2px}
#mzSetW .mzs-kmm{grid-column:1/-1;font-size:14px;font-weight:800;color:#b34a00!important;-webkit-text-stroke:0!important;text-shadow:none!important;min-height:1.3em;text-align:center}
#mzSetW .mzs-pmh{grid-column:1/-1;font-size:17px;font-weight:900;color:#4a2a00!important;-webkit-text-stroke:0!important;text-shadow:none!important;margin:10px 0 0;border-top:2px dashed rgba(120,80,20,.3);padding-top:8px}
#mzSetW .mzs-kmr,#mzSetW .mzs-pmr{grid-column:1/-1;min-height:42px;border-radius:10px;border:1px solid #c98a5a;background:#3a2414;color:#ffd9b8;font:800 15px system-ui;cursor:pointer}
@media(max-width:450px){#mzSetW .mzs-km{grid-template-columns:1fr}}
#mzSetW button:focus-visible{outline:2px solid #fff1a5;outline-offset:-3px}
@media(max-height:450px){#mzSetW .mzs-p{padding:6px 10px}#mzSetW .mzs-nav{padding:0 0 5px}#mzSetW .mzs-g{gap:5px}#mzSetW .mzs-g button{min-height:43px}#mzSetW .mzs-x{margin-top:5px}}
@media(max-width:450px){#mzSetW .mzs-p{padding:10px}#mzSetW .mzs-g{grid-template-columns:1fr}#mzSetW .mzs-nav button{font-size:14px}}
/* ★ 12-20 老師「暫停分頁的各類型設定的視窗高度固定不要變動」：視窗高度固定(換分頁不跳)，內容多的分頁在裡面捲動 */
#mzSetW .mzs-p{height:min(700px,100%)}
#mzSetW .mzs-list{flex:1 1 auto}
#mzSetW .mzs-p.mzs-wide{width:min(780px,96vw)}
#mzSetW .mzs-nav button{white-space:nowrap;min-width:max-content}#mzSetW .mzs-nav{overflow-x:auto;scrollbar-width:none}#mzSetW .mzs-nav::-webkit-scrollbar{display:none}#mzSetW .mzs-pp button{display:grid;grid-template-columns:64px 1fr;grid-template-rows:auto auto;column-gap:10px;align-items:center;text-align:left}#mzSetW .mzs-pp button .mzs-wk{grid-row:1/3;width:64px;height:64px;background-repeat:no-repeat;background-size:256px 192px;animation:mzsWk .8s steps(4) infinite}@keyframes mzsWk{from{background-position-x:0}to{background-position-x:-256px}}
#mzSetW .mzs-pz{grid-template-columns:1fr 1fr}
html #mzSetW .mzs-pz button{text-align:left;padding:6px 12px}
html #mzSetW .mzs-pz button.pri{border-color:#e0a530;background:#fff1c2}
html #mzSetW .mzs-wide .mzs-nav button{font-size:.86em;padding:6px 4px;flex:1 1 auto;letter-spacing:-.02em}
html #mzSetW .mzs-wide .mzs-nav button:first-child{flex:1 1 auto}
#mzSetW .mzs-pz button[disabled]{opacity:.45;cursor:default}
html #mzSetW .mzs-pzh{grid-column:1/-1;margin:0;font-size:.85em;color:#6b4a20;text-align:center}
@media(max-width:450px){#mzSetW .mzs-pz{grid-template-columns:1fr}}
`
const groups={
 畫面:{mapView:'',lite:'',fs:'',autoFs:'',blur:'遠景柔焦',fade:'遮擋淡化',loot:'寶箱動畫',fxOff:''},
 環境:{grass:'草地互動',wind:'植被擺動',particles:'花瓣、落葉與螢火蟲',water:'水波反光'},
 戰鬥:{fxMate:'其他角色特效',fxEasy:'簡化特效',autoAim:'攻擊鍵自動瞄準最近的怪',chKeep:'詠唱唸滿後等放開才施展',preview:'技能範圍',danger:'首領預警倒數',sTele:'地面預警',colors:'屬性傷害顏色',impact:'命中停頓（單人）',slow:'完美閃避慢動作（單人）',sMsg:'',sDmg:'',sHeal:''},
 冒險:{sSkill:'技能名稱常駐',sIntro:'遇敵開場演出',sTalk:'怪物說話',allyTalk:'AI 隊友說話',sAssist:'輔助模式'},
 隊伍:{sFollow:'隊友自動戰鬥',sAuto:'',ping:'隊訊與標記',rescue:'救援指引',status:'隊友狀態',report:'貢獻表'},
 音效:{snd:'',voiceOff:'',sAmb:'環境音',steps:'腳步聲'}
}
const labels=Object.assign({},...Object.values(groups))
function open(host){var D=document;if(D.getElementById('mzSetW')||!host)return;
 if(!D.getElementById('mzSetCss')){var st=D.createElement('style');st.id='mzSetCss';st.textContent=CSS;D.head.appendChild(st)}
 function sl(k,t){return '<label class="mzs-s" data-s="'+k+'"><b>'+t+'</b><input type="range" min="0" max="100" step="5" aria-label="'+t.replace(/^\S+\s/,'')+'"><i></i></label>'}
 var w=D.createElement('div');w.id='mzSetW';
 /* ★ 12-20 老師「用搖桿按暫停直接開啟暫停設定選單，不要再去多按一下右上齒輪」：host.pause＝{name:分頁名,items()→[{t,s,dis,pri,keep,run}]}，放在第一個分頁(暫停選單／茶館選單)；host.start＝一打開就停在哪一頁 */
 const PZ=host.pause&&host.pause.name?host.pause.name:''
 /* ★ 12-20 老師「英雄整備新增到暫停的選單分頁，並且是第一頁」：host.prep＝{name,note(),items()}，格式同暫停頁，放最前面 */
 const PP=host.prep&&host.prep.name?host.prep.name:''
 const pages=(PP?[PP]:[]).concat(PZ?[PZ]:[]).concat(Object.keys(groups).filter(p=>host.game||p!=='冒險')).concat(host.keymap?['操控']:[]).concat(host.form?['編組']:[])   /* ★ 12-20 老師：設定視窗新增「編組」頁(打開英雄召集) */
 const keys=Object.keys(labels).filter(k=>k==='mapView'?!!host.mapView:
  k in groups.冒險||k==='sFollow'||k==='sAuto'?host.game:k==='autoFs'?host.autoFs:!['sMsg','sDmg','sHeal'].includes(k)||g(k)!=null)
 w.innerHTML='<div class="mzs-p'+(PZ?' mzs-wide':'')+'" role="dialog" aria-modal="true" aria-label="遊戲設定"><h3>遊戲設定</h3><div class="mzs-n"></div>'+
 '<div class="mzs-nav">'+pages.map(p=>'<button type="button" data-page="'+p+'">'+p+'</button>').join('')+'</div>'+
 '<div class="mzs-list">'+(PP?'<div class="mzs-g mzs-pz mzs-pp" hidden></div>':'')+(PZ?'<div class="mzs-g mzs-pz mzs-p0" hidden></div>':'')+sl('bgmVol','🎵 音樂音量')+sl('sfxVol','🔊 音效音量')+
 '<div class="mzs-g">'+keys.map(k=>'<button type="button" data-k="'+k+'"></button>').join('')+'</div>'+(host.keymap?'<div class="mzs-km" hidden></div>':'')+(host.form?'<div class="mzs-fm" hidden><p class="mzs-kmh"></p><button type="button" class="mzs-fmgo">👥 打開英雄召集（編組）</button></div>':'')+'</div><button type="button" class="mzs-x">完成</button></div>'
 const positions=new Map(),list=w.querySelector('.mzs-list')
 let activePage
 function page(p){
  if(activePage===p)return
  if(activePage)positions.set(activePage,list.scrollTop)
  activePage=p
  w.querySelectorAll('[data-page]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.page===p)))
  keys.forEach(k=>btn(k).hidden=!(k in (groups[p]||{})))
  {const km=w.querySelector('.mzs-km');if(km){km.hidden=p!=='操控';if(p==='操控')kmDraw()}}
  {const fm=w.querySelector('.mzs-fm');if(fm){fm.hidden=p!=='編組';if(p==='編組'){let why='';try{why=host.form.why()}catch(e){}fm.querySelector('p').textContent=(()=>{try{return host.form.note()}catch(e){return ''}})();const b=fm.querySelector('.mzs-fmgo');b.disabled=!!why;b.onclick=()=>{close();setTimeout(()=>{try{host.form.go()}catch(e){}},30)}}}}
  {const pz=w.querySelector('.mzs-p0');if(pz){pz.hidden=p!==PZ;if(p===PZ)pzDraw()}}
  {const pp=w.querySelector('.mzs-pp');if(pp){pp.hidden=p!==PP;if(p===PP)pzDraw(1)}}
  w.querySelectorAll('.mzs-s').forEach(r=>r.hidden=p!=='音效')
  list.scrollTop=positions.get(p)||0
 }
 function pzItems(pp){try{return (pp?host.prep:host.pause).items()||[]}catch(e){return []}}
 function pzDraw(pp){const H=pp?host.prep:host.pause,pz=w.querySelector(pp?'.mzs-pp':'.mzs-p0');if(!pz)return;const L=pzItems(pp),f=D.activeElement&&pz.contains(D.activeElement)?D.activeElement.dataset.pz:null;
  pz.innerHTML=(H.note?'<p class="mzs-pzh"></p>':'')+L.map((a,i)=>'<button type="button" data-pz="'+i+'"'+(pp?' data-pp="1"':'')+(a.dis?' disabled':'')+(a.pri?' class="pri"':'')+'></button>').join('');
  if(H.note){try{pz.querySelector('.mzs-pzh').textContent=H.note()}catch(e){}}
  L.forEach((a,i)=>{const b=pz.querySelector('[data-pz="'+i+'"]');b.textContent='';if(a.wk){const g=D.createElement('i');g.className='mzs-wk';g.style.backgroundImage='url("'+a.wk+'")';b.appendChild(g)}const tt=D.createElement('span');tt.textContent=a.t;b.appendChild(tt);if(a.s){const m=D.createElement('small');m.textContent=a.s;b.appendChild(m)}});
  if(f!=null){const b=pz.querySelector('[data-pz="'+f+'"]');if(b&&!b.disabled)b.focus({preventScroll:true})}}
 function pzRun(i,pp){const a=pzItems(pp)[i];if(!a||a.dis||typeof a.run!=='function')return;if(a.keep){try{a.run()}catch(e){console.warn(e)}pzDraw(pp);return}close();setTimeout(()=>{try{a.run()}catch(e){console.warn(e)}},0)}
 page(host.start&&pages.includes(host.start)?host.start:pages[(PP?1:0)+(PZ?1:0)]||pages[0])
 D.body.appendChild(w);
 var LT={auto:'自動',on:'開',off:'關'};
 function g(k){try{return host.get(k)}catch(e){return null}}
 function btn(k){return w.querySelector('[data-k="'+k+'"]')}
 function draw(){
  keys.forEach(k=>{
   if(!labels[k])return
   const b=btn(k),on=!!g(k)
   b.textContent=labels[k]+'　'+(on?'開':'關')
   b.classList.toggle('on',on)
   b.setAttribute('aria-pressed',String(on))
  })
  if(btn('mapView'))btn('mapView').textContent='地圖比較 · 2D / 3D'
  if(host.game){
   const ai=btn('sAuto')
   ai.disabled=!g('sFollow')
   ai.textContent=ai.disabled?'跟班 AI（請先開啟隊友自動戰鬥）':'跟班 AI · '+host.aiNames[g('sAuto')]
   btn('sAssist').innerHTML+='<small>敵人出招較慢、減傷 40%、瞄準更遠</small>'
   if(btn('autoAim'))btn('autoAim').innerHTML+='<small>按鍵盤或手把的普攻、技能、爆發鍵時，自動朝最近的怪出手（滑鼠點畫面攻擊照舊朝滑鼠方向；鎖定的目標優先）</small>'
   if(btn('chKeep'))btn('chKeep').innerHTML+='<small>開：唸滿會一直維持，可以繼續移動目標圓圈，放開技能鍵才施展並消耗能量。關：唸滿就自動施展</small>'
   if(btn('autoAtk'))btn('autoAtk').innerHTML+='<small>先按一下攻擊，之後同一區有敵人就自動連續普攻；沒敵人 4 秒後停；知識戰、教學關不會自動</small>'
  }
  if(btn('fxMate'))btn('fxMate').innerHTML+='<small>關掉後看不到隊友的招式特效，幫到自己的照樣看得到</small>'
  if(btn('fxEasy'))btn('fxEasy').innerHTML+='<small>特效變淡、畫面不震動，答題時更淡</small>'
  for(const k of ['voiceOff','fxOff'])btn(k).setAttribute('aria-pressed',String(!g(k)))
  var snd=g('snd')!==false;w.querySelector('.mzs-n').textContent=typeof host.note==='function'?host.note():host.note||'';
  ['bgmVol','sfxVol'].forEach(function(k){var r=w.querySelector('[data-s="'+k+'"]'),v=Math.max(0,Math.min(100,+g(k)));if(isNaN(v))v=100;r.classList.toggle('off',!snd);if(D.activeElement!==r.querySelector('input'))r.querySelector('input').value=v;r.querySelector('i').textContent=v?v+'%':'靜音'});
  var b=btn('snd');b.innerHTML='🔈 全部聲音：'+(snd?'開':'關');b.classList.toggle('on',snd);
  var vo=!!g('voiceOff');b=btn('voiceOff');b.innerHTML='🗣️ 爆發語音：'+(vo?'關':'開')+'<small>關掉時台詞字幕也不顯示</small>';b.classList.toggle('on',!vo);
  var fo=!!g('fxOff');b=btn('fxOff');b.innerHTML='🎬 爆發特寫動畫：'+(fo?'關':'開');b.classList.toggle('on',!fo);
  /* 老師 12-14：迷宮設定新增 戰鬥文字訊息／傷害值／治療值 三個開關(只有迷宮那一頁有，茶館和大廳沒有這三顆) */
  [['sMsg','💬 戰鬥文字訊息','狀態名、招式名、格擋閃避免疫等飄字；重要提示照常顯示'],['sDmg','💥 傷害值',''],['sHeal','💚 治療值','']].forEach(function(a){var x=btn(a[0]);if(!x)return;var on=!!g(a[0]);x.innerHTML=a[1]+'：'+(on?'開':'關')+(a[2]?'<small>'+a[2]+'</small>':'');x.classList.toggle('on',on)});
  var lt=g('lite')||'auto';b=btn('lite');b.innerHTML='🚀 流暢模式：'+(LT[lt]||'自動')+'<small>開了特效變少，比較不會卡</small>';b.classList.toggle('on',lt==='on');
  var f={ok:false,on:false};try{f=host.fs()||f}catch(e){}b=btn('fs');b.innerHTML=f.ok?('⛶ 全螢幕：'+(f.on?'開<small>點一下離開</small>':'關<small>點一下放大</small>')):'⛶ 全螢幕<small>這台裝置不能用</small>';b.classList.toggle('on',!!f.on);b.classList.toggle('no',!f.ok);
  b=btn('autoFs');if(b){var au=autoGet();b.innerHTML=f.ok?('🚪 進入時自動全螢幕：'+(au?'開':'關')+'<small>按「進入大廳」「開始冒險」時放大</small>'):'🚪 進入時自動全螢幕<small>這台裝置不能用</small>';b.classList.toggle('on',au&&f.ok);b.classList.toggle('no',!f.ok)}}
 function set(k,v){try{host.set(k,v)}catch(e){}draw()}
 var previousFocus=D.activeElement;
 function close(){if(!w.isConnected)return;try{if(pmWait&&host.padmap)host.padmap.cancel()}catch(e){}window.removeEventListener('mz-pref-refresh',draw);D.removeEventListener('keydown',key,true);D.removeEventListener('keyup',key,true);D.removeEventListener('fullscreenchange',draw);D.removeEventListener('webkitfullscreenchange',draw);w.remove();if(previousFocus&&previousFocus.isConnected)previousFocus.focus({preventScroll:true});try{host.onClose&&host.onClose()}catch(e){}}
 /* ★ 12-19 操控分頁：點動作右邊的按鍵 → 按新的鍵就換(重複的會兩個互換)，Esc 取消；存在 MZPrefs.keymap */
 let kmWait=null,kmMsg=''
 function kmDraw(){const km=w.querySelector('.mzs-km');if(!km||!host.keymap)return;const K=host.keymap,L=K.list()
  km.innerHTML='<p class="mzs-kmh">點右邊的按鍵，再按想用的新按鍵就會換好並存檔（和別的動作重複會自動互換）。Esc 取消。方向鍵、滑鼠左鍵普攻不受影響。</p>'+
   L.map(a=>'<div class="r"><span>'+a.n+'</span><button type="button" data-km="'+a.id+'" class="'+(kmWait===a.id?'wait':a.cur!==a.def?'ch':'')+'">'+(kmWait===a.id?'請按新鍵…':K.label(a.cur))+'</button></div>').join('')+
   '<div class="mzs-kmm">'+kmMsg+'</div><button type="button" class="mzs-kmr">↺ 全部恢復預設按鍵</button>'+pmHtml()}
 /* ★ 12-19 老師「讓搖桿修改自訂快捷鍵時可以是組合鍵」：搖桿區，點動作 → 在手把上按一個鈕，或先按住一個鈕再按另一個(組合鍵)，全部放開就存 */
 let pmWait=null,pmMsg=''
 function pmHtml(){const P=host.padmap;if(!P)return '';const L=P.list();
  return '<div class="mzs-pmh">🎮 搖桿按鍵（可設組合鍵）</div><p class="mzs-kmh">點右邊的按鈕，再到手把上：<b>按一個鈕</b>＝單鍵；<b>先按住一個鈕、再按另一個鈕</b>＝組合鍵（例如 LB＋A），全部放開就存好。和別的動作重複會自動互換。手把的「選單」鍵取消。被當成組合鍵第一個鈕的按鈕，自己的動作改成「放開時」才作用。'+(P.on()?'':'<br><b>目前沒偵測到搖桿：接上後按任一鍵。</b>')+'</p>'+
   L.map(a=>'<div class="r"><span>'+a.n+'</span><button type="button" data-pm="'+a.id+'" class="'+(pmWait===a.id?'wait':a.cur!==a.def?'ch':'')+'">'+(pmWait===a.id?'請在手把上按…':P.label(a.cur))+'</button></div>').join('')+
   '<div class="mzs-kmm">'+pmMsg+'</div><button type="button" class="mzs-pmr">↺ 搖桿全部恢復預設</button>'}
 function pmClick(id){const P=host.padmap;if(pmWait===id){P.cancel();pmWait=null;pmMsg='已取消';kmDraw();return}
  if(!P.on()){pmMsg='請先接上搖桿，並按手把上任一鍵';kmDraw();return}
  pmWait=id;pmMsg='請在手把上按新的按鈕或組合鍵（放開就存；按「選單」鍵取消）';kmDraw();
  P.capture(id,r=>{if(!w.isConnected)return;pmWait=null;pmMsg=r;kmDraw()})}
 function key(e){
  e.stopPropagation()
  if(kmWait){e.preventDefault();if(e.type!=='keydown'||e.repeat)return;const id=kmWait;kmWait=null;if(e.key==='Escape'){kmMsg='已取消';kmDraw();return}
   const a=host.keymap.list().find(x=>x.id===id);let r='';try{r=host.keymap.set(id,e.code)}catch(_){r='存檔失敗'}kmMsg=(a?a.n+' → '+host.keymap.label(e.code)+'：':'')+r;kmDraw();return}
  if(e.type!=='keydown')return
  if(e.key==='Escape'){e.preventDefault();close();return}
  if(e.key==='Tab'){
   const controls=Array.from(w.querySelectorAll('button,input')).filter(b=>!b.disabled&&b.getClientRects().length)
   const n=controls.length
   if(!n)return
   e.preventDefault()
   const i=controls.indexOf(D.activeElement)
   controls[i<0?0:(i+(e.shiftKey?-1:1)+n)%n].focus()
  }
  const tab=e.target.closest?.('[data-page]')
  if(!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
  e.preventDefault()
  const i=pages.indexOf(tab.dataset.page),n=pages.length
  const dest=e.key==='Home'?0:e.key==='End'?n-1:(i+(e.key==='ArrowLeft'?-1:1)+n)%n
  page(pages[dest]);w.querySelectorAll('[data-page]')[dest].focus()
 }
 D.addEventListener('keydown',key,true);D.addEventListener('keyup',key,true);D.addEventListener('fullscreenchange',draw);D.addEventListener('webkitfullscreenchange',draw);
 ['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','click','wheel'].forEach(function(n){w.addEventListener(n,function(e){e.stopPropagation()})});
 w.addEventListener('click',function(e){if(e.target===w){close();return}var b=e.target.closest?e.target.closest('button'):null;if(!b)return;
  if(b.dataset.page){page(b.dataset.page);return}if(b.dataset.pz!=null){pzRun(+b.dataset.pz,!!b.dataset.pp);return}if(b.dataset.pm){pmClick(b.dataset.pm);return}if(b.classList.contains('mzs-pmr')){if(b.dataset.ok){host.padmap.reset();pmMsg='搖桿已全部恢復預設';kmDraw()}else{b.dataset.ok=1;b.textContent='再按一次確定恢復預設'}return}if(b.dataset.km){kmWait=kmWait===b.dataset.km?null:b.dataset.km;kmMsg=kmWait?'請按鍵盤上的新按鍵（Esc 取消）':'';kmDraw();return}if(b.classList.contains('mzs-kmr')){if(b.dataset.ok){host.keymap.reset();kmMsg='已全部恢復預設';kmDraw()}else{b.dataset.ok=1;b.textContent='再按一次確定恢復預設'}return}if(b.classList.contains('mzs-x')){close();return}var k=b.getAttribute('data-k');
  if(k==='mapView'){close();host.mapView();return}
  if(k==='sAuto'){set(k);return}
  if(k==='snd')set('snd',g('snd')===false);else if(labels[k]||k==='voiceOff'||k==='fxOff'||k==='sMsg'||k==='sDmg'||k==='sHeal')set(k,!g(k));
  else if(k==='lite'){var o=['auto','on','off'],c=o.indexOf(g('lite')||'auto');set('lite',o[(c+1)%3])}
  else if(k==='fs'){try{host.fsToggle()}catch(e2){}setTimeout(draw,350)}
  else if(k==='autoFs'){if(fs().ok){autoSet(!autoGet());draw()}}});
 [].forEach.call(w.querySelectorAll('.mzs-s input'),function(inp){var k=inp.parentNode.getAttribute('data-s');
  inp.addEventListener('input',function(){var v=+inp.value;inp.parentNode.querySelector('i').textContent=v?v+'%':'靜音';try{host.set(k,v)}catch(e){}});inp.addEventListener('change',function(){set(k,+inp.value);try{host.test&&host.test(k)}catch(e){}})});
 window.addEventListener('mz-pref-refresh',draw);draw();(activePage===PZ&&w.querySelector('.mzs-p0 button:not([disabled])')||activePage===PP&&w.querySelector('.mzs-pp button:not([disabled])')||w.querySelector('.mzs-nav [aria-pressed=true]'))?.focus({preventScroll:true});return {close:close,draw:draw,page:page}}
/* 全螢幕：放大最外層那一頁(迷宮是被首頁或主遊戲用 iframe 包著的) */
function topDoc(){try{if(parent!==window&&parent.document)return parent.document}catch(e){}return document}
function fs(){var D=topDoc(),el=D.documentElement;return {ok:!!(el.requestFullscreen||el.webkitRequestFullscreen),on:!!(D.fullscreenElement||D.webkitFullscreenElement)}}
function fsToggle(){var D=topDoc(),el=D.documentElement,p;try{if(D.fullscreenElement||D.webkitFullscreenElement)p=D.exitFullscreen?D.exitFullscreen():D.webkitExitFullscreen?D.webkitExitFullscreen():0;
 else p=el.requestFullscreen?el.requestFullscreen({navigationUI:'hide'}):el.webkitRequestFullscreen?el.webkitRequestFullscreen():0;if(p&&p.catch)p.catch(function(){})}catch(e){}}
/* 進入時自動全螢幕(老師 12-14：試玩網頁連結能預設全螢幕嗎)：瀏覽器規定一定要玩家點一下才能全螢幕，所以掛在「我知道了，進入大廳」「開始冒險」「跟朋友連線」那一下。
   開關存在這台裝置(預設開)；不支援的裝置(iPhone 的 Safari)什麼都不做、不跳提示；玩家自己離開全螢幕(Esc、手勢、選單)之後，這次瀏覽就不再自動拉回去。 */
function topLS(k){try{var w=topDoc().defaultView;return w[k]}catch(e){return null}}
function autoGet(){return MZPrefs.get('autoFs')}
function autoSet(v){MZPrefs.set('autoFs',!!v)}
function autoTry(){try{var f=fs();if(!f.ok||f.on||!autoGet())return false;if(topLS('sessionStorage').getItem('mzT_fs_left')==='1')return false;fsToggle();return true}catch(e){return false}}
(function(){try{var D=topDoc();if(D.__mzFsW)return;D.__mzFsW=1;var was=!!(D.fullscreenElement||D.webkitFullscreenElement);function ch(){var on=!!(D.fullscreenElement||D.webkitFullscreenElement);if(was&&!on){try{D.defaultView.sessionStorage.setItem('mzT_fs_left','1')}catch(e){}}was=on}
 D.addEventListener('fullscreenchange',ch);D.addEventListener('webkitfullscreenchange',ch)}catch(e){}})();
window.MZSET={open:open,fs:fs,fsToggle:fsToggle,autoGet:autoGet,autoSet:autoSet,autoTry:autoTry};
})();
