// Only serve trial media that passed the pack integrity check.
importScripts('./pack-list.js?v=T1218aa')
const entries=new Map(self.MZ_PACK.map(([path,,hash])=>{
 const url=new URL('../'+path,self.location.href)
 return [decodeURIComponent(url.pathname),url.href+'?mzpack='+hash]
}))
self.oninstall=e=>e.waitUntil(self.skipWaiting())
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 const req=e.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==location.origin||url.searchParams.has('mzpack'))return
 let key
 try{key=entries.get(decodeURIComponent(url.pathname))}catch{return}
 if(!key)return
 e.respondWith(media(req,key).catch(()=>fetch(req)))
}
async function media(req,key){
 const hit=await caches.match(key,{cacheName:'lxps-mini-muzha-pack-v1'})
 if(!hit)return fetch(req)
 const range=req.headers.get('Range')
 if(!range)return hit
 const m=/^bytes=(\d+)-(\d*)$/.exec(range)
 if(!m)return fetch(req)
 const data=await hit.blob(),start=Number(m[1]),end=m[2]?Math.min(Number(m[2]),data.size-1):data.size-1
 if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+data.size}})
 return new Response(data.slice(start,end+1),{status:206,headers:{
 'Content-Type':data.type,'Accept-Ranges':'bytes','Content-Length':String(end-start+1),
 'Content-Range':'bytes '+start+'-'+end+'/'+data.size
 }})
}