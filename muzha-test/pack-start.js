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

window.mzPrepare=async function(host){
 host.innerHTML='<section style="width:min(84vw,440px);color:#fff4cb;text-align:center;line-height:1.6"><strong style="font-size:1.35em">木柵秘林迷宮</strong><p role="status">正在檢查遊戲資源…</p><progress hidden style="width:100%;accent-color:#efbb51"></progress><p><button hidden style="padding:12px 24px;border-radius:24px;border:0;background:#ffd575;color:#38250e;font:inherit;font-weight:bold"></button></p></section>'
 const label=host.querySelector('p'),bar=host.querySelector('progress'),btn=host.querySelector('button')
 function ask(msg,action){
  label.textContent=msg
  btn.textContent=action
  btn.hidden=false
  return new Promise(resolve=>{btn.onclick=()=>{btn.hidden=true;resolve()}})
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
   await ask('需要下載 '+mb(left)+'，建議使用 Wi-Fi。請保持畫面開啟，中斷後可接續下載。',stored.size?'補齊遊戲資源':'下載完整資源')
   bar.hidden=false;bar.max=total;bar.value=total-left
   // Group only complete, missing sets. Partial downloads resume file by file.
   const missing=new Set(pending),jobs=[]
   for(const [id,indices] of window.MZ_PARTS||[]){
    const rows=indices.map(i=>all[i])
    if(!rows.every(row=>missing.has(row)))continue
    for(const row of rows)missing.delete(row)
    jobs.push([new URL('packs/'+id+'.bin',location.href).href,rows])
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
   async function read(url){
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),60000)
    try{
     const res=await fetch(url,{cache:'no-store',signal:ctrl.signal})
     if(!res.ok){if(res.status===404&&url.endsWith('.bin'))packed=false;throw Error(res.status)}
     return [await res.arrayBuffer(),res.headers.get('Content-Type')]
    }finally{clearTimeout(timer)}
   }
   async function save([url,size,hash],bytes,type){
    if(bytes.byteLength!==size)throw Error('長度不符')
    const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
    const code=Array.from(digest.slice(0,12),b=>b.toString(16).padStart(2,'0')).join('')
    if(code!==hash)throw Error('檔案版本不同')
    await cache.put(url,new Response(bytes,{headers:{'Content-Type':type||'application/octet-stream'}}))
    count++;done+=size;progress()
   }
   async function group(){
    while(jobs.length&&!quota&&failed<8){
     const [url,rows]=jobs.pop()
     let i=0,offset=0
     try{
      if(!packed){singles.push(...rows);continue}
      const [buffer]=await read(url)
      if(buffer.byteLength!==sum(rows))throw Error('分包長度不符')
      for(;i<rows.length&&!quota;i++){
       const row=rows[i],ext=new URL(row[0]).pathname.split('.').pop()
       const type={webp:'image/webp',png:'image/png',mp3:'audio/mpeg',m4a:'audio/mp4'}[ext]
       if(!type)throw Error('未知格式')
       await save(row,new Uint8Array(buffer,offset,row[1]),type)
       offset+=row[1]
      }
     }catch(err){
      if(err.name==='QuotaExceededError')quota=true
      else singles.push(...rows.slice(i))
     }
    }
   }
   async function single(){
    while(singles.length&&!quota&&failed<8){
     const row=singles.pop()
     try{
      const [bytes,type]=await read(row[0])
      await save(row,bytes,type)
     }catch(err){
      failed++;if(err.name==='QuotaExceededError')quota=true
      console.warn('迷宮資源下載失敗',row[0],err)
     }
    }
   }
   const low=navigator.connection?.saveData||navigator.deviceMemory<=2
   const workers=low?4:8,batches=Math.min(jobs.length,low?2:3)
   await Promise.all(Array.from({length:workers},(_,i)=>i<batches?group():single()))
   if(singles.length&&!quota&&!failed)await Promise.all(Array.from({length:workers},single))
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
   await ask(e.message||'下載未完成','重新檢查並接續下載')
  }
 }
 host.textContent='載入中…'
}