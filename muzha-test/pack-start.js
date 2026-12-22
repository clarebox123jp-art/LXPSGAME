// Keep scroll offsets across synchronous panel rebuilds, even if rows change.
window.mzScroll=function(root){
 const saved=[]
 if(root)for(const el of [root,...root.querySelectorAll('*')]){
  if(!el.scrollTop&&!el.scrollLeft)continue
  const sel=el===root?'':el.id?'#'+CSS.escape(el.id):el.classList.length?'.'+CSS.escape(el.classList[0]):el.localName
  const index=sel?Array.from(root.querySelectorAll(sel)).indexOf(el):0
  saved.push([sel,index,el.scrollTop,el.scrollLeft])
 }
 return ()=>{
  for(const [sel,index,y,x] of saved){
   const node=sel?root.querySelectorAll(sel)[index]:root
   if(node){node.scrollTop=y;node.scrollLeft=x}
  }
 }
}

/* ★ 12-20 老師：下載畫面標題補完整遊戲名稱＋主遊戲那隻轉圈圈的貓咪(根目錄 貓咪讀取中.gif，透明底) */
const MZ_LOAD_CAT=new URL('../%E8%B2%93%E5%92%AA%E8%AE%80%E5%8F%96%E4%B8%AD.gif',(document.currentScript&&document.currentScript.src)||location.href).href
window.mzPrepare=async function(host){
 host.innerHTML='<section style="width:min(84vw,520px);color:#fff4cb;text-align:center;line-height:1.6"><img src="'+MZ_LOAD_CAT+'" alt="" width="120" height="120" style="display:block;margin:0 auto 6px;width:120px;height:120px" onerror="this.remove()"><strong style="display:block;font-size:1.35em">小英雄大對抗ARPG版<br>幻境迷宮・動作冒險</strong><p role="status">正在檢查遊戲資源…</p><progress hidden style="width:100%;accent-color:#efbb51"></progress><p><button hidden style="padding:12px 24px;border-radius:24px;border:0;background:#ffd575;color:#38250e;font:inherit;font-weight:bold"></button></p></section>'
 const label=host.querySelector('p'),bar=host.querySelector('progress'),btn=host.querySelector('button')
 /* ★ T1218dr 老師 12-22：下載畫面小貓換代表英雄走路小人(各種動作，同幻境首頁)；小人圖載不到就照舊小貓 */
 try{const cat=host.querySelector('img'),go=()=>{try{window.LXPSWaitHero&&cat&&cat.parentNode&&window.LXPSWaitHero.replaceImg(cat,{size:150})}catch(_){}}
  if(window.LXPSWaitHero)go();else{const s=document.createElement('script');s.src=new URL('lxps_wait_hero.js?v=T1218dr',MZ_LOAD_CAT).href;s.onload=go;document.head.appendChild(s)}}catch(_){}
 // ★ T1218ak 12-19 老師手機卡在「需要下載 0.0 MB／補齊遊戲資源」：下載畫面不能變死路 ⇒ 第二顆「先進入遊戲」(缺的檔案改線上讀)，失敗時列出檔名
 const alt=btn.cloneNode(false);alt.hidden=true;alt.style.cssText=(btn.getAttribute('style')||'')+';margin-left:10px;opacity:.85';btn.after(alt);const failNames=[]
 function ask(msg,action,skip){
  label.textContent=msg
  btn.textContent=action
  btn.hidden=false
  alt.hidden=!skip;if(skip)alt.textContent=skip
  return new Promise(resolve=>{btn.onclick=()=>{btn.hidden=alt.hidden=true;resolve(false)};alt.onclick=()=>{btn.hidden=alt.hidden=true;resolve(true)}})
 }
 const mb=n=>(n/1e6).toFixed(1)+' MB'
 async function start(){
  if(!window.MZ_PACK?.length)throw Error('無法取得資源清單')
  if(!window.isSecureContext||!navigator.serviceWorker||!window.caches||!crypto.subtle){
   await ask('此環境無法保存完整資源。請使用 HTTPS 試玩網址，或暫時使用線上模式。','繼續線上試玩')
   return
  }
  const worker=new URL('pack-worker.js',location.href)
  await navigator.serviceWorker.register(worker.href,{scope:new URL('./',location.href).href,updateViaCache:'none'})
  for(let i=0;navigator.serviceWorker.controller?.scriptURL!==worker.href;i++){
   if(i>=100)throw Error('資源服務未啟動')
   await new Promise(resolve=>setTimeout(resolve,100))
  }
  const cache=await caches.open('lxps-mini-muzha-pack-v1')
  const stored=new Set((await cache.keys()).map(r=>r.url))
  const all=window.MZ_PACK.map(([file,size,hash])=>[new URL('../'+file,location.href).href+'?mzpack='+hash,size,hash])
  const pending=all.filter(([url])=>!stored.has(url))
  const sum=rows=>rows.reduce((s,r)=>s+r[1],0)
  const total=sum(all),left=sum(pending)
  if(left){
   if(await ask('需要下載 '+mb(left)+'，建議使用 Wi-Fi。請保持畫面開啟，中斷後可接續下載。',stored.size?'補齊遊戲資源':'下載完整資源',stored.size&&left<20e6?'先進入遊戲':''))return
   bar.hidden=false;bar.max=total;bar.value=total-left
   // Group only complete, missing sets. Partial downloads resume file by file.
   const missing=new Set(pending),jobs=[]
   // ★ T1218dp 12-22 老師「下載變慢」：合併包自己記住打包時的長度/雜湊(tools/mz_packs.js 產生)。
   //   依包內記錄切開，只存和目前清單一樣、而且還沒下載的檔；包裡少數檔案改版不再整包作廢、也不白下載。
   //   還沒下載又可用的部分不到包大小的 6 成就不下載這包，改單檔下載。
   const byFile=new Map(window.MZ_PACK.map((r,i)=>[r[0],all[i]]))
   for(const [id,list] of window.MZ_PARTS||[]){
    if(!Array.isArray(list)||typeof list[0]!=='object')continue
    let size=0,use=0;const segs=list.map(([file,n,h])=>{size+=n;const row=byFile.get(file);const ok=row&&row[2]===h&&row[1]===n&&missing.has(row);if(ok)use+=n;return [ok?row:null,n]})
    if(!use||use<size*.6)continue
    for(const [row] of segs)if(row)missing.delete(row)
    jobs.push([new URL('packs/'+id+'.bin',location.href).href,segs,size])
   }
   const singles=Array.from(missing).sort((a,b)=>a[1]-b[1])
   let count=all.length-pending.length,failed=0,quota=false,done=total-left
   let lastPaint=0,packed=true
   const started=performance.now()
   function progress(force=false){
    const now=performance.now()
    if(!force&&now-lastPaint<160)return
    lastPaint=now;bar.value=done
    const speed=(done-total+left)/Math.max(1,(now-started)/1000)
    label.textContent='已完成 '+mb(done)+' / '+mb(total)+(speed?'　'+mb(speed)+'/秒':'')
   }
   progress(true)
   // Measure only real pack requests. Safari may not expose navigator.connection.
   const net=navigator.connection,low=net?.saveData||navigator.deviceMemory<=2
   const ceiling=low?4:12
   let limit=low||/2g|3g/.test(net?.effectiveType||'')?3:8
   let since=started,received=0,elapsed=0,samples=0,prior=0
   function measure(bytes,ms,error){
    const now=performance.now()
    received+=bytes;elapsed+=ms;samples++
    if(!error&&now-since<1000)return
    const rate=received/Math.max(.001,(now-since)/1000),avg=elapsed/samples
    if(error||avg>3200||rate<500000||prior&&rate<prior*.6)limit=Math.max(2,limit-2)
    else if(avg<1500&&rate>=1500000)limit=Math.min(ceiling,limit+2)
    prior=rate;received=elapsed=samples=0;since=now
   }
   async function read(url){
    const began=performance.now()
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),60000)
    try{
     const res=await fetch(url,{cache:'no-store',signal:ctrl.signal})
     if(!res.ok){if(res.status===404&&url.endsWith('.bin'))packed=false;throw Error(res.status)}
     const bytes=await res.arrayBuffer()
      measure(bytes.byteLength,performance.now()-began,false)
      return [bytes,res.headers.get('Content-Type')]
     }catch(err){measure(0,performance.now()-began,true);throw err
    }finally{clearTimeout(timer)}
   }
   async function save([url,size,hash],bytes,type){
    // 本機 Windows 檢出為 CRLF，網站的 JS 使用 Git 的 LF。正規化後仍核對長度與完整雜湊前綴。
    if(bytes.byteLength!==size&&/\/(adv_quiz_db|tw_encounters)\.js$/.test(new URL(url).pathname)){
     const text=new TextDecoder('utf-8',{ignoreBOM:true,fatal:true}).decode(bytes)
     bytes=new TextEncoder().encode(text.replace(/\r\n/g,'\n'))
    }
    if(bytes.byteLength!==size)throw Error('長度不符')
    const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
    const code=Array.from(digest.slice(0,12),b=>b.toString(16).padStart(2,'0')).join('')
    if(code!==hash)throw Error('檔案版本不同')
    await cache.put(url,new Response(bytes,{headers:{'Content-Type':type||'application/octet-stream'}}))
    count++;done+=size;progress()
   }
   async function group(){
    {
     const [url,segs,size]=jobs.pop()
     const rows=segs.map(s=>s[0]).filter(Boolean)
     let i=0,offset=0
     try{
      if(!packed){singles.push(...rows);return}
      const [buffer]=await read(url)
      if(buffer.byteLength!==size)throw Error('分包長度不符')
      for(;i<segs.length&&!quota;i++){
       const [row,n]=segs[i]
       if(row){
        const ext=new URL(row[0]).pathname.split('.').pop()
        const type={webp:'image/webp',png:'image/png',mp3:'audio/mpeg',m4a:'audio/mp4',gif:'image/gif',jpg:'image/jpeg',json:'application/json',js:'application/javascript'}[ext]
        try{await save(row,new Uint8Array(buffer,offset,n),type)}catch(e){if(e.name==='QuotaExceededError')throw e;singles.push(row)}
       }
       offset+=n
      }
     }catch(err){
      if(err.name==='QuotaExceededError')quota=true
      else singles.push(...segs.slice(i).map(s=>s[0]).filter(Boolean))
     }
    }
   }
   async function single(){
    {
     const row=singles.pop()
     try{
      const [bytes,type]=await read(row[0])
      await save(row,bytes,type)
     }catch(err){
      failed++;if(err.name==='QuotaExceededError')quota=true;if(failNames.length<3)failNames.push(decodeURIComponent(new URL(row[0]).pathname.split('/').pop())+'（'+(err.message||err.name)+'）')
      console.warn('迷宮資源下載失敗',row[0],err)
     }
    }
   }
   // No cancellation when shrinking the pool. Let current writes finish first.
   await new Promise((resolve,reject)=>{
    let active=0,groups=0
    function pump(){
     while(active<limit&&!quota&&failed<8){
      const batch=jobs.length&&groups<Math.min(4,Math.ceil(limit/3))
      if(!batch&&!singles.length)break
      active++
      if(batch)groups++
      const task=batch?group():single()
      task.then(()=>{active--;if(batch)groups--;pump()},reject)
     }
     if(!active)resolve()
    }
    pump()
   })
   progress(true)
   if(quota||count!==all.length)throw Error(quota?'儲存空間不足，請先清出空間':'還有 '+(all.length-count)+' 個檔案未完成，請確認網路')
  }
  for(const [url] of all)stored.delete(url)
  for(const url of stored)await cache.delete(url)
 }
 for(;;){
  try{await start();break}
  catch(e){
   if(!window.MZ_PACK?.length){await ask('資源清單讀取失敗','重新載入');location.reload();return new Promise(()=>{})}
   window.__mzPackFail=(e.message||'')+' '+failNames.join('、')
   if(await ask((e.message||'下載未完成')+(failNames.length?'：'+failNames.join('、'):''),'重新檢查並接續下載','先進入遊戲'))break
   failNames.length=0
  }
 }
 host.textContent='載入中…'
}