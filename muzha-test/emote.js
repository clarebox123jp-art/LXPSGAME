/* ===== 迷宮試玩版：表情符號（老師 2026-12-13）=====
   ● 一顆表情鍵，按下去展開環形 12 種表情；再按一次、點旁邊、選好之後都會收合。電腦快捷鍵 H(方向鍵選、Enter 送出、Esc 收合)。
   ● 表情出現在自己角色頭上的對話泡泡(彈出、輕輕跳一下、約 2.5 秒淡出)。茶館、冒險、連線都能用；倒下也能用；不會打斷移動和攻擊。
   ● 連線只送表情編號 0～11(附在自己的位置封包裡)，送的人和收的人都限制每人大約 1 秒 1 次；沒有自由打字。
   ● 圖：img/emo_0.webp～emo_11.webp(我們自己畫的)；圖還沒放進來或載不到時用系統表情字代替。
   ● 靠 window.__mzEmoApi(迷宮提供座標、音效、連線)溝通。 */
(function(){
'use strict';
var D=document,tk=0,A=null,btn=null,ring=null,layer=null,open=false,sel=0,lastSend=0,lastFrom={},bub={},raf=0;
/* ★ 老師 12-13「幫12種表情符號加上顯示定型文的功能，幫助玩家可以在遊戲中進行基本溝通和打招呼」：第 4 格＝頭上泡泡會一起顯示的那句話(固定文字，連線只送編號，不能自己打字) */
var EMO=[['開心','😊','sfx-sel','大家好！'],['大笑','😆','sfx-sel','哈哈，太好玩了！'],['愛心','❤️','sfx-heal','喜歡跟你們一起玩！'],['謝謝','🙏','sfx-sel','謝謝你！'],['加油','💪','sfx-level-up','加油，一起上！'],['驚嘆','❗','sfx-sel','小心！有危險'],
         ['問號','❓','sfx-sel','接下來去哪裡？'],['流汗','😅','sfx-sel','等我一下～'],['哭哭','😭','sfx-sel','救救我！'],['生氣','😠','sfx-sel','可惡，再來一次！'],['睡覺','😴','sfx-sel','我休息一下'],['好讚','👍','sfx-sel','你好厲害！']];
var IMG=[],GAP=1000,SHOW=3200;
var CSS='#emoB{position:fixed;z-index:21;width:52px;height:52px;border-radius:50%;border:3px solid #f2b632;background:linear-gradient(#2b3358,#1a1d2e);color:#fff;font-size:26px;line-height:1;cursor:pointer;box-shadow:0 3px 0 #0c0e1a;display:none;align-items:center;justify-content:center;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'
+'#emoB.on{border-color:#fff3a8;background:linear-gradient(#4a57a0,#2b3358)}#emoB small{position:absolute;right:-4px;bottom:-6px;font-size:11px;font-weight:800;background:#f2b632;color:#3a2600;border-radius:6px;padding:0 4px;line-height:16px}'
+'@media (hover:none){#emoB small{display:none}}'
+'#emoR{position:fixed;z-index:32;width:0;height:0;display:none}'
+'#emoR button{position:absolute;width:var(--z,54px);height:var(--z,54px);margin:calc(var(--z,54px)/-2) 0 0 calc(var(--z,54px)/-2);border-radius:50%;border:3px solid #d8c08a;background:#fffaf0;cursor:pointer;padding:0;font-size:22px;line-height:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;box-shadow:0 3px 0 rgba(0,0,0,.25);animation:emoIn .16s ease-out both;touch-action:manipulation;-webkit-tap-highlight-color:transparent;color:#222}'
+'#emoR button img{width:56%;height:56%;object-fit:contain;pointer-events:none}#emoR button i{font-style:normal;font-size:10px;font-weight:800;color:#6a4a10;white-space:nowrap;pointer-events:none;line-height:11px}'
+'#emoR.s button{font-size:19px}#emoR.s button i{font-size:9px;line-height:10px}'
+'#emoR button.sel{border-color:#ff9d1c;background:#fff3c4;box-shadow:0 0 0 3px rgba(255,176,32,.8),0 3px 0 rgba(0,0,0,.25)}'
+'@keyframes emoIn{from{transform:scale(.3);opacity:0}to{transform:scale(1);opacity:1}}'
+'#emoBack{position:fixed;inset:0;z-index:31;display:none}'
+'#emoL{position:fixed;inset:0;z-index:24;pointer-events:none;overflow:hidden}'
+'.emoBub{position:absolute;width:62px;height:62px;margin:-74px 0 0 -31px;border-radius:50%;background:#fff;border:3px solid #2b3358;box-shadow:0 3px 0 rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;font-size:32px;line-height:1;animation:emoPop .5s cubic-bezier(.3,1.6,.5,1) both;transition:opacity .4s}'
+'.emoBub::after{content:"";position:absolute;left:50%;bottom:-11px;margin-left:-8px;border:8px solid transparent;border-top-color:#2b3358;border-bottom:0}'
+'.emoBub img{width:46px;height:46px;object-fit:contain}.emoBub b{position:absolute;left:50%;top:-25px;transform:translateX(-50%);font-size:15px;font-weight:800;color:#fff;background:rgba(27,29,46,.9);border:1px solid rgba(255,255,255,.5);border-radius:10px;padding:1px 9px;line-height:20px;white-space:nowrap}'
/* 老師 12-14：「當隊友不在畫面中或距離較遠時，發表情和定型文會出現在左上的隊友列表該位發表情的玩家血條右邊。」——dk=停靠在隊友列表那一列的右邊(表情在左、定型文在右，一條橫的) */
+'.emoBub.dk{width:34px;height:34px;margin:-17px 0 0 0;border-width:2px;font-size:19px;animation:emoDk .3s ease-out both}.emoBub.dk::after{left:-8px;bottom:50%;margin:0 0 -6px 0;border:6px solid transparent;border-right-color:#2b3358;border-left:0}.emoBub.dk img{width:26px;height:26px}.emoBub.dk b{left:100%;top:50%;transform:translate(5px,-50%);font-size:13px;line-height:18px;padding:1px 7px}@keyframes emoDk{0%{transform:translateX(-10px);opacity:0}100%{transform:none;opacity:1}}'
+'.emoBub.out{opacity:0}@keyframes emoPop{0%{transform:scale(.2) translateY(20px);opacity:0}60%{transform:scale(1.15) translateY(-6px);opacity:1}100%{transform:scale(1) translateY(0)}}';
function api(){A=window.__mzEmoApi;return A}
function $(i){return D.getElementById(i)}
function face(i){return IMG[i]&&IMG[i].ok?'<img src="'+IMG[i].src+'" alt="">':EMO[i][1]}
function build(){if(btn)return;var s=D.createElement('style');s.textContent=CSS;D.head.appendChild(s);
  for(var i=0;i<12;i++)(function(i){var im=new Image();im.onload=function(){im.ok=true};im.src='../muzha-test/img/emo_'+i+'.webp';IMG[i]=im})(i);
  btn=D.createElement('button');btn.id='emoB';btn.setAttribute('aria-label','表情符號');btn.innerHTML='😊<small>H</small>';D.body.appendChild(btn);
  var bk=D.createElement('div');bk.id='emoBack';D.body.appendChild(bk);ring=D.createElement('div');ring.id='emoR';D.body.appendChild(ring);layer=D.createElement('div');layer.id='emoL';D.body.appendChild(layer);
  btn.addEventListener('pointerdown',function(e){e.stopPropagation();e.preventDefault();toggle()});bk.addEventListener('pointerdown',function(e){e.stopPropagation();e.preventDefault();close()});
  addEventListener('keydown',function(e){if(!usable())return;var k=e.key;
    if(!open){if((k==='h'||k==='H'||e.code==='KeyH')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||'')){e.preventDefault();e.stopImmediatePropagation();toggle()}return}
    if(k==='h'||k==='H'||e.code==='KeyH'||k==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}
    else if(k==='ArrowRight'||k==='ArrowDown'){e.preventDefault();e.stopImmediatePropagation();setSel((sel+1)%12)}
    else if(k==='ArrowLeft'||k==='ArrowUp'){e.preventDefault();e.stopImmediatePropagation();setSel((sel+11)%12)}
    else if(k==='Enter'){e.preventDefault();e.stopImmediatePropagation();pick(sel)}},true);
  addEventListener('resize',function(){place();if(open)layout()});
  tick()}
/* 什麼時候可以用：在茶館，或正在探險(包含倒下)。答題等視窗打開時收合不能按，但別人的表情照樣看得到 */
function modalOn(){var m=$('modal'),f=$('form'),x=$('lxdex'),g=$('lxgear'),ld=$('load');var on=function(e){return e&&e.style.display&&e.style.display!=='none'};return on(m)||on(f)||on(x)||on(g)||(ld&&ld.style.display==='flex')||!!(window.__mzTea&&window.__mzTea.tutOn&&window.__mzTea.tutOn())}
function scene(){try{if(!api())return '';if(window.__mzTea&&window.__mzTea.isOpen())return 'tea';return A.inRun()?'run':''}catch(e){return ''}}
function usable(){return !!scene()&&!modalOn()}
/* 表情鍵的位置：迷宮裡放在左邊隊友頭像的正下方(右邊是小地圖、任務、技能鍵，左下是搖桿和說明鍵)；茶館放右下角 */
function place(){if(!btn)return;var sc=scene(),h=innerHeight,z=h<480?46:52;btn.style.width=btn.style.height=z+'px';btn.style.fontSize=(z*.5)+'px';
  if(sc==='tea'){btn.style.right='12px';btn.style.left='';btn.style.top='';btn.style.bottom='46px';return}
  var tm=$('team'),r=tm&&tm.getBoundingClientRect(),top=r&&r.height?r.bottom+8:Math.round(h*.36),left=r&&r.height?Math.max(6,r.left):10;if(top>h-z-70)top=h-z-70;
  btn.style.left=left+'px';btn.style.right='';btn.style.bottom='';btn.style.top=Math.round(top)+'px'}
/* 環形選單不可以蓋到的東西：頭像血條、技能鍵、搖桿、小地圖、任務、物品欄、上方資訊 */
var AVOID={run:'#team>*,#topR>*,#tmrW,#mini,#mzb,#taskC,#boss,#actPad button,#qb>*,#bSit,#joy,#joyB,#mpw>*',tea:'#teaHud span'};
function obst(){var a=[],sc=scene();try{[].forEach.call(D.querySelectorAll(AVOID[sc]||'#none'),function(e){var q=e,s;while(q&&q!==D.body){s=getComputedStyle(q);if(s.display==='none'||s.visibility==='hidden')return;q=q.parentElement}var r=e.getBoundingClientRect();if(r.width>3&&r.height>3)a.push(r)})}catch(e){}return a}
function layout(){var r=btn.getBoundingClientRect(),w=innerWidth,h=innerHeight,sm=h<480,z=sm?46:54,R=sm?100:124,pad=R+z/2+6,O=obst(),i;ring.classList.toggle('s',sm);ring.style.setProperty('--z',z+'px');
  var P=[];for(i=0;i<12;i++){var a=-Math.PI/2+i*Math.PI/6;P.push([Math.cos(a)*R,Math.sin(a)*R])}
  var bad=function(cx,cy){var n=0;for(var k=0;k<12;k++){var x=cx+P[k][0],y=cy+P[k][1];for(var m=0;m<O.length;m++){var o=O[m];if(x-z/2<o.right&&x+z/2>o.left&&y-z/2<o.bottom&&y+z/2>o.top){n++;break}}}return n};
  var cl=function(v,lo,hi){return Math.max(lo,Math.min(hi,v))},bx=r.left+r.width/2,by=r.top+r.height/2,cx=cl(bx,pad,w-pad),cy=cl(by,pad,h-pad),best=bad(cx,cy),bd=0;
  /* 靠邊往內移；還蓋到東西就往畫面中間找最近的空位 */
  if(best){var c0=[cx,cy],st=24;for(var gy=pad;gy<=h-pad+1;gy+=st)for(var gx=pad;gx<=w-pad+1;gx+=st){var n=bad(gx,gy),d=Math.hypot(gx-c0[0],gy-c0[1]);if(n<best||(n===best&&bd&&d<bd)){best=n;bd=d||1;cx=gx;cy=gy}}}
  ring.style.left=cx+'px';ring.style.top=cy+'px';var hh='';for(i=0;i<12;i++)hh+='<button data-i="'+i+'" style="left:'+P[i][0].toFixed(1)+'px;top:'+P[i][1].toFixed(1)+'px;animation-delay:'+(i*12)+'ms"'+(i===sel?' class="sel"':'')+' aria-label="'+EMO[i][0]+'：'+EMO[i][3]+'" title="'+EMO[i][3]+'">'+face(i)+'<i>'+EMO[i][0]+'</i></button>';
  ring.innerHTML=hh;[].forEach.call(ring.children,function(b){b.addEventListener('pointerdown',function(e){e.stopPropagation();e.preventDefault();pick(+b.dataset.i)})})}
function setSel(i){sel=i;[].forEach.call(ring.children,function(b){b.classList.toggle('sel',+b.dataset.i===i)})}
function toggle(){if(open)close();else if(usable()){open=true;btn.classList.add('on');$('emoBack').style.display='block';ring.style.display='block';layout()}}
function close(){if(!open)return;open=false;btn.classList.remove('on');$('emoBack').style.display='none';ring.style.display='none'}
function pick(i){close();var now=performance.now();if(now-lastSend<GAP){try{A.toast('表情不要按太快喔～',1200)}catch(e){}return false}lastSend=now;sel=i;
  show('me',i);try{A.sfx(EMO[i][2],.45)}catch(e){}try{if(A.mp())A.send(i);else if(window.__mzMP&&window.__mzMP.lobbyOn&&window.__mzMP.lobbyOn())window.__mzMP.emo(i)}catch(e){}return true}   /* 茶館連線大廳也送得出去 */
/* who：'me'(自己操作的角色) 或 隊伍第幾位(連線收到別人的表情) */
function show(who,i){i=i|0;if(!(i>=0&&i<12)||!layer)return;var key=String(who),o=bub[key];if(o){clearTimeout(o.t1);clearTimeout(o.t2);o.el.remove()}
  var el=D.createElement('div');el.className='emoBub';el.innerHTML=face(i)+'<b>'+EMO[i][3]+'</b>';layer.appendChild(el);o=bub[key]={el:el,who:who,i:i};pos(o);
  o.t1=setTimeout(function(){el.classList.add('out')},SHOW-400);o.t2=setTimeout(function(){el.remove();if(bub[key]===o)delete bub[key]},SHOW)}
/* 隊友列表那一列的位置：回傳 {x:這一列(含之後加在右邊的狀態圖示)的最右邊, y:血條的高度}。這一列沒顯示就回 null。
   其他模組如果把狀態圖示放在這一列外面，可以提供 window.__mzEmoDockX(i) 回傳圖示的最右邊，表情會排在它後面。 */
function dockAt(who){var tm=$('team'),s=tm&&tm.children[+who];if(!s)return null;var r=s.getBoundingClientRect();if(r.width<3||r.height<3)return null;var x=r.right,hb=s.querySelector('.hb'),y=r.top+r.height/2;
  [].forEach.call(s.querySelectorAll('*'),function(e){var q=e.getBoundingClientRect();if(q.width>2&&q.height>2&&q.right>x&&q.right<innerWidth*.6)x=q.right});
  try{if(window.__mzEmoDockX){var x2=+window.__mzEmoDockX(+who);if(x2>x)x=x2}}catch(e){}
  if(hb){var h=hb.getBoundingClientRect();if(h.height)y=h.top+h.height/2}return {x:x+10,y:Math.max(20,y)}}
/* 迷宮裡別人的表情：人在畫面外、或離我比較遠(超過畫面寬的三分之一左右)就改停靠在隊友列表 */
function farOff(p){if(!p)return true;var w=innerWidth,h=innerHeight;if(p.x<24||p.x>w-24||p.y<24||p.y>h-10)return true;var m=null;try{m=A.pos('me')}catch(e){}if(!m)return false;return Math.hypot(p.x-m.x,(p.y-m.y)*1.3)>Math.min(w*.36,h*.62)}
function pos(o){var p=null,tea=false;try{if(window.__mzTea&&window.__mzTea.isOpen()){tea=true;p=window.__mzTea.headPos(o.who)}else p=A.pos(o.who)}catch(e){}
  if(!tea&&o.who!=='me'){var dk=o.dk;if(dk==null||(performance.now()-(o.dkT||0)>600)){var f=farOff(p);if(f!==dk){o.dk=dk=f;o.dkT=performance.now()}}   /* 來回切換至少隔 0.6 秒，免得在邊界上閃 */
    var d=dk?dockAt(o.who):null;if(d){if(!o.el.classList.contains('dk'))o.el.classList.add('dk');o.el.style.display='';o.el.style.left=d.x+'px';o.el.style.top=d.y+'px';return}
    if(o.el.classList.contains('dk'))o.el.classList.remove('dk')}
  if(!p){o.el.style.display='none';return}o.el.style.display='';var hw=o.el.firstElementChild&&o.el.lastElementChild?Math.max(40,o.el.lastElementChild.offsetWidth/2+6):40,x=Math.max(hw,Math.min(innerWidth-hw,p.x)),y=Math.max(104,Math.min(innerHeight-10,p.y));   /* 定型文那一條也要整條留在畫面內 */o.el.style.left=x+'px';o.el.style.top=y+'px'}
/* 連線：收到別的座位的表情(mp.js 呼叫)。收的這邊也限制每個人 1 秒 1 次，編號不對的丟掉 */
function recv(seat,teamIdx,i){i=+i;if(!(i>=0&&i<12)||i!==Math.floor(i))return false;var now=performance.now();if(now-(lastFrom[seat]||0)<GAP-100)return false;lastFrom[seat]=now;show(teamIdx,i);try{A.sfx(EMO[i][2],.3)}catch(e){}return true}
function tick(){raf=requestAnimationFrame(tick);if(!btn)return;var sc=scene(),u=!!sc&&!modalOn();if(btn._sc!==sc||(sc==='run'&&(tk=(tk+1)%30)===0)){btn._sc=sc;place()}var d=u?'flex':'none';if(btn.style.display!==d)btn.style.display=d;if(!u&&open)close();
  for(var k in bub)pos(bub[k])}
function init(){if(!api()){setTimeout(init,300);return}build()}
window.__mzEmo={show:show,recv:recv,pick:function(i){return pick(i)},toggle:toggle,close:close,isOpen:function(){return open},list:EMO.map(function(e){return e[0]}),phrases:EMO.map(function(e){return e[3]}),
  _dbg:function(){var r=btn?btn.getBoundingClientRect():null;return {open:open,sel:sel,scene:scene(),usable:usable(),btn:r&&btn.style.display!=='none'?[r.left,r.top,r.right,r.bottom]:null,
    ring:open?[].map.call(ring.children,function(b){var q=b.getBoundingClientRect();return [Math.round(q.left),Math.round(q.top),Math.round(q.right),Math.round(q.bottom)]}):[],
    bub:Object.keys(bub).map(function(k){var q=bub[k].el.getBoundingClientRect();return {who:k,i:bub[k].i,dk:bub[k].el.classList.contains('dk'),shown:bub[k].el.style.display!=='none',r:[Math.round(q.left),Math.round(q.top),Math.round(q.right),Math.round(q.bottom)],txt:bub[k].el.textContent}}),img:IMG.filter(function(m){return m.ok}).length}},
  _reset:function(){lastSend=0;lastFrom={}}};
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',init);else init();
})();
