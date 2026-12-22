// 幻境迷宮試玩版：小檔合併包(muzha-test/packs/*.bin)產生與檢查工具
// 用法（在 repo 根目錄）：
//   node tools/mz_packs.js --check   只檢查：列出各包還能用的比例；有包低於門檻或太多小檔沒進包 ⇒ 結束碼 1
//   node tools/mz_packs.js --build   增量重打：還能用 ≥ KEEP 的包保留不動，其餘連同沒進包的小檔重新打包，並改寫 pack-list.js 的 MZ_PARTS
// 推送前必跑 --check（12-22 老師「下載變慢」：12-15 起 30 包全過期，每次白下載 59MB 再一個一個抓）
// MZ_PARTS 格式：[[包id,[[檔名,長度,雜湊24],...]],...]——每包自己記住打包當時的長度/雜湊，
// 下載端依包內記錄切開，只存和目前清單相同的檔，其餘改單檔下載；所以包裡少數檔案更新不會整包作廢。
const fs=require('fs'),path=require('path'),crypto=require('crypto')
const ROOT=process.cwd(),LIST=path.join(ROOT,'muzha-test/pack-list.js'),DIR=path.join(ROOT,'muzha-test/packs')
const SMALL=100e3,CHUNK=3e6,KEEP=.85,WARN=.7,LOOSE=15e6
const self={};new Function('self',fs.readFileSync(LIST,'utf8'))(self)
const P=self.MZ_PACK,cur=new Map(P.map(r=>[r[0],r]))
function partRows(p){return typeof p[1][0]==='number'?p[1].map(i=>P[i]?[P[i][0],-1,'']:null).filter(Boolean):p[1]}
function stat(p){const rows=partRows(p);let all=0,ok=0;for(const [f,n,h] of rows){all+=Math.max(n,0);const c=cur.get(f);if(c&&c[1]===n&&c[2]===h)ok+=n}return {rows,all,ok,r:all?ok/all:0}}
const parts=(self.MZ_PARTS||[]).map(p=>[p[0],stat(p)])
const covered=new Set();for(const [,s] of parts)if(s.r>=KEEP)for(const [f,n,h] of s.rows){const c=cur.get(f);if(c&&c[1]===n&&c[2]===h)covered.add(f)}
const loose=P.filter(r=>r[1]<SMALL&&!covered.has(r[0]))
const looseB=loose.reduce((a,r)=>a+r[1],0)
const mode=process.argv[2]||'--check'
if(mode==='--check'){
 let bad=0;for(const [id,s] of parts){if(s.r<WARN){bad++;console.log('過期包',id,(s.r*100).toFixed(0)+'%')}}
 console.log('合併包',parts.length,'個；過期',bad,'個；沒進包的小檔',loose.length,'個',(looseB/1e6).toFixed(1)+'MB')
 if(bad||looseB>LOOSE){console.log('❌ 請跑 node tools/mz_packs.js --build 重打合併包');process.exit(1)}
 console.log('✅ 合併包正常');process.exit(0)
}
if(mode!=='--build'){console.log('參數只有 --check / --build');process.exit(2)}
const keep=parts.filter(([,s])=>s.r>=KEEP).map(([id,s])=>[id,s.rows])
const todo=loose.slice().sort((a,b)=>a[0]<b[0]?-1:1),made=[]
for(let i=0;i<todo.length;){
 const rows=[];let n=0;while(i<todo.length&&(n<CHUNK||!rows.length)){rows.push(todo[i]);n+=todo[i][1];i++}
 const buf=Buffer.concat(rows.map(([f,len,h])=>{const b=fs.readFileSync(path.join(ROOT,f));if(b.length!==len||crypto.createHash('sha256').update(b).digest('hex').slice(0,24)!==h)throw Error('清單和檔案不符：'+f+'（先更新 pack-list.js 長度/雜湊）');return b}))
 const id=crypto.createHash('sha256').update(buf).digest('hex').slice(0,20)
 fs.writeFileSync(path.join(DIR,id+'.bin'),buf);made.push([id,rows.map(r=>[r[0],r[1],r[2]])])
}
const out=keep.concat(made),live=new Set(out.map(p=>p[0]+'.bin'))
let removed=0;for(const f of fs.readdirSync(DIR))if(f.endsWith('.bin')&&!live.has(f)){fs.unlinkSync(path.join(DIR,f));removed++}
let s=fs.readFileSync(LIST,'utf8');const k=s.indexOf('self.MZ_PARTS=');if(k<0)throw Error('找不到 MZ_PARTS')
s=s.slice(0,k)+'self.MZ_PARTS='+JSON.stringify(out)+';\n';fs.writeFileSync(LIST,s)
console.log('保留',keep.length,'包；新打',made.length,'包',(todo.reduce((a,r)=>a+r[1],0)/1e6).toFixed(1)+'MB；刪除舊包',removed,'個')
