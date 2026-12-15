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
   let count=all.length-pending.length,failed=0,quota=false
   function progress(){label.textContent='下載中 '+count+' / '+all.length+'　'+mb(bar.value)+' / '+mb(total)}
   progress()
   async function next(){
    while(pending.length&&!quota&&failed<8){
     const [url,size,hash]=pending.pop()
     const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),45000)
     try{
      const res=await fetch(url,{cache:'no-store',signal:ctrl.signal})
      if(!res.ok)throw Error(res.status)
      const bytes=await res.arrayBuffer()
      const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
      const code=Array.from(digest.slice(0,12),b=>b.toString(16).padStart(2,'0')).join('')
      if(bytes.byteLength!==size||code!==hash)throw Error('檔案版本不同')
      await cache.put(url,new Response(bytes,{headers:{'Content-Type':res.headers.get('Content-Type')||'application/octet-stream'}}))
      count++;bar.value+=size
      if(!(count%5)||count===all.length)progress()
     }catch(err){
      failed++;if(err.name==='QuotaExceededError')quota=true
      console.warn('迷宮資源下載失敗',url,err)
     }finally{clearTimeout(timer)}
    }
   }
   await Promise.all(Array.from({length:4},next))
   if(failed)throw Error(quota?'儲存空間不足，請先清出空間':'還有 '+(all.length-count)+' 個檔案未完成，請確認網路')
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