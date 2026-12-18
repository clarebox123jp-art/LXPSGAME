// 固定書背位置。只有已有完整預習內容且已開放的書能翻閱。
window.openTeaLibrary=function(modal,close){
 const $=id=>document.getElementById(id)
 const books=[['台灣環島','TAIWAN'],['古埃及','EGYPT']]
 /* ★ T1218s 老師 12-18「PC 版書櫃內頁面點不到返回的按鈕」——根因：電腦版視窗整體放大(#mbox 的 zoom 1.25)，
    書櫃用畫面高度算的尺寸又被放大一次，整個書櫃比畫面高，上緣的「返回」被推出畫面外。書櫃視窗不吃這個放大(字級本來就跟畫面大小走)，
    書櫃寬度也改成同時受畫面高度限制，三種裝置都整張放得下 */
 const css=`<style>
 #mbox.teaLibrary{zoom:1!important;padding:0!important;width:min(96vw,137vh,1360px)!important;max-width:97vw!important;max-height:96vh!important;max-height:calc(100dvh - 16px)!important;margin:auto!important;overflow:hidden!important;background:#321606!important;border:2px solid #eab264;color:#ffedbb;border-radius:16px;box-sizing:border-box;font-size:clamp(16px,2.3vmin,30px)}
 .teaLibrary .shelf{position:relative;aspect-ratio:3/2;width:min(100%,calc((100dvh - 28px)*1.5));margin:0 auto;background:center/100% 100% url("../muzha-test/img/tea_library.webp")}
 .teaLibrary button,.teaLibrary select,.teaLibrary input{font:inherit;min-width:0;line-height:1.35;padding:.28em .55em;color:#fff1be;background:#44240f;border:1px solid #ffc865;border-radius:.5em;cursor:pointer;min-height:36px}
 .teaLibrary button:is(:focus-visible,:hover){outline:3px solid #fff2ab;filter:brightness(1.28)}
 .teaLibrary .spine{position:absolute;top:14.8%;height:25.8%;min-height:0;padding:0;background:#ffdb5411;border:2px solid #ffed8b;border-radius:9%;box-shadow:0 0 .6em #ffbd19,inset 0 0 1em #ffd529;line-height:1.12;font-size:clamp(11px,min(2.22vw,3.15vh),31px);font-weight:900;color:#fffadb;text-shadow:0 2px 3px #320e00,0 0 .35em #ffda38}
 .teaLibrary .spine span{position:absolute;left:0;right:0;top:34%;transform:translateY(-50%)}
 .teaLibrary .libHead{display:flex;align-items:center;justify-content:space-between;padding:.35em .65em;gap:.4em}
 .teaLibrary .shelf .libHead{position:absolute;bottom:1%;left:4%;right:4%;padding:0;height:10%;text-shadow:0 2px 4px black}
 .teaLibrary .volume{display:flex;flex-direction:column;height:min(92vh,1050px);height:min(calc(100dvh - 20px),1050px);min-height:0}   /* ★ T1218o 老師 12-18：書頁上方被切掉→高度跟著實際可見畫面，內文自己捲 */
 .teaLibrary .volume>.libHead{flex:none;padding:.4em 1.25em}
 .teaLibrary select{flex:1.5}.teaLibrary input{flex:1;background:#fff6de;color:#351d13;cursor:text}
 .teaLibrary article{overflow:auto;overscroll-behavior:contain;touch-action:pan-y;background:linear-gradient(90deg,#f2d69a,#fff4d7 4%,#fff8e8 96%,#ecd29a);padding:1em 6%;text-align:left;font-weight:500;line-height:1.75;color:#482916;text-shadow:none;flex:1 1 0;min-height:0}
 .teaLibrary .travelNote{margin:0 0 .7em;padding:.65em 1em;background:#f4e2b9;border-left:4px solid #97632e;color:#583714;line-height:1.55}
 .teaLibrary article b{color:#006952}.teaLibrary article h2{color:#853e14;font-size:1.35em;margin:.2em 0}.teaLibrary figure{margin:1em auto;max-width:620px;text-align:center}.teaLibrary figure img{width:100%;border-radius:12px}.teaLibrary details{border-top:1px solid #b7894a;padding:.4em 0}.teaLibrary summary{cursor:pointer;font-weight:700}
 .teaLibrary .results button{display:block;width:100%;margin:.5em 0;text-align:left}
 @media(max-width:620px){.teaLibrary .libHead{flex-wrap:wrap}.teaLibrary .libHead input{flex-basis:100%}.teaLibrary .shelf .libHead{font-size:14px}.teaLibrary .shelf button:last-child{min-height:24px;padding:0 .4em}}
 </style>`
 function draw(body){
   modal(css+body)
   $('mbox').classList.add('teaLibrary')
   if($('libClose'))$('libClose').onclick=close   /* ★ T1218m 老師 12-18：書架頁拿掉「收起書櫃」，只留左上角「返回」 */
 }
 function shelf(){
   const edges=[6.35,17.8,28.95]
   draw('<div class="shelf"><button id="libShelfBack" style="position:absolute;left:1.6%;top:2.4%;z-index:5;font-weight:900;min-height:44px;min-width:88px">‹ 返回</button>'+books.map(([title,key],i)=>window.TeaBooks?.[key]?'<button data-volume="'+i+'" class="spine" style="left:'+edges[i]+'%;width:'+(edges[i+1]-edges[i])+'%"><span>'+title+'</span></button>':'').join('')+'<div class="libHead"><strong>百科全書 · 茶農阿伯的旅行筆記</strong></div></div>')
   $('libShelfBack').onclick=close   /* ★ T1218m 老師 12-18：書架頁左上角「返回」關掉書架 */
   $('mbox').querySelectorAll('[data-volume]').forEach(btn=>btn.onclick=()=>read(+btn.dataset.volume))
 }
 const notes={
   TAIWAN:'「年輕時，我背著這只茶簍當冒險家。每到一個地方就寫一本筆記。等我走不動了，就在茶館釘座書架，把這些路都留給你走。」——阿福',
   EGYPT:'「今天在綠洲遇見一位茶農。他說他叫哈桑，從沒見過我。可他笑起來，跟我照鏡子時一模一樣。」——阿福'
 }
 function read(i){
   const [title,key]=books[i],{intro,sections}=TeaBooks[key]
   draw('<div class="volume"><div class="libHead"><button id="libBack">‹ 書架</button><select aria-label="章節" id="libTab">'+sections.map((s,n)=>'<option value="'+n+'">'+(n+1)+'　'+s.title+'</option>').join('')+'</select><input id="libSearch" type="search" aria-label="搜尋本書" placeholder="搜尋本書"><button id="libClose">關閉</button></div><article id="libPage"></article><div class="libHead"><button id="libPrev">‹ 上一章</button><strong id="libCount"></strong><button id="libNext">下一章 ›</button></div></div>')
   let current=0;const tab=$('libTab'),page=$('libPage'),find=$('libSearch')
   $('libBack').onclick=shelf
   function show(n){
     current=n;find.value='';tab.value=n
     const s=sections[n],images=s.paragraphs.map(()=>[])
     for(const e of window.LXPS_KNOW_IMG||[]){
       if(!e.s?.includes(s.id))continue
       const at=s.paragraphs.findIndex(p=>e.k.some(k=>p.replace(/<[^>]+>/g,'').includes(k)))
       images[at<0?images.length-1:at].push('<figure><img loading="lazy" src="../minigame/img/'+e.f.replace(/[^A-Za-z0-9_.-]/g,'')+'" alt=""><figcaption>'+e.c+'</figcaption></figure>')
     }
     page.innerHTML=(n===0?'<aside class="travelNote">'+(notes[books[i][1]]||'')+'</aside><p>'+intro+'</p>':'')+'<h2>'+s.icon+' '+s.title+'</h2><b>'+s.desc+'</b>'+s.paragraphs.map((p,j)=>'<p>'+p+'</p>'+images[j].join('')).join('')+'<h2>知識問答</h2>'+s.facts.map(f=>'<details><summary>'+f.q+'</summary><b>'+f.a+'</b></details>').join('')
     page.scrollTop=0
     $('libCount').textContent=title+' '+(n+1)+' / '+sections.length
     $('libPrev').disabled=n===0;$('libNext').disabled=n===sections.length-1
     $('libPrev').onclick=()=>show(n-1);$('libNext').onclick=()=>show(n+1)
   }
   tab.onchange=()=>show(+tab.value)
   find.oninput=()=>{
     const term=find.value.trim().toLowerCase()
     if(!term)return show(current)
     const hits=sections.map((s,n)=>[n,s]).filter(([n,s])=>[n?'':intro,s.title,s.desc,...s.paragraphs,...s.facts.flatMap(f=>[f.q,f.a])].join(' ').replace(/<[^>]+>/g,'').toLowerCase().includes(term))
     page.innerHTML='<div class="results">'+(hits.map(([n,s])=>'<button data-hit="'+n+'">'+s.icon+' '+s.title+' · '+s.desc+'</button>').join('')||'這本書中找不到符合的章節。')+'</div>'
     page.querySelectorAll('[data-hit]').forEach(b=>b.onclick=()=>show(+b.dataset.hit))
     page.scrollTop=0;tab.selectedIndex=-1;$('libCount').textContent=hits.length+' 章';$('libPrev').disabled=$('libNext').disabled=true
   }
   show(0)
 }
 shelf()
}
