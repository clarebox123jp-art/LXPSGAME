/* 試玩版・電腦網頁版：捲動條藏起來後，讓這幾塊可以「按住拖曳」和「鍵盤」捲動（滾輪本來就可以）。
   只管 mzt_pc.css 裡藏掉捲動條的那幾塊；不存任何資料。 */
(function(){
  var SEL='#form .fm-grid,#form .fm-focus,#mbox .plL,#mbox .pvw';
  function pc(){return innerWidth>=1100&&innerHeight>=600}
  function box(t){var e=t&&t.closest?t.closest(SEL):null;return e&&e.scrollHeight>e.clientHeight+2?e:null}
  var dg=null,hov=null,eat=0;
  addEventListener('pointerdown',function(e){if(!pc()||e.pointerType!=='mouse'||e.button!==0)return;var b=box(e.target);if(!b)return;var t=e.target.tagName;if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT')return;dg={b:b,y:e.clientY,s:b.scrollTop,mv:0}},true);
  addEventListener('pointermove',function(e){hov=box(e.target)||hov;if(!dg)return;var d=e.clientY-dg.y;if(!dg.mv&&Math.abs(d)<7)return;dg.mv=1;dg.b.scrollTop=dg.s-d;e.preventDefault()},true);
  addEventListener('pointerup',function(){if(dg&&dg.mv)eat=Date.now();dg=null},true);
  /* 拖曳完放開時不要誤點到底下的卡片或按鈕 */
  addEventListener('click',function(e){if(Date.now()-eat<250){e.stopPropagation();e.preventDefault();eat=0}},true);
  addEventListener('keydown',function(e){if(!pc())return;var t=e.target&&e.target.tagName;if(t==='INPUT'||t==='TEXTAREA')return;
    var b=hov&&document.contains(hov)&&hov.offsetParent?hov:null;
    if(!b){var all=document.querySelectorAll(SEL);for(var i=0;i<all.length;i++){if(all[i].offsetParent&&all[i].scrollHeight>all[i].clientHeight+2){b=all[i];break}}}
    if(!b)return;var h=b.clientHeight,d={PageDown:h*.85,PageUp:-h*.85,ArrowDown:90,ArrowUp:-90}[e.key];
    if(e.key==='Home')b.scrollTop=0;else if(e.key==='End')b.scrollTop=b.scrollHeight;else if(d)b.scrollTop+=d;else return;e.preventDefault()},true);
})();
