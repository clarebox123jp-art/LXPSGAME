// After fx_elements.js. Cache painted miniatures once; no path drawing per frame.
(()=>{
const fx=window.FXE;if(!fx)return;
const art={
 regen:['#45ec72','M-19 16Q-24-11 20-20Q23 17-15 18Z','M-19 18L12-13M-5 4L-6-6M-5 4L7 4'],
 shield:['#5bcfff','M0-21L19-11L17 9L0 21L-17 9L-19-11Z','M-11-7L0-13L11-7L0-2Z M0-2V13'],
 invinc:['#ffca27','M0-23L6-7L22-6L10 5L14 21L0 12L-14 21L-10 5L-22-6L-6-7Z','M0-14L-4-3L-12-2M0 0L8 11'],
 haste:['#44f3eb','M-19 18Q-16-16 23-20L15-5L5-2L13 0L5 9L-7 11Z','M-20 19L12-11M-9 7L-6-3'],
 dr:['#838aff','M-19-13L0-20L19-13Q18 12 0 22Q-18 12-19-13Z','M-11-6L0-11L11-6M-9 0L0 7L9 0'],
 atkup:['#ff6121','M-3-23Q13-15 9-3L17-10Q26 17 0 21Q-24 18-16-8L-10-1Q-2-8-3-23Z','M-6 11Q0 6 1-3Q9 6 4 13Z'],
 awaken:['#ff2143','M-15-3L0-23L15-3L0 23Z','M-11-3L0-9L10-3L0 1Z M0 1V13'],
 pure:['#f1faff','M-17 19L-18-4L-11 1L-10-13L-3-7Q0-20 20-21Q19 12-17 19Z','M-12 14L12-13M-3 4L9 3'],
 deathless:['#ff435c','M0 20C-42-5-14-30 0-12C15-30 42-5 0 20Z','M-14-3Q-13-12-7-9'],
 guard:['#ffb629','M-20-14L-8-6L0-21L8-6L20-14L15 8L0 19L-15 8Z','M-12 1H12M0-6V10'],
 flash:['#ff922b','M-21 17L-8 1L-16-6L-2-7L13-22L10-9L22-7L9 3L7 16L0 9Z','M-9 7L8-10'],
 reflect:['#d383ff','M-18 2L-8-16L10-21L19-7L11 14L-8 20Z','M-11 3L3-12M-4 8L11-7'],
 react:['#21edff','M-1-22L4-6L21-4L6 4L1 22L-5 6L-21 3L-6-4Z','M-6 0H6M0-8V8']
};
const alias={spdUp:'haste',start:'haste',blkUp:'dr',sureBlock:'dr',relay:'guard',dribble:'flash'};
const cache=new Map();
function icon(id){
 if(cache.has(id))return cache.get(id);
 const [k,d,h]=art[id],b=document.createElement('canvas');b.width=b.height=72;
 let c=b.getContext('2d');c.translate(36,36);c.lineJoin=c.lineCap='round';
 let g=c.createLinearGradient(-6,-17,7,18);
 g.addColorStop(0,'#ffffff');g.addColorStop(.37,k);g.addColorStop(.65,k);g.addColorStop(1,id==='pure'?'#84b5fa':'#462575');
 let path=new Path2D(d);c.shadowBlur=10;c.shadowColor=k;c.strokeStyle='#172039dc';c.lineWidth=7;c.stroke(path);c.shadowBlur=0;c.fillStyle=g;c.fill(path);
 c.strokeStyle=k;c.lineWidth=2;c.stroke(path);c.lineWidth=3.5;c.strokeStyle=id==='pure'?'#6598dc':'#ffffed';c.stroke(new Path2D(h));
 cache.set(id,b);return b
}
fx.buffOrbit=(c,o)=>{
 if(o.front&&o.unsafe)return true;
 let ids=[];for(let key of o.keys){let id=alias[key]||key;if(Object.prototype.hasOwnProperty.call(art,id)&&!ids.includes(id))ids.push(id);if(ids.length===3)break}
 if(!ids.length||!(o.size>0))return true;
 const still=o.reduce||o.q>=2,t=still?0:o.time,sz=o.size,n=still?1:(!o.q&&ids.length===1?3:2),
 water=o.foot-sz*(o.depth||0),w=sz*.129;
 c.save();try{
 if(o.depth>0){c.beginPath();c.rect(o.x-sz,o.foot-sz*1.4,2*sz,Math.max(0,water-o.foot+sz*1.4));c.clip()}
 const alpha=c.globalAlpha;
 for(let j=0;j<ids.length;j++){
 for(let i=0;i<n;i++){
 const a=still?[.36,2.78,1.57][j]:t*1.87+(j/ids.length+i)*2*Math.PI/n+.24,
 z=Math.sin(a);if((z>=0)!==!!o.front)continue;
 const x=o.x+Math.cos(a)*sz*.475,
 y=o.foot-sz*(.24+j*.1-.063*z+.023*Math.sin(t*3+a*2));
 if(o.depth>0&&y-w*.5>=water)continue;
 const width=w*(.94+.06*z);
 c.globalAlpha=alpha*(.89+.11*z);
 c.drawImage(icon(ids[j]),x-width/2,y-width/2,width,width)
 }}
 }finally{c.restore()}
 return true
}
})();

