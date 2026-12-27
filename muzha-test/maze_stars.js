// 幻境迷宮・玩家共用天賦。★ 12-19 老師：星點改成「任一英雄每達到 5 級得 1 點」(全部英雄加總，game.html 提供 __mzStarQuota)；舊的固定 12 點已投資的玩家免費重置(game.html whLoad starV=2)。
window.MazeStars=(()=>{
 const maxLevel=5, nodes=[], branches=[]
 let quota=0,qT=0
 function refreshQ(force){const n=Date.now();if(!force&&n-qT<3000)return quota;qT=n;try{const f=window.__mzStarQuota;if(typeof f==='function')quota=Math.max(0,f()|0)}catch(e){}return quota}
 const colors=['#ff986c','#59ebca','#ffcf67','#be9aff','#fff3bb']
 // ★ T1218ai 老師 12-19「每個節點都要有不同的效果」：23 顆星 23 種效果，val＝每升 1 級的加成(存檔只存星的編號，順序不變)
 const stats={all:'攻防（傷害＋減傷）',hit:'直接傷害',normal:'普攻傷害',skill:'技能傷害',boss:'對首領傷害',crit:'暴擊率',power:'暴擊倍率',fresh:'對滿血敵人傷害',guard:'直接減傷',block:'防禦時額外減傷',heal:'受到的治療',regen:'每 2 秒回復生命',avoid:'閃避率',spd:'速度',roll:'翻滾耐力消耗',coin:'寶箱幻境幣',mobcoin:'打倒敵人幻境幣',quality:'優質材料機率',drop:'材料掉落機率',seconds:'限時問答秒數',quizHeal:'答對回復生命',energy:'答對單選回能',wise:'答對後 8 秒傷害'}
 const notes={all:'造成的傷害和減少受到的傷害一起提高。',fresh:'敵人還是滿血時，第一擊打得更痛。',boss:'打首領(BOSS)時額外加傷害。',heal:'被補血、喝藥水時回得更多。',regen:'戰鬥中也會每 2 秒自動回一點血。',spd:'動作變快：攻擊、施法更俐落。',roll:'翻滾花的耐力變少，可以多滾幾次。',mobcoin:'打倒小怪、菁英掉的幻境幣變多。',drop:'打倒敵人時更容易掉材料。',quizHeal:'答對題目時，目前操作的英雄回血。',wise:'答對後 8 秒內，造成的傷害提高。',seconds:'限時問答多出秒數，慢慢想也來得及。',energy:'答對單選題時多回能量。',block:'按住防禦時，受到的傷害再減少。',power:'暴擊時打得更重。'}
 function add(name,type,val,parent,cat,x,y,glyph){
   nodes.push({name,type,val,parent,cat,x,y,glyph})
 }
 /* ★ 12-20 老師「天賦星盤效果提升，常駐節點每級改成 2%」：初始之星／戰鬥／生存 每級 1%→2%(點滿各 +10%) */
 add('初始之星','all',2,-1,4,0,0,'star')
 add('戰鬥','hit',2,0,0,0,-93,'sword')
 add('生存','guard',2,0,1,0,93,'shield')
 add('尋寶','coin',2.5,0,2,-93,0,'gem')
 add('解謎','seconds',1,0,3,93,0,'book')
 function branch(parent,name,angle,rows){
   const {cat,glyph}=nodes[parent],rad=angle*Math.PI/180
   const pos=r=>[Math.cos(rad)*r,Math.sin(rad)*r]
   branches.push([name,...pos(angle%180===0?348:331),cat,nodes.length])
   rows.forEach(([n,t,v],i)=>add(n,t,v,i?nodes.length-1:parent,cat,...pos(156+i*65),({精準:'target',靈巧:'wind',探寶:'compass',慧心:'light'})[name]||glyph))
 }
 branch(1,'強襲',-120,[['磨鋒','normal',2],['破陣','skill',2],['勇者之刃','boss',2.5]])
 branch(1,'精準',-60,[['瞄準','crit',1],['弱點洞察','power',4],['鷹眼','fresh',4]])
 branch(2,'守護',120,[['鐵壁','block',2.5],['堅韌','heal',3],['不屈之盾','regen',.2]])
 branch(2,'靈巧',60,[['輕步','avoid',1],['流風','spd',2],['幻影步','roll',4]])
 branch(3,'探寶',180,[['聚財','mobcoin',4],['鑑定','quality',1.5],['黃金羅盤','drop',2]])
 branch(4,'慧心',0,[['靜思','quizHeal',2],['靈光','energy',.2],['博學之眼','wise',3]])
 const compass=nodes.findIndex(n=>n.name==='黃金羅盤')
 const icons={
 target:'M-12 0A12 12 0 1 0 12 0A12 12 0 1 0 -12 0 M-16 0H-6 M16 0H6 M0 -16V-6 M0 16V6 M-2 0A2 2 0 1 0 2 0A2 2 0 1 0 -2 0',
 wind:'M-13 -5H4C15 -5 11 -18 4 -12 M-16 1H10Q17 0 13 -5 M-10 7H4C13 7 9 17 3 13',
 compass:'M-14 0A14 14 0 1 0 14 0A14 14 0 1 0 -14 0 M8 -9L-3 -3L-8 9L3 3Z M-3 -3L3 3',
 light:'M-5 6C-5 2 -11 1 -11 -6A11 10 0 0 1 11 -6C11 1 5 2 5 6ZM-4 11H4M-2 15H2M0 6V0L-4 -4M0 0L4 -4',
 star:'M0 -19L4 -5L16 0L4 5L0 19L-4 5L-16 0L-4 -5Z M-11 -11L11 11M11 -11L-11 11',
 sword:'M-6 2L8 -12L14 -14L12 -7L-2 6ZM-11 0L0 11M-5 5L-13 13M-15 10L-10 15',
 shield:'M0 -14Q6 -9 13 -9Q14 7 0 15Q-14 7 -13 -9Q-6 -9 0 -14ZM0 -8V8M-6 -2H6',
 gem:'M-15 -4L-8 -12H8L15 -4L0 14ZM-15 -4H15M-7 -4L0 -12L7 -4L0 14Z',
 book:'M0 -7Q-7 -12 -14 -10V10Q-6 8 0 13Q6 8 14 10V-10Q7 -12 0 -7V13M4 -3L10 -5M-10 -5L-4 -3'}
 const amt=(k,v)=>(k==='roll'?' −':' +')+Number(v.toFixed(2))+(k==='seconds'?' 秒':k==='energy'||k==='spd'?' 點':'%')
 const desc=(k,v)=>stats[k]+amt(k,v)
 /* ★ T1218gh 老師 12-28「天賦星盤用公開測試版沒有儲存，每次都要重新點」：lim＝最多算幾點(算加成時用目前的星點數)。
    以前打開星盤也用這個上限，但重新開遊戲時星點數還沒算好(0) ⇒ 存好的星全被濾掉、看起來沒存，再點一顆就把舊的蓋掉。打開星盤改成不設上限，存檔裡有的全部讀出來 */
 function read(a,lim){
   if(lim==null)lim=quota
   const picked=[]
   if(Array.isArray(a))for(const id of a){
     if(picked.length>=lim)break
     if(rank(picked,id)<maxLevel&&Number.isInteger(id)&&nodes[id]&&(id===0||picked.includes(nodes[id].parent)))picked.push(id)
   }
   return picked
 }
 function rank(set,id){return set.filter(x=>x===id).length}
 function sum(set){
   const totals={}
   for(const i of set){const {type,val}=nodes[i];totals[type]=(totals[type]||0)+val}
   if(set.includes(compass))totals.compass=1
   return totals
 }
 const cache=new WeakMap()
 function bonus(w,k){
   if(!w?.talentStars)return 0
   let c=cache.get(w)
   refreshQ();if(c?.src!==w.talentStars||c.q!==quota){c={src:w.talentStars,q:quota,t:sum(read(w.talentStars))};cache.set(w,c)}
   return c.t[k]||0
 }
 // 靜態花窗與軌道只畫一次。調整星點時僅更新連線與琺瑯星石。
 function sky(){
   let h=`<defs>
   <linearGradient id="mzBrass" x2=".3" y2="1"><stop stop-color="#fff7c2"/><stop offset=".32" stop-color="#dcaf60"/><stop offset=".55" stop-color="#896036"/><stop offset=".82" stop-color="#f4d38b"/><stop offset="1" stop-color="#c4904b"/></linearGradient>
   <radialGradient id="mzSky"><stop stop-color="#194854"/><stop offset=".7" stop-color="#082336"/><stop offset="1" stop-color="#041424"/></radialGradient>
   <radialGradient id="mzGlass" cx=".34" cy=".2" r=".84"><stop stop-color="#fff" stop-opacity=".42"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".95" stop-opacity=".5"/></radialGradient>
   <radialGradient id="mzHalo"><stop stop-color="#fffdd0"/><stop offset=".6" stop-color="#f9bf59" stop-opacity=".55"/><stop offset="1" stop-color="#f7b83c" stop-opacity="0"/></radialGradient>
   <g id="mzPetal" stroke="url(#mzBrass)" stroke-width="1.25" fill="none">
     <path d="M0 -58 C40 -120 153 -153 90 -242 Q48 -298 0 -344 Q-48 -298 -90 -242 C-153 -153 -40 -120 0 -58Z" fill="#155361" fill-opacity=".25"/>
     <path d="M0 -78 Q63 -163 68 -196 C90 -260 0 -263 0 -330 C0 -263 -90 -260 -68 -196 Q-63 -163 0 -78Z"/>
     <path d="M0 -110 Q-7 -198 -46 -216 C-60 -222 -62 -241 -45 -247 C-17 -255 -15 -222 -32 -226 Q-40 -228 -34 -235 M0 -110 Q7 -198 46 -216 C60 -222 62 -241 45 -247 C17 -255 15 -222 32 -226 Q40 -228 34 -235"/>
     <path d="M0 -119 Q-24 -217 0 -264 Q24 -217 0 -119 M0 -279 Q-13 -292 0 -313 Q13 -292 0 -279" fill="#45b3a4" fill-opacity=".43"/>
     <path d="M0 -278V-125 M-24 -175Q-93 -195 -10 -267 M24 -175Q93 -195 10 -267"/>
     <path d="M0 -157L7 -183L0 -199L-7 -183Z" fill="#ebc781"/>
   </g>
   <path id="mzRay" d="M0 -351 L6 -336 L0 -316 L-6 -336Z" stroke="#f8cf87" fill="#368484"/>
   </defs><circle r="359" fill="url(#mzSky)" fill-opacity=".93"/>`
   let seed=83
   const random=()=>((seed=seed*16807%2147483647)/2147483647)
   for(let i=0;i<175;i++)h+='<circle cx="'+(random()*740-370)+'" cy="'+(random()*720-360)+'" r="'+(.4+random()*1.2)+'" opacity="'+(.35+random()*.6)+'" fill="#ffedbe"/>'
   for(let i=0;i<6;i++)h+='<use href="#mzPetal" transform="rotate('+i*60+')" opacity=".68"/>'
   for(const r of [54,86,93,159,227,295,306,333,342,356,360])h+='<circle r="'+r+'" stroke="url(#mzBrass)" stroke-width="'+(r===356||r===86?3:1)+'" fill="none" stroke-opacity="'+(r>300?.9:.5)+'" stroke-dasharray="'+(r===306?'1 6':'none')+'"/>'
   for(let i=0;i<144;i++)h+='<path transform="rotate('+i*2.5+')" d="M0 -343V-'+(i%4?348:353)+'" stroke="#ffda91" opacity=".7"/>'
   for(let i=0;i<12;i++)h+='<use href="#mzRay" transform="rotate('+(i*30+15)+')"/>'
   for(const [name,x,y,c] of branches)h+='<g transform="translate('+x+' '+y+')"><path d="M-33 0 Q-27 -6 -25 -17 Q0 -23 25 -17 Q27 -6 33 0 Q27 6 25 17 Q0 23 -25 17 Q-27 6 -33 0Z" fill="#061c2a" stroke="url(#mzBrass)" stroke-width="2"/><text y="8" text-anchor="middle" font-size="23" font-weight="bold" fill="'+colors[c]+'">'+name+'</text></g>'
   return h
 }
 function jewel(i,r,c,lit,sel,glyph){
   let art=lit?'<circle class="stGlow" r="'+(r+19)+'" fill="url(#mzHalo)"/>':sel?'<circle r="'+(r+17)+'" fill="url(#mzHalo)"/>':''
   if(i===0||sel)for(let j=0;j<8;j++)art+='<path transform="rotate('+(j*45)+')" d="M0 -'+(r+13)+'l7 17h-14Z" stroke="#ffebac" fill="#cc9750"/>'
   art+='<circle r="'+(r+3)+'" fill="url(#mzBrass)" stroke="#3c291f"/><circle r="'+r+'" fill="'+(lit?c:'#0a1c30')+'" stroke="'+(sel?'#fff9cc':'#392418')+'" stroke-width="2"/>'
   art+='<circle r="'+(r-3)+'" fill="'+c+'" fill-opacity="'+(lit?1:.25)+'" stroke="'+c+'"/><circle r="'+(r-3)+'" fill="url(#mzGlass)"/>'
   return art+'<path d="'+icons[glyph]+'" transform="scale('+(i===0?1.39:1)+')" stroke="'+(lit?'#192337':c)+'" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke-width="2.6"/>'
 }
 function open(w,save,modal,close,sfx){
   const snd=(n,v)=>{try{if(sfx)sfx(n,v);else if(window.advSfx)window.advSfx(n,v)}catch(e){}}
   refreshQ(1);let set=read(w.talentStars,1/0),focus=0,confirming=false,zoom=1
   const style=`<style>
   #mbox.mzStars{box-sizing:border-box;width:calc(98vw / var(--uk,1))!important;height:calc(96vh / var(--uk,1))!important;height:calc(96dvh / var(--uk,1))!important;max-width:calc(1560px / var(--uk,1))!important;max-height:calc(98vh / var(--uk,1))!important;overflow:hidden!important;padding:0!important;border:1px solid #b99961!important;border-radius:20px;background:linear-gradient(110deg,#051526,#183f46,#071927)!important;text-align:left;color:#f6efdc;text-shadow:none;font:600 calc(clamp(15px,2.1vmin,25px) / var(--uk,1))/1.45 system-ui,sans-serif;display:flex;flex-direction:column}
   .mzStars *{box-sizing:border-box}
   .mzStars header,.mzStars footer,.mzStars .stRow{display:flex;gap:.5em;align-items:center;justify-content:space-between}
   .mzStars header{padding:.45em max(110px,10vw) .45em 1em;border-bottom:1px solid #ddbb7055;background:linear-gradient(90deg,#051a24,#164653,#051a24)}
   .mzStars strong{font-size:1.4em;color:#ffe5a1;letter-spacing:.06em}
   .mzStars button{cursor:pointer;font:inherit;line-height:1.25;padding:.5em .75em;min-height:36px;color:#fff4d1;background:#102d37;border:1px solid #c49f69;border-radius:.6em}
   .mzStars button:disabled{opacity:.58;cursor:default}
   .mzStars button:not(:disabled):hover,.mzStars button:focus-visible{outline:2px solid #ffedac}
   .mzStars .stMain{display:grid;grid-template-columns:minmax(0,1fr) 32%;min-height:0;flex:1}
   .mzStars .stView{position:relative;min-height:0;overflow:hidden;background:#041525 url("../muzha-test/img/astral_iris.webp") center/100% 100% no-repeat}
   .mzStars header strong,.mzStars .stInfo strong,.mzStars svg text{font-family:"Noto Serif TC","PMingLiU",serif;font-weight:900}
   .mzStars .stInfo strong{display:block;margin:.18em auto}.mzStars .stRank{letter-spacing:.2em;color:#77908d;margin-bottom:.3em}.mzStars .stRank b{color:#ffe39c;text-shadow:0 0 .5em #febe48}
   .mzStars .stPan{width:100%;height:100%;overflow:auto;overscroll-behavior:contain;touch-action:pan-x pan-y;scrollbar-width:none}
   .mzStars svg{display:block;width:100%;height:100%;user-select:none}
   .mzStars .stPoint{cursor:pointer;outline:none}
   .mzStars .stGlow{transform-box:fill-box;transform-origin:center;animation:stGlow 2.4s ease-in-out infinite}
   @keyframes stGlow{0%,100%{opacity:.55;transform:scale(.92)}50%{opacity:1;transform:scale(1.12)}}
   @media(prefers-reduced-motion:reduce){.mzStars .stGlow{animation:none}}
   .mzStars .stPoint:focus-visible circle,.mzStars .stPoint:hover circle{stroke:white}
   .mzStars .stZoom{position:absolute;bottom:4px;right:6px;display:flex;gap:4px}
   .mzStars aside{background:radial-gradient(ellipse at top,#164652,transparent 75%),#041b25;border-left:1px solid #b89356;padding:1em;min-height:0;overflow:auto;touch-action:pan-y}
   .mzStars .stInfo{text-align:center;border:1px solid #cea975;border-radius:42px 42px 12px 12px;padding:1em .8em;margin-bottom:.6em;background:radial-gradient(ellipse at top,#284e58,#071d28);box-shadow:inset 0 0 0 4px #0b2432,inset 0 0 0 5px #ba995655}
   .mzStars .stNote{color:#b6c9e6;font-size:.9em;margin:.45em 0}
   .mzStars .stGold{color:#302004;background:linear-gradient(#ffeeb2,#edb650);border:1px solid #fff0ae;font-weight:900;width:100%}
   .mzStars footer{padding:.55em 0}
   .mzStars .stRow{padding:.24em 0;border-bottom:1px solid #8196bd38}
   .mzStars .stRow b{color:#91e5d6}
   @media(orientation:portrait){.mzStars .stMain{grid-template-columns:1fr;grid-template-rows:58% 42%}.mzStars aside{padding:.5em 1em;border-top:1px solid #8196bd}.mzStars header{padding:.35em;padding-right:82px;font-size:clamp(11px,3vw,15px)}.mzStars strong{font-size:1.12em}}
   @media(max-height:520px){.mzStars aside{padding:.4em}.mzStars .stInfo{padding:.42em}.mzStars header{padding:2px 100px 2px 8px}.mzStars .stMain{grid-template-columns:62% 38%}.mzStars .stZoom button{padding:.2em .4em}}
   </style>`
   modal(style+'<header><button id="stExit">‹ 返回</button><strong>✧ 天賦星盤 ✧</strong><span id="stLeft"></span></header><div class="stMain"><div class="stView"><div class="stPan"><svg viewBox="-384 -370 768 740" aria-label="天賦星盤">'+sky()+'<g id="stNodes"></g><g id="stFx" pointer-events="none"></g></svg></div><div class="stZoom"><button aria-label="縮小" id="stMinus">−</button><button id="stFit">全景</button><button aria-label="放大" id="stPlus">＋</button></div></div><aside id="stSide"></aside></div>')
   const $=id=>document.getElementById(id),box=$('mbox'),pan=box.querySelector('.stPan'),svg=pan.firstChild
   box.classList.add('mzStars')
   $('stExit').onclick=close
   function scale(z){
     const x=(pan.scrollLeft+pan.clientWidth/2)/pan.scrollWidth,y=(pan.scrollTop+pan.clientHeight/2)/pan.scrollHeight
     zoom=Math.max(1,Math.min(3,z))
     svg.style.width=svg.style.height=zoom*100+'%'
     pan.scrollLeft=x*pan.scrollWidth-pan.clientWidth/2;pan.scrollTop=y*pan.scrollHeight-pan.clientHeight/2
   }
   $('stMinus').onclick=()=>scale(zoom-.5);$('stPlus').onclick=()=>scale(zoom+.5);$('stFit').onclick=()=>scale(1)
   let start
   pan.onpointerdown=e=>{if(e.pointerType==='mouse'&&zoom>1)start=[e.clientX,e.clientY,pan.scrollLeft,pan.scrollTop]}
   pan.onpointermove=e=>{if(start&&e.buttons===1){const dx=e.clientX-start[0],dy=e.clientY-start[1];if(Math.hypot(dx,dy)>5){pan.setPointerCapture(e.pointerId);pan.scrollLeft=start[2]-dx;pan.scrollTop=start[3]-dy}}}
   pan.onpointerup=pan.onpointercancel=()=>start=null
   function update(next){
     const old=w.talentStars;w.talentStars=[...next]
     if(save()===false){w.talentStars=old;return}
     set=next;confirming=false;draw()
   }
   function burst(i,big){
     const n=nodes[i],c=colors[n.cat],r=i===0?33:i<5?27:23,fx=$('stFx');if(!fx)return
     let h='<g transform="translate('+n.x+' '+n.y+')"><circle r="'+(r+4)+'" fill="url(#mzHalo)" opacity="0"><animate attributeName="r" values="'+(r)+';'+(r+(big?95:60))+'" dur=".9s" fill="freeze"/><animate attributeName="opacity" values="1;0" dur=".9s" fill="freeze"/></circle>'
     h+='<circle r="'+r+'" fill="none" stroke="'+c+'" stroke-width="5"><animate attributeName="r" values="'+r+';'+(r+(big?120:75))+'" dur=".8s" fill="freeze"/><animate attributeName="stroke-width" values="6;0" dur=".8s" fill="freeze"/></circle>'
     h+='<circle r="'+r+'" fill="none" stroke="#fff6c8" stroke-width="3"><animate attributeName="r" values="'+r+';'+(r+(big?80:48))+'" dur=".6s" begin=".12s" fill="freeze"/><animate attributeName="opacity" values="1;0" dur=".6s" begin=".12s" fill="freeze"/></circle>'
     const k=big?14:10
     for(let j=0;j<k;j++){const a=j/k*Math.PI*2,d=r+(big?70:46),x=Math.cos(a)*d,y=Math.sin(a)*d
       h+='<path d="M0 -6L1.8 -1.8L6 0L1.8 1.8L0 6L-1.8 1.8L-6 0L-1.8 -1.8Z" fill="'+(j%2?'#fff3b0':c)+'"><animateTransform attributeName="transform" type="translate" values="0 0;'+x.toFixed(1)+' '+y.toFixed(1)+'" dur=".85s" fill="freeze"/><animate attributeName="opacity" values="1;1;0" dur=".85s" fill="freeze"/></path>'}
     h+='</g>'
     const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=h;fx.appendChild(g)
     try{svg.setCurrentTime&&g.querySelectorAll('animate,animateTransform').forEach(a=>a.beginElement&&a.beginElement())}catch(e){}
     setTimeout(()=>g.remove(),1300)
   }
   function draw(){
     const a=nodes[focus],lv=rank(set,focus),on=lv>=maxLevel,ready=i=>i===0||set.includes(nodes[i].parent)
     refreshQ(1);$('stLeft').textContent='可用星點 '+Math.max(0,quota-set.length)+' / '+quota+'（英雄每練到 5 級 +1）'
     let lines='',dots=''
     nodes.forEach(({x,y,cat,parent,glyph,name},i)=>{
       const c=colors[cat],lit=set.includes(i),sel=focus===i,p=nodes[parent],r=i===0?33:i<5?27:23
       if(p)lines+='<path d="M'+p.x+' '+p.y+' L'+x+' '+y+'" stroke="'+(lit?c:ready(i)?'#ffe5ae':'#c2985f')+'" stroke-width="'+(lit?6:3)+'" stroke-dasharray="'+(lit||ready(i)?'none':'4 4')+'"/>'
       
       dots+='<g class="stPoint" opacity="'+(lit||ready(i)||sel?1:.92)+'" role="button" tabindex="0" aria-label="'+name+' '+rank(set,i)+' 級'+'" data-star="'+i+'" transform="translate('+x+' '+y+')">'+
       jewel(i,r,c,lit,sel,glyph)+
       (lit?'<rect x="7" y="-34" width="26" height="23" rx="9" fill="#10162c" stroke="'+c+'"/><text x="20" y="-16" font-size="19" text-anchor="middle" fill="'+c+'">'+rank(set,i)+'</text>':'')+
       (i>0&&i<5?'<text y="51" text-anchor="middle" font-size="21" fill="'+c+'" stroke="#0b1432" stroke-width="5" paint-order="stroke">'+name+'</text>':'')+'</g>'
     })
     $('stNodes').innerHTML=lines+dots
     $('stNodes').querySelectorAll('g').forEach(g=>{
       g.onclick=()=>{focus=+g.dataset.star;confirming=false;draw()}
       g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();g.onclick();$('stTake').focus()}}
     })
     const hint=on?'已滿級':!ready(focus)?'先點亮「'+nodes[a.parent].name+'」':set.length>=quota?'星點已用完：任何英雄升到 5、10、15…級，就多 1 點':lv?'升至 '+(lv+1)+' 級 · 1 星點':'點亮 · 1 星點'
     const totals=Object.entries(sum(set)).filter(([k])=>k!=='compass').map(([k,v])=>'<div class="stRow">'+stats[k]+'<b>'+amt(k,v)+'</b></div>').join('')
     $('stSide').innerHTML='<div class="stInfo"><strong style="color:'+colors[a.cat]+'">'+a.name+'</strong><div class="stRank"><b>'+ '✦'.repeat(lv)+'</b>'+'✧'.repeat(maxLevel-lv)+'　'+lv+'/5</div><div>'+desc(a.type,a.val*lv)+(on?'':' →'+amt(a.type,a.val*(lv+1)))+'</div>'+(notes[a.type]?'<div class="stNote">'+notes[a.type]+'</div>':'')+'<div class="stNote">'+(focus===0?'中央基本屬性':nodes[a.parent].name+' → '+a.name)+'</div><button class="stGold" id="stTake" '+(on||!ready(focus)||set.length>=quota?'disabled':'')+'>'+hint+'</button></div><footer>共用加成<button id="stReset" '+(!set.length?'disabled':'')+'>免費重置</button></footer>'+(confirming?'<div class="stInfo">退還全部 '+set.length+' 點？<footer><button id="stNo">取消</button><button id="stYes">確認重置</button></footer></div>':'')+(focus===compass||set.includes(compass)?'<div class="stNote">黃金羅盤 Lv.1 起，另外顯示附近寶箱名牌，並在大小地圖標出已探索區的未開寶箱。</div>':'')+(totals||'<div class="stNote">從初始之星出發。每顆星升到 1 級，就能沿金線點亮下一顆。</div>')+'<div class="stNote">單人探索時，天賦隨你切換到目前操作的英雄。AI 隊友不套用。</div>'
     $('stTake').onclick=()=>{if(!on&&ready(focus)&&set.length<refreshQ(1)){const f=focus,n=set.length;update([...set,f]);if(set.length>n){const top=rank(set,f)>=maxLevel;burst(f,top||f===0);snd(top?'sfx-level-up':'sfx-reward-energy',.6)}}}
     $('stReset').onclick=()=>{confirming=!confirming;draw();$('stYes')?.scrollIntoView({block:'nearest'})}
     if(confirming){$('stNo').onclick=()=>{confirming=false;draw()};$('stYes').onclick=()=>{focus=0;update([])}}
   }
   draw()
 }
 /* 還沒用掉的星點(茶館按鈕右上角紅點用)；全部點滿就算 0 */
 function left(w){refreshQ(1);const n=read(w?.talentStars,1/0).length;return n>=nodes.length*maxLevel?0:Math.max(0,quota-n)}
 return {open,bonus,left}
})()
