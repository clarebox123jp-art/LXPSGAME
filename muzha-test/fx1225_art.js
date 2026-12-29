/* ★ 12-25 fx1225_art.js：幻境試玩版接上 Codex／GPT 12/23 交的專屬特效圖(老師「還有等 GPT 交圖的一起完成」)。
   只換畫面，不碰傷害、判定、範圍、冷卻、連線同步。圖用到才下載；還沒載好、載不到或關掉特效，就照舊用原本的畫法。
   緊急關閉：window._mzArt25Off=1 */
(function(){
'use strict';
const V='?v=1225fh',DIR='../muzha-test/img/',IM=new Map();
function img(n){if(window._mzArt25Off)return null;let im=IM.get(n);if(im===undefined){im=new Image();im.decoding='async';im.onerror=()=>{IM.set(n,null)};im.src=DIR+n+'.webp'+V;IM.set(n,im)}return im&&im.complete&&im.naturalWidth?im:null}
/* 影格圖第 i 格：cols 欄、每格 w×h，畫在(x,y,W,H) */
function cell(c,im,cols,w,h,i,x,y,W,H){c.drawImage(im,(i%cols)*w,Math.floor(i/cols)*h,w,h,x,y,W,H)}
/* 場景物件：底部置中，n 格橫排取第 i 格，W＝顯示寬 */
function prop(c,name,n,i,x,y,W,a){const im=img(name);if(!im)return false;const w=im.naturalWidth/n,h=im.naturalHeight,H=W*h/w,g=c.globalAlpha;if(a!=null)c.globalAlpha=g*a;c.drawImage(im,i*w,0,w,h,x-W/2,y-H,W,H);c.globalAlpha=g;return true}
/* 中心對齊(可轉向／翻面) */
function icon(c,name,n,i,x,y,W,rot,flip){const im=img(name);if(!im)return false;const w=im.naturalWidth/n,h=im.naturalHeight,H=W*h/w;if(rot||flip){c.save();c.translate(x,y);if(rot)c.rotate(rot);if(flip)c.scale(-1,1);c.drawImage(im,i*w,0,w,h,-W/2,-H/2,W,H);c.restore()}else c.drawImage(im,i*w,0,w,h,x-W/2,y-H/2,W,H);return true}
const EL9='fire water ice wind thunder earth grass light dark'.split(' ');

/* ---- 重擊刀氣、閃電：接在 MZHFX 上 ---- */
const X=window.MZHFX;
if(X){
 const heavy0=X.heavy,bolt0=X.bolt,tpl0=X.tpl;
 X.heavy=function(c,f,u,el,q){if(f.k!=='chargeArc'||!(u>=0&&u<1))return heavy0(c,f,u,el,q);const e=EL9.includes(el)?el:'light',im=img('fx_crescent_'+e+'_v1');if(!im)return heavy0(c,f,u,el,q);
  const k=Math.min(7,Math.floor(u*8)),R=f.r*(.62+.38*(1-Math.pow(1-u,3))),S=R*2.1;c.save();c.translate(f.x,f.y);c.rotate(f.a||0);c.globalAlpha=u>.82?(1-u)/.18:1;cell(c,im,4,256,256,k,-S*.42,-S/2,S,S);c.restore();return true};
 X.bolt=function(c,a,b,o){o=o||{};const im=(o.q|0)<2?img('fx_lightning_strip_'+(o.fire?'orange_':o.red?'red_':'')+'v1'):null;if(!im)return bolt0(c,a,b,o);
  const L=Math.hypot(b.x-a.x,b.y-a.y);if(L<8)return;const h=Math.max(26,Math.min(64,(o.w||4)*9)),i=Math.abs(o.seed|0)%6,g=c.globalAlpha;c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));c.globalAlpha=g*(o.al==null?1:o.al);
  const n=Math.max(1,Math.round(L/(h*5.33))),w=L/n;for(let j=0;j<n;j++)c.drawImage(im,0,((i+j)%6)*96,512,96,j*w-(j?6:0),-h/2,w+(j?12:6),h);
  const gl=X.glow(o.fire?'#ff8a2a':o.red?'#ff4050':'#9a7bff'),r=h*.55;c.globalCompositeOperation='lighter';c.drawImage(gl,L-r,-r,2*r,2*r);c.restore()};
 /* 封印圈、煙霧、各屬性減益柱換成專屬動畫(不再用濾鏡換色) */
 const T={};
 X.tpl=function(p,el,k){const r=tpl0(p,el,k);if(window._mzArt25Off)return r;const now=r?r[0]:p,t=now.slice(4);
  if(t==='T21'||t==='T21_v2')return ['tpl/T21_v3',''];
  if(t==='T30')return ['tpl/T30_v2',''];
  if(t==='T23'&&el!=='dark'&&EL9.includes(el))return ['tpl/T23_'+el,''];
  return r};
 /* 全螢幕爆發演出裡的直光柱與橫向砲擊 */
 const hue=c=>{if(!/^#[0-9a-f]{6}$/i.test(c||''))return 'light';const n=parseInt(c.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255,M=Math.max(r,g,b),m=Math.min(r,g,b);if(M-m<26)return 'light';let h=M===r?((g-b)/(M-m)+6)%6:M===g?(b-r)/(M-m)+2:(r-g)/(M-m)+4;h*=60;return h<28||h>335?'fire':h<40?'earth':h<66?'light':h<140?'grass':h<175?'wind':h<200?'ice':h<235?'water':h<262?'thunder':h<335?'dark':'fire'};
 const fs0=X.fsPrep;X.fsPrep=function(){const ok=fs0(),E=window.LXFS;if(!ok||!E||!E.L||E.__art25)return ok;E.__art25=1;const L=E.L,beam0=L.beam,W=E.W,H=E.H;
  L.beam=function(o){const old=beam0(o),side=Math.abs(o.ang||0)>.9,el=hue(o.color),nm=side?(el==='grass'?'fx_cannon_v1':el==='fire'?'fx_cannon_sprint_v1':'fx_cannon_volcano_v1'):'fx_beam_'+el+'_v1';if(o.ang&&!side)return old;
   const white=side&&/^#f{6}$/i.test(o.color||'');img(nm);if(side)img('fx_cannon_v1');
   return function(g,t){const im=window._mzArt25Off?null:img(nm);if(!im)return old(g,t);if(white)return;const lt=t-(o.t0||0),d=o.dur||1;if(lt<0||lt>d)return;const u=lt/d,k=Math.min(15,Math.floor(u*16)),x=o.x!=null?o.x:W/2;
    g.save();g.globalAlpha=Math.min(1,o.alpha||1)*.92;if(side){const y=o.top!=null?o.top:H/2,h=Math.min(H*.7,(o.w||160)*1.7);cell(g,im,4,640,160,k,x-20,y-h/2,W*1.02,h)}
    else{const w=Math.max(150,Math.min(330,(o.w||160)*2)),y1=Math.min(H*.96,o.bot!=null?o.bot:H),h=w*384/144,y0=Math.min(-30,y1-h);cell(g,im,8,144,384,k,x-w/2,y0,w,y1-y0)}g.restore()}};
  return ok};
}
/* ---- 把爆發／技能對照表換成新動畫(只改這一頁記憶體裡的表，不動主遊戲檔案) ----
   D＝MZ_FXT.D、BU＝MZ_FXD.BU、URL＝FXB_MZ、HD＝英雄表 */
function install(D,BU,URL,HD,SN){if(!D||window._mzArt25Off)return 0;let n=0;const U=f=>DIR+f+'.webp'+V;
 for(const e of EL9)if(e!=='dark'){URL['tpl/T23_'+e]=U('fx_T23_'+e+'_v1');D.TPL['T23_'+e]=[1,1200]}
 URL['tpl/T21_v3']=U('fx_T21_v3');D.TPL.T21_v3=[1,1200];URL['tpl/T30_v2']=U('fx_T30_v1');D.TPL.T30_v2=[1,1200];
 /* 11 種舊爆發圖重畫 */
 const B={B03_enemy_all:'B03_enemy_all',B07_enemy_all:'B07_enemy_all',B07_enemy_one:'B07_enemy_one',B08_enemy_all:'B08_enemy_all',B08_self:'B08_self',B13_enemy_one:'B13_enemy_one',B14_enemy_hit:'B14_enemy_hit',B20_ally_all:'B20_ally_all',B25_enemy_one:'B25_enemy_one',B25_self:'B25_self',B30_enemy_one:'B30_enemy_one',B30_enemy_all:'B30_enemy_all',B31_enemy_one:'B31_enemy_one',B31_enemy_all:'B31_enemy_all',B31_ally_all:'B31_ally_all',B34_enemy_all:'B34_enemy_all',B34_self:'B34_self','B05_enemy_one_光星':'B05_enemy_one_lt','B05_enemy_all_暗星':'B05_enemy_all_dk'};
 for(const k in D.BN)D.BN[k]=D.BN[k].map(s=>{const f=B[s[0]];if(!f)return s;const id='n25_'+f.replace(/_all/,'_ea');URL['burst/'+id]=U('fx_'+f+'_v2');n++;return [id,s[1],1400]});
 /* 每位英雄自己的爆發：aa＝隊友身上、ta＝被打到的怪身上、s＝自己 */
 const C={aries:'ta',beauty:'aa',blade:'ta',bunai:'ta',chef:'aa',clown:'ta',detect:'ta',guanyu:'ta',gunner:'ta',hexdoll:'ta',hotgirl:'ta',idol:'aa',image:'ta',kinder:'ta',manga:'ta',puppet:'aa',samurai:'ta',sci:'s',slimeman:'ta',yangjian:'ta',holynec:'ta',reaper:'ta',assn:'ta'};
 const F={idol:'fx_idol_spot_v1',image:'fx_image_spike_v1',kinder:'fx_kinder_bubble_v1',manga:'fx_manga_panel_v1',slimeman:'fx_slime_bu_v1',holynec:'fx_scythe_v1',reaper:'fx_scythe_v1',assn:'fx_scythe_v1'},MS={idol:800,image:1200,sci:2000};
 for(const k in C){const d=HD[k];if(!d||!d.bu)continue;const id='n25_'+k,old=BU[d.n];URL['burst/'+id]=U(F[k]||'fx_'+k+'_bu_v1');D.BN[id]=[[id,C[k],MS[k]||1500]];BU[d.n]=[id,old?old[1]:null];n++}
 /* 六招技能 */
 const S=[['tsuk','s2','Y01','fx_tsuk_moon_v1',800,'ez'],['bunai','s1','Y02','fx_bunai_s1_v1',1500,'ez'],['steam','s1','Y03','fx_steam_gear_v1',1000,'e1'],['steam','s2','Y03','fx_steam_gear_v1',1000,'s'],['mona','s1','Y04','fx_mona_eye_v1',1000,'e1'],['oniking','s1','Y05','fx_oniking_gate_v1',1000,'ez']];
 for(const [k,s,c,f,ms,ps] of S){const d=HD[k];if(!d||!d[s])continue;D.TPL[c]=[1,ms];URL['tpl/'+c]=U(f);const key=d.n+'|'+d[s].n,o=D.SK[key];D.SK[key]=[c+(o&&typeof o[0]==='string'&&o[0][0]!=='F'&&o[0].slice(3)||ps)].concat(o?o.slice(1):[]);n++}
 if(SN){for(const e of EL9)if(e!=='dark'&&SN.T23)SN['T23_'+e]=SN.T23;if(SN.T21)SN.T21_v3=SN.T21;if(SN.T30)SN.T30_v2=SN.T30}   /* 音效照原模板 */
 return n}
/* ---- 敵方彈道專屬圖：[圖, 格數] ---- */
const EPJ={fairy:['epj_petal',4],harpy:['epj_feather',4],rm_scorpion:['epj_sting',2],rm_cobra:['epj_venom',4],rm_mummy:['epj_bandage',4],rm_poisonfrog:['epj_frogbubble',4],rm_stranglevine:['epj_vinethorn',4],rm_armyant:['epj_antjaw',4],rm_cavespider:['epj_webball',4],rm_golem:['epj_crystal',4],rm_ember:['epj_ember',4],rm_ashcrow:['epj_ashfeather',4],rm_salamander:['epj_lavaspit',4],rm_ventember:['epj_steam',4],rm_puffer:['epj_pufferspine',4],rm_lionfish:['epj_lionfin',4],rm_moray:['epj_moraybite',4],rm_jelly:['epj_jellyspark',4]},EPE={ice:['epj_ice',4],dark:['epj_dark',4],earth:['epj_rock',4]};
function epj(c,p,t,w){const d=EPJ[p.ek]||EPE[p.eel];if(!d)return false;return icon(c,d[0],d[1],Math.floor(t*10+p.x*.02&1023)%d[1],p.x,p.y,w*1.35*(d[0]==='epj_bandage'?1.3:1),Math.atan2(p.vy,p.vx))}
/* ---- 龍王吐息(嘴→目標，圖由左往右噴)與日輪神罰光柱 ---- */
const BR={grass:'森',fire:'火',water:'水',wind:'風',earth:'土',light:'光',dark:'暗',omni:'星'},BRF={森:'grass',火:'fire',水:'water',風:'wind',土:'earth',光:'light',暗:'dark',星:'star'};
function breath(g,el,x0,y0,x1,y1,t,k){const im=img('dk_breath_'+(BRF[BR[el]||'星']));if(!im)return false;const L=Math.hypot(x1-x0,y1-y0)*1.25,h=Math.min(L*.5,210);g.save();g.globalCompositeOperation='source-over';g.globalAlpha*=k==null?1:k;g.translate(x0,y0);g.rotate(Math.atan2(y1-y0,x1-x0));cell(g,im,8,256,128,Math.floor(t*14)%8,0,-h/2,L,h);g.restore();return true}
function pillar(g,x,y,h,v){const im=img('dk_judge_pillar');if(!im)return false;const w=h*96/512*1.5;cell(g,im,6,96,512,Math.min(5,Math.floor(v*6)),x-w/2,y-h,w,h);return true}
/* ---- 召喚物四方向走路圖(4 欄走路、4 列＝前／後／左／右)：記住上一格的位置，看移動方向換列 ---- */
const SW=new Map(),SU=new Map();
function sumImg(n){if(window._mzArt25Off)return null;let im=SU.get(n);if(im===undefined){im=new Image();im.onerror=()=>{SU.set(n,null)};im.src='../muzha-test/img/summons/sum_'+n+'_walk.webp'+V;SU.set(n,im)}return im&&im.complete&&im.naturalWidth?im:null}
function sumWalk(c,n,key,x,y,dx,dy,size,t){const im=sumImg(n);if(!im)return false;const S=im.naturalWidth/4;let o=SW.get(key);if(!o||t-o.t>1||t<o.t){if(SW.size>60)SW.clear();o={x,y,t,r:0,vx:0,vy:0,m:0};SW.set(key,o)}
 const mx=x-o.x,my=y-o.y;if(t>o.t){if(Math.abs(mx)+Math.abs(my)<90){o.vx=o.vx*.8+mx*.2;o.vy=o.vy*.8+my*.2}o.x=x;o.y=y;o.t=t;const sp=Math.hypot(o.vx,o.vy);if(sp>.18){o.m=t;if(Math.abs(o.vx)>Math.abs(o.vy)*.9)o.r=o.vx<0?2:3;else o.r=o.vy<0?1:0}else if(t-o.m>1.2)o.r=0}
 const fr=Math.floor(t*(t-o.m<.25?8:4))%4,sm=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;c.drawImage(im,fr*S,o.r*S,S,S,dx,dy,size,size);c.imageSmoothingEnabled=sm;return true}
window.MZART={img,cell,prop,icon,install,epj,breath,pillar,sumWalk,ver:'T1225fh'};
})();
