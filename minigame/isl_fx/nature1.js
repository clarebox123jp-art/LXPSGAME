/* 1d7c59a7 day maps only. Coordinates on 880x660 guide. */
(function(root){
const areas={grass:[
[[87,91,21,24],[169,91,20,17],[260,73,13,16],[351,88,18,21],[476,94,14,18],[780,95,21,19],[798,144,16,19],[569,137,24,30],[418,159,21,23],[74,186,18,26],[246,174,27,29],[325,210,20,21],[645,200,30,28],[714,204,12,19],[185,238,24,23],[122,245,22,21],[706,252,17,19],[219,294,22,24],[311,326,26,30],[726,324,20,23],[782,328,23,23],[352,368,24,32],[380,359,11,19],[116,382,17,29],[470,380,13,17],[644,373,18,16],[695,412,26,30],[782,401,15,17],[606,450,22,25],[492,488,21,28],[77,524,16,25],[109,567,26,30],[412,544,22,24],[685,553,17,28],[658,560,14,20],[732,568,23,26],[816,509,22,27],[451,590,18,23],[520,597,20,22],[38,146,10,17],[33,218,13,20],[870,240,11,21],[854,154,14,17],[864,477,13,22],[32,257,11,16]],
[[124,152,19,23],[465,137,13,17],[469,72,15,24],[674,85,20,24],[845,197,12,27],[688,201,10,17],[785,226,17,23],[331,261,11,14],[94,295,12,17],[842,260,11,21],[468,257,10,20],[40,274,10,26],[656,360,16,19],[550,367,11,14],[839,346,10,23],[164,417,10,21],[211,421,15,27],[253,409,13,20],[301,441,11,26],[78,465,13,17],[553,474,17,24],[737,500,15,21],[210,514,15,22],[298,505,12,19],[243,554,15,21],[543,555,15,20],[792,545,14,20],[596,608,18,29],[362,566,13,18],[756,567,12,20]],
[[226,66,21,36],[267,65,23,36],[491,65,22,36],[533,65,23,36],[499,242,24,35],[549,242,23,38],[596,241,23,36],[502,275,23,32],[550,275,24,33],[596,275,23,32],[15,80,21,50],[12,135,20,43],[16,193,23,45],[13,252,20,42],[20,350,26,38],[14,410,20,38],[16,469,21,44],[12,527,18,42],[863,91,20,43],[866,133,18,37],[865,195,20,44],[862,271,20,35],[863,348,22,39],[867,441,19,40],[860,576,19,39]],
[[48,630,52,91],[150,648,36,75],[232,647,45,55],[309,646,40,61],[396,647,35,54],[491,649,31,57],[555,646,34,56],[627,650,40,52],[704,658,40,80],[851,654,56,81],[145,31,35,48],[215,33,32,50],[275,30,33,42],[388,34,35,50],[486,30,27,41],[530,30,24,48],[577,34,21,33]]],
forest:[
[[617,151,10,20],[621,308,10,17],[117,273,9,14],[104,507,11,19],[118,498,9,17],[249,463,10,19],[771,354,11,16],[732,208,10,15],[385,148,8,13],[289,219,11,18],[327,222,10,17],[366,220,10,17],[580,420,11,18],[613,418,11,17],[656,417,11,18],[269,111,8,14],[148,527,11,17]],
[[204,207,16,25],[340,135,14,23],[535,166,22,30],[656,241,13,24],[690,328,17,29],[704,261,14,19],[775,222,16,27],[317,386,20,31],[172,442,19,36],[217,457,18,23],[298,453,12,29],[520,473,20,30],[330,541,27,44],[592,533,16,35],[492,580,19,31],[385,573,20,38],[128,486,17,28],[229,558,17,29],[122,227,14,33],[295,90,14,24],[490,77,16,22],[790,157,14,31]],
[[286,240,23,46],[326,240,22,46],[368,240,23,46],[575,436,23,47],[615,436,22,47],[657,436,22,47],[83,193,18,27],[186,112,22,44],[267,72,21,38],[746,122,21,33],[898,319,31,45],[97,467,18,31],[283,579,28,37],[552,560,27,38],[113,392,16,26],[615,553,28,44],[734,544,28,49],[105,242,14,30]],
[[30,54,40,68],[78,108,32,53],[145,94,39,63],[224,46,42,61],[303,29,35,53],[370,32,42,54],[490,37,39,52],[559,54,47,75],[630,46,36,55],[703,46,36,67],[790,65,43,68],[838,94,40,66],[33,162,39,60],[42,244,37,72],[81,363,33,52],[32,399,31,55],[43,449,36,53],[53,545,41,60],[111,610,45,66],[171,564,34,48],[176,631,34,56],[238,645,35,63],[317,628,42,57],[390,617,36,61],[444,612,18,30],[514,624,39,63],[578,605,37,48],[685,632,42,71],[775,580,44,67],[850,621,46,78],[851,493,33,50],[812,541,37,63],[784,482,29,47],[835,389,28,53],[859,311,27,57],[856,250,30,57],[864,184,27,48],[786,211,23,39]]]}
function prepare(key,src,w,h){
const K=w/880, H=h/660,parts=[],used=new Uint8Array(w*h)
if(!areas[key]||w*3!==h*4||src.length!==w*h*4)throw Error('day map dimensions')
const block=new Uint8Array(w*h)
function lock(x,y,r,b){for(let i=Math.max(0,Math.floor(y*H));i<Math.min(h,Math.ceil(b*H));i++)block.fill(1,i*w+Math.max(0,Math.floor(x*K)),i*w+Math.min(w,Math.ceil(r*K)))}
if(key==='forest'){
for(let [x,y] of [[44,244],[78,130],[143,97],[220,43],[266,67],[303,21],[369,26],[432,14],[487,29],[545,40],[632,33],[689,49],[729,27],[789,67],[838,92],[816,215],[851,293],[806,308],[831,398],[84,361],[54,448],[67,557],[115,603],[171,623],[237,628],[313,635],[387,617],[507,635],[579,602],[685,626],[775,610]])lock(x-24,y,x+24,y+55)
lock(198,398,317,470);lock(565,80,626,134);lock(350,296,510,333)
}else lock(136,422,302,495)
for(let group of areas[key])for(let [x,b,r,h] of group)lock(x-r,b-h*.11,x+r,b+1)
areas[key].forEach((group,g)=>group.forEach(([cx,base,rx,ht],id)=>{
let x=Math.max(0,Math.floor((cx-rx)*K)),y=Math.max(0,Math.floor((base-ht)*H)),W=Math.min(w,Math.ceil((cx+rx)*K))-x,L=Math.min(h,Math.floor(base*H))-y
let ids=[],weights=[],axis=[]
for(let j=0;j<L;j++)for(let i=0;i<W;i++){
let X=i+x,Y=j+y,u=(X/K-cx)/rx,v=(base-Y/H)/ht,r2=u*u+((v-.51)*1.91)**2
if(r2>=1||v<.11)continue
let q=Y*w+X,p=q*4,R=src[p],G=src[p+1],B=src[p+2],green=G>R*(key==="grass"&&g<2?1.11:1.045)&&G>B*1.08&&G>37,petal=g===0&&(R>145&&B>115||R>195&&R>G*1.06&&G>125&&B<125)
if(block[q]||used[q]||!(green||petal))continue
let wt=Math.min(1,(1-r2)*4)*Math.pow((v-.11)/.89,1.28)
if(wt<.014)continue
used[q]=1;ids.push(p);weights.push(wt);axis.push(u)
}
if(ids.length)parts.push({x,y,W,L,cx,base,g,id,ids:Uint32Array.from(ids),weights:Float32Array.from(weights),axis:Float32Array.from(axis)})
}))
return {key,parts,src,w,h,K,used,block}}
function sample(m,d,t,wind=1,low=false,layer=-1){
const {src,w,K}=m
for(const a of m.parts){
let {ids,weights,axis,g,cx,base,id}=a,phase=t*[2.5,3.6,1.8,1.23][g]-cx*.014+base*.006+id*.19
let gust=.77+.23*Math.sin(t*.87-cx*.008),dx=(layer<0||g===layer?wind:0)*K*[3,4.2,3.1,4.3][g]*gust*(Math.sin(phase)+.29*Math.sin(phase*1.74+.5))
for(let j=0;j<ids.length;j++){
let p=ids[j],f=dx*weights[j]*(1+.24*axis[j]),b=Math.floor(f),u=f-b
if(low){b=Math.round(f);u=0}
let q=p-b*4
if(q<4||q>=src.length||Math.floor(q/(w*4))!==Math.floor(p/(w*4))||q%(w*4)<4)q=p,u=0
if(!m.used[q/4]||(u&&!m.used[q/4-1])){q=p;u=0}
for(let c=0;c<3;c++)d[p+c]=src[q+c]*(1-u)+src[q+c-4]*u
}}
}
function mount(canvas,img,key){
let ctx=canvas.getContext('2d'),model,output,ms=0,last=0,id=0,opts={low:false,wind:1,still:false,layer:-1,mask:false},mq=matchMedia('(prefers-reduced-motion: reduce)')
function build(){let w=canvas.width=opts.low?1024:2048,h=canvas.height=w*.75;ctx.drawImage(img,0,0,w,h);output=ctx.getImageData(0,0,w,h);model=prepare(key,output.data.slice(),w,h)}
function paint(){let {low,wind,still,mask,layer}=opts;sample(model,output.data,ms/1000,still||mq.matches?0:wind,low,layer)
if(mask)for(let a of model.parts)if(layer<0||a.g===layer)for(let p of a.ids){let c=[[255,96,164],[92,255,222],[255,172,26],[119,121,255]][a.g];for(let j=0;j<3;j++)output.data[p+j]=c[j]*.72+output.data[p+j]*.28}
ctx.putImageData(output,0,0)}
function tick(now){if(opts.still||mq.matches||!opts.wind||document.hidden){id=0;return}if(now-last>=1000/(opts.low?10:12)/*Claude 1218:省電一律12fps以下*/){ms+=Math.min(90,now-last);last=now;paint()}id=requestAnimationFrame(tick)}
function set(next={}){cancelAnimationFrame(id);let old=opts.low;Object.assign(opts,next);if(!model||old!==opts.low)build();paint();if(!opts.still&&!mq.matches&&opts.wind&&!document.hidden)id=requestAnimationFrame(tick)}
function changed(){set()}
document.addEventListener('visibilitychange',changed);mq.addEventListener('change',changed);set()
return {set,count:()=>model.parts.length,destroy(){cancelAnimationFrame(id);document.removeEventListener('visibilitychange',changed);mq.removeEventListener('change',changed)}}}
root.IslandNature={mount,prepare,sample,areas}
})(globalThis)