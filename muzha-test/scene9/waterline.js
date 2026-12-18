(function(root){
// positive polygons = wet candidates, ! = dry overrides, ~ = visual flow only
const outlines={
s03:['27 100 42 81 67 75 93 78 105 88 94 93 81 104 42 110','12 243 48 251 85 266 148 257 204 255 198 274 154 275 105 293 47 281','233 280 252 264 282 264 319 250 314 272 270 286'],
s04:['~174 0 203 0 196 21 210 31 194 44 215 62 218 86 234 100 196 110 186 94 196 85 191 59 173 46 190 32 174 19','~193 111 217 111 211 131 193 133','180 141 194 129 212 132 210 143 232 147 246 173 222 174 214 158 188 153','184 222 196 210 223 207 227 241 198 235','265 209 312 201 329 214 300 230 271 234','!214 175 253 172 274 246 229 249'],
s07:['256 281 277 265 313 254 341 260 365 277 354 292 317 293 301 301 278 292'],
s08:['9 122 59 110 82 106 107 118 126 135 90 148 55 157 28 139','117 98 144 84 187 89 198 102 147 108','219 86 240 78 269 77 251 94 227 100','320 118 352 114 371 130 336 139','237 158 265 142 299 141 311 154 282 181 249 181','91 183 139 164 155 181 132 201 97 199','210 257 246 244 271 219 296 222 360 236 326 260 261 268 230 278','50 264 90 273 160 269 182 294 145 308 68 304','!151 234 192 222 235 281 196 300','!210 180 330 178 330 209 214 211'],
tea_day:['86 309 96 295 115 295 122 301 153 302 167 308 186 315 201 322 188 330 171 332 151 327 136 333 102 327 94 317','~16 271 34 252 46 258 39 277 20 280','~18 217 49 230 55 256 39 258','~79 296 107 287 114 295 89 306','!36 268 87 250 115 264 115 285 79 299 38 284','!109 319 124 312 142 321 134 329 113 325','!153 298 200 303 200 320 180 315'],
desert1:['~182 99 202 99 204 129 185 129','~198 143 220 132 220 220 190 219'],
desert2:['0 69 28 48 51 40 86 35 73 58 49 87 42 140 64 178 103 190 96 208 45 215 9 207 0 170','~28 9 52 13 57 40 34 43'],
desert3:['~159 0 193 0 146 73 126 86 134 53','~118 134 133 125 121 161 137 179 98 220 79 220 116 171 99 158'],
desert5:['~0 0 35 11 48 36 0 56','~19 81 40 76 48 125 87 165 99 181 89 198 74 176 32 132 0 126'],
desert7:['80 60 109 53 169 82 158 97 114 126 135 159 108 165 83 135 56 112 96 88','~0 43 38 60 23 90 0 73'],
desert8:['~87 57 136 26 136 65 91 97 78 134 45 138','~87 152 143 120 151 102 180 123 155 167 106 185 92 220 66 220']}
outlines.tea_night=outlines.tea_day
function inside(a,x,y){let yes=false;for(let i=0,j=a.length-2;i<a.length;j=i,i+=2)if((a[i+1]>y)!=(a[j+1]>y)&&x<(a[j]-a[i])*(y-a[i+1])/(a[j+1]-a[i+1])+a[i])yes=!yes;return yes}
function build(key,w,h,rgba){
let desert=key.startsWith('desert'),tea=key.startsWith('tea'),W=desert?220:tea?520:390,H=desert?220:tea?347:330
let mask=new Uint8Array(w*h)
for(let line of outlines[key]||[]){
let mode=line[0]=='!'?0:line[0]=='~'?2:1,a=line.replace(/^[!~]/,'').split(' ').map((v,i)=>+v*(i%2?h/H:w/W))
let xs=a.filter((_,i)=>!(i%2)),ys=a.filter((_,i)=>i%2)
let end=Math.min(h,Math.ceil(Math.max(...ys))),right=Math.min(w,Math.ceil(Math.max(...xs)))
for(let y=Math.max(0,Math.floor(Math.min(...ys)));y<end;y++)for(let x=Math.max(0,Math.floor(Math.min(...xs)));x<right;x++){
if(!inside(a,x+.5,y+.5))continue
let p=y*w+x,i=p*4,r=rgba[i],g=rgba[i+1],b=rgba[i+2]
mask[p]=mode&&((g>r+3&&b>=r-3&&b>g*.75)||(b>r+10&&b>g*.86)||(mode===2&&b>145&&g>140&&b>=r))?mode:0
}}
if(root.MzSurface?.data[key])for(let p=0;p<mask.length;p++)if(mask[p]&&root.MzSurface.surface(key,(p%w+.5)/w,((p/w|0)+.5)/h))mask[p]=0
return {key,w,h,mask}}
function at(m,u,v){return m&&u>=0&&v>=0&&u<1&&v<1?m.mask[Math.floor(v*m.h)*m.w+Math.floor(u*m.w)]:0}
function foot(m,u,v,a={}){
let wet=!root.MzSurface?.surface(m?.key,u,v)&&!(a.bridge||a.air||a.flying||a.fly>0||a.jump||a.z>0||a.grounded===false||a.blocked)&&at(m,u,v)===1
return {wet,submerge:wet?Math.min(.52,Math.max(.06,a.depth??.22)):0,ripple:wet&&!a.still}}
function deck(x,y,links=[],radius=.55){return links.some(([a,b,c,d])=>{let i=c-a,j=d-b,t=Math.max(0,Math.min(1,((x-a)*i+(y-b)*j)/(i*i+j*j||1)));return Math.hypot(x-a-t*i,y-b-t*j)<=radius})}
root.MzWaterline={build,foot,at,deck,outlines}
})(globalThis)